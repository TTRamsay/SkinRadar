import type { Wear } from "../../types";

interface WearPillProps {
  wear: Wear;
}

export function WearPill({ wear }: WearPillProps) {
  return (
    <span className="wear-pill" style={{ color: wear.c, background: wear.c + "1f" }}>
      {wear.k}
    </span>
  );
}
