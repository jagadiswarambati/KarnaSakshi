import test from 'node:test';
import assert from 'node:assert/strict';
import { mapSttError, mapSttSupport } from './sttErrors.js';

test('mapSttError maps the full error table to i18n keys with fallback "typed"', () => {
  const cases = [
    ['not-allowed', { key: 'mic_blocked', fallback: 'typed' }],
    ['service-not-allowed', { key: 'mic_blocked', fallback: 'typed' }],
    ['audio-capture', { key: 'no_mic', fallback: 'typed' }],
    ['no-speech', { key: 'no_speech', fallback: 'typed' }],
    ['network', { key: 'network', fallback: 'typed' }],
    ['language-not-supported', { key: 'language_unsupported', fallback: 'typed' }],
    ['aborted', null],
    ['unexpected-vendor-code', { key: 'failed', fallback: 'typed' }],
    ['', { key: 'failed', fallback: 'typed' }],
  ];
  for (const [code, expected] of cases) {
    assert.deepEqual(mapSttError(code), expected, `Failed for code="${code}"`);
  }
});

test('mapSttSupport maps insecure and unsupported contexts cleanly', () => {
  assert.deepEqual(mapSttSupport({ isSecureContext: false, hasApi: true }), {
    key: 'insecure',
    fallback: 'typed',
  });
  assert.deepEqual(mapSttSupport({ isSecureContext: false, hasApi: false }), {
    key: 'insecure',
    fallback: 'typed',
  });
  assert.deepEqual(mapSttSupport({ isSecureContext: true, hasApi: false }), {
    key: 'unsupported',
    fallback: 'typed',
  });
  assert.equal(mapSttSupport({ isSecureContext: true, hasApi: true }), null);
});
