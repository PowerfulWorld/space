// ============================================================================
// NEON OVERDRIVE // SHIP MODELS, CHASSIS CONFIGURATIONS & SPECIAL ABILITIES
// Fully detailed vector starfighter models matching high-res concept artwork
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
    radius: 19,
    stats: {
      speed: 330,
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
    radius: 27,
    stats: {
      speed: 260,
      maxHp: 180,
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
    traitDesc: '+80% Max HP. Dash deals 320 contact ram damage to enemies.',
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
    radius: 16,
    stats: {
      speed: 315,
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
    radius: 21,
    stats: {
      speed: 295,
      maxHp: 115,
      hpRegen: 0.8,
      critChance: 0.12,
      critMult: 1.7,
      dashCharges: 1,
      dashCooldown: 2.8,
      pickupRadius: 170,
      damageMult: 1.05,
      cooldownMult: 1.15
    },
    traitName: 'Temporal Singularity',
    traitDesc: '+30% Pickup radius. Dash emits a chronal field slowing all enemies by 65%.',
    onDash: (game, player) => {
      game.shockwaves.push({
        x: player.x,
        y: player.y,
        radius: 15,
        maxRadius: 260,
        speed: 350,
        color: '#00ffaa',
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

// ============================================================================
// HIGH-FIDELITY VECTOR GEOMETRY SHIP RENDERERS
// Multi-layer composite armor, engine exhaust nozzles, glowing conduits & cockpits
// ============================================================================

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
    ctx.shadowBlur = isFlashing ? 28 : (isOverdrive ? 26 : 14);

    const shipId = shipConfig.id;

    if (shipId === 'vortex_apex') {
      this.drawVortexApex(ctx, mainColor, secColor, player);
    } else if (shipId === 'solar_titan') {
      this.drawSolarTitan(ctx, mainColor, secColor, player);
    } else if (shipId === 'phantom_eclipse') {
      this.drawPhantomEclipse(ctx, mainColor, secColor, player);
    } else if (shipId === 'chrono_mirage') {
      this.drawChronoMirage(ctx, mainColor, secColor, player);
    } else {
      this.drawVortexApex(ctx, mainColor, secColor, player);
    }

    ctx.restore();
  }

  // ==========================================================================
  // 1. VORTEX APEX (INTERCEPTOR)
  // Twin needle aerodynamic prow, swept wings with winglets, dual ion thrusters
  // ==========================================================================
  static drawVortexApex(ctx, mainColor, secColor, player) {
    const isDashing = player.isDashing;
    const flameLen = (isDashing ? 55 : 28) + Math.random() * 8;
    const flamePulse = 1 + Math.sin(performance.now() * 0.02) * 0.15;

    // --- 1. Dual Ion Thruster Plasma Exhausts (Back) ---
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const flameGrad = ctx.createLinearGradient(-18, 0, -18 - flameLen * flamePulse, 0);
    flameGrad.addColorStop(0, '#ffffff');
    flameGrad.addColorStop(0.25, mainColor);
    flameGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = flameGrad;

    // Top Engine Flame
    ctx.beginPath();
    ctx.moveTo(-18, -10);
    ctx.lineTo(-18 - flameLen * flamePulse, -8);
    ctx.lineTo(-18, -6);
    ctx.closePath();
    ctx.fill();

    // Bottom Engine Flame
    ctx.beginPath();
    ctx.moveTo(-18, 6);
    ctx.lineTo(-18 - flameLen * flamePulse, 8);
    ctx.lineTo(-18, 10);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // --- 2. Titanium Engine Nozzles ---
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = mainColor;
    ctx.lineWidth = 1.2;
    ctx.strokeRect(-20, -11, 4, 6);
    ctx.fillRect(-20, -11, 4, 6);
    ctx.strokeRect(-20, 5, 4, 6);
    ctx.fillRect(-20, 5, 4, 6);

    // --- 3. Under-Fuselage & Carbon Base Plates ---
    ctx.fillStyle = '#060c18';
    ctx.beginPath();
    ctx.moveTo(28, 0);       // Needle Tip
    ctx.lineTo(8, -14);
    ctx.lineTo(-18, -22);    // Outer Wingtip
    ctx.lineTo(-14, -8);
    ctx.lineTo(-18, -4);
    ctx.lineTo(-18, 4);
    ctx.lineTo(-14, 8);
    ctx.lineTo(-18, 22);     // Outer Wingtip
    ctx.lineTo(8, 14);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(0, 243, 255, 0.3)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // --- 4. Main Swept Wings (Primary Armor) ---
    ctx.fillStyle = secColor;
    ctx.beginPath();
    ctx.moveTo(18, 0);
    ctx.lineTo(4, -13);
    ctx.lineTo(-14, -20);
    ctx.lineTo(-10, -12);
    ctx.lineTo(-6, -6);
    ctx.lineTo(-6, 6);
    ctx.lineTo(-10, 12);
    ctx.lineTo(-14, 20);
    ctx.lineTo(4, 13);
    ctx.closePath();
    ctx.fill();

    // --- 5. Aerodynamic Twin Forward Strakes & Central Chassis ---
    ctx.fillStyle = mainColor;
    ctx.beginPath();
    ctx.moveTo(30, 0);       // Sharp Needle Nose
    ctx.lineTo(12, -7);
    ctx.lineTo(-4, -8);
    ctx.lineTo(-16, -3);
    ctx.lineTo(-16, 3);
    ctx.lineTo(-4, 8);
    ctx.lineTo(12, 7);
    ctx.closePath();
    ctx.fill();

    // --- 6. Wing-Mounted Pulse Blaster Barrels ---
    ctx.fillStyle = '#020617';
    ctx.strokeStyle = mainColor;
    ctx.lineWidth = 1;
    ctx.strokeRect(6, -16, 12, 2.5);
    ctx.fillRect(6, -16, 12, 2.5);
    ctx.strokeRect(6, 13.5, 12, 2.5);
    ctx.fillRect(6, 13.5, 12, 2.5);

    // --- 7. Crystalline Cockpit Canopy ---
    const canopyGrad = ctx.createLinearGradient(16, 0, -2, 0);
    canopyGrad.addColorStop(0, '#ffffff');
    canopyGrad.addColorStop(0.3, '#00f3ff');
    canopyGrad.addColorStop(1, '#020617');
    ctx.fillStyle = canopyGrad;
    ctx.beginPath();
    ctx.moveTo(18, 0);
    ctx.lineTo(2, -3.5);
    ctx.lineTo(-4, 0);
    ctx.lineTo(2, 3.5);
    ctx.closePath();
    ctx.fill();

    // --- 8. Luminescent Energy Conduit Lines ---
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(24, 0);
    ctx.lineTo(10, -5);
    ctx.lineTo(-10, -14);
    ctx.moveTo(24, 0);
    ctx.lineTo(10, 5);
    ctx.lineTo(-10, 14);
    ctx.stroke();
  }

  // ==========================================================================
  // 2. SOLAR TITAN (DREADNOUGHT)
  // Massive heavy bulkhead armor, glowing molten reactor, quad rocket thrusters
  // ==========================================================================
  static drawSolarTitan(ctx, mainColor, secColor, player) {
    const isDashing = player.isDashing;
    const flameLen = (isDashing ? 60 : 32) + Math.random() * 8;
    const flamePulse = 1 + Math.sin(performance.now() * 0.025) * 0.2;

    // --- 1. Quad Heavy Rocket Exhaust Flames ---
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const thrusterY = [-16, -7, 7, 16];
    thrusterY.forEach((yPos) => {
      const grad = ctx.createLinearGradient(-24, 0, -24 - flameLen * flamePulse, 0);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.3, '#ffe600');
      grad.addColorStop(0.7, '#ff5500');
      grad.addColorStop(1, 'transparent');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(-24, yPos - 3.5);
      ctx.lineTo(-24 - flameLen * flamePulse, yPos);
      ctx.lineTo(-24, yPos + 3.5);
      ctx.closePath();
      ctx.fill();
    });
    ctx.restore();

    // --- 2. Reinforced Heavy Engine Nacelles ---
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#ff9900';
    ctx.lineWidth = 1.5;
    thrusterY.forEach((yPos) => {
      ctx.fillRect(-26, yPos - 4, 6, 8);
      ctx.strokeRect(-26, yPos - 4, 6, 8);
    });

    // --- 3. Heavy Dark Matter Base Hull (Radius 27 Dreadnought) ---
    ctx.fillStyle = '#0b0f19';
    ctx.beginPath();
    ctx.moveTo(28, 0);        // Prow Ramming Beak
    ctx.lineTo(16, -18);      // Angular Shoulder
    ctx.lineTo(-12, -26);     // Broadside Bulkhead
    ctx.lineTo(-24, -20);
    ctx.lineTo(-24, 20);
    ctx.lineTo(-12, 26);
    ctx.lineTo(16, 18);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 170, 0, 0.4)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // --- 4. Layered Solar Titanium Armor Carapace ---
    ctx.fillStyle = mainColor; // Golden Amber Armor
    ctx.beginPath();
    ctx.moveTo(32, 0);        // Armored Ram Head
    ctx.lineTo(20, -12);
    ctx.lineTo(2, -20);
    ctx.lineTo(-16, -18);
    ctx.lineTo(-16, 18);
    ctx.lineTo(2, 20);
    ctx.lineTo(20, 12);
    ctx.closePath();
    ctx.fill();

    // --- 5. Front Reinforced Armor Plating (Hazard Champing) ---
    ctx.fillStyle = secColor;
    ctx.beginPath();
    ctx.moveTo(26, 0);
    ctx.lineTo(14, -8);
    ctx.lineTo(4, -14);
    ctx.lineTo(-8, -12);
    ctx.lineTo(-8, 12);
    ctx.lineTo(4, 14);
    ctx.lineTo(14, 8);
    ctx.closePath();
    ctx.fill();

    // --- 6. Heavy Flank Kinetic Railgun Turrets ---
    ctx.fillStyle = '#020617';
    ctx.strokeStyle = '#ffe600';
    ctx.lineWidth = 1.2;
    // Top Railgun
    ctx.fillRect(4, -24, 18, 4);
    ctx.strokeRect(4, -24, 18, 4);
    // Bottom Railgun
    ctx.fillRect(4, 20, 18, 4);
    ctx.strokeRect(4, 20, 18, 4);

    // --- 7. Pulsing Solar Fusion Reactor Core ---
    ctx.save();
    const corePulse = 1 + Math.sin(performance.now() * 0.01) * 0.2;
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = '#ffe600';
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.arc(2, 0, 7 * corePulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#ff3300';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(2, 0, 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // --- 8. Armored Command Visor Slit ---
    ctx.fillStyle = '#ffe600';
    ctx.fillRect(18, -4, 3, 8);
  }

  // ==========================================================================
  // 3. PHANTOM ECLIPSE (INFILTRATOR)
  // Razor-sharp forward-swept batwings, stealth obsidian chassis, violet neon
  // ==========================================================================
  static drawPhantomEclipse(ctx, mainColor, secColor, player) {
    const isDashing = player.isDashing;
    const flameLen = (isDashing ? 50 : 25) + Math.random() * 6;

    // --- 1. Shrouded Supersonic Vector Afterburners ---
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const flameGrad = ctx.createLinearGradient(-16, 0, -16 - flameLen, 0);
    flameGrad.addColorStop(0, '#ffffff');
    flameGrad.addColorStop(0.3, mainColor);
    flameGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = flameGrad;

    ctx.beginPath();
    ctx.moveTo(-16, -6);
    ctx.lineTo(-16 - flameLen, 0);
    ctx.lineTo(-16, 6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // --- 2. Stealth Radar-Deflecting Base Hull ---
    ctx.fillStyle = '#06030c';
    ctx.beginPath();
    ctx.moveTo(30, 0);        // Sharp Razor Nose
    ctx.lineTo(8, -12);
    ctx.lineTo(16, -24);      // Forward-Swept Wingtip
    ctx.lineTo(-8, -16);
    ctx.lineTo(-16, -6);
    ctx.lineTo(-16, 6);
    ctx.lineTo(-8, 16);
    ctx.lineTo(16, 24);       // Forward-Swept Wingtip
    ctx.lineTo(8, 12);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 0, 170, 0.4)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // --- 3. Forward-Swept Diamond Wings (Violet Plasma Edges) ---
    ctx.fillStyle = secColor;
    ctx.beginPath();
    ctx.moveTo(22, 0);
    ctx.lineTo(6, -10);
    ctx.lineTo(14, -22);      // Wingtip Blade
    ctx.lineTo(-4, -14);
    ctx.lineTo(-12, 0);
    ctx.lineTo(-4, 14);
    ctx.lineTo(14, 22);       // Wingtip Blade
    ctx.lineTo(6, 10);
    ctx.closePath();
    ctx.fill();

    // --- 4. Obsidian Faceted Stealth Spine ---
    ctx.fillStyle = mainColor;
    ctx.beginPath();
    ctx.moveTo(28, 0);
    ctx.lineTo(6, -5);
    ctx.lineTo(-6, -6);
    ctx.lineTo(-14, 0);
    ctx.lineTo(-6, 6);
    ctx.lineTo(6, 5);
    ctx.closePath();
    ctx.fill();

    // --- 5. Razor Plasma Blade Wingtips ---
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(14, -22);
    ctx.lineTo(4, -8);
    ctx.moveTo(14, 22);
    ctx.lineTo(4, 8);
    ctx.stroke();

    // --- 6. Diamond Angular Cockpit ---
    const canopyGrad = ctx.createLinearGradient(16, 0, 0, 0);
    canopyGrad.addColorStop(0, '#ffffff');
    canopyGrad.addColorStop(0.4, '#ff00aa');
    canopyGrad.addColorStop(1, '#110022');
    ctx.fillStyle = canopyGrad;
    ctx.beginPath();
    ctx.moveTo(18, 0);
    ctx.lineTo(4, -3);
    ctx.lineTo(-2, 0);
    ctx.lineTo(4, 3);
    ctx.closePath();
    ctx.fill();

    // --- 7. Cloaking Shimmer Wave (subtle pulsating aura) ---
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 0, 170, 0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(28, 0);
    ctx.lineTo(16, -24);
    ctx.lineTo(-14, 0);
    ctx.lineTo(16, 24);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }

  // ==========================================================================
  // 4. CHRONO MIRAGE (TECHNOMANCER)
  // Quantum anomaly vessel, pulsating singularity core, 3 orbiting prism shards
  // ==========================================================================
  static drawChronoMirage(ctx, mainColor, secColor, player) {
    const isDashing = player.isDashing;
    const t = performance.now() * 0.003;
    const flameLen = (isDashing ? 52 : 26) + Math.random() * 6;

    // --- 1. Dual Quantum Tachyon Exhaust Streams ---
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const flameGrad = ctx.createLinearGradient(-18, 0, -18 - flameLen, 0);
    flameGrad.addColorStop(0, '#ffffff');
    flameGrad.addColorStop(0.3, '#00ffaa');
    flameGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = flameGrad;

    ctx.beginPath();
    ctx.moveTo(-16, -8);
    ctx.lineTo(-16 - flameLen, -6);
    ctx.lineTo(-16, -3);
    ctx.moveTo(-16, 3);
    ctx.lineTo(-16 - flameLen, 6);
    ctx.lineTo(-16, 8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // --- 2. Quantum Composite Aerodynamic Hull ---
    ctx.fillStyle = '#041212';
    ctx.beginPath();
    ctx.moveTo(28, 0);        // Spire Tip
    ctx.lineTo(12, -14);
    ctx.lineTo(-12, -22);     // Swept Tip
    ctx.lineTo(-18, -10);
    ctx.lineTo(-16, 0);
    ctx.lineTo(-18, 10);
    ctx.lineTo(-12, 22);     // Swept Tip
    ctx.lineTo(12, 14);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(0, 255, 170, 0.4)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // --- 3. White Pearl & Emerald Primary Carapace ---
    ctx.fillStyle = secColor; // White / Pearl
    ctx.beginPath();
    ctx.moveTo(22, 0);
    ctx.lineTo(8, -10);
    ctx.lineTo(-8, -16);
    ctx.lineTo(-12, -6);
    ctx.lineTo(-12, 6);
    ctx.lineTo(-8, 16);
    ctx.lineTo(8, 10);
    ctx.closePath();
    ctx.fill();

    // --- 4. Central Chronite Nacelles ---
    ctx.fillStyle = mainColor; // Emerald Green
    ctx.beginPath();
    ctx.moveTo(26, 0);
    ctx.lineTo(10, -5);
    ctx.lineTo(-6, -6);
    ctx.lineTo(-14, 0);
    ctx.lineTo(-6, 6);
    ctx.lineTo(10, 5);
    ctx.closePath();
    ctx.fill();

    // --- 5. Central Singularity Core (Pulsing Tachyon Vortex) ---
    ctx.save();
    const corePulse = 1 + Math.sin(t * 4) * 0.25;
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = '#00ffaa';
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.arc(0, 0, 6 * corePulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#a020f0'; // Purple containment field
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // --- 6. 3 Orbiting Quantum Chronite Prism Shards ---
    ctx.save();
    for (let i = 0; i < 3; i++) {
      const angle = t + (i * Math.PI * 2) / 3;
      const dist = 24 + Math.sin(t * 2 + i) * 3;
      const px = Math.cos(angle) * dist;
      const py = Math.sin(angle) * dist;

      // Connecting energy filament
      ctx.strokeStyle = 'rgba(0, 255, 170, 0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(px, py);
      ctx.stroke();

      // Diamond Prism Shard
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = '#00ffaa';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(px, py - 4.5);
      ctx.lineTo(px + 4.5, py);
      ctx.lineTo(px, py + 4.5);
      ctx.lineTo(px - 4.5, py);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
}

// Expose on window
window.SHIPS_CONFIG = SHIPS_CONFIG;
window.ShipRenderer = ShipRenderer;
