// ============================================================================
// NEON OVERDRIVE // HALL OF FAME LEADERBOARD & ACHIEVEMENTS
// ============================================================================

const ACHIEVEMENTS_CONFIG = [
  { id: 'first_blood', name: 'First Blood', icon: '🩸', desc: 'Vaporize your first 100 hostiles.' },
  { id: 'combo_god', name: 'Hyper Velocity', icon: '⚡', desc: 'Reach a 50x Combo multiplier.' },
  { id: 'overdrive_master', name: 'Overdrive Singularity', icon: '🌟', desc: 'Trigger Overdrive 3 times in one run.' },
  { id: 'evolution_crafter', name: 'Quantum Blacksmith', icon: '🔮', desc: 'Forge any Legendary Weapon Evolution.' },
  { id: 'behemoth_down', name: 'Colossus Shattered', icon: '💥', desc: 'Defeat Giga-Behemoth Prime.' },
  { id: 'leviathan_slayer', name: 'Time Rupture', icon: '🌌', desc: 'Vanquish the Chrono Leviathan.' },
  { id: 'nexus_liberator', name: 'Nexus Liberator', icon: '👑', desc: 'Slay the Supreme Nexus Architect.' },
  { id: 'survivor_elite', name: 'Immortal Vector', icon: '⏱️', desc: 'Survive for 10 full minutes in one run.' }
];

class LeaderboardManager {
  constructor() {
    this.scoresKey = 'neon_overdrive_leaderboard';
    this.achievementsKey = 'neon_overdrive_achievements';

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
  }

  loadScores() {
    try {
      const raw = localStorage.getItem(this.scoresKey);
      if (raw) return JSON.parse(raw);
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
    if (this.scores.length < 10) return true;
    return score > this.scores[this.scores.length - 1].score;
  }

  addScore(entry) {
    this.scores.push(entry);
    this.scores.sort((a, b) => b.score - a.score);
    if (this.scores.length > 20) {
      this.scores = this.scores.slice(0, 20);
    }
    this.saveScores();
  }

  unlockAchievement(id) {
    if (this.unlockedAchievements.includes(id)) return;
    this.unlockedAchievements.push(id);
    this.saveAchievements();

    const ach = ACHIEVEMENTS_CONFIG.find((a) => a.id === id);
    if (ach) {
      this.showAchievementToast(ach);
      if (window.soundEngine) window.soundEngine.playLevelUp();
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
