// ============================================================================
// NEON OVERDRIVE // SPLASH LAUNCH SCREEN & FULLSCREEN LANDSCAPE CONTROLLER
// Handles cinematic loading, audio unlock, landscape lock & immersive fullscreen
// ============================================================================

(function() {
  'use strict';

  // Telemetry log lines during neural boot sequence
  const TELEMETRY_RU = [
    'ИНИЦИАЛИЗАЦИЯ КВАНТОВОГО ЯДРА v2.088...',
    'КАЛИБРОВКА ТАХИОННЫХ ДВИГАТЕЛЕЙ И ЩИТОВ...',
    'СИНХРОНИЗАЦИЯ БОЕВЫХ АНГАРОВ И ЧЕРТЕЖЕЙ...',
    'СКАНИРОВАНИЕ СЕКТОРА 7 НА АНОМАЛИИ БЕЗДНЫ...',
    'ЗАГРУЗКА МАТРИЦЫ СИНЕРГИЙ ОРУЖИЯ...',
    'ВСЕ СИСТЕМЫ В НОРМЕ. БОЕГОТОВНОСТЬ 100%.'
  ];

  const TELEMETRY_EN = [
    'BOOTING QUANTUM KERNEL v2.088...',
    'CALIBRATING TACHYON HYPERDRIVE & SHIELD EMITTERS...',
    'SYNCHRONIZING STARFIGHTER COMBAT BAY...',
    'SCANNING SECTOR 7 FOR VOID ANOMALIES & SWARM...',
    'INITIALIZING WEAPON SYNERGY MATRIX...',
    'ALL SYSTEMS NOMINAL. COMBAT READY 100%.'
  ];

  let isLoaded = false;
  let isLaunched = false;
  let progress = 0;

  // Cross-browser Fullscreen Helper
  function requestFullscreen() {
    const el = document.documentElement;
    const rfs = el.requestFullscreen || el.webkitRequestFullScreen || el.mozRequestFullScreen || el.msRequestFullscreen;
    if (rfs) {
      rfs.call(el).catch(err => {
        console.warn('Fullscreen request deferred or rejected by browser:', err);
      });
    }
  }

  // Cross-browser Landscape Lock Helper
  function lockLandscape() {
    try {
      if (screen.orientation && screen.orientation.lock) {
        screen.orientation.lock('landscape').catch(err => {
          console.warn('Screen orientation lock not permitted or supported:', err);
        });
      } else if (screen.lockOrientation) {
        screen.lockOrientation('landscape');
      } else if (screen.webkitLockOrientation) {
        screen.webkitLockOrientation('landscape');
      } else if (screen.mozLockOrientation) {
        screen.mozLockOrientation('landscape');
      }
    } catch (e) {
      console.warn('Orientation lock error:', e);
    }
  }

  // Check orientation and show warning if needed
  function checkOrientation() {
    const warning = document.getElementById('portraitWarningOverlay');
    if (!warning) return;
    
    // Check if device is held in portrait
    const isPortrait = window.innerHeight > window.innerWidth && window.innerWidth <= 1024;
    if (isPortrait) {
      warning.classList.remove('hidden-override');
    } else {
      warning.classList.add('hidden-override');
    }
  }

  // Launch transition: crossfade splash screen to start menu
  function launchGame() {
    if (isLaunched) return;
    isLaunched = true;

    // 1. Enter Fullscreen & Lock Landscape
    requestFullscreen();
    lockLandscape();

    // 2. Wake up Audio Engine with user gesture
    if (window.soundEngine) {
      try {
        window.soundEngine.init();
        if (window.soundEngine.ctx && window.soundEngine.ctx.state === 'suspended') {
          window.soundEngine.ctx.resume();
        }
        window.soundEngine.playLevelUp(); // Satisfying sci-fi power-up chime
      } catch (err) {
        console.warn('Sound engine init warning:', err);
      }
    }

    // 3. Cinematic Fade Out of Splash Screen
    const splash = document.getElementById('splashLoadingScreen');
    const startMenu = document.getElementById('startMenu');

    if (splash) {
      splash.classList.add('splash-fade-out');
      setTimeout(() => {
        splash.style.display = 'none';
      }, 700);
    }

    if (startMenu) {
      startMenu.classList.remove('hidden');
      startMenu.classList.add('menu-fade-in');
    }
  }

  // Progress Simulation Loop
  function startProgress() {
    const bar = document.getElementById('splashProgressBar');
    const percent = document.getElementById('splashProgressPercent');
    const telemetry = document.getElementById('splashTelemetry');
    const launchBtn = document.getElementById('splashLaunchBtn');
    const lang = (window.i18n && window.i18n.currentLocale === 'en') ? 'en' : 'ru';
    const lines = lang === 'en' ? TELEMETRY_EN : TELEMETRY_RU;

    const startTime = performance.now();
    const duration = 2000; // 2 seconds smooth loading

    function update(now) {
      const elapsed = now - startTime;
      let targetProgress = Math.min(100, Math.floor((elapsed / duration) * 100));

      if (progress < targetProgress) {
        progress = targetProgress;
        if (bar) bar.style.width = `${progress}%`;
        if (percent) percent.textContent = `${progress}%`;

        // Update telemetry log according to phase
        const step = Math.min(lines.length - 1, Math.floor((progress / 100) * lines.length));
        if (telemetry) telemetry.textContent = lines[step];
      }

      if (progress < 100) {
        requestAnimationFrame(update);
      } else {
        // Loading Complete!
        isLoaded = true;
        if (telemetry) {
          telemetry.textContent = lang === 'en' 
            ? '⚡ ALL SYSTEMS ONLINE. PRESS ANYWHERE TO LAUNCH' 
            : '⚡ ВСЕ СИСТЕМЫ В НОРМЕ. НАЖМИТЕ ДЛЯ СТАРТА';
        }
        if (launchBtn) {
          launchBtn.classList.remove('hidden');
          launchBtn.classList.add('pulse-anim');
        }

        const splash = document.getElementById('splashLoadingScreen');
        if (splash) {
          splash.classList.add('ready-to-launch');
        }
      }
    }

    requestAnimationFrame(update);
  }

  // Initialization on DOMContentLoaded
  document.addEventListener('DOMContentLoaded', () => {
    const splash = document.getElementById('splashLoadingScreen');
    const launchBtn = document.getElementById('splashLaunchBtn');
    const btnFullscreen = document.getElementById('btnToggleFullscreen');

    // Tap/Click on splash screen to launch once loaded
    if (splash) {
      splash.addEventListener('click', () => {
        if (isLoaded) {
          launchGame();
        }
      });
      splash.addEventListener('touchend', (e) => {
        if (isLoaded) {
          e.preventDefault();
          launchGame();
        }
      }, { passive: false });
    }

    if (launchBtn) {
      launchBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        launchGame();
      });
    }

    // Optional manual fullscreen toggle button
    if (btnFullscreen) {
      btnFullscreen.addEventListener('click', () => {
        if (!document.fullscreenElement) {
          requestFullscreen();
          lockLandscape();
        } else {
          if (document.exitFullscreen) document.exitFullscreen();
        }
      });
    }

    // Orientation listeners
    window.addEventListener('resize', checkOrientation);
    window.addEventListener('orientationchange', () => {
      setTimeout(checkOrientation, 200);
      lockLandscape();
    });

    checkOrientation();
    startProgress();
  });

  // Global exports for controls
  window.requestGameFullscreen = requestFullscreen;
  window.lockGameLandscape = lockLandscape;
})();
