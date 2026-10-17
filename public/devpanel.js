// ============================================================================
// NEON OVERDRIVE // CREATOR & DEV SANDBOX TEST LAB
// Dedicated testing sandbox with all ships, skins & weapons unlocked
// Pure solo PvE environment with only NPC enemies and bosses
// ============================================================================

class DevSandboxManager {
  constructor() {
    const urlParams = new URLSearchParams(window.location.search);
    const modeParam = urlParams.get('mode');

    // Default to 'commercial' unless set in URL or saved in localStorage
    this.mode = modeParam || localStorage.getItem('neon_game_mode') || 'commercial';
    window.gameMode = this.mode;
    window.isDevMode = (this.mode === 'sandbox');

    this.isGodMode = false;
    this.init();
  }

  setMode(mode) {
    this.mode = mode;
    window.gameMode = mode;
    window.isDevMode = (mode === 'sandbox');
    localStorage.setItem('neon_game_mode', mode);

    this.applyModeRestrictions();
    this.updateModeBanner();
    if (window.shopManager) window.shopManager.renderShopUI();
    if (window.i18n) window.i18n.updateDOM();
  }

  toggleMode() {
    this.setMode(this.mode === 'sandbox' ? 'commercial' : 'sandbox');
  }

  init() {
    this.applyModeRestrictions();
    window.addEventListener('DOMContentLoaded', () => {
      this.createDevUI();
      this.updateModeBanner();
    });
  }

  applyModeRestrictions() {
    if (this.mode === 'sandbox') {
      // 1. Unlock all ships immediately
      if (window.SHIPS_CONFIG) {
        window.unlockedShips = Object.keys(window.SHIPS_CONFIG);
      }
      // 2. Grant 999,999 credits
      if (window.authManager && window.authManager.profile) {
        window.authManager.profile.plasmaCredits = 999999;
        window.authManager.profile.accountLevel = 99;
        window.authManager.updateUI();
      }
      console.log('🛠️ [CREATOR SANDBOX ACTIVE] All starfighters & weapons unlocked. Solo NPC testing enabled.');
    } else {
      console.log('🌐 [COMMERCIAL EDITION ACTIVE] Cloud progression & store enabled.');
    }
  }

  updateModeBanner() {
    const banner = document.getElementById('editionModeBanner');
    const switchBtn = document.getElementById('btnSwitchEdition');
    const devLabPanel = document.getElementById('devSandboxPanel');

    if (banner) {
      if (this.mode === 'sandbox') {
        banner.className = 'edition-banner sandbox-active';
        banner.innerHTML = `
          <div class="banner-title">${window.i18n.t('modeSandbox')}</div>
          <div class="banner-sub">${window.i18n.t('modeSandboxNotice')}</div>
        `;
      } else {
        banner.className = 'edition-banner commercial-active';
        banner.innerHTML = `
          <div class="banner-title">${window.i18n.t('modeCommercial')}</div>
          <div class="banner-sub">${window.i18n.t('modeCommercialNotice')}</div>
        `;
      }
    }

    if (switchBtn) {
      switchBtn.textContent = this.mode === 'sandbox'
        ? window.i18n.t('switchCommercialBtn')
        : window.i18n.t('switchModeBtn');
    }

    if (devLabPanel) {
      if (this.mode === 'sandbox') {
        devLabPanel.classList.remove('hidden');
      } else {
        devLabPanel.classList.add('hidden');
      }
    }
  }

  createDevUI() {
    // If panel already created, skip
    if (document.getElementById('devSandboxPanel')) return;

    const panel = document.createElement('div');
    panel.id = 'devSandboxPanel';
    panel.className = `dev-sandbox-panel ${this.mode === 'sandbox' ? '' : 'hidden'}`;
    panel.innerHTML = `
      <div class="dev-header">
        <span class="dev-title">🛠️ CREATOR TEST LAB</span>
        <button id="btnToggleDevFold" class="dev-fold-btn">_</button>
      </div>

      <div class="dev-body" id="devBodyContent">
        <div class="dev-row">
          <button class="dev-btn" id="devBtnGodMode">🛡️ GOD MODE: OFF</button>
          <button class="dev-btn" id="devBtnOverdrive">⚡ OVERDRIVE 100%</button>
        </div>

        <div class="dev-section-label">👾 SPAWN NPC BOSS:</div>
        <div class="dev-row">
          <button class="dev-btn boss-btn" data-boss="giga_behemoth">BEHEMOTH</button>
          <button class="dev-btn boss-btn" data-boss="hive_queen_scylla">👑 SCYLLA</button>
          <button class="dev-btn boss-btn" data-boss="chrono_leviathan">LEVIATHAN</button>
        </div>
          <button class="dev-btn boss-btn" data-boss="void_gorgon">🌌 GORGON</button>
          <button class="dev-btn boss-btn" data-boss="nexus_architect">ARCHITECT</button>
          <button class="dev-btn boss-btn" data-boss="solar_colossus" style="border-color: #ff4400; color: #ffaa00;">☀️ IGNIS</button>
        </div>
        <div class="dev-row">
          <button class="dev-btn boss-btn" data-boss="oblivion_harbinger" style="border-color: #9900ff; color: #bd00ff;">🌌 HARBINGER</button>
          <button class="dev-btn boss-btn" data-boss="apex_overmind" style="border-color: #00ffcc; color: #00ffcc;">👑 OVERMIND</button>
        </div>

        <div class="dev-section-label">🌌 WARP TO GALACTIC SECTOR:</div>
        <div class="dev-row">
          <button class="dev-btn sector-dev-btn" data-sec="sector_nexus" style="border-color: #00f3ff; color: #00f3ff; font-size: 10px;">S1: NEXUS</button>
          <button class="dev-btn sector-dev-btn" data-sec="sector_bio_void" style="border-color: #39ff14; color: #39ff14; font-size: 10px;">S2: BIO-VOID</button>
          <button class="dev-btn sector-dev-btn" data-sec="sector_singularity" style="border-color: #bd00ff; color: #bd00ff; font-size: 10px;">S3: VORTEX</button>
          <button class="dev-btn sector-dev-btn" data-sec="sector_solar_flare" style="border-color: #ff7700; color: #ff7700; font-size: 10px;">S4: SOLAR</button>
        </div>
        <div class="dev-row">
          <button class="dev-btn sector-dev-btn" data-sec="sector_absolute_zero" style="border-color: #70d6ff; color: #70d6ff; font-size: 10px;">S5: CRYO</button>
          <button class="dev-btn sector-dev-btn" data-sec="sector_solar_forge" style="border-color: #ff3700; color: #ffaa00; font-size: 10px;">S6: FORGE</button>
          <button class="dev-btn sector-dev-btn" data-sec="sector_oblivion_rift" style="border-color: #9000ff; color: #bd00ff; font-size: 10px;">S7: RIFT</button>
          <button class="dev-btn sector-dev-btn" data-sec="sector_omega_core" style="border-color: #00ffcc; color: #00ffcc; font-size: 10px;">S8: OMEGA</button>
        </div>

        <div class="dev-section-label">⚡ ARCHETYPES & ARENA HAZARDS:</div>
        <div class="dev-row">
          <button class="dev-btn" id="devBtnSpawnLeeches">👾 LEECHES (x8)</button>
          <button class="dev-btn" id="devBtnSpawnAegis">🛡️ AEGIS CRUISER</button>
        </div>
        <div class="dev-row">
          <button class="dev-btn enemy-spawn-btn" data-type="emp_nullifier">⚡ EMP NULLIFIER</button>
          <button class="dev-btn enemy-spawn-btn" data-type="acid_spitter">🧪 ACID SPITTER</button>
        </div>
        <div class="dev-row">
          <button class="dev-btn enemy-spawn-btn" data-type="chitin_brood">🪲 CHITIN BROOD</button>
          <button class="dev-btn enemy-spawn-btn" data-type="graviton_weaver">🌀 GRAVITON</button>
        </div>
        <div class="dev-row">
          <button class="dev-btn enemy-spawn-btn" data-type="solar_ram">🔥 SOLAR RAM</button>
          <button class="dev-btn enemy-spawn-btn" data-type="cryo_strider">❄️ CRYO STRIDER</button>
        </div>
        <div class="dev-row">
          <button class="dev-btn" id="devBtnMeteorShower">☄️ METEOR SHOWER</button>
          <button class="dev-btn" id="devBtnSupplyDrop">📦 SUPPLY BEACON</button>
        </div>

        <div class="dev-section-label">🔮 WEAPONS & PROGRESSION:</div>
        <div class="dev-row">
          <button class="dev-btn" id="devBtnEvolveAll">🌟 MAX EVOLUTIONS</button>
          <button class="dev-btn" id="devBtnNuke">💥 NUKE ENEMIES</button>
        </div>

        <div class="dev-row">
          <button class="dev-btn" id="devBtnNextWave">⏩ NEXT WAVE (+1)</button>
          <button class="dev-btn" id="devBtnAddCredits">💎 +50,000 CREDITS</button>
        </div>

        <div class="dev-row">
          <button class="dev-btn" id="devBtnTestToast">🏆 TRIGGER TEST TOAST</button>
          <button class="dev-btn" id="devBtnStartAria">🎙️ START A.R.I.A. TOUR</button>
        </div>
      </div>
    `;

    document.body.appendChild(panel);

    // Event listeners
    document.getElementById('btnToggleDevFold').addEventListener('click', () => {
      const body = document.getElementById('devBodyContent');
      body.classList.toggle('collapsed');
    });

    const godBtn = document.getElementById('devBtnGodMode');
    godBtn.addEventListener('click', () => {
      this.isGodMode = !this.isGodMode;
      godBtn.textContent = `🛡️ GOD MODE: ${this.isGodMode ? 'ON (ACTIVE)' : 'OFF'}`;
      godBtn.style.borderColor = this.isGodMode ? '#00ff66' : 'var(--neon-cyan)';
      godBtn.style.color = this.isGodMode ? '#00ff66' : '#ffffff';
    });

    document.getElementById('devBtnOverdrive').addEventListener('click', () => {
      if (window.gameInstance && window.gameInstance.player) {
        window.gameInstance.player.overdrive = window.gameInstance.player.maxOverdrive;
        window.gameInstance.updateHUD();
      }
    });

    document.querySelectorAll('.boss-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const bossId = btn.dataset.boss;
        if (window.gameInstance && window.gameInstance.state === 'playing') {
          window.gameInstance.waveManager.spawnBoss(bossId, window.gameInstance.enemies, window.gameInstance.player, window.gameInstance.arenaSize, 1.0);
        } else {
          alert('Start a run first to spawn boss!');
        }
      });
    });

    // Spawn 8 Void Leeches around player
    document.getElementById('devBtnSpawnLeeches').addEventListener('click', () => {
      if (!window.gameInstance || window.gameInstance.state !== 'playing') return;
      const gi = window.gameInstance;
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI * 2) / 8;
        const lx = gi.player.x + Math.cos(a) * 280;
        const ly = gi.player.y + Math.sin(a) * 280;
        gi.enemies.push(new window.Enemy(window.ENEMY_TYPES.void_leech, lx, ly, 1.2));
      }
      gi.renderer.particles.spawnBurst(gi.player.x, gi.player.y, 20, '#b700ff', 240, 0.4);
    });

    // Spawn Aegis Sentinel in front of player
    document.getElementById('devBtnSpawnAegis').addEventListener('click', () => {
      if (!window.gameInstance || window.gameInstance.state !== 'playing') return;
      const gi = window.gameInstance;
      const ax = gi.player.x + Math.cos(gi.player.angle) * 320;
      const ay = gi.player.y + Math.sin(gi.player.angle) * 320;
      gi.enemies.push(new window.Enemy(window.ENEMY_TYPES.aegis_sentinel, ax, ay, 1.2));
      gi.renderer.particles.spawnBurst(ax, ay, 20, '#00e5ff', 220, 0.4);
    });

    // Trigger Meteor Shower
    document.getElementById('devBtnMeteorShower').addEventListener('click', () => {
      if (!window.gameInstance || window.gameInstance.state !== 'playing') return;
      window.gameInstance.waveManager.triggerMeteorShower(window.gameInstance.enemies, window.gameInstance.player, window.gameInstance.arenaSize, 6);
    });

    // Call Orbital Supply Drop
    document.getElementById('devBtnSupplyDrop').addEventListener('click', () => {
      if (!window.gameInstance || window.gameInstance.state !== 'playing') return;
      const gi = window.gameInstance;
      const px = gi.player.x;
      const py = gi.player.y;
      gi.pickups.push({ x: px + 40, y: py, type: 'heal' });
      gi.pickups.push({ x: px - 40, y: py, type: 'bomb' });
      gi.pickups.push({ x: px, y: py + 40, type: 'magnet' });
      gi.shockwaves.push({
        x: px,
        y: py,
        radius: 10,
        maxRadius: 280,
        speed: 600,
        color: '#00ff66',
        damage: 0
      });
      gi.renderer.particles.spawnBurst(px, py, 24, '#00ff66', 300, 0.5);
      if (window.soundEngine && window.soundEngine.playLevelUp) window.soundEngine.playLevelUp();
    });

    document.getElementById('devBtnEvolveAll').addEventListener('click', () => {
      if (!window.gameInstance || window.gameInstance.state !== 'playing') return;
      const gi = window.gameInstance;

      // Evolve all equipped weapons
      gi.equippedWeapons.forEach((w) => {
        w.level = 5;
        if (w.config.evolution) {
          w.isEvolved = true;
          w.config = w.config.evolution;
        }
      });
      gi.updateHUD();
      if (window.soundEngine) window.soundEngine.playLevelUp();
    });

    document.getElementById('devBtnNuke').addEventListener('click', () => {
      if (!window.gameInstance || window.gameInstance.state !== 'playing') return;
      const gi = window.gameInstance;

      gi.shockwaves.push({
        x: gi.player.x,
        y: gi.player.y,
        radius: 10,
        maxRadius: 2500,
        speed: 1200,
        color: '#ffaa00',
        damage: 9999,
        isEnemy: false
      });
      gi.enemies.forEach(e => {
        if (!e.isBoss) e.hp = 0;
        else e.hp -= 800;
      });
    });

    document.getElementById('devBtnNextWave').addEventListener('click', () => {
      if (window.gameInstance && window.gameInstance.waveManager) {
        window.gameInstance.waveManager.currentWave++;
        window.gameInstance.waveManager.waveTimer = 0;
        window.gameInstance.updateHUD();
      }
    });

    document.getElementById('devBtnAddCredits').addEventListener('click', () => {
      if (window.authManager && window.authManager.profile) {
        window.authManager.profile.plasmaCredits = (window.authManager.profile.plasmaCredits || 0) + 50000;
        window.authManager.updateUI();
      }
    });

    document.getElementById('devBtnTestToast').addEventListener('click', () => {
      if (window.achievementsManager) {
        window.achievementsManager.recordMetric('bosses_killed', 1);
        window.achievementsManager.recordMetric('asteroids_mined', 10);
        window.achievementsManager.recordMetric('phase_dashes', 20);
        window.achievementsManager.recordMetric('academy_completed', 1, true);
      }
    });

    document.getElementById('devBtnStartAria').addEventListener('click', () => {
      if (window.botAssistant) {
        window.botAssistant.toggleTour();
      }
    });

    // Sector warp switcher buttons
    document.querySelectorAll('.sector-dev-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const secId = btn.dataset.sec;
        if (window.gameInstance) {
          window.gameInstance.activeSector = secId;
          if (window.gameInstance.renderer) {
            window.gameInstance.renderer.activeSectorId = secId;
            window.gameInstance.renderer.initCosmicEffects(window.gameInstance.arenaSize);
          }
          if (window.gameInstance.waveManager) {
            window.gameInstance.waveManager.activeSector = secId;
          }
          if (window.soundEngine && window.soundEngine.playLevelUp) window.soundEngine.playLevelUp();
          console.log(`🌌 Warped to ${secId}`);
        }
      });
    });

    // Individual Enemy Spawner buttons
    document.querySelectorAll('.enemy-spawn-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const type = btn.dataset.type;
        if (window.gameInstance && window.gameInstance.state === 'playing') {
          const gi = window.gameInstance;
          const cfg = window.ENEMY_TYPES[type];
          if (cfg) {
            const ex = gi.player.x + (Math.random() - 0.5) * 360;
            const ey = gi.player.y + (Math.random() - 0.5) * 360;
            gi.enemies.push(new window.Enemy(cfg, ex, ey, 1.2));
            gi.renderer.particles.spawnBurst(ex, ey, 14, cfg.color || '#00f3ff', 180, 0.35);
          }
        }
      });
    });
  }
}

window.devSandbox = new DevSandboxManager();
