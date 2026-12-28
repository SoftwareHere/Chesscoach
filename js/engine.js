/*
 * Chess rules, notation and search.
 *
 * ChessCore() is self-contained: it uses nothing outside its own body, so the
 * page can turn it into a string and run the same code inside a Web Worker.
 *
 * Board: 0x88. Square = rank * 16 + file, a1 = 0. Pieces: 1-6 white P N B R Q K,
 * 9-14 black. Moves are integers: from | to << 7 | promotion << 14 | flag << 17.
 */
function ChessCore() {
  const P = 1, N = 2, B = 3, R = 4, Q = 5, K = 6;
  const EP = 1, CASTLE = 2, DOUBLE = 4;
  const LETTER = ' pnbrqk';
  const VALUE = [0, 100, 320, 330, 500, 950, 20000];
  const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  const KN = [33, 31, 18, 14, -33, -31, -18, -14];
  const DIAG = [17, 15, -17, -15], ORTH = [16, 1, -16, -1], ALL = [17, 15, -17, -15, 16, 1, -16, -1];
  const MATE = 30000;

  const typeOf = p => p & 7, colorOf = p => p >> 3;
  const from = m => m & 127, to = m => (m >> 7) & 127, promo = m => (m >> 14) & 7, flag = m => m >> 17;
  const mk = (f, t, p, g) => f | (t << 7) | ((p || 0) << 14) | ((g || 0) << 17);
  const name = s => 'abcdefgh'[s & 7] + ((s >> 4) + 1);
  const square = n => (n.charCodeAt(0) - 97) + (n.charCodeAt(1) - 49) * 16;

  // ---- hashing -----------------------------------------------------------
  let seed = 20240713;
  const rnd = () => { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return seed | 0; };
  const Z1 = new Int32Array(16 * 128), Z2 = new Int32Array(16 * 128);
  for (let i = 0; i < Z1.length; i++) { Z1[i] = rnd(); Z2[i] = rnd(); }
  const T1 = rnd(), T2 = rnd();
  const C1 = Array.from({ length: 16 }, rnd), C2 = Array.from({ length: 16 }, rnd);
  const E1 = Array.from({ length: 128 }, rnd), E2 = Array.from({ length: 128 }, rnd);

  // ---- position ----------------------------------------------------------
  function parse(fen) {
    const [rows, turn, castle, ep, half, full] = String(fen || START).trim().split(/\s+/);
    const b = new Int8Array(128), kings = [-1, -1];
    const ranks = (rows || '').split('/');
    if (ranks.length !== 8) throw new Error('A position needs 8 ranks');
    ranks.forEach((row, i) => {
      let f = 0;
      for (const ch of row) {
        if (ch >= '1' && ch <= '8') { f += +ch; continue; }
        const t = LETTER.indexOf(ch.toLowerCase());
        if (t < 1 || f > 7) throw new Error('Unreadable rank: ' + row);
        const c = ch === ch.toLowerCase() ? 1 : 0, s = (7 - i) * 16 + f++;
        b[s] = t | (c << 3);
        if (t === K) { if (kings[c] >= 0) throw new Error('Two kings of one colour'); kings[c] = s; }
        if (t === P && (i === 0 || i === 7)) throw new Error('Pawn on the last rank');
      }
      if (f !== 8) throw new Error('Unreadable rank: ' + row);
    });
    if (kings[0] < 0 || kings[1] < 0) throw new Error('Both sides need a king');
    let cr = 0;
    if (/K/.test(castle) && b[4] === K && b[7] === R) cr |= 1;
    if (/Q/.test(castle) && b[4] === K && b[0] === R) cr |= 2;
    if (/k/.test(castle) && b[116] === (K | 8) && b[119] === (R | 8)) cr |= 4;
    if (/q/.test(castle) && b[116] === (K | 8) && b[112] === (R | 8)) cr |= 8;
    const pos = {
      b, kings, turn: turn === 'b' ? 1 : 0, castle: cr,
      ep: ep && /^[a-h][36]$/.test(ep) ? square(ep) : -1,
      half: +half || 0, full: +full || 1, h1: 0, h2: 0, stack: [], keys: []
    };
    if (attacked(pos, kings[pos.turn ^ 1], pos.turn)) throw new Error('The side to move could capture the king');
    rehash(pos);
    return pos;
  }

  function rehash(p) {
    let a = 0, c = 0;
    for (let s = 0; s < 128; s++) if (!(s & 0x88) && p.b[s]) { a ^= Z1[p.b[s] * 128 + s]; c ^= Z2[p.b[s] * 128 + s]; }
    if (p.turn) { a ^= T1; c ^= T2; }
    a ^= C1[p.castle]; c ^= C2[p.castle];
    if (p.ep >= 0) { a ^= E1[p.ep]; c ^= E2[p.ep]; }
    p.h1 = a; p.h2 = c;
  }

  function fen(p) {
    let out = '';
    for (let r = 7; r >= 0; r--) {
      let gap = 0;
      for (let f = 0; f < 8; f++) {
        const x = p.b[r * 16 + f];
        if (!x) { gap++; continue; }
        if (gap) { out += gap; gap = 0; }
        const l = LETTER[typeOf(x)];
        out += colorOf(x) ? l : l.toUpperCase();
      }
      if (gap) out += gap;
      if (r) out += '/';
    }
    const c = (p.castle & 1 ? 'K' : '') + (p.castle & 2 ? 'Q' : '') + (p.castle & 4 ? 'k' : '') + (p.castle & 8 ? 'q' : '');
    return `${out} ${p.turn ? 'b' : 'w'} ${c || '-'} ${p.ep >= 0 ? name(p.ep) : '-'} ${p.half} ${p.full}`;
  }

  function attacked(p, s, by) {
    const b = p.b, c = by << 3;
    const d = by ? 16 : -16;
    if (!((s + d - 1) & 0x88) && b[s + d - 1] === (P | c)) return true;
    if (!((s + d + 1) & 0x88) && b[s + d + 1] === (P | c)) return true;
    for (let i = 0; i < 8; i++) { const t = s + KN[i]; if (!(t & 0x88) && b[t] === (N | c)) return true; }
    for (let i = 0; i < 8; i++) {
      const v = ALL[i]; let t = s + v;
      if (t & 0x88) continue;
      if (b[t] === (K | c)) return true;
      while (!(t & 0x88)) {
        const x = b[t];
        if (x) {
          if (x >> 3 === by) { const y = x & 7; if (y === Q || y === (i < 4 ? B : R)) return true; }
          break;
        }
        t += v;
      }
    }
    return false;
  }

  /* Squares of `by`'s pieces that attack square s. */
  function attackers(p, s, by) {
    const out = [], b = p.b, c = by << 3, d = by ? 16 : -16;
    for (const x of [s + d - 1, s + d + 1]) if (!(x & 0x88) && b[x] === (P | c)) out.push(x);
    for (const v of KN) { const t = s + v; if (!(t & 0x88) && b[t] === (N | c)) out.push(t); }
    ALL.forEach((v, i) => {
      let t = s + v, n = 0;
      while (!(t & 0x88)) {
        const x = b[t];
        if (x) {
          if (x >> 3 === by) { const y = x & 7; if (y === Q || y === (i < 4 ? B : R) || (y === K && !n)) out.push(t); }
          break;
        }
        t += v; n++;
      }
    });
    return out;
  }

  const inCheck = p => attacked(p, p.kings[p.turn], p.turn ^ 1);

  function generate(p, caps, out) {
    const b = p.b, us = p.turn, c = us << 3;
    for (let s = 0; s < 120; s++) {
      if (s & 0x88) { s += 7; continue; }
      const x = b[s];
      if (!x || x >> 3 !== us) continue;
      const t = x & 7;
      if (t === P) {
        const d = us ? -16 : 16, last = us ? 0 : 7, home = us ? 6 : 1;
        for (let k = -1; k < 2; k += 2) {
          const q = s + d + k;
          if (q & 0x88) continue;
          if (b[q] && b[q] >> 3 !== us) {
            if (q >> 4 === last) { out.push(mk(s, q, Q), mk(s, q, N)); out.push(mk(s, q, R), mk(s, q, B)); }
            else out.push(mk(s, q));
          } else if (q === p.ep && !b[q]) out.push(mk(s, q, 0, EP));
        }
        const q = s + d;
        if (!b[q]) {
          if (q >> 4 === last) { out.push(mk(s, q, Q)); if (!caps) out.push(mk(s, q, N), mk(s, q, R), mk(s, q, B)); }
          else if (!caps) { out.push(mk(s, q)); if (s >> 4 === home && !b[q + d]) out.push(mk(s, q + d, 0, DOUBLE)); }
        }
        continue;
      }
      if (t === N || t === K) {
        const v = t === N ? KN : ALL;
        for (let i = 0; i < 8; i++) {
          const q = s + v[i];
          if (q & 0x88) continue;
          const y = b[q];
          if (y ? y >> 3 !== us : !caps) out.push(mk(s, q));
        }
        if (t === K && !caps) {
          const r = us ? 112 : 0;
          if (s === r + 4) {
            if (p.castle & (us ? 4 : 1) && !b[r + 5] && !b[r + 6] && b[r + 7] === (R | c) &&
              !attacked(p, r + 4, us ^ 1) && !attacked(p, r + 5, us ^ 1)) out.push(mk(s, r + 6, 0, CASTLE));
            if (p.castle & (us ? 8 : 2) && !b[r + 3] && !b[r + 2] && !b[r + 1] && b[r] === (R | c) &&
              !attacked(p, r + 4, us ^ 1) && !attacked(p, r + 3, us ^ 1)) out.push(mk(s, r + 2, 0, CASTLE));
          }
        }
        continue;
      }
      for (let i = t === R ? 4 : 0, e = t === B ? 4 : 8; i < e; i++) {
        const v = ALL[i];
        for (let q = s + v; !(q & 0x88); q += v) {
          const y = b[q];
          if (y) { if (y >> 3 !== us) out.push(mk(s, q)); break; }
          if (!caps) out.push(mk(s, q));
        }
      }
    }
    return out;
  }

  const CR = new Uint8Array(128).fill(15);
  CR[4] = 12; CR[0] = 13; CR[7] = 14; CR[116] = 3; CR[112] = 7; CR[119] = 11;

  /* Plays a pseudo-legal move. Returns false, and takes it back, if it leaves the king in check. */
  function make(p, m) {
    const b = p.b, f = m & 127, t = (m >> 7) & 127, pr = (m >> 14) & 7, g = m >> 17, us = p.turn, x = b[f];
    let cap = b[t], cs = t;
    if (g & EP) { cs = us ? t + 16 : t - 16; cap = b[cs]; }
    p.stack.push(m, cap, p.castle, p.ep, p.half, p.h1, p.h2);
    let a = p.h1, z = p.h2;
    if (p.ep >= 0) { a ^= E1[p.ep]; z ^= E2[p.ep]; }
    a ^= C1[p.castle]; z ^= C2[p.castle];
    if (cap) { b[cs] = 0; a ^= Z1[cap * 128 + cs]; z ^= Z2[cap * 128 + cs]; }
    b[f] = 0; a ^= Z1[x * 128 + f]; z ^= Z2[x * 128 + f];
    const y = pr ? pr | (us << 3) : x;
    b[t] = y; a ^= Z1[y * 128 + t]; z ^= Z2[y * 128 + t];
    if ((x & 7) === K) {
      p.kings[us] = t;
      if (g & CASTLE) {
        const rf = t > f ? t + 1 : t - 2, rt = t > f ? t - 1 : t + 1, r = b[rf];
        b[rf] = 0; b[rt] = r;
        a ^= Z1[r * 128 + rf] ^ Z1[r * 128 + rt]; z ^= Z2[r * 128 + rf] ^ Z2[r * 128 + rt];
      }
    }
    p.castle &= CR[f] & CR[t];
    a ^= C1[p.castle]; z ^= C2[p.castle];
    p.ep = -1;
    if (g & DOUBLE) {
      const e = (f + t) >> 1, foe = P | ((us ^ 1) << 3);
      if ((!((t - 1) & 0x88) && b[t - 1] === foe) || (!((t + 1) & 0x88) && b[t + 1] === foe)) {
        p.ep = e; a ^= E1[e]; z ^= E2[e];
      }
    }
    p.half = cap || (x & 7) === P ? 0 : p.half + 1;
    if (us) p.full++;
    p.turn = us ^ 1;
    p.h1 = a ^ T1; p.h2 = z ^ T2;
    p.keys.push(p.stack[p.stack.length - 2]);
    if (attacked(p, p.kings[us], us ^ 1)) { unmake(p); return false; }
    return true;
  }

  function unmake(p) {
    const s = p.stack, b = p.b;
    p.h2 = s.pop(); p.h1 = s.pop(); p.half = s.pop(); p.ep = s.pop(); p.castle = s.pop();
    const cap = s.pop(), m = s.pop();
    p.keys.pop();
    const f = m & 127, t = (m >> 7) & 127, g = m >> 17, us = p.turn ^ 1;
    p.turn = us;
    if (us) p.full--;
    const x = (m >> 14) & 7 ? P | (us << 3) : b[t];
    b[t] = 0; b[f] = x;
    if (g & EP) b[us ? t + 16 : t - 16] = cap; else b[t] = cap;
    if ((x & 7) === K) {
      p.kings[us] = f;
      if (g & CASTLE) {
        const rf = t > f ? t + 1 : t - 2, rt = t > f ? t - 1 : t + 1;
        b[rf] = b[rt]; b[rt] = 0;
      }
    }
  }

  function legal(p) {
    return generate(p, false, []).filter(m => { if (!make(p, m)) return false; unmake(p); return true; });
  }

  function perft(p, d) {
    if (!d) return 1;
    let n = 0;
    for (const m of generate(p, false, [])) if (make(p, m)) { n += perft(p, d - 1); unmake(p); }
    return n;
  }

  // ---- notation ----------------------------------------------------------
  const uci = m => name(from(m)) + name(to(m)) + (promo(m) ? LETTER[promo(m)] : '');
  const fromUci = (p, u) => legal(p).find(m => uci(m) === u) || 0;

  function san(p, m) {
    const f = from(m), t = to(m), x = typeOf(p.b[f]);
    let s;
    if (flag(m) & CASTLE) s = t > f ? 'O-O' : 'O-O-O';
    else {
      const cap = p.b[t] || flag(m) & EP;
      if (x === P) s = (cap ? 'abcdefgh'[f & 7] + 'x' : '') + name(t) + (promo(m) ? '=' + LETTER[promo(m)].toUpperCase() : '');
      else {
        const twins = legal(p).filter(q => to(q) === t && from(q) !== f && typeOf(p.b[from(q)]) === x);
        let d = '';
        if (twins.length) {
          if (!twins.some(q => (from(q) & 7) === (f & 7))) d = 'abcdefgh'[f & 7];
          else if (!twins.some(q => from(q) >> 4 === f >> 4)) d = '' + ((f >> 4) + 1);
          else d = name(f);
        }
        s = LETTER[x].toUpperCase() + d + (cap ? 'x' : '') + name(t);
      }
    }
    make(p, m);
    if (inCheck(p)) s += legal(p).length ? '+' : '#';
    unmake(p);
    return s;
  }

  const bare = s => String(s).replace(/0/g, 'O').replace(/[+#!?x=\s]|e\.p\./g, '');
  function fromSan(p, s) {
    const w = bare(s), all = legal(p);
    if (!w) return 0;
    let hit = all.find(m => bare(san(p, m)) === w);
    if (!hit && /^[a-h][1-8][a-h][1-8][nbrq]?$/.test(w)) hit = all.find(m => uci(m) === w);
    if (!hit && /^[NBRQK]/.test(w)) { // tolerate extra disambiguation, e.g. Ngf3
      const c = all.filter(m => LETTER[typeOf(p.b[from(m)])].toUpperCase() === w[0] && name(to(m)) === w.slice(-2) &&
        [...w.slice(1, -2)].every(ch => name(from(m)).includes(ch)));
      if (c.length === 1) hit = c[0];
    }
    return hit || 0;
  }

  // ---- evaluation --------------------------------------------------------
  // Piece-square tables, a8 first, for middlegame and endgame.
  const PST = {
    1: [[0,0,0,0,0,0,0,0,98,134,61,95,68,126,34,-11,-6,7,26,31,65,56,25,-20,-14,13,6,21,23,12,17,-23,-27,-2,-5,12,17,6,10,-25,-26,-4,-4,-10,3,3,33,-12,-35,-1,-20,-23,-15,24,38,-22,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,178,173,158,134,147,132,165,187,94,100,85,67,56,53,82,84,32,24,13,5,-2,4,17,17,13,9,-3,-7,-7,-8,3,-1,4,7,-6,1,0,-5,-1,-8,13,8,8,10,13,0,2,-7,0,0,0,0,0,0,0,0]],
    2: [[-167,-89,-34,-49,61,-97,-15,-107,-73,-41,72,36,23,62,7,-17,-47,60,37,65,84,129,73,44,-9,17,19,53,37,69,18,22,-13,4,16,13,28,19,21,-8,-23,-9,12,10,19,17,25,-16,-29,-53,-12,-3,-1,18,-14,-19,-105,-21,-58,-33,-17,-28,-19,-23],
      [-58,-38,-13,-28,-31,-27,-63,-99,-25,-8,-25,-2,-9,-25,-24,-52,-24,-20,10,9,-1,-9,-19,-41,-17,3,22,22,22,11,8,-18,-18,-6,16,25,16,17,4,-18,-23,-3,-1,15,10,-3,-20,-22,-42,-20,-10,-5,-2,-20,-23,-44,-29,-51,-23,-15,-22,-18,-50,-64]],
    3: [[-29,4,-82,-37,-25,-42,7,-8,-26,16,-18,-13,30,59,18,-47,-16,37,43,40,35,50,37,-2,-4,5,19,50,37,37,7,-2,-6,13,13,26,34,12,10,4,0,15,15,15,14,27,18,10,4,15,16,0,7,21,33,1,-33,-3,-14,-21,-13,-12,-39,-21],
      [-14,-21,-11,-8,-7,-9,-17,-24,-8,-4,7,-12,-3,-13,-4,-14,2,-8,0,-1,-2,6,0,4,-3,9,12,9,14,10,3,2,-6,3,13,19,7,10,-3,-9,-12,-3,8,10,13,3,-7,-15,-14,-18,-7,-1,4,-9,-15,-27,-23,-9,-23,-5,-9,-16,-5,-17]],
    4: [[32,42,32,51,63,9,31,43,27,32,58,62,80,67,26,44,-5,19,26,36,17,45,61,16,-24,-11,7,26,24,35,-8,-20,-36,-26,-12,-1,9,-7,6,-23,-45,-25,-16,-17,3,0,-5,-33,-44,-16,-20,-9,-1,11,-6,-71,-19,-13,1,17,16,7,-37,-26],
      [13,10,18,15,12,12,8,5,11,13,13,11,-3,3,8,3,7,7,7,5,4,-3,-5,-3,4,3,13,1,2,1,-1,2,3,5,8,4,-5,-6,-8,-11,-4,0,-5,-1,-7,-12,-8,-16,-6,-6,0,2,-9,-9,-11,-3,-9,2,3,-1,-5,-13,4,-20]],
    5: [[-28,0,29,12,59,44,43,45,-24,-39,-5,1,-16,57,28,54,-13,-17,7,8,29,56,47,57,-27,-27,-16,-16,-1,17,-2,1,-9,-26,-9,-10,-2,-4,3,-3,-14,2,-11,-2,-5,2,14,5,-35,-8,11,2,8,15,-3,1,-1,-18,-9,10,-15,-25,-31,-50],
      [-9,22,22,27,27,19,10,20,-17,20,32,41,58,25,30,0,-20,6,9,49,47,35,19,9,3,22,24,45,57,40,57,36,-18,28,19,47,31,34,39,23,-16,-27,15,6,9,17,10,5,-22,-23,-30,-16,-16,-23,-36,-32,-33,-28,-22,-43,-5,-32,-20,-41]],
    6: [[-65,23,16,-15,-56,-34,2,13,29,-1,-20,-7,-8,-4,-38,-29,-9,24,2,-16,-20,6,22,-22,-17,-20,-12,-27,-30,-25,-14,-36,-49,-1,-27,-39,-46,-44,-33,-51,-14,-14,-22,-46,-44,-30,-15,-27,1,7,-8,-64,-43,-16,9,8,-15,36,12,-54,8,-28,24,14],
      [-74,-35,-18,-18,-11,15,4,-17,-12,17,14,17,17,38,23,11,10,17,23,15,20,45,44,13,-8,22,24,27,26,33,26,3,-18,-4,21,24,27,23,9,-11,-19,-3,11,21,23,16,7,-9,-27,-11,4,13,14,4,-5,-17,-53,-34,-21,-11,-28,-14,-24,-43]]
  };
  const MG = [0, 82, 337, 365, 477, 1025, 0], EG = [0, 104, 291, 307, 512, 936, 0], PH = [0, 0, 1, 1, 2, 4, 0];
  const mgT = [], egT = [];
  for (let t = 1; t < 7; t++) for (let c = 0; c < 2; c++) {
    const m = new Int16Array(128), e = new Int16Array(128);
    for (let s = 0; s < 128; s++) if (!(s & 0x88)) {
      const i = (c ? s >> 4 : 7 - (s >> 4)) * 8 + (s & 7);
      m[s] = MG[t] + PST[t][0][i]; e[s] = EG[t] + PST[t][1][i];
    }
    mgT[t | c << 3] = m; egT[t | c << 3] = e;
  }
  const PASSED = [0, 8, 14, 28, 52, 92, 150, 0];
  const files = [new Int8Array(10), new Int8Array(10)], lead = [new Int8Array(10), new Int8Array(10)];

  function evaluate(p) {
    const b = p.b;
    let mg = 0, eg = 0, ph = 0, bishops = [0, 0], heavy = [0, 0], pawns = [0, 0];
    files[0].fill(0); files[1].fill(0); lead[0].fill(7); lead[1].fill(0);
    // lead[c][f]: rearmost pawn of colour c on file f (as a rank), used to spot passed pawns.
    for (let s = 0; s < 120; s++) {
      if (s & 0x88) { s += 7; continue; }
      const x = b[s];
      if (x === P) { const f = (s & 7) + 1; files[0][f]++; pawns[0]++; if (s >> 4 < lead[0][f]) lead[0][f] = s >> 4; }
      else if (x === (P | 8)) { const f = (s & 7) + 1; files[1][f]++; pawns[1]++; if (s >> 4 > lead[1][f]) lead[1][f] = s >> 4; }
    }
    for (let s = 0; s < 120; s++) {
      if (s & 0x88) { s += 7; continue; }
      const x = b[s];
      if (!x) continue;
      const c = x >> 3, t = x & 7, g = c ? -1 : 1, f = (s & 7) + 1, r = s >> 4;
      let m = mgT[x][s], e = egT[x][s];
      ph += PH[t];
      if (t === P) {
        if (files[c][f] > 1) { m -= 6; e -= 12; }
        if (!files[c][f - 1] && !files[c][f + 1]) { m -= 10; e -= 12; }
        const o = c ^ 1;
        const free = c ? lead[0][f] >= r && lead[0][f - 1] >= r && lead[0][f + 1] >= r
          : lead[1][f] <= r && lead[1][f - 1] <= r && lead[1][f + 1] <= r;
        const none = !files[o][f] || (c ? lead[0][f] > r : lead[1][f] < r);
        if (free && none) {
          const adv = c ? 7 - r : r, stop = c ? s - 16 : s + 16;
          m += PASSED[adv] >> 1; e += PASSED[adv];
          if (!b[stop]) e += adv * 4;
          const own = dist(p.kings[c], stop), foe = dist(p.kings[o], stop);
          if (adv > 2) e += (foe * 5 - own * 2) * (adv - 2);
        }
      } else if (t === N) heavy[c] += 3;
      else if (t === B) { bishops[c]++; heavy[c] += 3; const k = reach(b, s, 0, 4); m += (k - 6) * 4; e += (k - 6) * 4; }
      else if (t === R) {
        heavy[c] += 5;
        const k = reach(b, s, 4, 8); m += (k - 7) * 2; e += (k - 7) * 4;
        if (!files[c][f]) { m += files[c ^ 1][f] ? 12 : 26; e += 8; }
      } else if (t === Q) { heavy[c] += 9; const k = reach(b, s, 0, 8); m += k - 13; e += (k - 13) * 2; }
      else {
        const up = c ? -16 : 16;
        let shield = 0;
        if (f - 1 < 3 || f - 1 > 4) for (let k = -1; k < 2; k++) {
          const a = s + up + k;
          if (a & 0x88) continue;
          if (b[a] === (P | c << 3)) shield += 12; else if (!((a + up) & 0x88) && b[a + up] === (P | c << 3)) shield += 5;
          if (!files[c][f + k]) shield -= 14;
        }
        m += shield;
        let heat = 0, n = 0;
        for (let i = 0; i < 8; i++) { const a = s + ALL[i]; if (!(a & 0x88) && attacked(p, a, c ^ 1)) { n++; } }
        heat = n * n * 2;
        m -= heat;
      }
      mg += g * m; eg += g * e;
    }
    if (bishops[0] > 1) { mg += 25; eg += 40; }
    if (bishops[1] > 1) { mg -= 25; eg -= 40; }
    ph = Math.min(24, ph);
    if (!ph && pawns[0] + pawns[1] === 1) {
      const c = pawns[0] ? 0 : 1;
      if (!onePawnWins(p, c)) return 0;
    }
    let v = (mg * ph + eg * (24 - ph)) / 24;
    const w = v > 0 ? 0 : 1, l = w ^ 1;
    if (!pawns[w] && heavy[w] < 5) v = 0; // a lone minor piece cannot win
    else if (!pawns[l] && !heavy[l] && heavy[w] >= 5) { // drive the bare king to the edge
      const k = p.kings[l], cf = Math.max(3 - (k & 7), (k & 7) - 4), cr = Math.max(3 - (k >> 4), (k >> 4) - 4);
      v += (w ? -1 : 1) * ((cf + cr) * 18 + (14 - manh(p.kings[0], p.kings[1])) * 8);
    } else if (!pawns[w] && heavy[w] - heavy[l] < 4) v /= 4;
    v = Math.round(v);
    return (p.turn ? -v : v) + 10;
  }

  /*
   * King and pawn against king, solved exactly by working backwards from
   * promotion. Built on first use. Index: stronger side to move, pawn, kings.
   */
  let kpk = null;
  function buildKpk() {
    const at = (t, w, k, q) => ((t * 64 + w) * 64 + k) * 64 + q; // t: 0 = strong side moves; squares 0-63
    const win = new Uint8Array(2 * 64 * 64 * 64);
    const near = (a, b) => Math.max(Math.abs((a & 7) - (b & 7)), Math.abs((a >> 3) - (b >> 3)));
    const steps = Array.from({ length: 64 }, (_, a) => Array.from({ length: 64 }, (_, b) => b).filter(b => b !== a && near(a, b) === 1));
    const hits = (q, s) => (s >> 3) === (q >> 3) + 1 && Math.abs((s & 7) - (q & 7)) === 1;
    let changed = true;
    while (changed) {
      changed = false;
      for (let q = 55; q > 7; q--) for (let w = 0; w < 64; w++) for (let k = 0; k < 64; k++) {
        if (w === k || w === q || k === q || near(w, k) < 2) continue;
        const a = at(0, w, k, q), b = at(1, w, k, q);
        if (!win[a] && !hits(q, k)) {
          let ok = steps[w].some(x => x !== q && near(x, k) > 1 && win[at(1, x, k, q)]);
          const u = q + 8;
          if (!ok && u !== w && u !== k) {
            if (u > 55) ok = near(k, u) > 1 || near(w, u) < 2;
            else ok = !!win[at(1, w, k, u)] || (q < 16 && u + 8 !== w && u + 8 !== k && !!win[at(1, w, k, u + 8)]);
          }
          if (ok) { win[a] = 1; changed = true; }
        }
        if (!win[b]) {
          let moves = 0, held = false;
          for (const x of steps[k]) {
            if (near(x, w) < 2 || hits(q, x)) continue;
            moves++;
            if (x === q || !win[at(0, w, x, q)]) { held = true; break; }
          }
          if (!held && (moves || hits(q, k))) { win[b] = 1; changed = true; }
        }
      }
    }
    return { win, at };
  }
  function onePawnWins(p, c) {
    kpk = kpk || buildKpk();
    let q = 0;
    for (let s = 0; s < 120; s++) if (!(s & 0x88) && (p.b[s] & 7) === P) q = s;
    const f = s => (c ? 7 - (s >> 4) : s >> 4) * 8 + (s & 7);
    return !!kpk.win[kpk.at(p.turn === c ? 0 : 1, f(p.kings[c]), f(p.kings[c ^ 1]), f(q))];
  }
  const dist = (a, b) => Math.max(Math.abs((a & 7) - (b & 7)), Math.abs((a >> 4) - (b >> 4)));
  const manh = (a, b) => Math.abs((a & 7) - (b & 7)) + Math.abs((a >> 4) - (b >> 4));
  function reach(b, s, i, e) {
    let n = 0;
    for (; i < e; i++) for (let q = s + ALL[i]; !(q & 0x88); q += ALL[i]) { n++; if (b[q]) break; }
    return n;
  }

  // ---- search ------------------------------------------------------------
  const TTN = 1 << 18;
  const tKey = new Int32Array(TTN), tMove = new Int32Array(TTN), tScore = new Int16Array(TTN), tMeta = new Int16Array(TTN);
  const killers = new Int32Array(256), hist = new Int32Array(16 * 128);
  let nodes, stopAt, stopped, basePly;
  const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

  function order(p, list, first, ply) {
    const b = p.b, sc = list.map(m => {
      if (m === first) return 1e9;
      const cap = b[(m >> 7) & 127];
      if (cap) return 1e7 + VALUE[cap & 7] * 16 - VALUE[b[m & 127] & 7] / 8;
      if ((m >> 14) & 7) return 9e6 + ((m >> 14) & 7);
      if (m === killers[ply * 2]) return 8e6;
      if (m === killers[ply * 2 + 1]) return 7e6;
      return hist[b[m & 127] * 128 + ((m >> 7) & 127)];
    });
    const idx = list.map((_, i) => i).sort((x, y) => sc[y] - sc[x]);
    return idx.map(i => list[i]);
  }

  function repeated(p) {
    const k = p.keys;
    for (let i = k.length - 2, n = 0; i >= 0 && n < p.half; i -= 2, n += 2) if (k[i] === p.h1) return true;
    return false;
  }

  function quiesce(p, a, z, ply) {
    if ((++nodes & 1023) === 0 && now() > stopAt) stopped = true;
    if (stopped) return 0;
    const chk = inCheck(p);
    let best = -MATE + ply;
    if (!chk || ply > 60) {
      best = evaluate(p);
      if (best >= z || ply > 60) return best;
      if (best > a) a = best;
    }
    let any = false;
    for (const m of order(p, generate(p, !chk, []), 0, 120)) {
      if (!chk) {
        const cap = p.b[(m >> 7) & 127] & 7, own = p.b[m & 127] & 7;
        if (cap && best + VALUE[cap] + 200 < a && !((m >> 14) & 7)) continue;
        if (cap && VALUE[own] > VALUE[cap] + 50 && see(p, m) < 0) continue;
      }
      if (!make(p, m)) continue;
      any = true;
      const v = -quiesce(p, -z, -a, ply + 1);
      unmake(p);
      if (v > best) { best = v; if (v > a) a = v; if (a >= z) break; }
    }
    if (chk && !any) return -MATE + ply;
    return best;
  }

  function negamax(p, d, a, z, ply, nul) {
    if (ply && (p.half >= 100 || repeated(p))) return 0;
    const chk = inCheck(p);
    if (chk) d++;
    if (d <= 0) return quiesce(p, a, z, ply);
    if ((++nodes & 1023) === 0 && now() > stopAt) stopped = true;
    if (stopped) return 0;
    const i = p.h1 & (TTN - 1);
    let first = 0;
    if (tKey[i] === p.h2) {
      first = tMove[i];
      const td = tMeta[i] >> 2, kind = tMeta[i] & 3;
      let v = tScore[i];
      if (v > MATE - 300) v -= ply; else if (v < 300 - MATE) v += ply;
      if (ply && td >= d && (kind === 1 || (kind === 2 && v >= z) || (kind === 3 && v <= a))) return v;
    }
    const pv = z - a > 1;
    if (ply && !chk && !pv && d < 4 && Math.abs(z) < MATE - 300) { const e = evaluate(p); if (e - 110 * d >= z) return e; }
    if (nul && !chk && !pv && d > 2 && hasPieces(p) && evaluate(p) >= z) {
      p.stack.push(p.ep, p.h1, p.h2);
      if (p.ep >= 0) { p.h1 ^= E1[p.ep]; p.h2 ^= E2[p.ep]; }
      p.ep = -1; p.turn ^= 1; p.h1 ^= T1; p.h2 ^= T2; p.keys.push(0);
      const v = -negamax(p, d - 3, -z, -z + 1, ply + 1, false);
      p.keys.pop(); p.turn ^= 1; p.h2 = p.stack.pop(); p.h1 = p.stack.pop(); p.ep = p.stack.pop();
      if (stopped) return 0;
      if (v >= z) return v > MATE - 300 ? z : v;
    }
    let best = -MATE + ply, bm = 0, n = 0;
    const a0 = a;
    for (const m of order(p, generate(p, false, []), first, ply)) {
      const quiet = !p.b[(m >> 7) & 127] && !((m >> 14) & 7), pc = p.b[m & 127];
      if (!make(p, m)) continue;
      n++;
      let v;
      if (n === 1) v = -negamax(p, d - 1, -z, -a, ply + 1, true);
      else {
        const cut = quiet && !chk && d > 2 && n > 4 && !inCheck(p) ? (n > 12 ? 2 : 1) : 0;
        v = -negamax(p, d - 1 - cut, -a - 1, -a, ply + 1, true);
        if (v > a && cut) v = -negamax(p, d - 1, -a - 1, -a, ply + 1, true);
        if (v > a && v < z) v = -negamax(p, d - 1, -z, -a, ply + 1, true);
      }
      unmake(p);
      if (stopped) return 0;
      if (v > best) {
        best = v; bm = m;
        if (v > a) a = v;
        if (a >= z) {
          if (quiet) {
            if (killers[ply * 2] !== m) { killers[ply * 2 + 1] = killers[ply * 2]; killers[ply * 2] = m; }
            hist[pc * 128 + ((m >> 7) & 127)] += d * d;
          }
          break;
        }
      }
    }
    if (!n) return chk ? -MATE + ply : 0;
    let sv = best;
    if (sv > MATE - 300) sv += ply; else if (sv < 300 - MATE) sv -= ply;
    tKey[i] = p.h2; tMove[i] = bm; tScore[i] = sv; tMeta[i] = d << 2 | (best >= z ? 2 : best <= a0 ? 3 : 1);
    return best;
  }

  function hasPieces(p) {
    const c = p.turn << 3;
    for (let s = 0; s < 120; s++) { if (s & 0x88) { s += 7; continue; } const x = p.b[s]; if (x && (x & 8) === c && (x & 7) > P && (x & 7) < K) return true; }
    return false;
  }

  function line(p, m, max) {
    const out = [], n = [];
    while (m && n.length < max) {
      if (!legal(p).includes(m)) break;
      out.push(san(p, m)); make(p, m); n.push(m);
      if (repeated(p)) break;
      const i = p.h1 & (TTN - 1);
      m = tKey[i] === p.h2 ? tMove[i] : 0;
    }
    while (n.length) { unmake(p); n.pop(); }
    return out;
  }

  /*
   * search(position, { depth, time, multi, only })
   * Returns { lines: [{ uci, san, score, mate, pv }], depth }, best first.
   * Scores are centipawns for the side to move. mate is signed moves-to-mate or null.
   */
  function search(p, o) {
    o = o || {};
    nodes = 0; stopped = false; stopAt = now() + (o.time || 500);
    killers.fill(0); hist.fill(0);
    let root = legal(p);
    if (o.only) root = root.filter(m => o.only.includes(uci(m)));
    const multi = Math.min(o.multi || 1, root.length);
    let done = [], depth = 0;
    root = order(p, root, tKey[p.h1 & (TTN - 1)] === p.h2 ? tMove[p.h1 & (TTN - 1)] : 0, 0);
    for (let d = 1; d <= (o.depth || 30); d++) {
      const cur = [];
      for (const m of root) {
        make(p, m);
        const floor = cur.length >= multi ? cur[multi - 1].score : -MATE;
        let v;
        if (floor === -MATE) v = -negamax(p, d - 1, -MATE, MATE, 1, true);
        else {
          v = -negamax(p, d - 1, -floor - 1, -floor, 1, true);
          if (v > floor && !stopped) v = -negamax(p, d - 1, -MATE, -floor, 1, true);
        }
        unmake(p);
        if (stopped) break;
        if (v > floor || cur.length < multi) {
          cur.push({ m, score: v, pv: [san(p, m), ...(make(p, m), d > 1 ? pvAfter(p, d - 1) : [])] });
          unmake(p);
          cur.sort((x, y) => y.score - x.score);
          cur.length = Math.min(cur.length, multi);
        }
      }
      if (stopped && d > 1) {
        // A deeper best move found before time ran out is still worth having.
        if (cur.length && multi === 1 && cur[0].score > done[0].score) done = cur;
        break;
      }
      if (cur.length) { done = cur; depth = d; }
      root.sort((x, y) => rank(done, x) - rank(done, y));
      if (!root.length || (done[0] && Math.abs(done[0].score) > MATE - 300 && MATE - Math.abs(done[0].score) <= d && multi === 1)) break;
      if (root.length === 1 && d > 5 && !o.only) break;
    }
    return {
      depth, nodes,
      lines: done.map(l => ({
        uci: uci(l.m), san: l.pv[0], score: l.score, pv: l.pv,
        mate: Math.abs(l.score) > MATE - 300 ? Math.sign(l.score) * Math.ceil((MATE - Math.abs(l.score)) / 2) : null
      }))
    };
  }
  const rank = (done, m) => { const i = done.findIndex(x => x.m === m); return i < 0 ? 99 : i; };
  function pvAfter(p, d) {
    const i = p.h1 & (TTN - 1);
    return tKey[i] === p.h2 && tMove[i] ? line(p, tMove[i], Math.min(d, 8)) : [];
  }

  /* Static exchange: material won (centipawns) by playing capture m and trading on that square. */
  function see(p, m) {
    const t = to(m), cap = flag(m) & EP ? P : typeOf(p.b[t]);
    if (!make(p, m)) return -9999;
    const v = VALUE[cap] - exchange(p, t);
    unmake(p);
    return v;
  }
  function exchange(p, t) {
    const own = attackers(p, t, p.turn).sort((x, y) => VALUE[typeOf(p.b[x])] - VALUE[typeOf(p.b[y])]);
    const cap = typeOf(p.b[t]);
    for (const f of own) {
      const last = p.turn ? 0 : 7, m = mk(f, t, typeOf(p.b[f]) === P && t >> 4 === last ? Q : 0);
      if (!make(p, m)) continue;
      const v = VALUE[cap] - exchange(p, t);
      unmake(p);
      return Math.max(0, v);
    }
    return 0;
  }

  /*
   * An opponent's move. Skill: { depth, noise, slip, style, book }.
   * noise: random centipawns added to each candidate. slip: chance of a move chosen without looking ahead.
   * style: 'attack' favours checks, captures and moves near the enemy king; 'solid' favours trades and castling;
   * 'pawns' favours pawn moves; 'tricky' favours checks and captures only.
   */
  function pick(p, s, played) {
    const all = legal(p);
    if (!all.length) return null;
    const rand = s.random || Math.random;
    if (s.book && played) {
      const key = played.join(' '), opts = [];
      for (const l of s.book) { const w = l.split(' '); if (w.slice(0, played.length).join(' ') === key && w[played.length]) opts.push(w[played.length]); }
      const m = opts.length ? fromSan(p, opts[Math.floor(rand() * opts.length)]) : 0;
      if (m) return { uci: uci(m), san: san(p, m) };
    }
    const slip = rand() < (s.slip || 0);
    // A slip judges each move by how it looks, without checking the reply.
    const res = slip ? { lines: all.map(m => { make(p, m); const v = -evaluate(p); unmake(p); return { uci: uci(m), san: san(p, m), score: v }; }) }
      : search(p, { depth: s.depth || 3, time: s.time || 900, multi: 60 });
    const foe = p.kings[p.turn ^ 1];
    let best = null;
    for (const l of res.lines) {
      const m = fromUci(p, l.uci), t = to(m), x = typeOf(p.b[from(m)]), cap = p.b[t];
      let v = l.score;
      if (Math.abs(v) < 20000) {
        v += (rand() + rand() - 1) * (s.noise || 0);
        const chk = /[+#]$/.test(l.san);
        if (s.style === 'attack') v += (chk ? 25 : 0) + (cap ? 10 : 0) + (x > P && x < K ? (7 - dist(t, foe)) * 6 - (7 - dist(from(m), foe)) * 6 : 0);
        if (s.style === 'tricky') v += (chk ? 30 : 0) + (cap ? 18 : 0);
        if (s.style === 'solid') v += (cap ? 14 : 0) + (flag(m) & CASTLE ? 40 : 0);
        if (s.style === 'pawns') v += x === P ? 16 : 0;
      }
      if (!best || v > best.v) best = { v, uci: l.uci, san: l.san };
    }
    if (!best) best = { uci: uci(all[0]), san: san(p, all[0]) };
    return { uci: best.uci, san: best.san };
  }

  /* 'checkmate', 'stalemate', 'material', 'fifty', 'repetition' or null. */
  function ended(p) {
    if (!legal(p).length) return inCheck(p) ? 'checkmate' : 'stalemate';
    if (p.half >= 100) return 'fifty';
    const minor = [];
    let other = false;
    for (let s = 0; s < 128; s++) if (!(s & 0x88)) { const t = typeOf(p.b[s]); if (t === N || t === B) minor.push(t); else if (t && t !== K) other = true; }
    if (!other && minor.length < 2) return 'material';
    let n = 0;
    for (let i = p.keys.length - 2; i >= 0; i -= 2) if (p.keys[i] === p.h1) n++;
    return n >= 2 ? 'repetition' : null;
  }

  function material(p, c) {
    let v = 0;
    for (let s = 0; s < 128; s++) if (!(s & 0x88) && p.b[s] && colorOf(p.b[s]) === c && typeOf(p.b[s]) !== K) v += [0, 1, 3, 3, 5, 9][typeOf(p.b[s])];
    return v;
  }

  return {
    START, VALUE, P, N, B, R, Q, K, EP, CASTLE, MATE, parse, fen, legal, make, unmake, perft, inCheck, attacked, attackers,
    uci, fromUci, san, fromSan, search, see, pick, ended, material, evaluate, onePawnWins, name, square, typeOf, colorOf, from, to, promo, flag, dist
  };
}

/*
 * EnginePool: runs ChessCore in Web Workers so the page never freezes.
 * ask(lane, op, args) resolves with the answer. Each lane is its own worker.
 */
function EnginePool() {
  const lanes = {};
  function serve(core, op, a) {
    const p = core.parse(a.start || a.fen);
    if (a.moves) for (const u of a.moves) { const m = core.fromUci(p, u); if (!m) throw new Error('Illegal move ' + u); core.make(p, m); }
    if (op === 'search') return core.search(p, a);
    if (op === 'pick') return core.pick(p, a.skill, a.played);
    throw new Error('Unknown request');
  }
  function lane(name) {
    if (lanes[name]) return lanes[name];
    const waiting = new Map();
    let id = 0, worker = null, local = null;
    try {
      const src = `const core=(${ChessCore})();const serve=${serve};onmessage=e=>{const{id,op,args}=e.data;try{postMessage({id,ok:serve(core,op,args)})}catch(x){postMessage({id,err:String(x.message||x)})}}`;
      worker = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
      worker.onmessage = e => { const w = waiting.get(e.data.id); waiting.delete(e.data.id); if (w) e.data.err ? w[1](new Error(e.data.err)) : w[0](e.data.ok); };
      worker.onerror = () => { worker = null; for (const [, w] of waiting) w[2](); waiting.clear(); };
    } catch (e) { worker = null; }
    const here = (op, args) => new Promise((ok, no) => setTimeout(() => {
      try { local = local || ChessCore(); ok(serve(local, op, { ...args, time: Math.min(args.time || 300, 300) })); } catch (e) { no(e); }
    }, 15));
    return lanes[name] = (op, args) => new Promise((ok, no) => {
      if (!worker) return here(op, args).then(ok, no);
      waiting.set(++id, [ok, no, () => here(op, args).then(ok, no)]);
      worker.postMessage({ id, op, args });
    });
  }
  return { ask: (name, op, args) => lane(name)(op, args) };
}

if (typeof module !== 'undefined') module.exports = { ChessCore };
