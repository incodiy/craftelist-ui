"use client";

import {
  CavaInsProvider,
  type CavaInsProviderProps,
} from "@incodiy/cavains";
import { readCavaTier, type CavaPackageTier } from "./env";

export type CraftInspectorProps = CavaInsProviderProps & {
  tier?: CavaPackageTier;
};

/**
 * Thin adapter wrapping @incodiy/cavains for HPP Simulator & Storefront live preview (ADR-019).
 */
export function CraftInspector({ tier, children, ...props }: CraftInspectorProps) {
  const resolvedTier = readCavaTier("NEXT_PUBLIC_CAVAINS_TIER", tier);
  return (
    <div data-inspector-tier={resolvedTier}>
      <CavaInsProvider {...props}>{children}</CavaInsProvider>
    </div>
  );
}

export {
  InspectTrigger as CraftInspectTrigger,
  InspectTarget as CraftInspectTarget,
  CavaInsOverlay as CraftInspectorOverlay,
  withCavaIns,
  useCavaIns,
} from "@incodiy/cavains";
