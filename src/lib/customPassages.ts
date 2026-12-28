/**
 * Passages that a teacher, tutor or parent adds themselves (pasted, from a
 * file, or from a photo). Saved in this browser only, next to the class data.
 * The understanding check is built automatically from the text; adults can
 * edit the key ideas and add their own questions.
 */
import type { Genre, Passage } from '../data/passages';
import { countSyllables } from './phonics';
import { normalizeWord, stem } from './text';

export type PassageSource = 'paste' | 'file' | 'photo';
export interface CustomPassage extends Passage { custom: true; createdAt: string; source: PassageSource }

const KEY = 'readsight-passages-v1';

function hasStorage(): boolean {
  try { return typeof localStorage !== 'undefined'; } catch { return false; }
}

export function customPassages(): CustomPassage[] {
  if (!hasStorage()) return [];
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as CustomPassage[]) : [];
  } catch { return []; }
}

function writeAll(list: CustomPassage[]) {
  localStorage.setItem(KEY, JSON.stringify(list));
  window.dispatchEvent(new Event('store'));
}

export function saveCustomPassage(p: CustomPassage) {
  const list = customPassages().filter((x) => x.id !== p.id);
  list.push(p);
  writeAll(list);
}

export function deleteCustomPassage(id: string) {
  writeAll(customPassages().filter((x) => x.id !== id));
}

export function newCustomId(): string {
  return 'my-' + Math.random().toString(36).slice(2, 9);
}

/** Tidies text from a photo or a file: joins words split across lines, fixes quotes, collapses spaces. */
export function cleanText(raw: string): string {
  return raw
    .replace(/\r/g, '')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/(\w)-\n(\w)/g, '$1$2') // hyphenated line breaks
    .replace(/[|_~^`<>{}[\]\\]/g, ' ') // common photo-reading noise
    .replace(/\s*\n\s*/g, ' ') // line and paragraph breaks become spaces
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

/** If a photo starts with a short heading line, offer it as the title. */
export function splitHeading(raw: string): { title?: string; body: string } {
  const lines = raw.replace(/\r/g, '').split('\n');
  const first = lines.findIndex((l) => l.trim());
  if (first < 0) return { body: raw };
  const line = lines[first].trim();
  const words = line.split(/\s+/).length;
  if (words <= 8 && !/[.!?,;]$/.test(line) && lines.slice(first + 1).join(' ').trim().split(/\s+/).length > 15) {
    return { title: line, body: lines.slice(first + 1).join('\n') };
  }
  return { body: raw };
}

export function splitSentences(text: string): string[] {
  return text.split(/(?<=[.!?]["')]?)\s+(?=["'(]?[A-Z0-9])/).map((s) => s.trim()).filter((s) => s.split(/\s+/).length >= 3);
}

const STOP = new Set(('a an and are as at be been but by can could did do does for from had has have he her here him his how i if in into is it its just like ' +
  'me more my no not now of off on one or our out over said she so some than that the their them then there these they this to too up us very ' +
  'was we went were what when where which while who will with would you your all also about after again back came come day get got go going ' +
  'good just know little look made make many much new next only other people saw see still take thing things think time two way well want ' +
  'every each away down first long old big because before around much any being both own same such way even most really').split(/\s+/));

function contentWords(text: string): string[] {
  return text.split(/[\s,.!?;:"()]+/).map(normalizeWord).filter((w) => w.length >= 4 && !STOP.has(w) && !/^\d+$/.test(w));
}

/**
 * Builds key ideas from the text: one "main idea" from the words the passage
 * repeats most, and up to three details spread through the passage.
 */
export function buildKeyIdeas(title: string, text: string): Passage['keyIdeas'] {
  const counts = new Map<string, { n: number; word: string }>();
  for (const w of contentWords(`${title} ${text}`)) {
    const s = stem(w);
    const e = counts.get(s);
    counts.set(s, { n: (e?.n ?? 0) + 1, word: e?.word ?? w });
  }
  const ranked = [...counts.values()].sort((a, b) => b.n - a.n || b.word.length - a.word.length);
  const mainWords = ranked.filter((r) => r.n >= 2).slice(0, 4).map((r) => r.word);
  if (mainWords.length < 2) mainWords.push(...contentWords(title).filter((w) => !mainWords.includes(w)).slice(0, 2));
  const mainSet = new Set(mainWords.map(stem));

  const sentences = splitSentences(text);
  const ideas: Passage['keyIdeas'] = [];
  if (mainWords.length) {
    ideas.push({ id: 'main', main: true, text: `What it's mostly about (${mainWords.slice(0, 3).join(', ')})`, keywords: mainWords });
  }
  const want = Math.min(3, sentences.length);
  const picked = new Set<number>();
  for (let k = 0; k < want; k++) {
    // spread across the beginning, middle and end
    let at = Math.round(((k + 0.5) / want) * sentences.length - 0.5);
    while (picked.has(at) && at < sentences.length - 1) at++;
    picked.add(at);
  }
  for (const at of [...picked].sort((a, b) => a - b)) {
    const sentence = sentences[at];
    const words = [...new Set(contentWords(sentence))]
      .filter((w) => !mainSet.has(stem(w)))
      .sort((a, b) => b.length - a.length)
      .slice(0, 3);
    if (!words.length) continue;
    ideas.push({ id: `d${at}`, text: sentence.length > 110 ? sentence.slice(0, 107) + '...' : sentence, keywords: words });
  }
  return ideas;
}

/** Rough reading level from sentence length and syllables (Flesch-Kincaid), kept to grades 1 to 5. */
export function estimateGrade(text: string): 1 | 2 | 3 | 4 | 5 {
  const words = text.split(/\s+/).map(normalizeWord).filter(Boolean);
  if (words.length < 5) return 1;
  const sentences = Math.max(1, splitSentences(text).length);
  const syllables = words.reduce((n, w) => n + Math.max(1, countSyllables(w)), 0);
  const fk = 0.39 * (words.length / sentences) + 11.8 * (syllables / words.length) - 15.59;
  return Math.min(5, Math.max(1, Math.round(fk))) as 1 | 2 | 3 | 4 | 5;
}

export function makeCustomPassage(input: {
  id?: string; title: string; grade: 1 | 2 | 3 | 4 | 5; genre: Genre; text: string; source: PassageSource;
  keyIdeas?: Passage['keyIdeas']; questions?: Passage['questions']; choices?: Passage['choices'];
}): CustomPassage {
  const text = input.text.trim();
  const title = input.title.trim() || 'My passage';
  return {
    id: input.id ?? newCustomId(), title, grade: input.grade, genre: input.genre, text,
    keyIdeas: input.keyIdeas?.length ? input.keyIdeas : buildKeyIdeas(title, text),
    questions: input.questions ?? [],
    ...(input.choices?.length ? { choices: input.choices } : {}),
    custom: true, createdAt: new Date().toISOString(), source: input.source,
  };
}
