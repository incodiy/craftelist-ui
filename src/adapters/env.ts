"use client";

export type CavaPackageTier = "basic" | "premium" | "enterprise";

const VALID_TIERS: readonly CavaPackageTier[] = ["basic", "premium", "enterprise"];

function readProcessEnv(key: string): string | undefined {
  if (typeof process === "undefined" || !process.env) {
    return undefined;
  }
  return process.env[key];
}

/**
 * Portable env reader safe for Next.js SSR, browser bundles, and Vite/Tauri (ADR-019).
 */
export function readPublicEnv(key: string, fallback = ""): string {
  const fromProcess = readProcessEnv(key);
  if (typeof fromProcess === "string" && fromProcess.length > 0) {
    return fromProcess;
  }
  const viteKey = key.startsWith("NEXT_PUBLIC_") ? `VITE_${key.slice("NEXT_PUBLIC_".length)}` : key;
  const fromVite = readProcessEnv(viteKey);
  if (typeof fromVite === "string" && fromVite.length > 0) {
    return fromVite;
  }
  return fallback;
}

/**
 * Resolves @incodiy/* package tier with enterprise default per ADR-019.
 */
export function readCavaTier(envKey: string, override?: CavaPackageTier): CavaPackageTier {
  if (override && VALID_TIERS.includes(override)) {
    return override;
  }
  const raw = readPublicEnv(envKey, "enterprise").toLowerCase() as CavaPackageTier;
  return VALID_TIERS.includes(raw) ? raw : "enterprise";
}
