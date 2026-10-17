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
  overdrive: {
    labelRu: 'Режим Overdrive',
    labelEn: 'Overdrive Protocol',
    keys: ['KeyE', 'KeyF'],
    mouseButtons: [],
    padButtons: [2, 3, 5, 6] // X, Y, RB, LT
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

    this.initGamepadListeners();
    this.loadPreferences();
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
      this.triggerHapticRumble(150, 0.4, 0.4);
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

    // 2. Aiming: Right Stick (Twin-Stick Aiming) or Auto-Aim or Mouse
    let rightStickAiming = false;
    if (pad && pad.axes && pad.axes.length >= 4) {
      const rx = pad.axes[2] || 0;
      const ry = pad.axes[3] || 0;
      const stickMag = Math.hypot(rx, ry);
      if (stickMag > this.deadzone * 1.4) {
        p.angle = Math.atan2(ry, rx);
        rightStickAiming = true;
      }
    }

    if (!rightStickAiming) {
      if (game.autoAim) {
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
        this.triggerHapticRumble(120, 0.5, 0.7);
      }

      // Overdrive
      if (this.isButtonPressedEdge(pad, this.bindings.overdrive.padButtons)) {
        game.triggerOverdrive();
        this.triggerHapticRumble(250, 0.8, 1.0);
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
      const act = this.bindings[actionKey];
      const name = act ? (act.labelRu || act.labelEn) : actionKey;
      statusEl.innerHTML = `
        <div class="rebind-active-alert">
          <span class="pulsing-dot">●</span> 
          <span>НАЖМИТЕ КЛАВИШУ ИЛИ КНОПКУ XBOX ДЛЯ: <strong>${name.toUpperCase()}</strong>...</span>
          <button class="cancel-rebind-btn" id="btnCancelRebind">ОТМЕНА (ESC)</button>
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
            this.triggerHapticRumble(120, 0.4, 0.6);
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
      badge.className = `gamepad-badge ${isConn ? 'connected' : 'disconnected'}`;
      badge.innerHTML = isConn
        ? `🟢 ${this.getGamepadName().toUpperCase()} ПОДКЛЮЧЕН`
        : `⚪ ГЕЙМПАД НЕ ОБНАРУЖЕН (ПОДКЛЮЧИТЕ XBOX ЧЕРЕЗ USB / BLUETOOTH)`;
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
          <span class="device-tag">⌨️ КЛАВИАТУРА</span>
          <button class="key-binding-chip" data-action="${actionKey}" data-device="keyboard">
            ${kbStr}
          </button>
        </div>

        <div class="control-device-col">
          <span class="device-tag">🎮 XBOX ГЕЙМПАД</span>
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
        if (this.vibrationEnabled) {
          this.triggerHapticRumble(250, 0.5, 0.7);
        }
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

