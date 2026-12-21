import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Sparkline } from '../components/Sparkline';
import { classTroubleWords, skillGroups, summarize, type StudentSummary } from '../lib/analytics';
import { GROUPS, type Group } from '../lib/triage';
import { store } from '../lib/store';
import { weeklyPlan } from '../lib/guidance';
import { allPassages, passageById } from '../data/passages';
import { useStore } from './useStore';

const PLAN_ICONS = { 'one-on-one': '👂', 'small-group': '👥', 'whole-class': '🧑‍🏫', 'move-up': '🚀', due: '📅', 'not-started': '🆕' } as const;
const LEVEL_WORDS = ['None', 'A little', 'Some', 'Most', 'All'];

export function ClassDashboard() {
  useStore();
  const { classId = '' } = useParams();
  const nav = useNavigate();
  const cls = store.classById(classId);
  const [adding, setAdding] = useState('');
  if (!cls) return <div className="wrap">Class not found. <Link to="/teacher">Back</Link></div>;
  const sums = summarize(cls, store.sessions(cls.id));
  const trouble = classTroubleWords(sums);
  const groups = skillGroups(sums);
  const tested = sums.filter((s) => s.latest);
  const byGroup = (g: Group) => tested.filter((s) => s.group === g);
  const plan = weeklyPlan(sums, cls, groups, trouble);
  const assigned = cls.assignedPassageId ? passageById(cls.assignedPassageId) : undefined;
  const joinUrl = `${location.origin}${location.pathname}#/student/${cls.code}`;

  return (
    <div className="wrap grid">
      <div className="row spread">
        <div>
          <Link to="/teacher" className="small">← All classes</Link>
          <h1>{cls.name}</h1>
          <p className="muted">Grade {cls.grade} · {tested.length} of {cls.students.length} students checked · Fluency goal right now: {sums[0]?.target ?? '?'}+ words correct per minute</p>
        </div>
        <div className="card" style={{ textAlign: 'center' }}>
          <div className="muted small">Students join with code</div>
          <div className="stat" style={{ letterSpacing: '.2em' }}>{cls.code}</div>
          <a className="small" href={joinUrl}>Open the student page</a>
        </div>
      </div>

      <div className="card">
        <h2>This week's plan</h2>
        <p className="muted small">What to do next, built from this week's reading checks.</p>
        {plan.length === 0 && <p className="muted">Nothing to plan yet. Start a reading check for a student.</p>}
        {plan.map((item, i) => (
          <div key={i} className="plan-item">
            <span className="plan-icon">{PLAN_ICONS[item.kind]}</span>
            <div><strong>{item.title}</strong><div className="small muted">{item.detail}</div></div>
          </div>
        ))}
      </div>

      <div className="card row spread">
        <div>
          <h2 style={{ marginBottom: 4 }}>Next passage</h2>
          <p className="muted small" style={{ margin: 0 }}>
            {assigned ? `Everyone reads "${assigned.title}" next (students who already read it get a recommendation).` : 'Readsight picks the right passage for each student based on their last check.'}
          </p>
        </div>
        <div className="row">
          <select value={cls.assignedPassageId ?? ''} onChange={(e) => store.assignPassage(cls.id, e.target.value || undefined)} aria-label="Next passage for the class">
            <option value="">Recommend for each student</option>
            {[1, 2, 3, 4, 5].map((g) => (
              <optgroup key={g} label={`Grade ${g}`}>
                {allPassages().filter((p) => p.grade === g).map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
              </optgroup>
            ))}
          </select>
          <Link to={`/library?grade=${cls.grade}`} className="btn ghost">Browse library</Link>
        </div>
      </div>

      <div className="card">
        <h2>This week's groups</h2>
        <p className="muted small">Fluency is measured against Hasbrouck and Tindal grade norms. Understanding comes from each student's retell and the passage's questions.</p>
        <div className="quad">
          <div />
          <div className="axis">Understands the story</div>
          <div className="axis">Misses the meaning</div>
          <div className="axis">Reads fluently</div>
          <Quad g="on-track" list={byGroup('on-track')} />
          <Quad g="word-caller" list={byGroup('word-caller')} />
          <div className="axis">Reads slowly or with errors</div>
          <Quad g="needs-decoding" list={byGroup('needs-decoding')} />
          <Quad g="check-in" list={byGroup('check-in')} />
        </div>
      </div>

      <div className="grid g2">
        <div className="card">
          <h2>Skill groups</h2>
          <p className="muted small">Students who keep missing words with the same phonics pattern. Teach these together.</p>
          {groups.length === 0 && <p className="muted">No shared skill gaps yet.</p>}
          {groups.map((g) => (
            <div key={g.skill} style={{ padding: '10px 0', borderBottom: '1px solid var(--line)' }}>
              <div className="row spread"><strong>{g.label}</strong><span className="pill tone-warn">{g.students.length} students</span></div>
              <div className="muted small">{g.students.map((s) => s.nickname).join(', ')}</div>
              <div className="small" style={{ marginTop: 4 }}>{g.tip}</div>
            </div>
          ))}
        </div>
        <div className="card">
          <h2>Class trouble words</h2>
          <p className="muted small">Words several students missed in their latest read. Review them on the board in 2 minutes.</p>
          {trouble.length === 0 && <p className="muted">No shared trouble words yet.</p>}
          <div className="row">
            {trouble.map((t) => <span key={t.word} className="chip" style={{ fontSize: '1.1rem' }}>{t.word} <span className="muted small">×{t.count}</span></span>)}
          </div>
        </div>
      </div>

      <div className="card">
        <h2>All students</h2>
        <table>
          <thead><tr><th>Student</th><th>Words correct / min</th><th>Accuracy</th><th>Understanding</th><th>Group</th><th>Trend</th><th /></tr></thead>
          <tbody>
            {sums.map((s) => (
              <tr key={s.student.id}>
                <td><Link to={`/teacher/class/${cls.id}/student/${s.student.id}`}><strong>{s.student.nickname}</strong></Link></td>
                <td>{s.wcpm ?? '–'} {s.wcpm !== undefined && <span className="muted small">(goal {s.target})</span>}</td>
                <td>{s.accuracy !== undefined ? `${Math.round(s.accuracy * 100)}%` : '–'}</td>
                <td>{s.level !== undefined ? `${s.level}/4 · ${LEVEL_WORDS[s.level]}` : '–'}</td>
                <td>{s.group ? <span className={`pill tone-${GROUPS[s.group].tone}`}>{GROUPS[s.group].label}</span> : <span className="muted">Not checked</span>}</td>
                <td><Sparkline values={s.trend} target={s.target} /></td>
                <td><button className="btn ghost small" onClick={() => nav(`/read/${cls.id}/${s.student.id}`)}>Start check</button></td>
              </tr>
            ))}
          </tbody>
        </table>
        <form className="row" style={{ marginTop: 16 }} onSubmit={(e) => { e.preventDefault(); store.addStudents(cls.id, adding.split(/[\n,]+/)); setAdding(''); }}>
          <input value={adding} onChange={(e) => setAdding(e.target.value)} placeholder="Add students: Nickname, Nickname" style={{ flex: 1 }} />
          <button className="btn secondary">Add</button>
          <button type="button" className="btn ghost" onClick={() => download(`${cls.name}.json`, JSON.stringify({ class: cls, sessions: store.sessions(cls.id) }, null, 2))}>Export data</button>
        </form>
      </div>
    </div>
  );

  function Quad({ g, list }: { g: Group; list: StudentSummary[] }) {
    return (
      <div className={`cell ${GROUPS[g].tone}`}>
        <h3>{GROUPS[g].label} · {list.length}</h3>
        <div className="small muted">{GROUPS[g].action}</div>
        <div className="chips">
          {list.map((s) => <Link key={s.student.id} className="chip" to={`/teacher/class/${cls!.id}/student/${s.student.id}`}>{s.student.nickname}</Link>)}
        </div>
      </div>
    );
  }
}

export function download(name: string, text: string, type = 'application/json') {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
}
