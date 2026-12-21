/**
 * Comprehension scoring for the retell and the two questions.
 *
 * Each passage has key ideas written ahead of time, each with the words a
 * child might use to express it. The retell is scored on ideas, never on
 * grammar or pronunciation, so "he be running" and "he is running" score the
 * same. An optional AI scorer (api/score-retell) can replace this matching
 * when a server key is configured; this rule-based version always works offline.
 */
import { stem } from './text';
import type { Passage } from '../data/passages';

export interface IdeaResult { id: string; text: string; main: boolean; found: boolean; evidence?: string }
export interface QuestionResult { id: string; prompt: string; kind: 'literal' | 'inference'; answer: string; correct: boolean }

export interface ComprehensionResult {
  ideas: IdeaResult[];
  questions: QuestionResult[];
  retellPct: number; // 0..1
  questionPct: number; // 0..1
  /** 0..4 rubric: 0 no relevant ideas, 4 main idea plus most details and questions right */
  level: 0 | 1 | 2 | 3 | 4;
  pct: number; // 0..1 overall, 60% retell + 40% questions
  scorer: 'rules' | 'ai';
}

function stems(text: string): string[] {
  return text.split(/[\s,.!?;:"()]+/).map(stem).filter(Boolean);
}

/** True when every word of a keyword phrase appears in the text (by stem). */
function containsPhrase(textStems: Set<string>, phrase: string): boolean {
  return stems(phrase).every((s) => textStems.has(s));
}

export function scoreComprehension(passage: Passage, retell: string, answers: string[]): ComprehensionResult {
  const retellStems = new Set(stems(retell));
  const ideas: IdeaResult[] = passage.keyIdeas.map((idea) => {
    const hit = idea.keywords.find((k) => containsPhrase(retellStems, k));
    return { id: idea.id, text: idea.text, main: !!idea.main, found: !!hit, evidence: hit };
  });
  const questions: QuestionResult[] = passage.questions.map((q, i) => {
    const ans = answers[i] ?? '';
    const ansStems = new Set(stems(ans));
    return { id: q.id, prompt: q.prompt, kind: q.kind, answer: ans, correct: q.accept.some((k) => containsPhrase(ansStems, k)) };
  });
  return combine(ideas, questions, 'rules');
}

export function combine(ideas: IdeaResult[], questions: QuestionResult[], scorer: 'rules' | 'ai'): ComprehensionResult {
  const retellPct = ideas.length ? ideas.filter((i) => i.found).length / ideas.length : 0;
  const questionPct = questions.length ? questions.filter((q) => q.correct).length / questions.length : 0;
  // Passages a teacher adds may have no questions: then the retell is the whole score.
  const pct = questions.length ? 0.6 * retellPct + 0.4 * questionPct : retellPct;
  const gotMain = ideas.some((i) => i.main && i.found);
  let level: ComprehensionResult['level'];
  if (pct === 0) level = 0;
  else if (pct < 0.3) level = 1;
  else if (pct < 0.55) level = 2;
  else if (pct < 0.8 || !gotMain) level = 3;
  else level = 4;
  return { ideas, questions, retellPct, questionPct, pct, level, scorer };
}

/** Comprehension counts as strong at rubric level 3 or 4. */
export const STRONG_COMPREHENSION_LEVEL = 3;
