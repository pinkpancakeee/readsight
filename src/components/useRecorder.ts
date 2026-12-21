import { useCallback, useEffect, useRef, useState } from 'react';
import { openMic, Recorder } from '../asr/audio';

/** React hook around the microphone recorder with a live loudness level. */
export function useRecorder() {
  const recRef = useRef<Recorder | null>(null);
  const [recording, setRecording] = useState(false);
  const [level, setLevel] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const raf = useRef(0);

  const ensure = useCallback(async () => {
    if (recRef.current) return recRef.current;
    try {
      recRef.current = new Recorder(await openMic());
      return recRef.current;
    } catch {
      setError('We could not use the microphone. Ask your teacher to allow the mic for this site.');
      throw new Error('mic');
    }
  }, []);

  const tick = useCallback(() => {
    const r = recRef.current;
    if (!r) return;
    setLevel(r.level());
    setElapsed((performance.now() - r.startedAt) / 1000);
    raf.current = requestAnimationFrame(tick);
  }, []);

  const start = useCallback(async () => {
    const r = await ensure();
    r.start();
    setRecording(true);
    setElapsed(0);
    raf.current = requestAnimationFrame(tick);
  }, [ensure, tick]);

  const stop = useCallback(async () => {
    cancelAnimationFrame(raf.current);
    setRecording(false);
    setLevel(0);
    const r = recRef.current;
    if (!r) throw new Error('not recording');
    return r.stop();
  }, []);

  useEffect(() => () => { cancelAnimationFrame(raf.current); recRef.current?.close(); }, []);

  return { start, stop, ensure, recording, level, elapsed, error, recorder: recRef };
}
