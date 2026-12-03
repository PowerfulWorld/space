// ============================================================================
// NEON OVERDRIVE // A.R.I.A. (AUTONOMOUS RECONNAISSANCE & INTELLIGENCE ASSISTANT)
// Interactive Voice Bot & Menu Tour Guide
// Speaks in current interface locale (Default: English / Russian / Spanish / Chinese)
// Uses Web SpeechSynthesis API with fallback holographic audio waves
// ============================================================================

const ARIA_STRINGS = {
  en: {
    fullName: 'AUTONOMOUS RECONNAISSANCE & INTELLIGENCE ASSISTANT',
    nameTag: 'A.R.I.A. • NANO AI TACTICAL ASSISTANT',
    avatarTitle: 'A.R.I.A. Tactical Assistant • Click for bridge tour',
    bridgeBtnTitle: 'A.R.I.A. Tactical Assistant • Guided Tour',
    muteTitleMute: 'Mute Voice',
    muteTitleUnmute: 'Unmute Voice',
    closeTitle: 'Close Guide',
    btnNext: 'NEXT STEP ⏩',
    btnFinish: 'FINISH ✓',
    greetings: 'GREETINGS, PILOT',
    commsTitle: 'A.R.I.A. TRANSMISSION'
  },
  ru: {
    fullName: 'АВТОНОМНЫЙ РАЗВЕДЫВАТЕЛЬНЫЙ И ИНТЕЛЛЕКТУАЛЬНЫЙ АССИСТЕНТ',
    nameTag: 'A.R.I.A. • КВАНТОВЫЙ БОРТОВОЙ АССИСТЕНТ',
    avatarTitle: 'Бортовой ассистент A.R.I.A. • Нажмите для инструктажа',
    bridgeBtnTitle: 'Бортовой ассистент A.R.I.A. • Инструктаж',
    muteTitleMute: 'Отключить голос',
    muteTitleUnmute: 'Включить голос',
    closeTitle: 'Закрыть гид',
    btnNext: 'СЛЕДУЮЩИЙ ШАГ ⏩',
    btnFinish: 'ЗАВЕРШИТЬ ✓',
    greetings: 'ПРИВЕТСТВУЮ, ПИЛОТ',
    commsTitle: 'СВЯЗЬ A.R.I.A.'
  },
  es: {
    fullName: 'ASISTENTE AUTÓNOMA DE RECONOCIMIENTO E INTELIGENCIA',
    nameTag: 'A.R.I.A. • ASISTENTE TÁCTICA NANO AI',
    avatarTitle: 'A.R.I.A. Asistente Nano AI • Haz clic para iniciar el recorrido',
    bridgeBtnTitle: 'Asistente A.R.I.A. Nano AI • Recorrido guiado',
    muteTitleMute: 'Silenciar voz',
    muteTitleUnmute: 'Activar voz',
    closeTitle: 'Cerrar guía',
    btnNext: 'SIGUIENTE PASO ⏩',
    btnFinish: 'FINALIZAR ✓',
    greetings: 'SALUDOS, PILOTO',
    commsTitle: 'COMUNICACIÓN A.R.I.A.'
  },
  zh: {
    fullName: '自主侦察与智能战术助理',
    nameTag: 'A.R.I.A. • 纳米AI战术助理',
    avatarTitle: 'A.R.I.A. 战术AI向导 • 点击开启舰桥导览',
    bridgeBtnTitle: 'A.R.I.A. 纳米AI助理 • 交互式舰桥导览',
    muteTitleMute: '静音语音',
    muteTitleUnmute: '开启语音',
    closeTitle: '关闭向导',
    btnNext: '下一步 ⏩',
    btnFinish: '完成 ✓',
    greetings: '你好，飞行员',
    commsTitle: 'A.R.I.A. 通讯'
  }
};

class BotAssistant {
  constructor() {
    this.name = 'A.R.I.A.';
    this.fullName = 'AUTONOMOUS RECONNAISSANCE & INTELLIGENCE ASSISTANT';
    this.speaking = false;
    this.currentStep = 0;
    this.muted = false; // Always enabled by default
    localStorage.removeItem('neon_aria_muted'); // Clear any accidental mute state
    this.currentUtterance = null;
    this.audioCtx = null;
    this.synthVoices = [];
    this.sayTimeout = null;
    this.pendingSpeakTimeout = null;
    this.voiceAudioElement = null;
    this.audioCache = {};

    this.initAudioAndVoices();

    // Tour scripts localized for EN, RU, ES, ZH
    this.tourScripts = {
      en: [
        {
          elementId: 'startMenu',
          title: 'TACTICAL COMMAND NEXUS',
          text: 'Welcome to NEON OVERDRIVE 2088. I am A.R.I.A., your neural combat assistant. Allow me to guide you through your tactical command bridge.',
          spotlight: null,
          audio: 'assets/audio/aria_tour_en_1.wav'
        },
        {
          elementId: 'sectorSelector',
          title: 'TARGET SECTOR & DIRECTIVES',
          text: 'Choose your combat sortie destination. The galaxy features 5 distinct sectors with bespoke enemy swarms, hazards, and boss behemoths.',
          spotlight: 'sectorSelector',
          audio: 'assets/audio/aria_tour_en_2.wav'
        },
        {
          elementId: 'menuQuickChassisTabs',
          title: 'STARFIGHTER CHASSIS SELECTOR',
          text: 'Select your combat starfighter in 1-click right here: high-agility Vortex, armored Titan, stealth Phantom, or chrono-manipulating Valkyrie!',
          spotlight: 'menuQuickChassisTabs',
          audio: 'assets/audio/aria_tour_en_3.wav'
        },
        {
          elementId: 'menuShipSpecsGrid',
          title: 'STARFIGHTER TELEMETRY & STATS',
          text: 'Inspect your active chassis specifications: sub-light engine speed, reinforced hull HP, critical strike multiplier, and signature starting weapon.',
          spotlight: 'menuShipSpecsGrid',
          audio: 'assets/audio/aria_tour_en_4.wav'
        },
        {
          elementId: 'btnQuickLaunch',
          title: 'ENGAGE SORTIE (LAUNCH)',
          text: 'All systems calibrated and verified. Hit ENGAGE SORTIE to launch instantly into combat flight on the sector arena. Good hunting, Pilot!',
          spotlight: 'btnQuickLaunch',
          audio: 'assets/audio/aria_tour_en_5.wav'
        },
        {
          elementId: 'btnOpenHangar',
          title: 'HANGAR & PILOT TECH LAB',
          text: 'Access the full starfighter bay and the Quantum Neural Lab for permanent account-wide RPG stat enhancements funded by Plasma Credits.',
          spotlight: 'btnOpenHangar',
          audio: 'assets/audio/aria_tour_en_6.wav'
        },
        {
          elementId: 'btnOpenAchievements',
          title: 'OPERATIONAL MISSIONS & BADGES',
          text: 'Track 22 tiered combat merits, defeat elite void overlords, and claim generous plasma credit rewards to fuel your fleet upgrades.',
          spotlight: 'btnOpenAchievements',
          audio: 'assets/audio/aria_tour_en_7.wav'
        },
        {
          elementId: 'btnOpenAcademy',
          title: 'PILOT CADET ACADEMY',
          text: 'Interactive flight course to master tactical thrusters, phase dashing, kinetic rams, radar tracking, and the ultimate Overdrive protocol.',
          spotlight: 'btnOpenAcademy',
          audio: 'assets/audio/aria_tour_en_8.wav'
        },
        {
          elementId: 'btnOpenSettings',
          title: 'SYSTEMS CONFIG & STORE',
          text: 'Configure graphics quality, CRT scanlines, neon bloom glow, audio synthesizer volumes, weapon synergy guide, and the Cyber Shop.',
          spotlight: 'btnOpenSettings',
          audio: 'assets/audio/aria_tour_en_9.wav'
        }
      ],
      ru: [
        {
          elementId: 'startMenu',
          title: 'КОМАНДНЫЙ МОСТИК',
          text: 'Добро пожаловать в NEON OVERDRIVE 2088. Я — A.R.I.A., ваш квантовый бортовой ассистент. Проведём краткий инструктаж по командному центру.',
          spotlight: null,
          audio: 'assets/audio/aria_tour_ru_1.wav'
        },
        {
          elementId: 'sectorSelector',
          title: 'ЦЕЛЕВОЙ СЕКТОР И ДИРЕКТИВЫ',
          text: 'Здесь выбирается сектор галактики для вылета. Доступно 5 уникальных секторов: от Неонового Нексуса до Био-Бездны Сциллы с боссами.',
          spotlight: 'sectorSelector',
          audio: 'assets/audio/aria_tour_ru_2.wav'
        },
        {
          elementId: 'menuQuickChassisTabs',
          title: 'ВЫБОР БОЕВОГО САМОЛЁТА',
          text: 'Переключайте боевой корпус в один клик прямо здесь: манёвренный Vortex, бронированный Titan, скрытный Phantom или хроно-Valkyrie!',
          spotlight: 'menuQuickChassisTabs',
          audio: 'assets/audio/aria_tour_ru_3.wav'
        },
        {
          elementId: 'menuShipSpecsGrid',
          title: 'ХАРАКТЕРИСТИКИ КОРПУСА',
          text: 'Здесь отображаются реальные параметры выбранного звездолёта: скорость полёта, прочность корпуса (HP), шанс крита и стартовое оружие.',
          spotlight: 'menuShipSpecsGrid',
          audio: 'assets/audio/aria_tour_ru_4.wav'
        },
        {
          elementId: 'btnQuickLaunch',
          title: 'БОЕВОЙ ВЫЛЕТ (СТАРТ)',
          text: 'Все системы в норме! Нажмите «ENGAGE SORTIE» для моментального вылета прямо на боевую арену сектора. Удачной охоты, пилот!',
          spotlight: 'btnQuickLaunch',
          audio: 'assets/audio/aria_tour_ru_5.wav'
        },
        {
          elementId: 'btnOpenHangar',
          title: 'АНГАР И RPG-ЛАБОРАТОРИЯ',
          text: 'Разверните детальный ангар флота и квантовую лабораторию постоянных RPG-улучшений пилота за заработанные плазма-кредиты.',
          spotlight: 'btnOpenHangar',
          audio: 'assets/audio/aria_tour_ru_6.wav'
        },
        {
          elementId: 'btnOpenAchievements',
          title: 'МИССИИ И ДОСТИЖЕНИЯ',
          text: 'Коллекция из 22 боевых медалей и жетонов. Уничтожайте боссов, держите комбо и забирайте награды кристаллами для прокачки!',
          spotlight: 'btnOpenAchievements',
          audio: 'assets/audio/aria_tour_ru_7.wav'
        },
        {
          elementId: 'btnOpenAcademy',
          title: 'ЛЁТНАЯ АКАДЕМИЯ',
          text: 'Интерактивный курс обучения манёврам, фазовому рывку, тарану и ультимативному квантовому режиму Overdrive.',
          spotlight: 'btnOpenAcademy',
          audio: 'assets/audio/aria_tour_ru_8.wav'
        },
        {
          elementId: 'btnOpenSettings',
          title: 'СИСТЕМЫ И МАГАЗИН',
          text: 'Тонкая настройка графики, неонового свечения, аудио, управления, кибер-магазин скинов и глобальная таблица рекордов Зала Славы.',
          spotlight: 'btnOpenSettings',
          audio: 'assets/audio/aria_tour_ru_9.wav'
        }
      ],
      es: [
        {
          elementId: 'startMenu',
          title: 'PUENTE DE MANDO',
          text: 'Bienvenido a NEON OVERDRIVE 2088. Soy A.R.I.A., tu asistente táctica. Permíteme guiarte por el puente de mando.',
          spotlight: null
        },
        {
          elementId: 'sectorSelector',
          title: 'SECTOR Y DIRECTIVAS',
          text: 'Elige tu destino de combate entre los 5 sectores galácticos con enjambres hostiles y jefes colosales.',
          spotlight: 'sectorSelector'
        },
        {
          elementId: 'menuQuickChassisTabs',
          title: 'SELECTOR DE CAZA ESTELAR',
          text: 'Cambia tu chasis de combate en 1 clic aquí mismo: Vortex ágil, Titan blindado, Phantom sigiloso o Valkyrie temporal.',
          spotlight: 'menuQuickChassisTabs'
        },
        {
          elementId: 'menuShipSpecsGrid',
          title: 'TELEMETRÍA Y ESPECIFICACIONES',
          text: 'Inspecciona las estadísticas activas: velocidad de vuelo, puntos de casco, multiplicador crítico y arma inicial.',
          spotlight: 'menuShipSpecsGrid'
        },
        {
          elementId: 'btnQuickLaunch',
          title: 'DESPEGUE INMEDIATO (START)',
          text: 'Sistemas calibrados. Pulsa ENGAGE SORTIE para iniciar el combate de inmediato en la arena galáctica.',
          spotlight: 'btnQuickLaunch'
        },
        {
          elementId: 'btnOpenHangar',
          title: 'HANGAR Y LABORATORIO RPG',
          text: 'Acceso a la flota y al laboratorio cuántico de mejoras RPG permanentes financiadas con créditos de plasma.',
          spotlight: 'btnOpenHangar'
        },
        {
          elementId: 'btnOpenAchievements',
          title: 'MISIONES Y MEDALLAS',
          text: 'Sigue 22 méritos de combate, derrota jefes supremos y reclama recompensas en créditos.',
          spotlight: 'btnOpenAchievements'
        },
        {
          elementId: 'btnOpenAcademy',
          title: 'ACADEMIA DE VUELO',
          text: 'Curso de vuelo para dominar propulsores tácticos, impulso de fase y el modo Overdrive.',
          spotlight: 'btnOpenAcademy'
        },
        {
          elementId: 'btnOpenSettings',
          title: 'SISTEMAS Y CONFIGURACIÓN',
          text: 'Configura calidad visual, audio, controles, tienda cibernética y tabla global de récords.',
          spotlight: 'btnOpenSettings'
        }
      ],
      zh: [
        {
          elementId: 'startMenu',
          title: '战术指挥舰桥',
          text: '欢迎来到 NEON OVERDRIVE 2088。我是 A.R.I.A.，您的智能战术助理。让我带您熟悉战术指挥中心。',
          spotlight: null
        },
        {
          elementId: 'sectorSelector',
          title: '作战星区与指令',
          text: '选择出击作战星区。涵盖从霓虹核心到斯库拉生物深渊等五大星区及巨型首领。',
          spotlight: 'sectorSelector'
        },
        {
          elementId: 'menuQuickChassisTabs',
          title: '战机机体快速切换',
          text: '在此一键快速选择战机：高机动涡流号、装甲泰坦号、幻影隐形号或女武神战机！',
          spotlight: 'menuQuickChassisTabs'
        },
        {
          elementId: 'menuShipSpecsGrid',
          title: '战机遥测与性能规格',
          text: '实时查看战机性能：飞行航速、机体装甲生命值、暴击加成及初始标志性武器。',
          spotlight: 'menuShipSpecsGrid'
        },
        {
          elementId: 'btnQuickLaunch',
          title: '出击战斗 (立即开始)',
          text: '全系统已完成校准。点击「ENGAGE SORTIE」立即开始星际作战。祝您狩猎愉快！',
          spotlight: 'btnQuickLaunch'
        },
        {
          elementId: 'btnOpenHangar',
          title: '机库与量子研发实验室',
          text: '全面检阅机队，使用等离子晶体在量子实验室中永久解锁全局 RPG 属性加成。',
          spotlight: 'btnOpenHangar'
        },
        {
          elementId: 'btnOpenAchievements',
          title: '作战任务与成就勋章',
          text: '追踪22项战斗勋章，击败虚空霸主，领取海量等离子晶体升级资金。',
          spotlight: 'btnOpenAchievements'
        },
        {
          elementId: 'btnOpenAcademy',
          title: '飞行员学员学院',
          text: '交互式飞行教程，熟练掌握战术推进、相位冲刺、撞击与终极超频大招。',
          spotlight: 'btnOpenAcademy'
        },
        {
          elementId: 'btnOpenSettings',
          title: '系统设置与军火商城',
          text: '调节画质光晕、音频合成器、操作按键、外观商城与星际名人堂排行榜。',
          spotlight: 'btnOpenSettings'
        }
      ]
    };

    this.createUI();
    this.updateLanguage();
  }

  createUI() {
    // Floating Holographic Assistant Widget in Bottom Left
    const widget = document.createElement('div');
    widget.id = 'ariaBotWidget';
    widget.className = 'aria-bot-widget hidden';
    widget.style.display = 'none';
    widget.innerHTML = `
      <div class="aria-avatar-circle" id="ariaAvatarBtn">
        <div class="aria-hologram-glow"></div>
        <div class="aria-face">
          <img src="assets/aria_bot_nano.svg" alt="A.R.I.A. Nano Cyber-Bot" class="aria-bot-img" />
        </div>
        <div class="aria-wave-bars">
          <div class="aria-bar"></div>
          <div class="aria-bar"></div>
          <div class="aria-bar"></div>
          <div class="aria-bar"></div>
        </div>
      </div>

      <div class="aria-dialog-box hidden" id="ariaDialogBox">
        <div class="aria-header">
          <div class="aria-name-tag">
            <img src="assets/aria_bot_nano.svg" alt="A.R.I.A." class="aria-header-bot-icon" />
            <span id="ariaNameTagText">A.R.I.A. • NANO AI TACTICAL ASSISTANT</span>
          </div>
          <div class="aria-controls">
            <button class="aria-btn-icon" id="ariaBtnMute" title="Mute/Unmute Voice">🔊</button>
            <button class="aria-btn-icon" id="ariaBtnClose" title="Close Guide">✕</button>
          </div>
        </div>
        <div class="aria-step-title" id="ariaStepTitle">GREETINGS, PILOT</div>
        <div class="aria-text-bubble" id="ariaTextBubble">
          Welcome to NEON OVERDRIVE...
        </div>
        <div class="aria-footer">
          <button class="aria-action-btn" id="ariaBtnNext">NEXT STEP ⏩</button>
          <span class="aria-counter" id="ariaCounter">1 / 9</span>
        </div>
      </div>
    `;

    document.body.appendChild(widget);

    // Event Bindings
    document.getElementById('ariaAvatarBtn').addEventListener('click', () => {
      this.toggleTour();
    });

    document.getElementById('ariaBtnNext').addEventListener('click', () => {
      this.nextStep();
    });

    document.getElementById('ariaBtnClose').addEventListener('click', () => {
      this.stopTour();
    });

    const muteBtn = document.getElementById('ariaBtnMute');
    muteBtn.addEventListener('click', () => {
      this.muted = !this.muted;
      localStorage.setItem('neon_aria_muted', this.muted);
      muteBtn.textContent = this.muted ? '🔇' : '🔊';
      const strings = this.getStrings();
      muteBtn.title = this.muted ? strings.muteTitleUnmute : strings.muteTitleMute;
      if (this.muted) {
        this.stopSpeech();
      } else {
        this.speakCurrentStep();
      }
    });

    if (this.muted) muteBtn.textContent = '🔇';
  }

  getCurrentLocale() {
    return (window.i18n && window.i18n.currentLocale) ? window.i18n.currentLocale : 'en';
  }

  getStrings() {
    const locale = this.getCurrentLocale();
    return ARIA_STRINGS[locale] || ARIA_STRINGS.en;
  }

  getScripts() {
    const locale = this.getCurrentLocale();
    return this.tourScripts[locale] || this.tourScripts.en;
  }

  updateLanguage() {
    const strings = this.getStrings();

    const nameTagEl = document.getElementById('ariaNameTagText');
    if (nameTagEl) nameTagEl.textContent = strings.nameTag;

    const avatarBtn = document.getElementById('ariaAvatarBtn');
    if (avatarBtn) avatarBtn.title = strings.avatarTitle;

    const muteBtn = document.getElementById('ariaBtnMute');
    if (muteBtn) {
      muteBtn.title = this.muted ? strings.muteTitleUnmute : strings.muteTitleMute;
    }

    const closeBtn = document.getElementById('ariaBtnClose');
    if (closeBtn) closeBtn.title = strings.closeTitle;

    const bridgeTourBtn = document.getElementById('btnStartAriaTour');
    if (bridgeTourBtn) bridgeTourBtn.title = strings.bridgeBtnTitle;

    const nextBtn = document.getElementById('ariaBtnNext');

    if (this.inTour) {
      const scripts = this.getScripts();
      const step = scripts[this.currentStep];
      if (step) {
        const titleEl = document.getElementById('ariaStepTitle');
        const textEl = document.getElementById('ariaTextBubble');
        const counterEl = document.getElementById('ariaCounter');

        if (titleEl) titleEl.textContent = step.title;
        if (textEl) textEl.textContent = step.text;
        if (counterEl) counterEl.textContent = `${this.currentStep + 1} / ${scripts.length}`;
        if (nextBtn) {
          nextBtn.textContent = this.currentStep === scripts.length - 1 ? strings.btnFinish : strings.btnNext;
        }

        if (!this.muted) {
          this.speak(step.text, step.audio);
        }
      }
    } else if (nextBtn) {
      nextBtn.textContent = strings.btnNext;
    }
  }

  say(text, customTitle = null, autoHideMs = 6000, audioFile = null) {
    // Disabled unsolicited AI bot popups during combat
    return;
  }

  _legacySay(text, customTitle = null, autoHideMs = 6000, audioFile = null) {
    const strings = this.getStrings();

    const box = document.getElementById('ariaDialogBox');
    if (box) box.classList.remove('hidden');
    const widget = document.getElementById('ariaBotWidget');
    if (widget) widget.classList.remove('hidden');

    const titleEl = document.getElementById('ariaStepTitle');
    const textEl = document.getElementById('ariaTextBubble');
    const counterEl = document.getElementById('ariaCounter');
    const nextBtn = document.getElementById('ariaBtnNext');

    if (titleEl) titleEl.textContent = customTitle || strings.commsTitle;
    if (textEl) textEl.textContent = text;
    if (counterEl) counterEl.textContent = 'COMMS';
    if (nextBtn) nextBtn.textContent = strings.closeTitle;

    this.speak(text, audioFile);

    if (this.sayTimeout) clearTimeout(this.sayTimeout);
    if (autoHideMs > 0 && !this.inTour) {
      this.sayTimeout = setTimeout(() => {
        if (!this.inTour && box && !box.classList.contains('hidden')) {
          box.classList.add('hidden');
          this.stopSpeech();
        }
      }, autoHideMs);
    }
  }

  startTour() {
    if (this.sayTimeout) {
      clearTimeout(this.sayTimeout);
      this.sayTimeout = null;
    }
    this.inTour = true;
    this.currentStep = 0;
    const box = document.getElementById('ariaDialogBox');
    if (box) box.classList.remove('hidden');
    const widget = document.getElementById('ariaBotWidget');
    if (widget) widget.classList.remove('hidden');

    this.showStep(0);
  }

  stopTour() {
    this.inTour = false;
    if (this.sayTimeout) {
      clearTimeout(this.sayTimeout);
      this.sayTimeout = null;
    }
    this.stopSpeech();
    this.clearSpotlight();
    const box = document.getElementById('ariaDialogBox');
    if (box) box.classList.add('hidden');
    const widget = document.getElementById('ariaBotWidget');
    if (widget) {
      widget.classList.remove('speaking');
      if (window.gameInstance && window.gameInstance.state === 'playing') {
        widget.classList.add('hidden');
      }
    }
  }

  toggleTour() {
    const box = document.getElementById('ariaDialogBox');
    if (box && !box.classList.contains('hidden')) {
      this.stopTour();
    } else {
      this.startTour();
    }
  }

  nextStep() {
    if (!this.inTour) {
      this.stopTour();
      return;
    }
    const scripts = this.getScripts();
    if (this.currentStep < scripts.length - 1) {
      this.currentStep++;
      this.showStep(this.currentStep);
    } else {
      this.stopTour();
    }
  }

  showStep(idx) {
    if (!this.inTour) return;
    const scripts = this.getScripts();
    const step = scripts[idx];
    if (!step) return;

    const strings = this.getStrings();

    // Update Text UI
    const titleEl = document.getElementById('ariaStepTitle');
    const textEl = document.getElementById('ariaTextBubble');
    const counterEl = document.getElementById('ariaCounter');
    const nextBtn = document.getElementById('ariaBtnNext');

    if (titleEl) titleEl.textContent = step.title;
    if (textEl) textEl.textContent = step.text;
    if (counterEl) counterEl.textContent = `${idx + 1} / ${scripts.length}`;
    if (nextBtn) {
      nextBtn.textContent = idx === scripts.length - 1 ? strings.btnFinish : strings.btnNext;
    }

    // Spotlight Target Menu Button
    this.clearSpotlight();
    if (step.spotlight) {
      const target = document.getElementById(step.spotlight);
      if (target) {
        target.classList.add('aria-spotlight-pulse');
        target.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }

    // Voice Speech Synthesis or Pre-rendered Studio Audio
    this.speak(step.text, step.audio);
  }

  clearSpotlight() {
    document.querySelectorAll('.aria-spotlight-pulse').forEach((el) => {
      el.classList.remove('aria-spotlight-pulse');
    });
  }

  speakCurrentStep() {
    const scripts = this.getScripts();
    const step = scripts[this.currentStep];
    if (step) this.speak(step.text, step.audio);
  }

  initAudioAndVoices() {
    // Voice assistant preloading disabled
    return;
  }

  _legacyInitAudioAndVoices() {
    // Preload studio-recorded WAV voice assets
    const audioFiles = [
      'assets/audio/aria_tour_en_1.wav', 'assets/audio/aria_tour_en_2.wav', 'assets/audio/aria_tour_en_3.wav',
      'assets/audio/aria_tour_en_4.wav', 'assets/audio/aria_tour_en_5.wav', 'assets/audio/aria_tour_en_6.wav',
      'assets/audio/aria_tour_en_7.wav', 'assets/audio/aria_tour_en_8.wav', 'assets/audio/aria_tour_en_9.wav',
      'assets/audio/aria_tour_ru_1.wav', 'assets/audio/aria_tour_ru_2.wav', 'assets/audio/aria_tour_ru_3.wav',
      'assets/audio/aria_tour_ru_4.wav', 'assets/audio/aria_tour_ru_5.wav', 'assets/audio/aria_tour_ru_6.wav',
      'assets/audio/aria_tour_ru_7.wav', 'assets/audio/aria_tour_ru_8.wav', 'assets/audio/aria_tour_ru_9.wav',
      'assets/audio/aria_chrono_freeze_en.wav', 'assets/audio/aria_chrono_freeze_ru.wav',
      'assets/audio/aria_shield_depleted.wav', 'assets/audio/aria_overdrive_ready.wav'
    ];
    audioFiles.forEach((src) => {
      try {
        const a = new Audio();
        a.src = src;
        a.preload = 'auto';
        this.audioCache[src] = a;
      } catch (e) {}
    });

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        this.synthVoices = window.speechSynthesis.getVoices() || [];
        window.speechSynthesis.onvoiceschanged = () => {
          this.synthVoices = window.speechSynthesis.getVoices() || [];
        };
      } catch (e) {
        console.warn('Voice prefetch error:', e);
      }
    }
  }

  playCommunicatorSound() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!this.audioCtx && AudioCtx) {
        this.audioCtx = new AudioCtx();
      }
      if (this.audioCtx && this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }
      if (!this.audioCtx) return;

      const now = this.audioCtx.currentTime;
      // Futuristic 3-tone neural communicator chime (E6 -> G#6 -> B6)
      const freqs = [1318.5, 1661.2, 1975.5];
      freqs.forEach((freq, i) => {
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        osc.type = i === 1 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.05);
        gain.gain.setValueAtTime(0.2, now + i * 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.05 + 0.24);
        osc.connect(gain);
        gain.connect(this.audioCtx.destination);
        osc.start(now + i * 0.05);
        osc.stop(now + i * 0.05 + 0.25);
      });
    } catch (e) {
      console.warn('Communicator audio error:', e);
    }
  }

  speak(text, audioFile = null) {
    if (this.muted) return;

    // Determine target audio file if not explicitly passed
    if (!audioFile) {
      const scripts = this.getScripts();
      const match = scripts.find(s => s.text === text);
      if (match && match.audio) {
        audioFile = match.audio;
      }
    }

    const box = document.getElementById('ariaDialogBox');
    const isBoxVisible = box && !box.classList.contains('hidden');
    if (!this.inTour && !isBoxVisible && !audioFile) return;

    if (this.inTour && window.gameInstance && window.gameInstance.state === 'playing') return;

    // Anti-parrot throttle: in-game voice callouts cannot trigger faster than every 9 seconds
    const now = Date.now();
    if (this.lastSpokenTime && (now - this.lastSpokenTime < 9000) && !this.inTour) {
      return;
    }
    this.lastSpokenTime = now;

    // Clear any prior speech
    this.stopSpeech();

    // 1. Play futuristic communicator activation sound
    this.playCommunicatorSound();

    const widget = document.getElementById('ariaBotWidget');
    if (widget) widget.classList.add('speaking');

    // 2. Play high-quality studio WAV audio if available
    if (audioFile) {
      try {
        const audio = this.audioCache[audioFile] || new Audio(audioFile);
        audio.currentTime = 0;
        audio.volume = 1.0;
        this.voiceAudioElement = audio;

        audio.onended = () => {
          if (widget) widget.classList.remove('speaking');
          this.voiceAudioElement = null;
        };

        audio.onerror = () => {
          this.voiceAudioElement = null;
          this.speakSynthesisFallback(text);
        };

        const playPromise = audio.play();
        if (playPromise !== undefined) {
          playPromise.catch(() => {
            this.speakSynthesisFallback(text);
          });
        }
        return;
      } catch (e) {
        console.warn('Audio play error, falling back to synthesis:', e);
      }
    }

    // 3. Fallback to Web SpeechSynthesis for dynamic text or other languages
    this.speakSynthesisFallback(text);
  }

  speakSynthesisFallback(text) {
    if (this.muted) return;
    if (!('speechSynthesis' in window)) return;

    const widget = document.getElementById('ariaBotWidget');

    try {
      if (window.speechSynthesis.speaking) window.speechSynthesis.cancel();
      if (window.speechSynthesis.paused) window.speechSynthesis.resume();
    } catch (e) {}

    this.pendingSpeakTimeout = setTimeout(() => {
      this.pendingSpeakTimeout = null;
      try {
        const locale = this.getCurrentLocale();
        const langCode = locale === 'ru' ? 'ru-RU' : (locale === 'es' ? 'es-ES' : (locale === 'zh' ? 'zh-CN' : 'en-US'));

        if (!this.synthVoices || this.synthVoices.length === 0) {
          this.synthVoices = window.speechSynthesis.getVoices() || [];
        }

        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = langCode;
        utter.rate = 1.05;
        utter.pitch = 1.12;
        utter.volume = 1.0;

        if (this.synthVoices.length > 0) {
          const match = this.synthVoices.find(v => v.lang.toLowerCase().startsWith(locale.toLowerCase())) ||
                        this.synthVoices.find(v => v.lang.toLowerCase().includes(locale.toLowerCase()));
          if (match) utter.voice = match;
        }

        utter.onend = () => {
          if (widget) widget.classList.remove('speaking');
          this.currentUtterance = null;
        };

        utter.onerror = () => {
          if (widget) widget.classList.remove('speaking');
          this.currentUtterance = null;
        };

        this.currentUtterance = utter;
        window.speechSynthesis.speak(utter);

        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
      } catch (e) {
        console.warn('SpeechSynthesis error:', e);
        if (widget) widget.classList.remove('speaking');
      }
    }, 45);
  }

  stopSpeech() {
    if (this.voiceAudioElement) {
      try {
        this.voiceAudioElement.pause();
        this.voiceAudioElement.currentTime = 0;
      } catch (e) {}
      this.voiceAudioElement = null;
    }
    if (this.pendingSpeakTimeout) {
      clearTimeout(this.pendingSpeakTimeout);
      this.pendingSpeakTimeout = null;
    }
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (e) {}
    }
    const widget = document.getElementById('ariaBotWidget');
    if (widget) widget.classList.remove('speaking');
    this.currentUtterance = null;
  }
}

// Global registry
window.botAssistant = new BotAssistant();
window.ariaAssistant = window.botAssistant;
