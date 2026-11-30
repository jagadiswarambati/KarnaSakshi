# KarnaSakshi (कर्णसाक्षी) — Pitch Deck

**Event:** Scaler × Wispr Flow — India Runs on Voice Hackathon, Round 2  
**Theme:** Livelihoods and Small Business · Everyday Access for All  
**Product Status:** Frontend web prototype with simulated UPI alerts and browser speech (`/` · `/demo` · `/history` · `/privacy` · `/terms`)

---

## Slide 1: KarnaSakshi ("Ear-Witness")

**Main Takeaway:** KarnaSakshi is a voice-first payment-alert checker and udhaar ledger built for blind and low-vision shopkeepers, using private audio feedback and explicit spoken confirmation before saving any record.

### Slide Content
- **The Name:** *KarnaSakshi* (कर्णसाक्षी) means "ear-witness" — the phone reports what incoming alerts say privately into the shopkeeper's ear, without claiming bank settlement.
- **Core Workflow:** Ask by voice -> Repeat back heard speech (*"Is this correct? Say Yes or No."*) -> Compare claim against sanitized alerts -> Confirm udhaar with explicit `"haan"` -> 10-second `"wapas"` undo -> Persistent on-device History & bilingual receipt.
- **Honesty Principle:** Current UPI alerts in this web build are **simulated**; real Android notification access is planned for the next build.

### Speaker Notes
- Open with the core counter moment: a customer claims they paid ₹250 and asks for ₹50 udhaar, while the shopkeeper cannot visually check their phone screen.

---

## Slide 2: The Problem at the Shop Counter

**Main Takeaway:** Blind and low-vision shopkeepers face an asymmetric trust and privacy gap during small-ticket digital payments that public soundboxes do not solve.

### Slide Content
- **The 5-Second Counter Dilemma:** When a customer says *"Bhaiya, ₹250 bhej diya, ₹50 udhaar"*, a shopkeeper who cannot see the screen faces three poor options:
  1. **Trust blindly:** Absorbs short payments, stale screenshots, or payment collect requests mistaken for credits.
  2. **Public soundbox / bystander help:** Broadcasts customer payment amounts aloud to everyone nearby or requires handing a personal phone to strangers.
  3. **Slow screen-reader navigation:** Swiping through noisy notification trays while customers wait creates queue pressure and exposes balances or OTPs.
- **Why Collect Requests Matter:** Payment collect prompts look visually/textually similar to payment alerts unless explicitly flagged as *"payment request, not a payment."*

### References
- [W3C Web Content Accessibility Guidelines (WCAG) 2.2 (5 Oct 2023)](https://www.w3.org/TR/WCAG22/)

### Speaker Notes
- Emphasize that KarnaSakshi does not try to replace a shopkeeper's bank app; it eliminates screen-checking friction and public audio leakage during busy counter hours.

---

## Slide 3: Target Users & Addressable Market (India)

**Main Takeaway:** Micro-retail in India processes billions of sub-₹500 UPI payments monthly, while visual impairment affects millions of working-age and older citizens across rural and urban trade.

### Slide Content
- **Verified Ecosystem Context:**
  - **UPI Scale:** In October 2026, NPCI recorded **2,546.67 crore (25.47 billion)** UPI transactions worth **₹31.53 lakh crore** across **758 live member banks**; approximately **86% of UPI merchant transactions are below ₹500** ([NPCI UPI Product Statistics](https://www.npci.org.in/what-we-do/upi/product-statistics); [PIB India](https://pib.gov.in)).
  - **Visual Impairment in India:** Census 2011 recorded **2.68 crore** persons with disabilities (**2.21%** of India's population), with **~50.33 lakh (5.03 million)** reporting disability in seeing — the largest single disability category, with **74.8%** residing in rural/semi-urban areas ([Census of India](https://censusindia.gov.in); [PIB India](https://pib.gov.in)).
  - **Global Low-Vision Baseline:** WHO reports **2.2 billion** people globally with vision impairment (at least **1 billion** unaddressed or preventable) and **826 million** affected by near-vision presbyopia ([WHO Fact Sheet, 2023](https://www.who.int/news-room/fact-sheets/detail/blindness-and-visual-impairment)).
  - **MSME Trading Base:** India's Udyam & Udyam Assist portals crossed **10 crore registrations** by October 2026, with retail and wholesale trade accounting for **4+ crore** registered micro-enterprises ([Ministry of MSME](https://msme.gov.in); [PIB India](https://pib.gov.in)).
- **Transparent Addressable Market Calculation (Bottom-Up Assumptions):**
  - *Primary Wedge (Blind & Low-Vision Micro-Merchants):* Assuming **2–4%** of India's ~50.33 lakh visually impaired population run or co-manage micro-retail/vending counters (~**1.0–2.0 lakh** shopkeepers — *explicit assumption; no official census breakdown of blind shopkeepers exists*).
  - *Secondary Expansion (Presbyopic / Elderly & Hands-Busy Kiranas):* Targeting **1–5%** of the ~4 crore Udyam-registered trading micro-enterprises yields **4–20 lakh** addressable counters (*calculated estimate*).
- **Proposed Future Opportunities (Not Yet Validated):** Field trials with accessibility trainers and blind shopkeeper associations are planned and have not yet been conducted.

### References
- [NPCI UPI Product Statistics (2026)](https://www.npci.org.in/what-we-do/upi/product-statistics)
- [World Health Organization — Blindness and Visual Impairment (2023)](https://www.who.int/news-room/fact-sheets/detail/blindness-and-visual-impairment)
- [Ministry of MSME, Government of India](https://msme.gov.in)
- [Press Information Bureau (PIB India)](https://pib.gov.in)

---

## Slide 4: Solution — How KarnaSakshi Works

**Main Takeaway:** A deterministic, private-by-default voice workflow checks simulated payment alerts, verifies spoken intent before acting, and records udhaar only after explicit approval.

### Slide Content
1. **Two-Step Voice Confirmation (New):** Microphone input (`SpeechRecognition`) is converted to text and read aloud back to the user (*"I heard: ... Is this correct? Say Yes or No."*). Rejected (`No`/`Nahi`) or silent/unclear speech is discarded without touching the ledger.
2. **Claim Matching (`src/engine/core.js`):** Compares claimed amount and time window (15 min) against sanitized alerts, reporting status: exact match, shortfall (`₹50 less`), excess, `No alert found`, or **`Payment request, not a payment`**.
3. **Explicit Save Gate & 10-Second Undo:** Saving udhaar requires a spoken/tapped **`"haan"`** after read-back (15 s confirm timeout). Saved entries enter a **10-second `"wapas"` undo window** before finalizing a bilingual Hindi/English receipt.
4. **Persistent History (`/history`):** Confirmed, non-voided entries persist in `localStorage` (`ks:ledger`) with customer search, date/sort filters, and **Read Aloud** (per-entry or full history) governed by Private Mode.

### Speaker Notes
- Point out why voice confirmation + `"haan"` save gate work without conflict: short `"haan"`/`"nahi"` inside an open SaveSheet or `"wapas"` inside the 10 s undo ring pass straight through to `core.js`.

---

## Slide 5: Honesty & Safety Guardrails

**Main Takeaway:** KarnaSakshi never claims payment verification, never speaks customer amounts on an open speaker, and keeps hidden figures out of the DOM.

### Slide Content
- **Strict Honesty Language Policy:** Words such as *"verified"*, *"confirmed"*, *"guaranteed"*, *"payment successful"*, and *"bank-grade"* are banned across all UI copy and speech (enforced by automated tests in `tests/copy.test.js` and documented in `/` under *What we will never say*).
- **Input Sanitization (`sanitizeAlert`):** Drops unknown apps, strips raw notification text, and blocks messages containing OTPs, PINs, or account balances before data reaches UI or TTS.
- **Privacy Mode & DOM Masking (`privacy.js`, `announce.js`):**
  - Customer names and rupee amounts are **spoken only when Private Mode (earbud) is ON**.
  - When Private Mode and Show Figures are both OFF, real values are omitted from the DOM (`₹•••` / `Amount hidden`), never CSS-blurred.
  - **Flip Guard:** Turning visibility OFF while awaiting `"haan"` automatically feeds `"nahi"` to cancel the save.

### Speaker Notes
- Judges can inspect `tests/copy.test.js` and `tests/wiring.test.js` to confirm these guardrails are enforced at the test level, not just UI prose.

---

## Slide 6: Actual Implementation Status vs. Roadmap

**Main Takeaway:** All frontend dialogue, voice confirmation, local history, and privacy tests run today; real phone notification access and Wispr Flow API integration are planned next builds.

### Slide Content

| Capability | Current Status | Evidence in Repository |
|---|---|---|
| Dialogue engine, matcher, sanitizer, udhaar & receipts | **Implemented** | `src/engine/core.js` (111 unit tests) |
| Two-step Voice Confirmation (`Yes`/`No`/retry/unclear) | **Implemented** | `src/logic/voiceConfirm.js`, `VoiceConfirmCard.tsx` |
| Persistent History (`/history`), search, filter & Read Aloud | **Implemented** | `src/logic/history.js`, `src/pages/HistoryPage.tsx` |
| Hindi / Hinglish / English parsing & bilingual UI | **Implemented** | `src/i18n/en.json`, `hi.json`, `core.js` |
| Accessibility (WCAG 2.2 AA tokens, Calm mode, 200%/400% zoom) | **Implemented** | `tokens.test.js`, `LiveRegion.tsx`, `SkipLinks.tsx` |
| UPI payment notifications & noisy shop ambient simulator | **Simulated** | `src/data/mock-alerts.ts`, `src/audio/ambient.ts` |
| Chrome cloud STT (`SpeechRecognition`) & OS TTS voices | **Partially implemented** | Browser-dependent (`src/voice/stt.ts`, `tts.ts`); typed fallback complete |
| Android `NotificationListenerService` alert bridge | **Planned** | Documented in `/terms` & Roadmap; not built |
| Wispr Flow API / Android dictation integration | **Planned** | Architectural adapter boundary (`SttPort` in `src/ports.d.ts`) |

---

## Slide 7: Architecture & Technology Stack

**Main Takeaway:** Clean ports-and-adapters separation isolates deterministic JavaScript decision logic from browser speech, storage, and UI rendering.

### Slide Content
- **Frontend Stack:** React 19 (`19.2.9`), TypeScript (`7.0.2` strict), Vite (`8.3.8`), Tailwind CSS v4 (`@tailwindcss/vite`), self-hosted `@fontsource` fonts (including `Noto Sans Devanagari` for `₹` fallback), `lucide-react`, `cmdk`.
- **Visual & Motion Layer (Lazy / Reduced-Motion Safe):** GSAP (`3.15.1`), `@gsap/react`, Lenis, `motion` (`LazyMotion`), Three.js / React Three Fiber / drei / postprocessing (loaded after first paint on capable viewports only; static fallback on `<900px` mobile and Calm mode).
- **Pure Logic Layer (`src/engine/` & `src/logic/`):** 11 framework-free ES modules (`core.js`, `history.js`, `voiceConfirm.js`, `interpret.js`, `privacy.js`, `announce.js`, `storage.js`, `vad.js`, `sttErrors.js`, `metaCommands.js`, `earconSpecs.js`, `gpuGuard.js`) tested directly with `node --test`.
- **Hosting & Security:** Custom static Node.js 24 server (`server.js`) with strict CSP (`default-src 'self'`, no `unsafe-eval`), path-traversal rejection, and non-root read-only Docker setup (`Dockerfile`, `docker-compose.yml`).

### References
- [Vite Documentation](https://vite.dev/)
- [React Three Fiber Documentation](https://r3f.docs.pmnd.rs/)

---

## Slide 8: Voice Providers, Wispr Flow & Third-Party Risks

**Main Takeaway:** Today's prototype uses browser Web Speech APIs with zero external keys; Wispr Flow is not yet integrated in code but fits directly behind `SttPort` for noisy Indian shops.

### Slide Content
- **Current Repository State (Truthful Disclosure):**
  - **Zero Wispr Flow code exists in the repo today.** Current STT uses browser `SpeechRecognition` (`src/voice/stt.ts`) and TTS uses `window.speechSynthesis` (`src/voice/tts.ts`). No API keys or `.env` secrets are required.
- **How Wispr Flow Fits in Next Build (Proposed Future Integration):**
  - Wispr Flow provides a **Voice Interface API** (`/ws` WebSocket & `/api` REST accepting 16 kHz WAV audio across 100+ languages with filler removal, name accuracy, and mid-sentence self-correction like *"200, no 250"*) and a **native Android floating dictation bubble** ([Wispr Flow Docs](https://docs.wisprflow.ai); [Wispr Flow Pricing](https://wisprflow.ai/pricing)).
  - **Code Seam:** Swapping `createSttAdapter()` behind `SttPort` (`src/ports.d.ts`) enables Wispr Flow streaming without editing `core.js` or UI state.
- **Cost & Availability Risks + Mitigations:**
  - *Chrome Web Speech API:* Sends audio to vendor cloud (fails offline) and varies in Hinglish/Hindi accuracy -> mitigated via `Type instead` input, `sttErrors.ts`, and 12 s hard cap.
  - *Wispr Flow API / Subscriptions:* Paid tiers (`$15/mo` Pro; metered API pricing) would burden micro-merchants unless subsidized or selectively invoked -> requires token-proxy backend, usage capping, and explicit audio-transmission consent under `/privacy`.
  - *Browser Storage (`localStorage`):* May be cleared or blocked -> mitigated via `isStorageAvailable()` memory fallback and `ks:ledger:corrupt` quarantine.

### References
- [Wispr Flow Voice Interface API Documentation](https://docs.wisprflow.ai)
- [Wispr Flow Pricing](https://wisprflow.ai/pricing)
- [MDN Web Speech API Documentation](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API)

---

## Slide 9: Engineering Verification & Measured Benchmarks

**Main Takeaway:** Deterministic tests, server security probes, accessibility keyboard checks, and end-to-end voice/history flows were run and verified directly against the built bundle.

### Slide Content
- **Automated Test Suite (`node --test`):** **182 / 182 passing tests** (165 engine/logic/wiring/copy/tokens/bundle/Docker tests + 17 HTTP server security, CSP & path-traversal tests across `/`, `/demo`, `/history`, `/privacy`, `/terms`).
- **Bundle Budget:** Initial static JS payload = **`151.79 KB` gzip** (under the `200 KB` gzip limit; Three.js chunk lazy-loaded).
- **End-to-End Browser Verification (Headless Chrome CDP with shimmed Web Speech APIs):**
  - Verified full Voice Confirmation loop: captured speech repeat -> `"No"` discard -> silent/unclear retry -> `"Yes"` -> `SaveSheet` `"Haan"` -> 10 s `"Wapas"` voice undo -> `/history` persistence, search/filtering, and Private Mode masking on **Read Aloud**.
  - Verified zero console/CSP errors and zero horizontal overflow at `1440×900`, `390×844`, `200%`, and `400%` zoom (`320 px` width).
  - *Unverified in live conditions:* Real Android `NotificationListenerService` events, noisy-shop mic accuracy, and trials with blind shopkeepers.

### References
- [W3C WCAG 2.2 Specification](https://www.w3.org/TR/WCAG22/)

---

## Slide 10: Launch & Go-to-Market Strategy

**Main Takeaway:** Grow trust through disability advocacy NGOs and controlled Android pilots first, keeping counter software free for shopkeepers while monetizing B2B ecosystem distribution later.

### Slide Content
- **Phase 1 — Accessibility Co-Design & Android Companion (Next Build):**
  - Build Android `NotificationListenerService` companion ([Android Developer Docs](https://developer.android.com/reference/android/service/notification/NotificationListenerService)) requiring explicit user notification-access grant, zero bank logins, and local parsing.
  - Partner with Indian blind-welfare organizations, digital-literacy trainers, and vocational centers for controlled usability trials (measuring actual latency, error rates, and Hinglish/regional phrasing).
- **Phase 2 — Community & Language Rollout (Calculated Strategy):**
  - Expand beyond English/Hindi to regional merchant languages (Marathi, Tamil, Telugu, Bengali, Gujarati) behind modular i18n JSON catalogues and Wispr Flow / on-device STT adapters.
  - Distribute zero-cost app to kirana merchants alongside existing Bluetooth/wired single-earbud hardware (`₹200–₹400` commodity hardware — no proprietary soundbox required).
- **Phase 3 — Sustainable Economics (Proposed Future Opportunities):**
  - Keep core alert-reading and local udhaar ledger **free** for blind/low-vision micro-merchants.
  - Explore B2B sponsorship / CSR / fintech accessibility partnerships (merchants' existing PSPs or MSME financial-inclusion programs) and optional cloud backup tiers for multi-counter shops.

### References
- [Android NotificationListenerService Reference](https://developer.android.com/reference/android/service/notification/NotificationListenerService)
- [Ministry of MSME — Udyam Ecosystem](https://msme.gov.in)

---

## Consolidated Bibliography

1. **National Payments Corporation of India (NPCI).** *UPI Product Statistics (Monthly Volume & Value through Oct 2026).* Accessed Nov 2026. [https://www.npci.org.in/what-we-do/upi/product-statistics](https://www.npci.org.in/what-we-do/upi/product-statistics)
2. **Press Information Bureau (PIB), Government of India.** *Digital Payments / UPI Micro-Merchant Adoption & Udyam MSME Registration Milestones (FY 2025–26 / Oct 2026).* [https://pib.gov.in](https://pib.gov.in)
3. **Ministry of Micro, Small and Medium Enterprises (MSME).** *Udyam Registration & Trading Enterprise Framework.* Government of India. [https://msme.gov.in](https://msme.gov.in)
4. **Office of the Registrar General & Census Commissioner, India.** *Census of India 2011 — Data on Disability (Visual Impairment & Rural/Urban Distribution).* [https://censusindia.gov.in](https://censusindia.gov.in)
5. **World Health Organization (WHO).** *Blindness and Vision Impairment — Fact Sheet.* August / October 2023. [https://www.who.int/news-room/fact-sheets/detail/blindness-and-visual-impairment](https://www.who.int/news-room/fact-sheets/detail/blindness-and-visual-impairment)
6. **World Wide Web Consortium (W3C).** *Web Content Accessibility Guidelines (WCAG) 2.2.* W3C Recommendation, 5 October 2023. [https://www.w3.org/TR/WCAG22/](https://www.w3.org/TR/WCAG22/)
7. **Wispr Flow.** *Voice Interface API Documentation (WebSocket `/ws`, REST `/api`, Auto-Edits & 100+ Languages).* [https://docs.wisprflow.ai](https://docs.wisprflow.ai)
8. **Wispr Flow.** *Plans & Pricing (Free, Pro $15/mo, Growth, Enterprise).* [https://wisprflow.ai/pricing](https://wisprflow.ai/pricing)
9. **Mozilla Developer Network (MDN).** *Web Speech API (`SpeechRecognition`, `SpeechSynthesis`, Privacy & Browser Support).* [https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API)
10. **Google Android Developers.** *`NotificationListenerService` API Reference & `BIND_NOTIFICATION_LISTENER_SERVICE` Permission.* [https://developer.android.com/reference/android/service/notification/NotificationListenerService](https://developer.android.com/reference/android/service/notification/NotificationListenerService)
