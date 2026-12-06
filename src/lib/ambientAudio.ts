/**
 * Optional, strictly user-triggered ambient cinema pad using Web Audio API.
 * Never autoplays; cleans up nodes gracefully on disable.
 */
class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private oscs: OscillatorNode[] = [];
  private isPlaying = false;

  public async toggle(): Promise<boolean> {
    if (this.isPlaying) {
      this.stop();
      return false;
    }
    await this.start();
    return true;
  }

  public async start(): Promise<void> {
    if (this.isPlaying || typeof window === 'undefined') return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }

    const master = this.ctx.createGain();
    master.gain.setValueAtTime(0.0001, this.ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(0.06, this.ctx.currentTime + 1.4);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(340, this.ctx.currentTime);

    filter.connect(master);
    master.connect(this.ctx.destination);

    // Subtle harmonic cinema pad (D2, A2, E3)
    const freqs = [73.42, 110.0, 164.81];
    this.oscs = freqs.map((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, this.ctx!.currentTime);
      const oscGain = this.ctx!.createGain();
      oscGain.gain.setValueAtTime(idx === 0 ? 0.55 : 0.2, this.ctx!.currentTime);
      osc.connect(oscGain);
      oscGain.connect(filter);
      osc.start();
      return osc;
    });

    this.masterGain = master;
    this.isPlaying = true;
  }

  public stop(): void {
    if (!this.isPlaying || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    try {
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.0001), now);
      this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);
    } catch {
      // Ignore gain ramp errors on rapid teardown
    }

    const activeOscs = [...this.oscs];
    const activeCtx = this.ctx;
    setTimeout(() => {
      activeOscs.forEach((o) => {
        try {
          o.stop();
          o.disconnect();
        } catch {
          // Ignore
        }
      });
      activeCtx.close().catch(() => {});
    }, 450);

    this.oscs = [];
    this.masterGain = null;
    this.ctx = null;
    this.isPlaying = false;
  }
}

export const ambientAudio = new AmbientAudioEngine();
