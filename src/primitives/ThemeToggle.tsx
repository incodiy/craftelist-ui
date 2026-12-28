"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

export type CraftelistTheme = "light" | "dark";
export type CraftelistThemePreference = CraftelistTheme | "system";

export const THEME_COOKIE_NAME = "craftelist_theme";

export interface ThemeToggleProps {
  initialTheme?: CraftelistTheme;
  compact?: boolean;
  enableShortcut?: boolean;
  cookieName?: string;
  onChange?: (theme: CraftelistTheme) => void;
}

export function resolveThemePreference(pref: CraftelistThemePreference): CraftelistTheme {
  if (pref !== "system") return pref;
  if (typeof window === "undefined" || !window.matchMedia) return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function applyThemePreference(
  pref: CraftelistThemePreference,
  cookieName: string = THEME_COOKIE_NAME,
): CraftelistTheme {
  const resolved = resolveThemePreference(pref);
  if (typeof document !== "undefined") {
    document.documentElement.setAttribute("data-theme", resolved);
    document.cookie = `${cookieName}=${pref}; Path=/; SameSite=Lax; Max-Age=31536000`;
  }
  return resolved;
}

export function ThemeToggle({
  initialTheme = "light",
  compact = true,
  enableShortcut = true,
  cookieName = THEME_COOKIE_NAME,
  onChange,
}: ThemeToggleProps) {
  const [theme, setTheme] = useState<CraftelistTheme>(initialTheme);

  const toggle = () => {
    const next: CraftelistTheme = theme === "light" ? "dark" : "light";
    setTheme(next);
    applyThemePreference(next, cookieName);
    onChange?.(next);
  };

  useEffect(() => {
    if (!enableShortcut) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "l") {
        e.preventDefault();
        setTheme((prev) => {
          const next: CraftelistTheme = prev === "light" ? "dark" : "light";
          applyThemePreference(next, cookieName);
          onChange?.(next);
          return next;
        });
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [enableShortcut, cookieName, onChange]);

  const isDark = theme === "dark";
  const label = isDark ? "Aktifkan mode terang (Ctrl+Shift+L)" : "Aktifkan mode gelap (Ctrl+Shift+L)";

  if (compact) {
    return (
      <button
        type="button"
        onClick={toggle}
        title={label}
        aria-label={label}
        aria-pressed={isDark}
        className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)]/70 text-[var(--text)] transition-colors duration-150 hover:border-[var(--primary)]/50 hover:bg-[var(--surface-elevated)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
      >
        <Sun
          className={`h-4 w-4 transition-all duration-200 ${
            isDark ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-50 opacity-0"
          } absolute`}
          aria-hidden="true"
        />
        <Moon
          className={`h-4 w-4 transition-all duration-200 ${
            isDark ? "rotate-90 scale-50 opacity-0" : "rotate-0 scale-100 opacity-100"
          } absolute`}
          aria-hidden="true"
        />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggle}
      title={label}
      aria-label={label}
      aria-pressed={isDark}
      className="inline-flex min-h-9 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-1.5 text-xs font-semibold text-[var(--text)] transition hover:border-[var(--primary)]/50 focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
    >
      {isDark ? (
        <Sun className="h-4 w-4" aria-hidden="true" />
      ) : (
        <Moon className="h-4 w-4" aria-hidden="true" />
      )}
      <span>{isDark ? "Terang" : "Gelap"}</span>
    </button>
  );
}

export function ThemeModeSegmented({
  value,
  cookieName = THEME_COOKIE_NAME,
  onChange,
}: {
  value: CraftelistThemePreference;
  cookieName?: string;
  onChange: (pref: CraftelistThemePreference) => void;
}) {
  const options: Array<{ id: CraftelistThemePreference; label: string; Icon: typeof Sun }> = [
    { id: "light", label: "Terang", Icon: Sun },
    { id: "dark", label: "Gelap", Icon: Moon },
    { id: "system", label: "Sistem", Icon: Monitor },
  ];

  return (
    <div
      role="group"
      aria-label="Pilih tema tampilan"
      className="grid grid-cols-3 gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-1"
    >
      {options.map(({ id, label, Icon }) => {
        const active = value === id;
        return (
          <button
            key={id}
            type="button"
            aria-pressed={active}
            onClick={() => {
              applyThemePreference(id, cookieName);
              onChange(id);
            }}
            className={`inline-flex items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-semibold transition ${
              active
                ? "bg-[var(--primary)] text-[var(--primary-fg)] shadow-sm"
                : "text-[var(--text-muted)] hover:text-[var(--text)]"
            }`}
          >
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
}
