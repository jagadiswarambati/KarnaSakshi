/**
 * Privacy disclosure policy and flip-guard helpers.
 * Pure JS ES module with zero browser globals.
 */

/**
 * Determine whether sensitive figures and names may be disclosed to the user
 * (either via private earbud mode or explicit on-screen reveal).
 * @param {{ privateMode: boolean, showFigures: boolean }} flags
 * @returns {boolean}
 */
export function canDisclose({ privateMode, showFigures }) {
  return Boolean(privateMode || showFigures);
}

/**
 * Guard against disclosure turning off while the dialogue engine is in `AWAIT_CONFIRM`.
 * Returns `"nahi"` to cancel the pending entry, or `null` when no guard action is needed.
 * @param {boolean} prevCan
 * @param {boolean} nextCan
 * @param {string} engineStateName
 * @returns {'nahi' | null}
 */
export function disclosureFlipUtterance(prevCan, nextCan, engineStateName) {
  if (prevCan === true && nextCan === false && engineStateName === 'AWAIT_CONFIRM') {
    return 'nahi';
  }
  return null;
}
