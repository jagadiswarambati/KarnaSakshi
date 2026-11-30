import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();

test('Dockerfile runtime copies all directories required by node --test and drops root', () => {
  const dockerfile = fs.readFileSync(path.join(rootDir, 'Dockerfile'), 'utf8');
  const runtimeSection = dockerfile.split(/^FROM\s+.*AS\s+runtime/m)[1] ?? '';
  assert.ok(runtimeSection, 'Expected multi-stage runtime image in Dockerfile');
  assert.match(runtimeSection, /USER\s+node/);
  assert.match(runtimeSection, /COPY\s+src\/engine/);
  assert.match(runtimeSection, /COPY\s+src\/logic/);
  assert.match(runtimeSection, /COPY\s+src\/i18n/);
  assert.match(runtimeSection, /COPY\s+src\/styles/);
  assert.match(runtimeSection, /COPY\s+tests/);
});

test('docker-compose.yml enforces read_only, cap_drop ALL, no-new-privileges', () => {
  const compose = fs.readFileSync(path.join(rootDir, 'docker-compose.yml'), 'utf8');
  assert.match(compose, /read_only:\s*true/);
  assert.match(compose, /cap_drop:\s*\n\s*-\s*ALL/);
  assert.match(compose, /no-new-privileges:\s*true/);
});
