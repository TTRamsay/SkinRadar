# SkinRadar — AI Context

CS2 skin price radar. Compares Steam Market vs CSFloat prices, tracks arbitrage spreads, sends alerts via in-app, email, and Discord.

## Monorepo layout

```
packages/
  frontend/   Vite + React 18 + TypeScript — all UI
  backend/    Express + TypeScript + Prisma (SQLite) — REST API + alert engine
docs/         Architecture, feature plans, testing strategy
```

## Key commands

```bash
npm run dev          # start both frontend (port 5173) and backend (port 3001)
npm run test         # run all tests
npm run build        # production build
npm run db:push      # apply Prisma schema migrations
npm run db:studio    # open Prisma Studio
```

## Frontend structure

```
src/
  types/index.ts          Core domain interfaces (SkinVariant, SkinFamily, Alert, …)
  lib/
    data.ts               Mock data (deterministic, seed-based)
    fmt.ts                Number formatters (usd, pct, sign)
    rng.ts                Seeded RNG + genHistory + genListings
  context/AppContext.tsx  Global React context + useApp() hook
  hooks/useTweaks.ts      Theme/layout tweak state
  components/
    icons/Icons.tsx        All SVG icons as typed React components
    charts/               Sparkline, LineChart, FloatBar
    skin/                 Thumb, WearPill, Change, VenueLogo
    layout/               Sidebar, Topbar
    tweaks/TweaksPanel.tsx Floating settings panel + controls
  pages/
    Market/               MarketScreen, MarketRow, SortMenu
    Detail/               DetailDrawer
    Alerts/               AlertsScreen, CreateAlert
    Watchlist/            WatchlistScreen
    Portfolio/            PortfolioScreen
    Notifications/        NotifScreen
  styles/index.css        Full design system (CSS custom properties)
  App.tsx                 Root component; wires context + routing
  main.tsx                Entry point (React DOM render)
```

## Backend structure

```
src/
  index.ts              Express app + startup pre-warm
  lib/logger.ts         Pino structured logger (pretty in dev, JSON in prod)
  config/catalog.ts     Static skin catalog (38 skins, ~190 variants)
  db/client.ts          Prisma singleton
  routes/               market, skin, portfolio, alerts, notifications
  services/
    steam.ts            Steam Market price client + cache
    csfloat.ts          CSFloat listings client + cache
    prices.ts           Aggregates both into Family/Variant payload
    alertEngine.ts      Node-cron loop evaluating active alerts
    notify.ts           Email (nodemailer) + Discord webhook dispatch
```

## Data flow

1. Backend fetches Steam + CSFloat prices on startup and every 5 min (configurable)
2. Frontend polls `/api/market` every 15s
3. Alert engine runs every 60s, evaluates conditions, creates Notification rows, dispatches channels
4. Frontend polls `/api/notifications` every 30s

## Environment variables (backend)

Copy `packages/backend/.env.example` → `packages/backend/.env` and fill in:
- `CSFLOAT_API_KEY` — required for real float/listing data
- `STEAM_LOGIN_SECURE` — optional, only needed for price history
- `DISCORD_WEBHOOK_URL`, `SMTP_*` — optional notification channels

## Code conventions

- **No barrel `index.ts` re-exports** — import directly from the source file
- **No comments** unless the WHY is non-obvious
- **Strict TypeScript** — no `any`, no `@ts-ignore`
- **Tests** live next to source: `foo.ts` + `foo.test.ts`
- **CSS** — design token changes go in `src/styles/index.css` `:root`, not inline
- **Backend** — all HTTP errors return `{ error: string }` with appropriate status code
- **Backend** — use `logger` from `src/lib/logger.ts`, never `console.log`

## Common AI tasks

- **Add a new page/view**: add entry to `View` union in `types/index.ts`, add route in `App.tsx`, create `pages/NewPage/NewScreen.tsx`, add nav item in `Sidebar.tsx`
- **Add a new alert type**: extend `AlertType` union in `types/index.ts`, add entry to `ALERT_TYPES` in `pages/Alerts/AlertsScreen.tsx`, handle in `packages/backend/src/services/alertEngine.ts`
- **Add a new API endpoint**: create/extend router in `packages/backend/src/routes/`, register in `index.ts`, add typed fetch call in `packages/frontend/src/services/api.ts`
- **Change theming**: edit CSS custom properties in `src/styles/index.css`, add new accent options in `App.tsx` `ACCENTS` map
