// src/services/csfloat.ts
// CSFloat API client. Rate limit: ~60 req/min (free tier).
// Docs: https://docs.csfloat.com

import axios from "axios";

const CACHE_TTL_MS = (parseInt(process.env.PRICE_CACHE_TTL ?? "300")) * 1000;
const INTER_REQUEST_DELAY_MS = 1_100; // ~54 req/min — safe under 60/min limit

const API_KEY = process.env.CSFLOAT_API_KEY ?? "";
const BASE = "https://csfloat.com/api/v1";

interface CacheEntry<T> {
  data: T;
  ts: number;
}

export interface CsfloatListing {
  float: number;
  price: number;  // in USD cents → we divide by 100
  seller: string;
  seed: number;
  venue: "csfloat";
}

interface CsfloatApiListing {
  id: string;
  price: number;            // cents
  item: {
    float_value: number;
    paint_seed: number;
    market_hash_name: string;
  };
  seller: {
    username: string;
    avatar: string;
  };
}

const priceCache = new Map<string, CacheEntry<{ price: number; listings: number; float: number }>>();
const listingsCache = new Map<string, CacheEntry<CsfloatListing[]>>();

let lastRequestAt = 0;
async function rateLimitedGet<T>(url: string, params?: Record<string, string>): Promise<T> {
  const now = Date.now();
  const wait = Math.max(0, lastRequestAt + INTER_REQUEST_DELAY_MS - now);
  if (wait > 0) await new Promise<void>((r) => setTimeout(r, wait));
  lastRequestAt = Date.now();

  const resp = await axios.get<T>(url, {
    params,
    timeout: 10_000,
    headers: {
      ...(API_KEY ? { Authorization: API_KEY } : {}),
    },
  });
  return resp.data;
}

/**
 * Fetch the cheapest listing price, listing count, and lowest float for a skin.
 * Returns zeros/defaults if CSFloat API key is missing.
 */
export async function getCsfloatPrice(hashName: string): Promise<{
  price: number;
  listings: number;
  float: number;
}> {
  const cached = priceCache.get(hashName);
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) return cached.data;

  if (!API_KEY) {
    return { price: 0, listings: 0, float: 0.5 };
  }

  try {
    const raw = await rateLimitedGet<{ data: CsfloatApiListing[]; count: number }>(
      `${BASE}/listings`,
      {
        market_hash_name: hashName,
        sort_by: "lowest_price",
        limit: "10",
      }
    );

    const listings = raw.data ?? [];
    if (listings.length === 0) {
      const data = { price: 0, listings: raw.count ?? 0, float: 0.5 };
      priceCache.set(hashName, { data, ts: Date.now() });
      return data;
    }

    const cheapest = listings[0];
    const data = {
      price: cheapest.price / 100,
      listings: raw.count ?? listings.length,
      float: cheapest.item.float_value ?? 0.5,
    };
    priceCache.set(hashName, { data, ts: Date.now() });
    return data;
  } catch (err) {
    console.warn(`[CSFloat] Failed to fetch "${hashName}":`, (err as Error).message);
    return cached?.data ?? { price: 0, listings: 0, float: 0.5 };
  }
}

/**
 * Fetch individual listings for a skin (for the detail drawer table).
 */
export async function getCsfloatListings(hashName: string): Promise<CsfloatListing[]> {
  const cached = listingsCache.get(hashName);
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) return cached.data;

  if (!API_KEY) return [];

  try {
    const raw = await rateLimitedGet<{ data: CsfloatApiListing[] }>(
      `${BASE}/listings`,
      {
        market_hash_name: hashName,
        sort_by: "lowest_price",
        limit: "50",
      }
    );

    const mapped: CsfloatListing[] = (raw.data ?? []).map((l) => ({
      float: l.item.float_value,
      price: l.price / 100,
      seller: l.seller.username,
      seed: l.item.paint_seed,
      venue: "csfloat" as const,
    }));

    listingsCache.set(hashName, { data: mapped, ts: Date.now() });
    return mapped;
  } catch (err) {
    console.warn(`[CSFloat] Failed listings for "${hashName}":`, (err as Error).message);
    return cached?.data ?? [];
  }
}

/** Batch-load CSFloat prices for many hash names. */
export async function batchLoadCsfloatPrices(
  hashNames: string[],
  onProgress?: (done: number, total: number) => void
): Promise<void> {
  for (let i = 0; i < hashNames.length; i++) {
    await getCsfloatPrice(hashNames[i]);
    onProgress?.(i + 1, hashNames.length);
  }
}
