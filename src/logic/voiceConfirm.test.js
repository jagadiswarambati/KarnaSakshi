import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildVoiceConfirmPrompts,
  isMeaningfulSpeech,
  parseVoiceReply,
  shouldBypassVoiceConfirm,
} from './voiceConfirm.js';

test('isMeaningfulSpeech accepts words/digits and rejects silence or symbols', () => {
  assert.equal(isMeaningfulSpeech('Ramesh ne 250 diya'), true);
  assert.equal(isMeaningfulSpeech('५० उधार'), true);
  assert.equal(isMeaningfulSpeech(''), false);
  assert.equal(isMeaningfulSpeech('   ... ???   '), false);
});

test('parseVoiceReply handles English, Hinglish, Hindi accept/reject, and unclear', () => {
  assert.equal(parseVoiceReply('Yes'), 'accept');
  assert.equal(parseVoiceReply('Haan ji!'), 'accept');
  assert.equal(parseVoiceReply('सही है'), 'accept');
  assert.equal(parseVoiceReply('No'), 'reject');
  assert.equal(parseVoiceReply('Nahi galat'), 'reject');
  assert.equal(parseVoiceReply('नहीं'), 'reject');
  assert.equal(parseVoiceReply('maybe tomorrow'), 'unclear');
});

test('shouldBypassVoiceConfirm prevents double confirmation inside SaveSheet or active Undo', () => {
  assert.equal(shouldBypassVoiceConfirm('haan', { phase: 'AWAIT_CONFIRM', undoEntryId: null }), true);
  assert.equal(shouldBypassVoiceConfirm('nahi', { phase: 'AWAIT_CONFIRM', undoEntryId: null }), true);
  assert.equal(shouldBypassVoiceConfirm('50 udhaar', { phase: 'AWAIT_CONFIRM', undoEntryId: null }), false);
  assert.equal(shouldBypassVoiceConfirm('wapas', { phase: 'IDLE', undoEntryId: 'e-1' }), true);
  assert.equal(shouldBypassVoiceConfirm('Ramesh 250', { phase: 'IDLE', undoEntryId: null }), false);
});

test('buildVoiceConfirmPrompts hides amounts and names from speech when privateMode is false', () => {
  const secret = buildVoiceConfirmPrompts('Ramesh ne 250 diya', {
    privateMode: false,
    showFigures: false,
    parsedName: 'Ramesh',
    lang: 'en',
  });
  assert.doesNotMatch(secret.speechPrompt, /Ramesh|250/);
  assert.doesNotMatch(secret.displayTranscript, /Ramesh|250/);
  assert.match(secret.speechPrompt, /Is this correct\? Say Yes or No\./);

  const earbud = buildVoiceConfirmPrompts('Ramesh ne 250 diya', {
    privateMode: true,
    showFigures: false,
    parsedName: 'Ramesh',
    lang: 'en',
  });
  assert.match(earbud.speechPrompt, /Ramesh ne 250 diya/);
  assert.doesNotMatch(earbud.displayTranscript, /Ramesh|250/);
});
