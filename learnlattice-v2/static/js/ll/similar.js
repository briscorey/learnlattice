/* Shadow triangles: a stick and a tree under the same sun make similar triangles; one scale factor links every side; maps are similar shapes too. */
(function () {
  LL.mods.similar = function (el) {
    var svg = el.querySelector('[data-svg]'), run = el.querySelector('[data-run]'), sIn = el.querySelector('[data-s]'), tIn = el.querySelector('[data-t]');
    var C = LL.css(el, '--copper', '#1F6FB2'), G = LL.css(el, '--chlorophyll', '#2E7A4C'), I = LL.css(el, '--iodine', '#A0550C'), P = LL.css(el, '--phenol', '#C0186A'), Y = LL.css(el, '--highlighter', '#FFE14D'), CARD = LL.css(el, '--surface-card', '#fff');
    var st = { ss: 1.5, ts: 12, pull: 0, sf: false, view: 'scene', tree: true, ans: true }, cancel = function () {};
    function f1(x) { return (Math.round(x * 10) / 10).toString(); }
    function tri(pts, col, op) { return LL.svg('polygon', { points: pts.map(function (p) { return p.join(','); }).join(' '), fill: col, 'fill-opacity': op == null ? .25 : op, stroke: col, 'stroke-width': 2.4, 'stroke-linejoin': 'round' }, svg); }
    function angle(x, y, col) { LL.svg('path', { d: 'M' + (x - 22) + ' ' + y + ' A22 22 0 0 1 ' + (x - 22 * Math.cos(st.theta)) + ' ' + (y - 22 * Math.sin(st.theta)), fill: 'none', stroke: col, 'stroke-width': 2.4 }, svg); }
    function scene() {
      var th = st.ts / st.ss, k = Math.min(22, 200 / Math.max(th, 1), 380 / (st.ts + st.ss + 4)), g = 262, sx = 46, tx = sx + (st.ss + 2.5) * k + 30;
      st.theta = Math.atan2(1, st.ss);
      var stick = [[sx, g], [sx, g - k], [sx + st.ss * k, g]], tree = [[tx, g], [tx, g - th * k], [tx + st.ts * k, g]];
      /* sun and rays */
      if (st.pull < .5) LL.svg('circle', { cx: 26, cy: 26, r: 16, fill: Y, stroke: I, 'stroke-width': 2 }, svg);
      LL.svg('line', { x1: 20, y1: g, x2: 630, y2: g, stroke: 'currentColor', 'stroke-width': 2 }, svg);
      if (st.pull < 1) {
        var o = 1 - st.pull, gg = LL.svg('g', { opacity: o }, svg);
        LL.svg('line', { x1: sx, y1: g, x2: sx, y2: g - k, stroke: I, 'stroke-width': 4, 'stroke-linecap': 'round' }, gg);
        if (st.tree) { LL.svg('rect', { x: tx - 4, y: g - th * k * .45, width: 8, height: th * k * .45, fill: I }, gg); LL.svg('ellipse', { cx: tx, cy: g - th * k * .7, rx: th * k * .22, ry: th * k * .3, fill: G, 'fill-opacity': .75 }, gg); }
        LL.svg('line', { x1: sx, y1: g + 3, x2: sx + st.ss * k, y2: g + 3, stroke: 'currentColor', 'stroke-width': 6, opacity: .5 }, gg);
        if (st.tree) LL.svg('line', { x1: tx, y1: g + 3, x2: tx + st.ts * k, y2: g + 3, stroke: 'currentColor', 'stroke-width': 6, opacity: .5 }, gg);
        [stick, tree].forEach(function (t, j) { if (j && !st.tree) return; LL.svg('line', { x1: t[1][0] - (t[2][0] - t[1][0]) * .6, y1: t[1][1] - (t[2][1] - t[1][1]) * .6, x2: t[2][0], y2: t[2][1], stroke: Y === '#FFE14D' ? '#E0B400' : Y, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, gg); });
        LL.text(gg, sx + st.ss * k / 2, g + 20, f1(st.ss) + ' m', { 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: 'currentColor' });
        LL.text(gg, sx - 8, g - k / 2, '1 m', { 'text-anchor': 'end', 'font-size': 12, 'font-weight': 700, fill: I });
        if (st.tree) { LL.text(gg, tx + st.ts * k / 2, g + 20, f1(st.ts) + ' m shadow', { 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: 'currentColor' });
          LL.text(gg, tx - th * k * .22 - 8, g - th * k * .7 + 5, st.ans ? f1(th) + ' m' : '? m', { 'text-anchor': 'end', 'font-size': 14, 'font-weight': 700, fill: P }); }
      }
      if (st.pull > 0) { /* triangles slide out and line up */
        var A = [[sx, g], [sx, g - k], [sx + st.ss * k, g]], Bt = [[tx, g], [tx, g - th * k], [tx + st.ts * k, g]];
        var s2 = 34, tA = [[40, 250], [40, 250 - s2], [40 + st.ss * s2, 250]], kb = Math.min(190 / th, 330 / st.ts), tB = [[250, 262], [250, 262 - th * kb], [250 + st.ts * kb, 262]];
        function mix(a, b) { return a.map(function (p, i) { return [p[0] + (b[i][0] - p[0]) * st.pull, p[1] + (b[i][1] - p[1]) * st.pull]; }); }
        var pa = mix(A, tA), pb = mix(Bt, tB); tri(pa, I); tri(pb, G);
        if (st.pull > .99) {
          [[pa, I], [pb, G]].forEach(function (q) { var p = q[0][2]; LL.svg('path', { d: 'M' + (p[0] - 20) + ' ' + p[1] + ' A20 20 0 0 1 ' + (p[0] - 20 * Math.cos(st.theta)) + ' ' + (p[1] - 20 * Math.sin(st.theta)), fill: 'none', stroke: P, 'stroke-width': 2.6 }, svg);
            var r = q[0][0]; LL.svg('path', { d: 'M' + r[0] + ' ' + (r[1] - 10) + ' h10 v10', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.6 }, svg); });
          LL.text(svg, 40 + st.ss * s2 / 2, 268, f1(st.ss) + ' m', { 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: 'currentColor' }); LL.text(svg, 34, 250 - s2 / 2 + 4, '1 m', { 'text-anchor': 'end', 'font-size': 12, 'font-weight': 700, fill: I });
          LL.text(svg, 250 + st.ts * kb / 2, 280, f1(st.ts) + ' m', { 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: 'currentColor' }); LL.text(svg, 244, 262 - th * kb / 2, st.sf ? f1(th) + ' m' : '?', { 'text-anchor': 'end', 'font-size': 14, 'font-weight': 700, fill: P });
          LL.text(svg, 40, 40, 'same angles, different sizes: similar', { 'font-size': 15, 'font-weight': 700, fill: 'currentColor' });
          if (st.sf) { LL.text(svg, 40, 66, 'scale factor = ' + f1(st.ts) + ' ÷ ' + f1(st.ss) + ' = ' + f1(st.ts / st.ss), { 'font-size': 15, 'font-weight': 700, fill: C });
            LL.text(svg, 40, 90, 'tree = 1 m × ' + f1(st.ts / st.ss) + ' = ' + f1(th) + ' m', { 'font-size': 15, 'font-weight': 700, fill: P }); }
        }
      }
      if (st.ratio) LL.text(svg, 630, 30, 'height ÷ shadow:  stick ' + (1 / st.ss).toFixed(2) + '   tree ' + (th / st.ts).toFixed(2), { 'text-anchor': 'end', 'font-size': 15, 'font-weight': 700, fill: C });
    }
    function map() {
      LL.text(svg, 30, 32, 'real building', { 'font-size': 15, 'font-weight': 700, fill: 'currentColor' });
      LL.svg('path', { d: 'M30 60 h240 v90 h-90 v60 h-150 z', fill: G, 'fill-opacity': .25, stroke: G, 'stroke-width': 2.4 }, svg);
      LL.text(svg, 150, 54, '40 m', { 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: 'currentColor' }); LL.text(svg, 276, 104, '15 m', { 'font-size': 13, 'font-weight': 700, fill: 'currentColor' });
      LL.text(svg, 105, 232, '25 m', { 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: 'currentColor' });
      var s = .2 * st.pull + .001;
      LL.svg('path', { d: 'M380 80 h' + 240 * .4 + ' v' + 90 * .4 + ' h-' + 90 * .4 + ' v' + 60 * .4 + ' h-' + 150 * .4 + ' z', fill: C, 'fill-opacity': .25, stroke: C, 'stroke-width': 2.4 }, svg);
      LL.text(svg, 380, 50, 'map at 1 : 500', { 'font-size': 15, 'font-weight': 700, fill: 'currentColor' });
      LL.text(svg, 380 + 48, 74, '8 cm', { 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: 'currentColor' }); LL.text(svg, 380 + 98, 100, '3 cm', { 'font-size': 12, 'font-weight': 700, fill: 'currentColor' });
      LL.text(svg, 380 + 30, 160, '5 cm', { 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: 'currentColor' });
      ['1 cm on the map = 500 cm = 5 m for real', '40 m ÷ 5 = 8 cm,  25 m ÷ 5 = 5 cm', 'same factor for every length; angles unchanged'].forEach(function (t, i) { LL.text(svg, 330, 210 + i * 26, t, { 'font-size': 14, 'font-weight': i === 2 ? 700 : 400, fill: i === 2 ? P : 'currentColor' }); });
    }
    function draw() { LL.clear(svg); if (st.view === 'map') map(); else scene(); }
    function sync() { st.ss = +sIn.value; st.ts = +tIn.value; el.querySelector('[data-sv]').textContent = f1(st.ss); el.querySelector('[data-tv]').textContent = f1(st.ts); draw();
      el.querySelector('[data-caption]').innerHTML = 'Scale factor ' + f1(st.ts) + ' ÷ ' + f1(st.ss) + ' = ' + f1(st.ts / st.ss) + ', so the tree is <b>' + f1(st.ts / st.ss) + ' m</b> tall.'; }
    sIn.addEventListener('input', sync); tIn.addEventListener('input', sync);
    var pred = LL.predict(el, function () { if (player.i === 1) player.go(2); });
    var steps = ['A 1 m stick casts a 1.5 m shadow. At the same moment, a tree casts a 12 m shadow. The sun\'s rays hit them both at the same angle.',
      'Predict: how tall is the tree?',
      'Pull the two triangles out of the picture. They have the same angles but different sizes: they are similar triangles.',
      'One scale factor links every pair of sides. The shadows: 12 ÷ 1.5 = 8. So the tree is 1 m × 8 = 8 m tall.',
      'Contrasting case: later in the day the sun is higher. Both shadows shrink, but the ratio height ÷ shadow stays the same for the stick and the tree.',
      'A map is a similar shape too. At 1 : 500, every length is divided by 500 and every angle stays the same.',
      'Your turn: change the two shadows and work out the tree\'s height before you look.'];
    var player = LL.player(el, {
      steps: steps,
      gate: function (k) { return k > 1 && pred.choice === null ? 'Make your prediction first (or skip it).' : null; },
      show: function (i) {
        cancel(); run.hidden = i !== 6; st.view = i === 5 ? 'map' : 'scene'; st.sf = i === 3; st.ratio = i === 4; st.ans = i >= 3;
        if (i === 3 && pred.choice && pred.choice !== 'skip') steps[3] = (pred.choice === '8' ? 'You predicted it. ' : 'You predicted ' + pred.choice + ' m. ') + 'One scale factor links every pair of sides. The shadows: 12 ÷ 1.5 = 8. So the tree is 1 m × 8 = 8 m tall.';
        if (i < 6) { st.ss = 1.5; st.ts = 12; }
        if (i < 2) { st.pull = 0; draw(); }
        if (i === 2) { st.pull = 0; cancel = LL.tween(1400, function (t) { st.pull = t; draw(); }); }
        if (i === 3) { st.pull = 1; draw(); }
        if (i === 4) { st.pull = 0; cancel = LL.tween(2200, function (t) { st.ss = 1.5 - .9 * t; st.ts = 12 - 7.2 * t; draw(); }); }
        if (i === 5) { st.pull = 0; draw(); cancel = LL.tween(1000, function (t) { st.pull = t; draw(); }); }
        if (i === 6) { st.pull = 0; st.ans = true; sync(); }
      }
    });
  };
})();
