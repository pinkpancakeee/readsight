/**
 * Alignment and fluency scoring.
 *
 * Lines up what the child said (from speech recognition, with a timestamp on
 * every word) against the passage, word by word, and labels each passage word.
 * Scoring follows standard oral reading fluency (ORF) practice:
 *   - substitutions and omissions are errors
 *   - insertions, repetitions and self-corrections are not errors
 *   - words after the last word the child reached are "not reached", not errors
 *   - WCPM = words correct * 60 / seconds spent reading
 */
import { dialectRuleFor, isDialectOmission, type DialectRule } from './dialect';
import { tagSkills, type SkillId } from './phonics';
import { FILLERS, normalizeWord, similarity, tokenizePassage } from './text';

export interface SpokenWord {
  text: string;
  start: number; // seconds
  end: number; // seconds
}

export type WordStatus = 'correct' | 'dialect' | 'substitution' | 'omission' | 'not-reached';

export interface WordResult {
  index: number;
  display: string;
  norm: string;
  status: WordStatus;
  spoken?: string;
  start?: number;
  end?: number;
  /** pause of more than HESITATION_SEC before this word */
  hesitation: boolean;
  /** child said something else first, then fixed it */
  selfCorrected: boolean;
  /** child repeated this word */
  repeated: boolean;
  dialectRule?: DialectRule;
  skills: SkillId[];
}

export interface FluencyResult {
  words: WordResult[];
  insertions: { text: string; afterIndex: number; start: number }[];
  fillers: number;
  wordsAttempted: number;
  wordsCorrect: number;
  errors: number;
  dialectTags: number;
  seconds: number;
  wcpm: number;
  accuracy: number; // 0..1
  finished: boolean;
}

export const HESITATION_SEC = 3;
/** Substitutions this similar to the target are paired as substitutions, not omission + insertion. */
const PAIR_SIMILARITY = 0.34;

type Op =
  | { kind: 'match'; t: number; s: number }
  | { kind: 'sub'; t: number; s: number }
  | { kind: 'del'; t: number }
  | { kind: 'ins'; s: number };

function matchCost(target: string, spoken: string): number {
  if (target === spoken) return 0;
  if (dialectRuleFor(target, spoken)) return 0.25;
  // homophones/spelling variants the recognizer may output
  if (similarity(target, spoken) >= 0.8) return 0.4;
  return similarity(target, spoken) >= PAIR_SIMILARITY ? 0.9 : 1.6;
}

/** Word-level edit-distance alignment. Returns the cheapest sequence of operations. */
export function alignWords(target: string[], spoken: string[]): Op[] {
  const n = target.length;
  const m = spoken.length;
  const INS = 1;
  const DEL = 1;
  const cost: number[][] = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  const back: (0 | 1 | 2)[][] = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0)); // 0 diag, 1 del, 2 ins
  for (let i = 1; i <= n; i++) { cost[i][0] = i * DEL; back[i][0] = 1; }
  for (let j = 1; j <= m; j++) { cost[0][j] = j * INS; back[0][j] = 2; }
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const diag = cost[i - 1][j - 1] + matchCost(target[i - 1], spoken[j - 1]);
      const del = cost[i - 1][j] + DEL;
      const ins = cost[i][j - 1] + INS;
      if (diag <= del && diag <= ins) { cost[i][j] = diag; back[i][j] = 0; }
      else if (del <= ins) { cost[i][j] = del; back[i][j] = 1; }
      else { cost[i][j] = ins; back[i][j] = 2; }
    }
  }
  // The child may stop anywhere, so words after the stopping point cost nothing.
  // Without this, a last word like "the" could match a later "the" and mark
  // every word in between as skipped.
  const ops: Op[] = [];
  let i = 0;
  for (let k = 1; k <= n; k++) if (cost[k][m] < cost[i][m]) i = k;
  for (let k = n; k > i; k--) ops.push({ kind: 'del', t: k - 1 });
  let j = m;
  while (i > 0 || j > 0) {
    const b = back[i][j];
    if (i > 0 && j > 0 && b === 0) {
      ops.push(target[i - 1] === spoken[j - 1] ? { kind: 'match', t: i - 1, s: j - 1 } : { kind: 'sub', t: i - 1, s: j - 1 });
      i--; j--;
    } else if (i > 0 && (b === 1 || j === 0)) {
      ops.push({ kind: 'del', t: i - 1 }); i--;
    } else {
      ops.push({ kind: 'ins', s: j - 1 }); j--;
    }
  }
  return ops.reverse();
}

/** Split recognizer chunks into single words, dropping fillers. */
export function cleanSpoken(chunks: SpokenWord[]): { words: SpokenWord[]; fillers: number } {
  const words: SpokenWord[] = [];
  let fillers = 0;
  for (const c of chunks) {
    const parts = c.text.split(/[\s-]+/).map(normalizeWord).filter(Boolean);
    const dur = (c.end - c.start) / Math.max(parts.length, 1);
    parts.forEach((p, k) => {
      if (FILLERS.has(p)) { fillers++; return; }
      words.push({ text: p, start: c.start + k * dur, end: c.start + (k + 1) * dur });
    });
  }
  return { words, fillers };
}

export function scoreReading(passageText: string, chunks: SpokenWord[], opts: { maxSeconds?: number; dialectFair?: boolean } = {}): FluencyResult {
  const fair = opts.dialectFair !== false;
  const tokens = tokenizePassage(passageText);
  const { words: spoken, fillers } = cleanSpoken(chunks);
  const ops = alignWords(tokens.map((t) => t.norm), spoken.map((s) => s.text));

  const words: WordResult[] = tokens.map((t, index) => ({
    index, display: t.display, norm: t.norm, status: 'omission', hesitation: false,
    selfCorrected: false, repeated: false, skills: tagSkills(t.norm),
  }));
  const insertions: FluencyResult['insertions'] = [];
  let lastT = -1;
  let pendingIns: { s: number }[] = [];

  for (const op of ops) {
    if (op.kind === 'ins') { pendingIns.push(op); continue; }
    if (op.kind === 'del') {
      flushInsertions(lastT);
      continue;
    }
    const w = words[op.t];
    const sw = spoken[op.s];
    w.spoken = sw.text; w.start = sw.start; w.end = sw.end;
    if (op.kind === 'match') {
      w.status = 'correct';
    } else {
      const rule = fair ? dialectRuleFor(w.norm, sw.text) : null;
      if (rule) { w.status = 'dialect'; w.dialectRule = rule; } else { w.status = 'substitution'; }
    }
    // Insertions right before this word: repetitions or self-corrections are not errors.
    const before = pendingIns.map((p) => spoken[p.s]);
    for (const ins of before) {
      if (ins.text === w.norm) w.repeated = true;
      else if (similarity(ins.text, w.norm) >= 0.5 && w.status === 'correct') w.selfCorrected = true;
      else if (lastT >= 0 && ins.text === words[lastT].norm) words[lastT].repeated = true;
      else insertions.push({ text: ins.text, afterIndex: lastT, start: ins.start });
    }
    if (before.length) w.start = Math.min(w.start, before[0].start);
    pendingIns = [];
    lastT = op.t;
  }
  flushInsertions(lastT);

  function flushInsertions(after: number) {
    for (const p of pendingIns) {
      const ins = spoken[p.s];
      if (after >= 0 && ins.text === words[after].norm) words[after].repeated = true;
      else insertions.push({ text: ins.text, afterIndex: after, start: ins.start });
    }
    pendingIns = [];
  }

  // Words after the last attempted word were not reached (child ran out of time or stopped).
  const lastAttempted = words.reduce((acc, w) => (w.status !== 'omission' ? w.index : acc), -1);
  for (const w of words) {
    if (w.index > lastAttempted) w.status = 'not-reached';
    else if (w.status === 'omission') {
      const rule = fair ? isDialectOmission(w.norm) : null;
      if (rule) { w.status = 'dialect'; w.dialectRule = rule; }
    }
  }

  // Hesitations: a long gap before a word.
  let prevEnd: number | undefined;
  for (const w of words) {
    if (w.start === undefined) continue;
    if (prevEnd !== undefined && w.start - prevEnd > HESITATION_SEC) w.hesitation = true;
    prevEnd = w.end;
  }

  const timed = spoken.length ? spoken : [];
  const firstStart = timed.length ? timed[0].start : 0;
  const lastEnd = timed.length ? timed[timed.length - 1].end : 0;
  let seconds = Math.max(lastEnd - firstStart, 1);
  if (opts.maxSeconds) seconds = Math.min(seconds, opts.maxSeconds);

  const attempted = words.filter((w) => w.status !== 'not-reached');
  const correct = attempted.filter((w) => w.status === 'correct' || w.status === 'dialect').length;
  const errors = attempted.length - correct;
  return {
    words,
    insertions,
    fillers,
    wordsAttempted: attempted.length,
    wordsCorrect: correct,
    errors,
    dialectTags: words.filter((w) => w.status === 'dialect').length,
    seconds: Math.round(seconds * 10) / 10,
    wcpm: timed.length ? Math.round((correct * 60) / seconds) : 0,
    accuracy: attempted.length ? correct / attempted.length : 0,
    finished: lastAttempted === words.length - 1,
  };
}

/** Recompute totals after a teacher overrides some word labels. */
export function applyOverrides(result: FluencyResult, overrides: Record<number, WordStatus>): FluencyResult {
  const words = result.words.map((w) => (overrides[w.index] ? { ...w, status: overrides[w.index] } : w));
  const attempted = words.filter((w) => w.status !== 'not-reached');
  const correct = attempted.filter((w) => w.status === 'correct' || w.status === 'dialect').length;
  return {
    ...result,
    words,
    wordsAttempted: attempted.length,
    wordsCorrect: correct,
    errors: attempted.length - correct,
    dialectTags: words.filter((w) => w.status === 'dialect').length,
    wcpm: Math.round((correct * 60) / result.seconds),
    accuracy: attempted.length ? correct / attempted.length : 0,
  };
}

export function isError(w: WordResult) {
  return w.status === 'substitution' || w.status === 'omission';
}

/** Words to coach: errors first, then hesitations. */
export function troubleWords(result: FluencyResult): WordResult[] {
  return result.words.filter((w) => isError(w) || (w.hesitation && w.status !== 'not-reached'));
}
