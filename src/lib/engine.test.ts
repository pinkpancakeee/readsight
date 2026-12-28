import { describe, expect, it } from 'vitest';
import { scoreReading, type SpokenWord } from './align';
import { dialectRuleFor } from './dialect';
import { chunkWord, tagSkills } from './phonics';
import { scoreComprehension } from './comprehension';
import { triage } from './triage';
import { passageById } from '../data/passages';

/** Fake recognizer output: one word every 0.5 s. */
function say(text: string, gaps: Record<number, number> = {}): SpokenWord[] {
  let t = 0;
  return text.split(' ').map((w, i) => {
    t += gaps[i] ?? 0;
    const word = { text: w, start: t, end: t + 0.4 };
    t += 0.5;
    return word;
  });
}

describe('scoreReading', () => {
  const passage = 'The cat sat on the mat. It was a sunny day.';

  it('scores a perfect read', () => {
    const r = scoreReading(passage, say('the cat sat on the mat it was a sunny day'));
    expect(r.wordsCorrect).toBe(11);
    expect(r.errors).toBe(0);
    expect(r.finished).toBe(true);
    expect(r.wcpm).toBe(Math.round((11 * 60) / r.seconds));
  });

  it('marks substitutions and omissions', () => {
    const r = scoreReading(passage, say('the cat sit on mat it was a sunny day'));
    const byWord = Object.fromEntries(r.words.map((w) => [w.index, w.status]));
    expect(byWord[2]).toBe('substitution'); // sat -> sit
    expect(byWord[4]).toBe('omission'); // second "the" skipped
    expect(r.errors).toBe(2);
  });

  it('does not count words the child never reached', () => {
    const r = scoreReading(passage, say('the cat sat on the mat'));
    expect(r.errors).toBe(0);
    expect(r.wordsAttempted).toBe(6);
    expect(r.words.filter((w) => w.status === 'not-reached')).toHaveLength(5);
    expect(r.finished).toBe(false);
  });

  it('does not jump ahead to a later copy of the last word', () => {
    const r = scoreReading('We ran to the park. The sun was hot. We sat by the tree.', say('we ran to the'));
    expect(r.wordsAttempted).toBe(4);
    expect(r.errors).toBe(0);
  });

  it('treats repetitions and self-corrections as correct', () => {
    const r = scoreReading(passage, say('the cat cat sat on the mad mat it was a sunny day'));
    expect(r.errors).toBe(0);
    expect(r.words[1].repeated).toBe(true);
    expect(r.words[5].selfCorrected).toBe(true);
  });

  it('flags hesitations longer than 3 seconds', () => {
    const r = scoreReading(passage, say('the cat sat on the mat it was a sunny day', { 9: 4 }));
    expect(r.words[9].hesitation).toBe(true);
    expect(r.words[8].hesitation).toBe(false);
  });

  it('ignores filler sounds', () => {
    const r = scoreReading(passage, say('the cat um sat on the mat it was a uh sunny day'));
    expect(r.errors).toBe(0);
    expect(r.fillers).toBe(2);
  });

  it('does not count dialect pronunciations as errors, and can be turned off for comparison', () => {
    const text = 'This is the best test with my hand.';
    const spoken = say('dis the bes tes wif my han');
    const fair = scoreReading(text, spoken);
    expect(fair.errors).toBe(0);
    expect(fair.dialectTags).toBe(6); // this, is (left out), best, test, with, hand
    const strict = scoreReading(text, spoken, { dialectFair: false });
    expect(strict.errors).toBe(6);
  });
});

describe('dialectRuleFor', () => {
  it.each([
    ['this', 'dis', 'th-sound'],
    ['with', 'wif', 'th-sound'],
    ['test', 'tes', 'final-consonant-cluster'],
    ['walked', 'walk', 'past-tense-ed'],
    ['cats', 'cat', 'final-s'],
    ['asked', 'aksed', 'ask-metathesis'],
    ['were', 'was', 'was-were'],
  ])('%s read as %s is %s', (target, spoken, rule) => {
    expect(dialectRuleFor(target, spoken)).toBe(rule);
  });
  it('does not excuse real decoding errors', () => {
    expect(dialectRuleFor('house', 'horse')).toBeNull();
    expect(dialectRuleFor('through', 'though')).toBeNull();
    expect(dialectRuleFor('sat', 'sit')).toBeNull();
  });
});

describe('phonics', () => {
  it('tags skills', () => {
    expect(tagSkills('rain')).toContain('vowel-teams');
    expect(tagSkills('night')).toContain('silent-letters');
    expect(tagSkills('knee')).toContain('silent-letters');
    expect(tagSkills('cake')).toContain('silent-e');
    expect(tagSkills('stop')).toContain('consonant-blends');
    expect(tagSkills('ship')).toContain('digraphs');
    expect(tagSkills('bird')).toContain('r-controlled');
    expect(tagSkills('jumped')).toContain('endings');
    expect(tagSkills('sunflowers')).toContain('multisyllable');
    expect(tagSkills('said')).toEqual(['irregular-words']);
    expect(tagSkills('cat')).toContain('short-vowels');
  });
  it('chunks words', () => {
    expect(chunkWord('through')).toEqual(['thr', 'ough']);
    expect(chunkWord('sunflower').join('-')).toBe('sun-flow-er');
    expect(chunkWord('tiger').join('-')).toBe('ti-ger');
    expect(chunkWord('basket').join('-')).toBe('bas-ket');
  });
});

describe('comprehension', () => {
  const p = passageById('pancakes')!;
  it('scores a good retell high', () => {
    const r = scoreComprehension(p, 'Lily helped her dad make pancakes but she flipped one and it fell on the floor and the dog ate it', ['the dog', 'he laughed']);
    expect(r.level).toBeGreaterThanOrEqual(3);
    expect(r.questions.every((q) => q.correct)).toBe(true);
  });
  it('scores an off-topic retell low', () => {
    const r = scoreComprehension(p, 'I like video games', ['I don\'t know', 'I don\'t know']);
    expect(r.level).toBe(0);
  });
  it('scores ideas, not grammar', () => {
    const a = scoreComprehension(p, 'she be flipping the pancake and it fall on the floor', []);
    const b = scoreComprehension(p, 'she was flipping the pancake and it fell on the floor', []);
    expect(a.retellPct).toBe(b.retellPct);
  });
});

describe('triage', () => {
  const date = new Date('2026-12-15'); // winter, grade 3 p50 = 97
  it('finds word callers', () => {
    expect(triage({ wcpm: 110, accuracy: 0.98, level: 1, grade: 3, date })).toBe('word-caller');
  });
  it('sorts the other groups', () => {
    expect(triage({ wcpm: 110, accuracy: 0.98, level: 4, grade: 3, date })).toBe('on-track');
    expect(triage({ wcpm: 60, accuracy: 0.9, level: 4, grade: 3, date })).toBe('needs-decoding');
    expect(triage({ wcpm: 60, accuracy: 0.9, level: 1, grade: 3, date })).toBe('check-in');
  });
});
