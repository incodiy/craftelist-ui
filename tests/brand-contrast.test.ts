import { describe, expect, it } from "vitest";
import {
  BRAND_COLOR_PRESETS,
  STOREFRONT_DISPLAY_FONTS,
  STOREFRONT_THEME_COOKIE_NAME,
  isValidHexColor,
  normalizeHexColor,
  pickContrastTextColor,
  resolveDisplayFontCss,
  wcagContrastRatio,
} from "../src/primitives";

describe("brand-contrast & storefront theme helpers", () => {
  it("isolates storefront theme cookie from tenant admin cookie", () => {
    expect(STOREFRONT_THEME_COOKIE_NAME).toBe("craftelist_store_theme");
    expect(STOREFRONT_THEME_COOKIE_NAME).not.toBe("craftelist_theme");
  });

  it("validates and normalizes hex brand colors strictly", () => {
    expect(isValidHexColor("#a95335")).toBe(true);
    expect(isValidHexColor("#9A4B26")).toBe(true);
    expect(isValidHexColor("#FFF")).toBe(false);
    expect(isValidHexColor("red")).toBe(false);
    expect(isValidHexColor("#GGGGGG")).toBe(false);
    expect(normalizeHexColor("#9a4b26")).toBe("#9A4B26");
    expect(normalizeHexColor("invalid", "#A95335")).toBe("#A95335");
  });

  it("ensures presets achieve >= 4.5:1 contrast with chosen foreground", () => {
    for (const preset of BRAND_COLOR_PRESETS) {
      const fg = pickContrastTextColor(preset.hex);
      expect(wcagContrastRatio(preset.hex, fg)).toBeGreaterThanOrEqual(4.5);
    }
    expect(pickContrastTextColor("#FFFFFF")).toBe("#1F1814");
    expect(pickContrastTextColor("#1F1814")).toBe("#FFFDF8");
  });

  it("resolves display font keys safely with fallback to Plus Jakarta", () => {
    expect(resolveDisplayFontCss("FRAUNCES")).toContain("--font-fraunces");
    expect(resolveDisplayFontCss("playfair")).toContain("--font-playfair");
    expect(resolveDisplayFontCss("UNKNOWN")).toBe(STOREFRONT_DISPLAY_FONTS[0].cssFamily);
    expect(resolveDisplayFontCss(null)).toBe(STOREFRONT_DISPLAY_FONTS[0].cssFamily);
  });
});
