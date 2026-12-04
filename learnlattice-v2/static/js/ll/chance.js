/* The chance machine: small samples jump around, large samples settle; Monty Hall by simulation. */
(function () {
  LL.mods.chance = function (el) {
    var svg = el.querySelector('[data-svg]'), runBox = el.querySelector('[data-run]'), trials = el.querySelector('[data-trials]');
    var COL = [LL.css(el, '--copper', '#1F6FB2'), LL.css(el, '--chlorophyll', '#2E7A4C'), LL.css(el, '--iodine', '#A0550C')], pink = LL.css(el, '--phenol', '#C0186A');
    var st = { view: 'spin', counts: [0, 0, 0], n: 0, ghost: null, angle: 0, monty: null }, raf = null;
    function spinner(cx, cy, r) {
      for (var k = 0; k < 3; k++) {
        var a0 = -Math.PI / 2 + k * 2 * Math.PI / 3, a1 = a0 + 2 * Math.PI / 3;
        LL.svg('path', { d: 'M' + cx + ' ' + cy + ' L' + (cx + r * Math.cos(a0)) + ' ' + (cy + r * Math.sin(a0)) + ' A' + r + ' ' + r + ' 0 0 1 ' + (cx + r * Math.cos(a1)) + ' ' + (cy + r * Math.sin(a1)) + ' Z', fill: COL[k], 'fill-opacity': .35, stroke: 'currentColor', 'stroke-width': 1.6 }, svg);
      }
      var a = st.angle; LL.svg('line', { x1: cx, y1: cy, x2: cx + (r - 8) * Math.cos(a), y2: cy + (r - 8) * Math.sin(a), stroke: 'currentColor', 'stroke-width': 4, 'stroke-linecap': 'round' }, svg);
      LL.svg('circle', { cx: cx, cy: cy, r: 6, fill: 'currentColor' }, svg);
    }
    function drawSpin() {
      spinner(120, 150, 90);
      var L = 280, B = 260, T = 40, H = B - T, n = Math.max(1, st.n);
      LL.svg('line', { x1: L, y1: B, x2: 620, y2: B, stroke: 'currentColor', 'stroke-width': 2 }, svg);
      LL.svg('line', { x1: L, y1: B - H / 3 / (2 / 3), x2: 620, y2: B - H / 3 / (2 / 3), stroke: COL[1], 'stroke-width': 1.6, 'stroke-dasharray': '6 4' }, svg);
      LL.text(svg, 620, B - H / 2 - 6, 'expected: 1/3', { 'text-anchor': 'end', 'font-size': 13, fill: COL[1], 'font-weight': 700 });
      st.counts.forEach(function (c, k) {
        var f = c / n, x = L + 30 + k * 105, h = Math.min(H, f / (2 / 3) * H);
        if (st.ghost) { var gf = st.ghost[k], gh = Math.min(H, gf / (2 / 3) * H); LL.svg('rect', { x: x - 6, y: B - gh, width: 82, height: gh, fill: 'none', stroke: 'currentColor', 'stroke-dasharray': '4 3', 'stroke-width': 1.4 }, svg); }
        LL.svg('rect', { x: x, y: B - h, width: 70, height: h, fill: COL[k], 'fill-opacity': .75, stroke: 'none' }, svg);
        LL.text(svg, x + 35, B + 20, c + ' (' + Math.round(f * 100) + '%)', { 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: 'currentColor' });
      });
      LL.text(svg, 450, 26, st.n + ' spins', { 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 700, fill: 'currentColor' });
      if (st.ghost) LL.text(svg, 620, 26, 'dashed: the last run', { 'text-anchor': 'end', 'font-size': 12, fill: 'currentColor' });
    }
    function drawMonty() {
      var m = st.monty;
      for (var d = 0; d < 3; d++) {
        var x = 40 + d * 90; LL.svg('rect', { x: x, y: 60, width: 70, height: 110, fill: '#fff', 'fill-opacity': .9, stroke: 'currentColor', 'stroke-width': 2 }, svg);
        LL.svg('circle', { cx: x + 58, cy: 118, r: 3, fill: 'currentColor' }, svg); LL.text(svg, x + 35, 50, 'door ' + (d + 1), { 'text-anchor': 'middle', 'font-size': 13, fill: 'currentColor' });
      }
      LL.text(svg, 155, 200, 'you pick door 1;', { 'text-anchor': 'middle', 'font-size': 14, fill: 'currentColor' }); LL.text(svg, 155, 220, 'the host opens a goat door', { 'text-anchor': 'middle', 'font-size': 14, fill: 'currentColor' });
      LL.svg('line', { x1: 330, y1: 250, x2: 620, y2: 250, stroke: 'currentColor', 'stroke-width': 2 }, svg);
      if (!m) return;
      [['stay', m.stay, COL[0]], ['switch', m.sw, pink]].forEach(function (b, k) {
        var f = m.n ? b[1] / m.n : 0, x = 370 + k * 130, h = f * 190;
        LL.svg('rect', { x: x, y: 250 - h, width: 90, height: h, fill: b[2], 'fill-opacity': .75, stroke: 'none' }, svg);
        LL.text(svg, x + 45, 272, b[0] + ': ' + Math.round(f * 100) + '% wins', { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: b[2] });
      });
      LL.text(svg, 475, 40, m.n + ' games each', { 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 700, fill: 'currentColor' });
    }
    function draw() { LL.clear(svg); if (st.view === 'spin') drawSpin(); else drawMonty(); }
    function run(total, dur) {
      cancelAnimationFrame(raf); st.counts = [0, 0, 0]; st.n = 0;
      var per = Math.max(1, Math.ceil(total / Math.max(1, (dur / 16))));
      if (LL.reducedMotion) { while (st.n < total) { st.counts[Math.floor(Math.random() * 3)]++; st.n++; } st.angle = Math.random() * 6.28; draw(); return; }
      (function f() {
        for (var k = 0; k < per && st.n < total; k++) { var r = Math.floor(Math.random() * 3); st.counts[r]++; st.n++; st.angle = -Math.PI / 2 + (r + Math.random()) * 2 * Math.PI / 3; }
        draw(); if (st.n < total) raf = requestAnimationFrame(f);
      })();
    }
    function monty(total) {
      cancelAnimationFrame(raf); st.monty = { n: 0, stay: 0, sw: 0 };
      var step = function (k) { for (var i = 0; i < k && st.monty.n < total; i++) { var car = Math.floor(Math.random() * 3); /* you pick 0 */ if (car === 0) st.monty.stay++; else st.monty.sw++; st.monty.n++; } };
      if (LL.reducedMotion) { step(total); draw(); return; }
      (function f() { step(12); draw(); if (st.monty.n < total) raf = requestAnimationFrame(f); })();
    }
    trials.addEventListener('input', function () { el.querySelector('[data-val]').textContent = trials.value; });
    el.querySelector('[data-go]').addEventListener('click', function () { st.ghost = st.n ? st.counts.map(function (c) { return c / st.n; }) : null; run(+trials.value, 1400); });
    var pred = LL.predict(el, function () { if (player.i === 3) player.go(4); });
    var steps = [
      'A fair spinner with three equal colours. Spin it 10 times.',
      'Another 10 spins: completely different. Small samples jump around a lot (the dashed bars are the last run).',
      '1000 spins: now the bars settle close to 1/3 each. Bigger samples give results you can trust.',
      'The Monty Hall game: you pick door 1, the host opens a different door with a goat. Predict: should you switch?',
      'Play 1000 games each way: staying wins about 1 time in 3, switching about 2 times in 3. Your first pick was right only 1 time in 3.',
      'Your turn: choose the number of trials and run the spinner. How many do you need before you trust it?'
    ];
    var player = LL.player(el, {
      steps: steps,
      gate: function (k) { return k > 3 && pred.choice === null ? 'Make your prediction first (or skip it).' : null; },
      show: function (i) {
        cancelAnimationFrame(raf); runBox.hidden = i !== 5; st.view = i === 3 || i === 4 ? 'monty' : 'spin';
        if (i === 4 && pred.choice && pred.choice !== 'skip') steps[4] = (pred.choice === 'switch' ? 'Right: ' : 'Surprising, but switching is better: ') + 'over 1000 games, staying wins about 1 time in 3 and switching about 2 times in 3. Your first pick was right only 1 time in 3.';
        if (i === 0) { st.ghost = null; run(10, 1200); }
        if (i === 1) { st.ghost = st.n ? st.counts.map(function (c) { return c / Math.max(1, st.n); }) : null; run(10, 1200); }
        if (i === 2) { st.ghost = null; run(1000, 1800); }
        if (i === 3) { st.monty = null; draw(); }
        if (i === 4) monty(1000);
        if (i === 5) draw();
      }
    });
  };
})();
