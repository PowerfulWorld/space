// ============================================================================
// NEON OVERDRIVE // SPLASH LAUNCH SCREEN & FULLSCREEN LANDSCAPE CONTROLLER
// Handles cinematic loading, audio unlock, landscape lock & immersive fullscreen
// ============================================================================

(function() {
  'use strict';

  const TELEMETRY_RU = [
    'ЗАГРУЗКА РЕСУРСОВ...',
    'СИСТЕМЫ ГОТОВЫ.'
  ];

  const TELEMETRY_EN = [
    'LOADING ASSETS...',
    'SYSTEMS READY.'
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
    checkOrientation();

    // 2. Wake up Audio Engine with user gesture
    if (window.soundEngine) {
      try {
        window.soundEngine.init();
        if (window.soundEngine.ctx && window.soundEngine.ctx.state === 'suspended') {
          window.soundEngine.ctx.resume();
        }
        if (typeof window.soundEngine.playSortieLaunch === 'function') window.soundEngine.playSortieLaunch(); else window.soundEngine.playLevelUp();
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
    const lang = (window.i18n && window.i18n.currentLocale === 'ru') ? 'ru' : 'en';
    const lines = lang === 'ru' ? TELEMETRY_RU : TELEMETRY_EN;

    const startTime = performance.now();
    const duration = 350; // Fast launch without artificial loader stall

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
          telemetry.textContent = lang === 'ru'
            ? 'ГОТОВО К ЗАПУСКУ'
            : 'READY TO LAUNCH';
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

    // Tap/Click on splash screen to launch (responsive immediately)
    if (splash) {
      splash.addEventListener('click', () => {
        launchGame();
      });
      splash.addEventListener('touchend', (e) => {
        e.preventDefault();
        launchGame();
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
    setTimeout(checkOrientation, 150);
    startProgress();
  });

  // Global exports for controls
  window.requestGameFullscreen = requestFullscreen;
  window.lockGameLandscape = lockLandscape;
})();
