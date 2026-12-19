"use client";

import {
  Cavator,
  type CavatorProps,
  type CavatorTier,
} from "@incodiy/cavator";
import { SafeRichHtml, sanitizeRichHtml } from "../security/sanitizeHtml";
import { readCavaTier } from "./env";

export type CraftEditorProps = CavatorProps & {
  tier?: CavatorTier;
};

/**
 * Thin adapter wrapping @incodiy/cavator with paired DOMPurify sanitization (ADR-019).
 */
export function CraftEditor({ tier, ...props }: CraftEditorProps) {
  const resolvedTier = readCavaTier("NEXT_PUBLIC_CAVATOR_TIER", tier);
  return (
    <div data-editor-tier={resolvedTier}>
      <Cavator {...props} />
    </div>
  );
}

export { SafeRichHtml, sanitizeRichHtml };
export { CavatorShell as CraftEditorShell, resolveCavatorFeatures } from "@incodiy/cavator";
