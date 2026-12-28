import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { GENRES, PASSAGES, allPassages, isCustom, passageById, wordCount, type Genre, type Passage } from '../data/passages';
import { deleteCustomPassage } from '../lib/customPassages';
import { genreLabel } from '../lib/guidance';
import { speak, stopSpeaking } from '../lib/speech';
import { store } from '../lib/store';
import type { Grade } from '../lib/benchmarks';
import { useStore } from './useStore';

const GRADES = [1, 2, 3, 4, 5] as const;

/** Browse every passage by grade and genre. Filters live in the URL so links can be shared. */
function PassageCard({ p, reader, done }: { p: Passage; reader?: string; done?: boolean }) {
  return (
    <Link to={reader ? `/read/${reader}?passage=${p.id}` : `/library/${p.id}`} className="card passage-card">
      <div className="muted small">{genreLabel(p)}{isCustom(p) ? ` · Grade ${p.grade}` : ''}</div>
      <h3>{p.title}</h3>
      <p className="muted small">{p.text.slice(0, 90)}…</p>
      <div className="small muted">{wordCount(p)} words{done && <span className="pill tone-good" style={{ marginLeft: 8 }}>✓ Finished</span>}</div>
    </Link>
  );
}

export function Library() {
  useStore();
  const [params, setParams] = useSearchParams();
  const grade = params.get('grade') ? Number(params.get('grade')) : undefined;
  const genre = (params.get('genre') as Genre | null) ?? undefined;
  const q = params.get('q') ?? '';

  // A student choosing their own story: cards open the reading, and finished stories are marked.
  const [readerClass, readerId] = (params.get('reader') ?? '').split('/');
  const student = store.classById(readerClass)?.students.find((s) => s.id === readerId);
  const reader = student ? `${readerClass}/${readerId}` : undefined;
  const finished = new Set(student ? store.sessionsFor(readerId).map((s) => s.passageId) : []);
  const card = (p: Passage) => <PassageCard key={p.id} p={p} reader={reader} done={finished.has(p.id)} />;

  function set(key: string, value?: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    setParams(next, { replace: true });
  }

  const match = (p: Passage) => (!grade || p.grade === grade) && (!genre || p.genre === genre) && (!q || p.title.toLowerCase().includes(q.toLowerCase()));
  const mine = allPassages().filter((p) => isCustom(p) && match(p));
  const list = PASSAGES.filter((p) => (!grade || p.grade === grade) && (!genre || p.genre === genre) && (!q || p.title.toLowerCase().includes(q.toLowerCase())));

  return (
    <div className="wrap grid">
      <div className="row spread" style={{ alignItems: 'flex-end' }}>
        <div style={{ flex: '1 1 280px' }}>
          {student && <Link to={`/me/${reader}`} className="small">← My page</Link>}
          <h1>{student ? `Pick a story, ${student.nickname}` : 'Passage library'}</h1>
          <p className="muted" style={{ margin: 0 }}>{student ? 'Tap a story to read it. A check mark means you already finished it.' : `${PASSAGES.length} original passages for grades 1 to 5, or add your own. Each has key ideas so Readsight can check understanding, not just speed.`}</p>
        </div>
        {!student && <Link to="/library/new" className="btn">+ Add your own text</Link>}
      </div>
      <div className="card grid" style={{ gap: 12 }}>
        <div className="row">
          <strong style={{ width: 70 }}>Grade</strong>
          <button className={`filter ${!grade ? 'on' : ''}`} onClick={() => set('grade')}>All</button>
          {GRADES.map((g) => <button key={g} className={`filter ${grade === g ? 'on' : ''}`} onClick={() => set('grade', String(g))}>Grade {g}</button>)}
        </div>
        <div className="row">
          <strong style={{ width: 70 }}>Genre</strong>
          <button className={`filter ${!genre ? 'on' : ''}`} onClick={() => set('genre')}>All</button>
          {(Object.keys(GENRES) as Genre[]).map((g) => (
            <button key={g} className={`filter ${genre === g ? 'on' : ''}`} onClick={() => set('genre', g)}>{GENRES[g].emoji} {GENRES[g].label}</button>
          ))}
        </div>
        <input value={q} onChange={(e) => set('q', e.target.value)} placeholder="Search by title" aria-label="Search by title" />
      </div>
      {mine.length > 0 && (
        <section>
          <h2>My passages</h2>
          <div className="grid g4">{mine.map(card)}</div>
        </section>
      )}
      {list.length === 0 && mine.length === 0 && <div className="card muted">No passages match. Try another grade or genre.</div>}
      {GRADES.filter((g) => list.some((p) => p.grade === g)).map((g) => (
        <section key={g}>
          <h2>Grade {g}</h2>
          <div className="grid g4">
            {list.filter((p) => p.grade === g).map(card)}
          </div>
        </section>
      ))}
    </div>
  );
}

export function PassageDetail() {
  useStore();
  const { id = '' } = useParams();
  const nav = useNavigate();
  const p = passageById(id);
  const classes = store.classes();
  const [who, setWho] = useState('');
  const [assignTo, setAssignTo] = useState(classes[0]?.id ?? '');
  const [assigned, setAssigned] = useState(false);
  if (!p) return <div className="wrap">Passage not found. <Link to="/library">Back to the library</Link></div>;

  function start() {
    if (who) {
      const [classId, studentId] = who.split('/');
      nav(`/read/${classId}/${studentId}?passage=${p!.id}`);
    } else {
      const r = store.practiceReader(p!.grade as Grade);
      nav(`/read/${r.classId}/${r.studentId}?passage=${p!.id}`);
    }
  }

  return (
    <div className="wrap grid">
      <div>
        <Link to={`/library?grade=${p.grade}`} className="small">← Grade {p.grade} passages</Link>
        <h1>{p.title}</h1>
        <p className="muted">{genreLabel(p)} · Grade {p.grade} · {wordCount(p)} words{isCustom(p) ? ' · Added by you' : ''}</p>
        {isCustom(p) && (
          <div className="row">
            <Link to={`/library/edit/${p.id}`} className="btn secondary">Edit</Link>
            <button className="btn ghost" onClick={() => { if (window.confirm(`Delete "${p.title}"? Past readings stay in reports.`)) { deleteCustomPassage(p.id); nav('/library'); } }}>Delete</button>
          </div>
        )}
      </div>
      <div className="grid" style={{ gridTemplateColumns: 'minmax(0, 2fr) minmax(260px, 1fr)', alignItems: 'start' }}>
        <div className="grid">
          <div className="passage small-text">{p.text}</div>
          <div className="row">
            <button className="btn ghost" onClick={() => speak(p.text, { rate: 0.9 })}>🔊 Read it aloud to me</button>
            <button className="btn ghost" onClick={stopSpeaking}>Stop</button>
          </div>
          <div className="card">
            <h2>What Readsight checks</h2>
            <p className="muted small">Key ideas a good retell includes (main ideas are marked):</p>
            <ul>{p.keyIdeas.map((k) => <li key={k.id}>{k.text}{k.main ? <span className="pill tone-good" style={{ marginLeft: 6 }}>main idea</span> : null}</li>)}</ul>
            {p.choices && p.choices.length > 0 && (
              <>
                <p className="muted small">Multiple choice:</p>
                <ul>{p.choices.map((q) => <li key={q.id}>{q.prompt} <span className="muted small">Answer: {q.answer}</span></li>)}</ul>
              </>
            )}
            {p.questions.length > 0 ? (
              <>
                <p className="muted small">Spoken questions:</p>
                <ul>{p.questions.map((q) => <li key={q.id}>{q.prompt} <span className="muted small">({q.kind})</span></li>)}</ul>
              </>
            ) : !p.choices?.length && <p className="muted small">No questions: the retell is the whole understanding check.</p>}
          </div>
        </div>
        <div className="card grid">
          <h2>Read this passage</h2>
          <label>Who is reading?
            <select value={who} onChange={(e) => setWho(e.target.value)}>
              <option value="">Quick practice (no class needed)</option>
              {classes.map((c) => (
                <optgroup key={c.id} label={c.name}>
                  {c.students.map((s) => <option key={s.id} value={`${c.id}/${s.id}`}>{s.nickname}</option>)}
                </optgroup>
              ))}
            </select>
          </label>
          <button className="btn big" onClick={start}>Start reading</button>
          {classes.length > 0 && (
            <>
              <hr style={{ border: 0, borderTop: '1px solid var(--line)', width: '100%' }} />
              <label>Assign to a class as the next passage
                <select value={assignTo} onChange={(e) => { setAssignTo(e.target.value); setAssigned(false); }}>
                  {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </label>
              <button className="btn secondary" onClick={() => { store.assignPassage(assignTo, p.id); setAssigned(true); }}>Assign</button>
              {assigned && <p className="small" style={{ color: 'var(--good)' }}>Assigned. Students in that class will get this passage on their next check.</p>}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
