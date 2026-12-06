const TRACK_URL = '/assets/portfolio/audio/background-music.mp3';
const NORMAL_VOLUME = 0.23;
const DUCKED_VOLUME = 0.036;

/**
 * User-controlled looping background soundtrack player with smooth volume fades
 * and automatic ducking while portfolio videos play with sound.
 * Never autoplays without user interaction.
 */
class AmbientAudioEngine {
  private audio: HTMLAudioElement | null = null;
  private isPlaying = false;
  private ducked = false;
  private fadeTimer: number | null = null;

  private ensureAudio(): HTMLAudioElement | null {
    if (typeof window === 'undefined') return null;
    if (!this.audio) {
      const el = new Audio(TRACK_URL);
      el.loop = true;
      el.preload = 'none';
      el.volume = 0;
      this.audio = el;
    }
    return this.audio;
  }

  private clearFade(): void {
    if (this.fadeTimer !== null) {
      window.clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }
  }

  private fadeTo(targetVolume: number, durationMs: number, onComplete?: () => void): void {
    const el = this.audio;
    if (!el) return;
    this.clearFade();

    const startVol = el.volume;
    const diff = targetVolume - startVol;
    if (Math.abs(diff) < 0.005 || durationMs <= 0) {
      el.volume = Math.max(0, Math.min(1, targetVolume));
      onComplete?.();
      return;
    }

    const steps = Math.max(1, Math.round(durationMs / 30));
    let step = 0;
    this.fadeTimer = window.setInterval(() => {
      step += 1;
      const progress = Math.min(1, step / steps);
      el.volume = Math.max(0, Math.min(1, startVol + diff * progress));
      if (progress >= 1) {
        this.clearFade();
        onComplete?.();
      }
    }, 30);
  }

  public async toggle(): Promise<boolean> {
    if (this.isPlaying) {
      this.stop();
      return false;
    }
    return this.start();
  }

  public async start(): Promise<boolean> {
    if (this.isPlaying) return true;
    const el = this.ensureAudio();
    if (!el) return false;

    try {
      el.loop = true;
      await el.play();
      this.isPlaying = true;
      const target = this.ducked ? DUCKED_VOLUME : NORMAL_VOLUME;
      this.fadeTo(target, 1000);
      return true;
    } catch {
      this.isPlaying = false;
      return false;
    }
  }

  public stop(): void {
    if (!this.isPlaying || !this.audio) return;
    this.isPlaying = false;
    const el = this.audio;
    this.fadeTo(0, 350, () => {
      if (!this.isPlaying) {
        el.pause();
      }
    });
  }

  public setDucked(shouldDuck: boolean): void {
    this.ducked = shouldDuck;
    if (!this.isPlaying || !this.audio) return;
    this.fadeTo(shouldDuck ? DUCKED_VOLUME : NORMAL_VOLUME, 450);
  }
}

export const ambientAudio = new AmbientAudioEngine();
