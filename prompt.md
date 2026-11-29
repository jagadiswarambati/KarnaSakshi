# KarnaSakshi (कर्णसाक्षी): Frontend Build Spec for Antigravity

You are building the frontend of **KarnaSakshi, "Ear-Witness"**. Read `AGENTS.md` first and keep obeying it for the whole build. This file is the full spec. `AGENTS.md` holds only the guardrails.

How to run this spec: use **Planning mode**. Build **one phase at a time** (Section 15). Read the plan before executing. After each phase run the app, take screenshots, compare them to this spec, fix gaps, and commit. Do not start the next phase until the current phase's "Done when" checks pass.

**Prerequisite (check this first).** The repo must already contain the verified v1 engine: `core.js` and `core.test.js` (111 passing tests), plus `server.js`, `Dockerfile`, `docker-compose.yml`, `.env.example`, `package.json`. If `core.js` or `core.test.js` is missing, **stop and report it**. Do not re-invent the engine.

---

## 1. Mission and judging goal

Build a world-class, honest, truly accessible frontend for a voice-first payment-claim checker and udhaar ledger used by shopkeepers who cannot see their phone screen. It has two surfaces: a cinematic **story landing page** at `/` and a **working Live Demo** at `/demo`. It is a hackathon entry (Scaler × Wispr Flow "India Runs on Voice", Round 2; theme: Livelihoods and small business, with Everyday access for all). The success test: **a judge watches a 90-second demo and remembers it**, and later finds nothing in it that overclaims.

The one scene everything is built around: a customer buys ₹400 of goods and says, *"Bhaiya, ₹250 bhej diya, ₹150 udhaar."* The shopkeeper presses one trigger and asks *"Ramesh ne ₹250 diya?"* The app checks the payment alerts on his phone (amount and time are the evidence, the payer name is only a hint) and answers privately in his ear: *"One alert seen. PhonePe, 200 rupees from Ramesh K, 40 seconds ago. That is 50 rupees less."* He says *"Fifty udhaar"*. The app reads back the name and amount, waits for *"haan"*, saves to an on-device ledger, and allows a 10-second *"wapas"* (undo). A short Hindi + English receipt is ready to send.

Spend the boldness in **one place: the voice orb**. Everything around it stays quiet and disciplined.

---

## 2. Non-negotiables (these override every other section)

### 2.1 Honesty language
1. **Alerts are simulated.** The Android notification reader is the next build. Say so wherever alerts appear.
2. **Banned in any visible text, aria-label, toast, caption, voice line, alt text or animation text:** `verified`, `verify`, `verification`, `confirmed` (as a claim about a payment), `guaranteed`, `secure payment`, `safe payment`, `payment successful`, `successfully received`, `payment received` (as a statement of fact), `100% accurate`, `bank-grade`.
3. **The only place a banned word may appear** is the "What we will never say" section (Section 5, Trust), where the word is shown struck out. Keep those strings in one i18n group, `never.*`.
4. **Approved phrases (English):** "alert seen", "matches the amount", "50 rupees less", "50 rupees more", "no alert found", "no alert seen", "payment request, not a payment", "saved on this phone", "say haan to save", "say wapas to undo".
5. **Approved phrases (Hindi):** "अलर्ट दिखा", "रकम मेल खाती है", "50 रुपये कम", "50 रुपये ज़्यादा", "कोई अलर्ट नहीं मिला", "यह पेमेंट रिक्वेस्ट है, पेमेंट नहीं", "इस फ़ोन में सेव हुआ", "सेव करने के लिए हाँ बोलिए", "वापस बोलिए तो हट जाएगा". A native Hindi speaker must review these before launch. Leave a visible `TODO(review)` in `docs/copy-review.md`, not in the UI.
6. **No unmeasured claims.** Show no accuracy percentage, speed record, user count or benchmark unless the app measured it live on this device and labels it as such.
7. **No invented facts** about PhonePe, Google Pay, Paytm, soundboxes or any company. Do not claim a soundbox cannot do something.
8. **Copy lives in i18n files.** Every visible string comes from `src/i18n/en.json` or `src/i18n/hi.json`. A test (`tests/copy.test.js`, run by `node --test`) must fail if any banned word appears in those files outside the `never.*` group.

### 2.2 Persistent badge
A tasteful, always-visible badge with the exact text **"Simulated UPI alerts · Prototype"** (Hindi: "सिम्युलेटेड UPI अलर्ट · प्रोटोटाइप") on every route, bottom-left on desktop, top inside the safe area on mobile. It is a real `<div role="note">`, readable by screen readers, contrast at least 4.5:1, never covered by the orb or any overlay, never removable by Calm mode.

### 2.3 Save only with a "haan", and only when the figures can be heard or seen
1. No ledger write without an explicit "haan" (or Enter, or the Haan button) after the name and amount are read back.
2. If private mode is off **and** "Show figures" is off, the app must not ask for a "haan" at all (the engine already enforces this through `canDisclose`; never bypass it).
3. **Privacy flip guard (verified gap in the engine).** The engine checks `canDisclose` only when it *enters* the save step, not when "haan" arrives. If private mode and Show figures are both off by the time "haan" arrives, the engine alone would still save. Therefore, **whenever `canDisclose` changes from true to false while the engine state is `AWAIT_CONFIRM`, the runner must immediately feed the utterance "nahi" through the engine** (cancelling the pending entry), before any later "haan" can be processed. Put this in `src/logic/privacy.js` with a Node test that reproduces the failing sequence. Do not edit `core.js`.
4. After saving, show and speak a **10-second undo window** (ring + "Say wapas to undo"). The engine's timers are authoritative: confirm wait = 15,000 ms, undo = 10,000 ms. The UI reads them from the engine's `SCHEDULE` effects. It never invents its own.

### 2.4 Accessibility is the product
1. The primary user is **blind or low-vision**. The real interface is voice, sound, haptics and the screen reader. Animation exists for sighted judges and helpers.
2. **Nothing animated may block, delay or hide** a voice, keyboard or screen-reader action. Animations are never awaited before speaking, saving, undoing or announcing.
3. **Never blur real text to hide it.** A CSS blur still exposes the number to screen readers, copy-paste and DevTools. When figures are hidden, the DOM must contain only a placeholder ("₹•••", `aria-label="Amount hidden"`). The real value exists in the DOM only while revealed.
4. **Screen-reader announcements obey private mode.** If private mode is off and figures are hidden, `aria-live` regions must announce "Alert seen. Figures hidden." and nothing sensitive. A screen reader may be speaking through a loudspeaker.
5. `prefers-reduced-motion: reduce` gives a calm, fully functional version. A visible **Calm mode** toggle does the same and is remembered.
6. **Never request the microphone on page load.** Only after an explicit user gesture.
7. **No sound before a user gesture.**

### 2.5 Other hard rules
1. **Do not edit `core.js` or `core.test.js`.** Wrap them. Their 111 tests must keep passing.
2. No keys, no secrets, no analytics, no third-party network calls at runtime. The app must start with `docker compose up` and no `.env` file.
3. No lorem ipsum, no stock photos of people (use illustration), no autoplay audio.

---

## 3. Tech stack (pinned; add nothing else without a written reason)

**Install with the latest stable versions at build time. Pin exact versions in `package.json` and commit `package-lock.json`. Run `npm view <pkg> version` and `npm view <pkg> peerDependencies` before installing. Skip any release published in the last 14 days. The `@react-three/fiber` major version must match the React major version (check peer dependencies).**

| Purpose | Package(s) |
|---|---|
| Build | `vite`, `@vitejs/plugin-react`, `typescript` |
| UI | `react`, `react-dom` |
| Styling | `tailwindcss` v4 with `@tailwindcss/vite`. Design tokens are CSS variables in `@theme` inside `src/styles/tokens.css`. No `tailwind.config.js`. |
| Scroll and text animation | `gsap` (free for commercial use, all plugins included, installed from the public npm package: no Club token, no private registry), `@gsap/react` (use `useGSAP` for cleanup). Register `ScrollTrigger`, `SplitText`, `DrawSVGPlugin`, `MorphSVGPlugin`, `Flip`, `ScrambleTextPlugin`, `CustomEase`. |
| Smooth scroll | `lenis`, wired into ScrollTrigger (snippet below) |
| Component motion | `motion` (Framer Motion). Use `LazyMotion` with `domAnimation` to keep it small. |
| 3D | `three`, `@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing` (bloom plus subtle noise only), all **lazy-loaded** |
| Icons and palette | `lucide-react`, `cmdk` |
| Fonts | `@fontsource-variable/fraunces`, `@fontsource-variable/instrument-sans`, `@fontsource/tiro-devanagari-hindi`, `@fontsource-variable/noto-sans-devanagari`. Verify each package exists. If one does not, pick the nearest Google Font with the same role and record it in `docs/decisions.md`. |
| Voice | Browser APIs only: Web Speech API (`SpeechRecognition`, `speechSynthesis`) and Web Audio API (`AnalyserNode`). |

**Deliberately not used:** Howler.js and Tone.js (earcons are synthesized with Web Audio, saving bundle size), Rive and Lottie (the logo animates with GSAP DrawSVG), any router library (use a 30-line History API router for `/` and `/demo`), any UI kit.

**Lenis + ScrollTrigger wiring (use exactly this pattern):**
```ts
const lenis = new Lenis({ lerp: 0.1, smoothWheel: true, syncTouch: false });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);
```
Do not start Lenis when `prefers-reduced-motion: reduce` or Calm mode is on. Destroy it on unmount.

**Scripts in `package.json`:** `dev`, `build` (`tsc -b && vite build`), `preview`, `test` (exactly `node --test`, so Docker and judges run the same command).

**Bundle rules:** initial JS under 200 KB gzip. Three.js, R3F, drei, postprocessing, `cmdk` and the particle code load only after first paint (dynamic `import()` inside `requestIdleCallback`, with a `setTimeout` fallback). Report the real gzip sizes from the build output in `docs/perf.md`.

**Docker (this is the submission gate; do it in Phase 0):**
1. Multi-stage `Dockerfile`: stage `build` on `node:24-alpine` runs `npm ci` then `npm run build`. The runtime stage on `node:24-alpine` copies `dist/`, `server.js`, `package.json`, `src/engine/`, `src/logic/`, `src/i18n/` and `tests/` (small plain-JS files, so `docker compose run --rm app node --test` really runs the tests), runs as the `node` user, `EXPOSE 3000`, `CMD ["node","server.js"]`. It never copies `node_modules`.
2. Adapt `server.js` to serve `dist/`: `/` and `/demo` return `dist/index.html` (SPA fallback); `/assets/*` and other built files resolve through a path-safe resolver confined to `dist/` (reject `..`, `%2e%2e`, NUL bytes, backslashes); `/healthz` returns `{"status":"ok"}`; any other method than GET/HEAD returns 405. Keep the security headers, with this CSP: `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; media-src 'self' blob:; worker-src 'self' blob:; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'`. (Inline styles are needed by GSAP and React style attributes. No `unsafe-eval`.) Open the console in Chrome and confirm zero CSP violations in the landing page, the demo and the voice flow.
3. Keep `docker-compose.yml` with `ports: ["3000:3000"]`, `read_only: true`, `tmpfs: [/tmp]`, `cap_drop: [ALL]`, `no-new-privileges`. The app must start with no `.env` file.
4. `npm test` must still run the 111 engine tests plus the copy test.

---

## 4. Brand system

### 4.1 Name lockup
"KarnaSakshi" (Latin, Fraunces) and "कर्णसाक्षी" (Devanagari, Tiro Devanagari Hindi) at **equal visual weight**: same cap-height optically (tune the Devanagari font-size so the headline stroke weights match), side by side with a gap equal to 0.5 × the cap height; stacked on narrow screens. Never translate one into the other. Never use the word "verified" near it.

### 4.2 Logo (build as inline SVG, `viewBox="0 0 120 120"`)
**Concept:** a stylised ear drawn as one continuous line. The inner curve of the ear becomes a sound waveform. The waveform ends in a small solid **witness dot**. It is deliberately *not* a tick mark, because the product never claims verification.

**Reference geometry (a starting point; I could not render it, so you must render it at 16, 32, 64 and 512 px, inspect screenshots, and refine until it is legible and balanced):**
```svg
<g fill="none" stroke-linecap="round" stroke-linejoin="round">
  <!-- outer ear -->
  <path stroke="#FF8F1F" stroke-width="6" d="M70 20C46 14 28 32 30 56c1 18 10 24 14 36 3 9 15 10 20 2"/>
  <!-- inner curve -->
  <path stroke="#FF8F1F" stroke-width="6" d="M48 60c-2-14 14-20 22-10 6 8-2 16-6 22"/>
  <!-- the inner curve continues as a waveform -->
  <path stroke="#3DD6C0" stroke-width="5" d="M64 72l4 0 4-12 5 24 5-18 3 6h3"/>
</g>
<circle cx="97" cy="73" r="5" fill="#F5EEDC"/> <!-- witness dot -->
```
**Three variants (components in `src/brand/`):**
1. **Full lockup:** icon + Latin + Devanagari names.
2. **Icon only:** the geometry above on a rounded-square tile `#0C1024`, corner radius 28 of 120.
3. **Animated:** on mount, DrawSVG draws the outer ear and inner curve (0 → 100%, 0.7 s, `power3.out`), then the waveform (0.5 s, `power3.out`), then the dot appears and **pulses once like a heartbeat**: scale 1 → 1.35 → 1 → 1.15 → 1 over 0.9 s (`sine.inOut`). Under reduced motion or Calm mode render the final static frame.

**Assets:** an SVG favicon; PNG `180×180` (apple-touch), `192×192`, `512×512`, and a maskable `512×512` with the artwork inside the central 80% safe zone; `manifest.webmanifest` (name, short name, theme colour `#0C1024`, icons). Generate PNGs once with a throwaway script (a dev dependency such as `sharp` is acceptable), commit the outputs, then uninstall the dev dependency so the Docker build stays lean. No service worker.

### 4.3 Colour (computed WCAG 2.x contrast ratios; do not change a value without recomputing)
Define as CSS variables in `tokens.css`:

| Token | Hex | Role |
|---|---|---|
| `--ink` | `#0C1024` | page background (deep indigo ink) |
| `--surface` | `#151B3A` | panels |
| `--raised` | `#1E2650` | sheets, ledger slips |
| `--paper` | `#F5EEDC` | primary text |
| `--muted` | `#B7BCD6` | secondary text |
| `--saffron` | `#FF8F1F` | **voice** (orb, trigger, listening) |
| `--teal` | `#3DD6C0` | **match** and saved |
| `--honey` | `#F3C969` | **difference / udhaar** (soft amber; never red) |
| `--focus` | `#8AB4FF` | focus rings |

**Contrast (computed):** paper on ink 16.27, on surface 14.52, on raised 12.53. muted on ink 10.02, on surface 8.94, on raised 7.72. saffron on ink 8.25, on surface 7.36. teal on ink 10.38, on surface 9.26. honey on ink 11.99, on surface 10.70, on raised 9.23. focus on ink 9.01, on raised 6.94. Button text: ink on saffron 8.25, ink on teal 10.38, ink on honey 11.99. All exceed AA (4.5:1 text, 3:1 UI).

**Never use colour alone.** Match = teal + a "match" glyph (two parallel bars) + the words "matches the amount". Difference = honey + a "−" or "+" glyph + diagonal-stripe fill + the words "50 rupees less". Voice = saffron + waveform glyph.

**High-contrast theme** (toggle in Settings; also applied when `prefers-contrast: more`): background `#000000`, text `#FFFFFF` (21.00), saffron `#FFA033` (10.33), teal `#4DFFE0` (16.70), honey `#FFE08A` (16.28), focus `#7FB2FF` (9.71), 2 px solid borders on every surface, no translucency, no grain, no shader background (static black).

### 4.4 Typography
1. **Latin display:** Fraunces (variable; use the optical-size and "soft" axes for warmth). **Latin body and UI:** Instrument Sans. **Devanagari display:** Tiro Devanagari Hindi. **Devanagari body and UI:** Noto Sans Devanagari. Use `lang="hi"` on Hindi runs so the right font and line-height apply.
2. **Glyph check (mandatory):** confirm the **₹** (U+20B9) glyph exists in every font used for amounts. If a font lacks it, list the fallback in the font stack so ₹ renders from Instrument Sans. Screenshot a heading and a body line containing ₹ to prove it.
3. **Fluid scale** (`clamp()`, in `tokens.css`):
   `--step--1: clamp(0.83rem, 0.80rem + 0.15vw, 0.94rem)`
   `--step-0: clamp(1rem, 0.95rem + 0.25vw, 1.15rem)`
   `--step-1: clamp(1.25rem, 1.15rem + 0.5vw, 1.55rem)`
   `--step-2: clamp(1.56rem, 1.35rem + 1vw, 2.15rem)`
   `--step-3: clamp(1.95rem, 1.55rem + 2vw, 3.1rem)`
   `--step-4: clamp(2.44rem, 1.7rem + 3.7vw, 4.5rem)`
   `--step-5: clamp(3.05rem, 1.7rem + 6.7vw, 7rem)`
4. **Line heights:** Latin display 1.05, Latin body 1.5, Devanagari display 1.3, Devanagari body 1.7. Line length under 70 characters. Sentence case everywhere. No all-caps eyebrow labels, no "→" on buttons.
5. **Self-host** all fonts via the fontsource packages, import only the `latin` and `devanagari` subsets, `font-display: swap`, preload the two above-the-fold faces.

### 4.5 Shape and layout principles
Do not build the generic card kit. Use **three** radii only: `--r-sm: 8px` (chips, inputs), `--r-md: 16px` (answer card, alert cards), `--r-xl: 32px` (bottom sheets). The orb and buttons are fully round. The **ledger is the one memorable structure**: slips of ruled paper (faint horizontal *khata* lines at 28 px pitch, a perforated top edge made with a repeating radial-gradient mask). Everything else is open space and big type, aligned left, generous margins.

### 4.6 Voice of copy
Warm, short, respectful, Hinglish where it is natural. Active voice. A button says exactly what happens ("Save udhaar", "Undo"). Errors say what happened and what to do, and never apologise. Example: "Microphone is blocked. Type below instead."

---

## 5. Site structure and the intro

Two surfaces. **A. Story landing page** (`/`). **B. Live Demo** (`/demo`, Section 10). A small top bar on both: lockup (links to `/`), "Live demo" link, Calm mode toggle, sound toggle (default **off**), language toggle (English / हिन्दी, remembered).

### 5.1 Intro / preloader (hard budget: 2.8 s total, never blocks)
**Behaviour:** the page content is already in the DOM and interactive beneath the overlay. The overlay is `position: fixed; inset: 0; background: #000`. **Skip intro** is the first focusable element and visible from t = 0. Clicking anywhere, any key, a scroll gesture, or `Esc` skips instantly (fade 200 ms). **Return visits** (`localStorage` key `ks:intro-seen`, wrapped in try/catch) show no intro, only a 300 ms fade of the logo.

**Timeline (GSAP, one master timeline, `useGSAP` for cleanup):**

| Time (s) | Action | Duration, ease |
|---|---|---|
| 0.00 | Black. If `navigator.userActivation.hasBeenActive` is true **and** sound is on, play the soft "breath" sound (Section 6.4). Otherwise stay silent. | n/a |
| 0.15 | A thin horizontal waveform line draws across the screen (DrawSVG 0% → 100%, stroke `--saffron`, 2 px). | 0.70, `power3.out` |
| 0.85 | The line morphs (MorphSVG) into the ear outline and settles at screen centre. | 0.50, `expo.inOut` |
| 1.35 | The Devanagari name reveals: SplitText `chars` with `mask: "lines"`, `y: 100% → 0`, stagger 0.03. | 0.50, `power3.out` |
| 1.65 | The Latin name reveals the same way, overlapping. | 0.45, `power3.out` |
| 2.05 | The ear logo scales to 0.6 and fades into the hero orb. The overlay fades out. | 0.70, `expo.inOut` |
| 2.80 | The timeline ends. The overlay is removed from the DOM. | n/a |

Announce "KarnaSakshi" once to screen readers (`aria-live="polite"` on a visually hidden node). Reduced motion or Calm mode: show the static logo for 400 ms with a plain opacity fade, then the page.

### 5.2 Landing sections (in order)
Use `gsap.matchMedia()` with three branches:
- **Wide and motion-ok** (`(min-width: 900px) and (prefers-reduced-motion: no-preference)`): pinned scenes as specified below.
- **Narrow and motion-ok** (`(max-width: 899px) and (prefers-reduced-motion: no-preference)`): **no pinning**; sections stack vertically and use one simple reveal (opacity 0 → 1, 200 ms) on enter.
- **Reduced motion** (`(prefers-reduced-motion: reduce)`): no scroll animation at all; every section is fully visible and readable.

Every pinned scene's content stays in the DOM in reading order so keyboard and screen-reader users never depend on scroll position. Add a "Skip to the live demo" link at the top of the page.

**1. Hero (100svh).** A WebGL **voice orb** in its idle "breath" state. The orb's first paint is an inline SVG orb (the LCP-safe placeholder); the WebGL orb replaces it after first paint with a 300 ms cross-fade. Headline, subline in Hindi + English, two buttons: "Try the live demo" (goes to `/demo`) and "Watch the 5-second scene" (smooth-scrolls to section 3). The orb follows the cursor with a 12 px parallax and up to 6° tilt (fine pointers only). A third button, "Try it with your voice", asks for the microphone **only on click**; when allowed, the orb reacts to the visitor's voice level.

*Headline options (use A; keep B and C in `docs/copy-options.md` for the team):*
- **A.** EN: "Ask your phone. It answers in your ear only." / HI: "फ़ोन से पूछिए। जवाब सिर्फ़ आपके कान में।"
- **B.** EN: "Every UPI payment starts as a spoken claim. We listen back." / HI: "हर UPI भुगतान पहले एक बोला हुआ दावा होता है। हम अलर्ट देखकर बताते हैं।"
- **C.** EN: "The counter's ear-witness." / HI: "दुकान का कर्णसाक्षी।"

*Subline (EN):* "For shopkeepers who cannot see the screen. Ask who paid, hear what the alerts show, and keep your udhaar khata by voice." *(HI):* "उन दुकानदारों के लिए जो स्क्रीन नहीं देख सकते। पूछिए किसने दिया, सुनिए अलर्ट क्या दिखाते हैं, और उधार का खाता बोलकर रखिए।"

**2. The problem in one scene (pinned, wide only).** Pin the section for `end: "+=250%"`, `scrub: 0.8`, `anticipatePin: 1`. As the user scrolls, a 2D illustrated storyboard plays (SVG illustration, no photos):
- 0–25%: a shop counter appears (DrawSVG), a speech bubble draws in with the customer's line: "Bhaiya, ₹250 bhej diya, ₹150 udhaar."
- 25–45%: card **"Take his word"** slides in, then dims to 35% opacity; tag "Costs: money".
- 45–65%: card **"A speaker that tells everyone nearby"** slides in; a crack line draws across it (DrawSVG) and it dims; tag "Costs: privacy".
- 65–85%: card **"Hand your phone to a stranger"** slides in and dims; tag "Costs: independence".
- 85–100%: the three cards recede; the line "One ear. One trigger." appears.
Tags use text plus an icon, never colour alone.

**3. The 5-second moment (pinned horizontal scroll on wide screens; vertical stack on narrow).** Five panels, `xPercent: -100 * (n - 1)`, `end: "+=400%"`, `scrub: 0.7`. This content really is a sequence, so number it 1 to 5. The orb (a single shared canvas, `position: sticky`) changes state per panel (Section 6.1):
1. **Press and ask.** Orb: idle → listening. Caption: "Ramesh ne 250 diya?"
2. **It checks the alerts.** Orb: thinking. Visual: one alert card (PhonePe, ₹200, Ramesh K) slides up, badged "Simulated".
3. **The answer goes to one ear.** Orb: speaking. The sound waves **curl inward into a small ear icon**, not outward. Caption: "One alert seen. PhonePe, 200 rupees from Ramesh K, 40 seconds ago. That is 50 rupees less."
4. **Say haan to save.** Orb: confirm-waiting with the honey halo. Caption: "Ramesh, 50 rupees udhaar. Say haan to save."
5. **Saved on this phone.** Orb: a teal ring that drains over 10 s. Caption: "Saved. Say wapas within ten seconds to undo."
Add visible Previous/Next step buttons (keyboard operable) that scroll to the panel. A "Skip the story" link jumps past the section.

**4. Privacy by design (once on enter, `toggleActions: "play none none reverse"`, `start: "top 70%"`).** Two panels side by side. Left: "A speaker that tells everyone nearby": concentric SVG circles scale from 0 to full width over 1.6 s (`power3.out`, repeat with 0.6 s gap) across simple illustrated street figures. Right: "KarnaSakshi: one ear": waves curl into a small cone toward a single ear. Copy: "Amounts and names are spoken only when private mode is on." Under reduced motion: a static illustration of each.

**5. Trust and honesty ("What we will never say").** SplitText line reveal for the heading. Show the word "verified" in large type; a DrawSVG strike line crosses it (0.5 s, `power3.out`). Below, "What we say instead" lists the approved phrases (Section 2.1). Below that, a disclosure panel: "Alerts in this prototype are simulated. The Android notification reader is the next build. We have not yet tested with blind shopkeepers." Make this section beautiful: it is where honesty earns trust.

**6. Ledger preview.** A stack of ledger slips (Section 4.5). On scroll, **Flip** expands the top slip to show a customer's history. Number tickers count from 0 to the mock amount over 0.9 s (`power3.out`; snap to whole rupees). The bilingual receipt card (English then Hindi) sits beside it. A "Hold to reveal" button demonstrates private mode with ScrambleText decode (0.6 s).

**7. Roadmap.** A vertical DrawSVG timeline with four nodes: *Now:* prototype with simulated alerts. *Next:* Android reader for the shopkeeper's own notifications, with permission and no bank login. *Then:* trials with blind and low-vision shopkeepers and accessibility trainers, more Indian languages. *Later:* elderly and hands-busy shopkeepers. No dates.

**8. Footer CTA.** The orb opens into a ring around a large "Try it with your voice" button (goes to `/demo`). Footer: lockup, the simulated-alerts badge text, a link to the repository (placeholder `#` until the URL is known).

---

## 6. Voice interaction design (the heart of the wow)

### 6.1 Voice orb state machine
One component, `VoiceOrb`, one state object `{ amp, speed, radius, halo, ring }` tweened by GSAP and read by the shader every frame. States and transitions:

| State | Look | Numbers |
|---|---|---|
| **idle** | slow breath | scale 1.00 ↔ 1.03, 4 s, `sine.inOut`, yoyo; noise amplitude 0.06; speed 0.3 |
| **listening** | reactive ripples | displacement amp = smoothed mic level (attack 40 ms, release 220 ms, per-frame lerp 0.25); a ripple ring spawns each time the level rises past 0.18 with at least 180 ms between rings; saffron |
| **thinking** | tighter, faster orbit | speed 2.2, radius 0.94, amp 0.04; visual only, never gates the answer |
| **speaking** | strongest pulse | amp follows TTS `boundary` events when the browser fires them; otherwise a synthetic envelope at 3.2 Hz with ±20% jitter; ring brightness +30% |
| **confirm-waiting** | amber halo plus countdown | honey halo, stroke-dashoffset countdown over **15 s** (the engine's confirm timer), linear |
| **saved** | teal undo ring | teal ring drains over **10 s** (the engine's undo timer), linear |

**Transitions:** every state change tweens the state object over 320 ms with `power3.out`, except listening → thinking (200 ms, `power3.out`) and any → idle (600 ms, `sine.inOut`). The thinking state is **visual only**: speech starts the moment the engine returns the answer. Do not hold the answer to "show" thinking. Under reduced motion or Calm mode: no orbiting or rippling; show a static orb with a text status ("Listening", "Speaking", "Waiting for haan: 12 s") and the same rings as static progress bars.

### 6.2 Live transcript
Words appear one by one: `opacity 0 → 1` and `filter: blur(6px) → 0` over 140 ms each, 40 ms stagger. When recognised, the amount and the name become **chips** (amount chip uses `--honey` border and a "₹" prefix; name chip uses `--paper` border). Detect them with the engine's `extractAmounts` and `parseUtterance`. Announce the final transcript **once** to screen readers: "You said: …" (Section 11). Do not announce every word. If figures are hidden, mask digits in both the chips and the announcement.

### 6.3 Voice detection panel (HUD), prototype metrics only
A small, collapsible panel, titled "Voice check (measured live on this device)", never shown as an achievement. It shows:
1. **Mic level meter** from `AnalyserNode` (RMS over 1024 samples, dBFS, updated every animation frame).
2. **Voice activity:** "Speaking" or "Silence". Energy gate: level above the noise floor + 9 dB for 120 ms to enter, below noise floor + 5 dB for 300 ms to leave.
3. **Noise floor:** the 20th percentile of level over the last 3 s, **updated only while the gate is in "Silence"** (freeze it while "Speaking"), and fixed at -60 dBFS until 500 ms of silent history exists. In a synthetic test, an unfrozen floor climbed from about -59 dB to -38 dB during a long utterance and the next short utterance was missed; the frozen floor detected both, with start lag 136 ms and end lag 312 ms. Re-measure on a real device and report the numbers; do not quote the synthetic ones as results. Implement the gate as pure JavaScript in `src/logic/vad.js` with a Node test using a synthetic signal.
4. **Recognition language (set):** `hi-IN` or `en-IN`, as chosen. Label it "set", because the browser does not report the detected language.
5. **Recognition confidence:** `alternative.confidence` when the browser provides a value above 0, otherwise "not reported".
6. **Response time (ms):** `performance.now()` from the final recognition result to the moment speech output starts. Label: "answer start".
7. A **"Noisy shop" toggle** that plays procedurally generated ambient noise (band-limited noise with a slow tremolo, built in Web Audio, no audio files) at a low level, with the note "Simulated noise. It may lower recognition accuracy." Its purpose is to show the voice-activity gate holding up. Do not claim accuracy.
**Known risk:** on some Android browsers, `getUserMedia` and `SpeechRecognition` cannot share the microphone at the same time. Feature-detect: if the meter stream fails or recognition errors with an audio-capture error, disable the HUD meter with the text "Meter unavailable while the browser is listening" and keep voice working. Test on a real Android phone and write the result in `docs/known-issues.md`.

### 6.4 Earcons (synthesized with Web Audio; no files, no library)
Master gain 0.5 maximum. Master **mute** persisted (`ks:mute`). Play only after a user gesture. Every **UI earcon** is 300 ms or shorter (a Node test over `src/logic/earconSpecs.js` enforces this); the one-time intro "breath" (700 ms) is a separate sound, not an earcon. A soft low-pass at 6 kHz on the master. Warm, culturally rooted timbre (a gentle bell and a tabla-like pitched-membrane tap):

| Event | Recipe |
|---|---|
| Trigger-press click | sine 1200 → 800 Hz over 60 ms, gain 0.12, exponential decay |
| Listening start chime | two sines 880 Hz + 1320 Hz, 180 ms, exponential decay (bell-like) |
| "Alert seen" two-tone | sine 660 Hz for 90 ms, then 880 Hz for 90 ms |
| "Difference" soft low tone | sine 220 Hz, 260 ms, slow attack 30 ms, gain 0.08 |
| Saved | three sines 523, 659, 784 Hz, 70 ms each, soft decay (complete by 280 ms) |
| Undo whoosh | band-passed noise sweeping 2000 → 400 Hz over 250 ms |
| Intro "breath" | low-passed noise swell, 700 ms, gain 0.05, only after a gesture |

**Rules:** never play an earcon while speech recognition is listening (it would be picked up by the microphone). Play the listening chime to completion (180 ms), **then** start recognition. Show a small visual sound caption for each earcon ("soft chime: listening") for sighted and hearing-impaired users; mark it `aria-hidden`.

### 6.5 Haptics
`navigator.vibrate` where supported (it is unsupported on iOS Safari, so feature-detect and ignore silently). Patterns (ms): trigger press `[12]`; listening `[8]`; alert seen `[20, 40, 20]`; difference `[30]`; saved `[15, 30, 15, 30, 40]`; undo `[10, 20]`. Respect Calm mode (off).

### 6.6 Private mode visuals
When private mode is on: a headphone icon and the label "Private mode: figures hidden" in the top bar, and every amount renders as a placeholder "₹•••" (Section 2.4: no blur of real text). "Show figures" (toggle, key `F`) replaces the placeholder with the real value using a ScrambleText decode over 0.5 s (`power3.out`), and the DOM then contains the real number. Turning figures off removes the real value from the DOM immediately. Private mode on means the engine may speak amounts; "Show figures" means the screen shows them; either one satisfies the engine's `canDisclose`.

---

## 7. Keyboard shortcuts and command palette

| Key | Action |
|---|---|
| **Space (hold)** | Push-to-talk: keydown starts, keyup stops (ignore key repeat) |
| **Enter** | "haan": only while the save sheet is open and focus is not on another control |
| **Backspace** or **U** | "wapas": only during the 10-second undo window; call `preventDefault` only in that case |
| **P** | Toggle private mode |
| **F** | Toggle Show figures |
| **M** | Mute or unmute sound |
| **C** | Toggle Calm mode |
| **L** | Open the ledger |
| **R** | Replay the last answer (speak it again, subject to private mode) |
| **Ctrl/⌘ + K** | Command palette (`cmdk`) |
| **?** | Shortcuts overlay |
| **Esc** | Cancel listening, close the overlay or palette |

**Rules:** ignore single-letter shortcuts when focus is in an `input`, `textarea`, `select` or `[contenteditable]`, or when Ctrl, Alt or Meta is held (except Ctrl/⌘ + K). Every shortcut is announced through one `aria-live="polite"` region ("Private mode on.", "Sound off."). Screen readers in browse mode may intercept keys, so **every shortcut also has a visible, focusable button**. The "?" overlay lists all shortcuts, is a labelled dialog with focus trap and `Esc` to close, and returns focus to its opener.

**Spoken equivalents** (a thin `src/logic/metaCommands.js` layer (exact whole-phrase matching, so "unmute" is never read as "mute") checked **before** the engine; it must never swallow engine intents): "private mode on / off", "figures dikhao / chhupao" (show / hide figures), "mute / unmute", "ledger kholo" (open ledger), "dobara bolo" (replay). Cover simple Devanagari spellings too. "haan", "nahi" and "wapas" go to the engine, which owns them.

---

## 8. Motion system

1. **Durations (ms):** `--dur-1: 120`, `--dur-2: 200`, `--dur-3: 320`, `--dur-4: 600`, `--dur-5: 900`. No other durations except the scripted ones in Sections 5 and 6.
2. **Easings:** `breath` = `sine.inOut` (CSS `cubic-bezier(0.37, 0, 0.63, 1)`); `out` = `power3.out` (CSS `cubic-bezier(0.165, 0.84, 0.44, 1)`); `inOut` = `expo.inOut` (CSS approximately `cubic-bezier(1, 0, 0, 1)`). Register the three as CSS variables and as named GSAP eases in one file, `src/motion/tokens.ts`.
3. **Scroll effects (every one):**

| Section | Trigger | start / end | scrub | pin |
|---|---|---|---|---|
| Hero parallax | hero | `top top` / `bottom top` | 0.6 | no |
| Problem scene | `#problem` | `top top` / `+=250%` | 0.8 | yes (wide only) |
| 5-second moment | `#moment` | `top top` / `+=400%` | 0.7 | yes (wide only) |
| Privacy | `#privacy` | `top 70%` | none (play once) | no |
| Trust strike-through | `#trust` | `top 65%` | none | no |
| Ledger Flip | `#ledger` | `top 60%` | none | no |
| Roadmap line | `#roadmap` | `top 75%` / `bottom 40%` | 0.5 | no |

4. **Micro-interactions (fine pointer and motion-ok only):** magnetic buttons (pull up to 12 px, return in 320 ms `power3.out`); a cursor-follow glow on the ledger slips (radial gradient, 240 px, saffron at 12% opacity); number tickers; line-mask text reveals; hover tilt on the answer card, **6° maximum**.
5. **Page transitions:** between `/` and `/demo`, use `document.startViewTransition` when available (feature-detect) with a 320 ms cross-fade. Fall back to a Motion fade (200 ms). Never block navigation on an animation.
6. **The rule:** motion must explain the product: voice going in, the answer coming back privately. If an effect does not do that, remove it. No fade-and-slide-up on every section.

---

## 9. Production-level background

1. **Shader background** (lazy-loaded R3F full-screen quad, `position: fixed`, `z-index: -1`, `pointer-events: none`, `aria-hidden`): a fragment shader with **domain-warped fractal noise** (3 octaves mobile, 5 desktop) mixed from `--ink`, `--surface` and faint `--saffron`/`--teal` aurora bands at low intensity (max 18% luminance). Add animated film grain (hash noise, 6% opacity) and a vignette (smoothstep from 0.55 to 1.0 of the radius).
   **Uniforms:** `uTime` (very slow drift: `uTime * 0.02`), `uScrollVel` (Lenis velocity, clamped to ±1, eased 0.1), `uVoice` (smoothed mic or TTS amplitude 0–1), `uResolution`, `uPalette[4]`.
2. **Particle field (optional, desktop and capable devices only):** 12,000 points on desktop (allowed range 5k–20k), 3,000 on mobile (2k–5k). Precompute Float32Array targets once: **scattered**, **orb** (Fibonacci sphere), **waveform** (sine line), **ear** (sample points along the logo's SVG path with `getPointAtLength`), **ring**. Morph between targets with a GSAP-tweened `uMorph` (0 → 4) tied to the landing sections in order. Pass positions as attributes; do the interpolation in the vertex shader.
3. **Fallbacks (all required):** if WebGL2 is unavailable, or `navigator.hardwareConcurrency <= 4`, or `navigator.deviceMemory <= 4` (when exposed), or the device is flagged low-power, or reduced-motion or Calm mode is on, or high-contrast is on: render a **static CSS gradient** (`--ink` to `--surface`) plus a pre-rendered noise PNG (under 8 KB, tiled at 4% opacity). No shader, no particles.
4. **Performance rules:** cap DPR at `min(devicePixelRatio, 1.5)` on mobile and `min(devicePixelRatio, 2)` on desktop. Use `frameloop="demand"` when nothing is animating. **Pause rendering** when `document.hidden` or when the canvas is off-screen (`IntersectionObserver`). Dispose geometries, materials and textures on unmount. Bloom only on desktop, `intensity 0.35`, `luminanceThreshold 0.7`.
5. **Never** load Three.js before first paint. The hero shows the SVG orb until the WebGL orb is ready.

---

## 10. Live Demo app screen (`/demo`)

**Mobile-first** (the shopkeeper's phone, 390 × 844 reference), also excellent on desktop (two columns: left = talk and answer, right = alerts, ledger and HUD). Everything runs through the **engine** (`reduce`, `init`, `presentClaim`, `presentKey`, `parseUtterance`, `matchClaim`, `sanitizeAlert`, `addEntry`, `voidEntry`, `totalFor`, `buildReceipt`, `validateAmount`). The UI never decides business logic. Mock data means only the **alert feed**.

```
+-------------------------------------------+
| logo   private  calm  sound  lang          |  top bar
| [Simulated UPI alerts · Prototype]         |  badge (always visible)
|                                            |
|  Answer card (amount, app, payer hint,     |
|  time ago, difference chip)                |
|                                            |
|  Transcript with chips                     |
|                                            |
|        (  BIG  TRIGGER  >= 96 px  )       |  thumb zone
|  Type instead: [____________] [Send]       |
|--------------------------------------------|
|  Alerts (Simulated)   |   Ledger  | Receipt|  tabs / right column on desktop
+-------------------------------------------+
```

1. **Trigger:** a round `<button>`, diameter `clamp(96px, 28vw, 160px)`, saffron, centred in the thumb zone. **Press and hold** = push-to-talk (a ring fills around it while held). A **tap** shorter than 250 ms toggles listening instead (stays on until a result, `Esc`, a second tap, or 12 s). Both work, for users who cannot hold. Space and the on-screen button do the same. Pressing while the app is speaking **interrupts speech** and starts listening (barge-in). `aria-label`: "Speak. Press and hold, or tap once." State changes are announced.
2. **Simulated alert feed:** cards styled like payment-app notifications **without any real brand logos or trademarks** (text names only: PhonePe, Google Pay, Paytm). Each card shows app name, kind (received / request), payer name, time ago (updates every second via `formatAge`), and the badge **"Simulated"**. Amount is masked unless figures are shown. Provide the five engine presets as an "Add a simulated alert" menu: PhonePe ₹200 Ramesh K (40 s ago), Google Pay ₹400 Suresh P (90 s ago), Paytm payment request ₹500 Anil S (10 s ago), a bank SMS with balance and OTP, an unknown app "FreeCoins" ₹5000. The last two must be **dropped by `sanitizeAlert`** and shown as a struck-through "Ignored by safety filter" row. The UI must never display or speak the dropped text.
3. **Answer card:** driven by the engine result. Fields: app, amount, payer hint ("Name hint: Ramesh K"), time ("40 seconds ago"), and the **difference** in honey with the "−" glyph and diagonal stripes: "50 rupees less". Variants: matches the amount (teal, two-bar glyph); more than claimed ("50 rupees more", honey, "+"); no alert found; payment request ("That is a payment request, not a payment received. Do not approve it."); name differs (extra line). Entrance: 320 ms `power3.out`, 12 px rise; none under reduced motion.
4. **Save sheet (engine state `AWAIT_CONFIRM`):** a bottom sheet (`--r-xl`) reading back the name and amount ("Ramesh, 50 rupees udhaar. Say haan to save."), big **Haan, save** and **Nahi** buttons (56 px tall, full width on mobile), and the 15 s honey countdown ring. Focus moves to the sheet's heading on open and returns to the trigger on close. Only appears when the engine reaches `AWAIT_CONFIRM`.
5. **Undo (engine `undoEntryId` set):** a teal ring draining over 10 s with a **Wapas (undo)** button and the text "Say wapas to undo". When the 10 s timer fires, the receipt appears.
6. **Ledger screen:** customers with totals (`totalFor`), per-customer history (non-voided entries), masked unless figures are shown, a "Reset demo data" button (asks first). Persist in `localStorage` key `ks:ledger` inside try/catch; if storage is blocked, show "Storage is blocked here, so the ledger will be lost when you close this page."
7. **Receipt:** from `buildReceipt` (English then Hindi, as the engine produces). **Share** uses `navigator.share` when available. Otherwise **Copy** plus a "Send on WhatsApp" link (`https://wa.me/?text=`). Also show a styled message-bubble **preview** labelled "Preview", with no WhatsApp logo or branding.
8. **Effect runner:** port the v1 `app.js` runner into `src/engine/runner.ts`: `SAY` and `SAY_CLAIM` → present, show text, and queue speech; **join and speak all spoken lines from one `reduce` call once, de-duplicating identical consecutive lines** (a new `speak()` cancels the previous one); `SCHEDULE` and `CANCEL` → timers keyed `confirm` and `undo`; `WRITE_ENTRY`, `VOID_ENTRY` → ledger; `SHOW_RECEIPT` → receipt; `SET_CLAIM_RESULT` → answer card. Pass `deps.canDisclose = privateMode || showFigures`.
9. **Typed fallback** is always visible and goes through the same path. It also accepts dictation from any keyboard dictation tool.
10. **Judge demo mode ("Play the 45-second demo"):** plays the scripted Ramesh scene automatically with captions, using the **real engine** with scripted utterances (never hard-coded outputs), so what judges see is what the engine does. Use it when the venue microphone fails. Timeline (seconds): 0 add the PhonePe ₹200 alert; 4 caption "Customer: ₹250 sent, ₹150 udhaar"; 6 utterance "Ramesh ne 250 diya?" appears word by word; 10 answer card and spoken answer; 20 "fifty udhaar"; 24 read-back; 28 "haan"; 30 saved, undo ring; 40 receipt; 43 safety presets flash by (payment request warning, ignored bank SMS); 45 end card "Alerts here are simulated." A visible **Stop** button ends it at any time. It requires private mode or Show figures on, and turns private mode on at the start (announced).

**Voice recognition wiring:** `SpeechRecognition` with `lang` = `hi-IN` or `en-IN`, `maxAlternatives = 3`, `continuous = false`, `interimResults = true` (interim text feeds the live transcript; only the final result goes to the engine). Try the alternatives in order and use the first whose `parseUtterance` result is not `UNKNOWN`. Map errors: `not-allowed` and `service-not-allowed` → "Microphone is blocked. Type below instead."; `no-speech` → "I did not hear anything. Press the button and try again."; `network` → "Voice service is not reachable. Type below instead."; `audio-capture` → "No microphone found. Type below instead." Insecure context (not HTTPS or localhost): "The microphone needs HTTPS or localhost. Type below instead." Chrome sends the audio to a remote service, so say in Settings: "Voice input uses your browser's speech service and needs internet. The ledger and alerts stay on this device." Not every browser supports it (Chrome works best).
**Text-to-speech:** `speechSynthesis`, `lang = "en-IN"` (the engine's replies are English; Hindi spoken replies are **not built**, so do not claim them). Wait up to 1,500 ms for voices (`voiceschanged`), then pick `en-IN`, then any `en-*`, then default. If no voice exists, show the text only.

---

## 11. Accessibility checklist (must pass; test in this order)

1. Semantic HTML: one `<h1>` per route, landmarks (`header`, `nav`, `main`, `footer`), headings in order, real `<button>` and `<a>` elements, labelled form controls.
2. Full keyboard operation with a logical tab order; a visible **3 px focus ring** in `--focus` with 2 px offset, never removed; a "Skip to main content" and a "Skip to the live demo" link first.
3. Touch targets at least **48 × 48 px**; the trigger at least 96 px.
4. WCAG 2.2 AA contrast (Section 4.3 values), no information by colour alone, no text over the shader below 4.5:1 (put text on solid `--surface` panels where needed).
5. Screen-reader labels in Hindi and English (`lang` on every Hindi run; `aria-label` and live text follow the language toggle).
6. Captions for all audio (visible earcon captions; transcript for speech).
7. Reduced-motion parity: the full flow works with no animation, no shader, no particles, no smooth scroll.
8. Forms and errors: errors are text, linked by `aria-describedby`, say what happened and what to do.
9. Dialogs (shortcuts, palette, save sheet): `role="dialog"`, `aria-modal`, focus trap, `Esc` closes, focus returns to the opener.
10. Zoom to 200% and 400% with no loss of content; no horizontal scroll at 320 px.
11. Test mentally with NVDA (Windows), VoiceOver (iOS) and TalkBack (Android), and write the results honestly in `docs/a11y-notes.md` (say which you could not run).

**Expected screen-reader announcements** (`aria-live="polite"` unless noted; **when private mode is off and figures are hidden, replace every figure with "figures hidden"**):

| Moment | Announcement |
|---|---|
| Trigger pressed | "Listening." |
| Final transcript | "You said: Ramesh ne figures hidden diya." (or the full text when allowed) |
| Claim answered, allowed | "One alert seen. PhonePe, 200 rupees from Ramesh K, 40 seconds ago. That is 50 rupees less." |
| Claim answered, not allowed | "Alert seen. Figures hidden. Turn on private mode or show figures." |
| Save sheet opens (`assertive`) | "Say haan to save. Name Ramesh, 50 rupees." (or "Figures hidden." when not allowed; in that case the engine will not open the sheet) |
| Saved | "Saved on this phone. Say wapas to undo, ten seconds." |
| Undo | "Removed. Nothing is saved." |
| Undo window ended | "Receipt ready." |
| Shortcut used | "Private mode on." / "Sound off." / "Calm mode on." |
| Intro | "KarnaSakshi." (once) |

---

## 12. Performance budgets

1. Lighthouse (mobile profile) targets: **Performance ≥ 90, Accessibility 100, Best Practices ≥ 95**. LCP under 2.5 s, CLS under 0.05, INP under 200 ms. If the Performance target cannot be met with the shader on a throttled mobile profile, **serve the static background and the SVG orb on mobile**, and say so. Report the **real measured numbers** in `docs/perf.md`. Do not state a score you did not measure.
2. Initial JS under 200 KB gzip. Everything 3D and the command palette load after first paint.
3. 60 fps on a mid-range Android phone with the shader on, or automatic fallback to the static background if a 2-second frame-time sample averages above 20 ms.
4. Self-host fonts, subset to `latin` and `devanagari`, `font-display: swap`, preload only the two above-the-fold faces.
5. No layout shift from fonts: set `size-adjust` fallbacks or reserve line boxes for the headline.
6. Images: none required. Use SVG. Any raster image is under 30 KB.

---

## 13. References (study patterns; borrow ideas, never code or assets; check each licence)

Statuses are what I could verify while writing this spec. Open each link and confirm before relying on it.

| Reference | What to borrow | Status |
|---|---|---|
| Lando Norris by OFF+BRAND, https://landonorris.com | Oversized editorial type and scroll-driven storytelling | Awwwards lists it with a **Developer Award and Site of the Year 2025** |
| Igloo Inc by abeto, https://www.igloo.inc | Immersive 3D that still scrolls simply | Awwwards **Site of the Year and Developer Site of the Year 2024** |
| Messenger by abeto, https://messenger.abeto.co | A playful real-time WebGL world as the hero | Awwwards-recognised. I did **not** verify its exact award title, so do not quote one |
| Lusion v3, https://lusion.co | Clean 3D and motion craft | Not verified |
| Wispr Flow, https://wisprflow.ai | Hackathon partner: match their before/after voice demo clarity and minimal layout | Not verified in detail |
| ElevenLabs UI Orb, https://ui.elevenlabs.io | The orb's state model (idle, listening, thinking, talking) and `three` + `@react-three/fiber` + `@react-three/drei` structure | Exists with those states and dependencies. I did **not** verify the licence: read it in the repository before copying any code. Prefer writing your own shader |
| Beatrice website, https://github.com/Project-Beatrice-V2/Beatrice-website | One particle "voice" morphing orb → waveform → ring | Not verified. Confirm the link and licence |
| Awwwards and GSAP showcase, https://www.awwwards.com, https://gsap.com/showcase | Current motion patterns | Reference only |

**GSAP licensing (verified):** GSAP and all its plugins (SplitText, MorphSVG, DrawSVG, ScrambleText, Flip and the rest) are free, including for commercial use, under GreenSock's standard "no charge" licence, installed from the public `gsap` npm package. A "Prohibited Use" means building a no-code visual animation tool that competes with Webflow, which this project is not. Do not add any Club token or private registry.

---

## 14. File and folder plan

```
karnasakshi/
├─ AGENTS.md                      # guardrails (below, separate file)
├─ .agents/rules/00-karnasakshi.md # same content as AGENTS.md; add front matter `trigger: always_on`
├─ package.json  package-lock.json  vite.config.ts  tsconfig.json
├─ Dockerfile  docker-compose.yml  .dockerignore  .env.example  server.js
├─ index.html
├─ public/  favicon.svg  apple-touch-icon.png  icon-192.png  icon-512.png  icon-maskable-512.png  manifest.webmanifest  noise.png
├─ docs/    decisions.md  copy-review.md  copy-options.md  perf.md  a11y-notes.md  known-issues.md
├─ scripts/ make-icons.mjs (throwaway)
├─ tests/   copy.test.js            # banned-word scan of src/i18n/*.json
└─ src/
   ├─ main.tsx  App.tsx  router.ts  config.ts  ports.d.ts   # STT, TTS, Mic, AlertSource, Storage interfaces
   ├─ engine/   core.js  core.test.js  core.d.ts  runner.ts  store.ts   # core.js and core.test.js are NOT edited
   ├─ logic/    privacy.js  vad.js  metaCommands.js  earconSpecs.js  sttErrors.js  interpret.js  storage.js  announce.js  (+ *.d.ts, + *.test.js)   # plain JS, pure, Node-tested
   ├─ voice/    stt.ts  tts.ts  mic.ts (AnalyserNode; uses logic/vad.js)  hud.ts
   ├─ audio/    earcons.ts (reads logic/earconSpecs.js)  ambient.ts  haptics.ts
   ├─ motion/   tokens.ts  lenis.ts  intro.ts  scroll.ts  micro.ts
   ├─ three/    OrbCanvas.tsx  orb.frag.ts  orb.vert.ts  BackgroundShader.tsx  Particles.tsx  targets.ts   # lazy-loaded
   ├─ brand/    Logo.tsx  LogoAnimated.tsx  Lockup.tsx
   ├─ sections/ Hero.tsx  Problem.tsx  Moment.tsx  Privacy.tsx  Trust.tsx  LedgerPreview.tsx  Roadmap.tsx  FooterCta.tsx
   ├─ demo/     DemoPage.tsx  Trigger.tsx  AlertFeed.tsx  AnswerCard.tsx  SaveSheet.tsx  UndoRing.tsx  Ledger.tsx  Receipt.tsx  JudgeDemo.tsx  Hud.tsx  Shortcuts.tsx  CommandPalette.tsx
   ├─ components/ Badge.tsx  TopBar.tsx  Toggle.tsx  LiveRegion.tsx
   ├─ data/     mock-alerts.ts      # the five simulated presets
   ├─ i18n/     en.json  hi.json  index.ts
   └─ styles/   tokens.css  base.css  utilities.css
```
`core.js` and `core.test.js` move to `src/engine/` **together** so the relative import in the test still works. `node --test` must still find and pass them. Write `core.d.ts` by hand (types for `reduce`, `init`, `presentClaim`, `presentKey`, `parseUtterance`, `matchClaim`, `sanitizeAlert`, `extractAmounts`, `addEntry`, `voidEntry`, `totalFor`, `buildReceipt`, `validateAmount`, `formatAge`, `t`, effect and event unions).

**Rules files:** create `AGENTS.md` at the root with the content of the separate `AGENTS.md` below this spec. Antigravity reads `AGENTS.md` or `GEMINI.md`, and `.agents/rules/*.md` (flat directory, legacy `.agent/rules/` also accepted). Rules files are limited per file (the docs I found state 12,000 characters; one page states a 24,000-byte truncation). **Keep every rules file under 12,000 characters.** Keep the full spec in this file and only guardrails in the rules. After creating them, tell the human whether Antigravity lists them under Customizations → Rules. If not, ask the human to paste them there.

---

## 15. Build phases with acceptance criteria

After **every** phase: run the app, take screenshots at 390 × 844 and 1440 × 900, self-review against this spec, fix gaps, commit with a clear message. If Docker is unavailable in your environment, run `npm run build && node server.js` and tell the human to run the Docker check.

**Priority if time is short:** Phases 0, 1, 4 are mandatory (a working, honest, accessible demo). Phase 3 next. Phase 2, then Phase 6. Phase 5 always runs on whatever exists. **Cut first:** the particle field, `cmdk`, view transitions, the ambient-noise toggle, the roadmap animation.

### Phase 0: Gate and scaffold (mandatory, first)
Done when: Vite + React + TS + Tailwind v4 scaffold builds; `core.js` and `core.test.js` moved and `npm test` passes all 111 engine tests; `tests/copy.test.js` exists and passes; the multi-stage Dockerfile builds; `docker compose up --build` serves `/` and `/demo` (HTML, status 200), `/healthz` returns `{"status":"ok"}`, security headers present, path traversal attempts (`/../package.json`, `/%2e%2e/package.json`) return 404; no `.env` is needed; the console shows no CSP violations; `tokens.css` holds Section 4.3 and 4.4 values.

### Phase 1: Tokens, logo, layout, static sections
Done when: all eight landing sections exist as static, fully readable HTML in English and Hindi with the language toggle; the three logo variants render and the geometry was inspected at 16, 32, 64, 512 px; fonts self-hosted, ₹ glyph proven in a screenshot; the "Simulated UPI alerts · Prototype" badge shows on both routes; keyboard order and focus rings correct; the copy test passes; static Lighthouse Accessibility is 100.

### Phase 2: Scroll storytelling and intro
Done when: Lenis + ScrollTrigger run with the exact wiring in Section 3; the three `matchMedia` branches work; the intro completes in at most 2.8 s (log the measured time), is skippable by button, click, key, scroll and `Esc`, and is skipped on a return visit; sections 2 and 3 pin on wide screens and stack on narrow; reduced-motion shows every section with no animation; CLS under 0.05; keyboard scrolling and Tab work through pinned sections.

### Phase 3: Voice orb, mic, TTS, earcons, HUD
Done when: the inline-SVG orb shows first and the WebGL orb lazy-loads after first paint; all six orb states are reachable and match Section 6.1 numbers; microphone permission is requested only on click; recognition works in Chrome (with the typed fallback working everywhere); the typed and spoken paths both reach the engine; speech output works, with the on-screen text as fallback; earcons never play while listening; haptics fire where supported; the HUD updates live and shows "not reported" or "unavailable" honestly; meta-commands do not swallow engine intents; the mic-denied and unsupported-browser paths show the error strings from Section 10.

### Phase 4: Live demo flow and ledger
Done when: the full Ramesh scene works end to end through the engine (claim → shortfall → "fifty udhaar" → read-back → "haan" → saved → "wapas" → removed; and the same path ending in a receipt after 10 s); with private mode off **and** figures hidden, **nothing is ever saved** (write a Node test with a fake runner proving it, in the style of the v1 wiring tests); the confirm and undo rings use the engine's 15 s and 10 s timers; the payment-request, ignored-bank-SMS and ignored-unknown-app cases behave as Section 10 says; the ledger persists and survives reload; the receipt, share, copy and preview work.

### Phase 5: Accessibility, reduced motion, performance
Done when: the Section 11 checklist is fully ticked and the unrunnable items are listed honestly in `docs/a11y-notes.md`; the whole demo works with the keyboard alone; the high-contrast theme works; Calm mode and `prefers-reduced-motion` both give the full functional flow; Lighthouse results and bundle sizes are measured and written in `docs/perf.md`; the shader pauses on hidden tabs and fully off-screen; DPR caps verified; no console errors; no CSP violations.

### Phase 6: Judge demo mode and polish
Done when: the 45-second judge demo plays from start to end with captions and a working **Stop** button, driven by the real engine; the 90-second script in Section 16 can be performed without improvisation; README updated to match what actually exists (remove any claim that is not built); one final clean-room run (`git clone` to a new folder, `docker compose up --build`, open `/` and `/demo`, `docker compose run --rm app node --test`) is pasted into your report; a final pass removes dead code and unused dependencies.

---

## 16. The 90-second judge demo script

Presenter speaks; the screen shows. Use Chrome on `localhost` or HTTPS, microphone permitted beforehand, private mode on, headphone in one ear, "Show figures" on **only** for projection.

| Time | Screen | Presenter says |
|---|---|---|
| 0:00–0:08 | Intro plays (or is skipped). Hero: orb breathing, headline A. The badge "Simulated UPI alerts · Prototype" is visible. | "This is KarnaSakshi, the ear-witness for shopkeepers who cannot see their phone. The alerts here are simulated, and I'll say so every time." |
| 0:08–0:25 | Scroll into the problem scene: the ₹400 counter, the bubble, three options dimming with their costs. | "A customer says ₹250 sent, ₹150 udhaar. A blind shopkeeper can take his word, use a speaker that tells the whole street, or hand his phone to a stranger. Each costs money, privacy or independence." |
| 0:25–0:35 | Scroll the 5-second moment, then press "Try the live demo". View transition to `/demo`. | "Here is the five seconds, live." |
| 0:35–0:48 | Add the PhonePe ₹200 alert. Hold the trigger: orb saffron, ripples follow the voice. | (spoken) "Ramesh ne 250 diya?" |
| 0:48–0:58 | Orb speaks; answer card: PhonePe, ₹200, Ramesh K, 40 seconds, "50 rupees less" in honey. Waves curl into the ear icon. | (the app, in the earbud) "One alert seen. PhonePe, 200 rupees from Ramesh K, 40 seconds ago. That is 50 rupees less." Presenter: "Only in his ear. The screen is masked." |
| 0:58–1:08 | Hold the trigger again; save sheet opens with the honey 15 s ring. | (spoken) "Fifty udhaar." (app) "Ramesh, 50 rupees udhaar. Say haan to save." (spoken) "Haan." |
| 1:08–1:15 | Saved; teal 10 s undo ring; press "wapas" by voice; "Removed". Run it once more and let the ring finish; the receipt appears. | "He can say wapas for ten seconds. Then a Hindi and English receipt is ready." |
| 1:15–1:25 | Open "Add a simulated alert": payment request, then the bank SMS with a balance and OTP. The request is warned about; the SMS shows as "Ignored by safety filter". Turn private mode off: the app says it will not speak amounts and asks for nothing to be saved. | "It warns about requests, ignores balances and OTPs, and refuses to save anything the user cannot hear or see." |
| 1:25–1:30 | Scroll to Trust ("verified" struck out) and the roadmap. | "We only say what the alert shows, never that a payment is proven. Real notification access is the next build, and we have not yet tested with blind shopkeepers." |

**If the microphone fails:** press "Play the 45-second demo" and narrate over it, or use the typed box. Say that you are using the fallback.

---

## 17. Do not

1. Do not use the words in Section 2.1.2 anywhere visible, except struck out in the Trust section.
2. Do not play any sound before a user gesture. Do not request the microphone on page load.
3. Do not hijack scroll in a way that breaks keyboard, touch or screen readers. Pinning never hides content from the DOM.
4. Do not load Three.js, R3F, drei or postprocessing before first paint.
5. Do not blur real text to hide it. Remove it from the DOM.
6. Do not edit `core.js` or `core.test.js`. Do not weaken or delete a test to make it pass.
7. Do not add dependencies, a router library, analytics, a CDN link, a font CDN, or any key.
8. Do not use lorem ipsum or stock photos of people.
9. Do not copy brand logos of PhonePe, Google Pay, Paytm or WhatsApp.
10. Do not add all-caps eyebrow labels, "→" suffixes, or identical rounded cards everywhere. Do not use a fade-and-slide-up on every section.
11. Do not state a Lighthouse score, speed, accuracy or user number you did not measure.
12. Do not claim Hindi spoken replies, real notification access, or field testing. None of these exist yet.

---

## Appendix A. Engineering pillars and code-quality rules (every layer must satisfy all six)

These six pillars are this project's own checklist, not an industry standard.

**1. Security and privacy**
1. Strict CSP (Section 3), no `unsafe-eval`, no inline scripts. No `dangerouslySetInnerHTML`, `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `eval` or `new Function` anywhere. Use `textContent` or React text nodes.
2. All data read back from `localStorage` is validated against a strict schema before use. Corrupt data is copied to a `:corrupt` key and the app starts empty. Never trust it.
3. No secrets, keys, analytics, trackers or third-party requests at runtime. External links use `rel="noopener noreferrer"`.
4. Raw notification text is never stored or logged. Amounts and names are never written to `console`. The only data persisted is the ledger (`ks:ledger`) and six small settings (`ks:private`, `ks:reveal`, `ks:lang`, `ks:calm`, `ks:mute`, `ks:intro-seen`).
5. Dependency hygiene: exact pins, committed lockfile, no release under 14 days old, run `npm audit` if the network allows and report the result, list any package with install scripts in `docs/decisions.md`.
6. The container runs as non-root with a read-only filesystem and dropped capabilities. The server serves only files inside `dist/` and rejects traversal.

**2. Reliability and graceful degradation**
1. Every browser capability is feature-detected with a fallback: speech recognition → typed input; speech synthesis → on-screen text; Web Audio → silent; microphone meter → hidden; `vibrate` → ignored; `share` → copy; storage → in-memory plus a visible notice; WebGL2 → static background and SVG orb.
2. Every `try` around storage, clipboard, share, vibrate and audio has a reason in a comment. No empty catch without an explanation.
3. React error boundaries and `Suspense` fallbacks around every lazy chunk (3D, palette). A failed chunk never breaks the page.
4. Every timer, listener, media track, `AudioContext`, GSAP timeline, ScrollTrigger, Lenis instance and speech utterance is released on unmount. Add a "leak checklist" to `docs/decisions.md` and verify it.
5. No unhandled promise rejection. Speech recognition never auto-restarts. Every recognition session has a 12 s ceiling.

**3. Code quality and testability**
1. `tsconfig` strict: `strict`, `noUncheckedIndexedAccess`, `noImplicitOverride`, `noUnusedLocals`, `noUnusedParameters`. No `any`. Non-null assertion (`!`) only with a comment.
2. All decision logic that needs a Node test is **plain JavaScript in `src/logic/`** with JSDoc and a hand-written `.d.ts`, because `node --test` runs plain `.js` reliably. UI modules import it.
3. Functions under about 40 lines, files under about 250 lines (components about 200). One responsibility per module. No duplicated constants: motion tokens in one file, timer values read from the engine.
4. Side effects live in adapters and the effect runner. Components render and dispatch only.
5. Comments explain *why*. TSDoc on every exported function and component. Conventional commit messages, one commit per layer.
6. `npm run check` = `tsc --noEmit` + `node --test` + `vite build`. It must pass before any layer is called done.

**4. Adaptability**
1. Depend on ports, not browser globals: STT, TTS, Mic, AlertSource, Storage interfaces in `src/ports.d.ts`. Swapping the speech engine or the alert source changes one file.
2. The engine returns effects as data; the runner interprets them. Locale catalogues (`en.json`, `hi.json`) and design tokens are the only places for copy and style values.
3. Limits (claim window, max amount, timers) come from one `config.ts`, and the timers from the engine's effects.

**5. Performance**
Budgets in Section 12. Plus: no layout reads inside animation frames, `will-change` only during animation, passive scroll listeners, dispose all GPU resources, throttle HUD updates to the display refresh, no polling faster than 1 s.

**6. Accessibility**
Section 11, plus: figures are never in the DOM when hidden; `aria-live` text obeys private mode; every shortcut has a visible button; the whole voice flow has a typed equivalent.

---

## Appendix B. Hackathon requirements traceability (Scaler × Wispr Flow, Round 2)

| Requirement from the brief | Where it is satisfied |
|---|---|
| Code on GitHub, public | Human step; the repo contains no secrets (Layer 11 scans) |
| `docker-compose.yml` that starts the app with one command | Layer 1; verified again in Layer 11 |
| App opens on a port in compose and shows the real main screen, not a default page | Layer 1: `ports: ["3000:3000"]`, `/` serves the built app |
| Starts with no secret keys; any key-needing feature shows "key not set" | The app needs no keys at all (AGENTS.md; Layer 1 and 11) |
| `.env.example`; starts without `.env` | Layer 1 |
| About 300 or more lines of your own code, not a template | Layer 11 counts lines |
| Main task done by speaking | Layers 4 and 5: voice in (Web Speech), voice out, push-to-talk, typed equivalent |
| One core flow works end to end | Layer 5: claim → shortfall → udhaar → read-back → "haan" → undo → receipt |
| Demo video on YouTube, 3 minutes or less | Human step; script in Section 16 and Layer 10 |
| Pitch deck PDF with text | Human step (update the earlier deck to match this build) |
| Live link (optional bonus) | The build is static-friendly: GitHub Pages works if `404.html` is a copy of `index.html` for `/demo` |
| Theme: Livelihoods and small business | Product definition (Section 1) |

---

## Appendix C. Voice coverage matrix

| Capability | Layer | Automated test | Manual browser check |
|---|---|---|---|
| Typed input through the same engine path | 5 | interpret + wiring tests | yes |
| Speech recognition, `hi-IN` and `en-IN`, 3 alternatives, interim text | 4 | error-mapping table (`sttErrors.js`) | Chrome on desktop and Android |
| Mic permission only on a user gesture | 4, 5 | none | yes |
| Errors: denied, no speech, network, no mic, insecure context, unsupported | 4 | `sttErrors.js` table | yes |
| Speech output, voice choice, fallback to text, barge-in | 4, 5 | none | yes |
| Voice-activity gate and noise floor | 3, 4 | `vad.js` synthetic-signal test | real mic, quiet and noisy |
| Spoken meta-commands that never swallow engine intents | 3 | `metaCommands.js` test (25 engine utterances) | yes |
| Earcons ≤ 300 ms, never while listening, gesture-gated | 3, 4 | `earconSpecs.js` test | yes |
| Privacy gating: no amounts or names spoken unless private mode; no save unless audible or visible; flip guard | 3, 5 | privacy + wiring tests (random sessions) | yes |
| Screen-reader announcements obey private mode | 2, 5 | `announce.js` test | NVDA / VoiceOver / TalkBack |

**Honest limit:** the automated tests cover the logic. Whether the browser's speech engine recognises Hindi and Hinglish in a noisy shop is **not** tested here and must be tried on real devices.
