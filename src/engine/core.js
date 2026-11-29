/**
 * KarnaSakshi v1 deterministic payment-claim & udhaar ledger engine.
 * Pure ES module with zero runtime dependencies and zero side effects.
 */

export const CONFIRM_TIMEOUT_MS = 15000;
export const UNDO_TIMEOUT_MS = 10000;
export const DEFAULT_CLAIM_WINDOW_MINUTES = 15;
export const DEFAULT_MAX_AMOUNT_RUPEES = 100000;

const ALLOWED_APPS = new Map([
  ['phonepe', 'PhonePe'],
  ['phone pe', 'PhonePe'],
  ['google pay', 'Google Pay'],
  ['googlepay', 'Google Pay'],
  ['gpay', 'Google Pay'],
  ['g pay', 'Google Pay'],
  ['paytm', 'Paytm'],
]);

const SENSITIVE_TEXT_PATTERN = /\b(otp|pin|cvv|bal|balance|avbl|avl|avail|a\/c|acct|account|card|password|passcode)\b/i;

const DEVANAGARI_DIGITS = {
  '०': '0', '१': '1', '२': '2', '३': '3', '४': '4',
  '५': '5', '६': '6', '७': '7', '८': '8', '९': '9',
};

const DEVANAGARI_WORD_MAP = [
  ['रुपये', 'rupaye'], ['रुपए', 'rupaye'],
  ['उधार', 'udhaar'], ['नकद', 'nakad'], ['कैश', 'cash'],
  ['दिया', 'diya'], ['दिए', 'diye'], ['आया', 'aaya'], ['आए', 'aaye'],
  ['भेजा', 'bheja'], ['कितना', 'kitna'],
  ['रुकिए', 'ruko'], ['रुको', 'ruko'], ['कैंसल', 'cancel'],
  ['वापस', 'wapas'], ['हटाओ', 'hatao'], ['लिख', 'likh'],
  ['नहीं', 'nahi'], ['हाँ', 'haan'], ['हां', 'haan'],
  ['डेढ़', 'dedh'], ['ढाई', 'dhai'], ['सवा', 'sava'], ['पौने', 'paune'],
  ['ग्यारह', 'gyarah'], ['बारह', 'barah'], ['तेरह', 'terah'], ['चौदह', 'chaudah'], ['पंद्रह', 'pandrah'],
  ['सोलह', 'solah'], ['सत्रह', 'satrah'], ['अठारह', 'atharah'], ['उन्नीस', 'unnees'], ['बीस', 'bees'],
  ['पच्चीस', 'pachchees'], ['तीस', 'tees'], ['चालीस', 'chaalis'], ['पचास', 'pachaas'],
  ['साठ', 'saath'], ['सत्तर', 'sattar'], ['अस्सी', 'assi'], ['नब्बे', 'nabbe'],
  ['हज़ार', 'hazaar'], ['हजार', 'hazaar'],
  ['रमेश', 'Ramesh'], ['सुरेश', 'Suresh'], ['अनिल', 'Anil'], ['राजू', 'Raju'], ['अमित', 'Amit'],
  ['एक', 'ek'], ['दो', 'do'], ['तीन', 'teen'], ['चार', 'chaar'], ['पाँच', 'paanch'], ['पांच', 'paanch'],
  ['छह', 'chhah'], ['सात', 'saat'], ['आठ', 'aath'], ['नौ', 'nau'], ['दस', 'das'],
  ['सौ', 'sau'], ['ने', 'ne'], ['का', 'ka'], ['की', 'ki'], ['जी', 'ji'], ['रु', 'ru'],
].sort((a, b) => b[0].length - a[0].length);

const NUMBER_WORDS = new Map([
  // English
  ['zero', 0], ['one', 1], ['two', 2], ['three', 3], ['four', 4], ['five', 5],
  ['six', 6], ['seven', 7], ['eight', 8], ['nine', 9], ['ten', 10],
  ['eleven', 11], ['twelve', 12], ['thirteen', 13], ['fourteen', 14], ['fifteen', 15],
  ['sixteen', 16], ['seventeen', 17], ['eighteen', 18], ['nineteen', 19],
  ['twenty', 20], ['thirty', 30], ['forty', 40], ['fifty', 50],
  ['sixty', 60], ['seventy', 70], ['eighty', 80], ['ninety', 90],
  // Hindi / Hinglish
  ['ek', 1], ['do', 2], ['teen', 3], ['char', 4], ['chaar', 4],
  ['panch', 5], ['paanch', 5], ['chhah', 6], ['chhe', 6], ['saat', 7], ['aath', 8], ['nau', 9], ['das', 10],
  ['gyarah', 11], ['barah', 12], ['terah', 13], ['chaudah', 14], ['pandrah', 15],
  ['solah', 16], ['satrah', 17], ['atharah', 18], ['unnees', 19], ['bees', 20],
  ['pachchees', 25], ['pachis', 25], ['tees', 30], ['chaalis', 40], ['chalis', 40],
  ['pachaas', 50], ['pachas', 50], ['saath', 60], ['sattar', 70], ['assi', 80], ['nabbe', 90],
]);

const MESSAGES = {
  en: {
    FIGURES_HIDDEN: 'Alert seen. Figures hidden. Turn on private mode or show figures.',
    NO_ALERT_FOUND: 'No alert found. Check your bank or UPI app before handing over goods.',
    PAYMENT_REQUEST: 'That is a payment request, not a payment. Do not approve it.',
    CANNOT_SAVE_HIDDEN: 'Turn on private mode or show figures before saving udhaar.',
    CONFIRM_PROMPT: '{name}, {amount} rupees udhaar. Say haan to save.',
    SAVED_UNDO: 'Saved on this phone. Say wapas to undo within ten seconds.',
    CANCELLED: 'Cancelled. Nothing is saved.',
    UNDONE: 'Removed. Nothing is saved.',
    CASH_REMINDER: 'Take {amount} rupees in cash. Nothing is saved to udhaar.',
    CASH_REMINDER_PLAIN: 'Collect the difference in cash. Nothing is saved to udhaar.',
    TOTAL_REPORT: '{name} has {amount} rupees udhaar on this phone.',
    TOTAL_ZERO: 'No udhaar saved for {name}.',
    CONFIRM_TIMEOUT: 'Timed out waiting for haan. Nothing is saved.',
    RECEIPT_READY: 'Receipt ready.',
    UNKNOWN: 'I did not catch that. Ask who paid, or say an amount with udhaar.',
    INVALID_AMOUNT: 'Please say a whole rupee amount between 1 and 100000.',
  },
  hi: {
    FIGURES_HIDDEN: 'अलर्ट दिखा। रकम छिपी है। प्राइवेट मोड या रकम दिखाना चालू करें।',
    NO_ALERT_FOUND: 'कोई अलर्ट नहीं मिला। सामान देने से पहले अपना बैंक या UPI ऐप देख लें।',
    PAYMENT_REQUEST: 'यह पेमेंट रिक्वेस्ट है, पेमेंट नहीं। इसे स्वीकार न करें।',
    CANNOT_SAVE_HIDDEN: 'उधार सेव करने से पहले प्राइवेट मोड या रकम दिखाना चालू करें।',
    CONFIRM_PROMPT: '{name}, {amount} रुपये उधार। सेव करने के लिए हाँ बोलिए।',
    SAVED_UNDO: 'इस फ़ोन में सेव हुआ। दस सेकंड में वापस बोलिए तो हट जाएगा।',
    CANCELLED: 'रद्द हुआ। कुछ सेव नहीं हुआ।',
    UNDONE: 'हटा दिया गया। कुछ सेव नहीं हुआ।',
    CASH_REMINDER: '{amount} रुपये नकद ले लीजिए। उधार में कुछ सेव नहीं हुआ।',
    CASH_REMINDER_PLAIN: 'बाकी रकम नकद ले लीजिए। उधार में कुछ सेव नहीं हुआ।',
    TOTAL_REPORT: '{name} का कुल {amount} रुपये उधार इस फ़ोन में है।',
    TOTAL_ZERO: '{name} का कोई उधार सेव नहीं है।',
    CONFIRM_TIMEOUT: 'हाँ का समय पूरा हुआ। कुछ सेव नहीं हुआ।',
    RECEIPT_READY: 'पर्ची तैयार है।',
    UNKNOWN: 'समझ नहीं आया। पूछिए किसने दिया, या रकम के साथ उधार बोलिए।',
    INVALID_AMOUNT: 'कृपया 1 से 100000 के बीच पूरे रुपये बोलिए।',
  },
};

const STOP_WORDS = new Set([
  'ne', 'ka', 'ki', 'ke', 'ko', 'se', 'mein', 'me', 'hai', 'tha', 'the', 'diya', 'diye',
  'aaya', 'aaye', 'bheja', 'bheje', 'udhaar', 'udhar', 'likh', 'likho', 'do', 'karo', 'kya',
  'did', 'pay', 'paid', 'send', 'sent', 'from', 'by', 'for', 'to', 'rupees', 'rupee', 'rs',
  'rupaye', 'rupaiye', 'inr', 'check', 'alert', 'money', 'amount', 'kitna', 'total', 'hisab',
  'bhaiya', 'please', 'pls', 'add', 'save', 'record', 'only', 'just', 'still', 'left',
  'ek', 'do', 'teen', 'char', 'chaar', 'paanch', 'panch', 'sau', 'hazaar', 'hazar',
  'dedh', 'dhai', 'pachaas', 'pachas', 'bees', 'tees', 'chaalis', 'saath', 'sattar',
  'assi', 'nabbe', 'fifty', 'hundred', 'thousand', 'twenty', 'thirty', 'forty', 'sixty',
]);

/**
 * Normalize Devanagari digits and common Devanagari words to ASCII/Hinglish tokens.
 * @param {string} raw
 * @returns {string}
 */
function normalizeText(raw) {
  if (typeof raw !== 'string') return '';
  let out = '';
  for (const ch of raw) {
    out += DEVANAGARI_DIGITS[ch] ?? ch;
  }
  for (const [hiWord, asciiWord] of DEVANAGARI_WORD_MAP) {
    out = out.replaceAll(hiWord, ` ${asciiWord} `);
  }
  return out.replace(/\s+/g, ' ').trim();
}

/**
 * Interpolate `{name}` placeholders in a message template.
 * @param {string} template
 * @param {Record<string, string | number>=} params
 * @returns {string}
 */
function formatTemplate(template, params) {
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (_, k) => {
    const val = params[k];
    return val === undefined || val === null ? '' : String(val);
  });
}

/**
 * Look up a localized engine message template and interpolate parameters.
 * @param {string} key
 * @param {Record<string, string | number>=} params
 * @param {'en' | 'hi'=} lang
 * @returns {string}
 */
export function t(key, params = {}, lang = 'en') {
  const table = lang === 'hi' ? MESSAGES.hi : MESSAGES.en;
  const fallback = MESSAGES.en[key] ?? key;
  const tpl = table[key] ?? fallback;
  return formatTemplate(tpl, params);
}

/**
 * Validate a rupee amount as a positive whole integer within bounds.
 * @param {unknown} amount
 * @param {number=} maxAmount
 * @returns {{ valid: boolean, amount: number | null, reason?: string }}
 */
export function validateAmount(amount, maxAmount = DEFAULT_MAX_AMOUNT_RUPEES) {
  if (typeof amount !== 'number' || !Number.isFinite(amount)) {
    return { valid: false, amount: null, reason: 'not-a-number' };
  }
  if (!Number.isInteger(amount)) {
    return { valid: false, amount: null, reason: 'not-whole-rupees' };
  }
  if (amount <= 0 || amount > maxAmount) {
    return { valid: false, amount: null, reason: 'out-of-range' };
  }
  return { valid: true, amount };
}

/**
 * Format an elapsed duration into a human-friendly age string.
 * @param {number} ts
 * @param {number=} now
 * @returns {string}
 */
export function formatAge(ts, now = Date.now()) {
  const diffSec = Math.max(0, Math.round((now - ts) / 1000));
  if (diffSec < 5) return 'just now';
  if (diffSec < 60) {
    return diffSec === 1 ? '1 second ago' : `${diffSec} seconds ago`;
  }
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) {
    return mins === 1 ? '1 minute ago' : `${mins} minutes ago`;
  }
  const hrs = Math.floor(mins / 60);
  return hrs === 1 ? '1 hour ago' : `${hrs} hours ago`;
}

/**
 * Extract whole-rupee amounts from English, Hinglish, or Devanagari text.
 * @param {string} rawText
 * @param {number=} maxAmount
 * @returns {number[]}
 */
export function extractAmounts(rawText, maxAmount = DEFAULT_MAX_AMOUNT_RUPEES) {
  const text = normalizeText(rawText).toLowerCase();
  if (!text) return [];
  const found = [];

  // 1. Numeric literals (ignore decimals as paise are unsupported)
  const digitMatches = text.matchAll(/(?:₹|rs\.?|inr)?\s*(\d[\d,]*(?:\.\d+)?)/gi);
  for (const m of digitMatches) {
    const rawNum = m[1];
    if (!rawNum || rawNum.includes('.')) continue;
    const parsed = Number(rawNum.replaceAll(',', ''));
    const check = validateAmount(parsed, maxAmount);
    if (check.valid && check.amount !== null) found.push(check.amount);
  }

  // 2. Spoken word sequences (English + Hindi/Hinglish)
  // Strip Hindi auxiliary verb "do" ("likh do", "kar do", "de do", "bhej do") so it is not parsed as 2.
  const wordText = text.replace(/\b(likh|kar|de|bhej)\s+do\b/g, '$1');
  const tokens = wordText.replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean);
  let i = 0;
  while (i < tokens.length) {
    const tok = tokens[i];
    const next = tokens[i + 1];
    if ((tok === 'dedh' || tok === 'dhai') && (next === 'sau' || next === 'hundred')) {
      found.push(tok === 'dedh' ? 150 : 250);
      i += 2;
      continue;
    }
    if ((tok === 'dedh' || tok === 'dhai') && (next === 'hazaar' || next === 'hazar' || next === 'thousand')) {
      found.push(tok === 'dedh' ? 1500 : 2500);
      i += 2;
      continue;
    }
    if (NUMBER_WORDS.has(tok) || tok === 'sau' || tok === 'hundred' || tok === 'hazaar' || tok === 'hazar' || tok === 'thousand') {
      let total = 0;
      let current = 0;
      let consumed = 0;
      while (i + consumed < tokens.length) {
        const w = tokens[i + consumed];
        if (NUMBER_WORDS.has(w)) {
          current += NUMBER_WORDS.get(w);
          consumed += 1;
        } else if (w === 'sau' || w === 'hundred') {
          current = (current === 0 ? 1 : current) * 100;
          consumed += 1;
        } else if (w === 'hazaar' || w === 'hazar' || w === 'thousand') {
          total += (current === 0 ? 1 : current) * 1000;
          current = 0;
          consumed += 1;
        } else {
          break;
        }
      }
      const value = total + current;
      const check = validateAmount(value, maxAmount);
      if (check.valid && check.amount !== null) {
        found.push(check.amount);
      }
      i += Math.max(1, consumed);
      continue;
    }
    i += 1;
  }

  // De-duplicate consecutive identical values
  const unique = [];
  for (const val of found) {
    if (!unique.includes(val)) unique.push(val);
  }
  return unique;
}

/**
 * Extract a likely customer name from normalized utterance text.
 * @param {string} normalized
 * @returns {string | null}
 */
function extractName(normalized) {
  const tokens = normalized.replace(/[^a-zA-Z\s]/g, ' ').split(/\s+/).filter(Boolean);
  for (const tok of tokens) {
    const low = tok.toLowerCase();
    if (STOP_WORDS.has(low) || NUMBER_WORDS.has(low)) continue;
    if (tok.length < 2) continue;
    return tok.charAt(0).toUpperCase() + tok.slice(1);
  }
  return null;
}

/**
 * Parse a spoken or typed utterance into an intent, amounts, and optional name.
 * @param {string} rawText
 * @returns {{ intent: string, amounts: number[], amount: number | null, name: string | null, raw: string }}
 */
export function parseUtterance(rawText) {
  const raw = typeof rawText === 'string' ? rawText.trim() : '';
  if (!raw) {
    return { intent: 'UNKNOWN', amounts: [], amount: null, name: null, raw: '' };
  }
  const normalized = normalizeText(raw);
  const lower = normalized.toLowerCase();
  const amounts = extractAmounts(raw);
  const amount = amounts[0] ?? null;
  const name = extractName(normalized);

  // Exact/short control utterances first
  if (/^(haan|han|ha|yes|ok|theek|thik|save|confirm)(\s+ji|\s+save)?$/i.test(lower)) {
    return { intent: 'CONFIRM', amounts, amount, name: null, raw };
  }
  if (/^(nahi|nahin|no|cancel|ruko|mat|stop)(\s+ji)?$/i.test(lower)) {
    return { intent: 'CANCEL', amounts, amount, name: null, raw };
  }
  if (/^(wapas|vapas|undo|hatao|wapas\s+karo)$/i.test(lower)) {
    return { intent: 'UNDO', amounts, amount, name: null, raw };
  }
  if (/^(cash|nakad|nagad)(\b|\s)/i.test(lower) || /\b(cash|nakad|nagad)\b/i.test(lower)) {
    return { intent: 'CASH', amounts, amount, name, raw };
  }
  if (/\b(udhaar|udhar)\b/i.test(lower) && /\b(kitna|total|hisab|how\s+much)\b/i.test(lower)) {
    return { intent: 'QUERY_TOTAL', amounts, amount, name, raw };
  }
  if (/\b(udhaar|udhar|likh|likho)\b/i.test(lower)) {
    return { intent: 'RECORD_UDHAAR', amounts, amount, name, raw };
  }
  if (
    amounts.length > 0 ||
    /\b(diya|diye|aaya|aaye|bheja|paid|pay|sent|send|check)\b/i.test(lower)
  ) {
    return { intent: 'CHECK_CLAIM', amounts, amount, name, raw };
  }
  return { intent: 'UNKNOWN', amounts, amount, name, raw };
}

/**
 * Sanitize a raw simulated or incoming alert into a minimal whitelisted record.
 * Drops unknown apps, sensitive SMS/OTP/balance alerts, and strips raw text.
 * @param {unknown} rawAlert
 * @param {number=} maxAmount
 * @returns {{ id: string, app: 'PhonePe' | 'Google Pay' | 'Paytm', kind: 'received' | 'request', amount: number, payerName: string, ts: number } | null}
 */
export function sanitizeAlert(rawAlert, maxAmount = DEFAULT_MAX_AMOUNT_RUPEES) {
  if (!rawAlert || typeof rawAlert !== 'object') return null;
  const input = /** @type {Record<string, unknown>} */ (rawAlert);

  const rawApp = typeof input.app === 'string' ? input.app.trim().toLowerCase() : '';
  const app = ALLOWED_APPS.get(rawApp);
  if (!app) return null;

  const rawTextFields = [input.rawText, input.body, input.message, input.text, input.title]
    .filter((v) => typeof v === 'string')
    .join(' ');
  if (rawTextFields && SENSITIVE_TEXT_PATTERN.test(rawTextFields)) {
    return null;
  }

  const kindRaw = typeof input.kind === 'string' ? input.kind.trim().toLowerCase() : 'received';
  if (kindRaw !== 'received' && kindRaw !== 'request') return null;

  const amountCheck = validateAmount(input.amount, maxAmount);
  if (!amountCheck.valid || amountCheck.amount === null) return null;

  const ts = typeof input.ts === 'number' && Number.isFinite(input.ts) ? input.ts : null;
  if (ts === null) return null;

  const payerRaw = typeof input.payerName === 'string' ? input.payerName.trim() : '';
  const payerName = payerRaw ? payerRaw.slice(0, 40) : 'Unknown payer';
  const id = typeof input.id === 'string' && input.id.trim()
    ? input.id.trim()
    : `al-${ts}-${amountCheck.amount}`;

  return {
    id,
    app,
    kind: kindRaw,
    amount: amountCheck.amount,
    payerName,
    ts,
  };
}

/**
 * Compare first name tokens case-insensitively to produce a non-blocking hint.
 * @param {string | null | undefined} claimedName
 * @param {string | null | undefined} payerName
 * @returns {boolean}
 */
function doesNameDiffer(claimedName, payerName) {
  if (!claimedName || !payerName) return false;
  const c = normalizeText(claimedName).toLowerCase().split(/\s+/)[0];
  const p = normalizeText(payerName).toLowerCase().split(/\s+/)[0];
  if (!c || !p) return false;
  return c !== p;
}

/**
 * Match a spoken payment claim against sanitized alerts within the claim window.
 * Amount and time are primary evidence; payer name is only a hint.
 * @param {{ amount: number, name?: string | null }} claim
 * @param {Array<ReturnType<typeof sanitizeAlert>>} alerts
 * @param {{ now?: number, windowMinutes?: number }=} options
 */
export function matchClaim(claim, alerts, options = {}) {
  const now = options.now ?? Date.now();
  const windowMs = (options.windowMinutes ?? DEFAULT_CLAIM_WINDOW_MINUTES) * 60 * 1000;
  const claimedAmount = claim.amount;
  const claimedName = claim.name ?? null;

  const validAlerts = (Array.isArray(alerts) ? alerts : [])
    .map((a) => sanitizeAlert(a))
    .filter((a) => a !== null && a.ts <= now + 5000 && now - a.ts <= windowMs);

  const received = validAlerts.filter((a) => a.kind === 'received');
  const requests = validAlerts.filter((a) => a.kind === 'request');

  if (received.length === 0) {
    if (requests.length > 0) {
      const req = [...requests].sort((a, b) => {
        const diffA = Math.abs(a.amount - claimedAmount);
        const diffB = Math.abs(b.amount - claimedAmount);
        return diffA !== diffB ? diffA - diffB : b.ts - a.ts;
      })[0];
      return {
        status: 'PAYMENT_REQUEST',
        claimedAmount,
        claimedName,
        alert: req,
        diff: 0,
        nameDiffers: doesNameDiffer(claimedName, req.payerName),
      };
    }
    return {
      status: 'NO_ALERT',
      claimedAmount,
      claimedName,
      alert: null,
      diff: 0,
      nameDiffers: false,
    };
  }

  // Score by exact amount, then smallest amount difference, then name hint, then most recent
  const best = [...received].sort((a, b) => {
    const exactA = a.amount === claimedAmount ? 0 : 1;
    const exactB = b.amount === claimedAmount ? 0 : 1;
    if (exactA !== exactB) return exactA - exactB;
    const diffA = Math.abs(a.amount - claimedAmount);
    const diffB = Math.abs(b.amount - claimedAmount);
    if (diffA !== diffB) return diffA - diffB;
    const nameDiffA = doesNameDiffer(claimedName, a.payerName) ? 1 : 0;
    const nameDiffB = doesNameDiffer(claimedName, b.payerName) ? 1 : 0;
    if (nameDiffA !== nameDiffB) return nameDiffA - nameDiffB;
    return b.ts - a.ts;
  })[0];

  const diff = best.amount - claimedAmount;
  const status = diff === 0 ? 'MATCH' : diff < 0 ? 'LESS' : 'MORE';
  return {
    status,
    claimedAmount,
    claimedName,
    alert: best,
    diff: Math.abs(diff),
    nameDiffers: doesNameDiffer(claimedName, best.payerName),
  };
}

/**
 * Present a matchClaim result for display and TTS while obeying privacy rules.
 * @param {ReturnType<typeof matchClaim>} result
 * @param {boolean} canDisclose
 * @param {number=} now
 * @param {'en' | 'hi'=} lang
 */
export function presentClaim(result, canDisclose, now = Date.now(), lang = 'en') {
  if (!result || result.status === 'NO_ALERT') {
    const text = t('NO_ALERT_FOUND', {}, lang);
    return { speechText: text, displayText: text, masked: false };
  }
  if (result.status === 'PAYMENT_REQUEST') {
    const text = t('PAYMENT_REQUEST', {}, lang);
    return { speechText: text, displayText: text, masked: false };
  }
  if (!canDisclose) {
    return {
      speechText: t('FIGURES_HIDDEN', {}, lang),
      displayText: t('FIGURES_HIDDEN', {}, lang),
      masked: true,
    };
  }

  const alert = result.alert;
  const age = formatAge(alert.ts, now);
  let deltaPhrase = 'Matches the amount.';
  if (result.status === 'LESS') {
    deltaPhrase = `That is ${result.diff} rupees less.`;
  } else if (result.status === 'MORE') {
    deltaPhrase = `That is ${result.diff} rupees more.`;
  }
  const nameHint = result.nameDiffers
    ? ` Note: payer name on alert is ${alert.payerName}.`
    : '';
  const text = `One alert seen. ${alert.app}, ${alert.amount} rupees from ${alert.payerName}, ${age}. ${deltaPhrase}${nameHint}`;
  return { speechText: text, displayText: text, masked: false };
}

/**
 * Present a localized engine key while enforcing privacy masking when needed.
 * @param {string} key
 * @param {Record<string, string | number>} params
 * @param {boolean} canDisclose
 * @param {'en' | 'hi'=} lang
 * @returns {string}
 */
export function presentKey(key, params, canDisclose, lang = 'en') {
  const sensitiveKeys = new Set(['CONFIRM_PROMPT', 'TOTAL_REPORT', 'CASH_REMINDER']);
  if (!canDisclose && sensitiveKeys.has(key)) {
    return t('FIGURES_HIDDEN', {}, lang);
  }
  return t(key, params, lang);
}

/**
 * Append a new udhaar entry to the ledger (immutable).
 * @param {Array<{ id: string, name: string, amount: number, createdAt: number, voided: boolean }>} ledger
 * @param {{ id: string, name: string, amount: number, createdAt: number }} entry
 */
export function addEntry(ledger, entry) {
  const list = Array.isArray(ledger) ? ledger : [];
  return [
    ...list,
    {
      id: entry.id,
      name: entry.name.trim() || 'Customer',
      amount: entry.amount,
      createdAt: entry.createdAt,
      voided: false,
    },
  ];
}

/**
 * Void an existing ledger entry by ID (immutable).
 * @param {Array<{ id: string, name: string, amount: number, createdAt: number, voided: boolean }>} ledger
 * @param {string} entryId
 */
export function voidEntry(ledger, entryId) {
  const list = Array.isArray(ledger) ? ledger : [];
  return list.map((item) => (item.id === entryId ? { ...item, voided: true } : item));
}

/**
 * Sum all non-voided udhaar entries for a customer name (case-insensitive).
 * @param {Array<{ id: string, name: string, amount: number, createdAt: number, voided: boolean }>} ledger
 * @param {string} name
 * @returns {number}
 */
export function totalFor(ledger, name) {
  const list = Array.isArray(ledger) ? ledger : [];
  const target = normalizeText(name).toLowerCase();
  if (!target) return 0;
  return list.reduce((sum, item) => {
    if (item.voided) return sum;
    if (normalizeText(item.name).toLowerCase() !== target) return sum;
    return sum + item.amount;
  }, 0);
}

/**
 * Build a bilingual English + Hindi receipt for an udhaar entry.
 * Uses only approved honesty phrasing.
 * @param {{ name: string, amount: number, total?: number }} entry
 * @returns {string}
 */
export function buildReceipt(entry) {
  const name = (entry?.name || 'Customer').trim();
  const amount = entry?.amount ?? 0;
  const totalLineEn = typeof entry?.total === 'number' ? `\nTotal udhaar: Rs ${entry.total}` : '';
  const totalLineHi = typeof entry?.total === 'number' ? `\nकुल उधार: ₹${entry.total}` : '';
  return [
    'KarnaSakshi Udhaar Slip',
    `Customer: ${name}`,
    `Udhaar added: Rs ${amount}${totalLineEn}`,
    'Saved on this phone.',
    '',
    'कर्णसाक्षी उधार पर्ची',
    `ग्राहक: ${name}`,
    `उधार लिखा गया: ₹${amount}${totalLineHi}`,
    'इस फ़ोन में सेव हुआ।',
  ].join('\n');
}

/**
 * Create initial dialogue state.
 * @param {{ alerts?: Array<unknown>, ledger?: Array<unknown>, lang?: 'en' | 'hi' }=} options
 */
export function init(options = {}) {
  const alerts = Array.isArray(options.alerts)
    ? options.alerts.map((a) => sanitizeAlert(a)).filter((a) => a !== null)
    : [];
  const ledger = Array.isArray(options.ledger) ? [...options.ledger] : [];
  return {
    phase: 'IDLE',
    alerts,
    ledger,
    pendingEntry: null,
    lastClaimResult: null,
    lastCustomerName: null,
    undoEntryId: null,
    undoExpiresAt: null,
    confirmExpiresAt: null,
    lastReceipt: null,
    lang: options.lang === 'hi' ? 'hi' : 'en',
  };
}

/**
 * Pure dialogue state-machine reducer.
 * @param {ReturnType<typeof init>} state
 * @param {{ type: 'UTTERANCE', text: string } | { type: 'TIMEOUT', key: 'confirm' | 'undo' }} event
 * @param {{ now?: number, canDisclose?: boolean, windowMinutes?: number, maxAmount?: number, idFactory?: () => string, lang?: 'en' | 'hi' }=} deps
 */
export function reduce(state, event, deps = {}) {
  const now = deps.now ?? Date.now();
  const canDisclose = Boolean(deps.canDisclose);
  const lang = deps.lang ?? state.lang ?? 'en';
  const maxAmount = deps.maxAmount ?? DEFAULT_MAX_AMOUNT_RUPEES;
  const windowMinutes = deps.windowMinutes ?? DEFAULT_CLAIM_WINDOW_MINUTES;

  if (!event || typeof event !== 'object') {
    return { state, effects: [] };
  }

  if (event.type === 'TIMEOUT') {
    if (event.key === 'confirm' && state.phase === 'AWAIT_CONFIRM') {
      return {
        state: {
          ...state,
          phase: 'IDLE',
          pendingEntry: null,
          confirmExpiresAt: null,
        },
        effects: [{ type: 'SAY', key: 'CONFIRM_TIMEOUT', params: {} }],
      };
    }
    if (event.key === 'undo' && state.undoEntryId) {
      const entry = state.ledger.find((e) => e.id === state.undoEntryId && !e.voided);
      const total = entry ? totalFor(state.ledger, entry.name) : undefined;
      const receipt = entry ? buildReceipt({ name: entry.name, amount: entry.amount, total }) : null;
      return {
        state: {
          ...state,
          undoEntryId: null,
          undoExpiresAt: null,
          lastReceipt: receipt ?? state.lastReceipt,
        },
        effects: receipt
          ? [
              { type: 'SHOW_RECEIPT', receipt, entry },
              { type: 'SAY', key: 'RECEIPT_READY', params: {} },
            ]
          : [],
      };
    }
    return { state, effects: [] };
  }

  if (event.type !== 'UTTERANCE') {
    return { state, effects: [] };
  }

  const parsed = parseUtterance(event.text);

  if (parsed.intent === 'CHECK_CLAIM') {
    if (parsed.amount === null) {
      return {
        state,
        effects: [{ type: 'SAY', key: 'INVALID_AMOUNT', params: {} }],
      };
    }
    const result = matchClaim(
      { amount: parsed.amount, name: parsed.name },
      state.alerts,
      { now, windowMinutes }
    );
    const nextCustomer = parsed.name ?? result.alert?.payerName ?? state.lastCustomerName;
    return {
      state: {
        ...state,
        lastClaimResult: result,
        lastCustomerName: nextCustomer ?? null,
      },
      effects: [
        { type: 'SET_CLAIM_RESULT', result },
        { type: 'SAY_CLAIM', result },
      ],
    };
  }

  if (parsed.intent === 'RECORD_UDHAAR') {
    const amount = parsed.amount;
    const check = validateAmount(amount, maxAmount);
    if (!check.valid || check.amount === null) {
      return {
        state,
        effects: [{ type: 'SAY', key: 'INVALID_AMOUNT', params: {} }],
      };
    }
    if (!canDisclose) {
      return {
        state,
        effects: [{ type: 'SAY', key: 'CANNOT_SAVE_HIDDEN', params: {} }],
      };
    }
    const customerName = parsed.name ?? state.lastCustomerName ?? 'Customer';
    const pendingEntry = {
      name: customerName,
      amount: check.amount,
      createdAt: now,
    };
    return {
      state: {
        ...state,
        phase: 'AWAIT_CONFIRM',
        pendingEntry,
        lastCustomerName: customerName,
        confirmExpiresAt: now + CONFIRM_TIMEOUT_MS,
      },
      effects: [
        { type: 'SAY', key: 'CONFIRM_PROMPT', params: { name: customerName, amount: check.amount } },
        { type: 'SCHEDULE', key: 'confirm', delayMs: CONFIRM_TIMEOUT_MS },
      ],
    };
  }

  if (parsed.intent === 'CONFIRM') {
    if (state.phase !== 'AWAIT_CONFIRM' || !state.pendingEntry) {
      return {
        state,
        effects: [{ type: 'SAY', key: 'UNKNOWN', params: {} }],
      };
    }
    const id = deps.idFactory ? deps.idFactory() : `ud-${now}-${state.ledger.length + 1}`;
    const entry = {
      id,
      name: state.pendingEntry.name,
      amount: state.pendingEntry.amount,
      createdAt: now,
      voided: false,
    };
    const nextLedger = addEntry(state.ledger, entry);
    return {
      state: {
        ...state,
        phase: 'IDLE',
        ledger: nextLedger,
        pendingEntry: null,
        confirmExpiresAt: null,
        undoEntryId: id,
        undoExpiresAt: now + UNDO_TIMEOUT_MS,
      },
      effects: [
        { type: 'CANCEL', key: 'confirm' },
        { type: 'WRITE_ENTRY', entry },
        { type: 'SAY', key: 'SAVED_UNDO', params: {} },
        { type: 'SCHEDULE', key: 'undo', delayMs: UNDO_TIMEOUT_MS },
      ],
    };
  }

  if (parsed.intent === 'CANCEL') {
    if (state.phase !== 'AWAIT_CONFIRM') {
      return { state, effects: [] };
    }
    return {
      state: {
        ...state,
        phase: 'IDLE',
        pendingEntry: null,
        confirmExpiresAt: null,
      },
      effects: [
        { type: 'CANCEL', key: 'confirm' },
        { type: 'SAY', key: 'CANCELLED', params: {} },
      ],
    };
  }

  if (parsed.intent === 'UNDO') {
    if (!state.undoEntryId) {
      return {
        state,
        effects: [{ type: 'SAY', key: 'UNKNOWN', params: {} }],
      };
    }
    const targetId = state.undoEntryId;
    const nextLedger = voidEntry(state.ledger, targetId);
    return {
      state: {
        ...state,
        ledger: nextLedger,
        undoEntryId: null,
        undoExpiresAt: null,
      },
      effects: [
        { type: 'CANCEL', key: 'undo' },
        { type: 'VOID_ENTRY', entryId: targetId },
        { type: 'SAY', key: 'UNDONE', params: {} },
      ],
    };
  }

  if (parsed.intent === 'CASH') {
    const amount = parsed.amount ?? state.lastClaimResult?.diff ?? null;
    if (amount && canDisclose) {
      return {
        state,
        effects: [{ type: 'SAY', key: 'CASH_REMINDER', params: { amount } }],
      };
    }
    return {
      state,
      effects: [{ type: 'SAY', key: 'CASH_REMINDER_PLAIN', params: {} }],
    };
  }

  if (parsed.intent === 'QUERY_TOTAL') {
    if (!canDisclose) {
      return {
        state,
        effects: [{ type: 'SAY', key: 'FIGURES_HIDDEN', params: {} }],
      };
    }
    const customerName = parsed.name ?? state.lastCustomerName ?? '';
    const total = totalFor(state.ledger, customerName);
    if (total <= 0) {
      return {
        state,
        effects: [{ type: 'SAY', key: 'TOTAL_ZERO', params: { name: customerName || 'Customer' } }],
      };
    }
    return {
      state,
      effects: [{ type: 'SAY', key: 'TOTAL_REPORT', params: { name: customerName, amount: total } }],
    };
  }

  return {
    state,
    effects: [{ type: 'SAY', key: 'UNKNOWN', params: {} }],
  };
}
