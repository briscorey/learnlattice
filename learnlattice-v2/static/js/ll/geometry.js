/* Tear, slide and unroll: angle sum of a triangle, polygons, and the circumference of a circle. */
(function () {
  var D = Math.PI / 180;
  LL.mods.geometry = function (el) {
    var svg = el.querySelector('[data-svg]'), poly = el.querySelector('[data-poly]');
    var COL = [LL.css(el, '--copper', '#1F6FB2'), LL.css(el, '--chlorophyll', '#2E7A4C'), LL.css(el, '--phenol', '#C0186A')], iod = LL.css(el, '--iodine', '#A0550C');
    var V = [[150, 240], [470, 240], [300, 60]], st = { view: 'tri', tear: 0, n: 5, roll: 0, drag: true }, cancel = function () {}, dragI = -1;
    function ang(p, q) { return Math.atan2(p[1] - q[1], q[0] - p[0]); } /* math angle (y up) from p towards q */
    function wedges() {
      var w = V.map(function (v, i) {
        var a1 = ang(v, V[(i + 1) % 3]), a2 = ang(v, V[(i + 2) % 3]), d = a2 - a1;
        while (d <= -Math.PI) d += 2 * Math.PI; while (d > Math.PI) d -= 2 * Math.PI;
        var start = d > 0 ? a1 : a2, size = Math.abs(d);
        return { v: v, start: start, size: size, deg: Math.round(size / D) };
      });
      w[2].deg = 180 - w[0].deg - w[1].deg; /* rounded labels still add to exactly 180 */
      return w;
    }
    function sector(g, c, r, a0, a1, col) {
      var p0 = [c[0] + r * Math.cos(a0), c[1] - r * Math.sin(a0)], p1 = [c[0] + r * Math.cos(a1), c[1] - r * Math.sin(a1)];
      LL.svg('path', { d: 'M' + c[0] + ' ' + c[1] + ' L' + p0[0] + ' ' + p0[1] + ' A' + r + ' ' + r + ' 0 ' + (a1 - a0 > Math.PI ? 1 : 0) + ' 0 ' + p1[0] + ' ' + p1[1] + ' Z', fill: col, 'fill-opacity': .35, stroke: col, 'stroke-width': 2 }, g);
    }
    function draw() {
      LL.clear(svg); var g = LL.ink(svg);
      if (st.view === 'tri') {
        var w = wedges(), P = [320, 262], t = st.tear;
        var targets = [Math.PI - w[0].size, 0, w[1].size]; /* corner 0 on the left of the line, corner 1 on the right, corner 2 fills the middle */
        LL.svg('path', { d: 'M' + V.map(function (p) { return p.join(' '); }).join(' L') + ' Z', fill: 'none', 'stroke-opacity': t ? .3 : 1 }, g);
        if (t) LL.svg('line', { x1: 160, y1: P[1], x2: 480, y2: P[1], 'stroke-width': 2 }, g);
        w.forEach(function (o, i) {
          var c = [o.v[0] + (P[0] - o.v[0]) * t, o.v[1] + (P[1] - o.v[1]) * t], rot = (targets[i] - o.start) * t;
          sector(svg, c, 34, o.start + rot, o.start + rot + o.size, COL[i]);
          if (!t) LL.text(svg, o.v[0] + 46 * Math.cos(o.start + o.size / 2), o.v[1] - 46 * Math.sin(o.start + o.size / 2) + 5, o.deg + '°', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700, fill: COL[i] });
        });
        if (st.drag && !t) V.forEach(function (p) { LL.svg('circle', { cx: p[0], cy: p[1], r: 9, fill: '#FFE45C', stroke: 'currentColor', 'stroke-width': 2 }, svg); });
        var sum = w.reduce(function (s, o) { return s + o.deg; }, 0);
        LL.text(svg, 20, 30, w.map(function (o) { return o.deg + '°'; }).join(' + ') + ' = ' + (t === 1 ? 180 : sum) + '°', { 'font-size': 18, 'font-weight': 700, fill: 'currentColor' });
        if (t === 1) LL.text(svg, 320, 296, 'a straight line: 180°', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: iod });
      }
      if (st.view === 'poly') {
        var n = st.n, cx = 320, cy = 160, R = 110, pts = [];
        for (var k = 0; k < n; k++) pts.push([cx + R * Math.cos(-Math.PI / 2 + 2 * Math.PI * k / n), cy + R * Math.sin(-Math.PI / 2 + 2 * Math.PI * k / n)]);
        for (var j = 1; j < n - 1; j++) LL.svg('path', { d: 'M' + pts[0].join(' ') + ' L' + pts[j].join(' ') + ' L' + pts[j + 1].join(' ') + ' Z', fill: COL[j % 3], 'fill-opacity': .25, stroke: COL[j % 3], 'stroke-width': 1.6 }, g);
        LL.svg('path', { d: 'M' + pts.map(function (p) { return p.join(' '); }).join(' L') + ' Z', fill: 'none' }, g);
        LL.text(svg, 20, 30, n + ' sides → ' + (n - 2) + ' triangles → (' + n + ' − 2) × 180° = ' + (n - 2) * 180 + '°', { 'font-size': 18, 'font-weight': 700, fill: 'currentColor' });
      }
      if (st.view === 'circle') {
        var r = 30, d = 2 * r, x0 = 60, base = 230, x = x0 + Math.PI * d * st.roll, a = -2 * Math.PI * st.roll;
        LL.svg('line', { x1: 40, y1: base, x2: 600, y2: base }, g);
        for (var m = 0; m <= 4; m++) { LL.svg('line', { x1: x0 + m * d, y1: base + 8, x2: x0 + m * d, y2: base + 20, 'stroke-width': 1.6 }, g); LL.text(svg, x0 + m * d, base + 38, m + 'd', { 'text-anchor': 'middle', 'font-size': 13, fill: 'currentColor' }); }
        LL.svg('line', { x1: x0, y1: base, x2: x, y2: base, stroke: COL[2], 'stroke-width': 5 }, svg);
        LL.svg('circle', { cx: x, cy: base - r, r: r, fill: COL[0], 'fill-opacity': .15, stroke: 'currentColor', 'stroke-width': 2.4 }, svg);
        LL.svg('line', { x1: x - r * Math.cos(a), y1: base - r + r * Math.sin(a), x2: x + r * Math.cos(a), y2: base - r - r * Math.sin(a), stroke: COL[0], 'stroke-width': 2 }, svg);
        LL.svg('circle', { cx: x + r * Math.sin(a), cy: base - r + r * Math.cos(a), r: 5, fill: COL[2], stroke: 'none' }, svg);
        LL.text(svg, 20, 30, 'one full turn = ' + (st.roll === 1 ? '3.14' : (Math.PI * st.roll).toFixed(2)) + ' diameters', { 'font-size': 18, 'font-weight': 700, fill: 'currentColor' });
        if (st.roll === 1) LL.text(svg, x0 + Math.PI * d / 2, base - 80, 'π ≈ 3.14', { 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: COL[2] });
      }
    }
    function toSvg(e) { var r = svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 640, (e.clientY - r.top) / r.height * 300]; }
    svg.style.touchAction = 'none';
    svg.addEventListener('pointerdown', function (e) {
      if (st.view !== 'tri' || st.tear || !st.drag) return; var p = toSvg(e);
      dragI = V.findIndex(function (v) { return Math.hypot(v[0] - p[0], v[1] - p[1]) < 24; });
      if (dragI > -1) svg.setPointerCapture(e.pointerId);
    });
    svg.addEventListener('pointermove', function (e) { if (dragI < 0) return; var p = toSvg(e); V[dragI] = [Math.max(30, Math.min(610, p[0])), Math.max(40, Math.min(250, p[1]))]; draw(); });
    svg.addEventListener('pointerup', function () { dragI = -1; });
    svg.setAttribute('tabindex', '0');
    svg.addEventListener('keydown', function (e) { /* keyboard: move the top corner */
      var d = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[e.key];
      if (!d || st.view !== 'tri' || st.tear || !st.drag) return; e.preventDefault(); e.stopPropagation();
      V[2] = [Math.max(30, Math.min(610, V[2][0] + d[0])), Math.max(40, Math.min(220, V[2][1] + d[1]))]; draw();
    });
    poly.querySelectorAll('[data-n]').forEach(function (b) { b.addEventListener('click', function () { st.n = +b.getAttribute('data-n'); poly.querySelectorAll('[data-n]').forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); }); draw(); }); });
    var pred = LL.predict(el, function () { if (player.i === 0) player.go(1); });
    var steps = [
      'A triangle with its corners marked. Drag any corner (or use the arrow keys) to change its shape. Predict: if you tear off the three corners, will they make a straight line?',
      'Tear off the corners and slide them together: they fit exactly on a straight line, 180°.',
      'Now drag the corners to make any triangle you like. The three angles always add up to 180°.',
      'A polygon splits into triangles from one corner: n sides make n − 2 triangles. Choose a polygon.',
      'Roll a circle along a line for one full turn: it covers just over 3 diameters. That number is π.'
    ];
    var player = LL.player(el, {
      steps: steps,
      gate: function (k) { return k > 0 && pred.choice === null ? 'Make your prediction first (or skip it).' : null; },
      show: function (i) {
        cancel(); poly.hidden = i !== 3; st.view = i <= 2 ? 'tri' : i === 3 ? 'poly' : 'circle'; st.drag = i !== 1;
        if (i === 1 && pred.choice && pred.choice !== 'skip') steps[1] = (pred.choice === 'always' ? 'Right: ' : 'They always do: ') + 'tear off the corners and slide them together, and they fit exactly on a straight line, 180°.';
        if (i === 1) { st.tear = 0; cancel = LL.tween(1800, function (t) { st.tear = t; draw(); }, function () { st.tear = 1; draw(); }); return; }
        st.tear = 0;
        if (i === 4) { st.roll = 0; cancel = LL.tween(2400, function (t) { st.roll = t; draw(); }, function () { st.roll = 1; draw(); }); return; }
        draw();
      }
    });
  };
})();
