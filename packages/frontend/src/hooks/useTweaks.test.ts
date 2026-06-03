import { describe, it, expect } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useTweaks } from "./useTweaks";
import type { TweakValues } from "../types";

const defaults: TweakValues = {
  accent: "#4d8dff",
  uiFont: "IBM Plex Sans",
  dataFont: "IBM Plex Mono",
  density: "regular",
  compareLayout: "side",
  watchStyle: "card",
  alertFlow: "modal",
  showSparks: true,
};

describe("useTweaks", () => {
  it("initialises with defaults", () => {
    const { result } = renderHook(() => useTweaks(defaults));
    expect(result.current[0]).toEqual(defaults);
  });

  it("updates a single key without affecting others", () => {
    const { result } = renderHook(() => useTweaks(defaults));
    act(() => result.current[1]("accent", "#2dd4bf"));
    expect(result.current[0].accent).toBe("#2dd4bf");
    expect(result.current[0].density).toBe("regular");
  });

  it("updates boolean keys correctly", () => {
    const { result } = renderHook(() => useTweaks(defaults));
    act(() => result.current[1]("showSparks", false));
    expect(result.current[0].showSparks).toBe(false);
  });
});
