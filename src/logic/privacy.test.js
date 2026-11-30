import test from 'node:test';
import assert from 'node:assert/strict';
import { init, reduce } from '../engine/core.js';
import { canDisclose, disclosureFlipUtterance } from './privacy.js';

const NOW = 1_700_000_000_000;
const ALERT = {
  id: 'a1',
  app: 'PhonePe',
  kind: 'received',
  amount: 200,
  payerName: 'Ramesh K',
  ts: NOW - 40_000,
};

test('canDisclose returns privateMode || showFigures', () => {
  assert.equal(canDisclose({ privateMode: false, showFigures: false }), false);
  assert.equal(canDisclose({ privateMode: true, showFigures: false }), true);
  assert.equal(canDisclose({ privateMode: false, showFigures: true }), true);
  assert.equal(canDisclose({ privateMode: true, showFigures: true }), true);
});

test('disclosureFlipUtterance returns "nahi" only on true->false flip in AWAIT_CONFIRM', () => {
  assert.equal(disclosureFlipUtterance(true, false, 'AWAIT_CONFIRM'), 'nahi');
  assert.equal(disclosureFlipUtterance(true, false, 'IDLE'), null);
  assert.equal(disclosureFlipUtterance(false, false, 'AWAIT_CONFIRM'), null);
  assert.equal(disclosureFlipUtterance(true, true, 'AWAIT_CONFIRM'), null);
});

test('privacy flip guard closes the engine AWAIT_CONFIRM gap without editing core.js', () => {
  let state = init({ alerts: [ALERT] });
  state = reduce(
    state,
    { type: 'UTTERANCE', text: 'Ramesh ne 250 diya?' },
    { now: NOW, canDisclose: true }
  ).state;
  state = reduce(
    state,
    { type: 'UTTERANCE', text: 'fifty udhaar' },
    { now: NOW + 1000, canDisclose: true }
  ).state;
  assert.equal(state.phase, 'AWAIT_CONFIRM');

  // (a) Documented engine gap: core.js only checks canDisclose when entering AWAIT_CONFIRM,
  // so feeding "haan" directly when canDisclose has become false still emits WRITE_ENTRY.
  const unguarded = reduce(
    state,
    { type: 'UTTERANCE', text: 'haan' },
    { now: NOW + 2000, canDisclose: false, idFactory: () => 'gap-entry' }
  );
  assert.equal(
    unguarded.effects.some((e) => e.type === 'WRITE_ENTRY'),
    true
  );

  // (b) With the privacy flip guard: emit "nahi" on true->false flip, returning to IDLE
  // so a subsequent "haan" emits NO WRITE_ENTRY.
  const guardUtterance = disclosureFlipUtterance(true, false, state.phase);
  assert.equal(guardUtterance, 'nahi');

  const cancelled = reduce(
    state,
    { type: 'UTTERANCE', text: guardUtterance },
    { now: NOW + 2000, canDisclose: false }
  );
  assert.equal(cancelled.state.phase, 'IDLE');

  const laterHaan = reduce(
    cancelled.state,
    { type: 'UTTERANCE', text: 'haan' },
    { now: NOW + 3000, canDisclose: false }
  );
  assert.equal(
    laterHaan.effects.some((e) => e.type === 'WRITE_ENTRY'),
    false
  );
});
