# Feature Planning

Planned features in rough priority order. Each section includes an AI prompt you can paste to implement the feature.

---

## 1. Live backend integration (replace mock data)

**Status:** Backend is built; frontend still uses mock data by default.

**What:** Wire `packages/frontend/src/services/api.ts` into the React context so the app fetches real prices from the backend instead of `lib/data.ts`.

**AI prompt:**
```
In packages/frontend/src/services/api.ts, create typed fetch functions for each backend endpoint (GET /api/market, GET /api/skin/:id/history, GET /api/skin/:id/listings, GET /api/portfolio, POST /api/portfolio, DELETE /api/portfolio/:id, GET /api/alerts, POST /api/alerts, PATCH /api/alerts/:id, DELETE /api/alerts/:id, GET /api/notifications, POST /api/notifications/read-all).

Then update App.tsx to use these API functions instead of DATA from lib/data.ts. Add loading and error states. Poll /api/market every 15s and /api/notifications every 30s using setInterval inside useEffect. Handle the case where the backend is unreachable by falling back to mock data with a visible banner.
```

---

## 2. Authentication / user accounts

**Status:** Not started.

**What:** Steam OpenID login so each user sees their own portfolio, watchlist, and alerts. Currently everything is local state with a hardcoded demo user.

**AI prompt:**
```
Add Steam OpenID authentication to the backend. Install passport, passport-steam. Create a /auth/steam route that redirects to Steam login, and /auth/steam/callback that creates or fetches a User record in Prisma. Store the session in an express-session with a SQLite store. Return a JWT to the frontend on success.

On the frontend, add a LoginScreen shown when no JWT is present. Store the JWT in localStorage. Pass it as a Bearer token in all API requests. Add a logout button to the Sidebar user chip.

Update the Prisma schema to add a User model linked to Holding, Alert, and Notification.
```

---

## 3. Real price history persistence

**Status:** History is generated in-memory (session only) and mock on the frontend.

**What:** Record hourly price snapshots to the database so history charts show real data.

**AI prompt:**
```
In packages/backend/src/services/prices.ts, after each market payload is built, save the current prices to a PriceHistory table in Prisma (marketHashName, steamPrice, csfloatPrice, timestamp). Add this model to prisma/schema.prisma.

Create a new route GET /api/skin/:id/history?range=7d|30d|90d that queries PriceHistory for that skin's hash name, bucketing by hour, and returns { steam: number[], csfloat: number[], labels: string[] }.

On the frontend, update DetailDrawer to fetch from /api/skin/:id/history instead of calling genHistory().
```

---

## 4. Portfolio import from Steam inventory

**Status:** Portfolio is hardcoded mock data.

**What:** Let users import their actual CS2 inventory via the Steam API.

**AI prompt:**
```
Add a route GET /api/portfolio/import that fetches the authenticated user's CS2 inventory from the Steam Web API (GET https://steamcommunity.com/inventory/{steamId}/730/2). Parse the response to extract skin descriptions, match them against the catalog by market_hash_name, and upsert Holding records.

On the frontend, add an "Import from Steam" button in PortfolioScreen. Show a loading state during import and a summary ("Imported 12 items, 3 unrecognised") on completion.
```

---

## 5. Float-value search / sniper

**Status:** Listings shown in DetailDrawer use mock data.

**What:** Search CSFloat for specific float ranges, pattern seeds, or price thresholds across all tracked skins.

**AI prompt:**
```
Add a new "Sniper" view to the frontend. It should have filter controls for: skin family (dropdown from catalog), wear, float range (dual-handle slider), max price, and pattern seed range.

On the backend, add GET /api/sniper?skinId=&maxFloat=&minFloat=&maxPrice= that calls csfloat.ts to search listings with those parameters and returns the matching listings sorted by float ascending.

Debounce the frontend filter changes by 500ms before sending a request. Show results in a table with float, price, seller, and a "Buy on CSFloat" external link.
```

---

## 6. Price alerts via Telegram

**Status:** Notifications support in-app, email, Discord.

**What:** Add Telegram as a fourth notification channel.

**AI prompt:**
```
In packages/backend/src/services/notify.ts, add a sendTelegram(chatId: string, message: string) function using the Telegram Bot API (POST https://api.telegram.org/bot{token}/sendMessage). Read TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID from .env.

Add "telegram" to the AlertChannel union in packages/frontend/src/types/index.ts. Add a Telegram chip to the channel picker in CreateAlert. Update the alertEngine to call sendTelegram when channel includes "telegram".

Add TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID to .env.example with instructions.
```

---

## 7. Price change webhooks / streaming

**Status:** Frontend polls every 15s.

**What:** Replace polling with Server-Sent Events (SSE) so the frontend receives price updates instantly.

**AI prompt:**
```
In packages/backend/src/routes/market.ts, add GET /api/market/stream that uses Server-Sent Events. Keep the connection open and emit a "price" event whenever the price cache is refreshed (currently every 5 min). The event data should be the same JSON as GET /api/market.

On the frontend, replace the setInterval polling in App.tsx with an EventSource connection to /api/market/stream. On each "price" event, update the market data state. Fall back to polling if EventSource is not supported.
```

---

## 8. Mobile responsive layout

**Status:** Layout is desktop-only (fixed sidebar).

**What:** Make the app usable on mobile with a bottom tab bar and collapsible sidebar.

**AI prompt:**
```
In packages/frontend/src/styles/index.css, add a responsive breakpoint at 768px. Below this breakpoint: hide the Sidebar, show a bottom tab bar with icons for Market/Watchlist/Alerts/Portfolio/Notifications, collapse the Topbar to just the search input, and make the market table horizontally scrollable.

In Sidebar.tsx and App.tsx, add a mobile-only hamburger button in the Topbar that slides the sidebar in as an overlay on small screens.
```

---

## 9. Skin image integration

**Status:** Skin thumbnails are placeholder colored boxes.

**What:** Show actual CS2 skin images from Steam CDN.

**AI prompt:**
```
Steam CDN serves skin images at: https://community.akamai.steamstatic.com/economy/image/{icon_url}

In packages/backend/src/config/catalog.ts, add an optional iconUrl field to each CatalogEntry. Populate it by fetching market listings for each skin from the Steam API — the icon_url is in the response asset descriptions.

In packages/frontend/src/components/skin/Thumb.tsx, if the skin has an imageUrl prop, render an <img> element instead of the placeholder div. Add a loading state (fade in on load) and fallback to the placeholder on error.
```

---

## 10. AI price prediction

**Status:** Not started.

**What:** Use Claude to analyse price history and give a short prediction/insight for each skin.

**AI prompt:**
```
Add a route POST /api/skin/:id/insight in packages/backend/src/routes/skin.ts. It should:
1. Fetch the last 30 days of price history for the skin
2. Call the Anthropic API (claude-haiku-4-5-20251001) with a prompt asking for a 2-sentence market insight
3. Cache the response for 6 hours (one insight per skin per day is enough)
4. Return { insight: string, generatedAt: string }

On the frontend, add an "AI insight" card below the price chart in DetailDrawer. Show a loading skeleton while fetching. Display the insight with a small sparkle icon and "Powered by Claude" attribution.

Use prompt caching by passing the system prompt as a cached message block.
```
