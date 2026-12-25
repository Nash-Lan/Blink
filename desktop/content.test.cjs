const { test } = require('node:test');
const assert = require('node:assert/strict');
const { mkdtemp, mkdir, writeFile, rm } = require('node:fs/promises');
const { tmpdir } = require('node:os');
const path = require('node:path');
const { isAppUrl, resolveContent } = require('./content.cjs');

test('desktop serves assets and dynamic routes without exposing files outside the export', async () => {
  const root = await mkdtemp(path.join(tmpdir(), 'blink-content-'));
  try {
    await mkdir(path.join(root, 'assets'));
    await writeFile(path.join(root, 'index.html'), '<html></html>');
    await writeFile(path.join(root, 'assets', 'font.woff2'), 'font');
    assert.equal(await resolveContent(root, 'blink://app/assets/font.woff2'), path.join(root, 'assets', 'font.woff2'));
    assert.equal(await resolveContent(root, 'blink://app/note/local-id'), path.join(root, 'index.html'));
    assert.equal(await resolveContent(root, 'blink://app/settings'), path.join(root, 'index.html'));
    for (const value of [
      'blink://other/index.html',
      'blink://app/%2e%2e%2fsecret.txt',
      'blink://app/%5c..%5csecret.txt',
      'blink://app/%00',
      'blink://app/%ZZ',
      'blink://app/assets/missing.png',
      'blink://app/_expo/missing',
      'https://example.com/',
    ]) {
      assert.equal(await resolveContent(root, value), null, value);
    }
    assert.equal(isAppUrl('blink://app.evil/'), false);
    assert.equal(isAppUrl('blink://user@app/'), false);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
