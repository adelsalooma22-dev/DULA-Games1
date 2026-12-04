// Realistic synthesized Egyptian Baladi Café sound engine using Web Audio API

class CafeSoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private sfxVolume = 0.75;
  private ambienceVolume = 0.28;
  private ambienceGain: GainNode | null = null;
  private ambienceSource: AudioBufferSourceNode | null = null;
  private ambienceRunning = false;
  private clinkTimer: ReturnType<typeof setInterval> | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AC) {
        this.ctx = new AC();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock() {
    this.ensureContext();
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (this.ambienceGain && this.ctx) {
      this.ambienceGain.gain.setTargetAtTime(
        muted ? 0 : this.ambienceVolume * 0.14,
        this.ctx.currentTime,
        0.08,
      );
    }
  }

  public setSfxVolume(vol: number) {
    this.sfxVolume = Math.min(1, Math.max(0, vol));
  }

  public setAmbienceVolume(vol: number) {
    this.ambienceVolume = Math.min(1, Math.max(0, vol));
    if (this.ambienceGain && this.ctx) {
      this.ambienceGain.gain.setTargetAtTime(
        this.muted ? 0 : this.ambienceVolume * 0.14,
        this.ctx.currentTime,
        0.08,
      );
    }
  }

  public getState() {
    return {
      muted: this.muted,
      sfxVolume: this.sfxVolume,
      ambienceVolume: this.ambienceVolume,
      ambienceRunning: this.ambienceRunning,
    };
  }

  // Soft Egyptian Baladi café background murmur + occasional tea glass clink
  public startAmbience() {
    if (this.ambienceRunning) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    try {
      const bufferSize = ctx.sampleRate * 3;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        output[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = output[i];
      }

      const source = ctx.createBufferSource();
      source.buffer = noiseBuffer;
      source.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 420;
      filter.Q.value = 0.7;

      const gain = ctx.createGain();
      gain.gain.value = this.muted ? 0 : this.ambienceVolume * 0.14;

      source.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      source.start();

      this.ambienceSource = source;
      this.ambienceGain = gain;
      this.ambienceRunning = true;

      // Occasional subtle tea spoon clink every ~9 seconds
      this.clinkTimer = setInterval(() => {
        if (!this.muted && this.ambienceVolume > 0.05 && Math.random() < 0.55) {
          this.playTeaClink();
        }
      }, 9000);
    } catch {
      // Ignore audio errors on restricted devices
    }
  }

  public stopAmbience() {
    if (this.clinkTimer) {
      clearInterval(this.clinkTimer);
      this.clinkTimer = null;
    }
    if (this.ambienceSource) {
      try {
        this.ambienceSource.stop();
        this.ambienceSource.disconnect();
      } catch {
        // Already stopped
      }
      this.ambienceSource = null;
    }
    this.ambienceGain = null;
    this.ambienceRunning = false;
  }

  private playTeaClink() {
    const ctx = this.ensureContext();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(2950 + Math.random() * 220, now);
    g.gain.setValueAtTime(0.018 * this.ambienceVolume, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  // Heavy ivory-on-walnut-wood domino slam!
  public playDominoSlam(heavy = false) {
    if (this.muted || this.sfxVolume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const vol = this.sfxVolume;

    // 1. Deep wooden table thud
    const thud = ctx.createOscillator();
    const thudGain = ctx.createGain();
    thud.type = 'triangle';
    thud.frequency.setValueAtTime(heavy ? 165 : 195, now);
    thud.frequency.exponentialRampToValueAtTime(48, now + 0.11);
    thudGain.gain.setValueAtTime((heavy ? 0.55 : 0.38) * vol, now);
    thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    thud.connect(thudGain);
    thudGain.connect(ctx.destination);
    thud.start(now);
    thud.stop(now + 0.14);

    // 2. Crisp bone/ivory tile clack
    const clack = ctx.createOscillator();
    const clackGain = ctx.createGain();
    clack.type = 'square';
    clack.frequency.setValueAtTime(1180, now);
    clack.frequency.exponentialRampToValueAtTime(390, now + 0.035);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1400;
    clackGain.gain.setValueAtTime(0.24 * vol, now);
    clackGain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
    clack.connect(bp);
    bp.connect(clackGain);
    clackGain.connect(ctx.destination);
    clack.start(now);
    clack.stop(now + 0.05);
  }

  public playTileDraw() {
    if (this.muted || this.sfxVolume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(280, now + 0.06);
    g.gain.setValueAtTime(0.16 * this.sfxVolume, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  public playDiceRoll() {
    if (this.muted || this.sfxVolume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const offsets = [0, 0.055, 0.115, 0.18];
    offsets.forEach((off, idx) => {
      const now = ctx.currentTime + off;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(420 - idx * 45 + Math.random() * 80, now);
      osc.frequency.exponentialRampToValueAtTime(120, now + 0.035);
      g.gain.setValueAtTime((0.22 - idx * 0.04) * this.sfxVolume, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.045);
    });
  }

  public playCardSnap(isBasra = false) {
    if (this.muted || this.sfxVolume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(isBasra ? 680 : 340, now);
    osc.frequency.exponentialRampToValueAtTime(isBasra ? 1020 : 140, now + 0.09);
    g.gain.setValueAtTime(0.24 * this.sfxVolume, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  public playTurnChime() {
    if (this.muted || this.sfxVolume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, now);
    osc.frequency.setValueAtTime(783.99, now + 0.07);
    g.gain.setValueAtTime(0.11 * this.sfxVolume, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  public playWinFanfare() {
    if (this.muted || this.sfxVolume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    // Warm Hijaz/Maqam inspired celebratory arpeggio
    const notes = [293.66, 369.99, 440.0, 587.33, 739.99];
    notes.forEach((freq, i) => {
      const start = ctx.currentTime + i * 0.085;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      g.gain.setValueAtTime(0.2 * this.sfxVolume, start);
      g.gain.exponentialRampToValueAtTime(0.001, start + 0.42);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.45);
    });
  }
}

export const soundEngine = new CafeSoundEngine();
