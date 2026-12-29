// Procedural Web Audio sound effects & background music for Mabel on the Fence
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.master = null;
    this.sfxGain = null;
    this.musicGain = null;

    // Background music scheduler state ('none' | 'lobby' | 'run')
    this.musicMode = 'none';
    this.musicPlaying = false;
    this.musicPaused = false;
    this.musicTimer = null;
    this.nextNoteTime = 0;
    this.stepIndex = 0;
    this.lastMeowIdx = -1;
    this.onFirstUnlock = null;

    // Auto-unlock audio on any user gesture (including iOS Safari touchend)
    const autoUnlock = () => {
      const wasRunning = Boolean(this.ctx && this.ctx.state === 'running');
      this.unlock();
      if (!wasRunning && this.onFirstUnlock) {
        this.onFirstUnlock();
      }
    };
    window.addEventListener('pointerdown', autoUnlock, { passive: true });
    window.addEventListener('click', autoUnlock, { passive: true });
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

  // --- Background Music: Cozy Lobby Lullaby & Upbeat Run Groove ---
  startLobbyMusic() {
    this.unlock();
    if (!this.ctx) return;
    if (this.musicPlaying && this.musicMode === 'lobby' && !this.musicPaused) return;
    this.musicMode = 'lobby';
    this.musicPaused = false;
    this.stepIndex = 0;
    this.nextNoteTime = this.ctx.currentTime + 0.05;
    if (this.musicGain) {
      this.musicGain.gain.setTargetAtTime(0.32, this.ctx.currentTime, 0.08);
    }
    this._ensureMusicLoop();
  }

  startMusic() {
    // Always restart the upbeat run music cleanly from beat 1!
    this.unlock();
    if (!this.ctx) return;
    this.musicMode = 'run';
    this.musicPaused = false;
    this.stepIndex = 0;
    this.nextNoteTime = this.ctx.currentTime + 0.04;
    if (this.musicGain) {
      this.musicGain.gain.setValueAtTime(0.42, this.ctx.currentTime);
    }
    this._ensureMusicLoop();
  }

  startLevel2Music() {
    // Sneaky, jazzy indoor Cat-Tree Caper stealth groove (A minor pizzicato bass + vibraphone)!
    this.unlock();
    if (!this.ctx) return;
    this.musicMode = 'level2';
    this.musicPaused = false;
    this.stepIndex = 0;
    this.nextNoteTime = this.ctx.currentTime + 0.04;
    if (this.musicGain) {
      this.musicGain.gain.setValueAtTime(0.4, this.ctx.currentTime);
    }
    this._ensureMusicLoop();
  }

  _ensureMusicLoop() {
    if (this.musicPlaying) return;
    this.musicPlaying = true;
    this.musicTimer = setInterval(() => this._scheduleMusic(), 35);
  }

  setMusicPaused(paused) {
    this.musicPaused = paused;
    if (this.musicGain && this.ctx) {
      const target = paused ? 0.04 : (this.musicMode === 'lobby' ? 0.32 : 0.42);
      this.musicGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.08);
    }
  }

  stopMusic() {
    this.musicPlaying = false;
    this.musicPaused = false;
    this.musicMode = 'none';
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
    if (this.nextNoteTime < now - 0.12) {
      this.nextNoteTime = now + 0.02;
    }

    if (this.musicMode === 'lobby') {
      this._scheduleLobbyStep(now);
      return;
    }
    if (this.musicMode === 'level2') {
      this._scheduleLevel2Step(now);
      return;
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
        }
      }

      this.nextNoteTime += stepDur;
      this.stepIndex = (this.stepIndex + 1) % 32;
    }
  }

  _scheduleLevel2Step(now) {
    // Sneaky indoor cat-tree caper groove (jazzy pizzicato bass + playful vibraphone tip-toe)
    const stepDur = 0.175;
    const lookahead = 0.18;

    const sneakyBass = [
      110.0, 0, 130.81, 0, 146.83, 0, 155.56, 146.83,
      130.81, 0, 110.0, 0, 98.0, 0, 103.83, 0,
      110.0, 0, 130.81, 0, 164.81, 0, 146.83, 130.81,
      123.47, 0, 110.0, 0, 164.81, 0, 130.81, 0
    ];

    const sneakyVibe = [
      440.0, 0, 0, 523.25, 0, 587.33, 622.25, 0,
      587.33, 0, 523.25, 0, 440.0, 0, 0, 0,
      523.25, 0, 659.25, 0, 587.33, 0, 523.25, 493.88,
      440.0, 0, 392.0, 0, 440.0, 0, 0, 0
    ];

    const chords = {
      0: [220.0, 261.63, 329.63],
      8: [196.0, 246.94, 329.63],
      16: [174.61, 220.0, 261.63],
      24: [164.81, 207.65, 246.94]
    };

    while (this.nextNoteTime < now + lookahead) {
      const t = this.nextNoteTime;
      const step = this.stepIndex % 32;

      if (!this.muted && !this.musicPaused) {
        // Plucky upright pizzicato bass
        const bFreq = sneakyBass[step];
        if (bFreq > 0) {
          this._musicTone({ type: 'triangle', freq: bFreq, time: t, dur: stepDur * 1.15, gain: 0.48 });
        }

        // Tip-toe vibraphone / celesta notes
        const vFreq = sneakyVibe[step];
        if (vFreq > 0) {
          this._musicTone({ type: 'sine', freq: vFreq, time: t, dur: stepDur * 1.45, gain: 0.24 });
          this._musicTone({ type: 'sine', freq: vFreq * 2, time: t, dur: stepDur * 0.5, gain: 0.05 });
        }

        // Warm mysterious minor chords
        if (chords[step]) {
          for (const cFreq of chords[step]) {
            this._musicTone({ type: 'sine', freq: cFreq, time: t, dur: stepDur * 3.6, gain: 0.09 });
          }
        }

        // Soft muffled jazz brush kick on beats 0 & 6 of each bar
        if (step % 8 === 0 || step % 8 === 6) {
          this._musicKick(t);
        }
      }

      this.nextNoteTime += stepDur;
      this.stepIndex = (this.stepIndex + 1) % 32;
    }
  }

  _scheduleLobbyStep(now) {
    // Cozy, sleepy couch-nap lobby tune (warm chords + gentle music-box arpeggio)
    const stepDur = 0.27;
    const lookahead = 0.2;

    const lobbyMelody = [
      392.0, 493.88, 587.33, 0, 523.25, 493.88, 392.0, 0,
      329.63, 440.0, 523.25, 0, 493.88, 440.0, 392.0, 0,
      349.23, 440.0, 523.25, 659.25, 587.33, 0, 523.25, 0,
      392.0, 493.88, 587.33, 0, 493.88, 0, 0, 0
    ];

    const lobbyBass = [
      130.81, 0, 0, 0, 196.0, 0, 0, 0,
      110.0, 0, 0, 0, 164.81, 0, 0, 0,
      174.61, 0, 0, 0, 130.81, 0, 0, 0,
      196.0, 0, 0, 0, 146.83, 0, 0, 0
    ];

    const lobbyChords = {
      0: [261.63, 329.63, 392.0, 493.88],
      8: [220.0, 261.63, 329.63, 392.0],
      16: [174.61, 220.0, 261.63, 329.63],
      24: [196.0, 246.94, 293.66, 392.0]
    };

    while (this.nextNoteTime < now + lookahead) {
      const t = this.nextNoteTime;
      const step = this.stepIndex % 32;

      if (!this.muted && !this.musicPaused) {
        const bFreq = lobbyBass[step];
        if (bFreq > 0) {
          this._musicTone({ type: 'sine', freq: bFreq, time: t, dur: stepDur * 2.8, gain: 0.36 });
        }

        const mFreq = lobbyMelody[step];
        if (mFreq > 0) {
          this._musicTone({ type: 'sine', freq: mFreq, time: t, dur: stepDur * 1.8, gain: 0.24 });
          this._musicTone({ type: 'triangle', freq: mFreq * 2, time: t, dur: stepDur * 0.7, gain: 0.04 });
        }

        if (lobbyChords[step]) {
          for (const cFreq of lobbyChords[step]) {
            this._musicTone({ type: 'sine', freq: cFreq, time: t, dur: stepDur * 5.2, gain: 0.09 });
          }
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
    osc.frequency.setValueAtTime(110, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.09);
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(0.32, time + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.12);
    osc.connect(g);
    g.connect(this.musicGain);
    osc.start(time);
    osc.stop(time + 0.13);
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
    // Zero-latency crisp spring-off right as Mabel leaves the ground!
    if (!this._ensureReady()) return;
    const now = this.ctx.currentTime;
    const playFast = (type, f0, f1, dur, peak) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(f0, now);
      osc.frequency.exponentialRampToValueAtTime(f1, now + dur);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(peak, now + 0.0025);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + dur + 0.01);
    };
    playFast('triangle', 260, 580, 0.12, 0.42);
    playFast('sine', 370, 740, 0.09, 0.22);
  }

  carpetJump() {
    // Extra-soft, velvety plush cat-tree spring-off!
    if (!this._ensureReady()) return;
    this._noise({ duration: 0.055, gain: 0.065, filterFreq: 340 });
    this._tone({ type: 'sine', freqStart: 135, freqEnd: 225, duration: 0.095, gain: 0.1 });
  }

  carpetLand() {
    // Ultra-soft, muffled pillowy paw landing on carpet!
    if (!this._ensureReady()) return;
    this._noise({ duration: 0.05, gain: 0.07, filterFreq: 240 });
    this._tone({ type: 'sine', freqStart: 86, freqEnd: 46, duration: 0.07, gain: 0.1 });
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

  dogBark(doubleBark = false) {
    // Mischievous raccoon chittering trill / sneaky snicker!
    if (!this._ensureReady()) return;
    const chirps = doubleBark ? [0, 0.075, 0.15, 0.24] : [0, 0.08, 0.16];
    chirps.forEach((delay, i) => {
      const now = this.ctx.currentTime + delay;
      const dur = 0.07;
      const base = 540 + (i % 2) * 180 + Math.random() * 60;
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(base, now);
      osc.frequency.exponentialRampToValueAtTime(base * 1.48, now + dur * 0.45);
      osc.frequency.exponentialRampToValueAtTime(base * 0.85, now + dur);

      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.value = 2.4;
      bp.frequency.setValueAtTime(1150, now);

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.42, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);

      osc.connect(bp);
      bp.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + dur + 0.015);
    });
    this._noise({ duration: 0.08, gain: 0.14, filterFreq: 1900 });
  }

  dogCough() {
    // Comical raccoon gag/wheeze when Mabel farts in his face!
    if (!this._ensureReady()) return;
    this._noise({ duration: 0.11, gain: 0.24, filterFreq: 900 });
    this._noise({ duration: 0.13, gain: 0.22, filterFreq: 650, delay: 0.13 });
    this._tone({ type: 'triangle', freqStart: 460, freqEnd: 210, duration: 0.22, gain: 0.24, delay: 0.03 });
    this._tone({ type: 'sawtooth', freqStart: 380, freqEnd: 170, duration: 0.24, gain: 0.16, delay: 0.11 });
  }

  litterBox() {
    // Sandy litter kick + refreshing zippy turbo-boost chime!
    if (!this._ensureReady()) return;
    this._noise({ duration: 0.08, gain: 0.24, filterFreq: 2400 });
    this._noise({ duration: 0.09, gain: 0.22, filterFreq: 3100, delay: 0.07 });
    this._tone({ type: 'triangle', freqStart: 360, freqEnd: 720, duration: 0.16, gain: 0.34, delay: 0.06 });
    this._tone({ type: 'sine', freqStart: 540, freqEnd: 1080, duration: 0.2, gain: 0.3, delay: 0.13 });
    this._tone({ type: 'sine', freqStart: 783.99, freqEnd: 1568, duration: 0.22, gain: 0.22, delay: 0.2 });
  }

  hawkScreech() {
    if (!this._ensureReady()) return;
    const now = this.ctx.currentTime;
    const dur = 0.55;

    // Dramatic red-tailed hawk cry ("KREE-EEE-EER!")
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(2250, now);
    osc.frequency.exponentialRampToValueAtTime(2750, now + 0.08);
    osc.frequency.exponentialRampToValueAtTime(1650, now + dur);

    // Rapid raspy screech FM flutter
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.frequency.setValueAtTime(38, now);
    lfoGain.gain.setValueAtTime(95, now);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 3.5;
    bp.frequency.setValueAtTime(2500, now);
    bp.frequency.exponentialRampToValueAtTime(1750, now + dur);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.32, now + 0.04);
    g.gain.setValueAtTime(0.26, now + 0.28);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc.connect(bp);
    bp.connect(g);
    g.connect(this.sfxGain);

    lfo.start(now);
    osc.start(now);
    lfo.stop(now + dur + 0.02);
    osc.stop(now + dur + 0.02);
  }

  hurt() {
    if (!this._ensureReady()) return;
    const now = this.ctx.currentTime;

    // Very soft impact brush
    this._noise({ duration: 0.06, gain: 0.09, filterFreq: 1400 });

    // 4 distinct realistic feline meow profiles (never repeats the same one back-to-back)
    const profiles = [
      {
        // 0: Classic expressive cry ("m-ee-AA-oow")
        dur: 0.56,
        pitch: [380, 670, 745, 585, 355],
        times: [0, 0.11, 0.2, 0.36, 0.56],
        f1: [340, 520, 840, 430],
        f2: [1100, 2150, 1500, 880],
        vibRate: 5.8,
        vibDepth: 13
      },
      {
        // 1: Short startled indignant yowl ("MRROW!")
        dur: 0.38,
        pitch: [430, 820, 760, 520, 390],
        times: [0, 0.07, 0.14, 0.25, 0.38],
        f1: [420, 720, 920, 520],
        f2: [1300, 2350, 1720, 1050],
        vibRate: 9.2,
        vibDepth: 18
      },
      {
        // 2: High squeaky chirp-meow ("mrr-EEP!")
        dur: 0.42,
        pitch: [490, 740, 960, 880, 640],
        times: [0, 0.09, 0.19, 0.3, 0.42],
        f1: [390, 560, 680, 480],
        f2: [1450, 2550, 2280, 1480],
        vibRate: 7.4,
        vibDepth: 10
      },
      {
        // 3: Long dramatic lament ("meee-oooow...")
        dur: 0.72,
        pitch: [350, 590, 640, 460, 285],
        times: [0, 0.14, 0.27, 0.49, 0.72],
        f1: [320, 490, 780, 390],
        f2: [1050, 1980, 1360, 790],
        vibRate: 5.1,
        vibDepth: 15
      }
    ];

    let idx = Math.floor(Math.random() * profiles.length);
    if (idx === this.lastMeowIdx) {
      idx = (idx + 1 + Math.floor(Math.random() * (profiles.length - 1))) % profiles.length;
    }
    this.lastMeowIdx = idx;
    const prof = profiles[idx];

    const pitchScale = 0.94 + Math.random() * 0.12;
    const dur = prof.dur;

    const vocalBus = this.ctx.createGain();
    vocalBus.gain.value = 1.0;

    const vib = this.ctx.createOscillator();
    const vibGain = this.ctx.createGain();
    vib.frequency.setValueAtTime(prof.vibRate, now);
    vibGain.gain.setValueAtTime(3, now);
    vibGain.gain.linearRampToValueAtTime(prof.vibDepth, now + dur * 0.32);
    vibGain.gain.linearRampToValueAtTime(6, now + dur);
    vib.connect(vibGain);

    // 5 warm vocal-fold harmonics
    const harmonicAmps = [1.0, 0.72, 0.45, 0.24, 0.11];
    const oscs = [];
    harmonicAmps.forEach((amp, hIdx) => {
      const n = hIdx + 1;
      const osc = this.ctx.createOscillator();
      const hg = this.ctx.createGain();
      osc.type = 'sine';
      hg.gain.value = amp;

      osc.frequency.setValueAtTime(prof.pitch[0] * n * pitchScale, now);
      for (let k = 1; k < prof.pitch.length; k++) {
        osc.frequency.exponentialRampToValueAtTime(prof.pitch[k] * n * pitchScale, now + prof.times[k]);
      }

      const hVib = this.ctx.createGain();
      hVib.gain.value = n;
      vibGain.connect(hVib);
      hVib.connect(osc.frequency);

      osc.connect(hg);
      hg.connect(vocalBus);
      oscs.push(osc);
    });

    // Breathy throat aspiration
    const noiseLen = Math.floor(this.ctx.sampleRate * dur);
    const noiseBuf = this.ctx.createBuffer(1, noiseLen, this.ctx.sampleRate);
    const nd = noiseBuf.getChannelData(0);
    for (let i = 0; i < noiseLen; i++) {
      nd[i] = (Math.random() * 2 - 1) * 0.2;
    }
    const breathSrc = this.ctx.createBufferSource();
    breathSrc.buffer = noiseBuf;
    const breathBp = this.ctx.createBiquadFilter();
    breathBp.type = 'bandpass';
    breathBp.frequency.setValueAtTime(2400, now);
    breathBp.Q.value = 1.6;
    const breathGain = this.ctx.createGain();
    breathGain.gain.setValueAtTime(0.001, now);
    breathGain.gain.linearRampToValueAtTime(0.09, now + dur * 0.22);
    breathGain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    breathSrc.connect(breathBp);
    breathBp.connect(breathGain);

    // 3 Vocal-Tract Formant Filters
    const f1 = this.ctx.createBiquadFilter();
    f1.type = 'bandpass';
    f1.Q.value = 3.2;
    f1.frequency.setValueAtTime(prof.f1[0], now);
    f1.frequency.exponentialRampToValueAtTime(prof.f1[1], now + dur * 0.22);
    f1.frequency.exponentialRampToValueAtTime(prof.f1[2], now + dur * 0.45);
    f1.frequency.exponentialRampToValueAtTime(prof.f1[3], now + dur);

    const f2 = this.ctx.createBiquadFilter();
    f2.type = 'bandpass';
    f2.Q.value = 4.0;
    f2.frequency.setValueAtTime(prof.f2[0], now);
    f2.frequency.exponentialRampToValueAtTime(prof.f2[1], now + dur * 0.24);
    f2.frequency.exponentialRampToValueAtTime(prof.f2[2], now + dur * 0.5);
    f2.frequency.exponentialRampToValueAtTime(prof.f2[3], now + dur);

    const f3 = this.ctx.createBiquadFilter();
    f3.type = 'bandpass';
    f3.Q.value = 5.0;
    f3.frequency.setValueAtTime(2600, now);
    f3.frequency.exponentialRampToValueAtTime(3100, now + dur * 0.3);
    f3.frequency.exponentialRampToValueAtTime(2350, now + dur);

    const nasalLp = this.ctx.createBiquadFilter();
    nasalLp.type = 'lowpass';
    nasalLp.frequency.setValueAtTime(520, now);
    const nasalGain = this.ctx.createGain();
    nasalGain.gain.setValueAtTime(0.45, now);
    nasalGain.gain.exponentialRampToValueAtTime(0.01, now + dur * 0.22);

    const f1Gain = this.ctx.createGain();
    f1Gain.gain.value = 0.95;
    const f2Gain = this.ctx.createGain();
    f2Gain.gain.value = 0.8;
    const f3Gain = this.ctx.createGain();
    f3Gain.gain.value = 0.28;

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(0.24, now + dur * 0.1);
    env.gain.linearRampToValueAtTime(0.72, now + dur * 0.26);
    env.gain.setValueAtTime(0.65, now + dur * 0.54);
    env.gain.exponentialRampToValueAtTime(0.001, now + dur);

    vocalBus.connect(f1);
    vocalBus.connect(f2);
    vocalBus.connect(f3);
    vocalBus.connect(nasalLp);

    f1.connect(f1Gain);
    f2.connect(f2Gain);
    f3.connect(f3Gain);
    nasalLp.connect(nasalGain);

    f1Gain.connect(env);
    f2Gain.connect(env);
    f3Gain.connect(env);
    nasalGain.connect(env);
    breathGain.connect(env);
    env.connect(this.sfxGain);

    vib.start(now);
    oscs.forEach((o) => o.start(now));
    breathSrc.start(now);

    vib.stop(now + dur + 0.02);
    oscs.forEach((o) => o.stop(now + dur + 0.02));
    breathSrc.stop(now + dur + 0.02);
  }

  gameOver() {
    const notes = [392, 349.23, 311.13, 261.63];
    notes.forEach((f, i) => {
      this._tone({ type: 'triangle', freqStart: f, freqEnd: f * 0.96, duration: 0.26, gain: 0.34, delay: i * 0.12 });
    });
  }

  hazardAlert() {
    // Dramatic warning chime when 50,000 moving hazards unlock!
    this._tone({ type: 'sawtooth', freqStart: 440, freqEnd: 660, duration: 0.14, gain: 0.22 });
    this._tone({ type: 'sawtooth', freqStart: 587.33, freqEnd: 880, duration: 0.18, gain: 0.24, delay: 0.15 });
  }

  victory() {
    // Triumphant Level 1 Clear fanfare!
    const notes = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5, 1318.5];
    const delays = [0, 0.1, 0.2, 0.32, 0.48, 0.58, 0.72];
    notes.forEach((f, i) => {
      this._tone({ type: 'triangle', freqStart: f, freqEnd: f, duration: i === notes.length - 1 ? 0.55 : 0.18, gain: 0.34, delay: delays[i] });
      this._tone({ type: 'sine', freqStart: f * 2, freqEnd: f * 2, duration: 0.15, gain: 0.12, delay: delays[i] + 0.02 });
    });
  }

  trashClang() {
    // Loud metallic trash-can lid CLANG!! to wake Mabel up in Level 2!
    if (!this._ensureReady()) return;
    this._noise({ duration: 0.22, gain: 0.48, filterFreq: 3200 });
    const freqs = [412, 628, 945, 1380, 2140];
    freqs.forEach((f) => {
      this._tone({ type: 'square', freqStart: f, freqEnd: f * 0.94, duration: 0.38, gain: 0.14 });
    });
  }

  spottedAlert() {
    // Dramatic stealth "!" alert chime when raccoon spots you!
    this._tone({ type: 'sawtooth', freqStart: 587.33, freqEnd: 880, duration: 0.11, gain: 0.3 });
    this._tone({ type: 'sawtooth', freqStart: 880, freqEnd: 1174.66, duration: 0.18, gain: 0.32, delay: 0.09 });
  }

  toySqueak() {
    // High-pitched squeaky mouse cat-toy double squeak!
    if (!this._ensureReady()) return;
    this._tone({ type: 'sine', freqStart: 1620, freqEnd: 2480, duration: 0.075, gain: 0.24 });
    this._tone({ type: 'sine', freqStart: 2350, freqEnd: 1460, duration: 0.07, gain: 0.2, delay: 0.065 });
    this._tone({ type: 'sine', freqStart: 1720, freqEnd: 2560, duration: 0.07, gain: 0.22, delay: 0.16 });
  }

  stringJingle() {
    // Playful dangling cat-toy bell jingle when Mabel gets distracted batting the string!
    if (!this._ensureReady()) return;
    const notes = [1567.98, 2093.0, 2637.02, 2093.0];
    notes.forEach((f, idx) => {
      this._tone({ type: 'triangle', freqStart: f, freqEnd: f * 1.02, duration: 0.11, gain: 0.18, delay: idx * 0.055 });
    });
  }
}

window.SoundEngine = SoundEngine;
