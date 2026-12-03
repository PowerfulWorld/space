// ============================================================================
// NEON OVERDRIVE // SHIP EQUIPMENT MODULES, BOSS LOOT SYSTEM & 3-SLOT LOADOUT
// Slots: ARMOR, REACTOR, WEAPON
// Sellable for Diamonds (💎) to unlock new starfighters and cosmetic skins
// ============================================================================

const EQUIPMENT_RARITIES = {
  uncommon: { id: 'uncommon', name: 'Uncommon', nameEn: 'Uncommon', nameRu: 'Необычный', color: '#00ff88', glow: 'rgba(0, 255, 136, 0.45)', bgGrad: 'linear-gradient(135deg, rgba(0, 255, 136, 0.12), rgba(0, 30, 15, 0.8))' },
  rare:     { id: 'rare',     name: 'Rare',     nameEn: 'Rare',     nameRu: 'Редкий',     color: '#00e5ff', glow: 'rgba(0, 229, 255, 0.55)', bgGrad: 'linear-gradient(135deg, rgba(0, 229, 255, 0.14), rgba(0, 20, 40, 0.8))' },
  epic:     { id: 'epic',     name: 'Epic',     nameEn: 'Epic',     nameRu: 'Эпический',     color: '#bd00ff', glow: 'rgba(189, 0, 255, 0.60)', bgGrad: 'linear-gradient(135deg, rgba(189, 0, 255, 0.16), rgba(30, 0, 45, 0.8))' },
  legendary:{ id: 'legendary',name: 'Legendary',nameEn: 'Legendary',nameRu: 'Легендарный',color: '#ffaa00', glow: 'rgba(255, 170, 0, 0.70)', bgGrad: 'linear-gradient(135deg, rgba(255, 170, 0, 0.20), rgba(45, 20, 0, 0.85))' },
  mythic:   { id: 'mythic',   name: 'Mythic',   nameEn: 'Mythic',   nameRu: 'Мифический',   color: '#ff0055', glow: 'rgba(255, 0, 85, 0.85)',   bgGrad: 'linear-gradient(135deg, rgba(255, 0, 85, 0.25), rgba(50, 0, 20, 0.9))' }
};

const EQUIPMENT_DATABASE = {
  // ==========================================================================
  // 1. ARMOR MODULES (SLOT I: ARMOR)
  // ==========================================================================
  nano_carbon_plate: {
    id: 'nano_carbon_plate',
    slot: 'armor',
    rarity: 'uncommon',
    name: 'Nano-Carbon Hull Plate',
    nameRu: 'Углепластиковая бронеплита',
    icon: '🛡️',
    sellPrice: 80,
    desc: '+35 Max HP, -5% damage taken.',
    descRu: '+35 Макс. HP, -5% получаемого урона.',
    stats: { bonusHp: 35, damageReduction: 0.05 }
  },
  titan_reactive_armor: {
    id: 'titan_reactive_armor',
    slot: 'armor',
    rarity: 'rare',
    name: 'Titan Reactive Armor',
    nameRu: 'Реактивная титановая броня',
    icon: '🛡️',
    sellPrice: 180,
    desc: '+60 Max HP, -10% damage taken, +0.5 HP/s regeneration.',
    descRu: '+60 Макс. HP, -10% урона, +0.5 HP/сек регенерация.',
    stats: { bonusHp: 60, damageReduction: 0.10, hpRegen: 0.5 }
  },
  chitin_carapace: {
    id: 'chitin_carapace',
    slot: 'armor',
    rarity: 'epic',
    name: 'Scylla Chitin Carapace',
    nameRu: 'Хитиновый панцирь Сциллы',
    icon: '🧬',
    sellPrice: 380,
    desc: '+90 Max HP. On taking hit, detonates an acid burst for 140 damage.',
    descRu: '+90 Макс. HP. При получении удара взрывается кислотным всплеском на 140 урона.',
    stats: { bonusHp: 90, damageReduction: 0.12, acidThorns: 140 }
  },
  gorgon_phase_shroud: {
    id: 'gorgon_phase_shroud',
    slot: 'armor',
    rarity: 'epic',
    name: 'Gorgon Phase Shroud',
    nameRu: 'Фазовый саван Горгоны',
    icon: '👁️',
    sellPrice: 420,
    desc: '+75 Max HP, +20% evasion chance against enemy projectiles.',
    descRu: '+75 Макс. HP, +20% шанс полностью уклониться от вражеских снарядов.',
    stats: { bonusHp: 75, dodgeChance: 0.20 }
  },
  chronos_time_aegis: {
    id: 'chronos_time_aegis',
    slot: 'armor',
    rarity: 'legendary',
    name: 'Chronos Time Aegis',
    nameRu: 'Временной эгис Хроноса',
    icon: '⏳',
    sellPrice: 850,
    desc: '+120 Max HP. When HP falls below 30%, slows time by 70% for 3s (CD: 30s).',
    descRu: '+120 Макс. HP. При падении HP ниже 30% замедляет время на 70% на 3 секунды (КД: 30с).',
    stats: { bonusHp: 120, damageReduction: 0.15, timeDilationLowHp: true }
  },
  solar_ignis_crust: {
    id: 'solar_ignis_crust',
    slot: 'armor',
    rarity: 'legendary',
    name: 'Solar Prominence Crust',
    nameRu: 'Панцирь солнечного колосса Игниса',
    icon: '🔥',
    sellPrice: 950,
    desc: '+140 Max HP, -18% damage taken. Fire aura deals 80 dmg/s to nearby hostiles.',
    descRu: '+140 Макс. HP, -18% урона. Огненная аура наносит 80 урона/сек всем врагам рядом.',
    stats: { bonusHp: 140, damageReduction: 0.18, fireAura: 80 }
  },
  oblivion_abyss_shell: {
    id: 'oblivion_abyss_shell',
    slot: 'armor',
    rarity: 'mythic',
    name: 'Oblivion Void Carapace',
    nameRu: 'Панцирь Разлома Забвения',
    icon: '🌌',
    sellPrice: 1800,
    desc: '+200 Max HP, -22% damage taken. 30% of absorbed damage converts to Diamonds 💎.',
    descRu: '+200 Макс. HP, -22% урона. 30% поглощенного урона превращается в Алмазы 💎.',
    stats: { bonusHp: 200, damageReduction: 0.22, damageToDiamonds: 0.3 }
  },
  apex_celestial_omnihull: {
    id: 'apex_celestial_omnihull',
    slot: 'armor',
    rarity: 'mythic',
    name: 'Apex Celestial Omnihull',
    nameRu: 'Омни-броня Небесного Овермайнда',
    icon: '👑',
    sellPrice: 2500,
    desc: '+280 Max HP. Energy shield with 120 HP regenerates every 4 seconds.',
    descRu: '+280 Макс. HP, энергощит на 120 HP восстанавливается каждые 4 секунды.',
    stats: { bonusHp: 280, damageReduction: 0.25, autoShield: 120 }
  },

  // ==========================================================================
  // 2. REACTOR MODULES (SLOT II: REACTOR)
  // ==========================================================================
  sublight_ion_core: {
    id: 'sublight_ion_core',
    slot: 'reactor',
    rarity: 'uncommon',
    name: 'Sub-Light Ion Core',
    nameRu: 'Субсветовой ионный реактор',
    icon: '⚡',
    sellPrice: 90,
    desc: '+12% Flight Speed, +15% crystal vacuum radius.',
    descRu: '+12% Скорость полета, +15% дальность притяжения кристаллов.',
    stats: { speedMult: 0.12, pickupRadius: 40 }
  },
  tachyon_flux_reactor: {
    id: 'tachyon_flux_reactor',
    slot: 'reactor',
    rarity: 'rare',
    name: 'Tachyon Flux Reactor',
    nameRu: 'Тахионный флюкс-реактор',
    icon: '🌀',
    sellPrice: 200,
    desc: '+18% Speed, -15% Dash cooldown, +10% Overdrive gain rate.',
    descRu: '+18% Скорость, -15% время перезарядки рывка, +10% накопление Овердрайва.',
    stats: { speedMult: 0.18, dashCooldownMult: -0.15, overdriveGain: 0.10 }
  },
  spore_bio_generator: {
    id: 'spore_bio_generator',
    slot: 'reactor',
    rarity: 'epic',
    name: 'Bio-Catalytic Spore Core',
    nameRu: 'Био-каталитический генератор спор',
    icon: '🧬',
    sellPrice: 400,
    desc: '+2.5 HP/s regeneration, +1 extra Phase Dash charge.',
    descRu: '+2.5 HP/сек регенерация, +1 Дополнительный заряд рывка (Dash).',
    stats: { hpRegen: 2.5, dashChargesBonus: 1, speedMult: 0.14 }
  },
  singularity_dark_core: {
    id: 'singularity_dark_core',
    slot: 'reactor',
    rarity: 'epic',
    name: 'Singularity Dark Core',
    nameRu: 'Темное ядро сингулярности',
    icon: '🕳️',
    sellPrice: 460,
    desc: '-30% Super-Ability cooldown, crystals attract through obstacles.',
    descRu: '-30% Время отката Суперспособности, кристаллы притягиваются сквозь стены.',
    stats: { ultimateCooldownMult: -0.30, pickupRadius: 100 }
  },
  temporal_tachyon_drive: {
    id: 'temporal_tachyon_drive',
    slot: 'reactor',
    rarity: 'legendary',
    name: 'Temporal Warp Turbine',
    nameRu: 'Варп-турбина Хроно-Левиафана',
    icon: '⏳',
    sellPrice: 880,
    desc: '+35% Speed, Dash cooldown reduced by 40%, Dash leaves a temporal vortex.',
    descRu: '+35% Скорость, перезарядка рывка сокращена на 40%, рывок оставляет вихрь времени.',
    stats: { speedMult: 0.35, dashCooldownMult: -0.40, timeEchoDash: true }
  },
  supernova_plasma_reactor: {
    id: 'supernova_plasma_reactor',
    slot: 'reactor',
    rarity: 'legendary',
    name: 'Supernova Plasma Reactor',
    nameRu: 'Плазменный реактор сверхновой',
    icon: '☀️',
    sellPrice: 980,
    desc: '+50% Overdrive duration, Dash creates a 250 dmg thermonuclear shockwave.',
    descRu: '+50% Длительность Овердрайва, рывок создает термоядерную ударную волну на 250 урона.',
    stats: { overdriveDurationMult: 0.50, shockwaveOnDash: 250, damageMult: 0.15 }
  },
  ouroboros_genesis_core: {
    id: 'ouroboros_genesis_core',
    slot: 'reactor',
    rarity: 'mythic',
    name: 'Ouroboros Singularity Core',
    nameRu: 'Ядро Творения Космического Уробороса',
    icon: '🐉',
    sellPrice: 1950,
    desc: '+4.0 HP/s regen, +40% speed, +50% faster Ultimate charge.',
    descRu: '+4.0 HP/сек реген, +40% скорость, +50% ускорение зарядки Ульты.',
    stats: { hpRegen: 4.0, speedMult: 0.40, ultimateCooldownMult: -0.50 }
  },
  god_engine_singularity: {
    id: 'god_engine_singularity',
    slot: 'reactor',
    rarity: 'mythic',
    name: 'Primordial God-Engine',
    nameRu: 'Первозданный Реактор Деус Прайм',
    icon: '⚡',
    sellPrice: 2600,
    desc: 'Doubles Overdrive damage (x2.0). Eliminating any hostile instantly resets Dash cooldown!',
    descRu: 'Удваивает урон в Овердрайве (x2.0). При убийстве любого врага мгновенно откатывает рывок!',
    stats: { overdriveDamageMult: 2.0, killResetsDash: true, speedMult: 0.45 }
  },

  // ==========================================================================
  // 3. WEAPON MODULES (SLOT III: WEAPON)
  // ==========================================================================
  overclocked_focus_lens: {
    id: 'overclocked_focus_lens',
    slot: 'weapon',
    rarity: 'uncommon',
    name: 'Overclocked Focus Lens',
    nameRu: 'Разогнанная фокусирующая линза',
    icon: '🔍',
    sellPrice: 85,
    desc: '+12% Total weapon damage, +5% Crit chance.',
    descRu: '+12% Общий урон всего арсенала, +5% Шанс крита.',
    stats: { damageMult: 0.12, critChanceBonus: 0.05 }
  },
  quantum_accelerator: {
    id: 'quantum_accelerator',
    slot: 'weapon',
    rarity: 'rare',
    name: 'Quantum Accelerator Array',
    nameRu: 'Квантовый ускоритель снарядов',
    icon: '🔫',
    sellPrice: 190,
    desc: '+20% Fire rate for all weapons, +8% Crit chance, +0.3x Crit multiplier.',
    descRu: '+20% Скорострельность всех орудий, +8% Крит шанс, +0.3x Крит множитель.',
    stats: { fireRateBonus: 0.20, critChanceBonus: 0.08, critMultBonus: 0.3 }
  },
  scylla_acid_stinger: {
    id: 'scylla_acid_stinger',
    slot: 'weapon',
    rarity: 'epic',
    name: 'Scylla Acid Stinger Cannon',
    nameRu: 'Кислотное жало Королевы Сциллы',
    icon: '🧪',
    sellPrice: 390,
    desc: 'Shots afflict hostiles with acid (40 dmg/s) and slow by 35%.',
    descRu: 'Выстрелы заражают врагов кислотой (40 урона/сек) и замедляют их на 35%.',
    stats: { acidOnHit: 40, slowOnHit: 0.35, damageMult: 0.15 }
  },
  gorgon_tachyon_lance: {
    id: 'gorgon_tachyon_lance',
    slot: 'weapon',
    rarity: 'epic',
    name: 'Void Gorgon Tachyon Lance',
    nameRu: 'Тахионное копье Бездны Горгоны',
    icon: '⚡',
    sellPrice: 440,
    desc: '+22% Crit chance, Crit multiplier increased to 2.5x, bullets pierce +1 enemy.',
    descRu: '+22% Крит шанс, Крит множитель увеличен до 2.5x, пули пробивают +1 врага.',
    stats: { critChanceBonus: 0.22, critMultBonus: 0.7, piercingBonus: 1 }
  },
  leviathan_chronoblast: {
    id: 'leviathan_chronoblast',
    slot: 'weapon',
    rarity: 'legendary',
    name: 'Leviathan Chrono-Disruptor',
    nameRu: 'Хроно-дезинтегратор Левиафана',
    icon: '💫',
    sellPrice: 890,
    desc: 'Projectiles pierce +3 hostiles and trigger micro-rifts (160 AoE damage).',
    descRu: 'Снаряды пробивают +3 врагов насквозь и создают микро-разломы (160 урона по площади).',
    stats: { piercingBonus: 3, microRiftDamage: 160, damageMult: 0.25 }
  },
  ignis_prominence_cannon: {
    id: 'ignis_prominence_cannon',
    slot: 'weapon',
    rarity: 'legendary',
    name: 'Solar Prominence Heavy Cannon',
    nameRu: 'Тяжелое орудие протуберанцев Игниса',
    icon: '💥',
    sellPrice: 970,
    desc: '+35% All weapon damage, shots explode in 80px radius (180 damage).',
    descRu: '+35% Урон всего оружия, выстрелы взрываются в радиусе 80px (180 урона).',
    stats: { damageMult: 0.35, explosiveRounds: 180 }
  },
  void_scythe_annihilator: {
    id: 'void_scythe_annihilator',
    slot: 'weapon',
    rarity: 'mythic',
    name: 'Oblivion Void Scythe',
    nameRu: 'Коса Забвения Предвестника',
    icon: '⚔️',
    sellPrice: 1900,
    desc: 'Instantly executes any hostiles below 30% HP. +45% overall damage!',
    descRu: 'Мгновенная казнь (Execute) любых врагов с HP < 30%. +45% общий урон!',
    stats: { executeThreshold: 0.30, damageMult: 0.45 }
  },
  apex_deus_supercannon: {
    id: 'apex_deus_supercannon',
    slot: 'weapon',
    rarity: 'mythic',
    name: 'Deus Prime Doomsday Array',
    nameRu: 'Орудие Судного Дня Деус Прайм',
    icon: '🔱',
    sellPrice: 2700,
    desc: 'Every 4s fires an orbital disintegration laser (800 damage) at the strongest enemy!',
    descRu: 'Каждые 4 сек. выпускает орбитальный лазер расщепления (800 урона) по сильнейшему врагу!',
    stats: { orbitalDoomsdayLaser: 800, damageMult: 0.50, critChanceBonus: 0.25 }
  }
};

// Boss Drop Pools
const BOSS_LOOT_TABLES = {
  giga_behemoth: [
    { itemId: 'titan_reactive_armor', chance: 0.60 },
    { itemId: 'tachyon_flux_reactor', chance: 0.50 },
    { itemId: 'quantum_accelerator', chance: 0.50 }
  ],
  hive_queen_scylla: [
    { itemId: 'chitin_carapace', chance: 0.70 },
    { itemId: 'spore_bio_generator', chance: 0.60 },
    { itemId: 'scylla_acid_stinger', chance: 0.60 }
  ],
  void_gorgon: [
    { itemId: 'gorgon_phase_shroud', chance: 0.65 },
    { itemId: 'singularity_dark_core', chance: 0.60 },
    { itemId: 'gorgon_tachyon_lance', chance: 0.60 }
  ],
  chrono_leviathan: [
    { itemId: 'chronos_time_aegis', chance: 0.70 },
    { itemId: 'temporal_tachyon_drive', chance: 0.65 },
    { itemId: 'leviathan_chronoblast', chance: 0.65 }
  ],
  solar_colossus: [
    { itemId: 'solar_ignis_crust', chance: 0.75 },
    { itemId: 'supernova_plasma_reactor', chance: 0.70 },
    { itemId: 'ignis_prominence_cannon', chance: 0.70 }
  ],
  nexus_architect: [
    { itemId: 'chronos_time_aegis', chance: 0.60 },
    { itemId: 'supernova_plasma_reactor', chance: 0.60 },
    { itemId: 'leviathan_chronoblast', chance: 0.60 }
  ],
  oblivion_harbinger: [
    { itemId: 'oblivion_abyss_shell', chance: 0.80 },
    { itemId: 'ouroboros_genesis_core', chance: 0.70 },
    { itemId: 'void_scythe_annihilator', chance: 0.80 }
  ],
  apex_overmind: [
    { itemId: 'apex_celestial_omnihull', chance: 0.85 },
    { itemId: 'god_engine_singularity', chance: 0.80 },
    { itemId: 'apex_deus_supercannon', chance: 0.85 }
  ],
  cosmic_ouroboros: [
    { itemId: 'oblivion_abyss_shell', chance: 0.75 },
    { itemId: 'ouroboros_genesis_core', chance: 0.85 },
    { itemId: 'void_scythe_annihilator', chance: 0.75 }
  ],
  chronos_deus: [
    { itemId: 'apex_celestial_omnihull', chance: 0.90 },
    { itemId: 'god_engine_singularity', chance: 0.90 },
    { itemId: 'apex_deus_supercannon', chance: 0.90 }
  ]
};

// Diamond Prices for Ships (to unlock with Diamonds 💎)
const SHIP_DIAMOND_PRICES = {
  vortex_apex: 0, // Free Starter
  solar_titan: 600,
  phantom_eclipse: 900,
  chrono_mirage: 1200,
  nova_valkyrie: 1800,
  aurora_spectre: 2500,
  hyperion_behemoth: 3500,
  shadow_reaper: 4500,
  tempest_stormbringer: 6000,
  ouroboros_genesis: 8000
};

// ============================================================================
// EQUIPMENT MANAGER CLASS
// Handles Player Loadout, In-game Pickups, Selling for Diamonds & Active Perks
// ============================================================================

class EquipmentManager {
  constructor() {
    this.storageKeyEquipped = 'neon_equipped_slots_v1';
    this.storageKeyInventory = 'neon_equipment_inventory_v1';
    this.storageKeyUnlockedShips = 'neon_unlocked_ships_v1';

    this.equipped = this.loadEquipped();
    this.inventory = this.loadInventory();
    this.unlockedShips = this.loadUnlockedShips();

    // Active filter in UI: 'all', 'armor', 'reactor', 'weapon'
    this.activeFilter = 'all';
  }

  loadEquipped() {
    try {
      const saved = localStorage.getItem(this.storageKeyEquipped);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn('Error loading equipped slots:', e);
    }
    return { armor: null, reactor: null, weapon: null };
  }

  saveEquipped() {
    try {
      localStorage.setItem(this.storageKeyEquipped, JSON.stringify(this.equipped));
    } catch (e) {
      console.warn('Error saving equipped slots:', e);
    }
  }

  loadInventory() {
    try {
      const saved = localStorage.getItem(this.storageKeyInventory);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn('Error loading inventory:', e);
    }
    // Give new players 2 starter equipment modules
    return [
      { uid: 'init_armor_1', baseId: 'nano_carbon_plate', acquiredAt: Date.now() },
      { uid: 'init_reactor_1', baseId: 'sublight_ion_core', acquiredAt: Date.now() }
    ];
  }

  saveInventory() {
    try {
      localStorage.setItem(this.storageKeyInventory, JSON.stringify(this.inventory));
    } catch (e) {
      console.warn('Error saving inventory:', e);
    }
  }

  loadUnlockedShips() {
    try {
      const saved = localStorage.getItem(this.storageKeyUnlockedShips);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn('Error loading unlocked ships:', e);
    }
    return ['vortex_apex']; // Starter free ship
  }

  saveUnlockedShips() {
    try {
      localStorage.setItem(this.storageKeyUnlockedShips, JSON.stringify(this.unlockedShips));
    } catch (e) {
      console.warn('Error saving unlocked ships:', e);
    }
  }

  resetUnlockedShips() {
    this.unlockedShips = ['vortex_apex'];
    this.saveUnlockedShips();
  }

  isShipUnlocked(shipId) {
    if (shipId === 'vortex_apex') return true;
    return this.unlockedShips.includes(shipId);
  }

  unlockShipWithDiamonds(shipId) {
    const price = SHIP_DIAMOND_PRICES[shipId] || 1000;
    const currentCredits = window.techTreeManager ? window.techTreeManager.getCredits() : 0;

    if (currentCredits < price) {
      alert(`❌ Insufficient Diamonds! Required: 💎 ${price.toLocaleString()}, available: 💎 ${currentCredits.toLocaleString()}.\nDefeat sector bosses, collect rare equipment and sell it in the inventory!`);
      return false;
    }

    const shipName = (window.SHIPS_CONFIG && window.SHIPS_CONFIG[shipId]) ? window.SHIPS_CONFIG[shipId].name : shipId;
    const confirmBuy = confirm(`Acquire starfighter "${shipName}" for 💎 ${price.toLocaleString()} diamonds?`);
    if (!confirmBuy) return false;

    // Deduct diamonds
    if (window.techTreeManager) {
      window.techTreeManager.spendCredits(price);
    }
    const cur = parseInt(localStorage.getItem('neon_pilot_credits') || '0', 10);
    localStorage.setItem('neon_pilot_credits', Math.max(0, cur - price));

    if (!this.unlockedShips.includes(shipId)) {
      this.unlockedShips.push(shipId);
      this.saveUnlockedShips();
    }

    if (window.soundEngine && window.soundEngine.playLevelUp) {
      window.soundEngine.playLevelUp();
    }
    if (window.achievementsManager && window.achievementsManager.spawnDiamondBurst) {
      window.achievementsManager.spawnDiamondBurst(window.innerWidth / 2, window.innerHeight / 2, price);
    }

    return true;
  }

  isSkinUnlocked(shipId, skinId) {
    if (skinId === 'default' || skinId === 'core' || !skinId) return true;
    try {
      const unlocked = JSON.parse(localStorage.getItem('neon_unlocked_skins') || '[]');
      return unlocked.includes(`${shipId}_${skinId}`);
    } catch (e) {
      return true;
    }
  }

  unlockSkinWithDiamonds(shipId, skinId, price = 300) {
    const currentCredits = window.techTreeManager ? window.techTreeManager.getCredits() : 0;
    if (currentCredits < price) {
      alert(`❌ Insufficient Diamonds! Required: 💎 ${price.toLocaleString()}, available: 💎 ${currentCredits.toLocaleString()}.\nDefeat sector bosses and sell rare equipment!`);
      return false;
    }

    const confirmBuy = confirm(`Unlock cosmetic skin for 💎 ${price.toLocaleString()} diamonds?`);
    if (!confirmBuy) return false;

    if (window.techTreeManager) {
      window.techTreeManager.spendCredits(price);
    }
    const cur = parseInt(localStorage.getItem('neon_pilot_credits') || '0', 10);
    localStorage.setItem('neon_pilot_credits', Math.max(0, cur - price));

    try {
      const unlocked = JSON.parse(localStorage.getItem('neon_unlocked_skins') || '[]');
      const key = `${shipId}_${skinId}`;
      if (!unlocked.includes(key)) {
        unlocked.push(key);
        localStorage.setItem('neon_unlocked_skins', JSON.stringify(unlocked));
      }
    } catch (e) {
      console.warn('Failed saving unlocked skin:', e);
    }

    if (window.soundEngine && window.soundEngine.playLevelUp) {
      window.soundEngine.playLevelUp();
    }
    if (window.achievementsManager && window.achievementsManager.spawnDiamondBurst) {
      window.achievementsManager.spawnDiamondBurst(window.innerWidth / 2, window.innerHeight / 2, price);
    }

    return true;
  }

  addToInventory(baseId) {
    const itemConfig = EQUIPMENT_DATABASE[baseId];
    if (!itemConfig) return null;

    const instance = {
      uid: 'eq_' + Date.now() + '_' + Math.floor(Math.random() * 10000),
      baseId: baseId,
      acquiredAt: Date.now()
    };
    this.inventory.push(instance);
    this.saveInventory();
    return instance;
  }

  equipItem(instanceUid) {
    const instance = this.inventory.find(i => i.uid === instanceUid);
    if (!instance) return false;
    const config = EQUIPMENT_DATABASE[instance.baseId];
    if (!config) return false;

    // Set into the corresponding slot
    this.equipped[config.slot] = instance;
    this.saveEquipped();

    if (window.soundEngine && window.soundEngine.playUIClick) {
      window.soundEngine.playUIClick();
    }

    // Update in-game player if game is running
    if (window.gameInstance && window.gameInstance.player) {
      this.applyStatsToPlayer(window.gameInstance.player);
    }

    this.renderEquipmentUI();
    return true;
  }

  unequipSlot(slot) {
    if (!this.equipped[slot]) return;
    this.equipped[slot] = null;
    this.saveEquipped();

    if (window.soundEngine && window.soundEngine.playUIClick) {
      window.soundEngine.playUIClick();
    }

    if (window.gameInstance && window.gameInstance.player) {
      this.applyStatsToPlayer(window.gameInstance.player);
    }

    this.renderEquipmentUI();
  }

  sellItem(instanceUid) {
    const idx = this.inventory.findIndex(i => i.uid === instanceUid);
    if (idx === -1) return;
    const instance = this.inventory[idx];
    const config = EQUIPMENT_DATABASE[instance.baseId];
    if (!config) return;

    // If currently equipped, unequip first
    if (this.equipped[config.slot] && this.equipped[config.slot].uid === instanceUid) {
      this.equipped[config.slot] = null;
      this.saveEquipped();
    }

    // Remove from inventory
    this.inventory.splice(idx, 1);
    this.saveInventory();

    // Reward Diamonds (credits)
    const sellGain = config.sellPrice || 100;
    if (window.techTreeManager) {
      window.techTreeManager.addCredits(sellGain);
    }
    const cur = parseInt(localStorage.getItem('neon_pilot_credits') || '0', 10);
    localStorage.setItem('neon_pilot_credits', cur + sellGain);

    if (window.soundEngine && window.soundEngine.playLevelUp) {
      window.soundEngine.playLevelUp();
    }
    if (window.achievementsManager && window.achievementsManager.spawnDiamondBurst) {
      window.achievementsManager.spawnDiamondBurst(window.innerWidth / 2, window.innerHeight / 2, sellGain);
    }

    this.renderEquipmentUI();
  }

  rollBossLoot(bossId) {
    const pool = BOSS_LOOT_TABLES[bossId] || [
      { itemId: 'titan_reactive_armor', chance: 0.5 },
      { itemId: 'tachyon_flux_reactor', chance: 0.5 },
      { itemId: 'quantum_accelerator', chance: 0.5 }
    ];

    const dropped = [];
    pool.forEach(entry => {
      if (Math.random() <= entry.chance) {
        dropped.push(entry.itemId);
      }
    });

    // Guarantee at least 1 drop from every boss!
    if (dropped.length === 0) {
      const fallback = pool[Math.floor(Math.random() * pool.length)];
      dropped.push(fallback.itemId);
    }

    return dropped;
  }

  // Apply all 3 equipped modules to player stats & mechanics
  applyStatsToPlayer(player) {
    if (!player) return;

    // Reset base bonus multipliers
    player.equipmentBonusHp = 0;
    player.equipmentDamageReduction = 0;
    player.equipmentHpRegen = 0;
    player.equipmentSpeedMult = 0;
    player.equipmentDamageMult = 0;
    player.equipmentCritChance = 0;
    player.equipmentCritMult = 0;
    player.equipmentDashCooldownMult = 0;
    player.equipmentUltimateCooldownMult = 0;
    player.equipmentEffects = {};

    ['armor', 'reactor', 'weapon'].forEach(slot => {
      const eq = this.equipped[slot];
      if (!eq) return;
      const cfg = EQUIPMENT_DATABASE[eq.baseId];
      if (!cfg || !cfg.stats) return;

      const st = cfg.stats;
      if (st.bonusHp) player.equipmentBonusHp += st.bonusHp;
      if (st.damageReduction) player.equipmentDamageReduction += st.damageReduction;
      if (st.hpRegen) player.equipmentHpRegen += st.hpRegen;
      if (st.speedMult) player.equipmentSpeedMult += st.speedMult;
      if (st.damageMult) player.equipmentDamageMult += st.damageMult;
      if (st.critChanceBonus) player.equipmentCritChance += st.critChanceBonus;
      if (st.critMultBonus) player.equipmentCritMult += st.critMultBonus;
      if (st.dashCooldownMult) player.equipmentDashCooldownMult += st.dashCooldownMult;
      if (st.ultimateCooldownMult) player.equipmentUltimateCooldownMult += st.ultimateCooldownMult;

      // Special perk flags
      Object.assign(player.equipmentEffects, st);
    });

    // Apply HP bonus on top of base
    const baseHp = player.shipConfig ? player.shipConfig.stats.maxHp : 100;
    const hullTier = window.techTreeManager ? window.techTreeManager.getLevel('hull') : 0;
    const techHp = hullTier * 15;
    const newMaxHp = baseHp + techHp + player.equipmentBonusHp;
    const hpRatio = player.maxHp > 0 ? (player.hp / player.maxHp) : 1;
    player.maxHp = newMaxHp;
    player.hp = Math.round(newMaxHp * hpRatio);
  }

  renderEquipmentUI() {
    const modal = document.getElementById('hangarEquipmentContainer') || document.getElementById('hangarModal') || document.body;
    if (!modal) return;

    // 1. Update player diamond balance
    const currentCredits = window.techTreeManager ? window.techTreeManager.getCredits() : 0;
    const creditsEl = document.getElementById('equipmentDiamondBalance');
    if (creditsEl) creditsEl.textContent = `💎 ${currentCredits.toLocaleString()}`;

    // 2. Render 3 Equipped Slots
    const isRu = (window.i18n && window.i18n.currentLocale === 'ru');
    const slots = ['armor', 'reactor', 'weapon'];
    const slotNames = {
      armor: { ru: 'СЛОТ I: БРОНЯ', en: 'SLOT I: ARMOR', icon: '🛡️' },
      reactor: { ru: 'СЛОТ II: РЕАКТОР', en: 'SLOT II: REACTOR', icon: '⚡' },
      weapon: { ru: 'СЛОТ III: ОРУЖИЕ', en: 'SLOT III: WEAPON', icon: '🔫' }
    };

    let totalHpBonus = 0;
    let totalSpeedBonus = 0;
    let totalDamageBonus = 0;
    let totalCritBonus = 0;

    slots.forEach(slotKey => {
      const container = document.getElementById(`eqSlotCard_${slotKey}`);
      if (!container) return;

      const equippedInstance = this.equipped[slotKey];
      if (!equippedInstance) {
        container.className = 'eq-slot-card empty';
        container.style.boxShadow = 'none';
        container.style.borderColor = 'rgba(255, 255, 255, 0.15)';
        container.innerHTML = `
          <div class="eq-slot-header">${slotNames[slotKey].icon} ${isRu ? slotNames[slotKey].ru : slotNames[slotKey].en}</div>
          <div class="eq-empty-placeholder">
            <span class="eq-empty-icon">${slotNames[slotKey].icon}</span>
            <span class="eq-empty-text">${isRu ? 'СЛОТ ПУСТ' : 'SLOT EMPTY'}</span>
            <span class="eq-empty-sub">${isRu ? 'Выберите модуль из инвентаря ниже' : 'Select an item from inventory below'}</span>
          </div>
        `;
      } else {
        const itemCfg = EQUIPMENT_DATABASE[equippedInstance.baseId];
        const rCfg = EQUIPMENT_RARITIES[itemCfg.rarity] || EQUIPMENT_RARITIES.uncommon;

        if (itemCfg.stats.bonusHp) totalHpBonus += itemCfg.stats.bonusHp;
        if (itemCfg.stats.speedMult) totalSpeedBonus += Math.round(itemCfg.stats.speedMult * 100);
        if (itemCfg.stats.damageMult) totalDamageBonus += Math.round(itemCfg.stats.damageMult * 100);
        if (itemCfg.stats.critChanceBonus) totalCritBonus += Math.round(itemCfg.stats.critChanceBonus * 100);

        container.className = `eq-slot-card equipped rarity-${itemCfg.rarity}`;
        container.style.borderColor = rCfg.color;
        container.style.boxShadow = `0 0 16px ${rCfg.glow}`;
        const rarityLabel = isRu ? (rCfg.nameRu || rCfg.name) : (rCfg.nameEn || rCfg.name);
        const nameLabel = (isRu && itemCfg.nameRu) ? itemCfg.nameRu : itemCfg.name;
        const descLabel = (isRu && itemCfg.descRu) ? itemCfg.descRu : itemCfg.desc;
        container.innerHTML = `
          <div class="eq-slot-header" style="color: ${rCfg.color};">
            <span>${slotNames[slotKey].icon} ${isRu ? slotNames[slotKey].ru : slotNames[slotKey].en}</span>
            <span class="eq-rarity-badge" style="background: ${rCfg.color}; color: #000;">${rarityLabel}</span>
          </div>
          <div class="eq-item-content">
            <div class="eq-item-icon-box" style="background: ${rCfg.bgGrad}; border: 1px solid ${rCfg.color};">
              <span class="eq-item-icon">${itemCfg.icon}</span>
            </div>
            <div class="eq-item-details">
              <div class="eq-item-name" style="color: ${rCfg.color};">${nameLabel}</div>
              <div class="eq-item-desc">${descLabel}</div>
              <div class="eq-item-sell-tag">${isRu ? 'Стоимость продажи:' : 'Sell Value:'} 💎 ${itemCfg.sellPrice}</div>
            </div>
          </div>
          <div class="eq-slot-actions">
            <button class="secondary-btn eq-btn-unequip" data-slot="${slotKey}">${isRu ? 'СНЯТЬ' : 'UNEQUIP'}</button>
          </div>
        `;
      }
    });

    // 3. Update summary stat line
    const summaryEl = document.getElementById('eqSummaryStats');
    if (summaryEl) {
      summaryEl.innerHTML = `
        <span class="eq-stat-chip">🛡️ +${totalHpBonus} HP</span>
        <span class="eq-stat-chip">🚀 +${totalSpeedBonus}% Speed</span>
        <span class="eq-stat-chip">💥 +${totalDamageBonus}% Damage</span>
        <span class="eq-stat-chip">🎯 +${totalCritBonus}% Crit</span>
      `;
    }

    // 4. Render Inventory Grid
    const invGrid = document.getElementById('eqInventoryGrid');
    if (!invGrid) return;
    invGrid.innerHTML = '';

    const filtered = this.inventory.filter(inst => {
      const cfg = EQUIPMENT_DATABASE[inst.baseId];
      if (!cfg) return false;
      if (this.activeFilter === 'all') return true;
      return cfg.slot === this.activeFilter;
    });

    if (filtered.length === 0) {
      invGrid.innerHTML = `
        <div class="eq-inv-empty">
          <span>📦</span>
          <p>${isRu ? 'Инвентарь пуст. Побеждайте боссов секторов для получения редкого лута!' : 'Inventory is empty. Defeat sector bosses to earn rare loot drops!'}</p>
        </div>
      `;
      return;
    }

    filtered.forEach(inst => {
      const cfg = EQUIPMENT_DATABASE[inst.baseId];
      const rCfg = EQUIPMENT_RARITIES[cfg.rarity] || EQUIPMENT_RARITIES.uncommon;
      const isEquipped = Object.values(this.equipped).some(eq => eq && eq.uid === inst.uid);

      const card = document.createElement('div');
      card.className = `eq-inv-item ${isEquipped ? 'is-equipped' : ''} rarity-${cfg.rarity}`;
      card.style.borderColor = rCfg.color;

      const invRarity = isRu ? (rCfg.nameRu || rCfg.name) : (rCfg.nameEn || rCfg.name);
      const invName = (isRu && cfg.nameRu) ? cfg.nameRu : cfg.name;
      const invDesc = (isRu && cfg.descRu) ? cfg.descRu : cfg.desc;
      const slotTagText = isRu ? slotNames[cfg.slot].ru.split(':')[1] : slotNames[cfg.slot].en.split(':')[1];
      card.innerHTML = `
        <div class="eq-inv-top">
          <span class="eq-inv-slot-tag">${slotNames[cfg.slot].icon} ${slotTagText}</span>
          <span class="eq-rarity-badge-sm" style="color: ${rCfg.color}; border: 1px solid ${rCfg.color};">${invRarity}</span>
        </div>
        <div class="eq-inv-body">
          <div class="eq-inv-icon-box" style="background: ${rCfg.bgGrad}; border: 1px solid ${rCfg.color};">
            <span>${cfg.icon}</span>
          </div>
          <div class="eq-inv-text">
            <h4 style="color: ${rCfg.color};">${invName}</h4>
            <p>${invDesc}</p>
          </div>
        </div>
        <div class="eq-inv-actions">
          ${isEquipped ? `
            <button class="secondary-btn eq-btn-action eq-btn-unequip-inst" data-slot="${cfg.slot}">${isRu ? 'ЭКИПИРОВАНО ✓' : 'EQUIPPED ✓'}</button>
          ` : `
            <button class="start-btn eq-btn-action eq-btn-equip" data-uid="${inst.uid}">${isRu ? 'ЭКИПИРОВАТЬ' : 'EQUIP'}</button>
          `}
          <button class="secondary-btn eq-btn-action eq-btn-sell" data-uid="${inst.uid}" title="${isRu ? 'Продать за' : 'Sell for'} 💎 ${cfg.sellPrice}">
            ${isRu ? '💎 ПРОДАТЬ' : '💎 SELL'} (+${cfg.sellPrice})
          </button>
        </div>
      `;

      invGrid.appendChild(card);
    });

    // 5. Attach event listeners
    modal.querySelectorAll('.eq-btn-unequip').forEach(btn => {
      btn.addEventListener('click', () => this.unequipSlot(btn.dataset.slot));
    });
    modal.querySelectorAll('.eq-btn-unequip-inst').forEach(btn => {
      btn.addEventListener('click', () => this.unequipSlot(btn.dataset.slot));
    });
    modal.querySelectorAll('.eq-btn-equip').forEach(btn => {
      btn.addEventListener('click', () => this.equipItem(btn.dataset.uid));
    });
    modal.querySelectorAll('.eq-btn-sell').forEach(btn => {
      btn.addEventListener('click', () => this.sellItem(btn.dataset.uid));
    });
  }

  showLootNotification(baseId) {
    const cfg = EQUIPMENT_DATABASE[baseId];
    if (!cfg) return;
    const rCfg = EQUIPMENT_RARITIES[cfg.rarity] || EQUIPMENT_RARITIES.uncommon;

    const toast = document.createElement('div');
    toast.className = 'loot-drop-toast';
    toast.style.borderColor = rCfg.color;
    toast.style.boxShadow = `0 0 24px ${rCfg.glow}`;
    toast.innerHTML = `
      <div class="loot-toast-tag" style="color: ${rCfg.color};">🎉 RARE EQUIPMENT ACQUIRED:</div>
      <div class="loot-toast-title">
        <span class="loot-toast-icon">${cfg.icon}</span>
        <strong style="color: ${rCfg.color};">${cfg.nameRu || cfg.name}</strong>
        <span class="loot-toast-rarity" style="background: ${rCfg.color}; color: #000;">${rCfg.name}</span>
      </div>
      <div class="loot-toast-sub">${cfg.desc} | Sell Value: 💎 ${cfg.sellPrice}</div>
    `;

    document.body.appendChild(toast);
    setTimeout(() => toast.classList.add('visible'), 50);
    setTimeout(() => {
      toast.classList.remove('visible');
      setTimeout(() => toast.remove(), 400);
    }, 4500);

    if (window.soundEngine && window.soundEngine.playLevelUp) {
      window.soundEngine.playLevelUp();
    }
  }
}

// Global Singleton
window.equipmentManager = new EquipmentManager();
window.EQUIPMENT_DATABASE = EQUIPMENT_DATABASE;
window.EQUIPMENT_RARITIES = EQUIPMENT_RARITIES;
window.SHIP_DIAMOND_PRICES = SHIP_DIAMOND_PRICES;
