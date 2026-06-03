// src/services/prices.ts
// Aggregates Steam + CSFloat data into the Variant / Family shape the frontend expects.

import {
  CATALOG,
  WEARS,
  RARITIES,
  buildVariantMetas,
  stableId,
  VariantMeta,
  WearKey,
  RarityKey,
} from "../config/catalog";
import { getSteamPrice, getSteamHistory } from "./steam";
import { getCsfloatPrice } from "./csfloat";

// ---------- Types matching frontend expectations ----------

export interface WearShape {
  k: WearKey;
  label: string;
  c: string;
  range: [number, number];
  mult: number;
}

export interface RarityShape {
  c: string;
  label: string;
}

export interface Variant {
  id: number;
  familyId: number;
  weapon: string;
  skin: string;
  rarity: RarityKey;
  rar: RarityShape;
  stattrak: boolean;
  wear: WearShape;
  float: number;
  steam: number;
  steamNet: number;
  csfloat: number;
  spreadPct: number;
  change24: number;
  change7: number;
  volume: number;
  listings: number;
  seed: number;
  hashName: string;
}

export interface Family {
  id: number;
  weapon: string;
  skin: string;
  rarity: RarityKey;
  rar: RarityShape;
  stattrak: boolean;
  variants: Variant[];
  lead: Variant;
  fromCsfloat: number;
  fromSteam: number;
  bestSpread: number;
  totalListings: number;
  change24: number;
  wears: WearShape[];
  seed: number;
}

export interface MarketPayload {
  families: Family[];
  skins: Variant[];
  updatedAt: string;
  wears: Record<WearKey, WearShape>;
  rarities: Record<RarityKey, RarityShape>;
}

// ---------- In-memory state ----------

let lastPayload: MarketPayload | null = null;
let lastBuiltAt = 0;
const BUILD_TTL_MS = 60_000; // rebuild at most every 60s

const VARIANT_METAS = buildVariantMetas();

// ---------- Price history pseudo-cache (24h/7d change derived from history) ----------
// We store a simple previous-price map to calculate change24 without needing the cookie.
const prevPriceMap = new Map<string, { steam: number; ts: number }>();

function computeChange(current: number, prev: number): number {
  if (prev === 0 || current === 0) return 0;
  return parseFloat((((current - prev) / prev) * 100).toFixed(2));
}

// ---------- Build a single Variant from live prices ----------

async function buildVariant(meta: VariantMeta): Promise<Variant> {
  const [steamData, csfloatData] = await Promise.all([
    getSteamPrice(meta.hashName),
    getCsfloatPrice(meta.hashName),
  ]);

  const steam = steamData.price;
  const steamNet = parseFloat((steam / 1.15).toFixed(2));
  const csfloat = csfloatData.price;

  // spreadPct: positive = CSFloat cheaper than Steam (arb opportunity)
  const spreadPct =
    steam > 0 && csfloat > 0
      ? parseFloat((((steam - csfloat) / steam) * 100).toFixed(2))
      : 0;

  // 24h change: compare to stored previous price
  const prev = prevPriceMap.get(meta.hashName);
  const change24 =
    prev && Date.now() - prev.ts < 25 * 3600 * 1000
      ? computeChange(steam, prev.steam)
      : 0;

  // Store current for next comparison
  if (steam > 0) {
    prevPriceMap.set(meta.hashName, { steam, ts: Date.now() });
  }

  return {
    id: meta.variantId,
    familyId: meta.familyId,
    weapon: meta.entry.weapon,
    skin: meta.entry.skin,
    rarity: meta.entry.rarity,
    rar: RARITIES[meta.entry.rarity],
    stattrak: meta.entry.stattrak,
    wear: WEARS[meta.wear],
    float: csfloatData.float,
    steam,
    steamNet,
    csfloat,
    spreadPct,
    change24,
    change7: 0, // requires history endpoint; populated separately if needed
    volume: steamData.volume,
    listings: csfloatData.listings,
    seed: stableId(`seed:${meta.hashName}`),
    hashName: meta.hashName,
  };
}

// ---------- Group variants into families ----------

function groupIntoFamilies(variants: Variant[]): Family[] {
  const familyMap = new Map<number, Variant[]>();
  for (const v of variants) {
    if (!familyMap.has(v.familyId)) familyMap.set(v.familyId, []);
    familyMap.get(v.familyId)!.push(v);
  }

  const families: Family[] = [];

  for (const [familyId, fVariants] of familyMap) {
    // Lead = cheapest by CSFloat price (or Steam if no CSFloat)
    const sorted = [...fVariants].sort((a, b) => {
      const ap = a.csfloat || a.steam || Infinity;
      const bp = b.csfloat || b.steam || Infinity;
      return ap - bp;
    });
    const lead = sorted[0];

    const totalListings = fVariants.reduce((s, v) => s + v.listings, 0);
    const bestSpread = Math.max(...fVariants.map((v) => v.spreadPct));

    // Weighted-average 24h change (weight by steam price)
    const totalWeight = fVariants.reduce((s, v) => s + (v.steam || 1), 0);
    const change24 = parseFloat(
      (
        fVariants.reduce((s, v) => s + v.change24 * (v.steam || 1), 0) /
        totalWeight
      ).toFixed(2)
    );

    const wears = fVariants.map((v) => v.wear);

    families.push({
      id: familyId,
      weapon: lead.weapon,
      skin: lead.skin,
      rarity: lead.rarity,
      rar: lead.rar,
      stattrak: lead.stattrak,
      variants: fVariants,
      lead,
      fromCsfloat: lead.csfloat,
      fromSteam: lead.steam,
      bestSpread,
      totalListings,
      change24,
      wears,
      seed: stableId(`family-seed:${familyId}`),
    });
  }

  return families;
}

// ---------- Public API ----------

/**
 * Build (or return cached) the full market payload.
 * force=true bypasses the TTL.
 */
export async function getMarketPayload(force = false): Promise<MarketPayload> {
  if (!force && lastPayload && Date.now() - lastBuiltAt < BUILD_TTL_MS) {
    return lastPayload;
  }

  console.log(`[prices] Building market payload for ${VARIANT_METAS.length} variants…`);

  // Fetch all variants concurrently — the individual services handle their own
  // rate limiting queues, so this is safe.
  const variants = await Promise.all(VARIANT_METAS.map((m) => buildVariant(m)));

  const families = groupIntoFamilies(variants);

  lastPayload = {
    families,
    skins: variants,
    updatedAt: new Date().toISOString(),
    wears: WEARS as Record<WearKey, WearShape>,
    rarities: RARITIES as Record<RarityKey, RarityShape>,
  };
  lastBuiltAt = Date.now();

  console.log(
    `[prices] Done — ${variants.length} variants, ${families.length} families`
  );
  return lastPayload;
}

/**
 * Find a variant by numeric ID. Returns null if not found.
 */
export function findVariantMeta(variantId: number): VariantMeta | undefined {
  return VARIANT_METAS.find((m) => m.variantId === variantId);
}

/**
 * Find a variant's current price data from the last payload.
 */
export function findVariant(variantId: number): Variant | undefined {
  return lastPayload?.skins.find((s) => s.id === variantId);
}

/**
 * Get all variant hash names (for batch pre-loading).
 */
export function getAllHashNames(): string[] {
  return VARIANT_METAS.map((m) => m.hashName);
}

/**
 * Get price history for a variant (Steam data, N days).
 */
export async function getVariantHistory(
  variantId: number,
  days: number
): Promise<{ steam: number[]; csfloat: number[] }> {
  const meta = findVariantMeta(variantId);
  if (!meta) return { steam: [], csfloat: [] };

  const steamHistory = await getSteamHistory(meta.hashName, days);

  // CSFloat doesn't expose a public history endpoint — we synthesize from steam
  // with the typical spread offset, or return empty if no steam data.
  const csfloatHistory =
    steamHistory.length > 0
      ? steamHistory.map((p) => {
          const variant = findVariant(variantId);
          const spreadFactor = variant ? 1 - variant.spreadPct / 100 : 0.9;
          return parseFloat((p * spreadFactor).toFixed(2));
        })
      : [];

  return { steam: steamHistory, csfloat: csfloatHistory };
}
