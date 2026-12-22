"use client";

import {
  MediaAssetManager,
  type MediaAssetManagerProps,
} from "@incodiy/cavadia";
import { readCavaTier, type CavaPackageTier } from "./env";

export type CraftMediaVisibility = "public_media_assets" | "private_assets";

export type CraftMediaProps = MediaAssetManagerProps & {
  visibility: CraftMediaVisibility;
  tier?: CavaPackageTier;
};

/**
 * Thin adapter wrapping @incodiy/cavadia separating public CDN vs private signed assets (ADR-019).
 */
export function CraftMedia({ visibility, tier, ...props }: CraftMediaProps) {
  const resolvedTier = readCavaTier("NEXT_PUBLIC_CAVADIA_TIER", tier);
  return (
    <div data-media-visibility={visibility} data-media-tier={resolvedTier}>
      <MediaAssetManager {...props} />
    </div>
  );
}

export {
  FileUploadZone as CraftFileUploadZone,
  MediaPickerModal as CraftMediaPickerModal,
  MediaCard as CraftMediaCard,
  ImageStudioModal as CraftImageStudioModal,
} from "@incodiy/cavadia";
