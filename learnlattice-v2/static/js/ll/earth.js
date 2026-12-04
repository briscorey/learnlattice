/* The deep time scrubber: continents drift from Pangaea to today (simplified), plate boundaries, the rock cycle. */
(function () {
  function P(lon, lat) { return [(lon + 180) * 640 / 360, (90 - lat) * 300 / 180]; }
  var C = {
    'N America': { c: 'copper', pts: [[-165, 65], [-140, 70], [-95, 72], [-75, 62], [-60, 50], [-80, 25], [-97, 18], [-105, 22], [-118, 33], [-125, 48], [-150, 60]], pose: [95, 30, -28] },
    'S America': { c: 'chlorophyll', pts: [[-80, 10], [-62, 10], [-50, 0], [-35, -6], [-40, -22], [-55, -35], [-68, -55], [-73, -40], [-71, -18], [-80, -5]], pose: [62, -8, -32] },
    'Africa': { c: 'iodine', pts: [[-17, 21], [-5, 36], [10, 37], [33, 31], [43, 12], [51, 11], [40, -15], [32, -29], [20, -35], [13, -20], [9, 0], [-8, 5], [-17, 14]], pose: [0, 8, 0] },
    'Eurasia': { c: 'phenol', pts: [[-10, 36], [-9, 44], [-5, 58], [10, 63], [30, 70], [70, 73], [110, 77], [150, 70], [178, 66], [160, 58], [142, 48], [122, 30], [108, 18], [98, 8], [90, 22], [72, 22], [58, 25], [48, 30], [35, 36], [26, 40], [10, 44], [3, 43]], pose: [-12, 22, 8] },
    'India': { c: 'iodine', pts: [[68, 24], [88, 22], [80, 8], [77, 8], [72, 18]], pose: [-62, 72, 0] },
    'Australia': { c: 'chlorophyll', pts: [[114, -22], [130, -12], [142, -11], [153, -27], [146, -39], [135, -35], [115, -34]], pose: [-150, -28, 20] },
    'Antarctica': { c: 'copper', pts: [[-40, -66], [20, -68], [80, -66], [110, -70], [90, -82], [20, -86], [-40, -80]], pose: [-10, -60, 0] }
  };
  var RIDGE = [[-20, 70], [-30, 50], [-42, 30], [-38, 10], [-20, 0], [-13, -20], [-15, -40], [-5, -55]];
  var RING = [[[-150, 58], [-125, 48], [-110, 22], [-82, 2], [-75, -20], [-74, -45]], [[155, 55], [142, 40], [130, 22], [122, 0], [150, -8], [176, -38]]];
  LL.mods.earth = function (el) {
    var svg = el.querySelector('[data-svg]'), tRow = el.querySelector('[data-time-row]'), tIn = el.querySelector('[data-time]');
    var col = function (n) { return LL.css(el, '--' + n, '#1F6FB2'); }, pink = col('phenol');
    var st = { ma: 0, coast: false, plates: false, view: 'map', ph: 0 }, cancel = function () {}, raf = null;
    function shape(name, t) {
      var o = C[name], pts = o.pts.map(function (q) { return P(q[0], q[1]); });
      var cx = pts.reduce(function (s, p) { return s + p[0]; }, 0) / pts.length, cy = pts.reduce(function (s, p) { return s + p[1]; }, 0) / pts.length;
      var dx = o.pose[0] * t, dy = o.pose[1] * t, a = o.pose[2] * t * Math.PI / 180;
      return pts.map(function (p) { var x = p[0] - cx, y = p[1] - cy; return [cx + dx + x * Math.cos(a) - y * Math.sin(a), cy + dy + x * Math.sin(a) + y * Math.cos(a)]; });
    }
    function line(pts, attrs) { LL.svg('path', Object.assign({ d: pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(''), fill: 'none' }, attrs), svg); }
    function drawMap() {
      var t = st.ma / 250;
      LL.svg('rect', { x: 0, y: 0, width: 640, height: 300, fill: col('copper'), 'fill-opacity': .06, stroke: 'none' }, svg);
      Object.keys(C).forEach(function (n) {
        var s = shape(n, t); line(s.concat([s[0]]), { fill: col(C[n].c), 'fill-opacity': .3, stroke: 'currentColor', 'stroke-width': 1.6, 'stroke-linejoin': 'round' });
        if (n !== 'India') { var cx = s.reduce(function (a, p) { return a + p[0]; }, 0) / s.length, cy = s.reduce(function (a, p) { return a + p[1]; }, 0) / s.length; LL.text(svg, cx, cy + 4, n, { 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: 'currentColor' }); }
      });
      if (st.coast) {
        var af = shape('Africa', t), sa = shape('S America', t);
        line([af[8], af[9], af[10], af[11], af[12], af[0]], { stroke: pink, 'stroke-width': 4 });
        line([sa[1], sa[2], sa[3], sa[4], sa[5]], { stroke: pink, 'stroke-width': 4 });
      }
      if (st.plates && st.ma === 0) {
        [RIDGE].concat(RING).forEach(function (r, k) {
          var pts = r.map(function (q) { return P(q[0], q[1]); }); line(pts, { stroke: pink, 'stroke-width': 2.4, 'stroke-dasharray': k ? '0' : '7 4' });
          pts.forEach(function (p, i) { if (i) for (var j = 0; j < 3; j++) { var u = (j + 0.5) / 3, x = pts[i - 1][0] + (p[0] - pts[i - 1][0]) * u, y = pts[i - 1][1] + (p[1] - pts[i - 1][1]) * u; LL.svg('circle', { cx: x + ((i * 7 + j * 13) % 9) - 4, cy: y + ((i * 11 + j * 5) % 9) - 4, r: 3, fill: k ? col('iodine') : pink, stroke: 'none' }, svg); } });
        });
        LL.text(svg, 12, 292, 'dots: earthquakes and volcanoes   lines: plate boundaries', { 'font-size': 12, 'font-weight': 700, fill: 'currentColor' });
      }
      LL.text(svg, 628, 20, st.ma === 0 ? 'today' : Math.round(st.ma) + ' million years ago', { 'text-anchor': 'end', 'font-size': 16, 'font-weight': 700, fill: 'currentColor' });
      if (st.ma >= 240) LL.text(svg, 628, 40, 'Pangaea', { 'text-anchor': 'end', 'font-size': 15, 'font-weight': 700, fill: pink });
    }
    function drawCycle() {
      var cx = 320, cy = 150, R = 105, nodes = [['igneous rock', -90, 'phenol'], ['sediment', 0, 'iodine'], ['sedimentary rock', 90, 'chlorophyll'], ['metamorphic rock', 180, 'copper']];
      var how = [['weathering and erosion', -45], ['layers pressed together', 45], ['heat and pressure', 135], ['melting, then cooling', 225]];
      LL.svg('circle', { cx: cx, cy: cy, r: R, fill: 'none', stroke: 'currentColor', 'stroke-dasharray': '5 4', 'stroke-width': 1.4 }, svg);
      nodes.forEach(function (n) { var a = n[1] * Math.PI / 180, x = cx + R * Math.cos(a), y = cy + R * Math.sin(a); LL.svg('circle', { cx: x, cy: y, r: 11, fill: col(n[2]), 'fill-opacity': .4, stroke: col(n[2]), 'stroke-width': 2 }, svg); LL.text(svg, x + (n[1] === 0 ? 18 : n[1] === 180 ? -18 : 0), y + (n[1] === -90 ? -18 : n[1] === 90 ? 30 : 5), n[0], { 'text-anchor': n[1] === 0 ? 'start' : n[1] === 180 ? 'end' : 'middle', 'font-size': 15, 'font-weight': 700, fill: col(n[2]) }); });
      how.forEach(function (h) { var a = h[1] * Math.PI / 180, x = cx + (R + 14) * Math.cos(a), y = cy + (R + 14) * Math.sin(a); LL.text(svg, x + (Math.cos(a) > 0 ? 6 : -6), y + 4, h[0], { 'text-anchor': Math.cos(a) > 0 ? 'start' : 'end', 'font-size': 12, fill: 'currentColor' }); });
      var a2 = -Math.PI / 2 + st.ph * 2 * Math.PI; LL.svg('circle', { cx: cx + R * Math.cos(a2), cy: cy + R * Math.sin(a2), r: 6, fill: 'currentColor' }, svg);
      LL.text(svg, cx, cy + 4, 'follow one grain', { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: 'currentColor' });
    }
    function draw() { LL.clear(svg); if (st.view === 'map') drawMap(); else drawCycle(); }
    function loop() { if (st.view !== 'cycle' || LL.reducedMotion) return; st.ph = (st.ph + 0.0025) % 1; draw(); raf = requestAnimationFrame(loop); }
    function to(ma, dur) { cancel(); var f = st.ma; cancel = LL.tween(dur, function (t) { st.ma = f + (ma - f) * t; tIn.value = Math.round(st.ma); el.querySelector('[data-val]').textContent = Math.round(st.ma); draw(); }); }
    tIn.addEventListener('input', function () { cancel(); st.ma = +tIn.value; el.querySelector('[data-val]').textContent = tIn.value; draw(); });
    var pred = LL.predict(el, function () { if (player.i === 0) player.go(1); });
    var steps = [
      'Today’s continents (a simplified sketch). Predict: do the coastlines of Africa and South America fit together?',
      'Look at the two highlighted coastlines: South America’s bulge matches the curve of west Africa.',
      'Scrub back 250 million years: the continents join into one supercontinent, Pangaea.',
      'The plates move apart a few centimetres a year, about as fast as your fingernails grow. Over millions of years that opened the Atlantic. Drag the time slider.',
      'Today: earthquakes and volcanoes cluster along the plate boundaries, not at random.',
      'Rocks change too. Follow one grain round the rock cycle.'
    ];
    var player = LL.player(el, {
      steps: steps,
      gate: function (k) { return k > 0 && pred.choice === null ? 'Make your prediction first (or skip it).' : null; },
      show: function (i) {
        cancel(); cancelAnimationFrame(raf); tRow.hidden = i !== 3; st.view = i === 5 ? 'cycle' : 'map'; st.coast = i === 1 || i === 2; st.plates = i === 4;
        if (i === 1 && pred.choice && pred.choice !== 'skip') steps[1] = (pred.choice === 'yes' ? 'Right: ' : 'They do: ') + 'look at the two highlighted coastlines. South America’s bulge matches the curve of west Africa.';
        if (i <= 1) { st.ma = 0; draw(); }
        if (i === 2) to(250, 3000);
        if (i === 3) { st.ma = 250; to(100, 2200); }
        if (i === 4) { st.ma = 0; draw(); }
        if (i === 5) { draw(); loop(); }
      }
    });
  };
})();
