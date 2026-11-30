import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Parse a 6-digit hex color string into relative WCAG luminance.
 * @param {string} hex
 * @returns {number}
 */
function relativeLuminance(hex) {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const linearize = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
}

/**
 * Compute WCAG 2.x contrast ratio between two hex colors.
 * @param {string} fg
 * @param {string} bg
 * @returns {number}
 */
function contrastRatio(fg, bg) {
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Extract `--token: #HEX;` values from a CSS block.
 * @param {string} cssBlock
 * @returns {Record<string, string>}
 */
function extractVars(cssBlock) {
  const vars = {};
  for (const match of cssBlock.matchAll(/--([a-zA-Z0-9-]+)\s*:\s*(#[0-9A-Fa-f]{6})\s*;/g)) {
    vars[match[1]] = match[2].toUpperCase();
  }
  return vars;
}

const css = fs.readFileSync(path.resolve(process.cwd(), 'src/styles/tokens.css'), 'utf8');
const rootMatch = css.match(/:root\s*\{([\s\S]*?)\n\}/);
const hcMatch = css.match(/:root\[data-contrast="high"\]\s*\{([\s\S]*?)\n\}/);

test('tokens.css defines pure-white base and high-contrast theme blocks', () => {
  assert.ok(rootMatch, 'Expected :root token block');
  assert.ok(hcMatch, 'Expected :root[data-contrast="high"] token block');
});

test('pure-white Google-inspired tokens meet WCAG 2.2 AA/AAA contrast minimums', () => {
  const v = extractVars(rootMatch[1]);
  assert.equal(v.bg, '#FFFFFF');
  assert.ok(contrastRatio(v.text, v.bg) >= 15, 'text/bg >= 15');
  assert.ok(contrastRatio(v.text, v.surface) >= 14, 'text/surface >= 14');
  assert.ok(contrastRatio(v.muted, v.bg) >= 7, 'muted/bg >= 7');
  assert.ok(contrastRatio(v.muted, v.surface) >= 7, 'muted/surface >= 7');
  assert.ok(contrastRatio(v['g-blue'], v.bg) >= 4.5, 'g-blue/bg >= 4.5');
  assert.ok(contrastRatio(v['on-accent'], v['g-blue']) >= 4.5, 'white on g-blue >= 4.5');
  assert.ok(contrastRatio(v['g-red'], v.bg) >= 4.5, 'g-red/bg >= 4.5');
  assert.ok(contrastRatio(v['on-accent'], v['g-red']) >= 4.5, 'white on g-red >= 4.5');
  assert.ok(contrastRatio(v['g-green'], v.bg) >= 4.5, 'g-green/bg >= 4.5');
  assert.ok(contrastRatio(v['on-accent'], v['g-green']) >= 4.5, 'white on g-green >= 4.5');
  assert.ok(contrastRatio(v['g-yellow-ink'], v.bg) >= 4.5, 'g-yellow-ink/bg >= 4.5');
  assert.ok(contrastRatio(v['g-yellow-ink'], v['g-yellow-soft']) >= 4.5, 'g-yellow-ink/soft >= 4.5');
  assert.ok(contrastRatio(v['on-yellow'], v['g-yellow']) >= 10, 'ink on g-yellow >= 10');
  assert.ok(contrastRatio(v.focus, v.bg) >= 8, 'focus/bg >= 8');
});

test('high-contrast theme text on black achieves >= 21', () => {
  const hc = extractVars(hcMatch[1]);
  assert.equal(hc.bg, '#000000');
  assert.equal(hc.text, '#FFFFFF');
  assert.ok(contrastRatio(hc.text, hc.bg) >= 21, 'high-contrast text/black >= 21');
});
