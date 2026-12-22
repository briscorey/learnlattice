/* The chocolate bar you can snap (layouts/partials/pack-visuals/chocolate-snap.html, /resources/the-chocolate-bar-problem/).
   A bar is a tree: a leaf is a rectangle of squares, a split is two trees side by side ('v') or one above the other ('h').
   Every snap turns one leaf into two, so pieces = snaps + 1 and a bar of N squares always takes N − 1 snaps.
   Works with a mouse, touch and keyboard (each groove is a button). The model is pure and tested in node
   (tests/chocolate-snap.test.js). Without JavaScript the drawing in the HTML stays: a whole bar and the question. */
(function (root) {
  'use strict';
  var GAP = 0.34;
  function leaf(r, c, w, h) { return { r: r, c: c, w: w, h: h }; }          // top row, left column, columns wide, rows high
  function leaves(t, out) { out = out || []; if (t.s) { leaves(t.a, out); leaves(t.b, out); } else out.push(t); return out; }
  function find(t, r, c) { if (!t.s) return t.r === r && t.c === c ? t : null; return find(t.a, r, c) || find(t.b, r, c); }
  /* snap the piece whose top left square is (r, c): 'v' after k columns, 'h' after k rows. Returns a new tree, or null. */
  function snap(t, r, c, dir, k) {
    if (t.s) { var a = snap(t.a, r, c, dir, k); if (a) return { s: t.s, a: a, b: t.b }; var b = snap(t.b, r, c, dir, k); return b ? { s: t.s, a: t.a, b: b } : null; }
    if (t.r !== r || t.c !== c || k < 1 || k >= (dir === 'v' ? t.w : t.h)) return null;
    return dir === 'v' ? { s: 'v', a: leaf(r, c, k, t.h), b: leaf(r, c + k, t.w - k, t.h) } : { s: 'h', a: leaf(r, c, t.w, k), b: leaf(r + k, c, t.w, t.h - k) };
  }
  function size(t) {
    if (!t.s) return [t.w, t.h];
    var a = size(t.a), b = size(t.b);
    return t.s === 'v' ? [a[0] + b[0] + GAP, Math.max(a[1], b[1])] : [Math.max(a[0], b[0]), a[1] + b[1] + GAP];
  }
  /* where each leaf sits, in squares: {"r,c": [x, y]} */
  function place(t, x, y, out) {
    if (!t.s) { out[t.r + ',' + t.c] = [x, y]; return out; }
    var a = size(t.a), b = size(t.b), s = size(t);
    if (t.s === 'v') { place(t.a, x, y + (s[1] - a[1]) / 2, out); place(t.b, x + a[0] + GAP, y + (s[1] - b[1]) / 2, out); }
    else { place(t.a, x + (s[0] - a[0]) / 2, y, out); place(t.b, x + (s[0] - b[0]) / 2, y + a[1] + GAP, out); }
    return out;
  }
  function moves(t) {
    var m = [];
    leaves(t).forEach(function (l) { var k; for (k = 1; k < l.w; k++) m.push([l.r, l.c, 'v', k]); for (k = 1; k < l.h; k++) m.push([l.r, l.c, 'h', k]); });
    return m;
  }
  var MODEL = { leaf: leaf, leaves: leaves, find: find, snap: snap, size: size, place: place, moves: moves, GAP: GAP };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }

  var box = document.querySelector('.pv-cs');
  if (!box) return;
  var NS = 'http://www.w3.org/2000/svg', svg = box.querySelector('[data-choc-bar]'), W = 400, H = 268;
  var $ = function (n) { return box.querySelector('[data-choc-' + n + ']'); };
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var rows = 4, cols = 6, tree, past = [], tries = {}, snaps = 0, two = false, auto = 0;
  function el(n, at, p) { var e = document.createElementNS(NS, n); for (var k in at) e.setAttribute(k, at[k]); if (p) p.appendChild(e); return e; }
  function name(l) { return l.h + ' by ' + l.w; }

  function start() {
    clearInterval(auto); auto = 0; tree = leaf(0, 0, cols, rows); past = []; snaps = 0; svg.textContent = ''; draw();
    say(two ? 'Player 1 starts. Whoever makes the last snap wins.' : 'Tap any line between the squares to snap the bar there.');
  }
  function unit() { return Math.min((W - 16) / (cols + (cols - 1) * GAP), (H - 14) / (rows + (rows - 1) * GAP)); }
  function draw(focusOn) {
    var u = unit(), s = size(tree), at = place(tree, 0, 0, {}), x0 = (W - s[0] * u) / 2, y0 = (H - s[1] * u) / 2, seen = {};
    leaves(tree).forEach(function (l) {
      var id = l.r + ',' + l.c, p = at[id], g = svg.querySelector('[data-id="' + id + '"]'), sig = l.w + 'x' + l.h;
      seen[id] = 1;
      if (g && g.getAttribute('data-sig') !== sig) { svg.removeChild(g); g = null; }
      var from = null;
      if (!g) {
        g = el('g', { 'data-id': id, 'data-sig': sig, 'class': 'cs-piece' + (l.w * l.h === 1 ? ' cs-one' : '') }, svg);
        for (var r = 0; r < l.h; r++) for (var c = 0; c < l.w; c++) {
          el('rect', { x: c * u + .6, y: r * u + .6, width: u - 1.2, height: u - 1.2, rx: u * .1, 'class': 'cs-sq' }, g);
          el('rect', { x: c * u + u * .17, y: r * u + u * .17, width: u * .66, height: u * .66, rx: u * .1, 'class': 'cs-in' }, g);
          el('path', { d: 'M' + (c * u + u * .24) + ' ' + (r * u + u * .7) + 'V' + (r * u + u * .3) + 'Q' + (c * u + u * .24) + ' ' + (r * u + u * .24) + ' ' + (c * u + u * .3) + ' ' + (r * u + u * .24) + 'H' + (c * u + u * .7), 'class': 'cs-hi' }, g);
        }
        for (var k = 1; k < l.w; k++) groove(g, l, 'v', k, u);
        for (k = 1; k < l.h; k++) groove(g, l, 'h', k, u);
        from = last && last[id] ? last[id] : null;
      }
      var to = 'translate(' + (x0 + p[0] * u) + 'px,' + (y0 + p[1] * u) + 'px)';
      if (from && !still) { g.style.transition = 'none'; g.style.transform = from; g.getBoundingClientRect(); g.style.transition = ''; }
      g.style.transform = to;
      g._to = to; g._p = [x0 + p[0] * u, y0 + p[1] * u];
    });
    [].slice.call(svg.querySelectorAll('.cs-piece')).forEach(function (g) { if (!seen[g.getAttribute('data-id')]) svg.removeChild(g); });
    var n = rows * cols, pieces = leaves(tree).length;
    $('snaps').textContent = snaps; $('pieces').textContent = pieces; $('squares').textContent = n;
    $('undo').disabled = !past.length || !!auto;
    box.classList.toggle('is-done', pieces === n);
    if (focusOn) { var b = svg.querySelector('.cs-gr'); if (b) b.focus(); else $('again').focus(); }
  }
  var last = null;
  function groove(g, l, dir, k, u) {
    var v = dir === 'v', b = el('g', { 'class': 'cs-gr', role: 'button', tabindex: '0', 'data-m': [l.r, l.c, dir, k].join(','),
      'aria-label': 'Snap the ' + name(l) + ' piece ' + (v ? 'after column ' : 'below row ') + k }, g);
    var w = Math.min(26, u * .62);
    el('rect', v ? { x: k * u - w / 2, y: 0, width: w, height: l.h * u } : { x: 0, y: k * u - w / 2, width: l.w * u, height: w }, b).setAttribute('class', 'cs-hit');
    el('path', { d: v ? 'M' + k * u + ' 2V' + (l.h * u - 2) : 'M2 ' + k * u + 'H' + (l.w * u - 2), 'class': 'cs-cut' }, b);
  }
  function play(m, key) {
    var t = snap(tree, +m[0], +m[1], m[2], +m[3]);
    if (!t) return;
    /* the two halves start where the whole piece was, then move apart */
    var u = unit(), g = svg.querySelector('[data-id="' + m[0] + ',' + m[1] + '"]'), p = g._p, other = m[2] === 'v' ? [m[0], +m[1] + +m[3]] : [+m[0] + +m[3], m[1]];
    last = {}; last[m[0] + ',' + m[1]] = 'translate(' + p[0] + 'px,' + p[1] + 'px)';
    last[other.join(',')] = 'translate(' + (p[0] + (m[2] === 'v' ? m[3] * u : 0)) + 'px,' + (p[1] + (m[2] === 'h' ? m[3] * u : 0)) + 'px)';
    past.push(tree); tree = t; snaps++;
    draw(key); last = null;
    var n = rows * cols, pieces = leaves(tree).length;
    if (pieces < n) return say(two ? 'Player ' + (snaps % 2 + 1) + ', your turn.' : snaps + (snaps === 1 ? ' snap, ' : ' snaps, ') + pieces + ' pieces. Keep going.');
    if (two) return say('Player ' + ((snaps - 1) % 2 + 1) + ' made the last snap and wins! Swap who starts. Can the other player ever win on this bar?');
    var id = rows + '×' + cols; (tries[id] = tries[id] || []).push(snaps); log();
    say(tries[id].length < 2 ? 'Done: ' + n + ' squares took ' + snaps + ' snaps. Try again in a different order. Can you do it in fewer?'
      : 'Still ' + snaps + '! Why does every order take the same number?');
    if (tries[id].length > 1) $('why').hidden = false;
  }
  function log() {
    $('log').innerHTML = Object.keys(tries).map(function (k) { return '<span><b>' + k + '</b> ' + tries[k].join(', ') + '</span>'; }).join('');
  }
  function say(t) { $('say').textContent = t; }

  svg.addEventListener('click', function (e) { var b = e.target.closest('.cs-gr'); if (b && !auto) play(b.getAttribute('data-m').split(',')); });
  svg.addEventListener('keydown', function (e) { var b = e.target.closest('.cs-gr'); if (b && !auto && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); play(b.getAttribute('data-m').split(','), true); } });
  box.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-choc-size')) {
      var s = b.getAttribute('data-choc-size').split('x'); rows = +s[0]; cols = +s[1];
      [].forEach.call(box.querySelectorAll('button[data-choc-size]'), function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      start();
    } else if (b.hasAttribute('data-choc-again')) start();
    else if (b.hasAttribute('data-choc-undo') && past.length) { tree = past.pop(); snaps--; svg.textContent = ''; draw(); say('Undone. ' + snaps + (snaps === 1 ? ' snap' : ' snaps') + ' so far.'); }
    else if (b.hasAttribute('data-choc-two')) { two = !two; b.setAttribute('aria-pressed', two ? 'true' : 'false'); start(); }
    else if (b.hasAttribute('data-choc-auto')) {
      if (auto) return;
      if (leaves(tree).length === rows * cols) start();
      var step = function () { var m = moves(tree); if (!m.length) { clearInterval(auto); auto = 0; draw(); return; } play(m[Math.floor(Math.random() * m.length)]); };
      auto = setInterval(step, still ? 60 : 260); step();
    } else if (b.hasAttribute('data-choc-why')) { var p = $('proof'); p.hidden = !p.hidden; b.setAttribute('aria-expanded', p.hidden ? 'false' : 'true'); }
  });
  box.classList.add('is-live');
  start();
})(typeof window !== 'undefined' ? window : this);
