/** Text helpers shared by the scoring engine. */

const NUMBER_WORDS: Record<string, string> = {
  '0': 'zero', '1': 'one', '2': 'two', '3': 'three', '4': 'four', '5': 'five',
  '6': 'six', '7': 'seven', '8': 'eight', '9': 'nine', '10': 'ten', '11': 'eleven',
  '12': 'twelve', '20': 'twenty', '100': 'hundred',
};

/** Filler sounds that are not words. They count as hesitation, never as errors. */
export const FILLERS = new Set(['um', 'umm', 'uh', 'uhh', 'er', 'erm', 'hmm', 'mm', 'ah', 'eh']);

/** Lowercase, strip punctuation (keep inner apostrophes), spell out small numbers. */
export function normalizeWord(raw: string): string {
  let w = raw.toLowerCase().replace(/[’‘`]/g, "'");
  w = w.replace(/^[^a-z0-9']+|[^a-z0-9']+$/g, '');
  w = w.replace(/^'+|'+$/g, '');
  w = w.replace(/[^a-z0-9']/g, '');
  if (NUMBER_WORDS[w]) return NUMBER_WORDS[w];
  return w;
}

/** Split text into display tokens (punctuation attached) for a passage. */
export function tokenizePassage(text: string): { display: string; norm: string }[] {
  return text
    .split(/\s+/)
    .flatMap((tok) => tok.split(/(?<=[a-zA-Z])[-—–](?=[a-zA-Z])/)) // split hyphenated / dashed words
    .map((display) => ({ display, norm: normalizeWord(display) }))
    .filter((t) => t.norm.length > 0);
}

/** Classic Levenshtein distance between two strings. */
export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[b.length];
}

/** 0..1 similarity between two words, 1 = identical. */
export function similarity(a: string, b: string): number {
  const len = Math.max(a.length, b.length);
  if (len === 0) return 1;
  return 1 - levenshtein(a, b) / len;
}

/** Very small stemmer for matching retell keywords ("running" ~ "run"). */
export function stem(word: string): string {
  let w = normalizeWord(word).replace(/'s$/, '').replace(/ings$/, 'ing'); // "ducklings" ~ "duckling"
  if (w.length <= 3) return w;
  for (const suf of ['ingly', 'edly', 'ing', 'ied', 'ies', 'ed', 'es', 'ly', 's']) {
    if (w.endsWith(suf) && w.length - suf.length >= 3) {
      w = w.slice(0, -suf.length);
      if (suf === 'ied' || suf === 'ies') w += 'y';
      break;
    }
  }
  // collapse doubled final consonant: "runn" -> "run", "stopp" -> "stop"
  if (/([b-df-hj-np-tv-z])\1$/.test(w)) w = w.slice(0, -1);
  // drop silent e so "smile" and "smiled" match
  if (w.endsWith('e') && w.length > 3) w = w.slice(0, -1);
  return w;
}
