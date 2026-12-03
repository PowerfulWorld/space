// ============================================================================
// NEON OVERDRIVE // ENEMIES, SWARM AI, TACTICAL ARCHETYPES & BOSS ARCHITECT
// Includes Void Leech, Aegis Sentinel, Meteor Hazards, Hive Queen Scylla, Void Gorgon
// ============================================================================

const ENEMY_TYPES = {
  neon_bit: {
    type: 'neon_bit',
    name: 'Neon Bit',
    hp: 35,
    speed: 155,
    radius: 12,
    damage: 12,
    xpVal: 8,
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
    xpVal: 18,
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
    xpVal: 55,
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
    xpVal: 32,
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
    xpVal: 35,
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
    xpVal: 24,
    color: '#ffff00',
    score: 150,
    shape: 'circle',
    explodesOnDeath: true
  },

  // 👾 NEW ARCHETYPE 1: Void Leech (Bio Swarm Parasite)
  // Fast, clings to player hull, siphons HP & slows player, purged immediately by Dashing
  void_leech: {
    type: 'void_leech',
    name: 'Void Leech',
    hp: 42,
    speed: 260,
    radius: 11,
    damage: 10,
    xpVal: 10,
    color: '#b700ff',
    score: 80,
    shape: 'bio_leech'
  },

  // 🛡️ NEW ARCHETYPE 2: Aegis Sentinel (Tactical Shield Cruiser)
  // Frontal 120-degree honeycomb energy shield absorbs projectiles; charges 320px EMP shockwave
  aegis_sentinel: {
    type: 'aegis_sentinel',
    name: 'Aegis Sentinel',
    hp: 480,
    speed: 78,
    radius: 28,
    damage: 32,
    xpVal: 60,
    color: '#00e5ff',
    score: 420,
    shape: 'aegis_hex',
    hasFrontShield: true,
    shieldArc: 2.1, // ~120 degrees frontal deflection
    empCooldown: 4.5
  },

  // ☄️ NEW ARCHETYPE 3: Meteor Hazard (Drifting Asteroid)
  // Neutral obstacle: crushes enemies, absorbs fire, drops rich XP and plasma crystals on shatter
  meteor_hazard: {
    type: 'meteor_hazard',
    name: 'Cosmic Asteroid',
    hp: 280,
    speed: 55,
    radius: 36,
    damage: 65,
    xpVal: 45,
    color: '#ff7700',
    score: 250,
    shape: 'rock_polygon',
    isMeteor: true
  },

  // ⚡ SECTOR 1 NEW: EMP Nullifier Drone
  // Emits a 280px suppression aura that dampens player reload speed
  emp_nullifier: {
    type: 'emp_nullifier',
    name: 'EMP Nullifier',
    hp: 175,
    speed: 110,
    radius: 19,
    damage: 18,
    xpVal: 35,
    color: '#0088ff',
    score: 220,
    shape: 'emp_ring'
  },

  // 🕸️ SECTOR 1 NEW: Matrix Weaver
  // Links laser cords between nearby weavers to slice player
  matrix_weaver: {
    type: 'matrix_weaver',
    name: 'Matrix Weaver',
    hp: 180,
    speed: 130,
    radius: 17,
    damage: 22,
    xpVal: 38,
    color: '#00ffcc',
    score: 240,
    shape: 'weaver_rhomb'
  },

  // 🩹 SECTOR 1 NEW: Nano-Repair Drone
  // Emits a green regeneration tether to heal wounded hostiles
  nano_repair: {
    type: 'nano_repair',
    name: 'Nano-Repair Drone',
    hp: 95,
    speed: 140,
    radius: 15,
    damage: 10,
    xpVal: 26,
    color: '#00ff66',
    score: 180,
    shape: 'medic_cross'
  },

  // 🧪 SECTOR 2 NEW: Acid Spitter
  // Spits corrosive bio-acid blobs that create persistent hazard pools
  acid_spitter: {
    type: 'acid_spitter',
    name: 'Acid Spitter',
    hp: 155,
    speed: 105,
    radius: 20,
    damage: 28,
    xpVal: 42,
    color: '#39ff14',
    score: 260,
    shape: 'acid_slug',
    spitCooldown: 3.4
  },

  // 🪲 SECTOR 2 NEW: Chitin Broodmother
  // Heavy carapace; bursts into 4 fast Void Leeches when destroyed
  chitin_brood: {
    type: 'chitin_brood',
    name: 'Chitin Broodmother',
    hp: 390,
    speed: 80,
    radius: 30,
    damage: 34,
    xpVal: 65,
    color: '#9900ff',
    score: 420,
    shape: 'chitin_beetle'
  },

  // 🌀 SECTOR 3 NEW: Graviton Weaver
  // Casts localized miniature black holes pulling the player in
  graviton_weaver: {
    type: 'graviton_weaver',
    name: 'Graviton Weaver',
    hp: 260,
    speed: 92,
    radius: 23,
    damage: 25,
    xpVal: 55,
    color: '#7b00ff',
    score: 360,
    shape: 'graviton_vortex',
    vortexCooldown: 5.5
  },

  // 🔥 SECTOR 4 NEW: Solar Ram
  // Heats thrusters and lunges forward in a lethal linear charge with flame trail
  solar_ram: {
    type: 'solar_ram',
    name: 'Solar Ram',
    hp: 230,
    speed: 280,
    radius: 22,
    damage: 55,
    xpVal: 50,
    color: '#ff4400',
    score: 310,
    shape: 'solar_spear',
    ramCooldown: 4.0
  },

  // ❄️ SECTOR 5 NEW: Cryo Strider
  // Fires freezing cryo-shards that slow player thruster speed
  cryo_strider: {
    type: 'cryo_strider',
    name: 'Cryo Strider',
    hp: 215,
    speed: 98,
    radius: 22,
    damage: 26,
    xpVal: 45,
    color: '#70d6ff',
    score: 290,
    shape: 'cryo_spider',
    freezeCooldown: 3.8
  }
};

const BOSS_CONFIGS = {
  giga_behemoth: {
    type: 'boss',
    id: 'giga_behemoth',
    name: 'GIGA-BEHEMOTH PRIME',
    subtitle: 'WAVE 1 ARMORED DREADNOUGHT',
    hp: 18500,
    speed: 72,
    radius: 78,
    damage: 55,
    xpVal: 1800,
    color: '#ff007f',
    score: 8000,
    shape: 'boss_hex',
    sprite: 'assets/sprite_boss_giga_behemoth.png'
  },
  hive_queen_scylla: {
    type: 'boss',
    id: 'hive_queen_scylla',
    name: 'HIVE QUEEN SCYLLA',
    subtitle: 'BIOMECHANICAL SWARM MATRIARCH',
    hp: 48000,
    speed: 80,
    radius: 88,
    damage: 80,
    xpVal: 3800,
    color: '#e000ff',
    score: 25000,
    shape: 'boss_scylla',
    sprite: 'assets/sprite_boss_hive_queen_scylla.png'
  },
  chrono_leviathan: {
    type: 'boss',
    id: 'chrono_leviathan',
    name: 'CHRONO LEVIATHAN',
    subtitle: 'TIME-DILATION VOID LEVIATHAN',
    hp: 95000,
    speed: 88,
    radius: 94,
    damage: 95,
    xpVal: 6500,
    color: '#00f3ff',
    score: 45000,
    shape: 'boss_star',
    sprite: 'assets/sprite_boss_chrono_leviathan.png'
  },
  void_gorgon: {
    type: 'boss',
    id: 'void_gorgon',
    name: 'THE VOID GORGON',
    subtitle: 'COSMIC SINGULARITY HYDRA',
    hp: 180000,
    speed: 85,
    radius: 102,
    damage: 120,
    xpVal: 10000,
    color: '#ff003c',
    score: 90000,
    shape: 'boss_gorgon',
    sprite: 'assets/sprite_boss_void_gorgon.png'
  },
  nexus_architect: {
    type: 'boss',
    id: 'nexus_architect',
    name: 'THE NEXUS ARCHITECT',
    subtitle: 'SUPREME BULLET-HELL DEMIURGE',
    hp: 320000,
    speed: 92,
    radius: 108,
    damage: 140,
    xpVal: 18000,
    color: '#ffe600',
    score: 180000,
    shape: 'boss_nexus',
    sprite: 'assets/sprite_boss_nexus_architect.png'
  },

  // BOSS 6: Solar Colossus Ignis
  solar_colossus: {
    type: 'boss',
    id: 'solar_colossus',
    name: 'SOLAR COLOSSUS IGNIS',
    subtitle: 'THERMAL DREADNOUGHT',
    hp: 420000,
    speed: 86,
    radius: 114,
    damage: 160,
    xpVal: 25000,
    color: '#ff4400',
    score: 280000,
    shape: 'boss_colossus',
    sprite: 'assets/sprite_boss_solar_colossus.png'
  },

  // BOSS 7: Oblivion Harbinger
  oblivion_harbinger: {
    type: 'boss',
    id: 'oblivion_harbinger',
    name: 'OBLIVION HARBINGER',
    subtitle: 'RIFT CARRIER',
    hp: 620000,
    speed: 90,
    radius: 120,
    damage: 190,
    xpVal: 35000,
    color: '#9900ff',
    score: 450000,
    shape: 'boss_harbinger',
    sprite: 'assets/sprite_boss_oblivion_harbinger.png'
  },

  // BOSS 8: Apex Overmind
  apex_overmind: {
    type: 'boss',
    id: 'apex_overmind',
    name: 'APEX OVERMIND',
    subtitle: 'COMMAND NEXUS',
    hp: 900000,
    speed: 96,
    radius: 130,
    damage: 220,
    xpVal: 50000,
    color: '#00ffcc',
    score: 1000000,
    shape: 'boss_overmind',
    sprite: 'assets/sprite_boss_apex_overmind.png'
  },

  // BOSS 9: Cosmic Chimera Ouroboros
  cosmic_ouroboros: {
    type: 'boss',
    id: 'cosmic_ouroboros',
    name: 'CHIMERA OUROBOROS',
    subtitle: 'HEAVY BIO-TITAN',
    hp: 1350000,
    speed: 104,
    radius: 128,
    damage: 260,
    xpVal: 75000,
    color: '#ff00aa',
    score: 2200000,
    shape: 'boss_ouroboros'
  },

  // BOSS 10: Chronos Prime
  chronos_deus: {
    type: 'boss',
    id: 'chronos_deus',
    name: 'CHRONOS PRIME',
    subtitle: 'ORBITAL CORE TITAN',
    hp: 1950000,
    speed: 110,
    radius: 142,
    damage: 320,
    xpVal: 100000,
    color: '#ffe600',
    score: 5000000,
    shape: 'boss_chronos_deus'
  }
};

const SECTORS_CONFIG = {
  sector_nexus: {
    id: 'sector_nexus',
    name: 'SECTOR I: NEON NEXUS',
    nameRu: 'СЕКТОР I: НЕОНОВЫЙ НЕКСУС',
    subtitle: 'CYBER-CORE SYNTH METROPOLIS',
    subtitleRu: 'МЕГАПОЛИС КИБЕР-ЯДРА',
    color: '#00f3ff',
    nebulaColors: ['rgba(0, 243, 255, 0.16)', 'rgba(189, 0, 255, 0.14)', 'rgba(0, 100, 255, 0.10)'],
    spawnTypes: ['neon_bit', 'cyber_stalker', 'heavy_cruiser', 'sniper_drone', 'bomb_drone', 'emp_nullifier', 'matrix_weaver', 'nano_repair'],
    bossId: 'giga_behemoth'
  },
  sector_bio_void: {
    id: 'sector_bio_void',
    name: 'SECTOR II: SCYLLA BIO-VOID',
    nameRu: 'СЕКТОР II: БИО-БЕЗДНА СЦИЛЛЫ (ИЗУМРУДНАЯ ГАЛАКТИКА)',
    subtitle: 'EMERALD GALAXY & CHITIN BIO-SWARM',
    subtitleRu: 'ИЗУМРУДНАЯ ГАЛАКТИКА И ХИТИНОВЫЙ РОЙ',
    bgType: 'emerald_galaxy',
    bgImage: 'assets/emerald_nebula_bg.jpg',
    color: '#00ff88',
    nebulaColors: ['rgba(0, 255, 136, 0.22)', 'rgba(0, 230, 255, 0.16)', 'rgba(20, 100, 60, 0.18)'],
    spawnTypes: ['void_leech', 'acid_spitter', 'chitin_brood', 'neon_bit', 'bomb_drone'],
    bossId: 'hive_queen_scylla'
  },
  sector_singularity: {
    id: 'sector_singularity',
    name: 'SECTOR III: EVENT HORIZON',
    nameRu: 'СЕКТОР III: ГОРИЗОНТ СОБЫТИЙ',
    subtitle: 'DARK MATTER GRAVITATIONAL WELL',
    subtitleRu: 'ГРАВИТАЦИОННЫЙ РАЗЛОМ ТЕМНОЙ МАТЕРИИ',
    color: '#bd00ff',
    nebulaColors: ['rgba(123, 0, 255, 0.18)', 'rgba(18, 0, 60, 0.22)', 'rgba(255, 0, 127, 0.12)'],
    spawnTypes: ['phase_phantom', 'meteor_hazard', 'graviton_weaver', 'cyber_stalker'],
    bossId: 'void_gorgon'
  },
  sector_solar_flare: {
    id: 'sector_solar_flare',
    name: 'SECTOR IV: INFERNAL SOLAR FLARE',
    nameRu: 'СЕКТОР IV: СОЛНЕЧНЫЙ ШТОРМ',
    subtitle: 'MOLTEN HYDROGEN PROMINENCE',
    subtitleRu: 'РАСКАЛЕННЫЕ ВОДОРОДНЫЕ ПРОТУБЕРАНЦЫ',
    color: '#ff7700',
    nebulaColors: ['rgba(255, 119, 0, 0.18)', 'rgba(255, 230, 0, 0.14)', 'rgba(255, 40, 0, 0.12)'],
    spawnTypes: ['aegis_sentinel', 'solar_ram', 'heavy_cruiser', 'bomb_drone'],
    bossId: 'chrono_leviathan'
  },
  sector_absolute_zero: {
    id: 'sector_absolute_zero',
    name: 'SECTOR V: ABSOLUTE ZERO',
    nameRu: 'СЕКТОР V: АБСОЛЮТНЫЙ НОЛЬ',
    subtitle: 'CRYOGENIC SUB-ATOMIC EXPANSION',
    subtitleRu: 'КРИОГЕННАЯ ПУСТОТА И СУБАТОМНЫЙ СТАЗИС',
    color: '#70d6ff',
    nebulaColors: ['rgba(112, 214, 255, 0.18)', 'rgba(255, 255, 255, 0.12)', 'rgba(0, 150, 255, 0.10)'],
    spawnTypes: ['cryo_strider', 'sniper_drone', 'meteor_hazard', 'cyber_stalker'],
    bossId: 'nexus_architect'
  },
  sector_solar_forge: {
    id: 'sector_solar_forge',
    name: 'SECTOR VI: SOLAR FORGE',
    nameRu: 'СЕКТОР VI: КУЗНИЦА СВЕРХНОВОЙ',
    subtitle: 'INCANDESCENT STELLAR REACTOR',
    subtitleRu: 'ЗВЕЗДНЫЙ РЕАКТОР И ПЛАЗМЕННЫЕ ВСПЫШКИ',
    color: '#ff3700',
    nebulaColors: ['rgba(255, 55, 0, 0.22)', 'rgba(255, 170, 0, 0.16)', 'rgba(80, 10, 0, 0.20)'],
    spawnTypes: ['solar_ram', 'aegis_sentinel', 'heavy_cruiser', 'bomb_drone', 'meteor_hazard'],
    bossId: 'solar_colossus'
  },
  sector_oblivion_rift: {
    id: 'sector_oblivion_rift',
    name: 'SECTOR VII: OBLIVION RIFT',
    nameRu: 'СЕКТОР VII: РАЗЛОМ ЗАБВЕНИЯ',
    subtitle: 'EVENT COLLAPSE & VOID ENTITIES',
    subtitleRu: 'КОЛЛАПС ПРОСТРАНСТВА И ТЕНЕВЫЕ СУЩНОСТИ',
    color: '#9000ff',
    nebulaColors: ['rgba(144, 0, 255, 0.24)', 'rgba(30, 0, 80, 0.28)', 'rgba(255, 0, 150, 0.15)'],
    spawnTypes: ['phase_phantom', 'graviton_weaver', 'void_leech', 'acid_spitter', 'chitin_brood'],
    bossId: 'oblivion_harbinger'
  },
  sector_omega_core: {
    id: 'sector_omega_core',
    name: 'SECTOR VIII: OMEGA CORE',
    nameRu: 'СЕКТОР VIII: ЯДРО ОМЕГА-СВЕРХРАЗУМА',
    subtitle: 'CYBER SINGULARITY APEX REALITY',
    subtitleRu: 'ВЕРШИНА КИБЕРНЕТИЧЕСКОЙ СИНГУЛЯРНОСТИ',
    bgType: 'emerald_galaxy',
    bgImage: 'assets/emerald_nebula_bg.jpg',
    color: '#00ffcc',
    nebulaColors: ['rgba(0, 255, 204, 0.20)', 'rgba(57, 255, 120, 0.16)', 'rgba(0, 180, 220, 0.16)'],
    spawnTypes: ['cryo_strider', 'emp_nullifier', 'matrix_weaver', 'sniper_drone', 'heavy_cruiser', 'aegis_sentinel'],
    bossId: 'apex_overmind'
  },
  sector_hyper_rift: {
    id: 'sector_hyper_rift',
    name: 'SECTOR IX: HYPER-DIMENSIONAL RIFT',
    nameRu: 'СЕКТОР IX: ГИПЕРПРОСТРАНСТВЕННЫЙ РАЗЛОМ',
    subtitle: 'NON-EUCLIDEAN VOID & CHAOS ENTITIES',
    subtitleRu: 'НЕЕВКЛИДОВА БЕЗДНА И СУЩНОСТИ ХАОСА',
    color: '#ff00aa',
    nebulaColors: ['rgba(255, 0, 170, 0.24)', 'rgba(0, 240, 255, 0.18)', 'rgba(60, 0, 100, 0.25)'],
    spawnTypes: ['phase_phantom', 'matrix_weaver', 'graviton_weaver', 'void_leech', 'meteor_hazard'],
    bossId: 'cosmic_ouroboros'
  },
  sector_god_engine: {
    id: 'sector_god_engine',
    name: 'SECTOR X: THE PRIMORDIAL GOD-ENGINE',
    nameRu: 'СЕКТОР X: ПЕРВОЗДАННЫЙ БОГ-ДВИГАТЕЛЬ',
    subtitle: 'ORIGIN SINGULARITY & DEUS PRIME',
    subtitleRu: 'СИНГУЛЯРНОСТЬ ТВОРЕНИЯ И ДЕУС ПРАЙМ',
    color: '#ffe600',
    nebulaColors: ['rgba(255, 230, 0, 0.26)', 'rgba(255, 80, 0, 0.22)', 'rgba(255, 255, 255, 0.16)'],
    spawnTypes: ['aegis_sentinel', 'heavy_cruiser', 'cryo_strider', 'solar_ram', 'matrix_weaver'],
    bossId: 'chronos_deus'
  }
};

class Enemy {
  constructor(arg1, arg2, arg3, waveMultiplier = 1.0, championModifier = null) {
    let typeConfig, x, y;
    if (typeof arg1 === 'object' && arg1 !== null) {
      typeConfig = arg1;
      x = arg2;
      y = arg3;
    } else {
      x = arg1;
      y = arg2;
      typeConfig = arg3 || ENEMY_TYPES.neon_bit;
    }
    if (!typeConfig) typeConfig = ENEMY_TYPES.neon_bit;

    this.type = typeConfig.type;
    this.name = typeConfig.name;
    this.x = x || 0;
    this.y = y || 0;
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

    // Elite Champion Archetype Modifiers (Overcharged, Juggernaut, Bounty)
    this.isChampion = false;
    this.championModifier = null;
    this.championColor = null;
    if (championModifier && !this.isBoss && !typeConfig.isMeteor) {
      this.isChampion = true;
      this.championModifier = championModifier;
      if (championModifier === 'overcharged') {
        this.speed *= 1.35;
        this.championColor = '#00f3ff';
        this.name = '⚡ Overcharged ' + this.name;
        this.xpVal = Math.round(this.xpVal * 2.5);
        this.score = Math.round(this.score * 2.0);
      } else if (championModifier === 'juggernaut') {
        this.maxHp = Math.round(this.maxHp * 2.8);
        this.hp = this.maxHp;
        this.radius = Math.round(this.radius * 1.25);
        this.damage = Math.round(this.damage * 1.35);
        this.championColor = '#ff4400';
        this.name = '🛡️ Vanguard ' + this.name;
        this.xpVal = Math.round(this.xpVal * 3.2);
        this.score = Math.round(this.score * 2.5);
      } else if (championModifier === 'bounty') {
        this.maxHp = Math.round(this.maxHp * 1.6);
        this.hp = this.maxHp;
        this.championColor = '#ffe600';
        this.name = '👑 Golden ' + this.name;
        this.xpVal = Math.round(this.xpVal * 4.5);
        this.score = Math.round(this.score * 4.0);
        this.isBounty = true;
      }
    }

    // Status effects
    this.frozenTimer = 0;
    this.stunTimer = 0;
    this.flashTimer = 0; // Hit-flash white silhouette
    this.knockbackVx = 0;
    this.knockbackVy = 0;

    // Tactical Shield mechanics (Aegis Sentinel)
    this.hasFrontShield = !!typeConfig.hasFrontShield;
    this.shieldArc = typeConfig.shieldArc || 2.1;
    this.shieldActive = this.hasFrontShield;
    this.shieldFlashTimer = 0;
    this.shieldPulseTimer = 0;

    // Clinging parasite mechanics (Void Leech)
    this.isClinging = false;
    this.clingAngle = 0;
    this.clingDist = 0;
    this.siphonTimer = 0;

    // Drifting asteroid mechanics (Meteor Hazard)
    this.isMeteor = !!typeConfig.isMeteor;
    this.rotAngle = Math.random() * Math.PI * 2;
    this.rotSpeed = (Math.random() - 0.5) * 1.4;
    if (this.isMeteor) {
      const spd = this.speed;
      const ang = Math.random() * Math.PI * 2;
      this.vx = Math.cos(ang) * spd;
      this.vy = Math.sin(ang) * spd;

      // Unique polygonal silhouette for each asteroid
      const vertices = 8 + Math.floor(Math.random() * 4);
      this.polyPoints = [];
      for (let i = 0; i < vertices; i++) {
        const a = (i * Math.PI * 2) / vertices;
        const rVar = this.radius * (0.75 + Math.random() * 0.45);
        this.polyPoints.push({ x: Math.cos(a) * rVar, y: Math.sin(a) * rVar });
      }
    }

    // AI & Special timers
    this.aiTimer = Math.random() * 2;
    this.specialTimer = 0;
    this.attackPhase = 0;
    this.isTelegraphing = false;
    this.telegraphAngle = 0;
    this.isDashing = false;
    this.teleportFade = 1.0;

    // Boss special state
    this.singularityActive = false;
    this.singularityTimer = 0;
    this.crossLaserAngle = 0;
    this.crossLaserActive = false;
    this.muzzleFlashes = [];
    this.bossAnimTimer = 0;
    this.bossChargeTimer = 0;
    this.bossChargeActive = 0;
    this.bossChargeDirX = 0;
    this.bossChargeDirY = 0;

    // Anti-kiting steering role: 0 = direct pursue, 1 = lead intercept, -1/2 = flank pincer
    const roll = Math.random();
    this.steerMode = roll < 0.38 ? 'intercept' : (roll < 0.72 ? 'flank' : 'direct');
    this.flankSign = Math.random() < 0.5 ? 1 : -1;
  }

  getHardpoint(localXRatio, localYRatio) {
    const r = this.radius;
    const cos = Math.cos(this.angle);
    const sin = Math.sin(this.angle);
    const hx = localXRatio * r;
    const hy = localYRatio * r;
    return {
      x: this.x + cos * hx - sin * hy,
      y: this.y + sin * hx + cos * hy,
      localX: hx,
      localY: hy
    };
  }

  triggerMuzzleFlash(localXRatio, localYRatio, color = null, particleCount = 8) {
    if (!this.muzzleFlashes) this.muzzleFlashes = [];
    const hp = this.getHardpoint(localXRatio, localYRatio);
    const flashCol = color || this.color || '#ff007f';
    this.muzzleFlashes.push({
      localX: hp.localX,
      localY: hp.localY,
      time: performance.now(),
      color: flashCol
    });
    if (this.muzzleFlashes.length > 14) this.muzzleFlashes.shift();

    if (window.gameInstance && window.gameInstance.renderer && window.gameInstance.renderer.particles) {
      window.gameInstance.renderer.particles.spawnBurst(hp.x, hp.y, particleCount, flashCol, 180, 0.22);
    }
    return hp;
  }

  takeDamage(amount, isCrit = false) {
    this.hp -= amount;
    this.flashTimer = 0.08;
    if (this.hp <= 0 && this.type === 'chitin_brood' && window.gameInstance) {
      for (let i = 0; i < 4; i++) {
        const ang = (i * Math.PI) / 2 + (Math.random() - 0.5) * 0.5;
        const lx = this.x + Math.cos(ang) * 24;
        const ly = this.y + Math.sin(ang) * 24;
        const leech = new Enemy(ENEMY_TYPES.void_leech, lx, ly, 1.0);
        window.gameInstance.enemies.push(leech);
      }
    }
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

  update(dt, player, bulletsArray, shockwavesArray, enemiesArray = [], arenaSize = 3000) {
    // Flash timer
    if (this.flashTimer > 0) this.flashTimer -= dt;
    if (this.shieldFlashTimer > 0) this.shieldFlashTimer -= dt;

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

    // Angle towards player unless custom behavior applies
    if (!this.isMeteor && !this.isClinging && !this.isRamming) {
      this.angle = Math.atan2(dy, dx);
    }

    this.aiTimer += dt;
    this.specialTimer += dt;
    this.shieldPulseTimer += dt;

    // Singularity timer decay (Void Gorgon)
    if (this.singularityActive) {
      this.singularityTimer -= dt;
      if (this.singularityTimer <= 0) {
        this.singularityActive = false;
      }
    }

    // Cross laser rotation (Void Gorgon)
    if (this.crossLaserActive) {
      this.crossLaserAngle += dt * 0.8;
    }

    // Type-specific behaviors
    if (this.isBoss) {
      this.updateBossAI(dt, player, dist, dx, dy, bulletsArray, shockwavesArray, enemiesArray, arenaSize);
    } else if (this.type === 'void_leech') {
      this.updateLeechAI(dt, player, dist, dx, dy);
    } else if (this.type === 'aegis_sentinel') {
      this.updateAegisAI(dt, player, dist, dx, dy, bulletsArray, shockwavesArray);
    } else if (this.type === 'meteor_hazard') {
      this.updateMeteorAI(dt, arenaSize);
    } else if (this.type === 'cyber_stalker') {
      this.updateStalkerAI(dt, player, dist, dx, dy);
    } else if (this.type === 'heavy_cruiser') {
      this.updateCruiserAI(dt, player, dist, dx, dy, bulletsArray);
    } else if (this.type === 'phase_phantom') {
      this.updatePhantomAI(dt, player, dist, dx, dy);
    } else if (this.type === 'sniper_drone') {
      this.updateSniperAI(dt, player, dist, dx, dy, bulletsArray);
    } else if (this.type === 'emp_nullifier') {
      this.updateEmpAI(dt, player, dist, dx, dy);
    } else if (this.type === 'matrix_weaver') {
      this.updateWeaverAI(dt, player, dist, dx, dy, enemiesArray);
    } else if (this.type === 'nano_repair') {
      this.updateRepairAI(dt, dist, dx, dy, enemiesArray);
    } else if (this.type === 'acid_spitter') {
      this.updateAcidAI(dt, player, dist, dx, dy, bulletsArray);
    } else if (this.type === 'graviton_weaver') {
      this.updateGravitonAI(dt, player, dist, dx, dy);
    } else if (this.type === 'solar_ram') {
      this.updateRamAI(dt, player, dist, dx, dy);
    } else if (this.type === 'cryo_strider') {
      this.updateCryoAI(dt, player, dist, dx, dy, bulletsArray);
    } else {
      // Anti-kiting steering: lead-intercept and pincer flanks prevent endless passive circle-kiting
      let tx = player.x;
      let ty = player.y;
      if (this.steerMode === 'intercept') {
        const leadTime = Math.min(0.75, dist / 460);
        tx += (player.vx || 0) * leadTime;
        ty += (player.vy || 0) * leadTime;
      } else if (this.steerMode === 'flank' && dist > 150 && dist < 560) {
        const perpX = -dy / dist;
        const perpY = dx / dist;
        const flankOffset = Math.min(180, dist * 0.42) * this.flankSign;
        tx += perpX * flankOffset;
        ty += perpY * flankOffset;
      }
      const sdx = tx - this.x;
      const sdy = ty - this.y;
      const sdist = Math.hypot(sdx, sdy) || 1;
      this.vx = (sdx / sdist) * this.speed;
      this.vy = (sdy / sdist) * this.speed;
      this.x += this.vx * dt;
      this.y += this.vy * dt;
    }
  }

  // ⚡ EMP Nullifier: Slows player weapons within 280px aura
  updateEmpAI(dt, player, dist, dx, dy) {
    // Circle player at 220px distance
    const targetDist = 220;
    const tangentX = -dy / dist;
    const tangentY = dx / dist;
    const radialX = (dist > targetDist ? 1 : -1) * (dx / dist);
    const radialY = (dist > targetDist ? 1 : -1) * (dy / dist);

    this.vx = (tangentX * 0.7 + radialX * 0.7) * this.speed;
    this.vy = (tangentY * 0.7 + radialY * 0.7) * this.speed;
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    if (dist <= 280) {
      player.empDampened = true;
      player.empTimer = 0.3;
      if (Math.random() < 0.12 && window.gameInstance && window.gameInstance.renderer) {
        window.gameInstance.renderer.particles.spawnBurst(player.x, player.y, 2, '#00f3ff', 80, 0.2);
      }
    }
  }

  // 🕸️ Matrix Weaver: Couples with partner and damages player on line crossing
  updateWeaverAI(dt, player, dist, dx, dy, enemiesArray) {
    this.vx = (dx / dist) * this.speed;
    this.vy = (dy / dist) * this.speed;
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Find nearest partner
    let nearestPartner = null;
    let minDist = 420;
    enemiesArray.forEach((e) => {
      if (e !== this && e.type === 'matrix_weaver' && e.hp > 0) {
        const d = Math.hypot(e.x - this.x, e.y - this.y);
        if (d < minDist) {
          minDist = d;
          nearestPartner = e;
        }
      }
    });
    this.weaverPartner = nearestPartner;

    // Check laser beam collision with player
    if (this.weaverPartner) {
      const p = player;
      const x1 = this.x, y1 = this.y, x2 = this.weaverPartner.x, y2 = this.weaverPartner.y;
      const l2 = Math.hypot(x2 - x1, y2 - y1) ** 2;
      if (l2 > 0) {
        let t = ((p.x - x1) * (x2 - x1) + (p.y - y1) * (y2 - y1)) / l2;
        t = Math.max(0, Math.min(1, t));
        const projX = x1 + t * (x2 - x1);
        const projY = y1 + t * (y2 - y1);
        const dProj = Math.hypot(p.x - projX, p.y - projY);
        if (dProj <= p.radius + 12) {
          if (window.gameInstance) window.gameInstance.damagePlayer(18 * dt);
        }
      }
    }
  }

  // 🩹 Nano-Repair: Tethers to lowest-HP ally and restores HP
  updateRepairAI(dt, dist, dx, dy, enemiesArray) {
    let lowestAlly = null;
    let lowestRatio = 1.0;
    enemiesArray.forEach((e) => {
      if (e !== this && !e.isBoss && e.hp > 0 && e.hp < e.maxHp) {
        const d = Math.hypot(e.x - this.x, e.y - this.y);
        if (d <= 380) {
          const ratio = e.hp / e.maxHp;
          if (ratio < lowestRatio) {
            lowestRatio = ratio;
            lowestAlly = e;
          }
        }
      }
    });

    this.healTarget = lowestAlly;
    if (this.healTarget) {
      this.healTarget.hp = Math.min(this.healTarget.maxHp, this.healTarget.hp + 38 * dt);
      // Follow ally
      const adx = this.healTarget.x - this.x;
      const ady = this.healTarget.y - this.y;
      const adist = Math.hypot(adx, ady) || 1;
      this.vx = (adx / adist) * this.speed;
      this.vy = (ady / adist) * this.speed;
    } else {
      // Swarm player slowly
      this.vx = (dx / dist) * this.speed * 0.7;
      this.vy = (dy / dist) * this.speed * 0.7;
    }
    this.x += this.vx * dt;
    this.y += this.vy * dt;
  }

  // 🧪 Acid Spitter: Fires acid blobs and creates lingering hazard pools
  updateAcidAI(dt, player, dist, dx, dy, bulletsArray) {
    const idealDist = 340;
    const radial = (dist > idealDist ? 1 : -0.7);
    this.vx = radial * (dx / dist) * this.speed;
    this.vy = radial * (dy / dist) * this.speed;
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    if (!this.acidCooldownTimer) this.acidCooldownTimer = Math.random() * 2;
    this.acidCooldownTimer += dt;
    if (this.acidCooldownTimer >= 3.4) {
      this.acidCooldownTimer = 0;
      const ang = Math.atan2(dy, dx);
      bulletsArray.push({
        x: this.x,
        y: this.y,
        vx: Math.cos(ang) * 230,
        vy: Math.sin(ang) * 230,
        radius: 11,
        color: '#39ff14',
        damage: 26,
        life: 2.8,
        isAcidSpore: true,
        isEnemy: true
      });
      if (window.soundEngine && window.soundEngine.playScyllaSpore) window.soundEngine.playScyllaSpore();
    }
  }

  // 🌀 Graviton Weaver: Spawns miniature black holes pulling player in
  updateGravitonAI(dt, player, dist, dx, dy) {
    const idealDist = 380;
    const radial = (dist > idealDist ? 1 : -0.8);
    this.vx = radial * (dx / dist) * this.speed;
    this.vy = radial * (dy / dist) * this.speed;
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    if (!this.vortexCooldownTimer) this.vortexCooldownTimer = Math.random() * 3;
    this.vortexCooldownTimer += dt;
    if (this.vortexCooldownTimer >= 5.5) {
      this.vortexCooldownTimer = 0;
      if (window.gameInstance) {
        window.gameInstance.hazardZones = window.gameInstance.hazardZones || [];
        window.gameInstance.hazardZones.push({
          type: 'graviton',
          x: player.x,
          y: player.y,
          radius: 190,
          duration: 2.6,
          pullForce: 260
        });
        if (window.soundEngine && window.soundEngine.playGorgonVortex) window.soundEngine.playGorgonVortex();
      }
    }
  }

  // 🔥 Solar Ram: Charges thrusters then launches in straight lethal lunge
  updateRamAI(dt, player, dist, dx, dy) {
    if (!this.ramCooldownTimer) this.ramCooldownTimer = 1.0;
    this.ramCooldownTimer += dt;

    if (this.isRamming) {
      this.ramTimer -= dt;
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      if (Math.random() < 0.35 && window.gameInstance && window.gameInstance.renderer) {
        window.gameInstance.renderer.particles.spawnBurst(this.x, this.y, 3, '#ff7700', 160, 0.25);
      }
      if (this.ramTimer <= 0) {
        this.isRamming = false;
        this.ramCooldownTimer = 0;
      }
    } else {
      if (this.ramCooldownTimer >= 3.6) {
        // Trigger Ram!
        this.isRamming = true;
        this.ramTimer = 1.1;
        this.angle = Math.atan2(dy, dx);
        this.vx = Math.cos(this.angle) * 480;
        this.vy = Math.sin(this.angle) * 480;
        if (window.soundEngine && window.soundEngine.playMissileLaunch) window.soundEngine.playMissileLaunch();
      } else {
        // Slow circle
        this.vx = (dx / dist) * this.speed * 0.6;
        this.vy = (dy / dist) * this.speed * 0.6;
        this.x += this.vx * dt;
        this.y += this.vy * dt;
      }
    }
  }

  // ❄️ Cryo Strider: Triple cryo needle blast that chills player
  updateCryoAI(dt, player, dist, dx, dy, bulletsArray) {
    const idealDist = 320;
    const radial = (dist > idealDist ? 1 : -0.7);
    this.vx = radial * (dx / dist) * this.speed;
    this.vy = radial * (dy / dist) * this.speed;
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    if (!this.freezeCooldownTimer) this.freezeCooldownTimer = Math.random() * 2;
    this.freezeCooldownTimer += dt;
    if (this.freezeCooldownTimer >= 3.8) {
      this.freezeCooldownTimer = 0;
      const baseAng = Math.atan2(dy, dx);
      for (let i = -1; i <= 1; i++) {
        const a = baseAng + i * 0.24;
        bulletsArray.push({
          x: this.x,
          y: this.y,
          vx: Math.cos(a) * 260,
          vy: Math.sin(a) * 260,
          radius: 9,
          color: '#70d6ff',
          damage: 22,
          life: 3.2,
          isFreezeBullet: true,
          isEnemy: true
        });
      }
      if (window.soundEngine && window.soundEngine.playLaserFire) window.soundEngine.playLaserFire();
    }
  }

  // ==========================================
  // VOID LEECH AI: Clinging Parasite Swarm
  // ==========================================
  updateLeechAI(dt, player, dist, dx, dy) {
    if (this.isClinging) {
      // Clinging to ship hull: rotate and move directly with player
      this.x = player.x + Math.cos(this.clingAngle) * this.clingDist;
      this.y = player.y + Math.sin(this.clingAngle) * this.clingDist;
      this.angle = this.clingAngle + Math.PI;

      // Periodic HP siphon
      this.siphonTimer += dt;
      if (this.siphonTimer >= 0.45) {
        this.siphonTimer = 0;
        if (window.gameInstance) {
          window.gameInstance.damagePlayer(2);
          if (window.gameInstance.renderer) {
            window.gameInstance.renderer.particles.spawnBurst(this.x, this.y, 4, '#b700ff', 120, 0.2);
          }
        }
      }
    } else {
      // Rush towards player at high speed
      this.vx = (dx / dist) * this.speed;
      this.vy = (dy / dist) * this.speed;
      this.x += this.vx * dt;
      this.y += this.vy * dt;

      // Attach if in contact with player hull
      if (dist < player.radius + this.radius + 4) {
        this.isClinging = true;
        this.clingAngle = Math.atan2(this.y - player.y, this.x - player.x);
        this.clingDist = player.radius + 4;
        if (window.soundEngine && window.soundEngine.playTeslaArc) {
          window.soundEngine.playTeslaArc();
        }
      }
    }
  }

  // ==========================================
  // AEGIS SENTINEL AI: Tactical Shield Cruiser
  // ==========================================
  updateAegisAI(dt, player, dist, dx, dy, bulletsArray, shockwavesArray) {
    // Keep shield facing directly at the player
    this.angle = Math.atan2(dy, dx);

    // Maintain tactical combat standoff distance (200 - 320px)
    if (dist > 300) {
      this.vx = (dx / dist) * this.speed;
      this.vy = (dy / dist) * this.speed;
    } else if (dist < 190) {
      this.vx = -(dx / dist) * this.speed * 0.85;
      this.vy = -(dy / dist) * this.speed * 0.85;
    } else {
      // Strafe sideways around player
      this.vx = (-dy / dist) * this.speed * 0.75;
      this.vy = (dx / dist) * this.speed * 0.75;
    }
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // EMP Disruption Charge and Blast
    if (this.specialTimer > 4.5) {
      this.specialTimer = 0;

      // Launch expanding EMP pulse ring
      shockwavesArray.push({
        x: this.x,
        y: this.y,
        radius: 12,
        maxRadius: 320,
        speed: 460,
        color: '#00e5ff',
        damage: 15,
        isEnemy: true,
        isEMP: true
      });

      // Twin plasma cannon bursts from wings
      const wingOffsets = [-16, 16];
      wingOffsets.forEach(offset => {
        const perpX = Math.cos(this.angle + Math.PI / 2) * offset;
        const perpY = Math.sin(this.angle + Math.PI / 2) * offset;
        bulletsArray.push({
          x: this.x + perpX,
          y: this.y + perpY,
          vx: Math.cos(this.angle) * 320,
          vy: Math.sin(this.angle) * 320,
          radius: 7,
          color: '#00e5ff',
          damage: 24,
          life: 3.5,
          isEnemy: true
        });
      });

      if (window.soundEngine && window.soundEngine.playExplosion) {
        window.soundEngine.playExplosion(false);
      }
    }
  }

  // ==========================================
  // METEOR HAZARD AI: Drifting Cosmic Asteroid
  // ==========================================
  updateMeteorAI(dt, arenaSize) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.rotAngle += this.rotSpeed * dt;

    const limit = arenaSize || 3000;
    if (this.x < this.radius) {
      this.x = this.radius;
      this.vx = Math.abs(this.vx);
    } else if (this.x > limit - this.radius) {
      this.x = limit - this.radius;
      this.vx = -Math.abs(this.vx);
    }

    if (this.y < this.radius) {
      this.y = this.radius;
      this.vy = Math.abs(this.vy);
    } else if (this.y > limit - this.radius) {
      this.y = limit - this.radius;
      this.vy = -Math.abs(this.vy);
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

  updateBossAI(dt, player, dist, dx, dy, bulletsArray, shockwavesArray, enemiesArray, arenaSize) {
    // Anti-kiting predictive pursuit + periodic lunge charges so circling around a boss is punished
    if (this.bossChargeActive > 0) {
      this.bossChargeActive -= dt;
      const surgeSpd = this.speed * 1.95;
      this.vx = this.bossChargeDirX * surgeSpd;
      this.vy = this.bossChargeDirY * surgeSpd;
      this.x += this.vx * dt;
      this.y += this.vy * dt;
    } else {
      this.bossChargeTimer = (this.bossChargeTimer || 0) + dt;
      if (this.bossChargeTimer >= 5.5 && dist > 230) {
        this.bossChargeTimer = 0;
        this.bossChargeActive = 0.85;
        const leadX = player.x + (player.vx || 0) * 0.4 - this.x;
        const leadY = player.y + (player.vy || 0) * 0.4 - this.y;
        const lDist = Math.hypot(leadX, leadY) || 1;
        this.bossChargeDirX = leadX / lDist;
        this.bossChargeDirY = leadY / lDist;
        this.flashTimer = 0.14;
      } else {
        const ldx = (player.x + (player.vx || 0) * 0.35) - this.x;
        const ldy = (player.y + (player.vy || 0) * 0.35) - this.y;
        const lDist = Math.hypot(ldx, ldy) || 1;
        const targetSpeed = this.speed * (this.hp < this.maxHp * 0.4 ? 1.3 : 1.0);
        this.vx = (ldx / lDist) * targetSpeed;
        this.vy = (ldy / lDist) * targetSpeed;
        this.x += this.vx * dt;
        this.y += this.vy * dt;
      }
    }

    // Cycle through multi-phase bullet hell attacks
    const cycleTime = this.hp < this.maxHp * 0.4 ? 1.5 : 2.1;
    if (this.specialTimer > cycleTime) {
      this.specialTimer = 0;
      this.attackPhase = (this.attackPhase + 1) % 4;

      if (this.bossId === 'giga_behemoth') {
        this.executeGigaBehemothPattern(player, bulletsArray, shockwavesArray);
      } else if (this.bossId === 'chrono_leviathan') {
        this.executeChronoLeviathanPattern(player, bulletsArray, shockwavesArray);
      } else if (this.bossId === 'nexus_architect') {
        this.executeNexusArchitectPattern(player, bulletsArray, shockwavesArray);
      } else if (this.bossId === 'hive_queen_scylla') {
        this.executeScyllaPattern(player, bulletsArray, shockwavesArray, enemiesArray);
      } else if (this.bossId === 'void_gorgon') {
        this.executeGorgonPattern(player, bulletsArray, shockwavesArray);
      } else if (this.bossId === 'solar_colossus') {
        this.executeSolarColossusPattern(player, bulletsArray, shockwavesArray);
      } else if (this.bossId === 'oblivion_harbinger') {
        this.executeOblivionHarbingerPattern(player, bulletsArray, shockwavesArray);
      } else if (this.bossId === 'apex_overmind') {
        this.executeApexOvermindPattern(player, bulletsArray, shockwavesArray);
      } else if (this.bossId === 'cosmic_ouroboros') {
        this.executeOuroborosPattern(player, bulletsArray, shockwavesArray);
      } else if (this.bossId === 'chronos_deus') {
        this.executeChronosDeusPattern(player, bulletsArray, shockwavesArray);
      }
    }
  }

  executeGigaBehemothPattern(player, bulletsArray, shockwavesArray) {
    if (this.attackPhase === 0) {
      // 16-way broadside barrage from 4 hull turrets
      const turrets = [
        [0.35, -0.55],
        [0.35, 0.55],
        [-0.25, -0.6],
        [-0.25, 0.6]
      ];
      turrets.forEach(([tx, ty], tIdx) => {
        const hp = this.triggerMuzzleFlash(tx, ty, '#ff007f', 6);
        for (let i = 0; i < 4; i++) {
          const ang = (tIdx * Math.PI * 0.5) + (i * 0.22 - 0.33) + (this.aiTimer * 0.5);
          bulletsArray.push({
            x: hp.x,
            y: hp.y,
            vx: Math.cos(ang) * 260,
            vy: Math.sin(ang) * 260,
            radius: 8,
            color: '#ff007f',
            damage: 26,
            life: 5.0,
            isEnemy: true
          });
        }
      });
      if (window.soundEngine) window.soundEngine.playLaser(true);
    } else if (this.attackPhase === 1) {
      // Heavy shotgun burst from Prow Railgun and Twin Triple Turrets
      const hpCenter = this.triggerMuzzleFlash(0.92, 0, '#ffe600', 10);
      const hpTop = this.triggerMuzzleFlash(0.05, -0.52, '#ffaa00', 6);
      const hpBot = this.triggerMuzzleFlash(0.05, 0.52, '#ffaa00', 6);

      const origins = [hpTop, hpCenter, hpCenter, hpCenter, hpBot];
      origins.forEach((orig, idx) => {
        const spread = (idx - 2) * 0.14;
        const ang = this.angle + spread;
        bulletsArray.push({
          x: orig.x,
          y: orig.y,
          vx: Math.cos(ang) * 380,
          vy: Math.sin(ang) * 380,
          radius: 9,
          color: idx === 1 || idx === 2 || idx === 3 ? '#ffe600' : '#ffaa00',
          damage: 32,
          life: 4.0,
          isEnemy: true
        });
      });
      if (window.soundEngine) window.soundEngine.playMissileLaunch();
    } else if (this.attackPhase === 2) {
      // Shockwave stomp from reactor core
      const hp = this.triggerMuzzleFlash(-0.05, 0, '#ff007f', 14);
      shockwavesArray.push({
        x: hp.x,
        y: hp.y,
        radius: 10,
        maxRadius: 360,
        speed: 450,
        color: '#ff007f',
        damage: 35,
        isEnemy: true
      });
      if (window.soundEngine) window.soundEngine.playExplosion(true);
    } else {
      // Alternating rapid-fire spiral from upper and lower turrets
      const isUpper = Math.floor(this.aiTimer * 8) % 2 === 0;
      const hp = this.triggerMuzzleFlash(0.1, isUpper ? -0.52 : 0.52, '#00f3ff', 5);
      const count = 12;
      for (let i = 0; i < count; i++) {
        const ang = (i * (Math.PI * 2 / count)) + (this.aiTimer * 1.5);
        bulletsArray.push({
          x: hp.x,
          y: hp.y,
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
      // Rotating double spiral erupting directly from the roaring Dragon Maw
      const hpMouth = this.triggerMuzzleFlash(0.92, 0, '#00f3ff', 12);
      const count = 24;
      for (let i = 0; i < count; i++) {
        const ang = (i * (Math.PI * 2 / count)) + this.aiTimer * 2.0;
        bulletsArray.push({
          x: hpMouth.x,
          y: hpMouth.y,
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
      // Homing void orbs from Chronal Horn Emitters
      const hpHornL = this.triggerMuzzleFlash(0.55, -0.45, '#bd00ff', 8);
      const hpHornR = this.triggerMuzzleFlash(0.55, 0.45, '#bd00ff', 8);
      const hornOrigins = [hpHornL, hpHornL, hpHornR, hpHornR];

      hornOrigins.forEach((orig, i) => {
        const ang = this.angle + (i - 1.5) * 0.4;
        bulletsArray.push({
          x: orig.x,
          y: orig.y,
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
      });
      if (window.soundEngine) window.soundEngine.playMissileLaunch();
    } else {
      // Chrono Stun Wave from roaring maw
      const hpMouth = this.triggerMuzzleFlash(0.92, 0, '#00f3ff', 16);
      shockwavesArray.push({
        x: hpMouth.x,
        y: hpMouth.y,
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
    // 4 orbital rotating focus prisms on the outer gear ring
    const count = 32;
    const ringAngle = performance.now() * 0.001 * 0.8;
    for (let nodeIdx = 0; nodeIdx < 4; nodeIdx++) {
      const nodeAng = ringAngle + (nodeIdx * Math.PI * 0.5);
      const localX = Math.cos(nodeAng) * 1.05;
      const localY = Math.sin(nodeAng) * 1.05;
      const hp = this.triggerMuzzleFlash(localX, localY, nodeIdx % 2 === 0 ? '#ffe600' : '#ff007f', 4);

      for (let i = 0; i < 8; i++) {
        const ang = (i * (Math.PI * 2 / 8)) + Math.sin(this.aiTimer * 3.0) * 0.5;
        bulletsArray.push({
          x: hp.x,
          y: hp.y,
          vx: Math.cos(ang) * 270,
          vy: Math.sin(ang) * 270,
          radius: 8,
          color: (nodeIdx + i) % 2 === 0 ? '#ffe600' : '#ff007f',
          damage: 35,
          life: 6.0,
          isEnemy: true
        });
      }
    }

    if (this.attackPhase === 3) {
      // Quad shockwaves from central crystalline diamond core
      const hpCore = this.triggerMuzzleFlash(0, 0, '#ffe600', 16);
      shockwavesArray.push({
        x: hpCore.x,
        y: hpCore.y,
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

  // ==========================================
  // HIVE QUEEN SCYLLA: Biomechanical Swarm Pattern
  // ==========================================
  executeScyllaPattern(player, bulletsArray, shockwavesArray, enemiesArray) {
    if (this.attackPhase === 0) {
      // Phase 0: Brood hatching - capped so Scylla doesn't flood the arena with endless leeches
      const hpSac = this.triggerMuzzleFlash(-0.65, 0, '#39ff14', 16);
      if (enemiesArray && Array.isArray(enemiesArray)) {
        let activeLeeches = 0;
        for (let i = 0; i < enemiesArray.length; i++) {
          if (enemiesArray[i].type === 'void_leech') activeLeeches++;
        }
        const spawnCount = Math.max(0, Math.min(3, 8 - activeLeeches));
        for (let i = 0; i < spawnCount; i++) {
          const spawnAng = (i * (Math.PI * 2 / Math.max(1, spawnCount))) + Math.random() * 0.5;
          const lx = hpSac.x + Math.cos(spawnAng) * 25;
          const ly = hpSac.y + Math.sin(spawnAng) * 25;
          enemiesArray.push(new Enemy(ENEMY_TYPES.void_leech, lx, ly, 1.1));
        }
      }
      if (window.soundEngine && window.soundEngine.playTeslaArc) window.soundEngine.playTeslaArc();
    } else if (this.attackPhase === 1) {
      // Phase 1: Acid spore barrage from Mandibles and Side Bio-Cannons
      const hpMouth = this.triggerMuzzleFlash(0.85, 0, '#39ff14', 8);
      const hpLeft = this.triggerMuzzleFlash(0.3, -0.65, '#39ff14', 6);
      const hpRight = this.triggerMuzzleFlash(0.3, 0.65, '#39ff14', 6);
      const origins = [hpLeft, hpMouth, hpMouth, hpMouth, hpRight];

      origins.forEach((orig, idx) => {
        const spread = (idx - 2) * 0.22;
        const ang = this.angle + spread;
        bulletsArray.push({
          x: orig.x,
          y: orig.y,
          vx: Math.cos(ang) * 310,
          vy: Math.sin(ang) * 310,
          radius: 10,
          color: '#39ff14',
          damage: 34,
          life: 4.0,
          isEnemy: true,
          isAcidSpore: true
        });
      });
      if (window.soundEngine && window.soundEngine.playMissileLaunch) window.soundEngine.playMissileLaunch();
    } else if (this.attackPhase === 2) {
      // Phase 2: Bio-tentacle sweep whip from undulating perimeter stingers
      const count = 20;
      for (let i = 0; i < count; i++) {
        const tAng = (i / count) * Math.PI * 2;
        const hp = this.getHardpoint(Math.cos(tAng) * 0.9, Math.sin(tAng) * 0.9);
        const ang = tAng + (this.aiTimer * 1.8);
        bulletsArray.push({
          x: hp.x,
          y: hp.y,
          vx: Math.cos(ang) * 240,
          vy: Math.sin(ang) * 240,
          radius: 7,
          color: '#e000ff',
          damage: 28,
          life: 4.8,
          isEnemy: true
        });
      }
      this.triggerMuzzleFlash(0.4, 0, '#e000ff', 10);
      if (window.soundEngine && window.soundEngine.playLaser) window.soundEngine.playLaser(true);
    } else {
      // Phase 3: Toxic Matriarch Screech from head
      const hpHead = this.triggerMuzzleFlash(0.7, 0, '#e000ff', 18);
      shockwavesArray.push({
        x: hpHead.x,
        y: hpHead.y,
        radius: 14,
        maxRadius: 440,
        speed: 500,
        color: '#e000ff',
        damage: 42,
        isEnemy: true
      });
      if (window.soundEngine && window.soundEngine.playExplosion) window.soundEngine.playExplosion(true);
    }
  }

  // ==========================================
  // VOID GORGON: Cosmic Singularity Hydra Pattern
  // ==========================================
  executeGorgonPattern(player, bulletsArray, shockwavesArray) {
    const hydraHeads = [
      [0.65, -0.55],
      [0.65, 0.55],
      [-0.55, -0.6],
      [-0.55, 0.6]
    ];

    if (this.attackPhase === 0) {
      // Phase 0: Cross Laser Beams from the 4 Hydra Heads
      this.crossLaserActive = true;
      hydraHeads.forEach(([hx, hy], idx) => {
        const hp = this.triggerMuzzleFlash(hx, hy, '#ff003c', 6);
        for (let i = 0; i < 6; i++) {
          const ang = this.crossLaserAngle + (idx * Math.PI * 0.5) + (i * 0.15 - 0.37);
          bulletsArray.push({
            x: hp.x,
            y: hp.y,
            vx: Math.cos(ang) * 290,
            vy: Math.sin(ang) * 290,
            radius: 8,
            color: '#ff003c',
            damage: 38,
            life: 5.0,
            isEnemy: true
          });
        }
      });
      if (window.soundEngine && window.soundEngine.playLaser) window.soundEngine.playLaser(true);
    } else if (this.attackPhase === 1) {
      // Phase 1: Event Horizon Singularity (Pull from central Black Hole)
      this.singularityActive = true;
      this.singularityTimer = 5.0;
      const hpCore = this.triggerMuzzleFlash(0, 0, '#7900ff', 18);

      shockwavesArray.push({
        x: hpCore.x,
        y: hpCore.y,
        radius: 10,
        maxRadius: 400,
        speed: 350,
        color: '#7900ff',
        damage: 30,
        isEnemy: true
      });

      if (window.gameInstance && window.gameInstance.renderer) {
        window.gameInstance.renderer.camera.addTrauma(0.2);
      }
      if (window.soundEngine && window.soundEngine.playOverdrive) window.soundEngine.playOverdrive();
    } else if (this.attackPhase === 2) {
      // Phase 2: Antimatter Hydra Seeking Skulls from the 4 Heads
      hydraHeads.forEach(([hx, hy], idx) => {
        const hp = this.triggerMuzzleFlash(hx, hy, '#ff003c', 7);
        const ang = this.angle + (idx - 1.5) * 0.45;
        bulletsArray.push({
          x: hp.x,
          y: hp.y,
          vx: Math.cos(ang) * 190,
          vy: Math.sin(ang) * 190,
          radius: 12,
          color: '#ff003c',
          damage: 46,
          life: 6.5,
          isHoming: true,
          homingSpeed: 210,
          isEnemy: true
        });
      });
      if (window.soundEngine && window.soundEngine.playMissileLaunch) window.soundEngine.playMissileLaunch();
    } else {
      // Phase 3: Singularity Collapse Double Shockwaves
      const hpCore = this.triggerMuzzleFlash(0, 0, '#ff003c', 20);
      shockwavesArray.push({
        x: hpCore.x,
        y: hpCore.y,
        radius: 15,
        maxRadius: 520,
        speed: 580,
        color: '#ff003c',
        damage: 55,
        isEnemy: true
      });
      if (window.soundEngine && window.soundEngine.playExplosion) window.soundEngine.playExplosion(true);
    }
  }

  // ==========================================
  // SOLAR COLOSSUS IGNIS: Supernova Star-Eater Pattern
  // ==========================================
  executeSolarColossusPattern(player, bulletsArray, shockwavesArray) {
    if (this.attackPhase === 0) {
      // Phase 0: Solar Prominence Sweep from Shoulder Magma Cannons
      const hpL = this.triggerMuzzleFlash(0.25, -0.65, '#ff4400', 8);
      const hpR = this.triggerMuzzleFlash(0.25, 0.65, '#ff4400', 8);
      const count = 16;
      for (let i = 0; i < count; i++) {
        const ang = (i * (Math.PI * 2 / count)) + (this.aiTimer * 2.2);
        bulletsArray.push({
          x: i % 2 === 0 ? hpL.x : hpR.x,
          y: i % 2 === 0 ? hpL.y : hpR.y,
          vx: Math.cos(ang) * 310,
          vy: Math.sin(ang) * 310,
          radius: 9,
          color: '#ff4400',
          damage: 48,
          life: 5.5,
          isEnemy: true
        });
      }
      if (window.soundEngine && window.soundEngine.playLaser) window.soundEngine.playLaser(true);
    } else if (this.attackPhase === 1) {
      // Phase 1: Coronal Mass Ejection from Boiling Sun Core
      const hpCore = this.triggerMuzzleFlash(0, 0, '#ffaa00', 14);
      for (let i = 0; i < 8; i++) {
        const ang = this.angle + (i - 3.5) * 0.35;
        bulletsArray.push({
          x: hpCore.x,
          y: hpCore.y,
          vx: Math.cos(ang) * 220,
          vy: Math.sin(ang) * 220,
          radius: 13,
          color: '#ffaa00',
          damage: 55,
          life: 7.0,
          isHoming: true,
          homingSpeed: 230,
          isEnemy: true
        });
      }
      if (window.soundEngine && window.soundEngine.playMissileLaunch) window.soundEngine.playMissileLaunch();
    } else if (this.attackPhase === 2) {
      // Phase 2: Ring of Solar Destruction from Prow Heat Ram
      const hpRam = this.triggerMuzzleFlash(0.9, 0, '#ff2200', 12);
      const count = 28;
      for (let i = 0; i < count; i++) {
        const ang = (i * (Math.PI * 2 / count));
        bulletsArray.push({
          x: hpRam.x,
          y: hpRam.y,
          vx: Math.cos(ang) * 360,
          vy: Math.sin(ang) * 360,
          radius: 10,
          color: '#ff2200',
          damage: 50,
          life: 5.0,
          isEnemy: true
        });
      }
    } else {
      // Phase 3: Thermonuclear Supernova Shockwave
      const hpCore = this.triggerMuzzleFlash(0, 0, '#ff4400', 24);
      shockwavesArray.push({
        x: hpCore.x,
        y: hpCore.y,
        radius: 18,
        maxRadius: 620,
        speed: 640,
        color: '#ff4400',
        damage: 68,
        isEnemy: true
      });
      if (window.soundEngine && window.soundEngine.playExplosion) window.soundEngine.playExplosion(true);
    }
  }

  // ==========================================
  // OBLIVION HARBINGER: Void Extinction Entity Pattern
  // ==========================================
  executeOblivionHarbingerPattern(player, bulletsArray, shockwavesArray) {
    if (this.attackPhase === 0) {
      // Phase 0: Singularity clusters from wingtip launch tubes
      this.singularityActive = true;
      this.singularityTimer = 5.0;
      const hpWingL = this.triggerMuzzleFlash(-0.2, -0.85, '#9900ff', 8);
      const hpWingR = this.triggerMuzzleFlash(-0.2, 0.85, '#9900ff', 8);
      const count = 24;
      for (let i = 0; i < count; i++) {
        const orig = i % 2 === 0 ? hpWingL : hpWingR;
        const ang = (i * (Math.PI * 2 / count)) + (this.aiTimer * 1.6);
        bulletsArray.push({
          x: orig.x,
          y: orig.y,
          vx: Math.cos(ang) * 270,
          vy: Math.sin(ang) * 270,
          radius: 10,
          color: '#9900ff',
          damage: 54,
          life: 6.0,
          isEnemy: true
        });
      }
      if (window.soundEngine && window.soundEngine.playOverdrive) window.soundEngine.playOverdrive();
    } else if (this.attackPhase === 1) {
      // Phase 1: Antimatter Spinal Lance from the sharp forward prow
      const hpProw = this.triggerMuzzleFlash(0.95, 0, '#ff00aa', 14);
      const count = 40;
      for (let i = 0; i < count; i++) {
        const ang = (i * (Math.PI * 2 / count)) + Math.sin(this.aiTimer * 3.5) * 0.6;
        bulletsArray.push({
          x: hpProw.x,
          y: hpProw.y,
          vx: Math.cos(ang) * 320,
          vy: Math.sin(ang) * 320,
          radius: 8,
          color: i % 2 === 0 ? '#bd00ff' : '#ff00aa',
          damage: 52,
          life: 5.5,
          isEnemy: true
        });
      }
      if (window.soundEngine && window.soundEngine.playLaser) window.soundEngine.playLaser(true);
    } else if (this.attackPhase === 2) {
      // Phase 2: Seeking void skulls from wing missile pods
      const hpL = this.triggerMuzzleFlash(-0.2, -0.85, '#7b00ff', 8);
      const hpR = this.triggerMuzzleFlash(-0.2, 0.85, '#7b00ff', 8);
      for (let i = 0; i < 10; i++) {
        const orig = i < 5 ? hpL : hpR;
        const ang = this.angle + (i - 4.5) * 0.3;
        bulletsArray.push({
          x: orig.x,
          y: orig.y,
          vx: Math.cos(ang) * 210,
          vy: Math.sin(ang) * 210,
          radius: 12,
          color: '#7b00ff',
          damage: 60,
          life: 7.0,
          isHoming: true,
          homingSpeed: 240,
          isEnemy: true
        });
      }
      if (window.soundEngine && window.soundEngine.playMissileLaunch) window.soundEngine.playMissileLaunch();
    } else {
      // Phase 3: Dimensional Collapse Wave (dual cascading shockwaves)
      shockwavesArray.push({
        x: this.x,
        y: this.y,
        radius: 20,
        maxRadius: 700,
        speed: 680,
        color: '#9900ff',
        damage: 75,
        isEnemy: true
      });
      if (window.soundEngine && window.soundEngine.playExplosion) window.soundEngine.playExplosion(true);
    }
  }

  // ==========================================
  // APEX CYBER-OVERMIND: Supreme Apex Singularity Pattern
  // ==========================================
  executeApexOvermindPattern(player, bulletsArray, shockwavesArray) {
    const pylons = [
      [0.65, -0.55],
      [0.65, 0.55],
      [-0.45, -0.65],
      [-0.45, 0.65]
    ];

    if (this.attackPhase === 0) {
      // Phase 0: Hyper-Grid Matrix Lasers from the 4 Corner Array Pylons
      pylons.forEach(([px, py], pIdx) => {
        const hp = this.triggerMuzzleFlash(px, py, pIdx % 2 === 0 ? '#00ffcc' : '#ffe600', 6);
        for (let i = 0; i < 12; i++) {
          const ang = (i * (Math.PI * 2 / 12)) + (this.aiTimer * 2.8) + (pIdx * 0.2);
          bulletsArray.push({
            x: hp.x,
            y: hp.y,
            vx: Math.cos(ang) * 340,
            vy: Math.sin(ang) * 340,
            radius: 9,
            color: (pIdx + i) % 2 === 0 ? '#00ffcc' : '#ffe600',
            damage: 62,
            life: 6.0,
            isEnemy: true
          });
        }
      });
      if (window.soundEngine && window.soundEngine.playLaser) window.soundEngine.playLaser(true);
    } else if (this.attackPhase === 1) {
      // Phase 1: Overclocked Micro-Missile Swarm from Wing Launch Pods
      pylons.forEach(([px, py], pIdx) => {
        const hp = this.triggerMuzzleFlash(px, py, '#00f3ff', 8);
        for (let m = 0; m < 4; m++) {
          const ang = this.angle + (pIdx - 1.5) * 0.6 + (m * 0.15 - 0.22);
          bulletsArray.push({
            x: hp.x,
            y: hp.y,
            vx: Math.cos(ang) * 240,
            vy: Math.sin(ang) * 240,
            radius: 11,
            color: '#00f3ff',
            damage: 68,
            life: 7.5,
            isHoming: true,
            homingSpeed: 260,
            isEnemy: true
          });
        }
      });
      if (window.soundEngine && window.soundEngine.playMissileLaunch) window.soundEngine.playMissileLaunch();
    } else if (this.attackPhase === 2) {
      // Phase 2: Dual Rotating Hyper-Spiral from the Central Cybernetic Eye
      const hpEye = this.triggerMuzzleFlash(0, 0, '#00ffcc', 14);
      const count = 64;
      for (let i = 0; i < count; i++) {
        const ang = (i * (Math.PI * 2 / count)) + (this.aiTimer * 3.5);
        bulletsArray.push({
          x: hpEye.x,
          y: hpEye.y,
          vx: Math.cos(ang) * 300,
          vy: Math.sin(ang) * 300,
          radius: 8,
          color: '#00ffcc',
          damage: 58,
          life: 6.0,
          isEnemy: true
        });
      }
    } else {
      // Phase 3: Reality Purge Blast directly out of the Dilated Center Eye
      const hpEye = this.triggerMuzzleFlash(0, 0, '#00ffcc', 26);
      shockwavesArray.push({
        x: hpEye.x,
        y: hpEye.y,
        radius: 25,
        maxRadius: 800,
        speed: 750,
        color: '#00ffcc',
        damage: 85,
        isEnemy: true
      });
      if (window.soundEngine && window.soundEngine.playOverdrive) window.soundEngine.playOverdrive();
      if (window.soundEngine && window.soundEngine.playExplosion) window.soundEngine.playExplosion(true);
    }
  }

  // ==========================================
  // COSMIC CHIMERA OUROBOROS: Dimensional Chaos Dragon Pattern
  // ==========================================
  executeOuroborosPattern(player, bulletsArray, shockwavesArray) {
    if (this.attackPhase === 0) {
      // Phase 0: Twin Dimensional Rift Lasers (dual stream 36-bullets)
      const count = 36;
      for (let i = 0; i < count; i++) {
        const ang = (i * (Math.PI * 2 / count)) + Math.sin(this.aiTimer * 4.0) * 0.8;
        bulletsArray.push({
          x: this.x,
          y: this.y,
          vx: Math.cos(ang) * 360,
          vy: Math.sin(ang) * 360,
          radius: 9,
          color: i % 2 === 0 ? '#ff00aa' : '#00f3ff',
          damage: 68,
          life: 6.0,
          isEnemy: true
        });
      }
      if (window.soundEngine && window.soundEngine.playLaser) window.soundEngine.playLaser(true);
    } else if (this.attackPhase === 1) {
      // Phase 1: Astral Wormhole Spore Ring (16 explosive homing spores)
      for (let i = 0; i < 16; i++) {
        const ang = (i * (Math.PI * 2 / 16)) + (this.aiTimer * 2.0);
        bulletsArray.push({
          x: this.x,
          y: this.y,
          vx: Math.cos(ang) * 230,
          vy: Math.sin(ang) * 230,
          radius: 13,
          color: '#ff0077',
          damage: 74,
          life: 8.0,
          isHoming: true,
          homingSpeed: 270,
          isEnemy: true
        });
      }
      if (window.soundEngine && window.soundEngine.playMissileLaunch) window.soundEngine.playMissileLaunch();
    } else if (this.attackPhase === 2) {
      // Phase 2: Dimensional Spiral Warp (60 fractal plasma shards)
      const count = 60;
      for (let i = 0; i < count; i++) {
        const ang = (i * (Math.PI * 2 / count)) + (this.aiTimer * 3.8);
        bulletsArray.push({
          x: this.x,
          y: this.y,
          vx: Math.cos(ang) * 320,
          vy: Math.sin(ang) * 320,
          radius: 8,
          color: '#e000ff',
          damage: 64,
          life: 6.5,
          isEnemy: true
        });
      }
    } else {
      // Phase 3: Spatial Collapse Nova Shockwave
      shockwavesArray.push({
        x: this.x,
        y: this.y,
        radius: 30,
        maxRadius: 850,
        speed: 780,
        color: '#ff00aa',
        damage: 90,
        isEnemy: true
      });
      if (window.soundEngine && window.soundEngine.playExplosion) window.soundEngine.playExplosion(true);
    }
  }

  // ==========================================
  // CHRONOS DEUS PRIME: The Primordial God-Engine Pattern
  // ==========================================
  executeChronosDeusPattern(player, bulletsArray, shockwavesArray) {
    if (this.attackPhase === 0) {
      // Phase 0: Omni-Directional God-Rays (72 holy tachyon beams)
      const count = 72;
      for (let i = 0; i < count; i++) {
        const ang = (i * (Math.PI * 2 / count)) + (this.aiTimer * 2.2);
        bulletsArray.push({
          x: this.x,
          y: this.y,
          vx: Math.cos(ang) * 380,
          vy: Math.sin(ang) * 380,
          radius: 10,
          color: i % 3 === 0 ? '#ffffff' : (i % 3 === 1 ? '#ffe600' : '#ff7700'),
          damage: 80,
          life: 6.5,
          isEnemy: true
        });
      }
      if (window.soundEngine && window.soundEngine.playLaser) window.soundEngine.playLaser(true);
    } else if (this.attackPhase === 1) {
      // Phase 1: Supernova Singularity Bombs (20 divine homing orbs)
      for (let i = 0; i < 20; i++) {
        const ang = (i * (Math.PI * 2 / 20)) + Math.random() * 0.15;
        bulletsArray.push({
          x: this.x,
          y: this.y,
          vx: Math.cos(ang) * 260,
          vy: Math.sin(ang) * 260,
          radius: 14,
          color: '#fffb00',
          damage: 88,
          life: 9.0,
          isHoming: true,
          homingSpeed: 290,
          isEnemy: true
        });
      }
      if (window.soundEngine && window.soundEngine.playMissileLaunch) window.soundEngine.playMissileLaunch();
    } else if (this.attackPhase === 2) {
      // Phase 2: Chrono-Stasis Triple Helix Spiral (90 bullets)
      const count = 90;
      for (let i = 0; i < count; i++) {
        const ang = (i * (Math.PI * 2 / count)) + (this.aiTimer * 4.2);
        bulletsArray.push({
          x: this.x,
          y: this.y,
          vx: Math.cos(ang) * 340,
          vy: Math.sin(ang) * 340,
          radius: 9,
          color: '#ffe600',
          damage: 72,
          life: 7.0,
          isEnemy: true
        });
      }
    } else {
      // Phase 3: Primordial Supernova Detonation (Triple expanding concentric shockwaves)
      [0, 150, 300].forEach((delay, idx) => {
        setTimeout(() => {
          shockwavesArray.push({
            x: this.x,
            y: this.y,
            radius: 35 + idx * 20,
            maxRadius: 950,
            speed: 820,
            color: idx === 0 ? '#ffffff' : (idx === 1 ? '#ffe600' : '#ff3700'),
            damage: 98,
            isEnemy: true
          });
        }, delay);
      });
      if (window.soundEngine && window.soundEngine.playOverdrive) window.soundEngine.playOverdrive();
      if (window.soundEngine && window.soundEngine.playExplosion) window.soundEngine.playExplosion(true);
    }
  }
}

// Wave Spawner Class
class WaveManager {
  constructor() {
    this.gameTime = 0;
    this.currentWave = 1;
    this.spawnTimer = 0;
    this.meteorShowerTimer = 0;
    this.bossSpawned = false;
    this.currentBoss = null;
    this.boss1Spawned = false;
    this.boss2Spawned = false;
    this.boss3Spawned = false;
    this.bossScyllaSpawned = false;
    this.bossGorgonSpawned = false;
    this.bossColossusSpawned = false;
    this.bossHarbingerSpawned = false;
    this.bossOvermindSpawned = false;
    this.bossOuroborosSpawned = false;
    this.bossChronosDeusSpawned = false;
    this.endlessBossTimer = 0;
  }

  reset() {
    this.gameTime = 0;
    this.currentWave = 1;
    this.spawnTimer = 0;
    this.formationTimer = 0;
    this.meteorShowerTimer = 0;
    this.bossSpawned = false;
    this.currentBoss = null;
    this.boss1Spawned = false;
    this.boss2Spawned = false;
    this.boss3Spawned = false;
    this.bossScyllaSpawned = false;
    this.bossGorgonSpawned = false;
    this.bossColossusSpawned = false;
    this.bossHarbingerSpawned = false;
    this.bossOvermindSpawned = false;
    this.bossOuroborosSpawned = false;
    this.bossChronosDeusSpawned = false;
    this.endlessBossTimer = 0;
  }

  update(dt, enemiesArray, player, arenaSize) {
    this.gameTime += dt;
    this.spawnTimer += dt;
    this.formationTimer = (this.formationTimer || 0) + dt;
    this.meteorShowerTimer += dt;

    // Balanced wave intensity multiplier: smooth linear/sub-linear scaling prevents exponential HP sponges
    const pLevel = (player && player.level) ? player.level : 1;
    const levelFactor = 1.0 + Math.max(0, pLevel - 1) * 0.06;
    const timeFactor = 1.0 + (this.gameTime / 60) * 0.25;
    const waveMultiplier = Math.min(8.5, levelFactor * 0.55 + timeFactor * 0.45 + Math.max(0, this.gameTime - 360) / 240);
    this.currentWave = 1 + Math.floor(this.gameTime / 45);

    // Dynamic spawn interval (gets faster as time progresses)
    const spawnInterval = Math.max(0.22, 1.35 - (this.gameTime / 180) * 0.85);

    if (this.spawnTimer >= spawnInterval) {
      this.spawnTimer = 0;
      this.spawnEnemyGroup(enemiesArray, player, arenaSize, waveMultiplier);
    }

    // Tactical Swarm Formations (Spearhead Wedge, Pincer Flank, Perimeter Trap, Heavy Escort)
    if (this.formationTimer >= 11.5 && this.gameTime >= 15) {
      this.formationTimer = 0;
      this.spawnTacticalFormation(enemiesArray, player, arenaSize, waveMultiplier);
    }

    // Distant enemy recycler: repositions stranded stragglers (>2100px away) to active perimeter
    if (enemiesArray && enemiesArray.length > 0 && Math.random() < 0.15) {
      const maxDistSq = 2100 * 2100;
      const px = player.x;
      const py = player.y;
      for (let i = 0; i < enemiesArray.length; i++) {
        const e = enemiesArray[i];
        if (e.isBoss || e.isMeteor) continue;
        const dx = e.x - px;
        const dy = e.y - py;
        if (dx * dx + dy * dy > maxDistSq) {
          const wrapAng = Math.random() * Math.PI * 2;
          const wrapDist = 700 + Math.random() * 150;
          e.x = Math.max(100, Math.min(arenaSize - 100, px + Math.cos(wrapAng) * wrapDist));
          e.y = Math.max(100, Math.min(arenaSize - 100, py + Math.sin(wrapAng) * wrapDist));
        }
      }
    }

    // Periodic dynamic meteor showers every 40 seconds so meteor objectives don't stall sectors
    if (this.meteorShowerTimer >= 40) {
      this.meteorShowerTimer = 0;
      this.triggerMeteorShower(enemiesArray, player, arenaSize, 6);
    }

    // Boss Timers (Handcrafted escalating boss battles matched to active sector)
    // Primary Sector Boss: 120s (2 min) matched directly to current sector directives!
    if (this.gameTime >= 120 && !this.boss1Spawned) {
      this.boss1Spawned = true;
      const secCfg = (typeof SECTORS_CONFIG !== 'undefined' && SECTORS_CONFIG[this.activeSector])
        ? SECTORS_CONFIG[this.activeSector]
        : null;
      const bossKey = (secCfg && secCfg.bossId) ? secCfg.bossId : 'giga_behemoth';
      const targetBossCfg = BOSS_CONFIGS[bossKey] || BOSS_CONFIGS.giga_behemoth;
      this.spawnBoss(targetBossCfg, enemiesArray, player, arenaSize, waveMultiplier);
    }
    // Boss 2: 210s (3.5 min) - Hive Queen Scylla / Secondary Boss
    if (this.gameTime >= 210 && !this.bossScyllaSpawned) {
      this.bossScyllaSpawned = true;
      const secCfg = (typeof SECTORS_CONFIG !== 'undefined' && SECTORS_CONFIG[this.activeSector]) ? SECTORS_CONFIG[this.activeSector] : null;
      const primaryBoss = secCfg ? secCfg.bossId : null;
      const target = (primaryBoss === 'hive_queen_scylla') ? BOSS_CONFIGS.giga_behemoth : BOSS_CONFIGS.hive_queen_scylla;
      this.spawnBoss(target, enemiesArray, player, arenaSize, waveMultiplier);
    }
    // Boss 3: 300s (5 min) - Chrono Leviathan (HP: 95,000)
    if (this.gameTime >= 300 && !this.boss2Spawned) {
      this.boss2Spawned = true;
      this.spawnBoss(BOSS_CONFIGS.chrono_leviathan, enemiesArray, player, arenaSize, waveMultiplier);
    }
    // Boss 4: 420s (7 min) - The Void Gorgon (HP: 180,000)
    if (this.gameTime >= 420 && !this.bossGorgonSpawned) {
      this.bossGorgonSpawned = true;
      this.spawnBoss(BOSS_CONFIGS.void_gorgon, enemiesArray, player, arenaSize, waveMultiplier);
    }
    // Boss 5: 540s (9 min) - Nexus Architect (HP: 320,000)
    if (this.gameTime >= 540 && !this.boss3Spawned) {
      this.boss3Spawned = true;
      this.spawnBoss(BOSS_CONFIGS.nexus_architect, enemiesArray, player, arenaSize, waveMultiplier);
    }
    // Boss 6: 660s (11 min) - Solar Colossus Ignis (HP: 550,000)
    if (this.gameTime >= 660 && !this.bossColossusSpawned) {
      this.bossColossusSpawned = true;
      this.spawnBoss(BOSS_CONFIGS.solar_colossus, enemiesArray, player, arenaSize, waveMultiplier);
    }
    // Boss 7: 780s (13 min) - Oblivion Harbinger Abyss (HP: 850,000)
    if (this.gameTime >= 780 && !this.bossHarbingerSpawned) {
      this.bossHarbingerSpawned = true;
      this.spawnBoss(BOSS_CONFIGS.oblivion_harbinger, enemiesArray, player, arenaSize, waveMultiplier);
    }
    // Boss 8: 900s (15 min) - Apex Cyber-Overmind (HP: 1,400,000)
    if (this.gameTime >= 900 && !this.bossOvermindSpawned) {
      this.bossOvermindSpawned = true;
      this.spawnBoss(BOSS_CONFIGS.apex_overmind, enemiesArray, player, arenaSize, waveMultiplier);
    }
    // Boss 9: 1050s (17.5 min) - Cosmic Chimera Ouroboros (HP: 2,500,000)
    if (this.gameTime >= 1050 && !this.bossOuroborosSpawned) {
      this.bossOuroborosSpawned = true;
      this.spawnBoss(BOSS_CONFIGS.cosmic_ouroboros, enemiesArray, player, arenaSize, waveMultiplier);
    }
    // Boss 10: 1200s (20 min) - Chronos Deus Prime (HP: 4,500,000)
    if (this.gameTime >= 1200 && !this.bossChronosDeusSpawned) {
      this.bossChronosDeusSpawned = true;
      this.spawnBoss(BOSS_CONFIGS.chronos_deus, enemiesArray, player, arenaSize, waveMultiplier);
    }

    // ♾️ Endless Scaling Apex Overlords (Beyond 21 minutes)
    // Spawns an empowered apex boss every 90 seconds with continuously scaling HP and power!
    if (this.gameTime >= 1290) {
      this.endlessBossTimer += dt;
      if (this.endlessBossTimer >= 90) {
        this.endlessBossTimer = 0;
        const apexPool = [
          BOSS_CONFIGS.solar_colossus,
          BOSS_CONFIGS.oblivion_harbinger,
          BOSS_CONFIGS.apex_overmind,
          BOSS_CONFIGS.cosmic_ouroboros,
          BOSS_CONFIGS.chronos_deus
        ];
        const chosen = apexPool[Math.floor(Math.random() * apexPool.length)];
        const endlessMultiplier = waveMultiplier * (1.0 + (this.gameTime - 1200) / 120 * 0.6);
        this.spawnBoss(chosen, enemiesArray, player, arenaSize, endlessMultiplier);
      }
    }
  }

  spawnEnemyGroup(enemiesArray, player, arenaSize, waveMultiplier) {
    // Solid 60 FPS cap: prevent runaway allocations during extreme late-game
    if (enemiesArray.length >= 220) return;

    const secCfg = (typeof SECTORS_CONFIG !== 'undefined' && SECTORS_CONFIG[this.activeSector])
      ? SECTORS_CONFIG[this.activeSector]
      : { spawnTypes: ['neon_bit', 'cyber_stalker'] };

    const pool = secCfg.spawnTypes;

    // Tactical pack sizing: scales from initial duos to intense 5-8 ship attack wings
    let packSize = 1;
    if (this.gameTime < 25) {
      packSize = Math.random() < 0.65 ? 2 : 1;
    } else if (this.gameTime < 75) {
      packSize = 2 + Math.floor(Math.random() * 3); // 2-4
    } else if (this.gameTime < 180) {
      packSize = 3 + Math.floor(Math.random() * 4); // 3-6
    } else {
      packSize = 4 + Math.floor(Math.random() * 5); // 4-8
    }

    // Center point of swarm cluster
    const clusterAngle = Math.random() * Math.PI * 2;
    const clusterDist = 680 + Math.random() * 180;
    const cx = Math.max(120, Math.min(arenaSize - 120, player.x + Math.cos(clusterAngle) * clusterDist));
    const cy = Math.max(120, Math.min(arenaSize - 120, player.y + Math.sin(clusterAngle) * clusterDist));

    for (let i = 0; i < packSize; i++) {
      let typeKey = pool[0];
      if (this.gameTime >= 25) {
        const maxAvailable = Math.min(pool.length, 2 + Math.floor(this.gameTime / 30));
        const pLevel = (player && player.level) ? player.level : 1;
        // As player levels up and time passes, weight higher-tier armored hostiles
        const heavyBias = Math.min(0.82, 0.15 + (this.gameTime / 300) * 0.35 + (pLevel / 40) * 0.35);
        let idx;
        if (Math.random() < heavyBias && maxAvailable > 1) {
          const mid = Math.floor(maxAvailable / 2);
          idx = mid + Math.floor(Math.random() * (maxAvailable - mid));
        } else {
          idx = Math.floor(Math.random() * maxAvailable);
        }
        typeKey = pool[idx];
      }

      const typeConfig = ENEMY_TYPES[typeKey] || ENEMY_TYPES.neon_bit;

      // Minor spread within cluster
      const spread = 45;
      const sx = Math.max(80, Math.min(arenaSize - 80, cx + (Math.random() - 0.5) * spread * 2));
      const sy = Math.max(80, Math.min(arenaSize - 80, cy + (Math.random() - 0.5) * spread * 2));

      // Scaling chance to roll an Elite Champion (from 8% early up to 24% late game)
      let champMod = null;
      const pLevel = (player && player.level) ? player.level : 1;
      const champChance = Math.min(0.24, 0.08 + (this.gameTime / 360) * 0.08 + (pLevel / 35) * 0.08);
      if (this.gameTime >= 20 && !typeConfig.isMeteor && Math.random() < champChance) {
        const mods = ['overcharged', 'juggernaut', 'bounty'];
        champMod = mods[Math.floor(Math.random() * mods.length)];
      }

      enemiesArray.push(new Enemy(typeConfig, sx, sy, waveMultiplier, champMod));
    }
  }

  // ⚡ TACTICAL SWARM FORMATIONS (Wedge, Pincer, Perimeter Ring, Heavy Escort)
  spawnTacticalFormation(enemiesArray, player, arenaSize, waveMultiplier) {
    if (enemiesArray.length >= 210) return;

    const secCfg = (typeof SECTORS_CONFIG !== 'undefined' && SECTORS_CONFIG[this.activeSector])
      ? SECTORS_CONFIG[this.activeSector]
      : { spawnTypes: ['neon_bit', 'cyber_stalker'] };

    const pool = secCfg.spawnTypes;
    const fastType = pool[0] || 'neon_bit';
    const mediumType = pool[1] || fastType;
    const heavyType = pool.find(t => t === 'heavy_cruiser' || t === 'aegis_sentinel') || mediumType;

    const formations = ['wedge', 'pincer', 'ring', 'escort'];
    const chosenFormation = formations[Math.floor(Math.random() * formations.length)];

    if (chosenFormation === 'wedge') {
      // 1. Spearhead V-Wedge: 6 ships in arrowhead flight path
      const baseAngle = Math.random() * Math.PI * 2;
      const dist = 720;
      const apexX = player.x + Math.cos(baseAngle) * dist;
      const apexY = player.y + Math.sin(baseAngle) * dist;
      const dirX = -Math.cos(baseAngle);
      const dirY = -Math.sin(baseAngle);
      const perpX = -dirY;
      const perpY = dirX;

      const wingSize = 3;
      for (let w = 0; w < wingSize; w++) {
        const stepDist = (w + 1) * 36;
        const wingDist = (w + 1) * 32;

        const leftX = Math.max(80, Math.min(arenaSize - 80, apexX - dirX * stepDist + perpX * wingDist));
        const leftY = Math.max(80, Math.min(arenaSize - 80, apexY - dirY * stepDist + perpY * wingDist));
        const rightX = Math.max(80, Math.min(arenaSize - 80, apexX - dirX * stepDist - perpX * wingDist));
        const rightY = Math.max(80, Math.min(arenaSize - 80, apexY - dirY * stepDist - perpY * wingDist));

        enemiesArray.push(new Enemy(ENEMY_TYPES[fastType] || ENEMY_TYPES.neon_bit, leftX, leftY, waveMultiplier));
        enemiesArray.push(new Enemy(ENEMY_TYPES[fastType] || ENEMY_TYPES.neon_bit, rightX, rightY, waveMultiplier));
      }
      // Lead champion at apex
      enemiesArray.push(new Enemy(ENEMY_TYPES[mediumType] || ENEMY_TYPES.neon_bit, apexX, apexY, waveMultiplier, 'overcharged'));

    } else if (chosenFormation === 'pincer') {
      // 2. Dual Pincer Flank: 2 strike wings converging from opposite angles (180 deg)
      const angA = Math.random() * Math.PI * 2;
      const angB = angA + Math.PI;

      [angA, angB].forEach((ang) => {
        const pincerDist = 700;
        const cx = player.x + Math.cos(ang) * pincerDist;
        const cy = player.y + Math.sin(ang) * pincerDist;
        for (let k = 0; k < 4; k++) {
          const ox = cx + (Math.random() - 0.5) * 60;
          const oy = cy + (Math.random() - 0.5) * 60;
          const isChamp = k === 0 && Math.random() < 0.35;
          enemiesArray.push(new Enemy(
            ENEMY_TYPES[mediumType] || ENEMY_TYPES.neon_bit,
            Math.max(80, Math.min(arenaSize - 80, ox)),
            Math.max(80, Math.min(arenaSize - 80, oy)),
            waveMultiplier,
            isChamp ? 'juggernaut' : null
          ));
        }
      });

    } else if (chosenFormation === 'ring') {
      // 3. Perimeter Encirclement Ring: 10-12 enemies in a 360-degree perimeter closing in!
      const ringCount = 10;
      const ringDist = 720;
      for (let i = 0; i < ringCount; i++) {
        const a = (i * Math.PI * 2) / ringCount;
        const rx = Math.max(80, Math.min(arenaSize - 80, player.x + Math.cos(a) * ringDist));
        const ry = Math.max(80, Math.min(arenaSize - 80, player.y + Math.sin(a) * ringDist));
        enemiesArray.push(new Enemy(ENEMY_TYPES[fastType] || ENEMY_TYPES.neon_bit, rx, ry, waveMultiplier));
      }

    } else if (chosenFormation === 'escort') {
      // 4. Heavy Cruiser Escort Wing: 1 Capital Cruiser + 5 fighter screen
      const ang = Math.random() * Math.PI * 2;
      const dist = 740;
      const cx = Math.max(100, Math.min(arenaSize - 100, player.x + Math.cos(ang) * dist));
      const cy = Math.max(100, Math.min(arenaSize - 100, player.y + Math.sin(ang) * dist));

      // Leader
      enemiesArray.push(new Enemy(
        ENEMY_TYPES[heavyType] || ENEMY_TYPES.heavy_cruiser,
        cx, cy, waveMultiplier, 'juggernaut'
      ));

      // Escorts in circle around leader
      for (let k = 0; k < 5; k++) {
        const ea = (k * Math.PI * 2) / 5;
        const ex = Math.max(80, Math.min(arenaSize - 80, cx + Math.cos(ea) * 55));
        const ey = Math.max(80, Math.min(arenaSize - 80, cy + Math.sin(ea) * 55));
        enemiesArray.push(new Enemy(ENEMY_TYPES[fastType] || ENEMY_TYPES.neon_bit, ex, ey, waveMultiplier));
      }
    }
  }

  triggerMeteorShower(enemiesArray, player, arenaSize, count = 5) {
    for (let i = 0; i < count; i++) {
      const spawnAngle = Math.random() * Math.PI * 2;
      const spawnDist = 600 + Math.random() * 300;
      const sx = Math.max(100, Math.min(arenaSize - 100, player.x + Math.cos(spawnAngle) * spawnDist));
      const sy = Math.max(100, Math.min(arenaSize - 100, player.y + Math.sin(spawnAngle) * spawnDist));

      enemiesArray.push(new Enemy(ENEMY_TYPES.meteor_hazard, sx, sy, 1.0));
    }

    if (window.gameInstance) {
      if (window.gameInstance.showHazardAlert) {
        window.gameInstance.showHazardAlert('METEOR SHOWER DETECTED', 'COSMIC ASTEROIDS DRIFTING INTO ARENA', '☄️');
      } else {
        window.gameInstance.showBossAlert('METEOR SHOWER DETECTED', 'COSMIC ASTEROIDS DRIFTING INTO ARENA');
      }
    }
  }

  spawnBoss(bossConfig, enemiesArray, player, arenaSize, waveMultiplier = 1.0) {
    // Gracefully handle either boss config object or boss ID string
    if (typeof bossConfig === 'string') {
      bossConfig = BOSS_CONFIGS[bossConfig] || BOSS_CONFIGS.giga_behemoth;
    }
    if (!enemiesArray && window.gameInstance) enemiesArray = window.gameInstance.enemies;
    if (!player && window.gameInstance) player = window.gameInstance.player;
    if (!arenaSize && window.gameInstance) arenaSize = window.gameInstance.arenaSize;

    const spawnAngle = Math.random() * Math.PI * 2;
    const spawnDist = 550;
    const sx = Math.max(150, Math.min(arenaSize - 150, player.x + Math.cos(spawnAngle) * spawnDist));
    const sy = Math.max(150, Math.min(arenaSize - 150, player.y + Math.sin(spawnAngle) * spawnDist));

    // Bosses already define escalating base HP in BOSS_CONFIGS; apply a gentle scale so they stay tense & killable
    const bossScale = Math.min(2.4, 1.0 + Math.max(0, waveMultiplier - 1.0) * 0.22);
    const boss = new Enemy(bossConfig, sx, sy, bossScale);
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
    return boss;
  }
}

// Expose on window
window.Enemy = Enemy;
window.WaveManager = WaveManager;
window.ENEMY_TYPES = ENEMY_TYPES;
window.BOSS_CONFIGS = BOSS_CONFIGS;
