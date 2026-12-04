/* Golden ratio: Fibonacci squares, ratios that zigzag in to 1.618, the spiral, and sunflower seeds placed 137.5 degrees apart (with 135 degrees as the contrasting case). */
(function () {
  LL.mods.golden = function (el) {
    var svg = el.querySelector('[data-svg]'), run = el.querySelector('[data-run]'), aIn = el.querySelector('[data-ang]');
    var C = LL.css(el, '--copper', '#1F6FB2'), G = LL.css(el, '--chlorophyll', '#2E7A4C'), I = LL.css(el, '--iodine', '#A0550C'), P = LL.css(el, '--phenol', '#C0186A'), Y = LL.css(el, '--highlighter', '#FFE14D');
    var COLS = [Y, C, G, I, P, C], U = 17, OX = 20 + 3 * U, OY = 60 + 3 * U; /* unit-square origin; tiling spans x -3..10, y -5..3 */
    var SQ = [[0, 0, 1], [1, 0, 1], [0, 1, 2], [-3, 0, 3], [-3, -5, 5], [2, -5, 8]];
    var ARC = [[[0, 1], [1, 0], 1], [[1, 0], [2, 1], 1], [[2, 1], [0, 3], 2], [[0, 3], [-3, 0], 3], [[-3, 0], [2, -5], 5], [[2, -5], [10, 3], 8]];
    var FIB = [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144];
    var st = { view: 'tiles', n: 0, spiral: 0, pts: 0, seeds: 0, ang: 137.5 }, cancel = function () {};
    function X(x) { return OX + x * U; } function Yc(y) { return OY - y * U; }
    function tiles() {
      SQ.slice(0, st.n).forEach(function (s, i) { LL.svg('rect', { x: X(s[0]), y: Yc(s[1] + s[2]), width: s[2] * U, height: s[2] * U, fill: COLS[i], 'fill-opacity': .4, stroke: 'currentColor', 'stroke-width': 1.6 }, svg);
        LL.text(svg, X(s[0] + s[2] / 2), Yc(s[1] + s[2] / 2) + 5, s[2], { 'text-anchor': 'middle', 'font-size': 10 + s[2] * 1.6, 'font-weight': 700, fill: 'currentColor' }); });
      var m = Math.min(ARC.length, Math.floor(st.spiral * ARC.length + .001));
      if (st.spiral > 0) { var d = 'M' + X(ARC[0][0][0]) + ' ' + Yc(ARC[0][0][1]); for (var k = 0; k < m; k++) { var a = ARC[k]; d += ' A' + a[2] * U + ' ' + a[2] * U + ' 0 0 1 ' + X(a[1][0]) + ' ' + Yc(a[1][1]); }
        LL.svg('path', { d: d, fill: 'none', stroke: P, 'stroke-width': 3.4, 'stroke-linecap': 'round' }, svg); }
      LL.text(svg, 20, 30, FIB.slice(0, Math.max(1, st.n)).join(', ') + (st.n >= 6 ? ', 13, 21…' : ''), { 'font-size': 15, 'font-weight': 700, fill: 'currentColor' });
      if (st.view === 'ratio') ratio();
    }
    function ratio() {
      var L = 330, R = 620, T = 50, B = 250, lo = .9, hi = 2.1; function py(v) { return B - (v - lo) / (hi - lo) * (B - T); }
      LL.svg('path', { d: 'M' + L + ' ' + T + ' V' + B + ' H' + R, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.8 }, svg);
      LL.svg('line', { x1: L, y1: py(1.618), x2: R, y2: py(1.618), stroke: G, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, svg);
      LL.text(svg, R, py(1.618) - 6, 'φ = 1.618…', { 'text-anchor': 'end', 'font-size': 14, 'font-weight': 700, fill: G });
      [1, 1.5, 2].forEach(function (v) { LL.text(svg, L - 6, py(v) + 4, v, { 'text-anchor': 'end', 'font-size': 11, fill: 'currentColor' }); });
      var pts = []; for (var k = 1; k < Math.min(FIB.length, 1 + st.pts); k++) { var v = FIB[k] / FIB[k - 1], x = L + 12 + (k - 1) * 26; pts.push([x, py(v)]);
        LL.svg('circle', { cx: x, cy: py(v), r: 4.5, fill: P }, svg); if (k < 7) LL.text(svg, x, py(v) + (k % 2 ? -10 : 18), FIB[k] + '÷' + FIB[k - 1], { 'text-anchor': 'middle', 'font-size': 10, fill: 'currentColor' }); }
      if (pts.length > 1) LL.svg('polyline', { points: pts.map(function (p) { return p.join(','); }).join(' '), fill: 'none', stroke: P, 'stroke-width': 1.6 }, svg);
      LL.text(svg, (L + R) / 2, B + 26, 'each number ÷ the one before', { 'text-anchor': 'middle', 'font-size': 12, fill: 'currentColor' });
    }
    function seeds() {
      var cx = 170, cy = 152, c = 7.2, a = st.ang * Math.PI / 180;
      for (var i = 0; i < st.seeds; i++) { var r = c * Math.sqrt(i), t = i * a; LL.svg('circle', { cx: cx + r * Math.cos(t), cy: cy + r * Math.sin(t), r: 3.6, fill: i === st.seeds - 1 ? P : (i % 2 ? I : '#6B4A1E'), opacity: .9 }, svg); }
      LL.text(svg, 340, 70, 'each new seed turns ' + st.ang.toFixed(1) + '°', { 'font-size': 18, 'font-weight': 700, fill: 'currentColor' });
      LL.text(svg, 340, 100, 'from the one before', { 'font-size': 16, fill: 'currentColor' });
      var gold = Math.abs(st.ang - 137.5) < .3;
      LL.text(svg, 340, 150, gold ? 'the golden angle: 360° ÷ φ² ≈ 137.5°' : 'not the golden angle', { 'font-size': 15, 'font-weight': 700, fill: gold ? G : I });
      LL.text(svg, 340, 178, gold ? 'seeds pack evenly, with no gaps' : 'seeds line up in spokes, leaving gaps', { 'font-size': 15, fill: 'currentColor' });
      LL.text(svg, 340, 230, st.seeds + ' seeds', { 'font-size': 14, fill: 'currentColor' });
    }
    function draw() { LL.clear(svg); if (st.view === 'seeds') seeds(); else tiles(); }
    aIn.addEventListener('input', function () { st.ang = +aIn.value; el.querySelector('[data-val]').textContent = (+aIn.value).toFixed(1); st.seeds = 320; draw(); });
    var pred = LL.predict(el, function () { if (player.i === 1) player.go(2); });
    var steps = ['Start with two 1 × 1 squares. Each new square sits on the longest side so far: 1, 1, 2, 3, 5, 8… Each number is the sum of the two before it (the Fibonacci numbers).',
      'Predict: divide each number by the one before it: 2 ÷ 1, 3 ÷ 2, 5 ÷ 3, 8 ÷ 5… What happens to the answers?',
      'The ratios zigzag, too high, too low, too high, closing in on 1.618… This number is the golden ratio, φ (phi).',
      'Draw a quarter circle in each square and they join into a spiral that grows by about φ every quarter turn.',
      'Sunflowers use the golden ratio too. Each new seed grows 137.5° round from the last one: the golden angle. The seeds pack together with no gaps.',
      'Contrasting case: turn by 135° instead, only 2.5° less. The seeds line up in spokes with big gaps. The golden angle spreads them most evenly.',
      'Your turn: change the angle. Which angles give spokes? Which give a sunflower?'];
    var player = LL.player(el, {
      steps: steps,
      gate: function (k) { return k > 1 && pred.choice === null ? 'Make your prediction first (or skip it).' : null; },
      show: function (i) {
        cancel(); run.hidden = i !== 6;
        if (i === 2 && pred.choice && pred.choice !== 'skip') steps[2] = (pred.choice === 'settles' ? 'You predicted it. ' : 'They do not ' + (pred.choice === 'grow' ? 'keep growing. ' : 'jump around forever. ')) + 'The ratios zigzag, too high, too low, too high, closing in on 1.618… This number is the golden ratio, φ (phi).';
        if (i === 0) { st.view = 'tiles'; st.spiral = 0; st.n = 0; cancel = LL.tween(2600, function (t) { st.n = Math.round(t * 6); draw(); }); }
        if (i === 1) { st.view = 'tiles'; st.n = 6; st.spiral = 0; draw(); }
        if (i === 2) { st.view = 'ratio'; st.n = 6; st.spiral = 0; cancel = LL.tween(2600, function (t) { st.pts = Math.round(t * 11); draw(); }); }
        if (i === 3) { st.view = 'tiles'; st.n = 6; cancel = LL.tween(2000, function (t) { st.spiral = t; draw(); }); }
        if (i === 4) { st.view = 'seeds'; st.ang = 137.5; cancel = LL.tween(3000, function (t) { st.seeds = Math.round(t * 320); draw(); }); }
        if (i === 5) { st.view = 'seeds'; st.seeds = 320; cancel = LL.tween(1400, function (t) { st.ang = 137.5 - 2.5 * t; draw(); }); }
        if (i === 6) { st.view = 'seeds'; st.ang = +aIn.value; st.seeds = 320; draw(); }
      }
    });
  };
})();
