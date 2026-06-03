// src/routes/market.ts
import { Router, Request, Response } from "express";
import { getMarketPayload } from "../services/prices";

const router = Router();

// GET /api/market
// Returns full families + skins payload. Polled every ~15s by the frontend.
router.get("/", async (_req: Request, res: Response) => {
  try {
    const payload = await getMarketPayload();
    res.json(payload);
  } catch (err) {
    console.error("[/api/market]", err);
    res.status(500).json({ error: "Failed to fetch market data" });
  }
});

export default router;
