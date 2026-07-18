/**
 * World Cup Watch Party — Pool Betting App
 * Pure Node.js (no dependencies). Pari-mutuel virtual-points betting.
 *
 * Run:  node server.js
 * Env:  PORT (default 3000), ADMIN_PASSWORD (default "worldcup"),
 *       START_BALANCE (default 1000), DATA_FILE (default ./data.json)
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'worldcup';
const START_BALANCE = Number(process.env.START_BALANCE || 1000);
const TOPUP_AMOUNT = Number(process.env.TOPUP_AMOUNT || 500);
const DATA_FILE = process.env.DATA_FILE || path.join(__dirname, 'data.json');
const PUBLIC_DIR = path.join(__dirname, 'public');

let SEED_MARKETS = [];
try { SEED_MARKETS = require('./seed.js'); } catch (e) { console.warn('No seed.js found, skipping ready-made bets.'); }

// ---------- Data store (in-memory + JSON persistence + write mutex) ----------
let db = { players: {}, markets: {}, wagers: [], seq: 0 };

function loadDB() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      db = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
      db.players = db.players || {};
      db.markets = db.markets || {};
      db.wagers = db.wagers || [];
      db.seq = db.seq || 0;
    }
  } catch (e) {
    console.error('Failed to load data file, starting fresh:', e.message);
  }
}

let saveChain = Promise.resolve();
function saveDB() {
  // Serialize writes so concurrent requests never corrupt the file.
  saveChain = saveChain.then(
    () =>
      new Promise((resolve) => {
        const tmp = DATA_FILE + '.tmp';
        fs.writeFile(tmp, JSON.stringify(db), (err) => {
          if (err) {
            console.error('save error', err.message);
            return resolve();
          }
          fs.rename(tmp, DATA_FILE, () => resolve());
        });
      })
  );
  return saveChain;
}

function id(prefix) {
  db.seq += 1;
  return prefix + '_' + db.seq + '_' + crypto.randomBytes(3).toString('hex');
}

// Insert the ready-made markets. If skipExisting, don't add a market whose
// title+matchLabel already exists (so re-seeding won't create duplicates).
function seedMarkets(skipExisting) {
  let added = 0;
  for (const t of SEED_MARKETS) {
    if (skipExisting) {
      const dup = Object.values(db.markets).some(
        (m) => m.title === t.title && m.matchLabel === (t.matchLabel || '')
      );
      if (dup) continue;
    }
    const options = (t.options || [])
      .map((o) => String(o).trim())
      .filter(Boolean)
      .slice(0, 12)
      .map((label) => ({ id: id('o'), label }));
    if (options.length < 2) continue;
    const mid = id('m');
    db.markets[mid] = {
      id: mid,
      title: t.title,
      type: ['match_winner', 'exact_score', 'prop', 'player_prop'].includes(t.type) ? t.type : 'prop',
      matchLabel: t.matchLabel || '',
      options,
      status: 'open',
      createdBy: null,
      createdByName: 'Host',
      createdAt: Date.now(),
    };
    added += 1;
  }
  return added;
}

loadDB();

// Auto-load ready-made bets once, on a brand-new database.
if (!db.seeded) {
  const n = seedMarkets(false);
  db.seeded = true;
  saveDB();
  if (n) console.log(`Loaded ${n} ready-made bets.`);
}

// ---------- Domain logic ----------
function marketView(m) {
  const wagers = db.wagers.filter((w) => w.marketId === m.id);
  const pool = wagers.reduce((s, w) => s + w.amount, 0);
  const options = m.options.map((o) => {
    const ow = wagers.filter((w) => w.optionId === o.id);
    const stake = ow.reduce((s, w) => s + w.amount, 0);
    const backers = new Set(ow.map((w) => w.playerId)).size;
    return {
      id: o.id,
      label: o.label,
      stake,
      backers,
      pct: pool ? Math.round((stake / pool) * 100) : 0,
      // Potential return per point staked on this option if it wins.
      multiplier: stake ? +(pool / stake).toFixed(2) : null,
    };
  });
  return {
    id: m.id,
    title: m.title,
    type: m.type,
    matchLabel: m.matchLabel || '',
    status: m.status,
    winningOptionId: m.winningOptionId || null,
    createdByName: m.createdByName || 'Host',
    createdAt: m.createdAt,
    pool,
    options,
  };
}

function settleMarket(m, winningOptionId) {
  const wagers = db.wagers.filter((w) => w.marketId === m.id);
  const pool = wagers.reduce((s, w) => s + w.amount, 0);
  const winners = wagers.filter((w) => w.optionId === winningOptionId);
  const winnersStake = winners.reduce((s, w) => s + w.amount, 0);

  if (winnersStake === 0) {
    // No one backed the winner — refund every stake.
    for (const w of wagers) {
      const p = db.players[w.playerId];
      if (p) p.balance += w.amount;
    }
    m.refunded = true;
  } else {
    // Pari-mutuel: split the whole pool among winners by stake share.
    for (const w of winners) {
      const p = db.players[w.playerId];
      if (p) p.balance += (w.amount / winnersStake) * pool;
    }
  }
  m.status = 'settled';
  m.winningOptionId = winningOptionId;
  m.settledAt = Date.now();
  // round balances to avoid float drift
  for (const pid in db.players) {
    db.players[pid].balance = Math.round(db.players[pid].balance * 100) / 100;
  }
}

// Auto-lock: when the cutoff (db.lockAt) passes, lock every open market once.
function enforceAutoLock() {
  if (!db.lockAt || db.autoLocked) return false;
  if (Date.now() < db.lockAt) return false;
  let n = 0;
  for (const m of Object.values(db.markets)) {
    if (m.status === 'open') { m.status = 'locked'; n++; }
  }
  db.autoLocked = true;
  saveDB();
  if (n) console.log('Auto-locked ' + n + ' open markets at the cutoff.');
  return true;
}

// ---------- HTTP helpers ----------
function send(res, code, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(code, { 'Content-Type': 'application/json' });
  res.end(body);
}
function readBody(req) {
  return new Promise((resolve) => {
    let data = '';
    req.on('data', (c) => (data += c));
    req.on('end', () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch {
        resolve({});
      }
    });
  });
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};
function serveStatic(req, res) {
  let urlPath = decodeURIComponent(req.url.split('?')[0]);
  if (urlPath === '/') urlPath = '/index.html';
  const filePath = path.join(PUBLIC_DIR, path.normalize(urlPath));
  if (!filePath.startsWith(PUBLIC_DIR)) return send(res, 403, { error: 'forbidden' });
  fs.readFile(filePath, (err, content) => {
    if (err) {
      // SPA fallback
      fs.readFile(path.join(PUBLIC_DIR, 'index.html'), (e2, html) => {
        if (e2) return send(res, 404, { error: 'not found' });
        res.writeHead(200, { 'Content-Type': MIME['.html'] });
        res.end(html);
      });
      return;
    }
    const ext = path.extname(filePath);
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    res.end(content);
  });
}

// ---------- API ----------
async function api(req, res, url) {
  const method = req.method;
  const body = method === 'POST' ? await readBody(req) : {};
  enforceAutoLock();

  // Join / create player
  if (url === '/api/join' && method === 'POST') {
    const name = String(body.name || '').trim().slice(0, 24);
    if (!name) return send(res, 400, { error: 'Name required' });
    const pid = id('p');
    db.players[pid] = { id: pid, name, balance: START_BALANCE, deposited: START_BALANCE, createdAt: Date.now() };
    await saveDB();
    return send(res, 200, { id: pid, name, balance: START_BALANCE });
  }

  // Full state (polling)
  if (url.startsWith('/api/state') && method === 'GET') {
    const q = new URLSearchParams(url.split('?')[1] || '');
    const playerId = q.get('playerId');
    const player = playerId ? db.players[playerId] || null : null;
    const stakedByPlayer = {};
    for (const w of db.wagers) {
      stakedByPlayer[w.playerId] = (stakedByPlayer[w.playerId] || 0) + w.amount;
    }
    const r2 = (n) => Math.round(n * 100) / 100;
    const leaderboard = Object.values(db.players)
      .map((p) => {
        const dep = p.deposited != null ? p.deposited : START_BALANCE;
        const bal = r2(p.balance);
        return {
          id: p.id,
          name: p.name,
          balance: bal,
          staked: r2(stakedByPlayer[p.id] || 0),
          deposited: r2(dep),
          net: r2(bal - dep), // points won (+) or lost (-) vs what they put in
        };
      })
      .sort((a, b) => b.balance - a.balance);
    // Main-match bets first, fun / party bets below. Within each group keep
    // the order they were added (so "Who lifts the trophy?" stays at the top).
    const isFun = (m) => /^PARTY/i.test(m.matchLabel || '');
    const markets = Object.values(db.markets)
      .sort((a, b) => (isFun(a) - isFun(b)) || (a.createdAt - b.createdAt))
      .map(marketView);
    const myWagers = playerId ? db.wagers.filter((w) => w.playerId === playerId) : [];
    const unsettledCount = Object.values(db.markets).filter((m) => m.status !== 'settled').length;
    return send(res, 200, {
      player: player ? { id: player.id, name: player.name, balance: Math.round(player.balance * 100) / 100 } : null,
      startBalance: START_BALANCE,
      topupAmount: TOPUP_AMOUNT,
      leaderboard,
      markets,
      myWagers,
      playerCount: Object.keys(db.players).length,
      unsettledCount,
      lockAt: db.lockAt || null,
      autoLocked: !!db.autoLocked,
      now: Date.now(),
    });
  }

  // Place a wager
  if (url === '/api/wager' && method === 'POST') {
    const { playerId, marketId, optionId } = body;
    let amount = Math.floor(Number(body.amount));
    const p = db.players[playerId];
    const m = db.markets[marketId];
    if (!p) return send(res, 400, { error: 'Unknown player' });
    if (!m) return send(res, 400, { error: 'Unknown market' });
    if (m.status !== 'open') return send(res, 400, { error: 'Betting is closed for this market' });
    if (!m.options.find((o) => o.id === optionId)) return send(res, 400, { error: 'Unknown option' });
    if (!(amount > 0)) return send(res, 400, { error: 'Enter a positive amount' });
    if (amount > p.balance) return send(res, 400, { error: 'Not enough points' });
    p.balance -= amount;
    db.wagers.push({ id: id('w'), marketId, playerId, optionId, amount, createdAt: Date.now() });
    await saveDB();
    return send(res, 200, { ok: true, balance: p.balance });
  }

  // Cancel / withdraw a bet (while the market is still open) — refunds the stake
  if (url === '/api/cancel' && method === 'POST') {
    const { playerId, marketId, optionId } = body;
    const p = db.players[playerId];
    const m = db.markets[marketId];
    if (!p) return send(res, 400, { error: 'Unknown player' });
    if (!m) return send(res, 400, { error: 'Unknown market' });
    if (m.status !== 'open') return send(res, 400, { error: 'Betting is closed — this bet is locked in' });
    const mine = db.wagers.filter(
      (w) => w.playerId === playerId && w.marketId === marketId && (!optionId || w.optionId === optionId)
    );
    if (!mine.length) return send(res, 400, { error: 'No bet to cancel' });
    const refund = mine.reduce((s, w) => s + w.amount, 0);
    p.balance += refund;
    const ids = new Set(mine.map((w) => w.id));
    db.wagers = db.wagers.filter((w) => !ids.has(w.id));
    p.balance = Math.round(p.balance * 100) / 100;
    await saveDB();
    return send(res, 200, { ok: true, balance: p.balance, refunded: refund });
  }

  // Top up your own wallet with more play points (amount chosen by the player)
  if (url === '/api/topup' && method === 'POST') {
    const p = db.players[body.playerId];
    if (!p) return send(res, 400, { error: 'Unknown player' });
    let amt = body.amount != null ? Math.floor(Number(body.amount)) : TOPUP_AMOUNT;
    if (!(amt > 0)) return send(res, 400, { error: 'Invalid amount' });
    if (amt > 100000) amt = 100000;
    p.balance = Math.round((p.balance + amt) * 100) / 100;
    p.deposited = Math.round(((p.deposited != null ? p.deposited : START_BALANCE) + amt) * 100) / 100;
    await saveDB();
    return send(res, 200, { ok: true, balance: p.balance, added: amt });
  }

  // Create market (any player OR host)
  if (url === '/api/markets' && method === 'POST') {
    const title = String(body.title || '').trim().slice(0, 100);
    const type = ['match_winner', 'exact_score', 'prop', 'player_prop'].includes(body.type)
      ? body.type
      : 'prop';
    const matchLabel = String(body.matchLabel || '').trim().slice(0, 60);
    let options = Array.isArray(body.options) ? body.options : [];
    options = options
      .map((o) => String(o || '').trim().slice(0, 40))
      .filter(Boolean)
      .slice(0, 12)
      .map((label) => ({ id: id('o'), label }));
    if (!title) return send(res, 400, { error: 'Title required' });
    if (options.length < 2) return send(res, 400, { error: 'At least 2 options required' });
    const creator = db.players[body.createdBy];
    const mid = id('m');
    db.markets[mid] = {
      id: mid,
      title,
      type,
      matchLabel,
      options,
      status: 'open',
      createdBy: body.createdBy || null,
      createdByName: creator ? creator.name : 'Host',
      createdAt: Date.now(),
    };
    await saveDB();
    return send(res, 200, { ok: true, id: mid });
  }

  // ----- Admin actions -----
  if (url.startsWith('/api/admin/') && method === 'POST') {
    if (body.password !== ADMIN_PASSWORD) return send(res, 401, { error: 'Wrong admin password' });
    const m = db.markets[body.marketId];

    if (url === '/api/admin/lock') {
      if (!m) return send(res, 400, { error: 'Unknown market' });
      m.status = 'locked';
      await saveDB();
      return send(res, 200, { ok: true });
    }
    if (url === '/api/admin/open') {
      if (!m) return send(res, 400, { error: 'Unknown market' });
      if (m.status === 'settled') return send(res, 400, { error: 'Already settled' });
      m.status = 'open';
      await saveDB();
      return send(res, 200, { ok: true });
    }
    if (url === '/api/admin/settle') {
      if (!m) return send(res, 400, { error: 'Unknown market' });
      if (m.status === 'settled') return send(res, 400, { error: 'Already settled' });
      if (!m.options.find((o) => o.id === body.winningOptionId))
        return send(res, 400, { error: 'Pick a valid winning option' });
      settleMarket(m, body.winningOptionId);
      await saveDB();
      return send(res, 200, { ok: true });
    }
    if (url === '/api/admin/delete') {
      if (!m) return send(res, 400, { error: 'Unknown market' });
      // refund all wagers on this market
      for (const w of db.wagers.filter((x) => x.marketId === m.id)) {
        const p = db.players[w.playerId];
        if (p) p.balance += w.amount;
      }
      db.wagers = db.wagers.filter((x) => x.marketId !== m.id);
      delete db.markets[m.id];
      await saveDB();
      return send(res, 200, { ok: true });
    }
    if (url === '/api/admin/setlock') {
      const t = Number(body.lockAt);
      if (!t || !isFinite(t)) return send(res, 400, { error: 'Invalid time' });
      db.lockAt = t;
      db.autoLocked = false; // allow the new cutoff to fire
      await saveDB();
      return send(res, 200, { ok: true, lockAt: db.lockAt });
    }
    if (url === '/api/admin/clearlock') {
      db.lockAt = null;
      db.autoLocked = false;
      await saveDB();
      return send(res, 200, { ok: true });
    }
    if (url === '/api/admin/seed') {
      const added = seedMarkets(true); // skip duplicates
      db.seeded = true;
      await saveDB();
      return send(res, 200, { ok: true, added });
    }
    if (url === '/api/admin/reset') {
      // wipe everything (fresh party) and reload the ready-made bets
      db = { players: {}, markets: {}, wagers: [], seq: 0 };
      seedMarkets(false);
      db.seeded = true;
      await saveDB();
      return send(res, 200, { ok: true });
    }
    return send(res, 404, { error: 'Unknown admin action' });
  }

  return send(res, 404, { error: 'Not found' });
}

const server = http.createServer((req, res) => {
  const url = req.url;
  if (url.startsWith('/api/')) {
    api(req, res, url.split('?')[0] === url ? url : url).catch((e) => {
      console.error(e);
      send(res, 500, { error: 'Server error' });
    });
  } else {
    serveStatic(req, res);
  }
});

server.listen(PORT, () => {
  console.log(`⚽ World Cup Bets running on http://localhost:${PORT}`);
  console.log(`   Admin password: ${ADMIN_PASSWORD}`);
});

// Enforce the auto-lock cutoff even when no one is hitting the server.
setInterval(enforceAutoLock, 10000);
