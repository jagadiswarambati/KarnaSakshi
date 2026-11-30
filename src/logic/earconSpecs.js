/**
 * Pure Web Audio earcon synthesis specifications (data only, zero AudioContext calls).
 * Every UI earcon in EARCONS is <= 300 ms and <= MASTER_GAIN_MAX.
 */

export const MASTER_GAIN_MAX = 0.5;
export const UI_EARCON_MAX_MS = 300;

export const EARCONS = Object.freeze({
  trigger: Object.freeze({
    durationMs: 60,
    gain: 0.12,
    captionKey: 'earcon.trigger',
    steps: Object.freeze([
      Object.freeze({
        type: 'sine',
        freqStartHz: 1200,
        freqEndHz: 800,
        offsetMs: 0,
        durationMs: 60,
        decay: 'exponential',
      }),
    ]),
  }),
  listening: Object.freeze({
    durationMs: 180,
    gain: 0.14,
    captionKey: 'earcon.listening',
    steps: Object.freeze([
      Object.freeze({
        type: 'sine',
        freqsHz: Object.freeze([880, 1320]),
        offsetMs: 0,
        durationMs: 180,
        decay: 'exponential',
      }),
    ]),
  }),
  alertSeen: Object.freeze({
    durationMs: 180,
    gain: 0.14,
    captionKey: 'earcon.alertSeen',
    steps: Object.freeze([
      Object.freeze({ type: 'sine', freqHz: 660, offsetMs: 0, durationMs: 90 }),
      Object.freeze({ type: 'sine', freqHz: 880, offsetMs: 90, durationMs: 90 }),
    ]),
  }),
  difference: Object.freeze({
    durationMs: 260,
    gain: 0.08,
    attackMs: 30,
    captionKey: 'earcon.difference',
    steps: Object.freeze([
      Object.freeze({
        type: 'sine',
        freqHz: 220,
        offsetMs: 0,
        durationMs: 260,
        attackMs: 30,
      }),
    ]),
  }),
  saved: Object.freeze({
    durationMs: 280,
    gain: 0.14,
    captionKey: 'earcon.saved',
    steps: Object.freeze([
      Object.freeze({ type: 'sine', freqHz: 523, offsetMs: 0, durationMs: 70, decay: 'soft' }),
      Object.freeze({ type: 'sine', freqHz: 659, offsetMs: 70, durationMs: 70, decay: 'soft' }),
      Object.freeze({ type: 'sine', freqHz: 784, offsetMs: 140, durationMs: 70, decay: 'soft' }),
    ]),
  }),
  undo: Object.freeze({
    durationMs: 250,
    gain: 0.12,
    captionKey: 'earcon.undo',
    steps: Object.freeze([
      Object.freeze({
        type: 'bandpass-noise',
        freqStartHz: 2000,
        freqEndHz: 400,
        offsetMs: 0,
        durationMs: 250,
      }),
    ]),
  }),
});

/**
 * One-time intro breath sound (700 ms); kept separate from UI earcons and requires a user gesture.
 */
export const INTRO_BREATH = Object.freeze({
  durationMs: 700,
  gain: 0.05,
  steps: Object.freeze([
    Object.freeze({
      type: 'lowpass-noise',
      offsetMs: 0,
      durationMs: 700,
      gestureRequired: true,
    }),
  ]),
});
