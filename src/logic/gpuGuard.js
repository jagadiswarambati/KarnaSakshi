/**
 * GPU/WebGL capability gate and 2-second frame-time budget monitor.
 * Pure JS ES module tested via node --test.
 */

export const MIN_HW_CONCURRENCY = 5;
export const MIN_DEVICE_MEMORY_GB = 5;
export const FRAME_SAMPLE_WINDOW_MS = 2000;
export const FRAME_BUDGET_AVG_MS = 20;

/**
 * Determine whether the device and accessibility settings allow WebGL rendering.
 * Any low-spec, reduced-motion, Calm mode, or high-contrast flag disables WebGL.
 * @param {{
 *   hasWebGL2: boolean,
 *   hardwareConcurrency?: number,
 *   deviceMemory?: number,
 *   calm?: boolean,
 *   reducedMotion?: boolean,
 *   highContrast?: boolean,
 *   lowPower?: boolean
 * }} caps
 * @returns {boolean}
 */
export function shouldEnableWebGL(caps) {
  if (!caps || !caps.hasWebGL2) return false;
  if (caps.calm || caps.reducedMotion || caps.highContrast || caps.lowPower) {
    return false;
  }
  if (
    typeof caps.hardwareConcurrency === 'number' &&
    caps.hardwareConcurrency > 0 &&
    caps.hardwareConcurrency <= MIN_HW_CONCURRENCY - 1
  ) {
    return false;
  }
  if (
    typeof caps.deviceMemory === 'number' &&
    caps.deviceMemory > 0 &&
    caps.deviceMemory <= MIN_DEVICE_MEMORY_GB - 1
  ) {
    return false;
  }
  return true;
}

/**
 * Create a 2-second frame-time watchdog that triggers fallback when avg delta > 20 ms.
 * @param {{ windowMs?: number, maxAvgMs?: number }=} options
 */
export function createFrameWatch(options = {}) {
  const windowMs = options.windowMs ?? FRAME_SAMPLE_WINDOW_MS;
  const maxAvgMs = options.maxAvgMs ?? FRAME_BUDGET_AVG_MS;
  let elapsedMs = 0;
  let frames = 0;
  let tripped = false;

  /**
   * Record one animation frame delta (ms). Returns true if fallback should engage.
   * @param {number} dtMs
   * @returns {boolean}
   */
  function pushFrame(dtMs) {
    if (tripped) return true;
    if (typeof dtMs !== 'number' || !Number.isFinite(dtMs) || dtMs <= 0) {
      return false;
    }
    // Ignore huge pause spikes (e.g., tab switch) over 250 ms.
    const clamped = Math.min(250, dtMs);
    elapsedMs += clamped;
    frames += 1;
    if (elapsedMs >= windowMs && frames > 0) {
      const avg = elapsedMs / frames;
      if (avg > maxAvgMs) {
        tripped = true;
        return true;
      }
      elapsedMs = 0;
      frames = 0;
    }
    return false;
  }

  return {
    pushFrame,
    isTripped: () => tripped,
  };
}
