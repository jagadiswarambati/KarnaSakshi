import gsap from 'gsap';

export const DURATIONS_MS = {
  dur1: 120,
  dur2: 200,
  dur3: 320,
  dur4: 600,
  dur5: 900,
} as const;

export const DURATIONS_S = {
  dur1: 0.12,
  dur2: 0.2,
  dur3: 0.32,
  dur4: 0.6,
  dur5: 0.9,
} as const;

export const EASINGS = {
  breath: 'sine.inOut',
  out: 'power3.out',
  inOut: 'expo.inOut',
} as const;

let registered = false;

/**
 * Register shared motion constants once when GSAP is loaded.
 */
export function ensureMotionTokens(): void {
  if (registered) return;
  registered = true;
  gsap.defaults({ overwrite: 'auto' });
}
