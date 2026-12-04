/* Live graph: paste or type data, plot it, add a line of best fit, spot anomalies. */
(function () {
  LL.mods.graph = function (el) {
    var ta = el.querySelector('textarea'), svg = el.querySelector('[data-graph]'), tb = el.querySelector('[data-table]');
    var fitBtn = el.querySelector('[data-fit]'), anBtn = el.querySelector('[data-anom]'), status = el.querySelector('[data-status]');
    var col = LL.css(el, '--c', '#0284c7'), bad = LL.css(el, '--ll-bad', '#e11d48');
    var state = { fit: false, anom: false };
    function parse() {
      var lines = ta.value.trim().split(/\n+/), head = ['x', 'y'], pts = [];
      lines.forEach(function (l, i) {
        var p = l.split(/[,\t;]+/).map(function (s) { return s.trim(); });
        if (p.length < 2) return;
        var a = parseFloat(p[0]), b = parseFloat(p[1]);
        if (isNaN(a) || isNaN(b)) { if (i === 0) head = p; return; }
        pts.push([a, b]);
      });
      return { head: head, pts: pts };
    }
    function draw() {
      var d = parse(), f = d.pts.length > 1 ? LL.fit(d.pts) : null, an = [];
      if (state.anom && d.pts.length > 3) {
        /* 1) points far from the line fitted WITHOUT them; 2) local spikes against the neighbours' trend (works for curves too), removed one at a time */
        d.pts.forEach(function (p, i) {
          var g = LL.fit(d.pts.filter(function (_, j) { return j !== i; }));
          if (g.sd > 0 && Math.abs(p[1] - (g.m * p[0] + g.c)) > Math.max(3 * g.sd, 0.05 * Math.abs(g.m * p[0] + g.c))) an.push(i);
        });
        var ys = d.pts.map(function (p) { return p[1]; }), range = Math.max.apply(null, ys) - Math.min.apply(null, ys) || 1;
        var keep = d.pts.map(function (p, i) { return i; }).sort(function (u, v) { return d.pts[u][0] - d.pts[v][0]; });
        for (var k = 0; k < Math.floor(d.pts.length / 4); k++) {
          var worst = -1, wd = 0;
          for (var q = 1; q < keep.length - 1; q++) {
            var L = d.pts[keep[q - 1]], P = d.pts[keep[q]], R = d.pts[keep[q + 1]];
            if (R[0] === L[0]) continue;
            var dev = Math.abs(P[1] - (L[1] + (R[1] - L[1]) * (P[0] - L[0]) / (R[0] - L[0])));
            if (dev > wd) { wd = dev; worst = q; }
          }
          if (worst < 0 || wd < 0.2 * range) break;
          if (an.indexOf(keep[worst]) < 0) an.push(keep[worst]);
          keep.splice(worst, 1);
        }
      }
      LL.plot(svg, { points: d.pts, xlabel: d.head[0], ylabel: d.head[1], color: col, bad: bad, fit: state.fit ? f : null, anomalies: an });
      var rows = '<tr><th>' + d.head[0] + '</th><th>' + d.head[1] + '</th></tr>';
      d.pts.forEach(function (p, i) { rows += '<tr' + (an.indexOf(i) > -1 ? ' class="is-anomaly"' : '') + '><td>' + p[0] + '</td><td>' + p[1] + '</td></tr>'; });
      tb.innerHTML = rows;
      var msg = d.pts.length + ' points plotted.';
      if (state.fit && f) msg += ' Line of best fit: ' + d.head[1] + ' ≈ ' + f.m.toFixed(2) + ' × ' + d.head[0] + (f.c >= 0 ? ' + ' : ' − ') + Math.abs(f.c).toFixed(2) + ' (R² = ' + f.r2.toFixed(2) + ').';
      if (state.anom) msg += an.length ? ' ⚠ ' + an.length + ' possible anomal' + (an.length > 1 ? 'ies' : 'y') + ' (ringed in red): check or repeat that trial.' : ' No clear anomalies.';
      status.textContent = msg;
    }
    ta.addEventListener('input', draw);
    fitBtn.addEventListener('click', function () { state.fit = !state.fit; fitBtn.setAttribute('aria-pressed', state.fit); draw(); });
    anBtn.addEventListener('click', function () { state.anom = !state.anom; anBtn.setAttribute('aria-pressed', state.anom); draw(); });
    draw();
  };
})();
