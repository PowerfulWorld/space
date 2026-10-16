// ============================================================================
// NEON OVERDRIVE // ENEMIES, SWARM AI & BOSS ARCHITECT
// ============================================================================

const ENEMY_TYPES = {
  neon_bit: {
    type: 'neon_bit',
    name: 'Neon Bit',
    hp: 35,
    speed: 155,
    radius: 12,
    damage: 12,
    xpVal: 10,
    color: '#00f3ff',
    score: 50,
    shape: 'triangle'
  },
  cyber_stalker: {
    type: 'cyber_stalker',
    name: 'Cyber Stalker',
    hp: 90,
    speed: 195,
    radius: 16,
    damage: 22,
    xpVal: 25,
    color: '#ff0055',
    score: 120,
    shape: 'diamond',
    dashCooldown: 3.2
  },
  heavy_cruiser: {
    type: 'heavy_cruiser',
    name: 'Heavy Mech-Cruiser',
    hp: 320,
    speed: 85,
    radius: 28,
    damage: 35,
    xpVal: 65,
    color: '#ffaa00',
    score: 300,
    shape: 'hexagon',
    shootCooldown: 2.4
  },
  phase_phantom: {
    type: 'phase_phantom',
    name: 'Phase Phantom',
    hp: 140,
    speed: 140,
    radius: 18,
    damage: 25,
    xpVal: 40,
    color: '#a020f0',
    score: 220,
    shape: 'star',
    teleportCooldown: 4.5
  },
  sniper_drone: {
    type: 'sniper_drone',
    name: 'Laser Sniper',
    hp: 110,
    speed: 95,
    radius: 17,
    damage: 40,
    xpVal: 45,
    color: '#ff0033',
    score: 260,
    shape: 'cross',
    snipeCooldown: 3.5
  },
  bomb_drone: {
    type: 'bomb_drone',
    name: 'Kamikaze Mine',
    hp: 60,
    speed: 215,
    radius: 15,
    damage: 50,
    xpVal: 30,
    color: '#ffff00',
    score: 150,
    shape: 'circle',
    explodesOnDeath: true
  }
};

const BOSS_CONFIGS = {
  giga_behemoth: {
    type: 'boss',
    id: 'giga_behemoth',
    name: 'GIGA-BEHEMOTH PRIME',
    subtitle: 'WAVE 1 DREADNOUGHT',
    hp: 5500,
    speed: 70,
    radius: 54,
    damage: 45,
    xpVal: 1500,
    color: '#ff007f',
    score: 5000,
    shape: 'boss_hex'
  },
  chrono_leviathan: {
    type: 'boss',
    id: 'chrono_leviathan',
    name: 'CHRONO LEVIATHAN',
    subtitle: 'WAVE 2 VOID ANOMALY',
    hp: 14000,
    speed: 85,
    radius: 65,
    damage: 60,
    xpVal: 3500,
    color: '#00f3ff',
    score: 12000,
    shape: 'boss_star'
  },
  nexus_architect: {
    type: 'boss',
    id: 'nexus_architect',
    name: 'THE NEXUS ARCHITECT',
    subtitle: 'SUPREME BULLET-HELL GOD',
    hp: 35000,
    speed: 90,
    radius: 80,
    damage: 75,
    xpVal: 10000,
    color: '#ffe600',
    score: 50000,
    shape: 'boss_nexus'
  }
};

class Enemy {
  constructor(typeConfig, x, y, waveMultiplier = 1.0) {
    this.type = typeConfig.type;
    this.name = typeConfig.name;
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.angle = 0;

    this.maxHp = Math.round(typeConfig.hp * waveMultiplier);
    this.hp = this.maxHp;
    this.baseSpeed = typeConfig.speed * (0.95 + Math.random() * 0.1);
    this.speed = this.baseSpeed;
    this.radius = typeConfig.radius;
    this.damage = Math.round(typeConfig.damage * Math.sqrt(waveMultiplier));
    this.xpVal = Math.round(typeConfig.xpVal * (1 + (waveMultiplier - 1) * 0.25));
    this.color = typeConfig.color;
    this.score = Math.round(typeConfig.score * waveMultiplier);
    this.shape = typeConfig.shape;

    this.isBoss = typeConfig.type === 'boss';
    this.bossId = typeConfig.id || null;
    this.subtitle = typeConfig.subtitle || '';

    // Status effects
    this.frozenTimer = 0;
    this.stunTimer = 0;
    this.flashTimer = 0; // Hit-flash white silhouette
    this.knockbackVx = 0;
    this.knockbackVy = 0;

    // AI & Special timers
    this.aiTimer = Math.random() * 2;
    this.specialTimer = 0;
    this.attackPhase = 0;
    this.isTelegraphing = false;
    this.telegraphAngle = 0;
    this.isDashing = false;
    this.teleportFade = 1.0;
  }

  takeDamage(amount, isCrit = false) {
    this.hp -= amount;
    this.flashTimer = 0.08;
    return this.hp <= 0;
  }

  applyFreeze(duration) {
    this.frozenTimer = Math.max(this.frozenTimer, duration);
  }

  applyKnockback(vx, vy) {
    if (this.isBoss) {
      this.knockbackVx += vx * 0.15;
      this.knockbackVy += vy * 0.15;
    } else {
      this.knockbackVx += vx;
      this.knockbackVy += vy;
    }
  }

  update(dt, player, bulletsArray, shockwavesArray) {
    // Flash timer
    if (this.flashTimer > 0) this.flashTimer -= dt;

    // Freeze & stun
    if (this.frozenTimer > 0) {
      this.frozenTimer -= dt;
      return; // Can't move or act while frozen!
    }
    if (this.stunTimer > 0) {
      this.stunTimer -= dt;
      return;
    }

    // Decay knockback
    this.x += this.knockbackVx * dt;
    this.y += this.knockbackVy * dt;
    this.knockbackVx *= Math.pow(0.01, dt);
    this.knockbackVy *= Math.pow(0.01, dt);

    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const dist = Math.hypot(dx, dy) || 1;
    this.angle = Math.atan2(dy, dx);

    this.aiTimer += dt;
    this.specialTimer += dt;

    // Type specific behaviors
    if (this.isBoss) {
      this.updateBossAI(dt, player, dist, dx, dy, bulletsArray, shockwavesArray);
    } else if (this.type === 'cyber_stalker') {
      this.updateStalkerAI(dt, player, dist, dx, dy);
    } else if (this.type === 'heavy_cruiser') {
      this.updateCruiserAI(dt, player, dist, dx, dy, bulletsArray);
    } else if (this.type === 'phase_phantom') {
      this.updatePhantomAI(dt, player, dist, dx, dy);
    } else if (this.type === 'sniper_drone') {
      this.updateSniperAI(dt, player, dist, dx, dy, bulletsArray);
    } else {
      // Standard swarm rush (neon_bit, bomb_drone)
      this.vx = (dx / dist) * this.speed;
      this.vy = (dy / dist) * this.speed;
      this.x += this.vx * dt;
      this.y += this.vy * dt;
    }
  }

  updateStalkerAI(dt, player, dist, dx, dy) {
    if (this.isDashing) {
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      if (this.specialTimer > 0.45) {
        this.isDashing = false;
        this.specialTimer = 0;
      }
    } else if (this.isTelegraphing) {
      // Aiming laser beam lock
      if (this.specialTimer > 0.6) {
        this.isTelegraphing = false;
        this.isDashing = true;
        this.specialTimer = 0;
        const dashSpeed = 480;
        this.vx = Math.cos(this.telegraphAngle) * dashSpeed;
        this.vy = Math.sin(this.telegraphAngle) * dashSpeed;
        if (window.soundEngine) window.soundEngine.playBladeSlice();
      }
    } else {
      // Normal approach
      if (dist < 260 && this.specialTimer > 3.0) {
        this.isTelegraphing = true;
        this.telegraphAngle = Math.atan2(dy, dx);
        this.specialTimer = 0;
      } else {
        this.vx = (dx / dist) * this.speed;
        this.vy = (dy / dist) * this.speed;
        this.x += this.vx * dt;
        this.y += this.vy * dt;
      }
    }
  }

  updateCruiserAI(dt, player, dist, dx, dy, bulletsArray) {
    // Keep medium distance
    if (dist > 300) {
      this.vx = (dx / dist) * this.speed;
      this.vy = (dy / dist) * this.speed;
    } else if (dist < 180) {
      this.vx = -(dx / dist) * this.speed * 0.8;
      this.vy = -(dy / dist) * this.speed * 0.8;
    } else {
      // Orbit player
      this.vx = (-dy / dist) * this.speed * 0.7;
      this.vy = (dx / dist) * this.speed * 0.7;
    }
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Bullet hell ring burst
    if (this.specialTimer > 2.6) {
      this.specialTimer = 0;
      const count = 10;
      for (let i = 0; i < count; i++) {
        const bAngle = this.angle + (i * (Math.PI * 2 / count));
        bulletsArray.push({
          x: this.x,
          y: this.y,
          vx: Math.cos(bAngle) * 220,
          vy: Math.sin(bAngle) * 220,
          radius: 6,
          color: '#ffaa00',
          damage: 18,
          life: 4.0,
          isEnemy: true
        });
      }
      if (window.soundEngine) window.soundEngine.playLaser(true);
    }
  }

  updatePhantomAI(dt, player, dist, dx, dy) {
    if (this.specialTimer > 4.5) {
      this.specialTimer = 0;
      // Teleport behind player!
      const offsetAngle = player.angle + Math.PI + (Math.random() - 0.5) * 0.8;
      const offsetDist = 120 + Math.random() * 60;
      this.x = player.x + Math.cos(offsetAngle) * offsetDist;
      this.y = player.y + Math.sin(offsetAngle) * offsetDist;
      this.teleportFade = 0.1;
      if (window.soundEngine) window.soundEngine.playTeslaArc();
    } else {
      if (this.teleportFade < 1.0) this.teleportFade = Math.min(1.0, this.teleportFade + dt * 2.5);
      this.vx = (dx / dist) * this.speed;
      this.vy = (dy / dist) * this.speed;
      this.x += this.vx * dt;
      this.y += this.vy * dt;
    }
  }

  updateSniperAI(dt, player, dist, dx, dy, bulletsArray) {
    // Keep high distance
    if (dist < 380) {
      this.vx = -(dx / dist) * this.speed;
      this.vy = -(dy / dist) * this.speed;
    } else if (dist > 550) {
      this.vx = (dx / dist) * this.speed;
      this.vy = (dy / dist) * this.speed;
    } else {
      this.vx = 0;
      this.vy = 0;
    }
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    if (this.isTelegraphing) {
      this.telegraphAngle = Math.atan2(dy, dx);
      if (this.specialTimer > 0.8) {
        this.isTelegraphing = false;
        this.specialTimer = 0;
        // High speed rail beam
        bulletsArray.push({
          x: this.x,
          y: this.y,
          vx: Math.cos(this.telegraphAngle) * 900,
          vy: Math.sin(this.telegraphAngle) * 900,
          radius: 5,
          length: 40,
          color: '#ff0033',
          damage: 42,
          life: 2.5,
          isEnemy: true,
          isBeam: true
        });
        if (window.soundEngine) window.soundEngine.playLaser(false);
      }
    } else if (this.specialTimer > 3.2) {
      this.isTelegraphing = true;
      this.specialTimer = 0;
    }
  }

  updateBossAI(dt, player, dist, dx, dy, bulletsArray, shockwavesArray) {
    // Boss moves smoothly towards arena center or player
    const targetSpeed = this.speed * (this.hp < this.maxHp * 0.4 ? 1.3 : 1.0);
    this.vx = (dx / dist) * targetSpeed;
    this.vy = (dy / dist) * targetSpeed;
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Cycle through multi-phase bullet hell attacks
    const cycleTime = this.hp < this.maxHp * 0.4 ? 1.6 : 2.2;
    if (this.specialTimer > cycleTime) {
      this.specialTimer = 0;
      this.attackPhase = (this.attackPhase + 1) % 4;

      if (this.bossId === 'giga_behemoth') {
        this.executeGigaBehemothPattern(player, bulletsArray, shockwavesArray);
      } else if (this.bossId === 'chrono_leviathan') {
        this.executeChronoLeviathanPattern(player, bulletsArray, shockwavesArray);
      } else if (this.bossId === 'nexus_architect') {
        this.executeNexusArchitectPattern(player, bulletsArray, shockwavesArray);
      }
    }
  }

  executeGigaBehemothPattern(player, bulletsArray, shockwavesArray) {
    if (this.attackPhase === 0) {
      // 16-way bullet blossom
      const count = 16;
      for (let i = 0; i < count; i++) {
        const ang = (i * (Math.PI * 2 / count)) + (this.aiTimer * 0.5);
        bulletsArray.push({
          x: this.x,
          y: this.y,
          vx: Math.cos(ang) * 260,
          vy: Math.sin(ang) * 260,
          radius: 8,
          color: '#ff007f',
          damage: 26,
          life: 5.0,
          isEnemy: true
        });
      }
      if (window.soundEngine) window.soundEngine.playLaser(true);
    } else if (this.attackPhase === 1) {
      // 3-spread aimed shotgun bursts
      for (let s = -2; s <= 2; s++) {
        const ang = this.angle + s * 0.16;
        bulletsArray.push({
          x: this.x,
          y: this.y,
          vx: Math.cos(ang) * 380,
          vy: Math.sin(ang) * 380,
          radius: 9,
          color: '#ffaa00',
          damage: 32,
          life: 4.0,
          isEnemy: true
        });
      }
      if (window.soundEngine) window.soundEngine.playMissileLaunch();
    } else if (this.attackPhase === 2) {
      // Shockwave stomp
      shockwavesArray.push({
        x: this.x,
        y: this.y,
        radius: 10,
        maxRadius: 360,
        speed: 450,
        color: '#ff007f',
        damage: 35,
        isEnemy: true
      });
      if (window.soundEngine) window.soundEngine.playExplosion(true);
    } else {
      // Spiral bullet storm
      const count = 12;
      for (let i = 0; i < count; i++) {
        const ang = (i * (Math.PI * 2 / count)) + (this.aiTimer * 1.5);
        bulletsArray.push({
          x: this.x,
          y: this.y,
          vx: Math.cos(ang) * 230,
          vy: Math.sin(ang) * 230,
          radius: 7,
          color: '#00f3ff',
          damage: 22,
          life: 4.5,
          isEnemy: true
        });
      }
    }
  }

  executeChronoLeviathanPattern(player, bulletsArray, shockwavesArray) {
    if (this.attackPhase === 0 || this.attackPhase === 2) {
      // Rotating double spiral of 24 bullets
      const count = 24;
      for (let i = 0; i < count; i++) {
        const ang = (i * (Math.PI * 2 / count)) + this.aiTimer * 2.0;
        bulletsArray.push({
          x: this.x,
          y: this.y,
          vx: Math.cos(ang) * 280,
          vy: Math.sin(ang) * 280,
          radius: 8,
          color: '#00f3ff',
          damage: 30,
          life: 5.0,
          isEnemy: true
        });
      }
      if (window.soundEngine) window.soundEngine.playLaser(true);
    } else if (this.attackPhase === 1) {
      // Homing void orbs
      for (let i = 0; i < 4; i++) {
        const ang = this.angle + (i - 1.5) * 0.4;
        bulletsArray.push({
          x: this.x,
          y: this.y,
          vx: Math.cos(ang) * 190,
          vy: Math.sin(ang) * 190,
          radius: 11,
          color: '#bd00ff',
          damage: 38,
          life: 6.0,
          isHoming: true,
          homingSpeed: 180,
          isEnemy: true
        });
      }
      if (window.soundEngine) window.soundEngine.playMissileLaunch();
    } else {
      // Chrono Stun Wave
      shockwavesArray.push({
        x: this.x,
        y: this.y,
        radius: 10,
        maxRadius: 420,
        speed: 520,
        color: '#00f3ff',
        damage: 40,
        isEnemy: true
      });
      if (window.soundEngine) window.soundEngine.playExplosion(true);
    }
  }

  executeNexusArchitectPattern(player, bulletsArray, shockwavesArray) {
    // Supreme Bullet Hell God: massive geometric bullet mandalas!
    const count = 32;
    for (let i = 0; i < count; i++) {
      const ang = (i * (Math.PI * 2 / count)) + Math.sin(this.aiTimer * 3.0) * 0.5;
      bulletsArray.push({
        x: this.x,
        y: this.y,
        vx: Math.cos(ang) * 270,
        vy: Math.sin(ang) * 270,
        radius: 8,
        color: i % 2 === 0 ? '#ffe600' : '#ff007f',
        damage: 35,
        life: 6.0,
        isEnemy: true
      });
    }

    if (this.attackPhase === 3) {
      // Quad shockwaves
      shockwavesArray.push({
        x: this.x,
        y: this.y,
        radius: 15,
        maxRadius: 500,
        speed: 600,
        color: '#ffe600',
        damage: 48,
        isEnemy: true
      });
      if (window.soundEngine) window.soundEngine.playOverdrive();
    } else {
      if (window.soundEngine) window.soundEngine.playLaser(true);
    }
  }
}

// Wave Spawner Class
class WaveManager {
  constructor() {
    this.gameTime = 0;
    this.currentWave = 1;
    this.spawnTimer = 0;
    this.bossSpawned = false;
    this.currentBoss = null;
  }

  reset() {
    this.gameTime = 0;
    this.currentWave = 1;
    this.spawnTimer = 0;
    this.bossSpawned = false;
    this.currentBoss = null;
  }

  update(dt, enemiesArray, player, arenaSize) {
    this.gameTime += dt;
    this.spawnTimer += dt;

    // Calculate wave intensity multiplier
    const waveMultiplier = 1.0 + (this.gameTime / 60) * 0.45;
    this.currentWave = 1 + Math.floor(this.gameTime / 45);

    // Dynamic spawn interval (gets faster as time progresses)
    const spawnInterval = Math.max(0.18, 1.4 - (this.gameTime / 180) * 0.9);

    if (this.spawnTimer >= spawnInterval) {
      this.spawnTimer = 0;
      this.spawnEnemyGroup(enemiesArray, player, arenaSize, waveMultiplier);
    }

    // Boss Timers
    // Boss 1: 120s (2 min)
    if (this.gameTime >= 120 && !this.boss1Spawned) {
      this.boss1Spawned = true;
      this.spawnBoss(BOSS_CONFIGS.giga_behemoth, enemiesArray, player, arenaSize, waveMultiplier);
    }
    // Boss 2: 240s (4 min)
    if (this.gameTime >= 240 && !this.boss2Spawned) {
      this.boss2Spawned = true;
      this.spawnBoss(BOSS_CONFIGS.chrono_leviathan, enemiesArray, player, arenaSize, waveMultiplier);
    }
    // Boss 3 (Final God): 360s (6 min)
    if (this.gameTime >= 360 && !this.boss3Spawned) {
      this.boss3Spawned = true;
      this.spawnBoss(BOSS_CONFIGS.nexus_architect, enemiesArray, player, arenaSize, waveMultiplier);
    }
  }

  spawnEnemyGroup(enemiesArray, player, arenaSize, waveMultiplier) {
    // Choose enemy type based on game time
    let typeKey = 'neon_bit';
    const roll = Math.random();

    if (this.gameTime < 30) {
      typeKey = 'neon_bit';
    } else if (this.gameTime < 75) {
      typeKey = roll < 0.65 ? 'neon_bit' : 'cyber_stalker';
    } else if (this.gameTime < 130) {
      if (roll < 0.45) typeKey = 'neon_bit';
      else if (roll < 0.75) typeKey = 'cyber_stalker';
      else if (roll < 0.90) typeKey = 'bomb_drone';
      else typeKey = 'heavy_cruiser';
    } else if (this.gameTime < 220) {
      if (roll < 0.30) typeKey = 'neon_bit';
      else if (roll < 0.55) typeKey = 'cyber_stalker';
      else if (roll < 0.75) typeKey = 'phase_phantom';
      else if (roll < 0.90) typeKey = 'sniper_drone';
      else typeKey = 'heavy_cruiser';
    } else {
      // High chaos mix
      if (roll < 0.25) typeKey = 'heavy_cruiser';
      else if (roll < 0.50) typeKey = 'phase_phantom';
      else if (roll < 0.70) typeKey = 'sniper_drone';
      else if (roll < 0.85) typeKey = 'cyber_stalker';
      else typeKey = 'bomb_drone';
    }

    const typeConfig = ENEMY_TYPES[typeKey];

    // Spawn just outside the player screen
    const spawnAngle = Math.random() * Math.PI * 2;
    const spawnDist = 650 + Math.random() * 200;
    const sx = Math.max(100, Math.min(arenaSize - 100, player.x + Math.cos(spawnAngle) * spawnDist));
    const sy = Math.max(100, Math.min(arenaSize - 100, player.y + Math.sin(spawnAngle) * spawnDist));

    enemiesArray.push(new Enemy(typeConfig, sx, sy, waveMultiplier));
  }

  spawnBoss(bossConfig, enemiesArray, player, arenaSize, waveMultiplier) {
    const spawnAngle = Math.random() * Math.PI * 2;
    const spawnDist = 550;
    const sx = Math.max(150, Math.min(arenaSize - 150, player.x + Math.cos(spawnAngle) * spawnDist));
    const sy = Math.max(150, Math.min(arenaSize - 150, player.y + Math.sin(spawnAngle) * spawnDist));

    const boss = new Enemy(bossConfig, sx, sy, waveMultiplier);
    enemiesArray.push(boss);
    this.currentBoss = boss;

    if (window.soundEngine) {
      window.soundEngine.playBossAlarm();
      window.soundEngine.setCombatState('boss');
    }

    // Trigger visual notification in HUD
    if (window.gameInstance) {
      window.gameInstance.showBossAlert(boss.name, boss.subtitle);
    }
  }
}

// Expose on window
window.Enemy = Enemy;
window.WaveManager = WaveManager;
window.ENEMY_TYPES = ENEMY_TYPES;
window.BOSS_CONFIGS = BOSS_CONFIGS;
