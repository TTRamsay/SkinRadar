# SkinTracker — Backend Build Prompt

## Context

I have a fully built React frontend for **SkinTracker**, a CS2 skin price radar app. The frontend is complete and working with mock data. I need you to build a real backend (Node.js / Express) that replaces the mock data layer with live prices from Steam Market and CSFloat.

The frontend is a static set of HTML/JSX files. It currently loads all data from `window.DATA` (populated by `data.js`). The goal is to replace `data.js` with a real API client that fetches from your backend server.

---

## What the frontend consumes

The frontend expects a global `window.DATA` object with this exact shape:

```js
window.DATA = {
  families: Family[],     // one per skin name (groups all wears together)
  skins: Variant[],       // one per (skin, wear) pair — flattened
  holdings: Holding[],    // portfolio
  alerts: Alert[],        // user's configured price alerts
  notifications: Notification[], // alert trigger history
}
```

### Core types

```ts
// A "family" groups all wear conditions for one skin name
type Family = {
  id: number
  weapon: string            // e.g. "AK-47"
  skin: string              // e.g. "Redline"
  rarity: RarityKey         // "covert" | "classified" | "restricted" | "milspec" | "knife" | "contraband"
  rar: { c: string, label: string }  // rarity color + display label
  stattrak: boolean
  variants: Variant[]       // one per available wear
  lead: Variant             // cheapest variant (by CSFloat price)
  fromCsfloat: number       // lead.csfloat
  fromSteam: number         // lead.steam
  bestSpread: number        // highest spreadPct across variants
  totalListings: number     // sum of listings across variants
  change24: number          // weighted avg 24h % change across variants
  wears: Wear[]             // list of available wears
  seed: number              // used for deterministic sparkline generation (can be a hash)
}

// One wear condition of one skin
type Variant = {
  id: number
  familyId: number
  weapon: string
  skin: string
  rarity: RarityKey
  rar: { c: string, label: string }
  stattrak: boolean
  wear: Wear
  float: number             // representative float for this wear tier (e.g. lowest ask's float)
  steam: number             // Steam Market lowest ask (USD)
  steamNet: number          // steam / 1.15 (after 15% Steam fee)
  csfloat: number           // CSFloat lowest ask (USD)
  spreadPct: number         // ((steam - csfloat) / steam) * 100
  change24: number          // 24h % change in price
  change7: number           // 7d % change in price
  volume: number            // 24h sales volume
  listings: number          // total active listings
  seed: number              // used for deterministic sparkline (hash of variant id)
}

type Wear = {
  k: "FN" | "MW" | "FT" | "WW" | "BS"
  label: "Factory New" | "Minimal Wear" | "Field-Tested" | "Well-Worn" | "Battle-Scarred"
  c: string                 // display color hex
  range: [number, number]   // float range e.g. [0.00, 0.07]
  mult: number              // relative price multiplier vs FN (for reference)
}
```

---

## API endpoints needed

### `GET /api/market`
Returns the full `{ families, skins }` payload. This is the main data endpoint. Called once on page load, then polled every ~15 seconds.

**Response:**
```json
{
  "families": [...],
  "skins": [...],
  "updatedAt": "2026-06-02T14:22:00Z"
}
```

### `GET /api/skin/:id/history?range=30d`
Returns price history arrays for Steam and CSFloat for a specific variant (by variant id). The frontend uses this in the detail drawer's chart.

`range` is `7d`, `30d`, or `90d`.

**Response:**
```json
{
  "steam": [102.3, 101.8, ...],    // array of daily close prices, oldest first
  "csfloat": [88.4, 89.1, ...]
}
```

### `GET /api/skin/:id/listings`
Returns individual listings for a variant. The frontend shows these in a sorted-by-price table with float, pattern seed, seller, and venue.

**Response:**
```json
{
  "listings": [
    {
      "float": 0.0142,
      "price": 89.50,
      "seller": "flickmaster",
      "seed": 417,            // pattern index
      "venue": "csfloat"      // "csfloat" | "steam"
    }
  ]
}
```

### `GET /api/portfolio`
Returns the user's portfolio holdings.

### `POST /api/portfolio`
Upsert a holding `{ skinId, qty, buy }`.

### `GET /api/alerts`
Returns configured alerts.

### `POST /api/alerts`
Create an alert:
```json
{
  "skinId": 12,
  "type": "drop",           // "drop" | "rise" | "pct" | "arb" | "float"
  "target": 88.00,
  "window": "24h",          // only for type=pct
  "channel": ["app", "email"],
  "venue": "csfloat"        // "csfloat" | "steam" | "either"
}
```

### `PATCH /api/alerts/:id`
Toggle `{ active: true/false }` or update target.

### `DELETE /api/alerts/:id`

### `GET /api/notifications`
Returns the notification feed (triggered alert history).

### `POST /api/notifications/read-all`
Marks all notifications as read.

---

## Data sources to integrate

### 1. Steam Community Market
- **Price overview:** `https://steamcommunity.com/market/priceoverview/?currency=1&appid=730&market_hash_name={encoded_name}`
  - Returns `lowest_price`, `median_price`, `volume`
  - Market hash name format: `AK-47 | Redline (Field-Tested)` → URL-encoded
  - **Rate limit:** ~20 req/min. Cache aggressively (5–15 min TTL).

- **Price history:** `https://steamcommunity.com/market/pricehistory/?appid=730&market_hash_name={encoded_name}`
  - Returns daily OHLC-style data going back 1 year
  - Requires a Steam login cookie (`steamLoginSecure`) — document in `.env.example`

### 2. CSFloat API
- **Listings:** `GET https://csfloat.com/api/v1/listings?market_hash_name={name}&sort_by=lowest_price&limit=50`
  - Returns individual listings with float, price, seller, pattern seed
  - Requires `Authorization: Bearer {CSFLOAT_API_KEY}` header
  - Rate limit: ~60 req/min

- **Market data:** `GET https://csfloat.com/api/v1/meta/price-list` (or per-item endpoint)
  - Check CSFloat's public docs for the most current aggregated price endpoint

### 3. Fallback / augmentation
- **prices.tf** and **skinport.com** both have public APIs if Steam or CSFloat is unavailable
- Consider **skinbid.com** or **buff.163.com** (requires proxy for non-CN) for additional spread data

---

## Skin catalog

The frontend tracks these skins. Use their exact market hash names to query Steam/CSFloat:

```
AWP | Dragon Lore (all wears)
M4A4 | Howl (all wears)
AK-47 | Wild Lotus (FN, MW, FT)
AWP | Gungnir (FN, MW, FT)
★ Karambit | Doppler Phase 2 (FN, MW)
★ Butterfly Knife | Fade (FN, MW, FT)
AK-47 | Fire Serpent (all wears)
Glock-18 | Fade (FN, MW)
Desert Eagle | Blaze (FN, MW)
★ Sport Gloves | Pandora's Box (FT, WW, BS)
★ Talon Knife | Marble Fade (FN, MW)
AWP | Asiimov (FT, WW, BS)
AK-47 | Redline (MW, FT, WW, BS)
AK-47 | Asiimov (FT, WW, BS)
AK-47 | Vulcan (FN, MW, FT)
USP-S | Kill Confirmed (all wears)
M4A1-S | Hyper Beast (all wears)
AWP | Neo-Noir (all wears)
M4A4 | The Emperor (all wears)
Desert Eagle | Printstream (all wears)
M4A1-S | Printstream (all wears)
USP-S | Printstream (all wears)
AWP | Wildfire (FN, MW, FT)
AWP | Containment Breach (all wears)
AK-47 | Nightwish (all wears)
AK-47 | Bloodsport (all wears)
AWP | Fade (FN, MW, FT)
M4A4 | Asiimov (FT, WW, BS)
AWP | Hyper Beast (all wears)
AK-47 | The Empress (all wears)
Glock-18 | Water Elemental (all wears)
AWP | Chromatic Aberration (all wears)
AK-47 | Neon Rider (all wears)
AK-47 | Case Hardened (all wears)
Five-SeveN | Hyper Beast (all wears)
M4A1-S | Player Two (all wears)
★ Bayonet | Tiger Tooth (FN, MW)
AWP | Chrome Cannon (all wears)
```

Steam market hash name format:
- Regular skin: `{Weapon} | {Skin} ({Wear Full Name})` e.g. `AK-47 | Redline (Field-Tested)`
- StatTrak: `StatTrak™ {Weapon} | {Skin} ({Wear})` e.g. `StatTrak™ AK-47 | Vulcan (Minimal Wear)`
- Knives: `★ {Knife} | {Skin} ({Wear})` e.g. `★ Karambit | Doppler Phase 2 (Factory New)`

---

## Alert evaluation engine

Run a background job (every 60s) that:
1. Loads latest prices for all skins in active alerts
2. Evaluates each alert's condition:
   - **drop**: `currentPrice <= target`
   - **rise**: `currentPrice >= target`
   - **pct**: `abs(priceChangePct(window)) >= abs(target)`
   - **arb**: `spreadPct >= target` where `spreadPct = ((steam - csfloat) / steam) * 100`
   - **float**: a new CSFloat listing exists with `float <= target`
3. When triggered: create a Notification record, dispatch to requested channels
4. Debounce: don't re-fire the same alert within 1 hour of its last trigger

### Notification dispatch

- **app**: write to `notifications` table (frontend polls `/api/notifications`)
- **email**: send via nodemailer / Resend / SendGrid — include skin name, condition, current price
- **discord**: `POST` to `DISCORD_WEBHOOK_URL` with an embed containing skin name, price, and a deep link

---

## Data model (SQLite via Prisma or Drizzle — keep it simple)

```prisma
model Holding {
  id      Int    @id @default(autoincrement())
  skinId  Int                    // maps to variant id
  qty     Int
  buy     Float                  // avg buy price
}

model Alert {
  id        Int      @id @default(autoincrement())
  skinId    Int
  type      String               // drop | rise | pct | arb | float
  target    Float
  window    String?              // 1h | 24h | 7d — only for pct
  channel   String               // JSON array: ["app","email","discord"]
  venue     String   @default("csfloat")
  active    Boolean  @default(true)
  createdAt DateTime @default(now())
  lastFired DateTime?
}

model Notification {
  id        Int      @id @default(autoincrement())
  alertId   Int?
  skinId    Int
  kind      String               // drop | rise | arb | pct | float
  unread    Boolean  @default(true)
  val       String               // display value e.g. "$88.40"
  sub       String               // subtitle line
  text      String               // body text
  createdAt DateTime @default(now())
}

model PriceCache {
  id            Int      @id @default(autoincrement())
  marketHashName String  @unique
  steamPrice    Float?
  csfloatPrice  Float?
  volume        Int?
  listings      Int?
  updatedAt     DateTime @default(now())
}
```

---

## Tech stack recommendation

```
backend/
  src/
    index.ts           — Express app entry point
    routes/
      market.ts        — GET /api/market
      skin.ts          — GET /api/skin/:id/history, /listings
      portfolio.ts
      alerts.ts
      notifications.ts
    services/
      steam.ts         — Steam Market API client + cache
      csfloat.ts       — CSFloat API client + cache
      prices.ts        — Aggregate both sources into Variant objects
      alertEngine.ts   — Background evaluator loop
      notify.ts        — email + discord dispatch
    db/
      schema.prisma
      client.ts
  .env.example
  package.json
```

Dependencies:
- `express`, `cors`, `helmet`
- `prisma` + `@prisma/client` (SQLite for local, Postgres for prod)
- `node-cron` for the alert evaluation loop
- `axios` or `undici` for HTTP
- `nodemailer` or `resend` for email
- `typescript`, `ts-node-dev`

---

## `.env.example`

```env
PORT=3001

# Steam (optional — needed for price history)
STEAM_LOGIN_SECURE=

# CSFloat
CSFLOAT_API_KEY=

# Notifications
DISCORD_WEBHOOK_URL=
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
NOTIFY_EMAIL=

# Cache TTLs (seconds)
PRICE_CACHE_TTL=300
HISTORY_CACHE_TTL=3600
```

---

## Frontend integration

Once the backend is running, the frontend's `data.js` should be replaced with a thin API client:

```js
// api-client.js — replaces data.js
(async function () {
  const BASE = "http://localhost:3001/api";

  const [market, portfolio, alerts, notifications] = await Promise.all([
    fetch(`${BASE}/market`).then(r => r.json()),
    fetch(`${BASE}/portfolio`).then(r => r.json()),
    fetch(`${BASE}/alerts`).then(r => r.json()),
    fetch(`${BASE}/notifications`).then(r => r.json()),
  ]);

  window.DATA = {
    families: market.families,
    skins: market.skins,
    holdings: portfolio,
    alerts,
    notifications,
  };

  // Expose helpers the frontend uses
  window.WEARS = market.wears;
  window.RAR   = market.rarities;

  // Poll for price updates every 15 seconds
  setInterval(async () => {
    const fresh = await fetch(`${BASE}/market`).then(r => r.json());
    // merge fresh prices into DATA without full re-render
    fresh.skins.forEach(s => {
      const existing = window.DATA.skins.find(x => x.id === s.id);
      if (existing) Object.assign(existing, s);
    });
  }, 15_000);

  // Helper used by detail drawer for per-skin history
  window.fetchSkinHistory = (id, range) =>
    fetch(`${BASE}/skin/${id}/history?range=${range}`).then(r => r.json());

  // Helper used by detail drawer for listings
  window.fetchListings = (id) =>
    fetch(`${BASE}/skin/${id}/listings`).then(r => r.json());

  // Keep genHistory and genListings as fallbacks for skins not yet fetched
})();
```

Also add CORS to Express so the static frontend (opened via `file://`) can call `localhost:3001`.

---

## Key constraints & notes

1. **Rate limits are real** — Steam is ~20 req/min, CSFloat ~60 req/min. With 38 skins × up to 5 wears = ~190 variants. Batch requests and cache aggressively. On startup, load all prices in a queue with ~200ms delay between batches.

2. **Steam prices don't require auth for basic overview** — only `pricehistory` needs a cookie. Start without it and add history later.

3. **CSFloat requires an account and API key** — the free tier is rate-limited. Consider falling back to mock history data if the API key is absent.

4. **spreadPct sign convention**: positive = CSFloat cheaper than Steam (good arb opportunity to buy on CSFloat, sell on Steam). Negative = Steam cheaper.

5. **Float values from CSFloat**: pull the actual lowest-ask float from the listings endpoint. This is the `float` field on the Variant object.

6. **Rarity and stattrak** are metadata, not from price APIs — embed them in a static skin catalog config file on the backend, keyed by `{weapon}|{skin}`.

7. **IDs** — the frontend uses numeric IDs for families and variants. Keep them stable across restarts (derive from catalog index, not DB autoincrement).

8. **`seed` field** — used by the frontend's `genHistory` and `genListings` fallback functions for deterministic mock data. Set it to a stable hash of the variant's market hash name.
