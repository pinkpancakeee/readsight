/// <reference lib="webworker" />
/**
 * Speech recognition worker. Runs Whisper inside the browser with
 * transformers.js, so a child's voice never leaves the device.
 */
import { pipeline, type AutomaticSpeechRecognitionPipeline } from '@huggingface/transformers';

export type WorkerRequest =
  | { type: 'load'; model: string }
  | { type: 'transcribe'; id: number; audio: Float32Array; prompt?: string };

export type WorkerResponse =
  | { type: 'progress'; loaded: number; total: number; file?: string }
  | { type: 'ready'; model: string; device: string }
  | { type: 'result'; id: number; text: string; chunks: { text: string; timestamp: [number, number | null] }[] }
  | { type: 'error'; id?: number; message: string };

let asr: AutomaticSpeechRecognitionPipeline | null = null;
let loading: Promise<void> | null = null;

const post = (msg: WorkerResponse) => (self as unknown as Worker).postMessage(msg);

async function load(model: string) {
  const hasWebGPU = typeof navigator !== 'undefined' && 'gpu' in navigator;
  const device = hasWebGPU ? 'webgpu' : 'wasm';
  const files: Record<string, { loaded: number; total: number }> = {};
  asr = (await pipeline('automatic-speech-recognition', model, {
    device,
    dtype: hasWebGPU ? { encoder_model: 'fp32', decoder_model_merged: 'q4' } : 'q8',
    progress_callback: (p: { status: string; file?: string; loaded?: number; total?: number }) => {
      if (p.status === 'progress' && p.file) {
        files[p.file] = { loaded: p.loaded ?? 0, total: p.total ?? 0 };
        const loaded = Object.values(files).reduce((a, f) => a + f.loaded, 0);
        const total = Object.values(files).reduce((a, f) => a + f.total, 0);
        post({ type: 'progress', loaded, total, file: p.file });
      }
    },
  })) as AutomaticSpeechRecognitionPipeline;
  post({ type: 'ready', model, device });
}

self.onmessage = async (e: MessageEvent<WorkerRequest>) => {
  const msg = e.data;
  try {
    if (msg.type === 'load') {
      loading ??= load(msg.model);
      await loading;
      return;
    }
    if (msg.type === 'transcribe') {
      if (!asr) throw new Error('Speech model is not loaded yet.');
      const out = (await asr(msg.audio, {
        return_timestamps: 'word',
        chunk_length_s: 30,
        stride_length_s: 5,
      })) as { text: string; chunks?: { text: string; timestamp: [number, number | null] }[] };
      post({ type: 'result', id: msg.id, text: out.text, chunks: out.chunks ?? [] });
    }
  } catch (err) {
    loading = null;
    post({ type: 'error', id: 'id' in msg ? msg.id : undefined, message: err instanceof Error ? err.message : String(err) });
  }
};
