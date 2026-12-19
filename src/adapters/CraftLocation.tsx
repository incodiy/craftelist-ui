"use client";

import {
  LocationPicker,
  type LocationPickerProps,
  type CavalocTier,
} from "@incodiy/cavaloc";
import { readCavaTier } from "./env";

export type CraftLocationProps = LocationPickerProps & {
  tier?: CavalocTier;
};

/**
 * Thin adapter wrapping @incodiy/cavaloc for outlet GPS & delivery geofence picking (ADR-019).
 */
export function CraftLocation({ tier, ...props }: CraftLocationProps) {
  const resolvedTier = readCavaTier("NEXT_PUBLIC_CAVALOC_TIER", tier);
  return (
    <div data-location-tier={resolvedTier}>
      <LocationPicker {...props} />
    </div>
  );
}

export {
  MapCanvas as CraftMapCanvas,
  AreaBuilderPanel as CraftAreaBuilderPanel,
  GeofenceValidator as CraftGeofenceValidator,
  resolveCavalocFeatures,
} from "@incodiy/cavaloc";
