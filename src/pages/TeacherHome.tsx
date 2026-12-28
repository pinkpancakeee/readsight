import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { store } from '../lib/store';
import { loadDemoClass } from '../lib/demo';
import type { Grade } from '../lib/benchmarks';
import { useStore } from './useStore';

export function TeacherHome() {
  useStore();
  const nav = useNavigate();
  const [name, setName] = useState('');
  const [grade, setGrade] = useState<Grade>(3);
  const [names, setNames] = useState('');
  const classes = store.classes();

  return (
    <div className="wrap">
      <div className="row spread">
        <h1>Your classes and readers</h1>
        <div className="row">
          <Link to="/library/new" className="btn ghost">+ Add your own text</Link>
          <button className="btn secondary" onClick={() => nav(`/teacher/class/${loadDemoClass()}`)}>Load demo class</button>
        </div>
      </div>
      <div className="grid g2" style={{ marginTop: 16 }}>
        {classes.map((c) => (
          <Link key={c.id} to={`/teacher/class/${c.id}`} className="card" style={{ textDecoration: 'none', color: 'inherit' }}>
            <h2>{c.name}</h2>
            <p className="muted">{c.home ? 'No class code needed' : `Grade ${c.grade}`} · {c.students.length} students · {store.sessions(c.id).length} reading checks</p>
            <span className="pill tone-good">Class code {c.code}</span>
          </Link>
        ))}
        {classes.length === 0 && <div className="card muted">No classes yet. Create one, or load the demo class to look around.</div>}
      </div>

      <form className="card grid" style={{ marginTop: 24, maxWidth: 560 }} onSubmit={(e) => {
        e.preventDefault();
        const c = store.createClass(name || 'My class', grade, names.split(/[\n,]+/));
        nav(`/teacher/class/${c.id}`);
      }}>
        <h2>New class</h2>
        <label>Class name<input value={name} onChange={(e) => setName(e.target.value)} placeholder="Room 12 reading group" /></label>
        <label>Grade
          <select value={grade} onChange={(e) => setGrade(Number(e.target.value) as Grade)}>
            {[1, 2, 3, 4, 5].map((g) => <option key={g} value={g}>Grade {g}</option>)}
          </select>
        </label>
        <label>Student nicknames (one per line, no full names). You can skip this: students can add themselves with the class code.
          <textarea value={names} onChange={(e) => setNames(e.target.value)} placeholder={'Jay\nMia\nReader 3'} />
        </label>
        <button className="btn">Create class</button>
      </form>
    </div>
  );
}
