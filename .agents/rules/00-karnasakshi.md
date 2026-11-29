---
trigger: always_on
---

# KarnaSakshi: Agent Rules (always follow)

The full build spec is `prompt.md`. This file holds only the guardrails. If they conflict, this file wins.

## Product
KarnaSakshi (कर्णसाक्षी, "Ear-Witness") is a voice-first payment-claim checker and udhaar ledger for shopkeepers who cannot see their phone screen. Hackathon: Scaler x Wispr Flow "India Runs on Voice", Round 2. You are building the frontend: a story landing page at `/` and a working Live Demo at `/demo`.

## Honesty (never break)
1. UPI alerts are **simulated**. The Android notification reader is the next build. Never imply real bank, UPI or notification access.
2. **Banned in any visible text, aria-label, toast, caption, alt text, voice line or animation text:** verified, verify, verification, confirmed (as a claim about a payment), guaranteed, secure payment, safe payment, payment successful, successfully received, payment received (as a fact), 100% accurate, bank-grade.
3. The only place a banned word may appear is the "What we will never say" section, where it is shown struck out, in the i18n group `never.*`.
4. Use: "alert seen", "matches the amount", "50 rupees less", "no alert found", "payment request, not a payment", "saved on this phone", "say haan to save", "say wapas to undo".
5. A persistent badge reading **"Simulated UPI alerts · Prototype"** is visible on every route and is never removed.
6. Show no score, speed, accuracy or user count that the app did not measure live. Do not claim Hindi spoken replies, real notification access, or testing with blind shopkeepers. None exist yet.
7. All visible strings live in `src/i18n/en.json` and `src/i18n/hi.json`. `tests/copy.test.js` fails on a banned word outside `never.*`.

## Safety rules
1. Nothing is saved without an explicit "haan" (voice, Enter, or the Haan button) after the name and amount are read back.
2. If private mode is off **and** Show figures is off, the app never asks for a "haan" and never saves. Use the engine's `deps.canDisclose = privateMode || showFigures`. Never bypass it.
3. **Privacy flip guard:** if `canDisclose` turns false while the engine is in `AWAIT_CONFIRM`, immediately feed "nahi" through the engine so a later "haan" cannot save. The engine alone does not guard this. Undo window is 10 s and confirm wait is 15 s. Read both from the engine's `SCHEDULE` effects. Never invent timers.
4. Amounts and names are spoken only in private mode. Never speak or show balances, OTPs, PINs or raw notification text.

## Accessibility is the product
1. The primary user is blind or low-vision. Animation is for sighted judges and helpers. Nothing animated may block, delay or hide a voice, keyboard or screen-reader action. Never await an animation before speaking, saving, undoing or announcing.
2. **Never blur real text to hide it.** Hidden figures are a placeholder ("₹•••", aria-label "Amount hidden") and the real value is not in the DOM.
3. `aria-live` announcements obey private mode: never announce figures when they are hidden.
4. `prefers-reduced-motion` and the visible **Calm mode** toggle give a calm, fully functional version: no shader, no particles, no smooth scroll, no pinned scenes.
5. No microphone request on page load. No sound before a user gesture.
6. Keyboard operable, visible 3 px focus ring, targets at least 48 px (trigger at least 96 px), WCAG 2.2 AA contrast, no information by colour alone, Hindi and English labels with correct `lang`.

## Engine (do not touch)
`core.js` and `core.test.js` (111 tests) are the verified engine. **Do not edit them.** Wrap them. Never weaken or delete a test. If `core.js` is missing, stop and report; do not re-invent it. All business logic comes from the engine (`reduce`, `init`, `presentClaim`, `presentKey`, `parseUtterance`, `matchClaim`, `sanitizeAlert`, `addEntry`, `voidEntry`, `totalFor`, `buildReceipt`). The UI never decides business logic.

## Six pillars (every layer must satisfy all six; this is our own checklist, not a standard)
1. **Security and privacy:** strict CSP, no `eval`, no `innerHTML`, no `dangerouslySetInnerHTML`; validate everything read from `localStorage` against a schema and quarantine corrupt data; no secrets, analytics or third-party requests; raw notification text and amounts/names never logged; exact dependency pins, committed lockfile, no release under 14 days old; non-root read-only container; server rejects path traversal.
2. **Reliability:** feature-detect every browser capability and keep a fallback (speech in -> typed; speech out -> text; audio -> silent; WebGL -> static; storage -> memory plus notice); error boundaries and Suspense fallbacks around lazy chunks; release every timer, listener, media track, AudioContext, GSAP timeline, ScrollTrigger, Lenis and utterance on unmount; no unhandled rejections; recognition never auto-restarts and has a 12 s ceiling.
3. **Code quality and testability:** TypeScript strict (`noUncheckedIndexedAccess`, no `any`); decision logic is **plain JavaScript in `src/logic/`** with JSDoc, a hand-written `.d.ts` and a `*.test.js` run by `node --test`; functions about 40 lines or fewer, files about 250 or fewer; one responsibility per module; side effects only in adapters and the runner; comments explain why; one commit per layer; `npm run check` (= `tsc --noEmit` + `node --test` + `vite build`) must pass.
4. **Adaptability:** depend on ports (STT, TTS, Mic, AlertSource, Storage in `src/ports.d.ts`); effects are data; copy only in i18n files; style only in tokens; limits in one `config.ts`.
5. **Performance:** initial JS under 200 KB gzip; 3D lazy after first paint; DPR cap; pause when hidden or off-screen; no layout reads in animation frames; dispose GPU resources.
6. **Accessibility:** see the section above; every shortcut has a visible button; the whole voice flow has a typed equivalent.

## Tech constraints
Vite + React + TypeScript, Tailwind CSS v4 (CSS variables in `@theme`), GSAP (free, all plugins, public `gsap` npm package) with `@gsap/react` `useGSAP`, Lenis, Motion (`LazyMotion`), Three.js via React Three Fiber + drei + postprocessing (**lazy-loaded after first paint only**), `lucide-react`, `cmdk`, self-hosted fonts via fontsource. Browser speech and Web Audio only. No router library, no analytics, no CDN, no keys, no `.env` needed. No new dependency without a written reason in `docs/decisions.md`. Pin exact versions, commit the lockfile, skip releases under 14 days old, check peer dependencies (R3F major must match React major).

## Delivery gate
`docker compose up --build` must serve `/` and `/demo` with no `.env`. `npm test` is exactly `node --test`. Security headers on every response, no `unsafe-eval`, no console CSP violations. Path traversal returns 404. Initial JS under 200 KB gzip.

## Workflow
Use Planning mode. Build one phase at a time (see `prompt.md` section 15). After each phase run the app, take screenshots at 390 x 844 and 1440 x 900, compare to the spec, fix gaps, then commit. Run `npm test` and the build before saying "done" and paste the real output. Never claim a command passed without running it. If something is ambiguous, choose the safest option, state the assumption in your report, and continue.

## Never
Lorem ipsum. Stock photos of people. Autoplay audio. Scroll-jacking that breaks keyboard or screen readers. Three.js before first paint. Brand logos of PhonePe, Google Pay, Paytm or WhatsApp. All-caps eyebrow labels. Identical rounded cards everywhere. A fade-and-slide-up on every section.
