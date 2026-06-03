/* ============================================================
   SkinTracker — utility helpers (fmt, genHistory, genListings, findVar)
   Loaded alongside api-client.js — no mock data here.
   ============================================================ */
(function () {

  /* ---------- Number formatting ---------- */
  window.fmt = {
    usd(n, dec) {
      const d = dec == null ? (Math.abs(n) >= 1000 ? 0 : 2) : dec;
      return "$" + Number(n).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
    },
    pct(n) { return (n > 0 ? "+" : "") + Number(n).toFixed(1) + "%"; },
    sign(n) { return (n > 0 ? "+" : "") + n; },
  };

  /* ---------- Seeded RNG (for deterministic mock fallbacks) ---------- */
  function rng(seed) {
    let s = seed || 1;
    return function () { s = (s * 16807 + 0) % 2147483647; return (s - 1) / 2147483646; };
  }

  /* ---------- findVar helper ---------- */
  window.findVar = function (weapon, skin, wearKey) {
    if (!window.DATA) return null;
    return window.DATA.skins.find(
      (v) => v.weapon === weapon && v.skin === skin && v.wear && v.wear.k === wearKey
    ) || null;
  };

  /* ---------- Fallback history generator (used when backend has no history) ---------- */
  window.genHistory = function (seed, base, points, vol) {
    const rnd = rng(seed);
    const n = points || 60;
    const v = vol == null ? 0.04 : vol;
    let price = base * (0.86 + rnd() * 0.1);
    const out = [];
    const drift = (base - price) / n;
    for (let i = 0; i < n; i++) {
      const shock = (rnd() - 0.5) * 2 * v * price;
      price = Math.max(base * 0.4, price + drift + shock);
      out.push(price);
    }
    out[out.length - 1] = base;
    return out;
  };

  /* ---------- Fallback listings generator (used when backend has no listings) ---------- */
  const SELLERS = ["flickmaster", "iceTrade", "voxel", "nadeking", "blueGem_", "0.00float",
    "tradeup_co", "phantom", "skinbaron", "aimware", "dust2_dreams", "wallbang",
    "ninjaDefuse", "smokeCT", "ecoRound"];

  window.genListings = function (v, n) {
    const rnd = rng((v.seed || 1) + 777);
    const count = n || Math.min(40, Math.max(6, Math.round((v.listings || 20) / 14)));
    const out = [];
    for (let i = 0; i < count; i++) {
      const range = (v.wear && v.wear.range) ? v.wear.range : [0.00, 1.00];
      const lf = +(range[0] + rnd() * (range[1] - range[0])).toFixed(4);
      const bandPos = (lf - range[0]) / ((range[1] - range[0]) || 1);
      const price = +(((v.csfloat || v.steam || 10)) * (0.97 + bandPos * 0.16 + (rnd() - 0.5) * 0.05)).toFixed(2);
      out.push({
        float: lf,
        price,
        seller: SELLERS[Math.floor(rnd() * SELLERS.length)],
        seed: Math.round(rnd() * 999),
        venue: rnd() < 0.82 ? "csfloat" : "steam",
      });
    }
    return out.sort((a, b) => a.price - b.price);
  };

})();
