/* Roll the circle: one turn unrolls a little over 3 diameters (pi); slices rearrange into a near-rectangle (pi r squared); the rope around the Earth lifts the same 16 cm for any circle. */
(function () {
  LL.mods.circle = function (el) {
    var svg = el.querySelector('[data-svg]'), run = el.querySelector('[data-run]'), dIn = el.querySelector('[data-d]');
    var C = LL.css(el, '--copper', '#1F6FB2'), G = LL.css(el, '--chlorophyll', '#2E7A4C'), I = LL.css(el, '--iodine', '#A0550C'), P = LL.css(el, '--phenol', '#C0186A'), Y = LL.css(el, '--highlighter', '#FFE14D'), CARD = LL.css(el, '--surface-card', '#fff');
    var PI = Math.PI, st = { view: 'roll', roll: 0, r: 30, dia: 0, cut: 0 }, cancel = function () {};
    function rollV() {
      var r = st.r, g = 230, x0 = 40, ang = st.roll * 2 * PI, cx = x0 + r * ang, cy = g - r;
      LL.svg('line', { x1: 20, y1: g, x2: 630, y2: g, stroke: 'currentColor', 'stroke-width': 2 }, svg);
      LL.svg('line', { x1: x0, y1: g, x2: cx, y2: g, stroke: P, 'stroke-width': 5, 'stroke-linecap': 'round' }, svg);
      LL.svg('circle', { cx: cx, cy: cy, r: r, fill: C, 'fill-opacity': .25, stroke: C, 'stroke-width': 2.4 }, svg);
      /* the part of the rim not yet unrolled, drawn pink */
      if (st.roll < 1) { var a0 = PI / 2 + ang, a1 = PI / 2 + 2 * PI; LL.svg('path', { d: 'M' + (cx + r * Math.cos(PI / 2)) + ' ' + (cy + r * Math.sin(PI / 2)) + ' A' + r + ' ' + r + ' 0 ' + ((2 * PI - ang) > PI ? 1 : 0) + ' 0 ' + (cx + r * Math.cos(PI / 2 - (2 * PI - ang))) + ' ' + (cy + r * Math.sin(PI / 2 - (2 * PI - ang))), fill: 'none', stroke: P, 'stroke-width': 5 }, svg); }
      var mx = cx + r * Math.cos(PI / 2 + ang), my = cy + r * Math.sin(PI / 2 + ang); LL.svg('circle', { cx: mx, cy: my, r: 5, fill: I }, svg);
      LL.svg('line', { x1: cx - r, y1: cy, x2: cx + r, y2: cy, stroke: 'currentColor', 'stroke-width': 1.6, 'stroke-dasharray': '4 3' }, svg);
      LL.text(svg, cx, cy - 8, 'd', { 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: 'currentColor' });
      for (var k = 0; k < Math.floor(st.dia); k++) { var xa = x0 + k * 2 * r; LL.svg('rect', { x: xa + 1, y: g + 8, width: 2 * r - 2, height: 14, fill: k % 2 ? G : I, 'fill-opacity': .7 }, svg); LL.text(svg, xa + r, g + 40, k + 1, { 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: 'currentColor' }); }
      if (st.dia >= 3) { var left = 2 * PI * r - 6 * r; LL.svg('rect', { x: x0 + 6 * r + 1, y: g + 8, width: left, height: 14, fill: Y }, svg); LL.text(svg, x0 + 6 * r + left + 6, g + 20, '+0.14…', { 'font-size': 12, 'font-weight': 700, fill: 'currentColor' });
        LL.text(svg, 630, 40, 'circumference = π × diameter', { 'text-anchor': 'end', 'font-size': 16, 'font-weight': 700, fill: 'currentColor' });
        LL.text(svg, 630, 64, 'π = 3.14159…', { 'text-anchor': 'end', 'font-size': 15, 'font-weight': 700, fill: P }); }
    }
    function cutV() {
      var n = 16, r = 70, a = 2 * PI / n, cx = 130, cy = 150, w = 2 * r * Math.sin(a / 2), x0 = 300, top = 115, t = st.cut;
      for (var i = 0; i < n; i++) {
        var d = 'M0 0 L' + (r * Math.sin(-a / 2)) + ' ' + (r * Math.cos(a / 2)) + ' A' + r + ' ' + r + ' 0 0 0 ' + (r * Math.sin(a / 2)) + ' ' + (r * Math.cos(a / 2)) + ' Z';
        var rot0 = i * a * 180 / PI, tx0 = cx, ty0 = cy, even = i % 2 === 0, tx1 = x0 + i * w / 2, ty1 = even ? top : top + r * Math.cos(a / 2), rot1 = even ? 0 : 180;
        var rot = rot0 + (((rot1 - rot0) % 360 + 540) % 360 - 180) * t, tx = tx0 + (tx1 - tx0) * t, ty = ty0 + (ty1 - ty0) * t;
        LL.svg('path', { d: d, transform: 'translate(' + tx + ' ' + ty + ') rotate(' + rot + ')', fill: even ? C : G, 'fill-opacity': .55, stroke: 'currentColor', 'stroke-width': 1 }, svg);
      }
      if (t > .99) { var L = n / 2 * w, h = r * Math.cos(a / 2);
        LL.svg('path', { d: 'M' + (x0 - w / 4) + ' ' + (top + h + 12) + ' h' + L, stroke: P, 'stroke-width': 2.4 }, svg); LL.text(svg, x0 + L / 2, top + h + 32, 'half the circumference = π r', { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: P });
        LL.svg('path', { d: 'M' + (x0 + L + 10) + ' ' + top + ' v' + h, stroke: I, 'stroke-width': 2.4 }, svg); LL.text(svg, x0 + L + 16, top + h / 2 + 5, 'r', { 'font-size': 15, 'font-weight': 700, fill: I });
        LL.text(svg, 320, 40, 'area ≈ rectangle = π r × r = π r²', { 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 700, fill: 'currentColor' }); }
    }
    function ropeV() {
      [[130, 160, 26, 'a coin'], [430, 380, 200, 'the Earth (not to scale)']].forEach(function (c, j) {
        var gap = 16, cx = c[0], cy = c[1], r = c[2];
        if (j === 0) { LL.svg('circle', { cx: cx, cy: cy, r: r, fill: Y, 'fill-opacity': .6, stroke: I, 'stroke-width': 2 }, svg); LL.svg('circle', { cx: cx, cy: cy, r: r + gap, fill: 'none', stroke: P, 'stroke-width': 2.4, 'stroke-dasharray': '6 4' }, svg); }
        else { LL.svg('path', { d: 'M' + (cx - r) + ' ' + cy + ' A' + r + ' ' + r + ' 0 0 1 ' + (cx + r) + ' ' + cy + ' Z', fill: C, 'fill-opacity': .3, stroke: C, 'stroke-width': 2 }, svg); LL.svg('path', { d: 'M' + (cx - r - gap) + ' ' + cy + ' A' + (r + gap) + ' ' + (r + gap) + ' 0 0 1 ' + (cx + r + gap) + ' ' + cy, fill: 'none', stroke: P, 'stroke-width': 2.4, 'stroke-dasharray': '6 4' }, svg); }
        var gx = cx, gy = cy - r; LL.svg('path', { d: 'M' + gx + ' ' + gy + ' v-' + gap, stroke: 'currentColor', 'stroke-width': 2 }, svg); LL.text(svg, gx + 10, gy - gap - 6, '16 cm', { 'font-size': 13, 'font-weight': 700, fill: P });
        LL.text(svg, cx, j ? 270 : cy + r + gap + 22, c[3], { 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: 'currentColor' });
      });
      LL.text(svg, 30, 36, 'add 1 m of rope: the gap all round is 1 ÷ 2π ≈ 0.16 m', { 'font-size': 15, 'font-weight': 700, fill: 'currentColor' });
      LL.text(svg, 30, 60, 'C = 2πr, so +1 m of C means +1 ÷ 2π of r, for ANY r', { 'font-size': 14, fill: C, 'font-weight': 700 });
    }
    function freeV() { var d = st.free, r = Math.min(110, d * 5), cx = 150, cy = 150;
      LL.svg('circle', { cx: cx, cy: cy, r: r, fill: C, 'fill-opacity': .25, stroke: C, 'stroke-width': 2.4 }, svg); LL.svg('line', { x1: cx - r, y1: cy, x2: cx + r, y2: cy, stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-dasharray': '4 3' }, svg);
      LL.text(svg, cx, cy - 8, 'd = ' + d + ' cm', { 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: 'currentColor' });
      [['radius', d / 2], ['circumference = π × ' + d, PI * d], ['area = π × ' + (d / 2) + '²', PI * d * d / 4]].forEach(function (row, i) { LL.text(svg, 320, 90 + i * 44, row[0] + ' = ' + row[1].toFixed(i ? 1 : 1) + (i === 2 ? ' cm²' : ' cm'), { 'font-size': 17, 'font-weight': 700, fill: [I, P, G][i] }); });
    }
    function draw() { LL.clear(svg); ({ roll: rollV, cut: cutV, rope: ropeV, free: freeV })[st.view](); }
    dIn.addEventListener('input', function () { st.free = +dIn.value; el.querySelector('[data-val]').textContent = dIn.value; draw(); });
    var pred = LL.predict(el, function () { if (player.i === 1) player.go(2); });
    var steps = ['Roll a circle along the ground for exactly one turn. The pink line is the rim, unrolled. How long is it?',
      'Predict: how many diameters long is the unrolled rim?',
      'Lay diameters along it: 3 fit, with a little bit left over. That ratio, 3.14159…, is called π (pi). Circumference = π × diameter.',
      'Contrasting case: a bigger circle. The rim is longer, but it is still exactly π diameters. π is the same for every circle.',
      'Now the area. Cut the circle into slices and line them up head to tail. They make a shape close to a rectangle: half the circumference (π r) long and one radius (r) high. Area = π r × r = π r².',
      'The rope around the Earth: add 1 m to a rope round a coin or round the whole Earth. Both ropes lift by the same 16 cm, because the gap is 1 ÷ 2π whatever the radius.',
      'Your turn: change the diameter and check the radius, circumference and area.'];
    var player = LL.player(el, {
      steps: steps,
      gate: function (k) { return k > 1 && pred.choice === null ? 'Make your prediction first (or skip it).' : null; },
      show: function (i) {
        cancel(); run.hidden = i !== 6;
        if (i === 2 && pred.choice && pred.choice !== 'skip') steps[2] = (pred.choice === '3.14' ? 'You predicted it. ' : 'You predicted ' + pred.choice + '. ') + 'Lay diameters along it: 3 fit, with a little bit left over. That ratio, 3.14159…, is called π (pi). Circumference = π × diameter.';
        if (i === 0) { st.view = 'roll'; st.r = 30; st.dia = 0; st.roll = 0; draw(); cancel = LL.tween(2600, function (t) { st.roll = t; draw(); }); }
        if (i === 1) { st.view = 'roll'; st.r = 30; st.dia = 0; st.roll = 1; draw(); }
        if (i === 2) { st.view = 'roll'; st.r = 30; st.roll = 1; cancel = LL.tween(1800, function (t) { st.dia = t * 3; draw(); }); }
        if (i === 3) { st.view = 'roll'; st.roll = 1; st.dia = 3; cancel = LL.tween(1600, function (t) { st.r = 30 + 14 * t; draw(); }); }
        if (i === 4) { st.view = 'cut'; st.cut = 0; draw(); cancel = LL.tween(2400, function (t) { st.cut = t; draw(); }); }
        if (i === 5) { st.view = 'rope'; draw(); }
        if (i === 6) { st.view = 'free'; st.free = +dIn.value; draw(); }
      }
    });
  };
})();
