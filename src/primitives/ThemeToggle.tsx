"use client";

import { Moon, Sun } from "lucide-react";
import { useState } from "react";

export type CraftelistTheme = "light" | "dark";

export const THEME_COOKIE_NAME = "craftelist_theme";

export interface ThemeToggleProps {
  initialTheme?: CraftelistTheme;
  onChange?: (theme: CraftelistTheme) => void;
}

export function ThemeToggle({ initialTheme = "light", onChange }: ThemeToggleProps) {
  const [theme, setTheme] = useState<CraftelistTheme>(initialTheme);

  const toggle = () => {
    const next: CraftelistTheme = theme === "light" ? "dark" : "light";
    setTheme(next);
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("data-theme", next);
      document.cookie = `${THEME_COOKIE_NAME}=${next}; Path=/; SameSite=Lax; Max-Age=31536000`;
    }
    onChange?.(next);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={theme === "light" ? "Aktifkan mode gelap" : "Aktifkan mode terang"}
      className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-2 text-xs font-semibold text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
    >
      {theme === "light" ? (
        <Moon className="h-4 w-4" aria-hidden="true" />
      ) : (
        <Sun className="h-4 w-4" aria-hidden="true" />
      )}
      <span>{theme === "light" ? "Gelap" : "Terang"}</span>
    </button>
  );
}
