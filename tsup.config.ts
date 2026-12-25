import { defineConfig } from "tsup";

export default defineConfig({
  entry: {
    index: "src/index.ts",
    primitives: "src/primitives/index.ts",
    table: "src/adapters/CraftTable.tsx",
    media: "src/adapters/CraftMedia.tsx",
    payment: "src/adapters/CraftPayment.tsx",
    location: "src/adapters/CraftLocation.tsx",
  },
  format: ["esm", "cjs"],
  dts: true,
  clean: true,
  sourcemap: false,
  banner: {
    js: '"use client";',
  },
  external: [
    "react",
    "react-dom",
    "@incodiy/cavable",
    "@incodiy/cavadia",
    "@incodiy/cavaform",
    "@incodiy/cavagate",
    "@incodiy/cavains",
    "@incodiy/cavaloc",
    "@incodiy/cavator",
  ],
});
