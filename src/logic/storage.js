/**
 * Safe localStorage helpers and strict ledger schema validation.
 * Plain ES module with zero browser globals assumed at import time.
 */

export const LEDGER_CORRUPT_KEY = 'ks:ledger:corrupt';

/**
 * Resolve a Storage-like object safely without throwing in restricted contexts.
 * @param {Storage=} storage
 * @returns {Storage | null}
 */
function resolveStorage(storage) {
  if (storage) return storage;
  try {
    // Accessing window.localStorage can throw SecurityError when cookies/storage are blocked.
    if (typeof globalThis.localStorage !== 'undefined') {
      return globalThis.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * Probe whether Storage is accessible without throwing SecurityError.
 * @param {Storage | null=} storage
 * @returns {boolean}
 */
export function isStorageAvailable(storage) {
  if (storage === null) return false;
  const store = resolveStorage(storage);
  if (!store) return false;
  try {
    // Reading a key triggers SecurityError when browser storage access is blocked.
    store.getItem('ks:lang');
    return true;
  } catch {
    return false;
  }
}

/**
 * Safely read and JSON-parse a key from storage, returning `fallback` on error or absence.
 * @template T
 * @param {string} key
 * @param {T} fallback
 * @param {Storage=} storage
 * @returns {T}
 */
export function safeGet(key, fallback, storage) {
  const store = resolveStorage(storage);
  if (!store) return fallback;
  try {
    // getItem or JSON.parse can fail if storage is blocked or holds malformed JSON.
    const raw = store.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

/**
 * Safely JSON-stringify and store a key, returning true on success or false if blocked.
 * @param {string} key
 * @param {unknown} value
 * @param {Storage=} storage
 * @returns {boolean}
 */
export function safeSet(key, value, storage) {
  const store = resolveStorage(storage);
  if (!store) return false;
  try {
    // setItem can throw QuotaExceededError or SecurityError in private/blocked modes.
    store.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/**
 * Validate a single ledger entry against the strict Layer 2 schema.
 * Required: string id, string customer, positive integer amount, optional numeric createdAt & voidedAt.
 * @param {unknown} item
 * @returns {item is { id: string, customer: string, amount: number, createdAt?: number, voidedAt?: number }}
 */
function isValidLedgerEntry(item) {
  if (!item || typeof item !== 'object' || Array.isArray(item)) return false;
  const rec = /** @type {Record<string, unknown>} */ (item);

  if (typeof rec.id !== 'string' || rec.id.trim().length === 0) return false;
  if (typeof rec.customer !== 'string' || rec.customer.trim().length === 0) return false;
  if (
    typeof rec.amount !== 'number' ||
    !Number.isInteger(rec.amount) ||
    rec.amount <= 0
  ) {
    return false;
  }
  if (
    rec.createdAt !== undefined &&
    (typeof rec.createdAt !== 'number' || !Number.isFinite(rec.createdAt))
  ) {
    return false;
  }
  if (
    rec.voidedAt !== undefined &&
    (typeof rec.voidedAt !== 'number' || !Number.isFinite(rec.voidedAt))
  ) {
    return false;
  }
  return true;
}

/**
 * Parse and strictly validate a raw ledger string or array.
 * If invalid, quarantines the corrupt value to `ks:ledger:corrupt` and returns empty entries.
 * Never throws.
 * @param {unknown} raw
 * @param {Storage=} storage
 * @returns {{ entries: Array<{ id: string, customer: string, amount: number, createdAt?: number, voidedAt?: number }>, corrupt: boolean }}
 */
export function loadLedger(raw, storage) {
  if (raw === null || raw === undefined || raw === '') {
    return { entries: [], corrupt: false };
  }

  let parsed = raw;
  if (typeof raw === 'string') {
    try {
      // Untrusted localStorage strings may contain malformed JSON.
      parsed = JSON.parse(raw);
    } catch {
      quarantineCorrupt(raw, storage);
      return { entries: [], corrupt: true };
    }
  }

  if (!Array.isArray(parsed) || !parsed.every(isValidLedgerEntry)) {
    quarantineCorrupt(raw, storage);
    return { entries: [], corrupt: true };
  }

  return {
    entries: parsed.map((e) => ({
      id: e.id,
      customer: e.customer,
      amount: e.amount,
      ...(e.createdAt !== undefined ? { createdAt: e.createdAt } : {}),
      ...(e.voidedAt !== undefined ? { voidedAt: e.voidedAt } : {}),
    })),
    corrupt: false,
  };
}

/**
 * Copy corrupt ledger data into the quarantine key without throwing.
 * @param {unknown} raw
 * @param {Storage=} storage
 */
function quarantineCorrupt(raw, storage) {
  const store = resolveStorage(storage);
  if (!store) return;
  try {
    // Best-effort quarantine so corrupt data is preserved for inspection without crashing.
    const serialized = typeof raw === 'string' ? raw : JSON.stringify(raw);
    store.setItem(LEDGER_CORRUPT_KEY, serialized);
  } catch {
    // Ignore storage errors during quarantine.
  }
}
