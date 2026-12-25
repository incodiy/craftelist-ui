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
 * Keeps all enterprise table features (Grouping, Bulk Select, Keyboard Shortcuts)
 * enabled per tier configuration.
 */
export function CraftTable<T extends Record<string, unknown>>({
  tier,
  ...props
}: CraftTableProps<T>) {
  const resolvedTier = readCavaTier("NEXT_PUBLIC_CAVABLE_TIER", tier);
  return <CavableTable<T> {...props} tier={resolvedTier} />;
}

export {
  CavableStatusPill as CraftStatusPill,
  CavableEmptyState as CraftTableEmptyState,
  CavablePagination as CraftPagination,
  CavableToolbar as CraftTableToolbar,
  CavableBatchActionBar as CraftBatchActionBar,
  useCavableTable,
} from "@incodiy/cavable";
