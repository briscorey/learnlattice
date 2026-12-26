/* State Shifter: states of matter. Mo is 40 simulated particles. Heat and cool Mo to change state and pass each room.
   The model: Mo's energy e (0 to 1) runs along a heating curve with two level parts. It sets how many particles are held in fixed
   places, how many are loose but touching, and how many fly free. Then every particle moves by itself: a push when two touch, a pull when
   they are near, gravity, walls. Size and number never change. Air is not drawn. */
(function () {
'use strict';
var L = window.LLG, M = L.MINUS, INK = L.INK, N = 40, R = 8, D = 16, RH = 13.86, A = .1, B = .32, C = .52, E = .9;
function deg(t) { return L.num(Math.round(t)) + ' °C'; }

/* melting and boiling points in °C at normal air pressure (rounded) */
var SUB = [['water', 0, 100, 'blue'], ['ethanol', -114, 78, 'pink'], ['mercury', -39, 357, 'indigo'], ['bromine', -7, 59, 'orange'], ['sulfur', 115, 445, 'yellow'], ['sodium', 98, 883, 'purple'], ['zinc', 420, 907, 'indigo'], ['lead', 327, 1749, 'purple'],
  ['tin', 232, 2586, 'teal'], ['aluminium', 660, 2519, 'blue'], ['gold', 1064, 2836, 'yellow'], ['iron', 1538, 2861, 'red'], ['oxygen', -219, -183, 'blue'], ['nitrogen', -210, -196, 'teal'], ['chlorine', -102, -34, 'green'], ['ammonia', -78, -33, 'pink'], ['gallium', 30, 2229, 'teal']
].map(function (s) { return {name: s[0], mp: s[1], bp: s[2], tone: s[3]}; });
function up(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
function stateAt(s, t) { return t < s.mp ? 'S' : t === s.mp ? 'M' : t < s.bp ? 'L' : t === s.bp ? 'B' : 'G'; }
var WORD = {S: 'solid', M: 'part solid, part liquid', L: 'liquid', B: 'part liquid, part gas', G: 'gas'};
var FACT = {S: 'In a solid the particles only vibrate in fixed places, so Mo keeps one shape.', L: 'In a liquid the particles touch but slide past each other, so Mo flows.', G: 'In a gas the particles are fast and far apart, so Mo spreads out to fill the space.'};

/* closest-packed places inside a shape, filled from the bottom */
function fill(yb, xc, x0, x1, top) {
  var o = []; for (var j = 0; o.length < N && j < 30; j++) { var y = yb - j * RH, row = [], w0 = typeof x0 === 'function' ? x0(y) : x0, w1 = typeof x1 === 'function' ? x1(y) : x1; for (var i = -20; i <= 20; i++) { var x = xc + i * D + (j % 2 ? D / 2 : 0); if (x >= w0 && x <= w1) row.push([x, y]); } row.sort(function (a, b) { return Math.abs(a[0] - xc) - Math.abs(b[0] - xc); }); o = o.concat(row); }
  return o.slice(0, N);
}
var KEY = (function () { var o = [], x = 76, y = 170, j, i, n; for (j = -2; j <= 2; j++) { n = 5 - Math.abs(j); for (i = 0; i < n; i++) if (j || i !== 2) o.push([x + (i - (n - 1) / 2) * D, y + j * RH]); } for (i = 3; i < 12; i++) o.push([x + i * D, y]); for (i = 2; i < 11; i++) o.push([x + 8 + i * D, y + RH]); o.push([x + 7 * D, y + 2 * RH], [x + 7 * D + 8, y + 3 * RH], [x + 10 * D, y + 2 * RH], [x + 10 * D - 8, y + 3 * RH]); return o; })();

function P(d, f, w) { return '<path d="' + d + '" fill="' + (f || 'none') + '" stroke="' + INK + '" stroke-width="' + (w || 3.4) + '" stroke-linejoin="round" stroke-linecap="round"/>'; }
function RT(x, y, w, h, f, r, s) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (r || 0) + '" fill="' + f + '"' + (s === 0 ? '' : ' stroke="' + INK + '" stroke-width="' + (s || 3.4) + '"') + '/>'; }
function CI(x, y, r, f, s) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"' + (s === 0 ? '' : ' stroke="' + INK + '" stroke-width="' + (s || 3.4) + '"') + '/>'; }
function jar(x0, x1, y0, y1) { return '<path d="M' + x0 + ' ' + y0 + 'V' + (y1 - 8) + 'q0 8 8 8H' + (x1 - 8) + 'q8 0 8-8V' + y0 + '" fill="#fff" opacity=".6"/>'; }
function fern(x, y, s, f) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' + P('M0 0C-4-22-22-34-36-34-34-18-18-4 0 0zM0 0C4-24 20-38 36-38 34-18 18-4 0 0zM0 0C-10-26-6-46 0-58 8-44 10-24 0 0z', f || '#8FCB9F', 3.4 / s) + '</g>'; }
function cre(id, o, x, y, s, cls) { return '<g class="' + (cls || '') + '" transform="translate(' + x + ' ' + y + ')"><g transform="scale(' + s + ')">' + L.creature(id, o).replace(/<svg[^>]*>|<\/svg>/g, '') + '</g></g>'; }

/* ── the rooms, 440 × 400. need: the state that passes. walls hold the particles; gate opens with the button ── */
var ROOMS = {
  drain: {need: 'L', ask: 'Get Mo down into the jar.', act: 'Open the tap', short: 'Tap', from: ['S', 'G'], hx: 220, hy: 186, sky: ['#CDEBF6', '#CFEBD6', '#A9D9B7'], in: '#F1FAF4',
    walls: [[60, 4, 60, 104], [60, 104, 200, 164], [380, 4, 380, 104], [380, 104, 240, 164], [150, 262, 150, 372], [150, 372, 290, 372], [290, 372, 290, 262], [150, 262, 138, 250], [290, 262, 302, 250]], gate: [200, 166, 240, 166],
    sites: fill(150, 220, function (y) { return y > 104 ? 60 + (y - 104) / 60 * 140 + 15 : 74; }, function (y) { return y > 104 ? 380 - (y - 104) / 60 * 140 - 15 : 366; }), goal: function (p) { return p.y > 250 && p.x > 145 && p.x < 295; },
    back: RT(0, 372, 440, 28, '#D9B992') + P('M60 4h320v100L240 164h-40L60 104z', '#fff', 1) + jar(150, 290, 262, 372) + RT(22, 300, 62, 72, '#F6AC80', 8) + P('M16 300h74v14H16z', '#F3A69C') + fern(53, 300, .95) + RT(340, 324, 78, 48, '#CDB6F1', 6) + RT(348, 284, 58, 40, '#FBE27D', 6) + P('M350 348h58M360 304h34') + '<g class="tapk">' + CI(268, 184, 9, '#F3A69C') + P('M240 184h20') + '</g>',
    bad: {S: 'Mo is a solid plug on the hole.', G: 'Mo flew all over the room and did not stay in the jar.', M: 'Some of Mo is still solid and blocks the hole.', B: 'Some of Mo is gas and flew away.'}, win: 'Mo flowed through the hole.'},
  maze: {need: 'L', ask: 'Send Mo down the shelves to the flower pot.', act: 'Open the gate', short: 'Shelves', from: ['S', 'G'], hx: 160, hy: 138, sky: ['#FFE9C9', '#E3EFC0', '#BFDDA0'], in: '#FBFBEA',
    walls: [[4, 108, 330, 134], [330, 4, 330, 94], [436, 180, 120, 206], [4, 244, 288, 270], [288, 296, 292, 388], [292, 388, 424, 388], [424, 388, 428, 296]], gate: [330, 94, 330, 134],
    sites: fill(120, 317, 14, 317).length && slope(), goal: function (p) { return p.y > 285 && p.x > 286; },
    back: '<g opacity=".75">' + P('M20 20h120v70H20zM80 20v70M20 55h120M170 20h130v70H170zM235 20v70M170 55h130', '#CDEBF6', 3) + '</g>' + P('M288 296l4 92h132l4-92z', '#F6AC80') + P('M96 372h110l-12 28h-86z', '#CDB6F1') + fern(150, 372, 1.05) + fern(40, 400, .9, '#ADDCB9') + '<g class="plant"></g>',
    bad: {S: 'Mo is one hard block and will not fit through the slot.', G: 'Mo spread through the whole room. The pot is nearly empty.', M: 'Some of Mo is still solid and is stuck behind the slot.', B: 'Some of Mo is gas and drifts around the room.'}, win: 'Mo flowed down to the flower.'},
  bridge: {need: 'S', ask: 'Make Mo a bridge that Pim can walk on.', act: 'Call Pim over', short: 'Bridge', from: ['L', 'L'], hx: 220, hy: 330, home: [146, 294], sky: ['#FFD9B8', '#F2B78F', '#E39A6F'], in: '#FFF3E0',
    walls: [[0, 236, 140, 236], [140, 236, 140, 322], [140, 322, 300, 322], [300, 322, 300, 236], [300, 236, 440, 236]],
    sites: fill(309, 220, 153, 287), back: CI(330, 74, 34, '#FBE27D') + P('M-4 170q60-60 120-10t130-16 110 10 90-20v110H-4z', '#F9CFA6', 0) + P('M-4 236h144v86h160v-86h144v170H-4z', '#D98F5F') + P('M20 270h40M80 300h30M330 268h44M380 300h34M30 346h60M340 350h50', '', 2.6) + RT(370, 176, 54, 60, '#CDB6F1', 4) + P('M362 178l35-32 35 32z', '#F3A69C') + RT(388, 204, 18, 32, '#7A4A17', 3) + P('M16 236v-54q0-12 12-12t12 12v54zM16 206H6q-6 0-6-8v-10M40 214h10q6 0 6-8v-8', '#8FCB9F'),
    bad: {L: 'Pim fell in. The particles of a liquid slide apart, so it cannot hold Pim up.', G: 'Mo floated away, and there was nothing to stand on.', M: 'The bridge is only part solid. Pim fell through the liquid part.', B: 'There is no bridge: Mo is part liquid, part gas.'}, win: 'Mo held one shape and carried Pim.'},
  key: {need: 'S', ask: 'Turn Mo into a key for the door.', act: 'Try the key', short: 'Key', from: ['L', 'L'], hx: 160, hy: 238, home: [30, 260], sky: ['#C9C5F2', '#A9B6E3', '#8C9BD0'], in: '#ECEAFB', walls: [[0, 388, 330, 388]], sites: KEY,
    back: '<g opacity=".5">' + P('M0 60h330M0 120h330M0 290h330M0 340h330M60 0v60M190 0v60M120 60v60M260 60v60M50 290v50M170 290v50M280 290v50M110 340v50M230 340v50', '', 2.4) + '</g>' + RT(0, 388, 440, 12, '#8A6A4A') + RT(30, 238, 210, 16, '#C6D0D9', 6) + P('M60 254l-14 134M210 254l14 134', '', 5) + '<g class="mould">' + RT(26, 118, 252, 118, '#F6AC80', 14) + '<g fill="' + INK + '">' + KEY.map(function (p) { return CI(p[0], p[1], 16, INK, 0); }).join('') + '</g><g fill="#FFF6E8">' + KEY.map(function (p) { return CI(p[0], p[1], 12.6, '#FFF6E8', 0); }).join('') + '</g></g>',
    bad: {L: 'The mould opened and Mo ran out onto the floor.', G: 'Mo left the mould and filled the room.', M: 'Half a key! The liquid part ran out.', B: 'Mo is part liquid, part gas. There is no key to hold.'}, win: 'Mo kept the shape of the mould and turned in the lock.'},
  lift: {need: 'G', ask: 'Lift Pim up to the flag.', act: 'Jump to the flag', short: 'Lift', from: ['S', 'L'], hx: 210, hy: 380, sky: ['#FBD3E4', '#D9C6F3', '#BCA4E6'], in: '#FFF4F9', walls: [[86, 60, 86, 368], [86, 368, 334, 368], [334, 368, 334, 118], [334, 118, 440, 118]],
    sites: fill(355, 210, 100, 320), lid: [306, 112], back: P('M14 120q-14-4-8-16t18-8q8-18 26-8t10 20q10 6 0 12z', '#fff', 3) + P('M334 118h110v290H334z', '#ADDCB9') + P('M356 160h30v34h-30zM392 230h30v34h-30zM350 290h30v34h-30z', '#FBE27D') + P('M408 118V44M408 46l-46 14 46 16z', '#F3A69C') + RT(86, 60, 248, 308, '#fff', 0, 0) + P('M0 368h86v40H0z', '#ADDCB9') + fern(42, 368, .8),
    bad: {S: 'Mo is a small solid block, so the lid stays low.', L: 'Liquid Mo takes up little space, so the lid stays low.', M: 'Mo is part solid, part liquid. The lid has not moved.', B: 'Only some of Mo is gas, so Pim is not high enough yet.'}, win: 'Mo spread out, hit the lid again and again, and pushed Pim up.'},
  chimney: {need: 'G', ask: 'Send Mo up the chimney to the cold coil.', act: 'Open the chimney', short: 'Chimney', from: ['S', 'L'], hx: 110, hy: 380, sky: ['#BFD5F5', '#9FB6E6', '#7F97D1'], in: '#EFF5FE', walls: [[0, 232, 196, 232], [196, 232, 196, 0], [266, 372, 266, 74], [0, 372, 266, 372], [266, 236, 440, 236]], gate: [196, 232, 266, 232],
    sites: fill(359, 110, 14, 250), goal: function (p) { return p.x > 270 && p.y < 240; },
    back: RT(0, 0, 196, 232, '#D9B992', 0, 0) + '<g opacity=".55">' + P('M0 40h196M0 80h196M0 120h196M0 160h196M0 200h196M50 0v40M130 0v40M90 40v40M160 40v40M40 80v40M120 80v40M80 120v40M150 120v40M50 160v40M130 160v40M90 200v32M160 200v32', '', 2.2) + '</g>' + RT(46, 66, 100, 90, '#A6CBEE', 8) + P('M96 66v90M46 111h100') + CI(122, 90, 12, '#FBE27D') + RT(266, 236, 178, 170, '#CDB6F1', 0) + jar(270, 436, 96, 232) + RT(296, 270, 50, 60, '#FBE27D', 25) + RT(370, 270, 50, 60, '#FBE27D', 25) + P('M0 372h270v40H0z', '#B9C4CE') + P('M286 6v22q0 10 10 10t10-10V18q0-8 9-8t9 8v10q0 10 10 10t10-10V18q0-8 9-8t9 8v10q0 10 10 10t10-10V18q0-8 9-8t9 8v10q0 10 10 10t10-10V6', '', 9).replace(/$/, '') + '<path d="M286 6v22q0 10 10 10t10-10V18q0-8 9-8t9 8v10q0 10 10 10t10-10V18q0-8 9-8t9 8v10q0 10 10 10t10-10V18q0-8 9-8t9 8v10q0 10 10 10t10-10V6" fill="none" stroke="#A6CBEE" stroke-width="4" stroke-linecap="round"/>',
    bad: {S: 'Solid Mo stayed on the floor of the chimney.', L: 'Liquid Mo stayed at the bottom. Gravity keeps it there.', M: 'Mo is part solid, part liquid, and stayed at the bottom.', B: 'Some of Mo went up, but the liquid part stayed down.'}, win: 'Mo spread up the chimney, met the cold coil and turned back into a liquid.'}
};
function slope() { var o = [], th = Math.atan2(26, 326); for (var j = 0; o.length < N; j++) { var n = Math.floor((j < 1 ? 17 : 14)), i; for (i = 0; i < n && o.length < N; i++) { var u = 9 + i * D + (j % 2 ? D / 2 : 0), v = 14 + j * RH; o.push([330 - 6 - u * Math.cos(th) - v * 0, 134 - u * Math.sin(th) - v]); } } return o; }

function start(g) {
  var wide = g.wide, lv = g.level, W = g.W, K = wide ? 1.22 : lv === 'gold' ? .84 : .9, RX = wide ? 150 : lv === 'gold' ? 25 : 12, RY = wide ? 6 : 2, n = 0, bad = [], busy = true, slips = 0, fast = 1, plan, rd, room, sub = SUB[0], lo = -20, hi = 120, e = 0, mode = 0, goalE = null, hist = [], clock = 0, tag = {};
  var sv = g.svg(''), cv = g.canvas(), cx = cv.ctx, sf = g.svg(''); sf.style.pointerEvents = 'none'; cv.el.style.pointerEvents = 'none';
  var pn = g.div('sts-p', '', wide ? 716 : 6, wide ? 8 : lv === 'gold' ? 343 : 367, wide ? 472 : 408);
  /* ── particles ── */
  var ps = [], S = {gate: true, mould: true, off: [0, 0], coil: false, lid: 0, body: null, draw: false}, i;
  for (i = 0; i < N; i++) ps.push({i: i, x: 0, y: 0, vx: 0, vy: 0, s: 0, k: i, a: g.rng() * 6.28, b: g.rng() * 6.28, w: 17 + g.rng() * 8});
  function tempOf(q) { return q < A ? lo + (sub.mp - lo) * q / A : q < B ? sub.mp : q < C ? sub.mp + (sub.bp - sub.mp) * (q - B) / (C - B) : q < E ? sub.bp : sub.bp + (hi - sub.bp) * (q - E) / (1 - E); }
  function eOf(t) { return t < sub.mp ? A * (t - lo) / (sub.mp - lo) : t === sub.mp ? (A + B) / 2 : t < sub.bp ? B + (C - B) * (t - sub.mp) / (sub.bp - sub.mp) : t === sub.bp ? (C + E) / 2 : E + (1 - E) * (t - sub.bp) / (hi - sub.bp || 1); }
  function st() { return e <= A + .004 ? 'S' : e < B - .006 ? 'M' : e <= C + .008 ? 'L' : e < E - .008 ? 'B' : 'G'; }
  function want() { var z = st(); return z === 'S' ? {S: N, G: 0} : z === 'L' ? {S: 0, G: 0} : z === 'G' ? {S: 0, G: N} : {S: Math.round(N * Math.max(0, Math.min(1, (B - e) / (B - A)))), G: Math.round(N * Math.max(0, Math.min(1, (e - C) / (E - C))))}; }
  function eyeSites() { if (room.eyes) return room.eyes; var s = room.sites, best = null, t = 0; if (room === ROOMS.key) return [8, 9]; s.forEach(function (p) { t += p[0] / N; }); var ys = s.map(function (p) { return p[1]; }).sort(function (a, b) { return a - b; }), y0 = ys[14]; s.forEach(function (p, a) { s.forEach(function (q, b) { var d = q[0] - p[0]; if (d < 28 || d > 36 || Math.abs(p[1] - q[1]) > 5) return; var c = Math.abs((p[0] + q[0]) / 2 - t) + Math.abs(p[1] - y0) * 2; if (!best || c < best[2]) best = [a, b, c]; }); }); return (room.eyes = best ? best.slice(0, 2) : [0, 1]); }
  /* put Mo at home in the state that e says */
  function place() {
    var w = want(), ey = eyeSites(), free = []; S.gate = true; S.mould = true; S.pour = false; S.off = [0, 0]; S.coil = false; S.body = null; S.draw = false; S.lid = room.lid ? room.lid[0] + (room.lid[1] - room.lid[0]) * w.G / N : 0; S.sink = false;
    room.sites.forEach(function (p, k) { if (ey.indexOf(k) < 0) free.push(k); }); ps[0].k = ey[0]; ps[1].k = ey[1]; for (i = 2; i < N; i++) ps[i].k = free[i - 2];
    ps.forEach(function (p, j) { var q = room.sites[p.k]; p.x = q[0]; p.y = q[1]; p.vx = p.vy = 0; p.s = p.k < w.S ? 0 : 1; }); if (w.S && w.S < N) ps.forEach(function (p) { p.s = p.k < w.S ? 0 : 1; });
    if (w.G) ps.slice().reverse().slice(0, w.G).forEach(function (p) { toGas(p); if (w.G === N) { var b = room.box || {drain: [70, 370, 14, 96], maze: [14, 320, 14, 100], lift: [96, 324, S.lid + 12, 356], chimney: [12, 254, 244, 360]}[rd.room] || [20, 420, 20, 200]; p.x = b[0] + g.rng() * (b[1] - b[0]); p.y = b[2] + g.rng() * (b[3] - b[2]); } });
    for (var z = 0; z < 60; z++) if (w.S < N) step(1 / 240);
  }
  function toGas(p) { p.s = 2; var a = -Math.PI * (.15 + .7 * Math.random()); p.vx = Math.cos(a) * 200; p.vy = Math.sin(a) * 200; }
  function shift() {
    var w = want(), nS = 0, nG = 0, j, p, q, b, bd; ps.forEach(function (p) { if (p.s === 0) nS++; else if (p.s === 2) nG++; });
    for (j = 0; nS > w.S && j < 3; j++) { b = null; ps.forEach(function (p) { if (p.s === 0 && (!b || p.k > b.k)) b = p; }); b.s = 1; nS--; }
    for (j = 0; nS < w.S && j < 2; j++) { // the next free place, lowest first, takes the nearest loose particle; the two eyes keep their own places
      var used = {}; ps.forEach(function (p) { if (p.s === 0) used[p.k] = 1; }); var ey = eyeSites(), k = 0; while (used[k]) k++; if (k >= N) break; q = room.sites[k]; b = null; bd = 1e9; var own = ey.indexOf(k);
      ps.forEach(function (p) { if (p.s !== 1 || (own >= 0 ? p.i !== own : p.i < 2)) return; var d = Math.hypot(p.x - q[0], p.y - q[1]); if (d < bd) { bd = d; b = p; } }); if (!b) break; b.s = 0; b.k = k; nS++;
    }
    for (j = 0; nG < w.G && j < 2 && !S.coil; j++) { b = null; ps.forEach(function (p) { if (p.s === 1 && (!b || (p.y + 40 * Math.sin(p.a * 7) + (p.i < 2 ? 60 : 0)) < (b.y + 40 * Math.sin(b.a * 7) + (b.i < 2 ? 60 : 0)))) b = p; }); if (!b) break; toGas(b); nG++; }
    var cold = S.coil || S.sink; if (S.draw) ps.forEach(function (p) { if (p.s === 1 && p.x < 264) { toGas(p); nG++; } }); var  wantG = S.coil ? 0 : w.G;
    for (j = 0; nG > wantG && j < 2; j++) { b = null; ps.forEach(function (p) { if (p.s !== 2 || cold && !(p.x > 298 && p.y < 60)) return; if (!b || (cold ? p.y < b.y : p.y > b.y)) b = p; }); if (!b) break; b.s = 1; b.vx *= .1; b.vy *= .1; nG--; }
    S.wait = nG - wantG > 3; S.nG = nG; S.nS = nS;
  }
  function hitWall(p, w, soft) {
    var dx = w[2] - w[0], dy = w[3] - w[1], t = Math.max(0, Math.min(1, ((p.x - w[0]) * dx + (p.y - w[1]) * dy) / (dx * dx + dy * dy))), nx = p.x - w[0] - t * dx, ny = p.y - w[1] - t * dy, d = Math.hypot(nx, ny), m = R + 5; if (d >= m || !d) return;
    nx /= d; ny /= d; p.x += nx * (m - d); p.y += ny * (m - d); var v = p.vx * nx + p.vy * ny; if (v < 0) { v *= p.s === 2 ? 2 : 1.1; p.vx -= v * nx; p.vy -= v * ny; }
  }
  function step(dt) {
    var i, a, b, dx, dy, d, f, j, ax, ay, warm = Math.max(0, Math.min(1, (e - B) / (C - B))); clock += dt;
    for (i = 0; i < N; i++) { ps[i].ax = 0; ps[i].ay = 0; ps[i].c = 0; }
    for (i = 0; i < N; i++) for (a = ps[i], j = i + 1; j < N; j++) {
      b = ps[j]; if (a.s === 0 && b.s === 0) continue; dx = b.x - a.x; dy = b.y - a.y; d = dx * dx + dy * dy; if (d > 676 || !d) continue; d = Math.sqrt(d); a.c++; b.c++;
      if (d < D) { f = -5200 * (D - d); if (a.s < 2 && b.s < 2) f += 9 * ((b.vx - a.vx) * dx + (b.vy - a.vy) * dy) / d; } else if (a.s < 2 && b.s < 2) f = (S.pour ? 90 : 330) * Math.sin(Math.PI * (d - D) / 10); else continue;
      dx *= f / d; dy *= f / d; a.ax += dx; a.ay += dy; b.ax -= dx; b.ay -= dy;
    }
    ps.forEach(function (p) {
      if (p.s === 0) { // vibrates about its own fixed place, more when warmer
        var q = room.sites[p.k], am = .7 + 1.5 * Math.min(1, e / A), tx = q[0] + S.off[0] + am * Math.sin(clock * p.w + p.a), ty = q[1] + S.off[1] + am * Math.sin(clock * p.w * 1.13 + p.b);
        d = Math.min(1, dt * 14); p.x += (tx - p.x) * d; p.y += (ty - p.y) * d; p.vx = p.vy = 0; return;
      }
      ax = p.ax; ay = p.ay;
      if (p.s === 1) {
        ay += 430; if (S.pour) ax += p.y < 150 ? 300 : p.y < 222 ? -300 : p.y < 286 ? 300 : 0; f = 34 + 26 * warm; var c = 1.6; ax += (Math.random() - .5) * f * Math.sqrt(24 * c / dt) - c * p.vx; ay += (Math.random() - .5) * f * Math.sqrt(24 * c / dt) - c * p.vy;
        if (room.home && S.gate && S.mould) { if (p.x < room.home[0]) ax += 500; else if (p.x > room.home[1]) ax -= 500; }
        if (rd.room === 'key' && S.mould) { var m = 1e9, z = null; room.sites.forEach(function (q) { var h = (q[0] - p.x) * (q[0] - p.x) + (q[1] - p.y) * (q[1] - p.y); if (h < m) { m = h; z = q; } }); m = Math.sqrt(m); if (m > 7) { f = Math.min(9000, 1400 * (m - 7)); ax += (z[0] - p.x) / m * f; ay += (z[1] - p.y) / m * f; p.vx *= .97; p.vy *= .97; } ax += (Math.random() - .5) * 2400; }
        if (p.i < 2 && !S.free) { b = ps[1 - p.i]; if (b.s === 1) { dx = b.x - p.x; dy = b.y - p.y; d = Math.hypot(dx, dy) || 1; f = 7 * (Math.min(d, 90) - 31); ax += dx / d * f; ay += dy * 7 - 260; } }
      } else {
        if (p.c > 2) ay -= 1100;
        if (S.draw) { if (p.y > 226 && p.x < 262) { ax += (231 - p.x) * 14; ay -= Math.abs(231 - p.x) < 30 ? 1500 : 200; } else if (p.x < 262 && p.y > 50) { ax += (231 - p.x) * 20; ay -= 900; } else if (p.x < 290) ax += 1300; else ay -= 700; }
      }
      p.vx += ax * dt; p.vy += ay * dt; d = Math.hypot(p.vx, p.vy) || 1;
      if (p.s === 2) { f = 205 + 60 * Math.max(0, (e - E) / (1 - E)); f = 1 + (f / d - 1) * Math.min(1, dt * 12); p.vx *= f; p.vy *= f; } else if (d > 420) { p.vx *= 420 / d; p.vy *= 420 / d; }
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (!(p.s === 1 && rd.room === 'key' && S.mould)) { room.walls.forEach(function (w) { hitWall(p, w); }); if (room.gate && S.gate) hitWall(p, room.gate); }
      if (rd.room === 'key' && p.x > 324 && p.x < 340) { p.x = 324; p.vx = -Math.abs(p.vx); }
      if (room.lid && p.x > 86 && p.x < 334 && p.y < S.lid + 14) { p.y = S.lid + 14; if (p.vy < 0) p.vy *= -1; }
      if (S.body) { dx = p.x - S.body[0]; dy = p.y - S.body[1]; d = Math.hypot(dx, dy) || 1; if (d < 36) { p.x += dx / d * (36 - d); p.y += dy / d * (36 - d); p.vx += dx / d * 30; p.vy += dy / d * 30; } }
      if (p.x < R + 2) { p.x = R + 2; p.vx = Math.abs(p.vx); } if (p.x > 438 - R) { p.x = 438 - R; p.vx = -Math.abs(p.vx); } if (p.y < R + 2) { p.y = R + 2; p.vy = Math.abs(p.vy); } if (p.y > 398 - R) { p.y = 398 - R; p.vy = -Math.abs(p.vy) * .2; }
    });
  }
  /* ── drawing ── */
  function scene() {
    var H = g.H, c = room.sky, night = rd.room === 'key' || rd.room === 'chimney', s = '<rect x="-600" y="-600" width="' + (W + 1200) + '" height="' + (H + 1200) + '" fill="' + c[0] + '"/>';
    s += (rd.room === 'bridge' ? '' : CI(wide ? 64 : 380, wide ? 84 : 40, wide ? 40 : 24, night ? '#FFF6D2' : '#FBE27D')) + (night ? P('M20 180l4 9 9 4-9 4-4 9-4-9-9-4 9-4zM700 40l4 9 9 4-9 4-4 9-4-9-9-4 9-4zM-120 90l4 9 9 4-9 4-4 9-4-9-9-4 9-4zM1290 120l4 9 9 4-9 4-4 9-4-9-9-4 9-4z', '#FBE27D', 2.4) : P('M-150 130q-16-26 14-34 8-30 40-20 30-14 40 16 30 6 14 38zM1230 90q-16-26 14-34 8-30 40-20 30-14 40 16 30 6 14 38z', '#fff'));
    s += P('M-600 ' + (H - 190) + 'q200-90 420-20t340-60 380 40 420-50 640 60v700H-600z', c[1]) + P('M-600 ' + (H - 74) + 'q260-60 520-6t480-30 460 20 940-24v700H-600z', c[2]);
    for (var k = 0; k < 6; k++) { var x = [-250, -90, 60, 690, 1240, 1400][k], y = H - 60 + (k % 2) * 22; if (rd.room === 'bridge') s += P('M' + x + ' ' + y + 'v-70q0-14 14-14t14 14v70zM' + x + ' ' + (y - 34) + 'h-10q-8 0-8-10v-12', '#8FCB9F'); else if (rd.room === 'chimney') s += P('M' + (x - 34) + ' ' + y + 'v-60l34-32 34 32v60z', ['#F3A69C', '#FBE27D', '#99D6D1'][k % 3]) + RT(x - 10, y - 46, 20, 24, '#FFF6D2', 3); else s += fern(x, y, 1.2 + (k % 3) * .3, ['#8FCB9F', '#ADDCB9', '#99D6D1'][k % 3]); }
    s += '<g transform="translate(' + RX + ' ' + RY + ') scale(' + K + ')">' + P('M30 400v18M410 400v18', '', 12) + '<clipPath id="stsc"><rect width="440" height="400" rx="16"/></clipPath><g clip-path="url(#stsc)"><rect width="440" height="400" fill="' + room.in + '"/>' + room.back;
    s += '<g class="hot">' + [-60, -30, 0, 30, 60].map(function (d, j) { return '<g class="fl" style="animation-delay:-' + j * .13 + 's">' + '<path d="M' + (room.hx + d) + ' ' + (room.hy + 22) + 'c-14-2-15-16-5-28 2 6 6 7 6 2 0-6 2-10 6-14 2 12 12 16 11 28-1 8-8 12-18 12z" fill="#F6AC80" stroke="' + INK + '" stroke-width="2.6" stroke-linejoin="round"/></g>'; }).join('') + '</g><g class="ice">' + [-64, -22, 22, 64].map(function (d) { var x = room.hx + d, y = room.hy + 10; return '<path d="M' + x + ' ' + (y - 11) + 'v22M' + (x - 10) + ' ' + (y - 5.5) + 'l20 11M' + (x + 10) + ' ' + (y - 5.5) + 'l-20 11" stroke="#1A5E98" stroke-width="4" stroke-linecap="round"/>'; }).join('') + '</g>';
    s += '<g fill="none" stroke-linecap="round" stroke-linejoin="round">' + [[INK, 11], ['#FFF6D2', 4.5]].map(function (q) { return '<path d="' + (rd.room === 'bridge' || rd.room === 'key' ? '' : room.walls.map(function (w) { return 'M' + w[0] + ' ' + w[1] + 'L' + w[2] + ' ' + w[3]; }).join('')) + '" stroke="' + q[0] + '" stroke-width="' + q[1] + '"/>'; }).join('') + (room.gate ? '<g class="gate"><path d="M' + room.gate[0] + ' ' + room.gate[1] + 'L' + room.gate[2] + ' ' + room.gate[3] + '" stroke="' + INK + '" stroke-width="12"/><path d="M' + room.gate[0] + ' ' + room.gate[1] + 'L' + room.gate[2] + ' ' + room.gate[3] + '" stroke="#F3A69C" stroke-width="5.5"/></g>' : '') + '</g></g></g>';
    sv.innerHTML = s;
    var f = '<g transform="translate(' + RX + ' ' + RY + ') scale(' + K + ')"><clipPath id="stsd"><rect width="440" height="400" rx="16"/></clipPath><g clip-path="url(#stsd)">';
    if (rd.room === 'key') f += '<g class="door">' + P('M340 390V150q0-52 50-52t50 52v240z', '#CDB6F1') + P('M372 390V108M408 390V104', '', 2.6) + RT(336, 150, 44, 58, '#FBE27D', 8) + CI(349, 176, 7, INK, 0) + P('M349 176v14', '', 6) + '</g>';
    if (rd.room === 'bridge') f += cre('pim', {tone: 'pink', body: 'blob', top: 'bunny', eyes: 2, mood: 'happy'}, 70, 170, .6, 'pim');
    if (room.lid) f += '<g class="lid">' + RT(90, -9, 240, 14, '#F6AC80', 5) + '</g>' + cre('pim', {tone: 'pink', body: 'blob', top: 'bunny', eyes: 2, mood: 'happy'}, 180, 0, .56, 'pim');
    if (rd.room === 'maze') f += '';
    f += '</g>' + '<rect width="440" height="400" rx="16" fill="none" stroke="' + INK + '" stroke-width="7"/><path d="M14 60V26q0-12 12-12h34" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".9"/></g>';
    sf.innerHTML = f; heatArt(); if (room.lid) { S.pim = null; }
  }
  function q(s) { return sf.querySelector(s) || sv.querySelector(s); }
  function heatArt() { var h = sv.querySelector('.hot'), c = sv.querySelector('.ice'); if (h) { h.style.display = mode > 0 ? '' : 'none'; c.style.display = mode < 0 ? '' : 'none'; } }
  function paint() {
    var t = L.tones[sub.tone]; cx.clearRect(-600, -600, W + 1200, g.H + 1200); cx.save(); cx.translate(RX, RY); cx.scale(K, K); cx.lineWidth = 2.3; cx.strokeStyle = INK;
    ps.forEach(function (p) { if (p.i < 2) return; cx.beginPath(); cx.arc(p.x, p.y, R - .9, 0, 6.29); cx.fillStyle = t.wash; cx.fill(); cx.stroke(); cx.beginPath(); cx.arc(p.x - 2.6, p.y - 2.8, 1.8, 0, 6.29); cx.fillStyle = '#fff'; cx.fill(); });
    var a = ps[0], b = ps[1]; if (a.x > b.x) { a = ps[1]; b = ps[0]; } var d = Math.hypot(a.x - b.x, a.y - b.y), z = a.s === 2;
    if (d < 66) { var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 + 11; cx.lineWidth = 3; cx.lineCap = 'round'; cx.beginPath(); if (a.s === 0) { cx.lineWidth = 2.6; cx.rect(mx - 9, my - 4, 18, 8); cx.fillStyle = '#fff'; cx.fill(); cx.moveTo(mx - 3, my - 4); cx.lineTo(mx - 3, my + 4); cx.moveTo(mx + 3, my - 4); cx.lineTo(mx + 3, my + 4); cx.moveTo(mx - 9, my); cx.lineTo(mx + 9, my); cx.stroke(); } else { cx.arc(mx, my - 3, 8, .25, 2.9); cx.closePath(); cx.fillStyle = '#A92B1E'; cx.fill(); cx.stroke(); } cx.fillStyle = 'rgba(240,113,159,.7)'; [a.x - 5, b.x + 5].forEach(function (x) { cx.beginPath(); cx.ellipse(x, my, 5, 3.2, 0, 0, 6.29); cx.fill(); }); }
    [a, b].forEach(function (p) { cx.lineWidth = 2.3; cx.beginPath(); cx.arc(p.x, p.y, R - .9, 0, 6.29); cx.fillStyle = '#fff'; cx.fill(); cx.stroke(); var l = Math.hypot(p.vx, p.vy) || 1, k = z ? 2.4 : 1.2; cx.beginPath(); cx.arc(p.x + p.vx / l * k + (p === a ? .8 : -.8), p.y + p.vy / l * k + .6, z ? 2.6 : 3.8, 0, 6.29); cx.fillStyle = INK; cx.fill(); });
    cx.restore();
    if (room.lid) { var y = S.lid; q('.lid').setAttribute('transform', 'translate(0 ' + y + ')'); if (!S.pim) q('.pim').setAttribute('transform', 'translate(180 ' + (y - 71) + ')'); }
  }
  /* time for scenes: stops with the game, and the test robot can run it faster */
  function tw(ms, fn) { return new Promise(function (res) { var t = 0, off = g.loop(function (dt) { t += dt * fast * 1000; var k = Math.min(1, t / ms); if (fn) fn(k); if (k >= 1) { off(); res(); } }); }); }
  function until(f, max) { return new Promise(function (res) { var t = 0, off = g.loop(function (dt) { t += dt * fast; if (f() || t > max) { off(); res(); } }); }); }
  function count(f) { return ps.filter(f).length; }
  function xy(x, y) { return [RX + x * K, RY + y * K]; }

  g.loop(function (dt) {
    if (!room) return; var k, sdt = dt * fast;
    for (var z = 0; z < fast; z++) {
      if (!S.wait) { if (goalE != null) { var sg = goalE > e ? 1 : -1; e += sg * S.rate * dt; if ((goalE - e) * sg <= 0) { e = goalE; goalE = null; mode = 0; heatArt(); } } else if (mode) { var low = S.sink ? .44 : 0; e = Math.max(low, Math.min(1, e + mode * .085 * dt)); if (e === low || e === 1) { mode = 0; heatArt(); keys(); } } }
      shift(); if (room.lid) { var ty = room.lid[0] + (room.lid[1] - room.lid[0]) * S.nG / N; S.lid += Math.max(-150 * dt, Math.min(150 * dt, (ty - S.lid) * dt * 5)); }
      k = Math.max(1, Math.round(dt * 240)); for (var j = 0; j < k; j++) step(dt / k);
    }
    paint(); S.t = (S.t || 0) + sdt; if (S.rec) { S.ht += sdt; } if (S.t > .08) { S.t = 0; if (S.rec) hist.push([S.ht, tempOf(e)]); live(); }
  });

  /* ── the panel ── */
  function line(t, set) { // the thermometer: a number line with Mo's temperature, and in silver a handle to set the oven
    var stp = nice((hi - lo) / 4), s = '', v = Math.ceil(lo / stp) * stp; for (; v <= hi; v += stp) { var x = (v - lo) / (hi - lo) * 100; if (x > 3 && x < 97) s += '<i style="left:' + x + '%"><b></b>' + L.num(v) + '</i>'; }
    return '<div class="sts-th"><div class="sts-tube"><span class="fill"></span></div><div class="sts-tick">' + s + '</div>' + ['mp', 'bp'].map(function (k) { return '<u class="pin ' + k + '" style="left:' + (sub[k] - lo) / (hi - lo) * 100 + '%"' + (lv === 'bronze' ? '' : ' hidden') + '>' + (k === 'mp' ? 'melts' : 'boils') + '</u>'; }).join('') + (set != null ? '<input type="range" class="sts-r" aria-label="Oven temperature in degrees Celsius" min="' + lo + '" max="' + hi + '" step="' + rd.stp + '" value="' + set + '">' : '') + '</div>';
  }
  function nice(x) { var p = Math.pow(10, Math.floor(Math.log10(x))), m = x / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; }
  function card(s) { return '<div class="sts-card" style="--c:' + L.tones[s.tone].wash + '"><span class="sts-dot"></span><b>' + (s.name === 'water' ? 'Mo is water' : up(s.name)) + '</b><span>melts <strong>' + deg(s.mp) + '</strong></span><span>boils <strong>' + deg(s.bp) + '</strong></span></div>'; }
  function chart() { return '<svg class="sts-ch" viewBox="0 0 440 ' + (wide ? 190 : 84) + '" role="img" aria-label="Live graph of temperature against time"></svg>'; }
  var FL = '<svg viewBox="0 0 40 44"><path d="M20 41C8 40 3 30 8 20c2 5 6 6 7 2 0-9 2-14 8-20 1 11 12 16 11 27-1 8-6 12-14 12z" fill="#F6AC80" stroke="#1F2A2E" stroke-width="3" stroke-linejoin="round"/><path d="M20 38c-5 0-7-6-3-11 2-3 4-4 4-7 5 5 7 9 6 12-1 4-4 6-7 6z" fill="#FBE27D"/></svg>', SN = '<svg viewBox="0 0 40 44"><path d="M20 5v34M5 13l30 18M35 13L5 31M20 11l-5-5M20 11l5-5M20 33l-5 5M20 33l5 5" stroke="#1A5E98" stroke-width="3.6" stroke-linecap="round" fill="none"/></svg>';
  function panel() {
    var s = '';
    if (rd.kind === 'free') s = card(sub) + '<div class="sts-big"><b class="now"></b><span class="cnt"><i></i>' + N + ' particles</span></div>' + line() + '<p class="sts-note"></p><div class="sts-hc"><button type="button" class="llg-key hh" data-m="1">' + FL + 'Heat</button><button type="button" class="llg-key cc" data-m="-1">' + SN + 'Cool</button></div><button type="button" class="llg-key llg-key--main sts-go" data-go></button>';
    else if (rd.kind === 'set') s = card(sub) + '<div class="sts-big"><span>Oven</span><b class="set">' + deg(rd.set) + '</b><button type="button" class="llg-key sts-st" data-d="-1" aria-label="Colder">' + M + '</button><button type="button" class="llg-key sts-st" data-d="1" aria-label="Hotter">+</button></div>' + line(0, rd.set) + chart() + '<button type="button" class="llg-key llg-key--main sts-go" data-go>Start the oven</button>';
    else if (rd.kind === 'pick') s = '<div class="sts-big"><span>The oven is fixed at</span><b>' + deg(rd.T) + '</b></div><div class="sts-pk">' + rd.opts.map(pk).join('') + '</div>' + line() + chart() + '<button type="button" class="llg-key llg-key--main sts-go" data-go>Start the oven</button>';
    else s = '<div class="sts-lim">Machine: <b>' + deg(lo) + '</b> to <b>' + deg(hi) + '</b></div><div class="sts-pk">' + rd.opts.map(pk).join('') + '</div><div class="sts-plan">' + rd.rooms.map(function (r, j) { return '<label class="sts-row" data-j="' + j + '"><em>' + (j + 1) + '</em><span>' + ROOMS[r].short + '</span><input type="range" class="sts-r" data-j="' + j + '" min="' + lo + '" max="' + hi + '" step="' + rd.stp + '" value="' + rd.sets[j] + '" aria-label="Temperature for room ' + (j + 1) + '"><b>' + deg(rd.sets[j]) + '</b></label>'; }).join('') + '</div>' + chart() + '<button type="button" class="llg-key llg-key--main sts-go" data-go>Run the plan</button>';
    pn.innerHTML = s; pn.className = 'sts-p ' + rd.kind; keys(); live(); mark();
  }
  function pk(s, j) { return '<button type="button" data-pk="' + j + '" aria-pressed="' + (rd.cho === j) + '" style="--c:' + L.tones[s.tone].wash + '"><b>' + up(s.name) + '</b><span>melts ' + deg(s.mp) + '</span><span>boils ' + deg(s.bp) + '</span></button>'; }
  function keys() { pn.querySelectorAll('[data-m]').forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.m === mode); b.disabled = busy && !S.sink; }); var go = pn.querySelector('[data-go]'); if (go) { go.disabled = busy; if (rd.kind === 'free') go.textContent = room.act; } pn.querySelectorAll('.sts-r,.sts-st,[data-pk]').forEach(function (b) { b.disabled = busy; }); }
  function pins(on) { pn.querySelectorAll('.pin').forEach(function (p, j) { p.hidden = !on; p.style.left = (sub[j ? 'bp' : 'mp'] - lo) / (hi - lo) * 100 + '%'; p.classList.toggle('near', (sub.bp - sub.mp) / (hi - lo) < .17); }); }
  function live() {
    var t = tempOf(e), f = pn.querySelector('.fill'), o = pn.querySelector('.now'); if (f) f.style.width = Math.max(1, (t - lo) / (hi - lo) * 100) + '%'; if (o) o.textContent = deg(t);
    var nt = pn.querySelector('.sts-note'); if (nt) { var s = '', z = st(), lev = z === 'M' || z === 'B'; if (lev && mode) s = mode > 0 ? 'Level at ' + deg(t) + ': the energy is freeing particles, not warming them.' : 'Level at ' + deg(t) + ': particles join up and give energy out.'; else if (lev) s = 'Mo is changing state. Is Mo ready?'; else s = 'Watch how the particles move.'; if (nt.textContent !== s) nt.textContent = s; nt.classList.toggle('on', lev); }
    var c = pn.querySelector('.sts-ch'); if (c && c.offsetParent !== null || c && c.getBoundingClientRect().width) {
      var H = wide ? 190 : 84, x0 = 14, y0 = wide ? 14 : 8, h = H - y0 * 2 - (wide ? 8 : 0), T1 = Math.max(S.span || 6, hist.length ? hist[hist.length - 1][0] : 0), X = function (v) { return x0 + v / T1 * 408; }, Y = function (v) { return y0 + h - (v - lo) / (hi - lo) * h; };
      var s2 = '<path d="M' + x0 + ' ' + y0 + 'V' + (y0 + h) + 'H428" fill="none" stroke="#1F2A2E" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>';
      if (S.shown) s2 += ['mp', 'bp'].map(function (k) { var y = Y(sub[k]), rise = !hist.length || hist[0][1] <= hist[hist.length - 1][1], lf = rise === (k === 'bp'); return y < y0 || y > y0 + h ? '' : '<path d="M' + x0 + ' ' + y + 'H428" stroke="' + (k === 'mp' ? '#1A5E98' : '#A92B1E') + '" stroke-width="2" stroke-dasharray="6 6"/><text x="' + (lf ? 24 : 428) + '" y="' + (k === 'mp' && y < y0 + h - 18 ? y + 17 : y - 5) + '" text-anchor="' + (lf ? 'start' : 'end') + '" font-size="' + (wide ? 17 : 15) + '" font-weight="700" fill="' + (k === 'mp' ? '#1A5E98' : '#A92B1E') + '">' + (k === 'mp' ? 'melting ' : 'boiling ') + deg(sub[k]) + '</text>'; }).join('');
      if (!hist.length && wide) s2 += '<text x="221" y="104" text-anchor="middle" font-size="19" fill="#5C6366">Temperature against time: live when you start</text>';
      if (hist.length) { var z2 = hist[hist.length - 1]; s2 += '<path d="M' + hist.map(function (p) { return X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1); }).join('L') + '" fill="none" stroke="#1F2A2E" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/><path d="M' + hist.map(function (p) { return X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1); }).join('L') + '" fill="none" stroke="#F6AC80" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"/><circle cx="' + X(z2[0]) + '" cy="' + Y(z2[1]) + '" r="7" fill="#FBE27D" stroke="#1F2A2E" stroke-width="3"/>' + (wide ? '<text x="' + Math.max(56, Math.min(386, X(z2[0]) - 20)) + '" text-anchor="middle" y="' + (Math.abs(z2[1] - sub.bp) < (hi - lo) * .1 && Y(z2[1]) < h - 30 ? Y(z2[1]) + 26 : Math.max(20, Y(z2[1]) - 13)) + '" font-size="19" font-weight="700" fill="#1F2A2E" stroke="#fff" stroke-width="6" stroke-linejoin="round" paint-order="stroke">' + deg(z2[1]) + '</text>' : ''); }
      c.innerHTML = s2;
    }
  }
  function mark() { pn.querySelectorAll('.sts-row').forEach(function (r) { r.classList.toggle('on', +r.dataset.j === rd.at); r.classList.toggle('no', rd.err === +r.dataset.j); }); }

  /* ── rounds ── */
  function build() {
    var r = g.rng, a = [], k;
    if (lv === 'bronze') {
      var f1 = r.shuffle(['bridge', 'key']), f2 = r.shuffle(['lift', 'chimney']), rest = r.shuffle(['maze', f1[1], f2[1]]), qs = r.shuffle(['melt', 'boil', 'freeze']);
      a = ['drain', f1[0], f2[0]].concat(rest).map(function (x, j) { return {kind: 'free', room: x, from: j < 1 ? 'S' : r.pick(ROOMS[x].from)}; }); a.splice(3, 0, {kind: 'pic', q: qs[0]}); a.push({kind: 'pic', q: qs[1]}); a.forEach(function (x) { if (x.room === 'maze') x.from = 'G'; });
    } else if (lv === 'silver') {
      // five ovens to set (three need a liquid, where both points matter) and three substances to pick; no room twice in a row, no substance twice in the ovens
      var l = r.shuffle(['drain', 'maze']), so = r.shuffle(['bridge', 'key']), ga = r.shuffle(['lift', 'chimney']), rs, o, p; do { o = r.shuffle([l[0], l[1], so[0], ga[0]]); p = r.shuffle([so[1], ga[1], l[0]]); rs = [o[0], o[1], p[0], o[2], p[1], o[3], p[2], l[1]]; } while (rs.some(function (x, j) { return j && x === rs[j - 1]; }));
      var f = r.pick(['ethanol', 'mercury', 'sulfur']), used = r.shuffle(SUB.slice(1)).sort(function (x, y) { return (y.name === f) - (x.name === f); });
      a = rs.map(function (x, j) { return j === 2 || j === 4 || j === 6 ? pickRound(x) : setRound(x, used[j]); });
    } else for (k = 0; k < 4; k++) { a.push(planRound()); a.push(k % 2 ? {kind: 'ask'} : {kind: 'curve'}); }
    return a;
  }
  function span(s) { // a number line that holds all three states, with uneven ends so that the answer is not always in the middle
    var w = s.bp - s.mp, u = Math.max(30, Math.min(500, w * .5)), l = s.mp - u * (.5 + g.rng() * .9), h = s.bp + u * (.5 + g.rng() * .9), q = nice((h - l) / 20) * (w < 60 ? 1 : 1); l = Math.floor(l / q) * q; h = Math.ceil(h / q) * q; if (l < -270) l = -270; return [l, h];
  }
  function stepFor(l, h) { var d = h - l; return d < 110 ? 2 : d < 320 ? 5 : d < 900 ? 10 : 50; }
  function snap(l, h, q) { return [Math.ceil(l / q) * q, Math.floor(h / q) * q]; }
  function setRound(rm, s) { /* the oven never starts at a right answer */ var nd = ROOMS[rm].need, a = span(s), q = stepFor(a[0], a[1]); a = snap(a[0], a[1], q); return {kind: 'set', room: rm, sub: s, lo: a[0], hi: a[1], stp: q, set: a[0] + Math.round((a[1] - a[0]) / q * (nd === 'S' ? .98 : nd === 'G' ? .02 : g.rng.pick([.02, .98]))) * q}; }
  function pickRound(rm) {
    var r = g.rng, nd = ROOMS[rm].need, i, T, ok, no; for (i = 0; i < 400; i++) { T = r.pick([-200, -150, -100, -60, -50, -20, 40, 50, 80, 150, 200, 400, 600, 1000, 1200, 2000]); if (done['t' + T]) continue; ok = SUB.filter(function (s) { return stateAt(s, T) === nd; }); no = SUB.filter(function (s) { return stateAt(s, T) !== nd && Math.abs(s.mp - T) > 1 && Math.abs(s.bp - T) > 1; }); if (ok.length && no.length > 1) { var near = no.slice().sort(function (a, b) { return dist(a, T) - dist(b, T); }).slice(0, 6), o = r.shuffle([r.pick(ok)].concat(r.sample(near, 2))); done['t' + T] = 1; break; } }
    var l = Math.min(T, 20), h = Math.max(T, 20); o.forEach(function (s) { l = Math.min(l, s.mp); h = Math.max(h, s.bp); }); var pad = (h - l) * .08 + 20, q = nice((h - l) / 20); return {kind: 'pick', room: rm, T: T, opts: o, cho: null, lo: Math.max(-273, Math.floor((l - pad) / q) * q), hi: Math.ceil((h + pad) / q) * q, sub: o[0]};
  }
  function dist(s, T) { return Math.min(Math.abs(s.mp - T), Math.abs(s.bp - T)); }
  function can(s, nd, l, h, q) { for (var t = l; t <= h; t += q) if (stateAt(s, t) === nd) return true; return false; }
  function planRound() {
    var r = g.rng, by = {S: ['bridge', 'key'], L: ['drain', 'maze'], G: ['lift', 'chimney']};
    for (var i = 0; i < 600; i++) {
      var s = r.pick(SUB), w = s.bp - s.mp; if (w > 1300) continue; var a = span(s), q = stepFor(a[0], a[1]); a = snap(a[0], a[1], q); var rooms = r.shuffle(['S', 'L', 'G']).map(function (n) { return r.pick(by[n]); });
      if (!['S', 'L', 'G'].every(function (n) { return can(s, n, a[0], a[1], q); })) continue; var no = SUB.filter(function (o) { return o !== s && !['S', 'L', 'G'].every(function (n) { return can(o, n, a[0], a[1], q); }) && dist(o, (s.mp + s.bp) / 2) < 900; }); if (no.length < 2 || done[s.name]) continue; done[s.name] = 1;
      return {kind: 'plan', rooms: rooms, room: rooms[0], ans: s, opts: r.shuffle([s].concat(r.sample(no, 2))), cho: null, sub: s, lo: a[0], hi: a[1], stp: q, sets: [0, 1, 2].map(function () { return a[0] + Math.round((a[1] - a[0]) / q / 2) * q; }), at: 0};
    }
  }
  var done = {};
  function next() {
    if (n >= plan.length) return g.end({line: lv === 'gold' ? 'You planned routes with real melting and boiling points.' : 'Mo got through every room. Still ' + N + ' particles, still the same size.'});
    rd = plan[n]; g.dots(n, plan.length, bad); slips = 0; busy = true; S.shown = false; hist = []; S.rec = false; mode = 0; goalE = null; S.span = 6;
    if (rd.kind === 'pic') return picture(); if (rd.kind === 'ask') return explain(); if (rd.kind === 'curve') return curve();
    enter(rd.room); sub = rd.sub || SUB[0]; lo = rd.kind === 'free' ? -20 : rd.lo; hi = rd.kind === 'free' ? 120 : rd.hi;
    if (rd.kind === 'free') e = rd.from === 'S' ? .02 : rd.from === 'L' ? .4 : .96; else { if (rd.kind === 'plan') sub = {name: 'Mo', mp: lo + (hi - lo) * .3, bp: lo + (hi - lo) * .7, tone: 'blue'}; e = rd.kind === 'plan' ? .4 : rd.kind === 'pick' ? .4 : eOf(rd.set); }
    place(); scene(); busy = false; panel(); ask();
  }
  function enter(id) { rd.room = id; room = ROOMS[id]; g.sfx('whoosh'); }
  function ask() { g.say(rd.kind === 'plan' ? 'Pick a substance. Set three temperatures.' : rd.kind === 'pick' ? room.ask + ' Which substance works?' : n === 0 && lv === 'bronze' ? 'Mo is ice. Heat Mo, then open the tap.' : room.ask); }
  function why(z, T) {
    var s = up(sub.name), nd = room.need, t = '';
    if (rd.kind === 'free') return room.bad[z] + ' ' + (z === 'M' || z === 'B' ? 'Wait until the change is finished.' : FACT[nd].replace('In a', 'Mo must be a ' + WORD[nd] + '. In a'));
    if (z === 'M' || z === 'B') t = deg(T) + ' is exactly the ' + (z === 'M' ? 'melting' : 'boiling') + ' point, so both states are there. Go clearly past it.';
    else if (z === 'S') t = deg(T) + ' is colder than the melting point, ' + deg(sub.mp) + ', so ' + sub.name + ' is a solid.' + (T < 0 && sub.mp < 0 ? ' Below zero, the bigger number is colder.' : '');
    else if (z === 'L') t = deg(T) + ' is between ' + deg(sub.mp) + ' and ' + deg(sub.bp) + ', so ' + sub.name + ' is a liquid.'; else t = deg(T) + ' is hotter than the boiling point, ' + deg(sub.bp) + ', so ' + sub.name + ' is a gas.';
    return t + ' ' + room.bad[z] + ' Mo must be a <b>' + WORD[nd] + '</b> here.';
  }
  /* what happens in the room when the button is pressed. Returns true when Mo gets through */
  function perform(z) {
    var good = z === room.need, id = rd.room, p, gt = q('.gate');
    if (gt) gt.style.opacity = .12; S.gate = !room.gate; g.sfx(gt ? 'pop' : 'tick');
    if (id === 'drain') return until(function () { return good && count(room.goal) >= N - 3; }, good ? 7 : 2.4).then(function () { return good; });
    if (id === 'maze') { S.pour = true; return until(function () { return good && count(room.goal) >= N - 8; }, good ? 9 : 3).then(function () { return good && tw(900, function (k) { var h = 90 * k; q('.plant').innerHTML = P('M356 296q-8-' + h * .5 + ' 0-' + h, '', 5) + (k > .4 ? P('M354 ' + (296 - h * .4) + 'q-26-2-32-20 24-2 32 20zM355 ' + (296 - h * .55) + 'q26-4 30-22-24 0-30 22z', '#8FCB9F') : '') + (k > .6 ? '<g transform="translate(356 ' + (296 - h) + ') scale(' + (k - .5) * 2 + ')">' + [0, 60, 120, 180, 240, 300].map(function (a) { return '<ellipse cx="0" cy="-17" rx="9" ry="13" transform="rotate(' + a + ')" fill="#F5B8D3" stroke="#1F2A2E" stroke-width="3"/>'; }).join('') + CI(0, 0, 9, '#FBE27D', 3) + '</g>' : ''); }).then(function () { return true; }) || false; }); }
    if (id === 'bridge') { p = q('.pim'); return tw(good ? 2300 : 1050, function (k) { var x = 70 - 36 + (good ? 300 : 140) * k; p.setAttribute('transform', 'translate(' + x + ' ' + (162 - Math.abs(Math.sin(k * (good ? 16 : 8))) * 9) + ')'); }).then(function () { if (good) return true; g.sfx('down'); S.free = true; return tw(700, function (k) { var y = 162 + 78 * k * k; p.setAttribute('transform', 'translate(174 ' + y + ') rotate(' + 16 * k + ')'); if (z !== 'G' && k > .2) S.body = [210, y + 40]; }).then(function () { return tw(700); }).then(function () { S.free = false; return false; }); }); }
    if (id === 'key') { p = q('.mould'); S.mould = false; S.free = true; return tw(350, function (k) { p.style.opacity = 1 - k; }).then(function () { if (!good) return tw(1700).then(function () { S.free = false; return false; }); S.free = false; return tw(700, function (k) { S.off = [0, -16 * Math.sin(k * Math.PI)]; }).then(function () { return tw(900, function (k) { S.off = [82 * k, 3 * k]; }); }).then(function () { g.sfx('tick'); return tw(300); }).then(function () { return tw(900, function (k) { q('.door').setAttribute('transform', 'translate(0 ' + -330 * k * k + ')'); }); }).then(function () { return true; }); }); }
    if (id === 'lift') { p = q('.pim'); S.pim = 1; var y0 = S.lid - 71; return tw(good ? 1000 : 700, function (k) { p.setAttribute('transform', 'translate(' + (180 + (good ? 166 : 70) * k) + ' ' + (y0 - (good ? 40 : 60) * Math.sin(k * Math.PI) + (good ? (47 - y0) * k : 0)) + ')'); }).then(function () { if (good) return true; g.sfx('bump'); return tw(500, function (k) { p.setAttribute('transform', 'translate(' + (250 - 70 * k) + ' ' + y0 + ')'); }).then(function () { return false; }); }); }
    /* chimney */
    if (!good) return tw(2200).then(function () { return false; });
    S.draw = true; if (rd.kind !== 'free') { S.coil = true; return until(function () { return count(function (p) { return p.s === 1 && room.goal(p); }) >= N - 5; }, 16).then(function () { return true; }); }
    return until(function () { return count(room.goal) >= 22; }, 7).then(function () { S.sink = true; g.say('Now cool Mo, to fill the jar.'); keys(); return until(function () { return count(function (p) { return p.s === 1 && room.goal(p); }) >= N - 3; }, 1e9); }).then(function () { S.sink = false; mode = 0; heatArt(); return true; });
  }
  function reset() { place(); scene(); busy = false; keys(); live(); ask(); }
  function win() { var s = xy({bridge: 380, key: 300, lift: 360, chimney: 350, drain: 220, maze: 350}[rd.room], {bridge: 180, key: 170, lift: 70, chimney: 160, drain: 300, maze: 220}[rd.room]); g.ok(s[0], s[1]); }
  function go() {
    if (busy || g.paused) return; if ((rd.kind === 'pick' || rd.kind === 'plan') && rd.cho == null) { g.say('Choose a substance first.'); g.sfx('bump'); return; }
    busy = true; keys();
    if (rd.kind === 'free') { mode = 0; heatArt(); keys(); var z = st(), from = rd.from; perform(z).then(function (ok) { if (!ok) { slips++; g.no(); return g.feedback({ok: false, title: 'Mo is ' + (z === 'M' || z === 'B' ? '' : 'a ') + WORD[z] + '.', why: why(z), next: 'Try again'}).then(reset); } win(); finish({q: room.ask.replace(/\.$/, '').replace('Mo', 'Mo the ' + {S: 'ice', L: 'water', G: 'steam'}[from]) + '. Which state must Mo be?', a: up(WORD[room.need]), why: FACT[room.need], skill: 'choosing a state'}, name(from, room.need), room.win + ' ' + FACT[room.need]); }); return; }
    if (rd.kind === 'pick') { sub = rd.opts[rd.cho]; e = eOf(20); place(); }
    if (rd.kind === 'plan') { sub = rd.opts[rd.cho]; e = eOf(rd.sets[0]); rd.at = 0; rd.err = null; enter(rd.rooms[0]); place(); scene(); mark(); pn.classList.add('run'); }
    hist = []; S.ht = 0; S.rec = true; S.shown = true; pins(true); S.span = 6; cook(0);
  }
  function cook(j) {
    var T = rd.kind === 'set' ? rd.set : rd.kind === 'pick' ? rd.T : rd.sets[j], z = stateAt(sub, T); if (rd.kind === 'set' && !rd.tried) { rd.tried = 1; }
    goalE = eOf(T); if (rd.kind === 'set' && Math.abs(goalE - e) < .3) { e = T > (lo + hi) / 2 && goalE > .3 ? .02 : goalE < .3 ? .7 : .02; place(); }
    S.rate = Math.max(.1, Math.abs(goalE - e) / 4.5); mode = goalE > e ? 1 : -1; heatArt(); g.say((Math.abs(goalE - e) < .001 ? 'Mo is already at ' : (mode > 0 ? 'Heating' : 'Cooling') + ' Mo to ') + deg(T) + '. Watch the graph.');
    until(function () { return goalE == null; }, 14).then(function () { goalE = null; mode = 0; heatArt(); return tw(700); }).then(function () { S.rec = false; return perform(z); }).then(function (ok) {
      if (!ok) { slips++; g.no(); return g.feedback({ok: false, title: up(sub.name) + ' at ' + deg(T) + ' is ' + (z === 'M' || z === 'B' ? '' : 'a ') + WORD[z] + '.', why: why(z, T) + (rd.kind === 'plan' && !can(sub, room.need, lo, hi, rd.stp) ? ' This machine cannot do that with ' + sub.name + '. Choose another substance.' : ''), next: rd.kind === 'plan' ? 'Change the plan' : 'Try again'}).then(function () { if (rd.kind === 'plan') { rd.err = j; pn.classList.remove('run'); } reset(); mark(); }); }
      win(); if (rd.kind === 'plan' && j < 2) { return tw(700).then(function () { rd.at = j + 1; mark(); enter(rd.rooms[j + 1]); place(); scene(); S.rec = true; S.span = 0; cook(j + 1); }); }
      if (rd.kind === 'plan') finish({q: up(sub.name) + ' melts at ' + deg(sub.mp) + ' and boils at ' + deg(sub.bp) + '. Give a temperature for each state between ' + deg(lo) + ' and ' + deg(hi) + '.', a: rd.rooms.map(function (r, k) { return WORD[ROOMS[r].need] + ' ' + deg(rd.sets[k]); }).join(', '), why: 'Solid is colder than the melting point. Liquid is between the two. Gas is hotter than the boiling point.', skill: 'planning a route'}, 'The whole route works!', 'With ' + sub.name + ' the machine can make all three states. Look at the graph: it is level during each change of state.');
      else finish({q: up(sub.name) + ' melts at ' + deg(sub.mp) + ' and boils at ' + deg(sub.bp) + '. Which state is it at ' + deg(T) + '?', a: up(WORD[z]), why: z === 'S' ? deg(T) + ' is colder than the melting point.' : z === 'L' ? deg(T) + ' is between the two points.' : deg(T) + ' is hotter than the boiling point.', skill: 'state from temperature'}, up(sub.name) + ' at ' + deg(T) + ' is a ' + WORD[z] + '.', (z === 'S' ? 'It is colder than ' + deg(sub.mp) + ', the melting point. ' : z === 'L' ? 'It is between ' + deg(sub.mp) + ' and ' + deg(sub.bp) + '. ' : 'It is hotter than ' + deg(sub.bp) + ', the boiling point. ') + room.win);
    });
  }
  function name(a, b) { return {SL: 'Melting: solid to liquid.', LS: 'Freezing: liquid to solid.', LG: 'Boiling: liquid to gas.', SG: 'Melting, then boiling.', GL: 'Condensing: gas to liquid.'}[a + b] || 'Mo got through!'; }
  function finish(log, title, text) { log.ok = slips === 0; if (slips) bad.push(n); g.log(log); g.wait(450).then(function () { return g.feedback({ok: true, title: title, why: text, next: n === plan.length - 1 ? 'Finish' : 'Next room'}); }).then(function () { n++; next(); }); }
  function after(ok) { if (!ok) bad.push(n); n++; next(); }

  /* bronze: which picture? every wrong one is a common idea */
  function pic(k) {
    var o = '', r = L.rng('p' + k), i, x, y, rr = /big/.test(k) ? 10.5 : 7, c = L.tones.blue.wash, S0 = [[1.06, 0], [.93, 3], [1, -2]], pts = [];
    if (k[0] === 'S') for (i = 0; i < 18; i++) pts.push([46 + (i % 6) * 15 + (Math.floor(i / 6) % 2 ? 7.5 : 0), 91 - Math.floor(i / 6) * 13]);
    if (k[0] === 'L') pts = [[16, 90], [31, 92], [46, 89], [62, 91], [77, 90], [93, 92], [108, 89], [123, 91], [140, 90], [23, 77], [39, 76], [54, 78], [70, 77], [86, 78], [101, 77], [118, 76], [133, 77], [62, 64]];
    if (k[0] === 'F' || k[0] === 'G') pts = [[18, 20], [52, 14], [88, 24], [124, 12], [142, 38], [108, 44], [70, 40], [34, 46], [14, 62], [54, 66], [90, 64], [130, 66], [22, 90], [48, 92], [76, 86], [104, 90], [136, 92], [148, 78]]; if (/few/.test(k)) pts = pts.filter(function (p, j) { return j % 3 === 0; }); if (/big/.test(k) && k[0] === 'L') pts = [[18, 87], [40, 86], [62, 88], [84, 86], [106, 87], [130, 86], [29, 68], [51, 67], [73, 69], [95, 68], [118, 67], [140, 68], [40, 49], [62, 50], [84, 50], [106, 49], [129, 48], [18, 49]]; if (k === 'Sbig') pts = pts.map(function (p, j) { return [22 + (j % 6) * 21 + (Math.floor(j / 6) % 2 ? 10 : 0), 87 - Math.floor(j / 6) * 19]; });
    pts.forEach(function (p) { o += /drop/.test(k) ? '<path d="M' + (p[0] - 8) + ' ' + (p[1] + 6) + 'c-3-6 4-5 5-11s9-4 8 1 7 4 5 10c-5 4-13 4-18 0z" fill="' + c + '" stroke="#1F2A2E" stroke-width="2.4"/>' : CI(p[0], p[1], rr, c, 2.4); });
    return '<svg class="sts-pic" viewBox="0 0 160 104"><rect x="2" y="2" width="156" height="100" rx="10" fill="#fff" stroke="#1F2A2E" stroke-width="3"/>' + o + '</svg>';
  }
  function picture() {
    var d = {melt: {q: 'Mo the ice has melted. Which picture is right?', o: [['L', 'The same particles, touching but out of order'], ['Ldrop', 'Particles do not melt. They keep their shape. Only their order and movement change.'], ['G', 'Those are far apart, like a gas. In a liquid the particles still touch.'], ['Lbig', 'Particles never grow. They only move more.']]},
      boil: {q: 'Mo has boiled in a closed box. Which picture is right?', o: [['G', 'The same particles, far apart'], ['Gbig', 'Particles never grow. The space between them grows.'], ['Gfew', 'Some particles are missing. In a closed box, none can get out.'], ['L', 'Those still touch, so that is a liquid.']]},
      freeze: {q: 'Mo the water has frozen. Which picture is right?', o: [['S', 'The same particles, close together in a pattern'], ['Sbig', 'Particles never grow or shrink. They only take fixed places.'], ['Sfew', 'Particles are missing. None are lost when a liquid freezes.'], ['L', 'Those are out of order, so that is still a liquid.']]}}[rd.q];
    g.say('Think of the particles.'); g.ask({q: d.q, a: d.o[0][1], x: rd.q === 'melt' ? 'Melting changes how particles are arranged and move, never their size or number.' : rd.q === 'boil' ? 'Boiling puts space between the particles. Their size and number stay the same.' : 'Freezing puts the same particles in fixed places.', c: 'particle pictures', opts: g.rng.shuffle(d.o.map(function (o, j) { return {t: pic(o[0]), ok: !j, why: j ? o[1] : ''}; }))}, {head: 'Particle check'}).then(function (r) { after(r.ok); });
  }
  var ASKS = null;
  function explain() {
    ASKS = ASKS || g.rng.shuffle([
      ['Mo is boiling and the oven is still on. Why does the temperature stay level?', 'The energy pulls the particles apart', [['The oven has stopped giving energy', 'The oven gives energy all the time.'], ['The particles slow down as they boil', 'Level temperature means the same average speed, not slower.'], ['The energy makes the particles grow bigger', 'Particles never grow.']], 'The energy goes into pulling particles away from each other. They get faster again when all of Mo is gas.'],
      ['A sealed metal tank is full of gas. You heat it. What happens to the pressure?', 'It rises: harder and more frequent hits', [['It rises: the particles get bigger', 'The size of a particle never changes. Think about how they move.'], ['It stays the same: no particles are added', 'The number is the same, but each particle is faster now.'], ['It falls: the particles move further apart', 'The tank has a fixed size, so they cannot move further apart.']], 'Hot particles are faster, so they hit the walls harder and more often.'],
      ['Gas lifts the lid with Pim on it. What pushes the lid up?', 'Particles hitting the lid', [['Particles that swell as they get hot', 'Particles never swell. The space between them grows.'], ['Air between the particles', 'There is nothing between the particles of a gas.'], ['Particles stacked up to reach the lid', 'Gas particles are far apart. They do not stack.']], 'Many tiny hits every second make a steady push. That is gas pressure.'],
      ['Gas turns to liquid on a cold coil. Where does the energy go?', 'From Mo to the coil', [['From the coil to Mo', 'Heat moves from hot to cold, and the coil is colder.'], ['Nowhere, because no energy moves', 'The coil warms up, so energy must have moved.'], ['It is used up and gone', 'Energy is never used up. It moves to another place.']], 'Condensing and freezing give energy out. Melting and boiling take energy in.'],
      ['You squeeze a gas into half the space at the same temperature. What happens to the pressure?', 'It rises: more hits each second', [['It stays the same: same number of particles', 'The number is the same, but the walls are closer, so there are more hits.'], ['It rises: each particle gets heavier', 'The mass of a particle does not change.'], ['It falls: the particles have less room to speed up', 'At the same temperature the average speed is the same.']], 'The particles have less space, so they hit the walls more often.'],
      ['40 g of ice melts in a closed jar. What is the mass of the water?', '40 g', [['A little under 40 g', 'No particle left the jar, so no mass is lost.'], ['A little over 40 g', 'No particle came in, so no mass is gained.'], ['It depends on the shape of the jar', 'Shape does not change the number of particles.']], 'The same particles are still there, so the mass is the same.'],
      ['What is inside the bubbles when water boils?', 'Water particles, far apart', [['Air from between the particles', 'There is no air between particles. The bubbles are water as a gas.'], ['Nothing: the bubbles are empty', 'Something must push the water aside. It is water as a gas.'], ['Hydrogen and oxygen, split from the water', 'Boiling does not split a water particle. It only moves them apart.']], 'Boiling changes liquid water into water as a gas, also under the surface.']
    ]);
    var k = ASKS.pop(); g.say('Explain it with particles.'); g.ask({q: k[0], a: k[1], x: k[3], c: 'energy and pressure', opts: g.rng.shuffle([{t: k[1], ok: true}].concat(k[2].map(function (w) { return {t: w[0], ok: false, why: w[1]}; })))}, {head: 'Energy and pressure', always: true}).then(function (r) { after(r.ok); });
  }
  /* gold: touch the right part of a heating curve */
  var CQ = null, SEG = ['all solid and warming up', 'melting: part solid, part liquid', 'all liquid and warming up', 'boiling: part liquid, part gas', 'all gas and warming up'], SN2 = ['The first slope', 'The first level part', 'The middle slope', 'The second level part', 'The last slope'];
  function curve() {
    CQ = CQ || g.rng.shuffle([['Touch the part where energy frees particles from their fixed places.', 1], ['Touch the part where particles slide past each other, faster and faster.', 2], ['Touch the part where energy pulls particles far apart.', 3], ['Touch the part where particles vibrate more and more in fixed places.', 0], ['Touch the part where particles fly far apart, faster and faster.', 4]]);
    var k = CQ.pop(), w = L.h('div', 'llg-askwrap'), X = [50, 130, 280, 420, 660, 750], Y = [250, 190, 190, 90, 90, 40], s = '', first = true; g.say('Read the heating curve.');
    for (var j = 0; j < 5; j++) s += '<g class="sts-sg" data-j="' + j + '" role="button" tabindex="0" aria-label="' + SN2[j] + '"><path d="M' + X[j] + ' ' + Y[j] + 'L' + X[j + 1] + ' ' + Y[j + 1] + '" stroke="transparent" stroke-width="64"/><path d="M' + X[j] + ' ' + Y[j] + 'L' + X[j + 1] + ' ' + Y[j + 1] + '" stroke="#1F2A2E" stroke-width="17" stroke-linecap="round"/><path class="c" d="M' + X[j] + ' ' + Y[j] + 'L' + X[j + 1] + ' ' + Y[j + 1] + '" stroke-width="10" stroke-linecap="round"/></g>';
    w.innerHTML = '<div class="llg-ask"><div class="llg-ask-h">Heating curve</div><p class="llg-ask-q">' + k[0] + '</p><svg class="sts-cv" viewBox="0 0 800 310" fill="none"><path d="M34 20v256h740" stroke="#1F2A2E" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><text x="46" y="26" font-size="' + (wide ? 21 : 34) + '" fill="#1F2A2E">temperature</text><text x="774" y="' + (wide ? 302 : 308) + '" text-anchor="end" font-size="' + (wide ? 21 : 34) + '" fill="#1F2A2E">time, with the oven on</text>' + s + '</svg></div>'; g.el.appendChild(w); busy = false;
    S.cur = function (j) {
      if (busy || g.paused) return; busy = true; var el = w.querySelector('[data-j="' + j + '"]'), ok = j === k[1]; el.classList.add(ok ? 'ok' : 'no'); g.sfx(ok ? 'ok' : 'no'); if (first) g.log({ok: ok, q: 'On a heating curve: ' + k[0].replace('Touch', 'find').replace(/\.$/, '?'), a: SN2[k[1]], why: 'There Mo is ' + SEG[k[1]] + '.', skill: 'heating curve'});
      if (!ok) first = false;
      g.feedback({ok: ok, title: ok ? SN2[j] + '.' : 'Here Mo is ' + SEG[j] + '.', why: ok ? 'Here Mo is ' + SEG[j] + '.' + (j % 2 ? ' The energy goes into separating particles, so the temperature does not rise.' : ' The energy makes the particles move faster, so the temperature rises.') : j % 2 ? 'The line is level, so the particles are not getting faster. The energy is separating them.' : 'The line goes up, so the particles are moving faster. They are not changing state.', next: ok ? 'Next' : 'Try again'}).then(function () { busy = false; if (ok) { S.cur = null; w.remove(); after(first); } else el.classList.remove('no'); });
    };
    S.ans = k[1]; g.on(w, 'click', function (ev) { var t = ev.target.closest('.sts-sg'); if (t) S.cur && S.cur(+t.dataset.j); }); g.on(w, 'keydown', function (ev) { var t = ev.target.closest('.sts-sg'); if (t && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); S.cur && S.cur(+t.dataset.j); } });
  }

  /* ── hands ── */
  function heat(m) { if (g.paused || busy && !S.sink || rd.kind !== 'free') return; if (S.sink && m > 0) { g.say('The coil is cold. Cool Mo to make a liquid.'); return; } mode = mode === m ? 0 : m; g.sfx('tick'); heatArt(); keys(); }
  function setT(j, v) { if (busy || g.paused) return; v = Math.max(lo, Math.min(hi, v)); if (rd.kind === 'set') { rd.set = v; pn.querySelector('.set').textContent = deg(v); pn.querySelector('.sts-r').value = v; } else { rd.sets[j] = v; var r = pn.querySelector('.sts-row[data-j="' + j + '"]'); r.querySelector('b').textContent = deg(v); r.querySelector('input').value = v; if (rd.err === j) { rd.err = null; mark(); } } }
  function choose(j) { if (busy || g.paused || !rd.opts || !rd.opts[j]) return; rd.cho = j; pn.querySelectorAll('[data-pk]').forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.pk === j); }); g.sfx('pop'); var t = sub; sub = Object.assign({}, t, {tone: rd.opts[j].tone}); }
  g.on(pn, 'click', function (ev) { var b = ev.target.closest('button'); if (!b) return; var d = b.dataset; if (d.m) heat(+d.m); else if (d.d) setT(0, rd.set + +d.d * rd.stp); else if (d.pk) choose(+d.pk); else if ('go' in d) go(); });
  g.on(pn, 'input', function (ev) { if (ev.target.matches('.sts-r')) setT(+(ev.target.dataset.j || 0), +ev.target.value); });
  g.key = function (k, ev) { if (S.cur) { if (/^[1-5]$/.test(k)) S.cur(+k - 1); return; } if (!room || !rd) return; if (rd.kind === 'free') { if (k === 'ArrowUp' || k === 'ArrowRight') heat(1); else if (k === 'ArrowDown' || k === 'ArrowLeft') heat(-1); else if (k === 'Enter' && ev.target.tagName !== 'BUTTON') go(); else return; ev.preventDefault(); } else if (rd.kind === 'set') { if (k === 'ArrowRight' || k === 'ArrowUp') setT(0, rd.set + rd.stp); else if (k === 'ArrowLeft' || k === 'ArrowDown') setT(0, rd.set - rd.stp); else if (k === 'Enter' && ev.target.tagName !== 'BUTTON') go(); else return; ev.preventDefault(); } else if (/^[1-3]$/.test(k)) choose(+k - 1); };

  /* the test robot */
  g.bot = function (wrong) {
    fast = 3; if (S.cur) { if (busy) return false; S.cur(wrong ? (S.ans + 1) % 5 : S.ans); return true; }
    if (rd.kind === 'free') { if (S.sink) { if (mode >= 0 && e > .45) { heat(-1); return true; } return false; } if (busy) return false; var z = st(), nd = room.need, o = 'SMLBG'; if (wrong) { if (z === nd) return false; go(); return true; } if (z === nd) { go(); return true; } var m = o.indexOf(z) < o.indexOf(nd) ? 1 : -1; if (mode !== m) { heat(m); return true; } return false; }
    if (busy) return false;
    function T(s, nd) { var a = []; for (var t = lo; t <= hi; t += rd.stp) if (stateAt(s, t) === nd) a.push(t); return a[Math.floor(a.length / 2)]; }
    if (rd.kind === 'set') { setT(0, T(sub = rd.sub, wrong ? (room.need === 'L' ? 'S' : 'L') : room.need)); go(); return true; }
    if (rd.kind === 'pick') { choose(rd.opts.findIndex(function (s) { return (stateAt(s, rd.T) === room.need) === !wrong; })); go(); return true; }
    var a = rd.ans; choose(rd.opts.indexOf(a)); rd.rooms.forEach(function (r, j) { setT(j, T(a, wrong && j === 1 ? (ROOMS[r].need === 'L' ? 'G' : 'L') : ROOMS[r].need)); }); go(); return true;
  };
  plan = build(); next();
}

document.head.appendChild(L.h('style', '', '.sts-p{display:flex;flex-direction:column;gap:11px;padding:12px;border:3px solid #1F2A2E;border-radius:24px;background:#FFFDF6}.llg .sts-go{color:#fff}.llg .sts-p .llg-key{font-weight:700}.sts-p.run .sts-pk,.sts-p.run .sts-go{display:none}.sts-card{display:flex;align-items:center;gap:4px 12px;padding:10px 13px;border:3px solid #1F2A2E;border-radius:18px;background:var(--c);font-size:18px;line-height:1.2;flex-wrap:wrap}.sts-card b{flex:1 0 auto;font:700 23px/1 Fraunces,serif}.sts-card strong{white-space:nowrap}.sts-dot{width:18px;height:18px;border:3px solid #1F2A2E;border-radius:50%;background:#fff}.sts-big{display:flex;align-items:center;gap:14px;padding:0 4px;font-size:21px;font-weight:700}.sts-big b{flex:1;font:700 44px/1 Fraunces,serif;white-space:nowrap}.cnt{display:flex;align-items:center;gap:8px;padding:5px 14px;border:2.5px solid #1F2A2E;border-radius:99px;background:#fff;font-size:19px}.cnt i{width:16px;height:16px;border:2.5px solid #1F2A2E;border-radius:50%;background:#A6CBEE}.sts-th{position:relative;height:92px;padding-top:30px}.sts-tube{height:26px;border:3px solid #1F2A2E;border-radius:99px;background:#fff;overflow:hidden}.sts-tube .fill{display:block;height:100%;background:#F3A69C}.sts-tick i{position:absolute;top:56px;transform:translateX(-50%);font-style:normal;font-size:18px;font-weight:700}.sts-tick i b{display:block;width:3px;height:9px;margin:0 auto 2px;background:#1F2A2E}.pin{position:absolute;top:0;transform:translateX(-50%);padding:0 9px;border:2.5px solid #1F2A2E;border-radius:9px;background:#A6CBEE;font-size:17px;font-weight:700;line-height:1.35;text-decoration:none}.pin.bp{background:#F6AC80}.pin.near{transform:translateX(-100%)}.pin.bp.near{transform:none}.pin.near::after{left:100%}.pin.bp.near::after{left:0}.pin::after{content:"";position:absolute;left:50%;top:100%;width:3px;height:30px;margin-left:-1.5px;background:#1F2A2E}.sts-r{appearance:none;-webkit-appearance:none;margin:0;width:100%;height:44px;background:transparent;cursor:grab}.sts-th .sts-r{position:absolute;left:0;top:21px;z-index:2}.sts-r::-webkit-slider-thumb{-webkit-appearance:none;width:32px;height:44px;border:3px solid #1F2A2E;border-radius:12px;background:#FBE27D;box-shadow:0 3px 0 #1F2A2E}.sts-r::-moz-range-thumb{width:26px;height:38px;border:3px solid #1F2A2E;border-radius:12px;background:#FBE27D}.sts-row .sts-r{background:linear-gradient(#1F2A2E,#1F2A2E) center/100% 5px no-repeat}.sts-note{min-height:58px;padding:8px 14px;border:2.5px dashed #8B9599;border-radius:14px;background:rgba(255,255,255,.8);font-size:19px;line-height:1.25;font-weight:700}.sts-note.on{border:2.5px solid #1F2A2E;background:#FFF6D2}.sts-hc{display:grid;grid-template-columns:1fr 1fr;gap:14px}.sts-hc .llg-key{min-height:84px;font-size:27px!important}.sts-hc svg{width:42px;height:46px}.hh{background:#FEEBDF}.cc{background:#E4F0FB}.hh[aria-pressed=true]{background:#F6AC80}.cc[aria-pressed=true]{background:#A6CBEE}.sts-go{min-height:60px;font-size:24px!important}.sts-ch{display:block;width:100%;border:3px solid #1F2A2E;border-radius:18px;background:#fff}.sts-st{min-width:58px;font-size:30px!important;padding:4px}.sts-pk{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.sts-pk button{display:grid;gap:2px;padding:9px 6px;border:3px solid #1F2A2E;border-radius:16px;background:color-mix(in srgb,var(--c) 45%,#fff);font-size:17px;line-height:1.2;cursor:pointer;text-align:center}.sts-pk b{font:700 21px/1.15 Fraunces,serif}.sts-pk button[aria-pressed=true]{background:var(--c);box-shadow:0 0 0 3px #1F2A2E}.sts-lim{font-size:21px;padding:4px 14px;border:2.5px solid #1F2A2E;border-radius:99px;background:#fff;align-self:start}.sts-plan{display:grid;gap:8px}.sts-row{display:grid;grid-template-columns:32px 86px 1fr 104px;align-items:center;gap:10px;padding:4px 10px;border:3px solid #1F2A2E;border-radius:16px;background:#fff;font-size:19px}.sts-row em{display:grid;place-items:center;width:30px;height:30px;border:2.5px solid #1F2A2E;border-radius:50%;background:#FBE27D;font-style:normal;font-weight:700}.sts-row b{text-align:right;font-size:20px}.sts-row.no{background:#FDE7E4}.run .sts-row.on{background:#FBE27D}.sts-p.plan:not(.run) .sts-ch{display:none}.fl{animation:llgBob .5s ease-in-out infinite}.sts-pic{width:100%;max-width:190px;display:block;margin:auto}.llg-opts button:has(.sts-pic) span{flex:1}.llg-opts:has(.sts-pic){grid-template-columns:1fr 1fr!important}.sts-cv{display:block;width:100%}.sts-sg{cursor:pointer;outline:none}.sts-sg .c{stroke:#F6AC80}.sts-sg:hover .c,.sts-sg:focus-visible .c{stroke:#FBE27D}.sts-sg.ok .c{stroke:#4FA86A}.sts-sg.no .c{stroke:#A92B1E}@container (max-width:640px){.sts-p{gap:6px;padding:6px;border-width:2.5px;border-radius:16px}.sts-card{padding:5px 10px;font-size:15px;gap:4px 10px;border-radius:13px;border-width:2.5px}.sts-card b{font-size:19px}.sts-dot{width:16px;height:16px}.sts-big{font-size:16px;min-height:32px}.sts-big b{font-size:28px}.free .sts-big{margin-bottom:-4px}.cnt{font-size:15px;padding:2px 10px}.sts-th{height:64px;padding-top:21px}.sts-tube{height:18px}.sts-tick i{top:38px;font-size:15px}.pin{font-size:14px;padding:0 6px;line-height:1.2}.pin::after{height:20px}.sts-th .sts-r{top:8px}.sts-note{min-height:0;padding:4px 10px;font-size:15px;border-radius:10px}.sts-hc{gap:8px}.sts-hc .llg-key{min-height:48px;font-size:19px!important;padding:2px}.sts-hc svg{width:26px;height:28px}.sts-go{min-height:46px;font-size:19px!important}.sts-st{min-height:44px;min-width:50px}.sts-pk{gap:6px}.sts-pk button{padding:5px 2px;font-size:15px;border-radius:12px;border-width:2.5px}.sts-pk b{font-size:17px}.sts-lim{font-size:15px;padding:0 10px;line-height:1.25}.sts-plan{gap:4px}.sts-row{grid-template-columns:24px 62px 1fr 72px;gap:6px;padding:0 7px;font-size:15px;border-width:2.5px;border-radius:12px;height:42px}.sts-row em{width:24px;height:24px}.sts-row b{font-size:15px}.sts-p.pick .sts-th{display:none}.sts-ch{border-width:2.5px;border-radius:12px}}'));

L.game({
  id: 'state-shifter', name: 'State Shifter', topic: 'States of matter', grades: '6 to 8', time: '10 min', tone: 'blue', action: true,
  goal: 'Mo is made of ' + N + ' particles. Heat and cool Mo to become a solid, a liquid or a gas, and get through every room.',
  how: ['Look at the room. Which state would get Mo through?', 'Heat or cool. Watch how the particles move.', 'Press the dark button when Mo is ready.'],
  levels: {bronze: 'Water', silver: 'Read melting and boiling points', gold: 'Plan a route'}, keys: 'Up and down arrows heat, cool or set the oven. Enter starts. 1 to 5 choose.', sky: '#CDEBF6', start: start,
  cover: function (L) {
    var s = '', t = L.tones.blue.wash, i, j, S = function (x, y) { s += CI(x, y, 15, t, 4.5) + '<circle cx="' + (x - 5) + '" cy="' + (y - 5) + '" r="3.600" fill="#fff"/>'; };
    for (j = 0; j < 5; j++) for (i = 0; i < 4; i++) if (!(j === 3 && (i === 1 || i === 2))) S(66 + i * 30 + (j % 2) * 15 - 4, 322 - j * 26);
    [[232, 322], [263, 325], [294, 321], [325, 324], [240, 294], [271, 297], [303, 294], [330, 296], [232, 268], [325, 268]].forEach(function (p) { S(p[0], p[1]); }); [[402, 318], [444, 270], [398, 226], [440, 200], [388, 84], [330, 60], [446, 66], [288, 96], [414, 30], [250, 52]].forEach(function (p) { S(p[0], p[1]); });
    function eye(x, y, d) { return CI(x, y, 15, '#fff', 4.5) + CI(x + (d || 2), y + 1, 7, INK, 0) + '<circle cx="' + (x + (d || 2) + 3) + '" cy="' + (y - 2) + '" r="2.300" fill="#fff"/>'; }
    return '<svg viewBox="0 0 500 460" preserveAspectRatio="xMidYMid slice"><rect width="500" height="460" fill="#CDEBF6"/>' + CI(94, 76, 36, '#FBE27D', 5) + P('M96 176q-14-26 16-32 8-26 36-16 28-12 36 16 28 6 14 32z', '#fff', 5) + P('M-10 280q120-70 260-20t270-30v250H-10z', '#CFEBD6', 5) + P('M-10 340h520v140H-10z', '#A9D9B7', 5) + fern(90, 420, 1.4) + fern(400, 430, 1.6, '#99D6D1') + fern(250, 440, 1.1, '#ADDCB9') + P('M372 340V130M470 340V130', '', 8) + P('M210 226v102q0 12 12 12h114q12 0 12-12V226', 'rgba(255,255,255,.6)', 6) + s + eye(107, 244) + eye(137, 244, -2) + RT(110, 262, 24, 11, '#fff', 3, 4) + P('M118 262v11M126 262v11', '', 3) + eye(263, 268) + eye(294, 268, -2) + P('M268 288q11 14 22 0z', '#A92B1E', 4.5) + eye(396, 154, 4) + eye(440, 128, -4) + P('M412 166q8-8 12 0-4 10-12 0z', '#A92B1E', 4) + '</svg>';
  }
});
})();
