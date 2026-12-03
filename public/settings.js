// ============================================================================
// NEON OVERDRIVE // SETTINGS & CONFIGURATION MANAGER
// ============================================================================

class SettingsManager {
  constructor() {
    this.storageKey = 'neon_overdrive_settings';
    this.defaults = {
      // Graphics
      quality: 'high', // 'ultra', 'high', 'medium', 'low'
      fpsLimit: 'auto', // 'auto' (60fps mobile / uncapped desktop), '60', '30', '120'
      bloom: true,
      scanlines: true,
      screenShake: 0.5, // 0.0 to 1.5 (0.5 is comfortable, cinema-grade recoil)
      damageNumbers: true,
      dynamicLighting: true,
      fpsCounter: true,

      // Audio
      masterVolume: 0.8,
      musicVolume: 0.42,
      sfxVolume: 0.70,
      musicTrack: 'ambient_playlist', // 'ambient_playlist', 'procedural', 'chess_phonk'
      bassBoost: true,

      // Controls & Scaling
      autoAim: true,
      crosshair: 'reticle', // 'reticle', 'dot', 'cross'
      mobileScale: 'auto' // 'auto', 'compact', 'standard', 'pc'
    };

    this.settings = this.loadSettings();
    this.applyAll();
  }

  loadSettings() {
    try {
      const raw = localStorage.getItem(this.storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed.masterVolume !== 'number' || isNaN(parsed.masterVolume)) {
          parsed.masterVolume = this.defaults.masterVolume;
        }
        if (typeof parsed.musicVolume !== 'number' || isNaN(parsed.musicVolume)) {
          parsed.musicVolume = this.defaults.musicVolume;
        }
        if (typeof parsed.sfxVolume !== 'number' || isNaN(parsed.sfxVolume)) {
          parsed.sfxVolume = this.defaults.sfxVolume;
        }
        return Object.assign({}, this.defaults, parsed);
      }
    } catch (e) {
      console.warn('Could not load settings from localStorage', e);
    }
    return Object.assign({}, this.defaults);
  }

  saveSettings() {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.settings));
    } catch (e) {
      console.warn('Could not save settings to localStorage', e);
    }
    this.applyAll();
  }

  set(key, value) {
    this.settings[key] = value;
    this.saveSettings();
  }

  get(key) {
    return this.settings[key];
  }

  applyAll() {
    // Apply to SoundEngine if available
    if (window.soundEngine) {
      const master = (typeof this.settings.masterVolume === 'number' && !isNaN(this.settings.masterVolume)) 
        ? Math.max(0, Math.min(1, this.settings.masterVolume)) 
        : 0.8;
      const music = (typeof this.settings.musicVolume === 'number' && !isNaN(this.settings.musicVolume)) 
        ? Math.max(0, Math.min(1, this.settings.musicVolume)) 
        : 0.55;
      const sfx = (typeof this.settings.sfxVolume === 'number' && !isNaN(this.settings.sfxVolume)) 
        ? Math.max(0, Math.min(1, this.settings.sfxVolume)) 
        : 0.75;
      window.soundEngine.setVolume(music * master, sfx * master);
    }

    // Apply to CanvasRenderer if available
    if (window.gameInstance && window.gameInstance.renderer) {
      const r = window.gameInstance.renderer;
      // Keep expensive Skia Gaussian blur (shadowBlur) off on mobile unless explicitly Ultra
      r.enableBloom = this.settings.bloom && this.settings.quality !== 'low' && (!r.isMobile || this.settings.quality === 'ultra');
      r.allowShadowBlur = Boolean(r.enableBloom && !r.isMobile);
      if (window.CanvasRenderer) window.CanvasRenderer.allowShadowBlur = r.allowShadowBlur;
      r.enableScanlines = this.settings.scanlines;
      r.enableDynamicLighting = this.settings.dynamicLighting && this.settings.quality !== 'low';
      r.showFps = this.settings.fpsCounter;
      r.shakeMultiplier = this.settings.screenShake;

      // Update mobile camera zoom & FPS limit
      if (typeof window.gameInstance.updateFpsLimit === 'function') {
        window.gameInstance.updateFpsLimit();
      }
      if (typeof window.gameInstance.getEffectiveZoom === 'function') {
        const zoom = window.gameInstance.getEffectiveZoom();
        r.camera.targetZoom = zoom;
      }
    }
  }

  resetToDefaults() {
    this.settings = Object.assign({}, this.defaults);
    this.saveSettings();
  }
}

// Global instance
window.settingsManager = new SettingsManager();
