import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PassageView, TeacherLegend } from '../components/PassageView';
import { Sparkline } from '../components/Sparkline';
import { fluencyOf, skillProfile, summarize } from '../lib/analytics';
import type { WordResult, WordStatus } from '../lib/align';
import { DIALECT_RULE_LABELS } from '../lib/dialect';
import { GROUPS } from '../lib/triage';
import { store } from '../lib/store';
import { passageById } from '../data/passages';
import { useStore } from './useStore';
import { adultPlan, genreLabel } from '../lib/guidance';

const CYCLE: WordStatus[] = ['correct', 'substitution', 'omission', 'dialect'];

export function StudentDetail() {
  useStore();
  const { classId = '', studentId = '' } = useParams();
  const cls = store.classById(classId);
  const sums = cls ? summarize(cls, store.sessions(cls.id)) : [];
  const sum = sums.find((s) => s.student.id === studentId);
  const [sel, setSel] = useState<string | null>(null);
  if (!cls || !sum) return <div className="wrap">Student not found.</div>;
  const session = sum.sessions.find((s) => s.id === sel) ?? sum.latest;
  const passage = session ? passageById(session.passageId) : undefined;
  const f = session ? fluencyOf(session) : undefined;
  const profile = skillProfile(sum.sessions.slice(-3));
  const plan = adultPlan(sum, cls);

  function override(w: WordResult) {
    if (!session) return;
    const next = CYCLE[(CYCLE.indexOf(w.status) + 1) % CYCLE.length];
    const original = session.fluency.words[w.index].status;
    const overrides = { ...(session.overrides ?? {}) };
    if (next === original) delete overrides[w.index]; else overrides[w.index] = next;
    store.saveSession({ ...session, overrides });
  }

  return (
    <div className="wrap grid">
      <div>
        <Link to={`/teacher/class/${cls.id}`} className="small">← {cls.name}</Link>
        <div className="row spread">
          <h1>{sum.student.nickname}</h1>
          {sum.group && <span className={`pill tone-${GROUPS[sum.group].tone}`} style={{ fontSize: '1rem' }}>{GROUPS[sum.group].label}</span>}
        </div>
        {sum.group && <p className="muted">Next step: {GROUPS[sum.group].action}</p>}
      </div>

      {plan && (
        <div className="card">
          <div className="row spread">
            <h2>Next steps</h2>
            <span className={`pill ${plan.due ? 'tone-warn' : 'tone-good'}`}>{plan.due ? 'Due for a reading check now' : `Next check by ${plan.recheckOn.toLocaleDateString()}`}</span>
          </div>
          <p><strong>{plan.focus}</strong></p>
          <ul>{plan.activities.map((a, i) => <li key={i}>{a}</li>)}</ul>
          {plan.skills.length > 0 && (
            <>
              <h3>Phonics practice</h3>
              <ul>{plan.skills.map((s) => <li key={s.skill}><strong>{s.label}</strong> ({s.missed} of {s.seen} missed): {s.activity}</li>)}</ul>
            </>
          )}
          {plan.missedIdeas.length > 0 && (
            <>
              <h3>Ideas they missed in the retell</h3>
              <p className="small muted">Talk through these together, then ask the student to retell again.</p>
              <ul>{plan.missedIdeas.map((m, i) => <li key={i}>{m}</li>)}</ul>
            </>
          )}
          <div className="row spread" style={{ marginTop: 12 }}>
            <div><span className="muted small">Read next</span><div><strong>{plan.next.title}</strong> <span className="muted small">{genreLabel(plan.next)} · Grade {plan.next.grade}</span></div></div>
            <Link className="btn" to={`/read/${cls.id}/${studentId}?passage=${plan.next.id}`}>Start this reading</Link>
          </div>
        </div>
      )}

      {!session && <div className="card">No reading checks yet. <Link to={`/read/${cls.id}/${studentId}`}>Start one</Link>.</div>}

      {session && f && passage && (
        <>
          <div className="grid g4">
            <div className="card"><div className="muted small">Words correct per minute</div><div className="stat">{f.wcpm}</div><div className="small muted">Goal {sum.target}+ · <Sparkline values={sum.trend} target={sum.target} /></div></div>
            <div className="card"><div className="muted small">Accuracy</div><div className="stat">{Math.round(f.accuracy * 100)}%</div><div className="small muted">{f.errors} errors in {f.wordsAttempted} words · goal 95%+</div></div>
            <div className="card"><div className="muted small">Understanding</div><div className="stat">{session.comprehension.level}/4</div><div className="small muted">{session.comprehension.ideas.filter((i) => i.found).length} of {session.comprehension.ideas.length} key ideas{session.comprehension.questions.length ? ` · ${session.comprehension.questions.filter((q) => q.correct).length} of ${session.comprehension.questions.length} questions` : ""}</div></div>
            <div className="card"><div className="muted small">Dialect, not counted</div><div className="stat" style={{ color: 'var(--dialect)' }}>{f.dialectTags}</div><div className="small muted">Words that would be errors with standard scoring</div></div>
          </div>

          <div className="card">
            <div className="row spread">
              <h2>{passage.title}</h2>
              <select value={session.id} onChange={(e) => setSel(e.target.value)}>
                {sum.sessions.map((s) => <option key={s.id} value={s.id}>{new Date(s.date).toLocaleDateString()} · {passageById(s.passageId)?.title}</option>)}
              </select>
            </div>
            <TeacherLegend />
            <PassageView words={f.words} mode="teacher" onWord={override} small />
            {f.insertions.length > 0 && <p className="small muted">Added words (not counted): {f.insertions.map((i) => i.text).join(', ')}</p>}
            <p className="small muted">Read for {f.seconds} seconds{f.finished ? ', finished the passage' : ''}. {f.fillers ? `${f.fillers} filler sounds (um, uh).` : ''} {session.overrides && Object.keys(session.overrides).length ? `${Object.keys(session.overrides).length} labels changed by you.` : ''}</p>
          </div>

          <div className="grid g2">
            <div className="card">
              <h2>Phonics skills to work on</h2>
              <p className="muted small">From the last 3 checks: missed words with this pattern / words read with it.</p>
              {profile.length === 0 && <p className="muted">No skill gaps found.</p>}
              {profile.slice(0, 6).map((p) => (
                <div key={p.skill} style={{ margin: '10px 0' }}>
                  <div className="row spread small"><strong>{p.label}</strong><span>{p.missed} of {p.seen} missed</span></div>
                  <div className="bar"><div style={{ width: `${p.rate * 100}%` }} /></div>
                </div>
              ))}
            </div>
            <div className="card">
              <h2>Retell</h2>
              <p style={{ fontStyle: 'italic' }}>"{session.retell || '(nothing heard)'}"</p>
              <ul style={{ listStyle: 'none', padding: 0 }}>
                {session.comprehension.ideas.map((i) => (
                  <li key={i.id} style={{ margin: '6px 0' }}>{i.found ? '✅' : '⬜️'} {i.text}{i.main ? <span className="pill tone-good" style={{ marginLeft: 6 }}>main idea</span> : null}</li>
                ))}
              </ul>
              <h3 style={{ marginTop: 16 }}>Questions</h3>
              {session.comprehension.questions.map((q) => (
                <p key={q.id} className="small">{q.correct ? '✅' : '❌'} <strong>{q.prompt}</strong> ({q.kind})<br /><span className="muted">"{q.answer || '(no answer)'}"</span></p>
              ))}
              <p className="small muted">Scored by {session.comprehension.scorer === 'ai' ? 'AI with a fixed rubric' : 'key-idea matching'}. Ideas count, not grammar.</p>
            </div>
          </div>

          {f.dialectTags > 0 && (
            <div className="card">
              <h2>Dialect, not error</h2>
              <p className="muted small">These words were read in a way that matches a common African American English pattern, so they were not counted as mistakes. Click a word in the passage to change it.</p>
              <table>
                <thead><tr><th>Word</th><th>Heard</th><th>Pattern</th></tr></thead>
                <tbody>
                  {f.words.filter((w) => w.status === 'dialect').map((w) => (
                    <tr key={w.index}><td>{w.display}</td><td>{w.spoken ?? '(left out)'}</td><td className="small">{w.dialectRule ? DIALECT_RULE_LABELS[w.dialectRule] : 'Changed by teacher'}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
