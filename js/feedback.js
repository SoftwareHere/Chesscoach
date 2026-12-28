/*
 * Turns engine numbers into words: grades moves, explains them, writes hints,
 * detects tactical motifs and scores lesson goals. Works from the rules engine alone.
 */
function Feedback(C) {
  const NAMES = { 1: 'pawn', 2: 'knight', 3: 'bishop', 4: 'rook', 5: 'queen', 6: 'king' };
  const WORTH = { 1: 1, 2: 3, 3: 3, 4: 5, 5: 9, 6: 100 };
  const sq = C.name, type = C.typeOf, col = C.colorOf;
  const at = (p, s) => NAMES[type(p.b[s])];

  const win = cp => 1 / (1 + Math.exp(-0.00368208 * Math.max(-1500, Math.min(1500, cp))));

  /* Both scores are from the mover's side, in centipawns. */
  function grade(best, played) {
    const drop = win(best) - win(played);
    const acc = Math.max(0, Math.min(100, 103.1668 * Math.exp(-0.04354 * drop * 100) - 3.1669));
    const kind = drop < 0.02 ? 'best' : drop < 0.055 ? 'good' : drop < 0.11 ? 'inaccuracy' : drop < 0.2 ? 'mistake' : 'blunder';
    return { kind, acc, drop };
  }

  /* Pieces of `side` that the opponent can win on the spot. */
  function hanging(p, side) {
    const out = [];
    for (let s = 0; s < 128; s++) if (!(s & 0x88)) {
      const x = p.b[s];
      if (!x || col(x) !== side || type(x) === C.K) continue;
      const hit = C.attackers(p, s, side ^ 1);
      if (!hit.length) continue;
      const guard = C.attackers(p, s, side).length;
      const low = Math.min(...hit.map(h => WORTH[type(p.b[h])]));
      if (!guard || low < WORTH[type(x)]) out.push({ s, v: WORTH[type(x)] - (guard ? low : 0), piece: at(p, s) });
    }
    return out.sort((a, b) => b.v - a.v);
  }

  /* Enemy pieces that the piece on s could capture at a profit if it were to move now, plus the king if it is in check. */
  function targets(p, s) {
    const me = col(p.b[s]), out = [], turn = p.turn, ep = p.ep;
    p.turn = me; p.ep = -1;
    for (let t = 0; t < 128; t++) if (!(t & 0x88)) {
      const x = p.b[t];
      if (!x || col(x) === me || !C.attackers(p, t, me).includes(s)) continue;
      if (type(x) === C.K) out.unshift(t);
      else { const last = t >> 4 === (me ? 0 : 7) && type(p.b[s]) === C.P; if (C.see(p, s | (t << 7) | (last ? C.Q << 14 : 0)) >= 80) out.push(t); }
    }
    p.turn = turn; p.ep = ep;
    const v = t => WORTH[type(p.b[t])];
    return out.sort((x, y) => v(y) - v(x));
  }

  /* Is m on the straight line from a to b? */
  function between(a, m, b) {
    const df = (b & 7) - (a & 7), dr = (b >> 4) - (a >> 4), n = Math.max(Math.abs(df), Math.abs(dr));
    if (df && dr && Math.abs(df) !== Math.abs(dr)) return false;
    for (let i = 1, d = Math.sign(dr) * 16 + Math.sign(df); i < n; i++) if (a + d * i === m) return true;
    return false;
  }

  /* Lines from a slider on s: [front piece, piece behind it]. */
  function rays(p, s) {
    const t = type(p.b[s]), me = col(p.b[s]), out = [];
    const dirs = t === C.B ? [17, 15, -17, -15] : t === C.R ? [16, 1, -16, -1] : t === C.Q ? [17, 15, -17, -15, 16, 1, -16, -1] : [];
    for (const d of dirs) {
      const hit = [];
      for (let q = s + d; !(q & 0x88) && hit.length < 2; q += d) if (p.b[q]) { hit.push(q); if (col(p.b[q]) === me) break; }
      if (hit.length === 2 && col(p.b[hit[0]]) !== me && col(p.b[hit[1]]) !== me) out.push(hit);
    }
    return out;
  }

  /* What move m does. Returns a list of { name, text, squares }. */
  function motifs(p, m) {
    const f = C.from(m), t = C.to(m), me = p.turn, foe = me ^ 1, out = [], x = type(p.b[f]);
    const cap = p.b[t] ? type(p.b[t]) : C.flag(m) & C.EP ? C.P : 0;
    const before = new Set();
    for (let s = 0; s < 128; s++) if (!(s & 0x88) && p.b[s] && col(p.b[s]) === me && s !== f) for (const y of targets(p, s)) before.add(s + '>' + y);
    const gain = cap ? C.see(p, m) : 0;
    if (cap && gain >= 80) out.push({ name: 'wins', text: `wins ${cap === C.P ? 'a pawn' : 'material'} on ${sq(t)}`, squares: [t] });
    else if (cap) out.push({ name: 'trade', text: `trades on ${sq(t)}`, squares: [t] });
    if (C.flag(m) & C.CASTLE) out.push({ name: 'castle', text: 'gets the king to safety', squares: [t] });
    if (C.promo(m)) out.push({ name: 'promote', text: 'promotes the pawn', squares: [t] });
    C.make(p, m);
    if (C.inCheck(p)) out.push(C.legal(p).length ? { name: 'check', text: 'gives check', squares: [p.kings[foe]] } : { name: 'mate', text: 'gives checkmate', squares: [p.kings[foe]] });
    const safe = !C.attackers(p, t, foe).some(a => WORTH[type(p.b[a])] < WORTH[type(p.b[t])]) && (C.attackers(p, t, me).length || !C.attackers(p, t, foe).length);
    const hit = targets(p, t);
    for (let s = 0; s < 128; s++) if (!(s & 0x88) && p.b[s] && col(p.b[s]) === me && s !== t && type(p.b[s]) < C.K)
      for (const y of targets(p, s)) if (!before.has(s + '>' + y)) {
        if (between(s, f, y)) out.push({ name: 'discovered', text: `uncovers an attack from the ${at(p, s)} on the ${at(p, y)}`, squares: [s, y] });
        else if (!hit.includes(y)) hit.push(y); // backed up by the piece that just moved
      }
    const big = hit.filter(h => WORTH[type(p.b[h])] > WORTH[type(p.b[t])]).length;
    if (hit.length > 1 && (safe || big > 1)) out.push({ name: 'fork', text: `attacks the ${at(p, hit[0])} on ${sq(hit[0])} and the ${at(p, hit[1])} on ${sq(hit[1])}`, squares: hit.slice(0, 2) });
    if (safe) for (const [a, b] of rays(p, t)) {
      const va = WORTH[type(p.b[a])], vb = WORTH[type(p.b[b])];
      if (va > 1 && vb > va && vb >= 5) out.push({ name: 'pin', text: `pins the ${at(p, a)} on ${sq(a)} to the ${at(p, b)}`, squares: [a, b] });
      else if (va > 3 && va > vb && vb >= 3) out.push({ name: 'pin', text: `skewers the ${at(p, a)} on ${sq(a)}`, squares: [a, b] });
    }
    C.unmake(p);
    const home = me ? 7 : 0;
    if ((x === C.N || x === C.B) && f >> 4 === home && t >> 4 !== home) out.push({ name: 'develop', text: `develops the ${NAMES[x]}`, squares: [t] });
    return out;
  }

  const after = (fen, sans) => {
    const p = C.parse(fen);
    for (const s of sans) { const m = C.fromSan(p, s); if (!m) break; C.make(p, m); }
    return p;
  };

  /* One or two sentences about a played move. best/reply are engine lines ({ san, pv, mate, uci }). */
  function explain(fen, uci, g, best, reply) {
    const p = C.parse(fen), m = C.fromUci(p, uci), san = C.san(p, m), me = p.turn;
    const does = motifs(p, m), lead = does.find(d => ['mate', 'promote', 'fork', 'wins', 'pin', 'discovered', 'castle', 'check', 'develop'].includes(d.name));
    if (g.kind === 'best' || g.kind === 'good') {
      if (lead) return `${san} ${lead.text}.`;
      const danger = hanging(p, me)[0];
      if (danger) { C.make(p, m); const still = hanging(p, me).some(h => h.s === danger.s); C.unmake(p); if (!still) return `${san} takes care of the ${danger.piece} on ${sq(danger.s)}, which was under attack.`; }
      return g.kind === 'best' ? `${san} is one of the strongest moves here.` : `${san} is a solid choice.`;
    }
    const parts = [];
    C.make(p, m);
    if (reply && reply.mate > 0) parts.push(`${san} allows ${reply.mate === 1 ? 'mate in one' : 'a forced mate'}, starting with ${reply.san}.`);
    else if (reply) {
      const r = C.fromUci(p, reply.uci);
      const rm = r ? motifs(p, r) : [];
      const hit = rm.find(d => d.name === 'fork') || rm.find(d => d.name === 'wins') || rm.find(d => d.name === 'pin' || d.name === 'discovered');
      const cap = r && p.b[C.to(r)];
      if (hit && hit.name === 'wins' && cap) parts.push(`${san} leaves the ${at(p, C.to(r))} on ${sq(C.to(r))} to be taken by ${reply.san}.`);
      else if (hit) parts.push(`After ${san}, ${reply.san} ${hit.text}.`);
      else parts.push(`${san} lets the opponent improve with ${reply.san}.`);
    }
    C.unmake(p);
    if (best && best.uci !== uci) {
      const b = C.fromUci(p, best.uci), risk = hanging(p, me)[0];
      let bm = b ? motifs(p, b).find(d => d.name !== 'trade') : null;
      if (b && !bm && risk) { C.make(p, b); if (!hanging(p, me).some(h => h.v >= risk.v)) bm = { text: `saves the ${risk.piece}` }; C.unmake(p); }
      if (best.mate > 0) parts.push(`${best.san} forced mate${best.mate > 1 ? ' in ' + best.mate : ''}.`);
      else parts.push(bm ? `${best.san} was stronger: it ${bm.text}.` : `${best.san} was stronger.`);
    }
    return parts.join(' ');
  }

  /* Three hints of growing detail for the engine's best move. */
  function hints(fen, best) {
    const p = C.parse(fen), m = C.fromUci(p, best.uci), ms = motifs(p, m), f = C.from(m), t = C.to(m);
    const has = n => ms.find(x => x.name === n);
    const danger = hanging(p, p.turn)[0];
    let idea;
    if (best.mate > 0) idea = best.mate === 1 ? 'You can give mate this move. Check every check.' : 'There is a forced mate. Look only at checks.';
    else if (has('fork')) idea = 'Look for a move that attacks two things at once.';
    else if (has('wins')) idea = 'Something can be captured for a profit. Compare attackers and defenders.';
    else if (has('discovered')) idea = 'One of your pieces is hiding another. Moving it opens a line.';
    else if (has('pin')) idea = 'Look along the open lines. Two enemy pieces are lined up.';
    else if (danger) idea = `Your ${danger.piece} on ${sq(danger.s)} is in danger. Deal with that first.`;
    else if (has('castle')) idea = 'Think about your king before anything else.';
    else if (has('promote')) idea = 'A pawn is about to make it.';
    else if (has('check')) idea = 'Start with your checks. One of them helps.';
    else if (has('develop')) idea = 'A piece is still at home. Give it a job.';
    else if (has('trade')) idea = 'A trade works in your favour here.';
    else idea = type(p.b[f]) === C.P ? 'A pawn move improves your position. Think about space and open lines.' : type(p.b[f]) === C.K ? 'Your king can be more useful.' : 'Find your least active piece and improve it.';
    return [idea, `Move your ${at(p, f)} on ${sq(f)}.`, `Play ${best.san}. It ${ms.length ? ms[0].text : 'improves the piece on ' + sq(f)}.`].map((text, i) => ({ text, squares: i ? [sq(f)] : [], arrow: i === 2 ? { from: sq(f), to: sq(t) } : null }));
  }

  // ---- goals ---------------------------------------------------------------
  const home = { w: ['b1', 'g1', 'c1', 'f1'], b: ['b8', 'g8', 'c8', 'f8'] };
  const count = p => { const n = [0, 0]; for (let s = 0; s < 128; s++) if (!(s & 0x88) && p.b[s] && type(p.b[s]) > C.P && type(p.b[s]) < C.K) n[col(p.b[s])]++; return n; };
  const queens = p => { let n = 0; for (let s = 0; s < 128; s++) if (!(s & 0x88) && type(p.b[s]) === C.Q) n++; return n; };

  /*
   * GOALS: each takes (goal, game) and returns true (met), false (failed) or null (open).
   * game: { start, side ('w'|'b'), log: [{ uci, san, fen (before), mine, grade }], fen, result, over, score }
   * score is the current evaluation from the player's side in centipawns, or null.
   */
  const GOALS = {
    castle: (g, x) => { const i = x.mine.findIndex(m => g.long ? /^O-O-O/.test(m.san) : /^O-O/.test(m.san)); return i >= 0 ? i < g.by : late(g, x); },
    develop: (g, x) => {
      const p = C.parse(x.start), was = home[x.side].filter(s => { const t = type(p.b[C.square(s)]); return (t === C.N || t === C.B) && col(p.b[C.square(s)]) === (x.side === 'w' ? 0 : 1); });
      const left = new Set(x.mine.map(m => m.uci.slice(0, 2)));
      const gone = new Set(x.log.filter(m => !m.mine).map(m => m.uci.slice(2, 4)));
      const out = 4 - was.filter(s => !left.has(s) && !gone.has(s)).length;
      return out >= g.n ? true : late(g, x);
    },
    errors: (g, x) => { const n = x.mine.filter(m => m.grade && (m.grade.kind === 'mistake' || m.grade.kind === 'blunder')).length; return n > g.max ? false : x.over ? true : null; },
    noblunder: (g, x) => x.mine.some(m => m.grade && m.grade.kind === 'blunder') ? false : x.over ? true : null,
    gain: (g, x) => {
      const d = f => { const p = C.parse(f), c = x.side === 'w' ? 0 : 1; return C.material(p, c) - C.material(p, c ^ 1); };
      const quiet = !x.log.length || x.log[x.log.length - 1].mine === false;
      return quiet || x.over ? (d(x.fen) - d(x.start) >= g.n ? true : x.over ? false : null) : null;
    },
    edge: (g, x) => !x.over ? null : x.result ? x.result === 'win' || (x.result === 'draw' && g.min <= 0) : x.score === null ? null : x.score >= g.min * 100,
    win: (g, x) => x.result === 'win' ? true : x.over ? false : null,
    promote: (g, x) => { const i = x.mine.findIndex(m => /=/.test(m.san)); return i >= 0 ? !g.by || i < g.by : late(g, x); },
    motif: (g, x) => {
      const i = x.mine.findIndex(m => { if (m.grade && /mistake|blunder/.test(m.grade.kind)) return false; if (g.name === 'check') return /[+#]$/.test(m.san); const p = C.parse(m.fen); return motifs(p, C.fromUci(p, m.uci)).some(d => d.name === g.name); });
      return i >= 0 ? !g.by || i < g.by : late(g, x);
    },
    queensOff: (g, x) => queens(C.parse(x.fen)) === 0 ? true : x.over ? false : null,
    pawnTo: (g, x) => { const r = x.side === 'w' ? g.rank : 9 - g.rank; const i = x.mine.findIndex(m => /^[a-h]/.test(m.san) && g.files.includes(m.uci[2]) && +m.uci[3] === r); return i >= 0 ? !g.by || i < g.by : late(g, x); },
    pieceTo: (g, x) => {
      const i = x.mine.findIndex(m => {
        const rank = x.side === 'w' ? +m.uci[3] : 9 - m.uci[3];
        if (g.piece === 'r' && /^O-O/.test(m.san)) return !g.rank && g.files.includes(m.uci[2] === 'g' ? 'f' : 'd');
        return m.san[0] === g.piece.toUpperCase() && g.files.includes(m.uci[2]) && (!g.rank || rank === g.rank);
      });
      return i >= 0 ? !g.by || i < g.by : late(g, x);
    },
    trade: (g, x) => { const c = x.side === 'w' ? 1 : 0; return count(C.parse(x.start))[c] - count(C.parse(x.fen))[c] >= g.n ? true : x.over ? false : null; }
  };
  const late = (g, x) => (g.by && x.mine.length >= g.by) || x.over ? false : null;
  const goal = (g, game) => { const f = GOALS[g.t]; return f ? f(g, { ...game, mine: game.log.filter(m => m.mine) }) : null; };

  return { grade, win, hanging, targets, motifs, explain, hints, goal, GOALS, after };
}
if (typeof module !== 'undefined') module.exports = { Feedback };
