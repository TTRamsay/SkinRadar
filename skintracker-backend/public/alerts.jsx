/* ============================================================
   SkinTracker — Alerts screen + create-alert flow
   ============================================================ */
const ALERT_TYPES = {
  drop:  { label: "Price drops below", short: "Drop", icon: "trendDown", color: "var(--up)",     bg: "var(--up-dim)",    desc: "Notify when it falls under a target", unit: "$" },
  rise:  { label: "Price rises above", short: "Rise", icon: "trend",     color: "var(--accent-2)",bg: "var(--accent-dim)",desc: "Notify when it climbs over a target", unit: "$" },
  pct:   { label: "% change in window", short: "% Move", icon: "pct",     color: "var(--violet)",  bg: "rgba(184,139,255,0.14)", desc: "Move of X% within a time window", unit: "%" },
  arb:   { label: "Arbitrage gap",      short: "Arb",  icon: "arbi",      color: "var(--amber)",   bg: "var(--amber-dim)", desc: "Steam↔CSFloat spread exceeds X%", unit: "%" },
  float: { label: "New listing under float", short: "Float", icon: "dice", color: "var(--down)",   bg: "var(--down-dim)",  desc: "A listing appears below a float cap", unit: "fl" },
};
const CHANNELS = { app: { label: "In-app", icon: "inbox" }, email: { label: "Email", icon: "mail" }, discord: { label: "Discord", icon: "discord" } };

function AlertIcon({ type, size = 18 }) {
  const t = ALERT_TYPES[type]; const Ic = I[t.icon];
  return <div className="alert-ic" style={{ background: t.bg, color: t.color }}><Ic size={size} /></div>;
}
window.ALERT_TYPES = ALERT_TYPES; window.CHANNELS = CHANNELS; window.AlertIcon = AlertIcon;

/* ---------------- Create alert modal / stepper ---------------- */
function CreateAlert() {
  const app = useApp();
  const ctx = app.alertModal; // { skin, prefillType? }
  const s = ctx.skin;
  const [type, setType] = useState(ctx.prefillType || "drop");
  const [target, setTarget] = useState(() => defaultTarget("drop", s));
  const [pctWindow, setPctWindow] = useState("24h");
  const [channels, setChannels] = useState(["app"]);
  const [venue, setVenue] = useState("csfloat");
  const [step, setStep] = useState(0); // for stepper flow
  const flow = app.alertFlow; // 'modal' | 'stepper'

  function defaultTarget(t, sk) {
    if (t === "drop") return Math.round(sk.csfloat * 0.92 * 100) / 100;
    if (t === "rise") return Math.round(sk.csfloat * 1.1 * 100) / 100;
    if (t === "pct") return -10;
    if (t === "arb") return 12;
    if (t === "float") return 0.01;
    return 0;
  }
  function pickType(t) { setType(t); setTarget(defaultTarget(t, s)); }
  function toggleCh(c) { setChannels((p) => p.includes(c) ? p.filter((x) => x !== c) : [...p, c]); }
  const t = ALERT_TYPES[type];

  function save() {
    app.addAlert({ skinId: s.id, type, target: Number(target), window: type === "pct" ? pctWindow : undefined, channel: channels, venue });
    app.closeAlert();
  }

  // ---- reusable pieces ----
  const TypePicker = (
    <div className="field">
      <label>Alert condition</label>
      <div className="atype">
        {Object.entries(ALERT_TYPES).map(([k, v]) => {
          const Ic = I[v.icon];
          return (
            <button key={k} className={"atype-card" + (type === k ? " on" : "")} onClick={() => pickType(k)}>
              <div className="ic" style={type === k ? { background: v.bg, color: v.color } : {}}><Ic size={16} /></div>
              <div className="t">{v.label}</div>
              <div className="d">{v.desc}</div>
              {type === k && <span style={{ position: "absolute", top: 11, right: 11, color: v.color }}><I.check size={15} /></span>}
            </button>
          );
        })}
      </div>
    </div>
  );

  const TargetField = (
    <div className="field">
      <label>{type === "drop" ? "Drop below" : type === "rise" ? "Rise above" : type === "pct" ? "Change of at least" : type === "arb" ? "Gap of at least" : "Float below"}</label>
      <div style={{ display: "flex", gap: 10 }}>
        <div className="inp-group" style={{ flex: 1 }}>
          {t.unit === "$" && <span className="pre">$</span>}
          <input type="number" step="any" value={target} onChange={(e) => setTarget(e.target.value)} />
          {t.unit !== "$" && <span className="pre">{t.unit === "%" ? "%" : ""}</span>}
        </div>
        {type === "pct" && (
          <div className="seg" style={{ flex: "none" }}>
            {["1h", "24h", "7d"].map((w) => <button key={w} className={pctWindow === w ? "on" : ""} onClick={() => setPctWindow(w)} style={{ padding: "0 12px" }}>{w}</button>)}
          </div>
        )}
      </div>
      {(type === "drop" || type === "rise") && (
        <div className="hint">Current {venue === "csfloat" ? "CSFloat" : "Steam"} price: <b className="mono" style={{ color: "var(--text)" }}>{fmt.usd(venue === "csfloat" ? s.csfloat : s.steam)}</b> · {type === "drop" ? "−" : "+"}{Math.abs(((target - (venue === "csfloat" ? s.csfloat : s.steam)) / (venue === "csfloat" ? s.csfloat : s.steam)) * 100).toFixed(1)}% away</div>
      )}
      {type === "arb" && <div className="hint">Current spread: <b className="mono" style={{ color: s.spreadPct >= 0 ? "var(--up)" : "var(--down)" }}>{fmt.sign(s.spreadPct)}%</b></div>}
      {type === "float" && <div className="hint">Lowest CSFloat listing float right now: <b className="mono" style={{ color: "var(--text)" }}>{(s.float * 0.7).toFixed(4)}</b></div>}
    </div>
  );

  const VenueField = (type === "drop" || type === "rise") && (
    <div className="field">
      <label>Watch which market</label>
      <div className="seg">
        {[["csfloat", "CSFloat"], ["steam", "Steam Market"], ["either", "Either (whichever hits first)"]].map(([k, l]) => (
          <button key={k} className={venue === k ? "on" : ""} onClick={() => setVenue(k)}>{l}</button>
        ))}
      </div>
    </div>
  );

  const ChannelField = (
    <div className="field" style={{ marginBottom: 4 }}>
      <label>Notify me via</label>
      <div style={{ display: "flex", gap: 9 }}>
        {Object.entries(CHANNELS).map(([k, c]) => {
          const Ic = I[c.icon]; const on = channels.includes(k);
          return (
            <button key={k} className={"chip" + (on ? " active" : "")} style={{ flex: 1, height: 40, justifyContent: "center" }} onClick={() => toggleCh(k)}>
              <Ic size={15} /> {c.label} {on && <I.check size={13} />}
            </button>
          );
        })}
      </div>
    </div>
  );

  const SkinHeader = (
    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 16px", background: "var(--panel)", border: "1px solid var(--line)", borderRadius: 10, marginBottom: 18 }}>
      <Thumb skin={s} />
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 13.5, fontWeight: 600 }}><span style={{ color: "var(--text-dim)" }}>{s.weapon}</span> | {s.skin}</div>
        <div className="skin-meta" style={{ marginTop: 3 }}><WearPill wear={s.wear} /><span>Steam {fmt.usd(s.steam)}</span><span style={{ color: "var(--up)" }}>CF {fmt.usd(s.csfloat)}</span></div>
      </div>
    </div>
  );

  /* ----- MODAL flow (all-in-one) ----- */
  if (flow === "modal") {
    return (
      <div className="modal" onClick={app.closeAlert}>
        <div className="modal-card" onClick={(e) => e.stopPropagation()}>
          <div className="modal-head">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <div style={{ fontSize: 16, fontWeight: 600 }}>New price alert</div>
                <div style={{ fontSize: 12, color: "var(--text-faint)", marginTop: 2 }}>Get pinged the moment your condition is met</div>
              </div>
              <button className="iconbtn" onClick={app.closeAlert}><I.x size={16} /></button>
            </div>
          </div>
          <div className="modal-body">
            {SkinHeader}{TypePicker}{TargetField}{VenueField}{ChannelField}
          </div>
          <div className="modal-foot">
            <button className="btn ghost" onClick={app.closeAlert}>Cancel</button>
            <button className="btn primary" onClick={save} disabled={!channels.length}><I.bell size={15} /> Create alert</button>
          </div>
        </div>
      </div>
    );
  }

  /* ----- STEPPER flow (guided) ----- */
  const steps = [
    { t: "Condition", node: <>{TypePicker}</> },
    { t: "Target", node: <>{TargetField}{VenueField}</> },
    { t: "Delivery", node: <>{ChannelField}<div className="hint" style={{ marginTop: 10 }}>You can change or pause this alert anytime from the Alerts tab.</div></> },
  ];
  return (
    <div className="modal" onClick={app.closeAlert}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
            <div style={{ fontSize: 16, fontWeight: 600 }}>New price alert</div>
            <button className="iconbtn" onClick={app.closeAlert}><I.x size={16} /></button>
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            {steps.map((st, i) => (
              <div key={i} style={{ flex: 1 }}>
                <div style={{ height: 3, borderRadius: 2, background: i <= step ? "var(--accent)" : "rgba(255,255,255,0.08)", transition: "background .2s" }} />
                <div style={{ fontSize: 10.5, marginTop: 6, color: i === step ? "var(--text)" : "var(--text-faint)", fontWeight: i === step ? 600 : 400, fontFamily: "var(--font-mono)", textTransform: "uppercase", letterSpacing: "0.05em" }}>{i + 1}. {st.t}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="modal-body">
          {step === 0 && SkinHeader}
          {steps[step].node}
        </div>
        <div className="modal-foot">
          {step > 0 ? <button className="btn ghost" onClick={() => setStep(step - 1)}>Back</button> : <button className="btn ghost" onClick={app.closeAlert}>Cancel</button>}
          {step < steps.length - 1
            ? <button className="btn primary" onClick={() => setStep(step + 1)}>Continue <I.chevR size={15} /></button>
            : <button className="btn primary" onClick={save} disabled={!channels.length}><I.bell size={15} /> Create alert</button>}
        </div>
      </div>
    </div>
  );
}
window.CreateAlert = CreateAlert;

/* ---------------- Alerts list screen ---------------- */
function AlertRow({ a }) {
  const app = useApp(); const s = a.s; const t = ALERT_TYPES[a.type];
  const cur = a.type === "arb" ? s.spreadPct : a.type === "float" ? s.float : (s.csfloat);
  const targetStr = a.type === "drop" || a.type === "rise" ? fmt.usd(a.target)
    : a.type === "pct" ? `${a.target}% / ${a.window}` : a.type === "arb" ? `${a.target}%` : a.target.toFixed(3);
  return (
    <div className="alert-row" style={{ opacity: a.active ? 1 : 0.55 }}>
      <AlertIcon type={a.type} />
      <Thumb skin={s} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13.5, fontWeight: 600 }}><span style={{ color: "var(--text-dim)" }}>{s.weapon}</span> | {s.skin}</div>
        <div className="skin-meta" style={{ marginTop: 3 }}>
          <span style={{ color: t.color }}>{t.label}</span>
          <span style={{ color: "var(--text)" }}>{targetStr}</span>
          <WearPill wear={s.wear} />
        </div>
      </div>
      <div style={{ display: "flex", gap: 5 }}>
        {a.channel.map((c) => { const Ic = I[CHANNELS[c].icon]; return <span key={c} className="iconbtn" style={{ width: 28, height: 28, borderRadius: 7 }} title={CHANNELS[c].label}><Ic size={13} /></span>; })}
      </div>
      <div style={{ textAlign: "right", minWidth: 92 }}>
        <div className="px">{a.type === "arb" ? fmt.sign(s.spreadPct) + "%" : a.type === "float" ? s.float.toFixed(3) : fmt.usd(cur)}</div>
        <div className="px-sub">now</div>
      </div>
      <label className="switch" style={{ display: "inline-flex" }}>
        <input type="checkbox" checked={a.active} onChange={() => app.toggleAlert(a.id)} style={{ display: "none" }} />
        <span style={{ width: 38, height: 22, borderRadius: 99, background: a.active ? "var(--accent)" : "rgba(255,255,255,0.12)", position: "relative", transition: "background .15s", cursor: "pointer", flex: "none" }}>
          <span style={{ position: "absolute", top: 2, left: a.active ? 18 : 2, width: 18, height: 18, borderRadius: 99, background: "#fff", transition: "left .15s", boxShadow: "0 1px 3px rgba(0,0,0,0.4)" }} />
        </span>
      </label>
      <button className="row-actions mini" style={{ width: 30, height: 30 }} onClick={() => app.removeAlert(a.id)} title="Delete"><I.trash size={15} /></button>
    </div>
  );
}

function AlertsScreen() {
  const app = useApp();
  const active = app.alerts.filter((a) => a.active);
  const grouped = [["Active", active], ["Paused", app.alerts.filter((a) => !a.active)]];
  return (
    <div className="content-inner" style={{ maxWidth: 1040 }}>
      <div className="stat-row" style={{ gridTemplateColumns: "repeat(3,1fr)" }}>
        <div className="stat"><div className="k"><I.bell size={14} /> Active alerts</div><div className="v">{active.length}</div><div className="d" style={{ color: "var(--text-faint)" }}>watching across {new Set(active.map((a) => a.skinId)).size} skins</div></div>
        <div className="stat"><div className="k"><I.arbi size={14} /> Arbitrage alerts</div><div className="v">{app.alerts.filter((a) => a.type === "arb" && a.active).length}</div><div className="d"><span className="tag amber">spread watchers</span></div></div>
        <div className="stat"><div className="k"><I.zap size={14} /> Triggered (7d)</div><div className="v">{app.notifications.length}</div><div className="d up">▲ 3 today</div></div>
      </div>

      <div className="market-toolbar">
        <div className="section-h" style={{ margin: 0, flex: 1 }}><h2>Your alerts</h2><span className="ln" /></div>
        <button className="btn primary" onClick={() => app.openAlert(DATA.skins[0])}><I.plus size={16} /> New alert</button>
      </div>

      {grouped.map(([label, list]) => list.length > 0 && (
        <div key={label} style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--text-faint)", fontWeight: 600, margin: "6px 2px 8px", fontFamily: "var(--font-mono)" }}>{label} · {list.length}</div>
          <div className="panel">{list.map((a) => <AlertRow key={a.id} a={a} />)}</div>
        </div>
      ))}
      {app.alerts.length === 0 && <div className="panel"><div className="empty"><div className="ic"><I.bell size={22} /></div>No alerts yet. Create one from any skin.</div></div>}
    </div>
  );
}
window.AlertsScreen = AlertsScreen;
