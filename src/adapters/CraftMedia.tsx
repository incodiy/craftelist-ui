"use client";

import { useMemo, useState } from "react";
import {
  CavadiaProvider,
  FileUploadZone,
  MediaAssetManager,
  type CavadiaConfig,
  type MediaAssetManagerProps,
  type MediaItem,
} from "@incodiy/cavadia";
import { ImageOff, RefreshCw, Trash2 } from "lucide-react";
import { readCavaTier, type CavaPackageTier } from "./env";

export type CraftMediaVisibility = "public_media_assets" | "private_assets";

export type CraftMediaProps = MediaAssetManagerProps & {
  visibility: CraftMediaVisibility;
  tier?: CavaPackageTier;
};

export interface CraftMediaUploadResult {
  id: string;
  url: string;
  title?: string;
  mimeType?: string;
  sizeBytes?: number;
}

export interface CraftSingleImageUploadProps {
  visibility: CraftMediaVisibility;
  tier?: CavaPackageTier;
  valueUrl?: string | null;
  valueLabel?: string;
  helperText?: string;
  maxFileSizeMB?: number;
  allowedMimeTypes?: string[];
  disabled?: boolean;
  onUpload: (
    file: File,
    onProgress?: (percent: number) => void,
  ) => Promise<CraftMediaUploadResult>;
  onUploaded: (result: CraftMediaUploadResult) => void;
  onRemove?: () => void;
}

const DEFAULT_IMAGE_MIMES = ["image/jpeg", "image/png", "image/webp"];

/**
 * Thin adapter wrapping @incodiy/cavadia CavadiaProvider with enterprise default tier (ADR-019).
 */
export function CraftMediaProvider({
  config,
  tier,
  children,
}: {
  config?: CavadiaConfig;
  tier?: CavaPackageTier;
  children: React.ReactNode;
}) {
  const resolvedTier = readCavaTier("NEXT_PUBLIC_CAVADIA_TIER", tier);
  const mergedConfig = useMemo<CavadiaConfig>(
    () => ({
      ...config,
      tier: resolvedTier,
      locale: config?.locale ?? "id",
    }),
    [config, resolvedTier],
  );
  return <CavadiaProvider config={mergedConfig}>{children}</CavadiaProvider>;
}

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

/**
 * Reusable single-image upload field powered by @incodiy/cavadia FileUploadZone (ADR-019).
 * Handles preview, honest broken-image fallback, replace flow, and explicit removal.
 */
export function CraftSingleImageUpload({
  visibility,
  tier,
  valueUrl,
  valueLabel = "Foto",
  helperText = "Format JPEG, PNG, atau WebP (maks. 5 MB).",
  maxFileSizeMB = 5,
  allowedMimeTypes = DEFAULT_IMAGE_MIMES,
  disabled = false,
  onUpload,
  onUploaded,
  onRemove,
}: CraftSingleImageUploadProps) {
  const resolvedTier = readCavaTier("NEXT_PUBLIC_CAVADIA_TIER", tier);
  const [replacing, setReplacing] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const cavadiaConfig = useMemo<CavadiaConfig>(
    () => ({
      tier: resolvedTier,
      locale: "id",
      maxFileSizeMB,
      allowedMimeTypes,
      autoConvertToWebP: false,
      customLocales: {
        id: {
          dropzoneTitle: "Seret foto ke sini atau klik untuk memilih",
          dropzoneSubtitle: helperText,
          browseFiles: "Pilih Foto",
          uploading: "Mengunggah foto...",
          uploadSuccess: "Foto berhasil diunggah.",
          uploadFailed: "Gagal mengunggah foto. Silakan coba lagi.",
        },
      },
      customUpload: async (file, onProgress) => {
        const res = await onUpload(file, onProgress);
        const item: MediaItem = {
          id: res.id,
          url: res.url,
          title: res.title ?? file.name,
          mimeType: res.mimeType ?? file.type,
          sizeBytes: res.sizeBytes ?? file.size,
        };
        return { success: true, item };
      },
    }),
    [allowedMimeTypes, helperText, maxFileSizeMB, onUpload, resolvedTier],
  );

  const showPreview = Boolean(valueUrl) && !replacing;

  return (
    <div
      data-media-visibility={visibility}
      data-media-tier={resolvedTier}
      className="space-y-3"
    >
      {showPreview && valueUrl ? (
        <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)]/60 p-3.5">
          {imgFailed ? (
            <div className="flex h-24 w-24 shrink-0 flex-col items-center justify-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)]">
              <ImageOff className="h-5 w-5" aria-hidden="true" />
              <span className="text-[10px]">Pratinjau gagal</span>
            </div>
          ) : (
            <img
              src={valueUrl}
              alt={valueLabel}
              onError={() => setImgFailed(true)}
              className="h-24 w-24 shrink-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] object-cover"
            />
          )}
          <div className="min-w-0 flex-1 space-y-2">
            <p className="truncate text-xs font-semibold text-[var(--text)]">{valueLabel}</p>
            <p className="text-[11px] text-[var(--text-muted)]">{helperText}</p>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={disabled}
                onClick={() => {
                  setImgFailed(false);
                  setReplacing(true);
                }}
                className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-semibold text-[var(--text)] transition hover:border-[var(--primary)]/50 hover:text-[var(--primary)] disabled:opacity-50"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                Ganti Foto
              </button>
              {onRemove ? (
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => {
                    setImgFailed(false);
                    setReplacing(false);
                    onRemove();
                  }}
                  className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--danger)]/35 bg-[var(--danger-bg)]/40 px-3 text-xs font-semibold text-[var(--danger-fg)] transition hover:bg-[var(--danger-bg)]/80 disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Hapus Foto
                </button>
              ) : null}
            </div>
          </div>
        </div>
      ) : (
        <div className={disabled ? "pointer-events-none opacity-60" : ""}>
          <CavadiaProvider config={cavadiaConfig}>
            <FileUploadZone
              multiple={false}
              maxFileSizeMB={maxFileSizeMB}
              allowedMimeTypes={allowedMimeTypes}
              onSuccess={(item) => {
                setImgFailed(false);
                setReplacing(false);
                onUploaded({
                  id: item.id,
                  url: item.url,
                  title: item.title,
                  mimeType: item.mimeType,
                  sizeBytes: item.sizeBytes,
                });
              }}
            />
          </CavadiaProvider>
          {replacing && valueUrl ? (
            <button
              type="button"
              onClick={() => setReplacing(false)}
              className="mt-2 inline-flex min-h-8 cursor-pointer items-center rounded-lg border border-[var(--border)] px-3 text-xs font-semibold text-[var(--text-muted)] transition hover:text-[var(--text)]"
            >
              Batal Ganti
            </button>
          ) : null}
        </div>
      )}
    </div>
  );
}

export {
  FileUploadZone as CraftFileUploadZone,
  MediaPickerModal as CraftMediaPickerModal,
  MediaCard as CraftMediaCard,
  ImageStudioModal as CraftImageStudioModal,
} from "@incodiy/cavadia";
