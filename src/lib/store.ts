/**
 * Local-first storage. Everything lives in this browser's localStorage, which
 * fits a classroom "reading station" Chromebook and keeps student data on the
 * school's device. Students are stored by nickname only. No audio is saved.
 */
import type { FluencyResult, WordResult, WordStatus } from './align';
import type { ComprehensionResult } from './comprehension';
import type { Grade } from './benchmarks';
import type { DialectRule } from './dialect';
import { tagSkills } from './phonics';
import { normalizeWord } from './text';
import type { AvatarLook } from './avatar';
import type { Genre } from '../data/passages';

export interface Student {
  id: string;
  nickname: string;
  /** Only for home readers, who don't share one class grade. */
  grade?: Grade;
  look?: AvatarLook;
  favorite?: Genre;
  /** Character items bought with stars. */
  owned?: string[];
  /** Tricky words the student later said correctly in word practice, with the date. */
  wordWins?: Record<string, string>;
}
export interface ClassRoom { id: string; name: string; code: string; grade: Grade; students: Student[]; createdAt: string; assignedPassageId?: string; home?: boolean }
export interface Session {
  id: string;
  classId: string;
  studentId: string;
  passageId: string;
  date: string; // ISO
  fluency: FluencyResult;
  comprehension: ComprehensionResult;
  retell: string;
  overrides?: Record<number, WordStatus>;
  practiced?: string[];
}

interface DB { classes: ClassRoom[]; sessions: Session[] }
const KEY = 'readsight-v1';

/* ---------------- Compact words ---------------- */

/**
 * A reading has 60 to 300 words, and browsers allow about 5 MB, so each word is
 * saved as a short array. Fields that can be worked out again (phonics skills,
 * the plain form of the word) are not saved. This fits thousands of readings
 * instead of about 150.
 */
type PackedWord = string | [display: string, status: number, spoken: string | 0, start: number | 0, flags: number, rule?: DialectRule];
const STATUSES: WordStatus[] = ['correct', 'dialect', 'substitution', 'omission', 'not-reached'];

function packWord(w: WordResult): PackedWord {
  const flags = (w.hesitation ? 1 : 0) + (w.selfCorrected ? 2 : 0) + (w.repeated ? 4 : 0);
  if (w.status === 'correct' && !flags) return w.display;
  const packed: PackedWord = [w.display, STATUSES.indexOf(w.status), w.spoken ?? 0, w.start ? Math.round(w.start * 10) / 10 : 0, flags];
  if (w.dialectRule) packed.push(w.dialectRule);
  return packed;
}

const skillCache = new Map<string, WordResult['skills']>();
function skillsOf(norm: string) {
  let s = skillCache.get(norm);
  if (!s) skillCache.set(norm, (s = tagSkills(norm)));
  return s;
}

function unpackWord(p: PackedWord | WordResult, index: number): WordResult {
  if (typeof p === 'object' && !Array.isArray(p)) return p; // saved by an older version
  const [display, status, spoken, start, flags, dialectRule] = typeof p === 'string' ? [p, 0, 0, 0, 0, undefined] as const : p;
  const norm = normalizeWord(display);
  return {
    index, display, norm, status: STATUSES[status], skills: skillsOf(norm),
    hesitation: !!(flags & 1), selfCorrected: !!(flags & 2), repeated: !!(flags & 4),
    ...(spoken ? { spoken } : {}), ...(start ? { start } : {}), ...(dialectRule ? { dialectRule } : {}),
  };
}

type PackedSession = Omit<Session, 'fluency'> & { fluency: Omit<FluencyResult, 'words'> & { words: (PackedWord | WordResult)[] } };
const pack = (s: Session): PackedSession => ({ ...s, fluency: { ...s.fluency, words: s.fluency.words.map(packWord) } });
const unpack = (s: PackedSession): Session => ({ ...s, fluency: { ...s.fluency, words: s.fluency.words.map(unpackWord) } });

/* ---------------- Reading and writing ---------------- */

let cache: { raw: string; db: DB } | null = null;

function read(): DB {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      if (cache?.raw !== raw) {
        const db = JSON.parse(raw) as { classes: ClassRoom[]; sessions: PackedSession[] };
        cache = { raw, db: { classes: db.classes, sessions: db.sessions.map(unpack) } };
      }
      // Hand out copies of the lists, so callers can change them before writing.
      return { classes: structuredClone(cache.db.classes), sessions: [...cache.db.sessions] };
    }
  } catch { /* fall through */ }
  return { classes: [], sessions: [] };
}

function write(db: DB) {
  localStorage.setItem(KEY, JSON.stringify({ classes: db.classes, sessions: db.sessions.map(pack) }));
  window.dispatchEvent(new Event('store'));
}

export const uid = () => Math.random().toString(36).slice(2, 10);
const CODE_LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
export function newCode(existing: string[]): string {
  for (;;) {
    const c = Array.from({ length: 4 }, () => CODE_LETTERS[Math.floor(Math.random() * CODE_LETTERS.length)]).join('');
    if (!existing.includes(c)) return c;
  }
}

/** The grade used for goals and passages: the student's own, or the class's. */
export function gradeOf(cls: ClassRoom, student?: Student): Grade {
  return student?.grade ?? cls.grade;
}

/** A progress file: one class (or one student from it) and their readings. */
export interface ProgressFile { app: 'readsight'; class: ClassRoom; sessions: PackedSession[] }

const HOME_NAME = 'Home readers';
const OLD_HOME_NAME = 'Practice (no class)';

export const store = {
  classes: () => read().classes,
  classById: (id: string) => read().classes.find((c) => c.id === id),
  classByCode: (code: string) => read().classes.find((c) => c.code === code.trim().toUpperCase()),
  createClass(name: string, grade: Grade, nicknames: string[], extra: Partial<ClassRoom> = {}): ClassRoom {
    const db = read();
    const c: ClassRoom = {
      id: uid(), name, grade, code: newCode(db.classes.map((x) => x.code)), createdAt: new Date().toISOString(),
      students: nicknames.map((n) => n.trim()).filter(Boolean).map((nickname) => ({ id: uid(), nickname })),
      ...extra,
    };
    db.classes.push(c);
    write(db);
    return c;
  },
  addStudents(classId: string, nicknames: string[]) {
    const db = read();
    const c = db.classes.find((x) => x.id === classId);
    if (!c) return;
    c.students.push(...nicknames.map((n) => n.trim()).filter(Boolean).map((nickname) => ({ id: uid(), nickname })));
    write(db);
  },
  /** A student who makes their own profile. */
  addStudent(classId: string, profile: Omit<Student, 'id'>): Student | undefined {
    const db = read();
    const c = db.classes.find((x) => x.id === classId);
    if (!c) return undefined;
    const s: Student = { ...profile, id: uid() };
    c.students.push(s);
    write(db);
    return s;
  },
  updateStudent(classId: string, studentId: string, patch: Partial<Omit<Student, 'id'>>) {
    const db = read();
    const s = db.classes.find((x) => x.id === classId)?.students.find((x) => x.id === studentId);
    if (!s) return;
    Object.assign(s, patch);
    write(db);
  },
  /** The student said a tricky word right in practice. */
  winWord(classId: string, studentId: string, word: string) {
    const wins = this.classById(classId)?.students.find((s) => s.id === studentId)?.wordWins;
    this.updateStudent(classId, studentId, { wordWins: { ...wins, [word]: new Date().toISOString() } });
  },
  removeStudent(classId: string, studentId: string) {
    const db = read();
    const c = db.classes.find((x) => x.id === classId);
    if (!c) return;
    c.students = c.students.filter((s) => s.id !== studentId);
    db.sessions = db.sessions.filter((s) => !(s.classId === classId && s.studentId === studentId));
    write(db);
  },
  assignPassage(classId: string, passageId: string | undefined) {
    const db = read();
    const c = db.classes.find((x) => x.id === classId);
    if (!c) return;
    c.assignedPassageId = passageId;
    write(db);
  },
  /** The group for readers at home or in tutoring with no class code, if anyone has used it. */
  findHome: () => read().classes.find((c) => c.home || c.name === OLD_HOME_NAME),
  homeClass(): ClassRoom {
    return this.findHome() ?? this.createClass(HOME_NAME, 3, [], { home: true });
  },
  /** Quick practice from the library, with no profile. */
  practiceReader(grade: Grade): { classId: string; studentId: string } {
    const c = this.homeClass();
    const guest = c.students.find((s) => s.nickname === 'Reader') ?? this.addStudent(c.id, { nickname: 'Reader' })!;
    this.updateStudent(c.id, guest.id, { grade });
    return { classId: c.id, studentId: guest.id };
  },
  deleteClass(classId: string) {
    const db = read();
    write({ classes: db.classes.filter((c) => c.id !== classId), sessions: db.sessions.filter((s) => s.classId !== classId) });
  },
  sessions: (classId?: string) => read().sessions.filter((s) => !classId || s.classId === classId),
  sessionsFor: (studentId: string) => read().sessions.filter((s) => s.studentId === studentId).sort((a, b) => a.date.localeCompare(b.date)),
  saveSession(s: Session) { const db = read(); db.sessions = db.sessions.filter((x) => x.id !== s.id).concat(s); write(db); },

  /* ---------- Moving progress between devices ---------- */

  /** Sets up a class on another device from its invite link. No student names are in the link. */
  joinFromInvite(invite: string): ClassRoom | undefined {
    const info = readInvite(invite);
    if (!info) return undefined;
    const existing = this.classById(info.id);
    if (existing) return existing;
    const db = read();
    if (db.classes.some((c) => c.code === info.code)) return undefined;
    const c: ClassRoom = { ...info, students: [], createdAt: new Date().toISOString() };
    db.classes.push(c);
    write(db);
    return c;
  },
  progressFile(classId: string, studentId?: string): ProgressFile | undefined {
    const cls = this.classById(classId);
    if (!cls) return undefined;
    return {
      app: 'readsight',
      class: { ...cls, students: cls.students.filter((s) => !studentId || s.id === studentId) },
      sessions: this.sessions(classId).filter((s) => !studentId || s.studentId === studentId).map(pack),
    };
  },
  /**
   * Adds readings from a progress file to a class. Students match by id, or by
   * nickname when the teacher added the name but it has no readings yet.
   * Importing the same file twice changes nothing.
   */
  importProgress(classId: string, file: unknown): { students: number; readings: number } {
    if (!isProgressFile(file)) throw new Error('That is not a Readsight progress file.');
    const db = read();
    const cls = db.classes.find((c) => c.id === classId);
    if (!cls) throw new Error('Class not found.');
    const ids = new Set(db.sessions.map((s) => s.id));
    const added = file.sessions.filter((s) => !ids.has(s.id)).map((s) => ({ ...unpack(s), classId }));
    for (const incoming of file.class.students) {
      const same = cls.students.find((s) => s.id === incoming.id);
      const blank = cls.students.find((s) => s.nickname.toLowerCase() === incoming.nickname.toLowerCase() && !db.sessions.some((x) => x.studentId === s.id));
      if (same) Object.assign(same, incoming);
      else if (blank) Object.assign(blank, incoming);
      else cls.students.push(incoming);
    }
    db.sessions.push(...added);
    write(db);
    return { students: file.class.students.length, readings: added.length };
  },
};

function isProgressFile(f: unknown): f is ProgressFile {
  const x = f as ProgressFile | null;
  return !!x && x.app === 'readsight' && Array.isArray(x.class?.students) && Array.isArray(x.sessions)
    && x.class.students.every((s) => typeof s.id === 'string' && typeof s.nickname === 'string')
    && x.sessions.every((s) => typeof s.id === 'string' && typeof s.studentId === 'string' && typeof s.date === 'string'
      && Array.isArray(s.fluency?.words) && Array.isArray(s.comprehension?.ideas) && Array.isArray(s.comprehension?.questions));
}

/* ---------------- Invite links ---------------- */

type InviteInfo = Pick<ClassRoom, 'id' | 'name' | 'code' | 'grade'>;

/** The class id, name, code and grade, packed for a link. */
export function inviteFor(c: ClassRoom): string {
  return encodeURIComponent(JSON.stringify([c.id, c.name, c.code, c.grade]));
}

function readInvite(invite: string): InviteInfo | undefined {
  try {
    const [id, name, code, grade] = JSON.parse(invite) as [string, string, string, Grade];
    if (typeof id !== 'string' || typeof name !== 'string' || !/^[A-Z]{4}$/.test(code) || ![1, 2, 3, 4, 5].includes(grade)) return undefined;
    return { id, name: name.slice(0, 60), code, grade };
  } catch { return undefined; }
}
