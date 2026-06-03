import { useState, useMemo, useEffect } from "react";
import { useApp } from "../../context/AppContext";
import { Thumb } from "../../components/skin/Thumb";
import { Change } from "../../components/skin/Change";
import { VenueLogo } from "../../components/skin/VenueLogo";
import { LineChart } from "../../components/charts/LineChart";
import { FloatBar } from "../../components/charts/FloatBar";
import { XIcon, ArbiIcon, BellPlusIcon, EyeIcon, ExtIcon, ChevDownIcon } from "../../components/icons/Icons";
import { genHistory, genListings } from "../../lib/rng";
import { fmt } from "../../lib/fmt";
import type { SkinVariant } from "../../types";

function Venue({ v, price, sub, best, change }: { v: "steam" | "csfloat"; price: number; sub: string; best: boolean; change: number }) {
  return (
    <div className={"venue" + (best ? " best" : "")}>
      {best && <span className="tag up" style={{ position: "absolute", top: 12, right: 12 }}>Cheapest</span>}
      <div className="venue-head">
        <VenueLogo v={v} />
        <div>
          <div style={{ fontSize: 13, fontWeight: 600 }}>{v === "steam" ? "Steam Market" : "CSFloat"}</div>
          <div style={{ fontSize: 10.5, color: "var(--text-faint)", fontFamily: "var(--font-mono)" }}>
            {v === "steam" ? "steamcommunity.com" : "csfloat.com"}
          </div>
        </div>
      </div>
      <div className="big">{fmt.usd(price)}</div>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 8 }}>
        <Change v={change} />
        <span style={{ fontSize: 11, color: "var(--text-faint)" }}>{sub}</span>
      </div>
    </div>
  );
}

export function DetailDrawer() {
  const app = useApp();
  const ds = app.detailState;
  if (!ds) return null;
  const f = ds.family;

  const [wi, setWi] = useState(ds.wearIdx ?? 0);
  const [range, setRange] = useState<"7d" | "30d" | "90d">("30d");
  const [showAllListings, setShowAllListings] = useState(false);

  useEffect(() => { setWi(ds.wearIdx ?? 0); }, [ds.family.id, ds.wearIdx]);

  const s: SkinVariant = f.variants[wi];
  const pts = range === "7d" ? 28 : range === "30d" ? 60 : 120;
  const steamH = useMemo(() => genHistory(s.seed + 1, s.steam, pts, 0.035), [s.id, range]);
  const csH    = useMemo(() => genHistory(s.seed + 50, s.csfloat, pts, 0.04), [s.id, range]);
  const listings = useMemo(
    () => genListings(s.seed, s.listings, s.float, s.wear.range, s.csfloat),
    [s.id],
  );

  const tracked    = app.tracked.has(s.id);
  const cheaper    = s.csfloat < s.steam ? "csfloat" : "steam";
  const saving     = Math.abs(s.steam - s.csfloat);
  const savingPct  = Math.abs(s.spreadPct);
  const shown      = showAllListings ? listings : listings.slice(0, 7);

  return (
    <>
      <div className="scrim" onClick={app.closeDetail} />
      <div className="drawer">
        <div className="drawer-head">
          <Thumb skin={f} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 16, fontWeight: 600, letterSpacing: "-0.01em" }}>
              <span style={{ color: "var(--text-dim)" }}>{f.weapon}</span> | {f.skin}
              {f.stattrak && <span className="tag amber" style={{ marginLeft: 8 }}>StatTrak™</span>}
            </div>
            <div className="skin-meta" style={{ marginTop: 4 }}>
              <span style={{ color: f.rar.c }}>● {f.rar.label}</span>
              <span>{f.totalListings.toLocaleString()} total listings</span>
              <span>{f.variants.length} wears</span>
            </div>
          </div>
          <button className="iconbtn" onClick={app.closeDetail}><XIcon size={17} /></button>
        </div>

        <div className="drawer-body">
          <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--text-faint)", fontWeight: 600, marginBottom: 9, fontFamily: "var(--font-mono)" }}>
            Select wear
          </div>
          <div className="wear-tabs">
            {f.variants.map((v, i) => (
              <button key={v.id} className={"wear-tab" + (i === wi ? " on" : "")} onClick={() => setWi(i)}>
                <span className="wt-k" style={{ color: v.wear.c }}>{v.wear.k}</span>
                <span className="wt-label">{v.wear.label}</span>
                <span className="wt-px">{fmt.usd(v.csfloat)}</span>
                <span className="wt-fl">float {v.float.toFixed(3)}</span>
              </button>
            ))}
          </div>

          <div className={"cmp " + app.compareLayout} style={{ marginTop: 16 }}>
            <Venue v="steam"   price={s.steam}   sub={`net ${fmt.usd(s.steamNet)} after 15% fee`}         best={cheaper === "steam"}   change={s.change24} />
            <Venue v="csfloat" price={s.csfloat} sub={`${s.listings} listings · 0% buyer fee`}              best={cheaper === "csfloat"} change={s.change7 / 3} />
          </div>

          <div className="panel" style={{ marginTop: 12, padding: "13px 16px", display: "flex", alignItems: "center", gap: 12, background: savingPct >= 6 ? "var(--up-dim)" : "var(--panel)", borderColor: savingPct >= 6 ? "var(--up)" : "var(--line)" }}>
            <div style={{ width: 34, height: 34, borderRadius: 9, display: "grid", placeItems: "center", background: "rgba(255,255,255,0.06)", color: savingPct >= 6 ? "var(--up)" : "var(--accent-2)", flex: "none" }}>
              <ArbiIcon size={18} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 600 }}>
                {cheaper === "csfloat"
                  ? <>Buy {s.wear.label} on CSFloat, save {fmt.usd(saving)} ({savingPct}%) vs Steam</>
                  : <>Steam is cheaper for {s.wear.label} by {fmt.usd(saving)} ({savingPct}%)</>}
              </div>
              <div style={{ fontSize: 11.5, color: "var(--text-dim)", marginTop: 2 }}>
                {savingPct >= 6
                  ? "Strong arbitrage — flip to Steam Market net of fees for ~" + fmt.usd(Math.max(0, s.steamNet - s.csfloat)) + " profit."
                  : "Spread is thin after fees; watch for a wider gap."}
              </div>
            </div>
            <button className="btn sm" onClick={() => app.openAlert(s, "arb")}><BellPlusIcon size={14} /> Watch gap</button>
          </div>

          <div className="panel" style={{ marginTop: 14 }}>
            <div className="panel-head">
              <h3>Price history <span style={{ color: "var(--text-faint)", fontWeight: 400 }}>· {s.wear.label}</span></h3>
              <div className="seg" style={{ marginLeft: "auto", padding: 3 }}>
                {(["7d", "30d", "90d"] as const).map((r) => (
                  <button key={r} className={range === r ? "on" : ""} onClick={() => setRange(r)} style={{ height: 26, padding: "0 12px" }}>{r}</button>
                ))}
              </div>
            </div>
            <div style={{ padding: "14px 16px 16px" }}>
              <div style={{ display: "flex", gap: 18, marginBottom: 12, fontSize: 12 }}>
                <span style={{ display: "flex", alignItems: "center", gap: 7 }}><i style={{ width: 18, height: 3, borderRadius: 2, background: "var(--accent)" }} /> Steam Market</span>
                <span style={{ display: "flex", alignItems: "center", gap: 7 }}><i style={{ width: 18, height: 3, borderRadius: 2, background: "var(--up)" }} /> CSFloat</span>
              </div>
              <LineChart steam={steamH} csfloat={csH} />
            </div>
          </div>

          <div className="panel" style={{ marginTop: 14 }}>
            <div className="panel-head">
              <h3>Live listings <span style={{ color: "var(--text-faint)", fontWeight: 400 }}>· {s.wear.label}</span></h3>
              <span className="tag muted" style={{ marginLeft: 2 }}>{s.listings} on CSFloat</span>
              <span className="hint" style={{ marginLeft: "auto" }}>sorted by price · lowest first</span>
            </div>
            <div className="listings">
              <div className="listing-head">
                <span>Float</span><span>Pattern</span><span>Seller</span><span style={{ textAlign: "right" }}>Price</span><span />
              </div>
              {shown.map((l, i) => {
                const [rangeMin, rangeMax] = s.wear.range;
                const bandPos = (l.float - rangeMin) / ((rangeMax - rangeMin) || 1);
                return (
                  <div className="listing" key={i}>
                    <span className="lf mono">
                      {l.float.toFixed(4)}
                      <span className="lf-bar"><i style={{ width: (bandPos * 100) + "%" }} /></span>
                    </span>
                    <span className="mono" style={{ color: "var(--text-dim)", fontSize: 11.5 }}>#{l.seed}</span>
                    <span style={{ display: "flex", alignItems: "center", gap: 7, minWidth: 0 }}>
                      <span className="seller-dot" />
                      <span style={{ fontSize: 12, color: "var(--text-dim)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{l.seller}</span>
                      {l.venue === "steam" && <VenueLogo v="steam" />}
                    </span>
                    <span className="px" style={{ textAlign: "right" }}>{fmt.usd(l.price)}</span>
                    <button className="btn sm" style={{ height: 28, padding: "0 10px" }}>
                      {i === 0 ? "Buy" : <ExtIcon size={13} />}
                    </button>
                  </div>
                );
              })}
            </div>
            {listings.length > 7 && (
              <button className="btn ghost" style={{ width: "100%", borderRadius: 0, height: 40, borderTop: "1px solid var(--line)" }} onClick={() => setShowAllListings((v) => !v)}>
                {showAllListings ? "Show fewer" : `Show all ${listings.length} loaded listings`}{" "}
                <ChevDownIcon size={14} style={{ transform: showAllListings ? "rotate(180deg)" : "none" }} />
              </button>
            )}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 12, marginTop: 14 }}>
            <div className="panel" style={{ padding: 16 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: "var(--text-dim)", marginBottom: 14 }}>Float / wear band</div>
              <FloatBar value={s.float} />
              <div style={{ marginTop: 16, fontSize: 12.5, color: "var(--text-dim)" }}>
                Lowest-ask float here is <b className="mono" style={{ color: "var(--text)" }}>{listings[0]?.float.toFixed(4)}</b>, inside the {s.wear.label} band.
              </div>
            </div>
            <div className="panel" style={{ padding: 16 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: "var(--text-dim)", marginBottom: 12 }}>Market stats</div>
              <div className="kvs">
                <span className="k">24h change</span><span className="v" style={{ color: s.change24 >= 0 ? "var(--up)" : "var(--down)" }}>{fmt.pct(s.change24)}</span>
                <span className="k">7d change</span><span className="v" style={{ color: s.change7 >= 0 ? "var(--up)" : "var(--down)" }}>{fmt.pct(s.change7)}</span>
                <span className="k">24h volume</span><span className="v">{s.volume}</span>
                <span className="k">CF listings</span><span className="v">{s.listings}</span>
              </div>
            </div>
          </div>

          <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
            <button className="btn primary" style={{ flex: 1 }} onClick={() => app.openAlert(s)}>
              <BellPlusIcon size={16} /> Alert on {s.wear.k}
            </button>
            <button className="btn" style={{ flex: 1 }} onClick={() => app.toggleTrack(s.id)}>
              <EyeIcon size={16} fill={tracked} /> {tracked ? "Tracking " + s.wear.k : "Track " + s.wear.k}
            </button>
            <button className="btn" title="Open on CSFloat"><ExtIcon size={16} /></button>
          </div>
        </div>
      </div>
    </>
  );
}
