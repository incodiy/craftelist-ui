import { describe, expect, it } from "vitest";
import { readCavaTier, readPublicEnv } from "../src/adapters/env";
import { formatGram, formatPercent, formatRupiah, parseDecimalString } from "../src/money/decimal";

describe("DecimalString exact formatting (zero floating-point)", () => {
  it("formats positive, negative, zero, and rounded Rupiah values matching golden vectors", () => {
    expect(formatRupiah("35027")).toBe("Rp 35.027");
    expect(formatRupiah("35026.5")).toBe("Rp 35.027");
    expect(formatRupiah("-13018")).toBe("-Rp 13.018");
    expect(formatRupiah("0")).toBe("Rp 0");
    expect(formatRupiah("-0.00")).toBe("Rp 0");
  });

  it("formats grams and percentages accurately", () => {
    expect(formatGram("460.8")).toBe("460,8 g");
    expect(formatGram("1250.25", 1)).toBe("1.250,3 g");
    expect(formatPercent("36.314")).toBe("36,31%");
    expect(formatPercent("-5.5", 1)).toBe("-5,5%");
  });

  it("rejects invalid decimal strings", () => {
    expect(() => parseDecimalString("abc")).toThrow(/Invalid DecimalString/);
    expect(() => parseDecimalString("")).toThrow(/Invalid DecimalString/);
  });
});

describe("Portable env shim (readPublicEnv / readCavaTier)", () => {
  it("defaults @incodiy/* package tier to enterprise", () => {
    expect(readCavaTier("NEXT_PUBLIC_NONEXISTENT_TIER")).toBe("enterprise");
    expect(readCavaTier("NEXT_PUBLIC_NONEXISTENT_TIER", "premium")).toBe("premium");
    expect(readPublicEnv("NEXT_PUBLIC_MISSING_KEY", "fallback")).toBe("fallback");
  });
});
