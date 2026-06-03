import { useApp } from "../../context/AppContext";
import { Thumb } from "../../components/skin/Thumb";
import { WearPill } from "../../components/skin/WearPill";
import {
  BellIcon, ArbiIcon, ZapIcon,
  TrendDownIcon, TrendIcon, PctIcon, DiceIcon,
  InboxIcon, MailIcon, DiscordIcon,
  TrashIcon, BellPlusIcon, PlusIcon, XIcon, CheckIcon, ChevRightIcon,
} from "../../components/icons/Icons";
import { fmt } from "../../lib/fmt";
import { DATA } from "../../lib/data";
import type { Alert, AlertType, AlertChannel, Venue, PctWindow, SkinVariant } from "../../types";
import { useState } from "react";
import { useApp as _useApp } from "../../context/AppContext";

// ── Alert type metadata ──────────────────────────────────────────────────────

export const ALERT_TYPES: Record<AlertType, {
  label: string; short: string; Icon: React.ComponentType<{ size?: number }>;
  color: string; bg: string; desc: string; unit: string;
}> = {
  drop:  { label: "Price drops below",      short: "Drop",   Icon: TrendDownIcon, color: "var(--up)",      bg: "var(--up-dim)",              desc: "Notify when it falls under a target", unit: "$" },
  rise:  { label: "Price rises above",      short: "Rise",   Icon: TrendIcon,     color: "var(--accent-2)",bg: "var(--accent-dim)",           desc: "Notify when it climbs over a target", unit: "$" },
  pct:   { label: "% change in window",     short: "% Move", Icon: PctIcon,       color: "var(--violet)",  bg: "rgba(184,139,255,0.14)",      desc: "Move of X% within a time window",     unit: "%" },
  arb:   { label: "Arbitrage gap",          short: "Arb",    Icon: ArbiIcon,      color: "var(--amber)",   bg: "var(--amber-dim)",            desc: "Steam↔CSFloat spread exceeds X%",     unit: "%" },
  float: { label: "New listing under float",short: "Float",  Icon: DiceIcon,      color: "var(--down)",    bg: "var(--down-dim)",             desc: "A listing appears below a float cap", unit: "fl" },
};

const CHANNELS: Record<AlertChannel, { label: string; Icon: React.ComponentType<{ size?: number }> }> = {
  app:     { label: "In-app",  Icon: InboxIcon },
  email:   { label: "Email",   Icon: MailIcon },
  discord: { label: "Discord", Icon: DiscordIcon },
};

function AlertIconBadge({ type, size = 18 }: { type: AlertType; size?: number }) {
  const t = ALERT_TYPES[type];
  return <div className="alert-ic" style={{ background: t.bg, color: t.color }}><t.Icon size={size} /></div>;
}

// ── Single alert row ─────────────────────────────────────────────────────────

function AlertRow({ a }: { a: Alert }) {
  const app = useApp();
  const s = a.s;
  const t = ALERT_TYPES[a.type];
  const cur = a.type === "arb" ? s.spreadPct : a.type === "float" ? s.float : s.csfloat;
  const targetStr =
    a.type === "drop" || a.type === "rise" ? fmt.usd(a.target)
    : a.type === "pct"  ? `${a.target}% / ${a.window}`
    : a.type === "arb"  ? `${a.target}%`
    : a.target.toFixed(3);

  return (
    <div className="alert-row" style={{ opacity: a.active ? 1 : 0.55 }}>
      <AlertIconBadge type={a.type} />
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
        {a.channel.map((c) => {
          const Ch = CHANNELS[c];
          return <span key={c} className="iconbtn" style={{ width: 28, height: 28, borderRadius: 7 }} title={Ch.label}><Ch.Icon size={13} /></span>;
        })}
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
      <button className="row-actions mini" style={{ width: 30, height: 30 }} onClick={() => app.removeAlert(a.id)} title="Delete">
        <TrashIcon size={15} />
      </button>
    </div>
  );
}

// ── Alerts screen ────────────────────────────────────────────────────────────

export function AlertsScreen() {
  const app = useApp();
  const active = app.alerts.filter((a) => a.active);
  const grouped: [string, Alert[]][] = [
    ["Active", active],
    ["Paused", app.alerts.filter((a) => !a.active)],
  ];

  return (
    <div className="content-inner" style={{ maxWidth: 1040 }}>
      <div className="stat-row" style={{ gridTemplateColumns: "repeat(3,1fr)" }}>
        <div className="stat">
          <div className="k"><BellIcon size={14} /> Active alerts</div>
          <div className="v">{active.length}</div>
          <div className="d" style={{ color: "var(--text-faint)" }}>watching across {new Set(active.map((a) => a.skinId)).size} skins</div>
        </div>
        <div className="stat">
          <div className="k"><ArbiIcon size={14} /> Arbitrage alerts</div>
          <div className="v">{app.alerts.filter((a) => a.type === "arb" && a.active).length}</div>
          <div className="d"><span className="tag amber">spread watchers</span></div>
        </div>
        <div className="stat">
          <div className="k"><ZapIcon size={14} /> Triggered (7d)</div>
          <div className="v">{app.notifications.length}</div>
          <div className="d up">▲ 3 today</div>
        </div>
      </div>

      <div className="market-toolbar">
        <div className="section-h" style={{ margin: 0, flex: 1 }}><h2>Your alerts</h2><span className="ln" /></div>
        <button className="btn primary" onClick={() => app.openAlert(DATA.skins[0])}><PlusIcon size={16} /> New alert</button>
      </div>

      {grouped.map(([label, list]) => list.length > 0 && (
        <div key={label} style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--text-faint)", fontWeight: 600, margin: "6px 2px 8px", fontFamily: "var(--font-mono)" }}>
            {label} · {list.length}
          </div>
          <div className="panel">{list.map((a) => <AlertRow key={a.id} a={a} />)}</div>
        </div>
      ))}
      {app.alerts.length === 0 && (
        <div className="panel">
          <div className="empty"><div className="ic"><BellIcon size={22} /></div>No alerts yet. Create one from any skin.</div>
        </div>
      )}
    </div>
  );
}

// ── Create alert modal / stepper ─────────────────────────────────────────────

function defaultTarget(type: AlertType, s: SkinVariant): number {
  if (type === "drop")  return Math.round(s.csfloat * 0.92 * 100) / 100;
  if (type === "rise")  return Math.round(s.csfloat * 1.1  * 100) / 100;
  if (type === "pct")   return -10;
  if (type === "arb")   return 12;
  if (type === "float") return 0.01;
  return 0;
}

export function CreateAlert() {
  const app = _useApp();
  const ctx = app.alertModal;
  if (!ctx) return null;
  const s = ctx.skin;

  const [type, setType] = useState<AlertType>(ctx.prefillType ?? "drop");
  const [target, setTarget] = useState(() => defaultTarget(ctx.prefillType ?? "drop", s));
  const [pctWindow, setPctWindow] = useState<PctWindow>("24h");
  const [channels, setChannels] = useState<AlertChannel[]>(["app"]);
  const [venue, setVenue] = useState<Venue>("csfloat");
  const [step, setStep] = useState(0);
  const flow = app.alertFlow;

  const pickType = (t: AlertType) => { setType(t); setTarget(defaultTarget(t, s)); };
  const toggleCh = (c: AlertChannel) => setChannels((p) => p.includes(c) ? p.filter((x) => x !== c) : [...p, c]);
  const t = ALERT_TYPES[type];

  const save = () => {
    app.addAlert({ skinId: s.id, type, target: Number(target), window: type === "pct" ? pctWindow : undefined, channel: channels, venue });
    app.closeAlert();
  };

  const TypePicker = (
    <div className="field">
      <label>Alert condition</label>
      <div className="atype">
        {(Object.entries(ALERT_TYPES) as [AlertType, typeof ALERT_TYPES[AlertType]][]).map(([k, v]) => (
          <button key={k} className={"atype-card" + (type === k ? " on" : "")} onClick={() => pickType(k)}>
            <div className="ic" style={type === k ? { background: v.bg, color: v.color } : {}}><v.Icon size={16} /></div>
            <div className="t">{v.label}</div>
            <div className="d">{v.desc}</div>
            {type === k && <span style={{ position: "absolute", top: 11, right: 11, color: v.color }}><CheckIcon size={15} /></span>}
          </button>
        ))}
      </div>
    </div>
  );

  const TargetField = (
    <div className="field">
      <label>{type === "drop" ? "Drop below" : type === "rise" ? "Rise above" : type === "pct" ? "Change of at least" : type === "arb" ? "Gap of at least" : "Float below"}</label>
      <div style={{ display: "flex", gap: 10 }}>
        <div className="inp-group" style={{ flex: 1 }}>
          {t.unit === "$" && <span className="pre">$</span>}
          <input type="number" step="any" value={target} onChange={(e) => setTarget(Number(e.target.value))} />
          {t.unit !== "$" && <span className="pre">{t.unit === "%" ? "%" : ""}</span>}
        </div>
        {type === "pct" && (
          <div className="seg" style={{ flex: "none" }}>
            {(["1h", "24h", "7d"] as PctWindow[]).map((w) => (
              <button key={w} className={pctWindow === w ? "on" : ""} onClick={() => setPctWindow(w)} style={{ padding: "0 12px" }}>{w}</button>
            ))}
          </div>
        )}
      </div>
      {(type === "drop" || type === "rise") && (
        <div className="hint">
          Current {venue === "csfloat" ? "CSFloat" : "Steam"} price:{" "}
          <b className="mono" style={{ color: "var(--text)" }}>{fmt.usd(venue === "csfloat" ? s.csfloat : s.steam)}</b>
          {" · "}{type === "drop" ? "−" : "+"}{Math.abs(((target - (venue === "csfloat" ? s.csfloat : s.steam)) / (venue === "csfloat" ? s.csfloat : s.steam)) * 100).toFixed(1)}% away
        </div>
      )}
      {type === "arb" && <div className="hint">Current spread: <b className="mono" style={{ color: s.spreadPct >= 0 ? "var(--up)" : "var(--down)" }}>{fmt.sign(s.spreadPct)}%</b></div>}
    </div>
  );

  const VenueField = (type === "drop" || type === "rise") && (
    <div className="field">
      <label>Watch which market</label>
      <div className="seg">
        {([["csfloat", "CSFloat"], ["steam", "Steam Market"], ["either", "Either"]] as [Venue, string][]).map(([k, l]) => (
          <button key={k} className={venue === k ? "on" : ""} onClick={() => setVenue(k)}>{l}</button>
        ))}
      </div>
    </div>
  );

  const ChannelField = (
    <div className="field" style={{ marginBottom: 4 }}>
      <label>Notify me via</label>
      <div style={{ display: "flex", gap: 9 }}>
        {(Object.entries(CHANNELS) as [AlertChannel, typeof CHANNELS[AlertChannel]][]).map(([k, c]) => {
          const on = channels.includes(k);
          return (
            <button key={k} className={"chip" + (on ? " active" : "")} style={{ flex: 1, height: 40, justifyContent: "center" }} onClick={() => toggleCh(k)}>
              <c.Icon size={15} /> {c.label} {on && <CheckIcon size={13} />}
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

  const ModalContent = (
    <div className="modal" onClick={app.closeAlert}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div>
              <div style={{ fontSize: 16, fontWeight: 600 }}>New price alert</div>
              <div style={{ fontSize: 12, color: "var(--text-faint)", marginTop: 2 }}>Get pinged the moment your condition is met</div>
            </div>
            <button className="iconbtn" onClick={app.closeAlert}><XIcon size={16} /></button>
          </div>
        </div>
        <div className="modal-body">{SkinHeader}{TypePicker}{TargetField}{VenueField}{ChannelField}</div>
        <div className="modal-foot">
          <button className="btn ghost" onClick={app.closeAlert}>Cancel</button>
          <button className="btn primary" onClick={save} disabled={!channels.length}><BellIcon size={15} /> Create alert</button>
        </div>
      </div>
    </div>
  );

  const steps = [
    { t: "Condition", node: <>{TypePicker}</> },
    { t: "Target",    node: <>{TargetField}{VenueField}</> },
    { t: "Delivery",  node: <>{ChannelField}<div className="hint" style={{ marginTop: 10 }}>You can change or pause this alert anytime from the Alerts tab.</div></> },
  ];

  const StepperContent = (
    <div className="modal" onClick={app.closeAlert}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
            <div style={{ fontSize: 16, fontWeight: 600 }}>New price alert</div>
            <button className="iconbtn" onClick={app.closeAlert}><XIcon size={16} /></button>
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            {steps.map((st, i) => (
              <div key={i} style={{ flex: 1 }}>
                <div style={{ height: 3, borderRadius: 2, background: i <= step ? "var(--accent)" : "rgba(255,255,255,0.08)", transition: "background .2s" }} />
                <div style={{ fontSize: 10.5, marginTop: 6, color: i === step ? "var(--text)" : "var(--text-faint)", fontWeight: i === step ? 600 : 400, fontFamily: "var(--font-mono)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  {i + 1}. {st.t}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="modal-body">
          {step === 0 && SkinHeader}
          {steps[step].node}
        </div>
        <div className="modal-foot">
          {step > 0
            ? <button className="btn ghost" onClick={() => setStep(step - 1)}>Back</button>
            : <button className="btn ghost" onClick={app.closeAlert}>Cancel</button>}
          {step < steps.length - 1
            ? <button className="btn primary" onClick={() => setStep(step + 1)}>Continue <ChevRightIcon size={15} /></button>
            : <button className="btn primary" onClick={save} disabled={!channels.length}><BellPlusIcon size={15} /> Create alert</button>}
        </div>
      </div>
    </div>
  );

  return flow === "modal" ? ModalContent : StepperContent;
}
