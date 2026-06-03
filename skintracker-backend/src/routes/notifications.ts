// src/routes/notifications.ts
import { Router, Request, Response } from "express";
import prisma from "../db/client";

const router = Router();

// GET /api/notifications
router.get("/", async (_req: Request, res: Response) => {
  try {
    const notifications = await prisma.notification.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    res.json(notifications);
  } catch (err) {
    console.error("[/api/notifications GET]", err);
    res.status(500).json({ error: "Failed to fetch notifications" });
  }
});

// POST /api/notifications/read-all
router.post("/read-all", async (_req: Request, res: Response) => {
  try {
    await prisma.notification.updateMany({
      where: { unread: true },
      data: { unread: false },
    });
    res.json({ ok: true });
  } catch (err) {
    console.error("[/api/notifications/read-all]", err);
    res.status(500).json({ error: "Failed to mark notifications as read" });
  }
});

// DELETE /api/notifications/:id
router.delete("/:id", async (req: Request, res: Response) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) return res.status(400).json({ error: "Invalid ID" });

  try {
    await prisma.notification.delete({ where: { id } });
    res.json({ ok: true });
  } catch (err) {
    console.error("[/api/notifications DELETE]", err);
    res.status(500).json({ error: "Failed to delete notification" });
  }
});

export default router;
