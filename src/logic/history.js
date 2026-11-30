/**
 * Pure history record projection, filtering, formatting, and privacy-respecting speech helpers.
 * Plain ES module with zero browser globals or banned words.
 */

/**
 * Filter persisted ledger records strictly to active confirmed entries (never voided/cancelled).
 * Sorted newest first.
 * @param {Array<{ id: string, customer?: string, name?: string, amount: number, createdAt?: number, voided?: boolean, voidedAt?: number }>} entries
 * @returns {Array<{ id: string, customer: string, amount: number, createdAt: number }>}
 */
export function extractConfirmedHistory(entries) {
  if (!Array.isArray(entries)) return [];
  const active = [];
  for (const item of entries) {
    if (!item || typeof item !== 'object') continue;
    if (item.voided === true || item.voidedAt !== undefined) continue;
    const customer =
      typeof item.customer === 'string' && item.customer.trim()
        ? item.customer.trim()
        : typeof item.name === 'string' && item.name.trim()
          ? item.name.trim()
          : '';
    if (!customer) continue;
    if (typeof item.amount !== 'number' || !Number.isInteger(item.amount) || item.amount <= 0) {
      continue;
    }
    const createdAt =
      typeof item.createdAt === 'number' && Number.isFinite(item.createdAt) ? item.createdAt : 0;
    active.push({
      id: String(item.id || `entry-${createdAt}-${active.length}`),
      customer,
      amount: item.amount,
      createdAt,
    });
  }
  active.sort((a, b) => b.createdAt - a.createdAt);
  return active;
}

/**
 * Compute start-of-day timestamp in local time for date filtering.
 * @param {number} nowMs
 * @returns {number}
 */
function startOfLocalDay(nowMs) {
  const d = new Date(nowMs);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

/**
 * Filter and sort confirmed history entries cleanly without side effects.
 * When `canDisclose` is false, text query does not reveal or match hidden names/amounts.
 * @param {Array<{ id: string, customer: string, amount: number, createdAt: number }>} entries
 * @param {{ query: string, dateRange: 'all' | 'today' | 'week', sortBy: 'newest' | 'oldest' | 'amount_desc' | 'amount_asc', canDisclose: boolean }} filters
 * @param {number=} nowMs
 */
export function filterHistoryEntries(entries, filters, nowMs = Date.now()) {
  const list = Array.isArray(entries) ? entries : [];
  const query = filters.canDisclose ? (filters.query || '').trim().toLowerCase() : '';
  const todayStart = startOfLocalDay(nowMs);
  const weekStart = todayStart - 6 * 86_400_000;

  const filtered = list.filter((entry) => {
    if (filters.dateRange === 'today' && entry.createdAt < todayStart) return false;
    if (filters.dateRange === 'week' && entry.createdAt < weekStart) return false;
    if (!query) return true;
    return (
      entry.customer.toLowerCase().includes(query) ||
      String(entry.amount).includes(query) ||
      entry.id.toLowerCase().includes(query)
    );
  });

  const sorted = [...filtered];
  if (filters.sortBy === 'oldest') {
    sorted.sort((a, b) => a.createdAt - b.createdAt);
  } else if (filters.sortBy === 'amount_desc') {
    sorted.sort((a, b) => (b.amount !== a.amount ? b.amount - a.amount : b.createdAt - a.createdAt));
  } else if (filters.sortBy === 'amount_asc') {
    sorted.sort((a, b) => (a.amount !== b.amount ? a.amount - b.amount : b.createdAt - a.createdAt));
  } else {
    sorted.sort((a, b) => b.createdAt - a.createdAt);
  }
  return sorted;
}

/**
 * Sum total rupee amount for active history entries.
 * @param {Array<{ amount: number }>} entries
 * @returns {number}
 */
export function sumHistoryAmount(entries) {
  if (!Array.isArray(entries)) return 0;
  return entries.reduce((sum, item) => sum + (Number.isFinite(item.amount) ? item.amount : 0), 0);
}

/**
 * Format creation timestamp into localized date and time labels.
 * @param {number} ts
 * @param {'en' | 'hi'} lang
 * @returns {{ dateText: string, timeText: string }}
 */
export function formatHistoryDateTime(ts, lang) {
  if (!Number.isFinite(ts) || ts <= 0) {
    return { dateText: '—', timeText: '—' };
  }
  const locale = lang === 'hi' ? 'hi-IN' : 'en-IN';
  const dateObj = new Date(ts);
  const dateText = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(dateObj);
  const timeText = new Intl.DateTimeFormat(locale, {
    hour: '2-digit',
    minute: '2-digit',
  }).format(dateObj);
  return { dateText, timeText };
}

/**
 * Build TTS readout text for a single history entry, strictly obeying Private Mode.
 * Amounts and customer names are never spoken when privateMode is false.
 * @param {{ id: string, customer: string, amount: number, createdAt: number }} entry
 * @param {{ privateMode: boolean, lang: 'en' | 'hi' }} opts
 * @returns {string}
 */
export function buildEntrySpeechText(entry, opts) {
  const { privateMode, lang } = opts;
  if (!privateMode) {
    return lang === 'hi'
      ? 'प्राइवेट मोड बंद है। रकम और ग्राहक का नाम केवल प्राइवेट मोड में बोले जाते हैं।'
      : 'Private mode is off. Amounts and customer names are spoken only in private mode.';
  }
  const { dateText, timeText } = formatHistoryDateTime(entry.createdAt, lang);
  if (lang === 'hi') {
    return `ग्राहक ${entry.customer}, ₹${entry.amount} उधार, ${dateText} को ${timeText} बजे दर्ज। इस फ़ोन में सहेजा गया।`;
  }
  return `Customer ${entry.customer}, ₹${entry.amount} udhaar recorded on ${dateText} at ${timeText}. Saved on this phone.`;
}

/**
 * Build TTS readout text for a list of history entries, obeying Private Mode.
 * Never speaks amounts or customer names when privateMode is false.
 * @param {Array<{ id: string, customer: string, amount: number, createdAt: number }>} entries
 * @param {{ privateMode: boolean, lang: 'en' | 'hi' }} opts
 * @returns {string}
 */
export function buildAllHistorySpeechText(entries, opts) {
  const { privateMode, lang } = opts;
  if (!Array.isArray(entries) || entries.length === 0) {
    return lang === 'hi' ? 'पढ़ने के लिए कोई उधार प्रविष्टि नहीं है।' : 'No saved udhaar entries to read.';
  }
  if (!privateMode) {
    return lang === 'hi'
      ? `${entries.length} प्रविष्टियाँ सहेजी गई हैं। विवरण सुनने के लिए प्राइवेट मोड चालू करें।`
      : `${entries.length} saved entries in history. Turn on private mode to hear names and amounts.`;
  }
  const total = sumHistoryAmount(entries);
  const header =
    lang === 'hi'
      ? `कुल ${entries.length} प्रविष्टियाँ, कुल उधार ₹${total}।`
      : `${entries.length} saved entries, total udhaar ₹${total}.`;
  const lines = entries.map((e) => buildEntrySpeechText(e, opts));
  return [header, ...lines].join(' ');
}
