/* Lab: How much salt dissolves in 100 g of water?
 * Solubility data: CRC Handbook of Chemistry and Physics, "Aqueous solubility of inorganic compounds at various temperatures",
 * in mass percent w every 10 degC. Checked against the tables of Lange's Handbook and Sigma-Aldrich (white salts within 3%, copper sulfate within 6%).
 *   mass in 100 g of water = 100 w / (100 - w), with a smooth (Catmull-Rom) curve between the points.
 * Copper sulfate is the blue hydrate CuSO4.5H2O, and its mass is the mass of BLUE CRYSTALS added to 100 g of water. The crystals bring
 * their own water, so with a = g of anhydrous CuSO4 per 100 g of all the water (CRC) and f = 159.61 / 249.69:
 *   blue crystals = a / (f - (1 - f) a / 100).  20 degC: a = 20.0 g, blue crystals = 35.4 g.
 *   (Many tables print a / f = 32 g at 20 degC. That leaves out the water inside the crystals, so the masses would not add up here.)
 * Mystery salt: ammonium chloride. A small spoon holds 0.9 to 1.1 g, a large one 9.6 to 10.4 g; the balance reads to 0.1 g.
 * A reading counts at saturation, when 0 to 1.3 g of solid is left. So a reading is up to about 1 g too high.
 */
(function (root) {
  'use strict';
  var F5 = 159.61 / 249.69, WINDOW = 1.3, TMIN = 10, TMAX = 80;
  var CRC = {   // mass percent at 0, 10, 20 ... 90 degC
    kno3: [12.0, 17.6, 24.2, 31.3, 38.6, 45.7, 52.2, 58.0, 63.0, 67.3],
    nacl: [26.28, 26.32, 26.41, 26.52, 26.67, 26.84, 27.03, 27.25, 27.50, 27.78],
    cuso4: [12.4, 14.4, 16.7, 19.3, 22.2, 25.4, 28.8, 32.4, 36.3, 40.3],   // as anhydrous CuSO4
    kcl: [21.74, 23.61, 25.39, 27.04, 28.59, 30.04, 31.40, 32.66, 33.86, 34.99],
    nh4cl: [22.92, 25.12, 27.27, 29.39, 31.46, 33.50, 35.49, 37.46, 39.40, 41.33]
  };
  function per100(w) { return 100 * w / (100 - w); }
  function hydrate(a) { return a / (F5 - (1 - F5) * a / 100); }
  var TABLE = {};
  Object.keys(CRC).forEach(function (k) { TABLE[k] = CRC[k].map(function (w) { var a = per100(w); return k === 'cuso4' ? hydrate(a) : a; }); });
  TABLE.mystery = TABLE.nh4cl;
  function sat(salt, T) {   // grams that dissolve in 100 g of water at T degC
    var y = TABLE[salt], i = Math.max(0, Math.min(8, Math.floor(T / 10))), t = T / 10 - i, a = y[i], b = y[i + 1];
    var m0 = i ? (b - y[i - 1]) / 2 : b - a, m1 = i < 8 ? (y[i + 2] - a) / 2 : b - a, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * a + (t3 - 2 * t2 + t) * m0 + (3 * t2 - 2 * t3) * b + (t3 - t2) * m1;
  }
  // state: m = salt added, gr = loose grains, cr = crystals that grew, T = temperature now, set = the dial
  function fresh(r) { return { m: 0, gr: 0, cr: 0, T: 20, set: 20, sp: 0, full: true, idle: 0, fall: 0, dish: null, plan: null, pred: 0, name: 0, big: true, board: false, r: r }; }
  function copy(s) { var n = {}; for (var k in s) n[k] = s[k]; return n; }
  function relax(s, salt, dt) {   // move the beaker dt seconds closer to equilibrium (Infinity = all the way)
    var d = s.set - s.T; s.T = Math.abs(d) <= 22 * dt ? s.set : s.T + (d > 0 ? 22 : -22) * dt;
    var cap = sat(salt, s.T), over = s.m - s.gr - s.cr - cap, x;
    if (over < 0) {
      x = Math.min(s.gr + s.cr, -over); if (x > 0.02) x *= 1 - Math.exp(-2.6 * dt);
      var a = Math.min(s.gr, x); s.gr -= a; s.cr = Math.max(0, s.cr - (x - a)); if (s.gr < 1e-9) s.gr = 0;
    } else if (over > 0) s.cr += over > 0.02 ? over * (1 - Math.exp(-1.5 * dt)) : over;
    return s;
  }
  function settled(s, salt) { var u = s.gr + s.cr, e = Math.max(0, s.m - sat(salt, s.set)); return s.T === s.set && Math.abs(u - e) < 0.06; }
  function left(s) { return s.gr + s.cr; }
  // e: solid that can never dissolve at this temperature; grains still dissolving do not count
  function ready(s, salt) { var e = s.m - sat(salt, s.set); return settled(s, salt) && e > 0.02 && e <= WINDOW; }
  function addSalt(s, g) { var n = copy(s); n.m = Math.round((s.m + g) * 10) / 10; n.gr += n.m - s.m; n.plan = null; n.fall = 1; return n; }
  function spoonful(kind, r) { return Math.round((kind === 'large' ? 9.6 + 0.8 * r() : 0.9 + 0.2 * r()) * 10) / 10; }
  // the prediction is locked while more solid is due than a few grains; filtering or warming the solid away unlocks it
  function locked(s, salt) { return !!s.plan && s.m - sat(salt, s.set) > WINDOW; }
  function turn(s, salt, v) {   // the plan remembers where the cooling began
    var n = copy(s), e = s.m - sat(salt, s.set); n.set = v;
    if (v > s.set) { if (!locked(n, salt)) n.plan = null; }
    else if (s.m > 0 && !locked(s, salt)) n.plan = { from: s.set, full: e >= -0.05 && e <= WINDOW, pred: s.pred };
    return n;
  }
  function filter(s, salt) {   // the solid is dried and weighed; the solution goes back
    var n = relax(copy(s), salt, Infinity), u = left(n); if (u < 0.1) return n;
    n.dish = { g: Math.max(0.1, Math.round((u + (n.r ? n.r() * 0.6 - 0.3 : 0)) * 10) / 10), grown: n.cr > n.gr, T: n.set, salt: salt, plan: n.plan };
    n.m = n.m - u; n.gr = 0; n.cr = 0; n.plan = null; return n;
  }
  var NAMES = ['', 'Sodium chloride', 'Potassium chloride', 'Ammonium chloride'], KEYS = ['', 'nacl', 'kcl', 'nh4cl'];
  function rowsOf(rows, name) { return rows.filter(function (r) { return r.vals.salt === name; }); }
  function temps(rs) { var t = {}; rs.forEach(function (r) { t[r.vals.T] = 1; }); return Object.keys(t).map(Number); }
  function span(t) { return t.length ? Math.max.apply(null, t) - Math.min.apply(null, t) : 0; }
  // a check is a reading with a name on the card, at a new temperature, after three others over 40 degC; a wrong one uses up the evidence
  function check(rows) {
    var t = [], out = '', q = rowsOf(rows, 'Mystery salt'), i, v;
    for (i = 0; i < q.length && out !== 'yes'; i++) {
      v = q[i].vals; out = '';
      if (t.indexOf(v.T) >= 0) continue;
      if (v.name && t.length > 2 && span(t) >= 40) { out = v.name === 3 ? 'yes' : 'no'; t = []; } else t.push(v.T);
    }
    return out;
  }
  var TEST = [
    function (rows) { var t = temps(rowsOf(rows, 'Sodium chloride')), k = temps(rowsOf(rows, 'Potassium nitrate')); return t.length > 2 && span(t) >= 50 && span(k) >= 20; },
    function (rows, s) { var d = s.dish, p = d && d.plan; return !!p && d.salt === 'kno3' && p.from === 60 && p.full && d.T === 20 && p.pred > 0 && Math.abs(p.pred - d.g) <= 4; },
    function (rows) { return check(rows) === 'yes'; }
  ];
  var MODEL = { CRC: CRC, TABLE: TABLE, WINDOW: WINDOW, per100: per100, hydrate: hydrate, sat: sat, fresh: fresh, relax: relax, left: left, ready: ready, addSalt: addSalt, spoonful: spoonful, turn: turn, locked: locked, filter: filter, TEST: TEST };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;

  /* ---------- drawing ---------- */
  function tx(g, x, y, t, c, z, w, anchor) { var hex = c[0] === '#'; K.txt(g, x, y, t, hex ? null : c, 'font-size:' + z + 'px;font-weight:' + w + '00' + (hex ? ';fill:' + c : ''), anchor); }
  function ln(g, d, col, w, op) { S('path', { d: d, fill: 'none', stroke: col, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-opacity': op }, g); }
  var S = root.LLLab.svg, K = root.LLLab.scene('sol'), rng = root.LLLab.rng;
  var SALT = {
    kno3: { name: 'Potassium nitrate', a: 0.5, b: 1.1, n: 44, full: 40 },
    nacl: { name: 'Sodium chloride', a: 0.02, b: 0.13, n: 16, full: 1.1 },
    cuso4: { name: 'Copper sulfate (blue crystals)', a: 0.5, b: 2.6, n: 21, full: 42 },
    mystery: { name: 'Mystery salt', a: 0.3, b: 1, n: 26, full: 22 }
  };
  var BX = 300, BY = 284, BW = 136, BL = BX - BW / 2 + 4, SY = 317, view = { t: 0, was: false, rows: [] };
  K.css('.$-set{fill:#0E7490}html.dark .$-set{fill:#67e8f9}.$-row{fill:#FDE68A}html.dark .$-row{fill:#6b4e0b}.$-trk{stroke:#cbd5e1}html.dark .$-trk{stroke:#43546f}');
  var SEEDS = (function () { var r = rng(29), a = []; for (var i = 0; i < 44; i++) a.push({ k: (i * 5) % 9, u: r(), v: r(), w: r(), z: r() }); return a; })();
  function size(o, i, cr) { var x = (cr - o.a - i * o.b) / o.full; return x <= 0 ? 0 : Math.pow(Math.min(1.25, x), 1 / 3); }
  function poly(g, pts, fill, st, sw, op) { S('path', { d: 'M' + pts.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('L') + 'z', fill: fill, stroke: st, 'stroke-width': sw, 'stroke-linejoin': 'round', 'fill-opacity': op }, g); }
  function needle(g, x, y, a, L, w) {
    var ux = Math.sin(a), uy = -Math.cos(a), nx = -uy, ny = ux;
    function at(l, s) { return [x + ux * l + nx * s, y + uy * l + ny * s]; }
    poly(g, [at(0, -w), at(L - w * 1.8, -w), at(L, 0), at(0, 0)], '#ffffff', '#86a3bf', 0.7, 0.95);
    poly(g, [at(0, 0), at(L, 0), at(L - w * 1.8, w), at(0, w)], '#bcd3e8', '#7f9cb9', 0.7, 0.92);
  }
  function faces(g, p, a, b, k, cols) {
    poly(g, [p(0, 1, 0), p(1, 1, 0), p(1, 1, 1), p(0, 1, 1)], a, cols[3], 0.8, 1);
    poly(g, [p(1, 0, 0), p(1, 1, 0), p(1, 1, 1), p(1, 0, 1)], cols[2], cols[3], 0.8, 1);
    poly(g, [p(0, 0, k), p(1, 0, k), p(1, 1, k), p(0, 1, k)], b, cols[3], 0.8, 1);
  }
  function box(g, x, y, r, a, cols) {   // a salt cube, seen from above
    var c = Math.cos(a) * r, n = Math.sin(a) * r, h = r * 1.05;
    function p(i, j, k) { return [x + i * c - j * n, y + (i * n + j * c) * 0.55 - k * h]; }
    faces(g, p, cols[1], cols[0], 1, cols);
  }
  function slab(g, x, y, r, a, q, cols) {   // copper sulfate: a leaning block, no right angles
    var c = Math.cos(a), n = Math.sin(a), w = r * (1 + 0.5 * q), h = r * 0.8, e = r * 0.42;
    function p(i, j, k) { var X = (i - 0.5) * w + (j - 0.5) * h * 0.42, Y = -(j - 0.5) * h; return [x + X * c - Y * n + k * e * 0.8, y + X * n + Y * c - k * e * 0.7]; }
    faces(g, p, cols[0], cols[1], 0, cols);
    poly(g, [p(0.12, 0.16, 0), p(0.34, 0.16, 0), p(0.3, 0.84, 0), p(0.12, 0.84, 0)], '#ffffff', 'none', 0, 0.22);
  }
  function fern(g, x, y, a, L) {   // ammonium chloride
    var ux = Math.sin(a), uy = -Math.cos(a), d = 'M' + x + ' ' + y + 'l' + (ux * L).toFixed(1) + ' ' + (uy * L).toFixed(1), i;
    for (i = 5; i < L - 1; i += 4.5) { var b = Math.min(i * 0.5, (L - i) * 0.42, 13), px = x + ux * i, py = y + uy * i; d += 'M' + (px + uy * b).toFixed(1) + ' ' + (py - ux * b).toFixed(1) + 'L' + (px - uy * b).toFixed(1) + ' ' + (py + ux * b).toFixed(1); }
    ln(g, d, '#8aa6c2', 3.4, 0.75);
    ln(g, d, '#ffffff', 1.9);
  }
  var BLUE = ['#8ccbff', '#2476dc', '#1450ab', '#0a2f6c'], WHITE = ['#ffffff', '#dbe8f4', '#b9cde0', '#7f9cb9'];
  function crystals(g, key, cr, x0, x1, y, k) {   // k scales every crystal (the dish uses smaller ones)
    var o = SALT[key], W = x1 - x0, i, q, z, x;
    for (i = o.n - 1; i >= 0; i--) {
      q = SEEDS[i]; z = size(o, i, cr) * k; if (!z) continue;
      if (key === 'kno3') { x = x0 + W * (q.k + 0.5 + (q.u - 0.5) * 0.7) / 9; needle(g, x, y + 2, (q.v - 0.5) * 1.7 - (x - (x0 + x1) / 2) / W * 1.5, (42 + q.w * 62) * z, (1.5 + q.z * 1.8) * (0.5 + 0.5 * z)); }
      else if (key === 'mystery') { x = x0 + W * (0.06 + 0.88 * ((i * 7) % 26 + q.u) / 26); fern(g, +x.toFixed(1), y + 1, (q.v - 0.5) * 1.3 - (x - (x0 + x1) / 2) / W * 0.6, (34 + q.w * 46) * z); }
      else if (key === 'cuso4') { var ly = i < 9 ? 0 : i < 16 ? 1 : 2, m = [9, 7, 5][ly]; x = (x0 + x1) / 2 + ((((i - [0, 9, 16][ly]) * 4) % m + 0.5) / m - 0.5 + (q.u - 0.5) * 0.06) * W * [0.9, 0.74, 0.5][ly]; slab(g, x, y - (11 + ly * 19 + q.w * 5) * k, (19 + q.z * 9) * z, (q.v - 0.5) * 1.2, q.u, BLUE); }
      else { x = x0 + W * (0.08 + 0.8 * ((i * 5) % 16 + q.u * 0.6) / 16); box(g, x, y - 5 - q.w * 5, (6.5 + q.z * 5) * z, 0.5 + q.v * 0.5, WHITE); }
    }
  }
  function grains(g, gr, blue, stir, clock) {   // salt that has not dissolved
    var col = blue ? '#2f7fdc' : '#ffffff', ed = blue ? '#0e3a80' : '#8aa3bb', r = rng(7), i, h = Math.min(62, 9 * Math.pow(Math.max(0, gr - 1.3), 0.5)), n = Math.min(46, Math.ceil(gr * 9));
    if (gr <= 0.02) return;
    if (h) S('path', { d: 'M' + (BX - 61) + ' ' + (BY - 3) + 'q34 ' + -h * 0.3 + ' 48 ' + -h * 0.85 + 'q13 ' + -h * 0.3 + ' 26 0q14 ' + h * 0.55 + ' 48 ' + h * 0.85 + 'z', fill: blue ? '#3f8ee6' : '#f4f8fc', stroke: ed, 'stroke-width': 1 }, g);
    for (i = 0; i < n; i++) {
      var f = r() * 2 - 1, top = h * (1 - Math.abs(f)) * (1 - Math.abs(f) * 0.5), x = BX + f * 54, y = BY - 6 - r() * top;
      if (stir && !h) { x = BX + f * 50 * Math.cos(clock * 3 + i); y = BY - 7 - Math.abs(Math.sin(clock * 4 + i * 1.9)) * 15; }
      S('rect', { x: (x - 1.9).toFixed(1), y: (y - 1.9).toFixed(1), width: 3.8, height: 3.8, rx: 0.8, fill: col, stroke: ed, 'stroke-width': 0.8 }, g);
    }
  }
  function line(g, h) {   // the line of help on the front of the bench
    while (g.firstChild) g.removeChild(g.firstChild);
    S('rect', { x: 12, y: 367, width: h[0].length * 7 + 28, height: 27, rx: 13.5, fill: h[1] }, g); tx(g, 25, 386, h[0], '#fff', 15, 8, 'start');
  }
  function spoonAt(v) { return { x: 95 + 185 * v, y: 196 - 84 * v - 34 * Math.sin(Math.PI * v) }; }
  function slideX(T) { return 226 + (T - TMIN) / (TMAX - TMIN) * 148; }
  function card() { return temps(rowsOf(view.rows, 'Mystery salt')).length > 2; }
  function trackX(v) { return 412 + v / 150 * 196; }
  function hint(s, p) {   // one line: what has happened or what to do next, and its colour
    var u = left(s), cap = sat(p.salt, s.set), e = s.m - cap, mine = rowsOf(view.rows, SALT[p.salt].name), n = mine.length, z = n && mine[n - 1].vals, B = '#0E7490', G = '#15803D', V = '#7E22CE';
    if (s.T !== s.set) return s.set > s.T ? ['The water is warming.', '#B45309'] : ['The water is cooling.', '#1F6FB2'];
    if (!settled(s, p.salt)) return s.m - u > cap ? ['Crystals are growing.', V] : ['The salt is dissolving.', B];
    if (ready(s, p.salt)) {
      if (!z || z.T !== s.T || Math.abs(z.dis - s.m) > 0.06) return ['A few grains are left. Record the reading.', G];
      if (p.salt === 'mystery' && check(view.rows) === 'no') return ['That name does not fit. Take three new readings.', V];
      return n < 2 ? ['2. Now slide the temperature up and add more.', B] : ['Recorded. Try a new temperature.', G];
    }
    if (locked(s, p.salt)) return ['Filter and weigh the crystals.', V];
    if (e > WINDOW) return ['Too much solid. Filter it, then add one small spoon.', '#B91C1C'];
    if (s.dish && e > -0.05) return ['Filtered. Add one small spoon for a reading.', B];
    return [n ? 'All dissolved. Add salt until a few grains stay.' : '1. Add salt until a few grains stay.', B];
  }

  root.LLLab.register('solubility', {
    title: 'How much dissolves?',
    mode: 'steps',
    controls: [
      { id: 'salt', label: 'Salt', type: 'select', value: 'kno3', options: [{ v: 'kno3', label: 'Potassium nitrate' }, { v: 'nacl', label: 'Sodium chloride' }, { v: 'cuso4', label: 'Copper sulfate (blue crystals)' }, { v: 'mystery', label: 'Mystery salt' }] }
    ],
    actions: [{ id: 'large', label: 'Add a large spoon (about 10 g)', primary: true }, { id: 'small', label: 'Add a small spoon (about 1 g)', primary: true }, { id: 'filter', label: 'Filter and weigh the solid' }, { id: 'fresh', label: 'Fresh water' }],
    canAct: function (s, id) { return id.length === 5 && id !== 'fresh' ? s.m < 260 : s.m > 0; },
    init: function (p, r) { return fresh(r); },
    act: function (s, id, p) {
      var n;
      if (id === 'large' || id === 'small') { n = addSalt(s, spoonful(id, s.r)); n.big = id === 'large'; n.sp = 1; n.full = false; n.idle = 0; n.auto = true; return n; }
      if (id === 'filter') return filter(s, p.salt);
      n = copy(s); n.m = n.gr = n.cr = 0; n.plan = n.dish = null; return n;
    },
    drag: function (s, p) {
      var q = spoonAt(s.sp), list = [
        { id: 'sp', x: q.x, y: q.y, label: 'Spoon of salt: pull it over the beaker', value: s.sp, min: 0, max: 1, step: 0.05, text: s.full ? 'full' : 'empty', off: s.m >= 260, toValue: function (x) { return (x - 95) / 185; } },
        { id: 'set', x: slideX(s.set), y: SY, label: 'Temperature of the water', value: s.set, min: TMIN, max: TMAX, step: 5, text: s.set + ' °C', toValue: function (x) { return TMIN + (x - 226) / 148 * (TMAX - TMIN); } }];
      if (p.salt === 'mystery') { if (card()) list.push({ id: 'name', x: 408, y: 46 + s.name * 24, label: 'Name of the mystery salt', value: s.name, min: 0, max: 3, step: 1, text: NAMES[s.name] || 'no name yet', toValue: function (x, y) { return (y - 46) / 24; } }); }
      else if (s.board) list.push({ id: 'pred', x: trackX(s.pred), y: 84, label: 'Your prediction: mass of crystals after cooling', value: s.pred, min: 0, max: 150, step: 1, text: s.pred + ' g', off: locked(s, p.salt), toValue: function (x) { return (x - 412) / 196 * 150; } });
      return list;
    },
    set: function (s, id, v, p) {
      var n;
      if (id === 'set') return turn(s, p.salt, v);
      if (id === 'sp') {
        if (v >= 0.85 && s.full) { n = addSalt(s, spoonful(s.big ? 'large' : 'small', s.r)); n.full = false; } else { n = copy(s); if (v <= 0.15) n.full = true; }
        n.sp = v; n.idle = 0; n.auto = false; return n;
      }
      n = copy(s); n[id] = v; return n;
    },
    readings: function (s, p) { return { salt: SALT[p.salt].name, T: Math.round(s.T), dis: ready(s, p.salt) ? Math.round(s.m * 10) / 10 : null, name: p.salt === 'mystery' ? s.name : 0, mass: Math.round(s.m * 10) / 10, now: hint(s, p)[0] }; },
    recordHint: 'A reading counts when only a few grains are left. Too little salt? Add more. Too much solid? Filter it, then add one small spoon.',
    readoutText: function (r) { return r.salt + ', ' + r.T + ' °C, ' + r.mass.toFixed(1) + ' g of salt in 100 g of water. ' + r.now; },
    columns: [{ key: 'salt', label: 'Salt' }, { key: 'T', label: 'Temperature (°C)', dp: 0 }, { key: 'dis', label: 'Mass dissolved (g)', dp: 1 }],
    tiles: ['T', 'dis'],
    graph: { x: 'T', y: 'dis', xLabel: 'Temperature (°C)', yLabel: 'Mass in 100 g of water (g)', groupBySeries: true, xMax: function () { return 80; }, yMax: function () { return 60; }, series: function (p) { return SALT[p.salt].name; } },
    sound: true,
    emptyText: 'Add salt until a few grains stay, then press Record reading.',
    say: function (s, p, i) { view.rows = i.rows; var h = hint(s, p); if (view.pill) line(view.pill, h); return h[0]; },
    challenges: [
      { text: 'Hot water makes almost no difference to one salt. Is it potassium nitrate or sodium chloride? Prove it with readings for both, over at least 50 °C for your choice.', hint: 'Three readings for your choice, and two for the other salt at least 20 °C apart. Start cold and go up.',
        done: 'Sodium chloride: about 36 g at 20 °C and 38 g at 80 °C. Its curve is almost flat.', test: TEST[0] },
      { text: 'Make a saturated solution of potassium nitrate at 60 °C. Predict the mass of crystals when it cools to 20 °C and set it on the board that appears. Then cool it, filter and weigh. Get within 4 g.', hint: 'Your graph shows how much 100 g of water can hold at 60 °C and at 20 °C. What happens to the difference?',
        done: 'The water held about 110 g at 60 °C, but it can hold only 32 g at 20 °C. The other 78 g had to come out as crystals.', test: TEST[1] },
      { text: 'Name the mystery salt. Take readings at three temperatures, over at least 40 °C. Then a data card opens: set the name, and check it with one more reading at a new temperature.', hint: 'Where on the card are the three salts most different? A wrong name needs a new set of readings.',
        done: 'It is ammonium chloride. At 20 °C the three salts are only 2 to 4 g apart. At 80 °C they are 13 g or more apart, so you can be sure.', test: TEST[2] }
    ],
    notes: 'Data: CRC Handbook of Chemistry and Physics. Books differ by a few grams. Copper sulfate is the blue hydrate, CuSO₄·5H₂O, and the mass is the mass of blue crystals added. Some tables for blue crystals give about 32 g at 20 °C and 84 g at 80 °C. They do not count the water inside the crystals. Tables for white, anhydrous copper sulfate give 20 g at 20 °C. The model leaves out water that evaporates, solutions that stay supersaturated for a while, and the heat taken in or given out when a salt dissolves. Real heating, cooling and crystals are far slower. A reading can be up to 1 g too high, because the last spoon does not fully dissolve.',

    ambient: true,
    bench: function (g, s, p, ctx) {
      while (g.firstChild) g.removeChild(g.firstChild);
      ctx = ctx || {};
      var clock = ctx.clock || 0, dt = Math.max(0, Math.min(0.6, clock - view.t)), A = root.LLLab.art, o = SALT[p.salt], blue = p.salt === 'cuso4', myst = p.salt === 'mystery', i, q;
      view.t = clock;
      // with reduced motion the beaker is at equilibrium at once
      relax(s, p.salt, clock ? dt : Infinity);
      if (!clock) { s.fall = 0; if (s.auto) { s.sp = 0; s.full = true; s.auto = false; } }
      else {
        s.fall = Math.max(0, s.fall - dt * 1.5);
        if (!s.full) { s.idle += dt; if (s.idle > 0.35) { s.sp = Math.max(0, s.sp - dt * 2.4); if (!s.sp) s.full = true; } }
      }
      var ok = ready(s, p.salt); if (ok && !view.was && ctx.blip) ctx.blip(880, 0.15); view.was = ok; if (ok && s.set >= 40) s.board = true;
      var T = s.T, u = left(s), dis = s.m - u, hot = Math.max(0, (T - 20) / 60), cold = T < 16, stir = s.cr < 0.3;
      var d = K.room(g, { clock: clock, win: 30, wy: 22, ww: 140, wh: 92, lean: 60 });
      K.grad(d, 'sol-plate', [[0, '#ffffff'], [1, '#cfd8e2']], { v: 1 });
      K.grad(d, 'sol-body', [[0, '#475569'], [0.5, '#293548'], [1, '#182130']], { v: 1 });
      K.grad(d, 'sol-heat', [[0, hot > 0 ? '#ff6b2c' : '#38bdf8', 0.9], [1, hot > 0 ? '#ff6b2c' : '#38bdf8', 0]], { r: 0.5 });
      K.grad(d, 'sol-knob', [[0, '#38bdf8'], [0.35, '#cbd5e1'], [1, '#f97316']]);
      K.grad(d, 'sol-salt', blue ? [[0, '#62b0f5'], [1, '#1b5fbe']] : [[0, '#ffffff'], [1, '#d5e0ec']], { v: 1 });

      // ---- the jar of salt on the balance
      K.shadow(g, 95, 361, 92, 7);
      S('rect', { x: 17, y: 318, width: 156, height: 42, rx: 9, fill: '#e9eef3', stroke: '#b8c4d0', filter: 'url(#ll-shadow)' }, g);
      S('rect', { x: 33, y: 308, width: 124, height: 10, rx: 3, fill: 'url(#ll-metal)' }, g);
      S('rect', { x: 76, y: 325, width: 88, height: 27, rx: 5, class: 'lcd' }, g);
      K.txt(g, 157, 345, (Math.round(s.m * 10) / 10).toFixed(1) + ' g', 'lcd-text', 'font-size:18px', 'end');
      tx(g, 48, 336, 'salt in', '#334155', 13, 7); tx(g, 48, 351, 'beaker', '#334155', 13, 7);
      var lvl = 232 + Math.min(24, s.m * 0.12);
      S('path', { d: 'M58 ' + lvl + 'q18 -9 37 -3t37 2V298q0 8 -8 8H66q-8 0 -8 -8z', fill: 'url(#sol-salt)', stroke: blue ? '#0e3a80' : '#9fb3c8', 'stroke-width': 1 }, g);
      S('path', { d: 'M62 214V222Q54 226 54 236V298Q54 308 64 308H126Q136 308 136 298V236Q136 226 128 222V214', fill: 'url(#ll-glass)', class: 'glass' }, g);
      S('rect', { x: 58, y: 208, width: 74, height: 8, rx: 4, fill: 'url(#ll-glass)', class: 'glass' }, g);
      S('rect', { x: 50, y: 258, width: 90, height: 38, rx: 4, class: 'sol-card', 'stroke-width': 1.2 }, g);
      var open = myst && card(); q = (open && s.name ? NAMES[s.name] + '?' : o.name).split(' ');
      tx(g, 95, 273, q[0], 'sol-ink', 13, 8); tx(g, 95, 289, q[1], 'sol-ink', 13, 8);

      // ---- the hotplate, which can also cool
      K.shadow(g, BX, 361, 122, 8);
      S('rect', { x: 196, y: 293, width: 208, height: 67, rx: 10, fill: 'url(#sol-body)', filter: 'url(#ll-shadow)' }, g);
          if (hot > 0.05 || cold) S('ellipse', { cx: BX, cy: 288, rx: 118, ry: 15, fill: 'url(#sol-heat)', opacity: (cold ? 0.6 : 0.25 + hot * 0.6).toFixed(2) }, g);
      S('rect', { x: 210, y: 284, width: 180, height: 10, rx: 4, fill: 'url(#sol-plate)', stroke: '#94a3b8', 'stroke-width': 1 }, g);
      if (cold) for (i = 0; i < 9; i++) S('circle', { cx: 217 + i * 21, cy: 289 + (i % 3) * 1.6, r: 1.7, fill: '#e0f2fe', stroke: '#7dd3fc', 'stroke-width': 0.7 }, g);
      tx(g, 322, 350, 'set to', '#cbd5e1', 13, 7, 'end');
      S('rect', { x: 328, y: 332, width: 66, height: 24, rx: 6, fill: '#06140c' }, g);
      K.txt(g, 361, 350, s.set + ' °C', 'lcd-text', 'font-size:17px');
      tx(g, 209, 322, '10', '#cbd5e1', 13, 7); tx(g, 391, 322, '80', '#cbd5e1', 13, 7);
      S('rect', { x: 222, y: SY - 4, width: 156, height: 8, rx: 4, fill: 'url(#sol-knob)' }, g);
      S('rect', { x: slideX(s.set) - 8, y: SY - 12, width: 16, height: 24, rx: 5, fill: '#C0186A', stroke: '#fff', 'stroke-width': 2.5 }, g);

      // ---- filter funnel in its flask, and the dish of dry crystals
      K.shadow(g, 462, 361, 52, 6);
      A.flask(g, { x: 462, top: 268, bot: 360, neck: 11, neckH: 26, w: 40, level: s.dish ? 344 : null, col: blue ? '#4aa3ee' : 'url(#ll-water)', op: 0.7 });
      S('path', { d: 'M436 226l24 34h4l24 -34z', fill: '#fdfdfb', stroke: '#b6c4d3', 'stroke-width': 1.2 }, g);
      S('path', { d: 'M430 224l29 41v31l6 -4v-27l29 -41', fill: 'url(#ll-glass)', class: 'glass' }, g);
      K.shadow(g, 572, 360, 62, 6);
      if (s.dish) { crystals(g, p.salt, s.dish.grown ? s.dish.g : Math.min(s.dish.g, 30), 532, 612, 349, 0.62); tx(g, 572, 384, s.dish.g.toFixed(1) + ' g, dry', '#fff', 15, 8); }
      A.dish(g, 572, 342, 54, null, 15);

      // ---- the beaker
      var lh = 80 + 0.26 * dis, cp = S('clipPath', { id: 'sol-clip' }, d);
      S('rect', { x: BL - 1, y: 60, width: BW - 6, height: BY - 62 }, cp);
      A.beaker(g, { x: BX, y: BY, w: BW, h: 150, level: (lh - 4) / 136, col: blue && dis > 0 ? '#2d8fe6' : 'url(#ll-water)', op: blue ? 0.22 + Math.min(0.6, dis / 130) : 0.72,
        inside: function (gg) {
          var c = S('g', { 'clip-path': 'url(#sol-clip)' }, gg), j, w = stir && clock ? 5 + 17 * Math.abs(Math.cos(clock * 9)) : 20;
          S('rect', { x: BX - w, y: BY - 11, width: 2 * w, height: 7, rx: 3.5, fill: '#f8fafc', stroke: '#64748b', 'stroke-width': 1 }, c);
          if (stir && clock) for (j = 0; j < 3; j++) { var k = (clock * 0.9 + j / 3) % 1; S('ellipse', { cx: BX, cy: BY - 20 - k * (lh - 34), rx: 14 + 34 * k, ry: 3 + 4 * k, fill: 'none', stroke: '#fff', 'stroke-width': 1.6, 'stroke-opacity': (0.5 * Math.sin(k * 3.14)).toFixed(2) }, c); }
          crystals(c, p.salt, s.cr, BL + 2, BX + BW / 2 - 6, BY - 4, 1);
          grains(c, s.gr, blue, stir, clock);
          if (clock && s.fall > 0) for (j = 0; j < 16; j++) { var f = (1 - s.fall) * 1.7 - j * 0.045; if (f > 0 && f < 1) S('rect', { x: BX - 14 + (j * 11) % 26 + Math.sin(j + f * 5) * 5, y: 122 + f * 152, width: 3.6, height: 3.6, rx: 0.8, fill: blue ? '#2f7fdc' : '#fff', stroke: blue ? '#0e3a80' : '#8aa3bb', 'stroke-width': 0.8 }, c); }
          if (myst && clock && dis > sat(p.salt, T) + 0.3) for (j = 0; j < 8; j++) { k = (clock * 0.35 + j / 8) % 1; var x = BL + 12 + (j * 37) % 108 + Math.sin(clock + j) * 4, y = BY - lh + k * (lh - 20); ln(c, 'M' + (x - 4) + ' ' + y + 'h8M' + x + ' ' + (y - 4) + 'v8', '#fff', 1.6); }
        } });
      tx(g, 290, 153, '100 g water', 'sol-ink', 13, 8);
      A.thermometer(g, 352, 98, 250, T / 100, Math.round(T) + ' °C');
      for (i = 0; i <= 10; i++) ln(g, 'M358 ' + (250 - i * 14.2) + 'h' + (i % 5 ? 3 : 6), '#64748b', 1.2);
      if (T > 50 && clock) for (i = 0; i < 4; i++) { q = (clock * 0.35 + i / 4) % 1; ln(g, 'M' + (262 + i * 22) + ' ' + (142 - q * 46) + 'q-7 -8 0 -16t0 -16', '#fff', 5, (Math.sin(q * 3.14) * (T - 50) / 60).toFixed(2)); }

      // ---- the spoon
      q = spoonAt(s.sp); var rx = s.big ? 19 : 11;
      var sg = S('g', { transform: 'translate(' + q.x.toFixed(1) + ' ' + q.y.toFixed(1) + ') rotate(' + (s.sp > 0.8 ? 38 : 0) + ')' }, g);
      ln(sg, 'M' + (-rx + 3) + ' -1Q' + (-rx - 20) + ' -6 ' + (-rx - 48) + ' -30', '#64748b', 6.5);
      ln(sg, 'M' + (-rx + 3) + ' -2Q' + (-rx - 20) + ' -7 ' + (-rx - 48) + ' -31', '#dbe3ec', 3);
      if (s.full) S('path', { d: 'M' + (-rx + 2) + ' 0Q0 ' + (-rx * 1.15) + ' ' + (rx - 2) + ' 0z', fill: 'url(#sol-salt)', stroke: blue ? '#0e3a80' : '#8aa3bb', 'stroke-width': 1 }, sg);
      S('path', { d: 'M' + -rx + ' -1Q' + (-rx * 0.8) + ' ' + rx * 0.75 + ' 0 ' + rx * 0.75 + 'T' + rx + ' -1z', fill: 'url(#ll-metal)', stroke: '#64748b', 'stroke-width': 1.2 }, sg);

      // ---- the board on the wall comes when it is needed: a prediction, or the data card for the mystery
      if (myst || s.board) {
      S('rect', { x: 394, y: 14, width: 236, height: open ? 120 : myst ? 62 : 112, rx: 8, class: 'sol-card', 'stroke-width': 1.5, filter: 'url(#ll-shadow)' }, g);
      S('circle', { cx: 512, cy: 15, r: 5, fill: '#C0186A' }, g);
      }
      if (myst && !open) { tx(g, 408, 38, 'Data card', 'sol-ink', 14, 8, 'start'); tx(g, 408, 60, 'Opens after 3 temperatures.', 'sol-mut', 13, 7, 'start'); }
      if (open) {
        tx(g, 420, 36, 'Data card', 'sol-ink', 14, 8, 'start');
        tx(g, 420, 52, s.name ? 'g in 100 g' : 'Which salt is it?', 'sol-mut', 13, 7, 'start');
        [20, 50, 80].forEach(function (t, j) { tx(g, 565 + j * 29, 50, t + '°', 'sol-mut', 13, 8, 'end'); });
        if (s.name) S('rect', { x: 400, y: 35 + s.name * 24, width: 226, height: 22, rx: 5, class: 'sol-row' }, g);
        for (i = 1; i < 4; i++) {
          tx(g, 420, 51 + i * 24, NAMES[i], 'sol-ink', 13, 7, 'start');
          [20, 50, 80].forEach(function (t, j) { tx(g, 565 + j * 29, 51 + i * 24, String(Math.round(sat(KEYS[i], t))), 'sol-ink', 13, 7, 'end'); });
        }
        S('path', { d: 'M402 ' + (39 + s.name * 24) + 'l12 7l-12 7z', fill: '#C0186A' }, g);
      } else if (s.board) {
        var lock = locked(s, p.salt), pl = s.dish && s.dish.plan;
        tx(g, 408, 37, 'My prediction', 'sol-ink', 14, 8, 'start');
        tx(g, 408, 56, 'Crystals after cooling', 'sol-mut', 13, 6, 'start');
        tx(g, 616, 50, s.pred + ' g', 'sol-set', 24, 8, 'end');
        S('line', { x1: 412, x2: 608, y1: 84, y2: 84, class: 'sol-trk', 'stroke-width': 6, 'stroke-linecap': 'round' }, g);
        for (i = 0; i <= 150; i += 50) S('line', { x1: trackX(i), x2: trackX(i), y1: 78, y2: 90, class: 'sol-trk', 'stroke-width': 2 }, g);
        ln(g, 'M412 84H' + trackX(s.pred), '#0E7490', 6);
        S('circle', { cx: trackX(s.pred), cy: 84, r: 9, fill: lock ? '#94a3b8' : '#C0186A', stroke: '#fff', 'stroke-width': 2.5 }, g);
        tx(g, 408, 115, lock ? 'Locked until you filter.' : !pl ? 'Set it before you cool.' : pl.full ? pl.from + ' to ' + s.dish.T + ' °C: ' + s.dish.g.toFixed(1) + ' g collected' : 'Not saturated at ' + pl.from + ' °C. Try again.', 'sol-mut', 13, 7, 'start');
      }
      view.pill = S('g', null, g); line(view.pill, hint(s, p));
    },

    particles: {
      focus: { x: 262, y: 262, r: 20 },
      title: 'ions at the crystal',
      aria: 'A crystal of positive and negative ions at the bottom, water molecules above it. Ions leave and join the crystal. In a saturated solution both happen at the same rate',
      legend: [{ color: '#D9660B', label: 'Positive ion (+)' }, { color: '#7E22CE', label: 'Negative ion (−)' }, { color: '#3B82F6', label: 'Water molecule' }],
      init: function (p, w, h, r) { var a = [], i; for (i = 0; i < 34; i++) a.push({ x: r() * w, y: r() * (h - 70), a: r() * 6.3, k: r() * 6.3 }); return { w: a, f: [], c: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], t: 0, l: 0, j: 0, r: r || rng(3) }; },
      frame: function (P, s, p, dt, w, h, g, cs) {
        var cap = sat(p.salt, s.T), u = left(s), dis = s.m - u, ink = (cs && cs.getPropertyValue('--lab-ink').trim()) || '#223', R = P.r, D = 23, x0 = 32, base = h - 16, N = P.c.length;
        var ratio = s.m ? dis / cap : 0, solid = u > 0.02, want = solid ? Math.round(13 + Math.min(31, u * 0.9)) : 0, free = dis > 0.05 ? Math.round(4 + dis * 0.1) : 0, sp = 0.5 + (s.T - 10) / 55, rate = solid ? 0.8 * Math.exp((s.T - 20) * 0.018) : 0;
        function count() { return P.c.reduce(function (a, b) { return a + b; }, 0); }
        function slot(c, k) { return { x: x0 + c * D, y: base - 12 - k * D }; }
        function pick(z) { var b = 0, i, c; for (i = 0; i < N; i++) { c = (i * 4 + P.n0) % N; if (!i || P.c[c] * z > P.c[b] * z) b = c; } return b; }
        P.t += dt; P.n0 = Math.floor(R() * N);
        if (!dt) {   // a still picture: put everything in its place at once
          while (count() < want) P.c[pick(-1)]++; while (count() > want) P.c[pick(1)]--;
          P.f = P.f.slice(0, free); while (P.f.length < free) P.f.push({ x: 24 + R() * (w - 90), y: 26 + R() * 130, a: R() * 6.3, q: P.f.length % 2, h: 1, k: R() * 6 });
        }
        while (count() < want - 5) P.c[pick(-1)]++;
        while (count() > want + 7) P.c[pick(1)]--;
        var n = count(), gap = n - want, more = P.f.filter(function (f) { return !f.q; }).length * 2 > P.f.length ? 0 : 1;
        P.l += dt * (rate + (gap > 2 ? Math.min(14, gap) : 0)); P.j += dt * (rate * Math.min(3, ratio) + (gap < -2 ? Math.min(14, -gap) : 0));
        while (P.l >= 1) {
          P.l--; if (!count()) continue;
          var c = pick(1), k = --P.c[c], q = slot(c, k); P.f.push({ x: q.x, y: q.y, a: -1.57 + (R() - 0.5), q: (c + k) % 2, h: 0, k: R() * 6, up: 1 });
        }
        while (P.j >= 1) {
          P.j--; c = pick(-1); k = P.c[c]; var z = (c + k) % 2, best = null;
          P.f.forEach(function (f) { if (f.to == null && !f.up && f.q === z && (!best || f.y > best.y)) best = f; });
          if (!best) { best = { x: 30 + R() * (w - 100), y: -14, a: 0, q: z, h: 1, k: 0 }; P.f.push(best); }
          best.to = 1;
        }
        // water
        P.w.forEach(function (m, i) {
          m.a += (R() - 0.5) * 6 * dt; m.x += Math.cos(m.a) * 26 * sp * dt; m.y += Math.sin(m.a) * 26 * sp * dt; m.k += sp * dt * (i % 2 ? 1.4 : -1.4);
          if (m.x < 6 || m.x > w - 6) { m.a = Math.PI - m.a; m.x = Math.max(6, Math.min(w - 6, m.x)); } var fl = h - 40 - n / N * D; if (m.y < 6 || m.y > fl) { m.a = -m.a; m.y = Math.max(6, Math.min(fl, m.y)); }
          if (!solid || m.x < w - 84 || m.y > 190) water(g, m.x, m.y, m.k, 0.5);   // keep the words free
        });
        for (c = 0; c < N; c++) for (k = 0; k < P.c[c]; k++) { q = slot(c, k); var j = 0.5 + sp * 0.5; ion(g, q.x + Math.sin(P.t * 13 + c * 3 + k) * j, q.y + Math.cos(P.t * 11 + c + k * 5) * j, (c + k) % 2); }
        // free ions, each with water around it
        P.f = P.f.filter(function (f) {
          f.k += dt * 0.7 * sp;
          if (f.to) {
            var c = pick(-1), best = 1e9; for (var i = 0; i < N; i++) { var e = slot(i, P.c[i]), dd = Math.hypot(e.x - f.x, e.y - f.y) + P.c[i] * 30; if ((i + P.c[i]) % 2 === f.q && dd < best) { best = dd; c = i; } }
            e = slot(c, P.c[c]); var L = Math.hypot(e.x - f.x, e.y - f.y), go = 190 * dt; f.h = Math.max(0, f.h - dt * 2);
            if (L <= go + 1) { P.c[c]++; return false; }
            f.x += (e.x - f.x) / L * go; f.y += (e.y - f.y) / L * go;
          } else {
            f.h = Math.min(1, f.h + dt * 1.6); f.a += (R() - 0.5) * 5 * dt;
            var v = f.up ? 60 : 20 * sp; f.x += Math.cos(f.a) * v * dt; f.y += Math.sin(f.a) * v * dt;
            P.f.forEach(function (o) { var X = f.x - o.x, Y = f.y - o.y, L = Math.hypot(X, Y); if (L > 0 && L < 44) { f.x += X / L * 30 * dt; f.y += Y / L * 30 * dt; } });
            if (f.up && f.y < 150) f.up = 0;
            if (f.x < 24 || f.x > w - 92) { f.a = Math.PI - f.a; f.x = Math.max(24, Math.min(w - 92, f.x)); } if (!f.up && (f.y < 24 || f.y > 168)) { f.a = -f.a; f.y = Math.max(f.to ? -20 : 24, Math.min(168, f.y)); }
            if (P.x && !f.up && f.q === more) { P.x = 0; return false; }
          }
          for (var t = 0; t < 5 && f.h > 0.1; t++) { var b = f.k + t * 1.257, rr = 19 + (1 - f.h) * 12; g.globalAlpha = f.h; water(g, f.x + Math.cos(b) * rr, f.y + Math.sin(b) * rr, f.q ? b + Math.PI : b, 0.95); g.globalAlpha = 1; }
          ion(g, f.x, f.y, f.q); return true;
        });
        P.x = dt && P.f.length > free + 2 && R() < dt * 4;
        if (dt && P.f.length < free - 1 && R() < dt * 4) P.f.push({ x: 30 + R() * (w - 110), y: 25, a: 1.5, q: 1 - more, h: 0.1, k: 0 });
        // how many leave and join each second
        if (solid) { bar(w - 54, rate, -1, '#0E7490', 'leave'); bar(w - 18, rate * Math.min(3, ratio), 1, '#B91C1C', 'join'); }
        function bar(x, v, dir, col, name) {
          var L = 12 + Math.min(82, v * 30), m = 112, a = m + dir * L / 2, b = m - dir * L / 2; g.strokeStyle = g.fillStyle = col; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, b); g.lineTo(x, a - dir * 8); g.stroke();
          g.beginPath(); g.moveTo(x - 10, a - dir * 9); g.lineTo(x + 10, a - dir * 9); g.lineTo(x, a + dir * 4); g.fill(); g.lineCap = 'butt'; g.fillStyle = ink; g.font = 'bold 12px sans-serif'; g.textAlign = 'center'; g.fillText(name, x, 176);
        }
        if (!s.m) return 'Ions are particles with a charge. A salt is made of them. Here there is only water, so add some salt.';
        if (!solid) return ratio > 0.995 ? 'Water surrounds every ion, and this water cannot hold any more.' : 'Water molecules surround every ion. There is still space for more ions between them.';
        if (ratio < 0.99) return 'Water molecules pull ions off the crystal and surround them. More ions leave than join, so the solid dissolves.';
        if (ratio > 1.01) return 'Cooler water can hold fewer ions. More ions join the crystal than leave it, so the crystal grows.';
        return 'Saturated: ions still leave and join, but at the same rate. ' + (s.T >= 50 ? 'Hot ions move fast, so both happen often.' : 'The mass of solid stays the same.');
      }
    }
  });
  function ion(g, x, y, neg) {
    var c = neg ? '#7E22CE' : '#D9660B', r = neg ? 11 : 9.5, q = g.createRadialGradient(x - 3, y - 4, 1, x, y, r);
    q.addColorStop(0, '#fff'); q.addColorStop(0.35, neg ? '#a65be0' : '#f59342'); q.addColorStop(1, c); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 6.29); g.fill();
    g.strokeStyle = '#fff'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(x - 4, y); g.lineTo(x + 4, y); if (!neg) { g.moveTo(x, y - 4); g.lineTo(x, y + 4); } g.stroke();
  }
  function water(g, x, y, a, op) {   // the hydrogens point along direction a, the oxygen the other way
    var o = g.globalAlpha; g.globalAlpha = o * op; g.fillStyle = '#93C5FD'; g.strokeStyle = '#1D4ED8'; g.lineWidth = 0.8;
    [-0.9, 0.9].forEach(function (d) { g.beginPath(); g.arc(x + Math.cos(a + d) * 5, y + Math.sin(a + d) * 5, 2.7, 0, 6.29); g.fill(); g.stroke(); });
    g.fillStyle = '#3B82F6'; g.beginPath(); g.arc(x, y, 4.5, 0, 6.29); g.fill(); g.stroke(); g.globalAlpha = o;
  }
})(typeof window !== 'undefined' ? window : this);
