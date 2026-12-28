import { describe, expect, it } from 'vitest';
import { isSilent, SAMPLE_RATE } from './audio';

const tone = (seconds: number, volume: number) =>
  Float32Array.from({ length: seconds * SAMPLE_RATE }, (_, i) => volume * Math.sin(i / 10));

describe('isSilent', () => {
  it('is true for an empty, muted or near-silent recording', () => {
    expect(isSilent(new Float32Array(0))).toBe(true);
    expect(isSilent(new Float32Array(SAMPLE_RATE))).toBe(true);
    expect(isSilent(tone(2, 0.002))).toBe(true);
  });

  it('is false when a quiet voice speaks for only part of it', () => {
    const audio = new Float32Array(SAMPLE_RATE * 10);
    audio.set(tone(1, 0.02), SAMPLE_RATE * 6);
    expect(isSilent(audio)).toBe(false);
  });
});
