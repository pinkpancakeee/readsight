import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { asr } from '../asr/asr';
import { measureNoise } from '../asr/audio';
import { ModelStatus } from '../components/ModelStatus';
import { PassageView } from '../components/PassageView';
import { useRecorder } from '../components/useRecorder';
import { WordCoach, useTryWord, type TryResult } from '../components/WordCoach';
import { scoreReading, troubleWords, type FluencyResult, type SpokenWord, type WordResult } from '../lib/align';
import { scoreComprehension, type ComprehensionResult } from '../lib/comprehension';
import { scoreComprehensionWithAi } from '../lib/aiScoring';
import { speak, stopSpeaking } from '../lib/speech';
import { store, uid, type Session } from '../lib/store';
import { PASSAGES, passageById, type Passage } from '../data/passages';
import { genreLabel, recommendNextPassage, studentNextSteps } from '../lib/guidance';
import type { ClassRoom } from '../lib/store';

type Step = 'intro' | 'mic' | 'read' | 'retell' | 'q0' | 'q1' | 'scoring' | 'results' | 'practice' | 'done';
const READ_SECONDS = 60;
const RETELL_SECONDS = 45;
const ANSWER_SECONDS = 15;

/** Passage chosen in the library, else the one the teacher assigned (if unread), else a recommendation. */
function pickPassage(cls: ClassRoom, studentId: string, requested: string | null): Passage {
  const history = store.sessionsFor(studentId);
  const fromUrl = requested ? passageById(requested) : undefined;
  if (fromUrl) return fromUrl;
  const assigned = cls.assignedPassageId ? passageById(cls.assignedPassageId) : undefined;
  if (assigned && !history.some((h) => h.passageId === assigned.id)) return assigned;
  return recommendNextPassage(cls.grade, history);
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
  const passage = useMemo(() => (cls ? pickPassage(cls, studentId, params.get('passage')) : PASSAGES[0]), [cls, studentId, params]);

  const [step, setStep] = useState<Step>('intro');
  const [noise, setNoise] = useState<'checking' | 'ok' | 'loud' | null>(null);
  const rec = useRecorder();
  const reading = useRef<Promise<SpokenWord[]> | null>(null);
  const retell = useRef<Promise<SpokenWord[]> | null>(null);
  const answers = useRef<Promise<SpokenWord[]>[]>([]);
  const [fluency, setFluency] = useState<FluencyResult | null>(null);
  const [comp, setComp] = useState<ComprehensionResult | null>(null);
  const [coachWord, setCoachWord] = useState<WordResult | null>(null);
  const [failed, setFailed] = useState<string | null>(null);

  useEffect(() => { asr.load(); return () => stopSpeaking(); }, []);

  // Speak each step's instructions out loud.
  useEffect(() => {
    const lines: Partial<Record<Step, string>> = {
      intro: `Hi ${student?.nickname ?? 'friend'}! Today you will read a story out loud, then tell me about it. Ready?`,
      read: 'Tap the microphone and read the story out loud. Do your best. It is okay to make mistakes.',
      retell: 'Great reading! Now, tell me what that story was about. Tap the microphone when you are ready.',
      q0: passage.questions[0]?.prompt,
      q1: passage.questions[1]?.prompt,
    };
    const line = lines[step];
    if (line) speak(line);
  }, [step, student, passage]);

  // Stop reading automatically after the time limit.
  useEffect(() => {
    const limit = step === 'read' ? READ_SECONDS : step === 'retell' ? RETELL_SECONDS : step.startsWith('q') ? ANSWER_SECONDS : 0;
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

  async function startRecording() { stopSpeaking(); await rec.start(); }

  async function finishRecording() {
    const { audio } = await rec.stop();
    const job = asr.transcribe(audio);
    if (step === 'read') { reading.current = job; setStep('retell'); }
    // Passages a teacher adds may have zero, one or two questions.
    else if (step === 'retell') { retell.current = job; if (passage.questions.length > 0) setStep('q0'); else void score(); }
    else if (step === 'q0') { answers.current[0] = job; if (passage.questions.length > 1) setStep('q1'); else void score(); }
    else if (step === 'q1') { answers.current[1] = job; void score(); }
  }

  async function score() {
    setStep('scoring');
    speak('Nice work! Let me check how you did.');
    try {
      const readWords = await reading.current!;
      const f = scoreReading(passage.text, readWords, { maxSeconds: READ_SECONDS });
      const retellText = (await retell.current!).map((w) => w.text).join(' ');
      const ans = await Promise.all(answers.current.map(async (p) => (await p).map((w) => w.text).join(' ')));
      const c = (await scoreComprehensionWithAi(passage, retellText, ans)) ?? scoreComprehension(passage, retellText, ans);
      const session: Session = {
        id: uid(), classId, studentId, passageId: passage.id, date: new Date().toISOString(),
        fluency: f, comprehension: c, retell: retellText,
      };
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
      {failed && <div className="err">Something went wrong while listening: {failed}. <button className="btn ghost" onClick={() => window.location.reload()}>Try again</button></div>}

      {step === 'intro' && (
        <>
          <h1>Hi, {student.nickname}! 👋</h1>
          <p className="prompt">You'll read a story out loud, then tell me about it.</p>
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
          <div className="passage">{passage.text}</div>
          {rec.recording && <div className="timebar"><div style={{ width: `${Math.min(100, (rec.elapsed / timeLimit) * 100)}%` }} /></div>}
          <MicButton rec={rec} onStart={startRecording} onStop={finishRecording} />
        </>
      )}

      {(step === 'retell' || step === 'q0' || step === 'q1') && (
        <>
          <h1>{step === 'retell' ? 'Tell me about the story' : step === 'q0' ? 'Question 1' : 'Question 2'}</h1>
          <p className="prompt">
            {step === 'retell' ? 'What happened? Tell me everything you remember!' : passage.questions[step === 'q0' ? 0 : 1]?.prompt}
          </p>
          <button className="btn ghost" onClick={() => speak(step === 'retell' ? 'Tell me what that story was about.' : passage.questions[step === 'q0' ? 0 : 1]?.prompt ?? '')}>🔊 Hear it again</button>
          <div style={{ height: 24 }} />
          {rec.recording && <div className="timebar"><div style={{ width: `${Math.min(100, (rec.elapsed / timeLimit) * 100)}%` }} /></div>}
          <MicButton rec={rec} onStart={startRecording} onStop={finishRecording} />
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
            <button className="btn big secondary" onClick={() => setStep('done')}>I'm done</button>
          </div>
        </>
      )}

      {step === 'practice' && fluency && (
        <PracticeLoop words={troubleWords(fluency).slice(0, 3)} onDone={(practiced) => {
          const s = store.sessionsFor(studentId).at(-1);
          if (s) store.saveSession({ ...s, practiced });
          setStep('done');
        }} />
      )}

      {step === 'done' && fluency && comp && (
        <NextSteps
          name={student.nickname}
          steps={studentNextSteps(fluency, comp, store.sessionsFor(studentId), cls.grade)}
          onRead={(id) => nav(`/read/${cls.id}/${studentId}?passage=${id}`)}
          onNextReader={() => nav(`/student/${cls.code}`)}
        />
      )}

      {coachWord && <WordCoach word={coachWord} onClose={() => setCoachWord(null)} />}
    </div>
  );
}

function NextSteps({ name, steps, onRead, onNextReader }: {
  name: string;
  steps: ReturnType<typeof studentNextSteps>;
  onRead: (passageId: string) => void;
  onNextReader: () => void;
}) {
  useEffect(() => {
    speak(`All done, ${name}! ${steps.progress ?? ''} Here are your next steps. ${steps.goals.map((g) => g.text).join(' ')}`);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      <div className="celebrate">🏆 All done, {name}!</div>
      {steps.progress && <p className="prompt">{steps.progress}</p>}
      <div className="card" style={{ textAlign: 'left', maxWidth: 620, margin: '0 auto' }}>
        <h2>Your next steps</h2>
        {steps.goals.map((g, i) => <p key={i} style={{ fontSize: '1.2rem' }}>{g.emoji} {g.text}</p>)}
        <hr style={{ border: 0, borderTop: '1px solid var(--line)' }} />
        <p className="muted small">Read next</p>
        <div className="row spread">
          <div><strong style={{ fontSize: '1.2rem' }}>{steps.next.title}</strong><div className="muted small">{genreLabel(steps.next)} · Grade {steps.next.grade}</div></div>
          <button className="btn" onClick={() => onRead(steps.next.id)}>Read it now</button>
        </div>
      </div>
      <div style={{ marginTop: 20 }}><button className="btn big secondary" onClick={onNextReader}>Next reader</button></div>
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

function PracticeLoop({ words, onDone }: { words: WordResult[]; onDone: (practiced: string[]) => void }) {
  const [i, setI] = useState(0);
  const [result, setResult] = useState<TryResult | null>(null);
  const tryer = useTryWord();
  const w = words[i];
  const clean = w?.display.replace(/[^\p{L}'’-]/gu, '') ?? '';

  useEffect(() => { if (w) speak(`Let's practice. Listen: ${clean}. Now you try.`, { rate: 0.85 }); setResult(null); }, [i]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!w) { onDone(words.map((x) => x.norm)); return null; }
  async function go() {
    const r = await tryer.attempt(w.norm);
    setResult(r);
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
      {result && <button className="btn big" onClick={() => setI(i + 1)}>{i + 1 < words.length ? 'Next word' : 'Finish'}</button>}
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
