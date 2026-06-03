import { useRef } from "react";
import { useApp } from "../../context/AppContext";
import { SearchIcon, BellIcon, BellPlusIcon } from "../icons/Icons";
import { DATA } from "../../lib/data";
import type { View } from "../../types";

const TITLES: Record<View, [string, string]> = {
  market:        ["Market",        "Steam Market ↔ CSFloat live comparison"],
  watchlist:     ["Watchlist",     "Skins you're keeping an eye on"],
  alerts:        ["Alerts",        "Conditions watched in real time"],
  portfolio:     ["Portfolio",     "Inventory value & unrealized P/L"],
  notifications: ["Notifications", "Recent alert activity"],
};

interface TopbarProps {
  query: string;
  onQueryChange: (q: string) => void;
  onNavigate: (v: View) => void;
}

export function Topbar({ query, onQueryChange, onNavigate }: TopbarProps) {
  const app = useApp();
  const searchRef = useRef<HTMLInputElement>(null);
  const [titleMain, titleSub] = TITLES[app.view];
  const unread = app.notifications.filter((n) => n.unread).length;

  return (
    <header className="topbar">
      <div className="page-title">
        {titleMain}<span className="sub">{titleSub}</span>
      </div>
      <div className="searchbar">
        <SearchIcon size={16} />
        <input
          ref={searchRef}
          placeholder="Search skins, weapons, collections…"
          value={query}
          onChange={(e) => {
            onQueryChange(e.target.value);
            if (app.view !== "market") onNavigate("market");
          }}
        />
        <span className="kbd">⌘K</span>
      </div>
      <div className="topbar-actions">
        <button className="iconbtn" onClick={() => onNavigate("notifications")} title="Notifications">
          <BellIcon size={17} />
          {unread > 0 && <span className="badge">{unread}</span>}
        </button>
        <button className="btn primary" onClick={() => app.openAlert(DATA.skins[0])}>
          <BellPlusIcon size={16} /> New alert
        </button>
      </div>
    </header>
  );
}
