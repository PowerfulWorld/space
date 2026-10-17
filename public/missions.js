// ============================================================================
// NEON OVERDRIVE // GALAXY MISSIONS & HYPERSPACE WARP SEQUENCE CONTROLLER
// Handcrafted Sector Directives, In-Game HUD Tracker & Intergalactic Warp Jumps
// ============================================================================

const GALAXY_SECTORS = [
  {
    id: 'sector_nexus',
    num: 1,
    name: 'Sector I: Neon Nexus',
    sub: 'Cyber Core & Defense Grid',
    color: '#00f3ff',
    bossName: 'Giga-Behemoth Prime',
    bossId: 'giga_behemoth',
    creditBonus: 100,
    objectives: [
      { id: 'kills', desc: 'Eliminate 60 Hostile Drones', target: 60, current: 0, metric: 'kills' },
      { id: 'crystals', desc: 'Harvest 250 Energy Crystals', target: 250, current: 0, metric: 'crystals' },
      { id: 'boss', desc: 'Destroy Giga-Behemoth Prime', target: 1, current: 0, metric: 'boss_giga_behemoth' }
    ]
  },
  {
    id: 'sector_bio_void',
    num: 2,
    name: 'Sector II: Bio-Void (Emerald Galaxy)',
    sub: 'Emerald Nebula & Hive Bio-Spores',
    color: '#00ff88',
    bossName: 'Hive Queen Scylla',
    bossId: 'hive_queen_scylla',
    creditBonus: 150,
    objectives: [
      { id: 'kills', desc: 'Purge 120 Bio-Leeches & Swarms', target: 120, current: 0, metric: 'kills' },
      { id: 'meteors', desc: 'Shatter 6 Toxin Asteroids', target: 6, current: 0, metric: 'meteors' },
      { id: 'boss', desc: 'Annihilate Hive Queen Scylla', target: 1, current: 0, metric: 'boss_hive_queen_scylla' }
    ]
  },
  {
    id: 'sector_singularity',
    num: 3,
    name: 'Sector III: Event Horizon',
    sub: 'Dark Matter Rifts & Void Gorgons',
    color: '#bd00ff',
    bossName: 'Ancient Void Gorgon',
    bossId: 'void_gorgon',
    creditBonus: 200,
    objectives: [
      { id: 'kills', desc: 'Eliminate 180 Singularity Vessels', target: 180, current: 0, metric: 'kills' },
      { id: 'survive', desc: 'Survive 4:00 Minutes in Gravity Void', target: 240, current: 0, metric: 'survival_time' },
      { id: 'boss', desc: 'Vanquish the Void Gorgon', target: 1, current: 0, metric: 'boss_void_gorgon' }
    ]
  },
  {
    id: 'sector_solar_flare',
    num: 4,
    name: 'Sector IV: Solar Tempest',
    sub: 'Plasma Storms & Mech Dreadnoughts',
    color: '#ffaa00',
    bossName: 'Chrono-Leviathan',
    bossId: 'chrono_leviathan',
    creditBonus: 250,
    objectives: [
      { id: 'kills', desc: 'Neutralize 240 Solar Mech Cruisers', target: 240, current: 0, metric: 'kills' },
      { id: 'combo', desc: 'Attain a x40 Kill Combo', target: 40, current: 0, metric: 'max_combo' },
      { id: 'boss', desc: 'Obliterate Chrono-Leviathan', target: 1, current: 0, metric: 'boss_chrono_leviathan' }
    ]
  },
  {
    id: 'sector_absolute_zero',
    num: 5,
    name: 'Sector V: Andromeda Abyss',
    sub: 'Infinite Mythic Void & Apex Overlords',
    color: '#ff0055',
    bossName: 'Nexus Architect Prime',
    bossId: 'nexus_architect',
    creditBonus: 350,
    objectives: [
      { id: 'kills', desc: 'Survive the Endless Abyss (350 Kills)', target: 350, current: 0, metric: 'kills' },
      { id: 'overdrive', desc: 'Detonate 6 Overdrive Ultimates', target: 6, current: 0, metric: 'overdrives' },
      { id: 'boss', desc: 'Decimate Nexus Architect', target: 1, current: 0, metric: 'boss_nexus_architect' }
    ]
  },
  {
    id: 'sector_solar_forge',
    num: 6,
    name: 'Sector VI: Solar Forge',
    sub: 'Incandescent Stellar Reactor & Prominences',
    color: '#ff3700',
    bossName: 'Solar Colossus Ignis',
    bossId: 'solar_colossus',
    creditBonus: 450,
    objectives: [
      { id: 'kills', desc: 'Annihilate 450 Solar Mech Cruisers', target: 450, current: 0, metric: 'kills' },
      { id: 'meteors', desc: 'Shatter 12 Solar Magma Asteroids', target: 12, current: 0, metric: 'meteors' },
      { id: 'boss', desc: 'Extinguish Solar Colossus Ignis', target: 1, current: 0, metric: 'boss_solar_colossus' }
    ]
  },
  {
    id: 'sector_oblivion_rift',
    num: 7,
    name: 'Sector VII: Oblivion Rift',
    sub: 'Space-Time Collapse & Void Extinction',
    color: '#9000ff',
    bossName: 'Oblivion Harbinger Abyss',
    bossId: 'oblivion_harbinger',
    creditBonus: 600,
    objectives: [
      { id: 'kills', desc: 'Purge 600 Void Hostiles in Singularity', target: 600, current: 0, metric: 'kills' },
      { id: 'survive', desc: 'Endure 6:00 Minutes in Gravitational Collapse', target: 360, current: 0, metric: 'survival_time' },
      { id: 'boss', desc: 'Banish the Oblivion Harbinger', target: 1, current: 0, metric: 'boss_oblivion_harbinger' }
    ]
  },
  {
    id: 'sector_omega_core',
    num: 8,
    name: 'Sector VIII: Omega Core',
    sub: 'Supreme Digital Singularity & Cyber Overlords',
    color: '#00ffcc',
    bossName: 'Apex Cyber-Overmind',
    bossId: 'apex_overmind',
    creditBonus: 750,
    objectives: [
      { id: 'kills', desc: 'Vaporize 800 Apex Matrix Drones', target: 800, current: 0, metric: 'kills' },
      { id: 'overdrive', desc: 'Detonate 10 Overdrive Ultimates', target: 10, current: 0, metric: 'overdrives' },
      { id: 'boss', desc: 'Shatter the Apex Cyber-Overmind', target: 1, current: 0, metric: 'boss_apex_overmind' }
    ]
  },
  {
    id: 'sector_hyper_rift',
    num: 9,
    name: 'Sector IX: Hyper-Dimensional Rift',
    sub: 'Non-Euclidean Chaos & Rift Horrors',
    color: '#ff00aa',
    bossName: 'Cosmic Chimera Ouroboros',
    bossId: 'cosmic_ouroboros',
    creditBonus: 950,
    objectives: [
      { id: 'kills', desc: 'Purge 1,000 Dimensional Void Horrors', target: 1000, current: 0, metric: 'kills' },
      { id: 'meteors', desc: 'Shatter 16 Astral Hyper-Shards', target: 16, current: 0, metric: 'meteors' },
      { id: 'boss', desc: 'Vanquish Cosmic Chimera Ouroboros', target: 1, current: 0, metric: 'boss_cosmic_ouroboros' }
    ]
  },
  {
    id: 'sector_god_engine',
    num: 10,
    name: 'Sector X: The Primordial God-Engine',
    sub: 'Origin Singularity & Machine Deus',
    color: '#ffe600',
    bossName: 'Chronos Deus Prime',
    bossId: 'chronos_deus',
    creditBonus: 1200,
    objectives: [
      { id: 'kills', desc: 'Slay 1,500 Seraphic Defense Guardians', target: 1500, current: 0, metric: 'kills' },
      { id: 'overdrive', desc: 'Detonate 14 Overdrive Ultimates', target: 14, current: 0, metric: 'overdrives' },
      { id: 'boss', desc: 'Obliterate Chronos Deus Prime', target: 1, current: 0, metric: 'boss_chronos_deus' }
    ]
  },
  {
    id: 'sector_endless_apex',
    num: 11,
    name: 'Sector XI: Celestial Ascension (NG+ Infinite Loop)',
    sub: 'Transcendent Cosmic Overlord Realm',
    color: '#ffffff',
    bossName: 'Omni-Empowered Apex Pantheon',
    bossId: 'apex_overmind',
    creditBonus: 1500,
    objectives: [
      { id: 'kills', desc: 'Annihilate 2,000 Transcendent Entities', target: 2000, current: 0, metric: 'kills' },
      { id: 'survive', desc: 'Survive 12:00 Minutes in Pantheon Reality', target: 720, current: 0, metric: 'survival_time' },
      { id: 'boss', desc: 'Defeat the Infinite Apex Pantheon', target: 1, current: 0, metric: 'boss_apex_overmind' }
    ]
  }
];

class GalaxyMissionManager {
  constructor(game, sectorIndex = 0) {
    this.game = game;
    this.currentSectorIndex = typeof sectorIndex === 'number' ? sectorIndex : 0;
    this.activeSector = GALAXY_SECTORS[this.currentSectorIndex] || GALAXY_SECTORS[0];
    this.isWarpReady = false;
    this.isWarping = false;
    this.warpTimer = 0;

    // Reset objectives state
    this.initSector(this.currentSectorIndex);
  }

  initSector(index) {
    this.currentSectorIndex = Math.min(index, GALAXY_SECTORS.length - 1);
    const template = GALAXY_SECTORS[this.currentSectorIndex];
    this.activeSector = {
      ...template,
      objectives: template.objectives.map(o => ({ ...o, current: 0, done: false }))
    };
    this.isWarpReady = false;
    this.isWarping = false;
    this.updateHUDTracker();
  }

  recordProgress(metric, value = 1, isCumulative = false) {
    if (!this.activeSector || this.isWarpReady || this.isWarping) return;
    const objs = this.activeSector.objectives;
    if (!Array.isArray(objs) || objs.length === 0) return;

    for (let obj of objs) {
      if (obj.metric === metric) {
        if (isCumulative) {
          obj.current = Math.max(obj.current, value);
        } else {
          obj.current += value;
        }
        if (obj.current >= obj.target) {
          obj.current = obj.target;
          if (!obj.done) {
            obj.done = true;
            this.showObjectiveCompleteToast(obj.desc);
          }
        }
      }
    }

    this.updateHUDTracker();

    // Strictly ensure EVERY objective has been completed and target met
    const allCompleted = objs.length > 0 && objs.every(o => o.done === true && o.current >= o.target);
    if (allCompleted && !this.isWarpReady && !this.isWarping) {
      this.triggerWarpGateActivation();
    }
  }

  showObjectiveCompleteToast(desc) {
    // If a toast already exists, immediately clear it to avoid stacking or freezing
    if (this.activeObjectiveToast) {
      try { this.activeObjectiveToast.remove(); } catch (_) {}
      this.activeObjectiveToast = null;
    }
    clearTimeout(this._objectiveToastTimeout);

    const toast = document.createElement('div');
    toast.className = 'objective-toast';
    toast.innerHTML = `
      <span class="toast-check">✅</span>
      <span class="toast-text">OBJECTIVE COMPLETE: ${desc}</span>
    `;
    document.body.appendChild(toast);
    this.activeObjectiveToast = toast;

    requestAnimationFrame(() => toast.classList.add('show'));

    this._objectiveToastTimeout = setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => {
        try { toast.remove(); } catch (_) {}
        if (this.activeObjectiveToast === toast) this.activeObjectiveToast = null;
      }, 350);
    }, 2400);

    if (window.soundEngine && window.soundEngine.playLevelUp) {
      window.soundEngine.playLevelUp();
    }
  }

  triggerWarpGateActivation() {
    this.isWarpReady = true;

    // Add credits & warp core reward
    if (window.techTreeManager) {
      window.techTreeManager.addCredits(this.activeSector.creditBonus);
      window.techTreeManager.addWarpCore(1);
    }

    // Spawn massive Warp Gate in game
    const p = this.game.player;
    this.game.shockwaves.push({
      x: p.x,
      y: p.y,
      radius: 10,
      maxRadius: 500,
      speed: 600,
      color: '#ffe600',
      damage: 0
    });

    if (this.game.renderer) {
      this.game.renderer.camera.addTrauma(0.4);
    }

    // Show Warp Ready Banner with strict auto-dismiss timer
    const warpBanner = document.getElementById('warpGateBanner');
    if (warpBanner) {
      warpBanner.classList.remove('hidden');
      const titleEl = document.getElementById('warpGateTitle');
      if (titleEl) {
        titleEl.textContent = `🌌 HYPERSPACE WARP GATE ONLINE: ${this.activeSector.name} CLEARED!`;
      }
      clearTimeout(this._warpBannerTimeout);
      this._warpBannerTimeout = setTimeout(() => {
        warpBanner.classList.add('hidden');
      }, 2600);
    }

    // Auto trigger warp jump after short celebration
    clearTimeout(this._warpJumpTimeout);
    this._warpJumpTimeout = setTimeout(() => {
      this.executeHyperspaceJump();
    }, 3200);
  }

  executeHyperspaceJump() {
    if (this.isWarping) return;
    this.isWarping = true;

    // Guaranteed cleanup of warpGateBanner
    const warpBanner = document.getElementById('warpGateBanner');
    if (warpBanner) warpBanner.classList.add('hidden');

    const nextSector = GALAXY_SECTORS[(this.currentSectorIndex + 1) % GALAXY_SECTORS.length];

    // Trigger in-game warp surge directly in game canvas
    if (this.game) {
      this.game.isWarpSurge = true;
      this.game.warpSurgeTimer = 3.6;
      this.game.warpSurgeDuration = 3.6;
      this.game.warpNextSector = nextSector;
      if (this.game.renderer) {
        this.game.renderer.camera.addTrauma(0.35);
      }
    }

    if (window.achievementsManager) {
      window.achievementsManager.recordMetric('warp_jumps', 1);
    }

    // Display sleek in-game HUD banner
    const hudWarp = document.getElementById('hyperspaceHudBanner');
    if (hudWarp) {
      hudWarp.classList.remove('hidden');
      const destEl = document.getElementById('hudWarpDestName');
      if (destEl) destEl.textContent = nextSector.name.toUpperCase();
      const bonusEl = document.getElementById('hudWarpBonus');
      if (bonusEl) bonusEl.textContent = `+${this.activeSector.creditBonus} 💎 PLASMA CREDITS • +1 🔮 WARP CORE • HULL REPAIRED`;
      const progEl = document.getElementById('hudWarpProgressBar');
      if (progEl) {
        progEl.style.transition = 'none';
        progEl.style.width = '0%';
        requestAnimationFrame(() => {
          progEl.style.transition = 'width 3.6s linear';
          progEl.style.width = '100%';
        });
      }
    }

    if (window.soundEngine && window.soundEngine.playOverdrive) {
      window.soundEngine.playOverdrive();
    }

    // Complete warp surge transition to next sector after 3.6s of super-speed flight
    clearTimeout(this._warpSurgeTimeout);
    this._warpSurgeTimeout = setTimeout(() => {
      this.currentSectorIndex = (this.currentSectorIndex + 1) % GALAXY_SECTORS.length;
      this.initSector(this.currentSectorIndex);

      if (this.game) {
        this.game.activeSector = this.activeSector.id;
        if (this.game.renderer) {
          this.game.renderer.activeSectorId = this.activeSector.id;
          this.game.renderer.camera.addTrauma(0.5);
        }
        if (this.game.waveManager) {
          this.game.waveManager.activeSector = this.activeSector.id;
          this.game.waveManager.waveTimer = 0;
        }

        // Deceleration quantum shockwave
        this.game.shockwaves.push({
          x: this.game.player.x,
          y: this.game.player.y,
          radius: 10,
          maxRadius: 700,
          speed: 850,
          color: this.activeSector.color || '#00f3ff',
          damage: 160
        });

        // Replenish player health & shields upon warp arrival
        this.game.player.hp = this.game.player.maxHp;
        this.game.player.shieldCount = Math.max(this.game.player.shieldCount, 2);
        this.game.isWarpSurge = false;
      }

      if (hudWarp) {
        hudWarp.classList.add('hidden');
      }

      if (warpBanner) {
        warpBanner.classList.add('hidden');
      }

      if (window.soundEngine && window.soundEngine.playLevelUp) {
        window.soundEngine.playLevelUp();
      }

      this.isWarping = false;
      this.updateHUDTracker();
    }, 3600);
  }

  clearAllAlerts() {
    clearTimeout(this._objectiveToastTimeout);
    clearTimeout(this._warpBannerTimeout);
    clearTimeout(this._warpJumpTimeout);
    clearTimeout(this._warpSurgeTimeout);

    this.isWarping = false;
    this.isWarpReady = false;
    if (this.game) {
      this.game.isWarpSurge = false;
      this.game.warpSurgeTimer = 0;
    }

    if (this.activeObjectiveToast) {
      try { this.activeObjectiveToast.remove(); } catch (_) {}
      this.activeObjectiveToast = null;
    }
    document.querySelectorAll('.objective-toast').forEach(el => el.remove());

    const warpBanner = document.getElementById('warpGateBanner');
    if (warpBanner) warpBanner.classList.add('hidden');

    const hudWarp = document.getElementById('hyperspaceHudBanner');
    if (hudWarp) hudWarp.classList.add('hidden');
  }

  updateHUDTracker() {
    const trackerEl = document.getElementById('hudMissionTracker');
    if (!trackerEl || !this.activeSector) return;

    trackerEl.innerHTML = `
      <div class="mission-tracker-header">
        <span class="mission-sec-badge" style="color: ${this.activeSector.color}">SECTOR ${this.activeSector.num}</span>
        <span class="mission-sec-name">${this.activeSector.name}</span>
      </div>
      <div class="mission-tasks-list">
        ${this.activeSector.objectives.map(o => `
          <div class="mission-task-row ${o.done ? 'task-done' : ''}">
            <span class="task-icon">${o.done ? '✅' : '🎯'}</span>
            <span class="task-desc">${o.desc}</span>
            <span class="task-count">${o.current}/${o.target}</span>
          </div>
        `).join('')}
      </div>
      ${this.isWarpReady ? `
        <div class="mission-warp-ready-badge">⚡ WARP GATE CHARGED!</div>
      ` : ''}
    `;
  }
}

window.GalaxyMissionManager = GalaxyMissionManager;
