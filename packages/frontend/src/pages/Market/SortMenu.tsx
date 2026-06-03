import { useState, useRef, useEffect } from "react";
import { SlidersIcon, ChevDownIcon, CheckIcon, ArbiIcon, DollarIcon, TrendIcon, TrendDownIcon, LayersIcon, TagIcon } from "../../components/icons/Icons";

export interface SortState {
  k: string;
  dir: "asc" | "desc";
}

const SORT_OPTIONS = [
  { id: "spread", label: "Best arbitrage spread", k: "bestSpread", dir: "desc" as const, Icon: ArbiIcon },
  { id: "plow",   label: "Price: low to high",   k: "fromCsfloat", dir: "asc" as const,  Icon: DollarIcon },
  { id: "phigh",  label: "Price: high to low",   k: "fromCsfloat", dir: "desc" as const, Icon: DollarIcon },
  { id: "gain",   label: "Top 24h gainers",       k: "change24",    dir: "desc" as const, Icon: TrendIcon },
  { id: "lose",   label: "Top 24h losers",        k: "change24",    dir: "asc" as const,  Icon: TrendDownIcon },
  { id: "liq",    label: "Most listings",         k: "totalListings",dir: "desc" as const, Icon: LayersIcon },
  { id: "az",     label: "Name A–Z",              k: "name",        dir: "asc" as const,  Icon: TagIcon },
];

interface SortMenuProps {
  sort: SortState;
  setSort: (s: SortState) => void;
}

export function SortMenu({ sort, setSort }: SortMenuProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const cur = SORT_OPTIONS.find((o) => o.k === sort.k && o.dir === sort.dir) ?? SORT_OPTIONS[0];

  return (
    <div className="dropdown" ref={ref}>
      <button className={"chip" + (open ? " active" : "")} onClick={() => setOpen((v) => !v)}>
        <SlidersIcon size={14} />
        <span style={{ color: "var(--text-faint)", fontWeight: 500 }}>Sort:</span>
        <span style={{ color: "var(--text)" }}>{cur.label}</span>
        <ChevDownIcon size={13} style={{ marginLeft: 2, transform: open ? "rotate(180deg)" : "none", transition: "transform .15s" }} />
      </button>
      {open && (
        <div className="dd-menu">
          {SORT_OPTIONS.map((o) => {
            const on = o.k === sort.k && o.dir === sort.dir;
            return (
              <button
                key={o.id}
                className={"dd-item" + (on ? " on" : "")}
                onClick={() => { setSort({ k: o.k, dir: o.dir }); setOpen(false); }}
              >
                <o.Icon size={15} />
                <span style={{ flex: 1, textAlign: "left" }}>{o.label}</span>
                {on && <CheckIcon size={15} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export { SORT_OPTIONS };
