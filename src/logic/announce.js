/**
 * Screen-reader live-region privacy masking.
 * Plain JS module tested via node --test.
 */

const PLACEHOLDER = 'figures hidden';
const DIGIT_RUN_RE = /[\d०-९]+(?:[.,][\d०-९]+)*/g;

/**
 * Escape special regex characters in a literal string.
 * @param {string} str
 * @returns {string}
 */
function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Mask a single sentence so sensitive digits and optional name appear at most once as "figures hidden".
 * @param {string} sentence
 * @param {string | null | undefined} name
 * @returns {string}
 */
function maskSentence(sentence, name) {
  let replaced = false;
  let out = sentence;

  const trimmedName = typeof name === 'string' ? name.trim() : '';
  if (trimmedName) {
    const nameRe = new RegExp(`\\b${escapeRegExp(trimmedName)}\\b`, 'gi');
    out = out.replace(nameRe, () => {
      if (!replaced) {
        replaced = true;
        return PLACEHOLDER;
      }
      return '';
    });
  }

  out = out.replace(DIGIT_RUN_RE, () => {
    if (!replaced) {
      replaced = true;
      return PLACEHOLDER;
    }
    return '';
  });

  if (!replaced) return sentence;
  return out
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+([,.;!?।])/g, '$1')
    .trim();
}

/**
 * Mask sensitive figures (and optional customer name) in screen-reader announcements
 * whenever `canDisclose` is false. Emits at most one "figures hidden" replacement per sentence
 * and leaves zero digits behind.
 * @param {string} text
 * @param {boolean} canDisclose
 * @param {string | null=} name
 * @returns {string}
 */
export function maskForAnnouncement(text, canDisclose, name = null) {
  if (typeof text !== 'string' || !text) return '';
  if (canDisclose) return text;

  // Split preserving sentence delimiters so each sentence gets at most one replacement.
  const parts = text.split(/([.!?।]+\s*)/);
  let result = '';
  for (let i = 0; i < parts.length; i += 2) {
    const sentence = parts[i] ?? '';
    const sep = parts[i + 1] ?? '';
    result += maskSentence(sentence, name) + sep;
  }
  return result.trim();
}
