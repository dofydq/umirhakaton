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
      });
    }
  } catch (err) {
    console.error(`[SFX] Error playing ${type}:`, err);
  }
};
