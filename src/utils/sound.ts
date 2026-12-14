let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioContextCtor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioContextCtor) return null;

  if (!audioCtx) {
    audioCtx = new AudioContextCtor();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  durationSec: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.08,
  delaySec = 0
): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const start = ctx.currentTime + delaySec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(start);
  osc.stop(start + durationSec + 0.02);
}

export function playCorrectSound(streak: number): void {
  const semitoneBoost = Math.min(streak, 8);
  const baseFreq = 523.25 * Math.pow(2, semitoneBoost / 24);
  playTone(baseFreq, 0.14, 'triangle', 0.09, 0);
  playTone(baseFreq * 1.25, 0.22, 'sine', 0.08, 0.07);
}

export function playWrongSound(): void {
  playTone(220, 0.14, 'triangle', 0.07, 0);
  playTone(174.61, 0.22, 'sine', 0.06, 0.08);
}

export function playHintSound(): void {
  playTone(659.25, 0.12, 'sine', 0.05, 0);
}

export function playVictorySound(): void {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, idx) => {
    playTone(n, 0.26, 'triangle', 0.07, idx * 0.09);
  });
}
