import { describe, expect, it } from 'vitest';
import { scoreReading } from './align';
import { scoreComprehension } from './comprehension';
import { recommendNextPassage, studentNextSteps } from './guidance';
import { PASSAGES, wordCount, passageById } from '../data/passages';
import type { Session } from './store';

describe('passage library', () => {
  it('has at least 4 passages for every grade 1 to 5 and unique ids', () => {
    for (const g of [1, 2, 3, 4, 5]) expect(PASSAGES.filter((p) => p.grade === g).length).toBeGreaterThanOrEqual(4);
    expect(new Set(PASSAGES.map((p) => p.id)).size).toBe(PASSAGES.length);
  });
  it('keeps passages at a length that fits one minute of reading for the grade', () => {
    const limits: Record<number, [number, number]> = { 1: [50, 110], 2: [100, 170], 3: [110, 190], 4: [150, 260], 5: [150, 300] };
    for (const p of PASSAGES) {
      const [lo, hi] = limits[p.grade];
      expect(wordCount(p), `${p.id} has ${wordCount(p)} words`).toBeGreaterThanOrEqual(lo);
      expect(wordCount(p), `${p.id} has ${wordCount(p)} words`).toBeLessThanOrEqual(hi);
    }
  });
  it('every key idea can be found when the passage itself is retold', () => {
    for (const p of PASSAGES) {
      const r = scoreComprehension(p, p.text, p.questions.map((q) => q.accept[0]));
      const missing = r.ideas.filter((i) => !i.found).map((i) => i.id);
      expect(missing, `${p.id} ideas never matched`).toEqual([]);
      expect(r.questions.every((q) => q.correct), `${p.id} questions`).toBe(true);
    }
  });
});

function session(passageId: string, spokenText: string, retell: string, date: string): Session {
  const p = passageById(passageId)!;
  let t = 0;
  const spoken = spokenText.split(' ').map((w) => { const s = { text: w, start: t, end: t + 0.3 }; t += 0.35; return s; });
  return {
    id: passageId + date, classId: 'c', studentId: 's', passageId, date,
    fluency: scoreReading(p.text, spoken, { maxSeconds: 60 }),
    comprehension: scoreComprehension(p, retell, p.questions.map((q) => q.accept[0])), retell,
  };
}

describe('recommendations', () => {
  it('steps up a grade after an accurate, fast, well-understood read', () => {
    const p = passageById('garden')!;
    const s = session('garden', p.text.toLowerCase().replace(/[^a-z' ]/g, ''), p.text, '2026-12-10T10:00:00Z');
    expect(recommendNextPassage(2, [s]).grade).toBe(3);
  });
  it('steps down when the passage was too hard', () => {
    const s = session('bees', 'honey bees are bus insect they liv togeth in a hom call a hiv', '', '2026-12-10T10:00:00Z');
    expect(recommendNextPassage(3, [s]).grade).toBe(2);
  });
  it('gives a student practice words and a next passage', () => {
    const s = session('pip-pup', 'pip is a littel pup he likes to run and dig', 'a dog', '2026-12-10T10:00:00Z');
    const steps = studentNextSteps(s.fluency, s.comprehension, [s], 1);
    expect(steps.goals[0].text).toContain('little');
    expect(steps.next.id).not.toBe('pip-pup');
  });
});

import { buildKeyIdeas, cleanText, estimateGrade, makeCustomPassage } from './customPassages';

describe('custom passages', () => {
  const text = 'Maya found a small turtle near the pond. The turtle had a cracked shell. Maya carried the turtle home in a box. ' +
    'Her mom called the animal doctor. The doctor fixed the shell with special glue. After two weeks, Maya let the turtle go back into the pond.';
  it('cleans text from photos', () => {
    expect(cleanText('The tur-\ntle was  slow.\nIt ate | leaves.')).toBe('The turtle was slow. It ate leaves.');
  });
  it('builds a main idea and details', () => {
    const ideas = buildKeyIdeas('Maya and the Turtle', text);
    expect(ideas[0].main).toBe(true);
    expect(ideas[0].keywords).toContain('turtle');
    expect(ideas.length).toBeGreaterThanOrEqual(3);
  });
  it('estimates an early grade for simple text', () => {
    expect(estimateGrade(text)).toBeLessThanOrEqual(3);
  });
  it('scores the retell alone when there are no questions', () => {
    const p = makeCustomPassage({ title: 'Maya and the Turtle', grade: 2, genre: 'fiction', text, source: 'paste' });
    const c = scoreComprehension(p, 'Maya found a turtle with a cracked shell and the doctor used glue and she let it go in the pond', []);
    expect(c.questions.length).toBe(0);
    expect(c.level).toBeGreaterThanOrEqual(3);
  });
});

import { splitHeading } from './customPassages';
describe('photo headings', () => {
  it('uses a short first line as the title', () => {
    const r = splitHeading('The Lost Kite\n\nSam had a red kite with a long tail. One windy day the string slipped out of his hand and away it went.');
    expect(r.title).toBe('The Lost Kite');
    expect(cleanText(r.body)).toMatch(/^Sam had/);
  });
});
