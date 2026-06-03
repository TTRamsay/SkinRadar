import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Change } from "./Change";

describe("Change", () => {
  it("shows up arrow and + sign for positive values", () => {
    render(<Change v={3.5} />);
    expect(screen.getByText(/▲/)).toBeInTheDocument();
    expect(screen.getByText(/\+3\.5%/)).toBeInTheDocument();
  });

  it("shows down arrow for negative values", () => {
    render(<Change v={-2} />);
    expect(screen.getByText(/▼/)).toBeInTheDocument();
    expect(screen.getByText(/-2%/)).toBeInTheDocument();
  });

  it("hides arrow when arrow=false", () => {
    render(<Change v={5} arrow={false} />);
    expect(screen.queryByText(/▲/)).not.toBeInTheDocument();
  });

  it("uses the tag class based on direction", () => {
    const { container: c1 } = render(<Change v={1} />);
    expect(c1.querySelector(".tag.up")).toBeTruthy();

    const { container: c2 } = render(<Change v={-1} />);
    expect(c2.querySelector(".tag.down")).toBeTruthy();
  });
});
