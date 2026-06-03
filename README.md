# SkinRadar

CS2 skin price radar — compares Steam Market vs CSFloat prices, tracks arbitrage spreads, and fires real-time alerts.

## Quick start

```bash
# Install all dependencies (root + both packages)
npm install

# Copy backend env and fill in your API keys
cp packages/backend/.env.example packages/backend/.env

# Apply the database schema
npm run db:push

# Start both frontend (port 5173) and backend (port 3001)
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). The app works without API keys using mock data.

## Project structure

```
packages/
  frontend/   Vite + React 18 + TypeScript
  backend/    Express + Prisma + TypeScript
docs/         Architecture, feature plans, testing strategy
CLAUDE.md     AI assistant context for this codebase
```

## Features

- **Market table** — all tracked skins, sortable by spread, price, 24h change, or listing count
- **Detail drawer** — per-wear price comparison, live chart (Steam vs CSFloat), and individual listings
- **Watchlist** — pin skins for quick access; card or compact view
- **Price alerts** — 5 alert types (drop, rise, % move, arbitrage spread, float cap); in-app, email, or Discord delivery
- **Portfolio** — track holdings with unrealized P/L and 24h value change
- **Notifications** — alert trigger feed

## Running tests

```bash
npm run test           # all packages
npm run test:frontend  # Vitest + React Testing Library
npm run test:backend   # Vitest (Node)
```

## Documentation

- [Architecture](docs/ARCHITECTURE.md) — data flow, caching, extension points
- [Feature plans](docs/FEATURES.md) — upcoming features with AI implementation prompts
- [Testing strategy](docs/TESTING.md) — conventions and patterns
- [AI context](CLAUDE.md) — for Claude Code and other AI assistants

## Tech stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, TypeScript, Vite |
| Backend | Node.js, Express, TypeScript |
| Database | SQLite (via Prisma) |
| Testing | Vitest, @testing-library/react |
| Logging | Pino |
| Prices | Steam Community Market API, CSFloat API |
| Alerts | Email (nodemailer), Discord webhooks |
