import { beforeEach, describe, expect, it } from 'vitest';
import { PASSAGES, passageById } from '../data/passages';
import { scoreReading } from './align';
import { classByWeek, classStats, missedWords, passageRecords, summarize, understandingProfile } from './analytics';
import { flipQuestion, scoreComprehension, shuffledChoices } from './comprehension';
import { toCsv } from './download';
import { badgesFor, daysThisWeek, levelFor, starsFor, starsToSpend, sumStars, totalStars } from './rewards';
import { inviteFor, store, type Session } from './store';
import { loadDemoClass } from './demo';

// A tiny stand-in for the browser's storage.
const saved = new Map<string, string>();
Object.assign(globalThis, {
  localStorage: { getItem: (k: string) => saved.get(k) ?? null, setItem: (k: string, v: string) => void saved.set(k, v) },
  window: { dispatchEvent: () => true },
});
beforeEach(() => saved.clear());

function reading(passageId: string, date: string, opts: { studentId?: string; swap?: Record<string, string>; pace?: number; retell?: string } = {}): Session {
  const p = passageById(passageId)!;
  const pace = opts.pace ?? 0.5;
  const spoken = p.text.split(' ').map((w, i) => {
    const plain = w.toLowerCase().replace(/[^a-z']/g, '');
    return { text: opts.swap?.[plain] ?? plain, start: i * pace, end: i * pace + pace * 0.8 };
  });
  return {
    id: `${passageId}-${date}-${opts.studentId ?? 's'}`, classId: 'c', studentId: opts.studentId ?? 's', passageId, date,
    fluency: scoreReading(p.text, spoken, { maxSeconds: 60 }),
    comprehension: scoreComprehension(p, opts.retell ?? p.text, p.questions.map((q) => q.accept[0]), p.choices!.map((q) => q.answer)),
    retell: opts.retell ?? p.text,
  };
}

describe('question bank', () => {
  it('has two multiple-choice questions and a model answer per spoken question for every passage', () => {
    for (const p of PASSAGES) {
      expect(p.choices?.length, p.id).toBe(2);
      for (const q of p.choices!) {
        expect(['main', 'vocab', 'literal', 'inference'], `${p.id} ${q.id}`).toContain(q.kind);
        expect(new Set([q.answer, ...q.wrong]).size, `${p.id} ${q.id} needs 3 different choices`).toBe(3);
        expect(shuffledChoices(p.id, q).sort()).toEqual([q.answer, ...q.wrong].sort());
      }
      for (const q of p.questions) expect(q.model, `${p.id} ${q.id}`).toBeTruthy();
    }
  });
  it('marks every model answer as right', () => {
    for (const p of PASSAGES) {
      const r = scoreComprehension(p, '', p.questions.map((q) => q.model!));
      expect(r.questions.filter((q) => !q.correct).map((q) => q.id), p.id).toEqual([]);
    }
  });
  it('spreads the right answer across positions', () => {
    const at = [0, 0, 0];
    for (const p of PASSAGES) for (const q of p.choices!) at[shuffledChoices(p.id, q).indexOf(q.answer)]++;
    for (const n of at) expect(n).toBeGreaterThan(45);
  });
  it('lets an adult change a mark and rescores', () => {
    const p = passageById('bees')!;
    const c = scoreComprehension(p, 'bees make honey', ['purple', 'purple'], p.choices!.map((q) => q.answer));
    expect(c.questionPct).toBe(0.5);
    const fixed = flipQuestion(c, 'q1');
    expect(fixed.questionPct).toBe(0.75);
    expect(fixed.questions.find((q) => q.id === 'q1')!.changed).toBe(true);
    expect(flipQuestion(fixed, 'q1').questions.find((q) => q.id === 'q1')!.changed).toBe(false);
  });
});

describe('rewards', () => {
  const a = reading('bees', '2026-12-07T10:00:00', { pace: 0.6 });
  const b = reading('wind-and-sun', '2026-12-09T10:00:00', { pace: 0.5 });
  it('gives most stars for effort, and extra for growth', () => {
    expect(sumStars(starsFor(a, []))).toBe(10 + 5 + 8);
    const labels = starsFor(b, [a]).map((l) => l.label);
    expect(labels).toContain('You read faster than last time');
    expect(labels.some((l) => l.includes('something new'))).toBe(true);
  });
  it('gives one star for a false start', () => {
    const p = passageById('bees')!;
    expect(sumStars(starsFor({ ...a, fluency: scoreReading(p.text, [{ text: 'honey', start: 0, end: 0.4 }]) }, []))).toBe(1);
  });
  it('spending stars does not lower the level', () => {
    const s = { id: 's', nickname: 'Jay', owned: ['hat:cap'] };
    expect(starsToSpend([a, b], s)).toBe(totalStars([a, b], s) - 30);
    expect(levelFor(totalStars([a, b], s)).number).toBeGreaterThan(1);
  });
  it('counts different days in the week and earns badges', () => {
    expect(daysThisWeek([a, b], new Date('2026-12-10T10:00:00'))).toBe(2);
    const badges = badgesFor([a, b, reading('bees', '2026-12-11T10:00:00')]);
    expect(badges.find((x) => x.id === 'week')!.earned).toBe(true);
    expect(badges.find((x) => x.id === 'again')!.earned).toBe(true);
    expect(badges.find((x) => x.id === 'ten')!.earned).toBe(false);
  });
});

describe('progress tracking', () => {
  it('lists missed words, and clears them once read or practiced correctly', () => {
    const miss = reading('bees', '2026-12-07T10:00:00Z', { swap: { nectar: 'purple' } });
    const jay = { id: 's', nickname: 'Jay' };
    expect(missedWords([miss], [jay]).find((w) => w.word === 'nectar')).toMatchObject({ times: 1, tricky: true });
    expect(missedWords([miss, reading('bees', '2026-12-08T10:00:00Z')], [jay]).find((w) => w.word === 'nectar')).toMatchObject({ times: 1, seen: 2, tricky: false });
    expect(missedWords([miss], [{ ...jay, wordWins: { nectar: '2026-12-08T10:00:00Z' } }]).find((w) => w.word === 'nectar')!.tricky).toBe(false);
  });
  it('averages students, not readings', () => {
    const cls = store.createClass('Room 1', 3, ['Jay', 'Mia']);
    const [jay, mia] = cls.students.map((s) => s.id);
    const all = [
      reading('bees', '2026-12-07T10:00:00', { studentId: jay, pace: 0.5 }), reading('bees', '2026-12-08T10:00:00', { studentId: jay, pace: 0.5 }),
      reading('bees', '2026-12-08T10:00:00', { studentId: mia, pace: 1 }),
    ];
    const sums = summarize(cls, all);
    expect(classStats(sums).wcpm).toBeCloseTo((sums[0].wcpm! + sums[1].wcpm!) / 2);
    const [week] = classByWeek(sums);
    expect(week.students).toBe(2);
    expect(week.wcpm).toBeCloseTo((sums[0].wcpm! + sums[1].wcpm!) / 2);
    expect(passageRecords(all)[0]).toMatchObject({ passageId: 'bees', times: 3, studentIds: [jay, mia] });
  });
  it('splits understanding by kind of question', () => {
    const p = understandingProfile([reading('bees', '2026-12-07T10:00:00')]);
    expect(p.map((x) => x.kind)).toContain('main');
    expect(p.every((x) => x.pct === 1)).toBe(true);
  });
});

describe('storage', () => {
  it('saves a reading compactly and reads it back the same', () => {
    const s = reading('bees', '2026-12-07T10:00:00', { swap: { nectar: 'purple', the: 'da' } });
    store.saveSession(s);
    const back = store.sessionsFor('s')[0];
    const plain = (x: Session) => x.fluency.words.map((w) => [w.index, w.display, w.norm, w.status, w.skills, w.hesitation, w.dialectRule, w.status === 'correct' ? undefined : w.spoken]);
    expect(plain(back)).toEqual(plain(s));
    expect([...saved.values()][0].length).toBeLessThan(12000);
  });
  it('still opens readings saved by the first version', () => {
    const s = reading('bees', '2026-12-07T10:00:00');
    saved.set('readsight-v1', JSON.stringify({ classes: [], sessions: [s] }));
    expect(store.sessionsFor('s')[0].fluency.words[0]).toEqual(s.fluency.words[0]);
  });
  it('moves progress to another device without doubling it', () => {
    const cls = store.createClass('Room 1', 3, ['Jay']);
    const invite = inviteFor(cls);
    const teacher = new Map(saved);
    // the child's device
    saved.clear();
    const there = store.joinFromInvite(decodeURIComponent(invite))!;
    const jay = store.addStudent(there.id, { nickname: 'jay' })!;
    store.saveSession({ ...reading('bees', '2026-12-07T10:00:00', { studentId: jay.id }), classId: there.id });
    const file = JSON.parse(JSON.stringify(store.progressFile(there.id, jay.id)));
    // back on the teacher's device
    saved.clear();
    teacher.forEach((v, k) => saved.set(k, v));
    expect(store.importProgress(cls.id, file)).toEqual({ students: 1, readings: 1 });
    expect(store.importProgress(cls.id, file).readings).toBe(0);
    expect(store.classById(cls.id)!.students).toHaveLength(1);
    expect(store.sessions(cls.id)).toHaveLength(1);
    expect(() => store.importProgress(cls.id, { hello: 1 })).toThrow();
  });
  it('loads a demo class that fills all four groups', () => {
    const id = loadDemoClass();
    const sums = summarize(store.classById(id)!, store.sessions(id));
    expect(new Set(sums.map((s) => s.group)).size).toBe(4);
    for (const s of sums) expect(starsToSpend(s.sessions, s.student), s.student.nickname).toBeGreaterThanOrEqual(0);
  });
});

it('spreadsheet export quotes commas and disarms formulas', () => {
  expect(toCsv([['a,b', '=1+1', 3]])).toBe('"a,b",\'=1+1,3');
});
