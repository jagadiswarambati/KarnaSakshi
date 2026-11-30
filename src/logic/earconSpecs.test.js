import test from 'node:test';
import assert from 'node:assert/strict';
import { EARCONS, INTRO_BREATH, MASTER_GAIN_MAX, UI_EARCON_MAX_MS } from './earconSpecs.js';

test('every UI earcon has total duration <= 300 ms and gain <= MASTER_GAIN_MAX', () => {
  const entries = Object.entries(EARCONS);
  assert.equal(entries.length, 6);
  for (const [name, spec] of entries) {
    assert.ok(spec.durationMs <= UI_EARCON_MAX_MS, `${name} duration ${spec.durationMs} > 300`);
    assert.ok(spec.gain <= MASTER_GAIN_MAX, `${name} gain ${spec.gain} > ${MASTER_GAIN_MAX}`);
    const maxStepEnd = Math.max(...spec.steps.map((s) => s.offsetMs + s.durationMs));
    assert.ok(maxStepEnd <= UI_EARCON_MAX_MS, `${name} step end ${maxStepEnd} > 300`);
  }
});

test('INTRO_BREATH is separate from EARCONS and respects MASTER_GAIN_MAX', () => {
  assert.equal('introBreath' in EARCONS, false);
  assert.equal('INTRO_BREATH' in EARCONS, false);
  assert.equal(Object.values(EARCONS).includes(INTRO_BREATH), false);
  assert.equal(INTRO_BREATH.durationMs, 700);
  assert.ok(INTRO_BREATH.gain <= MASTER_GAIN_MAX);
});
