// ============================================================================
// NEON OVERDRIVE // CYBER SHOP & MONETIZATION MANAGER (ZERO P2W COSMETICS)
// Supports multi-currency: USD, EUR, RUB, Telegram Stars & In-Game Diamonds
// ============================================================================

const SHOP_CATALOG = {
  skins: [
    {
      id: 'skin_matrix',
      name: 'Matrix Digital Code',
      desc: 'Cascading holographic neon green glyphs flowing across the carbon fiber hull.',
      priceUSD: 4.99,
      priceCredits: 3500,
      type: 'skin',
      color: '#00ff66',
      accentColor: '#003311',
      secondaryColor: '#adff2f',
      previewIcon: '🟢',
      rarity: 'EPIC'
    },
    {
      id: 'skin_supernova',
      name: 'Supernova Polished Gold',
      desc: 'Luxurious reflective mirror-gold chassis with pulsing molten ruby accents.',
      priceUSD: 6.99,
      priceCredits: 5000,
      type: 'skin',
      color: '#ffd700',
      accentColor: '#ff0033',
      secondaryColor: '#fff8dc',
      previewIcon: '👑',
      rarity: 'LEGENDARY'
    },
    {
      id: 'skin_void',
      name: 'Void Stealth Obsidian',
      desc: 'Light-absorbing ultra-matte dark matter plating emitting purple vapor.',
      priceUSD: 4.99,
      priceCredits: 3500,
      type: 'skin',
      color: '#b026ff',
      accentColor: '#120024',
      secondaryColor: '#e0b0ff',
      previewIcon: '🌑',
      rarity: 'EPIC'
    },
    {
      id: 'skin_cyberpunk',
      name: 'Neon Tokyo 2088',
      desc: 'Iconic synthwave hot-pink and cyan gradient with reactive soundwave aura.',
      priceUSD: 5.99,
      priceCredits: 4000,
      type: 'skin',
      color: '#ff007f',
      accentColor: '#00f3ff',
      secondaryColor: '#ffffff',
      previewIcon: '🌺',
      rarity: 'EPIC'
    }
  ],

  trails: [
    {
      id: 'trail_rainbow',
      name: 'Synthwave Spectrum Trail',
      desc: 'Vibrant 80s outrun color gradient flowing behind sub-light thrusters.',
      priceUSD: 2.99,
      priceCredits: 1500,
      type: 'trail',
      color: '#ff0055',
      accentColor: '#00ffff',
      previewIcon: '🌈'
    },
    {
      id: 'trail_sakura',
      name: 'Cyber Sakura Blossoms',
      desc: 'High-energy neon sakura petal particles drifting in ship wake.',
      priceUSD: 2.99,
      priceCredits: 1500,
      type: 'trail',
      color: '#ff69b4',
      accentColor: '#ffffff',
      previewIcon: '🌸'
    },
    {
      id: 'trail_antimatter',
      name: 'Void Lightning Trail',
      desc: 'Dark matter distortion trail crackling with violet electrical arcs.',
      priceUSD: 3.49,
      priceCredits: 2000,
      type: 'trail',
      color: '#7b1fa2',
      accentColor: '#e1bee7',
      previewIcon: '⚡'
    }
  ],

  boosters: [
    {
      id: 'booster_overdrive',
      name: 'Overdrive Core Surge',
      desc: 'Deploy into combat with Overdrive gauge charged at 100% capacity.',
      priceCredits: 450,
      type: 'booster',
      previewIcon: '⚡',
      rarity: 'RARE'
    },
    {
      id: 'booster_shield',
      name: 'Nano-Barrier Matrix',
      desc: '+2 additional kinetic energy shield layers active for the entire sortie.',
      priceCredits: 500,
      type: 'booster',
      previewIcon: '🛡️',
      rarity: 'RARE'
    },
    {
      id: 'booster_magnet',
      name: 'Graviton Siphon',
      desc: '+150% automated attraction radius for energy crystals and experience matrix.',
      priceCredits: 350,
      type: 'booster',
      previewIcon: '🧲',
      rarity: 'UNCOMMON'
    },
    {
      id: 'booster_emp',
      name: 'Emergency EMP Jammer',
      desc: 'Emergency screen-wide EMP wave clears all hostile bullets when hull integrity falls below 30%.',
      priceCredits: 600,
      type: 'booster',
      previewIcon: '💥',
      rarity: 'EPIC'
    },
    {
      id: 'booster_score',
      name: 'Plasma Doubler Matrix',
      desc: 'Doubles (2x) all plasma credits and combat score earned during the sortie.',
      priceCredits: 750,
      type: 'booster',
      previewIcon: '💎',
      rarity: 'LEGENDARY'
    }
  ],

  warps: [
    {
      id: 'warp_core_single',
      name: '1x Tachyon Warp Core',
      desc: 'Quantum hyperspace core for immediate boss encounters and sector skips.',
      priceCredits: 600,
      warpCount: 1,
      type: 'warp',
      previewIcon: '🔮',
      rarity: 'RARE'
    },
    {
      id: 'warp_core_trio',
      name: '3x Warp Core Hyper-Pack',
      desc: 'Hyper-pack of 3 stabilized quantum cores for deep void operations.',
      priceCredits: 1500,
      warpCount: 3,
      type: 'warp',
      previewIcon: '🌌',
      rarity: 'EPIC'
    },
    {
      id: 'warp_core_vault',
      name: '8x Singularity Core Vault',
      desc: 'Singularity core vault containing 8 hyper-cores for elite fleet commanders.',
      priceCredits: 3600,
      warpCount: 8,
      type: 'warp',
      previewIcon: '🪐',
      rarity: 'LEGENDARY'
    }
  ],

  passes: [
    {
      id: 'pass_season_1',
      name: 'Nexus Cyber Season Pass (S1)',
      desc: 'Unlock 40 tiers of exclusive animated skins, calling cards, and pilot titles.',
      priceUSD: 9.99,
      priceCredits: 10000,
      type: 'pass',
      previewIcon: '🎟️',
      rarity: 'LEGENDARY'
    },
    {
      id: 'credits_pack_large',
      name: '50,000 Plasma Credits Vault',
      desc: 'Instant boost to credits for rapid starfighter hangar unlock & research.',
      priceUSD: 4.99,
      type: 'credits',
      plasmaCredits: 50000,
      previewIcon: '💎',
      rarity: 'EPIC'
    }
  ]
};

class ShopManager {
  constructor() {
    this.equippedSkinId = localStorage.getItem('neon_equipped_skin') || 'default';
    this.equippedTrailId = localStorage.getItem('neon_equipped_trail') || 'default';
    this.activeTab = 'skins';
  }

  isItemOwned(itemId) {
    if (window.isDevMode || window.gameMode === 'sandbox') return true;
    if (itemId === 'default') return true;

    if (window.authManager && window.authManager.profile && window.authManager.profile.inventory) {
      return window.authManager.profile.inventory.includes(itemId);
    }
    const localInv = JSON.parse(localStorage.getItem('neon_local_inventory') || '[]');
    return localInv.includes(itemId);
  }

  getBoosterCount(boosterId) {
    try {
      const boosters = JSON.parse(localStorage.getItem('neon_pilot_boosters') || '{}');
      return boosters[boosterId] || 0;
    } catch (e) {
      return 0;
    }
  }

  addBooster(boosterId, count = 1) {
    try {
      const boosters = JSON.parse(localStorage.getItem('neon_pilot_boosters') || '{}');
      boosters[boosterId] = (boosters[boosterId] || 0) + count;
      localStorage.setItem('neon_pilot_boosters', JSON.stringify(boosters));
    } catch (e) {
      console.warn('Failed to save boosters:', e);
    }
  }

  // Consume active mission boosters when starting sortie
  consumeAndApplyActiveBoosters(player, game) {
    const boosters = JSON.parse(localStorage.getItem('neon_pilot_boosters') || '{}');
    const activeList = [];

    if (boosters.booster_overdrive > 0) {
      boosters.booster_overdrive--;
      player.overdrive = player.maxOverdrive || 100;
      activeList.push('⚡ 100% OVERDRIVE');
    }

    if (boosters.booster_shield > 0) {
      boosters.booster_shield--;
      player.shields = (player.shields || 0) + 2;
      player.maxShields = (player.maxShields || 0) + 2;
      activeList.push('🛡️ +2 SHIELDS');
    }

    if (boosters.booster_magnet > 0) {
      boosters.booster_magnet--;
      player.pickupRadius = Math.round((player.pickupRadius || 100) * 2.5);
      activeList.push('🧲 2.5x MAGNET');
    }

    if (boosters.booster_emp > 0) {
      boosters.booster_emp--;
      player.hasEmpBooster = true;
      activeList.push('💥 EMP JAMMER');
    }

    if (boosters.booster_score > 0) {
      boosters.booster_score--;
      game.scoreMultiplier = (game.scoreMultiplier || 1) * 2;
      game.crystalMultiplier = (game.crystalMultiplier || 1) * 2;
      activeList.push('💎 2x REWARDS');
    }

    localStorage.setItem('neon_pilot_boosters', JSON.stringify(boosters));

    if (activeList.length > 0) {
      const isRu = (window.i18n && window.i18n.currentLocale === 'ru');
      if (window.botAssistant) {
        window.botAssistant.say(isRu ? `🚀 Бустеры активированы: ${activeList.join(', ')}!` : `🚀 Boosters engaged: ${activeList.join(', ')}!`);
      }
      if (window.soundEngine && window.soundEngine.playLevelUp) {
        window.soundEngine.playLevelUp();
      }
    }
    return activeList;
  }

  // Purchase directly with in-game earned Plasma Diamonds
  purchaseWithCredits(item) {
    const isRu = (window.i18n && window.i18n.currentLocale === 'ru');
    const currentCredits = window.techTreeManager ? window.techTreeManager.getCredits() : 0;
    if (currentCredits < item.priceCredits) {
      alert(isRu
        ? `❌ Недостаточно алмазов! Требуется: 💎 ${item.priceCredits.toLocaleString()}, на балансе: 💎 ${currentCredits.toLocaleString()}.\nВыполняйте боевые достижения для заработка!`
        : `❌ Insufficient Diamonds! Required: 💎 ${item.priceCredits.toLocaleString()}, available: 💎 ${currentCredits.toLocaleString()}.\nComplete operational merits and achievements to earn diamonds!`
      );
      return;
    }

    const itemName = (isRu && item.nameRu) ? item.nameRu : item.name;
    const confirmed = confirm(isRu
      ? `Купить "${itemName}" за 💎 ${item.priceCredits.toLocaleString()}?`
      : `Purchase "${itemName}" for 💎 ${item.priceCredits.toLocaleString()}?`
    );
    if (!confirmed) return;

    // Deduct credits
    if (window.techTreeManager) {
      window.techTreeManager.spendCredits(item.priceCredits);
    }
    const cur = parseInt(localStorage.getItem('neon_pilot_credits') || '0', 10);
    localStorage.setItem('neon_pilot_credits', Math.max(0, cur - item.priceCredits));

    // Handle reward type
    if (item.type === 'skin' || item.type === 'trail') {
      const localInv = JSON.parse(localStorage.getItem('neon_local_inventory') || '[]');
      if (!localInv.includes(item.id)) localInv.push(item.id);
      localStorage.setItem('neon_local_inventory', JSON.stringify(localInv));
      this.equipItem(item);
    } else if (item.type === 'booster') {
      this.addBooster(item.id, 1);
    } else if (item.type === 'warp') {
      if (window.techTreeManager) {
        window.techTreeManager.addWarpCore(item.warpCount || 1);
      }
    } else if (item.type === 'pass') {
      const localInv = JSON.parse(localStorage.getItem('neon_local_inventory') || '[]');
      if (!localInv.includes(item.id)) localInv.push(item.id);
      localStorage.setItem('neon_local_inventory', JSON.stringify(localInv));
    }

    // Play sound and particle burst
    if (window.soundEngine && window.soundEngine.playLevelUp) {
      window.soundEngine.playLevelUp();
    }
    if (window.achievementsManager && window.achievementsManager.spawnDiamondBurst) {
      window.achievementsManager.spawnDiamondBurst(window.innerWidth / 2, window.innerHeight / 2, item.priceCredits);
    }

    this.renderShopUI();
  }

  // Purchase with fiat / Stars checkout API
  async purchaseItem(item) {
    if (this.isItemOwned(item.id)) {
      this.equipItem(item);
      return;
    }

    const priceFormatted = window.i18n.formatPrice(item.priceUSD);
    const confirmBuy = confirm(`Confirm purchase of ${item.name} for ${priceFormatted}?`);
    if (!confirmBuy) return;

    try {
      const res = await fetch('/api/game/shop/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': window.authManager?.token ? `Bearer ${window.authManager.token}` : ''
        },
        body: JSON.stringify({
          itemId: item.id,
          currency: window.i18n.currentCurrency,
          priceUSD: item.priceUSD,
          itemType: item.type
        })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        const localInv = JSON.parse(localStorage.getItem('neon_local_inventory') || '[]');
        if (!localInv.includes(item.id)) localInv.push(item.id);
        localStorage.setItem('neon_local_inventory', JSON.stringify(localInv));

        if (window.authManager && window.authManager.profile) {
          if (!window.authManager.profile.inventory) window.authManager.profile.inventory = [];
          window.authManager.profile.inventory.push(item.id);
          if (item.plasmaCredits) {
            window.authManager.profile.plasmaCredits = (window.authManager.profile.plasmaCredits || 0) + item.plasmaCredits;
          }
          window.authManager.updateUI();
        }

        alert(`🎉 ${window.i18n.t('checkoutSuccess')}`);
        this.equipItem(item);
        this.renderShopUI();
      } else {
        alert(`❌ Checkout failed: ${data.error || 'Server error'}`);
      }
    } catch (e) {
      console.warn('Network purchase fallback:', e);
      const localInv = JSON.parse(localStorage.getItem('neon_local_inventory') || '[]');
      localInv.push(item.id);
      localStorage.setItem('neon_local_inventory', JSON.stringify(localInv));
      this.equipItem(item);
      this.renderShopUI();
      alert(`🎉 ${window.i18n.t('checkoutSuccess')} (Local Simulation)`);
    }
  }

  equipItem(item) {
    if (item.type === 'skin') {
      this.equippedSkinId = item.id;
      localStorage.setItem('neon_equipped_skin', item.id);
      window.equippedSkin = item;
      this.applyVisualsToGame();
    } else if (item.type === 'trail') {
      this.equippedTrailId = item.id;
      localStorage.setItem('neon_equipped_trail', item.id);
      window.equippedTrail = item;
    }
    this.renderShopUI();
  }

  applyVisualsToGame() {
    if (!window.gameInstance || !window.gameInstance.player) return;
    const skin = SHOP_CATALOG.skins.find(s => s.id === this.equippedSkinId);
    if (skin) {
      window.gameInstance.player.customSkin = skin;
    } else {
      window.gameInstance.player.customSkin = null;
    }
  }

  renderShopUI() {
    const grid = document.getElementById('shopItemsGrid');
    if (!grid) return;
    grid.innerHTML = '';

    let items = [];
    if (this.activeTab === 'skins') items = SHOP_CATALOG.skins;
    else if (this.activeTab === 'trails') items = SHOP_CATALOG.trails;
    else if (this.activeTab === 'boosters') items = SHOP_CATALOG.boosters;
    else if (this.activeTab === 'warps') items = SHOP_CATALOG.warps;
    else items = SHOP_CATALOG.passes;

    items.forEach((item) => {
      const isOwned = this.isItemOwned(item.id);
      const isEquipped = (item.type === 'skin' && this.equippedSkinId === item.id) ||
                         (item.type === 'trail' && this.equippedTrailId === item.id);

      const priceFormatted = item.priceUSD ? window.i18n.formatPrice(item.priceUSD) : '';

      const card = document.createElement('div');
      card.className = `shop-card ${isEquipped ? 'equipped' : (isOwned ? 'owned' : '')} ${item.type === 'booster' ? 'booster-card' : ''}`;

      // Card inner html
      if (item.type === 'booster') {
        const count = this.getBoosterCount(item.id);
        card.innerHTML = `
          <div class="shop-badge ${item.rarity ? item.rarity.toLowerCase() : ''}">${item.rarity || 'BOOSTER'}</div>
          <div class="shop-icon">${item.previewIcon || '⚡'}</div>
          <div class="shop-name">${item.name}</div>
          <div class="shop-desc">${item.desc}</div>
          <div class="shop-card-stock">In Stock: <strong>${count} pcs</strong></div>
          <div class="shop-footer" style="margin-top: 10px;">
            <div class="shop-price" style="color: var(--neon-gold);">💎 ${item.priceCredits.toLocaleString()}</div>
            <button class="shop-action-btn shop-credit-buy-btn" data-item-id="${item.id}">
              PURCHASE (💎)
            </button>
          </div>
        `;
        card.querySelector('.shop-credit-buy-btn').addEventListener('click', () => {
          this.purchaseWithCredits(item);
        });
      } else if (item.type === 'warp') {
        card.innerHTML = `
          <div class="shop-badge ${item.rarity ? item.rarity.toLowerCase() : ''}">${item.rarity || 'WARP'}</div>
          <div class="shop-icon">${item.previewIcon || '🔮'}</div>
          <div class="shop-name">${item.name}</div>
          <div class="shop-desc">${item.desc}</div>
          <div class="shop-card-stock">+${item.warpCount} Warp Cores</div>
          <div class="shop-footer" style="margin-top: 10px;">
            <div class="shop-price" style="color: var(--neon-gold);">💎 ${item.priceCredits.toLocaleString()}</div>
            <button class="shop-action-btn shop-credit-buy-btn" data-item-id="${item.id}">
              ACQUIRE CORES
            </button>
          </div>
        `;
        card.querySelector('.shop-credit-buy-btn').addEventListener('click', () => {
          this.purchaseWithCredits(item);
        });
      } else {
        // Skins, trails, passes
        card.innerHTML = `
          <div class="shop-badge ${item.rarity ? item.rarity.toLowerCase() : ''}">${item.rarity || 'SPECIAL'}</div>
          <div class="shop-icon">${item.previewIcon || '✨'}</div>
          <div class="shop-name">${item.name}</div>
          <div class="shop-desc">${item.desc}</div>
          <div class="shop-footer">
            <div class="shop-price">${isOwned ? 'OWNED' : (item.priceCredits ? `💎 ${item.priceCredits}` : priceFormatted)}</div>
            <div style="display: flex; gap: 6px;">
              ${
                !isOwned && item.priceCredits
                  ? `<button class="shop-action-btn shop-credit-buy-btn" style="background: linear-gradient(135deg, #ffd700, #ff8800); color: #000; font-weight: 800; padding: 4px 8px; font-size: 10px;">💎 ${item.priceCredits}</button>`
                  : ''
              }
              <button class="shop-action-btn ${isEquipped ? 'active-equipped' : ''}" data-item-id="${item.id}">
                ${isEquipped ? window.i18n.t('btnEquipped') : (isOwned ? window.i18n.t('btnEquip') : (priceFormatted || window.i18n.t('btnBuy')))}
              </button>
            </div>
          </div>
        `;

        if (card.querySelector('.shop-credit-buy-btn')) {
          card.querySelector('.shop-credit-buy-btn').addEventListener('click', (e) => {
            e.stopPropagation();
            this.purchaseWithCredits(item);
          });
        }

        card.querySelector('.shop-action-btn').addEventListener('click', () => {
          if (isEquipped) return;
          if (isOwned) {
            this.equipItem(item);
          } else {
            this.purchaseItem(item);
          }
        });
      }

      grid.appendChild(card);
    });

    // Update Currency Buttons active state
    document.querySelectorAll('#shopCurrencySelector button').forEach((btn) => {
      if (btn.dataset.currency === window.i18n.currentCurrency) {
        btn.classList.add('active-tab');
      } else {
        btn.classList.remove('active-tab');
      }
    });
  }
}

window.shopManager = new ShopManager();
