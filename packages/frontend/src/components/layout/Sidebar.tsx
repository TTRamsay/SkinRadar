import { useApp } from "../../context/AppContext";
import { LogoIcon, MarketIcon, EyeIcon, BellIcon, WalletIcon, InboxIcon, ChevRightIcon } from "../icons/Icons";
import type { View } from "../../types";

const NAV: { k: View; label: string; Icon: React.ComponentType<{ size?: number; fill?: boolean }> }[] = [
  { k: "market",  label: "Market",        Icon: MarketIcon },
  { k: "watchlist", label: "Watchlist",   Icon: EyeIcon },
  { k: "alerts", label: "Alerts",         Icon: BellIcon },
  { k: "portfolio", label: "Portfolio",   Icon: WalletIcon },
];

interface SidebarProps {
  onNavigate: (v: View) => void;
}

export function Sidebar({ onNavigate }: SidebarProps) {
  const app = useApp();
  const unread = app.notifications.filter((n) => n.unread).length;

  return (
    <aside className="sidebar">
      <button
        className="brand"
        onClick={() => { onNavigate("market"); }}
        title="Go to market"
        style={{ background: "none", border: "none", width: "100%", cursor: "pointer", textAlign: "left" }}
      >
        <div className="brand-mark"><LogoIcon size={17} /></div>
        <div>
          <div className="brand-name">Skin<b>Radar</b></div>
          <div className="brand-sub">CS2 · price radar</div>
        </div>
      </button>

      <nav className="nav">
        <div className="nav-label">Trade</div>
        {NAV.map(({ k, label, Icon }) => {
          const count =
            k === "watchlist" ? app.tracked.size
            : k === "alerts" ? app.alerts.filter((a) => a.active).length
            : null;
          return (
            <button
              key={k}
              className={"nav-item" + (app.view === k ? " active" : "")}
              onClick={() => onNavigate(k)}
            >
              <Icon size={17} fill={app.view === k && k === "watchlist"} /> {label}
              {count != null && <span className="count">{count}</span>}
            </button>
          );
        })}

        <div className="nav-label">Activity</div>
        <button
          className={"nav-item" + (app.view === "notifications" ? " active" : "")}
          onClick={() => onNavigate("notifications")}
        >
          <InboxIcon size={17} /> Notifications
          {unread > 0 && (
            <span className="count" style={{ background: "var(--amber-dim)", color: "var(--amber)" }}>{unread}</span>
          )}
        </button>
      </nav>

      <div className="sidebar-foot">
        <div style={{ padding: "10px 10px 14px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 11, color: "var(--text-faint)", fontFamily: "var(--font-mono)" }}>
            <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ width: 7, height: 7, borderRadius: 99, background: "var(--up)", boxShadow: "0 0 0 3px var(--up-dim)" }} /> Feeds live
            </span>
            <span>14s</span>
          </div>
        </div>
        <div className="user-chip">
          <div className="avatar">VX</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="nm">vertigo_trades</div>
            <div className="mt">Steam · CSFloat linked</div>
          </div>
          <ChevRightIcon size={15} style={{ color: "var(--text-faint)" }} />
        </div>
      </div>
    </aside>
  );
}
