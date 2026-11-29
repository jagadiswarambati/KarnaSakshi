# Engineering & Design Decisions

## Font subsets and rupee (₹, U+20B9) glyph fallback
- All four required fontsource packages exist at `5.3.0`:
  - `@fontsource-variable/fraunces`
  - `@fontsource-variable/instrument-sans`
  - `@fontsource/tiro-devanagari-hindi`
  - `@fontsource-variable/noto-sans-devanagari`
- Inspecting their CSS files showed `Fraunces` and `Instrument Sans` `latin` subsets omit `U+20B9` (`₹`), whereas `Noto Sans Devanagari` `devanagari` subset explicitly includes `U+20B9`.
- `src/styles/fonts.css` defines explicit `@font-face` rules loading **only** the `latin` (`fraunces-latin-soft-normal.woff2`, `instrument-sans-latin-wght-normal.woff2`) and `devanagari` (`tiro-devanagari-hindi-devanagari-400-normal.woff2`, `noto-sans-devanagari-devanagari-wght-normal.woff2`) subsets with `font-display: swap`, avoiding unused `vietnamese` and `latin-ext` payloads.
- Both `--font-latin-display` and `--font-latin-body` include `"Noto Sans Devanagari Variable"` in their fallback stack so `₹` (`U+20B9`) renders consistently in headings and body copy.
- `vite.config.ts` preloads only the two above-the-fold faces (`fraunces-latin` and `instrument-sans-latin`).

## Storage & privacy settings
- Persisted keys are strictly limited to `ks:ledger`, `ks:private`, `ks:reveal`, `ks:lang`, `ks:calm`, `ks:mute`, `ks:intro-seen` (and `ks:ledger:corrupt` when quarantining corrupt ledger data).
- `highContrast` initializes from `prefers-contrast: more` and is toggleable at runtime without adding untracked storage keys.
