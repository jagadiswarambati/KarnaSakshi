import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const BANNED_PHRASES = [
  'verified',
  'verify',
  'verification',
  'confirmed',
  'guaranteed',
  'secure payment',
  'safe payment',
  'payment successful',
  'successfully received',
  'payment received',
  '100% accurate',
  'bank-grade',
];

/**
 * Recursively collect string entries outside the `never.*` group.
 * @param {unknown} node
 * @param {string} prefix
 * @returns {Array<{ keyPath: string, text: string }>}
 */
function collectVisibleStrings(node, prefix = '') {
  if (prefix === 'never' || prefix.startsWith('never.')) {
    return [];
  }
  if (typeof node === 'string') {
    return [{ keyPath: prefix, text: node }];
  }
  if (Array.isArray(node)) {
    return node.flatMap((item, idx) => collectVisibleStrings(item, `${prefix}[${idx}]`));
  }
  if (node && typeof node === 'object') {
    return Object.entries(node).flatMap(([k, v]) =>
      collectVisibleStrings(v, prefix ? `${prefix}.${k}` : k)
    );
  }
  return [];
}

/**
 * Scan an i18n JSON catalogue for banned honesty words outside `never.*`.
 * @param {unknown} catalogue
 * @returns {Array<{ keyPath: string, phrase: string, text: string }>}
 */
export function findBannedCopy(catalogue) {
  const entries = collectVisibleStrings(catalogue);
  const violations = [];
  for (const { keyPath, text } of entries) {
    const lower = text.toLowerCase();
    for (const phrase of BANNED_PHRASES) {
      if (lower.includes(phrase)) {
        violations.push({ keyPath, phrase, text });
      }
    }
  }
  return violations;
}

const i18nDir = path.resolve(process.cwd(), 'src/i18n');

for (const file of ['en.json', 'hi.json']) {
  test(`i18n/${file} contains no banned honesty words outside never.*`, () => {
    const raw = fs.readFileSync(path.join(i18nDir, file), 'utf8');
    const data = JSON.parse(raw);
    const violations = findBannedCopy(data);
    assert.deepEqual(violations, []);
  });
}

test('copy scanner catches synthetic banned words outside never.*', () => {
  const syntheticBad = {
    app: { title: 'KarnaSakshi' },
    demo: { banner: 'Payment received and 100% accurate' },
    never: { struck: ['verified'] },
  };
  const violations = findBannedCopy(syntheticBad);
  assert.equal(violations.length, 2);
  assert.deepEqual(
    violations.map((v) => v.phrase).sort(),
    ['100% accurate', 'payment received']
  );
});

function collectKeys(obj, prefix = '') {
  if (typeof obj !== 'object' || obj === null || Array.isArray(obj)) {
    return [prefix];
  }
  return Object.entries(obj).flatMap(([k, v]) =>
    collectKeys(v, prefix ? `${prefix}.${k}` : k)
  );
}

test('en.json and hi.json have identical key structures', () => {
  const en = JSON.parse(fs.readFileSync(path.join(i18nDir, 'en.json'), 'utf8'));
  const hi = JSON.parse(fs.readFileSync(path.join(i18nDir, 'hi.json'), 'utf8'));
  assert.deepEqual(collectKeys(en).sort(), collectKeys(hi).sort());
});

test('UI components contain no hardcoded ON/OFF labels, English aria-labels, or raw timer literals', () => {
  const uiFiles = [
    'src/components/TopBar.tsx',
    'src/demo/DemoPage.tsx',
    'src/demo/Hud.tsx',
    'src/demo/AnswerCard.tsx',
    'src/demo/SaveSheet.tsx',
    'src/demo/UndoRing.tsx',
  ];
  for (const rel of uiFiles) {
    const src = fs.readFileSync(path.resolve(process.cwd(), rel), 'utf8');
    assert.doesNotMatch(src, /['"]ON['"]\s*:\s*['"]OFF['"]/, `Hardcoded ON/OFF in ${rel}`);
    assert.doesNotMatch(src, /['"]OFF['"]\s*:\s*['"]ON['"]/, `Hardcoded OFF/ON in ${rel}`);
    assert.doesNotMatch(src, /aria-label="(Primary|Demo panels)"/, `Hardcoded aria-label in ${rel}`);
    assert.doesNotMatch(src, /\b(10_000|15_000|10000|15000)\b/, `Hardcoded engine timer literal in ${rel}`);
  }
});
