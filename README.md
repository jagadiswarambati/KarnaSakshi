# KarnaSakshi (कर्णसाक्षी) — Ear-Witness

**A voice-first payment-claim checker and udhaar ledger for shopkeepers who cannot see their phone screen.**

Built for **Scaler × Wispr Flow — India Runs on Voice Hackathon (Round 2)** · Theme: *Livelihoods and Small Business · Everyday Access for All*.

> **Prototype Notice:** All UPI payment alerts in this web build are **simulated locally** ([`src/data/mock-alerts.ts`](src/data/mock-alerts.ts)). KarnaSakshi never connects to bank accounts, UPI apps, or Android notifications, and never claims a payment is "verified", "confirmed", or "guaranteed". An Android `NotificationListenerService` companion is planned for the next build.

---

## 1. Problem & Target Users

At a busy Indian retail counter, a customer buys goods worth ₹400 and says:

> *"Bhaiya, ₹250 bhej diya, ₹50 udhaar."*

A sighted shopkeeper can glance at their notification shade. A blind or low-vision shopkeeper cannot do so quickly without exposing private balances or customer amounts through a public speaker soundbox or asking a bystander to read their screen.

KarnaSakshi addresses this with:
- **Private ear-first voice output:** Amounts and customer names are spoken aloud **only when Private Mode (earbud) is ON**.
- **Two-step Voice Confirmation:** Speech captured by the microphone is repeated back aloud (*"Is this correct? Say Yes or No."*) before the claim engine or ledger processes it.
- **Confirmation-gated udhaar & 10-second undo:** Saving credit requires an explicit `"haan"`, followed by a 10-second `"wapas"` undo window and a persistent on-device **History (`/history`)** view.

---

## 2. Implemented vs. Simulated vs. Planned Capabilities

| Capability | Status | Where Implemented |
|---|---|---|
| Deterministic dialogue engine, claim matcher, sanitizer, udhaar ledger & bilingual receipts | **Implemented** | `src/engine/core.js`, `src/engine/runner.ts` |
| Pure-JS domain logic (voice confirmation, history filtering, privacy flip-guard, VAD, live-region masking, storage quarantine) | **Implemented** | `src/logic/*.js` |
| Two-step Voice Confirmation flow (`Yes`/`No`/retry/unclear, English/Hinglish/Hindi) | **Implemented** | `src/logic/voiceConfirm.js`, `src/demo/VoiceConfirmCard.tsx`, `src/demo/useDemoController.ts` |
| Persistent Saved Udhaar History (`/history`) with search, date/sort filters, Read Aloud & Private Mode masking | **Implemented** | `src/logic/history.js`, `src/pages/HistoryPage.tsx` |
| Explicit `"haan"` save sheet (15 s engine timer) & 10-second `"wapas"` undo | **Implemented** | `src/demo/SaveSheet.tsx`, `src/demo/UndoRing.tsx` |
| Bilingual UI (`en` / `hi`), keyboard shortcuts, command palette (`Ctrl+K`), Calm mode & High-contrast theme | **Implemented** | `src/i18n/`, `src/demo/CommandPalette.tsx`, `src/styles/tokens.css` |
| Dedicated Privacy Policy (`/privacy`) & Terms (`/terms`) pages + Story landing page (`/`) | **Implemented** | `src/pages/PrivacyPolicyPage.tsx`, `TermsPage.tsx`, `HomePage.tsx` |
| Hardened static Node.js 24 server with strict CSP & path-traversal rejection + non-root read-only Docker setup | **Implemented** | `server.js`, `Dockerfile`, `docker-compose.yml` |
| UPI payment notifications & noisy shop ambient background sound | **Simulated** | `src/data/mock-alerts.ts`, `src/audio/ambient.ts` |
| Browser speech recognition (`SpeechRecognition`) & synthesis (`speechSynthesis`) | **Partially implemented** *(browser/OS dependent)* | `src/voice/stt.ts`, `src/voice/tts.ts` (full typed fallback always available) |
| Android `NotificationListenerService` alert bridge | **Planned** | Next build |
| Wispr Flow Voice Interface API adapter behind `SttPort` | **Planned** | Next build (no Wispr Flow SDK/API calls exist in current code) |
| Field trials with blind & low-vision shopkeepers | **Planned** | Not yet conducted |

---

## 3. Technology Stack & Architecture

| Layer | Actual Implementation |
|---|---|
| UI & Routing | React `19.2.9`, TypeScript `7.0.2` (strict), Vite `8.3.8`, custom History API router (`src/router.ts`) |
| Styling & Fonts | Tailwind CSS v4 (`@tailwindcss/vite`), CSS custom properties (`src/styles/tokens.css`), self-hosted `@fontsource` WOFF2 fonts (`Fraunces`, `Instrument Sans`, `Tiro Devanagari Hindi`, `Noto Sans Devanagari` for `₹` glyph support) |
| Animation & 3D | `motion` (`LazyMotion`), `gsap` `3.15.1`, `@gsap/react`, `lenis`, `three` + `@react-three/fiber` / `drei` / `postprocessing` (3D lazy-loaded after first paint on capable desktop viewports only) |
| Speech & Audio | Browser Web Speech API (`SpeechRecognition` / `speechSynthesis`) + Web Audio API (`earcons.ts`, `mic.ts`, `ambient.ts`) behind `src/ports.d.ts` |
| Storage | Browser `localStorage` with schema validation & `ks:ledger:corrupt` quarantine (`src/logic/storage.js`) |
| Server & Container | Node.js 24 built-in `http` (`server.js`), `Dockerfile` (`USER node`), `docker-compose.yml` (`read_only: true`, `cap_drop: [ALL]`) |
| Testing | Node.js built-in test runner (`node --test`) |

### Workflow Pipeline

```text
Mic Speech (STT) ─► Voice Confirmation ("I heard ... Is this correct? Yes/No")
                          │ (on Yes; bypassed only for SaveSheet haan/nahi or active wapas)
                          ▼
Typed Input / Cmd ─► metaCommands.js ──► UI Settings / Navigation
                          │
                          ▼
               core.js reduce() (deterministic engine)
                 ├─► CHECK_CLAIM ──► matchClaim() vs sanitizeAlert() feed
                 ├─► RECORD_UDHAAR ─► 15s AWAIT_CONFIRM ("haan") ─► WRITE_ENTRY ─► 10s UNDO ("wapas")
                 └─► SHOW_RECEIPT ──► ks:ledger (localStorage) ─► /history + Bilingual Receipt
```

---

## 4. Repository Structure

```text
karnasakshi/
├── src/
│   ├── App.tsx                     # Root shell, ErrorBoundary, routing (/, /demo, /history, /privacy, /terms)
│   ├── config.ts                   # App limits (15 min claim window, ₹100,000 max, 2.8 s intro cap)
│   ├── ports.d.ts                  # Adapter interfaces (SttPort, TtsPort, MicPort, EarconPort, StoragePort)
│   ├── router.ts                   # History API router & route normalization
│   ├── audio/                      # Web Audio earcons, haptics, simulated noisy-shop noise
│   ├── brand/                      # Ear-witness SVG lockup & animated mark
│   ├── components/                 # TopBar, SiteFooter, SkipLinks, Badge, Toggle, LiveRegion, LegalLayout
│   ├── data/mock-alerts.ts         # Simulated PhonePe, Google Pay, Paytm & dropped SMS/app presets
│   ├── demo/                       # DemoPage, useDemoController, VoiceConfirmCard, AnswerCard, SaveSheet, UndoRing, LedgerPanel, ReceiptCard, AlertFeed, Hud, ShortcutsModal, CommandPalette
│   ├── engine/
│   │   ├── core.js / core.d.ts     # Pure deterministic dialogue state machine & parser (111 tests)
│   │   ├── runner.ts               # Side-effect runner binding core.js to TTS, timers & ks:ledger
│   │   └── settings.tsx            # Persisted accessibility, privacy & language settings provider
│   ├── i18n/                       # en.json & hi.json catalogues + loader
│   ├── logic/                      # Pure plain-JS modules + .d.ts + .test.js (history, voiceConfirm, interpret, privacy, announce, storage, vad, sttErrors, metaCommands, earconSpecs, gpuGuard)
│   ├── motion/                     # IntroOverlay, ScrollTrigger choreography, Lenis, fine-pointer micro
│   ├── pages/                      # HomePage, HistoryPage, PrivacyPolicyPage, TermsPage
│   ├── sections/                   # 8 landing page sections (Hero, Problem, Moment, Privacy, Trust, LedgerPreview, Roadmap, FooterCta)
│   ├── styles/                     # tokens.css, base.css, fonts.css
│   ├── three/                      # Lazy WebGL background shader, VoiceOrb + OrbSvg fallback
│   └── voice/                      # Web Speech STT/TTS & mic VAD adapters
├── tests/                          # bundle.test.js, copy.test.js, docker.test.js, server.test.js, tokens.test.js, wiring.test.js
├── docs/                           # decisions.md, copy-options.md, copy-review.md, voice-checklist.md
├── public/                         # PWA manifest, icons, noise texture
├── server.js                       # Static server with CSP, security headers & traversal protection
├── Dockerfile                      # Multi-stage Node 24 Alpine non-root runtime image
├── docker-compose.yml              # Read-only, cap_drop ALL container deployment
├── package.json                    # Scripts and exact dependency pins
├── vite.config.ts                  # Vite 8 + Tailwind v4 build & chunk config
├── ppt.md                          # Hackathon Round 2 pitch deck (slide-by-slide)
└── README.md
```

---

## 5. Setup & Running Locally

### Prerequisites
- **Node.js 24+** (recommended for `node --test` and TypeScript/Vite build) or **Docker / Docker Compose v2**.
- **Google Chrome** (desktop or Android) recommended for Web Speech `SpeechRecognition` and `speechSynthesis`. Microphone access requires `https://` or `http://localhost` (`127.0.0.1`).
- No API keys or `.env` file are required.

### Option A: Node.js Development & Production Server

```bash
# 1. Install exact pinned dependencies
npm ci

# 2. Run in development mode (Vite dev server)
npm run dev

# 3. Or build production dist/ and serve with hardened Node server
npm run build
node server.js
```

Open **http://localhost:3000**.

### Option B: Docker Compose (Read-Only Non-Root Container)

> **No API keys or `.env` file are required.** The container builds and runs entirely from the source tree.

#### 1. Install Docker Desktop

Download and install **Docker Desktop** for your platform:  
https://www.docker.com/products/docker-desktop/

Docker Desktop bundles both the Docker engine and Docker Compose v2.

#### 2. Verify installed versions

```bash
docker --version          # expect Docker 24+ or later
docker compose version    # expect Docker Compose v2.20+ or later
```

#### 3. Start Docker Desktop

Launch **Docker Desktop** from your applications menu and wait until the whale icon in the system tray shows *"Docker Desktop is running"* (the engine must be running before the next step).

#### 4. Navigate to the repository

```bash
cd karnasakshi
```

#### 5. Build and start the container

```bash
docker compose up --build
```

The first run downloads the base image and builds the production bundle — this takes roughly 60–90 seconds. Subsequent starts are faster because layers are cached.

#### 6. Open the application

| Route | URL |
|---|---|
| Landing page | http://localhost:3000/ |
| Live demo | http://localhost:3000/demo |
| Udhaar history | http://localhost:3000/history |
| Health check | http://localhost:3000/healthz |

> **Browser note:** **Google Chrome** is recommended for voice input — it is the only desktop browser with reliable `SpeechRecognition` support. **Typed input is always available as a fallback** and works in every browser.

#### 7. Stop the application

Press <kbd>Ctrl</kbd>+<kbd>C</kbd> in the terminal where `docker compose up` is running, then optionally remove the container:

```bash
docker compose down
```

#### Troubleshooting

| Symptom | Fix |
|---|---|
| `Cannot connect to the Docker daemon` | Docker Desktop is not running — open it from your applications menu and wait for the engine to start. |
| `Error response from daemon: driver failed programming external connectivity: … address already in use` | Port 3000 is taken by another process. Stop that process, or start the container on a different port: `PORT=3001 docker compose up --build` and open http://localhost:3001. |
| Container exits immediately with a permission error | Ensure you are running Docker Desktop as your normal user (not root) and that the repository directory is shared with Docker (Docker Desktop → Settings → Resources → File Sharing). |

### Configuration

All environment variables are optional (see [`.env.example`](.env.example)):

| Variable | Default | Used By | Purpose |
|---|---|---|---|
| `PORT` | `3000` | `server.js` | HTTP listen port |
| `HOST` | `0.0.0.0` (container) | `server.js` | Bind address |

Application behavioral limits are defined in [`src/config.ts`](src/config.ts) (`CLAIM_WINDOW_MS = 15 * 60 * 1000`, `MAX_AMOUNT_RUPEES = 100_000`, `INTRO_MAX_MS = 2800`), while confirm (`15_000 ms`) and undo (`10_000 ms`) timers come strictly from `core.js` `SCHEDULE` effects.

---

## 6. Testing & Verification

### Available Commands

| Command | Purpose |
|---|---|
| `npm run typecheck` | Strict TypeScript verification (`tsc --noEmit`) |
| `npm test` | Runs all `*.test.js` suites via `node --test` |
| `npm run build` | Builds `dist/` and checks TypeScript project references (`tsc -b && vite build`) |
| `npm run check` | Runs `typecheck`, `test`, and `build` sequentially |

### Observed Test Coverage
- **165 unit, logic, contract, privacy, copy, token, bundle, and Docker config tests passing** (`src/engine/core.test.js`, `src/logic/*.test.js`, `tests/bundle.test.js`, `tests/copy.test.js`, `tests/docker.test.js`, `tests/tokens.test.js`, `tests/wiring.test.js`):
  - **111** tests in `core.test.js` (Hindi/Hinglish/Devanagari/English number parsing, intent matching, alert sanitization, claim matching, ledger immutability, bilingual receipts).
  - **54** tests across `src/logic/*.test.js` & `tests/*.test.js` (Voice Confirmation reply parsing & Private-Mode masking, History filtering & Private-Mode speech safety, disclosure flip-guard, `localStorage` quarantine, VAD, STT errors, WCAG contrast tokens, initial JS `< 200 KB` gzip budget, banned-word scanner).
- **17 HTTP server security & routing tests passing** (`tests/server.test.js`):
  - HTTP `200`, `text/html`, and strict CSP headers on `/`, `/demo`, `/history`, `/privacy`, `/terms`, plus `404` on traversal probes (`/../`, `/%2e%2e/`, NUL bytes) and `405` on `POST`.
  - *(Note: `tests/server.test.js` binds loopback TCP `127.0.0.1` and requires network/loopback socket permission.)*

---

## 7. Demo Walkthrough (60 Seconds)

1. Navigate to **`/demo`** (`Live demo` in the navbar).
2. Under **Simulated phone alerts**, add `PhonePe: Ramesh K ₹200 (40 s ago)`.
3. Click the **Speak** button (or press `Space`) and speak (or use **Type instead** for typed fallback):
   - Speak `Ramesh ne 250 diya?` -> Voice Confirmation repeats *"I heard: Ramesh ne 250 diya? Is this correct? Say Yes or No."*
   - Say `No` to test rejection & retry, or say `Yes` to check the alert -> reports ₹200 seen (`50 rupees less`).
4. Speak `Fifty udhaar` -> confirm `Yes` -> `SaveSheet` opens asking for `"haan"` -> press/say `Haan` -> 10-second `"wapas"` undo banner appears.
5. Say `Wapas` (or press `Backspace`) within 10 seconds to test undo; repeat without undoing to save permanently to `ks:ledger` and view the bilingual receipt.
6. Open **`/history`** (`History` in the navbar) to search, filter by date, sort entries, and test **Read Aloud** / **Read entire history aloud** with **Private mode** toggled ON vs. OFF.

---

## 8. Security, Privacy & Accessibility

- **Content Security Policy:** `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'` — no `unsafe-eval`, no CDN scripts, no analytics.
- **On-Device Storage Keys:** Strictly `ks:ledger`, `ks:ledger:corrupt` (quarantine), `ks:private`, `ks:reveal`, `ks:lang`, `ks:calm`, `ks:mute`, and `ks:intro-seen`.
- **Hidden DOM Masking:** When Private mode and Show figures are both OFF, sensitive names and amounts are excluded from the DOM (`₹•••` / `Amount hidden`), live announcements (`LiveRegion.tsx`), Voice Confirmation prompts, and History Read Aloud scripts.
- **Accessibility Controls:** `>= 48 px` hit targets (`96–160 px` voice trigger), `3 px` focus ring (`--focus`), keyboard shortcuts (`?` for list, `Ctrl/⌘ + K` command palette), **Calm mode**, **High contrast** mode (`21:1` `#FFFFFF` on `#000000`), and full typed parity when mic/speech APIs are unavailable.

---

## 9. Known Limitations & Next Build

1. **Simulated Alerts:** Real UPI notifications are not read; Android `NotificationListenerService` is the next build.
2. **Browser Speech Dependency:** Chrome's `SpeechRecognition` sends audio to Chrome's cloud service (failing offline) and is unsupported in some browsers/contexts; typed input works offline everywhere.
3. **Wispr Flow Not Yet Wired:** `SttPort` (`src/ports.d.ts`) is prepared for future Wispr Flow Voice Interface API integration, pending backend token proxy and user opt-in.
4. **Pending Field Validation:** The app has not yet been field-tested in live kirana shops or with blind/low-vision shopkeepers.
5. **Single-Currency / Whole Rupees:** Supports integer rupee amounts (`1` to `100,000`) and English/Hindi/Hinglish phrasing; no split-payment aggregation or duplicate-alert locking yet.

---

## 10. References & Documentation

- Pitch Deck: [`ppt.md`](ppt.md)
- Engineering Decisions & Font/Cleanup Notes: [`docs/decisions.md`](docs/decisions.md)
- Manual Browser Voice Testing Checklist: [`docs/voice-checklist.md`](docs/voice-checklist.md)
- External Standards & Docs: [NPCI UPI Statistics](https://www.npci.org.in/what-we-do/upi/product-statistics) · [W3C WCAG 2.2](https://www.w3.org/TR/WCAG22/) · [MDN Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API) · [Wispr Flow API Docs](https://docs.wisprflow.ai) · [Android NotificationListenerService](https://developer.android.com/reference/android/service/notification/NotificationListenerService)
