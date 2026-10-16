const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, '..', 'data.json');

// Default initial game database state
const initialData = {
  settings: {
    gameTitle: 'NEON OVERDRIVE 2088',
    serverPort: 3000,
    cloudSyncEnabled: true
  },
  users: [],
  gameProfiles: {},
  transactions: [],
  activityLogs: [
    {
      id: 'log-init',
      type: 'SYSTEM',
      message: 'Neon Overdrive 2088 game database initialized.',
      timestamp: new Date().toISOString()
    }
  ]
};

class Database {
  constructor() {
    this.data = this.load();
  }

  load() {
    try {
      if (!fs.existsSync(DB_FILE)) {
        this.data = initialData;
        this.save();
        return this.data;
      }
      const raw = fs.readFileSync(DB_FILE, 'utf8');
      const parsed = JSON.parse(raw);
      if (!parsed.users) parsed.users = [];
      if (!parsed.gameProfiles) parsed.gameProfiles = {};
      if (!parsed.transactions) parsed.transactions = [];
      if (!parsed.activityLogs) parsed.activityLogs = [];
      return parsed;
    } catch (err) {
      console.error('[Database] Failed to load data.json, falling back to defaults:', err.message);
      return initialData;
    }
  }

  save() {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), 'utf8');
    } catch (err) {
      console.error('[Database] Save failed:', err.message);
    }
  }

  getSettings() {
    return this.data.settings || initialData.settings;
  }

  // -------------------------------------------------------------
  // PILOT USERS & CLOUD PROGRESSION
  // -------------------------------------------------------------

  findUserByEmail(email) {
    if (!this.data.users) this.data.users = [];
    return this.data.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  findUserById(id) {
    if (!this.data.users) this.data.users = [];
    return this.data.users.find(u => u.id === id);
  }

  createUser({ email, codename, passwordHash, salt }) {
    if (!this.data.users) this.data.users = [];
    if (!this.data.gameProfiles) this.data.gameProfiles = {};

    const user = {
      id: 'usr-' + Date.now() + '-' + Math.random().toString(36).substr(2, 6),
      email: email.toLowerCase(),
      codename: codename.trim().toUpperCase(),
      passwordHash,
      salt,
      createdAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString()
    };

    this.data.users.push(user);

    // Initial default profile for new pilot
    this.data.gameProfiles[user.id] = {
      userId: user.id,
      codename: user.codename,
      plasmaCredits: 500,
      accountLevel: 1,
      accountXp: 0,
      unlockedShips: ['vortex_apex', 'solar_titan'],
      selectedShip: 'vortex_apex',
      skillTree: {
        hullArmor: 0,
        hyperThrusters: 0,
        vacuumMatrix: 0,
        criticalFocus: 0,
        secondChance: 0
      },
      stats: {
        runsCount: 0,
        victories: 0,
        totalKills: 0,
        highScore: 0,
        maxCombo: 1,
        timeSurvivedTotalSec: 0
      },
      inventory: [],
      lastSyncedAt: new Date().toISOString()
    };

    this.addLog('AUTH', `New pilot enlisted: ${user.codename} (${user.email})`);
    this.save();
    return user;
  }

  getGameProfile(userId) {
    if (!this.data.gameProfiles) this.data.gameProfiles = {};
    return this.data.gameProfiles[userId] || null;
  }

  saveGameProfile(userId, profileUpdate) {
    if (!this.data.gameProfiles) this.data.gameProfiles = {};
    const existing = this.data.gameProfiles[userId] || {};
    this.data.gameProfiles[userId] = Object.assign({}, existing, profileUpdate, {
      userId,
      lastSyncedAt: new Date().toISOString()
    });
    this.save();
    return this.data.gameProfiles[userId];
  }

  // -------------------------------------------------------------
  // IN-GAME COMMERCE TRANSACTIONS & LOGS
  // -------------------------------------------------------------

  addTransaction(tx) {
    if (!this.data.transactions) this.data.transactions = [];
    this.data.transactions.unshift(tx);
    this.save();
    return tx;
  }

  getTransactions() {
    return this.data.transactions || [];
  }

  addLog(type, message) {
    if (!this.data.activityLogs) this.data.activityLogs = [];
    const entry = {
      id: 'log-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
      type,
      message,
      timestamp: new Date().toISOString()
    };
    this.data.activityLogs.unshift(entry);
    if (this.data.activityLogs.length > 200) {
      this.data.activityLogs = this.data.activityLogs.slice(0, 200);
    }
    this.save();
    return entry;
  }

  getLogs(limit = 30) {
    return (this.data.activityLogs || []).slice(0, limit);
  }
}

module.exports = new Database();
