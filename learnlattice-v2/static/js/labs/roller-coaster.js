/* Lab: Energy on a roller coaster.
 * A cart runs on a smooth track, released from rest at height h1. All heights are measured from the light gate, the lowest point.
 *   gravitational store = m g h      kinetic store = 1/2 m v^2      thermal store = friction force x distance along the track
 *   The total stays the same, so with no friction v = sqrt(2 g h): four times the height gives twice the speed, whatever the mass.
 * Motion: a bead on a curve, dv/dt = -g sin(a) - f g (against the motion), ds/dt = v, solved with the Runge-Kutta method (RK4) in steps
 * of 4 ms or less. The thermal store is added up on its own from force x distance, so a constant total is a true check of the sums.
 * Constants: g = 9.8 N/kg, as in the energy worksheets on this site (standard gravity is 9.80665 m/s2). Friction is one steady force,
 * f x the weight: none 0, a little 0.06, a lot 0.18. These values, the cart (300 kg) and four riders of 75 kg are chosen for teaching.
 * Light gate: speed = width of the flag / time; random error, standard deviation 0.05 m/s, read to 0.1 m/s.
 */
(function (root) {
  'use strict';
  var G = 9.8, FR = { none: 0, little: 0.06, lot: 0.18 }, MASS = { empty: 300, full: 600 }, SD = 0.05;
  var X0 = 4, XG = 15, X2 = 25.5, XS = 42.2, SLOPE = -0.35, H1 = [4, 20], H2 = [3, 16];   // metres: start, gate, top of hill 2, station
  // the track: smooth cubic curves between fixed points [x, height, slope]
  function track(h1, h2) { return [[-9, 0, 0], [2.4, h1 + 0.36, 0], [X0, h1, SLOPE], [XG, 0, 0], [X2, h2, 0], [35.5, 0.7, 0], [39.5, 1.4, 0], [60, 1.4, 0]]; }
  function at(K, x) {          // -> [height, slope]
    var i = 0; while (i < K.length - 2 && x > K[i + 1][0]) i++;
    var a = K[i], b = K[i + 1], w = b[0] - a[0], u = (x - a[0]) / w, d = b[1] - a[1], p = a[2] * w, q = b[2] * w;
    return [a[1] + u * (p + u * (3 * d - 2 * p - q + u * (p + q - 2 * d))), (p + u * (2 * (3 * d - 2 * p - q) + 3 * u * (p + q - 2 * d))) / w];
  }
  function cart(h1, h2) { return { x: X0, v: 0, q: 0, t: 0, h1: h1, h2: h2, K: track(h1, h2), vg: null, top: null, end: '', turn: null, turns: 0 }; }
  function gpe(s) { return G * at(s.K, s.x)[0]; }        // all energies here are for each kilogram (J/kg)
  function total(s) { return gpe(s) + s.v * s.v / 2 + s.q; }
  function move(s, dt, f) {    // changes s: one small step
    if (s.end === 'brake') {   // inside the station the brakes move energy from the kinetic store to the thermal store
      var nv = Math.max(0, s.v - 16 * dt); s.q += (s.v * s.v - nv * nv) / 2; s.v = nv; if (!nv) s.end = 'station'; return;
    }
    if (s.end) return;
    var dir = s.v > 0 ? 1 : s.v < 0 ? -1 : (at(s.K, s.x)[1] < 0 ? 1 : -1), K = s.K;
    function acc(x) { var m = at(K, x)[1]; return -G * m / Math.sqrt(1 + m * m) - f * G * dir; }
    function dx(x, v) { var m = at(K, x)[1]; return v / Math.sqrt(1 + m * m); }
    if (!s.v && acc(s.x) * dir <= 0) { s.end = 'rest'; return; }   // friction holds the cart
    var x = s.x, v = s.v, a1 = acc(x), b1 = dx(x, v), a2 = acc(x + b1 * dt / 2), b2 = dx(x + b1 * dt / 2, v + a1 * dt / 2), a3 = acc(x + b2 * dt / 2), b3 = dx(x + b2 * dt / 2, v + a2 * dt / 2), a4 = acc(x + b3 * dt), b4 = dx(x + b3 * dt, v + a3 * dt);
    var nx = x + dt * (b1 + 2 * b2 + 2 * b3 + b4) / 6, v1 = v + dt * (a1 + 2 * a2 + 2 * a3 + a4) / 6;
    s.q += f * G * Math.abs(v * dt + (a1 + a2 + a3) * dt * dt / 6);   // friction force x distance along the track, for each kilogram
    if (v1 * dir <= 0) {       // the cart stops and turns
      v1 = 0; s.turns++; if (s.turn == null && s.top == null && x > XG) s.turn = nx;
      if (!f && dir < 0) s.end = 'back';
    } else if (!f && dir > 0 && v1 < 0.03 && nx < X2 && nx > XG) { v1 = -v1; if (s.turn == null) s.turn = nx; }   // it cannot balance on the very top
    if (s.vg == null && nx >= XG) s.vg = v + (v1 - v) * (XG - x) / (nx - x);
    if (s.top == null && nx >= X2) s.top = v + (v1 - v) * (X2 - x) / (nx - x);
    s.x = nx; s.v = v1;
    if (nx >= XS) s.end = 'brake';
  }
  function step(s, dt, f) { var n = Math.max(1, Math.ceil(dt / 0.004)), i; for (i = 0; i < n; i++) move(s, dt / n, f); s.t += dt; return s; }
  function run(h1, h2, f, tmax) { var s = cart(h1, h2), T0 = total(s), worst = 0; while (s.t < (tmax || 90) && !/rest|back|station/.test(s.end)) { step(s, 0.02, f); worst = Math.max(worst, Math.abs(total(s) / T0 - 1)); } s.worst = worst; return s; }
  function gauss(r) { return Math.sqrt(-2 * Math.log(Math.max(1e-9, r()))) * Math.cos(2 * Math.PI * r()); }
  function read(v, e) { return Math.round((v + e * SD) * 10) / 10; }
  var MODEL = { G: G, FR: FR, MASS: MASS, SD: SD, XG: XG, X0: X0, X2: X2, H1: H1, H2: H2, track: track, at: at, cart: cart, step: step, total: total, run: run, read: read };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg, K = root.LLLab.scene('rco'), U = 14, GY = 336, GRAB = 30, BLUE = '#1F6FB2', GREEN = '#15803D', HOT = '#C2410C', PINK = '#C0186A';
  var FNAME = { none: 'none', little: 'a little', lot: 'a lot' };
  K.css('.$-s1{stop-color:#6fa9dc}.$-s2{stop-color:#ffdca6}.$-s3{stop-color:#ff9c6e}html.dark .$-s1{stop-color:#060a22}html.dark .$-s2{stop-color:#1c1f52}html.dark .$-s3{stop-color:#4a2f66}' +
    '.$-g1{stop-color:#8fae5a}.$-g2{stop-color:#4c7136}html.dark .$-g1{stop-color:#243f38}html.dark .$-g2{stop-color:#0f211f}.$-night{display:none}html.dark .$-night{display:inline}html.dark .$-day{display:none}' +
    '.$-far{fill:#d98f7c}.$-mid{fill:#b9727a}html.dark .$-far{fill:#2a2754}html.dark .$-mid{fill:#1f1d45}.$-wh{stroke:#a9566c}html.dark .$-wh{stroke:#7d78c4}' +
    '.$-post{stroke:#f4f7fb}html.dark .$-post{stroke:#7f8fb5}.$-brace{stroke:#dfe7f0}html.dark .$-brace{stroke:#566489}.$-spine{stroke:#0b5f78}html.dark .$-spine{stroke:#1593b3}.$-rail{stroke:#0d8aa8}html.dark .$-rail{stroke:#7fe0f5}' +
    '.$-bulb{stroke:#fff3c4;opacity:.75}html.dark .$-bulb{stroke:#ffd76a;opacity:1}.$-halo{opacity:0}html.dark .$-halo{opacity:.22}html.dark .$-stn{opacity:.55}.$-tent{opacity:.95}html.dark .$-tent{opacity:.7}.$-pic{stroke:#f6efe2}html.dark .$-pic{stroke:#6f7ea6}');

  function X(m) { return 22 + m * U; }   // the height board stands in the first 34 units
  function Y(h) { return GY - h * U; }
  function shared() { try { return JSON.parse(new URLSearchParams(root.location.search).get('lab')) || {}; } catch (e) { return {}; } }
  function height(v, lim, other) { v = Math.round(v * 2) / 2; return isFinite(v) ? Math.max(lim[0], Math.min(lim[1], v)) : other; }
  function over(s) { return /rest|back|station/.test(s.end); }
  function fresh(h1, h2, r) { var s = cart(h1, h2); s.r = r; s.e1 = gauss(r); s.e2 = gauss(r); return s; }
  function result(s) { return s.end === 'rest' && Math.abs(s.x - X2) < 1.5 ? 'stopped on top' : s.top != null ? read(s.top, s.e2).toFixed(1) + ' m/s' : s.turn != null || over(s) ? 'rolled back' : null; }
  function label(g, x, y, t, col, size) {
    size = size || 14; var w = t.length * size * 0.56 + 18;
    S('rect', { x: x - w / 2, y: y - size * 0.86, width: w, height: size * 1.72, rx: size * 0.86, fill: col, stroke: '#fff', 'stroke-width': 1.5 }, g);
    K.txt(g, x, y + size * 0.36, t, null, 'fill:#fff;font-weight:800;font-size:' + size + 'px');
  }

  /* everything that stays still until a hill is moved */
  function scenery(g, s) {
    var d = S('defs', null, g), i, x, r = root.LLLab.rng(9), a;
    K.grad(d, 'rco-sky', [[0, '#6fa9dc', 1, 'rco-s1'], [0.55, '#ffdca6', 1, 'rco-s2'], [1, '#ff9c6e', 1, 'rco-s3']], { v: 1 });
    K.grad(d, 'rco-grass', [[0, '#8fae5a', 1, 'rco-g1'], [1, '#4c7136', 1, 'rco-g2']], { v: 1 });
    K.grad(d, 'rco-sun', [[0, '#fffbe6'], [0.16, '#fff0b8', 0.95], [0.3, '#ffdf94', 0.5], [1, '#ffcf85', 0]], { r: 0.5 });
    K.grad(d, 'rco-shd', [[0, '#0b1830', 0.4], [1, '#0b1830', 0]], { r: 0.5 });
    K.grad(d, 'rco-body', [[0, '#ff7a59'], [0.45, '#d8264e'], [1, '#8d1240']], { v: 1 });
    K.grad(d, 'rco-wall', [[0, '#fff4dc'], [1, '#eccfa0']], { v: 1 });
    S('rect', { x: 0, y: 0, width: 640, height: 350, fill: 'url(#rco-sky)' }, g);
    // day: a low sun and long clouds. Night: a moon and stars
    a = S('g', { class: 'rco-day' }, g);
    S('circle', { cx: 262, cy: 262, r: 170, fill: 'url(#rco-sun)' }, a);
    S('path', { d: 'M90 74q30 -12 62 -4t74 -2q-26 16 -70 14t-66 -8zM400 38q40 -12 80 -2t92 -4q-30 18 -92 16t-80 -10zM150 128q24 -8 50 -2t54 0q-24 12 -56 9t-48 -7z', fill: '#fff6e6', 'fill-opacity': 0.75 }, a);
    a = S('g', { class: 'rco-night' }, g);
    for (i = 0; i < 46; i++) S('circle', { cx: (r() * 640).toFixed(1), cy: (r() * 210).toFixed(1), r: (0.6 + r() * 0.9).toFixed(2), fill: '#fff', 'fill-opacity': (0.4 + r() * 0.6).toFixed(2) }, a);
    S('path', { d: 'M424 30a21 21 0 1 0 17 33a18 18 0 1 1 -17 -33z', fill: '#fff4cf' }, a);
    S('path', { d: 'M0 300q60 -44 130 -18t120 -14q70 -40 150 2t110 -12q70 -24 130 10v90H0z', class: 'rco-far' }, g);
    S('path', { d: 'M0 322q40 -22 90 -10t110 -4t120 2t130 -6t110 2t80 -4v50H0z', class: 'rco-mid' }, g);
  }
  function tent(g, x, w, h, c) {
    var y = 347, t = y - h, i, d = '';
    S('path', { d: 'M' + (x - w / 2 + 5) + ' ' + (y - h * 0.45) + 'H' + (x + w / 2 - 5) + 'V' + y + 'H' + (x - w / 2 + 5) + 'z', fill: '#fbeed6' }, g);
    for (i = 0; i < 3; i++) { var a = x - w / 2 + 5 + (i + 0.5) * (w - 10) / 3.5; d += 'M' + a + ' ' + (y - h * 0.45) + 'h' + (w - 10) / 7 + 'V' + y + 'h' + -(w - 10) / 7 + 'z'; }
    S('path', { d: d, fill: c, 'fill-opacity': 0.75 }, g);
    S('path', { d: 'M' + x + ' ' + t + 'Q' + (x - w * 0.16) + ' ' + (y - h * 0.58) + ' ' + (x - w / 2) + ' ' + (y - h * 0.45) + 'H' + (x + w / 2) + 'Q' + (x + w * 0.16) + ' ' + (y - h * 0.58) + ' ' + x + ' ' + t + 'z', fill: c }, g);
    S('path', { d: 'M' + x + ' ' + t + 'Q' + (x - w * 0.05) + ' ' + (y - h * 0.58) + ' ' + (x - w * 0.14) + ' ' + (y - h * 0.45) + 'h' + w * 0.28 + 'Q' + (x + w * 0.05) + ' ' + (y - h * 0.58) + ' ' + x + ' ' + t + 'z', fill: '#fff4dc' }, g);
    S('path', { d: 'M' + x + ' ' + (t + 1) + 'v-13l11 4l-11 5', fill: '#ffd23f', stroke: '#7c4a1e', 'stroke-width': 1 }, g);
  }
  function wheel(g, t) {     // the big wheel turns slowly behind the track
    var cx = 468, cy = 218, R = 74, i, a, d = '', col = ['#e2569a', '#ffd23f', '#3fb6c9', '#8b6fe0'];
    for (i = 0; i < 6; i++) { a = t * 0.12 + i * Math.PI / 6; d += 'M' + (cx - R * Math.cos(a)).toFixed(1) + ' ' + (cy - R * Math.sin(a)).toFixed(1) + 'L' + (cx + R * Math.cos(a)).toFixed(1) + ' ' + (cy + R * Math.sin(a)).toFixed(1); }
    S('path', { d: 'M' + (cx - 34) + ' 347L' + cx + ' ' + cy + 'L' + (cx + 34) + ' 347', class: 'rco-wh', fill: 'none', 'stroke-width': 5 }, g);
    S('path', { d: d, class: 'rco-wh', 'stroke-width': 1.4 }, g);
    S('circle', { cx: cx, cy: cy, r: R, class: 'rco-wh', fill: 'none', 'stroke-width': 3.5 }, g);
    S('circle', { cx: cx, cy: cy, r: R - 9, class: 'rco-wh', fill: 'none', 'stroke-width': 1.2 }, g);
    S('circle', { cx: cx, cy: cy, r: R, class: 'rco-bulb', fill: 'none', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-dasharray': '0 9.69', 'stroke-dashoffset': (-t * 9).toFixed(1) }, g);
    for (i = 0; i < 12; i++) { a = t * 0.12 + i * Math.PI / 6; var x = cx + R * Math.cos(a), y = cy + R * Math.sin(a); S('path', { d: 'M' + (x - 6).toFixed(1) + ' ' + (y + 4).toFixed(1) + 'a6 6 0 0 1 12 0v2h-12zM' + (x - 6).toFixed(1) + ' ' + (y + 8).toFixed(1) + 'h12q-1 7 -6 7t-6 -7z', fill: col[i % 4] }, g); }
    S('circle', { cx: cx, cy: cy, r: 7, fill: '#ffd23f' }, g);
  }
  function balloon(g, t) {
    var x = 578 + 5 * Math.sin(t * 0.21), y = 74 + 5 * Math.sin(t * 0.5);
    S('path', { d: 'M' + (x - 8) + ' ' + (y + 28) + 'l3 12h10l3 -12', fill: 'none', stroke: '#7c4a1e', 'stroke-width': 1.4 }, g);
    S('path', { d: 'M' + x + ' ' + (y - 28) + 'c42 0 36 40 8 57h-16c-28 -17 -34 -57 8 -57z', fill: '#f2a93b' }, g);
    S('path', { d: 'M' + x + ' ' + (y - 28) + 'c16 0 16 40 4 57h-8c-12 -17 -12 -57 4 -57z', fill: '#d8264e' }, g);
    S('path', { d: 'M' + (x - 18) + ' ' + (y - 14) + 'q-5 9 0 20', stroke: '#fff', 'stroke-opacity': 0.6, 'stroke-width': 4, 'stroke-linecap': 'round', fill: 'none' }, g);
    S('rect', { x: x - 6, y: y + 39, width: 12, height: 9, rx: 2, fill: '#8a5a2e' }, g);
  }
  function coaster(g, s) {
    var i, x, p, pts = [], low = [], ties = '', posts = '', brace = '', last = null;
    for (x = -1.5; x <= 43; x += 0.25) {
      p = at(s.K, x); var n = Math.sqrt(1 + p[1] * p[1]), nx = p[1] / n, ny = 1 / n;   // the normal points away from the rails
      pts.push(X(x).toFixed(1) + ' ' + Y(p[0]).toFixed(1)); low.push((X(x) + nx * 7).toFixed(1) + ' ' + (Y(p[0]) + ny * 7).toFixed(1));
      if (pts.length % 3 === 1) ties += 'M' + pts[pts.length - 1] + 'L' + low[low.length - 1];
    }
    for (i = 0; i < 27; i++) {
      x = 0.5 + i * 1.75; if (x > 39.5) break;
      if (Math.abs(x - XG) < 1.9) { last = null; continue; }
      var h = Y(at(s.K, x)[0]) + 8; posts += 'M' + X(x) + ' ' + h.toFixed(1) + 'V347';
      if (last) for (var y = 347, up = 0; y - 30 > Math.max(h, last[1]); y -= 30, up++) brace += up % 2 ? 'M' + last[0] + ' ' + y + 'L' + X(x) + ' ' + (y - 30) + 'M' + last[0] + ' ' + (y - 30) + 'H' + X(x) : 'M' + X(x) + ' ' + y + 'L' + last[0] + ' ' + (y - 30) + 'M' + last[0] + ' ' + (y - 30) + 'H' + X(x);
      last = [X(x), h];
    }
    S('path', { d: brace, class: 'rco-brace', fill: 'none', 'stroke-width': 1.3, 'stroke-opacity': 0.85 }, g);
    S('path', { d: posts, class: 'rco-post', fill: 'none', 'stroke-width': 3.2 }, g);
    S('path', { d: 'M' + low.join('L'), class: 'rco-spine', fill: 'none', 'stroke-width': 6, 'stroke-linejoin': 'round' }, g);
    S('path', { d: ties, class: 'rco-spine', fill: 'none', 'stroke-width': 2 }, g);
    var line = 'M' + pts.join('L');
    S('path', { d: line, class: 'rco-rail', fill: 'none', 'stroke-width': 3.6, 'stroke-linejoin': 'round' }, g);
    var lit = 'M' + low.join('L');
    S('path', { d: lit, stroke: '#ffcf5a', class: 'rco-halo', fill: 'none', 'stroke-width': 13, 'stroke-linecap': 'round', 'stroke-dasharray': '0 17' }, g);
    S('path', { d: lit, class: 'rco-bulb', fill: 'none', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-dasharray': '0 17' }, g);
  }
  function station(g, lit) {
    var i, d = '', all = g;
    S('path', { d: 'M556 264L570 234H640V348H566V264z', fill: '#241a30' }, g); g = S('g', { class: lit ? null : 'rco-stn' }, g);
    S('path', { d: 'M566 262H640V348H566z', fill: 'url(#rco-wall)' }, g);
    S('path', { d: 'M566 292q0 -8 8 -8h10q8 0 8 8v56h-26z', fill: lit ? '#ffcf6b' : '#3b2533' }, g);
    for (i = 0; i < 2; i++) S('rect', { x: 600 + i * 21, y: 288, width: 14, height: 22, rx: 7, fill: lit ? '#ffd76a' : '#7e9bb5', stroke: '#b07a44', 'stroke-width': 1.5 }, g);
    S('path', { d: 'M556 264L570 234H640V264z', fill: PINK }, g);
    for (i = 0; i < 3; i++) d += 'M' + (572 + i * 26) + ' 264L' + (580 + i * 26) + ' 234h13L' + (585 + i * 26) + ' 264z';
    S('path', { d: d, fill: '#fff4dc' }, g);
    d = 'M556 264'; for (i = 0; i < 6; i++) d += 'q7 11 14 0'; S('path', { d: d + 'z', fill: '#8a1550' }, g);
    g = all; S('rect', { x: 571, y: 210, width: 66, height: 22, rx: 5, fill: '#1d2735' }, g); K.txt(g, 604, 226, 'Station', null, 'fill:#ffe08a;font-size:14px;font-weight:800');
  }
  function ground(g) {
    var i, d = '', r = root.LLLab.rng(4);
    S('path', { d: 'M0 346H640V400H0z', fill: 'url(#rco-grass)' }, g);
    for (i = 0; i < 26; i++) d += 'M' + (i * 26 + 4) + ' 346v16M' + (i * 26 + 12) + ' 346v16M' + (i * 26 + 20) + ' 346v16';
    S('path', { d: d + 'M0 351H640M0 358H640', class: 'rco-pic', fill: 'none', 'stroke-width': 2.4, 'stroke-opacity': 0.8 }, g);
    for (i = 0; i < 9; i++) { var x = i * 78 + r() * 30 - 10, c = ['#ffd23f', '#ff8fb8', '#fff'][i % 3]; S('ellipse', { cx: x, cy: 368, rx: 17, ry: 7, fill: '#2f5a2c' }, g); S('path', { d: 'M' + (x - 9) + ' 365h0M' + x + ' 363h0M' + (x + 9) + ' 366h0', stroke: c, 'stroke-width': 4, 'stroke-linecap': 'round' }, g); }
  }
  function board(g) {        // a height board at the left edge, 0 m is the height of the light gate
    var i, d = '', far = '', c;
    for (i = 0; i <= 20; i++) { d += 'M34 ' + Y(i) + 'h-' + (i % 5 ? 5 : 9); if (i && i % 5 === 0) far += 'M36 ' + Y(i) + 'H556'; }
    S('path', { d: far, class: 'rco-str', 'stroke-width': 1, 'stroke-dasharray': '2 7', 'stroke-opacity': 0.45 }, g.back);
    S('rect', { x: -6, y: 30, width: 41, height: 318, rx: 5, class: 'rco-card', 'stroke-width': 1.5 }, g.front);
    S('path', { d: d, class: 'rco-str', 'stroke-width': 1.6 }, g.front);
    for (i = 0; i <= 20; i += 5) K.txt(g.front, 22, Y(i) + 5, String(i), 'rco-ink', 'font-size:14px;font-weight:800', 'end');
    K.txt(g.front, 27, 46, 'm', 'rco-ink', 'font-size:14px;font-weight:800', 'end');
  }
  function gate(g) {
    var x = X(XG);
    S('path', { d: 'M' + (x - 30) + ' 348V294q0 -8 8 -8h44q8 0 8 8V348', fill: 'none', stroke: '#334155', 'stroke-width': 7, 'stroke-linejoin': 'round' }, g);
    S('path', { d: 'M' + (x - 31) + ' 346V294q1 -7 8 -7', fill: 'none', stroke: '#94a3b8', 'stroke-width': 1.5 }, g);
    S('path', { d: 'M' + (x - 36) + ' 314h13v14h-13zM' + (x + 23) + ' 314h13v14h-13z', fill: '#0f172a', stroke: '#64748b' }, g);
  }

  function riders(g, n, fast, t) {
    var hair = ['#3b2314', '#e0a030', '#1c1c22', '#a2441c'], skin = ['#f0c29a', '#c98d5f', '#8a5a3a', '#f6d2b0'], top = ['#3fb6c9', '#ffd23f', '#8b6fe0', '#57b36a'];
    for (var i = 0; i < 4; i++) {
      var x = -15 + i * 9.6, b = fast ? Math.sin(t * 22 + i * 2) * 0.8 : 0;
      if (!n) { S('path', { d: 'M' + (x - 4) + ' -17v-9q0 -4 3.5 -4t3.5 4v9z', fill: '#5b1230' }, g); continue; }
      if (fast) S('path', { d: 'M' + (x - 3) + ' -25L' + (x - 5) + ' ' + (-42 + b) + 'M' + (x + 3) + ' -25L' + (x + 4) + ' ' + (-43 - b), stroke: skin[i], 'stroke-width': 2.4, 'stroke-linecap': 'round' }, g);
      S('path', { d: 'M' + (x - 4.5) + ' -16v-7q0 -4 4.5 -4t4.5 4v7z', fill: top[i] }, g);
      S('circle', { cx: x, cy: -31 + b * 0.4, r: 4.8, fill: skin[i] }, g);
      S('path', { d: 'M' + (x - 5.2) + ' -30.5a5.2 5.2 0 0 1 9.4 -3q-5 1 -6 1.4t-1 3.6z', fill: hair[i] }, g);
      if (fast) S('ellipse', { cx: x + 2.2, cy: -29.3, rx: 1.3, ry: 1.8, fill: '#5b1230' }, g); else S('path', { d: 'M' + (x + 0.5) + ' -29q2 1.4 3.4 0', stroke: '#5b1230', 'stroke-width': 1, fill: 'none' }, g);
    }
  }
  function wagon(g, s, full, t) {
    var a = at(s.K, s.x), c = 1 / Math.sqrt(1 + a[1] * a[1]), xa = s.x - 0.95 * c, xb = s.x + 0.95 * c, ya = at(s.K, xa)[0], yb = at(s.K, xb)[0];   // both pairs of wheels sit on the rails
    var q = S('g', { transform: 'translate(' + X(s.x).toFixed(2) + ' ' + Y((ya + yb) / 2).toFixed(2) + ') rotate(' + (Math.atan2(ya - yb, xb - xa) * 57.2958).toFixed(2) + ')' }, g), sp = Math.abs(s.v), i;
    if (sp > 5 && !s.end) for (i = 0; i < 3; i++) { var z = s.v > 0 ? -1 : 1; S('path', { d: 'M' + z * (29 + i * 2) + ' ' + (-20 + i * 6) + 'h' + (z * sp * (2.1 - i * 0.4)).toFixed(1), stroke: '#fff', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-opacity': Math.min(0.75, sp / 20) }, q); }
    riders(q, full, sp > 7 && !s.end, t);
    S('path', { d: 'M-25 -19q-1 -3 3 -3h5l2 4h32q5 0 8 5q2 4 0 7q-1 2 -4 2h-42q-4 0 -4 -4z', fill: 'url(#rco-body)', stroke: '#6d0f33', 'stroke-width': 1.2 }, q);
    S('path', { d: 'M-22 -11H24', stroke: '#ffd23f', 'stroke-width': 2.4, 'stroke-linecap': 'round' }, q);
    S('circle', { cx: 22.5, cy: -13.5, r: 2, fill: '#fff8d8' }, q);
    [-13, 13].forEach(function (x) { S('circle', { cx: x, cy: -3.4, r: 4.6, fill: '#1e293b', stroke: '#cbd5e1', 'stroke-width': 1.4 }, q); var w = s.x * 3; S('path', { d: 'M' + (x - 3 * Math.cos(w)).toFixed(1) + ' ' + (-3.4 - 3 * Math.sin(w)).toFixed(1) + 'L' + (x + 3 * Math.cos(w)).toFixed(1) + ' ' + (-3.4 + 3 * Math.sin(w)).toFixed(1), stroke: '#cbd5e1', 'stroke-width': 1.2 }, q); });
  }
  function handle(g, x, h, off) {
    var y = Y(h) + GRAB;
    S('path', { d: 'M' + x + ' ' + y + 'V' + GY, stroke: PINK, 'stroke-width': 2.4, 'stroke-dasharray': '4 4' }, g);
    label(g, x, Math.max(GY + 3, y + 28), h.toFixed(1) + ' m', PINK, 15);
    S('circle', { cx: x, cy: y, r: 13, fill: off ? '#e2e8f0' : '#fff', stroke: off ? '#94a3b8' : PINK, 'stroke-width': 3, filter: off ? null : 'url(#ll-shadow)' }, g);
    S('path', { d: 'M' + x + ' ' + (y - 8) + 'l5 6h-10zM' + x + ' ' + (y + 8) + 'l5 -6h-10z', fill: off ? '#94a3b8' : PINK }, g);
  }
  function outcome(s, p) {
    if (!s.t) return 'Pull a round handle to move a hill. Then press the green button.';
    if (s.end === 'station' || s.end === 'brake') return 'The cart passed the second hill. The brakes stopped it in the station.';
    if (s.end === 'back') return 'The cart turned back, then rolled up to its start height. The gate speed still counts.';
    if (s.end === 'rest') return Math.abs(s.x - X2) < 1.5 ? 'The cart stopped on top of the second hill.' : s.top != null ? 'The cart passed the second hill, but it stopped before the station.' : 'The cart turned back and came to rest in the valley. The gate speed still counts.';
    return fastForward(s, p) ? 'The cart rolls to and fro. Time runs 4 times faster here.' : s.turn != null ? 'The cart turned back at the flag.' : 'The cart is on its way. Watch the energy tank.';
  }
  function fastForward(s, p) { return p.f !== 'none' && s.turns >= 3 && !s.end; }
  var last = null, zoom = null;

  root.LLLab.register('roller-coaster', {
    title: 'Energy on a roller coaster',
    mode: 'timed', maxTime: 90, recordOnDone: true, sound: true, ambient: true,
    controls: [
      { id: 'load', label: 'Load of the cart', type: 'select', value: 'empty', options: [{ v: 'empty', label: 'Empty, 300 kg' }, { v: 'full', label: 'Full, 600 kg' }] },
      { id: 'f', label: 'Friction', type: 'select', value: 'none', options: [{ v: 'none', label: 'None' }, { v: 'little', label: 'A little' }, { v: 'lot', label: 'A lot' }] }
    ],
    init: function (p, r) { var q = p.h1 == null ? shared() : p; return fresh(height(q.h1, H1, 10), height(q.h2, H2, 6), r); },
    step: function (s, dt, p) { return step(s, dt * (fastForward(s, p) ? 4 : 1), FR[p.f]); },
    done: over,
    say: outcome,
    share: ['h1', 'h2'],
    drag: function (s) {
      var off = s.t > 0 && !over(s);
      function h(id, x, v, lim, name) { return { id: id, x: X(x), y: Y(v) + GRAB, label: 'Height of the ' + name + ' hill', value: v, min: lim[0], max: lim[1], step: 0.5, text: v + ' m', off: off, rearm: true, toValue: function (a, y) { return (GY + GRAB - y) / U; } }; }
      return [h('h1', X0, s.h1, H1, 'first'), h('h2', X2, s.h2, H2, 'second')];
    },
    // the heights also go into p, so that Reset keeps them and "Copy my setup" shares them
    set: function (s, id, v, p) { p.h1 = s.h1; p.h2 = s.h2; p[id] = v; return fresh(p.h1, p.h2, s.r); },
    readings: function (s, p) { return { h1: s.h1, load: p.load, f: FNAME[p.f], v: s.vg == null ? null : read(s.vg, s.e1), h2: s.h2, top: result(s) }; },
    recordHint: 'Press the green button and let the cart run first.',
    readoutText: function (r) { return 'First hill ' + r.h1 + ' m, second hill ' + r.h2 + ' m.' + (r.v != null ? ' Speed at the light gate: ' + r.v.toFixed(1) + ' m/s.' : '') + (r.top != null ? ' Second hill: ' + (r.top.charAt(0) < 'a' ? 'passed at ' : '') + r.top + '.' : ''); },
    columns: [{ key: 'h1', label: 'First hill (m)', dp: 1, color: PINK }, { key: 'load', label: 'Cart' }, { key: 'f', label: 'Friction' }, { key: 'v', label: 'Gate speed (m/s)', dp: 1, color: BLUE }, { key: 'h2', label: 'Second hill (m)', dp: 1, color: PINK }, { key: 'top', label: 'On the second hill', color: GREEN }],
    tiles: ['h1', 'v', 'h2', 'top'],
    graph: { x: 'h1', y: 'v', xLabel: 'Height of the first hill (m)', yLabel: 'Speed at the light gate (m/s)', groupBySeries: true, xMax: function () { return 20; }, yMax: function () { return 20; },
      series: function (p) { return (p.load === 'full' ? 'Full' : 'Empty') + ' cart, friction: ' + FNAME[p.f]; } },
    challenges: [
      { text: 'Start from 12 m or higher. Make the cart pass the second hill slowly: 4.0 m/s or less at its top.', hint: 'The cart needs a little energy left at the top. How much lower than the first hill must the second hill be?',
        done: 'Near the top, almost all the energy is back in the gravitational store, so little is left for speed.',
        test: function (rows) { return rows.some(function (r) { return parseFloat(r.vals.top) <= 4 && r.vals.h1 >= 12; }); } },
      { text: 'Does a full cart reach the gate faster? Do a fair test at two different start heights.', hint: 'At each height, run the cart empty and then full. Keep the friction the same.',
        done: 'The speeds match. A full cart has twice the energy, but also twice the mass to speed up.',
        test: function (rows) {
          var seen = {}, good = {};
          rows.forEach(function (r) { var v = r.vals, k = v.h1 + '|' + v.f; seen[k] = seen[k] || {}; seen[k][v.load] = 1; if (seen[k].empty && seen[k].full) { good[v.f] = good[v.f] || {}; good[v.f][v.h1] = 1; } });
          return Object.keys(good).some(function (f) { return Object.keys(good[f]).length > 1; });
        } },
      { text: 'Set the friction to a lot. In one run, reach 14.0 m/s at the gate (13.7 to 14.3) and pass the second hill at 4.0 m/s or less.', hint: 'With no friction, 10 m gives 14.0 m/s. Run it once to see what friction takes, then predict both heights. Friction acts all along the track, so the second hill needs a bigger drop than before.',
        done: 'By the gate, friction had moved the energy of about 3 m of height to the thermal store. By the second hill it was more than 5 m.',
        test: function (rows) { return rows.some(function (r) { var v = r.vals; return v.f === 'a lot' && v.v >= 13.7 && v.v <= 14.3 && parseFloat(v.top) <= 4; }); } }
    ],
    notes: 'Model: a cart is released from rest and rolls on a smooth track, with g = 9.8 N/kg. Heights are measured from the light gate. Friction is one steady force: 0, 6% or 18% of the weight. On a real ride, air resistance grows with speed and friction changes along the track. Extra wheels under the rails keep the cart on the track. Each light gate has a small random error of about ±0.1 m/s. With no friction, a cart that turns back would roll to and fro for ever, so the run ends when it is back at its start.',

    bench: function (g, s, p, ctx) {
      ctx = ctx || {};
      if (p.h1 == null) { p.h1 = s.h1; p.h2 = s.h2; }
      var t = ctx.clock || 0, key = s.h1 + '|' + s.h2, L = g._rco, i;
      if (!L || L.key !== key || !L.back.parentNode) {
        while (g.firstChild) g.removeChild(g.firstChild);
        L = g._rco = { key: key }; L.back = S('g', null, g); scenery(L.back, s);
        L.far = S('g', null, g);
        var m = S('g', null, g), tt = S('g', { class: 'rco-tent' }, m); tent(tt, 292, 74, 62, '#d8264e'); tent(tt, 532, 60, 50, '#0e8fa8'); tent(tt, 118, 64, 54, '#7a5bd0');
        var bk = S('g', null, m); ground(m); gate(m); coaster(m, s); board({ back: bk, front: m }); L.run = S('g', null, g);
      }
      [L.far, L.run].forEach(function (q) { while (q.firstChild) q.removeChild(q.firstChild); });
      wheel(L.far, t); balloon(L.far, t);
      var q = L.run, xg = X(XG), moving = s.t > 0 && !over(s), hit = !s.end && Math.abs(s.x - XG) < 1.6, top = result(s);
      // where the cart turned back, and the line of its start height
      if (s.turn != null) {
        var fx = X(s.turn), fy = Y(at(s.K, s.turn)[0]);
        S('path', { d: 'M' + X(X0) + ' ' + Y(s.h1) + 'H' + (X(X2) + 40), stroke: '#7E22CE', 'stroke-width': 2, 'stroke-dasharray': '7 5' }, q);
        S('path', { d: 'M' + fx + ' ' + fy + 'v-30l16 6l-16 7', fill: '#ffd23f', stroke: '#7E22CE', 'stroke-width': 2, 'stroke-linejoin': 'round' }, q);
      }
      // light gate: the beam is broken while the cart passes
      S('path', { d: 'M' + (xg - 22) + ' 321H' + (xg + 22), stroke: hit ? '#ffd23f' : '#ff2d2d', 'stroke-width': hit ? 4 : 2.4, 'stroke-dasharray': hit ? '3 6' : null }, q);
      S('path', { d: 'M' + (xg - 22) + ' 321H' + (xg + 22), stroke: hit ? '#ffd23f' : '#ff2d2d', 'stroke-width': 9, 'stroke-opacity': 0.25 }, q);
      S('rect', { x: xg - 45, y: 232, width: 90, height: 54, rx: 9, fill: '#1d2735', stroke: '#64748b', 'stroke-width': 1.5 }, q);
      S('rect', { x: xg - 39, y: 238, width: 78, height: 26, rx: 5, fill: '#06140c' }, q);
      K.txt(q, xg, 258, s.vg == null ? '- -' : read(s.vg, s.e1).toFixed(1) + ' m/s', 'lcd-text', 'font-size:15.5px');
      K.txt(q, xg, 279, 'light gate', null, 'fill:#dbe4ee;font-size:14px;font-weight:700');
      handle(q, X(X0), s.h1, moving); handle(q, X(X2), s.h2, moving);
      if (s.top != null) label(q, X(X2), Math.max(26, Y(s.h2) - 62), /m/.test(top) ? top + ' at the top' : top, GREEN, 14);
      wagon(q, s, p.load === 'full', t);
      station(q, s.end === 'brake' || s.end === 'station');
      var msg = outcome(s, p);
      S('rect', { x: 8, y: 374, width: msg.length * 7 + 22, height: 23, rx: 11.5, fill: '#1d2735', 'fill-opacity': 0.86 }, q); K.txt(q, 19, 390.5, msg, null, 'fill:#fff;font-size:14.5px;font-weight:700', 'start');
      // reduced motion: the zoom view does not play by itself, so draw its still picture again when the cart has moved
      if (ctx.reduced && zoom && s.t) {
        var z = zoom, c = z.g; c.fillStyle = z.cs.getPropertyValue('--lab-well').trim() || '#f4f7fb'; c.fillRect(0, 0, z.w, z.h); c.save();
        var said = this.particles.frame(z.P, s, p, 0, z.w, z.h, c, z.cs), cap = c.canvas.parentNode.querySelector('.lab-p-text'); c.restore(); if (cap && cap.textContent !== said) cap.textContent = said;
      }
      if (ctx.blip) {
        var now = (s.vg != null ? 1 : 0) + (s.top != null ? 2 : 0) + (s.end === 'station' ? 4 : 0);
        if (last && s.t && now > last.n && last.K === s.K) ctx.blip(now >= 4 ? 523 : 880, 0.12);
        last = { n: now, K: s.K };
      }
    },

    particles: {
      title: 'Where is the energy now?',
      aria: 'A tank that shows the energy of the cart in kilojoules, in three layers: gravitational store, kinetic store and thermal store. Below it, a close-up of the wheel and the rail: their particles move more when friction warms them',
      legend: [{ color: BLUE, label: 'Gravitational store (height)' }, { color: GREEN, label: 'Kinetic store (movement)' }, { color: HOT, label: 'Thermal store (warmer parts)' }],
      init: function () { return { t: 0, a: 0 }; },
      frame: function (P, s, p, dt, w, h, g, cs) {
        P.t += dt; zoom = { P: P, w: w, h: h, g: g, cs: cs };
        var ink = (cs && cs.getPropertyValue('--lab-ink').trim()) || '#223', mut = (cs && cs.getPropertyValue('--lab-muted').trim()) || '#667', m = MASS[p.load] / 1000, i, j;
        var tot = total(s) * m, k = s.v * s.v / 2 * m, q = s.q * m, e = tot - k - q, R = function (v) { return Math.round(v * 10) / 10; }, show = [0, R(k), R(q)]; show[0] = Math.max(0, R(R(tot) - show[1] - show[2]));
        var x0 = 16, W = 106, base = h - 24, top = 30, kx = (base - top) / 120, y = base, parts = [[q, '194,65,12', 'T'], [k, '21,128,61', 'K'], [e, '31,111,178', 'G']];
        g.fillStyle = 'rgba(120,140,160,.14)'; K.rr(g, x0, top, W, base - top, 12); g.fill();
        g.save(); K.rr(g, x0, top, W, base - top, 12); g.clip();
        parts.forEach(function (o, n) {
          var H = o[0] * kx; if (H < 0.3) return;
          y -= H; var gr = g.createLinearGradient(x0, 0, x0 + W, 0); gr.addColorStop(0, 'rgba(' + o[1] + ',.72)'); gr.addColorStop(0.5, 'rgb(' + o[1] + ')'); gr.addColorStop(1, 'rgba(' + o[1] + ',.8)');
          g.fillStyle = gr; g.fillRect(x0, y, W, H + 0.5); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.5; g.beginPath();
          for (i = 0; i <= W; i += 6) g.lineTo(x0 + i, y + 1 + Math.sin(i / 14 + P.t * 4 + n) * Math.min(1.6, Math.abs(s.v) * 0.12)); g.stroke();
          if (H > 20) { g.fillStyle = '#fff'; g.font = 'bold 13px sans-serif'; g.textAlign = 'center'; g.fillText({ T: 'thermal', K: 'kinetic', G: 'gravitational' }[o[2]], x0 + W / 2, y + H / 2 + 5); }
        });
        g.restore(); g.strokeStyle = mut; g.lineWidth = 2; K.rr(g, x0, top, W, base - top, 12); g.stroke();
        for (i = 0; i <= 120; i += 20) { g.beginPath(); g.moveTo(x0 + W, base - i * kx); g.lineTo(x0 + W - 7, base - i * kx); g.stroke(); if (i % 40 === 0) { g.fillStyle = ink; g.font = 'bold 12px sans-serif'; g.textAlign = 'left'; g.fillText(String(i), x0 + W + 5, base - i * kx + 4); } }
        g.fillText('kJ', x0 + W + 5, top - 12);
        // the level of the tank: the total never changes
        var ty = base - tot * kx; g.strokeStyle = ink; g.setLineDash([6, 4]); g.beginPath(); g.moveTo(x0 - 9, ty); g.lineTo(x0 + W, ty); g.stroke(); g.setLineDash([]);
        g.textAlign = 'left';
        [['Gravitational', show[0], BLUE], ['Kinetic', show[1], GREEN], ['Thermal', show[2], HOT]].forEach(function (o, n) {
          var yy = 44 + n * 30; g.fillStyle = o[2]; K.rr(g, 164, yy - 11, 14, 14, 4); g.fill(); g.fillStyle = ink; g.font = '14px sans-serif'; g.fillText(o[0], 185, yy + 1);
          g.font = 'bold 15px sans-serif'; g.textAlign = 'right'; g.fillText(o[1].toFixed(1) + ' kJ', w - 12, yy + 1); g.textAlign = 'left';
        });
        g.strokeStyle = mut; g.lineWidth = 1.5; g.beginPath(); g.moveTo(164, 117); g.lineTo(w - 12, 117); g.stroke();
        g.fillStyle = ink; g.font = 'bold 15px sans-serif'; g.fillText('Total', 164, 137); g.textAlign = 'right'; g.fillText(R(tot).toFixed(1) + ' kJ', w - 12, 137); g.textAlign = 'left';
        // close-up of the wheel on the rail
        var bx = 164, by = 160, bw = w - 176, bh = 96, hot = s.end === 'station' || s.end === 'brake' ? 0.3 : 0, warm = Math.min(1, s.q / 110 + hot), amp = 0.5 + warm * 3.4;
        P.a += s.v * dt * 0.5; if (!dt) amp *= 0.6;
        g.save(); K.rr(g, bx, by, bw, bh, 10); g.clip(); g.fillStyle = 'rgba(120,140,160,.14)'; g.fillRect(bx, by, bw, bh);
        var wx = bx + bw / 2, wy = by - 52; g.fillStyle = 'rgba(30,41,59,.9)'; g.beginPath(); g.arc(wx, wy, 108, 0, 6.283); g.fill();
        for (i = 0; i < 44; i++) { var an = P.a + i * 6.2832 / 44, px = wx + 100 * Math.cos(an), py = wy + 100 * Math.sin(an); if (py > by - 6) dot(px, py, i); }
        for (j = 0; j < 3; j++) for (i = 0; i < 12; i++) dot(bx + 8 + i * 15 + (j % 2) * 7 - 3, by + 65 + j * 13, i * 3 + j * 17);
        g.restore(); g.strokeStyle = mut; g.lineWidth = 1.5; K.rr(g, bx, by, bw, bh, 10); g.stroke();
        g.fillStyle = mut; g.font = '12.5px sans-serif'; g.textAlign = 'center'; g.fillText('close-up: wheel and rail', bx + bw / 2, by + bh + 17); g.textAlign = 'left';
        function dot(x, y, n) { x += Math.sin(P.t * 23 + n * 2.1) * amp; y += Math.cos(P.t * 19 + n * 3.7) * amp; g.fillStyle = 'rgb(' + Math.round(110 + 124 * warm) + ',' + Math.round(150 - 62 * warm) + ',' + Math.round(196 - 166 * warm) + ')'; g.beginPath(); g.arc(x, y, 5, 0, 6.283); g.fill(); }
        if (!s.t) return 'The cart is high and still, so all its energy is in the gravitational store. The dashed line marks the total.';
        if (s.end === 'station' || s.end === 'brake') return 'The brakes move energy from the kinetic store to the thermal store. Brakes and rails get warmer, and the total is the same.';
        if (s.end === 'rest') return 'The cart has stopped. The energy it lost is now in the thermal store of the wheels, the rails and the air.';
        if (s.end === 'back') return 'With no friction, nothing goes to the thermal store, so the cart climbs back to its start height.';
        var m0 = at(s.K, s.x)[1] * s.v;
        return (m0 < 0 ? 'Going down: energy moves from the gravitational store to the kinetic store.' : 'Going up: energy moves from the kinetic store back to the gravitational store.') + (p.f === 'none' ? ' The total stays the same.' : ' Friction also moves some to the thermal store.');
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
