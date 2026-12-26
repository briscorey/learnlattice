/* Shape Shift: transformations. A paper animal must land exactly on its glowing leaf. The player writes a short program of
   real moves (translate, reflect, rotate, enlarge) and the animal carries it out, step by step, on an accurate grid.
   A pose is a matrix [a b c d e f]: x' = ax + by + c, y' = dx + ey + f. Every puzzle is made by applying real moves to
   the start, so it can be solved, and any program that ends on the leaf is right. */
(function () {
'use strict';
var L = window.LLG, M = L.MINUS, INK = '#1F2A2E', K = ' stroke="#1F2A2E" stroke-width="', ROUNDS = 8, XM = 7, YM = 5, I = [1, 0, 0, 0, 1, 0];

/* ── the maths ── */
function mul(p, q) { return [p[0] * q[0] + p[1] * q[3], p[0] * q[1] + p[1] * q[4], p[0] * q[2] + p[1] * q[5] + p[2], p[3] * q[0] + p[4] * q[3], p[3] * q[1] + p[4] * q[4], p[3] * q[2] + p[4] * q[5] + p[5]]; }
function ap(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2], m[3] * p[0] + m[4] * p[1] + m[5]]; }
function eqm(p, q) { return p.every((v, i) => Math.abs(v - q[i]) < 1e-6); }
function about(a, b, c, d, x, y) { return [a, b, x - a * x - b * y, c, d, y - c * x - d * y]; }
/* the matrix of a move, k of the way through it (k = 1: the whole move) */
function mat(m, k) {
  if (k == null) k = 1; var f, a, s;
  if (m.t === 'slide') { a = m.x && m.y ? Math.min(1, k * 2) : k; s = m.x && m.y ? Math.max(0, k * 2 - 1) : k; return [1, 0, m.x * a, 0, 1, m.y * s]; } // across first, then up or down
  if (m.t === 'flip') { f = {x: [-1, 0, 2 * m.k, 0, 1, 0], y: [1, 0, 0, 0, -1, 2 * m.k], d: [0, 1, 0, 1, 0, 0], e: [0, -1, 0, -1, 0, 0]}[m.m]; return I.map((v, i) => v + (f[i] - v) * k); }
  if (m.t === 'turn') { a = (m.cw ? -1 : 1) * m.a * k * Math.PI / 180; s = Math.sin(a); f = Math.cos(a); if (k === 1) { s = Math.round(s); f = Math.round(f); } return about(f, -s, s, f, m.cx, m.cy); }
  f = 1 + (m.f - 1) * k; return about(f, 0, 0, f, m.cx, m.cy);
}
function run(S, prog) { return prog.reduce((p, m) => mul(mat(m), p), S); }

/* ── the paper animals: folded triangles on whole-number corners, none of them symmetrical. dot = the corner to follow ── */
var ANI = {
  bird: {name: 'bird', f: [[[0, 2], [1, 3], [1, 2]], [[1, 3], [1, 0], [2, 1]], [[1, 0], [3, 0], [2, 1]], [[3, 0], [3, 2], [2, 1]]], c: [3, 1, 2, 0], eye: [.74, 2.33], out: [[0, 2], [1, 3], [2, 1], [3, 2], [3, 0], [1, 0], [1, 2]], dot: [0, 2]},
  fish: {name: 'fish', f: [[[0, 1], [1, 2], [2, 1]], [[0, 1], [1, 0], [2, 1]], [[2, 1], [3, 2], [3, 0]], [[1, 2], [2, 3], [2, 1]]], c: [0, 1, 2, 3], eye: [.86, 1.38], out: [[0, 1], [2, 3], [2, 1], [3, 2], [3, 0], [2, 1], [1, 0]], dot: [0, 1]},
  whale: {name: 'whale', f: [[[0, 0], [0, 1], [1, 2], [1, 0]], [[1, 2], [3, 0], [1, 0]], [[3, 0], [3, 2], [2, 1]]], c: [0, 1, 2], eye: [.5, .85], out: [[0, 0], [0, 1], [1, 2], [2, 1], [3, 2], [3, 0]], dot: [0, 0]},
  chick: {name: 'chick', f: [[[0, 1], [1, 2], [1, 1]], [[1, 2], [1, 0], [2, 1]], [[1, 0], [2, 0], [2, 1]]], c: [3, 1, 2], eye: [.76, 1.34], out: [[0, 1], [1, 2], [2, 1], [2, 0], [1, 0], [1, 1]], dot: [0, 1]},
  mouse: {name: 'mouse', f: [[[0, 0], [1, 1], [1, 0]], [[1, 1], [1, 2], [2, 1]], [[1, 0], [1, 1], [2, 1], [2, 0]]], c: [3, 1, 2], eye: [.74, .36], out: [[0, 0], [1, 1], [1, 2], [2, 1], [2, 0], [1, 0]], dot: [0, 0]}
};
var COL = {pink: ['#F5B8D3', '#FDEAF3', '#EC8FB8', '#FBE27D'], orange: ['#F6AC80', '#FEEBDF', '#EE8A55', '#FBE27D'], purple: ['#CDB6F1', '#F1E9FD', '#AE8BE6', '#FBE27D'], red: ['#F3A69C', '#FDE7E4', '#E67B6E', '#FBE27D']};
function hits(p, q) { var s = false; for (var i = 0; i < q.length; i++) { var a = q[i], b = q[(i || q.length) - 1]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) s = !s; } return s; }
Object.keys(ANI).forEach(k => { var a = ANI[k]; a.in = []; for (var x = 1 / 12; x < 3; x += 1 / 6) for (var y = 1 / 12; y < 3; y += 1 / 6) if (a.f.some(q => hits([x + .003, y + .001], q))) a.in.push([x, y]); });
function box(an, m) { var p = an.out.map(z => ap(m, z)), xs = p.map(z => z[0]), ys = p.map(z => z[1]); return [Math.min.apply(0, xs), Math.min.apply(0, ys), Math.max.apply(0, xs), Math.max.apply(0, ys)]; }
function inside(an, m) { var b = box(an, m); return b[0] >= -XM - 1e-9 && b[2] <= XM + 1e-9 && b[1] >= -YM - 1e-9 && b[3] <= YM + 1e-9; }
function apart(a, b) { return a[2] <= b[0] || b[2] <= a[0] || a[3] <= b[1] || b[3] <= a[1]; }
function rockHit(an, m, rocks) { return rocks.filter(r => an.in.some(z => { var p = ap(m, z); return p[0] > r[0] + .02 && p[0] < r[0] + .98 && p[1] > r[1] + .02 && p[1] < r[1] + .98; }))[0]; }

/* ── words ── */
function vec(x, y) { return '<span class="shs-vec"><span>' + L.num(x) + '</span><span>' + L.num(y) + '</span></span>'; }
function pt(p) { return '(' + L.num(Math.round(p[0] * 100) / 100) + ', ' + L.num(Math.round(p[1] * 100) / 100) + ')'; }
function mir(m) { var x = L.v('x'), y = L.v('y'); return '<span class="shs-nw">' + (m.m === 'x' ? x + ' = ' + L.num(m.k) : m.m === 'y' ? y + ' = ' + L.num(m.k) : y + ' = ' + (m.m === 'd' ? '' : M) + x) + '</span>'; }
function fac(f) { return f === .5 ? L.frac(1, 2) : f === -.5 ? M + L.frac(1, 2) : L.num(f); }
function say(m) { return m.t === 'slide' ? 'translate by ' + vec(m.x, m.y) : m.t === 'flip' ? 'reflect in ' + mir(m) : m.t === 'turn' ? 'rotate ' + m.a + '°' + (m.a === 180 ? '' : m.cw ? ' clockwise' : ' anticlockwise') + ' about ' + pt([m.cx, m.cy]) : 'enlarge by scale factor ' + fac(m.f) + ' from ' + pt([m.cx, m.cy]); }
function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

/* ── the puzzles ── */
var PLAN = {
  bronze: ['slide0', 'slide', 'flip0', 'flip', 'pick', 'pick', 'two', 'rocks'],
  silver: ['turn0', 'turn', 'look', 'diag', 'look', 'any', 'two', 'rocks'],
  gold: ['grow0', 'mirrors', 'one', 'grow', 'one', 'rocks', 'cross', 'combo']
};
var ALL = ['slide', 'flip', 'turn'];
function singles(tools, S, D) { // every single move that does the whole job
  var o = [], a, b, c; function t(m) { if (eqm(mul(mat(m), S), D)) o.push(m); }
  if (tools.indexOf('slide') >= 0) for (a = -14; a <= 14; a++) for (b = -10; b <= 10; b++) t({t: 'slide', x: a, y: b});
  if (tools.indexOf('flip') >= 0) { for (a = -XM; a <= XM; a++) { t({t: 'flip', m: 'x', k: a}); if (Math.abs(a) <= YM) t({t: 'flip', m: 'y', k: a}); } t({t: 'flip', m: 'd', k: 0}); t({t: 'flip', m: 'e', k: 0}); }
  for (a = -XM; a <= XM; a++) for (b = -YM; b <= YM; b++) { if (tools.indexOf('turn') >= 0) [[90, true], [90, false], [180, true]].forEach(z => { t({t: 'turn', a: z[0], cw: z[1], cx: a, cy: b}); }); if (tools.indexOf('grow') >= 0) for (c = 0; c < 6; c++) t({t: 'grow', f: [2, 3, .5, -1, -2, -.5][c], cx: a, cy: b}); }
  return o;
}
function make(r, level, kind, n, old) {
  function nz(a, b) { var v; do v = r.int(a, b); while (!v); return v; }
  function slide() { return {t: 'slide', x: nz(-8, 8), y: nz(-6, 6)}; }
  function flip(ks) { var m = r.pick(ks || ['x', 'y']); return {t: 'flip', m: m, k: m === 'x' ? r.int(-3, 3) : m === 'y' ? r.int(-2, 2) : 0}; }
  function turn(a) { return {t: 'turn', a: a || r.pick([90, 90, 180]), cw: r.chance(.5), cx: r.int(-3, 3), cy: r.int(-3, 3)}; }
  function grow(fs) { return {t: 'grow', f: r.pick(fs), cx: r.int(-6, 6), cy: r.int(-4, 4)}; }
  for (var t = 0; t < 40000; t++) {
    var small = kind === 'grow0' || kind === 'grow' || kind === 'combo' || kind === 'cross' || kind === 'one' && r.chance(.6), an = ANI[r.pick(small ? ['chick', 'mouse'] : ['bird', 'fish', 'whale'])], R = {kind: kind, an: an, rocks: [], max: 2, tools: ['slide', 'flip'], sol: null, pre: 0, tone: r.pick(['pink', 'orange', 'purple', 'red'])};
    if (old && old.an === an && r.chance(.8) || old && old.tone === R.tone) continue; var z = 1;
    if (kind === 'slide0') { R.sol = [{t: 'slide', x: r.int(4, 8), y: r.int(1, 4)}]; R.tools = ['slide']; R.max = 1; R.pre = 1; }
    else if (kind === 'slide') { R.sol = [slide()]; if (R.sol[0].x === R.sol[0].y || R.sol[0].x > 0 && R.sol[0].y > 0) continue; R.tools = ['slide']; R.max = 1; }
    else if (kind === 'flip0') { R.sol = [flip(['x'])]; R.tools = ['flip']; R.max = 1; R.pre = 1; if (!R.sol[0].k) continue; }
    else if (kind === 'flip') { R.sol = [flip(['y'])]; R.tools = ['flip']; R.max = 1; }
    else if (kind === 'pick') { R.sol = [n === 4 ? flip() : r.chance(.5) ? slide() : flip()]; }
    else if (kind === 'turn0') { R.sol = [turn(90)]; R.tools = ['turn']; R.max = 1; R.lock = 1; }
    else if (kind === 'turn') { R.sol = [turn()]; R.tools = ['turn']; R.max = 1; }
    else if (kind === 'look') { R.sol = [n === 2 ? r.pick([turn(180), flip()]) : old && old.lk === 'flip' ? turn(180) : r.pick([flip(), turn(180)])]; R.tools = ['flip', 'turn']; R.lk = R.sol[0].t; }
    else if (kind === 'diag') { R.sol = [flip(['d', 'd', 'e'])]; R.tools = ['flip']; R.diag = 1; R.max = 1; }
    else if (kind === 'any') { R.sol = [r.pick([slide(), flip(['x', 'y', 'd']), turn(90)])]; R.tools = ALL; R.diag = 1; }
    else if (kind === 'two' || kind === 'rocks') { if (level === 'bronze') R.sol = r.shuffle([flip(), slide()]); else { R.tools = ALL; R.diag = 1; R.sol = r.shuffle([flip(), r.pick([turn(90), turn(180), slide()])]); } R.max = 3; if (kind === 'rocks' && level === 'gold') { R.sol = r.shuffle([flip(), turn(90)]); } }
    else if (kind === 'grow0') { R.sol = [grow([2, 2, 3])]; R.tools = ['grow']; R.lock = 1; R.max = 1; }
    else if (kind === 'grow') { R.sol = [grow([.5, -1, -2, -.5, .5])]; R.tools = ['grow']; R.max = 1; if (Math.abs(R.sol[0].f) === .5) z = 2; }
    else if (kind === 'mirrors') { z = 1; var q = r.pick(['x', 'x', 'y']); R.sol = [flip([q]), flip([q])]; if (R.sol[0].k === R.sol[1].k) continue; R.tools = ['flip']; }
    else if (kind === 'cross') { R.sol = r.shuffle([flip(['x']), flip(['y'])]); if (r.chance(.5)) R.sol[0] = {t: 'flip', m: r.pick(['d', 'e']), k: 0}; R.tools = ['flip']; R.diag = 1; }
    else if (kind === 'one') { R.max = 1; R.tools = ALL; R.diag = 1; R.show = n === 2 ? [flip(['x']), flip(['x'])] : r.pick([[flip(['x']), flip(['y'])], [turn(90), slide()], [turn(90), turn(90)], [flip(['x']), flip(['d'])]]); if (r.chance(.5)) R.show.reverse(); }
    else { R.sol = r.shuffle([grow([2, .5, -1, 2]), r.pick([flip(), turn(90)])]); R.tools = ['flip', 'turn', 'grow']; R.max = 3; R.sol.forEach(m => { if (m.f === .5) z = 2; }); if (R.sol.some(m => m.f === -1) && R.sol.some(m => m.t === 'turn')) continue; }
    R.S = [z, 0, r.int(-XM, XM - 2 * z), 0, z, r.int(-YM, YM - 2 * z)]; if (!inside(an, R.S)) continue;
    var way = R.sol || R.show, pose = R.S, ok = 1, bx = [box(an, R.S)]; R.mids = [];
    way.forEach(m => { pose = mul(mat(m), pose); if (!inside(an, pose)) ok = 0; R.mids.push(pose); bx.push(box(an, pose)); }); if (!ok || pose[2] % 1 || pose[5] % 1 || an.out.some(z => ap(pose, z).some(v => v % 1))) continue;
    R.D = pose; if (!apart(bx[0], bx[bx.length - 1]) || bx.length > 2 && (!apart(bx[0], bx[1]) || !apart(bx[1], bx[2]))) continue;
    if (way.some(m => m.t !== 'slide' && m.t !== 'flip' && (m.cx < -XM || m.cx > XM || Math.abs(m.cy) > YM))) continue;
    if (way.some((m, i) => { if (m.t !== 'turn') return false; var c = bx[i]; return Math.hypot((c[0] + c[2]) / 2 - m.cx, (c[1] + c[3]) / 2 - m.cy) > 4.6; })) continue; // a turn stays near its centre
    var s1 = singles(R.tools, R.S, R.D); if (way.length === 1 ? !s1.length : kind === 'one' ? !s1.length : s1.length) continue; if (kind === 'one') R.sol = [s1[0]]; R.par = R.sol.length;
    if (/two|rocks|combo/.test(kind)) { var whole = run(I, way); if (eqm(mul(whole, whole), I)) continue; } // the two moves must not add up to one mirror that has no button
    if (kind === 'one' && old && old.one === s1[0].t) continue; if (kind === 'one') R.one = s1[0].t; R.one = R.one || old && old.one;
    if (kind === 'rocks') { // one rock spoils the other order, so the player has to plan
      var free = c => !rockHit(an, R.S, [c]) && R.mids.every(p => !rockHit(an, p, [c])), alt = mul(mat(R.sol[1]), R.S), cs = []; for (var i = -XM; i < XM; i++) for (var j = -YM; j < YM; j++) if (free([i, j])) cs.push([i, j]);
      cs = r.shuffle(cs); var a = inside(an, alt) && cs.filter(c => rockHit(an, alt, [c]))[0]; if (!a) continue; R.rocks = [a].concat(cs.filter(c => c !== a && Math.hypot(c[0] - a[0], c[1] - a[1]) > 2).slice(0, 4));
    }
    return R;
  }
}

/* ── drawings ── */
var ICON = {
  slide: '<path d="M4 20h20M17 12l8 8-8 8" fill="none"/>', flip: '<path d="M16 3v26" stroke-dasharray="4 4"/><path d="M12 9v14H3z" fill="#F5B8D3"/><path d="M20 9v14h9z" fill="#fff"/>',
  turn: '<path d="M26 17a10 10 0 1 1-4-9" fill="none"/><path d="M23 2v7h-7" fill="none"/><circle cx="16" cy="16" r="2.5" fill="#E67B6E"/>', grow: '<path d="M4 28h9v-9z" fill="#F5B8D3"/><path d="M13 28h15V9z" fill="#FBE27D"/>'
};
var NAME = {slide: 'Translate', flip: 'Reflect', turn: 'Rotate', grow: 'Enlarge'}, SOFT = {slide: '#BFD9F3', flip: '#D9C9F5', turn: '#FBD3BC', grow: '#CBEAD3'};
function paper(an, m, c, w) { var e = ap(m, an.eye); return an.f.map((q, i) => '<path d="M' + q.map(z => ap(m, z).join(' ')).join('L') + 'z" fill="' + c[an.c[i]] + '" stroke="#1F2A2E" stroke-width="' + w + '" stroke-linejoin="round"/>').join('') + '<circle cx="' + e[0] + '" cy="' + e[1] + '" r="' + (w + .5) + '" fill="#1F2A2E"/>'; }
function icon(k) { return '<svg class="shs-ic" viewBox="0 0 32 32"' + K + '3" stroke-linecap="round" stroke-linejoin="round">' + ICON[k] + '</svg>'; }
function lily(x, y, s, f) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"' + K + '3.5" stroke-linejoin="round"><path d="M0 0L38-17C50 4 34 20 0 20S-52 6-42-8 14-26 28-20z" fill="#8FD0A0"/><path d="M0 0L-30 3M0 0l-12 14M0 0L18 12M0 0L-14-13" fill="none" stroke="#4F9C68" stroke-width="2.5" stroke-linecap="round"/>' + (f ? '<path d="M-14-6c-16-4-20-16-18-24 10 0 16 6 18 12 0-10 4-18 10-22 6 4 10 12 10 22 2-6 8-12 18-12 2 8-2 20-18 24-6 3-14 3-20 0z" fill="' + f + '"/><path d="M-12-18c0 8 4 12 8 14 4-2 8-6 8-14" fill="none" stroke-width="2.5"/>' : '') + '</g>'; }
function reed(x, y, s) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"' + K + '3.5" stroke-linejoin="round" stroke-linecap="round"><path d="M0 0Q-4-60 2-104M22 0Q22-44 32-76M-20 0Q-26-36-34-58" fill="none" stroke-width="5"/><rect x="-5" y="-122" width="15" height="36" rx="7" fill="#C08A55"/><rect x="26" y="-94" width="13" height="30" rx="6" fill="#C08A55"/><path d="M8 0Q12-40 48-56 40-20 16 0zM-8 0Q-14-30-44-30-36-8-14 0z" fill="#7CC08E"/></g>'; }
function boat(x, y, s, c) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"' + K + '3.5" stroke-linejoin="round"><path d="M-44-12L0-14 44-12 24 14h-48z" fill="' + c[0] + '"/><path d="M-22-13L0-50 22-13z" fill="' + c[1] + '"/><path d="M0-50V-13" fill="none" stroke-width="2.5"/></g>'; }
function scene(W, H, wide) {
  var w = ''; [[60, 130], [-160, 330], [W + 90, 210], [W + 220, 420], [-330, 180], [W + 380, 120], [-90, 560]].forEach(p => { w += '<path d="M' + p[0] + ' ' + p[1] + 'q10-9 20 0t20 0 20 0"/>'; });
  var y = H - 100, s = '<path d="M-600 ' + (y + 8) + 'Q-200 ' + (y - 24) + ' 200 ' + (y + 6) + 'T900 ' + y + 'T1800 ' + (y + 10) + 'V' + (H + 700) + 'H-600z" fill="#7CC9D6"' + K + '4"/><path d="M-600 ' + (y + 56) + 'Q-100 ' + (y + 30) + ' 300 ' + (y + 58) + 'T1100 ' + (y + 48) + 'T1800 ' + (y + 60) + 'V' + (H + 700) + 'H-600z" fill="#5FB6C9"/>';
  s += '<g fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85">' + w + '<path d="M150 ' + (y + 40) + 'q12-9 24 0t24 0M560 ' + (y + 76) + 'q12-9 24 0t24 0M960 ' + (y + 38) + 'q12-9 24 0t24 0"/></g>';
  if (wide) s += boat(-120, 470, 1.4, ['#CDB6F1', '#F1E9FD']) + boat(1330, 470, 1.5, ['#FBE27D', '#FFF6D2']) + reed(44, 604, .95) + reed(1166, 606, 1.05) + lily(190, 556, 1.1, '#F5B8D3') + lily(330, 582, .8) + lily(470, 548, .9, '#fff') + lily(640, 578, 1.1) + lily(1040, 566, 1.15, '#F5B8D3') + reed(-260, 600, 1.3) + lily(-60, 590, 1.2) + reed(1420, 610, 1.2) + lily(1290, 590, 1);
  else s += lily(40, 628, .7, '#F5B8D3') + lily(390, 632, .7, '#fff') + reed(-60, 600, .9) + reed(470, 600, .9);
  return s;
}
function hills(W) { var y = 300; return '<path d="M-600 ' + y + 'Q-420 160-240 ' + (y - 20) + 'T140 ' + (y - 60) + 'T520 ' + (y - 40) + 'T900 ' + (y - 90) + 'T1300 ' + (y - 40) + 'T1800 ' + y + 'V1300H-600z" fill="#A9DDB4"' + K + '4"/><path d="M-600 ' + (y + 90) + 'Q-300 ' + (y + 10) + ' 0 ' + (y + 70) + 'T600 ' + (y + 60) + 'T1200 ' + (y + 50) + 'T1800 ' + (y + 80) + 'V1300H-600z" fill="#8FD0A0"' + K + '4"/><path d="M-130 110c-26 0-28-34-2-36 6-28 48-28 54-4 28-6 36 40 4 40zM' + (W + 90) + ' 170c-26 0-28-34-2-36 6-28 48-28 54-4 28-6 36 40 4 40z" fill="#fff"' + K + '4"/>'; }

function start(g) {
  var W = g.W, H = g.H, wide = g.wide, U = wide ? 46 : 28.2, ox = wide ? 352 : 210, oy = wide ? 252 : 156, n = 0, bad = [], R, prog = [], sel = 0, busy = false, slips = 0, stars = 0, pose, ghosts = [], glad = 0, prev = null, aid = '';
  function X(x) { return ox + x * U; } function Y(y) { return oy - y * U; } function P(p) { return X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1); }
  var fs = wide ? 19 : 15, gr = '', lab = '', i;
  for (i = -XM; i <= XM; i++) { gr += '<path d="M' + X(i) + ' ' + Y(YM) + 'V' + Y(-YM) + '"/>'; if (i) lab += '<text x="' + X(i) + '" y="' + (Y(0) + fs) + '" text-anchor="middle">' + L.num(i) + '</text>'; }
  for (i = -YM; i <= YM; i++) { gr += '<path d="M' + X(-XM) + ' ' + Y(i) + 'H' + X(XM) + '"/>'; if (i) lab += '<text x="' + (X(0) - 6) + '" y="' + (Y(i) + fs * .35) + '" text-anchor="end">' + L.num(i) + '</text>'; }
  var pad = wide ? 18 : 9, sv = g.svg(hills(W) + scene(W, H, wide) + '<rect x="' + (X(-XM) - pad) + '" y="' + (Y(YM) - pad) + '" width="' + (2 * XM * U + 2 * pad) + '" height="' + (2 * YM * U + 2 * pad) + '" rx="' + pad + '" fill="#DFF5F2"' + K + '4"/><g stroke="#0B6B66" stroke-opacity=".24" stroke-width="1.6">' + gr + '</g><g' + K + '3" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M' + X(-XM) + ' ' + Y(0) + 'H' + (X(XM) + 6) + 'm-8-6l8 6-8 6M' + X(0) + ' ' + Y(-YM) + 'V' + (Y(YM) - 6) + 'm-6 8l6-8 6 8"/></g>' +
    '<g class="rocks"></g><g class="dock"></g><g class="ghost"></g><g class="shs-n" font-size="' + fs + '">' + lab + '<text class="ax" x="' + (X(XM) + 1) + '" y="' + (Y(0) - 10) + '" text-anchor="end">x</text><text class="ax" x="' + (X(0) + 10) + '" y="' + (Y(YM) + 12) + '">y</text></g><g class="aid"></g><g class="me"></g><g class="tool"></g><rect class="tap" x="' + (X(-XM) - pad) + '" y="' + (Y(YM) - pad) + '" width="' + (2 * XM * U + 2 * pad) + '" height="' + (2 * YM * U + 2 * pad) + '" fill="transparent"/>');
  function q(s) { return sv.querySelector(s); }
  var cx = wide ? 716 : 6, cw = wide ? 466 : 408, slots = g.div('shs-slots', '', cx, wide ? 20 : 314, cw), ed = g.div('shs-ed', '', cx, wide ? 104 : 372, cw, wide ? 226 : 132), pal = g.div('shs-pal', '', cx, wide ? 344 : 511, cw), go = g.div('shs-go', '', cx, wide ? 414 : 566, cw);
  if (wide) [['frog', 'green', 'blob', 720, 'none', 2], ['newt', 'yellow', 'drop', 860, 'tuft', 1]].forEach(a => { g.div('shs-cr', g.creature(a[0], {tone: a[1], body: a[2], top: a[4], eyes: a[5]}), a[3], 498, 74); });

  function fig(an, m, o) { // the paper animal in pose m
    var c = o.col, s = o.shadow ? '<path d="M' + an.out.map(z => { var p = ap(m, z); return (X(p[0]) + 5) + ' ' + (Y(p[1]) + 7); }).join('L') + 'z" fill="' + INK + '" opacity=".22"/>' : ''; var e = ap(m, an.eye), d = ap(m, an.dot), k = Math.sqrt(Math.abs(m[0] * m[4] - m[1] * m[3])) || .2;
    s += an.f.map((f, i) => '<path d="M' + f.map(z => P(ap(m, z))).join('L') + 'z" fill="' + c[an.c[i]] + '"' + K + '' + (wide ? 3 : 2.2) + '" stroke-linejoin="round"/>').join('');
    var ex = X(e[0]), ey = Y(e[1]), r = U * .1 * Math.min(1.5, Math.max(.7, k)); s += o.glad ? '<path d="M' + (ex - r * 1.3) + ' ' + (ey + r * .5) + 'q' + r * 1.3 + ' ' + -r * 2.4 + ' ' + r * 2.6 + ' 0" fill="none"' + K + '3" stroke-linecap="round"/>' : '<circle cx="' + ex + '" cy="' + ey + '" r="' + r + '" fill="' + INK + '"/><circle cx="' + (ex + r * .3) + '" cy="' + (ey - r * .35) + '" r="' + r * .32 + '" fill="#fff"/>';
    return s + '<circle cx="' + X(d[0]) + '" cy="' + Y(d[1]) + '" r="' + (wide ? 7 : 5) + '" fill="#D6322B"' + K + '2.5"/>';
  }
  function out(an, m, a) { return '<path d="M' + an.out.map(z => P(ap(m, z))).join('L') + 'z" stroke-linejoin="round" ' + a + '/>'; }
  function dotAt(m, a) { var d = ap(m, R.an.dot); return '<circle cx="' + X(d[0]) + '" cy="' + Y(d[1]) + '" r="' + (wide ? 7 : 5) + '" ' + a + '/>'; }
  function rock(r) { return '<g transform="translate(' + X(r[0]) + ' ' + Y(r[1] + 1) + ') scale(' + U / 46 + ')"' + K + '3.2" stroke-linejoin="round"><path d="M3 41L6 18 17 5l16 1 10 14 1 21z" fill="#B9B4AE"/><path d="M6 18l12 6 15-4 10 0M18 24l-2 17" fill="none" stroke-width="2.5"/><path d="M12 11L17 5l16 1 5 7q-6 6-11 1-7 6-15-3z" fill="#8FD0A0"/></g>'; }
  function mirror(m) {
    var a, b, x, y; if (m.m === 'x') { a = [m.k, YM + .3]; b = [m.k, -YM - .3]; } else if (m.m === 'y') { a = [-XM - .3, m.k]; b = [XM + .3, m.k]; } else { a = [-YM - .2, m.m === 'd' ? -YM - .2 : YM + .2]; b = [YM + .2, -a[1]]; }
    x = m.m === 'x' ? X(m.k) : m.m === 'y' ? X(XM) - 44 : X(4.3); y = m.m === 'x' ? Y(-YM) - 20 : m.m === 'y' ? Y(m.k) : Y(m.m === 'd' ? 4.3 : -4.3); var w = m.m === 'd' || m.m === 'e' ? 84 : 72; if (!wide) w -= 14;
    x = Math.max(X(-XM) + w / 2, Math.min(X(XM) - w / 2, x));
    return '<path d="M' + P(a) + 'L' + P(b) + '"' + K + '' + (wide ? 13 : 10) + '" stroke-linecap="round"/><path d="M' + P(a) + 'L' + P(b) + '" stroke="#C9B0F2" stroke-width="' + (wide ? 7 : 5) + '" stroke-linecap="round"/><path d="M' + P(a) + 'L' + P(b) + '" stroke="#fff" stroke-width="3" stroke-dasharray="14 18"/><foreignObject x="' + (x - w / 2) + '" y="' + (y - 17) + '" width="' + w + '" height="34"><div class="shs-tag"><span>' + mir(m) + '</span></div></foreignObject>';
  }
  function pin(m, no) { var x = X(m.cx), y = Y(m.cy), k = wide ? 1 : .75; return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')"' + K + '3" stroke-linejoin="round"><circle r="' + (no ? 17 : 21) + '" fill="#FBD3BC" opacity=".55" stroke="none"/><path d="M0 0C-5-14-15-18-15-30a15 15 0 0 1 30 0C15-18 5-14 0 0z" fill="#E67B6E"/><circle cy="-30" r="5.5" fill="#fff"/><circle r="4" fill="' + INK + '" stroke="none"/></g>'; }

  /* ── the screen ── */
  function draw() {
    var a = prog[sel], s = '';
    q('.dock').innerHTML = out(R.an, R.D, 'fill="#FFE88A" stroke="#F2B705" stroke-width="' + (wide ? 15 : 10) + '" class="shs-glow"') + out(R.an, R.D, 'fill="#FFF3B8"' + K + '3" stroke-dasharray="7 6"') + (() => { var e = ap(R.D, R.an.eye); return '<circle cx="' + X(e[0]) + '" cy="' + Y(e[1]) + '" r="' + U * .1 + '" fill="none"' + K + '2.5"/>'; })() + dotAt(R.D, 'fill="#fff" stroke="#D6322B" stroke-width="4"');
    q('.rocks').innerHTML = R.rocks.map(rock).join('');
    q('.ghost').innerHTML = (R.show ? out(R.an, R.mids[0], 'fill="#CDB6F1" fill-opacity=".4" stroke="#6A32B0" stroke-width="2.5" stroke-dasharray="5 5"') + badge(R.mids[0], 1) + badge(R.D, 2) : '') + ghosts.map((p, i) => out(R.an, p, 'fill="' + COL[R.tone][0] + '" fill-opacity=".3" stroke="' + INK + '" stroke-opacity=".6" stroke-width="2.5" stroke-dasharray="4 5"')).join('') + (R.pre && !busy && ready() ? out(R.an, run(R.S, full()), 'fill="' + COL[R.tone][0] + '" fill-opacity=".35" stroke="' + COL[R.tone][2] + '" stroke-width="3" stroke-dasharray="6 5"') : '');
    q('.me').innerHTML = fig(R.an, pose, {col: COL[R.tone], glad: glad, shadow: 1});
    if (!busy) prog.forEach((m, i) => { if (!m || i !== sel) return; if (m.t === 'flip' && m.m) s += mirror(m); if ((m.t === 'turn' || m.t === 'grow') && m.cx != null) s += pin(m); }); if (R.lock && !(a && a.cx != null) && !busy) s += pin(R.sol[0]);
    q('.tool').innerHTML = busy ? aid : s; q('.aid').innerHTML = busy ? '' : hint(); q('.tap').style.cursor = !busy && a && a.t !== 'slide' && !(R.lock && a.cx != null) ? 'crosshair' : 'default';
    slots.innerHTML = Array.apply(0, Array(R.max)).map((_, i) => { var m = prog[i]; return '<button type="button" class="shs-slot' + (i === sel ? ' on' : '') + (m ? '' : ' no') + '" data-sl="' + i + '" style="--c:' + (m ? SOFT[m.t] : '#fff') + '" aria-label="Move ' + (i + 1) + '"><i>' + (i + 1) + '</i>' + (m ? icon(m.t) + '<span>' + brief(m) + '</span>' : '<span class="add">' + (i ? 'Add' : R.max > 2 ? 'Choose' : 'Choose a move') + '</span>') + '</button>'; }).join('');
    editor(); pal.innerHTML = R.tools.length < 2 ? '' : R.tools.map(k => '<button type="button" class="llg-key" data-tool="' + k + '" aria-pressed="' + !!(a && a.t === k) + '" style="background:' + SOFT[k] + '">' + (wide || R.tools.length < 3 ? icon(k) : '') + NAME[k] + '</button>').join('');
    go.style.top = (wide ? R.tools.length < 2 ? 346 : 414 : R.tools.length < 2 ? 514 : 566) + 'px'; go.innerHTML = '<button type="button" class="llg-key" data-go ' + (busy || !ready() ? 'disabled' : '') + '>Go</button>' + (R.max > 1 ? '<button type="button" class="llg-key rm" data-rm ' + (a && !busy ? '' : 'disabled') + '>Remove</button>' : '');
  }
  function badge(m, k) { var d = box(R.an, m); return '<g transform="translate(' + X(d[2]) + ' ' + Y(d[3]) + ')"><circle r="13" fill="#6A32B0"' + K + '2.5"/><text y="6" text-anchor="middle" fill="#fff" font-size="17" font-weight="700">' + k + '</text></g>'; }
  function brief(m) { return m.t === 'slide' ? vec(m.x, m.y) : m.t === 'flip' ? (m.m ? mir(m) : '…') : m.t === 'turn' ? (m.a ? m.a + '°' + (m.a === 180 ? '' : m.cw == null ? ' …' : m.cw ? ' ↻' : ' ↺') : '…') : m.f ? '× ' + fac(m.f) : '…'; }
  function done(m) { return m && (m.t === 'slide' ? !!(m.x || m.y) : m.t === 'flip' ? !!m.m : m.t === 'turn' ? !!m.a && (m.a === 180 || m.cw != null) && m.cx != null : !!m.f && m.cx != null); }
  function full() { return prog.filter(Boolean); }
  function ready() { var f = full(); return f.length > 0 && f.every(done); }
  function chip(k, v, t, on) { return '<button type="button" class="llg-key" data-set="' + k + '" data-v="' + v + '" aria-pressed="' + !!on + '"><span>' + t + '</span></button>'; }
  function stepper(k, v, name) { return '<span class="shs-st"><button type="button" class="llg-key" data-add="' + k + '" data-v="-1" aria-label="' + name + ' less">' + M + '</button><output>' + L.num(v) + '</output><button type="button" class="llg-key" data-add="' + k + '" data-v="1" aria-label="' + name + ' more">+</button></span>'; }
  function where(m) { return '<p class="shs-c">Centre: ' + (m.cx == null ? '<b class="q">tap the grid</b>' : '<b>' + pt([m.cx, m.cy]) + '</b>' + (R.lock ? '' : ' <small>Tap the grid to move the pin.</small>')) + '</p>'; }
  function editor() {
    var m = prog[sel], h; ed.style.setProperty('--c', m ? SOFT[m.t] : '#fff');
    if (!m) h = '<p class="shs-empty">' + (R.kind === 'one' ? '<b>1</b> ' + cap(say(R.show[0])) + '.<br><b>2</b> ' + cap(say(R.show[1])) + '.<br>Which <b>one</b> move does the same job?' : R.max > 2 ? 'Plan first. Choose a move below, then add the next one.' : 'Is the shape turned over, turned round, or the same way up? Choose a move below.') + '</p>' + (R.kind === 'one' ? '' : '<div class="shs-look">' + [['same way', [24, 0, 4, 0, -24, 76]], ['mirror image', [-24, 0, 76, 0, -24, 76]], ['turned', [0, 24, 4, 24, 0, 4]]].map(z => '<span><svg viewBox="0 0 80 80">' + paper(ANI.bird, z[1], COL[R.tone], 3) + '</svg>' + z[0] + '</span>').join('') + '</div>');
    else if (m.t === 'slide') h = '<h3>Translate</h3><div class="shs-big"><i>(</i><div>' + stepper('x', m.x, 'Across') + stepper('y', m.y, 'Up') + '</div><i>)</i><ul><li>+ right, ' + M + ' left</li><li>+ up, ' + M + ' down</li></ul></div>';
    else if (m.t === 'flip') h = '<h3>Reflect in the mirror</h3><div class="shs-row">' + chip('m', 'x', L.v('x') + ' =', m.m === 'x') + chip('m', 'y', L.v('y') + ' =', m.m === 'y') + (R.diag ? chip('m', 'd', L.v('y') + ' = ' + L.v('x'), m.m === 'd') + chip('m', 'e', L.v('y') + ' = ' + M + L.v('x'), m.m === 'e') : '') + '</div>' + (m.m === 'x' || m.m === 'y' ? '<div class="shs-row">' + stepper('k', m.k, 'Mirror') + '<small>or drag the mirror</small></div>' : '<div class="shs-row"><small>' + (m.m ? 'This mirror slopes through (0, 0).' : 'Choose the mirror line.') + '</small></div>');
    else if (m.t === 'turn') h = '<h3>Rotate</h3><div class="shs-row">' + [90, 180, 270].map(a => chip('a', a, a + '°', m.a === a)).join('') + '</div><div class="shs-row' + (m.a === 180 ? ' off' : '') + '">' + chip('cw', 1, '<b class="tn">↻</b> clockwise', m.a !== 180 && m.cw === true) + chip('cw', 0, '<b class="tn">↺</b> anticlockwise', m.a !== 180 && m.cw === false) + '</div>' + where(m);
    else h = '<h3>Enlarge: scale factor</h3><div class="shs-row">' + (R.kind === 'grow0' ? [.5, 2, 3, 4] : [.5, 2, -.5, -1, -2]).map(f => chip('f', f, fac(f), m.f === f)).join('') + '</div>' + where(m);
    ed.innerHTML = h;
  }
  function hint() { // after two misses the grid itself shows more
    var s = R.kind === 'slide0' && !slips, a = ap(R.S, R.an.dot), b, m = R.sol[0]; if (!s && slips < 2) return ''; b = ap(R.sol.length > 1 ? R.mids[0] : R.D, R.an.dot); var w = 'fill="none" stroke="#D6322B" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="1 9"';
    if (R.sol.length > 1) return out(R.an, R.mids[0], 'fill="#fff" fill-opacity=".5" stroke="#6A32B0" stroke-width="3" stroke-dasharray="6 6"') + badge(R.mids[0], 1);
    if (m.t === 'slide') return '<path d="M' + P(a) + 'L' + P([b[0], a[1]]) + 'L' + P(b) + '" ' + w + '/>';
    if (m.t === 'flip') return R.an.out.slice(0, 4).map(z => { var u = ap(R.S, z), v = ap(R.D, z), k = [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2]; return '<path d="M' + P(u) + 'L' + P(v) + '" ' + w + '/><circle cx="' + X(k[0]) + '" cy="' + Y(k[1]) + '" r="6" fill="#CDB6F1"' + K + '2.5"/>'; }).join('');
    if (m.t === 'grow') return R.an.out.slice(0, 3).map(z => { var u = ap(R.S, z), v = ap(R.D, z), d = [v[0] - u[0], v[1] - u[1]]; return '<path d="M' + P([m.cx, m.cy]) + 'L' + P(Math.abs(m.f) > 1 ? v : u) + (m.f < 0 ? 'M' + P([m.cx, m.cy]) + 'L' + P(Math.abs(m.f) > 1 ? u : v) : '') + '" ' + w + '/>'; }).join('');
    return '<circle cx="' + X(m.cx) + '" cy="' + Y(m.cy) + '" r="' + U * .4 + '" fill="none" stroke="#D6322B" stroke-width="4" stroke-dasharray="6 5"/>';
  }

  /* ── one round ── */
  var SAY = {slide0: 'Set the two numbers. Watch the shadow, then press Go.', slide: 'No shadow now. Count from red dot to red dot.', flip0: 'Move the mirror until the shadow fits. Press Go.', flip: 'Which mirror? Choose the line and its number.', pick: 'Slide it or flip it? Look at the animal closely.', two: 'One move is not enough. Plan two moves.', rocks: 'Do not land on a rock. Plan your moves.', turn0: 'The pin is the centre. How far, and which way?', turn: 'Choose the turn, then tap the centre of the turn.', look: 'A flip or a turn? Look which way it faces.', diag: 'This mirror slopes. Across and up change places.', any: 'All tools are open. Find the move.', grow0: 'How many times bigger? Measure from the pin.', grow: 'Find the scale factor, then the centre.', mirrors: 'Mirrors only. Land it with two reflections.', one: 'Two moves made this trip. Do it in one.', cross: 'Mirrors only again. Which two mirrors?', combo: 'The size changed too. Plan two moves.'};
  function dots() { g.dots(n, ROUNDS, bad); var h = g.box.querySelector('.llg-hud'), p = L.h('span', 'llg-pill', '<svg viewBox="0 0 24 24" width="1.2em" height="1.2em"><path d="M12 2l3 6.6 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21.2l1.4-7L2 9.4l7-.8z" fill="#FBD34D" stroke="#1F2A2E" stroke-width="2" stroke-linejoin="round"/></svg>' + stars); p.title = 'Fewest moves'; h.insertBefore(p, h.firstChild); }
  function next() {
    if (n >= ROUNDS) return g.end({line: 'All 8 paper animals are home. You used the fewest moves ' + stars + (stars === 1 ? ' time.' : ' times.')});
    R = make(g.rng, g.level, PLAN[g.level][n], n, prev); prev = R; prog = []; sel = 0; slips = 0; ghosts = []; glad = 0; pose = R.S; busy = false; aid = ''; dots(); g.say(SAY[R.kind]); if (R.tools.length === 1) tool(R.tools[0], 1); draw();
  }
  function tool(k, quiet) { if (busy || g.paused) return; if (prog[sel] && prog[sel].t === k) return; prog[sel] = k === 'slide' ? {t: k, x: 0, y: 0} : k === 'flip' ? {t: k, m: null, k: 0} : k === 'turn' ? {t: k, a: 0, cw: null, cx: null, cy: null} : {t: k, f: 0, cx: null, cy: null}; if (R.kind === 'flip0') prog[sel].m = 'x'; if (R.lock) { prog[sel].cx = R.sol[0].cx; prog[sel].cy = R.sol[0].cy; } clear(); if (!quiet) { g.sfx('pop'); draw(); } }
  function clear() { ghosts = []; pose = R.S; glad = 0; }
  function change(k, v) { var m = prog[sel]; if (!m || busy || g.paused) return; if (k === 'k' || k === 'cx') v = Math.max(-XM, Math.min(XM, v)); if (k === 'cy' || k === 'k' && m.m === 'y') v = Math.max(-YM, Math.min(YM, v)); if (k === 'x') v = Math.max(-14, Math.min(14, v)); if (k === 'y') v = Math.max(-10, Math.min(10, v)); if (m[k] === v) return; m[k] = v; clear(); g.sfx('tick'); draw(); }
  function point(p) { // a tap or a drag on the grid sets the mirror or the centre
    var m = prog[sel], x = Math.max(-XM, Math.min(XM, Math.round((p.x - ox) / U))), y = Math.max(-YM, Math.min(YM, Math.round((oy - p.y) / U))); if (!m || busy) return;
    if (m.t === 'flip') { if (m.m === 'x') change('k', x); else if (m.m === 'y') change('k', y); } else if (m.t !== 'slide' && !R.lock && (m.cx !== x || m.cy !== y)) { m.cx = x; m.cy = y; clear(); g.sfx('tick'); draw(); }
  }
  function anim(sec, fn) { return new Promise(res => { var t = 0, stop = g.loop(dt => { t += dt; var k = Math.min(1, t / sec); fn(k < .5 ? 2 * k * k : 1 - Math.pow(2 - 2 * k, 2) / 2); if (k === 1) { stop(); res(); } }); }); }
  function helper(m, from, k) { // what the move is measured from, drawn while it happens
    var a = ap(from, R.an.dot), b = ap(mul(mat(m, k), from), R.an.dot), w = 'fill="none" stroke="#D6322B" stroke-width="' + (wide ? 4 : 3) + '" stroke-linecap="round" stroke-linejoin="round"';
    if (m.t === 'slide') return '<path d="M' + P(a) + 'L' + P([b[0], a[1]]) + 'L' + P(b) + '" ' + w + '/>'; if (m.t === 'flip') return mirror(m) + '<path d="M' + P(a) + 'L' + P(b) + '" ' + w + ' stroke-dasharray="2 8"/>';
    if (m.t === 'grow') return R.an.out.slice(0, 4).map(z => { var u = ap(from, z), v = ap(mul(mat(m, k), from), z); return '<path d="M' + P(u) + 'L' + P([m.cx, m.cy]) + 'L' + P(v) + '" ' + w + ' stroke-opacity=".6" stroke-dasharray="2 8"/>'; }).join('') + pin(m);
    var r = Math.hypot(a[0] - m.cx, a[1] - m.cy) * U, s = m.cw ? 1 : 0; return '<path d="M' + P(a) + (k > .01 ? 'A' + r + ' ' + r + ' 0 ' + (m.a * k > 180 ? 1 : 0) + ' ' + s + ' ' + P(b) : '') + '" ' + w + ' stroke-dasharray="2 8"/><path d="M' + P([m.cx, m.cy]) + 'L' + P(b) + '" ' + w + '/>' + pin(m);
  }
  function launch() {
    if (busy || g.paused || !ready()) return; busy = true; clear(); var p = full(), st = Promise.resolve(), crash = null;
    p.forEach((m, i) => { st = st.then(() => {
      if (crash) return; var from = pose; g.say((p.length > 1 ? 'Move ' + (i + 1) + ': ' : '') + cap(say(m)) + '.'); if (i) ghosts.push(from); g.sfx('whoosh');
      return anim(m.t === 'slide' ? 1.15 : m.t === 'turn' ? 1.3 : 1.1, k => { pose = mul(mat(m, k), from); aid = helper(m, from, k); q('.me').innerHTML = fig(R.an, pose, {col: COL[R.tone], shadow: 1}); q('.tool').innerHTML = aid; if (!k) draw(); }).then(() => { pose = mul(mat(m), from); if (!inside(R.an, pose)) crash = m; else if (rockHit(R.an, pose, R.rocks)) crash = 'rock'; draw(); return g.wait(p.length > 1 ? 350 : 200); });
    }); });
    draw(); st.then(() => { aid = ''; if (!crash && eqm(pose, R.D)) return won(p); lost(p, crash); });
  }
  function won(p) {
    glad = 1; var few = p.length <= R.par, ok = slips === 0, d = box(R.an, R.D); if (few) stars++; if (!ok) bad.push(n); draw(); dots(); g.ok(X((d[0] + d[2]) / 2), Y((d[1] + d[3]) / 2), few ? 'Home!' : 'Landed!'); g.sfx('win');
    var a = ap(R.S, R.an.dot), b = ap(R.D, R.an.dot), s = R.sol[0], w, trip = 'The red dot goes from ' + pt(a) + ' to ' + pt(b), qn;
    qn = R.kind === 'one' ? cap(say(R.show[0])) + ', then ' + say(R.show[1]) + '. Which one move does the same?' : R.par > 1 ? trip + (R.kind === 'mirrors' || R.kind === 'cross' ? '. Which two reflections can do it?' : '. Which two moves can do it?') : s.t === 'slide' ? trip + ' and the shape faces the same way. Which move is it?' : s.t === 'flip' ? trip + ' and the shape is turned over. Which move is it?' : s.t === 'turn' ? trip + ' and the shape is turned round ' + pt([s.cx, s.cy]) + '. Which move is it?' : trip + '. The image is ' + (Math.abs(s.f) === 1 ? 'the same size, upside down' : Math.abs(s.f) === .5 ? 'half as long' : Math.abs(s.f) + ' times as long') + (s.f < 0 && s.f !== -1 ? ' and upside down' : '') + '. Which move is it?';
    w = R.kind === 'one' && s.t === 'slide' && R.show[0].t === 'turn' ? 'One turn undoes the other, so only a translation is left.' : R.kind === 'one' && R.show.some(m => m.t !== 'flip') ? 'A turn joined to another move can be one turn about a new centre.' : R.kind === 'mirrors' || R.kind === 'one' && s.t === 'slide' ? 'Two reflections in parallel mirrors make a translation, twice as long as the gap between the mirrors.' : R.kind === 'cross' || R.kind === 'one' ? 'Two reflections in crossing mirrors make a rotation about the point where they cross.' : s.t === 'slide' && R.par < 2 ? 'Same way up, same size: only the position changed.' : s.t === 'flip' && R.par < 2 ? (s.m === 'd' ? 'In ' + mir(s) + ' the two coordinates change places: (' + 'a, b) goes to (b, a).' : s.m === 'e' ? 'In ' + mir(s) + ', (a, b) goes to (' + M + 'b, ' + M + 'a).' : 'Each point and its image are the same distance from the mirror.') : s.t === 'turn' && R.par < 2 ? 'The centre stays still. Every point turns through the same angle.' : s.t === 'grow' && R.par < 2 ? (s.f === -1 ? 'Scale factor ' + M + '1 goes through the centre to the other side. It is the same as a half turn.' : 'Every distance from the centre is multiplied by ' + fac(s.f) + (s.f < 0 ? '. The minus sends it to the other side.' : '.')) : cap(say(p[0])) + (p[1] ? ', then ' + say(p[1]) : '') + '. The order can matter.';
    g.log({ok: ok, q: qn, a: cap(R.par === 1 && few ? say(p[0]) : R.sol.map(say).join(', then ')), why: w, skill: R.kind});
    g.say(few ? 'A perfect landing.' : 'It landed. Is there a shorter way?'); g.wait(800).then(() => g.feedback({ok: true, title: few ? (R.par === 1 ? 'Home in one move.' : 'Home in ' + p.length + ' moves, the fewest.') : 'Home in ' + p.length + ' moves. ' + (R.par === 1 ? 'One is enough.' : 'Two are enough.'), why: few ? w : 'A shorter way: ' + R.sol.map(say).join(', then ') + '.', next: n === ROUNDS - 1 ? 'Finish' : 'Next animal'})).then(() => { n++; next(); });
  }
  function lost(p, crash) {
    slips++; g.no(); var w = why(p, crash), d = box(R.an, pose); if (crash) g.sfx('bump'); g.burst(X(Math.max(-XM, Math.min(XM, (d[0] + d[2]) / 2))), Y(Math.max(-YM, Math.min(YM, (d[1] + d[3]) / 2))), 6);
    g.feedback({ok: false, title: w[0], why: w[1], next: 'Change it'}).then(() => { busy = false; ghosts.push(pose); pose = R.S; if (!crash && R.max > 1 && p.length < R.max && R.par > p.length && !prog[p.length]) sel = p.length; draw(); g.say(slips > 1 ? 'A hint is on the grid now. Change a move.' : 'See where it landed? Change your moves.'); });
  }
  function why(p, crash) {
    var nm = R.an.name, one = p.length === 1 && p[0], s = R.sol[0], P0 = pose, D = R.D, dp = P0[0] * P0[4] - P0[1] * P0[3], dd = D[0] * D[4] - D[1] * D[3], lin = [0, 1, 3, 4].every(i => Math.abs(P0[i] - D[i]) < 1e-6);
    if (one && one.t === 'slide' && s.t === 'slide' && one.x === s.y && one.y === s.x) return ['You swapped the two numbers.', 'The <b>top</b> number is right or left. The <b>bottom</b> number is up or down.'];
    if (crash === 'rock') return ['It landed on a rock.', 'It can jump over rocks, but each move must end on clear water. Try the moves in another order.'];
    if (crash) return ['It left the grid.', crash.t === 'grow' ? 'Enlarging moves every point away from the centre too. Try another centre.' : crash.t === 'turn' ? 'Check the direction of the turn, then its centre.' : crash.t === 'flip' ? 'The image is as far behind the mirror as the shape is in front. Move the mirror.' : 'Check the size and the sign of your two numbers.'];
    if (Math.abs(Math.abs(dp) - Math.abs(dd)) > 1e-6) return ['It is the wrong size.', 'Choose one side of the animal and the same side on the leaf. Scale factor = new length ÷ old length.'];
    if (dp * dd < 0) return dd * (R.S[0] * R.S[4]) < 0 ? ['The ' + nm + ' faces the wrong way.', 'The leaf is a <b>mirror image</b>. Turning and sliding never make one. Which move does?'] : ['The ' + nm + ' is turned over.', 'The leaf is not a mirror image. ' + (R.max > 1 && R.tools.length === 1 ? 'One more reflection turns it back.' : 'Use a move that does not turn the shape over.')];
    if (lin) {
      var dx = Math.round((P0[2] - D[2]) * 100) / 100, dy = Math.round((P0[5] - D[5]) * 100) / 100, far = [dx ? Math.abs(dx) + ' too far ' + (dx > 0 ? 'right' : 'left') : '', dy ? Math.abs(dy) + ' too ' + (dy > 0 ? 'high' : 'low') : ''].filter(Boolean).join(' and ');
      if (one && one.t === 'slide' && s.t === 'slide' && Math.abs(one.x) === Math.abs(s.x) && Math.abs(one.y) === Math.abs(s.y)) return ['Check the signs.', 'Right and up are positive. Left and down are negative.'];
      if (one && one.t === 'flip' && s.t === 'flip') return ['Right kind of mirror, wrong place.', 'It is ' + far + '. The mirror is exactly <b>halfway</b> between a point and its image.'];
      if (one && one.t === 'turn' && s.t === 'turn') return ['Right turn, wrong centre.', 'It is ' + far + '. Keep the turn. Move the pin.']; if (one && one.t === 'grow') return ['Right size, wrong centre.', 'Join each corner to its image with a line. All the lines cross at the centre.'];
      return ['It is facing the right way.', 'But it is ' + far + '. Compare red dot with red dot, not the gap between the shapes.'];
    }
    if (dd * (R.S[0] * R.S[4]) < 0) return ['That is the wrong mirror line.', one && one.m === 'x' ? L.v('x') + ' = ' + L.num(one.k) + ' is upright, so it swaps left and right. What does the leaf need?' : one && one.m === 'y' ? L.v('y') + ' = ' + L.num(one.k) + ' is flat, so it swaps top and bottom. What does the leaf need?' : one && one.t === 'flip' ? 'Follow the red dot. In ' + L.v('y') + ' = ' + L.v('x') + ', (a, b) goes to (b, a). In ' + L.v('y') + ' = ' + M + L.v('x') + ' the signs change as well.' : 'It is a mirror image, but it points another way. Add a turn, or use another mirror.'];
    if (one && one.t === 'grow') return ['Look at the sign.', 'A negative scale factor sends the shape through the centre, upside down.'];
    if (one && one.t === 'turn' && s.t === 'turn' && one.a === s.a && one.a !== 180) return ['Right angle, wrong direction.', 'Clockwise is the way the hands of a clock go.'];
    if (R.kind === 'mirrors') return ['The ' + nm + ' is turned round now.', 'Crossing mirrors turn a shape. The leaf is not turned, so use two mirrors that never cross.'];
    if (R.kind === 'cross') return ['Not that pair of mirrors.', 'Parallel mirrors only slide a shape. Crossing mirrors turn it about the point where they cross.'];
    return one && one.t === 'slide' ? ['The ' + nm + ' faces the wrong way.', 'A translation never turns the shape. The leaf is turned round.'] : ['It needs a different turn.', 'Look where the red dot points before and after. Count the quarter turns.'];
  }

  g.drag(q('.tap'), {can: () => !busy, start: point, move: point});
  g.on(g.el, 'click', e => {
    var b = e.target.closest('button'); if (!b || busy || g.paused) return; var d = b.dataset, m = prog[sel], key;
    if (d.sl) { sel = +d.sl; if (!prog[sel] && R.tools.length === 1) tool(R.tools[0], 1); g.sfx('pop'); draw(); } else if (d.tool) tool(d.tool); else if ('go' in d) launch(); else if ('rm' in d) { prog[sel] = undefined; clear(); draw(); }
    else if (d.add) change(d.add, m[d.add] + +d.v); else if (d.set) { change(d.set, d.set === 'm' ? d.v : d.set === 'cw' ? d.v === '1' : +d.v); if (d.set === 'm') change('k', m.k); }
    key = d.add ? '[data-add="' + d.add + '"][data-v="' + d.v + '"]' : d.set ? '[data-set="' + d.set + '"][data-v="' + d.v + '"]' : d.tool ? '[data-tool="' + d.tool + '"]' : d.sl ? '[data-sl="' + d.sl + '"]' : ''; if (key && (key = g.el.querySelector(key))) key.focus({preventScroll: true});
  });
  g.key = (k, e) => {
    if (busy) return; var a = {ArrowUp: [0, 1], ArrowDown: [0, -1], ArrowLeft: [-1, 0], ArrowRight: [1, 0]}[k], m = prog[sel], onB = e && e.target && e.target.tagName === 'BUTTON';
    if (a && m) { if (e) e.preventDefault(); if (m.t === 'slide') { if (a[0]) change('x', m.x + a[0]); else change('y', m.y + a[1]); } else if (m.t === 'flip') { if (m.m === 'x' && a[0] || m.m === 'y' && a[1]) change('k', m.k + a[0] + a[1]); } else if (!R.lock) { if (m.cx == null) { m.cx = m.cy = 0; draw(); } else if (a[0]) change('cx', m.cx + a[0]); else change('cy', m.cy + a[1]); } }
    else if (/^[1-4]$/.test(k) && R.tools[k - 1]) tool(R.tools[k - 1]); else if (k === 'Enter' && !onB) launch();
  };
  g.bot = wrong => {
    if (busy) return false; prog = R.sol.map(m => Object.assign({}, m)); var m = prog[0];
    if (wrong) { if (m.t === 'slide') { var t = m.x; m.x = m.y; m.y = t; if (m.x === m.y) m.x = -m.x; } else if (m.t === 'flip') m.k += m.k > 0 ? -1 : 1; else if (m.t === 'turn') { m.cw = !m.cw; if (m.a === 180) m.cx += m.cx > 0 ? -1 : 1; } else m.f = m.f === 2 ? 3 : 2; if (m.m === 'd' || m.m === 'e') m.m = m.m === 'd' ? 'e' : 'd'; }
    draw(); launch(); return true;
  };
  g._ss = () => ({R: R, prog: prog, sel: sel, busy: busy, X: X, Y: Y, pose: pose}); // for tests
  next();
}

document.head.appendChild(L.h('style', '', '.shs-nw{white-space:nowrap}.shs-n text{font-weight:700;fill:#1F2A2E;stroke:#DFF5F2;stroke-width:4px;paint-order:stroke;stroke-linejoin:round}.shs-n .ax{font:italic 700 23px Fraunces,serif}.shs-glow{animation:shsG 1.8s ease-in-out infinite}@keyframes shsG{50%{stroke-opacity:.35}}.shs-tag{display:grid;place-items:center;height:32px;border:2.5px solid #1F2A2E;border-radius:10px;background:#F1E9FD;font:700 19px/1 Fraunces,serif;white-space:nowrap}' +
  '.shs-vec{display:inline-grid;vertical-align:middle;padding:0 .28em;border:solid currentColor;border-width:0 .1em;border-radius:.5em/50%;font-size:.86em;line-height:1.05;text-align:center}.shs-slots{display:flex;gap:9px}.shs-slot{position:relative;display:flex;flex:1;min-width:0;align-items:center;justify-content:center;gap:9px;height:70px;padding:4px 8px 4px 22px;border:3px solid #1F2A2E;border-radius:17px;background:var(--c);font:700 22px/1.1 Fraunces,serif!important;cursor:pointer;white-space:nowrap}.shs-slot.on{box-shadow:0 0 0 4px #FBD34D,0 0 0 7px #1F2A2E}.shs-slot.no{border-style:dashed;background:#FFFBEF}.shs-slot>i{position:absolute;left:-7px;top:-7px;display:grid;place-items:center;width:28px;height:28px;border:2.5px solid #1F2A2E;border-radius:50%;background:#fff;font-style:normal;font-size:17px}.shs-slot .add{font-size:19px;color:#4B4F5C}.shs-ic{flex:none;width:32px;height:32px}' +
  '.shs-ed{display:flex;flex-direction:column;justify-content:center;gap:11px;padding:12px 18px;border:3px solid #1F2A2E;border-radius:20px;background:var(--c);box-shadow:6px 6px 0 #1F2A2E}.shs-ed h3{font-size:24px!important}.shs-row{display:flex;align-items:center;gap:9px;flex-wrap:nowrap}.shs-row.off{opacity:.4;pointer-events:none}.shs-ed .llg-key{flex:1 1 auto;min-height:50px;padding:4px 10px;font-weight:700;white-space:nowrap}.shs-ed .llg-key[aria-pressed=true]{background:#FBD34D}.shs-ed small{font-size:19px}.shs-c{font-size:20px}.shs-c b{font-family:Fraunces,serif;font-size:22px}.shs-c .q{padding:3px 10px;border:2.5px dashed #1F2A2E;border-radius:10px;background:#fff}.tn{font-size:25px}.shs-empty{font-size:22px;line-height:1.3}.shs-look{display:flex;justify-content:space-between;gap:8px}.shs-look span{flex:1;padding:4px 0 6px;border:2.5px solid #1F2A2E;border-radius:14px;background:#E1F5F3;font-size:19px;font-weight:700;text-align:center;white-space:nowrap}.shs-look svg{display:block;height:70px;margin:0 auto 2px}.shs-st{display:inline-flex;align-items:center;gap:7px}.shs-st .llg-key{flex:none;width:52px;min-height:46px;padding:0;font-size:27px!important}.shs-st output{width:52px;font:700 32px/1 Fraunces,serif;text-align:center}.shs-big{display:flex;align-items:center;gap:8px}.shs-big>div{display:grid;gap:10px}.shs-big>i{font:400 112px/.9 Georgia,serif;transform:translateY(-8px)}.shs-big ul{display:grid;gap:32px;padding:0;list-style:none;font-size:20px;font-weight:700}' +
  '.shs-pal{display:flex;gap:9px}.shs-pal .llg-key{flex:1;min-height:56px;padding:4px 8px;font-weight:700}.shs-pal .llg-key[aria-pressed=true]{box-shadow:inset 0 0 0 3px #1F2A2E,0 4px 0 #1F2A2E}.shs-go{display:flex;gap:9px}.shs-go .llg-key{flex:2.5;min-height:58px;font-weight:700;font-size:26px!important;background:#FBD34D}.shs-go .llg-key:hover{background:#FFE27A}.shs-go .rm{flex:1;background:#fff;font-size:20px!important}.shs-go .llg-key:disabled{opacity:1;background:#D8E3E0;color:#4B4F5C}' +
  '@container (max-width:640px){.shs-n .ax{font-size:17px}.shs-n text{stroke-width:3px}.shs-tag{height:26px;font-size:15px}.shs-slots,.shs-pal,.shs-go{gap:6px}.shs-slot{height:48px;padding:2px 6px 2px 14px;gap:5px;font-size:18px!important;border-width:2.5px}.shs-slot .add{font-size:16px}.shs-slot>i{width:22px;height:22px;font-size:14px}.shs-ic{width:22px;height:22px}.shs-vec{font-size:.8em}.shs-ed{gap:5px;padding:5px 9px;border-radius:16px;box-shadow:3px 3px 0 #1F2A2E}.shs-ed h3{display:none}.shs-row{gap:5px}.shs-ed .llg-key{min-height:44px;padding:2px 5px;font-size:18px!important}.shs-ed small,.shs-c{font-size:16px}.shs-c b{font-size:18px}.tn{font-size:19px}.shs-empty{font-size:16.5px}.shs-look span{padding:1px 0 3px;font-size:15px}.shs-look svg{height:42px}.shs-st .llg-key{width:52px;min-height:44px;font-size:24px!important}.shs-st output{width:42px;font-size:26px}.shs-big>i{font-size:86px}.shs-big ul{gap:32px;font-size:16px}.shs-pal .llg-key{min-height:46px;font-size:18px!important;padding:2px 4px}.shs-go .llg-key{min-height:50px;font-size:21px!important}.shs-go .rm{font-size:17px!important}}'));

L.game({
  id: 'shape-shift', name: 'Shape Shift', topic: 'Transformations', grades: '6 to 9', time: '10 min', tone: 'teal',
  goal: 'The wind has blown the paper animals across the pond. Program their moves so each one lands exactly on its glowing leaf.',
  how: ['Look: is it slid, turned over, turned round or resized?', 'Choose a move and set its numbers.', 'Press Go. The animal does exactly what you said.'],
  levels: {bronze: 'Translate and reflect', silver: 'Rotate too: flip or turn?', gold: 'Two moves in one, enlarge'},
  keys: '1 to 4 choose a move. Arrows change the numbers, the mirror or the pin. Enter means Go.',
  sky: 'linear-gradient(#BFE9F2,#FFF3D6 60%)', cover: L => {
    var gr = ''; for (var i = 0; i < 10; i++) gr += '<path d="M' + (25 + i * 50) + ' -40V500M-20 ' + (30 + i * 50) + 'H520"/>';
    function o(an, m, a) { return '<path d="M' + an.out.map(z => { var p = ap(m, z); return p[0] + ' ' + p[1]; }).join('L') + 'z" stroke-linejoin="round" ' + a + '/>'; }
    var A = [50, 0, 60, 0, -50, 230], B = [-50, 0, 440, 0, -50, 230], F = [0, 42, 62, 42, 0, 288];
    return '<svg viewBox="0 0 500 460" preserveAspectRatio="xMidYMid slice"><rect width="500" height="460" fill="#99D6D1"/><g stroke="#fff" stroke-opacity=".5" stroke-width="2.5">' + gr + '</g><path d="M0 398q125-34 250 0t250-6v80H0z" fill="#5FB6C9" stroke="#1F2A2E" stroke-width="4"/>' + lily(420, 408, 1.2, '#F5B8D3') + lily(300, 432, .8) + reed(458, 470, 0) + '<path d="M75 150a175 120 0 0 1 340-6" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-dasharray="2 15"/>' +
      o(ANI.bird, B, 'fill="#FFE88A" stroke="#F2B705" stroke-width="22"') + o(ANI.bird, B, 'fill="#FFF3B8" stroke="#1F2A2E" stroke-width="5" stroke-dasharray="11 9"') + '<path d="M250 -10V330" stroke="#1F2A2E" stroke-width="17" stroke-linecap="round"/><path d="M250 -10V330" stroke="#CDB6F1" stroke-width="9" stroke-linecap="round"/><path d="M250 0V330" stroke="#fff" stroke-width="4" stroke-dasharray="18 22"/>' + paper(ANI.bird, A, COL.pink, 5) + paper(ANI.fish, F, COL.orange, 5) + boat(360, 330, 1.05, ['#CDB6F1', '#F1E9FD']) + '</svg>';
  }, start: start
});
L._shapeShift = {make: make, PLAN: PLAN, run: run, mat: mat, eqm: eqm, inside: inside, rockHit: rockHit, singles: singles};
})();
