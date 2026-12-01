import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';

const fakeLlm = { complete: async (_s, p) => `DARIJA(${p.split('Text:\n')[1]})` };
const app = createApp({ llm: fakeLlm, users: { admin: 'pw' } });
const server = app.listen(0);
const base = `http://localhost:${server.address().port}`;
const auth = 'Basic ' + Buffer.from('admin:pw').toString('base64');
test.after(() => server.close());

test('401 without credentials', async () => {
  const r = await fetch(`${base}/api/translate`, { method: 'POST' });
  assert.equal(r.status, 401);
  assert.match(r.headers.get('www-authenticate'), /Basic/);
});

test('401 with wrong password', async () => {
  const r = await fetch(`${base}/api/translate?text=hi`, {
    headers: { Authorization: 'Basic ' + Buffer.from('admin:bad').toString('base64') }
  });
  assert.equal(r.status, 401);
});

test('POST translate works', async () => {
  const r = await fetch(`${base}/api/translate`, {
    method: 'POST',
    headers: { Authorization: auth, 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: 'Hello', source: 'en' })
  });
  assert.equal(r.status, 200);
  assert.equal((await r.json()).translation, 'DARIJA(Hello)');
});

test('GET translate works and validates input', async () => {
  const ok = await fetch(`${base}/api/translate?text=Hi`, { headers: { Authorization: auth } });
  assert.equal(ok.status, 200);
  const bad = await fetch(`${base}/api/translate`, { headers: { Authorization: auth } });
  assert.equal(bad.status, 400);
});
