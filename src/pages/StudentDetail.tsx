import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Avatar } from '../components/Avatar';
import { LineChart, ShareBars } from '../components/Charts';
import { PassageView, TeacherLegend } from '../components/PassageView';
import { classStats, fluencyOf, missedWords, passageRecords, skillProfile, summarize, understandingProfile } from '../lib/analytics';
import type { WordResult, WordStatus } from '../lib/align';
import { lookFor } from '../lib/avatar';
import { flipQuestion } from '../lib/comprehension';
import { shortDate } from '../lib/dates';
import { DIALECT_RULE_LABELS } from '../lib/dialect';
import { SKILLS } from '../lib/phonics';
import { GROUPS } from '../lib/triage';
import { badgesFor, daysThisWeek, levelFor, totalStars, WEEKLY_GOAL } from '../lib/rewards';
import { store } from '../lib/store';
import { passageById } from '../data/passages';
import { pct } from './ClassDashboard';
import { useStore } from './useStore';
import { adultPlan, genreLabel } from '../lib/guidance';

const CYCLE: WordStatus[] = ['correct', 'substitution', 'omission', 'dialect'];
const KIND_LABELS = { main: 'big idea', literal: 'detail', inference: 'between the lines', vocab: 'word meaning' } as const;
const TABS = [['progress', 'Progress'], ['words', 'Words missed'], ['passages', 'Passages finished'], ['reading', 'Look at one reading']] as const;

export function StudentDetail() {
  useStore();
  const nav = useNavigate();
  const { classId = '', studentId = '' } = useParams();
  const [params, setParams] = useSearchParams();
  const cls = store.classById(classId);
  const sums = cls ? summarize(cls, store.sessions(cls.id)) : [];
  const sum = sums.find((s) => s.student.id === studentId);
  const [sel, setSel] = useState<string | null>(null);
  if (!cls || !sum) return <div className="wrap">Student not found. <Link to="/teacher">Back</Link></div>;
  const { student, sessions } = sum;
  const tab = TABS.find(([t]) => t === params.get('tab'))?.[0] ?? 'progress';
  const show = (t: string) => setParams(t === 'progress' ? {} : { tab: t }, { replace: true });
  const session = sessions.find((s) => s.id === sel) ?? sum.latest;
  const passage = session ? passageById(session.passageId) : undefined;
  const f = session ? fluencyOf(session) : undefined;
  const profile = skillProfile(sessions.slice(-3));
  const plan = adultPlan(sum, cls);
  const stars = totalStars(sessions, student);
  const words = missedWords(sessions, [student]);
  const records = passageRecords(sessions);
  const understanding = understandingProfile(sessions);
  const cl = classStats(sums);
  const compare = !cls.home && cl.checked > 1;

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
        <Link to={`/teacher/class/${cls.id}?tab=students`} className="small">← {cls.name}</Link>
        <div className="row spread">
          <div className="row">
            <Avatar look={lookFor(student)} size={84} />
            <div>
              <h1 style={{ marginBottom: 2 }}>{student.nickname}</h1>
              <span className="muted small">Grade {sum.grade} · Level {levelFor(stars).number} · {stars} stars · {badgesFor(sessions, student).filter((b) => b.earned).length} badges · read on {Math.min(WEEKLY_GOAL, daysThisWeek(sessions))} of {WEEKLY_GOAL} days this week</span>
            </div>
          </div>
          <div className="row">
            {sum.group && <span className={`pill tone-${GROUPS[sum.group].tone}`} style={{ fontSize: '1rem' }}>{GROUPS[sum.group].label}</span>}
            {sum.latest && <Link className="btn ghost" to={`/teacher/class/${cls.id}/student/${studentId}/report`}>Family report</Link>}
          </div>
        </div>
      </div>

      {!sum.latest && <div className="card">No reading checks yet. <Link to={`/read/${cls.id}/${studentId}`}>Start one</Link>.</div>}

      {sum.latest && (
        <>
          <div className="grid g4">
            <div className="card"><div className="muted small">Words correct per minute</div><div className="stat">{sum.wcpm}</div><div className="small muted">Goal {sum.target}+{compare && ` · class average ${Math.round(cl.wcpm!)}`}</div></div>
            <div className="card"><div className="muted small">Accuracy</div><div className="stat">{pct(sum.accuracy)}</div><div className="small muted">Goal 95%+{compare && ` · class average ${pct(cl.accuracy)}`}</div></div>
            <div className="card"><div className="muted small">Understanding</div><div className="stat">{pct(sum.latest.comprehension.pct)}</div><div className="small muted">Level {sum.latest.comprehension.level} of 4{compare && ` · class average ${pct(cl.understanding)}`}</div></div>
            <div className="card"><div className="muted small">Stories finished</div><div className="stat">{records.length}</div><div className="small muted">{sessions.length} readings in all</div></div>
          </div>
          <nav className="tabs" aria-label="Student pages">
            {TABS.map(([t, label]) => <button key={t} className={`filter ${t === tab ? 'on' : ''}`} aria-current={t === tab ? 'page' : undefined} onClick={() => show(t)}>{label}</button>)}
          </nav>
        </>
      )}

      {tab === 'progress' && plan && (
        <>
          <div className="card">
            <div className="row spread">
              <h2>Next steps</h2>
              <span className={`pill ${plan.due ? 'tone-warn' : 'tone-good'}`}>{plan.due ? 'Due for a reading check now' : `Next check by ${plan.recheckOn.toLocaleDateString()}`}</span>
            </div>
            <p><strong>{plan.focus}</strong></p>
            <ul>{plan.activities.map((a, i) => <li key={i}>{a}</li>)}</ul>
            {plan.words.length > 0 && (
              <>
                <h3>Words to practice</h3>
                <p className="small muted">Read each one together, break it into chunks, then use it in a sentence.</p>
                <div className="row">{plan.words.map((w) => <span key={w} className="chip">{w}</span>)}</div>
              </>
            )}
            {plan.skills.length > 0 && (
              <>
                <h3 style={{ marginTop: 16 }}>Phonics practice</h3>
                <ul>{plan.skills.map((s) => <li key={s.skill}><strong>{s.label}</strong> ({s.missed} of {s.seen} missed): {s.activity}</li>)}</ul>
              </>
            )}
            {plan.understanding.length > 0 && (
              <>
                <h3 style={{ marginTop: 16 }}>Understanding practice</h3>
                <ul>{plan.understanding.map((u) => <li key={u.label}><strong>{u.label}</strong> ({u.right} of {u.total} right): {u.activity}</li>)}</ul>
              </>
            )}
            {plan.missedIdeas.length > 0 && (
              <>
                <h3 style={{ marginTop: 16 }}>Ideas they missed in the last retell</h3>
                <p className="small muted">Talk through these together, then ask the student to retell again.</p>
                <ul>{plan.missedIdeas.map((m, i) => <li key={i}>{m}</li>)}</ul>
              </>
            )}
            <div className="row spread" style={{ marginTop: 12 }}>
              <div><span className="muted small">Read next</span><div><strong>{plan.next.title}</strong> <span className="muted small">{genreLabel(plan.next)} · Grade {plan.next.grade}</span></div></div>
              <Link className="btn" to={`/read/${cls.id}/${studentId}?passage=${plan.next.id}`}>Start this reading</Link>
            </div>
          </div>
          <div className="grid halves">
            <div className="card">
              <h2>Speed over time</h2>
              <p className="muted small">Words correct per minute, each reading</p>
              <LineChart name="Words correct per minute" goal={sum.target} points={sessions.map((s) => ({ label: shortDate(s.date), value: fluencyOf(s).wcpm, note: passageById(s.passageId)?.title }))} />
            </div>
            <div className="card">
              <h2>Understanding over time</h2>
              <p className="muted small">Retell and questions together, each reading</p>
              <LineChart name="Understanding" unit="%" max={100} points={sessions.map((s) => ({ label: shortDate(s.date), value: Math.round(s.comprehension.pct * 100), note: passageById(s.passageId)?.title }))} />
            </div>
            <div className="card">
              <h2>What they understand</h2>
              <p className="muted small">Share of right answers, all readings</p>
              <ShareBars rows={understanding} />
            </div>
            <div className="card">
              <h2>Phonics patterns missed</h2>
              <p className="muted small">From the last 3 readings: missed words with this pattern, out of all words with it.</p>
              {profile.length === 0 && <p className="muted">No skill gaps found.</p>}
              {profile.slice(0, 6).map((p) => (
                <div key={p.skill} style={{ margin: '10px 0' }}>
                  <div className="row spread small"><strong>{p.label}</strong><span>{p.missed} of {p.seen} missed</span></div>
                  <div className="bar"><div style={{ width: `${p.rate * 100}%` }} /></div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {tab === 'words' && (
        <div className="card">
          <h2>Words missed: {words.length}</h2>
          <p className="muted small">"Got it" means they read it right the next time, or won it back in word practice.</p>
          {words.length === 0 ? <p className="muted">No missed words yet.</p> : (
            <div className="scroll-x">
              <table>
                <thead><tr><th>Word</th><th>Missed</th><th>Last missed</th><th>Phonics pattern</th><th>Now</th></tr></thead>
                <tbody>
                  {words.map((w) => (
                    <tr key={w.word}>
                      <td><strong>{w.word}</strong></td><td>{w.times} of {w.seen}</td><td>{shortDate(w.lastMissed)}</td>
                      <td className="small muted">{w.skills.slice(0, 2).map((s) => SKILLS[s].label).join(', ')}</td>
                      <td>{w.tricky ? <span className="pill tone-warn">Still tricky</span> : <span className="pill tone-good">Got it</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === 'passages' && (
        <div className="card">
          <h2>Passages finished: {records.length}</h2>
          <div className="scroll-x">
            <table>
              <thead><tr><th>Date</th><th>Passage</th><th>Words / min</th><th>Accuracy</th><th>Retell</th><th>Questions</th><th /></tr></thead>
              <tbody>
                {[...sessions].reverse().map((s) => {
                  const p = passageById(s.passageId);
                  const fl = fluencyOf(s);
                  const q = s.comprehension.questions;
                  return (
                    <tr key={s.id}>
                      <td>{shortDate(s.date)}</td>
                      <td><strong>{p?.title ?? 'Deleted passage'}</strong>{p && <div className="muted small">{genreLabel(p)} · Grade {p.grade}</div>}</td>
                      <td>{fl.wcpm}</td><td>{pct(fl.accuracy)}</td>
                      <td>{s.comprehension.ideas.filter((i) => i.found).length} of {s.comprehension.ideas.length} ideas</td>
                      <td>{q.length ? `${q.filter((x) => x.correct).length} of ${q.length} right` : '–'}</td>
                      <td>{p && <button className="btn ghost small" onClick={() => { setSel(s.id); show('reading'); }}>Open</button>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'reading' && session && f && (
        <>
          <div className="card">
            <div className="row spread">
              <h2>{passage?.title ?? 'Deleted passage'}</h2>
              <select value={session.id} onChange={(e) => setSel(e.target.value)} aria-label="Choose a reading">
                {[...sessions].reverse().map((s) => <option key={s.id} value={s.id}>{new Date(s.date).toLocaleDateString()} · {passageById(s.passageId)?.title ?? 'Deleted passage'}</option>)}
              </select>
            </div>
            <p className="muted small">{f.wcpm} words correct per minute · {pct(f.accuracy)} accuracy · {f.errors} errors in {f.wordsAttempted} words · {f.dialectTags} dialect words not counted as errors</p>
            <TeacherLegend />
            <PassageView words={f.words} mode="teacher" onWord={override} small />
            {f.insertions.length > 0 && <p className="small muted">Added words (not counted): {f.insertions.map((i) => i.text).join(', ')}</p>}
            <p className="small muted">Read for {f.seconds} seconds{f.finished ? ', finished the passage' : ''}. {f.fillers ? `${f.fillers} filler sounds (um, uh).` : ''} {session.overrides && Object.keys(session.overrides).length ? `${Object.keys(session.overrides).length} labels changed by you.` : ''}</p>
          </div>
          <div className="grid g2">
            <div className="card">
              <h2>Questions</h2>
              {session.comprehension.questions.length === 0 && <p className="muted">This passage has no questions.</p>}
              {session.comprehension.questions.map((q) => (
                <div key={q.id} className="review-row">
                  <button className={`mark ${q.correct ? 'yes' : 'no'}`} title="Click to change this mark" aria-label={`${q.correct ? 'Right' : 'Wrong'}. Change this mark`}
                    onClick={() => store.saveSession({ ...session, comprehension: flipQuestion(session.comprehension, q.id) })}>{q.correct ? '✓' : '✗'}</button>
                  <div className="small">
                    <strong>{q.prompt}</strong> <span className="muted">({KIND_LABELS[q.kind]}, {q.format === 'choice' ? 'multiple choice' : 'spoken'})</span>
                    <div>{q.format === 'choice' ? 'Picked' : 'Said'}: "{q.answer || '(no answer)'}"{q.changed && <span className="muted"> · mark changed by you</span>}</div>
                    {!q.correct && q.model && <div className="muted">Good answer: {q.model}</div>}
                  </div>
                </div>
              ))}
              <p className="small muted">Spoken answers are matched by key words, so a good answer in unusual words can be marked wrong. Click a mark to change it.</p>
            </div>
            <div className="card">
              <h2>Retell</h2>
              <p style={{ fontStyle: 'italic' }}>"{session.retell || '(nothing heard)'}"</p>
              <ul style={{ listStyle: 'none', padding: 0 }}>
                {session.comprehension.ideas.map((i) => (
                  <li key={i.id} style={{ margin: '6px 0' }}>{i.found ? '✅' : '⬜️'} {i.text}{i.main ? <span className="pill tone-good" style={{ marginLeft: 6 }}>main idea</span> : null}</li>
                ))}
              </ul>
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

      <div className="row spread small">
        <Link to={`/me/${cls.id}/${studentId}`}>See {student.nickname}'s own page</Link>
        <button className="btn ghost small" onClick={() => {
          if (window.confirm(`Remove ${student.nickname} and all ${sessions.length} of their readings from this device? This can't be undone.`)) { store.removeStudent(cls.id, studentId); nav(`/teacher/class/${cls.id}?tab=students`); }
        }}>Remove student</button>
      </div>
    </div>
  );
}
