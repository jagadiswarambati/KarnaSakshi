/**
 * Exact whole-phrase meta-command matcher checked before the dialogue engine.
 * Never swallows payment/ledger utterances.
 */

const EXACT_META_MAP = new Map([
  // Private mode on
  ['private mode on', 'private:on'],
  ['private mode chalu', 'private:on'],
  ['private mode चालू', 'private:on'],
  ['प्राइवेट मोड on', 'private:on'],
  ['प्राइवेट मोड chalu', 'private:on'],
  ['प्राइवेट मोड चालू', 'private:on'],
  // Private mode off
  ['private mode off', 'private:off'],
  ['private mode band', 'private:off'],
  ['private mode बंद', 'private:off'],
  ['प्राइवेट मोड off', 'private:off'],
  ['प्राइवेट मोड band', 'private:off'],
  ['प्राइवेट मोड बंद', 'private:off'],
  // Figures on / off
  ['figures dikhao', 'figures:on'],
  ['figures दिखाओ', 'figures:on'],
  ['figures chhupao', 'figures:off'],
  ['figures chupao', 'figures:off'],
  ['figures छुपाओ', 'figures:off'],
  // Mute / unmute
  ['mute', 'mute'],
  ['म्यूट', 'mute'],
  ['unmute', 'unmute'],
  ['अनम्यूट', 'unmute'],
  // Ledger
  ['ledger kholo', 'ledger'],
  ['ledger kholiye', 'ledger'],
  ['लेजर खोलो', 'ledger'],
  // Replay
  ['dobara bolo', 'replay'],
  ['dobara boliye', 'replay'],
  ['दोबारा बोलो', 'replay'],
]);

/**
 * Normalize an utterance for whole-phrase comparison: lowercase, strip ?.!,।, collapse spaces.
 * @param {string} raw
 * @returns {string}
 */
function normalizeMetaPhrase(raw) {
  if (typeof raw !== 'string') return '';
  return raw
    .toLowerCase()
    .replace(/[?.!,।]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Match a spoken or typed meta-command using exact whole-phrase matching.
 * Returns null if the phrase is not an explicit meta-command.
 * @param {string} text
 * @returns {'private:on' | 'private:off' | 'figures:on' | 'figures:off' | 'mute' | 'unmute' | 'ledger' | 'replay' | null}
 */
export function matchMeta(text) {
  const normalized = normalizeMetaPhrase(text);
  if (!normalized) return null;
  return EXACT_META_MAP.get(normalized) ?? null;
}
