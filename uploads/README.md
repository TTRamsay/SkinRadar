# SkinTracker Backend

Node.js/Express backend for the SkinTracker CS2 skin price radar app. Fetches live prices from Steam Market and CSFloat, evaluates alerts, and dispatches notifications.

---

## Quick Start

```bash
cd skintracker-backend

# 1. Install dependencies
npm install

# 2. Copy and fill in your env vars
cp .env.example .env

# 3. Create the SQLite database
npx prisma db push

# 4. Start the dev server
npm run dev
```

The server will start on **http://localhost:3001**.

On first boot it pre-loads prices for all ~190 skin variants. Due to Steam's rate limit (~20 req/min) this takes **10–15 minutes**. Subsequent boots use the DB cache.

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `PORT` | No | Server port (default: 3001) |
| `DATABASE_URL` | Yes | SQLite path, e.g. `file:./skintracker.db` |
| `CSFLOAT_API_KEY` | Recommended | Get from [csfloat.com/profile](https://csfloat.com/profile). Without it, CSFloat prices show as 0. |
| `STEAM_LOGIN_SECURE` | Optional | Cookie for Steam price history. Get from browser dev tools after logging in to steamcommunity.com. Only needed for the `/history` endpoint. |
| `DISCORD_WEBHOOK_URL` | Optional | For Discord alert notifications |
| `SMTP_*` + `NOTIFY_EMAIL` | Optional | For email alert notifications |
| `PRICE_CACHE_TTL` | No | Seconds to cache prices (default: 300) |
| `HISTORY_CACHE_TTL` | No | Seconds to cache history (default: 3600) |

---

## API Reference

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/market` | Full families + skins payload |
| `GET` | `/api/skin/:id/history?range=30d` | Price history (`7d`, `30d`, `90d`) |
| `GET` | `/api/skin/:id/listings` | Individual listings with float + seed |
| `GET` | `/api/portfolio` | Holdings |
| `POST` | `/api/portfolio` | Upsert holding `{ skinId, qty, buy }` |
| `DELETE` | `/api/portfolio/:id` | Remove holding |
| `GET` | `/api/alerts` | All alerts |
| `POST` | `/api/alerts` | Create alert |
| `PATCH` | `/api/alerts/:id` | Toggle active or update target |
| `DELETE` | `/api/alerts/:id` | Delete alert |
| `GET` | `/api/notifications` | Notification feed |
| `POST` | `/api/notifications/read-all` | Mark all as read |
| `GET` | `/health` | Health check |

---

## Frontend Integration

Replace your frontend's `data.js` with `api-client.js` from this repo:

```html
<!-- Before -->
<script src="data.js"></script>

<!-- After -->
<script src="path/to/api-client.js"></script>
```

The client populates `window.DATA` identically to the mock `data.js`, then polls for live updates every 15 seconds.

---

## Alert Types

| Type | Triggers when |
|---|---|
| `drop` | CSFloat price ≤ target |
| `rise` | CSFloat price ≥ target |
| `arb` | Spread % (Steam vs CSFloat) ≥ target |
| `pct` | \|24h price change\| ≥ target % |
| `float` | Lowest CSFloat listing float ≤ target |

Alerts are evaluated every 60 seconds. The same alert won't re-fire within 1 hour.

---

## Rate Limits

- **Steam**: ~20 req/min enforced by a 3.1s inter-request delay
- **CSFloat**: ~60 req/min enforced by a 1.1s inter-request delay
- Prices are cached in memory for `PRICE_CACHE_TTL` seconds (default 5 min)
- History is cached for `HISTORY_CACHE_TTL` seconds (default 1 hour)

---

## Project Structure

```
src/
  index.ts              — Express app entry point
  config/
    catalog.ts          — Static skin catalog (38 skins, all wear combos)
  routes/
    market.ts           — GET /api/market
    skin.ts             — GET /api/skin/:id/history|listings
    portfolio.ts        — CRUD /api/portfolio
    alerts.ts           — CRUD /api/alerts
    notifications.ts    — /api/notifications
  services/
    steam.ts            — Steam Market API + cache
    csfloat.ts          — CSFloat API + cache
    prices.ts           — Aggregates both into Variant/Family objects
    alertEngine.ts      — Cron-based alert evaluator
    notify.ts           — Email + Discord dispatch
  db/
    client.ts           — Prisma singleton
prisma/
  schema.prisma         — DB schema (SQLite/Postgres)
api-client.js           — Frontend replacement for data.js
```
