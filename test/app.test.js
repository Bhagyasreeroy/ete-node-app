const test = require('node:test');
const assert = require('node:assert');
const { createApp } = require('../src/app');
const { memoryStore } = require('../src/store');

async function withServer(fn) {
  const server = createApp(memoryStore()).listen(0);
  const base = `http://127.0.0.1:${server.address().port}`;
  try { await fn(base); } finally { server.close(); }
}

test('health endpoint reports ok', () => withServer(async (base) => {
  const body = await (await fetch(`${base}/health`)).json();
  assert.strictEqual(body.status, 'ok');
}));

test('votes are counted', () => withServer(async (base) => {
  const post = (a) => fetch(`${base}/vote/${a}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
  await post('cat'); await post('dog'); await post('dog');
  assert.deepStrictEqual(await (await fetch(`${base}/api/results`)).json(), { cat: 1, dog: 2 });
}));

test('invalid animal is rejected', () => withServer(async (base) => {
  const r = await fetch(`${base}/vote/fish`, { method: 'POST' });
  assert.strictEqual(r.status, 400);
}));

test('stats endpoint returns percentages and leader', () => withServer(async (base) => {
  const post = (a) => fetch(`${base}/vote/${a}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
  await post('cat'); await post('cat'); await post('cat'); await post('dog');
  const body = await (await fetch(`${base}/api/stats`)).json();
  assert.deepStrictEqual(body, { total: 4, catPercent: 75, dogPercent: 25, leader: 'cats' });
}));
