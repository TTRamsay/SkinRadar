import { useState, useCallback } from "react";
import type { TweakValues } from "../types";

export function useTweaks(defaults: TweakValues): [TweakValues, (key: keyof TweakValues, value: TweakValues[keyof TweakValues]) => void] {
  const [values, setValues] = useState<TweakValues>(defaults);

  const setTweak = useCallback(<K extends keyof TweakValues>(key: K, value: TweakValues[K]) => {
    setValues((prev) => ({ ...prev, [key]: value }));
  }, []);

  return [values, setTweak];
}
