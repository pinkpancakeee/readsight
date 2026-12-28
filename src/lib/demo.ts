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
import { store, uid, type Session, type Student } from './store';
import type { AvatarLook } from './avatar';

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
  { nickname: 'Jaylen', wps: 1.0, weak: ['vowel-teams', 'r-controlled', 'multisyllable'], missRate: 0.35, dialect: true, retell: 'weak', growth: 0.03 },
  { nickname: 'Emma', wps: 1.8, weak: ['silent-letters'], missRate: 0.2, dialect: false, retell: 'strong', growth: 0.05 },
  { nickname: 'Omar', wps: 1.85, weak: [], missRate: 0, dialect: false, retell: 'weak', growth: 0.02 },
  { nickname: 'Destiny', wps: 1.2, weak: ['digraphs', 'endings'], missRate: 0.5, dialect: true, retell: 'some', growth: 0.07 },
  { nickname: 'Kai', wps: 1.6, weak: ['multisyllable'], missRate: 0.3, dialect: false, retell: 'strong', growth: 0.06 },
];

const LOOKS: Record<string, { look: AvatarLook; favorite: Student['favorite']; owned?: string[] }> = {
  Aaliyah: { look: { animal: 'cat', color: '#9B7FD1', hat: 'flowers', extra: 'none', scene: 'meadow' }, favorite: 'poetry', owned: ['hat:flowers'] },
  Marcus: { look: { animal: 'bear', color: '#B98A63', hat: 'cap', extra: 'none', scene: 'plain' }, favorite: 'biography', owned: ['hat:cap'] },
  Sofia: { look: { animal: 'bunny', color: '#EC8FA8', hat: 'bow', extra: 'none', scene: 'clouds' }, favorite: 'fiction', owned: ['scene:clouds'] },
  Jaylen: { look: { animal: 'frog', color: '#6CBF93', hat: 'none', extra: 'scarf', scene: 'meadow' }, favorite: 'nonfiction', owned: ['extra:scarf'] },
  Emma: { look: { animal: 'fox', color: '#F29B5C', hat: 'headphones', extra: 'none', scene: 'plain' }, favorite: 'fiction', owned: ['hat:headphones'] },
  Omar: { look: { animal: 'owl', color: '#6FA8E6', hat: 'none', extra: 'glasses', scene: 'clouds' }, favorite: 'nonfiction', owned: ['scene:clouds'] },
  Destiny: { look: { animal: 'cat', color: '#F0C552', hat: 'party', extra: 'none', scene: 'meadow' }, favorite: 'folktale', owned: ['hat:party'] },
  Kai: { look: { animal: 'bear', color: '#6FA8E6', hat: 'none', extra: 'shades', scene: 'ocean' }, favorite: 'nonfiction', owned: ['extra:shades'] },
};

/** Chance of tapping the right choice, by how well this student understands. */
const PICK_RIGHT: Record<Profile['retell'], Record<string, number>> = {
  strong: { main: 0.95, literal: 0.95, inference: 0.85, vocab: 0.85 },
  some: { main: 0.8, literal: 0.85, inference: 0.45, vocab: 0.5 },
  weak: { main: 0.45, literal: 0.6, inference: 0.2, vocab: 0.4 },
};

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

function simulateRetell(passageId: string, quality: Profile['retell'], rand: () => number): { retell: string; answers: string[]; picks: string[] } {
  const p = PASSAGES.find((x) => x.id === passageId)!;
  const n = quality === 'strong' ? 4 : quality === 'some' ? 2 : 1;
  const ideas = p.keyIdeas.slice(0, quality === 'weak' ? 5 : 5).filter((_, i) => (quality === 'weak' ? i === 4 : true)).slice(0, n);
  const retell = quality === 'weak'
    ? `it was about ${p.keyIdeas[0].keywords[0]} and um I don't remember`
    : ideas.map((i) => i.keywords[0]).join(' and then ');
  const answers = p.questions.map((q) => (quality === 'strong' || (quality === 'some' && q.kind === 'literal') ? q.accept[0] : rand() < 0.3 ? q.accept[0] : "I don't know"));
  const picks = (p.choices ?? []).map((q) => (rand() < PICK_RIGHT[quality][q.kind] ? q.answer : q.wrong[0]));
  return { retell, answers, picks };
}

export function loadDemoClass(): string {
  const existing = store.classes().find((c) => c.name === 'Demo: Ms. Rivera\'s 3rd grade');
  if (existing) store.deleteClass(existing.id);
  const cls = store.createClass('Demo: Ms. Rivera\'s 3rd grade', 3, PROFILES.map((p) => p.nickname));
  const rand = rng(42);
  const passages = ['bees', 'spelling-bee', 'wind-and-sun', 'octopus', 'my-block'];
  const now = Date.now();
  cls.students.forEach((s, i) => {
    const prof = PROFILES[i];
    store.updateStudent(cls.id, s.id, LOOKS[prof.nickname]);
    passages.forEach((pid, week) => {
      const passage = PASSAGES.find((p) => p.id === pid)!;
      const wps = prof.wps + prof.growth * week * 2;
      const spoken = simulateReading(passage.text, prof, wps, rand);
      const fluency = scoreReading(passage.text, spoken, { maxSeconds: 60 });
      const { retell, answers, picks } = simulateRetell(pid, prof.retell, rand);
      const session: Session = {
        id: uid(), classId: cls.id, studentId: s.id, passageId: pid,
        date: new Date(now - (passages.length - 1 - week) * 7 * 864e5 - i * 3600e3).toISOString(),
        fluency, comprehension: scoreComprehension(passage, retell, answers, picks), retell,
        practiced: week % 2 ? ['practice'] : undefined,
      };
      store.saveSession(session);
    });
  });
  return cls.id;
}
