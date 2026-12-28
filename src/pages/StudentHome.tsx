import { useState, type CSSProperties } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Avatar } from '../components/Avatar';
import { LineChart } from '../components/Charts';
import { WordCoach } from '../components/WordCoach';
import { fluencyOf, passageRecords, wordsToPractice, type MissedWord } from '../lib/analytics';
import { lookFor } from '../lib/avatar';
import { fluencyTarget } from '../lib/benchmarks';
import { shortDate } from '../lib/dates';
import { download } from '../lib/download';
import { genreLabel, nextPassageFor } from '../lib/guidance';
import { STARS_PER_WORD_WIN, WEEKLY_GOAL, badgesFor, daysThisWeek, levelFor, starsToSpend, totalStars } from '../lib/rewards';
import { gradeOf, store } from '../lib/store';
import { passageById, wordCount, type Genre } from '../data/passages';
import { useStore } from './useStore';

const SPINES: Record<Genre, string> = { fiction: '#C2B0DC', nonfiction: '#9FC3EE', biography: '#F2CF72', folktale: '#F2AFC0', poetry: '#9ED3B6' };

/** A student's own page: character, stars, next story, badges, finished stories and tricky words. */
export function StudentHome() {
  useStore();
  const { classId = '', studentId = '' } = useParams();
  const [word, setWord] = useState<MissedWord | null>(null);
  const cls = store.classById(classId);
  const me = cls?.students.find((s) => s.id === studentId);
  if (!cls || !me) return <div className="kid"><p>We could not find that student.</p><Link to="/student">Go back</Link></div>;

  const sessions = store.sessionsFor(studentId);
  const stars = totalStars(sessions, me);
  const level = levelFor(stars);
  const next = nextPassageFor(cls, me, sessions);
  const assigned = next.id === cls.assignedPassageId;
  const days = Math.min(WEEKLY_GOAL, daysThisWeek(sessions));
  const badges = badgesFor(sessions, me);
  const books = passageRecords(sessions).filter((r) => passageById(r.passageId));
  const tricky = wordsToPractice(sessions, me);
  const wins = Object.keys(me.wordWins ?? {}).length;
  const questions = sessions.flatMap((s) => s.comprehension.questions);
  const read = `/read/${cls.id}/${me.id}`;

  return (
    <div className="wrap me">
      <section className="me-top">
        <Link to={`/me/${cls.id}/${me.id}/character`} className="me-avatar" aria-label="Change my character"><Avatar look={lookFor(me)} size={190} /><span>Change</span></Link>
        <div className="me-info">
          <h1>Hi, {me.nickname}!</h1>
          <p className="me-level">Level {level.number}: <strong>{level.name}</strong></p>
          <div className="bar brand big-bar" role="progressbar" aria-valuenow={Math.round(level.pct * 100)} aria-valuemin={0} aria-valuemax={100} aria-label="Progress to the next level"><div style={{ width: `${level.pct * 100}%` }} /></div>
          <p className="small" style={{ margin: '6px 0 14px' }}>{level.next ? `${level.toNext} more stars to become a ${level.next}` : 'You reached the top level!'}</p>
          <div className="row">
            <span className="star-count">⭐ {stars} earned</span>
            <Link className="btn secondary" to={`/me/${cls.id}/${me.id}/character`}>Spend {starsToSpend(sessions, me)} stars</Link>
          </div>
        </div>
        <div className="me-week">
          <h2>This week</h2>
          <div className="week-dots">{Array.from({ length: WEEKLY_GOAL }, (_, i) => <span key={i} className={i < days ? 'on' : ''}>{i < days ? '✓' : i + 1}</span>)}</div>
          <p className="small" style={{ margin: 0 }}>{days >= WEEKLY_GOAL ? 'You did it! Weekly goal reached.' : `Read on ${WEEKLY_GOAL - days} more ${WEEKLY_GOAL - days === 1 ? 'day' : 'days'} to reach your goal.`}</p>
        </div>
      </section>

      <section className="card next-up">
        <div>
          <p className="muted small" style={{ margin: 0 }}>{assigned ? 'Your teacher picked this for you' : 'Your next story'}</p>
          <h2>{next.title}</h2>
          <p className="muted" style={{ margin: 0 }}>{genreLabel(next)} · {wordCount(next)} words</p>
        </div>
        <div className="row">
          <Link className="btn big" to={`${read}?passage=${next.id}`}>Read now</Link>
          <Link className="btn ghost" to={`/library?grade=${gradeOf(cls, me)}&reader=${cls.id}/${me.id}`}>Pick my own story</Link>
        </div>
      </section>

      <section className="card">
        <h2>Stories I finished: {books.length}</h2>
        {books.length === 0 && <p className="muted">Your shelf is waiting. Finish a story to put your first book on it.</p>}
        {books.length > 0 && (
          <div className="shelf">
            {books.map((b) => {
              const p = passageById(b.passageId)!;
              return (
                <Link key={b.passageId} to={`${read}?passage=${p.id}`} className="spine" style={{ '--c': SPINES[p.genre], '--h': `${150 + Math.min(60, wordCount(p) / 4)}px` } as CSSProperties}
                  title={`${p.title}. Read ${b.times === 1 ? 'once' : `${b.times} times`}, last on ${shortDate(b.lastDate)}. Tap to read again.`}>
                  <span>{p.title}</span><i>{b.times > 1 ? `×${b.times}` : '✓'}</i>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      <div className="grid g2">
        <section className="card">
          <h2>My tricky words</h2>
          {tricky.length === 0 && <p className="muted">{sessions.length ? 'No tricky words right now. Nice work!' : 'Words you get stuck on will show up here to practice.'}</p>}
          {tricky.length > 0 && <p className="muted small">Tap a word to practice. Say it right to win it back and get {STARS_PER_WORD_WIN} stars.</p>}
          <div className="row">{tricky.slice(0, 12).map((w) => <button key={w.word} className="word-chip" onClick={() => setWord(w)}>{w.word}</button>)}</div>
          {wins > 0 && <p style={{ marginBottom: 0 }}>💪 You won back <strong>{wins}</strong> {wins === 1 ? 'word' : 'words'}!</p>}
        </section>
        <section className="card">
          <h2>My reading speed</h2>
          {sessions.length > 0
            ? <LineChart name="Words per minute" points={sessions.slice(-10).map((s) => ({ label: shortDate(s.date), value: fluencyOf(s).wcpm, note: passageById(s.passageId)?.title }))} goal={fluencyTarget(gradeOf(cls, me), new Date())} height={220} />
            : <p className="muted">Read a story to see your first dot.</p>}
          {questions.length > 0 && <p style={{ marginBottom: 0 }}>🧠 You got <strong>{questions.filter((q) => q.correct).length}</strong> of {questions.length} story questions right.</p>}
        </section>
      </div>

      <section className="card">
        <h2>My badges: {badges.filter((b) => b.earned).length} of {badges.length}</h2>
        <div className="badges">
          {badges.map((b) => (
            <div key={b.id} className={`badge ${b.earned ? 'on' : ''}`}>
              <span className="emoji" aria-hidden="true">{b.emoji}</span>
              <strong>{b.name}</strong>
              <span className="small">{b.how}</span>
              <span className="small count">{b.earned ? 'Earned!' : `${b.have} of ${b.need}`}</span>
            </div>
          ))}
        </div>
      </section>

      <div className="row spread small">
        <Link to={`/student/${cls.code}`}>Not {me.nickname}? Switch reader</Link>
        {sessions.length > 0 && (
          <button className="btn ghost small" onClick={() => download(`readsight-${me.nickname}.json`, JSON.stringify(store.progressFile(cls.id, me.id)))}>Save my progress for my teacher</button>
        )}
      </div>

      {word && <WordCoach word={{ display: word.word, norm: word.word, skills: word.skills }} onClose={() => setWord(null)} onWin={() => store.winWord(classId, studentId, word.word)} />}
    </div>
  );
}
