# KarnaSakshi (कर्णसाक्षी) — "Ear-Witness"

**A voice-first payment-claim checker and udhaar ledger for shopkeepers who cannot see their phone screen.**

Built for the Scaler × Wispr Flow *India Runs on Voice* hackathon, Round 2.
Theme: **Livelihoods and small business** (with **Everyday access for all**).

> **Honest status:** UPI alerts in this prototype are **simulated**. The Android notification reader is the *next* build, not part of this one. Nothing in this app says a payment is "verified".

---

## The problem in one scene

A customer buys ₹400 of goods and says, *"Bhaiya, ₹250 bhej diya, ₹150 udhaar."*
A sighted shopkeeper glances at an alert. A blind shopkeeper has three bad options: trust the claim, let a soundbox announce amounts to the whole street without linking them to a customer, or hand his phone to a stranger. Each costs money, privacy or independence.

KarnaSakshi is built for that five-second moment:

1. He presses **one trigger** and asks: *"Ramesh ne ₹250 diya?"*
2. The app checks the payment alerts on the phone (amount and time are the main evidence, the payer name is only a hint).
3. It answers **privately, in his ear**: *"One alert seen. PhonePe, 200 rupees from Ramesh K, 40 seconds ago. That is 50 rupees less."*
4. He says *"Fifty udhaar"*. The app reads back the name and amount, waits for *"haan"*, saves to a ledger **on the device**, and allows **10 seconds to say "wapas"** (undo).
5. A short Hindi + English receipt is ready to send.

Nothing is written to the ledger without a spoken or typed confirmation, and never when the figures can be neither heard (private mode on) nor seen ("Show figures" on).

---

## Run it (judges: this is the 60-second path)

Requirements: Docker with Compose v2. **No API keys. No `.env` file needed.**

```bash
git clone <YOUR-PUBLIC-REPO-URL> karnasakshi
cd karnasakshi
docker compose up --build
```

Open **http://localhost:3000** in **Chrome (desktop or Android)** for microphone input. Voice input support varies by browser, and typed input works everywhere.

- Microphone input only works on `localhost` or HTTPS (browser rule for secure contexts).
- If the microphone or a Hindi voice is not available, use the **"Type instead"** box. Every feature works by typing.
- If port 3000 is busy, change the left side of `"3000:3000"` in `docker-compose.yml`.

Run the tests (no install step, no dependencies):

```bash
docker compose run --rm app node --test
# or, with Node 24+ installed locally:
npm test
```

---

## Try the demo flow (about 40 seconds)

The page has a **"Simulated phone"** panel. It stands in for the shopkeeper's notifications.

1. In the panel, press **"PhonePe: Ramesh K ₹200 (40 s ago)"**.
2. Press the big **Speak** button (or press **Space**) and say or type: **"Ramesh ne 250 diya?"**
3. Listen: one alert, ₹200, ₹50 less.
4. Say or type: **"Fifty udhaar"** → hear the read-back → say **"haan"**.
5. Say **"wapas"** within 10 seconds to undo.
6. Wait out the 10-second undo window. The receipt then appears with **Copy** and **WhatsApp** buttons.

Other presets show the safety behaviour: a **payment request** (warned, not counted), a **bank SMS with balance and OTP** (ignored, never spoken), and an **app outside the allowed list** (ignored).

By design, figures on screen are **masked**. Use **"Show figures (demo)"** in Settings to reveal them for a sighted helper or a video.

---

## Voice commands

| You say (examples) | What happens |
|---|---|
| "Ramesh ne 250 diya?", "Did Ramesh pay 250?", "रमेश ने ढाई सौ दिया?" | Checks alerts, speaks what it saw |
| "Fifty udhaar", "50 udhaar", "udhaar likh do" | Prepares an udhaar entry and reads it back |
| "Cash" / "nakad" | Reminds you to collect the difference in cash (no ledger write) |
| "Haan" / "yes" / "हाँ" | Confirms the entry being read back |
| "Nahi" / "cancel" / "रुको" | Cancels, saves nothing |
| "Wapas" / "undo" / "वापस" | Removes the latest entry within 10 seconds |
| "Ramesh ka udhaar kitna?" | Speaks that customer's udhaar total (private mode only) |

Amounts can be digits, English words, or Hindi number words (for example "do sau pachas", "dhai sau", "dedh sau", "ढाई सौ").

---

## What it says, and what it will never say

| It reports | It never does |
|---|---|
| Which app sent an alert, the amount, and how long ago | Say "verified" or "confirmed payment" |
| "No alert seen" plus advice to check the bank app before handing over anything valuable | Treat "no alert" as proof of non-payment |
| A **payment request** is *not* a payment: "do not approve it" | Count requests as money received |
| That the payer name differs from the name you said | Reject a payment only because the name differs |
| Nothing about balances, OTPs, PINs or card data | Speak or store balances or OTPs |
| Amounts and names **only in private mode** (earbud toggle on) | Speak amounts aloud when private mode is off |
| An udhaar entry only when you can hear the read-back (private mode) or see it (figures shown) | Ask for a "haan" you cannot hear or see |

---

## Architecture

No framework, no build step, **zero runtime dependencies**. A deterministic rules engine does all payment matching. There is **no LLM and no network call** in the answer path, so it cannot hallucinate a payment.

```
 voice / typed text
        |
   [STT adapter]  <-- port: swap Web Speech for any other engine
        |
   utterance --> intents (Hinglish/English/Devanagari) --> amounts, names
        |
   dialogue state machine (pure reducer) --effects--> speak / write ledger / timers
        |                                   |
   matcher (amount + time first,            ledger (device storage, undo)
   name as a hint)                          receipt (Hindi + English)
        ^
   sanitizer  <-- alert source port: Simulator (now) | Webhook (optional) | Android (next)
        |
   [TTS adapter] --> earbud
```

```
server/    tiny Node HTTP server: static files, /healthz, /api/config, optional /api/alerts
public/    index.html, styles.css, app.js (composition root)
  core/    pure logic: numbers, translit, intents, sanitizer, matcher, dialogue, ledger, receipt, messages
  adapters/ stt, tts, storage, alert sources
tests/     node:test unit tests for every core module
```

---

## Six engineering pillars (how each is enforced in code)

| Pillar | Concrete practice in this repo |
|---|---|
| **1. Security and privacy** | Strict Content-Security-Policy, no inline scripts or styles, no `eval`, no `innerHTML` with dynamic data. Raw notification text is never stored or logged. Speech strings are built only from whitelisted fields (construct, do not filter). Container runs as non-root, read-only filesystem, all Linux capabilities dropped. Webhook (optional) needs a bearer token compared in constant time. |
| **2. Reliability** | Starts with no keys and no `.env`. Every external capability (speech input, speech output, storage, network) is feature-detected and has a fallback. Corrupt stored data is quarantined, not crashed on. Health check in Compose. Graceful shutdown. |
| **3. Code quality and testability** | Pure functions and a pure dialogue reducer with explicit effects. Clock is injected, so time-based behaviour is testable. JSDoc types. Small modules with one responsibility. `node:test` suites for every core module, including Hindi number words and Devanagari names. |
| **4. Adaptability** | Ports and adapters for speech-to-text, text-to-speech, storage and alert sources. Message catalogue per locale (English-India and Hindi), with a test that both have identical keys. Allowed apps, claim window and limits are configuration. |
| **5. Performance** | Local decision time is a few milliseconds. No framework, no CDN, no web fonts. Total front-end payload kept small. Speech services dominate latency, so the UI shows status immediately. |
| **6. Accessibility and inclusive UX** | One large trigger plus **Space** key. Barge-in (press again to interrupt speech). Live-region status, labelled controls, visible focus, high contrast, 48px+ touch targets, reduced-motion support. Typed fallback always visible. Masked screen output protects privacy on a shared screen. |

These six are our own engineering checklist, not an industry standard.

---

## Configuration

All optional. See `.env.example`. The app starts without a `.env` file.

| Variable | Default | Meaning |
|---|---|---|
| `PORT` | `3000` | Port inside the container |
| `HOST` | `0.0.0.0` | Bind address inside the container |
| `CLAIM_WINDOW_MINUTES` | `15` | How far back alerts count for a claim |
| `MAX_AMOUNT_RUPEES` | `100000` | Largest amount the app will accept |
| `ALERT_WEBHOOK_TOKEN` | *(empty)* | If empty, the webhook inbox is **disabled**. If set, enables `POST /api/alerts` |

---

## Dependencies and what happens if they fail

| Dependency | Used for | If costly or unavailable |
|---|---|---|
| Browser speech recognition (Web Speech API) | Voice input | In Chrome, audio is sent to the browser vendor's speech service, so **voice input needs internet and is not private to the device**. It is unsupported in some browsers. Fallback: typed input. The speech layer is a port, so another engine (for example on-device or a dedicated voice service) can be plugged in. |
| Browser speech synthesis | Voice output | Voice availability differs by device. Fallback: English voice, then on-screen text. |
| Browser device storage | Ledger | If blocked, the app warns and keeps data in memory for the session. |
| Docker + Node | Running the demo | Static assets and one small server. No paid services. |

Privacy note: payment alerts and the ledger stay on the device (in this build, in the browser). **Spoken audio is processed by the browser's speech service** when you use voice input. We say this plainly because the user base is privacy-sensitive.

---

## Limits of this prototype

- Alerts are **simulated**. Real notification formats and app identifiers must be captured from real devices before the Android build.
- A customer paying in two parts for one bill is not combined into one match.
- The same alert can be used for two different claims. A "already counted" guard is planned, not built.
- Whole rupees only. Paise are not parsed.
- Hindi and English only. Speech accuracy in a noisy shop is not yet measured.
- Earbud detection is a **manual toggle**. A web page has no dependable way to know an earbud is connected.
- Not tested with real blind shopkeepers yet. The design comes from the scenario above, not from field research. **[Add interview notes here once you have them.]**

## What is next

1. Android companion that reads the shopkeeper's own notifications with permission (no bank login).
2. Field trials with blind and low-vision shopkeepers and accessibility trainers.
3. Duplicate-alert guard and split payments.
4. More Indian languages through the speech port.
5. Elderly and hands-busy shopkeepers as a second user group.

---

## Team and links

- Team: **[names]**
- Demo video: **[YouTube link]**
- Pitch deck: **[PDF link or `docs/`]**
- Live link (optional): **[URL]**

## License

**[Choose a license, for example MIT, and add a LICENSE file.]**
#   K a r n a S a k s h i  
 