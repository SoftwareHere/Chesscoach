/* Rivals, events, titles and badges. Ratings belong to this game and are not official ones. */

/* Playing strength for a rating. See pick() in engine.js for what each number does. */
const LEVELS = [
  [500, { depth: 1, noise: 170, slip: .4 }], [700, { depth: 1, noise: 120, slip: .28 }], [900, { depth: 2, noise: 90, slip: .16 }],
  [1100, { depth: 2, noise: 55, slip: .07 }], [1300, { depth: 3, noise: 40, slip: .035 }], [1500, { depth: 4, noise: 25, slip: .01 }], [1800, { depth: 6, noise: 8, slip: 0 }]
];
function skillFor(rating, style, book) {
  const r = Math.max(500, Math.min(1800, rating));
  let i = 0;
  while (i < LEVELS.length - 2 && r >= LEVELS[i + 1][0]) i++;
  const [a, A] = LEVELS[i], [b, B] = LEVELS[i + 1], k = (r - a) / (b - a), mix = (x, y) => x + (y - x) * k;
  return { depth: k > .5 ? B.depth : A.depth, noise: Math.round(mix(A.noise, B.noise)), slip: mix(A.slip, B.slip), style, book, time: 900 };
}
/* Opponents in lesson games: 1 gentle, 2 steady, 3 exact (endgames). */
const SPARRING = { 1: { name: 'Sparring partner', rating: 850 }, 2: { name: 'Sparring partner', rating: 1050 }, 3: { name: 'Endgame trainer', rating: 1700 } };

const BOOKS = {
  tricky: ['e4 e5 Nf3 Nc6 Bc4 Nd4', 'e4 e5 Bc4 Nc6 Qh5', 'e4 e5 Qh5 Nc6 Bc4', 'd4 e5 dxe5 Nc6', 'e4 e5 Nf3 d6', 'd4 d5 Bf4 c5'],
  solid: ['d4 d5 Nf3 Nf6 e3 e6 Bd3 c5 c3', 'd4 d5 c4 c6 Nf3 Nf6', 'e4 e6 d4 d5 exd5 exd5', 'e4 c6 d4 d5 exd5 cxd5', 'd4 Nf6 Nf3 e6 e3 d5', 'c4 e6 Nf3 d5'],
  pawns: ['c4 e5 Nc3 Nf6 g3 d5', 'f4 d5 Nf3 g6', 'e4 g6 d4 Bg7 Nc3 d6', 'd4 f5 g3 Nf6 Bg2 e6', 'e4 e6 d4 d5 e5 c5 c3', 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6'],
  attack: ['e4 e5 f4 exf4 Nf3 g5', 'e4 e5 Nf3 Nc6 Bc4 Bc5 b4', 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6', 'e4 c5 d4 cxd4 c3', 'd4 Nf6 c4 e5 dxe5 Ng4', 'e4 e5 Nf3 Nc6 d4 exd4 Bc4 Nf6'],
  all: ['e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7', 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Be7', 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6', 'c4 e5 Nc3 Nf6 Nf3 Nc6', 'd4 Nf6 c4 e6 Nc3 Bb4', 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3', 'e4 e6 d4 d5 Nc3 Nf6']
};

const PLAYERS = {
  pip: { name: 'Pip Okafor', rating: 750, style: 'tricky', tag: 'Sets a trap every third move', look: { skin: '#8a5636', hair: '#1f1417', cut: 'puff', top: '#ffd92e', wear: 'hood' } },
  marguerite: { name: 'Marguerite Voss', rating: 900, style: 'solid', tag: 'Trades everything, hurries nothing', look: { skin: '#f0c9b0', hair: '#d9d3d6', cut: 'bun', top: '#3f6f8f', wear: 'collar', glasses: 1 } },
  teo: { name: 'Teo Lindqvist', rating: 1050, style: 'pawns', tag: 'Never met a pawn move to regret', look: { skin: '#f3d2bb', hair: '#c98a3a', cut: 'short', top: '#2f8076', wear: 'jumper', beard: 1 } },
  nadia: { name: 'Nadia Rahimi', rating: 1200, style: 'attack', tag: 'Your king is the plan', look: { skin: '#c98f67', hair: '#2a1216', cut: 'long', top: '#e2543f', wear: 'jacket' } },
  quill: { name: 'Bartholomew Quill', rating: 1350, style: 'solid', tag: 'Has seen your opening before', look: { skin: '#5f3a27', hair: '#8d8a92', cut: 'bald', top: '#4a3f73', wear: 'bow', glasses: 1, beard: 1 } },
  ilse: { name: 'Ilse Dragan', rating: 1500, style: 'all', tag: 'Reigning champion, four years running', look: { skin: '#f2cdb9', hair: '#6e1431', cut: 'bob', top: '#241019', wear: 'jacket' } },
  a1: { name: 'Jonah Pell', rating: 620, style: 'attack', look: { skin: '#eebd9b', hair: '#7a4a2a', cut: 'short', top: '#5a7fb0', wear: 'hood' } },
  a2: { name: 'Wren Abara', rating: 680, style: 'solid', look: { skin: '#74452c', hair: '#23161a', cut: 'bun', top: '#d56a8a', wear: 'jumper' } },
  b1: { name: 'Cass Moreau', rating: 780, style: 'pawns', look: { skin: '#d9a47e', hair: '#3a2220', cut: 'bob', top: '#7d9a4c', wear: 'collar' } },
  b2: { name: 'Otto Brandt', rating: 840, style: 'attack', look: { skin: '#f3d0bd', hair: '#b9b4b8', cut: 'bald', top: '#8a5a34', wear: 'jumper', beard: 1 } },
  c1: { name: 'Suri Nakamura', rating: 920, style: 'tricky', look: { skin: '#efc7a4', hair: '#1a1518', cut: 'long', top: '#7f5bb0', wear: 'hood' } },
  c2: { name: 'Dov Ashkenaz', rating: 980, style: 'solid', look: { skin: '#e7b996', hair: '#50352a', cut: 'puff', top: '#3b5a49', wear: 'collar', glasses: 1 } },
  d1: { name: 'Marisol Vega', rating: 1080, style: 'attack', look: { skin: '#c48a5f', hair: '#2b181a', cut: 'puff', top: '#d8862f', wear: 'jacket' } },
  d2: { name: 'Finn Gallagher', rating: 1130, style: 'pawns', look: { skin: '#f6d9c8', hair: '#c2542b', cut: 'short', top: '#345d8c', wear: 'jumper', beard: 1 } },
  e1: { name: 'Priya Raman', rating: 1230, style: 'all', look: { skin: '#a56b45', hair: '#1c1114', cut: 'bun', top: '#b23a62', wear: 'collar' } },
  e2: { name: 'Anton Weiss', rating: 1290, style: 'solid', look: { skin: '#eec6ab', hair: '#77706f', cut: 'short', top: '#50565f', wear: 'bow', glasses: 1 } },
  f1: { name: 'Lena Farkas', rating: 1380, style: 'attack', look: { skin: '#f0cbb3', hair: '#e0c27a', cut: 'long', top: '#2f6f86', wear: 'jacket' } },
  f2: { name: 'Samuel Adeyemi', rating: 1430, style: 'all', look: { skin: '#4f3022', hair: '#17100f', cut: 'short', top: '#c9a227', wear: 'collar' } }
};
for (const id in PLAYERS) PLAYERS[id].id = id;

const EVENTS = [
  { id: 'cafe', name: 'Corner Café Quickplay', needs: 1, field: ['a1', 'a2', 'pip'] },
  { id: 'library', name: 'Library League', needs: 4, field: ['b1', 'b2', 'marguerite'] },
  { id: 'harbour', name: 'Harbour Open', needs: 8, field: ['c1', 'c2', 'teo'] },
  { id: 'clocktower', name: 'Clocktower Cup', needs: 12, field: ['d1', 'd2', 'nadia'] },
  { id: 'regional', name: 'Regional Final', needs: 16, field: ['e1', 'e2', 'quill'] },
  { id: 'championship', name: 'The Championship', needs: 20, field: ['f1', 'f2', 'ilse'] }
];
const MEDALS = ['', 'Bronze', 'Silver', 'Gold'];
const TITLES = [[0, 'Newcomer'], [850, 'Club player'], [950, 'Board three'], [1050, 'Board two'], [1150, 'Board one'], [1250, 'Team captain'], [1350, 'Title contender'], [1450, 'Champion class']];
const titleFor = r => TITLES.filter(t => r >= t[0]).pop()[1];

function eventOpen(store, i) {
  const e = EVENTS[i], done = store.list('lesson').filter(l => l.stars && !l.extra).length, prev = i ? EVENTS[i - 1] : null;
  const medal = !prev || (store.get('event', prev.id) || {}).medal > 0;
  return { open: done >= e.needs && medal, lessons: Math.max(0, e.needs - done), prev: medal ? null : prev };
}

/* A small repeatable random number generator, so the other boards keep their results. */
const seeded = n => () => { n = (n + 0x6D2B79F5) | 0; let t = Math.imul(n ^ n >>> 15, 1 | n); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

/*
 * The wall chart: four players, three rounds, you meet field[0], [1], [2] in turn.
 * results: your scores so far ([1, .5, 0]). Other boards are shown once a round is over.
 */
function chart(event, results, seed) {
  const rnd = seeded(seed), ids = ['you', ...event.field], n = results.length;
  const cell = Object.fromEntries(ids.map(a => [a, {}]));
  const set = (a, b, s) => { cell[a][b] = s; cell[b][a] = 1 - s; };
  const others = [[2, 3], [1, 3], [1, 2]].map(([a, b]) => {
    const A = PLAYERS[ids[a]], B = PLAYERS[ids[b]], e = 1 / (1 + 10 ** ((B.rating - A.rating) / 400)), x = rnd();
    return [ids[a], ids[b], x < .24 ? .5 : (x - .24) / .76 < e ? 1 : 0];
  });
  for (let i = 0; i < n; i++) { set('you', event.field[i], results[i]); set(...others[i]); }
  const rows = ids.map(id => ({ id, cell: cell[id], pts: Object.values(cell[id]).reduce((a, b) => a + b, 0) })).sort((a, b) => b.pts - a.pts || (a.id === 'you' ? -1 : b.id === 'you' ? 1 : 0));
  const me = rows.find(r => r.id === 'you').pts, place = 1 + rows.filter(r => r.pts > me).length;
  return { rows, place, done: n === 3, medal: n === 3 && me > 0 && place < 4 ? 4 - place : 0 };
}

const BADGES = [
  { id: 'first', name: 'First lesson', text: 'Finish a lesson', test: s => s.lessons >= 1 },
  { id: 'three', name: 'Full marks', text: 'Get 3 stars in a lesson', test: s => s.best >= 3 },
  { id: 'camp', name: 'Camp complete', text: 'Finish every lesson in one guide', test: s => s.camps >= 1 },
  { id: 'camps', name: 'Well rounded', text: 'Finish all six guides', test: s => s.camps >= 6 },
  { id: 'perfect', name: 'Star pupil', text: 'Collect 40 stars', test: s => s.stars >= 40 },
  { id: 'win', name: 'On the board', text: 'Win a rated game', test: s => s.wins >= 1 },
  { id: 'medal', name: 'Podium', text: 'Win a medal at an event', test: s => s.medals >= 1 },
  { id: 'gold', name: 'Top table', text: 'Win a gold medal', test: s => s.golds >= 1 },
  { id: 'upset', name: 'Upset', text: 'Beat someone rated 150 points above you', test: s => s.upset },
  { id: 'clean', name: 'Clean sheet', text: 'Win a rated game without a mistake', test: s => s.clean },
  { id: 'streak', name: 'Seven in a row', text: 'Solve the daily puzzle 7 days running', test: s => s.streak >= 7 },
  { id: 'fix', name: 'Lesson learned', text: 'Solve 5 puzzles made from your own mistakes', test: s => s.fixed >= 5 },
  { id: 'r1000', name: 'Four figures', text: 'Reach a rating of 1000', test: s => s.rating >= 1000 },
  { id: 'champ', name: 'Champion', text: 'Win The Championship', test: s => s.champ }
];
function summary(store, guides, today) {
  const L = store.list('lesson').filter(l => l.stars), G = store.list('game').filter(g => g.rated), E = store.list('event'), ids = new Set(L.map(l => l.id));
  return {
    lessons: L.filter(l => !l.extra).length, stars: L.filter(l => !l.extra).reduce((n, l) => n + l.stars, 0), best: Math.max(0, ...L.map(l => l.stars)),
    camps: guides.filter(g => g.lessons.every(l => ids.has(l.id))).length, games: G.length, wins: G.filter(g => g.result === 'win').length,
    medals: E.filter(e => e.medal).length, golds: E.filter(e => e.medal === 3).length, champ: E.some(e => e.id === 'championship' && e.medal === 3),
    upset: G.some(g => g.result === 'win' && g.opp - g.me >= 150), clean: G.some(g => g.result === 'win' && g.errors === 0),
    streak: store.streak(today), fixed: store.list('puzzle').filter(p => p.done && p.own).length, rating: store.rating(), xp: store.xp()
  };
}

/* A flat portrait. */
function face(o) {
  const hairBack = { long: '<path d="M22 44c-4 20-4 34-2 44h60c2-10 2-24-2-44z"/>', bob: '<path d="M22 42c-3 14-3 24-1 31h58c2-7 2-17-1-31z"/>', puff: '<circle cx="50" cy="36" r="31"/>' }[o.cut] || '';
  const hairTop = {
    long: '<path d="M23 48c-3-22 9-34 27-34s30 12 27 34c-6-10-12-16-20-18-8 6-22 9-34 18z"/>',
    bob: '<path d="M23 50c-3-24 9-35 27-35s30 11 27 35c-3-9-5-14-9-17-11 3-25 3-36 0-4 3-6 8-9 17z"/>',
    short: '<path d="M25 42c-2-18 9-27 25-27s27 9 25 27c-3-6-5-9-8-11-10 4-24 4-34 0-3 2-5 5-8 11z"/>',
    bun: '<circle cx="50" cy="12" r="9"/><path d="M25 43c-2-18 9-27 25-27s27 9 25 27c-5-9-13-14-25-14s-20 5-25 14z"/>',
    puff: '<path d="M25 44c-1-20 10-28 25-28s26 8 25 28c-4-8-13-13-25-13s-21 5-25 13z"/>', bald: '<path d="M25 50c-3-5-3-10-1-15 2 4 3 9 3 15zM75 50c3-5 3-10 1-15-2 4-3 9-3 15z"/>'
  }[o.cut];
  const wear = {
    hood: '<path d="M34 80c4 8 28 8 32 0l6 4c-6 14-38 14-44 0z" fill="#0002"/>', collar: '<path d="M38 77l12 12 12-12 5 6-12 13-5-5-5 5-12-13z" fill="#fff"/>',
    jumper: '<path d="M37 78c5 7 21 7 26 0l3 4c-6 10-26 10-32 0z" fill="#0003"/>', jacket: '<path d="M40 78l10 22 10-22 4 3-9 19H45l-9-19z" fill="#fff"/><path d="M36 80l10 20H30zM64 80l-10 20h16z" fill="#0003"/>',
    bow: '<path d="M38 77l12 12 12-12 4 5-10 18H44L34 82z" fill="#fff"/><path d="M50 90l-9-5v10zM50 90l9-5v10z" fill="#c22f4e"/>'
  }[o.wear];
  return `<svg class="face" viewBox="0 0 100 100" aria-hidden="true"><g fill="${o.hair}">${hairBack}</g><path d="M12 100c1-14 13-20 26-22h24c13 2 25 8 26 22z" fill="${o.top}"/><path d="M41 62h18v17c-5 6-13 6-18 0z" fill="${o.skin}"/><path d="M41 68c6 5 12 5 18 0v5c-6 5-12 5-18 0z" fill="#0002"/><path d="M27 42c0-16 9-24 23-24s23 8 23 24c0 17-10 29-23 29S27 59 27 42z" fill="${o.skin}"/>${o.beard ? `<path d="M29 50c3 5 8 6 12 5 5-3 13-3 18 0 4 1 9 0 12-5-1 14-9 24-21 24S30 64 29 50z" fill="${o.hair}"/>` : ''}<g fill="${o.hair}">${hairTop}</g><g fill="#241019"><circle cx="41" cy="46" r="2.4"/><circle cx="59" cy="46" r="2.4"/></g><path d="M44 59c4 3 8 3 12 0" fill="none" stroke="#241019" stroke-width="2" stroke-linecap="round"/>${o.glasses ? '<g fill="#fff3" stroke="#241019" stroke-width="1.8"><circle cx="41" cy="46" r="7.5"/><circle cx="59" cy="46" r="7.5"/><path d="M48.5 45h3M33.5 44l-5-2M66.5 44l5-2" fill="none"/></g>' : ''}${wear}</svg>`;
}
if (typeof module !== 'undefined') module.exports = { LEVELS, skillFor, SPARRING, BOOKS, PLAYERS, EVENTS, chart, eventOpen, titleFor, BADGES, summary };
