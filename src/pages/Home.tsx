import { Link } from 'react-router-dom';

export function Home() {
  return (
    <div className="wrap">
      <div className="hero">
        <h1>Hear every reader. Every week.</h1>
        <p>
          Readsight listens to a child read, then checks whether they understood it.
          Teachers see who needs decoding help, who needs comprehension help, and why.
        </p>
      </div>
      <div className="grid g2" style={{ maxWidth: 720, margin: '0 auto' }}>
        <Link to="/student" className="card choice"><span className="emoji">📖</span>I'm a student</Link>
        <Link to="/teacher" className="card choice"><span className="emoji">🍎</span>I'm a teacher, tutor, or parent</Link>
      </div>
      <p style={{ textAlign: 'center', marginTop: 20 }}><Link to="/library">Browse the passage library by grade and genre →</Link></p>
      <div className="grid g4" style={{ marginTop: 28 }}>
        <div className="card"><h3>Fluency and understanding</h3><p className="muted small">Each check pairs a 1-minute read with a spoken retell, so kids who read fast but miss the meaning are not marked "on track".</p></div>
        <div className="card"><h3>Finds the why</h3><p className="muted small">Mistakes are grouped by phonics skill, like vowel teams or silent letters, so practice targets the real gap.</p></div>
        <div className="card"><h3>Fair to every voice</h3><p className="muted small">Dialect pronunciations, like "dis" for "this", are not counted as reading errors. Teachers can see and change every call.</p></div>
        <div className="card"><h3>Private by design</h3><p className="muted small">Speech recognition runs in the browser. No audio leaves the device, and students are saved by nickname only.</p></div>
      </div>
    </div>
  );
}
