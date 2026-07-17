# ⚽ World Cup Watch Party — Pool Betting App

A mobile-friendly web app for your watch party. Guests scan a QR code, enter their
name, and bet **virtual points** on the games. Bets are **pool-based (pari-mutuel)**:
all points wagered on a market form one pot, and when you settle the result the whole
pot is split among the winners in proportion to how much they staked. No real money,
no gambling — just bragging rights.

## What it does

- **Name entry** — each guest joins with their name and gets a free starting balance (default 1000 pts).
- **Four bet types** — Match Winner, Exact Score, Fun/Prop bets (Polymarket-style), and Player Props.
- **Pool payouts** — winners split the entire pool by stake share. "All the money bet is all the money that can be won."
- **Live odds** — each option shows the current pool %, number of backers, and a live payout multiplier (×).
- **Anyone can create bets** — plus 22 ready-made bets load automatically on first start (final, 3rd-place game, and party-wide fun bets). The host can re-add them anytime with **＋ Load ready-made bets**.
- **Host controls** — password-protected panel to lock betting, settle results (auto-pays out), delete/refund, or reset the whole party.
- **Leaderboard** — live ranking of everyone's points.
- Phones auto-refresh every few seconds, so pools and the leaderboard stay live.

## The two ways to run it

### Option A — Local Wi-Fi (easiest, zero accounts, recommended for a party)

Everyone's in the same room on the same Wi-Fi, so you don't actually need the cloud.

1. Install Node.js (https://nodejs.org) on your laptop if you don't have it.
2. In a terminal, go into this folder and run:
   ```
   node server.js
   ```
3. Find your laptop's local IP address:
   - **Mac:** System Settings → Wi-Fi → Details → IP address (looks like `192.168.x.x`)
   - **Windows:** run `ipconfig`, look for "IPv4 Address"
4. Your app URL is `http://YOUR-IP:3000` (e.g. `http://192.168.1.42:3000`).
5. Open `qr.html` in your browser, paste that URL, generate the QR, and print/show it.
6. Guests scan it (must be on the same Wi-Fi) and play.

Keep the terminal open during the party. Points are saved to `data.json` in this folder.

### Option B — Free public URL (works over cellular too)

Use this if guests won't all be on the same Wi-Fi. Free host, no credit card:

**Render (render.com):**
1. Put this folder in a GitHub repo (free GitHub account).
2. On Render: **New → Web Service → Build and deploy from a Git repository.**
3. Pick your repo. Render auto-detects Node. Set **Start Command** to `node server.js`.
4. Under **Environment**, add (recommended):
   - `ADMIN_PASSWORD` = something only you know
   - `START_BALANCE` = `1000` (optional)
5. Create the service. You'll get a URL like `https://your-party.onrender.com`.
6. Open `qr.html`, paste that URL, generate + print the QR.

> Note: Render's free tier "sleeps" after ~15 min idle and takes ~30–60s to wake on the
> first scan. Just load the URL yourself a minute before guests arrive to warm it up.
> **Railway** ($5 free credit/mo, no sleep) is a good alternative if you'd rather it stay awake.

## Being the host (running the game)

1. Open the app, tap the **🔒 Host** tab, enter your admin password (default `worldcup`
   — change it via the `ADMIN_PASSWORD` env variable!).
2. **Before/early:** create bets from the **➕ Create** tab (or let guests create their own).
3. **When a game/market closes:** tap **🔒 Lock betting** so no more bets come in.
4. **When the result is known:** tap the **winning option** — the app instantly splits the
   pool and credits the winners.
5. **Reset entire party** wipes everything for a fresh start.

## Configuration (environment variables)

| Variable | Default | Meaning |
|---|---|---|
| `PORT` | `3000` | Port to run on |
| `ADMIN_PASSWORD` | `worldcup` | Host panel password — **change this** |
| `START_BALANCE` | `1000` | Points each guest starts with |
| `DATA_FILE` | `./data.json` | Where points/bets are saved |

## How the pool math works (pari-mutuel)

For any market, everyone's stakes across all options form one **pool**. When you settle
with the winning option **W**:

```
each winner's payout = (their stake on W / total staked on W) × total pool
```

Losers' stakes stay in the pool (that's what funds the winners). If *nobody* backed the
winning option, everyone is refunded their stake. Points are always conserved — verified
with automated tests.

## Files

- `server.js` — the whole backend (pure Node.js, no dependencies).
- `seed.js` — the ready-made bets. Edit this to change the pre-loaded markets.
- `public/index.html` — the mobile web app (single file).
- `qr.html` — open in a browser to generate & print a QR poster for any URL.
- `data.json` — auto-created; stores players, bets, balances.
