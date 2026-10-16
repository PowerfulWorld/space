// ============================================================================
// NEON OVERDRIVE // PROCEDURAL WEB AUDIO SYNTHWAVE ENGINE
// Zero external audio files required. 100% synthesized in real-time.
// ============================================================================

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.filterNode = null;
    this.analyser = null;

    this.musicVolume = 0.55;
    this.sfxVolume = 0.75;
    this.isMuted = false;
    this.isPlayingMusic = false;

    // Music Sequencer State
    this.tempo = 126; // Synthwave BPM
    this.step = 0;
    this.bar = 0;
    this.nextNoteTime = 0;
    this.timerId = null;
    this.combatState = 'normal'; // 'normal', 'swarm', 'boss', 'overdrive'

    // Chord progressions in D minor / Cyberpunk Scale (D, F, G, Bb, C)
    // Root frequencies: D2=73.42, F2=87.31, G2=98.00, Bb2=116.54, C2=65.41
    this.chords = [
      { root: 73.42, notes: [146.83, 174.61, 220.00, 261.63], name: 'Dm' },  // D3, F3, A3, C4
      { root: 58.27, notes: [116.54, 146.83, 174.61, 233.08], name: 'Bb' },  // Bb2, D3, F3, Bb3
      { root: 65.41, notes: [130.81, 164.81, 196.00, 261.63], name: 'C' },   // C3, E3, G3, C4
      { root: 87.31, notes: [174.61, 220.00, 261.63, 329.63], name: 'F' }    // F3, A3, C4, E4
    ];
    this.currentChordIdx = 0;

    // Pickup combo pitch tracker
    this.gemComboPitch = 0;
    this.lastGemTime = 0;

    // SFX Throttles & Buffer Caches for High-Density Combat
    this.lastLaserTime = 0;
    this.lastMissileTime = 0;
    this.lastExplosionTime = 0;
    this.lastTeslaTime = 0;
    this.lastBladeTime = 0;
    this.lastPickupAudioTime = 0;

    this.smallExplosionBuffer = null;
    this.largeExplosionBuffer = null;
    this.bladeSliceBuffer = null;
  }

  init() {
    if (this.ctx) return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AudioContextClass();

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(1.0, this.ctx.currentTime);

    this.filterNode = this.ctx.createBiquadFilter();
    this.filterNode.type = 'lowpass';
    this.filterNode.frequency.setValueAtTime(18000, this.ctx.currentTime);
    this.filterNode.Q.setValueAtTime(1.5, this.ctx.currentTime);

    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.setValueAtTime(this.musicVolume, this.ctx.currentTime);

    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.setValueAtTime(this.sfxVolume, this.ctx.currentTime);

    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 64;

    // Routing
    this.musicGain.connect(this.filterNode);
    this.filterNode.connect(this.masterGain);
    this.sfxGain.connect(this.masterGain);
    this.masterGain.connect(this.analyser);
    this.analyser.connect(this.ctx.destination);

    this.initNoiseBuffers();
  }

  initNoiseBuffers() {
    if (!this.ctx) return;
    const sr = this.ctx.sampleRate;

    // Small explosion noise buffer (0.22s)
    const smallLen = Math.floor(sr * 0.22);
    this.smallExplosionBuffer = this.ctx.createBuffer(1, smallLen, sr);
    const sData = this.smallExplosionBuffer.getChannelData(0);
    for (let i = 0; i < smallLen; i++) {
      sData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (smallLen * 0.3));
    }

    // Large explosion noise buffer (0.45s)
    const largeLen = Math.floor(sr * 0.45);
    this.largeExplosionBuffer = this.ctx.createBuffer(1, largeLen, sr);
    const lData = this.largeExplosionBuffer.getChannelData(0);
    for (let i = 0; i < largeLen; i++) {
      lData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (largeLen * 0.3));
    }

    // Blade slice noise buffer (0.12s)
    const sliceLen = Math.floor(sr * 0.12);
    this.bladeSliceBuffer = this.ctx.createBuffer(1, sliceLen, sr);
    const slData = this.bladeSliceBuffer.getChannelData(0);
    for (let i = 0; i < sliceLen; i++) {
      slData[i] = (Math.random() * 2 - 1) * Math.sin((i / sliceLen) * Math.PI);
    }
  }

  ensureContext() {
    if (!this.ctx) this.init();
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // ==========================================
  // MUSIC SEQUENCER (Dynamic Synthwave Engine)
  // ==========================================

  startMusic() {
    this.ensureContext();
    if (this.isPlayingMusic) return;
    this.isPlayingMusic = true;
    this.step = 0;
    this.bar = 0;
    this.currentChordIdx = 0;
    this.nextNoteTime = this.ctx.currentTime + 0.05;
    this.scheduler();
  }

  stopMusic() {
    this.isPlayingMusic = false;
    if (this.timerId) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  setCombatState(state) {
    if (this.combatState === state) return;
    this.combatState = state;
    if (state === 'boss') {
      this.tempo = 136;
      if (this.filterNode) {
        this.filterNode.frequency.setTargetAtTime(19000, this.ctx.currentTime, 0.1);
      }
    } else if (state === 'overdrive') {
      this.tempo = 142;
    } else {
      this.tempo = 126;
    }
  }

  scheduler() {
    if (!this.isPlayingMusic || !this.ctx) return;

    while (this.nextNoteTime < this.ctx.currentTime + 0.15) {
      this.playStep(this.step, this.nextNoteTime);
      const secondsPerBeat = 60.0 / this.tempo;
      const stepDuration = secondsPerBeat / 4; // 16th notes
      this.nextNoteTime += stepDuration;
      this.step = (this.step + 1) % 16;
      if (this.step === 0) {
        this.bar = (this.bar + 1) % 16;
        if (this.bar % 2 === 0) {
          this.currentChordIdx = (this.currentChordIdx + 1) % this.chords.length;
        }
      }
    }

    this.timerId = setTimeout(() => this.scheduler(), 35);
  }

  playStep(step, time) {
    const chord = this.chords[this.currentChordIdx];

    // 1. Synthwave 16th-note Rolling Bassline
    this.playBassline(step, time, chord);

    // 2. Drums: 4-on-the-floor Kick, Snare, Hi-hats
    this.playDrums(step, time);

    // 3. Arpeggiator & Lead Synths
    this.playLeadArp(step, time, chord);

    // 4. Warm Synth Chords on bar start
    if (step === 0) {
      this.playPadChord(time, chord);
    }
  }

  playBassline(step, time, chord) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = 'sawtooth';

    // Classic octave pump: step % 2 === 0 is root, step % 2 === 1 is root * 2
    let freq = chord.root;
    if (step % 2 === 1) freq *= 2;
    if (step === 14 || step === 15) freq *= 1.25; // accent fill

    osc.frequency.setValueAtTime(freq, time);

    filter.type = 'lowpass';
    const cutoff = this.combatState === 'overdrive' ? 3200 : (this.combatState === 'boss' ? 2400 : 1200);
    filter.frequency.setValueAtTime(cutoff, time);
    filter.frequency.exponentialRampToValueAtTime(150, time + 0.12);
    filter.Q.setValueAtTime(6.0, time);

    const bassVol = (step % 4 === 0) ? 0.35 : 0.25;
    gain.gain.setValueAtTime(bassVol, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.14);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);

    osc.start(time);
    osc.stop(time + 0.15);
  }

  playDrums(step, time) {
    // 4-on-the-floor Kick (beats 0, 4, 8, 12)
    if (step === 0 || step === 4 || step === 8 || step === 12) {
      this.synthKick(time);
    }

    // Snare on beats 4 and 12
    if (step === 4 || step === 12) {
      this.synthSnare(time);
    }

    // Hi-hats on 16ths
    if (step % 2 === 1 || this.combatState === 'boss' || this.combatState === 'overdrive') {
      const open = (step === 2 || step === 10);
      this.synthHiHat(time, open);
    }
  }

  synthKick(time) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, time);
    osc.frequency.exponentialRampToValueAtTime(38, time + 0.14);

    gain.gain.setValueAtTime(0.7, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.22);

    osc.connect(gain);
    gain.connect(this.musicGain);

    osc.start(time);
    osc.stop(time + 0.24);
  }

  synthSnare(time) {
    // Noise buffer for snap
    const bufferSize = this.ctx.sampleRate * 0.15;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(900, time);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.35, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.15);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);

    noise.start(time);

    // Tonal body
    const osc = this.ctx.createOscillator();
    const toneGain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(180, time);
    osc.frequency.exponentialRampToValueAtTime(80, time + 0.1);

    toneGain.gain.setValueAtTime(0.25, time);
    toneGain.gain.exponentialRampToValueAtTime(0.001, time + 0.1);

    osc.connect(toneGain);
    toneGain.connect(this.musicGain);

    osc.start(time);
    osc.stop(time + 0.12);
  }

  synthHiHat(time, open = false) {
    const bufferSize = this.ctx.sampleRate * (open ? 0.08 : 0.035);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.4));
    }

    const source = this.ctx.createBufferSource();
    source.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(7500, time);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(open ? 0.18 : 0.12, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + (open ? 0.08 : 0.035));

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);

    source.start(time);
  }

  playLeadArp(step, time, chord) {
    // Lead arp activates every 2nd 16th or in complex patterns
    if (this.combatState === 'normal' && (step % 4 !== 2)) return;

    const notes = chord.notes;
    const noteIdx = (step * 3) % notes.length;
    const noteFreq = notes[noteIdx] * (this.combatState === 'overdrive' ? 2 : 1);

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(noteFreq, time);

    gain.gain.setValueAtTime(0.12, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.12);

    osc.connect(gain);
    gain.connect(this.musicGain);

    osc.start(time);
    osc.stop(time + 0.13);
  }

  playPadChord(time, chord) {
    chord.notes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = 'sawtooth';
      // Slight detune for lush synthwave chorus effect
      osc.detune.setValueAtTime((idx % 2 === 0 ? 8 : -8), time);
      osc.frequency.setValueAtTime(freq, time);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(900, time);
      filter.frequency.linearRampToValueAtTime(1400, time + 0.6);
      filter.frequency.linearRampToValueAtTime(800, time + 1.2);

      gain.gain.setValueAtTime(0.06, time);
      gain.gain.linearRampToValueAtTime(0.12, time + 0.4);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 1.2);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.musicGain);

      osc.start(time);
      osc.stop(time + 1.25);
    });
  }

  // ==========================================
  // PROCEDURAL SOUND EFFECTS (SFX)
  // ==========================================

  playLaser(isHighRate = false) {
    if (!this.ctx || this.isMuted) return;
    const now = performance.now();
    if (now - this.lastLaserTime < (isHighRate ? 25 : 45)) return;
    this.lastLaserTime = now;
    this.ensureContext();

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = isHighRate ? 'sawtooth' : 'triangle';
    const startF = isHighRate ? 980 : 850;
    const endF = isHighRate ? 240 : 120;
    const dur = isHighRate ? 0.06 : 0.11;

    osc.frequency.setValueAtTime(startF, t);
    osc.frequency.exponentialRampToValueAtTime(endF, t + dur);

    gain.gain.setValueAtTime(isHighRate ? 0.14 : 0.22, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  playMissileLaunch() {
    if (!this.ctx || this.isMuted) return;
    const now = performance.now();
    if (now - this.lastMissileTime < 60) return;
    this.lastMissileTime = now;
    this.ensureContext();

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, t);
    osc.frequency.exponentialRampToValueAtTime(620, t + 0.16);

    gain.gain.setValueAtTime(0.2, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(t);
    osc.stop(t + 0.2);
  }

  playExplosion(isLarge = false) {
    if (!this.ctx || this.isMuted) return;
    const now = performance.now();
    if (!isLarge && now - this.lastExplosionTime < 45) return;
    this.lastExplosionTime = now;
    this.ensureContext();

    const t = this.ctx.currentTime;
    const dur = isLarge ? 0.45 : 0.22;

    // Sub-bass thump
    const osc = this.ctx.createOscillator();
    const oscGain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(isLarge ? 120 : 90, t);
    osc.frequency.exponentialRampToValueAtTime(28, t + dur);

    oscGain.gain.setValueAtTime(isLarge ? 0.55 : 0.35, t);
    oscGain.gain.exponentialRampToValueAtTime(0.001, t + dur);

    osc.connect(oscGain);
    oscGain.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + dur);

    // Reusable noise crunch buffer (zero allocation!)
    const buffer = isLarge ? this.largeExplosionBuffer : this.smallExplosionBuffer;
    if (buffer) {
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(isLarge ? 1100 : 700, t);
      filter.frequency.exponentialRampToValueAtTime(120, t + dur);

      const noiseGain = this.ctx.createGain();
      noiseGain.gain.setValueAtTime(isLarge ? 0.4 : 0.25, t);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, t + dur);

      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(this.sfxGain);

      noise.start(t);
    }
  }

  playTeslaArc() {
    if (!this.ctx || this.isMuted) return;
    const now = performance.now();
    if (now - this.lastTeslaTime < 45) return;
    this.lastTeslaTime = now;
    this.ensureContext();

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(800, t);
    osc.frequency.setValueAtTime(320, t + 0.03);
    osc.frequency.setValueAtTime(1200, t + 0.06);
    osc.frequency.setValueAtTime(200, t + 0.09);

    gain.gain.setValueAtTime(0.2, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(t);
    osc.stop(t + 0.14);
  }

  playBladeSlice() {
    if (!this.ctx || this.isMuted) return;
    const now = performance.now();
    if (now - this.lastBladeTime < 50) return;
    this.lastBladeTime = now;
    this.ensureContext();

    const t = this.ctx.currentTime;
    const buffer = this.bladeSliceBuffer;
    if (buffer) {
      const source = this.ctx.createBufferSource();
      source.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1200, t);
      filter.frequency.linearRampToValueAtTime(3400, t + 0.06);
      filter.frequency.linearRampToValueAtTime(800, t + 0.12);
      filter.Q.setValueAtTime(3.5, t);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.3, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);

      source.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain);

      source.start(t);
    }
  }

  playCryoFreeze() {
    if (!this.ctx || this.isMuted) return;
    this.ensureContext();

    const t = this.ctx.currentTime;
    [1400, 1800, 2200, 2900].forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t + idx * 0.02);

      gain.gain.setValueAtTime(0.12, t + idx * 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.02 + 0.15);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(t + idx * 0.02);
      osc.stop(t + idx * 0.02 + 0.16);
    });
  }

  playDash() {
    if (!this.ctx || this.isMuted) return;
    this.ensureContext();

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(600, t);
    osc.frequency.exponentialRampToValueAtTime(140, t + 0.18);

    gain.gain.setValueAtTime(0.35, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(t);
    osc.stop(t + 0.2);
  }

  playGemPickup() {
    if (!this.ctx || this.isMuted) return;

    const now = performance.now();
    if (now - this.lastGemTime < 450) {
      this.gemComboPitch = (this.gemComboPitch + 1) % 8;
    } else {
      this.gemComboPitch = 0;
    }
    this.lastGemTime = now;

    // Throttle audio node creation to max 28 per second to prevent audio scheduler overload
    if (now - this.lastPickupAudioTime < 35) return;
    this.lastPickupAudioTime = now;
    this.ensureContext();

    // Pentatonic scale chime: D5, E5, G5, A5, C6, D6, E6, G6
    const freqs = [587.33, 659.25, 783.99, 880.00, 1046.50, 1174.66, 1318.51, 1567.98];
    const pitch = freqs[this.gemComboPitch];

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitch, t);

    gain.gain.setValueAtTime(0.18, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(t);
    osc.stop(t + 0.18);
  }

  playLevelUp() {
    if (!this.ctx || this.isMuted) return;
    this.ensureContext();

    const t = this.ctx.currentTime;
    // Ascending glorious 8-note Synth fanfare (D major chord with 9th & 13th)
    const notes = [440, 554.37, 659.25, 880, 987.77, 1108.73, 1318.51, 1760];
    notes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, t + idx * 0.06);

      gain.gain.setValueAtTime(0.2, t + idx * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.06 + 0.35);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(t + idx * 0.06);
      osc.stop(t + idx * 0.06 + 0.38);
    });
  }

  playOverdrive() {
    if (!this.ctx || this.isMuted) return;
    this.ensureContext();

    const t = this.ctx.currentTime;
    // Massive Power Horn + Riser
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(110, t);
    osc.frequency.exponentialRampToValueAtTime(880, t + 0.6);

    gain.gain.setValueAtTime(0.4, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.75);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(t);
    osc.stop(t + 0.8);
  }

  playBossAlarm() {
    if (!this.ctx || this.isMuted) return;
    this.ensureContext();

    const t = this.ctx.currentTime;
    // 2-tone klaxon alarm
    [0, 0.25, 0.5].forEach((offset) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'square';
      osc.frequency.setValueAtTime(880, t + offset);
      osc.frequency.setValueAtTime(660, t + offset + 0.12);

      gain.gain.setValueAtTime(0.28, t + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, t + offset + 0.23);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(t + offset);
      osc.stop(t + offset + 0.24);
    });
  }

  playHurt() {
    if (!this.ctx || this.isMuted) return;
    this.ensureContext();

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(140, t);
    osc.frequency.exponentialRampToValueAtTime(45, t + 0.15);

    gain.gain.setValueAtTime(0.4, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(t);
    osc.stop(t + 0.18);
  }

  playUIClick() {
    if (!this.ctx || this.isMuted) return;
    this.ensureContext();

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(1200, t);
    osc.frequency.exponentialRampToValueAtTime(400, t + 0.04);

    gain.gain.setValueAtTime(0.15, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.04);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(t);
    osc.stop(t + 0.05);
  }

  playUIHover() {
    if (!this.ctx || this.isMuted) return;
    this.ensureContext();

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, t);

    gain.gain.setValueAtTime(0.05, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.03);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(t);
    osc.stop(t + 0.035);
  }

  // Audio frequency analyser data for HUD / visualizer
  getVisualizerData() {
    if (!this.analyser) return null;
    const data = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteFrequencyData(data);
    return data;
  }

  setVolume(musicVol, sfxVol) {
    this.musicVolume = musicVol;
    this.sfxVolume = sfxVol;
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(this.isMuted ? 0 : this.musicVolume, this.ctx.currentTime, 0.05);
    }
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(this.isMuted ? 0 : this.sfxVolume, this.ctx.currentTime, 0.05);
    }
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    this.setVolume(this.musicVolume, this.sfxVolume);
    return this.isMuted;
  }
}

// Global instance
window.soundEngine = new SoundEngine();
