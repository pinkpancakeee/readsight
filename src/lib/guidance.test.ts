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
