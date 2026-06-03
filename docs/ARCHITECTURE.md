# Architecture

## Overview

SkinRadar is a CS2 skin price radar with two packages:

| Package | Tech | Purpose |
|---------|------|---------|
| `@skinradar/frontend` | Vite + React 18 + TypeScript | SPA: market table, watchlist, alerts, portfolio |
| `@skinradar/backend`  | Express + Prisma + TypeScript | REST API, price fetching, alert evaluation |

## Frontend architecture

### State management

Global state lives in `AppContext` (React context). There is no Redux or Zustand — the app state is simple enough for a single context:

- `view` — active page (market | watchlist | alerts | portfolio | notifications)
- `tracked` — Set of variant IDs on the watchlist
- `alerts` — Alert[] from the API (or mock data)
- `notifications` — Notification[] feed
- `detailState` — open detail drawer state
- `alertModal` — open create-alert modal state
- `tweaks` — theming/layout preferences (via `useTweaks` hook)

### Routing

No router library. View switching is a simple `useState<View>`. The app is a single-page terminal-style UI with no deep linking needed.

### Mock data

`src/lib/data.ts` generates deterministic fake data from a seeded RNG. This means:
- The app works without the backend running
- Generated prices are stable across reloads
- Tests can make assertions against specific values

When the backend is running, `src/services/api.ts` replaces mock data with real API responses.

### Design system

All design tokens are CSS custom properties in `src/styles/index.css`. Theming (accent color, fonts, density) is applied at runtime by writing to `document.documentElement.style`. No CSS-in-JS.

## Backend architecture

### Request lifecycle

```
Client → Express router → Route handler → Service layer → Prisma ORM → SQLite
                                        ↘ Steam API client (cached)
                                        ↘ CSFloat API client (cached)
```

### Caching strategy

| Layer | TTL | Key |
|-------|-----|-----|
| Steam prices | 5 min (env: `PRICE_CACHE_TTL`) | market hash name |
| CSFloat prices | 5 min | market hash name |
| Price history | 1 hour (env: `HISTORY_CACHE_TTL`) | market hash name + range |
| Alert debounce | 1 hour | alertId |

Cache is in-memory. On restart, prices are re-fetched from the APIs during startup warm-up.

### Alert engine

`alertEngine.ts` runs via `node-cron` every 60 seconds. For each active alert, it:
1. Fetches the current price for the alert's skin/venue
2. Evaluates the condition (drop / rise / pct / arb / float)
3. If triggered and not debounced within 1h, creates a `Notification` row
4. Dispatches to configured channels (in-app, email, Discord)

### Rate limiting

| API | Limit | Strategy |
|-----|-------|---------|
| Steam Market | ~20 req/min | Queue with 3.1s inter-request delay |
| CSFloat | ~60 req/min | Queue with 1.1s inter-request delay |

### Database schema

```
Holding     — user portfolio (skinId, qty, buy price)
Alert       — price alert (skinId, type, target, channel[], venue, active)
Notification — alert trigger history (alertId?, skinId, kind, unread, val)
PriceCache  — optional persistent cache (marketHashName → prices)
```

## Data flow diagram

```
┌──────────────────────┐       poll /api/market (15s)     ┌─────────────────────┐
│   Frontend (SPA)     │ ────────────────────────────────► │  Backend (Express)  │
│  React + Vite        │ ◄──────────────────────────────── │  Port 3001          │
│  Port 5173           │       JSON (families + variants)  │                     │
│                      │                                   │  ┌───────────────┐  │
│  poll /notifications │ ────────────────────────────────► │  │ Alert Engine  │  │
│  (30s)               │ ◄──────────────────────────────── │  │ (node-cron)   │  │
│                      │       Notification[]              │  └───────┬───────┘  │
└──────────────────────┘                                   │          │          │
                                                           │  ┌───────▼───────┐  │
                                                           │  │ Steam + CF    │  │
                                                           │  │ price clients │  │
                                                           │  └───────────────┘  │
                                                           │  ┌───────────────┐  │
                                                           │  │ Prisma/SQLite │  │
                                                           │  └───────────────┘  │
                                                           └─────────────────────┘
```

## Extension points

### Adding a new skin to the catalog

Edit `packages/backend/src/config/catalog.ts` — add an entry to the `CATALOG` array. The skin will appear in the market table automatically.

### Adding a new alert type

1. Extend `AlertType` union in `packages/frontend/src/types/index.ts`
2. Add metadata entry to `ALERT_TYPES` in `packages/frontend/src/pages/Alerts/AlertsScreen.tsx`
3. Handle the new condition in `packages/backend/src/services/alertEngine.ts`
4. Update `Alert.type` enum in `packages/backend/prisma/schema.prisma` if persisting

### Switching from SQLite to Postgres

Change `packages/backend/prisma/schema.prisma` `provider` from `"sqlite"` to `"postgresql"` and update `DATABASE_URL` in `.env`. Run `npx prisma db push`.
