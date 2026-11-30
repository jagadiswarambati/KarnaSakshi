import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const distDir = path.resolve(process.cwd(), 'dist');
const indexHtmlPath = path.join(distDir, 'index.html');

/**
 * Recursively collect static ES module imports starting from the entry script in dist/.
 */
function collectStaticModuleGraph(entryRel, visited = new Set()) {
  const normalized = entryRel.replace(/^\//, '');
  if (visited.has(normalized)) return visited;
  visited.add(normalized);
  const fullPath = path.join(distDir, normalized);
  if (!fs.existsSync(fullPath)) return visited;
  const code = fs.readFileSync(fullPath, 'utf8');
  const dir = path.posix.dirname(normalized);

  const staticImportRe = /(?:^|[;\n}])import\s*(?:[^'"`;]*?(?:\s+|\})from\s*)?['"](\.[^'"]+\.js)['"]/g;
  for (const m of code.matchAll(staticImportRe)) {
    const resolved = path.posix.normalize(path.posix.join(dir, m[1]));
    collectStaticModuleGraph(resolved, visited);
  }
  return visited;
}

test('initial JS graph loads < 200 KB gzip and excludes Three.js chunks before first paint', (t) => {
  if (!fs.existsSync(indexHtmlPath)) {
    t.skip('dist/index.html not built yet');
    return;
  }
  const html = fs.readFileSync(indexHtmlPath, 'utf8');
  const entryMatch = html.match(/<script\s+type="module"[^>]*\ssrc="(\/assets\/[^"]+\.js)"/);
  assert.ok(entryMatch, 'Expected module entry script in dist/index.html');

  const staticModules = collectStaticModuleGraph(entryMatch[1]);
  let totalGzip = 0;
  for (const rel of staticModules) {
    assert.doesNotMatch(
      rel,
      /three-vendor|OrbCanvas|BackgroundShader/i,
      `Initial static JS graph must not include 3D chunk: ${rel}`
    );
    const gz = zlib.gzipSync(fs.readFileSync(path.join(distDir, rel))).byteLength;
    totalGzip += gz;
  }
  assert.ok(
    totalGzip < 200 * 1024,
    `Initial JS gzip size ${totalGzip} bytes (${(totalGzip / 1024).toFixed(2)} KB) exceeds 200 KB budget`
  );
});
