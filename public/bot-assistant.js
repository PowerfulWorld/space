// ============================================================================
// NEON OVERDRIVE // A.R.I.A. (AUTONOMOUS RECONNAISSANCE & INTELLIGENCE ASSISTANT)
// Interactive Voice Bot & Menu Tour Guide
// Speaks in current interface locale (Default: English / Russian / Spanish / Chinese)
// Uses Web SpeechSynthesis API with fallback holographic audio waves
// ============================================================================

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

    this.initAudioAndVoices();

    // Tour scripts localized for EN, RU, ES, ZH
    this.tourScripts = {
      en: [
        {
          elementId: 'startMenu',
          title: 'GREETINGS, PILOT',
          text: 'Welcome to NEON OVERDRIVE 2088. I am A.R.I.A., your neural combat assistant. Allow me to guide you through your tactical command nexus.',
          spotlight: null
        },
        {
          elementId: 'btnOpenHangar',
          title: 'COMBAT HANGAR & SHIPS',
          text: 'Here you select your Starfighter chassis. Each vessel boasts unique speed, armor, hull regeneration, and signature starting weapons.',
          spotlight: 'btnOpenHangar'
        },
        {
          elementId: 'sectorSelector',
          title: 'GALACTIC SECTORS',
          text: 'Choose your combat sortie destination. The galaxy features 5 distinct sectors: from Cyber Nexus to the Scylla Bio-Void and Event Horizon.',
          spotlight: 'sectorSelector'
        },
        {
          elementId: 'btnOpenAcademy',
          title: 'PILOT CADET ACADEMY',
          text: 'Mandatory for all new pilots! Complete this interactive flight course to master thrusters, phase dashing, weapons and the Overdrive protocol.',
          spotlight: 'btnOpenAcademy'
        },
        {
          elementId: 'btnOpenShop',
          title: 'CYBER ARSENAL & SHOP',
          text: 'Visit the Cyber Shop to acquire aesthetic ship skins, radiant thruster engine trails, and seasonal passes. Strictly zero pay-to-win!',
          spotlight: 'btnOpenShop'
        },
        {
          elementId: 'btnOpenAchievements',
          title: 'EVENTS & ACHIEVEMENTS',
          text: 'Track your combat merits, complete challenging operational trials, and claim lucrative plasma credit rewards to fuel your hangar.',
          spotlight: 'btnOpenAchievements'
        },
        {
          elementId: 'btnOpenLeaderboard',
          title: 'HALL OF FAME',
          text: 'Inspect the galaxy-wide leaderboard. Compete against elite pilots across all sectors for the highest survival scores and kill records.',
          spotlight: 'btnOpenLeaderboard'
        },
        {
          elementId: 'btnHowToPlay',
          title: 'WEAPON SYNERGIES',
          text: 'Master the secret weapon evolution recipes! Combine max level 5 weapons with their passive modules to forge legendary weapons.',
          spotlight: 'btnHowToPlay'
        },
        {
          elementId: 'btnOpenSettings',
          title: 'SYSTEM SETTINGS',
          text: 'Configure graphics quality, CRT scanlines, neon bloom glow, audio synthesizer volumes, and control schemes to your preference.',
          spotlight: 'btnOpenSettings'
        },
        {
          elementId: 'btnQuickLaunch',
          title: 'READY FOR SORTIE',
          text: 'All systems calibrated and verified. Hit Quick Launch or select your starfighter when ready. Good hunting among the stars, Pilot!',
          spotlight: 'btnQuickLaunch'
        }
      ],
      ru: [
        {
          elementId: 'startMenu',
          title: 'ПРИВЕТСТВУЮ, ПИЛОТ',
          text: 'Добро пожаловать в NEON OVERDRIVE 2088. Я — A.R.I.A., ваш бортовой квантовый ассистент. Позвольте провести краткий инструктаж по командному меню.',
          spotlight: null
        },
        {
          elementId: 'btnOpenHangar',
          title: 'АНГАР ЗВЕЗДОЛЕТОВ',
          text: 'Здесь вы выбираете боевой корабль. Каждый корпус обладает уникальной скоростью, броней корпуса, пассивными бонусами и стартовым орудием.',
          spotlight: 'btnOpenHangar'
        },
        {
          elementId: 'sectorSelector',
          title: 'СЕКТОРА ГАЛАКТИКИ',
          text: 'Здесь выбирается цель боевого вылета. Доступно 5 секторов: от Неонового Нексуса до Био-Бездны Сциллы и Горизонта Событий с сингулярностями.',
          spotlight: 'sectorSelector'
        },
        {
          elementId: 'btnOpenAcademy',
          title: 'АКАДЕМИЯ ПИЛОТОВ',
          text: 'Обязательный интерактивный курс перед вылетом в открытый космос. Обучает двигателям, фазовому рывку, радару и ультимейту Overdrive.',
          spotlight: 'btnOpenAcademy'
        },
        {
          elementId: 'btnOpenShop',
          title: 'КИБЕР-МАГАЗИН',
          text: 'Здесь можно приобрести визуальные скины для кораблей, неоновые шлейфы двигателей и боевой пропуск. Строго без доната, влияющего на победу!',
          spotlight: 'btnOpenShop'
        },
        {
          elementId: 'btnOpenAchievements',
          title: 'ДОСТИЖЕНИЯ И ИВЕНТЫ',
          text: 'Здесь собрана богатая коллекция ваших боевых заслуг. Выполняйте испытания и забирайте награды в плазма-кристаллах!',
          spotlight: 'btnOpenAchievements'
        },
        {
          elementId: 'btnOpenLeaderboard',
          title: 'ЗАЛ СЛАВЫ И РЕКОРДЫ',
          text: 'Таблица лучших пилотов сектора. Сражайтесь за максимальный счет, уничтожайте тысячи врагов и впишите свой позывной в топ!',
          spotlight: 'btnOpenLeaderboard'
        },
        {
          elementId: 'btnHowToPlay',
          title: 'СИНЕРГИИ ОРУЖИЯ',
          text: 'Изучите секретные формулы легендарных эволюций оружия. Прокачайте пушку до 5 уровня и возьмите пассивку для создания супер-оружия.',
          spotlight: 'btnHowToPlay'
        },
        {
          elementId: 'btnOpenSettings',
          title: 'СИСТЕМНЫЕ НАСТРОЙКИ',
          text: 'Тонкая настройка графики, неонового свечения, CRT-сканлайнов, громкости музыки и звуков синтезатора, а также прицела.',
          spotlight: 'btnOpenSettings'
        },
        {
          elementId: 'btnQuickLaunch',
          title: 'БОЕГОТОВНОСТЬ 100%',
          text: 'Все системы в норме. Нажимайте Быстрый Старт или разверните ангар. Удачной охоты среди звезд, пилот!',
          spotlight: 'btnQuickLaunch'
        }
      ],
      es: [
        {
          elementId: 'startMenu',
          title: 'SALUDOS, PILOTO',
          text: 'Bienvenido a NEON OVERDRIVE. Soy A.R.I.A., tu asistente táctica. Permíteme guiarte por el centro de mando.',
          spotlight: null
        },
        {
          elementId: 'btnOpenHangar',
          title: 'HANGAR DE COMBATE',
          text: 'Aquí seleccionas tu nave. Cada chasis cuenta con velocidad, blindaje y armas iniciales únicas.',
          spotlight: 'btnOpenHangar'
        },
        {
          elementId: 'sectorSelector',
          title: 'SECTORES GALÁCTICOS',
          text: 'Elige tu destino de combate entre los 5 sectores galácticos disponibles.',
          spotlight: 'sectorSelector'
        },
        {
          elementId: 'btnOpenAcademy',
          title: 'ACADEMIA DE VUELO',
          text: 'Curso de entrenamiento obligatorio. Aprende maniobras, impulso de fase y el modo Overdrive.',
          spotlight: 'btnOpenAcademy'
        },
        {
          elementId: 'btnOpenShop',
          title: 'TIENDA CIBER',
          text: 'Adquiere skins personalizadas y estelas de motor. Cero pay-to-win garantizado.',
          spotlight: 'btnOpenShop'
        },
        {
          elementId: 'btnOpenAchievements',
          title: 'LOGROS Y EVENTOS',
          text: 'Completa desafíos de combate y reclama jugosas recompensas en créditos de plasma.',
          spotlight: 'btnOpenAchievements'
        },
        {
          elementId: 'btnOpenLeaderboard',
          title: 'CLASIFICACIÓN',
          text: 'Consulta el salón de la fama y compite contra los mejores pilotos de la galaxia.',
          spotlight: 'btnOpenLeaderboard'
        },
        {
          elementId: 'btnQuickLaunch',
          title: 'LISTO PARA EL DESPEGUE',
          text: 'Sistemas en línea. Pulsa Despegue Rápido cuando estés listo. ¡Buena suerte, piloto!',
          spotlight: 'btnQuickLaunch'
        }
      ],
      zh: [
        {
          elementId: 'startMenu',
          title: '飞行员，欢迎登舰',
          text: '欢迎来到 NEON OVERDRIVE 2088。我是 A.R.I.A.，您的智能战术助理。让我带您熟悉战术指挥中心。',
          spotlight: null
        },
        {
          elementId: 'btnOpenHangar',
          title: '战机作战机库',
          text: '在此选择您的星际战机。每艘机体具备专属速度、护甲与标志性初始武器。',
          spotlight: 'btnOpenHangar'
        },
        {
          elementId: 'sectorSelector',
          title: '银河星区导航',
          text: '选择出击作战星区。涵盖从霓虹核心到斯库拉生物深渊等五大星区。',
          spotlight: 'sectorSelector'
        },
        {
          elementId: 'btnOpenAcademy',
          title: '飞行员学员学院',
          text: '必修交互训练教程，助您熟练掌握推进、相位冲刺、雷达与超频大招。',
          spotlight: 'btnOpenAcademy'
        },
        {
          elementId: 'btnOpenShop',
          title: '赛博军火商店',
          text: '在此选购外观涂装与尾焰特效。纯粹竞技，严禁数值充值破坏平衡！',
          spotlight: 'btnOpenShop'
        },
        {
          elementId: 'btnOpenAchievements',
          title: '作战成就与活动',
          text: '查看您的辉煌战绩，达成挑战目标并领取丰厚的等离子晶体奖励！',
          spotlight: 'btnOpenAchievements'
        },
        {
          elementId: 'btnQuickLaunch',
          title: '全系统就绪',
          text: '战舰已完成校准。准备就绪即可点击快速出击。祝您狩猎愉快，飞行员！',
          spotlight: 'btnQuickLaunch'
        }
      ]
    };

    this.createUI();
  }

  createUI() {
    // Floating Holographic Assistant Widget in Bottom Left
    const widget = document.createElement('div');
    widget.id = 'ariaBotWidget';
    widget.className = 'aria-bot-widget';
    widget.innerHTML = `
      <div class="aria-avatar-circle" id="ariaAvatarBtn" title="A.R.I.A. AI Guide / Нажмите для экскурсии">
        <div class="aria-hologram-glow"></div>
        <div class="aria-face">🤖</div>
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
            <span class="aria-dot">●</span>
            <span>A.R.I.A. • БОРТОВОЙ АССИСТЕНТ</span>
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
          <span class="aria-counter" id="ariaCounter">1 / 10</span>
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

  getScripts() {
    const locale = this.getCurrentLocale();
    return this.tourScripts[locale] || this.tourScripts.en;
  }

  startTour() {
    this.currentStep = 0;
    const box = document.getElementById('ariaDialogBox');
    if (box) box.classList.remove('hidden');

    this.showStep(0);
  }

  stopTour() {
    this.stopSpeech();
    this.clearSpotlight();
    const box = document.getElementById('ariaDialogBox');
    if (box) box.classList.add('hidden');
    const widget = document.getElementById('ariaBotWidget');
    if (widget) widget.classList.remove('speaking');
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
    const scripts = this.getScripts();
    if (this.currentStep < scripts.length - 1) {
      this.currentStep++;
      this.showStep(this.currentStep);
    } else {
      this.stopTour();
    }
  }

  showStep(idx) {
    const scripts = this.getScripts();
    const step = scripts[idx];
    if (!step) return;

    // Update Text UI
    const titleEl = document.getElementById('ariaStepTitle');
    const textEl = document.getElementById('ariaTextBubble');
    const counterEl = document.getElementById('ariaCounter');
    const nextBtn = document.getElementById('ariaBtnNext');

    if (titleEl) titleEl.textContent = step.title;
    if (textEl) textEl.textContent = step.text;
    if (counterEl) counterEl.textContent = `${idx + 1} / ${scripts.length}`;
    if (nextBtn) {
      nextBtn.textContent = idx === scripts.length - 1 ? 'FINISH ✓' : 'NEXT STEP ⏩';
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

    // Voice Speech Synthesis
    this.speak(step.text);
  }

  clearSpotlight() {
    document.querySelectorAll('.aria-spotlight-pulse').forEach((el) => {
      el.classList.remove('aria-spotlight-pulse');
    });
  }

  speakCurrentStep() {
    const scripts = this.getScripts();
    const step = scripts[this.currentStep];
    if (step) this.speak(step.text);
  }

  initAudioAndVoices() {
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

  speak(text) {
    if (this.muted) return;

    // 1. Always play the futuristic communicator activation sound
    this.playCommunicatorSound();

    const widget = document.getElementById('ariaBotWidget');
    if (widget) widget.classList.add('speaking');

    if (!('speechSynthesis' in window)) {
      console.warn('SpeechSynthesis not supported on this platform.');
      return;
    }

    // Cancel prior speech and unstick paused state
    try {
      if (window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
      }
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
    } catch (e) {}

    // Small delay to allow Chrome speech engine to cleanly reset
    setTimeout(() => {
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

        // Try to find matching voice
        if (this.synthVoices.length > 0) {
          const match = this.synthVoices.find(v => v.lang.toLowerCase().startsWith(locale.toLowerCase())) ||
                        this.synthVoices.find(v => v.lang.toLowerCase().includes(locale.toLowerCase()));
          if (match) utter.voice = match;
        }

        utter.onend = () => {
          if (widget) widget.classList.remove('speaking');
          this.currentUtterance = null;
        };

        utter.onerror = (err) => {
          if (widget) widget.classList.remove('speaking');
          this.currentUtterance = null;
        };

        // Retain reference on instance to prevent Chromium garbage collection bug
        this.currentUtterance = utter;

        window.speechSynthesis.speak(utter);

        // Resume immediately if stuck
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
