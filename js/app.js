/*
 * Screens, lessons, games and puzzles.
 *
 * Extension points (App.*):
 *   guideSources   functions returning extra guides, shown after the built-in ones
 *   addMenu({ id, html(), bind(el) })        a card on the Home tab
 *   addScreen(prefix, (rest, el) => void)    a screen for #prefix-rest
 *   addTab({ id, label, icon })              a main tab after Home, for a screen added with addScreen; showTab(id, on)
 *   addPanel({ id, label, mount(el, api) })  a tab beside the board; mount may return a cleanup function
 *   store.use(adapter)                       mirror saved progress elsewhere
 */
const App = {};
{
  const C = ChessCore(), F = Feedback(C), engine = EnginePool();
  let box = null;
  try { box = window.localStorage; box.getItem('x'); } catch (e) { box = null; }
  const store = makeStore(box);
  const view = document.getElementById('view'), toasts = document.getElementById('toasts');
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const today = () => dayKey(new Date());
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  const setting = k => ({ bar: true, sound: true, theme: 'meadow', look: 'auto', name: '', ...(store.get('set', 'main') || {}) })[k];
  const setSetting = (k, v) => { const { t, ...s } = store.get('set', 'main') || {}; store.put('set', 'main', { ...s, [k]: v }); dress(); };

  const STAR = on => `<svg class="star${on ? ' on' : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 6.1 6.7.9-4.9 4.6 1.2 6.7-5.9-3.3-5.9 3.3 1.2-6.7L2.4 9.6l6.7-.9z"/></svg>`;
  const stars = n => `<span class="stars" role="img" aria-label="${plural(n, 'star')} of 3">${[1, 2, 3].map(i => STAR(i <= n)).join('')}</span>`;
  const MEDAL = m => `<svg class="medal m${m}" viewBox="0 0 24 24" role="img" aria-label="${MEDALS[m] || 'No'} medal"><path class="rib" d="M7 2h4l2 7H9zM17 2h-4l-2 7h4z"/><circle cx="12" cy="15.5" r="6"/><path class="pip" d="M9.3 15.5l2 2 3.4-3.8"/></svg>`;
  const TABS = [['home', 'Home'], ['play', 'Play'], ['puzzles', 'Puzzles'], ['trophies', 'Trophies'], ['options', 'Settings']];
  /* Which tab stays lit on the screens inside it. */
  const INSIDE = { event: 'play', friendly: 'play', game: 'play' }, hidden = new Set();
  const tabOf = (head, arg) => { if (head === 'camp') return (guides().find(g => g.id === arg) || {}).tab || 'home'; if (head === 'lesson') { const f = findLesson(arg); return f && f.guide.tab || 'home'; } return INSIDE[head] || head; };
  /* Automatic means the device, or the page around this one if it has set a theme. */
  const root = document.documentElement;
  let around = root.dataset.theme || '';
  const THEMES = [['meadow', 'Meadow', 1], ['claret', 'Claret', 1], ['slate', 'Slate', 2], ['walnut', 'Walnut', 3], ['harbour', 'Harbour', 4], ['print', 'Newsprint', 6]];

  // ---- small things --------------------------------------------------------
  let audio = null;
  function tock(kind) {
    if (!setting('sound')) return;
    try {
      audio = audio || new AudioContext();
      const t = audio.currentTime, play = (f, at, len, vol, type) => { const o = audio.createOscillator(), g = audio.createGain(); o.type = type || 'triangle'; o.frequency.setValueAtTime(f, t + at); o.frequency.exponentialRampToValueAtTime(f * .6, t + at + len); g.gain.setValueAtTime(vol, t + at); g.gain.exponentialRampToValueAtTime(.0001, t + at + len); o.connect(g).connect(audio.destination); o.start(t + at); o.stop(t + at + len); };
      if (kind === 'win') [523, 659, 784].forEach((f, i) => play(f, i * .11, .3, .09, 'sine'));
      else if (kind === 'no') play(150, 0, .18, .12);
      else play(kind === 'cap' ? 190 : 260, 0, .07, .2);
    } catch (e) { /* no sound here */ }
  }
  function toast(title, text, kind) {
    const el = document.createElement('div');
    el.className = 'toast ' + (kind || '');
    el.innerHTML = `<b>${esc(title)}</b><span>${esc(text)}</span>`;
    toasts.append(el);
    setTimeout(() => el.remove(), 5200);
  }
  function dress() {
    const lv = store.level(store.xp()), th = THEMES.find(t => t[0] === setting('theme'));
    document.body.dataset.board = th && th[2] <= lv ? th[0] : 'meadow';
    const look = { day: 'light', night: 'dark' }[setting('look')], want = look || around;
    if ((root.dataset.theme || '') !== want) { if (want) root.dataset.theme = want; else delete root.dataset.theme; }
    document.querySelector('meta[name=theme-color]').content = getComputedStyle(document.body).backgroundColor;
    const xp = store.xp(), a = store.levelAt(lv), b = store.levelAt(lv + 1);
    document.getElementById('lv').textContent = 'Level ' + lv;
    document.getElementById('lvbar').style.width = (xp - a) / (b - a) * 100 + '%';
    document.getElementById('lvchip').title = `${xp - a} of ${b - a} XP to level ${lv + 1}`;
  }
  /* A few leaves by day, fireflies by night. */
  function flutter() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = document.createElement('div'), any = n => Math.random() * n;
    el.className = 'flutter';
    el.innerHTML = Array.from({ length: 18 }, (x, i) => `<i style="left:${any(100)}%;--x:${any(160) - 80}px;--r:${any(500) - 250}deg;--d:${any(1.6)}s;--t:${3.4 + any(2)}s;--k:${i % 4}"><b></b></i>`).join('');
    document.body.append(el);
    setTimeout(() => el.remove(), 7200);
  }
  /* Run a change that earns something, then announce what came of it. */
  function reward(change) {
    const a = store.level(store.xp()), r0 = titleFor(store.rating());
    change();
    const s = summary(store, GUIDES, today()), b = store.level(s.xp), r1 = titleFor(s.rating);
    for (const x of BADGES) if (!store.get('badge', x.id) && x.test(s)) { store.put('badge', x.id, { on: today() }); toast('Badge: ' + x.name, x.text, 'gold'); }
    if (b > a) { const th = THEMES.find(t => t[2] === b); toast('Level ' + b, th ? `New board unlocked: ${th[1]}. Pick it in Settings.` : 'Keep going.', 'gold'); }
    if (r1 !== r0 && s.rating > 800) toast('New title', r1, 'gold');
    dress();
  }

  const guides = () => App.guideSources.flatMap(f => f());
  function findLesson(id) { for (const g of guides()) { const i = g.lessons.findIndex(l => l.id === id); if (i >= 0) return { guide: g, lesson: g.lessons[i], i }; } return null; }
  const startPos = s => {
    if (!s) return C.parse(C.START);
    if (s.includes('/')) return C.parse(s);
    const p = C.parse(C.START);
    for (const x of s.split(' ')) C.make(p, C.fromSan(p, x));
    return p;
  };

  // ---- routing -------------------------------------------------------------
  let leave = null, shown = null, settle = 0;
  const screens = {};
  const go = h => { if (location.hash === '#' + h) route(); else location.hash = h; };
  function route() {
    if (leave) { leave(); leave = null; }
    const here = location.hash.slice(1) || 'home', [first, ...rest] = here.split('-'), arg = rest.join('-');
    const head = first === 'record' ? 'trophies' : first === 'settings' ? 'options' : screens[first] ? first : 'home', fresh = shown !== here, opening = shown === null;
    shown = here;
    view.className = 's-' + head;
    document.body.classList.toggle('atboard', head === 'lesson' || head === 'game');
    leave = screens[head](arg, view) || null;
    const tab = tabOf(head, arg);
    document.querySelectorAll('#nav a').forEach(a => { if (a.dataset.tab === tab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (!fresh) return;
    view.scrollTop = 0;
    if (!opening) view.focus({ preventScroll: true });
    view.classList.add('enter');
    clearTimeout(settle); settle = setTimeout(() => view.classList.remove('enter'), 1100);
  }
  const top = (title, back, more) => `<header class="top">${back ? `<a class="round" href="#${back}" aria-label="Back">${ico('back')}</a>` : ''}<h1>${esc(title)}</h1>${more || ''}</header>`;

  // ---- home ----------------------------------------------------------------
  function nextUp() {
    const A = store.list('active').filter(a => a.on).sort((a, b) => b.t - a.t)[0];
    if (A) {
      if (A.type === 'lesson') { const f = findLesson(A.lesson); if (f) return { href: 'lesson-' + A.lesson, label: 'Continue', what: f.lesson.name }; }
      if (A.type === 'event') return { href: 'game-event', label: 'Continue', what: `Your game against ${A.game.opp.name}` };
      if (A.type === 'friendly') return { href: 'game-friendly', label: 'Continue', what: `Your game against ${A.game.opp.name}` };
    }
    const open = EVENTS.findIndex((e, i) => eventOpen(store, i).open && !(store.get('event', e.id) || {}).medal);
    if (open >= 0) return { href: 'event-' + EVENTS[open].id, label: 'Join in', what: `You are invited to the ${EVENTS[open].name.replace(/^The /, '')}` };
    for (let i = 0; i < 4; i++) for (const g of GUIDES) if (!(store.get('lesson', g.lessons[i].id) || {}).stars) return { href: 'lesson-' + g.lessons[i].id, label: 'Start', what: g.lessons[i].name, from: g.name };
    return { href: 'friendly', label: 'Play a friendly', what: 'Every lesson finished. Time for a relaxed game' };
  }

  function guideCard(g) {
    const done = g.lessons.filter(l => (store.get('lesson', l.id) || {}).stars).length;
    return `<a class="set" href="#camp-${esc(g.id)}">${guideArt(g.id, g.piece)}<span class="cap"><b>${esc(g.name)}</b>
      <span class="dots" role="img" aria-label="${done} of ${g.lessons.length} lessons done">${g.lessons.map(l => `<i class="d${(store.get('lesson', l.id) || {}).stars || 0}"></i>`).join('')}</span></span></a>`;
  }
  /* The last seven days, a paw print for each solved puzzle. */
  function week() {
    const days = Array.from({ length: 7 }, (x, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return d; });
    return `<ul class="week">${days.map((d, i) => { const on = !!(store.get('daily', dayKey(d)) || {}).done; return `<li class="${i === 6 ? 'now' : ''}">${paw(on)}<span aria-hidden="true">${d.toLocaleDateString('en', { weekday: 'narrow' })}</span><span class="sr">${d.toLocaleDateString('en', { weekday: 'long' })}: ${on ? 'solved' : 'not solved'}</span></li>`; }).join('')}</ul>`;
  }
  const levelBits = () => { const xp = store.xp(), lv = store.level(xp), a = store.levelAt(lv), b = store.levelAt(lv + 1); return { lv, part: (xp - a) / (b - a) * 100, left: b - xp }; };

  screens.home = (arg, el) => {
    const up = nextUp(), h = new Date().getHours(), hi = h < 5 || h >= 18 ? 'Good evening' : h < 12 ? 'Good morning' : 'Good afternoon', name = setting('name');
    const z = dailyPuzzle(), solved = !!(store.get('daily', today()) || {}).done, L = levelBits(), n = store.streak(today());
    el.innerHTML = `
      <section class="nook"><div class="hello"><h1>${hi}${name ? `, ${esc(name)}` : ''}</h1><p>${up.from ? `Next up is <b>${esc(up.what)}</b>, from ${esc(up.from)}.` : `${esc(up.what)}.`}</p>
        <a class="btn go" href="#${up.href}">${esc(up.label)}</a></div>${scene()}</section>
      <div class="desk"><section><h2>Your lessons</h2><div class="sets">${GUIDES.map(guideCard).join('')}</div></section>
        <aside class="notes" aria-label="Today">
          <a class="card note pz" href="#puzzles">${miniBoard(z.fen, z.fen.split(' ')[1] === 'b')}<span><b>Today’s puzzle</b><em>${solved ? 'Solved. See you tomorrow' : `${z.fen.split(' ')[1] === 'b' ? 'Black' : 'White'} to move`}</em></span></a>
          <div class="card note"><b>${n ? `${plural(n, 'day')} in a row` : 'A fresh week'}</b>${week()}</div>
          <a class="card note" href="#trophies"><b>Level ${L.lv}</b><span class="fill"><i style="--w:${L.part}%"></i></span><em>${L.left} XP to level ${L.lv + 1}</em></a>
        </aside></div>
      ${App.menus.map(m => `<section class="card menu" id="menu-${m.id}">${m.html()}</section>`).join('')}`;
    App.menus.forEach(m => m.bind && m.bind(document.getElementById('menu-' + m.id)));
    return liven(el.querySelector('.scene'));
  };
  /* Tap the cat and it opens an eye. The scene rests while it is scrolled away. */
  function liven(svg) {
    const c = svg.querySelector('.cat'); let t = 0;
    c.addEventListener('click', () => { c.classList.add('peeking'); clearTimeout(t); t = setTimeout(() => c.classList.remove('peeking'), 1800); });
    const eye = new IntersectionObserver(([e]) => svg.classList.toggle('rest', !e.isIntersecting));
    eye.observe(svg);
    return () => { clearTimeout(t); eye.disconnect(); };
  }

  screens.camp = (id, el) => {
    const g = guides().find(x => x.id === id);
    if (!g) return void go('home');
    const act = store.get('active', 'lesson'), rec = l => store.get('lesson', l.id) || {};
    el.innerHTML = `${top(g.name, g.tab || 'home')}<section class="banner">${guideArt(g.id, g.piece)}<p>${esc(g.about)}</p></section>
      <ol class="trail">${g.lessons.map((l, i) => {
        const n = rec(l).stars, open = i === 0 || g.free || rec(g.lessons[i - 1]).stars || n, live = act && act.on && act.lesson === l.id;
        return `<li class="${open ? n ? 'done' : 'open' : 'shut'}">${i < g.lessons.length - 1 ? '<svg class="step" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0C0 60 100 40 100 100"/></svg>' : ''}<span class="stop" aria-hidden="true">${n ? ico('check') : open ? i + 1 : ico('lock')}</span>
          <div class="card"><div><h2>${esc(l.name)}</h2><p>${esc(l.idea)}</p></div>${n ? stars(n) : ''}${open ? `<a class="btn${n ? ' quiet' : ''}" href="#lesson-${esc(l.id)}">${live ? 'Continue' : n ? 'Play again' : 'Start'}</a>` : '<span class="lock">Opens after the one above</span>'}</div></li>`;
      }).join('')}</ol>`;
  };

  // ---- play ----------------------------------------------------------------
  screens.play = (arg, el) => {
    const live = store.list('active').filter(a => a.on && a.game && a.type !== 'lesson').sort((a, b) => b.t - a.t);
    const met = EVENTS.filter((e, i) => i === 0 || eventOpen(store, i).open).flatMap(e => e.field);
    el.innerHTML = `${top('Play')}
      ${live.map(a => `<a class="card going" href="#game-${a.type}">${face(a.game.opp.look)}<span><b>${esc(a.game.opp.name)} is waiting</b><em>${a.type === 'event' ? esc(EVENTS.find(e => e.id === a.event).name) : 'Friendly game'}, move ${Math.floor(a.game.log.length / 2) + 1}</em></span><i class="btn">Continue</i></a>`).join('')}
      <a class="card friend" href="#friendly"><span class="stack">${met.slice(-3).map(id => face(PLAYERS[id].look)).join('')}</span><span><b>Play a friendly game</b><em>No rating at stake, with hints and takebacks.</em></span>${ico('next')}</a>
      <h2>Events</h2><p class="dim">Three games against three people. Finish lessons to get invited, win a medal to reach the next one.</p>
      <ol class="cards">${EVENTS.map((e, i) => {
        const o = eventOpen(store, i), rec = store.get('event', e.id) || {}, boss = PLAYERS[e.field[2]], run = rec.run;
        const note = !o.open ? (o.lessons ? `${plural(o.lessons, 'more lesson')} to go` : `Win a medal at ${o.prev.name}`) : run && run.results.length < 3 && run.results.length ? `Round ${run.results.length + 1} is next` : rec.medal ? 'Play again' : 'You are invited';
        return `<li class="${o.open ? 'open' : 'shut'}"><a href="#event-${e.id}"><span class="pic">${eventArt(e.id)}${rec.medal ? MEDAL(rec.medal) : ''}</span>${face(boss.look)}<b>${esc(e.name)}</b><span class="host">${esc(boss.name)}, ${boss.rating}</span><em>${o.open ? '' : ico('lock')}${esc(note)}</em></a></li>`;
      }).join('')}</ol>`;
  };

  // ---- events --------------------------------------------------------------
  const mark = v => v === undefined ? '' : v === .5 ? '½' : String(v);
  screens.event = (id, el) => {
    const i = EVENTS.findIndex(e => e.id === id), e = EVENTS[i];
    if (!e) return void go('play');
    const o = eventOpen(store, i);
    let rec = store.get('event', id) || {};
    const run = rec.run || { seed: 1, results: [] }, c = chart(e, run.results, run.seed), act = store.get('active', 'event');
    const live = act && act.on && act.event === id, n = run.results.length;
    const who = x => x === 'you' ? 'You' : PLAYERS[x].name;
    const end = c.done ? (c.medal ? `${MEDALS[c.medal]} medal. You finished ${['', 'first', 'second', 'third'][c.place]}.` : 'No medal this time. Your biggest slips are waiting as puzzles. Come back whenever you like.') : '';
    el.innerHTML = `${top(e.name, 'play')}<section class="banner ev ${o.open ? '' : 'shut'}">${eventArt(id)}<div><p>${!o.open ? (o.lessons ? `Finish ${plural(o.lessons, 'more lesson')} to get your invitation.` : `Win a medal at ${esc(o.prev.name)} first.`) : end || 'Four players, three rounds. The top three win a medal. These games are rated, so there are no hints or takebacks.'}</p>
        ${o.open ? (c.done ? '<button class="btn go" id="again">Play it again</button>' : `<button class="btn go" id="round">${live ? 'Continue' : 'Play'} round ${n + 1} against ${esc(PLAYERS[e.field[n]].name)}</button>`) : ''}</div>${c.medal ? MEDAL(c.medal) : ''}</section>
      <section class="card"><div class="scroll"><table class="chart"><caption>Scores</caption><thead><tr><th scope="col">Player</th><th scope="col">Rating</th>${c.rows.map(r => `<th scope="col" class="n">${esc(r.id === 'you' ? 'You' : who(r.id).split(' ')[0])}</th>`).join('')}<th scope="col" class="n">Points</th></tr></thead>
        <tbody>${c.rows.map(r => `<tr class="${r.id === 'you' ? 'you' : ''}"><th scope="row" class="name"><div>${r.id === 'you' ? catFace('awake') : face(PLAYERS[r.id].look)}<span>${esc(who(r.id))}</span></div></th><td>${r.id === 'you' ? store.rating() : PLAYERS[r.id].rating}</td>${c.rows.map(q => `<td class="n${q.id === r.id ? ' x' : ''}">${q.id === r.id ? '' : mark(r.cell[q.id])}</td>`).join('')}<td class="n pts">${r.pts}</td></tr>`).join('')}</tbody></table></div></section>
      <div class="card boss">${face(PLAYERS[e.field[2]].look)}<p><b>${esc(PLAYERS[e.field[2]].name)}</b><br>${esc(PLAYERS[e.field[2]].tag)}. Waiting for you in round 3.</p></div>`;
    const b = el.querySelector('#round'), a = el.querySelector('#again');
    if (b) b.onclick = () => {
      if (!live) {
        const opp = PLAYERS[e.field[n]], seed = rec.run ? run.seed : 1 + Math.floor(Math.random() * 1e6);
        if (!rec.run) { const { t, ...x } = rec; rec = store.put('event', id, { ...x, run: { seed, results: [] } }); }
        store.put('active', 'event', { on: true, type: 'event', event: id, round: n, game: newGame({ opp, side: (n + seed) % 2 ? 'b' : 'w', rated: true }) });
      }
      go('game-event');
    };
    if (a) a.onclick = () => { const { t, ...x } = rec; store.put('event', id, { ...x, run: { seed: 1 + Math.floor(Math.random() * 1e6), results: [] } }); route(); };
  };

  screens.friendly = (arg, el) => {
    const met = EVENTS.filter((e, i) => i === 0 || eventOpen(store, i).open).flatMap(e => e.field);
    let pick = met[Math.min(2, met.length - 1)], side = 'w';
    const draw = () => {
      el.innerHTML = `${top('Friendly game', 'play')}<p class="dim">Who would you like to sit down with?</p>
        <div class="faces" role="radiogroup" aria-label="Opponent">${met.map(id => `<button class="card" role="radio" aria-checked="${id === pick}" data-id="${id}">${face(PLAYERS[id].look)}<b>${esc(PLAYERS[id].name)}</b><span>${PLAYERS[id].rating}</span></button>`).join('')}</div>
        <div class="row startbar"><div class="seg" role="radiogroup" aria-label="Your colour">${[['w', 'White'], ['b', 'Black']].map(([v, t]) => `<button role="radio" aria-checked="${v === side}" data-side="${v}">${pieceSvg('p', v === 'w')}${t}</button>`).join('')}</div><button class="btn go" id="start">Start the game</button></div>`;
      el.querySelectorAll('[data-id]').forEach(b => b.onclick = () => { pick = b.dataset.id; draw(); el.querySelector(`[data-id="${pick}"]`).focus(); });
      el.querySelectorAll('[data-side]').forEach(b => b.onclick = () => { side = b.dataset.side; draw(); el.querySelector(`[data-side="${side}"]`).focus(); });
      el.querySelector('#start').onclick = () => { store.put('active', 'friendly', { on: true, type: 'friendly', game: newGame({ opp: PLAYERS[pick], side }) }); go('game-friendly'); };
    };
    draw();
  };

  // ---- games ---------------------------------------------------------------
  function newGame({ opp, side, rated, start, goals, target }) {
    return { start: start || C.START, side, rated: !!rated, opp: { name: opp.name, rating: opp.rating, style: opp.style || 'all', look: opp.look || null }, log: [], goals: goals || [], target: target || 0, hints: 0, backs: 0, over: false, result: null, score: null };
  }
  const posAt = (g, n) => { const p = C.parse(g.start); for (const m of g.log.slice(0, n === undefined ? g.log.length : n)) C.make(p, C.fromUci(p, m.uci)); return p; };
  const checkSq = p => C.inCheck(p) ? C.name(p.kings[p.turn]) : null;
  const legalUci = p => C.legal(p).map(C.uci);
  const mineOf = g => g.log.filter(m => m.mine);

  screens.lesson = (id, el) => {
    const f = findLesson(id);
    if (!f) return void go('home');
    let s = store.get('active', 'lesson');
    if (!s || !s.on || s.lesson !== id) s = store.put('active', 'lesson', { on: true, type: 'lesson', lesson: id, phase: 'guided', i: 0, first: 0, helped: {}, begun: false });
    return table(el, 'lesson', JSON.parse(JSON.stringify(s)), f);
  };
  screens.game = (slot, el) => {
    const s = store.get('active', slot);
    if (!s || !s.on) return void go('home');
    return table(el, slot, JSON.parse(JSON.stringify(s)), null);
  };

  /* The playing table: board, side panel, and everything that happens at it. */
  function table(el, slot, S, found) {
    const L = found && found.lesson, off = [];
    let alive = true, ver = 0, browse = null, ahead = null, hint = null, card = { text: '' }, checking = new Set(), auto = 0, review = null;
    const home = L ? 'camp-' + found.guide.id : S.type === 'event' ? 'event-' + S.event : 'play';
    el.innerHTML = `<div class="play"><div class="stage"><div class="head"><a class="round" href="#${esc(home)}" aria-label="Back">${ico('back')}</a><div class="who" id="them"></div></div><div class="bw"><div class="bar" id="bar" role="img"><i></i></div><div id="bd"></div></div><div class="who" id="us"></div></div>
      <aside class="side"><div class="tabs" role="tablist" ${App.panels.length ? '' : 'hidden'}></div><div class="pane" id="p-main"><div class="talk" id="card" aria-live="polite"></div><div id="ctl" class="ctl"></div><div id="goals"></div><div id="moves" class="moves"></div></div></aside></div>`;
    const q = s => el.querySelector(s);
    const board = Board(q('#bd'), { onMove: m => S.phase === 'guided' ? tryGuided(m) : move(m) });
    const save = () => { const { t, ...x } = S; store.put('active', slot, x); };
    const G = () => S.game;
    const later = (f, ms) => { clearTimeout(auto); auto = setTimeout(() => alive && f(), ms); };

    /* What side panels may read and do. */
    const api = {
      get key() { return L ? L.id : slot; }, get log() { return G() ? G().log : []; }, get lesson() { return L; }, get phase() { return S.phase || 'live'; }, get rated() { return !!(S.game && S.game.rated && !S.game.over); }, get review() { return review; },
      get fen() { return S.phase === 'guided' ? C.fen(guidedPos()) : C.fen(posAt(G(), browse === null ? undefined : browse)); },
      get side() { return S.phase === 'guided' ? L.guided.side : G().side; },
      get moves() { return S.phase === 'guided' ? L.guided.moves.slice(0, S.i).map(x => x.m || x) : G().log.slice(0, browse === null ? undefined : browse).map(m => m.san); },
      get start() { return S.phase === 'guided' ? C.fen(startPos(L.guided.start)) : G().start; },
      get question() { const o = S.phase === 'guided' && L.guided.moves[S.i]; return o && o.ask ? o : null; },
      get goals() { return G() ? G().goals.map(g => ({ text: g.text, met: F.goal(g, G()) })) : []; },
      get last() { const m = G() && mineOf(G()).pop(); return m && m.text ? { san: m.san, text: m.text, kind: m.grade.kind } : null; },
      arrows: a => board.arrows(a), analyse: (fen, o) => engine.ask('panel', 'search', { fen, ...o }), core: C, feedback: F, onChange: f => heard.push(f)
    };
    const heard = [], changed = () => heard.forEach(f => f());

    // -- tabs
    if (App.panels.length) {
      const tabs = q('.tabs'), side = q('.side'), all = [{ id: 'main', label: 'Game' }, ...App.panels];
      tabs.innerHTML = all.map((p, i) => `<button role="tab" id="t-${p.id}" aria-controls="p-${p.id}" aria-selected="${!i}">${esc(p.label)}</button>`).join('');
      for (const p of App.panels) { const d = document.createElement('div'); d.className = 'pane'; d.id = 'p-' + p.id; d.hidden = true; side.append(d); const bye = p.mount(d, api); if (bye) off.push(bye); }
      const open = id => all.forEach(p => { q('#t-' + p.id).setAttribute('aria-selected', p.id === id); q('#p-' + p.id).hidden = p.id !== id; });
      all.forEach(p => q('#t-' + p.id).onclick = () => { open(p.id); changed(); });
      api.open = open;
    }

    function say(text, kind, more) { card = { text, kind, ...more }; drawCard(); }
    function drawCard() {
      const c = q('#card');
      c.className = 'talk ' + (card.kind || '');
      const mood = card.mood || (card.kind === 'yes' ? 'happy' : card.kind === 'dim' ? 'sleep' : 'awake');
      c.innerHTML = `${catFace(mood)}${card.head ? `<h2>${esc(card.head)}</h2>` : ''}${card.html || ''}${card.text ? `<p>${esc(card.text)}</p>` : ''}${hint ? hint.map(h => `<p class="tip">${esc(h.text)}</p>`).join('') : ''}<div class="acts">${(card.acts || []).map((a, i) => `<button class="${a.quiet ? 'btn quiet' : 'btn'}" data-i="${i}">${esc(a.label)}</button>`).join('')}</div>`;
      c.querySelectorAll('[data-i]').forEach(b => b.onclick = () => card.acts[b.dataset.i].do());
    }
    const buttons = list => { q('#ctl').innerHTML = list.map((a, i) => `<button class="chip" data-i="${i}" ${a.off ? 'disabled' : ''}>${esc(a.label)}</button>`).join(''); q('#ctl').querySelectorAll('button').forEach(b => b.onclick = () => list[b.dataset.i].do(b)); };
    function people() {
      const g = G(), opp = g ? g.opp : { name: L.guided.title, rating: '' }, you = setting('name') || 'You';
      q('#them').innerHTML = `${opp.look ? face(opp.look) : ''}<b>${esc(opp.name)}</b><span>${esc(opp.rating)}</span><em id="busy"></em>`;
      q('#us').innerHTML = `<b>${esc(you)}</b><span>${g ? store.rating() : ''}</span><em>${g && g.rated ? 'Rated game' : L ? esc(L.name) : 'Friendly'}</em>`;
    }

    // -- guided game
    const item = i => { const x = L.guided.moves[i]; return typeof x === 'string' ? { m: x } : x; };
    function guidedPos() { const p = startPos(L.guided.start); for (let i = 0; i < S.i; i++) C.make(p, C.fromSan(p, item(i).m)); return p; }
    function showGuided(on, still) {
      const p = guidedPos(); let last = null;
      if (S.i) { const b = startPos(L.guided.start); for (let i = 0; i < S.i; i++) { const m = C.fromSan(b, item(i).m); last = C.uci(m); C.make(b, m); } }
      board.show({ fen: C.fen(p), moves: on ? legalUci(p) : [], flip: L.guided.side === 'b', last, check: checkSq(p), still });
      const asks = L.guided.moves.map((x, i) => ({ x, i })).filter(o => o.x.ask), left = L.guided.moves.length;
      q('#goals').innerHTML = `<div class="track" role="img" aria-label="Question ${asks.filter(a => a.i < S.i).length} of ${asks.length} done">${asks.map(a => `<i class="${a.i < S.i ? S.helped[a.i] ? 'got' : 'ace' : a.i === S.i ? 'now' : ''}"></i>`).join('')}</div>`;
      q('#moves').innerHTML = sheet(L.guided.moves.slice(0, S.i).map((x, i) => ({ san: item(i).m })), C.parse(C.fen(startPos(L.guided.start))));
      changed();
      return left;
    }
    function guided() {
      if (!alive) return;
      hint = null; board.mark({}); board.arrows([]);
      buttons([{ label: 'Restart', do: () => { Object.assign(S, { i: 0, first: 0, helped: {}, begun: false }); save(); guided(); } }, { label: 'Skip to the game', do: live }]);
      if (!S.begun) {
        showGuided(false, true);
        return say(L.guided.intro, '', { head: L.guided.title, html: `<p class="idea">${esc(L.idea)}</p>`, acts: [{ label: 'Begin', do: () => { S.begun = true; save(); guided(); } }] });
      }
      if (S.i >= L.guided.moves.length) return guidedEnd();
      const o = item(S.i);
      if (o.ask) { showGuided(true); return ask(o); }
      showGuided(false);
      if (!card.keep) say('Watch the next moves.', 'dim', { mood: 'awake' });
      later(() => { S.i++; save(); const cap = o.m.includes('x'); showGuided(false); tock(cap ? 'cap' : ''); if (o.say) say(o.say, '', { head: o.m, acts: [{ label: 'Continue', do: guided }] }); else guided(); }, 700);
    }
    function ask(o) {
      const p = guidedPos(), m = C.fromSan(p, o.m), f = C.name(C.from(m)), n = hint ? hint.length : 0;
      const tips = [{ text: o.hint }, { text: `Move your ${PIECE_NAME['pnbrqk'[C.typeOf(p.b[C.from(m)]) - 1]]} on ${f}.`, sq: f }, { text: `The move is ${o.m}.`, sq: f, to: C.name(C.to(m)) }];
      say(o.ask, 'ask', { head: 'Your move', acts: n < 3 ? [{ label: n ? 'Another hint' : 'Hint', quiet: true, do: () => { S.helped[S.i] = 1; hint = tips.slice(0, n + 1); const t = tips[n]; if (t.sq) board.mark({ [t.sq]: 'hint' }); if (t.to) board.arrows([{ from: t.sq, to: t.to }]); save(); ask(o); } }] : [] });
    }
    async function tryGuided(u) {
      const o = item(S.i), p = guidedPos(), m = C.fromUci(p, u), san = C.san(p, m), fen = C.fen(p), my = ++ver;
      if (!o.ask) return;
      if (san === o.m) return right(o, '');
      if ((o.also || []).includes(san)) return right(o, `${san} is good too. This game went ${o.m}. `);
      C.make(p, m);
      board.show({ fen: C.fen(p), moves: [], last: u, check: checkSq(p) });
      let why = (o.wrong || {})[san];
      if (!why) {
        if (C.ended(p) === 'checkmate') return right(o, `${san} is mate as well. `);
        say('Checking your move.', 'dim');
        const [a, b] = await Promise.all([engine.ask('coach', 'search', { fen, time: 500 }), engine.ask('panel', 'search', { fen: C.fen(p), time: 500 })]);
        if (!alive || my !== ver) return;
        const best = a.lines[0], reply = b.lines[0], g = F.grade(best.score, reply ? -reply.score : 0);
        if (g.drop < .035) return right(o, `${san} is good too. This game went ${o.m}. `);
        why = F.explain(fen, u, g.drop < .055 ? { ...g, kind: 'inaccuracy' } : g, null, reply);
      } else await wait(550);
      if (!alive || my !== ver) return;
      tock('no'); S.helped[S.i] = 1; save();
      showGuided(true, true); board.mark({ [u.slice(2, 4)]: 'bad' });
      hint = null;
      ask(o); card.head = 'Not quite'; card.html = `<p class="no">${esc(why)}</p>`; card.kind = 'ask miss'; drawCard();
    }
    function right(o, lead) {
      if (!S.helped[S.i]) S.first++;
      S.i++; save(); hint = null;
      showGuided(false); tock(o.m.includes('x') ? 'cap' : '');
      const last = board.state.last; board.mark({ [last.slice(2, 4)]: 'good' }); board.arrows([]);
      say(lead + o.why, 'yes', { head: lead ? o.m : `${o.m}. Correct`, acts: [{ label: 'Continue', do: guided }] });
      q('#card .btn').focus({ preventScroll: true });
    }
    function guidedEnd() {
      const n = L.guided.moves.filter(x => x.ask).length;
      showGuided(false, true); tock('win');
      say('', 'yes', { head: `${S.first} of ${n} found on the first try`, html: `<ul class="pts">${L.points.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`, acts: [{ label: 'Now play it for real', do: live }, { label: 'Again', quiet: true, do: () => { Object.assign(S, { i: 0, first: 0, helped: {}, begun: true }); save(); guided(); } }] });
    }
    function live() {
      clearTimeout(auto); ver++;
      const l = L.live;
      S.phase = 'live';
      S.game = newGame({ opp: l.opp || SPARRING[l.bot] || SPARRING[1], side: l.side, start: C.fen(startPos(l.start)), goals: l.goals, target: l.moves });
      save(); hint = null; board.mark({}); board.arrows([]);
      begin();
    }

    // -- live game
    function sheet(log, p) {
      let n = p.full, w = !p.turn, h = '';
      log.forEach((m, i) => {
        if (w || !i) h += `<span class="no">${n}${w ? '.' : '...'}</span>`;
        const k = m.grade && !(G() && G().rated && !G().over) ? m.grade.kind : '';
        h += G() ? `<button data-n="${i + 1}" class="mv ${k}" ${(browse === null ? log.length : browse) === i + 1 ? 'aria-current="true"' : ''} ${k ? `title="${k}"` : ''}>${esc(m.san)}</button> ` : `<span class="mv">${esc(m.san)}</span> `;
        if (!w) n++; w = !w;
      });
      return h || '<span class="dim">No moves yet</span>';
    }
    function draw(still) {
      const g = G(), n = browse === null ? g.log.length : browse, p = posAt(g, n), mine = (p.turn ? 'b' : 'w') === g.side;
      const last = n ? g.log[n - 1].uci : null;
      board.show({ fen: C.fen(p), moves: browse === null && mine && !g.over ? legalUci(p) : [], flip: g.side === 'b', last, check: checkSq(p), still });
      const m = q('#moves'); m.innerHTML = sheet(g.log, C.parse(g.start));
      m.querySelectorAll('[data-n]').forEach(b => b.onclick = () => peek(+b.dataset.n));
      const cur = m.querySelector('[aria-current]'); if (cur) m.scrollTop = cur.offsetTop - m.clientHeight / 2;
      drawGoals(); drawBar(); controls(); changed();
    }
    function drawBar() {
      const g = G(), bar = q('#bar'), on = setting('bar') && !(g.rated && !g.over) && S.phase !== 'guided';
      bar.hidden = !on;
      if (!on) return;
      const seen = browse === null ? g.score : (mineOf({ log: g.log.slice(0, browse) }).pop() || {}).cp;
      const w = seen === null || seen === undefined ? .5 : g.side === 'w' ? F.win(seen) : 1 - F.win(seen);
      bar.firstElementChild.style.height = w * 100 + '%'; bar.classList.toggle('flip', g.side === 'b');
      bar.setAttribute('aria-label', `Evaluation: White ${Math.round(w * 100)} percent`);
    }
    function drawGoals() {
      const g = G();
      q('#goals').innerHTML = g.goals.length ? `<ul class="goals">${g.goals.map(x => { const v = F.goal(x, g); return `<li class="${v === true ? 'met' : v === false ? 'miss' : ''}"><i aria-hidden="true"></i>${esc(x.text)}<span class="sr">${v === true ? ', done' : v === false ? ', missed' : ''}</span></li>`; }).join('')}</ul>${g.target && !g.over ? `<p class="dim">Move ${Math.min(mineOf(g).length + 1, g.target)} of ${g.target}. You can play on after that.</p>` : ''}` : '';
    }
    function controls() {
      const g = G();
      if (g.over) return buttons([{ label: 'Back one move', do: () => peek((browse === null ? g.log.length : browse) - 1) }, { label: 'Forward', do: () => peek((browse === null ? g.log.length : browse) + 1) }]);
      const mine = (posAt(g).turn ? 'b' : 'w') === g.side && browse === null, sure = (label, f) => ({ label, do: b => { if (b.dataset.sure) f(); else { b.dataset.sure = 1; b.textContent = label + '? Tap again'; setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = label; } }, 3000); } } });
      if (g.rated) return buttons([{ label: 'Offer a draw', off: !mine, do: offer }, sure('Resign', () => finish('loss', 'You resigned.'))]);
      const list = [{ label: 'Hint', off: !mine, do: showHint }, { label: 'Take back', off: !mineOf(g).length, do: takeBack }];
      if (g.target) { if (mineOf(g).length >= g.target) list.push({ label: 'Finish lesson', do: () => finish(null, '') }); else list.push(sure('Restart game', live)); }
      else list.push(sure('Resign', () => finish('loss', 'You resigned.')));
      buttons(list);
    }
    function peek(n) {
      const g = G();
      n = Math.max(0, Math.min(g.log.length, n));
      browse = n === g.log.length ? null : n;
      board.mark({}); board.arrows([]);
      draw();
      const m = n ? g.log[n - 1] : null;
      if (m && m.mine && m.text && !(g.rated && !g.over)) { note(m); }
      else if (browse !== null && !g.over) say('You are looking at an earlier position.', 'dim', { acts: [{ label: 'Back to the game', do: () => peek(g.log.length) }] });
      else if (review && browse === null) review.show();
    }
    function note(m) {
      const tone = { best: 'yes', good: 'yes', inaccuracy: '', mistake: 'miss', blunder: 'miss' }[m.grade.kind], g = G();
      const bad = /mistake|blunder/.test(m.grade.kind), n = g.log.indexOf(m), acts = [];
      if (bad && !g.over && browse === null) acts.push({ label: 'Try that again', do: () => rewind(n) });
      if (m.best && m.best.uci !== m.uci) acts.push({ label: 'Show the better move', quiet: true, do: () => { browse = n; draw(); board.arrows([{ from: m.best.uci.slice(0, 2), to: m.best.uci.slice(2, 4) }]); say(`Best was ${m.best.pv.join(' ')}.`, '', { head: m.best.san, acts: [{ label: g.over ? 'Back to the review' : 'Back to the game', do: () => peek(g.log.length) }] }); } });
      say(m.text, tone, { head: { best: 'Best move', good: 'Good move', inaccuracy: 'Inaccuracy', mistake: 'Mistake', blunder: 'Blunder' }[m.grade.kind], acts });
    }
    function begin() {
      people(); browse = null;
      const g = G();
      if (g.over) { draw(true); return showReview(); }
      if (!g.log.length) say(L ? L.live.brief : g.rated ? 'Good luck. You can look at the mistakes afterwards.' : 'Play your game. Each of your moves gets feedback.', '', { head: L ? 'Your game' : `Against ${g.opp.name}` });
      else say('Welcome back. Your game is just as you left it.', 'dim', { mood: 'awake' });
      turn(true);
    }
    const busy = t => { const b = q('#busy'); if (b) b.textContent = t; };
    function turn(still) {
      const g = G(), p = posAt(g), end = C.ended(p);
      draw(still);
      if (end) {
        const why = { checkmate: 'Checkmate.', stalemate: 'Stalemate.', material: 'Not enough pieces left to mate.', fifty: 'Fifty moves without progress.', repetition: 'The same position came up three times.' }[end];
        return finish(end !== 'checkmate' ? 'draw' : (p.turn ? 'b' : 'w') === g.side ? 'loss' : 'win', why);
      }
      if ((p.turn ? 'b' : 'w') === g.side) { ahead = { n: g.log.length, q: engine.ask('coach', 'search', { start: g.start, moves: g.log.map(m => m.uci), time: 650, depth: 16 }) }; ahead.q.catch(() => 0); }
      else reply();
    }
    async function reply() {
      const g = G(), my = ver;
      busy('Thinking');
      const ask = engine.ask('bot', 'pick', { start: g.start, moves: g.log.map(m => m.uci), skill: skillFor(g.opp.rating, g.opp.style, BOOKS[g.opp.style] || BOOKS.all), played: g.start === C.START ? g.log.map(m => m.san) : null });
      const [r] = await Promise.all([ask, wait(550)]);
      if (!alive || my !== ver) return;
      busy('');
      const p = posAt(g);
      g.log.push({ uci: r.uci, san: r.san, fen: C.fen(p), mine: false });
      save(); if (browse !== null) browse = null;
      tock(r.san.includes('x') ? 'cap' : ''); turn();
    }
    function move(u) {
      const g = G(), p = posAt(g), m = C.fromUci(p, u);
      if (!m || g.over || browse !== null) return;
      const e = { uci: u, san: C.san(p, m), fen: C.fen(p), mine: true };
      g.log.push(e); hint = null; board.mark({}); board.arrows([]);
      tock(e.san.includes('x') ? 'cap' : '');
      if (!g.rated) say('', 'dim', { text: 'Looking at your move.' });
      const job = judge(e, ahead, g).catch(() => 0); checking.add(job); job.then(() => checking.delete(job));
      save(); turn();
    }
    async function judge(e, pre, g) {
      const my = ver, i = g.log.indexOf(e), before = await (pre && pre.n === i ? pre.q : engine.ask('coach', 'search', { fen: e.fen, time: 500 }));
      const top = before.lines[0], p = C.parse(e.fen);
      C.make(p, C.fromUci(p, e.uci));
      const end = C.ended(p); let cp, back = null;
      if (end) cp = end === 'checkmate' ? C.MATE - 1 : 0;
      else if (top.uci === e.uci) cp = top.score;
      else { const r = await engine.ask('coach', 'search', { fen: C.fen(p), time: 450, depth: Math.max(6, before.depth) }); back = r.lines[0]; cp = -back.score;
        /* A sacrifice may need a longer look before it is called a mistake. */
        if (/[x+]/.test(e.san) && F.grade(Math.max(top.score, cp), cp).drop >= .08 && C.see(C.parse(e.fen), C.fromUci(C.parse(e.fen), e.uci)) < 0) { const s = (await engine.ask('panel', 'search', { fen: C.fen(p), time: 2000 })).lines[0]; if (-s.score > cp) { back = s; cp = -s.score; } } }
      if (!g.log.includes(e)) return;
      e.grade = F.grade(Math.max(top.score, cp), cp); e.cp = cp;
      e.best = { uci: top.uci, san: top.san, pv: top.pv.slice(0, 5), score: top.score, mate: top.mate };
      e.text = F.explain(e.fen, e.uci, e.grade, top, back);
      g.score = cp;
      if (!alive || my !== ver) return;
      save();
      if (!g.over) { drawGoals(); drawBar(); q('#moves').innerHTML = sheet(g.log, C.parse(g.start)); q('#moves').querySelectorAll('[data-n]').forEach(b => b.onclick = () => peek(+b.dataset.n)); if (!g.rated && browse === null && mineOf(g).pop() === e) note(e); changed(); }
    }
    async function showHint() {
      const g = G(), pre = ahead, my = ver, n = hint ? hint.length : 0;
      if (!pre || n > 2) return;
      const r = await pre.q;
      if (!alive || my !== ver || pre !== ahead) return;
      const all = F.hints(C.fen(posAt(g)), r.lines[0]), h = all[n];
      hint = all.slice(0, n + 1); g.hints++; save();
      board.mark(Object.fromEntries(h.squares.map(s => [s, 'hint']))); board.arrows(h.arrow ? [h.arrow] : []);
      say('', '', { head: 'Hint', acts: n < 2 ? [{ label: 'Another hint', quiet: true, do: showHint }] : [] });
    }
    function rewind(n) { const g = G(); ver++; busy(''); g.log.length = n; g.backs++; g.score = null; hint = null; browse = null; board.mark({}); board.arrows([]); save(); say('Have another go.', '', { head: 'Your move again' }); turn(); }
    function takeBack() { const g = G(), n = g.log.map(m => m.mine).lastIndexOf(true); if (n >= 0) rewind(n); }
    function offer() {
      const g = G(), ok = mineOf(g).length >= 20 && g.score !== null && g.score > -40;
      if (ok) finish('draw', 'Draw agreed.');
      else say(mineOf(g).length < 20 ? `${g.opp.name} wants to play on for a while.` : `${g.opp.name} declines and thinks there is more to play for.`, '');
    }

    async function finish(result, why) {
      const g = G();
      if (g.over) return;
      ver++; clearTimeout(auto); busy(''); hint = null; board.mark({}); board.arrows([]);
      const my = ver;
      g.over = true; g.result = result; g.why = why; browse = null; save();
      board.show({ ...board.state, moves: [] });
      say('Checking the game.', 'dim', { head: why || 'Finished' }); controls();
      await Promise.race([Promise.all([...checking]), wait(6000)]);
      const mine = mineOf(g), graded = mine.filter(m => m.grade), acc = graded.length ? Math.round(graded.reduce((n, m) => n + m.grade.acc, 0) / graded.length) : null;
      const count = k => graded.filter(m => m.grade.kind === k).length, errors = count('mistake') + count('blunder');
      const won = result === 'win';
      const slips = graded.filter(m => m.best && m.grade.drop >= .14 && m.best.score > -300 && m.best.score - m.cp >= 150).sort((a, b) => b.grade.drop - a.grade.drop);
      g.sum = { acc, inaccuracy: count('inaccuracy'), mistake: count('mistake'), blunder: count('blunder'), worst: slips[0] ? g.log.indexOf(slips[0]) : -1 };
      const id = 'g' + Date.now().toString(36);
      reward(() => {
        slips.slice(0, 2).forEach((m, i) => store.put('puzzle', id + i, { fen: m.fen, line: m.best.uci, own: true, played: m.san, from: L ? L.name : g.opp.name }));
        if (L) {
          const met = g.goals.filter(x => F.goal(x, g) === true).length, old = store.get('lesson', L.id) || {};
          g.sum.stars = Math.max(1, met); g.sum.xp = 20 + S.first * 5 + met * 15;
          store.put('lesson', L.id, { stars: Math.max(old.stars || 0, g.sum.stars), xp: Math.max(old.xp || 0, g.sum.xp), plays: (old.plays || 0) + 1, ...(found.guide.extra ? { extra: true } : {}) });
          store.put('game', id, { lesson: L.id, result, acc, errors, xp: won && !old.stars ? 10 : 0, moves: g.log.length });
        } else {
          g.sum.xp = g.rated ? { win: 40, draw: 25, loss: 12 }[result] : { win: 15, draw: 10, loss: 5 }[result];
          const was = store.rating();
          store.put('game', id, { rated: g.rated, me: was, opp: g.opp.rating, name: g.opp.name, side: g.side, result, acc, errors, xp: g.sum.xp, moves: g.log.length });
          if (g.rated) g.sum.rating = [was, store.rating()];
          if (S.type === 'event') {
            const e = EVENTS.find(x => x.id === S.event), { t, ...rec } = store.get('event', S.event) || { run: { seed: 1, results: [] } }, res = [...rec.run.results, { win: 1, draw: .5, loss: 0 }[result]].slice(0, 3);
            const c = chart(e, res, rec.run.seed);
            store.put('event', S.event, { ...rec, medal: Math.max(rec.medal || 0, c.medal), run: { ...rec.run, results: res } });
            if (c.done) toast(c.medal ? `${MEDALS[c.medal]} medal` : 'Event finished', c.medal ? e.name : 'No medal this time', c.medal ? 'gold' : '');
          }
        }
      });
      if (won || (L && g.sum.stars === 3)) { tock('win'); if (alive) flutter(); }
      S.on = false; save();
      if (!alive || my !== ver) return;
      people(); draw(true); showReview();
    }
    function showReview() {
      const g = G(), s = g.sum || {}, worst = s.worst >= 0 ? g.log[s.worst] : null;
      const head = L ? ['', 'Nicely done', 'Well played', 'Wonderful'][s.stars || 1] : { win: 'You won', draw: 'Draw', loss: 'You lost' }[g.result];
      const acts = [];
      if (worst) acts.push({ label: 'See the key moment', do: () => { browse = s.worst; draw(); board.mark({ [worst.uci.slice(0, 2)]: 'bad' }); board.arrows([{ from: worst.uci.slice(0, 2), to: worst.uci.slice(2, 4), kind: 'no' }, { from: worst.best.uci.slice(0, 2), to: worst.best.uci.slice(2, 4) }]);
        say(worst.text, 'miss', { head: `You played ${worst.san}`, acts: [{ label: 'Play on from here', do: () => retry(s.worst) }, { label: 'Back to the review', quiet: true, do: () => peek(g.log.length) }] }); } });
      if (L) {
        const nx = found.guide.lessons[found.i + 1];
        acts.push({ label: nx ? 'Next lesson' : 'Back to the lessons', quiet: !!worst, do: () => go(nx ? 'lesson-' + nx.id : 'camp-' + found.guide.id) }, { label: 'Play it again', quiet: true, do: () => { S.on = true; review = null; live(); } });
      } else if (S.type === 'event') acts.push({ label: 'See the scores', quiet: !!worst, do: () => go('event-' + S.event) });
      else acts.push({ label: 'New game', quiet: !!worst, do: () => go('friendly') });
      const html = `${L ? stars(s.stars || 1) : ''}${g.result === 'win' || s.stars === 3 ? cat('happy') : ''}<dl class="sum">${s.acc === null || s.acc === undefined ? '' : `<div><dt>Accuracy</dt><dd>${s.acc}%</dd></div>`}<div><dt>Mistakes</dt><dd>${(s.mistake || 0) + (s.blunder || 0)}</dd></div><div><dt>XP</dt><dd>+${s.xp || 0}</dd></div>${s.rating ? `<div><dt>Rating</dt><dd>${s.rating[1]} <small>${s.rating[1] >= s.rating[0] ? '+' : '−'}${Math.abs(s.rating[1] - s.rating[0])}</small></dd></div>` : ''}</dl>`;
      review = { show: () => say([g.why, worst ? '' : 'No big mistakes. Step through the moves to see the notes.'].filter(Boolean).join(' '), g.result === 'loss' ? '' : 'yes', { head, html, acts }) };
      review.show(); changed();
    }
    function retry(n) {
      const g = G();
      review = null;
      if (L) { Object.assign(g, { log: g.log.slice(0, n), over: false, result: null, score: null, why: '' }); S.on = true; ver++; browse = null; board.arrows([]); board.mark({}); save(); say('Same position, second chance.', '', { head: 'Your move' }); turn(true); }
      else { store.put('active', 'friendly', { on: true, type: 'friendly', game: newGame({ opp: g.opp, side: g.side, start: g.log[n].fen }) }); go('game-friendly'); }
    }

    const keys = e => {
      if (e.target.closest('input,textarea,select,.board')) return;
      if (G() && S.phase !== 'guided' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); peek((browse === null ? G().log.length : browse) + (e.key === 'ArrowLeft' ? -1 : 1)); }
    };
    document.addEventListener('keydown', keys);
    off.push(() => document.removeEventListener('keydown', keys));
    people();
    if (S.type === 'lesson' && S.phase === 'guided') { q('#bar').hidden = true; guided(); } else begin();
    return () => { alive = false; ver++; clearTimeout(auto); off.forEach(f => f()); store.flush(); };
  }

  // ---- puzzles -------------------------------------------------------------
  function dailyPuzzle() {
    const d = today(), rec = store.get('daily', d), pool = Object.fromEntries([...PUZZLES, ...store.list('puzzle').filter(p => p.fen)].map(p => [p.id, p]));
    if (rec && pool[rec.pid]) return pool[rec.pid];
    const own = store.list('puzzle').filter(p => p.own && !p.done).sort((a, b) => a.t - b.t)[0], day = Math.floor(new Date(d + 'T12:00:00') / 864e5);
    const z = own || PUZZLES[day % PUZZLES.length];
    store.put('daily', d, { pid: z.id, done: false });
    return z;
  }
  /* A puzzle on the board in box, with its words and buttons in side. after() runs once one is solved. */
  function puzzleBox(box, side_, after) {
    let z = dailyPuzzle(), k = 0, tips = 0, tries = 0, alive = true, lock = false, isDaily = true;
    side_.innerHTML = '<span class="pal"></span><h2></h2><div class="ptext" aria-live="polite"></div><div class="row"></div>';
    const board = Board(box, { onMove: play }), [pal, name, text, row] = side_.children;
    let p, side, last;
    const show = (on, still) => board.show({ fen: C.fen(p), moves: on ? legalUci(p) : [], flip: side === 1, last, check: checkSq(p), still });
    const speak = (t, kind) => { side_.className = 'talk ' + (kind || ''); text.textContent = t; const m = kind === 'yes' ? 'happy' : 'awake'; if (pal.dataset.m !== m) { pal.dataset.m = m; pal.innerHTML = catFace(m); } };
    function load() {
      p = C.parse(z.fen); side = p.turn; k = 0; tips = 0; tries = 0; last = null; board.mark({}); board.arrows([]);
      const rec = isDaily ? store.get('daily', today()) : store.get('puzzle', z.id), done = rec && rec.done && isDaily;
      name.textContent = isDaily ? 'Today’s puzzle' : z.own ? 'One of your own' : 'Another puzzle';
      show(!done, true);
      speak(done ? 'Solved for today. Come back tomorrow, or stay for another.' : `${side ? 'Black' : 'White'} to move. ${z.own ? `From your game: you played ${z.played} here. Find something better.` : 'Find the best move.'}`, done ? 'yes' : '');
      tools(done);
    }
    function tools(done) {
      row.innerHTML = done ? '<button class="btn quiet">Another puzzle</button>' : '<button class="btn quiet">Hint</button>';
      row.firstElementChild.onclick = done ? next : clue;
    }
    function next() {
      const own = store.list('puzzle').filter(x => x.own && !x.done && x.id !== z.id), solved = new Set(store.list('puzzle').filter(x => x.done).map(x => x.id)), fresh = PUZZLES.filter(x => !solved.has(x.id) && x.id !== z.id), pool = own.length ? own : fresh.length ? fresh : PUZZLES.filter(x => x.id !== z.id);
      z = pool[Math.floor(Math.random() * pool.length)]; isDaily = false; load();
    }
    const want = () => z.line.split(' ')[k];
    function clue() {
      const u = want(), m = C.fromUci(p, u), h = F.hints(C.fen(p), { uci: u, san: C.san(p, m), mate: /#/.test(C.san(p, m)) ? 1 : null })[Math.min(tips++, 2)];
      speak(h.text); board.mark(Object.fromEntries(h.squares.map(s => [s, 'hint']))); board.arrows(h.arrow ? [h.arrow] : []);
    }
    async function play(u) {
      if (lock) return;
      const m = C.fromUci(p, u), san = C.san(p, m), fen = C.fen(p);
      let ok = u === want() || /#/.test(san);
      if (!ok) {
        lock = true;
        C.make(p, m); last = u; show(false); speak('Checking.');
        const [a, b] = await Promise.all([engine.ask('coach', 'search', { fen, time: 500 }), engine.ask('panel', 'search', { fen: C.fen(p), time: 500 })]);
        if (!alive) return;
        lock = false;
        const r = b.lines[0], best = a.lines[0];
        if (z.own && r && best.score + r.score < 35) ok = true;
        C.unmake(p);
        if (!ok) {
          tries++; last = null; tock('no'); show(true, true); board.mark({ [u.slice(2, 4)]: 'bad' });
          return speak(r ? F.explain(fen, u, F.grade(best.score, Math.min(-r.score, best.score - 200)), null, r) + ' Try again.' : 'Not this one. Try again.', 'miss');
        }
      }
      C.make(p, m); last = u; k++; tock(san.includes('x') ? 'cap' : ''); show(false); board.mark({ [u.slice(2, 4)]: 'good' }); board.arrows([]);
      const rep = want();
      if (!rep || /#/.test(san) || u !== z.line.split(' ')[k - 1]) return solved(san);
      speak('Yes. Keep going.', 'yes'); lock = true;
      await wait(600);
      if (!alive) return;
      lock = false; tips = 0;
      const q = C.fromUci(p, rep); tock(); C.make(p, q); last = rep; k++; board.mark({}); show(true);
    }
    function solved(san) {
      tock('win'); flutter();
      const first = isDaily && !(store.get('daily', today()) || {}).done;
      reward(() => {
        if (first) store.put('daily', today(), { pid: z.id, done: true });
        if (z.own || !store.get('puzzle', z.id)) { const { id, t, ...x } = z; store.put('puzzle', z.id, z.own ? { ...x, done: true } : { done: true }); }
      });
      speak(first ? `Solved with ${san}. +20 XP, and your streak is ${plural(store.streak(today()), 'day')}.` : `Solved with ${san}.`, 'yes');
      tools(true); after();
    }
    load();
    return () => { alive = false; };
  }

  screens.puzzles = (arg, el) => {
    el.innerHTML = `${top('Puzzles')}<div class="pzl"><div class="frame"><div id="pz"></div></div><div class="side"><div class="talk" id="pzs"></div><div class="card" id="pzw"></div><div class="card own" id="pzo"></div></div></div>`;
    const more = () => {
      const n = store.streak(today()), own = store.list('puzzle').filter(p => p.own), left = own.filter(p => !p.done).length;
      el.querySelector('#pzw').innerHTML = `<h3>${n ? `${plural(n, 'day')} in a row` : 'Your week'}</h3>${week()}`;
      el.querySelector('#pzo').innerHTML = `<h3>From your own games</h3><p>${left ? `${plural(left, 'position')} you can play better now. They turn up here, one at a time.` : own.length ? 'All caught up. New ones appear after your next games.' : 'When a game goes wrong, the moment comes back here as a puzzle.'}</p>`;
    };
    more();
    return puzzleBox(el.querySelector('#pz'), el.querySelector('#pzs'), more);
  };

  // ---- trophies ------------------------------------------------------------
  function graph(tr) {
    const lo = Math.min(...tr) - 15, hi = Math.max(...tr) + 15, X = i => i / (tr.length - 1) * 100, Y = v => 100 - (v - lo) / (hi - lo) * 100, end = tr.length - 1;
    return `<figure class="graph"><div class="plot" data-x="${end}"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="area" d="M0 100L${tr.map((v, i) => `${X(i)} ${Y(v)}`).join('L')}L100 100z"/><polyline points="${tr.map((v, i) => `${X(i)},${Y(v)}`).join(' ')}"/></svg><i class="pin" style="left:100%;top:${Y(tr[end])}%"></i><span class="tip" hidden></span></div><figcaption>${plural(end, 'rated game')}, from ${tr[0]} to ${tr[end]}</figcaption></figure>`;
  }
  function traceGraph(el, tr) {
    const plot = el.querySelector('.plot'), pin = el.querySelector('.pin'), tip = el.querySelector('.tip'), lo = Math.min(...tr) - 15, hi = Math.max(...tr) + 15, end = tr.length - 1;
    const at = i => { pin.style.left = i / end * 100 + '%'; pin.style.top = 100 - (tr[i] - lo) / (hi - lo) * 100 + '%'; };
    plot.onpointermove = e => { const r = plot.getBoundingClientRect(), i = Math.max(0, Math.min(end, Math.round((e.clientX - r.left) / r.width * end))); at(i); tip.hidden = false; tip.textContent = `${tr[i]}${i ? `, game ${i}` : ', start'}`; tip.style.left = Math.max(12, Math.min(88, i / end * 100)) + '%'; };
    plot.onpointerleave = () => { at(end); tip.hidden = true; };
  }
  screens.trophies = (arg, el) => {
    const s = summary(store, GUIDES, today()), tr = store.rating('track').slice(-40), L = levelBits(), games = store.list('game').filter(g => g.opp).sort((a, b) => b.t - a.t).slice(0, 12), nt = TITLES.find(t => t[0] > s.rating), got = BADGES.filter(b => store.get('badge', b.id)).length;
    el.innerHTML = `${top('Trophies')}
      <div class="pair"><section class="card rating"><div><h2>${titleFor(s.rating)}</h2><strong>${s.rating}</strong><p>${nt ? `${nt[0] - s.rating} points to ${esc(nt[1])}. ` : ''}Ratings here belong to this game only.</p></div>${tr.length > 1 ? graph(tr) : `<div class="calm">${cat('sleep')}<p>Play an event game and your rating starts to move.</p></div>`}</section>
        <section class="card tally"><h2>So far</h2><dl><div>${STAR(true)}<dd>${s.stars}</dd><dt>of 72 stars</dt></div><div>${MEDAL(s.medals ? 3 : 0).replace(/role="img" aria-label="[^"]*"/, 'aria-hidden="true"')}<dd>${s.medals}</dd><dt>of 6 medals</dt></div><div>${paw(true)}<dd>${s.streak}</dd><dt>day streak</dt></div></dl><b>Level ${L.lv}</b><span class="fill"><i style="--w:${L.part}%"></i></span><em>${L.left} XP to level ${L.lv + 1}</em></section></div>
      <h2>Keepsakes <small>${got} of ${BADGES.length}</small></h2><ul class="shelf">${BADGES.map(b => { const g = store.get('badge', b.id); return `<li class="${g ? 'got' : ''}">${badgeIcon(b.id)}<b>${esc(b.name)}</b><span>${esc(b.text)}</span><span class="sr">${g ? 'Earned' : 'Not earned yet'}</span></li>`; }).join('')}</ul>
      <h2>Recent games</h2>${games.length ? `<ul class="games card">${games.map(g => `<li><b class="${g.result}">${{ win: 'Won', draw: 'Drew', loss: 'Lost' }[g.result]}</b><span>${esc(g.name)}, ${g.opp}</span><em>${g.rated ? 'Rated' : 'Friendly'}${g.acc ? `, ${g.acc}% accuracy` : ''}</em></li>`).join('')}</ul>` : '<p class="card empty">Your games against other players show up here.</p>'}`;
    if (tr.length > 1) traceGraph(el, tr);
  };

  // ---- settings ------------------------------------------------------------
  screens.options = (arg, el) => {
    const lv = store.level(store.xp());
    el.innerHTML = `${top('Settings')}<div class="prefs"><div>
      <section class="card"><h2>You</h2><label class="field" for="nm">Your name<input id="nm" maxlength="24" autocomplete="off" value="${esc(setting('name'))}"></label>
        <label class="sw">Sound<input type="checkbox" role="switch" id="snd" ${setting('sound') ? 'checked' : ''}></label><label class="sw">Show who is ahead beside the board<input type="checkbox" role="switch" id="brr" ${setting('bar') ? 'checked' : ''}></label></section>
      <section class="card"><h2>Light</h2><p>Follow your device, or choose the light you like.</p><div class="seg" role="radiogroup" aria-label="Light">${[['auto', 'Automatic', 'auto'], ['day', 'Day', 'sun'], ['night', 'Lamplight', 'moon']].map(([v, t, i]) => `<button role="radio" data-look="${v}" aria-checked="${setting('look') === v}">${ico(i)}${t}</button>`).join('')}</div></section>
      </div><div><section class="card"><h2>Board</h2><div class="boards" role="radiogroup" aria-label="Board colours">${THEMES.map(([id, n, l]) => `<button role="radio" data-th="${id}" aria-checked="${document.body.dataset.board === id}" ${l > lv ? 'disabled' : ''}><i data-sw="${id}">${pieceSvg('n', true)}${pieceSvg('n', false)}</i><b>${n}</b><span>${l > lv ? `Level ${l}` : ''}</span></button>`).join('')}</div></section>
      <section class="card"><h2>Move your progress</h2><p>${esc(App.saveNote)}</p><div class="row"><button class="btn quiet" id="copy">Copy save code</button><button class="btn quiet" id="paste">Load a save code</button></div>
        <div id="io" hidden><label class="field" for="code">Save code<textarea id="code" rows="4" spellcheck="false"></textarea></label><button class="btn" id="load">Load it</button></div><p id="iomsg" aria-live="polite"></p></section></div></div>`;
    const $ = i => el.querySelector('#' + i), msg = t => { $('iomsg').textContent = t; };
    const pick = (attr, key) => el.querySelectorAll(`[data-${attr}]`).forEach(b => b.onclick = () => { setSetting(key, b.dataset[attr]); el.querySelectorAll(`[data-${attr}]`).forEach(x => x.setAttribute('aria-checked', x === b)); });
    $('nm').onchange = e => setSetting('name', e.target.value.trim());
    $('snd').onchange = e => { setSetting('sound', e.target.checked); tock(); };
    $('brr').onchange = e => setSetting('bar', e.target.checked);
    pick('look', 'look'); pick('th', 'theme');
    $('copy').onclick = async () => { const t = store.dump(); try { await navigator.clipboard.writeText(t); msg('Copied. Paste it into the app on your other device.'); } catch (e) { $('io').hidden = false; $('code').value = t; $('code').select(); msg('Copy the code from the box.'); } };
    $('paste').onclick = () => { $('io').hidden = false; $('code').value = ''; $('code').focus(); };
    $('load').onclick = () => { try { store.restore($('code').value.trim()); dress(); route(); toast('Progress loaded', 'It was merged with what was already here.'); } catch (e) { msg('That does not look like a save code from this app. Nothing was changed.'); } };
  };

  Object.assign(App, {
    store, core: C, feedback: F, engine, esc, toast, go, route, reward, today, startPos, findLesson, guideCard, stars, guideSources: [() => GUIDES], menus: [], panels: [], saveNote: 'Progress is saved in this browser. Use a save code to take it to another one.',
    top, addTab: t => { TABS.splice(1, 0, [t.id, t.label]); ICONS[t.id] = t.icon; }, showTab(id, on) { if (on) hidden.delete(id); else hidden.add(id); const a = document.querySelector(`#nav [data-tab="${id}"]`); if (a) a.hidden = !on; },
    addMenu: m => App.menus.push(m), addPanel: p => App.panels.push(p), addScreen: (k, f) => { screens[k] = f; },
    start() {
      document.getElementById('nav').innerHTML = TABS.map(([id, n]) => `<a href="#${id}" data-tab="${id}" ${hidden.has(id) ? 'hidden' : ''}>${ico(id)}<span>${n}</span></a>`).join('');
      matchMedia('(prefers-color-scheme: dark)').addEventListener('change', dress);
      new MutationObserver(() => { const now = root.dataset.theme || '', mine = { day: 'light', night: 'dark' }[setting('look')]; if (now !== mine) { around = now; dress(); } }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
      dress();
      store.on(() => { dress(); if (/^(home|camp|play|event|puzzles|trophies|record|options|settings)?(-|$)/.test(location.hash.slice(1))) { if (!document.activeElement || !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) route(); } });
      addEventListener('hashchange', route);
      addEventListener('pagehide', () => store.flush());
      route();
    }
  });
}
