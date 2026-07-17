# Deploy to Render (free, public URL) — step by step

This gets your betting app onto a public HTTPS link that works over cellular, so guests
don't need your Wi-Fi. No credit card, nothing to install. ~10 minutes.

There are two stages: **(A)** put the code on GitHub, **(B)** point Render at it.

---

## Stage A — Put the code on GitHub (browser only, no git needed)

1. Go to **https://github.com** and sign up / log in (free).
2. Click the **+** in the top-right → **New repository**.
3. Name it e.g. `worldcup-bets`. Leave it **Public**. Click **Create repository**.
4. On the new empty repo page, click the link **“uploading an existing file”**
   (under "…or upload files").
5. Drag in **all the files from the `worldcup-bets` folder**:
   - `server.js`
   - `seed.js`
   - `package.json`
   - the **`public`** folder (with `index.html` inside)
   - (optional) `README.md`, `qr.html`, `.gitignore`
   > Tip: select everything inside the folder and drag it in together. Make sure
   > `public/index.html` keeps its `public/` folder — GitHub preserves folders when you
   > drag the folder itself.
6. Click **Commit changes**. Your code is now on GitHub. ✅

---

## Stage B — Deploy on Render

1. Go to **https://render.com** and **Sign up with GitHub** (easiest — links the two).
2. On the dashboard click **Add new +** → **Web Service**.
3. Choose **Build and deploy from a Git repository** → **Next**.
4. Find and **Connect** your `worldcup-bets` repo (authorize Render to see it if asked).
5. Fill in the settings:
   - **Name:** anything, e.g. `world-cup-party` (this becomes your URL)
   - **Region:** pick the closest one
   - **Branch:** `main`
   - **Runtime / Language:** **Node** (auto-detected)
   - **Build Command:** leave as `npm install` (or blank — there are no dependencies)
   - **Start Command:** `node server.js`
   - **Instance Type:** **Free**
6. Click **Advanced** → **Add Environment Variable** and add:
   - Key `ADMIN_PASSWORD`  →  Value: *your own secret host password*
   - (optional) Key `START_BALANCE` → Value `1000`
7. Click **Create Web Service**. Render builds and deploys (~1–2 min).
8. When it says **Live**, your public URL is at the top, like
   `https://world-cup-party.onrender.com`. Open it — you should see the app. 🎉

---

## Make the QR code

1. Open `qr.html` (double-click it on your computer).
2. Paste your Render URL (e.g. `https://world-cup-party.onrender.com`).
3. Click **Generate QR**, then **Print this poster**. Stick it up at the party.

Guests scan → enter name → bet. Done.

---

## Two things to know about Render's free tier

- **It sleeps after ~15 min of no visitors** and takes ~30–60 seconds to wake on the next
  visit. While people are actively betting it stays awake. Just open the URL yourself a
  minute or two before guests arrive to warm it up.
- **The free tier has no permanent disk**, so if the service fully restarts (e.g. after a
  long idle, or if you redeploy), balances reset and the ready-made bets reload fresh.
  For a single evening of continuous use this is normally fine. If you want it rock-solid
  across restarts, Render's cheapest paid instance ($7/mo) with a persistent disk keeps
  everything — but you likely won't need it for one party.

## Changing bets later

Edit `seed.js` on GitHub (open the file → pencil icon → commit). Render auto-redeploys.
Or just use the in-app **➕ Create** tab and the host **🔒** panel during the party — no
redeploy needed.
