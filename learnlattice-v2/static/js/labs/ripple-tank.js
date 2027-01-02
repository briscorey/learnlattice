/* Lab: Waves in a ripple tank.
 * Small water waves of frequency f on water of depth h. The full rule for water waves, with gravity and surface tension:
 *   (2 pi f)^2 = (g k + (sigma / rho) k^3) tanh(k h),   wavelength = 2 pi / k,   wave speed = f x wavelength
 * Water at 20 degC: sigma = 0.0728 N/m, rho = 998 kg/m3; g = 9.81 m/s2. Solved for k by halving the interval.
 * Check: in very deep water the slowest wave is 23 cm/s at a wavelength of 1.7 cm, the published value (Wikipedia, "Capillary wave").
 * Deep water here is 5 mm, a usual depth for a ripple tank. Near h = sqrt(3 sigma / (rho g)) = 4.7 mm gravity and surface tension balance,
 * so the speed hardly depends on the frequency: 22.0 cm/s at 4 Hz, 22.9 cm/s at 16 Hz. That is why v = f x wavelength is so clear in a tank.
 * Shallow water is 2 mm (the layer over a glass plate): 15.1 cm/s at 4 Hz, rising to 20.5 cm/s at 16 Hz, because surface tension helps short waves.
 * Fading: friction at the bottom and in the water, rate = sqrt(nu w / 2) k / sinh(2 k h) + 2 nu k^2 (w = 2 pi f), nu = 1.0e-6 m2/s; the drawing shows part of it.
 * Glass plate: Snell's rule, sin(angle 2) / sin(angle 1) = speed 2 / speed 1, 35 degrees between the waves and the edge of the plate.
 * Gap: straight fronts as wide as the gap, with round ends about its edges; strength to the side = single-slit rule sin(x) / x, x = pi a sin(angle) / wavelength.
 * The picture moves 10 times slower than real water. The strobe stops it. The ruler reads to 0.1 cm.
 * A measured reading needs each end of the ruler within 0.15 of a wavelength of the middle of a bright band. The count is not checked.
 */
(function (root) {
  'use strict';
  var G = 9.81, RHO = 998, SIG = 0.0728, NU = 1.0e-6, DEEP = 0.005, SHALLOW = 0.002, TILT = 35, SLOW = 10, TOL = 0.15;
  function w2(k, h) { return (G * k + SIG / RHO * k * k * k) * Math.tanh(k * h); }
  function waveK(f, h) {   // k in 1/m
    var w = 2 * Math.PI * f, lo = 0.01, hi = 1e5;
    for (var i = 0; i < 80; i++) { var m = (lo + hi) / 2; if (w2(m, h) < w * w) lo = m; else hi = m; }
    return (lo + hi) / 2;
  }
  function wavelength(f, h) { return 200 * Math.PI / waveK(f, h); }   // cm
  function speed(f, h) { return f * wavelength(f, h); }   // cm/s
  function bend(f) { return Math.asin(Math.sin(TILT * Math.PI / 180) * speed(f, SHALLOW) / speed(f, DEEP)) * 180 / Math.PI; }   // angle in the shallow water, degrees
  function spread(a, lam, deg) { var x = a * Math.sin(deg * Math.PI / 180) / lam; return x < 1e-6 ? 1 : x >= 1 ? 0 : Math.sin(Math.PI * x) / (Math.PI * x); }   // strength at an angle behind the gap
  function fade(f, h) { var k = waveK(f, h), w = 2 * Math.PI * f; return 100 * w / k / (Math.sqrt(NU * w / 2) * k / Math.sinh(2 * k * h) + 2 * NU * k * k); }   // cm until the height is 37%
  function result(len, n) { return Math.round(len / n * 100) / 100; }
  function off(waves) { return Math.abs(waves - Math.round(waves)); }   // distance from the nearest bright band, in wavelengths (0 to 0.5)
  function good(v) { var t = wavelength(v.f, v.water === 'deep' ? DEEP : SHALLOW); return v.n >= 3 && Math.abs(v.lam - t) <= 0.04 * t; }   // three waves or more, within 4%
  function taken(rows, mode) { return rows.map(function (r) { return r.vals; }).filter(function (v) { return v.mode === mode && !v.pred && good(v); }); }
  var TESTS = [
    function (rows) { var a = taken(rows, 'deep'); return a.some(function (v) { return v.f === 5; }) && a.some(function (v) { return v.f === 10; }); },
    function (rows) {
      var a = taken(rows, 'gap').filter(function (v) { var l = wavelength(v.f, DEEP); return Math.abs(v.gap - l) <= 0.1 * l + 0.01; });
      return a.some(function (v) { return a.some(function (u) { return Math.abs(u.f - v.f) >= 4; }); });
    },
    function (rows) {
      var all = rows.map(function (r) { return r.vals; });
      return all.some(function (v, i) {
        if (v.mode !== 'shallow' || !v.pred || !good(v)) return false;
        var below = false, above = false, seen = false;   // one good reading on each side, and no look at this frequency first
        all.slice(0, i).forEach(function (u) { if (u.water !== 'shallow' || u.pred) return; if (u.f === v.f) seen = true; if (u.mode === 'shallow' && good(u)) { if (u.f < v.f) below = true; if (u.f > v.f) above = true; } });
        return !seen && below && above && all.slice(i + 1).some(function (u) { return u.mode === 'shallow' && !u.pred && u.f === v.f && good(u); });
      });
    }
  ];
  var MODEL = { DEEP: DEEP, SHALLOW: SHALLOW, TILT: TILT, SLOW: SLOW, wavelength: wavelength, speed: speed, bend: bend, spread: spread, fade: fade, result: result, off: off, TOL: TOL, good: good, TESTS: TESTS };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;

  var S = root.LLLab.svg, K = root.LLLab.scene('rip');
  var CM = 18, X0 = 92, X1 = 604, Y0 = 44, Y1 = 296, CY = 170, WALL = 218, WR = 230, PX = 440, PSLOPE = Math.tan(TILT * Math.PI / 180), OUT = 15;
  var STILL = [15, 100, 124], DARK = [4, 46, 72], LIT = [222, 252, 255], PINK = '#F472B6', GOLD = '#FFD84D';
  var view = { ph: 2.2, c: 0, live: [] };   // live: what moves in each frame; the rest of the drawing stays until a setting changes
  function edge(y) { return PX - (y - Y0 + 10) * PSLOPE; }   // left edge of the glass plate at height y
  function ry(p) { return p.tank === 'gap' ? 262 : 236; }
  function line(p) { return p.tank === 'gap' ? CY : p.tank === 'plate' ? 200 : 144; }   // top of the two ruler lines; over a plate or behind a gap: measure at this height
  function px(cm) { return X0 + cm * CM; }
  function depth(p) { return p.tank === 'shallow' ? SHALLOW : DEEP; }
  function rgb(c) { return 'rgb(' + c.map(Math.round).join(',') + ')'; }
  function mix(a, b, t) { return [0, 1, 2].map(function (i) { return a[i] + (b[i] - a[i]) * t; }); }
  /* A crest works like a lens: it collects the light into a narrow bright band. */
  function light(u) { var c = (1 + Math.cos(2 * Math.PI * u)) / 2, b = 0.62 * Math.pow(c, 1.7) + 0.38 * Math.pow(c, 9); return b < 0.35 ? mix(DARK, [22, 134, 160], b / 0.35) : mix([22, 134, 160], LIT, (b - 0.35) / 0.65); }
  function bands(d, id, turn, o) {   // bands that repeat for ever: a gradient one wavelength long; turn = where the crest is (0 to 1)
    var gr = S(o.r ? 'radialGradient' : 'linearGradient', Object.assign({ id: id, gradientUnits: 'userSpaceOnUse', spreadMethod: 'repeat' }, o), d);
    var st = [], lag = view.ph / (2 * Math.PI) - turn;
    for (var i = 0; i <= 20; i++) st.push(S('stop', { offset: i / 20 }, gr));
    move(function (t) { st.forEach(function (e, j) { e.setAttribute('stop-color', rgb(light(j / 20 - t + lag))); }); });
    return 'url(#' + id + ')';
  }
  function move(fn) { view.live.push(fn); fn(view.ph / (2 * Math.PI)); }
  function water(p, s) {   // which water both ends of the ruler are in
    if (p.tank !== 'plate') return p.tank === 'shallow' ? 'shallow' : 'deep';
    var e = edge(line(p)), a = px(s.a), b = px(s.b);
    return b <= e + 2 ? 'deep' : a >= e - 2 ? 'shallow' : '';
  }
  function bandsAt(p, x) {   // how many wavelengths from a bright band the point x is, at the height of the measuring line
    var f = +p.f, lam = wavelength(f, depth(p)) * CM, n = (x - X0) / lam, y = line(p), del, bx;
    if (p.tank === 'plate' && x > edge(y)) { del = (TILT - bend(f)) * Math.PI / 180; bx = edge(CY); n = (bx - X0) / lam + ((x - bx) * Math.cos(del) + (y - CY) * Math.sin(del)) / (wavelength(f, SHALLOW) * CM); }
    return off(n - view.ph / (2 * Math.PI));
  }
  function why(p, s) {   // what stops a reading; empty when it can be recorded
    if (!water(p, s)) return 'Keep both ends of the ruler in the same depth of water.';
    if (!s.lamp) return '';
    if (!s.frozen) return 'Freeze the waves first.';
    return bandsAt(p, px(s.a)) > TOL || bandsAt(p, px(s.b)) > TOL ? 'Pull each end of the ruler onto the middle of a bright band first.' : '';
  }
  function tell(p, s) {   // two lines on the bench; the same words are page text on a phone
    if (!s.lamp) return ['Lamp off: make a prediction', 'Set the ruler, then record'];
    if (!s.frozen) return ['Slow motion: 10 times slower', 'Freeze the waves to measure them'];
    if (!water(p, s)) return ['Strobe on: the picture stops', 'Keep both ends in the same depth'];
    return why(p, s) ? ['Strobe on: the picture stops', 'Pull both ends onto bright bands'] : ['Both ends are on bright bands', 'Count the spaces between them'];
  }
  function ruler(g, p, s) {
    var y = ry(p), top = line(p), a = px(s.a), b = px(s.b), L = s.b - s.a, i, small = '', big = '';
    [[a, 1], [b, 1]].forEach(function (q) {
      S('path', { d: 'M' + q[0] + ' ' + (y + 26) + 'V' + top, stroke: '#04121d', 'stroke-width': 5, 'stroke-opacity': 0.55, 'stroke-linecap': 'round' }, g);
      S('path', { d: 'M' + q[0] + ' ' + (y + 26) + 'V' + top, stroke: GOLD, 'stroke-width': 2, 'stroke-linecap': 'round' }, g);
    });
    if (p.tank === 'gap' || p.tank === 'plate') [a, b].forEach(function (q) { S('circle', { cx: q, cy: top, r: 5, fill: 'none', stroke: GOLD, 'stroke-width': 2 }, g); });
    S('circle', { cx: a, cy: top - 16, r: 11, fill: GOLD, stroke: '#04121d', 'stroke-width': 1.5 }, g);   // start counting here
    K.txt(g, a, top - 11, '0', null, 'font-size:15px;font-weight:800;fill:#2b220b');
    S('rect', { x: a, y: y, width: b - a, height: 27, fill: '#FFF7DC', 'fill-opacity': 0.93, stroke: '#3b2f10', 'stroke-width': 1 }, g);
    for (i = 0; i <= L * 2 + 0.01; i++) { var x = (a + i * CM / 2).toFixed(1); if (i % 2) small += 'M' + x + ' ' + y + 'v5'; else big += 'M' + x + ' ' + y + 'v9'; }
    S('path', { d: small, stroke: '#4a3b14', 'stroke-width': 1 }, g); S('path', { d: big, stroke: '#2b220b', 'stroke-width': 1.6 }, g);
    for (i = 2; i < L - 0.8; i += 2) K.txt(g, a + i * CM, y + 22, String(i), null, 'font-size:13px;font-weight:800;fill:#2b220b');
    [[a - OUT, 1], [b + OUT, -1]].forEach(function (q) {
      S('circle', { cx: q[0], cy: y + 13, r: 12, fill: PINK, stroke: '#fff', 'stroke-width': 2.5 }, g);
      S('path', { d: 'M' + (q[0] - 2) + ' ' + (y + 8) + 'l-5 5l5 5M' + (q[0] + 2) + ' ' + (y + 8) + 'l5 5l-5 5', fill: 'none', stroke: '#500724', 'stroke-width': 2.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
    });
  }
  function tag(g, x, y, text) {
    var w = text.length * 7.3 + 18;
    S('rect', { x: x - w / 2, y: y - 12, width: w, height: 23, rx: 11.5, fill: '#04121d', 'fill-opacity': 0.78 }, g);
    K.txt(g, x, y + 4.5, text, null, 'font-size:13px;font-weight:800;fill:#E0F7FF');
  }

  root.LLLab.register('ripple-tank', {
    title: 'Waves in a ripple tank',
    mode: 'steps',
    controls: [
      { id: 'n', label: 'Waves you counted (start at 0)', type: 'range', min: 1, max: 10, step: 1, unit: '', value: 1, live: true },
      { id: 'f', label: 'Frequency of the bar', type: 'range', min: 4, max: 16, step: 1, unit: 'Hz', value: 8, live: true },
      { id: 'tank', label: 'In the tank', type: 'select', value: 'deep', live: true, options: [{ v: 'deep', label: 'Deep water (5 mm)' }, { v: 'shallow', label: 'Shallow water (2 mm)' }, { v: 'plate', label: 'Glass plate at an angle' }, { v: 'gap', label: 'Wall with a gap' }] }
    ],
    actions: [{ id: 'freeze', label: 'Freeze the waves', primary: true }, { id: 'lamp', label: 'Lamp off: predict' }],
    init: function () { return { a: 6, b: 12.9, gap: 5, lamp: true, frozen: !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches) }; },
    act: function (s, id) { var n = Object.assign({}, s); if (id === 'freeze') { n.frozen = !s.frozen; n.ph = view.ph; } else n.lamp = !s.lamp; return n; },
    canAct: function (s, id) { return id === 'lamp' || s.lamp; },
    drag: function (s, p) {
      var y = ry(p) + 13, h = [
        { id: 'a', x: px(s.a) - OUT, y: y, label: 'Left end of the ruler', value: s.a, min: 0.5, max: 27, step: 0.1, text: s.a.toFixed(1) + ' cm from the bar', toValue: function (x) { return (x + OUT - X0) / CM; } },
        { id: 'b', x: px(s.b) + OUT, y: y, label: 'Right end of the ruler', value: s.b, min: 1.5, max: 28, step: 0.1, text: s.b.toFixed(1) + ' cm from the bar', toValue: function (x) { return (x - OUT - X0) / CM; } }];
      if (p.tank === 'gap') h.push({ id: 'gap', x: (WALL + WR) / 2, y: CY - s.gap * CM / 2 - 24, label: 'Width of the gap', value: s.gap, min: 0.6, max: 8, step: 0.1, text: s.gap.toFixed(1) + ' cm', toValue: function (x, y2) { return (CY - 24 - y2) * 2 / CM; } });
      return h;
    },
    set: function (s, id, v) {
      var n = Object.assign({}, s); n[id] = v;
      if (id === 'a') n.a = Math.min(v, +(s.b - 1).toFixed(1)); if (id === 'b') n.b = Math.max(v, +(s.a + 1).toFixed(1));
      return n;
    },
    readings: function (s, p) {
      var L = Math.round((s.b - s.a) * 10) / 10, w = water(p, s), n = +p.n; view.why = why(p, s);
      return { f: +p.f, water: w, n: n, L: L, lam: view.why ? '' : result(L, n), note: !s.lamp ? 'predicted' : p.tank === 'gap' ? 'gap ' + s.gap.toFixed(1) + ' cm' : p.tank === 'plate' ? 'glass plate' : 'measured',
        mode: p.tank, gap: p.tank === 'gap' ? s.gap : null, pred: !s.lamp };
    },
    get recordHint() { return view.why; },
    say: function (s, p) { return tell(p, s).join('. ') + '.'; },
    readoutText: function (r) { return r.f + ' Hz. Ruler length ' + r.L.toFixed(1) + ' cm, ' + r.n + (r.n === 1 ? ' wave' : ' waves') + ' counted.'; },
    columns: [{ key: 'f', label: 'Frequency (Hz)', dp: 0, color: '#15803D' }, { key: 'water', label: 'Water' }, { key: 'L', label: 'Ruler (cm)', dp: 1, color: '#BE185D' }, { key: 'n', label: 'Waves', dp: 0, color: '#A16207' }, { key: 'lam', label: 'Wavelength (cm)', dp: 2 }, { key: 'note', label: 'Note' }],
    tiles: ['f', 'L', 'n'],
    graph: { x: 'f', y: 'lam', xLabel: 'Frequency (Hz)', yLabel: 'Wavelength (cm)', join: false, groupBySeries: true, xMax: function () { return 16; }, yMax: function () { return 6; },
      series: function (p, r) { return r.water + ' water' + (r.pred ? ', predicted' : ''); } },
    challenges: [
      { text: 'Deep water: measure the wavelength at 5 Hz. Then find the frequency that makes the waves half as long, and record that too.', hint: 'Fit three or more waves between the ends of the ruler. Set the number of waves that you counted. Then try other frequencies.', test: TESTS[0],
        done: 'Twice the frequency gives half the wavelength. 5 × 4.4 and 10 × 2.2 both give 22, so the wave speed is about 22 cm/s each time.' },
      { text: 'Make the waves fan out. Put in the wall, measure the wavelength, then pull the gap to the same size as one wavelength and record. Do this for two frequencies at least 4 Hz apart.', hint: 'Measure on the dashed line. Pull the pink handle on the wall to change the gap. A lower frequency has longer waves, so it needs a wider gap.', test: TESTS[1],
        done: 'Waves spread out most when the gap is about one wavelength wide or less. This is called diffraction.' },
      { text: 'Shallow water: measure 5 Hz and 12 Hz. Switch the lamp off and predict the wavelength at a new frequency near the middle, such as 9 Hz. Set the ruler for three or more waves and record. Then switch the lamp on, measure and record.', hint: 'For your two readings, multiply frequency by wavelength to get two speeds. Take a speed in the middle, then divide it by the new frequency.', test: TESTS[2],
        done: 'You used wavelength = wave speed ÷ frequency. Waves are slower in shallow water, so they are shorter there at the same frequency.' }
    ],
    notes: 'The moving picture is 10 times slower than real water. The wavelengths come from the full rule for water waves at 20 °C, with gravity and surface tension. In deep water the speed changes by about 4% from 4 to 16 Hz; in 2 mm of water it rises more, from 15 to about 20 cm/s, because surface tension helps short waves. Left out: waves that bounce back from the plate, the wall and the sides, and weak extra beams behind a wide gap. The curved waves behind the gap are drawn with a simple shape. Real waves in 2 mm of water fade faster than they do here. Over the plate the waves are turned, so a level ruler reads up to about 2% too long.',

    ambient: true,
    bench: function (g, s, p, ctx) {
      var clock = ctx.clock || 0, f = +p.f, tank = p.tank, i, x, dt = Math.max(0, Math.min(0.1, clock - view.c)); view.c = clock;
      if (!s.frozen && s.lamp) view.ph += 2 * Math.PI * f / SLOW * dt;
      var key = JSON.stringify(p);
      if (view.s === s && view.key === key && view.g === g) {
        if (g.lastChild.getAttribute('class') === 'lab-lens') g.removeChild(g.lastChild);   // the engine draws the lens again each time
        if (!s.frozen && s.lamp) view.live.forEach(function (fn) { fn(view.ph / (2 * Math.PI)); });
        return;
      }
      view.s = s; view.key = key; view.g = g; view.live = [];
      while (g.firstChild) g.removeChild(g.firstChild);
      var acts = this.actions;
      if (acts[0]._btn) { acts[0]._btn.textContent = s.frozen ? 'Let the waves move' : 'Freeze the waves'; acts[1]._btn.textContent = s.lamp ? 'Lamp off: predict' : 'Lamp on: check'; }
      var d = S('defs', null, g), turn = view.ph / (2 * Math.PI), lam = wavelength(f, depth(p)) * CM, on = s.lamp;
      K.css(); K.grad(d, 'rip-shd', [[0, '#000', 0.5], [1, '#000', 0]], { r: 0.5 });
      // the dark room
      S('rect', { x: 0, y: 0, width: 640, height: 400, fill: K.grad(d, 'rip-room', [[0, '#101B33'], [1, '#050A16']], { v: 1 }) }, g);
      if (on) S('ellipse', { cx: 348, cy: 180, rx: 400, ry: 250, fill: K.grad(d, 'rip-halo', [[0, '#38BDD8', 0.75], [0.6, '#1E7FA3', 0.28], [1, '#0B2A44', 0]], { r: 0.5 }) }, g);
      S('rect', { x: 0, y: 322, width: 640, height: 78, fill: K.grad(d, 'rip-wood', [[0, '#5B4128'], [0.12, '#41301F'], [1, '#1C140D']], { v: 1 }) }, g);
      S('rect', { x: 0, y: 322, width: 640, height: 2, fill: on ? '#9BE7F5' : '#64748b', 'fill-opacity': 0.35 }, g);
      // the tank
      S('rect', { x: 64, y: 24, width: 568, height: 298, rx: 15, fill: '#000', 'fill-opacity': 0.28 }, g);
      S('rect', { x: 68, y: 22, width: 560, height: 294, rx: 12, fill: K.grad(d, 'rip-frame', [[0, '#8593A5'], [0.5, '#4C5A6D'], [1, '#2A3546']], { v: 1 }) }, g);
      S('rect', { x: 69.5, y: 23.5, width: 557, height: 291, rx: 11, fill: 'none', stroke: '#fff', 'stroke-opacity': 0.25, 'stroke-width': 1.5 }, g);
      var cp = S('clipPath', { id: 'rip-clip' }, d); S('rect', { x: 80, y: 34, width: 536, height: 272, rx: 5 }, cp);
      var w = S('g', { 'clip-path': 'url(#rip-clip)' }, g), full = { x: 80, y: 34, width: 536, height: 272 };
      S('rect', Object.assign({ fill: on ? rgb(STILL) : '#07131F' }, full), w);
      if (on) {
        var h = depth(p), fd = fade(f, h);
        if (tank !== 'gap') S('rect', Object.assign({}, full, { x: X0, width: 616 - X0, fill: bands(d, 'rip-b1', turn, { x1: X0, y1: 0, x2: X0 + lam, y2: 0 }) }), w);
        if (tank === 'plate') {
          // over the plate: slower, shorter and turned towards the normal
          var lam2 = wavelength(f, SHALLOW) * CM, del = (TILT - bend(f)) * Math.PI / 180, bx = edge(CY), t2 = turn - (bx - X0) / lam;
          var pl = 'M' + edge(34) + ' 34H616V306H' + edge(306) + 'z';
          S('path', { d: pl, fill: bands(d, 'rip-b2', t2, { x1: bx, y1: CY, x2: bx + lam2 * Math.cos(del), y2: CY + lam2 * Math.sin(del) }) }, w);
          S('path', { d: pl, fill: '#CFFAFE', 'fill-opacity': 0.1 }, w);
          S('path', { d: 'M' + edge(34) + ' 34L' + edge(306) + ' 306', stroke: '#03202F', 'stroke-width': 5, 'stroke-opacity': 0.5 }, w);
          S('path', { d: 'M' + edge(34) + ' 34L' + edge(306) + ' 306', stroke: '#E6FFFB', 'stroke-width': 1.8, 'stroke-opacity': 0.9 }, w);
        }
        if (tank === 'gap') {
          var ha = s.gap * CM / 2, yt = CY - ha, yb = CY + ha, t3 = turn - (WR - X0) / lam;
          S('rect', { x: X0, y: 34, width: WALL - X0, height: 272, fill: bands(d, 'rip-b1', turn, { x1: X0, y1: 0, x2: X0 + lam, y2: 0 }) }, w);
          [[yt, -1], [yb, 1]].forEach(function (e, j) {
            S('rect', { x: WR, y: j ? e[0] : 34, width: 616 - WR, height: j ? 306 - e[0] : e[0] - 34, fill: bands(d, 'rip-r' + j, t3, { cx: WR, cy: e[0], r: lam }) }, w);
            // still water grows with the angle: thin sheets on top of each other, so there are no seams
            var left = 1, most = Math.asin(Math.min(1, lam / CM / s.gap)) * 180 / Math.PI;   // where the strength falls to nothing
            for (i = 0; i < 32; i++) {
              var a0 = i * most / 31, want = Math.max(0.02, spread(s.gap, lam / CM, a0 + most / 62)), op = 1 - want / left; left = Math.min(left, want);
              if (op <= 0.002) continue;
              var q = a0 * Math.PI / 180, R = 620;
              S('path', { d: 'M' + WR + ' ' + e[0] + 'L' + (WR + R * Math.cos(q)).toFixed(1) + ' ' + (e[0] + e[1] * R * Math.sin(q)).toFixed(1) + 'L' + (WR + R) + ' ' + (e[0] + e[1] * R) + 'L' + WR + ' ' + (e[0] + e[1] * R) + 'z', fill: rgb(STILL), 'fill-opacity': op.toFixed(3) }, w);
            }
          });
          S('rect', { x: WALL - 1, y: yt - 0.7, width: 617 - WALL, height: 2 * ha + 1.4, fill: 'url(#rip-b1)' }, w);
          // the same energy on a longer front: the ripples get weaker as they spread
          var sp = Math.min(0.45, 0.45 * lam / CM / s.gap);
          S('rect', { x: WR, y: 34, width: 616 - WR, height: 272, fill: K.grad(d, 'rip-weak', [[0, rgb(STILL), 0], [0.25, rgb(STILL), sp * 0.5], [1, rgb(STILL), sp]], { x2: 1 }) }, w);
        }
        // friction with the bottom: the bands fade along the tank
        S('rect', Object.assign({}, full, { fill: K.grad(d, 'rip-fade', [0, 0.25, 0.5, 0.75, 1].map(function (u) { return [u, rgb(STILL), Math.min(0.5, 0.6 * (1 - Math.exp(-u * 28.4 / fd)))]; })) }), w);
        // one lamp under the middle of the tank
        S('rect', Object.assign({}, full, { fill: K.grad(d, 'rip-lamp', [[0, '#5FF0FF', 0.13], [0.5, '#1FB6D6', 0.03], [0.55, '#02101C', 0.03], [1, '#02101C', 0.55]], { r: 0.72 }) }), w);
      }
      if (tank === 'gap') {
        var gh = s.gap * CM / 2;
        [[34, CY - gh - 34], [CY + gh, 306 - CY - gh]].forEach(function (b) {
          S('rect', { x: WALL, y: b[0], width: WR - WALL, height: b[1], rx: 2, fill: K.grad(d, 'rip-wall', [[0, '#F1F5F9'], [0.5, '#94A3B8'], [1, '#475569']]) }, w);
        });
      }
      if (on && (tank === 'gap' || tank === 'plate')) S('path', { d: 'M' + (tank === 'gap' ? WR + 4 : 98) + ' ' + line(p) + 'H600', stroke: '#fff', 'stroke-opacity': 0.5, 'stroke-width': 1.2, 'stroke-dasharray': '3 6' }, w);
      // sponge along three sides soaks the waves up
      S('path', { d: 'M80 34H616V306H80V296H598Q604 296 604 290V50Q604 44 598 44H80z', fill: '#C9A94F', opacity: on ? 0.95 : 0.3 }, w);
      var r = root.LLLab.rng(9), holes = '';
      for (i = 0; i < 70; i++) { x = i < 30 ? [84 + r() * 520, 36 + r() * 6] : i < 60 ? [84 + r() * 520, 298 + r() * 6] : [606 + r() * 8, 46 + r() * 246]; holes += 'M' + x[0].toFixed(1) + ' ' + x[1].toFixed(1) + 'h.1'; }
      S('path', { d: holes, stroke: '#7A5F1E', 'stroke-width': 2.4, 'stroke-linecap': 'round', opacity: on ? 0.8 : 0.3 }, w);
      // motor and bar
      S('rect', { x: 14, y: 128, width: 50, height: 84, rx: 9, fill: K.grad(d, 'rip-motor', [[0, '#64748B'], [0.4, '#CBD5E1'], [1, '#334155']]) }, g);
      S('path', { d: 'M20 142h38M20 150h38M20 190h38M20 198h38', stroke: '#1e293b', 'stroke-opacity': 0.45, 'stroke-width': 2 }, g);
      var rod = S('path', { stroke: '#CBD5E1', 'stroke-width': 7, 'stroke-linecap': 'round' }, g);
      S('circle', { cx: 39, cy: 170, r: 12, fill: '#1e293b', stroke: '#E2E8F0', 'stroke-width': 2 }, g);
      var pin = S('circle', { r: 4, fill: PINK }, g), bar = S('rect', { y: 48, width: 11, height: 244, rx: 4, fill: K.grad(d, 'rip-bar', [[0, '#FDE9C8'], [0.5, '#C98F4B'], [1, '#6E4520']]), stroke: '#3b2412', 'stroke-width': 1 }, g);
      move(function () {
        var c0 = Math.cos(view.ph), tap = 1.6 * c0;
        rod.setAttribute('d', 'M62 170H' + (84 + tap)); bar.setAttribute('x', 82 + tap); pin.setAttribute('cx', 39 + 6 * c0); pin.setAttribute('cy', 170 + 6 * Math.sin(view.ph));
      });
      // a cork that stays near its place
      var c = this.particles.focus(s, p);
      if (c) {
        S('circle', { cx: c.x + 2, cy: c.y + 3, r: 9, fill: '#021420', 'fill-opacity': 0.45 }, g);
        S('circle', { cx: c.x, cy: c.y, r: 8.5, fill: K.sphere(d, 'rip-cork', '#C2703D'), stroke: '#5b2c12', 'stroke-width': 1 }, g);
      }
      if (tank === 'plate') { tag(g, 160, 64, 'deep, 5 mm'); tag(g, 535, 64, 'shallow, 2 mm'); }
      if (!on) K.txt(g, 348, 108, 'The lamp is off. Where will the waves be?', null, 'font-size:18px;font-weight:800;fill:#BAE6FD');
      ruler(g, p, s);
      if (tank === 'gap') {
        x = (WALL + WR) / 2; var hy = CY - s.gap * CM / 2 - 24;
        S('circle', { cx: x, cy: hy, r: 12, fill: PINK, stroke: '#fff', 'stroke-width': 2.5 }, g);
        S('path', { d: 'M' + (x - 5) + ' ' + (hy - 2) + 'l5 -5l5 5M' + (x - 5) + ' ' + (hy + 2) + 'l5 5l5 -5', fill: 'none', stroke: '#500724', 'stroke-width': 2.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
        tag(g, 148, 62, 'gap ' + s.gap.toFixed(1) + ' cm');
      }
      // on the bench: signal generator, what the light does, depth of the water
      S('path', { d: 'M39 212C39 280 30 300 44 336', fill: 'none', stroke: '#0b1220', 'stroke-width': 4 }, g);
      S('rect', { x: 16, y: 334, width: 142, height: 54, rx: 10, fill: K.grad(d, 'rip-gen', [[0, '#475569'], [1, '#172033']], { v: 1 }) }, g);
      S('rect', { x: 25, y: 342, width: 84, height: 38, rx: 6, fill: '#06140c' }, g);
      K.txt(g, 67, 369, f + ' Hz', 'lcd-text', 'font-size:23px');
      var ka = (-225 + (f - 4) / 12 * 270) * Math.PI / 180;
      S('circle', { cx: 134, cy: 361, r: 15, fill: 'url(#ll-metal)', stroke: '#0b1220', 'stroke-width': 1.5 }, g);
      S('path', { d: 'M134 361L' + (134 + 12 * Math.cos(ka)) + ' ' + (361 + 12 * Math.sin(ka)), stroke: '#1e293b', 'stroke-width': 3.5, 'stroke-linecap': 'round' }, g);
      var say = tell(p, s);
      if (on) S('circle', { cx: 192, cy: 361, r: 17, fill: s.frozen ? '#F0F9FF' : GOLD, 'fill-opacity': 0.25 }, g);
      S('circle', { cx: 192, cy: 361, r: 11, fill: !on ? '#1e293b' : s.frozen ? '#F0F9FF' : GOLD, stroke: '#0b1220', 'stroke-width': 2 }, g);
      K.txt(g, 214, 356, say[0], null, 'font-size:15px;font-weight:800;fill:#F8FAFC', 'start');
      K.txt(g, 214, 376, say[1], null, 'font-size:13px;font-weight:600;fill:#D6C9B8', 'start');
      // a side cut of the tank, drawn to scale: 1 mm = 5 units
      var gx = 458, gw = 164, fl = 384, hh = function (q) { return q * 1000 * 5; };
      S('rect', { x: gx, y: 332, width: gw, height: 58, rx: 8, fill: '#071523', stroke: '#47607A', 'stroke-width': 1.2 }, g);
      var wa = tank === 'plate' ? 74 : gw - 16;
      S('rect', { x: gx + 8, y: fl - hh(tank === 'shallow' ? SHALLOW : DEEP), width: gw - 16, height: hh(tank === 'shallow' ? SHALLOW : DEEP), fill: K.grad(d, 'rip-side', [[0, '#67D8EE'], [1, '#1C7FA0']], { v: 1 }) }, g);
      if (tank === 'plate') S('rect', { x: gx + 8 + wa, y: fl - hh(DEEP - SHALLOW), width: gw - 16 - wa, height: hh(DEEP - SHALLOW), fill: '#DDF7F4', stroke: '#fff', 'stroke-width': 0.8 }, g);
      K.txt(g, gx + 8 + wa / 2, 350, tank === 'shallow' ? 'water 2 mm deep' : tank === 'plate' ? '5 mm' : 'water 5 mm deep', null, 'font-size:13px;font-weight:800;fill:#E0F7FF');
      if (tank === 'plate') K.txt(g, gx + 8 + wa + (gw - 16 - wa) / 2, 350, '2 mm', null, 'font-size:13px;font-weight:800;fill:#E0F7FF');
    },

    particles: {
      focus: function (s, p) { return !s.lamp ? null : p.tank === 'plate' ? { x: 500, y: 128, r: 20 } : p.tank === 'gap' ? { x: 360, y: 92, r: 20 } : { x: 420, y: 104, r: 20 }; },
      title: 'The water from the side',
      aria: 'Side view of the water. The wave shape moves to the right. A cork and the water particles move round small ovals and come back to the same place',
      legend: [{ color: '#C2703D', label: 'Cork' }, { color: '#1F6FB2', label: 'Water particle' }, { color: '#C0186A', label: 'Where the energy goes' }],
      init: function () { return { ph: 0 }; },
      frame: function (P, s, p, dt, W, H, g, cs) {
        var f = +p.f, ink = (cs && cs.getPropertyValue('--lab-ink').trim()) || '#223', HX = 60, VX = 240, fl = 248, plate = p.tank === 'plate', step = 176, i, j, x;
        P.ph = (P.ph + 2 * Math.PI * f / SLOW * dt) % (200 * Math.PI);
        if (!s.lamp) {
          g.fillStyle = '#071523'; g.fillRect(0, 0, W, H); g.fillStyle = '#BAE6FD'; g.textAlign = 'center'; g.font = 'bold 17px sans-serif'; g.fillText('The lamp is off', W / 2, H / 2 - 8);
          g.font = '14px sans-serif'; g.fillText('Use your results to predict the waves.', W / 2, H / 2 + 18);
          return 'The side view comes back when the lamp is on.';
        }
        // HX and VX: pixels for 1 cm across and 1 cm up (heights are drawn 4 times larger)
        function zone(h) { var k = waveK(f, h) / 100; return { k: k / HX, kh: k * h * 100, D: h * 100 * VX, A: h === DEEP ? 11 : 7 }; }
        var z1 = zone(depth(p)), z2 = plate ? zone(SHALLOW) : z1;
        function zn(x0) { return plate && x0 > step ? z2 : z1; }
        function phase(x0) { return (x0 > step ? z1.k * step + z2.k * (x0 - step) : z1.k * x0) - P.ph; }
        var top = fl - z1.D;
        function amp(x0) { return z1.A + (z2.A - z1.A) * Math.max(0, Math.min(1, (x0 - step + 30) / 60)); }   // no jump at the edge of the plate
        function surf(x0) { return top - amp(x0) * Math.cos(phase(x0)); }
        function spot(x0, up) {   // up: 0 at the bottom, 1 at the surface; the water moves round an oval
          var z = zn(x0), A = amp(x0), a = A * Math.cosh(z.kh * up) / Math.sinh(z.kh) * HX / VX, b = A * Math.sinh(z.kh * up) / Math.sinh(z.kh), q = phase(x0);
          return { x: x0 - a * Math.sin(q), y: fl - up * z.D - b * Math.cos(q), a: a, b: b, cy: fl - up * z.D };
        }
        var wg = g.createLinearGradient(0, top - 10, 0, fl); wg.addColorStop(0, '#8ADBF0'); wg.addColorStop(1, '#2E86B5');
        g.fillStyle = wg; g.beginPath(); g.moveTo(0, fl); for (x = 0; x <= W; x += 3) g.lineTo(x, surf(x)); g.lineTo(W, fl); g.closePath(); g.fill();
        g.strokeStyle = '#F0FDFF'; g.lineWidth = 2.5; g.beginPath(); for (x = 0; x <= W; x += 3) { if (x) g.lineTo(x, surf(x)); else g.moveTo(x, surf(x)); } g.stroke();
        g.fillStyle = '#64748B'; g.fillRect(0, fl, W, 8);
        if (plate) { g.fillStyle = '#D5F3EF'; g.fillRect(step, fl - z1.D + z2.D, W - step, z1.D - z2.D); g.strokeStyle = '#5B8F8A'; g.lineWidth = 1.5; g.strokeRect(step, fl - z1.D + z2.D, W - step + 4, z1.D - z2.D); }
        function at(x0, up) { var q = spot(x0, up), lift = plate && x0 > step ? z1.D - z2.D : 0; q.y -= lift; q.cy -= lift; return q; }
        var ups = p.tank === 'shallow' ? [0.3, 0.72] : [0.2, 0.5, 0.8], cx = plate ? 272 : 212;
        for (j = 0; j < ups.length; j++) for (i = 0; i < 12; i++) {
          x = 34 + i * 29; var up = plate && x > step ? [0.35, 0.72][j] : ups[j];
          if (up == null || (plate && Math.abs(x - step) < 9)) continue;
          var q = at(x, up);
          if (i % 3 === 1) { g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(x, q.cy, q.a, Math.max(0.5, q.b), 0, 0, 6.2832); g.stroke(); }
          g.fillStyle = '#1F6FB2'; g.strokeStyle = '#DFF6FF'; g.lineWidth = 1; g.beginPath(); g.arc(q.x, q.y, 4, 0, 6.2832); g.fill(); g.stroke();
        }
        // the cork and its path
        var ck = at(cx, 1);
        g.strokeStyle = ink; g.setLineDash([3, 4]); g.lineWidth = 1.2; g.beginPath(); g.moveTo(cx, 62); g.lineTo(cx, ck.cy + 22); g.stroke(); g.setLineDash([]);
        g.strokeStyle = '#C2703D'; g.lineWidth = 2; g.beginPath(); g.ellipse(cx, ck.cy, ck.a, ck.b, 0, 0, 6.2832); g.stroke();
        var gr = g.createRadialGradient(ck.x - 3, ck.y - 4, 1, ck.x, ck.y, 10); gr.addColorStop(0, '#F3C6A4'); gr.addColorStop(0.5, '#C2703D'); gr.addColorStop(1, '#6b3415');
        g.fillStyle = gr; K.rr(g, ck.x - 9, ck.y - 9, 18, 15, 4); g.fill();
        // the vibrating bar
        g.fillStyle = '#C98F4B'; K.rr(g, 2, top - 46 - 9 * Math.cos(P.ph), 12, 52, 3); g.fill();
        g.fillStyle = '#C0186A'; g.fillRect(30, 29, W - 74, 5); g.beginPath(); g.moveTo(W - 46, 21); g.lineTo(W - 26, 31.5); g.lineTo(W - 46, 42); g.fill();
        g.font = 'bold 14px sans-serif'; g.textAlign = 'center'; g.fillStyle = ink; g.fillText('energy travels this way', W / 2 - 10, 20); g.fillText('the cork stays near this line', cx + (plate ? -40 : 0), 56);
        g.font = '13px sans-serif'; g.fillText('Slow motion. Heights are drawn 4 times larger.', W / 2, H - 16);
        if (plate) return 'Over the glass plate the water is shallow. The waves slow down, so they bunch up and get shorter. The frequency stays the same.';
        if (p.tank === 'gap') return 'Water in the gap moves up and down like a small bar. It sends energy forwards and out to the sides.';
        return (s.frozen ? 'The strobe stops only what you see. The water still moves. ' : '') + (p.tank === 'shallow' ? 'Near the bottom, the water moves almost only forwards and back. The cork comes back to its place after each wave.' : 'The wave shape and the energy move on. The cork goes up, round and back to its place.');
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
