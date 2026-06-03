/* ============================================================
   SkinTracker — Market (browse / search) — generic skins
   Each row = a skin family. Click to drill into wears/listings.
   ============================================================ */
function useApp() { return React.useContext(window.AppContext); }

const WEAPON_FILTERS = ["All", "AK-47", "AWP", "M4A4", "M4A1-S", "Glock-18", "Desert Eagle", "Knives", "USP-S"];

const SORT_OPTIONS = [
  { id: "spread", label: "Best arbitrage spread", k: "bestSpread", dir: "desc", icon: "arbi" },
  { id: "plow", label: "Price: low to high", k: "fromCsfloat", dir: "asc", icon: "dollar" },
  { id: "phigh", label: "Price: high to low", k: "fromCsfloat", dir: "desc", icon: "dollar" },
  { id: "gain", label: "Top 24h gainers", k: "change24", dir: "desc", icon: "trend" },
  { id: "lose", label: "Top 24h losers", k: "change24", dir: "asc", icon: "trendDown" },
  { id: "liq", label: "Most listings", k: "totalListings", dir: "desc", icon: "layers" },
  { id: "az", label: "Name A–Z", k: "name", dir: "asc", icon: "tag" },
];

function SortMenu({ sort, setSort }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);
  const cur = SORT_OPTIONS.find((o) => o.k === sort.k && o.dir === sort.dir) || SORT_OPTIONS[0];
  const CurIc = I[cur.icon];
  return (
    <div className="dropdown" ref={ref}>
      <button className={"chip" + (open ? " active" : "")} onClick={() => setOpen((v) => !v)}>
        <I.sliders size={14} />
        <span style={{ color: "var(--text-faint)", fontWeight: 500 }}>Sort:</span>
        <span style={{ color: "var(--text)" }}>{cur.label}</span>
        <I.chevD size={13} style={{ marginLeft: 2, transform: open ? "rotate(180deg)" : "none", transition: "transform .15s" }} />
      </button>
      {open && (
        <div className="dd-menu">
          {SORT_OPTIONS.map((o) => {
            const Ic = I[o.icon]; const on = o.k === sort.k && o.dir === sort.dir;
            return (
              <button key={o.id} className={"dd-item" + (on ? " on" : "")} onClick={() => { setSort({ k: o.k, dir: o.dir }); setOpen(false); }}>
                <Ic size={15} /> <span style={{ flex: 1, textAlign: "left" }}>{o.label}</span>
                {on && <I.check size={15} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function MarketRow({ f }) {
  const app = useApp();
  const tracked = app.tracked.has(f.lead.id) || f.variants.some((v) => app.tracked.has(v.id));
  const hasAlert = app.alerts.some((a) => f.variants.some((v) => v.id === a.skinId));
  const hist = useMemo(() => genHistory(f.seed + 3, f.fromCsfloat, 28, 0.05), [f.id]);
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
            <span key={v.id} className="wear-pill" title={v.wear.label + " · " + fmt.usd(v.csfloat)}
              style={{ color: v.wear.c, background: v.wear.c + "1c", cursor: "pointer" }}
              onClick={(e) => { e.stopPropagation(); app.openDetail(f, v.id); }}>{v.wear.k}</span>
          ))}
        </div>
      </td>
      <td>
        <div className="px"><span className="cur" style={{ fontSize: 10 }}>from </span><span className="cur">$</span>{f.fromSteam.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
      </td>
      <td>
        <div className="px"><span className="cur" style={{ fontSize: 10 }}>from </span><span className="cur">$</span>{f.fromCsfloat.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
        <div className="px-sub">{f.lead.wear.k} lowest ask</div>
      </td>
      <td>
        <div className="gap-cell">
          <span className="gap-val" style={{ color: gapColor }}>{fmt.sign(f.bestSpread)}%</span>
          <span className="gap-bar"><i style={{ width: Math.min(Math.abs(f.bestSpread) * 4, 100) + "%", background: gapColor }} /></span>
          <span style={{ fontSize: 9.5, color: "var(--text-faint)", fontFamily: "var(--font-mono)" }}>{f.bestSpread > 5 ? "buy CF→sell S" : "thin"}</span>
        </div>
      </td>
      <td><Change v={f.change24} /></td>
      <td>{app.showSparks && <Sparkline data={hist} w={84} h={26} />}</td>
      <td>
        <div className="row-actions" onClick={(e) => e.stopPropagation()}>
          <button className={"mini" + (tracked ? " tracked" : "")} title={tracked ? "Tracking" : "Track lowest"} onClick={() => app.toggleTrack(f.lead.id)}>
            <I.eye size={15} fill={tracked} />
          </button>
          <button className={"mini" + (hasAlert ? " on" : "")} title="Create alert" onClick={() => app.openAlert(f.lead)}>
            <I.bellPlus size={15} />
          </button>
        </div>
      </td>
    </tr>
  );
}

function SortTh({ label, k, sort, setSort, align = "r" }) {
  const active = sort.k === k;
  return (
    <th className={(align === "l" ? "l " : "") + "sortable"} onClick={() => setSort({ k, dir: active && sort.dir === "desc" ? "asc" : "desc" })}>
      {label}{active && <span className="arr">{sort.dir === "desc" ? "↓" : "↑"}</span>}
    </th>
  );
}

function MarketScreen() {
  const app = useApp();
  const [weapon, setWeapon] = useState("All");
  const [arbOnly, setArbOnly] = useState(false);
  const [sort, setSort] = useState({ k: "bestSpread", dir: "desc" });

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
      let av = a[sort.k], bv = b[sort.k];
      if (sort.k === "name") { av = a.weapon + a.skin; bv = b.weapon + b.skin; }
      if (av < bv) return sort.dir === "desc" ? 1 : -1;
      if (av > bv) return sort.dir === "desc" ? -1 : 1;
      return 0;
    });
    return r;
  }, [weapon, arbOnly, sort, app.query]);

  const bestArb = DATA.skins.reduce((m, s) => (s.spreadPct > m.spreadPct ? s : m), DATA.skins[0]);
  const avgSpread = (DATA.families.reduce((a, f) => a + Math.max(0, f.bestSpread), 0) / DATA.families.length).toFixed(1);
  const topMover = DATA.families.reduce((m, f) => (Math.abs(f.change24) > Math.abs(m.change24) ? f : m), DATA.families[0]);
  const totalListings = DATA.families.reduce((a, f) => a + f.totalListings, 0);

  return (
    <div className="content-inner">
      <div className="stat-row">
        <div className="stat">
          <div className="k"><I.arbi size={14} /> Best arbitrage right now</div>
          <div className="v up">{fmt.sign(bestArb.spreadPct)}%</div>
          <div className="d" style={{ color: "var(--text-dim)" }}>{bestArb.weapon} | {bestArb.skin} <span style={{ color: bestArb.wear.c }}>{bestArb.wear.k}</span></div>
          <div className="spark"><Sparkline data={genHistory(bestArb.seed, bestArb.csfloat, 22, 0.06)} w={80} h={28} color="var(--up)" /></div>
        </div>
        <div className="stat">
          <div className="k"><I.layers size={14} /> Live listings</div>
          <div className="v">{(totalListings / 1000).toFixed(1)}k</div>
          <div className="d" style={{ color: "var(--text-faint)" }}>across {DATA.families.length} skins · {DATA.skins.length} wear markets</div>
        </div>
        <div className="stat">
          <div className="k"><I.trend size={14} /> Top 24h mover</div>
          <div className="v" style={{ color: topMover.change24 >= 0 ? "var(--up)" : "var(--down)" }}>{fmt.pct(topMover.change24)}</div>
          <div className="d" style={{ color: "var(--text-dim)" }}>{topMover.weapon} | {topMover.skin}</div>
          <div className="spark"><Sparkline data={genHistory(topMover.seed + 9, topMover.fromCsfloat, 22, 0.07)} w={80} h={28} /></div>
        </div>
        <div className="stat">
          <div className="k"><I.eye size={14} /> Your watchlist</div>
          <div className="v">{app.tracked.size}</div>
          <div className="d"><span className="tag blue">{app.alerts.filter((a) => a.active).length} active alerts</span></div>
        </div>
      </div>

      <div className="market-toolbar">
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {WEAPON_FILTERS.map((w) => (
            <button key={w} className={"chip" + (weapon === w ? " active" : "")} onClick={() => setWeapon(w)}>{w}</button>
          ))}
        </div>
        <div className="spacer" />
        <SortMenu sort={sort} setSort={setSort} />
        <button className={"chip" + (arbOnly ? " active" : "")} onClick={() => setArbOnly((v) => !v)}>
          <I.arbi size={14} /> Arbitrage only
        </button>
      </div>

      <div className="tbl-wrap">
        <table className="mkt">
          <thead>
            <tr>
              <SortTh label="Skin" k="name" sort={sort} setSort={setSort} align="l" />
              <th className="l">Wears</th>
              <SortTh label="Steam" k="fromSteam" sort={sort} setSort={setSort} />
              <SortTh label="CSFloat" k="fromCsfloat" sort={sort} setSort={setSort} />
              <SortTh label="Best spread" k="bestSpread" sort={sort} setSort={setSort} />
              <SortTh label="24h" k="change24" sort={sort} setSort={setSort} />
              <th>Trend</th>
              <th style={{ width: 80 }}></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((f) => <MarketRow key={f.id} f={f} />)}
          </tbody>
        </table>
        {rows.length === 0 && (
          <div className="empty"><div className="ic"><I.search size={22} /></div>No skins match your filters.</div>
        )}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 12, fontSize: 11.5, color: "var(--text-faint)", fontFamily: "var(--font-mono)" }}>
        <span>{rows.length} of {DATA.families.length} skins · prices aggregated from Steam Community Market & CSFloat lowest asks</span>
        <span style={{ display: "flex", alignItems: "center", gap: 6 }}><I.refresh size={12} /> updated 14s ago</span>
      </div>
    </div>
  );
}
window.MarketScreen = MarketScreen;
window.useApp = useApp;
