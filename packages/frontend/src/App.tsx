import { useState, useEffect, useRef } from "react";
import { AppContext } from "./context/AppContext";
import type { AppContextValue } from "./context/AppContext";
import { Sidebar } from "./components/layout/Sidebar";
import { Topbar } from "./components/layout/Topbar";
import { MarketScreen } from "./pages/Market/MarketScreen";
import { WatchlistScreen } from "./pages/Watchlist/WatchlistScreen";
import { AlertsScreen, CreateAlert } from "./pages/Alerts/AlertsScreen";
import { PortfolioScreen } from "./pages/Portfolio/PortfolioScreen";
import { NotifScreen } from "./pages/Notifications/NotifScreen";
import { DetailDrawer } from "./pages/Detail/DetailDrawer";
import {
  TweaksPanel, TweakSection, TweakColor, TweakSelect,
  TweakRadio, TweakToggle, TweakButton,
} from "./components/tweaks/TweaksPanel";
import { useTweaks } from "./hooks/useTweaks";
import { DATA } from "./lib/data";
import { fmt } from "./lib/fmt";
import type {
  View, Alert, Notification, SkinVariant, SkinFamily,
  TweakValues, WatchStyle,
} from "./types";

const ACCENTS: Record<string, { name: string; a2: string }> = {
  "#4d8dff": { name: "Terminal Blue", a2: "#6fa4ff" },
  "#2dd4bf": { name: "Mint",          a2: "#5fe6d6" },
  "#b88bff": { name: "Violet",        a2: "#caa6ff" },
  "#e8a33d": { name: "Amber",         a2: "#f0b85f" },
  "#f8716a": { name: "Coral",         a2: "#ff8e88" },
};

const UI_FONTS   = ["IBM Plex Sans", "Space Grotesk", "Archivo"] as const;
const DATA_FONTS = ["IBM Plex Mono", "JetBrains Mono", "Space Mono"] as const;

const UI_FONT_MAP: Record<string, string> = {
  "IBM Plex Sans":  '"IBM Plex Sans", system-ui, sans-serif',
  "Space Grotesk":  '"Space Grotesk", system-ui, sans-serif',
  "Archivo":        '"Archivo", system-ui, sans-serif',
};
const DATA_FONT_MAP: Record<string, string> = {
  "IBM Plex Mono":  '"IBM Plex Mono", monospace',
  "JetBrains Mono": '"JetBrains Mono", monospace',
  "Space Mono":     '"Space Mono", monospace',
};

const TWEAK_DEFAULTS: TweakValues = {
  accent:        "#4d8dff",
  uiFont:        "IBM Plex Sans",
  dataFont:      "IBM Plex Mono",
  density:       "regular",
  compareLayout: "side",
  watchStyle:    "card",
  alertFlow:     "modal",
  showSparks:    true,
};

function hexToRgb(h: string): [number, number, number] {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const [view, setView] = useState<View>("market");
  const [tracked, setTracked] = useState(() => new Set([1, 5, 6, 8, 11, 12, 20]));
  const [alerts, setAlerts] = useState<Alert[]>(() => DATA.alerts.map((a) => ({ ...a })));
  const [notifications, setNotifications] = useState<Notification[]>(() => DATA.notifications.map((n) => ({ ...n })));
  const [detailState, setDetailState] = useState<{ family: SkinFamily; wearIdx: number } | null>(null);
  const [alertModal, setAlertModal] = useState<{ skin: SkinVariant; prefillType?: Alert["type"] } | null>(null);
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);

  // Apply tweak-driven theming to CSS custom properties
  useEffect(() => {
    const r = document.documentElement.style;
    const acc = t.accent in ACCENTS ? t.accent : "#4d8dff";
    const [R, G, B] = hexToRgb(acc);
    r.setProperty("--accent",      acc);
    r.setProperty("--accent-2",    ACCENTS[acc]?.a2 ?? acc);
    r.setProperty("--accent-dim",  `rgba(${R},${G},${B},0.13)`);
    r.setProperty("--accent-line", `rgba(${R},${G},${B},0.32)`);
    r.setProperty("--font-ui",     UI_FONT_MAP[t.uiFont]   ?? UI_FONT_MAP["IBM Plex Sans"]);
    r.setProperty("--font-mono",   DATA_FONT_MAP[t.dataFont] ?? DATA_FONT_MAP["IBM Plex Mono"]);
    document.body.className = "density-" + (t.density ?? "regular");
  }, [t.accent, t.uiFont, t.dataFont, t.density]);

  // Global keyboard shortcuts
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setAlertModal(null); setDetailState(null); }
      if ((e.metaKey || e.ctrlKey) && e.key === "k") { e.preventDefault(); searchRef.current?.focus(); }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);

  const openDetail: AppContextValue["openDetail"] = (item, variantId) => {
    if ("variants" in item) {
      const family = item as SkinFamily;
      let wearIdx = 0;
      if (variantId != null) {
        const i = family.variants.findIndex((v) => v.id === variantId);
        if (i >= 0) wearIdx = i;
      }
      setDetailState({ family, wearIdx });
    } else {
      const variant = item as SkinVariant;
      const family = DATA.families.find((f) => f.id === variant.familyId);
      if (family) {
        const wearIdx = Math.max(0, family.variants.findIndex((v) => v.id === variant.id));
        setDetailState({ family, wearIdx });
      }
    }
  };

  const ctx: AppContextValue = {
    view,
    setView,
    query,
    tracked,
    alerts,
    notifications,
    detailState,
    alertModal,
    compareLayout: t.compareLayout,
    alertFlow: t.alertFlow,
    watchStyle: t.watchStyle,
    showSparks: t.showSparks,
    setWatchStyle: (v: WatchStyle) => setTweak("watchStyle", v),
    toggleTrack: (id) => setTracked((p) => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n; }),
    openDetail,
    closeDetail: () => setDetailState(null),
    openAlert: (skin, prefillType) => { setDetailState(null); setAlertModal({ skin, prefillType }); },
    closeAlert: () => setAlertModal(null),
    addAlert: (a) => {
      const skin = DATA.skins.find((x) => x.id === a.skinId) ?? DATA.skins[0];
      setAlerts((p) => [{ ...a, id: Date.now(), active: true, created: "just now", s: skin } as Alert, ...p]);
      setTracked((p) => new Set(p).add(a.skinId));
    },
    removeAlert: (id) => setAlerts((p) => p.filter((a) => a.id !== id)),
    toggleAlert: (id) => setAlerts((p) => p.map((a) => a.id === id ? { ...a, active: !a.active } : a)),
    markAllRead: () => setNotifications((p) => p.map((n) => ({ ...n, unread: false }))),
    triggerDemo: () => {
      const s = DATA.skins[Math.floor(Math.random() * DATA.skins.length)];
      setNotifications((p) => [{
        id: Date.now(), skinId: s.id, kind: "drop", unread: true, time: "just now", s,
        text: "dropped below your target", val: fmt.usd(s.csfloat), sub: "CSFloat · simulated trigger",
      }, ...p]);
    },
  };

  const navigate = (v: View) => { setView(v); if (v === "market") setQuery(""); };

  return (
    <AppContext.Provider value={ctx}>
      <div className="app">
        <Sidebar onNavigate={navigate} />
        <div className="main">
          <Topbar query={query} onQueryChange={setQuery} onNavigate={navigate} />
          <main className="content">
            {view === "market"        && <MarketScreen />}
            {view === "watchlist"     && <WatchlistScreen />}
            {view === "alerts"        && <AlertsScreen />}
            {view === "portfolio"     && <PortfolioScreen />}
            {view === "notifications" && <NotifScreen />}
          </main>
        </div>
      </div>

      {detailState && <DetailDrawer />}
      {alertModal  && <CreateAlert />}

      <TweaksPanel>
        <TweakSection label="Look & feel" />
        <TweakColor  label="Accent"      value={t.accent}   options={Object.keys(ACCENTS)}       onChange={(v) => setTweak("accent", v)} />
        <TweakSelect label="UI font"     value={t.uiFont}   options={[...UI_FONTS]}               onChange={(v) => setTweak("uiFont", v)} />
        <TweakSelect label="Data font"   value={t.dataFont} options={[...DATA_FONTS]}             onChange={(v) => setTweak("dataFont", v)} />
        <TweakRadio  label="Density"     value={t.density}  options={["compact", "regular", "comfy"]}  onChange={(v) => setTweak("density", v as TweakValues["density"])} />
        <TweakToggle label="Show trend sparklines" value={t.showSparks} onChange={(v) => setTweak("showSparks", v)} />

        <TweakSection label="Layout variants" />
        <TweakRadio  label="Skin compare"   value={t.compareLayout} options={["side", "stack"]}         onChange={(v) => setTweak("compareLayout", v as TweakValues["compareLayout"])} />
        <TweakRadio  label="Watchlist style" value={t.watchStyle}   options={["card", "compact"]}       onChange={(v) => setTweak("watchStyle", v as TweakValues["watchStyle"])} />
        <TweakRadio  label="Alert setup"    value={t.alertFlow}    options={["modal", "stepper"]}       onChange={(v) => setTweak("alertFlow", v as TweakValues["alertFlow"])} />

        <TweakSection label="Try it" />
        <TweakButton label="Open compare drawer"     onClick={() => setDetailState({ family: DATA.families[0], wearIdx: 0 })} />
        <TweakButton label="Open alert builder"      onClick={() => ctx.openAlert(DATA.skins[4])} />
        <TweakButton label="Simulate a triggered alert" onClick={() => { ctx.triggerDemo(); setView("notifications"); }} />
      </TweaksPanel>
    </AppContext.Provider>
  );
}
