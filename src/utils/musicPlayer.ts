import { loadSettings, saveSettings } from './storage';

export type MusicStatus = 'idle' | 'playing' | 'paused' | 'autoplay_blocked' | 'missing';

export interface MusicSnapshot {
  status: MusicStatus;
  muted: boolean;
  volume: number;
  wantedPlaying: boolean;
  currentTime: number;
  duration: number;
}

type Listener = (snap: MusicSnapshot) => void;

class UmmKulthumMusicPlayer {
  private audio: HTMLAudioElement | null = null;
  private listeners = new Set<Listener>();
  private status: MusicStatus = 'idle';
  private muted = false;
  private volume = 0.55;
  private wantedPlaying = true;
  private initialized = false;
  private interactionBound = false;

  private getAudioSrc(): string {
    const base = import.meta.env.BASE_URL || './';
    const normalizedBase = base.endsWith('/') ? base : `${base}/`;
    return `${normalizedBase}audio/umm-kulthum.mp3`;
  }

  public init() {
    if (this.initialized || typeof window === 'undefined') return;
    this.initialized = true;

    const settings = loadSettings();
    this.muted = settings.musicMuted;
    this.volume = settings.musicVolume;
    this.wantedPlaying = settings.musicPlayingWanted;

    const audio = new Audio(this.getAudioSrc());
    audio.loop = true;
    audio.preload = 'metadata';
    audio.muted = this.muted;
    audio.volume = this.volume;

    audio.addEventListener('play', () => {
      if (this.status !== 'missing') {
        this.status = 'playing';
        this.emit();
      }
    });

    audio.addEventListener('pause', () => {
      if (this.status === 'playing') {
        this.status = 'paused';
        this.emit();
      }
    });

    audio.addEventListener('timeupdate', () => {
      if (this.status === 'playing') {
        this.emit();
      }
    });

    audio.addEventListener('loadedmetadata', () => {
      if (this.status === 'missing') {
        this.status = 'paused';
      }
      this.emit();
    });

    audio.addEventListener('error', () => {
      this.status = 'missing';
      this.emit();
    });

    this.audio = audio;

    // Bind first user interaction so autoplay starts cleanly when allowed
    if (!this.interactionBound) {
      this.interactionBound = true;
      const onFirstInteract = () => {
        window.removeEventListener('pointerdown', onFirstInteract);
        window.removeEventListener('keydown', onFirstInteract);
        if (this.wantedPlaying && this.status !== 'playing' && this.status !== 'missing') {
          this.play().catch(() => {});
        }
      };
      window.addEventListener('pointerdown', onFirstInteract, { passive: true });
      window.addEventListener('keydown', onFirstInteract, { passive: true });
    }

    this.emit();
  }

  public getSnapshot(): MusicSnapshot {
    return {
      status: this.status,
      muted: this.muted,
      volume: this.volume,
      wantedPlaying: this.wantedPlaying,
      currentTime: this.audio?.currentTime || 0,
      duration: Number.isFinite(this.audio?.duration) ? this.audio?.duration || 0 : 0,
    };
  }

  public subscribe(fn: Listener): () => void {
    this.init();
    this.listeners.add(fn);
    fn(this.getSnapshot());
    return () => {
      this.listeners.delete(fn);
    };
  }

  private emit() {
    const snap = this.getSnapshot();
    for (const fn of this.listeners) {
      fn(snap);
    }
  }

  private persistPrefs() {
    const current = loadSettings();
    saveSettings({
      ...current,
      musicMuted: this.muted,
      musicVolume: this.volume,
      musicPlayingWanted: this.wantedPlaying,
    });
  }

  public async play(): Promise<void> {
    this.init();
    if (!this.audio) return;
    this.wantedPlaying = true;
    this.persistPrefs();

    if (this.status === 'missing') {
      // Retry loading in case file was placed
      this.audio.load();
    }

    try {
      await this.audio.play();
      this.status = 'playing';
      this.emit();
    } catch (err) {
      const name = err instanceof Error ? err.name : '';
      if (name === 'NotAllowedError') {
        this.status = 'autoplay_blocked';
      } else if (this.audio.error || name === 'NotSupportedError') {
        this.status = 'missing';
      } else {
        this.status = 'paused';
      }
      this.emit();
    }
  }

  public pause() {
    this.init();
    this.wantedPlaying = false;
    this.persistPrefs();
    if (this.audio) {
      this.audio.pause();
    }
    if (this.status !== 'missing') {
      this.status = 'paused';
    }
    this.emit();
  }

  public togglePlay() {
    if (this.status === 'playing') {
      this.pause();
    } else {
      void this.play();
    }
  }

  public setMuted(muted: boolean) {
    this.init();
    this.muted = muted;
    if (this.audio) {
      this.audio.muted = muted;
    }
    this.persistPrefs();
    this.emit();
  }

  public toggleMute() {
    this.setMuted(!this.muted);
  }

  public setVolume(vol: number) {
    this.init();
    this.volume = Math.min(1, Math.max(0, vol));
    if (this.audio) {
      this.audio.volume = this.volume;
    }
    this.persistPrefs();
    this.emit();
  }
}

export const musicPlayer = new UmmKulthumMusicPlayer();
