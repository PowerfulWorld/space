// ============================================================================
// NEON OVERDRIVE // PERSISTENT PILOT TECH TREE & RPG CHARACTER PROGRESSION
// Permanent account-wide upgrades funded by Plasma Credits & Warp Cores
// ============================================================================

class TechTreeManager {
  constructor() {
    this.storageKey = 'neon_overdrive_tech_tree_v2';
    this.data = this.loadData();

    this.configs = {
      hull: {
        id: 'hull',
        name: 'Reinforced Nano-Hull',
        nameRu: 'Усиленный нано-корпус',
        descRu: '+15 Макс. HP корпуса за уровень',
        desc: '+15 Max Hull Integrity (HP) per tier',
        icon: '🛡️',
        maxLevel: 10,
        baseCost: 80,
        costMult: 1.45,
        perLevelVal: 15,
        statKey: 'maxHp'
      },
      shields: {
        id: 'shields',
        name: 'Regenerative Shield Matrix',
        nameRu: 'Матрица щитов',
        descRu: '+1 слой энергощита за уровень',
        desc: '+1 Starting Energy Shield layer per tier',
        icon: '⚡',
        maxLevel: 5,
        baseCost: 200,
        costMult: 1.8,
        perLevelVal: 1,
        statKey: 'shieldCount'
      },
      thrusters: {
        id: 'thrusters',
        name: 'Tachyon Ion Thrusters',
        nameRu: 'Тахионные двигатели',
        descRu: '+6% базовой скорости за уровень',
        desc: '+6% Base Flight Speed per tier',
        icon: '🚀',
        maxLevel: 8,
        baseCost: 100,
        costMult: 1.5,
        perLevelVal: 0.06,
        statKey: 'speedMult'
      },
      plasma: {
        id: 'plasma',
        name: 'Plasma Overchargers',
        nameRu: 'Плазменные усилители',
        descRu: '+8% урона всего оружия за уровень',
        desc: '+8% All Weapon Damage per tier',
        icon: '💥',
        maxLevel: 10,
        baseCost: 120,
        costMult: 1.5,
        perLevelVal: 0.08,
        statKey: 'damageMult'
      },
      magnet: {
        id: 'magnet',
        name: 'Graviton Resource Vacuum',
        nameRu: 'Гравитационный пылесос',
        descRu: '+25% радиуса сбора за уровень',
        desc: '+25% Crystal & XP Pickup Radius per tier',
        icon: '🧲',
        maxLevel: 8,
        baseCost: 90,
        costMult: 1.4,
        perLevelVal: 0.25,
        statKey: 'pickupMult'
      },
      overdrive: {
        id: 'overdrive',
        name: 'Catalytic Overdrive Core',
        nameRu: 'Ядро перегрузки (Overdrive)',
        descRu: '+15% к скорости накопления ульты',
        desc: '+15% Faster Overdrive Charge Accumulation per tier',
        icon: '🔥',
        maxLevel: 5,
        baseCost: 180,
        costMult: 1.7,
        perLevelVal: 0.15,
        statKey: 'overdriveChargeMult'
      },
      crit: {
        id: 'crit',
        name: 'Quantum Targeting Computer',
        nameRu: 'Квантовый прицел',
        descRu: '+4% шанса крита и +0.1x урона',
        desc: '+3.5% Crit Chance & +0.2x Crit Multiplier per tier',
        icon: '🎯',
        maxLevel: 8,
        baseCost: 140,
        costMult: 1.55,
        perLevelVal: 0.035,
        statKey: 'critBonus'
      },
      regen: {
        id: 'regen',
        name: 'Automated Repair Nanites',
        desc: '+0.4 HP/second Passive Hull Regeneration per tier',
        icon: '❤️',
        maxLevel: 5,
        baseCost: 220,
        costMult: 1.85,
        perLevelVal: 0.4,
        statKey: 'hpRegen'
      }
    };
  }

  loadData() {
    try {
      const saved = localStorage.getItem(this.storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (!parsed.upgrades) parsed.upgrades = {};
        if (typeof parsed.credits !== 'number') parsed.credits = 0;
        if (typeof parsed.warpCores !== 'number') parsed.warpCores = 0;
        return parsed;
      }
    } catch (e) {
      console.warn('Failed to parse tech tree storage:', e);
    }

    return {
      credits: 0, // Zero balance for new pilots
      warpCores: 0,
      totalRuns: 0,
      totalCreditsEarned: 0,
      upgrades: {
        hull: 0,
        shields: 0,
        thrusters: 0,
        plasma: 0,
        magnet: 0,
        overdrive: 0,
        crit: 0,
        regen: 0
      }
    };
  }

  saveData() {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.data));
    } catch (e) {
      console.warn('Failed to save tech tree:', e);
    }
  }

  resetProgression() {
    this.data = {
      credits: 0,
      warpCores: 0,
      totalRuns: 0,
      totalCreditsEarned: 0,
      upgrades: {
        hull: 0,
        shields: 0,
        thrusters: 0,
        plasma: 0,
        magnet: 0,
        overdrive: 0,
        crit: 0,
        regen: 0
      }
    };
    this.saveData();
    this.updateHUDDisplay();
  }

  getCredits() {
    return this.data.credits || 0;
  }

  addCredits(amount) {
    if (amount <= 0) return;
    this.data.credits = (this.data.credits || 0) + amount;
    this.data.totalCreditsEarned = (this.data.totalCreditsEarned || 0) + amount;
    this.saveData();
    this.updateHUDDisplay();
  }

  spendCredits(amount) {
    if (this.data.credits >= amount) {
      this.data.credits -= amount;
      this.saveData();
      this.updateHUDDisplay();
      return true;
    }
    return false;
  }

  getWarpCores() {
    return this.data.warpCores || 0;
  }

  addWarpCore(count = 1) {
    this.data.warpCores = (this.data.warpCores || 0) + count;
    this.saveData();
    this.updateHUDDisplay();
  }

  getLevel(techId) {
    return (this.data.upgrades && this.data.upgrades[techId]) || 0;
  }

  getUpgradeCost(techId) {
    const cfg = this.configs[techId];
    if (!cfg) return Infinity;
    const curLevel = this.getLevel(techId);
    if (curLevel >= cfg.maxLevel) return Infinity;
    return Math.round(cfg.baseCost * Math.pow(cfg.costMult, curLevel));
  }

  upgrade(techId) {
    const cfg = this.configs[techId];
    if (!cfg) return { success: false, reason: 'unknown' };

    const curLevel = this.getLevel(techId);
    if (curLevel >= cfg.maxLevel) {
      return { success: false, reason: 'maxed' };
    }

    const cost = this.getUpgradeCost(techId);
    if (this.spendCredits(cost)) {
      this.data.upgrades[techId] = curLevel + 1;
      this.saveData();

      if (window.soundEngine && window.soundEngine.playLevelUp) {
        window.soundEngine.playLevelUp();
      }

      // Check achievement trigger
      if (window.achievementsManager) {
        window.achievementsManager.recordMetric('tech_upgrades_purchased', 1);
        if (this.getTotalUpgradesCount() >= 1 && typeof window.achievementsManager.unlock === 'function') {
          window.achievementsManager.unlock('tech_initiate');
        }
        if (this.getTotalUpgradesCount() >= 15 && typeof window.achievementsManager.unlock === 'function') {
          window.achievementsManager.unlock('fleet_admiral');
        }
      }

      return { success: true, newLevel: curLevel + 1, cost };
    }

    return { success: false, reason: 'no_credits' };
  }

  getTotalUpgradesCount() {
    let sum = 0;
    for (let k in this.data.upgrades) {
      sum += this.data.upgrades[k] || 0;
    }
    return sum;
  }

  // Apply permanent upgrades to player stats at sortie initiation
  applyToPlayer(player) {
    const u = this.data.upgrades;

    // Hull HP
    const bonusHp = (u.hull || 0) * this.configs.hull.perLevelVal;
    player.maxHp += bonusHp;
    player.hp += bonusHp;

    // Energy Shield
    const bonusShields = (u.shields || 0) * this.configs.shields.perLevelVal;
    player.shieldCount += bonusShields;
    player.maxShield += bonusShields;

    // Flight Speed
    const speedBonus = 1 + (u.thrusters || 0) * this.configs.thrusters.perLevelVal;
    player.baseSpeed = Math.round(player.baseSpeed * speedBonus);
    player.speed = player.baseSpeed;

    // Plasma Damage
    const dmgBonus = 1 + (u.plasma || 0) * this.configs.plasma.perLevelVal;
    player.damageMult = (player.damageMult || 1.0) * dmgBonus;

    // Magnet Radius
    const magnetBonus = 1 + (u.magnet || 0) * this.configs.magnet.perLevelVal;
    player.pickupRadius = Math.round(player.pickupRadius * magnetBonus);

    // Overdrive accumulation rate
    player.overdriveRate = 1 + (u.overdrive || 0) * this.configs.overdrive.perLevelVal;

    // Crit chance & multiplier
    player.critChance += (u.crit || 0) * this.configs.crit.perLevelVal;
    player.critMult += (u.crit || 0) * 0.2;

    // Passive regeneration
    player.hpRegen += (u.regen || 0) * this.configs.regen.perLevelVal;
  }

  updateHUDDisplay() {
    const creditsEl = document.getElementById('menuCreditsDisplay');
    if (creditsEl) {
      creditsEl.innerHTML = `💎 ${this.getCredits().toLocaleString()}`;
    }
    const warpEl = document.getElementById('menuWarpCoresDisplay');
    if (warpEl) {
      warpEl.innerHTML = `🔮 ${this.getWarpCores().toLocaleString()}`;
    }
    const inGameCredits = document.getElementById('hudPilotCredits');
    if (inGameCredits) {
      inGameCredits.innerHTML = `💎 ${this.getCredits().toLocaleString()}`;
    }
    const labCredits = document.getElementById('labCreditsDisplay');
    if (labCredits) {
      labCredits.textContent = `💎 ${this.getCredits().toLocaleString()} CREDITS`;
    }
    const labWarp = document.getElementById('labWarpDisplay');
    if (labWarp) {
      labWarp.textContent = `🔮 ${this.getWarpCores().toLocaleString()} WARP CORES`;
    }
  }

  // Render the Tech Lab grid into container
  renderLab(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = '';
    const currentCredits = this.getCredits();
    this.updateHUDDisplay();

    for (let id in this.configs) {
      const cfg = this.configs[id];
      const level = this.getLevel(id);
      const isMax = level >= cfg.maxLevel;
      const cost = this.getUpgradeCost(id);
      const canAfford = currentCredits >= cost && !isMax;

      const isRu = (window.i18n && window.i18n.currentLocale === 'ru');
      const techName = (isRu && cfg.nameRu) ? cfg.nameRu : cfg.name;
      const techDesc = (isRu && cfg.descRu) ? cfg.descRu : cfg.desc;
      const tierLabel = isMax ? (isRu ? 'МАКС. УРОВЕНЬ' : 'MAX TIER') : (isRu ? `УРОВЕНЬ ${level}/${cfg.maxLevel}` : `TIER ${level}/${cfg.maxLevel}`);
      const maxBtnText = isRu ? 'МАКС.' : 'MAXED';

      const card = document.createElement('div');
      card.className = `tech-node-card ${isMax ? 'maxed' : (canAfford ? 'affordable' : 'locked')}`;
      card.innerHTML = `
        <div class="tech-node-icon">${cfg.icon}</div>
        <div class="tech-node-info">
          <div class="tech-node-title">${techName}</div>
          <div class="tech-node-desc">${techDesc}</div>
          <div class="tech-node-level-bar">
            ${Array.from({ length: cfg.maxLevel }).map((_, idx) => `
              <div class="tech-pip ${idx < level ? 'filled' : ''}"></div>
            `).join('')}
          </div>
        </div>
        <div class="tech-node-action">
          <div class="tech-level-label">${tierLabel}</div>
          ${isMax ? `
            <button class="tech-buy-btn disabled" disabled>${maxBtnText}</button>
          ` : `
            <button class="tech-buy-btn ${canAfford ? 'active' : 'disabled'}" data-tech="${id}">
              💎 ${cost.toLocaleString()}
            </button>
          `}
        </div>
      `;

      const buyBtn = card.querySelector('.tech-buy-btn');
      if (buyBtn && !isMax) {
        const handleUpgradeClick = (e) => {
          if (e) e.stopPropagation();
          if (!canAfford) {
            const isRu = (window.i18n && window.i18n.currentLocale === 'ru');
            alert(isRu
              ? `❌ Недостаточно кредитов! Требуется 💎 ${cost.toLocaleString()}, у вас 💎 ${currentCredits.toLocaleString()}`
              : `❌ Insufficient Credits! Required: 💎 ${cost.toLocaleString()}, available: 💎 ${currentCredits.toLocaleString()}`
            );
            return;
          }
          const res = this.upgrade(id);
          if (res && res.success) {
            this.updateHUDDisplay();
            this.renderLab(containerId);
            if (window.achievementsManager && window.achievementsManager.spawnDiamondBurst) {
              const rect = buyBtn.getBoundingClientRect();
              window.achievementsManager.spawnDiamondBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, res.cost);
            }
          }
        };

        buyBtn.addEventListener('click', handleUpgradeClick);
        if (canAfford) {
          card.style.cursor = 'pointer';
          card.addEventListener('click', handleUpgradeClick);
        }
      }

      container.appendChild(card);
    }
  }
}

// Global instance
window.techTreeManager = new TechTreeManager();
