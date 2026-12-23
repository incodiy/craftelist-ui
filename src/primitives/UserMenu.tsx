"use client";

import { Keyboard, LogOut } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ThemeModeSegmented, type CraftelistThemePreference } from "./ThemeToggle";

export interface UserMenuItem {
  id: string;
  label: string;
  icon?: ReactNode;
  onSelect: () => void;
}

export interface UserMenuProps {
  initials: string;
  email: string;
  displayName?: string;
  roleLabel?: string;
  tenantLabel?: string;
  menuItems?: UserMenuItem[];
  themePreference?: CraftelistThemePreference;
  onThemeChange?: (pref: CraftelistThemePreference) => void;
  onShortcuts?: () => void;
  onLogout?: () => void;
  loggingOut?: boolean;
}

export function UserMenu({
  initials,
  email,
  displayName,
  roleLabel,
  tenantLabel,
  menuItems = [],
  themePreference = "light",
  onThemeChange,
  onShortcuts,
  onLogout,
  loggingOut = false,
}: UserMenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const primaryLabel = displayName || email;

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <div className="relative h-9 w-9 shrink-0">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label={`Menu akun ${primaryLabel}`}
          title={primaryLabel}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--primary)]/30 bg-[var(--primary)]/12 text-xs font-bold text-[var(--primary)] transition hover:border-[var(--primary)] hover:bg-[var(--primary)]/20 focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
        >
          {initials}
        </button>
        <span className="pointer-events-none absolute -bottom-0.5 -right-0.5 flex h-3 w-3 items-center justify-center">
          <span
            className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75"
            aria-hidden="true"
          />
          <span
            className="relative inline-flex h-2.5 w-2.5 rounded-full border-2 border-[var(--surface)] bg-emerald-500"
            aria-hidden="true"
          />
        </span>
      </div>

      {open ? (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 w-64 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-2 shadow-[0_16px_40px_rgba(35,23,18,0.18)]"
        >
          <div className="mb-1.5 rounded-xl bg-[var(--surface-elevated)]/70 p-2.5">
            <p className="truncate text-xs font-bold text-[var(--text)]">{primaryLabel}</p>
            <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[10px] font-semibold">
              {roleLabel ? (
                <span className="rounded-md bg-[var(--primary)]/12 px-1.5 py-0.5 text-[var(--primary)]">
                  {roleLabel}
                </span>
              ) : null}
              {tenantLabel ? (
                <span className="truncate text-[var(--text-muted)]">{tenantLabel}</span>
              ) : null}
            </div>
          </div>

          {menuItems.length > 0 ? (
            <div className="space-y-0.5 py-1">
              {menuItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setOpen(false);
                    item.onSelect();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-[var(--text)] transition hover:bg-[var(--surface-elevated)]"
                >
                  {item.icon ? <span className="text-[var(--text-muted)]" aria-hidden="true">{item.icon}</span> : null}
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          ) : null}

          {onThemeChange ? (
            <div className="my-1 border-t border-[var(--border)] px-1 pt-2">
              <p className="mb-1.5 px-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Tema
              </p>
              <ThemeModeSegmented value={themePreference} onChange={onThemeChange} />
            </div>
          ) : null}

          {onShortcuts ? (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onShortcuts();
              }}
              className="mt-1 flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs font-medium text-[var(--text)] transition hover:bg-[var(--surface-elevated)]"
            >
              <span className="inline-flex items-center gap-2.5">
                <Keyboard className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
                <span>Pintasan Keyboard</span>
              </span>
              <kbd className="rounded bg-[var(--surface-elevated)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-muted)]">
                Ctrl+Shift+L
              </kbd>
            </button>
          ) : null}

          {onLogout ? (
            <div className="mt-1 border-t border-[var(--border)] pt-1">
              <button
                type="button"
                role="menuitem"
                disabled={loggingOut}
                onClick={() => {
                  setOpen(false);
                  onLogout();
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-[var(--danger-fg)] transition hover:bg-[var(--danger-bg)] disabled:opacity-50"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{loggingOut ? "Keluar..." : "Keluar / Logout"}</span>
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
