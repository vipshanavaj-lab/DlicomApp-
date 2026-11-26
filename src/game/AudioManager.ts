export type MusicTheme = 'menu' | 'adventure' | 'cave' | 'sky' | 'castle' | 'powerup';

const NOTE_FREQ: Record<string, number> = {
  C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.0, A3: 220.0, Bb3: 233.08, B3: 246.94,
  C4: 261.63, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.0, Ab4: 415.3, A4: 440.0, Bb4: 466.16, B4: 493.88,
  C5: 523.25, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, Ab5: 830.61, A5: 880.0, B5: 987.77,
  C6: 1046.5, D6: 1174.66, E6: 1318.51, G6: 1567.98,
};

interface MelodyPattern {
  tempoMs: number;
  lead: (string | null)[];
  bass: (string | null)[];
  wave: OscillatorType;
}

const THEMES: Record<MusicTheme, MelodyPattern> = {
  menu: {
    tempoMs: 185,
    wave: 'triangle',
    lead: ['E5', null, 'G5', 'A5', 'G5', null, 'E5', 'D5', 'C5', null, 'D5', 'E5', 'G5', null, 'E5', null, 'A5', null, 'G5', 'E5', 'D5', null, 'C5', 'D5', 'E5', null, 'G5', 'E5', 'C5', null, null, null],
    bass: ['C3', null, 'G3', null, 'C3', null, 'G3', null, 'A3', null, 'E3', null, 'F3', null, 'G3', null, 'F3', null, 'C3', null, 'G3', null, 'D3', null, 'C3', null, 'G3', null, 'C3', null, null, null],
  },
  adventure: {
    tempoMs: 155,
    wave: 'square',
    lead: ['E5', 'E5', null, 'E5', null, 'C5', 'E5', null, 'G5', null, null, null, 'G4', null, null, null, 'C5', null, null, 'G4', null, null, 'E4', null, null, 'A4', null, 'B4', null, 'Bb4', 'A4', null, 'G4', 'E5', 'G5', 'A5', null, 'F5', 'G5', null, 'E5', null, 'C5', 'D5', 'B4', null, null, null],
    bass: ['C3', null, 'G3', null, 'C3', null, 'G3', null, 'G3', null, 'D3', null, 'G3', null, 'D3', null, 'C3', null, 'G3', null, 'E3', null, 'C3', null, 'F3', null, 'G3', null, 'A3', null, 'G3', null, 'C3', null, 'G3', null, 'F3', null, 'G3', null, 'C3', null, 'G3', null, 'G3', null, null, null],
  },
  cave: {
    tempoMs: 210,
    wave: 'sine',
    lead: ['A4', null, 'C5', null, 'E5', null, 'Eb5', null, 'D5', null, 'C5', null, 'B4', null, 'A4', null, 'F4', null, 'A4', null, 'C5', null, 'B4', null, 'E4', null, 'Ab4', null, 'B4', null, null, null],
    bass: ['A3', null, null, 'E3', 'A3', null, null, 'E3', 'F3', null, null, 'C3', 'E3', null, null, 'B3', 'D3', null, null, 'A3', 'D3', null, null, 'A3', 'E3', null, null, 'B3', 'E3', null, null, null],
  },
  sky: {
    tempoMs: 165,
    wave: 'triangle',
    lead: ['G5', null, 'E5', 'G5', 'A5', null, 'G5', null, 'F5', 'E5', 'D5', 'E5', 'F5', null, null, null, 'A5', null, 'F5', 'A5', 'B5', null, 'A5', null, 'G5', 'F5', 'E5', 'D5', 'C5', null, null, null],
    bass: ['C3', null, 'G3', 'C4', 'C3', null, 'G3', null, 'G3', null, 'D3', 'G3', 'G3', null, 'D3', null, 'F3', null, 'C3', 'F3', 'F3', null, 'C3', null, 'G3', null, 'D3', 'G3', 'C3', null, null, null],
  },
  castle: {
    tempoMs: 140,
    wave: 'sawtooth',
    lead: ['E4', 'G4', 'B4', 'E5', 'Eb5', 'B4', 'G4', 'B4', 'C5', 'E5', 'G5', 'Fs5', 'E5', 'D5', 'B4', null, 'A4', 'C5', 'E5', 'A5', 'G5', 'E5', 'C5', 'E5', 'B4', 'Eb5', 'Fs5', 'B5', 'B5', null, null, null],
    bass: ['E3', 'E3', 'B3', 'E3', 'E3', 'E3', 'B3', 'E3', 'C3', 'C3', 'G3', 'C3', 'B3', 'B3', 'Fs4', 'B3', 'A3', 'A3', 'E3', 'A3', 'A3', 'A3', 'E3', 'A3', 'B3', 'B3', 'B3', 'B3', 'E3', null, null, null],
  },
  powerup: {
    tempoMs: 112,
    wave: 'triangle',
    lead: [
      'C5', 'E5', 'G5', 'C6', 'G5', 'C6', 'E6', 'G6',
      'F5', 'A5', 'C6', 'D6', 'C6', 'A5', 'G5', 'E5',
      'D5', 'G5', 'B5', 'D6', 'B5', 'G5', 'A5', 'B5',
      'C6', 'E6', 'G6', 'E6', 'C6', 'G5', 'E5', 'G5',
    ],
    bass: [
      'C3', 'C4', 'G3', 'C4', 'C3', 'C4', 'G3', 'C4',
      'F3', 'F4', 'C4', 'F4', 'F3', 'F4', 'C4', 'F4',
      'G3', 'G4', 'D4', 'G4', 'G3', 'G4', 'D4', 'G4',
      'C3', 'C4', 'G3', 'C4', 'G3', 'G4', 'E3', 'G3',
    ],
  },
};

export class AudioManager {
  private ctx: AudioContext | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private voiceGain: GainNode | null = null;
  private soundEnabled = true;
  private musicVol = 0.55;
  private sfxVol = 0.75;
  private musicTimer: number | null = null;
  private stepIdx = 0;
  private activeTheme: MusicTheme = 'menu';
  private isMusicPlaying = false;

  private rawPowerUpWav: ArrayBuffer | null = null;
  private powerUpVoiceBuffer: AudioBuffer | null = null;
  private voiceFetchPromise: Promise<void> | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.voiceGain = this.ctx.createGain();
      this.applyCurrentGains(true);
      this.musicGain.connect(this.ctx.destination);
      this.sfxGain.connect(this.ctx.destination);
      this.voiceGain.connect(this.ctx.destination);

      if (this.rawPowerUpWav && !this.powerUpVoiceBuffer) {
        void this.decodeCachedVoiceWav();
      }
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private applyCurrentGains(immediate = false): void {
    if (!this.ctx) return;
    const effectiveMusic = this.soundEnabled ? this.musicVol * 0.22 : 0;
    const effectiveSfx = this.soundEnabled ? this.sfxVol * 0.45 : 0;
    const effectiveVoice = this.soundEnabled ? Math.max(0.35, this.sfxVol) * 0.95 : 0;

    if (immediate) {
      if (this.musicGain) this.musicGain.gain.value = effectiveMusic;
      if (this.sfxGain) this.sfxGain.gain.value = effectiveSfx;
      if (this.voiceGain) this.voiceGain.gain.value = effectiveVoice;
    } else {
      const t = this.ctx.currentTime;
      if (this.musicGain) this.musicGain.gain.setTargetAtTime(effectiveMusic, t, 0.04);
      if (this.sfxGain) this.sfxGain.gain.setTargetAtTime(effectiveSfx, t, 0.04);
      if (this.voiceGain) this.voiceGain.gain.setTargetAtTime(effectiveVoice, t, 0.03);
    }
  }

  public unlock(): void {
    this.ensureContext();
    void this.preloadPowerUpVoice();
  }

  public setSoundEnabled(enabled: boolean): void {
    this.soundEnabled = enabled;
    this.applyCurrentGains(false);
    if (!enabled && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  public setVolumes(music: number, sfx: number): void {
    this.musicVol = Math.max(0, Math.min(1, music));
    this.sfxVol = Math.max(0, Math.min(1, sfx));
    this.applyCurrentGains(false);
  }

  private async decodeCachedVoiceWav(): Promise<void> {
    if (!this.ctx || !this.rawPowerUpWav || this.powerUpVoiceBuffer) return;
    try {
      const copy = this.rawPowerUpWav.slice(0);
      this.powerUpVoiceBuffer = await this.ctx.decodeAudioData(copy);
    } catch {
      // Ignore decode failure gracefully
    }
  }

  public async preloadPowerUpVoice(): Promise<void> {
    if (typeof window === 'undefined' || typeof fetch !== 'function') return;
    if (this.powerUpVoiceBuffer || this.rawPowerUpWav) {
      if (this.ctx && !this.powerUpVoiceBuffer) {
        await this.decodeCachedVoiceWav();
      }
      return;
    }
    if (this.voiceFetchPromise) {
      return this.voiceFetchPromise;
    }

    this.voiceFetchPromise = (async () => {
      try {
        const res = await fetch('/api/powerup-voice?v=3', { cache: 'no-store' });
        if (!res.ok) return;
        const contentType = res.headers.get('content-type') || '';
        if (!contentType.includes('audio')) return;
        const buf = await res.arrayBuffer();
        if (buf.byteLength < 64) return;
        this.rawPowerUpWav = buf;
        if (this.ctx) {
          await this.decodeCachedVoiceWav();
        }
      } catch {
        // Fallback speech will handle offline/unavailable TTS
      } finally {
        this.voiceFetchPromise = null;
      }
    })();

    return this.voiceFetchPromise;
  }

  public startMusic(theme: MusicTheme): void {
    if (this.activeTheme !== theme) {
      this.activeTheme = theme;
      this.stepIdx = 0;
    }
    if (this.isMusicPlaying) {
      this.restartMusicLoop();
      return;
    }
    this.isMusicPlaying = true;
    this.restartMusicLoop();
  }

  public stopMusic(): void {
    this.isMusicPlaying = false;
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private restartMusicLoop(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    const pattern = THEMES[this.activeTheme];
    this.musicTimer = window.setInterval(() => {
      if (!this.isMusicPlaying || !this.soundEnabled || this.musicVol <= 0.01) return;
      const ctx = this.ctx;
      if (!ctx || ctx.state !== 'running' || !this.musicGain) return;

      const pat = THEMES[this.activeTheme];
      const len = pat.lead.length;
      const idx = this.stepIdx % len;
      this.stepIdx = (this.stepIdx + 1) % len;

      const now = ctx.currentTime;
      const dur = (pat.tempoMs / 1000) * 0.86;

      const leadNote = pat.lead[idx];
      if (leadNote && NOTE_FREQ[leadNote]) {
        const leadBoost = this.activeTheme === 'powerup' ? 0.34 : 0.28;
        this.playMusicTone(NOTE_FREQ[leadNote], now, dur, pat.wave, leadBoost);
      }

      const bassNote = pat.bass[idx];
      if (bassNote && NOTE_FREQ[bassNote]) {
        this.playMusicTone(NOTE_FREQ[bassNote], now, dur * 1.08, 'triangle', 0.35);
      }
    }, pattern.tempoMs);
  }

  private playMusicTone(
    freq: number,
    startTime: number,
    duration: number,
    type: OscillatorType,
    gainScale: number
  ): void {
    if (!this.ctx || !this.musicGain) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    g.gain.setValueAtTime(0.001, startTime);
    g.gain.linearRampToValueAtTime(gainScale, startTime + 0.014);
    g.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
    osc.connect(g);
    g.connect(this.musicGain);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  private playSfxTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType,
    volume = 0.5,
    delay = 0
  ): void {
    if (!this.soundEnabled || this.sfxVol <= 0.01) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, start);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), start + duration);
    }
    g.gain.setValueAtTime(0.001, start);
    g.gain.linearRampToValueAtTime(volume, start + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, start + duration);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  public playJump(): void {
    this.playSfxTone(260, 620, 0.16, 'square', 0.36);
  }

  public playDoubleJump(): void {
    this.playSfxTone(420, 880, 0.18, 'triangle', 0.45);
    this.playSfxTone(640, 1080, 0.14, 'sine', 0.32, 0.04);
  }

  public playCoin(bonus = false): void {
    if (bonus) {
      this.playSfxTone(784, 784, 0.08, 'triangle', 0.5, 0);
      this.playSfxTone(988, 988, 0.08, 'triangle', 0.5, 0.07);
      this.playSfxTone(1175, 1175, 0.1, 'triangle', 0.5, 0.14);
      this.playSfxTone(1568, 1568, 0.24, 'triangle', 0.55, 0.21);
    } else {
      this.playSfxTone(987.77, 987.77, 0.07, 'square', 0.32, 0);
      this.playSfxTone(1318.51, 1318.51, 0.22, 'square', 0.36, 0.065);
    }
  }

  public playBlockPowerTrigger(): void {
    // Energetic crystalline chime when question block shakes and launches the DlicomApp symbol
    this.playSfxTone(220, 440, 0.12, 'triangle', 0.45, 0);
    this.playSfxTone(523.25, 659.25, 0.11, 'sine', 0.42, 0.03);
    this.playSfxTone(783.99, 1046.5, 0.16, 'triangle', 0.44, 0.09);
    this.playSfxTone(1046.5, 1567.98, 0.22, 'sine', 0.36, 0.15);
  }

  public playPowerUpCollect(): void {
    // Crisp energetic burst that lifts into the DlicomApp! voice without masking its attack
    this.playSfxTone(220, 960, 0.16, 'sine', 0.34, 0);
    this.playSfxTone(523.25, 659.25, 0.08, 'triangle', 0.28, 0.0);
    this.playSfxTone(783.99, 1046.5, 0.09, 'triangle', 0.26, 0.06);
    this.playSfxTone(1318.51, 1567.98, 0.28, 'sine', 0.22, 0.72);
  }

  public playPowerUpVoice(): void {
    if (!this.soundEnabled) return;
    const ctx = this.ensureContext();

    // Duck background music cleanly so the "DlicomApp!" announcement cuts through immediately
    if (ctx && this.musicGain && this.musicVol > 0.01) {
      const now = ctx.currentTime;
      const normalMusic = this.musicVol * 0.22;
      this.musicGain.gain.cancelScheduledValues(now);
      this.musicGain.gain.setValueAtTime(normalMusic, now);
      this.musicGain.gain.linearRampToValueAtTime(normalMusic * 0.14, now + 0.025);
      this.musicGain.gain.setValueAtTime(normalMusic * 0.14, now + 0.95);
      this.musicGain.gain.linearRampToValueAtTime(normalMusic, now + 1.35);
    }

    if (ctx && this.voiceGain && this.powerUpVoiceBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.powerUpVoiceBuffer;
      src.connect(this.voiceGain);
      src.start(ctx.currentTime + 0.015);
      return;
    }

    if (ctx && this.voiceGain && this.rawPowerUpWav) {
      void this.decodeCachedVoiceWav().then(() => {
        if (this.soundEnabled && this.ctx && this.voiceGain && this.powerUpVoiceBuffer) {
          const src = this.ctx.createBufferSource();
          src.buffer = this.powerUpVoiceBuffer;
          src.connect(this.voiceGain);
          src.start(this.ctx.currentTime + 0.015);
        } else {
          this.speakNaturalFallback();
        }
      });
      return;
    }

    // Fetch Gemini TTS in background for subsequent pickups and use natural fallback right now
    void this.preloadPowerUpVoice();
    this.speakNaturalFallback();
  }

  private speakNaturalFallback(): void {
    if (!this.soundEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }
    try {
      const synth = window.speechSynthesis;
      synth.cancel();
      const utter = new SpeechSynthesisUtterance('DlicomApp!');
      const voices = synth.getVoices();
      const preferred =
        voices.find(
          (v) =>
            v.lang.startsWith('en') &&
            /natural|neural|google|samantha|daniel|aria|jenny|karen/i.test(v.name)
        ) ?? voices.find((v) => v.lang.startsWith('en'));
      if (preferred) utter.voice = preferred;
      utter.rate = 1.05;
      utter.pitch = 1.08;
      utter.volume = Math.min(1, Math.max(0.4, this.sfxVol));
      synth.speak(utter);
    } catch {
      // Ignore speech synthesis errors cleanly
    }
  }

  public playStomp(): void {
    this.playSfxTone(320, 110, 0.12, 'sawtooth', 0.42);
    this.playSfxTone(540, 760, 0.1, 'triangle', 0.35, 0.05);
  }

  public playBlockBump(): void {
    this.playSfxTone(190, 120, 0.1, 'triangle', 0.42);
  }

  public playBlockBreak(): void {
    this.playSfxTone(260, 90, 0.16, 'sawtooth', 0.45);
    this.playSfxTone(180, 65, 0.18, 'square', 0.35, 0.03);
  }

  public playCheckpoint(): void {
    this.playSfxTone(523.25, 523.25, 0.09, 'triangle', 0.45, 0);
    this.playSfxTone(659.25, 659.25, 0.09, 'triangle', 0.45, 0.08);
    this.playSfxTone(783.99, 783.99, 0.09, 'triangle', 0.45, 0.16);
    this.playSfxTone(1046.5, 1046.5, 0.28, 'triangle', 0.5, 0.24);
  }

  public playHurt(): void {
    this.playSfxTone(340, 110, 0.28, 'sawtooth', 0.48);
    this.playSfxTone(220, 80, 0.28, 'square', 0.35, 0.06);
  }

  public playLevelComplete(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    const times = [0, 0.11, 0.22, 0.33, 0.48, 0.6];
    const durs = [0.1, 0.1, 0.1, 0.14, 0.1, 0.45];
    notes.forEach((n, i) => {
      this.playSfxTone(n, n, durs[i], 'triangle', 0.5, times[i]);
    });
  }

  public playGameOver(): void {
    const notes = [392.0, 349.23, 329.63, 261.63];
    notes.forEach((n, i) => {
      this.playSfxTone(n, n * 0.94, i === 3 ? 0.45 : 0.2, 'sawtooth', 0.35, i * 0.22);
    });
  }

  public playBossHit(): void {
    this.playSfxTone(210, 82, 0.18, 'sawtooth', 0.48);
    this.playSfxTone(480, 680, 0.12, 'triangle', 0.36, 0.03);
  }

  public playBossDefeat(): void {
    const notes = [392.0, 523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((n, i) => {
      this.playSfxTone(n, n * 1.03, i === 5 ? 0.42 : 0.14, 'triangle', 0.52, i * 0.09);
    });
  }

  public playShoot(): void {
    this.playSfxTone(740, 320, 0.12, 'sine', 0.25);
  }

  public playPlatformWarning(): void {
    this.playSfxTone(880, 660, 0.06, 'sine', 0.14);
  }

  public playClick(): void {
    this.playSfxTone(680, 820, 0.05, 'triangle', 0.28);
  }
}

export const audioManager = new AudioManager();
