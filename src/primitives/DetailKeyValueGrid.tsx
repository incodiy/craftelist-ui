"use client";

import type { ReactNode } from "react";

export interface DetailKeyValueItem {
  label: string;
  value: ReactNode;
  mono?: boolean;
  fullWidth?: boolean;
}

export interface DetailKeyValueGridProps {
  items: DetailKeyValueItem[];
  columns?: 1 | 2 | 3;
}

/**
 * DRY responsive key-value metadata grid for use inside DetailDrawer.
 * Renders honest "—" placeholders when values are null/undefined/empty.
 */
export function DetailKeyValueGrid({ items, columns = 2 }: DetailKeyValueGridProps) {
  const gridCols =
    columns === 1
      ? "grid-cols-1"
      : columns === 3
        ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
        : "grid-cols-1 sm:grid-cols-2";

  return (
    <dl className={`grid gap-2.5 text-xs ${gridCols}`}>
      {items.map((item) => {
        const isEmpty =
          item.value === null ||
          item.value === undefined ||
          (typeof item.value === "string" && item.value.trim() === "");
        const spanClass = item.fullWidth
          ? columns === 3
            ? "sm:col-span-2 lg:col-span-3"
            : columns === 2
              ? "sm:col-span-2"
              : ""
          : "";
        return (
          <div
            key={item.label}
            className={`rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)]/45 p-3 ${spanClass}`}
          >
            <dt className="text-[11px] font-medium text-[var(--text-muted)]">{item.label}</dt>
            <dd
              className={`mt-1 break-words font-semibold text-[var(--text)] ${
                item.mono ? "font-mono tabular-nums" : ""
              }`}
            >
              {isEmpty ? <span className="font-normal text-[var(--text-muted)]">—</span> : item.value}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
