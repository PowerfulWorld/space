// ============================================================================
// NEON OVERDRIVE // INDIVIDUAL STARFIGHTER UPGRADES & CHASSIS PROGRESSION
// Independent persistent tuning & mastery rank for each starfighter chassis
// ============================================================================

class ShipProgressionManager {
  constructor() {
    this.storageKey = 'neon_ship_upgrades_v1';
    this.statConfigs = {
      hull: {
        id: 'hull',
        name: 'Armor Plating',
        nameRu: 'Бронекорпус',
        icon: '🛡️',
        maxLevel: 5,
        baseCost: 90,
        costMult: 1.4,
        perLevelHp: 20,
        desc: '+20 Max Hull Integrity (HP)',
        descRu: '+20 Макс. прочности корпуса (HP)'
      },
      thrusters: {
        id: 'thrusters',
        name: 'Ion Afterburner',
        nameRu: 'Ионный форсаж',
        icon: '🚀',
        maxLevel: 5,
        baseCost: 90,
        costMult: 1.4,
        perLevelSpeed: 15,
        desc: '+15 Sub-light speed',
        descRu: '+15 Скорости маневрирования'
      },
      firepower: {
        id: 'firepower',
        name: 'Plasma Overdrive',
        nameRu: 'Орудийный усилитель',
        icon: '💥',
        maxLevel: 5,
        baseCost: 110,
        costMult: 1.45,
        perLevelDmg: 0.10,
        desc: '+10% All weapon damage',
        descRu: '+10% Урона всех орудий'
      },
      shields: {
        id: 'shields',
        name: 'Aegis Deflector',
        nameRu: 'Матрица щитов',
        icon: '⚡',
        maxLevel: 5,
        baseCost: 140,
        costMult: 1.5,
        desc: '+1 Shield at Lv 2 & 4, faster recharge',
        descRu: '+1 Щит на уровнях 2 и 4, быстрая перезарядка'
      },
      crit: {
        id: 'crit',
        name: 'Targeting Computer',
        nameRu: 'Тактический сенсор',
        icon: '🎯',
        maxLevel: 5,
        baseCost: 100,
        costMult: 1.4,
        perLevelCritChance: 0.035,
        perLevelCritMult: 0.2,
        desc: '+3.5% Crit Chance, +0.2x Crit Multiplier',
        descRu: '+3.5% Шанс крита, +0.2x Множитель'
      }
    };

    this.data = this.loadData();
  }

  loadData() {
    try {
      const raw = localStorage.getItem(this.storageKey);
      if (raw) {
        return JSON.parse(raw);
      }
    } catch (e) {
      console.warn('Failed to load ship upgrades from localStorage:', e);
    }
    return {};
  }

  saveData() {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.data));
    } catch (e) {
      console.warn('Failed to save ship upgrades:', e);
    }
  }

  getShipUpgrades(shipId) {
    if (!this.data[shipId]) {
      this.data[shipId] = {
        hull: 0,
        thrusters: 0,
        firepower: 0,
        shields: 0,
        crit: 0
      };
    }
    return this.data[shipId];
  }

  getUpgradeLevel(shipId, statKey) {
    const upg = this.getShipUpgrades(shipId);
    return (typeof upg[statKey] === 'number') ? upg[statKey] : 0;
  }

  getUpgradeCost(shipId, statKey) {
    const cfg = this.statConfigs[statKey];
    if (!cfg) return 999999;
    const curLvl = this.getUpgradeLevel(shipId, statKey);
    if (curLvl >= cfg.maxLevel) return 0;
    return Math.round(cfg.baseCost * Math.pow(cfg.costMult, curLvl));
  }

  canUpgrade(shipId, statKey) {
    const cfg = this.statConfigs[statKey];
    if (!cfg) return false;
    const curLvl = this.getUpgradeLevel(shipId, statKey);
    if (curLvl >= cfg.maxLevel) return false;
    const cost = this.getUpgradeCost(shipId, statKey);
    const credits = window.techTreeManager ? window.techTreeManager.getCredits() : 0;
    return credits >= cost;
  }

  upgrade(shipId, statKey) {
    if (!this.canUpgrade(shipId, statKey)) return false;
    const cost = this.getUpgradeCost(shipId, statKey);
    if (window.techTreeManager && !window.techTreeManager.spendCredits(cost)) {
      return false;
    }

    const upg = this.getShipUpgrades(shipId);
    upg[statKey] = (upg[statKey] || 0) + 1;
    this.saveData();

    if (window.soundEngine && window.soundEngine.playLevelUp) {
      window.soundEngine.playLevelUp();
    }

    return true;
  }

  // Calculate overall Chassis Mastery Rank based on total investment
  getShipMastery(shipId) {
    const upg = this.getShipUpgrades(shipId);
    const totalPoints = (upg.hull || 0) + (upg.thrusters || 0) + (upg.firepower || 0) + (upg.shields || 0) + (upg.crit || 0);
    const isRu = (window.i18n && window.i18n.currentLocale === 'ru');

    if (totalPoints >= 25) {
      return {
        rank: 6,
        points: totalPoints,
        maxPoints: 25,
        title: 'MK-VI [COSMIC MASTER]',
        titleRu: 'MK-VI [АПЕКС МАСТЕР]',
        badge: '👑',
        color: '#ffd700'
      };
    } else if (totalPoints >= 20) {
      return {
        rank: 5,
        points: totalPoints,
        maxPoints: 25,
        title: 'MK-V [PROTOTYPE]',
        titleRu: 'MK-V [ПРОТОТИП]',
        badge: '💠',
        color: '#bd00ff'
      };
    } else if (totalPoints >= 15) {
      return {
        rank: 4,
        points: totalPoints,
        maxPoints: 25,
        title: 'MK-IV [ELITE APEX]',
        titleRu: 'MK-IV [ЭЛИТНЫЙ АПЕКС]',
        badge: '⭐',
        color: '#ff007f'
      };
    } else if (totalPoints >= 10) {
      return {
        rank: 3,
        points: totalPoints,
        maxPoints: 25,
        title: 'MK-III [VANGUARD]',
        titleRu: 'MK-III [ТАКТИЧЕСКИЙ]',
        badge: '🔷',
        color: '#00f3ff'
      };
    } else if (totalPoints >= 5) {
      return {
        rank: 2,
        points: totalPoints,
        maxPoints: 25,
        title: 'MK-II [REINFORCED]',
        titleRu: 'MK-II [УСИЛЕННЫЙ]',
        badge: '🔹',
        color: '#00ffaa'
      };
    }
    return {
      rank: 1,
      points: totalPoints,
      maxPoints: 25,
      title: 'MK-I [STOCK]',
      titleRu: 'MK-I [СТАНДАРТ]',
      badge: '🔰',
      color: '#94a3b8'
    };
  }

  // Get total extra bonuses from this specific ship's upgrades
  getShipBonuses(shipId) {
    const upg = this.getShipUpgrades(shipId);
    const hpBonus = (upg.hull || 0) * this.statConfigs.hull.perLevelHp;
    const speedBonus = (upg.thrusters || 0) * this.statConfigs.thrusters.perLevelSpeed;
    const damageMultBonus = (upg.firepower || 0) * this.statConfigs.firepower.perLevelDmg;
    
    // Shields bonus: +1 shield at level 2 and +1 shield at level 4 (total +2)
    const shieldLvl = upg.shields || 0;
    const shieldCountBonus = (shieldLvl >= 4 ? 2 : (shieldLvl >= 2 ? 1 : 0));
    const shieldRechargeBonus = shieldLvl * 2.5; // seconds faster recharge

    const critChanceBonus = (upg.crit || 0) * this.statConfigs.crit.perLevelCritChance;
    const critMultBonus = (upg.crit || 0) * this.statConfigs.crit.perLevelCritMult;

    return {
      hpBonus,
      speedBonus,
      damageMultBonus,
      shieldCountBonus,
      shieldRechargeBonus,
      critChanceBonus,
      critMultBonus
    };
  }

  // Apply this ship's independent upgrades to the live player instance
  applyToPlayer(player, shipId) {
    if (!player || !shipId) return;
    const b = this.getShipBonuses(shipId);

    // 1. Hull HP
    if (b.hpBonus > 0) {
      player.maxHp += b.hpBonus;
      player.hp += b.hpBonus;
    }

    // 2. Flight Speed
    if (b.speedBonus > 0) {
      player.baseSpeed += b.speedBonus;
      player.speed = player.baseSpeed;
    }

    // 3. Firepower Damage Multiplier
    if (b.damageMultBonus > 0) {
      player.damageMult = (player.damageMult || 1.0) * (1 + b.damageMultBonus);
    }

    // 4. Energy Shields
    if (b.shieldCountBonus > 0) {
      player.shieldCount += b.shieldCountBonus;
      player.maxShield += b.shieldCountBonus;
      if (b.shieldRechargeBonus > 0) {
        player.shieldRechargeMax = Math.max(8, (player.shieldRechargeMax || 20) - b.shieldRechargeBonus);
      }
    }

    // 5. Critical Strike
    if (b.critChanceBonus > 0) {
      player.critChance = (player.critChance || 0.1) + b.critChanceBonus;
      player.critMult = (player.critMult || 1.5) + b.critMultBonus;
    }
  }

  // Build interactive HTML tuning panel for a ship card in the Hangar
  renderHangarUpgradeBay(shipKey) {
    const isRu = (window.i18n && window.i18n.currentLocale === 'ru');
    const mastery = this.getShipMastery(shipKey);
    const credits = window.techTreeManager ? window.techTreeManager.getCredits() : 0;

    let rowsHtml = '';
    const statsList = ['hull', 'thrusters', 'firepower', 'shields', 'crit'];

    statsList.forEach((statKey) => {
      const cfg = this.statConfigs[statKey];
      const curLvl = this.getUpgradeLevel(shipKey, statKey);
      const isMax = curLvl >= cfg.maxLevel;
      const cost = this.getUpgradeCost(shipKey, statKey);
      const canAfford = credits >= cost && !isMax;

      // Pips: [●●●○○]
      let pipsHtml = '';
      for (let i = 1; i <= cfg.maxLevel; i++) {
        pipsHtml += `<span class="ship-upg-pip ${i <= curLvl ? 'filled' : ''}"></span>`;
      }

      const statName = isRu ? cfg.nameRu : cfg.name;
      const statDesc = isRu ? cfg.descRu : cfg.desc;

      rowsHtml += `
        <div class="ship-tuning-row">
          <div class="ship-tuning-label">
            <span class="tuning-icon">${cfg.icon}</span>
            <div class="tuning-meta">
              <span class="tuning-name">${statName}</span>
              <span class="tuning-desc">${statDesc}</span>
            </div>
          </div>
          <div class="ship-tuning-pips">${pipsHtml}</div>
          <div class="ship-tuning-action">
            <button type="button" 
                    class="ship-upg-btn ${isMax ? 'maxed' : (canAfford ? 'affordable' : 'locked')}" 
                    data-ship="${shipKey}" 
                    data-stat="${statKey}" 
                    ${isMax ? 'disabled' : ''}>
              ${isMax ? (isRu ? 'МАКС ✓' : 'MAXED ✓') : `💎 ${cost}`}
            </button>
          </div>
        </div>
      `;
    });

    return `
      <div class="ship-chassis-tuning-box" id="shipTuningBox_${shipKey}">
        <div class="ship-mastery-header" style="border-left: 3px solid ${mastery.color};">
          <div class="mastery-left">
            <span class="mastery-badge">${mastery.badge}</span>
            <span class="mastery-rank-title" style="color: ${mastery.color};">${isRu ? mastery.titleRu : mastery.title}</span>
          </div>
          <div class="mastery-progress">${mastery.points} / ${mastery.maxPoints} ${isRu ? 'УЛУЧШЕНИЙ' : 'TIERS'}</div>
        </div>
        <div class="ship-tuning-grid">
          ${rowsHtml}
        </div>
      </div>
    `;
  }
}

// Global instance
window.ShipProgressionManager = ShipProgressionManager;
window.shipProgressionManager = new ShipProgressionManager();

