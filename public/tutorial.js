// ============================================================================
// NEON OVERDRIVE // PILOT CADET ACADEMY & INTERACTIVE PROLOGUE CONTROLLER
// Mandatory interactive training course before open galaxy / multiplayer access
// Explains every button, HUD element, mechanics, enemy radar and synergies
// ============================================================================

class PilotAcademy {
  constructor(game) {
    this.game = game;
    this.active = false;
    this.currentStep = 0;
    this.completed = localStorage.getItem('neon_tutorial_completed') === 'true';

    // Training state metrics
    this.waypoints = [];
    this.activeWaypointIndex = 0;
    this.laserGate = null;
    this.trainingTargets = [];
    this.dummyTitan = null;
    this.timer = 0;

    // Steps definition
    this.steps = [
      {
        id: 'welcome',
        title: 'ДОБРО ПОЖАЛОВАТЬ В АКАДЕМИЮ ЗВЕЗДНОГО ФЛОТА',
        titleEn: 'WELCOME TO STARFLEET PILOT ACADEMY',
        sub: 'ИНСТРУКТАЖ • ПРОТОКОЛ ИНИЦИАЦИИ ПИЛОТА',
        subEn: 'BRIEFING • CADET INITIATION PROTOCOL',
        desc: 'Кадет, перед допуском к боевым вылетам в сектора Галактики и сетевым операциям вы обязаны подтвердить квалификацию пилотирования боевого звездолета.',
        descEn: 'Cadet, before gaining clearance for deep galaxy sorties and multiplayer wings, you must certify combat flight protocols.',
        btnText: 'НАЧАТЬ ОБУЧЕНИЕ [START]',
        btnTextEn: 'COMMENCE TRAINING [START]',
        action: () => this.initStepNavigation()
      },
      {
        id: 'navigation',
        title: 'ЭТАП 1: МАНЕВРОВЫЕ ДВИГАТЕЛИ И НАВИГАЦИЯ',
        titleEn: 'STAGE 1: THRUSTERS & NAVIGATION',
        sub: 'УПРАВЛЕНИЕ ДВИЖЕНИЕМ КОРАБЛЯ',
        subEn: 'VESSEL MOVEMENT CONTROL',
        desc: 'Используйте клавиши [W, A, S, D] (или экранный джойстик на мобильном) для управления кораблем. Совершите облет 3 голографических навигационных маяков.',
        descEn: 'Use [W, A, S, D] (or the on-screen joystick on mobile) to maneuver. Fly through 3 holographic navigation beacons.',
        highlight: 'controlsHint',
        action: () => this.spawnWaypoints()
      },
      {
        id: 'dash',
        title: 'ЭТАП 2: ФАЗОВЫЙ РЫВОК (PHASE DASH)',
        titleEn: 'STAGE 2: TACTICAL PHASE DASH',
        sub: 'ТАКТИЧЕСКАЯ НЕУЯЗВИМОСТЬ И СБРАСЫВАНИЕ ПАРАЗИТОВ',
        subEn: 'INVULNERABILITY & SHAKING OFF PARASITES',
        desc: 'Нажмите [ПРОБЕЛ] или [ПРАВУЮ КНОПКУ МЫШИ] (кнопку ⚡ DASH на телефоне). Рывок дает полную неуязвимость на 0.35с и стряхивает паразитов Void Leech. Преодолейте лазерный барьер!',
        descEn: 'Press [SPACE] or [RIGHT MOUSE CLICK] (or ⚡ DASH on mobile). Dash grants 0.35s total invulnerability and purges clinging leeches. Dash through the laser barrier!',
        highlight: 'dash',
        action: () => this.spawnLaserBarrier()
      },
      {
        id: 'radar_combat',
        title: 'ЭТАП 3: РАДАР, ПРИЦЕЛИВАНИЕ И МАТРИЦА ОПЫТА',
        titleEn: 'STAGE 3: RADAR, TARGETING & EXP MATRIX',
        sub: 'ОБНАРУЖЕНИЕ ЦЕЛЕЙ И СБОР РЕСУРСОВ',
        subEn: 'HOSTILE DETECTION & XP HARVESTING',
        desc: 'Обратите внимание на РАДАР вверху справа: красные точки — враги, желтые — боссы и кристаллы. Орудия ведут огонь автоматически (или направляйте мышь). Уничтожьте дронов и соберите кристаллы опыта!',
        descEn: 'Observe the RADAR in top right: red dots are hostiles, gold dots are bosses and crystals. Weapons auto-target (or aim with mouse). Destroy training drones and collect EXP crystals!',
        highlight: 'radar',
        action: () => this.spawnCombatDrones()
      },
      {
        id: 'levelup_synergy',
        title: 'ЭТАП 4: НЕЙРОННЫЙ АПГРЕЙД И ЭВОЛЮЦИЯ ОРУЖИЯ',
        titleEn: 'STAGE 4: NEURAL UPGRADES & WEAPON SYNERGIES',
        sub: 'ПРОКАЧКА И ЛЕГЕНДАРНЫЕ СИНЕРГИИ',
        subEn: 'PROGRESSION & LEGENDARY EVOLUTIONS',
        desc: 'При заполнении матрицы опыта вы получаете улучшение. СЕКРЕТ ФЛОТА: прокачайте оружие до 5 уровня и возьмите нужный пассивный модуль, чтобы получить ЛЕГЕНДАРНУЮ ЭВОЛЮЦИЮ!',
        descEn: 'Filling the EXP matrix triggers an upgrade. FLEET SECRET: Max an weapon to level 5 and acquire its matching passive module to unlock a LEGENDARY EVOLUTION!',
        highlight: 'xp',
        action: () => this.triggerUpgradeTutorial()
      },
      {
        id: 'overdrive',
        title: 'ЭТАП 5: РЕЖИМ ПЕРЕГРУЗКИ (OVERDRIVE PROTOCOL)',
        titleEn: 'STAGE 5: OVERDRIVE SUPREME PROTOCOL',
        sub: 'ТАКТИЧЕСКИЙ УЛЬТИМЕЙТ • ВСПЛЕСК МОЩИ',
        subEn: 'TACTICAL ULTIMATE • POWER SURGE',
        desc: 'Когда нижняя шкала перегрузки заполнена на 100%, нажмите кнопку [E] / [F] (или 🔥 OVER на телефоне). Скорость возрастет в 2 раза, враги замедлятся, а урон удвоится. Уничтожьте бронированного титана!',
        descEn: 'When the bottom gauge hits 100%, press [E] / [F] (or 🔥 OVER on mobile). Double speed, slowed hostiles, doubled firepower. Vaporize the armored titan-dummy!',
        highlight: 'overdrive',
        action: () => this.spawnTitanDummy()
      },
      {
        id: 'complete',
        title: '🎖️ АТТЕСТАЦИЯ ПРОЙДЕНА: ЛИЦЕНЗИЯ ПИЛОТА ВЫДАНА!',
        titleEn: '🎖️ CERTIFICATION COMPLETE: PILOT LICENSE ISSUED!',
        sub: 'ПОЛНЫЙ ДОСТУП К СЕКТОРАМ ГАЛАКТИКИ И МУЛЬТИПЛЕЕРУ',
        subEn: 'FULL CLEARANCE FOR GALAXY SECTORS & MULTIPLAYER',
        desc: 'Поздравляем, пилот! Ваша квалификация подтверждена. Вам открыт свободный доступ ко всем 5 Секторам Галактики, глубокому космосу и сетевым операциям. Удачной охоты среди звезд!',
        descEn: 'Congratulations, Pilot! Your qualifications are logged. You now hold unrestricted clearance to all 5 Galactic Sectors, deep space exploration and multiplayer sorties. Good hunting!',
        btnText: 'ВЫЙТИ В ОТКРЫТЫЙ КОСМОС [ENTER GALAXY]',
        btnTextEn: 'LAUNCH INTO OPEN GALAXY [ENTER]',
        action: () => this.finishAcademy()
      }
    ];

    this.createUI();
  }

  createUI() {
    const existingModal = document.getElementById('academyTutorialModal');
    if (existingModal) existingModal.remove();
    const existingBanner = document.getElementById('academyHudBanner');
    if (existingBanner) existingBanner.remove();

    // Holographic Tutorial Modal Overlay
    const modal = document.createElement('div');
    modal.id = 'academyTutorialModal';
    modal.className = 'modal-overlay hidden';
    modal.style.zIndex = '9999';
    modal.innerHTML = `
      <div class="modal-content academy-modal-box" style="max-width: 580px; border-color: var(--neon-cyan); box-shadow: 0 0 35px rgba(0, 243, 255, 0.45);">
        <div style="display: flex; align-items: center; justify-content: center; gap: 8px; margin-bottom: 6px;">
          <span style="font-size: 22px;">🎓</span>
          <span class="splash-badge" style="margin-bottom: 0;">ACADEMY PROTOCOL // LEVEL 1 CADET</span>
        </div>
        <h2 id="academyStepTitle" class="game-title" style="font-size: 22px; line-height: 1.2; margin-bottom: 4px; color: #ffffff;">STAGE TITLE</h2>
        <div id="academyStepSub" class="game-subtitle" style="color: var(--neon-cyan); margin-bottom: 10px; font-size: 11px;">SUBTITLE</div>
        
        <div id="academyStepDesc" style="font-size: 14px; line-height: 1.5; color: #e0e8ff; background: rgba(0, 243, 255, 0.06); border: 1px solid rgba(0, 243, 255, 0.25); border-radius: 8px; padding: 12px 16px; text-align: left; margin-bottom: 14px;">
          Mission description
        </div>

        <div id="academyObjectiveBox" style="font-family: 'Orbitron', sans-serif; font-size: 12px; color: var(--neon-gold); margin-bottom: 12px; font-weight: 700; display: none;">
          🎯 OBJECTIVE: <span id="academyObjectiveText">Maneuver through beacons (0/3)</span>
        </div>

        <div class="menu-options" style="margin-top: 0; display: flex; gap: 12px; justify-content: center;">
          <button id="academyActionBtn" class="start-btn" style="padding: 10px 28px; font-size: 14px;">CONTINUE</button>
          <button id="academyExitBtn" class="secondary-btn" style="padding: 10px 22px; font-size: 14px; border-color: rgba(255, 60, 90, 0.7); color: #ff5577; font-weight: 700;">ВЫЙТИ В МЕНЮ</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    // Floating HUD In-Game Objective Banner
    const hudBanner = document.createElement('div');
    hudBanner.id = 'academyHudBanner';
    hudBanner.className = 'academy-hud-banner hidden';
    hudBanner.innerHTML = `
      <div style="display: flex; align-items: center; justify-content: space-between; gap: 14px;">
        <div>
          <div class="hud-banner-badge">🎓 CADET PROTOCOL • STAGE <span id="academyHudStepNum">1</span></div>
          <div id="academyHudTaskTitle" class="hud-banner-task">MISSION</div>
          <div id="academyHudTaskObjective" class="hud-banner-sub">OBJECTIVE: 0/3</div>
        </div>
        <button id="academyHudExitBtn" style="background: rgba(255, 50, 90, 0.25); border: 1px solid #ff3366; color: #ffffff; border-radius: 6px; padding: 6px 12px; font-size: 11px; cursor: pointer; font-family: 'Orbitron', sans-serif; font-weight: 700; transition: all 0.2s ease;">✕ В МЕНЮ</button>
      </div>
    `;
    document.body.appendChild(hudBanner);

    // Bind action buttons
    document.getElementById('academyActionBtn').addEventListener('click', () => {
      if (window.soundEngine) window.soundEngine.playUIClick();
      this.closeModalAndProceed();
    });

    document.getElementById('academyExitBtn').addEventListener('click', () => {
      if (window.soundEngine) window.soundEngine.playUIClick();
      this.exitAcademy();
    });

    const hudExit = document.getElementById('academyHudExitBtn');
    if (hudExit) {
      hudExit.addEventListener('click', () => {
        if (window.soundEngine) window.soundEngine.playUIClick();
        this.exitAcademy();
      });
    }

    window.addEventListener('keydown', (e) => {
      if (!modal.classList.contains('hidden')) {
        if (e.code === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          if (window.soundEngine) window.soundEngine.playUIClick();
          this.closeModalAndProceed();
        } else if (e.code === 'Escape') {
          e.preventDefault();
          if (window.soundEngine) window.soundEngine.playUIClick();
          this.exitAcademy();
        }
      }
    });
  }

  updateLanguage() {
    const modal = document.getElementById('academyTutorialModal');
    if (modal && !modal.classList.contains('hidden')) {
      this.showStepModal(this.currentStep);
    }
  }

  exitAcademy() {
    this.active = false;
    this.hideHudTask();
    const modal = document.getElementById('academyTutorialModal');
    if (modal) modal.classList.add('hidden');
    if (this.game && typeof this.game.returnToMainMenu === 'function') {
      this.game.returnToMainMenu();
    } else {
      const sm = document.getElementById('startMenu');
      if (sm) sm.classList.remove('hidden');
    }
  }

  isTutorialRequired() {
    return false; // Academy is completely optional, player starts game immediately!
  }

  startAcademy() {
    this.active = true;
    this.currentStep = 0;
    this.game.state = 'playing';

    // Clear entities for training
    this.game.enemies = [];
    this.game.playerBullets = [];
    this.game.enemyBullets = [];
    this.game.pickups = [];

    // Reset player position to arena center
    this.game.player.x = this.game.arenaSize / 2;
    this.game.player.y = this.game.arenaSize / 2;
    this.game.player.hp = this.game.player.maxHp;
    this.game.player.overdrive = 0;

    // Show initial welcome step
    this.showStepModal(0);
  }

  showStepModal(stepIndex) {
    this.currentStep = stepIndex;
    const step = this.steps[stepIndex];
    if (!step) return;

    if (this.game.hideTouchControls) {
      this.game.hideTouchControls();
    }

    const modal = document.getElementById('academyTutorialModal');
    const titleEl = document.getElementById('academyStepTitle');
    const subEl = document.getElementById('academyStepSub');
    const descEl = document.getElementById('academyStepDesc');
    const btnEl = document.getElementById('academyActionBtn');

    const isRu = (window.i18n && window.i18n.currentLocale === 'ru');
    titleEl.textContent = isRu ? step.title : (step.titleEn || step.title);
    subEl.textContent = isRu ? step.sub : (step.subEn || step.sub);

    const isTouch = this.game.isTouchDevice || this.game.isMobilePhone || ('ontouchstart' in window) || (navigator.maxTouchPoints > 0) || (window.innerWidth <= 950);
    let desc = isRu ? step.desc : (step.descEn || step.desc);
    if (isTouch) {
      if (step.id === 'navigation') {
        desc = isRu ? 'Используйте экранный джойстик слева внизу для управления кораблем. Совершите облет 3 маяков.' : 'Drag the virtual touch joystick on the bottom-left to steer your starfighter. Fly through 3 holographic navigation beacons.';
      } else if (step.id === 'dash') {
        desc = isRu ? 'Нажмите кнопку [⚡ DASH] справа внизу. Рывок дает неуязвимость на 0.35с. Преодолейте барьер!' : 'Tap the [⚡ DASH] button on the bottom-right. Dash grants 0.35s total invulnerability and purges parasites. Dash through the laser barrier!';
      } else if (step.id === 'overdrive') {
        desc = isRu ? 'Когда нижняя шкала достигнет 100%, нажмите кнопку [🔥 OVER]. Ускоряет корабль, замедляет врагов и удваивает урон!' : 'When the bottom gauge reaches 100%, tap the [🔥 OVER] button. Speeds up ship, slows hostiles, and doubles weapon damage!';
      }
    } else {
      if (step.id === 'navigation') {
        desc = isRu ? 'Используйте [W, A, S, D] или Стрелки для управления кораблем. Совершите облет 3 навигационных маяков.' : 'Use [W, A, S, D] or Arrow Keys to maneuver your vessel. Fly through 3 holographic navigation beacons.';
      } else if (step.id === 'dash') {
        desc = isRu ? 'Нажмите [ПРОБЕЛ] или [ПРАВУЮ КНОПКУ МЫШИ] для рывка. Преодолейте лазерный барьер!' : 'Press [SPACE] or [RIGHT MOUSE CLICK] to Dash. Grants 0.35s invulnerability and clears clingers. Dash through the barrier!';
      }
    }
    descEl.textContent = desc;
    btnEl.textContent = isRu ? step.btnText : (step.btnTextEn || 'CONTINUE');

    modal.classList.remove('hidden');
    this.game.state = 'paused';
  }

  closeModalAndProceed() {
    const modal = document.getElementById('academyTutorialModal');
    modal.classList.add('hidden');
    this.game.state = 'playing';
    this.game.lastTime = performance.now();

    if (this.game.showTouchControls) {
      this.game.showTouchControls();
    }

    const step = this.steps[this.currentStep];
    if (step && step.action) {
      step.action();
    }
  }

  updateHudTask(title, objText) {
    const banner = document.getElementById('academyHudBanner');
    const stepNum = document.getElementById('academyHudStepNum');
    const taskTitle = document.getElementById('academyHudTaskTitle');
    const taskObj = document.getElementById('academyHudTaskObjective');

    if (banner) {
      banner.classList.remove('hidden');
      stepNum.textContent = this.currentStep;
      taskTitle.textContent = title;
      taskObj.textContent = objText;
    }
  }

  hideHudTask() {
    const banner = document.getElementById('academyHudBanner');
    if (banner) banner.classList.add('hidden');
  }

  // ==========================================================================
  // STAGES IMPLEMENTATION
  // ==========================================================================

  // Stage 1: Waypoints
  initStepNavigation() {
    this.showStepModal(1);
  }

  spawnWaypoints() {
    const center = this.game.arenaSize / 2;
    this.waypoints = [
      { x: center - 350, y: center - 200, radius: 45, reached: false, label: 'ALPHA' },
      { x: center + 350, y: center - 180, radius: 45, reached: false, label: 'BETA' },
      { x: center, y: center + 300, radius: 45, reached: false, label: 'GAMMA' }
    ];
    this.activeWaypointIndex = 0;
    const moveHint = this.game.isTouchDevice ? 'JOYSTICK' : 'WASD';
    this.updateHudTask(`THRUSTERS [${moveHint}]`, 'Reach beacons (0/3)');
  }

  // Stage 2: Laser Barrier Dash
  spawnLaserBarrier() {
    this.waypoints = [];
    const center = this.game.arenaSize / 2;
    this.game.player.x = center;
    this.game.player.y = center + 250;

    this.laserGate = {
      x1: center - 300,
      y1: center,
      x2: center + 300,
      y2: center,
      targetY: center - 220,
      completed: false
    };

    const dashHint = this.game.isTouchDevice ? '⚡ DASH' : 'SPACE';
    this.updateHudTask(`TACTICAL DASH [${dashHint}]`, 'Dash through barrier');
  }

  // Stage 3: Combat drones & Radar
  spawnCombatDrones() {
    this.laserGate = null;
    const center = this.game.arenaSize / 2;
    this.game.player.x = center;
    this.game.player.y = center;

    this.trainingTargets = [];
    this.game.enemies = [];

    // Spawn 8 stationary/slow target bots
    const angles = [0, 45, 90, 135, 180, 225, 270, 315];
    angles.forEach((deg) => {
      const rad = deg * (Math.PI / 180);
      const dist = 320;
      const x = center + Math.cos(rad) * dist;
      const y = center + Math.sin(rad) * dist;
      
      const bot = new Enemy(ENEMY_TYPES.neon_bit, x, y);
      bot.isTrainingDummy = true;
      bot.hp = 25;
      bot.speed = 40; // very slow
      this.game.enemies.push(bot);
    });

    this.targetCountTotal = 8;
    this.updateHudTask('RADAR & AUTO-FIRE', `Destroy targets (0/${this.targetCountTotal})`);
  }

  // Stage 4: Upgrade & Synergies
  triggerUpgradeTutorial() {
    // Stage 4 briefing completed -> Proceed directly to Stage 5: Overdrive Protocol
    this.currentStep = 5;
    this.showStepModal(5);
  }

  // Stage 5: Titan dummy & Overdrive
  spawnTitanDummy() {
    const center = this.game.arenaSize / 2;
    this.game.player.x = center;
    this.game.player.y = center + 280;
    this.game.player.overdrive = this.game.player.maxOverdrive; // Full Overdrive!
    this.game.updateHUD();

    this.dummyTitan = new Enemy(ENEMY_TYPES.heavy_cruiser, center, center - 100);
    this.dummyTitan.name = 'MK-IV DREAD DUMMY';
    this.dummyTitan.hp = 850;
    this.dummyTitan.maxHp = 850;
    this.dummyTitan.speed = 15;
    this.dummyTitan.radius = 42;
    this.game.enemies = [this.dummyTitan];

    const odHint = this.game.isTouchDevice ? '🔥 OVER' : 'E';
    this.updateHudTask(`ACTIVATE OVERDRIVE [${odHint}]`, 'Destroy Titan in Overdrive');
  }

  // Stage 6: Graduation
  finishAcademy() {
    this.active = false;
    this.completed = true;
    localStorage.setItem('neon_tutorial_completed', 'true');
    this.hideHudTask();

    // Sound victory fanfare
    if (window.soundEngine) {
      window.soundEngine.playLevelUp();
    }

    // Record achievement for completing Cadet Academy
    if (window.achievementsManager) {
      window.achievementsManager.recordMetric('academy_completed', 1, true);
    }

    // Return to main menu with all galaxy sectors and multiplayer unlocked!
    const modal = document.getElementById('academyTutorialModal');
    if (modal) modal.classList.add('hidden');

    if (this.game && typeof this.game.returnToMainMenu === 'function') {
      this.game.returnToMainMenu(false);
    } else {
      const startMenu = document.getElementById('startMenu');
      if (startMenu) startMenu.classList.remove('hidden');
      if (this.game && this.game.hideTouchControls) {
        this.game.hideTouchControls();
      }
    }

    // Update Pilot badge in menu
    const badge = document.getElementById('cloudSyncStatus');
    if (badge) {
      badge.innerHTML = '🟢 <strong>PILOT LICENSE CERTIFIED</strong> • GALAXY CLEARANCE GRANTED';
      badge.style.color = '#00ff66';
    }
  }

  // ==========================================================================
  // PER-FRAME UPDATE HOOK (Called from gameLoop)
  // ==========================================================================
  update(dt) {
    if (!this.active) return;

    // Step 1 check: waypoints
    if (this.currentStep === 1 && this.waypoints.length > 0) {
      const p = this.game.player;
      const wp = this.waypoints[this.activeWaypointIndex];
      if (wp) {
        const dist = Math.hypot(p.x - wp.x, p.y - wp.y);
        if (dist <= wp.radius + p.radius) {
          wp.reached = true;
          this.activeWaypointIndex++;
          if (window.soundEngine) window.soundEngine.playGemPickup();

          const moveHint = this.game.isTouchDevice ? 'JOYSTICK' : 'WASD';
          this.updateHudTask(`THRUSTERS [${moveHint}]`, `Reach beacons (${this.activeWaypointIndex}/3)`);

          if (this.activeWaypointIndex >= this.waypoints.length) {
            // Completed Step 1!
            setTimeout(() => this.showStepModal(2), 500);
          }
        }
      }
    }

    // Step 2 check: laser gate dash
    if (this.currentStep === 2 && this.laserGate && !this.laserGate.completed) {
      const p = this.game.player;
      if (p.y <= this.laserGate.targetY) {
        this.laserGate.completed = true;
        if (window.soundEngine) window.soundEngine.playLevelUp();
        setTimeout(() => this.showStepModal(3), 500);
      }
    }

    // Step 3 check: combat drones
    if (this.currentStep === 3) {
      const remaining = this.game.enemies.length;
      const killed = this.targetCountTotal - remaining;
      this.updateHudTask('RADAR & AUTO-FIRE', `Destroy targets (${killed}/${this.targetCountTotal})`);

      if (remaining === 0) {
        this.currentStep = 4;
        setTimeout(() => this.showStepModal(4), 600);
      }
    }

    // Step 4 check: triggered from upgrade selection
    if (this.currentStep === 4) {
      // Step 4 completed on modal dismissal, jumps to step 5
    }

    // Step 5 check: titan dummy destroyed
    if (this.currentStep === 5 && this.dummyTitan) {
      if (this.dummyTitan.hp <= 0 || !this.game.enemies.includes(this.dummyTitan)) {
        this.dummyTitan = null;
        if (window.soundEngine) window.soundEngine.playLevelUp();
        setTimeout(() => this.showStepModal(6), 800);
      }
    }
  }

  // ==========================================================================
  // CANVAS RENDER HOOK (Draws waypoints, laser gate, indicators)
  // ==========================================================================
  render(ctx) {
    if (!this.active) return;

    // Draw Waypoints in Step 1
    if (this.currentStep === 1 && this.waypoints.length > 0) {
      this.waypoints.forEach((wp, idx) => {
        if (wp.reached) return;
        const isCurrent = idx === this.activeWaypointIndex;
        ctx.save();
        ctx.translate(wp.x, wp.y);

        const pulse = 1 + Math.sin(performance.now() * 0.008) * 0.15;
        ctx.strokeStyle = isCurrent ? 'var(--neon-gold)' : 'rgba(0, 243, 255, 0.4)';
        ctx.lineWidth = isCurrent ? 3 : 1.5;
        ctx.shadowColor = isCurrent ? '#ffe600' : '#00f3ff';
        ctx.shadowBlur = isCurrent ? 18 : 6;

        ctx.beginPath();
        ctx.arc(0, 0, wp.radius * pulse, 0, Math.PI * 2);
        ctx.stroke();

        ctx.font = '700 13px "Orbitron", sans-serif';
        ctx.fillStyle = isCurrent ? '#ffe600' : '#00f3ff';
        ctx.textAlign = 'center';
        ctx.fillText(`BEACON [${wp.label}]`, 0, -wp.radius - 12);
        ctx.restore();
      });
    }

    // Draw Laser Gate in Step 2
    if (this.currentStep === 2 && this.laserGate && !this.laserGate.completed) {
      const g = this.laserGate;
      ctx.save();
      ctx.strokeStyle = '#ff0055';
      ctx.lineWidth = 6;
      ctx.shadowColor = '#ff0055';
      ctx.shadowBlur = 24;
      ctx.setLineDash([16, 8]);
      ctx.lineDashOffset = -performance.now() * 0.03;

      ctx.beginPath();
      ctx.moveTo(g.x1, g.y1);
      ctx.lineTo(g.x2, g.y2);
      ctx.stroke();

      ctx.font = '900 14px "Orbitron", sans-serif';
      ctx.fillStyle = '#ff0055';
      ctx.textAlign = 'center';
      ctx.fillText('⚠️ DANGER: HIGH VOLTAGE LASER WALL — DASH THROUGH ⚠️', (g.x1 + g.x2) / 2, g.y1 - 18);
      ctx.restore();
    }
  }
}

// Global registry
window.PilotAcademy = PilotAcademy;
