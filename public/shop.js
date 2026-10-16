// ============================================================================
// NEON OVERDRIVE // CYBER SHOP & MONETIZATION MANAGER (ZERO P2W COSMETICS)
// Supports multi-currency: USD, EUR, RUB, Telegram Stars
// ============================================================================

const SHOP_CATALOG = {
  skins: [
    {
      id: 'skin_matrix',
      name: 'Matrix Digital Code',
      desc: 'Cascading holographic neon green glyphs flowing across the carbon fiber hull.',
      priceUSD: 4.99,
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
      type: 'trail',
      color: '#7b1fa2',
      accentColor: '#e1bee7',
      previewIcon: '⚡'
    }
  ],

  passes: [
    {
      id: 'pass_season_1',
      name: 'Nexus Cyber Season Pass (S1)',
      desc: 'Unlock 40 tiers of exclusive animated skins, calling cards, and pilot titles.',
      priceUSD: 9.99,
      type: 'pass',
      previewIcon: '🎟️'
    },
    {
      id: 'credits_pack_large',
      name: '50,000 Plasma Credits Vault',
      desc: 'Instant boost to credits for rapid starfighter hangar unlock & research.',
      priceUSD: 4.99,
      type: 'credits',
      plasmaCredits: 50000,
      previewIcon: '💎'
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
    // In Dev / Creator Sandbox mode, everything is 100% unlocked!
    if (window.isDevMode || window.gameMode === 'sandbox') return true;

    if (itemId === 'default') return true;

    if (window.authManager && window.authManager.profile && window.authManager.profile.inventory) {
      return window.authManager.profile.inventory.includes(itemId);
    }
    const localInv = JSON.parse(localStorage.getItem('neon_local_inventory') || '[]');
    return localInv.includes(itemId);
  }

  async purchaseItem(item) {
    if (this.isItemOwned(item.id)) {
      this.equipItem(item);
      return;
    }

    const priceFormatted = window.i18n.formatPrice(item.priceUSD);
    const confirmBuy = confirm(`Confirm purchase of ${item.name} for ${priceFormatted}?`);
    if (!confirmBuy) return;

    try {
      // Commercial checkout API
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
        // Save to local inventory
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
      // Fallback offline mock for testing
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
    else items = SHOP_CATALOG.passes;

    items.forEach((item) => {
      const isOwned = this.isItemOwned(item.id);
      const isEquipped = (item.type === 'skin' && this.equippedSkinId === item.id) ||
                         (item.type === 'trail' && this.equippedTrailId === item.id);

      const priceFormatted = window.i18n.formatPrice(item.priceUSD);

      const card = document.createElement('div');
      card.className = `shop-card ${isEquipped ? 'equipped' : (isOwned ? 'owned' : '')}`;
      card.innerHTML = `
        <div class="shop-badge ${item.rarity ? item.rarity.toLowerCase() : ''}">${item.rarity || 'SPECIAL'}</div>
        <div class="shop-icon">${item.previewIcon || '✨'}</div>
        <div class="shop-name">${item.name}</div>
        <div class="shop-desc">${item.desc}</div>
        <div class="shop-footer">
          <div class="shop-price">${isOwned ? 'OWNED' : priceFormatted}</div>
          <button class="shop-action-btn ${isEquipped ? 'active-equipped' : ''}" data-item-id="${item.id}">
            ${isEquipped ? window.i18n.t('btnEquipped') : (isOwned ? window.i18n.t('btnEquip') : window.i18n.t('btnBuy'))}
          </button>
        </div>
      `;

      card.querySelector('.shop-action-btn').addEventListener('click', () => {
        if (isEquipped) return;
        if (isOwned) {
          this.equipItem(item);
        } else {
          this.purchaseItem(item);
        }
      });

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
