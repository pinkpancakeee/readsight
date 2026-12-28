import { useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { GENRES, passageById, isCustom, type Genre, type Passage } from '../data/passages';
import { buildKeyIdeas, cleanText, splitHeading, estimateGrade, makeCustomPassage, saveCustomPassage, type CustomPassage, type PassageSource } from '../lib/customPassages';
import { readTextFromImage } from '../lib/ocr';

type Grade = 1 | 2 | 3 | 4 | 5;
const GRADES: Grade[] = [1, 2, 3, 4, 5];

const SOURCES: { key: PassageSource; title: string; text: string; icon: React.ReactElement }[] = [
  { key: 'paste', title: 'Paste text', text: 'Copy from a website, a document, or an email.', icon: <path d="M8 4h8v3H8zM6 6H4v15h16V6h-2M8 12h8M8 16h5" /> },
  { key: 'photo', title: 'Snap a photo', text: 'Take a picture of a book page or worksheet. The text is read on this device.', icon: <g><path d="M3 8h4l2-3h6l2 3h4v12H3z" /><circle cx="12" cy="13.5" r="3.5" /></g> },
  { key: 'file', title: 'Upload a file', text: 'A plain text file (.txt) from your computer.', icon: <path d="M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h6" /> },
];

/** Add (or edit) a passage of your own: paste it, upload a text file, or take a photo of a page. */
export function AddPassage() {
  const { id } = useParams();
  const nav = useNavigate();
  const existing = id ? passageById(id) : undefined;
  const editing = existing && isCustom(existing) ? (existing as CustomPassage) : undefined;

  const [source, setSource] = useState<PassageSource>(editing?.source ?? 'paste');
  const [text, setText] = useState(editing?.text ?? '');
  const [title, setTitle] = useState(editing?.title ?? '');
  const [grade, setGrade] = useState<Grade | ''>(editing?.grade ?? '');
  const [genre, setGenre] = useState<Genre>(editing?.genre ?? 'fiction');
  const [ideas, setIdeas] = useState<Passage['keyIdeas'] | null>(editing?.keyIdeas ?? null);
  const [questions, setQuestions] = useState<{ prompt: string; accept: string }[]>(
    editing?.questions.map((q) => ({ prompt: q.prompt, accept: q.accept.join(', ') })) ?? [],
  );
  const [choices, setChoices] = useState<{ prompt: string; answer: string; wrong: string }[]>(
    editing?.choices?.map((q) => ({ prompt: q.prompt, answer: q.answer, wrong: q.wrong.join(', ') })) ?? [],
  );
  const [busy, setBusy] = useState<{ pct: number; label: string } | null>(null);
  const [err, setErr] = useState('');
  const photoRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const words = text.split(/\s+/).filter(Boolean).length;
  const suggested = useMemo(() => (words >= 10 ? estimateGrade(text) : undefined), [text, words]);
  const autoIdeas = useMemo(() => buildKeyIdeas(title, text), [title, text]);
  const shownIdeas = ideas ?? autoIdeas;
  const finalGrade = (grade || suggested || 2) as Grade;

  async function onPhoto(file?: File) {
    if (!file) return;
    setErr('');
    setBusy({ pct: 0, label: 'Getting ready' });
    try {
      const raw = await readTextFromImage(file, (pct, label) => setBusy({ pct, label }));
      const { title: heading, body } = splitHeading(raw);
      const clean = cleanText(body);
      if (heading && !title) setTitle(cleanText(heading));
      if (!clean) setErr("We couldn't find any words in that photo. Try a closer, brighter picture of the page, held flat.");
      setText(clean);
      setIdeas(null);
    } catch {
      setErr("Something went wrong reading the photo. Try again, or paste the text instead.");
    } finally {
      setBusy(null);
    }
  }

  async function onFile(file?: File) {
    if (!file) return;
    setErr('');
    if (!/\.(txt|md|text)$/i.test(file.name) && !file.type.startsWith('text/')) {
      setErr('Only plain text files (.txt) can be read here. For a Word document or PDF, open it, copy the text, and paste it.');
      return;
    }
    setText(cleanText(await file.text()));
    setIdeas(null);
    if (!title) setTitle(file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '));
  }

  function save() {
    const qs: Passage['questions'] = questions
      .filter((q) => q.prompt.trim() && q.accept.trim())
      .map((q, i) => ({ id: `q${i + 1}`, kind: 'literal', prompt: q.prompt.trim(), accept: q.accept.split(',').map((a) => a.trim()).filter(Boolean) }));
    const cs: Passage['choices'] = choices.flatMap((q, i) => {
      const answer = q.answer.trim();
      const wrong = [...new Set(q.wrong.split(',').map((w) => w.trim()))].filter((w) => w && w !== answer);
      return q.prompt.trim() && answer && wrong.length ? [{ id: `c${i + 1}`, kind: 'literal' as const, prompt: q.prompt.trim(), answer, wrong }] : [];
    });
    const p = makeCustomPassage({ id: editing?.id, title, grade: finalGrade, genre, text: cleanText(text), source, keyIdeas: shownIdeas, questions: qs, choices: cs });
    saveCustomPassage(p);
    nav(`/library/${p.id}`);
  }

  function updateIdea(i: number, patch: Partial<Passage['keyIdeas'][number]>) {
    setIdeas(shownIdeas.map((k, j) => (j === i ? { ...k, ...patch } : k)));
  }

  const tooShort = words > 0 && words < 30;
  const tooLong = words > 450;
  const canSave = words >= 10 && title.trim().length > 0 && !busy;

  return (
    <div className="wrap grid add-passage">
      <div>
        <Link to="/library" className="small">← Passage library</Link>
        <h1>{editing ? 'Edit your passage' : 'Add your own text'}</h1>
        <p className="muted">Use the book your class is reading, a worksheet, or anything your reader loves. Readsight listens to them read it, marks tricky words, tracks their speed, and checks the retell, just like the built-in passages. It's saved in this browser only.</p>
      </div>

      <div className="source-cards" role="tablist" aria-label="Where is the text coming from?">
        {SOURCES.map((s) => (
          <button key={s.key} role="tab" aria-selected={source === s.key} className={`card source-card ${source === s.key ? 'on' : ''}`} onClick={() => setSource(s.key)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">{s.icon}</svg>
            <strong>{s.title}</strong>
            <span className="muted small">{s.text}</span>
          </button>
        ))}
      </div>

      {source === 'photo' && (
        <div className="card grid" style={{ gap: 12 }}>
          <div className="row">
            <button className="btn" onClick={() => cameraRef.current?.click()} disabled={!!busy}>Take a photo</button>
            <button className="btn secondary" onClick={() => photoRef.current?.click()} disabled={!!busy}>Choose a picture</button>
            <input ref={cameraRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => { onPhoto(e.target.files?.[0]); e.target.value = ''; }} />
            <input ref={photoRef} type="file" accept="image/*" hidden onChange={(e) => { onPhoto(e.target.files?.[0]); e.target.value = ''; }} />
          </div>
          <p className="muted small" style={{ margin: 0 }}>Tips: lay the page flat, fill the picture with the text, and use good light. Printed text works best; handwriting usually doesn't. The photo is read on this device and is not saved.</p>
          {busy && (
            <div aria-live="polite">
              <div className="small"><strong>{busy.label}…</strong> {busy.pct}%</div>
              <div className="timebar"><div style={{ width: `${busy.pct}%` }} /></div>
            </div>
          )}
        </div>
      )}
      {source === 'file' && (
        <div className="card row">
          <button className="btn" onClick={() => fileRef.current?.click()}>Choose a .txt file</button>
          <input ref={fileRef} type="file" accept=".txt,.md,text/plain" hidden onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ''; }} />
          <span className="muted small">Word document or PDF? Open it, copy the text, and use “Paste text”.</span>
        </div>
      )}
      {err && <div className="err">{err}</div>}

      <div className="grid" style={{ gridTemplateColumns: 'minmax(0, 3fr) minmax(260px, 2fr)', alignItems: 'start' }}>
        <div className="card grid" style={{ gap: 10 }}>
          <label htmlFor="ptext">{source === 'paste' ? 'Paste the text here' : 'Check the text (fix any mistakes from the photo or file)'}</label>
          <textarea id="ptext" value={text} onChange={(e) => { setText(e.target.value); setIdeas(null); }} rows={12} placeholder="Once upon a time…" style={{ minHeight: 260, fontSize: '1.05rem', lineHeight: 1.6 }} />
          <div className="row small">
            <span className="muted">{words} words</span>
            {tooShort && <span className="pill tone-warn">Short. 60 to 200 words gives a better one-minute check.</span>}
            {tooLong && <span className="pill tone-warn">Long. Kids will only get partway in one minute, which is fine for speed but the retell will cover less.</span>}
          </div>
        </div>

        <div className="card grid" style={{ gap: 14 }}>
          <label>Title
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Chapter 3 of our class book" />
          </label>
          <label>Grade level
            <select value={grade} onChange={(e) => setGrade(e.target.value ? (Number(e.target.value) as Grade) : '')}>
              <option value="">{suggested ? `Suggested: grade ${suggested}` : 'Choose a grade'}</option>
              {GRADES.map((g) => <option key={g} value={g}>Grade {g}</option>)}
            </select>
            {suggested && <span className="muted small" style={{ fontWeight: 400 }}>Our estimate from sentence and word length is grade {suggested}. It sets the speed goal, so pick the reader's grade if you prefer.</span>}
          </label>
          <label>Genre
            <select value={genre} onChange={(e) => setGenre(e.target.value as Genre)}>
              {(Object.keys(GENRES) as Genre[]).map((g) => <option key={g} value={g}>{GENRES[g].label}</option>)}
            </select>
          </label>
        </div>
      </div>

      {words >= 10 && (
        <div className="card grid" style={{ gap: 12 }}>
          <div className="row spread">
            <div>
              <h2 style={{ marginBottom: 2 }}>The understanding check</h2>
              <p className="muted small" style={{ margin: 0 }}>After reading, kids tell the story back. Readsight listens for these key ideas. We made them from the text; change the words to listen for, or remove any.</p>
            </div>
            {ideas && <button className="btn ghost" onClick={() => setIdeas(null)}>Rebuild from text</button>}
          </div>
          {shownIdeas.map((k, i) => (
            <div key={k.id} className="idea-row">
              <div className="small"><strong>{k.main ? 'Main idea' : `Detail ${i}`}</strong> <span className="muted">{k.text}</span></div>
              <label className="small" style={{ fontWeight: 500 }}>Words to listen for
                <input value={k.keywords.join(', ')} onChange={(e) => updateIdea(i, { keywords: e.target.value.split(',').map((w) => w.trim()).filter(Boolean) })} />
              </label>
              <button className="btn ghost" aria-label={`Remove ${k.main ? 'main idea' : `detail ${i}`}`} onClick={() => setIdeas(shownIdeas.filter((_, j) => j !== i))}>Remove</button>
            </div>
          ))}

          <h3 style={{ marginTop: 8 }}>Multiple-choice questions (optional)</h3>
          <p className="muted small" style={{ margin: 0 }}>Kids tap an answer and find out right away if it's right. Separate the wrong choices with commas.</p>
          {choices.map((q, i) => {
            const edit = (patch: Partial<typeof q>) => setChoices(choices.map((x, j) => (j === i ? { ...x, ...patch } : x)));
            return (
              <div key={i} className="idea-row three">
                <label className="small" style={{ fontWeight: 500 }}>Question {i + 1}
                  <input value={q.prompt} onChange={(e) => edit({ prompt: e.target.value })} placeholder="What did Maya find?" />
                </label>
                <label className="small" style={{ fontWeight: 500 }}>Right choice
                  <input value={q.answer} onChange={(e) => edit({ answer: e.target.value })} placeholder="A turtle" />
                </label>
                <label className="small" style={{ fontWeight: 500 }}>Wrong choices
                  <input value={q.wrong} onChange={(e) => edit({ wrong: e.target.value })} placeholder="A frog, A fish" />
                </label>
                <button className="btn ghost" onClick={() => setChoices(choices.filter((_, j) => j !== i))}>Remove</button>
              </div>
            );
          })}
          {choices.length < 4 && <div><button className="btn secondary" onClick={() => setChoices([...choices, { prompt: '', answer: '', wrong: '' }])}>Add a multiple-choice question</button></div>}

          <h3 style={{ marginTop: 8 }}>Spoken questions (optional)</h3>
          <p className="muted small" style={{ margin: 0 }}>Add up to two questions. Readsight reads each one aloud and checks the answer for any of the words you list.</p>
          {questions.map((q, i) => (
            <div key={i} className="idea-row">
              <label className="small" style={{ fontWeight: 500 }}>Question {i + 1}
                <input value={q.prompt} onChange={(e) => setQuestions(questions.map((x, j) => (j === i ? { ...x, prompt: e.target.value } : x)))} placeholder="Why did Jalen stay home?" />
              </label>
              <label className="small" style={{ fontWeight: 500 }}>Right answers include
                <input value={q.accept} onChange={(e) => setQuestions(questions.map((x, j) => (j === i ? { ...x, accept: e.target.value } : x)))} placeholder="snow, snow day, school closed" />
              </label>
              <button className="btn ghost" onClick={() => setQuestions(questions.filter((_, j) => j !== i))}>Remove</button>
            </div>
          ))}
          {questions.length < 2 && <div><button className="btn secondary" onClick={() => setQuestions([...questions, { prompt: '', accept: '' }])}>Add a spoken question</button></div>}
        </div>
      )}

      <div className="row">
        <button className="btn big" onClick={save} disabled={!canSave}>{editing ? 'Save changes' : 'Save to my passages'}</button>
        {!title.trim() && words >= 10 && <span className="muted small">Give it a title to save.</span>}
      </div>
    </div>
  );
}
