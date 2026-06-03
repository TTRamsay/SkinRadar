// src/index.ts
import path from "path";
import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";

import marketRouter from "./routes/market";
import skinRouter from "./routes/skin";
import portfolioRouter from "./routes/portfolio";
import alertsRouter from "./routes/alerts";
import notificationsRouter from "./routes/notifications";

import { getMarketPayload } from "./services/prices";
import { startAlertEngine } from "./services/alertEngine";

const app = express();
const PORT = parseInt(process.env.PORT ?? "3001");

// ── Middleware ────────────────────────────────────────────────────────────────

app.use(helmet({ contentSecurityPolicy: false }));

// Allow the static frontend (file:// or any localhost origin) to call us
app.use(
  cors({
    origin: (origin, cb) => {
      // Allow requests with no origin (file://, Postman, curl) and any localhost
      if (
        !origin ||
        /^https?:\/\/localhost(:\d+)?$/.test(origin) ||
        origin === "null" // file:// sends "null"
      ) {
        cb(null, true);
      } else {
        cb(null, false);
      }
    },
    methods: ["GET", "POST", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json());
app.use(express.static(path.join(__dirname, "../public")));

// ── Routes ────────────────────────────────────────────────────────────────────

app.use("/api/market",        marketRouter);
app.use("/api/skin",          skinRouter);
app.use("/api/portfolio",     portfolioRouter);
app.use("/api/alerts",        alertsRouter);
app.use("/api/notifications", notificationsRouter);

// Health check
app.get("/health", (_req, res) => res.json({ ok: true, ts: new Date().toISOString() }));

// ── Startup ───────────────────────────────────────────────────────────────────

async function main() {
  app.listen(PORT, () => {
    console.log(`\n🎮 SkinTracker backend running on http://localhost:${PORT}\n`);
  });

  // Pre-warm the price cache on startup
  console.log("[startup] Pre-loading prices (this may take a few minutes due to rate limits)…");
  try {
    await getMarketPayload(true);
    console.log("[startup] Price pre-load complete ✓");
  } catch (err) {
    console.warn("[startup] Price pre-load failed:", (err as Error).message);
  }

  // Start the alert evaluation loop
  startAlertEngine();
}

main().catch((err) => {
  console.error("[startup] Fatal error:", err);
  process.exit(1);
});
