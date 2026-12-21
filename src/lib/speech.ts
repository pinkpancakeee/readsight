/** Spoken feedback with the browser's free text-to-speech, so kids hear instead of read. */
export function speak(text: string, opts: { rate?: number; onEnd?: () => void } = {}) {
  if (typeof speechSynthesis === 'undefined') { opts.onEnd?.(); return; }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.rate = opts.rate ?? 0.95;
  u.pitch = 1.05;
  const voice = speechSynthesis.getVoices().find((v) => /en[-_]US/i.test(v.lang) && /female|samantha|google us/i.test(v.name))
    ?? speechSynthesis.getVoices().find((v) => /^en/i.test(v.lang));
  if (voice) u.voice = voice;
  if (opts.onEnd) u.onend = () => opts.onEnd?.();
  speechSynthesis.speak(u);
}

export function stopSpeaking() {
  if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
}
