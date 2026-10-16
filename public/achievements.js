// ============================================================================
// NEON OVERDRIVE // EVENTS & ACHIEVEMENTS SYSTEM [EDITION 2.0]
// Rich visual cards with game & IT-culture aesthetic (matching screenshot layout)
// Multi-sector operational events, progress tracking, claimable plasma rewards,
// in-game toast notifications, and persistent glowing notification badges.
// ============================================================================

const ACHIEVEMENTS_COLLECTION = [
  // 1. Starfleet Cadet Wings
  {
    id: 'cadet_wings',
    title: { en: 'Starfleet Cadet Wings', ru: 'Крылья Звездного Кадета', es: 'Alas de Cadete Estelar', zh: '星舰学员之翼' },
    category: { en: 'FLIGHT ACADEMY CERTIFICATION', ru: 'АТТЕСТАЦИЯ АКАДЕМИИ ПИЛОТОВ', es: 'CERTIFICACIÓN DE VUELO', zh: '飞行学院认证' },
    desc: {
      en: 'Complete the interactive Cadet Flight Academy and earn your official combat flight wings.',
      ru: 'Пройти интерактивный курс Академии Пилотов и получить официальные летные крылья.',
      es: 'Completa la Academia de Vuelo y obtén tus alas oficiales de combate.',
      zh: '完成飞行学员学院互动教学并取得星舰正式战斗之翼。'
    },
    metric: 'academy_completed',
    target: 1,
    reward: 350,
    accentColor: '#00f3ff',
    themeBg: 'radial-gradient(circle at 50% 30%, rgba(0, 243, 255, 0.25), transparent 70%)',
    iconEmoji: '🦅',
    image: 'assets/badges/cadet_wings.jpg'
  },
  // 2. Void Hunter Elite
  {
    id: 'void_hunter',
    title: { en: 'Void Hunter Elite', ru: 'Охотник Бездны', es: 'Cazador del Vacío', zh: '虚空精英猎手' },
    category: { en: 'SWARM EXTERMINATOR', ru: 'ИСТРЕБИТЕЛЬ РОЯ', es: 'EXTERMINADOR DE ENJAMBRE', zh: '虫群歼灭专家' },
    desc: {
      en: 'Neutralize 250 hostile cyber-drones and bio-void organisms across the war sectors.',
      ru: 'Уничтожить 250 вражеских кибер-дронов и био-организмов в секторах боевых действий.',
      es: 'Elimina 250 drones hostiles y bio-organismos del vacío en combate.',
      zh: '在战区消灭250架敌对无人机与虚空生物。'
    },
    metric: 'kills',
    target: 250,
    reward: 600,
    accentColor: '#bd00ff',
    themeBg: 'radial-gradient(circle at 50% 30%, rgba(189, 0, 255, 0.25), transparent 70%)',
    iconEmoji: '⚔️',
    image: 'assets/badges/void_hunter.jpg'
  },
  // 3. Colossal Titan Breaker
  {
    id: 'titan_breaker',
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
    reward: 1000,
    accentColor: '#ff0055',
    themeBg: 'radial-gradient(circle at 50% 30%, rgba(255, 0, 85, 0.25), transparent 70%)',
    iconEmoji: '💀',
    image: 'assets/badges/titan_breaker.jpg'
  },
  // 4. Phantom Stealth Ace
  {
    id: 'phantom_ace',
    title: { en: 'Phantom Stealth Ace', ru: 'Призрачный Ас', es: 'As Fantasma', zh: '幽灵隐形王牌' },
    category: { en: 'SUPERSONIC FLIGHT LEAD', ru: 'ТАКТИЧЕСКИЙ ПИЛОТАЖ', es: 'LÍDER DE VUELO TÁCTICO', zh: '超音速战术领航' },
    desc: {
      en: 'Execute 50 tactical phase blink dashes directly through enemy bullet storms.',
      ru: 'Выполнить 50 идеальных тактических фазовых рывков сквозь шквал вражеских снарядов.',
      es: 'Ejecuta 50 impulsos de fase a través de la tormenta de fuego hostil.',
      zh: '施展50次战术相位闪避穿透敌舰弹幕。'
    },
    metric: 'phase_dashes',
    target: 50,
    reward: 750,
    accentColor: '#ff00aa',
    themeBg: 'radial-gradient(circle at 50% 30%, rgba(255, 0, 170, 0.25), transparent 70%)',
    iconEmoji: '⚡',
    image: 'assets/badges/phantom_ace.jpg'
  },
  // 5. Nova Starfleet Commander
  {
    id: 'nova_commander',
    title: { en: 'Nova Starfleet Commander', ru: 'Адмирал Нова-Флота', es: 'Comandante de Flota Nova', zh: '新星舰队指挥官' },
    category: { en: 'ARSENAL EVOLUTION SUPREMACY', ru: 'ЛЕГЕНДАРНЫЕ СИНЕРГИИ ОРУЖИЯ', es: 'EVOLUCIÓN DE ARSENAL', zh: '武器终极进化' },
    desc: {
      en: 'Forge 3 max-tier Legendary Weapon Evolutions with matching cybernetic passives.',
      ru: 'Создать 3 легендарные эволюции вооружения максимального 5-го уровня.',
      es: 'Forja 3 evoluciones legendarias de armas nivel 5 con módulos pasivos.',
      zh: '合成3种搭配被动模块的高阶传奇终极进化武器。'
    },
    metric: 'evolutions_crafted',
    target: 3,
    reward: 1200,
    accentColor: '#ffe600',
    themeBg: 'radial-gradient(circle at 50% 30%, rgba(255, 230, 0, 0.25), transparent 70%)',
    iconEmoji: '⭐',
    image: 'assets/badges/nova_commander.jpg'
  },
  // 6. Supreme Apex Overlord
  {
    id: 'apex_overlord',
    title: { en: 'Supreme Apex Overlord', ru: 'Верховный Владыка Апекса', es: 'Soberano Supremo Apex', zh: '至高巅峰战皇' },
    category: { en: 'DEEP SPACE SURVIVOR 10+ MIN', ru: 'ВЫЖИВАНИЕ В СИНГУЛЯРНОСТИ', es: 'SUPERVIVENCIA EXTREMA 10+ MIN', zh: '深空极限生存10分钟' },
    desc: {
      en: 'Survive uninterrupted combat in the Singularity Horizon for over 10 minutes (600s).',
      ru: 'Выжить в непрерывном бою в Горизонте Событий более 10 минут (600 секунд).',
      es: 'Sobrevive más de 10 minutos continuos en combate en el horizonte de sucesos.',
      zh: '在事件视界深空连续作战交火生存超过10分钟（600秒）。'
    },
    metric: 'survival_time_sec',
    target: 600,
    reward: 2500,
    accentColor: '#00ff66',
    themeBg: 'radial-gradient(circle at 50% 30%, rgba(0, 255, 102, 0.25), transparent 70%)',
    iconEmoji: '👑',
    image: 'assets/badges/apex_overlord.jpg'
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
        ${ach.image ? `<img src="${ach.image}" style="width: 100%; height: 100%; object-fit: cover; border-radius: 6px;">` : ach.iconEmoji}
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
