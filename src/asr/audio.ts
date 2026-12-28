/** Microphone capture: records audio and converts it to 16 kHz mono for Whisper. */

export const SAMPLE_RATE = 16000;

export async function openMic(): Promise<MediaStream> {
  return navigator.mediaDevices.getUserMedia({
    audio: { channelCount: 1, noiseSuppression: true, echoCancellation: true, autoGainControl: true },
  });
}

export class Recorder {
  private chunks: Blob[] = [];
  private rec: MediaRecorder;
  private ctx: AudioContext;
  private analyser: AnalyserNode;
  startedAt = 0;

  constructor(private stream: MediaStream) {
    this.rec = new MediaRecorder(stream);
    this.rec.ondataavailable = (e) => e.data.size && this.chunks.push(e.data);
    this.ctx = new AudioContext();
    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 1024;
    this.ctx.createMediaStreamSource(stream).connect(this.analyser);
  }

  start() { this.chunks = []; this.startedAt = performance.now(); this.rec.start(250); }

  /** Current input loudness, 0..1 (RMS). */
  level(): number {
    const buf = new Float32Array(this.analyser.fftSize);
    this.analyser.getFloatTimeDomainData(buf);
    let sum = 0;
    for (const v of buf) sum += v * v;
    return Math.min(1, Math.sqrt(sum / buf.length) * 4);
  }

  stop(): Promise<{ blob: Blob; audio: Float32Array; seconds: number }> {
    return new Promise((resolve) => {
      this.rec.onstop = async () => {
        const blob = new Blob(this.chunks, { type: this.rec.mimeType });
        const audio = await decodeTo16k(blob);
        resolve({ blob, audio, seconds: audio.length / SAMPLE_RATE });
      };
      this.rec.stop();
    });
  }

  close() { this.stream.getTracks().forEach((t) => t.stop()); void this.ctx.close(); }
}

/** Decode any audio blob or file to 16 kHz mono Float32 samples. */
export async function decodeTo16k(blob: Blob): Promise<Float32Array> {
  const buf = await blob.arrayBuffer();
  const ctx = new AudioContext({ sampleRate: SAMPLE_RATE });
  try {
    const decoded = await ctx.decodeAudioData(buf);
    if (decoded.numberOfChannels === 1) return decoded.getChannelData(0);
    const a = decoded.getChannelData(0);
    const b = decoded.getChannelData(1);
    return a.map((v, i) => (v + b[i]) / 2);
  } finally {
    void ctx.close();
  }
}

/** Measure background noise for a few seconds. Returns average level 0..1. */
export async function measureNoise(rec: Recorder, ms = 3000): Promise<number> {
  const samples: number[] = [];
  const end = performance.now() + ms;
  while (performance.now() < end) {
    samples.push(rec.level());
    await new Promise((r) => setTimeout(r, 100));
  }
  return samples.reduce((a, b) => a + b, 0) / Math.max(samples.length, 1);
}

/** True when a recording has no sound loud enough to be a voice: a muted mic, or nobody spoke. */
export function isSilent(audio: Float32Array): boolean {
  const frame = SAMPLE_RATE / 20;
  for (let i = 0; i < audio.length; i += frame) {
    let sum = 0;
    const end = Math.min(i + frame, audio.length);
    for (let j = i; j < end; j++) sum += audio[j] * audio[j];
    if (Math.sqrt(sum / (end - i)) > 0.004) return false;
  }
  return true;
}
