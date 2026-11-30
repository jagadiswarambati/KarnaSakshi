/**
 * Pure effect interpreter turning engine effects into structured UI/speech/timer data.
 * Performs zero I/O: speech obeys privateMode, on-screen transcript obeys showFigures.
 */

/**
 * Append a spoken line only if it differs from the immediately preceding line
 * (a new utterance cancels the previous one in Web Speech synthesis).
 * @param {string[]} lines
 * @param {string} line
 */
function pushUniqueConsecutive(lines, line) {
  const trimmed = typeof line === 'string' ? line.trim() : '';
  if (!trimmed) return;
  if (lines.length === 0 || lines[lines.length - 1] !== trimmed) {
    lines.push(trimmed);
  }
}

/**
 * Extract a receipt entry ID from a SHOW_RECEIPT effect.
 * @param {Record<string, unknown>} eff
 * @returns {string | null}
 */
function readReceiptId(eff) {
  if (eff.entry && typeof eff.entry === 'object') {
    const id = /** @type {Record<string, unknown>} */ (eff.entry).id;
    if (typeof id === 'string' && id) return id;
  }
  if (typeof eff.entryId === 'string' && eff.entryId) return eff.entryId;
  if (typeof eff.id === 'string' && eff.id) return eff.id;
  return null;
}

/**
 * Interpret an array of engine effects into pure view/speech/timer instructions.
 * @param {Array<Record<string, unknown>>} effects
 * @param {{
 *   privateMode: boolean,
 *   showFigures: boolean,
 *   presentClaim: Function,
 *   presentKey: Function,
 *   now?: number,
 *   lang?: 'en' | 'hi'
 * }} deps
 */
export function interpretEffects(effects, deps) {
  const { privateMode, showFigures, presentClaim, presentKey, now, lang } = deps;
  /** @type {Array<{ who: 'app', shown: string }>} */
  const transcript = [];
  /** @type {string[]} */
  const spokenLines = [];
  /** @type {Array<{ which: 'confirm' | 'undo', ms: number }>} */
  const schedule = [];
  /** @type {Array<'confirm' | 'undo'>} */
  const cancel = [];
  const writes = [];
  /** @type {string[]} */
  const voids = [];
  /** @type {string[]} */
  const receiptIds = [];
  const claimResults = [];

  for (const eff of Array.isArray(effects) ? effects : []) {
    if (!eff || typeof eff !== 'object') continue;

    if (eff.type === 'SAY_CLAIM') {
      const spoken = presentClaim(eff.result, Boolean(privateMode), now, lang);
      const shown = presentClaim(eff.result, Boolean(showFigures), now, lang);
      pushUniqueConsecutive(spokenLines, spoken.speechText);
      transcript.push({ who: 'app', shown: shown.displayText });
    } else if (eff.type === 'SAY') {
      const spokenText = presentKey(eff.key, eff.params ?? {}, Boolean(privateMode), lang);
      const shownText = presentKey(eff.key, eff.params ?? {}, Boolean(showFigures), lang);
      pushUniqueConsecutive(spokenLines, spokenText);
      transcript.push({ who: 'app', shown: shownText });
    } else if (eff.type === 'SCHEDULE') {
      schedule.push({
        which: /** @type {'confirm' | 'undo'} */ (eff.key),
        ms: Number(eff.delayMs),
      });
    } else if (eff.type === 'CANCEL') {
      cancel.push(/** @type {'confirm' | 'undo'} */ (eff.key));
    } else if (eff.type === 'WRITE_ENTRY') {
      writes.push(eff.entry);
    } else if (eff.type === 'VOID_ENTRY') {
      if (typeof eff.entryId === 'string') voids.push(eff.entryId);
    } else if (eff.type === 'SHOW_RECEIPT') {
      const id = readReceiptId(eff);
      if (id) receiptIds.push(id);
    } else if (eff.type === 'SET_CLAIM_RESULT') {
      claimResults.push(eff.result);
    }
  }

  return {
    transcript,
    speech: spokenLines.join(' '),
    schedule,
    cancel,
    writes,
    voids,
    receiptIds,
    claimResults,
  };
}
