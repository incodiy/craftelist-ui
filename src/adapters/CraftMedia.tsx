"use client";

import { useMemo, useState } from "react";
import {
  CavadiaProvider,
  FileUploadZone,
  ImageStudioModal,
  MediaAssetManager,
  type CavadiaConfig,
  type MediaAssetManagerProps,
  type MediaItem,
} from "@incodiy/cavadia";
import { Crop, ImageOff, RefreshCw, Trash2 } from "lucide-react";
import { readCavaTier, type CavaPackageTier } from "./env";
import { prepareUploadImage } from "./CraftMediaExtras";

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
  /** Subtitle shown below dropzone title. Do NOT include "(maks. X MB)" — Cavadia appends it automatically. */
  helperText?: string;
  maxFileSizeMB?: number;
  allowedMimeTypes?: string[];
  disabled?: boolean;
  /** Strip EXIF/GPS metadata client-side before upload (default true, UU PDP). */
  stripExif?: boolean;
  /** Convert JPEG/PNG to WebP client-side (default true; set false for STATIC_QRIS). */
  optimizeWebP?: boolean;
  /** Enable Image Studio crop/rotate/adjustments/watermark modal on preview (default true). */
  enableImageStudio?: boolean;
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
 * Reusable single-image upload field powered by @incodiy/cavadia FileUploadZone + ImageStudioModal (ADR-019).
 * Includes EXIF/GPS stripping, optional WebP compression, preview, honest broken-image fallback,
 * crop/edit studio, replace flow, and explicit removal.
 */
export function CraftSingleImageUpload({
  visibility,
  tier,
  valueUrl,
  valueLabel = "Foto",
  helperText = "Format JPEG, PNG, atau WebP.",
  maxFileSizeMB = 5,
  allowedMimeTypes = DEFAULT_IMAGE_MIMES,
  disabled = false,
  stripExif = true,
  optimizeWebP = true,
  enableImageStudio = true,
  onUpload,
  onUploaded,
  onRemove,
}: CraftSingleImageUploadProps) {
  const resolvedTier = readCavaTier("NEXT_PUBLIC_CAVADIA_TIER", tier);
  const [replacing, setReplacing] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const [studioOpen, setStudioOpen] = useState(false);
  const [studioErr, setStudioErr] = useState<string | null>(null);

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
        const prepared = await prepareUploadImage(file, { stripExif, optimizeWebP });
        const res = await onUpload(prepared, onProgress);
        const item: MediaItem = {
          id: res.id,
          url: res.url,
          title: res.title ?? prepared.name,
          mimeType: res.mimeType ?? prepared.type,
          sizeBytes: res.sizeBytes ?? prepared.size,
        };
        return { success: true, item };
      },
    }),
    [allowedMimeTypes, helperText, maxFileSizeMB, onUpload, optimizeWebP, resolvedTier, stripExif],
  );

  const showPreview = Boolean(valueUrl) && !replacing;

  async function handleStudioSave(blob: Blob) {
    setStudioErr(null);
    try {
      const mime = blob.type || (optimizeWebP ? "image/webp" : "image/png");
      const ext = mime.includes("webp") ? "webp" : mime.includes("png") ? "png" : "jpg";
      const safeName = `${(valueLabel || "image").toLowerCase().replace(/[^a-z0-9]+/g, "-")}-edited.${ext}`;
      const editedFile = new File([blob], safeName, { type: mime, lastModified: Date.now() });
      const prepared = await prepareUploadImage(editedFile, { stripExif: true, optimizeWebP });
      const res = await onUpload(prepared);
      setImgFailed(false);
      setStudioOpen(false);
      onUploaded(res);
    } catch (err) {
      setStudioErr(
        err instanceof Error ? err.message : "Gagal menyimpan hasil edit gambar.",
      );
      throw err;
    }
  }

  return (
    <div
      data-media-visibility={visibility}
      data-media-tier={resolvedTier}
      className="space-y-3"
    >
      {showPreview && valueUrl ? (
        <div className="space-y-2">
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
                {enableImageStudio && !imgFailed ? (
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => {
                      setStudioErr(null);
                      setStudioOpen(true);
                    }}
                    className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-semibold text-[var(--text)] transition hover:border-[var(--primary)]/50 hover:text-[var(--primary)] disabled:opacity-50"
                  >
                    <Crop className="h-3.5 w-3.5" aria-hidden="true" />
                    Edit / Crop
                  </button>
                ) : null}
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
          {studioErr ? (
            <p role="alert" className="text-xs font-medium text-[var(--danger-fg)]">
              {studioErr}
            </p>
          ) : null}
          {enableImageStudio ? (
            <ImageStudioModal
              open={studioOpen}
              imageUrl={valueUrl}
              imageTitle={valueLabel}
              locale="id"
              onOpenChange={setStudioOpen}
              onSaveModified={async (blob) => {
                await handleStudioSave(blob);
              }}
            />
          ) : null}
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
  CraftBarcodeScannerModal,
  CraftPdfViewerModal,
  prepareUploadImage,
  type CraftBarcodeScannerModalProps,
  type PrepareUploadImageOptions,
} from "./CraftMediaExtras";

export {
  AssetUsageModal as CraftAssetUsageModal,
  AssetVersionModal as CraftAssetVersionModal,
  AudioPlayerCard as CraftAudioPlayerCard,
  BulkActionBar as CraftBulkActionBar,
  FileUploadZone as CraftFileUploadZone,
  MediaPickerModal as CraftMediaPickerModal,
  MultiImageGallery as CraftMultiImageGallery,
  MediaCard as CraftMediaCard,
  ImageStudioModal as CraftImageStudioModal,
  VideoPosterModal as CraftVideoPosterModal,
  downloadBatchAsZip,
  parseDocxContent,
  recolorSvg,
  sanitizeSvg,
  stripImageExif,
  convertImageToWebP,
  computeFileSha256,
  applyWatermark,
} from "@incodiy/cavadia";
