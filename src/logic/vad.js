/**
 * Bounded-memory Voice Activity Detection (VAD) energy gate with frozen speech noise floor.
 * Pure JS ES module with zero browser globals.
 */

const DEFAULTS = {
  enterDb: 9,
  leaveDb: 5,
  enterMs: 120,
  leaveMs: 300,
  windowMs: 3000,
  percentile: 0.2,
  defaultFloorDb: -60,
  warmupMs: 500,
};

/**
 * Compute an empirical percentile (0..1) from an array of numbers.
 * @param {number[]} values
 * @param {number} p
 * @returns {number}
 */
function quantile(values, p) {
  const sorted = [...values].sort((a, b) => a - b);
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.floor((sorted.length - 1) * p)));
  return sorted[idx];
}

/**
 * Create a stateful VAD energy gate that updates its noise floor only during silence.
 * @param {{
 *   enterDb?: number,
 *   leaveDb?: number,
 *   enterMs?: number,
 *   leaveMs?: number,
 *   windowMs?: number,
 *   percentile?: number,
 *   defaultFloorDb?: number,
 *   warmupMs?: number
 * }=} options
 */
export function createVad(options = {}) {
  const cfg = { ...DEFAULTS, ...options };
  /** @type {'silence' | 'speaking'} */
  let state = 'silence';
  let floorDb = cfg.defaultFloorDb;
  /** @type {Array<{ levelDb: number, tMs: number }>} */
  const silenceHistory = [];
  /** @type {number | null} */
  let firstSilenceTs = null;
  /** @type {number | null} */
  let enterSince = null;
  /** @type {number | null} */
  let leaveSince = null;

  /**
   * Prune stale silence samples and recompute the noise floor when warmed up.
   * @param {number} levelDb
   * @param {number} tMs
   */
  function updateSilenceFloor(levelDb, tMs) {
    if (firstSilenceTs === null) firstSilenceTs = tMs;
    silenceHistory.push({ levelDb, tMs });
    const cutoff = tMs - cfg.windowMs;
    while (silenceHistory.length > 0 && silenceHistory[0].tMs < cutoff) {
      silenceHistory.shift();
    }
    if (tMs - firstSilenceTs >= cfg.warmupMs && silenceHistory.length > 0) {
      floorDb = quantile(
        silenceHistory.map((s) => s.levelDb),
        cfg.percentile
      );
    } else {
      floorDb = cfg.defaultFloorDb;
    }
  }

  /**
   * Feed a frame level (dBFS) and timestamp (ms); returns current VAD state and floor.
   * @param {number} levelDb
   * @param {number} tMs
   * @returns {{ state: 'silence' | 'speaking', floorDb: number }}
   */
  function push(levelDb, tMs) {
    if (state === 'silence') {
      updateSilenceFloor(levelDb, tMs);
      if (levelDb > floorDb + cfg.enterDb) {
        if (enterSince === null) enterSince = tMs;
        if (tMs - enterSince >= cfg.enterMs) {
          state = 'speaking';
          enterSince = null;
          leaveSince = null;
        }
      } else {
        enterSince = null;
      }
      return { state, floorDb };
    }

    // Freeze floorDb and silenceHistory while speaking so long utterances never raise the floor.
    if (levelDb < floorDb + cfg.leaveDb) {
      if (leaveSince === null) leaveSince = tMs;
      if (tMs - leaveSince >= cfg.leaveMs) {
        state = 'silence';
        leaveSince = null;
        enterSince = null;
        updateSilenceFloor(levelDb, tMs);
      }
    } else {
      leaveSince = null;
    }
    return { state, floorDb };
  }

  return { push };
}
