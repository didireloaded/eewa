import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { serve } from './browser/serve.mjs';

test('the test server refuses an address it cannot read, and keeps going', async () => {
  const folder = await mkdtemp(path.join(tmpdir(), 'eewa-'));
  await writeFile(path.join(folder, 'index.html'), 'road');
  const site = await serve(folder);
  try {
    assert.equal((await fetch(`${site.url}/%E0%A4%A`, { signal: AbortSignal.timeout(2000) })).status, 400);
    assert.equal(await (await fetch(`${site.url}/stop/kasi`)).text(), 'road');
  } finally {
    site.stop();
    await rm(folder, { recursive: true });
  }
});
