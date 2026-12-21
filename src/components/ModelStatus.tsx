import { useEffect, useState } from 'react';
import { asr, type AsrState } from '../asr/asr';

export function useAsr() {
  const [s, setS] = useState<AsrState>(asr.state);
  useEffect(() => asr.subscribe(setS), []);
  return s;
}

/** Shows speech model download progress (first visit only; cached after). */
export function ModelStatus() {
  const s = useAsr();
  if (s.status === 'ready' || s.status === 'idle') return null;
  if (s.status === 'error') return <div className="err small">Speech model failed to load: {s.error}</div>;
  return (
    <div className="notice small">
      Getting the listening helper ready ({Math.round(s.progress * 100)}%). This only takes a while the first time.
      <div className="meter"><div style={{ width: `${s.progress * 100}%` }} /></div>
    </div>
  );
}
