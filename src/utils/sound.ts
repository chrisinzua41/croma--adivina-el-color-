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

export function playComboFeverSound(): void {
  const notes = [587.33, 739.99, 880, 1174.66];
  notes.forEach((n, idx) => {
    playTone(n, 0.16, 'sine', 0.075, idx * 0.05);
  });
}

export function playPopSound(pitchShift = 0): void {
  const freq = 420 + Math.min(pitchShift, 12) * 38;
  playTone(freq, 0.09, 'sine', 0.08, 0);
}

export function playCrateShakeSound(): void {
  const notes = [330, 392, 440, 523.25];
  notes.forEach((n, idx) => {
    playTone(n, 0.12, 'triangle', 0.055, idx * 0.16);
  });
}

export function playIntroChimeSound(): void {
  const chord = [523.25, 659.25, 783.99, 987.77, 1046.5];
  chord.forEach((freq, idx) => {
    playTone(freq, 0.34, 'sine', 0.065, idx * 0.085);
  });
}

export function playChristmasChimeSound(): void {
  // Subtle "Jingle Bells" opening motif (E-E-E / E-E-E / E-G-C-D-E)
  const melody: Array<[number, number, number]> = [
    [659.25, 0.14, 0.0],
    [659.25, 0.14, 0.18],
    [659.25, 0.28, 0.36],
    [659.25, 0.14, 0.7],
    [659.25, 0.14, 0.88],
    [659.25, 0.28, 1.06],
    [659.25, 0.14, 1.4],
    [783.99, 0.14, 1.58],
    [523.25, 0.2, 1.76],
    [587.33, 0.14, 1.98],
    [659.25, 0.42, 2.16],
  ];
  melody.forEach(([freq, dur, delay]) => {
    playTone(freq, dur, 'triangle', 0.055, delay);
    playTone(freq * 2, dur * 0.75, 'sine', 0.018, delay);
  });
}

export function playSpeedBonusSound(): void {
  playTone(880, 0.09, 'sine', 0.06, 0.09);
  playTone(1174.66, 0.14, 'triangle', 0.055, 0.15);
}

export function playGoldenRoundSound(): void {
  const notes = [587.33, 783.99, 987.77, 1174.66, 1567.98];
  notes.forEach((freq, idx) => {
    playTone(freq, 0.22, 'triangle', 0.065, idx * 0.055);
    playTone(freq * 1.5, 0.12, 'sine', 0.02, idx * 0.055);
  });
}

export function playStreakMilestoneSound(streak: number): void {
  const base = streak >= 10 ? 587.33 : streak >= 5 ? 523.25 : 440;
  const ratios = streak >= 10 ? [1, 1.25, 1.5, 1.875, 2] : [1, 1.25, 1.5, 2];
  ratios.forEach((ratio, idx) => {
    playTone(base * ratio, 0.24, 'triangle', 0.065, 0.06 + idx * 0.065);
  });
}

export function playNearMissSound(): void {
  playTone(349.23, 0.12, 'triangle', 0.065, 0);
  playTone(329.63, 0.12, 'triangle', 0.06, 0.11);
  playTone(369.99, 0.16, 'sine', 0.055, 0.22);
}

export function playAutoNextTickSound(): void {
  playTone(740, 0.055, 'sine', 0.032, 0);
}

