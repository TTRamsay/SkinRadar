import { useRef, useState, useEffect } from "react";
import { fmt } from "../../lib/fmt";

interface LineChartProps {
  steam: number[];
  csfloat: number[];
  height?: number;
}

export function LineChart({ steam, csfloat, height = 220 }: LineChartProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(640);
  const [hover, setHover] = useState<number | null>(null);

  useEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver((e) => setW(e[0].contentRect.width));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);

  const h = height;
  const all = steam.concat(csfloat);
  const min = Math.min(...all);
  const max = Math.max(...all);
  const rng = max - min || 1;
  const pad = 8;

  const X = (i: number, arr: number[]) => (i / (arr.length - 1)) * w;
  const Y = (v: number) => pad + (1 - (v - min) / rng) * (h - pad * 2);
  const line = (arr: number[]) =>
    arr.map((v, i) => (i === 0 ? "M" : "L") + X(i, arr).toFixed(1) + " " + Y(v).toFixed(1)).join(" ");

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const i = Math.round((x / w) * (steam.length - 1));
    if (i >= 0 && i < steam.length) setHover(i);
  };

  return (
    <div ref={ref} style={{ position: "relative" }} onMouseMove={onMove} onMouseLeave={() => setHover(null)}>
      <svg width={w} height={h} style={{ display: "block" }}>
        <defs>
          <linearGradient id="lcS" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.16" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((g) => (
          <line key={g} x1="0" x2={w} y1={pad + g * (h - pad * 2)} y2={pad + g * (h - pad * 2)} stroke="rgba(255,255,255,0.045)" />
        ))}
        <path d={`${line(steam)} L ${w} ${h} L 0 ${h} Z`} fill="url(#lcS)" stroke="none" />
        <path d={line(steam)} fill="none" stroke="var(--accent)" strokeWidth="1.9" strokeLinejoin="round" />
        <path d={line(csfloat)} fill="none" stroke="var(--up)" strokeWidth="1.9" strokeLinejoin="round" opacity="0.95" />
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
          position: "absolute", top: 4,
          left: Math.min(Math.max(X(hover, steam) - 70, 0), w - 150),
          background: "var(--panel-3)", border: "1px solid var(--line-str)",
          borderRadius: 8, padding: "7px 10px",
          fontFamily: "var(--font-mono)", fontSize: 11.5,
          pointerEvents: "none", boxShadow: "0 10px 24px -12px rgba(0,0,0,0.7)",
        }}>
          <div style={{ color: "var(--accent-2)" }}>Steam {fmt.usd(steam[hover])}</div>
          <div style={{ color: "var(--up)", marginTop: 2 }}>CSFloat {fmt.usd(csfloat[hover])}</div>
        </div>
      )}
    </div>
  );
}
