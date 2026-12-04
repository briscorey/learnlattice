/* The zoomable number line: place 5/8, see eighths, three names for one point, zoom towards 1. */
(function () {
  LL.mods.numberline = function (el) {
    var svg = el.querySelector('[data-svg]'), guess = el.querySelector('[data-guess]'), lock = el.querySelector('[data-lock]');
    var gRow = el.querySelector('[data-guess-row]'), tRow = el.querySelector('[data-try-row]'), frac = el.querySelector('[data-frac]');
    var cop = LL.css(el, '--copper', '#1F6FB2'), pink = LL.css(el, '--phenol', '#C0186A'), grn = LL.css(el, '--chlorophyll', '#2E7A4C'), iod = LL.css(el, '--iodine', '#A0550C');
    var st = { locked: null, ticks: 0, truth: false, names: false, lo: 0, hi: 1, marks: [], val: 5 / 8, label: '5/8' }, cancel = function () {};
    var L = 40, R = 600, Y = 120;
    function X(v) { return L + (v - st.lo) / (st.hi - st.lo) * (R - L); }
    function fmt(v) { return (Math.round(v * 100000) / 100000).toString(); }
    function draw() {
      LL.clear(svg); var g = LL.ink(svg);
      LL.svg('line', { x1: L, y1: Y, x2: R, y2: Y }, g);
      [st.lo, st.hi].forEach(function (v, i) { LL.svg('line', { x1: i ? R : L, y1: Y - 12, x2: i ? R : L, y2: Y + 12 }, g); LL.text(svg, i ? R : L, Y + 36, fmt(v), { 'text-anchor': 'middle', 'font-size': 18, fill: 'currentColor', 'font-weight': 700 }); });
      if (st.ticks) for (var k = 1; k < st.ticks; k++) { var v = st.lo + (st.hi - st.lo) * k / st.ticks; LL.svg('line', { x1: X(v), y1: Y - 8, x2: X(v), y2: Y + 8, 'stroke-width': 1.6 }, g); if (st.ticks <= 10) LL.text(svg, X(v), Y + 30, k + '/' + st.ticks, { 'text-anchor': 'middle', 'font-size': 13, fill: 'currentColor' }); }
      st.marks.forEach(function (m) { LL.svg('circle', { cx: X(m.v), cy: Y, r: 5, fill: m.c, stroke: 'none' }, svg); LL.text(svg, X(m.v), Y - 18 - (m.row || 0) * 20, m.t, { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: m.c }); });
      var gv = st.locked != null ? st.locked : +guess.value;
      if (st.lo === 0 && st.hi === 1 && !st.names) {
        var gx = X(gv); LL.svg('path', { d: 'M' + gx + ' ' + Y + ' V' + (Y - 70) + ' l26 9 l-26 9', fill: pink, 'fill-opacity': .25, stroke: pink }, g);
        LL.text(svg, gx, Y - 78, st.locked != null ? 'your guess' : 'drag me', { 'text-anchor': 'middle', 'font-size': 15, fill: pink, 'font-weight': 700 });
      }
      if (st.truth) {
        var tx = X(st.val); LL.svg('path', { d: 'M' + tx + ' ' + Y + ' V' + (Y - 70) + ' l26 9 l-26 9', fill: cop, 'fill-opacity': .3, stroke: cop }, g);
        if (!st.names && st.locked != null) { LL.svg('line', { x1: X(st.locked), y1: Y + 50, x2: tx, y2: Y + 50, stroke: iod, 'stroke-width': 2 }, svg); LL.text(svg, (X(st.locked) + tx) / 2, Y + 72, 'off by ' + fmt(Math.abs(st.locked - st.val)), { 'text-anchor': 'middle', fill: iod, 'font-size': 14, 'font-weight': 700 }); }
      }
      if (st.names) {
        var nx = X(st.val);
        [[st.label, 'currentColor'], [fmt(st.val), cop], [fmt(st.val * 100) + '%', grn]].forEach(function (n, i) { LL.text(svg, nx, 30 + i * 24, n[0], { 'text-anchor': 'middle', 'font-size': 21, 'font-weight': 700, fill: n[1] }); });
        LL.svg('line', { x1: nx, y1: 86, x2: nx, y2: Y - 6, stroke: 'currentColor', 'stroke-width': 1.4, 'stroke-dasharray': '3 3' }, svg);
        LL.svg('circle', { cx: nx, cy: Y, r: 7, fill: cop, stroke: 'none' }, svg);
      }
    }
    guess.addEventListener('input', draw);
    lock.addEventListener('click', function () { st.locked = +guess.value; guess.disabled = true; lock.disabled = true; lock.textContent = 'Locked in'; el.classList.add('has-predicted'); player.go(1); });
    function zoom() {
      cancel(); var levels = [[0, 1], [0.9, 1], [0.99, 1], [0.999, 1]], i = 0;
      st.marks = [{ v: 0.9, t: '0.9', c: cop }, { v: 0.99, t: '0.99', c: grn, row: 1 }, { v: 0.999, t: '0.999', c: iod, row: 2 }];
      (function next() {
        if (i >= levels.length - 1) return;
        var a = levels[i], b = levels[i + 1]; i++;
        cancel = LL.tween(1100, function (t) { st.lo = a[0] + (b[0] - a[0]) * t; st.hi = 1; draw(); }, function () { setTimeout(next, LL.reducedMotion ? 0 : 500); });
      })();
    }
    function place() {
      var s = frac.value.trim(), v = NaN, label = s;
      var m = s.match(/^(-?\d+)\s*\/\s*(\d+)$/);
      if (m && +m[2]) v = +m[1] / +m[2]; else if (/%$/.test(s)) v = parseFloat(s) / 100; else v = parseFloat(s);
      if (!isFinite(v) || v < 0 || v > 2) { el.querySelector('[data-caption]').textContent = 'Try a fraction like 3/4, a decimal like 0.4 or a percentage like 35%, between 0 and 2.'; return; }
      if (!m) { label = s; }
      st.lo = 0; st.hi = v > 1 ? 2 : 1; st.ticks = m ? +m[2] * st.hi : 0; if (st.ticks > 24) st.ticks = 0;
      st.val = v; st.label = m ? m[1] + '/' + m[2] : label; st.names = true; st.truth = false; st.marks = []; draw();
      el.querySelector('[data-caption]').innerHTML = '<b>' + st.label + '</b> = ' + fmt(v) + ' = ' + fmt(v * 100) + '%';
    }
    el.querySelector('[data-frac-go]').addEventListener('click', place);
    frac.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); place(); } });
    var steps = [
      'Where does 5/8 go? Drag the flag, then lock in your guess.',
      'The line splits into eighths, and 5/8 is five of them.',
      'Three names, one point: 5/8 = 0.625 = 62.5%.',
      'Zoom in towards 1: 0.9, 0.99, 0.999… The gap to 1 keeps shrinking until there is nothing left, so 0.999… = 1.',
      'Your turn: type a fraction, a decimal or a percentage and place it.'
    ];
    var player = LL.player(el, {
      steps: steps,
      gate: function (k) { return k > 0 && st.locked == null ? 'Lock in your guess first.' : null; },
      show: function (i) {
        cancel(); gRow.hidden = i !== 0; tRow.hidden = i !== 4;
        st.lo = 0; st.hi = 1; st.marks = []; st.val = 5 / 8; st.label = '5/8';
        st.ticks = i >= 1 && i <= 2 ? 8 : 0; st.truth = i === 1; st.names = i === 2;
        if (i === 1 && st.locked != null) { var off = Math.abs(st.locked - 5 / 8); steps[1] = 'The line splits into eighths, and 5/8 is five of them. ' + (off < 0.04 ? 'Your guess was very close.' : 'Your guess was off by ' + (Math.round(off * 100) / 100) + '.'); }
        draw(); if (i === 3) zoom(); if (i === 4) place();
      }
    });
  };
})();
