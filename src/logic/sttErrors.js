/**
 * Pure SpeechRecognition error and environment-support mapping.
 * Never throws; always directs users to the typed fallback when voice cannot run.
 */

const ERROR_KEY_MAP = new Map([
  ['not-allowed', 'mic_blocked'],
  ['service-not-allowed', 'mic_blocked'],
  ['audio-capture', 'no_mic'],
  ['no-speech', 'no_speech'],
  ['network', 'network'],
  ['language-not-supported', 'language_unsupported'],
]);

/**
 * Map a Web Speech SpeechRecognitionErrorCode to an i18n error key and fallback mode.
 * Returns null for `"aborted"` (caller-initiated cancel).
 * @param {string} code
 * @returns {{ key: string, fallback: 'typed' } | null}
 */
export function mapSttError(code) {
  if (code === 'aborted') return null;
  const normalized = typeof code === 'string' ? code.trim().toLowerCase() : '';
  if (normalized === 'aborted') return null;
  const key = ERROR_KEY_MAP.get(normalized) ?? 'failed';
  return { key, fallback: 'typed' };
}

/**
 * Map browser speech capability flags to a blocking reason or null if voice input can run.
 * @param {{ isSecureContext: boolean, hasApi: boolean }} env
 * @returns {{ key: 'insecure' | 'unsupported', fallback: 'typed' } | null}
 */
export function mapSttSupport({ isSecureContext, hasApi }) {
  if (!isSecureContext) {
    return { key: 'insecure', fallback: 'typed' };
  }
  if (!hasApi) {
    return { key: 'unsupported', fallback: 'typed' };
  }
  return null;
}
