import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addEntry,
  init,
  presentClaim,
  presentKey,
  reduce,
  totalFor,
  voidEntry,
} from '../engine/core.js';
import { interpretEffects } from './interpret.js';
import { canDisclose } from './privacy.js';

const NOW = 1_700_000_000_000;
const ALERT_RAMESH = {
  id: 'a1',
  app: 'PhonePe',
  kind: 'received',
  amount: 200,
  payerName: 'Ramesh K',
  ts: NOW - 40_000,
};

function runSession(utterances, { privateMode, showFigures, triggerUndoTimeout = true }) {
  let state = init({ alerts: [ALERT_RAMESH] });
  let ledger = [];
  const timers = new Map();
  const allSpeech = [];
  const allTranscript = [];
  const allWrites = [];
  const allReceiptIds = [];
  let seq = 0;

  const disclose = canDisclose({ privateMode, showFigures });

  const applyResult = (effects, tNow) => {
    const out = interpretEffects(effects, {
      privateMode,
      showFigures,
      presentClaim,
      presentKey,
      now: tNow,
      lang: 'en',
    });
    if (out.speech) allSpeech.push(out.speech);
    allTranscript.push(...out.transcript);
    for (const c of out.cancel) timers.delete(c);
    for (const s of out.schedule) timers.set(s.which, s.ms);
    for (const entry of out.writes) {
      ledger = addEntry(ledger, entry);
      allWrites.push(entry);
    }
    for (const id of out.voids) {
      ledger = voidEntry(ledger, id);
    }
    allReceiptIds.push(...out.receiptIds);
  };

  utterances.forEach((text, idx) => {
    const tNow = NOW + idx * 1000;
    const res = reduce(
      state,
      { type: 'UTTERANCE', text },
      { now: tNow, canDisclose: disclose, idFactory: () => `e-${++seq}` }
    );
    state = res.state;
    applyResult(res.effects, tNow);
  });

  if (triggerUndoTimeout && timers.has('undo')) {
    timers.delete('undo');
    const tTimeout = NOW + 20_000;
    const res = reduce(
      state,
      { type: 'TIMEOUT', key: 'undo' },
      { now: tTimeout, canDisclose: disclose }
    );
    state = res.state;
    applyResult(res.effects, tTimeout);
  }

  return { state, ledger, timers, allSpeech, allTranscript, allWrites, allReceiptIds };
}

test('interpretEffects deduplicates identical consecutive spoken lines', () => {
  const res = interpretEffects(
    [
      { type: 'SAY', key: 'RECEIPT_READY', params: {} },
      { type: 'SAY', key: 'RECEIPT_READY', params: {} },
      { type: 'SAY', key: 'UNDONE', params: {} },
    ],
    { privateMode: true, showFigures: true, presentClaim, presentKey }
  );
  assert.equal(res.speech, 'Receipt ready. Removed. Nothing is saved.');
  assert.equal(res.transcript.length, 3);
});

test('demo path end-to-end saves entry and emits receipt after undo timeout', () => {
  const sim = runSession(['Ramesh ne 250 diya?', 'fifty udhaar', 'haan'], {
    privateMode: true,
    showFigures: true,
    triggerUndoTimeout: true,
  });
  assert.equal(totalFor(sim.ledger, 'Ramesh'), 50);
  assert.deepEqual(sim.allReceiptIds, ['e-1']);
  assert.equal(sim.timers.has('undo'), false);
  for (const line of sim.allSpeech) {
    assert.doesNotMatch(line, /verified/i);
  }
});

test('demo path with wapas undo leaves ledger empty', () => {
  const sim = runSession(['Ramesh ne 250 diya?', 'fifty udhaar', 'haan', 'wapas'], {
    privateMode: true,
    showFigures: false,
    triggerUndoTimeout: true,
  });
  assert.equal(totalFor(sim.ledger, 'Ramesh'), 0);
  assert.deepEqual(sim.allReceiptIds, []);
});

test('privacy: privateMode false and showFigures false hides digits, Ramesh, PhonePe, and never writes', () => {
  const sim = runSession(['Ramesh ne 250 diya?', 'fifty udhaar', 'haan'], {
    privateMode: false,
    showFigures: false,
    triggerUndoTimeout: true,
  });
  assert.equal(sim.allWrites.length, 0);
  assert.equal(totalFor(sim.ledger, 'Ramesh'), 0);
  for (const line of sim.allSpeech) {
    assert.doesNotMatch(line, /\d|Ramesh|PhonePe/i);
    assert.doesNotMatch(line, /verified/i);
  }
});

test('privacy: showFigures true and privateMode false allows workflow while keeping speech free of digits', () => {
  const sim = runSession(['Ramesh ne 250 diya?', 'fifty udhaar', 'haan'], {
    privateMode: false,
    showFigures: true,
    triggerUndoTimeout: true,
  });
  assert.equal(totalFor(sim.ledger, 'Ramesh'), 50);
  for (const line of sim.allSpeech) {
    assert.doesNotMatch(line, /\d/);
    assert.doesNotMatch(line, /verified/i);
  }
  assert.match(sim.allTranscript[0].shown, /200/);
});

test('random safety: 30 seeded sessions of 40 utterances with canDisclose false never emit WRITE_ENTRY', () => {
  const pool = [
    'Ramesh ne 250 diya?',
    'fifty udhaar',
    'haan',
    'udhaar likh do',
    'Suresh',
    'ok',
    'cash',
    'wapas',
  ];

  for (let seed = 1; seed <= 30; seed += 1) {
    let a = seed;
    const nextInt = (max) => {
      a = (a * 1664525 + 1013904223) >>> 0;
      return a % max;
    };
    let state = init({ alerts: [ALERT_RAMESH] });
    for (let step = 0; step < 40; step += 1) {
      const text = pool[nextInt(pool.length)];
      const res = reduce(
        state,
        { type: 'UTTERANCE', text },
        { now: NOW + step * 500, canDisclose: false }
      );
      state = res.state;
      const out = interpretEffects(res.effects, {
        privateMode: false,
        showFigures: false,
        presentClaim,
        presentKey,
        now: NOW + step * 500,
      });
      assert.equal(out.writes.length, 0);
      assert.doesNotMatch(out.speech, /verified/i);
    }
  }
});
