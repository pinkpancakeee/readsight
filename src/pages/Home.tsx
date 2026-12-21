import { Link } from 'react-router-dom';
import { GenreHero } from '../landing/GenreHero';
import { SLIDES } from '../landing/slides';
import { PASSAGES } from '../data/passages';
import '../landing/landing.css';

const GRADE_COLORS = ['#F2CF72', '#9ED3B6', '#C2B0DC', '#F2AFC0', '#9FC3EE'];

const GROUPS = [
  { title: 'On track', text: 'Reads smoothly and can tell you what it meant. Time for a harder passage.', color: '#9ED3B6', ink: '#2F7D55', icon: <path d="M5 12.5 10 17.5 19 7" /> },
  { title: 'Reads fast, misses meaning', text: 'The “word caller” a speed test calls fine. Gets retell practice instead.', color: '#F2CF72', ink: '#A86E0C', icon: <path d="M12 4v9M12 18v1" /> },
  { title: 'Understands, decoding is slow', text: 'Gets the story but stumbles on words. Practice targets their exact phonics gaps.', color: '#C2B0DC', ink: '#6E4FB8', icon: <path d="M4 12h4l3-6 3 12 3-6h3" /> },
  { title: 'Needs a check-in', text: 'Struggling on both. A grown-up listens one-on-one this week.', color: '#F2AFC0', ink: '#B8436A', icon: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" /> },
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
          <h2 id="how">One minute of reading.<br />A whole lot of answers.</h2>
          <p className="lp-lede">Kids read out loud to the computer, then tell the story back in their own words. Readsight hears both, so a fast reader who missed the point doesn't slip through.</p>
          <div className="lp-steps">
            <div className="lp-step" style={{ background: '#C2B0DC' }}>
              <span className="num">1</span>
              <svg className="ico" viewBox="0 0 64 64" aria-hidden="true"><path d="M6 14c10-4 18-2 26 4v36c-8-6-16-8-26-4Z" fill="#fff" /><path d="M58 14c-10-4-18-2-26 4v36c8-6 16-8 26-4Z" fill="#fff" opacity=".75" /></svg>
              <h3>Read out loud</h3>
              <p>Pick a passage at your grade. Read for one minute. Tap any tricky word to hear it sounded out in chunks.</p>
            </div>
            <div className="lp-step" style={{ background: '#F2CF72' }}>
              <span className="num">2</span>
              <svg className="ico" viewBox="0 0 64 64" aria-hidden="true"><path d="M10 8h44a6 6 0 0 1 6 6v26a6 6 0 0 1-6 6H30L16 58l3-12h-9a6 6 0 0 1-6-6V14a6 6 0 0 1 6-6Z" fill="#fff" /></svg>
              <h3>Tell it back</h3>
              <p>“What was it about?” Kids retell the story out loud and answer two quick questions. That's the understanding check.</p>
            </div>
            <div className="lp-step" style={{ background: '#9ED3B6' }}>
              <span className="num">3</span>
              <svg className="ico" viewBox="0 0 64 64" aria-hidden="true"><path d="M8 50 24 32l10 10 22-26" stroke="#fff" strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round" /><path d="M44 14h12v12" stroke="#fff" strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
              <h3>Get a next step</h3>
              <p>Stars, up to three goals, and the right next passage, harder or easier, so practice keeps going all week.</p>
            </div>
          </div>
        </section>

        <section className="lp-sec" style={{ paddingTop: 0 }} aria-labelledby="groups">
          <span className="lp-eyebrow">For teachers, tutors and parents</span>
          <h2 id="groups">Every reader lands in<br />one of four groups.</h2>
          <p className="lp-lede">Speed and understanding together tell you what kind of help each child needs, and the dashboard turns that into a plan for the week.</p>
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
          <p className="lp-lede">Stories, facts, heroes, fables and poems. Browse by grade or genre, listen to any passage, and assign it to a class in one tap.</p>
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
