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

## Dependency hygiene & install scripts
- All runtime and dev dependencies in `package.json` use exact version pins with a committed `package-lock.json`.
- Scanning `package-lock.json` (`hasInstallScript: true`) shows one optional platform package: `node_modules/fsevents@2.3.3` (macOS filesystem watcher used optionally by Vite; no install scripts on Linux/Windows runtime).

## Resource & leak cleanup checklist
- **Engine runner (`src/engine/runner.ts`):** `confirm` and `undo` timeouts cleared in `dispose()`, plus `timerToken`/`speakToken` guards against post-dispose callbacks; `tts.cancel()` called on dispose.
- **STT (`src/voice/stt.ts`):** 12 s ceiling timer cleared on stop/error/end; event handlers nulled; never auto-restarts.
- **TTS (`src/voice/tts.ts`):** `voiceschanged` listener and timeout cleaned up; sentence safety timers cleared; `cancel()` clears current speech and resolves pending promise.
- **Mic meter (`src/voice/mic.ts`):** `requestAnimationFrame` cancelled, `MediaStream` tracks stopped, `MediaStreamAudioSourceNode` disconnected, and `AudioContext` closed on `stop()` and if `stop()` occurs while `getUserMedia` is pending.
- **Earcons & ambient (`src/audio/earcons.ts`, `src/audio/ambient.ts`):** active timers cleared and `AudioContext` / oscillators / noise buffers stopped and closed on `dispose()` / `stop()`.
- **GSAP, ScrollTrigger, Lenis (`src/motion/*`):** `useGSAP` contexts, `mm.revert()`, `gsap.killTweensOf()`, `gsap.ticker.remove(onTick)`, and `lenis.destroy()` run on unmount.
- **Three.js (`src/three/*`):** `PlaneGeometry`, `IcosahedronGeometry`, and `ShaderMaterial` disposed on unmount; `visibilitychange` listener and `IntersectionObserver` disconnected on unmount.
- **DOM listeners & live region (`src/demo/*`, `src/components/LiveRegion.tsx`, `src/router.ts`):** `window` `keydown`/`keyup`/`popstate` listeners and `LiveRegion` announcement timers cleared on unmount.
