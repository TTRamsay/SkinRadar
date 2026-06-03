/* ============================================================
   SkinTracker — Watchlist, Portfolio, Notifications
   ============================================================ */

/* ---------------- Watchlist ---------------- */
function WatchCard({ s }) {
  const app = useApp();
  const hist = useMemo(() => genHistory(s.seed + 5, s.csfloat, 30, 0.05), [s.id]);
  const hasAlert = app.alerts.some((a) => a.skinId === s.id);
  return (
    <div className="wcard" onClick={() => app.openDetail(s)}>
      <span style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 3, background: s.rar.c }} />
      <div className="wcard-top">
        <Thumb skin={s} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="nm" style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}><span style={{ color: "var(--text-dim)" }}>{s.weapon}</span> | {s.skin}</div>
          <div className="mt"><WearPill wear={s.wear} /> float {s.float.toFixed(3)}</div>
        </div>
        <button className="row-actions mini tracked" onClick={(e) => { e.stopPropagation(); app.toggleTrack(s.id); }} title="Remove"><I.eye size={15} fill /></button>
      </div>
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginTop: 14 }}>
        <div>
          <div style={{ fontSize: 10.5, color: "var(--text-faint)", fontFamily: "var(--font-mono)" }}>CSFloat</div>
          <div className="px" style={{ fontSize: 19 }}>{fmt.usd(s.csfloat)}</div>
        </div>
        <Sparkline data={hist} w={104} h={34} />
        <div style={{ textAlign: "right" }}>
          <Change v={s.change24} />
          <div style={{ fontSize: 10.5, color: "var(--text-faint)", fontFamily: "var(--font-mono)", marginTop: 4 }}>vs Steam {fmt.sign(s.spreadPct)}%</div>
        </div>
      </div>
      <div style={{ display: "flex", gap: 8, marginTop: 13, paddingTop: 13, borderTop: "1px solid var(--line-2)" }}>
        <button className={"btn sm" + (hasAlert ? "" : "")} style={{ flex: 1 }} onClick={(e) => { e.stopPropagation(); app.openAlert(s); }}><I.bellPlus size={14} /> {hasAlert ? "Alert set" : "Add alert"}</button>
        <button className="btn sm ghost" onClick={(e) => { e.stopPropagation(); app.openDetail(s); }}>Compare <I.chevR size={14} /></button>
      </div>
    </div>
  );
}

function WatchRow({ s }) {
  const app = useApp();
  const hist = useMemo(() => genHistory(s.seed + 5, s.csfloat, 30, 0.05), [s.id]);
  return (
    <tr onClick={() => app.openDetail(s)}>
      <td className="l"><div className="skin-cell"><Thumb skin={s} /><div><div className="skin-name"><span className="wpn">{s.weapon}</span> | {s.skin}</div><div className="skin-meta" style={{ marginTop: 2 }}><WearPill wear={s.wear} /> float {s.float.toFixed(3)}</div></div></div></td>
      <td><div className="px">{fmt.usd(s.steam)}</div></td>
      <td><div className="px">{fmt.usd(s.csfloat)}</div></td>
      <td><span className="gap-val" style={{ color: s.spreadPct > 6 ? "var(--up)" : "var(--accent-2)" }}>{fmt.sign(s.spreadPct)}%</span></td>
      <td><Change v={s.change24} /></td>
      <td><Sparkline data={hist} w={84} h={26} /></td>
      <td><div className="row-actions" onClick={(e) => e.stopPropagation()}>
        <button className="mini on" onClick={() => app.openAlert(s)}><I.bellPlus size={15} /></button>
        <button className="mini tracked" onClick={() => app.toggleTrack(s.id)}><I.eye size={15} fill /></button>
      </div></td>
    </tr>
  );
}

function WatchlistScreen() {
  const app = useApp();
  const items = DATA.skins.filter((s) => app.tracked.has(s.id));
  if (!items.length) return (
    <div className="content-inner"><div className="panel"><div className="empty">
      <div className="ic"><I.eye size={22} /></div>
      Your watchlist is empty.<br /><span style={{ fontSize: 12 }}>Track skins from the Market to compare prices and attach alerts.</span>
      <div style={{ marginTop: 18 }}><button className="btn primary" onClick={() => app.setView("market")}><I.market size={15} /> Browse market</button></div>
    </div></div></div>
  );
  return (
    <div className="content-inner">
      <div className="market-toolbar">
        <div className="section-h" style={{ margin: 0, flex: 1 }}><h2>Watchlist</h2><span className="tag muted">{items.length} skins</span><span className="ln" /></div>
        <div className="seg" style={{ padding: 3 }}>
          <button className={app.watchStyle === "card" ? "on" : ""} onClick={() => app.setWatchStyle("card")} style={{ padding: "0 12px", height: 28 }}>Cards</button>
          <button className={app.watchStyle === "compact" ? "on" : ""} onClick={() => app.setWatchStyle("compact")} style={{ padding: "0 12px", height: 28 }}>Compact</button>
        </div>
      </div>
      {app.watchStyle === "card" ? (
        <div className="grid-cards">{items.map((s) => <WatchCard key={s.id} s={s} />)}</div>
      ) : (
        <div className="tbl-wrap"><table className="mkt"><thead><tr>
          <th className="l">Skin</th><th>Steam</th><th>CSFloat</th><th>Spread</th><th>24h</th><th>Trend</th><th style={{ width: 80 }}></th>
        </tr></thead><tbody>{items.map((s) => <WatchRow key={s.id} s={s} />)}</tbody></table></div>
      )}
    </div>
  );
}
window.WatchlistScreen = WatchlistScreen;

/* ---------------- Portfolio ---------------- */
function PortfolioScreen() {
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
          <div className="k" style={{ fontSize: 11.5, color: "var(--text-dim)", display: "flex", alignItems: "center", gap: 7 }}><I.wallet size={14} /> Portfolio value</div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginTop: 8 }}>
            <div className="mono" style={{ fontSize: 34, fontWeight: 500, letterSpacing: "-0.02em" }}>{fmt.usd(value, 2)}</div>
            <span className={"tag " + (pl >= 0 ? "up" : "down")} style={{ fontSize: 12 }}>{pl >= 0 ? "▲" : "▼"} {fmt.usd(Math.abs(pl), 2)} ({fmt.pct(plPct)})</span>
          </div>
          <div style={{ flex: 1, marginTop: 10, minHeight: 90 }}><Sparkline data={valueHist} w={420} h={96} color="var(--accent)" /></div>
          <div style={{ fontSize: 11.5, color: "var(--text-faint)", fontFamily: "var(--font-mono)" }}>all-time · valued at CSFloat lowest ask</div>
        </div>
        <div className="stat"><div className="k"><I.layers size={14} /> Holdings</div><div className="v">{H.reduce((a, h) => a + h.qty, 0)}</div><div className="d" style={{ color: "var(--text-faint)" }}>{H.length} unique skins</div></div>
        <div className="stat"><div className="k"><I.clock size={14} /> Today</div><div className="v" style={{ color: dayChange >= 0 ? "var(--up)" : "var(--down)" }}>{dayChange >= 0 ? "+" : "−"}{fmt.usd(Math.abs(dayChange), 2)}</div><div className="d" style={{ color: dayChange >= 0 ? "var(--up)" : "var(--down)" }}>{fmt.pct((dayChange / value) * 100)} 24h</div></div>
      </div>

      <div className="market-toolbar"><div className="section-h" style={{ margin: 0, flex: 1 }}><h2>Holdings</h2><span className="ln" /></div></div>
      <div className="tbl-wrap"><table className="mkt"><thead><tr>
        <th className="l">Skin</th><th>Qty</th><th>Avg buy</th><th>Current (CF)</th><th>Market value</th><th>Unrealized P/L</th><th>24h</th><th></th>
      </tr></thead><tbody>
        {H.map((h) => {
          const s = h.s;
          return (
            <tr key={h.skinId} onClick={() => app.openDetail(s)}>
              <td className="l"><div className="skin-cell"><Thumb skin={s} /><div><div className="skin-name"><span className="wpn">{s.weapon}</span> | {s.skin}</div><div className="skin-meta" style={{ marginTop: 2 }}><WearPill wear={s.wear} /> float {s.float.toFixed(3)}</div></div></div></td>
              <td><div className="px">{h.qty}</div></td>
              <td><div className="px">{fmt.usd(h.buy)}</div></td>
              <td><div className="px">{fmt.usd(s.csfloat)}</div></td>
              <td><div className="px">{fmt.usd(h.value, 2)}</div></td>
              <td><div className="px" style={{ color: h.pl >= 0 ? "var(--up)" : "var(--down)" }}>{h.pl >= 0 ? "+" : "−"}{fmt.usd(Math.abs(h.pl), 2)}</div><div className="px-sub" style={{ color: h.pl >= 0 ? "var(--up)" : "var(--down)" }}>{fmt.pct(h.plPct)}</div></td>
              <td><Change v={s.change24} /></td>
              <td><div className="row-actions" onClick={(e) => e.stopPropagation()}><button className="mini" onClick={() => app.openAlert(s)}><I.bellPlus size={15} /></button></div></td>
            </tr>
          );
        })}
        <tr style={{ background: "var(--panel-2)" }}>
          <td className="l" style={{ fontWeight: 600, fontSize: 12.5 }}>Total · {H.length} skins</td>
          <td><div className="px">{H.reduce((a, h) => a + h.qty, 0)}</div></td>
          <td><div className="px" style={{ color: "var(--text-faint)" }}>{fmt.usd(cost, 0)}</div></td>
          <td></td>
          <td><div className="px" style={{ fontWeight: 600 }}>{fmt.usd(value, 2)}</div></td>
          <td><div className="px" style={{ color: pl >= 0 ? "var(--up)" : "var(--down)", fontWeight: 600 }}>{pl >= 0 ? "+" : "−"}{fmt.usd(Math.abs(pl), 2)}</div></td>
          <td colSpan="2"></td>
        </tr>
      </tbody></table></div>
    </div>
  );
}
window.PortfolioScreen = PortfolioScreen;

/* ---------------- Notifications ---------------- */
function NotifScreen() {
  const app = useApp();
  const kindMap = { drop: "drop", rise: "rise", arb: "arb", pct: "pct", float: "float" };
  return (
    <div className="content-inner" style={{ maxWidth: 760 }}>
      <div className="market-toolbar">
        <div className="section-h" style={{ margin: 0, flex: 1 }}><h2>Notifications</h2>{app.notifications.some((n) => n.unread) && <span className="tag amber">{app.notifications.filter((n) => n.unread).length} new</span>}<span className="ln" /></div>
        <button className="btn sm ghost" onClick={app.markAllRead}><I.check size={15} /> Mark all read</button>
        <button className="btn sm" onClick={app.triggerDemo}><I.zap size={15} /> Simulate alert</button>
      </div>
      <div className="panel">
        {app.notifications.length === 0 && <div className="empty"><div className="ic"><I.inbox size={22} /></div>No notifications yet.</div>}
        {app.notifications.map((n) => {
          const t = ALERT_TYPES[kindMap[n.kind]] || ALERT_TYPES.drop;
          return (
            <div key={n.id} className={"notif" + (n.unread ? " unread" : "")} style={{ cursor: "pointer" }} onClick={() => app.openDetail(n.s)}>
              <AlertIcon type={kindMap[n.kind]} size={16} />
              <Thumb skin={n.s} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 500 }}>
                  <b style={{ fontWeight: 600 }}>{n.s.weapon} | {n.s.skin}</b> {n.text} <span className="mono" style={{ color: t.color, fontWeight: 600 }}>{n.val}</span>
                </div>
                <div style={{ fontSize: 11.5, color: "var(--text-faint)", marginTop: 3, fontFamily: "var(--font-mono)" }}>{n.sub}</div>
              </div>
              <div style={{ fontSize: 11, color: "var(--text-faint)", whiteSpace: "nowrap", fontFamily: "var(--font-mono)" }}>{n.time}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
window.NotifScreen = NotifScreen;
