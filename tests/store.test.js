const test = require('node:test');
const assert = require('node:assert');
const { makeStore, dayKey } = require('../js/store.js');
const { EVENTS, chart, eventOpen, skillFor, LEVELS } = require('../js/career.js');
const box = () => { const m = {}; return { getItem: k => m[k] || null, setItem: (k, v) => { m[k] = v; } }; };
const wait = ms => new Promise(r => setTimeout(r, ms));

test('progress survives a reload', () => {
  const b = box(), s = makeStore(b);
  s.put('lesson', 'op-italian', { stars: 2, xp: 60 }); s.flush();
  assert.equal(makeStore(b).get('lesson', 'op-italian').stars, 2);
});
test('damaged saves do not crash the app', () => {
  const b = box(); b.setItem('chesscoach.v1', '{broken');
  assert.equal(makeStore(b).xp(), 0);
  const c = box(); c.setItem('chesscoach.v1', JSON.stringify({ lesson: [1], game: { a: 5 } }));
  assert.equal(makeStore(c).rating(), 800);
  assert.equal(makeStore(null).xp(), 0);
});
test('two devices merge without losing progress', async () => {
  const a = makeStore(box()), b = makeStore(box());
  a.put('lesson', 'x', { stars: 3, xp: 80 }); a.put('game', 'g1', { rated: true, result: 'win', opp: 800, xp: 40 });
  await wait(5);
  b.put('lesson', 'x', { stars: 1, xp: 30 }); b.put('game', 'g2', { rated: true, result: 'loss', opp: 800, xp: 10 });
  b.restore(a.dump()); a.restore(b.dump());
  for (const s of [a, b]) { assert.equal(s.get('lesson', 'x').stars, 3); assert.equal(s.list('game').length, 2); }
  assert.equal(a.rating(), b.rating()); assert.equal(a.xp(), b.xp()); assert.equal(a.xp(), 130);
});
test('a failed first read writes nothing', async () => {
  const s = makeStore(box()), wrote = [];
  s.put('lesson', 'x', { stars: 1 });
  await assert.rejects(s.use({ load: async () => { throw new Error('offline'); }, save: (...a) => wrote.push(a) }));
  s.put('lesson', 'y', { stars: 1 });
  assert.equal(wrote.length, 0);
  await s.use({ load: async () => ({}), save: (...a) => wrote.push(a) });
  assert.equal(wrote.length, 2);
});
test('imports of foreign files are refused', () => { const s = makeStore(box()); assert.throws(() => s.restore('{"a":1}')); assert.throws(() => s.restore('hello')); });
test('daily streak', () => {
  const s = makeStore(box()), d = new Date(2026, 2, 10);
  for (const k of [0, 1, 2]) s.put('daily', dayKey(new Date(2026, 2, 10 - k)), { done: true });
  assert.equal(s.streak(dayKey(d)), 3); assert.equal(s.streak('2026-03-11'), 3); assert.equal(s.streak('2026-03-12'), 0);
});
test('events unlock in order and charts add up', () => {
  const s = makeStore(box());
  assert.equal(eventOpen(s, 0).open, false);
  s.put('lesson', 'op-italian', { stars: 1 });
  assert.equal(eventOpen(s, 0).open, true); assert.equal(eventOpen(s, 1).open, false);
  for (let seed = 1; seed < 60; seed++) {
    const c = chart(EVENTS[0], [1, 1, 1], seed);
    assert.equal(c.medal, 3); assert.equal(c.rows.reduce((n, r) => n + r.pts, 0), 6);
    assert.equal(chart(EVENTS[0], [0, 0, 0], seed).medal, 0);
  }
  assert.deepEqual(chart(EVENTS[1], [1], 7), chart(EVENTS[1], [1], 7));
});
test('skill rises with rating', () => {
  let last = null;
  for (let r = 500; r <= 1800; r += 100) { const k = skillFor(r); if (last) { assert.ok(k.depth >= last.depth); assert.ok(k.noise <= last.noise); assert.ok(k.slip <= last.slip); } last = k; }
  assert.ok(LEVELS.length > 3);
});
