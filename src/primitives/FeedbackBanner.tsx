"use client";

import type { ReactNode } from "react";
import { X } from "./icons";

export type FeedbackState = { kind: "success" | "error"; text: string } | null;

export interface FeedbackBannerProps {
  feedback: FeedbackState;
  onDismiss?: () => void;
  className?: string;
}

/**
 * Accessible dismissible status/error feedback banner using semantic theme tokens
 * safe across both Light and Dark modes (WCAG compliant).
 */
export function FeedbackBanner({ feedback, onDismiss, className = "" }: FeedbackBannerProps) {
  if (!feedback) return null;
  const isError = feedback.kind === "error";
  return (
    <div
      role={isError ? "alert" : "status"}
      className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs font-medium ${
        isError
          ? "border-[var(--danger)]/40 bg-[var(--danger-bg)]/50 text-[var(--danger-fg)]"
          : "border-[var(--success)]/40 bg-[var(--success-bg)]/50 text-[var(--success-fg)]"
      } ${className}`.trim()}
    >
      <span>{feedback.text}</span>
      {onDismiss ? (
        <button
          type="button"
          aria-label="Tutup pesan"
          onClick={onDismiss}
          className="cursor-pointer opacity-75 transition hover:opacity-100"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}

export type NoticeTone = "info" | "warning" | "danger" | "success";

const NOTICE_CLASSES: Record<NoticeTone, string> = {
  info: "border-[var(--info)]/35 bg-[var(--info-bg)]/55 text-[var(--info-fg)]",
  warning: "border-[var(--warning)]/40 bg-[var(--warning-bg)]/60 text-[var(--warning-fg)]",
  danger: "border-[var(--danger)]/40 bg-[var(--danger-bg)]/55 text-[var(--danger-fg)]",
  success: "border-[var(--success)]/40 bg-[var(--success-bg)]/55 text-[var(--success-fg)]",
};

export interface NoticeCalloutProps {
  tone?: NoticeTone;
  icon?: ReactNode;
  title?: string;
  children: ReactNode;
  role?: "alert" | "status" | "note";
  className?: string;
}

/**
 * Inline contextual notice/callout (e.g. Production warning, unsaved changes,
 * read-only mode, or info hints) backed strictly by semantic CSS variables.
 */
export function NoticeCallout({
  tone = "info",
  icon,
  title,
  children,
  role,
  className = "",
}: NoticeCalloutProps) {
  return (
    <div
      role={role}
      className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs ${NOTICE_CLASSES[tone]} ${className}`.trim()}
    >
      {icon ? <span className="mt-0.5 shrink-0">{icon}</span> : null}
      <div className="min-w-0 flex-1 space-y-0.5">
        {title ? <p className="font-bold">{title}</p> : null}
        <div className={title ? "text-[11px] opacity-95" : ""}>{children}</div>
      </div>
    </div>
  );
}
