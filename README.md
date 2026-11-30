# KarnaSakshi (कर्णसाक्षी) — Ear-Witness

**A voice-first payment-claim checker and udhaar ledger for shopkeepers who cannot see their phone screen.**

<p align="center">
  <strong>Scaler × Wispr Flow — India Runs on Voice | Round 2</strong><br/>
  Theme: Livelihoods and Small Business · Everyday Access for All
</p>

---

## About the Project

KarnaSakshi helps blind and low-vision shopkeepers independently handle payment claims and customer credit (udhaar) through voice interaction.

Imagine a customer buying ₹400 worth of goods and saying:

> "Bhaiya, ₹250 bhej diya, ₹150 udhaar."

A sighted shopkeeper can quickly check the payment notification. A blind shopkeeper may have to trust the customer's claim, rely on a public soundbox, or ask someone else to check their phone.

KarnaSakshi addresses this problem by providing **private, voice-based payment information and a confirmation-driven credit ledger.**

### How it works

1. **Ask:** The shopkeeper presses one large trigger and asks, "Ramesh ne ₹250 diya?"
2. **Check:** The app examines available payment alerts using amount and time as primary matching signals. The payer name is only a hint.
3. **Listen:** It privately reports what the simulated alert contains, for example: "One alert seen. PhonePe, 200 rupees from Ramesh K, 40 seconds ago. That is 50 rupees less."
4. **Record:** The shopkeeper says "Fifty udhaar." The app reads back the customer's name and amount and waits for confirmation.
5. **Undo:** The latest ledger entry can be reversed by saying "Wapas" within 10 seconds.
6. **Receipt:** A Hindi and English receipt becomes available to copy or share through WhatsApp.

**Important:** UPI alerts are simulated in this prototype. No real payment is verified, and the Android notification reader is planned for a future build.

---

## Key Features

| Feature | Description |
|---|---|
| Voice-first interaction | Speak or type commands in English, Hinglish or Hindi |
| Payment-claim checking | Compare claims against available simulated alerts |
| Intelligent matching | Prioritises amount and time; treats payer name as a hint |
| Udhaar ledger | Maintain customer credit records locally |
| Spoken confirmation | No ledger entry without confirmation |
| 10-second undo | Reverse the latest entry within the undo window |
| Private mode | Prevents amounts and names from being spoken without the earbud toggle enabled |
| Sensitive-data filtering | Ignores balances, OTPs, PINs and unsupported notifications |
| Payment-request detection | Warns users that payment requests are not received payments |
| Bilingual receipts | Generate Hindi and English receipts |
| Accessibility-focused UI | Large controls, keyboard support, high contrast and typed fallback |
| Offline-first decision logic | Core matching and ledger operations require no external API |

---

## Quick Start

### Requirements

- Docker
- Docker Compose v2
- Chrome recommended for microphone input

No API keys or `.env` file are required.

### 1. Clone the repository

```bash
git clone <YOUR-PUBLIC-REPO-URL>
cd karnasakshi
```

### 2. Start the application

```bash
docker compose up --build
```

### 3. Open the application

Visit:

**http://localhost:3000**

Use Chrome on desktop or Android for the best microphone compatibility.

> **Note:** Microphone access requires HTTPS or localhost. If voice recognition or Hindi speech is unavailable, use the built-in **Type instead** option. All core features remain accessible through typed input.

If port 3000 is already occupied, change the host-side port in `docker-compose.yml`:

```yaml
ports:
  - "3001:3000"
```

The application will then be available at `http://localhost:3001`.

---

## 60-Second Demo

The prototype includes a **Simulated Phone** panel to demonstrate how payment alerts are processed.

| Step | Action |
|---|---|
| 1 | Select `PhonePe: Ramesh K ₹200 (40 s ago)` |
| 2 | Press the large **Speak** button or Space |
| 3 | Ask: `Ramesh ne 250 diya?` |
| 4 | Listen to the alert information and ₹50 difference |
| 5 | Say: `Fifty udhaar` |
| 6 | Listen to the read-back and say `Haan` |
| 7 | Say `Wapas` within 10 seconds to undo |
| 8 | After the undo window expires, view the receipt and use Copy or WhatsApp |

### Additional safety demonstrations

- **Payment request:** Warns the shopkeeper instead of counting it as received money.
- **Bank SMS:** Ignores sensitive information such as balances and OTPs.
- **Unsupported app:** Ignores alerts from applications outside the allowed list.

By default, figures are masked on screen. Enable **Show figures (demo)** in Settings when a sighted helper or judge needs to see them.

---

## Voice Commands

| Command | Expected behaviour |
|---|---|
| `Ramesh ne 250 diya?` | Checks available alerts |
| `Did Ramesh pay 250?` | Checks available alerts |
| `रमेश ने ढाई सौ दिया?` | Checks available alerts in Hindi |
| `Fifty udhaar` | Prepares a ₹50 credit entry |
| `50 udhaar` | Prepares a ₹50 credit entry |
| `Udhaar likh do` | Starts the credit-entry flow |
| `Cash` / `Nakad` | Reminds the shopkeeper to collect the difference in cash |
| `Haan` / `Yes` / `हाँ` | Confirms the pending entry |
| `Nahi` / `Cancel` / `रुको` | Cancels the pending entry |
| `Wapas` / `Undo` / `वापस` | Reverses the latest entry within 10 seconds |
| `Ramesh ka udhaar kitna?` | Reads Ramesh's outstanding credit in private mode |

### Supported amount formats

- Numeric: `250`
- English: `Two hundred fifty`
- Hindi: `Do sau pachas`
- Hindi number variations: `Dhai sau`, `Dedh sau`
- Devanagari: `ढाई सौ`

---

## Safety and Privacy by Design

KarnaSakshi is designed to communicate what an alert says, not to certify that money has arrived.

### What the application reports

- Application that generated the alert.
- Amount mentioned in the alert.
- Time elapsed since the alert.
- Whether the amount matches the customer's claim.
- Whether the payer name differs from the name provided.
- Whether a payment alert was found.

### What the application never claims or does

- Never labels a payment as verified or confirmed.
- Never treats the absence of an alert as proof of non-payment.
- Never counts a payment request as received money.
- Never speaks or stores balances, OTPs, PINs or card information.
- Never speaks amounts or names when private mode is disabled.
- Never creates an udhaar entry without an audible or visible read-back and confirmation.

> **Safety principle:** An alert is evidence of a notification, not proof of a successful bank transaction. Shopkeepers should check their bank application before handing over valuable goods when payment remains uncertain.

---

## System Architecture

KarnaSakshi follows a lightweight, modular architecture built around deterministic business logic.

```text
             Voice / Typed Input
                     |
                 STT Adapter
                     |
                  Utterance
                     |
              Intent Recognition
                     |
           Amount & Name Extraction
                     |
            Dialogue State Machine
                 /         \
                /           \
       Payment Matcher    Udhaar Ledger
              |                |
        Alert Sanitizer    Undo / Storage
              |                |
        Alert Source       Receipt Builder
              |
       Simulated Alerts
              |
        Spoken Response
              |
          TTS Adapter
```

### Technology Stack

| Layer | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | Node.js HTTP server |
| Speech-to-text | Browser Web Speech API |
| Text-to-speech | Browser Speech Synthesis API |
| Storage | Browser device storage |
| Testing | Node.js built-in `node:test` |
| Deployment | Docker and Docker Compose |
| Architecture | Modular ports and adapters |

**No frontend framework, build step, LLM or external API is required.**

### Project Structure

```text
karnasakshi/
│
├── server/
│   └── Node HTTP server
│
├── public/
│   ├── index.html
│   ├── styles.css
│   ├── app.js
│   │
│   ├── core/
│   │   ├── numbers
│   │   ├── translit
│   │   ├── intents
│   │   ├── sanitizer
│   │   ├── matcher
│   │   ├── dialogue
│   │   ├── ledger
│   │   ├── receipt
│   │   └── messages
│   │
│   └── adapters/
│       ├── stt
│       ├── tts
│       ├── storage
│       └── alert sources
│
├── tests/
│   └── Core module test suites
│
├── docs/
├── Dockerfile
├── docker-compose.yml
├── package.json
└── .env.example
```

---

## Six Engineering Pillars

These are the project's own engineering principles and implementation checklist, not an external certification or industry standard.

| Pillar | Implementation |
|---|---|
| Security & Privacy | Strict Content Security Policy, no `eval`, no unsafe dynamic HTML insertion, notification sanitization, non-root container and optional constant-time webhook token comparison |
| Reliability | No mandatory API keys, capability detection, typed fallback, graceful shutdown and Docker health checks |
| Code Quality | Pure functions, deterministic dialogue reducer, injected clock, JSDoc types and Node.js test suites |
| Adaptability | Replaceable speech, storage and alert-source adapters; configurable limits and bilingual message catalogues |
| Performance | Lightweight frontend, no framework, no CDN and local deterministic decision logic |
| Accessibility | Large trigger, Space-key support, barge-in, live-region announcements, visible focus, high contrast and masked screen output |

---

## Configuration

All configuration options are optional.

| Variable | Default | Description |
|---|---:|---|
| `PORT` | `3000` | Server port |
| `HOST` | `0.0.0.0` | Server bind address |
| `CLAIM_WINDOW_MINUTES` | `15` | Alert matching time window |
| `MAX_AMOUNT_RUPEES` | `100000` | Maximum accepted amount |
| `ALERT_WEBHOOK_TOKEN` | Empty | Enables the optional alert webhook when configured |

If `ALERT_WEBHOOK_TOKEN` is empty, the webhook inbox remains disabled.

Refer to `.env.example` for the available settings.

---

## Running Tests

The project uses Node.js's built-in test runner.

### With Docker

```bash
docker compose run --rm app node --test
```

### With Node.js 24+

```bash
npm test
```

The test suites cover core functionality, including:

- Hindi number parsing.
- English and Devanagari name handling.
- Intent recognition.
- Notification sanitization.
- Payment matching.
- Dialogue state transitions.
- Ledger operations and undo.
- Receipt generation.
- Bilingual message catalogue consistency.

No separate test dependency installation is required.

---

## Privacy and Technical Limitations

| Component | Current behaviour |
|---|---|
| Payment alerts | Simulated locally |
| Payment verification | Not implemented |
| Voice recognition | Browser Web Speech API |
| Audio processing | Voice input may be sent to the browser vendor's speech service |
| Speech output | Browser Speech Synthesis API |
| Ledger | Stored in browser device storage |
| Backend | Lightweight local Node.js server |
| Internet requirement | Core matching is local; browser voice recognition may require internet |

**Privacy considerations:**

- Payment alerts and ledger data remain within the prototype's device/browser storage flow.
- Raw notification text is not stored or logged.
- Browser speech recognition may transmit audio to the browser vendor's service.
- If browser storage is unavailable, the application warns the user and falls back to session memory.

---

## Current Limitations

This is a working prototype, not a production payment-verification system.

1. **Simulated alerts:** Real UPI notification integration is not implemented.
2. **No Android notification reader yet:** This is planned for the next build.
3. **No duplicate-alert protection:** The same alert may currently be matched against multiple claims.
4. **Split payments:** Multiple payments for a single purchase are not combined.
5. **Whole rupees only:** Paise are not currently supported.
6. **Language support:** English and Hindi only.
7. **No noisy-environment field testing:** Speech accuracy in real shops has not been measured.
8. **Manual earbud toggle:** Browser applications cannot reliably detect connected earbuds.
9. **Field validation pending:** The prototype has not yet been tested with real blind or low-vision shopkeepers.

---

## Roadmap

- [ ] Android companion with permission-based notification reading.
- [ ] Duplicate-alert detection.
- [ ] Support for split payments.
- [ ] More Indian languages.
- [ ] Field trials with blind and low-vision shopkeepers.
- [ ] Accessibility testing with trainers and real users.
- [ ] Explore support for elderly and hands-busy shopkeepers.

---

## Team and Project Links

| Resource | Link |
|---|---|
| Team | [Add team member names] |
| GitHub Repository | [Add repository URL] |
| Demo Video | [Add YouTube link] |
| Pitch Deck | [Add PDF link] |
| Live Demo | [Add deployment URL] |

---

## Built For

**Scaler × Wispr Flow — India Runs on Voice Hackathon, Round 2**

**Theme:** Livelihoods and Small Business  
**Focus:** Everyday Access for All

## License

[Choose a license, such as MIT, and add a `LICENSE` file before claiming the project is MIT-licensed.]

---

<p align="center">
  <strong>KarnaSakshi — Hear the claim. Check the alert. Record with confidence.</strong>
</p>