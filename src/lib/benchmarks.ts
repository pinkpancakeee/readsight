/**
 * Hasbrouck & Tindal (2017) oral reading fluency norms, words correct per minute.
 * Source: https://www.readingrockets.org/topics/fluency/articles/fluency-norms-chart-2017-update
 */
export type Season = 'fall' | 'winter' | 'spring';
export type Grade = 1 | 2 | 3 | 4 | 5;

type Row = { p25: number | null; p50: number | null; p75: number | null };
export const ORF_NORMS: Record<Grade, Record<Season, Row>> = {
  1: { fall: { p25: null, p50: null, p75: null }, winter: { p25: 16, p50: 29, p75: 59 }, spring: { p25: 34, p50: 60, p75: 91 } },
  2: { fall: { p25: 36, p50: 50, p75: 84 }, winter: { p25: 59, p50: 84, p75: 109 }, spring: { p25: 72, p50: 100, p75: 124 } },
  3: { fall: { p25: 59, p50: 83, p75: 104 }, winter: { p25: 79, p50: 97, p75: 137 }, spring: { p25: 91, p50: 112, p75: 139 } },
  4: { fall: { p25: 75, p50: 94, p75: 125 }, winter: { p25: 95, p50: 120, p75: 143 }, spring: { p25: 105, p50: 133, p75: 160 } },
  5: { fall: { p25: 87, p50: 121, p75: 153 }, winter: { p25: 109, p50: 133, p75: 160 }, spring: { p25: 119, p50: 146, p75: 169 } },
};

export function seasonFor(date: Date): Season {
  const m = date.getMonth(); // 0 = Jan
  if (m >= 7 && m <= 10) return 'fall'; // Aug-Nov
  if (m === 11 || m <= 1) return 'winter'; // Dec-Feb
  return 'spring';
}

export function benchmark(grade: Grade, date: Date): Row {
  const season = seasonFor(date);
  const row = ORF_NORMS[grade][season];
  if (row.p50 === null) return ORF_NORMS[grade].winter; // grade 1 has no fall norm
  return row;
}

/**
 * Hasbrouck & Tindal suggest that a student reading 10 or more WCPM below the
 * 50th percentile likely needs fluency support.
 */
export function fluencyTarget(grade: Grade, date: Date): number {
  return (benchmark(grade, date).p50 ?? 0) - 10;
}
