/**
 * Centralized application limits and policies.
 * Confirm (15,000 ms) and undo (10,000 ms) timers are intentionally omitted here:
 * those always come from the engine's SCHEDULE effects.
 */
export const CLAIM_WINDOW_MS = 15 * 60 * 1000;
export const MAX_AMOUNT_RUPEES = 100_000;
export const INTRO_MAX_MS = 2800;
export const HUD_REFRESH_POLICY =
  'Throttle HUD meter updates to display refresh (requestAnimationFrame); no polling faster than 1000 ms.';
