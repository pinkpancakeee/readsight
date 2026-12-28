import { useId, type ReactElement } from 'react';
import type { Animal, AvatarLook, Extra, Hat, Scene } from '../lib/avatar';

const INK = '#2b2036';
const CREAM = '#FFF6E6';

/** A student's character, drawn from the pieces they picked. */
export function Avatar({ look, size = 96, label }: { look: AvatarLook; size?: number; label?: string }) {
  const id = useId();
  const c = look.color;
  return (
    <svg className="avatar" viewBox="0 0 120 120" width={size} height={size} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <clipPath id={id}><circle cx="60" cy="60" r="58" /></clipPath>
      <g clipPath={`url(#${id})`}>
        {SCENES[look.scene] ?? SCENES.plain}
        {look.extra === 'cape' && <path d="M32 92C14 104 8 118 6 132h108c-2-14-8-28-26-40Z" fill="#D0453A" />}
        {/* body */}
        <path d="M30 126c0-24 12-36 30-36s30 12 30 36Z" fill={c} />
        <ellipse cx="60" cy="118" rx="16" ry="20" fill={CREAM} opacity=".85" />
        {(EARS[look.animal] ?? EARS.fox)(c)}
        <path d="M60 28c22 0 34 15 34 33 0 19-14 31-34 31S26 80 26 61c0-18 12-33 34-33Z" fill={c} />
        {(FACES[look.animal] ?? FACES.fox)(c)}
        <ellipse cx="37" cy="70" rx="5.5" ry="3.6" fill="#F2788F" opacity=".55" />
        <ellipse cx="83" cy="70" rx="5.5" ry="3.6" fill="#F2788F" opacity=".55" />
        {EXTRAS[look.extra] ?? null}
        {HATS[look.hat] ?? null}
      </g>
    </svg>
  );
}

/* ---------------- Faces ---------------- */

const eyes = (y = 59, dx = 14, r = 5.4) => (
  <g>
    {[60 - dx, 60 + dx].map((x) => (
      <g key={x}><circle cx={x} cy={y} r={r} fill={INK} /><circle cx={x + r * 0.35} cy={y - r * 0.4} r={r * 0.36} fill="#fff" /><circle cx={x - r * 0.35} cy={y + r * 0.4} r={r * 0.18} fill="#fff" /></g>
    ))}
  </g>
);
const smile = (y: number) => <path d={`M53 ${y}q3.5 4.5 7 0q3.5 4.5 7 0`} stroke={INK} strokeWidth="2.2" fill="none" strokeLinecap="round" />;
const nose = (y: number, fill = INK) => <path d={`M55.5 ${y}h9q1.5 0 .6 1.5l-3.6 4q-1.5 1.4-3 0l-3.6-4q-.9-1.5.6-1.5Z`} fill={fill} />;
const whiskers = <path d="M27 66l-11-3M27 72l-11 1M93 66l11-3M93 72l11 1" stroke={INK} strokeWidth="1.6" strokeLinecap="round" opacity=".5" />;

const FACES: Record<Animal, (c: string) => ReactElement> = {
  fox: () => <g><path d="M27 66c10-4 20-2 33 12 13-14 23-16 33-12-2 16-15 26-33 26S29 82 27 66Z" fill={CREAM} />{eyes(58)}{nose(70)}{smile(79)}</g>,
  owl: () => (
    <g>
      <circle cx="45" cy="58" r="15" fill={CREAM} /><circle cx="75" cy="58" r="15" fill={CREAM} />{eyes(58, 14, 7)}
      <path d="M60 62l6 7-6 8-6-8Z" fill="#F0A93B" />
      <path d="M48 84q3 3 6 0M57 86q3 3 6 0M66 84q3 3 6 0" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" opacity=".7" />
    </g>
  ),
  bear: () => <g><ellipse cx="60" cy="76" rx="15" ry="12" fill={CREAM} />{eyes(58)}{nose(69)}{smile(78)}</g>,
  cat: () => <g><path d="M60 29v11M50 31l2 9M70 31l-2 9" stroke={INK} strokeWidth="3" strokeLinecap="round" opacity=".22" /><ellipse cx="60" cy="77" rx="12" ry="8.5" fill={CREAM} />{whiskers}{eyes(59)}{nose(70, '#E2728A')}{smile(78)}</g>,
  frog: () => <g><path d="M36 73q24 19 48 0" stroke={INK} strokeWidth="2.8" fill="none" strokeLinecap="round" /><circle cx="56" cy="65" r="1.4" fill={INK} /><circle cx="64" cy="65" r="1.4" fill={INK} /></g>,
  bunny: () => <g><ellipse cx="60" cy="77" rx="13" ry="9" fill={CREAM} /><rect x="55.5" y="80" width="4.3" height="7" rx="1.4" fill="#fff" /><rect x="60.2" y="80" width="4.3" height="7" rx="1.4" fill="#fff" />{eyes(59)}{nose(70, '#E2728A')}{smile(78)}</g>,
  dragon: (c) => <g><ellipse cx="60" cy="77" rx="19" ry="12" fill={c} /><ellipse cx="60" cy="77" rx="19" ry="12" fill="#fff" opacity=".35" /><circle cx="53" cy="73" r="1.9" fill={INK} /><circle cx="67" cy="73" r="1.9" fill={INK} />{eyes(56)}{smile(81)}<path d="M50 85l2.6 4.6 2.6-3.6Z" fill="#fff" /></g>,
  unicorn: () => <g><path d="M60 27c-14 0-20 8-22 20 10-2 16-8 18-14 2 6 6 9 12 10-1-8-3-13-8-16Z" fill="#9B7FD1" /><path d="M52 29c-8 3-12 9-13 17 6-2 11-7 13-17Z" fill="#EC8FA8" /><ellipse cx="60" cy="78" rx="16" ry="11" fill={CREAM} /><circle cx="54" cy="76" r="1.7" fill={INK} /><circle cx="66" cy="76" r="1.7" fill={INK} />{eyes(60)}{smile(82)}</g>,
};

const EARS: Record<Animal, (c: string) => ReactElement> = {
  fox: (c) => <g><path d="M29 52 25 17q0-4 4-2l25 17ZM91 52l4-35q0-4-4-2L66 32Z" fill={c} /><path d="M33 39l-2-14 11 8ZM87 39l2-14-11 8Z" fill={INK} opacity=".55" /></g>,
  owl: (c) => <path d="M31 46 26 21q14 1 24 10ZM89 46l5-25q-14 1-24 10Z" fill={c} />,
  bear: (c) => <g><circle cx="33" cy="34" r="12" fill={c} /><circle cx="87" cy="34" r="12" fill={c} /><circle cx="33" cy="34" r="6" fill={CREAM} /><circle cx="87" cy="34" r="6" fill={CREAM} /></g>,
  cat: (c) => <g><path d="M29 50 27 21q0-4 4-2l20 13ZM91 50l2-29q0-4-4-2L69 32Z" fill={c} /><path d="M33 38l-1-11 9 6ZM87 38l1-11-9 6Z" fill="#F2A3B3" /></g>,
  frog: (c) => <g>{[40, 80].map((x) => <g key={x}><circle cx={x} cy="34" r="14" fill={c} /><circle cx={x} cy="34" r="9.5" fill="#fff" /><circle cx={x} cy="35" r="5.4" fill={INK} /><circle cx={x + 2} cy="33" r="1.9" fill="#fff" /></g>)}</g>,
  bunny: (c) => <g><path d="M42 38C32 22 32 6 40 5s14 14 13 30ZM78 38C88 22 88 6 80 5S66 19 67 35Z" fill={c} /><path d="M44 32C38 21 38 12 41 11s8 9 7 20ZM76 32c6-11 6-20 3-21s-8 9-7 20Z" fill="#F6B9C5" /></g>,
  dragon: (c) => <g><path d="M36 38 28 14q-1-3 3-2 12 4 18 20ZM84 38l8-24q1-3-3-2-12 4-18 20Z" fill="#F0C552" /><path d="M48 31l5-11 7 8 7-8 5 11Z" fill={c} /><path d="M26 62 10 52q4 14 17 20ZM94 62l16-10q-4 14-17 20Z" fill={c} /></g>,
  unicorn: (c) => <g><path d="M32 47 27 23q14 2 22 11ZM88 47l5-24q-14 2-22 11Z" fill={c} /><path d="M53 31 60 3l7 28Z" fill="#F0C552" /><path d="M55.5 22l8-4M54 28l11-5" stroke="#fff" strokeWidth="1.8" opacity=".8" /></g>,
};

/* ---------------- Things to wear ---------------- */

const star = (x: number, y: number, r: number, fill: string) => {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2, d = i % 2 ? r * 0.46 : r;
    return `${(x + d * Math.cos(a)).toFixed(1)},${(y + d * Math.sin(a)).toFixed(1)}`;
  });
  return <polygon key={`${x}-${y}`} points={pts.join(' ')} fill={fill} strokeLinejoin="round" stroke={fill} strokeWidth={r * 0.16} />;
};

const HATS: Record<Hat, ReactElement | null> = {
  none: null,
  bow: <g transform="rotate(14 80 32)"><path d="M80 32 66 24q-3 8 0 16ZM80 32l14-8q3 8 0 16Z" fill="#E4507A" /><circle cx="80" cy="32" r="4.4" fill="#B93560" /></g>,
  cap: <g><path d="M31 41c1-17 13-25 29-25s28 8 29 25Z" fill="#3F7BD6" /><path d="M58 41h42q5 0 2 4-6 6-20 3Z" fill="#2C5CA8" /><circle cx="60" cy="16" r="3" fill="#2C5CA8" /></g>,
  party: <g><path d="M42 38 60 2l18 36q-18 7-36 0Z" fill="#F2AFC0" /><path d="M54 14l12 0M49 25l22 0" stroke="#6FA8E6" strokeWidth="4" /><circle cx="60" cy="5" r="5" fill="#F0C552" /></g>,
  headphones: <g><path d="M27 60C24 18 96 18 93 60" stroke={INK} strokeWidth="6" fill="none" /><rect x="17" y="51" width="14" height="23" rx="7" fill="#E4507A" /><rect x="89" y="51" width="14" height="23" rx="7" fill="#E4507A" /></g>,
  flowers: <g>{[[34, 42, '#EC8FA8'], [46, 33, '#F0C552'], [60, 30, '#9B7FD1'], [74, 33, '#EC8FA8'], [86, 42, '#F0C552']].map(([x, y, f]) => (
    <g key={x as number}>{[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={(x as number) + 4.6 * Math.cos((a * Math.PI) / 180)} cy={(y as number) + 4.6 * Math.sin((a * Math.PI) / 180)} r="3.8" fill={f as string} />)}<circle cx={x as number} cy={y as number} r="2.9" fill="#fff" /></g>
  ))}</g>,
  wizard: <g><path d="M38 38C46 26 50 12 64 1q3-2 3 2c0 14 6 26 15 35Z" fill="#4C3A99" /><ellipse cx="60" cy="38" rx="37" ry="7" fill="#3A2B7A" />{star(59, 25, 5, '#F0C552')}{star(67, 13, 2.8, '#F0C552')}</g>,
  crown: <g><path d="M37 37 33 12l14 11L60 7l13 16 14-11-4 25q-23 7-46 0Z" fill="#F5C242" /><path d="M37 37q23 7 46 0l-.8-5q-22 6-44.4 0Z" fill="#DB9F1E" /><circle cx="60" cy="25" r="3.6" fill="#E4507A" /><circle cx="45" cy="28" r="2.6" fill="#6FA8E6" /><circle cx="75" cy="28" r="2.6" fill="#6FA8E6" /></g>,
};

const EXTRAS: Record<Extra, ReactElement | null> = {
  none: null,
  glasses: <g fill="rgba(255,255,255,.25)" stroke={INK} strokeWidth="2.8"><circle cx="46" cy="59" r="10.5" /><circle cx="74" cy="59" r="10.5" /><path d="M56.5 58q3.5-3 7 0M35.5 57l-7-2M84.5 57l7-2" fill="none" strokeLinecap="round" /></g>,
  scarf: <g><path d="M34 86q26 15 52 0l3 9q-29 16-58 0Z" fill="#E4507A" /><path d="M72 96l12-3 5 22-13 2Z" fill="#C73B65" /></g>,
  shades: <g>{star(46, 59, 13, INK)}{star(74, 59, 13, INK)}<path d="M55 57h10" stroke={INK} strokeWidth="3" /><path d="M41 56l4-3M69 56l4-3" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity=".7" /></g>,
  cape: <g><path d="M36 88q24 13 48 0l2 6q-26 14-52 0Z" fill="#B3362D" />{star(60, 97, 6, '#F0C552')}</g>,
};

/* ---------------- Places ---------------- */

const SCENES: Record<Scene, ReactElement> = {
  plain: <rect width="120" height="120" fill="#FBE3A6" />,
  meadow: <g><rect width="120" height="120" fill="#CFEBF7" /><circle cx="98" cy="24" r="10" fill="#F5C242" /><path d="M0 84q30-22 60-6t60-6v50H0Z" fill="#9ED3B6" /><path d="M0 100q40-14 120 0v22H0Z" fill="#79BF97" /></g>,
  clouds: <g><rect width="120" height="120" fill="#A9D3F2" />{[[22, 30], [98, 22], [104, 78], [14, 84]].map(([x, y]) => <g key={x} fill="#fff"><circle cx={x} cy={y} r="8" /><circle cx={x + 9} cy={y + 2} r="6" /><circle cx={x - 9} cy={y + 2} r="6" /></g>)}</g>,
  ocean: <g><rect width="120" height="120" fill="#57B0CF" /><path d="M0 40q10-7 20 0t20 0 20 0 20 0 20 0 20 0v80H0Z" fill="#3D93B8" />{[[18, 66, 4], [102, 58, 5], [106, 84, 3], [12, 88, 3]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill="none" stroke="#fff" strokeWidth="1.6" opacity=".8" />)}<path d="M96 104q8-14 4-24M106 108q6-10 4-18" stroke="#79BF97" strokeWidth="4" fill="none" strokeLinecap="round" /></g>,
  space: <g><rect width="120" height="120" fill="#2E2559" /><circle cx="99" cy="27" r="9" fill="#F2AFC0" /><ellipse cx="99" cy="27" rx="16" ry="3.6" fill="none" stroke="#F0C552" strokeWidth="2.2" transform="rotate(-18 99 27)" />{[[20, 24, 3.4], [12, 56, 2.2], [32, 10, 2], [108, 62, 2.6], [14, 90, 3], [106, 96, 2.2], [76, 8, 2]].map(([x, y, r]) => star(x, y, r, '#FFF1B8'))}</g>,
  rainbow: <g><rect width="120" height="120" fill="#D9F0FA" />{['#E4607A', '#F29B5C', '#F0C552', '#6CBF93', '#6FA8E6', '#9B7FD1'].map((f, i) => <circle key={f} cx="60" cy="86" r={76 - i * 7} fill="none" stroke={f} strokeWidth="7.3" />)}</g>,
};
