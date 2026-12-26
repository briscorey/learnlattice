/* Potion Pour: fractions. One glass, true amounts: a vial of 1/3 is one third as tall as the glass and just as wide. The marks can be
   cut again, and only a common denominator makes every vial end on a mark. The player ties a ribbon where the potion will stop,
   then pours, and the potion answers. All amounts are exact {n, d}; floats are used only to draw. */
(function () {
'use strict';
var L = window.LLG, M = L.MINUS, INK = '#1F2A2E', ROUNDS = 8, frac = L.frac;
var INKS = ['#F277A6', '#4F9FE3', '#F7CB45', '#63C285', '#F4935A', '#A37BE6', '#45B8AE'], TONE = ['pink', 'blue', 'yellow', 'green', 'orange', 'purple', 'teal'];
var CUTS = {bronze: [2, 3, 4, 5, 6, 7, 8, 9, 10, 12], silver: [2, 3, 4, 5, 6, 8, 9, 10, 12, 15], gold: [2, 3, 4, 5, 6, 8, 9, 10, 12, 15]};
var NAMES = {2: 'halves', 3: 'thirds', 4: 'quarters', 5: 'fifths', 6: 'sixths', 7: 'sevenths', 8: 'eighths', 9: 'ninths', 10: 'tenths', 12: 'twelfths', 15: 'fifteenths'};

/* ── exact fractions ── */
function F(n, d) { var g = L.gcd(n, d); return {n: n / g, d: d / g}; }
function add(a, b) { return F(a.n * b.d + b.n * a.d, a.d * b.d); }
function sub(a, b) { return F(a.n * b.d - b.n * a.d, a.d * b.d); }
function mul(a, b) { return F(a.n * b.n, a.d * b.d); }
function cmp(a, b) { return a.n * b.d - b.n * a.d; }
function lcm(a, b) { return a * b / L.gcd(a, b); }
function val(f) { return f.n / f.d; }
/* n/d as it is (not simplified); above 1 as a mixed number */
function H(n, d) { if (typeof n === 'object') { d = n.d; n = n.n; } var w = Math.floor(n / d), r = n - w * d; return !r ? String(w) : (w ? w : '') + frac(r, d); }
function inCut(f, c) { return H(f.n * c / f.d, c); }
function pcs(n) { return n + (n === 1 ? ' piece' : ' pieces'); }

/* ── rounds ── */
var EASY = [[2, 4], [3, 6], [2, 6], [4, 8], [2, 8], [5, 10], [2, 10], [3, 9]], HARD = [[2, 3], [3, 4], [4, 6], [2, 5], [3, 5], [2, 3], [3, 4]];
function pr(r, d) { var n; do { n = r.int(1, d - 1); } while (L.gcd(n, d) > 1); return {n: n, d: d}; }
var make = {
  same: (r, op) => { var d = r.pick([5, 6, 7, 8, 9, 10]), a = r.int(1, d - 2), b = r.int(1, d - 1 - a); if (op === M) { a = r.int(3, d - 1); b = r.int(1, a - 1); } if (a === b) return make.same(r, op); return mark(op, {n: a, d: d}, {n: b, d: d}, 1); },
  equal: r => { var d = r.pick([2, 3, 4, 5]), a = pr(r, d), k = r.pick([8, 9, 10, 12, 6].filter(x => x % d === 0 && x > d)); var q = mark('=', a, null, 1); q.fix = k; return q; },
  count: r => { var d = r.pick([2, 3, 4, 5]), a = pr(r, d), k = r.pick([4, 6, 8, 9, 10, 12].filter(x => x % d === 0 && x > d)); return {t: 'count', T: a, u: {n: 1, d: k}, ans: a.n * k / d, cap: 1}; },
  order: r => {
    var kind = r.pick(['unit', 'top', 'miss']), a;
    if (kind === 'unit') a = r.sample([2, 3, 4, 5, 6, 8, 10], 3).map(d => ({n: 1, d: d}));
    else if (kind === 'top') { var t = r.pick([2, 3]); a = r.sample(t === 2 ? [3, 5, 7, 9] : [4, 5, 7, 8, 10], 3).map(d => ({n: t, d: d})); }
    else a = r.sample([3, 4, 5, 6, 8, 10], 3).map(d => ({n: d - 1, d: d}));
    var s = a.slice().sort(cmp), q; do { q = r.shuffle(a); } while (q.every((x, i) => x === s[i]));
    return {t: 'order', kind: kind, jars: q, sorted: s, cap: 1};
  },
  addE: r => { var p = r.shuffle(r.pick(EASY)), q = mark('+', pr(r, p[0]), pr(r, p[1]), 1); return val(q.ans) < 1 ? q : make.addE(r); },
  addH: r => { var p = r.shuffle(r.pick(HARD)), q = mark('+', pr(r, p[0]), pr(r, p[1]), 1); return val(q.ans) < 1 ? q : make.addH(r); },
  sub: r => { var p = r.shuffle(r.pick(HARD.concat(EASY.slice(0, 3)))), q = mark(M, pr(r, p[0]), pr(r, p[1]), 1); return q.ans.n > 0 ? q : make.sub(r); },
  mixed: r => { var p = r.shuffle(r.pick([[2, 3], [3, 4], [4, 6], [2, 4], [4, 8], [2, 5], [3, 6]])), a = pr(r, p[0]), b = pr(r, p[1]); if (r.chance(.4)) a.n += a.d; var q = mark('+', a, b, 2), v = val(q.ans); return v > 1 && v < 2 && q.ans.d > 1 ? q : make.mixed(r); },
  subM: r => { var p = r.shuffle(r.pick([[2, 3], [3, 4], [4, 6], [2, 5]])), a = pr(r, p[0]), b = pr(r, p[1]); if (cmp(a, b) >= 0) return make.subM(r); a.n += 2 * a.d; return mark(M, a, b, 3); },
  live: (r, big) => {
    var all = r.pick([[[1, 2], [1, 3], [1, 4], [1, 6], [1, 12], [5, 12]], [[1, 2], [1, 3], [1, 4], [1, 6], [1, 12]], [[1, 2], [1, 4], [1, 8], [3, 8]], [[1, 2], [1, 5], [1, 10], [3, 10], [2, 5]]]);
    var v = r.sample(all, 4).map(x => ({n: x[0], d: x[1]})), pick = r.sample([0, 1, 2, 3], big ? 3 : 2), T = pick.reduce((s, i) => add(s, v[i]), {n: 0, d: 1}), ways = 0;
    for (var m = 1; m < 16; m++) { var s = {n: 0, d: 1}; for (var i = 0; i < 4; i++) if (m >> i & 1) s = add(s, v[i]); if (!cmp(s, T)) ways++; }
    if (val(T) > .96 || val(T) < .4 || ways > 1) return make.live(r, big);
    v.sort((a, b) => cmp(b, a)); return {t: 'live', T: T, vials: v, cap: 1, c: v.reduce((c, f) => lcm(c, f.d), 1)};
  },
  plan: (r, big) => {
    var p = r.pick([[[1, 3], [1, 4]], [[1, 2], [1, 5]], [[1, 4], [1, 6]], [[2, 3], [1, 4]], [[1, 2], [1, 3]], [[1, 2], [3, 8]], [[1, 3], [2, 5]]]).map(x => ({n: x[0], d: x[1]})), c = lcm(p[0].d, p[1].d), a = p[0].n * c / p[0].d, b = p[1].n * c / p[1].d,
      from = {0: null}, q = [0], dep = {0: 0}, opts = [];
    while (q.length) { var x = q.shift(); [a, b, -a, -b].forEach((s, i) => { var y = x + s; if (y >= 0 && y <= c && !(y in dep)) { dep[y] = dep[x] + 1; from[y] = [x, i]; q.push(y); } }); }
    Object.keys(dep).forEach(k => { k = +k; if (k && k < c && (big ? dep[k] >= 4 && dep[k] <= 6 : dep[k] === 3)) opts.push(k); }); if (!opts.length) return make.plan(r, big);
    var T = r.pick(opts), path = []; for (x = T; x; x = from[x][0]) path.unshift(from[x][1]);
    return {t: 'plan', T: F(T, c), u: p, c: c, path: path, max: path.length + 4, cap: 1};
  },
  mul: r => { var p = r.shuffle(r.pick([[2, 3], [2, 4], [2, 5], [3, 4], [2, 6], [3, 3], [3, 4], [3, 5]])), A = pr(r, p[0]), B = pr(r, p[1]); if (A.n === 1 && B.n === 1) return make.mul(r); return {t: 'mul', A: A, B: B, ans: mul(A, B), cap: 1}; },
  div: (r, big) => {
    var u = big ? r.pick([[3, 4], [2, 3], [3, 8], [2, 5], [5, 6], [3, 5]]) : r.pick([[1, 4], [1, 3], [1, 2], [1, 5], [1, 6]]), k = r.int(3, 12), A = F(u[0] * k, u[1]), v = val(A);
    return v < 1.1 || v > 2.9 || A.d === 1 || A.d > 6 ? make.div(r, big) : {t: 'div', A: A, u: {n: u[0], d: u[1]}, ans: k, cap: 3};
  }
};
function mark(op, A, B, cap) { return {t: 'mark', op: op, A: A, B: B, cap: cap, c: B ? lcm(A.d, B.d) : A.d, ans: op === '+' ? add(A, B) : op === M ? sub(A, B) : F(A.n, A.d)}; }
var PLAN = {
  bronze: [['count'], ['same', '+'], ['order'], ['equal'], ['same', M], ['count'], ['order'], ['same', '+']],
  silver: [['addE'], ['addH'], ['live'], ['sub'], ['mixed'], ['live', 1], ['sub'], ['mixed']],
  gold: [['mul'], ['div'], ['plan'], ['mul'], ['subM'], ['div', 1], ['plan', 1], ['mul']]
};

function start(g) {
  var W = g.W, wide = g.wide, base = wide ? 452 : 450, GH = wide ? 334 : 296, gw = wide ? 112 : 80, gx = wide ? 862 : 316, X0 = wide ? 262 : 10, X1 = wide ? 776 : 262, n = 0, bad = [], seen = {}, done = [],
    r, V = [], glass, cut = 0, pos = 0, num = 1, busy = false, slips = 0, stream = null, spill = null, T = 0, dirty = true, help = false, sel = -1, phase = 0, cols = 1, keep = {}, tray = null, moves = [], level = {n: 0, d: 1}, cast = null, stir = null;
  g.svg(scene(W, wide, base));
  var shelf = g.svg('').appendChild(ns('g')), sv = g.svg('', 'pp-live'), hits = g.div('pp-hits', '', 0, 0), who = g.div('pp-who', '', wide ? 34 : 4, wide ? base - 200 : 8, wide ? 200 : 82),
    tk = g.div('pp-tk', '', wide ? 24 : 92, wide ? 16 : 8, wide ? 390 : 320, wide ? 124 : 86), cork = g.div('pp-cork', '', gx + gw / 2 - 4, 0), ctl = g.div('pp-ctl', '', wide ? 20 : 4, wide ? 500 : 474, wide ? 1160 : 412);
  function ns(t) { return document.createElementNS('http://www.w3.org/2000/svg', t); }

  /* ── drawing ── */
  var tags = '';
  function amount(v) { return v.lay.reduce((s, l) => s + l.a, 0); }
  function sfr(x, y, a, b, z, col) { // a stacked fraction in SVG, centred
    var w = Math.floor(a / b), k = a - w * b, s = '', dx = 0, f = ` font-weight="700" text-anchor="middle" fill="${col || INK}">`; if (w) { s += `<text x="${x - (k ? z * .42 : 0)}" y="${y + z * .42}" font-size="${z * 1.2}"${f}${w}</text>`; dx = z * .42; } if (!k) return s;
    var hw = z * (b > 9 || k > 9 ? .62 : .4); return `${s}<text x="${x + dx}" y="${y - z * .2}" font-size="${z}"${f}${k}</text><path d="M${x + dx - hw} ${y}h${2 * hw}" stroke="${col || INK}" stroke-width="${Math.max(1.8, z * .09)}"/><text x="${x + dx}" y="${y + z * .95}" font-size="${z}"${f}${b}</text>`;
  }
  function vessel(v, i) {
    var x = v.cx - v.w / 2, y = v.base - (v.lift || 0), h = v.cap * v.s, top = y - h, s = '', id = 'ppc' + i, a = 0, tot = amount(v), k, yy;
    s += `<clipPath id="${id}"><path d="M${x} ${top - 2}h${v.w}V${y - 10}q0 10-10 10h${20 - v.w}q-10 0-10-10z"/></clipPath><path d="M${x} ${top}h${v.w}V${y - 10}q0 10-10 10h${20 - v.w}q-10 0-10-10z" fill="#F4FAFD" opacity=".88"/><g clip-path="url(#${id})">`;
    v.lay.forEach((l, j) => {
      if (l.a < .0005) return; var y0 = y - a * v.s, y1 = y - (a + l.a) * v.s, last = j === v.lay.length - 1 || a + l.a > tot - .0005, wv = last && !g.still ? 3 : 0, p = `M${x} ` + y0; a += l.a;
      p += `V${y1 + Math.sin(T * 3 + v.cx) * wv}`; for (k = 1; k <= 8; k++) p += `L${x + v.w * k / 8} ${y1 + Math.sin(T * 3 + v.cx + k * 1.1) * wv}`; p += `V${y0}z`;
      s += `<path d="${p}" fill="${l.c}"/><path d="M${x + 9} ${y1 + 8}V${Math.max(y1 + 9, y0 - 8)}" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".45"/>`;
      if (!g.still) for (k = 0; k < 3; k++) { var q = (T * .22 + k * .37 + j * .21 + i * .13) % 1; yy = y0 - q * (y0 - y1); s += `<circle cx="${x + v.w * (.3 + .22 * k) + Math.sin(T * 2 + k) * 3}" cy="${yy}" r="${2.5 + k}" fill="#fff" opacity="${.5 * (1 - q)}"/>`; }
      if (j) s += `<path d="M${x} ${y0}h${v.w}" class="ppk" stroke-dasharray="7 5"/>`;
      if (l.l && y0 - y1 > (wide ? 46 : 38)) { var z = wide ? 19 : 16, m = (y0 + y1) / 2; s += `<circle cx="${v.cx}" cy="${m}" r="${z * 1.12}" fill="#fff" opacity=".85"/>` + sfr(v.cx, m, l.l.n, l.l.d, z * .8); }
    });
    var c = v.cut; if (c) for (k = 1; k <= Math.floor(v.cap * c + .001); k++) { yy = y - k * v.s / c; var one = k % c === 0; s += `<path d="M${x} ${yy}h${v.w}" stroke="${INK}" stroke-width="${one ? 3 : 1.8}" opacity="${one ? .95 : .62}"/>`; }
    s += `</g><path d="M${x - 5} ${top}q5 0 5 6V${y - 10}q0 10 10 10h${v.w - 20}q10 0 10-10V${top + 6}q0-6 5-6" fill="none" stroke="${INK}" stroke-width="${v.sel ? 6 : 4}" stroke-linecap="round" stroke-linejoin="round"/>`;
    if (v.cloth) { var ch = (h + 16) * v.cloth, cy = top - 10; s += `<path d="M${x - 9} ${cy}h${v.w + 18}l5 ${ch}q-${(v.w + 28) / 8} 9-${(v.w + 28) / 4} 0t-${(v.w + 28) / 4} 0t-${(v.w + 28) / 4} 0t-${(v.w + 28) / 4} 0z" fill="${v.dye}" class="ppK"/>`; if (v.cloth > .5) s += `<path d="M${x + v.w * .22} ${cy + 14}v${ch - 28}M${x + v.w * .78} ${cy + 14}v${ch - 28}" class="ppk" opacity=".3" stroke-linecap="round"/>`; }
    if (v.tag) { var t = '', tz = v.tz || (wide ? 21 : 18), tw = tz * (v.tag.d > 9 ? 2.3 : 1.9) + (v.tag.n > v.tag.d ? tz * .7 : 0), th = tz * 2.45, ty = v.cloth != null ? y - h / 2 - th / 2 : v.mid ? y - amount0(v) * v.s / 2 - th / 2 : top - th - 5;
      t += `<g><rect x="${v.cx - tw / 2}" y="${ty}" width="${tw}" height="${th}" rx="${v.mid ? 6 : 9}" fill="${v.fit ? '#D6F0DD' : '#FFFDF4'}" class="ppk"/>${sfr(v.cx, ty + th / 2, v.tag.n, v.tag.d, tz)}</g>`;
      if (v.fit) t += `<g><circle cx="${v.cx + tw / 2 + 5}" cy="${ty + 6}" r="13" fill="#4FA86A" class="ppk"/><path d="M${v.cx + tw / 2 - 1} ${ty + 6}l4 5 8-9" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></g>`; tags += t; }
    return s;
  }
  function amount0(v) { return v.full || amount(v); }
  function drawTray() { // one whole as a square: rows are the first fraction, columns the second
    var t = tray, s = '', i, x = t.x, y = base - t.z, c = r.B, k; s += `<path d="M${x} ${y}h${t.z}v${t.z}h${-t.z}z" fill="#F4FAFD"/>`;
    for (i = 0; i < cols; i++) { var on = keep[i], cw = t.z / cols, hh = t.z * val(c) * (on || !t.go ? t.left : 1); s += `<rect x="${x + i * cw}" y="${base - hh}" width="${cw}" height="${hh}" fill="${t.col}" opacity="${cols > 1 && !on ? .38 : 1}"/>`; if (on) s += `<path d="M${x + (i + .5) * cw} ${y - 8}l-9-12h18z" fill="#FBE27D" class="ppk"/>`; }
    for (k = 1; k < c.d; k++) s += `<path d="M${x} ${base - t.z * k / c.d}h${t.z}" class="ppk" opacity=".6"/>`;
    if (t.go) for (k = 0, i = 0; i < cols; i++) if (keep[i]) for (var j = 0; j < c.n; j++) s += `<text x="${x + (i + .5) * t.z / cols}" y="${base - (j + .5) * t.z / c.d + 8}" font-size="${wide ? 25 : 20}" font-weight="700" text-anchor="middle" fill="#1F2A2E">${++k}</text>`;
    for (i = 1; i < cols; i++) s += `<path d="M${x + t.z * i / cols} ${y}v${t.z}" class="ppk"/>`;
    s += `<path d="M${x} ${y}h${t.z}v${t.z}h${-t.z}z" fill="none" class="ppK"/>`; var ty = base - t.z * val(c), bz = wide ? 20 : 16; s += `<path d="M${x - 22} ${base}v${ty - base}m-7 0h14M${x - 29} ${base}h14" class="ppk" fill="none"/><circle cx="${x - 24}" cy="${(base + ty) / 2}" r="${bz * 1.25}" fill="#FFFDF4" class="ppk"/>` + sfr(x - 24, (base + ty) / 2, c.n, c.d, bz * .85);
    return s;
  }
  function draw() {
    var s = (r.planks || []).map(y => `<path d="M${X0 - 4} ${y}h${X1 - X0 + 8}v11h${-(X1 - X0 + 8)}z" fill="#D9A56B" class="ppk"/>`).join('');
    if (spill) s += `<ellipse cx="${spill.x}" cy="${base + 9}" rx="${gw * .5 + 62 * spill.k}" ry="${8 + 7 * spill.k}" fill="${spill.c}" class="ppk"/>`;
    tags = ''; if (tray) s += drawTray(); V.forEach((v, i) => { s += vessel(v, i); });
    if (spill) { var x = spill.x, ry = base - glass.cap * glass.s, d = (base + 6 - ry) * Math.min(1, spill.k * 1.6); s += `<path d="M${x - gw / 2 - 6} ${ry + d}V${ry + 2}q0-13 13-13h${gw - 14}q13 0 13 13V${ry + d * .8}q-9 11-14 0V${ry + 11}H${x - gw / 2 + 8}V${ry + d}q-8 11-14 0z" fill="${spill.c}" class="ppk"/>`; }
    if (r.t === 'mark' || r.t === 'mul' && phase || flag()) { var yy = base - ribbon() * glass.s; s += `<path d="M${gx - gw / 2 - 12} ${yy}h${gw + 12}" stroke="#fff" stroke-width="8"/><path d="M${gx - gw / 2 - 12} ${yy}h${gw + 12}" stroke="#C2185B" stroke-width="5"/>`; }
    if (stream) { var a = stream, fx = a.from.cx, fy = a.from.base - a.from.cap * a.from.s - (a.from.lift || 0), tx = a.to.cx, ty = a.to.base - a.to.cap * a.to.s, up = Math.max(8, Math.min(fy, ty) - (wide ? 72 : 44)), sy = Math.max(ty, a.to.base - amount(a.to) * a.to.s) + 2, fs = Math.min(a.from.base - 6, a.from.base - amount(a.from) * a.from.s + 4), p = `M${fx} ${fs}V${fy + 4}C${fx} ${up} ${tx} ${up} ${tx} ${ty + 4}V` + sy, z = Math.min(a.from.w, a.to.w) * .2 + 3;
      s += `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${p}" stroke="${INK}" stroke-width="${z + 7}"/><path d="${p}" stroke="${a.c}" stroke-width="${z}"/><path d="${p}" stroke="#fff" opacity=".6" stroke-width="${z * .3}" stroke-dasharray="14 26" stroke-dashoffset="${-T * 260}"/></g>`; }
    sv.innerHTML = s + tags;
  }
  function flag() { return r.t === 'count' || r.t === 'live' || r.t === 'plan'; }
  function ribbon() { return flag() ? val(r.T) : pos / cut; }
  function place() { // the ribbon and its label
    var on = r.t === 'mark' || r.t === 'mul' && phase || flag(); cork.hidden = !on; if (!on) return; var y = base - ribbon() * glass.s; cork.style.top = Math.max(wide ? 40 : 96, y - (wide ? 32 : 27)) + 'px';
    cork.innerHTML = flag() ? `<span class="pp-rib is-set">${H(r.T)}</span>` : `<button type="button" class="pp-rib" aria-label="Ribbon at ${pos}/${cut}. Use the up and down arrows.">${pos ? H(pos, cut) : '0'}</button>`; dirty = true;
  }
  function vial(f, cx, col, o) { return Object.assign({cx: cx, w: gw, base: base, s: glass.s, cap: val(f) + 14 / glass.s, lay: [{a: val(f), c: col}], tag: f, amt: f, col: col}, o || {}); }
  function cups() { // the small cups: the same true size, only wider or taller
    var a = gw * glass.s * val(r.u), w = Math.sqrt(a / 1.12), h = a / w, room = X1 - X0, per = Math.floor((room + 8) / (w + 10)), i, vs = [], step = h * 1.14 + 26, rows = Math.ceil(num / per); r.planks = [];
    for (i = 1; i < rows; i++) r.planks.push(base - i * step + 3);
    for (i = 0; i < num; i++) { var row = Math.floor(i / per), inrow = Math.min(per, num - row * per); vs.push({cx: (X0 + X1) / 2 + (i % per - (inrow - 1) / 2) * (w + 10), w: w, base: base - row * step, s: h / val(r.u), cap: val(r.u) * 1.12, lay: r.t === 'count' ? [{a: val(r.u), c: r.col}] : [], tag: r.u, mid: 1, full: val(r.u), tz: Math.max(12, Math.min(20, w * .24))}); }
    V = [glass].concat(vs); dirty = true;
  }

  /* ── one liquid move, true at every moment ── */
  function flow(from, to, a, c, lab, ms) {
    var l0 = from.lay.map(l => Object.assign({}, l)), l = {a: 0, c: c, l: lab}, k = 0, start = amount(from); to.lay.push(l); stream = {from: from, to: to, c: c}; g.sfx('whoosh');
    return new Promise(ok => {
      var off = g.loop(dt => { k = Math.min(1, k + dt * 1000 / (g.still ? 120 : ms)); l.a = a * k; var left = start - a * k, s = 0; if (!from.inf) from.lay = l0.map(q => { var z = Math.max(0, Math.min(q.a, left - s)); s += q.a; return Object.assign({}, q, {a: z, l: null}); }).filter(q => q.a > .0004);
        if (to === glass && amount(glass) > glass.cap && !spill) { spill = {x: gx, c: c, k: 0}; g.sfx('bump'); } if (spill) spill.k = Math.min(1, spill.k + dt * 1.6); dirty = true; if (k === 1) { off(); stream = null; ok(); } });
    });
  }

  /* ── a round ── */
  function next() {
    if (n >= ROUNDS) return g.end({line: `You got ${ROUNDS - bad.length} of ${ROUNDS} potions exact at the first try.`});
    var p = PLAN[g.level][n], i = 0, key; do { r = make[p[0]](g.rng, p[1]); key = JSON.stringify([r.t, r.op, r.A, r.B, r.T, r.u, r.sorted]); } while (seen[key] && ++i < 30); seen[key] = 1;
    slips = 0; help = n < 3; phase = 0; reset(); cast = {seed: 'p' + g.rng.int(1, 9999), tone: g.rng.pick(['teal', 'orange', 'pink', 'blue', 'green', 'yellow'])}; guest('happy'); ticket(); g.dots(n, ROUNDS, bad); controls(); hint();
  }
  function reset() {
    var ci = (n * 2 + g.level.length) % 7, c1 = INKS[ci], c2 = INKS[(ci + 1) % 7]; r.ci = ci; r.col = c1; spill = null; tray = null; sel = -1; r.planks = []; moves = []; level = {n: 0, d: 1}; stir = null; busy = false;
    glass = {cx: gx, w: gw, base: base, s: GH / r.cap, cap: r.cap + (wide ? 14 : 12) * r.cap / GH, lay: [], cut: 0}; V = [glass]; cut = r.fix || (r.t === 'mark' && cut && slips ? cut : r.t === 'mark' ? 2 : 0); pos = r.t === 'mark' || r.t === 'mul' ? pos && slips ? pos : 0 : 0; num = r.t === 'count' || r.t === 'div' ? slips ? num : 1 : 1;
    if (r.t === 'mark') {
      var xs = wide ? (r.B ? [480, 662] : [520]) : (r.B ? [62, 168] : [115]);
      if (r.op === M) { glass.lay = [{a: val(r.A), c: c1, l: r.A}]; V.push(vial(r.B, xs[1], c1, {lay: [], ghost: 1})); }
      else { V.push(vial(r.A, xs[0], c1)); if (r.B) V.push(vial(r.B, xs[1], c2)); }
    } else if (r.t === 'live') r.vials.forEach((f, i) => { V.push(vial(f, wide ? 326 + i * 134 : [62, 172][i % 2], INKS[(ci + i) % 7], wide ? {} : {base: i < 2 ? base : base - GH * val(r.vials[0]) - 64})); });
    else if (r.t === 'plan') r.u.forEach((f, i) => { V.push(vial(f, wide ? [480, 662][i] : [62, 168][i], i ? c2 : c1, {inf: 1})); });
    else if (r.t === 'div') { glass.lay = [{a: val(r.A), c: c1, l: r.A}]; cups(); } else if (r.t === 'count') cups();
    else if (r.t === 'mul') { var z = Math.sqrt(gw * GH) * (wide ? 1.2 : 1); tray = {x: wide ? 420 : 62, z: z, col: c1, left: 1}; if (!phase) { cols = 1; keep = {}; } else cut = cut || 2; }
    else if (r.t === 'order') { V = []; jars(r.jars); }
    if (!wide && r.t === 'live') r.planks = [base - GH * val(r.vials[0]) - 61];
    cutAll(); place(); buttons(); dirty = true;
  }
  function jars(a) { var gap = wide ? 200 : 132, x0 = wide ? 470 : 78, s = wide ? 208 : 205; V = a.map((f, i) => ({cx: x0 + i * gap, w: wide ? 104 : 78, base: base, s: s, cap: 1.05, lay: [{a: val(f), c: INKS[(r.ci + f.d) % 7]}], tag: f, amt: f, cloth: 1, dye: ['#CDB6F1', '#A6CBEE', '#F5B8D3'][i]})); }
  function cutAll() { V.forEach(v => { if (r.t === 'order' || v.mid) return; v.cut = cut; v.fit = help && cut && v !== glass && r.t === 'mark' && v.amt.n * cut % v.amt.d === 0; }); }
  function guest(mood, magic) {
    var b = magic ? {tone: TONE[r.ci], top: ['crown', 'bunny', 'horns', 'leaf', 'cat', 'tuft', 'antennae'][n % 7], pattern: n % 2 ? 'spots' : 'stripes', mood: 'glad'} : {tone: cast.tone, mood: mood}; who.innerHTML = r.t === 'order' ? (wide ? '' : L.creature(cast.seed, b)) : L.creature(cast.seed, b); who.className = `pp-who${magic ? ' m' + n % 3 : ''}`; trio(mood);
  }
  function trio(mood, wrong) { // three friends on the lids: small, middle, big
    hits.querySelectorAll('.pp-sit').forEach(e => { e.remove(); }); if (r.t !== 'order') return;
    [0, 1, 2].forEach(i => { var z = (wide ? [70, 100, 134] : [50, 72, 96])[i], e = L.h('div', 'pp-sit', L.creature('sit' + n + i, {tone: ['green', 'orange', 'teal'][i], mood: wrong && wrong[i] ? 'cross' : mood})); e.style.cssText = `left:${(wide ? 470 : 78) + i * (wide ? 200 : 132) - z / 2}px;top:${base - (wide ? 208 : 205) * 1.05 - 12 - z * .98}px;width:${z}px`; hits.appendChild(e); });
  }
  function ticket() {
    var a = r.t === 'mark' ? (r.B ? [`<b>${H(r.A)} ${r.op} ${H(r.B)}</b>`, r.op === '+' ? 'Tie the ribbon where it will reach.' : `Take ${H(r.B)} out. Where will it stop?`] : [`<b>${H(r.A)}</b>`, `This glass has ${NAMES[r.fix]}. Where is ${H(r.A)}?`]) :
      r.t === 'count' ? [`<b>${frac(1, r.u.d)} × ? = ${H(r.T)}</b>`, 'Fill to the ribbon with small vials.'] : r.t === 'div' ? [`<b>${H(r.A)} ÷ ${H(r.u)}</b>`, `How many ${H(r.u)} cups can you fill?`] :
      r.t === 'live' ? [`<b>Make ${H(r.T)}</b>`, 'Use each vial once, or not at all.'] : r.t === 'plan' ? [`<b>Make ${H(r.T)}</b>`, `Only these two scoops. Pours left: <b class="pp-n">${r.max - moves.length}</b>`] :
      r.t === 'mul' ? [`<b>${H(r.A)} of ${H(r.B)}</b>`, phase ? `The same as ${H(r.A)} × ${H(r.B)}.` : `The tray holds ${H(r.B)}. Keep ${H(r.A)} of it.`] : ['<b>Who gets which?</b>', 'Smallest drink for the smallest friend.'];
    tk.innerHTML = `<div>${a[0]}<span>${a[1]}</span></div>`;
  }
  function key(html, d, cls, lab) { return `<button type="button" class="llg-key ${cls || ''}" ${d}${lab ? ` aria-label="${lab}"` : ''}>${html}</button>`; }
  function controls() {
    var chips = `<div class="pp-cut"><b>${r.t === 'mul' && !phase ? 'Columns' : wide ? 'Cut each whole into' : 'Cut into'}</b>${CUTS[g.level].filter(c => !(r.t === 'mul' && !phase) || c < 7).map(c => `<button type="button" data-cut="${c}" aria-pressed="${(r.t === 'mul' && !phase ? cols : cut) === c}">${c}</button>`).join('')}</div>`, row = '', a;
    if (r.t === 'order') { ctl.innerHTML = `<div class="pp-row">${key('Lift the covers', 'data-go', 'llg-key--main')}</div>`; return; }
    if (r.t === 'mark' || r.t === 'mul' && phase) row = key('▼', 'data-mv="-1"', 'pp-sq', 'Ribbon down') + key('▲', 'data-mv="1"', 'pp-sq', 'Ribbon up') + key(r.op === M ? 'Take out' : 'Pour', 'data-go', 'llg-key--main');
    else if (r.t === 'mul') row = key('Keep these', 'data-go', 'llg-key--main');
    else if (r.t === 'count' || r.t === 'div') row = `${key(M, 'data-num="-1"', 'pp-sq', 'One less')}<b class="pp-num">${num}</b>` + key('+', 'data-num="1"', 'pp-sq', 'One more') + key(r.t === 'div' ? 'Fill the cups' : 'Pour', 'data-go', 'llg-key--main');
    else if (r.t === 'plan') row = [0, 1].map(i => key('+ ' + H(r.u[i]), `data-op="${i}"`, 'pp-op') + key(M + ' ' + H(r.u[i]), `data-op="${i + 2}"`, 'pp-op')).join('');
    else row = '';
    a = r.fix || r.t === 'count' && !n ? '' : chips; ctl.innerHTML = a + (row ? `<div class="pp-row">${row}</div>` : '');
  }
  function buttons() { // see-through buttons over the glass things you can tap
    hits.innerHTML = ''; var add1 = (v, d, lab) => { var b = L.h('button', 'pp-hit'); b.type = 'button'; b.setAttribute('aria-label', lab); b.setAttribute(d[0], d[1]); var h = v.cap * v.s; b.style.cssText = `left:${v.cx - v.w / 2 - 6}px;top:${v.base - h - (wide ? 52 : 44)}px;width:${v.w + 12}px;height:${h + (wide ? 58 : 50)}px`; hits.appendChild(b); };
    if (r.t === 'live') V.slice(1).forEach((v, i) => { add1(v, ['data-vial', i], `Vial ${v.amt.n}/${v.amt.d}${v.out ? ', empty: take it back' : ': pour it in'}`); });
    if (r.t === 'order') V.forEach((v, i) => { add1(v, ['data-jar', i], `Jar ${v.amt.n}/${v.amt.d}, place ${i + 1}`); });
    if (r.t === 'mul' && !phase) for (var i = 0; i < cols; i++) { var b = L.h('button', 'pp-hit'); b.type = 'button'; b.dataset.col = i; b.setAttribute('aria-label', `Column ${i + 1}${keep[i] ? ', kept' : ''}`); b.style.cssText = `left:${tray.x + i * tray.z / cols}px;top:${base - tray.z}px;width:${tray.z / cols}px;height:${tray.z}px`; hits.appendChild(b); }
    if (r.t === 'mark' || r.t === 'mul' && phase) { var e = L.h('div', 'pp-tapglass'); e.style.cssText = `left:${gx - gw / 2 - 8}px;top:${base - GH - 16}px;width:${gw + 16}px;height:${GH + 20}px`; hits.appendChild(e); }
    if (r.t === 'order') trio('happy');
  }
  function hint() {
    if (r.t === 'mark') g.say(r.fix ? `Tie the ribbon at ${H(r.A)}. Then pour.` : slips > 1 ? `Try ${r.c} parts. Then count the pieces.` : n < 3 || slips ? 'Cut the marks until every vial ends on a line.' : 'Where will the potion stop? Cut, tie, pour.');
    else if (r.t === 'count') g.say(`How many ${frac(1, r.u.d)} vials reach the ribbon?`); else if (r.t === 'div') g.say('Set out the right number of cups.');
    else if (r.t === 'live') g.say('Tap vials to pour. Stop exactly on the ribbon.'); else if (r.t === 'plan') g.say('Pour in and take out. Land on the ribbon.');
    else if (r.t === 'mul') g.say(phase ? 'Now tie the ribbon where the kept part will reach.' : 'Cut the tray into columns. Tap the columns to keep.'); else g.say('Tap two jars to swap them. Less on the left.');
  }

  /* ── the player's moves ── */
  function setCut(c) {
    if (busy || g.paused || r.fix) return; g.sfx('tick');
    if (r.t === 'mul' && !phase) { cols = c; keep = {}; buttons(); } else { var was = cut ? pos / cut : 0; cut = c; pos = Math.round(was * c); cutAll(); place(); }
    controls(); dirty = true;
  }
  function setPos(p) { if (busy || g.paused || cork.hidden || flag()) return; p = Math.max(0, Math.min(r.cap * cut, p)); if (p === pos) return; pos = p; g.sfx('tick'); place(); }
  function setNum(k) { if (busy || g.paused) return; num = Math.max(1, Math.min(12, num + k)); g.sfx('pop'); cups(); cutAll(); ctl.querySelector('.pp-num').textContent = num; }
  function fail(o) { slips++; g.no(); guest('sad'); return g.wait(g.still ? 200 : 500).then(() => g.feedback({ok: false, title: o[0], why: o[1], next: 'Try again'})).then(() => { if (slips > 1) help = true; reset(); guest('happy'); ticket(); controls(); hint(); }); }
  function win(q, a, why, skill, clean) {
    var ok = clean == null ? !slips : clean; if (!ok) bad.push(n); g.log({ok: ok, q: q, a: a, why: why, skill: skill}); stir = {k: 0}; done.push(INKS[r.ci]); guest('glad', 1); bottles();
    if (r.t !== 'order') g.ok(r.t === 'div' ? (X0 + X1) / 2 : gx, base - 150, a); else g.ok((X0 + X1) / 2, base - 140);
    return g.wait(g.still ? 200 : 900).then(() => g.feedback({ok: true, title: r.t === 'order' ? 'Everyone has the right drink.' : 'Exact! ' + a, why: why, next: n === ROUNDS - 1 ? 'Finish' : 'Next visitor'})).then(() => { n++; next(); });
  }
  function go() {
    if (busy || g.paused) return;
    if (r.t === 'mark') return pourMark(); if (r.t === 'order') return lift(); if (r.t === 'count') return pourCount(); if (r.t === 'div') return fill(); if (r.t === 'mul') return phase ? pourTray() : keepCols();
  }
  function pourMark() {
    if (!pos) { g.say('Tie the ribbon first: tap the glass or use the arrows.'); g.sfx('bump'); return; } busy = true;
    var a = V[1], b = V[2], p = r.op === M ? flow(glass, a, val(r.B), r.col, null, 1500) : flow(a, glass, val(r.A), a.col, r.A, 1200).then(() => b && flow(b, glass, val(r.B), b.col, r.B, 1200));
    p.then(() => {
      var m = F(pos, cut), c = r.c, A = r.A, B = r.B, ans = H(r.ans), sum = B ? `${inCut(A, c)} ${r.op} ${inCut(B, c)} = ` + inCut(r.ans, c) : '';
      if (!cmp(m, r.ans)) return win(B ? `${H(A)} ${r.op} ` + H(B) : `How many ${NAMES[r.fix]} make ${H(A)}?`, B ? ans : H(pos, cut), B ? sum + (c !== r.ans.d ? ' = ' + ans : '') + '. ' + (A.d === B.d ? 'The pieces are the same size, so only the number of pieces changes.' : `Both fit into ${NAMES[c]}.`) : `${H(A)} = ${inCut(A, r.fix)}. The pieces are smaller, so you need more of them.`, B ? (A.d === B.d ? 'same denominator' : 'different denominators') : 'equivalent fractions');
      var low = cmp(m, r.ans) < 0, past = low ? 'The potion went past your ribbon.' : 'The potion stopped below your ribbon.', big = B && (cmp(A, B) > 0 ? A : B), o;
      if (!B) o = [past, `Count the ${NAMES[r.fix]} in ${frac(1, A.d)} first: ${pcs(r.fix / A.d)}. ${A.n > 1 ? `Then take ${A.n} lots of that.` : ''}`];
      else if (r.op === '+' && !cmp(m, F(A.n + B.n, A.d + B.d))) o = ['Do not add the bottoms.', `${H(pos, cut)} is less than ${H(big)}, and you poured that in <b>and more</b>. ${A.d === B.d ? `The size of a piece stays the same: ${NAMES[A.d]}.` : 'Cut both into the same size of piece. Then add only the tops.'}`];
      else if (A.n * cut % A.d || B.n * cut % B.d) { var w = A.n * cut % A.d ? A : B; o = ['The marks do not fit.', `Cut into ${NAMES[cut]}, the ${H(w)} ends between two marks. Find a number that ${A.d === B.d ? A.d + ' goes' : `${A.d} and ${B.d} both go`} into.`]; }
      else if (A.d !== B.d && pos === (r.op === '+' ? A.n + B.n : Math.abs(A.n - B.n))) { var z = cut / A.d > 1 ? A : B; o = ['The cut fits. Now count again.', `In ${NAMES[cut]}, ${H(z)} is <b>${z.n * cut / z.d}</b> pieces, not ${z.n}.`]; }
      else o = [past, `In ${NAMES[cut]}, ${H(A)} is ${pcs(A.n * cut / A.d)} and ${H(B)} is ${pcs(B.n * cut / B.d)}. ${r.op === '+' ? 'Put them together.' : 'Take the second from the first.'}`];
      return fail(o);
    });
  }
  function chain(k, f) { var p = Promise.resolve(), i = 0; for (; i < k; i++) (function (i) { p = p.then(() => f(i)); })(i); return p; }
  function pourCount() {
    busy = true; chain(num, i => spill ? null : flow(V[1 + i], glass, val(r.u), r.col, null, 1800 / Math.max(4, num))).then(() => {
      var k = r.u.d / r.T.d; glass.cut = r.u.d;
      if (num === r.ans) return win(`How many ${frac(1, r.u.d)} make ${H(r.T)}?`, String(num), `${H(r.T)} = ${frac(num, r.u.d)}. ${r.T.n > 1 ? `Each ${frac(1, r.T.d)} is ${k} of them.` : ''}`, 'equivalent fractions');
      return fail([num > r.ans ? 'Too much!' : 'Not at the ribbon yet.', `You poured ${frac(num, r.u.d)}. First find how many ${frac(1, r.u.d)} make ${frac(1, r.T.d)}${r.T.n > 1 ? `. Then take ${r.T.n} lots.` : '.'}`]);
    });
  }
  function fill() {
    busy = true; chain(Math.min(num, r.ans), i => flow(glass, V[1 + i], val(r.u), r.col, null, 2200 / Math.max(4, r.ans))).then(() => {
      var c = r.u.d, t = lcm(c, r.A.d), a = r.A.n * t / r.A.d, b = r.u.n * t / c, eq = H(r.A) + ' = ' + frac(a, t); 
      if (num === r.ans) return win(H(r.A) + ' ÷ ' + H(r.u), String(num), `${eq}. Each cup takes ${pcs(b)}: ${a} ÷ ${b} = ${num}.`, 'dividing');
      return fail(num < r.ans ? ['Some potion is left.', `The cups are smaller than 1 whole, so you need more cups. Cut each whole into ${t} and count the pieces.`] : ['Some cups are empty.', `Cut each whole into ${t} and count: ${pcs(a)}. Each cup takes ${b}.`]);
    });
  }
  function keepCols() {
    var k = Object.keys(keep).filter(i => keep[i]).length; if (!k) { g.say('Tap the columns you want to keep.'); g.sfx('bump'); return; }
    if (!cmp(F(k, cols), r.A)) { phase = 1; g.sfx('ok'); cut = 2; pos = 0; cutAll(); place(); buttons(); ticket(); controls(); hint(); dirty = true; return; }
    busy = true; fail([`That is ${H(F(k, cols))} of it.`, `You need ${H(r.A)} of the potion: cut into ${r.A.d} equal columns and keep ${r.A.n}.`]);
  }
  function pourTray() {
    if (!pos) { g.say('Tie the ribbon first: tap the glass or use the arrows.'); g.sfx('bump'); return; } busy = true; var z = tray, src = {cx: z.x + z.z * .5, w: gw, base: base, s: z.z, cap: 1, lay: [{a: val(r.B), c: r.col}], inf: 1}; z.go = 1;
    var k = 0, off = g.loop(dt => { k = Math.min(1, k + dt / (g.still ? .12 : 1.6)); z.left = 1 - k; if (k === 1) off(); });
    flow(src, glass, val(r.ans), r.col, r.ans, 1600).then(() => {
      var k = Object.keys(keep).filter(i => keep[i]).length, all = cols * r.B.d, on = k * r.B.n, m = F(pos, cut), tail = `The tray has ${cols} × ${r.B.d} = ${all} parts. You kept ${k} × ${r.B.n} = ${on} of them`;
      if (!cmp(m, r.ans)) return win(H(r.A) + ' of ' + H(r.B), H(r.ans), `${tail}: ${frac(on, all)}${all !== r.ans.d ? ' = ' + H(r.ans) : ''}.`, 'multiplying');
      return fail(cmp(m, r.B) >= 0 ? ['It cannot be more than you had.', `The tray held ${H(r.B)}. A part of it is less. ${tail}.`] : [cmp(m, r.ans) < 0 ? 'The potion went past your ribbon.' : 'The potion stopped below your ribbon.', tail + '. Empty parts count too.']);
    });
  }
  function pour1(i) {
    if (busy || g.paused) return; var v = V[1 + i]; busy = true;
    if (v.out) { // take back: the layers above slide down
      r.back = (r.back || 0) + 1; var l = glass.lay.filter(q => q.id === i)[0], a0 = l.a, k = 0; l.l = null; g.sfx('down'); v.lay = [{a: 0, c: v.col}]; stream = {from: glass, to: v, c: v.col};
      return void function () { var off = g.loop(dt => { k = Math.min(1, k + dt * (g.still ? 9 : 1.5)); l.a = a0 * (1 - k); v.lay[0].a = a0 * k; dirty = true; if (k === 1) { off(); stream = null; glass.lay = glass.lay.filter(q => q !== l); v.out = 0; level = sub(level, v.amt); after(); } }); }();
    }
    flow(v, glass, val(v.amt), v.col, v.amt, 900).then(() => { glass.lay[glass.lay.length - 1].id = i; v.out = 1; level = add(level, v.amt); after(); });
  }
  function after() {
    var d = cmp(level, r.T), used = r.vials.filter((f, i) => V[1 + i].out); buttons();
    if (!d) return win(`Use some of ${r.vials.map(H).join(', ')} to make ` + H(r.T), used.map(H).join(' + '), `${used.map(f => inCut(f, r.c)).join(' + ')} = ${inCut(r.T, r.c)}${r.c !== r.T.d ? ' = ' + H(r.T) : ''}.`, 'different denominators', !r.over && !((r.back || 0) > 1));
    if (d > 0) { r.over = (r.over || 0) + 1; g.no(); guest('wow'); if (r.over % 2 === 0 || spill) return g.wait(500).then(() => g.feedback({ok: false, title: spill ? 'It spilled!' : 'Too much again.', why: `In ${NAMES[r.c]} the vials hold ${r.vials.map(f => f.n * r.c / f.d).join(', ')} pieces. You need ${r.T.n * r.c / r.T.d}.`, next: 'Start again'})).then(() => { level = {n: 0, d: 1}; reset(); cut = r.c; cutAll(); controls(); guest('happy'); hint(); }); g.say(`Too much by ${H(sub(level, r.T))}. Tap an empty vial to take it back.`); }
    else { guest('happy'); g.say(used.length ? `You have ${H(level)}. You need ${H(r.T)}.` : 'Tap vials to pour. Stop exactly on the ribbon.'); } busy = false;
  }
  function op(i) {
    if (busy || g.paused) return; var f = r.u[i % 2], v = V[1 + i % 2], nl = i < 2 ? add(level, f) : sub(level, f); if (nl.n < 0) { g.say(`There is not enough to take ${H(f)} out.`); g.sfx('bump'); return; }
    busy = true; moves.push(i); var over = val(nl) > 1, p;
    if (i < 2) p = flow(v, glass, val(f), v.col, f, 800); else { var t = Object.assign({}, v, {lay: []}); V[1 + i % 2] = t; p = flow(glass, t, val(f), glass.lay[glass.lay.length - 1].c, null, 800).then(() => { V[1 + i % 2] = v; }); }
    p.then(() => {
      level = nl; ticket(); var u = r.u.map(x => x.n * r.c / x.d), need = r.T.n * r.c / r.T.d, eq = moves.map((m, j) => (m > 1 ? ` ${M} ` : j ? ' + ' : '') + H(r.u[m % 2])).join('');
      if (over) return fail(['It spilled!', `The glass holds 1 whole. Take some out before you pour more in. In ${NAMES[r.c]} the scoops are ${u.join(' and ')}.`]);
      if (!cmp(level, r.T)) return win(`Make ${H(r.T)} with scoops of ${H(r.u[0])} and ` + H(r.u[1]), H(r.T), `${eq} = ${H(r.T)}. In ${NAMES[r.c]} the scoops are ${u.join(' and ')}.`, 'planning');
      if (moves.length >= r.max) return fail(['No pours left.', `Think in ${NAMES[r.c]}: the scoops are ${u.join(' and ')}, and you need ${need}. Which sum or difference makes ${need}?`]);
      busy = false; g.say(`You have ${H(level)}. You need ${H(r.T)}.`);
    });
  }
  function jar(i) {
    if (busy || g.paused) return; if (sel < 0) { sel = i; V[i].sel = 1; V[i].lift = 12; g.sfx('pop'); g.say('Now tap the jar to swap with.'); dirty = true; return; }
    V[sel].sel = 0; V[sel].lift = 0; if (sel === i) { sel = -1; dirty = true; hint(); return; }
    var a = V[sel], b = V[i], xa = a.cx, xb = b.cx, k = 0; V[sel] = b; V[i] = a; sel = -1; busy = true; g.sfx('whoosh');
    var off = g.loop(dt => { k = Math.min(1, k + dt * (g.still ? 12 : 3.4)); var e = k * k * (3 - 2 * k); a.cx = xa + (xb - xa) * e; b.cx = xb + (xa - xb) * e; a.lift = Math.sin(k * Math.PI) * 26; dirty = true; if (k === 1) { off(); a.lift = 0; busy = false; buttons(); hint(); } });
  }
  function lift() {
    busy = true; if (sel >= 0) { V[sel].sel = V[sel].lift = 0; sel = -1; } var k = 1; g.sfx('whoosh'); V.forEach(v => { v.cut = v.amt.d; });
    var off = g.loop(dt => { k = Math.max(0, k - dt * (g.still ? 9 : 1.3)); V.forEach(v => { v.cloth = k; if (!k) { v.cloth = null; v.mid = 1; } }); dirty = true; if (!k) { off(); told(); } });
  }
  function told() {
    var got = V.map(v => v.amt), wrong = got.map((f, i) => f !== r.sorted[i]), why = r.kind === 'miss' ? 'Each jar is one piece short of full. A smaller missing piece leaves more to drink.' : `Each jar has ${pcs(got[0].n)}. More cuts make each piece smaller.`;
    if (!wrong.some(Boolean)) return win('Put in order, smallest first: ' + r.jars.map(H).join(', '), r.sorted.map(H).join(', '), why, 'comparing'); trio('happy', wrong); r.jars = got;
    var i = 0; while (i < 2 && cmp(got[i], got[i + 1]) <= 0) i++; fail([ `Look: ${H(got[i])} is more than ${H(got[i + 1])}.`, why]);
  }
  function bottles() { // finished potions stand on the shelf
    var s = ''; for (var i = 0; i < ROUNDS; i++) s += wide ? bottle(462 + i * 40, 96, 1, done[i]) : bottle(22 + i * 30, 126, .66, done[i]); shelf.innerHTML = s;
  }

  /* ── wiring ── */
  g.on(g.el, 'click', e => {
    var b = e.target.closest('button'); if (!b) { if (e.target.closest('.pp-tapglass')) setPos(Math.round((base - g.pt(e).y) / glass.s * cut)); return; } var d = b.dataset;
    if (d.cut) setCut(+d.cut); else if (d.mv) setPos(pos + +d.mv); else if (d.num) setNum(+d.num); else if (d.vial) pour1(+d.vial); else if (d.jar) jar(+d.jar); else if (d.op) op(+d.op); else if ('go' in d) go();
    else if (d.col) { if (busy || g.paused) return; keep[d.col] = !keep[d.col]; g.sfx('pop'); buttons(); dirty = true; }
  });
  g.drag(cork, {can: () => !busy && !flag(), move: p => { setPos(Math.round((base - p.y) / glass.s * cut)); }});
  g.key = (k, e) => { var bt = e && e.target.tagName === 'BUTTON' && !e.target.closest('.pp-cork'); if (k === 'ArrowUp' || k === 'ArrowDown') { e && e.preventDefault(); var s = k === 'ArrowUp' ? 1 : -1; if (r.t === 'count' || r.t === 'div') setNum(s); else setPos(pos + s); } else if (k === 'Enter' && !bt) { e && e.preventDefault(); go(); } };
  var acc = 0; g.loop(dt => {
    T += dt; acc += dt; if (stir && stir.k < 1 && r.t !== 'order' && r.t !== 'div') { stir.k = Math.min(1, stir.k + dt * 1.4); if (stir.k > .55 && glass.lay.length > 1) { glass.lay = [{a: amount(glass), c: INKS[r.ci]}]; g.burst(gx, base - amount(glass) * glass.s, 10); } dirty = true; }
    if (dirty || acc > .033 && !g.still) { acc = 0; dirty = false; draw(); }
  });
  /* the test robot */
  g.bot = wrong => {
    if (busy) return false; var i;
    if (r.t === 'mark' || r.t === 'mul' && phase) { var c = CUTS[g.level].filter(c => r.ans.n * c % r.ans.d === 0 && (r.t === 'mul' || c % r.c === 0))[0]; if (!r.fix && cut !== c) { setCut(c); return true; } var p = r.ans.n * cut / r.ans.d; if (wrong) p += p > 1 ? -1 : 1; if (pos !== p) { setPos(p); if (!wrong) return true; } go(); return true; }
    if (r.t === 'mul') { if (cols !== r.A.d) setCut(r.A.d); else { for (i = 0; i < r.A.n; i++) keep[i] = true; if (wrong) keep[r.A.n] = true; buttons(); go(); } return true; }
    if (r.t === 'count' || r.t === 'div') { if (wrong || num === r.ans) { if (wrong && num === r.ans) setNum(1); go(); } else setNum(num < r.ans ? 1 : -1); return true; }
    if (r.t === 'order') { for (i = 0; i < 3 && V[i].amt === r.sorted[i]; i++); if (i === 3 || wrong) go(); else if (sel < 0) jar(i); else for (var j = 0; j < 3; j++) if (V[j].amt === r.sorted[sel]) { jar(j); break; } return true; }
    if (r.t === 'live') { if (wrong) { for (i = 0; i < 4; i++) if (!V[1 + i].out) { pour1(i); break; } return true; } for (var m = 1; m < 16; m++) { var s = {n: 0, d: 1}; for (i = 0; i < 4; i++) if (m >> i & 1) s = add(s, r.vials[i]); if (!cmp(s, r.T)) break; } for (i = 0; i < 4; i++) if (V[1 + i].out && !(m >> i & 1)) { pour1(i); return true; } for (i = 0; i < 4; i++) if (!V[1 + i].out && m >> i & 1) { pour1(i); return true; } return true; }
    if (r.t === 'plan') { if (wrong) { op(0); return true; } var on = r.path.slice(0, moves.length).join() === moves.join(); if (on) op(r.path[moves.length]); else op(moves[moves.length - 1] < 2 ? moves[moves.length - 1] + 2 : 0); return true; }
  };
  g.peek = () => ({r, V, pos, cut, num, busy, level, phase, moves}); bottles(); next();
}

/* the shop: night window, shelves, a warm counter. The cover uses the same parts. */
function wall(x, y, w, h) { return `<defs><pattern id="ppw" width="86" height="86" patternUnits="userSpaceOnUse"><rect width="86" height="86" fill="#A893DC"/><path d="M43 30l3.5 9.5 9.5 3.5-9.5 3.5L43 56l-3.5-9.5-9.5-3.5 9.5-3.5zM0-8l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM86-8l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM0 78l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM86 78l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#B7A5E4"/></pattern></defs><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#ppw)"/>`; }
function win(x, y, w, h) {
  var R = w * .17; return `<path d="M${x} ${y + h}V${y + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V${y + h}z" fill="#34407F" class="ppK"/><path d="M${x + w * .72} ${y + h * .2}a${R} ${R} 0 1 0 ${R * .9} ${R * 1.5}a${R * .86} ${R * .86} 0 0 1-${R * .9}-${R * 1.5}z" fill="#FBE27D" class="ppk"/><g fill="#FFF6D2"><circle cx="${x + w * .22}" cy="${y + h * .42}" r="3"/><circle cx="${x + w * .34}" cy="${y + h * .6}" r="2.5"/><circle cx="${x + w * .82}" cy="${y + h * .6}" r="3"/><circle cx="${x + w * .3}" cy="${y + h * .24}" r="2.5"/></g><path d="M${x} ${y + h * .86}q${w * .3}-${h * .16} ${w * .55}-${h * .04}t${w * .45}-${h * .02}V${y + h}H${x}z" fill="#4F7F76" class="ppk"/><path d="M${x + w / 2} ${y}V${y + h}M${x} ${y + h * .52}h${w}" class="ppK"/><path d="M${x - 12} ${y + h}h${w + 24}v13h-${w + 24}z" fill="#D9A56B" class="ppK"/>`;
}
function board(x, y, w) { return `<path d="M${x + 20} ${y + 8}v16l14-14M${x + w - 20} ${y + 8}v16l-14-14" fill="#B9824F" class="ppk"/><path d="M${x} ${y}h${w}v12h-${w}z" fill="#D9A56B" class="ppK"/>`; }
function bottle(x, y, k, c) { return `<g transform="translate(${x} ${y}) scale(${k})" class="ppk"><path d="M-6-44v13q-10 5-10 16v9q0 6 6 6h20q6 0 6-6v-9q0-11-10-16v-13z" fill="#F4FAFD"/>${c ? `<path d="M-15-17h30v11q0 6-6 6h-18q-6 0-6-6z" fill="${c}"/><path d="M-7-52h14v9H-7z" fill="#D9A56B"/>` : ''}</g>`; }
function counter(W, base, lip) { return `<g class="ppK"><rect x="-620" y="${base + 16}" width="${W + 1240}" height="800" fill="#B9824F"/><rect x="-620" y="${base - 3}" width="${W + 1240}" height="${lip}" fill="#EAC797"/></g>`; }
function scene(W, wide, base) {
  var herb = (x, y, c) => `<path d="M${x} -600V${y}" class="ppk"/><path d="M${x} ${y}q-26 12-22 42 18-8 22-42zM${x} ${y}q26 12 22 42-18-8-22-42zM${x} ${y}q-14 26 0 54 14-28 0-54z" fill="${c}" class="ppk"/>`;
  return wall(-600, -600, W + 1200, base + 600) + (wide ? win(1022, 62, 150, 212) + board(436, 96, 348) + herb(812, 22, '#8FCB9F') + herb(985, 6, '#F5B8D3') +
    `<g transform="translate(0 ${base - 470})"><g class="ppK"><path d="M1052 466l-10-12M1160 466l10-12" fill="none"/><path d="M1040 372h132q16 62-18 88-44 18-96 0-34-26-18-88z" fill="#53606B"/><ellipse cx="1106" cy="372" rx="74" ry="15" fill="#63C285"/><g fill="#ADDCB9"><circle cx="1080" cy="366" r="8"/><circle cx="1124" cy="368" r="11"/><circle cx="1108" cy="352" r="6"/></g></g><path d="M1086 338q-14-16 0-30t0-28M1128 342q14-16 0-30t0-24" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/></g>` : win(96, 170, 100, 140) + board(6, 126, 246)) +
    counter(W, base, wide ? 25 : 20) + `<path d="M-600 ${base + (wide ? 74 : 104)}H${W + 600}" stroke="#9C6A3C" stroke-width="4"/>`;
}

document.head.appendChild(L.h('style', '', `.ppk,.ppK{stroke:#1F2A2E;stroke-width:3;stroke-linejoin:round}.ppK{stroke-width:4}.llg-say .llg-fr{font-size:.76em;line-height:1}.pp-ctl .llg-key--main{color:#fff!important}.llg-fb-t>b .llg-fr{font-size:.74em}.pp-ctl .llg-key{font-weight:700}.pp-hit{position:absolute;padding:0;border:0;background:none;cursor:pointer;border-radius:16px}.pp-hit:hover{background:rgba(255,255,255,.22)}.pp-tapglass{position:absolute;cursor:pointer}.pp-sit,.pp-who{position:absolute;pointer-events:none}.pp-sit svg,.pp-who svg{width:100%;height:auto;animation:llgBob 2.4s ease-in-out infinite}.pp-who.m0{animation:ppF 1.5s ease-in-out infinite alternate}.pp-who.m1{animation:ppG .8s cubic-bezier(.2,.9,.3,1.6) forwards;transform-origin:50% 100%}.pp-who.m2{animation:ppS .9s ease-in-out}@keyframes ppF{to{transform:translateY(-46px) rotate(-6deg)}}@keyframes ppG{to{transform:scale(1.28)}}@keyframes ppS{to{transform:rotate(360deg)}}.pp-tk{display:grid;place-items:center;border:3px solid #1F2A2E;border-radius:18px;background:#FFFDF4;box-shadow:5px 5px 0 rgba(31,42,46,.25);text-align:center}.pp-tk::after{content:'';position:absolute;left:92px;bottom:-29px;border:solid transparent;border-width:29px 26px 0 0;border-top-color:#1F2A2E}.pp-tk::before{content:'';position:absolute;z-index:1;left:96px;bottom:-19px;border:solid transparent;border-width:22px 19px 0 0;border-top-color:#FFFDF4}.pp-tk b{display:block;font:700 34px/1 Fraunces,serif;white-space:nowrap}.pp-tk span{font-size:19.5px;line-height:1.2}.pp-tk b .llg-fr span{font-size:30px;line-height:1.05}.pp-tk .llg-fr span{font-size:.86em;line-height:1.02}.pp-tk .pp-n{display:inline;font-size:26px}.pp-tk div>span{display:block;margin-top:5px}.pp-cork{z-index:5}.pp-rib{display:flex;align-items:center;justify-content:center;min-width:78px;height:64px;padding:0 12px 0 24px;border:0;background:#C2185B;clip-path:polygon(0 50%,22% 0,100% 0,100% 100%,22% 100%);color:#fff!important;font:700 25px/1 Fraunces,serif!important;cursor:grab}.pp-rib.is-set{cursor:default;background:#8A1048}.pp-ctl{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:12px 22px;min-height:80px}.pp-cut{display:flex;align-items:center;gap:0;padding:4px 5px 4px 14px;border:2.5px solid #1F2A2E;border-radius:16px;background:#FFF6D2}.pp-cut b{margin-right:10px;font-size:19px}.pp-cut button{width:45px;height:46px;padding:0;border:0;border-radius:11px;background:none;font-weight:700;font-size:21px;cursor:pointer}.pp-cut button:hover{background:#fff}.pp-cut button[aria-pressed=true]{background:#6A32B0;color:#fff}.pp-row{display:flex;align-items:center;justify-content:center;gap:10px}.pp-sq{width:56px;padding:0!important;font-size:22px!important}.pp-num{min-width:62px;padding:7px 0;border:2.5px solid #1F2A2E;border-radius:14px;background:#fff;text-align:center;font:700 30px/1.1 Fraunces,serif}.pp-op{min-width:88px;padding:4px 12px!important;font-size:22px!important}.pp-op .llg-fr{font-size:.86em}@container (max-width:640px){.pp-tk::after,.pp-tk::before{display:none}.pp-ctl{gap:8px;min-height:0}.pp-cut{padding:3px;width:100%;justify-content:center;flex-wrap:nowrap}.pp-cut b{font-size:15px;margin:0 3px 0 4px;line-height:1}.pp-cut button{flex:1;width:auto;min-width:0;height:44px;font-size:18px}.pp-row{gap:8px}.pp-op{min-width:78px;font-size:19px!important;padding:3px 8px!important}.pp-tk b{font-size:27px}.pp-tk b .llg-fr span{font-size:19.5px;line-height:1}.pp-tk span{font-size:15.5px}.pp-tk .pp-n{font-size:20px}.pp-tk div>span{margin-top:2px}.pp-rib{min-width:62px;height:54px;padding:0 4px 0 15px;font-size:19px!important}}`));

L.game({
  id: 'potion-pour', name: 'Potion Pour', topic: 'Fractions', grades: '6 to 7', time: '10 min', tone: 'purple',
  goal: 'Every visitor wants a magic potion. Get the level exact and see what it does to them.',
  how: ['Cut the marks on the glass until every vial ends on a line.', 'Tie the ribbon where the potion will stop.', 'Pour, and see if you were right.'],
  levels: {bronze: 'Equal fractions, order, same bottoms', silver: 'Different bottoms, mixed numbers', gold: '×, ÷ and planning'}, keys: 'Up and down move the ribbon or change the number. Enter pours.',
  sky: '#A893DC', cover: L => {
    var st = '<path d="M108 300C100 60 250 20 252 112v60" fill="none" stroke-linecap="round" stroke="';
    return `<svg viewBox="0 0 500 460" preserveAspectRatio="xMidYMid slice">${wall(-9, -9, 520, 480)}${win(336, 50, 122, 172)}${board(28, 148, 164)}${bottle(62, 148, 1.3, INKS[2])}${bottle(112, 148, 1.6, INKS[3])}${bottle(162, 148, 1.3, INKS[4])}${counter(500, 375, 22)}<path d="M200 372V122h104v250z" fill="#F4FAFD"/><path d="M202 247h100v123H202z" fill="#F277A6"/><path d="M202 164q25-9 50 0t50 0v83H202z" fill="#4F9FE3"/><g class="ppK"><path d="M200 247h104" stroke-dasharray="9 7"/><path d="M200 330h104M200 289h104M200 206h104M200 164h104" opacity=".6"/><path d="M194 116q6 0 6 8v240q0 10 10 10h84q10 0 10-10V124q0-8 6-8" fill="none"/></g><path d="M212 190v44M212 262v90" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".55"/><g fill="#fff" opacity=".6"><circle cx="262" cy="222" r="6"/><circle cx="280" cy="194" r="4"/><circle cx="244" cy="310" r="7"/><circle cx="272" cy="342" r="5"/></g>${st}#1F2A2E" stroke-width="24"/>${st}#4F9FE3" stroke-width="16"/>${st}#fff" stroke-width="4" stroke-dasharray="16 24" opacity=".7"/><g class="ppK"><path d="M58 278v84q0 10 10 10h84q10 0 10-10v-84" fill="#F4FAFD" fill-opacity=".5"/><path d="M60 336h100v26q0 8-8 8H68q-8 0-8-8z" fill="#4F9FE3"/><path d="M190 164h132" stroke="#C2185B" stroke-width="6" style="stroke:#C2185B"/><path d="M316 164l24-22h44v44h-44z" fill="#C2185B"/></g><g transform="translate(330 236) scale(1.24)">${L.creature('sipper', {tone: 'yellow', mood: 'glad', body: 'drop', top: 'crown', eyes: 2, pattern: 'spots'}).replace(/<svg[^>]*>|<\/svg>/g, '')}</g></svg>`;
  }, start: start
});
})();
