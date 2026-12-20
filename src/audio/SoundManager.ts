type MusicTrack = 'menu' | 'forest' | 'graveyard' | 'castle' | 'boss' | 'none';

const MUTE_KEY = 'tck_muted';

interface NoteStep {
  freq: number;
  dur: number;
  type?: OscillatorType;
  vol?: number;
  bassFreq?: number;
}

export class SoundManager {
  private static instance: SoundManager;
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private muted = false;
  private currentTrack: MusicTrack = 'none';
  private musicTimer: number | null = null;
  private stepIdx = 0;

  private constructor() {
    try {
      this.muted = localStorage.getItem(MUTE_KEY) === '1';
    } catch {
      this.muted = false;
    }
  }

  public static get(): SoundManager {
    if (!SoundManager.instance) {
      SoundManager.instance = new SoundManager();
    }
    return SoundManager.instance;
  }

  public unlock(): void {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();

      this.musicGain.gain.value = 0.16;
      this.sfxGain.gain.value = 0.32;
      this.masterGain.gain.value = this.muted ? 0 : 1;

      this.musicGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    if (this.currentTrack !== 'none' && this.musicTimer === null) {
      this.startLoop();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    try {
      localStorage.setItem(MUTE_KEY, this.muted ? '1' : '0');
    } catch {
      // ignore storage errors
    }
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 1, this.ctx.currentTime, 0.02);
    }
    return this.muted;
  }

  public playMusic(track: MusicTrack): void {
    if (this.currentTrack === track && this.musicTimer !== null) return;
    this.stopMusic();
    this.currentTrack = track;
    this.stepIdx = 0;
    if (track === 'none') return;
    if (this.ctx) {
      this.startLoop();
    }
  }

  public stopMusic(): void {
    if (this.musicTimer !== null) {
      window.clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private getTrackPattern(track: MusicTrack): { tempoMs: number; steps: NoteStep[] } {
    // Frequencies in Hz (medieval minor / harmonic minor flavors)
    const D3 = 146.83, E3 = 164.81, F3 = 174.61, G3 = 196.0, A3 = 220.0, Bb3 = 233.08, C4 = 261.63, Cs4 = 277.18;
    const D4 = 293.66, E4 = 329.63, F4 = 349.23, G4 = 392.0, A4 = 440.0, Bb4 = 466.16, C5 = 523.25, Cs5 = 554.37, D5 = 587.33, E5 = 659.25, F5 = 698.46;
    const D2 = 73.42, E2 = 82.41, F2 = 87.31, G2 = 98.0, A2 = 110.0, Bb2 = 116.54, C3 = 130.81;

    switch (track) {
      case 'menu':
        return {
          tempoMs: 360,
          steps: [
            { freq: D4, dur: 0.34, bassFreq: D3, type: 'triangle', vol: 0.45 },
            { freq: F4, dur: 0.34, type: 'triangle', vol: 0.35 },
            { freq: A4, dur: 0.34, type: 'triangle', vol: 0.45 },
            { freq: D5, dur: 0.34, type: 'triangle', vol: 0.4 },
            { freq: Cs5, dur: 0.34, bassFreq: A2, type: 'triangle', vol: 0.45 },
            { freq: A4, dur: 0.34, type: 'triangle', vol: 0.35 },
            { freq: E4, dur: 0.34, type: 'triangle', vol: 0.35 },
            { freq: G4, dur: 0.34, type: 'triangle', vol: 0.35 },
            { freq: F4, dur: 0.34, bassFreq: Bb2, type: 'triangle', vol: 0.45 },
            { freq: D4, dur: 0.34, type: 'triangle', vol: 0.35 },
            { freq: Bb4, dur: 0.34, type: 'triangle', vol: 0.4 },
            { freq: A4, dur: 0.34, type: 'triangle', vol: 0.4 },
            { freq: G4, dur: 0.34, bassFreq: A2, type: 'triangle', vol: 0.42 },
            { freq: F4, dur: 0.34, type: 'triangle', vol: 0.35 },
            { freq: E4, dur: 0.34, type: 'triangle', vol: 0.35 },
            { freq: Cs4, dur: 0.34, type: 'triangle', vol: 0.35 },
          ],
        };
      case 'forest':
        return {
          tempoMs: 240,
          steps: [
            { freq: D4, dur: 0.2, bassFreq: D2, type: 'square', vol: 0.22 },
            { freq: 0, dur: 0.1 },
            { freq: F4, dur: 0.18, type: 'triangle', vol: 0.36 },
            { freq: A4, dur: 0.22, bassFreq: D3, type: 'square', vol: 0.22 },
            { freq: G4, dur: 0.2, bassFreq: G2, type: 'square', vol: 0.2 },
            { freq: F4, dur: 0.18, type: 'triangle', vol: 0.32 },
            { freq: E4, dur: 0.22, bassFreq: A2, type: 'square', vol: 0.22 },
            { freq: A3, dur: 0.18, type: 'triangle', vol: 0.3 },
            { freq: D4, dur: 0.2, bassFreq: D2, type: 'square', vol: 0.22 },
            { freq: F4, dur: 0.18, type: 'triangle', vol: 0.35 },
            { freq: A4, dur: 0.22, bassFreq: F2, type: 'square', vol: 0.22 },
            { freq: C5, dur: 0.22, type: 'triangle', vol: 0.38 },
            { freq: Bb4, dur: 0.22, bassFreq: Bb2, type: 'square', vol: 0.22 },
            { freq: A4, dur: 0.18, type: 'triangle', vol: 0.32 },
            { freq: G4, dur: 0.22, bassFreq: C3, type: 'square', vol: 0.22 },
            { freq: E4, dur: 0.2, type: 'triangle', vol: 0.3 },
          ],
        };
      case 'graveyard':
        return {
          tempoMs: 280,
          steps: [
            { freq: E4, dur: 0.24, bassFreq: E2, type: 'triangle', vol: 0.35 },
            { freq: 0, dur: 0.1 },
            { freq: G4, dur: 0.24, type: 'square', vol: 0.18 },
            { freq: A4, dur: 0.24, bassFreq: F2, type: 'triangle', vol: 0.35 },
            { freq: Bb4, dur: 0.26, bassFreq: E2, type: 'sawtooth', vol: 0.14 },
            { freq: A4, dur: 0.22, type: 'triangle', vol: 0.3 },
            { freq: F4, dur: 0.22, bassFreq: D2, type: 'triangle', vol: 0.32 },
            { freq: Cs4, dur: 0.24, bassFreq: A2, type: 'square', vol: 0.18 },
            { freq: D4, dur: 0.24, bassFreq: D2, type: 'triangle', vol: 0.35 },
            { freq: F4, dur: 0.22, type: 'triangle', vol: 0.3 },
            { freq: E4, dur: 0.24, bassFreq: G2, type: 'square', vol: 0.18 },
            { freq: 0, dur: 0.1 },
            { freq: Cs4, dur: 0.24, bassFreq: A2, type: 'triangle', vol: 0.32 },
            { freq: E4, dur: 0.22, type: 'triangle', vol: 0.28 },
            { freq: A3, dur: 0.26, bassFreq: E2, type: 'triangle', vol: 0.3 },
            { freq: 0, dur: 0.1 },
          ],
        };
      case 'castle':
        return {
          tempoMs: 205,
          steps: [
            { freq: A3, dur: 0.18, bassFreq: A2, type: 'sawtooth', vol: 0.16 },
            { freq: E4, dur: 0.16, type: 'square', vol: 0.18 },
            { freq: F4, dur: 0.18, bassFreq: F2, type: 'sawtooth', vol: 0.16 },
            { freq: E4, dur: 0.16, type: 'square', vol: 0.18 },
            { freq: D4, dur: 0.18, bassFreq: D2, type: 'sawtooth', vol: 0.16 },
            { freq: C4, dur: 0.16, type: 'square', vol: 0.18 },
            { freq: Bb3, dur: 0.18, bassFreq: E2, type: 'sawtooth', vol: 0.16 },
            { freq: Cs4, dur: 0.16, type: 'square', vol: 0.18 },
            { freq: A3, dur: 0.18, bassFreq: A2, type: 'sawtooth', vol: 0.16 },
            { freq: A4, dur: 0.16, type: 'square', vol: 0.2 },
            { freq: G4, dur: 0.18, bassFreq: G2, type: 'sawtooth', vol: 0.16 },
            { freq: F4, dur: 0.16, type: 'square', vol: 0.18 },
            { freq: E4, dur: 0.18, bassFreq: F2, type: 'sawtooth', vol: 0.16 },
            { freq: D4, dur: 0.16, type: 'square', vol: 0.18 },
            { freq: Cs4, dur: 0.18, bassFreq: E2, type: 'sawtooth', vol: 0.18 },
            { freq: E4, dur: 0.16, type: 'triangle', vol: 0.28 },
          ],
        };
      case 'boss':
        return {
          tempoMs: 145,
          steps: [
            { freq: D4, dur: 0.12, bassFreq: D2, type: 'sawtooth', vol: 0.2 },
            { freq: D5, dur: 0.1, type: 'square', vol: 0.18 },
            { freq: A4, dur: 0.12, bassFreq: D2, type: 'sawtooth', vol: 0.16 },
            { freq: Bb4, dur: 0.12, bassFreq: Bb2, type: 'square', vol: 0.2 },
            { freq: A4, dur: 0.12, bassFreq: D2, type: 'sawtooth', vol: 0.18 },
            { freq: F4, dur: 0.1, type: 'square', vol: 0.18 },
            { freq: G4, dur: 0.12, bassFreq: C3, type: 'sawtooth', vol: 0.18 },
            { freq: Cs4, dur: 0.12, bassFreq: A2, type: 'square', vol: 0.2 },
            { freq: D4, dur: 0.12, bassFreq: D2, type: 'sawtooth', vol: 0.2 },
            { freq: F5, dur: 0.1, type: 'square', vol: 0.18 },
            { freq: E5, dur: 0.12, bassFreq: G2, type: 'sawtooth', vol: 0.18 },
            { freq: D5, dur: 0.12, bassFreq: Bb2, type: 'square', vol: 0.2 },
            { freq: Cs5, dur: 0.12, bassFreq: A2, type: 'sawtooth', vol: 0.2 },
            { freq: A4, dur: 0.1, type: 'square', vol: 0.18 },
            { freq: Bb4, dur: 0.12, bassFreq: G2, type: 'sawtooth', vol: 0.18 },
            { freq: Cs5, dur: 0.12, bassFreq: A2, type: 'square', vol: 0.2 },
          ],
        };
      default:
        return { tempoMs: 400, steps: [] };
    }
  }

  private startLoop(): void {
    const tick = () => {
      if (this.currentTrack === 'none') return;
      const pattern = this.getTrackPattern(this.currentTrack);
      if (pattern.steps.length === 0) return;

      if (this.ctx && this.musicGain && this.ctx.state === 'running' && !this.muted) {
        const step = pattern.steps[this.stepIdx % pattern.steps.length];
        const now = this.ctx.currentTime;
        if (step.freq > 0) {
          this.playToneRaw(step.freq, step.dur, step.type ?? 'triangle', step.vol ?? 0.3, this.musicGain, now);
        }
        if (step.bassFreq) {
          this.playToneRaw(step.bassFreq, step.dur * 1.4, 'sawtooth', 0.14, this.musicGain, now);
        }
      }
      this.stepIdx++;
      this.musicTimer = window.setTimeout(tick, pattern.tempoMs);
    };
    tick();
  }

  private playToneRaw(
    freq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    dest: AudioNode,
    startTime: number,
    endFreq?: number
  ): void {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), startTime + duration);
    }
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  private playNoise(duration: number, volume: number, filterFreq: number, endFilterFreq?: number): void {
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const bufferSize = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    const now = this.ctx.currentTime;
    filter.frequency.setValueAtTime(filterFreq, now);
    if (endFilterFreq !== undefined) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(80, endFilterFreq), now + duration);
    }
    filter.Q.value = 1.2;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    source.start(now);
    source.stop(now + duration + 0.01);
  }

  public playJump(): void {
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    this.playToneRaw(220, 0.14, 'square', 0.22, this.sfxGain, now, 520);
    this.playToneRaw(180, 0.11, 'triangle', 0.2, this.sfxGain, now, 420);
  }

  public playLand(): void {
    if (!this.ctx || !this.sfxGain || this.muted) return;
    this.playToneRaw(110, 0.06, 'triangle', 0.16, this.sfxGain, this.ctx.currentTime, 55);
  }

  public playSword(): void {
    if (!this.ctx || !this.sfxGain || this.muted) return;
    this.playNoise(0.14, 0.42, 2200, 480);
    this.playToneRaw(340, 0.09, 'sawtooth', 0.14, this.sfxGain, this.ctx.currentTime, 120);
  }

  public playEnemyHit(): void {
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    this.playNoise(0.08, 0.45, 900, 260);
    this.playToneRaw(190, 0.11, 'square', 0.26, this.sfxGain, now, 75);
  }

  public playEnemyDeath(): void {
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    this.playNoise(0.24, 0.4, 1200, 180);
    this.playToneRaw(260, 0.1, 'sawtooth', 0.24, this.sfxGain, now, 95);
    this.playToneRaw(180, 0.18, 'square', 0.2, this.sfxGain, now + 0.08, 55);
  }

  public playPlayerHurt(): void {
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    this.playToneRaw(240, 0.12, 'sawtooth', 0.34, this.sfxGain, now, 90);
    this.playToneRaw(170, 0.16, 'square', 0.28, this.sfxGain, now + 0.06, 65);
    this.playNoise(0.12, 0.3, 600, 200);
  }

  public playCoin(): void {
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    this.playToneRaw(880, 0.07, 'square', 0.18, this.sfxGain, now);
    this.playToneRaw(1318.5, 0.14, 'square', 0.18, this.sfxGain, now + 0.065);
  }

  public playPotion(): void {
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => {
      this.playToneRaw(f, 0.16, 'triangle', 0.28, this.sfxGain!, now + i * 0.065);
    });
  }

  public playCrateBreak(): void {
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    this.playNoise(0.18, 0.5, 650, 140);
    this.playToneRaw(140, 0.12, 'triangle', 0.28, this.sfxGain, now, 50);
  }

  public playCheckpoint(): void {
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    const notes = [392, 493.88, 587.33, 783.99];
    notes.forEach((f, i) => {
      this.playToneRaw(f, 0.28, 'triangle', 0.28, this.sfxGain!, now + i * 0.075);
    });
  }

  public playArrow(): void {
    if (!this.ctx || !this.sfxGain || this.muted) return;
    this.playNoise(0.09, 0.28, 2800, 900);
    this.playToneRaw(520, 0.08, 'triangle', 0.14, this.sfxGain, this.ctx.currentTime, 220);
  }

  public playMagic(): void {
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    this.playToneRaw(620, 0.18, 'sine', 0.22, this.sfxGain, now, 280);
    this.playToneRaw(420, 0.18, 'triangle', 0.18, this.sfxGain, now + 0.03, 980);
  }

  public playBossEncounter(): void {
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    this.playToneRaw(98, 0.85, 'sawtooth', 0.34, this.sfxGain, now, 65);
    this.playToneRaw(146.83, 0.75, 'sawtooth', 0.28, this.sfxGain, now + 0.12, 110);
    this.playToneRaw(233.08, 0.8, 'square', 0.18, this.sfxGain, now + 0.22, 196);
    this.playNoise(0.6, 0.25, 360, 120);
  }

  public playVictory(): void {
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    const melody = [
      { f: 523.25, t: 0, d: 0.16 },
      { f: 659.25, t: 0.15, d: 0.16 },
      { f: 783.99, t: 0.3, d: 0.16 },
      { f: 1046.5, t: 0.46, d: 0.52 },
      { f: 783.99, t: 0.65, d: 0.18 },
      { f: 1046.5, t: 0.84, d: 0.72 },
    ];
    melody.forEach((n) => {
      this.playToneRaw(n.f, n.d, 'square', 0.2, this.sfxGain!, now + n.t);
      this.playToneRaw(n.f / 2, n.d, 'triangle', 0.24, this.sfxGain!, now + n.t);
    });
  }

  public playDefeat(): void {
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    const notes = [
      { f: 293.66, t: 0, d: 0.28 },
      { f: 277.18, t: 0.26, d: 0.28 },
      { f: 261.63, t: 0.52, d: 0.32 },
      { f: 220, t: 0.82, d: 0.75 },
    ];
    notes.forEach((n) => {
      this.playToneRaw(n.f, n.d, 'sawtooth', 0.2, this.sfxGain!, now + n.t);
    });
  }

  public playClick(): void {
    if (!this.ctx || !this.sfxGain || this.muted) return;
    this.playToneRaw(660, 0.05, 'triangle', 0.2, this.sfxGain, this.ctx.currentTime, 440);
  }
}
