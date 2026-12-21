/**
 * Main-thread wrapper around the speech worker, plus an optional server
 * fallback for slow devices (set VITE_ASR_SERVER_URL to a Faster-Whisper server).
 */
import type { SpokenWord } from '../lib/align';
import type { WorkerResponse } from './worker';

/**
 * Whisper base (English) with word-level timestamps. Small enough for a
 * Chromebook; switch to a "_timestamped" small model for better accuracy.
 */
export const DEFAULT_MODEL = (import.meta.env.VITE_ASR_MODEL as string | undefined) ?? 'Xenova/whisper-base.en';
const SERVER_URL = import.meta.env.VITE_ASR_SERVER_URL as string | undefined;

type Listener = (state: AsrState) => void;
export interface AsrState { status: 'idle' | 'loading' | 'ready' | 'error'; progress: number; device?: string; error?: string }

class Asr {
  private worker: Worker | null = null;
  private nextId = 1;
  private pending = new Map<number, { resolve: (w: SpokenWord[]) => void; reject: (e: Error) => void }>();
  private listeners = new Set<Listener>();
  state: AsrState = { status: 'idle', progress: 0 };

  subscribe(fn: Listener) { this.listeners.add(fn); fn(this.state); return () => { this.listeners.delete(fn); }; }
  private set(s: Partial<AsrState>) { this.state = { ...this.state, ...s }; this.listeners.forEach((l) => l(this.state)); }

  load(model = DEFAULT_MODEL) {
    if (SERVER_URL) { this.set({ status: 'ready', progress: 1, device: 'server' }); return; }
    if (this.worker) return;
    this.set({ status: 'loading', progress: 0 });
    this.worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
    this.worker.onmessage = (e: MessageEvent<WorkerResponse>) => {
      const m = e.data;
      if (m.type === 'progress') this.set({ progress: m.total ? m.loaded / m.total : 0 });
      else if (m.type === 'ready') this.set({ status: 'ready', progress: 1, device: m.device });
      else if (m.type === 'result') {
        const p = this.pending.get(m.id);
        this.pending.delete(m.id);
        p?.resolve(toWords(m.chunks));
      } else if (m.type === 'error') {
        if (m.id !== undefined) { this.pending.get(m.id)?.reject(new Error(m.message)); this.pending.delete(m.id); }
        else {
          this.set({ status: 'error', error: m.message });
          this.pending.forEach((p) => p.reject(new Error(m.message)));
          this.pending.clear();
          this.worker?.terminate();
          this.worker = null;
        }
      }
    };
    this.worker.postMessage({ type: 'load', model });
  }

  async transcribe(audio: Float32Array): Promise<SpokenWord[]> {
    if (SERVER_URL) return transcribeOnServer(audio);
    this.load();
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.worker!.postMessage({ type: 'transcribe', id, audio }, [audio.buffer]);
    });
  }
}

function toWords(chunks: { text: string; timestamp: [number, number | null] }[]): SpokenWord[] {
  return chunks
    .filter((c) => c.text.trim())
    .map((c) => ({ text: c.text.trim(), start: c.timestamp[0], end: c.timestamp[1] ?? c.timestamp[0] + 0.3 }));
}

async function transcribeOnServer(audio: Float32Array): Promise<SpokenWord[]> {
  const res = await fetch(`${SERVER_URL}/transcribe`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/octet-stream' },
    body: audio.buffer as ArrayBuffer,
  });
  if (!res.ok) throw new Error(`Transcription server error ${res.status}`);
  const data = (await res.json()) as { words: SpokenWord[] };
  return data.words;
}

export const asr = new Asr();
