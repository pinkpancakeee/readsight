import { Link, useParams } from 'react-router-dom';
import { Avatar } from '../components/Avatar';
import { fluencyOf, passageRecords, summarize, understandingProfile } from '../lib/analytics';
import { lookFor } from '../lib/avatar';
import { shortDate } from '../lib/dates';
import { adultPlan } from '../lib/guidance';
import { badgesFor, totalStars } from '../lib/rewards';
import { store } from '../lib/store';
import { passageById } from '../data/passages';
import { useStore } from './useStore';

/** A one-page note for families, in plain words with no scores to decode. Made to print. */
export function FamilyReport() {
  useStore();
  const { classId = '', studentId = '' } = useParams();
  const cls = store.classById(classId);
  const sum = cls && summarize(cls, store.sessions(cls.id)).find((s) => s.student.id === studentId);
  const plan = cls && sum ? adultPlan(sum, cls) : undefined;
  if (!cls || !sum?.latest || !plan) return <div className="wrap">No readings to report yet. <Link to="/teacher">Back</Link></div>;

  const { student, sessions } = sum;
  const name = student.nickname;
  const first = fluencyOf(sessions[0]).wcpm;
  const gain = sum.wcpm! - first;
  const best = [...understandingProfile(sessions)].sort((a, b) => b.pct - a.pct)[0];
  const stories = passageRecords(sessions).map((r) => passageById(r.passageId)?.title).filter(Boolean);
  const badges = badgesFor(sessions, student).filter((b) => b.earned);

  return (
    <div className="wrap report">
      <div className="row spread no-print">
        <Link to={`/teacher/class/${cls.id}/student/${studentId}`} className="small">← {name}</Link>
        <button className="btn" onClick={() => window.print()}>Print or save as PDF</button>
      </div>
      <article className="card">
        <header className="row">
          <Avatar look={lookFor(student)} size={96} />
          <div><h1 style={{ marginBottom: 0 }}>{name}'s reading</h1><p className="muted" style={{ margin: 0 }}>{cls.name} · {shortDate(sessions[0].date)} to {shortDate(sum.latest.date)}</p></div>
        </header>
        <h2>What's going well</h2>
        <ul>
          <li>{name} has finished {stories.length} {stories.length === 1 ? 'story' : 'stories'} out loud and earned {totalStars(sessions, student)} stars{badges.length ? ` and ${badges.length} ${badges.length === 1 ? 'badge' : 'badges'}` : ''}.</li>
          {gain > 0 && <li>{name} now reads {sum.wcpm} words a minute, up from {first}.</li>}
          {best && best.pct >= 0.6 && <li>A strength: {best.label.toLowerCase()}.</li>}
        </ul>
        <h2>Try this at home</h2>
        <ul>
          {plan.words.length > 0 && <li>Practice these words together: <strong>{plan.words.slice(0, 6).join(', ')}</strong>. Say it, clap the parts, then use it in a sentence.</li>}
          {plan.skills[0] && <li>{plan.skills[0].activity}</li>}
          {plan.understanding[0] && <li>{plan.understanding[0].activity}</li>}
          <li>Read together for 10 minutes. Take turns, a page each. Then ask, "What was that mostly about?"</li>
        </ul>
        <h2>Stories {name} can tell you about</h2>
        <p>{stories.slice(0, 8).join(', ')}{stories.length > 8 ? `, and ${stories.length - 8} more` : ''}.</p>
        <p className="muted small">The goal for this grade and time of year is about {sum.target} words a minute. Readsight is a practice tool, not a formal test. Ask {name}'s teacher if you have questions.</p>
      </article>
    </div>
  );
}
