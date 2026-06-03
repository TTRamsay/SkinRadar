import { useState, useMemo } from "react";
import { useApp } from "../../context/AppContext";
import { MarketRow, SortTh } from "./MarketRow";
import { SortMenu } from "./SortMenu";
import type { SortState } from "./SortMenu";
import { Sparkline } from "../../components/charts/Sparkline";
import { ArbiIcon, LayersIcon, TrendIcon, EyeIcon, SearchIcon, RefreshIcon } from "../../components/icons/Icons";
import { DATA } from "../../lib/data";
import { genHistory } from "../../lib/rng";
import { fmt } from "../../lib/fmt";

const WEAPON_FILTERS = ["All", "AK-47", "AWP", "M4A4", "M4A1-S", "Glock-18", "Desert Eagle", "Knives", "USP-S"];

export function MarketScreen() {
  const app = useApp();
  const [weapon, setWeapon] = useState("All");
  const [arbOnly, setArbOnly] = useState(false);
  const [sort, setSort] = useState<SortState>({ k: "bestSpread", dir: "desc" });

  const rows = useMemo(() => {
    let r = DATA.families.slice();
    const q = app.query.trim().toLowerCase();
    if (q) r = r.filter((f) => (f.weapon + " " + f.skin).toLowerCase().includes(q));
    if (weapon !== "All") {
      if (weapon === "Knives") r = r.filter((f) => f.rarity === "knife");
      else r = r.filter((f) => f.weapon === weapon);
    }
    if (arbOnly) r = r.filter((f) => f.bestSpread >= 6);
    r.sort((a, b) => {
      let av: string | number = a[sort.k as keyof typeof a] as string | number;
      let bv: string | number = b[sort.k as keyof typeof b] as string | number;
      if (sort.k === "name") { av = a.weapon + a.skin; bv = b.weapon + b.skin; }
      if (av < bv) return sort.dir === "desc" ? 1 : -1;
      if (av > bv) return sort.dir === "desc" ? -1 : 1;
      return 0;
    });
    return r;
  }, [weapon, arbOnly, sort, app.query]);

  const bestArb = DATA.skins.reduce((m, s) => (s.spreadPct > m.spreadPct ? s : m), DATA.skins[0]);
  const avgSpread = (DATA.families.reduce((a, f) => a + Math.max(0, f.bestSpread), 0) / DATA.families.length).toFixed(1);
  void avgSpread;
  const topMover = DATA.families.reduce((m, f) => (Math.abs(f.change24) > Math.abs(m.change24) ? f : m), DATA.families[0]);
  const totalListings = DATA.families.reduce((a, f) => a + f.totalListings, 0);

  return (
    <div className="content-inner">
      <div className="stat-row">
        <div className="stat">
          <div className="k"><ArbiIcon size={14} /> Best arbitrage right now</div>
          <div className="v up">{fmt.sign(bestArb.spreadPct)}%</div>
          <div className="d" style={{ color: "var(--text-dim)" }}>
            {bestArb.weapon} | {bestArb.skin}{" "}
            <span style={{ color: bestArb.wear.c }}>{bestArb.wear.k}</span>
          </div>
          <div className="spark">
            <Sparkline data={genHistory(bestArb.seed, bestArb.csfloat, 22, 0.06)} w={80} h={28} color="var(--up)" />
          </div>
        </div>
        <div className="stat">
          <div className="k"><LayersIcon size={14} /> Live listings</div>
          <div className="v">{(totalListings / 1000).toFixed(1)}k</div>
          <div className="d" style={{ color: "var(--text-faint)" }}>
            across {DATA.families.length} skins · {DATA.skins.length} wear markets
          </div>
        </div>
        <div className="stat">
          <div className="k"><TrendIcon size={14} /> Top 24h mover</div>
          <div className="v" style={{ color: topMover.change24 >= 0 ? "var(--up)" : "var(--down)" }}>
            {fmt.pct(topMover.change24)}
          </div>
          <div className="d" style={{ color: "var(--text-dim)" }}>{topMover.weapon} | {topMover.skin}</div>
          <div className="spark">
            <Sparkline data={genHistory(topMover.seed + 9, topMover.fromCsfloat, 22, 0.07)} w={80} h={28} />
          </div>
        </div>
        <div className="stat">
          <div className="k"><EyeIcon size={14} /> Your watchlist</div>
          <div className="v">{app.tracked.size}</div>
          <div className="d">
            <span className="tag blue">{app.alerts.filter((a) => a.active).length} active alerts</span>
          </div>
        </div>
      </div>

      <div className="market-toolbar">
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {WEAPON_FILTERS.map((w) => (
            <button key={w} className={"chip" + (weapon === w ? " active" : "")} onClick={() => setWeapon(w)}>
              {w}
            </button>
          ))}
        </div>
        <div className="spacer" />
        <SortMenu sort={sort} setSort={setSort} />
        <button className={"chip" + (arbOnly ? " active" : "")} onClick={() => setArbOnly((v) => !v)}>
          <ArbiIcon size={14} /> Arbitrage only
        </button>
      </div>

      <div className="tbl-wrap">
        <table className="mkt">
          <thead>
            <tr>
              <SortTh label="Skin"        k="name"          sort={sort} setSort={setSort} align="l" />
              <th className="l">Wears</th>
              <SortTh label="Steam"       k="fromSteam"     sort={sort} setSort={setSort} />
              <SortTh label="CSFloat"     k="fromCsfloat"   sort={sort} setSort={setSort} />
              <SortTh label="Best spread" k="bestSpread"    sort={sort} setSort={setSort} />
              <SortTh label="24h"         k="change24"      sort={sort} setSort={setSort} />
              <th>Trend</th>
              <th style={{ width: 80 }} />
            </tr>
          </thead>
          <tbody>
            {rows.map((f) => <MarketRow key={f.id} f={f} />)}
          </tbody>
        </table>
        {rows.length === 0 && (
          <div className="empty">
            <div className="ic"><SearchIcon size={22} /></div>
            No skins match your filters.
          </div>
        )}
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 12, fontSize: 11.5, color: "var(--text-faint)", fontFamily: "var(--font-mono)" }}>
        <span>{rows.length} of {DATA.families.length} skins · prices aggregated from Steam Community Market & CSFloat lowest asks</span>
        <span style={{ display: "flex", alignItems: "center", gap: 6 }}><RefreshIcon size={12} /> updated 14s ago</span>
      </div>
    </div>
  );
}
