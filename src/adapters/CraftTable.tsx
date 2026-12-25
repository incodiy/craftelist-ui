"use client";

import {
  CavableTable,
  type CavableTableProps,
  type CavableTier,
} from "@incodiy/cavable";
import { readCavaTier } from "./env";

export type CraftTableProps<T extends Record<string, unknown>> = CavableTableProps<T> & {
  tier?: CavableTier;
};

/**
 * Thin adapter wrapping @incodiy/cavable for Craftelist data tables (ADR-019).
 * Keeps toolbars single-row inside split sticky layouts by defaulting unused
 * high-density controls (grouping, bulk-select, keyboard shortcuts modal) off;
 * callers can still opt in explicitly per table.
 */
export function CraftTable<T extends Record<string, unknown>>({
  tier,
  enableGrouping = false,
  enableBulkSelect = false,
  enableKeyboardShortcuts = false,
  ...props
}: CraftTableProps<T>) {
  const resolvedTier = readCavaTier("NEXT_PUBLIC_CAVABLE_TIER", tier);
  return (
    <CavableTable<T>
      {...props}
      tier={resolvedTier}
      enableGrouping={enableGrouping}
      enableBulkSelect={enableBulkSelect}
      enableKeyboardShortcuts={enableKeyboardShortcuts}
    />
  );
}

export {
  CavableStatusPill as CraftStatusPill,
  CavableEmptyState as CraftTableEmptyState,
  CavablePagination as CraftPagination,
  CavableToolbar as CraftTableToolbar,
  CavableBatchActionBar as CraftBatchActionBar,
  useCavableTable,
} from "@incodiy/cavable";
