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
      ('ontouchstart' in window && Math.min(window.innerWidth, window.innerHeight) <= 1024);
    CanvasRenderer.isMobileOptimized = this.isMobile;

    // Clamp DPR to avoid 3x pixel inflation on mobile (1080x2400 is already extremely dense)
    this.dpr = this.isMobile
      ? Math.min(window.devicePixelRatio || 1, 1.25)
      : Math.min(window.devicePixelRatio || 1, 1.75);

    this.camera = new Camera();
    // 600 particles on mobile, 2000 on desktop
    this.particles = new ParticlePool(this.isMobile ? 600 : 2000);

    // Hit-stop freeze frame timer
    this.hitStopTimer = 0;

    // Feature Toggles (managed via SettingsManager)
    this.enableBloom = !this.isMobile;
    this.allowShadowBlur = !this.isMobile && this.enableBloom;
    CanvasRenderer.allowShadowBlur = this.allowShadowBlur;
    this.enableScanlines = false; // Scanlines handled via GPU CSS overlay
    this.enableDynamicLighting = true;
    this.showFps = true;
    this.shakeMultiplier = 1.0;

    // Cached radial glow textures to avoid per-frame createRadialGradient allocations
    this._glowSprites = new Map();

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

    // Preload Ultra-HD Animated Boss Sprites (512x512)
    this.bossSprites = {
      giga_behemoth: new Image(),
      hive_queen_scylla: new Image(),
      chrono_leviathan: new Image(),
      void_gorgon: new Image(),
      nexus_architect: new Image(),
      solar_colossus: new Image(),
      oblivion_harbinger: new Image(),
      apex_overmind: new Image()
    };
    this.bossSprites.giga_behemoth.src = 'assets/sprite_boss_giga_behemoth.png?v=3';
    this.bossSprites.hive_queen_scylla.src = 'assets/sprite_boss_hive_queen_scylla.png?v=3';
    this.bossSprites.chrono_leviathan.src = 'assets/sprite_boss_chrono_leviathan.png?v=3';
    this.bossSprites.void_gorgon.src = 'assets/sprite_boss_void_gorgon.png?v=3';
    this.bossSprites.nexus_architect.src = 'assets/sprite_boss_nexus_architect.png?v=3';
    this.bossSprites.solar_colossus.src = 'assets/sprite_boss_solar_colossus.png?v=3';
    this.bossSprites.oblivion_harbinger.src = 'assets/sprite_boss_oblivion_harbinger.png?v=3';
    this.bossSprites.apex_overmind.src = 'assets/sprite_boss_apex_overmind.png?v=3';

    // Hyperspace Warp Streaks & Relativistic Speed Blur
    this.initHyperspaceStreaks();

    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    this.isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
      ('ontouchstart' in window && Math.min(window.innerWidth, window.innerHeight) <= 1024);
    CanvasRenderer.isMobileOptimized = this.isMobile;
    this.dpr = this.isMobile
      ? Math.min(window.devicePixelRatio || 1, 1.25)
      : Math.min(window.devicePixelRatio || 1, 1.75);

    const w = window.innerWidth;
    const h = window.innerHeight;
    const cw = Math.round(w * this.dpr);
    const ch = Math.round(h * this.dpr);
    this.width = w;
    this.height = h;
    if (this.canvas.width !== cw || this.canvas.height !== ch) {
      this.canvas.width = cw;
      this.canvas.height = ch;
    }
    this.ctx.setTransform(1, 0, 0, 1, 0, 0); // Reset transform before scaling
    this.ctx.scale(this.dpr, this.dpr);
  }

  getGlowSprite(color) {
    const key = color || 'rgba(0, 243, 255, 0.25)';
    let sprite = this._glowSprites.get(key);
    if (sprite) return sprite;

    // Cap cache size so dynamic colors never grow unbounded
    if (this._glowSprites.size >= 24) {
      const firstKey = this._glowSprites.keys().next().value;
      this._glowSprites.delete(firstKey);
    }

    const size = 128;
    const off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    const octx = off.getContext('2d');
    const grad = octx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, key);
    grad.addColorStop(0.55, key.startsWith('rgba(') ? key.replace(/[\d\.]+\)$/, '0.18)') : key);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    octx.fillStyle = grad;
    octx.fillRect(0, 0, size, size);
    this._glowSprites.set(key, off);
    return off;
  }

  // Pixel-perfect boss hit flash tinting on an offscreen canvas
  getTintedBossSprite(spriteImg, isFlashing) {
    if (!this.bossTintCanvas) {
      this.bossTintCanvas = document.createElement('canvas');
      this.bossTintCanvas.width = 512;
      this.bossTintCanvas.height = 512;
      this.bossTintCtx = this.bossTintCanvas.getContext('2d');
    }
    const tCtx = this.bossTintCtx;
    tCtx.clearRect(0, 0, 512, 512);

    tCtx.globalCompositeOperation = 'source-over';
    tCtx.drawImage(spriteImg, 0, 0, 512, 512);

    tCtx.globalCompositeOperation = 'source-atop';
    tCtx.fillStyle = isFlashing ? '#ffffff' : 'rgba(255, 60, 60, 0.6)';
    tCtx.fillRect(0, 0, 512, 512);

    tCtx.globalCompositeOperation = 'source-over';
    return this.bossTintCanvas;
  }

  initCosmicEffects(arenaSize = 3400) {
    this.nebulaClouds = [];
    const nebCount = this.isMobile ? 6 : 14;
    for (let i = 0; i < nebCount; i++) {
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

    // Multi-layer celestial stars & relativistic cosmic dust motes (capped on mobile)
    this.cosmicDust = [];
    const dustCount = this.isMobile ? 55 : 180;
    const deepCut = Math.floor(dustCount * 0.44);
    const midCut = Math.floor(dustCount * 0.75);
    for (let i = 0; i < dustCount; i++) {
      const z = i < deepCut ? (0.2 + Math.random() * 0.35) : (i < midCut ? (0.6 + Math.random() * 0.6) : (1.3 + Math.random() * 1.1));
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

    // Sparkling 4-point cross diffraction stars
    this.crossStars = [];
    const crossCount = this.isMobile ? 10 : 40;
    for (let i = 0; i < crossCount; i++) {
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
      ctx.globalAlpha = isEmeraldSector ? 0.88 : 0.65;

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

      // Ambient sector color infusion (skip expensive full-screen screen blend on mobile)
      if (!isEmeraldSector && !this.isMobile) {
        ctx.globalCompositeOperation = 'screen';
        ctx.fillStyle = primaryColor;
        ctx.globalAlpha = 0.08;
        ctx.fillRect(minX, minY, viewW, viewH);
      }
      ctx.restore();
    }

    // 2.5. Distant Celestial Gas Giant Planet with Luminous Rings (Parallax Layer)
    const planetParallax = 0.02;
    const px = (arenaSize * 0.42) - this.camera.x * planetParallax;
    const py = (arenaSize * 0.28) - this.camera.y * planetParallax;
    const pr = 150;
    if (px + pr * 2.5 > minX && px - pr * 2.5 < maxX && py + pr * 2.5 > minY && py - pr * 2.5 < maxY) {
      ctx.save();

      // Back of Planetary Ring
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(-0.42);
      ctx.scale(1, 0.28);
      ctx.strokeStyle = 'rgba(0, 243, 255, 0.22)';
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.arc(0, 0, pr * 1.65, Math.PI, 0);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 230, 0, 0.14)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(0, 0, pr * 1.82, Math.PI, 0);
      ctx.stroke();
      ctx.restore();

      // Gas Giant Spherical Body with Realistic Shadow & Storm Bands
      const planetGrad = ctx.createRadialGradient(px - pr * 0.35, py - pr * 0.35, pr * 0.08, px, py, pr);
      planetGrad.addColorStop(0, '#1c4373');
      planetGrad.addColorStop(0.35, '#0e2344');
      planetGrad.addColorStop(0.7, '#071226');
      planetGrad.addColorStop(1, '#02050e');
      ctx.fillStyle = planetGrad;
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();

      // Atmospheric Rim Corona Glow
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const atmoGrad = ctx.createRadialGradient(px, py, pr * 0.88, px, py, pr * 1.18);
      atmoGrad.addColorStop(0, 'rgba(0, 243, 255, 0.45)');
      atmoGrad.addColorStop(0.4, 'rgba(189, 0, 255, 0.2)');
      atmoGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = atmoGrad;
      ctx.beginPath();
      ctx.arc(px, py, pr * 1.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Front of Planetary Ring
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(-0.42);
      ctx.scale(1, 0.28);
      ctx.strokeStyle = 'rgba(0, 243, 255, 0.32)';
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.arc(0, 0, pr * 1.65, 0, Math.PI);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 230, 0, 0.22)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(0, 0, pr * 1.82, 0, Math.PI);
      ctx.stroke();
      ctx.restore();

      ctx.restore();
    }

    // 2.6. Subtle High-Tech Tactical Sector Grid Matrix
    ctx.save();
    ctx.strokeStyle = 'rgba(0, 243, 255, 0.04)';
    ctx.lineWidth = 1;
    const gridSize = 450;
    const gStartX = Math.floor(minX / gridSize) * gridSize;
    const gStartY = Math.floor(minY / gridSize) * gridSize;
    for (let gx = gStartX; gx < maxX; gx += gridSize) {
      ctx.beginPath();
      ctx.moveTo(gx, minY);
      ctx.lineTo(gx, maxY);
      ctx.stroke();
    }
    for (let gy = gStartY; gy < maxY; gy += gridSize) {
      ctx.beginPath();
      ctx.moveTo(minX, gy);
      ctx.lineTo(maxX, gy);
      ctx.stroke();
    }
    ctx.restore();

    // 3. Volumetric Radial Nebulae (cached glow sprite on mobile to eliminate gradient churn)
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let idx = 0; idx < this.nebulaClouds.length; idx++) {
      const c = this.nebulaClouds[idx];
      const pulse = 1 + Math.sin(c.pulsePhase) * 0.14;
      const r = c.radius * pulse;

      // Skip clouds outside camera view
      if (c.x + r < minX || c.x - r > maxX || c.y + r < minY || c.y - r > maxY) continue;

      const col = colors[idx % colors.length];
      if (this.isMobile) {
        const sprite = this.getGlowSprite(col);
        ctx.drawImage(sprite, c.x - r, c.y - r, r * 2, r * 2);
      } else {
        const grad = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, r);
        grad.addColorStop(0, col);
        grad.addColorStop(0.55, col.replace(/[\d\.]+\)$/, '0.03)'));
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(c.x, c.y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    // 4. Dynamic Relativistic Starlight & Cosmic Dust Streaks
    const pSpeed = player ? Math.hypot(player.vx || 0, player.vy || 0) : 0;
    const pAngle = player ? Math.atan2(player.vy || 0, player.vx || 0) : 0;

    ctx.save();
    for (let i = 0; i < this.cosmicDust.length; i++) {
      const d = this.cosmicDust[i];
      if (d.x < minX || d.x > maxX || d.y < minY || d.y > maxY) continue;
      const twinkle = (Math.sin(d.twinklePhase) + 1) * 0.5;

      // When player accelerates, foreground motes stretch into velocity speed streaks!
      if (pSpeed > 130 && d.z > 1.1) {
        const streakLen = Math.min(38, (pSpeed / 25) * d.z);
        const tailX = d.x - Math.cos(pAngle) * streakLen;
        const tailY = d.y - Math.sin(pAngle) * streakLen;

        if (this.isMobile) {
          ctx.strokeStyle = primaryColor;
          ctx.globalAlpha = d.alpha * 0.72;
          ctx.lineWidth = Math.min(2.0, d.radius * 0.85);
          ctx.beginPath();
          ctx.moveTo(d.x, d.y);
          ctx.lineTo(tailX, tailY);
          ctx.stroke();
        } else {
          const grad = ctx.createLinearGradient(d.x, d.y, tailX, tailY);
          grad.addColorStop(0, `rgba(255, 255, 255, ${(d.alpha * 0.9).toFixed(2)})`);
          grad.addColorStop(0.35, primaryColor);
          grad.addColorStop(1, 'rgba(0, 243, 255, 0)');

          ctx.strokeStyle = grad;
          ctx.globalAlpha = 1;
          ctx.lineWidth = Math.min(2.2, d.radius * 0.9);
          ctx.beginPath();
          ctx.moveTo(d.x, d.y);
          ctx.lineTo(tailX, tailY);
          ctx.stroke();
        }
      } else {
        // Celestial starry pinprick
        const col = d.z > 1.2 ? primaryColor : '#e0f4ff';
        ctx.fillStyle = col;
        ctx.globalAlpha = d.alpha * (0.28 + twinkle * 0.55);
        ctx.beginPath();
        ctx.arc(d.x, d.y, Math.min(d.radius, 1.4), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    // 4b. Sparkling 4-Point Cross Diffraction Stars (✦)
    if (this.crossStars && this.crossStars.length > 0) {
      ctx.save();
      for (let i = 0; i < this.crossStars.length; i++) {
        const cs = this.crossStars[i];
        if (cs.x < minX - 60 || cs.x > maxX + 60 || cs.y < minY - 60 || cs.y > maxY + 60) continue;
        const twinkle = 0.5 + 0.5 * Math.sin(cs.twinklePhase);
        const a = cs.alpha * (0.65 + twinkle * 0.35);
        const sz = cs.size * (0.8 + twinkle * 0.3);

        ctx.save();
        ctx.translate(cs.x, cs.y);
        ctx.globalAlpha = a;

        if (this.isMobile) {
          ctx.fillStyle = isEmeraldSector ? 'rgba(120, 255, 210, 0.8)' : 'rgba(210, 240, 255, 0.85)';
          ctx.fillRect(-sz * 0.8, -0.8, sz * 1.6, 1.6);
          ctx.fillRect(-0.8, -sz * 0.8, 1.6, sz * 1.6);
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(0, 0, Math.max(1.2, sz * 0.12), 0, Math.PI * 2);
          ctx.fill();
        } else {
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
        }

        ctx.restore();
      }
      ctx.restore();
    }

    // 5. Ambient Space Lightning Arcs
    if (this.spaceLightning) {
      const l = this.spaceLightning;
      const alpha = Math.max(0, l.life / l.maxLife) * 0.65;
      ctx.strokeStyle = primaryColor;
      ctx.lineWidth = 2.4;
      if (this.allowShadowBlur) {
        ctx.shadowColor = primaryColor;
        ctx.shadowBlur = 15;
      }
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
    if (this.allowShadowBlur) {
      ctx.shadowColor = primaryColor;
      ctx.shadowBlur = 12;
    }
    ctx.strokeRect(0, 0, arenaSize, arenaSize);
    if (this.allowShadowBlur) ctx.shadowBlur = 0;

    // Inner security wireframe
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.strokeRect(16, 16, arenaSize - 32, arenaSize - 32);

    // Grid lines (culled to visible camera viewport; single batched draw on mobile)
    const cellSize = 80;
    const zoom = this.camera.zoom || 1;
    const viewHalfW = (this.width / zoom) * 0.65;
    const viewHalfH = (this.height / zoom) * 0.65;
    const minX = Math.max(0, Math.floor((this.camera.x - viewHalfW) / cellSize) * cellSize);
    const maxX = Math.min(arenaSize, Math.ceil((this.camera.x + viewHalfW) / cellSize) * cellSize);
    const minY = Math.max(0, Math.floor((this.camera.y - viewHalfH) / cellSize) * cellSize);
    const maxY = Math.min(arenaSize, Math.ceil((this.camera.y + viewHalfH) / cellSize) * cellSize);

    const now = performance.now();

    ctx.lineWidth = 1;
    if (this.isMobile) {
      ctx.strokeStyle = primaryColor;
      ctx.globalAlpha = 0.11;
      ctx.beginPath();
      for (let x = minX; x <= maxX; x += cellSize) {
        ctx.moveTo(x, minY);
        ctx.lineTo(x, maxY);
      }
      for (let y = minY; y <= maxY; y += cellSize) {
        ctx.moveTo(minX, y);
        ctx.lineTo(maxX, y);
      }
      ctx.stroke();
    } else {
      // 1. Base grid lines with living traveling energy ripples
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

    const maxLights = this.isMobile ? 4 : 18;
    let renderedCount = 0;

    for (let i = 0; i < lights.length; i++) {
      const light = lights[i];
      if (light.x + light.radius < minX || light.x - light.radius > maxX ||
          light.y + light.radius < minY || light.y - light.radius > maxY) {
        continue;
      }

      if (this.isMobile) {
        const sprite = this.getGlowSprite(light.color);
        ctx.globalAlpha = 0.75;
        ctx.drawImage(sprite, light.x - light.radius, light.y - light.radius, light.radius * 2, light.radius * 2);
      } else {
        const grad = ctx.createRadialGradient(light.x, light.y, 0, light.x, light.y, light.radius);
        grad.addColorStop(0, light.color);
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(light.x, light.y, light.radius, 0, Math.PI * 2);
        ctx.fill();
      }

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
      if (this.allowShadowBlur) {
        ctx.shadowColor = '#00f3ff';
        ctx.shadowBlur = 14;
      }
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
      if (this.allowShadowBlur) {
        ctx.shadowColor = '#ffe600';
        ctx.shadowBlur = 28;
      }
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
      if (this.allowShadowBlur) {
        ctx.shadowColor = '#00f3ff';
        ctx.shadowBlur = 18;
      }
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

    if (enemy.isBoss && this.allowShadowBlur) {
      ctx.shadowColor = drawColor;
      ctx.shadowBlur = 20;
    } else if (this.allowShadowBlur) {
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
      if (this.allowShadowBlur) {
        ctx.shadowColor = cCol;
        ctx.shadowBlur = 16;
      }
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

    // Dedicated Boss Rendering Pipeline (Hybrid Sprites + Procedural FX)
    if (enemy.isBoss || (enemy.shape && enemy.shape.startsWith('boss_'))) {
      if (this.allowShadowBlur) {
        ctx.shadowColor = drawColor;
        ctx.shadowBlur = 24;
      }
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = drawColor;
      this.renderBoss(enemy, ctx, r, drawColor);
      ctx.restore();
      this.renderBossWorldBar(enemy);
      return;
    } else if (enemy.shape === 'bio_leech') {
      this.renderBioLeech(enemy, ctx, r, drawColor);
    } else if (enemy.shape === 'aegis_hex') {
      this.renderAegisSentinel(enemy, ctx, r, drawColor);
    } else if (enemy.shape === 'rock_polygon') {
      this.renderRockPolygon(enemy, ctx, r, drawColor);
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
      } else {
        ctx.arc(0, 0, r, 0, Math.PI * 2);
      }

      ctx.fill();
      ctx.stroke();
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
      if (this.allowShadowBlur) {
        ctx.shadowColor = isBlocked ? '#ffffff' : '#00e5ff';
        ctx.shadowBlur = isBlocked ? 24 : 14;
      }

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
    if (this.allowShadowBlur) {
      ctx.shadowColor = '#ff5500';
      ctx.shadowBlur = 8;
    }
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
        if (this.allowShadowBlur) {
          ctx.shadowColor = '#bd00ff';
          ctx.shadowBlur = 15;
        }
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
        if (this.allowShadowBlur) {
          ctx.shadowColor = '#00ff66';
          ctx.shadowBlur = 12;
        }
        ctx.beginPath();
        ctx.moveTo(e.x, e.y);
        ctx.lineTo(e.healTarget.x, e.healTarget.y);
        ctx.stroke();
      }

      // Matrix weaver electric laser cord
      if (e.type === 'matrix_weaver' && e.weaverPartner && e.weaverPartner.hp > 0) {
        ctx.strokeStyle = '#00ffcc';
        ctx.lineWidth = 2;
        if (this.allowShadowBlur) {
          ctx.shadowColor = '#00ffcc';
          ctx.shadowBlur = 14;
        }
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

  // =========================================================================
  // 👑 HYBRID ANIMATED BOSS RENDERING ENGINE (Sprites + Procedural FX)
  // Gears rotate, eyes shine & track, weapons fire from physical hardpoints
  // =========================================================================

  // Get or dynamically on-demand load boss sprite
  getBossSprite(bossId) {
    if (!this.bossSprites) this.bossSprites = {};
    if (!this.bossSprites[bossId]) {
      const img = new Image();
      img.src = `assets/sprite_boss_${bossId}.png?v=20261101_v35`;
      this.bossSprites[bossId] = img;
    }
    return this.bossSprites[bossId];
  }

  renderBoss(enemy, ctx, r, drawColor) {
    const time = performance.now() * 0.003;
    const isFlashing = enemy.flashTimer > 0;
    const isFrozen = enemy.frozenTimer > 0;
    const bId = enemy.bossId || 'giga_behemoth';
    const sprite = this.getBossSprite(bId);
    const hasSprite = sprite && sprite.complete && sprite.naturalWidth > 0;

    // Boss scale factor (r * 3.2 gives commanding screen presence: 250 - 410px)
    const size = Math.round(r * 3.2);

    // 1. Under-Sprite Procedural Layer (Exhaust plumes, bio-tentacles, cosmic accretion disks)
    this.renderBossUnderFX(enemy, ctx, r, size, time, isFlashing, bId);

    // 2. High-Definition Boss Sprite (with breathing oscillation and pixel-perfect hit flash)
    if (hasSprite) {
      ctx.save();
      const hoverScale = 1.0 + Math.sin(time * 1.8) * 0.015;
      ctx.scale(hoverScale, hoverScale);

      if (this.allowShadowBlur) {
        ctx.shadowColor = isFlashing ? '#ffffff' : (enemy.color || '#ff007f');
        ctx.shadowBlur = isFlashing ? 35 : 18;
      }

      if (isFlashing) {
        const tinted = this.getTintedBossSprite(sprite, true);
        ctx.drawImage(tinted, -size / 2, -size / 2, size, size);
      } else {
        ctx.drawImage(sprite, -size / 2, -size / 2, size, size);
      }
      ctx.restore();
    } else {
      // Vector fallback while sprite loads
      this.renderBossVectorFallback(enemy, ctx, r, drawColor, bId);
    }

    // 3. Over-Sprite Dynamic Animations (Gears spinning, eyes glowing & tracking, reactor cores)
    this.renderBossOverFX(enemy, ctx, r, size, time, isFlashing, bId);

    // 4. Weapon Hardpoint Muzzle Flashes (Exact cannon barrels firing)
    this.renderBossMuzzleFlashes(enemy, ctx, r);
  }

  // Under-Sprite FX: Thruster plasma plumes, undulating tentacles, accretion disk
  renderBossUnderFX(enemy, ctx, r, size, time, isFlashing, bId) {
    ctx.save();
    if (bId === 'giga_behemoth') {
      // 4 Heavy Ion Stern Thrusters with dual-layer incandescent plasma exhaust
      const flameLen = size * 0.38 + Math.random() * 12;
      const thrusterYOffsets = [-size * 0.16, -size * 0.05, size * 0.05, size * 0.16];
      const startX = -size * 0.44;

      ctx.globalCompositeOperation = 'lighter';
      thrusterYOffsets.forEach(yOff => {
        // Outer cyan/pink flame
        const grad = ctx.createLinearGradient(startX, yOff, startX - flameLen, yOff);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.25, '#ff007f');
        grad.addColorStop(0.65, '#00f3ff');
        grad.addColorStop(1, 'transparent');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(startX, yOff - 6);
        ctx.lineTo(startX - flameLen, yOff);
        ctx.lineTo(startX, yOff + 6);
        ctx.closePath();
        ctx.fill();

        // Inner white-hot core
        const coreGrad = ctx.createLinearGradient(startX, yOff, startX - flameLen * 0.45, yOff);
        coreGrad.addColorStop(0, '#ffffff');
        coreGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = coreGrad;
        ctx.beginPath();
        ctx.moveTo(startX, yOff - 2.5);
        ctx.lineTo(startX - flameLen * 0.45, yOff);
        ctx.lineTo(startX, yOff + 2.5);
        ctx.closePath();
        ctx.fill();
      });
    } else if (bId === 'hive_queen_scylla') {
      // 6 Biomechanical Undulating Tentacles behind the carapace
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#b700ff';
      if (this.allowShadowBlur) {
        ctx.shadowColor = '#e000ff';
        ctx.shadowBlur = 18;
      }

      for (let t = 0; t < 6; t++) {
        const baseAng = Math.PI - 1.25 + (t / 5) * 2.5;
        const wave = Math.sin(time * 2.5 + t * 1.2) * 26;

        const p0x = Math.cos(baseAng) * (r * 0.55);
        const p0y = Math.sin(baseAng) * (r * 0.55);

        const p1x = Math.cos(baseAng) * (r * 1.15) + Math.cos(baseAng + Math.PI / 2) * wave;
        const p1y = Math.sin(baseAng) * (r * 1.15) + Math.sin(baseAng + Math.PI / 2) * wave;

        const p2x = Math.cos(baseAng) * (r * 1.75) + Math.cos(baseAng + Math.PI / 2) * (wave * 1.6);
        const p2y = Math.sin(baseAng) * (r * 1.75) + Math.sin(baseAng + Math.PI / 2) * (wave * 1.6);

        ctx.beginPath();
        ctx.moveTo(p0x, p0y);
        ctx.quadraticCurveTo(p1x, p1y, p2x, p2y);
        ctx.stroke();

        // Stinger neon bulb
        ctx.fillStyle = '#39ff14';
        ctx.shadowColor = '#39ff14';
        ctx.beginPath();
        ctx.arc(p2x, p2y, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (bId === 'chrono_leviathan') {
      // Chronal Wake: rippling temporal shockwaves
      ctx.globalCompositeOperation = 'lighter';
      for (let w = 0; w < 3; w++) {
        const waveTime = (time * 1.5 + w * 0.33) % 1;
        const wr = r * (0.8 + waveTime * 1.0);
        ctx.strokeStyle = `rgba(0, 243, 255, ${(1 - waveTime) * 0.35})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(-size * 0.15, 0, wr, Math.PI * 0.4, Math.PI * 1.6);
        ctx.stroke();
      }
    } else if (bId === 'solar_colossus') {
      // Intense Thermal Corona Shimmer
      ctx.globalCompositeOperation = 'screen';
      const heatPulse = 1.0 + Math.sin(time * 3) * 0.12;
      const heatGrad = ctx.createRadialGradient(0, 0, r * 0.5, 0, 0, r * 1.45 * heatPulse);
      heatGrad.addColorStop(0, 'rgba(255, 68, 0, 0.4)');
      heatGrad.addColorStop(0.6, 'rgba(255, 170, 0, 0.12)');
      heatGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = heatGrad;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.45 * heatPulse, 0, Math.PI * 2);
      ctx.fill();
    } else if (bId === 'void_gorgon') {
      // Swirling Relativistic Black Hole Accretion Disk
      ctx.globalCompositeOperation = 'screen';
      const diskRot = time * 0.8;
      ctx.save();
      ctx.rotate(diskRot);
      for (let s = 0; s < 4; s++) {
        const spiralAng = (s * Math.PI * 0.5);
        ctx.strokeStyle = s % 2 === 0 ? 'rgba(255, 0, 60, 0.35)' : 'rgba(189, 0, 255, 0.35)';
        ctx.lineWidth = 6;
        ctx.beginPath();
        for (let a = 0; a < 2.5; a += 0.15) {
          const dist = (r * 0.4) + a * (r * 0.55);
          const curAng = spiralAng + a;
          const sx = Math.cos(curAng) * dist;
          const sy = Math.sin(curAng) * dist;
          if (a === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.stroke();
      }
      ctx.restore();
    } else if (bId === 'oblivion_harbinger') {
      // Stealth Warp Distortion Wake
      ctx.globalCompositeOperation = 'screen';
      const warpGrad = ctx.createLinearGradient(-size * 0.4, 0, size * 0.2, 0);
      warpGrad.addColorStop(0, 'rgba(153, 0, 255, 0.25)');
      warpGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = warpGrad;
      ctx.beginPath();
      ctx.arc(-size * 0.15, 0, r * 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Over-Sprite Procedural FX: Gears turning, eyes glowing, cores swirling
  renderBossOverFX(enemy, ctx, r, size, time, isFlashing, bId) {
    ctx.save();

    if (bId === 'nexus_architect') {
      this.renderBossNexusFX(enemy, ctx, r, size, time);
    } else if (bId === 'chrono_leviathan') {
      this.renderBossLeviathanFX(enemy, ctx, r, size, time);
    } else if (bId === 'apex_overmind') {
      this.renderApexOvermindFX(enemy, ctx, r, size, time);
    } else if (bId === 'hive_queen_scylla') {
      this.renderBossScyllaFX(enemy, ctx, r, size, time);
    } else if (bId === 'solar_colossus') {
      this.renderBossColossusFX(enemy, ctx, r, size, time);
    } else if (bId === 'void_gorgon') {
      this.renderBossVoidGorgonFX(enemy, ctx, r, size, time);
    } else if (bId === 'oblivion_harbinger') {
      this.renderBossHarbingerFX(enemy, ctx, r, size, time);
    } else if (bId === 'giga_behemoth') {
      this.renderBossBehemothFX(enemy, ctx, r, size, time);
    }

    ctx.restore();
  }

  // Helper method: renders authentic mechanical gear rings with cogs
  renderGearRing(ctx, radius, cogs, cogH, rotAngle, color, fill = null) {
    ctx.save();
    ctx.rotate(rotAngle);
    ctx.beginPath();
    const count = cogs * 2;
    for (let i = 0; i < count; i++) {
      const a = (i * Math.PI) / cogs;
      const rad = i % 2 === 0 ? radius + cogH * 0.5 : radius - cogH * 0.5;
      const x = Math.cos(a) * rad;
      const y = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.2;
    if (this.allowShadowBlur) {
      ctx.shadowColor = color;
      ctx.shadowBlur = 10;
    }
    ctx.stroke();
    ctx.restore();
  }

  // 1. NEXUS ARCHITECT: 3 Concentric Mechanical Gears & Prismatic Core
  renderBossNexusFX(enemy, ctx, r, size, time) {
    ctx.save();

    // Gear 1 (Outer Clockwise Gear with 16 cogs)
    this.renderGearRing(ctx, size * 0.43, 16, 12, time * 0.6, '#ffe600');

    // Gear 2 (Middle Counter-Clockwise Gear with 12 cogs)
    this.renderGearRing(ctx, size * 0.29, 12, 10, -time * 0.9, '#00f3ff');

    // Gear 3 (Inner Clockwise Gear with 8 cogs)
    this.renderGearRing(ctx, size * 0.17, 8, 8, time * 1.4, '#ff00aa', 'rgba(15, 12, 28, 0.4)');

    // 4 Orbital Focus Nodes at the outer gear perimeter
    const nodeRot = time * 0.6;
    for (let k = 0; k < 4; k++) {
      const na = nodeRot + (k * Math.PI * 0.5);
      const nx = Math.cos(na) * (size * 0.43);
      const ny = Math.sin(na) * (size * 0.43);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = k % 2 === 0 ? '#ffe600' : '#ff00aa';
      if (this.allowShadowBlur) {
        ctx.shadowColor = ctx.fillStyle;
        ctx.shadowBlur = 18;
      }
      ctx.beginPath();
      ctx.arc(nx, ny, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Central Crystalline Diamond Core with Rainbow Chromatic Dispersion Rays
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const corePulse = 1.0 + Math.sin(time * 3) * 0.22;
    ctx.rotate(time * 1.2);

    // 4-point diamond core
    const diamondR = r * 0.22 * corePulse;
    ctx.fillStyle = '#ffffff';
    if (this.allowShadowBlur) {
      ctx.shadowColor = '#ffe600';
      ctx.shadowBlur = 24;
    }
    ctx.beginPath();
    ctx.moveTo(diamondR, 0);
    ctx.lineTo(0, diamondR * 0.7);
    ctx.lineTo(-diamondR, 0);
    ctx.lineTo(0, -diamondR * 0.7);
    ctx.closePath();
    ctx.fill();

    // 4 Chromatic Dispersion Rays
    const hue = Math.floor((time * 120) % 360);
    ctx.strokeStyle = `hsl(${hue}, 100%, 75%)`;
    ctx.lineWidth = 2.5;
    for (let d = 0; d < 4; d++) {
      const da = (d * Math.PI * 0.5);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(da) * (diamondR * 2.2), Math.sin(da) * (diamondR * 2.2));
      ctx.stroke();
    }
    ctx.restore();

    ctx.restore();
  }

  // 2. CHRONO LEVIATHAN: 2 Spinning Chronal Gears & Roaring Dragon Maw
  renderBossLeviathanFX(enemy, ctx, r, size, time) {
    ctx.save();

    // Gear 1 (Outer Chronal Gear with 12 cogs) around dragon core
    this.renderGearRing(ctx, size * 0.28, 12, 9, -time * 0.7, '#00f3ff');

    // Gear 2 (Inner Chronal Gear with 8 cogs)
    this.renderGearRing(ctx, size * 0.17, 8, 7, time * 1.2, '#39ff14');

    // Roaring Energy Maw at prow/mouth [+size * 0.42, 0]
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const mawX = size * 0.42;
    const mawPulse = 1.0 + Math.sin(time * 4) * 0.25;

    // Tachyon intake vortex
    const mawGrad = ctx.createRadialGradient(mawX, 0, 0, mawX, 0, 20 * mawPulse);
    mawGrad.addColorStop(0, '#ffffff');
    mawGrad.addColorStop(0.4, '#00f3ff');
    mawGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = mawGrad;
    if (this.allowShadowBlur) {
      ctx.shadowColor = '#00f3ff';
      ctx.shadowBlur = 22;
    }
    ctx.beginPath();
    ctx.arc(mawX, 0, 18 * mawPulse, 0, Math.PI * 2);
    ctx.fill();

    // Twin Piercing Emerald Dragon Eyes [+size * 0.27, ±size * 0.1]
    const eyeYOffsets = [-size * 0.1, size * 0.1];
    ctx.fillStyle = '#00ffcc';
    if (this.allowShadowBlur) {
      ctx.shadowColor = '#00ffcc';
      ctx.shadowBlur = 14;
    }
    eyeYOffsets.forEach(ey => {
      ctx.beginPath();
      ctx.ellipse(size * 0.27, ey, 5.5, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Slit pupil
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(size * 0.27 + 1, ey, 1.2, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    ctx.restore();
  }

  // 3. APEX OVERMIND: Massive Central Cyber Eye (Tracks Player) & Dual Orbital Rings
  renderApexOvermindFX(enemy, ctx, r, size, time) {
    ctx.save();

    // Dual 3D Perspective Orbital Rings
    ctx.save();
    ctx.rotate(time * 0.8);
    ctx.scale(1, 0.42);
    ctx.strokeStyle = 'rgba(0, 255, 204, 0.55)';
    ctx.lineWidth = 2.2;
    if (this.allowShadowBlur) {
      ctx.shadowColor = '#00ffcc';
      ctx.shadowBlur = 12;
    }
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.38, 0, Math.PI * 2);
    ctx.stroke();

    // 4 Orbiting Scanner Sensors
    for (let k = 0; k < 4; k++) {
      const sa = (k * Math.PI * 0.5);
      ctx.fillStyle = '#00ffcc';
      ctx.beginPath();
      ctx.arc(Math.cos(sa) * (size * 0.38), Math.sin(sa) * (size * 0.38), 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    ctx.save();
    ctx.rotate(-time * 1.1);
    ctx.scale(0.48, 1);
    ctx.strokeStyle = 'rgba(255, 230, 0, 0.45)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.26, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Massive Central Cybernetic Ocular Eye [0, 0]
    ctx.save();
    const eyeR = r * 0.28;

    // Metallic iris aperture ring with 8 tick marks
    ctx.strokeStyle = '#00ffcc';
    ctx.lineWidth = 2.5;
    if (this.allowShadowBlur) {
      ctx.shadowColor = '#00ffcc';
      ctx.shadowBlur = 16;
    }
    ctx.beginPath();
    ctx.arc(0, 0, eyeR, 0, Math.PI * 2);
    ctx.stroke();

    // Active Eye Tracking (looks directly at player)
    let pupilX = 0, pupilY = 0;
    if (window.gameInstance && window.gameInstance.player) {
      const p = window.gameInstance.player;
      const worldAng = Math.atan2(p.y - enemy.y, p.x - enemy.x);
      const localAng = worldAng - enemy.angle;
      const maxOffset = eyeR * 0.38;
      pupilX = Math.cos(localAng) * maxOffset;
      pupilY = Math.sin(localAng) * maxOffset;
    }

    // Glowing Cyan Retina
    ctx.globalCompositeOperation = 'lighter';
    const retinaGrad = ctx.createRadialGradient(pupilX, pupilY, 0, 0, 0, eyeR * 0.85);
    retinaGrad.addColorStop(0, '#ffffff');
    retinaGrad.addColorStop(0.35, '#00ffcc');
    retinaGrad.addColorStop(0.75, '#005577');
    retinaGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = retinaGrad;
    ctx.beginPath();
    ctx.arc(0, 0, eyeR * 0.82, 0, Math.PI * 2);
    ctx.fill();

    // Dilating Pupil
    const pupilR = eyeR * (0.28 + Math.sin(time * 3.5) * 0.08);
    ctx.fillStyle = '#040d1a';
    ctx.beginPath();
    ctx.arc(pupilX, pupilY, pupilR, 0, Math.PI * 2);
    ctx.fill();

    // Intense Cyan Lens Flare Burst with 4-point cross diffraction rays
    ctx.strokeStyle = 'rgba(0, 255, 204, 0.8)';
    ctx.lineWidth = 2;
    for (let c = 0; c < 4; c++) {
      const ca = (c * Math.PI * 0.5) + (time * 0.5);
      ctx.beginPath();
      ctx.moveTo(pupilX, pupilY);
      ctx.lineTo(pupilX + Math.cos(ca) * (eyeR * 1.8), pupilY + Math.sin(ca) * (eyeR * 1.8));
      ctx.stroke();
    }
    ctx.restore();

    ctx.restore();
  }

  // 4. HIVE QUEEN SCYLLA: 6 Compound Ruby Eyes & Pulsing Acid Brood Sac
  renderBossScyllaFX(enemy, ctx, r, size, time) {
    ctx.save();

    // Pulsing Bioluminescent Brood Sac at rear [-size * 0.23, 0]
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const sacX = -size * 0.23;
    const sacPulse = 1.0 + Math.sin(time * 3.2) * 0.16;
    const sacR = r * 0.35 * sacPulse;

    const sacGrad = ctx.createRadialGradient(sacX, 0, sacR * 0.2, sacX, 0, sacR);
    sacGrad.addColorStop(0, 'rgba(57, 255, 20, 0.7)');
    sacGrad.addColorStop(0.65, 'rgba(183, 0, 255, 0.4)');
    sacGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = sacGrad;
    if (this.allowShadowBlur) {
      ctx.shadowColor = '#39ff14';
      ctx.shadowBlur = 24;
    }
    ctx.beginPath();
    ctx.arc(sacX, 0, sacR, 0, Math.PI * 2);
    ctx.fill();

    // 5 Glowing Acid Eggs swirling inside the sac
    for (let e = 0; e < 5; e++) {
      const ea = time * 2.0 + (e * (Math.PI * 2 / 5));
      const ed = sacR * 0.45;
      const ex = sacX + Math.cos(ea) * ed;
      const ey = Math.sin(ea) * ed;
      ctx.fillStyle = '#39ff14';
      ctx.beginPath();
      ctx.arc(ex, ey, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 6 Glowing Predatory Compound Eyes on the head
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const eyes = [
      [size * 0.32, -size * 0.07],
      [size * 0.32, size * 0.07],
      [size * 0.25, -size * 0.13],
      [size * 0.25, size * 0.13],
      [size * 0.18, -size * 0.18],
      [size * 0.18, size * 0.18]
    ];

    eyes.forEach(([ex, ey], idx) => {
      const ep = 1.0 + Math.sin(time * 4 + idx * 0.8) * 0.25;
      ctx.fillStyle = '#ff0055';
      if (this.allowShadowBlur) {
        ctx.shadowColor = '#ff0055';
        ctx.shadowBlur = 14;
      }
      ctx.beginPath();
      ctx.arc(ex, ey, 3.8 * ep, 0, Math.PI * 2);
      ctx.fill();

      // Gleaming pinprick highlight
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex + 1, ey - 1, 1.2, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    ctx.restore();
  }

  // 5. SOLAR COLOSSUS: Boiling Thermonuclear Sun Core & Solar Prominence Loops
  renderBossColossusFX(enemy, ctx, r, size, time) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // Thermonuclear Sun Core at [0, 0]
    const coreR = r * 0.32;
    const corePulse = 1.0 + Math.sin(time * 3.5) * 0.15;

    // 3 Rotating Plasma Layers
    const layers = [
      { r: coreR * 1.05 * corePulse, speed: time * 1.5, col: '#ff4400' },
      { r: coreR * 0.75 * corePulse, speed: -time * 2.2, col: '#ffaa00' },
      { r: coreR * 0.45 * corePulse, speed: time * 3.0, col: '#ffffff' }
    ];

    layers.forEach(lyr => {
      ctx.save();
      ctx.rotate(lyr.speed);
      ctx.fillStyle = lyr.col;
      if (this.allowShadowBlur) {
        ctx.shadowColor = lyr.col;
        ctx.shadowBlur = 24;
      }
      ctx.beginPath();
      ctx.arc(0, 0, lyr.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // 4 Dynamic Solar Prominence Magnetic Loops arching out from the core
    ctx.lineWidth = 3.5;
    for (let p = 0; p < 4; p++) {
      const pa = time * 0.8 + (p * Math.PI * 0.5);
      const pLen = coreR * (1.6 + Math.sin(time * 4 + p) * 0.3);

      const p0x = Math.cos(pa - 0.2) * coreR;
      const p0y = Math.sin(pa - 0.2) * coreR;
      const pMidX = Math.cos(pa) * pLen;
      const pMidY = Math.sin(pa) * pLen;
      const p1x = Math.cos(pa + 0.2) * coreR;
      const p1y = Math.sin(pa + 0.2) * coreR;

      ctx.strokeStyle = p % 2 === 0 ? '#ff4400' : '#ffe600';
      if (this.allowShadowBlur) {
        ctx.shadowColor = ctx.strokeStyle;
        ctx.shadowBlur = 18;
      }
      ctx.beginPath();
      ctx.moveTo(p0x, p0y);
      ctx.quadraticCurveTo(pMidX, pMidY, p1x, p1y);
      ctx.stroke();
    }

    // Twin Blazing Molten Eyes at [+size * 0.25, ±size * 0.12]
    [-size * 0.12, size * 0.12].forEach(ey => {
      ctx.fillStyle = '#ffe600';
      if (this.allowShadowBlur) {
        ctx.shadowColor = '#ff4400';
        ctx.shadowBlur = 16;
      }
      ctx.beginPath();
      ctx.ellipse(size * 0.25, ey, 6, 3, 0.2 * Math.sign(ey), 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.restore();
  }

  // 6. VOID GORGON: Singularity Event Horizon & 4 Hydra Tentacle Eyes
  renderBossVoidGorgonFX(enemy, ctx, r, size, time) {
    ctx.save();

    // Central Jet-Black Singularity Sphere with Ultraviolet Photon Sphere Rim
    const singR = r * 0.26;
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#020005';
    ctx.beginPath();
    ctx.arc(0, 0, singR, 0, Math.PI * 2);
    ctx.fill();

    // Luminous Photon Sphere Ring
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = '#ff003c';
    ctx.lineWidth = 3.5;
    if (this.allowShadowBlur) {
      ctx.shadowColor = '#ff00aa';
      ctx.shadowBlur = 24;
    }
    ctx.beginPath();
    ctx.arc(0, 0, singR * (1.0 + Math.sin(time * 4) * 0.1), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // 4 Hydra Tentacle Heads Glowing Eyes
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const hydraEyes = [
      [size * 0.26, -size * 0.24],
      [size * 0.26, size * 0.24],
      [-size * 0.24, -size * 0.26],
      [-size * 0.24, size * 0.26]
    ];

    hydraEyes.forEach(([hx, hy], idx) => {
      const ep = 1.0 + Math.sin(time * 3 + idx) * 0.25;
      ctx.fillStyle = '#ff003c';
      if (this.allowShadowBlur) {
        ctx.shadowColor = '#ff003c';
        ctx.shadowBlur = 16;
      }
      ctx.beginPath();
      ctx.arc(hx, hy, 4.5 * ep, 0, Math.PI * 2);
      ctx.fill();

      // Slit pupil
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(hx + 1, hy, 1.4, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    ctx.restore();
  }

  // 7. OBLIVION HARBINGER: Dark Matter Core & Crackling Electric Lightning
  renderBossHarbingerFX(enemy, ctx, r, size, time) {
    ctx.save();

    // Dark Matter Void Core [-size * 0.05, 0]
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const coreX = -size * 0.05;
    const coreR = r * 0.24 * (1.0 + Math.sin(time * 3) * 0.18);
    const grad = ctx.createRadialGradient(coreX, 0, 0, coreX, 0, coreR);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.35, '#9900ff');
    grad.addColorStop(1, 'transparent');
    ctx.fillStyle = grad;
    if (this.allowShadowBlur) {
      ctx.shadowColor = '#bd00ff';
      ctx.shadowBlur = 24;
    }
    ctx.beginPath();
    ctx.arc(coreX, 0, coreR, 0, Math.PI * 2);
    ctx.fill();

    // 3 Procedural Violet Lightning Arcs crackling across the delta wings
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = '#bd00ff';
    if (this.allowShadowBlur) {
      ctx.shadowColor = '#ffffff';
      ctx.shadowBlur = 12;
    }

    for (let l = 0; l < 3; l++) {
      const lSide = l % 2 === 0 ? -1 : 1;
      const startX = coreX;
      const startY = 0;
      const endX = -size * 0.22 + (Math.random() - 0.5) * 15;
      const endY = lSide * (size * 0.35) + (Math.random() - 0.5) * 15;
      const midX = (startX + endX) * 0.5 + (Math.random() - 0.5) * 20;
      const midY = (startY + endY) * 0.5 + (Math.random() - 0.5) * 20;

      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.quadraticCurveTo(midX, midY, endX, endY);
      ctx.stroke();
    }

    // Antimatter Spinal Lance Prow Flare [+size * 0.44, 0]
    ctx.fillStyle = '#ff00aa';
    if (this.allowShadowBlur) {
      ctx.shadowColor = '#ff00aa';
      ctx.shadowBlur = 18;
    }
    ctx.beginPath();
    ctx.arc(size * 0.44, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }

  // 8. GIGA BEHEMOTH: Knight-Rider / Cylon Scanning Visor & Thermal Vents
  renderBossBehemothFX(enemy, ctx, r, size, time) {
    ctx.save();

    // Command Bridge Visor Slit [+size * 0.14, 0]
    const bridgeX = size * 0.14;
    const visorW = 30;
    const visorH = 6;

    // Dark visor housing
    ctx.fillStyle = '#060a14';
    ctx.fillRect(bridgeX - visorW * 0.5, -visorH * 0.5, visorW, visorH);

    // Oscillating Ruby Red Laser Scanner Beam
    const scanOffset = Math.sin(time * 5.0) * (visorW * 0.4);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const beamGrad = ctx.createRadialGradient(bridgeX + scanOffset, 0, 0, bridgeX + scanOffset, 0, 10);
    beamGrad.addColorStop(0, '#ffffff');
    beamGrad.addColorStop(0.3, '#ff0055');
    beamGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = beamGrad;
    if (this.allowShadowBlur) {
      ctx.shadowColor = '#ff0055';
      ctx.shadowBlur = 18;
    }
    ctx.beginPath();
    ctx.arc(bridgeX + scanOffset, 0, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Pulsing Reactor Heat Radiator Vents [-size * 0.16, ±size * 0.22]
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const ventPulse = 0.5 + Math.sin(time * 3.5) * 0.35;
    const ventYOffsets = [-size * 0.22, size * 0.22];
    ctx.fillStyle = `rgba(255, 120, 0, ${ventPulse})`;
    if (this.allowShadowBlur) {
      ctx.shadowColor = '#ff7800';
      ctx.shadowBlur = 14;
    }

    ventYOffsets.forEach(vy => {
      ctx.fillRect(-size * 0.18, vy - 4, 16, 8);
    });
    ctx.restore();

    ctx.restore();
  }

  // Weapon Hardpoint Muzzle Flashes (Exact cannon barrels firing)
  renderBossMuzzleFlashes(enemy, ctx, r) {
    if (!enemy.muzzleFlashes || enemy.muzzleFlashes.length === 0) return;
    const now = performance.now();

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    for (let i = enemy.muzzleFlashes.length - 1; i >= 0; i--) {
      const mf = enemy.muzzleFlashes[i];
      const elapsed = (now - mf.time) * 0.001;
      if (elapsed > 0.28) {
        enemy.muzzleFlashes.splice(i, 1);
        continue;
      }

      const life = 1 - elapsed / 0.28;
      const flashR = (8 + elapsed * 35) * life;
      const col = mf.color || '#ffe600';

      // 8-point diamond star burst
      ctx.save();
      ctx.translate(mf.localX, mf.localY);
      ctx.fillStyle = '#ffffff';
      if (this.allowShadowBlur) {
        ctx.shadowColor = col;
        ctx.shadowBlur = 24 * life;
      }
      ctx.globalAlpha = life;

      // Central incandescent core
      ctx.beginPath();
      ctx.arc(0, 0, flashR * 0.45, 0, Math.PI * 2);
      ctx.fill();

      // Cross spikes
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.5 * life;
      for (let s = 0; s < 4; s++) {
        const sa = (s * Math.PI * 0.25);
        ctx.beginPath();
        ctx.moveTo(-Math.cos(sa) * flashR, -Math.sin(sa) * flashR);
        ctx.lineTo(Math.cos(sa) * flashR, Math.sin(sa) * flashR);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.restore();
  }

  // Vector geometry fallback while sprite loads
  renderBossVectorFallback(enemy, ctx, r, drawColor, bId) {
    ctx.save();
    ctx.fillStyle = 'rgba(15, 18, 32, 0.9)';
    ctx.strokeStyle = drawColor;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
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
    if (this.allowShadowBlur) {
      ctx.shadowColor = boss.color;
      ctx.shadowBlur = 10;
    }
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
      // Sleek Cyber Laser Dart (gradient-free fast fill on mobile to avoid per-bullet allocations)
      const len = Math.max(12, r * 3.0);
      if (this.isMobile) {
        ctx.fillStyle = col;
        ctx.globalAlpha = 0.72;
      } else {
        const grad = ctx.createLinearGradient(r * 1.2, 0, -len, 0);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.3, col);
        grad.addColorStop(1, 'rgba(0, 243, 255, 0)');
        ctx.fillStyle = grad;
      }
      ctx.beginPath();
      ctx.moveTo(r * 1.2, 0);
      ctx.lineTo(0, r * 0.7);
      ctx.lineTo(-len, 0);
      ctx.lineTo(0, -r * 0.7);
      ctx.closePath();
      ctx.fill();

      // Sharp white photon core
      ctx.globalAlpha = 1;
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
      // High-Velocity Red/Orange Plasma Comet Dart (gradient-free fast fill on mobile)
      const tailLen = Math.max(16, r * 2.8);
      if (this.isMobile) {
        ctx.fillStyle = '#ff3300';
        ctx.globalAlpha = 0.78;
      } else {
        const grad = ctx.createLinearGradient(r * 1.4, 0, -tailLen, 0);
        grad.addColorStop(0, '#ffffff'); // Incandescent white-hot tip
        grad.addColorStop(0.25, '#ffdd00'); // Searing flare
        grad.addColorStop(0.55, '#ff2200'); // Danger crimson
        grad.addColorStop(1, 'rgba(255, 0, 60, 0)'); // Dissipating wake
        ctx.fillStyle = grad;
      }
      ctx.beginPath();
      ctx.moveTo(r * 1.4, 0); // Sharp forward nose
      ctx.lineTo(0, r * 0.95);
      ctx.lineTo(-tailLen, 0); // Trailing fiery tail
      ctx.lineTo(0, -r * 0.95);
      ctx.closePath();
      ctx.fill();

      // Searing core spark
      ctx.globalAlpha = 1;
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
    if (this.allowShadowBlur) {
      ctx.shadowColor = sw.color;
      ctx.shadowBlur = 20;
    }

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
      if (this.allowShadowBlur) {
        ctx.shadowColor = col;
        ctx.shadowBlur = 18;
      }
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
      if (this.allowShadowBlur) ctx.shadowBlur = 6;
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
      if (this.allowShadowBlur) { ctx.shadowColor = '#00ff88'; ctx.shadowBlur = 12; }
      ctx.font = '700 18px "Orbitron", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('➕', 0, 0);
      ctx.restore();
    } else if (p.type === 'bomb') {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = '#ff0055';
      if (this.allowShadowBlur) { ctx.shadowColor = '#ff0055'; ctx.shadowBlur = 12; }
      ctx.font = '700 18px "Orbitron", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('💣', 0, 0);
      ctx.restore();
    } else if (p.type === 'magnet') {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = '#00f3ff';
      if (this.allowShadowBlur) { ctx.shadowColor = '#00f3ff'; ctx.shadowBlur = 12; }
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
      if (this.allowShadowBlur) { ctx.shadowColor = '#00f3ff'; ctx.shadowBlur = 14; }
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
      if (this.allowShadowBlur) {
        ctx.shadowColor = col;
        ctx.shadowBlur = 16;
      }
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
      if (this.allowShadowBlur) ctx.shadowBlur = 8;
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
      if (this.allowShadowBlur) {
        ctx.shadowColor = '#00f3ff';
        ctx.shadowBlur = 12;
      }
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
    if (this.allowShadowBlur) { ctx.shadowColor = '#00f3ff'; ctx.shadowBlur = 8; }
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
    if (this.allowShadowBlur) { ctx.shadowColor = '#ff0055'; ctx.shadowBlur = 10; }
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

    // Show FPS cleanly (below radar box on mobile so it never overlaps minimap/pause)
    if (this.showFps) {
      ctx.save();
      ctx.font = '700 11px "Orbitron", sans-serif';
      ctx.fillStyle = this.fps >= 55 ? '#00ff66' : (this.fps >= 30 ? '#ffe600' : '#ff0055');
      ctx.textAlign = 'right';
      const fpsX = this.width - (this.isMobile ? 12 : 24);
      const fpsY = this.isMobile ? 92 : 28;
      ctx.fillText(`${this.fps} FPS`, fpsX, fpsY);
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
