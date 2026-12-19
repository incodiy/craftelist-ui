"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";
import { ActionButton } from "./ActionButton";

export interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry: () => void;
  retryLabel?: string;
}

export function ErrorState({
  title = "Gagal memuat data",
  message,
  onRetry,
  retryLabel = "Coba Lagi",
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-2xl border border-[var(--danger)] bg-[var(--danger-bg)] px-6 py-8 text-center"
    >
      <AlertTriangle className="mb-2 h-6 w-6 text-[var(--danger)]" aria-hidden="true" />
      <h3 className="text-base font-semibold text-[var(--danger)]">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-[var(--text)]">{message}</p>
      <ActionButton className="mt-4" variant="secondary" onClick={onRetry}>
        <RotateCcw className="h-4 w-4" aria-hidden="true" />
        {retryLabel}
      </ActionButton>
    </div>
  );
}
