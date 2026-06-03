// src/routes/portfolio.ts
import { Router, Request, Response } from "express";
import prisma from "../db/client";

const router = Router();

// GET /api/portfolio
router.get("/", async (_req: Request, res: Response) => {
  try {
    const holdings = await prisma.holding.findMany();
    res.json(holdings);
  } catch (err) {
    console.error("[/api/portfolio GET]", err);
    res.status(500).json({ error: "Failed to fetch portfolio" });
  }
});

// POST /api/portfolio — upsert a holding { skinId, qty, buy }
router.post("/", async (req: Request, res: Response) => {
  const { skinId, qty, buy } = req.body as {
    skinId?: number;
    qty?: number;
    buy?: number;
  };

  if (skinId === undefined || qty === undefined || buy === undefined) {
    return res.status(400).json({ error: "skinId, qty, and buy are required" });
  }

  try {
    const holding = await prisma.holding.upsert({
      where: { skinId },
      update: { qty, buy },
      create: { skinId, qty, buy },
    });
    res.json(holding);
  } catch (err) {
    console.error("[/api/portfolio POST]", err);
    res.status(500).json({ error: "Failed to upsert holding" });
  }
});

// DELETE /api/portfolio/:id
router.delete("/:id", async (req: Request, res: Response) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) return res.status(400).json({ error: "Invalid ID" });

  try {
    await prisma.holding.delete({ where: { id } });
    res.json({ ok: true });
  } catch (err) {
    console.error("[/api/portfolio DELETE]", err);
    res.status(500).json({ error: "Failed to delete holding" });
  }
});

export default router;
