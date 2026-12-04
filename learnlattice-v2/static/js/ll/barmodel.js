/* Bar models and double number lines: a recipe in the ratio 3 : 2, scaled multiplicatively. */
(function () {
  LL.mods.barmodel = function (el) {
    var svg = el.querySelector('[data-svg]'), rng = el.querySelector('[data-people]'), val = el.querySelector('[data-val]');
    var cop = LL.css(el, '--copper', '#1F6FB2'), iod = LL.css(el, '--iodine', '#A0550C'), pink = LL.css(el, '--phenol', '#C0186A'), grn = LL.css(el, '--chlorophyll', '#2E7A4C');
    var st = { p: 4, wrong: false, line: false, from: null }, PX = 0.4, cancel = function () {};
    function draw() {
      LL.clear(svg); var g = LL.ink(svg), part = 25 * st.p, x = 20;
      LL.text(svg, 20, 30, st.p + ' people: flour ' + (75 * st.p) + ' g, sugar ' + (50 * st.p) + ' g', { 'font-size': 17, 'font-weight': 700, fill: 'currentColor' });
      for (var i = 0; i < 5; i++) {
        var w = part * PX, c = i < 3 ? cop : iod;
        LL.svg('rect', { x: x, y: 44, width: w, height: 46, fill: c, 'fill-opacity': .22, stroke: c }, g);
        if (w > 44) LL.text(svg, x + w / 2, 73, Math.round(part) + ' g', { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: c });
        x += w;
      }
      LL.text(svg, 20 + 1.5 * part * PX, 108, 'flour: 3 parts', { 'text-anchor': 'middle', 'font-size': 14, fill: cop });
      LL.text(svg, 20 + 4 * part * PX, 108, 'sugar: 2', { 'text-anchor': 'middle', 'font-size': 14, fill: iod });
      if (st.wrong) {
        var xs = 20, parts = [[100, cop], [100, cop], [100, cop], [100, cop], [100, iod], [100, iod], [100, iod]];
        parts.forEach(function (q) { LL.svg('rect', { x: xs, y: 128, width: q[0] * PX, height: 30, fill: 'none', stroke: q[1], 'stroke-dasharray': '5 3' }, g); xs += q[0] * PX; });
        LL.text(svg, 20, 180, 'add 100 g to each: 400 g and 300 g is 4 : 3, not 3 : 2', { 'font-size': 14, 'font-weight': 700, fill: pink });
      }
      if (st.line) {
        var X = function (people) { return 40 + people * 46; };
        LL.svg('line', { x1: X(0), y1: 210, x2: X(12), y2: 210 }, g); LL.svg('line', { x1: X(0), y1: 262, x2: X(12), y2: 262 }, g);
        LL.text(svg, 4, 200, 'people', { 'font-size': 13, fill: 'currentColor' }); LL.text(svg, 4, 288, 'flour (g)', { 'font-size': 13, fill: 'currentColor' });
        for (var k = 0; k <= 12; k += 2) {
          LL.svg('line', { x1: X(k), y1: 204, x2: X(k), y2: 216, 'stroke-width': 1.4 }, g); LL.svg('line', { x1: X(k), y1: 256, x2: X(k), y2: 268, 'stroke-width': 1.4 }, g);
          LL.text(svg, X(k), 198, k, { 'text-anchor': 'middle', 'font-size': 12, fill: 'currentColor' }); LL.text(svg, X(k), 284, 75 * k, { 'text-anchor': 'middle', 'font-size': 12, fill: 'currentColor' });
        }
        LL.svg('circle', { cx: X(st.p), cy: 210, r: 7, fill: cop, stroke: 'none' }, svg); LL.svg('circle', { cx: X(st.p), cy: 262, r: 7, fill: cop, stroke: 'none' }, svg);
        if (st.p !== 4) {
          var f = Math.round(st.p / 4 * 100) / 100;
          [[210, 226], [262, 246]].forEach(function (yy) { LL.svg('path', { d: 'M' + X(4) + ' ' + yy[0] + ' Q' + (X(4) + X(st.p)) / 2 + ' ' + (yy[1] + (yy[1] > yy[0] ? 14 : -14)) + ' ' + X(st.p) + ' ' + yy[0], fill: 'none', stroke: grn, 'stroke-width': 2, 'stroke-dasharray': '4 3' }, svg); });
          LL.text(svg, (X(4) + X(st.p)) / 2, 240, '× ' + f, { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: grn });
        }
      }
    }
    function setP(p, animate) {
      cancel(); val.textContent = p; rng.value = p;
      if (!animate) { st.p = p; return draw(); }
      var from = st.p; cancel = LL.tween(900, function (t) { st.p = Math.round((from + (p - from) * t) * 10) / 10; draw(); }, function () { st.p = p; draw(); });
    }
    rng.addEventListener('input', function () { setP(+rng.value, false); });
    var pred = LL.predict(el, function () { player.go(1); });
    var steps = [
      'The recipe as a bar: flour and sugar in the ratio 3 : 2, so 5 equal parts of 100 g.',
      'For 6 people every part is multiplied by the same factor, 1.5. Each part becomes 150 g: 450 g of flour.',
      'Adding the same amount to both ingredients changes the ratio: 400 g to 300 g is 4 : 3, not 3 : 2.',
      'On a double number line, people and flour stay in step: × 1.5 on both lines.',
      'Your turn: drag the number of people. Every part, and every line, scales together.'
    ];
    var player = LL.player(el, {
      steps: steps,
      gate: function (k) { return k > 0 && pred.choice === null ? 'Make your prediction first (or skip it).' : null; },
      show: function (i) {
        rng.disabled = i !== 4; st.wrong = i === 2; st.line = i >= 3;
        if (i === 1 && pred.choice && pred.choice !== 'skip') steps[1] = (pred.choice === '450' ? 'Right: ' : pred.choice === '302' ? 'Adding 2 g does not scale it. ' : 'Adding 100 g does not scale it. ') + 'For 6 people every part is multiplied by 1.5. Each part becomes 150 g: 450 g of flour.';
        setP(i === 0 ? 4 : i === 4 ? +rng.value || 6 : 6, i === 1);
      }
    });
  };
})();
