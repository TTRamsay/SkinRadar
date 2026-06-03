import { describe, it, expect } from "vitest";
import { fmt } from "./fmt";

describe("fmt.usd", () => {
  it("formats values under $1000 to 2 decimal places", () => {
    expect(fmt.usd(42.5)).toBe("$42.50");
    expect(fmt.usd(9.99)).toBe("$9.99");
  });

  it("formats values over $1000 with no decimals by default", () => {
    expect(fmt.usd(16200)).toBe("$16,200");
    expect(fmt.usd(1001)).toBe("$1,001");
  });

  it("respects explicit decimal override", () => {
    expect(fmt.usd(16200, 2)).toBe("$16,200.00");
    expect(fmt.usd(9.99, 0)).toBe("$10");
  });
});

describe("fmt.pct", () => {
  it("prepends + for positive values", () => {
    expect(fmt.pct(3.5)).toBe("+3.5%");
  });

  it("keeps − for negative values", () => {
    expect(fmt.pct(-2.1)).toBe("-2.1%");
  });

  it("formats zero without a + sign", () => {
    expect(fmt.pct(0)).toBe("0.0%");
  });
});

describe("fmt.sign", () => {
  it("prepends + for positive", () => {
    expect(fmt.sign(8)).toBe("+8");
  });

  it("passes negative through unchanged", () => {
    expect(fmt.sign(-3)).toBe("-3");
  });
});
