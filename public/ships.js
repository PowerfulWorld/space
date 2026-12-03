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
    sprite: 'assets/sprite_vortex_apex.png?v=3',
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
      cooldownMult: 1.0,
      ultimateCooldown: 28
    },
    traitName: 'Tachyon Phase Blink',
    traitDesc: '2 Dash charges. Dash leaves an electric shockwave at departure point.',
    ultimateName: 'Vortex Overcharge Singularity',
    ultimateNameRu: 'Vortex Overcharge Singularity',
    ultimateIcon: '🌀',
    ultimateCooldown: 28,
    ultimateDesc: 'Deploys a super-gravitational singularity that pulls in hostiles and detonates for 850 plasma damage.',
    onDash: (game, player) => {
      const trailCol = (player.customSkin && player.customSkin.trailColor) || '#00f3ff';
      game.shockwaves.push({
        x: player.x,
        y: player.y,
        radius: 10,
        maxRadius: 140,
        speed: 400,
        color: trailCol,
        damage: 60,
        isEnemy: false
      });
      game.renderer.particles.spawnBurst(player.x, player.y, 18, trailCol, 240, 0.4);
    },
    onUltimate: (game, player) => {
      const trailCol = (player.customSkin && player.customSkin.trailColor) || '#00f3ff';
      game.renderer.camera.addTrauma(0.45);
      if (window.soundEngine && window.soundEngine.playOverdrive) window.soundEngine.playOverdrive();
      const forwardAngle = player.angle || 0;
      const targetDist = 220;
      const sx = player.x + Math.cos(forwardAngle) * targetDist;
      const sy = player.y + Math.sin(forwardAngle) * targetDist;
      if (!game.activeSingularities) game.activeSingularities = [];
      game.activeSingularities.push({
        x: sx,
        y: sy,
        duration: 4.5,
        maxDuration: 4.5,
        pullRadius: 650,
        pullForce: 420,
        damagePerSec: 160,
        detonationDamage: 850,
        color: trailCol
      });
      game.renderer.particles.spawnBurst(player.x, player.y, 35, trailCol, 360, 0.6);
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
    sprite: 'assets/sprite_solar_titan.png?v=3',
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
      cooldownMult: 0.95,
      ultimateCooldown: 32
    },
    traitName: 'Kinetic Ram',
    traitDesc: '+80% Max HP. Dash deals 320 contact ram damage to enemies.',
    ultimateName: 'Prometheus Solar Fortress',
    ultimateNameRu: 'Prometheus Solar Fortress',
    ultimateIcon: '🛡️',
    ultimateCooldown: 32,
    ultimateDesc: '6s of absolute invulnerability, 4 rotating solar shields (180 damage), and 3x collision ram damage.',
    onDash: (game, player) => {
      player.isRamming = true;
      const trailCol = (player.customSkin && player.customSkin.trailColor) || '#ffaa00';
      game.renderer.camera.addTrauma(0.25);
      game.renderer.particles.spawnBurst(player.x, player.y, 25, trailCol, 320, 0.5);
    },
    onUltimate: (game, player) => {
      player.invulnerableTimer = Math.max(player.invulnerableTimer || 0, 6.0);
      player.prometheusFortressTimer = 6.0;
      player.isRamming = true;
      game.renderer.camera.addTrauma(0.35);
      game.renderer.particles.spawnBurst(player.x, player.y, 45, '#ffe600', 400, 0.8);
      if (window.soundEngine && window.soundEngine.playOverdrive) window.soundEngine.playOverdrive();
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
    sprite: 'assets/sprite_phantom_eclipse.png?v=3',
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
      cooldownMult: 1.05,
      ultimateCooldown: 26
    },
    traitName: 'Holographic Decoy',
    traitDesc: 'High crit rate (2.2x dmg). Dash leaves an explosive decoy clone.',
    ultimateName: 'Shadow Phantom Armageddon',
    ultimateNameRu: 'Shadow Phantom Armageddon',
    ultimateIcon: '👁️',
    ultimateCooldown: 26,
    ultimateDesc: 'Deploys 4 holographic stealth drones that continuously strike hostiles with lasers for 7 seconds.',
    onDash: (game, player) => {
      const decoyX = player.x;
      const decoyY = player.y;
      const trailCol = (player.customSkin && player.customSkin.trailColor) || '#ff00aa';
      setTimeout(() => {
        game.shockwaves.push({
          x: decoyX,
          y: decoyY,
          radius: 10,
          maxRadius: 180,
          speed: 450,
          color: trailCol,
          damage: 140,
          isEnemy: false
        });
        game.renderer.particles.spawnBurst(decoyX, decoyY, 24, trailCol, 350, 0.4);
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
    },
    onUltimate: (game, player) => {
      const trailCol = (player.customSkin && player.customSkin.trailColor) || '#ff00aa';
      game.renderer.camera.addTrauma(0.3);
      if (!game.activePhantomClones) game.activePhantomClones = [];
      for (let i = 0; i < 4; i++) {
        const offsetAngle = (i * Math.PI) / 2;
        game.activePhantomClones.push({
          angleOffset: offsetAngle,
          dist: 90,
          duration: 7.0,
          fireCooldown: 0.28,
          fireTimer: i * 0.07,
          damage: 130,
          color: trailCol
        });
      }
      game.renderer.particles.spawnBurst(player.x, player.y, 30, trailCol, 340, 0.6);
      if (window.soundEngine && window.soundEngine.playBladeSlice) window.soundEngine.playBladeSlice();
    }
  },

  chrono_mirage: {
    id: 'chrono_mirage',
    name: 'Chrono Mirage',
    class: 'TECHNOMANCER',
    color: '#00ff66',
    secondaryColor: '#00f3ff',
    accentColor: '#a020f0',
    image: 'assets/ship_chrono_mirage.jpg',
    sprite: 'assets/sprite_chrono_mirage.png?v=3',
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
      cooldownMult: 1.15,
      ultimateCooldown: 30
    },
    traitName: 'Temporal Singularity',
    traitDesc: '+30% Pickup radius. Dash emits a chronal field slowing all enemies by 65%.',
    ultimateName: 'Chrono Stasis Horizon',
    ultimateNameRu: 'Chrono Stasis Horizon',
    ultimateIcon: '⏳',
    ultimateCooldown: 30,
    ultimateDesc: 'Freezes time for all hostiles for 4.5 seconds and inflicts 350 temporal rift damage.',
    onDash: (game, player) => {
      const trailCol = (player.customSkin && player.customSkin.trailColor) || '#00ffaa';
      game.shockwaves.push({
        x: player.x,
        y: player.y,
        radius: 15,
        maxRadius: 260,
        speed: 350,
        color: trailCol,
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
      game.renderer.particles.spawnBurst(player.x, player.y, 22, trailCol, 280, 0.5);
    },
    onUltimate: (game, player) => {
      game.renderer.camera.addTrauma(0.35);
      game.chronoStasisTimer = 4.5;
      game.shockwaves.push({
        x: player.x,
        y: player.y,
        radius: 20,
        maxRadius: 1800,
        speed: 1200,
        color: '#00ffaa',
        damage: 80,
        isEnemy: false
      });
      for (let e of game.enemies) {
        e.isChronoFrozen = true;
        e.originalSpeed = e.speed;
        e.speed = 0;
      }
      game.renderer.particles.spawnBurst(player.x, player.y, 40, '#00f3ff', 380, 0.7);
      if (window.soundEngine && window.soundEngine.playCryoFreeze) window.soundEngine.playCryoFreeze();
    }
  },

  nova_valkyrie: {
    id: 'nova_valkyrie',
    name: 'Nova Valkyrie',
    class: 'HEAVY ASSAULT',
    color: '#ff1a53',
    secondaryColor: '#ffffff',
    accentColor: '#ffea00',
    image: 'assets/ship_nova_valkyrie.jpg',
    sprite: 'assets/sprite_nova_valkyrie.png',
    desc: 'High-firepower assault gunship equipped with twin rotating plasma coils and swept wings.',
    startingWeapon: 'plasma_orbs',
    padId: 'PAD 05',
    radius: 20,
    stats: {
      speed: 305,
      maxHp: 120,
      hpRegen: 1.0,
      critChance: 0.16,
      critMult: 1.8,
      dashCharges: 2,
      dashCooldown: 2.4,
      pickupRadius: 140,
      damageMult: 1.12,
      cooldownMult: 0.95,
      ultimateCooldown: 25
    },
    traitName: 'Supernova Flare Swarm',
    traitDesc: 'Dash releases 8 thermal plasma seeker flares that track nearby hostiles and detonate in burning AOE bursts.',
    ultimateName: 'Orbital Supernova Barrage',
    ultimateNameRu: 'Orbital Supernova Barrage',
    ultimateIcon: '💥',
    ultimateCooldown: 25,
    ultimateDesc: 'Calls down 16 devastating orbital plasma strikes across the combat zone (420 damage each).',
    onDash: (game, player) => {
      const trailCol = (player.customSkin && player.customSkin.trailColor) || '#ff1a53';
      game.renderer.camera.addTrauma(0.2);
      game.renderer.particles.spawnBurst(player.x, player.y, 25, trailCol, 300, 0.5);
      for (let i = 0; i < 8; i++) {
        const angle = (i * Math.PI * 2) / 8;
        const fx = player.x + Math.cos(angle) * 20;
        const fy = player.y + Math.sin(angle) * 20;
        const fvx = Math.cos(angle) * 380;
        const fvy = Math.sin(angle) * 380;
        game.shockwaves.push({
          x: fx,
          y: fy,
          radius: 8,
          maxRadius: 110,
          speed: 340,
          color: trailCol,
          damage: 85,
          isEnemy: false
        });
        setTimeout(() => {
          if (!game || !game.enemies) return;
          for (let e of game.enemies) {
            if (Math.hypot(e.x - (fx + fvx * 0.25), e.y - (fy + fvy * 0.25)) < 120 + e.radius) {
              game.damageEnemy(e, 95, true, 'supernova');
              game.renderer.particles.spawnBurst(e.x, e.y, 8, '#ffea00', 180, 0.35);
            }
          }
        }, 120);
      }
      if (window.soundEngine && window.soundEngine.playOverdrive) window.soundEngine.playOverdrive();
    },
    onUltimate: (game, player) => {
      const trailCol = (player.customSkin && player.customSkin.trailColor) || '#ff1a53';
      game.renderer.camera.addTrauma(0.4);
      if (!game.orbitalStrikes) game.orbitalStrikes = [];
      for (let i = 0; i < 16; i++) {
        const angle = Math.random() * Math.PI * 2;
        const dist = 60 + Math.random() * 450;
        const targetX = player.x + Math.cos(angle) * dist;
        const targetY = player.y + Math.sin(angle) * dist;
        game.orbitalStrikes.push({
          x: targetX,
          y: targetY,
          delay: 0.15 + i * 0.18,
          radius: 120,
          damage: 420,
          color: '#ffea00'
        });
      }
      game.renderer.particles.spawnBurst(player.x, player.y, 35, trailCol, 360, 0.6);
      if (window.soundEngine && window.soundEngine.playOverdrive) window.soundEngine.playOverdrive();
    }
  },

  aurora_spectre: {
    id: 'aurora_spectre',
    name: 'Aurora Spectre',
    class: 'CRYO FRIGATE',
    color: '#4df0ff',
    secondaryColor: '#b388ff',
    accentColor: '#ffffff',
    image: 'assets/ship_aurora_spectre.jpg',
    sprite: 'assets/sprite_aurora_spectre.png',
    desc: 'Deep-space crystalline recon vessel equipped with sub-zero cryo radiators and glacial shielding.',
    startingWeapon: 'cryo_mines',
    padId: 'PAD 06',
    radius: 18,
    stats: {
      speed: 310,
      maxHp: 95,
      hpRegen: 0.7,
      critChance: 0.15,
      critMult: 1.7,
      dashCharges: 1,
      dashCooldown: 2.0,
      pickupRadius: 150,
      damageMult: 1.08,
      cooldownMult: 1.10,
      ultimateCooldown: 27
    },
    traitName: 'Absolute Glacial Frost Nova',
    traitDesc: 'Dash emits an instant 260px Frost Nova freezing all hostiles solid for 3.5s and inflicting 120 shatter damage.',
    ultimateName: 'Absolute Zero Glacial Domain',
    ultimateNameRu: 'Absolute Zero Glacial Domain',
    ultimateIcon: '❄️',
    ultimateCooldown: 27,
    ultimateDesc: 'Envelops the arena in an absolute zero blizzard for 6 seconds, freezing hostiles and shattering them on death.',
    onDash: (game, player) => {
      const trailCol = (player.customSkin && player.customSkin.trailColor) || '#4df0ff';
      game.renderer.camera.addTrauma(0.22);
      game.shockwaves.push({
        x: player.x,
        y: player.y,
        radius: 12,
        maxRadius: 260,
        speed: 460,
        color: trailCol,
        damage: 120,
        isEnemy: false
      });
      game.renderer.particles.spawnBurst(player.x, player.y, 35, '#ffffff', 320, 0.6);
      for (let e of game.enemies) {
        if (Math.hypot(e.x - player.x, e.y - player.y) < 260 + e.radius) {
          game.damageEnemy(e, 120, false, 'frost_nova');
          e.speed = 0;
          e.isFrozen = true;
          setTimeout(() => {
            if (e && e.hp > 0) {
              e.speed = e.baseSpeed;
              e.isFrozen = false;
            }
          }, 3500);
        }
      }
      if (window.soundEngine && window.soundEngine.playCryoFreeze) window.soundEngine.playCryoFreeze();
    },
    onUltimate: (game, player) => {
      game.renderer.camera.addTrauma(0.3);
      game.glacialDomainTimer = 6.0;
      game.shockwaves.push({
        x: player.x,
        y: player.y,
        radius: 20,
        maxRadius: 1600,
        speed: 950,
        color: '#4df0ff',
        damage: 150,
        isEnemy: false
      });
      for (let e of game.enemies) {
        e.isFrozen = true;
        e.speed = 0;
        setTimeout(() => {
          if (e && e.hp > 0) {
            e.isFrozen = false;
            e.speed = e.baseSpeed;
          }
        }, 6000);
      }
      game.renderer.particles.spawnBurst(player.x, player.y, 45, '#ffffff', 400, 0.8);
      if (window.soundEngine && window.soundEngine.playCryoFreeze) window.soundEngine.playCryoFreeze();
    }
  },

  hyperion_behemoth: {
    id: 'hyperion_behemoth',
    name: 'Hyperion Behemoth',
    class: 'SIEGE CARRIER',
    color: '#ff6b00',
    secondaryColor: '#1c1f2b',
    accentColor: '#ffaa00',
    image: 'assets/ship_hyperion_behemoth.jpg',
    sprite: 'assets/sprite_hyperion_behemoth.png',
    desc: 'Colossal armored fortress-carrier with catamaran hulls and automated kinetic hunter-drone bays.',
    startingWeapon: 'void_missiles',
    padId: 'PAD 07',
    radius: 28,
    stats: {
      speed: 245,
      maxHp: 220,
      hpRegen: 2.2,
      critChance: 0.08,
      critMult: 1.5,
      dashCharges: 1,
      dashCooldown: 3.4,
      pickupRadius: 160,
      damageMult: 1.25,
      cooldownMult: 0.90,
      ultimateCooldown: 34
    },
    traitName: 'Hyperion Drone Swarm',
    traitDesc: '+120% Max HP. Dash deploys 6 autonomous hunter-drones that seek out and shred nearest enemies for 160 damage.',
    ultimateName: 'Siege Dreadnought Hyper-Beam',
    ultimateNameRu: 'Siege Dreadnought Hyper-Beam',
    ultimateIcon: '⚡',
    ultimateCooldown: 34,
    ultimateDesc: 'Unleashes a titanic 1200px piercing beam for 4 seconds, disintegrating everything along its vector.',
    onDash: (game, player) => {
      const trailCol = (player.customSkin && player.customSkin.trailColor) || '#ff6b00';
      game.renderer.camera.addTrauma(0.35);
      game.renderer.particles.spawnBurst(player.x, player.y, 40, trailCol, 360, 0.65);
      const sortedEnemies = [...game.enemies].sort((a, b) => 
        Math.hypot(a.x - player.x, a.y - player.y) - Math.hypot(b.x - player.x, b.y - player.y)
      ).slice(0, 6);
      sortedEnemies.forEach((target, idx) => {
        setTimeout(() => {
          if (!target || target.hp <= 0) return;
          game.shockwaves.push({
            x: target.x,
            y: target.y,
            radius: 8,
            maxRadius: 90,
            speed: 380,
            color: '#ff9900',
            damage: 160,
            isEnemy: false
          });
          game.damageEnemy(target, 160, true, 'drone_swarm');
          game.renderer.particles.spawnBurst(target.x, target.y, 16, '#ffaa00', 250, 0.4);
          if (window.soundEngine && window.soundEngine.playMissileLaunch) window.soundEngine.playMissileLaunch();
        }, idx * 110);
      });
    },
    onUltimate: (game, player) => {
      const trailCol = (player.customSkin && player.customSkin.trailColor) || '#ff6b00';
      game.renderer.camera.addTrauma(0.45);
      player.hyperBeamTimer = 4.0;
      player.invulnerableTimer = Math.max(player.invulnerableTimer || 0, 4.0);
      game.renderer.particles.spawnBurst(player.x, player.y, 40, trailCol, 380, 0.7);
      if (window.soundEngine && window.soundEngine.playOverdrive) window.soundEngine.playOverdrive();
    }
  },

  shadow_reaper: {
    id: 'shadow_reaper',
    name: 'Shadow Reaper',
    class: 'VOID ASSASSIN',
    color: '#9d00ff',
    secondaryColor: '#0d021f',
    accentColor: '#ff007f',
    image: 'assets/ship_shadow_reaper.jpg',
    sprite: 'assets/sprite_shadow_reaper.png',
    desc: 'Supersonic needle stealth craft with dual forward monomolecular scythe blades.',
    startingWeapon: 'neon_blade',
    padId: 'PAD 08',
    radius: 15,
    stats: {
      speed: 345,
      maxHp: 85,
      hpRegen: 0.4,
      critChance: 0.28,
      critMult: 2.6,
      dashCharges: 2,
      dashCooldown: 1.8,
      pickupRadius: 125,
      damageMult: 1.20,
      cooldownMult: 1.15,
      ultimateCooldown: 24
    },
    traitName: 'Shadow Decapitation',
    traitDesc: 'Supersonic speed & 2.6x Crits. Dash slices through enemies, executing non-bosses under 25% HP and dealing 220 damage.',
    ultimateName: 'Void Reaper Dance',
    ultimateNameRu: 'Void Reaper Dance',
    ultimateIcon: '🗡️',
    ultimateCooldown: 24,
    ultimateDesc: '8 rapid teleport strikes against enemies with critical damage (450) and executes targets below 40% HP.',
    onDash: (game, player) => {
      const trailCol = (player.customSkin && player.customSkin.trailColor) || '#9d00ff';
      game.renderer.camera.addTrauma(0.24);
      game.renderer.particles.spawnBurst(player.x, player.y, 25, trailCol, 380, 0.5);
      const dashAngle = player.angle || 0;
      const reach = 220;
      const endX = player.x + Math.cos(dashAngle) * reach;
      const endY = player.y + Math.sin(dashAngle) * reach;
      for (let e of game.enemies) {
        const d = Math.hypot(e.x - (player.x + endX)/2, e.y - (player.y + endY)/2);
        if (d < 110 + e.radius) {
          const isExec = !e.isBoss && (e.hp / e.maxHp <= 0.28);
          const dmg = isExec ? e.hp + 500 : 220;
          game.damageEnemy(e, dmg, true, 'void_slice');
          game.renderer.particles.spawnBurst(e.x, e.y, isExec ? 28 : 12, '#ff007f', 320, 0.45);
        }
      }
      if (window.soundEngine && window.soundEngine.playBladeSlice) window.soundEngine.playBladeSlice();
    },
    onUltimate: (game, player) => {
      const trailCol = (player.customSkin && player.customSkin.trailColor) || '#9d00ff';
      game.renderer.camera.addTrauma(0.35);
      player.invulnerableTimer = Math.max(player.invulnerableTimer || 0, 2.2);
      const targets = [...game.enemies]
        .sort((a, b) => Math.hypot(a.x - player.x, a.y - player.y) - Math.hypot(b.x - player.x, b.y - player.y))
        .slice(0, 8);
      targets.forEach((tgt, idx) => {
        setTimeout(() => {
          if (!game || !player || player.isDead) return;
          if (tgt && tgt.hp > 0) {
            player.x = tgt.x - Math.cos(player.angle) * 30;
            player.y = tgt.y - Math.sin(player.angle) * 30;
            const isExec = !tgt.isBoss && (tgt.hp / tgt.maxHp <= 0.40);
            const dmg = isExec ? tgt.hp + 600 : 450;
            game.damageEnemy(tgt, dmg, true, 'void_reaper_slash');
            game.renderer.camera.addTrauma(0.2);
            game.renderer.particles.spawnBurst(tgt.x, tgt.y, isExec ? 32 : 18, '#ff007f', 350, 0.4);
            if (window.soundEngine && window.soundEngine.playBladeSlice) window.soundEngine.playBladeSlice();
          }
        }, idx * 140);
      });
      game.renderer.particles.spawnBurst(player.x, player.y, 35, trailCol, 350, 0.5);
    }
  },

  tempest_stormbringer: {
    id: 'tempest_stormbringer',
    name: 'Tempest Stormbringer',
    class: 'ION CORVETTE',
    color: '#ffe600',
    secondaryColor: '#0077ff',
    accentColor: '#ffffff',
    image: 'assets/ship_tempest_stormbringer.jpg',
    sprite: 'assets/sprite_tempest_stormbringer.png',
    desc: 'High-voltage strike corvette featuring twin magnetic rail nacelles storing kinetic static charge.',
    startingWeapon: 'tesla_arc',
    padId: 'PAD 09',
    radius: 19,
    stats: {
      speed: 320,
      maxHp: 110,
      hpRegen: 0.9,
      critChance: 0.18,
      critMult: 1.9,
      dashCharges: 2,
      dashCooldown: 2.2,
      pickupRadius: 145,
      damageMult: 1.15,
      cooldownMult: 1.05,
      ultimateCooldown: 28
    },
    traitName: 'Tesla Overload Discharge',
    traitDesc: 'Dash discharges stored static electricity, chaining lightning bolts across up to 10 targets within 450px for 130 damage.',
    ultimateName: 'Mjolnir Storm Cataclysm',
    ultimateNameRu: 'Mjolnir Storm Cataclysm',
    ultimateIcon: '🌩️',
    ultimateCooldown: 28,
    ultimateDesc: 'Calls down 24 cascading lightning strikes continuously striking hostiles across the screen (340 damage).',
    onDash: (game, player) => {
      const trailCol = (player.customSkin && player.customSkin.trailColor) || '#ffe600';
      game.renderer.camera.addTrauma(0.2);
      game.renderer.particles.spawnBurst(player.x, player.y, 30, trailCol, 340, 0.5);
      const targets = game.enemies.filter(e => Math.hypot(e.x - player.x, e.y - player.y) < 450).slice(0, 10);
      targets.forEach((t, i) => {
        game.damageEnemy(t, 130, true, 'static_discharge');
        game.renderer.particles.spawnBurst(t.x, t.y, 10, '#00e1ff', 220, 0.35);
        if (i < targets.length - 1) {
          const next = targets[i + 1];
          if (game.renderer && game.renderer.particles) {
            game.renderer.particles.spawnBurst((t.x + next.x)/2, (t.y + next.y)/2, 6, '#ffe600', 160, 0.25);
          }
        }
      });
      if (window.soundEngine && window.soundEngine.playTeslaArc) window.soundEngine.playTeslaArc();
    },
    onUltimate: (game, player) => {
      const trailCol = (player.customSkin && player.customSkin.trailColor) || '#ffe600';
      game.renderer.camera.addTrauma(0.4);
      for (let i = 0; i < 24; i++) {
        setTimeout(() => {
          if (!game || !player || player.isDead) return;
          if (game.enemies.length === 0) return;
          const target = game.enemies[Math.floor(Math.random() * game.enemies.length)];
          if (target && target.hp > 0) {
            game.damageEnemy(target, 340, true, 'mjolnir_lightning');
            game.renderer.particles.spawnBurst(target.x, target.y, 16, '#00f3ff', 280, 0.35);
            game.shockwaves.push({
              x: target.x,
              y: target.y,
              radius: 10,
              maxRadius: 130,
              speed: 400,
              color: '#ffe600',
              damage: 120,
              isEnemy: false
            });
            if (window.soundEngine && window.soundEngine.playTeslaArc) window.soundEngine.playTeslaArc();
          }
        }, i * 160);
      }
      game.renderer.particles.spawnBurst(player.x, player.y, 40, '#ffe600', 360, 0.6);
    }
  },

  ouroboros_genesis: {
    id: 'ouroboros_genesis',
    name: 'Ouroboros Genesis',
    class: 'GOD-ENGINE',
    color: '#00ffaa',
    secondaryColor: '#ffffff',
    accentColor: '#ffd700',
    image: 'assets/ship_ouroboros_genesis.jpg',
    sprite: 'assets/sprite_ouroboros_genesis.png',
    desc: 'Mythic alien archetype vessel with chronite halo rings and self-repairing chronite nanobots.',
    startingWeapon: 'pulse_blaster',
    padId: 'PAD 10',
    radius: 22,
    stats: {
      speed: 325,
      maxHp: 135,
      hpRegen: 2.5,
      critChance: 0.20,
      critMult: 2.0,
      dashCharges: 2,
      dashCooldown: 2.0,
      pickupRadius: 200,
      damageMult: 1.20,
      cooldownMult: 1.10,
      ultimateCooldown: 35
    },
    traitName: 'Singularity Nanite Vacuum',
    traitDesc: 'Passive +2.5 HP/sec nanite repair. Dash creates an emerald gravity well pulling all XP crystals and enemies inward while dealing 150 crush damage.',
    ultimateName: 'Genesis Singularity Rebirth',
    ultimateNameRu: 'Genesis Singularity Rebirth',
    ultimateIcon: '🌌',
    ultimateCooldown: 35,
    ultimateDesc: 'Restores 100% HP, vacuums all energy crystals across the arena, and converts enemy fire into XP crystals.',
    onDash: (game, player) => {
      const trailCol = (player.customSkin && player.customSkin.trailColor) || '#00ffaa';
      game.renderer.camera.addTrauma(0.3);
      game.renderer.particles.spawnBurst(player.x, player.y, 40, '#ffd700', 360, 0.6);
      player.hp = Math.min(player.maxHp, player.hp + 15);
      if (game.crystals) {
        for (let c of game.crystals) {
          if (Math.hypot(c.x - player.x, c.y - player.y) < 550) {
            c.vx = (player.x - c.x) * 6;
            c.vy = (player.y - c.y) * 6;
          }
        }
      }
      game.shockwaves.push({
        x: player.x,
        y: player.y,
        radius: 15,
        maxRadius: 280,
        speed: 420,
        color: trailCol,
        damage: 150,
        isEnemy: false
      });
      for (let e of game.enemies) {
        if (Math.hypot(e.x - player.x, e.y - player.y) < 280 + e.radius) {
          game.damageEnemy(e, 150, true, 'singularity_crush');
        }
      }
      if (window.soundEngine && window.soundEngine.playOverdrive) window.soundEngine.playOverdrive();
    },
    onUltimate: (game, player) => {
      const trailCol = (player.customSkin && player.customSkin.trailColor) || '#00ffaa';
      game.renderer.camera.addTrauma(0.45);
      player.hp = player.maxHp;
      player.invulnerableTimer = Math.max(player.invulnerableTimer || 0, 5.0);
      if (game.enemyBullets && game.enemyBullets.length > 0) {
        for (let b of game.enemyBullets) {
          if (game.pickups) {
            game.pickups.push({
              x: b.x,
              y: b.y,
              type: 'xp',
              value: 12,
              radius: 7,
              vx: 0,
              vy: 0
            });
          }
        }
        game.enemyBullets = [];
      }
      if (game.pickups) {
        for (let p of game.pickups) {
          p.vx = (player.x - p.x) * 8;
          p.vy = (player.y - p.y) * 8;
        }
      }
      if (game.crystals) {
        for (let c of game.crystals) {
          c.vx = (player.x - c.x) * 8;
          c.vy = (player.y - c.y) * 8;
        }
      }
      game.shockwaves.push({
        x: player.x,
        y: player.y,
        radius: 20,
        maxRadius: 650,
        speed: 550,
        color: '#00ffaa',
        damage: 650,
        isEnemy: false
      });
      for (let e of game.enemies) {
        if (Math.hypot(e.x - player.x, e.y - player.y) < 650 + e.radius) {
          game.damageEnemy(e, 650, true, 'genesis_rebirth');
        }
      }
      game.renderer.particles.spawnBurst(player.x, player.y, 60, '#ffd700', 420, 0.9);
      if (window.soundEngine && window.soundEngine.playOverdrive) window.soundEngine.playOverdrive();
    }
  }
};

// ============================================================================
// COSMETIC SHIP SKINS CATALOG (IDENTICAL STATS, UNIQUE LUXURY STYLES)
// Custom hull colorways, energy conduits, engine flames, and particle glow
// ============================================================================
const SHIP_SKINS = {
  vortex_apex: [
    {
      id: 'default',
      name: 'Cyber Core',
      color: '#00f3ff',
      secondaryColor: '#ffffff',
      accentColor: '#0066ff',
      trailColor: '#00f3ff',
      swatch: '#00f3ff'
    },
    {
      id: 'crimson_void',
      name: 'Crimson Strike',
      color: '#ff0055',
      secondaryColor: '#2b0010',
      accentColor: '#ffea00',
      trailColor: '#ff0055',
      swatch: '#ff0055'
    },
    {
      id: 'apex_gold',
      name: 'Celestial Sovereign',
      color: '#ffd700',
      secondaryColor: '#ffffff',
      accentColor: '#ffe600',
      trailColor: '#ffd700',
      swatch: '#ffd700'
    },
    {
      id: 'toxic_venom',
      name: 'Acid Viper',
      color: '#39ff14',
      secondaryColor: '#0a2e0a',
      accentColor: '#00ffcc',
      trailColor: '#39ff14',
      swatch: '#39ff14'
    },
    {
      id: 'phantom_stealth',
      name: 'Ghost Shadow',
      color: '#a855f7',
      secondaryColor: '#1e1b4b',
      accentColor: '#e879f9',
      trailColor: '#a855f7',
      swatch: '#a855f7'
    }
  ],

  solar_titan: [
    {
      id: 'default',
      name: 'Solar Prominence',
      color: '#ffaa00',
      secondaryColor: '#ff5500',
      accentColor: '#ffe600',
      trailColor: '#ffaa00',
      swatch: '#ffaa00'
    },
    {
      id: 'glacial_fortress',
      name: 'Glacial Aegis',
      color: '#00f0ff',
      secondaryColor: '#0f2942',
      accentColor: '#ffffff',
      trailColor: '#00f0ff',
      swatch: '#00f0ff'
    },
    {
      id: 'dark_matter',
      name: 'Obsidian Dread',
      color: '#8b5cf6',
      secondaryColor: '#09090b',
      accentColor: '#38bdf8',
      trailColor: '#8b5cf6',
      swatch: '#8b5cf6'
    },
    {
      id: 'blood_warforge',
      name: 'Blood Titan',
      color: '#ef4444',
      secondaryColor: '#450a0a',
      accentColor: '#f97316',
      trailColor: '#ef4444',
      swatch: '#ef4444'
    },
    {
      id: 'divine_radiance',
      name: 'Aegis of Olympus',
      color: '#fbbf24',
      secondaryColor: '#ffffff',
      accentColor: '#fef08a',
      trailColor: '#fbbf24',
      swatch: '#fbbf24'
    }
  ],

  phantom_eclipse: [
    {
      id: 'default',
      name: 'Neon Eclipse',
      color: '#ff00aa',
      secondaryColor: '#bd00ff',
      accentColor: '#ffffff',
      trailColor: '#ff00aa',
      swatch: '#ff00aa'
    },
    {
      id: 'cyber_spectre',
      name: 'Cyber Spectre',
      color: '#06b6d4',
      secondaryColor: '#082f49',
      accentColor: '#38bdf8',
      trailColor: '#06b6d4',
      swatch: '#06b6d4'
    },
    {
      id: 'venomous_shade',
      name: 'Toxic Shadow',
      color: '#22c55e',
      secondaryColor: '#052e16',
      accentColor: '#4ade80',
      trailColor: '#22c55e',
      swatch: '#22c55e'
    },
    {
      id: 'crimson_assassin',
      name: 'Red Lotus',
      color: '#f43f5e',
      secondaryColor: '#2a0815',
      accentColor: '#fda4af',
      trailColor: '#f43f5e',
      swatch: '#f43f5e'
    },
    {
      id: 'void_monarch',
      name: 'Abyssal Sovereign',
      color: '#eab308',
      secondaryColor: '#18181b',
      accentColor: '#facc15',
      trailColor: '#eab308',
      swatch: '#eab308'
    }
  ],

  chrono_mirage: [
    {
      id: 'default',
      name: 'Chronite Prism',
      color: '#00ffaa',
      secondaryColor: '#ffe600',
      accentColor: '#00f3ff',
      trailColor: '#00ffaa',
      swatch: '#00ffaa'
    },
    {
      id: 'temporal_void',
      name: 'Tachyon Singularity',
      color: '#818cf8',
      secondaryColor: '#1e1b4b',
      accentColor: '#c084fc',
      trailColor: '#818cf8',
      swatch: '#818cf8'
    },
    {
      id: 'solar_chronos',
      name: 'Coronal Chronomancer',
      color: '#f97316',
      secondaryColor: '#431407',
      accentColor: '#facc15',
      trailColor: '#f97316',
      swatch: '#f97316'
    },
    {
      id: 'quantum_emerald',
      name: 'Quantum Emerald',
      color: '#10b981',
      secondaryColor: '#022c22',
      accentColor: '#6ee7b7',
      trailColor: '#10b981',
      swatch: '#10b981'
    },
    {
      id: 'divine_eternity',
      name: 'Infinite God-Engine',
      color: '#fbbf24',
      secondaryColor: '#ffffff',
      accentColor: '#ffffff',
      trailColor: '#fbbf24',
      swatch: '#fbbf24'
    }
  ],
  nova_valkyrie: [
    { id: 'default', name: 'Crimson Valkyrie', color: '#ff1a53', secondaryColor: '#ffffff', accentColor: '#ffea00', trailColor: '#ff1a53', swatch: '#ff1a53' },
    { id: 'solar_flare', name: 'Solar Prominence', color: '#ffaa00', secondaryColor: '#2b0c00', accentColor: '#ffe600', trailColor: '#ffaa00', swatch: '#ffaa00' },
    { id: 'cyber_neon', name: 'Cyberpunk Violet', color: '#bd00ff', secondaryColor: '#0a0024', accentColor: '#00f3ff', trailColor: '#bd00ff', swatch: '#bd00ff' },
    { id: 'pure_apex', name: 'Titanium Angel', color: '#ffffff', secondaryColor: '#ff1a53', accentColor: '#00f3ff', trailColor: '#ffffff', swatch: '#ffffff' },
    { id: 'gold_glory', name: 'Valkyrie Sovereign', color: '#ffd700', secondaryColor: '#422800', accentColor: '#ffffff', trailColor: '#ffd700', swatch: '#ffd700' }
  ],
  aurora_spectre: [
    { id: 'default', name: 'Glacial Aurora', color: '#4df0ff', secondaryColor: '#b388ff', accentColor: '#ffffff', trailColor: '#4df0ff', swatch: '#4df0ff' },
    { id: 'frozen_abyss', name: 'Deep Frost Abyss', color: '#0077ff', secondaryColor: '#031633', accentColor: '#00ffff', trailColor: '#0077ff', swatch: '#0077ff' },
    { id: 'plasma_pink', name: 'Neon Rose', color: '#ff007f', secondaryColor: '#2e0018', accentColor: '#ffffff', trailColor: '#ff007f', swatch: '#ff007f' },
    { id: 'ghost_matrix', name: 'Phantom Ghost', color: '#e2e8f0', secondaryColor: '#1e293b', accentColor: '#38bdf8', trailColor: '#e2e8f0', swatch: '#e2e8f0' },
    { id: 'arctic_emerald', name: 'Boreal Emerald', color: '#10b981', secondaryColor: '#022c22', accentColor: '#6ee7b7', trailColor: '#10b981', swatch: '#10b981' }
  ],
  hyperion_behemoth: [
    { id: 'default', name: 'Molten Hazard', color: '#ff6b00', secondaryColor: '#1c1f2b', accentColor: '#ffaa00', trailColor: '#ff6b00', swatch: '#ff6b00' },
    { id: 'dread_obsidian', name: 'Obsidian Dread', color: '#64748b', secondaryColor: '#020617', accentColor: '#f97316', trailColor: '#f97316', swatch: '#64748b' },
    { id: 'toxic_warforge', name: 'Acid Warforge', color: '#22c55e', secondaryColor: '#052e16', accentColor: '#84cc16', trailColor: '#22c55e', swatch: '#22c55e' },
    { id: 'nuclear_cyan', name: 'Cobalt Fortress', color: '#0284c7', secondaryColor: '#082f49', accentColor: '#38bdf8', trailColor: '#0284c7', swatch: '#0284c7' },
    { id: 'gold_behemoth', name: 'Golden Leviathan', color: '#eab308', secondaryColor: '#422006', accentColor: '#fef08a', trailColor: '#eab308', swatch: '#eab308' }
  ],
  shadow_reaper: [
    { id: 'default', name: 'Void Scythe', color: '#9d00ff', secondaryColor: '#0d021f', accentColor: '#ff007f', trailColor: '#9d00ff', swatch: '#9d00ff' },
    { id: 'blood_reaper', name: 'Crimson Assassin', color: '#dc2626', secondaryColor: '#450a0a', accentColor: '#f87171', trailColor: '#dc2626', swatch: '#dc2626' },
    { id: 'cyber_cyan', name: 'Ghost Cyberblade', color: '#06b6d4', secondaryColor: '#083344', accentColor: '#67e8f9', trailColor: '#06b6d4', swatch: '#06b6d4' },
    { id: 'monochrome', name: 'Stealth Carbon', color: '#f1f5f9', secondaryColor: '#0f172a', accentColor: '#a855f7', trailColor: '#f1f5f9', swatch: '#f1f5f9' },
    { id: 'royal_phantom', name: 'Crown Shadow', color: '#facc15', secondaryColor: '#1e1b4b', accentColor: '#c084fc', trailColor: '#facc15', swatch: '#facc15' }
  ],
  tempest_stormbringer: [
    { id: 'default', name: 'Static Tempest', color: '#ffe600', secondaryColor: '#0077ff', accentColor: '#ffffff', trailColor: '#ffe600', swatch: '#ffe600' },
    { id: 'thunder_cyan', name: 'Ion Surge', color: '#00f3ff', secondaryColor: '#031f47', accentColor: '#fef08a', trailColor: '#00f3ff', swatch: '#00f3ff' },
    { id: 'overload_red', name: 'Plasma Overload', color: '#ef4444', secondaryColor: '#1e1b4b', accentColor: '#facc15', trailColor: '#ef4444', swatch: '#ef4444' },
    { id: 'volt_violet', name: 'Superconductor', color: '#c084fc', secondaryColor: '#170529', accentColor: '#67e8f9', trailColor: '#c084fc', swatch: '#c084fc' },
    { id: 'lightning_white', name: 'Pure Ball Lightning', color: '#ffffff', secondaryColor: '#0284c7', accentColor: '#fde047', trailColor: '#ffffff', swatch: '#ffffff' }
  ],
  ouroboros_genesis: [
    { id: 'default', name: 'Eternal Chronite', color: '#00ffaa', secondaryColor: '#ffffff', accentColor: '#ffd700', trailColor: '#00ffaa', swatch: '#00ffaa' },
    { id: 'solar_genesis', name: 'Solar Genesis', color: '#f59e0b', secondaryColor: '#451a03', accentColor: '#fde047', trailColor: '#f59e0b', swatch: '#f59e0b' },
    { id: 'celestial_white', name: 'Transcendent Light', color: '#f8fafc', secondaryColor: '#00ffaa', accentColor: '#38bdf8', trailColor: '#f8fafc', swatch: '#f8fafc' },
    { id: 'void_ouroboros', name: 'Singularity Zero', color: '#a855f7', secondaryColor: '#0f051d', accentColor: '#00ffaa', trailColor: '#a855f7', swatch: '#a855f7' },
    { id: 'emperor_gold', name: 'God-Emperor Core', color: '#ffd700', secondaryColor: '#ffffff', accentColor: '#00ffaa', trailColor: '#ffd700', swatch: '#ffd700' }
  ]
};

// ============================================================================
// HIGH-FIDELITY VECTOR GEOMETRY SHIP RENDERERS
// Multi-layer composite armor, engine exhaust nozzles, glowing conduits & cockpits
// ============================================================================

class ShipRenderer {
  static sprites = {};
  static tintCanvas = null;
  static tintCtx = null;

  static getSprite(shipId, spritePath) {
    if (!this.sprites[shipId] && spritePath) {
      const img = new Image();
      img.src = spritePath;
      this.sprites[shipId] = img;
    }
    return this.sprites[shipId];
  }

  // Pixel-perfect sprite tinting on an isolated transparent offscreen canvas.
  // Eliminates bounding-box square artifacts when taking damage or using super abilities.
  static getTintedSprite(spriteImg, isFlashing, isOverdrive) {
    if (!this.tintCanvas) {
      this.tintCanvas = document.createElement('canvas');
      this.tintCanvas.width = 256;
      this.tintCanvas.height = 256;
      this.tintCtx = this.tintCanvas.getContext('2d');
    }
    const tCtx = this.tintCtx;
    tCtx.clearRect(0, 0, 256, 256);

    // 1. Draw base sprite onto transparent buffer
    tCtx.globalCompositeOperation = 'source-over';
    tCtx.drawImage(spriteImg, 0, 0, 256, 256);

    // 2. Tint ONLY the non-transparent pixels of the ship
    tCtx.globalCompositeOperation = 'source-atop';
    if (isFlashing) {
      tCtx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      tCtx.fillRect(0, 0, 256, 256);
    } else if (isOverdrive) {
      tCtx.fillStyle = 'rgba(255, 230, 0, 0.55)';
      tCtx.fillRect(0, 0, 256, 256);
    }
    tCtx.globalCompositeOperation = 'source-over';

    return this.tintCanvas;
  }

  static drawThrusterFlames(ctx, shipConfig, player, size) {
    const isDashing = player.isDashing;
    const isOverdrive = player.isOverdrive;
    const flameLen = (isDashing ? size * 0.75 : size * 0.42) + Math.random() * 8;
    const flamePulse = 1 + Math.sin(performance.now() * 0.02) * 0.15;
    const trailCol = (player.customSkin && player.customSkin.trailColor) || shipConfig.color;
    
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    const startX = (shipConfig.id === 'solar_titan' || shipConfig.id === 'chrono_mirage')
      ? -size * 0.42
      : (shipConfig.id === 'vortex_apex' || shipConfig.id === 'phantom_eclipse' ? -size * 0.38 : -size * 0.36);
    
    const flameGrad = ctx.createLinearGradient(startX, 0, startX - flameLen * flamePulse, 0);
    flameGrad.addColorStop(0, '#ffffff');
    flameGrad.addColorStop(0.25, isOverdrive ? '#ffe600' : trailCol);
    flameGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = flameGrad;
    
    const engineOffsets = (shipConfig.id === 'solar_titan' || shipConfig.id === 'hyperion_behemoth')
      ? [-size * 0.24, -size * 0.08, size * 0.08, size * 0.24]
      : (shipConfig.id === 'chrono_mirage'
        ? [-size * 0.21, size * 0.21]
        : (shipConfig.id === 'vortex_apex'
          ? [-size * 0.07, size * 0.07]
          : (shipConfig.id === 'shadow_reaper' ? [0] : [-size * 0.14, size * 0.14])));
      
    engineOffsets.forEach(yOffset => {
      ctx.beginPath();
      ctx.moveTo(startX, yOffset - 4);
      ctx.lineTo(startX - flameLen * flamePulse, yOffset);
      ctx.lineTo(startX, yOffset + 4);
      ctx.closePath();
      ctx.fill();
    });
    ctx.restore();
  }

  // Render model directly onto preview viewport canvas in Hangar or Shop
  static renderPreview(canvas, shipConfig, skin = null, customAngle = -Math.PI / 2, offsetY = 0) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    ctx.save();
    ctx.translate(w / 2, h / 2 + 5 + offsetY);

    const effectiveSkin = skin || (SHIP_SKINS[shipConfig.id] ? SHIP_SKINS[shipConfig.id][0] : null);
    const glowColor = effectiveSkin ? effectiveSkin.color : shipConfig.color;

    ctx.save();
    ctx.scale(1.0, 0.42);
    ctx.strokeStyle = glowColor;
    if (window.CanvasRenderer && window.CanvasRenderer.allowShadowBlur) {
      ctx.shadowColor = glowColor;
      ctx.shadowBlur = 12;
    }
    ctx.lineWidth = 1.6;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.arc(0, 36, 52, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = 1;
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(0, 36, 32, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    const scale = shipConfig.id === 'solar_titan' ? 1.55 : 1.85;
    ctx.scale(scale, scale);
    ctx.rotate(customAngle);

    const previewPlayer = {
      isDashing: false,
      flashTimer: 0,
      isOverdrive: false,
      customSkin: effectiveSkin,
      radius: shipConfig.radius || 20
    };

    this.render(ctx, shipConfig, previewPlayer);
    ctx.restore();
  }

  static render(ctx, shipConfig, player) {
    const isFlashing = player.flashTimer > 0;
    const isOverdrive = player.isOverdrive;
    const skin = player.customSkin || window.equippedSkin;
    const baseColor = skin ? skin.color : shipConfig.color;
    const baseSecColor = skin ? skin.secondaryColor : shipConfig.secondaryColor;
    const mainColor = isFlashing ? '#ffffff' : (isOverdrive ? '#ffe600' : baseColor);
    const secColor = isFlashing ? '#ffffff' : (isOverdrive ? '#ffffff' : baseSecColor);

    const hasCustomSkin = skin && skin.id && skin.id !== 'default';
    const spriteImg = !hasCustomSkin ? this.getSprite(shipConfig.id, shipConfig.sprite) : null;
    if (spriteImg && spriteImg.complete && spriteImg.naturalWidth > 0) {
      const radius = player.radius || shipConfig.radius || 19;
      const size = Math.round(radius * 3.1);

      // 1. Animated Thruster Flames
      this.drawThrusterFlames(ctx, shipConfig, player, size);

      // 2. Glow Aura
      ctx.save();
      if (window.CanvasRenderer && window.CanvasRenderer.allowShadowBlur) {
        ctx.shadowColor = isOverdrive ? '#ffe600' : (isFlashing ? '#ffffff' : mainColor);
        ctx.shadowBlur = isFlashing ? 28 : (isOverdrive ? 26 : 14);
      }

      // 3. Draw 2D Top-Down Sprite with Pixel-Perfect Silhouette Masking (NO square artifacts!)
      if (isFlashing || isOverdrive) {
        const tintedCanvas = this.getTintedSprite(spriteImg, isFlashing, isOverdrive);
        ctx.drawImage(tintedCanvas, -size / 2, -size / 2, size, size);
      } else {
        ctx.drawImage(spriteImg, -size / 2, -size / 2, size, size);
      }

      ctx.restore();
      return;
    }

    // Vector geometry fallback while sprite loads or when custom skin is active
    this.renderVectorFallback(ctx, shipConfig, player, mainColor, secColor);
  }

  static renderVectorFallback(ctx, shipConfig, player, mainColor, secColor) {
    ctx.save();
    if (window.CanvasRenderer && window.CanvasRenderer.allowShadowBlur) {
      ctx.shadowColor = mainColor;
      ctx.shadowBlur = player.flashTimer > 0 ? 28 : (player.isOverdrive ? 26 : 14);
    }
    const shipId = shipConfig.id;
    if (shipId === 'vortex_apex') {
      this.drawVortexApex(ctx, mainColor, secColor, player);
    } else if (shipId === 'solar_titan') {
      this.drawSolarTitan(ctx, mainColor, secColor, player);
    } else if (shipId === 'phantom_eclipse') {
      this.drawPhantomEclipse(ctx, mainColor, secColor, player);
    } else if (shipId === 'chrono_mirage') {
      this.drawChronoMirage(ctx, mainColor, secColor, player);
    } else if (shipId === 'nova_valkyrie') {
      this.drawNovaValkyrie(ctx, mainColor, secColor, player);
    } else if (shipId === 'aurora_spectre') {
      this.drawAuroraSpectre(ctx, mainColor, secColor, player);
    } else if (shipId === 'hyperion_behemoth') {
      this.drawHyperionBehemoth(ctx, mainColor, secColor, player);
    } else if (shipId === 'shadow_reaper') {
      this.drawShadowReaper(ctx, mainColor, secColor, player);
    } else if (shipId === 'tempest_stormbringer') {
      this.drawTempestStormbringer(ctx, mainColor, secColor, player);
    } else if (shipId === 'ouroboros_genesis') {
      this.drawOuroborosGenesis(ctx, mainColor, secColor, player);
    } else {
      this.drawVortexApex(ctx, mainColor, secColor, player);
    }
    ctx.restore();
  }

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
    const flameColor = (player.customSkin && player.customSkin.trailColor) || '#ff5500';
    thrusterY.forEach((yPos) => {
      const grad = ctx.createLinearGradient(-24, 0, -24 - flameLen * flamePulse, 0);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.3, '#ffe600');
      grad.addColorStop(0.7, flameColor);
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
    if (window.CanvasRenderer && window.CanvasRenderer.allowShadowBlur) {
      ctx.shadowColor = '#ffe600';
      ctx.shadowBlur = 18;
    }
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
    const tachyonFlame = (player.customSkin && player.customSkin.trailColor) || '#00ffaa';
    flameGrad.addColorStop(0, '#ffffff');
    flameGrad.addColorStop(0.3, tachyonFlame);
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
    if (window.CanvasRenderer && window.CanvasRenderer.allowShadowBlur) {
      ctx.shadowColor = '#00ffaa';
      ctx.shadowBlur = 18;
    }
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
      if (window.CanvasRenderer && window.CanvasRenderer.allowShadowBlur) {
        ctx.shadowColor = '#00ffaa';
        ctx.shadowBlur = 10;
      }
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

  // ==========================================================================
  // 5. NOVA VALKYRIE (HEAVY ASSAULT)
  // Forward-swept assault wings, dual plasma cannon pods, crimson strakes
  // ==========================================================================
  static drawNovaValkyrie(ctx, mainColor, secColor, player) {
    const isDashing = player.isDashing;
    const flameLen = (isDashing ? 58 : 30) + Math.random() * 8;
    const t = performance.now() * 0.003;

    // Dual Plasma Thruster Flames
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const flameGrad = ctx.createLinearGradient(-18, 0, -18 - flameLen, 0);
    flameGrad.addColorStop(0, '#ffffff');
    flameGrad.addColorStop(0.3, mainColor);
    flameGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = flameGrad;

    [-8, 8].forEach(oy => {
      ctx.beginPath();
      ctx.moveTo(-18, oy - 4);
      ctx.lineTo(-18 - flameLen, oy);
      ctx.lineTo(-18, oy + 4);
      ctx.closePath();
      ctx.fill();
    });
    ctx.restore();

    // Titanium Base Under-Plates
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.moveTo(32, 0);       // Main prow
    ctx.lineTo(8, -14);
    ctx.lineTo(-12, -26);    // Swept forward wingtips
    ctx.lineTo(-20, -12);
    ctx.lineTo(-18, 12);
    ctx.lineTo(-12, 26);
    ctx.lineTo(8, 14);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = mainColor;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // White Primary Swept Wings
    ctx.fillStyle = secColor;
    ctx.beginPath();
    ctx.moveTo(22, 0);
    ctx.lineTo(6, -16);
    ctx.lineTo(-10, -24);
    ctx.lineTo(-6, -10);
    ctx.lineTo(-6, 10);
    ctx.lineTo(-10, 24);
    ctx.lineTo(6, 16);
    ctx.closePath();
    ctx.fill();

    // Crimson Central Fuselage
    ctx.fillStyle = mainColor;
    ctx.beginPath();
    ctx.moveTo(34, 0);
    ctx.lineTo(12, -8);
    ctx.lineTo(-12, -7);
    ctx.lineTo(-16, 0);
    ctx.lineTo(-12, 7);
    ctx.lineTo(12, 8);
    ctx.closePath();
    ctx.fill();

    // Dual Plasma Cannon Pods
    ctx.fillStyle = '#ffea00';
    ctx.fillRect(8, -18, 14, 3);
    ctx.fillRect(8, 15, 14, 3);

    // Cyan Cockpit Visor
    ctx.fillStyle = '#00f3ff';
    ctx.beginPath();
    ctx.moveTo(18, 0);
    ctx.lineTo(6, -4);
    ctx.lineTo(6, 4);
    ctx.closePath();
    ctx.fill();
  }

  // ==========================================================================
  // 6. AURORA SPECTRE (CRYO FRIGATE)
  // Geometric diamond crystalline delta hull, frost radiators, sub-zero core
  // ==========================================================================
  static drawAuroraSpectre(ctx, mainColor, secColor, player) {
    const isDashing = player.isDashing;
    const flameLen = (isDashing ? 50 : 25) + Math.random() * 6;
    const t = performance.now() * 0.003;

    // Crystalline Cyan Exhaust
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const flameGrad = ctx.createLinearGradient(-16, 0, -16 - flameLen, 0);
    flameGrad.addColorStop(0, '#ffffff');
    flameGrad.addColorStop(0.35, mainColor);
    flameGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = flameGrad;

    ctx.beginPath();
    ctx.moveTo(-16, -6);
    ctx.lineTo(-16 - flameLen, 0);
    ctx.lineTo(-16, 6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Diamond Outer Shell (Lavender & Deep Blue)
    ctx.fillStyle = '#071626';
    ctx.beginPath();
    ctx.moveTo(30, 0);       // Crystal tip
    ctx.lineTo(2, -22);      // Outer diamond corner
    ctx.lineTo(-16, -14);
    ctx.lineTo(-20, 0);
    ctx.lineTo(-16, 14);
    ctx.lineTo(2, 22);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = mainColor;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Glacial Wing Facets
    ctx.fillStyle = secColor;
    ctx.beginPath();
    ctx.moveTo(20, 0);
    ctx.lineTo(0, -16);
    ctx.lineTo(-10, -8);
    ctx.lineTo(-10, 8);
    ctx.lineTo(0, 16);
    ctx.closePath();
    ctx.fill();

    // Pulsing Sub-Zero Core (Center)
    ctx.save();
    const corePulse = 1 + Math.sin(t * 3) * 0.2;
    ctx.fillStyle = '#ffffff';
    if (window.CanvasRenderer && window.CanvasRenderer.allowShadowBlur) {
      ctx.shadowColor = mainColor;
      ctx.shadowBlur = 15;
    }
    ctx.beginPath();
    ctx.arc(0, 0, 5 * corePulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // ==========================================================================
  // 7. HYPERION BEHEMOTH (SIEGE CARRIER)
  // Dual catamaran hulls, hazard stripes, missile launch bays, quad nuclear flames
  // ==========================================================================
  static drawHyperionBehemoth(ctx, mainColor, secColor, player) {
    const isDashing = player.isDashing;
    const flameLen = (isDashing ? 60 : 32) + Math.random() * 8;

    // Quad Nuclear Exhausts
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const flameGrad = ctx.createLinearGradient(-18, 0, -18 - flameLen, 0);
    flameGrad.addColorStop(0, '#ffffff');
    flameGrad.addColorStop(0.3, mainColor);
    flameGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = flameGrad;

    [-14, -6, 6, 14].forEach(oy => {
      ctx.beginPath();
      ctx.moveTo(-18, oy - 3);
      ctx.lineTo(-18 - flameLen * 0.9, oy);
      ctx.lineTo(-18, oy + 3);
      ctx.closePath();
      ctx.fill();
    });
    ctx.restore();

    // Catamaran Twin Outriggers
    ctx.fillStyle = secColor; // Dark Titanium
    ctx.strokeStyle = mainColor;
    ctx.lineWidth = 1.5;

    // Left Outrigger
    ctx.fillRect(-18, -22, 38, 9);
    ctx.strokeRect(-18, -22, 38, 9);

    // Right Outrigger
    ctx.fillRect(-18, 13, 38, 9);
    ctx.strokeRect(-18, 13, 38, 9);

    // Heavy Central Citadel
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.moveTo(26, 0);
    ctx.lineTo(14, -13);
    ctx.lineTo(-18, -13);
    ctx.lineTo(-18, 13);
    ctx.lineTo(14, 13);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Hazard Stripes on Central Deck
    ctx.fillStyle = mainColor;
    ctx.fillRect(-4, -10, 16, 20);

    // Missile Array Tubes
    ctx.fillStyle = '#ffea00';
    [-18, 17].forEach(oy => {
      ctx.fillRect(8, oy + 2, 4, 5);
      ctx.fillRect(14, oy + 2, 4, 5);
    });

    // Bridge Canopy Visor
    ctx.fillStyle = '#00f3ff';
    ctx.fillRect(18, -4, 5, 8);
  }

  // ==========================================================================
  // 8. SHADOW REAPER (VOID ASSASSIN)
  // Needle-thin razor prow, dual forward monomolecular scythe blades, purple glow
  // ==========================================================================
  static drawShadowReaper(ctx, mainColor, secColor, player) {
    const isDashing = player.isDashing;
    const flameLen = (isDashing ? 65 : 30) + Math.random() * 8;

    // Dark-Matter Violet Flame
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const flameGrad = ctx.createLinearGradient(-16, 0, -16 - flameLen, 0);
    flameGrad.addColorStop(0, '#ffffff');
    flameGrad.addColorStop(0.3, mainColor);
    flameGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = flameGrad;

    ctx.beginPath();
    ctx.moveTo(-16, -4);
    ctx.lineTo(-16 - flameLen, 0);
    ctx.lineTo(-16, 4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Forward Scythe Wings (Deadly Razor Blades)
    ctx.fillStyle = secColor; // Deep Obsidian
    ctx.strokeStyle = mainColor;
    ctx.lineWidth = 1.6;

    // Left Scythe
    ctx.beginPath();
    ctx.moveTo(-6, -6);
    ctx.lineTo(8, -18);
    ctx.lineTo(34, -26); // Razor Tip Forward!
    ctx.lineTo(12, -14);
    ctx.lineTo(-14, -10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Right Scythe
    ctx.beginPath();
    ctx.moveTo(-6, 6);
    ctx.lineTo(8, 18);
    ctx.lineTo(34, 26); // Razor Tip Forward!
    ctx.lineTo(12, 14);
    ctx.lineTo(-14, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Razor Edge Lines (Magenta Glow)
    ctx.strokeStyle = '#ff007f';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(8, -18);
    ctx.lineTo(34, -26);
    ctx.moveTo(8, 18);
    ctx.lineTo(34, 26);
    ctx.stroke();

    // Needle-thin Central Fuselage
    ctx.fillStyle = mainColor;
    ctx.beginPath();
    ctx.moveTo(38, 0); // Ultra sharp needle nose
    ctx.lineTo(10, -5);
    ctx.lineTo(-18, -4);
    ctx.lineTo(-18, 4);
    ctx.lineTo(10, 5);
    ctx.closePath();
    ctx.fill();

    // Cyber Ninja Visor (Horizontal Slit)
    ctx.fillStyle = '#ff007f';
    ctx.fillRect(14, -2, 8, 4);
  }

  // ==========================================================================
  // 9. TEMPEST STORMBRINGER (ION CORVETTE)
  // Arrowhead hull, dual high-voltage rail nacelles, electric sparks, gold & blue
  // ==========================================================================
  static drawTempestStormbringer(ctx, mainColor, secColor, player) {
    const isDashing = player.isDashing;
    const flameLen = (isDashing ? 56 : 28) + Math.random() * 8;
    const t = performance.now() * 0.005;

    // Twin High-Voltage Ion Flames
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const flameGrad = ctx.createLinearGradient(-16, 0, -16 - flameLen, 0);
    flameGrad.addColorStop(0, '#ffffff');
    flameGrad.addColorStop(0.3, mainColor);
    flameGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = flameGrad;

    [-8, 8].forEach(oy => {
      ctx.beginPath();
      ctx.moveTo(-16, oy - 3);
      ctx.lineTo(-16 - flameLen, oy);
      ctx.lineTo(-16, oy + 3);
      ctx.closePath();
      ctx.fill();
    });
    ctx.restore();

    // Outer Magnetic Rail Nacelles (Gold)
    ctx.fillStyle = mainColor;
    ctx.fillRect(0, -22, 22, 6);
    ctx.fillRect(0, 16, 22, 6);

    // Central Blue Arrowhead Hull
    ctx.fillStyle = secColor; // Cerulean Blue
    ctx.beginPath();
    ctx.moveTo(32, 0);
    ctx.lineTo(8, -14);
    ctx.lineTo(-16, -12);
    ctx.lineTo(-18, 0);
    ctx.lineTo(-16, 12);
    ctx.lineTo(8, 14);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = mainColor;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Tesla Arc Between Nacelles (Animated Electric Spark)
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(10, -16);
    ctx.lineTo(14 + Math.sin(t * 10) * 3, 0);
    ctx.lineTo(10, 16);
    ctx.stroke();

    // Yellow Cockpit
    ctx.fillStyle = mainColor;
    ctx.beginPath();
    ctx.moveTo(22, 0);
    ctx.lineTo(10, -4);
    ctx.lineTo(10, 4);
    ctx.closePath();
    ctx.fill();
  }

  // ==========================================================================
  // 10. OUROBOROS GENESIS (GOD-ENGINE)
  // Transcendent alien chassis, revolving chronite halo rings, singularity core
  // ==========================================================================
  static drawOuroborosGenesis(ctx, mainColor, secColor, player) {
    const isDashing = player.isDashing;
    const flameLen = (isDashing ? 60 : 30) + Math.random() * 8;
    const t = performance.now() * 0.003;

    // Emerald Plasma Exhaust
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const flameGrad = ctx.createLinearGradient(-16, 0, -16 - flameLen, 0);
    flameGrad.addColorStop(0, '#ffffff');
    flameGrad.addColorStop(0.3, mainColor);
    flameGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = flameGrad;

    ctx.beginPath();
    ctx.moveTo(-16, -5);
    ctx.lineTo(-16 - flameLen, 0);
    ctx.lineTo(-16, 5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Revolving Chronite Halo Ring (Outer)
    ctx.save();
    ctx.strokeStyle = '#ffd700'; // Gold
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, 24, t, t + Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Bio-Mechanical Curved Wings (Emerald & White)
    ctx.fillStyle = '#062419';
    ctx.beginPath();
    ctx.moveTo(28, 0);
    ctx.lineTo(10, -18);
    ctx.lineTo(-8, -24);
    ctx.lineTo(-18, -12);
    ctx.lineTo(-18, 12);
    ctx.lineTo(-8, 24);
    ctx.lineTo(10, 18);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = mainColor;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Inner Pearlescent White Plates
    ctx.fillStyle = secColor;
    ctx.beginPath();
    ctx.moveTo(22, 0);
    ctx.lineTo(6, -10);
    ctx.lineTo(-10, -6);
    ctx.lineTo(-10, 6);
    ctx.lineTo(6, 10);
    ctx.closePath();
    ctx.fill();

    // Pulsating Gravitational Singularity Core (Black hole with emerald corona)
    ctx.save();
    const corePulse = 1 + Math.sin(t * 4) * 0.2;
    ctx.fillStyle = '#021008';
    if (window.CanvasRenderer && window.CanvasRenderer.allowShadowBlur) {
      ctx.shadowColor = mainColor;
      ctx.shadowBlur = 18;
    }
    ctx.beginPath();
    ctx.arc(0, 0, 7 * corePulse, 0, Math.PI * 2);
    ctx.fill();

    // White Singularity Singlet Pinpoint
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// Expose on window
window.SHIPS_CONFIG = SHIPS_CONFIG;
window.SHIP_SKINS = SHIP_SKINS;
window.ShipRenderer = ShipRenderer;

// Helper to retrieve currently equipped skin for a ship (defaults to first skin)
window.getEquippedShipSkin = function(shipKey) {
  const skins = (window.SHIP_SKINS && window.SHIP_SKINS[shipKey]) ? window.SHIP_SKINS[shipKey] : [];
  if (!skins || skins.length === 0) return null;
  const savedId = localStorage.getItem('neon_ship_skin_' + shipKey);
  if (savedId) {
    const found = skins.find(s => s.id === savedId);
    if (found) return found;
  }
  return skins[0];
};
