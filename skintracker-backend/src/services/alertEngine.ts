// src/services/alertEngine.ts
// Evaluates all active alerts every 60 seconds and fires notifications.

import cron from "node-cron";
import prisma from "../db/client";
import { getMarketPayload, findVariant } from "./prices";
import { dispatch } from "./notify";
import type { Variant } from "./prices";

const DEBOUNCE_MS = 60 * 60 * 1000; // 1 hour — don't re-fire same alert within this window

type AlertType = "drop" | "rise" | "pct" | "arb" | "float";

function evaluateAlert(
  type: AlertType,
  target: number,
  variant: Variant,
  windowHours?: number
): boolean {
  switch (type) {
    case "drop":
      return variant.csfloat > 0 && variant.csfloat <= target;
    case "rise":
      return variant.csfloat > 0 && variant.csfloat >= target;
    case "arb":
      return variant.spreadPct >= target;
    case "pct": {
      // Use change24 as proxy for the window (full window tracking requires DB history)
      return Math.abs(variant.change24) >= Math.abs(target);
    }
    case "float":
      // float alert: trigger if the lowest ask float is at or below target
      return variant.float > 0 && variant.float <= target;
    default:
      return false;
  }
}

async function runAlertEvaluation(): Promise<void> {
  const alerts = await prisma.alert.findMany({ where: { active: true } });
  if (alerts.length === 0) return;

  // Ensure we have fresh price data
  const market = await getMarketPayload();
  const now = new Date();

  for (const alert of alerts) {
    // Debounce check
    if (alert.lastFired) {
      const msSinceLastFire = now.getTime() - alert.lastFired.getTime();
      if (msSinceLastFire < DEBOUNCE_MS) continue;
    }

    const variant = market.skins.find((s) => s.id === alert.skinId);
    if (!variant) continue;

    const triggered = evaluateAlert(
      alert.type as AlertType,
      alert.target,
      variant
    );

    if (!triggered) continue;

    // Build notification text
    const priceStr = `$${(variant.csfloat || variant.steam).toFixed(2)}`;
    const subMap: Record<AlertType, string> = {
      drop:  `Price dropped to ${priceStr}`,
      rise:  `Price rose to ${priceStr}`,
      arb:   `Spread reached ${variant.spreadPct.toFixed(1)}%`,
      pct:   `${Math.abs(variant.change24).toFixed(1)}% move in 24h`,
      float: `Low float listing at ${variant.float.toFixed(4)}`,
    };
    const sub = subMap[alert.type as AlertType] ?? alert.type;
    const text = `${variant.weapon} | ${variant.skin} (${variant.wear.label}) triggered a ${alert.type} alert. Target: ${alert.target}, Current: ${priceStr}`;
    const val = priceStr;

    // Write notification to DB
    await prisma.notification.create({
      data: {
        alertId: alert.id,
        skinId: alert.skinId,
        kind: alert.type,
        unread: true,
        val,
        sub,
        text,
      },
    });

    // Update lastFired
    await prisma.alert.update({
      where: { id: alert.id },
      data: { lastFired: now },
    });

    // Dispatch to channels
    const channels: string[] = JSON.parse(alert.channel);
    await dispatch(channels, {
      skinName: `${variant.weapon} | ${variant.skin} (${variant.wear.label})`,
      kind: alert.type,
      val,
      sub,
      text,
    });

    console.log(`[alertEngine] Fired alert #${alert.id} (${alert.type}) for skin ${alert.skinId}`);
  }
}

let running = false;

export function startAlertEngine(): void {
  console.log("[alertEngine] Starting — evaluating every 60 seconds");

  cron.schedule("* * * * *", async () => {
    if (running) return; // skip if previous run is still going
    running = true;
    try {
      await runAlertEvaluation();
    } catch (err) {
      console.error("[alertEngine] Error:", (err as Error).message);
    } finally {
      running = false;
    }
  });
}
