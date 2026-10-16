// ============================================================================
// NEON OVERDRIVE // SHIP MODELS, CHASSIS CONFIGURATIONS & SPECIAL ABILITIES
// ============================================================================

const SHIPS_CONFIG = {
  vortex_apex: {
    id: 'vortex_apex',
    name: 'Vortex Apex',
    class: 'INTERCEPTOR',
    color: '#00f3ff',
    secondaryColor: '#ffffff',
    accentColor: '#0066ff',
    image: 'assets/ship_vortex.jpg',
    desc: 'High-agility striker with twin ion thrusters and dual-phase blink.',
    startingWeapon: 'pulse_blaster',
    padId: 'PAD 01',
    stats: {
      speed: 325,
      maxHp: 100,
      hpRegen: 0.6,
      critChance: 0.14,
      critMult: 1.6,
      dashCharges: 2,
      dashCooldown: 2.2,
      pickupRadius: 130,
      damageMult: 1.0,
      cooldownMult: 1.0
    },
    traitName: 'Tachyon Phase Blink',
    traitDesc: '2 Dash charges. Dash leaves an electric shockwave at departure point.',
    onDash: (game, player) => {
      // Spawn departure electric shockwave
      game.shockwaves.push({
        x: player.x,
        y: player.y,
        radius: 10,
        maxRadius: 140,
        speed: 400,
        color: '#00f3ff',
        damage: 60,
        isEnemy: false
      });
      game.renderer.particles.spawnBurst(player.x, player.y, 18, '#00f3ff', 240, 0.4);
    }
  },

  solar_titan: {
    id: 'solar_titan',
    name: 'Solar Titan',
    class: 'DREADNOUGHT',
    color: '#ffaa00',
    secondaryColor: '#ff5500',
    accentColor: '#ffe600',
    image: 'assets/ship_titan.jpg',
    desc: 'Heavy armored juggernaut built with fortified solar titanium plating.',
    startingWeapon: 'void_missiles',
    padId: 'PAD 02',
    stats: {
      speed: 260,
      maxHp: 170,
      hpRegen: 1.8,
      critChance: 0.08,
      critMult: 1.5,
      dashCharges: 1,
      dashCooldown: 3.2,
      pickupRadius: 140,
      damageMult: 1.15,
      cooldownMult: 0.95
    },
    traitName: 'Kinetic Ram',
    traitDesc: '+70% Max HP. Dash deals 320 contact ram damage to enemies.',
    onDash: (game, player) => {
      player.isRamming = true;
      game.renderer.camera.addTrauma(0.25);
      game.renderer.particles.spawnBurst(player.x, player.y, 25, '#ffaa00', 320, 0.5);
    }
  },

  phantom_eclipse: {
    id: 'phantom_eclipse',
    name: 'Phantom Eclipse',
    class: 'INFILTRATOR',
    color: '#ff00aa',
    secondaryColor: '#bd00ff',
    accentColor: '#ffffff',
    image: 'assets/ship_phantom.jpg',
    desc: 'Stealth combat frame with cloaking emitters and high critical focus.',
    startingWeapon: 'neon_blade',
    padId: 'PAD 03',
    stats: {
      speed: 310,
      maxHp: 90,
      hpRegen: 0.5,
      critChance: 0.22,
      critMult: 2.2,
      dashCharges: 1,
      dashCooldown: 2.5,
      pickupRadius: 130,
      damageMult: 1.1,
      cooldownMult: 1.05
    },
    traitName: 'Holographic Decoy',
    traitDesc: 'High crit rate (2.2x dmg). Dash leaves an explosive decoy clone.',
    onDash: (game, player) => {
      // Spawn decoy clone
      const decoyX = player.x;
      const decoyY = player.y;
      setTimeout(() => {
        game.shockwaves.push({
          x: decoyX,
          y: decoyY,
          radius: 10,
          maxRadius: 180,
          speed: 450,
          color: '#ff00aa',
          damage: 140,
          isEnemy: false
        });
        game.renderer.particles.spawnBurst(decoyX, decoyY, 24, '#ff00aa', 350, 0.4);
        const enemies = game.enemies;
        const eLen = enemies.length;
        for (let i = 0; i < eLen; i++) {
          const e = enemies[i];
          const maxR = 180 + e.radius;
          const dx = e.x - decoyX;
          if (dx > maxR || dx < -maxR) continue;
          const dy = e.y - decoyY;
          if (dy > maxR || dy < -maxR) continue;
          if (dx * dx + dy * dy < maxR * maxR) {
            game.damageEnemy(e, 140, true, 'decoy');
          }
        }
      }, 1200);
    }
  },

  chrono_mirage: {
    id: 'chrono_mirage',
    name: 'Chrono Mirage',
    class: 'TECHNOMANCER',
    color: '#00ff66',
    secondaryColor: '#00f3ff',
    accentColor: '#a020f0',
    image: 'assets/ship_valkyrie.jpg',
    desc: 'Quantum anomaly vessel with temporal pulse emitter and magnetic field.',
    startingWeapon: 'tesla_arc',
    padId: 'PAD 04',
    stats: {
      speed: 295,
      maxHp: 110,
      hpRegen: 0.8,
      critChance: 0.10,
      critMult: 1.5,
      dashCharges: 1,
      dashCooldown: 2.6,
      pickupRadius: 260,
      damageMult: 1.0,
      cooldownMult: 1.25
    },
    traitName: 'Temporal Stasis Pulse',
    traitDesc: '+25% Cooldown Rate, massive XP magnet. Dash slows all foes by 65%.',
    onDash: (game, player) => {
      game.shockwaves.push({
        x: player.x,
        y: player.y,
        radius: 15,
        maxRadius: 360,
        speed: 550,
        color: '#00ff66',
        damage: 40,
        isEnemy: false
      });
      for (let e of game.enemies) {
        if (Math.hypot(e.x - player.x, e.y - player.y) < 360) {
          e.speed = e.baseSpeed * 0.35;
          setTimeout(() => {
            if (e && e.hp > 0) e.speed = e.baseSpeed;
          }, 3000);
        }
      }
      game.renderer.particles.spawnBurst(player.x, player.y, 22, '#00ff66', 280, 0.5);
    }
  }
};

// Vector Geometry Ship Renderers
class ShipRenderer {
  static render(ctx, shipConfig, player) {
    const isFlashing = player.flashTimer > 0;
    const isOverdrive = player.isOverdrive;
    const skin = window.equippedSkin || player.customSkin;
    const baseColor = skin ? skin.color : shipConfig.color;
    const baseSecColor = skin ? skin.secondaryColor : shipConfig.secondaryColor;
    const mainColor = isFlashing ? '#ffffff' : (isOverdrive ? '#ffe600' : baseColor);
    const secColor = isFlashing ? '#ffffff' : (isOverdrive ? '#ffffff' : baseSecColor);

    ctx.save();
    ctx.shadowColor = mainColor;
    ctx.shadowBlur = isFlashing ? 28 : (isOverdrive ? 26 : 16);

    const shipId = shipConfig.id;

    if (shipId === 'vortex_apex') {
      this.drawVortexApex(ctx, mainColor, secColor, player);
    } else if (shipId === 'solar_titan') {
      this.drawSolarTitan(ctx, mainColor, secColor, player);
    } else if (shipId === 'phantom_eclipse') {
      this.drawPhantomEclipse(ctx, mainColor, secColor, player);
    } else if (shipId === 'chrono_mirage') {
      this.drawChronoMirage(ctx, mainColor, secColor, player);
    }

    ctx.restore();
  }

  // 1. Vortex Apex: Sleek interceptor arrow with dual ion nozzles
  static drawVortexApex(ctx, mainColor, secColor, player) {
    const flameLen = (player.isDashing ? 50 : 26) + Math.random() * 8;

    // Dual Thruster Flames
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = player.isDashing ? '#ffffff' : '#00f3ff';
    ctx.beginPath();
    ctx.moveTo(-16, -7);
    ctx.lineTo(-16 - flameLen, -7);
    ctx.lineTo(-16, -3);
    ctx.moveTo(-16, 3);
    ctx.lineTo(-16 - flameLen, 7);
    ctx.lineTo(-16, 7);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Wings
    ctx.fillStyle = secColor;
    ctx.beginPath();
    ctx.moveTo(-15, -20);
    ctx.lineTo(8, -12);
    ctx.lineTo(18, 0);
    ctx.lineTo(8, 12);
    ctx.lineTo(-15, 20);
    ctx.lineTo(-10, 0);
    ctx.closePath();
    ctx.fill();

    // Central Fuselage
    ctx.fillStyle = mainColor;
    ctx.beginPath();
    ctx.moveTo(24, 0);
    ctx.lineTo(-12, -9);
    ctx.lineTo(-16, 0);
    ctx.lineTo(-12, 9);
    ctx.closePath();
    ctx.fill();

    // Canopy
    ctx.fillStyle = '#060714';
    ctx.beginPath();
    ctx.moveTo(14, 0);
    ctx.lineTo(-3, -4);
    ctx.lineTo(-3, 4);
    ctx.closePath();
    ctx.fill();
  }

  // 2. Solar Titan: Armored dreadnought with heavy solar plating
  static drawSolarTitan(ctx, mainColor, secColor, player) {
    const flameLen = (player.isDashing ? 42 : 22) + Math.random() * 6;

    // Heavy Quad Thruster exhaust
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = player.isDashing ? '#ffffff' : '#ffaa00';
    ctx.fillRect(-22 - flameLen, -10, flameLen, 5);
    ctx.fillRect(-22 - flameLen, 5, flameLen, 5);
    ctx.restore();

    // Heavy Armored Hull Plates
    ctx.fillStyle = secColor;
    ctx.beginPath();
    ctx.moveTo(-20, -18);
    ctx.lineTo(2, -18);
    ctx.lineTo(16, -10);
    ctx.lineTo(22, 0);
    ctx.lineTo(16, 10);
    ctx.lineTo(2, 18);
    ctx.lineTo(-20, 18);
    ctx.lineTo(-14, 0);
    ctx.closePath();
    ctx.fill();

    // Core Plating & Cannon Hardpoints
    ctx.fillStyle = mainColor;
    ctx.beginPath();
    ctx.moveTo(26, 0);
    ctx.lineTo(8, -8);
    ctx.lineTo(-14, -8);
    ctx.lineTo(-14, 8);
    ctx.lineTo(8, 8);
    ctx.closePath();
    ctx.fill();

    // Glowing Power Reactor Core
    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = '#ffe600';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 3. Phantom Eclipse: Stealth fighter with forward-swept batwings
  static drawPhantomEclipse(ctx, mainColor, secColor, player) {
    const flameLen = (player.isDashing ? 45 : 20) + Math.random() * 6;

    // Purple Afterburners
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = player.isDashing ? '#ffffff' : '#bd00ff';
    ctx.beginPath();
    ctx.moveTo(-14, -5);
    ctx.lineTo(-14 - flameLen, 0);
    ctx.lineTo(-14, 5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Forward Swept Batwings
    ctx.fillStyle = secColor;
    ctx.beginPath();
    ctx.moveTo(12, -22);
    ctx.lineTo(2, -10);
    ctx.lineTo(20, 0);
    ctx.lineTo(2, 10);
    ctx.lineTo(12, 22);
    ctx.lineTo(-14, 14);
    ctx.lineTo(-10, 0);
    ctx.lineTo(-14, -14);
    ctx.closePath();
    ctx.fill();

    // Stealth Cockpit
    ctx.fillStyle = mainColor;
    ctx.beginPath();
    ctx.moveTo(25, 0);
    ctx.lineTo(-4, -6);
    ctx.lineTo(-8, 0);
    ctx.lineTo(-4, 6);
    ctx.closePath();
    ctx.fill();

    // Neon circuit lines
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(15, 0);
    ctx.lineTo(0, -14);
    ctx.moveTo(15, 0);
    ctx.lineTo(0, 14);
    ctx.stroke();
  }

  // 4. Chrono Mirage: Floating tetrahedral core with 3 orbiting prisms
  static drawChronoMirage(ctx, mainColor, secColor, player) {
    const t = performance.now() * 0.004;

    // Central Floating Core
    ctx.fillStyle = mainColor;
    ctx.beginPath();
    ctx.moveTo(20, 0);
    ctx.lineTo(-12, -14);
    ctx.lineTo(-6, 0);
    ctx.lineTo(-12, 14);
    ctx.closePath();
    ctx.fill();

    // Central Glowing Crystal
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = '#00ff66';
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fill();

    // 3 Orbiting Floating Prisms
    for (let i = 0; i < 3; i++) {
      const a = t + (i * Math.PI * 2) / 3;
      const px = Math.cos(a) * 22;
      const py = Math.sin(a) * 22;

      ctx.fillStyle = secColor;
      ctx.beginPath();
      ctx.moveTo(px, py - 4);
      ctx.lineTo(px + 4, py);
      ctx.lineTo(px, py + 4);
      ctx.lineTo(px - 4, py);
      ctx.closePath();
      ctx.fill();
    }
  }
}

// Expose on window
window.SHIPS_CONFIG = SHIPS_CONFIG;
window.ShipRenderer = ShipRenderer;
