/** Tiny trend line for a student's WCPM over sessions. */
export function Sparkline({ values, target }: { values: number[]; target?: number }) {
  if (values.length === 0) return null;
  const w = 90, h = 28;
  const all = target ? [...values, target] : values;
  const lo = Math.min(...all) - 5, hi = Math.max(...all) + 5;
  const x = (i: number) => (values.length === 1 ? w / 2 : (i / (values.length - 1)) * (w - 6) + 3);
  const y = (v: number) => h - ((v - lo) / (hi - lo)) * (h - 6) - 3;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-label={`WCPM trend: ${values.join(', ')}`}>
      {target && <line x1="0" x2={w} y1={y(target)} y2={y(target)} stroke="#c9c3b8" strokeDasharray="3 3" />}
      <polyline fill="none" stroke="#2f6fed" strokeWidth="2" points={values.map((v, i) => `${x(i)},${y(v)}`).join(' ')} />
      {values.map((v, i) => <circle key={i} cx={x(i)} cy={y(v)} r="2.5" fill="#2f6fed" />)}
    </svg>
  );
}
