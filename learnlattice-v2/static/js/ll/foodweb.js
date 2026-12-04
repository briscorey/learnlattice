/* Pull one thread: remove a species from a kelp forest food chain and watch the cascade on a linked graph. */
(function () {
  var SP = ['kelp', 'sea urchins', 'sea otters', 'orcas'], BASE = [0.8, 0.3, 0.45, 0.22];
  LL.mods.foodweb = function (el) {
    var svg = el.querySelector('[data-svg]');
    var COL = [LL.css(el, '--chlorophyll', '#2E7A4C'), LL.css(el, '--iodine', '#A0550C'), LL.css(el, '--copper', '#1F6FB2'), LL.css(el, '--phenol', '#C0186A')];
    var st = { removed: [], tmax: 0, free: false }, cancel = function () {};
    function targets() {
      var lv = BASE.slice(); if (!st.removed.length) return lv;
      st.removed.forEach(function (i) { lv[i] = 0; });
      var low = Math.min.apply(null, st.removed);
      for (var j = low - 1, s = 0; j >= 0; j--, s++) if (st.removed.indexOf(j) < 0) lv[j] = s % 2 === 0 ? 0.92 : 0.12;
      for (var k = low + 1; k < 4; k++) if (st.removed.indexOf(k) < 0) lv[k] = 0.04;
      return lv;
    }
    function level(j, t) {
      if (!st.removed.length || t < 3) return BASE[j];
      var tg = targets(), low = Math.min.apply(null, st.removed), lag = st.removed.indexOf(j) > -1 ? 0 : 0.8 * Math.abs(j - low);
      var u = Math.max(0, t - 3 - lag), s = 1 - Math.exp(-u * 1.1);
      return BASE[j] + (tg[j] - BASE[j]) * s;
    }
    function icon(j, x, y, gone) {
      var g = LL.svg('g', { opacity: gone ? .25 : 1 }, svg), c = COL[j];
      if (j === 0) { LL.svg('path', { d: 'M' + (x - 10) + ' ' + (y + 18) + ' q-6 -20 2 -36 M' + x + ' ' + (y + 18) + ' q6 -22 -2 -40 M' + (x + 10) + ' ' + (y + 18) + ' q-4 -18 4 -32', stroke: c, 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round' }, g); }
      if (j === 1) { LL.svg('circle', { cx: x, cy: y, r: 11, fill: c, 'fill-opacity': .35, stroke: c, 'stroke-width': 2 }, g); for (var a = 0; a < 12; a++) { var an = a * Math.PI / 6; LL.svg('line', { x1: x + 11 * Math.cos(an), y1: y + 11 * Math.sin(an), x2: x + 18 * Math.cos(an), y2: y + 18 * Math.sin(an), stroke: c, 'stroke-width': 1.6 }, g); } }
      if (j === 2) { LL.svg('ellipse', { cx: x, cy: y, rx: 22, ry: 10, fill: c, 'fill-opacity': .3, stroke: c, 'stroke-width': 2 }, g); LL.svg('circle', { cx: x - 18, cy: y - 4, r: 7, fill: c, 'fill-opacity': .45, stroke: c, 'stroke-width': 2 }, g); }
      if (j === 3) { LL.svg('path', { d: 'M' + (x - 28) + ' ' + y + ' q20 -16 52 -4 l8 -8 l-2 12 l2 12 l-8 -8 q-32 12 -52 -4 Z', fill: c, 'fill-opacity': .35, stroke: c, 'stroke-width': 2 }, g); LL.svg('path', { d: 'M' + (x - 2) + ' ' + (y - 10) + ' l6 -10 l4 10', fill: c, stroke: c, 'stroke-width': 1.6 }, g); }
      if (gone) { LL.svg('line', { x1: x - 24, y1: y - 20, x2: x + 24, y2: y + 20, stroke: COL[3], 'stroke-width': 3.5 }, svg); LL.svg('line', { x1: x + 24, y1: y - 20, x2: x - 24, y2: y + 20, stroke: COL[3], 'stroke-width': 3.5 }, svg); }
    }
    function draw() {
      LL.clear(svg);
      var ys = [258, 186, 114, 42];
      SP.forEach(function (n, j) {
        var gone = st.removed.indexOf(j) > -1, x = 90;
        var hit = LL.svg('rect', { x: 20, y: ys[j] - 30, width: 200, height: 58, rx: 4, fill: 'transparent', stroke: st.free ? 'currentColor' : 'none', 'stroke-opacity': .25, tabindex: st.free ? 0 : -1, role: st.free ? 'button' : 'presentation', 'aria-label': (gone ? 'Bring back ' : 'Remove ') + n, 'data-sp': j, style: st.free ? 'cursor:pointer' : '' }, svg);
        icon(j, x, ys[j], gone);
        LL.text(svg, 132, ys[j] + 5, n, { 'font-size': 15, 'font-weight': 700, fill: COL[j], 'pointer-events': 'none' });
        if (j < 3) { LL.svg('line', { x1: x, y1: ys[j] - 24, x2: x, y2: ys[j + 1] + 26, stroke: 'currentColor', 'stroke-width': 2, 'pointer-events': 'none' }, svg); LL.svg('path', { d: 'M' + (x - 6) + ' ' + (ys[j + 1] + 34) + ' L' + x + ' ' + (ys[j + 1] + 26) + ' L' + (x + 6) + ' ' + (ys[j + 1] + 34), fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'pointer-events': 'none' }, svg); }
      });
      LL.text(svg, 30, 296, 'arrows: the direction energy flows', { 'font-size': 12, fill: 'currentColor' });
      var L = 280, R = 620, T = 26, B = 260, X = function (t) { return L + t / 10 * (R - L); }, Y = function (v) { return B - v * (B - T); };
      LL.svg('line', { x1: L, y1: B, x2: R, y2: B, stroke: 'currentColor', 'stroke-width': 1.6 }, svg); LL.svg('line', { x1: L, y1: T, x2: L, y2: B, stroke: 'currentColor', 'stroke-width': 1.6 }, svg);
      LL.text(svg, (L + R) / 2, 288, 'time', { 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: 'currentColor' });
      LL.text(svg, L - 8, (T + B) / 2, 'numbers', { 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: 'currentColor', transform: 'rotate(-90 ' + (L - 8) + ' ' + (T + B) / 2 + ')' });
      if (st.removed.length) { LL.svg('line', { x1: X(3), y1: T, x2: X(3), y2: B, stroke: COL[3], 'stroke-dasharray': '4 4', 'stroke-width': 1.4 }, svg); LL.text(svg, X(3) + 6, T + 12, st.removed.map(function (i) { return SP[i]; }).join(' and ') + ' removed', { 'font-size': 12, fill: COL[3], 'font-weight': 700 }); }
      SP.forEach(function (n, j) {
        var d = ''; for (var t = 0; t <= st.tmax + 1e-9; t += 0.1) d += (t ? 'L' : 'M') + X(t).toFixed(1) + ' ' + Y(level(j, t)).toFixed(1);
        if (d) LL.svg('path', { d: d, fill: 'none', stroke: COL[j], 'stroke-width': 3 }, svg);
        if (st.tmax >= 10) LL.text(svg, R + 2, Y(level(j, 10)) + 4, '', {});
      });
    }
    function grow(to, dur) { cancel(); var from = st.tmax; cancel = LL.tween(dur, function (t) { st.tmax = from + (to - from) * t; draw(); }, function () { st.tmax = to; draw(); }); }
    function toggle(j) { var k = st.removed.indexOf(j); if (k > -1) st.removed.splice(k, 1); else st.removed.push(j); st.tmax = 0; grow(10, 2400); }
    svg.addEventListener('click', function (e) { if (!st.free) return; var t = e.target.closest('[data-sp]'); if (t) toggle(+t.getAttribute('data-sp')); });
    svg.addEventListener('keydown', function (e) { if (!st.free || (e.key !== 'Enter' && e.key !== ' ')) return; var t = e.target.closest('[data-sp]'); if (t) { e.preventDefault(); toggle(+t.getAttribute('data-sp')); } });
    var pred = LL.predict(el, function () { if (player.i === 1) player.go(2); });
    var steps = [
      'A kelp forest food chain. Each arrow points from the food to the eater: the direction energy flows.',
      'Predict: the sea otters disappear. What happens to the kelp?',
      'Otters gone: nothing keeps the urchins in check, so their numbers boom.',
      'The urchins graze the kelp, and the forest shrinks. Losing a predator hurt a plant two steps down the chain.',
      'This really happened. In Alaska in the 1990s, orcas began eating sea otters: urchins boomed and kelp forests declined.',
      'Your turn: tap any species to remove it or bring it back, then watch the graph.'
    ];
    var player = LL.player(el, {
      steps: steps,
      gate: function (k) { return k > 1 && pred.choice === null ? 'Make your prediction first (or skip it).' : null; },
      show: function (i) {
        cancel(); st.free = i === 5;
        if (i === 2 && pred.choice && pred.choice !== 'skip') steps[2] = (pred.choice === 'shrinks' ? 'Right, and here is why. ' : 'Watch closely. ') + 'Otters gone: nothing keeps the urchins in check, so their numbers boom.';
        if (i <= 1) { st.removed = []; st.tmax = 10; draw(); }
        if (i === 2) { st.removed = [2]; st.tmax = 3; grow(5.2, 1400); }
        if (i === 3) { st.removed = [2]; st.tmax = Math.max(st.tmax, 5.2); grow(10, 1800); }
        if (i === 4) { st.removed = [2]; st.tmax = 10; draw(); }
        if (i === 5) { st.removed = []; st.tmax = 10; draw(); }
      }
    });
  };
})();
