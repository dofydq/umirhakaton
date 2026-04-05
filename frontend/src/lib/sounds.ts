/**
 * Audio System Utility
 * Handles sound effects playback with browser compatibility.
 * Falls back to synthesized tones if assets are missing.
 */

export type SfxType = 'notification' | 'error' | 'success';

// Beep patterns for synthesizer (used as main audio source if files are missing)
const beepPattern: Record<SfxType, Array<{ frequency: number; duration: number; delay?: number; gain?: number }>> = {
  notification: [
    { frequency: 880, duration: 0.08, gain: 0.04 },
    { frequency: 1174, duration: 0.12, delay: 0.09, gain: 0.035 },
  ],
  error: [
    { frequency: 220, duration: 0.12, gain: 0.045 },
    { frequency: 180, duration: 0.16, delay: 0.11, gain: 0.04 },
  ],
  success: [
    { frequency: 659, duration: 0.09, gain: 0.035 },
    { frequency: 880, duration: 0.14, delay: 0.08, gain: 0.03 },
  ],
};

const playFallbackTone = (type: SfxType) => {
  if (typeof window === 'undefined') return;

  const AudioContextCtor = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextCtor) return;

  try {
    const ctx = new AudioContextCtor();
    const startAt = ctx.currentTime + 0.01;

    beepPattern[type].forEach(({ frequency, duration, delay = 0, gain = 0.03 }) => {
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();

      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(frequency, startAt + delay);

      gainNode.gain.setValueAtTime(0.0001, startAt + delay);
      gainNode.gain.exponentialRampToValueAtTime(gain, startAt + delay + 0.01);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, startAt + delay + duration);

      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);

      oscillator.start(startAt + delay);
      oscillator.stop(startAt + delay + duration + 0.02);
    });

    window.setTimeout(() => {
      void ctx.close().catch(() => undefined);
    }, 500);
  } catch (err) {
    // Silently fail to avoid console noise during game
  }
};

/**
 * Play a specific sound effect. 
 * Note: Browsers block sound until the first user interaction.
 * We use synthesized fallback directly to avoid 404 errors for missing assets.
 */
export const playSfx = (type: SfxType) => {
  if (typeof window === 'undefined') return;
  
  // Directly use synthesized tones for now to avoid 404s in console
  playFallbackTone(type);
};
