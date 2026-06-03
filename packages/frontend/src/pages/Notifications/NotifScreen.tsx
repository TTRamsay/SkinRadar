import { useApp } from "../../context/AppContext";
import { Thumb } from "../../components/skin/Thumb";
import { CheckIcon, ZapIcon, InboxIcon } from "../../components/icons/Icons";
import { ALERT_TYPES } from "../Alerts/AlertsScreen";
import type { AlertType } from "../../types";

export function NotifScreen() {
  const app = useApp();
  return (
    <div className="content-inner" style={{ maxWidth: 760 }}>
      <div className="market-toolbar">
        <div className="section-h" style={{ margin: 0, flex: 1 }}>
          <h2>Notifications</h2>
          {app.notifications.some((n) => n.unread) && (
            <span className="tag amber">{app.notifications.filter((n) => n.unread).length} new</span>
          )}
          <span className="ln" />
        </div>
        <button className="btn sm ghost" onClick={app.markAllRead}><CheckIcon size={15} /> Mark all read</button>
        <button className="btn sm" onClick={app.triggerDemo}><ZapIcon size={15} /> Simulate alert</button>
      </div>
      <div className="panel">
        {app.notifications.length === 0 && (
          <div className="empty"><div className="ic"><InboxIcon size={22} /></div>No notifications yet.</div>
        )}
        {app.notifications.map((n) => {
          const t = ALERT_TYPES[n.kind as AlertType] ?? ALERT_TYPES.drop;
          return (
            <div key={n.id} className={"notif" + (n.unread ? " unread" : "")} style={{ cursor: "pointer" }} onClick={() => app.openDetail(n.s)}>
              <div className="alert-ic" style={{ background: t.bg, color: t.color, width: 32, height: 32 }}><t.Icon size={16} /></div>
              <Thumb skin={n.s} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 500 }}>
                  <b style={{ fontWeight: 600 }}>{n.s.weapon} | {n.s.skin}</b> {n.text}{" "}
                  <span className="mono" style={{ color: t.color, fontWeight: 600 }}>{n.val}</span>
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
