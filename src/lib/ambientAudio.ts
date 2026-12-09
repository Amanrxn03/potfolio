const TRACK_URL = '/assets/portfolio/audio/background-music.mp3';
const NORMAL_VOLUME = 0.3;
const DUCKED_VOLUME = 0.05;

type AudioListener = (playing: boolean) => void;

/**
 * Looping background soundtrack player at 30% ambient volume with automatic
 * startup on visit, first-gesture browser autoplay unlock fallback, smooth
 * fades, and automatic ducking while portfolio videos play with sound.
 */
class AmbientAudioEngine {
  private audio: HTMLAudioElement | null = null;
  private isPlaying = false;
  private ducked = false;
  private userMuted = false;
  private fadeTimer: number | null = null;
  private listeners = new Set<AudioListener>();
  private unlockArmed = false;

  private ensureAudio(): HTMLAudioElement | null {
    if (typeof window === 'undefined') return null;
    if (!this.audio) {
      const el = new Audio(TRACK_URL);
      el.loop = true;
      el.preload = 'auto';
      el.volume = 0;
      this.audio = el;
    }
    return this.audio;
  }

  private notify(): void {
    this.listeners.forEach((cb) => cb(this.isPlaying));
  }

  public subscribe(listener: AudioListener): () => void {
    this.listeners.add(listener);
    listener(this.isPlaying);
    return () => {
      this.listeners.delete(listener);
    };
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

  private onFirstGesture = (ev: Event): void => {
    const target = ev.target as HTMLElement | null;
    if (target?.closest('[data-audio-toggle]')) {
      return;
    }
    if (this.userMuted || this.isPlaying) {
      this.disarmUnlock();
      return;
    }
    this.start().then((started) => {
      if (started) {
        this.disarmUnlock();
      }
    });
  };

  private armUnlock(): void {
    if (this.unlockArmed || typeof window === 'undefined') return;
    this.unlockArmed = true;
    window.addEventListener('pointerdown', this.onFirstGesture, { capture: true, passive: true });
    window.addEventListener('keydown', this.onFirstGesture, { capture: true, passive: true });
    window.addEventListener('touchstart', this.onFirstGesture, { capture: true, passive: true });
  }

  private disarmUnlock(): void {
    if (!this.unlockArmed || typeof window === 'undefined') return;
    this.unlockArmed = false;
    window.removeEventListener('pointerdown', this.onFirstGesture, { capture: true });
    window.removeEventListener('keydown', this.onFirstGesture, { capture: true });
    window.removeEventListener('touchstart', this.onFirstGesture, { capture: true });
  }

  public initAutoplay(): () => void {
    if (typeof window === 'undefined' || this.userMuted) return () => {};
    let cancelled = false;
    this.start().then((started) => {
      if (!cancelled && !started && !this.userMuted) {
        this.armUnlock();
      }
    });
    return () => {
      cancelled = true;
      this.disarmUnlock();
    };
  }

  public async toggle(): Promise<boolean> {
    if (this.isPlaying) {
      this.stop();
      return false;
    }
    this.userMuted = false;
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
      this.userMuted = false;
      this.disarmUnlock();
      this.notify();
      const target = this.ducked ? DUCKED_VOLUME : NORMAL_VOLUME;
      this.fadeTo(target, 1000);
      return true;
    } catch {
      this.isPlaying = false;
      this.notify();
      return false;
    }
  }

  public stop(): void {
    this.userMuted = true;
    this.disarmUnlock();
    if (!this.isPlaying || !this.audio) {
      this.notify();
      return;
    }
    this.isPlaying = false;
    this.notify();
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
