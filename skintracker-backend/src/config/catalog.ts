// src/config/catalog.ts
// Static skin catalog: rarity, stattrak flag, available wears, and market hash name construction.
// IDs are derived from catalog index — stable across restarts.

export type WearKey = "FN" | "MW" | "FT" | "WW" | "BS";

export interface WearDef {
  k: WearKey;
  label: string;
  c: string;
  range: [number, number];
  mult: number;
}

export type RarityKey =
  | "covert"
  | "classified"
  | "restricted"
  | "milspec"
  | "knife"
  | "contraband"
  | "gloves";

export interface RarityDef {
  c: string;
  label: string;
}

export const WEARS: Record<WearKey, WearDef> = {
  FN: { k: "FN", label: "Factory New",    c: "#4ade80", range: [0.00, 0.07], mult: 1.0  },
  MW: { k: "MW", label: "Minimal Wear",   c: "#60a5fa", range: [0.07, 0.15], mult: 0.75 },
  FT: { k: "FT", label: "Field-Tested",   c: "#facc15", range: [0.15, 0.38], mult: 0.55 },
  WW: { k: "WW", label: "Well-Worn",      c: "#fb923c", range: [0.38, 0.45], mult: 0.45 },
  BS: { k: "BS", label: "Battle-Scarred", c: "#f87171", range: [0.45, 1.00], mult: 0.35 },
};

export const RARITIES: Record<RarityKey, RarityDef> = {
  contraband: { c: "#e4ae39", label: "Contraband" },
  covert:     { c: "#eb4b4b", label: "Covert"     },
  classified: { c: "#d32ce6", label: "Classified" },
  restricted: { c: "#8847ff", label: "Restricted" },
  milspec:    { c: "#4b69ff", label: "Mil-Spec"   },
  knife:      { c: "#e4ae39", label: "Knife"      },
  gloves:     { c: "#e4ae39", label: "Gloves"     },
};

export type AllWears = ["FN", "MW", "FT", "WW", "BS"];
const ALL: WearKey[] = ["FN", "MW", "FT", "WW", "BS"];

export interface CatalogEntry {
  weapon: string;
  skin: string;
  rarity: RarityKey;
  stattrak: boolean;
  wears: WearKey[];
  /** override market hash name prefix if different from "{weapon} | {skin}" */
  hashPrefix?: string;
}

export const CATALOG: CatalogEntry[] = [
  { weapon: "AWP",             skin: "Dragon Lore",         rarity: "covert",     stattrak: true,  wears: ALL },
  { weapon: "M4A4",            skin: "Howl",                rarity: "contraband", stattrak: false, wears: ALL },
  { weapon: "AK-47",           skin: "Wild Lotus",          rarity: "covert",     stattrak: true,  wears: ["FN","MW","FT"] },
  { weapon: "AWP",             skin: "Gungnir",             rarity: "covert",     stattrak: true,  wears: ["FN","MW","FT"] },
  { weapon: "★ Karambit",      skin: "Doppler Phase 2",     rarity: "knife",      stattrak: true,  wears: ["FN","MW"] },
  { weapon: "★ Butterfly Knife",skin: "Fade",               rarity: "knife",      stattrak: true,  wears: ["FN","MW","FT"] },
  { weapon: "AK-47",           skin: "Fire Serpent",        rarity: "covert",     stattrak: true,  wears: ALL },
  { weapon: "Glock-18",        skin: "Fade",                rarity: "classified", stattrak: true,  wears: ["FN","MW"] },
  { weapon: "Desert Eagle",    skin: "Blaze",               rarity: "classified", stattrak: false, wears: ["FN","MW"] },
  { weapon: "★ Sport Gloves",  skin: "Pandora's Box",       rarity: "gloves",     stattrak: false, wears: ["FT","WW","BS"] },
  { weapon: "★ Talon Knife",   skin: "Marble Fade",         rarity: "knife",      stattrak: true,  wears: ["FN","MW"] },
  { weapon: "AWP",             skin: "Asiimov",             rarity: "covert",     stattrak: true,  wears: ["FT","WW","BS"] },
  { weapon: "AK-47",           skin: "Redline",             rarity: "classified", stattrak: true,  wears: ["MW","FT","WW","BS"] },
  { weapon: "AK-47",           skin: "Asiimov",             rarity: "covert",     stattrak: true,  wears: ["FT","WW","BS"] },
  { weapon: "AK-47",           skin: "Vulcan",              rarity: "covert",     stattrak: true,  wears: ["FN","MW","FT"] },
  { weapon: "USP-S",           skin: "Kill Confirmed",      rarity: "covert",     stattrak: true,  wears: ALL },
  { weapon: "M4A1-S",          skin: "Hyper Beast",         rarity: "covert",     stattrak: true,  wears: ALL },
  { weapon: "AWP",             skin: "Neo-Noir",            rarity: "covert",     stattrak: true,  wears: ALL },
  { weapon: "M4A4",            skin: "The Emperor",         rarity: "covert",     stattrak: true,  wears: ALL },
  { weapon: "Desert Eagle",    skin: "Printstream",         rarity: "classified", stattrak: true,  wears: ALL },
  { weapon: "M4A1-S",          skin: "Printstream",         rarity: "classified", stattrak: true,  wears: ALL },
  { weapon: "USP-S",           skin: "Printstream",         rarity: "classified", stattrak: true,  wears: ALL },
  { weapon: "AWP",             skin: "Wildfire",            rarity: "covert",     stattrak: true,  wears: ["FN","MW","FT"] },
  { weapon: "AWP",             skin: "Containment Breach",  rarity: "covert",     stattrak: true,  wears: ALL },
  { weapon: "AK-47",           skin: "Nightwish",           rarity: "covert",     stattrak: true,  wears: ALL },
  { weapon: "AK-47",           skin: "Bloodsport",          rarity: "restricted", stattrak: true,  wears: ALL },
  { weapon: "AWP",             skin: "Fade",                rarity: "classified", stattrak: true,  wears: ["FN","MW","FT"] },
  { weapon: "M4A4",            skin: "Asiimov",             rarity: "covert",     stattrak: true,  wears: ["FT","WW","BS"] },
  { weapon: "AWP",             skin: "Hyper Beast",         rarity: "covert",     stattrak: true,  wears: ALL },
  { weapon: "AK-47",           skin: "The Empress",         rarity: "covert",     stattrak: true,  wears: ALL },
  { weapon: "Glock-18",        skin: "Water Elemental",     rarity: "restricted", stattrak: true,  wears: ALL },
  { weapon: "AWP",             skin: "Chromatic Aberration",rarity: "covert",     stattrak: true,  wears: ALL },
  { weapon: "AK-47",           skin: "Neon Rider",          rarity: "covert",     stattrak: true,  wears: ALL },
  { weapon: "AK-47",           skin: "Case Hardened",       rarity: "milspec",    stattrak: true,  wears: ALL },
  { weapon: "Five-SeveN",      skin: "Hyper Beast",         rarity: "covert",     stattrak: true,  wears: ALL },
  { weapon: "M4A1-S",          skin: "Player Two",          rarity: "covert",     stattrak: true,  wears: ALL },
  { weapon: "★ Bayonet",       skin: "Tiger Tooth",         rarity: "knife",      stattrak: true,  wears: ["FN","MW"] },
  { weapon: "AWP",             skin: "Chrome Cannon",       rarity: "covert",     stattrak: true,  wears: ALL },
];

/**
 * Build the Steam Market hash name for a catalog entry + wear.
 * e.g. "AK-47 | Redline (Field-Tested)"
 *      "★ Karambit | Doppler Phase 2 (Factory New)"
 */
export function buildHashName(entry: CatalogEntry, wear: WearKey): string {
  const prefix = entry.hashPrefix ?? `${entry.weapon} | ${entry.skin}`;
  return `${prefix} (${WEARS[wear].label})`;
}

/** Stable numeric ID from a string (FNV-1a 32-bit, clamped positive) */
export function stableId(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = (h * 16777619) >>> 0;
  }
  return h % 2_000_000;
}

export interface VariantMeta {
  familyId: number;
  variantId: number;
  familyIndex: number;  // index in CATALOG
  entry: CatalogEntry;
  wear: WearKey;
  hashName: string;
}

/** Build a flat list of all (entry, wear) variant metas. Called once at startup. */
export function buildVariantMetas(): VariantMeta[] {
  const out: VariantMeta[] = [];
  for (let fi = 0; fi < CATALOG.length; fi++) {
    const entry = CATALOG[fi];
    const familyId = stableId(`family:${entry.weapon}|${entry.skin}:${entry.stattrak}`);
    for (const wear of entry.wears) {
      const hashName = buildHashName(entry, wear);
      const variantId = stableId(`variant:${hashName}`);
      out.push({ familyId, variantId, familyIndex: fi, entry, wear, hashName });
    }
  }
  return out;
}
