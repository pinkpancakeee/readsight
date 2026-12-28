import { useEffect, useState } from 'react';
import type { ChoiceQuestion } from '../data/passages';
import { shuffledChoices } from '../lib/comprehension';
import { speak, stopSpeaking } from '../lib/speech';

const LETTERS = ['A', 'B', 'C', 'D', 'E'];

/** One multiple-choice question. Reads itself aloud, then says right away if the pick was right. */
export function ChoiceStep({ passageId, question, number, total, onNext }: {
  passageId: string; question: ChoiceQuestion; number: number; total: number; onNext: (pick: string) => void;
}) {
  const [pick, setPick] = useState<string | null>(null);
  const options = shuffledChoices(passageId, question);
  const readAll = () => speak(`${question.prompt} ${options.map((o, i) => `${LETTERS[i]}: ${o}.`).join(' ')}`);
  useEffect(() => { readAll(); return stopSpeaking; }, []); // eslint-disable-line react-hooks/exhaustive-deps

  function choose(o: string) {
    if (pick) return;
    setPick(o);
    speak(o === question.answer ? "Yes! That's right." : `Not quite. The answer is: ${question.answer}.`);
  }

  return (
    <>
      <p className="muted">Question {number} of {total}</p>
      <h1>{question.prompt}</h1>
      <button className="btn ghost" onClick={readAll}>🔊 Read it to me</button>
      <div className="choices">
        {options.map((o, i) => {
          const state = !pick ? '' : o === question.answer ? 'right' : o === pick ? 'picked' : 'dim';
          return (
            <button key={o} className={`choice-btn ${state}`} disabled={!!pick} onClick={() => choose(o)}>
              <span className="letter">{state === 'right' ? '✓' : LETTERS[i]}</span>{o}
            </button>
          );
        })}
      </div>
      <div aria-live="polite">
        {pick && <Feedback right={pick === question.answer} good={question.answer} />}
      </div>
      {pick && <button className="btn big" autoFocus onClick={() => onNext(pick)}>Next</button>}
    </>
  );
}

/** Tells the child if an answer was right, and shows a good answer when it wasn't. */
export function Feedback({ right, good, heard }: { right: boolean; good?: string; heard?: string }) {
  return (
    <div className={`feedback ${right ? 'yes' : 'no'}`}>
      <strong>{right ? "🎉 Yes! That's right." : 'Not quite. Good try!'}</strong>
      {heard !== undefined && <span>You said: “{heard || '(I could not hear you)'}”</span>}
      {!right && good && <span>A good answer: {good}</span>}
    </div>
  );
}
