/*
 * Saved progress. Everything is a small dated record: store[kind][id].
 * XP, level and rating are worked out from the records, so two copies can be
 * merged without losing anything. A storage adapter can mirror the records
 * elsewhere: { load(): Promise<records>, save(kind, id, record) }.
 */
function makeStore(box) {
  const KEY = 'chesscoach.v1', KINDS = ['lesson', 'game', 'puzzle', 'daily', 'event', 'badge', 'active', 'guide', 'set'];
  const blank = () => Object.fromEntries(KINDS.map(k => [k, {}]));
  let data = blank(), adapter = null, timer = 0;
  const heard = new Set();

  const isObj = x => x && typeof x === 'object' && !Array.isArray(x);
  const clean = raw => {
    const out = blank();
    if (isObj(raw)) for (const k of KINDS) if (isObj(raw[k])) for (const id in raw[k]) if (isObj(raw[k][id]) && Number.isFinite(raw[k][id].t)) out[k][id] = raw[k][id];
    return out;
  };

  function join(kind, a, b) {
    if (!a) return b;
    if (!b) return a;
    const [old, now] = a.t <= b.t ? [a, b] : [b, a];
    if (kind === 'lesson') return { ...old, ...now, stars: Math.max(a.stars || 0, b.stars || 0), xp: Math.max(a.xp || 0, b.xp || 0), plays: Math.max(a.plays || 0, b.plays || 0) };
    if (kind === 'puzzle' || kind === 'daily') return { ...old, ...now, done: !!(a.done || b.done) };
    if (kind === 'event') return { ...old, ...now, medal: Math.max(a.medal || 0, b.medal || 0) };
    if (kind === 'badge') return old;
    return now;
  }

  const flush = () => { clearTimeout(timer); timer = 0; try { box && box.setItem(KEY, JSON.stringify(data)); return true; } catch (e) { return false; } };
  const later = () => { if (!timer) timer = setTimeout(flush, 150); };
  const tell = why => heard.forEach(f => f(why));

  try { data = clean(JSON.parse((box && box.getItem(KEY)) || 'null')); } catch (e) { /* start fresh */ }

  function put(kind, id, rec) {
    const r = { ...rec, t: Date.now() };
    data[kind][id] = r;
    later();
    if (adapter) adapter.save(kind, id, r);
    return r;
  }

  /* Takes in another copy. Returns the records where this copy knew more. */
  function merge(raw) {
    const other = clean(raw), ahead = [];
    let changed = false;
    for (const k of KINDS) for (const id of new Set([...Object.keys(data[k]), ...Object.keys(other[k])])) {
      const mine = data[k][id], theirs = other[k][id], best = join(k, mine, theirs), s = JSON.stringify(best);
      if (s !== JSON.stringify(mine)) { data[k][id] = best; changed = true; }
      if (s !== JSON.stringify(theirs)) ahead.push([k, id, best]);
    }
    if (changed) { later(); tell('merge'); }
    return ahead;
  }

  /* Nothing is written to the adapter until its first read has succeeded. */
  async function use(a) {
    const remote = await a.load();
    const ahead = merge(remote);
    adapter = a;
    for (const [k, id, r] of ahead) a.save(k, id, r);
  }

  const list = kind => Object.entries(data[kind]).filter(([, r]) => !r.gone).map(([id, r]) => ({ id, ...r }));
  const get = (kind, id) => { const r = data[kind][id]; return r && !r.gone ? r : null; };
  const drop = (kind, id) => put(kind, id, { gone: true });

  const START = 800;
  function rating(until) {
    let r = START;
    const track = [r];
    for (const g of list('game').filter(g => g.rated).sort((a, b) => a.t - b.t)) {
      const k = track.length < 10 ? 40 : 24;
      r = Math.max(100, Math.round(r + k * ({ win: 1, draw: .5, loss: 0 }[g.result] - 1 / (1 + 10 ** ((g.opp - r) / 400)))));
      track.push(r);
    }
    return until === 'track' ? track : r;
  }

  const xp = () => list('lesson').reduce((n, l) => n + (l.xp || 0), 0) + list('game').reduce((n, g) => n + (g.xp || 0), 0) +
    list('daily').filter(d => d.done).length * 20 + list('puzzle').filter(p => p.done).length * 5 + list('event').reduce((n, e) => n + [0, 40, 70, 120][e.medal || 0], 0);
  const level = n => Math.floor((1 + Math.sqrt(1 + 8 * n / 100)) / 2);
  const levelAt = l => 50 * l * (l - 1);

  function streak(today) {
    const day = (s, k) => { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + k); return dayKey(d); };
    const done = d => { const r = get('daily', d); return r && r.done; };
    let d = done(today) ? today : day(today, -1), n = 0;
    while (done(d)) { n++; d = day(d, -1); }
    return n;
  }

  return {
    put, get, list, drop, merge, use, rating, xp, level, levelAt, streak, flush,
    on: f => { heard.add(f); return () => heard.delete(f); },
    dump: () => JSON.stringify({ app: 'chesscoach', v: 1, data }),
    restore(text) {
      const x = JSON.parse(text);
      if (!x || x.app !== 'chesscoach' || !isObj(x.data)) throw new Error('This is not a save from this app.');
      for (const [k, id, r] of merge(x.data)) if (adapter) adapter.save(k, id, r);
      flush();
    }
  };
}
const dayKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
if (typeof module !== 'undefined') module.exports = { makeStore, dayKey };
