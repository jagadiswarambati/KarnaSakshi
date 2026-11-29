import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CONFIRM_TIMEOUT_MS,
  UNDO_TIMEOUT_MS,
  init,
  reduce,
  presentClaim,
  presentKey,
  parseUtterance,
  matchClaim,
  sanitizeAlert,
  extractAmounts,
  addEntry,
  voidEntry,
  totalFor,
  buildReceipt,
  validateAmount,
  formatAge,
  t,
} from './core.js';

const NOW = 1_700_000_000_000;

// --- validateAmount (10 tests) ---
test('validateAmount accepts 1', () => {
  assert.deepEqual(validateAmount(1), { valid: true, amount: 1 });
});
test('validateAmount accepts 250', () => {
  assert.deepEqual(validateAmount(250), { valid: true, amount: 250 });
});
test('validateAmount accepts 100000 max', () => {
  assert.deepEqual(validateAmount(100000), { valid: true, amount: 100000 });
});
test('validateAmount rejects 0', () => {
  assert.equal(validateAmount(0).valid, false);
});
test('validateAmount rejects negative', () => {
  assert.equal(validateAmount(-50).valid, false);
});
test('validateAmount rejects over max', () => {
  assert.equal(validateAmount(100001).valid, false);
});
test('validateAmount rejects decimal paise', () => {
  assert.equal(validateAmount(50.5).valid, false);
});
test('validateAmount rejects NaN', () => {
  assert.equal(validateAmount(Number.NaN).valid, false);
});
test('validateAmount rejects Infinity', () => {
  assert.equal(validateAmount(Number.POSITIVE_INFINITY).valid, false);
});
test('validateAmount rejects non-number string', () => {
  assert.equal(validateAmount('250').valid, false);
});

// --- formatAge (8 tests) ---
test('formatAge just now for 0s', () => {
  assert.equal(formatAge(NOW, NOW), 'just now');
});
test('formatAge just now for 4s', () => {
  assert.equal(formatAge(NOW - 4000, NOW), 'just now');
});
test('formatAge 40 seconds ago', () => {
  assert.equal(formatAge(NOW - 40000, NOW), '40 seconds ago');
});
test('formatAge 1 minute ago', () => {
  assert.equal(formatAge(NOW - 60000, NOW), '1 minute ago');
});
test('formatAge 2 minutes ago', () => {
  assert.equal(formatAge(NOW - 120000, NOW), '2 minutes ago');
});
test('formatAge 1 hour ago', () => {
  assert.equal(formatAge(NOW - 3600000, NOW), '1 hour ago');
});
test('formatAge 3 hours ago', () => {
  assert.equal(formatAge(NOW - 3 * 3600000, NOW), '3 hours ago');
});
test('formatAge clamps future timestamps to just now', () => {
  assert.equal(formatAge(NOW + 5000, NOW), 'just now');
});

// --- extractAmounts (16 tests) ---
test('extractAmounts parses plain digits', () => {
  assert.deepEqual(extractAmounts('Ramesh ne 250 diya?'), [250]);
});
test('extractAmounts parses rupee symbol', () => {
  assert.deepEqual(extractAmounts('₹400 bill'), [400]);
});
test('extractAmounts parses comma-formatted digits', () => {
  assert.deepEqual(extractAmounts('Rs 2,500 sent'), [2500]);
});
test('extractAmounts parses English fifty', () => {
  assert.deepEqual(extractAmounts('Fifty udhaar'), [50]);
});
test('extractAmounts parses English two hundred fifty', () => {
  assert.deepEqual(extractAmounts('two hundred fifty rupees'), [250]);
});
test('extractAmounts parses English two thousand', () => {
  assert.deepEqual(extractAmounts('two thousand'), [2000]);
});
test('extractAmounts parses Hinglish do sau pachas', () => {
  assert.deepEqual(extractAmounts('Ramesh ne do sau pachas diya'), [250]);
});
test('extractAmounts parses Hinglish dhai sau', () => {
  assert.deepEqual(extractAmounts('dhai sau diya'), [250]);
});
test('extractAmounts parses Hinglish dedh sau', () => {
  assert.deepEqual(extractAmounts('dedh sau udhaar'), [150]);
});
test('extractAmounts parses Hinglish ek hazaar', () => {
  assert.deepEqual(extractAmounts('ek hazaar aaya'), [1000]);
});
test('extractAmounts parses Devanagari dhai sau', () => {
  assert.deepEqual(extractAmounts('रमेश ने ढाई सौ दिया?'), [250]);
});
test('extractAmounts parses Devanagari dedh sau', () => {
  assert.deepEqual(extractAmounts('डेढ़ सौ उधार'), [150]);
});
test('extractAmounts parses Devanagari digits', () => {
  assert.deepEqual(extractAmounts('रमेश ने २५० दिया'), [250]);
});
test('extractAmounts parses Devanagari pachaas', () => {
  assert.deepEqual(extractAmounts('पचास रुपये उधार'), [50]);
});
test('extractAmounts ignores decimals', () => {
  assert.deepEqual(extractAmounts('paid 25.50'), []);
});
test('extractAmounts ignores out-of-range numbers', () => {
  assert.deepEqual(extractAmounts('paid 200000'), []);
});

// --- parseUtterance (16 tests) ---
test('parseUtterance Ramesh ne 250 diya?', () => {
  const res = parseUtterance('Ramesh ne 250 diya?');
  assert.equal(res.intent, 'CHECK_CLAIM');
  assert.equal(res.amount, 250);
  assert.equal(res.name, 'Ramesh');
});
test('parseUtterance Did Ramesh pay 250?', () => {
  const res = parseUtterance('Did Ramesh pay 250?');
  assert.equal(res.intent, 'CHECK_CLAIM');
  assert.equal(res.amount, 250);
  assert.equal(res.name, 'Ramesh');
});
test('parseUtterance Devanagari claim', () => {
  const res = parseUtterance('रमेश ने ढाई सौ दिया?');
  assert.equal(res.intent, 'CHECK_CLAIM');
  assert.equal(res.amount, 250);
  assert.equal(res.name, 'Ramesh');
});
test('parseUtterance Fifty udhaar', () => {
  const res = parseUtterance('Fifty udhaar');
  assert.equal(res.intent, 'RECORD_UDHAAR');
  assert.equal(res.amount, 50);
});
test('parseUtterance 50 udhaar likh do', () => {
  const res = parseUtterance('Ramesh 50 udhaar likh do');
  assert.equal(res.intent, 'RECORD_UDHAAR');
  assert.equal(res.amount, 50);
  assert.equal(res.name, 'Ramesh');
});
test('parseUtterance Devanagari udhaar', () => {
  const res = parseUtterance('पचास रुपये उधार');
  assert.equal(res.intent, 'RECORD_UDHAAR');
  assert.equal(res.amount, 50);
});
test('parseUtterance haan confirm', () => {
  assert.equal(parseUtterance('haan').intent, 'CONFIRM');
});
test('parseUtterance yes confirm', () => {
  assert.equal(parseUtterance('yes').intent, 'CONFIRM');
});
test('parseUtterance Devanagari haan confirm', () => {
  assert.equal(parseUtterance('हाँ').intent, 'CONFIRM');
});
test('parseUtterance nahi cancel', () => {
  assert.equal(parseUtterance('nahi').intent, 'CANCEL');
});
test('parseUtterance Devanagari ruko cancel', () => {
  assert.equal(parseUtterance('रुको').intent, 'CANCEL');
});
test('parseUtterance wapas undo', () => {
  assert.equal(parseUtterance('wapas').intent, 'UNDO');
});
test('parseUtterance Devanagari wapas undo', () => {
  assert.equal(parseUtterance('वापस').intent, 'UNDO');
});
test('parseUtterance cash / nakad', () => {
  assert.equal(parseUtterance('nakad').intent, 'CASH');
});
test('parseUtterance query total', () => {
  const res = parseUtterance('Ramesh ka udhaar kitna?');
  assert.equal(res.intent, 'QUERY_TOTAL');
  assert.equal(res.name, 'Ramesh');
});
test('parseUtterance unknown', () => {
  assert.equal(parseUtterance('namaste').intent, 'UNKNOWN');
});

// --- sanitizeAlert (12 tests) ---
test('sanitizeAlert accepts PhonePe received', () => {
  const res = sanitizeAlert({ id: '1', app: 'PhonePe', kind: 'received', amount: 200, payerName: 'Ramesh K', ts: NOW });
  assert.deepEqual(res, { id: '1', app: 'PhonePe', kind: 'received', amount: 200, payerName: 'Ramesh K', ts: NOW });
});
test('sanitizeAlert accepts Google Pay received', () => {
  const res = sanitizeAlert({ app: 'Google Pay', kind: 'received', amount: 400, payerName: 'Suresh P', ts: NOW });
  assert.equal(res?.app, 'Google Pay');
});
test('sanitizeAlert accepts GPay alias', () => {
  const res = sanitizeAlert({ app: 'gpay', kind: 'received', amount: 400, payerName: 'Suresh P', ts: NOW });
  assert.equal(res?.app, 'Google Pay');
});
test('sanitizeAlert accepts Paytm payment request', () => {
  const res = sanitizeAlert({ app: 'Paytm', kind: 'request', amount: 500, payerName: 'Anil S', ts: NOW });
  assert.equal(res?.kind, 'request');
});
test('sanitizeAlert drops unknown app FreeCoins', () => {
  assert.equal(sanitizeAlert({ app: 'FreeCoins', kind: 'received', amount: 5000, payerName: 'Promo', ts: NOW }), null);
});
test('sanitizeAlert drops Bank SMS', () => {
  assert.equal(sanitizeAlert({ app: 'Bank SMS', kind: 'received', amount: 500, payerName: 'Bank', ts: NOW, rawText: 'Avl bal 45000 OTP 1234' }), null);
});
test('sanitizeAlert drops PhonePe text containing OTP', () => {
  assert.equal(sanitizeAlert({ app: 'PhonePe', kind: 'received', amount: 200, payerName: 'X', ts: NOW, rawText: 'OTP is 445566' }), null);
});
test('sanitizeAlert drops PhonePe text containing balance', () => {
  assert.equal(sanitizeAlert({ app: 'PhonePe', kind: 'received', amount: 200, payerName: 'X', ts: NOW, body: 'Available balance Rs 12000' }), null);
});
test('sanitizeAlert strips rawText from output object', () => {
  const res = sanitizeAlert({ app: 'PhonePe', kind: 'received', amount: 200, payerName: 'Ramesh', ts: NOW, rawText: 'Paid Rs 200' });
  assert.equal('rawText' in res, false);
});
test('sanitizeAlert drops invalid amount', () => {
  assert.equal(sanitizeAlert({ app: 'PhonePe', kind: 'received', amount: -10, payerName: 'Ramesh', ts: NOW }), null);
});
test('sanitizeAlert drops missing ts', () => {
  assert.equal(sanitizeAlert({ app: 'PhonePe', kind: 'received', amount: 200, payerName: 'Ramesh' }), null);
});
test('sanitizeAlert drops null input', () => {
  assert.equal(sanitizeAlert(null), null);
});

// --- matchClaim (12 tests) ---
const SAMPLE_ALERTS = [
  { id: 'a1', app: 'PhonePe', kind: 'received', amount: 200, payerName: 'Ramesh K', ts: NOW - 40_000 },
  { id: 'a2', app: 'Google Pay', kind: 'received', amount: 400, payerName: 'Suresh P', ts: NOW - 90_000 },
  { id: 'a3', app: 'Paytm', kind: 'request', amount: 500, payerName: 'Anil S', ts: NOW - 10_000 },
];

test('matchClaim exact amount match', () => {
  const res = matchClaim({ amount: 400, name: 'Suresh' }, SAMPLE_ALERTS, { now: NOW });
  assert.equal(res.status, 'MATCH');
  assert.equal(res.diff, 0);
  assert.equal(res.nameDiffers, false);
});
test('matchClaim shortfall LESS 50', () => {
  const res = matchClaim({ amount: 250, name: 'Ramesh' }, SAMPLE_ALERTS, { now: NOW });
  assert.equal(res.status, 'LESS');
  assert.equal(res.diff, 50);
  assert.equal(res.alert?.app, 'PhonePe');
});
test('matchClaim excess MORE 50', () => {
  const res = matchClaim({ amount: 150, name: 'Ramesh' }, [SAMPLE_ALERTS[0]], { now: NOW });
  assert.equal(res.status, 'MORE');
  assert.equal(res.diff, 50);
});
test('matchClaim detects nameDiffers without rejecting match', () => {
  const res = matchClaim({ amount: 200, name: 'Vikram' }, [SAMPLE_ALERTS[0]], { now: NOW });
  assert.equal(res.status, 'MATCH');
  assert.equal(res.nameDiffers, true);
});
test('matchClaim warns on payment request when no received alerts', () => {
  const res = matchClaim({ amount: 500, name: 'Anil' }, [SAMPLE_ALERTS[2]], { now: NOW });
  assert.equal(res.status, 'PAYMENT_REQUEST');
});
test('matchClaim returns NO_ALERT when empty', () => {
  const res = matchClaim({ amount: 250, name: 'Ramesh' }, [], { now: NOW });
  assert.equal(res.status, 'NO_ALERT');
  assert.equal(res.alert, null);
});
test('matchClaim ignores alerts older than window', () => {
  const oldAlert = { id: 'old', app: 'PhonePe', kind: 'received', amount: 250, payerName: 'Ramesh', ts: NOW - 20 * 60_000 };
  const res = matchClaim({ amount: 250, name: 'Ramesh' }, [oldAlert], { now: NOW, windowMinutes: 15 });
  assert.equal(res.status, 'NO_ALERT');
});
test('matchClaim ignores future alerts beyond 5s skew', () => {
  const futureAlert = { id: 'f', app: 'PhonePe', kind: 'received', amount: 250, payerName: 'Ramesh', ts: NOW + 60_000 };
  const res = matchClaim({ amount: 250, name: 'Ramesh' }, [futureAlert], { now: NOW });
  assert.equal(res.status, 'NO_ALERT');
});
test('matchClaim prefers exact amount over closer time', () => {
  const alerts = [
    { id: '1', app: 'PhonePe', kind: 'received', amount: 200, payerName: 'Ramesh', ts: NOW - 5_000 },
    { id: '2', app: 'Google Pay', kind: 'received', amount: 250, payerName: 'Ramesh', ts: NOW - 60_000 },
  ];
  const res = matchClaim({ amount: 250, name: 'Ramesh' }, alerts, { now: NOW });
  assert.equal(res.status, 'MATCH');
  assert.equal(res.alert?.id, '2');
});
test('matchClaim prefers matching name hint on amount tie', () => {
  const alerts = [
    { id: '1', app: 'PhonePe', kind: 'received', amount: 200, payerName: 'Other', ts: NOW - 5_000 },
    { id: '2', app: 'Google Pay', kind: 'received', amount: 200, payerName: 'Ramesh K', ts: NOW - 30_000 },
  ];
  const res = matchClaim({ amount: 200, name: 'Ramesh' }, alerts, { now: NOW });
  assert.equal(res.alert?.id, '2');
});
test('matchClaim prefers received over payment request', () => {
  const res = matchClaim({ amount: 400, name: 'Suresh' }, SAMPLE_ALERTS, { now: NOW });
  assert.equal(res.status, 'MATCH');
});
test('matchClaim sanitizes unvetted alerts inline', () => {
  const res = matchClaim({ amount: 5000 }, [{ app: 'FreeCoins', kind: 'received', amount: 5000, payerName: 'X', ts: NOW }], { now: NOW });
  assert.equal(res.status, 'NO_ALERT');
});

// --- presentClaim & presentKey (8 tests) ---
test('presentClaim full text when canDisclose=true for LESS', () => {
  const claim = matchClaim({ amount: 250, name: 'Ramesh' }, [SAMPLE_ALERTS[0]], { now: NOW });
  const out = presentClaim(claim, true, NOW);
  assert.match(out.speechText, /One alert seen\. PhonePe, 200 rupees from Ramesh K, 40 seconds ago\. That is 50 rupees less\./);
});
test('presentClaim full text when canDisclose=true for MATCH', () => {
  const claim = matchClaim({ amount: 400, name: 'Suresh' }, [SAMPLE_ALERTS[1]], { now: NOW });
  const out = presentClaim(claim, true, NOW);
  assert.match(out.speechText, /Matches the amount\./);
});
test('presentClaim full text when canDisclose=true for MORE', () => {
  const claim = matchClaim({ amount: 150, name: 'Ramesh' }, [SAMPLE_ALERTS[0]], { now: NOW });
  const out = presentClaim(claim, true, NOW);
  assert.match(out.speechText, /50 rupees more\./);
});
test('presentClaim hides figures and names when canDisclose=false', () => {
  const claim = matchClaim({ amount: 250, name: 'Ramesh' }, [SAMPLE_ALERTS[0]], { now: NOW });
  const out = presentClaim(claim, false, NOW);
  assert.equal(out.masked, true);
  assert.doesNotMatch(out.speechText, /200|Ramesh|50/);
});
test('presentClaim NO_ALERT does not disclose figures', () => {
  const claim = matchClaim({ amount: 250 }, [], { now: NOW });
  const out = presentClaim(claim, false, NOW);
  assert.match(out.speechText, /No alert found/);
});
test('presentClaim PAYMENT_REQUEST warns safely', () => {
  const claim = matchClaim({ amount: 500 }, [SAMPLE_ALERTS[2]], { now: NOW });
  const out = presentClaim(claim, true, NOW);
  assert.match(out.speechText, /payment request, not a payment/i);
});
test('presentKey masks CONFIRM_PROMPT when canDisclose=false', () => {
  const out = presentKey('CONFIRM_PROMPT', { name: 'Ramesh', amount: 50 }, false);
  assert.doesNotMatch(out, /Ramesh|50/);
});
test('presentKey reveals CONFIRM_PROMPT when canDisclose=true', () => {
  const out = presentKey('CONFIRM_PROMPT', { name: 'Ramesh', amount: 50 }, true);
  assert.equal(out, 'Ramesh, 50 rupees udhaar. Say haan to save.');
});

// --- Ledger & Receipt (10 tests) ---
test('addEntry appends non-voided entry immutably', () => {
  const l0 = [];
  const l1 = addEntry(l0, { id: 'e1', name: 'Ramesh', amount: 50, createdAt: NOW });
  assert.equal(l0.length, 0);
  assert.equal(l1.length, 1);
  assert.equal(l1[0].voided, false);
});
test('voidEntry marks matching entry voided', () => {
  const l1 = addEntry([], { id: 'e1', name: 'Ramesh', amount: 50, createdAt: NOW });
  const l2 = voidEntry(l1, 'e1');
  assert.equal(l2[0].voided, true);
  assert.equal(l1[0].voided, false);
});
test('totalFor sums non-voided entries case-insensitively', () => {
  let l = addEntry([], { id: 'e1', name: 'Ramesh', amount: 50, createdAt: NOW });
  l = addEntry(l, { id: 'e2', name: 'ramesh', amount: 100, createdAt: NOW });
  l = addEntry(l, { id: 'e3', name: 'Ramesh', amount: 25, createdAt: NOW });
  l = voidEntry(l, 'e3');
  assert.equal(totalFor(l, 'RAMESH'), 150);
});
test('totalFor returns 0 for unknown customer', () => {
  assert.equal(totalFor([], 'Suresh'), 0);
});
test('buildReceipt includes English and Hindi sections', () => {
  const receipt = buildReceipt({ name: 'Ramesh', amount: 50, total: 150 });
  assert.match(receipt, /KarnaSakshi Udhaar Slip/);
  assert.match(receipt, /Saved on this phone\./);
  assert.match(receipt, /कर्णसाक्षी उधार पर्ची/);
  assert.match(receipt, /इस फ़ोन में सेव हुआ।/);
});
test('buildReceipt contains no banned words', () => {
  const receipt = buildReceipt({ name: 'Ramesh', amount: 50 });
  assert.doesNotMatch(receipt, /\b(verified|verify|confirmed|guaranteed|payment received)\b/i);
});
test('t returns English string by default', () => {
  assert.match(t('SAVED_UNDO'), /wapas/);
});
test('t returns Hindi string when lang=hi', () => {
  assert.match(t('SAVED_UNDO', {}, 'hi'), /वापस/);
});
test('addEntry defaults blank name to Customer', () => {
  const l = addEntry([], { id: 'e1', name: '   ', amount: 50, createdAt: NOW });
  assert.equal(l[0].name, 'Customer');
});
test('totalFor ignores empty name', () => {
  const l = addEntry([], { id: 'e1', name: 'Ramesh', amount: 50, createdAt: NOW });
  assert.equal(totalFor(l, ''), 0);
});

// --- Dialogue State Machine reduce() (19 tests) ---
test('init starts in IDLE phase with sanitized alerts', () => {
  const s = init({ alerts: [...SAMPLE_ALERTS, { app: 'FreeCoins', amount: 5000, ts: NOW }] });
  assert.equal(s.phase, 'IDLE');
  assert.equal(s.alerts.length, 3);
  assert.equal(s.undoEntryId, null);
});
test('reduce CHECK_CLAIM sets claim result and emits SAY_CLAIM', () => {
  const s0 = init({ alerts: [SAMPLE_ALERTS[0]] });
  const { state, effects } = reduce(s0, { type: 'UTTERANCE', text: 'Ramesh ne 250 diya?' }, { now: NOW, canDisclose: true });
  assert.equal(state.lastClaimResult?.status, 'LESS');
  assert.equal(state.lastCustomerName, 'Ramesh');
  assert.deepEqual(effects.map((e) => e.type), ['SET_CLAIM_RESULT', 'SAY_CLAIM']);
});
test('reduce RECORD_UDHAAR refuses when canDisclose=false', () => {
  const s0 = init({ alerts: [SAMPLE_ALERTS[0]] });
  const { state, effects } = reduce(s0, { type: 'UTTERANCE', text: 'Ramesh 50 udhaar' }, { now: NOW, canDisclose: false });
  assert.equal(state.phase, 'IDLE');
  assert.equal(state.pendingEntry, null);
  assert.deepEqual(effects, [{ type: 'SAY', key: 'CANNOT_SAVE_HIDDEN', params: {} }]);
});
test('reduce RECORD_UDHAAR enters AWAIT_CONFIRM and schedules 15s confirm timer when canDisclose=true', () => {
  let s = init({ alerts: [SAMPLE_ALERTS[0]] });
  s = reduce(s, { type: 'UTTERANCE', text: 'Ramesh ne 250 diya?' }, { now: NOW, canDisclose: true }).state;
  const { state, effects } = reduce(s, { type: 'UTTERANCE', text: 'Fifty udhaar' }, { now: NOW + 1000, canDisclose: true });
  assert.equal(state.phase, 'AWAIT_CONFIRM');
  assert.deepEqual(state.pendingEntry, { name: 'Ramesh', amount: 50, createdAt: NOW + 1000 });
  assert.equal(effects[0].type, 'SAY');
  assert.equal(effects[0].key, 'CONFIRM_PROMPT');
  assert.deepEqual(effects[1], { type: 'SCHEDULE', key: 'confirm', delayMs: CONFIRM_TIMEOUT_MS });
});
test('reduce CONFIRM saves entry and schedules 10s undo timer', () => {
  let s = init({ alerts: [SAMPLE_ALERTS[0]] });
  s = reduce(s, { type: 'UTTERANCE', text: 'Ramesh 50 udhaar' }, { now: NOW, canDisclose: true }).state;
  const { state, effects } = reduce(s, { type: 'UTTERANCE', text: 'haan' }, { now: NOW + 2000, canDisclose: true, idFactory: () => 'entry-1' });
  assert.equal(state.phase, 'IDLE');
  assert.equal(state.ledger.length, 1);
  assert.equal(state.undoEntryId, 'entry-1');
  assert.deepEqual(effects.map((e) => e.type), ['CANCEL', 'WRITE_ENTRY', 'SAY', 'SCHEDULE']);
  assert.deepEqual(effects[3], { type: 'SCHEDULE', key: 'undo', delayMs: UNDO_TIMEOUT_MS });
});
test('reduce CONFIRM without AWAIT_CONFIRM does not write', () => {
  const s0 = init();
  const { state, effects } = reduce(s0, { type: 'UTTERANCE', text: 'haan' }, { now: NOW, canDisclose: true });
  assert.equal(state.ledger.length, 0);
  assert.equal(effects[0].key, 'UNKNOWN');
});
test('reduce CANCEL during AWAIT_CONFIRM cancels confirm timer and saves nothing', () => {
  let s = init();
  s = reduce(s, { type: 'UTTERANCE', text: 'Ramesh 50 udhaar' }, { now: NOW, canDisclose: true }).state;
  const { state, effects } = reduce(s, { type: 'UTTERANCE', text: 'nahi' }, { now: NOW + 1000, canDisclose: true });
  assert.equal(state.phase, 'IDLE');
  assert.equal(state.pendingEntry, null);
  assert.equal(state.ledger.length, 0);
  assert.deepEqual(effects, [
    { type: 'CANCEL', key: 'confirm' },
    { type: 'SAY', key: 'CANCELLED', params: {} },
  ]);
});
test('reduce UNDO within undo window voids entry and emits VOID_ENTRY', () => {
  let s = init();
  s = reduce(s, { type: 'UTTERANCE', text: 'Ramesh 50 udhaar' }, { now: NOW, canDisclose: true }).state;
  s = reduce(s, { type: 'UTTERANCE', text: 'haan' }, { now: NOW + 1000, canDisclose: true, idFactory: () => 'u1' }).state;
  const { state, effects } = reduce(s, { type: 'UTTERANCE', text: 'wapas' }, { now: NOW + 3000, canDisclose: true });
  assert.equal(state.undoEntryId, null);
  assert.equal(state.ledger[0].voided, true);
  assert.equal(totalFor(state.ledger, 'Ramesh'), 0);
  assert.deepEqual(effects, [
    { type: 'CANCEL', key: 'undo' },
    { type: 'VOID_ENTRY', entryId: 'u1' },
    { type: 'SAY', key: 'UNDONE', params: {} },
  ]);
});
test('reduce UNDO when no undo window active emits UNKNOWN', () => {
  const s0 = init();
  const { effects } = reduce(s0, { type: 'UTTERANCE', text: 'wapas' }, { now: NOW, canDisclose: true });
  assert.equal(effects[0].key, 'UNKNOWN');
});
test('reduce TIMEOUT confirm clears pending entry', () => {
  let s = init();
  s = reduce(s, { type: 'UTTERANCE', text: 'Ramesh 50 udhaar' }, { now: NOW, canDisclose: true }).state;
  const { state, effects } = reduce(s, { type: 'TIMEOUT', key: 'confirm' }, { now: NOW + CONFIRM_TIMEOUT_MS, canDisclose: true });
  assert.equal(state.phase, 'IDLE');
  assert.equal(state.pendingEntry, null);
  assert.equal(effects[0].key, 'CONFIRM_TIMEOUT');
});
test('reduce TIMEOUT undo emits SHOW_RECEIPT and clears undoEntryId', () => {
  let s = init();
  s = reduce(s, { type: 'UTTERANCE', text: 'Ramesh 50 udhaar' }, { now: NOW, canDisclose: true }).state;
  s = reduce(s, { type: 'UTTERANCE', text: 'haan' }, { now: NOW + 1000, canDisclose: true, idFactory: () => 'u1' }).state;
  const { state, effects } = reduce(s, { type: 'TIMEOUT', key: 'undo' }, { now: NOW + 11000, canDisclose: true });
  assert.equal(state.undoEntryId, null);
  assert.equal(effects[0].type, 'SHOW_RECEIPT');
  assert.match(effects[0].receipt, /Ramesh/);
  assert.equal(effects[1].key, 'RECEIPT_READY');
});
test('reduce CASH reminds without saving', () => {
  let s = init({ alerts: [SAMPLE_ALERTS[0]] });
  s = reduce(s, { type: 'UTTERANCE', text: 'Ramesh ne 250 diya?' }, { now: NOW, canDisclose: true }).state;
  const { state, effects } = reduce(s, { type: 'UTTERANCE', text: 'cash' }, { now: NOW + 1000, canDisclose: true });
  assert.equal(state.ledger.length, 0);
  assert.equal(effects[0].key, 'CASH_REMINDER');
  assert.equal(effects[0].params.amount, 50);
});
test('reduce CASH masks amount when canDisclose=false', () => {
  let s = init({ alerts: [SAMPLE_ALERTS[0]] });
  s = reduce(s, { type: 'UTTERANCE', text: 'Ramesh ne 250 diya?' }, { now: NOW, canDisclose: true }).state;
  const { effects } = reduce(s, { type: 'UTTERANCE', text: 'nakad' }, { now: NOW + 1000, canDisclose: false });
  assert.equal(effects[0].key, 'CASH_REMINDER_PLAIN');
});
test('reduce QUERY_TOTAL reports total when canDisclose=true', () => {
  let s = init();
  s = reduce(s, { type: 'UTTERANCE', text: 'Ramesh 50 udhaar' }, { now: NOW, canDisclose: true }).state;
  s = reduce(s, { type: 'UTTERANCE', text: 'haan' }, { now: NOW + 1000, canDisclose: true }).state;
  const { effects } = reduce(s, { type: 'UTTERANCE', text: 'Ramesh ka udhaar kitna?' }, { now: NOW + 2000, canDisclose: true });
  assert.equal(effects[0].key, 'TOTAL_REPORT');
  assert.equal(effects[0].params.amount, 50);
});
test('reduce QUERY_TOTAL masks total when canDisclose=false', () => {
  let s = init();
  s = reduce(s, { type: 'UTTERANCE', text: 'Ramesh 50 udhaar' }, { now: NOW, canDisclose: true }).state;
  s = reduce(s, { type: 'UTTERANCE', text: 'haan' }, { now: NOW + 1000, canDisclose: true }).state;
  const { effects } = reduce(s, { type: 'UTTERANCE', text: 'Ramesh ka udhaar kitna?' }, { now: NOW + 2000, canDisclose: false });
  assert.equal(effects[0].key, 'FIGURES_HIDDEN');
});
test('reduce invalid amount in RECORD_UDHAAR emits INVALID_AMOUNT', () => {
  const s0 = init();
  const { state, effects } = reduce(s0, { type: 'UTTERANCE', text: 'udhaar likh do' }, { now: NOW, canDisclose: true });
  assert.equal(state.phase, 'IDLE');
  assert.equal(effects[0].key, 'INVALID_AMOUNT');
});
test('reduce ignores unknown event types safely', () => {
  const s0 = init();
  const { state, effects } = reduce(s0, { type: 'NOOP' }, { now: NOW });
  assert.equal(state, s0);
  assert.deepEqual(effects, []);
});
test('reduce full Ramesh 5-second scenario end-to-end', () => {
  let s = init({ alerts: [SAMPLE_ALERTS[0]] });
  const r1 = reduce(s, { type: 'UTTERANCE', text: 'Ramesh ne 250 diya?' }, { now: NOW, canDisclose: true });
  assert.equal(r1.state.lastClaimResult?.diff, 50);
  const r2 = reduce(r1.state, { type: 'UTTERANCE', text: 'Fifty udhaar' }, { now: NOW + 5000, canDisclose: true });
  assert.equal(r2.state.phase, 'AWAIT_CONFIRM');
  const r3 = reduce(r2.state, { type: 'UTTERANCE', text: 'haan' }, { now: NOW + 8000, canDisclose: true, idFactory: () => 'r1' });
  assert.equal(r3.state.ledger.length, 1);
  const r4 = reduce(r3.state, { type: 'TIMEOUT', key: 'undo' }, { now: NOW + 18000, canDisclose: true });
  assert.match(r4.effects[0].receipt, /Rs 50/);
});
test('reduce Devanagari end-to-end scenario', () => {
  let s = init({ alerts: [SAMPLE_ALERTS[0]] });
  s = reduce(s, { type: 'UTTERANCE', text: 'रमेश ने ढाई सौ दिया?' }, { now: NOW, canDisclose: true }).state;
  assert.equal(s.lastClaimResult?.status, 'LESS');
  s = reduce(s, { type: 'UTTERANCE', text: 'पचास रुपये उधार' }, { now: NOW + 2000, canDisclose: true }).state;
  assert.equal(s.phase, 'AWAIT_CONFIRM');
  s = reduce(s, { type: 'UTTERANCE', text: 'हाँ' }, { now: NOW + 4000, canDisclose: true, idFactory: () => 'd1' }).state;
  assert.equal(totalFor(s.ledger, 'Ramesh'), 50);
  s = reduce(s, { type: 'UTTERANCE', text: 'वापस' }, { now: NOW + 6000, canDisclose: true }).state;
  assert.equal(totalFor(s.ledger, 'Ramesh'), 0);
});
