// ============================================================================
// NEON OVERDRIVE // WEAPON & EVOLUTION ARSENAL (BILINGUAL: EN & RU)
// ============================================================================

const WEAPONS_CONFIG = {
  // 1. PULSE BLASTER -> TACHYON GATLING (evolves with OVERCLOCK)
  pulse_blaster: {
    id: 'pulse_blaster',
    name: 'Pulse Blaster',
    nameRu: 'Импульсный бластер',
    evoName: 'Tachyon Gatling',
    evoNameRu: 'Тахионный пулемет',
    requiredPassive: 'overclock',
    icon: '⚡',
    color: '#00f3ff',
    evoColor: '#ff007f',
    desc: 'Fires high-velocity plasma bolts forward.',
    descRu: 'Стреляет скоростными плазменными снарядами вперед.',
    levels: [
      { level: 1, desc: 'Twin forward plasma bolts', descRu: 'Сдвоенные плазменные снаряды', count: 2, damage: 24, speed: 700, cooldown: 0.42, spread: 0.12, pierce: 1 },
      { level: 2, desc: '+1 bolt, +15% fire rate', descRu: '+1 снаряд, +15% скорострельности', count: 3, damage: 28, speed: 750, cooldown: 0.36, spread: 0.18, pierce: 1 },
      { level: 3, desc: '+1 bolt, +20% damage', descRu: '+1 снаряд, +20% урона', count: 4, damage: 34, speed: 800, cooldown: 0.32, spread: 0.22, pierce: 2 },
      { level: 4, desc: 'Pierce +1, +15% fire rate', descRu: 'Пробитие +1, +15% скорострельности', count: 4, damage: 42, speed: 850, cooldown: 0.26, spread: 0.22, pierce: 3 },
      { level: 5, desc: '5-spread barrage, max damage', descRu: '5-лучевой залп, макс. урон', count: 5, damage: 52, speed: 900, cooldown: 0.22, spread: 0.28, pierce: 4 }
    ],
    evolution: {
      desc: 'EVOLUTION: Hyper-velocity tachyon beam storm, destroys swarms effortlessly.',
      descRu: 'ЭВОЛЮЦИЯ: Сверхсветовой тахионный шквал, аннигилирующий рой врагов.',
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
    nameRu: 'Плазменные сферы',
    evoName: 'Singularity Vortex',
    evoNameRu: 'Вортекс Сингулярности',
    requiredPassive: 'quantum_core',
    icon: '🔮',
    color: '#bd00ff',
    evoColor: '#00ffea',
    desc: 'Lethal energy spheres that orbit your vessel.',
    descRu: 'Смертоносные энергосферы, вращающиеся вокруг корабля.',
    levels: [
      { level: 1, desc: '2 orbiting plasma orbs', descRu: '2 орбитальные сферы', count: 2, damage: 22, radius: 85, rotSpeed: 2.8, hitRate: 0.25 },
      { level: 2, desc: '+1 orb, +20% rotation speed', descRu: '+1 сфера, +20% скорости вращения', count: 3, damage: 28, radius: 95, rotSpeed: 3.4, hitRate: 0.22 },
      { level: 3, desc: '+1 orb, +25% damage', descRu: '+1 сфера, +25% урона', count: 4, damage: 36, radius: 110, rotSpeed: 3.8, hitRate: 0.20 },
      { level: 4, desc: '+1 orb, larger orbital radius', descRu: '+1 сфера, расширенный радиус', count: 5, damage: 45, radius: 125, rotSpeed: 4.2, hitRate: 0.18 },
      { level: 5, desc: '6 orbs with intense pulsing field', descRu: '6 сфер с пульсирующим полем', count: 6, damage: 58, radius: 140, rotSpeed: 4.8, hitRate: 0.15 }
    ],
    evolution: {
      desc: 'EVOLUTION: Miniature black holes with gravitational pull that crush swarms.',
      descRu: 'ЭВОЛЮЦИЯ: Миниатюрные черные дыры с гравитационным притяжением.',
      count: 8,
      damage: 95,
      radius: 170,
      rotSpeed: 5.5,
      hitRate: 0.12,
      pullForce: 180
    }
  },

  // 3. VOID MISSILES -> APOCALYPSE CLUSTER (evolves with CRITICAL MATRIX)
  void_missiles: {
    id: 'void_missiles',
    name: 'Void Missiles',
    nameRu: 'Ракеты Бездны',
    evoName: 'Apocalypse Cluster',
    evoNameRu: 'Кассетный Апокалипсис',
    requiredPassive: 'crit_matrix',
    icon: '🚀',
    color: '#ffaa00',
    evoColor: '#ff0033',
    desc: 'Homing missiles with heavy area splash damage.',
    descRu: 'Самонаводящиеся ракеты с разрушительным сплэш-уроном.',
    levels: [
      { level: 1, desc: '2 homing missiles', descRu: '2 самонаводящиеся ракеты', count: 2, damage: 48, speed: 450, cooldown: 1.8, blastRadius: 65 },
      { level: 2, desc: '+1 missile, +20% blast radius', descRu: '+1 ракета, +20% радиуса взрыва', count: 3, damage: 58, speed: 480, cooldown: 1.6, blastRadius: 78 },
      { level: 3, desc: '+1 missile, +25% damage', descRu: '+1 ракета, +25% урона', count: 4, damage: 72, speed: 520, cooldown: 1.45, blastRadius: 90 },
      { level: 4, desc: '+1 missile, -15% cooldown', descRu: '+1 ракета, -15% времени отката', count: 5, damage: 88, speed: 560, cooldown: 1.25, blastRadius: 105 },
      { level: 5, desc: '6 heavy missiles with intense explosions', descRu: '6 тяжелых ракет с мощными взрывами', count: 6, damage: 110, speed: 600, cooldown: 1.1, blastRadius: 120 }
    ],
    evolution: {
      desc: 'EVOLUTION: Tactical cluster warheads fragmenting into 4 secondary submunitions.',
      descRu: 'ЭВОЛЮЦИЯ: Тактические кассетные боеголовки, распадающиеся на 4 бомбы.',
      count: 7,
      damage: 160,
      submunitionDamage: 85,
      submunitionCount: 4,
      speed: 680,
      cooldown: 0.75,
      blastRadius: 140
    }
  },

  // 4. TESLA ARC -> STORM GOD (evolves with MAGNETRON ARRAY)
  tesla_arc: {
    id: 'tesla_arc',
    name: 'Tesla Arc',
    nameRu: 'Дуга Теслы',
    evoName: 'Storm God',
    evoNameRu: 'Повелитель Бури',
    requiredPassive: 'magnetron',
    icon: '🌩️',
    color: '#39ff14',
    evoColor: '#ffee00',
    desc: 'Chained electric lightning arcing between hostiles.',
    descRu: 'Цепная электрическая молния, поражающая группы врагов.',
    levels: [
      { level: 1, desc: 'Chains across 3 targets', descRu: 'Бьет по 3 целям цепочкой', targets: 3, damage: 32, range: 240, cooldown: 1.1 },
      { level: 2, desc: '+2 targets, +20% damage', descRu: '+2 цели, +20% урона', targets: 5, damage: 42, range: 270, cooldown: 0.95 },
      { level: 3, desc: '+2 targets, +20% range', descRu: '+2 цели, +20% дальности', targets: 7, damage: 54, range: 310, cooldown: 0.85 },
      { level: 4, desc: '+3 targets, +25% damage', descRu: '+3 цели, +25% урона', targets: 10, damage: 70, range: 350, cooldown: 0.72 },
      { level: 5, desc: 'Strikes 14 targets with electric paralysis', descRu: 'Поражает 14 целей с шоковым параличом', targets: 14, damage: 92, range: 400, cooldown: 0.60 }
    ],
    evolution: {
      desc: 'EVOLUTION: Omnidirectional thunder storm discharging across 24 concurrent targets.',
      descRu: 'ЭВОЛЮЦИЯ: Непрерывная гроза, бьющая молниями по 24 целям одновременно.',
      targets: 24,
      damage: 145,
      range: 520,
      cooldown: 0.28,
      shockStun: 0.4
    }
  },

  // 5. CRYO MINES -> ABSOLUTE ZERO (evolves with TITANIUM HULL)
  cryo_mines: {
    id: 'cryo_mines',
    name: 'Cryo Mines',
    nameRu: 'Крио-мины',
    evoName: 'Absolute Zero',
    evoNameRu: 'Абсолютный Ноль',
    requiredPassive: 'titanium_hull',
    icon: '❄️',
    color: '#00aaff',
    evoColor: '#ffffff',
    desc: 'Drops freezing traps that freeze enemies in place.',
    descRu: 'Сбрасывает замораживающие ловушки, сковывающие врагов.',
    levels: [
      { level: 1, desc: 'Drops 1 cryo mine every 2.5s', descRu: 'Сбрасывает 1 мину каждые 2.5с', count: 1, damage: 40, freezeTime: 2.0, radius: 75, cooldown: 2.5 },
      { level: 2, desc: '+1 mine, +25% freeze duration', descRu: '+1 мина, +25% длительности стазиса', count: 2, damage: 55, freezeTime: 2.5, radius: 90, cooldown: 2.2 },
      { level: 3, desc: '+1 mine, +30% damage', descRu: '+1 мина, +30% урона', count: 3, damage: 75, freezeTime: 3.0, radius: 105, cooldown: 1.9 },
      { level: 4, desc: '+1 mine, -15% cooldown', descRu: '+1 мина, -15% отката', count: 4, damage: 100, freezeTime: 3.5, radius: 120, cooldown: 1.6 },
      { level: 5, desc: 'Drops 5 mines, shattered enemies deal AOE', descRu: 'Сбрасывает 5 мин, расколотые враги взрываются', count: 5, damage: 135, freezeTime: 4.0, radius: 140, cooldown: 1.3 }
    ],
    evolution: {
      desc: 'EVOLUTION: Screen-wide blizzard wave that shatters all frozen foes on death.',
      descRu: 'ЭВОЛЮЦИЯ: Волна абсолютного нуля на весь экран, взрывающая осколками врагов.',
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
    nameRu: 'Неоновый клинок',
    evoName: 'Chrono Storm',
    evoNameRu: 'Хроно-Шторм',
    requiredPassive: 'hyper_thrusters',
    icon: '⚔️',
    color: '#ff00aa',
    evoColor: '#00ffff',
    desc: 'Lethal crescent blade sweeping in wide arcs around ship.',
    descRu: 'Смертоносный энергоклинок, рассекающий врагов круговыми взмахами.',
    levels: [
      { level: 1, desc: '180° frontal energy sweep', descRu: '180° фронтальный взмах клинка', damage: 45, arc: Math.PI, range: 110, cooldown: 1.2 },
      { level: 2, desc: '+20% range and damage', descRu: '+20% дальности и урона', damage: 62, arc: Math.PI * 1.2, range: 130, cooldown: 1.05 },
      { level: 3, desc: '240° sweep, +25% damage', descRu: '240° взмах, +25% урона', damage: 85, arc: Math.PI * 1.35, range: 150, cooldown: 0.9 },
      { level: 4, desc: '+20% range, -15% cooldown', descRu: '+20% дальности, -15% отката', damage: 115, arc: Math.PI * 1.5, range: 175, cooldown: 0.78 },
      { level: 5, desc: '360° full circle hurricane slash', descRu: '360° круговой вихревой разрез', damage: 155, arc: Math.PI * 2, range: 200, cooldown: 0.65 }
    ],
    evolution: {
      desc: 'EVOLUTION: Continuous dual spinning scythe rings that deflect all enemy bullets!',
      descRu: 'ЭВОЛЮЦИЯ: Двойные вращающиеся лезвия, непрерывно отражающие пули врагов!',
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
    nameRu: 'Модуль разгона',
    icon: '⏱️',
    desc: 'Increases weapon fire rate & reduces cooldowns.',
    descRu: 'Увеличивает скорострельность и снижает откат оружия.',
    levels: [
      { level: 1, val: 0.12, text: '+12% Fire Rate', textRu: '+12% скорострельности' },
      { level: 2, val: 0.24, text: '+24% Fire Rate', textRu: '+24% скорострельности' },
      { level: 3, val: 0.36, text: '+36% Fire Rate', textRu: '+36% скорострельности' },
      { level: 4, val: 0.48, text: '+48% Fire Rate', textRu: '+48% скорострельности' },
      { level: 5, val: 0.60, text: '+60% Fire Rate (MAX)', textRu: '+60% скорострельности (МАКС)' }
    ]
  },
  quantum_core: {
    id: 'quantum_core',
    name: 'Quantum Core',
    nameRu: 'Квантовое ядро',
    icon: '⚛️',
    desc: 'Amplifies all weapon damage output.',
    descRu: 'Увеличивает урон всех систем вооружения.',
    levels: [
      { level: 1, val: 0.15, text: '+15% All Damage', textRu: '+15% всего урона' },
      { level: 2, val: 0.30, text: '+30% All Damage', textRu: '+30% всего урона' },
      { level: 3, val: 0.45, text: '+45% All Damage', textRu: '+45% всего урона' },
      { level: 4, val: 0.60, text: '+60% All Damage', textRu: '+60% всего урона' },
      { level: 5, val: 0.80, text: '+80% All Damage (MAX)', textRu: '+80% всего урона (МАКС)' }
    ]
  },
  titanium_hull: {
    id: 'titanium_hull',
    name: 'Titanium Hull',
    nameRu: 'Титановый корпус',
    icon: '🛡️',
    desc: 'Increases Max HP and active health regeneration.',
    descRu: 'Увеличивает максимальное HP и регенерацию.',
    levels: [
      { level: 1, maxHp: 30, regen: 0.6, text: '+30 Max HP, +0.6 HP/s', textRu: '+30 Макс. HP, +0.6 HP/сек' },
      { level: 2, maxHp: 60, regen: 1.2, text: '+60 Max HP, +1.2 HP/s', textRu: '+60 Макс. HP, +1.2 HP/сек' },
      { level: 3, maxHp: 100, regen: 2.0, text: '+100 Max HP, +2.0 HP/s', textRu: '+100 Макс. HP, +2.0 HP/сек' },
      { level: 4, maxHp: 150, regen: 3.0, text: '+150 Max HP, +3.0 HP/s', textRu: '+150 Макс. HP, +3.0 HP/сек' },
      { level: 5, maxHp: 220, regen: 4.5, text: '+220 Max HP, +4.5 HP/s (MAX)', textRu: '+220 Макс. HP, +4.5 HP/сек (МАКС)' }
    ]
  },
  magnetron: {
    id: 'magnetron',
    name: 'Magnetron Array',
    nameRu: 'Магнетронный массив',
    icon: '🧲',
    desc: 'Dramatically expands XP gem attraction radius.',
    descRu: 'Существенно расширяет радиус сбора кристаллов опыта.',
    levels: [
      { level: 1, radius: 120, text: '+50% Pickup Radius', textRu: '+50% радиуса сбора' },
      { level: 2, radius: 180, text: '+100% Pickup Radius', textRu: '+100% радиуса сбора' },
      { level: 3, radius: 260, text: '+160% Pickup Radius', textRu: '+160% радиуса сбора' },
      { level: 4, radius: 360, text: '+230% Pickup Radius', textRu: '+230% радиуса сбора' },
      { level: 5, radius: 520, text: '+350% Pickup Radius (MAX)', textRu: '+350% радиуса сбора (МАКС)' }
    ]
  },
  hyper_thrusters: {
    id: 'hyper_thrusters',
    name: 'Hyper Thrusters',
    nameRu: 'Гипердвигатели',
    icon: '💨',
    desc: 'Increases ship speed and grants extra Dash charges.',
    descRu: 'Увеличивает скорость и дает дополнительные рывки Dash.',
    levels: [
      { level: 1, speed: 0.12, extraDash: 0, text: '+12% Speed', textRu: '+12% скорости' },
      { level: 2, speed: 0.22, extraDash: 1, text: '+22% Speed, +1 Dash', textRu: '+22% скорости, +1 рывок' },
      { level: 3, speed: 0.32, extraDash: 1, text: '+32% Speed', textRu: '+32% скорости' },
      { level: 4, speed: 0.42, extraDash: 2, text: '+42% Speed, +2 Dash', textRu: '+42% скорости, +2 рывка' },
      { level: 5, speed: 0.55, extraDash: 3, text: '+55% Speed, +3 Dash (MAX)', textRu: '+55% скорости, +3 рывка (МАКС)' }
    ]
  },
  crit_matrix: {
    id: 'crit_matrix',
    name: 'Critical Matrix',
    nameRu: 'Критическая матрица',
    icon: '🎯',
    desc: 'Boosts critical strike chance and multiplier.',
    descRu: 'Повышает шанс критического удара и множитель урона.',
    levels: [
      { level: 1, chance: 0.10, mult: 1.5, text: '+10% Crit Chance (1.5x Dmg)', textRu: '+10% крита (1.5x урон)' },
      { level: 2, chance: 0.18, mult: 1.75, text: '+18% Crit Chance (1.75x Dmg)', textRu: '+18% крита (1.75x урон)' },
      { level: 3, chance: 0.26, mult: 2.0, text: '+26% Crit Chance (2.0x Dmg)', textRu: '+26% крита (2.0x урон)' },
      { level: 4, chance: 0.35, mult: 2.3, text: '+35% Crit Chance (2.3x Dmg)', textRu: '+35% крита (2.3x урон)' },
      { level: 5, chance: 0.50, mult: 2.8, text: '+50% Crit Chance (2.8x Dmg MAX)', textRu: '+50% крита (2.8x урон МАКС)' }
    ]
  },
  nova_aegis: {
    id: 'nova_aegis',
    name: 'Nova Aegis',
    nameRu: 'Эгида Новы',
    icon: '💠',
    desc: 'Energy barrier that completely blocks an incoming hit.',
    descRu: 'Энергощит, блокирующий входящий удар.',
    levels: [
      { level: 1, recharge: 20, maxShield: 1, text: 'Blocks 1 hit (recharge 20s)', textRu: 'Блокирует 1 удар (откат 20с)' },
      { level: 2, recharge: 16, maxShield: 1, text: 'Recharge 16s', textRu: 'Откат 16с' },
      { level: 3, recharge: 12, maxShield: 2, text: 'Blocks 2 hits (recharge 12s)', textRu: 'Блокирует 2 удара (откат 12с)' },
      { level: 4, recharge: 9, maxShield: 2, text: 'Recharge 9s', textRu: 'Откат 9с' },
      { level: 5, recharge: 6, maxShield: 3, text: 'Blocks 3 hits (recharge 6s MAX)', textRu: 'Блокирует 3 удара (откат 6с МАКС)' }
    ]
  }
};

window.WEAPONS_CONFIG = WEAPONS_CONFIG;
window.PASSIVES_CONFIG = PASSIVES_CONFIG;
