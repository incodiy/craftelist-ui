export const STOREFRONT_THEME_COOKIE_NAME = "craftelist_store_theme";

export const STOREFRONT_DISPLAY_FONTS = [
  { key: "PLUS_JAKARTA", label: "Plus Jakarta Sans (Modern Bersih)", cssFamily: "var(--font-plus-jakarta), 'Plus Jakarta Sans', system-ui, sans-serif" },
  { key: "FRAUNCES", label: "Fraunces (Editorial Bakery Hangat)", cssFamily: "var(--font-fraunces), Georgia, serif" },
  { key: "PLAYFAIR", label: "Playfair Display (Klasik Elegan)", cssFamily: "var(--font-playfair), Georgia, serif" },
  { key: "LORA", label: "Lora (Artisanal Halus)", cssFamily: "var(--font-lora), Georgia, serif" },
  { key: "DM_SERIF", label: "DM Serif Display (Tegas & Ringkas)", cssFamily: "var(--font-dm-serif), Georgia, serif" },
] as const;

export type DisplayFontKey = (typeof STOREFRONT_DISPLAY_FONTS)[number]["key"];

export const BRAND_COLOR_PRESETS = [
  { hex: "#A95335", label: "Terracotta Bakery" },
  { hex: "#9A4B26", label: "Caramel Crust" },
  { hex: "#6B4423", label: "Roasted Cocoa" },
  { hex: "#2F5D50", label: "Pandan Sage" },
  { hex: "#7C3F58", label: "Berry Velvet" },
  { hex: "#354F73", label: "Classic Slate" },
] as const;

const HEX_COLOR_RE = /^#[0-9A-Fa-f]{6}$/;

export function isValidHexColor(raw: string | null | undefined): raw is string {
  return typeof raw === "string" && HEX_COLOR_RE.test(raw.trim());
}

export function normalizeHexColor(raw: string | null | undefined, fallback = "#A95335"): string {
  const candidate = raw?.trim() ?? "";
  return isValidHexColor(candidate) ? candidate.toUpperCase() : fallback;
}

function channelToLinear(byte: number): number {
  const s = byte / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

export function relativeLuminance(hex: string): number {
  const safe = normalizeHexColor(hex);
  const r = parseInt(safe.slice(1, 3), 16);
  const g = parseInt(safe.slice(3, 5), 16);
  const b = parseInt(safe.slice(5, 7), 16);
  return 0.2126 * channelToLinear(r) + 0.7152 * channelToLinear(g) + 0.0722 * channelToLinear(b);
}

export function wcagContrastRatio(hexA: string, hexB: string): number {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const light = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  return (light + 0.05) / (dark + 0.05);
}

/**
 * Picks high-contrast foreground text color (`#FFFDF8` or `#1F1814`) for any brand hex color.
 */
export function pickContrastTextColor(bgHex: string): string {
  const lightRatio = wcagContrastRatio(bgHex, "#FFFDF8");
  const darkRatio = wcagContrastRatio(bgHex, "#1F1814");
  return lightRatio >= darkRatio ? "#FFFDF8" : "#1F1814";
}

export function resolveDisplayFontCss(key: string | null | undefined): string {
  const norm = (key ?? "").trim().toUpperCase();
  const found = STOREFRONT_DISPLAY_FONTS.find((f) => f.key === norm);
  return found?.cssFamily ?? STOREFRONT_DISPLAY_FONTS[0].cssFamily;
}
