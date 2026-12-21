/**
 * Demo class for showing the teacher dashboard without real recordings.
 * Each fake student reads real passages through the real scoring engine:
 * we simulate what a recognizer would hear (with that student's typical
 * mistakes) and score it exactly like a live session.
 */
import { scoreReading, type SpokenWord } from './align';
import { scoreComprehension } from './comprehension';
import { tagSkills, type SkillId } from './phonics';
import { tokenizePassage } from './text';
import { PASSAGES } from '../data/passages';
import { store, uid, type Session } from './store';

interface Profile {
  nickname: string;
  wps: number; // words per second while reading
  weak: SkillId[]; // skills they misread
  missRate: number; // chance to misread a word with a weak skill
  dialect: boolean;
  retell: 'strong' | 'some' | 'weak';
  growth: number; // wps gained per week
}

const PROFILES: Profile[] = [
  { nickname: 'Aaliyah', wps: 1.9, weak: [], missRate: 0, dialect: true, retell: 'strong', growth: 0.05 },
  { nickname: 'Marcus', wps: 1.95, weak: ['multisyllable'], missRate: 0.04, dialect: true, retell: 'weak', growth: 0.04 },
  { nickname: 'Sofia', wps: 1.05, weak: ['vowel-teams', 'silent-letters'], missRate: 0.6, dialect: false, retell: 'strong', growth: 0.08 },
  { nickname: 'Jaylen', wps: 1.0, weak: ['vowel-teams', 'r-controlled', 'multisyllable'], missRate: 0.55, dialect: true, retell: 'weak', growth: 0.03 },
  { nickname: 'Emma', wps: 1.8, weak: ['silent-letters'], missRate: 0.2, dialect: false, retell: 'strong', growth: 0.05 },
  { nickname: 'Omar', wps: 1.85, weak: [], missRate: 0, dialect: false, retell: 'weak', growth: 0.02 },
  { nickname: 'Destiny', wps: 1.2, weak: ['digraphs', 'endings'], missRate: 0.5, dialect: true, retell: 'some', growth: 0.07 },
  { nickname: 'Kai', wps: 1.6, weak: ['multisyllable'], missRate: 0.3, dialect: false, retell: 'strong', growth: 0.06 },
];

/** Deterministic random numbers so the demo looks the same every time. */
function rng(seed: number) {
  return () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
}

function misread(word: string): string {
  if (word.length <= 3) return word.slice(0, -1) + 'a';
  return word.slice(0, Math.ceil(word.length / 2)) + (word.endsWith('s') ? 'z' : 'ed');
}

function dialectize(word: string): string | null {
  if (word === 'this') return 'dis';
  if (word === 'with') return 'wif';
  if (word === 'that') return 'dat';
  if (/(st|nd)$/.test(word) && word.length > 3) return word.slice(0, -1);
  return null;
}

function simulateReading(text: string, p: Profile, wps: number, rand: () => number): SpokenWord[] {
  const out: SpokenWord[] = [];
  let t = 0.6;
  for (const tok of tokenizePassage(text)) {
    if (t > 60) break;
    let w = tok.norm;
    const skills = tagSkills(w);
    const weak = skills.some((s) => p.weak.includes(s));
    if (weak && rand() < p.missRate) {
      if (rand() < 0.25) { t += 3.4; } // long pause, then a guess
      if (rand() < 0.2) continue; // skipped
      w = misread(w);
    } else if (p.dialect) {
      w = dialectize(w) ?? w;
    }
    const dur = 1 / wps;
    out.push({ text: w, start: t, end: t + dur * 0.8 });
    t += dur * (0.8 + rand() * 0.4);
  }
  return out;
}

function simulateRetell(passageId: string, quality: Profile['retell'], rand: () => number): { retell: string; answers: string[] } {
  const p = PASSAGES.find((x) => x.id === passageId)!;
  const n = quality === 'strong' ? 4 : quality === 'some' ? 2 : 1;
  const ideas = p.keyIdeas.slice(0, quality === 'weak' ? 5 : 5).filter((_, i) => (quality === 'weak' ? i === 4 : true)).slice(0, n);
  const retell = quality === 'weak'
    ? `it was about ${p.keyIdeas[0].keywords[0]} and um I don't remember`
    : ideas.map((i) => i.keywords[0]).join(' and then ');
  const answers = p.questions.map((q) => (quality === 'strong' || (quality === 'some' && q.kind === 'literal') ? q.accept[0] : rand() < 0.3 ? q.accept[0] : "I don't know"));
  return { retell, answers };
}

export function loadDemoClass(): string {
  const existing = store.classes().find((c) => c.name === 'Demo: Ms. Rivera\'s 3rd grade');
  if (existing) store.deleteClass(existing.id);
  const cls = store.createClass('Demo: Ms. Rivera\'s 3rd grade', 3, PROFILES.map((p) => p.nickname));
  const rand = rng(42);
  const passages = ['bees', 'belle-isle', 'cars'];
  const now = Date.now();
  cls.students.forEach((s, i) => {
    const prof = PROFILES[i];
    passages.forEach((pid, week) => {
      const passage = PASSAGES.find((p) => p.id === pid)!;
      const wps = prof.wps + prof.growth * week * 4;
      const spoken = simulateReading(passage.text, prof, wps, rand);
      const fluency = scoreReading(passage.text, spoken, { maxSeconds: 60 });
      const { retell, answers } = simulateRetell(pid, prof.retell, rand);
      const session: Session = {
        id: uid(), classId: cls.id, studentId: s.id, passageId: pid,
        date: new Date(now - (2 - week) * 7 * 864e5 - i * 3600e3).toISOString(),
        fluency, comprehension: scoreComprehension(passage, retell, answers), retell,
      };
      store.saveSession(session);
    });
  });
  return cls.id;
}
