/**
 * Audio System Utility
 * Handles sound effects playback with browser compatibility.
 * Paths point to files in public/sounds/.
 */

export type SfxType = 'notification' | 'error' | 'success';

const SOUND_PATHS: Record<SfxType, string> = {
  notification: '/sounds/notification.mp3',
  error: '/sounds/error.mp3',
  success: '/sounds/success.mp3',
};

// Singleton to avoid multiple Audio objects for same sound if needed
const audioCache: Map<string, HTMLAudioElement> = new Map();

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
    console.error(`[SFX] Fallback tone failed for ${type}:`, err);
  }
};

/**
 * Play a specific sound effect. 
 * Note: Browsers block sound until the first user interaction.
 */
export const playSfx = (type: SfxType) => {
  if (typeof window === 'undefined') return;

  try {
    let audio = audioCache.get(type);
    
    if (!audio) {
      audio = new Audio(SOUND_PATHS[type]);
      audio.volume = 0.5; // Default volume
      audioCache.set(type, audio);
    }
    
    // Reset sound to beginning if it's already playing
    audio.currentTime = 0;
    
    const playPromise = audio.play();
    
    if (playPromise !== undefined) {
      playPromise.catch(error => {
        // Autoplay was prevented
        console.warn(`[SFX] Playback failed for ${type}:`, error.message);
        playFallbackTone(type);
      });
    }
  } catch (err) {
    console.error(`[SFX] Error playing ${type}:`, err);
    playFallbackTone(type);
  }
};
