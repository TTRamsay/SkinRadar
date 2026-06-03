interface FloatBarProps {
  value: number;
}

export function FloatBar({ value }: FloatBarProps) {
  return (
    <div>
      <div className="floatbar">
        <span className="pin" style={{ left: value * 100 + "%" }} />
      </div>
      <div className="floatscale">
        <span>0.00 FN</span>
        <span>0.15 FT</span>
        <span>0.38 WW</span>
        <span>1.00 BS</span>
      </div>
    </div>
  );
}
