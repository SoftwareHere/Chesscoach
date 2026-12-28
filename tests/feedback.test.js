const test = require('node:test');
const assert = require('node:assert');
const { ChessCore } = require('../js/engine.js');
const { Feedback } = require('../js/feedback.js');
const C = ChessCore(), F = Feedback(C);
const names = (fen, san) => { const p = C.parse(fen); return F.motifs(p, C.fromSan(p, san)).map(m => m.name); };

test('motifs are recognised', () => {
  const cases = [
    ['r1bqkb1r/ppp2ppp/2n5/3np1N1/2B5/8/PPPP1PPP/RNBQK2R w KQkq - 0 6', 'Nxf7', 'fork'],
    ['r2qkbnr/ppp2ppp/2np4/4p3/2B1P1b1/2P2N2/PP1P1PPP/RNBQK2R w KQkq - 1 5', 'Qb3', 'fork'],
    ['r1bqkb1r/pppp1ppp/2n5/4p3/2B1N3/5N2/PPPP1PPP/R1BQK2R b KQkq - 0 5', 'd5', 'fork'],
    ['rnbqkb1r/pppp1ppp/5n2/4N3/8/8/PPPPQPPP/RNB1KB1R w KQkq - 0 1', 'Nc6+', 'discovered'],
    ['r1bq1rk1/p1p2ppp/5n2/3p4/1b6/2NB4/PPP2PPP/R1BQ1RK1 w - - 2 10', 'Bg5', 'pin'],
    ['6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1', 'Ra8#', 'mate']
  ];
  for (const [fen, san, want] of cases) assert.ok(names(fen, san).includes(want), `${san}: ${names(fen, san)}`);
  assert.ok(!names(C.START, 'e4').includes('fork'));
});

test('grading', () => {
  assert.equal(F.grade(30, 25).kind, 'best');
  assert.equal(F.grade(30, -350).kind, 'blunder');
  assert.equal(F.grade(1500, 1200).kind, 'best');
});

test('goals read the game correctly', () => {
  const p = C.parse(C.START), log = [];
  const play = (san, mine, kind) => { const m = C.fromSan(p, san); log.push({ san, uci: C.uci(m), fen: C.fen(p), mine, grade: kind ? { kind } : null }); C.make(p, m); };
  play('e4', true, 'best'); play('e5', false); play('Nf3', true, 'best'); play('Nc6', false); play('Bc4', true, 'blunder'); play('Bc5', false); play('O-O', true, 'best');
  const g = { start: C.START, side: 'w', log, fen: C.fen(p), over: false, result: null, score: 20 };
  assert.equal(F.goal({ t: 'castle', by: 4 }, g), true);
  assert.equal(F.goal({ t: 'castle', by: 3 }, g), false);
  assert.equal(F.goal({ t: 'develop', n: 2 }, g), true);
  assert.equal(F.goal({ t: 'errors', max: 0 }, g), false);
  assert.equal(F.goal({ t: 'errors', max: 1 }, g), null);
  assert.equal(F.goal({ t: 'errors', max: 1 }, { ...g, over: true }), true);
  assert.equal(F.goal({ t: 'pieceTo', piece: 'r', files: 'f' }, g), true);
  assert.equal(F.goal({ t: 'queensOff' }, g), null);
  assert.equal(F.goal({ t: 'edge', min: 0 }, { ...g, over: true }), true);
});
