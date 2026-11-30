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
} from '../src/engine/core.js';
import { interpretEffects } from '../src/logic/interpret.js';
import { canDisclose, disclosureFlipUtterance } from '../src/logic/privacy.js';
import { loadLedger, safeSet } from '../src/logic/storage.js';

function createFakeRunner({ privateMode = true, showFigures = true } = {}) {
  let now = 1_700_000_000_000;
  const fakeStorageMap = new Map();
  const fakeStorage = {
    getItem: (k) => (fakeStorageMap.has(k) ? fakeStorageMap.get(k) : null),
    setItem: (k, v) => {
      fakeStorageMap.set(k, String(v));
    },
  };
  const spokenLog = [];
  const fakeTts = {
    speak: (text) => {
      spokenLog.push(text);
    },
  };
  const timers = new Map();

  let flags = { privateMode, showFigures };
  let prevCan = canDisclose(flags);
  let state = init({
    alerts: [
      {
        id: 'a1',
        app: 'PhonePe',
        kind: 'received',
        amount: 200,
        payerName: 'Ramesh K',
        ts: now - 40_000,
      },
    ],
  });
  let ledger = [];
  let seq = 0;

  const applyEvent = (event) => {
    const res = reduce(state, event, {
      now,
      canDisclose: canDisclose(flags),
      idFactory: () => `e-${++seq}`,
    });
    state = res.state;
    const out = interpretEffects(res.effects, {
      privateMode: flags.privateMode,
      showFigures: flags.showFigures,
      presentClaim,
      presentKey,
      now,
    });
    for (const which of out.cancel) timers.delete(which);
    for (const s of out.schedule) timers.set(s.which, s.ms);
    for (const entry of out.writes) {
      ledger = addEntry(ledger, entry);
      safeSet(
        'ks:ledger',
        ledger.map((e) => ({
          id: e.id,
          customer: e.name,
          amount: e.amount,
          createdAt: e.createdAt,
          ...(e.voided ? { voidedAt: now } : {}),
        })),
        fakeStorage
      );
    }
    for (const id of out.voids) {
      ledger = voidEntry(ledger, id);
      safeSet(
        'ks:ledger',
        ledger.map((e) => ({
          id: e.id,
          customer: e.name,
          amount: e.amount,
          createdAt: e.createdAt,
          ...(e.voided ? { voidedAt: now } : {}),
        })),
        fakeStorage
      );
    }
    if (out.speech) fakeTts.speak(out.speech);
    return out;
  };

  return {
    say: (text) => {
      now += 1000;
      return applyEvent({ type: 'UTTERANCE', text });
    },
    fireTimer: (which) => {
      const ms = timers.get(which);
      assert.ok(ms !== undefined, `Timer "${which}" not scheduled`);
      now += ms;
      timers.delete(which);
      return applyEvent({ type: 'TIMEOUT', key: which });
    },
    setPrivacy: (nextFlags) => {
      const nextCan = canDisclose(nextFlags);
      const flip = disclosureFlipUtterance(prevCan, nextCan, state.phase);
      flags = { ...nextFlags };
      prevCan = nextCan;
      if (flip) applyEvent({ type: 'UTTERANCE', text: flip });
    },
    getState: () => state,
    getLedger: () => ledger,
    getStoredEntries: () => loadLedger(fakeStorage.getItem('ks:ledger')).entries,
    getSpoken: () => spokenLog,
    hasTimer: (which) => timers.has(which),
  };
}

test('wiring: demo path saves 1 entry after "haan", voids to 0 after "wapas", and keeps + builds receipt on undo timeout', () => {
  // Path A: undo with "wapas"
  const runnerA = createFakeRunner({ privateMode: true, showFigures: false });
  runnerA.say('Ramesh ne 250 diya?');
  runnerA.say('fifty udhaar');
  assert.equal(runnerA.getState().phase, 'AWAIT_CONFIRM');
  runnerA.say('haan');
  assert.equal(runnerA.getLedger().filter((e) => !e.voided).length, 1);
  assert.equal(runnerA.hasTimer('undo'), true);
  runnerA.say('wapas');
  assert.equal(runnerA.getLedger().filter((e) => !e.voided).length, 0);
  assert.equal(totalFor(runnerA.getLedger(), 'Ramesh'), 0);

  // Path B: repeat and let undo timer fire without "wapas"
  const runnerB = createFakeRunner({ privateMode: true, showFigures: false });
  runnerB.say('Ramesh ne 250 diya?');
  runnerB.say('fifty udhaar');
  runnerB.say('haan');
  const timeoutOut = runnerB.fireTimer('undo');
  assert.equal(runnerB.getLedger().filter((e) => !e.voided).length, 1);
  assert.equal(runnerB.getStoredEntries().length, 1);
  assert.equal(timeoutOut.receiptIds.length, 1);
  assert.match(runnerB.getState().lastReceipt ?? '', /Ramesh/);
});

test('wiring: privateMode false and showFigures false never writes ledger and speaks no digit', () => {
  const runner = createFakeRunner({ privateMode: false, showFigures: false });
  runner.say('Ramesh ne 250 diya?');
  runner.say('fifty udhaar');
  runner.say('haan');
  assert.equal(runner.getLedger().length, 0);
  for (const line of runner.getSpoken()) {
    assert.doesNotMatch(line, /\d/);
  }
});

test('wiring: flipping privacy off during AWAIT_CONFIRM cancels so later "haan" writes nothing', () => {
  const runner = createFakeRunner({ privateMode: true, showFigures: false });
  runner.say('Ramesh ne 250 diya?');
  runner.say('fifty udhaar');
  assert.equal(runner.getState().phase, 'AWAIT_CONFIRM');

  runner.setPrivacy({ privateMode: false, showFigures: false });
  assert.equal(runner.getState().phase, 'IDLE');

  runner.say('haan');
  assert.equal(runner.getLedger().length, 0);
});
