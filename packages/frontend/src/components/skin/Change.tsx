import { fmt } from "../../lib/fmt";

interface ChangeProps {
  v: number;
  suffix?: string;
  arrow?: boolean;
}

export function Change({ v, suffix = "%", arrow = true }: ChangeProps) {
  const up = v >= 0;
  const val = Math.round(v * 100) / 100;
  return (
    <span className={"tag " + (up ? "up" : "down")}>
      {arrow && (up ? "▲" : "▼")} {fmt.sign(val)}{suffix}
    </span>
  );
}
