import test from 'node:test';
import assert from 'node:assert/strict';
import { LEDGER_CORRUPT_KEY, isStorageAvailable, loadLedger, safeGet, safeSet } from './storage.js';

function makeMemoryStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => {
      map.set(k, String(v));
    },
    _map: map,
  };
}

function makeBlockedStorage() {
  return {
    getItem: () => {
      throw new Error('SecurityError: storage blocked');
    },
    setItem: () => {
      throw new Error('QuotaExceededError: storage blocked');
    },
  };
}

test('safeGet and safeSet round-trip JSON values', () => {
  const store = makeMemoryStorage();
  assert.equal(safeSet('ks:private', true, store), true);
  assert.equal(safeGet('ks:private', false, store), true);
});

test('safeGet returns fallback on corrupt JSON without throwing', () => {
  const store = makeMemoryStorage({ 'ks:lang': '{not-json' });
  assert.equal(safeGet('ks:lang', 'en', store), 'en');
});

test('blocked storage never throws and safeSet reports false', () => {
  const blocked = makeBlockedStorage();
  assert.equal(safeGet('ks:private', true, blocked), true);
  assert.equal(safeSet('ks:private', false, blocked), false);
});

test('loadLedger accepts valid entries with optional createdAt and voidedAt', () => {
  const raw = JSON.stringify([
    { id: 'e1', customer: 'Ramesh', amount: 50, createdAt: 1700000000000 },
    { id: 'e2', customer: 'Suresh', amount: 120, createdAt: 1700000001000, voidedAt: 1700000005000 },
  ]);
  const res = loadLedger(raw, makeMemoryStorage());
  assert.equal(res.corrupt, false);
  assert.equal(res.entries.length, 2);
});

test('loadLedger quarantines corrupt JSON to ks:ledger:corrupt and returns empty', () => {
  const store = makeMemoryStorage();
  const res = loadLedger('{bad json', store);
  assert.deepEqual(res, { entries: [], corrupt: true });
  assert.equal(store.getItem(LEDGER_CORRUPT_KEY), '{bad json');
});

test('loadLedger rejects non-array JSON and quarantines it', () => {
  const store = makeMemoryStorage();
  const res = loadLedger('{"id":"e1"}', store);
  assert.deepEqual(res, { entries: [], corrupt: true });
  assert.equal(store.getItem(LEDGER_CORRUPT_KEY), '{"id":"e1"}');
});

test('loadLedger rejects zero, negative, or non-integer amounts and quarantines', () => {
  const badAmounts = [0, -50, 12.5, '50', null];
  for (const amount of badAmounts) {
    const store = makeMemoryStorage();
    const raw = JSON.stringify([{ id: 'e1', customer: 'Ramesh', amount }]);
    const res = loadLedger(raw, store);
    assert.deepEqual(res, { entries: [], corrupt: true });
    assert.equal(store.getItem(LEDGER_CORRUPT_KEY), raw);
  }
});

test('loadLedger rejects missing id/customer or non-numeric timestamps', () => {
  const store = makeMemoryStorage();
  const raw = JSON.stringify([{ id: '', customer: 'Ramesh', amount: 50 }]);
  assert.equal(loadLedger(raw, store).corrupt, true);

  const raw2 = JSON.stringify([{ id: 'e1', customer: 'Ramesh', amount: 50, createdAt: 'now' }]);
  assert.equal(loadLedger(raw2, store).corrupt, true);
});

test('isStorageAvailable returns false when storage throws SecurityError or is absent', () => {
  assert.equal(isStorageAvailable(makeMemoryStorage()), true);
  assert.equal(isStorageAvailable(makeBlockedStorage()), false);
  assert.equal(isStorageAvailable(null), false);
});
