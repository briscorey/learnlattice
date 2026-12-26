/* Mirror Maze: light. A true ray tracer (law of reflection, Snell's law with total internal reflection, a thin lens, a prism) works on
   red, green and blue light one by one; the picture adds them, so white, yellow and dark shadows come out by themselves.
   The lamp is off while the player plans: angles first, then light. */
(function () {
'use strict';
var L = window.LLG, RAD = Math.PI / 180, INK = '#160D2E';
var NAME = {0: 'black', 1: 'red', 2: 'green', 4: 'blue', 3: 'yellow', 5: 'magenta', 6: 'cyan', 7: 'white'};
var COL = {0: '#33264F', 1: '#FF4B57', 2: '#38E27C', 4: '#4F8DFF', 3: '#FFE04A', 5: '#FF6FE4', 6: '#46E4F4', 7: '#FFFFFF'}, CH = {1: '255,58,68', 2: '48,240,104', 4: '66,116,255'};
var GLASS = 1.5, SPLIT = {1: 1.43, 2: 1.53, 4: 1.65}; // the prism's spread is drawn larger than life, in the true order
function cos(a) { return Math.cos(a * RAD); } function sin(a) { return Math.sin(a * RAD); }
function norm(a) { a %= 360; return a > 180 ? a - 360 : a <= -180 ? a + 360 : a; }
function at(p, a, d) { return {x: p.x + cos(a) * d, y: p.y + sin(a) * d}; }
function dirTo(p, q) { return Math.atan2(q.y - p.y, q.x - p.x) / RAD; }
function dist(p, q) { return Math.hypot(p.x - q.x, p.y - q.y); }
function mix(a, b, t) { function h(c, i) { return parseInt(c.substr(1 + 2 * i, 2), 16); } return 'rgb(' + [0, 1, 2].map(function (i) { return Math.round(h(a, i) * (1 - t) + h(b, i) * t); }).join(',') + ')'; }
function refr(i, n1, n2) { return Math.asin(n1 * sin(i) / n2) / RAD; }
function sum(m) { return [1, 2, 4].filter(function (c) { return m & c; }).map(function (c) { return NAME[c]; }).join(' + '); }

/* ── the ray tracer ── */
function segs(p) {
  if (p.k === 'mirror' || p.k === 'filter' || p.k === 'lens' || p.k === 'half') { var t = p.a + 90, h = p.k === 'half' ? p.R : p.len / 2; return [[at(p, t, h), at(p, t, -h), cos(p.a), sin(p.a)]]; }
  if (!p.pts) return []; var cx = 0, cy = 0; p.pts.forEach(function (q) { cx += q.x / p.pts.length; cy += q.y / p.pts.length; });
  return p.pts.map(function (q, i) { var r = p.pts[(i + 1) % p.pts.length], nx = r.y - q.y, ny = q.x - r.x, l = Math.hypot(nx, ny), s = (q.x - cx) * nx + (q.y - cy) * ny > 0 ? 1 : -1; return [q, r, s * nx / l, s * ny / l]; });
}
function trace(parts, s, F) {
  var x = s.x, y = s.y, dx = cos(s.a), dy = sin(s.a), o = {c: s.c, pts: [[x, y]], ev: [], end: null, lamp: s.lamp}, n = 0;
  function circ(p, R, arc) { var fx = x - p.x, fy = y - p.y, b = fx * dx + fy * dy, q = b * b - fx * fx - fy * fy + R * R; if (q < 0) return; q = Math.sqrt(q); [-b - q, -b + q].forEach(function (t) { if (t < .05 || best && t >= best.t) return; var px = fx + dx * t, py = fy + dy * t; if (arc && px * cos(p.a) + py * sin(p.a) > 1e-7) return; best = {t: t, p: p, nx: px / R, ny: py / R}; }); }
  while (n++ < 40) {
    var best = null; parts.forEach(function (p) {
      if (p.k === 'gem' || p.k === 'pearl') return circ(p, p.r); if (p.k === 'lamp') return; if (p.k === 'half') circ(p, p.R, true);
      segs(p).forEach(function (e) { var ex = e[1].x - e[0].x, ey = e[1].y - e[0].y, d = dx * ey - dy * ex; if (Math.abs(d) < 1e-9) return; var qx = e[0].x - x, qy = e[0].y - y, t = (qx * ey - qy * ex) / d, u = (qx * dy - qy * dx) / d; if (t > .05 && u >= 0 && u <= 1 && (!best || t < best.t)) best = {t: t, p: p, nx: e[2], ny: e[3]}; });
    });
    var w = Math.min(dx > 0 ? (F.x1 - x) / dx : dx < 0 ? (F.x0 - x) / dx : 1e9, dy > 0 ? (F.y1 - y) / dy : dy < 0 ? (F.y0 - y) / dy : 1e9);
    if (!best || best.t > w) { o.pts.push([x + dx * w, y + dy * w]); break; }
    x += dx * best.t; y += dy * best.t; o.pts.push([x, y]); var p = best.p, nx = best.nx, ny = best.ny, dn = dx * nx + dy * ny, e = {p: p, x: x, y: y, from: Math.atan2(-dy, -dx) / RAD, i: Math.acos(Math.min(1, Math.abs(dn))) / RAD, n: Math.atan2(ny, nx) / RAD}; o.ev.push(e);
    if (p.k === 'mirror') { if (dn > 0) { e.t = 'back'; o.end = p; break; } e.t = 'mirror'; dx -= 2 * dn * nx; dy -= 2 * dn * ny; e.r = e.i; }
    else if (p.k === 'filter') { if (!(p.c & s.c)) { e.t = 'stop'; o.end = p; break; } e.t = 'pass'; }
    else if (p.k === 'lens') { var ax = dn < 0 ? -nx : nx, ay = dn < 0 ? -ny : ny, h = (x - p.x) * -ay + (y - p.y) * ax, m = (dx * -ay + dy * ax) / (dx * ax + dy * ay) - h / p.f, l = Math.hypot(1, m); dx = (ax - ay * m) / l; dy = (ay + ax * m) / l; e.t = 'lens'; }
    else if (p.k === 'half' || p.k === 'prism') {
      var g = p.k === 'prism' ? SPLIT[s.c] : GLASS, into = dn < 0, q = into ? 1 / g : g, sg = into ? 1 : -1, ci = Math.abs(dn), k = 1 - q * q * (1 - ci * ci);
      if (k < 0) { e.t = 'tir'; e.r = e.i; dx -= 2 * dn * nx; dy -= 2 * dn * ny; }
      else { var z = q * ci - Math.sqrt(k); dx = q * dx + z * nx * sg; dy = q * dy + z * ny * sg; e.t = into ? 'in' : 'out'; e.r = Math.acos(Math.min(1, Math.sqrt(k))) / RAD; }
    } else { e.t = p.k === 'rock' ? 'rock' : 'hit'; o.end = p; break; }
    e.to = Math.atan2(dy, dx) / RAD;
  }
  return o;
}
function light(parts, F) {
  var rays = [], got = [], hits = [];
  parts.forEach(function (p) { if (p.k === 'lamp' && p.on !== false) [1, 2, 4].forEach(function (c) { if (p.c & c) rays.push(trace(parts, {x: p.x, y: p.y, a: p.a, c: c, lamp: p}, F)); }); });
  parts.forEach(function (p, i) { if (p.k !== 'gem' && p.k !== 'pearl') return; var m = 0, l = []; rays.forEach(function (r) { if (r.end === p) { m |= r.c; if (l.indexOf(r.lamp) < 0) l.push(r.lamp); } }); got[i] = m; hits[i] = l.length; });
  function lit(p) { var i = parts.indexOf(p), m = got[i]; return p.k === 'pearl' ? m === p.c : (m & p.c) === p.c && hits[i] >= (p.need || 1); }
  return {rays: rays, got: function (p) { return got[parts.indexOf(p)] || 0; }, lit: lit, ok: parts.filter(function (p) { return p.k === 'gem' || p.k === 'pearl'; }).every(lit)};
}

/* ── puzzles: each is built backwards from a true light path, then checked with the tracer ── */
function field(wide) { return wide ? {x0: 34, y0: 34, x1: 1166, y1: 484, u: 1, wide: true} : {x0: 14, y0: 16, x1: 406, y1: 448, u: .72, wide: false}; }
function make(type, r, F, o) {
  var u = F.u, P = {type: type, parts: [], slots: [], tray: [], ctrls: [], steps: [], chain: [], free: 0, big: F.wide}, lr = L.rng('m' + r()); o = o || {};
  function reach(p, a, m) { var c = cos(a), s = sin(a); return Math.min(c > 0 ? (F.x1 - m - p.x) / c : c < 0 ? (F.x0 + m - p.x) / c : 1e9, s > 0 ? (F.y1 - m - p.y) / s : s < 0 ? (F.y0 + m - p.y) / s : 1e9); }
  function inside(p, m) { return p.x > F.x0 + m && p.x < F.x1 - m && p.y > F.y0 + m && p.y < F.y1 - m; }
  function spot(m) { return {x: lr.int(F.x0 + m, F.x1 - m), y: lr.int(F.y0 + m, F.y1 - m)}; }
  function clear(a, b, q, d) { var l = dist(a, b), t = Math.max(0, Math.min(1, ((q.x - a.x) * (b.x - a.x) + (q.y - a.y) * (b.y - a.y)) / l / l)); return Math.hypot(a.x + (b.x - a.x) * t - q.x, a.y + (b.y - a.y) * t - q.y) > d; }
  function add(k, p, x) { var q = Object.assign({k: k, x: p.x, y: p.y}, x); P.parts.push(q); return q; }
  function lamp(p, to, c, x) { return add('lamp', p, Object.assign({a: to, c: c}, x)); }
  function mirror(p, a, x) { return add('mirror', p, Object.assign({a: a, len: 116 * u}, x)); }
  function gem(p, c, x) { return add('gem', p, Object.assign({c: c, r: 26 * u}, x)); }
  function pearl(p, c, x) { return add('pearl', p, Object.assign({c: c, r: 28 * u}, x)); }
  function turnable(m, sol, off) { m.a = sol + off; m.turn = true; var c = {p: m, name: 'mirror', get: function () { return m.a; }, set: function (v) { m.a = norm(v); }}; P.ctrls.push(c); P.steps.push(function (G) { G.set(c, sol); }); return c; }
  function skew() { return (r.chance(.5) ? 1 : -1) * r.int(16, 40); }
  function colour() { return r.pick([3, 5, 6, 1, 2, 4]); }
  /* one mirror: lamp, mirror, target */
  function bounce(i, front) { for (var n = 0; n < 9000; n++) { var need = (F.wide ? 330 : 215) * (1 - n / 10000), a = lr.int(0, 71) * 5, sd = lr.chance(.5) ? 1 : -1, m = spot(40 * u), A = a + sd * i, B = a - sd * i, t1 = Math.min(reach(m, A, 72 * u), 480 * u), t2 = Math.min(reach(m, B, 80 * u), 440 * u); if (t1 >= need && t2 >= need && reach(m, a, 0) > (front || 190) * u) return {m: m, a: a, sd: sd, A: A, B: B, lamp: at(m, A, t1), end: at(m, B, t2), t1: t1, t2: t2}; } }
  /* two mirrors in a row */
  function twice(i1, i2) {
    for (var n = 0; n < 60000; n++) {
      var k = 1 - n / 70000, a = lr.int(0, 71) * 5, s1 = lr.chance(.5) ? 1 : -1, s2 = lr.chance(.5) ? 1 : -1, m = spot(60 * u), A = a + s1 * i1, B = a - s1 * i1, t1 = Math.min(reach(m, A, 72 * u), 420 * u), t2 = Math.min(reach(m, B, 62 * u), lr.int(230, 430) * u), m2 = at(m, B, t2), a2 = B + 180 - s2 * i2, C = a2 - s2 * i2, t3 = Math.min(reach(m2, C, 62 * u), 330 * u), Lp = at(m, A, t1), E = at(m2, C, t3), g = 74 * u;
      if (t1 < 170 * u * k || t2 < 200 * u * k || t3 < 190 * u * k || !clear(Lp, m, m2, g) || !clear(Lp, m, E, g) || !clear(m, m2, Lp, g) || !clear(m, m2, E, g) || !clear(m2, E, Lp, g) || !clear(m2, E, m, g)) continue;
      return {m: m, a: norm(a), m2: m2, a2: norm(a2), lamp: Lp, A: A, B: B, C: C, end: E, i1: i1, i2: i2, t1: t1, t2: t2, t3: t3};
    }
  }
  /* a light path that ends on q: straight, or by one mirror */
  function feed(q, bent, busy) {
    for (var n = 0; n < 4000; n++) {
      var b = lr.int(0, 359), g = 70 * u, m, a, A, Lp, t; if (!bent) { t = Math.min(reach(q, b, 72 * u), 420 * u); if (t < 190 * u) continue; Lp = at(q, b, t); if (busy.every(function (z) { return dist(Lp, z) > 125 * u; }) && busy.every(function (z) { return clear(q, Lp, z, g); }) && P.lines.every(function (l) { return clear(l[0], l[1], Lp, g); })) { P.lines.push([q, Lp]); busy.push(Lp); return {lamp: Lp, a: b + 180}; } continue; }
      t = Math.min(reach(q, b, 60 * u), lr.int(200, 420) * u); if (t < 165 * u) continue; m = at(q, b, t); var i = lr.pick([25, 30, 35, 40, 45]), sd = lr.chance(.5) ? 1 : -1; a = b + 180 + sd * i; A = a + sd * i; t = Math.min(reach(m, A, 72 * u), 400 * u); if (t < 165 * u) continue; Lp = at(m, A, t); if (!busy.every(function (z) { return dist(Lp, z) > 125 * u && dist(m, z) > 105 * u; })) continue;
      if (!clear(m, Lp, q, g) || !clear(q, m, Lp, g) || !busy.every(function (z) { return clear(q, m, z, g) && clear(m, Lp, z, g); }) || !P.lines.every(function (l) { return clear(l[0], l[1], m, g) && clear(l[0], l[1], Lp, g); })) continue;
      P.lines.push([q, m], [m, Lp]); busy.push(m, Lp); return {lamp: Lp, a: A + 180, m: m, ma: Math.round(norm(a)), i: i};
    }
  }
  var i, c, b, m, g, l, w, x;

  if (type === 'aim') {
    i = r.pick([25, 30, 35, 40, 45, 50]); c = colour(); b = bounce(i); l = lamp(b.lamp, b.A + 180, c); m = mirror(b.m, b.a); g = gem(b.end, c); turnable(m, b.a, skew()); P.chain = [[m, g]]; P.live = o.live; P.show = o.show;
    P.say = o.live ? 'Turn the mirror. Send the beam to the crystal.' : o.show ? 'Lamp off! Turn the mirror until both angles match.' : 'Turn the mirror. Then switch the lamp on.';
    P.fin = function (v) { P.good[0] = 'In at ' + v[0] + '°, out at ' + v[0] + '°.'; }; P.good = ['', 'Angle of incidence = angle of reflection. Both are measured from the <b>normal</b>, the dashed line at 90° to the mirror.'];
    P.q = 'A beam hits a plane mirror at ' + i + '° to the normal. At what angle does it leave?'; P.a = i + '° to the normal'; P.why = 'Angle of incidence = angle of reflection.';
  }
  if (type === 'predict') {
    i = r.pick(o.trap ? [20, 25, 30, 35, 40, 55, 60, 65] : [20, 25, 30, 35, 40, 50, 55, 60]); c = colour(); b = bounce(i, 250); l = lamp(b.lamp, b.A + 180, c); m = mirror(b.m, b.a); arcGem(m, b.a, -b.sd, Math.min(b.t2, (F.wide ? 262 : 178)), c, i, 5, 0);
    P.arcs = [o.trap ? {p: m, a: b.a + b.sd * 90, b: b.A, t: (90 - i) + '°', col: '#FFB38A'} : {p: m, a: b.a, b: b.A, t: i + '°', col: '#FFE04A'}]; P.normal = m;
    P.say = 'Move the crystal to where the beam will go.';
    P.good = ['The beam leaves at ' + i + '°.', o.trap ? 'You were given the angle to the <b>mirror</b>. The angle to the normal is 90° ' + L.MINUS + ' ' + (90 - i) + '° = ' + i + '°, so it leaves at ' + i + '°.' : 'In at ' + i + '° to the normal, out at ' + i + '° to the normal, on the other side.'];
    P.bad = function (v) { return o.trap && v === 90 - i ? (90 - i) + '° is the angle to the <b>mirror</b>. Measure from the normal: 90° ' + L.MINUS + ' ' + (90 - i) + '°.' : 'You put the crystal at ' + v + '° from the normal. ' + (o.trap ? 'First find the angle between the beam and the normal.' : 'The beam comes in at ' + i + '° from the normal. How must it leave?'); };
    P.q = o.trap ? 'A beam makes ' + (90 - i) + '° with the surface of a mirror. What is the angle of reflection?' : 'The angle of incidence is ' + i + '°. What is the angle of reflection?'; P.a = i + '°'; P.why = o.trap ? 'Measure from the normal: 90° ' + L.MINUS + ' ' + (90 - i) + '° = ' + i + '°.' : 'The two angles are always equal.';
  }
  function arcGem(m, base, sg, R, c, sol, step, v0, tag) { // the player carries the crystal round an arc and reads the angle
    var q = {v: v0}; g = gem(at(m, base + sg * v0, R), c, {r: Math.min(20 * u, R * .075), carry: true}); P.arc = {p: m, base: base, sg: sg, R: R, q: q, tag: tag || ''};
    var k = {p: g, name: 'crystal', step: step, get: function () { return q.v; }, set: function (v) { q.v = Math.max(0, Math.min(85, Math.round(v / step) * step)); var z = at(m, base + sg * q.v, R); g.x = z.x; g.y = z.y; }, from: function (p) { return sg * norm(dirTo(m, p) - base); }}; P.ctrls.push(k); P.steps.push(function (G) { G.set(k, sol); }); return k;
  }
  if (type === 'two') {
    b = twice(r.pick([25, 30, 35, 40, 45]), r.pick([25, 30, 35, 40, 45])); c = colour(); lamp(b.lamp, b.A + 180, c); m = mirror(b.m, b.a, {n: 1}); w = mirror(b.m2, b.a2, {n: 2}); g = gem(b.end, c, {r: 31 * u}); turnable(m, b.a, skew()); turnable(w, b.a2, skew()); P.chain = [[m, w], [w, g]]; P.free = 1;
    P.say = 'Two mirrors. Aim mirror 1 at mirror 2 first.'; P.good = ['Two mirrors, one rule.', '']; P.fin = function (v) { P.good[1] = 'At each mirror the angle in equals the angle out: ' + v[0] + '° at mirror 1 and ' + v[1] + '° at mirror 2.'; };
    P.q = 'A beam bounces off two mirrors. What is true at each mirror?'; P.a = 'The angle in equals the angle out'; P.why = 'The law of reflection works at every mirror, one at a time.';
  }
  if (type === 'filter') {
    c = r.pick([1, 2, 4]); i = r.pick([25, 30, 35, 40]); b = bounce(i); lamp(b.lamp, b.A + 180, 7); m = mirror(b.m, b.a); g = pearl(b.end, c); if (o.turn) { turnable(m, b.a, skew()); P.chain = [[m, g]]; }
    P.slots = [slot(at(b.m, b.A, b.t1 * .52), 'filter', b.A)]; P.tray = r.shuffle([1, 2, 4]).map(filt); put(c, 0);
    P.say = 'White light. Make the pearl look ' + NAME[c] + '.'; P.good = ['Only ' + NAME[c] + ' gets through.', 'This white light is red, green and blue light together. The ' + NAME[c] + ' filter absorbs the ' + (7 - c === 6 ? 'green and blue' : 7 - c === 5 ? 'red and blue' : 'red and green') + ' light. It adds nothing.'];
    P.q = 'White light goes through a ' + NAME[c] + ' filter. What comes out?'; P.a = 'Only ' + NAME[c] + ' light'; P.why = 'A filter takes colours away. It does not add colour.';
  }
  function filt(c) { return {k: 'filter', c: c, label: NAME[c]}; }
  function slot(p, kind, a) { return {x: p.x, y: p.y, kind: kind, a: a || 0, r: 34 * u, it: null}; }
  function put(c, s) { var it = P.tray.filter(function (z) { return z.c === c; })[0]; P.steps.push(function (G) { G.place(it, P.slots[s]); }); }
  if (type === 'black') { // a coloured crystal that looks black: the light it needs is missing
    c = r.pick([1, 2, 4]); x = 7 - c; w = r.pick([1, 2, 4].filter(function (z) { return z !== c; })); var yes = o.hard ? c | r.pick([1, 2, 4].filter(function (z) { return z !== c; })) : c; b = bounce(r.pick([25, 30, 35, 40])); lamp(b.lamp, b.A + 180, 7); mirror(b.m, b.a); g = gem(b.end, c, {name: true});
    P.slots = [slot(at(b.m, b.A, b.t1 * .52), 'filter', b.A)]; P.tray = r.shuffle([w, o.hard ? x : x - w, yes]).map(filt); P.slots[0].it = P.tray.filter(function (z) { return z.c === w; })[0]; put(yes, 0); P.demo = true;
    P.say = 'The ' + NAME[c] + ' crystal looks black. Change the filter.'; P.good = ['Now it can look ' + NAME[c] + '.', 'A ' + NAME[c] + ' crystal reflects only ' + NAME[c] + ' light.' + (yes === c ? '' : ' The ' + NAME[yes] + ' filter lets ' + sum(yes).replace('+', 'and') + ' through.') + ' With no ' + NAME[c] + ' light, it looks black.'];
    P.q = 'Why does a ' + NAME[c] + ' crystal look black in ' + NAME[w] + ' light?'; P.a = 'There is no ' + NAME[c] + ' light to reflect'; P.why = 'It absorbs ' + NAME[w] + ' light and reflects only ' + NAME[c] + '.';
  }
  if (type === 'mix' || type === 'mix3') {
    c = type === 'mix3' ? o.want || r.pick([3, 5, 6, 7]) : r.pick([3, 5, 6]); var ord = r.shuffle([1, 2, 4]), bends = type === 'mix3' ? 2 : o.turn ? 1 : 0, fs, tries = 0;
    if (bends === 1) ord.sort(function (p, q) { return ((c & q) ? 1 : 0) - ((c & p) ? 1 : 0); });
    do { P.lines = []; m = F.wide ? {x: lr.int(380, 820), y: lr.int(170, 350)} : {x: lr.int(150, 270), y: lr.int(150, 310)}; var busy = []; fs = ord.map(function (z, k) { return feed(m, k < bends, busy); }); } while (fs.indexOf(undefined) >= 0 && tries++ < 400);
    g = pearl(m, c, {r: 32 * u}); P.feeds = fs.map(function (f, k) { var lp = lamp(f.lamp, f.a, ord[k], {on: false, tap: true}), mm = f.m ? mirror(f.m, f.ma, {n: bends > 1 ? k + 1 : 0}) : null; if (mm) { P.chain.push([mm, g]); mm.lamp = lp; } return {l: lp, m: mm, s: f.ma}; });
    P.feeds.forEach(function (f) { if (c & f.l.c) { if (f.m) turnable(f.m, f.s, skew()); P.steps.push(function (G) { G.toggle(f.l, true); }); } else if (f.m) { turnable(f.m, f.s, skew()); P.steps.pop(); } });
    P.free = bends > 1 ? 1 : 0; P.say = bends ? 'Choose lamps and aim mirrors. Make the pearl look ' + NAME[c] + '.' : 'Choose lamps to make the pearl look ' + NAME[c] + '.'; P.good = [sum(c).replace(/^./, function (z) { return z.toUpperCase(); }) + ' = ' + NAME[c] + '.', 'Coloured light <b>adds</b>. This is not like paint: each lamp brings more light to the pearl.'];
    P.q = 'Which lamps make ' + NAME[c] + ' light?'; P.a = sum(c); P.why = 'Light adds: red + green = yellow, red + blue = magenta, green + blue = cyan.';
  }
  /* the half-circle glass block: on the round side the ray goes along a radius, so it bends only at the flat face */
  if (type === 'in' || type === 'out' || type === 'snell' || type === 'tir') {
    var R = (F.wide ? 122 : 88), out = type === 'out' || type === 'tir' || o.out, big = r.pick(type === 'snell' ? [30, 40, 50, 60] : out ? [40, 50, 60] : [45, 50, 55, 60]), low = refr(big, 1, GLASS), face = r.pick(F.wide ? [-90, 90, 180, 0] : [-90, 90]), sd = r.chance(.5) ? 1 : -1, D = F.wide ? 200 : 138;
    c = colour(); m = {x: (F.x0 + F.x1) / 2, y: (F.y0 + F.y1) / 2 - (F.wide ? 4 : 8)}; m = add('half', m, {a: face, R: R}); P.gs = sd; i = out ? low : big; x = out ? big : low;
    if (type === 'tir') {
      var gi = r.pick([50, 55, 60, 65]), q0 = {v: r.pick([22, 26, 30])}; if (Math.abs(face) !== 90) face = m.a = -90; D = F.wide ? 205 : 140; m.y += face < 0 ? -40 * u : 40 * u; l = lamp(at(m, face + 180 + sd * q0.v, D), face + sd * q0.v, c); g = gem(at(m, face + 180 - sd * gi, D), c, {r: 22 * u}); P.normal = {x: m.x, y: m.y, a: face + 180}; P.both = true;
      var lc = {p: l, name: 'lamp', step: 1, get: function () { return q0.v; }, set: function (v) { q0.v = Math.max(12, Math.min(80, Math.round(v))); var z = at(m, face + 180 + sd * q0.v, D); l.x = z.x; l.y = z.y; l.a = face + sd * q0.v; }, from: function (p) { return sd * norm(dirTo(m, p) - face - 180); }}; l.turn = true; P.ctrls.push(lc); P.steps.push(function (G) { G.set(lc, gi); });
      P.free = 1; P.say = 'Keep the light inside the glass. Move the lamp.'; P.good = ['Total internal reflection!', '']; P.fin = function (v) { P.good[1] = 'Inside the glass the beam meets the flat face at ' + v[0] + '°. That is more than the critical angle (42°), so no light escapes. It leaves at ' + v[0] + '°, as from a mirror.'; };
      P.bad = function () { return q0.v < 42 ? 'At ' + q0.v + '° the light escapes. The critical angle of this glass is 42°. Go past it, then make angle in = angle out.' : 'All the light stays in: ' + q0.v + '° is more than 42°. Now match the angle to the crystal: angle in = angle out.'; };
      P.q = 'Light inside glass meets the surface at ' + gi + '°. The critical angle is 42°. What happens?'; P.a = 'It is all reflected, at ' + gi + '°'; P.why = 'Above the critical angle no light can get out.'; P.card = 'Critical angle<b>42°</b>'; return finish();
    }
    l = lamp(at(m, face + (out ? 180 : 0) + sd * i, D), face + (out ? 0 : 180) + sd * i, c); var far = face + (out ? 0 : 180); P.normal = {x: m.x, y: m.y, a: face + (out ? 180 : 0)}; P.both = true;
    P.arcs = [{p: m, a: P.normal.a, b: P.normal.a + sd * i, t: Math.round(i) + '°', col: '#FFE04A', out: 1}];
    var rule = out ? 'Leaving glass, light speeds up and bends <b>away from</b> the normal' : 'Going into glass, light slows down and bends <b>towards</b> the normal', big2 = Math.round(x), sm = Math.round(i);
    if (type === 'snell') {
      arcGem(m, far, sd, D, c, Math.round(x), 1, Math.round(i)); g.r = 15 * u; P.card = '<table><tr><th>In air</th><td>30°</td><td>40°</td><td>50°</td><td>60°</td></tr><tr><th>In glass</th><td>19°</td><td>25°</td><td>31°</td><td>35°</td></tr></table>';
      P.say = 'Use the table. Move the crystal to where the beam will go.'; P.good = [sm + '° in ' + (out ? 'glass' : 'air') + ', ' + big2 + '° in ' + (out ? 'air' : 'glass') + '.', rule + '. Snell\'s law gives the same: sin ' + Math.round(big) + '° ÷ 1.5 = sin ' + Math.round(low) + '°.'];
      P.bad = function (v) { return v === sm ? 'Straight on? The beam bends at the flat face. Find ' + sm + '° in the ' + (out ? 'glass' : 'air') + ' row, then read the other row.' : 'You chose ' + v + '°. The beam is at ' + sm + '° in ' + (out ? 'glass' : 'air') + '. Find that column, then read the other row.'; };
      P.q = 'Light ' + (out ? 'leaves glass (' : 'goes into glass (') + sm + '° to the normal). What is the new angle?'; P.a = 'About ' + big2 + '°'; P.why = rule.replace(/<\/?b>/g, '') + '.';
    } else {
      var third = out ? Math.max(8, i - 15) : Math.min(82, i + 16); P.slots = [x, i, third].sort(function (p, q) { return p - q; }).map(function (v) { var s = slot(at(m, far + sd * v, D), 'gem'); s.v = v; s.r = 23 * u; return s; }); P.tray = [{k: 'gem', c: c, label: 'crystal', r: (F.wide ? 19 : 14)}]; P.steps.push(function (G) { G.place(P.tray[0], P.slots.filter(function (s) { return s.v === x; })[0]); }); P.pick = true;
      P.say = out ? 'The beam comes out of the glass. Where will it go?' : 'The beam goes into the glass. Where will it go?'; P.good = [out ? 'Away from the normal.' : 'Towards the normal.', rule + ': ' + sm + '° becomes ' + big2 + '°.'];
      P.bad = function () { var s = P.slots.filter(function (z) { return z.it; })[0]; return !s ? 'Put the crystal on a stand first.' : s.v === i ? 'Light does not go straight on here. It changes speed at the flat face, so it bends.' : out ? 'Leaving glass, light speeds up. So it bends away from the normal, not towards it.' : 'Going into glass, light slows down. So it bends towards the normal, not away from it.'; };
      P.q = 'A beam goes ' + (out ? 'from glass into air' : 'from air into glass') + ' at an angle. Which way does it bend?'; P.a = out ? 'Away from the normal' : 'Towards the normal'; P.why = out ? 'It speeds up as it leaves the glass.' : 'It slows down in the glass.';
    }
  }
  if (type === 'prism') {
    for (var n = 0; n < 5000; n++) {
      var base = lr.pick([0, 0, 180, 90, -90, 30, -30, 150, -150]), fl = lr.chance(.5) ? 1 : -1, C = spot(100 * u), S = 92 * u, pts = [-90, 30, 150].map(function (z) { return at(C, base + fl * z, S); }), left = {x: (pts[0].x + pts[2].x) / 2, y: (pts[0].y + pts[2].y) / 2}, back = base + fl * (210 - 51), T = Math.min(reach(left, back, 72 * u), 330 * u);
      if (T < (F.wide ? 170 : 95)) continue; var Q = at(left, back, T), pr = {k: 'prism', x: C.x, y: C.y, pts: pts}; var ends = [1, 2, 4].map(function (z) { var t = trace([pr], {x: Q.x, y: Q.y, a: back + 180, c: z}, F), e = t.ev[1]; if (t.ev.length !== 2 || e.t !== 'out') return null; var d = Math.min(reach(e, e.to, 48 * u), 540 * u); return {p: at(e, e.to, d), d: d, to: e.to, e: e}; });
      if (ends.indexOf(null) >= 0) continue; var dm = Math.min(ends[0].d, ends[1].d, ends[2].d); ends = ends.map(function (e) { return at(e.e, e.to, dm); }); if (dist(ends[0], ends[1]) < (F.wide ? 52 : 31) || dist(ends[1], ends[2]) < (F.wide ? 52 : 31) || !ends.every(function (e) { return inside(e, 34 * u) && dist(e, Q) > 150 * u; })) continue;
      P.parts.push(pr); lamp(Q, back + 180, 7); P.slots = ends.map(function (e, k) { var s = slot(e, 'gem'); s.c = [1, 2, 4][k]; s.r = 23 * u; return s; }); if (lr.chance(.5)) P.slots.reverse(); break;
    }
    P.tray = r.shuffle([1, 2, 4]).map(function (z) { return {k: 'gem', c: z, label: NAME[z], r: F.wide ? 20 : 14}; }); P.slots.forEach(function (s) { put(s.c, P.slots.indexOf(s)); }); P.need = 3;
    P.say = 'White light meets a prism. Where will each colour land?'; P.good = ['Red bends least, blue bends most.', 'Glass slows blue light a little more than red light, so the prism spreads white light into a spectrum.'];
    P.bad = function () { return P.slots.some(function (s) { return !s.it; }) ? 'Put a crystal on every stand.' : 'Look at the straight path of the lamp. Red light bends <b>least</b> from it. Blue light bends <b>most</b>. Green is between them.'; };
    P.q = 'White light goes through a prism. Which of red, green and blue bends least?'; P.a = 'Red'; P.why = 'Red bends least, then green, then blue.'; 
  }
  if (type === 'lens') {
    var cm = F.wide ? 10 : 7, f = r.pick([20, 30]), A0 = F.wide ? (r.chance(.5) ? 0 : 180) : (r.chance(.5) ? 90 : -90), mid = {x: (F.x0 + F.x1) / 2, y: (F.y0 + F.y1) / 2}, len = F.wide ? 430 : 165, G0 = at(mid, A0, F.wide ? 360 : 172), wd = F.wide ? 84 : 66; c = colour();
    [-1, 0, 1].forEach(function (z) { var s = at(at(mid, A0, -len - (F.wide ? 20 : 10)), A0 + 90, z * wd); lamp(s, A0, c, {slim: true}); }); g = gem(G0, c, {r: 14 * u, need: 3}); P.axis = {g: G0, a: A0 + 180, cm: cm};
    if (o.place) { P.slots = [10, 20, 30, 40].map(function (d) { var s = slot(at(G0, A0 + 180, d * cm), 'lens', A0); s.d = d; s.r = 26 * u; return s; }); P.tray = [lens(f)]; x = [10, 20, 30, 40].indexOf(f); P.steps.push(function (Z) { Z.place(P.tray[0], P.slots[x]); }); P.say = 'Focal length ' + f + ' cm. Which stand brings the rays together?'; }
    else { P.slots = [slot(at(G0, A0 + 180, f * cm), 'lens', A0)]; P.slots[0].d = f; P.tray = r.shuffle([10, 20, 30, 40]).map(lens); P.steps.push(function (Z) { Z.place(P.tray.filter(function (t) { return t.f === f * cm; })[0], P.slots[0]); }); P.say = 'Three parallel rays. Which lens meets them at the crystal?'; }
    P.good = ['They meet at the focus.', 'A converging lens brings parallel rays together at its focal length: ' + f + ' cm from the lens.'];
    P.bad = function () { var s = P.slots.filter(function (z) { return z.it; })[0]; if (!s) return 'Put a lens on a stand first.'; var fl = s.it.f / cm; return 'This lens brings the rays together ' + fl + ' cm away, but the crystal is ' + s.d + ' cm away. ' + (fl < s.d ? 'They meet too early and spread out again.' : 'They have not met yet.'); };
    P.q = 'Parallel rays meet ' + f + ' cm after a converging lens. What is its focal length?'; P.a = f + ' cm'; P.why = 'The focal length is the distance from the lens to the point where parallel rays meet.';
  }
  function lens(f) { return {k: 'lens', f: f * cm, a: 0, len: F.wide ? 216 : 162, label: 'f = ' + f + ' cm'}; }
  if (type === 'turn') {
    i = r.pick([10, 15, 20]); w = r.pick([10, 15, 20]); c = colour(); for (n = 0; n < 9000; n++) { b = bounce(i, 200); R = F.wide ? 270 : 190; if ([0, 1, 2, 3].every(function (z) { return reach(b.m, b.B - b.sd * z * w, 34 * u) > R * (1 - n / 9000); })) break; } R = Math.min(R, Math.min.apply(0, [0, 1, 2, 3].map(function (z) { return reach(b.m, b.B - b.sd * z * w, 34 * u); })));
    lamp(b.lamp, b.A + 180, c); m = mirror(b.m, b.a - b.sd * w); P.old = {p: m, a: b.a, B: b.B, R: R, w: w, sd: b.sd}; arcGem(m, b.B, -b.sd, R, c, 2 * w, 5, 0, 'turn ');
    P.say = 'The mirror turned ' + w + '°. How far does the beam turn?'; P.good = ['The beam turns ' + 2 * w + '°.', 'The mirror turned ' + w + '°, so the angle in grew by ' + w + '° and the angle out grew by ' + w + '° too. Together: ' + 2 * w + '°.'];
    P.bad = function (v) { return v === w ? 'The normal turned ' + w + '° with the mirror. That changes the angle in <b>and</b> the angle out.' : 'You turned the beam ' + v + '°. Both the angle in and the angle out change by ' + w + '°. Add the two changes.'; };
    P.q = 'A mirror turns ' + w + '°. The lamp stays still. How far does the reflected beam turn?'; P.a = 2 * w + '°'; P.why = 'The angle in and the angle out both change by ' + w + '°.';
  }
  if (type === 'plan') {
    c = r.pick([1, 2, 4]); for (n = 0; n < 400; n++) {
      b = twice(lr.pick([25, 30, 35, 40, 45]), lr.pick([25, 30, 35, 40, 45])); var mm = at(b.m, dirTo(b.m, b.end), dist(b.m, b.end) * .5), rk = rock(mm, 34 * u), fs2 = at(b.m, b.A, b.t1 * .5), leg = lr.chance(.5) && b.t2 > 230 * u; if (leg) fs2 = at(b.m, b.B, b.t2 * .5);
      if (![[b.lamp, b.m], [b.m, b.m2], [b.m2, b.end]].every(function (z) { return clear(z[0], z[1], mm, 50 * u); }) || dist(b.m, b.end) < 170 * u) continue;
      var dk = null; for (var j = 0; j < 80 && !dk; j++) { var t = spot(80 * u); if ([[b.lamp, b.m], [b.m, b.m2], [b.m2, b.end]].every(function (z) { return clear(z[0], z[1], t, 78 * u); }) && dist(t, mm) > 95 * u) dk = t; } if (dk) break;
    }
    lamp(b.lamp, b.A + 180, 7); g = pearl(b.end, c, {r: 32 * u}); add('rock', mm, {pts: rk}); P.slots = [slot(fs2, 'filter', leg ? b.B : b.A), slot(b.m, 'mirror', b.a), slot(b.m2, 'mirror', b.a2)]; if (dk) P.slots.push(slot(dk, 'mirror', 0)); if (r.chance(.5)) P.slots.reverse();
    var S1 = P.slots.filter(function (s) { return s.x === b.m.x; })[0], S2 = P.slots.filter(function (s) { return s.x === b.m2.x; })[0], S0 = P.slots.filter(function (s) { return s.kind === 'filter'; })[0], M1 = {k: 'mirror', label: 'mirror', len: 116 * u, n: 1}, M2 = {k: 'mirror', label: 'mirror', len: 116 * u, n: 2};
    P.tray = [M1, M2].concat(r.shuffle([1, 2, 4]).map(filt)); [[M1, S1, b.a], [M2, S2, b.a2]].forEach(function (z) { var k = {p: z[0], name: 'mirror', get: function () { return z[0].a; }, set: function (v) { z[0].a = norm(v); }}; z[0].ctrl = k; P.steps.push(function (Z) { Z.place(z[0], z[1]); }, function (Z) { Z.set(k, z[2]); }); }); put(c, P.slots.indexOf(S0));
    P.free = 2; P.say = 'Plan a path around the rock. Make the pearl ' + NAME[c] + '.'; P.good = ['A good plan.', 'Two mirrors took the light around the rock, each with angle in = angle out. The filter let only ' + NAME[c] + ' light through.'];
    P.bad = function (v, res) { if (P.slots.filter(function (s) { return s.kind === 'mirror' && s.it; }).length < 2) return 'You need both mirrors. The first one must stand where the lamp points.'; var got = res.got(g); return !got ? 'No light reached the pearl. Follow the beam: at each mirror, angle in = angle out.' : 'The light arrives, but the pearl looks ' + NAME[got] + '. Choose the filter that lets only ' + NAME[c] + ' through.'; };
    P.q = 'You want ' + NAME[c] + ' light to go around a rock. What do you need?'; P.a = 'Two mirrors and a ' + NAME[c] + ' filter'; P.why = 'Light travels in straight lines, so each mirror changes its direction once.';
  }
  function rock(p, s) { var o = []; for (var k = 0; k < 8; k++) o.push(at(p, k * 45, s * (.78 + lr() * .34))); return o; }
  function finish() { P.F = F; return P; }
  return finish();
}
var PLAN = {
  bronze: [['aim', {live: true}], ['aim', {show: true}], ['predict'], ['aim'], ['predict', {trap: true}], ['two'], ['aim'], ['predict', {trap: true}]],
  silver: [['filter'], ['predict', {trap: true}], ['in'], ['mix'], ['black'], ['two'], ['out'], ['mix', {turn: true}], ['filter', {turn: true}]],
  gold: [['prism'], ['snell'], ['plan'], ['lens', {place: true}], ['tir'], ['turn'], ['mix3'], ['snell', {out: true}], ['plan'], ['black', {hard: true}], ['lens']]
};
function order(level, r) { var p = PLAN[level]; if (level === 'silver') return p.slice(0, 7).concat(r.shuffle(p.slice(7)).slice(0, 1)); if (level === 'gold') return p.slice(0, 7).concat(r.shuffle(p.slice(7)).slice(0, 1)); return p; }

/* ── the cave ── */
function cluster(x, y, rot, s, c, lit) {
  var b = lit ? COL[c] : mix(COL[c], '#3A2873', .66), d = lit ? mix(COL[c], '#5B2FA0', .35) : mix(COL[c], '#241650', .8), o = '';
  [[-24, 40, -22], [25, 46, 20], [0, 70, 0]].forEach(function (k) { o += '<g transform="translate(' + k[0] * .7 + ' 0) rotate(' + k[2] + ')"><path d="M-12 6V' + -k[1] * .72 + 'L0 ' + -k[1] + 'L12 ' + -k[1] * .72 + 'V6z" fill="' + b + '"/><path d="M2 6V' + -k[1] * .62 + 'L12 ' + -k[1] * .72 + 'V6z" fill="' + d + '" stroke="none"/><path d="M-12 ' + -k[1] * .72 + 'L2 ' + -k[1] * .62 + 'L12 ' + -k[1] * .72 + 'M2 ' + -k[1] * .62 + 'V6" fill="none" stroke-width="2"/></g>'; });
  return '<g transform="translate(' + x + ' ' + y + ') rotate(' + rot + ') scale(' + s + ')">' + (lit ? '<circle cy="-30" r="120" fill="url(#mmg' + c + ')"/>' : '') + '<g stroke="' + INK + '" stroke-width="3.6" stroke-linejoin="round">' + o + '</g></g>';
}
function grads() { return [1, 2, 3, 4, 5, 6, 7].map(function (c) { return '<radialGradient id="mmg' + c + '"><stop offset="0" stop-color="' + COL[c] + '" stop-opacity=".62"/><stop offset=".45" stop-color="' + COL[c] + '" stop-opacity=".2"/><stop offset="1" stop-color="' + COL[c] + '" stop-opacity="0"/></radialGradient>'; }).join(''); }
function cave(W, H, F) {
  var r = L.rng('cave9'), s = '', x, y, p = [], u = F.u;
  function spikes(yy, dir, lo, hi, col, gap, o) { var d = 'M-600 ' + yy; for (x = -600; x < W + 600;) { var w = r.int(gap, gap * 2) * u, h = r.int(lo, hi) * u; d += 'L' + (x + w * .32) + ' ' + (yy + dir * h * .3) + 'Q' + (x + w * .46) + ' ' + (yy + dir * h * .5) + ' ' + (x + w * .5) + ' ' + (yy + dir * h) + 'Q' + (x + w * .56) + ' ' + (yy + dir * h * .5) + ' ' + (x + w * .72) + ' ' + (yy + dir * h * .26) + 'L' + (x + w) + ' ' + yy; x += w; } return '<path d="' + d + 'V' + (dir > 0 ? -700 : H + 700) + 'H-600z" fill="' + col + '"' + (o || '') + '/>'; }
  s += '<defs>' + grads() + '<radialGradient id="mmbg" cx=".5" cy=".42" r=".72"><stop offset="0" stop-color="#6A45B8"/><stop offset=".45" stop-color="#43298A"/><stop offset="1" stop-color="#241556"/></radialGradient><linearGradient id="mmw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2C1A5E"/><stop offset="1" stop-color="#1B1040"/></linearGradient></defs>';
  s += '<rect x="-600" y="-600" width="' + (W + 1200) + '" height="' + (H + 1200) + '" fill="url(#mmbg)"/>' + spikes(0, 1, 120, 260, '#4A3096', 90) + spikes(H, -1, 130, 250, '#3F2885', 110) + '<ellipse cx="' + W * .5 + '" cy="' + (F.y1 - 6) + '" rx="' + W * .4 + '" ry="' + 46 * u + '" fill="#2FA6B8" opacity=".34"/><ellipse cx="' + W * .5 + '" cy="' + (F.y1 - 2) + '" rx="' + W * .27 + '" ry="' + 24 * u + '" fill="#7CF0DC" opacity=".22"/>' + [[.08, .25, 430, 5, .5], [.95, .8, 470, 6, .5], [.62, .02, 330, 4, .55], [.36, .98, 330, 6, .3], [.9, .12, 260, 1, .28]].map(function (q) { return '<circle cx="' + W * q[0] + '" cy="' + F.y1 * q[1] + '" r="' + q[2] * u + '" fill="url(#mmg' + q[3] + ')" opacity="' + q[4] + '"/>'; }).join('') + spikes(0, 1, 60, 130, '#372277', 70) + spikes(F.y1, -1, 24, 74, '#33206F', 80);
  /* the near wall: everything outside a jagged opening */
  function edge(ax, ay, bx, by, n, ox, oy) { for (var k = 0; k < n; k++) { var t = k / n, j = r.int(0, 20) * u; p.push((ax + (bx - ax) * t + ox * j).toFixed(0) + ' ' + (ay + (by - ay) * t + oy * j).toFixed(0)); } }
  edge(F.x0, F.y0, F.x1, F.y0, 26, 0, -.9); edge(F.x1, F.y0, F.x1, F.y1, 11, .9, 0); edge(F.x1, F.y1, F.x0, F.y1, 26, 0, .7); edge(F.x0, F.y1, F.x0, F.y0, 11, -.9, 0);
  s += '<path fill-rule="evenodd" d="M-600-600H' + (W + 600) + 'V' + (H + 600) + 'H-600zM' + p.join('L') + 'z" fill="url(#mmw)" stroke="' + INK + '" stroke-width="' + 5 * u + '" stroke-linejoin="round"/><path d="M' + p.join('L') + 'z" fill="none" stroke="#8B66DD" stroke-width="2.5" stroke-linejoin="round" opacity=".7"/>';
  (F.wide ? [170, 205, 480, 640, 668, 1010] : [92, 112, 210, 312]).forEach(function (z, i) { var h = (i % 2 ? 20 : 30) * u, c = ['#FF9AD5', '#7CF0DC', '#FFC46B'][i % 3], y = F.y1 + 7 * u; s += '<circle cx="' + z + '" cy="' + (y - h) + '" r="' + 46 * u + '" fill="url(#mmg' + [5, 6, 3][i % 3] + ')" opacity=".7"/><g stroke="' + INK + '" stroke-width="' + 3.2 * u + '" stroke-linejoin="round"><path d="M' + (z - 4 * u) + ' ' + y + 'V' + (y - h) + 'h' + 8 * u + 'V' + y + 'z" fill="#FFF1DC"/><path d="M' + (z - 17 * u) + ' ' + (y - h) + 'q' + 17 * u + ' ' + -30 * u + ' ' + 34 * u + ' 0z" fill="' + c + '"/></g>'; });
  for (var k = 0; k < 26; k++) { x = r.int(-560, W + 560); y = r.chance(.5) ? r.int(-300, 6) : r.int(H - 60, H + 300); s += '<path d="M' + x + ' ' + y + 'l' + r.int(12, 30) + ' ' + r.int(-9, 9) + 'l' + r.int(-6, 9) + ' ' + r.int(8, 20) + '" fill="none" stroke="#4A3096" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'; }
  return s;
}
function spots(F) { var a = F.x0, b = F.x1, t = F.y0, d = F.y1, u = F.u * .82; return F.wide ? [[a + 74, d + 6, 0, u, 5], [b - 90, d + 6, 0, u, 6], [a + 14, 150, 84, u * .8, 3], [b - 12, 190, -82, u * .8, 1], [330, d + 8, 4, u * .8, 2], [870, d + 8, -4, u * .8, 4], [250, t - 6, 176, u * .75, 6], [930, t - 6, 184, u * .75, 5]] : [[52, d + 5, 0, u, 5], [366, d + 5, 0, u, 6], [a + 4, 120, 84, u * .8, 3], [b - 4, 150, -82, u * .8, 1], [150, d + 6, 0, u * .7, 2], [270, d + 6, 0, u * .7, 4], [100, t - 4, 176, u * .7, 6], [320, t - 4, 184, u * .7, 5]]; }

/* ── parts, as pictures ── */
function face(x, y, s, awake) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" stroke="' + INK + '" stroke-width="3" stroke-linecap="round" fill="none">' + (awake ? '<path d="M-10 0q4-7 8 0M2 0q4-7 8 0"/><path d="M-6 6h12q-1 8-6 8t-6-8z" fill="#A92B1E"/>' : '<path d="M-10-2q4 5 8 0M2-2q4 5 8 0M-2 8h4"/>') + '</g>'; }
function drawGem(p, c, on, tag) { // c: the light that comes back to our eyes
  var r = p.r, s = r / 26, pearl = p.k === 'pearl', body = c ? COL[c] : pearl ? '#8D84B4' : mix(COL[p.c], '#1D1242', .62), sh = c ? mix(COL[c], '#5B2FA0', .28) : pearl ? '#6E6598' : mix(COL[p.c], '#1D1242', .78);
  return '<g transform="translate(' + p.x + ' ' + p.y + ')">' + (c ? '<circle r="' + r * 3.4 + '" fill="url(#mmg' + c + ')"/>' : '') + (pearl ? '<circle r="' + (r + 7 * s) + '" fill="none" stroke="' + COL[p.c] + '" stroke-width="' + 5 * s + '" stroke-dasharray="' + 9 * s + ' ' + 6 * s + '"/>' : '') + '<g transform="scale(' + s + ')" stroke="' + INK + '" stroke-width="3.6" stroke-linejoin="round">' +
    (pearl ? '<circle r="26" fill="' + body + '"/><path d="M-16-10q5-9 15-10" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>' : '<path d="M0-28L23-13V13L0 28L-23 13V-13z" fill="' + body + '"/><path d="M0-28L23-13L8-9L-8-9L-23-13zM23 13L0 28L-23 13L-8 12L8 12z" fill="' + sh + '" stroke-width="2"/><path d="M0-28L23-13V13L0 28L-23 13V-13z" fill="none"/>') + '</g>' + face(0, 0, s, on) + (tag ? txt(0, r + (p.r > 24 ? 27 : 24), tag, p.r > 24 ? 20 : 19, COL[p.c]) : '') + '</g>';
}
function txt(x, y, t, s, col) { return '<text x="' + x + '" y="' + y + '" font-size="' + s + '" font-weight="700" text-anchor="middle" fill="' + ({'#FF4B57': '#FFA3A8', '#4F8DFF': '#A9C6FF'}[col] || col || '#FFF6E0') + '" stroke="' + INK + '" stroke-width="5" paint-order="stroke" stroke-linejoin="round">' + t + '</text>'; }
function drawLamp(p, u, on) { var c = COL[p.c], w = p.slim ? .62 : 1; return '<g transform="translate(' + p.x + ' ' + p.y + ') rotate(' + p.a + ') scale(' + u * w + ')" stroke="' + INK + '" stroke-width="3.8" stroke-linejoin="round"><path d="M-66-15h38l14-9h14v48h-14l-14-9h-38q-8-15 0-30z" fill="#E9A93C"/><path d="M-28-15v30M-50-15v30" stroke-width="3"/><path d="M-60-9h24" stroke="#FFE9A8" stroke-width="4" stroke-linecap="round"/><path d="M-6-24h8v48h-8z" fill="' + (on ? c : mix(c, '#33264F', .45)) + '"/></g>'; }
function drawMirror(p, u, hot, back) { var h = p.len / 2, k = ''; for (var y = -h + 6; y < h - 4; y += 13 * u) k += 'M' + -6 * u + ' ' + y + 'l' + -9 * u + ' ' + 9 * u; return '<g transform="translate(' + p.x + ' ' + p.y + ') rotate(' + p.a + ')"' + (back ? ' opacity=".5"' : '') + '>' + (hot ? '<rect x="' + -22 * u + '" y="' + (-h - 9 * u) + '" width="' + 36 * u + '" height="' + (2 * h + 18 * u) + '" rx="' + 15 * u + '" fill="#FFE04A" opacity=".28"/>' : '') + '<path d="' + k + '" stroke="#C9B6F2" stroke-width="' + 3 * u + '" stroke-linecap="round"/><rect x="' + -9 * u + '" y="' + -h + '" width="' + 10 * u + '" height="' + 2 * h + '" rx="3" fill="#CDEFFF" stroke="' + INK + '" stroke-width="' + 3.4 * u + '"/><path d="M' + -3 * u + ' ' + (-h + 9 * u) + 'V' + (-h * .2) + '" stroke="#fff" stroke-width="' + 3.4 * u + '" stroke-linecap="round"/>' + (p.turn || p.ctrl ? [-1, 1].map(function (z) { return '<circle cx="' + -5 * u + '" cy="' + z * h + '" r="' + 9 * u + '" fill="#FFE04A" stroke="' + INK + '" stroke-width="' + 3.4 * u + '"/>'; }).join('') : '') + '</g>'; }
function drawFilter(p, u) { return '<g transform="translate(' + p.x + ' ' + p.y + ') rotate(' + p.a + ')" stroke="' + INK + '" stroke-width="' + 3.6 * u + '" stroke-linejoin="round"><rect x="' + -8 * u + '" y="' + -40 * u + '" width="' + 16 * u + '" height="' + 80 * u + '" rx="' + 6 * u + '" fill="' + COL[p.c] + '" fill-opacity=".82"/><path d="M' + -11 * u + ' ' + -40 * u + 'h' + 22 * u + 'M' + -11 * u + ' ' + 40 * u + 'h' + 22 * u + '" stroke="#E9A93C" stroke-width="' + 7 * u + '" stroke-linecap="round"/></g>'; }
function drawLens(p) { var h = p.len / 2, b = p.f > 250 || p.f > 180 && h < 90 ? 15 : p.f > 150 ? 19 : p.f > 90 ? 25 : 34; return '<g transform="translate(' + p.x + ' ' + p.y + ') rotate(' + p.a + ')"><path d="M0 ' + -h + 'Q' + b * 2 + ' 0 0 ' + h + 'Q' + -b * 2 + ' 0 0 ' + -h + 'z" fill="#A9ECFF" fill-opacity=".42" stroke="#E6FAFF" stroke-width="3.5" stroke-linejoin="round"/></g>'; }
function arc(p, a, b, R, t, col, fs, far) { var d = norm(b - a), q = at(p, a, R), e = at(p, b, R), k = at(p, Math.abs(d) < 13 ? b + (d < 0 ? -9 : 9) : a + d / 2, R + (far || fs * 1.25)); return '<path d="M' + q.x + ' ' + q.y + 'A' + R + ' ' + R + ' 0 0 ' + (d > 0 ? 1 : 0) + ' ' + e.x + ' ' + e.y + '" fill="none" stroke="' + INK + '" stroke-width="7"/><path d="M' + q.x + ' ' + q.y + 'A' + R + ' ' + R + ' 0 0 ' + (d > 0 ? 1 : 0) + ' ' + e.x + ' ' + e.y + '" fill="none" stroke="' + col + '" stroke-width="4"/>' + txt(k.x, k.y + fs * .36, t, fs, col); }
function protractor(p, a, R, u, bare) {
  var s = '', q = at(p, a - 90, R), e = at(p, a + 90, R), fs = u < 1 ? 15 : 19; s += '<path d="M' + q.x + ' ' + q.y + 'A' + R + ' ' + R + ' 0 0 1 ' + e.x + ' ' + e.y + 'z" fill="#E9F6FF" fill-opacity=".15" stroke="#E9F6FF" stroke-width="2.5" stroke-opacity=".8"/>';
  for (var k = -90; k <= 90; k += 5) { var o = at(p, a + k, R), i = at(p, a + k, R - (k % 10 ? 7 : 14) * u); s += '<path d="M' + o.x + ' ' + o.y + 'L' + i.x + ' ' + i.y + '" stroke="#E9F6FF" stroke-width="' + (k % 10 ? 1.6 : 2.6) + '"/>'; if (k % 20 === 0 && k && !bare) { var t = at(p, a + k, R - 28 * u); s += '<text x="' + t.x + '" y="' + (t.y + fs * .35) + '" font-size="' + fs + '" text-anchor="middle" fill="#F3FAFF">' + Math.abs(k) + '</text>'; } } return s;
}
function normal(p, a, l, u, name) { var e = at(p, a, l), t = at(p, a, l + 20 * u); return '<path d="M' + p.x + ' ' + p.y + 'L' + e.x + ' ' + e.y + '" stroke="#fff" stroke-width="2.6" stroke-dasharray="9 7"/>' + (name ? txt(t.x, t.y + 6, 'normal', u < 1 ? 15 : 19) : ''); }

function start(g) {
  var F = field(g.wide), u = F.u, plan = order(g.level, g.rng), ROUNDS_ = plan.length, n = 0, bad = [], P, busy = true, sel = null, pick = null, tries = 0, beam = null, ghost = null, drag = null, res = null, step = 0, lit = [], seen = {}, clock = 0, woke = false, seeds = plan.map(function () { return g.rng.int(1, 1e9); });
  g.svg(cave(g.W, g.H, F)); var clus = g.svg('', 'mrm-top'), sv = g.svg('', 'mrm-f'), cv = g.canvas('mrm-top'), top = g.svg('', 'mrm-top'), x = cv.ctx, ctl = g.div('mrm-ctl', '', g.wide ? 30 : 8, g.wide ? 502 : 462, g.wide ? 1140 : 404, g.wide ? 92 : 172), SP = spots(F);
  var motes = []; for (var k = 0; k < 26; k++) motes.push({x: Math.random() * g.W, y: Math.random() * F.y1, s: 1 + Math.random() * 2, p: Math.random() * 6});
  function all() { return P.parts.concat(P.slots.filter(function (s) { return s.it; }).map(function (s) { return s.it; })); }
  function crystals() { clus.innerHTML = SP.map(function (s, i) { return cluster(s[0], s[1], s[2], s[3], s[4], lit.indexOf(i) >= 0); }).join(''); }

  function next() {
    if (n >= ROUNDS_) return g.end({line: 'You lit ' + ROUNDS_ + ' crystals, ' + (ROUNDS_ - bad.length) + ' of them right first time. The cave is awake.'});
    var t = plan[n], q = L.rng('s' + seeds[n]), tried = 0; do { P = make(t[0], q, F, t[1]); } while ((!sound(P) || seen[P.q] && tried < 25) && ++tried < 60); seen[P.q] = 1;
    tries = 0; step = 0; sel = P.ctrls[0] || null; pick = null; beam = ghost = res = null; woke = false; busy = false; P.slots.forEach(function (s) { if (s.it) seat(s.it, s); });
    g.dots(n, ROUNDS_, bad); g.say(P.say); if (P.tray.length === 1 && !P.slots.some(function (s) { return s.it; })) pick = P.tray[0]; if (P.live) relight(); draw(); controls(); if (P.demo) fire(true);
  }
  function seat(it, s) { s.it = it; it.x = s.x; it.y = s.y; if (it.k === 'filter') { it.a = s.a; it.len = 80 * u; } if (it.k === 'lens') it.a = s.a; if (it.k === 'mirror' && it.a == null) { var l = P.parts.filter(function (p) { return p.k === 'lamp'; })[0]; it.a = Math.round(dirTo(s, l)); } }

  /* ── what the player can do: turn or move the chosen thing, place a part, switch a lamp, light it ── */
  var Z = {
    set: function (c, v) { if (busy || g.paused) return; off(); sel = c; c.set(v); if (P.live) relight(); draw(); },
    place: function (it, s) { if (busy || g.paused) return; if (it.k !== s.kind) { g.say(s.kind === 'filter' ? 'That frame holds a filter.' : 'That stand holds a ' + (s.kind === 'gem' ? 'crystal' : s.kind) + '.'); g.sfx('bump'); return; } off(); P.slots.forEach(function (z) { if (z.it === it) z.it = null; }); seat(it, s); sel = it.ctrl || sel; pick = null; g.sfx('pop'); g.say(P.say); draw(); controls(); },
    toggle: function (l, v) { if (busy || g.paused) return; off(); l.on = v == null ? !l.on : v; g.sfx('tick'); var f = (P.feeds || []).filter(function (z) { return z.l === l; })[0]; if (f && f.m && l.on) sel = P.ctrls.filter(function (c) { return c.p === f.m; })[0]; draw(); controls(); }
  };
  function off() { if (beam && !P.live) { beam = null; res = null; top.innerHTML = ''; } }
  function relight() { res = light(all(), F); beam = {rays: res.rays, t: 9}; }
  function longest() { return Math.max.apply(0, beam.rays.map(function (r) { return len(r.pts); }).concat(1)); }
  function len(p) { for (var l = 0, i = 1; i < p.length; i++) l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return l; }
  function fire(demo) {
    if (busy || g.paused) return; busy = true; pick = null; ghost = null; g.sfx('up'); draw(); res = light(all(), F); beam = {rays: res.rays, t: 0}; if (!res.rays.length) { busy = false; beam = null; g.say('Switch on at least one lamp.'); return; }
    controls(); g.wait(g.still ? 200 : longest() / (1.5 * u) + 260).then(function () { woke = true; draw(); if (demo) { busy = false; controls(); return; } return res.ok && targets().length >= (P.need || 1) ? win() : miss(); });
  }
  function win() {
    busy = true; woke = true; if (P.live) controls(); var ok = tries <= P.free; if (P.fin) P.fin(res.rays[0].ev.filter(function (e) { return e.t === 'mirror' || e.t === 'tir'; }).map(function (e) { return Math.round(e.i); })); if (!ok) bad.push(n); var t = targets()[0]; lit.push(n); crystals(); draw(); g.ok(Math.max(75, Math.min(g.W - 75, t.x)), Math.max(70, t.y), 'Awake!');
    g.log({ok: ok, q: P.q, a: P.a, why: P.why, skill: P.type}); g.wait(g.still ? 500 : 1300).then(function () { return g.feedback({ok: true, title: P.good[0], why: P.good[1], next: n === ROUNDS_ - 1 ? 'Finish' : 'Next cave'}); }).then(function () { n++; next(); });
  }
  function targets() { return all().filter(function (p) { return p.k === 'gem' || p.k === 'pearl'; }); }
  function miss() {
    tries++; g.no(); var why = P.bad ? P.bad(sel ? sel.get() : 0, res) : reason(); if (tries === 1 && P.free) why += ' <b>That was a free test.</b>';
    return g.wait(500).then(function () { return g.feedback({ok: false, title: P.type === 'mix' || P.type === 'filter' || P.type === 'black' || P.type === 'mix3' ? 'Look at the colour.' : 'Look where the light went.', why: why, next: 'Try again'}); }).then(function () { ghost = beam ? beam.rays : null; beam = null; res = null; woke = false; busy = false; top.innerHTML = ''; draw(); controls(); });
  }
  function reason() { // follow the light and name the first thing that went wrong
    for (var i = 0; i < P.chain.length; i++) {
      var m = P.chain[i][0], t = P.chain[i][1]; if (m.lamp && !m.lamp.on) continue; var e = null, r = null; res.rays.forEach(function (q) { q.ev.forEach(function (v, j) { if (v.p === m && !e) { e = v; r = q.ev[j + 1]; } }); }); if (!e) continue;
      if (e.t === 'back') return 'The beam hit the back of the mirror. Only the shiny side reflects.'; if (r && r.p === t || r && r.p.k === 'filter') continue;
      var need = Math.abs(Math.round(norm(dirTo(m, t) - m.a))), it = t.k === 'mirror' ? 'Mirror ' + t.n : t.k === 'gem' ? 'The crystal' : 'The pearl', side = norm(e.from - m.a) * norm(dirTo(m, t) - m.a) > 0;
      return (m.n ? 'At mirror ' + m.n + ' the' : 'The') + ' beam came in at ' + Math.round(e.i) + '° and left at ' + Math.round(e.i) + '°. ' + it + ' is ' + need + '° from the normal' + (side ? ', on the same side as the lamp' : '') + '. Turn the mirror until the two angles match.';
    }
    var t0 = targets()[0], got = res.got(t0), f = P.slots.filter(function (s) { return s.it && s.it.k === 'filter'; })[0];
    if (P.type === 'mix' || P.type === 'mix3') return 'You mixed ' + sum(got) + '. That makes ' + NAME[got] + '. Which lights add up to ' + NAME[t0.c] + '?' + (tries > 1 ? ' Try ' + sum(t0.c) + '.' : '');
    if (P.type === 'black') return 'A ' + NAME[f.it.c] + ' filter lets only ' + sum(f.it.c).replace('+', 'and') + ' light through. The crystal reflects only ' + NAME[t0.c] + ' light, so it stays black.';
    if (!f) return 'White light makes a white pearl look white. Take some colours away with a filter.';
    return 'The ' + NAME[f.it.c] + ' filter lets only ' + NAME[f.it.c] + ' light through and absorbs the rest. So the pearl looks ' + NAME[got] + '.';
  }

  /* ── pictures ── */
  function draw() {
    var s = '', fs = u < 1 ? 16 : 21, A = all(), mir = sel && sel.p.k === 'mirror' && P.ctrls.concat(P.tray.map(function (t) { return t.ctrl; })).indexOf(sel) >= 0 && A.indexOf(sel.p) >= 0 ? sel.p : null, on = woke || P.live;
    P.slots.forEach(function (z, i) { s += '<g class="mrm-s"><ellipse cx="' + z.x + '" cy="' + (z.y + 3) + '" rx="' + z.r + '" ry="' + z.r + '" fill="#1B1040" fill-opacity=".55" stroke="' + (pick && pick.k === z.kind ? '#FFE04A' : '#C9B6F2') + '" stroke-width="' + (pick && pick.k === z.kind ? 4.5 : 3) + '" stroke-dasharray="8 6"' + (pick && pick.k === z.kind ? ' class="mrm-p"' : '') + '/>' + (z.it ? '' : txt(z.x, z.y + 8, 'ABCDE'[i], u < 1 ? 17 : 22, '#E3D6FF')) + '</g>'; });
    /* the straight path from each lamp, as far as the first thing it meets */
    A.forEach(function (p) { if (p.k !== 'lamp' || p.on === false && !P.feeds) return; var hard = A.filter(function (z) { return z.k !== 'filter' && z.k !== 'gem' && z.k !== 'pearl' && z.k !== 'lens'; }), t = trace(P.type === 'prism' ? [] : hard, {x: p.x, y: p.y, a: p.a, c: 1}, F), e = P.both ? [targetsMid().x, targetsMid().y] : t.pts[1]; if (P.type === 'lens') return; s += line([p.x, p.y], e, COL[p.c], p.on === false ? .3 : .75); });
    if (P.axis) { var q = P.axis, tk = '', zz = at(q.g, q.a, 40 * q.cm); s += F.wide ? '<rect x="' + (Math.min(q.g.x, zz.x) - 40) + '" y="' + (F.y1 - 58) + '" width="480" height="54" rx="14" fill="#1B1040" opacity=".82"/>' : '<rect x="' + (F.x0 + 6) + '" y="' + (Math.min(q.g.y, zz.y) - 16) + '" width="40" height="312" rx="12" fill="#1B1040" opacity=".82"/>'; for (var d = 0; d <= 40; d += 10) { var z = at(q.g, q.a, d * q.cm), o = F.wide ? {x: z.x, y: F.y1 - 34} : {x: F.x0 + 26, y: z.y}; tk += F.wide ? '<path d="M' + o.x + ' ' + (o.y - 14) + 'v14" stroke="#FFF6E0" stroke-width="3"/>' + txt(o.x, o.y + 22, d + (d ? '' : ' cm'), 19) : '<path d="M' + (o.x + 14) + ' ' + o.y + 'h-12" stroke="#FFF6E0" stroke-width="3"/>' + txt(o.x - 6, o.y + 5, d, 15); } var z0 = at(q.g, q.a, 40 * q.cm); s += (F.wide ? '<path d="M' + q.g.x + ' ' + (F.y1 - 34) + 'H' + z0.x + '" stroke="#FFF6E0" stroke-width="3"/>' : '<path d="M' + (F.x0 + 28) + ' ' + q.g.y + 'V' + z0.y + '" stroke="#FFF6E0" stroke-width="3"/>'); s += tk; }
    A.forEach(function (p) {
      if (p.k === 'half') { var a = at(p, p.a - 90, p.R), b = at(p, p.a + 90, p.R); s += '<path d="M' + a.x + ' ' + a.y + 'A' + p.R + ' ' + p.R + ' 0 0 0 ' + b.x + ' ' + b.y + 'z" fill="#A9ECFF" fill-opacity=".34" stroke="#E6FAFF" stroke-width="4" stroke-linejoin="round"/>'; var w = at(p, p.a + 180 - P.gs * 44, p.R * .72); if (P.type !== 'tir') s += txt(w.x, w.y + 6, 'glass', u < 1 ? 15 : 19, '#D8F6FF'); }
      if (p.k === 'prism') s += '<path d="M' + p.pts.map(function (q) { return q.x + ' ' + q.y; }).join('L') + 'z" fill="#A9ECFF" fill-opacity=".36" stroke="#E6FAFF" stroke-width="4.5" stroke-linejoin="round"/>';
      if (p.k === 'rock') s += '<path d="M' + p.pts.map(function (q) { return q.x + ' ' + q.y; }).join('L') + 'z" fill="#B07A5E" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/><path d="M' + (p.x - 14 * u) + ' ' + (p.y - 12 * u) + 'l' + 14 * u + ' ' + -6 * u + 'l' + 10 * u + ' ' + 9 * u + '" fill="none" stroke="#E9BE9C" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>';
    });
    if (P.normal && !woke) s += normal(P.normal, P.normal.a, (P.both ? P.parts[0].R + 34 : 150 * u), u, true) + (P.both ? normal(P.normal, P.normal.a + 180, P.parts[0].R + 34, u) : '');
    if (P.type === 'tir') s += protractor(P.normal, P.normal.a, P.parts[0].R - 3, u * .9);
    if (P.old && !woke) { var O = P.old, z2 = at(O.p, O.B, O.R + 30 * u); s += drawMirror(Object.assign({}, O.p, {a: O.a}), u, 0, 1) + line([O.p.x, O.p.y], [z2.x, z2.y], '#fff', .5) + arc(O.p, O.a + 90 * O.sd, O.p.a + 90 * O.sd, 74 * u, O.w + '°', '#FFB38A', fs); }
    if (mir && !woke) {
      var ar = '', bare = P.show && !P.live; s += protractor(mir, mir.a, 150 * u, u, bare) + normal(mir, mir.a, 168 * u, u, true);
      A.forEach(function (p) { if (p === mir || p.k === 'rock' || p.k === 'filter' || P.feeds && p.k === 'lamp' && p !== mir.lamp) return; var a = dirTo(mir, p), v = norm(a - mir.a); if (Math.abs(v) > 89) return; var e = at(mir, a, dist(mir, p)); s += '<path d="M' + mir.x + ' ' + mir.y + 'L' + e.x + ' ' + e.y + '" stroke="#FFF6E0" stroke-width="2.5" stroke-dasharray="2 8" stroke-linecap="round" opacity=".85"/>'; if (bare) ar += arc(mir, mir.a, a, (p.k === 'lamp' ? 64 : 84) * u, Math.round(Math.abs(v)) + '°', p.k === 'lamp' ? '#FFE04A' : '#7CF0DC', fs); }); s += ar;
    }
    if (P.arc) { var c = P.arc, a0 = at(c.p, c.base, c.R), a1 = at(c.p, c.base + c.sg * 85, c.R); s += '<path d="M' + a0.x + ' ' + a0.y + 'A' + c.R + ' ' + c.R + ' 0 0 ' + (c.sg > 0 ? 1 : 0) + ' ' + a1.x + ' ' + a1.y + '" fill="none" stroke="#C9B6F2" stroke-width="3" stroke-dasharray="3 8" stroke-linecap="round"/>'; if (!woke) s += line([c.p.x, c.p.y], [sel.p.x, sel.p.y], '#FFF6E0', .5); }
    A.forEach(function (p) { if (p.k === 'mirror') { s += drawMirror(p, u, mir === p); if (p.n && !woke && (P.slots.length ? 1 : p.n)) { var b = at(p, p.a + 180, 34 * u); s += txt(b.x, b.y + 7, p.n, fs, '#FFE04A'); } } if (p.k === 'filter') s += drawFilter(p, u); if (p.k === 'lens') s += drawLens(p); if (p.k === 'lamp') { s += drawLamp(p, u, p.on !== false); if (P.feeds) { var q = at(p, p.a + 180, 34 * u), hz = Math.abs(cos(p.a)) > .5; s += txt(q.x + (hz ? 0 : 52 * u), q.y + (hz ? 48 * u : 6), NAME[p.c] + (p.on ? ' on' : ''), u < 1 ? 15 : 19, p.on ? '#fff' : COL[p.c]); } } });
    A.forEach(function (p) { if (p.k !== 'gem' && p.k !== 'pearl') return; var m = on && res ? res.got(p) : 0, look = p.k === 'pearl' ? m : m & p.c, ok = !!(on && res && res.lit(p)); s += drawGem(p, look, ok, p.k === 'pearl' || p.name ? NAME[p.c] : ''); if (P.type === 'prism') { var pr = P.parts[0], tg = at(p, dirTo(pr, p), p.r + (F.wide ? 32 : 20)); s += txt(tg.x, tg.y + 6, NAME[p.c], F.wide ? 19 : 15, COL[p.c]); } if (P.arc && p.carry) { var b = at(P.arc.p, dirTo(P.arc.p, p), P.arc.R + (F.wide ? 50 : 34)); s += txt(b.x, b.y + 7, (F.wide ? P.arc.tag : '') + P.arc.q.v + '°', fs + 2, '#fff'); } });
    if (P.arcs && !woke) P.arcs.forEach(function (a) { s += arc(a.p, a.a, a.b, (a.out ? 60 : 66) * u, a.t, a.col, fs); });
    sv.innerHTML = s; top.innerHTML = on && res && P.type !== 'prism' && P.type !== 'lens' && P.type.indexOf('mix') < 0 ? angles(fs) : '';
  }
  function targetsMid() { return P.parts.filter(function (p) { return p.k === 'half'; })[0]; }
  function line(a, b, col, o) { return '<path d="M' + a[0] + ' ' + a[1] + 'L' + b[0] + ' ' + b[1] + '" stroke="' + col + '" stroke-width="3" stroke-dasharray="4 9" stroke-linecap="round" opacity="' + o + '"/>'; }
  function angles(fs) { // both angles at every surface the light met, measured from the normal
    var s = '', r = res.rays.slice().sort(function (a, b) { return b.ev.length - a.ev.length; })[0]; if (r) r.ev.forEach(function (e) { if (['mirror', 'in', 'out', 'tir'].indexOf(e.t) < 0 || e.p.k === 'half' && e.i < 1) return; var N = Math.abs(norm(e.n - e.from)) < 90 ? e.n : e.n + 180, o = e.t === 'in' || e.t === 'out' ? N + 180 : N; s += normal(e, N, 118 * u, u) + (o !== N ? normal(e, o, 118 * u, u) : '') + arc(e, N, e.from, 56 * u, Math.round(e.i) + '°', '#FFE04A', fs) + arc(e, o, e.to, 72 * u, Math.round(e.r) + '°', '#7CF0DC', fs); }); return s;
  }
  function controls() {
    var h = '', c = sel, dis = busy ? ' disabled' : ''; function ar(d) { return '<svg viewBox="0 0 24 24" class="mrm-ar"' + (d < 0 ? ' style="transform:scaleX(-1)"' : '') + '><path d="M4 13a8 8 0 1 1 3 6M20 4v6h-6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>'; }
    if (P.tray.length) h += '<div class="mrm-tray">' + P.tray.map(function (t, i) { var used = P.slots.some(function (s) { return s.it === t; }); return '<button type="button" class="mrm-it' + (used ? ' used' : '') + '" data-t="' + i + '" aria-pressed="' + (pick === t) + '"' + dis + '>' + icon(t) + '<span>' + t.label + (t.n ? ' ' + t.n : '') + '</span></button>'; }).join('') + '</div>';
    if (P.card) h += '<div class="mrm-card">' + P.card + '</div>';
    if (c && (P.ctrls.indexOf(c) >= 0 || P.slots.some(function (s) { return s.it && s.it.ctrl === c; }))) { var m = c.name === 'mirror', st = c.step === 5 ? [-5, 5] : [-5, -1, 1, 5]; h += '<div class="mrm-turn">' + (!P.tray.length ? '<b>' + (m ? 'Turn mirror' + (c.p.n ? ' ' + c.p.n : '') : c.name === 'lamp' ? 'Move the lamp' : 'Move the crystal') + '</b>' : '') + st.map(function (v) { return '<button type="button" class="llg-key" data-d="' + v + '" aria-label="' + (v < 0 ? 'less ' : 'more ') + Math.abs(v) + ' degrees"' + dis + '>' + (m ? ar(v) + Math.abs(v) + '°' : (v < 0 ? M_ : '+') + Math.abs(v) + '°') + '</button>'; }).join('') + '</div>'; }
    if (!P.live) h += '<button type="button" class="llg-key mrm-go" data-fire' + dis + '><svg viewBox="0 0 24 24"><path d="M12 3v8M6.5 6.5a8 8 0 1 0 11 0" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>Lamp' + (P.feeds ? 's' : '') + ' on</button>';
    ctl.innerHTML = h; ctl.querySelectorAll('[data-t]').forEach(function (b) { var t = P.tray[+b.dataset.t], gh; g.drag(b, {can: function () { return !busy; }, move: function (p) { if (!gh) { gh = g.div('mrm-gh', icon(t)); pick = t; draw(); } gh.style.left = p.x + 'px'; gh.style.top = p.y + 'px'; }, end: function (p, moved) { if (gh) gh.remove(); gh = null; if (!moved) return; swallow = Date.now(); var s = near(p, 62 * u); if (s) Z.place(t, s); else { pick = null; draw(); controls(); } }}); });
  }
  var swallow = 0, M_ = L.MINUS;
  function icon(t) { var v = t.k === 'filter' ? drawFilter({x: 0, y: 0, a: 0, c: t.c}, .56) : t.k === 'gem' ? drawGem({k: 'gem', x: 0, y: 0, r: 21, c: t.c}, t.c, false, '') : t.k === 'mirror' ? drawMirror({x: 0, y: 0, a: 0, len: 50}, .7) : drawLens({x: 0, y: 0, a: 0, len: 52, f: t.f}).replace('#A9ECFF', '#2FA6B8').replace('#E6FAFF', INK); return '<svg viewBox="-26 -28 52 56">' + v + '</svg>'; }
  function near(p, d) { var b = null; P.slots.forEach(function (s) { var q = dist(p, s); if (q < d) { d = q; b = s; } }); return b; }

  g.on(ctl, 'click', function (ev) {
    var b = ev.target.closest('button'); if (!b || busy || g.paused) return; var d = b.dataset;
    if (d.t) { if (Date.now() - swallow < 80) return; var t = P.tray[+d.t]; pick = pick === t && P.tray.length > 1 ? null : t; g.sfx('tick'); var fr = P.slots.filter(function (s) { return s.kind === (pick || {}).k; }); if (pick && fr.length === 1) { Z.place(t, fr[0]); return; } if (pick) g.say('Now tap a stand for it.'); else g.say(P.say); draw(); controls(); }
    else if (d.d) nudge(+d.d); else if ('fire' in d) fire();
  });
  function nudge(v) { if (!sel || busy) return; g.sfx('tick'); Z.set(sel, sel.get() + v); if (P.live) liveCheck(); }
  function liveCheck() { if (res && res.ok && targets().length && !busy) win(); }
  g.drag(sv, {can: function () { return !busy; }, start: function (p) {
    drag = null; var l = P.parts.filter(function (q) { return q.tap && dist(p, at(q, q.a + 180, 34 * u)) < 52 * u; })[0]; if (l) return Z.toggle(l);
    var s = near(p, 52 * u); if (pick && s) return Z.place(pick, s);
    var cs = P.ctrls.concat(P.slots.filter(function (z) { return z.it && z.it.ctrl; }).map(function (z) { return z.it.ctrl; })), b = null, d = 84 * u; cs.forEach(function (c) { var q = dist(p, c.p); if (q < d) { d = q; b = c; } });
    if (!b && P.arc && Math.abs(dist(p, P.arc.p) - P.arc.R) < 60 * u) b = sel; if (b) { sel = b; drag = {c: b, v: b.get(), a: dirTo(b.p, p), last: b.get()}; draw(); controls(); return; }
    if (s && s.it) { P.slots.forEach(function (z) { if (z === s) { off(); z.it = null; } }); g.sfx('pop'); draw(); controls(); }
  }, move: function (p) { if (!drag || busy) return; var c = drag.c, v = c.from ? c.from(p) : dist(p, c.p) < 16 * u ? null : Math.round(drag.v + norm(dirTo(c.p, p) - drag.a)); if (v == null || v < -40 && c.from) return; if (c.from) v = Math.max(0, v); Z.set(c, v); }, end: function () { drag = null; if (P.live) liveCheck(); }}); sv.style.cursor = 'default';
  g.key = function (k, e) {
    if (/^Arrow/.test(k)) { e.preventDefault(); nudge(sel && sel.step === 5 ? (k === 'ArrowLeft' || k === 'ArrowDown' ? -5 : 5) : {ArrowLeft: -1, ArrowRight: 1, ArrowDown: -5, ArrowUp: 5}[k]); }
    else if (k === 'l' && !P.live) fire(); else if (k === 'n') { var cs = P.ctrls.concat(P.slots.filter(function (z) { return z.it && z.it.ctrl; }).map(function (z) { return z.it.ctrl; })); if (cs.length && !busy) { sel = cs[(cs.indexOf(sel) + 1) % cs.length]; draw(); controls(); } }
    else if (/^[a-e]$/.test(k) && pick) { var s = P.slots['abcde'.indexOf(k)]; if (s) Z.place(pick, s); } else if (/^[1-3]$/.test(k) && P.feeds) Z.toggle(P.feeds[+k - 1].l);
  };

  /* ── light on the canvas: red, green and blue are added together ── */
  g.loop(function (dt) {
    clock += dt; if (beam) beam.t += dt; x.clearRect(0, 0, g.W, g.H); x.lineCap = 'round'; x.lineJoin = 'round';
    if (ghost && !beam) { x.setLineDash([3, 10]); x.lineWidth = 3; ghost.forEach(function (r, i) { if (i && ghost[i - 1].lamp === r.lamp && P.type !== 'prism') return; x.strokeStyle = 'rgba(' + CH[r.c] + ',.75)'; path(r.pts, 1e9); x.stroke(); }); x.setLineDash([]); }
    x.globalCompositeOperation = 'lighter';
    motes.forEach(function (m) { if (!g.still) { m.y -= dt * 6 * m.s; m.x += Math.sin(clock * .5 + m.p) * dt * 5; if (m.y < 0) m.y = F.y1; } x.fillStyle = 'rgba(220,200,255,' + (.16 + .14 * Math.sin(clock * 1.4 + m.p)) + ')'; x.beginPath(); x.arc(m.x, m.y, m.s * u * 1.2, 0, 7); x.fill(); });
    if (beam) { var hd = g.still ? 1e9 : beam.t * 1500 * u; beam.rays.forEach(function (r) {
      [[30, .09], [17, .16], [8, .5], [3.4, .95]].forEach(function (w) { x.strokeStyle = 'rgba(' + CH[r.c] + ',' + w[1] + ')'; x.lineWidth = w[0] * u; path(r.pts, hd); x.stroke(); });
      var T = len(r.pts); if (!g.still) for (var d = clock * 150 % 70; d < Math.min(hd, T); d += 70) { var q = along(r.pts, d); x.fillStyle = 'rgba(' + CH[r.c] + ',.8)'; x.beginPath(); x.arc(q[0], q[1], 3.6 * u, 0, 7); x.fill(); }
      if (hd >= T && !(r.end && r.end.k === 'filter')) { var e = r.pts[r.pts.length - 1], R = (r.end && r.end.r ? 15 : 26) * u * (1 + .08 * Math.sin(clock * 5)), G = x.createRadialGradient(e[0], e[1], 0, e[0], e[1], R); G.addColorStop(0, 'rgba(' + CH[r.c] + ',.95)'); G.addColorStop(1, 'rgba(' + CH[r.c] + ',0)'); x.fillStyle = G; x.beginPath(); x.arc(e[0], e[1], R, 0, 7); x.fill(); }
    }); }
    x.globalCompositeOperation = 'source-over';
  });
  function path(p, h) { x.beginPath(); x.moveTo(p[0][0], p[0][1]); for (var i = 1; i < p.length && h > 0; i++) { var l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]), t = Math.min(1, h / (l || 1)); x.lineTo(p[i - 1][0] + (p[i][0] - p[i - 1][0]) * t, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * t); h -= l; } }
  function along(p, h) { for (var i = 1; i < p.length; i++) { var l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (h <= l) return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * h / l, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * h / l]; h -= l; } return p[p.length - 1]; }

  g.bot = function (wrong) { if (busy) return false; if (wrong) { if (P.live) nudge(5); else fire(); return true; } if (step < P.steps.length) { P.steps[step++](Z); if (P.live) liveCheck(); return true; } fire(); return true; };
  g._mm = {get P() { return P; }, get busy() { return busy; }};
  crystals(); next();
}
/* a puzzle is used only if its own solution works in the tracer and the first position does not */
function sound(P) {
  function run() { return light(P.parts.concat(P.slots.filter(function (s) { return s.it; }).map(function (s) { return s.it; })), P.F).ok; }
  var S = P.ctrls.map(function (c) { return c.get(); }), I = P.slots.map(function (s) { return s.it; }), on = P.parts.map(function (p) { return p.on; }), ma = P.tray.map(function (t) { return t.a; });
  var Z = {set: function (c, v) { c.set(v); }, toggle: function (l, v) { l.on = v; }, place: function (it, s) { P.slots.forEach(function (z) { if (z.it === it) z.it = null; }); s.it = it; it.x = s.x; it.y = s.y; if (it.k === 'filter') { it.a = s.a; it.len = 80 * P.F.u; } if (it.k === 'lens') it.a = s.a; if (it.k === 'mirror' && it.a == null) it.a = 0; }};
  P.slots.forEach(function (s) { if (s.it) Z.place(s.it, s); }); var a = (P.slots.length || P.feeds) && !P.slots.some(function (s) { return s.it; }) ? false : run(), b; try { P.steps.forEach(function (f) { f(Z); }); b = run() && (!P.need || P.slots.length === 3); } catch (e) { b = false; }
  P.ctrls.forEach(function (c, i) { c.set(S[i]); }); P.slots.forEach(function (s, i) { s.it = I[i]; }); P.parts.forEach(function (p, i) { p.on = on[i]; }); P.tray.forEach(function (t, i) { t.a = ma[i]; }); return b && !a;
}
document.head.appendChild(L.h('style', '', '.mrm-top{pointer-events:none}.mrm-p{animation:llgBob 1.2s ease-in-out infinite}.mrm-ctl{display:flex;align-items:center;justify-content:center;gap:22px;color:#FFF6E0}.mrm-tray,.mrm-turn{display:flex;align-items:center;gap:9px;padding:8px 12px;border:2.5px solid #160D2E;border-radius:20px;background:#6A45B8;box-shadow:0 5px 0 #160D2E}.mrm-turn b{margin:0 6px;font-size:20px}.llg .mrm-ctl button{color:#1F2A2E}.llg .mrm-ctl button:disabled{opacity:.72}.mrm-turn .llg-key{min-width:70px;padding:6px 10px}.mrm-ar{width:21px;height:21px}.mrm-it{display:grid;justify-items:center;min-width:76px;padding:3px 9px 5px;border:2.5px solid #160D2E;border-radius:14px;background:#FFF6E0;color:#1F2A2E;cursor:grab;touch-action:none}.mrm-it svg{width:44px;height:44px;overflow:hidden}.mrm-it span{font-size:19px;font-weight:700;line-height:1.05}.mrm-it[aria-pressed=true]{background:#FFE04A}.mrm-it.used{opacity:.62}.mrm-go{min-height:64px;padding:8px 26px;background:#FFE04A;color:#1F2A2E;font-size:25px!important}.mrm-go:hover{background:#FFEB8A}.mrm-go svg{width:28px;height:28px}.mrm-gh{position:absolute;z-index:20;width:64px;transform:translate(-50%,-60%);pointer-events:none}.mrm-card{padding:6px 14px;border:2.5px solid #160D2E;border-radius:16px;background:#FFF6E0;color:#1F2A2E;font-size:20px;box-shadow:0 5px 0 #160D2E}.mrm-card b{margin-left:10px;font-size:26px}.mrm-card table{border-collapse:collapse}.mrm-card :is(th,td){padding:3px 11px;text-align:center;border-bottom:1.5px solid #CDB6F1}.mrm-card tr:last-child :is(th,td){border:0}.mrm-card th{text-align:left}@container (max-width:640px){.mrm-ctl{gap:9px 10px;flex-wrap:wrap}.mrm-tray,.mrm-turn{gap:6px;padding:6px 7px;border-radius:16px}.mrm-turn b{flex:none;width:76px;margin:0;font-size:16px;line-height:1.1}.mrm-turn .llg-key{min-width:56px;min-height:46px;padding:4px 6px;gap:3px;font-size:18px!important}.mrm-it{min-width:58px;padding:2px 5px 4px}.mrm-it svg{width:36px;height:36px}.mrm-it span{font-size:15px}.mrm-go{min-height:52px;font-size:21px!important}.mrm-card{font-size:16px;padding:3px 8px}.mrm-card :is(th,td){padding:2px 7px}}'));

L.game({
  id: 'mirror-maze', name: 'Mirror Maze', topic: 'Light', grades: '7 to 9', time: '10 min', tone: 'purple',
  goal: 'The crystals in this cave are asleep. Plan the path of the light, then switch on the lamp to wake them.',
  how: ['Plan while the lamp is off: turn mirrors, choose parts, read the angles.', 'Switch the lamp on and watch where the light goes.', 'Missed? Look at the angles, change your plan and try again.'],
  levels: {bronze: 'Mirrors and angles', silver: 'Colour and bending', gold: 'Prisms, lenses, plans'}, keys: 'Arrow keys turn or move. N chooses the next mirror. L switches the lamp on. 1 to 3 switch coloured lamps.',
  sky: '#1B1040', start: start, _t: {make: make, light: light, trace: trace, field: field, sound: sound, PLAN: PLAN, order: order},
  cover: function () {
    var s = '<svg viewBox="0 0 500 460" preserveAspectRatio="xMidYMid slice"><defs>' + grads() + '<radialGradient id="mmc" cx=".5" cy=".45" r=".75"><stop offset="0" stop-color="#7A52CC"/><stop offset="1" stop-color="#241556"/></radialGradient></defs><rect width="500" height="460" fill="url(#mmc)"/><path d="M0 0h500v60l-30 50-20-46-40 76-26-90-44 40-30-52-50 30-40-40-36 96-26-80-42 50-26-60-46 90-44-60z" fill="#33206F"/><path d="M0 460V330l40 40 40-20 50 46 90-14 90 26 80-40 60 10 50-40v122z" fill="#33206F"/>', b = function (d, c, w) { return [[34, .12], [18, .22], [8, .7], [3, 1]].map(function (k) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + k[0] * (w || 1) + '" stroke-opacity="' + k[1] + '" stroke-linejoin="round" stroke-linecap="round"/>'; }).join(''); };
    s += cluster(110, 446, -4, 1, 5, true) + cluster(400, 448, 5, 1.05, 6, true) + cluster(250, 440, 0, .8, 3, true) + b('M108 334L196 122L252 232', '#fff') + b('M304 236L388 170', '#FF4B57') + b('M306 244L398 244', '#38E27C') + b('M308 252L388 318', '#4F8DFF');
    s += '<path d="M278 164L338 284H218z" fill="#A9ECFF" fill-opacity=".45" stroke="#E6FAFF" stroke-width="6" stroke-linejoin="round"/>' + drawMirror({x: 196, y: 118, a: 88, len: 120, turn: true}, 1.15) + drawLamp({x: 112, y: 326, a: -67, c: 3}, 1.1, true) + drawGem({k: 'gem', x: 392, y: 164, r: 29, c: 1}, 1, true) + drawGem({k: 'gem', x: 404, y: 244, r: 29, c: 2}, 2, true) + drawGem({k: 'gem', x: 392, y: 324, r: 29, c: 4}, 4, true); return s + '</svg>';
  }
});
})();
