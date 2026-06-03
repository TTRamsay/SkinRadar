/** Deterministic seeded RNG (Park-Miller). Returns values in (0, 1). */
export function rng(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

export function genHistory(seed: number, base: number, points: number, vol: number): number[] {
  const rnd = rng(seed);
  const n = points || 60;
  const v = vol ?? 0.04;
  let price = base * (0.86 + rnd() * 0.1);
  const out: number[] = [];
  const drift = (base - price) / n;
  for (let i = 0; i < n; i++) {
    const shock = (rnd() - 0.5) * 2 * v * price;
    price = Math.max(base * 0.4, price + drift + shock);
    out.push(price);
  }
  out[out.length - 1] = base;
  return out;
}

const SELLERS = [
  "flickmaster", "iceTrade", "voxel", "nadeking", "blueGem_",
  "0.00float", "tradeup_co", "phantom", "skinbaron", "aimware",
  "dust2_dreams", "wallbang", "ninjaDefuse", "smokeCT", "ecoRound",
];

export interface GeneratedListing {
  float: number;
  price: number;
  seller: string;
  seed: number;
  venue: "csfloat" | "steam";
}

export function genListings(
  variantSeed: number,
  variantListings: number,
  variantFloat: number,
  wearRange: [number, number],
  csfloatPrice: number,
  count?: number,
): GeneratedListing[] {
  const rnd = rng(variantSeed + 777);
  const n = count ?? Math.min(40, Math.max(6, Math.round(variantListings / 14)));
  const [rangeMin, rangeMax] = wearRange;
  const span = rangeMax - rangeMin || 1;
  const out: GeneratedListing[] = [];

  for (let i = 0; i < n; i++) {
    const lf = +(rangeMin + rnd() * span).toFixed(4);
    const bandPos = (lf - rangeMin) / span;
    const price = +(csfloatPrice * (0.97 + bandPos * 0.16 + (rnd() - 0.5) * 0.05)).toFixed(2);
    out.push({
      float: lf,
      price,
      seller: SELLERS[Math.floor(rnd() * SELLERS.length)],
      seed: Math.round(rnd() * 999),
      venue: rnd() < 0.82 ? "csfloat" : "steam",
    });
    // suppress unused warning — variantFloat used for external callers
    void variantFloat;
  }
  return out.sort((a, b) => a.price - b.price);
}
