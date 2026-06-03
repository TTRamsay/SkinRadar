// Core domain types for SkinRadar

export type WearKey = "FN" | "MW" | "FT" | "WW" | "BS";
export type RarityKey = "covert" | "classified" | "restricted" | "milspec" | "knife" | "contraband";
export type AlertType = "drop" | "rise" | "pct" | "arb" | "float";
export type AlertChannel = "app" | "email" | "discord";
export type Venue = "steam" | "csfloat" | "either";
export type PctWindow = "1h" | "24h" | "7d";
export type View = "market" | "watchlist" | "alerts" | "portfolio" | "notifications";
export type Density = "compact" | "regular" | "comfy";
export type CompareLayout = "side" | "stack";
export type WatchStyle = "card" | "compact";
export type AlertFlow = "modal" | "stepper";

export interface Rarity {
  c: string;
  label: string;
}

export interface Wear {
  k: WearKey;
  label: string;
  c: string;
  range: [number, number];
  mult: number;
}

export interface SkinVariant {
  id: number;
  familyId: number;
  weapon: string;
  skin: string;
  rarity: RarityKey;
  rar: Rarity;
  stattrak: boolean;
  wear: Wear;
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
}

export interface SkinFamily {
  id: number;
  weapon: string;
  skin: string;
  rarity: RarityKey;
  rar: Rarity;
  stattrak: boolean;
  variants: SkinVariant[];
  lead: SkinVariant;
  fromCsfloat: number;
  fromSteam: number;
  bestSpread: number;
  totalListings: number;
  change24: number;
  seed: number;
  wears: Wear[];
}

export interface Holding {
  skinId: number;
  qty: number;
  buy: number;
  s: SkinVariant;
  value: number;
  cost: number;
  pl: number;
  plPct: number;
}

export interface Alert {
  id: number;
  skinId: number;
  s: SkinVariant;
  type: AlertType;
  target: number;
  channel: AlertChannel[];
  active: boolean;
  created: string;
  window?: PctWindow;
  venue?: Venue;
}

export interface Notification {
  id: number;
  skinId: number;
  s: SkinVariant;
  kind: AlertType;
  unread: boolean;
  time: string;
  text: string;
  val: string;
  sub: string;
}

export interface Listing {
  float: number;
  price: number;
  seller: string;
  seed: number;
  venue: "steam" | "csfloat";
}

export interface TweakValues {
  accent: string;
  uiFont: string;
  dataFont: string;
  density: Density;
  compareLayout: CompareLayout;
  watchStyle: WatchStyle;
  alertFlow: AlertFlow;
  showSparks: boolean;
}

export interface MockData {
  families: SkinFamily[];
  skins: SkinVariant[];
  holdings: Holding[];
  alerts: Alert[];
  notifications: Notification[];
}
