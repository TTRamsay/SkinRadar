/* ============================================================
   SkinTracker — mock data (FAMILIES → wear VARIANTS → LISTINGS)
   A market row = a generic skin family. Drill in to pick a wear,
   then see individual listings. Exposes window.DATA, fmt, etc.
   ============================================================ */
(function () {
  function rng(seed) {
    let s = seed % 2147483647; if (s <= 0) s += 2147483646;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  }

  const RAR = {
    covert:    { c: "#eb4b4b", label: "Covert" },
    classified:{ c: "#d32ce6", label: "Classified" },
    restricted:{ c: "#8847ff", label: "Restricted" },
    milspec:   { c: "#4b69ff", label: "Mil-Spec" },
    knife:     { c: "#e8a33d", label: "★ Covert Knife" },
    contraband:{ c: "#e4ae39", label: "Contraband" },
  };
  const WEARS = [
    { k: "FN", label: "Factory New",    c: "#4ea36b", range: [0.00, 0.07], mult: 1.00 },
    { k: "MW", label: "Minimal Wear",   c: "#7db04a", range: [0.07, 0.15], mult: 0.74 },
    { k: "FT", label: "Field-Tested",   c: "#c9b14a", range: [0.15, 0.38], mult: 0.55 },
    { k: "WW", label: "Well-Worn",      c: "#d0863e", range: [0.38, 0.45], mult: 0.46 },
    { k: "BS", label: "Battle-Scarred", c: "#cf5050", range: [0.45, 1.00], mult: 0.40 },
  ];
  const WK = Object.fromEntries(WEARS.map((w) => [w.k, w]));

  // [weapon, skin, rarity, basePriceFN, statTrak, wearsAvailable]
  const FAM = [
    ["AWP", "Dragon Lore", "covert", 16200, false, "FN,MW,FT,WW,BS"],
    ["M4A4", "Howl", "contraband", 6400, false, "FN,MW,FT,WW,BS"],
    ["AK-47", "Wild Lotus", "covert", 4200, false, "FN,MW,FT"],
    ["AWP", "Gungnir", "covert", 9100, false, "FN,MW,FT"],
    ["Karambit", "Doppler Phase 2", "knife", 1380, false, "FN,MW"],
    ["Butterfly", "Fade", "knife", 2300, false, "FN,MW,FT"],
    ["AK-47", "Fire Serpent", "covert", 1180, false, "FN,MW,FT,WW,BS"],
    ["Glock-18", "Fade", "restricted", 640, false, "FN,MW"],
    ["Desert Eagle", "Blaze", "restricted", 740, false, "FN,MW"],
    ["Sport Gloves", "Pandora's Box", "knife", 3600, false, "FT,WW,BS"],
    ["Talon", "Marble Fade", "knife", 1650, false, "FN,MW"],
    ["AWP", "Asiimov", "covert", 175, true, "FT,WW,BS"],
    ["AK-47", "Redline", "classified", 52, false, "MW,FT,WW,BS"],
    ["AK-47", "Asiimov", "covert", 118, false, "FT,WW,BS"],
    ["AK-47", "Vulcan", "classified", 92, true, "FN,MW,FT"],
    ["USP-S", "Kill Confirmed", "covert", 132, true, "FN,MW,FT,WW,BS"],
    ["M4A1-S", "Hyper Beast", "covert", 78, false, "FN,MW,FT,WW,BS"],
    ["AWP", "Neo-Noir", "covert", 92, false, "FN,MW,FT,WW,BS"],
    ["M4A4", "The Emperor", "covert", 96, false, "FN,MW,FT,WW,BS"],
    ["Desert Eagle", "Printstream", "covert", 158, true, "FN,MW,FT,WW,BS"],
    ["M4A1-S", "Printstream", "covert", 184, false, "FN,MW,FT,WW,BS"],
    ["USP-S", "Printstream", "covert", 102, false, "FN,MW,FT,WW,BS"],
    ["AWP", "Wildfire", "covert", 162, false, "FN,MW,FT"],
    ["AWP", "Containment Breach", "covert", 88, false, "FN,MW,FT,WW,BS"],
    ["AK-47", "Nightwish", "covert", 124, false, "FN,MW,FT,WW,BS"],
    ["AK-47", "Bloodsport", "covert", 95, false, "FN,MW,FT,WW,BS"],
    ["AWP", "Fade", "restricted", 168, false, "FN,MW,FT"],
    ["M4A4", "Asiimov", "covert", 88, false, "FT,WW,BS"],
    ["AWP", "Hyper Beast", "covert", 72, false, "FN,MW,FT,WW,BS"],
    ["AK-47", "The Empress", "covert", 86, false, "FN,MW,FT,WW,BS"],
    ["Glock-18", "Water Elemental", "restricted", 18, false, "FN,MW,FT,WW,BS"],
    ["AWP", "Chromatic Aberration", "classified", 44, false, "FN,MW,FT,WW,BS"],
    ["AK-47", "Neon Rider", "covert", 41, false, "FN,MW,FT,WW,BS"],
    ["AK-47", "Case Hardened", "classified", 240, false, "FN,MW,FT,WW,BS"],
    ["Five-SeveN", "Hyper Beast", "restricted", 22, false, "FN,MW,FT,WW,BS"],
    ["M4A1-S", "Player Two", "covert", 64, false, "FN,MW,FT,WW,BS"],
    ["Bayonet", "Tiger Tooth", "knife", 980, false, "FN,MW"],
    ["AWP", "Chrome Cannon", "covert", 58, false, "FN,MW,FT,WW,BS"],
  ];

  let famId = 0, varId = 0;
  const families = [];
  const variants = [];

  FAM.forEach((f) => {
    const [weapon, skin, rarity, baseFN, st, wearsCsv] = f;
    const fid = ++famId;
    const rnd = rng(50021 + fid * 911 + weapon.length * 13 + skin.length);
    const wears = wearsCsv.split(",").map((k) => WK[k]);
    const vlist = wears.map((wear) => {
      const vid = ++varId;
      const vr = rng(7919 + vid * 131);
      const fl = +(wear.range[0] + vr() * (wear.range[1] - wear.range[0]) * 0.65 + (wear.range[1] - wear.range[0]) * 0.1).toFixed(4);
      const steam = +(baseFN * wear.mult * (0.94 + vr() * 0.12)).toFixed(2);
      const dir = vr();
      let csRatio;
      if (dir < 0.6) csRatio = 0.80 + vr() * 0.13;
      else if (dir < 0.84) csRatio = 0.94 + vr() * 0.07;
      else csRatio = 1.02 + vr() * 0.10;
      const csfloat = +(steam * csRatio).toFixed(2);
      const steamNet = +(steam / 1.15).toFixed(2);
      const spreadPct = +(((steam - csfloat) / steam) * 100).toFixed(1);
      const v = {
        id: vid, familyId: fid, weapon, skin, rarity, rar: RAR[rarity], stattrak: st,
        wear, float: fl, steam, steamNet, csfloat, spreadPct,
        change24: +((vr() - 0.45) * 9).toFixed(2),
        change7: +((vr() - 0.42) * 22).toFixed(2),
        volume: Math.round(8 + vr() * 480),
        listings: Math.round(14 + vr() * 540),
        seed: 7919 + vid * 131,
      };
      variants.push(v);
      return v;
    });
    const lead = vlist.reduce((m, v) => (v.csfloat < m.csfloat ? v : m), vlist[0]);
    const bestSpread = vlist.reduce((m, v) => (v.spreadPct > m ? v.spreadPct : m), -99);
    const totalListings = vlist.reduce((a, v) => a + v.listings, 0);
    const wAvg = vlist.reduce((a, v) => a + v.change24, 0) / vlist.length;
    families.push({
      id: fid, weapon, skin, rarity, rar: RAR[rarity], stattrak: st,
      variants: vlist, lead, fromCsfloat: lead.csfloat, fromSteam: lead.steam,
      bestSpread: +bestSpread.toFixed(1), totalListings,
      change24: +wAvg.toFixed(2), seed: 50021 + fid * 7,
      wears: vlist.map((v) => v.wear),
    });
  });

  const findVar = (weapon, skin, wk) => variants.find((v) => v.weapon === weapon && v.skin === skin && v.wear.k === wk);

  // portfolio holdings
  const holdings = [
    ["AK-47", "Redline", "FT", 3, 32.10],
    ["AWP", "Asiimov", "FT", 1, 119.00],
    ["Glock-18", "Fade", "FN", 1, 540.00],
    ["Karambit", "Doppler Phase 2", "FN", 1, 1180.00],
    ["Desert Eagle", "Printstream", "FT", 2, 104.50],
    ["M4A1-S", "Hyper Beast", "MW", 4, 51.20],
    ["AK-47", "Vulcan", "MW", 2, 58.90],
  ].map(([w, s, wk, qty, buy]) => {
    const v = findVar(w, s, wk) || variants[0];
    const value = +(v.csfloat * qty).toFixed(2);
    const cost = +(buy * qty).toFixed(2);
    return { skinId: v.id, qty, buy, s: v, value, cost, pl: +(value - cost).toFixed(2), plPct: +(((value - cost) / cost) * 100).toFixed(1) };
  });

  // alerts
  const alerts = [
    ["AWP", "Dragon Lore", "FT", "drop", 11800, ["app", "email"], true, "2d ago"],
    ["AWP", "Gungnir", "FN", "drop", 8500, ["app", "discord"], true, "5d ago"],
    ["AWP", "Asiimov", "FT", "rise", 210, ["app"], true, "1w ago"],
    ["USP-S", "Kill Confirmed", "MW", "arb", 14, ["app", "email"], true, "3d ago"],
    ["AK-47", "Redline", "FT", "pct", -10, ["app"], false, "2w ago"],
    ["Glock-18", "Fade", "FN", "float", 0.01, ["app", "discord"], true, "4d ago"],
  ].map((a, i) => {
    const [w, s, wk, type, target, channel, active, created] = a;
    const v = findVar(w, s, wk) || variants[0];
    return { id: i + 1, skinId: v.id, s: v, type, target, channel, active, created, window: type === "pct" ? "24h" : undefined };
  });

  // notifications
  const notifications = [
    ["AK-47", "Redline", "FT", "drop", true, "12m ago", "dropped below your target", "$36.40", "Target $38.00 · CSFloat"],
    ["USP-S", "Kill Confirmed", "MW", "arb", true, "47m ago", "arbitrage gap widened to", "16.2%", "Buy CSFloat $80.60 · Sell Steam $96.20"],
    ["M4A1-S", "Hyper Beast", "MW", "rise", true, "2h ago", "crossed your sell target", "$61.30", "Target $60.00 · Steam Market"],
    ["AWP", "Gungnir", "FN", "drop", false, "5h ago", "dropped 4.1% in the last hour", "$8,740", "CSFloat · now $8,740"],
    ["Karambit", "Doppler Phase 2", "FN", "float", false, "Yesterday", "new listing under 0.012 float", "0.0089", "CSFloat · $1,410"],
    ["AK-47", "Vulcan", "MW", "pct", false, "Yesterday", "fell 8.3% over 24h", "−8.3%", "across both venues"],
  ].map((n, i) => {
    const [w, s, wk, kind, unread, time, text, val, sub] = n;
    const v = findVar(w, s, wk) || variants[0];
    return { id: i + 1, skinId: v.id, s: v, kind, unread, time, text, val, sub };
  });

  window.WEARS = WEARS; window.RAR = RAR;
  window.DATA = { families, skins: variants, holdings, alerts, notifications };
  window.findVar = findVar;

  window.fmt = {
    usd(n, dec) {
      const d = dec == null ? (Math.abs(n) >= 1000 ? 0 : 2) : dec;
      return "$" + n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
    },
    pct(n) { return (n > 0 ? "+" : "") + n.toFixed(1) + "%"; },
    sign(n) { return (n > 0 ? "+" : "") + n; },
  };

  window.genHistory = function (seed, base, points, vol) {
    const rnd = rng(seed); const n = points || 60; const v = vol == null ? 0.04 : vol;
    let price = base * (0.86 + rnd() * 0.1); const out = []; const drift = (base - price) / n;
    for (let i = 0; i < n; i++) { const shock = (rnd() - 0.5) * 2 * v * price; price = Math.max(base * 0.4, price + drift + shock); out.push(price); }
    out[out.length - 1] = base; return out;
  };

  const SELLERS = ["flickmaster", "iceTrade", "voxel", "nadeking", "blueGem_", "0.00float", "tradeup_co", "phantom", "skinbaron", "aimware", "dust2_dreams", "wallbang", "ninjaDefuse", "smokeCT", "ecoRound"];
  // individual listings for a variant — deterministic, sorted by price asc
  window.genListings = function (v, n) {
    const rnd = rng(v.seed + 777); const out = [];
    const count = n || Math.min(40, Math.max(6, Math.round(v.listings / 14)));
    for (let i = 0; i < count; i++) {
      const lf = +(v.wear.range[0] + rnd() * (v.wear.range[1] - v.wear.range[0])).toFixed(4);
      // lower float within band → slight premium
      const bandPos = (lf - v.wear.range[0]) / (v.wear.range[1] - v.wear.range[0] || 1);
      const price = +(v.csfloat * (0.97 + bandPos * 0.16 + (rnd() - 0.5) * 0.05)).toFixed(2);
      out.push({ float: lf, price, seller: SELLERS[Math.floor(rnd() * SELLERS.length)], seed: Math.round(rnd() * 999), venue: rnd() < 0.82 ? "csfloat" : "steam" });
    }
    return out.sort((a, b) => a.price - b.price);
  };
})();
