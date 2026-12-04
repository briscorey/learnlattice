/* Squares on the sides: Pythagoras by sliding four triangles in a frame (translations only); similar triangles keep the same ratios (sin, cos, tan); the diagonal of a court. */
(function () {
  LL.mods.righttri = function (el) {
    var svg = el.querySelector('[data-svg]'), run = el.querySelector('[data-run]'), aIn = el.querySelector('[data-a]'), bIn = el.querySelector('[data-b]');
    var C = LL.css(el, '--copper', '#1F6FB2'), G = LL.css(el, '--chlorophyll', '#2E7A4C'), I = LL.css(el, '--iodine', '#A0550C'), P = LL.css(el, '--phenol', '#C0186A'), Y = LL.css(el, '--highlighter', '#FFE14D');
    var st = { view: 'squares', grow: 1, slide: 0, a: 3, b: 4, k: 1 }, cancel = function () {};
    function poly(pts, attrs) { return LL.svg('polygon', Object.assign({ points: pts.map(function (p) { return p.join(','); }).join(' ') }, attrs), svg); }
    function gridSq(o, u, v, n, col, label, g) { /* square with corner o and edge vectors u, v (n units); unit grid lines */
      var pts = [o, [o[0] + u[0], o[1] + u[1]], [o[0] + u[0] + v[0], o[1] + u[1] + v[1]], [o[0] + v[0], o[1] + v[1]]];
      poly(pts, { fill: col, 'fill-opacity': .3, stroke: col, 'stroke-width': 2.4 });
      for (var k = 1; k < n; k++) { var f = k / n; LL.svg('line', { x1: o[0] + u[0] * f, y1: o[1] + u[1] * f, x2: o[0] + u[0] * f + v[0], y2: o[1] + u[1] * f + v[1], stroke: col, 'stroke-width': .8, opacity: .7 }, svg); LL.svg('line', { x1: o[0] + v[0] * f, y1: o[1] + v[1] * f, x2: o[0] + v[0] * f + u[0], y2: o[1] + v[1] * f + u[1], stroke: col, 'stroke-width': .8, opacity: .7 }, svg); }
      LL.text(svg, o[0] + (u[0] + v[0]) / 2, o[1] + (u[1] + v[1]) / 2 + 6, label, { 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 700, fill: 'currentColor', stroke: 'var(--surface-card, #fff)', 'stroke-width': 4, 'paint-order': 'stroke' });
    }
    function squares() {
      var U = 22 * st.grow, R = [170, 180], B = [R[0] + 4 * U, R[1]], A = [R[0], R[1] - 3 * U];
      gridSq(R, [0, 4 * U], [4 * U, 0], 4, G, '16');
      gridSq(R, [-3 * U, 0], [0, -3 * U], 3, C, '9');
      gridSq(A, [B[0] - A[0], B[1] - A[1]], [3 * U, -4 * U], 5, P, st.c ? '25' : '?');
      poly([R, B, A], { fill: Y, 'fill-opacity': .8, stroke: 'currentColor', 'stroke-width': 2.4 });
      LL.svg('path', { d: 'M' + (R[0] + 10) + ' ' + R[1] + ' v-10 h-10', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.6 }, svg);
      LL.text(svg, 400, 90, 'a = 3, so a² = 9', { 'font-size': 17, 'font-weight': 700, fill: C }); LL.text(svg, 400, 122, 'b = 4, so b² = 16', { 'font-size': 17, 'font-weight': 700, fill: G });
      LL.text(svg, 400, 154, 'square on the long side: ' + (st.c ? '25' : '?'), { 'font-size': 17, 'font-weight': 700, fill: P });
      if (st.c) LL.text(svg, 400, 196, 'a² + b² = c²,  c = √25 = 5', { 'font-size': 18, 'font-weight': 700, fill: 'currentColor' });
    }
    function frame() {
      var U = 30, ox = 60, oy = 255; function p(x, y) { return [ox + x * U, oy - y * U]; }
      var T1 = [[0, 0], [4, 0], [0, 3]], T2 = [[4, 0], [7, 0], [7, 4]], T3 = [[7, 4], [7, 7], [3, 7]], T4 = [[3, 7], [0, 7], [0, 3]], mv = [[3, 4], [-4, 0], [0, 0], [0, -3]];
      LL.svg('rect', { x: ox, y: oy - 7 * U, width: 7 * U, height: 7 * U, fill: P, 'fill-opacity': .22, stroke: 'currentColor', 'stroke-width': 2.4 }, svg);
      [T1, T2, T3, T4].forEach(function (t, i) { poly(t.map(function (q) { return p(q[0] + mv[i][0] * st.slide, q[1] + mv[i][1] * st.slide); }), { fill: [Y, I, C, G][i], 'fill-opacity': .85, stroke: 'currentColor', 'stroke-width': 1.8 }); });
      if (st.slide < .02) LL.text(svg, ox + 3.5 * U, oy - 3.5 * U + 6, 'c²', { 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: P });
      if (st.slide > .98) { LL.text(svg, ox + 1.5 * U, oy - 5.5 * U + 6, 'a² = 9', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700, fill: P }); LL.text(svg, ox + 5 * U, oy - 2 * U + 6, 'b² = 16', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700, fill: P }); }
      var lines = st.slide < .5 ? ['A 7 × 7 frame and four copies', 'of the triangle. The pink gap', 'is the square on the long side: c².'] : ['Same frame, same four triangles,', 'so the pink gap has the same area:', 'c² = a² + b² = 9 + 16 = 25.', 'So c = 5. It works for every', 'right-angled triangle.'];
      lines.forEach(function (t, i) { LL.text(svg, 320, 70 + i * 28, t, { 'font-size': 16, 'font-weight': i === 2 && st.slide > .5 ? 700 : 400, fill: i === 2 && st.slide > .5 ? P : 'currentColor' }); });
    }
    function trig() {
      var ox = 40, oy = 270, th = Math.atan2(3, 4);
      [1.6, 1.2, .8].forEach(function (s, i) { var U = 40 * s * (i === 1 ? st.k : 1); poly([[ox, oy], [ox + 4 * U, oy], [ox + 4 * U, oy - 3 * U]], { fill: [G, C, I][i], 'fill-opacity': .2, stroke: [G, C, I][i], 'stroke-width': 2.4 }); });
      LL.svg('path', { d: 'M' + (ox + 40) + ' ' + oy + ' A40 40 0 0 0 ' + (ox + 40 * Math.cos(th)) + ' ' + (oy - 40 * Math.sin(th)), fill: 'none', stroke: P, 'stroke-width': 2.6 }, svg);
      LL.text(svg, ox + 50, oy - 10, '37°', { 'font-size': 14, 'font-weight': 700, fill: P });
      var rows = [['size', 'opp', 'hyp', 'opp ÷ hyp'], ['small', '2.4', '4', '0.6'], ['middle', '3.6', '6', '0.6'], ['big', '4.8', '8', '0.6']];
      rows.forEach(function (r, i) { r.forEach(function (c, j) { LL.text(svg, 340 + j * 74, 60 + i * 30, c, { 'font-size': 15, 'font-weight': i === 0 || j === 3 ? 700 : 400, fill: j === 3 && i ? P : ['currentColor', I, C, G][i] }); }); });
      LL.text(svg, 340, 200, 'Same angle, same ratio, any size.', { 'font-size': 16, 'font-weight': 700, fill: 'currentColor' });
      LL.text(svg, 340, 228, 'sin 37° ≈ 0.6   cos 37° ≈ 0.8   tan 37° ≈ 0.75', { 'font-size': 15, fill: P, 'font-weight': 700 });
    }
    function court() {
      var s = 7.5, x0 = 40, y0 = 60, w = 28 * s, h = 15 * s;
      LL.svg('rect', { x: x0, y: y0, width: w, height: h, fill: I, 'fill-opacity': .18, stroke: 'currentColor', 'stroke-width': 2.4 }, svg);
      LL.svg('line', { x1: x0 + w / 2, y1: y0, x2: x0 + w / 2, y2: y0 + h, stroke: 'currentColor', 'stroke-width': 1.4 }, svg); LL.svg('circle', { cx: x0 + w / 2, cy: y0 + h / 2, r: 14, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.4 }, svg);
      LL.svg('line', { x1: x0, y1: y0 + h, x2: x0 + w * st.slide, y2: y0 + h - h * st.slide, stroke: P, 'stroke-width': 4, 'stroke-linecap': 'round' }, svg);
      LL.text(svg, x0 + w / 2, y0 + h + 22, '28 m', { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: 'currentColor' }); LL.text(svg, x0 + w + 8, y0 + h / 2 + 5, '15 m', { 'font-size': 14, 'font-weight': 700, fill: 'currentColor' });
      ['diagonal² = 28² + 15²', '= 784 + 225 = 1009', 'diagonal = √1009 ≈ 31.8 m', 'only 3.8 m longer than the court!'].forEach(function (t, i) { LL.text(svg, 330, 90 + i * 32, t, { 'font-size': 17, 'font-weight': i >= 2 ? 700 : 400, fill: i === 2 ? P : 'currentColor' }); });
    }
    function free() {
      var a = st.a, b = st.b, c = Math.hypot(a, b), U = Math.min(240 / b, 220 / a, 30), ox = 50, oy = 260;
      poly([[ox, oy], [ox + b * U, oy], [ox + b * U, oy - a * U]], { fill: Y, 'fill-opacity': .7, stroke: 'currentColor', 'stroke-width': 2.4 });
      LL.text(svg, ox + b * U / 2, oy + 20, 'b = ' + b, { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: G }); LL.text(svg, ox + b * U + 8, oy - a * U / 2, 'a = ' + a, { 'font-size': 14, 'font-weight': 700, fill: C });
      var th = Math.atan2(a, b); LL.text(svg, ox + 36, oy - 8, (th * 180 / Math.PI).toFixed(1) + '°', { 'font-size': 13, 'font-weight': 700, fill: P });
      [['c = √(' + a + '² + ' + b + '²) = √' + (a * a + b * b) + ' ≈ ' + c.toFixed(2), 'currentColor'], ['sin = ' + a + ' ÷ ' + c.toFixed(2) + ' ≈ ' + (a / c).toFixed(3), P], ['cos = ' + b + ' ÷ ' + c.toFixed(2) + ' ≈ ' + (b / c).toFixed(3), P], ['tan = ' + a + ' ÷ ' + b + ' ≈ ' + (a / b).toFixed(3), P]].forEach(function (r, i) { LL.text(svg, 340, 80 + i * 36, r[0], { 'font-size': 16, 'font-weight': 700, fill: r[1] }); });
      if (Number.isInteger(c)) LL.text(svg, 340, 240, 'a whole-number triangle!', { 'font-size': 15, 'font-weight': 700, fill: G });
    }
    function draw() { LL.clear(svg); ({ squares: squares, frame: frame, trig: trig, court: court, free: free })[st.view](); }
    function sync() { st.a = +aIn.value; st.b = +bIn.value; el.querySelector('[data-av]').textContent = st.a; el.querySelector('[data-bv]').textContent = st.b; draw(); }
    aIn.addEventListener('input', sync); bIn.addEventListener('input', sync);
    var pred = LL.predict(el, function () { if (player.i === 1) player.go(2); });
    var steps = ['A right-angled triangle with short sides 3 and 4. Build a square on each side.',
      'Predict: the two smaller squares have areas 9 and 16. What is the area of the square on the long side?',
      'A proof you can see. Put four copies of the triangle in a 7 × 7 frame. The pink gap in the middle is the square on the long side, c².',
      'Now slide three of the triangles. Same frame, same four triangles, so the pink gap has the same area as before. But now it is two squares: a² + b². So c² = a² + b².',
      'Trigonometry starts here. Make the triangle bigger or smaller: the angles stay the same, so the ratio opposite ÷ hypotenuse stays the same. That ratio is called the sine of the angle.',
      'Use it: a basketball court is 28 m by 15 m. Its diagonal is the long side of a right-angled triangle.',
      'Your turn: change the two short sides. Can you find another whole-number triangle, like 3, 4, 5?'];
    var player = LL.player(el, {
      steps: steps,
      gate: function (k) { return k > 1 && pred.choice === null ? 'Make your prediction first (or skip it).' : null; },
      show: function (i) {
        cancel(); run.hidden = i !== 6; st.c = i >= 3 && i < 4;
        if (i === 3 && pred.choice && pred.choice !== 'skip') steps[3] = (pred.choice === '25' ? 'You predicted 25. Here is why: ' : 'It is 25, not ' + pred.choice + '. Here is why: ') + 'slide three of the triangles. Same frame, same four triangles, so the pink gap has the same area. But now it is two squares: a² + b² = 9 + 16. So c² = a² + b².';
        if (i === 0) { st.view = 'squares'; st.c = false; cancel = LL.tween(1200, function (t) { st.grow = .3 + .7 * t; draw(); }); }
        if (i === 1) { st.view = 'squares'; st.grow = 1; st.c = false; draw(); }
        if (i === 2) { st.view = 'frame'; st.slide = 0; draw(); }
        if (i === 3) { st.view = 'frame'; st.slide = 0; cancel = LL.tween(2200, function (t) { st.slide = t; draw(); }); }
        if (i === 4) { st.view = 'trig'; cancel = LL.tween(2000, function (t) { st.k = 1 + .25 * Math.sin(t * Math.PI); draw(); }); }
        if (i === 5) { st.view = 'court'; st.slide = 0; cancel = LL.tween(1400, function (t) { st.slide = t; draw(); }); }
        if (i === 6) { st.view = 'free'; sync(); }
      }
    });
  };
})();
