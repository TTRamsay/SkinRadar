// api-client.js
// Drop this file in place of data.js in your SkinTracker frontend.
// It replaces window.DATA with live data from the backend.

(async function () {
  const BASE = "http://localhost:3001/api";

  async function fetchJSON(url) {
    const r = await fetch(url);
    if (!r.ok) throw new Error(`HTTP ${r.status} from ${url}`);
    return r.json();
  }

  // ── Initial load ─────────────────────────────────────────────────────────────
  let [market, portfolio, alerts, notifications] = await Promise.all([
    fetchJSON(`${BASE}/market`),
    fetchJSON(`${BASE}/portfolio`),
    fetchJSON(`${BASE}/alerts`),
    fetchJSON(`${BASE}/notifications`),
  ]);

  window.DATA = {
    families:      market.families,
    skins:         market.skins,
    holdings:      portfolio,
    alerts:        alerts,
    notifications: notifications,
  };

  // Expose wear/rarity lookup tables used by the frontend
  window.WEARS   = market.wears;
  window.RAR     = market.rarities;

  console.log(
    `[SkinTracker] Loaded ${market.skins.length} variants, ` +
    `${market.families.length} families (as of ${market.updatedAt})`
  );

  // ── Live price polling (every 15 seconds) ─────────────────────────────────────
  setInterval(async () => {
    try {
      const fresh = await fetchJSON(`${BASE}/market`);

      // Merge updated prices into existing DATA without triggering a full re-render
      fresh.skins.forEach((s) => {
        const existing = window.DATA.skins.find((x) => x.id === s.id);
        if (existing) Object.assign(existing, s);
      });
      fresh.families.forEach((f) => {
        const existing = window.DATA.families.find((x) => x.id === f.id);
        if (existing) Object.assign(existing, f);
      });

      console.log(`[SkinTracker] Prices refreshed at ${fresh.updatedAt}`);
    } catch (err) {
      console.warn("[SkinTracker] Price poll failed:", err.message);
    }
  }, 15_000);

  // ── Notification polling (every 30 seconds) ───────────────────────────────────
  setInterval(async () => {
    try {
      const fresh = await fetchJSON(`${BASE}/notifications`);
      window.DATA.notifications = fresh;
    } catch (err) {
      console.warn("[SkinTracker] Notification poll failed:", err.message);
    }
  }, 30_000);

  // ── Per-skin helpers used by the detail drawer ────────────────────────────────

  window.fetchSkinHistory = (id, range = "30d") =>
    fetchJSON(`${BASE}/skin/${id}/history?range=${range}`);

  window.fetchListings = (id) =>
    fetchJSON(`${BASE}/skin/${id}/listings`);

  // ── Portfolio helpers ─────────────────────────────────────────────────────────

  window.upsertHolding = async (skinId, qty, buy) => {
    const r = await fetch(`${BASE}/portfolio`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ skinId, qty, buy }),
    });
    const updated = await r.json();
    const idx = window.DATA.holdings.findIndex((h) => h.skinId === skinId);
    if (idx >= 0) window.DATA.holdings[idx] = updated;
    else window.DATA.holdings.push(updated);
    return updated;
  };

  window.deleteHolding = async (id) => {
    await fetch(`${BASE}/portfolio/${id}`, { method: "DELETE" });
    window.DATA.holdings = window.DATA.holdings.filter((h) => h.id !== id);
  };

  // ── Alert helpers ─────────────────────────────────────────────────────────────

  window.createAlert = async (payload) => {
    const r = await fetch(`${BASE}/alerts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const alert = await r.json();
    window.DATA.alerts.unshift(alert);
    return alert;
  };

  window.patchAlert = async (id, patch) => {
    const r = await fetch(`${BASE}/alerts/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const updated = await r.json();
    const idx = window.DATA.alerts.findIndex((a) => a.id === id);
    if (idx >= 0) window.DATA.alerts[idx] = updated;
    return updated;
  };

  window.deleteAlert = async (id) => {
    await fetch(`${BASE}/alerts/${id}`, { method: "DELETE" });
    window.DATA.alerts = window.DATA.alerts.filter((a) => a.id !== id);
  };

  window.markAllRead = async () => {
    await fetch(`${BASE}/notifications/read-all`, { method: "POST" });
    window.DATA.notifications.forEach((n) => (n.unread = false));
  };

})().catch((err) => {
  console.error("[SkinTracker] Failed to initialise API client:", err);
  console.warn("[SkinTracker] Is the backend running on http://localhost:3001?");
});
