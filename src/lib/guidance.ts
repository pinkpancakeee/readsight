/**
 * Next steps after every reading, for students and for adults.
 *
 * The suggestions follow widely used, research-based reading practices:
 * repeated reading for fluency, explicit phonics practice for decoding gaps,
 * and self-questioning and retelling for comprehension.
 */
import { isError, troubleWords, type FluencyResult } from './align';
import { fluencyTarget, type Grade } from './benchmarks';
import { fluencyOf, skillProfile, understandingProfile, wordsToPractice, type StudentSummary, type UnderstandingKind, type UnderstandingStat } from './analytics';
import type { ComprehensionResult } from './comprehension';
import type { SkillId } from './phonics';
import type { Group } from './triage';
import { gradeOf, type ClassRoom, type Session, type Student } from './store';
import { GENRES, PASSAGES, passageById, type Genre, type Passage } from '../data/passages';

/* ---------------- Passage recommendations ---------------- */

/**
 * Choose the next passage: step up a grade when the child reads accurately
 * and understands, step down when the text was too hard (under 90% accuracy),
 * otherwise stay. Prefer passages not read yet, and switch genres for variety,
 * coming back to the student's favorite every other time.
 */
export function recommendNextPassage(classGrade: Grade, history: Session[], favorite?: Genre): Passage {
  const read = new Set(history.map((s) => s.passageId));
  const last = history.at(-1);
  let grade: number = classGrade;
  if (last) {
    const lastPassage = passageById(last.passageId);
    const f = fluencyOf(last);
    grade = lastPassage?.grade ?? classGrade;
    if (f.accuracy >= 0.97 && last.comprehension.level >= 3 && f.wcpm >= fluencyTarget(classGrade, new Date(last.date)) + 10) grade += 1;
    else if (f.accuracy < 0.9) grade -= 1;
  }
  grade = Math.min(5, Math.max(1, grade));
  const lastGenre = last ? passageById(last.passageId)?.genre : undefined;
  const pool = PASSAGES.filter((p) => p.grade === grade);
  const unread = pool.filter((p) => !read.has(p.id));
  const options = unread.length ? unread : pool;
  if (favorite && favorite !== lastGenre) {
    const fav = options.find((p) => p.genre === favorite);
    if (fav) return fav;
  }
  return options.find((p) => p.genre !== lastGenre) ?? options[0] ?? PASSAGES[0];
}

/* ---------------- Student next steps ---------------- */

export interface StudentSteps {
  progress?: string;
  goals: { emoji: string; text: string }[];
  next: Passage;
}

export function studentNextSteps(f: FluencyResult, c: ComprehensionResult, history: Session[], grade: Grade, favorite?: Genre): StudentSteps {
  const goals: StudentSteps['goals'] = [];
  const words = troubleWords(f).slice(0, 3).map((w) => w.norm);
  if (words.length) goals.push({ emoji: '💪', text: `Practice your words: ${words.join(', ')}.` });

  const missedMain = c.ideas.some((i) => i.main && !i.found);
  if (c.level < 3) {
    goals.push(missedMain
      ? { emoji: '💡', text: 'Next time, tell the big idea first: what was the story mostly about?' }
      : { emoji: '🧠', text: 'While you read, stop after each part and ask yourself: what just happened?' });
  }
  if (f.words.some((w) => w.hesitation)) goals.push({ emoji: '✂️', text: 'Stuck on a word? Break it into chunks and say each part.' });
  if (f.accuracy >= 0.95 && f.wcpm < fluencyTarget(grade, new Date())) {
    goals.push({ emoji: '🔁', text: 'Read this story again out loud to someone at home. It gets smoother every time!' });
  }
  if (goals.length === 0) goals.push({ emoji: '🚀', text: 'You are ready for a new challenge. Try the next story!' });

  const prev = history.length >= 2 ? fluencyOf(history.at(-2)!) : undefined;
  let progress: string | undefined;
  if (prev) {
    const diff = f.wcpm - prev.wcpm;
    progress = diff > 0 ? `You read ${diff} more words per minute than last time!` : `You have finished ${history.length} reading checks. Keep going!`;
  }
  return { progress, goals: goals.slice(0, 3), next: recommendNextPassage(grade, history, favorite) };
}

/* ---------------- Adult next steps ---------------- */

/** One concrete activity for each phonics skill (about 10 minutes). */
export const SKILL_ACTIVITIES: Record<SkillId, string> = {
  'short-vowels': 'Word ladders: change one letter at a time (cat, cot, cut, hut) and read each new word.',
  'consonant-blends': 'Blend cards: put a blend (st, bl, tr) in front of word endings (-op, -ack) and read the new words.',
  digraphs: 'Digraph sort: sort word cards by sh, ch, th, wh, then read each pile aloud.',
  'silent-e': 'Magic e: write cap, kit, hop, then add an e and read how the vowel changes (cape, kite, hope).',
  'vowel-teams': 'Vowel team sort: sort words by ai/ay, ee/ea, oa/ow; highlight the team before reading.',
  'r-controlled': 'Bossy r: sort ar, or, er/ir/ur words and read them in short phrases.',
  diphthongs: 'Sound sort: sort oi/oy and ou/ow words, saying the sliding sound out loud.',
  'silent-letters': 'Silent letter hunt: cross out the silent letter (knee, write, night) before reading.',
  'soft-c-g': 'Hard or soft: sort c and g words by the letter that follows (e, i, y make them soft).',
  endings: 'Base word first: cover the ending (-ed, -ing, -s), read the base word, then add the ending back.',
  'le-syllable': 'Syllable scoop: scoop the consonant-le chunk under each word (lit-tle, ta-ble) and read in parts.',
  multisyllable: 'Chunk and read: draw lines between syllables, read each chunk, then blend the whole word.',
  contractions: 'Contraction match: match contractions to the two words they replace (don\'t = do not).',
  'irregular-words': 'Heart words: practice 3 tricky words on cards daily until they are read instantly.',
};

/** One concrete activity for each kind of understanding. */
export const UNDERSTANDING_ACTIVITIES: Record<UnderstandingKind, string> = {
  retell: 'Five-finger retell: who, where, what happened first, next, and last, one for each finger. Do it right after reading, with the page closed.',
  main: 'Title swap: after reading, ask for a new title in five words or less, then ask "What in the story made you pick that?"',
  literal: 'Point to it: ask a who, what or where question, then have the student find and read the sentence with the answer.',
  inference: 'Clue plus me: "What did the story say? What do you already know? So what can you guess?" Do two of these per story.',
  vocab: 'Word detective: cover the hard word, reread the sentence, and guess a word that fits. Then uncover it and compare.',
};

/** Kinds of understanding below 60% with enough answers to judge, weakest first. */
export function weakUnderstanding(profile: UnderstandingStat[]): UnderstandingStat[] {
  return profile.filter((u) => u.total >= 3 && u.pct < 0.6).sort((a, b) => a.pct - b.pct);
}

const GROUP_PLANS: Record<Group, { focus: string; activities: string[]; recheckDays: number }> = {
  'check-in': {
    focus: 'Listen to this student read one-on-one this week, and check that the text level fits.',
    activities: [
      'Sit with the student for 5 minutes and listen to them read; note what they do when they get stuck.',
      'Use an easier passage for practice until accuracy is above 95%.',
      'Pair decoding practice on their top skill with a short retell after every reading.',
    ],
    recheckDays: 7,
  },
  'word-caller': {
    focus: 'Build comprehension. This student reads smoothly but is missing the meaning.',
    activities: [
      'Before reading, give one question to read for (for example, "Find out why the main character felt nervous").',
      'Stop after each paragraph: "Tell me what just happened in 10 words or less."',
      'Retell with a story map: beginning, middle, end, or main idea plus 2 details.',
      'Ask why and how questions, not just what questions.',
    ],
    recheckDays: 14,
  },
  'needs-decoding': {
    focus: 'Build decoding and fluency. This student understands, but reading the words is slow or error-prone.',
    activities: [
      'Repeated reading: read the same passage 3 times this week and notice it getting smoother.',
      'Echo reading: you read a sentence, then the student reads it back.',
    ],
    recheckDays: 10,
  },
  'on-track': {
    focus: 'Keep growing: move up a level and read across genres.',
    activities: [
      'Try a harder passage or a new genre next time.',
      'Ask the student to explain the author\'s purpose or compare two passages.',
    ],
    recheckDays: 21,
  },
};

/** The class assignment if this student hasn't read it yet, else a passage picked for them. */
export function nextPassageFor(cls: ClassRoom, student: Student | undefined, history: Session[]): Passage {
  const assigned = cls.assignedPassageId ? passageById(cls.assignedPassageId) : undefined;
  if (assigned && !history.some((h) => h.passageId === assigned.id)) return assigned;
  return recommendNextPassage(gradeOf(cls, student), history, student?.favorite);
}

export interface AdultPlan {
  focus: string;
  activities: string[];
  skills: { skill: SkillId; label: string; activity: string; missed: number; seen: number }[];
  understanding: { label: string; activity: string; right: number; total: number }[];
  /** words to practice, most often missed first */
  words: string[];
  missedIdeas: string[];
  next: Passage;
  recheckOn: Date;
  due: boolean;
}

export function adultPlan(sum: StudentSummary, cls: ClassRoom, now = new Date()): AdultPlan | undefined {
  if (!sum.latest || !sum.group) return undefined;
  const plan = GROUP_PLANS[sum.group];
  const skills = sum.group === 'on-track' ? [] : skillProfile(sum.sessions.slice(-3)).filter((s) => s.missed >= 2 && s.rate >= 0.15).slice(0, 2)
    .map((s) => ({ skill: s.skill, label: s.label, activity: SKILL_ACTIVITIES[s.skill], missed: s.missed, seen: s.seen }));
  const understanding = weakUnderstanding(understandingProfile(sum.sessions.slice(-4))).slice(0, 2)
    .map((u) => ({ label: u.label, activity: UNDERSTANDING_ACTIVITIES[u.kind], right: u.right, total: u.total }));
  const words = wordsToPractice(sum.sessions, sum.student).slice(0, 8).map((w) => w.word);
  const missedIdeas = sum.latest.comprehension.ideas.filter((i) => !i.found).map((i) => i.text);
  const recheckOn = new Date(new Date(sum.latest.date).getTime() + plan.recheckDays * 864e5);
  return {
    focus: plan.focus,
    activities: plan.activities,
    skills,
    understanding,
    words,
    missedIdeas: sum.group === 'word-caller' || sum.group === 'check-in' ? missedIdeas : [],
    next: nextPassageFor(cls, sum.student, sum.sessions),
    recheckOn,
    due: recheckOn <= now,
  };
}

/* ---------------- Weekly class plan ---------------- */

export interface WeeklyItem { kind: 'small-group' | 'whole-class' | 'one-on-one' | 'due' | 'move-up' | 'not-started'; title: string; detail: string }

export function weeklyPlan(sums: StudentSummary[], cls: ClassRoom, groups: { label: string; skill: SkillId; students: { nickname: string }[] }[], trouble: { word: string }[], now = new Date()): WeeklyItem[] {
  const items: WeeklyItem[] = [];
  const checkIns = sums.filter((s) => s.group === 'check-in');
  if (checkIns.length) items.push({ kind: 'one-on-one', title: `1-on-1 listening: ${names(checkIns)}`, detail: '5 minutes each. Listen to them read and note what they do when stuck.' });
  for (const g of groups.slice(0, 2)) {
    items.push({ kind: 'small-group', title: `Small group, ${g.label}: ${g.students.map((s) => s.nickname).join(', ')}`, detail: `10 minutes, 3 times this week. ${SKILL_ACTIVITIES[g.skill]}` });
  }
  const callers = sums.filter((s) => s.group === 'word-caller');
  if (callers.length) items.push({ kind: 'small-group', title: `Comprehension group: ${names(callers)}`, detail: 'Read a short passage together and stop after each paragraph to retell it in 10 words.' });
  const weakest = weakUnderstanding(understandingProfile(sums.flatMap((s) => s.sessions.slice(-2))))[0];
  if (weakest) items.push({ kind: 'whole-class', title: `Whole class: ${weakest.label.toLowerCase()} (${Math.round(weakest.pct * 100)}% right lately)`, detail: UNDERSTANDING_ACTIVITIES[weakest.kind] });
  if (trouble.length) items.push({ kind: 'whole-class', title: `Whole class: review ${trouble.map((t) => t.word).join(', ')}`, detail: '2 minutes on the board: read each word together, chunk it, and use it in a sentence.' });
  const ready = sums.filter((s) => s.group === 'on-track' && s.accuracy !== undefined && s.accuracy >= 0.97);
  if (ready.length) items.push({ kind: 'move-up', title: `Ready to move up: ${names(ready)}`, detail: 'Give them a harder passage or a new genre on their next check.' });
  const due = sums.filter((s) => { const p = adultPlan(s, cls, now); return p?.due; });
  if (due.length) items.push({ kind: 'due', title: `Due for a reading check: ${names(due)}`, detail: 'It has been long enough to see growth. Start a check from the student list.' });
  const notStarted = sums.filter((s) => !s.latest);
  if (notStarted.length) items.push({ kind: 'not-started', title: `No reading check yet: ${names(notStarted)}`, detail: 'Start with a passage at their grade level to get a baseline.' });
  return items;
}

function names(list: StudentSummary[]) {
  return list.map((s) => s.student.nickname).join(', ');
}

export function genreLabel(p: Passage) {
  return `${GENRES[p.genre].emoji} ${GENRES[p.genre].label}`;
}

/** Helper for UI: count of real errors on a word list. */
export function errorCount(f: FluencyResult) {
  return f.words.filter(isError).length;
}
