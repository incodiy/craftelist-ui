"use client";

import { WifiOff } from "lucide-react";

export interface OfflineStatusBannerProps {
  isOffline: boolean;
  pendingCount?: number;
}

export function OfflineStatusBanner({ isOffline, pendingCount = 0 }: OfflineStatusBannerProps) {
  if (!isOffline && pendingCount <= 0) {
    return null;
  }
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-center justify-between gap-3 rounded-xl border border-[var(--warning)] bg-[var(--warning-bg)] px-4 py-2 text-sm text-[var(--warning)]"
    >
      <span className="inline-flex items-center gap-2 font-semibold">
        <WifiOff className="h-4 w-4" aria-hidden="true" />
        {isOffline ? "Mode Offline Aktif" : "Sinkronisasi Antrean Berjalan"}
      </span>
      <span className="font-mono tabular-nums text-xs">
        {pendingCount} transaksi antre
      </span>
    </div>
  );
}
