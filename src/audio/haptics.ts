import type { HapticEvent, HapticsPort } from '../ports.d.ts';

const HAPTIC_PATTERNS: Record<HapticEvent, number[]> = {
  trigger: [12],
  listening: [8],
  alertSeen: [20, 40, 20],
  difference: [30],
  saved: [15, 30, 15, 30, 40],
  undo: [10, 20],
};

/**
 * Create a feature-detected vibration adapter behind HapticsPort.
 * Silent when navigator.vibrate is unsupported (e.g. iOS Safari) or Calm mode is active.
 */
export function createHapticsAdapter(): HapticsPort {
  const isSupported = () =>
    typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';

  return {
    isSupported,

    trigger(event: HapticEvent, calmMode: boolean) {
      if (calmMode || !isSupported()) return false;
      const pattern = HAPTIC_PATTERNS[event];
      try {
        // navigator.vibrate can throw or return false if blocked by browser policy.
        return navigator.vibrate(pattern);
      } catch {
        return false;
      }
    },
  };
}
