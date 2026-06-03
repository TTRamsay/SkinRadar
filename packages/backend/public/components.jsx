/* ============================================================
   SkinTracker — shared components (icons, charts, cells)
   Exports to window.
   ============================================================ */
const { useState, useRef, useEffect, useMemo } = React;

/* ---------- Icons (simple line glyphs) ---------- */
const I = {};
function mk(name, paths, opts) {
  I[name] = ({ size = 18, fill = false, ...p }) => (
    <svg viewBox="0 0 24 24" width={size} height={size}
      fill={fill ? "currentColor" : "none"} stroke="currentColor"
      strokeWidth={opts && opts.sw ? opts.sw : 1.7} strokeLinecap="round" strokeLinejoin="round" {...p}>
      {paths}
    </svg>
  );
}
mk("market", <><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></>);
mk("eye", <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="2.6"/></>);
mk("bell", <><path d="M6 9a6 6 0 1 1 12 0c0 5 2 6 2 6H4s2-1 2-6Z"/><path d="M10 20a2 2 0 0 0 4 0"/></>);
mk("bellPlus", <><path d="M19.3 13.6C19.7 14.7 20 15 20 15H4s2-1 2-6a6 6 0 0 1 8.5-5.4"/><path d="M10 20a2 2 0 0 0 4 0"/><path d="M18 3v5M15.5 5.5h5"/></>);
mk("wallet", <><rect x="3" y="6" width="18" height="14" rx="2.5"/><path d="M3 10h18"/><circle cx="16.5" cy="14" r="1.3" fill="currentColor" stroke="none"/></>);
mk("layers", <><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/></>);
mk("search", <><circle cx="11" cy="11" r="7"/><path d="m21 21-4-4"/></>);
mk("arbi", <><path d="M7 7h11M7 7l3-3M7 7l3 3"/><path d="M17 17H6M17 17l-3-3M17 17l-3 3"/></>);
mk("trend", <><path d="M3 17l6-6 4 4 8-8"/><path d="M21 7v5h-5"/></>);
mk("trendDown", <><path d="M3 7l6 6 4-4 8 8"/><path d="M21 17v-5h-5"/></>);
mk("clock", <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>);
mk("filter", <><path d="M3 5h18M6 12h12M10 19h4"/></>);
mk("sliders", <><path d="M4 6h10M18 6h2M4 12h2M10 12h10M4 18h7M15 18h5"/><circle cx="16" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="13" cy="18" r="2"/></>);
mk("x", <><path d="M6 6l12 12M18 6 6 18"/></>, { sw: 1.9 });
mk("check", <><path d="M5 12.5 10 17l9-10"/></>, { sw: 2 });
mk("chevR", <><path d="m9 6 6 6-6 6"/></>);
mk("chevD", <><path d="m6 9 6 6 6-6"/></>);
mk("ext", <><path d="M14 4h6v6"/><path d="M20 4 10 14"/><path d="M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/></>);
mk("plus", <><path d="M12 5v14M5 12h14"/></>, { sw: 1.9 });
mk("trash", <><path d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M6 7l1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13"/></>);
mk("dollar", <><path d="M12 2v20M16.5 6.5C16 5 14.5 4 12 4 9 4 7.5 5.5 7.5 7.5S9.5 11 12 11s4.5 1 4.5 3.5S14.5 19 12 19c-2.5 0-4-1-4.5-2.5"/></>);
mk("pct", <><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/><path d="M6 18 18 6"/></>);
mk("dice", <><rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1.2" fill="currentColor" stroke="none"/><circle cx="15" cy="15" r="1.2" fill="currentColor" stroke="none"/><circle cx="15" cy="9" r="1.2" fill="currentColor" stroke="none"/><circle cx="9" cy="15" r="1.2" fill="currentColor" stroke="none"/></>);
mk("tag", <><path d="M3 11.5V4a1 1 0 0 1 1-1h7.5a2 2 0 0 1 1.4.6l7 7a2 2 0 0 1 0 2.8l-6.5 6.5a2 2 0 0 1-2.8 0l-7-7a2 2 0 0 1-.6-1.4Z"/><circle cx="7.5" cy="7.5" r="1.4" fill="currentColor" stroke="none"/></>);
mk("mail", <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></>);
mk("discord", <><path d="M8 12.5h.01M16 12.5h.01"/><path d="M7 18s-3-1-4-4c-1-4 1-8 1-8 1.5-1 4-1.5 4-1.5l.5 1.5h3l.5-1.5s2.5.5 4 1.5c0 0 2 4 1 8-1 3-4 4-4 4l-1-1.5"/></>);
mk("settings", <><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-2.7 1.1V21a2 2 0 0 1-4 0v-.2a1.6 1.6 0 0 0-2.7-1.1l-.1.1A2 2 0 1 1 4.5 17l.1-.1A1.6 1.6 0 0 0 4 15a2 2 0 0 1 0-4 1.6 1.6 0 0 0 .6-2.6L4.5 8a2 2 0 1 1 2.8-2.8l.1.1A1.6 1.6 0 0 0 10 4.6V4a2 2 0 0 1 4 0v.2a1.6 1.6 0 0 0 2.7 1.1l.1-.1A2 2 0 1 1 19.5 8l-.1.1A1.6 1.6 0 0 0 19.4 11a2 2 0 0 1 0 4Z"/></>, { sw: 1.4 });
mk("logo", <><path d="M12 2 3 6v6c0 5 4 8 9 10 5-2 9-5 9-10V6l-9-4Z"/><path d="m9 12 2 2 4-4"/></>, { sw: 1.7 });
mk("flame", <><path d="M12 22c4 0 7-2.5 7-7 0-4-3-6-3-9 0 0-2 1.5-3 4-1-1.5-1-4-1-5-2 1.5-5 4.5-5 10 0 4.5 3 7 5 7Z"/></>);
mk("inbox", <><path d="M3 12h5l2 3h4l2-3h5"/><path d="M5 5h14a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z"/></>);
mk("star", <><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17.5 6.6 20l1-6.1L3.2 9.5l6.1-.9L12 3Z"/></>);
mk("info", <><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></>);
mk("zap", <><path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/></>);
mk("refresh", <><path d="M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16M3 21v-5h5"/></>);
window.I = I;

/* ---------- Sparkline ---------- */
function Sparkline({ data, w = 96, h = 30, color, fill = true, sw = 1.6 }) {
  const min = Math.min(...data), max = Math.max(...data);
  const rng = max - min || 1;
  const pts = data.map((d, i) => [
    (i / (data.length - 1)) * w,
    h - ((d - min) / rng) * (h - 4) - 2,
  ]);
  const path = pts.map((p, i) => (i === 0 ? "M" : "L") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
  const up = data[data.length - 1] >= data[0];
  const col = color || (up ? "var(--up)" : "var(--down)");
  const gid = "sg" + Math.round(min * 1000) + data.length + w;
  return (
    <svg className="spark-svg" width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      {fill && (
        <>
          <defs>
            <linearGradient id={gid} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor={col} stopOpacity="0.22" />
              <stop offset="100%" stopColor={col} stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={`${path} L ${w} ${h} L 0 ${h} Z`} fill={`url(#${gid})`} stroke="none" />
        </>
      )}
      <path d={path} fill="none" stroke={col} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
window.Sparkline = Sparkline;

/* ---------- Thumbnail placeholder ---------- */
function Thumb({ skin, lg = false }) {
  return (
    <div className={"thumb" + (lg ? " lg" : "")}>
      <span className="rar" style={{ background: skin.rar.c }} />
      <div className="ph">
        {lg && <span>{skin.weapon} · {skin.skin}</span>}
      </div>
    </div>
  );
}
window.Thumb = Thumb;

/* ---------- Wear pill ---------- */
function WearPill({ wear }) {
  return (
    <span className="wear-pill" style={{ color: wear.c, background: wear.c + "1f" }}>{wear.k}</span>
  );
}
window.WearPill = WearPill;

/* ---------- Change tag ---------- */
function Change({ v, suffix = "%", arrow = true }) {
  const up = v >= 0;
  const val = Math.round(v * 100) / 100;
  return (
    <span className={"tag " + (up ? "up" : "down")}>
      {arrow && (up ? "▲" : "▼")} {fmt.sign(val)}{suffix}
    </span>
  );
}
window.Change = Change;

/* ---------- Venue logo badge ---------- */
function VenueLogo({ v }) {
  if (v === "steam") return <div className="venue-logo" style={{ background: "linear-gradient(135deg,#2a3f5f,#1b2838)", color: "#9fd0ff" }}>S</div>;
  return <div className="venue-logo" style={{ background: "linear-gradient(135deg,#1c3a2e,#13251d)", color: "var(--up)" }}>CF</div>;
}
window.VenueLogo = VenueLogo;

/* ---------- Big line chart (detail) ---------- */
function LineChart({ steam, csfloat, height = 220 }) {
  const ref = useRef(null);
  const [w, setW] = useState(640);
  const [hover, setHover] = useState(null);
  useEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver((e) => setW(e[0].contentRect.width));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  const h = height;
  const all = steam.concat(csfloat);
  const min = Math.min(...all), max = Math.max(...all);
  const rng = (max - min) || 1;
  const pad = 8;
  const X = (i, arr) => (i / (arr.length - 1)) * w;
  const Y = (v) => pad + (1 - (v - min) / rng) * (h - pad * 2);
  const line = (arr) => arr.map((v, i) => (i === 0 ? "M" : "L") + X(i, arr).toFixed(1) + " " + Y(v).toFixed(1)).join(" ");
  const onMove = (e) => {
    const rect = ref.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const i = Math.round((x / w) * (steam.length - 1));
    if (i >= 0 && i < steam.length) setHover(i);
  };
  return (
    <div ref={ref} style={{ position: "relative" }} onMouseMove={onMove} onMouseLeave={() => setHover(null)}>
      <svg width={w} height={h} style={{ display: "block" }}>
        <defs>
          <linearGradient id="lcS" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="var(--accent)" stopOpacity="0.16"/><stop offset="100%" stopColor="var(--accent)" stopOpacity="0"/></linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((g) => (
          <line key={g} x1="0" x2={w} y1={pad + g * (h - pad * 2)} y2={pad + g * (h - pad * 2)} stroke="rgba(255,255,255,0.045)" />
        ))}
        <path d={`${line(steam)} L ${w} ${h} L 0 ${h} Z`} fill="url(#lcS)" stroke="none" />
        <path d={line(steam)} fill="none" stroke="var(--accent)" strokeWidth="1.9" strokeLinejoin="round" />
        <path d={line(csfloat)} fill="none" stroke="var(--up)" strokeWidth="1.9" strokeLinejoin="round" strokeDasharray="0" opacity="0.95" />
        {hover != null && (
          <>
            <line x1={X(hover, steam)} x2={X(hover, steam)} y1="0" y2={h} stroke="rgba(255,255,255,0.18)" />
            <circle cx={X(hover, steam)} cy={Y(steam[hover])} r="3.5" fill="var(--accent)" stroke="#0b0d12" strokeWidth="2" />
            <circle cx={X(hover, csfloat)} cy={Y(csfloat[hover])} r="3.5" fill="var(--up)" stroke="#0b0d12" strokeWidth="2" />
          </>
        )}
      </svg>
      {hover != null && (
        <div style={{
          position: "absolute", top: 4, left: Math.min(Math.max(X(hover, steam) - 70, 0), w - 150),
          background: "var(--panel-3)", border: "1px solid var(--line-str)", borderRadius: 8, padding: "7px 10px",
          fontFamily: "var(--font-mono)", fontSize: 11.5, pointerEvents: "none", boxShadow: "0 10px 24px -12px rgba(0,0,0,0.7)",
        }}>
          <div style={{ color: "var(--accent-2)" }}>Steam {fmt.usd(steam[hover])}</div>
          <div style={{ color: "var(--up)", marginTop: 2 }}>CSFloat {fmt.usd(csfloat[hover])}</div>
        </div>
      )}
    </div>
  );
}
window.LineChart = LineChart;

/* ---------- Float bar ---------- */
function FloatBar({ value }) {
  return (
    <div>
      <div className="floatbar">
        <span className="pin" style={{ left: (value * 100) + "%" }} />
      </div>
      <div className="floatscale"><span>0.00 FN</span><span>0.15 FT</span><span>0.38 WW</span><span>1.00 BS</span></div>
    </div>
  );
}
window.FloatBar = FloatBar;

Object.assign(window, { I, Sparkline, Thumb, WearPill, Change, VenueLogo, LineChart, FloatBar });
