// ============================================================================
// NEON OVERDRIVE // HIGH PERFORMANCE 2D VECTOR CANVAS ENGINE 2.0
// Dynamic Lighting, Holographic Reticle, Trauma Shake, 60-120 FPS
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
    this.isDebris = false;
    this.rotation = 0;
    this.rotSpeed = 0;
  }

  init(x, y, vx, vy, radius, color, life, isAdditive = true, friction = 0.96, isDebris = false) {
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
    this.isDebris = isDebris;
    this.rotation = Math.random() * Math.PI * 2;
    this.rotSpeed = (Math.random() - 0.5) * 12;
  }

  initText(x, y, text, color, isCrit = false) {
    this.active = true;
    this.x = x + (Math.random() - 0.5) * 16;
    this.y = y;
    this.vx = (Math.random() - 0.5) * 45;
    this.vy = isCrit ? -110 : -75;
    this.radius = 0;
    this.color = color;
    this.life = 0.8;
    this.maxLife = 0.8;
    this.alpha = 1.0;
    this.isAdditive = false;
    this.friction = 0.98;
    this.text = text;
    this.isCrit = isCrit;
    this.isDebris = false;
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
    this.rotation += this.rotSpeed * dt;
    this.alpha = Math.max(0, this.life / this.maxLife);
  }

  render(ctx) {
    if (!this.active) return;

    if (this.text) {
      ctx.save();
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = this.alpha;
      ctx.font = this.isCrit ? '900 18px "Orbitron", sans-serif' : '700 13px "Orbitron", sans-serif';
      ctx.fillStyle = this.color;
      ctx.textAlign = 'center';
      ctx.fillText(this.text, this.x, this.y);
      ctx.restore();
    } else if (this.isDebris) {
      ctx.save();
      ctx.globalAlpha = this.alpha;
      ctx.translate(this.x, this.y);
      ctx.rotate(this.rotation);
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.moveTo(-this.radius, -this.radius);
      ctx.lineTo(this.radius, -this.radius * 0.5);
      ctx.lineTo(this.radius * 0.8, this.radius);
      ctx.lineTo(-this.radius * 0.5, this.radius);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else {
      // High-performance batch circle particle: 0 save/restore, 0 shadowBlur!
      ctx.globalAlpha = this.alpha;
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.arc(this.x, this.y, Math.max(0.8, this.radius * this.alpha), 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

class ParticlePool {
  constructor(size = 2500) {
    this.pool = [];
    for (let i = 0; i < size; i++) {
      this.pool.push(new Particle());
    }
  }

  spawn(x, y, vx, vy, radius, color, life, isAdditive = true, friction = 0.96, isDebris = false) {
    for (let i = 0; i < this.pool.length; i++) {
      if (!this.pool[i].active) {
        this.pool[i].init(x, y, vx, vy, radius, color, life, isAdditive, friction, isDebris);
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

  getActiveTextCount() {
    let count = 0;
    for (let i = 0; i < this.pool.length; i++) {
      if (this.pool[i].active && this.pool[i].text) count++;
    }
    return count;
  }

  spawnBurst(x, y, count, color, speed = 260, life = 0.6, radius = 3.5, includeDebris = true) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (0.2 + Math.random() * 0.8) * speed;
      const isDeb = includeDebris && (i % 4 === 0);
      this.spawn(
        x, y,
        Math.cos(ang) * spd, Math.sin(ang) * spd,
        radius * (0.6 + Math.random() * 0.8),
        color,
        life * (0.6 + Math.random() * 0.8),
        !isDeb,
        0.95,
        isDeb
      );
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
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < this.pool.length; i++) {
      if (this.pool[i].active) {
        this.pool[i].render(ctx);
      }
    }
    ctx.restore();
  }

  clear() {
    for (let i = 0; i < this.pool.length; i++) {
      this.pool[i].active = false;
    }
  }
}

class Camera {
  constructor() {
    this.x = 1700;
    this.y = 1700;
    this.targetX = 1700;
    this.targetY = 1700;
    this.zoom = 1.0;
    this.targetZoom = 1.0;

    // Trauma-based screen shake (Cinema-Grade Balanced)
    this.trauma = 0;
    this.maxShakeAngle = 0.012; // Subtle rotational recoil (was 0.055)
    this.maxShakeOffset = 10;   // Controlled displacement in px (was 26px)
    this.shakeOffsetX = 0;
    this.shakeOffsetY = 0;
    this.shakeAngle = 0;
  }

  addTrauma(amount) {
    const mult = (window.settingsManager) ? window.settingsManager.get('screenShake') : 0.5;
    if (mult <= 0) return;
    this.trauma = Math.min(1.0, this.trauma + amount * mult);
  }

  update(dt, player, mouseWorldX, mouseWorldY, arenaSize, viewWidth, viewHeight) {
    const aimWeight = 0.24;
    this.targetX = player.x + (mouseWorldX - player.x) * aimWeight;
    this.targetY = player.y + (mouseWorldY - player.y) * aimWeight;

    const lerpRate = 1 - Math.exp(-8 * dt);
    this.x += (this.targetX - this.x) * lerpRate;
    this.y += (this.targetY - this.y) * lerpRate;

    this.zoom += (this.targetZoom - this.zoom) * (1 - Math.exp(-4 * dt));

    if (this.trauma > 0) {
      // Cubic trauma curve: low values are smooth and imperceptible, catastrophic impacts punch through
      const shake = this.trauma * this.trauma * this.trauma;
      this.shakeOffsetX = (Math.random() * 2 - 1) * this.maxShakeOffset * shake;
      this.shakeOffsetY = (Math.random() * 2 - 1) * this.maxShakeOffset * shake;
      this.shakeAngle = (Math.random() * 2 - 1) * this.maxShakeAngle * shake;
      // Snappy decay rate (3.2 vs 1.5): impacts feel crisp and punchy rather than dizzying wobbles
      this.trauma = Math.max(0, this.trauma - dt * 3.2);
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

    // Mobile / Tablet thermal optimization
    this.isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
      ('ontouchstart' in window && window.innerWidth <= 1024);
    CanvasRenderer.isMobileOptimized = this.isMobile;

    // Clamp DPR to avoid 3x pixel inflation on mobile (1080x2400 is already extremely dense)
    this.dpr = this.isMobile
      ? Math.min(window.devicePixelRatio || 1, 1.25)
      : Math.min(window.devicePixelRatio || 1, 1.75);

    this.camera = new Camera();
    // 800 particles on mobile, 2000 on desktop
    this.particles = new ParticlePool(this.isMobile ? 800 : 2000);

    // Hit-stop freeze frame timer
    this.hitStopTimer = 0;

    // Feature Toggles (managed via SettingsManager)
    this.enableBloom = !this.isMobile;
    this.enableScanlines = false; // Scanlines handled via GPU CSS overlay
    this.enableDynamicLighting = true;
    this.showFps = true;
    this.shakeMultiplier = 1.0;

    // Real-time FPS tracker
    this.fps = 60;
    this.frames = 0;
    this.lastFpsUpdate = performance.now();

    // Reticle animation rotation
    this.reticleAngle = 0;

    // Cosmic Nebula & Environmental Space Effects
    this.nebulaClouds = [];
    this.cosmicDust = [];
    this.spaceLightning = null;
    this.lightningTimer = 3.5;
    this.activeSectorId = 'sector_nexus';
    this.initCosmicEffects(3400);

    // Preload Ultra-HD Galactic Panorama
    this.galaxyBgImage = new Image();
    this.galaxyBgImage.src = 'assets/galaxy_bg.jpg';

    // Preload Emerald Nebula Galaxy Panorama
    this.emeraldNebulaImage = new Image();
    this.emeraldNebulaImage.src = 'assets/emerald_nebula_bg.jpg';

    // Hyperspace Warp Streaks & Relativistic Speed Blur
    this.initHyperspaceStreaks();

    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.ctx.setTransform(1, 0, 0, 1, 0, 0); // Reset transform before scaling
    this.ctx.scale(this.dpr, this.dpr);
  }

  initCosmicEffects(arenaSize = 3400) {
    this.nebulaClouds = [];
    // 14 large volumetric nebulae
    for (let i = 0; i < 14; i++) {
      this.nebulaClouds.push({
        x: Math.random() * arenaSize,
        y: Math.random() * arenaSize,
        radius: 380 + Math.random() * 450,
        pulseSpeed: 0.25 + Math.random() * 0.4,
        pulsePhase: Math.random() * Math.PI * 2,
        driftVx: (Math.random() - 0.5) * 10,
        driftVy: (Math.random() - 0.5) * 10,
        rotAngle: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.04
      });
    }

    // 180 multi-layer celestial stars & relativistic cosmic dust motes
    this.cosmicDust = [];
    for (let i = 0; i < 180; i++) {
      // z: 0.2-0.5 = deep distant stars, 0.6-1.2 = mid-stellar dust, 1.3-2.4 = foreground relativistic dust streaks
      const z = i < 80 ? (0.2 + Math.random() * 0.35) : (i < 135 ? (0.6 + Math.random() * 0.6) : (1.3 + Math.random() * 1.1));
      this.cosmicDust.push({
        x: Math.random() * arenaSize,
        y: Math.random() * arenaSize,
        z: z,
        radius: z > 1.2 ? (1.2 + Math.random() * 1.6) : (0.7 + Math.random() * 0.9),
        alpha: 0.25 + Math.random() * 0.65,
        twinkleSpeed: 1.2 + Math.random() * 3.2,
        twinklePhase: Math.random() * Math.PI * 2,
        baseVx: (Math.random() - 0.5) * 6,
        baseVy: (Math.random() - 0.5) * 6
      });
    }

    // 40 sparkling 4-point cross diffraction stars (✦)
    this.crossStars = [];
    for (let i = 0; i < 40; i++) {
      this.crossStars.push({
        x: Math.random() * arenaSize,
        y: Math.random() * arenaSize,
        size: 14 + Math.random() * 26,
        alpha: 0.4 + Math.random() * 0.55,
        twinkleSpeed: 1.5 + Math.random() * 2.5,
        twinklePhase: Math.random() * Math.PI * 2,
        driftVx: (Math.random() - 0.5) * 6,
        driftVy: (Math.random() - 0.5) * 6
      });
    }
  }

  updateCosmicEffects(dt, arenaSize = 3400, player = null) {
    // Update nebulae drift & rotation
    this.nebulaClouds.forEach((c) => {
      c.x += c.driftVx * dt;
      c.y += c.driftVy * dt;
      c.pulsePhase += c.pulseSpeed * dt;
      c.rotAngle += c.rotSpeed * dt;
      if (c.x < -c.radius) c.x = arenaSize + c.radius;
      if (c.x > arenaSize + c.radius) c.x = -c.radius;
      if (c.y < -c.radius) c.y = arenaSize + c.radius;
      if (c.y > arenaSize + c.radius) c.y = -c.radius;
    });

    const pvx = player ? (player.vx || 0) : 0;
    const pvy = player ? (player.vy || 0) : 0;

    // Update dust with relativistic parallax motion opposite to ship velocity
    this.cosmicDust.forEach((d) => {
      // Foreground particles stream past much faster than background stars
      const streamFactor = d.z > 1.0 ? (d.z * 0.08) : (d.z * 0.015);
      d.x += (d.baseVx - pvx * streamFactor) * dt;
      d.y += (d.baseVy - pvy * streamFactor) * dt;
      d.twinklePhase += d.twinkleSpeed * dt;

      if (d.x < 0) d.x += arenaSize;
      if (d.x > arenaSize) d.x -= arenaSize;
      if (d.y < 0) d.y += arenaSize;
      if (d.y > arenaSize) d.y -= arenaSize;
    });

    // Update cross diffraction stars with celestial drift
    if (this.crossStars) {
      this.crossStars.forEach((cs) => {
        cs.x += (cs.driftVx - pvx * 0.025) * dt;
        cs.y += (cs.driftVy - pvy * 0.025) * dt;
        cs.twinklePhase += cs.twinkleSpeed * dt;

        if (cs.x < 0) cs.x += arenaSize;
        if (cs.x > arenaSize) cs.x -= arenaSize;
        if (cs.y < 0) cs.y += arenaSize;
        if (cs.y > arenaSize) cs.y -= arenaSize;
      });
    }

    // Space lightning discharges
    this.lightningTimer -= dt;
    if (this.lightningTimer <= 0) {
      this.lightningTimer = 4.0 + Math.random() * 5.0;
      this.triggerSpaceLightning(arenaSize);
    }
    if (this.spaceLightning) {
      this.spaceLightning.life -= dt;
      if (this.spaceLightning.life <= 0) this.spaceLightning = null;
    }
  }

  triggerSpaceLightning(arenaSize = 3400) {
    const sx = Math.random() * arenaSize;
    const sy = Math.random() * arenaSize;
    const segments = [];
    let curX = sx;
    let curY = sy;
    const steps = 7 + Math.floor(Math.random() * 5);
    const angle = Math.random() * Math.PI * 2;
    for (let i = 0; i < steps; i++) {
      const segLen = 45 + Math.random() * 45;
      const deviation = (Math.random() - 0.5) * 1.3;
      const nextX = curX + Math.cos(angle + deviation) * segLen;
      const nextY = curY + Math.sin(angle + deviation) * segLen;
      segments.push({ x1: curX, y1: curY, x2: nextX, y2: nextY });
      curX = nextX;
      curY = nextY;
    }
    this.spaceLightning = {
      segments,
      life: 0.3,
      maxLife: 0.3
    };
  }

  renderCosmicNebulae(arenaSize, player = null) {
    const ctx = this.ctx;
    ctx.save();

    const zoom = this.camera.zoom || 1;
    const viewHalfW = (this.width / zoom) * 0.75;
    const viewHalfH = (this.height / zoom) * 0.75;
    const minX = this.camera.x - viewHalfW;
    const maxX = this.camera.x + viewHalfW;
    const minY = this.camera.y - viewHalfH;
    const maxY = this.camera.y + viewHalfH;
    const viewW = viewHalfW * 2;
    const viewH = viewHalfH * 2;

    // 1. Deep space void canvas base (rich cosmic obsidian)
    ctx.fillStyle = '#02030a';
    ctx.fillRect(minX, minY, viewW, viewH);

    // Active Sector Palette
    const secCfg = (typeof SECTORS_CONFIG !== 'undefined' && SECTORS_CONFIG[this.activeSectorId])
      ? SECTORS_CONFIG[this.activeSectorId]
      : { nebulaColors: ['rgba(0, 243, 255, 0.16)', 'rgba(189, 0, 255, 0.14)'], color: '#00f3ff' };

    const primaryColor = secCfg.color || '#00f3ff';
    const colors = secCfg.nebulaColors;

    // 2. Galactic Space Panorama with continuous drift, parallax and seamless multi-tile wrapping
    const isEmeraldSector = (secCfg.bgType === 'emerald_galaxy' || this.activeSectorId === 'sector_bio_void' || this.activeSectorId === 'sector_omega_core');
    const bgImg = (isEmeraldSector && this.emeraldNebulaImage && this.emeraldNebulaImage.complete && this.emeraldNebulaImage.naturalWidth > 0)
      ? this.emeraldNebulaImage
      : this.galaxyBgImage;

    if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
      ctx.save();
      ctx.globalAlpha = isEmeraldSector ? 0.88 : 0.28;

      // Autonomous time drift + camera parallax
      const nowSec = (typeof performance !== 'undefined' && performance.now) ? (performance.now() * 0.001) : (Date.now() * 0.001);
      const driftSpeedX = isEmeraldSector ? 14 : 8;
      const driftSpeedY = isEmeraldSector ? 7 : 4;
      const parallaxFactor = isEmeraldSector ? 0.05 : 0.04;

      const offsetX = this.camera.x * parallaxFactor + nowSec * driftSpeedX;
      const offsetY = this.camera.y * parallaxFactor + nowSec * driftSpeedY;

      const tileW = 1920;
      const tileH = 1080;

      const startX = Math.floor((minX - offsetX) / tileW) * tileW + offsetX;
      const startY = Math.floor((minY - offsetY) / tileH) * tileH + offsetY;

      for (let tx = startX; tx < maxX + tileW; tx += tileW) {
        for (let ty = startY; ty < maxY + tileH; ty += tileH) {
          ctx.drawImage(bgImg, tx, ty, tileW, tileH);
        }
      }

      // Ambient sector color infusion
      if (!isEmeraldSector) {
        ctx.globalCompositeOperation = 'screen';
        ctx.fillStyle = primaryColor;
        ctx.globalAlpha = 0.06;
        ctx.fillRect(minX, minY, viewW, viewH);
      }
      ctx.restore();
    }

    // 3. Volumetric Radial Nebulae (pulsing sector atmosphere)
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    this.nebulaClouds.forEach((c, idx) => {
      const pulse = 1 + Math.sin(c.pulsePhase) * 0.14;
      const r = c.radius * pulse;

      // Skip clouds outside camera view
      if (c.x + r < minX || c.x - r > maxX || c.y + r < minY || c.y - r > maxY) return;

      const col = colors[idx % colors.length];
      const grad = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, r);
      grad.addColorStop(0, col);
      grad.addColorStop(0.55, col.replace(/[\d\.]+\)$/, '0.03)'));
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(c.x, c.y, r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    // 4. Dynamic Relativistic Starlight & Cosmic Dust Streaks
    const pSpeed = player ? Math.hypot(player.vx || 0, player.vy || 0) : 0;
    const pAngle = player ? Math.atan2(player.vy || 0, player.vx || 0) : 0;

    ctx.save();
    this.cosmicDust.forEach((d) => {
      if (d.x < minX || d.x > maxX || d.y < minY || d.y > maxY) return;
      const twinkle = (Math.sin(d.twinklePhase) + 1) * 0.5;

      // When player accelerates, foreground motes stretch into velocity speed streaks!
      if (pSpeed > 130 && d.z > 1.1) {
        const streakLen = Math.min(38, (pSpeed / 25) * d.z);
        const tailX = d.x - Math.cos(pAngle) * streakLen;
        const tailY = d.y - Math.sin(pAngle) * streakLen;

        const grad = ctx.createLinearGradient(d.x, d.y, tailX, tailY);
        grad.addColorStop(0, `rgba(255, 255, 255, ${(d.alpha * 0.9).toFixed(2)})`);
        grad.addColorStop(0.35, primaryColor);
        grad.addColorStop(1, 'rgba(0, 243, 255, 0)');

        ctx.strokeStyle = grad;
        ctx.lineWidth = Math.min(2.2, d.radius * 0.9);
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();
      } else {
        // Celestial starry pinprick
        const col = d.z > 1.2 ? primaryColor : '#e0f4ff';
        ctx.fillStyle = col;
        ctx.globalAlpha = d.alpha * (0.28 + twinkle * 0.55);
        ctx.beginPath();
        ctx.arc(d.x, d.y, Math.min(d.radius, 1.4), 0, Math.PI * 2);
        ctx.fill();
      }
    });
    ctx.restore();

    // 4b. Sparkling 4-Point Cross Diffraction Stars (✦)
    if (this.crossStars && this.crossStars.length > 0) {
      ctx.save();
      this.crossStars.forEach((cs) => {
        if (cs.x < minX - 60 || cs.x > maxX + 60 || cs.y < minY - 60 || cs.y > maxY + 60) return;
        const twinkle = 0.5 + 0.5 * Math.sin(cs.twinklePhase);
        const a = cs.alpha * (0.65 + twinkle * 0.35);
        const sz = cs.size * (0.8 + twinkle * 0.3);

        ctx.save();
        ctx.translate(cs.x, cs.y);
        ctx.globalAlpha = a;

        const starColor = isEmeraldSector ? 'rgba(0, 255, 180, ' : 'rgba(180, 230, 255, ';

        // 4-point diffraction rays
        const gradH = ctx.createLinearGradient(-sz, 0, sz, 0);
        gradH.addColorStop(0, starColor + '0)');
        gradH.addColorStop(0.5, '#ffffff');
        gradH.addColorStop(1, starColor + '0)');
        ctx.fillStyle = gradH;
        ctx.fillRect(-sz, -1, sz * 2, 2);

        const gradV = ctx.createLinearGradient(0, -sz, 0, sz);
        gradV.addColorStop(0, starColor + '0)');
        gradV.addColorStop(0.5, '#ffffff');
        gradV.addColorStop(1, starColor + '0)');
        ctx.fillStyle = gradV;
        ctx.fillRect(-1, -sz, 2, sz * 2);

        // Core bright center
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(1.2, sz * 0.12), 0, Math.PI * 2);
        ctx.fill();

        // Soft radial glow aura
        const haloGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, sz * 0.55);
        haloGrad.addColorStop(0, starColor + (0.35 * a).toFixed(2) + ')');
        haloGrad.addColorStop(1, starColor + '0)');
        ctx.fillStyle = haloGrad;
        ctx.beginPath();
        ctx.arc(0, 0, sz * 0.55, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      });
      ctx.restore();
    }

    // 5. Ambient Space Lightning Arcs
    if (this.spaceLightning) {
      const l = this.spaceLightning;
      const alpha = Math.max(0, l.life / l.maxLife) * 0.65;
      ctx.strokeStyle = primaryColor;
      ctx.lineWidth = 2.4;
      ctx.shadowColor = primaryColor;
      ctx.shadowBlur = 15;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      l.segments.forEach((seg) => {
        ctx.moveTo(seg.x1, seg.y1);
        ctx.lineTo(seg.x2, seg.y2);
      });
      ctx.stroke();
    }

    ctx.restore();
  }

  triggerHitStop(duration = 0.04) {
    this.hitStopTimer = Math.max(this.hitStopTimer, duration);
  }

  // Draw 3D Perspective Synthwave Arena Grid with Sector-specific Neon Matrix
  renderSynthwaveFloor(arenaSize, player = null) {
    // Render Volumetric Cosmic Nebulae & Starlight first
    this.renderCosmicNebulae(arenaSize, player);

    const ctx = this.ctx;
    ctx.save();

    const secCfg = (typeof SECTORS_CONFIG !== 'undefined' && SECTORS_CONFIG[this.activeSectorId])
      ? SECTORS_CONFIG[this.activeSectorId]
      : { color: '#00f3ff' };
    const primaryColor = secCfg.color || '#00f3ff';

    // Arena glowing neon border fences
    ctx.lineWidth = 4;
    ctx.strokeStyle = primaryColor;
    ctx.shadowColor = primaryColor;
    ctx.shadowBlur = 12;
    ctx.strokeRect(0, 0, arenaSize, arenaSize);
    ctx.shadowBlur = 0;

    // Inner security wireframe
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.strokeRect(16, 16, arenaSize - 32, arenaSize - 32);

    // Grid lines (culled to visible camera viewport)
    const cellSize = 80;
    const zoom = this.camera.zoom || 1;
    const viewHalfW = (this.width / zoom) * 0.65;
    const viewHalfH = (this.height / zoom) * 0.65;
    const minX = Math.max(0, Math.floor((this.camera.x - viewHalfW) / cellSize) * cellSize);
    const maxX = Math.min(arenaSize, Math.ceil((this.camera.x + viewHalfW) / cellSize) * cellSize);
    const minY = Math.max(0, Math.floor((this.camera.y - viewHalfH) / cellSize) * cellSize);
    const maxY = Math.min(arenaSize, Math.ceil((this.camera.y + viewHalfH) / cellSize) * cellSize);

    const now = performance.now();

    // 1. Base grid lines with living traveling energy ripples
    ctx.lineWidth = 1;
    for (let x = minX; x <= maxX; x += cellSize) {
      const wave = Math.sin(x * 0.005 - now * 0.002);
      ctx.strokeStyle = primaryColor;
      ctx.globalAlpha = Math.max(0.04, 0.11 + wave * 0.06);
      ctx.beginPath();
      ctx.moveTo(x, minY);
      ctx.lineTo(x, maxY);
      ctx.stroke();
    }
    for (let y = minY; y <= maxY; y += cellSize) {
      const wave = Math.sin(y * 0.005 - now * 0.002);
      ctx.strokeStyle = primaryColor;
      ctx.globalAlpha = Math.max(0.04, 0.11 + wave * 0.06);
      ctx.beginPath();
      ctx.moveTo(minX, y);
      ctx.lineTo(maxX, y);
      ctx.stroke();
    }

    // 2. Major grid pulse lines & Interactive Tech Nodes (every 320px)
    const majorCell = cellSize * 4;
    const majorMinX = Math.max(0, Math.floor((this.camera.x - viewHalfW) / majorCell) * majorCell);
    const majorMaxX = Math.min(arenaSize, Math.ceil((this.camera.x + viewHalfW) / majorCell) * majorCell);
    const majorMinY = Math.max(0, Math.floor((this.camera.y - viewHalfH) / majorCell) * majorCell);
    const majorMaxY = Math.min(arenaSize, Math.ceil((this.camera.y + viewHalfH) / majorCell) * majorCell);

    ctx.lineWidth = 1.6;
    ctx.strokeStyle = primaryColor;
    ctx.globalAlpha = 0.24;
    ctx.beginPath();
    for (let x = majorMinX; x <= majorMaxX; x += majorCell) {
      ctx.moveTo(x, majorMinY);
      ctx.lineTo(x, majorMaxY);
    }
    for (let y = majorMinY; y <= majorMaxY; y += majorCell) {
      ctx.moveTo(majorMinX, y);
      ctx.lineTo(majorMaxX, y);
    }
    ctx.stroke();

    // 3. Tech Junction Crosshairs that illuminate when ship flies overhead
    const pX = player ? player.x : -9999;
    const pY = player ? player.y : -9999;
    const crossArm = 8;

    for (let x = majorMinX; x <= majorMaxX; x += majorCell) {
      for (let y = majorMinY; y <= majorMaxY; y += majorCell) {
        let nodeAlpha = 0.22;
        const distToShip = Math.hypot(pX - x, pY - y);
        if (distToShip < 350) {
          nodeAlpha += (1 - distToShip / 350) * 0.65;
        }

        ctx.strokeStyle = primaryColor;
        ctx.globalAlpha = nodeAlpha;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(x - crossArm, y);
        ctx.lineTo(x + crossArm, y);
        ctx.moveTo(x, y - crossArm);
        ctx.lineTo(x, y + crossArm);
        ctx.stroke();

        // High-energy center micro-diamond
        if (nodeAlpha > 0.4) {
          ctx.fillStyle = '#ffffff';
          ctx.globalAlpha = nodeAlpha * 0.85;
          ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
        }
      }
    }

    ctx.restore();
  }

  // Dynamic Lighting Illumination on Arena Floor (with Frustum Culling & Mobile Cap)
  renderDynamicLights(lights) {
    if (!this.enableDynamicLighting || !lights.length) return;
    const ctx = this.ctx;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    const zoom = this.camera.zoom || 1;
    const viewHalfW = (this.width / zoom) * 0.55;
    const viewHalfH = (this.height / zoom) * 0.55;
    const minX = this.camera.x - viewHalfW;
    const maxX = this.camera.x + viewHalfW;
    const minY = this.camera.y - viewHalfH;
    const maxY = this.camera.y + viewHalfH;

    const maxLights = this.isMobile ? 8 : 20;
    let renderedCount = 0;

    for (let i = 0; i < lights.length; i++) {
      const light = lights[i];
      if (light.x + light.radius < minX || light.x - light.radius > maxX ||
          light.y + light.radius < minY || light.y - light.radius > maxY) {
        continue;
      }

      const grad = ctx.createRadialGradient(light.x, light.y, 0, light.x, light.y, light.radius);
      grad.addColorStop(0, light.color);
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(light.x, light.y, light.radius, 0, Math.PI * 2);
      ctx.fill();

      renderedCount++;
      if (renderedCount >= maxLights) break;
    }

    ctx.restore();
  }

  // Draw the Player vessel using ShipRenderer models
  renderPlayer(player) {
    if (player.isDead) return;
    const ctx = this.ctx;

    // 0. Render Dash Ghost Afterimages in world space
    if (player.dashGhosts && player.dashGhosts.length > 0) {
      for (let i = 0; i < player.dashGhosts.length; i++) {
        const g = player.dashGhosts[i];
        ctx.save();
        ctx.translate(g.x, g.y);
        ctx.rotate(g.angle);
        ctx.globalAlpha = Math.max(0, Math.min(1, g.alpha * 0.45));
        ctx.strokeStyle = g.color || '#00f3ff';
        ctx.lineWidth = 1.6;
        if (window.ShipRenderer && player.shipConfig) {
          window.ShipRenderer.render(ctx, player.shipConfig, { ...player, flashTimer: 0, isOverdrive: false, isDashing: false });
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, player.radius, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.rotate(player.angle);

    // Forward Supersonic Mach Cone when dashing
    if (player.isDashing) {
      ctx.save();
      ctx.strokeStyle = 'rgba(0, 243, 255, 0.85)';
      ctx.lineWidth = 2.4;
      ctx.shadowColor = '#00f3ff';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      const noseX = player.radius + 12;
      ctx.moveTo(noseX - 32, -26);
      ctx.lineTo(noseX, 0);
      ctx.lineTo(noseX - 32, 26);
      ctx.stroke();
      ctx.restore();
    }

    // Overdrive Aura
    if (player.isOverdrive) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const pulse = 1 + Math.sin(performance.now() * 0.015) * 0.25;
      ctx.strokeStyle = '#ffe600';
      ctx.lineWidth = 4;
      ctx.shadowColor = '#ffe600';
      ctx.shadowBlur = 28;
      ctx.beginPath();
      ctx.arc(0, 0, (player.radius + 16) * pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Shield Dome
    if (player.shieldCount > 0) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = '#00f3ff';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#00f3ff';
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.arc(0, 0, player.radius + 11, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Delegate chassis drawing to ShipRenderer
    if (window.ShipRenderer && player.shipConfig) {
      window.ShipRenderer.render(ctx, player.shipConfig, player);
    } else {
      // Fallback
      ctx.fillStyle = '#00f3ff';
      ctx.beginPath();
      ctx.arc(0, 0, player.radius, 0, Math.PI * 2);
      ctx.fill();
    }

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

    if (enemy.isBoss) {
      ctx.shadowColor = drawColor;
      ctx.shadowBlur = 20;
    } else {
      ctx.shadowBlur = 0;
    }
    ctx.lineWidth = enemy.isBoss ? 4.5 : 2.5;
    ctx.strokeStyle = drawColor;
    ctx.fillStyle = isFrozen ? 'rgba(0, 200, 255, 0.4)' : 'rgba(12, 14, 28, 0.9)';

    const r = enemy.radius;

    // Elite Champion Pulsing Corona
    if (enemy.isChampion) {
      ctx.save();
      const champPulse = 1.0 + Math.sin(performance.now() * 0.008) * 0.2;
      const cCol = enemy.championColor || '#ffe600';
      ctx.strokeStyle = cCol;
      ctx.shadowColor = cCol;
      ctx.shadowBlur = 16;
      ctx.lineWidth = 2.2;
      ctx.setLineDash([6, 4]);
      ctx.lineDashOffset = performance.now() * 0.02;
      ctx.beginPath();
      ctx.arc(0, 0, (r + 10) * champPulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Telegraph Laser beam indicator
    if (enemy.isTelegraphing) {
      ctx.save();
      ctx.rotate(enemy.telegraphAngle - enemy.angle);
      ctx.strokeStyle = 'rgba(255, 0, 50, 0.8)';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(650, 0);
      ctx.stroke();
      ctx.restore();
    }

    if (enemy.shape === 'bio_leech') {
      this.renderBioLeech(enemy, ctx, r, drawColor);
    } else if (enemy.shape === 'aegis_hex') {
      this.renderAegisSentinel(enemy, ctx, r, drawColor);
    } else if (enemy.shape === 'rock_polygon') {
      this.renderRockPolygon(enemy, ctx, r, drawColor);
    } else if (enemy.shape === 'boss_scylla') {
      this.renderBossScylla(enemy, ctx, r, drawColor);
    } else if (enemy.shape === 'boss_gorgon') {
      this.renderBossGorgon(enemy, ctx, r, drawColor);
    } else if (enemy.shape === 'boss_colossus') {
      this.renderBossColossus(enemy, ctx, r, drawColor);
    } else if (enemy.shape === 'boss_harbinger') {
      this.renderBossHarbinger(enemy, ctx, r, drawColor);
    } else if (enemy.shape === 'boss_overmind') {
      this.renderBossOvermind(enemy, ctx, r, drawColor);
    } else if (enemy.shape === 'boss_ouroboros') {
      this.renderBossOuroboros(enemy, ctx, r, drawColor);
    } else if (enemy.shape === 'boss_chronos_deus') {
      this.renderBossChronosDeus(enemy, ctx, r, drawColor);
    } else if (enemy.shape === 'emp_ring') {
      this.renderEmpRing(enemy, ctx, r, drawColor);
    } else if (enemy.shape === 'weaver_rhomb') {
      this.renderWeaverRhomb(enemy, ctx, r, drawColor);
    } else if (enemy.shape === 'medic_cross') {
      this.renderMedicCross(enemy, ctx, r, drawColor);
    } else if (enemy.shape === 'acid_slug') {
      this.renderAcidSlug(enemy, ctx, r, drawColor);
    } else if (enemy.shape === 'chitin_beetle') {
      this.renderChitinBeetle(enemy, ctx, r, drawColor);
    } else if (enemy.shape === 'graviton_vortex') {
      this.renderGravitonVortex(enemy, ctx, r, drawColor);
    } else if (enemy.shape === 'solar_spear') {
      this.renderSolarSpear(enemy, ctx, r, drawColor);
    } else if (enemy.shape === 'cryo_spider') {
      this.renderCryoSpider(enemy, ctx, r, drawColor);
    } else {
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
    }

    ctx.restore();

    if (enemy.isChampion) {
      ctx.save();
      ctx.font = '700 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const crown = enemy.championModifier === 'overcharged' ? '⚡' : (enemy.championModifier === 'juggernaut' ? '🛡️' : '👑');
      ctx.fillText(crown, enemy.x, enemy.y - enemy.radius - 12);
      ctx.restore();
    }

    if (enemy.isBoss) {
      this.renderBossWorldBar(enemy);
    }
  }

  // 👾 BIO SWARM PARASITE RENDERING
  renderBioLeech(enemy, ctx, r, drawColor) {
    const pulse = Math.sin(performance.now() * 0.015) * 0.15;
    ctx.beginPath();
    ctx.moveTo(r * 1.2, 0);
    ctx.lineTo(r * 0.5, -r * 0.6);
    ctx.lineTo(0, -r * 0.5);
    ctx.lineTo(-r * 0.8, -r * 0.4);
    ctx.lineTo(-r * (1.3 + pulse), 0);
    ctx.lineTo(-r * 0.8, r * 0.4);
    ctx.lineTo(0, r * 0.5);
    ctx.lineTo(r * 0.5, r * 0.6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Twin latching hooked mandibles at head
    ctx.strokeStyle = '#ff007f';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(r * 0.8, -r * 0.4);
    ctx.lineTo(r * 1.5, -r * 0.6);
    ctx.lineTo(r * 1.3, -r * 0.1);
    ctx.moveTo(r * 0.8, r * 0.4);
    ctx.lineTo(r * 1.5, r * 0.6);
    ctx.lineTo(r * 1.3, r * 0.1);
    ctx.stroke();

    // Glowing bio-fluorescent core
    ctx.fillStyle = '#b700ff';
    ctx.beginPath();
    ctx.arc(-r * 0.3, 0, r * 0.35, 0, Math.PI * 2);
    ctx.fill();
  }

  // 🛡️ TACTICAL SHIELD CRUISER RENDERING
  renderAegisSentinel(enemy, ctx, r, drawColor) {
    // Heavy armored hexagon-wedge chassis
    ctx.beginPath();
    ctx.moveTo(r, 0);
    ctx.lineTo(r * 0.4, -r * 0.9);
    ctx.lineTo(-r * 0.7, -r * 0.85);
    ctx.lineTo(-r * 0.4, 0);
    ctx.lineTo(-r * 0.7, r * 0.85);
    ctx.lineTo(r * 0.4, r * 0.9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Twin weapon pods on flanks
    ctx.fillStyle = '#00e5ff';
    ctx.fillRect(r * 0.1, -r * 0.95, r * 0.4, r * 0.25);
    ctx.fillRect(r * 0.1, r * 0.70, r * 0.4, r * 0.25);

    // Frontal Honeycomb Energy Shield
    if (enemy.hasFrontShield) {
      ctx.save();
      const shieldR = r * 1.55;
      const isBlocked = enemy.shieldFlashTimer > 0;

      ctx.lineWidth = isBlocked ? 3.5 : 2.0;
      ctx.strokeStyle = isBlocked ? '#ffffff' : 'rgba(0, 229, 255, 0.85)';
      ctx.shadowColor = isBlocked ? '#ffffff' : '#00e5ff';
      ctx.shadowBlur = isBlocked ? 24 : 14;

      // Draw outer curved shield arc
      const halfArc = enemy.shieldArc / 2;
      ctx.beginPath();
      ctx.arc(0, 0, shieldR, -halfArc, halfArc);
      ctx.stroke();

      // Draw secondary inner ripple arc
      ctx.strokeStyle = isBlocked ? 'rgba(255, 255, 255, 0.8)' : 'rgba(0, 229, 255, 0.45)';
      ctx.beginPath();
      ctx.arc(0, 0, shieldR - 6, -halfArc * 0.9, halfArc * 0.9);
      ctx.stroke();

      // Draw hexagonal honeycomb nodes along the shield arc
      const hexCount = 5;
      for (let i = 0; i < hexCount; i++) {
        const hexAngle = -halfArc * 0.8 + (i / (hexCount - 1)) * (halfArc * 1.6);
        const hx = Math.cos(hexAngle) * shieldR;
        const hy = Math.sin(hexAngle) * shieldR;

        ctx.beginPath();
        const hexSize = 5.5;
        for (let h = 0; h < 6; h++) {
          const ha = (h * Math.PI) / 3;
          const px = hx + Math.cos(ha) * hexSize;
          const py = hy + Math.sin(ha) * hexSize;
          if (h === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fillStyle = isBlocked ? 'rgba(255, 255, 255, 0.9)' : 'rgba(0, 229, 255, 0.25)';
        ctx.fill();
        ctx.stroke();
      }

      ctx.restore();
    }
  }

  // ☄️ ROCK POLYGON ASTEROID RENDERING
  renderRockPolygon(enemy, ctx, r, drawColor) {
    ctx.save();
    ctx.rotate(enemy.rotAngle - enemy.angle); // Apply tumbling asteroid spin

    ctx.beginPath();
    if (enemy.polyPoints && enemy.polyPoints.length > 0) {
      ctx.moveTo(enemy.polyPoints[0].x, enemy.polyPoints[0].y);
      for (let i = 1; i < enemy.polyPoints.length; i++) {
        ctx.lineTo(enemy.polyPoints[i].x, enemy.polyPoints[i].y);
      }
      ctx.closePath();
    } else {
      ctx.arc(0, 0, r, 0, Math.PI * 2);
    }
    ctx.fillStyle = '#160c08';
    ctx.fill();
    ctx.stroke();

    // Internal magma fissures / glowing neon synthwave veins
    ctx.strokeStyle = '#ff5500';
    ctx.lineWidth = 1.8;
    ctx.shadowColor = '#ff5500';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-r * 0.5, -r * 0.3);
    ctx.lineTo(-r * 0.7, -r * 0.6);
    ctx.moveTo(0, 0);
    ctx.lineTo(r * 0.4, -r * 0.4);
    ctx.lineTo(r * 0.6, -r * 0.2);
    ctx.moveTo(0, 0);
    ctx.lineTo(r * 0.3, r * 0.6);
    ctx.stroke();

    ctx.restore();
  }

  // ⚡ EMP NULLIFIER RENDERING
  renderEmpRing(enemy, ctx, r, drawColor) {
    const time = performance.now() * 0.006;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = '#061025';
    ctx.fill();
    ctx.stroke();

    // Dual counter-rotating outer field rings
    ctx.save();
    ctx.rotate(time);
    ctx.setLineDash([8, 6]);
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#00f3ff';
    ctx.strokeRect(-r * 0.8, -r * 0.8, r * 1.6, r * 1.6);
    ctx.restore();

    ctx.save();
    ctx.rotate(-time * 1.3);
    ctx.strokeStyle = '#0088ff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.35, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 🕸️ MATRIX WEAVER RENDERING
  renderWeaverRhomb(enemy, ctx, r, drawColor) {
    ctx.beginPath();
    ctx.moveTo(r * 1.3, 0);
    ctx.lineTo(0, -r * 0.7);
    ctx.lineTo(-r * 0.9, 0);
    ctx.lineTo(0, r * 0.7);
    ctx.closePath();
    ctx.fillStyle = '#051815';
    ctx.fill();
    ctx.stroke();

    // Glowing core crystal
    ctx.fillStyle = '#00ffcc';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.35, 0, Math.PI * 2);
    ctx.fill();
  }

  // 🩹 NANO-REPAIR DRONE RENDERING
  renderMedicCross(enemy, ctx, r, drawColor) {
    const arm = r * 0.45;
    const len = r * 1.1;
    ctx.beginPath();
    ctx.moveTo(-arm, -len);
    ctx.lineTo(arm, -len);
    ctx.lineTo(arm, -arm);
    ctx.lineTo(len, -arm);
    ctx.lineTo(len, arm);
    ctx.lineTo(arm, arm);
    ctx.lineTo(arm, len);
    ctx.lineTo(-arm, len);
    ctx.lineTo(-arm, arm);
    ctx.lineTo(-len, arm);
    ctx.lineTo(-len, -arm);
    ctx.lineTo(-arm, -arm);
    ctx.closePath();
    ctx.fillStyle = '#041f0f';
    ctx.fill();
    ctx.stroke();
  }

  // 🧪 ACID SPITTER RENDERING
  renderAcidSlug(enemy, ctx, r, drawColor) {
    const pulse = Math.sin(performance.now() * 0.012) * 0.15;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.25 * (1 + pulse), r * 0.8, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#0f2605';
    ctx.fill();
    ctx.stroke();

    // Corrosive acid pustules
    ctx.fillStyle = '#39ff14';
    ctx.beginPath();
    ctx.arc(-r * 0.3, -r * 0.25, r * 0.25, 0, Math.PI * 2);
    ctx.arc(r * 0.25, r * 0.2, r * 0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // 🪲 CHITIN BROODMOTHER RENDERING
  renderChitinBeetle(enemy, ctx, r, drawColor) {
    // Heavy carapace oval with segmented ridges
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.1, r * 0.9, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#180525';
    ctx.fill();
    ctx.stroke();

    // Spiked carapace plates
    ctx.strokeStyle = '#c44dff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-r * 0.6, -r * 0.6);
    ctx.lineTo(r * 0.6, -r * 0.6);
    ctx.moveTo(-r * 0.8, 0);
    ctx.lineTo(r * 0.8, 0);
    ctx.moveTo(-r * 0.6, r * 0.6);
    ctx.lineTo(r * 0.6, r * 0.6);
    ctx.stroke();

    // Mandibles
    ctx.strokeStyle = '#e000ff';
    ctx.beginPath();
    ctx.moveTo(r * 0.9, -r * 0.35);
    ctx.lineTo(r * 1.4, -r * 0.2);
    ctx.moveTo(r * 0.9, r * 0.35);
    ctx.lineTo(r * 1.4, r * 0.2);
    ctx.stroke();
  }

  // 🌀 GRAVITON VORTEX RENDERING
  renderGravitonVortex(enemy, ctx, r, drawColor) {
    const time = performance.now() * 0.008;
    ctx.save();
    ctx.rotate(time);
    for (let i = 0; i < 4; i++) {
      ctx.rotate((Math.PI / 2));
      ctx.beginPath();
      ctx.arc(r * 0.5, 0, r * 0.6, 0, Math.PI);
      ctx.stroke();
    }
    ctx.restore();

    ctx.fillStyle = '#100020';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // 🔥 SOLAR RAM RENDERING
  renderSolarSpear(enemy, ctx, r, drawColor) {
    ctx.beginPath();
    ctx.moveTo(r * 1.5, 0);
    ctx.lineTo(-r * 0.8, -r * 0.8);
    ctx.lineTo(-r * 0.3, 0);
    ctx.lineTo(-r * 0.8, r * 0.8);
    ctx.closePath();
    ctx.fillStyle = '#2b0a00';
    ctx.fill();
    ctx.stroke();

    // Flame engine exhaust
    const exhaustPulse = 1 + Math.sin(performance.now() * 0.03) * 0.3;
    ctx.fillStyle = '#ff7700';
    ctx.beginPath();
    ctx.moveTo(-r * 0.4, -r * 0.35);
    ctx.lineTo(-r * 1.3 * exhaustPulse, 0);
    ctx.lineTo(-r * 0.4, r * 0.35);
    ctx.closePath();
    ctx.fill();
  }

  // ❄️ CRYO STRIDER RENDERING
  renderCryoSpider(enemy, ctx, r, drawColor) {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = '#061825';
    ctx.fill();
    ctx.stroke();

    // 4 Cryo Spikes
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      const a = ((i * Math.PI) / 2) + Math.PI / 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8);
      ctx.lineTo(Math.cos(a) * r * 1.6, Math.sin(a) * r * 1.6);
      ctx.stroke();
    }
  }

  // 🌐 HAZARD ZONES (Acid Pools, Graviton Vortexes, Solar Flames)
  renderHazardZones(zones = []) {
    if (!zones || zones.length === 0) return;
    const ctx = this.ctx;
    ctx.save();

    zones.forEach((z) => {
      ctx.save();
      const alpha = Math.min(1.0, z.duration / 1.0);
      ctx.globalAlpha = alpha;

      if (z.type === 'acid') {
        const pulse = 1 + Math.sin(performance.now() * 0.008) * 0.08;
        const grad = ctx.createRadialGradient(z.x, z.y, 0, z.x, z.y, z.radius * pulse);
        grad.addColorStop(0, 'rgba(57, 255, 20, 0.45)');
        grad.addColorStop(0.7, 'rgba(57, 255, 20, 0.2)');
        grad.addColorStop(1, 'rgba(57, 255, 20, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(z.x, z.y, z.radius * pulse, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#39ff14';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(z.x, z.y, z.radius * 0.85 * pulse, 0, Math.PI * 2);
        ctx.stroke();
      } else if (z.type === 'graviton') {
        const time = performance.now() * 0.01;
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = '#bd00ff';
        ctx.lineWidth = 2;
        ctx.shadowColor = '#bd00ff';
        ctx.shadowBlur = 15;
        ctx.beginPath();
        ctx.arc(z.x, z.y, z.radius, 0, Math.PI * 2);
        ctx.stroke();

        ctx.save();
        ctx.translate(z.x, z.y);
        ctx.rotate(time);
        ctx.beginPath();
        ctx.arc(0, 0, z.radius * 0.4, 0, Math.PI);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    });

    ctx.restore();
  }

  // 🔗 ENEMY TETHERS (Nano-Repair Healing Beams & Matrix Weaver Lasers)
  renderEnemyTethers(enemies = []) {
    if (!enemies || enemies.length === 0) return;
    const ctx = this.ctx;
    ctx.save();

    enemies.forEach((e) => {
      // Nano-repair green healing beam
      if (e.type === 'nano_repair' && e.healTarget && e.healTarget.hp > 0) {
        ctx.strokeStyle = '#00ff66';
        ctx.lineWidth = 2.5;
        ctx.shadowColor = '#00ff66';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.moveTo(e.x, e.y);
        ctx.lineTo(e.healTarget.x, e.healTarget.y);
        ctx.stroke();
      }

      // Matrix weaver electric laser cord
      if (e.type === 'matrix_weaver' && e.weaverPartner && e.weaverPartner.hp > 0) {
        ctx.strokeStyle = '#00ffcc';
        ctx.lineWidth = 2;
        ctx.shadowColor = '#00ffcc';
        ctx.shadowBlur = 14;
        ctx.setLineDash([12, 6]);
        ctx.lineDashOffset = -performance.now() * 0.02;
        ctx.beginPath();
        ctx.moveTo(e.x, e.y);
        ctx.lineTo(e.weaverPartner.x, e.weaverPartner.y);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    });

    ctx.restore();
  }

  // 👑 HIVE QUEEN SCYLLA RENDERING
  renderBossScylla(enemy, ctx, r, drawColor) {
    const time = performance.now() * 0.005;
    const pulse = Math.sin(time * 2) * 0.15;

    // 6 animated biomechanical tentacles undulating behind her
    ctx.save();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#b700ff';
    ctx.shadowColor = '#e000ff';
    ctx.shadowBlur = 16;

    for (let t = 0; t < 6; t++) {
      const baseAng = Math.PI - 1.2 + (t / 5) * 2.4;
      const wave = Math.sin(time + t * 1.1) * 24;

      const p0x = Math.cos(baseAng) * (r * 0.6);
      const p0y = Math.sin(baseAng) * (r * 0.6);

      const p1x = Math.cos(baseAng) * (r * 1.1) + Math.cos(baseAng + Math.PI / 2) * wave;
      const p1y = Math.sin(baseAng) * (r * 1.1) + Math.sin(baseAng + Math.PI / 2) * wave;

      const p2x = Math.cos(baseAng) * (r * 1.7) + Math.cos(baseAng + Math.PI / 2) * (wave * 1.6);
      const p2y = Math.sin(baseAng) * (r * 1.7) + Math.sin(baseAng + Math.PI / 2) * (wave * 1.6);

      ctx.beginPath();
      ctx.moveTo(p0x, p0y);
      ctx.quadraticCurveTo(p1x, p1y, p2x, p2y);
      ctx.stroke();

      // Tentacle tip neon stinger
      ctx.fillStyle = '#39ff14';
      ctx.beginPath();
      ctx.arc(p2x, p2y, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Central carapace - Alien Queen Crown
    ctx.beginPath();
    ctx.moveTo(r * 1.3, 0);
    ctx.lineTo(r * 0.6, -r * 0.7);
    ctx.lineTo(0, -r * 0.9);
    ctx.lineTo(-r * 0.8, -r * 0.7);
    ctx.lineTo(-r * (1.1 + pulse), 0);
    ctx.lineTo(-r * 0.8, r * 0.7);
    ctx.lineTo(0, r * 0.9);
    ctx.lineTo(r * 0.6, r * 0.7);
    ctx.closePath();
    ctx.fillStyle = 'rgba(25, 5, 35, 0.92)';
    ctx.fill();
    ctx.stroke();

    // Bioluminescent Brood Sac (pulsing with acid green & violet eggs)
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const sacPulse = 0.8 + Math.sin(time * 3) * 0.25;
    ctx.fillStyle = '#39ff14';
    ctx.shadowColor = '#39ff14';
    ctx.shadowBlur = 22;
    ctx.beginPath();
    ctx.arc(-r * 0.35, 0, r * 0.42 * sacPulse, 0, Math.PI * 2);
    ctx.fill();

    // 4 glowing predatory eyes
    ctx.fillStyle = '#ff0055';
    ctx.beginPath();
    ctx.arc(r * 0.4, -r * 0.35, 4.5, 0, Math.PI * 2);
    ctx.arc(r * 0.4, r * 0.35, 4.5, 0, Math.PI * 2);
    ctx.arc(r * 0.7, -r * 0.2, 4.0, 0, Math.PI * 2);
    ctx.arc(r * 0.7, r * 0.2, 4.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 🌌 THE VOID GORGON RENDERING
  renderBossGorgon(enemy, ctx, r, drawColor) {
    const time = performance.now() * 0.004;

    // 4 Hydra Head serpents radiating outward
    ctx.save();
    for (let h = 0; h < 4; h++) {
      const hAngle = (h * Math.PI / 2) + Math.sin(time * 1.5 + h) * 0.25;
      const headDist = r * 1.15;
      const hx = Math.cos(hAngle) * headDist;
      const hy = Math.sin(hAngle) * headDist;

      // Neck curve
      ctx.strokeStyle = '#ff003c';
      ctx.lineWidth = 4.0;
      ctx.beginPath();
      ctx.moveTo(Math.cos(hAngle) * (r * 0.4), Math.sin(hAngle) * (r * 0.4));
      ctx.lineTo(hx, hy);
      ctx.stroke();

      // Hydra serpent head
      ctx.save();
      ctx.translate(hx, hy);
      ctx.rotate(hAngle);
      ctx.fillStyle = '#1c050f';
      ctx.strokeStyle = '#ff003c';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(14, 0);
      ctx.lineTo(-8, -10);
      ctx.lineTo(-4, 0);
      ctx.lineTo(-8, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Glowing Hydra Eye
      ctx.fillStyle = '#ffe600';
      ctx.beginPath();
      ctx.arc(2, 0, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // Central Antimatter Spire Chassis
    const points = 12;
    ctx.beginPath();
    for (let i = 0; i < points; i++) {
      const a = (i * Math.PI * 2) / points;
      const rad = i % 2 === 0 ? r * 0.95 : r * 0.65;
      const px = Math.cos(a) * rad;
      const py = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = 'rgba(15, 0, 20, 0.95)';
    ctx.fill();
    ctx.stroke();

    // Event Horizon Singularity (Center Black Hole + Accretion Disk Swirl)
    ctx.save();
    ctx.rotate(time * 3);
    ctx.strokeStyle = '#7900ff';
    ctx.lineWidth = 3.5;
    ctx.shadowColor = '#ff003c';
    ctx.shadowBlur = 24;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2);
    ctx.stroke();

    // Accretion spiral rays
    for (let s = 0; s < 4; s++) {
      const sa = (s * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(sa) * (r * 0.15), Math.sin(sa) * (r * 0.15));
      ctx.lineTo(Math.cos(sa + 0.6) * (r * 0.48), Math.sin(sa + 0.6) * (r * 0.48));
      ctx.stroke();
    }

    // Pure pitch-black Event Horizon maw
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // If Singularity Active: Draw gravitational distortion field
    if (enemy.singularityActive) {
      ctx.save();
      ctx.strokeStyle = 'rgba(121, 0, 255, 0.65)';
      ctx.lineWidth = 2.0;
      ctx.setLineDash([12, 8]);
      ctx.beginPath();
      ctx.arc(0, 0, r * 2.4 + Math.sin(time * 8) * 15, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // If Cross Laser Active: Draw 4 Sweeping Death Beams
    if (enemy.crossLaserActive) {
      ctx.save();
      ctx.rotate(enemy.crossLaserAngle - enemy.angle);
      ctx.strokeStyle = 'rgba(255, 0, 60, 0.85)';
      ctx.shadowColor = '#ff003c';
      ctx.shadowBlur = 28;
      ctx.lineWidth = 6;
      for (let l = 0; l < 4; l++) {
        const la = (l * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(la) * 900, Math.sin(la) * 900);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // ☀️ SOLAR COLOSSUS IGNIS RENDERING (Supernova Star-Eater)
  renderBossColossus(enemy, ctx, r, drawColor) {
    const time = performance.now() * 0.005;

    // 1. Blazing Outer Coronal Spikes (8 solar prominence flares)
    ctx.save();
    ctx.rotate(time * 0.6);
    ctx.strokeStyle = '#ff3700';
    ctx.shadowColor = '#ff5500';
    ctx.shadowBlur = 24;
    ctx.lineWidth = 3.5;

    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI * 2) / 8;
      const flarePulse = 1.0 + Math.sin(time * 3 + i) * 0.2;
      const x0 = Math.cos(a) * (r * 0.7);
      const y0 = Math.sin(a) * (r * 0.7);
      const x1 = Math.cos(a) * (r * 1.45 * flarePulse);
      const y1 = Math.sin(a) * (r * 1.45 * flarePulse);

      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();

      // Flare tip sparks
      ctx.fillStyle = '#ffe600';
      ctx.beginPath();
      ctx.arc(x1, y1, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 2. Heavy Molten Armor Plating (Octagonal Star Dreadnought)
    ctx.beginPath();
    const spikes = 8;
    for (let i = 0; i < spikes * 2; i++) {
      const rad = i % 2 === 0 ? r * 1.05 : r * 0.68;
      const a = (i * Math.PI) / spikes;
      const px = Math.cos(a) * rad;
      const py = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = 'rgba(28, 8, 0, 0.96)';
    ctx.fill();
    ctx.strokeStyle = '#ff4400';
    ctx.lineWidth = 3.0;
    ctx.stroke();

    // 3. Counter-Rotating Inner Magma Ring
    ctx.save();
    ctx.rotate(-time * 1.2);
    ctx.strokeStyle = '#ffaa00';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([10, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.45, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // 4. White-Hot Incandescent Fusion Core
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const corePulse = 0.85 + Math.sin(time * 4) * 0.2;
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = '#ffe600';
    ctx.shadowBlur = 32;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.28 * corePulse, 0, Math.PI * 2);
    ctx.fill();

    // Solar Corona Rings
    ctx.strokeStyle = 'rgba(255, 60, 0, 0.6)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.55 * corePulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 🌌 OBLIVION HARBINGER RENDERING (Void Extinction Titan)
  renderBossHarbinger(enemy, ctx, r, drawColor) {
    const time = performance.now() * 0.004;
    const pulse = Math.sin(time * 2.5) * 0.12;

    // 1. 6 Undulating Void Tendrils Trailing Behind
    ctx.save();
    ctx.strokeStyle = '#7b00ff';
    ctx.shadowColor = '#bd00ff';
    ctx.shadowBlur = 18;
    ctx.lineWidth = 3.5;

    for (let i = 0; i < 6; i++) {
      const baseAng = Math.PI - 1.1 + (i / 5) * 2.2;
      const wave = Math.sin(time * 2 + i * 1.3) * 28;

      const p0x = Math.cos(baseAng) * (r * 0.5);
      const p0y = Math.sin(baseAng) * (r * 0.5);
      const p1x = Math.cos(baseAng) * (r * 1.1) + Math.cos(baseAng + Math.PI / 2) * wave;
      const p1y = Math.sin(baseAng) * (r * 1.1) + Math.sin(baseAng + Math.PI / 2) * wave;
      const p2x = Math.cos(baseAng) * (r * 1.8) + Math.cos(baseAng + Math.PI / 2) * (wave * 1.8);
      const p2y = Math.sin(baseAng) * (r * 1.8) + Math.sin(baseAng + Math.PI / 2) * (wave * 1.8);

      ctx.beginPath();
      ctx.moveTo(p0x, p0y);
      ctx.quadraticCurveTo(p1x, p1y, p2x, p2y);
      ctx.stroke();

      // Void Tendril glowing tips
      ctx.fillStyle = '#ff00aa';
      ctx.beginPath();
      ctx.arc(p2x, p2y, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 2. Eldritch Swept-Back Void Wings & Armored Chassis
    ctx.beginPath();
    ctx.moveTo(r * 1.35, 0);
    ctx.lineTo(r * 0.4, -r * 0.85);
    ctx.lineTo(-r * 0.5, -r * 1.25);
    ctx.lineTo(-r * 0.8, -r * 0.6);
    ctx.lineTo(-r * (1.1 + pulse), 0);
    ctx.lineTo(-r * 0.8, r * 0.6);
    ctx.lineTo(-r * 0.5, r * 1.25);
    ctx.lineTo(r * 0.4, r * 0.85);
    ctx.closePath();
    ctx.fillStyle = 'rgba(12, 0, 24, 0.96)';
    ctx.fill();
    ctx.strokeStyle = '#9900ff';
    ctx.lineWidth = 3.2;
    ctx.stroke();

    // Wing energy channels
    ctx.strokeStyle = '#bd00ff';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(r * 0.6, -r * 0.4);
    ctx.lineTo(-r * 0.3, -r * 1.0);
    ctx.moveTo(r * 0.6, r * 0.4);
    ctx.lineTo(-r * 0.3, r * 1.0);
    ctx.stroke();

    // 3. Central Dark Matter Singularity Heart
    ctx.save();
    ctx.rotate(time * 2.4);
    ctx.strokeStyle = '#ff00aa';
    ctx.lineWidth = 2.8;
    ctx.shadowColor = '#bd00ff';
    ctx.shadowBlur = 25;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2);
    ctx.stroke();

    // Black Hole Core
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.32, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Pulsing Violet Eye
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = '#bd00ff';
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.12 * (1.0 + Math.sin(time * 5) * 0.3), 0, Math.PI * 2);
    ctx.fill();
  }

  // 👑 APEX CYBER-OVERMIND RENDERING (Supreme Apex Singularity)
  renderBossOvermind(enemy, ctx, r, drawColor) {
    const time = performance.now() * 0.005;

    // 1. Four Orbiting Cyber Satellite Prisms
    ctx.save();
    for (let p = 0; p < 4; p++) {
      const pAngle = (p * Math.PI / 2) + (time * 1.5);
      const pDist = r * 1.5;
      const px = Math.cos(pAngle) * pDist;
      const py = Math.sin(pAngle) * pDist;

      // Connecting energy laser cord to central chassis
      ctx.strokeStyle = 'rgba(0, 255, 204, 0.4)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(px, py);
      ctx.stroke();

      // Satellite Diamond Prism
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(-time * 3);
      ctx.fillStyle = '#061a1e';
      ctx.strokeStyle = '#00ffcc';
      ctx.shadowColor = '#00ffcc';
      ctx.shadowBlur = 14;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(12, 0);
      ctx.lineTo(0, -9);
      ctx.lineTo(-12, 0);
      ctx.lineTo(0, 9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Prism glowing center
      ctx.fillStyle = '#ffe600';
      ctx.beginPath();
      ctx.arc(0, 0, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // 2. Concentric Counter-Rotating Outer Cyber-Hex
    ctx.save();
    ctx.rotate(time * 0.8);
    ctx.strokeStyle = '#00ffcc';
    ctx.shadowColor = '#00ffcc';
    ctx.shadowBlur = 22;
    ctx.lineWidth = 3.0;

    ctx.beginPath();
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI * 2) / 12;
      const rad = i % 2 === 0 ? r * 1.15 : r * 0.85;
      const x = Math.cos(a) * rad;
      const y = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = 'rgba(2, 18, 22, 0.96)';
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // 3. Inner Rotating Gold Circuit Octagon
    ctx.save();
    ctx.rotate(-time * 1.4);
    ctx.strokeStyle = '#ffe600';
    ctx.shadowColor = '#ffe600';
    ctx.shadowBlur = 18;
    ctx.lineWidth = 2.5;

    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const x = Math.cos(a) * (r * 0.6);
      const y = Math.sin(a) * (r * 0.6);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.restore();

    // 4. Apex White-Gold Hyper-Cube Matrix Core
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const corePulse = 0.9 + Math.sin(time * 5) * 0.25;
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = '#00ffcc';
    ctx.shadowBlur = 32;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.3 * corePulse, 0, Math.PI * 2);
    ctx.fill();

    // Matrix Ring Pulse
    ctx.strokeStyle = 'rgba(0, 255, 204, 0.8)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.5 * corePulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 🐉 COSMIC CHIMERA OUROBOROS RENDERING (Dimensional Chaos Dragon)
  renderBossOuroboros(enemy, ctx, r, drawColor) {
    const time = performance.now() * 0.005;

    // 1. Dual Interlocked Infinity Rings (Hyperspace Gateway)
    ctx.save();
    ctx.rotate(time * 0.7);
    ctx.strokeStyle = '#ff00aa';
    ctx.shadowColor = '#ff0077';
    ctx.shadowBlur = 24;
    ctx.lineWidth = 3.0;

    for (let side = -1; side <= 1; side += 2) {
      ctx.beginPath();
      ctx.ellipse(side * (r * 0.45), 0, r * 0.65, r * 0.38, (side * time * 0.5), 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    // 2. 8 Undulating Serpent Claws & Dimensional Scales
    ctx.save();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI * 2) / 8 + time * 0.4;
      const wave = Math.sin(time * 3 + i * 1.5) * 18;
      const x1 = Math.cos(a) * (r * 1.25) + Math.cos(a + Math.PI / 2) * wave;
      const y1 = Math.sin(a) * (r * 1.25) + Math.sin(a + Math.PI / 2) * wave;

      ctx.strokeStyle = i % 2 === 0 ? '#ff00aa' : '#00f3ff';
      ctx.shadowColor = ctx.strokeStyle;
      ctx.shadowBlur = 16;
      ctx.lineWidth = 2.5;

      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (r * 0.4), Math.sin(a) * (r * 0.4));
      ctx.quadraticCurveTo(Math.cos(a) * (r * 0.8), Math.sin(a) * (r * 0.8), x1, y1);
      ctx.stroke();

      // Astral Talon
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(x1, y1, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 3. Central Twin-Headed Cyber-Chimera Armor
    ctx.beginPath();
    ctx.moveTo(r * 1.3, 0); // Front Horn
    ctx.lineTo(r * 0.7, -r * 0.8);
    ctx.lineTo(-r * 0.3, -r * 1.15);
    ctx.lineTo(-r * 0.9, -r * 0.6);
    ctx.lineTo(-r * 1.3, 0); // Tail
    ctx.lineTo(-r * 0.9, r * 0.6);
    ctx.lineTo(-r * 0.3, r * 1.15);
    ctx.lineTo(r * 0.7, r * 0.8);
    ctx.closePath();

    ctx.fillStyle = 'rgba(25, 0, 30, 0.96)';
    ctx.fill();
    ctx.strokeStyle = '#ff00aa';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    // Twin Dragon Visors
    ctx.fillStyle = '#00f3ff';
    ctx.shadowColor = '#00f3ff';
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.ellipse(r * 0.45, -r * 0.3, 10, 4, 0.4, 0, Math.PI * 2);
    ctx.ellipse(r * 0.45, r * 0.3, 10, 4, -0.4, 0, Math.PI * 2);
    ctx.fill();

    // 4. Chaos Rift Dimensional Core
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const corePulse = 0.9 + Math.sin(time * 6) * 0.2;
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = '#ff00aa';
    ctx.shadowBlur = 35;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.28 * corePulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 👑 CHRONOS DEUS PRIME RENDERING (The Primordial God-Engine)
  renderBossChronosDeus(enemy, ctx, r, drawColor) {
    const time = performance.now() * 0.004;

    // 1. Six Radiant Celestial Seraph Wings (Godlike Span)
    ctx.save();
    ctx.strokeStyle = '#ffe600';
    ctx.shadowColor = '#ffaa00';
    ctx.shadowBlur = 28;
    ctx.lineWidth = 3.5;

    for (let wing = 0; wing < 6; wing++) {
      const baseAng = (wing * Math.PI) / 3 + Math.sin(time * 2 + wing) * 0.08;
      const wingLength = r * 1.55;

      ctx.beginPath();
      ctx.moveTo(0, 0);
      const tipX = Math.cos(baseAng) * wingLength;
      const tipY = Math.sin(baseAng) * wingLength;
      const ctrlX = Math.cos(baseAng + 0.35) * (wingLength * 0.7);
      const ctrlY = Math.sin(baseAng + 0.35) * (wingLength * 0.7);

      ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
      ctx.stroke();

      // Wing feathers
      for (let f = 1; f <= 3; f++) {
        const fx0 = tipX * (f / 3.5);
        const fy0 = tipY * (f / 3.5);
        const fx1 = fx0 + Math.cos(baseAng + 0.6) * (30 * f);
        const fy1 = fy0 + Math.sin(baseAng + 0.6) * (30 * f);
        ctx.beginPath();
        ctx.moveTo(fx0, fy0);
        ctx.lineTo(fx1, fy1);
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(fx1, fy1, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    // 2. Triple Concentric Clockwork Gyro-Rings
    [
      { rad: r * 1.15, speed: 0.9, color: '#ffe600', dash: [14, 8] },
      { rad: r * 0.85, speed: -1.3, color: '#ffffff', dash: [10, 6] },
      { rad: r * 0.55, speed: 1.8, color: '#ff7700', dash: [8, 4] }
    ].forEach((ring) => {
      ctx.save();
      ctx.rotate(time * ring.speed);
      ctx.strokeStyle = ring.color;
      ctx.shadowColor = ring.color;
      ctx.shadowBlur = 20;
      ctx.lineWidth = 2.8;
      ctx.setLineDash(ring.dash);
      ctx.beginPath();
      ctx.arc(0, 0, ring.rad, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    });

    // 3. Central Twelve-Point Divine Chronos Chassis
    ctx.beginPath();
    const spikes = 12;
    for (let i = 0; i < spikes * 2; i++) {
      const rad = i % 2 === 0 ? r * 0.92 : r * 0.55;
      const a = (i * Math.PI) / spikes;
      const px = Math.cos(a) * rad;
      const py = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = 'rgba(25, 20, 2, 0.98)';
    ctx.fill();
    ctx.strokeStyle = '#ffe600';
    ctx.lineWidth = 3.2;
    ctx.stroke();

    // 4. Blinding Genesis Supernova God-Core
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const corePulse = 1.0 + Math.sin(time * 5) * 0.28;
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = '#fffb00';
    ctx.shadowBlur = 40;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.32 * corePulse, 0, Math.PI * 2);
    ctx.fill();

    // Holy Nova Flares
    ctx.strokeStyle = 'rgba(255, 230, 0, 0.9)';
    ctx.lineWidth = 2.5;
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4 + time * 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * (r * 0.75 * corePulse), Math.sin(a) * (r * 0.75 * corePulse));
      ctx.stroke();
    }
    ctx.restore();
  }

  renderBossWorldBar(boss) {
    const ctx = this.ctx;
    ctx.save();
    const barWidth = 150;
    const barHeight = 8;
    const bx = boss.x - barWidth / 2;
    const by = boss.y - boss.radius - 26;

    ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    ctx.fillRect(bx - 2, by - 2, barWidth + 4, barHeight + 4);

    const hpRatio = Math.max(0, boss.hp / boss.maxHp);
    ctx.fillStyle = boss.color;
    ctx.shadowColor = boss.color;
    ctx.shadowBlur = 10;
    ctx.fillRect(bx, by, barWidth * hpRatio, barHeight);

    ctx.restore();
  }

  // Draw Projectiles (single fallback)
  renderBullet(b) {
    const ctx = this.ctx;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    if (b.isEnemy) this._drawEnemyBullet(ctx, b);
    else this._drawPlayerBullet(ctx, b);
    ctx.restore();
  }

  // High-performance batched PLAYER bullet rendering (Friendly Hero Lasers)
  renderPlayerBullets(bullets) {
    if (!bullets || bullets.length === 0) return;
    const ctx = this.ctx;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < bullets.length; i++) {
      this._drawPlayerBullet(ctx, bullets[i]);
    }
    ctx.restore();
  }

  // High-performance batched ENEMY bullet rendering (High-threat warning & hostile red hazard halo)
  renderEnemyBullets(bullets) {
    if (!bullets || bullets.length === 0) return;
    const ctx = this.ctx;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < bullets.length; i++) {
      this._drawEnemyBullet(ctx, bullets[i]);
    }
    ctx.restore();
  }

  // Backward-compatible fallback dispatcher
  renderBullets(bullets) {
    if (!bullets || bullets.length === 0) return;
    const ctx = this.ctx;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < bullets.length; i++) {
      const b = bullets[i];
      if (b.isEnemy) this._drawEnemyBullet(ctx, b);
      else this._drawPlayerBullet(ctx, b);
    }
    ctx.restore();
  }

  _drawPlayerBullet(ctx, b) {
    const ang = Math.atan2(b.vy || 0, b.vx || 0);
    const r = b.radius || 4;
    const col = b.color || '#00f3ff';

    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(ang);

    if (b.isBeam) {
      const len = b.length || 36;
      ctx.strokeStyle = col;
      ctx.lineWidth = r * 2.2;
      ctx.beginPath();
      ctx.moveTo(-len, 0);
      ctx.lineTo(0, 0);
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = r * 0.9;
      ctx.beginPath();
      ctx.moveTo(-len * 0.8, 0);
      ctx.lineTo(0, 0);
      ctx.stroke();
    } else {
      // Sleek Cyber Laser Dart
      const len = Math.max(12, r * 3.0);
      const grad = ctx.createLinearGradient(r * 1.2, 0, -len, 0);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.3, col);
      grad.addColorStop(1, 'rgba(0, 243, 255, 0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(r * 1.2, 0);
      ctx.lineTo(0, r * 0.7);
      ctx.lineTo(-len, 0);
      ctx.lineTo(0, -r * 0.7);
      ctx.closePath();
      ctx.fill();

      // Sharp white photon core
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(1, r * 0.4), 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  _drawEnemyBullet(ctx, b) {
    const ang = Math.atan2(b.vy || 0, b.vx || 0);
    const r = b.radius || 8;
    const now = performance.now();
    const pulse = 0.75 + Math.sin(now * 0.016 + b.x * 0.1) * 0.25;

    ctx.save();
    ctx.translate(b.x, b.y);

    // 1. Hostile Red Hazard Warning Halo (Unmistakable threat indicator in peripheral vision)
    ctx.strokeStyle = `rgba(255, 0, 60, ${(0.6 * pulse).toFixed(2)})`;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.75 * pulse, 0, Math.PI * 2);
    ctx.stroke();

    // 2. Barbed Hazard Brackets around threat perimeter
    ctx.strokeStyle = 'rgba(255, 70, 0, 0.75)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.35, ang - 0.75, ang + 0.75);
    ctx.stroke();

    // 3. Directional Lethal Plasma Body aligned with velocity
    ctx.rotate(ang);

    if (b.isAcidSpore) {
      // Toxic corrosive spiked spore
      ctx.fillStyle = '#39ff14';
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(57, 255, 20, 0.5)';
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.8);
      ctx.lineTo(-r * 2.2, 0);
      ctx.lineTo(0, r * 0.8);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (b.isFreezeBullet) {
      // Jagged Cryo frost shard
      ctx.fillStyle = '#70d6ff';
      ctx.beginPath();
      ctx.moveTo(r * 1.5, 0);
      ctx.lineTo(-r * 0.8, -r * 0.9);
      ctx.lineTo(-r * 1.6, 0);
      ctx.lineTo(-r * 0.8, r * 0.9);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.35, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // High-Velocity Red/Orange Plasma Comet Dart (Pointed needle nose + fiery plasma wake)
      const tailLen = Math.max(16, r * 2.8);
      const grad = ctx.createLinearGradient(r * 1.4, 0, -tailLen, 0);
      grad.addColorStop(0, '#ffffff'); // Incandescent white-hot tip
      grad.addColorStop(0.25, '#ffdd00'); // Searing flare
      grad.addColorStop(0.55, '#ff2200'); // Danger crimson
      grad.addColorStop(1, 'rgba(255, 0, 60, 0)'); // Dissipating wake

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(r * 1.4, 0); // Sharp forward nose
      ctx.lineTo(0, r * 0.95);
      ctx.lineTo(-tailLen, 0); // Trailing fiery tail
      ctx.lineTo(0, -r * 0.95);
      ctx.closePath();
      ctx.fill();

      // Searing core spark
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(1.5, r * 0.4), 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  _drawSingleBullet(ctx, b) {
    if (b.isEnemy) this._drawEnemyBullet(ctx, b);
    else this._drawPlayerBullet(ctx, b);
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
    ctx.shadowBlur = 20;

    ctx.beginPath();
    ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Draw Dynamic High-Voltage Tesla Chain Lightning Arcs
  renderTeslaLightningArcs(arcs) {
    if (!arcs || arcs.length === 0) return;
    const ctx = this.ctx;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    for (let i = 0; i < arcs.length; i++) {
      const arc = arcs[i];
      const alpha = Math.max(0, arc.life / (arc.maxLife || 0.18));
      const col = arc.color || '#00ff66';

      // Outer plasma glow
      ctx.strokeStyle = col;
      ctx.lineWidth = (arc.width || 3.0) * (0.6 + alpha * 0.4);
      ctx.shadowColor = col;
      ctx.shadowBlur = 18;
      ctx.globalAlpha = alpha;

      ctx.beginPath();
      arc.segments.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.stroke();

      // Inner electric core (pure white-hot arc)
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(1, (arc.width || 3.0) * 0.4);
      ctx.shadowBlur = 6;
      ctx.beginPath();
      arc.segments.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.stroke();
    }

    ctx.restore();
  }

  // Draw Collectible XP Gems & Power-ups (3D Faceted Crystal Prisms, completely distinct from bullets)
  renderPickup(p, player = null) {
    const ctx = this.ctx;
    ctx.save();

    // 1. Tractor Beam Suction Line: when magnetized, render radiant filament connecting gem to player ship
    if (player && (p.isMagnetized || p.magnetized || Math.hypot(player.x - p.x, player.y - p.y) < (player.pickupRadius || 180))) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = p.val >= 100 ? 'rgba(255, 215, 0, 0.45)' : (p.val >= 30 ? 'rgba(0, 210, 255, 0.45)' : 'rgba(0, 255, 170, 0.45)');
      ctx.lineWidth = 1.4;
      ctx.setLineDash([6, 4]);
      ctx.lineDashOffset = -performance.now() * 0.02;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(player.x, player.y);
      ctx.stroke();
      ctx.restore();
    }

    ctx.translate(p.x, p.y);
    const bob = Math.sin(performance.now() * 0.006 + (p.x * 0.1 + p.y * 0.1)) * 3.5;
    ctx.translate(0, bob);

    if (p.type === 'heal') {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = '#00ff88';
      ctx.shadowColor = '#00ff88';
      ctx.shadowBlur = 12;
      ctx.font = '700 18px "Orbitron", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('➕', 0, 0);
      ctx.restore();
    } else if (p.type === 'bomb') {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = '#ff0055';
      ctx.shadowColor = '#ff0055';
      ctx.shadowBlur = 12;
      ctx.font = '700 18px "Orbitron", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('💣', 0, 0);
      ctx.restore();
    } else if (p.type === 'magnet') {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = '#00f3ff';
      ctx.shadowColor = '#00f3ff';
      ctx.shadowBlur = 12;
      ctx.font = '700 18px "Orbitron", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🧲', 0, 0);
      ctx.restore();
    } else if (p.type === 'clock') {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const now = performance.now() * 0.003;
      // Pulsing Chrono Halo
      const ringR = 14 + Math.sin(now * 4) * 2.5;
      ctx.strokeStyle = '#00f3ff';
      ctx.lineWidth = 2.0;
      ctx.shadowColor = '#00f3ff';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(0, 0, ringR, 0, Math.PI * 2);
      ctx.stroke();

      // Outer radial minute markers
      for (let m = 0; m < 4; m++) {
        const ma = (Math.PI / 2) * m;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ma) * (ringR - 3), Math.sin(ma) * (ringR - 3));
        ctx.lineTo(Math.cos(ma) * (ringR + 2), Math.sin(ma) * (ringR + 2));
        ctx.stroke();
      }

      ctx.fillStyle = '#ffffff';
      ctx.font = '700 18px "Orbitron", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('⏱️', 0, 0);

      // Micro subtitle
      ctx.fillStyle = '#00f3ff';
      ctx.font = '900 9px "Orbitron", sans-serif';
      ctx.fillText('FREEZE', 0, 20);
      ctx.restore();
    } else if (p.type === 'equipment') {
      // Rare Boss Equipment Loot Artifact
      const cfg = (window.EQUIPMENT_DATABASE && p.itemId) ? window.EQUIPMENT_DATABASE[p.itemId] : null;
      const rCfg = (cfg && window.EQUIPMENT_RARITIES) ? window.EQUIPMENT_RARITIES[cfg.rarity] : { color: '#ffaa00', glow: 'rgba(255, 170, 0, 0.7)' };
      const col = rCfg.color || '#ffaa00';
      const now = performance.now() * 0.003;

      ctx.save();
      // 1. Vertical holy/cosmic beacon pillar
      const glowCol = rCfg.glow || 'rgba(255, 170, 0, 0.45)';
      const beaconGrad = ctx.createLinearGradient(0, -90, 0, 10);
      beaconGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
      beaconGrad.addColorStop(0.7, glowCol);
      beaconGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = beaconGrad;
      ctx.fillRect(-6, -85, 12, 90);

      // 2. Pulsing concentric aura
      const pulseR = 20 + Math.sin(now * 3) * 5;
      const auraGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, pulseR);
      auraGrad.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
      auraGrad.addColorStop(0.4, col);
      auraGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = auraGrad;
      ctx.beginPath();
      ctx.arc(0, 0, pulseR, 0, Math.PI * 2);
      ctx.fill();

      // 3. Rotating hexagonal cyber-capsule frame
      ctx.save();
      ctx.rotate(now);
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.5;
      ctx.shadowColor = col;
      ctx.shadowBlur = 16;
      ctx.beginPath();
      for (let s = 0; s < 6; s++) {
        const ang = (Math.PI / 3) * s;
        const hx = Math.cos(ang) * 15;
        const hy = Math.sin(ang) * 15;
        if (s === 0) ctx.moveTo(hx, hy);
        else ctx.lineTo(hx, hy);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.restore();

      // 4. Equipment item icon
      ctx.font = '700 16px "Orbitron", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText((cfg && cfg.icon) || '🎁', 0, 0);

      // 5. Rarity diamond marker underneath
      ctx.fillStyle = col;
      ctx.shadowBlur = 8;
      ctx.font = '900 10px "Orbitron", sans-serif';
      ctx.fillText('✦ LOOT ✦', 0, 22);

      ctx.restore();
    } else if (p.type === 'tactical_drone') {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const now = performance.now() * 0.003;
      const ringR = 15 + Math.sin(now * 5) * 3;

      // Outer tactical targeting brackets
      ctx.strokeStyle = '#00f3ff';
      ctx.lineWidth = 1.8;
      ctx.shadowColor = '#00f3ff';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(0, 0, ringR, 0, Math.PI * 2);
      ctx.stroke();

      // Rotating satellite cross-brackets
      ctx.save();
      ctx.rotate(now * 1.5);
      for (let b = 0; b < 4; b++) {
        ctx.rotate(Math.PI / 2);
        ctx.fillStyle = '#00f3ff';
        ctx.fillRect(ringR - 2, -2, 5, 4);
      }
      ctx.restore();

      ctx.fillStyle = '#ffffff';
      ctx.font = '700 17px "Orbitron", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🎯', 0, 0);

      ctx.fillStyle = '#00f3ff';
      ctx.font = '900 9px "Orbitron", sans-serif';
      ctx.fillText('WINGMAN', 0, 20);
      ctx.restore();
    } else {
      // 3D FACETED CRYSTAL PRISM (Octahedral Gemstone) - 4 Scaled Tiers
      const r = p.val >= 220 ? 13.5 : (p.val >= 80 ? 10.5 : (p.val >= 25 ? 8.2 : 6.0));
      const rot = performance.now() * 0.0028 + (p.x * 0.04 + p.y * 0.04);
      const cosR = Math.cos(rot);
      const sinR = Math.sin(rot);

      // Soft ambient floor shadow underneath crystal
      ctx.save();
      ctx.scale(1, 0.38);
      const shadowCol = p.val >= 220 ? 'rgba(255, 0, 85, 0.28)' : (p.val >= 80 ? 'rgba(255, 215, 0, 0.22)' : (p.val >= 25 ? 'rgba(0, 180, 255, 0.20)' : 'rgba(0, 255, 170, 0.20)'));
      ctx.fillStyle = shadowCol;
      ctx.beginPath();
      ctx.arc(0, (r * 2.8) / 0.38, r * 1.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Coronal pulsing aura for Radiant Ruby Hyper-Prism
      if (p.val >= 220) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const auraR = r * 1.6 + Math.sin(performance.now() * 0.005) * 3;
        const auraGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, auraR);
        auraGrad.addColorStop(0, 'rgba(255, 50, 100, 0.45)');
        auraGrad.addColorStop(1, 'rgba(255, 0, 85, 0)');
        ctx.fillStyle = auraGrad;
        ctx.beginPath();
        ctx.arc(0, 0, auraR, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Gemstone Shaded Palette
      let colors;
      if (p.val >= 220) {
        // Tier 4: Radiant Ruby Hyper-Prism (Crimson Nova)
        colors = {
          top: '#ffe6ed', left: '#ff0055', right: '#d60047',
          botLeft: '#990033', botRight: '#5e0020', edge: 'rgba(255, 180, 210, 0.95)'
        };
      } else if (p.val >= 80) {
        // Tier 3: Epic Sun Gold / Amber Citrine
        colors = {
          top: '#fff8cc', left: '#ffd700', right: '#ffaa00',
          botLeft: '#cc7700', botRight: '#994400', edge: 'rgba(255, 240, 180, 0.85)'
        };
      } else if (p.val >= 25) {
        // Tier 2: Rare Sapphire Azure
        colors = {
          top: '#d8f6ff', left: '#00d2ff', right: '#0099e6',
          botLeft: '#0066cc', botRight: '#003e8a', edge: 'rgba(180, 235, 255, 0.85)'
        };
      } else {
        // Tier 1: Common Emerald Jade
        colors = {
          top: '#e0ffe8', left: '#00ffaa', right: '#00d68f',
          botLeft: '#009966', botRight: '#005f3e', edge: 'rgba(180, 255, 220, 0.85)'
        };
      }

      // 3D Facet Vertex Coordinates
      const topY = -r * 1.4;
      const botY = r * 1.4;
      const midY = sinR * 1.6;
      const leftX = -r * 0.95 * Math.abs(cosR);
      const rightX = r * 0.95 * Math.abs(cosR);

      // Top-Left Facet
      ctx.fillStyle = cosR >= 0 ? colors.left : colors.right;
      ctx.beginPath();
      ctx.moveTo(0, topY);
      ctx.lineTo(leftX, midY);
      ctx.lineTo(0, midY * 0.5);
      ctx.closePath();
      ctx.fill();

      // Top-Right Facet
      ctx.fillStyle = cosR >= 0 ? colors.right : colors.left;
      ctx.beginPath();
      ctx.moveTo(0, topY);
      ctx.lineTo(rightX, midY);
      ctx.lineTo(0, midY * 0.5);
      ctx.closePath();
      ctx.fill();

      // Bottom-Left Facet
      ctx.fillStyle = cosR >= 0 ? colors.botLeft : colors.botRight;
      ctx.beginPath();
      ctx.moveTo(leftX, midY);
      ctx.lineTo(0, botY);
      ctx.lineTo(0, midY * 0.5);
      ctx.closePath();
      ctx.fill();

      // Bottom-Right Facet
      ctx.fillStyle = cosR >= 0 ? colors.botRight : colors.botLeft;
      ctx.beginPath();
      ctx.moveTo(rightX, midY);
      ctx.lineTo(0, botY);
      ctx.lineTo(0, midY * 0.5);
      ctx.closePath();
      ctx.fill();

      // Crisp Crystal Edge Lines
      ctx.strokeStyle = colors.edge;
      ctx.lineWidth = 0.95;
      ctx.beginPath();
      ctx.moveTo(0, topY);
      ctx.lineTo(leftX, midY);
      ctx.lineTo(0, botY);
      ctx.lineTo(rightX, midY);
      ctx.closePath();
      ctx.moveTo(0, topY);
      ctx.lineTo(0, botY);
      ctx.stroke();

      // Vertex Sparkle Glint on apex (star cross flare)
      const glintPhase = (performance.now() * 0.0035 + (p.x * 0.08)) % (Math.PI * 2);
      if (glintPhase < 0.75) {
        const flareSize = (1 - glintPhase / 0.75) * (r * 0.85);
        ctx.save();
        ctx.translate(0, topY);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(-flareSize, 0); ctx.lineTo(flareSize, 0);
        ctx.moveTo(0, -flareSize); ctx.lineTo(0, flareSize);
        ctx.stroke();
        ctx.restore();
      }
    }

    ctx.restore();
  }

  // Draw Animated Holographic Crosshair
  renderCrosshair(worldX, worldY) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(worldX, worldY);

    this.reticleAngle += 0.02;
    ctx.rotate(this.reticleAngle);

    ctx.strokeStyle = '#00f3ff';
    ctx.shadowColor = '#00f3ff';
    ctx.shadowBlur = 8;
    ctx.lineWidth = 1.5;

    // Outer brackets
    const size = 16;
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath();
      ctx.moveTo(size - 6, size);
      ctx.lineTo(size, size);
      ctx.lineTo(size, size - 6);
      ctx.stroke();
    }

    // Inner laser dot
    ctx.fillStyle = '#ff0055';
    ctx.shadowColor = '#ff0055';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // Render Post-Processing & CRT scanlines on screen canvas
  renderPostProcess() {
    const ctx = this.ctx;

    // Track FPS
    this.frames++;
    const now = performance.now();
    if (now - this.lastFpsUpdate >= 1000) {
      this.fps = Math.round((this.frames * 1000) / (now - this.lastFpsUpdate));
      this.frames = 0;
      this.lastFpsUpdate = now;
    }

    // Mobile / Desktop optimized scanline & vignette:
    // Scanlines are rendered via GPU CSS overlay (.scanlines-overlay).
    // Vignette drawn only when bloom/effects enabled on desktop
    if (this.enableScanlines && !this.isMobile) {
      ctx.save();
      const grad = ctx.createRadialGradient(
        this.width / 2, this.height / 2, this.width * 0.35,
        this.width / 2, this.height / 2, this.width * 0.75
      );
      grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
      grad.addColorStop(1, 'rgba(3, 4, 12, 0.5)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);
      ctx.restore();
    }

    // Show FPS in top-right corner if enabled
    if (this.showFps) {
      ctx.save();
      ctx.font = '700 12px "Orbitron", sans-serif';
      ctx.fillStyle = this.fps >= 55 ? '#00ff66' : (this.fps >= 30 ? '#ffe600' : '#ff0055');
      ctx.textAlign = 'right';
      ctx.fillText(`${this.fps} FPS`, this.width - 24, 28);
      ctx.restore();
    }
  }

  initHyperspaceStreaks() {
    this.warpStreaks = [];
    for (let i = 0; i < 160; i++) {
      this.warpStreaks.push({
        x: (Math.random() - 0.5) * 2000,
        y: (Math.random() - 0.5) * 2000,
        z: 10 + Math.random() * 990,
        pz: 10 + Math.random() * 990,
        color: Math.random() > 0.35 ? '#00f3ff' : (Math.random() > 0.5 ? '#ffe600' : '#ffffff'),
        width: 1.2 + Math.random() * 2.4
      });
    }
  }

  // World-space hyper-speed engine exhaust flare
  renderWarpPlasmaExhaust(player, progress = 1.0) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.rotate(player.angle);

    const beamLen = 220 + Math.random() * 120;
    const grad = ctx.createLinearGradient(0, 0, -beamLen, 0);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.15, '#00f3ff');
    grad.addColorStop(0.5, 'rgba(0, 150, 255, 0.45)');
    grad.addColorStop(1, 'transparent');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(-10, -8);
    ctx.lineTo(-beamLen, -22);
    ctx.lineTo(-beamLen, 22);
    ctx.lineTo(-10, 8);
    ctx.closePath();
    ctx.fill();

    // Secondary inner core
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.beginPath();
    ctx.moveTo(-8, -4);
    ctx.lineTo(-beamLen * 0.45, -8);
    ctx.lineTo(-beamLen * 0.45, 8);
    ctx.lineTo(-8, 4);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  // Screen-space Hyperspace Warp Streaks & Relativistic Motion Blur
  renderHyperspaceMotionBlur(screenX, screenY, progress = 1.0, sectorColor = '#00f3ff') {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    const cx = screenX || w / 2;
    const cy = screenY || h / 2;

    ctx.save();

    // 1. Radial Speed Vignette & Peripheral Motion Blur
    const grad = ctx.createRadialGradient(cx, cy, Math.min(w, h) * 0.2, cx, cy, Math.max(w, h) * 0.75);
    grad.addColorStop(0, 'transparent');
    grad.addColorStop(0.55, 'rgba(0, 243, 255, 0.08)');
    grad.addColorStop(0.85, 'rgba(3, 8, 28, 0.65)');
    grad.addColorStop(1, 'rgba(2, 4, 18, 0.9)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // 2. Relativistic Hyper-speed Warp Streaks zooming past camera
    for (let i = 0; i < this.warpStreaks.length; i++) {
      const s = this.warpStreaks[i];
      s.z -= 42;
      if (s.z <= 12) {
        s.z = 1000;
        s.pz = 1000;
        s.x = (Math.random() - 0.5) * w * 2.0;
        s.y = (Math.random() - 0.5) * h * 2.0;
      }

      const k = 380 / s.z;
      const px = cx + s.x * k;
      const py = cy + s.y * k;

      const pk = 380 / s.pz;
      const prevX = cx + s.x * pk;
      const prevY = cy + s.y * pk;
      s.pz = s.z;

      if (px >= -50 && px <= w + 50 && py >= -50 && py <= h + 50) {
        ctx.strokeStyle = s.color;
        ctx.lineWidth = Math.max(1, s.width * k * 0.9);
        ctx.beginPath();
        ctx.moveTo(prevX, prevY);
        ctx.lineTo(px, py);
        ctx.stroke();
      }
    }

    // 3. Chromatic Warp Cones (Light distortion lines)
    ctx.strokeStyle = 'rgba(0, 243, 255, 0.35)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 10; i++) {
      const ang = (i / 10) * Math.PI * 2 + (1 - progress) * 3;
      const r1 = Math.min(w, h) * 0.3;
      const r2 = Math.max(w, h) * 0.75;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
      ctx.lineTo(cx + Math.cos(ang) * r2, cy + Math.sin(ang) * r2);
      ctx.stroke();
    }

    ctx.restore();
  }
}

// Expose on window
window.CanvasRenderer = CanvasRenderer;
window.ParticlePool = ParticlePool;
window.Camera = Camera;
