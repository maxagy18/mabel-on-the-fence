// Procedural Web Audio sound effects & background music for Mabel on the Fence
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.master = null;
    this.sfxGain = null;
    this.musicGain = null;

    // Background music scheduler state
    this.musicPlaying = false;
    this.musicPaused = false;
    this.musicTimer = null;
    this.nextNoteTime = 0;
    this.stepIndex = 0;

    // Auto-unlock audio on any user gesture (including iOS Safari touchend)
    const autoUnlock = () => this.unlock();
    window.addEventListener('pointerdown', autoUnlock, { passive: true });
    window.addEventListener('keydown', autoUnlock, { passive: true });
    window.addEventListener('touchstart', autoUnlock, { passive: true });
    window.addEventListener('touchend', autoUnlock, { passive: true });
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();

      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -14;
      compressor.knee.value = 18;
      compressor.ratio.value = 6;
      compressor.attack.value = 0.004;
      compressor.release.value = 0.15;
      compressor.connect(this.ctx.destination);

      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.82;
      this.master.connect(compressor);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 1.0;
      this.sfxGain.connect(this.master);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.42;
      this.musicGain.connect(this.master);
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master && this.ctx) {
      this.master.gain.setValueAtTime(muted ? 0 : 0.82, this.ctx.currentTime);
    }
  }

  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  // --- Background Music (Upbeat Cozy-Funky Backyard Groove) ---
  startMusic() {
    this.unlock();
    if (!this.ctx) return;
    this.musicPaused = false;
    if (this.musicGain) {
      this.musicGain.gain.setValueAtTime(0.42, this.ctx.currentTime);
    }
    if (this.musicPlaying) return;

    this.musicPlaying = true;
    this.stepIndex = 0;
    this.nextNoteTime = this.ctx.currentTime + 0.04;
    this.musicTimer = setInterval(() => this._scheduleMusic(), 35);
  }

  setMusicPaused(paused) {
    this.musicPaused = paused;
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(paused ? 0.06 : 0.42, this.ctx.currentTime, 0.08);
    }
  }

  stopMusic() {
    this.musicPlaying = false;
    this.musicPaused = false;
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  _scheduleMusic() {
    if (!this.musicPlaying || !this.ctx || !this.musicGain) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
      return;
    }
    if (this.ctx.state !== 'running') return;

    const now = this.ctx.currentTime;
    // Keep scheduler synced if tab was backgrounded or just resumed
    if (this.nextNoteTime < now - 0.12) {
      this.nextNoteTime = now + 0.02;
    }

    const stepDur = 0.145;
    const lookahead = 0.16;

    const bassLine = [
      130.81, 0, 164.81, 0, 196.0, 0, 164.81, 146.83,
      110.0, 0, 130.81, 0, 164.81, 0, 146.83, 0,
      174.61, 0, 220.0, 0, 196.0, 0, 174.61, 164.81,
      196.0, 0, 146.83, 0, 164.81, 0, 146.83, 0
    ];

    const melody = [
      523.25, 0, 659.25, 783.99, 0, 659.25, 587.33, 523.25,
      440.0, 0, 523.25, 659.25, 0, 587.33, 523.25, 0,
      698.46, 0, 659.25, 587.33, 523.25, 0, 587.33, 659.25,
      783.99, 0, 659.25, 587.33, 523.25, 0, 0, 0
    ];

    const chords = {
      0: [261.63, 329.63, 392.0],
      8: [220.0, 261.63, 329.63],
      16: [174.61, 220.0, 261.63],
      24: [196.0, 246.94, 293.66]
    };

    while (this.nextNoteTime < now + lookahead) {
      const t = this.nextNoteTime;
      const step = this.stepIndex % 32;

      if (!this.muted && !this.musicPaused) {
        const bFreq = bassLine[step];
        if (bFreq > 0) {
          this._musicTone({ type: 'triangle', freq: bFreq, time: t, dur: stepDur * 1.4, gain: 0.5 });
        }

        const mFreq = melody[step];
        if (mFreq > 0) {
          this._musicTone({ type: 'sine', freq: mFreq, time: t, dur: stepDur * 1.15, gain: 0.34 });
          this._musicTone({ type: 'triangle', freq: mFreq * 2, time: t, dur: stepDur * 0.45, gain: 0.08 });
        }

        if (chords[step]) {
          for (const cFreq of chords[step]) {
            this._musicTone({ type: 'sine', freq: cFreq, time: t, dur: stepDur * 3.2, gain: 0.14 });
          }
        }

        if (step % 4 === 0) {
          this._musicKick(t);
        } else if (step % 2 === 1) {
          this._musicHat(t, step % 4 === 3 ? 0.12 : 0.065);
        }
      }

      this.nextNoteTime += stepDur;
      this.stepIndex = (this.stepIndex + 1) % 32;
    }
  }

  _musicTone({ type, freq, time, dur, gain }) {
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, time);
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(gain, time + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    osc.connect(g);
    g.connect(this.musicGain);
    osc.start(time);
    osc.stop(time + dur + 0.02);
  }

  _musicKick(time) {
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(125, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.09);
    g.gain.setValueAtTime(0.36, time);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.11);
    osc.connect(g);
    g.connect(this.musicGain);
    osc.start(time);
    osc.stop(time + 0.12);
  }

  _musicHat(time, gain) {
    const dur = 0.032;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;

    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(5800, time);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gain, time);
    g.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    src.connect(hp);
    hp.connect(g);
    g.connect(this.musicGain);
    src.start(time);
  }

  // --- SFX Helpers ---
  _ensureReady() {
    if (this.muted) return false;
    this.unlock();
    return Boolean(this.ctx && this.sfxGain);
  }

  _tone({ type = 'sine', freqStart = 440, freqEnd = 440, duration = 0.12, gain = 0.35, delay = 0 }) {
    if (!this._ensureReady()) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    }
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(gain, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  _noise({ duration = 0.08, gain = 0.22, filterFreq = 1400, delay = 0 }) {
    if (!this._ensureReady()) return;
    const now = this.ctx.currentTime + delay;
    const bufferSize = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, now);
    filter.Q.value = 1.0;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gain, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(g);
    g.connect(this.sfxGain);
    src.start(now);
  }

  jump() {
    this._tone({ type: 'triangle', freqStart: 240, freqEnd: 560, duration: 0.14, gain: 0.42 });
    this._tone({ type: 'sine', freqStart: 340, freqEnd: 700, duration: 0.1, gain: 0.22, delay: 0.02 });
  }

  doubleJump() {
    this._noise({ duration: 0.09, gain: 0.18, filterFreq: 1900 });
    this._tone({ type: 'sine', freqStart: 440, freqEnd: 920, duration: 0.15, gain: 0.36 });
    this._tone({ type: 'triangle', freqStart: 640, freqEnd: 1020, duration: 0.12, gain: 0.24, delay: 0.04 });
  }

  fart(fatness = 0.3) {
    if (!this._ensureReady()) return;
    const now = this.ctx.currentTime;
    const dur = 0.28 + fatness * 0.12;
    const baseFreq = Math.max(72, 130 - fatness * 42);

    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(baseFreq * 1.2, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.68, now + dur);

    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.frequency.setValueAtTime(30 + Math.random() * 10, now);
    lfoGain.gain.setValueAtTime(26, now);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(640, now);
    filter.frequency.exponentialRampToValueAtTime(240, now + dur);
    filter.Q.value = 2.6;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.55, now + 0.02);
    g.gain.setValueAtTime(0.48, now + dur * 0.65);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc.connect(filter);
    filter.connect(g);
    g.connect(this.sfxGain);

    lfo.start(now);
    osc.start(now);
    lfo.stop(now + dur + 0.02);
    osc.stop(now + dur + 0.02);

    this._noise({ duration: dur * 0.85, gain: 0.28, filterFreq: 460 });
  }

  fastDrop() {
    this._tone({ type: 'sine', freqStart: 440, freqEnd: 170, duration: 0.11, gain: 0.28 });
  }

  land(fatness = 0) {
    const startFreq = Math.max(72, 135 - fatness * 55);
    const endFreq = Math.max(32, 55 - fatness * 22);
    const thudGain = 0.28 + fatness * 0.22;
    this._tone({ type: 'sine', freqStart: startFreq, freqEnd: endFreq, duration: 0.08 + fatness * 0.05, gain: thudGain });
    this._noise({ duration: 0.045 + fatness * 0.03, gain: 0.1 + fatness * 0.1, filterFreq: Math.max(280, 550 - fatness * 220) });
  }

  chompLizard(combo = 1) {
    const pitchBoost = Math.min(1.8, 1 + (combo - 1) * 0.08);
    this._noise({ duration: 0.06, gain: 0.32, filterFreq: 2200 });
    this._tone({ type: 'triangle', freqStart: 380 * pitchBoost, freqEnd: 560 * pitchBoost, duration: 0.11, gain: 0.4 });
    this._tone({ type: 'sine', freqStart: 580 * pitchBoost, freqEnd: 780 * pitchBoost, duration: 0.12, gain: 0.3, delay: 0.05 });
  }

  chompBird(combo = 1) {
    const pitchBoost = Math.min(1.9, 1 + (combo - 1) * 0.08);
    this._noise({ duration: 0.07, gain: 0.3, filterFreq: 2600 });
    this._tone({ type: 'triangle', freqStart: 520 * pitchBoost, freqEnd: 780 * pitchBoost, duration: 0.12, gain: 0.4 });
    this._tone({ type: 'sine', freqStart: 660 * pitchBoost, freqEnd: 1040 * pitchBoost, duration: 0.16, gain: 0.34, delay: 0.055 });
    this._tone({ type: 'sine', freqStart: 880 * pitchBoost, freqEnd: 1320 * pitchBoost, duration: 0.18, gain: 0.28, delay: 0.11 });
  }

  heal() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => {
      this._tone({ type: 'sine', freqStart: f, freqEnd: f * 1.03, duration: 0.18, gain: 0.32, delay: i * 0.06 });
    });
  }

  collectTreat() {
    // Crisp gleaming fish-coin sparkle chime!
    this._tone({ type: 'sine', freqStart: 987.77, freqEnd: 1046.5, duration: 0.08, gain: 0.3 });
    this._tone({ type: 'sine', freqStart: 1318.5, freqEnd: 1396.9, duration: 0.14, gain: 0.32, delay: 0.055 });
    this._tone({ type: 'triangle', freqStart: 1975.5, freqEnd: 2093.0, duration: 0.12, gain: 0.14, delay: 0.085 });
  }

  buySkin() {
    // Celebratory cha-ching + happy 4-note unlock fanfare!
    this._noise({ duration: 0.04, gain: 0.18, filterFreq: 4800 });
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((f, i) => {
      this._tone({ type: 'triangle', freqStart: f, freqEnd: f * 1.01, duration: 0.2, gain: 0.34, delay: i * 0.065 });
      this._tone({ type: 'sine', freqStart: f * 2, freqEnd: f * 2, duration: 0.14, gain: 0.12, delay: i * 0.065 + 0.02 });
    });
  }

  equipSkin() {
    // Cute upbeat purr-chime when swapping cats
    this._tone({ type: 'triangle', freqStart: 440, freqEnd: 660, duration: 0.11, gain: 0.3 });
    this._tone({ type: 'sine', freqStart: 660, freqEnd: 880, duration: 0.14, gain: 0.28, delay: 0.06 });
  }

  cantAfford() {
    // Gentle low double-boop when not enough Fish Treats
    this._tone({ type: 'triangle', freqStart: 220, freqEnd: 185, duration: 0.1, gain: 0.32 });
    this._tone({ type: 'triangle', freqStart: 185, freqEnd: 150, duration: 0.14, gain: 0.32, delay: 0.11 });
  }

  splash() {
    // Juicy bucket-of-water dump splash + bubbly droplets!
    if (!this._ensureReady()) return;
    const now = this.ctx.currentTime;
    const dur = 0.55;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.sin(Math.min(1, i / (len * 0.15)) * Math.PI * 0.5) * Math.pow(1 - i / len, 1.35);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 0.9;
    bp.frequency.setValueAtTime(1600, now);
    bp.frequency.exponentialRampToValueAtTime(520, now + dur);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.75, now);
    g.gain.exponentialRampToValueAtTime(0.01, now + dur);

    src.connect(bp);
    bp.connect(g);
    g.connect(this.sfxGain);
    src.start(now);

    // Little comedic water bubble bloop pops
    const bloops = [320, 480, 390, 580, 440];
    bloops.forEach((f, i) => {
      this._tone({
        type: 'sine',
        freqStart: f * 0.7,
        freqEnd: f * 1.35,
        duration: 0.075,
        gain: 0.16,
        delay: 0.04 + i * 0.065
      });
    });
  }

  hurt() {
    if (!this._ensureReady()) return;
    const now = this.ctx.currentTime;

    // Soft leafy prickle impact
    this._noise({ duration: 0.08, gain: 0.16, filterFreq: 1300 });

    // Realistic two-formant Russian Blue cat MEOW ("m-ee-aa-oow")
    const pitchScale = 0.94 + Math.random() * 0.14;
    const dur = 0.52;

    // Glottal vocal cord source (sawtooth + soft sub-triangle, low-passed for warmth)
    const glottal = this.ctx.createOscillator();
    glottal.type = 'sawtooth';
    glottal.frequency.setValueAtTime(360 * pitchScale, now);
    glottal.frequency.exponentialRampToValueAtTime(640 * pitchScale, now + 0.11);
    glottal.frequency.exponentialRampToValueAtTime(710 * pitchScale, now + 0.19);
    glottal.frequency.exponentialRampToValueAtTime(520 * pitchScale, now + 0.34);
    glottal.frequency.exponentialRampToValueAtTime(320 * pitchScale, now + dur);

    // Subtle organic vocal vibrato
    const vib = this.ctx.createOscillator();
    const vibGain = this.ctx.createGain();
    vib.frequency.setValueAtTime(6.2, now);
    vibGain.gain.setValueAtTime(11, now);
    vib.connect(vibGain);
    vibGain.connect(glottal.frequency);

    const warmth = this.ctx.createBiquadFilter();
    warmth.type = 'lowpass';
    warmth.frequency.setValueAtTime(2800, now);
    glottal.connect(warmth);

    // Breathy vocal noise layer
    const noiseLen = Math.floor(this.ctx.sampleRate * dur);
    const noiseBuf = this.ctx.createBuffer(1, noiseLen, this.ctx.sampleRate);
    const nd = noiseBuf.getChannelData(0);
    for (let i = 0; i < noiseLen; i++) {
      nd[i] = (Math.random() * 2 - 1) * 0.25;
    }
    const breathSrc = this.ctx.createBufferSource();
    breathSrc.buffer = noiseBuf;
    const breathGain = this.ctx.createGain();
    breathGain.gain.setValueAtTime(0.14, now);
    breathSrc.connect(breathGain);

    // Formant 1 (throat resonance: m -> ee -> aa -> oo)
    const f1 = this.ctx.createBiquadFilter();
    f1.type = 'bandpass';
    f1.Q.value = 4.2;
    f1.frequency.setValueAtTime(380, now);
    f1.frequency.exponentialRampToValueAtTime(480, now + 0.12);
    f1.frequency.exponentialRampToValueAtTime(860, now + 0.24);
    f1.frequency.exponentialRampToValueAtTime(460, now + dur);

    // Formant 2 (mouth cavity: m -> ee -> aa -> oo)
    const f2 = this.ctx.createBiquadFilter();
    f2.type = 'bandpass';
    f2.Q.value = 5.0;
    f2.frequency.setValueAtTime(1200, now);
    f2.frequency.exponentialRampToValueAtTime(2250, now + 0.13);
    f2.frequency.exponentialRampToValueAtTime(1550, now + 0.26);
    f2.frequency.exponentialRampToValueAtTime(920, now + dur);

    const f1Gain = this.ctx.createGain();
    f1Gain.gain.value = 1.15;
    const f2Gain = this.ctx.createGain();
    f2Gain.gain.value = 0.95;

    // Master meow amplitude envelope (soft "m" attack, full "ee-aa", natural taper "ow")
    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(0.28, now + 0.045);
    env.gain.linearRampToValueAtTime(0.75, now + 0.14);
    env.gain.setValueAtTime(0.68, now + 0.28);
    env.gain.exponentialRampToValueAtTime(0.001, now + dur);

    warmth.connect(f1);
    warmth.connect(f2);
    breathGain.connect(f2);
    f1.connect(f1Gain);
    f2.connect(f2Gain);
    f1Gain.connect(env);
    f2Gain.connect(env);
    env.connect(this.sfxGain);

    vib.start(now);
    glottal.start(now);
    breathSrc.start(now);
    vib.stop(now + dur + 0.02);
    glottal.stop(now + dur + 0.02);
    breathSrc.stop(now + dur + 0.02);
  }

  gameOver() {
    const notes = [392, 349.23, 311.13, 261.63];
    notes.forEach((f, i) => {
      this._tone({ type: 'triangle', freqStart: f, freqEnd: f * 0.96, duration: 0.26, gain: 0.34, delay: i * 0.12 });
    });
  }
}

window.SoundEngine = SoundEngine;
