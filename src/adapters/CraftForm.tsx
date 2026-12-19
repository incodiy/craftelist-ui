"use client";

import {
  CavaForm,
  type CavaFormProps,
  type CavaFormTier,
} from "@incodiy/cavaform";
import { readCavaTier } from "./env";

export type CraftFormProps = CavaFormProps & {
  tier?: CavaFormTier;
};

/**
 * Thin adapter wrapping @incodiy/cavaform for Craftelist CRUD forms & wizards (ADR-019).
 */
export function CraftForm({ tier, ...props }: CraftFormProps) {
  const resolvedTier = readCavaTier("NEXT_PUBLIC_CAVAFORM_TIER", tier);
  return (
    <div data-form-tier={resolvedTier}>
      <CavaForm {...props} />
    </div>
  );
}

export {
  CavaFormWizard as CraftFormWizard,
  DraftRecoveryBanner as CraftDraftRecoveryBanner,
  resolveCavaFormFeatures,
} from "@incodiy/cavaform";
