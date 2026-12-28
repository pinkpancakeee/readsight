import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Avatar } from '../components/Avatar';
import { lookFor } from '../lib/avatar';
import { store, type ClassRoom } from '../lib/store';
import { speak } from '../lib/speech';
import { useStore } from './useStore';

export function StudentJoin() {
  useStore();
  const { code: codeParam } = useParams();
  const [params] = useSearchParams();
  const nav = useNavigate();
  const [code, setCode] = useState(codeParam ?? '');
  // An invite link also carries the class name and grade, so it works on a new device.
  const [invited] = useState(() => { const i = params.get('class'); return i ? store.joinFromInvite(i) : undefined; });
  const cls = invited ?? (codeParam ? store.classByCode(codeParam) : undefined);

  if (cls) return <WhoIsReading cls={cls} />;
  const home = store.findHome();
  return (
    <div className="kid">
      <h1>Type your class code</h1>
      <p className="prompt">Your teacher has a 4-letter code.</p>
      <form onSubmit={(e) => { e.preventDefault(); if (store.classByCode(code)) nav(`/student/${code.toUpperCase()}`); else { nav(`/student/${code}`); speak('Hmm, I could not find that code. Ask your teacher.'); } }}>
        <input className="code-input" maxLength={4} value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} aria-label="Class code" autoFocus />
        <div style={{ marginTop: 20 }}><button className="btn big" disabled={code.length !== 4}>Go</button></div>
      </form>
      {codeParam && <p className="err" style={{ marginTop: 16 }}>We could not find class {codeParam} on this device. Ask your teacher for the class link.</p>}
      <div className="card home-start">
        <div>
          <h2>No class code?</h2>
          <p className="muted" style={{ margin: 0 }}>Read at home or with a tutor.</p>
        </div>
        <button className="btn secondary" onClick={() => { const c = store.homeClass(); nav(home?.students.length ? `/student/${c.code}` : `/student/${c.code}/new`); }}>Read without a code</button>
      </div>
    </div>
  );
}

function WhoIsReading({ cls }: { cls: ClassRoom }) {
  return (
    <div className="kid">
      <Link to="/student" className="small back">← Another class</Link>
      <h1>Who's reading?</h1>
      <p className="prompt">{cls.students.length ? 'Tap your name.' : 'Make your reader to get started.'}</p>
      <div className="names">
        {cls.students.map((s) => (
          <Link key={s.id} className="name-btn" to={`/me/${cls.id}/${s.id}`}><Avatar look={lookFor(s)} size={92} />{s.nickname}</Link>
        ))}
        <Link className="name-btn new" to={`/student/${cls.code}/new`}><span className="plus" aria-hidden="true">+</span>I'm new here</Link>
      </div>
    </div>
  );
}
