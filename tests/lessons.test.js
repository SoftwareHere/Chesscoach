const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { ChessCore } = require('../js/engine.js');
const { Feedback } = require('../js/feedback.js');
const C = ChessCore(), F = Feedback(C);
const dir = path.join(__dirname, '../js/lessons');
for (const f of fs.readdirSync(dir)) require(path.join(dir, f));
require('../js/puzzles.js');

const start = s => {
  if (!s) return C.parse(C.START);
  if (s.includes('/')) return C.parse(s);
  const p = C.parse(C.START);
  for (const x of s.split(' ')) { const m = C.fromSan(p, x); assert.ok(m, `start move ${x} in "${s}"`); C.make(p, m); }
  return p;
};

test('six guides of four lessons, unique ids', () => {
  assert.equal(GUIDES.length, 6);
  const ids = GUIDES.flatMap(g => g.lessons.map(l => l.id));
  assert.equal(ids.length, 24); assert.equal(new Set(ids).size, 24);
});

for (const g of GUIDES) for (const l of g.lessons) test('lesson ' + l.id, () => {
  const p = start(l.guided.start), side = l.guided.side === 'w' ? 0 : 1;
  let asked = 0;
  for (const x of l.guided.moves) {
    const o = typeof x === 'string' ? { m: x } : x, m = C.fromSan(p, o.m);
    assert.ok(m, `illegal ${o.m} in ${C.fen(p)}`);
    assert.equal(C.san(p, m), o.m, 'exact notation');
    if (o.ask) {
      asked++;
      assert.equal(p.turn, side, 'question on the player\'s move');
      assert.ok(o.hint && o.why, 'hint and reason for ' + o.m);
      for (const a of [...(o.also || []), ...Object.keys(o.wrong || {})]) {
        const q = C.fromSan(p, a);
        assert.ok(q, `illegal alternative ${a}`); assert.equal(C.san(p, q), a); assert.notEqual(q, m);
      }
      for (const a of o.also || []) assert.ok(!(o.wrong || {})[a], `${a} is both good and wrong`);
    }
    C.make(p, m);
  }
  assert.ok(asked >= 4, 'enough questions');
  const q = start(l.live.start);
  assert.equal(q.turn ? 'b' : 'w', l.live.side, 'player to move first in the live game');
  assert.equal(l.live.goals.length, 3);
  for (const o of l.live.goals) { assert.ok(F.GOALS[o.t], o.t); assert.ok(o.text); assert.ok(!o.by || o.by <= l.live.moves); }
});

test('puzzles are legal lines', () => {
  assert.ok(PUZZLES.length >= 40);
  for (const z of PUZZLES) { const p = C.parse(z.fen); for (const u of z.line.split(' ')) { const m = C.fromUci(p, u); assert.ok(m, z.id); C.make(p, m); } assert.equal(z.line.split(' ').length % 2, 1); }
});
