/* Algebra tiles and the balance: (x + 3)², factorising into a rectangle, and solving 3x + 2 = 11 on a balance. */
(function () {
  LL.mods.algebra = function (el) {
    var svg = el.querySelector('[data-svg]'), bal = el.querySelector('[data-bal]');
    var cop = LL.css(el, '--copper', '#1F6FB2'), grn = LL.css(el, '--chlorophyll', '#2E7A4C'), iod = LL.css(el, '--iodine', '#A0550C'), pink = LL.css(el, '--phenol', '#C0186A');
    var st = { view: 'sq', fill: 0, arr: 0, L: 2, Rt: 11, groups: false, msg: '' }, cancel = function () {};
    var X = 90, U = 30; /* x is drawn 90 px long, a unit 30 px */
    function tile(x, y, w, h, c, label, op) { LL.svg('rect', { x: x, y: y, width: w, height: h, fill: c, 'fill-opacity': .3 * (op == null ? 1 : op), stroke: c, 'stroke-width': 2, 'stroke-opacity': op == null ? 1 : op }, svg); if (label && (op == null || op > .5)) LL.text(svg, x + w / 2, y + h / 2 + 6, label, { 'text-anchor': 'middle', 'font-size': w > 40 && h > 40 ? 20 : 14, 'font-weight': 700, fill: c }); }
    function drawSquare() {
      var x0 = 60, y0 = 40, f = st.fill;
      LL.svg('rect', { x: x0, y: y0, width: X + 3 * U, height: X + 3 * U, fill: 'none', stroke: 'currentColor', 'stroke-width': 2.4, 'stroke-dasharray': f ? '0' : '6 5' }, svg);
      LL.text(svg, x0 + (X + 3 * U) / 2, y0 - 10, 'x + 3', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700, fill: 'currentColor' });
      LL.text(svg, x0 - 10, y0 + (X + 3 * U) / 2, 'x + 3', { 'text-anchor': 'end', 'font-size': 16, 'font-weight': 700, fill: 'currentColor' });
      if (f > 0) tile(x0, y0, X, X, cop, 'x²', Math.min(1, f * 4));
      if (f > .25) tile(x0 + X, y0, 3 * U, X, grn, '3x', Math.min(1, (f - .25) * 4));
      if (f > .5) tile(x0, y0 + X, X, 3 * U, grn, '3x', Math.min(1, (f - .5) * 4));
      if (f > .75) for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) tile(x0 + X + i * U, y0 + X + j * U, U, U, iod, '', Math.min(1, (f - .75) * 4));
      var txt = f >= 1 ? '(x + 3)² = x² + 6x + 9' : '(x + 3)² = ?';
      LL.text(svg, 470, 120, txt, { 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 700, fill: 'currentColor' });
      if (f >= 1) { LL.text(svg, 470, 160, 'not x² + 9: the two 3x strips', { 'text-anchor': 'middle', 'font-size': 16, fill: pink, 'font-weight': 700 }); LL.text(svg, 470, 182, 'are easy to forget', { 'text-anchor': 'middle', 'font-size': 16, fill: pink, 'font-weight': 700 }); }
    }
    function drawRect() {
      var t = st.arr, x0 = 60, y0 = 40;
      var pile = [[380, 40], [480, 40], [380, 150], [420, 150], [460, 150], [500, 150], [540, 150]];
      var home = { sq: [x0, y0], s: [[x0 + X, y0], [x0 + X + U, y0], [x0 + X + 2 * U, y0], [x0, y0 + X], [x0, y0 + X + U]], u: [] };
      for (var i = 0; i < 3; i++) for (var j = 0; j < 2; j++) home.u.push([x0 + X + i * U, y0 + X + j * U]);
      var lerp = function (a, b) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
      var p = lerp([520, 220], home.sq); tile(p[0], p[1], X, X, cop, 'x²');
      home.s.forEach(function (h, k) { var vertical = k < 3, start = [250 + k * 34, 220], q = lerp(start, h); tile(q[0], q[1], vertical ? U : X, vertical ? X : U, grn, 'x'); });
      home.u.forEach(function (h, k) { var q = lerp([440 + (k % 3) * 34, 40 + Math.floor(k / 3) * 34], h); tile(q[0], q[1], U, U, iod, ''); });
      if (t >= 1) {
        LL.text(svg, x0 + (X + 3 * U) / 2, y0 - 10, 'x + 3', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700, fill: 'currentColor' });
        LL.text(svg, x0 - 10, y0 + (X + 2 * U) / 2 + 5, 'x + 2', { 'text-anchor': 'end', 'font-size': 16, 'font-weight': 700, fill: 'currentColor' });
        LL.text(svg, 470, 140, 'x² + 5x + 6 = (x + 2)(x + 3)', { 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: 'currentColor' });
      } else LL.text(svg, 330, 290, 'x² + 5x + 6: can these tiles make one rectangle?', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700, fill: 'currentColor' });
    }
    function drawBalance() {
      var left = 3 * 3 + st.L, right = st.Rt, tilt = Math.max(-12, Math.min(12, (right - left) * 3)), a = tilt * Math.PI / 180;
      var cx = 320, cy = 70, half = 220;
      LL.svg('path', { d: 'M300 270 L320 ' + (cy + 4) + ' L340 270 Z', fill: 'currentColor', 'fill-opacity': .15, stroke: 'currentColor', 'stroke-width': 2 }, svg);
      var lx = cx - half * Math.cos(a), ly = cy - half * Math.sin(a), rx = cx + half * Math.cos(a), ry = cy + half * Math.sin(a);
      LL.svg('line', { x1: lx, y1: ly, x2: rx, y2: ry, stroke: 'currentColor', 'stroke-width': 4 }, svg);
      [[lx, ly], [rx, ry]].forEach(function (p) { LL.svg('line', { x1: p[0], y1: p[1], x2: p[0], y2: p[1] + 60, stroke: 'currentColor', 'stroke-width': 1.4 }, svg); LL.svg('line', { x1: p[0] - 80, y1: p[1] + 60, x2: p[0] + 80, y2: p[1] + 60, stroke: 'currentColor', 'stroke-width': 3 }, svg); });
      for (var b = 0; b < 3; b++) { var gx = lx - 76 + b * 44, gy = ly + 60; LL.svg('path', { d: 'M' + gx + ' ' + gy + ' v-30 q0 -8 8 -8 h22 q8 0 8 8 v30 Z', fill: cop, 'fill-opacity': .3, stroke: cop, 'stroke-width': 2 }, svg); LL.text(svg, gx + 19, gy - 10, 'x', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: cop }); if (st.groups) LL.svg('rect', { x: gx - 4, y: gy - 44, width: 46, height: 48, fill: 'none', stroke: grn, 'stroke-width': 2, 'stroke-dasharray': '4 3' }, svg); }
      for (var c = 0; c < st.L; c++) LL.svg('rect', { x: lx + 56 - c * 18, y: ly + 44, width: 15, height: 15, fill: pink, stroke: 'none' }, svg);
      for (var d = 0; d < st.Rt; d++) { var col = d % 6, row = Math.floor(d / 6); LL.svg('rect', { x: rx - 66 + col * 22, y: ry + 42 - row * 20, width: 18, height: 17, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.6 }, svg); if (st.groups && st.Rt === 9) LL.svg('rect', { x: rx - 70 + Math.floor(d / 3) * 66, y: ry + 6, width: 64, height: 58, fill: 'none', stroke: grn, 'stroke-width': 2, 'stroke-dasharray': '4 3' }, svg); }
      var eq = '3x' + (st.L ? ' + ' + st.L : '') + ' = ' + st.Rt;
      LL.text(svg, 320, 296, st.msg || (tilt ? 'not level: the two sides are no longer equal' : eq), { 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 700, fill: tilt ? pink : 'currentColor' });
    }
    function draw() { LL.clear(svg); if (st.view === 'sq') drawSquare(); else if (st.view === 'rect') drawRect(); else drawBalance(); }
    bal.querySelectorAll('[data-take]').forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.getAttribute('data-take'); st.msg = ''; st.groups = false;
        if (k === 'reset') { st.L = 2; st.Rt = 11; }
        if (k === 'left' && st.L > 0) st.L--;
        if (k === 'both' && st.L > 0 && st.Rt > 0) { st.L--; st.Rt--; }
        draw();
      });
    });
    var pred = LL.predict(el, function () { if (player.i === 0) player.go(1); });
    var steps = [
      '(x + 3)² means a square with side x + 3. Predict: is it the same as x² + 9?',
      'Fill the square with tiles: one x², two strips of 3x and nine units. So (x + 3)² = x² + 6x + 9.',
      'Factorising runs it backwards: can the tiles for x² + 5x + 6 make one rectangle? They can: x + 2 by x + 3.',
      '3 bags (x each) and 2 cubes balance 11 cubes: 3x + 2 = 11. Try taking a cube from one side only.',
      'Take 2 cubes from both sides and it stays level: 3x = 9.',
      'Share both sides into 3 equal groups: one bag balances 3 cubes, so x = 3. Check: 3 × 3 + 2 = 11.'
    ];
    var player = LL.player(el, {
      steps: steps,
      gate: function (k) { return k > 0 && pred.choice === null ? 'Make your prediction first (or skip it).' : null; },
      show: function (i) {
        cancel(); bal.hidden = i !== 3; st.msg = ''; st.groups = false;
        if (i === 1 && pred.choice && pred.choice !== 'skip') steps[1] = (pred.choice === 'no' ? 'Right: ' : 'Not quite: ') + 'fill the square with tiles: one x², two strips of 3x and nine units. So (x + 3)² = x² + 6x + 9.';
        st.view = i <= 1 ? 'sq' : i === 2 ? 'rect' : 'bal';
        if (i === 0) { st.fill = 0; draw(); }
        if (i === 1) { st.fill = 0; cancel = LL.tween(2200, function (t) { st.fill = t; draw(); }, function () { st.fill = 1; draw(); }); }
        if (i === 2) { st.arr = 0; draw(); cancel = LL.tween(2000, function (t) { st.arr = t; draw(); }, function () { st.arr = 1; draw(); }); }
        if (i === 3) { st.L = 2; st.Rt = 11; draw(); }
        if (i === 4) { st.L = 2; st.Rt = 11; draw(); var n = 0; (function take() { if (n++ >= 2) return; setTimeout(function () { st.L--; st.Rt--; draw(); take(); }, LL.reducedMotion ? 0 : 700); })(); }
        if (i === 5) { st.L = 0; st.Rt = 9; st.groups = true; st.msg = 'x = 3     check: 3 × 3 + 2 = 11'; draw(); }
      }
    });
  };
})();
