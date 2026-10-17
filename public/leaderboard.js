// ============================================================================
// NEON OVERDRIVE // HALL OF FAME LEADERBOARD & ACHIEVEMENTS
// ============================================================================

const ACHIEVEMENTS_CONFIG = [
  { id: 'first_blood', name: 'First Blood', icon: '🩸', desc: 'Vaporize your first 100 hostiles.' },
  { id: 'combo_god', name: 'Hyper Velocity', icon: '⚡', desc: 'Reach a 50x Combo multiplier.' },
  { id: 'overdrive_master', name: 'Overdrive Singularity', icon: '🌟', desc: 'Trigger Overdrive 3 times in one run.' },
  { id: 'evolution_crafter', name: 'Quantum Blacksmith', icon: '🔮', desc: 'Forge any Legendary Weapon Evolution.' },
  { id: 'behemoth_down', name: 'Colossus Shattered', icon: '💥', desc: 'Defeat Giga-Behemoth Prime.' },
  { id: 'hive_exterminator', name: 'Hive Exterminator', icon: '👑', desc: 'Destroy Hive Queen Scylla.' },
  { id: 'leviathan_slayer', name: 'Time Rupture', icon: '🌌', desc: 'Vanquish the Chrono Leviathan.' },
  { id: 'gorgon_slayer', name: 'Gorgon Slayer', icon: '👁️', desc: 'Vanquish the ancient Void Gorgon.' },
  { id: 'nexus_liberator', name: 'Nexus Liberator', icon: '👑', desc: 'Slay the Supreme Nexus Architect.' },
  { id: 'ignis_extinguisher', name: 'Solar Eclipse', icon: '☀️', desc: 'Extinguish Solar Colossus Ignis.' },
  { id: 'abyss_conqueror', name: 'Abyss Conqueror', icon: '🌌', desc: 'Vanquish the Oblivion Harbinger.' },
  { id: 'overmind_annihilator', name: 'Overmind Fallen', icon: '💎', desc: 'Shatter the Apex Cyber-Overmind.' },
  { id: 'survivor_elite', name: 'Immortal Vector', icon: '⏱️', desc: 'Survive for 10 full minutes in one run.' }
];

class LeaderboardManager {
  constructor() {
    this.scoresKey = 'neon_overdrive_leaderboard';
    this.achievementsKey = 'neon_overdrive_achievements';
    this.highScoreKey = 'neon_overdrive_high_score';

    this.defaultScores = [
      { name: 'VALKYRIE_01', score: 184500, ship: 'Vortex Apex', kills: 1420, time: '10:45', wave: 14, date: '2026-10-15' },
      { name: 'CYBER_PUNK_2088', score: 142200, ship: 'Solar Titan', kills: 1180, time: '09:20', wave: 11, date: '2026-10-14' },
      { name: 'ZERO_COOL', score: 108400, ship: 'Phantom Eclipse', kills: 890, time: '07:45', wave: 9, date: '2026-10-12' },
      { name: 'NEON_GHOST', score: 86900, ship: 'Chrono Mirage', kills: 720, time: '06:30', wave: 8, date: '2026-10-10' },
      { name: 'VOID_WALKER', score: 64500, ship: 'Vortex Apex', kills: 540, time: '05:15', wave: 6, date: '2026-10-08' },
      { name: 'RETRO_RUNNER', score: 48200, ship: 'Solar Titan', kills: 410, time: '04:10', wave: 5, date: '2026-10-05' }
    ];

    this.scores = this.loadScores();
    this.unlockedAchievements = this.loadAchievements();

    // Auto-sync UI across all screens on initialization
    if (document.readyState === 'loading') {
      window.addEventListener('DOMContentLoaded', () => this.updateUI());
    } else {
      setTimeout(() => this.updateUI(), 0);
    }
  }

  getPersonalBest() {
    try {
      const saved = localStorage.getItem(this.highScoreKey);
      if (saved !== null && saved !== undefined) {
        let val = parseInt(saved, 10) || 0;
        // Balance recalibration for pre-patch runs: cap legacy unconstrained scores to competitive master level
        if (val > 350000) {
          val = 285000;
          try { localStorage.setItem(this.highScoreKey, '285000'); } catch (_) {}
        }
        return val;
      }
    } catch (e) {}
    return 0;
  }

  setPersonalBest(score) {
    const num = Math.max(0, parseInt(score, 10) || 0);
    const current = this.getPersonalBest();
    if (num > current) {
      try {
        localStorage.setItem(this.highScoreKey, num.toString());
      } catch (e) {}
      this.updateUI();
      return true; // New record broken!
    }
    return false;
  }

  updateUI() {
    const best = this.getPersonalBest();

    // Update Start Menu / Bridge Top Bar record pill
    const menuEl = document.getElementById('menuBestScoreDisplay');
    if (menuEl) menuEl.textContent = best.toLocaleString();

    // Update Pilot Profile High Score card
    const profEl = document.getElementById('profHighScore');
    if (profEl) {
      const currentProf = parseInt(profEl.textContent.replace(/\D/g, '') || '0', 10);
      if (best > currentProf || !profEl.textContent || profEl.textContent === '0') {
        profEl.textContent = best.toLocaleString();
      }
    }
  }

  loadScores() {
    try {
      const raw = localStorage.getItem(this.scoresKey);
      if (raw) {
        let parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Normalize any legacy hyper-inflated scores so the leaderboard remains balanced and competitive
          let modified = false;
          parsed = parsed.map(entry => {
            if (entry.score > 350000) {
              const minutes = parseInt(entry.time) || 18;
              entry.score = Math.min(320000, Math.round(185000 + (minutes * 5500) + (entry.kills ? Math.min(entry.kills * 25, 40000) : 0)));
              modified = true;
            }
            return entry;
          });
          if (modified) {
            parsed.sort((a, b) => b.score - a.score);
            try { localStorage.setItem(this.scoresKey, JSON.stringify(parsed)); } catch (_) {}
          }
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Failed to load leaderboard', e);
    }
    return [...this.defaultScores];
  }

  saveScores() {
    try {
      localStorage.setItem(this.scoresKey, JSON.stringify(this.scores));
    } catch (e) {
      console.warn('Failed to save leaderboard', e);
    }
  }

  loadAchievements() {
    try {
      const raw = localStorage.getItem(this.achievementsKey);
      if (raw) return JSON.parse(raw);
    } catch (e) {
      console.warn('Failed to load achievements', e);
    }
    return [];
  }

  saveAchievements() {
    try {
      localStorage.setItem(this.achievementsKey, JSON.stringify(this.unlockedAchievements));
    } catch (e) {
      console.warn('Failed to save achievements', e);
    }
  }

  getScores(filter = 'all') {
    if (filter === 'all') return this.scores;
    return this.scores.filter((s) => s.ship.toLowerCase().includes(filter.toLowerCase()));
  }

  isEligibleForTop10(score) {
    if (!score || score <= 0) return false;
    const currentBest = this.getPersonalBest();
    if (score > currentBest) return true;
    if (this.scores.length < 20) return true;
    return score >= this.scores[this.scores.length - 1].score;
  }

  recordRun(entry) {
    if (!entry || !entry.score || entry.score <= 0) return { isNewRecord: false };

    const isNewRecord = this.setPersonalBest(entry.score);

    // Save or update player's entry on the leaderboard table
    const targetName = (entry.name || 'CYBER_PILOT').trim().toUpperCase();
    const existingIndex = this.scores.findIndex((s) => s.name && s.name.trim().toUpperCase() === targetName);

    if (existingIndex !== -1) {
      if (entry.score >= this.scores[existingIndex].score) {
        this.scores[existingIndex] = {
          name: targetName,
          score: entry.score,
          ship: entry.ship || 'Vortex Apex',
          kills: entry.kills || 0,
          time: entry.time || '00:00',
          wave: entry.wave || 1,
          date: entry.date || new Date().toISOString().split('T')[0]
        };
      }
    } else {
      this.scores.push({
        name: targetName,
        score: entry.score,
        ship: entry.ship || 'Vortex Apex',
        kills: entry.kills || 0,
        time: entry.time || '00:00',
        wave: entry.wave || 1,
        date: entry.date || new Date().toISOString().split('T')[0]
      });
    }

    this.scores.sort((a, b) => b.score - a.score);
    if (this.scores.length > 25) {
      this.scores = this.scores.slice(0, 25);
    }
    this.saveScores();
    this.updateUI();

    return { isNewRecord };
  }

  addScore(entry) {
    return this.recordRun(entry);
  }

  unlockAchievement(id) {
    if (!this.unlockedAchievements.includes(id)) {
      this.unlockedAchievements.push(id);
      this.saveAchievements();
    }

    // Sync with global AchievementsManager (handles rich toasts, badges, and rewards)
    if (window.achievementsManager && typeof window.achievementsManager.unlock === 'function') {
      window.achievementsManager.unlock(id);
    } else {
      const ach = ACHIEVEMENTS_CONFIG.find((a) => a.id === id);
      if (ach) {
        this.showAchievementToast(ach);
        if (window.soundEngine && typeof window.soundEngine.playLevelUp === 'function') {
          window.soundEngine.playLevelUp();
        }
      }
    }
  }

  showAchievementToast(ach) {
    const toast = document.createElement('div');
    toast.className = 'achievement-toast';
    toast.innerHTML = `
      <div class="toast-icon">${ach.icon}</div>
      <div class="toast-body">
        <div class="toast-title">ACHIEVEMENT UNLOCKED</div>
        <div class="toast-name">${ach.name}</div>
        <div class="toast-desc">${ach.desc}</div>
      </div>
    `;

    document.body.appendChild(toast);
    setTimeout(() => {
      toast.classList.add('visible');
    }, 50);

    setTimeout(() => {
      toast.classList.remove('visible');
      setTimeout(() => toast.remove(), 400);
    }, 4500);
  }

  resetLeaderboard() {
    this.scores = [...this.defaultScores];
    this.saveScores();
  }
}

// Global instance
window.leaderboardManager = new LeaderboardManager();
window.ACHIEVEMENTS_CONFIG = ACHIEVEMENTS_CONFIG;
