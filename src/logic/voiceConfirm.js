import { parseUtterance } from '../engine/core.js';
import { maskForAnnouncement } from './announce.js';

const ACCEPT_PHRASES = new Set([
  'yes',
  'yeah',
  'yep',
  'yup',
  'correct',
  'right',
  'ok',
  'okay',
  'sure',
  'proceed',
  'haan',
  'han',
  'ha',
  'haan ji',
  'han ji',
  'hanji',
  'ji haan',
  'sahi',
  'sahi hai',
  'theek',
  'thik',
  'theek hai',
  'thik hai',
  'bilkul',
  'हाँ',
  'हां',
  'जी हाँ',
  'जी हां',
  'सही',
  'सही है',
  'ठीक',
  'ठीक है',
  'आगे बढ़ो',
  'आगे बढ़े',
]);

const REJECT_PHRASES = new Set([
  'no',
  'nope',
  'nah',
  'wrong',
  'incorrect',
  'cancel',
  'retry',
  'again',
  'repeat',
  'discard',
  'nahi',
  'nahin',
  'na',
  'nahi ji',
  'nahin ji',
  'galat',
  'galat hai',
  'dobara',
  'dubara',
  'phir se',
  'fir se',
  'mat',
  'ruko',
  'नहीं',
  'नही',
  'ना',
  'गलत',
  'गलत है',
  'दोबारा',
  'फिर से',
  'रद्द',
  'रुको',
]);

/**
 * Normalize a spoken or typed reply for whole-phrase comparison.
 * @param {string} raw
 * @returns {string}
 */
function normalizeReply(raw) {
  if (typeof raw !== 'string') return '';
  return raw
    .toLowerCase()
    .replace(/[?.!,।'"’]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Check whether captured STT transcript carries meaningful words or digits
 * rather than silence or punctuation noise.
 * @param {string} rawText
 * @returns {boolean}
 */
export function isMeaningfulSpeech(rawText) {
  if (typeof rawText !== 'string') return false;
  const trimmed = rawText.trim();
  if (!trimmed) return false;
  return /[\p{L}\p{N}]/u.test(trimmed);
}

/**
 * Parse an English, Hinglish, or Hindi confirmation answer into accept, reject, or unclear.
 * @param {string} rawText
 * @returns {'accept' | 'reject' | 'unclear'}
 */
export function parseVoiceReply(rawText) {
  const normalized = normalizeReply(rawText);
  if (!normalized) return 'unclear';
  if (ACCEPT_PHRASES.has(normalized)) return 'accept';
  if (REJECT_PHRASES.has(normalized)) return 'reject';

  const firstWord = normalized.split(' ')[0] ?? '';
  if (ACCEPT_PHRASES.has(firstWord) && !/\b(not|no|nahi|galat|wrong)\b/.test(normalized)) {
    return 'accept';
  }
  if (REJECT_PHRASES.has(firstWord)) {
    return 'reject';
  }
  return 'unclear';
}

/**
 * Avoid double-confirming short direct dialogue controls when core.js is already awaiting
 * explicit save choice ("haan"/"nahi") or inside the 10-second undo window ("wapas").
 * @param {string} rawText
 * @param {{ phase: string, undoEntryId: string | null }} engineState
 * @returns {boolean}
 */
export function shouldBypassVoiceConfirm(rawText, engineState) {
  if (!engineState || typeof rawText !== 'string') return false;
  const parsed = parseUtterance(rawText);
  if (
    engineState.phase === 'AWAIT_CONFIRM' &&
    (parsed.intent === 'CONFIRM' || parsed.intent === 'CANCEL')
  ) {
    return true;
  }
  if (engineState.undoEntryId && parsed.intent === 'UNDO') {
    return true;
  }
  return false;
}

/**
 * Build spoken and on-screen confirmation prompts obeying Private Mode and Show Figures.
 * Amounts and customer names are masked from speech whenever Private Mode is off, and
 * excluded from the visual prompt whenever Show Figures is off.
 * @param {string} rawTranscript
 * @param {{ privateMode: boolean, showFigures: boolean, parsedName: string | null, lang: 'en' | 'hi' }} opts
 * @returns {{ speechPrompt: string, displayTranscript: string, hiddenInSpeech: boolean }}
 */
export function buildVoiceConfirmPrompts(rawTranscript, opts) {
  const clean = typeof rawTranscript === 'string' ? rawTranscript.trim() : '';
  const { privateMode, showFigures, parsedName, lang } = opts;

  const displayTranscript = showFigures
    ? clean
    : maskForAnnouncement(clean, false, parsedName);

  const spokenSnippet = privateMode
    ? clean
    : maskForAnnouncement(clean, false, parsedName);

  const hiddenInSpeech = !privateMode && spokenSnippet !== clean;

  if (lang === 'hi') {
    const heardPrefix = privateMode
      ? `मैंने सुना: ${spokenSnippet}।`
      : 'आवाज़ दर्ज हुई। प्राइवेट मोड बंद है इसलिए रकम और नाम नहीं बोले जाएँगे।';
    return {
      speechPrompt: `${heardPrefix} क्या यह सही है? हाँ या नहीं बोलिए।`,
      displayTranscript,
      hiddenInSpeech,
    };
  }

  const heardPrefix = privateMode
    ? `I heard: ${spokenSnippet}.`
    : 'Voice captured. Private mode is off, so figures and names are kept silent.';
  return {
    speechPrompt: `${heardPrefix} Is this correct? Say Yes or No.`,
    displayTranscript,
    hiddenInSpeech,
  };
}
