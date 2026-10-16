// ============================================================================
// NEON OVERDRIVE // EVENTS & ACHIEVEMENTS SYSTEM [EDITION 2.0]
// Rich visual cards with game & IT-culture aesthetic (matching screenshot layout)
// Multi-sector operational events, progress tracking, claimable plasma rewards,
// in-game toast notifications, and persistent glowing notification badges.
// ============================================================================

const ACHIEVEMENTS_COLLECTION = [
  // 1. Cadet Padawan
  {
    id: 'junior_padawan',
    title: { ru: 'Джун-Падаван', en: 'Junior Padawan', es: 'Júnior Padawan', zh: '初阶学徒' },
    category: { ru: 'КУРС МОЛОДОГО ПИЛОТА', en: 'CADET FLIGHT CORPS', es: 'ACADEMIA DE VUELO', zh: '学员飞行军团' },
    desc: {
      ru: 'Пройти обязательный интерактивный курс Академии Пилотов и получить летный сертификат.',
      en: 'Complete the mandatory interactive Cadet Flight Academy and earn your flight wings.',
      es: 'Completa la Academia de Vuelo y obtén tu licencia de piloto.',
      zh: '完成飞行学员学院互动教学并取得星舰驾驶资质。'
    },
    metric: 'academy_completed',
    target: 1,
    reward: 250,
    accentColor: '#00f3ff',
    themeBg: 'radial-gradient(circle at 50% 30%, rgba(0, 243, 255, 0.25), transparent 70%)',
    iconEmoji: '🧑‍💻',
    avatarSvg: `
      <svg viewBox="0 0 120 120" class="ach-avatar-svg">
        <defs>
          <linearGradient id="padawanGlow" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#00f3ff" />
            <stop offset="100%" stop-color="#0066ff" />
          </linearGradient>
        </defs>
        <circle cx="60" cy="60" r="50" fill="rgba(0,243,255,0.08)" stroke="#00f3ff" stroke-width="2"/>
        <!-- Hooded Jedi Coder with glowing keyboard -->
        <path d="M35 85 C35 60 45 40 60 40 C75 40 85 60 85 85 Z" fill="#1b253b" stroke="#00f3ff" stroke-width="2"/>
        <circle cx="60" cy="52" r="14" fill="#f5c296"/>
        <path d="M50 48 Q60 44 70 48" stroke="#5d3515" stroke-width="3" fill="none"/>
        <rect x="53" y="50" width="5" height="3" fill="#00f3ff"/>
        <rect x="62" y="50" width="5" height="3" fill="#00f3ff"/>
        <!-- Glasses / Cyber visor -->
        <rect x="50" y="49" width="20" height="4" rx="2" fill="none" stroke="#00f3ff" stroke-width="1.5"/>
        <!-- Keyboard Lightsaber -->
        <rect x="40" y="70" width="40" height="18" rx="3" fill="#0b1120" stroke="#00f3ff" stroke-width="2"/>
        <line x1="44" y1="74" x2="76" y2="74" stroke="#00f3ff" stroke-dasharray="2 2" stroke-width="1.5"/>
        <line x1="44" y1="79" x2="76" y2="79" stroke="#00f3ff" stroke-dasharray="2 2" stroke-width="1.5"/>
        <line x1="44" y1="84" x2="76" y2="84" stroke="#00f3ff" stroke-dasharray="2 2" stroke-width="1.5"/>
      </svg>
    `
  },

  // 2. Terminator
  {
    id: 'boss_terminator',
    title: { ru: 'Терминалтор', en: 'Terminal-tor', es: 'Terminaltor', zh: '终结者指挥官' },
    category: { ru: 'LINUX + GIT + TROUBLESHOOTING', en: 'LINUX + GIT + HARDWARE', es: 'LINUX + GIT + OPS', zh: 'LINUX与底层排错' },
    desc: {
      ru: 'Уничтожить 3 колоссальных боссов в боевых секторах галактики.',
      en: 'Obliterate 3 colossal sector bosses across galactic space.',
      es: 'Destruye a 3 jefes colosales en los sectores de combate.',
      zh: '在银河作战星区消灭3尊巨构头目。'
    },
    metric: 'bosses_killed',
    target: 3,
    reward: 500,
    accentColor: '#ff0055',
    themeBg: 'radial-gradient(circle at 50% 30%, rgba(255, 0, 85, 0.25), transparent 70%)',
    iconEmoji: '🤖',
    avatarSvg: `
      <svg viewBox="0 0 120 120" class="ach-avatar-svg">
        <circle cx="60" cy="60" r="50" fill="rgba(255,0,85,0.08)" stroke="#ff0055" stroke-width="2"/>
        <!-- Chrome Terminator Skull -->
        <path d="M42 45 C42 32 50 25 60 25 C70 25 78 32 78 45 L78 70 C78 76 72 82 60 82 C48 82 42 76 42 70 Z" fill="#2d3748" stroke="#e2e8f0" stroke-width="2"/>
        <circle cx="52" cy="50" r="5" fill="#1a202c" stroke="#ff0055" stroke-width="1.5"/>
        <circle cx="52" cy="50" r="2.5" fill="#ff0055"/>
        <circle cx="68" cy="50" r="5" fill="#1a202c" stroke="#ff0055" stroke-width="1.5"/>
        <circle cx="68" cy="50" r="2.5" fill="#ff0055"/>
        <path d="M50 72 L70 72 M50 76 L70 76 M55 68 L55 80 M65 68 L65 80" stroke="#ff0055" stroke-width="1.5"/>
      </svg>
    `
  },

  // 3. Linuxoid
  {
    id: 'linux_core',
    title: { ru: 'Линуксоид', en: 'Linuxoid Kernel', es: 'Kernel Linux', zh: '内核极客' },
    category: { ru: 'LINUX CORE + ADVANCED', en: 'LINUX CORE + ADVANCED', es: 'LINUX KERNEL + PRO', zh: 'LINUX内核与底层' },
    desc: {
      ru: 'Перегрузить и нейтрализовать 20 ЭМИ-Глушителей вражеской радиоэлектронной борьбы.',
      en: 'Overload and neutralize 20 EMP Nullifiers and electronic jammer units.',
      es: 'Sobrecarga y neutraliza 20 aniquiladores EMP enemigos.',
      zh: '过载并摧毁敌方20艘EMP电子压制舰。'
    },
    metric: 'emp_neutralized',
    target: 20,
    reward: 400,
    accentColor: '#00ffea',
    themeBg: 'radial-gradient(circle at 50% 30%, rgba(0, 255, 234, 0.25), transparent 70%)',
    iconEmoji: '🐧',
    avatarSvg: `
      <svg viewBox="0 0 120 120" class="ach-avatar-svg">
        <circle cx="60" cy="60" r="50" fill="rgba(0,255,234,0.08)" stroke="#00ffea" stroke-width="2"/>
        <!-- Linux Penguin smashing broken monitor -->
        <rect x="35" y="40" width="50" height="35" rx="3" fill="#0b1329" stroke="#00ffea" stroke-width="2"/>
        <!-- Broken glass lightning -->
        <path d="M45 45 L60 58 L55 65 L75 70" stroke="#00ffea" stroke-width="2" fill="none"/>
        <circle cx="60" cy="50" r="14" fill="#111827"/>
        <circle cx="56" cy="48" r="3" fill="#fff"/>
        <circle cx="64" cy="48" r="3" fill="#fff"/>
        <polygon points="58,52 62,52 60,56" fill="#f59e0b"/>
      </svg>
    `
  },

  // 4. Kuber Captain
  {
    id: 'kuber_captain',
    title: { ru: 'Кубер-капитан', en: 'Kuber Captain', es: 'Capitán K8s', zh: '星舰舵手舰长' },
    category: { ru: 'KUBERNETES + HELM', en: 'KUBERNETES + HELM FLEET', es: 'KUBERNETES + TIMÓN', zh: 'K8S云原生舵手' },
    desc: {
      ru: 'Разблокировать и совершить боевой вылет на всех 4 флагманских звездолетах.',
      en: 'Deploy all 4 flagship combat starfighters from your hangar bay into battle.',
      es: 'Pilota las 4 naves de combate insignia en misiones reales.',
      zh: '派遣机库中全部4艘旗舰战机进入星海实战。'
    },
    metric: 'ships_deployed',
    target: 4,
    reward: 600,
    accentColor: '#38bdf8',
    themeBg: 'radial-gradient(circle at 50% 30%, rgba(56, 189, 248, 0.25), transparent 70%)',
    iconEmoji: '⚓',
    avatarSvg: `
      <svg viewBox="0 0 120 120" class="ach-avatar-svg">
        <circle cx="60" cy="60" r="50" fill="rgba(56,189,248,0.08)" stroke="#38bdf8" stroke-width="2"/>
        <!-- Captain with K8s Wheel -->
        <circle cx="60" cy="60" r="24" fill="none" stroke="#38bdf8" stroke-width="4"/>
        <line x1="60" y1="28" x2="60" y2="92" stroke="#38bdf8" stroke-width="3"/>
        <line x1="28" y1="60" x2="92" y2="60" stroke="#38bdf8" stroke-width="3"/>
        <line x1="38" y1="38" x2="82" y2="82" stroke="#38bdf8" stroke-width="3"/>
        <line x1="38" y1="82" x2="82" y2="38" stroke="#38bdf8" stroke-width="3"/>
        <circle cx="60" cy="60" r="8" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/>
      </svg>
    `
  },

  // 5. Clusteroid Miner
  {
    id: 'clusteroid',
    title: { ru: 'Кластероид', en: 'Clusteroid Miner', es: 'Clasteroide', zh: '集群采矿专家' },
    category: { ru: 'CKA + 6 MOCK-ВАРИАНТОВ', en: 'CKA + CLUSTER MINING', es: 'CKA + CLÚSTER EXTREMO', zh: 'CKA集群实战考核' },
    desc: {
      ru: 'Расколоть 30 крипто-астероидов и собрать их энергоресурсные ядра.',
      en: 'Shatter 30 cryptoid asteroids and harvest their raw energy cores.',
      es: 'Destruye 30 asteroides de plasma y recoge sus núcleos.',
      zh: '击碎30颗暗物质小行星并提炼其高能核心。'
    },
    metric: 'asteroids_mined',
    target: 30,
    reward: 450,
    accentColor: '#f59e0b',
    themeBg: 'radial-gradient(circle at 50% 30%, rgba(245, 158, 11, 0.25), transparent 70%)',
    iconEmoji: '☄️',
    avatarSvg: `
      <svg viewBox="0 0 120 120" class="ach-avatar-svg">
        <circle cx="60" cy="60" r="50" fill="rgba(245,158,11,0.08)" stroke="#f59e0b" stroke-width="2"/>
        <!-- Golden Crystal Asteroid with glow -->
        <polygon points="60,25 85,45 80,85 50,95 30,70 38,40" fill="#2d1c03" stroke="#f59e0b" stroke-width="2.5"/>
        <line x1="60" y1="25" x2="60" y2="70" stroke="#fde047" stroke-width="1.5"/>
        <line x1="85" y1="45" x2="60" y2="70" stroke="#fde047" stroke-width="1.5"/>
        <line x1="38" y1="40" x2="60" y2="70" stroke="#fde047" stroke-width="1.5"/>
        <line x1="50" y1="95" x2="60" y2="70" stroke="#fde047" stroke-width="1.5"/>
      </svg>
    `
  },

  // 6. Containerizer
  {
    id: 'containerizer',
    title: { ru: 'Контейнеризатор', en: 'Containerizer', es: 'Contenedorizador', zh: '容器编排先锋' },
    category: { ru: 'DOCKER + COMPOSE', en: 'DOCKER + COMPOSE', es: 'DOCKER + CONTAINERS', zh: 'DOCKER容器构建' },
    desc: {
      ru: 'Разорвать 15 лазерных координатных сеток Матричных Ткачей до замыкания узлов.',
      en: 'Sever 15 laser coordination webs spawned by Matrix Weavers.',
      es: 'Corta 15 redes láser enemigas antes de que se sincronicen.',
      zh: '在矩阵编织者连线闭合前切断15条协同激光网。'
    },
    metric: 'matrix_tethers_broken',
    target: 15,
    reward: 450,
    accentColor: '#3b82f6',
    themeBg: 'radial-gradient(circle at 50% 30%, rgba(59, 130, 246, 0.25), transparent 70%)',
    iconEmoji: '🐳',
    avatarSvg: `
      <svg viewBox="0 0 120 120" class="ach-avatar-svg">
        <circle cx="60" cy="60" r="50" fill="rgba(59,130,246,0.08)" stroke="#3b82f6" stroke-width="2"/>
        <!-- Cyber Whale carrying container boxes -->
        <rect x="42" y="42" width="10" height="8" fill="#1e3a8a" stroke="#60a5fa" stroke-width="1.5"/>
        <rect x="54" y="42" width="10" height="8" fill="#1e3a8a" stroke="#60a5fa" stroke-width="1.5"/>
        <rect x="66" y="42" width="10" height="8" fill="#1e3a8a" stroke="#60a5fa" stroke-width="1.5"/>
        <rect x="48" y="32" width="10" height="8" fill="#1e3a8a" stroke="#60a5fa" stroke-width="1.5"/>
        <rect x="60" y="32" width="10" height="8" fill="#1e3a8a" stroke="#60a5fa" stroke-width="1.5"/>
        <path d="M30 65 Q60 85 90 65 Q95 55 85 52 L35 52 Z" fill="#2563eb" stroke="#93c5fd" stroke-width="2"/>
        <circle cx="40" cy="60" r="2.5" fill="#fff"/>
      </svg>
    `
  },

  // 7. Hipster with Speedometer
  {
    id: 'hipster_speed',
    title: { ru: 'Хипстер с GitLab', en: 'GitLab Speedster', es: 'Hipster con GitLab', zh: '极速代码漫游者' },
    category: { ru: 'GIT + SPEED DRIFT', en: 'GIT + CI/CD PIPELINES', es: 'GIT + PIPELINE TURBO', zh: 'GIT极速流式交付' },
    desc: {
      ru: 'Выполнить 60 идеальных фазовых рывков сквозь вражеский огонь без единой царапины.',
      en: 'Execute 60 phase shift dashes directly through hostile bullet patterns.',
      es: 'Ejecuta 60 impulsos de fase a través del fuego enemigo.',
      zh: '施展60次精准相位冲刺穿透敌舰弹幕。'
    },
    metric: 'phase_dashes',
    target: 60,
    reward: 350,
    accentColor: '#f97316',
    themeBg: 'radial-gradient(circle at 50% 30%, rgba(249, 115, 22, 0.25), transparent 70%)',
    iconEmoji: '🦊',
    avatarSvg: `
      <svg viewBox="0 0 120 120" class="ach-avatar-svg">
        <circle cx="60" cy="60" r="50" fill="rgba(249,115,22,0.08)" stroke="#f97316" stroke-width="2"/>
        <!-- Speed Trails & GitLab Tanuki Geometric Shape -->
        <polygon points="60,30 75,55 60,75 45,55" fill="#ea580c" stroke="#fed7aa" stroke-width="2"/>
        <polygon points="60,30 45,55 30,55" fill="#f97316"/>
        <polygon points="60,30 75,55 90,55" fill="#f97316"/>
        <polygon points="45,55 60,75 30,55" fill="#c2410c"/>
        <polygon points="75,55 60,75 90,55" fill="#c2410c"/>
        <line x1="20" y1="85" x2="100" y2="85" stroke="#f97316" stroke-width="2" stroke-dasharray="8 4"/>
      </svg>
    `
  },

  // 8. Playbooker
  {
    id: 'playbooker',
    title: { ru: 'Плейбукер', en: 'Playbook Crafter', es: 'Playbooker', zh: '剧本军火大师' },
    category: { ru: 'ANSIBLE + WEAPONS', en: 'ANSIBLE + WEAPON SYNERGIES', es: 'ANSIBLE + SINFONÍA', zh: 'ANSIBLE自动化军械' },
    desc: {
      ru: 'Создать 3 легендарные эволюции оружия максимального 5-го уровня.',
      en: 'Forge 3 max-tier Legendary Weapon Evolutions with matching passive modules.',
      es: 'Forja 3 evoluciones legendarias de armas nivel 5.',
      zh: '合成3种搭配被动模块的5阶传奇终极武器。'
    },
    metric: 'evolutions_crafted',
    target: 3,
    reward: 500,
    accentColor: '#ec4899',
    themeBg: 'radial-gradient(circle at 50% 30%, rgba(236, 72, 153, 0.25), transparent 70%)',
    iconEmoji: '📜',
    avatarSvg: `
      <svg viewBox="0 0 120 120" class="ach-avatar-svg">
        <circle cx="60" cy="60" r="50" fill="rgba(236,72,153,0.08)" stroke="#ec4899" stroke-width="2"/>
        <!-- Ansible Futuristic Red Tablet -->
        <rect x="40" y="30" width="40" height="60" rx="4" fill="#18181b" stroke="#ec4899" stroke-width="2"/>
        <circle cx="60" cy="55" r="14" fill="none" stroke="#ec4899" stroke-width="3"/>
        <path d="M52 64 L60 46 L68 64 M55 58 L65 58" stroke="#f472b6" stroke-width="2" fill="none"/>
        <rect x="46" y="76" width="28" height="4" rx="2" fill="#ec4899"/>
      </svg>
    `
  },

  // 9. Site Reliability Engineering
  {
    id: 'sre_pilot',
    title: { ru: 'Site Reliability Engineering', en: 'Site Reliability Pilot', es: 'Ingeniero de Confiabilidad', zh: '99.999%高可用星舰' },
    category: { ru: 'TROUBLESHOOTING 99.999% SLA', en: 'UPTIME 99.999% SLA', es: 'ALTA DISPONIBILIDAD', zh: 'SRE全天候在线SLA' },
    desc: {
      ru: 'Выжить в непрерывном бою более 8 минут без критического падения корпуса.',
      en: 'Maintain active combat uptime for over 8 minutes in a single sortie.',
      es: 'Sobrevive más de 8 minutos continuos sin ser destruido.',
      zh: '在单次作战巡航中持续交火存活超过8分钟。'
    },
    metric: 'survival_time_sec',
    target: 480, // 8 minutes = 480 seconds
    reward: 700,
    accentColor: '#10b981',
    themeBg: 'radial-gradient(circle at 50% 30%, rgba(16, 185, 129, 0.25), transparent 70%)',
    iconEmoji: '🛡️',
    avatarSvg: `
      <svg viewBox="0 0 120 120" class="ach-avatar-svg">
        <circle cx="60" cy="60" r="50" fill="rgba(16,185,129,0.08)" stroke="#10b981" stroke-width="2"/>
        <!-- Shield with glowing 99.999% uptime pulse -->
        <polygon points="60,25 85,38 85,70 60,95 35,70 35,38" fill="#064e3b" stroke="#10b981" stroke-width="2.5"/>
        <polyline points="48,60 56,68 74,48" stroke="#6ee7b7" stroke-width="3" fill="none"/>
      </svg>
    `
  },

  // 10. Cyberstronaut (CKS)
  {
    id: 'cyberstronaut',
    title: { ru: 'Куберстранавт', en: 'Kuberstronaut CKS', es: 'Cuberstronauta', zh: '星云安防宇航员' },
    category: { ru: 'CKS + 6 MOCK-ВАРИАНТОВ', en: 'CKS + HARDENED SHIELDS', es: 'CKS + SEGURIDAD NUBE', zh: 'CKS高级云安全认证' },
    desc: {
      ru: 'Вырваться из 10 гравитационных воронок Гравитонных Ткачей в Горизонте Событий.',
      en: 'Break free from 10 graviton singularities in the Event Horizon sector.',
      es: 'Escapa de 10 singularidades gravitatorias en el horizonte de sucesos.',
      zh: '在事件视界星区成功挣脱10次引力编织者的黑洞漩涡。'
    },
    metric: 'gravitons_escaped',
    target: 10,
    reward: 500,
    accentColor: '#8b5cf6',
    themeBg: 'radial-gradient(circle at 50% 30%, rgba(139, 92, 246, 0.25), transparent 70%)',
    iconEmoji: '👨‍🚀',
    avatarSvg: `
      <svg viewBox="0 0 120 120" class="ach-avatar-svg">
        <circle cx="60" cy="60" r="50" fill="rgba(139,92,246,0.08)" stroke="#8b5cf6" stroke-width="2"/>
        <!-- Astronaut Helmet with purple reflection -->
        <circle cx="60" cy="58" r="28" fill="#1e1b4b" stroke="#c084fc" stroke-width="2.5"/>
        <path d="M42 58 Q60 42 78 58 Q60 74 42 58" fill="#581c87" stroke="#a855f7" stroke-width="2"/>
        <ellipse cx="60" cy="56" rx="8" ry="4" fill="#e9d5ff" opacity="0.7"/>
        <rect x="48" y="86" width="24" height="12" rx="4" fill="#312e81" stroke="#8b5cf6" stroke-width="1.5"/>
      </svg>
    `
  },

  // 11. Abyss Exterminator (Bio-Void)
  {
    id: 'abyss_cleaner',
    title: { ru: 'Дезинфектор Бездны', en: 'Bio-Void Purifier', es: 'Purificador del Abismo', zh: '深渊生物消毒官' },
    category: { ru: 'БИО-СЕКТОР СЦИЛЛЫ', en: 'SCYLLA BIO-VOID INFESTATION', es: 'BIO-VACÍO DE ESCILA', zh: '斯库拉虫群净化' },
    desc: {
      ru: 'Стряхнуть или сжечь 25 хитиновых био-пиявок паразитов в секторе II.',
      en: 'Burn or shake off 25 bio-leech parasites attached to your hull.',
      es: 'Destruye 25 parásitos bio-sanguijuelas adheridos a tu nave.',
      zh: '甩脱并消灭25只附着于机体护甲上的生化寄生幼虫。'
    },
    metric: 'leeches_purged',
    target: 25,
    reward: 400,
    accentColor: '#10b981',
    themeBg: 'radial-gradient(circle at 50% 30%, rgba(16, 185, 129, 0.25), transparent 70%)',
    iconEmoji: '🧪',
    avatarSvg: `
      <svg viewBox="0 0 120 120" class="ach-avatar-svg">
        <circle cx="60" cy="60" r="50" fill="rgba(16,185,129,0.08)" stroke="#10b981" stroke-width="2"/>
        <!-- Chitin parasite being vaporized -->
        <ellipse cx="60" cy="60" rx="18" ry="26" fill="#064e3b" stroke="#10b981" stroke-width="2"/>
        <path d="M42 45 Q30 40 25 35 M78 45 Q90 40 95 35 M42 75 Q30 80 25 85 M78 75 Q90 80 95 85" stroke="#34d399" stroke-width="2" fill="none"/>
        <circle cx="54" cy="50" r="3" fill="#fbbf24"/>
        <circle cx="66" cy="50" r="3" fill="#fbbf24"/>
      </svg>
    `
  },

  // 12. Solar Corsair
  {
    id: 'solar_corsair',
    title: { ru: 'Солнечный Корсар', en: 'Solar Storm Corsair', es: 'Corsario Solar', zh: '太阳风暴游侠' },
    category: { ru: 'СОЛНЕЧНЫЙ ШТОРМ', en: 'SOLAR FLARE INFERNO', es: 'TORMENTA SOLAR', zh: '太阳耀斑炼狱' },
    desc: {
      ru: 'Разбить 10 бронированных Солнечных Носорогов прямо во время их огненного тарана.',
      en: 'Shatter 10 heavy Solar Ram cruisers mid-charge before they collide.',
      es: 'Destruye 10 arietes solares durante su embestida.',
      zh: '在10艘重装太阳撞角舰发动炽热冲撞时将其正面拦截摧毁。'
    },
    metric: 'solar_rams_broken',
    target: 10,
    reward: 450,
    accentColor: '#ef4444',
    themeBg: 'radial-gradient(circle at 50% 30%, rgba(239, 68, 68, 0.25), transparent 70%)',
    iconEmoji: '🔥',
    avatarSvg: `
      <svg viewBox="0 0 120 120" class="ach-avatar-svg">
        <circle cx="60" cy="60" r="50" fill="rgba(239,68,68,0.08)" stroke="#ef4444" stroke-width="2"/>
        <!-- Burning Ram Horns -->
        <polygon points="60,25 85,55 75,85 45,85 35,55" fill="#450a0a" stroke="#ef4444" stroke-width="2.5"/>
        <path d="M60 30 Q70 50 60 70 Q50 50 60 30" fill="#f97316"/>
        <circle cx="60" cy="50" r="4" fill="#fef08a"/>
      </svg>
    `
  },

  // 13. Cryo Demolitionist
  {
    id: 'cryo_sapper',
    title: { ru: 'Крио-Сапер', en: 'Cryo-Strider Sapper', es: 'Zapador Criogénico', zh: '极寒工兵专家' },
    category: { ru: 'АБСОЛЮТНЫЙ НОЛЬ', en: 'ABSOLUTE ZERO SECTOR', es: 'CERO ABSOLUTO', zh: '绝对零度星区' },
    desc: {
      ru: 'Разрушить 15 Крио-Шагоходов и нейтрализовать их ледяные минные поля.',
      en: 'Vaporize 15 Cryo-Striders and disarm their sub-zero slowing fields.',
      es: 'Elimina 15 caminantes de hielo y desactiva sus minas de estasis.',
      zh: '消灭15架极寒步进者并清除其散布的绝对零度减速力场。'
    },
    metric: 'cryo_striders_broken',
    target: 15,
    reward: 450,
    accentColor: '#06b6d4',
    themeBg: 'radial-gradient(circle at 50% 30%, rgba(6, 182, 212, 0.25), transparent 70%)',
    iconEmoji: '❄️',
    avatarSvg: `
      <svg viewBox="0 0 120 120" class="ach-avatar-svg">
        <circle cx="60" cy="60" r="50" fill="rgba(6,182,212,0.08)" stroke="#06b6d4" stroke-width="2"/>
        <!-- Ice crystal diamond -->
        <polygon points="60,20 85,60 60,100 35,60" fill="#083344" stroke="#06b6d4" stroke-width="2.5"/>
        <line x1="60" y1="20" x2="60" y2="100" stroke="#67e8f9" stroke-width="2"/>
        <line x1="35" y1="60" x2="85" y2="60" stroke="#67e8f9" stroke-width="2"/>
      </svg>
    `
  },

  // 14. Hyper Velocity Combo
  {
    id: 'combo_god',
    title: { ru: 'Комбо-Бог', en: 'Hyper Velocity God', es: 'Dios del Combo', zh: '连击之神' },
    category: { ru: 'ТОЧНОСТЬ И РЕФЛЕКСЫ', en: 'SYNAPSE OVERCLOCK', es: 'VELOCIDAD SUPREMA', zh: '神经极速超频' },
    desc: {
      ru: 'Достигнуть множителя комбо 50x в яростном непрерывном сражении.',
      en: 'Push your combo multiplier all the way to 50x without dropping the streak.',
      es: 'Alcanza un multiplicador de combo de 50x en combate continuo.',
      zh: '在激战中不中断连击将连击倍率推升至50x。'
    },
    metric: 'max_combo',
    target: 50,
    reward: 600,
    accentColor: '#eab308',
    themeBg: 'radial-gradient(circle at 50% 30%, rgba(234, 179, 8, 0.25), transparent 70%)',
    iconEmoji: '⚡',
    avatarSvg: `
      <svg viewBox="0 0 120 120" class="ach-avatar-svg">
        <circle cx="60" cy="60" r="50" fill="rgba(234,179,8,0.08)" stroke="#eab308" stroke-width="2"/>
        <!-- Twin lightning bolts -->
        <polygon points="65,20 40,65 58,65 48,100 85,50 64,50" fill="#713f12" stroke="#eab308" stroke-width="2.5"/>
        <text x="60" y="65" font-size="12" font-weight="900" text-anchor="middle" fill="#fff" font-family="'Orbitron', sans-serif">50X</text>
      </svg>
    `
  },

  // 15. Overdrive Singularity
  {
    id: 'overdrive_master',
    title: { ru: 'Овердрайв-Мастер', en: 'Overdrive Singularity', es: 'Maestro del Overdrive', zh: '超频奇点宗师' },
    category: { ru: 'КВАНТОВЫЙ ВСПЛЕСК', en: 'QUANTUM PROTOCOL 2.0', es: 'SOBRECARGA PURA', zh: '量子协议大招爆发' },
    desc: {
      ru: 'Активировать протокол Overdrive 5 раз за одну боевую вылазку.',
      en: 'Unleash the ultimate Overdrive protocol 5 times during a single run.',
      es: 'Activa el modo Overdrive 5 veces durante una misma partida.',
      zh: '在同一局作战巡航中释放5次超频终极爆发。'
    },
    metric: 'overdrive_triggers',
    target: 5,
    reward: 550,
    accentColor: '#d946ef',
    themeBg: 'radial-gradient(circle at 50% 30%, rgba(217, 70, 239, 0.25), transparent 70%)',
    iconEmoji: '🌟',
    avatarSvg: `
      <svg viewBox="0 0 120 120" class="ach-avatar-svg">
        <circle cx="60" cy="60" r="50" fill="rgba(217,70,239,0.08)" stroke="#d946ef" stroke-width="2"/>
        <!-- Pulsing Supernova Star -->
        <circle cx="60" cy="60" r="16" fill="#701a75" stroke="#d946ef" stroke-width="3"/>
        <polygon points="60,20 65,50 95,60 65,70 60,100 55,70 25,60 55,50" fill="#f43f5e" opacity="0.8"/>
        <circle cx="60" cy="60" r="6" fill="#fdf4ff"/>
      </svg>
    `
  },

  // 16. Galaxy Emperor
  {
    id: 'galaxy_emperor',
    title: { ru: 'Император Галактики', en: 'Galaxy Emperor', es: 'Emperador Galáctico', zh: '银河主宰霸主' },
    category: { ru: 'ЛЕГЕНДАРНЫЙ ПРЕСТИЖ', en: 'HALL OF FAME TOP GUN', es: 'TOP 1 DEL SALÓN', zh: '名人堂至尊榜首' },
    desc: {
      ru: 'Набрать более 150 000 боевых очков и занять высшую ступень Зала Славы.',
      en: 'Accumulate over 150,000 score in one sortie and claim Hall of Fame glory.',
      es: 'Consigue más de 150,000 puntos y domina el salón de la fama.',
      zh: '在单局巡航中斩获超过150,000作战积分，荣登银河至尊榜。'
    },
    metric: 'high_score',
    target: 150000,
    reward: 1000,
    accentColor: '#ffd700',
    themeBg: 'radial-gradient(circle at 50% 30%, rgba(255, 215, 0, 0.3), transparent 70%)',
    iconEmoji: '👑',
    avatarSvg: `
      <svg viewBox="0 0 120 120" class="ach-avatar-svg">
        <circle cx="60" cy="60" r="50" fill="rgba(255,215,0,0.1)" stroke="#ffd700" stroke-width="2.5"/>
        <!-- Golden Cyber Crown -->
        <polygon points="35,75 85,75 90,45 75,55 60,35 45,55 30,45" fill="#78350f" stroke="#ffd700" stroke-width="3"/>
        <circle cx="30" cy="45" r="4" fill="#00f3ff"/>
        <circle cx="60" cy="35" r="5" fill="#ff0055"/>
        <circle cx="90" cy="45" r="4" fill="#00f3ff"/>
        <rect x="42" y="68" width="36" height="4" rx="2" fill="#fef08a"/>
      </svg>
    `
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
    try {
      const raw = localStorage.getItem(this.storageKey);
      if (raw) {
        return JSON.parse(raw);
      }
    } catch (e) {
      console.warn('Failed to load achievements state', e);
    }

    // Default initialization
    const initial = {};
    ACHIEVEMENTS_COLLECTION.forEach((ach) => {
      initial[ach.id] = {
        current: 0,
        unlocked: false,
        seen: true, // initial state is seen so it only glows when genuinely earned!
        claimed: false,
        unlockedAt: null
      };
    });
    return initial;
  }

  saveState() {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.state));
    } catch (e) {
      console.warn('Failed to save achievements state', e);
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
    return Object.values(this.state).filter(item => item.unlocked).length;
  }

  // Count of in-progress achievements
  getInProgressCount() {
    return Object.values(this.state).filter(item => !item.unlocked && item.current > 0).length;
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

  // Claim plasma credit reward
  claimReward(achId) {
    const ach = ACHIEVEMENTS_COLLECTION.find(a => a.id === achId);
    if (!ach) return;

    const item = this.state[achId];
    if (!item || !item.unlocked || item.claimed) return;

    item.claimed = true;
    item.seen = true;
    this.saveState();

    // Credit reward to pilot balance
    if (window.authManager) {
      window.authManager.addCredits(ach.reward);
    } else {
      const cur = parseInt(localStorage.getItem('neon_pilot_credits') || '0', 10);
      localStorage.setItem('neon_pilot_credits', cur + ach.reward);
    }

    // Sound effect
    if (window.soundEngine) {
      window.soundEngine.playLevelUp();
    }

    // Refresh modal and menu badges
    this.updateNotificationBadge();
    this.renderUI();
  }

  // Elegant in-game slide-in toast notification
  showToast(ach) {
    const locale = this.getLocale();
    const title = ach.title[locale] || ach.title.en;
    const category = ach.category[locale] || ach.category.en;

    const toast = document.createElement('div');
    toast.className = 'ach-toast-container';
    toast.style.borderColor = ach.accentColor;
    toast.innerHTML = `
      <div class="ach-toast-icon" style="background: ${ach.accentColor}22; border-color: ${ach.accentColor};">
        ${ach.iconEmoji}
      </div>
      <div class="ach-toast-content">
        <div class="ach-toast-tag" style="color: ${ach.accentColor};">⚡ ${category} • 100%</div>
        <div class="ach-toast-title">🏆 ${title}</div>
        <div class="ach-toast-reward">НАГРАДА: +${ach.reward} 💎 ПЛАЗМЫ</div>
      </div>
    `;

    document.body.appendChild(toast);

    // Audio chime
    if (window.soundEngine) {
      window.soundEngine.playLevelUp();
    }

    // Slide in
    requestAnimationFrame(() => {
      toast.classList.add('visible');
    });

    // Auto remove after 4.5 seconds
    setTimeout(() => {
      toast.classList.remove('visible');
      setTimeout(() => toast.remove(), 400);
    }, 4500);
  }

  // Render the full modal matching user's screenshot layout
  renderUI() {
    const grid = document.getElementById('achievementsCardsGrid');
    if (!grid) return;

    const locale = this.getLocale();
    grid.innerHTML = '';

    // Update header stats matching screenshot
    const startedEl = document.getElementById('achStatStarted');
    const collectedEl = document.getElementById('achStatCollected');
    const claimableEl = document.getElementById('achStatClaimable');

    const total = ACHIEVEMENTS_COLLECTION.length;
    const inProgress = this.getInProgressCount();
    const collected = this.getUnlockedCount();
    const claimableCount = Object.keys(this.state).filter(id => this.state[id].unlocked && !this.state[id].claimed).length;

    if (startedEl) startedEl.textContent = `${inProgress}/${total}`;
    if (collectedEl) collectedEl.textContent = `${collected}/${total}`;
    if (claimableEl) claimableEl.textContent = `${claimableCount}`;

    ACHIEVEMENTS_COLLECTION.forEach((ach) => {
      const item = this.state[ach.id] || { current: 0, unlocked: false, seen: true, claimed: false };
      const pct = Math.min(100, Math.floor((item.current / ach.target) * 100));

      const title = ach.title[locale] || ach.title.en;
      const category = ach.category[locale] || ach.category.en;
      const desc = ach.desc[locale] || ach.desc.en;

      // Is it unseen (freshly unlocked and uninspected)?
      const isUnseenGlow = item.unlocked && !item.seen;

      const card = document.createElement('div');
      card.className = `ach-card ${item.unlocked ? 'unlocked' : ''} ${isUnseenGlow ? 'ach-card-unseen-glow' : ''}`;
      card.style.setProperty('--card-accent', ach.accentColor);

      // Card Inner Markup matching reference image
      card.innerHTML = `
        <div class="ach-card-header" style="background: ${ach.themeBg};">
          <div class="ach-card-art">
            ${ach.avatarSvg}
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
              !item.unlocked
                ? `<div class="ach-btn-status locked">🔒 В ПРОЦЕССЕ</div>`
                : (!item.claimed
                    ? `<button class="ach-claim-btn" data-ach="${ach.id}">💎 ЗАБРАТЬ +${ach.reward}</button>`
                    : `<div class="ach-btn-status claimed">✓ НАГРАДА ПОЛУЧЕНА</div>`
                  )
            }
          </div>
        </div>
      `;

      // Claim button handler
      const claimBtn = card.querySelector('.ach-claim-btn');
      if (claimBtn) {
        claimBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.claimReward(ach.id);
        });
      }

      grid.appendChild(card);
    });
  }
}

// Global Singleton Registry
window.achievementsManager = new AchievementsManager();
