/* ============================================================
   SkinTracker — App shell, state, tweaks, mount
   ============================================================ */
window.AppContext = React.createContext(null);

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "accent": "#4d8dff",
  "uiFont": "IBM Plex Sans",
  "dataFont": "IBM Plex Mono",
  "density": "regular",
  "compareLayout": "side",
  "watchStyle": "card",
  "alertFlow": "modal",
  "showSparks": true
}/*EDITMODE-END*/;

const ACCENTS = {
  "#4d8dff": { name: "Terminal Blue", a2: "#6fa4ff" },
  "#2dd4bf": { name: "Mint", a2: "#5fe6d6" },
  "#b88bff": { name: "Violet", a2: "#caa6ff" },
  "#e8a33d": { name: "Amber", a2: "#f0b85f" },
  "#f8716a": { name: "Coral", a2: "#ff8e88" },
};
const UI_FONTS = { "IBM Plex Sans": "\"IBM Plex Sans\", system-ui, sans-serif", "Space Grotesk": "\"Space Grotesk\", system-ui, sans-serif", "Archivo": "\"Archivo\", system-ui, sans-serif" };
const DATA_FONTS = { "IBM Plex Mono": "\"IBM Plex Mono\", monospace", "JetBrains Mono": "\"JetBrains Mono\", monospace", "Space Mono": "\"Space Mono\", monospace" };

function hexToRgb(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }

const NAV = [
  { k: "market", label: "Market", icon: "market" },
  { k: "watchlist", label: "Watchlist", icon: "eye" },
  { k: "alerts", label: "Alerts", icon: "bell" },
  { k: "portfolio", label: "Portfolio", icon: "wallet" },
  { k: "notifications", label: "Notifications", icon: "inbox" },
];
const TITLES = {
  market: ["Market", "Steam Market ↔ CSFloat live comparison"],
  watchlist: ["Watchlist", "Skins you're keeping an eye on"],
  alerts: ["Alerts", "Conditions watched in real time"],
  portfolio: ["Portfolio", "Inventory value & unrealized P/L"],
  notifications: ["Notifications", "Recent alert activity"],
};

function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const [view, setView] = useState("market");
  const [tracked, setTracked] = useState(() => new Set([1, 5, 6, 8, 11, 12, 20]));
  const [alerts, setAlerts] = useState(() => DATA.alerts.map((a) => ({ ...a })));
  const [notifications, setNotifications] = useState(() => DATA.notifications.map((n) => ({ ...n })));
  const [detailState, setDetailState] = useState(null);
  const [alertModal, setAlertModal] = useState(null);
  const [query, setQuery] = useState("");
  const searchRef = useRef(null);

  // apply tweak-driven theming
  useEffect(() => {
    const r = document.documentElement.style;
    const acc = t.accent in ACCENTS ? t.accent : "#4d8dff";
    const [R, G, B] = hexToRgb(acc);
    r.setProperty("--accent", acc);
    r.setProperty("--accent-2", ACCENTS[acc] ? ACCENTS[acc].a2 : acc);
    r.setProperty("--accent-dim", `rgba(${R},${G},${B},0.13)`);
    r.setProperty("--accent-line", `rgba(${R},${G},${B},0.32)`);
    r.setProperty("--font-ui", UI_FONTS[t.uiFont] || UI_FONTS["IBM Plex Sans"]);
    r.setProperty("--font-mono", DATA_FONTS[t.dataFont] || DATA_FONTS["IBM Plex Mono"]);
    document.body.className = "density-" + (t.density || "regular");
  }, [t.accent, t.uiFont, t.dataFont, t.density]);

  // esc to close overlays
  useEffect(() => {
    const h = (e) => {
      if (e.key === "Escape") { setAlertModal(null); setDetailState(null); }
      if ((e.metaKey || e.ctrlKey) && e.key === "k") { e.preventDefault(); searchRef.current && searchRef.current.focus(); }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);

  const api = {
    view, setView, query, tracked, alerts, notifications, detailState, alertModal,
    compareLayout: t.compareLayout, alertFlow: t.alertFlow, watchStyle: t.watchStyle, showSparks: t.showSparks,
    setWatchStyle: (v) => setTweak("watchStyle", v),
    toggleTrack: (id) => setTracked((p) => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n; }),
    // accepts a family, OR a variant (resolves to its family + that wear), OR (family, variantId)
    openDetail: (item, variantId) => {
      let family, wearIdx = 0;
      if (item && item.variants) { family = item; if (variantId != null) { const i = family.variants.findIndex((v) => v.id === variantId); if (i >= 0) wearIdx = i; } }
      else if (item) { family = DATA.families.find((f) => f.id === item.familyId); wearIdx = Math.max(0, family.variants.findIndex((v) => v.id === item.id)); }
      if (family) setDetailState({ family, wearIdx });
    },
    closeDetail: () => setDetailState(null),
    openAlert: (skin, prefillType) => { setDetailState(null); setAlertModal({ skin, prefillType }); },
    closeAlert: () => setAlertModal(null),
    addAlert: (a) => { setAlerts((p) => [{ ...a, id: Date.now(), active: true, created: "just now", s: DATA.skins.find((x) => x.id === a.skinId) }, ...p]); setTracked((p) => new Set(p).add(a.skinId)); },
    removeAlert: (id) => setAlerts((p) => p.filter((a) => a.id !== id)),
    toggleAlert: (id) => setAlerts((p) => p.map((a) => a.id === id ? { ...a, active: !a.active } : a)),
    markAllRead: () => setNotifications((p) => p.map((n) => ({ ...n, unread: false }))),
    triggerDemo: () => {
      const s = DATA.skins[Math.floor(Math.random() * DATA.skins.length)];
      setNotifications((p) => [{ id: Date.now(), kind: "drop", unread: true, time: "just now", s, text: "dropped below your target", val: fmt.usd(s.csfloat), sub: "CSFloat · simulated trigger" }, ...p]);
    },
  };

  const unread = notifications.filter((n) => n.unread).length;
  const [titleMain, titleSub] = TITLES[view];

  return (
    <window.AppContext.Provider value={api}>
      <div className="app">
        {/* Sidebar */}
        <aside className="sidebar">
          <button className="brand" onClick={() => { setView("market"); setQuery(""); }} title="Go to market" style={{ background: "none", border: "none", width: "100%", cursor: "pointer", textAlign: "left" }}>
            <div className="brand-mark"><I.logo size={17} /></div>
            <div>
              <div className="brand-name">Skin<b>Track</b></div>
              <div className="brand-sub">CS2 · price radar</div>
            </div>
          </button>
          <nav className="nav">
            <div className="nav-label">Trade</div>
            {NAV.slice(0, 4).map((n) => {
              const Ic = I[n.icon];
              const count = n.k === "watchlist" ? tracked.size : n.k === "alerts" ? alerts.filter((a) => a.active).length : null;
              return (
                <button key={n.k} className={"nav-item" + (view === n.k ? " active" : "")} onClick={() => setView(n.k)}>
                  <Ic size={17} fill={view === n.k && (n.k === "watchlist")} /> {n.label}
                  {count != null && <span className="count">{count}</span>}
                </button>
              );
            })}
            <div className="nav-label">Activity</div>
            <button className={"nav-item" + (view === "notifications" ? " active" : "")} onClick={() => setView("notifications")}>
              <I.inbox size={17} /> Notifications
              {unread > 0 ? <span className="count" style={{ background: "var(--amber-dim)", color: "var(--amber)" }}>{unread}</span> : null}
            </button>
          </nav>
          <div className="sidebar-foot">
            <div style={{ padding: "10px 10px 14px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 11, color: "var(--text-faint)", fontFamily: "var(--font-mono)" }}>
                <span style={{ display: "flex", alignItems: "center", gap: 6 }}><span style={{ width: 7, height: 7, borderRadius: 99, background: "var(--up)", boxShadow: "0 0 0 3px var(--up-dim)" }} /> Feeds live</span>
                <span>14s</span>
              </div>
            </div>
            <div className="user-chip">
              <div className="avatar">VX</div>
              <div style={{ flex: 1, minWidth: 0 }}><div className="nm">vertigo_trades</div><div className="mt">Steam · CSFloat linked</div></div>
              <I.chevR size={15} style={{ color: "var(--text-faint)" }} />
            </div>
          </div>
        </aside>

        {/* Main */}
        <div className="main">
          <header className="topbar">
            <div className="page-title">{titleMain}<span className="sub">{titleSub}</span></div>
            <div className="searchbar">
              <I.search size={16} />
              <input ref={searchRef} placeholder="Search skins, weapons, collections…" value={query} onChange={(e) => { setQuery(e.target.value); if (view !== "market") setView("market"); }} />
              <span className="kbd">⌘K</span>
            </div>
            <div className="topbar-actions">
              <button className="iconbtn" onClick={() => setView("notifications")} title="Notifications">
                <I.bell size={17} />{unread > 0 && <span className="badge">{unread}</span>}
              </button>
              <button className="btn primary" onClick={() => api.openAlert(DATA.skins[0])}><I.bellPlus size={16} /> New alert</button>
            </div>
          </header>

          <main className="content">
            {view === "market" && <MarketScreen />}
            {view === "watchlist" && <WatchlistScreen />}
            {view === "alerts" && <AlertsScreen />}
            {view === "portfolio" && <PortfolioScreen />}
            {view === "notifications" && <NotifScreen />}
          </main>
        </div>
      </div>

      {detailState && <DetailDrawer />}
      {alertModal && <CreateAlert />}

      {/* Tweaks */}
      <TweaksPanel>
        <TweakSection label="Look & feel" />
        <TweakColor label="Accent" value={t.accent} options={Object.keys(ACCENTS)} onChange={(v) => setTweak("accent", v)} />
        <TweakSelect label="UI font" value={t.uiFont} options={Object.keys(UI_FONTS)} onChange={(v) => setTweak("uiFont", v)} />
        <TweakSelect label="Data font" value={t.dataFont} options={Object.keys(DATA_FONTS)} onChange={(v) => setTweak("dataFont", v)} />
        <TweakRadio label="Density" value={t.density} options={["compact", "regular", "comfy"]} onChange={(v) => setTweak("density", v)} />
        <TweakToggle label="Show trend sparklines" value={t.showSparks} onChange={(v) => setTweak("showSparks", v)} />

        <TweakSection label="Layout variants" />
        <TweakRadio label="Skin compare" value={t.compareLayout} options={["side", "stack"]} onChange={(v) => setTweak("compareLayout", v)} />
        <TweakRadio label="Watchlist style" value={t.watchStyle} options={["card", "compact"]} onChange={(v) => setTweak("watchStyle", v)} />
        <TweakRadio label="Alert setup" value={t.alertFlow} options={["modal", "stepper"]} onChange={(v) => setTweak("alertFlow", v)} />

        <TweakSection label="Try it" />
        <TweakButton label="Open compare drawer" onClick={() => setDetailState({ family: DATA.families[0], wearIdx: 0 })} />
        <TweakButton label="Open alert builder" onClick={() => api.openAlert(DATA.skins[4])} />
        <TweakButton label="Simulate a triggered alert" onClick={() => { api.triggerDemo(); setView("notifications"); }} />
      </TweaksPanel>
    </window.AppContext.Provider>
  );
}

function mountWhenReady() {
  if (window.DATA) {
    ReactDOM.createRoot(document.getElementById("root")).render(<App />);
  } else {
    document.getElementById("root").innerHTML =
      '<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100vh;gap:16px;color:#8899aa;font-family:\'IBM Plex Mono\',monospace;font-size:13px;">' +
      '<div style="width:32px;height:32px;border:2px solid #4d8dff;border-top-color:transparent;border-radius:50%;animation:spin 0.8s linear infinite;"></div>' +
      '<span>Loading prices…</span>' +
      '<style>@keyframes spin{to{transform:rotate(360deg)}}</style>' +
      '</div>';
    setTimeout(mountWhenReady, 100);
  }
}
mountWhenReady();
