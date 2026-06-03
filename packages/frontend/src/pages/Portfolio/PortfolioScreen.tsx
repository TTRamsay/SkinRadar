import { useMemo } from "react";
import { useApp } from "../../context/AppContext";
import { Thumb } from "../../components/skin/Thumb";
import { WearPill } from "../../components/skin/WearPill";
import { Change } from "../../components/skin/Change";
import { Sparkline } from "../../components/charts/Sparkline";
import { WalletIcon, LayersIcon, ClockIcon, BellPlusIcon } from "../../components/icons/Icons";
import { DATA } from "../../lib/data";
import { genHistory } from "../../lib/rng";
import { fmt } from "../../lib/fmt";

export function PortfolioScreen() {
  const app = useApp();
  const H = DATA.holdings;
  const value = H.reduce((a, h) => a + h.value, 0);
  const cost = H.reduce((a, h) => a + h.cost, 0);
  const pl = value - cost;
  const plPct = (pl / cost) * 100;
  const dayChange = H.reduce((a, h) => a + h.value * (h.s.change24 / 100), 0);
  const valueHist = useMemo(() => genHistory(424242, value, 60, 0.025), [value]);

  return (
    <div className="content-inner">
      <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr 1fr", gap: 14, marginBottom: 18 }}>
        <div className="panel" style={{ padding: 18, gridColumn: "1 / 2", display: "flex", flexDirection: "column" }}>
          <div className="k" style={{ fontSize: 11.5, color: "var(--text-dim)", display: "flex", alignItems: "center", gap: 7 }}>
            <WalletIcon size={14} /> Portfolio value
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginTop: 8 }}>
            <div className="mono" style={{ fontSize: 34, fontWeight: 500, letterSpacing: "-0.02em" }}>{fmt.usd(value, 2)}</div>
            <span className={"tag " + (pl >= 0 ? "up" : "down")} style={{ fontSize: 12 }}>
              {pl >= 0 ? "▲" : "▼"} {fmt.usd(Math.abs(pl), 2)} ({fmt.pct(plPct)})
            </span>
          </div>
          <div style={{ flex: 1, marginTop: 10, minHeight: 90 }}>
            <Sparkline data={valueHist} w={420} h={96} color="var(--accent)" />
          </div>
          <div style={{ fontSize: 11.5, color: "var(--text-faint)", fontFamily: "var(--font-mono)" }}>
            all-time · valued at CSFloat lowest ask
          </div>
        </div>
        <div className="stat">
          <div className="k"><LayersIcon size={14} /> Holdings</div>
          <div className="v">{H.reduce((a, h) => a + h.qty, 0)}</div>
          <div className="d" style={{ color: "var(--text-faint)" }}>{H.length} unique skins</div>
        </div>
        <div className="stat">
          <div className="k"><ClockIcon size={14} /> Today</div>
          <div className="v" style={{ color: dayChange >= 0 ? "var(--up)" : "var(--down)" }}>
            {dayChange >= 0 ? "+" : "−"}{fmt.usd(Math.abs(dayChange), 2)}
          </div>
          <div className="d" style={{ color: dayChange >= 0 ? "var(--up)" : "var(--down)" }}>
            {fmt.pct((dayChange / value) * 100)} 24h
          </div>
        </div>
      </div>

      <div className="market-toolbar">
        <div className="section-h" style={{ margin: 0, flex: 1 }}><h2>Holdings</h2><span className="ln" /></div>
      </div>
      <div className="tbl-wrap">
        <table className="mkt">
          <thead>
            <tr>
              <th className="l">Skin</th><th>Qty</th><th>Avg buy</th><th>Current (CF)</th><th>Market value</th><th>Unrealized P/L</th><th>24h</th><th />
            </tr>
          </thead>
          <tbody>
            {H.map((h) => {
              const s = h.s;
              return (
                <tr key={h.skinId} onClick={() => app.openDetail(s)}>
                  <td className="l">
                    <div className="skin-cell">
                      <Thumb skin={s} />
                      <div>
                        <div className="skin-name"><span className="wpn">{s.weapon}</span> | {s.skin}</div>
                        <div className="skin-meta" style={{ marginTop: 2 }}><WearPill wear={s.wear} /> float {s.float.toFixed(3)}</div>
                      </div>
                    </div>
                  </td>
                  <td><div className="px">{h.qty}</div></td>
                  <td><div className="px">{fmt.usd(h.buy)}</div></td>
                  <td><div className="px">{fmt.usd(s.csfloat)}</div></td>
                  <td><div className="px">{fmt.usd(h.value, 2)}</div></td>
                  <td>
                    <div className="px" style={{ color: h.pl >= 0 ? "var(--up)" : "var(--down)" }}>
                      {h.pl >= 0 ? "+" : "−"}{fmt.usd(Math.abs(h.pl), 2)}
                    </div>
                    <div className="px-sub" style={{ color: h.pl >= 0 ? "var(--up)" : "var(--down)" }}>{fmt.pct(h.plPct)}</div>
                  </td>
                  <td><Change v={s.change24} /></td>
                  <td>
                    <div className="row-actions" onClick={(e) => e.stopPropagation()}>
                      <button className="mini" onClick={() => app.openAlert(s)}><BellPlusIcon size={15} /></button>
                    </div>
                  </td>
                </tr>
              );
            })}
            <tr style={{ background: "var(--panel-2)" }}>
              <td className="l" style={{ fontWeight: 600, fontSize: 12.5 }}>Total · {H.length} skins</td>
              <td><div className="px">{H.reduce((a, h) => a + h.qty, 0)}</div></td>
              <td><div className="px" style={{ color: "var(--text-faint)" }}>{fmt.usd(cost, 0)}</div></td>
              <td />
              <td><div className="px" style={{ fontWeight: 600 }}>{fmt.usd(value, 2)}</div></td>
              <td><div className="px" style={{ color: pl >= 0 ? "var(--up)" : "var(--down)", fontWeight: 600 }}>{pl >= 0 ? "+" : "−"}{fmt.usd(Math.abs(pl), 2)}</div></td>
              <td colSpan={2} />
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
