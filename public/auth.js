// ============================================================================
// NEON OVERDRIVE // CLIENT AUTH & CLOUD SYNC MANAGER (PC & MOBILE)
// ============================================================================

class AuthManager {
  constructor() {
    this.tokenKey = 'neon_pilot_token';
    this.profileKey = 'neon_pilot_profile';
    this.token = localStorage.getItem(this.tokenKey) || null;
    this.profile = this.loadCachedProfile();

    if (this.token) {
      this.fetchCloudProfile();
    }
  }

  loadCachedProfile() {
    try {
      const raw = localStorage.getItem(this.profileKey);
      if (raw) return JSON.parse(raw);
    } catch (e) {
      console.warn('Failed to load cached profile', e);
    }
    return {
      codename: 'GUEST PILOT',
      plasmaCredits: 0,
      accountLevel: 1,
      isGuest: true
    };
  }

  isLoggedIn() {
    return !!this.token;
  }

  async register(email, password, codename) {
    try {
      const res = await fetch('/api/game/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, codename })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Registration failed');

      this.token = data.token;
      this.profile = data.profile;
      this.profile.isGuest = false;
      localStorage.setItem(this.tokenKey, this.token);
      localStorage.setItem(this.profileKey, JSON.stringify(this.profile));
      this.updateUI();
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }

  async login(email, password) {
    try {
      const res = await fetch('/api/game/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Login failed');

      this.token = data.token;
      this.profile = data.profile;
      this.profile.isGuest = false;
      localStorage.setItem(this.tokenKey, this.token);
      localStorage.setItem(this.profileKey, JSON.stringify(this.profile));
      this.updateUI();
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }

  logout() {
    this.token = null;
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.profileKey);
    this.profile = {
      codename: 'GUEST PILOT',
      plasmaCredits: 0,
      accountLevel: 1,
      isGuest: true
    };
    this.updateUI();
  }

  addCredits(amount) {
    if (!amount || amount <= 0) return;
    if (!this.profile) this.profile = this.loadCachedProfile();
    this.profile.plasmaCredits = (this.profile.plasmaCredits || 0) + amount;
    try {
      localStorage.setItem(this.profileKey, JSON.stringify(this.profile));
    } catch (e) {}
    this.updateUI();
  }

  async fetchCloudProfile() {
    if (!this.token) return;
    try {
      const res = await fetch('/api/game/profile', {
        headers: { 'Authorization': `Bearer ${this.token}` }
      });
      const data = await res.json();
      if (res.ok && data.profile) {
        this.profile = data.profile;
        this.profile.isGuest = false;
        localStorage.setItem(this.profileKey, JSON.stringify(this.profile));
        this.updateUI();
      } else {
        // Token expired
        this.logout();
      }
    } catch (e) {
      console.warn('Could not fetch cloud profile:', e);
    }
  }

  async syncRun(runData) {
    if (!this.token) return;
    try {
      const res = await fetch('/api/game/profile/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.token}`
        },
        body: JSON.stringify(runData)
      });
      const data = await res.json();
      if (res.ok && data.profile) {
        this.profile = data.profile;
        this.profile.isGuest = false;
        localStorage.setItem(this.profileKey, JSON.stringify(this.profile));
        this.updateUI();
      }
    } catch (e) {
      console.warn('Could not sync run with cloud:', e);
    }
  }

  updateUI() {
    const pilotBtn = document.getElementById('btnPilotProfile') || document.getElementById('btnOpenAccount');
    const creditsEl = document.getElementById('hudPilotCredits');
    const syncStatusEl = document.getElementById('cloudSyncStatus');

    if (pilotBtn) {
      pilotBtn.textContent = this.isLoggedIn() ? `👤 PILOT: ${this.profile.codename}` : '👤 PILOT ACCOUNT / SYNC';
    }
    if (creditsEl) {
      creditsEl.textContent = `💎 ${this.profile.plasmaCredits || 0}`;
    }
    if (syncStatusEl) {
      syncStatusEl.innerHTML = this.isLoggedIn()
        ? `🟢 <span style="color:var(--neon-green)">CLOUD SYNC ACTIVE</span>: ${this.profile.codename} (LVL ${this.profile.accountLevel || 1})`
        : '⚪ OFFLINE / GUEST MODE';
    }

    // Modal Profile View fields
    const guestView = document.getElementById('authGuestView');
    const profView = document.getElementById('authProfileView');
    if (guestView && profView) {
      if (this.isLoggedIn()) {
        guestView.classList.add('hidden');
        profView.classList.remove('hidden');

        const profCodename = document.getElementById('profCodename');
        const profEmail = document.getElementById('profEmail');
        const profLevel = document.getElementById('profLevel');
        const profCredits = document.getElementById('profCredits');
        const profHighScore = document.getElementById('profHighScore');
        const profRuns = document.getElementById('profRuns');

        if (profCodename) profCodename.textContent = this.profile.codename || 'PILOT';
        if (profEmail) profEmail.textContent = this.profile.email || 'pilot@matrix.net';
        if (profLevel) profLevel.textContent = `LVL ${this.profile.accountLevel || 1}`;
        if (profCredits) profCredits.textContent = (this.profile.plasmaCredits || 0).toLocaleString();
        if (profHighScore) {
          const localBest = parseInt(localStorage.getItem('neon_overdrive_high_score') || '0', 10);
          const cloudBest = Number(this.profile.stats?.highScore || this.profile.stats?.highestScore || 0);
          profHighScore.textContent = Math.max(localBest, cloudBest).toLocaleString();
        }
        if (profRuns) profRuns.textContent = (this.profile.stats?.runsCount || this.profile.stats?.totalRuns || 0).toLocaleString();
      } else {
        guestView.classList.remove('hidden');
        profView.classList.add('hidden');
      }
    }
  }
}

// Global instance
window.authManager = new AuthManager();
