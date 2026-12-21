import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { store } from '../lib/store';
import { speak } from '../lib/speech';

export function StudentJoin() {
  const { code: codeParam } = useParams();
  const nav = useNavigate();
  const [code, setCode] = useState(codeParam ?? '');
  const cls = codeParam ? store.classByCode(codeParam) : undefined;

  if (!cls) {
    return (
      <div className="kid">
        <h1>Type your class code</h1>
        <p className="prompt">Your teacher has a 4-letter code.</p>
        <form onSubmit={(e) => { e.preventDefault(); if (store.classByCode(code)) nav(`/student/${code.toUpperCase()}`); else speak('Hmm, I could not find that code. Ask your teacher.'); }}>
          <input className="code-input" maxLength={4} value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} aria-label="Class code" autoFocus />
          <div style={{ marginTop: 20 }}><button className="btn big" disabled={code.length !== 4}>Go</button></div>
        </form>
        {codeParam && <p className="err" style={{ marginTop: 16 }}>We could not find class {codeParam}.</p>}
        <p className="muted small" style={{ marginTop: 40 }}>Class codes work on the device where the teacher made the class.</p>
      </div>
    );
  }
  return (
    <div className="kid">
      <h1>Who's reading?</h1>
      <p className="prompt">Tap your name.</p>
      <div className="names">
        {cls.students.map((s) => (
          <button key={s.id} className="name-btn" onClick={() => nav(`/read/${cls.id}/${s.id}`)}>{s.nickname}</button>
        ))}
      </div>
    </div>
  );
}
