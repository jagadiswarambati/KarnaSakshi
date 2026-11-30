import test from 'node:test';
import assert from 'node:assert/strict';
import { matchMeta } from './metaCommands.js';

const EXPECTED_MATCHES = [
  ['private mode on', 'private:on'],
  ['Private Mode Chalu!', 'private:on'],
  ['private mode चालू.', 'private:on'],
  ['प्राइवेट मोड on', 'private:on'],
  ['प्राइवेट मोड चालू', 'private:on'],
  ['private mode off', 'private:off'],
  ['private mode band?', 'private:off'],
  ['private mode बंद', 'private:off'],
  ['प्राइवेट मोड बंद', 'private:off'],
  ['figures dikhao', 'figures:on'],
  ['figures दिखाओ', 'figures:on'],
  ['figures chhupao', 'figures:off'],
  ['figures chupao', 'figures:off'],
  ['figures छुपाओ', 'figures:off'],
  ['mute', 'mute'],
  ['म्यूट', 'mute'],
  ['unmute', 'unmute'],
  ['अनम्यूट', 'unmute'],
  ['ledger kholo', 'ledger'],
  ['ledger kholiye!', 'ledger'],
  ['लेजर खोलो', 'ledger'],
  ['dobara bolo', 'replay'],
  ['dobara boliye?', 'replay'],
  ['दोबारा बोलो', 'replay'],
];

const ENGINE_UTTERANCES = [
  'Ramesh ne 250 diya?',
  'Ramesh bhaiya ne do sau pachas bhej diya',
  'Did Ramesh pay 250?',
  'fifty udhaar',
  '50 udhaar',
  'udhaar likh do',
  'cash',
  'haan',
  'nahi',
  'wapas',
  'Ramesh ka udhaar kitna?',
  '100 aur 200',
  'Suresh',
  'blah blah',
  'theek hai',
  'रमेश ने ढाई सौ दिया?',
  'उधार लिख दो',
  'ok',
  'no',
  'undo',
  'cancel',
  'nakad',
  'ji',
  'mat',
  'ruko',
];

test('matchMeta matches all supported meta-command phrases', () => {
  for (const [phrase, expected] of EXPECTED_MATCHES) {
    assert.equal(matchMeta(phrase), expected, `Expected "${phrase}" -> ${expected}`);
  }
});

test('matchMeta never matches partial phrases or swallows any engine utterance', () => {
  assert.equal(matchMeta('please unmute now'), null);
  for (const utterance of ENGINE_UTTERANCES) {
    assert.equal(matchMeta(utterance), null, `Swallowed engine utterance: "${utterance}"`);
  }
});
