// ============================================================================
// NEON OVERDRIVE // EVENTS & ACHIEVEMENTS SYSTEM [EDITION 2.0]
// Rich visual cards with game & IT-culture aesthetic (matching screenshot layout)
// Multi-sector operational events, progress tracking, claimable plasma rewards,
// in-game toast notifications, and persistent glowing notification badges.
// ============================================================================

const ACHIEVEMENTS_COLLECTION = [
  // --- BRONZE TIER (STARTER CADET) ---
  {
    id: 'cadet_wings',
    tier: 'bronze',
    title: { en: 'Starfleet Cadet Wings', ru: 'Крылья Звездного Кадета', es: 'Alas de Cadete Estelar', zh: '星舰学员之翼' },
    category: { en: 'ACADEMY CERTIFICATION', ru: 'АТТЕСТАЦИЯ ПИЛОТА', es: 'CERTIFICACIÓN DE VUELO', zh: '飞行学院认证' },
    desc: {
      en: 'Complete the interactive Cadet Flight Academy and earn your official combat flight wings.',
      ru: 'Пройти курс Академии Пилотов и подтвердить навыки пилотирования.',
      es: 'Completa la Academia de Vuelo y obtén tus alas de combate.',
      zh: '完成飞行学员学院互动教学并取得正式战翼。'
    },
    metric: 'academy_completed',
    target: 1,
    reward: 200,
    accentColor: '#00f3ff',
    iconEmoji: '🦅',
    image: 'assets/badges/cadet_wings.jpg'
  },
  {
    id: 'first_sortie',
    tier: 'bronze',
    title: { en: 'First Combat Sortie', ru: 'Первый Боевой Вылет', es: 'Primera Salida', zh: '首次出击' },
    category: { en: 'FLIGHT LOG', ru: 'ЖУРНАЛ ПОЛЕТОВ', es: 'REGISTRO DE VUELO', zh: '出击纪录' },
    desc: {
      en: 'Launch your first combat mission into any sector of the galaxy.',
      ru: 'Совершить свой первый боевой вылет в любой сектор галактики.',
      es: 'Inicia tu primera misión de combate en cualquier sector.',
      zh: '执行首次星区战斗出击任务。'
    },
    metric: 'sorties_launched',
    target: 1,
    reward: 150,
    accentColor: '#00e5ff',
    iconEmoji: '🚀',
    image: 'assets/badges/first_sortie.jpg'
  },
  {
    id: 'first_blood',
    tier: 'bronze',
    title: { en: 'First Blood', ru: 'Первая Кровь', es: 'Primera Sangre', zh: '首杀战功' },
    category: { en: 'HOSTILE NEUTRALIZATION', ru: 'ЛИКВИДАЦИЯ ЦЕЛЕЙ', es: 'NEUTRALIZACIÓN', zh: '消灭目标' },
    desc: {
      en: 'Eliminate your first 50 hostile cyber-drones in combat.',
      ru: 'Уничтожить первые 50 вражеских кибер-дронов в бою.',
      es: 'Elimina tus primeros 50 drones hostiles en combate.',
      zh: '在战斗中消灭前50架敌对无人机。'
    },
    metric: 'kills',
    target: 50,
    reward: 200,
    accentColor: '#00ffaa',
    iconEmoji: '🎯',
    image: 'assets/badges/first_blood.jpg'
  },
  {
    id: 'crystal_gatherer',
    tier: 'bronze',
    title: { en: 'Plasma Miner', ru: 'Сборщик Плазмы', es: 'Recolector de Plasma', zh: '能量矿工' },
    category: { en: 'RESOURCE EXTRACTION', ru: 'ДОБЫЧА РЕСУРСОВ', es: 'EXTRACCIÓN', zh: '资源开采' },
    desc: {
      en: 'Harvest 200 energy crystals from fallen hostile vessels.',
      ru: 'Собрать 200 кристаллов энергии с обломков вражеских кораблей.',
      es: 'Recolecta 200 cristales de energía de naves enemigas.',
      zh: '从敌舰残骸中收集200枚能量水晶。'
    },
    metric: 'crystals_collected',
    target: 200,
    reward: 180,
    accentColor: '#39ff14',
    iconEmoji: '💎',
    image: 'assets/badges/plasma_miner.jpg'
  },

  // --- SILVER TIER (COMBAT VETERAN) ---
  {
    id: 'void_hunter',
    tier: 'silver',
    title: { en: 'Void Hunter Elite', ru: 'Охотник Бездны', es: 'Cazador del Vacío', zh: '虚空精英猎手' },
    category: { en: 'SWARM EXTERMINATOR', ru: 'ИСТРЕБИТЕЛЬ РОЯ', es: 'EXTERMINADOR DE ENJAMBRE', zh: '虫群歼灭专家' },
    desc: {
      en: 'Neutralize 250 hostile cyber-drones and bio-void organisms across the sectors.',
      ru: 'Уничтожить 250 вражеских кибер-дронов и био-организмов.',
      es: 'Elimina 250 drones hostiles y bio-organismos del vacío.',
      zh: '在战区消灭250架敌对无人机与虚空生物。'
    },
    metric: 'kills',
    target: 250,
    reward: 450,
    accentColor: '#bd00ff',
    iconEmoji: '⚔️',
    image: 'assets/badges/void_hunter.jpg'
  },
  {
    id: 'combo_specialist',
    tier: 'silver',
    title: { en: 'Combo Specialist', ru: 'Мастер Серий', es: 'Especialista en Combos', zh: '连击专家' },
    category: { en: 'TACTICAL MOMENTUM', ru: 'БОЕВОЙ ТЕМП', es: 'MOMENTO TÁCTICO', zh: '战术节奏' },
    desc: {
      en: 'Attain a x25 Kill Combo multiplier in high-density combat.',
      ru: 'Достичь комбо-множителя x25 в плотном бою.',
      es: 'Alcanza un multiplicador de combo x25 en combate.',
      zh: '在激战中达成x25连击乘数。'
    },
    metric: 'max_combo',
    target: 25,
    reward: 350,
    accentColor: '#ffe600',
    iconEmoji: '🔥',
    image: 'assets/badges/combo_specialist.jpg'
  },
  {
    id: 'tech_initiate',
    tier: 'silver',
    title: { en: 'Neural Tech Initiate', ru: 'Инженер Технологий', es: 'Iniciado Tecnológico', zh: '科技先驱' },
    category: { en: 'TECH TREE ADVANCEMENT', ru: 'ПРОКАЧКА КОРАБЛЯ', es: 'ÁRBOL TECNOLÓGICO', zh: '科技升级' },
    desc: {
      en: 'Purchase your first permanent Starfighter upgrade in the Tech Lab.',
      ru: 'Купить первое постоянное улучшение звездолета в Техно-Лаборатории.',
      es: 'Adquiere tu primera mejora permanente en el Laboratorio.',
      zh: '在科技实验室购买首个永久舰体强化升级。'
    },
    metric: 'tech_upgrades_purchased',
    target: 1,
    reward: 300,
    accentColor: '#00f3ff',
    iconEmoji: '🧪',
    image: 'assets/badges/tech_initiate.jpg'
  },
  {
    id: 'asteroid_smasher',
    tier: 'silver',
    title: { en: 'Meteor Smasher', ru: 'Крушитель Метеоритов', es: 'Rompe Asteroides', zh: '陨石粉碎者' },
    category: { en: 'SPACE HAZARDS', ru: 'КОСМИЧЕСКИЕ УГРОЗЫ', es: 'PELIGROS ESPACIALES', zh: '太空危险' },
    desc: {
      en: 'Obliterate 12 blazing meteors and hazardous space debris.',
      ru: 'Разбить 12 раскаленных метеоритов и космических астероидов.',
      es: 'Destruye 12 meteoros y escombros espaciales.',
      zh: '击碎12颗燃烧陨石与太空障碍物。'
    },
    metric: 'asteroids_mined',
    target: 12,
    reward: 400,
    accentColor: '#ff7700',
    iconEmoji: '☄️',
    image: 'assets/badges/asteroid_smasher.jpg'
  },

  // --- GOLD TIER (FLEET COMMANDER) ---
  {
    id: 'titan_breaker',
    tier: 'gold',
    title: { en: 'Colossal Titan Breaker', ru: 'Сокрушитель Титанов', es: 'Destructor de Titanes', zh: '巨像终结者' },
    category: { en: 'PLANETARY BOSS SLAYER', ru: 'ОХОТА НА БОССОВ', es: 'CAZADOR DE JEFES', zh: '星球霸主猎杀' },
    desc: {
      en: 'Obliterate 3 colossal sector command dreadnoughts and planetary bosses.',
      ru: 'Уничтожить 3 колоссальных флагманских боссов и планетарных дредноутов.',
      es: 'Destruye a 3 jefes colosales y naves insignia enemigas.',
      zh: '摧毁3尊巨构战区旗舰与首领。'
    },
    metric: 'bosses_killed',
    target: 3,
    reward: 800,
    accentColor: '#ff0055',
    iconEmoji: '💀',
    image: 'assets/badges/titan_breaker.jpg'
  },
  {
    id: 'phantom_ace',
    tier: 'gold',
    title: { en: 'Phantom Stealth Ace', ru: 'Призрачный Ас', es: 'As Fantasma', zh: '幽灵隐形王牌' },
    category: { en: 'SUPERSONIC FLIGHT LEAD', ru: 'ТАКТИЧЕСКИЙ ПИЛОТАЖ', es: 'LÍDER DE VUELO TÁCTICO', zh: '超音速战术领航' },
    desc: {
      en: 'Execute 50 tactical phase blink dashes directly through enemy bullet storms.',
      ru: 'Выполнить 50 тактических фазовых рывков сквозь шквал снарядов.',
      es: 'Ejecuta 50 impulsos de fase a través de la tormenta de fuego hostil.',
      zh: '施展50次战术相位闪避穿透敌舰弹幕。'
    },
    metric: 'phase_dashes',
    target: 50,
    reward: 750,
    accentColor: '#ff00aa',
    iconEmoji: '⚡',
    image: 'assets/badges/phantom_ace.jpg'
  },
  {
    id: 'hyperspace_pioneer',
    tier: 'gold',
    title: { en: 'Hyperspace Pioneer', ru: 'Первопроходец Гиперпространства', es: 'Pionero Hiperespacial', zh: '超空间先锋' },
    category: { en: 'INTERGALACTIC WARP', ru: 'ГИПЕРПРОСТРАНСТВО', es: 'SALTO HIPERESPACIAL', zh: '超空间跃迁' },
    desc: {
      en: 'Clear a Galaxy Sector and execute an intergalactic Hyperspace Warp Jump.',
      ru: 'Зачистить сектор галактики и совершить межзвездный гипер-прыжок.',
      es: 'Completa un sector y ejecuta un salto hiperespacial.',
      zh: '肃清一个星区并完成跨星系超空间跃迁。'
    },
    metric: 'warp_jumps',
    target: 1,
    reward: 900,
    accentColor: '#00f3ff',
    iconEmoji: '🌌',
    image: 'assets/badges/hyperspace_pioneer.jpg'
  },
  {
    id: 'overdrive_master',
    tier: 'gold',
    title: { en: 'Overdrive Sovereign', ru: 'Владыка Перегрузки', es: 'Soberano del Overdrive', zh: '超载主宰' },
    category: { en: 'ULTIMATE DOMINANCE', ru: 'ТАКТИЧЕСКИЙ УЛЬТИМЕЙТ', es: 'DOMINIO SUPREMO', zh: '终极主宰' },
    desc: {
      en: 'Unleash your starfighter Overdrive Supreme protocol 8 times in combat.',
      ru: 'Активировать протокол максимальной перегрузки 8 раз в бою.',
      es: 'Activa el protocolo Overdrive Supreme 8 veces.',
      zh: '在交火中释放8次超载终极战术协议。'
    },
    metric: 'overdrives_activated',
    target: 8,
    reward: 700,
    accentColor: '#ff3300',
    iconEmoji: '💥',
    image: 'assets/badges/overdrive_master.jpg'
  },

  // --- PLATINUM TIER (ELITE ACE) ---
  {
    id: 'nova_commander',
    tier: 'platinum',
    title: { en: 'Nova Starfleet Commander', ru: 'Адмирал Нова-Флота', es: 'Comandante de Flota Nova', zh: '新星舰队指挥官' },
    category: { en: 'ARSENAL EVOLUTION SUPREMACY', ru: 'ЛЕГЕНДАРНЫЕ СИНЕРГИИ', es: 'EVOLUCIÓN DE ARSENAL', zh: '武器终极进化' },
    desc: {
      en: 'Forge 3 max-tier Legendary Weapon Evolutions with matching cybernetic passives.',
      ru: 'Создать 3 легендарные эволюции вооружения максимального уровня.',
      es: 'Forja 3 evoluciones legendarias de armas nivel 5.',
      zh: '合成3种搭配被动模块的高阶传奇终极进化武器。'
    },
    metric: 'evolutions_crafted',
    target: 3,
    reward: 1200,
    accentColor: '#ffe600',
    iconEmoji: '⭐',
    image: 'assets/badges/nova_commander.jpg'
  },
  {
    id: 'fleet_commander',
    tier: 'platinum',
    title: { en: 'Grand Fleet Admiral', ru: 'Гранд-Адмирал Флота', es: 'Gran Almirante', zh: '大舰队总指挥' },
    category: { en: 'TECH MATRIX MASTERY', ru: 'МАСТЕР ТЕХНОЛОГИЙ', es: 'MAESTRÍA TECNOLÓGICA', zh: '科技矩阵全满' },
    desc: {
      en: 'Unlock 15 permanent technological upgrades across your starfighter chassis.',
      ru: 'Изучить 15 постоянных улучшений звездолета в Техно-Лаборатории.',
      es: 'Desbloquea 15 mejoras permanentes en el Laboratorio.',
      zh: '在科技实验室解锁15项舰体永久科技强化。'
    },
    metric: 'tech_upgrades_purchased',
    target: 15,
    reward: 1500,
    accentColor: '#00ffcc',
    iconEmoji: '🎖️',
    image: 'assets/badges/fleet_commander.jpg'
  },
  {
    id: 'untouchable',
    tier: 'platinum',
    title: { en: 'Untouchable Specter', ru: 'Неуязвимый Призрак', es: 'Espectro Intocable', zh: '无伤幽灵' },
    category: { en: 'PERFECT FLIGHT', ru: 'БЕЗУПРЕЧНЫЙ ПИЛОТАЖ', es: 'VUELO PERFECTO', zh: '无瑕闪避' },
    desc: {
      en: 'Survive for 240 seconds (4 minutes) in active combat without taking direct hull damage.',
      ru: 'Выжить в активном бою 240 секунд без получения урона по корпусу.',
      es: 'Sobrevive 4 minutos continuos sin recibir daño al casco.',
      zh: '在激烈交火中坚持4分钟舰体未受任何直接创伤。'
    },
    metric: 'flawless_survival_sec',
    target: 240,
    reward: 1400,
    accentColor: '#a020f0',
    iconEmoji: '🛡️',
    image: 'assets/badges/untouchable.jpg'
  },

  // --- MYTHIC TIER (SUPER HARDCORE) ---
  {
    id: 'hive_exterminator',
    tier: 'mythic',
    title: { en: 'Hive Queen Exterminator', ru: 'Истребитель Королевы Роя', es: 'Exterminador de la Reina', zh: '母巢女皇歼灭者' },
    category: { en: 'MYTHIC BIO-VOID SLAYER', ru: 'МИФИЧЕСКИЙ БОСС РОЯ', es: 'ASESINO MÍTICO', zh: '神话母巢首领' },
    desc: {
      en: 'Defeat the terrifying Hive Queen Scylla in Sector II without dying.',
      ru: 'Уничтожить Королеву Роя Сциллу в Секторе II без единой гибели.',
      es: 'Derrota a la Reina Scylla en el Sector II sin morir.',
      zh: '在第二星区彻底歼灭恐怖的母巢女皇斯库拉。'
    },
    metric: 'boss_hive_queen_scylla',
    target: 1,
    reward: 2000,
    accentColor: '#b700ff',
    iconEmoji: '👑',
    image: 'assets/badges/hive_exterminator.jpg'
  },
  {
    id: 'gorgon_slayer',
    tier: 'mythic',
    title: { en: 'Void Gorgon Slayer', ru: 'Убийца Горгоны Бездны', es: 'Cazador de la Gorgona', zh: '深渊戈尔贡屠戮者' },
    category: { en: 'DARK MATTER SINGULARITY', ru: 'ТЕМНАЯ МАТЕРИЯ', es: 'MATERIA OSCURA', zh: '暗物质奇点' },
    desc: {
      en: 'Vanquish the ancient Void Gorgon in Sector III: Event Horizon.',
      ru: 'Сразить древнюю Горгону Бездны в Секторе III: Горизонт Событий.',
      es: 'Derrota a la antigua Gorgona del Vacío en el Sector III.',
      zh: '在第三星区事件视界彻底击溃远古虚空戈尔贡。'
    },
    metric: 'boss_void_gorgon',
    target: 1,
    reward: 2200,
    accentColor: '#7b00ff',
    iconEmoji: '👁️',
    image: 'assets/badges/gorgon_slayer.jpg'
  },
  {
    id: 'apex_overlord',
    tier: 'mythic',
    title: { en: 'Supreme Apex Overlord', ru: 'Верховный Владыка Апекса', es: 'Soberano Supremo Apex', zh: '至高巅峰战皇' },
    category: { en: 'DEEP SPACE SURVIVOR 10+ MIN', ru: 'ВЫЖИВАНИЕ В СИНГУЛЯРНОСТИ', es: 'SUPERVIVENCIA EXTREMA 10+ MIN', zh: '深空极限生存10分钟' },
    desc: {
      en: 'Survive uninterrupted combat in the Singularity Horizon for over 10 minutes (600s).',
      ru: 'Выжить в непрерывном бою в Горизонте Событий более 10 минут (600 секунд).',
      es: 'Sobrevive más de 10 minutos continuos en combate.',
      zh: '在事件视界深空连续作战交火生存超过10分钟（600秒）。'
    },
    metric: 'survival_time_sec',
    target: 600,
    reward: 3000,
    accentColor: '#00ff66',
    iconEmoji: '👑',
    image: 'assets/badges/apex_overlord.jpg'
  },
  {
    id: 'ignis_extinguisher',
    tier: 'mythic',
    title: { en: 'Solar Eclipse Slayer', ru: 'Погасивший Сверхновую', es: 'Asesino del Eclipse Solar', zh: '日蚀超新星终结者' },
    category: { en: 'SUPERNOVA TITAN SLAYER', ru: 'СОЛНЕЧНЫЙ КОЛОСС', es: 'TITÁN SOLAR', zh: '恒星泰坦歼灭' },
    desc: {
      en: 'Extinguish the thermonuclear Solar Colossus Ignis in Sector VI.',
      ru: 'Одолеть термоядерного Солнечного Колосса Игниса в Секторе VI.',
      es: 'Extingue al Coloso Solar Ignis en el Sector VI.',
      zh: '在第六星区击溃热核太阳巨像伊格尼斯。'
    },
    metric: 'boss_solar_colossus',
    target: 1,
    reward: 3500,
    accentColor: '#ff4400',
    iconEmoji: '☀️',
    image: 'assets/badges/ignis_extinguisher.jpg'
  },
  {
    id: 'abyss_conqueror',
    tier: 'mythic',
    title: { en: 'Oblivion Abyss Conqueror', ru: 'Покоритель Бездны Забвения', es: 'Conquistador del Abismo', zh: '湮灭深渊征服者' },
    category: { en: 'EXTINCTION ENTITY SLAYER', ru: 'СУЩНОСТЬ ВЫМИРАНИЯ', es: 'ENTIDAD DE EXTINCIÓN', zh: '灭绝实体屠戮' },
    desc: {
      en: 'Vanquish the cosmic Oblivion Harbinger in Sector VII.',
      ru: 'Уничтожить древнего Вестника Забвения в Секторе VII.',
      es: 'Destruye al Heraldo del Olvido en el Sector VII.',
      zh: '在第七星区彻底消灭远古湮灭先驱。'
    },
    metric: 'boss_oblivion_harbinger',
    target: 1,
    reward: 4500,
    accentColor: '#9900ff',
    iconEmoji: '🌌',
    image: 'assets/badges/abyss_conqueror.svg'
  },
  {
    id: 'overmind_annihilator',
    tier: 'mythic',
    title: { en: 'Apex Singularity Shatterer', ru: 'Сокрушитель Омега-Сверхразума', es: 'Destructor de la Supermente', zh: '至高主脑终结者' },
    category: { en: 'FINAL SINGULARITY SLAYER', ru: 'ФИНАЛЬНЫЙ СВЕРХРАЗУМ', es: 'SINGULARIDAD FINAL', zh: '终极奇点主脑' },
    desc: {
      en: 'Shatter the supreme 1,400,000 HP Apex Cyber-Overmind in Sector VIII.',
      ru: 'Сокрушить абсолютного Омега-Сверхразума (1 400 000 HP) в Секторе VIII.',
      es: 'Destruye a la Supermente Apex de 1.400.000 HP en el Sector VIII.',
      zh: '在第八星区击碎拥有140万生命值的至高赛博主脑。'
    },
    metric: 'boss_apex_overmind',
    target: 1,
    reward: 8000,
    accentColor: '#00ffcc',
    iconEmoji: '💎',
    image: 'assets/badges/overmind_annihilator.svg'
  }
];

class AchievementsManager {
  constructor() {
    this.storageKey = 'neon_achievements_v3';
    this.state = this.loadState();
    this.activeFilter = 'all';

    // Hook to sound engine and audio chime
    this.updateNotificationBadge();
  }

  loadState() {
    let loaded = null;
    try {
      const raw = localStorage.getItem(this.storageKey);
      if (raw) {
        loaded = JSON.parse(raw);
      }
    } catch (e) {
      console.warn('Failed to load achievements state', e);
    }

    if (!loaded || typeof loaded !== 'object') {
      loaded = {};
    }

    // Default initialization & schema self-healing
    ACHIEVEMENTS_COLLECTION.forEach((ach) => {
      if (!loaded[ach.id]) {
        loaded[ach.id] = {
          current: 0,
          unlocked: false,
          seen: true, // initial state is seen so it only glows when genuinely earned!
          claimed: false,
          unlockedAt: null
        };
      } else {
        if (typeof loaded[ach.id].current !== 'number') loaded[ach.id].current = 0;
        if (typeof loaded[ach.id].unlocked !== 'boolean') loaded[ach.id].unlocked = false;
        if (typeof loaded[ach.id].claimed !== 'boolean') loaded[ach.id].claimed = false;
        if (typeof loaded[ach.id].seen !== 'boolean') loaded[ach.id].seen = true;
      }

      // Self-heal: If progress reached or exceeded target, mark unlocked
      if (loaded[ach.id].current >= ach.target) {
        loaded[ach.id].unlocked = true;
      }
    });

    // Auto-migrate from legacy leaderboard achievements ('neon_overdrive_achievements')
    try {
      const legacyRaw = localStorage.getItem('neon_overdrive_achievements');
      if (legacyRaw) {
        const legacyList = JSON.parse(legacyRaw);
        if (Array.isArray(legacyList)) {
          legacyList.forEach((id) => {
            if (loaded[id]) {
              const ach = ACHIEVEMENTS_COLLECTION.find(a => a.id === id);
              loaded[id].unlocked = true;
              if (ach) loaded[id].current = Math.max(loaded[id].current, ach.target);
            }
          });
        }
      }
    } catch (e) {
      console.warn('Failed legacy migration from neon_overdrive_achievements', e);
    }

    // Auto-migrate from earlier versions if present ('neon_achievements')
    try {
      const v1Raw = localStorage.getItem('neon_achievements');
      if (v1Raw) {
        const v1List = JSON.parse(v1Raw);
        if (Array.isArray(v1List)) {
          v1List.forEach((id) => {
            if (loaded[id]) {
              const ach = ACHIEVEMENTS_COLLECTION.find(a => a.id === id);
              loaded[id].unlocked = true;
              if (ach) loaded[id].current = Math.max(loaded[id].current, ach.target);
            }
          });
        }
      }
    } catch (_) {}

    return loaded;
  }

  saveState() {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.state));
    } catch (e) {
      console.warn('Failed to save achievements state', e);
    }
  }

  resetAll() {
    this.state = {};
    ACHIEVEMENTS_COLLECTION.forEach((ach) => {
      this.state[ach.id] = {
        current: 0,
        unlocked: false,
        seen: true,
        claimed: false,
        unlockedAt: null
      };
    });
    try {
      localStorage.removeItem('neon_overdrive_achievements');
      localStorage.removeItem('neon_achievements');
      localStorage.removeItem(this.storageKey);
    } catch (e) {
      console.warn('Failed to clear legacy achievement keys:', e);
    }
    this.saveState();
    this.updateNotificationBadge();
    if (typeof this.renderUI === 'function') {
      try { this.renderUI(); } catch (err) {}
    }
  }

  // Get current locale code (ru, en, es, zh)
  getLocale() {
    return (window.i18n && window.i18n.currentLocale) ? window.i18n.currentLocale : 'ru';
  }

  // Check if there are any unlocked achievements that have not yet been inspected in the menu
  hasUnseen() {
    return Object.values(this.state).some(item => item.unlocked && !item.seen);
  }

  // Count of unseen achievements
  getUnseenCount() {
    return Object.values(this.state).filter(item => item.unlocked && !item.seen).length;
  }

  // Count of completed/unlocked achievements
  getUnlockedCount() {
    return ACHIEVEMENTS_COLLECTION.filter(ach => {
      const item = this.state[ach.id];
      return item && (item.unlocked || item.current >= ach.target);
    }).length;
  }

  // Count of in-progress achievements
  getInProgressCount() {
    return ACHIEVEMENTS_COLLECTION.filter(ach => {
      const item = this.state[ach.id];
      return item && !item.unlocked && item.current > 0 && item.current < ach.target;
    }).length;
  }

  // Mark all currently unlocked achievements as seen (clears glowing pulse)
  markAllSeen() {
    let changed = false;
    Object.keys(this.state).forEach((id) => {
      if (this.state[id].unlocked && !this.state[id].seen) {
        this.state[id].seen = true;
        changed = true;
      }
    });

    if (changed) {
      this.saveState();
      this.updateNotificationBadge();
      this.renderUI();
    }
  }

  // Update notification badge on the main menu button
  updateNotificationBadge() {
    const badge = document.getElementById('achievementsNotificationBadge');
    const btn = document.getElementById('btnOpenAchievements');
    const unseenCount = this.getUnseenCount();

    if (badge && btn) {
      if (unseenCount > 0) {
        badge.textContent = `${unseenCount} NEW`;
        badge.classList.remove('hidden');
        btn.classList.add('menu-btn-glowing-pulse');
      } else {
        badge.classList.add('hidden');
        btn.classList.remove('menu-btn-glowing-pulse');
      }
    }
  }

  // Core API: Record a gameplay metric and evaluate achievement unlock conditions
  recordMetric(metricName, valueOrIncrement = 1, isAbsolute = false) {
    let stateChanged = false;

    ACHIEVEMENTS_COLLECTION.forEach((ach) => {
      if (ach.metric !== metricName) return;

      if (!this.state[ach.id]) {
        this.state[ach.id] = { current: 0, unlocked: false, seen: true, claimed: false, unlockedAt: null };
      }

      const item = this.state[ach.id];
      if (item.unlocked) return; // Already completed

      if (isAbsolute) {
        item.current = Math.max(item.current, valueOrIncrement);
      } else {
        item.current += valueOrIncrement;
      }

      stateChanged = true;

      // Check condition
      if (item.current >= ach.target) {
        item.current = ach.target;
        item.unlocked = true;
        item.seen = false; // Player has NOT inspected it in menu yet -> GLOW!
        item.claimed = false;
        item.unlockedAt = Date.now();

        // Trigger in-game toast and celebration audio
        this.showToast(ach);
      }
    });

    if (stateChanged) {
      this.saveState();
      this.updateNotificationBadge();
    }
  }

  // Direct programmatic unlock for milestones (e.g. from Tech Lab or story triggers)
  unlock(achId) {
    const ach = ACHIEVEMENTS_COLLECTION.find(a => a.id === achId);
    if (!ach) return;

    if (!this.state[ach.id]) {
      this.state[ach.id] = { current: 0, unlocked: false, seen: true, claimed: false, unlockedAt: null };
    }
    const item = this.state[ach.id];
    if (item.unlocked) return;

    item.current = ach.target;
    item.unlocked = true;
    item.seen = false;
    item.claimed = false;
    item.unlockedAt = Date.now();

    this.showToast(ach);
    this.saveState();
    this.updateNotificationBadge();
    this.renderUI();
  }

  // Claim plasma credit reward
  claimReward(achId, event) {
    const ach = ACHIEVEMENTS_COLLECTION.find(a => a.id === achId);
    if (!ach) return;

    const item = this.state[achId];
    const isCompleted = item && (item.unlocked || item.current >= ach.target);
    if (!isCompleted || item.claimed) return;

    item.unlocked = true;
    item.claimed = true;
    item.seen = true;
    this.saveState();

    // Credit reward to pilot balance & tech lab safely
    if (window.techTreeManager && typeof window.techTreeManager.addCredits === 'function') {
      try { window.techTreeManager.addCredits(ach.reward); } catch (e) { console.warn(e); }
    }
    if (window.authManager && typeof window.authManager.addCredits === 'function') {
      try { window.authManager.addCredits(ach.reward); } catch (e) { console.warn(e); }
    }
    try {
      const cur = parseInt(localStorage.getItem('neon_pilot_credits') || '0', 10);
      const next = cur + ach.reward;
      localStorage.setItem('neon_pilot_credits', next.toString());
      const hudEl = document.getElementById('hudPilotCredits');
      if (hudEl) hudEl.textContent = `💎 ${next.toLocaleString()}`;
    } catch (e) {}

    // Sound effect
    if (window.soundEngine && typeof window.soundEngine.playLevelUp === 'function') {
      try { window.soundEngine.playLevelUp(); } catch (e) {}
    }

    // Spawn floating diamond burst
    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    if (event && typeof event.clientX === 'number' && event.clientX > 0) {
      x = event.clientX;
      y = event.clientY;
    } else if (event && event.target && typeof event.target.getBoundingClientRect === 'function') {
      const rect = event.target.getBoundingClientRect();
      x = rect.left + rect.width / 2;
      y = rect.top + rect.height / 2;
    }
    this.spawnDiamondBurst(x, y, ach.reward);

    // Refresh modal and menu badges
    this.updateNotificationBadge();
    this.renderUI();
  }

  // Claim all unlocked and pending rewards at once
  claimAllRewards(event) {
    let totalClaimed = 0;
    let count = 0;

    ACHIEVEMENTS_COLLECTION.forEach((ach) => {
      const item = this.state[ach.id];
      const isCompleted = item && (item.unlocked || item.current >= ach.target);
      if (isCompleted && !item.claimed) {
        item.unlocked = true;
        item.claimed = true;
        item.seen = true;
        totalClaimed += (ach.reward || 0);
        count++;
      }
    });

    if (totalClaimed <= 0) return;

    this.saveState();

    if (window.techTreeManager && typeof window.techTreeManager.addCredits === 'function') {
      try { window.techTreeManager.addCredits(totalClaimed); } catch (e) { console.warn(e); }
    }
    if (window.authManager && typeof window.authManager.addCredits === 'function') {
      try { window.authManager.addCredits(totalClaimed); } catch (e) { console.warn(e); }
    }
    try {
      const cur = parseInt(localStorage.getItem('neon_pilot_credits') || '0', 10);
      const next = cur + totalClaimed;
      localStorage.setItem('neon_pilot_credits', next.toString());
      const hudEl = document.getElementById('hudPilotCredits');
      if (hudEl) hudEl.textContent = `💎 ${next.toLocaleString()}`;
    } catch (e) {}

    if (window.soundEngine && typeof window.soundEngine.playLevelUp === 'function') {
      try { window.soundEngine.playLevelUp(); } catch (e) {}
    }

    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    if (event && typeof event.clientX === 'number' && event.clientX > 0) {
      x = event.clientX;
      y = event.clientY;
    } else if (event && event.target && typeof event.target.getBoundingClientRect === 'function') {
      const rect = event.target.getBoundingClientRect();
      x = rect.left + rect.width / 2;
      y = rect.top + rect.height / 2;
    }
    this.spawnDiamondBurst(x, y, totalClaimed);

    this.updateNotificationBadge();
    this.renderUI();
  }

  // Particle burst animation for diamonds
  spawnDiamondBurst(x, y, amount) {
    const burstCount = Math.min(16, Math.max(6, Math.floor(amount / 40)));
    for (let i = 0; i < burstCount; i++) {
      const p = document.createElement('div');
      p.className = 'ach-diamond-particle';
      p.textContent = '💎';
      p.style.left = `${x}px`;
      p.style.top = `${y}px`;

      const angle = (Math.PI * 2 * i) / burstCount + (Math.random() - 0.5) * 0.4;
      const dist = 50 + Math.random() * 80;
      const tx = Math.cos(angle) * dist;
      const ty = Math.sin(angle) * dist - 35;
      p.style.setProperty('--tx', `${tx}px`);
      p.style.setProperty('--ty', `${ty}px`);

      document.body.appendChild(p);
      setTimeout(() => p.remove(), 1200);
    }

    const banner = document.createElement('div');
    banner.className = 'ach-diamond-float-text';
    banner.textContent = `+${amount} 💎`;
    banner.style.left = `${x}px`;
    banner.style.top = `${y - 15}px`;
    document.body.appendChild(banner);
    setTimeout(() => banner.remove(), 1400);
  }

  // Elegant in-game slide-in toast notification
  showToast(ach) {
    if (this.activeToast) {
      try { this.activeToast.remove(); } catch (_) {}
      this.activeToast = null;
    }
    clearTimeout(this._toastTimeout);

    const locale = this.getLocale();
    const title = ach.title[locale] || ach.title.en;
    const category = ach.category[locale] || ach.category.en;

    const toast = document.createElement('div');
    toast.className = 'ach-toast-container';
    toast.style.borderColor = ach.accentColor;
    toast.innerHTML = `
      <div class="ach-toast-icon" style="background: ${ach.accentColor}22; border-color: ${ach.accentColor};">
        ${ach.image ? `<img src="${ach.image}" style="width: 100%; height: 100%; object-fit: cover; border-radius: 6px;">` : ach.iconEmoji}
      </div>
      <div class="ach-toast-content">
        <div class="ach-toast-tag" style="color: ${ach.accentColor};">⚡ ${category} • 100%</div>
        <div class="ach-toast-title">🏆 ${title}</div>
        <div class="ach-toast-reward">НАГРАДА: +${ach.reward} 💎 ПЛАЗМЫ</div>
      </div>
    `;

    document.body.appendChild(toast);
    this.activeToast = toast;

    // Audio chime
    if (window.soundEngine) {
      window.soundEngine.playLevelUp();
    }

    // Slide in
    requestAnimationFrame(() => {
      toast.classList.add('visible');
    });

    // Auto remove after 2.8 seconds
    this._toastTimeout = setTimeout(() => {
      toast.classList.remove('visible');
      setTimeout(() => {
        try { toast.remove(); } catch (_) {}
        if (this.activeToast === toast) this.activeToast = null;
      }, 350);
    }, 2800);
  }

  // Render the full modal matching user's screenshot layout
  renderUI() {
    const grid = document.getElementById('achievementsCardsGrid');
    if (!grid) return;

    const locale = this.getLocale();
    grid.innerHTML = '';

    // Event delegation on grid to guarantee clicks on claim buttons always execute
    if (!grid._hasClaimListener) {
      grid._hasClaimListener = true;
      grid.addEventListener('click', (e) => {
        const btn = e.target.closest('.ach-claim-btn');
        if (!btn) return;
        e.stopPropagation();
        const achId = btn.getAttribute('data-ach');
        if (achId) {
          this.claimReward(achId, e);
        }
      });
    }

    // Update header stats matching screenshot
    const startedEl = document.getElementById('achStatStarted');
    const collectedEl = document.getElementById('achStatCollected');
    const claimableEl = document.getElementById('achStatClaimable');
    const claimAllBtn = document.getElementById('btnClaimAllRewards');

    const total = ACHIEVEMENTS_COLLECTION.length;
    const inProgress = this.getInProgressCount();
    const collected = this.getUnlockedCount();

    let totalClaimableDiamonds = 0;
    let claimableCount = 0;
    ACHIEVEMENTS_COLLECTION.forEach((ach) => {
      const item = this.state[ach.id];
      const isCompleted = item && (item.unlocked || item.current >= ach.target);
      if (isCompleted && !item.claimed) {
        totalClaimableDiamonds += (ach.reward || 0);
        claimableCount++;
      }
    });

    if (startedEl) startedEl.textContent = `${inProgress}/${total}`;
    if (collectedEl) collectedEl.textContent = `${collected}/${total}`;
    if (claimableEl) claimableEl.textContent = `${totalClaimableDiamonds}`;

    if (claimAllBtn) {
      if (claimableCount > 0) {
        claimAllBtn.style.display = 'inline-flex';
        claimAllBtn.textContent = `💎 ЗАБРАТЬ ВСЁ (+${totalClaimableDiamonds})`;
        claimAllBtn.onclick = (e) => {
          e.stopPropagation();
          this.claimAllRewards(e);
        };
      } else {
        claimAllBtn.style.display = 'none';
      }
    }

    ACHIEVEMENTS_COLLECTION.forEach((ach) => {
      const item = this.state[ach.id] || { current: 0, unlocked: false, seen: true, claimed: false };
      const isCompleted = item && (item.unlocked || item.current >= ach.target);
      const pct = Math.min(100, Math.floor((item.current / ach.target) * 100));

      const title = ach.title[locale] || ach.title.en;
      const category = ach.category[locale] || ach.category.en;
      const desc = ach.desc[locale] || ach.desc.en;

      // Is it unseen (freshly unlocked and uninspected)?
      const isUnseenGlow = isCompleted && !item.seen;

      const card = document.createElement('div');
      card.className = `ach-card ${isCompleted ? 'unlocked' : ''} ${isUnseenGlow ? 'ach-card-unseen-glow' : ''}`;
      card.style.setProperty('--card-accent', ach.accentColor);

      // Card Inner Markup matching reference image
      card.innerHTML = `
        <div class="ach-card-header" style="background: ${ach.themeBg};">
          <div class="ach-card-art">
            ${ach.image ? `<img src="${ach.image}" alt="${title}" class="ach-avatar-img">` : (ach.avatarSvg || "")}
          </div>
          ${isUnseenGlow ? '<div class="ach-new-badge">✨ NEW</div>' : ''}
          <div class="ach-reward-chip">💎 +${ach.reward}</div>
        </div>

        <div class="ach-card-body">
          <div class="ach-card-title">${title}</div>
          <div class="ach-card-desc">${desc}</div>

          <div class="ach-category-tag">${category}</div>

          <!-- Progress Track & Percentage -->
          <div class="ach-progress-section">
            <div class="ach-progress-bar-bg">
              <div class="ach-progress-bar-fill" style="width: ${pct}%; background: linear-gradient(90deg, ${ach.accentColor}, #00ffaa);"></div>
            </div>
            <div class="ach-progress-label">
              <span>${item.current.toLocaleString()} / ${ach.target.toLocaleString()}</span>
              <span class="ach-pct-val">${pct}%</span>
            </div>
          </div>

          <!-- Action Button: Claim / In-progress / Claimed -->
          <div class="ach-card-footer">
            ${
              !isCompleted
                ? `<div class="ach-btn-status locked">🔒 В ПРОЦЕССЕ</div>`
                : (!item.claimed
                    ? `<button class="ach-claim-btn" data-ach="${ach.id}">💎 ЗАБРАТЬ +${ach.reward}</button>`
                    : `<div class="ach-btn-status claimed">✓ НАГРАДА ПОЛУЧЕНА</div>`
                  )
            }
          </div>
        </div>
      `;

      // Direct claim button handler
      const claimBtn = card.querySelector('.ach-claim-btn');
      if (claimBtn) {
        claimBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.claimReward(ach.id, e);
        });
      }

      grid.appendChild(card);
    });
  }
}

// Global Singleton Registry
window.achievementsManager = new AchievementsManager();
