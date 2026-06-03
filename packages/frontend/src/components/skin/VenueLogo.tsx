interface VenueLogoProps {
  v: "steam" | "csfloat";
}

export function VenueLogo({ v }: VenueLogoProps) {
  if (v === "steam") {
    return (
      <div className="venue-logo" style={{ background: "linear-gradient(135deg,#2a3f5f,#1b2838)", color: "#9fd0ff" }}>
        S
      </div>
    );
  }
  return (
    <div className="venue-logo" style={{ background: "linear-gradient(135deg,#1c3a2e,#13251d)", color: "var(--up)" }}>
      CF
    </div>
  );
}
