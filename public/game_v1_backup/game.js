// ============================================================================
// NEON OVERDRIVE // MAIN GAME CONTROLLER & SIMULATION
// ============================================================================

class NeonOverdrive {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.renderer = new CanvasRenderer(this.canvas);
    this.waveManager = new WaveManager();

    // Arena boundary size (massive square world)
    this.arenaSize = 3400;

    // Simulation state
    this.state = 'menu'; // 'menu', 'playing', 'paused', 'levelup', 'gameover', 'victory'
    this.lastTime = performance.now();
    this.gameTime = 0;
    this.score = 0;
    this.kills = 0;
    this.combo = 1;
    this.comboTimer = 0;
    this.maxCombo = 1;

    // Settings
    this.autoAim = true;

    // Entities
    this.player = this.createPlayer();
    this.enemies = [];
    this.playerBullets = [];
    this.enemyBullets = [];
    this.shockwaves = [];
    this.pickups = [];
    this.cryoMines = [];

    // Weapons & Passives Inventories
    // Format: { id, level, isEvolved, cooldownTimer, weaponConfig }
    this.equippedWeapons = [];
    this.equippedPassives = [];

    // Weapon Damage Statistics
    this.damageStats = {};

    // Input state
    this.keys = {};
    this.mouse = { x: 0, y: 0, worldX: 0, worldY: 0, isDown: false };
    this.gamepadIndex = null;

    // Audio context resumed flag
    this.audioStarted = false;

    // Pending level-ups queue
    this.levelQueue = 0;

    this.initInputs();
    this.initGamepads();
    this.setupInitialLoadout();

    // Start requestAnimationFrame loop
    requestAnimationFrame((t) => this.gameLoop(t));
  }

  createPlayer() {
    return {
      x: this.arenaSize / 2,
      y: this.arenaSize / 2,
      vx: 0,
      vy: 0,
      radius: 18,
      angle: 0,
      baseSpeed: 290,
      speed: 290,

      // Health & Shield
      maxHp: 100,
      hp: 100,
      hpRegen: 0.5,
      shieldCount: 0,
      maxShield: 0,
      shieldRechargeTimer: 0,
      shieldRechargeMax: 20,

      // Dash
      isDashing: false,
      dashTimer: 0,
      dashDuration: 0.22,
      dashCooldown: 2.8,
      dashCooldownTimer: 0,
      dashCharges: 1,
      maxDashCharges: 1,

      // Overdrive (Ultimate Mode)
      overdrive: 0,
      maxOverdrive: 100,
      isOverdrive: false,
      overdriveTimer: 0,
      overdriveDuration: 8.0,

      // Leveling
      level: 1,
      xp: 0,
      xpNeeded: 45,

      // Visuals & Effects
      flashTimer: 0,
      invulnerableTimer: 0,
      pickupRadius: 130,

      // Passives bonus multipliers
      damageMult: 1.0,
      cooldownMult: 1.0,
      critChance: 0.08,
      critMult: 1.5
    };
  }

  setupInitialLoadout() {
    this.equippedWeapons = [
      {
        id: 'pulse_blaster',
        level: 1,
        isEvolved: false,
        cooldownTimer: 0,
        config: WEAPONS_CONFIG.pulse_blaster
      }
    ];
    this.damageStats['pulse_blaster'] = 0;
  }

  initInputs() {
    window.addEventListener('keydown', (e) => {
      this.keys[e.code] = true;

      if (e.code === 'KeyP' || e.code === 'Escape') {
        this.togglePause();
      }
      if (e.code === 'Space') {
        this.triggerPlayerDash();
      }
      if (e.code === 'KeyE' || e.code === 'KeyF') {
        this.triggerOverdrive();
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
        this.triggerPlayerDash();
      }
    });

    window.addEventListener('mouseup', (e) => {
      if (e.button === 0) this.mouse.isDown = false;
    });

    window.addEventListener('contextmenu', (e) => e.preventDefault());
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

    // Left Stick Movement
    const deadzone = 0.2;
    if (Math.abs(pad.axes[0]) > deadzone) this.player.vx = pad.axes[0] * this.player.speed;
    if (Math.abs(pad.axes[1]) > deadzone) this.player.vy = pad.axes[1] * this.player.speed;

    // Right Stick Aiming
    if (Math.hypot(pad.axes[2], pad.axes[3]) > deadzone) {
      this.player.angle = Math.atan2(pad.axes[3], pad.axes[2]);
    }

    // Button A / Right Trigger: Dash
    if (pad.buttons[0].pressed || pad.buttons[7].pressed) {
      this.triggerPlayerDash();
    }
    // Button Y / Left Trigger: Overdrive
    if (pad.buttons[3].pressed || pad.buttons[6].pressed) {
      this.triggerOverdrive();
    }
    // Start button: Pause
    if (pad.buttons[9].pressed) {
      this.togglePause();
    }
  }

  startNewGame() {
    window.soundEngine.ensureContext();
    window.soundEngine.startMusic();

    this.player = this.createPlayer();
    this.enemies = [];
    this.playerBullets = [];
    this.enemyBullets = [];
    this.shockwaves = [];
    this.pickups = [];
    this.cryoMines = [];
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

    this.state = 'playing';
    this.updateHUD();

    document.getElementById('startMenu').classList.add('hidden');
    document.getElementById('gameOverModal').classList.add('hidden');
    document.getElementById('pauseMenu').classList.add('hidden');
    document.getElementById('levelUpModal').classList.add('hidden');
  }

  togglePause() {
    if (this.state === 'playing') {
      this.state = 'paused';
      document.getElementById('pauseMenu').classList.remove('hidden');
      this.renderPauseDetails();
    } else if (this.state === 'paused') {
      this.state = 'playing';
      document.getElementById('pauseMenu').classList.add('hidden');
      this.lastTime = performance.now();
    }
  }

  triggerPlayerDash() {
    if (this.state !== 'playing') return;
    if (this.player.isDashing || this.player.dashCooldownTimer > 0) return;

    this.player.isDashing = true;
    this.player.dashTimer = this.player.dashDuration;
    this.player.dashCooldownTimer = this.player.dashCooldown;
    this.player.invulnerableTimer = this.player.dashDuration + 0.05;

    // High velocity burst in movement or facing direction
    const dashAngle = (Math.hypot(this.player.vx, this.player.vy) > 10)
      ? Math.atan2(this.player.vy, this.player.vx)
      : this.player.angle;

    const dashSpeed = 820;
    this.player.vx = Math.cos(dashAngle) * dashSpeed;
    this.player.vy = Math.sin(dashAngle) * dashSpeed;

    this.renderer.camera.addTrauma(0.18);
    this.renderer.particles.spawnBurst(this.player.x, this.player.y, 16, '#00f3ff', 300, 0.4);

    if (window.soundEngine) window.soundEngine.playDash();
  }

  triggerOverdrive() {
    if (this.state !== 'playing') return;
    if (this.player.overdrive < this.player.maxOverdrive || this.player.isOverdrive) return;

    this.player.isOverdrive = true;
    this.player.overdriveTimer = this.player.overdriveDuration;
    this.player.overdrive = 0;
    this.player.invulnerableTimer = this.player.overdriveDuration;

    this.renderer.camera.addTrauma(0.45);
    this.renderer.triggerHitStop(0.08);

    // Blast shockwave pushing all enemies away
    this.shockwaves.push({
      x: this.player.x,
      y: this.player.y,
      radius: 10,
      maxRadius: 650,
      speed: 700,
      color: '#ffe600',
      damage: 150,
      isEnemy: false
    });

    if (window.soundEngine) {
      window.soundEngine.playOverdrive();
      window.soundEngine.setCombatState('overdrive');
    }
  }

  showBossAlert(name, subtitle) {
    const alertBox = document.getElementById('bossAlert');
    if (!alertBox) return;
    document.getElementById('bossAlertName').textContent = name;
    document.getElementById('bossAlertSub').textContent = subtitle;
    alertBox.classList.remove('hidden');
    alertBox.classList.add('flash-anim');
    setTimeout(() => {
      alertBox.classList.add('hidden');
    }, 4500);
  }

  // ==========================================
  // MAIN LOOP
  // ==========================================

  gameLoop(now) {
    requestAnimationFrame((t) => this.gameLoop(t));

    const dt = Math.min((now - this.lastTime) / 1000, 0.08);
    this.lastTime = now;

    // Convert mouse screen coordinates to world coordinates
    this.mouse.worldX = this.player.x + (this.mouse.x - window.innerWidth / 2) / this.renderer.camera.zoom;
    this.mouse.worldY = this.player.y + (this.mouse.y - window.innerHeight / 2) / this.renderer.camera.zoom;

    if (this.state === 'playing') {
      // Hit-stop freeze frame handling
      if (this.renderer.hitStopTimer > 0) {
        this.renderer.hitStopTimer -= dt;
      } else {
        this.updateSimulation(dt);
      }
    }

    this.render();
  }

  // ==========================================
  // SIMULATION UPDATE
  // ==========================================

  updateSimulation(dt) {
    this.gameTime += dt;

    // Combo timer decay
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) {
        this.combo = 1;
        this.updateHUDCombo();
      }
    }

    this.updatePlayer(dt);
    this.updateWeapons(dt);
    this.updateProjectiles(dt);
    this.updateEnemies(dt);
    this.updatePickups(dt);
    this.updateCryoMines(dt);
    this.updateShockwaves(dt);

    this.waveManager.update(dt, this.enemies, this.player, this.arenaSize);
    this.renderer.particles.update(dt);
    this.renderer.camera.update(dt, this.player, this.mouse.worldX, this.mouse.worldY, this.arenaSize, this.renderer.width, this.renderer.height);

    this.updateHUD();
    this.renderRadar();
  }

  updatePlayer(dt) {
    const p = this.player;

    // Invulnerability & Flash timers
    if (p.invulnerableTimer > 0) p.invulnerableTimer -= dt;
    if (p.flashTimer > 0) p.flashTimer -= dt;

    // Dash cooldown & duration
    if (p.dashCooldownTimer > 0) p.dashCooldownTimer -= dt;
    if (p.isDashing) {
      p.dashTimer -= dt;
      // Dash ghost particle trail
      this.renderer.particles.spawn(p.x, p.y, 0, 0, p.radius, '#00f3ff', 0.25, true, 0.9);
      if (p.dashTimer <= 0) {
        p.isDashing = false;
      }
    }

    // Overdrive duration
    if (p.isOverdrive) {
      p.overdriveTimer -= dt;
      // Golden aura sparks
      this.renderer.particles.spawn(
        p.x + (Math.random() - 0.5) * 30,
        p.y + (Math.random() - 0.5) * 30,
        (Math.random() - 0.5) * 60,
        (Math.random() - 0.5) * 60,
        3, '#ffe600', 0.4
      );
      if (p.overdriveTimer <= 0) {
        p.isOverdrive = false;
        if (window.soundEngine) {
          window.soundEngine.setCombatState(this.waveManager.currentBoss ? 'boss' : 'normal');
        }
      }
    }

    // Health Regeneration
    if (p.hp < p.maxHp && p.hpRegen > 0) {
      p.hp = Math.min(p.maxHp, p.hp + p.hpRegen * dt);
    }

    // Shield Recharge
    if (p.maxShield > 0 && p.shieldCount < p.maxShield) {
      p.shieldRechargeTimer += dt;
      if (p.shieldRechargeTimer >= p.shieldRechargeMax) {
        p.shieldRechargeTimer = 0;
        p.shieldCount++;
        this.renderer.particles.spawnBurst(p.x, p.y, 12, '#00f3ff', 180, 0.4);
      }
    }

    // Input Movement
    if (!p.isDashing) {
      let mx = 0;
      let my = 0;
      if (this.keys['KeyW'] || this.keys['ArrowUp']) my -= 1;
      if (this.keys['KeyS'] || this.keys['ArrowDown']) my += 1;
      if (this.keys['KeyA'] || this.keys['ArrowLeft']) mx -= 1;
      if (this.keys['KeyD'] || this.keys['ArrowRight']) mx += 1;

      const len = Math.hypot(mx, my);
      if (len > 0) {
        p.vx = (mx / len) * p.speed;
        p.vy = (my / len) * p.speed;
      } else {
        // Friction slowdown
        p.vx *= Math.pow(0.001, dt);
        p.vy *= Math.pow(0.001, dt);
      }
    }

    this.updateGamepadInput();

    // Move player
    p.x += p.vx * dt;
    p.y += p.vy * dt;

    // Arena boundary clamp
    p.x = Math.max(p.radius, Math.min(this.arenaSize - p.radius, p.x));
    p.y = Math.max(p.radius, Math.min(this.arenaSize - p.radius, p.y));

    // Player Aim Angle
    if (this.autoAim) {
      const nearest = this.getNearestEnemy(p.x, p.y, 650);
      if (nearest) {
        const targetAng = Math.atan2(nearest.y - p.y, nearest.x - p.x);
        p.angle = targetAng;
      } else if (Math.hypot(p.vx, p.vy) > 10) {
        p.angle = Math.atan2(p.vy, p.vx);
      }
    } else {
      p.angle = Math.atan2(this.mouse.worldY - p.y, this.mouse.worldX - p.x);
    }
  }

  // ==========================================
  // WEAPONS LOGIC & FIRING
  // ==========================================

  updateWeapons(dt) {
    const p = this.player;
    const cooldownRate = p.isOverdrive ? 3.0 : (1.0 / p.cooldownMult);

    this.equippedWeapons.forEach((w) => {
      w.cooldownTimer -= dt * cooldownRate;

      const stats = w.isEvolved ? w.config.evolution : w.config.levels[w.level - 1];

      // 1. PULSE BLASTER / TACHYON GATLING
      if (w.id === 'pulse_blaster') {
        if (w.cooldownTimer <= 0) {
          w.cooldownTimer = stats.cooldown;
          this.firePulseBlaster(w, stats);
        }
      }

      // 2. VOID MISSILES / APOCALYPSE CLUSTER
      if (w.id === 'void_missiles') {
        if (w.cooldownTimer <= 0) {
          w.cooldownTimer = stats.cooldown;
          this.fireVoidMissiles(w, stats);
        }
      }

      // 3. TESLA ARC / STORM GOD
      if (w.id === 'tesla_arc') {
        if (w.cooldownTimer <= 0) {
          w.cooldownTimer = stats.cooldown;
          this.fireTeslaArc(w, stats);
        }
      }

      // 4. CRYO MINES / ABSOLUTE ZERO
      if (w.id === 'cryo_mines') {
        if (w.cooldownTimer <= 0) {
          w.cooldownTimer = stats.cooldown;
          this.dropCryoMine(w, stats);
        }
      }

      // 5. NEON BLADE / CHRONO STORM
      if (w.id === 'neon_blade') {
        if (w.cooldownTimer <= 0) {
          w.cooldownTimer = stats.cooldown;
          this.swingNeonBlade(w, stats);
        }
      }

      // 6. PLASMA ORBS / SINGULARITY VORTEX (Continuous orbital)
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

  fireTeslaArc(weapon, stats) {
    const p = this.player;
    const candidates = this.getEnemiesInRange(p.x, p.y, stats.range);
    if (candidates.length === 0) return;

    let chainsLeft = stats.chains;
    let currentX = p.x;
    let currentY = p.y;
    const struckSet = new Set();

    while (chainsLeft > 0) {
      let closest = null;
      let closestDist = Infinity;

      for (let enemy of candidates) {
        if (struckSet.has(enemy)) continue;
        const d = Math.hypot(enemy.x - currentX, enemy.y - currentY);
        if (d < closestDist) {
          closestDist = d;
          closest = enemy;
        }
      }

      if (!closest) break;
      struckSet.add(closest);

      // Deal damage
      const isCrit = Math.random() < p.critChance;
      const dmg = Math.round(stats.damage * p.damageMult * (isCrit ? p.critMult : 1));
      this.damageEnemy(closest, dmg, isCrit, weapon.id);
      closest.stunTimer = 0.25;

      // Draw lightning bolt beam particles
      this.renderer.particles.spawnBurst(closest.x, closest.y, 8, '#00e1ff', 180, 0.3);

      currentX = closest.x;
      currentY = closest.y;
      chainsLeft--;
    }

    if (struckSet.size > 0 && window.soundEngine) {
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

    // Deflect enemy bullets if evolved
    if (stats.deflectsBullets) {
      for (let i = this.enemyBullets.length - 1; i >= 0; i--) {
        const b = this.enemyBullets[i];
        if (Math.hypot(b.x - p.x, b.y - p.y) < stats.range) {
          this.renderer.particles.spawnBurst(b.x, b.y, 6, '#00ffff', 180, 0.2);
          this.enemyBullets.splice(i, 1);
        }
      }
    }

    let hitAny = false;
    for (let enemy of candidates) {
      const angleToEnemy = Math.atan2(enemy.y - p.y, enemy.x - p.x);
      let diff = Math.abs(angleToEnemy - p.angle);
      if (diff > Math.PI) diff = Math.PI * 2 - diff;

      if (diff <= stats.arc / 2) {
        hitAny = true;
        const isCrit = Math.random() < p.critChance;
        const dmg = Math.round(stats.damage * p.damageMult * (isCrit ? p.critMult : 1));
        this.damageEnemy(enemy, dmg, isCrit, weapon.id);
        enemy.applyKnockback(Math.cos(angleToEnemy) * 350, Math.sin(angleToEnemy) * 350);
        this.renderer.particles.spawnBurst(enemy.x, enemy.y, 8, weapon.isEvolved ? '#00ffff' : '#ff00aa', 220, 0.3);
      }
    }

    this.renderer.particles.spawnBurst(p.x, p.y, 14, weapon.isEvolved ? '#00ffff' : '#ff00aa', 240, 0.25);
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

    for (let i = 0; i < count; i++) {
      const a = weapon.orbitAngle + (i * Math.PI * 2) / count;
      const ox = p.x + Math.cos(a) * radius;
      const oy = p.y + Math.sin(a) * radius;

      // Orbit particles
      this.renderer.particles.spawn(ox, oy, 0, 0, weapon.isEvolved ? 7 : 4, weapon.isEvolved ? '#00ffea' : '#bd00ff', 0.15);

      // Gravitational pull if evolved
      if (stats.pullForce) {
        for (let enemy of this.enemies) {
          const edx = ox - enemy.x;
          const edy = oy - enemy.y;
          const edist = Math.hypot(edx, edy);
          if (edist < 140 && edist > 10) {
            enemy.applyKnockback((edx / edist) * stats.pullForce, (edy / edist) * stats.pullForce);
          }
        }
      }

      // Hit detection
      if (weapon.lastHitTimer <= 0) {
        for (let enemy of this.enemies) {
          if (Math.hypot(enemy.x - ox, enemy.y - oy) < enemy.radius + 18) {
            const isCrit = Math.random() < p.critChance;
            const dmg = Math.round(stats.damage * p.damageMult * (isCrit ? p.critMult : 1));
            this.damageEnemy(enemy, dmg, isCrit, weapon.id);
            this.renderer.particles.spawnBurst(ox, oy, 6, '#bd00ff', 160, 0.2);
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

    // Player Bullets
    for (let i = this.playerBullets.length - 1; i >= 0; i--) {
      const b = this.playerBullets[i];
      b.life -= dt;

      // Homing missile steering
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
        // Missile smoke
        this.renderer.particles.spawn(b.x, b.y, (Math.random() - 0.5) * 30, (Math.random() - 0.5) * 30, 2.5, '#ffaa00', 0.25);
      }

      b.x += b.vx * dt;
      b.y += b.vy * dt;

      // Collision with enemies
      for (let enemy of this.enemies) {
        if (b.hitList && b.hitList.has(enemy)) continue;

        if (Math.hypot(enemy.x - b.x, enemy.y - b.y) < enemy.radius + b.radius) {
          if (b.isMissile) {
            // Missile Explosion AOE
            this.explodeMissile(b);
            b.life = 0;
            break;
          } else {
            // Direct Hit
            const isCrit = Math.random() < p.critChance;
            const finalDmg = Math.round(b.damage * (isCrit ? p.critMult : 1));
            this.damageEnemy(enemy, finalDmg, isCrit, b.weaponId);

            if (b.hitList) b.hitList.add(enemy);
            b.pierce--;
            this.renderer.particles.spawnBurst(b.x, b.y, 6, b.color, 180, 0.25);

            if (b.pierce <= 0) {
              b.life = 0;
              break;
            }
          }
        }
      }

      if (b.life <= 0 || b.x < 0 || b.x > this.arenaSize || b.y < 0 || b.y > this.arenaSize) {
        this.playerBullets.splice(i, 1);
      }
    }

    // Enemy Bullets
    for (let i = this.enemyBullets.length - 1; i >= 0; i--) {
      const b = this.enemyBullets[i];
      b.life -= dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;

      // Check hit with player
      if (Math.hypot(p.x - b.x, p.y - b.y) < p.radius + b.radius) {
        this.damagePlayer(b.damage);
        this.renderer.particles.spawnBurst(b.x, b.y, 8, b.color, 200, 0.3);
        this.enemyBullets.splice(i, 1);
        continue;
      }

      if (b.life <= 0 || b.x < 0 || b.x > this.arenaSize || b.y < 0 || b.y > this.arenaSize) {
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

    // Damage all enemies in blast radius
    for (let enemy of this.enemies) {
      const dist = Math.hypot(enemy.x - b.x, enemy.y - b.y);
      if (dist < b.blastRadius + enemy.radius) {
        const falloff = 1 - (dist / (b.blastRadius + enemy.radius)) * 0.4;
        const isCrit = Math.random() < this.player.critChance;
        const dmg = Math.round(b.damage * falloff * (isCrit ? this.player.critMult : 1));
        this.damageEnemy(enemy, dmg, isCrit, b.weaponId);
      }
    }

    // Secondary Cluster Bomblets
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
    for (let i = this.cryoMines.length - 1; i >= 0; i--) {
      const m = this.cryoMines[i];
      m.life -= dt;

      // Check trigger with enemies
      for (let enemy of this.enemies) {
        if (Math.hypot(enemy.x - m.x, enemy.y - m.y) < m.radius + enemy.radius) {
          // Detonate mine!
          this.shockwaves.push({
            x: m.x,
            y: m.y,
            radius: 10,
            maxRadius: m.radius,
            speed: 350,
            color: '#00aaff',
            damage: 0
          });

          this.renderer.particles.spawnBurst(m.x, m.y, 24, '#00aaff', 280, 0.5);
          if (window.soundEngine) window.soundEngine.playCryoFreeze();

          for (let e of this.enemies) {
            if (Math.hypot(e.x - m.x, e.y - m.y) < m.radius + e.radius) {
              e.applyFreeze(m.freezeTime);
              this.damageEnemy(e, m.damage, false, m.weaponId);
            }
          }

          this.cryoMines.splice(i, 1);
          break;
        }
      }

      if (m.life <= 0) {
        this.cryoMines.splice(i, 1);
      }
    }
  }

  updateShockwaves(dt) {
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.radius += sw.speed * dt;

      // Enemy shockwave hitting player
      if (sw.isEnemy && Math.hypot(this.player.x - sw.x, this.player.y - sw.y) < sw.radius) {
        this.damagePlayer(sw.damage);
      }

      if (sw.radius >= sw.maxRadius) {
        this.shockwaves.splice(i, 1);
      }
    }
  }

  updateEnemies(dt) {
    const p = this.player;

    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      e.update(dt, p, this.enemyBullets, this.shockwaves);

      // Contact damage with player
      if (Math.hypot(p.x - e.x, p.y - e.y) < p.radius + e.radius) {
        this.damagePlayer(e.damage);
      }

      // Check death
      if (e.hp <= 0) {
        this.killEnemy(e, i);
      }
    }
  }

  damageEnemy(enemy, amount, isCrit, weaponId) {
    const isDead = enemy.takeDamage(amount, isCrit);

    // Track DPS and damage statistics
    if (weaponId) {
      this.damageStats[weaponId] = (this.damageStats[weaponId] || 0) + amount;
    }

    // Spawn floating damage text with crit style
    const textColor = isCrit ? '#ffe600' : (weaponId === 'plasma_orbs' ? '#bd00ff' : '#00f3ff');
    this.renderer.particles.spawnDamageText(enemy.x, enemy.y - enemy.radius, `${amount}${isCrit ? '!' : ''}`, textColor, isCrit);

    // Crunch feel on crits or massive hits
    if (isCrit || enemy.isBoss) {
      this.renderer.triggerHitStop(0.035);
      this.renderer.camera.addTrauma(0.08);
    }
  }

  killEnemy(enemy, index) {
    this.enemies.splice(index, 1);
    this.kills++;

    // Increment combo
    this.combo++;
    this.comboTimer = 3.5;
    if (this.combo > this.maxCombo) this.maxCombo = this.combo;

    // Overdrive charge
    const chargeVal = enemy.isBoss ? 40 : (enemy.type === 'heavy_cruiser' ? 8 : 2);
    this.player.overdrive = Math.min(this.player.maxOverdrive, this.player.overdrive + chargeVal);

    // Score
    this.score += enemy.score * this.combo;

    // Death explosion
    this.renderer.particles.spawnBurst(enemy.x, enemy.y, enemy.isBoss ? 60 : 16, enemy.color, enemy.isBoss ? 450 : 220, 0.6);
    if (enemy.isBoss) {
      this.renderer.camera.addTrauma(0.4);
      if (window.soundEngine) window.soundEngine.playExplosion(true);
    }

    // Chain kamikaze explosion
    if (enemy.type === 'bomb_drone') {
      this.explodeBombDrone(enemy);
    }

    // Drop XP Gem
    this.pickups.push({
      x: enemy.x,
      y: enemy.y,
      val: enemy.xpVal,
      type: 'xp'
    });

    // Random item drop chance (Heal, EMP Bomb, Magnet)
    const roll = Math.random();
    if (roll < 0.035) {
      this.pickups.push({ x: enemy.x + 20, y: enemy.y, type: 'heal' });
    } else if (roll < 0.055) {
      this.pickups.push({ x: enemy.x + 20, y: enemy.y, type: 'bomb' });
    } else if (roll < 0.075) {
      this.pickups.push({ x: enemy.x + 20, y: enemy.y, type: 'magnet' });
    }

    // Boss defeat check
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

    // Damage enemies nearby
    for (let e of this.enemies) {
      if (Math.hypot(e.x - drone.x, e.y - drone.y) < 160 + e.radius) {
        this.damageEnemy(e, 85, true, 'bomb');
      }
    }
    if (window.soundEngine) window.soundEngine.playExplosion(false);
  }

  damagePlayer(amount) {
    const p = this.player;
    if (p.invulnerableTimer > 0 || p.isDashing || p.isOverdrive) return;

    // Check Nova Aegis Shield
    if (p.shieldCount > 0) {
      p.shieldCount--;
      p.invulnerableTimer = 0.6;
      this.renderer.camera.addTrauma(0.18);
      this.renderer.particles.spawnBurst(p.x, p.y, 20, '#00f3ff', 260, 0.4);
      if (window.soundEngine) window.soundEngine.playTeslaArc();
      return;
    }

    p.hp -= amount;
    p.flashTimer = 0.12;
    p.invulnerableTimer = 0.5;

    this.renderer.camera.addTrauma(0.35);
    this.renderer.triggerHitStop(0.05);
    this.renderer.particles.spawnBurst(p.x, p.y, 16, '#ff0055', 280, 0.4);

    if (window.soundEngine) window.soundEngine.playHurt();

    if (p.hp <= 0) {
      p.hp = 0;
      this.triggerGameOver();
    }
  }

  updatePickups(dt) {
    const p = this.player;

    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const item = this.pickups[i];
      const dist = Math.hypot(p.x - item.x, p.y - item.y);

      // Vacuum attraction
      if (dist < p.pickupRadius) {
        const pullSpeed = (1 - dist / p.pickupRadius) * 580 + 200;
        item.x += ((p.x - item.x) / dist) * pullSpeed * dt;
        item.y += ((p.y - item.y) / dist) * pullSpeed * dt;
      }

      // Collect item
      if (dist < p.radius + 14) {
        if (item.type === 'xp') {
          this.gainXP(item.val);
          if (window.soundEngine) window.soundEngine.playGemPickup();
        } else if (item.type === 'heal') {
          p.hp = Math.min(p.maxHp, p.hp + p.maxHp * 0.4);
          this.renderer.particles.spawnBurst(p.x, p.y, 18, '#00ff66', 220, 0.4);
          if (window.soundEngine) window.soundEngine.playLevelUp();
        } else if (item.type === 'bomb') {
          this.detonateScreenEMP();
        } else if (item.type === 'magnet') {
          this.activateMagnetVacuum();
        }

        this.pickups.splice(i, 1);
      }
    }
  }

  gainXP(amount) {
    const p = this.player;
    p.xp += amount;
    if (p.xp >= p.xpNeeded) {
      p.xp -= p.xpNeeded;
      p.level++;
      p.xpNeeded = Math.round(45 + Math.pow(p.level, 1.55) * 32);
      this.triggerLevelUp();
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
    // Suck all gems towards player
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
    if (window.soundEngine) window.soundEngine.playLevelUp();

    this.state = 'levelup';
    const modal = document.getElementById('levelUpModal');
    modal.classList.remove('hidden');

    const cardsContainer = document.getElementById('upgradeCards');
    cardsContainer.innerHTML = '';

    const choices = this.generateUpgradeChoices();

    choices.forEach((choice) => {
      const card = document.createElement('div');
      card.className = `upgrade-card ${choice.tier}`;
      card.innerHTML = `
        <div class="card-glow"></div>
        <div class="card-header">
          <span class="card-icon">${choice.icon}</span>
          <span class="card-tier">${choice.tier.toUpperCase()}</span>
        </div>
        <div class="card-title">${choice.name}</div>
        <div class="card-level">${choice.isEvolution ? 'EVOLUTION AVAILABLE' : (choice.isNew ? 'NEW ITEM' : `LEVEL ${choice.level}`)}</div>
        <div class="card-desc">${choice.desc}</div>
        <button class="select-btn">SELECT UPGRADE</button>
      `;

      card.addEventListener('mouseenter', () => {
        if (window.soundEngine) window.soundEngine.playUIHover();
      });

      card.addEventListener('click', () => {
        if (window.soundEngine) window.soundEngine.playUIClick();
        this.applyUpgrade(choice);
        modal.classList.add('hidden');
        this.state = 'playing';
        this.lastTime = performance.now();
      });

      cardsContainer.appendChild(card);
    });
  }

  generateUpgradeChoices() {
    const choices = [];

    // 1. Check available Evolutions first
    this.equippedWeapons.forEach((w) => {
      if (!w.isEvolved && w.level >= 5) {
        const reqPassive = w.config.requiredPassive;
        const hasPassive = this.equippedPassives.some((p) => p.id === reqPassive);
        if (hasPassive) {
          choices.push({
            type: 'evolution',
            weaponId: w.id,
            name: w.config.evoName,
            icon: w.config.icon,
            tier: 'legendary',
            desc: w.config.evolution.desc,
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
          name: w.config.name,
          icon: w.config.icon,
          tier: 'rare',
          level: w.level + 1,
          desc: nextStats.desc,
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
          name: p.config.name,
          icon: p.config.icon,
          tier: 'rare',
          level: p.level + 1,
          desc: nextStats.text,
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
            name: cfg.name,
            icon: cfg.icon,
            tier: 'epic',
            level: 1,
            desc: cfg.levels[0].desc,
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
            name: cfg.name,
            icon: cfg.icon,
            tier: 'common',
            level: 1,
            desc: cfg.levels[0].text,
            isNew: true
          });
        }
      });
    }

    // Shuffle and pick 3-4 options
    choices.sort(() => Math.random() - 0.5);
    return choices.slice(0, 3);
  }

  applyUpgrade(choice) {
    if (choice.type === 'evolution') {
      const w = this.equippedWeapons.find((ew) => ew.id === choice.weaponId);
      if (w) {
        w.isEvolved = true;
        this.renderer.particles.spawnBurst(this.player.x, this.player.y, 40, '#ffe600', 380, 0.6);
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
    }
  }

  recalculatePassiveStats() {
    const p = this.player;

    // Reset baseline
    p.speed = p.baseSpeed;
    p.damageMult = 1.0;
    p.cooldownMult = 1.0;
    p.pickupRadius = 130;
    p.maxHp = 100;
    p.hpRegen = 0.5;
    p.critChance = 0.08;
    p.critMult = 1.5;
    p.maxShield = 0;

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
        p.speed += p.baseSpeed * stats.speed;
        p.maxDashCharges = 1 + stats.extraDash;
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

  triggerGameOver() {
    this.state = 'gameover';
    if (window.soundEngine) window.soundEngine.stopMusic();

    document.getElementById('gameOverModal').classList.remove('hidden');
    document.getElementById('gameOverTitle').textContent = 'SYSTEM OVERRIDE // DEFEAT';
    this.populateEndgameStats();
  }

  triggerVictory() {
    this.state = 'victory';
    if (window.soundEngine) window.soundEngine.playLevelUp();

    document.getElementById('gameOverModal').classList.remove('hidden');
    document.getElementById('gameOverTitle').textContent = 'NEXUS LIBERATED // VICTORY';
    this.populateEndgameStats();
  }

  populateEndgameStats() {
    document.getElementById('statScore').textContent = this.score.toLocaleString();
    document.getElementById('statTime').textContent = this.formatTime(this.gameTime);
    document.getElementById('statKills').textContent = this.kills.toLocaleString();
    document.getElementById('statCombo').textContent = `x${this.maxCombo}`;

    // Damage Breakdown by weapon
    const breakdownEl = document.getElementById('weaponBreakdown');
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

    // Save high score in localStorage
    const saved = parseInt(localStorage.getItem('neon_overdrive_high_score') || '0', 10);
    if (this.score > saved) {
      localStorage.setItem('neon_overdrive_high_score', this.score.toString());
      document.getElementById('highScoreNotice').textContent = '🎉 NEW HIGH SCORE!';
    } else {
      document.getElementById('highScoreNotice').textContent = `BEST SCORE: ${saved.toLocaleString()}`;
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

    // 1. Synthwave Floor Grid
    this.renderer.renderSynthwaveFloor(this.arenaSize);

    // 2. Cryo Mines
    this.cryoMines.forEach((m) => {
      ctx.save();
      ctx.strokeStyle = '#00aaff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    });

    // 3. Shockwaves
    this.shockwaves.forEach((sw) => this.renderer.renderShockwave(sw));

    // 4. Pickups & Gems
    this.pickups.forEach((p) => this.renderer.renderPickup(p));

    // 5. Enemies
    this.enemies.forEach((e) => this.renderer.renderEnemy(e));

    // 6. Projectiles
    this.playerBullets.forEach((b) => this.renderer.renderBullet(b));
    this.enemyBullets.forEach((b) => this.renderer.renderBullet(b));

    // 7. Player
    this.renderer.renderPlayer(this.player);

    // 8. Particles
    this.renderer.particles.render(ctx);

    ctx.restore();

    // 9. CRT Scanlines & Post-Processing
    this.renderer.renderPostProcess();
  }

  renderRadar() {
    const radar = document.getElementById('radarCanvas');
    if (!radar) return;
    const rctx = radar.getContext('2d');
    rctx.clearRect(0, 0, radar.width, radar.height);

    const scale = radar.width / this.arenaSize;

    // Arena boundary
    rctx.strokeStyle = 'rgba(0, 243, 255, 0.4)';
    rctx.lineWidth = 1;
    rctx.strokeRect(0, 0, radar.width, radar.height);

    // Pickups (Purple/Cyan dots)
    this.pickups.forEach((p) => {
      rctx.fillStyle = 'rgba(0, 243, 255, 0.5)';
      rctx.fillRect(p.x * scale, p.y * scale, 2, 2);
    });

    // Enemies (Red/Pink dots)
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

    // Player (Bright Cyan dot with direction line)
    rctx.fillStyle = '#00f3ff';
    rctx.beginPath();
    rctx.arc(this.player.x * scale, this.player.y * scale, 3, 0, Math.PI * 2);
    rctx.fill();
  }

  updateHUD() {
    const p = this.player;

    // HP Bar
    const hpPct = Math.max(0, (p.hp / p.maxHp) * 100);
    const hpBar = document.getElementById('hudHpBar');
    const hpText = document.getElementById('hudHpText');
    if (hpBar) hpBar.style.width = `${hpPct}%`;
    if (hpText) hpText.textContent = `${Math.ceil(p.hp)} / ${p.maxHp}`;

    // Shield Badge
    const shieldEl = document.getElementById('hudShield');
    if (shieldEl) {
      shieldEl.textContent = p.shieldCount > 0 ? `🛡️ x${p.shieldCount}` : '';
    }

    // XP Bar & Level
    const xpPct = Math.min(100, (p.xp / p.xpNeeded) * 100);
    const xpBar = document.getElementById('hudXpBar');
    const lvlText = document.getElementById('hudLevel');
    if (xpBar) xpBar.style.width = `${xpPct}%`;
    if (lvlText) lvlText.textContent = `LVL ${p.level}`;

    // Overdrive Gauge
    const odPct = Math.min(100, (p.overdrive / p.maxOverdrive) * 100);
    const odBar = document.getElementById('hudOverdriveBar');
    const odLabel = document.getElementById('hudOverdriveLabel');
    if (odBar) {
      odBar.style.width = `${odPct}%`;
      if (p.isOverdrive) {
        odBar.classList.add('overdrive-active');
        odLabel.textContent = `OVERDRIVE ACTIVE [${p.overdriveTimer.toFixed(1)}s]`;
      } else if (p.overdrive >= p.maxOverdrive) {
        odBar.classList.add('overdrive-ready');
        odLabel.textContent = 'READY! PRESS [E]';
      } else {
        odBar.classList.remove('overdrive-active', 'overdrive-ready');
        odLabel.textContent = `OVERDRIVE ${Math.floor(odPct)}%`;
      }
    }

    // Time & Kills
    const timeEl = document.getElementById('hudTime');
    const killsEl = document.getElementById('hudKills');
    if (timeEl) timeEl.textContent = this.formatTime(this.gameTime);
    if (killsEl) killsEl.textContent = `${this.kills} KILLS`;

    // Inventory icons in HUD
    this.renderInventoryHUD();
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

  // ==========================================
  // UTILITIES
  // ==========================================

  getNearestEnemy(x, y, maxRange = Infinity) {
    let nearest = null;
    let minDist = maxRange;
    for (let e of this.enemies) {
      const d = Math.hypot(e.x - x, e.y - y);
      if (d < minDist) {
        minDist = d;
        nearest = e;
      }
    }
    return nearest;
  }

  getEnemiesInRange(x, y, range) {
    return this.enemies.filter((e) => Math.hypot(e.x - x, e.y - y) <= range + e.radius);
  }

  formatTime(seconds) {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }
}

// Window load bootstrap
window.addEventListener('DOMContentLoaded', () => {
  window.gameInstance = new NeonOverdrive();
});
