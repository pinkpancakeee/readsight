/**
 * Dialect-fair check.
 *
 * Good reading teachers do not count dialect pronunciations as reading errors.
 * These rules cover well-documented African American English (AAE) features
 * that show up when a child reads aloud. When a "mistake" can be fully
 * explained by one of these patterns, it is tagged "dialect, not error" and
 * the word still counts as read correctly. Teachers can overrule any tag.
 *
 * References for the patterns: Green (2002) "African American English: A
 * Linguistic Introduction"; Craig & Washington (2006); Labov (1995)
 * "Can reading failure be reversed? A linguistic approach to the question".
 */

export type DialectRule =
  | 'th-sound'
  | 'final-consonant-cluster'
  | 'ing-ending'
  | 'past-tense-ed'
  | 'final-s'
  | 'postvocalic-r'
  | 'ask-metathesis'
  | 'copula'
  | 'was-were'
  | 'possessive-they';

export const DIALECT_RULE_LABELS: Record<DialectRule, string> = {
  'th-sound': '"th" said as d, t, f, or v (this → dis, with → wif)',
  'final-consonant-cluster': 'Last sound of a consonant cluster dropped (test → tes, hand → han)',
  'ing-ending': '-ing said as -in (running → runnin)',
  'past-tense-ed': 'Past-tense -ed not pronounced (walked → walk)',
  'final-s': 'Plural, possessive, or verb -s not pronounced (cats → cat)',
  'postvocalic-r': 'R after a vowel not pronounced (more → mo)',
  'ask-metathesis': 'ask said as aks',
  copula: '"is" or "are" left out (she is happy → she happy)',
  'was-were': '"was" and "were" used interchangeably',
  'possessive-they': '"their" said as "they"',
};

const CLUSTER_ENDINGS = ['st', 'sk', 'sp', 'nd', 'nt', 'ld', 'lt', 'ft', 'ct', 'pt', 'mp', 'xt', 'ks'];

function thVariants(target: string): string[] {
  if (!target.includes('th')) return [];
  const out = new Set<string>();
  for (const rep of ['d', 't', 'f', 'v']) {
    out.add(target.replace(/th/g, rep));
    out.add(target.replace('th', rep));
    // "th" at the end only, e.g. bath -> baf
    if (target.endsWith('th')) out.add(target.slice(0, -2) + rep);
  }
  if (target === 'the') ['da', 'duh', 'de'].forEach((v) => out.add(v));
  if (target === 'that') out.add('dat');
  if (target === 'them') out.add('dem');
  if (target === 'they') out.add('dey');
  return [...out];
}

/**
 * Return the dialect rule that explains reading `target` as `spoken`, or null.
 * Both words must already be normalized (lowercase, no punctuation).
 */
export function dialectRuleFor(target: string, spoken: string): DialectRule | null {
  if (!target || !spoken || target === spoken) return null;

  if (thVariants(target).includes(spoken)) return 'th-sound';

  for (const end of CLUSTER_ENDINGS) {
    if (target.endsWith(end) && spoken === target.slice(0, -1)) return 'final-consonant-cluster';
    // plural of a cluster word: tests -> tesses / test, desks -> desses
    if (target.endsWith(end + 's') && (spoken === target.slice(0, -2) || spoken === target.slice(0, -2) + 'ses')) {
      return 'final-consonant-cluster';
    }
  }

  if (target.endsWith('ing') && (spoken === target.slice(0, -1) || spoken === target.slice(0, -3) + "in'")) {
    return 'ing-ending';
  }

  if (target.endsWith('ed') && target.length > 4) {
    const base = target.slice(0, -2);
    const candidates = [base, base + 'e', base.replace(/([b-df-hj-np-tv-z])\1$/, '$1')];
    if (target.endsWith('ied')) candidates.push(target.slice(0, -3) + 'y');
    if (candidates.includes(spoken)) return 'past-tense-ed';
  }

  if (target.endsWith("'s") && spoken === target.slice(0, -2)) return 'final-s';
  if (target.endsWith('es') && target.length > 3 && spoken === target.slice(0, -2)) return 'final-s';
  if (target.endsWith('s') && !target.endsWith('ss') && target.length > 2 && spoken === target.slice(0, -1)) {
    return 'final-s';
  }

  if (/[aeiou]re?$/.test(target) && target.length > 2) {
    const noR = target.replace(/re?$/, '');
    if (spoken === noR || spoken === noR + 'h' || spoken === noR + 'e') return 'postvocalic-r';
  }

  if (target.startsWith('ask') && (spoken === target.replace('ask', 'aks') || spoken === target.replace('ask', 'ax'))) {
    return 'ask-metathesis';
  }

  if ((target === 'was' && spoken === 'were') || (target === 'were' && spoken === 'was')) return 'was-were';
  if (target === 'their' && spoken === 'they') return 'possessive-they';

  return null;
}

/** Words whose omission is a common AAE grammar feature, not a decoding error. */
export function isDialectOmission(target: string): DialectRule | null {
  if (target === 'is' || target === 'are' || target === "it's" || target === "he's" || target === "she's") return 'copula';
  return null;
}
