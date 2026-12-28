/*
 * An interactive board. Tap or drag a piece, or use the keyboard:
 * arrow keys move the cursor, Enter or Space picks up and drops.
 *
 *   const b = Board(el, { onMove(uci) {} });
 *   b.show({ fen, moves: ['e2e4', ...legal], flip, last: 'e2e4', check: 'e8' })
 */
function Board(el, opt) {
  const files = 'abcdefgh';
  let s = { fen: '', moves: [], flip: false }, picked = null, drag = null, cursor = null, marks = {}, arrows = [], asking = null, kb = false;
  el.classList.add('board');
  el.innerHTML = '<div class="sqs" role="grid" aria-label="Chess board"></div><svg class="arrows" viewBox="0 0 8 8" aria-hidden="true"></svg><div class="promo" hidden></div>';
  const [grid, svg, promo] = el.children;
  const cells = {};

  function build() {
    grid.innerHTML = '';
    for (let i = 0; i < 8; i++) {
      const row = document.createElement('div');
      row.setAttribute('role', 'row'); row.className = 'rk';
      for (let j = 0; j < 8; j++) {
        const f = s.flip ? 7 - j : j, r = s.flip ? i + 1 : 8 - i, n = files[f] + r;
        const c = document.createElement('div');
        c.className = 'sq ' + ((f + r) % 2 ? 'dk' : 'lt');
        c.dataset.s = n; c.setAttribute('role', 'gridcell'); c.tabIndex = -1;
        c.innerHTML = (j === 0 ? `<i class="co r">${r}</i>` : '') + (i === 7 ? `<i class="co f">${files[f]}</i>` : '') + '<span class="slot"></span>';
        cells[n] = c; row.append(c);
      }
      grid.append(row);
    }
    cells[cursor || (s.flip ? 'e7' : 'e2')].tabIndex = 0;
  }

  const pieces = fen => {
    const out = {};
    (fen.split(' ')[0] || '').split('/').forEach((row, i) => {
      let f = 0;
      for (const ch of row) if (ch >= '1' && ch <= '8') f += +ch; else out[files[f++] + (8 - i)] = ch;
    });
    return out;
  };

  const xy = n => { const f = files.indexOf(n[0]), r = +n[1] - 1; return s.flip ? [7 - f, r] : [f, 7 - r]; };

  function show(next) {
    const before = s, flipped = next.flip !== undefined && next.flip !== s.flip;
    s = { ...s, last: null, check: null, ...next };
    if (flipped || !cells.a1) build();
    const now = pieces(s.fen), old = before.fen ? pieces(before.fen) : {};
    picked = null;
    for (const n in cells) {
      const slot = cells[n].lastElementChild, ch = now[n] || '';
      if (slot.dataset.p !== ch) {
        slot.dataset.p = ch;
        slot.innerHTML = ch ? pieceSvg(ch.toLowerCase(), ch === ch.toUpperCase()) : '';
      }
      const colour = ch ? (ch === ch.toUpperCase() ? 'white ' : 'black ') + PIECE_NAME[ch.toLowerCase()] : 'empty';
      cells[n].setAttribute('aria-label', n + ', ' + colour);
    }
    if (s.last && !s.still && !flipped && before.fen && before.fen !== s.fen && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const a = s.last.slice(0, 2), b = s.last.slice(2, 4), art = cells[b].lastElementChild.firstElementChild;
      if (art && old[a] && !now[a] && drag !== 'done') {
        const [x0, y0] = xy(a), [x1, y1] = xy(b);
        art.animate([{ transform: `translate(${(x0 - x1) * 100}%,${(y0 - y1) * 100}%)` }, { transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.3,.8,.3,1)' });
      }
    }
    drag = null;
    closePromo(); paint();
  }

  function paint() {
    const goals = picked ? s.moves.filter(m => m.startsWith(picked)).map(m => m.slice(2, 4)) : [];
    for (const n in cells) {
      const c = cells[n].classList;
      c.toggle('last', !!s.last && (s.last.slice(0, 2) === n || s.last.slice(2, 4) === n));
      c.toggle('chk', s.check === n);
      c.toggle('sel', picked === n);
      c.toggle('to', goals.includes(n));
      c.toggle('own', s.moves.some(m => m.startsWith(n)));
      c.toggle('good', marks[n] === 'good'); c.toggle('bad', marks[n] === 'bad'); c.toggle('hint', marks[n] === 'hint');
    }
    svg.innerHTML = arrows.map(a => {
      const [x0, y0] = xy(a.from).map(v => v + .5), [x1, y1] = xy(a.to).map(v => v + .5);
      const L = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / L, uy = (y1 - y0) / L, ex = x1 - ux * .42, ey = y1 - uy * .42;
      return `<g class="ar ${a.kind || ''}"><path d="M${x0 + ux * .25} ${y0 + uy * .25}L${ex} ${ey}"/><polygon points="${x1 - ux * .1},${y1 - uy * .1} ${ex - uy * .2},${ey + ux * .2} ${ex + uy * .2},${ey - ux * .2}"/></g>`;
    }).join('');
  }

  function closePromo() { asking = null; promo.hidden = true; promo.innerHTML = ''; }

  function attempt(a, b) {
    const hits = s.moves.filter(m => m.startsWith(a + b));
    if (!hits.length) return false;
    if (hits.length === 1) { opt.onMove(hits[0]); return true; }
    asking = a + b;
    const [x, y] = xy(b), white = s.fen.split(' ')[1] === 'w';
    promo.style.left = Math.min(x, 7) * 12.5 + '%';
    promo.style[y < 4 ? 'top' : 'bottom'] = '0'; promo.style[y < 4 ? 'bottom' : 'top'] = 'auto';
    promo.innerHTML = ['q', 'n', 'r', 'b'].map(p => `<button type="button" data-p="${p}" aria-label="Promote to ${PIECE_NAME[p]}">${pieceSvg(p, white)}</button>`).join('');
    promo.hidden = false; promo.firstElementChild.focus();
    return true;
  }
  promo.addEventListener('click', e => { const b = e.target.closest('button'); if (b && asking) { const m = asking + b.dataset.p; closePromo(); opt.onMove(m); } });

  function choose(n) {
    if (picked && picked !== n && attempt(picked, n)) { picked = null; paint(); return; }
    picked = picked === n ? null : s.moves.some(m => m.startsWith(n)) ? n : null;
    paint();
  }

  const under = e => { const r = grid.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * 8), y = Math.floor((e.clientY - r.top) / r.height * 8); return x < 0 || y < 0 || x > 7 || y > 7 ? null : s.flip ? files[7 - x] + (y + 1) : files[x] + (8 - y); };
  grid.addEventListener('pointerdown', e => {
    if (e.button) return;
    const n = under(e);
    if (!n) return;
    kb = false; el.classList.remove('kb');
    if (!promo.hidden) { closePromo(); return; }
    if (!s.moves.some(m => m.startsWith(n))) { choose(n); return; }
    const was = picked === n;
    if (picked && !was && attempt(picked, n)) { picked = null; paint(); return; }
    picked = n; paint();
    drag = { n, was, x: e.clientX, y: e.clientY, art: cells[n].lastElementChild.firstElementChild, on: false };
    grid.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  grid.addEventListener('pointermove', e => {
    if (!drag || !drag.n) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.on && Math.hypot(dx, dy) < 5) return;
    drag.on = true;
    if (drag.art) { drag.art.classList.add('up'); drag.art.style.transform = `translate(${dx}px,${dy}px) scale(1.12)`; }
    const o = under(e);
    for (const n in cells) cells[n].classList.toggle('over', n === o && o !== drag.n);
  });
  const drop = e => {
    if (!drag || !drag.n) return;
    const d = drag; drag = null;
    if (d.art) { d.art.classList.remove('up'); d.art.style.transform = ''; }
    for (const n in cells) cells[n].classList.remove('over');
    if (d.on && e.type === 'pointerup') {
      const n = under(e);
      if (n && n !== d.n) { drag = 'done'; const ok = attempt(d.n, n); drag = null; if (ok) picked = null; paint(); }
    } else if (d.was) { picked = null; paint(); }
  };
  grid.addEventListener('pointerup', drop);
  grid.addEventListener('pointercancel', drop);
  grid.addEventListener('keydown', e => {
    const n = e.target.dataset && e.target.dataset.s;
    if (!n) return;
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (d) {
      const k = s.flip ? -1 : 1, f = files.indexOf(n[0]) + d[0] * k, r = +n[1] + d[1] * k;
      if (f >= 0 && f < 8 && r > 0 && r < 9) { cells[n].tabIndex = -1; cursor = files[f] + r; cells[cursor].tabIndex = 0; cells[cursor].focus(); kb = true; el.classList.add('kb'); }
      e.preventDefault(); e.stopPropagation();
    } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(n); }
    else if (e.key === 'Escape') { picked = null; closePromo(); paint(); }
  });

  build();
  return {
    show, el,
    mark(m) { marks = m || {}; paint(); },
    arrows(a) { arrows = a || []; paint(); },
    get state() { return s; }
  };
}
