"use client";

import { useState } from "react";
import { Box, CakeSlice, FlaskConical, Wheat } from "lucide-react";

export interface ItemThumbnailProps {
  src?: string | null;
  alt: string;
  itemType?: string | null;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_CLASS: Record<NonNullable<ItemThumbnailProps["size"]>, string> = {
  sm: "h-8 w-8 rounded-lg",
  md: "h-10 w-10 rounded-xl",
  lg: "h-14 w-14 rounded-2xl",
};

const ICON_CLASS: Record<NonNullable<ItemThumbnailProps["size"]>, string> = {
  sm: "h-4 w-4",
  md: "h-5 w-5",
  lg: "h-6 w-6",
};

function getTypeStyle(itemType?: string | null): {
  bg: string;
  fg: string;
  kind: "raw" | "pack" | "sub" | "fg";
} {
  switch ((itemType ?? "").toUpperCase()) {
    case "PACKAGING":
      return { bg: "bg-sky-500/12 border-sky-500/25", fg: "text-sky-400", kind: "pack" };
    case "SUB_RECIPE":
      return { bg: "bg-amber-500/12 border-amber-500/25", fg: "text-amber-400", kind: "sub" };
    case "FINISHED_GOOD":
      return { bg: "bg-emerald-500/12 border-emerald-500/25", fg: "text-emerald-400", kind: "fg" };
    default:
      return { bg: "bg-[var(--primary)]/12 border-[var(--primary)]/25", fg: "text-[var(--primary)]", kind: "raw" };
  }
}

/**
 * Displays a real product/ingredient image from `public_media_assets`, or falls back
 * honestly to a clean type-coded icon badge (zero broken <img> or fake stock photos).
 */
export function ItemThumbnail({
  src,
  alt,
  itemType,
  size = "md",
  className = "",
}: ItemThumbnailProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const style = getTypeStyle(itemType);
  const sizeCls = SIZE_CLASS[size];
  const iconCls = ICON_CLASS[size];

  if (src && !imgFailed) {
    return (
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onError={() => setImgFailed(true)}
        className={`${sizeCls} shrink-0 border border-[var(--border)] bg-[var(--surface-elevated)] object-cover ${className}`}
      />
    );
  }

  return (
    <div
      aria-label={alt}
      title={`${alt} (belum ada foto)`}
      className={`inline-flex ${sizeCls} shrink-0 items-center justify-center border ${style.bg} ${style.fg} ${className}`}
    >
      {style.kind === "pack" ? (
        <Box className={iconCls} aria-hidden="true" />
      ) : style.kind === "sub" ? (
        <FlaskConical className={iconCls} aria-hidden="true" />
      ) : style.kind === "fg" ? (
        <CakeSlice className={iconCls} aria-hidden="true" />
      ) : (
        <Wheat className={iconCls} aria-hidden="true" />
      )}
    </div>
  );
}
