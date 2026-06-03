// src/routes/alerts.ts
import { Router, Request, Response } from "express";
import prisma from "../db/client";

const router = Router();

// GET /api/alerts
router.get("/", async (_req: Request, res: Response) => {
  try {
    const alerts = await prisma.alert.findMany({
      orderBy: { createdAt: "desc" },
    });
    // Parse channel JSON back to array for the frontend
    const parsed = alerts.map((a: { channel: string; [key: string]: unknown }) => ({
      ...a,
      channel: parseChannels(a.channel),
    }));
    res.json(parsed);
  } catch (err) {
    console.error("[/api/alerts GET]", err);
    res.status(500).json({ error: "Failed to fetch alerts" });
  }
});

// POST /api/alerts
router.post("/", async (req: Request, res: Response) => {
  const { skinId, type, target, window, channel, venue } = req.body as {
    skinId?: number;
    type?: string;
    target?: number;
    window?: string;
    channel?: string[];
    venue?: string;
  };

  if (!skinId || !type || target === undefined) {
    return res
      .status(400)
      .json({ error: "skinId, type, and target are required" });
  }

  const validTypes = ["drop", "rise", "pct", "arb", "float"];
  if (!validTypes.includes(type)) {
    return res.status(400).json({ error: `type must be one of: ${validTypes.join(", ")}` });
  }

  try {
    const alert = await prisma.alert.create({
      data: {
        skinId,
        type,
        target,
        window: window ?? null,
        channel: JSON.stringify(channel ?? ["app"]),
        venue: venue ?? "csfloat",
        active: true,
      },
    });
    res.status(201).json({ ...alert, channel: parseChannels(alert.channel) });
  } catch (err) {
    console.error("[/api/alerts POST]", err);
    res.status(500).json({ error: "Failed to create alert" });
  }
});

// PATCH /api/alerts/:id — toggle active or update target
router.patch("/:id", async (req: Request, res: Response) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) return res.status(400).json({ error: "Invalid ID" });

  const { active, target } = req.body as { active?: boolean; target?: number };

  try {
    const alert = await prisma.alert.update({
      where: { id },
      data: {
        ...(active !== undefined ? { active } : {}),
        ...(target !== undefined ? { target } : {}),
      },
    });
    res.json({ ...alert, channel: parseChannels(alert.channel) });
  } catch (err) {
    console.error("[/api/alerts PATCH]", err);
    res.status(500).json({ error: "Failed to update alert" });
  }
});

// DELETE /api/alerts/:id
router.delete("/:id", async (req: Request, res: Response) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) return res.status(400).json({ error: "Invalid ID" });

  try {
    await prisma.alert.delete({ where: { id } });
    res.json({ ok: true });
  } catch (err) {
    console.error("[/api/alerts DELETE]", err);
    res.status(500).json({ error: "Failed to delete alert" });
  }
});

function parseChannels(raw: string): string[] {
  try {
    return JSON.parse(raw);
  } catch {
    return ["app"];
  }
}

export default router;
