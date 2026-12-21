import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { SLIDES, type Piece, type Slide } from './slides';
import { PieceIcon } from './Icons';
import { passageById, wordCount } from '../data/passages';

const WIPE_MS = 970;
const AUTOPLAY_MS = 3200;
const PAUSE_AFTER_INPUT_MS = 6000;

type Frame = { w: number; h: number; u: number; mobile: boolean };

function measure(): Frame {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const mobile = w < 760;
  const u = mobile ? Math.min(w / 640, (h - 150) / 700) : Math.min(w / 1440, h / 900);
  return { w, h, u: Math.max(u, 0.3), mobile };
}

/** On phones the 1440-wide layout is folded into a 640-wide frame: pieces hug the edges. */
function placePiece(p: Piece, mobile: boolean): { x: number; y: number; w: number } {
  if (!mobile) return p;
  if (p.layer === 'corner') return { x: p.x < 720 ? -40 : 470, y: p.y < 300 ? 0 : 640, w: p.w * 0.7 };
  const left = p.x < 720;
  return { x: left ? 6 + Math.max(0, p.x - 270) * 0.3 : 520 + Math.max(0, p.x - 1050) * 0.3, y: p.y < 300 ? 40 : p.y > 600 ? 690 : 640, w: p.w * 0.72 };
}

function Book({ s, mobile }: { s: Slide; mobile: boolean }) {
  const words = s.passage.text.split(' ');
  const trickyAt = words.findIndex((w) => w.replace(/[^a-zA-Z]/g, '') === s.passage.tricky);
  return (
    <div className={`gh-book${mobile ? ' single' : ''}`}>
      <div className="gh-page left">
        <span className="gh-grade" style={{ background: s.accent }}>Grade {s.passage.grade} · {s.tab}</span>
        <h3>{s.passage.title}</h3>
        <p>
          {words.map((w, i) => (
            <span key={i} className={i === trickyAt ? 'tricky' : i < trickyAt ? 'read' : ''}>{w} </span>
          ))}
        </p>
        <div className="gh-timer" aria-hidden="true"><span>0:42</span><i><b style={{ background: s.accent }} /></i><span>1:00</span></div>
      </div>
      {mobile ? (
        <div className="gh-page mini">
          <div className="gh-mic" style={{ background: s.accent }}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="2" width="8" height="13" rx="4" fill="#fff" /><path d="M5 11a7 7 0 0 0 14 0M12 18v4" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" /></svg>
          </div>
          <h4>Tell it back!</h4>
          <div className="gh-stars" aria-label="3 stars">
            {[0, 1, 2].map((i) => <svg key={i} viewBox="0 0 100 100" aria-hidden="true"><polygon points="50,4 62,37 97,37 69,58 80,93 50,72 20,93 31,58 3,37 38,37" fill="#F6B819" /></svg>)}
          </div>
        </div>
      ) : (
        <div className="gh-page right">
          <div className="gh-mic" style={{ background: s.accent }}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="2" width="8" height="13" rx="4" fill="#fff" /><path d="M5 11a7 7 0 0 0 14 0M12 18v4" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" /></svg>
          </div>
          <h4>Tell it back!</h4>
          <ul>
            <li><Check color={s.accent} /> Big idea</li>
            <li><Check color={s.accent} /> Who it was about</li>
            <li><Check color={s.accent} /> What happened</li>
          </ul>
          <div className="gh-stars" aria-label="3 stars">
            {[0, 1, 2].map((i) => <svg key={i} viewBox="0 0 100 100" aria-hidden="true"><polygon points="50,4 62,37 97,37 69,58 80,93 50,72 20,93 31,58 3,37 38,37" fill="#F6B819" /></svg>)}
          </div>
          <span className="gh-count">{wordCountFor(s.passage.id)} words · 1 minute</span>
        </div>
      )}
    </div>
  );
}

function wordCountFor(id: string): number {
  const p = passageById(id);
  return p ? wordCount(p) : 0;
}

function Check({ color }: { color: string }) {
  return <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="10" fill={color} /><path d="M5.5 10.5 8.5 13.5 14.5 7" stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

function SlideLayer({ s, frame, mode, dir }: { s: Slide; frame: Frame; mode: 'still' | 'enter' | 'leave'; dir: number }) {
  const W = frame.mobile ? 640 : 1440;
  const H = frame.mobile ? 760 : 900;
  const stage: CSSProperties = { width: W * frame.u, height: H * frame.u };
  return (
    <div className={`gh-layer ${mode}`} style={{ background: s.color, '--dir': dir } as CSSProperties}>
      <div className="gh-stage" style={stage}>
        <div className="gh-par" style={{ '--f': 0.4 } as CSSProperties}>
          <div className="gh-word" aria-hidden="true" style={{ '--len': s.word.length } as CSSProperties}>{s.word}</div>
        </div>
        <div className="gh-par" style={{ '--f': 0.3 } as CSSProperties}><div className="gh-shadow" /></div>
        <div className="gh-par" style={{ '--f': 0.15 } as CSSProperties}><Book s={s} mobile={frame.mobile} /></div>
        {s.pieces.map((p, i) => {
          if (frame.mobile && p.layer === 'fruit' && (i === 2 || i === 4)) return null;
          const pos = placePiece(p, frame.mobile);
          const style = {
            '--f': p.layer === 'corner' ? 0.75 : 0.55,
            left: `calc(var(--u) * ${pos.x})`, top: `calc(var(--u) * ${pos.y})`, width: `calc(var(--u) * ${pos.w})`,
          } as CSSProperties;
          return (
            <div key={i} className={`gh-par gh-piece ${p.layer}`} style={style}>
              <div className="gh-bob" style={{ '--rot': `${p.rot}deg`, animationDelay: `${-i * 0.7}s` } as CSSProperties}>
                <PieceIcon kind={p.kind} color={p.tone === 'white' ? '#ffffff' : s.accent} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function GenreHero() {
  const [frame, setFrame] = useState<Frame>(() => measure());
  const [i, setI] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [dir, setDir] = useState(1);
  const pausedUntil = useRef(0);
  const busy = useRef(false);
  const iRef = useRef(0);
  const touchX = useRef<number | null>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  const [bar, setBar] = useState({ left: 0, width: 0 });

  useEffect(() => {
    const on = () => setFrame(measure());
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);

  const go = useCallback((next: number, d: number, fromUser: boolean) => {
    if (fromUser) pausedUntil.current = Date.now() + PAUSE_AFTER_INPUT_MS;
    if (busy.current) return;
    const n = (next + SLIDES.length) % SLIDES.length;
    const cur = iRef.current;
    if (cur === n) return;
    busy.current = true;
    iRef.current = n;
    setPrev(cur);
    setDir(d);
    setI(n);
    window.setTimeout(() => { setPrev(null); busy.current = false; }, WIPE_MS);
  }, []);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    const t = window.setInterval(() => {
      if (Date.now() < pausedUntil.current || document.hidden) return;
      go(i + 1, 1, false);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(t);
  }, [i, go]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest?.('input, textarea, select')) return;
      if (e.key === 'ArrowRight') go(i + 1, 1, true);
      if (e.key === 'ArrowLeft') go(i - 1, -1, true);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [i, go]);

  useEffect(() => {
    const el = tabsRef.current?.querySelectorAll<HTMLButtonElement>('button')[i];
    if (el) setBar({ left: el.offsetLeft, width: el.offsetWidth });
  }, [i, frame]);

  const s = SLIDES[i];
  return (
    <section
      className="gh"
      style={{ '--u': `${frame.u}px`, '--accent': s.accent, background: s.color } as CSSProperties}
      onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) > 50) go(i + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1, true);
      }}
      aria-roledescription="carousel"
      aria-label="Reading genres"
    >
      {prev !== null && <SlideLayer s={SLIDES[prev]} frame={frame} mode="leave" dir={dir} />}
      <SlideLayer key={i} s={s} frame={frame} mode={prev !== null ? 'enter' : 'still'} dir={dir} />

      <header className="gh-nav">
        <Link to="/" className="gh-logo" aria-label="Readsight home">
          <svg viewBox="0 0 40 40" aria-hidden="true"><path d="M4 9c6-2 11-1 16 3v22c-5-4-10-5-16-3Z" fill="#fff" /><path d="M36 9c-6-2-11-1-16 3v22c5-4 10-5 16-3Z" fill="#fff" opacity=".8" /><circle cx="20" cy="7" r="3.2" fill="#fff" /></svg>
          Readsight
        </Link>
        <div className="gh-tabs" ref={tabsRef} role="tablist">
          {SLIDES.map((t, k) => (
            <button key={t.key} role="tab" aria-selected={k === i} className={k === i ? 'on' : ''} onClick={() => go(k, k > i ? 1 : -1, true)}>{t.tab}</button>
          ))}
          <span className="gh-bar" style={{ transform: `translateX(${bar.left}px)`, width: bar.width }} />
        </div>
        <nav className="gh-links">
          <Link to="/library">Library</Link>
          <Link to="/teacher" className="pill-link">For teachers</Link>
        </nav>
      </header>

      <div className="gh-bottom">
        <p className="gh-tag">A one-minute reading check that listens, then asks “what was it about?”</p>
        <Link to="/student" className="gh-cta">Start reading
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </Link>
        <div className="gh-arrows">
          <button aria-label="Previous genre" onClick={() => go(i - 1, -1, true)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg></button>
          <button aria-label="Next genre" onClick={() => go(i + 1, 1, true)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg></button>
        </div>
      </div>
      <p className="sr-only" aria-live="polite">{s.tab}: {s.passage.title}</p>
    </section>
  );
}
