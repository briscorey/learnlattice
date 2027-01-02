/* Lab: Seasons and the tilted Earth. How does the month affect the hours of daylight in a town?
 * Every month is shown on its 15th day at noon (an ordinary year, 2025). n = days since 1 January 2000, 12:00 UT.
 * Position of the Sun (Astronomical Almanac low-precision formulas, about 0.01 degrees):
 *   g = 357.528 + 0.9856003 n,  L = 280.460 + 0.9856474 n,  longitude = L + 1.915 sin g + 0.020 sin 2g   (degrees)
 *   distance (au) = 1.00014 - 0.01671 cos g - 0.00014 cos 2g,  1 au = 149.598 million km
 *   sin(declination) = sin(tilt) x sin(longitude).  Real tilt 23.44 degrees (shown as 23.4).
 * Daylight = 2 H / 15 hours, cos H = (sin(-0.833) - sin(lat) sin(dec)) / (cos(lat) cos(dec)).
 *   -0.833 degrees is the usual definition of sunrise and sunset: the top edge of the Sun, lifted by refraction in the air.
 *   cos H <= -1: the Sun does not set (24 h). cos H >= 1: the Sun does not rise (0 h).
 * Height of the Sun at noon = 90 - |lat - dec| (centre of the Sun, no refraction; below 0 = under the horizon).
 * Direct sunlight on flat ground = sin(height) of the most possible.
 * Checked against published tables in tests/lab-seasons.test.js.
 */
(function (root) {
  'use strict';
  var D2R = Math.PI / 180, AU = 149.598, REAL = 23.44, H0 = -0.833, MAXLAT = 80;
  var DAYS = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function sin(d) { return Math.sin(d * D2R); }
  function cos(d) { return Math.cos(d * D2R); }
  function dayN(m) { return 9132 + DAYS[m - 1] + 14; }
  function sunLon(n) { var g = 357.528 + 0.9856003 * n; return 280.460 + 0.9856474 * n + 1.915 * sin(g) + 0.020 * sin(2 * g); }
  function distance(n) { var g = 357.528 + 0.9856003 * n; return AU * (1.00014 - 0.01671 * cos(g) - 0.00014 * cos(2 * g)); }
  function tiltOf(v) { return +v === 23.4 ? REAL : +v; }
  function decl(n, tilt) { return Math.asin(sin(tilt) * sin(sunLon(n))) / D2R; }
  function daylight(lat, dec) {
    var c = (sin(H0) - sin(lat) * sin(dec)) / (cos(lat) * cos(dec));
    return c >= 1 ? 0 : c <= -1 ? 24 : 2 * Math.acos(c) / D2R / 15;
  }
  function noon(lat, dec) { return 90 - Math.abs(lat - dec); }
  function height(lat, dec, hour) { return Math.asin(Math.max(-1, Math.min(1, sin(lat) * sin(dec) + cos(lat) * cos(dec) * cos((hour - 12) * 15)))) / D2R; }
  function share(h) { return h <= 0 ? 0 : sin(h); }
  function place(lat) { return lat === 0 ? '0°' : Math.abs(lat) + '° ' + (lat > 0 ? 'N' : 'S'); }
  function read(m, lat, tilt) {
    var n = dayN(m), d = decl(n, tiltOf(tilt));
    return { m: m, place: place(lat), tilt: +tilt, hours: Math.round(daylight(lat, d) * 10) / 10, noon: Math.round(noon(lat, d)) + 0, dist: Math.round(distance(n) * 10) / 10 };
  }
  function aim(n) { return (sunLon(n) + 90) * D2R; }   // 0 = December, right; anticlockwise
  // The window: x right, y up, z towards the spacecraft, which stays on our side of the orbit picture. So N leans right all year.
  // f = 1: the Sun is on the left (October to March). f = -1: on the right (April to September).
  function frame(n, tilt) {
    var th = aim(n), f = Math.cos(th) >= 0 ? 1 : -1, A = [sin(tilt) * Math.cos(th) * f, cos(tilt), sin(tilt) * Math.sin(th) * f], dec = decl(n, tilt), c = cos(dec), k = sin(dec);
    var m = [(-f - A[0] * k) / c, -A[1] * k / c, -A[2] * k / c];      // towards noon, square to the axis
    return { th: th, f: f, A: A, m: m, e: [A[1] * m[2] - A[2] * m[1], A[2] * m[0] - A[0] * m[2], A[0] * m[1] - A[1] * m[0]], dec: dec };
  }
  function spot(F, lat, H) {
    var a = sin(lat), b = cos(lat) * cos(H), c = cos(lat) * sin(H);
    return [F.A[0] * a + F.m[0] * b + F.e[0] * c, F.A[1] * a + F.m[1] * b + F.e[1] * c, F.A[2] * a + F.m[2] * b + F.e[2] * c];
  }
  // one set of words for the sky panel, the zoom view, the page text and screen readers
  function hm(t) { var q = Math.round(t * 60); return Math.floor(q / 60) + ':' + (q % 60 < 10 ? '0' : '') + q % 60; }
  function words(lat, dec) {
    var L = daylight(lat, dec), h = noon(lat, dec), w = { L: L, h: h, edge: L > 0 && h < 1 };
    w.noon = w.edge ? 'at the horizon at noon' : Math.round(h) + '° high at noon';
    w.rise = L > 0 && L < 24 ? 'sunrise ' + hm(12 - L / 2) : ''; w.set = L > 0 && L < 24 ? 'sunset ' + hm(12 + L / 2) : '';
    w.all = L === 0 ? 'The Sun does not rise' : L === 24 ? 'The Sun does not set' : '';
    return w;
  }
  function say(s, p) {
    var w = words(s.lat, decl(dayN(s.m), tiltOf(p.tilt)));
    return (s.name || place(s.lat)) + ', ' + MONTHS[s.m - 1] + ': ' + (w.all || w.rise + ', ' + w.set) + '.' + (w.L ? ' The Sun is ' + w.noon + '.' : '');
  }
  var TOWNS = { lon: { name: 'London', lat: 51.5, lng: 0 }, syd: { name: 'Sydney', lat: -34, lng: 151 }, rov: { name: 'Rovaniemi', lat: 66.5, lng: 26 } };
  // recorded rows of each place on the real Earth, by month
  function some(rows, f) {
    var o = {};
    rows.forEach(function (r) { if (r.vals.tilt === 23.4) (o[r.vals.place] = o[r.vals.place] || {})[r.vals.m] = r.vals; });
    return Object.keys(o).some(function (k) { return f(o[k], /S/.test(k)); });
  }
  var QUEST = [
    function (rows) { return some(rows, function (q) { var h = Object.keys(q).map(function (k) { return q[k].hours; }); return q[6] && q[12] && h.length > 2 && Math.max.apply(0, h) - Math.min.apply(0, h) < 0.5; }); },
    function (rows) { return some(rows, function (q, south) { return south && Object.keys(q).some(function (k) { var o = q[(+k + 5) % 12 + 1]; return q[k].hours === 24 && o && o.hours === 0; }); }); },
    function (rows) { return some(rows, function (q) { return q[6] && q[6].hours === 8.7 && q[12]; }); }
  ];
  var MODEL = { dayN: dayN, sunLon: sunLon, distance: distance, decl: decl, daylight: daylight, noon: noon, height: height, share: share, place: place, read: read, tiltOf: tiltOf, TOWNS: TOWNS, QUEST: QUEST, frame: frame, spot: spot, words: words, say: say, REAL: REAL, MAXLAT: MAXLAT };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;

  var S = root.LLLab.svg, K = root.LLLab.scene('sea'), T = K.txt;
  var OX = 172, OY = 145, RX = 118, RY = 64, EL = Math.asin(RY / RX);
  var GX = 508, GY = 142, GR = 84, TX = 380, TY = 84;   // the globe, the latitude track
  var SX = 14, SY = 264, SW = 612, SH = 128, HZ = 360;   // the sky panel
  var WHITE = 'fill:#e8eefc;font-weight:700;font-size:', GOLD = '#FFD54A', PINK = '#FF6FB0', DIM = 'fill:#c4d1fb;font-weight:700;font-size:13px', NS = 'fill:#fff;font-weight:800;font-size:13px;stroke:#0a1430;stroke-width:3px;paint-order:stroke';
  var view = { n: null, e: REAL, t: 0, f: 0, cut: -9 };
  // land, drawn by hand: longitude, latitude, ...
  var LAND = [
    [-17, 15, -16, 24, -10, 31, -6, 36, 10, 37, 20, 32, 32, 31, 37, 21, 43, 12, 51, 12, 41, -3, 40, -15, 35, -23, 30, -31, 19, -35, 12, -18, 13, -6, 9, 4, -7, 5],
    [-9, 37, -9, 43, -1, 44, -4, 48, 8, 54, 10, 58, 5, 60, 14, 68, 28, 71, 44, 67, 70, 72, 104, 77, 140, 73, 178, 68, 163, 61, 157, 52, 153, 59, 137, 54, 135, 44, 127, 39, 121, 30, 108, 20, 107, 10, 103, 2, 97, 17, 89, 22, 80, 9, 73, 20, 66, 25, 57, 26, 59, 21, 44, 13, 35, 28, 36, 36, 27, 38, 22, 37, 14, 42, 8, 44, 0, 39],
    [-166, 66, -140, 70, -95, 72, -81, 68, -93, 58, -80, 52, -72, 61, -56, 52, -66, 44, -75, 37, -81, 26, -90, 30, -97, 25, -95, 18, -87, 21, -83, 10, -79, 8, -92, 15, -105, 20, -115, 31, -124, 40, -125, 49, -140, 60, -158, 57],
    [-78, 8, -60, 9, -50, 0, -35, -7, -40, -22, -52, -33, -63, -42, -68, -54, -74, -50, -71, -30, -71, -18, -81, -5],
    [114, -22, 122, -17, 131, -12, 136, -15, 142, -11, 146, -19, 153, -27, 150, -37, 143, -39, 135, -33, 125, -33, 115, -34],
    [-5, 50, 1, 52, -2, 57, -5, 58], [131, 32, 140, 36, 144, 44, 137, 38], [44, -24, 44, -16, 50, -14, 47, -25], [167, -46, 173, -41, 175, -36, 178, -38, 171, -45], [110, -3, 117, 6, 117, -4], [132, -2, 147, -6, 150, -10, 138, -8], [96, 5, 105, -5, 102, -4]
  ], ICE = [[-45, 60, -22, 70, -18, 80, -40, 83, -65, 78, -54, 70], [0, -70, 30, -68, 60, -67, 90, -66, 120, -67, 150, -69, 168, -77, 200, -77, 230, -74, 260, -72, 290, -71, 302, -64, 300, -76, 330, -77]];
  var CLOUD = [[-30, 42, -10, 50, 15, 52], [60, -38, 90, -46, 120, -44], [-150, 12, -125, 8, -100, 10], [150, 32, 172, 42, 196, 44], [-25, -42, 5, -50, 30, -46], [66, 4, 88, -4, 110, 6]];

  // where the name of the chosen month goes: clear of the Earth, its N and the spacecraft
  function tag(s, th) { var q = orbitXY(th), w = MONTHS[s.m - 1].length * 8.2 + 18; return { w: w, x: Math.max(w / 2 + 6, Math.min(334 - w / 2, q.x)), y: q.y + (Math.sin(th) < -0.7 ? 40 : -48) }; }
  function orbitXY(th) { return { x: OX + RX * Math.cos(th), y: OY - RY * Math.sin(th) }; }
  function px(q, k) { return (GX + q[0] * GR * (k || 1)).toFixed(1) + ' ' + (GY - q[1] * GR * (k || 1)).toFixed(1); }

  function plate(g, x, y, w, t) { S('rect', { x: x, y: y, width: w, height: 22, rx: 11, fill: '#0a1430', 'fill-opacity': 0.8 }, g); T(g, x + w / 2, y + 16, t, null, WHITE + '14px'); }
  function skyColour(h) {
    var st = [[-18, 8, 14, 38], [-10, 28, 34, 84], [-5, 92, 68, 122], [-0.8, 240, 142, 92], [5, 255, 208, 140], [14, 150, 205, 240], [40, 84, 168, 232], [90, 58, 142, 220]], i = 0;
    if (h <= -18) h = -18;
    while (i < st.length - 2 && h > st[i + 1][0]) i++;
    var a = st[i], b = st[i + 1], f = (h - a[0]) / (b[0] - a[0]);
    return 'rgb(' + [1, 2, 3].map(function (k) { return Math.round(a[k] + (b[k] - a[k]) * f); }).join(',') + ')';
  }
  // a ball lit by the Sun at the centre of the orbit: the night side is the true shape for this view. The axis is the same for every month.
  function ball(g, x, y, r, th, tilt, main) {
    var c = Math.sin(th) * Math.cos(EL), a = Math.atan2(Math.sin(th) * Math.sin(EL), -Math.cos(th)) / D2R, ax = sin(tilt) * r, ay = -cos(tilt) * Math.cos(EL) * r;
    function pole(k0, k1) { S('line', { x1: x + ax * k0, y1: y + ay * k0, x2: x + ax * k1, y2: y + ay * k1, stroke: '#fff', 'stroke-width': 2.6, 'stroke-linecap': 'round' }, g); }
    pole(-1.55, 0);
    S('circle', { cx: x, cy: y, r: r, fill: 'url(#sea-sea)', stroke: '#8fb6ee', 'stroke-width': 1.5 }, g);
    if (main) S('path', { d: 'M' + (x - r * 0.5) + ' ' + (y - r * 0.55) + 'q' + r * 0.5 + ' -' + r * 0.4 + ' ' + r * 0.9 + ' 0q-' + r * 0.1 + ' ' + r * 0.5 + ' -' + r * 0.5 + ' ' + r * 0.5 + 'q0 ' + r * 0.6 + ' -' + r * 0.3 + ' ' + r * 0.5 + 'z', fill: '#58b368' }, g);
    S('path', { transform: 'translate(' + x + ' ' + y + ') rotate(' + a + ')', d: 'M0 ' + -r + 'A' + r + ' ' + r + ' 0 0 0 0 ' + r + 'A' + Math.abs(c) * r + ' ' + r + ' 0 0 ' + (c > 0 ? 1 : 0) + ' 0 ' + -r + 'z', fill: '#06102b', 'fill-opacity': 0.74 }, g);
    pole(0.85, 1.55);
    T(g, x + ax * (1.55 + 8 / r), y + ay * (1.55 + 8 / r) + 4.5, 'N', null, NS);
  }

  function craft(F) {
    var q = orbitXY(F.th), x = F.f * Math.sin(F.th), y = F.f * Math.cos(F.th) * RY / RX, l = Math.hypot(x, y) / 38;
    return { x: q.x + x / l, y: q.y + y / l, a: Math.atan2(-y, -x) / D2R };
  }

  function scenery(g, s, F, tilt) {
    var d = S('defs', null, g), i, r = root.LLLab.rng(41), q, x, tg = tag(s, F.th), cr = craft(F);
    K.grad(d, 'sea-space', [[0, '#1b2b5c'], [0.55, '#0c1533'], [1, '#050916']], { r: 0.85, cx: 0.26, cy: 0.35 });
    K.grad(d, 'sea-band', [[0, '#a8b8ff', 0], [0.5, '#a8b8ff', 0.11], [1, '#a8b8ff', 0]], { v: 1 });
    K.grad(d, 'sea-glow', [[0, '#fff3c0', 0.95], [0.3, '#ffcf4a', 0.5], [1, '#ff8a1e', 0]], { r: 0.5 });
    K.grad(d, 'sea-sun', [[0, '#fffdf0'], [0.55, '#ffe680'], [1, '#ffb52e']], { r: 0.55 });
    K.grad(d, 'sea-sea', [[0, '#7cc4f5'], [0.55, '#2f7fd0'], [1, '#1b4f9c']], { r: 0.75, cx: 0.36, cy: 0.4 });
    K.grad(d, 'sea-atm', [[0.82, '#7fc6ff', 0], [0.88, '#7fc6ff', 0.55], [1, '#7fc6ff', 0]], { r: 0.5 });
    K.grad(d, 'sea-night', [[0, '#030817', 0], [0.06, '#030817', 0.72], [1, '#030817', 0.84]]);
    K.grad(d, 'sea-frame', [[0, '#e6ecf5'], [0.5, '#8d9bb1'], [1, '#56637a']], { v: 1 });
    K.grad(d, 'sea-haze', [[0, '#fff', 0.16], [0.6, '#fff', 0], [1, '#fff0d0', 0.3]], { v: 1 });
    S('circle', { cx: GX, cy: GY, r: GR }, S('clipPath', { id: 'sea-gc' }, d));
    S('rect', { x: SX, y: SY, width: SW, height: SH, rx: 14 }, S('clipPath', { id: 'sea-sc' }, d));
    S('rect', { x: SX, y: SY, width: SW, height: HZ - SY }, S('clipPath', { id: 'sea-up' }, d)); S('rect', { x: SX, y: HZ, width: SW, height: 60 }, S('clipPath', { id: 'sea-dn' }, d));
    S('rect', { width: 640, height: 400, fill: 'url(#sea-space)' }, g);
    S('path', { d: 'M0 210L350 20V120L0 300z', fill: 'url(#sea-band)' }, g);
    for (i = 0; i < 70; i++) S('circle', { cx: r() * 640, cy: r() * 262, r: 0.4 + r() * 1.1, fill: i % 7 ? '#fff' : '#ffdca8', 'fill-opacity': 0.25 + r() * 0.6 }, g);
    T(g, 14, 20, '1  Pull the Earth', null, WHITE + '14.5px', 'start'); T(g, 334, 254, 'not to scale', null, DIM, 'end');
    // the orbit with its twelve months
    S('ellipse', { cx: OX, cy: OY, rx: RX, ry: RY, fill: 'none', stroke: '#7f95d6', 'stroke-width': 9, 'stroke-opacity': 0.16 }, g);
    S('ellipse', { cx: OX, cy: OY, rx: RX, ry: RY, fill: 'none', stroke: '#a9bbf0', 'stroke-width': 1.6, 'stroke-dasharray': '2 6', 'stroke-linecap': 'round' }, g);
    for (i = 1; i <= 12; i++) {
      var th = aim(dayN(i)); q = orbitXY(th);
      if (i === s.m) continue;
      var dot = i % 3 || Math.abs((i - s.m + 18) % 12 - 6) === 1;   // no globe next to the Earth
      if (dot) S('circle', { cx: q.x, cy: q.y, r: 3, fill: '#c4d1fb' }, g); else ball(g, q.x, q.y, 13, th, tilt);
      var lx = OX + (RX + (dot ? 21 : 29)) * Math.cos(th) - (i === 3 && !dot ? 25 : 0), ly = OY - (RY + (dot ? 23 : i === 3 ? 14 : 32)) * Math.sin(th) + 4.5;
      if ((Math.abs(lx - tg.x) > tg.w / 2 + 14 || Math.abs(ly - 4 - tg.y) > 20) && Math.hypot(lx - cr.x, ly - 4 - cr.y) > 21) T(g, lx, ly, MONTHS[i - 1].slice(0, 3), null, DIM);
    }
    // the window of the spacecraft
    T(g, 344, 20, '2  Pull the town. Gold = day, blue = night', null, WHITE + '14px', 'start');
    S('rect', { x: 342, y: 27, width: 284, height: 230, rx: 24, fill: '#070d22', stroke: 'url(#sea-frame)', 'stroke-width': 5 }, g);
    for (i = 0; i < 26; i++) S('circle', { cx: 352 + r() * 264, cy: 36 + r() * 212, r: 0.4 + r(), fill: '#fff', 'fill-opacity': 0.3 + r() * 0.5 }, g);
    [-0.8, -0.4, 0, 0.4, 0.8].forEach(function (k) {
      x = GX - F.f * (GR * Math.sqrt(1 - k * k) + 3); var y = GY - k * GR, a = F.f * 10;
      S('path', { d: 'M' + (F.f > 0 ? 345 : 623) + ' ' + y + 'H' + (x - a), stroke: GOLD, 'stroke-opacity': 0.5, 'stroke-width': 2.5 }, g);
      S('path', { d: 'M' + (x - a) + ' ' + (y - 5) + 'l' + a + ' 5l' + -a + ' 5z', fill: GOLD }, g);
    });
    T(g, GX - F.f * 82, 50, 'day', null, 'fill:' + GOLD + ';font-weight:800;font-size:14px'); T(g, GX + F.f * 82, 50, 'night', null, 'fill:#a9bbf0;font-weight:800;font-size:14px');
    T(g, 617, 250, 'spacecraft view', null, 'fill:#a9bbf0;font-weight:700;font-size:13px', 'end');
    // the latitude track
    T(g, TX, 250, 'latitude', null, DIM);
    S('line', { x1: TX, x2: TX, y1: GY - TY, y2: GY + TY, stroke: '#0a1430', 'stroke-width': 9, 'stroke-linecap': 'round' }, g);
    S('line', { x1: TX, x2: TX, y1: GY - TY, y2: GY + TY, stroke: '#c4d1fb', 'stroke-width': 3, 'stroke-linecap': 'round' }, g);
    for (i = -80; i <= 80; i += 20) S('line', { x1: TX - (i ? 5 : 9), x2: TX + (i ? 5 : 9), y1: GY - i / 80 * TY, y2: GY - i / 80 * TY, stroke: '#e8eefc', 'stroke-width': i ? 1.5 : 2.5 }, g);
    sky(g, d, s, F.dec);
  }

  function X(h) { return SX + h / 24 * SW; }
  // the sky of the town from midnight to midnight: the colour and the path of the Sun come from its height at each time
  function sky(g, d, s, dec) {
    var i, st = [], up = '', h, a, y, w = words(s.lat, dec), L = w.L, c = S('g', { 'clip-path': 'url(#sea-sc)' }, g), r = root.LLLab.rng(9);
    for (i = 0; i <= 48; i++) st.push([i / 48, skyColour(height(s.lat, dec, i / 2))]);
    K.grad(d, 'sea-sky', st);
    S('rect', { x: SX, y: SY, width: SW, height: SH, fill: 'url(#sea-sky)' }, c);
    S('rect', { x: SX, y: SY, width: SW, height: HZ - SY, fill: 'url(#sea-haze)' }, c);
    for (i = 0; i < 44; i++) { h = r() * 24; a = height(s.lat, dec, h); y = SY + 4 + r() * 80; if (a < -7) S('circle', { cx: X(h), cy: y, r: 0.6 + r() * 0.9, fill: '#fff', 'fill-opacity': Math.min(0.9, (-7 - a) / 9) }, c); }
    // hills and the town
    S('path', { d: 'M0 360V348Q60 336 130 350T300 352T470 346T640 350V360z', fill: '#16291f', 'fill-opacity': 0.55 }, c);
    [[44, 15, 12], [60, 18, 20], [80, 13, 10], [548, 16, 14], [566, 14, 22], [582, 20, 11]].forEach(function (b) {
      S('path', { d: 'M' + b[0] + ' 360v' + -b[2] + 'l' + b[1] / 2 + ' -7l' + b[1] / 2 + ' 7v' + b[2] + 'z', fill: '#0d1a26' }, c);
      S('rect', { x: b[0] + b[1] / 2 - 2.5, y: HZ - b[2] + 3, width: 5, height: 5, fill: height(s.lat, dec, (b[0] - SX) / SW * 24) < 0 ? '#ffd772' : '#5b7391' }, c);
    });
    S('rect', { x: SX, y: HZ, width: SW, height: 34, fill: '#122219' }, c);
    for (i = 0; i <= 96; i++) up += (i ? 'L' : 'M') + X(i / 4).toFixed(1) + ' ' + (HZ - height(s.lat, dec, i / 4)).toFixed(1);
    [['#7c4a00', 0.35, 6, 'up'], ['#fff2b8', 1, 3, 'up'], ['#9fb4c9', 0.5, 2, 'dn']].forEach(function (o) { S('path', { d: up, fill: 'none', stroke: o[0], 'stroke-opacity': o[1], 'stroke-width': o[2], 'stroke-dasharray': o[3] === 'dn' ? '3 5' : null, 'clip-path': 'url(#sea-' + o[3] + ')' }, c); });
    S('line', { x1: SX, x2: SX + SW, y1: HZ, y2: HZ, stroke: '#0a1430', 'stroke-width': 2 }, c);
    if (L > 0) S('line', { x1: X(12 - L / 2), x2: X(12 + L / 2), y1: HZ, y2: HZ, stroke: GOLD, 'stroke-width': 5 }, c);
    // words under the horizon
    var b = WHITE + '14px', xr = X(12 - L / 2), xs = X(12 + L / 2), wide = xr < SX + 100;
    if (w.all) T(c, 320, 375, w.all, null, b); else { T(c, wide ? xr + 4 : xr - 2, 375, w.rise, null, b, wide ? 'start' : 'end'); T(c, wide ? xs - 4 : xs + 2, 375, w.set, null, b, wide ? 'end' : 'start'); }
    [[0, 'midnight', 'start', 10], [6, '6:00', 'middle', 0], [12, 'noon', 'middle', 0], [18, '18:00', 'middle', 0], [24, 'midnight', 'end', -10]].forEach(function (o) {
      T(c, X(o[0]) + o[3], 388.5, o[1], null, 'fill:#b4c6d4;font-weight:700;font-size:13px', o[2]);
    });
    if (w.h > 12) S('line', { x1: 320, x2: 320, y1: HZ - 3, y2: HZ - w.h + 9, stroke: '#0a1430', 'stroke-width': 2, 'stroke-dasharray': '4 3' }, c);
    var tx = '3  The sky ' + (s.name ? 'above ' + s.name : 'at ' + place(s.lat)) + ', 15 ' + MONTHS[s.m - 1], tw = tx.length * 6.7 + 20;
    plate(c, SX + 7, SY + 7, tw, tx);
    if (L > 0) {   // never on the path of the Sun
      a = w.noon.length * 6.4 + 20; y = w.h > 50 ? HZ - 27 : HZ - Math.max(w.h, 0) - 38;
      plate(c, y < SY + 33 ? Math.max(320 - a / 2, SX + tw + 13) : 320 - a / 2, y, a, w.noon);
    }
    S('rect', { x: SX, y: SY, width: SW, height: SH, rx: 14, fill: 'none', stroke: '#5c6f9c', 'stroke-width': 1.5 }, g);
  }

  function shape(F, pts, H, close) {
    var d = '', i, k, seen = false, q, n = pts.length / 2;
    for (i = 0; i < n; i++) for (k = 0; k < 3; k++) {
      var j = (i + 1) % n, f = k / 3; if (!close && j === 0) break;
      q = spot(F, pts[2 * i + 1] * (1 - f) + pts[2 * j + 1] * f, H + pts[2 * i] * (1 - f) + pts[2 * j] * f);
      if (q[2] < 0) { if (!close) continue; var l = Math.hypot(q[0], q[1]) || 1; q = [q[0] / l, q[1] / l]; } else seen = true;
      d += (d ? 'L' : 'M') + px(q);
    }
    return seen ? d + (close ? 'z' : '') : '';
  }
  function ring(g, F, lat, near, lit, attrs) {
    var d = '', pen = false, H, q;
    for (H = 0; H <= 360; H += 4) {
      q = spot(F, lat, H);
      if ((q[2] >= -0.001) === near && (lit == null || (q[0] * F.f < -sin(H0)) === lit)) { d += (pen ? 'L' : 'M') + px(q); pen = true; } else pen = false;
    }
    if (d) S('path', Object.assign({ d: d, fill: 'none', 'stroke-linecap': 'round' }, attrs), g);
  }

  function globe(g, s, F, hour, fade) {
    var c, H = (hour - 12) * 15 - s.lng, poles = [1, -1].map(function (k) { return { k: k, near: F.A[2] * k >= 0, q: F.A.map(function (v) { return v * k; }) }; });
    function pole(o) { S('path', { d: 'M' + px(o.q) + 'L' + px(o.q, 1.13), stroke: '#fff', 'stroke-width': 4, 'stroke-linecap': 'round' }, g); }
    function land(list, fill, line) { list.forEach(function (p) { var d = shape(F, p, H, true); if (d) S('path', { d: d, fill: fill, stroke: line, 'stroke-width': 1, 'stroke-linejoin': 'round' }, c); }); }
    S('circle', { cx: GX, cy: GY, r: GR * 1.16, fill: 'url(#sea-atm)' }, g);
    poles.forEach(function (o) { if (!o.near) pole(o); });
    S('circle', { cx: GX, cy: GY, r: GR, fill: 'url(#sea-sea)' }, g);
    c = S('g', { 'clip-path': 'url(#sea-gc)' }, g);
    land(LAND, '#5fb36a', '#3f8f52'); land(ICE, '#f3f8fd', '#c9dced');
    CLOUD.forEach(function (p) { var d = shape(F, p, H, false); if (d) S('path', { d: d, fill: 'none', stroke: '#fff', 'stroke-opacity': 0.5, 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, c); });
    S('rect', { x: -3, y: GY - GR, width: GR + 3, height: 2 * GR, fill: 'url(#sea-night)', transform: 'translate(' + GX + ' 0) scale(' + F.f + ' 1)' }, c);
    ring(g, F, 0, true, null, { stroke: '#fff', 'stroke-width': 1.6, 'stroke-dasharray': '5 4', 'stroke-opacity': 0.85 });
    var q = spot(F, 0, 128 * F.f); T(g, GX + q[0] * GR, GY - q[1] * GR + 15 + 22 * Math.max(Math.abs(F.A[0]), -F.A[2]), 'equator', null, 'fill:#dfe8ff;font-weight:700;font-size:13px');
    // the circle that the town travels in one day: gold in the light, blue in the dark
    ring(g, F, s.lat, false, true, { stroke: GOLD, 'stroke-width': 2, 'stroke-opacity': 0.6, 'stroke-dasharray': '1 5' });
    ring(g, F, s.lat, false, false, { stroke: '#8fb0ff', 'stroke-width': 2, 'stroke-opacity': 0.6, 'stroke-dasharray': '1 5' });
    ring(g, F, s.lat, true, false, { stroke: '#7ea2ff', 'stroke-width': 4 });
    ring(g, F, s.lat, true, true, { stroke: '#8a5200', 'stroke-width': 6, 'stroke-opacity': 0.5 }); ring(g, F, s.lat, true, true, { stroke: GOLD, 'stroke-width': 4 });
    poles.forEach(function (o) {
      if (o.near) pole(o);
      var l = Math.hypot(o.q[0], o.q[1]), k = (Math.max(l * 1.13, o.near ? 0 : 1.04) + 0.13) / l * GR;
      T(g, GX + o.q[0] * k, GY - o.q[1] * k + 5, o.k > 0 ? 'N' : 'S', null, NS);
    });
    // from the track to the circle, and the town itself
    var ty = GY - s.lat / MAXLAT * TY, tq = spot(F, s.lat, (hour - 12) * 15), far = tq[2] < -0.02;
    S('path', { d: 'M' + (TX + 30) + ' ' + ty + 'L' + px(spot(F, s.lat, F.f > 0 ? 0 : 180)), stroke: PINK, 'stroke-width': 2, 'stroke-dasharray': '4 3', fill: 'none' }, g);
    S('circle', { cx: GX + tq[0] * GR, cy: GY - tq[1] * GR, r: far ? 4 : 7, fill: PINK, stroke: '#fff', 'stroke-width': far ? 1 : 2.2, opacity: far ? 0.45 : 1 }, g);
    if (fade > 0) S('rect', { x: 415, y: 31, width: 205, height: 222, rx: 16, fill: '#070d22', opacity: fade }, g);
    S('rect', { x: TX - 31, y: ty - 13, width: 62, height: 26, rx: 13, fill: '#B3125F', stroke: '#fff', 'stroke-width': 2 }, g);
    T(g, TX, ty + 5, place(s.lat), null, 'fill:#fff;font-weight:800;font-size:13.5px');
  }

  root.LLLab.register('seasons', {
    title: 'Seasons and the tilted Earth',
    mode: 'steps',
    controls: [{ id: 'tilt', label: 'Tilt of the Earth', type: 'select', value: '23.4', live: true, options: [{ v: '0', label: '0° (no tilt)' }, { v: '23.4', label: '23.4° (real)' }, { v: '45', label: '45° (what if?)' }] }],
    actions: [{ id: 'lon', label: 'London 51.5° N' }, { id: 'syd', label: 'Sydney 34° S' }, { id: 'rov', label: 'Rovaniemi 66.5° N' }],
    init: function () { return { m: 3, lat: 51.5, lng: 0, name: 'London' }; },
    act: function (s, id) { var t = TOWNS[id]; return { m: s.m, lat: t.lat, lng: t.lng, name: t.name }; },
    share: ['m', 'lat'],
    drag: function (s) {
      var q = orbitXY(aim(dayN(s.m)));
      return [
        { id: 'm', x: q.x, y: q.y, label: 'Month: pull the Earth along its orbit', value: s.m, min: s.m === 1 ? 0 : 1, max: s.m === 12 ? 13 : 12, step: 1, text: MONTHS[s.m - 1],   // the year goes round
          toValue: function (x, y) {
            var a = Math.atan2(-(y - OY) / RY, (x - OX) / RX), best = 1, bd = 9, i, e;
            for (i = 1; i <= 12; i++) { e = a - aim(dayN(i)); e = Math.abs(Math.atan2(Math.sin(e), Math.cos(e))); if (e < bd) { bd = e; best = i; } }
            return best;
          } },
        { id: 'lat', x: TX, y: GY - s.lat / MAXLAT * TY, label: 'Latitude of the town: pull up for north, down for south', value: s.lat, min: -MAXLAT, max: MAXLAT, step: 1, text: place(s.lat), toValue: function (x, y) { return (GY - y) / TY * MAXLAT; } }
      ];
    },
    set: function (s, id, v) { return id === 'm' ? { m: (v + 11) % 12 + 1, lat: s.lat, lng: s.lng, name: s.name } : { m: s.m, lat: v, lng: s.lng, name: '' }; },
    readings: function (s, p) { return read(s.m, s.lat, p.tilt); },
    say: say,
    readoutText: function (r, p) { var q = r.hours + ' hours of daylight, tilt ' + r.tilt + '°, ' + r.dist + ' million km from the Sun. ', s = { m: r.m, lat: parseFloat(r.place) * (/S/.test(r.place) ? -1 : 1) }; return q + say(s, p); },
    columns: [{ key: 'm', label: 'Month (1 to 12)', dp: 0 }, { key: 'place', label: 'Latitude' }, { key: 'tilt', label: 'Tilt (°)', dp: 1 }, { key: 'hours', label: 'Daylight (hours)', dp: 1, color: '#B45309' }, { key: 'noon', label: 'Sun at noon (°)', dp: 0 }, { key: 'dist', label: 'Distance to the Sun (million km)', dp: 1 }],
    tiles: ['hours', 'dist'],
    graph: { x: 'm', y: 'hours', xLabel: 'Month (1 = January, 12 = December)', yLabel: 'Daylight (hours)', groupBySeries: true, xMin: 0, yStep: 4, xMax: function () { return 12; }, yMax: function () { return 24; }, series: function (p, r) { return r.place + ', tilt ' + r.tilt + '°'; } },
    challenges: [
      { text: 'On the real Earth, find a latitude where the daylight changes by less than half an hour in the whole year. Show it with June, December and one more month.', hint: 'Compare London with Sydney. What happens as you pull the marker from one to the other?', done: 'Near the equator, day and night share the circle almost equally in every month.', test: QUEST[0] },
      { text: 'On the real Earth, find a place in the south where the Sun does not set. Then show that six months later it does not rise there.', hint: 'Rovaniemi has this in June. Which month is the opposite one, and how far south must you go?', done: 'Near the South Pole the whole circle is in the light in December, and the whole circle is in the dark in June.', test: QUEST[1] },
      { text: 'A postcard from a town on the real Earth says: "In June we have only 8.7 hours of daylight." Find its latitude and record June. Then record the month with its longest day.', hint: 'Is June summer or winter there? That tells you which half of the world it is in.', done: 'The town is at about 46° S, like Dunedin in New Zealand. Its longest day is in December.', test: QUEST[2] }
    ],
    notes: 'Model: each month is shown on its 15th day. Times are Sun time: noon is when the Sun is highest, so your clock can show a different time. Sunrise and sunset are when the top edge of the Sun touches the horizon. Air bends the light a little, so there are about 12.1 hours of daylight at the equator and not exactly 12. A height below 0° at noon means that the Sun is under the horizon. The axis always points the same way in space. The spacecraft stays on your side of the Earth, so the Sun is on the left of its picture from October to March and on the right from April to September. Clouds, mountains and the light lost in the air are left out. Sizes and distances are not to scale, and the 0° and 45° worlds are imaginary.',

    ambient: true,
    bench: function (g, s, p, ctx) {
      ctx = ctx || {};
      var clock = ctx.clock || 0, want = dayN(s.m), e = tiltOf(p.tilt), dt = Math.min(0.05, Math.max(0, clock - view.t)), k = 1 - Math.exp(-9 * dt);
      view.t = clock;
      if (!clock || view.n == null) { view.n = want; view.e = e; } else {
        var gap = ((want - view.n + 182.625) % 365.25 + 365.25) % 365.25 - 182.625;   // the short way round
        view.n = Math.abs(gap) < 0.1 ? want : view.n + gap * k; view.e = Math.abs(e - view.e) < 0.05 ? e : view.e + (e - view.e) * k;
      }
      var F = frame(view.n, view.e), key = [view.n.toFixed(2), view.e.toFixed(2), s.lat, s.m, s.name].join();
      if (g._sea !== key || !g.firstChild) {   // still parts: drawn again only after a change
        while (g.firstChild) g.removeChild(g.firstChild);
        scenery(S('g', null, g), s, F, view.e); g._sea = key; S('g', null, g);
      }
      var h = g.childNodes[1]; while (h.firstChild) h.removeChild(h.firstChild);
      var hour = (12 + clock * 1.5) % 24, i, q = orbitXY(F.th), pul = 1 + 0.04 * Math.sin(clock * 1.4);
      S('line', { x1: OX, y1: OY, x2: q.x, y2: q.y, stroke: GOLD, 'stroke-width': 2, 'stroke-dasharray': '5 5', 'stroke-dashoffset': -(clock * 12) % 10, 'stroke-opacity': 0.8 }, h);
      S('circle', { cx: OX, cy: OY, r: 62 * pul, fill: 'url(#sea-glow)' }, h);
      for (i = 0; i < 12; i++) { var a = i * 30 * D2R + clock * 0.05, l = 32 + 4 * Math.sin(clock * 1.1 + i * 2); S('line', { x1: OX + 28 * Math.cos(a), y1: OY + 28 * Math.sin(a), x2: OX + l * Math.cos(a), y2: OY + l * Math.sin(a), stroke: '#ffe08a', 'stroke-width': 2.5, 'stroke-linecap': 'round', 'stroke-opacity': 0.7 }, h); }
      S('circle', { cx: OX, cy: OY, r: 24, fill: 'url(#sea-sun)' }, h);
      T(h, OX, OY + 5, 'Sun', null, 'fill:#7a3d00;font-weight:800;font-size:14px');
      // the spacecraft is on our side of the Earth and looks along the edge of night
      var cr = craft(F), sc = S('g', { transform: 'translate(' + cr.x.toFixed(1) + ' ' + cr.y.toFixed(1) + ') rotate(' + cr.a.toFixed(1) + ')' }, h);
      S('path', { d: 'M8 0L34 -11V11z', fill: '#9fe0ff', 'fill-opacity': 0.22 }, sc);
      S('path', { d: 'M-3 -14h6v9h-6zM-3 5h6v9h-6z', fill: '#4f7fe0', stroke: '#cfe0ff', 'stroke-width': 1 }, sc);
      S('rect', { x: -7, y: -5, width: 13, height: 10, rx: 2.5, fill: '#f1f5fb', stroke: '#8796ad' }, sc); S('circle', { cx: 6, cy: 0, r: 3, fill: '#16264d' }, sc);
      S('circle', { cx: q.x, cy: q.y, r: 24, fill: '#7fc6ff', 'fill-opacity': 0.16 }, h);
      ball(h, q.x, q.y, 16 * (1 - 0.1 * Math.sin(F.th)), F.th, view.e, true);
      var tg = tag(s, F.th);
      S('rect', { x: tg.x - tg.w / 2, y: tg.y - 12, width: tg.w, height: 24, rx: 12, fill: '#B3125F', stroke: '#fff', 'stroke-width': 1.5 }, h);
      T(h, tg.x, tg.y + 5, MONTHS[s.m - 1], null, 'fill:#fff;font-weight:800;font-size:14.5px');
      if (view.f && view.f !== F.f && clock) view.cut = clock;   // the view turns round
      view.f = F.f;
      globe(h, s, F, hour, clock ? Math.max(0, 1 - (clock - view.cut) / 0.7) : 0);
      // the Sun in the sky of the town, at the same time of day
      var hi = height(s.lat, F.dec, hour), o = hi > -1 ? 1 : 0.35, cg = S('g', { 'clip-path': 'url(#sea-sc)' }, h);
      if (hi > -28) { S('circle', { cx: X(hour), cy: HZ - hi, r: 24, fill: 'url(#sea-glow)', opacity: o * 0.9 }, cg); S('circle', { cx: X(hour), cy: HZ - hi, r: 8.5, fill: 'url(#sea-sun)', stroke: '#fff', 'stroke-width': 1, opacity: o }, cg); }
    },

    particles: {
      focus: null,
      title: 'Sunlight on the ground at noon',
      aria: 'A beam of sunlight, always the same width, lands on flat ground at the town at noon. A high Sun makes a small bright patch. A low Sun spreads the same light over a larger, weaker patch',
      legend: [{ color: '#F2B705', label: 'Sunlight in the beam' }, { color: '#1F6FB2', label: 'One square metre of ground' }],
      init: function (p, w, h, r) { var i, a = []; for (i = 0; i < 46; i++) a.push({ u: (i + 0.5) / 46, v: r ? r() : (i * 0.618) % 1, k: r ? r() : (i * 0.414) % 1 }); return { a: a, land: a.map(function (o, j) { return { v: (j * 0.618) % 1, k: (j * 0.414) % 1, age: j / 46 * 1.4 }; }), h: null }; },
      frame: function (P, s, p, dt, w, h, g) {
        var W = words(s.lat, decl(dayN(s.m), tiltOf(p.tilt))), top = W.L ? Math.max(W.h, 0.4) : W.h;
        P.h = P.h == null || !dt ? top : P.h + (top - P.h) * Math.min(1, dt * 7);
        var a = W.L ? Math.max(P.h, 0.4) : P.h, E = W.L ? share(a) : 0, U = 58, Y = 208, ox = 26, oy = -30, dark = !W.L, i;
        var sk = g.createLinearGradient(0, 0, 0, Y); sk.addColorStop(0, dark ? '#0b1434' : a < 12 ? '#6b86b8' : '#5aa6e6'); sk.addColorStop(1, dark ? '#3b3a6e' : a < 12 ? '#ffc890' : '#d5edfb');
        g.fillStyle = sk; g.fillRect(0, 0, w, h);
        var gr = g.createLinearGradient(0, Y + oy, 0, h); gr.addColorStop(0, dark ? '#1a2c2a' : '#5b8f58'); gr.addColorStop(1, dark ? '#0f1c1c' : '#3c6a40');
        g.fillStyle = gr; g.fillRect(0, Y + oy - 8, w, h);
        // squares of 1 m on the ground
        g.strokeStyle = dark ? 'rgba(200,215,255,.25)' : 'rgba(255,255,255,.5)'; g.lineWidth = 1; g.beginPath();
        var len = dark ? 0 : Math.min(U / Math.max(E, 0.02), 1400), x0 = Math.max(196 - len / 2, 88), x1 = x0 + len;
        for (i = -7; i < 8; i++) { g.moveTo(x0 + i * U, Y); g.lineTo(x0 + i * U + ox, Y + oy); }
        g.moveTo(0, Y); g.lineTo(w, Y); g.moveTo(0, Y + oy); g.lineTo(w, Y + oy); g.stroke();
        if (!dark) {
          var cs = cos(a), sn = sin(a), F = 330;
          g.fillStyle = 'rgba(255,214,64,' + (0.16 + 0.8 * E) + ')'; g.beginPath(); g.moveTo(x0, Y); g.lineTo(x1, Y); g.lineTo(x1 + ox, Y + oy); g.lineTo(x0 + ox, Y + oy); g.fill();
          [[ox, oy, 0.16], [0, 0, 0.26]].forEach(function (o) {
            g.fillStyle = 'rgba(255,226,110,' + o[2] + ')'; g.beginPath(); g.moveTo(x0 + o[0], Y + o[1]); g.lineTo(x1 + o[0], Y + o[1]); g.lineTo(x1 + o[0] - cs * F, Y + o[1] - sn * F); g.lineTo(x0 + o[0] - cs * F, Y + o[1] - sn * F); g.fill();
          });
          P.land = P.land.filter(function (q) { q.age += dt; return q.age < 1.4; });
          P.a.forEach(function (q) {
            q.u += dt * 0.7; if (q.u >= 1) { q.u -= 1; P.land.push({ v: q.v, k: q.k, age: 0 }); q.v = (q.v + 0.618) % 1; q.k = (q.k + 0.414) % 1; }
            var b = (1 - q.u) * 250, x = x0 + q.v * len + q.k * ox - cs * b, y = Y + q.k * oy - sn * b;
            g.strokeStyle = '#F2B705'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - cs * 9, y - sn * 9); g.lineTo(x, y); g.stroke(); g.fillStyle = '#fffbe0'; g.beginPath(); g.arc(x, y, 2.2, 0, 6.3); g.fill();
          });
          P.land.forEach(function (q) { g.fillStyle = 'rgba(255,255,235,' + (1 - q.age / 1.4) + ')'; g.beginPath(); g.ellipse(x0 + q.v * len + q.k * ox, Y + q.k * oy, 4.5, 2.4, 0, 0, 6.3); g.fill(); });
          g.strokeStyle = '#1F6FB2'; g.lineWidth = 3; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x0, Y); g.lineTo(x0 + U, Y); g.lineTo(x0 + U + ox, Y + oy); g.lineTo(x0 + ox, Y + oy); g.closePath(); g.stroke();
          // the angle of the Sun
          g.strokeStyle = '#102040'; g.lineWidth = 2; g.beginPath(); g.arc(x0, Y, 40, Math.PI, Math.PI + a * D2R); g.stroke();
          g.fillStyle = 'rgba(8,16,40,.82)'; K.rr(g, x0 - 82, Y - 23, 36, 20, 10); g.fill(); g.fillStyle = '#fff'; g.font = '800 14px sans-serif'; g.textAlign = 'center'; g.fillText(Math.round(a) + '°', x0 - 63, Y - 8);
        }
        g.fillStyle = 'rgba(8,16,40,.82)'; K.rr(g, 10, 222, w - 20, 68, 12); g.fill();
        g.textAlign = 'left'; g.fillStyle = '#fff'; g.font = '700 14px sans-serif'; g.fillText('Energy on each square metre', 24, 244);
        g.textAlign = 'right'; g.font = '800 17px sans-serif'; g.fillStyle = '#FFD54A'; g.fillText(Math.round(E * 100) + '%', w - 24, 245);
        g.fillStyle = 'rgba(255,255,255,.18)'; K.rr(g, 24, 254, w - 48, 12, 6); g.fill(); if (E > 0.02) { g.fillStyle = '#FFD54A'; K.rr(g, 24, 254, (w - 48) * E, 12, 6); g.fill(); }
        g.font = '600 12px sans-serif'; g.fillStyle = '#c9d6f2'; g.fillText('100% = the Sun straight overhead', w - 24, 282);
        if (dark) return 'The Sun stays below the horizon, even at noon. No direct sunlight reaches the ground.';
        if (W.edge) return 'The Sun is at the horizon at noon. Each square metre of ground gets less than 2% of the most possible.';
        return 'The light of a 1 m² beam lands on ' + (1 / share(top)).toFixed(1) + ' m² of ground. ' + (top > 60 ? 'The Sun is high, so the patch is small and bright.' : top > 30 ? 'The light is a little spread out.' : 'The Sun is low, so the same light is spread over a larger patch.');
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
