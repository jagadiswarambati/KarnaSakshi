import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createAppServer } from '../server.js';

function requestRaw(port, method, rawPath) {
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port,
        method,
        path: rawPath,
      },
      (res) => {
        const chunks = [];
        res.on('data', (chunk) => chunks.push(chunk));
        res.on('end', () => {
          resolve({
            status: res.statusCode,
            headers: res.headers,
            body: Buffer.concat(chunks).toString('utf8'),
          });
        });
      }
    );
    req.on('error', reject);
    req.end();
  });
}

function assertNoTokenLeak(res) {
  assert.doesNotMatch(res.body, /\btoken\b/i);
  for (const [k, v] of Object.entries(res.headers)) {
    assert.doesNotMatch(k, /\btoken\b/i);
    assert.doesNotMatch(String(v), /\btoken\b/i);
  }
}

test('server security, routing, traversal protection, and headers', async (t) => {
  const distDir = fs.existsSync(path.resolve(process.cwd(), 'dist/index.html'))
    ? path.resolve(process.cwd(), 'dist')
    : fs.mkdtempSync(path.join(os.tmpdir(), 'ks-dist-'));

  let createdTemp = false;
  if (!fs.existsSync(path.join(distDir, 'index.html'))) {
    createdTemp = true;
    fs.writeFileSync(
      path.join(distDir, 'index.html'),
      '<!doctype html><html><head><title>KarnaSakshi</title></head><body><h1>KarnaSakshi</h1></body></html>'
    );
  }

  const server = createAppServer({ distDir });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  const port = typeof address === 'object' && address ? address.port : 0;

  t.after(async () => {
    await new Promise((resolve) => server.close(resolve));
    if (createdTemp) {
      fs.rmSync(distDir, { recursive: true, force: true });
    }
  });

  await t.test('GET /healthz returns 200 JSON {"status":"ok"}', async () => {
    const res = await requestRaw(port, 'GET', '/healthz');
    assert.equal(res.status, 200);
    assert.match(String(res.headers['content-type']), /application\/json/);
    assert.equal(res.body, '{"status":"ok"}');
    assertNoTokenLeak(res);
  });

  for (const route of ['/', '/demo', '/history', '/privacy', '/terms']) {
    await t.test(`GET ${route} returns 200 text/html with KarnaSakshi and CSP`, async () => {
      const res = await requestRaw(port, 'GET', route);
      assert.equal(res.status, 200);
      assert.match(String(res.headers['content-type']), /text\/html/);
      assert.match(res.body, /KarnaSakshi/);
      const csp = String(res.headers['content-security-policy']);
      assert.match(csp, /default-src 'self'/);
      assert.doesNotMatch(csp, /unsafe-eval/);
      assert.equal(res.headers['x-content-type-options'], 'nosniff');
      assert.equal(res.headers['x-frame-options'], 'DENY');
      assertNoTokenLeak(res);
    });
  }

  const traversalPaths = [
    '/../package.json',
    '/%2e%2e/package.json',
    '/..%2fpackage.json',
    '/%252e%252e/package.json',
    '/..\\package.json',
    '/%00',
    '/a%00.html',
    '/%E0%A4%A',
  ];

  for (const badPath of traversalPaths) {
    await t.test(`GET ${badPath} returns 404 and never leaks file contents`, async () => {
      const res = await requestRaw(port, 'GET', badPath);
      assert.equal(res.status, 404);
      assert.doesNotMatch(res.body, /"dependencies"|devDependencies|KarnaSakshi/);
      assertNoTokenLeak(res);
    });
  }

  await t.test('POST / returns 405 with Allow header', async () => {
    const res = await requestRaw(port, 'POST', '/');
    assert.equal(res.status, 405);
    assert.match(String(res.headers.allow), /GET/);
    assert.match(String(res.headers.allow), /HEAD/);
    assertNoTokenLeak(res);
  });

  await t.test('HEAD / returns 200 with empty body', async () => {
    const res = await requestRaw(port, 'HEAD', '/');
    assert.equal(res.status, 200);
    assert.equal(res.body, '');
    assertNoTokenLeak(res);
  });
});
