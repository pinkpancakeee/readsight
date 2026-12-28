/** Class and student summaries for the teacher dashboard. */
import { applyOverrides, isError, type FluencyResult } from './align';
import { fluencyTarget } from './benchmarks';
import { SKILLS, type SkillId } from './phonics';
import { triage, type Group } from './triage';
import { gradeOf, type ClassRoom, type Session, type Student } from './store';
import { weekOf } from './dates';
import type { Grade } from './benchmarks';
import type { ChoiceKind } from '../data/passages';

export function fluencyOf(s: Session): FluencyResult {
  return s.overrides && Object.keys(s.overrides).length ? applyOverrides(s.fluency, s.overrides) : s.fluency;
}

export interface StudentSummary {
  student: Student;
  grade: Grade;
  sessions: Session[];
  latest?: Session;
  group?: Group;
  wcpm?: number;
  accuracy?: number;
  level?: number;
  target: number;
  trend: number[];
}

export function summarize(cls: ClassRoom, sessions: Session[]): StudentSummary[] {
  return cls.students.map((student) => {
    const mine = sessions.filter((s) => s.studentId === student.id).sort((a, b) => a.date.localeCompare(b.date));
    const latest = mine.at(-1);
    const grade = gradeOf(cls, student);
    const target = fluencyTarget(grade, latest ? new Date(latest.date) : new Date());
    if (!latest) return { student, grade, sessions: mine, target, trend: [] };
    const f = fluencyOf(latest);
    return {
      student, grade, sessions: mine, latest, target,
      wcpm: f.wcpm, accuracy: f.accuracy, level: latest.comprehension.level,
      group: triage({ wcpm: f.wcpm, accuracy: f.accuracy, level: latest.comprehension.level, grade, date: new Date(latest.date) }),
      trend: mine.map((s) => fluencyOf(s).wcpm),
    };
  });
}

export interface SkillStat { skill: SkillId; label: string; missed: number; seen: number; rate: number }

/** Per-skill error rate over a set of sessions: missed words / attempted words with that skill. */
export function skillProfile(sessions: Session[]): SkillStat[] {
  const missed = new Map<SkillId, number>();
  const seen = new Map<SkillId, number>();
  for (const s of sessions) {
    for (const w of fluencyOf(s).words) {
      if (w.status === 'not-reached') continue;
      for (const sk of w.skills) {
        seen.set(sk, (seen.get(sk) ?? 0) + 1);
        if (isError(w)) missed.set(sk, (missed.get(sk) ?? 0) + 1);
      }
    }
  }
  return [...seen.entries()]
    .map(([skill, n]) => ({ skill, label: SKILLS[skill].label, seen: n, missed: missed.get(skill) ?? 0, rate: (missed.get(skill) ?? 0) / n }))
    .filter((x) => x.missed > 0 && x.seen >= 3)
    .sort((a, b) => b.rate - a.rate || b.missed - a.missed);
}

/** Students who share a weak skill (missed 2+ words with it, error rate 20%+), for small-group lessons. */
export function skillGroups(summaries: StudentSummary[]): { skill: SkillId; label: string; tip: string; students: Student[] }[] {
  const groups = new Map<SkillId, Student[]>();
  for (const s of summaries) {
    const recent = s.sessions.slice(-2);
    for (const stat of skillProfile(recent)) {
      if (stat.missed >= 2 && stat.rate >= 0.2) groups.set(stat.skill, [...(groups.get(stat.skill) ?? []), s.student]);
    }
  }
  return [...groups.entries()]
    .map(([skill, students]) => ({ skill, label: SKILLS[skill].label, tip: SKILLS[skill].tip, students }))
    .filter((g) => g.students.length >= 2)
    .sort((a, b) => b.students.length - a.students.length)
    .slice(0, 5);
}

/** Words the most students missed in their latest session. */
export function classTroubleWords(summaries: StudentSummary[], top = 5): { word: string; count: number }[] {
  const counts = new Map<string, Set<string>>();
  for (const s of summaries) {
    if (!s.latest) continue;
    for (const w of fluencyOf(s.latest).words) {
      if (isError(w)) counts.set(w.norm, (counts.get(w.norm) ?? new Set()).add(s.student.id));
    }
  }
  return [...counts.entries()]
    .map(([word, set]) => ({ word, count: set.size }))
    .filter((x) => x.count >= 2)
    .sort((a, b) => b.count - a.count)
    .slice(0, top);
}

/* ---------------- Words missed over time ---------------- */

export interface MissedWord {
  word: string;
  /** readings in which the word was missed */
  times: number;
  /** readings in which the word came up at all */
  seen: number;
  studentIds: string[];
  lastMissed: string; // ISO
  /** missed the last time it came up, and not won back in practice since */
  tricky: boolean;
  skills: SkillId[];
}

/**
 * Every word missed across a set of readings, most often missed first. With
 * more than one student, a word is still tricky if it is for any of them.
 */
export function missedWords(sessions: Session[], students: Student[]): MissedWord[] {
  const wins = new Map(students.map((s) => [s.id, s.wordWins ?? {}]));
  const words = new Map<string, MissedWord & { last: Map<string, { missed: boolean; date: string }> }>();
  for (const s of [...sessions].sort((a, b) => a.date.localeCompare(b.date))) {
    const inThis = new Map<string, { missed: boolean; skills: SkillId[] }>();
    for (const w of fluencyOf(s).words) {
      // Single letters come from words spelled out in a story, not from reading.
      if (w.status === 'not-reached' || (w.norm.length === 1 && !/[ai]/.test(w.norm))) continue;
      inThis.set(w.norm, { missed: isError(w) || !!inThis.get(w.norm)?.missed, skills: w.skills });
    }
    for (const [word, { missed, skills }] of inThis) {
      let e = words.get(word);
      if (!e) words.set(word, (e = { word, times: 0, seen: 0, studentIds: [], lastMissed: '', tricky: false, skills, last: new Map() }));
      e.seen++;
      e.last.set(s.studentId, { missed, date: s.date });
      if (missed) {
        e.times++;
        e.lastMissed = s.date;
        if (!e.studentIds.includes(s.studentId)) e.studentIds.push(s.studentId);
      }
    }
  }
  return [...words.values()].filter((w) => w.times > 0).map(({ last, ...w }) => ({
    ...w,
    tricky: [...last].some(([id, l]) => l.missed && !((wins.get(id)?.[w.word] ?? '') > l.date)),
  })).sort((a, b) => b.studentIds.length - a.studentIds.length || b.times - a.times || b.lastMissed.localeCompare(a.lastMissed));
}

/** Words worth practicing now: still tricky, with little words like "the" and "it" last. */
export function wordsToPractice(sessions: Session[], student: Student): MissedWord[] {
  const tricky = missedWords(sessions, [student]).filter((w) => w.tricky && !w.word.endsWith("'s"));
  return [...tricky.filter((w) => w.word.length > 3), ...tricky.filter((w) => w.word.length <= 3)];
}

/* ---------------- Understanding by kind of question ---------------- */

export type UnderstandingKind = 'retell' | ChoiceKind;
export const UNDERSTANDING_LABELS: Record<UnderstandingKind, string> = {
  retell: 'Retelling the story', main: 'Finding the big idea', literal: 'Finding details', inference: 'Reading between the lines', vocab: 'Working out word meanings',
};

export interface UnderstandingStat { kind: UnderstandingKind; label: string; right: number; total: number; pct: number }

export function understandingProfile(sessions: Session[]): UnderstandingStat[] {
  const tally = new Map<UnderstandingKind, { right: number; total: number }>();
  const add = (kind: UnderstandingKind, ok: boolean) => {
    const t = tally.get(kind) ?? { right: 0, total: 0 };
    tally.set(kind, { right: t.right + (ok ? 1 : 0), total: t.total + 1 });
  };
  for (const s of sessions) {
    s.comprehension.ideas.forEach((i) => add('retell', i.found));
    s.comprehension.questions.forEach((q) => add(q.kind, q.correct));
  }
  return (Object.keys(UNDERSTANDING_LABELS) as UnderstandingKind[]).flatMap((kind) => {
    const t = tally.get(kind);
    return t ? [{ kind, label: UNDERSTANDING_LABELS[kind], ...t, pct: t.right / t.total }] : [];
  });
}

function groupBy<T>(list: T[], key: (x: T) => string): Map<string, T[]> {
  const out = new Map<string, T[]>();
  for (const x of list) out.set(key(x), [...(out.get(key(x)) ?? []), x]);
  return out;
}

/* ---------------- Passages finished ---------------- */

export interface PassageRecord { passageId: string; times: number; lastDate: string; bestWcpm: number; accuracy: number; understanding: number; studentIds: string[] }

/** One row per passage read, latest first. Accuracy and understanding are averages. */
export function passageRecords(sessions: Session[]): PassageRecord[] {
  const byPassage = groupBy(sessions, (s) => s.passageId);
  return [...byPassage].map(([passageId, list]) => ({
    passageId,
    times: list.length,
    lastDate: list.reduce((d, s) => (s.date > d ? s.date : d), ''),
    bestWcpm: Math.max(...list.map((s) => fluencyOf(s).wcpm)),
    accuracy: mean(list.map((s) => fluencyOf(s).accuracy))!,
    understanding: mean(list.map((s) => s.comprehension.pct))!,
    studentIds: [...new Set(list.map((s) => s.studentId))],
  })).sort((a, b) => b.lastDate.localeCompare(a.lastDate));
}

/* ---------------- Class averages ---------------- */

export function mean(values: number[]): number | undefined {
  return values.length ? values.reduce((a, b) => a + b, 0) / values.length : undefined;
}

export interface ClassStats {
  wcpm?: number; accuracy?: number; understanding?: number;
  atGoal: number; checked: number; readings: number; wordsRead: number;
}

/** Averages of each student's latest reading, so a child who reads more often doesn't count more. */
export function classStats(sums: StudentSummary[]): ClassStats {
  const checked = sums.filter((s) => s.latest);
  const all = sums.flatMap((s) => s.sessions);
  return {
    wcpm: mean(checked.map((s) => s.wcpm!)),
    accuracy: mean(checked.map((s) => s.accuracy!)),
    understanding: mean(checked.map((s) => s.latest!.comprehension.pct)),
    atGoal: checked.filter((s) => s.wcpm! >= s.target).length,
    checked: checked.length,
    readings: all.length,
    wordsRead: all.reduce((n, s) => n + fluencyOf(s).wordsAttempted, 0),
  };
}

export interface WeekPoint { week: string; wcpm: number; understanding: number; students: number }

/** The class average for each week: first each student's average, then the average of those. */
export function classByWeek(sums: StudentSummary[]): WeekPoint[] {
  const weeks = new Map<string, { wcpm: number; understanding: number }[]>();
  for (const s of sums) {
    for (const [week, list] of groupBy(s.sessions, (x) => weekOf(new Date(x.date)))) {
      const row = { wcpm: mean(list.map((x) => fluencyOf(x).wcpm))!, understanding: mean(list.map((x) => x.comprehension.pct))! };
      weeks.set(week, [...(weeks.get(week) ?? []), row]);
    }
  }
  return [...weeks].sort(([a], [b]) => a.localeCompare(b)).map(([week, rows]) => ({
    week, students: rows.length, wcpm: mean(rows.map((r) => r.wcpm))!, understanding: mean(rows.map((r) => r.understanding))!,
  }));
}
