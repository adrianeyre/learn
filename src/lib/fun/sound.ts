import { progressStore } from '../progress/store';

/**
 * Short sound effects for correct, wrong and Badge (PRD §9.1). Off by
 * default: nothing plays until the Learner turns sound on, and the setting is
 * kept in Progress. Tones are generated with the Web Audio API, so there are
 * no audio files to download and no third-party requests.
 */

export type SoundEffect = 'correct' | 'wrong' | 'badge';

/** Notes as [frequency in Hz, start in s, length in s]. */
const TUNES: Record<SoundEffect, [number, number, number][]> = {
  correct: [
    [660, 0, 0.12],
    [880, 0.1, 0.18],
  ],
  wrong: [
    [300, 0, 0.14],
    [220, 0.12, 0.2],
  ],
  badge: [
    [523, 0, 0.12],
    [659, 0.1, 0.12],
    [784, 0.2, 0.12],
    [1047, 0.3, 0.25],
  ],
};

let context: AudioContext | null = null;

function audioContext(): AudioContext | null {
  try {
    const Ctor = window.AudioContext ?? (window as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    context ??= new Ctor();
    return context;
  } catch {
    return null;
  }
}

export function soundEnabled(): boolean {
  return progressStore().get().preferences.sound;
}

/** Plays an effect only if the Learner has turned sound on. */
export function playSound(effect: SoundEffect): void {
  if (typeof window === 'undefined' || !soundEnabled()) return;
  const ctx = audioContext();
  if (!ctx) return;
  try {
    if (ctx.state === 'suspended') void ctx.resume();
    const now = ctx.currentTime;
    for (const [frequency, start, length] of TUNES[effect]) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = frequency;
      // Quick fade in and out, so there are no clicks.
      gain.gain.setValueAtTime(0, now + start);
      gain.gain.linearRampToValueAtTime(0.15, now + start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + start + length);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + start);
      osc.stop(now + start + length + 0.05);
    }
  } catch {
    // Audio is a nicety; never let it break the Quiz.
  }
}
