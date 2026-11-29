import test from 'node:test';
import assert from 'node:assert/strict';
import { maskForAnnouncement } from './announce.js';

test('maskForAnnouncement returns text unchanged when canDisclose is true', () => {
  const line = 'One alert seen. PhonePe, 200 rupees from Ramesh K, 40 seconds ago.';
  assert.equal(maskForAnnouncement(line, true, 'Ramesh K'), line);
});

test('maskForAnnouncement leaves zero digits and replaces once per sentence when canDisclose is false', () => {
  const line = 'One alert seen. PhonePe, 200 rupees from Ramesh K, 40 seconds ago.';
  const masked = maskForAnnouncement(line, false, 'Ramesh K');
  assert.doesNotMatch(masked, /[\d०-९]/);
  assert.doesNotMatch(masked, /Ramesh K/i);
  const count = masked.match(/figures hidden/g)?.length ?? 0;
  assert.equal(count, 1);
});

test('maskForAnnouncement handles multi-sentence announcements with one replacement per sentence', () => {
  const line = 'You said: Ramesh ne 250 diya. Saved 50 rupees.';
  const masked = maskForAnnouncement(line, false, 'Ramesh');
  assert.doesNotMatch(masked, /[\d०-९]/);
  assert.equal(masked.match(/figures hidden/g)?.length, 2);
});

test('maskForAnnouncement masks Devanagari digits when canDisclose is false', () => {
  const line = 'रमेश ने २५० रुपये दिए।';
  const masked = maskForAnnouncement(line, false);
  assert.doesNotMatch(masked, /[\d०-९]/);
  assert.match(masked, /figures hidden/);
});
