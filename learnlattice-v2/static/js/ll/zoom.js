/* Powers of ten zoom: hand to cell in steps of x10, with a live scale bar; then the photosynthesis-respiration loop. */
(function () {
  var VIEW = ['10 cm', '1 cm', '1 mm', '100 µm', '10 µm'];
  LL.mods.zoom = function (el) {
    var svg = el.querySelector('[data-svg]'), zIn = el.querySelector('[data-zoom]'), zRow = el.querySelector('[data-zoom-row]');
    var pink = LL.css(el, '--phenol', '#C0186A'), grn = LL.css(el, '--chlorophyll', '#2E7A4C'), iod = LL.css(el, '--iodine', '#A0550C'), cop = LL.css(el, '--copper', '#1F6FB2');
    var st = { z: 0, cycle: false, ph: 0 }, cancel = function () {}, raf = null;
    function level(g, n) {
      if (n === 0) { /* hand */
        LL.svg('path', { d: 'M250 290 V170 Q250 150 266 150 Q282 150 282 170 V110 Q282 92 298 92 Q314 92 314 110 V160 V96 Q314 78 330 78 Q346 78 346 96 V164 V118 Q346 102 362 102 Q378 102 378 118 V214 Q406 176 424 186 Q440 198 406 236 Q370 290 330 290 Z', fill: iod, 'fill-opacity': .15 }, g);
        LL.svg('rect', { x: 316, y: 196, width: 8, height: 8, stroke: pink, 'stroke-width': 1.6 }, g);
      }
      if (n === 1) { /* skin, 1 cm */
        for (var i = 0; i < 9; i++) LL.svg('path', { d: 'M' + (90 + i * 50) + ' 20 q20 140 -10 270', 'stroke-width': 1.3, 'stroke-opacity': .5 }, g);
        for (var j = 0; j < 6; j++) LL.svg('path', { d: 'M60 ' + (40 + j * 46) + ' q260 -26 520 10', 'stroke-width': 1.3, 'stroke-opacity': .5 }, g);
        [[180, 90], [400, 120], [260, 220], [470, 240], [130, 250]].forEach(function (p) { LL.svg('path', { d: 'M' + p[0] + ' ' + p[1] + ' q8 -30 30 -44', 'stroke-width': 1.6 }, g); LL.svg('circle', { cx: p[0], cy: p[1], r: 3 }, g); });
        LL.svg('rect', { x: 312, y: 142, width: 16, height: 16, stroke: pink, 'stroke-width': 1.6 }, g);
      }
      if (n === 2) { /* skin surface, 1 mm: flakes */
        for (var a = 0; a < 7; a++) for (var b = 0; b < 4; b++) { var x = 60 + a * 80 + (b % 2) * 40, y = 40 + b * 68; LL.svg('path', { d: 'M' + x + ' ' + y + ' l34 -10 l40 16 l-6 38 l-44 8 l-28 -22 Z', fill: iod, 'fill-opacity': .1, 'stroke-width': 1.5 }, g); }
        LL.svg('rect', { x: 300, y: 130, width: 40, height: 40, stroke: pink, 'stroke-width': 1.6 }, g);
      }
      if (n === 3) { /* cells, 100 µm view: each about 30 µm, so about 120 px */
        for (var c = 0; c < 4; c++) for (var d = 0; d < 3; d++) {
          var cx = 110 + c * 140 + (d % 2) * 70, cy = 60 + d * 92;
          LL.svg('path', { d: 'M' + (cx - 60) + ' ' + cy + ' l30 -46 h60 l30 46 l-30 46 h-60 Z', fill: pink, 'fill-opacity': .08, 'stroke-width': 1.8 }, g);
          LL.svg('circle', { cx: cx, cy: cy, r: 12, fill: pink, 'fill-opacity': .35, stroke: pink, 'stroke-width': 1.6 }, g);
        }
      }
      if (n === 4) { /* one cell */
        LL.svg('path', { d: 'M120 150 Q120 40 320 36 Q520 40 520 150 Q520 262 320 266 Q120 262 120 150 Z', fill: pink, 'fill-opacity': .07 }, g);
        LL.svg('circle', { cx: 320, cy: 150, r: 58, fill: pink, 'fill-opacity': .25, stroke: pink }, g);
        LL.svg('circle', { cx: 330, cy: 140, r: 14, fill: pink, 'fill-opacity': .5, stroke: 'none' }, g);
        [[190, 110, 20], [440, 200, 160], [220, 210, 130], [450, 100, 40]].forEach(function (m) { LL.svg('ellipse', { cx: m[0], cy: m[1], rx: 26, ry: 11, transform: 'rotate(' + m[2] + ' ' + m[0] + ' ' + m[1] + ')', fill: iod, 'fill-opacity': .25, stroke: iod, 'stroke-width': 1.6 }, g); });
        LL.text(svg, 320, 230, 'nucleus', { 'text-anchor': 'middle', 'font-size': 14, fill: pink, 'font-weight': 700 });
        LL.text(svg, 190, 86, 'mitochondria', { 'text-anchor': 'middle', 'font-size': 13, fill: iod, 'font-weight': 700 });
      }
    }
    function draw() {
      LL.clear(svg);
      if (st.cycle) return drawCycle();
      var z = Math.max(0, Math.min(4, st.z)), n = Math.floor(z), t = z - n;
      var a = LL.svg('g', { transform: 'translate(320 150) scale(' + (1 + 9 * t) + ') translate(-320 -150)', opacity: 1 - t }, svg); level(LL.ink(a), n);
      if (n < 4 && t > 0) { var b = LL.svg('g', { transform: 'translate(320 150) scale(' + (0.1 + 0.9 * t) + ') translate(-320 -150)', opacity: t }, svg); level(LL.ink(b), n + 1); }
      var near = Math.round(z), field = near < 5 ? VIEW[near] : VIEW[4];
      LL.svg('rect', { x: 0, y: 262, width: 640, height: 38, fill: 'var(--paper, #FBF6EC)', stroke: 'none' }, svg);
      LL.svg('line', { x1: 20, y1: 290, x2: 620, y2: 290, stroke: 'currentColor', 'stroke-width': 3 }, svg);
      LL.text(svg, 320, 280, 'width of view: ' + field, { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: 'currentColor' });
      el.querySelector('[data-val]').textContent = field;
    }
    function drawCycle() {
      var g = LL.ink(svg);
      LL.svg('rect', { x: 40, y: 80, width: 170, height: 130, fill: grn, 'fill-opacity': .12, stroke: grn }, g);
      LL.svg('rect', { x: 430, y: 80, width: 170, height: 130, fill: iod, 'fill-opacity': .12, stroke: iod }, g);
      LL.text(svg, 125, 136, 'leaf', { 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 700, fill: grn });
      LL.text(svg, 125, 160, 'photosynthesis', { 'text-anchor': 'middle', 'font-size': 14, fill: grn });
      LL.text(svg, 515, 136, 'cells', { 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 700, fill: iod });
      LL.text(svg, 515, 160, 'respiration', { 'text-anchor': 'middle', 'font-size': 14, fill: iod });
      LL.svg('path', { d: 'M212 100 Q320 30 428 100', stroke: 'currentColor', 'stroke-dasharray': '5 4' }, g);
      LL.svg('path', { d: 'M428 190 Q320 260 212 190', stroke: 'currentColor', 'stroke-dasharray': '5 4' }, g);
      LL.text(svg, 320, 40, 'glucose + oxygen', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: 'currentColor' });
      LL.text(svg, 320, 272, 'carbon dioxide + water', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: 'currentColor' });
      LL.text(svg, 125, 236, 'light energy in', { 'text-anchor': 'middle', 'font-size': 13, fill: grn });
      LL.text(svg, 515, 236, 'energy released for life', { 'text-anchor': 'middle', 'font-size': 13, fill: iod });
      for (var k = 0; k < 4; k++) {
        var u = (st.ph + k / 4) % 1, top = u < 0.5, s = top ? u * 2 : (u - 0.5) * 2;
        var x = top ? 212 + 216 * s : 428 - 216 * s, y = top ? 100 - 140 * s * (1 - s) : 190 + 140 * s * (1 - s);
        LL.svg('circle', { cx: x, cy: y, r: 7, fill: top ? grn : cop, stroke: 'none' }, svg);
      }
    }
    function loop() { if (!st.cycle || LL.reducedMotion) return; st.ph = (st.ph + 0.004) % 1; draw(); raf = requestAnimationFrame(loop); }
    function zoomTo(z) { cancel(); var from = st.z; cancel = LL.tween(Math.abs(z - from) * 1300, function (t) { st.z = from + (z - from) * t; zIn.value = st.z; draw(); }, function () { st.z = z; zIn.value = z; draw(); }); }
    zIn.addEventListener('input', function () { cancel(); st.z = +zIn.value; draw(); });
    var pred = LL.predict(el, function () { if (player.i === 2) player.go(3); });
    var steps = [
      'Start with a hand. The view is about 10 cm across.',
      'Zoom in × 10: skin creases, hairs and pores. The view is 1 cm across.',
      'Zoom in × 10 again: the skin surface, 1 mm across. Predict: how many skin cells fit across a 1 mm line?',
      'Zoom × 10: 100 µm across. Each skin cell is roughly 30 µm wide, so about 30 fit across 1 mm. Too small to see without a microscope.',
      'One cell fills the view: its nucleus, and mitochondria where respiration happens.',
      'Respiration in cells uses glucose and oxygen. Photosynthesis in leaves makes them again from carbon dioxide and water: one loop.'
    ];
    var player = LL.player(el, {
      steps: steps,
      gate: function (k) { return k > 2 && pred.choice === null ? 'Make your prediction first (or skip it).' : null; },
      show: function (i) {
        cancel(); cancelAnimationFrame(raf); zRow.hidden = i === 5; st.cycle = i === 5;
        if (i === 3 && pred.choice && pred.choice !== 'skip') steps[3] = (pred.choice === '30' ? 'Right: ' : 'About 30, not ' + pred.choice + ': ') + 'each skin cell is roughly 30 µm wide. The view is 100 µm across. Too small to see without a microscope.';
        if (i === 5) { draw(); loop(); return; }
        if (i === 0) { st.z = 0; zIn.value = 0; draw(); } else zoomTo(i);
      }
    });
  };
})();
