/**
 * Local-first storage. Everything lives in this browser's localStorage, which
 * fits a classroom "reading station" Chromebook and keeps student data on the
 * school's device. Students are stored by nickname only. No audio is saved.
 */
import type { FluencyResult, WordStatus } from './align';
import type { ComprehensionResult } from './comprehension';
import type { Grade } from './benchmarks';

export interface Student { id: string; nickname: string }
export interface ClassRoom { id: string; name: string; code: string; grade: Grade; students: Student[]; createdAt: string; assignedPassageId?: string }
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

function read(): DB {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as DB;
  } catch { /* fall through */ }
  return { classes: [], sessions: [] };
}
function write(db: DB) { localStorage.setItem(KEY, JSON.stringify(db)); window.dispatchEvent(new Event('store')); }

export const uid = () => Math.random().toString(36).slice(2, 10);
const CODE_LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
export function newCode(existing: string[]): string {
  for (;;) {
    const c = Array.from({ length: 4 }, () => CODE_LETTERS[Math.floor(Math.random() * CODE_LETTERS.length)]).join('');
    if (!existing.includes(c)) return c;
  }
}

export const store = {
  classes: () => read().classes,
  classById: (id: string) => read().classes.find((c) => c.id === id),
  classByCode: (code: string) => read().classes.find((c) => c.code === code.trim().toUpperCase()),
  createClass(name: string, grade: Grade, nicknames: string[]): ClassRoom {
    const db = read();
    const c: ClassRoom = {
      id: uid(), name, grade, code: newCode(db.classes.map((x) => x.code)), createdAt: new Date().toISOString(),
      students: nicknames.map((n) => n.trim()).filter(Boolean).map((nickname) => ({ id: uid(), nickname })),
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
  assignPassage(classId: string, passageId: string | undefined) {
    const db = read();
    const c = db.classes.find((x) => x.id === classId);
    if (!c) return;
    c.assignedPassageId = passageId;
    write(db);
  },
  /** A class for quick practice at home or in tutoring, created on first use. */
  practiceReader(grade: Grade): { classId: string; studentId: string } {
    const name = 'Practice (no class)';
    let c = read().classes.find((x) => x.name === name);
    if (!c) c = this.createClass(name, grade, ['Reader']);
    return { classId: c.id, studentId: c.students[0].id };
  },
  deleteClass(classId: string) {
    const db = read();
    write({ classes: db.classes.filter((c) => c.id !== classId), sessions: db.sessions.filter((s) => s.classId !== classId) });
  },
  sessions: (classId?: string) => read().sessions.filter((s) => !classId || s.classId === classId),
  sessionsFor: (studentId: string) => read().sessions.filter((s) => s.studentId === studentId).sort((a, b) => a.date.localeCompare(b.date)),
  saveSession(s: Session) { const db = read(); db.sessions = db.sessions.filter((x) => x.id !== s.id).concat(s); write(db); },
  replaceAll(db: DB) { write(db); },
  exportJson: () => JSON.stringify(read(), null, 2),
};
