// ============================================================================
// NEON OVERDRIVE // INTERNATIONALIZATION (i18n) & MULTI-CURRENCY ENGINE
// Supports: RU (Русский), EN (English), ES (Español), ZH (中文)
// Currencies: USD ($), EUR (€), RUB (₽), Telegram Stars (⭐)
// ============================================================================

const I18N_LOCALES = {
  ru: {
    // Top Bar & Modes
    modeCommercial: '🌐 КОММЕРЧЕСКАЯ ВЕРСИЯ',
    modeSandbox: '🛠️ РЕЖИМ СОЗДАТЕЛЯ (ПЕСОЧНИЦА)',
    modeSandboxNotice: 'ВСЁ ОТКРЫТО • ТОЛЬКО NPC И БОССЫ',
    modeCommercialNotice: 'ОФИЦИАЛЬНАЯ ВЕРСИЯ • ОБЛАЧНОЕ СОХРАНЕНИЕ',
    
    // Main Menu
    gameTitle: 'NEON OVERDRIVE',
    gameSubtitle: 'CYBER SURVIVOR 2088',
    selectStarfighter: 'ВЫБРАТЬ ЗВЕЗДОЛЕТ',
    quickLaunch: 'БЫСТРЫЙ СТАРТ',
    leaderboard: '🏆 РЕКОРДЫ',
    settings: '⚙️ НАСТРОЙКИ',
    synergiesGuide: 'СИНЕРГИИ И ГАЙД',
    pilotAccount: '👤 АККАУНТ ПИЛОТА',
    cyberShop: '🛒 КИБЕР-МАГАЗИН',
    switchModeBtn: '🛠️ РЕЖИМ ПЕСОЧНИЦЫ',
    switchCommercialBtn: '🌐 КОММЕРЧЕСКИЙ РЕЖИМ',

    // HUD
    hullIntegrity: 'ПРОЧНОСТЬ КОРПУСА',
    overdrive: 'ПЕРЕГРУЗКА',
    overdriveReady: 'НАЖМИТЕ [E]',
    controlsHint: 'WASD: ДВИЖЕНИЕ | ПРОБЕЛ / ПКМ: РЫВОК | E: OVERDRIVE | ESC: ПАУЗА',
    expMatrix: 'МАТРИЦА ОПЫТА',
    kills: 'УНИЧТОЖЕНО',
    time: 'ВРЕМЯ',
    wave: 'ВОЛНА',

    // Shop
    shopTitle: 'КИБЕРНЕТИЧЕСКИЙ АРСЕНАЛ',
    shopSubtitle: 'КАСТОМИЗАЦИЯ КОРПУСА И СТИЛЬ • БЕЗ PAY-TO-WIN',
    tabSkins: '🎨 СКИНЫ КОРПУСА',
    tabTrails: '⚡ ШЛЕЙФЫ ДВИГАТЕЛЕЙ',
    tabPass: '🎟️ КИБЕР-ПРОПУСК',
    tabCredits: '💎 ПЛАЗМА-КРЕДИТЫ',
    btnBuy: 'КУПИТЬ',
    btnEquip: 'ЭКИПИРОВАТЬ',
    btnEquipped: 'ЭКИПИРОВАНО ✓',
    checkoutSuccess: 'Оплата прошла успешно! Скин добавлен в ваш ангар.',
    currencyLabel: 'ВАЛЮТА:',

    // Sandbox Toolbar
    devTitle: '🛠️ ПАНЕЛЬ СОЗДАТЕЛЯ',
    godMode: '🛡️ РЕЖИМ БОГА (БЕССМЕРТИЕ)',
    instantOverdrive: '⚡ ЗАПОЛНИТЬ УЛЬТУ',
    spawnBoss: '👾 ВЫЗВАТЬ БОССА:',
    evolveWeapons: '🔮 ЭВОЛЮЦИЯ ВСЕГО ОРУЖИЯ',
    clearEnemies: '💥 ЯДЕРНЫЙ ВЗРЫВ (CLEAR)',
    addCredits: '💎 +50 000 КРЕДИТОВ',
    jumpWave: '⏩ СЛЕДУЮЩАЯ ВОЛНА',

    // Modals & Splash
    close: 'ЗАКРЫТЬ',
    backToMenu: 'ВЕРНУТЬСЯ В МЕНЮ',
    tapToLaunch: '⚡ НАЖМИТЕ ДЛЯ СТАРТА ⚡',
    btnFullscreen: '⛶',
    rotateTitle: 'ПОВЕРНИТЕ УСТРОЙСТВО',
    rotateDesc: 'Пожалуйста, поверните смартфон или планшет горизонтально.',
    victoryTitle: 'ПОБЕДА • НЕКСУС ОСВОБОЖДЕН',
    defeatTitle: 'ПОРАЖЕНИЕ • КОРПУС УНИЧТОЖЕН'
  },

  en: {
    modeCommercial: '🌐 COMMERCIAL EDITION',
    modeSandbox: '🛠️ CREATOR TEST LAB',
    modeSandboxNotice: 'ALL UNLOCKED • NPC & BOSS TESTING',
    modeCommercialNotice: 'OFFICIAL EDITION • CLOUD SAVES',

    gameTitle: 'NEON OVERDRIVE',
    gameSubtitle: 'CYBER SURVIVOR 2088',
    selectStarfighter: 'SELECT STARFIGHTER',
    quickLaunch: 'QUICK LAUNCH',
    leaderboard: '🏆 LEADERBOARD',
    settings: '⚙️ SETTINGS',
    synergiesGuide: 'SYNERGIES & GUIDE',
    pilotAccount: '👤 PILOT ACCOUNT',
    cyberShop: '🛒 CYBER STORE',
    switchModeBtn: '🛠️ SWITCH TO CREATOR SANDBOX',
    switchCommercialBtn: '🌐 SWITCH TO COMMERCIAL MODE',

    hullIntegrity: 'HULL INTEGRITY',
    overdrive: 'OVERDRIVE',
    overdriveReady: 'PRESS [E]',
    controlsHint: 'WASD: MOVE | SPACE / RMB: DASH | E: OVERDRIVE | ESC: PAUSE',
    expMatrix: 'EXP MATRIX',
    kills: 'KILLS',
    time: 'TIME',
    wave: 'WAVE',

    shopTitle: 'CYBER ARSENAL & AESTHETICS',
    shopSubtitle: 'COSMETICS, SKINS & CUSTOMIZATION • ZERO PAY-TO-WIN',
    tabSkins: '🎨 SHIP SKINS',
    tabTrails: '⚡ ENGINE TRAILS',
    tabPass: '🎟️ CYBER PASS',
    tabCredits: '💎 PLASMA PACKS',
    btnBuy: 'PURCHASE',
    btnEquip: 'EQUIP',
    btnEquipped: 'EQUIPPED ✓',
    checkoutSuccess: 'Payment authorized! Skin delivered to your hangar.',
    currencyLabel: 'CURRENCY:',

    devTitle: '🛠️ CREATOR TEST LAB',
    godMode: '🛡️ GOD MODE (INVULNERABLE)',
    instantOverdrive: '⚡ FILL OVERDRIVE',
    spawnBoss: '👾 ENGAGE BOSS:',
    evolveWeapons: '🔮 MAX WEAPON EVOLUTIONS',
    clearEnemies: '💥 NUKE SCREEN',
    addCredits: '💎 +50,000 CREDITS',
    jumpWave: '⏩ ADVANCE WAVE',

    close: 'CLOSE',
    backToMenu: 'BACK TO MENU',
    tapToLaunch: '⚡ PRESS ANYWHERE TO LAUNCH ⚡',
    btnFullscreen: '⛶',
    rotateTitle: 'ROTATE YOUR DEVICE',
    rotateDesc: 'Please rotate your device to landscape orientation.',
    victoryTitle: 'VICTORY • NEXUS LIBERATED',
    defeatTitle: 'DEFEAT • SYSTEM OVERRIDE'
  },

  es: {
    modeCommercial: '🌐 EDICIÓN COMERCIAL',
    modeSandbox: '🛠️ MODO CREADOR (SANDBOX)',
    modeSandboxNotice: 'TODO DESBLOQUEADO • MODO PRUEBA',
    modeCommercialNotice: 'EDICIÓN OFICIAL • GUARDADO EN NUBE',

    gameTitle: 'NEON OVERDRIVE',
    gameSubtitle: 'CYBER SURVIVOR 2088',
    selectStarfighter: 'SELECCIONAR NAVE',
    quickLaunch: 'DESPEGUE RÁPIDO',
    leaderboard: '🏆 CLASIFICACIÓN',
    settings: '⚙️ AJUSTES',
    synergiesGuide: 'SINERGIAS Y GUÍA',
    pilotAccount: '👤 CUENTA DE PILOTO',
    cyberShop: '🛒 TIENDA CIBER',
    switchModeBtn: '🛠️ CAMBIAR A MODO CREADOR (SANDBOX)',
    switchCommercialBtn: '🌐 CAMBIAR A EDICIÓN COMERCIAL',

    hullIntegrity: 'INTEGRIDAD DEL CASCO',
    overdrive: 'SOBRECARGA',
    overdriveReady: 'PULSA [E]',
    controlsHint: 'WASD: MOVER | ESPACIO: IMPULSO | E: OVERDRIVE | ESC: PAUSA',
    expMatrix: 'MATRIZ DE EXP',
    kills: 'BAJAS',
    time: 'TIEMPO',
    wave: 'OLEADA',

    shopTitle: 'ARSENAL CIBERNÉTICO Y ESTILO',
    shopSubtitle: 'COSMÉTICOS, SKINS Y ESTILO • CERO PAY-TO-WIN',
    tabSkins: '🎨 SKINS DE NAVE',
    tabTrails: '⚡ ESTELAS DE PROPULSIÓN',
    tabPass: '🎟️ PASE CIBER',
    tabCredits: '💎 PACKS DE CRÉDITOS',
    btnBuy: 'COMPRAR',
    btnEquip: 'EQUIPAR',
    btnEquipped: 'EQUIPADO ✓',
    checkoutSuccess: '¡Pago completado con éxito! Skin lista en el hangar.',
    currencyLabel: 'MONEDA:',

    devTitle: '🛠️ PANEL DE CREADOR',
    godMode: '🛡️ MODO DIOS (INVULNERABLE)',
    instantOverdrive: '⚡ LLENAR OVERDRIVE',
    spawnBoss: '👾 INVOCAR JEFE:',
    evolveWeapons: '🔮 EVOLUCIONAR ARMAS',
    clearEnemies: '💥 DETONACIÓN NUCLEAR',
    addCredits: '💎 +50.000 CRÉDITOS',
    jumpWave: '⏩ SIGUIENTE OLEADA',

    close: 'CERRAR',
    backToMenu: 'VOLVER AL MENÚ',
    tapToLaunch: '⚡ PULSA PARA INICIAR ⚡',
    btnFullscreen: '⛶',
    rotateTitle: 'GIRA TU DISPOSITIVO',
    rotateDesc: 'Por favor, gira tu dispositivo horizontalmente.',
    victoryTitle: 'VICTORIA • NEXO LIBERADO',
    defeatTitle: 'DERROTA • ANULACIÓN DEL SISTEMA'
  },

  zh: {
    modeCommercial: '🌐 商业发行版',
    modeSandbox: '🛠️ 创作者测试模式 (沙盒)',
    modeSandboxNotice: '全舰体全皮肤解锁 • 专属测试',
    modeCommercialNotice: '官方网络版 • 云存档',

    gameTitle: '霓虹超载 (NEON OVERDRIVE)',
    gameSubtitle: '赛博幸存者 2088',
    selectStarfighter: '选择星际战机',
    quickLaunch: '快速出击',
    leaderboard: '🏆 排行榜',
    settings: '⚙️ 战术设置',
    synergiesGuide: '武器共鸣指南',
    pilotAccount: '👤 飞行员档案',
    cyberShop: '🛒 赛博军火商店',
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
    currencyLabel: '支付货币:',

    devTitle: '🛠️ 创作者控制台',
    godMode: '🛡️ 无敌模式 (God Mode)',
    instantOverdrive: '⚡ 充能超频大招',
    spawnBoss: '👾 召唤首领战舰:',
    evolveWeapons: '🔮 全部武器传奇进化',
    clearEnemies: '💥 清屏脉冲 (Nuke)',
    addCredits: '💎 +50,000 等离子晶体',
    jumpWave: '⏩ 跳至下一波次',

    close: '关闭',
    backToMenu: '返回机库',
    tapToLaunch: '⚡ 点击任意区域启动 ⚡',
    btnFullscreen: '⛶',
    rotateTitle: '请旋转您的设备',
    rotateDesc: '请将您的设备旋转至横向模式。',
    victoryTitle: '胜利 • 核心解放',
    defeatTitle: '战败 • 系统过载'
  }
};

const I18N_CURRENCIES = {
  USD: { code: 'USD', symbol: '$', rate: 1.0, format: (val) => `$${val.toFixed(2)}` },
  EUR: { code: 'EUR', symbol: '€', rate: 0.92, format: (val) => `€${(val * 0.92).toFixed(2)}` },
  RUB: { code: 'RUB', symbol: '₽', rate: 92.0, format: (val) => `${Math.round(val * 92.0)} ₽` },
  STARS: { code: 'STARS', symbol: '⭐', rate: 50.0, format: (val) => `${Math.round(val * 50.0)} ⭐` }
};

class I18nManager {
  constructor() {
    this.currentLocale = localStorage.getItem('neon_lang') || this.detectLocale();
    this.currentCurrency = localStorage.getItem('neon_curr') || this.detectCurrency();
  }

  detectLocale() {
    const nav = (navigator.language || navigator.userLanguage || 'ru').toLowerCase();
    if (nav.startsWith('ru') || nav.startsWith('be') || nav.startsWith('uk') || nav.startsWith('kz')) return 'ru';
    if (nav.startsWith('zh')) return 'zh';
    if (nav.startsWith('es')) return 'es';
    return 'en';
  }

  detectCurrency() {
    if (this.currentLocale === 'ru') return 'RUB';
    if (this.currentLocale === 'zh') return 'USD';
    const nav = (navigator.language || '').toLowerCase();
    if (nav.includes('es') || nav.includes('de') || nav.includes('fr') || nav.includes('it')) return 'EUR';
    return 'USD';
  }

  setLocale(locale) {
    if (!I18N_LOCALES[locale]) return;
    this.currentLocale = locale;
    localStorage.setItem('neon_lang', locale);
    this.updateDOM();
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
    // Update elements with data-i18n attribute
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (key) {
        el.textContent = this.t(key);
      }
    });

    // Update dynamic shop UI if present
    if (window.shopManager) {
      window.shopManager.renderShopUI();
    }

    // Refresh achievements modal if open
    if (window.achievementsManager) {
      window.achievementsManager.renderUI();
      window.achievementsManager.updateNotificationBadge();
    }

    // Refresh bot assistant step if dialog is open
    if (window.botAssistant && document.getElementById('ariaDialogBox') && !document.getElementById('ariaDialogBox').classList.contains('hidden')) {
      window.botAssistant.showStep(window.botAssistant.currentStep);
    }
  }
}

window.i18n = new I18nManager();
