/** Class and student summaries for the teacher dashboard. */
import { applyOverrides, isError, type FluencyResult } from './align';
import { fluencyTarget } from './benchmarks';
import { SKILLS, type SkillId } from './phonics';
import { triage, type Group } from './triage';
import type { ClassRoom, Session, Student } from './store';

export function fluencyOf(s: Session): FluencyResult {
  return s.overrides && Object.keys(s.overrides).length ? applyOverrides(s.fluency, s.overrides) : s.fluency;
}

export interface StudentSummary {
  student: Student;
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
    const target = fluencyTarget(cls.grade, latest ? new Date(latest.date) : new Date());
    if (!latest) return { student, sessions: mine, target, trend: [] };
    const f = fluencyOf(latest);
    return {
      student, sessions: mine, latest, target,
      wcpm: f.wcpm, accuracy: f.accuracy, level: latest.comprehension.level,
      group: triage({ wcpm: f.wcpm, accuracy: f.accuracy, level: latest.comprehension.level, grade: cls.grade, date: new Date(latest.date) }),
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
