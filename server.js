require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { v4: uuidv4 } = require('uuid');

const db = require('./services/db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// -------------------------------------------------------------
// PUBLIC NAVIGATION & DOWNLOAD ROUTES
// -------------------------------------------------------------

// Root serves the game directly
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Legacy /game path redirects to root
app.get('/game', (req, res) => {
  res.redirect('/');
});

// Standalone Android APK Direct Download
app.get('/download/neon-overdrive.apk', (req, res) => {
  const rootApk = path.join(__dirname, 'neon-overdrive.apk');
  const publicApk = path.join(__dirname, 'public', 'neon-overdrive.apk');
  const apkPath = fs.existsSync(rootApk) ? rootApk : publicApk;

  if (fs.existsSync(apkPath)) {
    res.download(apkPath, 'neon-overdrive.apk');
  } else {
    res.status(404).send('APK is currently not available.');
  }
});

// Serve Saved v1 Backup of Game if present
app.get('/game-v1', (req, res) => {
  const backupIndex = path.join(__dirname, 'public', 'game_v1_backup', 'index.html');
  if (fs.existsSync(backupIndex)) {
    res.sendFile(backupIndex);
  } else {
    res.redirect('/');
  }
});

// -------------------------------------------------------------
// PILOT AUTHENTICATION & CLOUD PROGRESSION API
// -------------------------------------------------------------

function hashPassword(password, salt) {
  return crypto.pbkdf2Sync(password, salt, 10000, 64, 'sha512').toString('hex');
}

function generateToken(userId) {
  return Buffer.from(`${userId}:${Date.now()}:${crypto.randomBytes(16).toString('hex')}`).toString('base64');
}

function getUserIdFromReq(req) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.split(' ')[1];
  try {
    const decoded = Buffer.from(token, 'base64').toString('utf-8');
    const [userId] = decoded.split(':');
    return userId;
  } catch (e) {
    return null;
  }
}

// 1. Pilot Registration
app.post('/api/game/auth/register', (req, res) => {
  try {
    const { email, password, codename } = req.body;
    if (!email || !password || !codename) {
      return res.status(400).json({ error: 'Email, codename, and password are required' });
    }

    if (db.findUserByEmail(email)) {
      return res.status(400).json({ error: 'Pilot account with this email already exists' });
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const passwordHash = hashPassword(password, salt);

    const user = db.createUser({ email, codename, passwordHash, salt });
    const token = generateToken(user.id);
    const profile = db.getGameProfile(user.id);

    res.json({
      success: true,
      token,
      user: { id: user.id, email: user.email, codename: user.codename },
      profile
    });
  } catch (err) {
    console.error('[API Game Register Error]:', err);
    res.status(500).json({ error: 'Failed to create pilot account' });
  }
});

// 2. Pilot Login
app.post('/api/game/auth/login', (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = db.findUserByEmail(email);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const checkHash = hashPassword(password, user.salt);
    if (checkHash !== user.passwordHash) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = generateToken(user.id);
    const profile = db.getGameProfile(user.id);

    res.json({
      success: true,
      token,
      user: { id: user.id, email: user.email, codename: user.codename },
      profile
    });
  } catch (err) {
    console.error('[API Game Login Error]:', err);
    res.status(500).json({ error: 'Failed to authenticate pilot' });
  }
});

// 3. Get Pilot Profile & Cloud Save
app.get('/api/game/profile', (req, res) => {
  const userId = getUserIdFromReq(req);
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  const profile = db.getGameProfile(userId);
  if (!profile) return res.status(404).json({ error: 'Profile not found' });

  res.json({ success: true, profile });
});

// 4. Cloud Sync run results & progression
app.post('/api/game/profile/sync', (req, res) => {
  const userId = getUserIdFromReq(req);
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  const { creditsEarned, score, wave, kills, timeSec, newShipUnlock } = req.body;
  const profile = db.getGameProfile(userId);
  if (!profile) return res.status(404).json({ error: 'Profile not found' });

  profile.plasmaCredits = (profile.plasmaCredits || 0) + (Number(creditsEarned) || 0);
  profile.accountXp = (profile.accountXp || 0) + Math.round((Number(score) || 0) * 0.1);
  profile.accountLevel = 1 + Math.floor(profile.accountXp / 1000);

  if (newShipUnlock && !profile.unlockedShips.includes(newShipUnlock)) {
    profile.unlockedShips.push(newShipUnlock);
  }

  profile.stats = profile.stats || {};
  profile.stats.runsCount = (profile.stats.runsCount || 0) + 1;
  profile.stats.totalKills = (profile.stats.totalKills || 0) + (Number(kills) || 0);
  profile.stats.timeSurvivedTotalSec = (profile.stats.timeSurvivedTotalSec || 0) + (Number(timeSec) || 0);

  if ((Number(score) || 0) > (profile.stats.highScore || 0)) {
    profile.stats.highScore = Number(score);
  }

  const updated = db.saveGameProfile(userId, profile);
  res.json({ success: true, profile: updated });
});

// 5. In-Game Hangar Shop Checkout (Cosmetics, Ships, Plasma Packs)
app.post('/api/game/shop/checkout', (req, res) => {
  try {
    const userId = getUserIdFromReq(req);
    const { itemId, currency, priceUSD, itemType } = req.body;

    if (!itemId) {
      return res.status(400).json({ error: 'Item ID is required' });
    }

    const txId = 'tx-game-' + uuidv4().substr(0, 8);

    if (userId) {
      const profile = db.getGameProfile(userId);
      if (profile) {
        if (!profile.inventory) profile.inventory = [];
        if (!profile.inventory.includes(itemId)) {
          profile.inventory.push(itemId);
        }
        if (itemId === 'credits_pack_large') {
          profile.plasmaCredits = (profile.plasmaCredits || 0) + 50000;
        }
        db.saveGameProfile(userId, profile);
      }
    }

    db.addTransaction({
      id: txId,
      customerEmail: userId ? `pilot-${userId.substr(0, 8)}@neon2088.io` : 'guest-pilot@neon2088.io',
      amount: priceUSD || 4.99,
      currency: currency || 'USD',
      type: 'game_cosmetic_' + (itemType || 'skin'),
      status: 'succeeded',
      createdAt: new Date().toISOString()
    });

    res.json({
      success: true,
      transactionId: txId,
      itemId,
      message: 'Item purchased and delivered to hangar.'
    });
  } catch (err) {
    console.error('[Shop Checkout Error]:', err);
    res.status(500).json({ error: 'Checkout failed' });
  }
});

// 6. Game Server Health Status
app.get('/api/status', (req, res) => {
  res.json({
    status: 'online',
    game: 'NEON OVERDRIVE 2088',
    version: '2.0.88',
    activePilots: (db.data.users || []).length
  });
});

// Start Server
app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`⚡ NEON OVERDRIVE 2088 — GAME SERVER ONLINE`);
  console.log(`🎮 Play directly at: http://localhost:${PORT}`);
  console.log(`📱 APK Download at: http://localhost:${PORT}/download/neon-overdrive.apk`);
  console.log(`====================================================`);
});
