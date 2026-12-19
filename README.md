# `@craftelist/ui` (`craftelist-ui`)

Repositori UI bersama untuk seluruh aplikasi React/Web/Desktop **Craftelist**:
- `craftelist-platform-admin`
- `craftelist-tenant-admin`
- `craftelist-frontpage`
- `craftelist-desktop-pos`

## Isi Utama
- `src/styles/design-tokens.css` — Token Tailwind CSS v4 (*Warm Artisanal Bakery*, Light & Dark Mode, `.glass-selective`).
- `src/money/decimal.ts` — Utilitas `DecimalString` bebas *floating-point*.
- `src/security/sanitizeHtml.ts` — Sanitasi HTML berbasis `DOMPurify` (selaras backend Rust `ammonia`).
- `src/primitives/` — 11 komponen primitif DRY (dipisah tegas RSC-safe vs `"use client"`).
- `src/adapters/` — 7 *thin adapter* `Craft*` pembungkus ekosistem `@incodiy/*` + shim `env.ts`.

## Perintah
```bash
npm run typecheck
npm test
npm run build
```
