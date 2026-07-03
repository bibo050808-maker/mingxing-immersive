import { useMemo, useState } from "react";
import type { EffectsTier } from "../content/types";

function canUseWebGl2(): boolean {
  if (typeof document === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2"));
  } catch {
    return false;
  }
}

export function detectEffectsTier(): EffectsTier {
  if (typeof window === "undefined" || typeof navigator === "undefined") {
    return "static";
  }
  if (navigator.userAgent.includes("jsdom")) return "static";
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
    return "static";
  }
  if (!canUseWebGl2()) return "static";

  const hardware = navigator as Navigator & { deviceMemory?: number };
  if (
    (hardware.deviceMemory && hardware.deviceMemory <= 4) ||
    navigator.hardwareConcurrency <= 4
  ) {
    return "reduced";
  }
  return "cinematic";
}

export function useEffectsTier(): [
  EffectsTier,
  (tier: EffectsTier | null) => void,
] {
  const detected = useMemo(detectEffectsTier, []);
  const [override, setOverride] = useState<EffectsTier | null>(null);
  return [override ?? detected, setOverride];
}
