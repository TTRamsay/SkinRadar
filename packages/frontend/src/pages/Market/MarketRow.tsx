import { useMemo } from "react";
import { useApp } from "../../context/AppContext";
import { Thumb } from "../../components/skin/Thumb";
import { Sparkline } from "../../components/charts/Sparkline";
import { Change } from "../../components/skin/Change";
import { EyeIcon, BellPlusIcon } from "../../components/icons/Icons";
import { genHistory } from "../../lib/rng";
import { fmt } from "../../lib/fmt";
import type { SkinFamily } from "../../types";

interface MarketRowProps {
  f: SkinFamily;
}

interface SortThProps {
  label: string;
  k: string;
  sort: { k: string; dir: string };
  setSort: (s: { k: string; dir: "asc" | "desc" }) => void;
  align?: "l" | "r";
}

export function SortTh({ label, k, sort, setSort, align = "r" }: SortThProps) {
  const active = sort.k === k;
  return (
    <th
      className={(align === "l" ? "l " : "") + "sortable"}
      onClick={() => setSort({ k, dir: active && sort.dir === "desc" ? "asc" : "desc" })}
    >
      {label}{active && <span className="arr">{sort.dir === "desc" ? "↓" : "↑"}</span>}
    </th>
  );
}

export function MarketRow({ f }: MarketRowProps) {
  const app = useApp();
  const tracked = app.tracked.has(f.lead.id) || f.variants.some((v) => app.tracked.has(v.id));
  const hasAlert = app.alerts.some((a) => f.variants.some((v) => v.id === a.skinId));
  const hist = useMemo(() => genHistory(f.seed + 3, f.fromCsfloat, 28, 0.05), [f.seed, f.fromCsfloat]);
  const gapColor = f.bestSpread > 8 ? "var(--up)" : f.bestSpread > 0 ? "var(--accent-2)" : "var(--down)";

  return (
    <tr onClick={() => app.openDetail(f)}>
      <td className="l">
        <div className="skin-cell">
          <Thumb skin={f} />
          <div>
            <div className="skin-name">
              <span className="wpn">{f.weapon}</span> | {f.skin}
              {f.stattrak && <span className="tag amber" style={{ marginLeft: 7, fontSize: 9.5, padding: "1px 5px" }}>ST</span>}
            </div>
            <div className="skin-meta">
              <span style={{ color: f.rar.c }}>● {f.rar.label}</span>
              <span>{f.totalListings.toLocaleString()} listings</span>
            </div>
          </div>
        </div>
      </td>
      <td className="l">
        <div style={{ display: "flex", gap: 3 }}>
          {f.variants.map((v) => (
            <span
              key={v.id}
              className="wear-pill"
              title={v.wear.label + " · " + fmt.usd(v.csfloat)}
              style={{ color: v.wear.c, background: v.wear.c + "1c", cursor: "pointer" }}
              onClick={(e) => { e.stopPropagation(); app.openDetail(f, v.id); }}
            >
              {v.wear.k}
            </span>
          ))}
        </div>
      </td>
      <td>
        <div className="px">
          <span className="cur" style={{ fontSize: 10 }}>from </span>
          <span className="cur">$</span>
          {f.fromSteam.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </div>
      </td>
      <td>
        <div className="px">
          <span className="cur" style={{ fontSize: 10 }}>from </span>
          <span className="cur">$</span>
          {f.fromCsfloat.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </div>
        <div className="px-sub">{f.lead.wear.k} lowest ask</div>
      </td>
      <td>
        <div className="gap-cell">
          <span className="gap-val" style={{ color: gapColor }}>{fmt.sign(f.bestSpread)}%</span>
          <span className="gap-bar">
            <i style={{ width: Math.min(Math.abs(f.bestSpread) * 4, 100) + "%", background: gapColor }} />
          </span>
          <span style={{ fontSize: 9.5, color: "var(--text-faint)", fontFamily: "var(--font-mono)" }}>
            {f.bestSpread > 5 ? "buy CF→sell S" : "thin"}
          </span>
        </div>
      </td>
      <td><Change v={f.change24} /></td>
      <td>{app.showSparks && <Sparkline data={hist} w={84} h={26} />}</td>
      <td>
        <div className="row-actions" onClick={(e) => e.stopPropagation()}>
          <button
            className={"mini" + (tracked ? " tracked" : "")}
            title={tracked ? "Tracking" : "Track lowest"}
            onClick={() => app.toggleTrack(f.lead.id)}
          >
            <EyeIcon size={15} fill={tracked} />
          </button>
          <button
            className={"mini" + (hasAlert ? " on" : "")}
            title="Create alert"
            onClick={() => app.openAlert(f.lead)}
          >
            <BellPlusIcon size={15} />
          </button>
        </div>
      </td>
    </tr>
  );
}
