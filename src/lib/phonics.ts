/**
 * Phonics skill tagging and "break it down" chunking.
 *
 * Each missed word is tagged with the phonics patterns it contains, so the
 * teacher sees "vowel teams: 6 of 9 missed" instead of a single score.
 * The skill list follows a typical K-5 phonics scope and sequence.
 */

export type SkillId =
  | 'short-vowels'
  | 'consonant-blends'
  | 'digraphs'
  | 'silent-e'
  | 'vowel-teams'
  | 'r-controlled'
  | 'diphthongs'
  | 'silent-letters'
  | 'soft-c-g'
  | 'endings'
  | 'le-syllable'
  | 'multisyllable'
  | 'contractions'
  | 'irregular-words';

export const SKILLS: Record<SkillId, { label: string; tip: string }> = {
  'short-vowels': { label: 'Short vowels', tip: 'One vowel between consonants usually makes its short sound, like the a in cat.' },
  'consonant-blends': { label: 'Consonant blends', tip: 'Say both consonant sounds, quickly, like s-t in stop.' },
  digraphs: { label: 'Digraphs (sh, ch, th, wh, ck, ph)', tip: 'Two letters, one sound: sh, ch, th, wh, ck, ph.' },
  'silent-e': { label: 'Silent e', tip: 'An e at the end is quiet, but it makes the vowel say its name: cap → cape.' },
  'vowel-teams': { label: 'Vowel teams', tip: 'Two vowels together often make one long sound: ai in rain, ee in tree, oa in boat.' },
  'r-controlled': { label: 'R-controlled vowels', tip: 'An r after a vowel changes its sound: ar in car, or in corn, er/ir/ur in her, bird, fur.' },
  diphthongs: { label: 'Diphthongs (oi, oy, ou, ow, au, aw)', tip: 'These vowel pairs slide between two sounds: oi in coin, ou in out.' },
  'silent-letters': { label: 'Silent letters', tip: 'Some letters make no sound: the k in knee, the w in write, the gh in night.' },
  'soft-c-g': { label: 'Soft c and g', tip: 'Before e, i or y, c often sounds like s (city) and g like j (gem).' },
  endings: { label: 'Endings (-s, -ed, -ing)', tip: 'Find the base word first, then add the ending: jump + ed = jumped.' },
  'le-syllable': { label: 'Consonant + le', tip: 'At the end of a word, a consonant plus le makes its own beat: lit-tle, ta-ble.' },
  multisyllable: { label: 'Multisyllable words', tip: 'Break long words into beats and read one beat at a time.' },
  contractions: { label: 'Contractions', tip: 'The apostrophe takes the place of missing letters: do not → don\'t.' },
  'irregular-words': { label: 'Tricky sight words', tip: 'This word does not follow the usual rules. Practice it until you know it by sight.' },
};

/** High-frequency words that break common phonics rules. */
const IRREGULAR = new Set(
  ('the of to was said were one two could would should people their there they what who whose does done ' +
    'come some many any again friend because laugh through though enough eye once give have love school ' +
    'answer busy build buy door floor four great heart island laugh lose move ocean only pretty shoe sure ' +
    'talk walk water where whole woman women world your you are has his is from do does into other mother ' +
    'brother another father money above eight eyes front gone guess often').split(/\s+/),
);

const VOWEL_TEAMS = /(ai|ay|ee|ea|oa|oe|ie|igh|ue|ew|ui|ey)/;
const DIPHTHONGS = /(oi|oy|ou|ow|au|aw)/;
const R_CONTROLLED = /(ar|er|ir|or|ur)/;
const DIGRAPHS = /(sh|ch|th|wh|ck|ph|ng|tch)/;
const BLEND_START = /^(bl|br|cl|cr|dr|fl|fr|gl|gr|pl|pr|sc|sk|sl|sm|sn|sp|st|sw|tr|tw|str|spr|scr|spl|squ)/;
const BLEND_END = /(st|sk|sp|nd|nt|mp|lt|ld|ft|lp|lk|nk|pt|ct)(s|ed|ing)?$/;
const SILENT = /(^kn|^wr|^gn|mb$|igh|ght|ough|alk|^ho(ur|nest)|stle$|isle)/;

/** Rough syllable count for English words. */
export function countSyllables(word: string): number {
  const w = word.toLowerCase().replace(/[^a-z]/g, '');
  if (w.length <= 3) return 1;
  let core = w.replace(/(?:[^laeiouy]es|[^laeiouy]ed|[^laeiouy]e)$/, '').replace(/^y/, '');
  const groups = core.match(/[aeiouy]{1,2}/g);
  let n = groups ? groups.length : 1;
  if (/[^aeiouy]le$/.test(w)) n += core.endsWith('l') ? 1 : 0;
  return Math.max(1, n);
}

/** Return the phonics skills a word exercises. */
export function tagSkills(rawWord: string): SkillId[] {
  const w = rawWord.toLowerCase().replace(/[^a-z']/g, '');
  const skills = new Set<SkillId>();
  if (!w) return [];
  if (w.includes("'")) skills.add('contractions');
  const letters = w.replace(/'/g, '');
  if (IRREGULAR.has(letters)) skills.add('irregular-words');

  // Look at the base word for vowel patterns, so "jumped" is tagged as an ending + short vowel.
  let base = letters;
  if (/(ing)$/.test(base) && base.length > 5) { skills.add('endings'); base = base.slice(0, -3); }
  else if (/[^e]ed$/.test(base) && base.length > 4) { skills.add('endings'); base = base.slice(0, -2); }
  else if (/[^s]s$/.test(base) && base.length > 3 && !/(ous|ss|us|is)$/.test(base)) { skills.add('endings'); base = base.slice(0, -1); }

  if (SILENT.test(letters)) skills.add('silent-letters');
  if (VOWEL_TEAMS.test(base) && !/igh/.test(base) || /igh/.test(base)) skills.add('vowel-teams');
  if (DIPHTHONGS.test(base)) skills.add('diphthongs');
  if (R_CONTROLLED.test(base) && !/(ar|er|ir|or|ur)[aeiou]/.test(base.replace(/e$/, '')) ) skills.add('r-controlled');
  if (DIGRAPHS.test(base)) skills.add('digraphs');
  if (BLEND_START.test(base) || BLEND_END.test(base)) skills.add('consonant-blends');
  if (/c[eiy]/.test(base) || /(ge$|dge|gy|gi[^vrf])/.test(base)) skills.add('soft-c-g');
  if (/[^aeiou][aeiou][^aeiouwxy]e$/.test(base) && base.length >= 4) skills.add('silent-e');
  if (/[^aeiou]le$/.test(letters) && letters.length > 4) skills.add('le-syllable');

  const syll = countSyllables(letters);
  if (syll >= 2) skills.add('multisyllable');

  if (syll === 1 && /^[^aeiou]*[aeiou][^aeiouy]+$/.test(base) && !skills.has('r-controlled')) {
    skills.add('short-vowels');
  }
  if (skills.has('irregular-words')) {
    // Irregular words are taught by sight; other pattern tags would be misleading.
    return ['irregular-words', ...(skills.has('contractions') ? ['contractions' as SkillId] : [])];
  }
  return [...skills];
}

const CHUNK_UNITS = ['tch', 'igh', 'sh', 'ch', 'th', 'wh', 'ck', 'ph', 'ng', 'qu', 'kn', 'wr', 'gh'];

/**
 * Split a word into syllable-like chunks for "Break it down".
 * Heuristic: vowel groups are nuclei; split between two consonants (keeping
 * digraphs together) and before a single consonant; keep consonant + le.
 */
export function chunkWord(rawWord: string): string[] {
  const w = rawWord.toLowerCase().replace(/[^a-z]/g, '');
  if (countSyllables(w) <= 1) {
    // One beat: show its sound units instead (th - rough).
    const parts: string[] = [];
    let onset = '';
    let i = 0;
    while (i < w.length && !'aeiou'.includes(w[i])) { onset += w[i]; i++; }
    if (onset) parts.push(onset);
    if (i < w.length) parts.push(w.slice(i));
    return parts.length ? parts : [w];
  }
  const isV = (c: string) => 'aeiouy'.includes(c);
  // tokenize into units so digraphs stay together
  const units: string[] = [];
  for (let i = 0; i < w.length; ) {
    const unit = CHUNK_UNITS.find((u) => w.startsWith(u, i));
    if (unit) { units.push(unit); i += unit.length; } else { units.push(w[i]); i += 1; }
  }
  const unitIsV = (u: string) => u.length === 1 && isV(u);
  const chunks: string[] = [];
  let cur = '';
  for (let i = 0; i < units.length; i++) {
    cur += units[i];
    if (!unitIsV(units[i])) continue;
    // collect following vowels into the nucleus
    while (i + 1 < units.length && unitIsV(units[i + 1]) && units[i] !== 'y') { cur += units[i + 1]; i++; }
    if (i + 1 < units.length && units[i + 1] === 'w') { cur += 'w'; i++; } // ow, aw, ew
    // count consonant units until next vowel
    let j = i + 1;
    while (j < units.length && !unitIsV(units[j])) j++;
    if (j >= units.length) { cur += units.slice(i + 1).join(''); i = units.length; break; }
    const cons = units.slice(i + 1, j);
    const rest = units.slice(j).join('');
    if (rest === 'e' && cons.length >= 1 && cons[cons.length - 1] === 'l') { // consonant + le: lit-tle, ta-ble
      cur += cons.slice(0, -2).join('');
      if (cons.length >= 2) { chunks.push(cur); cur = cons.slice(-2).join('') + 'e'; }
      else { chunks.push(cur); cur = 'le'; }
      i = units.length; break;
    }
    if (rest === 'e' || /^e[sd]?$/.test(rest)) { // silent e / -es / -ed tail stays with this chunk
      cur += cons.join('') + rest; i = units.length; break;
    }
    if (cons.length === 0) { chunks.push(cur); cur = ''; continue; }
    if (cons.length === 1) {
      // consonant + le: lit-tle; otherwise split before the consonant: ti-ger
      chunks.push(cur); cur = ''; // next loop iteration adds the consonant
    } else {
      // keep a blend together at the start of the next chunk: mon-ster, grand-pa
      const lastTwo = cons.slice(-2).join('');
      const keep = cons.length >= 3 && /^(bl|br|cl|cr|dr|fl|fr|gl|gr|pl|pr|sl|sp|st|tr|str)$/.test(lastTwo) ? cons.length - 2 : cons.length - 1;
      const take = cons.length === 2 ? 1 : keep;
      cur += cons.slice(0, take).join('');
      chunks.push(cur); cur = '';
      i = i + take; // skip the consonants we just took
    }
  }
  if (cur) chunks.push(cur);
  return chunks.filter(Boolean);
}
