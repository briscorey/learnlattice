/* The scale factor stretcher: lengths x k, areas x k², volumes x k³; same area, different perimeter. */
(function () {
  LL.mods.scaling = function (el) {
    var svg = el.querySelector('[data-svg]'), kIn = el.querySelector('[data-k]'), arr = el.querySelector('[data-arr]');
    var grn = LL.css(el, '--chlorophyll', '#2E7A4C'), cop = LL.css(el, '--copper', '#1F6FB2'), iod = LL.css(el, '--iodine', '#A0550C'), pink = LL.css(el, '--phenol', '#C0186A');
    var st = { k: 1, view: 'square', shape: '3x4' }, cancel = function () {};
    function cube(g, x, y, s, fill) { /* isometric unit cube with its front-bottom-left corner at x,y */
      var d = s * 0.5;
      LL.svg('path', { d: 'M' + x + ' ' + y + ' h' + s + ' v' + (-s) + ' h' + (-s) + ' Z', fill: fill, 'fill-opacity': .35 }, g);
      LL.svg('path', { d: 'M' + x + ' ' + (y - s) + ' l' + d + ' ' + (-d) + ' h' + s + ' l' + (-d) + ' ' + d + ' Z', fill: fill, 'fill-opacity': .2 }, g);
      LL.svg('path', { d: 'M' + (x + s) + ' ' + y + ' l' + d + ' ' + (-d) + ' v' + (-s) + ' l' + (-d) + ' ' + d + ' Z', fill: fill, 'fill-opacity': .5 }, g);
    }
    function draw() {
      LL.clear(svg); var g = LL.ink(svg), k = st.k;
      if (st.view === 'square') {
        var u = 40, x0 = 40, y0 = 260;
        LL.svg('rect', { x: x0, y: y0 - u, width: u, height: u, fill: grn, 'fill-opacity': .3 }, g);
        LL.text(svg, x0 + u / 2, y0 + 22, 'k = 1', { 'text-anchor': 'middle', 'font-size': 14, fill: 'currentColor' });
        var s = 52, x1 = 140, kk = Math.round(k);
        for (var i = 0; i < kk; i++) for (var j = 0; j < kk; j++) LL.svg('rect', { x: x1 + i * s * k / kk, y: y0 - (j + 1) * s * k / kk, width: s * k / kk, height: s * k / kk, fill: grn, 'fill-opacity': .3, 'stroke-width': 1.6 }, g);
        LL.text(svg, x1 + s * k / 2, y0 + 22, 'k = ' + (Math.round(k * 10) / 10), { 'text-anchor': 'middle', 'font-size': 14, fill: 'currentColor' });
        LL.text(svg, 620, 60, 'side: × ' + (Math.round(k * 10) / 10), { 'text-anchor': 'end', 'font-size': 18, 'font-weight': 700, fill: cop });
        LL.text(svg, 620, 90, 'perimeter: × ' + (Math.round(k * 10) / 10), { 'text-anchor': 'end', 'font-size': 18, 'font-weight': 700, fill: cop });
        LL.text(svg, 620, 120, 'area: × ' + (Math.round(k * k * 10) / 10) + ' (k²)', { 'text-anchor': 'end', 'font-size': 18, 'font-weight': 700, fill: grn });
      }
      if (st.view === 'cube') {
        var c = 38, kc = Math.round(k);
        cube(g, 60, 240, c, cop); LL.text(svg, 78, 268, 'k = 1', { 'text-anchor': 'middle', 'font-size': 14, fill: 'currentColor' });
        var X = 210, Y = 262, sc = c;
        for (var z = kc - 1; z >= 0; z--) for (var yy = 0; yy < kc; yy++) for (var xx = 0; xx < kc; xx++) cube(g, X + xx * sc + z * sc * 0.5, Y - yy * sc - z * sc * 0.5, sc, iod);
        LL.text(svg, 620, 60, 'side: × ' + kc, { 'text-anchor': 'end', 'font-size': 18, 'font-weight': 700, fill: cop });
        LL.text(svg, 620, 90, 'surface area: × ' + kc * kc + ' (k²)', { 'text-anchor': 'end', 'font-size': 18, 'font-weight': 700, fill: grn });
        LL.text(svg, 620, 120, 'volume: × ' + kc * kc * kc + ' (k³)', { 'text-anchor': 'end', 'font-size': 18, 'font-weight': 700, fill: iod });
        LL.text(svg, 620, 150, kc * kc * kc + (kc === 1 ? ' small cube' : ' small cubes'), { 'text-anchor': 'end', 'font-size': 22, 'font-weight': 700, fill: pink });
      }
      if (st.view === 'table') {
        var rows = [['k', 'length', 'area', 'volume']].concat([1, 2, 3, 4].map(function (n) { return [n, '× ' + n, '× ' + n * n, '× ' + n * n * n]; }));
        rows.forEach(function (r, i) { r.forEach(function (cell, j) { LL.text(svg, 120 + j * 130, 50 + i * 44, cell, { 'text-anchor': 'middle', 'font-size': i ? 20 : 16, 'font-weight': 700, fill: [ 'currentColor', cop, grn, iod ][j] }); }); });
        LL.svg('line', { x1: 60, y1: 62, x2: 580, y2: 62 }, g);
      }
      if (st.view === 'tiles') {
        var dims = st.shape.split('x').map(Number), tw = 34, cols = dims[1], rws = dims[0], ox = 320 - cols * tw / 2, oy = 150 - rws * tw / 2;
        for (var a = 0; a < rws; a++) for (var b = 0; b < cols; b++) LL.svg('rect', { x: ox + b * tw, y: oy + a * tw, width: tw, height: tw, fill: '#FFE45C', 'fill-opacity': .8, 'stroke-width': 1.4 }, g);
        LL.svg('rect', { x: ox, y: oy, width: cols * tw, height: rws * tw, fill: 'none', stroke: pink, 'stroke-width': 3.5 }, g);
        LL.text(svg, 320, 270, 'area 12, perimeter ' + 2 * (rws + cols), { 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 700, fill: pink });
      }
    }
    function animateK(to) { cancel(); var from = st.k; cancel = LL.tween(Math.abs(to - from) * 700, function (t) { st.k = from + (to - from) * t; draw(); }, function () { st.k = to; draw(); }); }
    kIn.addEventListener('input', function () { cancel(); st.k = +kIn.value; el.querySelector('[data-val]').textContent = kIn.value; draw(); });
    arr.querySelectorAll('[data-shape]').forEach(function (b) { b.addEventListener('click', function () { st.shape = b.getAttribute('data-shape'); arr.querySelectorAll('[data-shape]').forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); }); draw(); }); });
    var pred = LL.predict(el, function () { if (player.i === 1) player.go(2); });
    var steps = [
      'Scale a square by k = 2: each side doubles, but the area becomes 4 squares. Then k = 3 gives 9.',
      'Predict: double every side of a cube. How many small cubes fit inside?',
      'Doubling the sides of a cube fits 8 small cubes inside: 2 × 2 × 2. Volume grows by k³.',
      'The pattern: lengths grow by k, areas by k², volumes by k³.',
      'Same area is not the same perimeter. Twelve tiles, three rectangles: tap each one.'
    ];
    var player = LL.player(el, {
      steps: steps,
      gate: function (k) { return k > 1 && pred.choice === null ? 'Make your prediction first (or skip it).' : null; },
      show: function (i) {
        cancel(); arr.hidden = i !== 4; kIn.disabled = !(i === 0 || i === 2);
        if (i === 2 && pred.choice && pred.choice !== 'skip') steps[2] = (pred.choice === '8' ? 'Right: ' : 'Not ' + pred.choice + ': ') + 'doubling the sides of a cube fits 8 small cubes inside, 2 × 2 × 2. Volume grows by k³.';
        st.view = ['square', 'cube', 'cube', 'table', 'tiles'][i];
        if (i === 0) { st.k = 1; draw(); animateK(3); kIn.value = 3; }
        if (i === 1) { st.k = 1; draw(); }
        if (i === 2) { st.k = 2; kIn.value = 2; draw(); }
        if (i === 3 || i === 4) draw();
      }
    });
  };
})();
