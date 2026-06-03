import path from "path";
import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";

import logger from "./lib/logger";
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

app.use(
  cors({
    origin: (origin, cb) => {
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

// Request logging
app.use((req, _res, next) => {
  logger.debug({ method: req.method, url: req.url }, "request");
  next();
});

// ── Routes ────────────────────────────────────────────────────────────────────

app.use("/api/market",        marketRouter);
app.use("/api/skin",          skinRouter);
app.use("/api/portfolio",     portfolioRouter);
app.use("/api/alerts",        alertsRouter);
app.use("/api/notifications", notificationsRouter);

app.get("/health", (_req, res) => res.json({ ok: true, ts: new Date().toISOString() }));

// Global error handler
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  logger.error({ err }, "unhandled error");
  res.status(500).json({ error: "Internal server error" });
});

// ── Startup ───────────────────────────────────────────────────────────────────

async function main() {
  app.listen(PORT, () => {
    logger.info(`SkinRadar backend running on http://localhost:${PORT}`);
  });

  logger.info("[startup] Pre-loading prices (may take a few minutes due to rate limits)…");
  try {
    await getMarketPayload(true);
    logger.info("[startup] Price pre-load complete");
  } catch (err) {
    logger.warn({ err }, "[startup] Price pre-load failed");
  }

  startAlertEngine();
}

main().catch((err) => {
  logger.error({ err }, "[startup] Fatal error");
  process.exit(1);
});
