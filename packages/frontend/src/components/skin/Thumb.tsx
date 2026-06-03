import type { Rarity } from "../../types";

interface ThumbProps {
  skin: { rar: Rarity; weapon?: string; skin?: string };
  lg?: boolean;
}

export function Thumb({ skin, lg = false }: ThumbProps) {
  return (
    <div className={"thumb" + (lg ? " lg" : "")}>
      <span className="rar" style={{ background: skin.rar.c }} />
      <div className="ph">
        {lg && skin.weapon && skin.skin && <span>{skin.weapon} · {skin.skin}</span>}
      </div>
    </div>
  );
}
