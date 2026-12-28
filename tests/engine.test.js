const test = require('node:test');
const assert = require('node:assert');
const { ChessCore } = require('../js/engine.js');
const C = ChessCore();

const PERFT = [
  [C.START, [20, 400, 8902, 197281]],
  ['r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1', [48, 2039, 97862]],
  ['8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1', [14, 191, 2812, 43238]],
  ['r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1', [6, 264, 9467]],
  ['rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8', [44, 1486, 62379]],
  ['r4rk1/1pp1qppp/p1np1n2/2b1p1B1/2B1P1b1/P1NP1N2/1PP1QPPP/R4RK1 w - - 0 10', [46, 2079, 89890]]
];
for (const [fen, counts] of PERFT) test('move counts: ' + fen, () => {
  counts.forEach((n, i) => assert.equal(C.perft(C.parse(fen), i + 1), n));
});

test('FEN survives a round trip and undo restores the position', () => {
  for (const [fen] of PERFT) {
    const p = C.parse(fen), h = p.h1;
    assert.equal(C.fen(p), fen);
    for (const m of C.legal(p)) { C.make(p, m); C.unmake(p); assert.equal(C.fen(p), fen); assert.equal(p.h1, h); }
  }
});

test('SAN round trip, disambiguation and castling', () => {
  for (const [fen] of PERFT) { const p = C.parse(fen); for (const m of C.legal(p)) assert.equal(C.fromSan(p, C.san(p, m)), m); }
});

test('broken positions are rejected', () => {
  for (const f of ['8/8/8/8/8/8/8/8 w - - 0 1', 'k7/8/8/8/8/8/8/K7K w - - 0 1', 'P6k/8/8/8/8/8/8/K7 w - - 0 1', 'nonsense', '4k3/4R3/8/8/8/8/8/4K3 w - - 0 1'])
    assert.throws(() => C.parse(f), undefined, f);
});

test('finds mates', () => {
  const m1 = C.search(C.parse('6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1'), { time: 500 }).lines[0];
  assert.equal(m1.san, 'Ra8#'); assert.equal(m1.mate, 1);
  const m2 = C.search(C.parse('r1b2k1r/ppp1bppp/8/1B1Q4/5q2/2P5/PPP2PPP/R3R1K1 w - - 1 1'), { time: 2000 }).lines[0];
  assert.equal(m2.san, 'Qd8+'); assert.equal(m2.mate, 2);
});

test('exchanges are counted correctly', () => {
  const p = C.parse('4k3/8/3p4/4n3/8/5N2/8/4K3 w - - 0 1');
  assert.equal(C.see(p, C.fromSan(p, 'Nxe5')), 0);
  const q = C.parse('4k3/8/8/4n3/8/5N2/8/4K3 w - - 0 1');
  assert.equal(C.see(q, C.fromSan(q, 'Nxe5')), 320);
});

test('game endings', () => {
  assert.equal(C.ended(C.parse('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1')), 'stalemate');
  assert.equal(C.ended(C.parse('7k/6Q1/6K1/8/8/8/8/8 b - - 0 1')), 'checkmate');
  assert.equal(C.ended(C.parse('7k/8/6K1/8/8/8/8/6N1 b - - 0 1')), 'material');
  const p = C.parse(C.START);
  for (const s of 'Nf3 Nf6 Ng1 Ng8 Nf3 Nf6 Ng1 Ng8'.split(' ')) C.make(p, C.fromSan(p, s));
  assert.equal(C.ended(p), 'repetition');
});

test('king and pawn endings are judged exactly', () => {
  const wins = f => { const p = C.parse(f); return C.onePawnWins(p, p.b.some(x => x === 1) ? 0 : 1); };
  assert.equal(wins('4k3/8/4K3/4P3/8/8/8/8 w - - 0 1'), true);
  assert.equal(wins('4k3/8/4K3/4P3/8/8/8/8 b - - 0 1'), true);
  assert.equal(wins('8/8/8/4k3/8/4K3/4P3/8 w - - 0 1'), false);
  assert.equal(wins('8/8/8/4k3/8/4K3/4P3/8 b - - 0 1'), true);
  assert.equal(wins('k7/8/1K6/P7/8/8/8/8 w - - 0 1'), false);
  assert.equal(wins('8/8/8/8/4p3/4k3/8/4K3 w - - 0 1'), true);
});

test('a sound sacrifice is seen quickly', () => {
  const p = C.parse('rnbq1rk1/pp2bppp/4p3/2ppP3/3P3P/2PB1N2/PP3PP1/RNBQK2R w KQ - 0 1');
  C.make(p, C.fromSan(p, 'Bxh7+'));
  const r = C.search(p, { depth: 9, time: 20000 });
  assert.ok(-r.lines[0].score > 200, 'score ' + -r.lines[0].score);
});

test('a search limited to one move keeps going deeper', () => {
  const r = C.search(C.parse(C.START), { only: ['e2e4'], depth: 8, time: 20000 });
  assert.equal(r.depth, 8);
});
