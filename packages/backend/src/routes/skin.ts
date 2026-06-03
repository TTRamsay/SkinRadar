// src/routes/skin.ts
import { Router, Request, Response } from "express";
import { getVariantHistory, findVariantMeta } from "../services/prices";
import { getCsfloatListings } from "../services/csfloat";
import { getSteamPrice } from "../services/steam";

const router = Router();

// GET /api/skin/:id/history?range=30d
router.get("/:id/history", async (req: Request, res: Response) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) return res.status(400).json({ error: "Invalid skin ID" });

  const rangeStr = (req.query.range as string) ?? "30d";
  const daysMap: Record<string, number> = { "7d": 7, "30d": 30, "90d": 90 };
  const days = daysMap[rangeStr] ?? 30;

  try {
    const history = await getVariantHistory(id, days);
    res.json(history);
  } catch (err) {
    console.error("[/api/skin/:id/history]", err);
    res.status(500).json({ error: "Failed to fetch history" });
  }
});

// GET /api/skin/:id/listings
router.get("/:id/listings", async (req: Request, res: Response) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) return res.status(400).json({ error: "Invalid skin ID" });

  const meta = findVariantMeta(id);
  if (!meta) return res.status(404).json({ error: "Skin not found" });

  try {
    const [csfloatListings, steamData] = await Promise.all([
      getCsfloatListings(meta.hashName),
      getSteamPrice(meta.hashName),
    ]);

    // Add a single Steam listing entry (lowest ask) for comparison
    const steamEntry =
      steamData.price > 0
        ? [
            {
              float: 0,
              price: steamData.price,
              seller: "Steam Market",
              seed: 0,
              venue: "steam" as const,
            },
          ]
        : [];

    const listings = [...csfloatListings, ...steamEntry].sort(
      (a, b) => a.price - b.price
    );

    res.json({ listings });
  } catch (err) {
    console.error("[/api/skin/:id/listings]", err);
    res.status(500).json({ error: "Failed to fetch listings" });
  }
});

export default router;
