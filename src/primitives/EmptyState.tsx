"use client";

import type { ReactNode } from "react";
import { ActionButton } from "./ActionButton";

export interface EmptyStateProps {
  title: string;
  description: string;
  icon?: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  title,
  description,
  icon,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-6 py-10 text-center">
      {icon ? <div className="mb-3 text-[var(--text-muted)]">{icon}</div> : null}
      <h3 className="text-base font-semibold text-[var(--text)]">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-[var(--text-muted)]">{description}</p>
      {actionLabel && onAction ? (
        <ActionButton className="mt-4" onClick={onAction}>
          {actionLabel}
        </ActionButton>
      ) : null}
    </div>
  );
}
