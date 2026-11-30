import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAllHistorySpeechText,
  buildEntrySpeechText,
  extractConfirmedHistory,
  filterHistoryEntries,
  sumHistoryAmount,
} from './history.js';

const NOW = new Date(2026, 10, 30, 14, 30, 0).getTime();
const TWO_DAYS_AGO = NOW - 2 * 86_400_000;
const TEN_DAYS_AGO = NOW - 10 * 86_400_000;

test('extractConfirmedHistory excludes voided entries and sorts newest first', () => {
  const result = extractConfirmedHistory([
    { id: 'u1', customer: 'Ramesh', amount: 50, createdAt: TWO_DAYS_AGO },
    { id: 'u2', customer: 'Suresh', amount: 120, createdAt: NOW, voidedAt: NOW + 2000 },
    { id: 'u3', customer: 'Meena', amount: 300, createdAt: NOW },
  ]);
  assert.equal(result.length, 2);
  assert.equal(result[0]?.id, 'u3');
  assert.equal(result[1]?.id, 'u1');
});

test('filterHistoryEntries filters by customer search, date range, and amount sort', () => {
  const items = extractConfirmedHistory([
    { id: 'a', customer: 'Ramesh K', amount: 50, createdAt: NOW },
    { id: 'b', customer: 'Meena S', amount: 250, createdAt: TWO_DAYS_AGO },
    { id: 'c', customer: 'Ramesh P', amount: 120, createdAt: TEN_DAYS_AGO },
  ]);

  const searched = filterHistoryEntries(
    items,
    { query: 'ramesh', dateRange: 'all', sortBy: 'amount_desc', canDisclose: true },
    NOW
  );
  assert.deepEqual(
    searched.map((i) => i.id),
    ['c', 'a']
  );

  const todayOnly = filterHistoryEntries(
    items,
    { query: '', dateRange: 'today', sortBy: 'newest', canDisclose: true },
    NOW
  );
  assert.deepEqual(
    todayOnly.map((i) => i.id),
    ['a']
  );

  const weekOnly = filterHistoryEntries(
    items,
    { query: '', dateRange: 'week', sortBy: 'newest', canDisclose: true },
    NOW
  );
  assert.deepEqual(
    weekOnly.map((i) => i.id),
    ['a', 'b']
  );
  assert.equal(sumHistoryAmount(weekOnly), 300);
});

test('history speech helpers obey Private Mode by withholding amounts and names when off', () => {
  const entry = { id: 'u1', customer: 'Ramesh', amount: 450, createdAt: NOW };
  const secretSingle = buildEntrySpeechText(entry, { privateMode: false, lang: 'en' });
  assert.doesNotMatch(secretSingle, /Ramesh|450/);

  const secretAll = buildAllHistorySpeechText([entry], { privateMode: false, lang: 'en' });
  assert.doesNotMatch(secretAll, /Ramesh|450/);
  assert.match(secretAll, /1 saved entries/);

  const earbudSingle = buildEntrySpeechText(entry, { privateMode: true, lang: 'en' });
  assert.match(earbudSingle, /Ramesh/);
  assert.match(earbudSingle, /₹450/);
});
