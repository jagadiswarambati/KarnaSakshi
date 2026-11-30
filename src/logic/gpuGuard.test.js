import test from 'node:test';
import assert from 'node:assert/strict';
import { createFrameWatch, shouldEnableWebGL } from './gpuGuard.js';

test('shouldEnableWebGL requires WebGL2 and capable non-reduced settings', () => {
  assert.equal(
    shouldEnableWebGL({
      hasWebGL2: true,
      hardwareConcurrency: 8,
      deviceMemory: 8,
      calm: false,
      reducedMotion: false,
      highContrast: false,
      lowPower: false,
    }),
    true
  );
  assert.equal(shouldEnableWebGL({ hasWebGL2: false, hardwareConcurrency: 8 }), false);
  assert.equal(shouldEnableWebGL({ hasWebGL2: true, hardwareConcurrency: 4 }), false);
  assert.equal(shouldEnableWebGL({ hasWebGL2: true, deviceMemory: 4 }), false);
  assert.equal(shouldEnableWebGL({ hasWebGL2: true, calm: true }), false);
  assert.equal(shouldEnableWebGL({ hasWebGL2: true, reducedMotion: true }), false);
  assert.equal(shouldEnableWebGL({ hasWebGL2: true, highContrast: true }), false);
  assert.equal(shouldEnableWebGL({ hasWebGL2: true, lowPower: true }), false);
});

test('createFrameWatch trips after 2 seconds averaging above 20 ms', () => {
  const watch = createFrameWatch({ windowMs: 2000, maxAvgMs: 20 });
  for (let i = 0; i < 60; i += 1) {
    const tripped = watch.pushFrame(33); // ~30 fps
    if (i < 59) {
      // Trips only once elapsed >= 2000 ms (61 * 33 = 2013 ms)
      assert.equal(tripped, false);
    }
  }
  assert.equal(watch.pushFrame(33), true);
  assert.equal(watch.isTripped(), true);
});

test('createFrameWatch stays green at 60 fps (~16.6 ms)', () => {
  const watch = createFrameWatch({ windowMs: 2000, maxAvgMs: 20 });
  for (let i = 0; i < 150; i += 1) {
    assert.equal(watch.pushFrame(16.6), false);
  }
  assert.equal(watch.isTripped(), false);
});
