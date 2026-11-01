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
    this.audioElementTrack = null;
    this.mediaElementSource = null;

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

    // Cyber Sci-Fi Announcer Voice Lines & Preload Cache
    this.announcerAudioCache = {};
    this.announcerMap = {
      surge: { file: 'assets/audio/announcer_surge.wav', text: 'OVERDRIVE SURGE!' },
      vortex: { file: 'assets/audio/announcer_vortex.wav', text: 'APEX VORTEX!' },
      breach: { file: 'assets/audio/announcer_breach.wav', text: 'QUANTUM BREACH!' },
      supernova: { file: 'assets/audio/announcer_supernova.wav', text: 'SUPERNOVA FURY!' },
      singularity: { file: 'assets/audio/announcer_singularity.wav', text: 'SINGULARITY OVERLORD!' },
      godengine: { file: 'assets/audio/announcer_godengine.wav', text: 'HYPERDRIVE GOD ENGINE!' },
      phantom: { file: 'assets/audio/announcer_phantom.wav', text: 'PHANTOM SHIELD!' },
      kinetic_zero: { file: 'assets/audio/announcer_kinetic_zero.wav', text: 'KINETIC ZERO!' },
      pristine: { file: 'assets/audio/announcer_pristine.wav', text: 'PRISTINE MATRIX!' },
      transcendent: { file: 'assets/audio/announcer_transcendent.wav', text: 'TRANSCENDENT ASCENT!' },
      eradication: { file: 'assets/audio/announcer_eradication.wav', text: 'MASS ERADICATION!' },
      max_surge: { file: 'assets/audio/announcer_max_surge.wav', text: 'MAXIMUM SURGE RELEASED!' },
      chrono_freeze: { file: 'assets/audio/announcer_chrono_freeze.wav', text: 'CHRONO FREEZE!' },
      victory: { file: 'assets/audio/announcer_victory.wav', text: 'VICTORY ACHIEVED! SECTOR CLEARED!' },
      game_over: { file: 'assets/audio/announcer_game_over.wav', text: 'CRITICAL FAILURE! CHASSIS DESTROYED!' }
    };

    // Dedicated Boss Voice Map (WAV files recorded with accurate English phonetics)
    this.bossAudioCache = {};
    this.bossAudioMap = {
      behemoth: 'assets/audio/boss_behemoth.wav',
      scylla: 'assets/audio/boss_scylla.wav',
      gorgon: 'assets/audio/boss_gorgon.wav',
      colossus: 'assets/audio/boss_colossus.wav',
      harbinger: 'assets/audio/boss_harbinger.wav',
      overmind: 'assets/audio/boss_overmind.wav',
      ouroboros: 'assets/audio/boss_ouroboros.wav',
      chronos: 'assets/audio/boss_chronos_deus.wav',
      generic: 'assets/audio/boss_generic.wav'
    };

    // Backward-compatible alias mapping
    this.announcerAliases = {
      spree: 'surge',
      rampage: 'vortex',
      dominating: 'breach',
      unstoppable: 'supernova',
      godlike: 'singularity',
      rage: 'godengine',
      ace: 'phantom',
      untouchable: 'kinetic_zero',
      perfect: 'pristine'
    };

    // 10 Space Ambient Calm Music Tracks (Kevin MacLeod / Incompetech - Royalty Free CC-BY 4.0)
    this.ambientTracks = [
      { id: 'space_1990_b', title: 'Space 1990-B', artist: 'Kevin MacLeod', url: 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Space%201990-B.mp3' },
      { id: 'chill_wave', title: 'Chill Wave', artist: 'Kevin MacLeod', url: 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Chill%20Wave.mp3' },
      { id: 'airship_serenity', title: 'Airship Serenity', artist: 'Kevin MacLeod', url: 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Airship%20Serenity.mp3' },
      { id: 'crypto', title: 'Crypto', artist: 'Kevin MacLeod', url: 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Crypto.mp3' },
      { id: 'dream_culture', title: 'Dream Culture', artist: 'Kevin MacLeod', url: 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Dream%20Culture.mp3' },
      { id: 'equatorial_complex', title: 'Equatorial Complex', artist: 'Kevin MacLeod', url: 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Equatorial%20Complex.mp3' },
      { id: 'unwritten_return', title: 'Unwritten Return', artist: 'Kevin MacLeod', url: 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Unwritten%20Return.mp3' },
      { id: 'jellyfish_in_space', title: 'Jellyfish in Space', artist: 'Kevin MacLeod', url: 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Jellyfish%20in%20Space.mp3' },
      { id: 'lightless_dawn', title: 'Lightless Dawn', artist: 'Kevin MacLeod', url: 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Lightless%20Dawn.mp3' },
      { id: 'tranquility_base', title: 'Tranquility Base', artist: 'Kevin MacLeod', url: 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Tranquility%20Base.mp3' }
    ];
    this.currentAmbientTrackIdx = 0;

    // Safely load initial volumes if settingsManager is available
    if (typeof window !== 'undefined' && window.settingsManager) {
      try {
        const s = window.settingsManager.settings || {};
        const master = (typeof s.masterVolume === 'number' && !isNaN(s.masterVolume)) ? s.masterVolume : 0.8;
        const music = (typeof s.musicVolume === 'number' && !isNaN(s.musicVolume)) ? s.musicVolume : 0.55;
        const sfx = (typeof s.sfxVolume === 'number' && !isNaN(s.sfxVolume)) ? s.sfxVolume : 0.75;
        this.musicVolume = Math.max(0, Math.min(1, music * master));
        this.sfxVolume = Math.max(0, Math.min(1, sfx * master));
      } catch (e) {}
    }
  }

  init() {
    if (this.ctx) return;
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      this.ctx = new AudioContextClass();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(1.0, this.ctx.currentTime);

      this.filterNode = this.ctx.createBiquadFilter();
      this.filterNode.type = 'lowpass';
      this.filterNode.frequency.setValueAtTime(18000, this.ctx.currentTime);
      this.filterNode.Q.setValueAtTime(1.5, this.ctx.currentTime);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.setValueAtTime(this.isMuted ? 0 : this.musicVolume, this.ctx.currentTime);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.setValueAtTime(this.isMuted ? 0 : this.sfxVolume, this.ctx.currentTime);

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 64;

      // Routing
      this.musicGain.connect(this.filterNode);
      this.filterNode.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);

      this.initNoiseBuffers();
      this.initAnnouncerAudio();
    } catch (err) {
      console.warn('AudioContext init error:', err);
    }
  }

  initAnnouncerAudio() {
    try {
      Object.keys(this.announcerMap).forEach((key) => {
        const item = this.announcerMap[key];
        const audio = new Audio();
        audio.src = item.file;
        audio.preload = 'auto';
        this.announcerAudioCache[key] = audio;
      });
      Object.keys(this.bossAudioMap).forEach((key) => {
        const file = this.bossAudioMap[key];
        const audio = new Audio();
        audio.src = file;
        audio.preload = 'auto';
        this.bossAudioCache[key] = audio;
      });
    } catch (e) {
      console.warn('Announcer audio preload warning:', e);
    }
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

    // Pre-allocated player explosion shockwave noise buffer (1.0s)
    const shockLen = Math.floor(sr * 1.0);
    this.playerExplosionBuffer = this.ctx.createBuffer(1, shockLen, sr);
    const peData = this.playerExplosionBuffer.getChannelData(0);
    for (let i = 0; i < shockLen; i++) {
      peData[i] = Math.random() * 2 - 1;
    }
  }

  ensureContext() {
    if (!this.ctx) {
      this.init();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      try {
        const promise = this.ctx.resume();
        if (promise && typeof promise.catch === 'function') {
          promise.catch(() => {});
        }
      } catch (e) {}
    }
  }

  // ==========================================
  // MUSIC SEQUENCER (Dynamic Synthwave Engine)
  // ==========================================

  playAudioFileTrack(url) {
    if (!this.audioElementTrack) {
      this.audioElementTrack = new Audio();
      this.audioElementTrack.preload = 'auto';
    }
    const fullUrl = url.startsWith('http') ? url : (window.location.origin + '/' + url.replace(/^\//, ''));
    if (!this.audioElementTrack.src || !this.audioElementTrack.src.endsWith(url)) {
      this.audioElementTrack.src = fullUrl;
    }
    this.audioElementTrack.volume = this.isMuted ? 0 : Math.max(0, Math.min(1, this.musicVolume));

    // Try routing via Web Audio graph for local assets only; for cross-origin URLs keep direct audio to avoid CORS silence
    const isRemote = url.startsWith('http');
    if (this.ctx && !this.mediaElementSource && !isRemote) {
      try {
        this.mediaElementSource = this.ctx.createMediaElementSource(this.audioElementTrack);
        this.mediaElementSource.connect(this.musicGain);
        this.audioElementTrack.volume = 1.0;
      } catch (e) {
        this.mediaElementSource = null;
      }
    }

    const p = this.audioElementTrack.play();
    if (p !== undefined) {
      p.catch(() => {});
    }
  }

  playAmbientPlaylist(trackIndex = null) {
    if (this.timerId) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
    if (trackIndex !== null && typeof trackIndex === 'number') {
      this.currentAmbientTrackIdx = (trackIndex + this.ambientTracks.length) % this.ambientTracks.length;
    }
    const track = this.ambientTracks[this.currentAmbientTrackIdx];
    if (!track) return;

    if (!this.audioElementTrack) {
      this.audioElementTrack = new Audio();
    }
    this.audioElementTrack.loop = false; // Auto advance to next ambient track
    this.audioElementTrack.onended = () => {
      this.playNextAmbientTrack();
    };
    this.audioElementTrack.onerror = () => {
      console.warn('Ambient track load error, advancing to next track:', track.title);
      setTimeout(() => {
        if (this.isPlayingMusic) this.playNextAmbientTrack();
      }, 1000);
    };

    this.playAudioFileTrack(track.url);
    this.updateTrackHUD(track);
  }

  playNextAmbientTrack() {
    this.currentAmbientTrackIdx = (this.currentAmbientTrackIdx + 1) % this.ambientTracks.length;
    this.playAmbientPlaylist();
  }

  playPrevAmbientTrack() {
    this.currentAmbientTrackIdx = (this.currentAmbientTrackIdx - 1 + this.ambientTracks.length) % this.ambientTracks.length;
    this.playAmbientPlaylist();
  }

  getCurrentTrack() {
    return this.ambientTracks[this.currentAmbientTrackIdx] || null;
  }

  updateTrackHUD(track) {
    if (typeof window === 'undefined') return;
    const el = document.getElementById('currentTrackDisplay');
    if (el && track) {
      el.textContent = `${track.title} - ${track.artist}`;
    }
    const hudEl = document.getElementById('hudMusicTrack');
    if (hudEl && track) {
      hudEl.textContent = `🎵 ${track.title}`;
      hudEl.style.opacity = '1';
      setTimeout(() => { if (hudEl) hudEl.style.opacity = '0.5'; }, 4500);
    }
  }

  stopAudioFileTrack() {
    if (this.audioElementTrack) {
      this.audioElementTrack.pause();
      this.audioElementTrack.currentTime = 0;
    }
  }

  pauseAudioFileTrack() {
    if (this.audioElementTrack) {
      this.audioElementTrack.pause();
    }
  }

  resumeAudioFileTrack() {
    if (this.audioElementTrack && this.isPlayingMusic) {
      this.audioElementTrack.play().catch(() => {});
    }
  }

  startMusic() {
    this.ensureContext();
    if (!this.ctx) return;
    if (this.isPlayingMusic && (this.timerId || (this.audioElementTrack && !this.audioElementTrack.paused))) return;
    this.isPlayingMusic = true;

    const trackMode = (window.settingsManager && window.settingsManager.get('musicTrack')) || 'ambient_playlist';

    if (trackMode === 'ambient_playlist') {
      this.playAmbientPlaylist();
      return;
    }

    if (trackMode === 'chess_phonk') {
      if (this.timerId) {
        clearTimeout(this.timerId);
        this.timerId = null;
      }
      if (this.audioElementTrack) {
        this.audioElementTrack.loop = true;
        this.audioElementTrack.onended = null;
      }
      this.playAudioFileTrack('assets/audio/chess_soundtrack.mp3');
      return;
    }

    // Default procedural synthwave sequencer
    this.stopAudioFileTrack();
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
    this.stopAudioFileTrack();
  }

  setCombatState(state) {
    if (this.combatState === state) return;
    this.combatState = state;
    if (state === 'boss') {
      this.tempo = 136;
      if (this.filterNode && this.ctx) {
        try { this.filterNode.frequency.setTargetAtTime(19000, this.ctx.currentTime, 0.1); } catch (e) {}
      }
      if (this.audioElementTrack) {
        try { this.audioElementTrack.playbackRate = 1.04; } catch (_) {}
      }
    } else if (state === 'overdrive') {
      this.tempo = 142;
      if (this.audioElementTrack) {
        try { this.audioElementTrack.playbackRate = 1.08; } catch (_) {}
      }
    } else {
      this.tempo = 126;
      if (this.audioElementTrack) {
        try { this.audioElementTrack.playbackRate = 1.0; } catch (_) {}
      }
    }
  }

  scheduler() {
    if (!this.isPlayingMusic || !this.ctx) return;

    // Resync nextNoteTime if thread was throttled, tab hidden, or lag spike occurred
    if (this.nextNoteTime < this.ctx.currentTime) {
      this.nextNoteTime = this.ctx.currentTime + 0.05;
    }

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
    this.ensureContext();
    if (!this.ctx || this.isMuted) return;
    const now = performance.now();
    // Dynamic throttle: prevent auditory fatigue from rapid-fire streams
    if (now - this.lastLaserTime < (isHighRate ? 42 : 65)) return;
    this.lastLaserTime = now;

    const t = this.ctx.currentTime;
    const dur = isHighRate ? 0.055 : 0.085;

    // Subtle pitch variation (+/- 5%) prevents robotic monotone fatigue
    const pitchDetune = 1 + (Math.random() - 0.5) * 0.10;

    // 1. Plasma Core Tone (Warm Triangle swept down, filtered through resonant lowpass)
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(isHighRate ? 2400 : 1900, t);
    filter.Q.setValueAtTime(1.8, t);

    osc.type = 'triangle';
    const startF = (isHighRate ? 540 : 420) * pitchDetune;
    const endF = (isHighRate ? 140 : 90) * pitchDetune;

    osc.frequency.setValueAtTime(startF, t);
    osc.frequency.exponentialRampToValueAtTime(endF, t + dur);

    // Controlled, comfortable volume (0.075 / 0.05 instead of 0.22!)
    const targetVol = isHighRate ? 0.055 : 0.078;
    gain.gain.setValueAtTime(targetVol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(t);
    osc.stop(t + dur + 0.01);

    // 2. Micro Sub-Bass Kick (Adds physical weight & mass to shots instead of thin beeps)
    if (!isHighRate || Math.random() < 0.35) {
      const subOsc = this.ctx.createOscillator();
      const subGain = this.ctx.createGain();
      subOsc.type = 'sine';
      subOsc.frequency.setValueAtTime(130 * pitchDetune, t);
      subOsc.frequency.exponentialRampToValueAtTime(38, t + 0.038);

      subGain.gain.setValueAtTime(0.065, t);
      subGain.gain.exponentialRampToValueAtTime(0.001, t + 0.038);

      subOsc.connect(subGain);
      subGain.connect(this.sfxGain);

      subOsc.start(t);
      subOsc.stop(t + 0.04);
    }
  }

  playMissileLaunch() {
    this.ensureContext();
    if (!this.ctx || this.isMuted) return;
    const now = performance.now();
    if (now - this.lastMissileTime < 80) return;
    this.lastMissileTime = now;

    const t = this.ctx.currentTime;

    // 1. Rocket Propellant Ignition Hiss (Filtered noise whoosh)
    const noiseBuffer = this.smallExplosionBuffer || this.playerExplosionBuffer;
    if (noiseBuffer) {
      const noise = this.ctx.createBufferSource();
      noise.buffer = noiseBuffer;
      const noiseFilter = this.ctx.createBiquadFilter();
      noiseFilter.type = 'bandpass';
      noiseFilter.frequency.setValueAtTime(650, t);
      noiseFilter.frequency.linearRampToValueAtTime(1400, t + 0.14);
      noiseFilter.Q.setValueAtTime(2.0, t);

      const noiseGain = this.ctx.createGain();
      noiseGain.gain.setValueAtTime(0.12, t);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);

      noise.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(this.sfxGain);

      noise.start(t);
      noise.stop(t + 0.17);
    }

    // 2. Sub-Bass Thruster Punch (115Hz -> 40Hz)
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(115, t);
    osc.frequency.exponentialRampToValueAtTime(40, t + 0.16);

    gain.gain.setValueAtTime(0.14, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(t);
    osc.stop(t + 0.17);
  }

  playExplosion(isLarge = false) {
    this.ensureContext();
    if (!this.ctx || this.isMuted) return;
    const now = performance.now();
    if (!isLarge && now - this.lastExplosionTime < 45) return;
    this.lastExplosionTime = now;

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
    this.ensureContext();
    if (!this.ctx || this.isMuted) return;
    const now = performance.now();
    if (now - this.lastTeslaTime < 55) return;
    this.lastTeslaTime = now;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, t);
    filter.Q.setValueAtTime(2.2, t);

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(580, t);
    osc.frequency.setValueAtTime(280, t + 0.025);
    osc.frequency.setValueAtTime(880, t + 0.05);
    osc.frequency.setValueAtTime(180, t + 0.075);

    gain.gain.setValueAtTime(0.075, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.10);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(t);
    osc.stop(t + 0.11);
  }

  playBladeSlice() {
    this.ensureContext();
    if (!this.ctx || this.isMuted) return;
    const now = performance.now();
    if (now - this.lastBladeTime < 50) return;
    this.lastBladeTime = now;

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
    this.ensureContext();
    if (!this.ctx || this.isMuted) return;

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
    this.ensureContext();
    if (!this.ctx || this.isMuted) return;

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
    this.ensureContext();
    if (!this.ctx || this.isMuted) return;

    const now = performance.now();
    // Dynamic throttling: minimum 68ms interval prevents annoying machine-gun beeping
    if (now - this.lastPickupAudioTime < 68) {
      // Still advance combo pitch counter so subsequent chime reaches higher rewards
      this.gemComboPitch = (this.gemComboPitch + 1) % 8;
      return;
    }
    this.lastPickupAudioTime = now;

    if (now - this.lastGemTime < 550) {
      this.gemComboPitch = (this.gemComboPitch + 1) % 8;
    } else {
      this.gemComboPitch = 0;
    }
    this.lastGemTime = now;

    // Warm, mellow musical pentatonic scale in D major (D4, E4, F#4, A4, B4, D5, E5, F#5)
    // Shifted down from high screeching octaves to relaxing, pleasant chime frequencies
    const freqs = [293.66, 329.63, 369.99, 440.00, 493.88, 587.33, 659.25, 739.99];
    const pitch = freqs[this.gemComboPitch];

    const t = this.ctx.currentTime;
    const dur = 0.085;

    // 1. Soft Warm Crystal Marimba Note (Triangle wave through lowpass filter)
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1450, t);
    filter.Q.setValueAtTime(1.2, t);

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(pitch, t);

    // Gentle, non-intrusive volume (0.052 instead of 0.18!)
    gain.gain.setValueAtTime(0.052, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(t);
    osc.stop(t + dur + 0.01);

    // 2. Tactile "Water Drop / Bubble Pop" Sub-Body (145Hz -> 60Hz in 0.028s)
    // Gives each collected gem a tactile, organic, deeply satisfying pop feel
    const popOsc = this.ctx.createOscillator();
    const popGain = this.ctx.createGain();

    popOsc.type = 'sine';
    popOsc.frequency.setValueAtTime(145, t);
    popOsc.frequency.exponentialRampToValueAtTime(60, t + 0.028);

    popGain.gain.setValueAtTime(0.042, t);
    popGain.gain.exponentialRampToValueAtTime(0.001, t + 0.028);

    popOsc.connect(popGain);
    popGain.connect(this.sfxGain);

    popOsc.start(t);
    popOsc.stop(t + 0.03);
  }

  playLevelUp() {
    this.ensureContext();
    if (!this.ctx || this.isMuted) return;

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
    this.ensureContext();
    if (!this.ctx || this.isMuted) return;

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
    this.ensureContext();
    if (!this.ctx || this.isMuted) return;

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
    this.ensureContext();
    if (!this.ctx || this.isMuted) return;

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
    this.ensureContext();
    if (!this.ctx || this.isMuted) return;

    const t = this.ctx.currentTime;

    // Layer 1: Haptic Low Thud (Gives the button physical weight & premium console feel)
    const subOsc = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(115, t);
    subOsc.frequency.exponentialRampToValueAtTime(42, t + 0.045);

    subGain.gain.setValueAtTime(0.11, t);
    subGain.gain.exponentialRampToValueAtTime(0.001, t + 0.045);

    subOsc.connect(subGain);
    subGain.connect(this.sfxGain);
    subOsc.start(t);
    subOsc.stop(t + 0.05);

    // Layer 2: Cyber-Glass Optic Chime (Dual resonant harmonics: A6 1760Hz & E7 2640Hz)
    [1760, 2640].forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(3200, t);
      filter.Q.setValueAtTime(1.5, t);

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);

      const vol = idx === 0 ? 0.07 : 0.045;
      gain.gain.setValueAtTime(vol, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.055);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(t);
      osc.stop(t + 0.06);
    });

    // Layer 3: Tactile Mechanical Micro-Click (Filtered transient noise snap)
    const noiseBuffer = this.smallExplosionBuffer || this.playerExplosionBuffer;
    if (noiseBuffer) {
      const noise = this.ctx.createBufferSource();
      noise.buffer = noiseBuffer;
      const noiseFilter = this.ctx.createBiquadFilter();
      noiseFilter.type = 'highpass';
      noiseFilter.frequency.setValueAtTime(4200, t);

      const noiseGain = this.ctx.createGain();
      noiseGain.gain.setValueAtTime(0.038, t);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, t + 0.015);

      noise.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(this.sfxGain);

      noise.start(t);
      noise.stop(t + 0.02);
    }
  }

  playUIHover() {
    this.ensureContext();
    if (!this.ctx || this.isMuted) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1420, t);
    filter.Q.setValueAtTime(2.2, t);

    // Soft, delicate tactile tick - barely audible, elegant glass contact
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1420, t);

    gain.gain.setValueAtTime(0.018, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.018);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(t);
    osc.stop(t + 0.022);
  }

  playUIModalOpen() {
    this.ensureContext();
    if (!this.ctx || this.isMuted) return;
    const t = this.ctx.currentTime;

    // Holographic Projection Shimmer (Ascending chord: D5 -> A5 -> D6)
    [587.33, 880.00, 1174.66].forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t + i * 0.025);
      gain.gain.setValueAtTime(0.045, t + i * 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.025 + 0.12);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t + i * 0.025);
      osc.stop(t + i * 0.025 + 0.13);
    });
  }

  playUIModalClose() {
    this.ensureContext();
    if (!this.ctx || this.isMuted) return;
    const t = this.ctx.currentTime;

    // Holographic Dissolve (Descending soft chord: A5 -> D5)
    [880.00, 587.33].forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t + i * 0.02);
      gain.gain.setValueAtTime(0.035, t + i * 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.02 + 0.09);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t + i * 0.02);
      osc.stop(t + i * 0.02 + 0.10);
    });
  }

  playPlayerExplosion() {
    this.ensureContext();
    if (!this.ctx || this.isMuted) return;
    const t = this.ctx.currentTime;

    // 1. Deep Sub-Bass Impact Boom (65Hz -> 16Hz)
    const sub = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(65, t);
    sub.frequency.exponentialRampToValueAtTime(16, t + 1.2);
    subGain.gain.setValueAtTime(0.85, t);
    subGain.gain.exponentialRampToValueAtTime(0.001, t + 1.3);
    sub.connect(subGain);
    subGain.connect(this.sfxGain);
    sub.start(t);
    sub.stop(t + 1.35);

    // 2. White Noise Shockwave Blast using precomputed buffer
    try {
      const buffer = this.playerExplosionBuffer || this.largeExplosionBuffer;
      if (buffer) {
        const whiteNoise = this.ctx.createBufferSource();
        whiteNoise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(800, t);
        filter.frequency.exponentialRampToValueAtTime(60, t + 0.9);

        const noiseGain = this.ctx.createGain();
        noiseGain.gain.setValueAtTime(0.7, t);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, t + 0.95);

        whiteNoise.connect(filter);
        filter.connect(noiseGain);
        noiseGain.connect(this.sfxGain);
        whiteNoise.start(t);
      }
    } catch(e) {}

    // 3. High Shatter Crack
    const crack = this.ctx.createOscillator();
    const crackGain = this.ctx.createGain();
    crack.type = 'sawtooth';
    crack.frequency.setValueAtTime(320, t);
    crack.frequency.exponentialRampToValueAtTime(40, t + 0.25);
    crackGain.gain.setValueAtTime(0.5, t);
    crackGain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
    crack.connect(crackGain);
    crackGain.connect(this.sfxGain);
    crack.start(t);
    crack.stop(t + 0.3);
  }

  playHazardWarning() {
    this.ensureContext();
    if (!this.ctx || this.isMuted) return;
    const t = this.ctx.currentTime;

    // Tactical two-tone proximity alert: 587.33 (D5) -> 880 (A5)
    [0, 0.12].forEach((offset, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(idx === 0 ? 587.33 : 880, t + offset);
      gain.gain.setValueAtTime(0.2, t + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, t + offset + 0.1);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t + offset);
      osc.stop(t + offset + 0.11);
    });
  }

  // Audio frequency analyser data for HUD / visualizer
  getVisualizerData() {
    if (!this.analyser) return null;
    const data = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteFrequencyData(data);
    return data;
  }

  setVolume(musicVol, sfxVol) {
    if (typeof musicVol === 'number' && !isNaN(musicVol)) {
      this.musicVolume = Math.max(0, Math.min(1, musicVol));
    }
    if (typeof sfxVol === 'number' && !isNaN(sfxVol)) {
      this.sfxVolume = Math.max(0, Math.min(1, sfxVol));
    }
    if (this.musicGain && this.ctx) {
      const targetMusic = this.isMuted ? 0 : this.musicVolume;
      try {
        this.musicGain.gain.setValueAtTime(targetMusic, this.ctx.currentTime);
      } catch (e) {
        this.musicGain.gain.value = targetMusic;
      }
    }
    if (this.audioElementTrack) {
      this.audioElementTrack.muted = this.isMuted;
      if (!this.mediaElementSource) {
        this.audioElementTrack.volume = this.isMuted ? 0 : this.musicVolume;
      }
    }
    if (this.sfxGain && this.ctx) {
      const targetSfx = this.isMuted ? 0 : this.sfxVolume;
      try {
        this.sfxGain.gain.setValueAtTime(targetSfx, this.ctx.currentTime);
      } catch (e) {
        this.sfxGain.gain.value = targetSfx;
      }
    }
  }

  toggleMute(forceState = null) {
    this.isMuted = (forceState !== null) ? !!forceState : !this.isMuted;
    this.setVolume(this.musicVolume, this.sfxVolume);
    return this.isMuted;
  }

  // ==========================================================================
  // MORTAL KOMBAT STYLE BOSS ANNOUNCER & KILLSTREAK SHOUTS
  // Deep sub-bass synthesis combined with pitched gruff voice calls
  // ==========================================================================

  speakGruff(text, pitch = 0.22, rate = 0.82) {
    if (this.isMuted) return;
    if (!('speechSynthesis' in window)) return;

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.pitch = Math.max(0.1, Math.min(2.0, pitch));
      utterance.rate = Math.max(0.4, Math.min(1.5, rate));
      utterance.volume = Math.min(1.0, this.sfxVolume * 1.2);

      const voices = window.speechSynthesis.getVoices();
      if (voices && voices.length > 0) {
        // Prefer deep male English voices
        const deepVoice = voices.find(v => 
          (v.lang.startsWith('en') && (v.name.includes('David') || v.name.includes('Male') || v.name.includes('George') || v.name.includes('Daniel') || v.name.includes('Google US English')))
        ) || voices.find(v => v.lang.startsWith('en')) || voices[0];
        if (deepVoice) utterance.voice = deepVoice;
      }

      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.warn('Speech synthesis error:', e);
    }
  }

  playBossAnnouncer(name, subtitle = '') {
    this.ensureContext();
    if (!this.ctx || this.isMuted) return;

    const t = this.ctx.currentTime;

    // 1. Apocalyptic Sub-Bass Shockwave (42Hz -> 20Hz)
    const subOsc = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(46, t);
    subOsc.frequency.exponentialRampToValueAtTime(18, t + 1.2);

    subGain.gain.setValueAtTime(0.7, t);
    subGain.gain.exponentialRampToValueAtTime(0.001, t + 1.4);

    subOsc.connect(subGain);
    subGain.connect(this.sfxGain);
    subOsc.start(t);
    subOsc.stop(t + 1.45);

    // 2. Ominous Low Brass Saw Drone (D1 & A1)
    [36.71, 55.0, 73.42].forEach((freq) => {
      const brassOsc = this.ctx.createOscillator();
      const brassFilter = this.ctx.createBiquadFilter();
      const brassGain = this.ctx.createGain();

      brassOsc.type = 'sawtooth';
      brassOsc.frequency.setValueAtTime(freq, t);

      brassFilter.type = 'lowpass';
      brassFilter.frequency.setValueAtTime(320, t);
      brassFilter.frequency.exponentialRampToValueAtTime(90, t + 1.8);
      brassFilter.Q.setValueAtTime(4.0, t);

      brassGain.gain.setValueAtTime(0.35, t);
      brassGain.gain.exponentialRampToValueAtTime(0.001, t + 1.8);

      brassOsc.connect(brassFilter);
      brassFilter.connect(brassGain);
      brassGain.connect(this.sfxGain);

      brassOsc.start(t);
      brassOsc.stop(t + 1.85);
    });

    // 3. Menacing Klaxon Stabs
    [0.15, 0.45, 0.75].forEach((offset) => {
      const klaxon = this.ctx.createOscillator();
      const kGain = this.ctx.createGain();
      klaxon.type = 'square';
      klaxon.frequency.setValueAtTime(920, t + offset);
      klaxon.frequency.setValueAtTime(680, t + offset + 0.1);

      kGain.gain.setValueAtTime(0.3, t + offset);
      kGain.gain.exponentialRampToValueAtTime(0.001, t + offset + 0.22);

      klaxon.connect(kGain);
      kGain.connect(this.sfxGain);
      klaxon.start(t + offset);
      klaxon.stop(t + offset + 0.23);
    });

    // 4. Studio WAV Boss Voice Callout with accurate English phonetics & pronunciation
    const cleanName = (name || 'BOSS').replace(/[-_]/g, ' ').toUpperCase();
    const lower = cleanName.toLowerCase();
    let bossKey = 'generic';
    if (lower.includes('behemoth')) bossKey = 'behemoth';
    else if (lower.includes('scylla')) bossKey = 'scylla';
    else if (lower.includes('gorgon')) bossKey = 'gorgon';
    else if (lower.includes('colossus')) bossKey = 'colossus';
    else if (lower.includes('harbinger')) bossKey = 'harbinger';
    else if (lower.includes('overmind')) bossKey = 'overmind';
    else if (lower.includes('ouroboros')) bossKey = 'ouroboros';
    else if (lower.includes('chrono') || lower.includes('leviathan') || lower.includes('deus')) bossKey = 'chronos';

    const fallbackPhrase = `WARNING! ${cleanName}! PREPARE TO DIE!`;

    // Slight delay so the sub-boom hits first like MK
    setTimeout(() => {
      if (this.isMuted) return;
      const cached = this.bossAudioCache[bossKey] || this.bossAudioCache['generic'];
      if (cached) {
        try {
          cached.currentTime = 0;
          cached.volume = Math.min(1.0, this.sfxVolume * 1.35);
          const p = cached.play();
          if (p !== undefined) {
            p.catch(() => {
              this.speakGruff(fallbackPhrase, 0.2, 0.78);
            });
          }
        } catch (e) {
          this.speakGruff(fallbackPhrase, 0.2, 0.78);
        }
      } else {
        this.speakGruff(fallbackPhrase, 0.2, 0.78);
      }
    }, 280);
  }

  speakCyberAnnouncer(text) {
    if (this.isMuted) return;
    if (!('speechSynthesis' in window)) return;

    // Speech throttle: prevent rapid-fire chattering
    const now = performance.now();
    if (this.lastAnnouncerSpokenTime && (now - this.lastAnnouncerSpokenTime < 7500)) {
      return;
    }
    this.lastAnnouncerSpokenTime = now;

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.pitch = 1.12; // Bright, energetic, clear cyber arcade announcer (NOT gruff)
      utterance.rate = 1.15;  // Fast-paced, punchy, exciting cadence
      utterance.volume = Math.min(1.0, this.sfxVolume * 1.35);

      const voices = window.speechSynthesis.getVoices();
      if (voices && voices.length > 0) {
        // Prioritize clear, natural, energetic modern voices (Zira, Jenny, Aria, Google, etc.)
        const cyberVoice = voices.find((v) => 
          v.lang.startsWith('en') && (
            v.name.includes('Zira') ||
            v.name.includes('Jenny') ||
            v.name.includes('Aria') ||
            v.name.includes('Natural') ||
            v.name.includes('Google US English') ||
            v.name.includes('Samantha') ||
            v.name.includes('Victoria')
          )
        ) || voices.find((v) => v.lang.startsWith('en')) || voices[0];
        if (cyberVoice) utterance.voice = cyberVoice;
      }

      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.warn('Cyber speech synthesis error:', e);
    }
  }

  playStreakAnnouncer(type) {
    this.ensureContext();
    if (!this.ctx || this.isMuted) return;

    const t = this.ctx.currentTime;

    // 1. Triumphant C-Major Synth Fanfare Chords
    const chordNotes = [261.63, 329.63, 392.00, 523.25, 659.25];
    chordNotes.forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, t + i * 0.035);

      gain.gain.setValueAtTime(0.18, t + i * 0.035);
      gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.035 + 0.55);

      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t + i * 0.035);
      osc.stop(t + i * 0.035 + 0.6);
    });

    // 2. High-energy digital telemetry chirp (futuristic arcade alert)
    const chirp = this.ctx.createOscillator();
    const cGain = this.ctx.createGain();
    chirp.type = 'sine';
    chirp.frequency.setValueAtTime(1400, t);
    chirp.frequency.exponentialRampToValueAtTime(2200, t + 0.12);
    cGain.gain.setValueAtTime(0.24, t);
    cGain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
    chirp.connect(cGain);
    cGain.connect(this.sfxGain);
    chirp.start(t);
    chirp.stop(t + 0.16);

    // 3. Sub thump
    const sub = this.ctx.createOscillator();
    const sGain = this.ctx.createGain();
    sub.type = 'triangle';
    sub.frequency.setValueAtTime(110, t);
    sub.frequency.exponentialRampToValueAtTime(35, t + 0.28);
    sGain.gain.setValueAtTime(0.35, t);
    sGain.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    sub.connect(sGain);
    sGain.connect(this.sfxGain);
    sub.start(t);
    sub.stop(t + 0.32);

    // 4. Resolve tier & Play Dedicated Cyber Announcer Voice
    const resolvedTier = this.announcerAliases[type] || type;
    const callout = this.announcerMap[resolvedTier] || this.announcerMap['surge'];

    // Play high-fidelity audio asset first with SpeechSynthesis fallback
    const cachedAudio = this.announcerAudioCache[resolvedTier];
    if (cachedAudio) {
      try {
        cachedAudio.currentTime = 0;
        cachedAudio.volume = Math.min(1.0, this.sfxVolume * 1.35);
        const playPromise = cachedAudio.play();
        if (playPromise !== undefined) {
          playPromise.catch(() => {
            this.speakCyberAnnouncer(callout.text);
          });
        }
      } catch (err) {
        this.speakCyberAnnouncer(callout.text);
      }
    } else {
      this.speakCyberAnnouncer(callout.text);
    }
  }
}

// Global instance
window.soundEngine = new SoundEngine();

// Universal User Interaction Unlock Listener for Web Audio Autoplay Policy
(function setupUniversalAudioUnlock() {
  const unlockAudioContext = () => {
    if (window.soundEngine) {
      window.soundEngine.ensureContext();
    }
  };

  ['pointerdown', 'touchstart', 'mousedown', 'keydown', 'click'].forEach((evtType) => {
    window.addEventListener(evtType, unlockAudioContext, { passive: true });
  });

  // Re-verify on window focus or visibility change
  window.addEventListener('focus', unlockAudioContext, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      unlockAudioContext();
    }
  }, { passive: true });
})();
