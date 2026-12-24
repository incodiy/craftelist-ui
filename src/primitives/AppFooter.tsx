"use client";

import type { ReactNode } from "react";

export type ApiHealthState = "online" | "offline" | "checking";

export interface FooterLinkItem {
  label: string;
  href: string;
}

export interface AppFooterProps {
  appName: string;
  version?: string;
  apiStatus?: ApiHealthState;
  links?: FooterLinkItem[];
  renderLink?: (item: FooterLinkItem, className: string) => ReactNode;
}

const STATUS_META: Record<ApiHealthState, { label: string; dot: string; text: string }> = {
  online: { label: "API Online", dot: "bg-[var(--success)]", text: "text-[var(--success-fg)]" },
  offline: { label: "API Offline", dot: "bg-[var(--danger)]", text: "text-[var(--danger-fg)]" },
  checking: { label: "Memeriksa API", dot: "bg-[var(--warning)] animate-pulse", text: "text-[var(--warning-fg)]" },
};

export function AppFooter({
  appName,
  version,
  apiStatus = "checking",
  links = [],
  renderLink,
}: AppFooterProps) {
  const year = new Date().getFullYear();
  const status = STATUS_META[apiStatus];
  const linkClass = "text-xs font-medium text-[var(--text-muted)] transition hover:text-[var(--text)]";

  return (
    <footer className="mt-auto flex min-h-[52px] shrink-0 items-center border-t border-[var(--border)] bg-[var(--surface)]/80 px-[clamp(1rem,2.5vw,3rem)] py-2.5">
      <div className="mx-auto flex w-full max-w-[1920px] flex-col items-start justify-between gap-2 text-xs text-[var(--text-muted)] sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="font-semibold text-[var(--text)]">{appName}</span>
          {version ? (
            <span className="rounded-md bg-[var(--surface-elevated)] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--text-muted)]">
              v{version}
            </span>
          ) : null}
          <span className="hidden sm:inline">&copy; {year}</span>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          {links.map((item) =>
            renderLink ? (
              <span key={item.href}>{renderLink(item, linkClass)}</span>
            ) : (
              <a key={item.href} href={item.href} className={linkClass}>
                {item.label}
              </a>
            ),
          )}
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-0.5 text-[11px] font-semibold ${status.text}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${status.dot}`} aria-hidden="true" />
            <span>{status.label}</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
