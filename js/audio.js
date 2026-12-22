// Procedural Pentatonic Note-Key Sound Engine (Color -> Musical Note: Do, Re, Mi, Sol, La)
// Synced with WeChat Mini Game edition; powered by Web Audio API

import { platform } from './web_platform.js';

export const COLOR_NOTES = [
  523.25, // 0: Do (C5)
  587.33, // 1: Re (D5)
  659.25, // 2: Mi (E5)
  783.99, // 3: Sol (G5)
  880.00  // 4: La (A5)
];

const PENTATONIC_SCALE = [
  523.25, 587.33, 659.25, 783.99, 880.00,
  1046.50, 1174.66, 1318.51, 1567.98, 1760.00
];

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensureContext() {
    if (this.muted) return null;
    if (!this.ctx) {
      this.ctx = platform.createAudioContext();
    }
    if (this.ctx && this.ctx.state === 'suspended' && this.ctx.resume) {
      this.ctx.resume().catch?.(() => {});
    }
    return this.ctx;
  }

  suspend() {
    if (this.ctx && this.ctx.suspend) this.ctx.suspend().catch?.(() => {});
  }

  resume() {
    if (!this.muted && this.ctx && this.ctx.resume) this.ctx.resume().catch?.(() => {});
  }

  toggleMute() {
    this.muted = !this.muted;
    return !this.muted;
  }

  playTone(freq, {
    duration = 0.48,
    type = 'sine',
    volume = 0.13,
    delay = 0,
    attack = 0.008,
    harmonic = 2,
    harmonicVol = 0.036
  } = {}) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + attack);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.03);

      if (harmonic && harmonicVol > 0) {
        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc2.type = 'triangle';
        osc2.frequency.setValueAtTime(freq * harmonic, now);
        gain2.gain.setValueAtTime(0.0001, now);
        gain2.gain.linearRampToValueAtTime(harmonicVol, now + attack);
        gain2.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.62);
        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        osc2.start(now);
        osc2.stop(now + duration * 0.68);
      }
    } catch {
      // Guard against browser autoplay lock
    }
  }

  playColorNote(colorIdx, { octave = 1, volume = 0.11, duration = 0.42, delay = 0 } = {}) {
    const base = COLOR_NOTES[colorIdx % COLOR_NOTES.length] || COLOR_NOTES[0];
    this.playTone(base * octave, {
      duration,
      volume,
      delay,
      type: 'sine',
      attack: 0.006,
      harmonic: 2,
      harmonicVol: volume * 0.32
    });
  }

  playSelect(colorIdx = null) {
    if (colorIdx !== null && colorIdx !== undefined) {
      this.playColorNote(colorIdx, { octave: 1, volume: 0.115, duration: 0.38 });
    } else {
      this.playTone(523.25, { duration: 0.14, volume: 0.07, type: 'sine', harmonicVol: 0.015 });
    }
  }

  playSwap(colorA = null, colorB = null) {
    if (colorA !== null && colorB !== null) {
      this.playColorNote(colorA, { octave: 1, volume: 0.085, duration: 0.24, delay: 0 });
      this.playColorNote(colorB, { octave: 1, volume: 0.095, duration: 0.28, delay: 0.055 });
    } else {
      this.playTone(392, { duration: 0.11, volume: 0.065, type: 'triangle', harmonicVol: 0 });
      this.playTone(493.88, { duration: 0.13, delay: 0.045, volume: 0.065, type: 'sine', harmonicVol: 0 });
    }
  }

  playInvalid() {
    this.playTone(210, { duration: 0.14, volume: 0.07, type: 'triangle', harmonicVol: 0 });
    this.playTone(172, { duration: 0.16, delay: 0.06, volume: 0.065, type: 'triangle', harmonicVol: 0 });
  }

  playStoneMechanism(pitchBoost = 0) {
    this.playTone(148 + pitchBoost * 16, { duration: 0.17, volume: 0.11, type: 'triangle', harmonic: 1.5, harmonicVol: 0.025 });
    this.playTone(610 + pitchBoost * 45, { duration: 0.08, delay: 0.08, volume: 0.065, type: 'sine', harmonicVol: 0.015 });
  }

  playMatch(combo = 1, isIllusion = false, matchedColors = [0]) {
    const primary = (matchedColors && matchedColors.length > 0) ? matchedColors[0] : 0;
    const rootIdx = (primary + Math.min(4, combo - 1)) % COLOR_NOTES.length;
    const base = PENTATONIC_SCALE[Math.min(PENTATONIC_SCALE.length - 3, rootIdx + (combo > 1 ? combo - 1 : 0))];

    const rootFreq = COLOR_NOTES[primary % COLOR_NOTES.length] * (combo >= 3 ? 2 : 1);
    const fifthFreq = rootFreq * 1.5;
    const octFreq = rootFreq * 2;

    this.playTone(rootFreq, { duration: 0.56, delay: 0, volume: 0.125, type: 'sine', harmonic: 2, harmonicVol: 0.038 });
    this.playTone(fifthFreq, { duration: 0.52, delay: 0.055, volume: 0.095, type: 'sine', harmonic: 2, harmonicVol: 0.028 });
    this.playTone(Math.min(2093, octFreq), { duration: 0.62, delay: 0.11, volume: 0.085, type: 'sine', harmonic: 2, harmonicVol: 0.022 });

    if (matchedColors && matchedColors.length > 1) {
      this.playColorNote(matchedColors[1], { octave: combo >= 3 ? 2 : 1, volume: 0.09, duration: 0.58, delay: 0.08 });
    }

    if (isIllusion) {
      const gliss = [base, ...PENTATONIC_SCALE.slice(0, 5)];
      gliss.slice(0, 5).forEach((f, i) => {
        this.playTone(f, {
          duration: 0.88,
          delay: 0.04 + i * 0.048,
          volume: 0.075,
          type: 'sine',
          harmonic: 2,
          harmonicVol: 0.022
        });
      });
    }
  }

  playSpecial() {
    [523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98].forEach((f, i) => {
      this.playTone(f, { duration: 0.72, delay: i * 0.04, volume: 0.095, type: 'triangle', harmonic: 2, harmonicVol: 0.028 });
    });
  }

  playHammer() {
    this.playTone(784, { duration: 0.35, volume: 0.12, type: 'sine', harmonic: 2.5, harmonicVol: 0.04 });
    this.playTone(1046.5, { duration: 0.5, delay: 0.05, volume: 0.1, type: 'sine', harmonic: 2, harmonicVol: 0.03 });
  }

  playCrowShoo() {
    this.playTone(340, { duration: 0.09, volume: 0.075, type: 'sawtooth', harmonicVol: 0 });
    this.playTone(255, { duration: 0.12, delay: 0.065, volume: 0.055, type: 'sawtooth', harmonicVol: 0 });
  }

  playFootstep(stepIndex = 0) {
    const f = COLOR_NOTES[stepIndex % COLOR_NOTES.length] * 0.5;
    this.playTone(f, { duration: 0.22, volume: 0.085, type: 'sine', harmonic: 3, harmonicVol: 0.022 });
  }

  playVictory() {
    [392.0, 523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98].forEach((f, i) => {
      this.playTone(f, { duration: 1.35, delay: i * 0.105, volume: 0.1, type: 'sine', harmonic: 2, harmonicVol: 0.03 });
    });
  }
}

export const sound = new SoundEngine();
