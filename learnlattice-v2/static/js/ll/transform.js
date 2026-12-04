/* Move the shape: translate, reflect, rotate and enlarge an asymmetric F on a grid; pick the true reflection out of three look-alikes. */
(function () {
  LL.mods.transform = function (el) {
    var svg = el.querySelector('[data-svg]'), pad = el.querySelector('[data-pad]');
    var C = LL.css(el, '--copper', '#1F6FB2'), G = LL.css(el, '--chlorophyll', '#2E7A4C'), I = LL.css(el, '--iodine', '#A0550C'), P = LL.css(el, '--phenol', '#C0186A'), Y = LL.css(el, '--highlighter', '#FFE14D');
    var U = 20, OX = 320, OY = 150;
    var F = [[1, 0], [1, 4], [4, 4], [4, 3], [2, 3], [2, 2], [3, 2], [3, 1], [2, 1], [2, 0]].map(function (p) { return [p[0] - 7, p[1]]; }); /* x -6..-3, y 0..4 */
    var st = { shape: F, ghost: null, img: null, mirror: false, cdot: null, rays: false, cands: false, vec: null }, cancel = function () {};
    function sx(x) { return OX + x * U; } function sy(y) { return OY - y * U; }
    function poly(pts, col, op, dash) { return LL.svg('polygon', { points: pts.map(function (p) { return sx(p[0]) + ',' + sy(p[1]); }).join(' '), fill: col, 'fill-opacity': op, stroke: col, 'stroke-width': 2.4, 'stroke-dasharray': dash || '', 'stroke-linejoin': 'round' }, svg); }
    function T(pts, f) { return pts.map(f); }
    var refl = function (p) { return [-p[0], p[1]]; };
    function rot(c, deg) { var a = -deg * Math.PI / 180; return function (p) { var dx = p[0] - c[0], dy = p[1] - c[1]; return [c[0] + dx * Math.cos(a) - dy * Math.sin(a), c[1] + dx * Math.sin(a) + dy * Math.cos(a)]; }; }
    function enl(c, k) { return function (p) { return [c[0] + k * (p[0] - c[0]), c[1] + k * (p[1] - c[1])]; }; }
    function grid() {
      for (var x = -15; x <= 15; x++) LL.svg('line', { x1: sx(x), y1: sy(7), x2: sx(x), y2: sy(-7), stroke: 'currentColor', 'stroke-width': x === 0 ? 1.4 : .5, opacity: x === 0 ? .5 : .22 }, svg);
      for (var y = -7; y <= 7; y++) LL.svg('line', { x1: sx(-15), y1: sy(y), x2: sx(15), y2: sy(y), stroke: 'currentColor', 'stroke-width': y === 0 ? 1.4 : .5, opacity: y === 0 ? .5 : .22 }, svg);
    }
    function draw() {
      LL.clear(svg); grid();
      if (st.mirror) { LL.svg('line', { x1: sx(0), y1: sy(7), x2: sx(0), y2: sy(-7), stroke: C, 'stroke-width': 4 }, svg); LL.text(svg, sx(0) + 6, sy(6.2), 'mirror line', { 'font-size': 12, 'font-weight': 700, fill: C }); }
      if (st.cands) { [['A', T(F, function (p) { return [p[0] + 14, p[1]]; })], ['B', T(F, refl)], ['C', T(F, function (p) { return [-p[0] + 5, -p[1] - 1]; })]].forEach(function (c) {
        var reveal = st.cands === 'reveal', ok = c[0] === 'B'; poly(c[1], reveal ? (ok ? G : 'currentColor') : 'currentColor', reveal && ok ? .35 : .08, reveal && !ok ? '4 4' : '6 3');
        var cx = c[1].reduce(function (a, p) { return a + p[0]; }, 0) / c[1].length, cy = Math.max.apply(null, c[1].map(function (p) { return p[1]; }));
        LL.text(svg, sx(cx), sy(cy) - 8, c[0], { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700, fill: reveal && ok ? G : 'currentColor' }); }); }
      if (st.ghost) poly(st.ghost, 'currentColor', .06, '5 4');
      if (st.links && st.ghost) st.ghost.forEach(function (p, i) { if (i % 2) return; var q = st.shape[i]; LL.svg('line', { x1: sx(p[0]), y1: sy(p[1]), x2: sx(q[0]), y2: sy(q[1]), stroke: st.links, 'stroke-width': 1.4, 'stroke-dasharray': '3 3' }, svg); });
      if (st.cdot) { LL.svg('circle', { cx: sx(st.cdot[0]), cy: sy(st.cdot[1]), r: 6, fill: P }, svg); LL.text(svg, sx(st.cdot[0]) - 8, sy(st.cdot[1]) + 18, 'centre', { 'text-anchor': 'end', 'font-size': 12, 'font-weight': 700, fill: P }); }
      if (st.rays && st.cdot) st.shape.forEach(function (q) { LL.svg('line', { x1: sx(st.cdot[0]), y1: sy(st.cdot[1]), x2: sx(q[0]), y2: sy(q[1]), stroke: P, 'stroke-width': 1, opacity: .5 }, svg); });
      poly(st.shape, I, .55);
      var top = st.shape[1]; LL.svg('circle', { cx: sx(top[0]), cy: sy(top[1]), r: 4.5, fill: P }, svg); /* marks one corner so turns and flips are easy to follow */
      if (st.label) LL.text(svg, 630, 22, st.label, { 'text-anchor': 'end', 'font-size': 15, 'font-weight': 700, fill: 'currentColor', stroke: 'var(--surface-card, #fff)', 'stroke-width': 4, 'paint-order': 'stroke' });
    }
    function anim(f, dur, opts) { cancel(); opts = opts || {}; var from = st.shape.map(function (p) { return p.slice(); }), to = from.map(f);
      st.ghost = from; st.links = opts.links || null;
      cancel = LL.tween(dur, function (t) { st.shape = opts.stepper ? from.map(opts.stepper(t)) : from.map(function (p, i) { return [p[0] + (to[i][0] - p[0]) * t, p[1] + (to[i][1] - p[1]) * t]; }); draw(); }, function () { st.shape = to; draw(); }); }
    function reset() { cancel(); st.shape = F.map(function (p) { return p.slice(); }); st.ghost = null; st.cdot = null; st.rays = false; st.mirror = false; st.cands = false; st.links = null; st.label = ''; }
    pad.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; var k = b.getAttribute('data-t');
      if (k === 'reset') { reset(); draw(); return; }
      st.cdot = null; st.rays = false; st.mirror = false;
      if (k === 'tr') { st.label = 'translate 3 right, 1 down'; anim(function (p) { return [p[0] + 3, p[1] - 1]; }, 900, { links: C }); }
      if (k === 're') { st.mirror = true; st.label = 'reflect in the mirror line'; anim(refl, 1100, { links: C }); }
      if (k === 'ro') { st.cdot = [0, 0]; st.label = 'rotate 90° clockwise about the centre'; anim(rot([0, 0], 90), 1200, { stepper: function (t) { return rot([0, 0], 90 * t); } }); }
      if (k === 'en') { st.cdot = [0, 0]; st.rays = true; st.label = 'enlarge, scale factor 1.5, from the centre'; anim(enl([0, 0], 1.5), 1100); }
    });
    var pred = LL.predict(el, function () { if (player.i === 2) player.go(3); });
    var steps = ['A shape on a grid. The pink dot marks one corner so you can follow it. There are four ways to move the shape: translate (slide), reflect (flip), rotate (turn) and enlarge (resize).',
      'Translate 4 right and 2 up: every point slides exactly the same way. Same size, same way round.',
      'Predict: one of A, B and C is the reflection of the shape in the mirror line. Which one?',
      'B. Each point goes straight across to the mirror and the same distance out the other side, so the shape is flipped back to front. A is only a slide; C is upside down.',
      'Rotate 90° clockwise about the centre: every point turns through the same angle round the centre. The shape is turned, but not flipped.',
      'Enlarge by scale factor 2 from the centre: every point moves twice as far from the centre. Lengths double, angles stay the same.',
      'Your turn: press a transformation, then press it again. What does reflecting twice do? Rotating four times?'];
    var player = LL.player(el, {
      steps: steps,
      gate: function (k) { return k > 2 && pred.choice === null ? 'Make your prediction first (or skip it).' : null; },
      show: function (i) {
        reset(); pad.hidden = i !== 6;
        if (i === 3 && pred.choice && pred.choice !== 'skip') steps[3] = (pred.choice === 'B' ? 'You spotted it: B. ' : 'It is B, not ' + pred.choice + '. ') + 'Each point goes straight across to the mirror and the same distance out the other side, so the shape is flipped back to front. A is only a slide; C is upside down.';
        if (i === 0) draw();
        if (i === 1) { st.label = 'translate 4 right, 2 up'; anim(function (p) { return [p[0] + 4, p[1] + 2]; }, 1400, { links: C }); }
        if (i === 2) { st.mirror = true; st.cands = true; draw(); }
        if (i === 3) { st.mirror = true; st.cands = 'reveal'; st.label = 'reflect in the mirror line'; anim(refl, 1600, { links: C }); }
        if (i === 4) { var c = [-2, -1]; st.cdot = c; st.label = 'rotate 90° clockwise'; anim(rot(c, 90), 1600, { stepper: function (t) { return rot(c, 90 * t); } }); }
        if (i === 5) { var c2 = [-7, 3]; st.cdot = c2; st.rays = true; st.label = 'enlarge, scale factor 2'; anim(enl(c2, 2), 1600); }
        if (i === 6) draw();
      }
    });
  };
})();
