/* Number Forge: order of operations. Build a calculation from metal bars, then watch the machine work it out one step at a
   time in the true order: clamps (brackets), powers, × ÷, + −. Every target is made from a full search of all calculations.
   Rounds: P = you tell the machine what goes first; the others = build a calculation that makes the target. */
(function () {
'use strict';
var L = window.LLG, M = L.MINUS, INK = L.INK, ROUNDS = 8, SIGN = {'+': '+', '-': M, '*': '×', '/': '÷'}, DO = {'+': 'add', '-': 'subtract', '*': 'multiply', '/': 'divide'};
var CL = {3: [[], [0], [1]], 4: [[], [0], [1], [2], [0, 1], [1, 2], [0, 2]]};
var PLAN = {
  bronze: ['P', {k: 3, ops: '+*', max: 40, bolt: 1}, 'P', {k: 3, ops: '+-*', max: 50, bolt: 1}, {k: 3, ops: '+-*/', max: 30, bolt: 1}, 'P', {k: 4, ops: '+-*', max: 60, bolt: 1}, {k: 4, ops: '+-*/', max: 50}],
  silver: ['P', {k: 3, ops: '+-*', cl: 1, need: 'cl', max: 50}, 'P', {k: 4, ops: '+-*', cl: 1, need: 'plain', max: 60, bolt: 1}, {k: 4, ops: '+-*', cl: 1, need: 'cl', max: 80}, 'P', {k: 4, ops: '+-*/', cl: 1, need: 'cl', max: 80}, {k: 4, ops: '+-*/', cl: 1, need: 'cl', max: 80}],
  gold: ['P', {k: 3, ops: '+-*', cl: 1, sq: 1, need: 'sq', max: 90}, 'P', {k: 4, ops: '+-*/', cl: 1, sq: 1, need: 'cl', max: 100}, {k: 4, ops: '+-*/', cl: 1, sq: 1, need: 'any', max: 150}, 'P', {k: 4, ops: '+-*/', cl: 1, sq: 1, need: 'any', max: 150}, {k: 4, ops: '+-*/', cl: 1, sq: 1, need: 'both', max: 200}]
};

/* ── the maths. A calculation x = {n: numbers, o: operations, c: [clamped operation?], b: squared bar or null, g: last bar of a squared clamp or null} ── */
function tokens(x) {
  var t = [], c = x.c || [];
  x.n.forEach(function (v, i) { if (c[i] && !c[i - 1]) t.push({k: '('}); t.push({k: 'n', v: v, sq: x.b === i, id: i}); if (c[i - 1] && !c[i]) t.push({k: ')', sq: x.g === i, end: i}); if (i < x.n.length - 1) t.push({k: 'o', v: x.o[i], j: i}); }); return t;
}
function rank(o) { return o === '*' || o === '/' ? 2 : 1; }
/* what the machine does next: {at, kind: 'pow' | 'md' | 'as', inB} */
function nextStep(t) {
  var a = 0, b = t.length - 1, i, inB = false; for (i = 0; i < t.length; i++) if (t[i].k === '(') { a = i + 1; inB = true; while (t[i].k !== ')') i++; b = i - 1; break; }
  for (i = a; i <= b; i++) if (t[i].k === 'n' && t[i].sq) return {at: i, kind: 'pow', inB: inB};
  for (i = a; i <= b; i++) if (t[i].k === 'o' && rank(t[i].v) === 2) return {at: i, kind: 'md', inB: inB};
  for (i = a; i <= b; i++) if (t[i].k === 'o') return {at: i, kind: 'as', inB: inB}; return null;
}
/* may this step go now without changing the answer? (two separate × can go in either order) */
function allowed(t, i) {
  if (t[i].k === 'n') return !!t[i].sq; var l = t[i - 2], r = t[i + 2], A = t[i - 1], B = t[i + 1]; if (t[i].k !== 'o' || A.k !== 'n' || B.k !== 'n' || A.sq || B.sq) return false;
  return !(l && l.k === 'o' && (rank(l.v) > rank(t[i].v) || rank(l.v) === rank(t[i].v) && (l.v === '-' || l.v === '/'))) && !(r && r.k === 'o' && rank(r.v) > rank(t[i].v));
}
function calc(a, o, b) { return o === '+' ? a + b : o === '-' ? a - b : o === '*' ? a * b : a / b; }
function show(v, tight) { return v < 0 && tight ? '(' + M + -v + ')' : L.num(v); }
function doStep(t, i) {
  var s = t[i], out = t.slice(), v, txt, a, b;
  if (s.k === 'n') { v = s.v * s.v; txt = show(s.v, 1) + '² = ' + v; out.splice(i, 1, {k: 'n', v: v, fresh: 1}); }
  else { a = t[i - 1].v; b = t[i + 1].v; v = calc(a, s.v, b) + 0; txt = show(a) + ' ' + SIGN[s.v] + ' ' + show(b, 1) + ' = ' + L.num(v); if (v % 1 || !isFinite(v)) return {bad: b ? 'whole' : 'zero', txt: show(a) + ' ÷ ' + show(b, 1)}; out.splice(i - 1, 3, {k: 'n', v: v, fresh: 1}); }
  for (var j = 1; j < out.length - 1; j++) if (out[j].k === 'n' && out[j - 1].k === '(' && out[j + 1].k === ')') { out.splice(j - 1, 3, {k: 'n', v: out[j].v, sq: out[j + 1].sq, fresh: out[j].fresh}); break; }
  return {t: out, v: v, txt: txt};
}
function write(t) { return t.map(function (z, i) { return z.k === 'n' ? show(z.v, i && t[i - 1].k !== '(' || z.sq) + (z.sq ? '²' : '') : z.k === 'o' ? ' ' + SIGN[z.v] + ' ' : z.k + (z.sq ? '²' : ''); }).join(''); }
function run(t) { var out = [], s, r; while ((s = nextStep(t))) { r = doStep(t, s.at); if (r.bad) return {bad: r.bad, steps: out}; out.push(r.txt); t = r.t; if (r.v < 0) out.neg = 1; } return {v: t[0].v, steps: out}; }
/* fast value for the search: whole numbers only, or NaN */
function flat(v, o, a, b) { for (var s = 0, m = v[a], i = a; i < b; i++) { var y = v[i + 1]; if (o[i] === '*') m *= y; else if (o[i] === '/') { if (!y || m % y) return NaN; m /= y; } else { s += m; m = o[i] === '+' ? y : -y; } } return s + m; }
function value(x) {
  var v = x.n.slice(), o = x.o.slice(), c = x.c || [], i, j; if (x.b != null) v[x.b] *= v[x.b];
  for (i = o.length - 1; i >= 0; i--) if (c[i]) { j = i; while (j > 0 && c[j - 1]) j--; var w = flat(v, o, j, i + 1); if (x.g === i + 1) w *= w; v.splice(j, i - j + 2, w); o.splice(j, i - j + 1); i = j; }
  return flat(v, o, 0, o.length);
}
/* two calculations that differ only by swapping (3 + 4, 4 + 3) or by a clamp that does nothing count as one way */
function shape(x) {
  function parse(t) { // list of {s, f: [{e, n | sum, sq}]}
    var sum = [], term = {s: 1, f: []}, e = 1; sum.push(term);
    for (var i = 0; i < t.length; i++) { var z = t[i]; if (z.k === 'o') { if (rank(z.v) === 1) { term = {s: z.v === '+' ? 1 : -1, f: []}; sum.push(term); e = 1; } else e = z.v === '*' ? 1 : -1; } else if (z.k === 'n') term.f.push({e: e, n: z.v, sq: z.sq}); else if (z.k === '(') { var j = i + 1; while (t[j].k !== ')') j++; var p = parse(t.slice(i + 1, j)); if (!t[j].sq && p.length === 1) { p[0].f.forEach(function (q) { term.f.push({e: q.e * e, n: q.n, sq: q.sq, sum: q.sum}); }); term.s *= p[0].s; } else term.f.push({e: e, sum: p, sq: t[j].sq}); i = j; } }
    var out = []; sum.forEach(function (m) { if (m.f.length === 1 && m.f[0].sum && !m.f[0].sq) m.f[0].sum.forEach(function (y) { out.push({s: y.s * m.s, f: y.f}); }); else out.push(m); }); return out;
  }
  function str(p) { return p.map(function (m) { return (m.s > 0 ? '+' : '-') + m.f.map(function (f) { return (f.e > 0 ? '*' : '/') + (f.sum ? '(' + str(f.sum) + ')' : f.n) + (f.sq ? '^' : ''); }).sort().join(''); }).sort().join(''); }
  return str(parse(tokens(x)));
}
function perms(a) { if (a.length < 2) return [a]; var o = []; a.forEach(function (v, i) { perms(a.slice(0, i).concat(a.slice(i + 1))).forEach(function (p) { o.push([v].concat(p)); }); }); return o; }
/* every calculation with these bars -> {target: {plain, cl, sq, both, list}} */
function search(nums, spec) {
  var map = {}, k = nums.length, seen = {}, ps = perms(nums).filter(function (p) { var q = p.join(); return seen[q] ? 0 : seen[q] = 1; }), os = [[]], i;
  for (i = 0; i < k - 1; i++) os = [].concat.apply([], os.map(function (o) { return spec.ops.split('').map(function (z) { return o.concat(z); }); }));
  (spec.cl ? CL[k] : [[]]).forEach(function (cs) {
    var c = [], st = [[null, null]], j; for (j = 0; j < k - 1; j++) c.push(cs.indexOf(j) >= 0);
    if (spec.sq) { for (j = 0; j < k; j++) st.push([j, null]); for (j = 1; j < k; j++) if (c[j - 1] && !c[j]) st.push([null, j]); }
    ps.forEach(function (p) { os.forEach(function (o) { st.forEach(function (s) { var x = {n: p, o: o, c: c, b: s[0], g: s[1]}, v = value(x); if (!(v > 1) || v > spec.max) return; var m = map[v] = map[v] || {list: []}, q = s[0] != null || s[1] != null; m[cs.length ? q ? 'both' : 'cl' : q ? 'sq' : 'plain'] = 1; m.list.push(x); }); }); });
  }); return map;
}
function ways(list) { // one tidy example of each different way, fewest clamps first
  var by = {}; list.slice().sort(function (a, b) { return cost(a) - cost(b); }).forEach(function (x) { var s = shape(x); if (!by[s]) by[s] = x; else if (by[s].neg == null && run(tokens(by[s])).steps.neg && !run(tokens(x)).steps.neg) by[s] = x; }); var all = Object.keys(by).map(function (s) { return by[s]; }).sort(function (a, b) { return cost(a) - cost(b); }), good = all.filter(function (x) { return !run(tokens(x)).steps.neg; }); if (good.length && good.length < all.length) good.hid = 1; return good.length ? good : all;
}
function cost(x) { return (x.c || []).filter(Boolean).length * 2 + (x.b != null || x.g != null ? 1 : 0); }
function mixed(x) { var a = x.o.some(function (o) { return rank(o) === 1; }), b = x.o.some(function (o) { return rank(o) === 2; }); return a && b; }
function build(r, spec) {
  for (var tries = 0; tries < 60; tries++) {
    var pool = [2, 3, 4, 5, 6, 7, 8, 9, 10, 12], nums = r.sample(spec.k === 3 && spec.ops.indexOf('/') < 0 ? pool.slice(0, 8) : pool, spec.k), map = search(nums, spec);
    var ok = Object.keys(map).filter(function (T) {
      var m = map[T]; if (+T < 4 || m.list.length > (spec.sq ? 260 : 160) || nums.indexOf(+T) >= 0) return false;
      if (spec.need === 'both' ? m.plain || m.cl || m.sq || !m.both : spec.need === 'cl' ? m.plain || m.sq || !m.cl : spec.need === 'sq' ? m.plain || m.cl || !m.sq : spec.need === 'any' ? m.plain || !(m.cl || m.sq) : !m.plain) return false;
      return spec.need && spec.need !== 'plain' || m.list.every(function (x) { return cost(x) || mixed(x); });
    });
    if (spec.ops.indexOf('/') > 0) { var dv = ok.filter(function (T) { return map[T].list.every(function (x) { return x.o.indexOf('/') >= 0; }); }); if (dv.length && r.chance(.6)) ok = dv; }
    while (ok.length) { var T = r.pick(ok), li = map[T].list, b = null;
      if (spec.bolt) { b = li.filter(function (x) { return !cost(x) && !run(tokens(x)).steps.neg && rank(x.o[0]) === 1 && x.o.slice(1).some(function (o) { return rank(o) === 2; }); }); if (!b.length) { ok.splice(ok.indexOf(T), 1); continue; } b = r.pick(b); li = li.filter(function (x) { return x.n[0] === b.n[0] && x.o[0] === b.o[0]; }); }
      var w = ways(li); if (w.length <= 5) return {T: +T, nums: nums, ways: w, spec: spec, bolt: b && {v: b.n[0], o: b.o[0]}}; ok.splice(ok.indexOf(T), 1); }
  }
  return {T: 14, nums: [2, 3, 4], ways: [{n: [2, 3, 4], o: ['+', '*'], c: [], b: null, g: null}], spec: {k: 3, ops: '+-*', cl: spec.cl, sq: spec.sq}};
}
/* 'what goes first' calculations: o = operations, c = clamped ones, b, g = what is squared */
var FIRST = {
  bronze: [[['+*']], [['-+'], ['/*']], [['+*-'], ['-/+'], ['-*+']]],
  silver: [[['*+', [1]]], [['+*-', [2]], ['-*+', [2]]], [['/-*', [1]], ['-+*', [1]], ['*-+', [1]]]],
  gold: [[['+*', [], 2], ['*+', [], 1]], [['+-', [0], null, 1], ['--', [1], null, 2]], [['+*-', [2], null, 3], ['-*+', [], 2], ['*+-', [1], null, 2]]]
};
function predict(r, lv, n) {
  var f = r.pick(FIRST[lv][n < 2 ? 0 : n < 5 ? 1 : 2]), o = f[0].split(''), c = o.map(function (_, i) { return (f[1] || []).indexOf(i) >= 0; });
  for (var i = 0; i < 4000; i++) {
    var x = {n: o.concat(1).map(function (_, j) { return !j && o[0] === '-' ? r.int(10, 40) : r.int(2, 12); }), o: o, c: c, b: f[2] == null ? null : f[2], g: f[3] == null ? null : f[3]}, v = run(tokens(x)), a = x.n.slice(), l2r = a.slice(1).reduce(function (s, y, j) { return calc(s, o[j], y); }, a[0]);
    if (v.bad || v.steps.neg || v.v < 2 || v.v > 120 || (x.b != null || x.g != null) && Math.max.apply(0, v.steps.map(function (s) { return +s.split('= ')[1]; })) > 144 || v.steps.slice(0, -1).some(function (s) { return +s.split('= ')[1] < 2; })) continue;
    if (/^(-\+|\/\*)$/.test(f[0]) ? calc(a[0], o[0], calc(a[1], o[1], a[2])) === v.v || a[1] === a[2] : l2r === v.v) continue; if (x.b != null && x.n[x.b] > 7) continue; return {x: x, v: v.v, steps: v.steps};
  }
  return {x: {n: [2, 3, 4], o: ['+', '*'], c: [], b: null, g: null}, v: 14, steps: ['3 × 4 = 12', '2 + 12 = 14']};
}

/* ── pictures ── */
function inner(s) { return s.replace(/^<svg[^>]*>|<\/svg>$/g, ''); }
var LN = 'stroke="' + INK + '" stroke-linejoin="round" stroke-linecap="round" stroke-width="';
function flames(w) { return '<g class="nf-fire"><path class="a" d="M' + -w + ' 0C' + -w * 1.1 + ' -60 ' + -w * .5 + ' -60 ' + -w * .55 + ' -110 ' + -w * .1 + ' -90 ' + -w * .1 + ' -150 0 -165 ' + w * .1 + ' -120 ' + w * .4 + ' -120 ' + w * .45 + ' -88 ' + w * .9 + ' -80 ' + w * 1.1 + ' -40 ' + w + ' 0z" fill="#F6904F" ' + LN + '4"/><path class="b" d="M' + -w * .62 + ' 0C' + -w * .7 + ' -46 ' + -w * .2 + ' -50 ' + -w * .16 + ' -92 ' + w * .3 + ' -76 ' + w * .2 + ' -50 ' + w * .5 + ' -48 ' + w * .74 + ' -36 ' + w * .72 + ' -18 ' + w * .62 + ' 0z" fill="#FFD84F"/><path class="a" d="M' + -w * .28 + ' 0q0-34 ' + w * .28 + '-48 ' + w * .3 + ' 18 ' + w * .28 + ' 48z" fill="#FFF6D2"/></g>'; }
function gear(x, y, r, c, back) { for (var p = '', i = 0; i < 20; i++) { var a = i * Math.PI / 10, q = i % 4 < 2 ? r : r * .8; p += (i ? 'L' : 'M') + (Math.cos(a) * q).toFixed(1) + ' ' + (Math.sin(a) * q).toFixed(1); } return '<g transform="translate(' + x + ' ' + y + ')"><g class="nf-gear' + (back ? ' back' : '') + '"><path d="' + p + 'z" fill="' + c + '" ' + LN + '4"/><circle r="' + r * .32 + '" fill="#FFF6D2" ' + LN + '4"/></g></g>'; }
function smith(mood) { return inner(L.creature('smith', {tone: 'orange', mood: mood, body: 'bean', top: 'horns', eyes: 2})); }
function room(W, H, wide) {
  var s = '<radialGradient id="nfg"><stop offset=".2" stop-color="#FFB13D" stop-opacity=".75"/><stop offset="1" stop-color="#FFB13D" stop-opacity="0"/></radialGradient><rect x="-640" y="-400" width="' + (W + 1280) + '" height="' + (H + 1100) + '" fill="#8A5FA8"/>', i, j, floor = wide ? 500 : 566;
  for (j = -4; j < 13; j++) for (i = -8; i < (wide ? 19 : 9); i++) if ((i * 7 + j * 5 + 80) % 4 < 2) s += '<rect x="' + (i * 96 + (j % 2 ? 48 : 0)) + '" y="' + (j * 44 + 8) + '" width="84" height="32" rx="8" fill="' + ((i + j) % 3 ? '#9A70B8' : '#7C5299') + '"/>';
  s += '<path d="M-640 ' + floor + 'H' + (W + 640) + 'V' + (H + 700) + 'H-640z" fill="#D9945A" ' + LN + '4"/>'; for (i = -5; i < 14; i++) s += '<path d="M' + (i * 130) + ' ' + (floor + 3) + 'l-' + 40 + ' 700" stroke="#B87742" stroke-width="4"/>';
  if (wide) {
    s += '<circle cx="122" cy="410" r="290" fill="url(#nfg)" class="nf-glow"/><g ' + LN + '4.5"><path d="M8 540V300q0-92 114-92t114 92v240z" fill="#C75F56"/><path d="M40 540V320q0-62 82-62t82 62v220z" fill="#4A2A4E"/></g><g stroke="#8E3B3C" stroke-width="4" stroke-linecap="round"><path d="M14 330h20M14 400h20M14 470h20M210 330h20M210 400h20M210 470h20M70 236l12 18M122 214v22M176 236l-12 18"/></g><g transform="translate(122 536) scale(1.15)">' + flames(66) + '</g><path d="M-10 536h266v26H-10z" fill="#7B73BE" ' + LN + '4.5"/>';
    s += '<g ' + LN + '4"><path d="M905 0v20M1180 0v20" /></g>';
    s += '<g ' + LN + '5"><path d="M246 96h-26v-60M890 330h40v190" fill="none" stroke-width="20"/><path d="M246 96h-26v-60M890 330h40v190" fill="none" stroke="#FFD84F" stroke-width="10"/></g>' + gear(262, 352, 38, '#F5B8D3') + gear(878, 72, 40, '#FFD84F', 1) + gear(880, 344, 32, '#F6AC80');
    s += '<rect x="250" y="24" width="636" height="346" rx="30" fill="#3FB0A8" ' + LN + '5"/><path d="M270 44h596" stroke="#99E0DA" stroke-width="7" stroke-linecap="round"/><rect x="262" y="140" width="612" height="138" rx="20" fill="#35304F" ' + LN + '4.5"/><path d="M276 264h584" stroke="#F6904F" stroke-width="6" stroke-linecap="round" class="nf-glow"/>';
    [[264, 38], [872, 38], [264, 356], [872, 356]].forEach(function (p) { s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="6" fill="#FFF6D2" ' + LN + '3"/>'; });
    s += '<g ' + LN + '4.5"><path d="M286 486h560v24H286z" fill="#A8643A"/><path d="M320 510l-14 60M812 510l14 60" stroke-width="14"/></g>';
    s += '<g class="nf-made"></g>';
  } else {
    s += '<circle cx="210" cy="620" r="260" fill="url(#nfg)" class="nf-glow"/><g transform="translate(52 646) scale(.6)">' + flames(66) + '</g><g transform="translate(372 646) scale(.6)">' + flames(60) + '</g>' + gear(20, 282, 22, '#FFD84F') + gear(402, 96, 22, '#F5B8D3', 1);
    s += '<rect x="5" y="96" width="410" height="186" rx="20" fill="#3FB0A8" ' + LN + '4"/><rect x="9" y="110" width="402" height="98" rx="14" fill="#35304F" ' + LN + '3.5"/><path d="M20 199h380" stroke="#F6904F" stroke-width="5" stroke-linecap="round" class="nf-glow"/>';
  }
  return s;
}
function clamp(side) { var p = side === '(' ? 'M19 6Q5 30 5 50t14 44' : 'M5 6q14 24 14 44T5 94'; return '<svg viewBox="0 0 24 100" preserveAspectRatio="none"><path d="' + p + '" fill="none" stroke="' + INK + '" stroke-width="11" stroke-linecap="round"/><path d="' + p + '" fill="none" stroke="#FFD84F" stroke-width="5.5" stroke-linecap="round"/></svg>'; }

/* ── the game ── */
function start(g) {
  var wide = g.wide, lv = g.level, n = 0, bad = [], seen = {}, busy = true, e, R, mode = null, sel = null, miss = 0, hints = 0, live = null, book = [], lit = '', hot = [], tint = ['#F8BBD6', '#A9D3F5', '#FFE07A', '#B4E3C1'];
  var bg = g.svg(room(g.W, g.H, wide)), made = []; var bs = g.div('nf-smith', '', wide ? 66 : 172, wide ? 424 : 556, wide ? 132 : 76),
    goal = g.div('nf-goal', '', wide ? 36 : 6, wide ? 14 : 6, wide ? 172 : 104), lamps = g.div('nf-lamps', '', wide ? 306 : 116, wide ? 58 : 8, wide ? 530 : 298, wide ? 66 : 80), rail = g.div('nf-rail', '', wide ? 264 : 10, wide ? 142 : 112, wide ? 608 : 400, wide ? 118 : 84),
    tools = g.div('nf-tools', '', wide ? 306 : 10, wide ? 290 : 216, wide ? 530 : 400, wide ? 68 : 58), pad = g.div('nf-book', '', wide ? 908 : 8, wide ? 20 : 290, wide ? 274 : 404, wide ? 440 : 136), tray = g.div('nf-tray', '', wide ? 290 : 8, wide ? 386 : 434, wide ? 552 : 404, wide ? 100 : 66), keys = g.div('nf-keys', '', wide ? 290 : 8, wide ? 522 : 508, wide ? 552 : 404, 60),
    ham = g.svg('<g class="nf-ham" opacity="0"><g transform="scale(' + (wide ? 1 : .66) + ')"><path d="M0-66v-74" stroke="' + INK + '" stroke-width="19" stroke-linecap="round"/><path d="M0-66v-74" stroke="#D98A4B" stroke-width="11" stroke-linecap="round"/><path d="M-44-66h88v46q0 12-12 12h-64q-12 0-12-12z" fill="#C6D0D9" ' + LN + '4.5"/><path d="M-32-54h40" stroke="#fff" stroke-width="7" stroke-linecap="round"/></g></g>', 'nf-top').querySelector('.nf-ham');

  function now() { return {n: R.b.map(function (i) { return i == null ? null : e.nums[i]; }), o: R.o.slice(), c: R.c.slice(), b: R.st && R.st.b != null ? R.st.b : null, g: R.st && R.st.g != null ? R.st.g : null}; }
  function full() { return R.b.every(function (x) { return x != null; }) && R.o.every(Boolean); }
  function bar(z, attr, cls, tag) { var s = z.v == null ? '' : show(z.v, z.sq || z.par); return '<' + (tag || 'button type="button"') + ' class="nf-bar ' + (cls || '') + (s.length > 3 ? ' sm' : '') + '" ' + attr + ' style="--c:' + (z.col || '#FFC36B') + '"><b>' + s + '</b>' + (z.sq ? '<i>2</i>' : '') + '</' + (tag ? tag : 'button') + '>'; }
  function draw() {
    var P = e.P, t = live || tokens(now());
    goal.innerHTML = P ? '<span>What goes</span><b class="q">first?</b>' : '<span>Make</span><b>' + e.T + '</b>';
    var L4 = [['b', '( )', 'brackets'], ['p', '3²', 'powers'], ['m', '× ÷', 'left first'], ['a', '+ ' + M, 'left first']].filter(function (x) { return lv === 'gold' || x[0] !== 'p' && (lv === 'silver' || x[0] !== 'b'); });
    lamps.innerHTML = L4.map(function (x, i) { return '<div class="' + (lit === x[0] ? 'on' : '') + '"><em>' + (i + 1) + '</em><b>' + x[1] + '</b><small>' + x[2] + '</small></div>'; }).join('');
    var room4 = t.length > 8; rail.className = 'nf-rail' + (mode ? ' m' + mode : '') + (P ? ' ask' : '') + (room4 ? ' tight' : '') + (busy ? ' busy' : '');
    rail.innerHTML = t.map(function (z, i) {
      var h = hot.indexOf(i) >= 0 ? ' hot' : '';
      if (z.k === 'n') z.par = i > 0; if (e.bolt && !live && z.id === 0) return bar({v: z.v, col: '#C6D0D9'}, '', 'bolt', 'span'); if (e.bolt && !live && z.j === 0 && mode !== 'cl') return '<span class="nf-op bolt">' + SIGN[z.v] + '</span>'; if (z.k === 'n') return live || P ? bar(z, z.sq && P && !busy ? 'data-tap="' + i + '" aria-label="' + z.v + ' squared"' : 'tabindex="-1"', h + (z.fresh ? ' fresh' : '') + (z.sq && P ? ' can' : ''), z.sq && P ? '' : 'span') : z.v == null ? '<span class="nf-slot" data-slot="' + z.id + '"></span>' : bar({v: z.v, sq: z.sq, col: tint[R.b[z.id]]}, 'data-back="' + z.id + '" data-slot="' + z.id + '" aria-label="' + z.v + (z.sq ? ' squared' : '') + ' on the rail"', '');
      if (z.k === 'o') return '<button type="button" class="nf-op' + (z.v ? '' : ' none') + (!P && sel === z.j ? ' sel' : '') + h + '" ' + (P ? 'data-tap="' + i + '"' : 'data-op="' + z.j + '"') + ' aria-label="' + (z.v ? DO[z.v] : 'empty operation') + '">' + (z.v ? SIGN[z.v] : '') + '</button>';
      return '<button type="button" class="nf-cl' + h + '" ' + (P ? z.sq ? 'data-tap="' + i + '"' : 'tabindex="-1"' : 'data-cl="' + i + '"') + ' aria-label="bracket">' + clamp(z.k) + (z.sq ? '<i>2</i>' : '') + '</button>';
    }).join('');
    var S = e.spec || {};
    tools.innerHTML = P ? '<p>Tap what goes next.</p>' : S.ops.split('').map(function (o) { return '<button type="button" class="nf-tool" data-tool="' + o + '" aria-label="' + DO[o] + '">' + SIGN[o] + '</button>'; }).join('') + (S.cl ? '<button type="button" class="nf-tool y" data-mode="cl" aria-pressed="' + (mode === 'cl') + '" aria-label="Brackets">( )</button>' : '') + (S.sq ? '<button type="button" class="nf-tool r" data-mode="sq" aria-pressed="' + (mode === 'sq') + '" aria-label="Power stamp, squared"><span>□<sup>2</sup></span></button>' : '');
    tray.innerHTML = P ? '<svg viewBox="-150 -72 300 74" height="100%"><g ' + LN + '4.5"><path d="M-52-66h84q30 0 42 16-24 12-44 12l-8 20h22V0h-88v-18h22l-6-20q-34-2-48-28z" fill="#8C9BAA"/><path d="M-34-56h70" stroke="#fff"/><path d="M-140 0l8-26h40l8 26zM88 0l8-26h40l8 26z" fill="#FFC36B"/><path d="M-122-26l8-24h26" fill="none"/></g></svg>' : e.nums.map(function (v, i) { return R.b.indexOf(i) >= 0 ? '<span class="nf-gap"></span>' : bar({v: v, col: tint[i]}, 'data-bar="' + i + '"'); }).join('');
    keys.innerHTML = P ? '' : '<button type="button" class="llg-key" data-a="hint">Hint</button><button type="button" class="llg-key" data-a="clear">Clear</button><button type="button" class="llg-key llg-key--main" data-a="strike"' + (full() && !busy ? '' : ' disabled') + '>Start the machine</button>';
    pad.innerHTML = '<h3>' + (P ? 'Step by step' : 'Machine steps') + '</h3>' + (book.length ? '<ol>' + book.map(function (b, i) { return '<li' + (i === book.length - 1 ? ' class="new"' : '') + '><b>' + (i ? '= ' : '') + b[0] + '</b>' + (b[1] ? '<small>' + b[1] + '</small>' : '') + '</li>'; }).join('') + '</ol>' : '<p>' + (P ? '' : 'Use every bar once.') + '</p>'); pad.scrollTop = 999;
    if (!P && !busy) {
      tray.querySelectorAll('[data-bar]').forEach(function (b) { pull(b, '[data-slot]', function (s) { place(+b.dataset.bar, +s.dataset.slot); }); }); rail.querySelectorAll('[data-back]').forEach(function (b) { pull(b, '[data-slot]', function (s) { swap(+b.dataset.back, +s.dataset.slot); }); });
      tools.querySelectorAll('[data-tool]').forEach(function (b) { pull(b, '[data-op]', function (s) { setOp(b.dataset.tool, +s.dataset.op); }); });
    }
  }
  var dragged = 0;
  function pull(el, where, drop) {
    g.drag(el, {can: function () { return !busy; }, start: function () { el.style.zIndex = 20; }, move: function (p, p0) { el.style.transition = 'none'; el.style.transform = 'translate(' + (p.x - p0.x) + 'px,' + (p.y - p0.y) + 'px) scale(1.06)'; }, end: function (p, moved) {
      el.style.transform = ''; el.style.zIndex = ''; if (!moved) return; dragged = Date.now(); var best = null, bd = wide ? 80 : 56; rail.querySelectorAll(where).forEach(function (s) { if (s === el) return; var c = mid(s), d = Math.hypot(c.x - p.x, c.y - p.y); if (d < bd) { bd = d; best = s; } }); if (best) drop(best);
    }});
  }
  function mid(el) { var r = el.getBoundingClientRect(); return g.pt({clientX: r.left + r.width / 2, clientY: r.top + r.height / 2}); }

  /* ── building ── */
  function changed(s) { g.sfx(s || 'pop'); if (book.length) { book = []; lit = ''; } draw(); }
  function place(b, i) { if (i == null) i = R.b.indexOf(null); if (i < 0) return; R.b[i] = b; changed(); }
  function swap(a, b) { var t = R.b[a]; R.b[a] = R.b[b]; R.b[b] = t; changed(); }
  function setOp(o, j) { if (j == null) j = sel != null ? sel : R.o.indexOf(null); if (j < 0) { g.say('Tap an operation on the rail first. Then choose a new one.'); return false; } R.o[j] = o; sel = null; mode = null; changed('tick'); return true; }
  function fixStamp() { if (R.st && R.st.g != null && !(R.c[R.st.g - 1] && !R.c[R.st.g])) R.st = null; }
  function tell() { g.say(e.P ? 'What does the machine do ' + (book.length > 1 ? 'next' : 'first') + '? Tap it.' : mode === 'cl' ? 'Tap an operation on the rail to put brackets around it.' : mode === 'sq' ? 'Tap a bar or a bracket on the rail to square it.' : e.bolt && !book.length && !full() ? '<b>' + e.bolt.v + ' ' + SIGN[e.bolt.o] + '</b> is bolted on. Use the other bars to make ' + e.T + '.' : 'Use all ' + e.nums.length + ' bars to make ' + e.T + '.'); }
  g.on(g.el, 'click', function (ev) {
    var b = ev.target.closest('button'); if (!b || b.disabled || busy || g.paused || Date.now() - dragged < 60) return; var d = b.dataset;
    if (d.tap) return answer(+d.tap); if (e.P) return;
    if (d.bar) { place(+d.bar); if (mode) { mode = null; draw(); } tell(); }
    else if (d.back) { var i = +d.back; if (mode === 'sq') { R.st = R.st && R.st.b === i ? null : {b: i}; mode = null; changed('coin'); } else { R.b[i] = null; if (R.st && R.st.b === i) R.st = null; changed(); } tell(); }
    else if (d.tool) { if (setOp(d.tool)) tell(); }
    else if (d.op) { var j = +d.op; if (mode === 'cl') { R.c[j] = !R.c[j]; mode = null; fixStamp(); changed('coin'); } else { sel = sel === j ? null : j; draw(); } tell(); }
    else if (d.cl) { var t = tokens(now()), z = +d.cl, q; if (t[z].k === '(') while (t[z].k !== ')') z++; q = t[z].end; if (mode === 'sq') { R.st = R.st && R.st.g === q ? null : {g: q}; mode = null; } else { for (q--; q >= 0 && R.c[q]; q--) R.c[q] = false; fixStamp(); } changed('coin'); tell(); }
    else if (d.mode) { mode = mode === d.mode ? null : d.mode; sel = null; g.sfx('tick'); draw(); tell(); }
    else if (d.a === 'clear') { R = blank(); mode = sel = null; changed('whoosh'); tell(); }
    else if (d.a === 'hint') hint(); else if (d.a === 'strike') strike();
  });
  g.key = function (k) { if (busy || e.P) return; k = {x: '*', '÷': '/', '×': '*', '−': '-'}[k] || k; if (/^[-+*\/]$/.test(k) && e.spec.ops.indexOf(k) >= 0) setOp(k); else if (k === 'Backspace') { for (var i = R.b.length - 1; i >= (e.bolt ? 1 : 0); i--) if (R.b[i] != null) { R.b[i] = null; changed(); break; } } else if (k === '(' && e.spec.cl) { mode = 'cl'; draw(); tell(); } else if (k === 'Enter' && full() && document.activeElement.tagName !== 'BUTTON') strike(); };
  function blank() { var k = e.nums.length, R = {b: Array(k).fill(null), o: Array(k - 1).fill(null), c: Array(k - 1).fill(false), st: null}; if (e.bolt) { R.b[0] = e.nums.indexOf(e.bolt.v); R.o[0] = e.bolt.o; } return R; }
  function hint() {
    var x = now(), best = e.ways[0], top = -1; e.ways.forEach(function (w) { var s = 0; w.n.forEach(function (v, i) { if (x.n[i] === v) s++; }); w.o.forEach(function (o, i) { if (x.o[i] === o) s++; }); if (s > top) { top = s; best = w; } });
    if (hints) best = e.hw; e.hw = best; var st = run(tokens(best)).steps, i = Math.min(hints, st.length - 1); hints++; g.sfx('coin'); g.say(i ? 'Then <b>' + st[i] + '</b>' : 'One way starts with <b>' + st[0] + '</b>');
  }

  /* ── the machine ── */
  function tween(ms, f) { if (g.still) { f(1); return g.wait(ms * .6); } return new Promise(function (res) { var t = 0, off = g.loop(function (dt) { t = Math.min(1, t + dt * 1000 / ms); f(t); if (t >= 1) { off(); res(); } }); }); }
  async function hit(p) {
    ham.setAttribute('opacity', 1); var y0 = p.y - (wide ? 58 : 44), y1 = p.y - (wide ? 24 : 20);
    await tween(230, function (t) { ham.setAttribute('transform', 'translate(' + p.x + ' ' + (y0 - 34 * t) + ') rotate(' + -9 * t + ')'); });
    await tween(90, function (t) { ham.setAttribute('transform', 'translate(' + p.x + ' ' + (y0 - 34 + (y1 - y0 + 34) * t * t) + ') rotate(' + -9 * (1 - t) + ')'); }); g.sfx('bump'); g.burst(p.x, p.y, 9);
  }
  function why(t, s) {
    if (s.inB) return 'Inside the brackets first'; if (s.kind === 'pow') return 'Powers before × ÷ + ' + M; var ops = t.filter(function (z) { return z.k === 'o'; });
    if (ops.length === 1) return 'Only one step left'; var sameRank = ops.filter(function (z) { return rank(z.v) === rank(t[s.at].v); }).length; return s.kind === 'md' ? sameRank < ops.length ? SIGN[t[s.at].v] + ' goes before + and ' + M : '× and ÷: left to right' : '+ and ' + M + ': left to right';
  }
  async function forge(s) { // do one step of `live`, visibly
    var t = live, z = t[s.at]; lit = s.inB ? 'b' : {pow: 'p', md: 'm', as: 'a'}[s.kind]; hot = z.k === 'n' ? [s.at] : [s.at - 1, s.at, s.at + 1]; draw(); var w = why(t, s), r = doStep(t, s.at); g.say(w + (r.bad ? ': ' + r.txt : ': <b>' + r.txt + '</b>')); await g.wait(850);
    await hit(mid(rail.children[s.at])); if (r.bad) return r; live = r.t; hot = []; book.push([write(live), w]); draw(); await tween(260, function (t) { ham.setAttribute('opacity', 1 - t); }); await g.wait(420); return r;
  }
  function mood(m) { bs.innerHTML = '<svg viewBox="0 -6 120 122">' + smith(m) + '</svg>'; }
  function kindOf(t, i) { return t[i].k === 'n' ? 'pow' : rank(t[i].v) === 2 ? 'md' : 'as'; }
  function inB(t, i) { for (var k = i; k >= 0; k--) { if (t[k].k === ')' && k < i) return false; if (t[k].k === '(') return true; } return false; }

  async function strike() {
    if (busy || !full()) return; busy = true; mode = sel = null; var x = now(), r; live = tokens(x); book = [[write(live), '']]; mood('wow'); draw(); await g.wait(400); var first = null, s;
    while ((s = nextStep(live))) { r = await forge(s); if (!first) first = r.txt; if (r.bad) break; }
    var v = r.bad ? null : live[0].v, good = v === e.T; hot = []; if (!miss) { var ok = good && hints < 2; if (!ok) bad.push(n); g.log({ok: ok, q: 'Make ' + e.T + ' with ' + e.nums.join(', ') + '. Use each number once.', a: write(tokens(e.ways[0])) + ' = ' + e.T, why: 'First ' + run(tokens(e.ways[0])).steps[0] + '.', skill: e.spec.need || 'order'}); }
    if (good) {
      mood('glad'); pile(e.T); var c = mid(rail.firstChild), G = mid(goal), el = rail.firstChild; await tween(480, function (t) { el.style.transform = 'translate(' + (G.x - c.x) * t + 'px,' + ((G.y - c.y) * t - Math.sin(t * Math.PI) * 40) + 'px) scale(' + (1 - .1 * t) + ')'; }); goal.lastChild.style.opacity = 0; g.ok(G.x, G.y + (wide ? 96 : 66), 'It fits!');
      var mine = shape(x), other = e.ways.filter(function (w) { return shape(w) !== mine; }).slice(0, 3);
      await g.feedback({ok: true, title: write(tokens(x)) + ' = ' + e.T, why: 'First ' + first + '.', show: other.length ? 'Other ways: ' + other.map(function (w) { return '<b class="nf-w">' + write(tokens(w)) + '</b>'; }).join(' or ') : e.ways.hid ? 'There is another way, but it goes below 0 on the way. Can you find it?' : 'With these bars and tools, all the other ways only swap numbers round.', next: n === ROUNDS - 1 ? 'Finish' : 'Next bar'}); n++; return next();
    }
    miss++; g.no(); mood('sad'); var T = r.bad === 'zero' ? ['The machine stopped: you cannot divide by 0.', 'The brackets made 0. No number of zeros can fill a bar.'] : r.bad ? [r.txt + ' is not a whole number.', 'This forge makes whole bars only. Choose a number that divides exactly.'] : ['It made ' + L.num(v) + '. The target is ' + e.T + '.', slip(x, v, first)];
    await g.feedback({ok: false, title: T[0], why: T[1], show: miss > 2 && hints < 1 ? 'Stuck? The Hint button shows one step.' : '', next: 'Change it'}); live = null; busy = false; mood('happy'); draw(); tell();
  }
  function slip(x, v, first) {
    var T = e.T, cl = x.c.some(Boolean), pw = x.b != null || x.g != null, i = -1, l2r = x.n.reduce(function (s, y, j) { return j ? calc(s, x.o[j - 1], y) : y; }, 0), can = e.spec.cl ? ' Brackets can change what goes first.' : ' Try another order.';
    if (!cl && !pw && l2r === T) return 'Left to right gives ' + T + ', but the machine did <b>' + first + '</b> first. × and ÷ go before + and ' + M + '.' + can;
    if (!cl && !pw) { x.o.forEach(function (o, j) { if ((o === '-' && x.o[j + 1] === '+' || o === '/' && x.o[j + 1] === '*')) { var y = {n: x.n, o: x.o, c: x.o.map(function (_, q) { return q === j + 1; })}; if (value(y) === T) i = j; } }); if (i >= 0) return SIGN[x.o[i]] + ' and ' + SIGN[x.o[i + 1]] + ' are equal partners, so the machine goes left to right.' + can; }
    if (x.b != null) { var d = {n: x.n.slice(), o: x.o, c: x.c}; d.n[x.b] *= 2; if (value(d) === T) return x.n[x.b] + '² means ' + x.n[x.b] + ' × ' + x.n[x.b] + ', not ' + x.n[x.b] + ' × 2.'; }
    return 'The first step was <b>' + first + '</b>. You need ' + Math.abs(T - v) + (v < T ? ' more' : ' less') + '. Which part will you change?';
  }

  /* ── what goes first? ── */
  async function answer(i) {
    if (busy || !e.P) return; var s = nextStep(live), t = live; busy = true;
    if (allowed(t, i)) {
      await forge({at: i, kind: kindOf(t, i), inB: inB(t, i)});
      if (live.filter(function (z) { return z.k === 'o' || z.sq; }).length === 1) await forge(nextStep(live));
      if (nextStep(live)) { busy = false; draw(); return tell(); }
      var ok = !miss; if (!ok) bad.push(n); g.log({ok: ok, q: 'Work out ' + write(tokens(e.x)) + '. What goes first?', a: e.v, why: 'First ' + e.steps[0] + (e.steps[1] ? ', then ' + e.steps.slice(1).join(', then ') : '') + '.', skill: 'first step'});
      mood('glad'); pile(e.v); var c = mid(rail.firstChild); g.ok(c.x, c.y, '= ' + e.v); await g.feedback({ok: true, title: write(tokens(e.x)) + ' = ' + e.v, why: 'First ' + e.steps[0] + (e.steps.length > 1 ? ', then ' + e.steps.slice(1).join(', then ') : '') + '.', next: 'Next bar'}); n++; return next();
    }
    miss++; hot = t[i].k !== 'o' ? [i] : [i - 1, i, i + 1].filter(function (q) { return t[q] && t[q].k !== '(' && t[q].k !== ')'; }); draw(); g.no(); mood('sad'); await g.wait(500);
    var a = t[i], good = t[s.at], G = s.kind === 'pow' ? 'the power' : SIGN[good.v], A = a.k === 'o' ? SIGN[a.v] : 'the power', w = s.inB && (a.k === ')' || !inB(t, i)) ? 'Brackets go first. Work out what is inside them before anything else.' : s.kind === 'pow' ? 'A power goes before ×, ÷, + and ' + M + '.' : a.k === 'o' && rank(a.v) === rank(good.v) ? A + ' and ' + G + ' are equal partners, so start from the left.' : G + ' goes before ' + A + ', even when ' + A + ' comes first in the line.', f = force(t, i);
    await g.feedback({ok: false, title: 'Not ' + A + ' yet.', why: w + (f ? ' ' + f : ''), next: 'Choose again'}); hot = []; busy = false; mood('happy'); draw(); tell();
  }
  function force(t, i) { // the wrong answer you would get by doing step i now
    if (t[i].k !== 'o' || t[i - 1].k !== 'n' || t[i + 1].k !== 'n' || t[i - 1].sq || t[i + 1].sq) return ''; var r = doStep(t, i); if (r.bad) return ''; var v = run(r.t); return v.bad || v.v === e.v ? '' : r.txt + ' first would make ' + L.num(v.v) + ', which is wrong.';
  }

  function pile(v) { made.push(v); if (wide) bg.querySelector('.nf-made').innerHTML = made.map(function (m, i) { return '<g transform="translate(' + (985 + i % 4 * 64) + ' ' + (572 - (i >> 2) * 40) + ')"><path d="M-22-19h44l8 37h-60z" fill="' + tint[i % 4] + '" ' + LN + '3.5"/><text y="9" text-anchor="middle" font-size="21" font-weight="700" fill="' + INK + '">' + m + '</text></g>'; }).join(''); }
  function next() {
    if (n >= ROUNDS) return g.end({line: 'The forge is full of new bars: ' + (ROUNDS - bad.length) + ' of ' + ROUNDS + ' right first time.', pic: '<svg viewBox="-20 -20 160 150">' + smith('glad') + '<g transform="translate(92 96)">' + '<path d="M-26-14h52l8 26h-68z" fill="#FFC36B" ' + LN + '4"/></g></svg>'});
    var p = PLAN[lv][n]; miss = hints = 0; mode = sel = null; lit = ''; hot = []; book = []; live = null; g.dots(n, ROUNDS, bad); mood('happy');
    var q, i = 0; do { e = p === 'P' ? predict(g.rng, lv, n) : build(g.rng, p); q = e.x ? write(tokens(e.x)) : e.T + ':' + e.nums.slice().sort(); } while (seen[q] && ++i < 9); seen[q] = 1;
    if (p === 'P') { e.P = true; live = tokens(e.x); book = [[write(live), '']]; } else R = blank();
    busy = false; draw(); tell();
  }
  g.bot = function (wrong) {
    if (busy) return false;
    if (e.P) { var s = nextStep(live), i = s.at; if (wrong) live.forEach(function (z, k) { if ((z.k === 'o' || z.sq) && !allowed(live, k)) i = k; }); answer(i); return true; }
    var w = e.ways[0], used = []; R = blank(); w.n.forEach(function (v, i) { var k = e.nums.findIndex(function (q, j) { return q === v && used.indexOf(j) < 0; }); used.push(k); R.b[i] = k; }); R.o = w.o.slice(); R.c = w.o.map(function (_, i) { return !!(w.c || [])[i]; }); R.st = w.b != null ? {b: w.b} : w.g != null ? {g: w.g} : null;
    if (wrong) { R.c = R.c.map(function () { return false; }); R.st = null; var z = R.o.length - 1; if (value(now()) === e.T) R.o[z] = R.o[z] === '+' ? '*' : '+'; if (value(now()) === e.T) R.o[z] = '-'; } draw(); strike(); return true;
  };
  g._nf = function () { return {e: e, live: live, step: live && nextStep(live)}; };
  next();
}

document.head.appendChild(L.h('style', '', '.nf-fire path{transform-box:fill-box;transform-origin:50% 100%;animation:nfFire .9s ease-in-out infinite alternate}.nf-fire .b{animation-duration:.6s}@keyframes nfFire{from{transform:scale(1,.9) skewX(-3deg)}to{transform:scale(.96,1.08) skewX(3deg)}}.nf-glow{animation:nfGlow 1.6s ease-in-out infinite alternate}@keyframes nfGlow{to{opacity:.55}}.nf-gear{animation:nfTurn 14s linear infinite}.nf-gear.back{animation-direction:reverse}@keyframes nfTurn{to{transform:rotate(360deg)}}.nf-top{pointer-events:none;z-index:25}' +
  '.nf-goal{display:flex;flex-direction:column;align-items:center;justify-content:center;height:152px;border:4.5px solid #1F2A2E;border-radius:24px;background:#FFD84F;box-shadow:0 0 0 7px #F6904F,0 0 0 11px #1F2A2E}.nf-goal span{font-size:24px;font-weight:700;line-height:1.1}.nf-goal b{font:700 78px/1 Fraunces,serif}.nf-goal .q{font-size:46px}' +
  '.nf-lamps{display:flex;gap:12px;justify-content:center}.nf-lamps div{position:relative;display:grid;grid-template-columns:auto auto;align-content:center;justify-content:center;gap:0 9px;flex:1;max-width:210px;border:3.5px solid #1F2A2E;border-radius:16px;background:#D5F1EE;transition:background .2s}.nf-lamps em{grid-row:1/3;align-self:center;display:grid;place-items:center;width:30px;height:30px;border:2.5px solid #1F2A2E;border-radius:50%;background:#fff;font:700 19px/1 "Atkinson Hyperlegible",sans-serif}.nf-lamps b{font:700 26px/1.1 Fraunces,serif}.nf-lamps small{font-size:15px;font-weight:700;line-height:1.1}.nf-lamps .on{background:#FFD84F;box-shadow:0 0 0 5px #FFF3BF,0 0 26px 8px #FFD84F}' +
  '.nf-rail{display:flex;align-items:center;justify-content:center;gap:9px}.nf-bar,.nf-slot,.nf-gap{position:relative;flex:none;width:92px;height:84px}.nf-bar{display:grid;place-items:center;padding:0;border:4px solid #1F2A2E;border-radius:14px;background:linear-gradient(transparent 0 9px,rgba(255,255,255,.75) 9px 15px,transparent 15px) var(--c);box-shadow:0 6px 0 #1F2A2E;cursor:pointer;transition:transform .12s}.nf-bar b{font:700 46px/1 Fraunces,serif;white-space:nowrap}.nf-bar.sm b{font-size:32px}.nf-bar i,.nf-cl i{position:absolute;right:-13px;top:-17px;display:grid;place-items:center;width:36px;height:36px;border:3px solid #1F2A2E;border-radius:50%;background:#F0719F;color:#fff;font:700 23px/1 Fraunces,serif}button.nf-bar:hover{transform:translateY(-4px)}span.nf-bar{cursor:default}.nf-rail .bolt{background:#C6D0D9;box-shadow:none}.nf-bar.bolt::before,.nf-bar.bolt::after{content:"";position:absolute;bottom:6px;left:7px;width:11px;height:11px;border:2.5px solid #1F2A2E;border-radius:50%;background:#fff}.nf-bar.bolt::after{left:auto;right:7px}.nf-slot{border:3.5px dashed #FFD9A0;border-radius:14px;background:rgba(255,255,255,.1)}' +
  '.nf-op{flex:none;display:grid;place-items:center;width:56px;height:62px;padding:0;border:3.5px solid #1F2A2E;border-radius:50%;background:#fff;font:700 38px/1 "Atkinson Hyperlegible",sans-serif!important;cursor:pointer}.nf-op.none{border:3.5px dashed #FFD9A0;background:rgba(255,255,255,.1)}.nf-op.sel{box-shadow:0 0 0 5px #FFD84F}.mcl .nf-op,.ask:not(.busy) .nf-op,.ask:not(.busy) .can,.msq [data-back],.msq .nf-cl{animation:nfPick 1s ease-in-out infinite alternate}@keyframes nfPick{to{box-shadow:0 0 0 6px #FFD84F}}.nf-cl{position:relative;flex:none;width:27px;height:108px;padding:0;border:0;border-radius:10px;background:none;cursor:pointer}.nf-cl::after{content:"";position:absolute;inset:0 -7px}.nf-cl svg{width:100%;height:100%;overflow:visible;filter:drop-shadow(0 0 1px #FFD84F)}' +
  '.nf-rail .hot{background:#FF9A3D;border-color:#7A2A0A;box-shadow:0 0 0 5px #FFD84F,0 0 34px 12px #FF7A1F;animation:nfHot .3s ease-in-out infinite alternate}@keyframes nfHot{to{background:#FFC04D}}.nf-rail .fresh{animation:nfNew .5s cubic-bezier(.2,.9,.3,1.5)}@keyframes nfNew{from{transform:scale(1.5);background:#FFF3BF;box-shadow:0 0 40px 20px #FFB13D}}.tight{gap:5px}.tight .nf-bar,.tight .nf-slot{width:80px}.tight .nf-op{width:48px}.tight .nf-cl{width:25px}.tight .nf-bar b{font-size:42px}.tight .sm b{font-size:28px}' +
  '.nf-tools{display:flex;align-items:center;justify-content:center;gap:12px}.nf-tools p{padding:8px 22px;border-radius:14px;background:#FFF6D2;border:3px solid #1F2A2E;font-size:22px;font-weight:700}.nf-tool{display:grid;place-items:center;width:76px;height:60px;padding:0;border:3.5px solid #1F2A2E;border-radius:16px;background:#fff;box-shadow:0 5px 0 #1F2A2E;font:700 36px/1 "Atkinson Hyperlegible",sans-serif!important;cursor:pointer}.nf-tool.y{background:#FFE38A}.nf-tool.r{background:#F8BBD6}.nf-tool[aria-pressed=true]{box-shadow:0 0 0 6px #fff,0 0 0 9px #1F2A2E}.nf-tray{display:flex;align-items:center;justify-content:center;gap:20px}.nf-tray .nf-bar{width:104px}.nf-gap{width:104px;border:3px dashed rgba(31,42,46,.45);border-radius:14px}.nf-keys{display:flex;gap:14px;justify-content:center}.nf-keys .llg-key--main{flex:1;max-width:300px;font-size:24px!important;color:#fff!important}.nf-keys .llg-key--main:disabled{opacity:1;background:#EBD9BF;color:#5C4A3A!important;border-style:dashed}' +
  '.nf-book{padding:14px 18px;border:3.5px solid #1F2A2E;border-radius:18px;background:#fff repeating-linear-gradient(transparent 0 37px,#DCE9F5 37px 38.5px);box-shadow:7px 7px 0 #4A2A4E;overflow:auto}.nf-book h3{font-size:22px!important}.nf-book p{margin-top:8px;font-size:21px}.nf-book ol{margin:6px 0 0;padding:0;list-style:none}.nf-book li{padding:5px 0 3px}.nf-book li b{display:block;font:700 27px/1.2 Fraunces,serif;white-space:nowrap}.nf-book li small{display:inline-block;margin-top:2px;padding:1px 9px;border-radius:9px;background:#FFE38A;font-size:19px;line-height:1.25}.nf-book .new b{color:#A4460A}.nf-w{white-space:nowrap;margin:0 .3em}.nf-smith svg{display:block;width:100%;overflow:visible}' +
  '@container (max-width:640px){.nf-goal{height:76px;border-width:3.5px;border-radius:16px;box-shadow:none}.nf-goal span{font-size:16px}.nf-goal b{font-size:44px}.nf-goal .q{font-size:27px}.nf-lamps{gap:6px}.nf-lamps div{gap:0 5px;border-width:2.5px;border-radius:12px}.nf-lamps div{grid-template-columns:1fr}.nf-lamps em{display:none}.nf-lamps b,.nf-lamps small{white-space:nowrap}.nf-lamps b{font-size:22px;text-align:center}.nf-lamps small{font-size:15px;text-align:center;line-height:1.05}.nf-rail{gap:5px}.nf-bar,.nf-slot{width:62px;height:62px}.nf-bar b{font-size:32px}.nf-bar{border-width:3px;border-radius:11px;box-shadow:0 4px 0 #1F2A2E;background:linear-gradient(transparent 0 6px,rgba(255,255,255,.75) 6px 10px,transparent 10px) var(--c)}.nf-bar.sm b{font-size:23px}.nf-bar i,.nf-cl i{width:27px;height:27px;right:-9px;top:-13px;font-size:18px;border-width:2.5px}.nf-op{width:40px;height:50px;font-size:27px!important;border-width:3px}.nf-cl{width:16px;height:80px}.tight{gap:2.5px}.tight .nf-bar,.tight .nf-slot{width:52px}.tight .nf-bar b{font-size:27px}.tight .sm b{font-size:19px}.tight .nf-op{width:35px}.tight .nf-cl{width:14px}.nf-tools{gap:8px}.nf-tools p{padding:5px 12px;font-size:17px}.nf-tool{width:58px;height:50px;font-size:28px!important;border-width:3px;border-radius:13px;box-shadow:0 4px 0 #1F2A2E}.nf-tray{gap:12px}.nf-tray .nf-bar,.nf-gap{width:76px;height:58px}.nf-keys{gap:8px}.nf-keys .llg-key{min-height:46px;padding:5px 14px;font-size:18px!important}.nf-keys .llg-key--main{font-size:20px!important}.nf-book{padding:5px 12px;border-width:3px;border-radius:14px;box-shadow:none;background:#fff}.nf-book h3{display:none}.nf-book p{font-size:18px;margin:4px 0}.nf-book ol{margin:0}.nf-book li{display:flex;align-items:center;justify-content:space-between;padding:0;height:25px}.nf-book li b{font-size:19px}.nf-book li small{margin:0;font-size:15px;padding:0 7px}}'));

L.game({
  id: 'number-forge', name: 'Number Forge', topic: 'Order of operations', grades: '6 to 9', time: '10 min', tone: 'orange',
  goal: 'Build a calculation from metal bars to make the target. Then the machine works it out, one glowing step at a time.',
  how: ['Put every bar on the rail. Add an operation between them.', 'Start the machine and watch what goes first.', 'Not the target? Change one thing and try again.'],
  levels: {bronze: '× ÷ before + ' + M, silver: 'With brackets', gold: 'Brackets and powers'}, keys: 'Type + ' + M + ' * / to add an operation, ( for brackets, Backspace to take a bar back, Enter to start.',
  sky: '#8A5FA8', cover: function (L) {
    var b = function (x, y, t, c, w) { return '<g transform="translate(' + x + ' ' + y + ')"><rect x="-' + w / 2 + '" y="-36" width="' + w + '" height="72" rx="12" fill="' + c + '" ' + LN + '5"/><path d="M' + (-w / 2 + 12) + ' -23h' + (w - 24) + '" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/><text y="17" font-size="46" font-weight="700" text-anchor="middle" font-family="Fraunces,serif" fill="#1F2A2E">' + t + '</text></g>'; }, o = function (x, y, t) { return '<circle cx="' + x + '" cy="' + y + '" r="25" fill="#fff" ' + LN + '4"/><text x="' + x + '" y="' + (y + 13) + '" font-size="38" font-weight="700" text-anchor="middle" fill="#1F2A2E">' + t + '</text>'; };
    return '<svg viewBox="0 0 500 460" preserveAspectRatio="xMidYMid slice"><rect width="500" height="460" fill="#8A5FA8"/>' + [[20, 20], [210, 36], [390, 14], [96, 80], [300, 92], [440, 72], [10, 140], [380, 150]].map(function (p, i) { return '<rect x="' + p[0] + '" y="' + p[1] + '" width="84" height="32" rx="8" fill="' + (i % 2 ? '#9A70B8' : '#7C5299') + '"/>'; }).join('') + '<circle cx="250" cy="180" r="200" fill="#FFB13D" opacity=".3"/><g ' + LN + '5"><path d="M96 400V170q0-130 154-130t154 130v230z" fill="#C75F56"/><path d="M136 400V190q0-100 114-100t114 100v210z" fill="#4A2A4E"/></g><g transform="translate(250 300) scale(1.35)">' + flames(72) + '</g><path d="M-10 376h520v100H-10z" fill="#D9945A" ' + LN + '5"/><path d="M14 270h472v92H14z" fill="#35304F" ' + LN + '5"/><path d="M30 350h440" stroke="#F6904F" stroke-width="7" stroke-linecap="round"/><circle cx="348" cy="312" r="86" fill="#FFB13D" opacity=".5"/>' + b(80, 312, '2', '#A9D3F5', 78) + o(158, 312, '+') + b(238, 312, '3', '#FFC04D', 78) + o(318, 312, '×') + b(398, 312, '4', '#FFC04D', 78) + '<g transform="translate(318 262) rotate(-14)"><path d="M0-60v-92" stroke="' + INK + '" stroke-width="24" stroke-linecap="round"/><path d="M0-60v-92" stroke="#D98A4B" stroke-width="14" stroke-linecap="round"/><path d="M-54-62h108v44q0 14-14 14h-80q-14 0-14-14z" fill="#C6D0D9" ' + LN + '5"/><path d="M-40-48h46" stroke="#fff" stroke-width="8" stroke-linecap="round"/></g><g transform="translate(36 362) scale(.78)">' + smith('glad') + '</g>' + gear(440, 420, 34, '#FFD84F') + '</svg>';
  }, start: start, gen: {PLAN: PLAN, build: build, predict: predict, value: value, run: run, tokens: tokens, write: write, allowed: allowed, nextStep: nextStep, shape: shape}
});
})();
