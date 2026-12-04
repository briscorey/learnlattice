/* Count every square: squares of every size on a chessboard; and growing squares, where each new layer is an odd number of tiles. */
(function () {
  LL.mods.squares = function (el) {
    var svg = el.querySelector('[data-svg]'), tabs = el.querySelectorAll('[data-puzzle]'), run = el.querySelector('[data-run]'), kIn = el.querySelector('[data-k]');
    var C = LL.css(el, '--copper', '#1F6FB2'), G = LL.css(el, '--chlorophyll', '#2E7A4C'), I = LL.css(el, '--iodine', '#A0550C'), P = LL.css(el, '--phenol', '#C0186A'), Y = LL.css(el, '--highlighter', '#FFE14D'), CARD = LL.css(el, '--surface-card', '#fff');
    var LAY = [C, G, I, P];
    var mode = (el.querySelector('[data-puzzle][aria-pressed="true"]') || tabs[0]).getAttribute('data-puzzle');
    var st = { k: 1, pos: 0, sizes: 1, layers: 1, stack: false }, cancel = function () {};
    var D = {
      chess: { q: 'how many squares of all sizes are there on a chessboard?', ch: ['64', '100', '204', '256'], ans: '204', lab: 'Square size',
        steps: ['How many squares are on a chessboard? Not just the 64 small ones: bigger squares count too.',
          'Predict: how many squares of all sizes are there altogether?',
          'Count the 2 × 2 squares by sliding one around. It fits in 7 places across and 7 down: 7 × 7 = 49.',
          'Every size, from 1 × 1 up to the whole board: 64 + 49 + 36 + 25 + 16 + 9 + 4 + 1 = 204. All square numbers!',
          'The same idea works for any board: a 3 × 3 board has 9 + 4 + 1 = 14 squares, a 4 × 4 board has 16 + 9 + 4 + 1 = 30.',
          'Your turn: choose a square size and watch it slide. For size k on an 8 × 8 board, it fits (9 − k) × (9 − k) times.'] },
      grow: { q: 'how many tiles do you add to turn a 9 × 9 square into a 10 × 10 square?', ch: ['10', '19', '20', '100'], ans: '19', lab: 'Square side',
        steps: ['Build a 1 × 1 square. Build a 2 × 2 square around it: you added 3 tiles.',
          'Predict: how many tiles do you add to turn a 9 × 9 square into a 10 × 10 square?',
          'Each new layer is an L shape. The layers are 1, 3, 5, 7, 9, 11 tiles: the odd numbers.',
          'Add them up: 1 + 3 + 5 + 7 + 9 + 11 = 36 = 6 × 6. The odd numbers always add up to a square number.',
          'The L for side n is a row of n plus a column of n − 1, so 2n − 1 tiles. From 9 × 9 to 10 × 10 you add 10 + 9 = 19. Check: 100 − 81 = 19.',
          'Your turn: choose the side of the square and see its layers.'] }
    };
    function chess() {
      var n = 8, s = 26, ox = 30, oy = 40;
      for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) LL.svg('rect', { x: ox + c * s, y: oy + r * s, width: s, height: s, fill: (r + c) % 2 ? 'currentColor' : CARD, 'fill-opacity': (r + c) % 2 ? .22 : 1, stroke: 'currentColor', 'stroke-width': .6 }, svg);
      var k = st.k, fit = n - k + 1, p = st.pos % (fit * fit), px = p % fit, py = Math.floor(p / fit);
      LL.svg('rect', { x: ox + px * s + 2, y: oy + py * s + 2, width: k * s - 4, height: k * s - 4, fill: Y, 'fill-opacity': .45, stroke: P, 'stroke-width': 3.5 }, svg);
      LL.text(svg, ox + 4 * s, 28, k + ' × ' + k + ' squares: position ' + (Math.min(st.pos, fit * fit - 1) + 1) + ' of ' + fit * fit, { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: 'currentColor' });
      var L = 300, B = 250, tot = 0;
      LL.text(svg, 465, 28, 'squares of each size', { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: 'currentColor' });
      LL.svg('line', { x1: L, y1: B, x2: 630, y2: B, stroke: 'currentColor', 'stroke-width': 2 }, svg);
      for (var z = 1; z <= st.sizes; z++) {
        var cnt = (n - z + 1) * (n - z + 1), h = cnt * 2.9, x = L + 8 + (z - 1) * 40; tot += cnt;
        LL.svg('rect', { x: x, y: B - h, width: 30, height: h, fill: z === st.k ? P : C, 'fill-opacity': .75 }, svg);
        LL.text(svg, x + 15, B - h - 5, cnt, { 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: 'currentColor' });
        LL.text(svg, x + 15, B + 16, z + '×' + z, { 'text-anchor': 'middle', 'font-size': 11, fill: 'currentColor' });
      }
      LL.text(svg, 630, 282, 'total so far: ' + tot, { 'text-anchor': 'end', 'font-size': 16, 'font-weight': 700, fill: st.sizes === 8 ? G : 'currentColor' });
    }
    function grow() {
      var n = st.layers, s = Math.min(26, 220 / Math.max(n, 1)), ox = 40, oy = 270;
      for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) { var lay = Math.max(r, c); LL.svg('rect', { x: ox + c * s, y: oy - (r + 1) * s, width: s - 1.5, height: s - 1.5, rx: 2, fill: LAY[lay % 4], 'fill-opacity': lay === n - 1 ? .9 : .45 }, svg); }
      LL.text(svg, ox + n * s / 2, oy - n * s - 12, n + ' × ' + n + ' = ' + n * n + ' tiles', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: 'currentColor' });
      var X = 320, y = 46;
      LL.text(svg, X, 28, 'tiles added in each layer', { 'font-size': 14, 'font-weight': 700, fill: 'currentColor' });
      var sum = 0, bits = [];
      for (var l = 1; l <= n; l++) { sum += 2 * l - 1; bits.push(2 * l - 1); }
      bits.forEach(function (b, j) { if (n > 8 && j < n - 8) return; var yy = y + (n > 8 ? j - (n - 8) : j) * 24; LL.svg('rect', { x: X, y: yy, width: b * 10, height: 18, rx: 2, fill: LAY[j % 4], 'fill-opacity': .75 }, svg); LL.text(svg, X + b * 10 + 8, yy + 14, 'layer ' + (j + 1) + ': ' + b + (j ? ' = ' + (j + 1) + ' + ' + j : ''), { 'font-size': 12, 'font-weight': 700, fill: 'currentColor' }); });
      if (st.stack) LL.text(svg, X, 268, bits.slice(0, 8).join(' + ') + (n > 8 ? ' + …' : '') + ' = ' + sum + ' = ' + n + '²', { 'font-size': 15, 'font-weight': 700, fill: G });
    }
    function draw() { LL.clear(svg); if (mode === 'chess') chess(); else grow(); }
    function setQ() { var d = D[mode], q = el.querySelector('.lv-predict-q'); if (q) q.innerHTML = '<b>Predict first:</b> ' + d.q; el.querySelectorAll('[data-choice]').forEach(function (b, i) { b.setAttribute('data-choice', d.ch[i]); b.textContent = d.ch[i]; });
      el.querySelector('[data-lab]').textContent = d.lab; kIn.max = mode === 'chess' ? 8 : 12; }
    function slide(k, dur) { cancel(); st.k = k; var f = (9 - k) * (9 - k); cancel = LL.tween(dur, function (t) { st.pos = Math.round(t * (f - 1)); draw(); }); }
    kIn.addEventListener('input', function () { el.querySelector('[data-val]').textContent = kIn.value; if (mode === 'chess') { st.sizes = 8; slide(+kIn.value, 2400); } else { st.layers = +kIn.value; st.stack = true; draw(); } });
    tabs.forEach(function (t) { t.addEventListener('click', function () { tabs.forEach(function (o) { o.setAttribute('aria-pressed', o === t ? 'true' : 'false'); }); mode = t.getAttribute('data-puzzle'); setQ(); player.go(0); }); });
    var pred = LL.predict(el, function () { if (player.i === 1) player.go(2); });
    var steps = D[mode].steps.slice();
    var player = LL.player(el, {
      steps: steps,
      gate: function (k) { return k > 1 && pred.choice === null ? 'Make your prediction first (or skip it).' : null; },
      show: function (i) {
        var d = D[mode]; steps.length = 0; d.steps.forEach(function (s) { steps.push(s); });
        var reveal = mode === 'chess' ? 3 : 4;
        if (i === reveal && pred.choice && pred.choice !== 'skip') steps[i] = (pred.choice === d.ans ? 'You predicted it! ' : 'You predicted ' + pred.choice + '. ') + d.steps[i];
        cancel(); run.hidden = i !== steps.length - 1;
        if (mode === 'chess') {
          if (i === 0) { st.k = 1; st.sizes = 1; slide(1, 2400); }
          if (i === 1) { st.k = 1; st.sizes = 1; st.pos = 63; draw(); }
          if (i === 2) { st.sizes = 2; slide(2, 2600); }
          if (i === 3) { st.k = 8; st.pos = 0; cancel = LL.tween(2400, function (t) { st.sizes = Math.max(2, Math.round(2 + t * 6)); draw(); }); }
          if (i === 4) { st.sizes = 8; st.k = 4; st.pos = 0; draw(); }
          if (i === 5) { st.sizes = 8; kIn.value = 3; el.querySelector('[data-val]').textContent = 3; slide(3, 2400); }
        } else {
          st.stack = i >= 3;
          if (i === 0) { st.layers = 1; draw(); cancel = LL.tween(900, function (t) { st.layers = t > .5 ? 2 : 1; draw(); }); }
          if (i === 1) { st.layers = 2; draw(); }
          if (i === 2) { cancel = LL.tween(2600, function (t) { st.layers = Math.max(1, Math.round(1 + t * 5)); draw(); }); }
          if (i === 3) { st.layers = 6; draw(); }
          if (i === 4) { st.layers = 10; draw(); }
          if (i === 5) { kIn.value = 7; el.querySelector('[data-val]').textContent = 7; st.layers = 7; draw(); }
        }
      }
    });
    setQ();
  };
})();
