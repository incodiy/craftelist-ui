"use client";

import type { ReactNode } from "react";

export type StatCardTone = "neutral" | "primary" | "success" | "warning" | "info" | "danger";

const ICON_TONE: Record<StatCardTone, string> = {
  neutral: "bg-[var(--surface-elevated)] text-[var(--text)]",
  primary: "bg-[var(--primary)]/12 text-[var(--primary)]",
  success: "bg-[var(--success-bg)] text-[var(--success-fg)]",
  warning: "bg-[var(--warning-bg)] text-[var(--warning-fg)]",
  info: "bg-[var(--info-bg)] text-[var(--info-fg)]",
  danger: "bg-[var(--danger-bg)] text-[var(--danger-fg)]",
};

const VALUE_TONE: Record<StatCardTone, string> = {
  neutral: "text-[var(--text)]",
  primary: "text-[var(--primary)]",
  success: "text-[var(--success-fg)]",
  warning: "text-[var(--warning-fg)]",
  info: "text-[var(--info-fg)]",
  danger: "text-[var(--danger-fg)]",
};

export interface StatCardProps {
  label: string;
  value: string | number;
  subtitle?: string;
  icon?: ReactNode;
  tone?: StatCardTone;
  active?: boolean;
  loading?: boolean;
  onClick?: () => void;
  className?: string;
}

export function StatCard({
  label,
  value,
  subtitle,
  icon,
  tone = "neutral",
  active = false,
  loading = false,
  onClick,
  className = "",
}: StatCardProps) {
  const interactive = typeof onClick === "function";
  const baseClass = [
    "group relative flex w-full flex-col justify-between rounded-2xl border bg-[var(--surface)] p-4 text-left transition-all duration-150",
    "shadow-[0_1px_2px_rgba(35,23,18,0.04),0_4px_12px_rgba(35,23,18,0.03)]",
    active
      ? "border-[var(--primary)] ring-2 ring-[var(--primary)]/25"
      : "border-[var(--border)]",
    interactive
      ? "cursor-pointer hover:-translate-y-0.5 hover:border-[var(--primary)]/50 hover:shadow-[0_8px_24px_rgba(35,23,18,0.08)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
      : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const content = (
    <>
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-semibold text-[var(--text-muted)]">{label}</p>
        {icon ? (
          <span
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-transform duration-150 ${
              interactive ? "group-hover:scale-105" : ""
            } ${ICON_TONE[tone]}`}
            aria-hidden="true"
          >
            {icon}
          </span>
        ) : null}
      </div>
      <div className="mt-2.5">
        {loading ? (
          <div className="h-7 w-24 animate-pulse rounded-lg bg-[var(--surface-elevated)]" />
        ) : (
          <p className={`font-mono text-2xl font-bold tracking-tight tabular-nums ${VALUE_TONE[tone]}`}>
            {value}
          </p>
        )}
        {subtitle ? (
          <p className="mt-1 text-[11px] font-medium text-[var(--text-muted)]">{subtitle}</p>
        ) : null}
      </div>
    </>
  );

  if (interactive) {
    return (
      <button type="button" onClick={onClick} aria-pressed={active} className={baseClass}>
        {content}
      </button>
    );
  }

  return <div className={baseClass}>{content}</div>;
}
