# Manual Browser Voice & Audio Checklist

Run this checklist on real browsers before judge demos. Automated tests cover the pure logic only; real browser speech recognition and hardware audio behaviour must be checked on device.

## Environments
- [ ] **Chrome Desktop** (`http://localhost:3000` or HTTPS)
- [ ] **Chrome Android** (`https://...` or ADB port-forwarded `http://localhost:3000`)

## Permissions & Error Paths (`TODO(verify)` on real devices)
- [ ] **First load:** Confirm the browser does **not** prompt for microphone permission on page load.
- [ ] **Mic denied (`not-allowed` / `service-not-allowed`):** Deny mic access, press the voice trigger -> verify `"Microphone is blocked. Type below instead."` appears and typed input still works.
- [ ] **No mic (`audio-capture`):** Test without an audio input device -> verify `"No microphone found. Type below instead."` and meter falls back cleanly (`meter_unavailable`) without crashing voice or UI.
- [ ] **Insecure context (`http://` non-localhost):** Open over LAN IP `http://192.168...` -> verify `"The microphone needs HTTPS or localhost. Type below instead."` and typed input works.
- [ ] **Offline:** Disconnect internet in Chrome -> press voice trigger -> verify `"Voice service is not reachable. Type below instead."` (Chrome sends SpeechRecognition audio to its remote speech service) and typed input works completely offline.

## Bilingual Recognition Accuracy (`TODO(verify)` on real voices)
- [ ] English (`en-IN`): `"Ramesh ne 250 diya?"`, `"Fifty udhaar"`, `"haan"`, `"wapas"`, `"nahi"`
- [ ] Hinglish (`hi-IN` / `en-IN`): `"do sau pachas"`, `"dhai sau"`, `"Ramesh bhaiya ne dhai sau bhej diya"`
- [ ] Devanagari (`hi-IN`): `"रमेश ने ढाई सौ दिया?"`, `"पचास रुपये उधार"`, `"हाँ"`, `"वापस"`

## Noisy Environment & Android Shared-Mic Check (`TODO(verify)`)
- [ ] Enable **Noisy shop** procedural ambient noise -> verify `"Simulated noise. It may lower recognition accuracy."` is shown and VAD gate remains responsive.
- [ ] On **Chrome Android**, verify whether `getUserMedia` (mic meter) and `SpeechRecognition` can run together. If `audio-capture` fires, confirm the meter disables gracefully with `"Meter unavailable while the browser is listening."` while voice recognition continues.

## Speech Synthesis (TTS) (`TODO(verify)`)
- [ ] With an **`en-IN` voice** installed: verify spoken reply cancels previous speech, speaks concisely, and matches private-mode rules.
- [ ] **Without an `en-IN` voice** (or with `speechSynthesis` empty/blocked): verify graceful fallback to on-screen text with zero unhandled errors.

## Screen Reader Co-existence (`TODO(verify)`)
- [ ] **NVDA (Windows)**, **VoiceOver (iOS)**, or **TalkBack (Android)** active while pressing trigger, toggling private mode, and saving/undoing: verify `aria-live` announcements obey private mode (no leaked figures) and earcons do not interrupt recognition.
