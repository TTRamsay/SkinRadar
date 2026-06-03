import { useMemo } from "react";
import { useApp } from "../../context/AppContext";
import { Thumb } from "../../components/skin/Thumb";
import { WearPill } from "../../components/skin/WearPill";
import { Change } from "../../components/skin/Change";
import { Sparkline } from "../../components/charts/Sparkline";
import { EyeIcon, BellPlusIcon, ChevRightIcon, MarketIcon } from "../../components/icons/Icons";
import { DATA } from "../../lib/data";
import { genHistory } from "../../lib/rng";
import { fmt } from "../../lib/fmt";
import type { SkinVariant } from "../../types";

function WatchCard({ s }: { s: SkinVariant }) {
  const app = useApp();
  const hist = useMemo(() => genHistory(s.seed + 5, s.csfloat, 30, 0.05), [s.seed, s.csfloat]);
  const hasAlert = app.alerts.some((a) => a.skinId === s.id);
  return (
    <div className="wcard" onClick={() => app.openDetail(s)}>
      <span style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 3, background: s.rar.c }} />
      <div className="wcard-top">
        <Thumb skin={s} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="nm" style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            <span style={{ color: "var(--text-dim)" }}>{s.weapon}</span> | {s.skin}
          </div>
          <div className="mt"><WearPill wear={s.wear} /> float {s.float.toFixed(3)}</div>
        </div>
        <button className="row-actions mini tracked" onClick={(e) => { e.stopPropagation(); app.toggleTrack(s.id); }} title="Remove">
          <EyeIcon size={15} fill />
        </button>
      </div>
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginTop: 14 }}>
        <div>
          <div style={{ fontSize: 10.5, color: "var(--text-faint)", fontFamily: "var(--font-mono)" }}>CSFloat</div>
          <div className="px" style={{ fontSize: 19 }}>{fmt.usd(s.csfloat)}</div>
        </div>
        <Sparkline data={hist} w={104} h={34} />
        <div style={{ textAlign: "right" }}>
          <Change v={s.change24} />
          <div style={{ fontSize: 10.5, color: "var(--text-faint)", fontFamily: "var(--font-mono)", marginTop: 4 }}>
            vs Steam {fmt.sign(s.spreadPct)}%
          </div>
        </div>
      </div>
      <div style={{ display: "flex", gap: 8, marginTop: 13, paddingTop: 13, borderTop: "1px solid var(--line-2)" }}>
        <button className="btn sm" style={{ flex: 1 }} onClick={(e) => { e.stopPropagation(); app.openAlert(s); }}>
          <BellPlusIcon size={14} /> {hasAlert ? "Alert set" : "Add alert"}
        </button>
        <button className="btn sm ghost" onClick={(e) => { e.stopPropagation(); app.openDetail(s); }}>
          Compare <ChevRightIcon size={14} />
        </button>
      </div>
    </div>
  );
}

function WatchRow({ s }: { s: SkinVariant }) {
  const app = useApp();
  const hist = useMemo(() => genHistory(s.seed + 5, s.csfloat, 30, 0.05), [s.seed, s.csfloat]);
  return (
    <tr onClick={() => app.openDetail(s)}>
      <td className="l">
        <div className="skin-cell">
          <Thumb skin={s} />
          <div>
            <div className="skin-name"><span className="wpn">{s.weapon}</span> | {s.skin}</div>
            <div className="skin-meta" style={{ marginTop: 2 }}><WearPill wear={s.wear} /> float {s.float.toFixed(3)}</div>
          </div>
        </div>
      </td>
      <td><div className="px">{fmt.usd(s.steam)}</div></td>
      <td><div className="px">{fmt.usd(s.csfloat)}</div></td>
      <td><span className="gap-val" style={{ color: s.spreadPct > 6 ? "var(--up)" : "var(--accent-2)" }}>{fmt.sign(s.spreadPct)}%</span></td>
      <td><Change v={s.change24} /></td>
      <td><Sparkline data={hist} w={84} h={26} /></td>
      <td>
        <div className="row-actions" onClick={(e) => e.stopPropagation()}>
          <button className="mini on" onClick={() => app.openAlert(s)}><BellPlusIcon size={15} /></button>
          <button className="mini tracked" onClick={() => app.toggleTrack(s.id)}><EyeIcon size={15} fill /></button>
        </div>
      </td>
    </tr>
  );
}

export function WatchlistScreen() {
  const app = useApp();
  const items = DATA.skins.filter((s) => app.tracked.has(s.id));

  if (!items.length) {
    return (
      <div className="content-inner">
        <div className="panel">
          <div className="empty">
            <div className="ic"><EyeIcon size={22} /></div>
            Your watchlist is empty.<br />
            <span style={{ fontSize: 12 }}>Track skins from the Market to compare prices and attach alerts.</span>
            <div style={{ marginTop: 18 }}>
              <button className="btn primary" onClick={() => app.setView("market")}>
                <MarketIcon size={15} /> Browse market
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="content-inner">
      <div className="market-toolbar">
        <div className="section-h" style={{ margin: 0, flex: 1 }}>
          <h2>Watchlist</h2>
          <span className="tag muted">{items.length} skins</span>
          <span className="ln" />
        </div>
        <div className="seg" style={{ padding: 3 }}>
          <button className={app.watchStyle === "card" ? "on" : ""} onClick={() => app.setWatchStyle("card")} style={{ padding: "0 12px", height: 28 }}>Cards</button>
          <button className={app.watchStyle === "compact" ? "on" : ""} onClick={() => app.setWatchStyle("compact")} style={{ padding: "0 12px", height: 28 }}>Compact</button>
        </div>
      </div>
      {app.watchStyle === "card" ? (
        <div className="grid-cards">{items.map((s) => <WatchCard key={s.id} s={s} />)}</div>
      ) : (
        <div className="tbl-wrap">
          <table className="mkt">
            <thead>
              <tr>
                <th className="l">Skin</th><th>Steam</th><th>CSFloat</th><th>Spread</th><th>24h</th><th>Trend</th><th style={{ width: 80 }} />
              </tr>
            </thead>
            <tbody>{items.map((s) => <WatchRow key={s.id} s={s} />)}</tbody>
          </table>
        </div>
      )}
    </div>
  );
}
