import { useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Avatar } from '../components/Avatar';
import { LineChart, ShareBars } from '../components/Charts';
import { Sparkline } from '../components/Sparkline';
import { classByWeek, classStats, classTroubleWords, missedWords, passageRecords, skillGroups, summarize, understandingProfile, type StudentSummary } from '../lib/analytics';
import { lookFor } from '../lib/avatar';
import { shortDate } from '../lib/dates';
import { download, toCsv } from '../lib/download';
import { GROUPS, type Group } from '../lib/triage';
import { inviteFor, store, type ClassRoom } from '../lib/store';
import { UNDERSTANDING_ACTIVITIES, genreLabel, weakUnderstanding, weeklyPlan } from '../lib/guidance';
import { SKILLS } from '../lib/phonics';
import { allPassages, passageById } from '../data/passages';
import { useStore } from './useStore';

const PLAN_ICONS = { 'one-on-one': '👂', 'small-group': '👥', 'whole-class': '🧑‍🏫', 'move-up': '🚀', due: '📅', 'not-started': '🆕' } as const;
const TABS = [['overview', 'Overview'], ['students', 'Students'], ['words', 'Words missed'], ['understanding', 'Understanding'], ['passages', 'Passages']] as const;
type Tab = (typeof TABS)[number][0];

export const pct = (v?: number) => (v === undefined ? '–' : `${Math.round(v * 100)}%`);

export function ClassDashboard() {
  useStore();
  const { classId = '' } = useParams();
  const [params, setParams] = useSearchParams();
  const cls = store.classById(classId);
  if (!cls) return <div className="wrap">Class not found. <Link to="/teacher">Back</Link></div>;
  const tab = (TABS.find(([t]) => t === params.get('tab'))?.[0] ?? 'overview') as Tab;
  const sums = summarize(cls, store.sessions(cls.id));
  const stats = classStats(sums);

  return (
    <div className="wrap grid">
      <div className="row spread">
        <div style={{ flex: '1 1 380px' }}>
          <Link to="/teacher" className="small">← All classes</Link>
          <h1>{cls.name}</h1>
          <p className="muted">{cls.home ? 'Readers without a class code' : `Grade ${cls.grade}`} · {stats.checked} of {cls.students.length} students checked{!cls.home && sums[0] ? ` · Fluency goal right now: ${sums[0].target}+ words correct per minute` : ''}</p>
        </div>
        <Invite cls={cls} />
      </div>

      <nav className="tabs" aria-label="Class pages">
        {TABS.map(([t, label]) => <button key={t} className={`filter ${t === tab ? 'on' : ''}`} aria-current={t === tab ? 'page' : undefined} onClick={() => setParams(t === 'overview' ? {} : { tab: t }, { replace: true })}>{label}</button>)}
      </nav>

      {tab === 'overview' && <Overview cls={cls} sums={sums} />}
      {tab === 'students' && <Students cls={cls} sums={sums} />}
      {tab === 'words' && <Words cls={cls} sums={sums} />}
      {tab === 'understanding' && <Understanding cls={cls} sums={sums} />}
      {tab === 'passages' && <Passages cls={cls} sums={sums} />}
    </div>
  );
}

function Invite({ cls }: { cls: ClassRoom }) {
  const [copied, setCopied] = useState(false);
  const page = `#/student/${cls.code}`;
  const link = `${location.origin}${location.pathname}${page}?class=${inviteFor(cls)}`;
  return (
    <div className="card" style={{ textAlign: 'center' }}>
      <div className="muted small">Students join with code</div>
      <div className="stat" style={{ letterSpacing: '.2em' }}>{cls.code}</div>
      <div className="row small" style={{ justifyContent: 'center' }}>
        <a href={page}>Open the student page</a>
        <button className="link" onClick={() => navigator.clipboard?.writeText(link).then(() => setCopied(true), () => window.prompt('Copy this link', link))}>{copied ? 'Copied!' : 'Copy link for other devices'}</button>
      </div>
    </div>
  );
}

/* ---------------- Overview ---------------- */

type TabProps = { cls: ClassRoom; sums: StudentSummary[] };

function Overview({ cls, sums }: TabProps) {
  const stats = classStats(sums);
  const weeks = classByWeek(sums);
  const plan = weeklyPlan(sums, cls, skillGroups(sums), classTroubleWords(sums));
  const byGroup = (g: Group) => sums.filter((s) => s.group === g);
  return (
    <>
      <div className="grid stats">
        <Stat label="Class average speed" value={stats.wcpm === undefined ? '–' : Math.round(stats.wcpm)} note="words correct per minute" />
        <Stat label="Class average accuracy" value={pct(stats.accuracy)} note="goal 95% or more" />
        <Stat label="Class average understanding" value={pct(stats.understanding)} note="retell and questions together" />
        <Stat label="At their speed goal" value={`${stats.atGoal} of ${stats.checked}`} note="students checked" />
        <Stat label="Readings so far" value={stats.readings} note={`${stats.wordsRead.toLocaleString()} words read aloud`} />
      </div>
      <p className="muted small" style={{ margin: '-4px 0 0' }}>Speed, accuracy and understanding average each student's latest reading.</p>

      <div className="card">
        <h2>This week's plan</h2>
        <p className="muted small">What to do next, built from this class's readings.</p>
        {plan.length === 0 && <p className="muted">Nothing to plan yet. Start a reading check for a student.</p>}
        {plan.map((item, i) => (
          <div key={i} className="plan-item">
            <span className="plan-icon">{PLAN_ICONS[item.kind]}</span>
            <div><strong>{item.title}</strong><div className="small muted">{item.detail}</div></div>
          </div>
        ))}
      </div>

      {weeks.length > 0 && (
        <div className="grid halves">
          <div className="card">
            <h2>Class speed by week</h2>
            <p className="muted small">Average words correct per minute</p>
            <LineChart name="Class average words correct per minute" goal={cls.home ? undefined : sums[0]?.target}
              points={weeks.map((w) => ({ label: shortDate(w.week), value: Math.round(w.wcpm), note: `${w.students} ${w.students === 1 ? 'student' : 'students'}` }))} />
          </div>
          <div className="card">
            <h2>Class understanding by week</h2>
            <p className="muted small">Average of retell and question scores</p>
            <LineChart name="Class average understanding" unit="%" max={100}
              points={weeks.map((w) => ({ label: shortDate(w.week), value: Math.round(w.understanding * 100), note: `${w.students} ${w.students === 1 ? 'student' : 'students'}` }))} />
          </div>
        </div>
      )}

      <div className="card">
        <h2>Reader groups</h2>
        <p className="muted small">Fluency is measured against Hasbrouck and Tindal grade norms. Understanding comes from each student's retell and the passage's questions.</p>
        <div className="quad">
          <div />
          <div className="axis">Understands the story</div>
          <div className="axis">Misses the meaning</div>
          <div className="axis">Reads fluently</div>
          <Quad cls={cls} g="on-track" list={byGroup('on-track')} />
          <Quad cls={cls} g="word-caller" list={byGroup('word-caller')} />
          <div className="axis">Reads slowly or with errors</div>
          <Quad cls={cls} g="needs-decoding" list={byGroup('needs-decoding')} />
          <Quad cls={cls} g="check-in" list={byGroup('check-in')} />
        </div>
      </div>
    </>
  );
}

function Stat({ label, value, note }: { label: string; value: string | number; note: string }) {
  return <div className="card"><div className="muted small">{label}</div><div className="stat">{value}</div><div className="small muted">{note}</div></div>;
}

function Quad({ cls, g, list }: { cls: ClassRoom; g: Group; list: StudentSummary[] }) {
  return (
    <div className={`cell ${GROUPS[g].tone}`}>
      <h3>{GROUPS[g].label} · {list.length}</h3>
      <div className="small muted">{GROUPS[g].action}</div>
      <div className="chips">
        {list.map((s) => <Link key={s.student.id} className="chip" to={`/teacher/class/${cls.id}/student/${s.student.id}`}>{s.student.nickname}</Link>)}
      </div>
    </div>
  );
}

/* ---------------- Students ---------------- */

function Students({ cls, sums }: TabProps) {
  const nav = useNavigate();
  const [adding, setAdding] = useState('');
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const file = useRef<HTMLInputElement>(null);
  const stats = classStats(sums);
  const stories = (s: StudentSummary) => new Set(s.sessions.map((x) => x.passageId)).size;

  async function importFiles(files: FileList | null) {
    if (!files?.length) return;
    let readings = 0;
    try {
      for (const f of files) readings += store.importProgress(cls.id, JSON.parse(await f.text())).readings;
      setNote({ ok: true, text: readings ? `Added ${readings} new ${readings === 1 ? 'reading' : 'readings'}.` : 'Everything in that file was already here.' });
    } catch {
      setNote({ ok: false, text: 'That file could not be read. Pick the .json file saved from a student page.' });
    }
  }

  function exportCsv() {
    const rows = sums.flatMap((s) => s.sessions.map((x) => {
      const p = passageById(x.passageId);
      const words = missedWords([x], []).map((w) => w.word).join(' ');
      const q = x.comprehension.questions;
      return [s.student.nickname, x.date.slice(0, 10), p?.title ?? 'Deleted passage', p?.grade, x.fluency.wcpm, Math.round(x.fluency.accuracy * 100), Math.round(x.comprehension.retellPct * 100), q.filter((k) => k.correct).length, q.length, x.comprehension.level, words];
    }));
    download(`${cls.name}.csv`, toCsv([['Student', 'Date', 'Passage', 'Passage grade', 'Words correct per minute', 'Accuracy %', 'Retell %', 'Questions right', 'Questions', 'Understanding (0-4)', 'Words missed'], ...rows]), 'text/csv');
  }

  return (
    <div className="card">
      <h2>All students</h2>
      <div className="scroll-x">
        <table>
          <thead><tr><th>Student</th><th>Words / min</th><th>Accuracy</th><th>Understanding</th><th>Stories</th><th>Group</th><th>Speed trend</th><th /></tr></thead>
          <tbody>
            {sums.map((s) => (
              <tr key={s.student.id}>
                <td><Link className="who" to={`/teacher/class/${cls.id}/student/${s.student.id}`}><Avatar look={lookFor(s.student)} size={36} /><strong>{s.student.nickname}</strong></Link></td>
                <td>{s.wcpm ?? '–'} {s.wcpm !== undefined && <span className="muted small">(goal {s.target})</span>}</td>
                <td>{pct(s.accuracy)}</td>
                <td>{pct(s.latest?.comprehension.pct)}</td>
                <td>{stories(s)}</td>
                <td>{s.group ? <span className={`pill tone-${GROUPS[s.group].tone}`}>{GROUPS[s.group].label}</span> : <span className="muted">Not checked</span>}</td>
                <td><Sparkline values={s.trend} target={s.target} /></td>
                <td><button className="btn ghost small" onClick={() => nav(`/read/${cls.id}/${s.student.id}`)}>Start check</button></td>
              </tr>
            ))}
          </tbody>
          {stats.checked > 0 && (
            <tfoot><tr>
              <td><strong>Class average</strong></td><td><strong>{Math.round(stats.wcpm!)}</strong></td><td><strong>{pct(stats.accuracy)}</strong></td><td><strong>{pct(stats.understanding)}</strong></td>
              <td><strong>{(sums.reduce((n, s) => n + stories(s), 0) / sums.length).toFixed(1)}</strong></td><td colSpan={3} />
            </tr></tfoot>
          )}
        </table>
      </div>
      <form className="row" style={{ marginTop: 16 }} onSubmit={(e) => { e.preventDefault(); store.addStudents(cls.id, adding.split(/[\n,]+/)); setAdding(''); }}>
        <input value={adding} onChange={(e) => setAdding(e.target.value)} placeholder="Add students: Nickname, Nickname" aria-label="Add students" style={{ flex: '1 1 220px' }} />
        <button className="btn secondary">Add</button>
      </form>
      <hr style={{ border: 0, borderTop: '1px solid var(--line)', margin: '18px 0' }} />
      <div className="row spread">
        <p className="muted small" style={{ margin: 0, flex: '1 1 280px' }}>Reading on more than one device? Each student page can save a progress file. Import it here to add those readings.</p>
        <div className="row">
          <button className="btn ghost" onClick={() => file.current?.click()}>Import progress</button>
          <button className="btn ghost" onClick={exportCsv}>Download spreadsheet</button>
          <button className="btn ghost" onClick={() => download(`${cls.name}.json`, JSON.stringify(store.progressFile(cls.id)))}>Back up class</button>
          <input ref={file} type="file" accept=".json,application/json" multiple hidden onChange={(e) => { void importFiles(e.target.files).then(() => { if (file.current) file.current.value = ''; }); }} />
        </div>
      </div>
      {note && <p className={note.ok ? 'notice' : 'err'} role="status">{note.text}</p>}
    </div>
  );
}

/* ---------------- Words missed ---------------- */

function Words({ cls, sums }: TabProps) {
  const [who, setWho] = useState('');
  const [all, setAll] = useState(false);
  const picked = who ? sums.filter((s) => s.student.id === who) : sums;
  const words = missedWords(picked.flatMap((s) => s.sessions), picked.map((s) => s.student));
  const shown = all ? words : words.slice(0, 25);
  const names = new Map(cls.students.map((s) => [s.id, s.nickname]));
  const groups = skillGroups(sums);
  return (
    <>
      <div className="card">
        <div className="row spread">
          <div>
            <h2 style={{ marginBottom: 4 }}>Words missed</h2>
            <p className="muted small" style={{ margin: 0 }}>Every word read wrong or skipped, across all readings. "Got it" means the student read or said it right the last time.</p>
          </div>
          <select value={who} onChange={(e) => { setWho(e.target.value); setAll(false); }} aria-label="Show words for">
            <option value="">Whole class</option>
            {cls.students.map((s) => <option key={s.id} value={s.id}>{s.nickname}</option>)}
          </select>
        </div>
        {words.length === 0 ? <p className="muted">No missed words yet.</p> : (
          <div className="scroll-x">
            <table>
              <thead><tr><th>Word</th><th>Missed</th><th>{who ? 'Last missed' : 'Students'}</th><th>Phonics pattern</th><th>Now</th></tr></thead>
              <tbody>
                {shown.map((w) => (
                  <tr key={w.word}>
                    <td><strong>{w.word}</strong></td>
                    <td style={{ whiteSpace: 'nowrap' }}>{w.times} of {w.seen}</td>
                    <td className="small">{who ? shortDate(w.lastMissed) : w.studentIds.map((id) => names.get(id)).join(', ')}</td>
                    <td className="small muted">{w.skills.slice(0, 2).map((s) => SKILLS[s].label).join(', ')}</td>
                    <td>{w.tricky ? <span className="pill tone-warn">Still tricky</span> : <span className="pill tone-good">Got it</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {words.length > shown.length && <button className="btn ghost" style={{ marginTop: 12 }} onClick={() => setAll(true)}>Show all {words.length} words</button>}
      </div>
      <div className="card">
        <h2>Teach these patterns together</h2>
        <p className="muted small">Students who keep missing words with the same phonics pattern.</p>
        {groups.length === 0 && <p className="muted">No shared skill gaps yet.</p>}
        {groups.map((g) => (
          <div key={g.skill} style={{ padding: '10px 0', borderBottom: '1px solid var(--line)' }}>
            <div className="row spread"><strong>{g.label}</strong><span className="pill tone-warn">{g.students.length} students</span></div>
            <div className="muted small">{g.students.map((s) => s.nickname).join(', ')}</div>
            <div className="small" style={{ marginTop: 4 }}>{g.tip}</div>
          </div>
        ))}
      </div>
    </>
  );
}

/* ---------------- Understanding ---------------- */

function Understanding({ cls, sums }: TabProps) {
  const profile = understandingProfile(sums.flatMap((s) => s.sessions));
  const weak = weakUnderstanding(profile);
  const kinds = profile.map((p) => p.kind);
  if (profile.length === 0) return <div className="card muted">No readings yet. Scores show up here after the first one.</div>;
  return (
    <>
      <div className="grid g2">
        <div className="card">
          <h2>What the class understands</h2>
          <p className="muted small">Share of right answers, across all readings.</p>
          <ShareBars rows={profile} />
        </div>
        <div className="card">
          <h2>What to try</h2>
          {weak.length === 0 && <p className="muted">Nothing is under 60%. Keep asking "why" and "how do you know?" after each story.</p>}
          {weak.slice(0, 3).map((w) => <p key={w.kind}><strong>{w.label} ({pct(w.pct)})</strong><br /><span className="small">{UNDERSTANDING_ACTIVITIES[w.kind]}</span></p>)}
        </div>
      </div>
      <div className="card">
        <h2>By student</h2>
        <p className="muted small">Under 60% is marked with a dot.</p>
        <div className="scroll-x">
          <table>
            <thead><tr><th>Student</th>{profile.map((p) => <th key={p.kind}>{p.label}</th>)}</tr></thead>
            <tbody>
              {sums.map((s) => {
                const mine = understandingProfile(s.sessions);
                return (
                  <tr key={s.student.id}>
                    <td><Link className="who" to={`/teacher/class/${cls.id}/student/${s.student.id}`}><Avatar look={lookFor(s.student)} size={36} /><strong>{s.student.nickname}</strong></Link></td>
                    {kinds.map((k) => { const m = mine.find((x) => x.kind === k); return <td key={k}>{m ? <>{pct(m.pct)} {m.pct < 0.6 && <span className="flag" title="Under 60%" aria-label="under 60%" />}</> : '–'}</td>; })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

/* ---------------- Passages ---------------- */

function Passages({ cls, sums }: TabProps) {
  const assigned = cls.assignedPassageId ? passageById(cls.assignedPassageId) : undefined;
  const records = passageRecords(sums.flatMap((s) => s.sessions));
  const names = new Map(cls.students.map((s) => [s.id, s.nickname]));
  const done = assigned ? sums.filter((s) => s.sessions.some((x) => x.passageId === assigned.id)) : [];
  const waiting = sums.filter((s) => !done.includes(s));
  return (
    <>
      <div className="card">
        <div className="row spread">
          <div>
            <h2 style={{ marginBottom: 4 }}>Next passage</h2>
            <p className="muted small" style={{ margin: 0 }}>{assigned ? `Everyone reads "${assigned.title}" next.` : 'Readsight picks a passage for each student from their last reading and favorite kind of story.'}</p>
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
        {assigned && (
          <div style={{ marginTop: 16 }}>
            <strong>{done.length} of {sums.length} finished it</strong>
            <div className="bar brand" style={{ margin: '8px 0' }}><div style={{ width: `${sums.length ? (done.length / sums.length) * 100 : 0}%` }} /></div>
            <p className="small muted" style={{ margin: 0 }}>{waiting.length ? `Still to read: ${waiting.map((s) => s.student.nickname).join(', ')}` : 'Everyone is done. Time to pick a new one.'}</p>
          </div>
        )}
      </div>
      <div className="card">
        <h2>Passages finished</h2>
        {records.length === 0 && <p className="muted">No passages read yet.</p>}
        {records.length > 0 && (
          <div className="scroll-x">
            <table>
              <thead><tr><th>Passage</th><th>Read by</th><th>Avg accuracy</th><th>Avg understanding</th><th>Last read</th></tr></thead>
              <tbody>
                {records.map((r) => {
                  const p = passageById(r.passageId);
                  return (
                    <tr key={r.passageId}>
                      <td>{p ? <Link to={`/library/${p.id}`}><strong>{p.title}</strong></Link> : 'Deleted passage'}{p && <div className="muted small">{genreLabel(p)} · Grade {p.grade}</div>}</td>
                      <td className="small"><strong>{r.studentIds.length} of {sums.length}</strong><br />{r.studentIds.map((id) => names.get(id)).join(', ')}</td>
                      <td>{pct(r.accuracy)}</td><td>{pct(r.understanding)}</td><td>{shortDate(r.lastDate)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
