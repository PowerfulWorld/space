// ============================================================================
// NEON OVERDRIVE // XBOX CONTROLLER & CUSTOM KEYBINDINGS MANAGER
// Full support for Xbox One / Series / 360 / Elite controllers, dual-stick aiming,
// D-Pad navigation, haptic rumble feedback, and customizable key/button remapping.
// ============================================================================

const XBOX_BUTTON_NAMES = {
  0: 'A (Button)',
  1: 'B (Button)',
  2: 'X (Button)',
  3: 'Y (Button)',
  4: 'LB (Left Bumper)',
  5: 'RB (Right Bumper)',
  6: 'LT (Left Trigger)',
  7: 'RT (Right Trigger)',
  8: 'View / Back ⧉',
  9: 'Menu / Start ☰',
  10: 'LS (Left Stick Click)',
  11: 'RS (Right Stick Click)',
  12: 'D-Pad Up ⬆️',
  13: 'D-Pad Down ⬇️',
  14: 'D-Pad Left ⬅️',
  15: 'D-Pad Right ➡️',
  16: 'Xbox Guide ⮾'
};

const DEFAULT_BINDINGS = {
  moveUp: {
    labelRu: 'Движение Вверх',
    labelEn: 'Move Up',
    keys: ['KeyW', 'ArrowUp'],
    padButtons: [12] // D-Pad Up
  },
  moveDown: {
    labelRu: 'Движение Вниз',
    labelEn: 'Move Down',
    keys: ['KeyS', 'ArrowDown'],
    padButtons: [13] // D-Pad Down
  },
  moveLeft: {
    labelRu: 'Движение Влево',
    labelEn: 'Move Left',
    keys: ['KeyA', 'ArrowLeft'],
    padButtons: [14] // D-Pad Left
  },
  moveRight: {
    labelRu: 'Движение Вправо',
    labelEn: 'Move Right',
    keys: ['KeyD', 'ArrowRight'],
    padButtons: [15] // D-Pad Right
  },
  dash: {
    labelRu: 'Фазовый Рывок (Dash)',
    labelEn: 'Phase Dash',
    keys: ['Space'],
    mouseButtons: [2], // RMB
    padButtons: [0, 4, 7] // A, LB, RT
  },
  ultimate: {
    labelRu: 'Суперспособность [Q]',
    labelEn: 'Super-Ability (Ultimate)',
    keys: ['KeyQ'],
    mouseButtons: [],
    padButtons: [2] // X (Button)
  },
  overdrive: {
    labelRu: 'Режим Overdrive',
    labelEn: 'Overdrive Protocol',
    keys: ['KeyE', 'KeyF'],
    mouseButtons: [],
    padButtons: [3, 5, 6] // Y, RB, LT
  },
  pause: {
    labelRu: 'Пауза / Меню',
    labelEn: 'Pause / Menu',
    keys: ['Escape', 'KeyP'],
    mouseButtons: [],
    padButtons: [9, 8] // Start, Back
  }
};

class ControlsManager {
  constructor() {
    this.storageKey = 'neon_custom_controls_v2';
    this.bindings = this.loadBindings();
    this.deadzone = 0.16;
    this.vibrationEnabled = true;

    // Active gamepad state
    this.gamepadIndex = null;
    this.lastButtonStates = {};
    this.prevAxes = [0, 0, 0, 0];
    this.isRebinding = false;
    this.rebindTarget = null; // { action, deviceType: 'keyboard'|'gamepad' }

    // Menu Navigation State (Stick & D-Pad navigation across all menus)
    this.focusedElement = null;
    this.activeMenuContainer = null;
    this.navHeld = false;
    this.navStartTime = 0;
    this.lastNavTime = 0;
    this.lastMenuButtons = {};
    this.gamepadModeActive = false;

    this.initGamepadListeners();
    this.initPointerListeners();
    this.loadPreferences();
    this.startMenuLoop();
  }

  loadPreferences() {
    try {
      const vib = localStorage.getItem('neon_controller_vibration');
      if (vib !== null) this.vibrationEnabled = vib === 'true';
      const dz = localStorage.getItem('neon_controller_deadzone');
      if (dz !== null) this.deadzone = parseFloat(dz) || 0.16;
    } catch (_) {}
  }

  savePreferences() {
    try {
      localStorage.setItem('neon_controller_vibration', this.vibrationEnabled.toString());
      localStorage.setItem('neon_controller_deadzone', this.deadzone.toString());
    } catch (_) {}
  }

  loadBindings() {
    try {
      const raw = localStorage.getItem(this.storageKey);
      if (raw) {
        const loaded = JSON.parse(raw);
        // Merge with defaults to ensure all actions are present
        const merged = JSON.parse(JSON.stringify(DEFAULT_BINDINGS));
        for (const act of Object.keys(DEFAULT_BINDINGS)) {
          if (loaded[act]) {
            if (Array.isArray(loaded[act].keys)) merged[act].keys = loaded[act].keys;
            if (Array.isArray(loaded[act].mouseButtons)) merged[act].mouseButtons = loaded[act].mouseButtons;
            if (Array.isArray(loaded[act].padButtons)) merged[act].padButtons = loaded[act].padButtons;
          }
        }
        return merged;
      }
    } catch (e) {
      console.warn('Could not load custom controls', e);
    }
    return JSON.parse(JSON.stringify(DEFAULT_BINDINGS));
  }

  saveBindings() {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.bindings));
    } catch (e) {
      console.warn('Could not save custom controls', e);
    }
  }

  resetToDefaults() {
    this.bindings = JSON.parse(JSON.stringify(DEFAULT_BINDINGS));
    this.saveBindings();
    this.renderUI();
  }

  initGamepadListeners() {
    window.addEventListener('gamepadconnected', (e) => {
      this.gamepadIndex = e.gamepad.index;
      console.log(`[Controls] Gamepad connected: ${e.gamepad.id} (Index: ${e.gamepad.index})`);
      this.updateStatusBadge();
      if (window.soundEngine) {
        window.soundEngine.ensureContext();
      }
    });

    window.addEventListener('gamepaddisconnected', (e) => {
      console.log(`[Controls] Gamepad disconnected: ${e.gamepad.id}`);
      if (this.gamepadIndex === e.gamepad.index) {
        this.gamepadIndex = null;
      }
      this.updateStatusBadge();
    });
  }

  getActiveGamepad() {
    if (!navigator.getGamepads) return null;
    const pads = navigator.getGamepads();
    if (this.gamepadIndex !== null && pads[this.gamepadIndex]) {
      return pads[this.gamepadIndex];
    }
    // Auto-detect first connected gamepad
    for (let i = 0; i < pads.length; i++) {
      if (pads[i] && pads[i].connected) {
        this.gamepadIndex = i;
        return pads[i];
      }
    }
    return null;
  }

  isGamepadConnected() {
    return this.getActiveGamepad() !== null;
  }

  getGamepadName() {
    const pad = this.getActiveGamepad();
    if (!pad) return 'Нет подключенного геймпада';
    const id = pad.id || '';
    if (id.toLowerCase().includes('xbox')) return `Xbox Контроллер (${pad.id.split('(')[0].trim()})`;
    if (id.toLowerCase().includes('playstation') || id.toLowerCase().includes('dual')) return `PlayStation Контроллер`;
    return pad.id.split('(')[0].trim() || 'Стандартный Геймпад';
  }

  // Haptic Dual-Rumble Feedback
  triggerHapticRumble(duration = 140, weak = 0.5, strong = 0.5) {
    if (!this.vibrationEnabled) return;
    const pad = this.getActiveGamepad();
    if (!pad) return;

    if (pad.vibrationActuator && typeof pad.vibrationActuator.playEffect === 'function') {
      try {
        pad.vibrationActuator.playEffect('dual-rumble', {
          startDelay: 0,
          duration: Math.min(1000, duration),
          weakMagnitude: Math.min(1, Math.max(0, weak)),
          strongMagnitude: Math.min(1, Math.max(0, strong))
        }).catch(() => {});
      } catch (_) {}
    } else if (navigator.vibrate) {
      try {
        navigator.vibrate(duration);
      } catch (_) {}
    }
  }

  // Check if an action is currently triggered by keyboard or mouse
  isActionActive(actionName, keysState, mouseState = null) {
    const act = this.bindings[actionName];
    if (!act) return false;

    // Check keyboard
    if (keysState && act.keys) {
      for (const k of act.keys) {
        if (keysState[k]) return true;
      }
    }

    // Check mouse
    if (mouseState && act.mouseButtons) {
      for (const mb of act.mouseButtons) {
        if (mb === 0 && mouseState.isDown) return true;
        if (mb === 2 && mouseState.isRightDown) return true;
      }
    }

    // Check gamepad
    const pad = this.getActiveGamepad();
    if (pad && act.padButtons) {
      for (const bIdx of act.padButtons) {
        if (pad.buttons[bIdx] && pad.buttons[bIdx].pressed) return true;
      }
    }

    return false;
  }

  // Primary Gameplay Loop Update: Movement, Twin-Stick Aiming, Buttons
  updateGameInput(game, dt) {
    const p = game.player;
    if (!p || p.isDead) return;

    const pad = this.getActiveGamepad();

    // 1. Movement Vector (Keyboard WASD/Arrows + Left Stick + D-Pad)
    let mx = 0;
    let my = 0;

    // Keyboard checks via custom bindings
    if (this.isActionActive('moveUp', game.keys)) my -= 1;
    if (this.isActionActive('moveDown', game.keys)) my += 1;
    if (this.isActionActive('moveLeft', game.keys)) mx -= 1;
    if (this.isActionActive('moveRight', game.keys)) mx += 1;

    // Gamepad Left Stick Movement
    if (pad && pad.axes) {
      const lx = pad.axes[0] || 0;
      const ly = pad.axes[1] || 0;
      if (Math.abs(lx) > this.deadzone) mx += lx;
      if (Math.abs(ly) > this.deadzone) my += ly;
    }

    // Virtual Touch Joystick input
    if (game.touchJoystick && game.touchJoystick.active) {
      mx += game.touchJoystick.dx;
      my += game.touchJoystick.dy;
    }

    const moveLen = Math.hypot(mx, my);
    if (!p.isDashing) {
      if (moveLen > 0) {
        const factor = Math.min(1, moveLen);
        p.vx = (mx / moveLen) * p.speed * factor;
        p.vy = (my / moveLen) * p.speed * factor;
      } else {
        p.vx *= Math.pow(0.001, dt);
        p.vy *= Math.pow(0.001, dt);
      }
    }

    // 2. Aiming: Right Stick (Twin-Stick Aiming) or Auto-Aim or Mouse with Smooth Target Hysteresis
    let rightStickAngle = null;
    if (pad && pad.axes && pad.axes.length >= 4) {
      const rx = pad.axes[2] || 0;
      const ry = pad.axes[3] || 0;
      const stickMag = Math.hypot(rx, ry);
      if (stickMag > this.deadzone * 1.4) {
        rightStickAngle = Math.atan2(ry, rx);
      }
    }

    if (game.updateAimAngle) {
      game.updateAimAngle(p, dt, rightStickAngle);
    } else {
      if (rightStickAngle !== null) {
        p.angle = rightStickAngle;
      } else if (game.autoAim) {
        const nearest = game.getNearestEnemy(p.x, p.y, 650);
        if (nearest) {
          p.angle = Math.atan2(nearest.y - p.y, nearest.x - p.x);
        } else if (moveLen > 0.1) {
          p.angle = Math.atan2(p.vy, p.vx);
        }
      } else {
        p.angle = Math.atan2(game.mouse.worldY - p.y, game.mouse.worldX - p.x);
      }
    }

    // 3. Button Press Edge-Detection (Dash, Overdrive, Pause)
    if (pad && pad.buttons) {
      // Dash
      if (this.isButtonPressedEdge(pad, this.bindings.dash.padButtons)) {
        game.triggerPlayerDash();
      }

      // Ultimate / Super-Ability (Gamepad X / button 2)
      if (this.bindings.ultimate && this.isButtonPressedEdge(pad, this.bindings.ultimate.padButtons)) {
        game.triggerPlayerUltimate();
      }

      // Overdrive
      if (this.isButtonPressedEdge(pad, this.bindings.overdrive.padButtons)) {
        game.triggerOverdrive();
      }

      // Pause / Menu
      if (this.isButtonPressedEdge(pad, this.bindings.pause.padButtons)) {
        game.togglePause();
      }

      // Upgrade Card Selection on Level-Up screen with Gamepad
      if (game.state === 'levelup') {
        const cards = document.querySelectorAll('#upgradeCards .upgrade-card');
        if (cards && cards.length > 0) {
          if (this.isButtonPressedEdge(pad, [0])) { // A button picks first / hovered card
            if (cards[0]) cards[0].click();
          } else if (this.isButtonPressedEdge(pad, [2])) { // X button picks second card
            if (cards[1]) cards[1].click();
          } else if (this.isButtonPressedEdge(pad, [3])) { // Y button picks third card
            if (cards[2]) cards[2].click();
          }
        }
      }

      // Store current button states for next frame edge detection
      pad.buttons.forEach((b, idx) => {
        this.lastButtonStates[idx] = b.pressed;
      });
    }
  }

  isButtonPressedEdge(pad, buttonIndices) {
    if (!buttonIndices || !Array.isArray(buttonIndices)) return false;
    for (const idx of buttonIndices) {
      const isPressed = pad.buttons[idx] && pad.buttons[idx].pressed;
      const wasPressed = !!this.lastButtonStates[idx];
      if (isPressed && !wasPressed) return true;
    }
    return false;
  }

  // Format key code into human readable label
  formatKeyLabel(code) {
    if (!code) return '—';
    if (code.startsWith('Key')) return code.substring(3);
    if (code.startsWith('Digit')) return code.substring(5);
    if (code === 'Space') return 'Spacebar ␣';
    if (code === 'Escape') return 'ESC';
    if (code === 'ArrowUp') return 'Up ⬆️';
    if (code === 'ArrowDown') return 'Down ⬇️';
    if (code === 'ArrowLeft') return 'Left ⬅️';
    if (code === 'ArrowRight') return 'Right ➡️';
    if (code === 'Enter') return 'Enter ↵';
    if (code === 'ShiftLeft' || code === 'ShiftRight') return 'Shift';
    if (code === 'ControlLeft' || code === 'ControlRight') return 'Ctrl';
    return code;
  }

  formatPadButtonLabel(btnIdx) {
    if (btnIdx === undefined || btnIdx === null) return '—';
    return XBOX_BUTTON_NAMES[btnIdx] || `Button ${btnIdx}`;
  }

  // Interactive Rebinding Routine
  startRebinding(actionKey, deviceType) {
    this.isRebinding = true;
    this.rebindTarget = { actionKey, deviceType };

    const statusEl = document.getElementById('controlsRebindNotice');
    if (statusEl) {
      statusEl.classList.remove('hidden');
      const isRu = (window.i18n && window.i18n.currentLocale === 'ru');
      const act = this.bindings[actionKey];
      const name = act ? (isRu ? act.labelRu : act.labelEn) : actionKey;
      statusEl.innerHTML = `
        <div class="rebind-active-alert">
          <span class="pulsing-dot">●</span> 
          <span>${isRu ? 'НАЖМИТЕ КЛАВИШУ ИЛИ КНОПКУ XBOX ДЛЯ:' : 'PRESS KEY OR XBOX BUTTON FOR:'} <strong>${name.toUpperCase()}</strong>...</span>
          <button class="cancel-rebind-btn" id="btnCancelRebind">${isRu ? 'ОТМЕНА (ESC)' : 'CANCEL (ESC)'}</button>
        </div>
      `;
      const cancelBtn = document.getElementById('btnCancelRebind');
      if (cancelBtn) {
        cancelBtn.onclick = () => this.cancelRebinding();
      }
    }

    // Keyboard listener for rebind
    const keyHandler = (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.code === 'Escape') {
        this.cancelRebinding();
        cleanup();
        return;
      }
      this.assignBinding(actionKey, 'keyboard', e.code);
      cleanup();
    };

    // Gamepad polling loop for rebind
    let padInterval = setInterval(() => {
      if (!this.isRebinding) {
        clearInterval(padInterval);
        return;
      }
      const pad = this.getActiveGamepad();
      if (pad && pad.buttons) {
        for (let i = 0; i < pad.buttons.length; i++) {
          if (pad.buttons[i].pressed) {
            this.assignBinding(actionKey, 'gamepad', i);
            clearInterval(padInterval);
            cleanup();
            return;
          }
        }
      }
    }, 50);

    const cleanup = () => {
      window.removeEventListener('keydown', keyHandler, true);
      clearInterval(padInterval);
    };

    window.addEventListener('keydown', keyHandler, { capture: true, once: true });
  }

  cancelRebinding() {
    this.isRebinding = false;
    this.rebindTarget = null;
    const statusEl = document.getElementById('controlsRebindNotice');
    if (statusEl) statusEl.classList.add('hidden');
    this.renderUI();
  }

  assignBinding(actionKey, deviceType, value) {
    this.isRebinding = false;
    this.rebindTarget = null;
    const act = this.bindings[actionKey];
    if (!act) return;

    if (deviceType === 'keyboard') {
      act.keys = [value];
    } else if (deviceType === 'gamepad') {
      act.padButtons = [value];
    }

    this.saveBindings();
    const statusEl = document.getElementById('controlsRebindNotice');
    if (statusEl) statusEl.classList.add('hidden');

    if (window.soundEngine) window.soundEngine.playLevelUp();
    this.renderUI();
  }

  updateStatusBadge() {
    const badge = document.getElementById('gamepadConnectionBadge');
    if (badge) {
      const isConn = this.isGamepadConnected();
      const isRu = (window.i18n && window.i18n.currentLocale === 'ru');
      badge.className = `gamepad-badge ${isConn ? 'connected' : 'disconnected'}`;
      badge.innerHTML = isConn
        ? `🟢 ${this.getGamepadName().toUpperCase()} ${isRu ? 'ПОДКЛЮЧЕН' : 'CONNECTED'}`
        : `${isRu ? '⚪ ГЕЙМПАД НЕ ОБНАРУЖЕН (ПОДКЛЮЧИТЕ XBOX ЧЕРЕЗ USB / BLUETOOTH)' : '⚪ NO GAMEPAD DETECTED (CONNECT XBOX VIA USB / BLUETOOTH)'}`;
    }
  }

  renderUI() {
    const listContainer = document.getElementById('controlsMappingList');
    if (!listContainer) return;

    this.updateStatusBadge();

    listContainer.innerHTML = '';
    const isRu = (window.i18n && window.i18n.currentLocale === 'ru');

    Object.keys(this.bindings).forEach((actionKey) => {
      const act = this.bindings[actionKey];
      const label = isRu ? act.labelRu : act.labelEn;

      const row = document.createElement('div');
      row.className = 'control-mapping-row';

      // Keyboard label
      const kbStr = act.keys.map(k => this.formatKeyLabel(k)).join(' / ') || '—';
      // Pad label
      const padStr = act.padButtons.map(b => this.formatPadButtonLabel(b)).join(' / ') || '—';

      row.innerHTML = `
        <div class="control-action-info">
          <div class="control-action-name">${label}</div>
          <div class="control-action-id">${actionKey.toUpperCase()}</div>
        </div>

        <div class="control-device-col">
          <span class="device-tag">${isRu ? '⌨️ КЛАВИАТУРА' : '⌨️ KEYBOARD'}</span>
          <button class="key-binding-chip" data-action="${actionKey}" data-device="keyboard">
            ${kbStr}
          </button>
        </div>

        <div class="control-device-col">
          <span class="device-tag">${isRu ? '🎮 XBOX ГЕЙМПАД' : '🎮 XBOX GAMEPAD'}</span>
          <button class="pad-binding-chip" data-action="${actionKey}" data-device="gamepad">
            ${padStr}
          </button>
        </div>
      `;

      // Click to rebind keyboard
      const kbBtn = row.querySelector('.key-binding-chip');
      kbBtn.addEventListener('click', () => {
        if (window.soundEngine) window.soundEngine.playUIClick();
        this.startRebinding(actionKey, 'keyboard');
      });

      // Click to rebind gamepad
      const padBtn = row.querySelector('.pad-binding-chip');
      padBtn.addEventListener('click', () => {
        if (window.soundEngine) window.soundEngine.playUIClick();
        this.startRebinding(actionKey, 'gamepad');
      });

      listContainer.appendChild(row);
    });

    // Preferences sync
    const vibCheckbox = document.getElementById('optGamepadVibration');
    if (vibCheckbox) {
      vibCheckbox.checked = this.vibrationEnabled;
    }
    const dzSlider = document.getElementById('optGamepadDeadzone');
    const dzVal = document.getElementById('optGamepadDeadzoneVal');
    if (dzSlider) {
      dzSlider.value = this.deadzone;
      if (dzVal) dzVal.textContent = `${Math.round(this.deadzone * 100)}%`;
    }

    this.initUIListeners();
  }

  openModal(fromPause = false) {
    this.openedFromPause = fromPause;
    const modal = document.getElementById('controlsModal');
    if (modal) {
      modal.classList.remove('hidden');
      this.renderUI();
      if (window.soundEngine) window.soundEngine.playUIClick();
    }
  }

  closeModal() {
    const modal = document.getElementById('controlsModal');
    if (modal) {
      modal.classList.add('hidden');
      if (window.soundEngine) window.soundEngine.playUIClick();
    }
    if (this.isRebinding) {
      this.cancelRebinding();
    }
    if (this.openedFromPause && window.gameInstance && window.gameInstance.state === 'paused') {
      const pm = document.getElementById('pauseMenu');
      if (pm) pm.classList.remove('hidden');
    }
  }

  initUIListeners() {
    if (this.uiListenersInitialized) return;
    this.uiListenersInitialized = true;

    const btnReset = document.getElementById('btnResetControls');
    if (btnReset) {
      btnReset.addEventListener('click', () => {
        if (confirm('Сбросить управление на стандартное? / Reset all controls to defaults?')) {
          this.resetToDefaults();
          if (window.soundEngine) window.soundEngine.playUIClick();
        }
      });
    }

    const btnClose = document.getElementById('btnCloseControls');
    if (btnClose) btnClose.addEventListener('click', () => this.closeModal());

    const btnCloseTop = document.getElementById('btnCloseControlsTop');
    if (btnCloseTop) btnCloseTop.addEventListener('click', () => this.closeModal());

    const vibCheckbox = document.getElementById('optGamepadVibration');
    if (vibCheckbox) {
      vibCheckbox.addEventListener('change', (e) => {
        this.vibrationEnabled = e.target.checked;
        this.savePreferences();
      });
    }

    const dzSlider = document.getElementById('optGamepadDeadzone');
    const dzVal = document.getElementById('optGamepadDeadzoneVal');
    if (dzSlider) {
      dzSlider.addEventListener('input', (e) => {
        this.deadzone = parseFloat(e.target.value) || 0.16;
        if (dzVal) dzVal.textContent = `${Math.round(this.deadzone * 100)}%`;
        this.savePreferences();
      });
    }

    const btnTestVib = document.getElementById('btnTestVibration');
    if (btnTestVib) {
      btnTestVib.addEventListener('click', () => {
        this.triggerHapticRumble(450, 0.7, 1.0);
        if (window.soundEngine) window.soundEngine.playUIClick();
      });
    }
  }

  initPointerListeners() {
    window.addEventListener('pointerdown', (e) => {
      this.gamepadModeActive = false;
      if (this.focusedElement) {
        this.focusedElement.classList.remove('gamepad-focused');
      }
      if (e.target && typeof e.target.closest === 'function') {
        const interactive = e.target.closest('button, input, select, a, .upgrade-card, .shop-item-card, .ship-hangar-card, .ach-card, .key-binding-chip, .pad-binding-chip, .quick-chassis-btn, .dock-tab-btn');
        if (interactive) {
          this.focusedElement = interactive;
        }
      }
    }, { passive: true });
  }

  getActiveModal() {
    const overlays = Array.from(document.querySelectorAll('.modal-overlay:not(.hidden)'));
    if (overlays.length === 0) return null;
    const modals = overlays.filter(o => o.id !== 'startMenu');
    if (modals.length === 0) return null;
    modals.sort((a, b) => {
      const za = parseInt(window.getComputedStyle(a).zIndex) || 0;
      const zb = parseInt(window.getComputedStyle(b).zIndex) || 0;
      return zb - za;
    });
    return modals[0];
  }

  isMenuState() {
    if (this.getActiveModal()) return true;
    const sm = document.getElementById('startMenu');
    if (sm && !sm.classList.contains('hidden')) return true;
    if (window.gameInstance) {
      const state = window.gameInstance.state;
      if (state === 'paused' || state === 'levelup' || state === 'gameover' || state === 'victory') {
        return true;
      }
      if (state !== 'playing') return true;
    }
    return false;
  }

  getActiveMenuContainer() {
    const modal = this.getActiveModal();
    if (modal) return modal;
    const sm = document.getElementById('startMenu');
    if (sm && !sm.classList.contains('hidden')) return sm;
    const pm = document.getElementById('pauseMenu');
    if (pm && !pm.classList.contains('hidden')) return pm;
    const lm = document.getElementById('levelUpModal');
    if (lm && !lm.classList.contains('hidden')) return lm;
    const go = document.getElementById('gameOverModal');
    if (go && !go.classList.contains('hidden')) return go;
    return null;
  }

  getFocusableElements(container) {
    if (!container) return [];
    const selector = `
      button:not([disabled]):not(.hidden),
      input:not([disabled]):not([type="hidden"]),
      select:not([disabled]),
      a:not([disabled]),
      .upgrade-card,
      .shop-item-card,
      .ship-hangar-card,
      .ach-card,
      .key-binding-chip,
      .pad-binding-chip,
      .quick-chassis-btn,
      .dock-tab-btn
    `;
    const raw = Array.from(container.querySelectorAll(selector));
    return raw.filter(el => {
      if (el.offsetParent === null) return false;
      const style = window.getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') return false;
      const rect = el.getBoundingClientRect();
      return rect.width > 2 && rect.height > 2;
    });
  }

  setFocusedElement(el, shouldScroll = true) {
    if (this.focusedElement && this.focusedElement !== el) {
      this.focusedElement.classList.remove('gamepad-focused');
    }
    this.focusedElement = el;
    if (el) {
      el.classList.add('gamepad-focused');
      if (shouldScroll && typeof el.scrollIntoView === 'function') {
        el.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
      }
    }
  }

  startMenuLoop() {
    const loop = () => {
      requestAnimationFrame(loop);
      this.updateMenuNavigation();
    };
    requestAnimationFrame(loop);
  }

  updateMenuNavigation() {
    if (this.isRebinding) return;

    const pad = this.getActiveGamepad();
    const inMenu = this.isMenuState();
    const promptBar = document.getElementById('gamepadNavPromptBar');

    if (promptBar) {
      if (pad && inMenu) {
        promptBar.classList.remove('hidden');
      } else {
        promptBar.classList.add('hidden');
      }
    }

    if (!pad || !inMenu) {
      if (this.focusedElement && !inMenu) {
        this.focusedElement.classList.remove('gamepad-focused');
        this.focusedElement = null;
      }
      return;
    }

    const container = this.getActiveMenuContainer();
    if (!container) return;

    if (this.activeMenuContainer !== container) {
      if (this.focusedElement) {
        this.focusedElement.classList.remove('gamepad-focused');
        this.focusedElement = null;
      }
      this.activeMenuContainer = container;
    }

    const focusables = this.getFocusableElements(container);
    if (focusables.length === 0) return;

    if (!this.focusedElement || !container.contains(this.focusedElement) || this.focusedElement.offsetParent === null) {
      const preferred = focusables.find(el => 
        el.id === 'btnQuickLaunch' ||
        el.id === 'btnResume' ||
        el.id === 'academyActionBtn' ||
        el.id === 'btnPauseMainMenu' ||
        el.id === 'academyExitBtn' ||
        el.id === 'btnDeployShip' ||
        el.id === 'btnStartGame' ||
        el.classList.contains('bridge-primary-launch-btn') ||
        el.classList.contains('start-btn') ||
        el.classList.contains('active-tab') ||
        el.classList.contains('active')
      ) || focusables[0];

      if (this.gamepadModeActive) {
        this.setFocusedElement(preferred, false);
      } else {
        this.focusedElement = preferred;
      }
    }

    let dirX = 0;
    let dirY = 0;

    const lx = pad.axes && pad.axes[0] ? pad.axes[0] : 0;
    const ly = pad.axes && pad.axes[1] ? pad.axes[1] : 0;
    const dz = Math.max(0.38, this.deadzone * 2);

    if (lx < -dz) dirX = -1;
    else if (lx > dz) dirX = 1;

    if (ly < -dz) dirY = -1;
    else if (ly > dz) dirY = 1;

    if (pad.buttons[12] && pad.buttons[12].pressed) dirY = -1;
    if (pad.buttons[13] && pad.buttons[13].pressed) dirY = 1;
    if (pad.buttons[14] && pad.buttons[14].pressed) dirX = -1;
    if (pad.buttons[15] && pad.buttons[15].pressed) dirX = 1;

    const now = performance.now();
    if (dirX === 0 && dirY === 0) {
      this.navHeld = false;
      this.navStartTime = 0;
      this.lastNavTime = 0;
    } else {
      this.gamepadModeActive = true;
      if (this.focusedElement && !this.focusedElement.classList.contains('gamepad-focused')) {
        this.focusedElement.classList.add('gamepad-focused');
      }

      if (!this.navHeld) {
        this.navHeld = true;
        this.navStartTime = now;
        this.lastNavTime = now;
        this.navigateMenu(dirX, dirY, container, focusables);
      } else if (now - this.navStartTime > 260 && now - this.lastNavTime > 130) {
        this.lastNavTime = now;
        this.navigateMenu(dirX, dirY, container, focusables);
      }
    }

    const isEdge = (idx) => {
      const isP = pad.buttons[idx] && pad.buttons[idx].pressed;
      const wasP = !!this.lastMenuButtons[idx];
      return isP && !wasP;
    };

    if (isEdge(0)) {
      this.gamepadModeActive = true;
      if (this.focusedElement) {
        if (!this.focusedElement.classList.contains('gamepad-focused')) {
          this.focusedElement.classList.add('gamepad-focused');
        }
        if (this.focusedElement.tagName === 'INPUT' && this.focusedElement.type === 'checkbox') {
          this.focusedElement.checked = !this.focusedElement.checked;
          this.focusedElement.dispatchEvent(new Event('change', { bubbles: true }));
        } else {
          this.focusedElement.click();
        }
        if (window.soundEngine) window.soundEngine.playUIClick();
      }
    }

    if (isEdge(1)) {
      this.gamepadModeActive = true;
      this.handleMenuBack(container);
    }

    if (isEdge(4)) {
      this.gamepadModeActive = true;
      this.handleTabSwitch(container, -1);
    }
    if (isEdge(5)) {
      this.gamepadModeActive = true;
      this.handleTabSwitch(container, 1);
    }

    pad.buttons.forEach((b, idx) => {
      this.lastMenuButtons[idx] = b.pressed;
    });
  }

  navigateMenu(dirX, dirY, container, focusables) {
    if (!this.focusedElement) {
      this.setFocusedElement(focusables[0]);
      return;
    }

    if (this.focusedElement.tagName === 'INPUT' && this.focusedElement.type === 'range' && dirX !== 0 && dirY === 0) {
      const slider = this.focusedElement;
      const min = parseFloat(slider.min) || 0;
      const max = parseFloat(slider.max) || 100;
      const step = parseFloat(slider.step) || ((max - min) / 20) || 1;
      const val = parseFloat(slider.value) || min;
      const nextVal = Math.min(max, Math.max(min, val + dirX * step));
      if (nextVal !== val) {
        slider.value = nextVal;
        slider.dispatchEvent(new Event('input', { bubbles: true }));
        slider.dispatchEvent(new Event('change', { bubbles: true }));
        if (window.soundEngine) window.soundEngine.playUIClick();
      }
      return;
    }

    if (this.focusedElement.tagName === 'SELECT' && dirX !== 0 && dirY === 0) {
      const sel = this.focusedElement;
      const nextIdx = Math.min(sel.options.length - 1, Math.max(0, sel.selectedIndex + dirX));
      if (nextIdx !== sel.selectedIndex) {
        sel.selectedIndex = nextIdx;
        sel.dispatchEvent(new Event('change', { bubbles: true }));
        if (window.soundEngine) window.soundEngine.playUIClick();
      }
      return;
    }

    const curRect = this.focusedElement.getBoundingClientRect();
    const curCx = curRect.left + curRect.width / 2;
    const curCy = curRect.top + curRect.height / 2;

    let bestEl = null;
    let bestScore = Infinity;

    for (const el of focusables) {
      if (el === this.focusedElement) continue;
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dx = cx - curCx;
      const dy = cy - curCy;

      let inDirection = false;
      let score = Infinity;

      if (dirY !== 0) {
        if ((dirY > 0 && dy > 4) || (dirY < 0 && dy < -4)) {
          inDirection = true;
          score = Math.abs(dy) + Math.abs(dx) * 2.2;
        }
      } else if (dirX !== 0) {
        if ((dirX > 0 && dx > 4) || (dirX < 0 && dx < -4)) {
          inDirection = true;
          score = Math.abs(dx) + Math.abs(dy) * 2.2;
        }
      }

      if (inDirection && score < bestScore) {
        bestScore = score;
        bestEl = el;
      }
    }

    if (!bestEl) {
      const curIdx = focusables.indexOf(this.focusedElement);
      const delta = (dirY > 0 || dirX > 0) ? 1 : -1;
      const nextIdx = (curIdx + delta + focusables.length) % focusables.length;
      bestEl = focusables[nextIdx];
    }

    if (bestEl) {
      this.setFocusedElement(bestEl);
      if (window.soundEngine) window.soundEngine.playUIClick();
    }
  }

  handleMenuBack(container) {
    if (this.isRebinding) {
      this.cancelRebinding();
      return;
    }

    if (container && container.classList.contains('modal-overlay')) {
      const closeBtn = container.querySelector('.modal-close-icon-btn, #btnCloseSettingsTop, #btnCloseHangarTop, #btnCloseControlsTop, #btnCloseGuideTop, #btnCloseAccountTop, #btnCloseShopTop, #btnCloseLeaderboardTop, #btnCloseAchievements, #btnCloseSettings, #btnCloseControls');
      if (closeBtn) {
        closeBtn.click();
        return;
      }

      if (container.id === 'academyTutorialModal') {
        const exitBtn = document.getElementById('academyExitBtn');
        if (exitBtn) {
          exitBtn.click();
        } else if (window.gameInstance && typeof window.gameInstance.returnToMainMenu === 'function') {
          window.gameInstance.returnToMainMenu();
        }
        return;
      }

      if (container.id === 'pauseMenu') {
        const resumeBtn = document.getElementById('btnResume');
        if (resumeBtn) {
          resumeBtn.click();
        } else if (window.gameInstance) {
          window.gameInstance.togglePause();
        }
        return;
      }

      container.classList.add('hidden');
      if (window.soundEngine) window.soundEngine.playUIClick();
    }
  }

  handleTabSwitch(container, direction) {
    if (!container) return;

    const tabSelectors = [
      '.hangar-modal-tabs button',
      '.quick-chassis-btn',
      '.bridge-bottom-dock .dock-tab-btn',
      '.ach-filter-btn',
      '.shop-tab-btn'
    ];

    for (const sel of tabSelectors) {
      const tabs = Array.from(container.querySelectorAll(sel)).filter(t => t.offsetParent !== null);
      if (tabs.length > 1) {
        const activeIdx = tabs.findIndex(t => t.classList.contains('active') || t.classList.contains('active-tab'));
        const curIdx = activeIdx >= 0 ? activeIdx : 0;
        const nextIdx = (curIdx + direction + tabs.length) % tabs.length;
        tabs[nextIdx].click();
        this.setFocusedElement(tabs[nextIdx]);
        if (window.soundEngine) window.soundEngine.playUIClick();
        return;
      }
    }
  }
}

// Global Singleton
window.controlsManager = new ControlsManager();

// Automatically wire listeners once DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    window.controlsManager.initUIListeners();
  });
} else {
  window.controlsManager.initUIListeners();
}

