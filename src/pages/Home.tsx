import { Link } from 'react-router-dom';
import { GenreHero } from '../landing/GenreHero';
import { SLIDES } from '../landing/slides';
import { PASSAGES } from '../data/passages';
import { Avatar } from '../components/Avatar';
import type { AvatarLook } from '../lib/avatar';
import '../landing/landing.css';

const GRADE_COLORS = ['#F2CF72', '#9ED3B6', '#C2B0DC', '#F2AFC0', '#9FC3EE'];

const STEPS = [
  { title: 'Read out loud', color: '#C2B0DC', text: 'Pick a passage at your grade and read for one minute. Readsight listens and lights up each word as you read it right.',
    icon: <g fill="#fff"><rect x="24" y="6" width="16" height="30" rx="8" /><path d="M14 30a18 18 0 0 0 36 0" stroke="#fff" strokeWidth="6" fill="none" strokeLinecap="round" /><rect x="29" y="46" width="6" height="12" rx="3" /></g> },
  { title: 'See where you got stuck', color: '#F2AFC0', text: 'Skipped or mixed-up words are marked. Tap one to hear it, broken into chunks like win·dow, then try it again.',
    icon: <g fill="#fff"><rect x="4" y="20" width="24" height="24" rx="7" /><rect x="36" y="20" width="24" height="24" rx="7" opacity=".7" /></g> },
  { title: 'Watch your speed grow', color: '#F2CF72', text: 'Every reading counts words correct per minute and compares it to the goal for your grade, so kids can see themselves get faster.',
    icon: <g><path d="M6 52 22 34l10 9 24-27" stroke="#fff" strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round" /><path d="M44 14h12v12" stroke="#fff" strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round" /></g> },
  { title: 'Tell it back', color: '#9ED3B6', text: '“What was it about?” Kids retell the story and answer questions, and find out right away if they got it.',
    icon: <path d="M10 8h44a6 6 0 0 1 6 6v26a6 6 0 0 1-6 6H30L16 58l3-12h-9a6 6 0 0 1-6-6V14a6 6 0 0 1 6-6Z" fill="#fff" /> },
];

const GROUPS = [
  { title: 'On track', text: 'Reads smoothly and can tell you what it meant. Time for a harder passage.', color: '#9ED3B6', ink: '#2F7D55', icon: <path d="M5 12.5 10 17.5 19 7" /> },
  { title: 'Reads fast, misses meaning', text: 'The “word caller” a speed test calls fine. Gets retell practice instead.', color: '#F2CF72', ink: '#A86E0C', icon: <path d="M12 4v9M12 18v1" /> },
  { title: 'Understands, decoding is slow', text: 'Gets the story but stumbles on words. Practice targets their exact phonics gaps.', color: '#C2B0DC', ink: '#6E4FB8', icon: <path d="M4 12h4l3-6 3 12 3-6h3" /> },
  { title: 'Needs a check-in', text: 'Struggling on both. A grown-up listens one-on-one this week.', color: '#F2AFC0', ink: '#B8436A', icon: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" /> },
];

const CREW: AvatarLook[] = [
  { animal: 'fox', color: '#F29B5C', hat: 'headphones', extra: 'none', scene: 'plain' },
  { animal: 'owl', color: '#6FA8E6', hat: 'wizard', extra: 'none', scene: 'space' },
  { animal: 'bunny', color: '#EC8FA8', hat: 'bow', extra: 'none', scene: 'clouds' },
  { animal: 'dragon', color: '#6CBF93', hat: 'none', extra: 'scarf', scene: 'meadow' },
  { animal: 'bear', color: '#B98A63', hat: 'none', extra: 'shades', scene: 'ocean' },
  { animal: 'unicorn', color: '#F6E3EC', hat: 'none', extra: 'none', scene: 'rainbow' },
];

const REWARDS = [
  { title: 'Make a character', text: 'Kids pick an animal, a color and a place, then spend stars on hats, capes and more.', color: '#F2CF72' },
  { title: 'Earn stars for trying', text: 'Most stars come from finishing, retelling and practicing, so every reader can earn them.', color: '#9ED3B6' },
  { title: 'Win back tricky words', text: 'Missed words wait on the student page. Say one right and it is won back.', color: '#F2AFC0' },
];

function Tick({ color = '#9ED3B6' }: { color?: string }) {
  return <svg viewBox="0 0 22 22" aria-hidden="true"><circle cx="11" cy="11" r="11" fill={color} /><path d="M6.5 11.5 9.5 14.5 15.5 8" stroke="#21182c" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

export function Home() {
  const perGrade = [1, 2, 3, 4, 5].map((g) => PASSAGES.filter((p) => p.grade === g).length);
  return (
    <>
      <GenreHero />
      <main className="lp">
        <section className="lp-sec" aria-labelledby="how">
          <span className="lp-eyebrow">How it works</span>
          <h2 id="how">It listens like a tutor,<br />every time a kid reads.</h2>
          <p className="lp-lede">Kids read out loud for one minute. Readsight follows along word by word, points out where they got stuck, helps right then, and keeps track of how fast they're reading. Then it checks they understood.</p>
          <div className="lp-steps">
            {STEPS.map((st, k) => (
              <div className="lp-step" key={st.title} style={{ background: st.color }}>
                <span className="num">{k + 1}</span>
                <svg className="ico" viewBox="0 0 64 64" aria-hidden="true">{st.icon}</svg>
                <h3>{st.title}</h3>
                <p>{st.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="lp-sec" style={{ paddingTop: 0 }} aria-labelledby="crew">
          <span className="lp-eyebrow">For kids</span>
          <h2 id="crew">A reader of their own,<br />and a reason to come back.</h2>
          <div className="lp-crew">{CREW.map((look) => <Avatar key={look.animal} look={look} size={150} />)}</div>
          <div className="lp-groups lp-three">
            {REWARDS.map((r) => <div className="lp-group" key={r.title} style={{ background: r.color }}><h3>{r.title}</h3><p>{r.text}</p></div>)}
          </div>
        </section>

        <section className="lp-sec" style={{ paddingTop: 0 }} aria-labelledby="groups">
          <span className="lp-eyebrow">For teachers, tutors and parents</span>
          <h2 id="groups">Every reader lands in<br />one of four groups.</h2>
          <p className="lp-lede">Speed and understanding together tell you what kind of help each child needs, and the dashboard turns that into a plan for the week. It also tracks every student's progress, missed words, finished passages and the class average.</p>
          <div className="lp-groups">
            {GROUPS.map((g) => (
              <div className="lp-group" key={g.title}>
                <div className="dot" style={{ background: g.color }}>
                  <svg viewBox="0 0 24 24" aria-hidden="true" stroke={g.ink} strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round">{g.icon}</svg>
                </div>
                <h3>{g.title}</h3>
                <p>{g.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="lp-dark" aria-labelledby="fair">
          <div className="lp-sec">
            <div>
              <span className="lp-eyebrow">Fair to every voice</span>
              <h2 id="fair">The way you talk<br />is not a mistake.</h2>
              <p>Speech tools often score kids wrong for how their family speaks. Readsight knows common dialect patterns and doesn't count them as reading errors. Grown-ups can see and change every call.</p>
              <ul className="lp-ticks">
                <li><Tick />Speech recognition runs inside the browser. Recordings never leave the device.</li>
                <li><Tick />Students sign in with a nickname. No emails, no accounts for kids.</li>
                <li><Tick />Free, and works on an ordinary school laptop.</li>
              </ul>
            </div>
            <div className="lp-compare">
              <div className="lp-row"><span className="said">“<em>dis</em> book”</span><span className="verdict">Counted correct</span><span className="why">for “this book”: a dialect sound, not a decoding error</span></div>
              <div className="lp-row"><span className="said">“she <em>walk</em> home”</span><span className="verdict">Counted correct</span><span className="why">for “she walked home”: a dropped ending common in many dialects</span></div>
              <div className="lp-row"><span className="said">“the <em>horse</em> ran”</span><span className="verdict" style={{ background: '#F2CF72', color: '#4a3205' }}>Practice word</span><span className="why">for “the house ran”: a real misread, added to “ou” sound practice</span></div>
            </div>
          </div>
        </section>

        <section className="lp-sec" aria-labelledby="lib">
          <span className="lp-eyebrow">The passage library</span>
          <h2 id="lib">{PASSAGES.length} passages for grades 1 to 5.</h2>
          <p className="lp-lede">Stories, facts, heroes, fables and poems. Browse by grade or genre, listen to any passage, and assign it in one tap. Or use your own: paste the text, or snap a photo of a book page.</p>
          <div className="lp-grades">
            {perGrade.map((n, k) => (
              <Link key={k} to={`/library?grade=${k + 1}`} className="lp-grade" style={{ background: GRADE_COLORS[k] }}>
                <span>Grade</span><b>{k + 1}</b><span>{n} passages</span>
              </Link>
            ))}
          </div>
          <div className="lp-genres">
            {SLIDES.map((s) => (
              <Link key={s.key} to={`/library?genre=${s.key}`} className="lp-genre"><i style={{ background: s.accent }} />{s.tab}</Link>
            ))}
            <Link to="/library/new" className="lp-genre lp-own">+ Add your own text</Link>
          </div>
        </section>

        <section className="lp-final" aria-labelledby="go">
          <div className="lp-sec">
            <h2 id="go">Ready to hear them read?</h2>
            <p className="lp-lede" style={{ margin: '0 auto' }}>Try the demo class to see a full dashboard, or start a reading right now.</p>
            <div className="lp-btns">
              <Link to="/student" className="lp-btn">Start reading</Link>
              <Link to="/teacher" className="lp-btn alt">Open the teacher dashboard</Link>
            </div>
          </div>
          <footer className="lp-foot">
            <span>Readsight · a free reading check for grades 1 to 5</span>
            <Link to="/library">Library</Link>
            <Link to="/teacher">Teachers and tutors</Link>
            <Link to="/lab">Validation lab</Link>
          </footer>
        </section>
      </main>
    </>
  );
}
