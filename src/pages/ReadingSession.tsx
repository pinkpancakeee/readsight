import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { asr } from '../asr/asr';
import { isSilent, measureNoise } from '../asr/audio';
import { ModelStatus } from '../components/ModelStatus';
import { PassageView } from '../components/PassageView';
import { useRecorder } from '../components/useRecorder';
import { WordCoach, useTryWord, type TryResult } from '../components/WordCoach';
import { scoreReading, troubleWords, type FluencyResult, type SpokenWord, type WordResult } from '../lib/align';
import { scoreComprehension, scoreSpokenAnswer, type ComprehensionResult } from '../lib/comprehension';
import { scoreComprehensionWithAi } from '../lib/aiScoring';
import { speak, stopSpeaking } from '../lib/speech';
import { gradeOf, store, uid, type Session, type Student } from '../lib/store';
import { badgesFor, starsFor, sumStars } from '../lib/rewards';
import { lookFor } from '../lib/avatar';
import { Avatar } from '../components/Avatar';
import { ChoiceStep, Feedback } from '../components/Choice';
import { PASSAGES, passageById, type Passage } from '../data/passages';
import { genreLabel, nextPassageFor, studentNextSteps } from '../lib/guidance';
import type { ClassRoom } from '../lib/store';

type Step = 'intro' | 'mic' | 'read' | 'retell' | 'choice' | 'ask' | 'scoring' | 'results' | 'practice' | 'review' | 'done';
const READ_SECONDS = 60;
const RETELL_SECONDS = 45;
const ANSWER_SECONDS = 15;

/** Passage chosen in the library, else the one the teacher assigned (if unread), else a recommendation. */
function pickPassage(cls: ClassRoom, studentId: string, requested: string | null): Passage {
  const history = store.sessionsFor(studentId);
  const fromUrl = requested ? passageById(requested) : undefined;
  if (fromUrl) return fromUrl;
  return nextPassageFor(cls, cls.students.find((s) => s.id === studentId), history);
}

/** Remount the session whenever the reader or passage changes. */
export function ReadingSession() {
  const loc = useLocation();
  return <Session key={loc.pathname + loc.search} />;
}

function Session() {
  const { classId = '', studentId = '' } = useParams();
  const [params] = useSearchParams();
  const nav = useNavigate();
  const cls = store.classById(classId);
  const student = cls?.students.find((s) => s.id === studentId);
  // Picked once, so saving this reading doesn't swap the story on screen.
  const [passage] = useState(() => (cls ? pickPassage(cls, studentId, params.get('passage')) : PASSAGES[0]));
  const choices = passage.choices ?? [];
  const questionCount = choices.length + passage.questions.length;

  const [step, setStep] = useState<Step>('intro');
  const [noise, setNoise] = useState<'checking' | 'ok' | 'loud' | null>(null);
  const rec = useRecorder();
  const reading = useRef<Promise<SpokenWord[]> | null>(null);
  const retell = useRef<Promise<SpokenWord[]> | null>(null);
  const answers = useRef<Promise<SpokenWord[]>[]>([]);
  const picks = useRef<string[]>([]);
  const [at, setAt] = useState(0); // which question, within the choice or spoken questions
  const [answered, setAnswered] = useState<null | 'checking' | { right: boolean; heard: string }>(null);
  const sessionId = useRef('');
  const [fluency, setFluency] = useState<FluencyResult | null>(null);
  const [comp, setComp] = useState<ComprehensionResult | null>(null);
  const [coachWord, setCoachWord] = useState<WordResult | null>(null);
  const [unheard, setUnheard] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);

  useEffect(() => { asr.load(); return () => stopSpeaking(); }, []);

  // Speak each step's instructions out loud.
  useEffect(() => {
    const lines: Partial<Record<Step, string>> = {
      intro: `Hi ${student?.nickname ?? 'friend'}! Today you will read a story out loud, then tell me about it. Ready?`,
      read: 'Tap the microphone and read the story out loud. Do your best. It is okay to make mistakes.',
      retell: 'Great reading! Now, tell me what that story was about. Tap the microphone when you are ready.',
      ask: passage.questions[at]?.prompt,
    };
    const line = lines[step];
    if (line) speak(line);
  }, [step, at]); // eslint-disable-line react-hooks/exhaustive-deps

  // Stop reading automatically after the time limit.
  useEffect(() => {
    const limit = step === 'read' ? READ_SECONDS : step === 'retell' ? RETELL_SECONDS : step === 'ask' ? ANSWER_SECONDS : 0;
    if (rec.recording && limit && rec.elapsed >= limit) void finishRecording();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rec.elapsed, rec.recording, step]);

  if (!cls || !student) return <div className="kid"><p>We could not find that student.</p><Link to="/student">Go back</Link></div>;

  async function micCheck() {
    setStep('mic');
    setNoise('checking');
    try {
      const r = await rec.ensure();
      const lvl = await measureNoise(r, 3000);
      setNoise(lvl > 0.12 ? 'loud' : 'ok');
      if (lvl > 0.12) speak("It's a little noisy here. Let's find a quieter spot, or put on headphones.");
      else setTimeout(() => setStep('read'), 600);
    } catch {
      setNoise(null);
    }
  }

  async function startRecording() { stopSpeaking(); setUnheard(false); await rec.start(); }

  async function finishRecording() {
    const { audio } = await rec.stop();
    // A silent recording can't be scored, so ask again now instead of after all the questions.
    if (step === 'read' && isSilent(audio)) { notHeard(); return; }
    const job = asr.transcribe(audio);
    if (step === 'read') { reading.current = job; setStep('retell'); }
    else if (step === 'retell') { retell.current = job; toQuestions(); }
    else if (step === 'ask') {
      answers.current[at] = job;
      setAnswered('checking');
      const q = passage.questions[at];
      const stillHere = () => answers.current.length === at + 1;
      job.then((words) => {
        const heard = words.map((w) => w.text).join(' ');
        const right = scoreSpokenAnswer(q, heard).correct;
        if (!stillHere()) return;
        setAnswered({ right, heard });
        speak(right ? "Yes! That's right." : `Not quite. ${q.model ? `A good answer is: ${q.model}` : 'Good try!'}`);
      }, () => { if (stillHere()) setAnswered(null); });
    }
  }

  /** Go back to the story and ask for another try. Nothing is saved, so it can't earn stars or lower an average. */
  function notHeard() {
    answers.current = [];
    picks.current = [];
    setAt(0);
    setAnswered(null);
    setUnheard(true);
    setStep('read');
    speak("I couldn't hear you. Check your microphone, then try reading again.");
  }

  /** After the retell come the tap questions, then the spoken ones. Passages an adult adds may have neither. */
  function toQuestions() {
    setAt(0);
    if (choices.length) setStep('choice');
    else toSpoken();
  }
  function toSpoken() {
    setAt(0);
    setAnswered(null);
    if (passage.questions.length) setStep('ask'); else void score();
  }
  function nextChoice(pick: string) {
    picks.current[at] = pick;
    if (at + 1 < choices.length) setAt(at + 1); else toSpoken();
  }
  function nextSpoken() {
    stopSpeaking();
    if (at + 1 < passage.questions.length) { setAnswered(null); setAt(at + 1); } else void score();
  }

  async function score() {
    setStep('scoring');
    speak('Nice work! Let me check how you did.');
    try {
      const readWords = await reading.current!;
      if (!readWords.length) { notHeard(); return; }
      const f = scoreReading(passage.text, readWords, { maxSeconds: READ_SECONDS });
      const retellText = (await retell.current!).map((w) => w.text).join(' ');
      const ans = await Promise.all(answers.current.map(async (p) => (await p).map((w) => w.text).join(' ')));
      const c = (await scoreComprehensionWithAi(passage, retellText, ans, picks.current)) ?? scoreComprehension(passage, retellText, ans, picks.current);
      const session: Session = {
        id: uid(), classId, studentId, passageId: passage.id, date: new Date().toISOString(),
        fluency: f, comprehension: c, retell: retellText,
      };
      sessionId.current = session.id;
      store.saveSession(session);
      setFluency(f);
      setComp(c);
      setStep('results');
      speak(celebrate(f, c));
    } catch (e) {
      setFailed(e instanceof Error ? e.message : String(e));
    }
  }

  const timeLimit = step === 'read' ? READ_SECONDS : step === 'retell' ? RETELL_SECONDS : ANSWER_SECONDS;

  return (
    <div className="kid">
      <ModelStatus />
      <Link to={`/me/${classId}/${studentId}`} className="small back">← My page</Link>
      {failed && <div className="err">Something went wrong while listening: {failed}. <button className="btn ghost" onClick={() => window.location.reload()}>Try again</button></div>}

      {step === 'intro' && (
        <>
          <Avatar look={lookFor(student)} size={150} />
          <h1>Hi, {student.nickname}!</h1>
          <p className="muted">Today's story: <strong>{passage.title}</strong> · {genreLabel(passage)}</p>
          <p className="prompt">You'll read out loud, tell me about it, then answer {questionCount === 1 ? '1 question' : questionCount ? `${questionCount} questions` : 'nothing else'}.</p>
          <button className="btn big" onClick={micCheck}>I'm ready!</button>
        </>
      )}

      {step === 'mic' && (
        <>
          <h1>Let's check your microphone</h1>
          <p className="prompt">Stay quiet for 3 seconds…</p>
          <div className="meter"><div style={{ width: `${rec.level * 100}%` }} /></div>
          {noise === 'loud' && (
            <>
              <p className="prompt">It's a little noisy. Try a quieter spot or headphones.</p>
              <div className="row" style={{ justifyContent: 'center' }}>
                <button className="btn secondary" onClick={micCheck}>Check again</button>
                <button className="btn ghost" onClick={() => setStep('read')}>Keep going</button>
              </div>
            </>
          )}
          {rec.error && <p className="err">{rec.error}</p>}
        </>
      )}

      {(step === 'read') && (
        <>
          <h1>{passage.title}</h1>
          <p className="muted">{rec.recording ? 'Reading… tap the button when you finish.' : 'Tap the microphone and read out loud.'}</p>
          {unheard && !rec.recording && <p className="err" role="alert">I couldn't hear you. Check your microphone, then try reading again.</p>}
          <div className="passage">{passage.text}</div>
          {rec.recording && <div className="timebar"><div style={{ width: `${Math.min(100, (rec.elapsed / timeLimit) * 100)}%` }} /></div>}
          <MicButton rec={rec} onStart={startRecording} onStop={finishRecording} />
        </>
      )}

      {step === 'retell' && (
        <>
          <h1>Tell me about the story</h1>
          <p className="prompt">What happened? Tell me everything you remember!</p>
          <button className="btn ghost" onClick={() => speak('Tell me what that story was about.')}>🔊 Hear it again</button>
          {rec.recording && <div className="timebar"><div style={{ width: `${Math.min(100, (rec.elapsed / timeLimit) * 100)}%` }} /></div>}
          <MicButton rec={rec} onStart={startRecording} onStop={finishRecording} />
        </>
      )}

      {step === 'choice' && (
        <ChoiceStep key={at} passageId={passage.id} question={choices[at]} number={at + 1} total={questionCount} onNext={nextChoice} />
      )}

      {step === 'ask' && (
        <>
          <p className="muted">Question {choices.length + at + 1} of {questionCount} · Say your answer</p>
          <h1>{passage.questions[at].prompt}</h1>
          <button className="btn ghost" onClick={() => speak(passage.questions[at].prompt)}>🔊 Hear it again</button>
          {rec.recording && <div className="timebar"><div style={{ width: `${Math.min(100, (rec.elapsed / timeLimit) * 100)}%` }} /></div>}
          {!answered && <MicButton rec={rec} onStart={startRecording} onStop={finishRecording} />}
          <div aria-live="polite">
            {answered === 'checking' && <p className="prompt" style={{ marginTop: 24 }}>Checking your answer…</p>}
            {answered && answered !== 'checking' && <Feedback right={answered.right} heard={answered.heard} good={passage.questions[at].model} />}
          </div>
          {answered && <button className={`btn big ${answered === 'checking' ? 'secondary' : ''}`} onClick={nextSpoken}>{answered === 'checking' ? 'Keep going' : 'Next'}</button>}
        </>
      )}

      {step === 'scoring' && !failed && (
        <>
          <h1>Checking your reading…</h1>
          <p className="prompt">⭐ ⭐ ⭐</p>
        </>
      )}

      {step === 'results' && fluency && comp && (
        <>
          <div className="celebrate">{headline(fluency, comp)}</div>
          <div className="stars">{'⭐'.repeat(stars(fluency, comp))}</div>
          <p className="prompt">{troubleWords(fluency).length ? 'Tap a yellow word to practice it.' : 'You read every word smoothly!'}</p>
          <PassageView words={fluency.words} mode="student" onWord={setCoachWord} />
          <div className="row" style={{ justifyContent: 'center', marginTop: 20 }}>
            {troubleWords(fluency).length > 0 && <button className="btn big" onClick={() => setStep('practice')}>Practice my words 💪</button>}
            <button className="btn big secondary" onClick={() => setStep('review')}>{questionCount ? 'See my answers' : 'Next'}</button>
          </div>
        </>
      )}

      {step === 'practice' && fluency && (
        <PracticeLoop words={practiceWords(fluency)} onWin={(w) => store.winWord(classId, studentId, w)} onDone={(practiced) => {
          const s = store.sessionsFor(studentId).find((x) => x.id === sessionId.current);
          if (s) store.saveSession({ ...s, practiced });
          setStep('review');
        }} />
      )}

      {step === 'review' && comp && <Review comp={comp} onNext={() => setStep('done')} />}

      {step === 'done' && fluency && comp && (
        <Done
          student={student}
          sessionId={sessionId.current}
          steps={studentNextSteps(fluency, comp, store.sessionsFor(studentId), gradeOf(cls, student), student.favorite)}
          onRead={(id) => nav(`/read/${cls.id}/${studentId}?passage=${id}`)}
          onMyPage={() => nav(`/me/${cls.id}/${studentId}`)}
          onNextReader={() => nav(`/student/${cls.code}`)}
        />
      )}

      {coachWord && <WordCoach word={coachWord} onClose={() => setCoachWord(null)} />}
    </div>
  );
}

/** What the child understood: every question with its answer, then the ideas from the retell. */
function Review({ comp, onNext }: { comp: ComprehensionResult; onNext: () => void }) {
  const right = comp.questions.filter((q) => q.correct).length;
  const told = comp.ideas.filter((i) => i.found);
  const missed = comp.ideas.filter((i) => !i.found);
  useEffect(() => {
    const score = comp.questions.length ? `You got ${right} of ${comp.questions.length} questions right. ` : '';
    speak(`${score}When you told the story, you remembered ${told.length} of ${comp.ideas.length} big ideas.`);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      {comp.questions.length > 0 && (
        <>
          <h1>You got {right} of {comp.questions.length} questions right</h1>
          <div className="card review">
            {comp.questions.map((q) => (
              <div key={q.id} className="review-row">
                <span className={`mark ${q.correct ? 'yes' : 'no'}`} aria-label={q.correct ? 'Right' : 'Not yet'}>{q.correct ? '✓' : '○'}</span>
                <div>
                  <strong>{q.prompt}</strong>
                  <div>{q.format === 'choice' ? 'You picked' : 'You said'}: {q.answer || '(I could not hear you)'}</div>
                  {!q.correct && q.model && <div className="good-answer">A good answer: {q.model}</div>}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
      <h2 style={{ marginTop: 24 }}>Telling it back: {told.length} of {comp.ideas.length} ideas</h2>
      <div className="card review">
        {told.map((i) => <div key={i.id} className="review-row"><span className="mark yes">✓</span><div>{i.text}</div></div>)}
        {missed.length > 0 && <p className="muted" style={{ margin: '8px 0 0' }}>{told.length ? 'You could add these next time:' : 'Here is what the story was about:'}</p>}
        {missed.map((i) => <div key={i.id} className="review-row"><span className="mark no">○</span><div>{i.text}</div></div>)}
      </div>
      <button className="btn big" style={{ marginTop: 20 }} onClick={onNext}>See my stars ⭐</button>
    </>
  );
}

function Done({ student, sessionId, steps, onRead, onMyPage, onNextReader }: {
  student: Student;
  sessionId: string;
  steps: ReturnType<typeof studentNextSteps>;
  onRead: (passageId: string) => void;
  onMyPage: () => void;
  onNextReader: () => void;
}) {
  const history = store.sessionsFor(student.id);
  const i = history.findIndex((s) => s.id === sessionId);
  const before = history.slice(0, i);
  const lines = i >= 0 ? starsFor(history[i], before) : [];
  const had = new Set(badgesFor(before, student).filter((b) => b.earned).map((b) => b.id));
  const newBadges = badgesFor(history, student).filter((b) => b.earned && !had.has(b.id));
  useEffect(() => {
    const badge = newBadges.length ? `You earned a new badge: ${newBadges.map((b) => b.name).join(' and ')}! ` : '';
    speak(`All done, ${student.nickname}! You earned ${sumStars(lines)} stars. ${badge}${steps.progress ?? ''} Here are your next steps. ${steps.goals.map((g) => g.text).join(' ')}`);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      <div className="cheer"><Avatar look={lookFor(student)} size={150} /></div>
      <div className="celebrate">+{sumStars(lines)} stars, {student.nickname}!</div>
      {steps.progress && <p className="prompt">{steps.progress}</p>}
      <div className="done-grid">
        <div className="card">
          <h2>How you earned them</h2>
          {lines.map((l) => <div key={l.label} className="row spread star-line"><span>{l.label}</span><strong>+{l.stars} ⭐</strong></div>)}
          {newBadges.map((b) => (
            <div key={b.id} className="new-badge"><span className="emoji">{b.emoji}</span><div><strong>New badge: {b.name}</strong><div className="small">{b.how}</div></div></div>
          ))}
        </div>
        <div className="card">
          <h2>Your next steps</h2>
          {steps.goals.map((g, k) => <p key={k} style={{ fontSize: '1.1rem' }}>{g.emoji} {g.text}</p>)}
          <hr style={{ border: 0, borderTop: '1px solid var(--line)' }} />
          <p className="muted small">Read next</p>
          <strong style={{ fontSize: '1.2rem' }}>{steps.next.title}</strong>
          <div className="muted small">{genreLabel(steps.next)} · Grade {steps.next.grade}</div>
          <button className="btn" style={{ marginTop: 12 }} onClick={() => onRead(steps.next.id)}>Read it now</button>
        </div>
      </div>
      <div className="row" style={{ marginTop: 20, justifyContent: 'center' }}>
        <button className="btn big" onClick={onMyPage}>Go to my page</button>
        <button className="btn big secondary" onClick={onNextReader}>Next reader</button>
      </div>
    </>
  );
}

function MicButton({ rec, onStart, onStop }: { rec: ReturnType<typeof useRecorder>; onStart: () => void; onStop: () => void }) {
  return (
    <div style={{ marginTop: 20 }}>
      <button className={`mic ${rec.recording ? 'on' : ''}`} style={{ ['--lvl' as string]: rec.level }}
        onClick={rec.recording ? onStop : onStart} aria-label={rec.recording ? 'Stop' : 'Start recording'}>
        {rec.recording ? '⏹' : '🎤'}
      </button>
      <p className="muted">{rec.recording ? 'Tap when you are finished' : 'Tap to start'}</p>
      {rec.error && <p className="err">{rec.error}</p>}
    </div>
  );
}

/** Three different words to practice, with little words like "the" last. */
function practiceWords(f: FluencyResult): WordResult[] {
  const words = troubleWords(f).filter((w, i, all) => all.findIndex((x) => x.norm === w.norm) === i);
  return [...words.filter((w) => w.norm.length > 3), ...words.filter((w) => w.norm.length <= 3)].slice(0, 3);
}

function PracticeLoop({ words, onDone, onWin }: { words: WordResult[]; onWin: (word: string) => void; onDone: (practiced: string[]) => void }) {
  const [i, setI] = useState(0);
  const [result, setResult] = useState<TryResult | null>(null);
  const tryer = useTryWord();
  const w = words[i];
  const clean = w?.display.replace(/[^\p{L}'’-]/gu, '') ?? '';

  useEffect(() => { if (w) speak(`Let's practice. Listen: ${clean}. Now you try.`, { rate: 0.85 }); setResult(null); }, [i]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!w) return null;
  async function go() {
    const r = await tryer.attempt(w.norm);
    setResult(r);
    if (r === 'yes') onWin(w.norm);
    speak(r === 'yes' ? 'Yes! You got it.' : `Good try. It's ${clean}.`);
  }
  return (
    <>
      <p className="muted">Word {i + 1} of {words.length}</p>
      <div className="big-word">{clean}</div>
      <button className="btn ghost" onClick={() => speak(clean, { rate: 0.55 })}>🔊 Hear it</button>
      <div style={{ height: 16 }} />
      <button className={`mic ${tryer.recording ? 'on' : ''}`} disabled={tryer.recording || tryer.busy} onClick={go}>🎤</button>
      {tryer.busy && <p className="prompt">Checking…</p>}
      {result === 'yes' && <p className="celebrate">🎉 Yes!</p>}
      {result && result !== 'yes' && <p className="prompt">Good try! Listen again, or go on.</p>}
      {result && <button className="btn big" onClick={() => (i + 1 < words.length ? setI(i + 1) : onDone(words.map((x) => x.norm)))}>{i + 1 < words.length ? 'Next word' : 'Finish'}</button>}
    </>
  );
}

function stars(f: FluencyResult, c: ComprehensionResult): number {
  return 1 + (f.accuracy >= 0.9 ? 1 : 0) + (c.level >= 3 ? 1 : 0);
}

function headline(f: FluencyResult, c: ComprehensionResult): string {
  if (c.level >= 3) return `🎉 You read ${f.wordsCorrect} words and remembered the big ideas!`;
  return `🎉 Great job! You read ${f.wordsCorrect} words!`;
}

/** Effort-first spoken feedback. Never says a score or a label. */
function celebrate(f: FluencyResult, c: ComprehensionResult): string {
  const parts = [`Great job! You read ${f.wordsCorrect} words.`];
  if (c.level >= 3) parts.push('And you told me the big ideas of the story. That shows you really understood it!');
  else if (c.level >= 1) parts.push('You remembered some parts of the story. Next time, try to tell me what happened at the beginning, middle, and end.');
  else parts.push('Next time, think about what is happening in the story while you read.');
  const trouble = troubleWords(f).length;
  if (trouble) parts.push(`Let's practice ${Math.min(trouble, 3)} tricky words together.`);
  return parts.join(' ');
}
