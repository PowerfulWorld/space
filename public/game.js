// ============================================================================
// NEON OVERDRIVE // MAIN GAME CONTROLLER & SIMULATION 2.0
// Integrated Ship Hangar, Leaderboard, Dynamic Lighting & Custom Settings
// ============================================================================

class NeonOverdrive {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.renderer = new CanvasRenderer(this.canvas);
    this.waveManager = new WaveManager();

    // Arena boundary size (massive square world)
    this.arenaSize = 3400;

    // Simulation state
    this.state = 'menu'; // 'menu', 'hangar', 'playing', 'paused', 'levelup', 'gameover', 'victory'
    this.needsStaticRender = true;
    this.lastTime = performance.now();
    this.gameTime = 0;
    this.score = 0;
    this.kills = 0;
    this.combo = 1;
    this.comboTimer = 0;
    this.maxCombo = 1;
    this.overdriveActivations = 0;

    // Selected Starfighter Chassis
    this.selectedShipId = (typeof localStorage !== 'undefined' && localStorage.getItem('neon_selected_ship')) || 'vortex_apex';

    // Active Galactic Sector & Hazards
    this.activeSector = 'sector_nexus';
    this.hazardZones = [];
    this.academy = new PilotAcademy(this);

    // In-game Hyperspace Warp Surge State
    this.isWarpSurge = false;
    this.warpSurgeTimer = 0;
    this.warpSurgeDuration = 3.6;

    // Settings
    this.autoAim = true;
    if (window.settingsManager) {
      this.autoAim = window.settingsManager.get('autoAim');
    }

    // Entities
    this.player = this.createPlayer();
    if (this.renderer && this.renderer.camera) {
      this.renderer.camera.x = this.player.x;
      this.renderer.camera.y = this.player.y;
      this.renderer.camera.targetX = this.player.x;
      this.renderer.camera.targetY = this.player.y;
    }
    this.enemies = [];
    this.playerBullets = [];
    this.enemyBullets = [];
    this.shockwaves = [];
    this.pickups = [];
    this.cryoMines = [];
    this.teslaArcs = [];
    this.worldObjects = [];
    this.timeFreezeTimer = 0;

    // Smooth Aiming & Target Lock Hysteresis (prevents twitching when multiple targets are nearby)
    this.currentTarget = null;
    this.targetLockTimer = 0;
    this.aimTurnSpeed = 18.0;

    // Tactical Combat Wingman Drone (manual mouse sniper assistant)
    this.tacticalDrone = {
      active: false,
      timer: 0,
      maxTimer: 30.0,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      angle: 0,
      recoil: 0,
      cooldownTimer: 0,
      fireRate: 0.15,
      damage: 140,
      level: 0
    };

    // Weapons & Passives Inventories
    this.equippedWeapons = [];
    this.equippedPassives = [];
    this.damageStats = {};

    // Input state
    this.keys = {};
    this.mouse = { x: 0, y: 0, worldX: 0, worldY: 0, isDown: false };
    this.gamepadIndex = null;

    // Detect device profile (Mobile Phone vs PC Desktop)
    this.detectDeviceProfile();
    this.targetFrameIntervalMs = 0;
    this.updateFpsLimit();
    this._lastRadarTime = 0;
    this._hudCache = {};
    this._lightsPool = [];
    const effZoom = this.getEffectiveZoom();
    this.renderer.camera.targetZoom = effZoom;
    this.renderer.camera.zoom = effZoom;

    // Mobile touch joystick state (compact on phones)
    this.touchJoystick = {
      active: false,
      startX: 0,
      startY: 0,
      curX: 0,
      curY: 0,
      dx: 0,
      dy: 0,
      identifier: null,
      maxRadius: this.isMobilePhone ? 42 : 55
    };

    this.initInputs();
    this.initGamepads();
    this.setupInitialLoadout();
    this.initSpatialGrid();

    // Auto-pause and halt rendering when app/tab moves to background to save mobile battery
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (this.state === 'playing') {
          this.togglePause();
        }
      } else {
        this.lastTime = performance.now();
        if (this.state !== 'playing') {
          this.needsStaticRender = true;
        }
      }
    });

    // Start requestAnimationFrame loop
    requestAnimationFrame((t) => this.gameLoop(t));
  }

  updateFpsLimit() {
    const mode = window.settingsManager ? window.settingsManager.get('fpsLimit') : 'auto';
    if (mode === '30') {
      this.targetFrameIntervalMs = 31.0;
    } else if (mode === '60') {
      this.targetFrameIntervalMs = 15.0; // Paces smoothly at 60Hz on 120Hz AMOLED (S21 FE)
    } else if (mode === '120') {
      this.targetFrameIntervalMs = this.isMobilePhone ? 7.5 : 0;
    } else {
      // Auto: 60 FPS cool cap on mobile phones/tablets, uncapped on desktop
      this.targetFrameIntervalMs = (this.isMobilePhone || this.isTouchDevice) ? 15.0 : 0;
    }
  }

  initSpatialGrid() {
    this.gridCellSize = 170;
    this.gridCols = Math.ceil(this.arenaSize / this.gridCellSize);
    this.gridRows = Math.ceil(this.arenaSize / this.gridCellSize);
    const totalCells = this.gridCols * this.gridRows;
    this.enemyGrid = new Array(totalCells);
    for (let i = 0; i < totalCells; i++) {
      this.enemyGrid[i] = [];
    }
  }

  rebuildEnemyGrid() {
    if (!this.enemyGrid) return;
    const totalCells = this.enemyGrid.length;
    for (let i = 0; i < totalCells; i++) {
      this.enemyGrid[i].length = 0;
    }

    const cellSize = this.gridCellSize;
    const cols = this.gridCols;
    const rows = this.gridRows;
    const enemies = this.enemies;
    const len = enemies.length;

    for (let i = 0; i < len; i++) {
      const e = enemies[i];
      const er = e.radius || 20;
      const minCX = Math.max(0, ((e.x - er) / cellSize) | 0);
      const maxCX = Math.min(cols - 1, ((e.x + er) / cellSize) | 0);
      const minCY = Math.max(0, ((e.y - er) / cellSize) | 0);
      const maxCY = Math.min(rows - 1, ((e.y + er) / cellSize) | 0);
      for (let cy = minCY; cy <= maxCY; cy++) {
        const rowOff = cy * cols;
        for (let cx = minCX; cx <= maxCX; cx++) {
          this.enemyGrid[rowOff + cx].push(e);
        }
      }
    }
  }

  detectDeviceProfile() {
    const isMobileUA = /Android|iPhone|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    const isTouch = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
    const isSmall = Math.min(window.innerWidth, window.innerHeight) <= 550 || window.innerWidth <= 950;
    this.isMobilePhone = isMobileUA || (isTouch && isSmall);
    this.isTouchDevice = isTouch || this.isMobilePhone;
  }

  getEffectiveZoom() {
    if (!this.isMobilePhone) return 1.0;
    const setting = window.settingsManager ? window.settingsManager.get('mobileScale') : 'auto';
    if (setting === 'compact') return 0.60;
    if (setting === 'standard') return 0.75;
    if (setting === 'pc') return 1.0;
    return 0.68; // Auto recommended for phones (~32% reduction of ship & entities, 47% larger tactical view)
  }

  createPlayer() {
    const shipCfg = SHIPS_CONFIG[this.selectedShipId] || SHIPS_CONFIG.vortex_apex;
    const stats = shipCfg.stats;
    const equippedSkin = window.getEquippedShipSkin 
      ? window.getEquippedShipSkin(this.selectedShipId) 
      : (window.SHIP_SKINS && window.SHIP_SKINS[this.selectedShipId] ? window.SHIP_SKINS[this.selectedShipId][0] : null);

    const p = {
      x: this.arenaSize / 2,
      y: this.arenaSize / 2,
      vx: 0,
      vy: 0,
      radius: shipCfg.radius || 19,
      angle: 0,
      shipConfig: shipCfg,
      customSkin: equippedSkin,
      isDead: false,

      baseSpeed: stats.speed,
      speed: stats.speed,

      // Health & Shield
      maxHp: stats.maxHp,
      hp: stats.maxHp,
      hpRegen: stats.hpRegen,
      shieldCount: 0,
      maxShield: 0,
      shieldRechargeTimer: 0,
      shieldRechargeMax: 20,

      // Dash
      isDashing: false,
      dashTimer: 0,
      dashDuration: 0.22,
      dashCooldown: stats.dashCooldown,
      dashCooldownTimer: 0,
      dashCharges: stats.dashCharges,
      maxDashCharges: stats.dashCharges,
      isRamming: false,

      // Super-Ability (Ship Unique Ultimate)
      ultimateCooldownTimer: 0,
      maxUltimateCooldown: (stats && stats.ultimateCooldown) || 28,

      // Overdrive (Ultimate Mode)
      overdrive: 0,
      maxOverdrive: 100,
      isOverdrive: false,
      overdriveTimer: 0,
      overdriveDuration: 8.0,

      // Leveling
      level: 1,
      xp: 0,
      xpNeeded: 130,

      // Visuals & Effects
      flashTimer: 0,
      invulnerableTimer: 0,
      tachyonSpeedTimer: 0,
      pickupRadius: stats.pickupRadius,

      // Passives & Modifiers
      damageMult: stats.damageMult,
      cooldownMult: stats.cooldownMult,
      critChance: stats.critChance,
      critMult: stats.critMult
    };

    // Apply individual starfighter chassis progression upgrades
    if (window.shipProgressionManager) {
      window.shipProgressionManager.applyToPlayer(p, this.selectedShipId);
    }

    return p;
  }

  setupInitialLoadout() {
    const shipCfg = SHIPS_CONFIG[this.selectedShipId] || SHIPS_CONFIG.vortex_apex;
    const startW = shipCfg.startingWeapon;

    this.equippedWeapons = [
      {
        id: startW,
        level: 1,
        isEvolved: false,
        cooldownTimer: 0,
        config: WEAPONS_CONFIG[startW]
      }
    ];
    this.damageStats[startW] = 0;
    this.renderInventoryHUD();
  }

  initInputs() {
    window.addEventListener('keydown', (e) => {
      this.keys[e.code] = true;

      if (e.code === 'KeyP' || e.code === 'Escape') {
        const modalsToDismiss = [
          { id: 'achievementsModal', closeBtnId: 'btnCloseAchievements' },
          { id: 'shopModal', closeBtnId: 'btnCloseShop' },
          { id: 'accountModal', closeBtnId: 'btnCloseAccount' },
          { id: 'settingsModal', closeBtnId: 'btnCloseSettings' },
          { id: 'guideModal', closeBtnId: 'btnCloseGuide' },
          { id: 'leaderboardModal', closeBtnId: 'btnCloseLeaderboard' },
          { id: 'hangarModal', closeBtnId: 'btnCloseHangar' }
        ];

        for (const m of modalsToDismiss) {
          const el = document.getElementById(m.id);
          if (el && !el.classList.contains('hidden')) {
            const btn = document.getElementById(m.closeBtnId);
            if (btn) btn.click();
            if (m.id === 'hangarModal') {
              if (typeof hangarOpenedFromPause !== 'undefined' && hangarOpenedFromPause && this.state === 'paused') {
                hangarOpenedFromPause = false;
                const pm = document.getElementById('pauseMenu');
                if (pm) pm.classList.remove('hidden');
              } else {
                const startMenu = document.getElementById('startMenu');
                if (startMenu && this.state !== 'playing') {
                  startMenu.classList.remove('hidden');
                  if (typeof window.updateBridgeResumeButton === 'function') window.updateBridgeResumeButton();
                }
              }
            }
            if (window.soundEngine) window.soundEngine.playUIClick();
            return;
          }
        }
      }

      if (e.code === 'Escape') {
        e.preventDefault();

        // If Flight Academy tutorial modal is active, pressing ESC exits Academy to Command Bridge
        if (this.academy && this.academy.active) {
          const acadModal = document.getElementById('academyTutorialModal');
          if (acadModal && !acadModal.classList.contains('hidden')) {
            this.returnToMainMenu();
            if (window.soundEngine) window.soundEngine.playUIClick();
            return;
          }
        }

        // Close sub-modals if open
        const openModal = document.querySelector('.modal-overlay:not(.hidden)');
        if (openModal && openModal.id !== 'pauseMenu' && openModal.id !== 'startMenu') {
          if (openModal.id === 'controlsModal' && window.controlsManager) {
            window.controlsManager.closeModal();
            if (window.soundEngine) window.soundEngine.playUIClick();
            return;
          }
        }

        // If in game and not dying/game-over, toggle pause
        if ((this.state === 'playing' || this.state === 'paused') && this.player && !this.player.isDead) {
          this.togglePause();
        }
        return;
      }

      if (this.state === 'levelup') {
        const cards = document.querySelectorAll('#upgradeCards .upgrade-card');
        if (e.code === 'Digit1' && cards[0]) { cards[0].click(); return; }
        if (e.code === 'Digit2' && cards[1]) { cards[1].click(); return; }
        if (e.code === 'Digit3' && cards[2]) { cards[2].click(); return; }
        if (e.code === 'Enter') {
          if (cards[0]) { cards[0].click(); return; }
        }
      }

      if (window.controlsManager) {
        if (window.controlsManager.bindings.dash && window.controlsManager.bindings.dash.keys.includes(e.code)) {
          this.triggerPlayerDash();
        }
        if (window.controlsManager.bindings.overdrive && window.controlsManager.bindings.overdrive.keys.includes(e.code)) {
          this.triggerOverdrive();
        }
      } else {
        if (e.code === 'Space') {
          this.triggerPlayerDash();
        }
        if (e.code === 'KeyE' || e.code === 'KeyF') {
          this.triggerOverdrive();
        }
        if (e.code === 'KeyQ') {
          this.triggerPlayerUltimate();
        }
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });

    window.addEventListener('mousemove', (e) => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
    });

    window.addEventListener('mousedown', (e) => {
      if (e.button === 0) this.mouse.isDown = true;
      if (e.button === 2) {
        e.preventDefault();
        if (!window.controlsManager || (window.controlsManager.bindings.dash && window.controlsManager.bindings.dash.mouseButtons.includes(2))) {
          this.triggerPlayerDash();
        }
      }
    });

    window.addEventListener('mouseup', (e) => {
      if (e.button === 0) this.mouse.isDown = false;
    });

    window.addEventListener('contextmenu', (e) => e.preventDefault());

    // Window resize / orientation handler to maintain device profile, canvas backing & zoom
    const handleViewportChange = () => {
      this.detectDeviceProfile();
      this.updateFpsLimit();
      if (this.renderer && this.renderer.resize) {
        this.renderer.resize();
      }
      const zoom = this.getEffectiveZoom();
      this.renderer.camera.targetZoom = zoom;
      if (this.touchJoystick) {
        this.touchJoystick.maxRadius = this.isMobilePhone ? 42 : 55;
      }
      if (this.state === 'playing') {
        this.showTouchControls();
      } else {
        this.needsStaticRender = true;
      }
    };
    window.addEventListener('resize', handleViewportChange);
    window.addEventListener('orientationchange', () => setTimeout(handleViewportChange, 120));

    // ==========================================
    // MOBILE / TABLET TOUCH JOYSTICK & CONTROLS
    // ==========================================
    window.addEventListener('touchstart', (e) => {
      if (this.state !== 'playing') return;
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        // Ignore right 25% of screen on phone (reserved for compact touch action buttons)
        const cutoff = this.isMobilePhone ? 0.75 : 0.65;
        if (t.clientX > window.innerWidth * cutoff) continue;
        if (!this.touchJoystick.active) {
          this.touchJoystick.active = true;
          this.touchJoystick.identifier = t.identifier;
          this.touchJoystick.startX = t.clientX;
          this.touchJoystick.startY = t.clientY;
          this.touchJoystick.curX = t.clientX;
          this.touchJoystick.curY = t.clientY;
          this.touchJoystick.dx = 0;
          this.touchJoystick.dy = 0;
          break;
        }
      }
    }, { passive: true });

    window.addEventListener('touchmove', (e) => {
      if (this.state !== 'playing' || !this.touchJoystick.active) return;
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        if (t.identifier === this.touchJoystick.identifier) {
          const diffX = t.clientX - this.touchJoystick.startX;
          const diffY = t.clientY - this.touchJoystick.startY;
          const dist = Math.hypot(diffX, diffY);
          const maxR = this.touchJoystick.maxRadius;
          const clampedDist = Math.min(dist, maxR);
          const angle = Math.atan2(diffY, diffX);

          this.touchJoystick.curX = this.touchJoystick.startX + Math.cos(angle) * clampedDist;
          this.touchJoystick.curY = this.touchJoystick.startY + Math.sin(angle) * clampedDist;

          const factor = clampedDist / maxR;
          this.touchJoystick.dx = Math.cos(angle) * factor;
          this.touchJoystick.dy = Math.sin(angle) * factor;
          break;
        }
      }
    }, { passive: true });

    const endTouchJoystick = (e) => {
      if (!this.touchJoystick.active) return;
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        if (t.identifier === this.touchJoystick.identifier) {
          this.touchJoystick.active = false;
          this.touchJoystick.identifier = null;
          this.touchJoystick.dx = 0;
          this.touchJoystick.dy = 0;
          break;
        }
      }
    };

    window.addEventListener('touchend', endTouchJoystick, { passive: true });
    window.addEventListener('touchcancel', endTouchJoystick, { passive: true });

    // Touch Action Buttons (Dash, Overdrive, Pause)
    const touchDash = document.getElementById('touchDashBtn');
    if (touchDash) {
      const handleDash = (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.triggerPlayerDash();
      };
      touchDash.addEventListener('touchstart', handleDash, { passive: false });
      touchDash.addEventListener('click', handleDash);
    }

    const touchSuper = document.getElementById('touchSuperBtn');
    if (touchSuper) {
      const handleSuper = (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.triggerPlayerUltimate();
      };
      touchSuper.addEventListener('touchstart', handleSuper, { passive: false });
      touchSuper.addEventListener('click', handleSuper);
    }

    const touchOverdrive = document.getElementById('touchOverdriveBtn');
    if (touchOverdrive) {
      const handleOverdrive = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (this.player.overdrive >= this.player.maxOverdrive) {
          this.triggerOverdrive();
        } else {
          if (navigator.vibrate) try { navigator.vibrate(20); } catch (err) {}
          touchOverdrive.classList.add('shake');
          setTimeout(() => touchOverdrive.classList.remove('shake'), 250);
        }
      };
      touchOverdrive.addEventListener('touchstart', handleOverdrive, { passive: false });
      touchOverdrive.addEventListener('click', handleOverdrive);
    }

    const touchPause = document.getElementById('touchPauseBtn');
    if (touchPause) {
      const handlePause = (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.togglePause();
      };
      touchPause.addEventListener('touchstart', handlePause, { passive: false });
      touchPause.addEventListener('click', handlePause);
    }

    // App visibility lifecycle listener (saves battery and pauses on background)
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (this.state === 'playing') {
          this.togglePause();
        }
        if (window.soundEngine) window.soundEngine.stopMusic();
      } else {
        if (window.soundEngine) {
          window.soundEngine.ensureContext();
          if (this.state === 'playing' && !window.soundEngine.isPlayingMusic) {
            window.soundEngine.startMusic();
          }
        }
      }
    });
  }

  initGamepads() {
    window.addEventListener('gamepadconnected', (e) => {
      this.gamepadIndex = e.gamepad.index;
    });
    window.addEventListener('gamepaddisconnected', (e) => {
      if (this.gamepadIndex === e.gamepad.index) this.gamepadIndex = null;
    });
  }

  updateGamepadInput() {
    if (this.gamepadIndex === null) return;
    const pad = navigator.getGamepads()[this.gamepadIndex];
    if (!pad) return;

    const deadzone = 0.2;
    if (Math.abs(pad.axes[0]) > deadzone) this.player.vx = pad.axes[0] * this.player.speed;
    if (Math.abs(pad.axes[1]) > deadzone) this.player.vy = pad.axes[1] * this.player.speed;

    if (Math.hypot(pad.axes[2], pad.axes[3]) > deadzone) {
      this.player.angle = Math.atan2(pad.axes[3], pad.axes[2]);
    }

    if (pad.buttons[0].pressed || pad.buttons[7].pressed) {
      this.triggerPlayerDash();
    }
    if (pad.buttons[3].pressed || pad.buttons[6].pressed) {
      this.triggerOverdrive();
    }
    if (pad.buttons[9].pressed) {
      this.togglePause();
    }
  }

  startNewGame(sectorId = null) {
    clearTimeout(this._deathTimeout);
    this._deathTimeout = null;
    window.soundEngine.ensureContext();
    window.soundEngine.startMusic();

    // Clean up any pending alerts, warp timeouts, and warp surge state from previous run
    if (this.missionManager && typeof this.missionManager.clearAllAlerts === 'function') {
      this.missionManager.clearAllAlerts();
    }
    this.isWarpSurge = false;
    this.warpSurgeTimer = 0;

    if (sectorId) {
      this.activeSector = sectorId;
    }
    if (this.renderer) {
      this.renderer.activeSectorId = this.activeSector;
    }
    if (this.waveManager) {
      this.waveManager.activeSector = this.activeSector;
    }

    // Initialize Galaxy Sector Missions & Hyperspace Warp tracking for the SELECTED sector
    if (window.GalaxyMissionManager) {
      const idx = (typeof GALAXY_SECTORS !== 'undefined')
        ? GALAXY_SECTORS.findIndex(s => s.id === this.activeSector)
        : 0;
      this.missionManager = new window.GalaxyMissionManager(this, Math.max(0, idx));
    }

    // Tutorial is non-mandatory and accessible via Flight Academy button anytime
    if (this.academy) {
      this.academy.active = false;
    }

    this.player = this.createPlayer();
    if (this.renderer && this.renderer.camera) {
      this.renderer.camera.x = this.player.x;
      this.renderer.camera.y = this.player.y;
      this.renderer.camera.targetX = this.player.x;
      this.renderer.camera.targetY = this.player.y;
      const effZoom = this.getEffectiveZoom();
      this.renderer.camera.zoom = effZoom;
      this.renderer.camera.targetZoom = effZoom;
      this.renderer.camera.trauma = 0;
    }

    // Apply permanent Pilot Tech Tree RPG enhancements
    if (window.techTreeManager) {
      window.techTreeManager.applyToPlayer(this.player);
    }

    // Apply Equipped Ship Modules (Armor, Reactor, Weapon)
    if (window.equipmentManager) {
      window.equipmentManager.applyStatsToPlayer(this.player);
    }

    // Apply individual starfighter chassis progression upgrades
    if (window.shipProgressionManager) {
      window.shipProgressionManager.applyToPlayer(this.player, this.selectedShipId);
    }

    // Apply consumable combat mission boosters
    if (window.shopManager && window.shopManager.consumeAndApplyActiveBoosters) {
      window.shopManager.consumeAndApplyActiveBoosters(this.player, this);
    }

    this.currentTarget = null;
    this.targetLockTimer = 0;
    if (this.tacticalDrone) {
      this.tacticalDrone.active = false;
      this.tacticalDrone.timer = 0;
      this.tacticalDrone.level = 0;
    }

    this.enemies = [];
    this.hazardZones = [];
    this.playerBullets = [];
    this.enemyBullets = [];
    this.shockwaves = [];
    this.pickups = [];
    this.cryoMines = [];
    this.teslaArcs = [];
    this.worldObjects = [];
    this.initWorldObjects();
    this.equippedWeapons = [];
    this.equippedPassives = [];
    this.damageStats = {};

    this.setupInitialLoadout();
    this.waveManager.reset();

    this.score = 0;
    this.kills = 0;
    this.combo = 1;
    this.comboTimer = 0;
    this.maxCombo = 1;
    this.gameTime = 0;
    this.overdriveActivations = 0;
    this.timeFreezeTimer = 0;

    // Streaks and Flawless Combat Trackers
    this.damageFreeTimer = 0;
    this.damageFreeMilestones = { 20: false, 40: false, 60: false, 90: false, 120: false };
    this.comboMilestones = { 10: false, 25: false, 50: false, 75: false, 100: false, 150: false, 200: false };

    this.state = 'playing';
    this.hasActiveRun = true;
    this.updateHUD();
    if (typeof window.updateBridgeResumeButton === 'function') {
      window.updateBridgeResumeButton();
    }

    if (window.achievementsManager) {
      window.achievementsManager.recordMetric('ships_deployed', 1);
      window.achievementsManager.recordMetric('sorties_launched', 1);
    }

    document.getElementById('startMenu').classList.add('hidden');
    document.getElementById('hangarModal').classList.add('hidden');
    document.getElementById('gameOverModal').classList.add('hidden');
    document.getElementById('pauseMenu').classList.add('hidden');
    document.getElementById('levelUpModal').classList.add('hidden');
    document.getElementById('highScoreInputModal').classList.add('hidden');
    const achModal = document.getElementById('achievementsModal');
    if (achModal) achModal.classList.add('hidden');
    const shpModal = document.getElementById('shopModal');
    if (shpModal) shpModal.classList.add('hidden');

    if (window.botAssistant) {
      window.botAssistant.stopTour();
      window.botAssistant.stopSpeech();
    }
    const ariaWidget = document.getElementById('ariaBotWidget');
    if (ariaWidget) {
      ariaWidget.classList.add('hidden');
      ariaWidget.style.display = 'none';
    }

    this.isWarpSurge = false;
    this.warpSurgeTimer = 0;

    if (this.missionManager && typeof this.missionManager.clearAllAlerts === 'function') {
      this.missionManager.clearAllAlerts();
    }

    const hudWarp = document.getElementById('hyperspaceHudBanner');
    if (hudWarp) hudWarp.classList.add('hidden');
    const warpBanner = document.getElementById('warpGateBanner');
    if (warpBanner) warpBanner.classList.add('hidden');
    const streakBadge = document.getElementById('streakCalloutBadge');
    if (streakBadge) streakBadge.classList.add('hidden');
    const hazardBox = document.getElementById('hazardAlert');
    if (hazardBox) hazardBox.classList.add('hidden');
    document.querySelectorAll('.objective-toast, .achievement-toast').forEach(t => t.remove());

    // Show Mobile Touch Controls if on touch-capable device
    this.showTouchControls();
  }

  showTouchControls() {
    if (this.isTouchDevice) {
      const tc = document.getElementById('touchControls');
      if (tc) tc.classList.remove('hidden');
    }
  }

  hideTouchControls() {
    const tc = document.getElementById('touchControls');
    if (tc) tc.classList.add('hidden');
  }

  togglePause() {
    if (!this.player || this.player.isDead || this.state === 'dying' || this.state === 'gameover' || this.state === 'victory') {
      return;
    }
    if (this.state === 'playing') {
      this.state = 'paused';
      this.needsStaticRender = true;
      this.hideTouchControls();
      document.getElementById('pauseMenu').classList.remove('hidden');
      this.renderPauseDetails();
    } else if (this.state === 'paused') {
      this.state = 'playing';
      this.showTouchControls();
      document.getElementById('pauseMenu').classList.add('hidden');
      this.lastTime = performance.now();
      if (window.soundEngine) {
        window.soundEngine.ensureContext();
        if (!window.soundEngine.isPlayingMusic) {
          window.soundEngine.startMusic();
        }
      }
    }
  }

  returnToMainMenu(preserveActiveRun = true) {
    const canPreserve = preserveActiveRun && this.player && !this.player.isDead &&
      (this.state === 'playing' || this.state === 'paused');
    if (canPreserve) {
      this.state = 'paused';
      this.needsStaticRender = true;
      this.hasActiveRun = true;
      this.hideTouchControls();
      const pauseMenu = document.getElementById('pauseMenu');
      if (pauseMenu) pauseMenu.classList.remove('hidden');
      if (window.soundEngine) window.soundEngine.stopMusic();
      const startMenu = document.getElementById('startMenu');
      if (startMenu) startMenu.classList.remove('hidden');
      if (typeof window.updateBridgeResumeButton === 'function') window.updateBridgeResumeButton();
      return;
    }

    clearTimeout(this._deathTimeout);
    this._deathTimeout = null;
    this.hasActiveRun = false;
    this.state = 'menu';
    this.needsStaticRender = true;
    if (this.missionManager && typeof this.missionManager.clearAllAlerts === 'function') {
      this.missionManager.clearAllAlerts();
    }
    this.isWarpSurge = false;
    this.warpSurgeTimer = 0;

    // Stop and reset Flight Academy if active
    if (this.academy && this.academy.active) {
      this.academy.active = false;
      this.academy.hideHudTask();
      const acadModal = document.getElementById('academyTutorialModal');
      if (acadModal) acadModal.classList.add('hidden');
    }

    // Hide all in-game modals and overlays
    this.hideTouchControls();
    const pauseMenu = document.getElementById('pauseMenu');
    if (pauseMenu) pauseMenu.classList.add('hidden');
    const gameOverModal = document.getElementById('gameOverModal');
    if (gameOverModal) gameOverModal.classList.add('hidden');
    const levelUpModal = document.getElementById('levelUpModal');
    if (levelUpModal) levelUpModal.classList.add('hidden');
    const controlsModal = document.getElementById('controlsModal');
    if (controlsModal) controlsModal.classList.add('hidden');
    const settingsModal = document.getElementById('settingsModal');
    if (settingsModal) settingsModal.classList.add('hidden');
    const acadModal = document.getElementById('academyTutorialModal');
    if (acadModal) acadModal.classList.add('hidden');
    const banner = document.getElementById('academyHudBanner');
    if (banner) banner.classList.add('hidden');

    // Clear gameplay entities
    this.enemies = [];
    this.playerBullets = [];
    this.enemyBullets = [];
    this.pickups = [];
    this.particles = [];
    this.worldObjects = [];

    // Audio: stop battle soundtrack
    if (window.soundEngine) {
      window.soundEngine.stopMusic();
    }

    // Show Start Menu (Command Bridge)
    const startMenu = document.getElementById('startMenu');
    if (startMenu) startMenu.classList.remove('hidden');

    // Refresh bridge showcase
    const savedShip = localStorage.getItem('neon_selected_ship') || 'vortex_apex';
    if (typeof updateBridgeShipShowcase === 'function') {
      updateBridgeShipShowcase(savedShip);
    }
    if (typeof window.updateBridgeResumeButton === 'function') {
      window.updateBridgeResumeButton();
    }
  }


  triggerPlayerUltimate() {
    if (this.state !== 'playing') return;
    const p = this.player;
    if (!p || p.isDead) return;

    if (p.ultimateCooldownTimer > 0) {
      if (navigator.vibrate) try { navigator.vibrate(15); } catch (_) {}
      const touchSuper = document.getElementById('touchSuperBtn');
      if (touchSuper) {
        touchSuper.classList.add('shake');
        setTimeout(() => touchSuper.classList.remove('shake'), 200);
      }
      return;
    }

    p.ultimateCooldownTimer = p.maxUltimateCooldown || 28;

    if (window.controlsManager && window.controlsManager.triggerHapticRumble) {
      window.controlsManager.triggerHapticRumble(260, 0.7, 0.9);
    } else if (navigator.vibrate) {
      try { navigator.vibrate(40); } catch (_) {}
    }

    if (p.shipConfig && typeof p.shipConfig.onUltimate === 'function') {
      p.shipConfig.onUltimate(this, p);
    } else {
      this.shockwaves.push({
        x: p.x,
        y: p.y,
        radius: 20,
        maxRadius: 400,
        speed: 550,
        color: p.shipConfig.color || '#00f3ff',
        damage: 350,
        isEnemy: false
      });
      this.renderer.particles.spawnBurst(p.x, p.y, 40, '#ffffff', 420, 0.7);
    }

    if (window.achievementsManager) {
      window.achievementsManager.recordMetric('super_abilities_used', 1);
    }
  }

  triggerPlayerDash() {
    if (this.state !== 'playing') return;
    if (this.player.isDashing || this.player.dashCooldownTimer > 0) {
      if (navigator.vibrate) {
        try { navigator.vibrate(12); } catch (e) {}
      }
      const touchDash = document.getElementById('touchDashBtn');
      if (touchDash) {
        touchDash.classList.add('shake');
        setTimeout(() => touchDash.classList.remove('shake'), 200);
      }
      return;
    }

    this.player.isDashing = true;
    this.player.dashTimer = this.player.dashDuration;
    this.player.dashCooldownTimer = this.player.dashCooldown;
    this.player.invulnerableTimer = this.player.dashDuration + 0.06;

    const dashAngle = (Math.hypot(this.player.vx, this.player.vy) > 10)
      ? Math.atan2(this.player.vy, this.player.vx)
      : this.player.angle;

    const dashSpeed = 850;
    this.player.vx = Math.cos(dashAngle) * dashSpeed;
    this.player.vy = Math.sin(dashAngle) * dashSpeed;

    // Haptic vibration feedback (no camera trauma on regular dash)
    if (navigator.vibrate) {
      try { navigator.vibrate(25); } catch (e) {}
    }

    // Trigger ship-specific dash ability
    if (this.player.shipConfig && this.player.shipConfig.onDash) {
      this.player.shipConfig.onDash(this, this.player);
    } else {
      this.renderer.particles.spawnBurst(this.player.x, this.player.y, 16, '#00f3ff', 300, 0.4);
    }

    if (window.achievementsManager) {
      window.achievementsManager.recordMetric('phase_dashes', 1);
    }

    // Shake off & incinerate all clinging parasites (Void Leeches)
    if (this.enemies) {
      for (let e of this.enemies) {
        if (e.type === 'void_leech' && e.isClinging) {
          e.hp = 0;
          this.renderer.particles.spawnBurst(e.x, e.y, 18, '#e000ff', 260, 0.4);
          if (window.achievementsManager) {
            window.achievementsManager.recordMetric('leeches_purged', 1);
          }
        }
      }
    }

    if (window.soundEngine) window.soundEngine.playDash();
  }

  triggerOverdrive() {
    if (this.state !== 'playing') return;
    if (this.player.overdrive < this.player.maxOverdrive || this.player.isOverdrive) return;

    this.player.isOverdrive = true;
    this.player.overdriveTimer = this.player.overdriveDuration;
    this.player.overdrive = 0;
    this.player.invulnerableTimer = this.player.overdriveDuration;
    this.overdriveActivations++;
    this._overdriveReadyAnnounced = false;

    if (window.achievementsManager) {
      window.achievementsManager.recordMetric('overdrive_triggers', 1);
      window.achievementsManager.recordMetric('overdrives_activated', 1);
    }
    if (this.missionManager) {
      this.missionManager.recordProgress('overdrives', 1);
    }

    // Incinerate all parasites immediately
    if (this.enemies) {
      for (let e of this.enemies) {
        if (e.type === 'void_leech' && e.isClinging) {
          e.hp = 0;
          this.renderer.particles.spawnBurst(e.x, e.y, 22, '#e000ff', 320, 0.5);
          if (window.achievementsManager) {
            window.achievementsManager.recordMetric('leeches_purged', 1);
          }
        }
      }
    }

    // Haptic vibration feedback for overdrive surge
    if (navigator.vibrate) {
      try { navigator.vibrate([60, 40, 100]); } catch (e) {}
    }

    if (this.overdriveActivations >= 3 && window.leaderboardManager) {
      window.leaderboardManager.unlockAchievement('overdrive_master');
    }

    this.renderer.camera.addTrauma(0.45);
    this.renderer.triggerHitStop(0.08);

    // Blast shockwave pushing all enemies away
    this.shockwaves.push({
      x: this.player.x,
      y: this.player.y,
      radius: 10,
      maxRadius: 680,
      speed: 750,
      color: '#ffe600',
      damage: 180,
      isEnemy: false
    });

    if (window.soundEngine) {
      window.soundEngine.playOverdrive();
      window.soundEngine.setCombatState('overdrive');
    }
  }

  announceOverdriveReady() {
    if (this._overdriveReadyAnnounced) return;
    this._overdriveReadyAnnounced = true;
  }

  showBossAlert(name, subtitle) {
    const alertBox = document.getElementById('bossAlert');
    if (!alertBox) return;
    const nameEl = document.getElementById('bossAlertName');
    const subEl = document.getElementById('bossAlertSub');
    if (nameEl) nameEl.textContent = name;
    if (subEl) subEl.textContent = subtitle;

    alertBox.classList.remove('hidden');
    alertBox.classList.add('flash-anim');

    // Mortal Kombat-style screen trauma & ominous audio
    if (this.renderer && this.renderer.camera) {
      this.renderer.camera.addTrauma(0.85);
    }

    if (window.soundEngine) {
      if (window.soundEngine.playBossAnnouncer) {
        window.soundEngine.playBossAnnouncer(name, subtitle);
      } else if (window.soundEngine.playBossAlarm) {
        window.soundEngine.playBossAlarm();
      }
    }

    clearTimeout(this._bossAlertTimeout);
    this._bossAlertTimeout = setTimeout(() => {
      alertBox.classList.add('hidden');
      alertBox.classList.remove('flash-anim');
    }, 2400);
  }

  showHazardAlert(title, subtitle, icon = '☄️') {
    const alertBox = document.getElementById('hazardAlert');
    if (!alertBox) return;
    const titleEl = document.getElementById('hazardAlertTitle');
    const subEl = document.getElementById('hazardAlertSub');
    const iconEl = document.getElementById('hazardAlertIcon');
    if (titleEl) titleEl.textContent = title;
    if (subEl) subEl.textContent = subtitle;
    if (iconEl) iconEl.textContent = icon;

    alertBox.classList.remove('hidden');

    // Subtle tactical alert ping that does not freeze game or block vision
    if (window.soundEngine && window.soundEngine.playHazardWarning) {
      window.soundEngine.playHazardWarning();
    }

    clearTimeout(this._hazardAlertTimeout);
    this._hazardAlertTimeout = setTimeout(() => {
      alertBox.classList.add('hidden');
    }, 2800);
  }

  showStreakCallout(tier, title, bonusText, rewardDiamonds = 0) {
    const badge = document.getElementById('streakCalloutBadge');
    if (!badge) return;

    const titleEl = document.getElementById('streakCalloutTier');
    const bonusEl = document.getElementById('streakCalloutBonus');
    if (titleEl) titleEl.textContent = title;
    if (bonusEl) bonusEl.textContent = bonusText;

    // Reset tier classes
    badge.className = 'streak-callout';
    badge.classList.add(`tier-${tier}`);
    badge.classList.remove('hidden');

    if (rewardDiamonds > 0 && window.techTreeManager) {
      window.techTreeManager.addCredits(rewardDiamonds);
    }

    if (window.soundEngine && window.soundEngine.playStreakAnnouncer) {
      window.soundEngine.playStreakAnnouncer(tier);
    }

    // Floating text in world space above player
    if (this.floatingTexts && this.player) {
      let fCol = '#00f3ff';
      if (tier === 'godengine' || tier === 'supernova' || tier === 'rage') fCol = '#fffb00';
      else if (tier === 'singularity' || tier === 'godlike') fCol = '#ffd700';
      else if (tier === 'breach' || tier === 'dominating') fCol = '#ff0077';
      else if (tier === 'transcendent' || tier === 'pristine' || tier === 'kinetic_zero' || tier === 'phantom' || tier === 'untouchable') fCol = '#00ffcc';

      this.floatingTexts.push({
        x: this.player.x,
        y: this.player.y - 45,
        text: title,
        color: fCol,
        size: 26,
        alpha: 1.0,
        vy: -75
      });
    }

    clearTimeout(this._streakTimeout);
    this._streakTimeout = setTimeout(() => {
      badge.classList.add('hidden');
    }, 2800);
  }

  // ==========================================
  // MAIN LOOP
  // ==========================================

  gameLoop(now) {
    requestAnimationFrame((t) => this.gameLoop(t));

    if (document.hidden) return;

    if (!this.lastTime) this.lastTime = now;
    const elapsed = now - this.lastTime;

    // When idle in menu/pause/gameover, throttle checks so phone CPU/GPU drops near 0%
    if (this.state !== 'playing' && this.state !== 'dying') {
      if (this.needsStaticRender) {
        this.render();
        this.needsStaticRender = false;
        this.lastTime = now;
      } else if (elapsed < 200) {
        return;
      } else {
        this.lastTime = now;
      }
      return;
    }

    // Active gameplay pacing: 60 FPS cool mode on mobile (15ms ticks cleanly at 60Hz on 120Hz displays)
    if (this.targetFrameIntervalMs > 0 && elapsed < this.targetFrameIntervalMs) return;

    const dt = Math.min(elapsed / 1000, 0.08);
    this.lastTime = now;

    if (this.state === 'playing') {
      if (!this.player || this.player.isDead) {
        this.triggerGameOver();
        return;
      }
      this.mouse.worldX = this.player.x + (this.mouse.x - window.innerWidth / 2) / this.renderer.camera.zoom;
      this.mouse.worldY = this.player.y + (this.mouse.y - window.innerHeight / 2) / this.renderer.camera.zoom;

      if (this.renderer.hitStopTimer > 0) {
        this.renderer.hitStopTimer -= dt;
      } else {
        this.updateSimulation(dt);
      }
      this.render();
    } else if (this.state === 'dying') {
      if (this.renderer.hitStopTimer > 0) {
        this.renderer.hitStopTimer -= dt;
      } else {
        this.updateShockwaves(dt);
        this.renderer.particles.update(dt);
        this.renderer.camera.update(dt, this.player, this.mouse.worldX, this.mouse.worldY, this.arenaSize, this.renderer.width, this.renderer.height);
      }
      this.render();
    }
  }

  // ==========================================
  // SIMULATION UPDATE
  // ==========================================

  updateSimulation(dt) {
    this.gameTime += dt;
    if (this.timeFreezeTimer > 0) {
      this.timeFreezeTimer -= dt;
      if (this.timeFreezeTimer < 0) this.timeFreezeTimer = 0;
    }

    if (window.achievementsManager) {
      window.achievementsManager.recordMetric('survival_time_sec', Math.floor(this.gameTime), true);
    }
    if (this.missionManager) {
      this.missionManager.recordProgress('survival_time', Math.floor(this.gameTime), true);
    }

    // Achievements Check
    if (this.kills >= 100 && window.leaderboardManager) {
      window.leaderboardManager.unlockAchievement('first_blood');
    }
    if (this.maxCombo >= 50 && window.leaderboardManager) {
      window.leaderboardManager.unlockAchievement('combo_god');
    }
    if (this.gameTime >= 600 && window.leaderboardManager) {
      window.leaderboardManager.unlockAchievement('survivor_elite');
    }

    // Damage-free flawless evasion tracking
    if (this.state === 'playing') {
      // Damage-free flawless evasion tracking (Original Cyber Announcer Callouts)
      this.damageFreeTimer = (this.damageFreeTimer || 0) + dt;
      if (window.achievementsManager) {
        window.achievementsManager.recordMetric('flawless_survival_sec', Math.floor(this.damageFreeTimer), true);
      }
      if (this.damageFreeTimer >= 20 && !this.damageFreeMilestones[20]) {
        this.damageFreeMilestones[20] = true;
        this.showStreakCallout('phantom', 'UNTOUCHABLE 20s', '+10 💎', 10);
      } else if (this.damageFreeTimer >= 40 && !this.damageFreeMilestones[40]) {
        this.damageFreeMilestones[40] = true;
        this.showStreakCallout('kinetic_zero', 'EVASION 40s', '+20 💎', 20);
      } else if (this.damageFreeTimer >= 60 && !this.damageFreeMilestones[60]) {
        this.damageFreeMilestones[60] = true;
        this.showStreakCallout('pristine', 'FLAWLESS 60s', '+35 💎', 35);
      } else if (this.damageFreeTimer >= 90 && !this.damageFreeMilestones[90]) {
        this.damageFreeMilestones[90] = true;
        this.showStreakCallout('transcendent', 'ACE PILOT 90s', '+50 💎', 50);
      }
    }

    // Combo timer decay
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) {
        this.combo = 1;
        this.comboMilestones = { 10: false, 25: false, 50: false, 75: false, 100: false, 150: false, 200: false };
        this.updateHUDCombo();
      }
    }

    this.updatePlayer(dt);
    this.rebuildEnemyGrid();
    this.updateWeapons(dt);
    this.updateProjectiles(dt);
    this.updateTacticalDrone(dt);
    this.updateTacticalDroneHUD();
    this.updateEnemies(dt);
    this.updatePickups(dt);
    this.updateCryoMines(dt);
    this.updateShockwaves(dt);
    this.updateWorldObjects(dt);

    // Update Tesla Lightning Arcs
    if (this.teslaArcs && this.teslaArcs.length > 0) {
      for (let i = this.teslaArcs.length - 1; i >= 0; i--) {
        const arc = this.teslaArcs[i];
        arc.life -= dt;
        if (arc.life <= 0) {
          this.teslaArcs.splice(i, 1);
        }
      }
    }

    // Update Cosmic Nebulae and Space Environmental Effects
    if (this.renderer && this.renderer.updateCosmicEffects) {
      this.renderer.updateCosmicEffects(dt, this.arenaSize, this.player);
    }

    // Update Hazard Zones (Acid Pools & Graviton Vortexes)
    if (this.hazardZones && this.hazardZones.length > 0) {
      for (let i = this.hazardZones.length - 1; i >= 0; i--) {
        const z = this.hazardZones[i];
        z.duration -= dt;
        if (z.duration <= 0) {
          this.hazardZones.splice(i, 1);
          continue;
        }
        if (z.type === 'graviton') {
          const pdx = z.x - this.player.x;
          const pdy = z.y - this.player.y;
          const pdist = Math.hypot(pdx, pdy);
          if (pdist < z.radius && pdist > 15) {
            this.player.x += (pdx / pdist) * (z.pullForce * 0.7) * dt;
            this.player.y += (pdy / pdist) * (z.pullForce * 0.7) * dt;
          }
        }
        if (z.type === 'acid') {
          const pdist = Math.hypot(z.x - this.player.x, z.y - this.player.y);
          if (pdist < z.radius + this.player.radius) {
            this.damagePlayer(14 * dt);
          }
        }
      }
    }

    // Pilot Cadet Academy Update Hook
    if (this.academy && this.academy.active) {
      this.academy.update(dt);
    }

    this.waveManager.update(this.timeFreezeTimer > 0 ? 0 : dt, this.enemies, this.player, this.arenaSize);
    this.renderer.particles.update(dt);
    this.renderer.camera.update(dt, this.player, this.mouse.worldX, this.mouse.worldY, this.arenaSize, this.renderer.width, this.renderer.height);

    this.updateHUD();
    const radarNow = performance.now();
    if (!this._lastRadarTime || radarNow - this._lastRadarTime >= 85) {
      this._lastRadarTime = radarNow;
      this.renderRadar();
    }
  }

  updatePlayer(dt) {
    const p = this.player;
    if (!p || p.isDead) return;

    // In-game Hyperspace Warp Surge Flight (Smooth 3-Stage Superluminal Transit)
    if (this.isWarpSurge) {
      this.warpSurgeTimer = Math.max(0, this.warpSurgeTimer - dt);
      const totalDur = this.warpSurgeDuration || 3.6;
      const progress = 1 - (this.warpSurgeTimer / totalDur); // 0 -> 1

      // 3-Stage Velocity Profile:
      // 1. Spool-up acceleration (0 -> 0.25)
      // 2. Stable superluminal cruise (0.25 -> 0.75)
      // 3. Quantum retro-thruster deceleration (0.75 -> 1.0)
      let currentWarpSpeed;
      if (progress < 0.25) {
        currentWarpSpeed = 450 + (progress / 0.25) * 1050;
      } else if (progress < 0.75) {
        currentWarpSpeed = 1500;
      } else {
        const decelT = (progress - 0.75) / 0.25;
        currentWarpSpeed = 1500 * (1 - decelT * 0.82);
      }

      // Smooth celestial trajectory steering towards sector center (avoids edge collisions)
      const centerX = this.arenaSize * 0.5;
      const centerY = this.arenaSize * 0.5;
      const targetAngle = Math.atan2(centerY - p.y, centerX - p.x);
      const angleDiff = Math.atan2(Math.sin(targetAngle - p.angle), Math.cos(targetAngle - p.angle));
      p.angle += angleDiff * Math.min(1.0, dt * 2.2);

      p.vx = Math.cos(p.angle) * currentWarpSpeed;
      p.vy = Math.sin(p.angle) * currentWarpSpeed;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.invulnerableTimer = 0.5;

      // Soft perimeter confinement: smoothly keep ship within safe flight corridor (NO jarring teleports!)
      const margin = 350;
      p.x = Math.max(margin, Math.min(this.arenaSize - margin, p.x));
      p.y = Math.max(margin, Math.min(this.arenaSize - margin, p.y));

      // Dynamic Camera Zoom modulation
      if (this.renderer && this.renderer.camera) {
        const cam = this.renderer.camera;
        if (progress < 0.25) {
          cam.targetZoom = 1.0 - (progress / 0.25) * 0.22; // pulls back to 0.78
        } else if (progress > 0.75) {
          const zt = (progress - 0.75) / 0.25;
          cam.targetZoom = 0.78 + zt * 0.22; // restores to 1.0
        }
      }

      // Rapid thruster ionization flare
      this.renderer.particles.spawn(
        p.x - Math.cos(p.angle) * 26 + (Math.random() - 0.5) * 10,
        p.y - Math.sin(p.angle) * 26 + (Math.random() - 0.5) * 10,
        -Math.cos(p.angle) * 500 + (Math.random() - 0.5) * 120,
        -Math.sin(p.angle) * 500 + (Math.random() - 0.5) * 120,
        3.8, '#00f3ff', 0.32, true
      );
      return;
    }

    if (p.invulnerableTimer > 0) p.invulnerableTimer -= dt;
    if (p.flashTimer > 0) p.flashTimer -= dt;

    if (p.dashCooldownTimer > 0) p.dashCooldownTimer -= dt;
    if (p.ultimateCooldownTimer > 0) p.ultimateCooldownTimer -= dt;

    // --- Active Ultimate Entities & Ongoing Powers ---
    // 1. Vortex Singularities
    if (this.activeSingularities && this.activeSingularities.length > 0) {
      for (let i = this.activeSingularities.length - 1; i >= 0; i--) {
        const sing = this.activeSingularities[i];
        sing.duration -= dt;
        for (let e of this.enemies) {
          const d = Math.hypot(e.x - sing.x, e.y - sing.y);
          if (d < sing.pullRadius && d > 12) {
            const pullFactor = (1 - d / sing.pullRadius) * sing.pullForce * dt;
            e.x += ((sing.x - e.x) / d) * pullFactor;
            e.y += ((sing.y - e.y) / d) * pullFactor;
            if (Math.random() < dt * 6) {
              this.damageEnemy(e, sing.damagePerSec * 0.2, false, 'singularity_pull');
            }
          }
        }
        if (Math.random() < 0.6) {
          const a = Math.random() * Math.PI * 2;
          const r = 30 + Math.random() * 160;
          this.renderer.particles.spawn(sing.x + Math.cos(a) * r, sing.y + Math.sin(a) * r, -Math.sin(a) * 220, Math.cos(a) * 220, 6, sing.color, 0.4);
        }
        if (sing.duration <= 0) {
          this.shockwaves.push({
            x: sing.x,
            y: sing.y,
            radius: 20,
            maxRadius: 400,
            speed: 600,
            color: sing.color,
            damage: sing.detonationDamage,
            isEnemy: false
          });
          this.renderer.particles.spawnBurst(sing.x, sing.y, 50, sing.color, 450, 0.8);
          this.renderer.camera.addTrauma(0.4);
          for (let e of this.enemies) {
            if (Math.hypot(e.x - sing.x, e.y - sing.y) < 400 + e.radius) {
              this.damageEnemy(e, sing.detonationDamage, true, 'singularity_collapse');
            }
          }
          this.activeSingularities.splice(i, 1);
        }
      }
    }

    // 2. Prometheus Solar Fireballs
    if (p.prometheusFortressTimer > 0) {
      p.prometheusFortressTimer -= dt;
      const baseAngle = performance.now() * 0.005;
      for (let k = 0; k < 4; k++) {
        const fa = baseAngle + (k * Math.PI / 2);
        const fx = p.x + Math.cos(fa) * 58;
        const fy = p.y + Math.sin(fa) * 58;
        this.renderer.particles.spawn(fx, fy, 0, 0, 8, '#ffe600', 0.12, true, 0.8);
        for (let e of this.enemies) {
          if (Math.hypot(e.x - fx, e.y - fy) < 32 + e.radius) {
            this.damageEnemy(e, 45 * dt * 10, false, 'solar_fireball');
          }
        }
      }
    }

    // 3. Phantom Clones
    if (this.activePhantomClones && this.activePhantomClones.length > 0) {
      for (let i = this.activePhantomClones.length - 1; i >= 0; i--) {
        const cl = this.activePhantomClones[i];
        cl.duration -= dt;
        cl.fireTimer -= dt;
        const curAngle = (p.angle || 0) + cl.angleOffset;
        const cx = p.x + Math.cos(curAngle) * cl.dist;
        const cy = p.y + Math.sin(curAngle) * cl.dist;
        if (cl.fireTimer <= 0) {
          cl.fireTimer = cl.fireCooldown;
          let closest = null, minD = 550;
          for (let e of this.enemies) {
            const d = Math.hypot(e.x - cx, e.y - cy);
            if (d < minD) { minD = d; closest = e; }
          }
          if (closest) {
            const fa = Math.atan2(closest.y - cy, closest.x - cx);
            this.playerBullets.push({
              x: cx,
              y: cy,
              vx: Math.cos(fa) * 900,
              vy: Math.sin(fa) * 900,
              radius: 4,
              color: cl.color,
              damage: cl.damage,
              pierce: 1,
              life: 0.8,
              isCrit: true
            });
          }
        }
        if (cl.duration <= 0) {
          this.renderer.particles.spawnBurst(cx, cy, 14, cl.color, 200, 0.3);
          this.activePhantomClones.splice(i, 1);
        }
      }
    }

    // 4. Chrono Stasis
    if (this.chronoStasisTimer > 0) {
      this.chronoStasisTimer -= dt;
      for (let e of this.enemies) {
        e.speed = 0;
      }
      if (this.chronoStasisTimer <= 0) {
        for (let e of this.enemies) {
          if (e.isChronoFrozen) {
            e.isChronoFrozen = false;
            e.speed = e.originalSpeed || e.baseSpeed || 120;
            this.damageEnemy(e, 350, true, 'chrono_rupture');
            this.renderer.particles.spawnBurst(e.x, e.y, 16, '#00ffaa', 260, 0.4);
          }
        }
      }
    }

    // 5. Orbital Strikes
    if (this.orbitalStrikes && this.orbitalStrikes.length > 0) {
      for (let i = this.orbitalStrikes.length - 1; i >= 0; i--) {
        const ob = this.orbitalStrikes[i];
        ob.delay -= dt;
        if (ob.delay <= 0) {
          this.shockwaves.push({
            x: ob.x,
            y: ob.y,
            radius: 12,
            maxRadius: ob.radius,
            speed: 480,
            color: ob.color,
            damage: ob.damage,
            isEnemy: false
          });
          this.renderer.particles.spawnBurst(ob.x, ob.y, 35, '#ffea00', 380, 0.6);
          this.renderer.camera.addTrauma(0.18);
          for (let e of this.enemies) {
            if (Math.hypot(e.x - ob.x, e.y - ob.y) < ob.radius + e.radius) {
              this.damageEnemy(e, ob.damage, true, 'supernova_bombardment');
            }
          }
          this.orbitalStrikes.splice(i, 1);
        }
      }
    }

    // 6. Hyper-Beam
    if (p.hyperBeamTimer > 0) {
      p.hyperBeamTimer -= dt;
      const bAngle = p.angle || 0;
      const bCos = Math.cos(bAngle);
      const bSin = Math.sin(bAngle);
      const beamLen = 1200;
      const beamWidth = 70;
      if (this.enemyBullets) {
        for (let i = this.enemyBullets.length - 1; i >= 0; i--) {
          const eb = this.enemyBullets[i];
          const dx = eb.x - p.x;
          const dy = eb.y - p.y;
          const proj = dx * bCos + dy * bSin;
          if (proj > 0 && proj < beamLen) {
            const perp = Math.abs(-dx * bSin + dy * bCos);
            if (perp < beamWidth / 2) {
              this.enemyBullets.splice(i, 1);
            }
          }
        }
      }
      for (let e of this.enemies) {
        const dx = e.x - p.x;
        const dy = e.y - p.y;
        const proj = dx * bCos + dy * bSin;
        if (proj > 0 && proj < beamLen) {
          const perp = Math.abs(-dx * bSin + dy * bCos);
          if (perp < (beamWidth / 2 + e.radius)) {
            this.damageEnemy(e, 320 * dt * 10, true, 'hyper_beam');
            if (Math.random() < 0.25) {
              this.renderer.particles.spawnBurst(e.x, e.y, 6, '#ffaa00', 200, 0.25);
            }
          }
        }
      }
      this.renderer.particles.spawn(p.x + bCos * 40, p.y + bSin * 40, bCos * 800, bSin * 800, 16, '#ffe600', 0.2);
    }
    if (p.isDashing) {
      p.dashTimer -= dt;
      const trailCol = (p.customSkin && p.customSkin.trailColor) || p.shipConfig.color;
      this.renderer.particles.spawn(p.x, p.y, 0, 0, p.radius, trailCol, 0.25, true, 0.9);

      // Maintain dash ghost afterimages
      p.dashGhosts = p.dashGhosts || [];
      p.dashGhostTimer = (p.dashGhostTimer || 0) - dt;
      if (p.dashGhostTimer <= 0) {
        p.dashGhostTimer = 0.035;
        p.dashGhosts.push({
          x: p.x,
          y: p.y,
          angle: p.angle,
          alpha: 0.65,
          color: trailCol
        });
      }

      // Universal Kinetic Dash Ramming Damage & Leech Dislodgement
      const ramDmg = p.isRamming ? 320 : Math.round(115 * p.damageMult);
      for (let enemy of this.enemies) {
        if (Math.hypot(enemy.x - p.x, enemy.y - p.y) < enemy.radius + p.radius + 12) {
          this.damageEnemy(enemy, ramDmg, true, 'dash_ram');
          const pushAng = Math.atan2(enemy.y - p.y, enemy.x - p.x);
          enemy.applyKnockback(Math.cos(pushAng) * 650, Math.sin(pushAng) * 650);
          this.renderer.particles.spawnBurst(enemy.x, enemy.y, 8, trailCol, 240, 0.25);
          if (enemy.isClinging) {
            enemy.isClinging = false;
            this.damageEnemy(enemy, 999, true, 'purge');
            this.renderer.particles.spawnBurst(enemy.x, enemy.y, 16, '#00f3ff', 300, 0.4);
          }
        }
      }

      if (p.dashTimer <= 0) {
        p.isDashing = false;
        p.isRamming = false;
      }
    }

    // Fade and prune dash afterimages
    if (p.dashGhosts && p.dashGhosts.length > 0) {
      for (let i = p.dashGhosts.length - 1; i >= 0; i--) {
        p.dashGhosts[i].alpha -= dt * 3.2;
        if (p.dashGhosts[i].alpha <= 0) {
          p.dashGhosts.splice(i, 1);
        }
      }
    }

    // Tachyon Slipstream Gate Acceleration Trail
    if (p.tachyonSpeedTimer > 0) {
      p.tachyonSpeedTimer -= dt;
      this.renderer.particles.spawn(
        p.x + (Math.random() - 0.5) * 24,
        p.y + (Math.random() - 0.5) * 24,
        -Math.cos(p.angle) * 180 + (Math.random() - 0.5) * 40,
        -Math.sin(p.angle) * 180 + (Math.random() - 0.5) * 40,
        2.8, '#00ffff', 0.25
      );
    }

    if (p.isOverdrive) {
      p.overdriveTimer -= dt;
      this.renderer.particles.spawn(
        p.x + (Math.random() - 0.5) * 32,
        p.y + (Math.random() - 0.5) * 32,
        (Math.random() - 0.5) * 60,
        (Math.random() - 0.5) * 60,
        3.2, '#ffe600', 0.4
      );
      if (p.overdriveTimer <= 0) {
        p.isOverdrive = false;
        if (window.soundEngine) {
          window.soundEngine.setCombatState(this.waveManager.currentBoss ? 'boss' : 'normal');
        }
      }
    }

    const totalRegen = (p.hpRegen || 0) + (p.equipmentHpRegen || 0);
    if (p.hp < p.maxHp && totalRegen > 0) {
      p.hp = Math.min(p.maxHp, p.hp + totalRegen * dt);
    }

    if (p.maxShield > 0 && p.shieldCount < p.maxShield) {
      p.shieldRechargeTimer += dt;
      if (p.shieldRechargeTimer >= p.shieldRechargeMax) {
        p.shieldRechargeTimer = 0;
        p.shieldCount++;
        this.renderer.particles.spawnBurst(p.x, p.y, 14, '#00f3ff', 200, 0.4);
      }
    }

    if (window.controlsManager) {
      window.controlsManager.updateGameInput(this, dt);
    } else {
      if (!p.isDashing) {
        let mx = 0;
        let my = 0;
        if (this.keys['KeyW'] || this.keys['ArrowUp']) my -= 1;
        if (this.keys['KeyS'] || this.keys['ArrowDown']) my += 1;
        if (this.keys['KeyA'] || this.keys['ArrowLeft']) mx -= 1;
        if (this.keys['KeyD'] || this.keys['ArrowRight']) mx += 1;

        if (this.touchJoystick && this.touchJoystick.active) {
          mx += this.touchJoystick.dx;
          my += this.touchJoystick.dy;
        }

        const len = Math.hypot(mx, my);
        if (len > 0) {
          const factor = (this.touchJoystick && this.touchJoystick.active) ? Math.min(1, len) : 1;
          const tachyonMult = (p.tachyonSpeedTimer > 0) ? 1.45 : 1.0;
          p.vx = (mx / len) * p.speed * factor * tachyonMult;
          p.vy = (my / len) * p.speed * factor * tachyonMult;
        } else {
          p.vx *= Math.pow(0.001, dt);
          p.vy *= Math.pow(0.001, dt);
        }
      }

      this.updateAimAngle(p, dt);
    }

    // Void Leech parasite movement slow penalty
    let attachedLeeches = 0;
    if (this.enemies) {
      for (let e of this.enemies) {
        if (e.type === 'void_leech' && e.isClinging) attachedLeeches++;
      }
    }
    p.attachedLeeches = attachedLeeches;
    const leechSlow = Math.max(0.35, 1.0 - attachedLeeches * 0.14);
    p.vx *= leechSlow;
    p.vy *= leechSlow;

    p.x += p.vx * dt;
    p.y += p.vy * dt;

    // Event Horizon Singularity gravitational pull from Boss (Void Gorgon)
    if (this.enemies) {
      for (let e of this.enemies) {
        if (e.isBoss && e.singularityActive) {
          const sgdx = e.x - p.x;
          const sgdy = e.y - p.y;
          const sgdist = Math.hypot(sgdx, sgdy);
          if (sgdist < 720 && sgdist > 30) {
            const pullForce = 240 * (1 - sgdist / 720);
            p.x += (sgdx / sgdist) * pullForce * dt;
            p.y += (sgdy / sgdist) * pullForce * dt;
            this.renderer.particles.spawn(p.x, p.y, (sgdx / sgdist) * 80, (sgdy / sgdist) * 80, 2.5, '#7900ff', 0.25);
          }
        }
      }
    }

    p.x = Math.max(p.radius, Math.min(this.arenaSize - p.radius, p.x));
    p.y = Math.max(p.radius, Math.min(this.arenaSize - p.radius, p.y));
  }

  // ==========================================
  // SMOOTH AIMING & TARGET LOCK HYSTERESIS
  // ==========================================

  updateAimAngle(p, dt, overrideAngle = null) {
    if (!p) return;
    if (overrideAngle !== null && !isNaN(overrideAngle)) {
      p.angle = overrideAngle;
      this.currentTarget = null;
      return;
    }

    let targetAngle = p.angle || 0;

    if (this.autoAim) {
      if (this.targetLockTimer > 0) {
        this.targetLockTimer -= dt;
      }

      // Check current locked target
      if (this.currentTarget) {
        const t = this.currentTarget;
        const isDeadOrMissing = t.isDead || t.hp <= 0 || !this.enemies.includes(t);
        const dist = Math.hypot(t.x - p.x, t.y - p.y);
        if (isDeadOrMissing || dist > 750) {
          this.currentTarget = null;
          this.targetLockTimer = 0;
        }
      }

      // Re-evaluate target when timer expires or none locked
      if (!this.currentTarget || this.targetLockTimer <= 0) {
        let bestTarget = null;
        let bestScore = Infinity;

        for (let i = 0; i < this.enemies.length; i++) {
          const e = this.enemies[i];
          if (e.isDead || e.hp <= 0) continue;
          const d = Math.hypot(e.x - p.x, e.y - p.y);
          if (d > 650) continue;

          // Hysteresis: existing locked target gets 35% distance preference discount to prevent jitter
          let score = d;
          if (e === this.currentTarget) {
            score *= 0.65;
          }
          if (score < bestScore) {
            bestScore = score;
            bestTarget = e;
          }
        }

        if (bestTarget) {
          if (bestTarget !== this.currentTarget) {
            this.currentTarget = bestTarget;
            this.targetLockTimer = 0.32; // Hold target lock for minimum 320ms
          }
        } else {
          this.currentTarget = null;
        }
      }

      if (this.currentTarget) {
        targetAngle = Math.atan2(this.currentTarget.y - p.y, this.currentTarget.x - p.x);
      } else if (Math.hypot(p.vx, p.vy) > 10) {
        targetAngle = Math.atan2(p.vy, p.vx);
      } else {
        targetAngle = p.angle || 0;
      }
    } else {
      // Manual aim with mouse
      targetAngle = Math.atan2(this.mouse.worldY - p.y, this.mouse.worldX - p.x);
    }

    // Smooth slerp interpolation to targetAngle (prevents snap vibration)
    if (isNaN(p.angle)) p.angle = targetAngle;
    const diff = Math.atan2(Math.sin(targetAngle - p.angle), Math.cos(targetAngle - p.angle));
    const maxTurn = (this.aimTurnSpeed || 18.0) * dt;
    if (Math.abs(diff) < maxTurn) {
      p.angle = targetAngle;
    } else {
      p.angle += Math.sign(diff) * maxTurn;
    }
  }

  // ==========================================
  // TACTICAL COMBAT WINGMAN DRONE (MANUAL MOUSE SNIPER)
  // ==========================================

  activateTacticalDrone(duration = 16.0, isLevelUp = false) {
    if (!this.tacticalDrone) {
      this.tacticalDrone = {
        active: false,
        timer: 0,
        maxTimer: 16.0,
        x: this.player ? this.player.x - 40 : 0,
        y: this.player ? this.player.y - 40 : 0,
        vx: 0,
        vy: 0,
        angle: 0,
        recoil: 0,
        cooldownTimer: 0,
        fireRate: 0.16,
        damage: 160,
        level: 0
      };
    }

    const d = this.tacticalDrone;
    const wasAlreadyActive = d.active && d.timer > 0;

    d.active = true;
    if (isLevelUp) {
      d.level = Math.min(5, (d.level || 0) + 1);
    }
    d.damage = 160 + (d.level || 0) * 60;
    d.fireRate = Math.max(0.09, 0.17 - (d.level || 0) * 0.02);

    // Balanced duration: max 28s cap so it never flies around permanently
    d.timer = Math.min(28.0, (d.timer || 0) + duration);
    d.maxTimer = Math.max(d.maxTimer || 16.0, d.timer);

    if (this.player && (!d.x && !d.y)) {
      d.x = this.player.x - 45;
      d.y = this.player.y - 45;
    }

    if (this.renderer && this.renderer.particles) {
      this.renderer.particles.spawnBurst(d.x, d.y, 22, '#00ffff', 240, 0.45);
    }

    // If ALREADY active, do NOT repeat voice/announcer! Simply extend cleanly!
    if (wasAlreadyActive) {
      if (this.floatingTexts && this.player) {
        this.floatingTexts.push({
          x: this.player.x,
          y: this.player.y - 45,
          text: `+${Math.round(duration)}s WINGMAN EXTENDED`,
          color: '#00ffff',
          size: 19,
          alpha: 1.0,
          life: 1.1
        });
      }
      if (window.soundEngine && typeof window.soundEngine.playUIClick === 'function') {
        window.soundEngine.playUIClick();
      }
      this.updateTacticalDroneHUD();
      return;
    }

    // Fresh activation from inactive state: announce once
    const isRu = (typeof i18n !== 'undefined' && i18n.currentLocale === 'ru') ||
                 (localStorage.getItem('galaxy_selected_language') === 'ru');
    const title = isRu ? '🎯 ДРОН-СНАЙПЕР В БОЮ!' : '🎯 TACTICAL DRONE ONLINE!';
    const sub = isRu ? 'ЛАЗЕРНОЕ НАВЕДЕНИЕ АКТИВНО' : 'LASER TARGETING ACTIVE';
    this.showStreakCallout('drone_online', title, sub, 0);

    if (window.soundEngine && window.soundEngine.playLevelUp) {
      window.soundEngine.playLevelUp();
    }
    this.updateTacticalDroneHUD();
  }

  updateTacticalDrone(dt) {
    const d = this.tacticalDrone;
    if (!d || !d.active) return;
    const p = this.player;
    if (!p || p.isDead) return;

    d.timer -= dt;
    if (d.timer <= 0) {
      d.active = false;
      this.updateTacticalDroneHUD();
      if (this.renderer && this.renderer.particles) {
        this.renderer.particles.spawnBurst(d.x, d.y, 16, '#00e5ff', 180, 0.4);
      }
      return;
    }

    // Smooth orbital formation around player
    const orbitSpeed = 1.8;
    const orbitDist = 58;
    const orbitAngle = (this.gameTime || 0) * orbitSpeed;
    const targetX = p.x + Math.cos(orbitAngle) * orbitDist;
    const targetY = p.y + Math.sin(orbitAngle) * orbitDist;

    // Dampened spring follow towards orbit target
    d.x += (targetX - d.x) * Math.min(1.0, dt * 8.5);
    d.y += (targetY - d.y) * Math.min(1.0, dt * 8.5);

    // Aim railgun directly at mouse world reticle
    const aimAngle = Math.atan2(this.mouse.worldY - d.y, this.mouse.worldX - d.x);
    d.angle = aimAngle;

    // Recoil recovery
    if (d.recoil > 0) {
      d.recoil = Math.max(0, d.recoil - dt * 25);
    }

    // Cooldown management
    if (d.cooldownTimer > 0) {
      d.cooldownTimer -= dt;
    }

    // Manual sniper firing triggered by LMB (mouse.isDown)
    if (this.mouse && this.mouse.isDown && d.cooldownTimer <= 0) {
      this.fireTacticalDroneSniper();
    }

    // Ion thruster exhaust particles
    if (Math.random() < 0.45 && this.renderer && this.renderer.particles) {
      const exAngle = d.angle + Math.PI + (Math.random() - 0.5) * 0.4;
      this.renderer.particles.spawn(
        d.x + Math.cos(exAngle) * 12,
        d.y + Math.sin(exAngle) * 12,
        Math.cos(exAngle) * 90,
        Math.sin(exAngle) * 90,
        2.4,
        '#00ffea',
        0.2,
        true
      );
    }
  }

  fireTacticalDroneSniper() {
    const d = this.tacticalDrone;
    if (!d || !d.active) return;
    const p = this.player;

    d.cooldownTimer = d.fireRate;
    d.recoil = 8;

    const aimAngle = d.angle;
    const bulletSpeed = 1750; // Hyper-velocity sniper slug
    const dmg = Math.round(d.damage * (p.damageMult || 1));
    const isCrit = Math.random() < Math.min(0.85, (p.critChance || 0.1) + 0.25);
    const finalDmg = isCrit ? Math.round(dmg * (p.critMult || 2.0)) : dmg;

    // Spawn piercing high-velocity sniper round
    this.playerBullets.push({
      x: d.x + Math.cos(aimAngle) * 20,
      y: d.y + Math.sin(aimAngle) * 20,
      vx: Math.cos(aimAngle) * bulletSpeed,
      vy: Math.sin(aimAngle) * bulletSpeed,
      radius: 4.5,
      color: '#00ffee',
      damage: finalDmg,
      pierce: 3 + (d.level || 0),
      life: 0.95,
      isCrit: isCrit,
      isSniperSlug: true,
      hitList: new Set()
    });

    // Muzzle flash & shockwave ring
    if (this.renderer && this.renderer.particles) {
      this.renderer.particles.spawn(
        d.x + Math.cos(aimAngle) * 22,
        d.y + Math.sin(aimAngle) * 22,
        Math.cos(aimAngle) * 160,
        Math.sin(aimAngle) * 160,
        6, '#ffffff', 0.15, true
      );
      this.renderer.particles.spawnBurst(
        d.x + Math.cos(aimAngle) * 20,
        d.y + Math.sin(aimAngle) * 20,
        8, '#00ffff', 140, 0.2
      );
    }

    if (this.renderer && this.renderer.camera) {
      this.renderer.camera.addTrauma(0.04);
    }

    if (window.soundEngine && window.soundEngine.playShoot) {
      window.soundEngine.playShoot();
    }
  }

  renderTacticalDrone(ctx) {
    const d = this.tacticalDrone;
    if (!d || !d.active) return;

    ctx.save();

    // 1. Holographic Laser Targeting Beam from Drone to Mouse Reticle
    const mx = this.mouse.worldX;
    const my = this.mouse.worldY;
    const beamDist = Math.hypot(mx - d.x, my - d.y);

    ctx.save();
    ctx.setLineDash([6, 6]);
    ctx.strokeStyle = 'rgba(0, 255, 238, 0.45)';
    ctx.lineWidth = 1.5;
    if (this.renderer && this.renderer.allowShadowBlur) {
      ctx.shadowColor = '#00ffff';
      ctx.shadowBlur = 8;
    }
    ctx.beginPath();
    ctx.moveTo(d.x, d.y);
    ctx.lineTo(mx, my);
    ctx.stroke();
    ctx.restore();

    // 2. Drone Chassis (Rotated towards aimAngle)
    ctx.save();
    const recoilOffset = d.recoil ? -d.recoil : 0;
    ctx.translate(d.x + Math.cos(d.angle) * recoilOffset, d.y + Math.sin(d.angle) * recoilOffset);
    ctx.rotate(d.angle);

    // Energy Shield Aura
    ctx.save();
    ctx.strokeStyle = 'rgba(0, 243, 255, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Drone Wings & Body
    ctx.fillStyle = '#0a1622';
    ctx.strokeStyle = '#00f3ff';
    ctx.lineWidth = 2;
    if (this.renderer && this.renderer.allowShadowBlur) {
      ctx.shadowColor = '#00f3ff';
      ctx.shadowBlur = 10;
    }

    // Wing geometry
    ctx.beginPath();
    ctx.moveTo(14, 0);       // Nose / Railgun muzzle
    ctx.lineTo(-8, -12);     // Left wingtip
    ctx.lineTo(-14, -6);     // Left engine
    ctx.lineTo(-10, 0);      // Center rear
    ctx.lineTo(-14, 6);      // Right engine
    ctx.lineTo(-8, 12);      // Right wingtip
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sniper Core Optics / Glowing Sensor Lens
    ctx.fillStyle = '#ffe600';
    ctx.beginPath();
    ctx.arc(2, 0, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // Railgun Barrel
    ctx.strokeStyle = '#ffe600';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(6, 0);
    ctx.lineTo(17, 0);
    ctx.stroke();

    ctx.restore();

    // 3. Tactical Mouse Sniper Crosshair & Reticle
    ctx.save();
    ctx.translate(mx, my);

    // Outer spinning brackets
    const bracketRot = (this.gameTime || 0) * 1.5;
    ctx.rotate(bracketRot);
    ctx.strokeStyle = d.cooldownTimer <= 0 ? '#00ffcc' : '#ffaa00';
    ctx.lineWidth = 2;
    if (this.renderer && this.renderer.allowShadowBlur) {
      ctx.shadowColor = ctx.strokeStyle;
      ctx.shadowBlur = 12;
    }

    const bSize = 14;
    // 4 Corner Brackets
    for (let k = 0; k < 4; k++) {
      ctx.save();
      ctx.rotate((k * Math.PI) / 2);
      ctx.beginPath();
      ctx.moveTo(bSize - 5, bSize);
      ctx.lineTo(bSize, bSize);
      ctx.lineTo(bSize, bSize - 5);
      ctx.stroke();
      ctx.restore();
    }

    // Inner reticle circle and crosshairs
    ctx.rotate(-bracketRot); // stabilize text/cross
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-9, 0); ctx.lineTo(-4, 0);
    ctx.moveTo(4, 0);  ctx.lineTo(9, 0);
    ctx.moveTo(0, -9); ctx.lineTo(0, -4);
    ctx.moveTo(0, 4);  ctx.lineTo(0, 9);
    ctx.stroke();

    // Distance & Lock Label
    ctx.font = '9px "JetBrains Mono", monospace';
    ctx.fillStyle = '#00ffcc';
    ctx.textAlign = 'center';
    ctx.fillText(Math.round(beamDist) + 'm [SNIPER]', 0, 22);

    ctx.restore();

    ctx.restore();
  }

  updateTacticalDroneHUD() {
    const el = document.getElementById('hudDroneIndicator');
    if (!el) return;
    const d = this.tacticalDrone;
    if (!d || !d.active) {
      el.style.display = 'none';
      return;
    }
    el.style.display = 'flex';
    const fill = document.getElementById('hudDroneBarFill');
    const timerTxt = document.getElementById('hudDroneTimer');
    if (fill) {
      const pct = Math.max(0, Math.min(100, (d.timer / (d.maxTimer || 35.0)) * 100));
      fill.style.width = pct + '%';
    }
    if (timerTxt) {
      timerTxt.textContent = Math.ceil(d.timer) + 's [MK-' + ((d.level || 0) + 1) + ']';
    }
  }

  // ==========================================
  // WEAPONS LOGIC & FIRING
  // ==========================================

  updateWeapons(dt) {
    const p = this.player;
    if (!p || p.isDead) return;

    // EMP Disruption Jamming (from Aegis Sentinel)
    if (p.empDisabledTimer > 0) {
      p.empDisabledTimer -= dt;
      this.renderer.particles.spawn(
        p.x + (Math.random() - 0.5) * 26,
        p.y + (Math.random() - 0.5) * 26,
        (Math.random() - 0.5) * 60,
        (Math.random() - 0.5) * 60,
        2.5, '#00e5ff', 0.25
      );
      return; // Weapons temporarily EMP jammed!
    }

    const tachyonFireBoost = (p.tachyonSpeedTimer > 0) ? 1.4 : 1.0;
    const cooldownRate = (p.isOverdrive ? 3.0 : (1.0 / p.cooldownMult)) * tachyonFireBoost;

    this.equippedWeapons.forEach((w) => {
      w.cooldownTimer -= dt * cooldownRate;
      const stats = w.isEvolved ? w.config.evolution : w.config.levels[w.level - 1];

      if (w.id === 'pulse_blaster' && w.cooldownTimer <= 0) {
        w.cooldownTimer = stats.cooldown;
        this.firePulseBlaster(w, stats);
      }
      if (w.id === 'void_missiles' && w.cooldownTimer <= 0) {
        w.cooldownTimer = stats.cooldown;
        this.fireVoidMissiles(w, stats);
      }
      if (w.id === 'tesla_arc' && w.cooldownTimer <= 0) {
        w.cooldownTimer = stats.cooldown;
        this.fireTeslaArc(w, stats);
      }
      if (w.id === 'cryo_mines' && w.cooldownTimer <= 0) {
        w.cooldownTimer = stats.cooldown;
        this.dropCryoMine(w, stats);
      }
      if (w.id === 'neon_blade' && w.cooldownTimer <= 0) {
        w.cooldownTimer = stats.cooldown;
        this.swingNeonBlade(w, stats);
      }
      if (w.id === 'plasma_orbs') {
        this.updatePlasmaOrbs(w, stats, dt);
      }
    });
  }

  firePulseBlaster(weapon, stats) {
    const p = this.player;
    const count = stats.count;
    const spread = stats.spread;
    const baseAngle = p.angle;

    for (let i = 0; i < count; i++) {
      const angleOffset = count > 1 ? (i / (count - 1) - 0.5) * spread : 0;
      const fireAng = baseAngle + angleOffset;

      const muzzleDist = 24;
      const bx = p.x + Math.cos(baseAngle) * muzzleDist;
      const by = p.y + Math.sin(baseAngle) * muzzleDist;

      this.playerBullets.push({
        weaponId: weapon.id,
        x: bx,
        y: by,
        vx: Math.cos(fireAng) * stats.speed,
        vy: Math.sin(fireAng) * stats.speed,
        radius: weapon.isEvolved ? 6 : 4,
        length: weapon.isEvolved ? 32 : 18,
        color: weapon.isEvolved ? '#ff007f' : '#00f3ff',
        damage: Math.round(stats.damage * p.damageMult),
        pierce: stats.pierce,
        life: 2.2,
        isBeam: true,
        hitList: new Set()
      });
    }

    if (window.soundEngine) window.soundEngine.playLaser(weapon.isEvolved || stats.cooldown < 0.25);
  }

  fireVoidMissiles(weapon, stats) {
    const p = this.player;
    const count = stats.count;

    for (let i = 0; i < count; i++) {
      const launchAng = p.angle + (Math.random() - 0.5) * 1.4;
      this.playerBullets.push({
        weaponId: weapon.id,
        x: p.x,
        y: p.y,
        vx: Math.cos(launchAng) * 220,
        vy: Math.sin(launchAng) * 220,
        speed: stats.speed,
        angle: launchAng,
        radius: 6,
        color: weapon.isEvolved ? '#ffe600' : '#ff0055',
        damage: Math.round(stats.damage * p.damageMult),
        blastRadius: stats.blastRadius,
        clusterCount: stats.clusterCount || 0,
        clusterDamage: stats.clusterDamage ? Math.round(stats.clusterDamage * p.damageMult) : 0,
        isMissile: true,
        isHoming: true,
        life: 4.5,
        target: null
      });
    }

    if (window.soundEngine) window.soundEngine.playMissileLaunch();
  }

  generateLightningPoints(x1, y1, x2, y2, displacement = 18, count = 5) {
    const points = [{ x: x1, y: y1 }];
    const dx = (x2 - x1) / count;
    const dy = (y2 - y1) / count;
    const perpX = -(y2 - y1);
    const perpY = (x2 - x1);
    const len = Math.hypot(perpX, perpY) || 1;
    const nx = perpX / len;
    const ny = perpY / len;

    for (let i = 1; i < count; i++) {
      const offset = (Math.random() - 0.5) * 2 * displacement;
      points.push({
        x: x1 + dx * i + nx * offset,
        y: y1 + dy * i + ny * offset
      });
    }
    points.push({ x: x2, y: y2 });
    return points;
  }

  fireTeslaArc(weapon, stats) {
    const p = this.player;
    const boltColor = weapon.isEvolved ? '#c084fc' : '#00ff66';

    // 1. Forward High-Velocity Ion Bolts: Guarantees green ship ALWAYS shoots visible neon plasma continuously
    const muzzleDist = 20;
    const baseAngle = p.angle;
    const boltSpeed = 780;
    const boltCount = weapon.isEvolved ? 3 : 2;
    const boltSpread = weapon.isEvolved ? 0.22 : 0.12;

    for (let i = 0; i < boltCount; i++) {
      const angleOffset = boltCount > 1 ? (i / (boltCount - 1) - 0.5) * boltSpread : 0;
      const fireAng = baseAngle + angleOffset;
      const bx = p.x + Math.cos(baseAngle) * muzzleDist;
      const by = p.y + Math.sin(baseAngle) * muzzleDist;

      this.playerBullets.push({
        weaponId: weapon.id,
        x: bx,
        y: by,
        vx: Math.cos(fireAng) * boltSpeed,
        vy: Math.sin(fireAng) * boltSpeed,
        radius: weapon.isEvolved ? 5.5 : 4.0,
        length: weapon.isEvolved ? 28 : 20,
        color: boltColor,
        damage: Math.round(stats.damage * p.damageMult),
        pierce: weapon.isEvolved ? 4 : 2,
        hitList: new Set(),
        isBeam: true,
        isTeslaBolt: true,
        life: 1.2
      });
    }

    // Small muzzle discharge flare
    this.renderer.particles.spawn(
      p.x + Math.cos(baseAngle) * muzzleDist,
      p.y + Math.sin(baseAngle) * muzzleDist,
      Math.cos(baseAngle) * 60 + (Math.random() - 0.5) * 40,
      Math.sin(baseAngle) * 60 + (Math.random() - 0.5) * 40,
      3.0, boltColor, 0.2, true
    );

    // 2. High-Voltage Chain Lightning Arcs to all nearby enemies in range
    const candidates = this.getEnemiesInRange(p.x, p.y, stats.range);
    if (candidates.length > 0) {
      let chainsLeft = stats.chains;
      let currentX = p.x;
      let currentY = p.y;
      const struckSet = new Set();

      while (chainsLeft > 0) {
        let closest = null;
        let closestDistSq = Infinity;

        for (let i = 0; i < candidates.length; i++) {
          const enemy = candidates[i];
          if (struckSet.has(enemy)) continue;
          const dx = enemy.x - currentX;
          const dy = enemy.y - currentY;
          const dSq = dx * dx + dy * dy;
          if (dSq < closestDistSq) {
            closestDistSq = dSq;
            closest = enemy;
          }
        }

        if (!closest) break;
        struckSet.add(closest);

        // Build jagged lightning visual segments
        const segs = this.generateLightningPoints(currentX, currentY, closest.x, closest.y, 20, 6);
        this.teslaArcs.push({
          segments: segs,
          color: boltColor,
          width: weapon.isEvolved ? 4.5 : 3.0,
          life: 0.16,
          maxLife: 0.16
        });

        const isCrit = Math.random() < p.critChance;
        const dmg = Math.round(stats.damage * p.damageMult * (isCrit ? p.critMult : 1));
        this.damageEnemy(closest, dmg, isCrit, weapon.id);
        closest.stunTimer = 0.28;

        this.renderer.particles.spawnBurst(closest.x, closest.y, 7, boltColor, 200, 0.35);

        currentX = closest.x;
        currentY = closest.y;
        chainsLeft--;
      }
    }

    if (window.soundEngine) {
      window.soundEngine.playTeslaArc();
    }
  }

  dropCryoMine(weapon, stats) {
    const p = this.player;
    this.cryoMines.push({
      weaponId: weapon.id,
      x: p.x,
      y: p.y,
      radius: stats.radius,
      damage: Math.round(stats.damage * p.damageMult),
      freezeTime: stats.freezeTime,
      shatterDamage: stats.shatterDamage ? Math.round(stats.shatterDamage * p.damageMult) : 0,
      isEvolved: weapon.isEvolved,
      life: 12.0
    });
  }

  swingNeonBlade(weapon, stats) {
    const p = this.player;
    const candidates = this.getEnemiesInRange(p.x, p.y, stats.range);

    if (stats.deflectsBullets) {
      const rangeSq = stats.range * stats.range;
      for (let i = this.enemyBullets.length - 1; i >= 0; i--) {
        const b = this.enemyBullets[i];
        const bdx = b.x - p.x;
        if (bdx > stats.range || bdx < -stats.range) continue;
        const bdy = b.y - p.y;
        if (bdy > stats.range || bdy < -stats.range) continue;
        if (bdx * bdx + bdy * bdy < rangeSq) {
          this.renderer.particles.spawnBurst(b.x, b.y, 6, '#00ffff', 180, 0.2);
          this.enemyBullets.splice(i, 1);
        }
      }
    }

    let hitAny = false;
    for (let i = 0; i < candidates.length; i++) {
      const enemy = candidates[i];
      const angleToEnemy = Math.atan2(enemy.y - p.y, enemy.x - p.x);
      let diff = Math.abs(angleToEnemy - p.angle);
      if (diff > Math.PI) diff = Math.PI * 2 - diff;

      if (diff <= stats.arc / 2) {
        hitAny = true;
        const isCrit = Math.random() < p.critChance;
        const dmg = Math.round(stats.damage * p.damageMult * (isCrit ? p.critMult : 1));
        this.damageEnemy(enemy, dmg, isCrit, weapon.id);
        enemy.applyKnockback(Math.cos(angleToEnemy) * 350, Math.sin(angleToEnemy) * 350);
        this.renderer.particles.spawnBurst(enemy.x, enemy.y, 6, weapon.isEvolved ? '#00ffff' : '#ff00aa', 220, 0.3);
      }
    }

    this.renderer.particles.spawnBurst(p.x, p.y, 10, weapon.isEvolved ? '#00ffff' : '#ff00aa', 240, 0.25);
    if (window.soundEngine) window.soundEngine.playBladeSlice();
  }

  updatePlasmaOrbs(weapon, stats, dt) {
    const p = this.player;
    if (!weapon.orbitAngle) weapon.orbitAngle = 0;
    weapon.orbitAngle += stats.rotSpeed * dt;

    if (!weapon.lastHitTimer) weapon.lastHitTimer = 0;
    weapon.lastHitTimer -= dt;

    const count = stats.count;
    const radius = stats.radius;
    const enemies = this.enemies;
    const eLen = enemies.length;

    for (let i = 0; i < count; i++) {
      const a = weapon.orbitAngle + (i * Math.PI * 2) / count;
      const ox = p.x + Math.cos(a) * radius;
      const oy = p.y + Math.sin(a) * radius;

      this.renderer.particles.spawn(ox, oy, 0, 0, weapon.isEvolved ? 6 : 4, weapon.isEvolved ? '#00ffea' : '#bd00ff', 0.15);

      if (stats.pullForce) {
        for (let j = 0; j < eLen; j++) {
          const enemy = enemies[j];
          const edx = ox - enemy.x;
          if (edx > 140 || edx < -140) continue;
          const edy = oy - enemy.y;
          if (edy > 140 || edy < -140) continue;
          const edistSq = edx * edx + edy * edy;
          if (edistSq < 19600 && edistSq > 100) {
            const edist = Math.sqrt(edistSq);
            enemy.applyKnockback((edx / edist) * stats.pullForce, (edy / edist) * stats.pullForce);
          }
        }
      }

      if (weapon.lastHitTimer <= 0) {
        for (let j = 0; j < eLen; j++) {
          const enemy = enemies[j];
          const maxR = enemy.radius + 18;
          const edx = enemy.x - ox;
          if (edx > maxR || edx < -maxR) continue;
          const edy = enemy.y - oy;
          if (edy > maxR || edy < -maxR) continue;
          if (edx * edx + edy * edy < maxR * maxR) {
            const isCrit = Math.random() < p.critChance;
            const dmg = Math.round(stats.damage * p.damageMult * (isCrit ? p.critMult : 1));
            this.damageEnemy(enemy, dmg, isCrit, weapon.id);
            this.renderer.particles.spawnBurst(ox, oy, 4, '#bd00ff', 160, 0.2);
            weapon.lastHitTimer = stats.hitRate;
          }
        }
      }
    }
  }

  // ==========================================
  // PROJECTILES, COLLISIONS & CRUNCH
  // ==========================================

  updateProjectiles(dt) {
    const p = this.player;

    for (let i = this.playerBullets.length - 1; i >= 0; i--) {
      const b = this.playerBullets[i];
      b.life -= dt;

      if (b.isHoming) {
        if (!b.target || b.target.hp <= 0) {
          b.target = this.getNearestEnemy(b.x, b.y, 600);
        }
        if (b.target) {
          const targetAng = Math.atan2(b.target.y - b.y, b.target.x - b.x);
          let diff = targetAng - b.angle;
          while (diff < -Math.PI) diff += Math.PI * 2;
          while (diff > Math.PI) diff -= Math.PI * 2;
          b.angle += diff * Math.min(1.0, 7.5 * dt);
          b.vx = Math.cos(b.angle) * b.speed;
          b.vy = Math.sin(b.angle) * b.speed;
        }
        this.renderer.particles.spawn(b.x, b.y, (Math.random() - 0.5) * 30, (Math.random() - 0.5) * 30, 2.5, '#ffaa00', 0.25);
      }

      b.x += b.vx * dt;
      b.y += b.vy * dt;

      // Spatial Grid lookup: only test enemies in adjacent cells
      const bx = b.x;
      const by = b.y;
      const br = b.radius;
      const cellSize = this.gridCellSize;
      const cols = this.gridCols;
      const rows = this.gridRows;

      const minCX = Math.max(0, ((bx - br) / cellSize) | 0);
      const maxCX = Math.min(cols - 1, ((bx + br) / cellSize) | 0);
      const minCY = Math.max(0, ((by - br) / cellSize) | 0);
      const maxCY = Math.min(rows - 1, ((by + br) / cellSize) | 0);
      if (!b.hitList) b.hitList = new Set();

      let bulletDone = false;

      for (let cy = minCY; cy <= maxCY && !bulletDone; cy++) {
        const rowOffset = cy * cols;
        for (let cx = minCX; cx <= maxCX && !bulletDone; cx++) {
          const cellEnemies = this.enemyGrid[rowOffset + cx];
          const cLen = cellEnemies.length;
          for (let k = 0; k < cLen; k++) {
            const enemy = cellEnemies[k];
            if (b.hitList && b.hitList.has(enemy)) continue;

            const maxR = enemy.radius + br;
            const dx = enemy.x - bx;
            if (dx > maxR || dx < -maxR) continue;
            const dy = enemy.y - by;
            if (dy > maxR || dy < -maxR) continue;

            if (dx * dx + dy * dy < maxR * maxR) {
              // Frontal Honeycomb Energy Shield Deflection (Aegis Sentinel)
              if (enemy.hasFrontShield && enemy.shieldActive) {
                const angToBullet = Math.atan2(by - enemy.y, bx - enemy.x);
                let diff = Math.abs(angToBullet - enemy.angle);
                while (diff > Math.PI) diff = Math.PI * 2 - diff;

                if (diff < enemy.shieldArc / 2) {
                  enemy.shieldFlashTimer = 0.15;
                  this.renderer.particles.spawnBurst(bx, by, 6, '#00e5ff', 240, 0.25);
                  if (window.soundEngine && window.soundEngine.playLaser) window.soundEngine.playLaser(true);
                  b.life = 0;
                  bulletDone = true;
                  break;
                }
              }

              if (b.isMissile) {
                this.explodeMissile(b);
                b.life = 0;
                bulletDone = true;
                break;
              } else {
                const isCrit = Math.random() < p.critChance;
                const finalDmg = Math.round(b.damage * (isCrit ? p.critMult : 1));
                this.damageEnemy(enemy, finalDmg, isCrit, b.weaponId);
                if (b.isTeslaBolt) {
                  enemy.stunTimer = 0.22;
                }

                if (b.hitList) b.hitList.add(enemy);
                b.pierce--;
                this.renderer.particles.spawnBurst(bx, by, 4, b.color, 160, 0.2);

                if (b.pierce <= 0) {
                  b.life = 0;
                  bulletDone = true;
                  break;
                }
              }
            }
          }
        }
      }

      // Check collision with destructible world objects (Salvage Pods & Singularity Cores)
      if (!bulletDone && this.worldObjects && this.worldObjects.length > 0) {
        for (let obj of this.worldObjects) {
          if (obj.hp !== undefined && obj.hp > 0 && !obj.isTriggered) {
            const odx = obj.x - bx;
            const ody = obj.y - by;
            const hitR = obj.radius + br;
            if (odx * odx + ody * ody < hitR * hitR) {
              this.damageWorldObject(obj, b.damage, b.weaponId);
              b.pierce--;
              this.renderer.particles.spawnBurst(bx, by, 5, '#00f3ff', 180, 0.2);
              if (b.pierce <= 0) {
                b.life = 0;
                bulletDone = true;
                break;
              }
            }
          }
        }
      }

      if (b.life <= 0 || b.x < 0 || b.x > this.arenaSize || b.y < 0 || b.y > this.arenaSize) {
        this.playerBullets.splice(i, 1);
      }
    }

    const px = p.x;
    const py = p.y;
    const isFrozen = this.timeFreezeTimer > 0;
    const enemyBulletDt = isFrozen ? 0 : dt;
    for (let i = this.enemyBullets.length - 1; i >= 0; i--) {
      const b = this.enemyBullets[i];
      if (enemyBulletDt > 0) {
        b.life -= enemyBulletDt;
        b.x += b.vx * enemyBulletDt;
        b.y += b.vy * enemyBulletDt;
      }

      const maxPR = p.radius + b.radius;
      const edx = px - b.x;
      if (!isFrozen && edx <= maxPR && edx >= -maxPR) {
        const edy = py - b.y;
        if (edy <= maxPR && edy >= -maxPR && (edx * edx + edy * edy < maxPR * maxPR)) {
          this.damagePlayer(b.damage);
          this.renderer.particles.spawnBurst(b.x, b.y, 6, b.color, 180, 0.25);
          if (b.isAcidSpore) {
            this.shockwaves.push({
              x: b.x,
              y: b.y,
              radius: 8,
              maxRadius: 85,
              speed: 300,
              color: '#39ff14',
              damage: 22,
              isEnemy: true
            });
          }
          this.enemyBullets.splice(i, 1);
          continue;
        }
      }

      if (b.life <= 0 || b.x < 0 || b.x > this.arenaSize || b.y < 0 || b.y > this.arenaSize) {
        if (b.isAcidSpore) {
          this.shockwaves.push({
            x: b.x,
            y: b.y,
            radius: 8,
            maxRadius: 75,
            speed: 260,
            color: '#39ff14',
            damage: 18,
            isEnemy: true
          });
        }
        this.enemyBullets.splice(i, 1);
      }
    }
  }

  explodeMissile(b) {
    this.shockwaves.push({
      x: b.x,
      y: b.y,
      radius: 10,
      maxRadius: b.blastRadius,
      speed: 400,
      color: b.color,
      damage: 0
    });

    this.renderer.camera.addTrauma(0.14);
    this.renderer.particles.spawnBurst(b.x, b.y, 22, b.color, 320, 0.5, 4);
    if (window.soundEngine) window.soundEngine.playExplosion(false);

    const br = b.blastRadius;
    const bx = b.x;
    const by = b.y;
    const enemies = this.enemies;
    const len = enemies.length;

    for (let k = 0; k < len; k++) {
      const enemy = enemies[k];
      const maxR = br + enemy.radius;
      const dx = enemy.x - bx;
      if (dx > maxR || dx < -maxR) continue;
      const dy = enemy.y - by;
      if (dy > maxR || dy < -maxR) continue;

      const dSq = dx * dx + dy * dy;
      if (dSq < maxR * maxR) {
        const dist = Math.sqrt(dSq);
        const falloff = 1 - (dist / maxR) * 0.4;
        const isCrit = Math.random() < this.player.critChance;
        const dmg = Math.round(b.damage * falloff * (isCrit ? this.player.critMult : 1));
        this.damageEnemy(enemy, dmg, isCrit, b.weaponId);
      }
    }

    if (b.clusterCount > 0) {
      for (let c = 0; c < b.clusterCount; c++) {
        const cang = Math.random() * Math.PI * 2;
        const cspd = 180 + Math.random() * 120;
        this.playerBullets.push({
          weaponId: b.weaponId,
          x: b.x,
          y: b.y,
          vx: Math.cos(cang) * cspd,
          vy: Math.sin(cang) * cspd,
          radius: 5,
          color: '#ffe600',
          damage: b.clusterDamage,
          blastRadius: 75,
          clusterCount: 0,
          isMissile: true,
          life: 0.6
        });
      }
    }
  }

  updateCryoMines(dt) {
    const enemies = this.enemies;
    const eLen = enemies.length;

    for (let i = this.cryoMines.length - 1; i >= 0; i--) {
      const m = this.cryoMines[i];
      m.life -= dt;
      const mx = m.x;
      const my = m.y;
      const mr = m.radius;

      let triggered = false;
      for (let j = 0; j < eLen; j++) {
        const enemy = enemies[j];
        const maxR = mr + enemy.radius;
        const dx = enemy.x - mx;
        if (dx > maxR || dx < -maxR) continue;
        const dy = enemy.y - my;
        if (dy > maxR || dy < -maxR) continue;

        if (dx * dx + dy * dy < maxR * maxR) {
          triggered = true;
          this.shockwaves.push({
            x: mx,
            y: my,
            radius: 10,
            maxRadius: mr,
            speed: 350,
            color: '#00aaff',
            damage: 0
          });

          this.renderer.particles.spawnBurst(mx, my, 20, '#00aaff', 280, 0.4);
          if (window.soundEngine) window.soundEngine.playCryoFreeze();

          for (let k = 0; k < eLen; k++) {
            const e = enemies[k];
            const maxER = mr + e.radius;
            const edx = e.x - mx;
            if (edx > maxER || edx < -maxER) continue;
            const edy = e.y - my;
            if (edy > maxER || edy < -maxER) continue;

            if (edx * edx + edy * edy < maxER * maxER) {
              e.applyFreeze(m.freezeTime);
              this.damageEnemy(e, m.damage, false, m.weaponId);
            }
          }

          this.cryoMines.splice(i, 1);
          break;
        }
      }

      if (!triggered && m.life <= 0) {
        this.cryoMines.splice(i, 1);
      }
    }
  }

  updateShockwaves(dt) {
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.radius += sw.speed * dt;

      if (sw.isEnemy && Math.hypot(this.player.x - sw.x, this.player.y - sw.y) < sw.radius) {
        this.damagePlayer(sw.damage);
        if (sw.isEMP) {
          this.player.empDisabledTimer = 1.6;
          this.renderer.particles.spawnBurst(this.player.x, this.player.y, 14, '#00e5ff', 240, 0.35);
        }
      }

      if (sw.radius >= sw.maxRadius) {
        this.shockwaves.splice(i, 1);
      }
    }
  }

  updateEnemies(dt) {
    const p = this.player;
    const isFrozen = this.timeFreezeTimer > 0;
    const enemyDt = isFrozen ? 0 : dt;

    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (enemyDt > 0) {
        e.update(enemyDt, p, this.enemyBullets, this.shockwaves, this.enemies, this.arenaSize);
      } else {
        if (e.flashTimer > 0) e.flashTimer -= dt;
      }

      // Meteor crushing other enemies on collision
      if (e.isMeteor && enemyDt > 0) {
        const er = e.radius;
        const ex = e.x;
        const ey = e.y;
        for (let j = 0; j < this.enemies.length; j++) {
          const other = this.enemies[j];
          if (other === e || other.isMeteor) continue;
          const maxR = er + other.radius;
          const odx = other.x - ex;
          if (odx > maxR || odx < -maxR) continue;
          const ody = other.y - ey;
          if (ody > maxR || ody < -maxR) continue;
          if (odx * odx + ody * ody < maxR * maxR) {
            other.takeDamage(55);
            other.applyKnockback(odx * 3, ody * 3);
            this.renderer.particles.spawnBurst(other.x, other.y, 4, '#ff7700', 160, 0.2);
          }
        }
      }

      const pmaxR = p.radius + e.radius;
      const pdx = p.x - e.x;
      const pdy = p.y - e.y;
      if (!isFrozen && pdx <= pmaxR && pdx >= -pmaxR && pdy <= pmaxR && pdy >= -pmaxR && (pdx * pdx + pdy * pdy < pmaxR * pmaxR)) {
        if (e.type === 'void_leech') {
          // Attaches if not already attached
          if (!e.isClinging) {
            e.isClinging = true;
            e.clingAngle = Math.atan2(e.y - p.y, e.x - p.x);
            e.clingDist = p.radius + 4;
          }
        } else {
          this.damagePlayer(e.damage);
        }
      }

      if (e.hp <= 0) {
        this.killEnemy(e, i);
      }
    }
  }

  damageEnemy(enemy, amount, isCrit, weaponId) {
    const isDead = enemy.takeDamage(amount, isCrit);

    if (weaponId) {
      this.damageStats[weaponId] = (this.damageStats[weaponId] || 0) + amount;
    }

    // Floating damage numbers - throttled to prevent Canvas 2D fillText lag during swarms
    if (window.settingsManager ? window.settingsManager.get('damageNumbers') : true) {
      const activeTexts = this.renderer.particles.getActiveTextCount ? this.renderer.particles.getActiveTextCount() : 0;
      if (isCrit || enemy.isBoss || activeTexts < 18 || Math.random() < 0.2) {
        const textColor = isCrit ? '#ffe600' : (weaponId === 'plasma_orbs' ? '#bd00ff' : '#00f3ff');
        this.renderer.particles.spawnDamageText(enemy.x, enemy.y - enemy.radius, `${amount}${isCrit ? '!' : ''}`, textColor, isCrit);
      }
    }

    // HitStop and screen trauma ONLY for boss encounters, NEVER for regular crits!
    if (enemy.isBoss && isDead) {
      this.renderer.triggerHitStop(0.06);
      this.renderer.camera.addTrauma(0.35);
    }
  }

  countPickupsOnMap(type) {
    let count = 0;
    const len = this.pickups.length;
    for (let i = 0; i < len; i++) {
      if (this.pickups[i].type === type) count++;
    }
    return count;
  }

  killEnemy(enemy, index) {
    this.enemies.splice(index, 1);
    this.kills++;

    this.combo++;
    this.comboTimer = 3.5;
    if (this.combo > this.maxCombo) this.maxCombo = this.combo;

    // Kill combo streak callouts & rewards
    if (this.combo >= 10 && !this.comboMilestones[10]) {
      this.comboMilestones[10] = true;
      this.showStreakCallout('surge', 'COMBO x10', '+5 💎', 5);
    } else if (this.combo >= 25 && !this.comboMilestones[25]) {
      this.comboMilestones[25] = true;
      this.showStreakCallout('vortex', 'COMBO x25', '+10 💎', 10);
    } else if (this.combo >= 50 && !this.comboMilestones[50]) {
      this.comboMilestones[50] = true;
      this.showStreakCallout('breach', 'COMBO x50', '+20 💎', 20);
    } else if (this.combo >= 75 && !this.comboMilestones[75]) {
      this.comboMilestones[75] = true;
      this.showStreakCallout('supernova', 'COMBO x75', '+35 💎', 35);
    } else if (this.combo >= 100 && !this.comboMilestones[100]) {
      this.comboMilestones[100] = true;
      this.showStreakCallout('singularity', 'COMBO x100', '+50 💎', 50);
    } else if (this.combo >= 150 && !this.comboMilestones[150]) {
      this.comboMilestones[150] = true;
      this.showStreakCallout('godengine', 'COMBO x150', '+100 💎', 100);
    }

    const chargeVal = enemy.isBoss ? 40 : (enemy.type === 'heavy_cruiser' ? 8 : 2);
    const prevOverdrive = this.player.overdrive;
    this.player.overdrive = Math.min(this.player.maxOverdrive, this.player.overdrive + chargeVal);
    if (prevOverdrive < this.player.maxOverdrive && this.player.overdrive >= this.player.maxOverdrive) {
      this.announceOverdriveReady();
    }

    // Balanced tiered combo multiplier with smooth cap (max x5.0 at 150+ combo)
    // Prevents quadratic score explosion over 18+ minute runs while strongly rewarding high skill
    let comboMult = 1.0;
    if (this.combo >= 150) comboMult = 5.0;
    else if (this.combo >= 100) comboMult = 4.0;
    else if (this.combo >= 75) comboMult = 3.0;
    else if (this.combo >= 50) comboMult = 2.5;
    else if (this.combo >= 25) comboMult = 2.0;
    else if (this.combo >= 10) comboMult = 1.5;

    this.score += Math.round(enemy.score * comboMult);

    this.renderer.particles.spawnBurst(enemy.x, enemy.y, enemy.isBoss ? 60 : 16, enemy.color, enemy.isBoss ? 450 : 220, 0.6);
    if (enemy.isBoss) {
      this.renderer.camera.addTrauma(0.4);
      if (window.soundEngine) window.soundEngine.playExplosion(true);

      // Boss Slayer achievements
      if (window.leaderboardManager) {
        if (enemy.bossId === 'giga_behemoth') window.leaderboardManager.unlockAchievement('behemoth_down');
        if (enemy.bossId === 'chrono_leviathan') window.leaderboardManager.unlockAchievement('leviathan_slayer');
        if (enemy.bossId === 'nexus_architect') window.leaderboardManager.unlockAchievement('nexus_liberator');
        if (enemy.bossId === 'hive_queen_scylla') window.leaderboardManager.unlockAchievement('hive_exterminator');
        if (enemy.bossId === 'void_gorgon') window.leaderboardManager.unlockAchievement('gorgon_slayer');
        if (enemy.bossId === 'solar_colossus') window.leaderboardManager.unlockAchievement('ignis_extinguisher');
        if (enemy.bossId === 'oblivion_harbinger') window.leaderboardManager.unlockAchievement('abyss_conqueror');
        if (enemy.bossId === 'apex_overmind') window.leaderboardManager.unlockAchievement('overmind_annihilator');
      }

      // Boss Rare Equipment Module Drops (Armor, Reactor, Weapon)
      if (window.equipmentManager) {
        const droppedIds = window.equipmentManager.rollBossLoot(enemy.bossId);
        droppedIds.forEach((itemId, idx) => {
          const spreadAngle = (Math.PI * 2 / droppedIds.length) * idx;
          const dist = 35 + Math.random() * 25;
          this.pickups.push({
            x: enemy.x + Math.cos(spreadAngle) * dist,
            y: enemy.y + Math.sin(spreadAngle) * dist,
            type: 'equipment',
            itemId: itemId,
            pulse: Math.random() * Math.PI * 2,
            radius: 20
          });
        });
      }
    }

    // Rich Achievements & Events Metrics Dispatcher
    if (window.achievementsManager) {
      window.achievementsManager.recordMetric('kills', 1);
      if (enemy.isBoss) {
        window.achievementsManager.recordMetric('bosses_killed', 1);
        window.achievementsManager.recordMetric(`boss_${enemy.bossId}`, 1);
      }
      if (enemy.isMeteor) {
        window.achievementsManager.recordMetric('asteroids_mined', 1);
      }
      if (enemy.type === 'emp_nullifier') {
        window.achievementsManager.recordMetric('emp_neutralized', 1);
      }
      if (enemy.type === 'matrix_weaver') {
        window.achievementsManager.recordMetric('matrix_tethers_broken', 1);
      }
      if (enemy.type === 'chitin_brood') {
        window.achievementsManager.recordMetric('leeches_purged', 1);
      }
      if (enemy.type === 'graviton_weaver') {
        window.achievementsManager.recordMetric('gravitons_escaped', 1);
      }
      if (enemy.type === 'solar_ram') {
        window.achievementsManager.recordMetric('solar_rams_broken', 1);
      }
      if (enemy.type === 'cryo_strider') {
        window.achievementsManager.recordMetric('cryo_striders_broken', 1);
      }
      window.achievementsManager.recordMetric('max_combo', this.combo, true);
      window.achievementsManager.recordMetric('high_score', this.score, true);
    }

    // Galaxy Sector Mission Directives Dispatcher
    if (this.missionManager) {
      this.missionManager.recordProgress('kills', 1);
      if (enemy.isBoss) {
        this.missionManager.recordProgress(`boss_${enemy.bossId}`, 1);
        this.missionManager.recordProgress('boss', 1);
      }
      if (enemy.isMeteor) {
        this.missionManager.recordProgress('meteors', 1);
      }
      this.missionManager.recordProgress('max_combo', this.combo, true);
    }

    if (enemy.isMeteor) {
      this.dropXP(enemy.x, enemy.y, Math.round(enemy.xpVal * 2.2));
      this.renderer.particles.spawnBurst(enemy.x, enemy.y, 28, '#ff7700', 340, 0.6, 5);
      if (window.soundEngine) window.soundEngine.playExplosion(false);
    }

    if (enemy.type === 'bomb_drone') {
      this.explodeBombDrone(enemy);
    }

    this.dropXP(enemy.x, enemy.y, enemy.xpVal);

    // Elite Champion Defeat Rewards
    if (enemy.isChampion) {
      this.renderer.particles.spawnBurst(enemy.x, enemy.y, 36, enemy.championColor || '#ffe600', 380, 0.65, 4);
      this.renderer.camera.addTrauma(0.22);
      if (enemy.championModifier === 'bounty') {
        if (window.techTreeManager) window.techTreeManager.addCredits(25);
        this.score += 650;
        // Rare magnet drop: only if NO magnet is currently on map
        if (this.countPickupsOnMap('magnet') === 0 && Math.random() < 0.35) {
          this.pickups.push({ x: enemy.x + 15, y: enemy.y, type: 'magnet' });
        }
      } else if (enemy.championModifier === 'juggernaut') {
        // Heal pack: only if fewer than 2 medkits on map
        if (this.countPickupsOnMap('heal') < 2) {
          this.pickups.push({ x: enemy.x + 15, y: enemy.y, type: 'heal' });
        }
      } else if (enemy.championModifier === 'overcharged') {
        this.detonateScreenEMP();
      }
      if (window.soundEngine) window.soundEngine.playExplosion(true);
    }

    // Dynamic, finely tuned drop tables with map-density caps:
    // Prevents "mesivo" (swamping screen with dozens of blue items, medkits and magnets)
    const p = this.player;
    const isLowHp = p && p.hp < p.maxHp * 0.4;
    const isFullHp = p && p.hp >= p.maxHp;

    const roll = Math.random();
    // Medkit: dynamic chance (0.15% if full HP, 0.45% base, 0.85% if low HP). Max 2 on map!
    const healChance = isLowHp ? 0.0085 : (isFullHp ? 0.0015 : 0.0045);
    
    if (roll < healChance) {
      if (this.countPickupsOnMap('heal') < 2) {
        this.pickups.push({ x: enemy.x + 20, y: enemy.y, type: 'heal' });
      }
    } else if (roll < healChance + 0.0035) { // EMP Screen Nuke: 0.35%. Max 1 on map!
      if (this.countPickupsOnMap('bomb') < 1) {
        this.pickups.push({ x: enemy.x + 20, y: enemy.y, type: 'bomb' });
      }
    } else if (roll < healChance + 0.0065) { // Magnet: 0.30%. Max 1 on map!
      if (this.countPickupsOnMap('magnet') < 1) {
        this.pickups.push({ x: enemy.x + 20, y: enemy.y, type: 'magnet' });
      }
    } else if (roll < healChance + 0.0095) { // Chrono Stasis Clock: 0.30%. Max 1 on map!
      if (this.countPickupsOnMap('clock') < 1) {
        this.pickups.push({ x: enemy.x + 20, y: enemy.y, type: 'clock' });
      }
    } else if (roll < healChance + 0.0110) { // Tactical Drone Crate: 0.15% (Rare tactical jackpot!). Max 1 on map!
      if (this.countPickupsOnMap('tactical_drone') < 1) {
        this.pickups.push({ x: enemy.x + 20, y: enemy.y, type: 'tactical_drone' });
      }
    }

    if (enemy.isBoss && enemy.bossId === 'nexus_architect') {
      this.triggerVictory();
    }
  }

  explodeBombDrone(drone) {
    this.shockwaves.push({
      x: drone.x,
      y: drone.y,
      radius: 10,
      maxRadius: 160,
      speed: 400,
      color: '#ffff00',
      damage: 0
    });
    this.renderer.particles.spawnBurst(drone.x, drone.y, 25, '#ffff00', 300, 0.5);

    for (let e of this.enemies) {
      if (Math.hypot(e.x - drone.x, e.y - drone.y) < 160 + e.radius) {
        this.damageEnemy(e, 85, true, 'bomb');
      }
    }
    if (window.soundEngine) window.soundEngine.playExplosion(false);
  }

  damagePlayer(amount) {
    const p = this.player;
    if (window.devSandbox && window.devSandbox.isGodMode) return;
    if (p.invulnerableTimer > 0 || p.isDashing || p.isOverdrive) return;

    // Equipment Phase Dodge Chance
    if (p.equipmentEffects && p.equipmentEffects.dodgeChance && Math.random() < p.equipmentEffects.dodgeChance) {
      this.renderer.particles.spawnBurst(p.x, p.y, 14, '#00e5ff', 240, 0.35);
      return;
    }

    // Equipment Damage Reduction
    if (p.equipmentDamageReduction > 0) {
      amount = Math.max(1, amount * (1 - p.equipmentDamageReduction));
    }

    if (p.shieldCount > 0) {
      p.shieldCount--;
      p.invulnerableTimer = 0.6;
      this.renderer.camera.addTrauma(0.18);
      this.renderer.particles.spawnBurst(p.x, p.y, 20, '#00f3ff', 260, 0.4);
      if (window.soundEngine) window.soundEngine.playTeslaArc();

      if (p.shieldCount === 0 && (!this._lastShieldWarningTime || (Date.now() - this._lastShieldWarningTime > 8000))) {
        this._lastShieldWarningTime = Date.now();
        const assistant = window.ariaAssistant || window.botAssistant;
        if (assistant && typeof assistant.say === 'function') {
          const isRu = (window.i18n && window.i18n.getCurrentLanguage && window.i18n.getCurrentLanguage() === 'ru') ||
                       (localStorage.getItem('galaxy_selected_language') === 'ru');
          assistant.say(
            isRu ? 'Внимание! Энергощит истощён! Корпус под угрозой!' : 'Warning! Kinetic shield depleted! Hull integrity endangered!',
            isRu ? 'ЩИТ ИСТОЩЁН' : 'SHIELD DEPLETED',
            3000,
            'assets/audio/aria_shield_depleted.wav'
          );
        }
      }
      return;
    }

    p.hp -= amount;
    p.flashTimer = 0.12;
    p.invulnerableTimer = 0.5;

    // Equipment Thorns & Damage-to-Diamonds
    if (p.equipmentEffects && p.equipmentEffects.acidThorns) {
      this.shockwaves.push({
        x: p.x, y: p.y, radius: 10, maxRadius: 180, speed: 450, color: '#39ff14', damage: p.equipmentEffects.acidThorns, isEnemy: false
      });
      this.renderer.particles.spawnBurst(p.x, p.y, 20, '#39ff14', 280, 0.4);
    }
    if (p.equipmentEffects && p.equipmentEffects.damageToDiamonds && window.techTreeManager) {
      const earnedDiamonds = Math.max(1, Math.round(amount * p.equipmentEffects.damageToDiamonds));
      window.techTreeManager.addCredits(earnedDiamonds);
    }

    // Emergency EMP Jammer Booster Check
    if (p.hasEmpBooster && !p.empBoosterUsed && p.hp > 0 && p.hp <= p.maxHp * 0.3) {
      p.empBoosterUsed = true;
      p.invulnerableTimer = 1.4;
      this.enemyBullets = [];
      this.shockwaves.push({
        x: p.x,
        y: p.y,
        radius: 10,
        maxRadius: 550,
        speed: 600,
        color: '#00f3ff',
        damage: 150,
        isEnemy: false
      });
      this.renderer.particles.spawnBurst(p.x, p.y, 45, '#00f3ff', 420, 0.6);
      if (window.soundEngine && window.soundEngine.playExplosion) {
        window.soundEngine.playExplosion(true);
      }
    }

    this.renderer.camera.addTrauma(0.35);
    this.renderer.triggerHitStop(0.05);
    this.renderer.particles.spawnBurst(p.x, p.y, 16, '#ff0055', 280, 0.4);

    // Reset flawless evasion streak on damage
    this.damageFreeTimer = 0;
    this.damageFreeMilestones = { 20: false, 40: false, 60: false, 90: false, 120: false };

    // Haptic vibration on player hit
    if (window.controlsManager) {
      window.controlsManager.triggerHapticRumble(180, 0.5, 0.8);
    } else if (navigator.vibrate) {
      try { navigator.vibrate([40, 30, 40]); } catch (e) {}
    }

    if (window.soundEngine) window.soundEngine.playHurt();

    if (p.hp <= 0 && !p.isDead) {
      p.hp = 0;
      this.triggerPlayerDeathSequence();
      return;
    }
  }

  activateTimeFreeze(duration = 5.0) {
    const wasAlreadyActive = this.timeFreezeTimer > 0;

    // If ALREADY active: simply extend duration without repeating voice/announcer!
    if (wasAlreadyActive) {
      this.timeFreezeTimer = Math.min(8.5, this.timeFreezeTimer + 3.0);
      if (this.floatingTexts && this.player) {
        this.floatingTexts.push({
          x: this.player.x,
          y: this.player.y - 45,
          text: '+3s CHRONO EXTEND',
          color: '#00ffaa',
          size: 19,
          alpha: 1.0,
          life: 1.1
        });
      }
      if (window.soundEngine && typeof window.soundEngine.playTeslaArc === 'function') {
        window.soundEngine.playTeslaArc();
      }
      return;
    }

    // Fresh activation from inactive state:
    this.timeFreezeTimer = duration;
    if (this.renderer && this.renderer.camera) {
      this.renderer.camera.addTrauma(0.22);
    }
    // High-energy temporal shockwave
    this.shockwaves.push({
      x: this.player.x,
      y: this.player.y,
      radius: 10,
      maxRadius: 1600,
      speed: 1300,
      color: '#00ffff',
      damage: 0
    });
    this.renderer.particles.spawnBurst(this.player.x, this.player.y, 40, '#00ffff', 400, 0.65);

    const assistant = window.ariaAssistant || window.botAssistant;
    if (assistant && typeof assistant.say === 'function') {
      const isRu = (window.i18n && window.i18n.getCurrentLanguage && window.i18n.getCurrentLanguage() === 'ru') ||
                   (localStorage.getItem('galaxy_selected_language') === 'ru');
      const text = isRu ? 'Хроно-сдвиг активен! Время заморожено!' : 'Temporal warp engaged! Space-time frozen!';
      const file = isRu ? 'assets/audio/aria_chrono_freeze_ru.wav' : 'assets/audio/aria_chrono_freeze_en.wav';
      assistant.say(text, isRu ? 'ХРОНО-ЗАМОРОЗКА' : 'CHRONO FREEZE', 3500, file);
    }
    if (window.soundEngine && typeof window.soundEngine.playTeslaArc === 'function') {
      window.soundEngine.playTeslaArc();
    }
  }

  dropXP(x, y, val) {
    if (!val || val <= 0) return null;

    // 1. Proximity Merging (within 64px radius): merge with existing nearby crystal
    for (let i = 0; i < this.pickups.length; i++) {
      const it = this.pickups[i];
      if (it.type === 'xp' && !it.isMagnetized) {
        const dx = it.x - x;
        const dy = it.y - y;
        if (dx * dx + dy * dy < 64 * 64) {
          it.val += val;
          it.x = (it.x * 2 + x) / 3;
          it.y = (it.y * 2 + y) / 3;
          return it;
        }
      }
    }

    // 2. Bound total pickups count so arena never gets flooded with blue dots (max 38 items)
    if (this.pickups.length >= 38) {
      this.consolidatePickups(14);
    }

    const item = { x, y, val, type: 'xp' };
    this.pickups.push(item);
    return item;
  }

  consolidatePickups(mergeCount = 16) {
    if (this.pickups.length <= 25) return;
    const px = this.player ? this.player.x : 0;
    const py = this.player ? this.player.y : 0;

    let candidates = [];
    for (let i = 0; i < this.pickups.length; i++) {
      const it = this.pickups[i];
      if (it.type === 'xp' && !it.isMagnetized) {
        const dx = it.x - px;
        const dy = it.y - py;
        candidates.push({ idx: i, item: it, distSq: dx * dx + dy * dy });
      }
    }

    if (candidates.length < 4) return;

    // Sort by distance descending (furthest away from player merged first)
    candidates.sort((a, b) => b.distSq - a.distSq);

    const toMerge = candidates.slice(0, Math.min(candidates.length - 1, mergeCount));
    let totalVal = 0;
    let sumX = 0;
    let sumY = 0;

    // Remove in descending index order
    const removeIndices = toMerge.map(c => c.idx).sort((a, b) => b - a);
    for (let idx of removeIndices) {
      const item = this.pickups[idx];
      totalVal += item.val || 10;
      sumX += item.x;
      sumY += item.y;
      this.pickups.splice(idx, 1);
    }

    if (removeIndices.length > 0) {
      const count = removeIndices.length;
      this.pickups.push({
        x: sumX / count,
        y: sumY / count,
        val: totalVal,
        type: 'xp'
      });
    }
  }

  updatePickups(dt) {
    const p = this.player;
    const px = p.x;
    const py = p.y;
    const pr = p.pickupRadius;
    const prSq = pr * pr;
    const collectR = Math.max(p.radius + 18, 38);
    const collectRSq = collectR * collectR;

    // High-performance Pickup Consolidation & Density Capping:
    // Keep total items bounded to prevent cluttered map and ensure clear, crisp visibility
    if (this.pickups.length > 38) {
      this.consolidatePickups(14);
    }

    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const item = this.pickups[i];
      const dx = px - item.x;
      if (dx > pr || dx < -pr) continue;
      const dy = py - item.y;
      if (dy > pr || dy < -pr) continue;

      const distSq = dx * dx + dy * dy;
      if (distSq < prSq) {
        item.isMagnetized = true;
        const dist = Math.sqrt(distSq);
        const pullSpeed = (1 - dist / pr) * 580 + 200;
        item.x += (dx / dist) * pullSpeed * dt;
        item.y += (dy / dist) * pullSpeed * dt;

        if (distSq < collectRSq) {
          if (item.type === 'xp') {
            this.gainXP(item.val);
            if (window.soundEngine) window.soundEngine.playGemPickup();
          } else if (item.type === 'heal') {
            p.hp = Math.min(p.maxHp, p.hp + p.maxHp * 0.35);
            this.renderer.particles.spawnBurst(p.x, p.y, 16, '#00ff66', 220, 0.4);
            if (window.soundEngine) window.soundEngine.playLevelUp();
          } else if (item.type === 'bomb') {
            this.detonateScreenEMP();
          } else if (item.type === 'magnet') {
            this.activateMagnetVacuum();
          } else if (item.type === 'clock') {
            this.activateTimeFreeze(5.0);
          } else if (item.type === 'tactical_drone') {
            this.activateTacticalDrone(15.0);
          } else if (item.type === 'equipment') {
            if (window.equipmentManager) {
              window.equipmentManager.addToInventory(item.itemId);
              window.equipmentManager.showLootNotification(item.itemId);
            }
            const cfg = window.EQUIPMENT_DATABASE ? window.EQUIPMENT_DATABASE[item.itemId] : null;
            const rCfg = (cfg && window.EQUIPMENT_RARITIES) ? window.EQUIPMENT_RARITIES[cfg.rarity] : null;
            const col = rCfg ? rCfg.color : '#ffaa00';
            this.renderer.particles.spawnBurst(p.x, p.y, 32, col, 350, 0.7);
            if (window.soundEngine && window.soundEngine.playLevelUp) {
              window.soundEngine.playLevelUp();
            }
          }

          this.pickups.splice(i, 1);
        }
      }
    }
  }

  gainXP(amount) {
    const p = this.player;
    if (!p || p.isDead || this.state === 'dying' || this.state === 'gameover' || this.state === 'victory') return;
    p.xp += amount;
    if (this.missionManager) {
      this.missionManager.recordProgress('crystals', 1);
    }
    if (window.achievementsManager) {
      window.achievementsManager.recordMetric('crystals_collected', 1);
    }
    // Balanced Plasma Credits generation: 1 credit per 6 crystals collected (scaled by crystalMultiplier)
    // Prevents flooding wallet with thousands of credits simply from walking over XP
    p.crystalCreditCounter = (p.crystalCreditCounter || 0) + 1;
    if (p.crystalCreditCounter % 6 === 0) {
      const bonusMult = this.crystalMultiplier || 1;
      if (window.techTreeManager) {
        window.techTreeManager.addCredits(Math.round(1 * bonusMult));
      }
    }
    // Finely tuned polynomial XP trajectory: ensures rewarding pacing matching sector boss encounters!
    if (p.xp >= p.xpNeeded) {
      p.xp -= p.xpNeeded;
      p.level++;
      p.xpNeeded = Math.round(65 + Math.pow(p.level, 1.82) * 45 + p.level * 20);
      this.triggerLevelUp();
    }
  }

  // ==========================================
  // INTERACTIVE SPACE WORLD ANOMALIES & SALVAGE
  // ==========================================

  initWorldObjects() {
    this.worldObjects = [];
    const count = 7;
    for (let i = 0; i < count; i++) {
      this.spawnSingleWorldObject(true);
    }
  }

  spawnSingleWorldObject(initial = false) {
    const p = this.player;
    if (!p) return;
    const ang = Math.random() * Math.PI * 2;
    const dist = initial ? (450 + Math.random() * 850) : (750 + Math.random() * 600);
    const x = Math.max(250, Math.min(this.arenaSize - 250, p.x + Math.cos(ang) * dist));
    const y = Math.max(250, Math.min(this.arenaSize - 250, p.y + Math.sin(ang) * dist));

    const roll = Math.random();
    let type = 'quantum_pod';
    if (roll < 0.45) type = 'quantum_pod';
    else if (roll < 0.75) type = 'singularity_core';
    else type = 'tachyon_rift';

    if (type === 'quantum_pod') {
      this.worldObjects.push({
        type: 'quantum_pod',
        x, y,
        radius: 22,
        hp: 45,
        maxHp: 45,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 1.2,
        flashTimer: 0
      });
    } else if (type === 'singularity_core') {
      this.worldObjects.push({
        type: 'singularity_core',
        x, y,
        radius: 24,
        hp: 25,
        maxHp: 25,
        rot: Math.random() * Math.PI * 2,
        isTriggered: false,
        triggerTimer: 0,
        vortexTimer: 0,
        flashTimer: 0
      });
    } else if (type === 'tachyon_rift') {
      this.worldObjects.push({
        type: 'tachyon_rift',
        x, y,
        radius: 34,
        rechargeTimer: 0,
        cooldown: 20,
        pulsePhase: Math.random() * Math.PI * 2
      });
    }
  }

  damageWorldObject(obj, damage, weaponId) {
    obj.hp -= damage;
    obj.flashTimer = 0.1;
    if (obj.hp <= 0) {
      if (obj.type === 'quantum_pod') {
        this.destroyQuantumPod(obj);
      } else if (obj.type === 'singularity_core' && !obj.isTriggered) {
        obj.isTriggered = true;
        obj.triggerTimer = 0.9;
        if (window.soundEngine && window.soundEngine.playBossAlarm) {
          window.soundEngine.playBossAlarm();
        }
      }
    }
  }

  destroyQuantumPod(pod) {
    pod.isDestroyed = true;
    this.renderer.camera.addTrauma(0.22);
    this.renderer.particles.spawnBurst(pod.x, pod.y, 35, '#00f3ff', 350, 0.65, 4);
    if (window.soundEngine) window.soundEngine.playExplosion(false);

    this.dropXP(pod.x, pod.y, 85);

    // Balanced bonus drop: 40% chance of powerup, respecting map density limits
    if (Math.random() < 0.40) {
      const puRoll = Math.random();
      if (puRoll < 0.18 && this.countPickupsOnMap('tactical_drone') < 1) {
        this.pickups.push({ x: pod.x + 22, y: pod.y, type: 'tactical_drone' });
      } else if (puRoll < 0.42 && this.countPickupsOnMap('clock') < 1) {
        this.pickups.push({ x: pod.x + 22, y: pod.y, type: 'clock' });
      } else if (puRoll < 0.68 && this.countPickupsOnMap('bomb') < 1) {
        this.pickups.push({ x: pod.x + 22, y: pod.y, type: 'bomb' });
      } else if (puRoll < 0.85 && this.countPickupsOnMap('magnet') < 1) {
        this.pickups.push({ x: pod.x + 22, y: pod.y, type: 'magnet' });
      } else if (this.countPickupsOnMap('heal') < 2) {
        this.pickups.push({ x: pod.x + 22, y: pod.y, type: 'heal' });
      }
    }

    if (window.techTreeManager) {
      window.techTreeManager.addCredits(20);
    }
    this.score += 350;
  }

  updateWorldObjects(dt) {
    const p = this.player;
    if (!p) return;

    // Controlled spawn rate: maximum 3 active world objects on map
    if (this.worldObjects.length < 3 && Math.random() < dt * 0.15) {
      this.spawnSingleWorldObject(false);
    }

    for (let i = this.worldObjects.length - 1; i >= 0; i--) {
      const obj = this.worldObjects[i];
      if (obj.flashTimer > 0) obj.flashTimer -= dt;

      if (obj.type === 'quantum_pod') {
        obj.rot += obj.rotSpeed * dt;
        if (obj.isDestroyed) {
          this.worldObjects.splice(i, 1);
          continue;
        }
      } else if (obj.type === 'singularity_core') {
        obj.rot += 1.5 * dt;
        if (obj.isTriggered) {
          if (obj.triggerTimer > 0) {
            obj.triggerTimer -= dt;
            if (Math.random() < 0.4) {
              this.renderer.particles.spawn(
                obj.x + (Math.random() - 0.5) * 30,
                obj.y + (Math.random() - 0.5) * 30,
                (Math.random() - 0.5) * 40,
                (Math.random() - 0.5) * 40,
                4, '#ff0055', 0.2
              );
            }
            if (obj.triggerTimer <= 0) {
              obj.vortexTimer = 3.6;
              this.renderer.camera.addTrauma(0.35);
              if (window.soundEngine && window.soundEngine.playExplosion) {
                window.soundEngine.playExplosion(true);
              }
            }
          } else if (obj.vortexTimer > 0) {
            obj.vortexTimer -= dt;
            const pullRadius = 460;
            const pullForce = 380;

            for (let e of this.enemies) {
              const dx = obj.x - e.x;
              const dy = obj.y - e.y;
              const d = Math.hypot(dx, dy);
              if (d < pullRadius && d > 15) {
                const f = (1 - d / pullRadius) * pullForce * dt;
                e.x += (dx / d) * f;
                e.y += (dy / d) * f;
                if (Math.random() < dt * 6) {
                  this.damageEnemy(e, 25, false, 'singularity_pull');
                }
              }
            }

            const sa = Math.random() * Math.PI * 2;
            const sr = 60 + Math.random() * 260;
            this.renderer.particles.spawn(
              obj.x + Math.cos(sa) * sr,
              obj.y + Math.sin(sa) * sr,
              -Math.sin(sa) * 260 - Math.cos(sa) * 120,
              Math.cos(sa) * 260 - Math.sin(sa) * 120,
              5, '#a020f0', 0.35
            );

            if (obj.vortexTimer <= 0) {
              this.shockwaves.push({
                x: obj.x, y: obj.y,
                radius: 15, maxRadius: 420,
                speed: 650, color: '#b700ff',
                damage: 280, isEnemy: false
              });
              this.renderer.particles.spawnBurst(obj.x, obj.y, 45, '#bd00ff', 420, 0.7);
              for (let e of this.enemies) {
                if (Math.hypot(e.x - obj.x, e.y - obj.y) < 420 + e.radius) {
                  this.damageEnemy(e, 280, true, 'singularity_implosion');
                }
              }
              this.worldObjects.splice(i, 1);
              continue;
            }
          }
        }
      } else if (obj.type === 'tachyon_rift') {
        if (obj.rechargeTimer > 0) obj.rechargeTimer -= dt;
        obj.pulsePhase += dt * 2.5;

        const pdx = p.x - obj.x;
        const pdy = p.y - obj.y;
        if (Math.hypot(pdx, pdy) < obj.radius + p.radius) {
          if (obj.rechargeTimer <= 0) {
            obj.rechargeTimer = obj.cooldown;
            p.tachyonSpeedTimer = 4.8;
            p.invulnerableTimer = 1.2;
            this.renderer.camera.addTrauma(0.2);
            this.renderer.particles.spawnBurst(obj.x, obj.y, 35, '#00ffff', 360, 0.5);
            if (window.soundEngine && window.soundEngine.playLevelUp) {
              window.soundEngine.playLevelUp();
            }
            if (navigator.vibrate) try { navigator.vibrate([30, 40, 50]); } catch (_) {}
          }
        }
      }
    }
  }

  renderWorldObjects(ctx) {
    if (!this.worldObjects || this.worldObjects.length === 0) return;

    for (let obj of this.worldObjects) {
      if (!this.isInsideViewport(obj.x, obj.y, obj.radius + 80)) continue;

      ctx.save();
      ctx.translate(obj.x, obj.y);

      if (obj.type === 'quantum_pod') {
        ctx.rotate(obj.rot);
        const isFlash = obj.flashTimer > 0;
        ctx.strokeStyle = isFlash ? '#ffffff' : '#00f3ff';
        if (this.renderer && this.renderer.allowShadowBlur) {
          ctx.shadowColor = '#00f3ff';
          ctx.shadowBlur = isFlash ? 20 : 10;
        }
        ctx.lineWidth = 2.2;
        ctx.fillStyle = 'rgba(6, 22, 38, 0.88)';

        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (k * Math.PI) / 3;
          const hx = Math.cos(a) * obj.radius;
          const hy = Math.sin(a) * obj.radius;
          if (k === 0) ctx.moveTo(hx, hy);
          else ctx.lineTo(hx, hy);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#ffe600';
        ctx.beginPath();
        ctx.arc(0, 0, 6, 0, Math.PI * 2);
        ctx.fill();

        if (obj.hp < obj.maxHp) {
          ctx.restore();
          ctx.save();
          const bw = 32;
          const bh = 4;
          const pct = Math.max(0, obj.hp / obj.maxHp);
          ctx.fillStyle = 'rgba(0,0,0,0.6)';
          ctx.fillRect(obj.x - bw/2, obj.y - obj.radius - 10, bw, bh);
          ctx.fillStyle = '#00f3ff';
          ctx.fillRect(obj.x - bw/2, obj.y - obj.radius - 10, bw * pct, bh);
          ctx.restore();
          continue;
        }

      } else if (obj.type === 'singularity_core') {
        const isArming = obj.isTriggered && obj.triggerTimer > 0;
        const isActive = obj.isTriggered && obj.vortexTimer > 0;
        const coreCol = isArming ? '#ff0044' : (isActive ? '#bd00ff' : '#9900ff');

        ctx.strokeStyle = coreCol;
        if (this.renderer && this.renderer.allowShadowBlur) {
          ctx.shadowColor = coreCol;
          ctx.shadowBlur = 18;
        }
        ctx.lineWidth = 2.5;

        ctx.rotate(obj.rot);
        ctx.beginPath();
        ctx.ellipse(0, 0, obj.radius * 1.3, obj.radius * 0.6, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.rotate(Math.PI / 2);
        ctx.beginPath();
        ctx.ellipse(0, 0, obj.radius * 1.3, obj.radius * 0.6, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#0a0014';
        ctx.beginPath();
        ctx.arc(0, 0, obj.radius * 0.55, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.font = '700 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(isArming ? '⚠️' : '🌀', 0, 0);

      } else if (obj.type === 'tachyon_rift') {
        const isReady = obj.rechargeTimer <= 0;
        const riftCol = isReady ? '#00ffff' : 'rgba(0, 255, 255, 0.35)';
        ctx.strokeStyle = riftCol;
        if (this.renderer && this.renderer.allowShadowBlur) {
          ctx.shadowColor = riftCol;
          ctx.shadowBlur = isReady ? 22 : 6;
        }
        ctx.lineWidth = 3.0;

        const pulse = 1.0 + Math.sin(obj.pulsePhase) * 0.12;
        ctx.beginPath();
        ctx.arc(0, 0, obj.radius * pulse, 0, Math.PI * 2);
        ctx.stroke();

        // Radial recharge progress arc when on cooldown
        if (!isReady && obj.cooldown > 0) {
          const progress = Math.max(0, Math.min(1, 1 - (obj.rechargeTimer / obj.cooldown)));
          ctx.strokeStyle = '#00f3ff';
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.arc(0, 0, obj.radius * 0.76, -Math.PI / 2, -Math.PI / 2 + progress * Math.PI * 2);
          ctx.stroke();
        }

        for (let k = 0; k < 4; k++) {
          const a = obj.pulsePhase * 0.6 + (k * Math.PI / 2);
          const px = Math.cos(a) * (obj.radius * 0.65);
          const py = Math.sin(a) * (obj.radius * 0.65);
          ctx.fillStyle = isReady ? '#ffffff' : '#006688';
          ctx.beginPath();
          ctx.arc(px, py, 3.5, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.font = '700 14px "Orbitron", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = isReady ? '#00ffff' : 'rgba(0, 255, 255, 0.45)';
        ctx.fillText(isReady ? '⚡' : '⏩', 0, 0);
      }

      ctx.restore();
    }
  }

  detonateScreenEMP() {
    this.renderer.camera.addTrauma(0.5);
    this.renderer.triggerHitStop(0.08);

    this.shockwaves.push({
      x: this.player.x,
      y: this.player.y,
      radius: 10,
      maxRadius: 1500,
      speed: 1200,
      color: '#00f3ff',
      damage: 0
    });

    for (let e of this.enemies) {
      if (!e.isBoss) {
        this.damageEnemy(e, 500, true, 'emp');
      } else {
        this.damageEnemy(e, 250, false, 'emp');
      }
    }

    if (window.soundEngine) window.soundEngine.playExplosion(true);
  }

  activateMagnetVacuum() {
    for (let item of this.pickups) {
      if (item.type === 'xp') {
        item.x = this.player.x + (Math.random() - 0.5) * 60;
        item.y = this.player.y + (Math.random() - 0.5) * 60;
      }
    }
    if (window.soundEngine) window.soundEngine.playTeslaArc();
  }

  // ==========================================
  // LEVEL UP SYSTEM & UPGRADE CARDS
  // ==========================================

  triggerLevelUp() {
    if (!this.player || this.player.isDead || this.state === 'dying' || this.state === 'gameover' || this.state === 'victory') return;
    const choices = this.generateUpgradeChoices();

    // Emergency safety guard: if choices are empty, immediately award surplus bonus and resume without getting stuck!
    if (!choices || choices.length === 0) {
      this.player.hp = Math.min(this.player.maxHp, this.player.hp + this.player.maxHp * 0.35);
      if (window.techTreeManager) window.techTreeManager.addCredits(1500);
      const modal = document.getElementById('levelUpModal');
      if (modal) modal.classList.add('hidden');
      this.state = 'playing';
      this.showTouchControls();
      this.lastTime = performance.now();
      return;
    }

    if (window.soundEngine) window.soundEngine.playLevelUp();

    this.state = 'levelup';
    this.needsStaticRender = true;
    this.hideTouchControls();
    const modal = document.getElementById('levelUpModal');
    modal.classList.remove('hidden');

    const cardsContainer = document.getElementById('upgradeCards');
    cardsContainer.innerHTML = '';

    choices.forEach((choice, index) => {
      const card = document.createElement('div');
      card.className = `upgrade-card ${choice.tier || 'epic'}`;
      card.innerHTML = `
        <div class="card-glow"></div>
        <div class="card-header">
          <span class="card-icon">${choice.icon}</span>
          <span class="card-tier">${(choice.tier || 'SURPLUS').toUpperCase()}</span>
        </div>
        <div class="card-title">${choice.name}</div>
        <div class="card-level">${choice.isEvolution ? 'EVOLUTION AVAILABLE' : (choice.isNew ? 'NEW ITEM' : (choice.level ? (typeof choice.level === 'number' ? `LEVEL ${choice.level}` : choice.level) : 'SURPLUS MATRIX'))}</div>
        <div class="card-desc">${choice.desc}</div>
        <button class="select-btn">SELECT UPGRADE</button>
      `;

      card.addEventListener('mouseenter', () => {
        if (window.soundEngine) window.soundEngine.playUIHover();
      });

      card.addEventListener('click', () => {
        if (window.soundEngine) window.soundEngine.playUIClick();
        modal.classList.add('hidden');
        if (!this.player || this.player.isDead || this.state === 'dying' || this.state === 'gameover' || this.state === 'victory') return;
        this.applyUpgrade(choice);
        this.state = 'playing';
        this.showTouchControls();
        this.lastTime = performance.now();
      });

      cardsContainer.appendChild(card);
    });
  }

  generateUpgradeChoices() {
    const choices = [];
    const isRu = (typeof i18n !== 'undefined' && i18n.currentLocale === 'ru');

    // 1. Check available Evolutions first
    this.equippedWeapons.forEach((w) => {
      if (!w.isEvolved && w.level >= 5) {
        const reqPassive = w.config.requiredPassive;
        const hasPassive = this.equippedPassives.some((p) => p.id === reqPassive);
        if (hasPassive) {
          choices.push({
            type: 'evolution',
            weaponId: w.id,
            name: (isRu && w.config.evoNameRu) ? w.config.evoNameRu : w.config.evoName,
            icon: w.config.icon,
            tier: 'legendary',
            desc: (isRu && w.config.evolution.descRu) ? w.config.evolution.descRu : w.config.evolution.desc,
            isEvolution: true
          });
        }
      }
    });

    // 2. Weapon Upgrades
    this.equippedWeapons.forEach((w) => {
      if (w.level < 5 && !w.isEvolved) {
        const nextStats = w.config.levels[w.level];
        choices.push({
          type: 'weapon_upgrade',
          weaponId: w.id,
          name: (isRu && w.config.nameRu) ? w.config.nameRu : w.config.name,
          icon: w.config.icon,
          tier: 'rare',
          level: w.level + 1,
          desc: (isRu && nextStats.descRu) ? nextStats.descRu : nextStats.desc,
          isNew: false
        });
      }
    });

    // 3. Passive Upgrades
    this.equippedPassives.forEach((p) => {
      if (p.level < 5) {
        const nextStats = p.config.levels[p.level];
        choices.push({
          type: 'passive_upgrade',
          passiveId: p.id,
          name: (isRu && p.config.nameRu) ? p.config.nameRu : p.config.name,
          icon: p.config.icon,
          tier: 'rare',
          level: p.level + 1,
          desc: (isRu && nextStats.textRu) ? nextStats.textRu : nextStats.text,
          isNew: false
        });
      }
    });

    // 4. New Weapons (if slot available < 4)
    if (this.equippedWeapons.length < 4) {
      Object.keys(WEAPONS_CONFIG).forEach((wKey) => {
        if (!this.equippedWeapons.some((ew) => ew.id === wKey)) {
          const cfg = WEAPONS_CONFIG[wKey];
          choices.push({
            type: 'weapon_new',
            weaponId: wKey,
            name: (isRu && cfg.nameRu) ? cfg.nameRu : cfg.name,
            icon: cfg.icon,
            tier: 'epic',
            level: 1,
            desc: (isRu && cfg.levels[0].descRu) ? cfg.levels[0].descRu : cfg.levels[0].desc,
            isNew: true
          });
        }
      });
    }

    // 5. New Passives (if slot available < 4)
    if (this.equippedPassives.length < 4) {
      Object.keys(PASSIVES_CONFIG).forEach((pKey) => {
        if (!this.equippedPassives.some((ep) => ep.id === pKey)) {
          const cfg = PASSIVES_CONFIG[pKey];
          choices.push({
            type: 'passive_new',
            passiveId: pKey,
            name: (isRu && cfg.nameRu) ? cfg.nameRu : cfg.name,
            icon: cfg.icon,
            tier: 'common',
            level: 1,
            desc: (isRu && cfg.levels[0].textRu) ? cfg.levels[0].textRu : cfg.levels[0].text,
            isNew: true
          });
        }
      });
    }

    // Tactical Combat Wingman Drone card:
    // Requires level >= 5, and rolls as a Rare/Epic tactical tech (30% chance when eligible)
    const droneLvl = (this.tacticalDrone && this.tacticalDrone.level) ? this.tacticalDrone.level : 0;
    if (droneLvl < 5 && this.player.level >= 5 && Math.random() < 0.32) {
      choices.push({
        type: 'tactical_drone_upgrade',
        name: isRu ? 'ТАКТИЧЕСКИЙ ДРОН-СНАЙПЕР' : 'TACTICAL SNIPER DRONE',
        icon: '🎯',
        tier: 'epic',
        level: droneLvl + 1,
        desc: isRu ? ('Редкая поддержка: вызов дрона-снайпера с лазерным наведением. +' + (droneLvl ? 60 : 160) + ' урона.') : ('Rare tactical air-support: sniper wingman with laser targeting. +' + (droneLvl ? 60 : 160) + ' damage.'),
        isNew: droneLvl === 0
      });
    }

    // 6. Late-Game Emergency Surplus Rewards (when all 4 weapons & passives are maxed/evolved)
    // Guarantees choices is NEVER empty in late waves or after beating high-tier bosses!
    if (choices.length === 0) {
      choices.push(
        {
          type: 'surplus_heal',
          name: isRu ? 'НАНО-РЕМОНТ КОРПУСА' : 'NANITE HULL REPAIR',
          icon: '💚',
          tier: 'legendary',
          level: isRu ? 'МАТРИЦА ИЗОБИЛИЯ' : 'SURPLUS MATRIX',
          desc: isRu ? 'Восстанавливает +45% HP и генерирует дополнительный энергощит.' : 'Restores +45% Hull Integrity and generates an extra energy shield.',
          isNew: false
        },
        {
          type: 'surplus_credits',
          name: isRu ? 'ПЛАЗМЕННЫЙ КУШ' : 'PLASMA CREDIT BOUNTY',
          icon: '💎',
          tier: 'epic',
          level: isRu ? 'МАТРИЦА ИЗОБИЛИЯ' : 'SURPLUS MATRIX',
          desc: isRu ? '+2,500 плазма-кредитов сразу на баланс для магазина и ангара.' : '+2,500 Plasma Credits for Cyber Shop and Tech Lab.',
          isNew: false
        },
        {
          type: 'surplus_overdrive',
          name: isRu ? 'ЗАРЯД ПЕРЕГРУЗКИ' : 'OVERDRIVE RECHARGE',
          icon: '🔥',
          tier: 'epic',
          level: isRu ? 'МАТРИЦА ИЗОБИЛИЯ' : 'SURPLUS MATRIX',
          desc: isRu ? 'Мгновенно заполняет шкалу ультимейта на 100% + дает 2.5с неуязвимости.' : 'Instantly charges Overdrive to 100% + grants 2.5s tactical invulnerability.',
          isNew: false
        },
        {
          type: 'surplus_emp',
          name: isRu ? 'ОРБИТАЛЬНЫЙ EMP-УДАР' : 'ORBITAL EMP BLAST',
          icon: '💥',
          tier: 'rare',
          level: isRu ? 'МАТРИЦА ИЗОБИЛИЯ' : 'SURPLUS MATRIX',
          desc: isRu ? 'Вызывает мощный импульс по всей арене, уничтожая врагов и снимая пули.' : 'Screen-wide EMP detonation: vaporizes hostile swarms & clears enemy fire.',
          isNew: false
        }
      );
    }

    choices.sort(() => Math.random() - 0.5);
    return choices.slice(0, 3);
  }

  applyUpgrade(choice) {
    if (choice.type === 'evolution') {
      const w = this.equippedWeapons.find((ew) => ew.id === choice.weaponId);
      if (w) {
        w.isEvolved = true;
        this.renderer.particles.spawnBurst(this.player.x, this.player.y, 40, '#ffe600', 380, 0.6);
        if (window.leaderboardManager) {
          window.leaderboardManager.unlockAchievement('evolution_crafter');
        }
        if (window.achievementsManager) {
          window.achievementsManager.recordMetric('evolutions_crafted', 1);
        }
      }
    } else if (choice.type === 'weapon_upgrade') {
      const w = this.equippedWeapons.find((ew) => ew.id === choice.weaponId);
      if (w) w.level++;
    } else if (choice.type === 'weapon_new') {
      this.equippedWeapons.push({
        id: choice.weaponId,
        level: 1,
        isEvolved: false,
        cooldownTimer: 0,
        config: WEAPONS_CONFIG[choice.weaponId]
      });
      this.damageStats[choice.weaponId] = 0;
    } else if (choice.type === 'passive_upgrade') {
      const p = this.equippedPassives.find((ep) => ep.id === choice.passiveId);
      if (p) {
        p.level++;
        this.recalculatePassiveStats();
      }
    } else if (choice.type === 'passive_new') {
      this.equippedPassives.push({
        id: choice.passiveId,
        level: 1,
        config: PASSIVES_CONFIG[choice.passiveId]
      });
      this.recalculatePassiveStats();
    } else if (choice.type === 'tactical_drone_upgrade') {
      this.activateTacticalDrone(20.0, true);
    } else if (choice.type === 'surplus_heal') {
      this.player.hp = Math.min(this.player.maxHp, this.player.hp + this.player.maxHp * 0.45);
      if (this.player.shieldCount !== undefined) {
        this.player.shieldCount = Math.min((this.player.maxShield || 2), (this.player.shieldCount || 0) + 1);
      }
      this.renderer.particles.spawnBurst(this.player.x, this.player.y, 28, '#00ff66', 280, 0.5);
      if (window.soundEngine) window.soundEngine.playLevelUp();
    } else if (choice.type === 'surplus_credits') {
      if (window.techTreeManager) window.techTreeManager.addCredits(150);
      this.score += 500;
      this.renderer.particles.spawnBurst(this.player.x, this.player.y, 28, '#00f3ff', 280, 0.5);
      if (window.soundEngine) window.soundEngine.playGemPickup();
    } else if (choice.type === 'surplus_overdrive') {
      this.player.overdrive = this.player.maxOverdrive;
      this.player.invulnerableTimer = 2.5;
      this.renderer.particles.spawnBurst(this.player.x, this.player.y, 30, '#ffe600', 320, 0.5);
      if (window.soundEngine) window.soundEngine.playOverdrive();
    } else if (choice.type === 'surplus_emp') {
      this.detonateScreenEMP();
    }

    this.renderInventoryHUD();
  }

  recalculatePassiveStats() {
    const p = this.player;
    const baseStats = p.shipConfig.stats;

    p.speed = baseStats.speed;
    p.damageMult = baseStats.damageMult;
    p.cooldownMult = baseStats.cooldownMult;
    p.pickupRadius = baseStats.pickupRadius;
    p.maxHp = baseStats.maxHp;
    p.hpRegen = baseStats.hpRegen;
    p.critChance = baseStats.critChance;
    p.critMult = baseStats.critMult;
    p.maxShield = 0;

    // Preserve permanent Pilot Tech Tree RPG enhancements
    if (window.techTreeManager) {
      window.techTreeManager.applyToPlayer(p);
    }
    // Preserve individual Ship Progression Upgrades
    if (window.shipProgressionManager) {
      window.shipProgressionManager.applyToPlayer(p, this.selectedShipId);
    }

    this.equippedPassives.forEach((ep) => {
      const stats = ep.config.levels[ep.level - 1];
      if (ep.id === 'overclock') {
        p.cooldownMult += stats.val;
      } else if (ep.id === 'quantum_core') {
        p.damageMult += stats.val;
      } else if (ep.id === 'titanium_hull') {
        p.maxHp += stats.maxHp;
        p.hpRegen += stats.regen;
      } else if (ep.id === 'magnetron') {
        p.pickupRadius += stats.radius;
      } else if (ep.id === 'hyper_thrusters') {
        p.speed += baseStats.speed * stats.speed;
        p.maxDashCharges = baseStats.dashCharges + stats.extraDash;
      } else if (ep.id === 'crit_matrix') {
        p.critChance += stats.chance;
        p.critMult = stats.mult;
      } else if (ep.id === 'nova_aegis') {
        p.maxShield = stats.maxShield;
        p.shieldRechargeMax = stats.recharge;
      }
    });

    p.hp = Math.min(p.hp, p.maxHp);
  }

  // ==========================================
  // GAME OVER & VICTORY
  // ==========================================

  triggerPlayerDeathSequence() {
    const p = this.player;
    if (!p || p.isDead || this.state === 'dying' || this.state === 'gameover') return;
    p.isDead = true;
    p.vx = 0;
    p.vy = 0;
    this.state = 'dying';
    this.hasActiveRun = false;
    this.hideTouchControls();
    const pm = document.getElementById('pauseMenu');
    if (pm) pm.classList.add('hidden');
    const lm = document.getElementById('levelUpModal');
    if (lm) lm.classList.add('hidden');
    if (typeof window.updateBridgeResumeButton === 'function') window.updateBridgeResumeButton();

    // 1. Play massive multi-layered explosion audio
    if (window.soundEngine) {
      if (window.soundEngine.playPlayerExplosion) {
        window.soundEngine.playPlayerExplosion();
      } else if (window.soundEngine.playExplosion) {
        window.soundEngine.playExplosion(true);
      }
      window.soundEngine.stopMusic();
    }

    // 2. Heavy dramatic camera shake & hitstop
    this.renderer.camera.addTrauma(0.95);
    this.renderer.triggerHitStop(0.14);

    const shipColor = (p.customSkin && p.customSkin.color) || (p.shipConfig && p.shipConfig.color) || '#00f3ff';
    const trailColor = (p.customSkin && p.customSkin.trailColor) || '#ffffff';

    // 3. Expanding white shockwave and colored chassis energy rings
    this.shockwaves.push({
      x: p.x,
      y: p.y,
      radius: 12,
      maxRadius: 400,
      speed: 620,
      color: '#ffffff',
      damage: 0,
      isEnemy: false
    });
    this.shockwaves.push({
      x: p.x,
      y: p.y,
      radius: 6,
      maxRadius: 290,
      speed: 420,
      color: shipColor,
      damage: 0,
      isEnemy: false
    });

    // 4. High-velocity shrapnel, fiery sparks, hull debris bursts
    this.renderer.particles.spawnBurst(p.x, p.y, 65, '#ffffff', 520, 0.95, 6);
    this.renderer.particles.spawnBurst(p.x, p.y, 55, shipColor, 440, 0.85, 5);
    this.renderer.particles.spawnBurst(p.x, p.y, 45, '#ff0055', 360, 0.75, 4);
    this.renderer.particles.spawnBurst(p.x, p.y, 35, '#ffea00', 390, 0.75, 4);

    // 5. Staggered secondary explosions as reactor cooks off
    for (let i = 0; i < 4; i++) {
      setTimeout(() => {
        if (!this.player) return;
        const ox = (Math.random() - 0.5) * 60;
        const oy = (Math.random() - 0.5) * 60;
        this.renderer.particles.spawnBurst(p.x + ox, p.y + oy, 28, i % 2 === 0 ? shipColor : '#ff5500', 320, 0.6, 3);
        this.renderer.camera.addTrauma(0.35);
        if (window.soundEngine && window.soundEngine.playExplosion) {
          window.soundEngine.playExplosion(false);
        }
      }, 160 * (i + 1));
    }

    // 6. Dramatic 1.35s delay allowing the player to fully experience the explosion
    clearTimeout(this._deathTimeout);
    this._deathTimeout = setTimeout(() => {
      if (this.state === 'dying') {
        this.triggerGameOver();
      }
    }, 1350);
  }

  triggerGameOver() {
    if (this.state === 'gameover') return;
    clearTimeout(this._deathTimeout);
    this._deathTimeout = null;
    this.state = 'gameover';
    this.needsStaticRender = true;
    this.hasActiveRun = false;
    const pm = document.getElementById('pauseMenu');
    if (pm) pm.classList.add('hidden');
    const lm = document.getElementById('levelUpModal');
    if (lm) lm.classList.add('hidden');
    if (typeof window.updateBridgeResumeButton === 'function') window.updateBridgeResumeButton();
    if (window.soundEngine) {
      window.soundEngine.stopMusic();
      if (typeof window.soundEngine.playStreakAnnouncer === 'function') {
        window.soundEngine.playStreakAnnouncer('game_over');
      }
    }

    const tc = document.getElementById('touchControls');
    if (tc) tc.classList.add('hidden');

    if (this.missionManager && typeof this.missionManager.clearAllAlerts === 'function') {
      this.missionManager.clearAllAlerts();
    }
    this.isWarpSurge = false;
    this.warpSurgeTimer = 0;
    document.querySelectorAll('.objective-toast, .achievement-toast').forEach(t => t.remove());

    if (navigator.vibrate) {
      try { navigator.vibrate([100, 50, 150]); } catch (e) {}
    }

    this.processEndgameResults('DEFEAT');
  }

  triggerVictory() {
    this.state = 'victory';
    this.needsStaticRender = true;
    this.hasActiveRun = false;
    if (typeof window.updateBridgeResumeButton === 'function') window.updateBridgeResumeButton();
    if (window.soundEngine) {
      window.soundEngine.playLevelUp();
      if (typeof window.soundEngine.playStreakAnnouncer === 'function') {
        window.soundEngine.playStreakAnnouncer('victory');
      }
    }

    const tc = document.getElementById('touchControls');
    if (tc) tc.classList.add('hidden');

    if (this.missionManager && typeof this.missionManager.clearAllAlerts === 'function') {
      this.missionManager.clearAllAlerts();
    }
    this.isWarpSurge = false;
    this.warpSurgeTimer = 0;
    document.querySelectorAll('.objective-toast, .achievement-toast').forEach(t => t.remove());

    if (navigator.vibrate) {
      try { navigator.vibrate([80, 50, 80, 50, 120]); } catch (e) {}
    }

    this.processEndgameResults('VICTORY');
  }

  processEndgameResults(resultStatus) {
    // Balanced Plasma Credits conversion: 1 credit per 250 score + 0.35 credits per kill + victory bonus
    // 5 min run (~50k score, 400 kills) -> ~340 credits
    // 10 min run (~150k score, 1200 kills) -> ~1,020 credits
    // 18 min run (~300k score, 2500 kills) -> ~2,075 credits
    const earnedCredits = Math.floor(this.score / 250) + Math.floor(this.kills * 0.35) + (resultStatus === 'VICTORY' ? 250 : 0);

    // Deposit earned credits to RPG tech tree wallet
    if (window.techTreeManager && earnedCredits > 0) {
      window.techTreeManager.addCredits(earnedCredits);
    }

    const oldPersonalBest = window.leaderboardManager
      ? window.leaderboardManager.getPersonalBest()
      : parseInt(localStorage.getItem('neon_overdrive_high_score') || '0', 10);

    const isNewRecord = this.score > oldPersonalBest && this.score > 0;
    const finalBest = Math.max(oldPersonalBest, this.score);
    this.isNewRecordAchieved = isNewRecord;
    this.finalBestScore = finalBest;

    // Immediately save personal best to localStorage
    try {
      localStorage.setItem('neon_overdrive_high_score', finalBest.toString());
    } catch (e) {}

    // Get current pilot name
    let pilotName = 'CYBER_PILOT';
    if (window.authManager && window.authManager.profile && window.authManager.profile.codename && window.authManager.profile.codename !== 'GUEST PILOT') {
      pilotName = window.authManager.profile.codename;
    } else {
      const stored = localStorage.getItem('neon_pilot_codename');
      if (stored) pilotName = stored;
    }

    // Auto-record run in leaderboard right now so NO score can EVER be lost
    if (window.leaderboardManager && this.score > 0) {
      window.leaderboardManager.recordRun({
        name: pilotName,
        score: this.score,
        ship: (this.player && this.player.shipConfig && this.player.shipConfig.name) ? this.player.shipConfig.name : 'Vortex Apex',
        kills: this.kills,
        time: this.formatTime(this.gameTime),
        wave: (this.waveManager && this.waveManager.currentWave) ? this.waveManager.currentWave : 1
      });
    }

    // Cloud progression sync if account is logged in
    if (window.authManager) {
      if (window.authManager.isLoggedIn()) {
        window.authManager.syncRun({
          score: this.score,
          kills: this.kills,
          timeSec: Math.floor(this.gameTime),
          time: this.formatTime(this.gameTime),
          wave: (this.waveManager && this.waveManager.currentWave) ? this.waveManager.currentWave : 1,
          ship: this.selectedShipId,
          creditsEarned: earnedCredits
        });
      } else {
        // Update local guest stats
        if (!window.authManager.profile.stats) window.authManager.profile.stats = {};
        window.authManager.profile.stats.highScore = finalBest;
        window.authManager.profile.stats.runsCount = (window.authManager.profile.stats.runsCount || 0) + 1;
        window.authManager.profile.stats.totalKills = (window.authManager.profile.stats.totalKills || 0) + this.kills;
        window.authManager.updateUI();
      }
    }

    // If new personal record or qualifies for leaderboard entry, prompt for codename
    const isQual = isNewRecord || (window.leaderboardManager && window.leaderboardManager.isEligibleForTop10(this.score));

    if (isQual && this.score > 0) {
      const promptEl = document.getElementById('highScorePromptScore');
      if (promptEl) promptEl.textContent = this.score.toLocaleString();
      const inputEl = document.getElementById('inputPilotCodename');
      if (inputEl) inputEl.value = pilotName;

      const modal = document.getElementById('highScoreInputModal');
      if (modal) {
        modal.classList.remove('hidden');
        this.pendingResultStatus = resultStatus;
        if (inputEl) {
          setTimeout(() => {
            inputEl.focus();
            inputEl.select();
          }, 100);
        }
        return;
      }
    }

    this.showGameOverModal(resultStatus);
  }

  showGameOverModal(resultStatus) {
    document.getElementById('gameOverModal').classList.remove('hidden');
    const isRu = (typeof i18n !== 'undefined' && i18n.currentLocale === 'ru');
    document.getElementById('gameOverTitle').textContent = resultStatus === 'VICTORY'
      ? (typeof i18n !== 'undefined' ? i18n.t('victoryTitle') : (isRu ? 'ПОБЕДА • НЕКСУС ОСВОБОЖДЕН' : 'VICTORY • NEXUS LIBERATED'))
      : (typeof i18n !== 'undefined' ? i18n.t('defeatTitle') : (isRu ? 'ПОРАЖЕНИЕ • КОРПУС УНИЧТОЖЕН' : 'DEFEAT • SYSTEM OVERRIDE'));

    this.populateEndgameStats();
  }

  populateEndgameStats() {
    const isRu = (typeof i18n !== 'undefined' && i18n.currentLocale === 'ru');
    const best = this.finalBestScore || (window.leaderboardManager ? window.leaderboardManager.getPersonalBest() : 0);

    const statScoreEl = document.getElementById('statScore');
    if (statScoreEl) statScoreEl.textContent = this.score.toLocaleString();

    const statTimeEl = document.getElementById('statTime');
    if (statTimeEl) statTimeEl.textContent = this.formatTime(this.gameTime);

    const statKillsEl = document.getElementById('statKills');
    if (statKillsEl) statKillsEl.textContent = this.kills.toLocaleString();

    const statComboEl = document.getElementById('statCombo');
    if (statComboEl) statComboEl.textContent = `x${this.maxCombo}`;

    const statBestEl = document.getElementById('statPersonalBest');
    if (statBestEl) statBestEl.textContent = best.toLocaleString();

    // Prominent High Score Notification Banner
    const noticeEl = document.getElementById('highScoreNotice');
    if (noticeEl) {
      if (this.isNewRecordAchieved) {
        noticeEl.innerHTML = `🏆 <strong style="color:var(--neon-gold); text-shadow: 0 0 12px rgba(255,230,0,0.8);">${isRu ? 'НОВЫЙ ЛИЧНЫЙ РЕКОРД!' : 'NEW PERSONAL RECORD!'}</strong> (${this.score.toLocaleString()})`;
        noticeEl.classList.add('pulse-gold');
      } else {
        noticeEl.innerHTML = `${isRu ? 'ЛИЧНЫЙ РЕКОРД' : 'PERSONAL BEST'}: <strong style="color:var(--neon-gold);">${best.toLocaleString()}</strong>`;
        noticeEl.classList.remove('pulse-gold');
      }
    }

    // Weapon DPS Telemetry
    const breakdownEl = document.getElementById('weaponBreakdown');
    if (breakdownEl) {
      breakdownEl.innerHTML = '';
      const totalDmg = Object.values(this.damageStats).reduce((a, b) => a + b, 0) || 1;

      Object.keys(this.damageStats).forEach((wid) => {
        const dmg = this.damageStats[wid];
        const pct = Math.round((dmg / totalDmg) * 100);
        const wName = WEAPONS_CONFIG[wid] ? WEAPONS_CONFIG[wid].name : wid;

        const row = document.createElement('div');
        row.className = 'dps-row';
        row.innerHTML = `
          <div class="dps-name">${wName}</div>
          <div class="dps-bar-container">
            <div class="dps-bar" style="width: ${pct}%"></div>
          </div>
          <div class="dps-val">${dmg.toLocaleString()} (${pct}%)</div>
        `;
        breakdownEl.appendChild(row);
      });
    }

    // Sync bridge UI
    if (window.leaderboardManager) {
      window.leaderboardManager.updateUI();
    }
  }

  // ==========================================
  // HUD, RADAR & RENDERING
  // ==========================================

  render() {
    const ctx = this.renderer.ctx;
    ctx.clearRect(0, 0, this.renderer.width, this.renderer.height);

    ctx.save();
    this.renderer.camera.apply(ctx, this.renderer.width, this.renderer.height);

    // 1. Synthwave Floor Grid (with dynamic sector matrix & interactive tech nodes)
    this.renderer.renderSynthwaveFloor(this.arenaSize, this.player);

    // 2. Dynamic Lighting from player, missiles, shockwaves, and bosses (reuse pooled array)
    const lights = this._lightsPool || (this._lightsPool = []);
    lights.length = 0;
    if (this.renderer.enableDynamicLighting) {
      lights.push({
        x: this.player.x,
        y: this.player.y,
        radius: 280,
        color: this.player.isOverdrive ? 'rgba(255, 230, 0, 0.22)' : 'rgba(0, 243, 255, 0.16)'
      });
      const pbCap = this.isMobilePhone ? 4 : 12;
      const pbLen = Math.min(this.playerBullets.length, pbCap);
      for (let i = 0; i < pbLen; i++) {
        const b = this.playerBullets[i];
        lights.push({ x: b.x, y: b.y, radius: b.isMissile ? 90 : 40, color: b.color });
      }
      const swLen = Math.min(this.shockwaves.length, 6);
      for (let i = 0; i < swLen; i++) {
        const sw = this.shockwaves[i];
        lights.push({ x: sw.x, y: sw.y, radius: sw.radius, color: sw.color });
      }
      for (let i = 0; i < this.enemies.length; i++) {
        const e = this.enemies[i];
        if (e.isBoss) {
          lights.push({ x: e.x, y: e.y, radius: 340, color: e.color });
        }
      }
      this.renderer.renderDynamicLights(lights);
    }

    // 3. Cryo Mines
    this.cryoMines.forEach((m) => {
      ctx.save();
      ctx.strokeStyle = '#00aaff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    });

    // 3.5 Hazard Zones (Acid Pools & Graviton Vortexes)
    if (this.renderer.renderHazardZones) {
      this.renderer.renderHazardZones(this.hazardZones);
    }

    // 4. Shockwaves
    this.shockwaves.forEach((sw) => this.renderer.renderShockwave(sw));

    // 4.5 Tesla Chain Lightning Arcs
    if (this.teslaArcs && this.teslaArcs.length > 0 && this.renderer.renderTeslaLightningArcs) {
      this.renderer.renderTeslaLightningArcs(this.teslaArcs);
    }

    // 4.8 Interactive Space World Objects (Salvage Pods, Singularity Cores, Tachyon Gates)
    this.renderWorldObjects(ctx);

    // 5. Pickups & Gems (3D Faceted Crystal Prisms with Tractor Beam Tethers)
    for (let i = 0; i < this.pickups.length; i++) {
      const p = this.pickups[i];
      if (this.isInsideViewport(p.x, p.y, 60)) {
        this.renderer.renderPickup(p, this.player);
      }
    }

    // 5.5 Enemy Tethers (Nano-Repair & Matrix Weavers)
    if (this.renderer.renderEnemyTethers) {
      this.renderer.renderEnemyTethers(this.enemies);
    }

    // 6. Enemies (Frustum Culled)
    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i];
      if (e.isBoss || this.isInsideViewport(e.x, e.y, e.radius + 60)) {
        this.renderer.renderEnemy(e);
      }
    }

    // 7. Projectiles (Distinct Hero Lasers vs Hostile Red Threat Plasma)
    this.renderer.renderPlayerBullets(this.playerBullets);
    this.renderer.renderEnemyBullets(this.enemyBullets);

    // 8. Player
    if (this.isWarpSurge) {
      this.renderer.renderWarpPlasmaExhaust(this.player, this.warpSurgeTimer / (this.warpSurgeDuration || 1));
    }
    // Draw Hyper-Beam if Behemoth ultimate active
    if (this.player.hyperBeamTimer > 0) {
      const ctx = this.renderer.ctx;
      ctx.save();
      ctx.translate(this.player.x, this.player.y);
      ctx.rotate(this.player.angle || 0);
      ctx.globalCompositeOperation = 'lighter';
      // Beam core & outer glow
      const grad = ctx.createLinearGradient(0, -35, 0, 35);
      grad.addColorStop(0, 'rgba(255, 170, 0, 0)');
      grad.addColorStop(0.2, 'rgba(255, 230, 0, 0.85)');
      grad.addColorStop(0.5, '#ffffff');
      grad.addColorStop(0.8, 'rgba(255, 230, 0, 0.85)');
      grad.addColorStop(1, 'rgba(255, 170, 0, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(25, -35, 1200, 70);
      ctx.restore();
    }

    // Draw Phantom Clones
    if (this.activePhantomClones && this.activePhantomClones.length > 0) {
      const ctx = this.renderer.ctx;
      for (let cl of this.activePhantomClones) {
        const curAngle = (this.player.angle || 0) + cl.angleOffset;
        const cx = this.player.x + Math.cos(curAngle) * cl.dist;
        const cy = this.player.y + Math.sin(curAngle) * cl.dist;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(this.player.angle || 0);
        ctx.globalAlpha = 0.65;
        if (window.ShipRenderer && this.player.shipConfig) {
          window.ShipRenderer.render(ctx, this.player.shipConfig, { ...this.player, flashTimer: 0, isDashing: false, isOverdrive: false });
        }
        ctx.restore();
      }
    }

    this.renderer.renderPlayer(this.player);

    // Tactical Wingman Drone & Sniper Laser Reticle
    if (this.tacticalDrone && this.tacticalDrone.active) {
      this.renderTacticalDrone(ctx);
    }

    // 8.5 Cadet Academy render hook (Waypoints & Laser Gates)
    if (this.academy && this.academy.active) {
      this.academy.render(ctx);
    }

    // 9. Particles
    this.renderer.particles.render(ctx);

    // 10. Holographic Crosshair
    if (!this.autoAim) {
      this.renderer.renderCrosshair(this.mouse.worldX, this.mouse.worldY);
    }

    ctx.restore();

    // 10.5 In-Game Hyperspace Super-Speed Motion Blur & Warp Streaks
    if (this.isWarpSurge) {
      const cam = this.renderer.camera;
      const zoom = cam.zoom || 1;
      const screenX = (this.player.x - cam.x) * zoom + this.renderer.width / 2;
      const screenY = (this.player.y - cam.y) * zoom + this.renderer.height / 2;
      const secColor = (this.missionManager && this.missionManager.activeSector) ? this.missionManager.activeSector.color : '#00f3ff';
      this.renderer.renderHyperspaceMotionBlur(screenX, screenY, this.warpSurgeTimer / (this.warpSurgeDuration || 1), secColor);
    }

    // 10.8 Chrono-Freeze Temporal Distortion Vignette
    if (this.timeFreezeTimer > 0) {
      ctx.save();
      const freezeAlpha = Math.min(0.28, this.timeFreezeTimer * 0.12);
      const grad = ctx.createRadialGradient(
        this.renderer.width / 2, this.renderer.height / 2, this.renderer.width * 0.25,
        this.renderer.width / 2, this.renderer.height / 2, this.renderer.width * 0.75
      );
      grad.addColorStop(0, 'rgba(0, 240, 255, 0)');
      grad.addColorStop(1, `rgba(0, 180, 255, ${freezeAlpha})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.renderer.width, this.renderer.height);

      // Top-center Chrono Indicator
      ctx.fillStyle = '#00f3ff';
      if (this.renderer && this.renderer.allowShadowBlur) {
        ctx.shadowColor = '#00f3ff';
        ctx.shadowBlur = 12;
      }
      ctx.font = '700 16px "Orbitron", sans-serif';
      ctx.textAlign = 'center';
      const timeLeft = this.timeFreezeTimer.toFixed(1);
      const isRu = (window.i18n && window.i18n.getCurrentLanguage && window.i18n.getCurrentLanguage() === 'ru') || (localStorage.getItem('galaxy_selected_language') === 'ru');
      const text = isRu ? `⏱️ ХРОНО-ЗАМОРОЗКА: ${timeLeft}с` : `⏱️ CHRONO-FREEZE: ${timeLeft}s`;
      ctx.fillText(text, this.renderer.width / 2, 70);
      ctx.restore();
    }

    // 11. CRT Scanlines & Post-Processing
    this.renderer.renderPostProcess();

    // 12. Render Virtual Touch Joystick on screen if active
    if (this.touchJoystick && this.touchJoystick.active) {
      this.renderTouchJoystick(ctx);
    }
  }

  isInsideViewport(x, y, margin = 80) {
    const cam = this.renderer.camera;
    const zoom = cam.zoom || 1;
    const halfW = (this.renderer.width / (2 * zoom)) + margin;
    const halfH = (this.renderer.height / (2 * zoom)) + margin;
    return (
      x >= cam.x - halfW &&
      x <= cam.x + halfW &&
      y >= cam.y - halfH &&
      y <= cam.y + halfH
    );
  }

  renderTouchJoystick(ctx) {
    const tj = this.touchJoystick;
    const knobRadius = Math.round(tj.maxRadius * 0.38);
    const glowRadius = Math.round(tj.maxRadius * 0.44);

    ctx.save();
    // Base ring
    ctx.strokeStyle = 'rgba(0, 243, 255, 0.45)';
    ctx.lineWidth = 2;
    ctx.fillStyle = 'rgba(0, 20, 40, 0.45)';
    ctx.beginPath();
    ctx.arc(tj.startX, tj.startY, tj.maxRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Guide line from base center to stick knob
    ctx.strokeStyle = 'rgba(0, 243, 255, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(tj.startX, tj.startY);
    ctx.lineTo(tj.curX, tj.curY);
    ctx.stroke();

    // Crisp thumb stick knob (no per-frame gradient or shadowBlur allocation)
    ctx.fillStyle = 'rgba(0, 220, 255, 0.55)';
    ctx.beginPath();
    ctx.arc(tj.curX, tj.curY, glowRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e0ffff';
    ctx.beginPath();
    ctx.arc(tj.curX, tj.curY, knobRadius * 0.72, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  renderRadar() {
    const radar = document.getElementById('radarCanvas');
    if (!radar || !radar.getContext) return;
    const rctx = radar.getContext('2d');
    rctx.clearRect(0, 0, radar.width, radar.height);

    const scale = radar.width / this.arenaSize;

    rctx.strokeStyle = 'rgba(0, 243, 255, 0.4)';
    rctx.lineWidth = 1;
    rctx.strokeRect(0, 0, radar.width, radar.height);

    this.pickups.forEach((p) => {
      rctx.fillStyle = 'rgba(0, 243, 255, 0.5)';
      rctx.fillRect(p.x * scale, p.y * scale, 2, 2);
    });

    this.enemies.forEach((e) => {
      if (e.isBoss) {
        rctx.fillStyle = '#ffe600';
        rctx.beginPath();
        rctx.arc(e.x * scale, e.y * scale, 4, 0, Math.PI * 2);
        rctx.fill();
      } else {
        rctx.fillStyle = 'rgba(255, 0, 85, 0.7)';
        rctx.fillRect(e.x * scale, e.y * scale, 2, 2);
      }
    });

    rctx.fillStyle = this.player.shipConfig.color;
    rctx.beginPath();
    rctx.arc(this.player.x * scale, this.player.y * scale, 3.5, 0, Math.PI * 2);
    rctx.fill();
  }

  updateHUD() {
    const p = this.player;

    if (!this.hudElements) {
      this.hudElements = {
        hpBar: document.getElementById('hudHpBar'),
        hpText: document.getElementById('hudHpText'),
        shield: document.getElementById('hudShield'),
        xpBar: document.getElementById('hudXpBar'),
        level: document.getElementById('hudLevel'),
        odBar: document.getElementById('hudOverdriveBar'),
        odLabel: document.getElementById('hudOverdriveLabel'),
        time: document.getElementById('hudTime'),
        kills: document.getElementById('hudKills'),
        touchOd: document.getElementById('touchOverdriveBtn'),
        touchDash: document.getElementById('touchDashBtn'),
        superBar: document.getElementById('hudSuperBar'),
        superLabel: document.getElementById('hudSuperLabel'),
        touchSuper: document.getElementById('touchSuperBtn')
      };
    }
    const h = this.hudElements;
    const c = this._hudCache || (this._hudCache = {});

    const hpPct = Math.max(0, (p.hp / p.maxHp) * 100);
    const hpW = `${hpPct.toFixed(1)}%`;
    if (h.hpBar && c.hpW !== hpW) {
      c.hpW = hpW;
      h.hpBar.style.width = hpW;
    }
    const hpTxt = `${Math.ceil(p.hp)} / ${p.maxHp}`;
    if (h.hpText && c.hpTxt !== hpTxt) {
      c.hpTxt = hpTxt;
      h.hpText.textContent = hpTxt;
    }

    const shieldTxt = p.shieldCount > 0 ? `🛡️ x${p.shieldCount}` : '';
    if (h.shield && c.shieldTxt !== shieldTxt) {
      c.shieldTxt = shieldTxt;
      h.shield.textContent = shieldTxt;
    }

    const xpPct = Math.min(100, (p.xp / p.xpNeeded) * 100);
    const xpW = `${xpPct.toFixed(1)}%`;
    if (h.xpBar && c.xpW !== xpW) {
      c.xpW = xpW;
      h.xpBar.style.width = xpW;
    }
    const lvlTxt = `LVL ${p.level}`;
    if (h.level && c.lvlTxt !== lvlTxt) {
      c.lvlTxt = lvlTxt;
      h.level.textContent = lvlTxt;
    }

    const odPct = Math.min(100, (p.overdrive / p.maxOverdrive) * 100);
    const odW = `${odPct.toFixed(1)}%`;
    if (h.odBar) {
      if (c.odW !== odW) {
        c.odW = odW;
        h.odBar.style.width = odW;
      }
      const odState = p.isOverdrive ? 'active' : (p.overdrive >= p.maxOverdrive ? 'ready' : 'charge');
      if (c.odState !== odState) {
        c.odState = odState;
        h.odBar.classList.toggle('overdrive-active', odState === 'active');
        h.odBar.classList.toggle('overdrive-ready', odState === 'ready');
      }
      const odTxt = p.isOverdrive
        ? `OVERDRIVE ACTIVE [${p.overdriveTimer.toFixed(1)}s]`
        : (p.overdrive >= p.maxOverdrive ? 'OVERDRIVE READY!' : `OVERDRIVE ${Math.floor(odPct)}%`);
      if (h.odLabel && c.odTxt !== odTxt) {
        h.odLabel.textContent = c.odTxt = odTxt;
      }
    }

    // Super-Ability (Ultimate) Bar
    const superCd = p.ultimateCooldownTimer || 0;
    const maxSuperCd = p.maxUltimateCooldown || 28;
    const superPct = Math.max(0, Math.min(100, ((maxSuperCd - superCd) / maxSuperCd) * 100));
    const shipCfg = p.shipConfig || (window.SHIPS_CONFIG && window.SHIPS_CONFIG.vortex_apex);
    const superIcon = (shipCfg && shipCfg.ultimateIcon) || '🌀';
    const isRu = (typeof i18n !== 'undefined' && i18n.currentLocale === 'ru');
    const superName = (isRu && shipCfg && shipCfg.ultimateNameRu) ? shipCfg.ultimateNameRu : ((shipCfg && shipCfg.ultimateName) || (shipCfg && shipCfg.name) || (isRu ? 'Супер' : 'SUPER'));

    if (h.superBar) {
      const superW = `${superPct.toFixed(1)}%`;
      if (c.superW !== superW) {
        c.superW = superW;
        h.superBar.style.width = superW;
      }
      const superReady = superCd <= 0;
      if (c.superReady !== superReady) {
        c.superReady = superReady;
        h.superBar.classList.toggle('super-ready', superReady);
      }
      const superKey = superReady ? `${superIcon}|${superName}|ready|${isRu}` : `${superIcon}|${superName}|${superCd.toFixed(1)}`;
      if (h.superLabel && c.superKey !== superKey) {
        c.superKey = superKey;
        if (superReady) {
          h.superLabel.innerHTML = `${superIcon} ${superName}: <strong>${isRu ? 'ГОТОВО!' : 'READY!'}</strong>`;
        } else {
          h.superLabel.textContent = `${superIcon} ${superName} [${superCd.toFixed(1)}s]`;
        }
      }
    }

    if (h.touchSuper) {
      const tSupKey = superCd <= 0 ? `r|${superIcon}` : `c|${superIcon}|${superCd.toFixed(1)}`;
      if (c.tSupKey !== tSupKey) {
        c.tSupKey = tSupKey;
        if (superCd <= 0) {
          h.touchSuper.className = 'touch-action-btn ready pulse-cyan';
          h.touchSuper.innerHTML = `${superIcon}<span style="font-size: 8px; margin-top: 1px; font-weight: 900;">READY!</span>`;
        } else {
          h.touchSuper.className = 'touch-action-btn cooling';
          h.touchSuper.innerHTML = `${superIcon}<span style="font-size: 8px; margin-top: 1px;">${superCd.toFixed(1)}s</span>`;
        }
      }
    }

    const timeTxt = this.formatTime(this.gameTime);
    if (h.time && c.timeTxt !== timeTxt) {
      c.timeTxt = timeTxt;
      h.time.textContent = timeTxt;
    }
    const killsTxt = `${this.kills} KILLS`;
    if (h.kills && c.killsTxt !== killsTxt) {
      c.killsTxt = killsTxt;
      h.kills.textContent = killsTxt;
    }

    // Dynamic Touch Buttons Feedback (dirty-checked to avoid DOM thrashing mid-touch)
    if (this.isTouchDevice) {
      if (h.touchOd) {
        const tOdKey = p.isOverdrive ? 'act' : (p.overdrive >= p.maxOverdrive ? 'rdy' : `ch|${Math.floor(odPct)}`);
        if (c.tOdKey !== tOdKey) {
          c.tOdKey = tOdKey;
          if (p.isOverdrive) {
            h.touchOd.className = 'touch-action-btn active';
            h.touchOd.innerHTML = `🔥<span style="font-size: 8px; margin-top: 1px;">ACTIVE</span>`;
          } else if (p.overdrive >= p.maxOverdrive) {
            h.touchOd.className = 'touch-action-btn ready pulse-gold';
            h.touchOd.innerHTML = `⚡<span style="font-size: 8px; margin-top: 1px; font-weight: 900;">READY!</span>`;
          } else {
            h.touchOd.className = 'touch-action-btn charging';
            h.touchOd.innerHTML = `🔥<span style="font-size: 8px; margin-top: 1px;">${Math.floor(odPct)}%</span>`;
          }
        }
      }

      if (h.touchDash) {
        const dashCool = p.dashCooldownTimer > 0;
        const tDashKey = dashCool ? `c|${p.dashCooldownTimer.toFixed(1)}` : 'rdy';
        if (c.tDashKey !== tDashKey) {
          c.tDashKey = tDashKey;
          if (dashCool) {
            h.touchDash.classList.add('cooling');
            const sec = p.dashCooldownTimer.toFixed(1);
            h.touchDash.innerHTML = `⚡<span style="font-size: 8px; margin-top: 1px;">${sec}s</span>`;
          } else {
            h.touchDash.classList.remove('cooling');
            h.touchDash.innerHTML = `⚡<span style="font-size: 8px; margin-top: 1px;">DASH</span>`;
          }
        }
      }
    }
  }

  renderInventoryHUD() {
    const container = document.getElementById('hudWeapons');
    if (!container) return;
    container.innerHTML = '';

    this.equippedWeapons.forEach((w) => {
      const slot = document.createElement('div');
      slot.className = `hud-slot ${w.isEvolved ? 'evolved' : ''}`;
      slot.innerHTML = `<span class="slot-icon">${w.config.icon}</span><span class="slot-lvl">${w.isEvolved ? 'MAX' : `L${w.level}`}</span>`;
      container.appendChild(slot);
    });

    this.equippedPassives.forEach((p) => {
      const slot = document.createElement('div');
      slot.className = 'hud-slot passive';
      slot.innerHTML = `<span class="slot-icon">${p.config.icon}</span><span class="slot-lvl">L${p.level}</span>`;
      container.appendChild(slot);
    });
  }

  updateHUDCombo() {
    const comboEl = document.getElementById('hudCombo');
    if (!comboEl) return;
    if (this.combo > 1) {
      comboEl.textContent = `COMBO x${this.combo}`;
      comboEl.classList.remove('hidden');
    } else {
      comboEl.classList.add('hidden');
    }
  }

  renderPauseDetails() {
    const listEl = document.getElementById('pauseLoadout');
    if (!listEl) return;
    listEl.innerHTML = '';

    this.equippedWeapons.forEach((w) => {
      const item = document.createElement('div');
      item.className = 'pause-item';
      item.innerHTML = `<strong>${w.config.icon} ${w.isEvolved ? w.config.evoName : w.config.name}</strong> (Level ${w.isEvolved ? 'EVOLVED' : w.level})`;
      listEl.appendChild(item);
    });

    this.equippedPassives.forEach((p) => {
      const item = document.createElement('div');
      item.className = 'pause-item';
      item.innerHTML = `<strong>${p.config.icon} ${p.config.name}</strong> (Level ${p.level})`;
      listEl.appendChild(item);
    });
  }

  formatTime(seconds) {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }

  getNearestEnemy(x, y, maxRange = Infinity) {
    let nearest = null;
    let minSq = maxRange === Infinity ? Infinity : maxRange * maxRange;
    const enemies = this.enemies;
    const len = enemies.length;

    for (let i = 0; i < len; i++) {
      const e = enemies[i];
      const dx = e.x - x;
      const dy = e.y - y;
      const dSq = dx * dx + dy * dy;
      if (dSq < minSq) {
        minSq = dSq;
        nearest = e;
      }
    }
    return nearest;
  }

  getEnemiesInRange(x, y, range) {
    const res = [];
    const enemies = this.enemies;
    const len = enemies.length;

    for (let i = 0; i < len; i++) {
      const e = enemies[i];
      const maxR = range + e.radius;
      const dx = e.x - x;
      if (dx > maxR || dx < -maxR) continue;
      const dy = e.y - y;
      if (dy > maxR || dy < -maxR) continue;

      if (dx * dx + dy * dy <= maxR * maxR) {
        res.push(e);
      }
    }
    return res;
  }
}

// Window load bootstrap
window.addEventListener('DOMContentLoaded', () => {
  window.gameInstance = new NeonOverdrive();
});
