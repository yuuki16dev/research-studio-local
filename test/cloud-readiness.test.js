'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const fs = require('fs');

const ROOT = path.resolve(__dirname, '..');

test('cloud readiness: Dockerfile exists and configures node 20, chromium, and healthcheck', () => {
  const dockerfilePath = path.join(ROOT, 'Dockerfile');
  assert.ok(fs.existsSync(dockerfilePath), 'Dockerfile must exist');
  const dockerfile = fs.readFileSync(dockerfilePath, 'utf8');

  assert.ok(dockerfile.includes('node:20'), 'Dockerfile must use node:20');
  assert.ok(dockerfile.includes('chromium'), 'Dockerfile must install chromium');
  assert.ok(dockerfile.includes('fonts-noto-cjk'), 'Dockerfile must install CJK fonts');
  assert.ok(dockerfile.includes('/api/health'), 'Dockerfile must include healthcheck to /api/health');
});

test('L-11 public repo hygiene: MIT LICENSE exists and cloud-only deployment/legal files or private links are absent', () => {
  const licensePath = path.join(ROOT, 'LICENSE');
  assert.ok(fs.existsSync(licensePath), 'Root LICENSE must exist');
  const licenseText = fs.readFileSync(licensePath, 'utf8');
  assert.ok(licenseText.includes('MIT License'), 'LICENSE must be standard MIT License');
  assert.ok(licenseText.includes('Copyright (c) 2026 yuuki16dev'), 'LICENSE must include expected copyright');

  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  assert.equal(pkg.license, 'MIT', 'package.json license must be MIT');

  const readme = fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8');
  assert.ok(readme.includes('MIT License'), 'README.md must state MIT License');

  for (const rel of ['render.yaml', 'docs/cloud-deployment-guide.md', 'public/tokushoho.html', 'public/terms.html']) {
    assert.equal(fs.existsSync(path.join(ROOT, rel)), false, `Cloud-only file must not exist in public local repo: ${rel}`);
  }

  const startBat = fs.readFileSync(path.join(ROOT, 'start.bat'), 'utf8');
  assert.ok(!startBat.includes('yuuki16dev/research_system'), 'start.bat must not link to private repo');
  assert.ok(startBat.includes('yuuki16dev/research-studio-local/releases'), 'start.bat must link to public local releases');

  const dbCheckTest = fs.readFileSync(path.join(ROOT, 'test', 'cloud-db-check.test.js'), 'utf8');
  assert.ok(!dbCheckTest.includes('kqbuzfyjzfiyltzecivg'), 'tests must not expose live Supabase project ref');
});

test('cloud readiness: pdf.js supports CHROME_PATH environment variable and sandbox flags', () => {
  const pdfJsPath = path.join(ROOT, 'server', 'pdf.js');
  const pdfJs = fs.readFileSync(pdfJsPath, 'utf8');

  assert.ok(pdfJs.includes('process.env.CHROME_PATH'), 'pdf.js must check process.env.CHROME_PATH');
  assert.ok(pdfJs.includes('--no-sandbox'), 'pdf.js must include --no-sandbox for container compatibility');
  assert.ok(pdfJs.includes('--disable-dev-shm-usage'), 'pdf.js must include --disable-dev-shm-usage');
});

test('cloud readiness: server/index.js registers /api/health endpoint', () => {
  const indexJsPath = path.join(ROOT, 'server', 'index.js');
  const indexJs = fs.readFileSync(indexJsPath, 'utf8');

  assert.ok(indexJs.includes("app.get('/api/health'"), 'server/index.js must register /api/health');
});

