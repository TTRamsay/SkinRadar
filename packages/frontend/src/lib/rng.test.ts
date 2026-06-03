import { describe, it, expect } from "vitest";
import { rng, genHistory, genListings } from "./rng";

describe("rng", () => {
  it("produces values in (0, 1)", () => {
    const rand = rng(42);
    for (let i = 0; i < 100; i++) {
      const v = rand();
      expect(v).toBeGreaterThan(0);
      expect(v).toBeLessThan(1);
    }
  });

  it("is deterministic for the same seed", () => {
    const r1 = rng(1234);
    const r2 = rng(1234);
    for (let i = 0; i < 20; i++) {
      expect(r1()).toBe(r2());
    }
  });
});

describe("genHistory", () => {
  it("returns the correct number of points", () => {
    expect(genHistory(1, 100, 30, 0.05)).toHaveLength(30);
  });

  it("ends at the base price", () => {
    const base = 250;
    const hist = genHistory(99, base, 20, 0.03);
    expect(hist[hist.length - 1]).toBe(base);
  });

  it("all values are positive", () => {
    const hist = genHistory(7, 50, 60, 0.1);
    hist.forEach((v) => expect(v).toBeGreaterThan(0));
  });
});

describe("genListings", () => {
  it("returns sorted by price ascending", () => {
    const listings = genListings(100, 50, 0.1, [0.07, 0.15], 80);
    for (let i = 1; i < listings.length; i++) {
      expect(listings[i].price).toBeGreaterThanOrEqual(listings[i - 1].price);
    }
  });

  it("float values are within the wear range", () => {
    const range: [number, number] = [0.15, 0.38];
    const listings = genListings(200, 40, 0.2, range, 60);
    listings.forEach((l) => {
      expect(l.float).toBeGreaterThanOrEqual(range[0]);
      expect(l.float).toBeLessThanOrEqual(range[1]);
    });
  });
});
