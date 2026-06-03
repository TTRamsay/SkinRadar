export const fmt = {
  usd(n: number, dec?: number): string {
    const d = dec == null ? (Math.abs(n) >= 1000 ? 0 : 2) : dec;
    return "$" + n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
  },
  pct(n: number): string {
    return (n > 0 ? "+" : "") + n.toFixed(1) + "%";
  },
  sign(n: number): string {
    return (n > 0 ? "+" : "") + n;
  },
};
