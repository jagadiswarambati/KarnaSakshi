import test from 'node:test';
import assert from 'node:assert/strict';
import { createVad } from './vad.js';

/**
 * Deterministic PRNG (Mulberry32) for repeatable synthetic noise frames.
 * @param {number} seed
 */
function makeRng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

test('VAD detects two utterances with frozen noise floor, 4 transitions, and bounded lags', () => {
  const vad = createVad({
    enterDb: 9,
    leaveDb: 5,
    enterMs: 120,
    leaveMs: 300,
    windowMs: 3000,
    percentile: 0.2,
    defaultFloorDb: -60,
    warmupMs: 500,
  });

  const rng = makeRng(42);
  let prevState = 'silence';
  const transitions = [];
  let maxFloorDb = -Infinity;

  for (let tMs = 0; tMs <= 9800; tMs += 16) {
    const inSpeechA = tMs >= 1000 && tMs <= 7000;
    const inSpeechB = tMs >= 7400 && tMs <= 9000;
    const levelDb =
      inSpeechA || inSpeechB
        ? -35 + (rng() * 10 - 5)
        : -60 + (rng() * 4 - 2);

    const reading = vad.push(levelDb, tMs);
    if (reading.floorDb > maxFloorDb) {
      maxFloorDb = reading.floorDb;
    }
    if (reading.state !== prevState) {
      transitions.push({ from: prevState, to: reading.state, tMs });
      prevState = reading.state;
    }
  }

  assert.equal(transitions.length, 4);
  assert.equal(transitions[0].to, 'speaking');
  assert.equal(transitions[1].to, 'silence');
  assert.equal(transitions[2].to, 'speaking');
  assert.equal(transitions[3].to, 'silence');

  const startLagA = transitions[0].tMs - 1000;
  const endLagA = transitions[1].tMs - 7000;
  const startLagB = transitions[2].tMs - 7400;
  const endLagB = transitions[3].tMs - 9000;

  assert.ok(startLagA >= 120 && startLagA <= 200, `startLagA=${startLagA}`);
  assert.ok(startLagB >= 120 && startLagB <= 200, `startLagB=${startLagB}`);
  assert.ok(endLagA >= 300 && endLagA <= 450, `endLagA=${endLagA}`);
  assert.ok(endLagB >= 300 && endLagB <= 450, `endLagB=${endLagB}`);
  assert.ok(maxFloorDb <= -55, `maxFloorDb=${maxFloorDb}`);
});

test('VAD keeps noise floor at defaultFloorDb until 500 ms of history exists', () => {
  const vad = createVad({ defaultFloorDb: -60, warmupMs: 500 });
  const r0 = vad.push(-50, 0);
  const r1 = vad.push(-50, 480);
  assert.equal(r0.floorDb, -60);
  assert.equal(r1.floorDb, -60);
});
