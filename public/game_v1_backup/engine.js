// ============================================================================
// NEON OVERDRIVE // HIGH PERFORMANCE 2D VECTOR CANVAS ENGINE
// 60-120 FPS, Kinetic Physics, Trauma-Based Screen Shake, Synthwave 3D Grid
// ============================================================================

class Particle {
  constructor() {
    this.active = false;
    this.x = 0;
    this.y = 0;
    this.vx = 0;
    this.vy = 0;
    this.radius = 2;
    this.color = '#00f3ff';
    this.alpha = 1.0;
    this.life = 1.0;
    this.maxLife = 1.0;
    this.friction = 0.96;
    this.isAdditive = true;
    this.text = null;
    this.isCrit = false;
  }

  init(x, y, vx, vy, radius, color, life, isAdditive = true, friction = 0.96) {
    this.active = true;
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.radius = radius;
    this.color = color;
    this.life = life;
    this.maxLife = life;
    this.alpha = 1.0;
    this.isAdditive = isAdditive;
    this.friction = friction;
    this.text = null;
  }

  initText(x, y, text, color, isCrit = false) {
    this.active = true;
    this.x = x + (Math.random() - 0.5) * 16;
    this.y = y;
    this.vx = (Math.random() - 0.5) * 45;
    this.vy = isCrit ? -110 : -75;
    this.radius = 0;
    this.color = color;
    this.life = 0.75;
    this.maxLife = 0.75;
    this.alpha = 1.0;
    this.isAdditive = false;
    this.friction = 0.98;
    this.text = text;
    this.isCrit = isCrit;
  }

  update(dt) {
    if (!this.active) return;
    this.life -= dt;
    if (this.life <= 0) {
      this.active = false;
      return;
    }
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.vx *= Math.pow(this.friction, dt * 60);
    this.vy *= Math.pow(this.friction, dt * 60);
    this.alpha = Math.max(0, this.life / this.maxLife);
  }

  render(ctx) {
    if (!this.active) return;
    ctx.save();
    ctx.globalAlpha = this.alpha;
    if (this.isAdditive) {
      ctx.globalCompositeOperation = 'lighter';
    }

    if (this.text) {
      // Floating damage number
      ctx.font = this.isCrit ? '900 18px "Orbitron", sans-serif' : '700 13px "Orbitron", sans-serif';
      ctx.fillStyle = this.color;
      ctx.shadowColor = this.color;
      ctx.shadowBlur = this.isCrit ? 12 : 6;
      ctx.textAlign = 'center';
      ctx.fillText(this.text, this.x, this.y);
    } else {
      ctx.fillStyle = this.color;
      ctx.shadowColor = this.color;
      ctx.shadowBlur = this.radius * 2;
      ctx.beginPath();
      ctx.arc(this.x, this.y, Math.max(0.8, this.radius * this.alpha), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

class ParticlePool {
  constructor(size = 2000) {
    this.pool = [];
    for (let i = 0; i < size; i++) {
      this.pool.push(new Particle());
    }
  }

  spawn(x, y, vx, vy, radius, color, life, isAdditive = true, friction = 0.96) {
    for (let i = 0; i < this.pool.length; i++) {
      if (!this.pool[i].active) {
        this.pool[i].init(x, y, vx, vy, radius, color, life, isAdditive, friction);
        return this.pool[i];
      }
    }
    return null;
  }

  spawnDamageText(x, y, text, color, isCrit = false) {
    for (let i = 0; i < this.pool.length; i++) {
      if (!this.pool[i].active) {
        this.pool[i].initText(x, y, text, color, isCrit);
        return this.pool[i];
      }
    }
    return null;
  }

  spawnBurst(x, y, count, color, speed = 250, life = 0.6, radius = 3) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (0.2 + Math.random() * 0.8) * speed;
      this.spawn(x, y, Math.cos(ang) * spd, Math.sin(ang) * spd, radius * (0.6 + Math.random() * 0.8), color, life * (0.6 + Math.random() * 0.8));
    }
  }

  update(dt) {
    for (let i = 0; i < this.pool.length; i++) {
      if (this.pool[i].active) {
        this.pool[i].update(dt);
      }
    }
  }

  render(ctx) {
    for (let i = 0; i < this.pool.length; i++) {
      if (this.pool[i].active) {
        this.pool[i].render(ctx);
      }
    }
  }

  clear() {
    for (let i = 0; i < this.pool.length; i++) {
      this.pool[i].active = false;
    }
  }
}

class Camera {
  constructor() {
    this.x = 0;
    this.y = 0;
    this.targetX = 0;
    this.targetY = 0;
    this.zoom = 1.0;
    this.targetZoom = 1.0;

    // Trauma-based screen shake
    this.trauma = 0;
    this.maxShakeAngle = 0.05; // radians
    this.maxShakeOffset = 24; // pixels
    this.shakeOffsetX = 0;
    this.shakeOffsetY = 0;
    this.shakeAngle = 0;
  }

  addTrauma(amount) {
    this.trauma = Math.min(1.0, this.trauma + amount);
  }

  update(dt, player, mouseWorldX, mouseWorldY, arenaSize, viewWidth, viewHeight) {
    // Lead target ahead towards aiming crosshair
    const aimWeight = 0.22;
    this.targetX = player.x + (mouseWorldX - player.x) * aimWeight;
    this.targetY = player.y + (mouseWorldY - player.y) * aimWeight;

    // Smooth camera lerp
    const lerpRate = 1 - Math.exp(-8 * dt);
    this.x += (this.targetX - this.x) * lerpRate;
    this.y += (this.targetY - this.y) * lerpRate;

    // Zoom lerp
    this.zoom += (this.targetZoom - this.zoom) * (1 - Math.exp(-4 * dt));

    // Screen Shake calculations (trauma squared gives natural falloff)
    if (this.trauma > 0) {
      const shake = this.trauma * this.trauma;
      this.shakeOffsetX = (Math.random() * 2 - 1) * this.maxShakeOffset * shake;
      this.shakeOffsetY = (Math.random() * 2 - 1) * this.maxShakeOffset * shake;
      this.shakeAngle = (Math.random() * 2 - 1) * this.maxShakeAngle * shake;

      // Decay trauma
      this.trauma = Math.max(0, this.trauma - dt * 1.5);
    } else {
      this.shakeOffsetX = 0;
      this.shakeOffsetY = 0;
      this.shakeAngle = 0;
    }
  }

  apply(ctx, viewWidth, viewHeight) {
    ctx.translate(viewWidth / 2 + this.shakeOffsetX, viewHeight / 2 + this.shakeOffsetY);
    ctx.rotate(this.shakeAngle);
    ctx.scale(this.zoom, this.zoom);
    ctx.translate(-this.x, -this.y);
  }
}

class CanvasRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.camera = new Camera();
    this.particles = new ParticlePool(2200);

    // Hit-stop freeze frame timer
    this.hitStopTimer = 0;

    // Settings
    this.enableBloom = true;
    this.enableScanlines = true;
    this.gridPulse = 0;

    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = this.width * this.dpr;
    this.canvas.height = this.height * this.dpr;
    this.ctx.scale(this.dpr, this.dpr);
  }

  triggerHitStop(duration = 0.04) {
    this.hitStopTimer = Math.max(this.hitStopTimer, duration);
  }

  // Draw 3D Perspective Synthwave Arena Grid
  renderSynthwaveFloor(arenaSize) {
    const ctx = this.ctx;
    ctx.save();

    // Dark cyber void base
    ctx.fillStyle = '#060714';
    ctx.fillRect(0, 0, arenaSize, arenaSize);

    // Arena glowing neon border fences
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#ff007f';
    ctx.shadowColor = '#ff007f';
    ctx.shadowBlur = 24;
    ctx.strokeRect(0, 0, arenaSize, arenaSize);

    // Grid lines
    const cellSize = 80;
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(0, 243, 255, 0.12)';
    ctx.shadowBlur = 0;
    ctx.beginPath();
    for (let x = 0; x <= arenaSize; x += cellSize) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, arenaSize);
    }
    for (let y = 0; y <= arenaSize; y += cellSize) {
      ctx.moveTo(0, y);
      ctx.lineTo(arenaSize, y);
    }
    ctx.stroke();

    // Major grid pulse lines (every 400px)
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(189, 0, 255, 0.28)';
    ctx.beginPath();
    for (let x = 0; x <= arenaSize; x += cellSize * 5) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, arenaSize);
    }
    for (let y = 0; y <= arenaSize; y += cellSize * 5) {
      ctx.moveTo(0, y);
      ctx.lineTo(arenaSize, y);
    }
    ctx.stroke();

    ctx.restore();
  }

  // Draw the Player vessel with neon glow and thruster trails
  renderPlayer(player) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.rotate(player.angle);

    // Overdrive Aura
    if (player.isOverdrive) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const pulse = 1 + Math.sin(performance.now() * 0.015) * 0.2;
      ctx.strokeStyle = '#ffe600';
      ctx.lineWidth = 4;
      ctx.shadowColor = '#ffe600';
      ctx.shadowBlur = 25;
      ctx.beginPath();
      ctx.arc(0, 0, (player.radius + 14) * pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Shield Dome
    if (player.shieldCount > 0) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = '#00f3ff';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#00f3ff';
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.arc(0, 0, player.radius + 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Hit Flash
    const isFlashing = player.flashTimer > 0;
    const bodyColor = isFlashing ? '#ffffff' : (player.isOverdrive ? '#ffe600' : '#00f3ff');
    const wingColor = isFlashing ? '#ffffff' : '#ff007f';

    // Ship Geometry (Sleek Outrun Starfighter)
    ctx.shadowColor = bodyColor;
    ctx.shadowBlur = isFlashing ? 30 : 18;

    // Thruster Flames
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const flameLen = (player.isDashing ? 45 : 22) + Math.random() * 8;
    ctx.fillStyle = player.isDashing ? '#ffffff' : '#00f3ff';
    ctx.beginPath();
    ctx.moveTo(-16, -6);
    ctx.lineTo(-16 - flameLen, 0);
    ctx.lineTo(-16, 6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Wings
    ctx.fillStyle = wingColor;
    ctx.beginPath();
    ctx.moveTo(-14, -18);
    ctx.lineTo(8, -10);
    ctx.lineTo(16, 0);
    ctx.lineTo(8, 10);
    ctx.lineTo(-14, 18);
    ctx.lineTo(-8, 0);
    ctx.closePath();
    ctx.fill();

    // Cockpit & Fuselage
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.moveTo(22, 0);
    ctx.lineTo(-10, -8);
    ctx.lineTo(-12, 0);
    ctx.lineTo(-10, 8);
    ctx.closePath();
    ctx.fill();

    // Cockpit Glass
    ctx.fillStyle = '#070714';
    ctx.beginPath();
    ctx.moveTo(12, 0);
    ctx.lineTo(-2, -4);
    ctx.lineTo(-2, 4);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  // Draw Enemies with specific geometric shapes and neon flashes
  renderEnemy(enemy) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(enemy.x, enemy.y);
    ctx.rotate(enemy.angle);

    const isFlashing = enemy.flashTimer > 0;
    const isFrozen = enemy.frozenTimer > 0;
    const drawColor = isFlashing ? '#ffffff' : (isFrozen ? '#a0e8ff' : enemy.color);

    ctx.shadowColor = drawColor;
    ctx.shadowBlur = isFlashing ? 25 : (enemy.isBoss ? 28 : 14);
    ctx.lineWidth = enemy.isBoss ? 4 : 2.5;
    ctx.strokeStyle = drawColor;
    ctx.fillStyle = isFrozen ? 'rgba(0, 200, 255, 0.4)' : 'rgba(15, 15, 30, 0.85)';

    const r = enemy.radius;

    // Telegraph Laser beam indicator
    if (enemy.isTelegraphing) {
      ctx.save();
      ctx.rotate(enemy.telegraphAngle - enemy.angle);
      ctx.strokeStyle = 'rgba(255, 0, 50, 0.75)';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(600, 0);
      ctx.stroke();
      ctx.restore();
    }

    ctx.beginPath();
    if (enemy.shape === 'triangle') {
      ctx.moveTo(r, 0);
      ctx.lineTo(-r * 0.8, -r * 0.7);
      ctx.lineTo(-r * 0.4, 0);
      ctx.lineTo(-r * 0.8, r * 0.7);
      ctx.closePath();
    } else if (enemy.shape === 'diamond') {
      ctx.moveTo(r * 1.2, 0);
      ctx.lineTo(0, -r * 0.8);
      ctx.lineTo(-r * 0.8, 0);
      ctx.lineTo(0, r * 0.8);
      ctx.closePath();
    } else if (enemy.shape === 'hexagon') {
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        const hx = Math.cos(a) * r;
        const hy = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(hx, hy);
        else ctx.lineTo(hx, hy);
      }
      ctx.closePath();
    } else if (enemy.shape === 'boss_hex' || enemy.shape === 'boss_star' || enemy.shape === 'boss_nexus') {
      // Intricate Boss Hull
      const spikes = enemy.shape === 'boss_nexus' ? 8 : 6;
      for (let i = 0; i < spikes * 2; i++) {
        const rad = i % 2 === 0 ? r : r * 0.55;
        const a = (i * Math.PI) / spikes;
        const x = Math.cos(a) * rad;
        const y = Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
    } else {
      // Default circle
      ctx.arc(0, 0, r, 0, Math.PI * 2);
    }

    ctx.fill();
    ctx.stroke();

    // Boss Glowing Core
    if (enemy.isBoss) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const corePulse = 0.5 + Math.sin(performance.now() * 0.01) * 0.3;
      ctx.fillStyle = enemy.color;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.35 * corePulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();

    // Boss Health Bar above entity in world
    if (enemy.isBoss) {
      this.renderBossWorldBar(enemy);
    }
  }

  renderBossWorldBar(boss) {
    const ctx = this.ctx;
    ctx.save();
    const barWidth = 140;
    const barHeight = 8;
    const bx = boss.x - barWidth / 2;
    const by = boss.y - boss.radius - 24;

    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(bx - 2, by - 2, barWidth + 4, barHeight + 4);

    const hpRatio = Math.max(0, boss.hp / boss.maxHp);
    ctx.fillStyle = boss.color;
    ctx.shadowColor = boss.color;
    ctx.shadowBlur = 8;
    ctx.fillRect(bx, by, barWidth * hpRatio, barHeight);

    ctx.restore();
  }

  // Draw Projectiles
  renderBullet(b) {
    const ctx = this.ctx;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    if (b.isBeam) {
      // Railgun Beam
      ctx.strokeStyle = b.color;
      ctx.lineWidth = b.radius * 2;
      ctx.shadowColor = b.color;
      ctx.shadowBlur = 16;
      ctx.beginPath();
      const len = b.length || 30;
      const angle = Math.atan2(b.vy, b.vx);
      ctx.moveTo(b.x - Math.cos(angle) * len, b.y - Math.sin(angle) * len);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    } else {
      ctx.fillStyle = b.color;
      ctx.shadowColor = b.color;
      ctx.shadowBlur = b.radius * 3;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
      ctx.fill();

      // Core bright center
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(b.x, b.y, Math.max(1, b.radius * 0.4), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Draw Shockwaves
  renderShockwave(sw) {
    const ctx = this.ctx;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const progress = sw.radius / sw.maxRadius;
    const alpha = Math.max(0, 1.0 - progress);

    ctx.strokeStyle = sw.color;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = Math.max(1, 8 * (1 - progress));
    ctx.shadowColor = sw.color;
    ctx.shadowBlur = 18;

    ctx.beginPath();
    ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Draw Collectible XP Gems & Items
  renderPickup(p) {
    const ctx = this.ctx;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.translate(p.x, p.y);

    const bob = Math.sin(performance.now() * 0.008 + p.x) * 3;
    ctx.translate(0, bob);

    if (p.type === 'heal') {
      ctx.fillStyle = '#00ff66';
      ctx.shadowColor = '#00ff66';
      ctx.shadowBlur = 14;
      ctx.font = '700 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('➕', 0, 0);
    } else if (p.type === 'bomb') {
      ctx.fillStyle = '#ff0055';
      ctx.shadowColor = '#ff0055';
      ctx.shadowBlur = 16;
      ctx.font = '700 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('💣', 0, 0);
    } else if (p.type === 'magnet') {
      ctx.fillStyle = '#00f3ff';
      ctx.shadowColor = '#00f3ff';
      ctx.shadowBlur = 16;
      ctx.font = '700 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🧲', 0, 0);
    } else {
      // Neon XP Diamond Gem
      const r = p.val >= 100 ? 9 : (p.val >= 30 ? 7 : 5);
      const color = p.val >= 100 ? '#ffe600' : (p.val >= 30 ? '#bd00ff' : '#00f3ff');

      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 14;

      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.lineTo(r, 0);
      ctx.lineTo(0, r);
      ctx.lineTo(-r, 0);
      ctx.closePath();
      ctx.fill();

      // White inner core
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.35, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  // Render Post-Processing & CRT scanlines on screen canvas
  renderPostProcess() {
    if (!this.enableScanlines) return;
    const ctx = this.ctx;
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
    for (let y = 0; y < this.height; y += 3) {
      ctx.fillRect(0, y, this.width, 1);
    }

    // Subtle vignette
    const grad = ctx.createRadialGradient(
      this.width / 2, this.height / 2, this.width * 0.35,
      this.width / 2, this.height / 2, this.width * 0.75
    );
    grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
    grad.addColorStop(1, 'rgba(3, 4, 12, 0.65)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);

    ctx.restore();
  }
}

// Expose on window
window.CanvasRenderer = CanvasRenderer;
window.ParticlePool = ParticlePool;
window.Camera = Camera;
