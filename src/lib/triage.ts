/** Four-group triage: fluency (decoding) crossed with comprehension. */
import { fluencyTarget, type Grade } from './benchmarks';
import { STRONG_COMPREHENSION_LEVEL } from './comprehension';

export type Group = 'on-track' | 'word-caller' | 'needs-decoding' | 'check-in';

export const GROUPS: Record<Group, { label: string; action: string; tone: string }> = {
  'on-track': { label: 'On track', action: 'Keep reading widely. Try a harder passage.', tone: 'good' },
  'word-caller': { label: 'Reads fast, misses meaning', action: 'Comprehension help: retell practice, questions while reading.', tone: 'warn' },
  'needs-decoding': { label: 'Understands, decoding is slow', action: 'Phonics and fluency practice on their skill gaps.', tone: 'warn' },
  'check-in': { label: 'Needs a 1-on-1 check-in', action: 'Listen to this student read this week.', tone: 'critical' },
};

/** Accuracy below 95% means the text is too hard to read independently. */
export const ACCURACY_TARGET = 0.95;

export function triage(input: { wcpm: number; accuracy: number; level: number; grade: Grade; date: Date }): Group {
  const fluent = input.wcpm >= fluencyTarget(input.grade, input.date) && input.accuracy >= ACCURACY_TARGET;
  const understands = input.level >= STRONG_COMPREHENSION_LEVEL;
  if (fluent && understands) return 'on-track';
  if (fluent) return 'word-caller';
  if (understands) return 'needs-decoding';
  return 'check-in';
}
