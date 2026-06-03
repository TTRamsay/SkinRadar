import { createContext, useContext } from "react";
import type { SkinVariant, SkinFamily, Alert, Notification, View, CompareLayout, AlertFlow, WatchStyle } from "../types";

export interface AppContextValue {
  view: View;
  setView: (v: View) => void;
  query: string;
  tracked: Set<number>;
  alerts: Alert[];
  notifications: Notification[];
  detailState: { family: SkinFamily; wearIdx: number } | null;
  alertModal: { skin: SkinVariant; prefillType?: Alert["type"] } | null;
  compareLayout: CompareLayout;
  alertFlow: AlertFlow;
  watchStyle: WatchStyle;
  showSparks: boolean;
  setWatchStyle: (v: WatchStyle) => void;
  toggleTrack: (id: number) => void;
  openDetail: (item: SkinFamily | SkinVariant, variantId?: number) => void;
  closeDetail: () => void;
  openAlert: (skin: SkinVariant, prefillType?: Alert["type"]) => void;
  closeAlert: () => void;
  addAlert: (a: Omit<Alert, "id" | "active" | "created" | "s"> & { skinId: number }) => void;
  removeAlert: (id: number) => void;
  toggleAlert: (id: number) => void;
  markAllRead: () => void;
  triggerDemo: () => void;
}

export const AppContext = createContext<AppContextValue | null>(null);

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppContext.Provider");
  return ctx;
}
