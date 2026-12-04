/* Pattern builder: one slider drives the figure, the table and the graph. */
(function () {
  var P = {
    arms: { count: function (n) { return 3 * n + 1; }, rule: 'dots = 3n + 1', unit: 'dots',
      draw: function (svg, n, col) {
        var cx = 150, cy = 140, s = Math.min(20, 108 / n);
        LL.svg('circle', { cx: cx, cy: cy, r: 7, fill: col }, svg);
        [-90, 30, 150].forEach(function (a, k) {
          for (var i = 1; i <= n; i++) {
            var r = a * Math.PI / 180;
            LL.svg('circle', { cx: cx + Math.cos(r) * i * s, cy: cy + Math.sin(r) * i * s, r: Math.max(3, Math.min(7, s / 2.6)), fill: col, 'fill-opacity': i === n ? 1 : .55 }, svg);
          }
        });
      } },
    matchsticks: { count: function (n) { return 3 * n + 1; }, rule: 'sticks = 3n + 1', unit: 'sticks',
      draw: function (svg, n, col) {
        var s = Math.min(48, 250 / n), x0 = 150 - n * s / 2, y0 = 140 - s / 2;
        var st = function (x1, y1, x2, y2, last) { LL.svg('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, 'stroke-width': Math.max(3, s / 9), 'stroke-linecap': 'round', 'stroke-opacity': last ? 1 : .6 }, svg); };
        st(x0, y0, x0, y0 + s, n === 1);
        for (var i = 0; i < n; i++) { var x = x0 + i * s, l = i === n - 1; st(x, y0, x + s, y0, l); st(x, y0 + s, x + s, y0 + s, l); st(x + s, y0, x + s, y0 + s, l); }
      } },
    squares: { count: function (n) { return n * n; }, rule: 'dots = n²', unit: 'dots',
      draw: function (svg, n, col) {
        var s = Math.min(26, 230 / n), x0 = 150 - (n - 1) * s / 2, y0 = 140 - (n - 1) * s / 2;
        for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) LL.svg('circle', { cx: x0 + i * s, cy: y0 + j * s, r: Math.max(2.5, s / 3.2), fill: col, 'fill-opacity': (i === n - 1 || j === n - 1) ? 1 : .5 }, svg);
      } },
    triangular: { count: function (n) { return n * (n + 1) / 2; }, rule: 'dots = n(n + 1) ÷ 2', unit: 'dots',
      draw: function (svg, n, col) {
        var s = Math.min(26, 230 / n), y0 = 140 - (n - 1) * s / 2;
        for (var r = 0; r < n; r++) for (var c = 0; c <= r; c++) LL.svg('circle', { cx: 150 - r * s / 2 + c * s, cy: y0 + r * s, r: Math.max(2.5, s / 3.2), fill: col, 'fill-opacity': r === n - 1 ? 1 : .5 }, svg);
      } }
  };
  LL.mods.pattern = function (el) {
    var type = P[el.getAttribute('data-pattern')] || P.arms;
    var max = parseInt(el.getAttribute('data-max') || '10', 10);
    var col = LL.css(el, '--c', '#d97706');
    var fig = el.querySelector('[data-fig]'), tb = el.querySelector('[data-table] tbody'), gr = el.querySelector('[data-graph]');
    var range = el.querySelector('[data-n]'), out = el.querySelector('[data-n-out]'), rule = el.querySelector('[data-rule]');
    var predIn = el.querySelector('[data-predict]'), predBtn = el.querySelector('[data-check]'), status = el.querySelector('[data-status]');
    var reveal = el.querySelector('[data-reveal]');
    range.max = max;
    function render() {
      var n = +range.value; out.textContent = n;
      while (fig.firstChild) fig.removeChild(fig.firstChild);
      fig.setAttribute('viewBox', '0 0 300 280');
      type.draw(fig, n, col);
      var t = LL.svg('text', { x: 150, y: 270, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700 }, fig);
      t.textContent = 'Stage ' + n + ': ' + type.count(n) + ' ' + type.unit;
      var rows = ''; var pts = [];
      for (var i = 1; i <= Math.max(5, n); i++) { if (i > max) break; rows += '<tr' + (i === n ? ' class="is-current"' : '') + '><td>' + i + '</td><td>' + (i <= n ? type.count(i) : '?') + '</td></tr>'; if (i <= n) pts.push([i, type.count(i)]); }
      tb.innerHTML = rows;
      LL.plot(gr, { w: 340, h: 260, points: pts, xmin: 0, xmax: max + .5, ymin: 0, ymax: type.count(max) * 1.08, xlabel: 'stage n', ylabel: type.unit, color: col, current: n - 1, line: false });
    }
    range.addEventListener('input', render);
    if (reveal) reveal.addEventListener('click', function () { rule.hidden = false; reveal.hidden = true; });
    if (predBtn) predBtn.addEventListener('click', function () {
      var target = parseInt(predBtn.getAttribute('data-stage') || '20', 10), v = parseFloat(predIn.value);
      if (isNaN(v)) { status.textContent = 'Type your prediction first.'; status.className = 'll-status'; return; }
      var ok = v === type.count(target);
      status.textContent = ok ? '✓ Spot on! Now explain WHY the rule works using the picture.' : '✗ Not quite. Look at what is added each time, then try again.';
      status.className = 'll-status ' + (ok ? 'is-good' : 'is-bad');
      if (ok && window.celebrate) window.celebrate('🎉 Rule found!');
    });
    render();
  };
})();
