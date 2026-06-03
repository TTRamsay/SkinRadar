// src/services/steam.ts
// Steam Community Market API client.
// Rate limit: ~20 req/min. We enforce a 3-second inter-request delay via a queue.

import axios from "axios";
import { buildHashName, CatalogEntry, WearKey } from "../config/catalog";

const CACHE_TTL_MS = (parseInt(process.env.PRICE_CACHE_TTL ?? "300")) * 1000;
const HISTORY_TTL_MS = (parseInt(process.env.HISTORY_CACHE_TTL ?? "3600")) * 1000;
const INTER_REQUEST_DELAY_MS = 3_100; // ~19 req/min — safe under the 20/min limit

interface PriceOverview {
  lowest_price: string;
  median_price: string;
  volume: string;
}

interface CacheEntry<T> {
  data: T;
  ts: number;
}

const priceCache = new Map<string, CacheEntry<{ price: number; volume: number }>>();
const historyCache = new Map<string, CacheEntry<number[]>>();

// Simple request queue to stay under rate limits
let lastRequestAt = 0;
async function rateLimitedGet<T>(url: string): Promise<T> {
  const now = Date.now();
  const wait = Math.max(0, lastRequestAt + INTER_REQUEST_DELAY_MS - now);
  if (wait > 0) await sleep(wait);
  lastRequestAt = Date.now();

  const resp = await axios.get<T>(url, {
    timeout: 10_000,
    headers: {
      "User-Agent":
        "Mozilla/5.0 (compatible; SkinTracker/1.0; +https://github.com/skintracker)",
      ...(process.env.STEAM_LOGIN_SECURE
        ? { Cookie: `steamLoginSecure=${process.env.STEAM_LOGIN_SECURE}` }
        : {}),
    },
  });
  return resp.data;
}

function sleep(ms: number) {
  return new Promise<void>((r) => setTimeout(r, ms));
}

function parseSteamPrice(raw: string | undefined): number {
  if (!raw) return 0;
  // Steam returns things like "$1,234.56" or "1 234,56€"
  const cleaned = raw.replace(/[^0-9.,]/g, "").replace(",", ".");
  const num = parseFloat(cleaned.replace(/\.(?=.*\.)/g, "")); // remove all but last dot
  return isNaN(num) ? 0 : num;
}

/**
 * Fetch lowest ask price and 24h volume from Steam Market.
 * Uses an in-memory cache.
 */
export async function getSteamPrice(
  hashName: string
): Promise<{ price: number; volume: number }> {
  const cached = priceCache.get(hashName);
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) return cached.data;

  try {
    const url = `https://steamcommunity.com/market/priceoverview/?currency=1&appid=730&market_hash_name=${encodeURIComponent(hashName)}`;
    const raw = await rateLimitedGet<PriceOverview>(url);
    const price = parseSteamPrice(raw.lowest_price);
    const volume = parseInt(raw.volume?.replace(/,/g, "") ?? "0") || 0;
    const data = { price, volume };
    priceCache.set(hashName, { data, ts: Date.now() });
    return data;
  } catch (err) {
    console.warn(`[Steam] Failed to fetch "${hashName}":`, (err as Error).message);
    // Return cached stale data if available, else zero
    return cached?.data ?? { price: 0, volume: 0 };
  }
}

/**
 * Fetch daily price history for a skin from Steam.
 * Requires STEAM_LOGIN_SECURE cookie. Falls back to empty array if not set.
 */
export async function getSteamHistory(
  hashName: string,
  days: number
): Promise<number[]> {
  const cacheKey = `${hashName}:${days}`;
  const cached = historyCache.get(cacheKey);
  if (cached && Date.now() - cached.ts < HISTORY_TTL_MS) return cached.data;

  if (!process.env.STEAM_LOGIN_SECURE) {
    console.warn("[Steam] STEAM_LOGIN_SECURE not set — skipping price history");
    return [];
  }

  try {
    const url = `https://steamcommunity.com/market/pricehistory/?appid=730&market_hash_name=${encodeURIComponent(hashName)}`;
    const raw = await rateLimitedGet<{ prices?: [string, number, string][] }>(url);

    if (!raw.prices || !Array.isArray(raw.prices)) return [];

    // Steam returns [dateStr, price, volume] tuples, most recent last
    const allPrices = raw.prices.map(([, p]) => p);
    const sliced = allPrices.slice(-days);

    historyCache.set(cacheKey, { data: sliced, ts: Date.now() });
    return sliced;
  } catch (err) {
    console.warn(`[Steam] Failed history for "${hashName}":`, (err as Error).message);
    return cached?.data ?? [];
  }
}

/** Batch-load Steam prices for an array of hash names, respecting rate limits. */
export async function batchLoadSteamPrices(
  hashNames: string[],
  onProgress?: (done: number, total: number) => void
): Promise<void> {
  for (let i = 0; i < hashNames.length; i++) {
    await getSteamPrice(hashNames[i]);
    onProgress?.(i + 1, hashNames.length);
  }
}
