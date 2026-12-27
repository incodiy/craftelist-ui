"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import {
  CavadiaBarcodeScanner,
  PdfViewerModal,
  convertImageToWebP,
  stripImageExif,
  type PdfViewerModalProps,
} from "@incodiy/cavadia";
import { X } from "lucide-react";
import { readCavaTier, type CavaPackageTier } from "./env";

export interface PrepareUploadImageOptions {
  /** Strip sensitive camera EXIF/GPS tags before upload (default true, UU PDP). */
  stripExif?: boolean;
  /** Convert JPEG/PNG to WebP client-side (default true; set false for STATIC_QRIS). */
  optimizeWebP?: boolean;
  /** WebP quality 0.1–1.0 (default 0.86). */
  webpQuality?: number;
}

/**
 * Prepares a raster image before uploading to presigned S3/MinIO:
 * 1) Strips EXIF/GPS metadata via `@incodiy/cavadia` `stripImageExif`
 * 2) Optionally converts JPEG/PNG to smaller WebP via `convertImageToWebP`
 */
export async function prepareUploadImage(
  file: File,
  opts: PrepareUploadImageOptions = {},
): Promise<File> {
  const { stripExif = true, optimizeWebP = true, webpQuality = 0.86 } = opts;
  const mime = (file.type || "").toLowerCase();
  if (!mime.startsWith("image/") || mime.includes("svg") || mime.includes("gif")) {
    return file;
  }

  let processed = file;
  if (stripExif) {
    processed = await stripImageExif(processed, optimizeWebP ? 0.94 : 0.96);
  }

  if (optimizeWebP && processed.type !== "image/webp") {
    try {
      const converted = await convertImageToWebP(processed, webpQuality);
      if (converted && converted.size > 0 && converted.size <= processed.size * 1.15) {
        const nextName = processed.name.replace(/\.[^.]+$/, "") + ".webp";
        processed = new File([converted], nextName, {
          type: "image/webp",
          lastModified: Date.now(),
        });
      }
    } catch {
      // Keep EXIF-stripped raster file if WebP encoder is unavailable in browser.
    }
  }

  return processed;
}

export interface CraftBarcodeScannerModalProps {
  open: boolean;
  onClose: () => void;
  onScan: (code: string) => void;
  title?: string;
  tier?: CavaPackageTier;
}

/**
 * Centered blurred modal wrapping `@incodiy/cavadia` `CavadiaBarcodeScanner`
 * (camera viewfinder, file upload decode, and URL decode with beep/haptic feedback).
 */
export function CraftBarcodeScannerModal({
  open,
  onClose,
  onScan,
  title = "Scan Barcode / QR Code",
  tier,
}: CraftBarcodeScannerModalProps) {
  const resolvedTier = readCavaTier("NEXT_PUBLIC_CAVADIA_TIER", tier);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
      className="fixed inset-0 z-[1000005] flex items-center justify-center bg-black/65 p-4 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-3">
          <h3 className="text-sm font-bold text-[var(--text)]">{title}</h3>
          <button
            type="button"
            aria-label="Tutup pemindai barcode"
            onClick={onClose}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[var(--border)] text-[var(--text-muted)] transition hover:border-[var(--primary)] hover:text-[var(--text)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <div className="p-3">
          <CavadiaBarcodeScanner
            config={{ enableBarcodeScanner: resolvedTier === "enterprise" || true }}
            language="id"
            enableBeep
            enableVibrate
            enableCamera
            enableFileUpload
            enableUrlInput={false}
            defaultMode="camera"
            onScan={(result) => {
              const raw = typeof result === "string" ? result : result?.rawValue;
              if (raw && raw.trim()) {
                onScan(raw.trim());
                onClose();
              }
            }}
          />
        </div>
      </div>
    </div>,
    document.body,
  );
}

/**
 * Thin adapter wrapping `@incodiy/cavadia` `PdfViewerModal` for private signed PDFs & proofs.
 */
export function CraftPdfViewerModal(props: PdfViewerModalProps) {
  return <PdfViewerModal locale="id" {...props} />;
}
