import type React from 'react';
import type { PieceKind } from './slides';

/** Simple filled shapes for the floating pieces (no emoji, no external art). */
export function PieceIcon({ kind, color }: { kind: PieceKind; color: string }) {
  if (kind.startsWith('letter:')) {
    return (
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <text x="50" y="80" textAnchor="middle" fontFamily="'Baloo 2', sans-serif" fontWeight="800" fontSize="96" fill={color}>{kind.slice(7)}</text>
      </svg>
    );
  }
  const shapes: Record<string, React.ReactElement> = {
    star: <polygon points="50,4 62,37 97,37 69,58 80,93 50,72 20,93 31,58 3,37 38,37" />,
    heart: <path d="M50 90C20 68 5 52 5 32 5 17 16 7 30 7c10 0 16 6 20 14 4-8 10-14 20-14 14 0 25 10 25 25 0 20-15 36-45 58Z" />,
    moon: <path d="M60 6a44 44 0 1 0 34 66A36 36 0 1 1 60 6Z" />,
    leaf: <g><path d="M90 10C42 8 8 38 12 88c48 4 80-28 78-78Z" /><path d="M16 84 70 30" stroke="rgba(255,255,255,.55)" strokeWidth="4" strokeLinecap="round" fill="none" /></g>,
    sun: <g><circle cx="50" cy="50" r="23" />{[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <rect key={a} x="46" y="2" width="8" height="18" rx="4" transform={`rotate(${a} 50 50)`} />)}</g>,
    note: <g><ellipse cx="30" cy="76" rx="15" ry="12" /><ellipse cx="76" cy="66" rx="15" ry="12" /><rect x="38" y="16" width="7" height="60" /><rect x="84" y="8" width="7" height="58" /><polygon points="38,16 91,6 91,20 38,30" /></g>,
    bubble: <path d="M16 10h68a10 10 0 0 1 10 10v40a10 10 0 0 1-10 10H46L24 92l4-22H16A10 10 0 0 1 6 60V20a10 10 0 0 1 10-10Z" />,
    pencil: <g transform="rotate(-40 50 50)"><rect x="40" y="4" width="20" height="66" rx="4" /><polygon points="40,72 60,72 50,96" /></g>,
    crown: <polygon points="8,80 16,26 36,50 50,14 64,50 84,26 92,80" />,
  };
  return <svg viewBox="0 0 100 100" aria-hidden="true" fill={color}>{shapes[kind]}</svg>;
}
