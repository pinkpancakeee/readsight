import { useEffect, useRef, useState } from 'react';

export interface Point { label: string; value: number; note?: string }

/**
 * A line over time for one measure, with an optional dashed goal line.
 * Hover, tap or use the arrow keys to read each point.
 */
export function LineChart({ points, goal, goalLabel = 'Goal', unit = '', name, max, height = 200 }: {
  points: Point[]; goal?: number; goalLabel?: string; unit?: string; name: string; max?: number; height?: number;
}) {
  const [at, setAt] = useState<number | null>(null);
  // Draw at the size of the card, so labels stay readable on a phone.
  const box = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(480);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(220, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, [points.length === 0]); // eslint-disable-line react-hooks/exhaustive-deps
  if (points.length === 0) return <p className="muted">Nothing to chart yet.</p>;
  const H = height, L = 40, R = 18, T = 18, B = 28;
  const top = max ?? niceMax(Math.max(...points.map((p) => p.value), goal ?? 0));
  const x = (i: number) => (points.length === 1 ? (L + W - R) / 2 : L + (i / (points.length - 1)) * (W - L - R));
  const y = (v: number) => H - B - (v / top) * (H - T - B);
  const every = Math.ceil(points.length / Math.max(2, Math.floor((W - L - R) / 62)));
  const last = points.length - 1;
  const active = at !== null && at <= last ? at : null;
  const nearest = (clientX: number, box: DOMRect) => {
    const px = ((clientX - box.left) / box.width) * W;
    return Math.min(last, Math.max(0, Math.round(points.length === 1 ? 0 : ((px - L) / (W - L - R)) * last)));
  };
  const summary = `${name}: ${points.map((p) => `${p.label} ${p.value}${unit}`).join(', ')}`;
  return (
    <div className="chart" ref={box}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={summary} tabIndex={0}
        onPointerMove={(e) => setAt(nearest(e.clientX, e.currentTarget.getBoundingClientRect()))}
        onPointerDown={(e) => setAt(nearest(e.clientX, e.currentTarget.getBoundingClientRect()))}
        onPointerLeave={() => setAt(null)} onBlur={() => setAt(null)}
        onKeyDown={(e) => {
          if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
          e.preventDefault();
          setAt(Math.min(last, Math.max(0, (active ?? last) + (e.key === 'ArrowRight' ? 1 : -1))));
        }}>
        {[0, 0.5, 1].map((f) => (
          <g key={f}>
            <line x1={L} x2={W - R} y1={y(top * f)} y2={y(top * f)} stroke="var(--line)" />
            <text x={L - 8} y={y(top * f) + 4} textAnchor="end">{Math.round(top * f)}{unit}</text>
          </g>
        ))}
        {goal !== undefined && (
          <g>
            <line x1={L} x2={W - R} y1={y(goal)} y2={y(goal)} stroke="var(--quiet)" strokeDasharray="5 5" />
            <text x={L + 4} y={y(goal) - 6}>{goalLabel} {goal}{unit}</text>
          </g>
        )}
        <polyline fill="none" stroke="var(--brand)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" points={points.map((p, i) => `${x(i)},${y(p.value)}`).join(' ')} />
        {active !== null && <line x1={x(active)} x2={x(active)} y1={T} y2={H - B} stroke="var(--quiet)" opacity=".4" />}
        {points.map((p, i) => <circle key={i} cx={x(i)} cy={y(p.value)} r={i === active ? 6.5 : 4.5} fill="var(--brand)" stroke="#fff" strokeWidth="2" />)}
        {active === null && <text className="val" x={Math.min(x(last), W - R - 6)} y={y(points[last].value) - 12} textAnchor={points.length > 1 ? 'end' : 'middle'}>{points[last].value}{unit}</text>}
        {points.map((p, i) => ((last - i) % every === 0 ? <text key={i} x={x(i)} y={H - 8} textAnchor={i === 0 && last > 0 ? 'start' : i === last && last > 0 ? 'end' : 'middle'}>{p.label}</text> : null))}
      </svg>
      {active !== null && (
        <div className="chart-tip" style={{ left: `${(x(active) / W) * 100}%`, top: `${(y(points[active].value) / H) * 100}%`, transform: `translate(${active === 0 && last > 0 ? '0' : active === last && last > 0 ? '-100%' : '-50%'}, calc(-100% - 14px))` }}>
          <strong>{points[active].value}{unit}</strong> <span>{points[active].label}</span>
          {points[active].note && <div>{points[active].note}</div>}
        </div>
      )}
    </div>
  );
}

function niceMax(v: number): number {
  const step = v <= 50 ? 10 : v <= 100 ? 20 : 40;
  return Math.max(step, Math.ceil((v * 1.08) / step) * step);
}

/** Horizontal bars for shares out of a total, with the count written beside each one. */
export function ShareBars({ rows }: { rows: { label: string; right: number; total: number }[] }) {
  return (
    <div className="shares">
      {rows.map((r) => (
        <div key={r.label} title={`${r.right} of ${r.total}`}>
          <div className="row spread small"><strong>{r.label}</strong><span>{Math.round((r.right / r.total) * 100)}% <span className="muted">({r.right} of {r.total})</span></span></div>
          <div className="bar brand"><div style={{ width: `${(r.right / r.total) * 100}%` }} /></div>
        </div>
      ))}
    </div>
  );
}
