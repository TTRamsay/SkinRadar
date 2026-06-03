import { describe, it, expect } from "vitest";
import { buildHashName, CATALOG, WEARS } from "./catalog";

describe("CATALOG", () => {
  it("has at least one entry", () => {
    expect(CATALOG.length).toBeGreaterThan(0);
  });

  it("every entry has required fields", () => {
    for (const entry of CATALOG) {
      expect(entry.weapon).toBeTruthy();
      expect(entry.skin).toBeTruthy();
      expect(entry.rarity).toBeTruthy();
      expect(entry.basePriceFN).toBeGreaterThan(0);
      expect(Array.isArray(entry.wears)).toBe(true);
    }
  });
});

describe("WEARS", () => {
  it("defines 5 wear grades", () => {
    expect(Object.keys(WEARS)).toHaveLength(5);
  });

  it("each wear has a float range where min < max", () => {
    for (const [, wear] of Object.entries(WEARS)) {
      expect(wear.range[0]).toBeLessThan(wear.range[1]);
    }
  });

  it("float ranges cover 0.00 to 1.00 without gaps", () => {
    const sorted = Object.values(WEARS).sort((a, b) => a.range[0] - b.range[0]);
    expect(sorted[0].range[0]).toBe(0);
    expect(sorted[sorted.length - 1].range[1]).toBe(1);
    for (let i = 1; i < sorted.length; i++) {
      expect(sorted[i].range[0]).toBeCloseTo(sorted[i - 1].range[1], 5);
    }
  });
});

describe("buildHashName", () => {
  it("returns a non-empty string", () => {
    const entry = CATALOG[0];
    const wear = Object.values(WEARS)[0];
    expect(buildHashName(entry, wear.k as Parameters<typeof buildHashName>[1])).toBeTruthy();
  });

  it("includes the weapon name", () => {
    const entry = CATALOG.find((e) => e.weapon === "AK-47")!;
    const name = buildHashName(entry, "FN");
    expect(name).toContain("AK-47");
  });
});
