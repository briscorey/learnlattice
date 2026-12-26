/* Prime Reactor: factors, multiples and primes. Number atoms split into factor pairs until only prime crystals are left; the
   factor tree is drawn as it happens. Crystals of two numbers then go into two rings: the overlap is the HCF, everything is the LCM.
   A beam that does not divide shows its rows and what is left over, so the number itself says why. One round = a list of stages. */
(function () {
'use strict';
var L = window.LLG, INK = '#1F2A2E', ROUNDS = 8, X = ' × ';
var PC = {2: 'pink', 3: 'yellow', 5: 'blue', 7: 'green', 11: 'orange', 13: 'purple', 17: 'teal', 19: 'red', 23: 'indigo', 29: 'brown'};
function isP(n) { if (n < 2) return false; for (var i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; }
function primes(n) { var o = [], p = 2; while (n > 1) { if (n % p) p++; else { o.push(p); n /= p; } } return o; }
function prod(a) { return a.reduce(function (x, y) { return x * y; }, 1); }
function count(a) { var o = {}; a.forEach(function (p) { o[p] = (o[p] || 0) + 1; }); return o; }
function pows(a) { var c = count(a); return Object.keys(c).map(function (p) { return p + (c[p] > 1 ? '<sup>' + c[p] + '</sup>' : ''); }).join(X); }
function tone(p) { return L.tones[PC[p] || ['teal', 'orange', 'purple', 'indigo'][p % 4]]; }
function steps(a) { var t = a[0], s = '', i; if (a.length < 3) return a.join(X); for (i = 1; i < a.length - 1; i++) { s += (i > 1 ? ', then ' : '') + t + X + a[i] + ' = ' + t * a[i]; t *= a[i]; } return s + ', then ' + t + X + a[i]; }

/* ── pictures ── */
function atom(x, y, r, n, o) {
  o = o || {}; var c = o.c || ['#FFC98A', '#FFB3C7', '#FFE08A', '#A8E6C9', '#B9C8FF'][n % 5], f = String(n).length > 2 ? r * .78 : r * .98;
  return '<g class="prx-a ' + (o.cls || '') + '" ' + (o.at || '') + '><circle cx="' + x + '" cy="' + y + '" r="' + r * 1.5 + '" fill="' + c + '" opacity=".2"/><g fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="2"><ellipse cx="' + x + '" cy="' + y + '" rx="' + r * 1.45 + '" ry="' + r * .52 + '" transform="rotate(-24 ' + x + ' ' + y + ')"/><ellipse cx="' + x + '" cy="' + y + '" rx="' + r * 1.45 + '" ry="' + r * .52 + '" transform="rotate(38 ' + x + ' ' + y + ')"/></g><circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '" stroke="' + INK + '" stroke-width="3.5"/><path d="M' + (x - r * .62) + ' ' + (y - r * .35) + 'q' + r * .2 + ' ' + -r * .35 + ' ' + r * .55 + ' ' + -r * .4 + '" stroke="#fff" stroke-width="' + r * .15 + '" stroke-linecap="round" fill="none"/><circle cx="' + (x + r * 1.3) + '" cy="' + (y - r * .6) + '" r="' + r * .15 + '" fill="#fff" stroke="' + INK + '" stroke-width="2"/><circle cx="' + (x - r * 1.12) + '" cy="' + (y - r * .92) + '" r="' + r * .13 + '" fill="#fff" stroke="' + INK + '" stroke-width="2"/><text x="' + x + '" y="' + (y + f * .36) + '" text-anchor="middle" font-size="' + f + '" font-weight="700" fill="' + INK + '">' + n + '</text>' + (o.sel ? '<circle class="prx-sel" cx="' + x + '" cy="' + y + '" r="' + r * 1.32 + '" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="9 7"/>' : '') + '</g>';
}
function crystal(x, y, r, p, o) {
  o = o || {}; var c = tone(p), h = r * 1.22, w = r * .98;
  return '<g class="prx-c ' + (o.cls || '') + '" ' + (o.at || '') + '><path d="M' + x + ' ' + (y - h * 1.3) + 'L' + (x + w * 1.35) + ' ' + (y - h * .7) + 'v' + h * 1.4 + 'L' + x + ' ' + (y + h * 1.3) + 'l' + -w * 1.35 + ' ' + -h * .6 + 'v' + -h * 1.4 + 'z" fill="' + c.wash + '" opacity=".28"/><g stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round" ' + (o.dash ? 'stroke-dasharray="6 5"' : '') + '><path d="M' + x + ' ' + (y - h) + 'l' + w + ' ' + h * .5 + 'v' + h + 'l' + -w + ' ' + h * .5 + 'l' + -w + ' ' + -h * .5 + 'v' + -h + 'z" fill="' + c.wash + '"/></g><path d="M' + x + ' ' + (y - h + 3) + 'l' + (w - 3) + ' ' + h * .5 + 'l' + -(w - 3) + ' ' + h * .4 + 'l' + -(w - 3) + ' ' + -h * .4 + 'z" fill="#fff" opacity=".55"/><text x="' + x + '" y="' + (y + r * .52) + '" text-anchor="middle" font-size="' + (p > 9 ? r * .92 : r * 1.1) + '" font-weight="700" fill="' + INK + '">' + p + '</text>' + (o.sel ? '<path class="prx-sel" d="M' + x + ' ' + (y - h * 1.28) + 'l' + w * 1.28 + ' ' + h * .64 + 'v' + h * 1.28 + 'l' + -w * 1.28 + ' ' + h * .64 + 'l' + -w * 1.28 + ' ' + -h * .64 + 'v' + -h * 1.28 + 'z" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="8 6"/>' : '') + '</g>';
}
/* n dots in k rows; what does not fill a full column stands apart in orange. have: dots that exist (for a wrong product) */
function dots(n, k, x, y, w, h, o) {
  o = o || {}; var q = Math.floor(n / k), left = n - q * k, cols = q + (left ? 1.5 : 0), u = Math.min(w / cols, h / k, 38), W = u * cols, H = u * k, s = '', i, j, x0 = x + (w - W) / 2, y0 = y + (h - H) / 2;
  if (u < 5) { u = Math.min(h / k, 30); y0 = y + (h - u * k) / 2; for (i = 0; i < k; i++) s += '<rect x="' + x + '" y="' + (y0 + i * u + 2) + '" width="' + (w - (left ? 60 : 0)) + '" height="' + (u - 4) + '" rx="6" fill="#8FE3D6" stroke="' + INK + '" stroke-width="2.5"/><text x="' + (x + (w - 60) / 2) + '" y="' + (y0 + i * u + u / 2 + 6) + '" text-anchor="middle" font-size="17" font-weight="700" fill="' + INK + '">' + q + '</text>'; if (left) s += '<circle cx="' + (x + w - 24) + '" cy="' + (y + h / 2) + '" r="22" fill="#F6AC80" stroke="' + INK + '" stroke-width="3"/><text x="' + (x + w - 24) + '" y="' + (y + h / 2 + 7) + '" text-anchor="middle" font-size="19" font-weight="700" fill="' + INK + '">' + left + '</text>'; return s; }
  if (q) s += '<rect x="' + (x0 - 5) + '" y="' + (y0 - 5) + '" width="' + (q * u + 10) + '" height="' + (H + 10) + '" rx="10" fill="' + (left ? 'rgba(255,255,255,.1)' : 'rgba(143,227,214,.28)') + '" stroke="' + (left ? '#8B98C9' : '#8FE3D6') + '" stroke-width="3" ' + (left ? 'stroke-dasharray="8 6"' : '') + '/>';
  for (i = 0; i < n; i++) { j = Math.floor(i / k); s += '<circle cx="' + (x0 + (j + .5 + (j >= q ? .5 : 0)) * u).toFixed(1) + '" cy="' + (y0 + (i % k + .5) * u).toFixed(1) + '" r="' + (u * .36).toFixed(1) + '" fill="' + (j >= q ? '#F6AC80' : o.c || '#FFE08A') + '" stroke="' + INK + '" stroke-width="' + Math.min(2.5, u * .1).toFixed(1) + '"/>'; }
  return s;
}
/* the two real situations: a time line for "together again", two lengths for "cut into equal pieces" */
function line2(k, a, b, v, w) {
  var h = 112, s = '<svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '">', x0 = 52, W = w - x0 - 34, mx = k === 'l' ? Math.max(v, a * b / L.gcd(a, b)) : Math.max(a, b);
  [a, b].forEach(function (n, i) {
    var y = 26 + i * 50, c = i ? '#F5B8D3' : '#99D6D1', t, e = k === 'l' ? mx : n, m = 0; s += '<text x="6" y="' + (y + 7) + '" font-size="19" font-weight="700" fill="' + INK + '">' + n + '</text>';
    if (k === 'l') { s += '<path d="M' + x0 + ' ' + y + 'h' + W + '" stroke="' + INK + '" stroke-width="3"/>'; for (t = 0; t <= mx; t += n) s += '<circle cx="' + (x0 + W * t / mx) + '" cy="' + y + '" r="' + (W * n / mx < 15 ? 5 : 8) + '" fill="' + c + '" stroke="' + INK + '" stroke-width="2.5"/>'; }
    else { for (t = 0; t < e; t += v) { m = Math.min(v, e - t); s += '<rect x="' + (x0 + W * t / mx) + '" y="' + (y - 15) + '" width="' + W * m / mx + '" height="30" fill="' + (m < v ? '#F6AC80' : c) + '" stroke="' + INK + '" stroke-width="2.5"/>' + (W * m / mx > 22 ? '<text x="' + (x0 + W * (t + m / 2) / mx) + '" y="' + (y + 6) + '" font-size="16" font-weight="700" text-anchor="middle" fill="' + INK + '">' + m + '</text>' : ''); } }
  });
  if (k === 'l') s += '<path d="M' + (x0 + W * v / mx) + ' 4v94" stroke="#B0155F" stroke-width="4" stroke-dasharray="7 5"/><text x="' + Math.max(x0 + 10, x0 + W * v / mx) + '" y="110" font-size="17" font-weight="700" text-anchor="middle" fill="#B0155F">' + v + '</text>';
  return s + '</svg>';
}

/* ── rounds ── */
var STORY = {
  l: [['One light flashes every {A} seconds, another every {B} seconds. They flash together now. When is the next time?', 'seconds'], ['A tram leaves every {A} minutes, a bus every {B} minutes. Both leave now. After how many minutes do they leave together again?', 'minutes'], ['Cups come in packs of {A}. Lids come in packs of {B}. What is the smallest equal number of cups and lids?', 'of each']],
  h: [['Two ropes are {A} m and {B} m long. Cut both into equal pieces, as long as possible, with nothing left. How long is a piece?', 'm'], ['Share {A} apples and {B} plums equally into bags, with nothing left. What is the largest number of bags?', 'bags'], ['Square tiles cover a board of {A} cm by {B} cm exactly. How long is the side of the largest tile?', 'cm']]
};
function make(r, lv, n, used) {
  function fresh(list) { for (var i = 0; i < 50; i++) { var v = r.pick(list), k = String(v); if (used.indexOf(k) < 0) break; } used.push(k); return v; }
  var t = {bronze: ['pairs', 'sort', 'mult', 'split', 'tests', 'sort', 'pairs', 'tests'], silver: ['tree', 'routes', 'hcf', 'tree', 'hcf', 'tree', 'hcf', 'story'], gold: ['lcm', 'story', 'square', 'story', 'both', 'square', 'story', 'both']}[lv][n], R = {t: t}, a, b, i;
  if (t === 'pairs') { R.n = fresh(n < 3 ? [12, 16, 18, 20] : [24, 28, 30, 36, 40, 42, 45]); R.st = ['pairs']; R.order = 'Find every factor pair of <b>' + R.n + '</b>.'; }
  if (t === 'sort') { R.list = n < 3 ? r.shuffle([r.pick([7, 11, 13, 5]), r.pick([9, 15, 21, 25]), 2, r.pick([14, 27, 33, 35])]) : r.shuffle([1].concat(r.sample([51, 57, 91, 39, 87, 49], 2), r.sample([29, 31, 37, 41, 43, 47, 53, 59, 61], 2))); R.st = ['sort']; R.order = 'Prime atoms cannot split. Freeze the primes and split the others.'; }
  if (t === 'mult') { a = R.m = fresh([3, 4, 6, 7, 8, 9]); b = {}; r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], 5).forEach(function (k) { b[k * a] = 1; }); [r.pick([20, 30, 40, 50]) + a, a === 7 || a === 3 ? 1 : a / (a === 9 ? 3 : 2), a * r.int(3, 8) + 1, a * r.int(3, 9) - 1, a * r.int(2, 7) + 2, a * 5 + 1, a * 9 - 2].forEach(function (v) { if (v % a && Object.keys(b).length < 10) b[v] = 1; }); for (i = 11; Object.keys(b).length < 10; i++) if (i % a) b[i] = 1; R.list = r.shuffle(Object.keys(b).map(Number)); R.st = ['mult']; R.order = 'Feed the reactor with multiples of <b>' + a + '</b>.'; }
  if (t === 'split') { R.list = r.sample([54, 56, 63, 72, 48, 42, 64, 81, 32, 36], 3); R.st = ['split']; R.order = 'Split each atom into <b>two factors</b>. Do not use 1.'; }
  if (t === 'tests') { for (i = 0; i < 200; i++) { a = r.int(n < 6 ? 60 : 200, n < 6 ? 300 : 999); b = [2, 3, 5, 9, 10].filter(function (k) { return a % k === 0; }).length; if (b > 1 && b < 5 && (a % 3 === 0 || b === 3) && (n < 6 || a % 3 === 0 && a % 9)) break; } R.n = a; R.st = ['tests']; R.order = 'Which beams can split <b>' + a + '</b>? Switch on every one.'; }
  if (t === 'tree') { R.nums = [fresh(n === 0 ? [24, 36, 40, 54, 56, 60] : n < 5 ? [72, 84, 90, 100, 120, 48, 80] : [126, 150, 156, 132, 108, 140, 198])]; R.ask = n === 0; R.st = ['tree', 'pow']; R.order = 'Split <b>' + R.nums[0] + '</b> until only primes are left.'; }
  if (t === 'routes') { a = fresh([36, 48, 60, 72, 84, 90]); R.nums = [a, a]; R.st = ['tree']; R.order = 'Split <b>' + a + '</b> twice. Start with a <b>different pair</b> the second time.'; }
  if (/hcf|lcm|both|story/.test(t)) {
    var ask = t === 'hcf' ? 'h' : t === 'lcm' ? 'l' : t === 'both' ? 'hl' : lv === 'silver' ? 'h' : n === 1 ? 'l' : n === 3 ? 'h' : r.pick(['h', 'l']);
    a = fresh(t === 'hcf' ? (n === 2 ? [[12, 18], [12, 20], [18, 30], [12, 30], [20, 30]] : n === 4 ? [[24, 36], [30, 42], [28, 42], [18, 45], [24, 40], [36, 54]] : [[8, 15], [14, 15], [9, 20], [15, 28], [16, 21]]) : ask === 'l' ? (n === 0 ? [[6, 8], [10, 12], [6, 15], [9, 12], [10, 15]] : [[12, 18], [12, 20], [8, 12], [15, 20], [14, 21], [18, 24], [10, 25], [16, 24]]) : ask === 'hl' ? [[12, 30], [18, 24], [20, 30], [12, 28], [18, 30], [24, 36], [20, 50]] : [[24, 36], [30, 45], [36, 60], [28, 70], [42, 70], [40, 60], [27, 36], [36, 48]]);
    if (r.chance(.5)) a = [a[1], a[0]]; R.nums = a; R.ask2 = ask.split(''); R.st = ['tree', 'venn'];
    if (t === 'story') { b = STORY[ask]; for (i = 0; i < 20; i++) { R.story = r.pick(b); if (used.indexOf(R.story[1]) < 0) break; } used.push(R.story[1]); R.order = R.story[0].replace('{A}', '<b>' + a[0] + '</b>').replace('{B}', '<b>' + a[1] + '</b>'); }
    else R.order = 'Find the ' + (ask === 'h' ? 'highest common factor (<b>HCF</b>)' : ask === 'l' ? 'lowest common multiple (<b>LCM</b>)' : '<b>HCF</b>, then the <b>LCM</b>,') + ' of <b>' + a[0] + '</b> and <b>' + a[1] + '</b>.';
  }
  if (t === 'square') { a = R.nums = [fresh(n === 2 ? [12, 18, 20, 45, 50, 28, 8] : r.chance(.3) ? [36, 100, 144, 196, 225] : [24, 40, 54, 60, 72, 90, 98, 108, 32])]; R.st = ['tree', 'square']; R.order = 'Make <b>' + a[0] + '</b> into a square number. Multiply by as few crystals as you can.'; }
  return R;
}

/* ── the game ── */
function start(g) {
  var W = g.W, wide = g.wide, n = 0, bad = [], used = [], R, si, st, slips, miss, busy = false, trees, cur, first, entry, sw, found, chosen, at, exps, items, selC, region, qi, added, done,
    cx0 = wide ? 34 : 10, cx1 = wide ? 836 : 410, cy0 = wide ? 22 : 84, cy1 = wide ? 452 : 410, mx = (cx0 + cx1) / 2, my = (cy0 + cy1) / 2;
  g.svg(room(W, g.H, wide, cx0, cy0, cx1, cy1), 'prx-np');
  var sv = g.svg('', 'prx-sv'), fx = g.svg('', 'prx-np'), order = g.div('prx-order', '', wide ? 862 : 72, wide ? 22 : 6, wide ? 310 : 340), book = g.div('prx-book', '', wide ? 862 : 10, wide ? 190 : 416, wide ? 310 : 400, wide ? 156 : 34), crew = g.div('prx-crew', '', wide ? 1040 : 4, wide ? 340 : 6, wide ? 122 : 64), over = g.div('prx-over', '', 0, 0), con = g.div('prx-con', '', wide ? 34 : 6, wide ? 468 : 456, wide ? 1138 : 408, wide ? 124 : 180);
  over.hidden = true;
  function mood(m) { crew.innerHTML = g.creature('prx' + n, {mood: m, tone: ['pink', 'yellow', 'green', 'orange', 'blue', 'purple', 'red', 'teal'][n % 8]}); }
  function key(cls, html, attr) { return '<button type="button" class="' + cls + '" ' + (attr || '') + '>' + html + '</button>'; }
  function show(html, ms) { over.hidden = false; over.innerHTML = html; over.style.cssText += ';left:' + mx + 'px;top:' + my + 'px'; var t = show.t = {}; if (ms) g.wait(ms).then(function () { if (show.t === t) over.hidden = true; }); }
  function hide() { show.t = null; over.hidden = true; }
  function arr(v, k, text) { var w = wide ? 560 : 330, h = wide ? 210 : 170; return '<svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '">' + dots(v, k, 10, 10, w - 20, h - 20) + '</svg><p>' + text + '</p>'; }
  function left(v, k) { return v + ' in ' + k + ' equal rows: <b>' + v % k + ' left over</b>. ' + k + ' is not a factor of ' + v + '.'; }
  function bad_(title, why, pic, next) { slips++; busy = true; g.no(); mood('wow'); return g.feedback({ok: false, title: title, why: why, show: '', next: next || 'Try again'}).then(function () { busy = false; hide(); mood('happy'); }); }
  function beam(x, y, c, ok) { // light from the console up to the atom
    fx.innerHTML = '<g class="prx-beam"><path d="M' + (x - 7) + ' ' + y + 'L' + (mx - 26) + ' ' + (cy1 + 8) + 'h52L' + (x + 7) + ' ' + y + 'z" fill="' + c + '" opacity=".55"/><circle cx="' + x + '" cy="' + y + '" r="' + (ok ? 46 : 22) + '" fill="#fff" opacity=".8"/></g>';
  }

  /* console parts */
  function beams(list, extra) { return '<div class="prx-row prx-beams">' + list.map(function (k) { return key('prx-b' + (sw && sw[k] ? ' on' : ''), (st === 'pairs' || st === 'tests' ? '' : '<i>÷</i>') + k, 'data-b="' + k + '" style="--c:' + (isP(k) ? tone(k).wash : '#E3E8F7') + '"' + (st === 'tests' ? ' aria-pressed="' + !!sw[k] + '"' : '') + ' aria-label="' + (st === 'pairs' ? k + ' rows' : 'Beam ' + k) + '"'); }).join('') + '</div>' + (extra ? '<div class="prx-row">' + extra + '</div>' : ''); }
  function pad(label, go) { return '<div class="prx-row prx-pad">' + ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '←'].map(function (k) { return key('prx-k', k, 'data-k="' + k + '"' + (k === '←' ? ' aria-label="Delete"' : '')); }).join('') + '</div><div class="prx-row"><span class="prx-ask">' + label + ' <b>' + (entry || '?') + '</b></span>' + key('llg-key prx-go', go || 'Check', 'data-go') + '</div>'; }
  var ICE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 2v20M3.5 7l17 10M20.5 7l-17 10M9 3.500l3 3 3-3M9 20.500l3-3 3 3"/></svg>';
  function freeze() { return key('llg-key prx-ice', ICE + 'It is prime: freeze it', 'data-ice'); }
  function draw() {
    var s = '', c = '', i, w = cx1 - cx0;
    if (st === 'pairs') { s = at ? dots(R.n, at, cx0 + 40, cy0 + (wide ? 60 : 44), w - 80, cy1 - cy0 - (wide ? 90 : 66)) + '<text x="' + mx + '" y="' + (cy0 + (wide ? 42 : 30)) + '" text-anchor="middle" font-size="' + (wide ? 27 : 20) + '" font-weight="700" fill="#fff">' + at + ' row' + (at > 1 ? 's' : '') + (R.n % at ? ': ' + R.n % at + ' left over' : ' of ' + R.n / at) + '</text>' : atom(mx, my, wide ? 74 : 56, R.n); c = beams([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], key('llg-key prx-go', 'I have every pair', 'data-go')); }
    else if (st === 'sort') { R.list.forEach(function (v, k) { if (k === at) return; var fin = at >= R.list.length, z = fin ? 1.35 : 1, x = mx + (k - (R.list.length - 1) / 2) * (wide ? 118 : 70) * (fin ? 1.12 : 1), y = fin ? my : cy0 + (wide ? 56 : 42), u = (wide ? 17 : 12) * z, o = (wide ? 25 : 17) * z; s += k > at ? atom(x, y, wide ? 23 : 17, v, {cls: 'dim'}) : isP(v) ? crystal(x, y, (wide ? 24 : 18) * z, v) : v === 1 ? atom(x, y, u, 1, {c: '#D8DEE8'}) : fin ? atom(x, y - u * 1.5, u, R.res[k]) + atom(x, y + u * 1.5, u, v / R.res[k]) : atom(x - o, y, u, R.res[k]) + atom(x + o, y, u, v / R.res[k]); }); if (at < R.list.length) s += atom(mx, my + (wide ? 50 : 34), wide ? 72 : 52, R.list[at], {cls: 'new'}); c = beams([2, 3, 5, 7], freeze() + key('llg-key', 'Neither', 'data-nei')); }
    else if (st === 'mult') { var cols = wide ? 5 : 4; R.list.forEach(function (v, k) { var q = wide ? 5 : k > 7 ? 2 : 4, x = cx0 + w * (k % cols + .5 + (!wide && k > 7 ? 1 : 0)) / cols, y = cy0 + (wide ? 118 + Math.floor(k / 5) * 190 : 62 + Math.floor(k / 4) * 100) + (k % 2 ? 22 : -10) * (wide ? 1 : .5); s += atom(x, y, wide ? 42 : 28, v, chosen[v] ? {c: '#8FF0B0', cls: 'lit', at: 'data-n="' + v + '"', sel: 1} : {at: 'data-n="' + v + '" role="button" tabindex="0" aria-label="' + v + '"', cls: 'pick'}); }); c = '<div class="prx-row">' + key('llg-key prx-go', 'That is all of them', 'data-go') + '</div>'; }
    else if (st === 'split' || st === 'part' && R.t === 'split') { R.list.forEach(function (v, k) { if (k === at) return; var x = mx + (k - 1) * (wide ? 230 : 124), y = at > 2 ? my : cy0 + (wide ? 60 : 44); s += k > at ? atom(x, y, wide ? 25 : 18, v, {cls: 'dim'}) : atom(x - (wide ? 42 : 27), y, wide ? 22 : 16, R.res[k]) + '<text x="' + x + '" y="' + (y + 8) + '" text-anchor="middle" font-size="24" font-weight="700" fill="#fff">×</text>' + atom(x + (wide ? 42 : 27), y, wide ? 22 : 16, v / R.res[k]); }); if (at < 3) s += atom(mx, my + (wide ? 50 : 34), wide ? 76 : 54, R.list[at], {cls: st === 'split' ? 'new' : ''}); c = st === 'split' ? beams([2, 3, 4, 5, 6, 7, 8, 9]) : pad(R.list[at] + ' = ' + first + ' ×', 'Split'); }
    else if (st === 'tests') { s = big(R.n) ; c = beams([2, 3, 5, 9, 10], key('llg-key prx-go', 'Fire the beams', 'data-go')); }
    else if (st === 'tree' || st === 'part') { s = forest(); c = st === 'part' ? pad(cur.n + ' = ' + first + ' ×', 'Split') : beams([2, 3, 4, 5, 6, 7, 8, 9, 10], freeze()); }
    else if (st === 'pow') { s = towers(primes(R.nums[0]), {}); var cn = count(primes(R.nums[0])); c = '<div class="prx-row"><span class="prx-ask">' + R.nums[0] + ' =</span>' + Object.keys(cn).map(function (p, k) { return (k ? '<span class="prx-x">×</span>' : '') + '<span class="prx-pw" style="--c:' + tone(+p).wash + '"><b>' + p + '<sup>' + exps[p] + '</sup></b>' + key('', '−', 'data-ex="-' + p + '" aria-label="Power of ' + p + ' down"') + key('', '+', 'data-ex="' + p + '" aria-label="Power of ' + p + ' up"') + '</span>'; }).join('') + '</div><div class="prx-row">' + key('llg-key prx-go', 'Check', 'data-go') + '</div>'; }
    else if (st === 'venn' || st === 'region' || st === 'num') { rings(); s = null; c = st === 'venn' ? '<div class="prx-row">' + key('llg-key prx-go', 'No more equal pairs', 'data-go') + '</div>' : st === 'region' ? '<div class="prx-row"><span class="prx-ask">' + (R.story ? 'Which crystals answer this order?' : 'Which crystals make the <b>' + (R.ask2[qi] === 'h' ? 'HCF' : 'LCM') + '</b>?') + '</span></div><div class="prx-row">' + key('llg-key prx-rg', dot2(0) + 'Only the overlap', 'data-rg="h"') + key('llg-key prx-rg', dot2(1) + 'Everything in the rings', 'data-rg="l"') + '</div>' : pad((part().length ? part().join(X) + (part().length > 1 ? ' =' : ':') : 'No shared primes. HCF ='), 'Check'); }
    else if (st === 'square') { s = towers(primes(R.nums[0]), added); c = '<div class="prx-row prx-beams">' + [2, 3, 5, 7].map(function (p) { return key('prx-b', '<i>×</i>' + p, 'data-add="' + p + '" style="--c:' + tone(p).wash + '" aria-label="Multiply by a crystal ' + p + '"'); }).join('') + '</div><div class="prx-row">' + key('llg-key', 'Clear', 'data-clr') + key('llg-key prx-go', added.length ? 'It is a square now' : 'It is a square already', 'data-go') + '</div>'; }
    if (s != null) sv.innerHTML = s; con.innerHTML = c; con.className = 'prx-con s-' + st;
  }
  function dot2(all) { return '<svg viewBox="0 0 44 28"><defs><clipPath id="prxk"><circle cx="15" cy="14" r="12"/></clipPath></defs><g stroke="' + INK + '" stroke-width="2.5"><circle cx="15" cy="14" r="12" fill="' + (all ? '#FFE08A' : '#fff') + '"/><circle cx="29" cy="14" r="12" fill="' + (all ? '#FFE08A' : '#fff') + '"/><circle cx="29" cy="14" r="12" fill="#FFE08A" clip-path="url(#prxk)"/><circle cx="15" cy="14" r="12" fill="none"/></g></svg>'; }
  function big(v) { // the number as separate digit atoms, for the divisibility rules
    var d = String(v).split(''), r = wide ? 58 : 40, s = '<ellipse cx="' + mx + '" cy="' + (my - 20) + '" rx="' + (d.length * r * 1.35) + '" ry="' + r * 1.6 + '" fill="rgba(255,224,138,.16)" stroke="#fff" stroke-opacity=".6" stroke-width="3"/>'; d.forEach(function (c, i) { s += atom(mx + (i - (d.length - 1) / 2) * r * 2.3, my - 20, r, +c, {c: i === d.length - 1 ? '#FFB3C7' : '#FFE08A'}); }); return s;
  }

  /* trees */
  function leaves(t) { return t.kids ? leaves(t.kids[0]).concat(leaves(t.kids[1])) : [t]; }
  function depth(t) { return t.kids ? 1 + Math.max(depth(t.kids[0]), depth(t.kids[1])) : 0; }
  function forest() {
    var s = '', two = trees.length > 1, hw = (cx1 - cx0) / trees.length;
    trees.forEach(function (t, i) {
      if (!t) return; var x0 = cx0 + i * hw + (wide ? 34 : 12), x1 = x0 + hw - (wide ? 68 : 24), lv = leaves(t), dp = Math.max(depth(t), 1), r = Math.min(wide ? 34 : 25, (x1 - x0) / lv.length / (two ? 2.3 : 2.5), (cy1 - cy0) / (dp + 1) / 2.35), y0 = cy0 + (dp > 3 ? r * 1.6 : wide ? 74 : 52), dy = Math.min(wide ? 104 : 80, (cy1 - y0 - r * 1.7) / dp), k = 0; r = Math.max(r, wide ? 17 : 13);
      if (!t.kids) r = wide ? 46 : 34;
      (function put(q, d) { q.y = t.kids ? y0 + d * dy : cy0 + (cy1 - cy0) * .42; q.r = r; if (q.kids) { put(q.kids[0], d + 1); put(q.kids[1], d + 1); q.x = (q.kids[0].x + q.kids[1].x) / 2; } else q.x = x0 + (x1 - x0) * (k++ + .5) / lv.length; })(t, 0);
      (function lines(q) { if (q.kids) q.kids.forEach(function (z) { s += '<path d="M' + q.x + ' ' + (q.y + r * .8) + 'L' + z.x + ' ' + (z.y - r * .8) + '" stroke="#C9D3FF" stroke-width="4" stroke-linecap="round"/>'; lines(z); }); })(t);
      (function nodes(q) { var a = 'data-id="' + i + '" role="button" tabindex="0" aria-label="' + q.n + '"'; s += q.ice ? crystal(q.x, q.y, r, q.n, {cls: q.new_ ? 'new' : ''}) : '<g' + (q.kids ? ' opacity=".62"' : '') + '>' + atom(q.x, q.y, r, q.n, {sel: q === cur, cls: (q.new_ ? 'new ' : '') + (q.kids ? '' : 'pick'), at: q.kids ? '' : 'data-l="' + i + '.' + lv.indexOf(q) + '" role="button" tabindex="0" aria-label="' + q.n + '"'}) + '</g>'; q.new_ = 0; if (q.kids) q.kids.forEach(nodes); })(t);
    });
    if (two) s = '<path d="M' + mx + ' ' + (cy0 + 40) + 'V' + (cy1 - 40) + '" stroke="#fff" stroke-opacity=".35" stroke-width="3" stroke-dasharray="4 12"/>' + s;
    return s;
  }
  function pickNext() { cur = null; trees.some(function (t) { return t && leaves(t).some(function (q) { if (!q.ice) { cur = q; return true; } }); }); }
  function ice(q) { if (isP(q.n) && q.n < 8) q.ice = 1; return q; }
  function write() { // the number written as a product, one line for each split
    if (R.t === 'routes' && !wide) { book.innerHTML = '<p>' + trees.filter(Boolean).map(function (t) { return leaves(t).map(function (q) { return q.n; }).join(X); }).join(' &nbsp; and &nbsp; ') + '</p>'; return; }
    book.innerHTML = trees.filter(Boolean).map(function (t) { return '<p>' + t.log.slice(wide ? -(trees.length > 1 ? 2 : 4) : -1).map(function (x, i) { return (i || !wide ? '' : '<b>' + t.n + '</b> ') + (wide ? '' : t.n + ' ') + '= ' + x; }).join('<br>') + (t.log.length ? '' : '<b>' + t.n + '</b>') + '</p>'; }).join('');
  }
  function sqBook() { write(); if (added.length) book.innerHTML = (wide ? book.innerHTML : '') + '<p>' + [R.nums[0]].concat(added).join(X) + ' = ' + R.nums[0] * prod(added) + '</p>'; }
  function grow(f) {
    var t = trees.filter(function (t) { return t && leaves(t).indexOf(cur) >= 0; })[0], a = ice({n: f, new_: 1}), b = ice({n: cur.n / f, new_: 1}); cur.kids = [a, b]; t.log.push(leaves(t).map(function (q) { return q.n; }).join(X)); g.sfx('whoosh'); if (!t.first) t.first = Math.min(f, t.n / f);
    pickNext(); st = 'tree'; draw(); write(); check();
  }
  function check() {
    if (cur) { hint(); return; } busy = true; hint();
    if (R.t === 'routes' && !trees[1]) { g.sfx('ok'); g.wait(800).then(function () { trees[1] = {n: R.nums[1], log: [], new_: 1}; pickNext(); busy = false; draw(); write(); hint(); }); return; }
    g.sfx('ok'); g.wait(900).then(function () { busy = false; if (R.t === 'routes') { finish('Same primes both times: ' + primes(R.nums[0]).join(X), 'You started with ' + trees[0].first + X + trees[0].n / trees[0].first + ' and with ' + trees[1].first + X + trees[1].n / trees[1].first + '. Every route ends in the same primes.', 'Split ' + R.nums[0] + ' into primes in two different ways. Are the primes the same?', 'Yes: ' + primes(R.nums[0]).join(X)); } else stage(si + 1); });
  }

  /* towers of equal crystals, for powers and squares */
  function towers(a, more) {
    var all = a.concat(more.length ? more : []), c = count(a), m = count(more.length ? more : []), ks = Object.keys(count(all)).map(Number), top = Math.max.apply(null, ks.map(function (p) { return (c[p] || 0) + (m[p] || 0); })), r = Math.min(wide ? 32 : 24, (cy1 - cy0 - 40) / top / 2.75), s = '', i, x, sp = wide ? 150 : 84;
    ks.forEach(function (p, k) { x = mx + (k - (ks.length - 1) / 2) * sp; for (i = 0; i < (c[p] || 0) + (m[p] || 0); i++) s += crystal(x, cy1 - 34 - r * 1.3 - i * r * 2.6, r, p, {dash: i >= (c[p] || 0), cls: i >= (c[p] || 0) && i === (c[p] || 0) + (m[p] || 0) - 1 ? 'new' : ''}); s += '<path d="M' + (x - r * 1.5) + ' ' + (cy1 - 28) + 'h' + r * 3 + '" stroke="#C9D3FF" stroke-width="5" stroke-linecap="round"/>'; }); return s;
  }
  function rows2(all) { // two equal rows: a square number shares its primes into two equal teams
    var c = count(all), up = [], lo = [], i; Object.keys(c).map(Number).forEach(function (p) { for (i = 0; i < c[p]; i++) (i % 2 ? lo : up).push(p); while (lo.length < up.length) lo.push(0); });
    var r = Math.min(wide ? 34 : 24, (cx1 - cx0 - 50) / up.length / 2.5), s = ''; [up, lo].forEach(function (row, j) { row.forEach(function (p, i) { var x = mx + (i - (row.length - 1) / 2) * r * 2.6, y = my + (j ? 1 : -1) * r * 1.7; s += p ? crystal(x, y, r, p, {cls: 'new'}) : '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="none" stroke="#F6AC80" stroke-width="4" stroke-dasharray="7 6"/>'; }); }); return s;
  }

  /* two rings */
  function spot(it) { // where a crystal rests
    var z = items.filter(function (q) { return q.s === it.s && !q.gone; }), k = z.indexOf(it), c = it.s === 'M' ? 1 : 2, rw = Math.ceil(z.length / c), sx = wide ? 78 : 47, sy = wide ? 82 : 60, d = wide ? 245 : 118;
    if (z.length < 3) { c = 1; rw = z.length; } if (it.s === 'M' && z.length > 3) { c = 2; rw = Math.ceil(z.length / 2); sx *= .85; }
    return [mx + (it.s === 'A' ? -d : it.s === 'B' ? d : 0) + (k % c - (c - 1) / 2) * sx, my + (wide ? 14 : 12) + (Math.floor(k / c) - (rw - 1) / 2) * sy];
  }
  function rings() {
    if (!sv.querySelector('.prx-rings') || !items.built) {
      var rx = wide ? 236 : 122, ry = wide ? 180 : 138, d = wide ? 150 : 72; items.built = 1;
      sv.innerHTML = '<g class="prx-rings"><ellipse class="ra" cx="' + (mx - d) + '" cy="' + (my + 8) + '" rx="' + rx + '" ry="' + ry + '" fill="rgba(153,214,209,.3)" stroke="#99D6D1" stroke-width="5"/><ellipse class="rb" cx="' + (mx + d) + '" cy="' + (my + 8) + '" rx="' + rx + '" ry="' + ry + '" fill="rgba(245,184,211,.3)" stroke="#F5B8D3" stroke-width="5"/>' + [0, 1].map(function (i) { return '<text x="' + (mx + (i ? 1 : -1) * (wide ? 330 : 164)) + '" y="' + (cy0 + (wide ? 50 : 32)) + '" text-anchor="middle" font-size="' + (wide ? 34 : 23) + '" font-weight="700" fill="' + (i ? '#F9CDE0' : '#B9ECE6') + '">' + R.nums[i] + '</text>'; }).join('') + '</g>' + items.map(function (it, i) { return '<g class="prx-m" data-m="' + i + '" role="button" tabindex="0" aria-label="' + it.p + ' in the ring of ' + R.nums[it.s === 'A' ? 0 : 1] + '">' + crystal(0, 0, wide ? 27 : 19, it.p) + '<path class="ring" d="M0-44l34 17v54L0 44l-34-17v-54z" transform="scale(' + (wide ? 1 : .72) + ')" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="8 6"/></g>'; }).join('');
    }
    sv.querySelectorAll('.prx-m').forEach(function (e, i) { var it = items[i], p = spot(it.gone ? it.twin : it), on = !region || (region === 'h' ? it.s === 'M' : true); e.style.transform = 'translate(' + p[0] + 'px,' + p[1] + 'px)'; e.style.opacity = it.gone ? 0 : on ? 1 : .25; e.classList.toggle('sel', selC === it); e.style.pointerEvents = it.gone || it.s === 'M' ? 'none' : ''; });
  }
  function inside(s) { return items.filter(function (q) { return !q.gone && s.indexOf(q.s) >= 0; }).map(function (q) { return q.p; }).sort(function (a, b) { return a - b; }); }
  function part() { return region === 'h' ? inside('M') : inside('AMB'); }
  function ansOf(k) { var h = L.gcd(R.nums[0], R.nums[1]); return k === 'h' ? h : R.nums[0] * R.nums[1] / h; }

  function hint() {
    var a = R.nums || [], t = {
      pairs: found && found.length ? 'Tap another number of rows. Look for full rows.' : 'Tap a number of rows. Which ones fill up with none left?', sort: 'Is ' + (R.list && R.list[at]) + ' prime? Test it with beams, then decide.', mult: 'Tap every number in the ' + R.m + ' times table.', split: 'Tap a beam that divides ' + (R.list && R.list[at]) + '.', part: 'Which number goes with ' + first + '?', tests: 'Use the last digit and the digit sum.',
      tree: cur ? (R.t === 'routes' && trees[1] && !trees[1].kids ? 'Now start with a different pair.' : isP(cur.n) || cur.n > 50 && !cur.kids && cur.n % 2 ? 'Can ' + cur.n + ' split, or is it prime?' : 'Tap a beam to split ' + cur.n + '.') : 'Only primes are left!', pow: 'Count equal crystals. Set each power.', venn: 'Tap equal crystals, one from each number, to join them.', region: 'Overlap or everything?' + (R.story ? ' Think about the order.' : ''), num: part && region ? (part().length ? 'Multiply the crystals.' : 'The overlap is empty. What is the HCF?') : '', square: 'A square shares its primes into two equal rows.'}[st];
    g.say(t);
  }
  function stage(i) {
    si = i; st = R.st[i]; entry = ''; hide(); fx.innerHTML = ''; region = null; selC = null;
    if (st === 'pairs') { found = []; at = 0; } if (st === 'sort' || st === 'split') { at = 0; R.res = []; } if (st === 'mult') chosen = {}; if (st === 'tests') sw = {}; else sw = null;
    if (st === 'tree') { trees = [{n: R.nums[0], log: [], new_: 1}]; if (R.t === 'routes') trees[1] = null; else if (R.nums[1]) trees[1] = {n: R.nums[1], log: [], new_: 1}; pickNext(); write(); }
    if (st === 'pow') { exps = {}; primes(R.nums[0]).forEach(function (p) { exps[p] = 1; }); }
    if (st === 'venn') { items = []; primes(R.nums[0]).forEach(function (p) { items.push({p: p, s: 'A'}); }); primes(R.nums[1]).forEach(function (p) { items.push({p: p, s: 'B'}); }); qi = 0; }
    if (st === 'square') { added = []; sqBook(); }
    if (st === 'pairs' || st === 'mult' || st === 'sort' || st === 'split' || st === 'tests') list();
    draw(); hint();
  }
  function list() { // the notebook in rounds without a tree
    var h = ''; if (st === 'pairs') h = found.map(function (k) { return '<span>' + k + X + R.n / k + '</span>'; }).join('') || 'Factor pairs go here.';
    else if (st === 'mult') h = 'Count in ' + R.m + 's: ' + [1, 2, 3].map(function (k) { return k * R.m; }).join(', ') + ', …'; else if (st === 'tests') h = wide ? 'Last digit: 2, 5 and 10.<br>Digit sum: 3 and 9.' : 'Last digit: 2, 5, 10. Digit sum: 3, 9.'; else if (st === 'sort') h = wide ? 'A prime has exactly <b>two</b> factors: 1 and itself.' : 'Prime: exactly two factors.'; else h = wide ? 'A factor pair multiplies to the number in the atom.' : 'The pair multiplies to the number.';
    book.innerHTML = '<p class="' + (st === 'pairs' && found.length ? 'pr' : '') + '">' + h + '</p>';
  }
  function finish(title, why, q, a) {
    busy = true; hide(); var ok = slips === 0; if (!ok) bad.push(n); mood('glad'); con.innerHTML = ''; g.log({ok: ok, q: q, a: a, why: why, skill: R.t}); g.ok(mx, my, ''); g.wait(650).then(function () { return g.feedback({ok: true, title: title, why: why, next: n === ROUNDS - 1 ? 'Finish' : 'Next order'}); }).then(function () { n++; next(); });
  }

  /* moves */
  function press(k) {
    if (busy || g.paused) return; hide(); fx.innerHTML = '';
    if (st === 'pairs') {
      if (k > 12) return; at = k; g.sfx('pop');
      if (R.n % k) { miss++; if (miss === 3) slips++; g.sfx('bump'); } else { var s = Math.min(k, R.n / k); if (found.indexOf(s) >= 0) g.say(k === s ? 'You have that pair already.' : k + X + s + ' is the same pair as ' + s + X + k + '.'); else { found.push(s); found.sort(function (a, b) { return a - b; }); g.ok(mx, my, s + X + R.n / s); hint(); } }
      draw(); list(); return;
    }
    if (st === 'tests') { if (!(k in {2: 1, 3: 1, 5: 1, 9: 1, 10: 1})) return; sw[k] = !sw[k]; g.sfx('tick'); draw(); return; }
    if (st === 'sort') {
      var v = R.list[at]; if ([2, 3, 5, 7].indexOf(k) < 0) return; if (v === k) { g.sfx('bump'); show('<p>' + k + X + '1 = ' + k + '. The atom does not change.</p>', 2200); return; }
      if (v % k) { g.sfx('bump'); beam(mx, my + 50, '#F6AC80'); show(v < k ? '<p>' + v + ' is smaller than ' + k + '. It cannot split into ' + k + 's.</p>' : arr(v, k, left(v, k)), 2600); return; }
      R.res[at] = k; beam(mx, my + 50, tone(k).wash, 1); g.ok(mx, my, v + ' = ' + k + X + v / k); nextAtom(); return;
    }
    if (st === 'split') { v = R.list[at]; if (k > 9 || k < 2) return; if (v % k) { show(arr(v, k, left(v, k))); bad_(k + ' does not divide ' + v + '.', 'Count in ' + k + 's: ' + k * Math.floor(v / k) + ' is too small and ' + k * Math.ceil(v / k) + ' is too big.'); return; } first = k; st = 'part'; entry = ''; g.sfx('pop'); draw(); hint(); return; }
    if (st === 'tree' && cur) {
      if (k > 10 || k < 2) return; if (cur.n === k) { g.sfx('bump'); show('<p>' + k + X + '1 = ' + k + '. The atom does not change.</p>', 2200); return; }
      if (cur.n % k) { miss++; if (miss === 3) slips++; g.sfx('bump'); beam(cur.x, cur.y, '#F6AC80'); show(cur.n < k ? '<p>' + cur.n + ' is smaller than ' + k + '.</p>' : arr(cur.n, k, left(cur.n, k)), 2600); return; }
      if (R.t === 'routes' && trees[1] && !trees[1].kids && Math.min(k, cur.n / k) === trees[0].first) { g.sfx('bump'); show('<p>You used ' + trees[0].first + X + cur.n / trees[0].first + ' the first time. Choose a different pair.</p>', 2600); return; }
      beam(cur.x, cur.y, tone(k).wash, 1); if (R.ask) { first = k; st = 'part'; entry = ''; g.sfx('pop'); draw(); hint(); return; } grow(k);
    }
  }
  function nextAtom() {
    busy = true; draw(); con.innerHTML = ''; at++; g.wait(st === 'part' || st === 'split' ? 700 : 800).then(function () { busy = false; hide(); fx.innerHTML = ''; if (R.t === 'split') st = 'split'; if (at < R.list.length) { draw(); hint(); return; } draw();
      if (R.t === 'sort') { var p = R.list.filter(isP), one = R.list.indexOf(1) >= 0; finish('Prime: ' + p.sort(function (a, b) { return a - b; }).join(', '), one ? '1 is not prime. It has only one factor. A prime has exactly two.' : 'Each one has exactly two factors: 1 and itself. 2 is the only even prime.', 'Which of these are prime? ' + R.list.slice().sort(function (a, b) { return a - b; }).join(', '), p.join(', ')); }
      else finish('All split.', R.list.map(function (v, i) { return v + ' = ' + R.res[i] + X + v / R.res[i]; }).join('. ') + '.', 'Write each number as two factors, not 1: ' + R.list.join(', '), R.list.map(function (v, i) { return R.res[i] + X + v / R.res[i]; }).join(', ')); });
  }
  function iceIt() {
    if (busy || g.paused) return; hide();
    var v = st === 'sort' ? R.list[at] : cur && cur.n; if (!v || st !== 'sort' && st !== 'tree') return;
    if (isP(v)) { g.sfx('coin'); if (st === 'sort') { g.ok(mx, my + 40, v + ' is prime'); nextAtom(); } else { cur.ice = 1; cur.new_ = 1; pickNext(); draw(); check(); } return; }
    if (v === 1) { bad_('1 is not prime.', 'A prime has exactly two factors. 1 has only one factor: 1. So it is neither prime nor composite.'); return; }
    var f = primes(v)[0]; show(arr(v, f, v + ' = ' + f + X + v / f + '. The rows are full.')); bad_('The crystal cracks: ' + v + ' is not prime.', v + ' = ' + f + X + v / f + '. ' + (v < 10 ? '' : f === 3 ? 'Digit sum: ' + String(v).split('').join(' + ') + ' = ' + String(v).split('').reduce(function (a, b) { return +a + +b; }, 0) + ', so 3 divides it.' : f === 7 ? 'Remember to test 7 as well as 2, 3 and 5.' : f === 2 ? 'It is even, so 2 divides it.' : 'It ends in ' + v % 10 + ', so 5 divides it.'));
  }
  function neither() { if (busy || g.paused || st !== 'sort') return; hide(); var v = R.list[at]; if (v === 1) { g.ok(mx, my + 40, '1 is neither'); nextAtom(); return; } bad_(v + (isP(v) ? ' is prime.' : ' can split.'), isP(v) ? 'It has exactly two factors: 1 and ' + v + '. Only 1 is neither.' : 'Any number above 1 is prime or it splits. Try the beams on ' + v + '.'); }
  function tapN(v) { // multiples
    if (busy || g.paused || st !== 'mult') return; hide(); if (chosen[v]) { delete chosen[v]; g.sfx('tick'); draw(); return; }
    if (v % R.m) { show(v > R.m ? arr(v, R.m, left(v, R.m).replace(/ \S+ is not.*$/, '')) : ''); if (v < R.m) hide(); bad_(v + ' is not a multiple of ' + R.m + '.', R.m % v === 0 ? v + ' is a <b>factor</b> of ' + R.m + '. Multiples start at ' + R.m + ' and get bigger.' : R.m + X + Math.floor(v / R.m) + ' = ' + R.m * Math.floor(v / R.m) + ' and ' + R.m + X + Math.ceil(v / R.m) + ' = ' + R.m * Math.ceil(v / R.m) + '. It jumps over ' + v + '.'); return; }
    chosen[v] = 1; g.sfx('coin'); draw(); g.say(v + ' = ' + R.m + X + v / R.m);
  }
  function tapL(s) { if (busy || g.paused || st !== 'tree') return; var q = leaves(trees[+s.split('.')[0]])[+s.split('.')[1]]; if (q && !q.ice) { cur = q; g.sfx('tick'); draw(); hint(); } }
  function tapM(i) { // two equal crystals, one from each ring, become one in the overlap
    var it = items[i]; if (busy || g.paused || st !== 'venn' || !it || it.s === 'M' || it.gone) return; g.sfx('tick'); if (!selC || selC.s === it.s) { selC = selC === it ? null : it; rings(); return; }
    if (selC.p !== it.p) { miss++; g.sfx('bump'); g.say(selC.p + ' and ' + it.p + ' are not equal. Join equal crystals.'); selC = null; rings(); return; }
    var a = selC.s === 'A' ? selC : it, b = a === it ? selC : it; a.s = 'M'; b.gone = 1; b.twin = a; b.s = 'x'; selC = null; rings(); g.sfx('coin'); hint();
  }
  function pickR(k) {
    if (busy || g.paused || st !== 'region') return; var want = R.ask2[qi], a = R.nums, h = ansOf('h'), l = ansOf('l');
    if (k === want) { region = k; st = 'num'; entry = ''; g.sfx('pop'); draw(); hint(); return; }
    region = k; rings(); region = null; if (R.story) show('<div class="prx-sh">' + line2(want, a[0], a[1], k === 'h' ? h : l, wide ? 600 : 350) + '</div>');
    bad_(k === 'h' ? 'The overlap makes only ' + h + '.' : 'Everything makes ' + l + '. Too big.', k === 'h' ? (R.story ? 'Look at the lines: at ' + h + ' they do not meet. ' : '') + 'A common multiple must be as big as ' + Math.max(a[0], a[1]) + ' or bigger. It needs every crystal.' : (R.story ? 'Nothing can be cut or shared into ' + l + '. ' : '') + 'A common factor must divide ' + a[0] + ' and ' + a[1] + '. Use only the crystals they share.').then(function () { rings(); });
  }
  function num(k) { if (busy || g.paused || st !== 'part' && st !== 'num') return; hide(); if (k === '←') entry = entry.slice(0, -1); else if (entry.length < 4) entry = entry === '0' ? k : entry + k; g.sfx('tick'); var b = con.querySelector('.prx-ask b:last-child'); if (b) b.textContent = entry || '?'; }
  function setE(v) { if (busy || g.paused || st !== 'pow') return; var p = Math.abs(v); exps[p] = Math.max(1, Math.min(7, exps[p] + (v < 0 ? -1 : 1))); g.sfx('tick'); draw(); }
  function go() {
    if (busy || g.paused) return; var v = +entry, a = R.nums || [], q, w;
    if (st === 'pairs') { q = []; for (w = 1; w * w <= R.n; w++) if (R.n % w === 0) q.push(w); if (found.length < q.length) { w = q.length - found.length; bad_(w === 1 ? 'One pair is missing.' : w + ' pairs are missing.', 'Test the rows in order: 1, 2, 3, 4, … Stop when a pair comes back the other way round.', '', 'Keep looking'); return; } finish(q.length + ' pairs. ' + R.n + ' has ' + (R.n === q[q.length - 1] * q[q.length - 1] ? 2 * q.length - 1 : 2 * q.length) + ' factors.', q.map(function (k) { return k + X + R.n / k; }).join(', ') + '.' + (q[q.length - 1] * q[q.length - 1] === R.n ? ' ' + q[q.length - 1] + ' is there twice, so ' + R.n + ' is a square number.' : ''), 'Write every factor pair of ' + R.n + '.', q.map(function (k) { return k + X + R.n / k; }).join(', ')); return; }
    if (st === 'mult') { q = R.list.filter(function (x) { return x % R.m === 0 && !chosen[x]; }); if (q.length) { bad_(q.length === 1 ? 'One more is hiding.' : q.length + ' more are hiding.', 'Count in ' + R.m + 's: ' + [1, 2, 3, 4, 5, 6].map(function (k) { return k * R.m; }).join(', ') + ', … ' + (q.indexOf(R.m) >= 0 ? R.m + ' is a multiple of itself: ' + R.m + X + '1.' : 'Go as far as ' + 12 * R.m + '.'), '', 'Keep looking'); return; } q = R.list.filter(function (x) { return x % R.m === 0; }).sort(function (a, b) { return a - b; }); finish('The reactor is full.', q.map(function (x) { return R.m + X + x / R.m + ' = ' + x; }).slice(0, 5).join(', ') + '.', 'Which of these are multiples of ' + R.m + '? ' + R.list.slice().sort(function (a, b) { return a - b; }).join(', '), q.join(', ')); return; }
    if (st === 'tests') { fire(); return; }
    if (st === 'part') {
      if (!entry) { g.sfx('bump'); return; } w = R.t === 'split' ? R.list[at] : cur.n;
      if (v * first !== w) { var pr = first * v; show(pr && pr < 200 ? arr(pr, first, first + X + v + ' = <b>' + pr + '</b>. The atom has ' + w + '.') : '<p>' + first + X + v + ' = <b>' + pr + '</b>. The atom has ' + w + '.</p>'); bad_(first + X + v + ' = ' + pr + ', not ' + w + '.', pr < w ? 'You need ' + (w - pr) + ' more. Count on in ' + first + 's from ' + pr + '.' : 'That is ' + (pr - w) + ' too many. Count back in ' + first + 's from ' + pr + '.').then(function () { entry = ''; draw(); }); return; }
      if (R.t === 'split') { R.res[at] = first; g.ok(mx, my, w + ' = ' + first + X + v); nextAtom(); } else grow(first); return;
    }
    if (st === 'pow') {
      w = count(primes(a[0])); q = Object.keys(w).filter(function (p) { return w[p] !== exps[p]; })[0]; var pf = primes(a[0]);
      if (q) { bad_('Look at the ' + q + 's again.', (exps[q] === 1 ? 'Power 1 means only one ' + q : q + '<sup>' + exps[q] + '</sup> means ' + Array(exps[q] + 1).join(X + q).slice(3) + ' = ' + Math.pow(q, exps[q])) + '. The tower has ' + w[q] + ' crystal' + (w[q] > 1 ? 's' : '') + ' of ' + q + '.'); return; }
      finish(a[0] + ' = ' + pows(pf), 'The power counts equal primes. Check: ' + Object.keys(w).map(function (p) { return Math.pow(p, w[p]); }).join(X) + ' = ' + a[0] + '.', 'Write ' + a[0] + ' as a product of primes, with powers.', pows(pf)); return;
    }
    if (st === 'venn') { q = inside('A').filter(function (p) { return inside('B').indexOf(p) >= 0; }); if (q.length) { bad_('There is another equal pair.', 'Both rings still have a ' + q[0] + '. Join them.', '', 'Join them'); return; } st = 'region'; selC = null; g.sfx('pop'); draw(); hint(); return; }
    if (st === 'num') {
      if (!entry) { g.sfx('bump'); return; } w = R.ask2[qi]; q = part(); var A = ansOf(w), nm = w === 'h' ? 'HCF' : 'LCM';
      if (v !== A) { bad_(q.length ? 'Not ' + v + '.' : 'The HCF is not ' + v + '.', !q.length ? 'Is there a number that divides every number? Think of the smallest factor.' : w === 'l' && v === a[0] * a[1] ? a[0] + X + a[1] + ' is a common multiple, but it counts the shared crystals twice. Multiply the crystals you see.' : w === 'h' && v === a[0] * a[1] ? 'That is ' + a[0] + X + a[1] + '. The HCF uses only the shared crystals: ' + steps(q) + '.' : v === q.reduce(function (x, y) { return x + y; }, 0) ? 'You added. Multiply the crystals: ' + steps(q) + '.' : (q.length > 2 ? 'Multiply in steps: ' : q.length > 1 ? 'Multiply the crystals: ' : 'There is only one crystal here: ') + steps(q) + '.').then(function () { entry = ''; draw(); }); return; }
      if (qi < R.ask2.length - 1) { qi++; region = null; entry = ''; st = 'region'; g.ok(mx, my, nm + ' = ' + A); draw(); hint(); return; }
      if (R.story) show('<div class="prx-sh">' + line2(w, a[0], a[1], A, wide ? 600 : 350) + '</div>'); var story = R.story, keep = over.innerHTML; region = null; rings();
      var h = ansOf('h'), l = ansOf('l');
      if (R.ask2.length > 1) finish('HCF ' + h + ', LCM ' + l, 'Overlap: ' + h + '. Everything: ' + l + '. Check: ' + h + X + l + ' = ' + a[0] + X + a[1] + ' = ' + h * l + '.', 'Find the HCF and the LCM of ' + a[0] + ' and ' + a[1] + '.', 'HCF ' + h + ', LCM ' + l);
      else finish(story ? A + ' ' + story[1] + ': the ' + nm : nm + ' = ' + A, w === 'h' ? (A === 1 ? 'No shared primes, so 1 is the only common factor.' : a[0] + ' ÷ ' + A + ' = ' + a[0] / A + ' and ' + a[1] + ' ÷ ' + A + ' = ' + a[1] / A + '. Nothing bigger divides both.') : A + ' = ' + a[0] + X + A / a[0] + ' and ' + A + ' = ' + a[1] + X + A / a[1] + '. It is the first number in both times tables.', story ? LT(R.order) : 'Find the ' + nm + ' of ' + a[0] + ' and ' + a[1] + '.', A + (story ? ' ' + story[1] : ''));
      if (story) { over.hidden = false; over.innerHTML = keep; } return;
    }
    if (st === 'square') {
      var pn = primes(a[0]), need = Object.keys(count(pn)).map(Number).filter(function (p) { return count(pn)[p] % 2; }), all = pn.concat(added), c = count(all), odd = Object.keys(c).filter(function (p) { return c[p] % 2; }), N = prod(all), root = Math.round(Math.sqrt(N)); sv.innerHTML = rows2(all);
      if (odd.length) { bad_(N + ' is not a square number.', 'In two equal rows, ' + (odd.length > 1 ? 'the crystals ' + odd.join(' and ') + ' have' : 'one crystal ' + odd[0] + ' has') + ' no partner. In a square number every power is even.').then(draw); return; }
      if (added.length > need.length) { bad_('A square, but a smaller one works.', 'Add a crystal only where one has no partner.').then(function () { added = []; draw(); sqBook(); }); return; }
      finish((need.length ? a[0] + X + prod(need) + ' = ' : '') + N + ' = ' + root + '<sup>2</sup>', N + ' = ' + pows(all) + '. Every power is even, so the primes make two equal rows of ' + root + '.', need.length ? 'What is the smallest number you can multiply ' + a[0] + ' by to make a square number?' : 'Is ' + a[0] + ' a square number? Use its primes.', need.length ? prod(need) + ', because ' + a[0] + X + prod(need) + ' = ' + root + '²' : 'Yes: ' + root + '²'); return;
    }
  }
  function LT(h) { return h.replace(/<[^>]+>/g, ''); }
  function fire() { // divisibility: every beam that is on goes through or bounces
    var v = R.n, T = [2, 3, 5, 9, 10], y = T.filter(function (k) { return v % k === 0; }), wrong = T.filter(function (k) { return sw[k] && v % k; }), gone = y.filter(function (k) { return !sw[k]; }), sum = String(v).split('').reduce(function (a, b) { return a + +b; }, 0), last = v % 10; if (!T.some(function (k) { return sw[k]; })) { g.sfx('bump'); g.say('Switch on at least one beam.'); return; }
    busy = true; g.sfx('whoosh'); sv.innerHTML = T.map(function (k, i) { if (!sw[k]) return ''; var x = mx + (i - 2) * (wide ? 130 : 72), ok = v % k === 0; return '<g class="prx-in"><path d="M' + (x - 9) + ' ' + (cy1 - 6) + 'V' + (ok ? cy0 + 30 : my + 60) + 'h18V' + (cy1 - 6) + 'z" fill="' + (ok ? '#8FF0B0' : '#F6AC80') + '" opacity=".75"/>' + (ok ? '' : '<path d="M' + (x - 14) + ' ' + (my + 48) + 'l28 28m0-28l-28 28" stroke="#F6AC80" stroke-width="7" stroke-linecap="round"/>') + '<text x="' + x + '" y="' + (cy1 - 18) + '" text-anchor="middle" font-size="' + (wide ? 26 : 20) + '" font-weight="700" fill="#fff" stroke="' + INK + '" stroke-width="5" paint-order="stroke">' + k + '</text></g>'; }).join('') + big(v);
    var ds = 'Digit sum: ' + String(v).split('').join(' + ') + ' = ' + sum, why = 'It ends in ' + last + ', so ' + (last === 0 ? '2, 5 and 10 work' : last === 5 ? '5 works, but 2 and 10 do not' : last % 2 ? '2, 5 and 10 do not work' : '2 works, but 5 and 10 do not') + '. ' + ds + ', so ' + (sum % 9 === 0 ? '3 and 9 work.' : sum % 3 === 0 ? '3 works, but 9 does not.' : '3 and 9 do not work.');
    g.wait(700).then(function () { busy = false;
      if (wrong.length || gone.length) { var k = (wrong.concat(gone))[0], w1 = k === 3 || k === 9 ? ds + '. ' + (sum % k ? sum + ' is not in the ' + k + ' times table.' : sum + ' is in the ' + k + ' times table.') : 'Look at the last digit, ' + last + '. ' + (k === 2 ? 'Beam 2 needs an even number.' : k === 5 ? 'Beam 5 needs 0 or 5 at the end.' : 'Beam 10 needs 0 at the end.'); bad_(wrong.length ? 'Beam ' + k + ' bounces off ' + v + '.' : 'A beam is still off, and it works.', w1).then(draw); return; }
      finish(v + ': beams ' + y.join(', '), why, 'Which of 2, 3, 5, 9 and 10 divide ' + v + '?', y.join(', ')); });
  }

  function next() {
    if (n >= ROUNDS) { busy = true; return g.end({line: 'The reactor glows. ' + (ROUNDS - bad.length) + ' of ' + ROUNDS + ' orders were right first time.'}); }
    R = make(g.rng, g.level, n, used); slips = 0; miss = 0; busy = false; items = []; items.built = 0; found = null; sv.innerHTML = ''; order.innerHTML = R.order; order.classList.toggle('long', LT(R.order).length > 74); mood('happy'); g.dots(n, ROUNDS, bad); stage(0);
  }

  g.on(g.el, 'click', function (ev) {
    var b = ev.target.closest('button'), e = ev.target.closest('[data-n],[data-l],[data-m]'); if (b) { var d = b.dataset; if (d.b) press(+d.b); else if (d.k) num(d.k); else if (d.ex) setE(+d.ex); else if (d.rg) pickR(d.rg); else if (d.add) { if (!busy && added.length < 6) { added.push(+d.add); g.sfx('pop'); draw(); sqBook(); } } else if ('clr' in d) { if (!busy) { added = []; draw(); sqBook(); } } else if ('go' in d) go(); else if ('ice' in d) iceIt(); else if ('nei' in d) neither(); }
    else if (e) { if (e.dataset.n) tapN(+e.dataset.n); else if (e.dataset.l) tapL(e.dataset.l); else if (e.dataset.m) tapM(+e.dataset.m); }
  });
  g.key = function (k, ev) {
    var e = ev.target.closest && ev.target.closest('[data-n],[data-l],[data-m]'); if ((k === 'Enter' || k === ' ') && e) { ev.preventDefault(); e.dispatchEvent(new MouseEvent('click', {bubbles: true})); return; }
    if (st === 'part' || st === 'num') { if (/^\d$/.test(k)) num(k); else if (k === 'Backspace') num('←'); else if (k === 'Enter' && ev.target.tagName !== 'BUTTON') go(); return; }
    if (/^\d$/.test(k)) press(k === '0' ? 10 : +k); else if (k === 'f' || k === 'F') iceIt(); else if (k === 'Enter' && ev.target.tagName !== 'BUTTON') go();
  };
  g.peek = function () { return {R: R, st: st, busy: busy, at: at, cur: cur && cur.n, first: first, found: found, chosen: chosen, items: items, qi: qi, added: added, exps: exps, sw: sw, tree2: !!(trees && trees[1] && !trees[1].kids && R.t === 'routes'), f1: trees && trees[0] && trees[0].first}; };
  g.bot = function (wrong) {
    if (busy || !R) return false; var v, q, i, t;
    if (st === 'pairs') { for (i = 1; i * i <= R.n; i++) if (R.n % i === 0 && found.indexOf(i) < 0) break; if (wrong) go(); else if (i * i > R.n) go(); else press(i); }
    else if (st === 'sort') { v = R.list[at]; if (wrong) { if (v === 1 || !isP(v)) iceIt(); else neither(); } else if (v === 1) neither(); else if (isP(v)) iceIt(); else press(primes(v)[0]); }
    else if (st === 'mult') { v = R.list.filter(function (x) { return !(x % R.m) === !wrong && !chosen[x]; })[0]; if (v) tapN(v); else go(); }
    else if (st === 'split') { v = R.list[at]; for (i = wrong ? 9 : 2; i < 10; i++) if (v % i === 0 && v / i > 1) break; press(wrong ? (v % 5 ? 5 : 7) : i); }
    else if (st === 'part') { v = R.t === 'split' ? R.list[at] : cur.n; entry = String(v / first + (wrong ? 1 : 0)); go(); }
    else if (st === 'tests') { if (wrong) { sw[v = R.n % 9 ? 9 : 2] = true; if (R.n % v === 0) sw[v] = false; go(); } else { q = [2, 3, 5, 9, 10].filter(function (k) { return !!sw[k] !== (R.n % k === 0); }); if (q.length) press(q[0]); else go(); } }
    else if (st === 'tree') { if (wrong) { if (!isP(cur.n)) iceIt(); else press(4); } else if (isP(cur.n)) iceIt(); else { t = trees[1] && !trees[1].kids && R.t === 'routes'; for (i = 2; i < 11; i++) if (cur.n % i === 0 && cur.n > i && !(t && Math.min(i, cur.n / i) === trees[0].first)) break; press(i); } }
    else if (st === 'pow') { q = count(primes(R.nums[0])); if (wrong) { exps[Object.keys(q)[0]] = 7; go(); } else { t = Object.keys(q).filter(function (p) { return q[p] !== exps[p]; })[0]; if (t) setE(q[t] > exps[t] ? +t : -t); else go(); } }
    else if (st === 'venn') { q = inside('A').filter(function (p) { return inside('B').indexOf(p) >= 0; }); if (wrong || !q.length) go(); else { tapM(items.findIndex(function (x) { return x.s === 'A' && x.p === q[0]; })); tapM(items.findIndex(function (x) { return x.s === 'B' && x.p === q[0]; })); } }
    else if (st === 'region') pickR(wrong ? (R.ask2[qi] === 'h' ? 'l' : 'h') : R.ask2[qi]);
    else if (st === 'num') { entry = String(ansOf(R.ask2[qi]) + (wrong ? 1 : 0)); go(); }
    else if (st === 'square') { q = count(primes(R.nums[0])); t = Object.keys(q).map(Number).filter(function (p) { return q[p] % 2 && added.indexOf(p) < 0; }); if (wrong) { added = [2, 2, 2]; go(); added = []; } else if (t.length) { added.push(t[0]); draw(); } else go(); }
    return true;
  };
  next();
}

function room(W, H, wide, x0, y0, x1, y1) { // the reactor hall
  var s = '<rect x="-700" y="-700" width="2700" height="2000" fill="#6C5BB8"/>', i, f = y1 + (wide ? 4 : 30);
  for (i = -6; i < 20; i++) s += '<path d="M' + i * 120 + ' -700V' + f + '" stroke="#5E4EA6" stroke-width="4"/>' + (i % 2 ? '<circle cx="' + (i * 120 + 14) + '" cy="' + (y0 + 20) + '" r="4" fill="#4F4192"/><circle cx="' + (i * 120 + 14) + '" cy="' + (y0 + 340) + '" r="4" fill="#4F4192"/>' : '');
  function pipe(d, c, w) { return '<path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="' + (w + 7) + '" stroke-linejoin="round"/><path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linejoin="round"/><path d="' + d + '" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="' + w * .22 + '" stroke-linejoin="round"/>'; }
  s += pipe('M-700 ' + (y0 + 70) + 'H' + (x0 + 40), '#F6AC80', wide ? 26 : 16) + pipe('M-700 ' + (y1 - 90) + 'H' + (x0 + 40), '#99D6D1', wide ? 26 : 16) + pipe('M' + (x1 - 60) + ' ' + (y0 + (wide ? 250 : 60)) + 'H1900', '#FBE27D', wide ? 24 : 16) + (wide ? pipe('M' + (x1 - 60) + ' ' + (y1 - 60) + 'H1900', '#F5B8D3', 24) + pipe('M' + (x0 + 260) + ' -700V' + (y0 + 20), '#A6CBEE', 26) + pipe('M' + (x1 - 260) + ' -700V' + (y0 + 20), '#ADDCB9', 26) : '');
  s += '<path d="M-700 ' + f + 'h2700v1300h-2700z" fill="#3E3478"/><path d="M-700 ' + f + 'h2700v12h-2700z" fill="#8D7CD6" stroke="' + INK + '" stroke-width="3"/>';
  /* the control desk, with a dial and lamps at each end */
  var ky = wide ? 567 : 640, kw = wide ? 1172 : 420;
  s += '<g stroke="' + INK + '" stroke-width="3.5" stroke-linejoin="round"><path d="M' + (wide ? 14 : -40) + ' ' + (f + 9) + 'h' + (wide ? 1172 : 500) + 'l' + (wide ? 26 : 10) + ' 700h' + -(wide ? 1224 : 520) + 'z" fill="#5546A0"/>' + [0, 1].map(function (i) { var x = i ? kw - (wide ? 56 : 52) : (wide ? 84 : 52), d = i ? -1 : 1, r = wide ? 26 : 22; return '<circle cx="' + x + '" cy="' + ky + '" r="' + r + '" fill="#FFF9E3"/><path d="M' + (x - r * .62) + ' ' + (ky + r * .3) + 'a' + r * .7 + ' ' + r * .7 + ' 0 1 1 ' + r * 1.24 + ' 0" fill="none" stroke="' + (i ? '#F0719F' : '#2FA58F') + '" stroke-width="5"/><path class="prx-nd" style="transform-origin:' + x + 'px ' + ky + 'px" d="M' + x + ' ' + ky + 'V' + (ky - r * .62) + '"/><circle cx="' + x + '" cy="' + ky + '" r="3" fill="' + INK + '"/>' + ['#8FF0B0', '#FBE27D', '#F5B8D3'].map(function (c, k) { return '<circle class="prx-st" style="animation-delay:-' + (k * .9 + i) + 's" cx="' + (x + d * (r + 24 + k * 26)) + '" cy="' + (ky + 8) + '" r="' + (wide ? 9 : 7) + '" fill="' + c + '"/>'; }).join(''); }).join('') + '</g>';
  /* the chamber */
  var r = wide ? 70 : 40, w = x1 - x0, h = y1 - y0;
  s += '<defs><radialGradient id="prxg" cy=".45"><stop offset="0" stop-color="#3E6FB0"/><stop offset=".55" stop-color="#2A4384"/><stop offset="1" stop-color="#1E2A5C"/></radialGradient></defs><rect x="' + (x0 - 9) + '" y="' + (y0 - 9) + '" width="' + (w + 18) + '" height="' + (h + 18) + '" rx="' + (r + 9) + '" fill="#C6D0D9" stroke="' + INK + '" stroke-width="4"/><rect x="' + x0 + '" y="' + y0 + '" width="' + w + '" height="' + h + '" rx="' + r + '" fill="url(#prxg)" stroke="' + INK + '" stroke-width="4"/>';
  [[.08, .3, 4], [.2, .82, 3], [.32, .14, 3], [.45, .9, 4], [.6, .1, 3], [.72, .86, 3], [.88, .24, 4], [.94, .7, 3], [.05, .62, 3], [.8, .5, 2], [.15, .5, 2]].forEach(function (p, i) { s += '<circle class="prx-st" style="animation-delay:-' + i * .4 + 's" cx="' + (x0 + w * p[0]) + '" cy="' + (y0 + h * p[1]) + '" r="' + p[2] + '" fill="#CFE6FF"/>'; });
  s += '<path d="M' + (x0 + 16) + ' ' + (y0 + r + 30) + 'V' + (y0 + r) + 'q0-' + (r - 16) + ' ' + (r - 14) + '-' + (r - 14) + 'h60" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="7" stroke-linecap="round"/>';
  [[x0 - 9, y0 + r], [x0 - 9, y1 - r], [x1 + 9, y0 + r], [x1 + 9, y1 - r]].forEach(function (p) { s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (wide ? 8 : 5) + '" fill="#FBE27D" stroke="' + INK + '" stroke-width="3"/>'; });
  return s;
}

document.head.appendChild(L.h('style', '', '.prx-np{pointer-events:none}.prx-sv .prx-a,.prx-sv .prx-c{pointer-events:none}.prx-sv .pick,.prx-sv .lit{pointer-events:auto;cursor:pointer;animation:llgBob 3s ease-in-out infinite}.prx-sv .pick:nth-child(3n){animation-delay:-1s}.prx-sv .pick:nth-child(3n+1){animation-delay:-2s}.prx-sv .dim{opacity:.75}.prx-sv .new{animation:prxNew .42s cubic-bezier(.2,.8,.3,1.3);transform-box:fill-box;transform-origin:50% 50%}@keyframes prxNew{from{transform:translateY(-46px) scale(.3);opacity:0}}.prx-sel{animation:prxDash 1.2s linear infinite}@keyframes prxDash{to{stroke-dashoffset:-32}}.prx-st{animation:prxSt 3.2s ease-in-out infinite}@keyframes prxSt{50%{opacity:.35}}.prx-nd{animation:prxNd 5s ease-in-out infinite}@keyframes prxNd{0%,100%{transform:rotate(-50deg)}50%{transform:rotate(45deg)}}.prx-beam{animation:prxBeam .5s ease-out forwards}@keyframes prxBeam{0%{opacity:0}25%{opacity:1}100%{opacity:0}}.prx-in{animation:prxIn .4s ease-out}@keyframes prxIn{from{transform:translateY(240px)}}' +
  '.prx-m{transition:transform .5s cubic-bezier(.3,.8,.3,1.1),opacity .4s;cursor:pointer}.prx-sv .prx-m .prx-c{pointer-events:auto}.prx-sv [tabindex]{outline:none}.prx-sv [tabindex]:focus-visible{filter:drop-shadow(0 0 7px #fff)}.prx-m .ring{opacity:0}.prx-m.sel .ring{opacity:1}' +
  '.prx-order{padding:14px 18px;border:3px solid #1F2A2E;border-radius:20px;background:#FFF9E3;font-size:23px;font-weight:700;line-height:1.28;min-height:150px;display:grid;align-content:center;text-wrap:balance}.prx-order>b,.prx-order b{color:#6A32B0}.prx-order{display:block}.prx-order.long{font-size:20px}.prx-book{padding:10px 18px;border:3px solid #1F2A2E;border-radius:16px;background:#fff repeating-linear-gradient(transparent 0 29px,#DCE3F5 29px 30.500px);font:600 21px/30px Fraunces,serif;overflow:hidden}.prx-book p+p{margin-top:0}.prx-book .pr{display:flex;flex-wrap:wrap;gap:4px 10px;padding-top:3px}.prx-book .pr span{padding:0 10px;border:2px solid #1F2A2E;border-radius:9px;background:#D7F4EF;line-height:24px;white-space:nowrap}' +
  '.prx-over{z-index:18;transform:translate(-50%,-50%);padding:12px 18px;border:3px solid #1F2A2E;border-radius:20px;background:#33427F;color:#fff;font-size:21px;font-weight:700;text-align:center;box-shadow:0 8px 0 rgba(20,25,50,.35);pointer-events:none;width:max-content}.prx-over svg{display:block}.prx-over p{max-width:560px;margin:4px 0}.prx-sh{padding:8px;border-radius:12px;background:#FFF9E3}' +
  '.prx-con{display:grid;align-content:center;gap:9px}.prx-row{display:flex;justify-content:center;align-items:center;gap:10px}.llg .prx-b,.llg .prx-k,.llg .prx-pw button{display:inline-grid;grid-auto-flow:column;place-items:center;place-content:center;gap:4px;min-width:82px;min-height:54px;border:3px solid #1F2A2E;border-radius:16px 16px 12px 12px;background:var(--c,#fff);font-size:26px;font-weight:700;cursor:pointer;box-shadow:0 5px 0 #17132F}.llg .prx-b i{font-style:normal;font-size:20px;opacity:.7}.llg .prx-b:hover,.llg .prx-k:hover{transform:translateY(-2px);filter:brightness(1.06)}.llg .prx-b:active,.llg .prx-k:active{transform:translateY(4px);box-shadow:0 1px 0 #17132F}.llg .prx-b.on{background:#8FF0B0;box-shadow:0 5px 0 #17132F,0 0 0 5px #fff}.s-tests .prx-b:not(.on){background:#fff!important}.llg .prx-k{min-width:78px;background:#fff}' +
  '.llg .prx-con .llg-key{min-height:50px;box-shadow:0 5px 0 #17132F}.prx-con .llg-key svg{width:28px}.llg .prx-con .prx-go{min-width:210px;background:#FBE27D}.llg .prx-con .prx-go:hover{background:#FFEFA8}.llg .prx-con .prx-ice{background:#D9F1FF}.llg .prx-con .prx-rg svg{width:52px}.prx-ask{font-size:26px;font-weight:700;color:#fff}.prx-ask b{color:#FFE08A;font-family:Fraunces,serif;font-size:1.18em}.prx-x{color:#fff;font-size:28px;font-weight:700}.prx-pw{display:flex;align-items:center;gap:7px;padding:5px 8px 5px 16px;border:3px solid #1F2A2E;border-radius:16px;background:var(--c)}.prx-pw b{min-width:48px;font:700 32px/1 Fraunces,serif}.llg .prx-pw button{min-width:46px;min-height:44px;background:#fff;box-shadow:none;border-radius:11px}' +
  '@container (max-width:640px){.prx-order{padding:7px 12px;border-radius:14px;font-size:16px;line-height:1.22;min-height:0}.prx-order.long{font-size:14.500px;line-height:1.18}.prx-book{padding:0 10px;border-width:2.500px;border-radius:10px;font-size:17px;line-height:29px;background:#fff;white-space:nowrap;text-align:center}.prx-book:has(p+p){display:flex;justify-content:space-around;font-size:15px;padding:0 4px}.prx-book .pr{flex-wrap:nowrap;justify-content:center;gap:4px;padding-top:2px}.prx-book .pr span{padding:0 6px;font-size:15px}.prx-over{font-size:16px;padding:8px 10px}.prx-over p{max-width:340px}.prx-con{gap:7px;align-content:start}.prx-row{gap:6px}.prx-beams{flex-wrap:wrap}.llg .prx-b,.llg .prx-k{min-width:0;flex:0 0 61px;min-height:46px;font-size:21px;border-width:2.500px;box-shadow:0 3px 0 #17132F}.llg .prx-b i{font-size:16px}.s-tree .prx-b{flex-basis:74px}.s-sort .prx-b,.s-square .prx-b{flex-basis:92px}.s-split .prx-b{flex-basis:92px}.prx-pad{flex-wrap:wrap}.llg .prx-con .llg-key{min-height:46px;padding:4px 12px;font-size:17px!important}.llg .prx-con .prx-go{min-width:130px}.prx-ask{font-size:19px}.prx-pw{padding:3px 5px 3px 9px;gap:4px}.prx-pw{display:grid;grid-template-columns:auto auto;justify-items:center;padding:4px 5px}.prx-pw b{grid-column:1/3;min-width:36px;font-size:24px;text-align:center}.s-pow .prx-row{gap:5px}.llg .prx-pw button{min-width:38px;min-height:40px;font-size:20px;flex:none}.prx-x{font-size:18px}.prx-con .llg-key svg{width:22px}.llg .prx-con .prx-rg svg{width:38px}}'));

L.game({
  id: 'prime-reactor', name: 'Prime Reactor', topic: 'Factors, multiples and primes', grades: '6 to 8', time: '10 min', tone: 'purple',
  goal: 'Split number atoms until only prime crystals are left. Then use the crystals to solve orders.',
  how: ['Tap a beam. It splits the atom if it divides it.', 'An atom that cannot split is prime. Freeze it.', 'Rows with something left over? That number is not a factor.'],
  levels: {bronze: 'Factors, multiples, primes', silver: 'Factor trees and HCF', gold: 'LCM, orders and squares'}, keys: 'Number keys fire a beam or type (0 is beam 10). F freezes. Enter checks.',
  sky: '#6C5BB8', cover: function (L) {
    var cr = function (s, x, y, w, o) { return '<svg x="' + x + '" y="' + y + '" width="' + w + '" height="' + w + '">' + L.creature(s, o) + '</svg>'; }, ln = function (a, b, c, d) { return '<path d="M' + a + ' ' + b + 'L' + c + ' ' + d + '" stroke="#C9D3FF" stroke-width="6" stroke-linecap="round"/>'; };
    return '<svg viewBox="0 0 500 460" preserveAspectRatio="xMidYMid slice"><g transform="translate(0 0)">' + room(500, 460, false, 62, 34, 438, 374).replace(/prxg/g, 'prxgc') + '</g><g font-family="Atkinson Hyperlegible,sans-serif">' + ln(250, 104, 168, 188) + ln(250, 104, 332, 188) + ln(332, 188, 282, 282) + ln(332, 188, 384, 282) + ln(168, 188, 116, 282) + ln(168, 188, 214, 282) + atom(250, 100, 42, 36) + atom(168, 186, 31, 4) + atom(332, 186, 31, 9) + crystal(116, 290, 25, 2) + crystal(208, 290, 25, 2) + crystal(288, 290, 25, 3) + crystal(382, 290, 25, 3) + '</g>' + cr('prA', 40, 338, 112, {tone: 'yellow', mood: 'glad', body: 'bean', top: 'antennae', eyes: 2}) + cr('prB', 350, 340, 108, {tone: 'pink', mood: 'wow', body: 'drop', top: 'none', eyes: 1}) + '</svg>';
  }, start: start
});
})();
