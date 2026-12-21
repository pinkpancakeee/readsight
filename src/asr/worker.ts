/// <reference lib="webworker" />
/**
 * Speech recognition worker. Runs Whisper inside the browser with
 * transformers.js, so a child's voice never leaves the device.
 */
import { env, pipeline, type AutomaticSpeechRecognitionPipeline } from '@huggingface/transformers';
// Serve the ONNX runtime from our own site instead of a CDN, so school web
// filters that block CDNs do not break speech recognition.
// Built workers live in assets/, so ort/ is one level up. This keeps working
// when the site is hosted under a sub-path (for example GitHub Pages).
const ORT = import.meta.env.DEV
  ? new URL('/ort/', self.location.origin).href
  : new URL('../ort/', self.location.href).href;
if (env.backends.onnx.wasm) {
  env.backends.onnx.wasm.wasmPaths = { mjs: `${ORT}ort-wasm-simd-threaded.asyncify.mjs`, wasm: `${ORT}ort-wasm-simd-threaded.asyncify.wasm` };
}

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

/** WebGPU only counts if the device actually gives us an adapter (many Chromebooks don't). */
async function hasUsableGpu(): Promise<boolean> {
  try {
    const gpu = (navigator as Navigator & { gpu?: { requestAdapter(): Promise<unknown> } }).gpu;
    return !!gpu && !!(await gpu.requestAdapter());
  } catch {
    return false;
  }
}

async function load(model: string) {
  const files: Record<string, { loaded: number; total: number }> = {};
  const progress_callback = (p: { status: string; file?: string; loaded?: number; total?: number }) => {
    if (p.status === 'progress' && p.file) {
      files[p.file] = { loaded: p.loaded ?? 0, total: p.total ?? 0 };
      const loaded = Object.values(files).reduce((a, f) => a + f.loaded, 0);
      const total = Object.values(files).reduce((a, f) => a + f.total, 0);
      post({ type: 'progress', loaded, total, file: p.file });
    }
  };
  const make = (device: 'webgpu' | 'wasm') =>
    pipeline('automatic-speech-recognition', model, {
      device,
      dtype: device === 'webgpu' ? { encoder_model: 'fp32', decoder_model_merged: 'q4' } : 'q8',
      progress_callback,
    }) as Promise<AutomaticSpeechRecognitionPipeline>;

  let device: 'webgpu' | 'wasm' = (await hasUsableGpu()) ? 'webgpu' : 'wasm';
  try {
    asr = await make(device);
  } catch (err) {
    if (device === 'wasm') throw err;
    device = 'wasm'; // GPU failed at runtime: fall back to the CPU
    asr = await make(device);
  }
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
      if (!asr && loading) await loading; // wait for the model if a recording arrives first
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
