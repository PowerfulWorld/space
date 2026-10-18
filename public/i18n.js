// ============================================================================
// NEON OVERDRIVE // INTERNATIONALIZATION (i18n) & MULTI-CURRENCY ENGINE
// Supports: RU (Русский), EN (English), ES (Español), ZH (中文)
// Currencies: USD ($), EUR (€), RUB (₽), Telegram Stars (⭐)
// ============================================================================

const I18N_LOCALES = {
  ru: {
    // Mode badges
    modeCommercial: '🌐 КОММЕРЧЕСКАЯ ВЕРСИЯ',
    modeSandbox: '🛠️ РЕЖИМ СОЗДАТЕЛЯ (ПЕСОЧНИЦА)',
    modeSandboxNotice: 'ВСЁ ОТКРЫТО • ТОЛЬКО NPC И БОССЫ',
    modeCommercialNotice: 'ОФИЦИАЛЬНАЯ ВЕРСИЯ • ОБЛАЧНОЕ СОХРАНЕНИЕ',

    // Bridge Deck & Brand
    gameTitle: 'NEON OVERDRIVE',
    gameSubtitle: 'CYBER SURVIVOR 2088',
    headerSectorOps: 'ОПЕРАЦИИ В СЕКТОРАХ ГАЛАКТИКИ',
    targetSectorLabel: 'ЦЕЛЕВОЙ СЕКТОР:',
    previewTitle: 'ЗАДАЧИ И ДИРЕКТИВЫ СЕКТОРА',
    directiveDrones: '🎯 Перехват дронов противника (60)',
    directiveCrystals: '💎 Сбор плазменных энергокристаллов (250)',
    directiveBoss: '⚠️ Нейтрализация босса сектора',
    btnQuickLaunchMain: 'В БОЙ',
    btnQuickLaunchSub: 'НАЧАТЬ ВЫЛЕТ В ГИПЕРПРОСТРАНСТВО',
    resumeCombatSortie: 'ВЕРНУТЬСЯ В БОЙ',
    resumeSortieSub: 'ПРОДОЛЖИТЬ АКТИВНОЕ СРАЖЕНИЕ',
    headerActiveChassis: 'АКТИВНЫЙ БОЕВОЙ КОРПУС',
    specSpeed: 'СКОРОСТЬ',
    specHp: 'КОРПУС HP',
    specCrit: 'КРИТ',
    specDash: 'РЫВКИ',
    specPerk: 'ОСОБЕННОСТЬ КОРПУСА',
    specUltimate: 'СВЕРХСПОСОБНОСТЬ',
    btnOpenHangar: '🚀 ОТКРЫТЬ АНГАР КОРАБЛЕЙ',

    // Bottom Navigation Bar
    cmdHangar: '🚀 АНГАР',
    cmdTechLab: '🧬 ТЕХ-ЛАБОРАТОРИЯ',
    cmdShop: '🛒 КИБЕР-МАГАЗИН',
    cmdEquipment: '🛡️ ДОК СНАРЯЖЕНИЯ',
    cmdAchievements: '🏆 ДОСТИЖЕНИЯ',
    cmdRecords: '📊 РЕКОРДЫ ПИЛОТА',
    cmdSettings: '⚙️ НАСТРОЙКИ',
    cmdGuide: '⚡ СИНЕРГИИ И ГАЙД',

    // Modals
    close: 'ЗАКРЫТЬ',
    backToMenu: 'ВЕРНУТЬСЯ В МЕНЮ',
    tapToLaunch: '⚡ НАЖМИТЕ В ЛЮБОМ МЕСТЕ ДЛЯ СТАРТА ⚡',
    btnFullscreen: '⛶',
    ariaGuideTitle: 'Бортовой ассистент A.R.I.A. • Инструктаж',
    rotateTitle: 'ПОВЕРНИТЕ УСТРОЙСТВО',
    rotateDesc: 'Пожалуйста, поверните смартфон или планшет горизонтально.',
    rotateSub: 'ОПТИМИЗИРОВАНО ДЛЯ ШИРОКОФОРМАТНЫХ БОЕВ',
    victoryTitle: 'ПОБЕДА • НЕКСУС ОСВОБОЖДЕН',
    defeatTitle: 'ПОРАЖЕНИЕ • КОРПУС УНИЧТОЖЕН',
    switchModeBtn: '🛠️ РЕЖИМ ПЕСОЧНИЦЫ',
    switchCommercialBtn: '🌐 КОММЕРЧЕСКИЙ РЕЖИМ',

    // Settings
    settingsTitle: '⚙️ ТАКТИЧЕСКИЕ НАСТРОЙКИ',
    settingsSub: 'КОНФИГУРАЦИЯ ГРАФИКИ, ЗВУКА И УПРАВЛЕНИЯ',
    settingsGraphics: '🖥️ ГРАФИКА И ДИСПЛЕЙ',
    settingsAudio: '🔊 АУДИО СИНТЕЗАТОР',
    settingsControls: '🕹️ УПРАВЛЕНИЕ И ПРИЦЕЛ',
    settingLanguage: 'Язык интерфейса',
    settingBloom: 'Неоновое свечение (Bloom)',
    settingScanlines: 'CRT-сканлинии и виньетка',
    settingDynamicLights: 'Динамическое освещение',
    settingScreenShake: 'Тряска экрана при взрывах',
    settingDamageNumbers: 'Числа урона и критов',
    settingFps: 'Счетчик FPS в реальном времени',
    settingSoundtrack: 'Боевой саундтрек',
    musicAmbient: '🌌 Спокойный космический эмбиент (10 треков)',
    musicProcedural: '⚡ Процедурный Synthwave OST',
    musicPhonk: '👑 Chess Edit Phonk (Featured Video)',
    settingMasterVol: 'Общая громкость',
    settingMusicVol: 'Громкость музыки',
    settingSfxVol: 'Громкость эффектов',
    settingAutoAim: 'Помощь автоприцеливания',
    settingCrosshair: 'Стиль прицела мыши',
    settingMobileScale: 'Масштаб экрана',
    btnConfigureControls: '🎮 НАСТРОЙКА КЛАВИШ И ГЕЙМПАДА',
    btnSaveSettings: 'СОХРАНИТЬ',
    btnResetSettings: 'СБРОС ПО УМОЛЧАНИЮ',

    // Equipment Dock Modal
    equipmentTitle: '🛡️ ДОК СНАРЯЖЕНИЯ И МАТРИЦА МОДУЛЕЙ',
    equipmentSub: 'УСТАНАВЛИВАЙТЕ НАЙДЕННЫЕ ТЕХНОЛОГИИ И АРТЕФАКТЫ',
    equipmentInventory: 'ИНВЕНТАРЬ МОДУЛЕЙ:',
    slotPrimary: 'СЛОТ I: ОСНОВНОЕ ЯДРО',
    slotShield: 'СЛОТ II: ГЕНЕРАТОР ЩИТА',
    slotThruster: 'СЛОТ III: МАРШЕВЫЙ ДВИГАТЕЛЬ',
    slotTactical: 'СЛОТ IV: ТАКТИЧЕСКИЙ МОДУЛЬ',
    slotEmpty: 'СЛОТ ПУСТ',
    emptySlotPrompt: 'Выберите модуль из инвентаря справа для установки',
    sellValueLabel: 'Стоимость продажи:',
    btnEquip: 'ЭКИПИРОВАТЬ',
    btnUnequip: 'СНЯТЬ',
    btnSell: 'ПРОДАТЬ ЗА',

    // Hangar Modal
    hangarTitle: '🚀 АНГАР ЗВЕЗДОЛЕТОВ ПИЛОТА',
    hangarSub: 'ВЫБОР БОЕВОГО КРАФТА И КАСТОМИЗАЦИЯ КОРПУСА',
    btnSelectShip: 'ВЫБРАТЬ ЗВЕЗДОЛЕТ',
    shipSelected: 'АКТИВЕН ✓',
    shipLocked: 'ЗАКРЫТО',

    // Tech Lab Modal
    techLabTitle: '🧬 КВАНТОВАЯ ТЕХ-ЛАБОРАТОРИЯ',
    techLabSub: 'ПОСТОЯННЫЕ АПГРЕЙДЫ ХАРАКТЕРИСТИК ЗА ПЛАЗМА-КРЕДИТЫ',
    techUpgradeBtn: 'ПРОКАЧАТЬ',
    techMaxed: 'МАКС. УРОВЕНЬ',

    // Shop Modal
    shopTitle: '🛒 КИБЕРНЕТИЧЕСКИЙ АРСЕНАЛ',
    shopSubtitle: 'КАСТОМИЗАЦИЯ КОРПУСА И СТИЛЬ • БЕЗ PAY-TO-WIN',
    tabSkins: '🎨 СКИНЫ КОРПУСА',
    tabTrails: '⚡ ШЛЕЙФЫ ДВИГАТЕЛЕЙ',
    tabPass: '🎟️ КИБЕР-ПРОПУСК',
    tabCredits: '💎 ПЛАЗМА-КРЕДИТЫ',
    btnBuy: 'КУПИТЬ',
    btnEquipped: 'ЭКИПИРОВАНО ✓',
    checkoutSuccess: 'Оплата прошла успешно! Скин добавлен в ваш ангар.',
    currencyLabel: 'ВАЛЮТА:',

    // Achievements Modal
    achievementsTitle: '🏆 ДОСТИЖЕНИЯ И МИССИИ ПИЛОТА',
    achievementsSub: 'ВЫПОЛНЯЙТЕ БОЕВЫЕ ЗАДАЧИ И ЗАБИРАЙТЕ 💎 КРЕДИТЫ',
    btnClaimAll: 'ЗАБРАТЬ ВСЁ',
    achInProgress: 'В ПРОЦЕССЕ',
    achClaim: 'ЗАБРАТЬ НАГРАДУ',
    achCompleted: 'ВЫПОЛНЕНО ✓',

    // Pilot Records Modal
    recordsTitle: '📊 БОЕВОЕ ДОСЬЕ ПИЛОТА',
    recordsSub: 'ТЕЛЕМЕТРИЯ ВЫЛЕТОВ, РЕКОРДЫ И СТАТИСТИКА',
    statTotalKills: 'Всего уничтожено врагов:',
    statBossesDefeated: 'Боссов повержено:',
    statCreditsEarned: 'Заработано кредитов:',
    statMaxWave: 'Максимальная волна:',
    statBestScore: 'Лучший личный счет:',

    // Weapon Synergies Guide Modal
    synergiesTitle: '⚡ КОДЕКС ЭВОЛЮЦИИ И СИНЕРГИЙ ОРУЖИЯ',
    synergiesSub: 'ОРУЖИЕ (УР 5) + ПАССИВНЫЙ МОДУЛЬ = ЛЕГЕНДАРНАЯ ЭВОЛЮЦИЯ',
    synergiesDesc: 'Для синтеза ЛЕГЕНДАРНОЙ ЭВОЛЮЦИИ прокачайте оружие до 5 уровня и возьмите соответствующий пассивный модуль хотя бы 1 уровня:',
    controlsTitle: 'ТАКТИЧЕСКОЕ УПРАВЛЕНИЕ ПОЛЕТОМ',
    controlsBody: 'WASD / Стрелки: Движение корабля<br>Мышь: Прицеливание (или включите автоприцел)<br>ПРОБЕЛ / ПКМ: Фазовый рывок (Dash с неуязвимостью)<br>Кнопка [E] / [F]: Режим OVERDRIVE<br>ESC / P: Тактическая пауза<br>Геймпад: Полная поддержка любого контроллера Xbox / PlayStation!',

    // HUD & In-Game
    hullIntegrity: 'ПРОЧНОСТЬ КОРПУСА',
    overdrive: 'ПЕРЕГРУЗКА',
    overdriveReady: 'НАЖМИТЕ [E]',
    controlsHint: 'WASD: ДВИЖЕНИЕ | ПРОБЕЛ / ПКМ: РЫВОК | E: OVERDRIVE | ESC: ПАУЗА',
    expMatrix: 'МАТРИЦА ОПЫТА',
    kills: 'УНИЧТОЖЕНО',
    time: 'ВРЕМЯ',
    wave: 'ВОЛНА',
    levelUpTitle: 'КВАНТОВАЯ МАТРИЦА УЛУЧШЕНИЙ',
    levelUpSub: 'ВЫБЕРИТЕ ТАКТИЧЕСКОЕ УЛУЧШЕНИЕ КОРПУСА',
    pauseTitle: 'ТАКТИЧЕСКАЯ ПАУЗА',
    btnResume: 'ПРОДОЛЖИТЬ ВЫЛЕТ',
    btnAbort: 'ПРЕРВАТЬ ВЫЛЕТ',
    gameOverStats: 'ТЕЛЕМЕТРИЯ БОЕВОГО ВЫЛЕТА',
    btnRetry: 'ПОВТОРИТЬ ВЫЛЕТ',
    btnHangar: 'ВЕРНУТЬСЯ В АНГАР',
    personalBest: 'ЛИЧНЫЙ РЕКОРД',
    newPersonalRecord: 'НОВЫЙ ЛИЧНЫЙ РЕКОРД!'
  },

  en: {
    // Mode badges
    modeCommercial: '🌐 COMMERCIAL EDITION',
    modeSandbox: '🛠️ CREATOR TEST LAB',
    modeSandboxNotice: 'ALL UNLOCKED • NPC & BOSS TESTING',
    modeCommercialNotice: 'OFFICIAL EDITION • CLOUD SAVES',

    // Bridge Deck & Brand
    gameTitle: 'NEON OVERDRIVE',
    gameSubtitle: 'CYBER SURVIVOR 2088',
    headerSectorOps: 'GALAXY SECTOR OPERATIONS',
    targetSectorLabel: 'TARGET SECTOR:',
    previewTitle: 'SECTOR DIRECTIVES & OBJECTIVES',
    directiveDrones: '🎯 Hostile Drones Interception (60)',
    directiveCrystals: '💎 Harvest Plasma Energy Crystals (250)',
    directiveBoss: '⚠️ Neutralize Sector Colossal Boss',
    btnQuickLaunchMain: 'ENGAGE SORTIE',
    btnQuickLaunchSub: 'COMMENCE HYPERSPACE COMBAT',
    resumeCombatSortie: 'RESUME SORTIE',
    resumeSortieSub: 'CONTINUE ACTIVE COMBAT',
    headerActiveChassis: 'ACTIVE COMBAT CHASSIS',
    specSpeed: 'SPEED',
    specHp: 'HULL HP',
    specCrit: 'CRIT',
    specDash: 'DASH',
    specPerk: 'CHASSIS PERK',
    specUltimate: 'ULTIMATE SYSTEM',
    btnOpenHangar: '🚀 OPEN SHIP HANGAR',

    // Bottom Navigation Bar
    cmdHangar: '🚀 HANGAR',
    cmdTechLab: '🧬 TECH LAB',
    cmdShop: '🛒 CYBER STORE',
    cmdEquipment: '🛡️ EQUIPMENT DOCK',
    cmdAchievements: '🏆 ACHIEVEMENTS',
    cmdRecords: '📊 PILOT RECORDS',
    cmdSettings: '⚙️ SETTINGS',
    cmdGuide: '⚡ SYNERGIES GUIDE',

    // Modals
    close: 'CLOSE',
    backToMenu: 'BACK TO MENU',
    tapToLaunch: '⚡ PRESS ANYWHERE TO LAUNCH ⚡',
    btnFullscreen: '⛶',
    ariaGuideTitle: 'A.R.I.A. Tactical Assistant • Guided Tour',
    rotateTitle: 'ROTATE YOUR DEVICE',
    rotateDesc: 'Please rotate your smartphone or tablet to landscape orientation.',
    rotateSub: 'OPTIMIZED FOR WIDESCREEN COMBAT FLIGHT',
    victoryTitle: 'VICTORY • NEXUS LIBERATED',
    defeatTitle: 'DEFEAT • SYSTEM OVERRIDE',
    switchModeBtn: '🛠️ SWITCH TO CREATOR SANDBOX',
    switchCommercialBtn: '🌐 SWITCH TO COMMERCIAL MODE',

    // Settings
    settingsTitle: '⚙️ TACTICAL SYSTEM SETTINGS',
    settingsSub: 'DISPLAY, AUDIO & CONTROLLER CONFIGURATION',
    settingsGraphics: '🖥️ GRAPHICS & DISPLAY',
    settingsAudio: '🔊 AUDIO SYNTHESIZER',
    settingsControls: '🕹️ CONTROLS & AIM',
    settingLanguage: 'Interface Language',
    settingBloom: 'Neon Bloom Glow',
    settingScanlines: 'CRT Scanlines & Vignette',
    settingDynamicLights: 'Dynamic Lighting Illumination',
    settingScreenShake: 'Screen Shake Trauma',
    settingDamageNumbers: 'Floating Damage Numbers',
    settingFps: 'Real-Time FPS Counter',
    settingSoundtrack: 'Combat Soundtrack',
    musicAmbient: '🌌 Space Ambient (10 Chill Tracks)',
    musicProcedural: '⚡ Procedural Synthwave OST',
    musicPhonk: '👑 Chess Edit Phonk (Featured Video)',
    settingMasterVol: 'Master Volume',
    settingMusicVol: 'Music Volume',
    settingSfxVol: 'SFX Volume',
    settingAutoAim: 'Auto-Aiming Assist',
    settingCrosshair: 'Mouse Crosshair Style',
    settingMobileScale: 'Mobile Viewport Scale',
    btnConfigureControls: '🎮 CONFIGURE KEYBOARD & GAMEPAD',
    btnSaveSettings: 'SAVE CONFIG',
    btnResetSettings: 'RESET TO DEFAULTS',

    // Equipment Dock Modal
    equipmentTitle: '🛡️ EQUIPMENT DOCK & LOADOUT MATRIX',
    equipmentSub: 'INSTALL RECOVERED ALIEN & CYBER TECH',
    equipmentInventory: 'MODULE INVENTORY:',
    slotPrimary: 'SLOT I: PRIMARY CORE',
    slotShield: 'SLOT II: SHIELD GENERATOR',
    slotThruster: 'SLOT III: ENGINE THRUSTER',
    slotTactical: 'SLOT IV: TACTICAL SUBSYSTEM',
    slotEmpty: 'SLOT EMPTY',
    emptySlotPrompt: 'Select a module from the inventory to equip',
    sellValueLabel: 'Sell Value:',
    btnEquip: 'EQUIP',
    btnUnequip: 'UNEQUIP',
    btnSell: 'SELL FOR',

    // Hangar Modal
    hangarTitle: '🚀 PILOT STARFIGHTER HANGAR',
    hangarSub: 'SELECT COMBAT VESSEL & CUSTOMIZE SKINS',
    btnSelectShip: 'SELECT STARFIGHTER',
    shipSelected: 'EQUIPPED ✓',
    shipLocked: 'LOCKED',

    // Tech Lab Modal
    techLabTitle: '🧬 QUANTUM TECH LAB',
    techLabSub: 'PERMANENT CHASSIS UPGRADES USING PLASMA CREDITS',
    techUpgradeBtn: 'UPGRADE',
    techMaxed: 'MAX RANK',

    // Shop Modal
    shopTitle: '🛒 CYBER ARSENAL & AESTHETICS',
    shopSubtitle: 'COSMETICS, SKINS & CUSTOMIZATION • ZERO PAY-TO-WIN',
    tabSkins: '🎨 SHIP SKINS',
    tabTrails: '⚡ ENGINE TRAILS',
    tabPass: '🎟️ CYBER PASS',
    tabCredits: '💎 PLASMA PACKS',
    btnBuy: 'PURCHASE',
    btnEquipped: 'EQUIPPED ✓',
    checkoutSuccess: 'Payment authorized! Skin delivered to your hangar.',
    currencyLabel: 'CURRENCY:',

    // Achievements Modal
    achievementsTitle: '🏆 PILOT ACHIEVEMENTS & MISSIONS',
    achievementsSub: 'COMPLETE COMBAT DIRECTIVES & HARVEST 💎 CREDITS',
    btnClaimAll: 'CLAIM ALL',
    achInProgress: 'IN PROGRESS',
    achClaim: 'CLAIM REWARD',
    achCompleted: 'COMPLETED ✓',

    // Pilot Records Modal
    recordsTitle: '📊 PILOT COMBAT DOSSIER',
    recordsSub: 'FLIGHT TELEMETRY, RECORDS & CAREER STATS',
    statTotalKills: 'Total Hostiles Neutralized:',
    statBossesDefeated: 'Colossal Bosses Vanquished:',
    statCreditsEarned: 'Total Plasma Credits Earned:',
    statMaxWave: 'Highest Combat Wave Reached:',
    statBestScore: 'Personal Best High Score:',

    // Weapon Synergies Guide Modal
    synergiesTitle: '⚡ WEAPON SYNERGIES & EVOLUTION CODEX',
    synergiesSub: 'MAX WEAPON (LV 5) + PASSIVE MODULE = LEGENDARY EVOLUTION',
    synergiesDesc: 'To synthesize a LEGENDARY EVOLUTION, upgrade a weapon to Level 5 and equip its corresponding Passive Module (Lv 1+):',
    controlsTitle: 'TACTICAL FLIGHT CONTROLS',
    controlsBody: 'WASD / Arrow Keys: Ship Propulsion<br>Mouse: Aim targeting (or enable Auto-Aim)<br>SPACE / Right Mouse Button: Phase Dash (Invulnerable Dodge)<br>[E] / [F] Key: Engage OVERDRIVE Protocol<br>ESC / P: Tactical Pause<br>Gamepad: Full native support for Xbox & PlayStation wireless controllers!',

    // HUD & In-Game
    hullIntegrity: 'HULL INTEGRITY',
    overdrive: 'OVERDRIVE',
    overdriveReady: 'PRESS [E]',
    controlsHint: 'WASD: MOVE | SPACE / RMB: DASH | E: OVERDRIVE | ESC: PAUSE',
    expMatrix: 'EXP MATRIX',
    kills: 'KILLS',
    time: 'TIME',
    wave: 'WAVE',
    levelUpTitle: 'QUANTUM UPGRADE MATRIX',
    levelUpSub: 'CHOOSE A TACTICAL ENHANCEMENT',
    pauseTitle: 'TACTICAL PAUSE',
    btnResume: 'RESUME SORTIE',
    btnAbort: 'ABORT SORTIE',
    gameOverStats: 'SORTIE PERFORMANCE TELEMETRY',
    btnRetry: 'DEPLOY AGAIN',
    btnHangar: 'RETURN TO HANGAR',
    personalBest: 'PERSONAL BEST',
    newPersonalRecord: 'NEW PERSONAL RECORD!'
  },

  es: {
    modeCommercial: '🌐 EDICIÓN COMERCIAL',
    modeSandbox: '🛠️ MODO CREADOR (SANDBOX)',
    modeSandboxNotice: 'TODO DESBLOQUEADO • MODO PRUEBA',
    modeCommercialNotice: 'EDICIÓN OFICIAL • GUARDADO EN NUBE',
    gameTitle: 'NEON OVERDRIVE',
    gameSubtitle: 'CYBER SURVIVOR 2088',
    headerSectorOps: 'OPERACIONES DE SECTOR',
    targetSectorLabel: 'SECTOR OBJETIVO:',
    previewTitle: 'DIRECTIVAS DE SECTOR',
    directiveDrones: '🎯 Drones hostiles (60)',
    directiveCrystals: '💎 Cristales de plasma (250)',
    directiveBoss: '⚠️ Neutralizar jefe colosal',
    btnQuickLaunchMain: 'DESPEGAR',
    btnQuickLaunchSub: 'INICIAR COMBATE HIPERESPACIAL',
    resumeCombatSortie: 'VOLVER AL COMBATE',
    resumeSortieSub: 'CONTINUAR MISIÓN ACTIVA',
    headerActiveChassis: 'CHASIS DE COMBATE ACTIVO',
    specSpeed: 'VELOCIDAD',
    specHp: 'CASCO HP',
    specCrit: 'CRÍTICO',
    specDash: 'IMPULSO',
    specPerk: 'MEJORA DE CHASIS',
    specUltimate: 'SISTEMA DEFINITIVO',
    btnOpenHangar: '🚀 ABRIR HANGAR',
    cmdHangar: '🚀 HANGAR',
    cmdTechLab: '🧬 LAB TECH',
    cmdShop: '🛒 TIENDA',
    cmdEquipment: '🛡️ EQUIPO',
    cmdAchievements: '🏆 LOGROS',
    cmdRecords: '📊 RÉCORDS',
    cmdSettings: '⚙️ AJUSTES',
    cmdGuide: '⚡ GUÍA',
    close: 'CERRAR',
    backToMenu: 'VOLVER AL MENÚ',
    tapToLaunch: '⚡ PULSA PARA INICIAR ⚡',
    btnFullscreen: '⛶',
    ariaGuideTitle: 'Asistente A.R.I.A. Nano AI • Recorrido guiado',
    rotateTitle: 'GIRA TU DISPOSITIVO',
    rotateDesc: 'Por favor, gira tu dispositivo horizontalmente.',
    rotateSub: 'OPTIMIZADO PARA PANTALLA PANORÁMICA',
    victoryTitle: 'VICTORIA • NEXO LIBERADO',
    defeatTitle: 'DERROTA • ANULACIÓN DEL SISTEMA',
    switchModeBtn: '🛠️ CAMBIAR A MODO CREADOR',
    switchCommercialBtn: '🌐 CAMBIAR A EDICIÓN COMERCIAL',
    hullIntegrity: 'INTEGRIDAD DEL CASCO',
    overdrive: 'SOBRECARGA',
    overdriveReady: 'PULSA [E]',
    controlsHint: 'WASD: MOVER | ESPACIO: IMPULSO | E: OVERDRIVE | ESC: PAUSA',
    expMatrix: 'MATRIZ DE EXP',
    kills: 'BAJAS',
    time: 'TIEMPO',
    wave: 'OLEADA',
    shopTitle: 'ARSENAL CIBERNÉTICO',
    shopSubtitle: 'COSMÉTICOS, SKINS Y ESTILO • CERO PAY-TO-WIN',
    tabSkins: '🎨 SKINS',
    tabTrails: '⚡ ESTELAS',
    tabPass: '🎟️ PASE CIBER',
    tabCredits: '💎 PACKS DE CRÉDITOS',
    btnBuy: 'COMPRAR',
    btnEquip: 'EQUIPAR',
    btnEquipped: 'EQUIPADO ✓',
    checkoutSuccess: '¡Pago completado con éxito!',
    currencyLabel: 'MONEDA:'
  },

  zh: {
    modeCommercial: '🌐 商业发行版',
    modeSandbox: '🛠️ 创作者测试模式 (沙盒)',
    modeSandboxNotice: '全舰体全皮肤解锁 • 专属测试',
    modeCommercialNotice: '官方网络版 • 云存档',
    gameTitle: '霓虹超载 (NEON OVERDRIVE)',
    gameSubtitle: '赛博幸存者 2088',
    headerSectorOps: '星系战区作战任务',
    targetSectorLabel: '目标星区:',
    previewTitle: '战区目标与行动指令',
    directiveDrones: '🎯 拦截敌方无人机群 (60)',
    directiveCrystals: '💎 采集等离子能量水晶 (250)',
    directiveBoss: '⚠️ 击溃星区泰坦首领',
    btnQuickLaunchMain: '出击迎敌',
    btnQuickLaunchSub: '启动超空间跃迁战斗',
    resumeCombatSortie: '重返战局',
    resumeSortieSub: '继续正在进行的战斗',
    headerActiveChassis: '当前作战舰体',
    specSpeed: '飞行航速',
    specHp: '装甲值',
    specCrit: '暴击率',
    specDash: '战术冲刺',
    specPerk: '舰体特性',
    specUltimate: '终极超载技能',
    btnOpenHangar: '🚀 打开战机机库',
    cmdHangar: '🚀 机库',
    cmdTechLab: '🧬 科技实验室',
    cmdShop: '🛒 赛博军火库',
    cmdEquipment: '🛡️ 装备坞',
    cmdAchievements: '🏆 作战成就',
    cmdRecords: '📊 飞行员档案',
    cmdSettings: '⚙️ 战术设置',
    cmdGuide: '⚡ 武器共鸣',
    close: '关闭',
    backToMenu: '返回机库',
    tapToLaunch: '⚡ 点击任意区域启动 ⚡',
    btnFullscreen: '⛶',
    ariaGuideTitle: 'A.R.I.A. 纳米AI助理 • 交互式舰桥导览',
    rotateTitle: '请旋转您的设备',
    rotateDesc: '请将您的设备旋转至横向模式。',
    rotateSub: '专为宽屏空战优化',
    victoryTitle: '胜利 • 核心解放',
    defeatTitle: '战败 • 系统过载',
    switchModeBtn: '🛠️ 切换至创作者沙盒模式',
    switchCommercialBtn: '🌐 切换至商业正式版',
    hullIntegrity: '装甲完整度',
    overdrive: '超频矩阵',
    overdriveReady: '按 [E] 释放',
    controlsHint: 'WASD: 移动 | 空格/右键: 冲刺 | E: 超频 | ESC: 战术暂停',
    expMatrix: '经验矩阵',
    kills: '击毁数',
    time: '作战时间',
    wave: '攻势波次',
    shopTitle: '赛博军械库与涂装定制',
    shopSubtitle: '外观皮肤与个性定制 • 纯粹竞技',
    tabSkins: '🎨 战机涂装',
    tabTrails: '⚡ 引擎尾焰',
    tabPass: '🎟️ 赛博通行证',
    tabCredits: '💎 等离子晶体包',
    btnBuy: '购买',
    btnEquip: '装配',
    btnEquipped: '已装配 ✓',
    checkoutSuccess: '交易已完成！涂装已送达您的机库。',
    currencyLabel: '支付货币:'
  }
};

const I18N_CURRENCIES = {
  USD: { code: 'USD', symbol: '$', rate: 1.0, format: (val) => `$${val.toFixed(2)}` },
  EUR: { code: 'EUR', symbol: '€', rate: 0.92, format: (val) => `€${(val * 0.92).toFixed(2)}` },
  RUB: { code: 'RUB', symbol: '₽', rate: 92.0, format: (val) => `${Math.round(val * 92.0)} ₽` },
  STARS: { code: 'STARS', symbol: '⭐', rate: 50.0, format: (val) => `${Math.round(val * 50.0)} ⭐` }
};

// Sector Display Names for Dropdowns & HUD
const SECTOR_TRANSLATIONS = {
  sector_nexus: {
    en: '🏙️ Sector I: Neon Nexus (Cyber Core)',
    ru: '🏙️ Сектор I: Неоновый Нексус (Кибер-Ядро)',
    badgeEn: 'SECTOR I', badgeRu: 'СЕКТОР I'
  },
  sector_bio_void: {
    en: '🟢 Sector II: Bio-Void (Emerald Galaxy)',
    ru: '🟢 Сектор II: Био-Бездна (Изумрудная Галактика)',
    badgeEn: 'SECTOR II', badgeRu: 'СЕКТОР II'
  },
  sector_singularity: {
    en: '🕳️ Sector III: Event Horizon (Singularity)',
    ru: '🕳️ Сектор III: Горизонт Событий (Сингулярность)',
    badgeEn: 'SECTOR III', badgeRu: 'СЕКТОР III'
  },
  sector_solar_flare: {
    en: '☀️ Sector IV: Solar Tempest (Plasma Storm)',
    ru: '☀️ Сектор IV: Солнечный Шторм (Плазменная Буря)',
    badgeEn: 'SECTOR IV', badgeRu: 'СЕКТОР IV'
  },
  sector_absolute_zero: {
    en: '❄️ Sector V: Absolute Zero (Cryo Stasis)',
    ru: '❄️ Сектор V: Абсолютный Ноль (Крио-Стазис)',
    badgeEn: 'SECTOR V', badgeRu: 'СЕКТОР V'
  },
  sector_solar_forge: {
    en: '🔥 Sector VI: Solar Forge (Supernova Reactor)',
    ru: '🔥 Сектор VI: Кузница Сверхновой (Звездный Реактор)',
    badgeEn: 'SECTOR VI', badgeRu: 'СЕКТОР VI'
  },
  sector_oblivion_rift: {
    en: '🌌 Sector VII: Oblivion Rift (Void Extinction)',
    ru: '🌌 Сектор VII: Разлом Забвения (Теневая Бездна)',
    badgeEn: 'SECTOR VII', badgeRu: 'СЕКТОР VII'
  },
  sector_omega_core: {
    en: '👑 Sector VIII: Omega Core (Emerald Singularity)',
    ru: '👑 Сектор VIII: Ядро Омега (Кибер-Сингулярность)',
    badgeEn: 'SECTOR VIII', badgeRu: 'СЕКТОР VIII'
  },
  sector_hyper_rift: {
    en: '🐉 Sector IX: Hyper-Rift (Cosmic Ouroboros)',
    ru: '🐉 Сектор IX: Гиперразлом (Космический Уроборос)',
    badgeEn: 'SECTOR IX', badgeRu: 'СЕКТОР IX'
  },
  sector_god_engine: {
    en: '⚡ Sector X: God-Engine (Chronos Deus Prime)',
    ru: '⚡ Сектор X: Бог-Двигатель (Хронос Деус Прайм)',
    badgeEn: 'SECTOR X', badgeRu: 'СЕКТОР X'
  }
};

class I18nManager {
  constructor() {
    this.currentLocale = this.detectLocale();
    this.currentCurrency = localStorage.getItem('neon_curr') || this.detectCurrency();
  }

  detectLocale() {
    const saved = localStorage.getItem('neon_lang');
    if (saved && I18N_LOCALES[saved]) return saved;
    const browserLang = (navigator.language || navigator.userLanguage || 'en').toLowerCase();
    if (browserLang.startsWith('ru')) return 'ru';
    if (browserLang.startsWith('es')) return 'es';
    if (browserLang.startsWith('zh')) return 'zh';
    return 'en';
  }

  detectCurrency() {
    return this.currentLocale === 'ru' ? 'RUB' : 'USD';
  }

  setLocale(locale) {
    if (!I18N_LOCALES[locale]) locale = 'en';
    this.currentLocale = locale;
    localStorage.setItem('neon_lang', locale);
    document.documentElement.lang = locale;
    this.updateDOM();
    window.dispatchEvent(new CustomEvent('neon:languageChanged', { detail: { locale } }));
  }

  setCurrency(curr) {
    if (!I18N_CURRENCIES[curr]) return;
    this.currentCurrency = curr;
    localStorage.setItem('neon_curr', curr);
    if (window.shopManager) window.shopManager.renderShopUI();
  }

  t(key) {
    const localeObj = I18N_LOCALES[this.currentLocale] || I18N_LOCALES.en;
    return localeObj[key] || I18N_LOCALES.en[key] || key;
  }

  formatPrice(usdAmount) {
    const curr = I18N_CURRENCIES[this.currentCurrency] || I18N_CURRENCIES.USD;
    return curr.format(usdAmount);
  }

  updateDOM() {
    const isRu = this.currentLocale === 'ru';

    // 1. Update elements with data-i18n attribute
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (key && (I18N_LOCALES[this.currentLocale] && I18N_LOCALES[this.currentLocale][key])) {
        el.textContent = this.t(key);
      } else if (key && I18N_LOCALES.en[key]) {
        el.textContent = I18N_LOCALES.en[key];
      }
    });

    // 1b. Update elements with data-i18n-title attribute
    document.querySelectorAll('[data-i18n-title]').forEach((el) => {
      const key = el.getAttribute('data-i18n-title');
      if (key && (I18N_LOCALES[this.currentLocale] && I18N_LOCALES[this.currentLocale][key])) {
        el.title = this.t(key);
      } else if (key && I18N_LOCALES.en[key]) {
        el.title = I18N_LOCALES.en[key];
      }
    });

    // 2. Synchronize dropdowns (#langSelector and #optLanguage)
    const langSelector = document.getElementById('langSelector');
    if (langSelector && langSelector.value !== this.currentLocale) {
      langSelector.value = this.currentLocale;
    }
    const optLanguage = document.getElementById('optLanguage');
    if (optLanguage && optLanguage.value !== this.currentLocale) {
      optLanguage.value = this.currentLocale;
    }

    // 3. Update Sector Select Dropdown options & active sector badge
    const sectorSel = document.getElementById('sectorSelector');
    if (sectorSel) {
      for (const opt of sectorSel.options) {
        const trans = SECTOR_TRANSLATIONS[opt.value];
        if (trans) {
          opt.textContent = isRu ? trans.ru : trans.en;
        }
      }
      const activeBadge = document.getElementById('activeSectorBadge');
      if (activeBadge && sectorSel.value && SECTOR_TRANSLATIONS[sectorSel.value]) {
        activeBadge.textContent = isRu ? SECTOR_TRANSLATIONS[sectorSel.value].badgeRu : SECTOR_TRANSLATIONS[sectorSel.value].badgeEn;
      }
    }

    // 3b. Update Music Track options
    const musicTrackSel = document.getElementById('optMusicTrack');
    if (musicTrackSel) {
      for (const opt of musicTrackSel.options) {
        if (opt.value === 'ambient_playlist') opt.textContent = isRu ? '🌌 Спокойный космический эмбиент (10 треков)' : '🌌 Space Ambient (10 Chill Tracks)';
        if (opt.value === 'procedural') opt.textContent = isRu ? '⚡ Процедурный Synthwave OST' : '⚡ Procedural Synthwave OST';
        if (opt.value === 'chess_phonk') opt.textContent = isRu ? '👑 Chess Edit Phonk' : '👑 Chess Edit Phonk (Featured Video)';
      }
    }

    // 4. Re-render dynamic managers
    if (window.updateBridgeActiveShipDisplay) {
      window.updateBridgeActiveShipDisplay();
    }

    if (window.shopManager && typeof window.shopManager.renderShopUI === 'function') {
      window.shopManager.renderShopUI();
    }

    if (window.achievementsManager && typeof window.achievementsManager.renderUI === 'function') {
      window.achievementsManager.renderUI();
      window.achievementsManager.updateNotificationBadge();
    }

    if (window.equipmentDock && typeof window.equipmentDock.renderDock === 'function') {
      window.equipmentDock.renderDock();
    }

    if (window.techLab && typeof window.techLab.renderLab === 'function') {
      window.techLab.renderLab('techLabTree');
    }

    if (window.controlsManager && typeof window.controlsManager.renderBindingsList === 'function') {
      window.controlsManager.renderBindingsList();
      window.controlsManager.updateControllerGuide();
    }

    if (window.botAssistant && typeof window.botAssistant.updateLanguage === 'function') {
      window.botAssistant.updateLanguage();
    }

    if (window.tutorialManager && typeof window.tutorialManager.updateLanguage === 'function') {
      window.tutorialManager.updateLanguage();
    }
  }
}

window.i18n = new I18nManager();
window.SECTOR_TRANSLATIONS = SECTOR_TRANSLATIONS;

document.addEventListener('DOMContentLoaded', () => {
  if (window.i18n) {
    window.i18n.updateDOM();
  }
});
