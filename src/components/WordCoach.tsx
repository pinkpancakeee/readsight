import { useState } from 'react';
import type { WordResult } from '../lib/align';
import { dialectRuleFor } from '../lib/dialect';
import { chunkWord, SKILLS } from '../lib/phonics';
import { speak } from '../lib/speech';
import { normalizeWord, similarity } from '../lib/text';
import { asr } from '../asr/asr';
import { useRecorder } from './useRecorder';

export type TryResult = 'yes' | 'close' | 'no';

/** Judge one practiced word: exact, dialect variant, or very close counts as a yes. */
export function judgeTry(target: string, heard: string[]): TryResult {
  const t = normalizeWord(target);
  if (heard.some((h) => h === t || dialectRuleFor(t, h))) return 'yes';
  if (heard.some((h) => similarity(h, t) >= 0.6)) return 'close';
  return 'no';
}

/** Record a short attempt at one word and check it. */
export function useTryWord() {
  const rec = useRecorder();
  const [busy, setBusy] = useState(false);
  async function attempt(target: string, ms = 2500): Promise<TryResult> {
    await rec.start();
    await new Promise((r) => setTimeout(r, ms));
    const { audio } = await rec.stop();
    setBusy(true);
    try {
      const words = await asr.transcribe(audio);
      return judgeTry(target, words.map((w) => normalizeWord(w.text)));
    } finally {
      setBusy(false);
    }
  }
  return { attempt, recording: rec.recording, busy, level: rec.level, error: rec.error };
}

export function WordCoach({ word, onClose, onWin }: { word: Pick<WordResult, 'display' | 'norm' | 'skills'>; onClose: () => void; onWin?: () => void }) {
  const chunks = chunkWord(word.norm);
  const tip = word.skills.map((s) => SKILLS[s]).find(Boolean)?.tip;
  const [view, setView] = useState<'hear' | 'break' | 'try'>('hear');
  const [result, setResult] = useState<TryResult | null>(null);
  const tryer = useTryWord();
  const clean = word.display.replace(/[^\p{L}'’-]/gu, '');

  async function doTry() {
    setView('try');
    setResult(null);
    speak('Your turn. Say the word.', {
      onEnd: async () => {
        const r = await tryer.attempt(word.norm);
        setResult(r);
        if (r === 'yes') onWin?.();
        speak(r === 'yes' ? 'You got it! Great job.' : r === 'close' ? 'So close! Listen and try one more time.' : `Let's listen again. ${clean}.`, { rate: 0.9 });
      },
    });
  }

  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={`Practice the word ${clean}`}>
        <div className="big-word">{clean}</div>
        {view === 'break' && (
          <>
            <div className="chunks">
              {chunks.map((c, i) => <button key={i} className="chunk" onClick={() => speak(c, { rate: 0.6 })}>{c}</button>)}
            </div>
            {tip && <p className="muted">{tip}</p>}
          </>
        )}
        {view === 'try' && (
          <div style={{ minHeight: 60 }}>
            {tryer.recording && <p className="prompt">Listening… 🎤</p>}
            {tryer.busy && <p className="prompt">Checking…</p>}
            {result === 'yes' && <p className="celebrate">🎉 You got it!</p>}
            {result === 'close' && <p className="prompt">So close! Try once more.</p>}
            {result === 'no' && <p className="prompt">Let's listen and try again.</p>}
            {tryer.error && <p className="err">{tryer.error}</p>}
          </div>
        )}
        <div className="coach-btns">
          <button className="btn secondary" onClick={() => { setView('hear'); speak(clean, { rate: 0.55 }); }}>🔊 Hear it</button>
          <button className="btn secondary" onClick={() => { setView('break'); speak(chunks.join(', '), { rate: 0.55 }); }}>✂️ Break it down</button>
          <button className="btn" disabled={tryer.recording || tryer.busy} onClick={doTry}>🎤 Try it</button>
        </div>
        <button className="btn ghost" style={{ marginTop: 16 }} onClick={onClose}>Done</button>
      </div>
    </div>
  );
}
