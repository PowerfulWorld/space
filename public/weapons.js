// ============================================================================
// NEON OVERDRIVE // WEAPON & EVOLUTION ARSENAL
// ============================================================================

const WEAPONS_CONFIG = {
  // 1. PULSE BLASTER -> TACHYON GATLING (evolves with OVERCLOCK)
  pulse_blaster: {
    id: 'pulse_blaster',
    name: 'Pulse Blaster',
    evoName: 'Tachyon Gatling',
    evoId: 'tachyon_gatling',
    requiredPassive: 'overclock',
    icon: '⚡',
    color: '#00f3ff',
    evoColor: '#ff007f',
    desc: 'Fires high-velocity plasma bolts forward.',
    levels: [
      { level: 1, desc: 'Twin forward plasma bolts', count: 2, damage: 24, speed: 700, cooldown: 0.42, spread: 0.12, pierce: 1 },
      { level: 2, desc: '+1 bolt, +15% fire rate', count: 3, damage: 28, speed: 750, cooldown: 0.36, spread: 0.18, pierce: 1 },
      { level: 3, desc: '+1 bolt, +20% damage', count: 4, damage: 34, speed: 800, cooldown: 0.32, spread: 0.22, pierce: 2 },
      { level: 4, desc: 'Pierce +1, +15% fire rate', count: 4, damage: 42, speed: 850, cooldown: 0.26, spread: 0.22, pierce: 3 },
      { level: 5, desc: '5-spread barrage, max damage', count: 5, damage: 52, speed: 900, cooldown: 0.22, spread: 0.28, pierce: 4 }
    ],
    evolution: {
      desc: 'EVOLUTION: Hyper-velocity tachyon beam storm, destroys swarms effortlessly.',
      count: 7,
      damage: 75,
      speed: 1100,
      cooldown: 0.08,
      spread: 0.32,
      pierce: 99
    }
  },

  // 2. PLASMA ORBS -> SINGULARITY VORTEX (evolves with QUANTUM CORE)
  plasma_orbs: {
    id: 'plasma_orbs',
    name: 'Plasma Orbs',
    evoName: 'Singularity Vortex',
    evoId: 'singularity_vortex',
    requiredPassive: 'quantum_core',
    icon: '🔮',
    color: '#bd00ff',
    evoColor: '#00ffea',
    desc: 'Lethal energy spheres that orbit your vessel.',
    levels: [
      { level: 1, desc: '2 orbiting plasma orbs', count: 2, damage: 22, radius: 85, rotSpeed: 2.8, hitRate: 0.25 },
      { level: 2, desc: '+1 orb, +20% rotation speed', count: 3, damage: 28, radius: 95, rotSpeed: 3.4, hitRate: 0.22 },
      { level: 3, desc: '+1 orb, +25% damage', count: 4, damage: 36, radius: 110, rotSpeed: 3.8, hitRate: 0.20 },
      { level: 4, desc: '+1 orb, larger orbital radius', count: 5, damage: 45, radius: 125, rotSpeed: 4.2, hitRate: 0.18 },
      { level: 5, desc: '6 orbs with intense pulsing field', count: 6, damage: 58, radius: 140, rotSpeed: 4.8, hitRate: 0.15 }
    ],
    evolution: {
      desc: 'EVOLUTION: Miniature black holes with gravitational pull that crush swarms.',
      count: 8,
      damage: 95,
      radius: 170,
      rotSpeed: 5.5,
      hitRate: 0.12,
      pullForce: 180
    }
  },

  // 3. VOID MISSILES -> APOCALYPSE CLUSTER (evolves with CRIT MATRIX)
  void_missiles: {
    id: 'void_missiles',
    name: 'Void Missiles',
    evoName: 'Apocalypse Cluster',
    evoId: 'apocalypse_cluster',
    requiredPassive: 'crit_matrix',
    icon: '🚀',
    color: '#ff0055',
    evoColor: '#ffe600',
    desc: 'Lock-on seeker rockets with explosive area damage.',
    levels: [
      { level: 1, desc: '2 homing missiles', count: 2, damage: 55, blastRadius: 65, cooldown: 1.6, speed: 420 },
      { level: 2, desc: '+1 missile, +20% blast area', count: 3, damage: 70, blastRadius: 80, cooldown: 1.45, speed: 450 },
      { level: 3, desc: '+1 missile, +25% damage', count: 4, damage: 90, blastRadius: 95, cooldown: 1.3, speed: 480 },
      { level: 4, desc: '+1 missile, -15% cooldown', count: 5, damage: 115, blastRadius: 110, cooldown: 1.15, speed: 520 },
      { level: 5, desc: '6 missiles with heavy blast damage', count: 6, damage: 150, blastRadius: 130, cooldown: 1.0, speed: 560 }
    ],
    evolution: {
      desc: 'EVOLUTION: Missiles fragment into secondary cluster bomblets on impact!',
      count: 8,
      damage: 220,
      blastRadius: 160,
      cooldown: 0.85,
      speed: 620,
      clusterCount: 4,
      clusterDamage: 80
    }
  },

  // 4. TESLA ARC -> STORM GOD (evolves with MAGNETRON)
  tesla_arc: {
    id: 'tesla_arc',
    name: 'Tesla Arc',
    evoName: 'Storm God',
    evoId: 'storm_god',
    requiredPassive: 'magnetron',
    icon: '⚡',
    color: '#00ff66',
    evoColor: '#9d00ff',
    desc: 'Instant chain lightning striking multiple nearby enemies.',
    levels: [
      { level: 1, desc: 'Strikes 4 targets in chain + forward ion bolts', chains: 4, damage: 38, range: 440, cooldown: 0.68 },
      { level: 2, desc: '+2 chains, +20% range', chains: 6, damage: 50, range: 500, cooldown: 0.60 },
      { level: 3, desc: '+2 chains, +25% damage', chains: 8, damage: 65, range: 560, cooldown: 0.52 },
      { level: 4, desc: '+2 chains, -15% cooldown', chains: 10, damage: 85, range: 620, cooldown: 0.44 },
      { level: 5, desc: 'Chains to 14 targets with micro-stun', chains: 14, damage: 110, range: 680, cooldown: 0.36 }
    ],
    evolution: {
      desc: 'EVOLUTION: Continuous thunderstorm cage that zaps all enemies in range.',
      chains: 28,
      damage: 185,
      range: 780,
      cooldown: 0.22,
      aoeBurst: true
    }
  },

  // 5. CRYO MINES -> ABSOLUTE ZERO (evolves with TITANIUM HULL)
  cryo_mines: {
    id: 'cryo_mines',
    name: 'Cryo Mines',
    evoName: 'Absolute Zero',
    evoId: 'absolute_zero',
    requiredPassive: 'titanium_hull',
    icon: '❄️',
    color: '#00aaff',
    evoColor: '#ffffff',
    desc: 'Drops freezing traps that freeze enemies in place.',
    levels: [
      { level: 1, desc: 'Drops 1 cryo mine every 2.5s', count: 1, damage: 40, freezeTime: 2.0, radius: 75, cooldown: 2.5 },
      { level: 2, desc: '+1 mine, +25% freeze duration', count: 2, damage: 55, freezeTime: 2.5, radius: 90, cooldown: 2.2 },
      { level: 3, desc: '+1 mine, +30% damage', count: 3, damage: 75, freezeTime: 3.0, radius: 105, cooldown: 1.9 },
      { level: 4, desc: '+1 mine, -15% cooldown', count: 4, damage: 100, freezeTime: 3.5, radius: 120, cooldown: 1.6 },
      { level: 5, desc: 'Drops 5 mines, shattered enemies deal AOE', count: 5, damage: 135, freezeTime: 4.0, radius: 140, cooldown: 1.3 }
    ],
    evolution: {
      desc: 'EVOLUTION: Screen-wide blizzard wave that shatters all frozen foes on death.',
      count: 7,
      damage: 210,
      freezeTime: 5.0,
      radius: 190,
      cooldown: 0.95,
      shatterDamage: 120
    }
  },

  // 6. NEON BLADE -> CHRONO STORM (evolves with HYPER THRUSTERS)
  neon_blade: {
    id: 'neon_blade',
    name: 'Neon Blade',
    evoName: 'Chrono Storm',
    evoId: 'chrono_storm',
    requiredPassive: 'hyper_thrusters',
    icon: '⚔️',
    color: '#ff00aa',
    evoColor: '#00ffff',
    desc: 'Lethal crescent blade sweeping in wide arcs around ship.',
    levels: [
      { level: 1, desc: '180° frontal energy sweep', damage: 45, arc: Math.PI, range: 110, cooldown: 1.2 },
      { level: 2, desc: '+20% range and damage', damage: 62, arc: Math.PI * 1.2, range: 130, cooldown: 1.05 },
      { level: 3, desc: '240° sweep, +25% damage', damage: 85, arc: Math.PI * 1.35, range: 150, cooldown: 0.9 },
      { level: 4, desc: '+20% range, -15% cooldown', damage: 115, arc: Math.PI * 1.5, range: 175, cooldown: 0.78 },
      { level: 5, desc: '360° full circle hurricane slash', damage: 155, arc: Math.PI * 2, range: 200, cooldown: 0.65 }
    ],
    evolution: {
      desc: 'EVOLUTION: Continuous dual spinning scythe rings that deflect all enemy bullets!',
      damage: 240,
      arc: Math.PI * 2,
      range: 240,
      cooldown: 0.35,
      deflectsBullets: true
    }
  }
};

const PASSIVES_CONFIG = {
  overclock: {
    id: 'overclock',
    name: 'Overclock Module',
    icon: '⏱️',
    desc: 'Increases weapon fire rate & reduces cooldowns.',
    levels: [
      { level: 1, val: 0.12, text: '+12% Fire Rate' },
      { level: 2, val: 0.24, text: '+24% Fire Rate' },
      { level: 3, val: 0.36, text: '+36% Fire Rate' },
      { level: 4, val: 0.48, text: '+48% Fire Rate' },
      { level: 5, val: 0.60, text: '+60% Fire Rate (MAX)' }
    ]
  },
  quantum_core: {
    id: 'quantum_core',
    name: 'Quantum Core',
    icon: '⚛️',
    desc: 'Amplifies all weapon damage output.',
    levels: [
      { level: 1, val: 0.15, text: '+15% All Damage' },
      { level: 2, val: 0.30, text: '+30% All Damage' },
      { level: 3, val: 0.45, text: '+45% All Damage' },
      { level: 4, val: 0.60, text: '+60% All Damage' },
      { level: 5, val: 0.80, text: '+80% All Damage (MAX)' }
    ]
  },
  titanium_hull: {
    id: 'titanium_hull',
    name: 'Titanium Hull',
    icon: '🛡️',
    desc: 'Increases Max HP and active health regeneration.',
    levels: [
      { level: 1, maxHp: 30, regen: 0.6, text: '+30 Max HP, +0.6 HP/s' },
      { level: 2, maxHp: 60, regen: 1.2, text: '+60 Max HP, +1.2 HP/s' },
      { level: 3, maxHp: 100, regen: 2.0, text: '+100 Max HP, +2.0 HP/s' },
      { level: 4, maxHp: 150, regen: 3.0, text: '+150 Max HP, +3.0 HP/s' },
      { level: 5, maxHp: 220, regen: 4.5, text: '+220 Max HP, +4.5 HP/s (MAX)' }
    ]
  },
  magnetron: {
    id: 'magnetron',
    name: 'Magnetron Array',
    icon: '🧲',
    desc: 'Dramatically expands XP gem attraction radius.',
    levels: [
      { level: 1, radius: 120, text: '+50% Pickup Radius' },
      { level: 2, radius: 180, text: '+100% Pickup Radius' },
      { level: 3, radius: 260, text: '+160% Pickup Radius' },
      { level: 4, radius: 360, text: '+230% Pickup Radius' },
      { level: 5, radius: 520, text: '+350% Pickup Radius (MAX)' }
    ]
  },
  hyper_thrusters: {
    id: 'hyper_thrusters',
    name: 'Hyper Thrusters',
    icon: '💨',
    desc: 'Increases ship speed and grants extra Dash charges.',
    levels: [
      { level: 1, speed: 0.12, extraDash: 0, text: '+12% Speed' },
      { level: 2, speed: 0.22, extraDash: 1, text: '+22% Speed, +1 Dash' },
      { level: 3, speed: 0.32, extraDash: 1, text: '+32% Speed' },
      { level: 4, speed: 0.42, extraDash: 2, text: '+42% Speed, +2 Dash' },
      { level: 5, speed: 0.55, extraDash: 3, text: '+55% Speed, +3 Dash (MAX)' }
    ]
  },
  crit_matrix: {
    id: 'crit_matrix',
    name: 'Critical Matrix',
    icon: '🎯',
    desc: 'Boosts critical strike chance and multiplier.',
    levels: [
      { level: 1, chance: 0.10, mult: 1.5, text: '+10% Crit Chance (1.5x Dmg)' },
      { level: 2, chance: 0.18, mult: 1.75, text: '+18% Crit Chance (1.75x Dmg)' },
      { level: 3, chance: 0.26, mult: 2.0, text: '+26% Crit Chance (2.0x Dmg)' },
      { level: 4, chance: 0.35, mult: 2.3, text: '+35% Crit Chance (2.3x Dmg)' },
      { level: 5, chance: 0.50, mult: 2.8, text: '+50% Crit Chance (2.8x Dmg MAX)' }
    ]
  },
  nova_aegis: {
    id: 'nova_aegis',
    name: 'Nova Aegis',
    icon: '💠',
    desc: 'Energy barrier that completely blocks an incoming hit.',
    levels: [
      { level: 1, recharge: 20, maxShield: 1, text: 'Blocks 1 hit (recharge 20s)' },
      { level: 2, recharge: 16, maxShield: 1, text: 'Recharge 16s' },
      { level: 3, recharge: 12, maxShield: 2, text: 'Blocks 2 hits (recharge 12s)' },
      { level: 4, recharge: 9, maxShield: 2, text: 'Recharge 9s' },
      { level: 5, recharge: 6, maxShield: 3, text: 'Blocks 3 hits (recharge 6s MAX)' }
    ]
  }
};

// Expose on window
window.WEAPONS_CONFIG = WEAPONS_CONFIG;
window.PASSIVES_CONFIG = PASSIVES_CONFIG;
