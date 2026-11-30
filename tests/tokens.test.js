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

test('tokens.css defines base and high-contrast theme blocks', () => {
  assert.ok(rootMatch, 'Expected :root token block');
  assert.ok(hcMatch, 'Expected :root[data-contrast="high"] token block');
});

test('base theme color tokens meet WCAG contrast minimums', () => {
  const v = extractVars(rootMatch[1]);
  assert.ok(contrastRatio(v.paper, v.ink) >= 15, 'paper/ink >= 15');
  assert.ok(contrastRatio(v.muted, v.ink) >= 7, 'muted/ink >= 7');
  assert.ok(contrastRatio(v.saffron, v.ink) >= 7, 'saffron/ink >= 7');
  assert.ok(contrastRatio(v.teal, v.ink) >= 9, 'teal/ink >= 9');
  assert.ok(contrastRatio(v.honey, v.ink) >= 10, 'honey/ink >= 10');
  assert.ok(contrastRatio(v.focus, v.ink) >= 8, 'focus/ink >= 8');
  assert.ok(contrastRatio(v.ink, v.saffron) >= 7, 'ink-on-saffron >= 7');
  assert.ok(contrastRatio(v.muted, v.surface) >= 7, 'muted/surface >= 7');
  assert.ok(contrastRatio(v.muted, v.raised) >= 7, 'muted/raised >= 7');
  assert.ok(contrastRatio(v.saffron, v.surface) >= 7, 'saffron/surface >= 7');
  assert.ok(contrastRatio(v.teal, v.surface) >= 9, 'teal/surface >= 9');
  assert.ok(contrastRatio(v.honey, v.raised) >= 9, 'honey/raised >= 9');
  assert.ok(contrastRatio(v.ink, v.teal) >= 9, 'ink-on-teal >= 9');
  assert.ok(contrastRatio(v.ink, v.honey) >= 10, 'ink-on-honey >= 10');
});

test('high-contrast theme text on black achieves >= 21', () => {
  const hc = extractVars(hcMatch[1]);
  assert.equal(hc.ink, '#000000');
  assert.equal(hc.paper, '#FFFFFF');
  assert.ok(contrastRatio(hc.paper, hc.ink) >= 21, 'high-contrast paper/black >= 21');
});
