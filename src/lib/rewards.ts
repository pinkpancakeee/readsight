/**
 * Stars, levels, badges and the weekly goal.
 *
 * Most stars are for effort (finishing, retelling, practicing) so a child who
 * finds reading hard can earn as much as a child who finds it easy. Nothing is
 * ever taken away: there are no streaks to lose and no ranking against others.
 * Stars and badges are worked out from the saved readings, so they always match.
 */
import { fluencyOf } from './analytics';
import { priceOf } from './avatar';
import { dayOf, weekOf } from './dates';
import type { Session, Student } from './store';
import { GENRES, passageById } from '../data/passages';

export interface StarLine { label: string; stars: number }

/** Reading only a few words is a false start, not a finished reading. */
const MIN_WORDS = 15;

/** Stars for one reading, given the readings that came before it. */
export function starsFor(s: Session, before: Session[]): StarLine[] {
  const f = fluencyOf(s);
  if (f.wordsCorrect < MIN_WORDS) return [{ label: 'Giving it a try', stars: 1 }];
  const lines: StarLine[] = [{ label: 'You read a story out loud', stars: 10 }];
  if (s.retell.trim()) lines.push({ label: 'You told the story back', stars: 5 });
  const right = s.comprehension.questions.filter((q) => q.correct).length;
  if (right) lines.push({ label: `You got ${right} ${right === 1 ? 'question' : 'questions'} right`, stars: right * 2 });
  if (s.practiced?.length) lines.push({ label: 'You practiced tricky words', stars: 5 });
  const last = before.at(-1);
  if (last && f.wcpm > fluencyOf(last).wcpm) lines.push({ label: 'You read faster than last time', stars: 5 });
  const genre = passageById(s.passageId)?.genre;
  if (genre && before.length && !before.some((b) => passageById(b.passageId)?.genre === genre)) {
    lines.push({ label: `You tried something new: ${GENRES[genre].label.toLowerCase()}`, stars: 5 });
  }
  return lines;
}

export const sumStars = (lines: StarLine[]) => lines.reduce((n, l) => n + l.stars, 0);
export const STARS_PER_WORD_WIN = 2;

export function totalStars(sessions: Session[], student?: Student): number {
  const fromReading = sessions.reduce((n, s, i) => n + sumStars(starsFor(s, sessions.slice(0, i))), 0);
  return fromReading + Object.keys(student?.wordWins ?? {}).length * STARS_PER_WORD_WIN;
}

/** Stars left to spend. Spending never lowers the level. */
export function starsToSpend(sessions: Session[], student: Student): number {
  return totalStars(sessions, student) - (student.owned ?? []).reduce((n, k) => n + priceOf(k), 0);
}

const LEVELS = [
  { at: 0, name: 'New Reader' }, { at: 40, name: 'Page Turner' }, { at: 100, name: 'Word Explorer' }, { at: 180, name: 'Story Seeker' },
  { at: 280, name: 'Book Buddy' }, { at: 400, name: 'Chapter Champ' }, { at: 600, name: 'Tale Teller' }, { at: 850, name: 'Library Legend' },
];

export function levelFor(stars: number) {
  const i = LEVELS.filter((l) => stars >= l.at).length - 1;
  const next = LEVELS[i + 1];
  return {
    number: i + 1, name: LEVELS[i].name, next: next?.name,
    toNext: next ? next.at - stars : 0,
    pct: next ? (stars - LEVELS[i].at) / (next.at - LEVELS[i].at) : 1,
  };
}

/* ---------------- Weekly goal ---------------- */

export const WEEKLY_GOAL = 3;

/** Different days read in each week. */
function daysPerWeek(sessions: Session[]): Map<string, Set<string>> {
  const weeks = new Map<string, Set<string>>();
  for (const s of sessions) {
    const d = new Date(s.date);
    weeks.set(weekOf(d), (weeks.get(weekOf(d)) ?? new Set()).add(dayOf(d)));
  }
  return weeks;
}

export function daysThisWeek(sessions: Session[], now = new Date()): number {
  return daysPerWeek(sessions).get(weekOf(now))?.size ?? 0;
}

/* ---------------- Badges ---------------- */

export interface Badge { id: string; emoji: string; name: string; how: string; have: number; need: number; earned: boolean }

export function badgesFor(sessions: Session[], student?: Student): Badge[] {
  const real = sessions.filter((s) => fluencyOf(s).wordsCorrect >= MIN_WORDS);
  const stories = new Set(real.map((s) => s.passageId)).size;
  const genres = new Set(real.map((s) => passageById(s.passageId)?.genre).filter(Boolean)).size;
  const faster = real.filter((s, i) => i > 0 && fluencyOf(s).wcpm > fluencyOf(real[i - 1]).wcpm).length;
  const allRight = real.filter((s) => s.comprehension.questions.length >= 2 && s.comprehension.questions.every((q) => q.correct)).length;
  const bigRetell = real.filter((s) => s.comprehension.ideas.length > 0 && s.comprehension.retellPct >= 0.75).length;
  const again = real.length - stories;
  const words = Object.keys(student?.wordWins ?? {}).length;
  const bestWeek = Math.max(0, ...[...daysPerWeek(real).values()].map((d) => d.size));
  const b = (id: string, emoji: string, name: string, how: string, have: number, need: number): Badge => ({ id, emoji, name, how, have: Math.min(have, need), need, earned: have >= need });
  return [
    b('first', '🌱', 'First Story', 'Finish your first reading', real.length, 1),
    b('five', '📚', 'Book Stack', 'Read 5 different stories', stories, 5),
    b('ten', '🏔️', 'Story Mountain', 'Read 10 different stories', stories, 10),
    b('genres', '🧭', 'Genre Explorer', 'Try all 5 kinds of stories', genres, 5),
    b('faster', '🚀', 'Speed Grower', 'Beat your last speed 3 times', faster, 3),
    b('retell', '🎤', 'Story Teller', 'Tell back most of a story', bigRetell, 1),
    b('sharp', '🧠', 'Sharp Thinker', 'Get every question right', allRight, 1),
    b('words', '💪', 'Word Hero', 'Win back 5 tricky words', words, 5),
    b('again', '🔁', 'Second Look', 'Read a story again', again, 1),
    b('week', '🗓️', 'Weekly Reader', `Read on ${WEEKLY_GOAL} days in one week`, bestWeek, WEEKLY_GOAL),
  ];
}
