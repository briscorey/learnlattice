/* Ray box: light travels in straight lines; reflection (angle in = angle out); refraction into glass (bends towards the normal); a convex lens brings parallel rays to a focus. */
(function () {
  LL.mods.rays = function (el) {
    var svg = el.querySelector('[data-svg]'), run = el.querySelector('[data-run]'), angIn = el.querySelector('[data-ang]'), tabs = el.querySelectorAll('[data-scene]');
    var C = LL.css(el, '--copper', '#1F6FB2'), G = LL.css(el, '--chlorophyll', '#2E7A4C'), I = LL.css(el, '--iodine', '#A0550C'), P = LL.css(el, '--phenol', '#C0186A'), Y = LL.css(el, '--highlighter', '#FFE14D');
    var RAY = '#E8452C';
    var st = { scene: 'mirror', ang: 30, prog: 1, arcs: true }, cancel = function () {};
    function rad(d) { return d * Math.PI / 180; }
    function ray(pts, col, w) {
      var len = 0; for (var i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      var pl = LL.svg('polyline', { points: pts.map(function (p) { return p.join(','); }).join(' '), fill: 'none', stroke: col || RAY, 'stroke-width': w || 3.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-dasharray': len, 'stroke-dashoffset': len * (1 - st.prog) }, svg);
      /* arrowheads at the middle of each segment that has been drawn */
      var done = len * st.prog, acc = 0;
      for (i = 1; i < pts.length; i++) { var a = pts[i - 1], b = pts[i], sl = Math.hypot(b[0] - a[0], b[1] - a[1]); if (acc + sl / 2 < done) { var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, an = Math.atan2(b[1] - a[1], b[0] - a[0]);
        LL.svg('path', { d: 'M' + (mx + 8 * Math.cos(an)) + ' ' + (my + 8 * Math.sin(an)) + ' L' + (mx - 6 * Math.cos(an - .6)) + ' ' + (my - 6 * Math.sin(an - .6)) + ' L' + (mx - 6 * Math.cos(an + .6)) + ' ' + (my - 6 * Math.sin(an + .6)) + ' Z', fill: col || RAY }, svg); } acc += sl; }
      return pl;
    }
    function normal(x, y, h) { LL.svg('line', { x1: x, y1: y - h, x2: x, y2: y + h, stroke: 'currentColor', 'stroke-width': 1.4, 'stroke-dasharray': '5 4' }, svg); }
    function arc(x, y, r, a0, a1, col, label, lx, ly) { /* angles in degrees measured from straight up, clockwise */
      var p0 = [x + r * Math.sin(rad(a0)), y - r * Math.cos(rad(a0))], p1 = [x + r * Math.sin(rad(a1)), y - r * Math.cos(rad(a1))];
      LL.svg('path', { d: 'M' + p0.join(' ') + ' A' + r + ' ' + r + ' 0 0 ' + (a1 > a0 ? 1 : 0) + ' ' + p1.join(' '), fill: 'none', stroke: col, 'stroke-width': 2.4 }, svg);
      LL.text(svg, lx, ly, label, { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: col });
    }
    function mirror() {
      var x = 320, y = 240, L = 200, a = st.ang;
      LL.svg('rect', { x: 170, y: y, width: 300, height: 10, fill: C, 'fill-opacity': .5 }, svg);
      for (var h = 175; h < 470; h += 14) LL.svg('line', { x1: h, y1: y + 10, x2: h - 8, y2: y + 20, stroke: 'currentColor', 'stroke-width': 1.2 }, svg);
      LL.text(svg, 480, y + 8, 'mirror', { 'font-size': 13, 'font-weight': 700, fill: 'currentColor' });
      normal(x, y - 100, 100); LL.text(svg, x, 22, 'normal', { 'text-anchor': 'middle', 'font-size': 12, fill: 'currentColor' });
      LL.svg('rect', { x: x - L * Math.sin(rad(a)) - 26, y: y - L * Math.cos(rad(a)) - 12, width: 30, height: 22, rx: 3, fill: 'currentColor', transform: 'rotate(' + (90 - a) + ' ' + (x - L * Math.sin(rad(a))) + ' ' + (y - L * Math.cos(rad(a))) + ')' }, svg);
      ray([[x - L * Math.sin(rad(a)), y - L * Math.cos(rad(a))], [x, y], [x + L * Math.sin(rad(a)), y - L * Math.cos(rad(a))]]);
      if (st.arcs && st.prog > .99) { arc(x, y, 60, -a, 0, I, Math.round(a) + '°', x - 34 * Math.sin(rad(a / 2)) - 12, y - 78 * Math.cos(rad(a / 2))); arc(x, y, 60, 0, a, G, Math.round(a) + '°', x + 34 * Math.sin(rad(a / 2)) + 12, y - 78 * Math.cos(rad(a / 2)));
        LL.text(svg, 620, 50, 'angle in = angle out', { 'text-anchor': 'end', 'font-size': 15, 'font-weight': 700, fill: 'currentColor' }); }
    }
    function glass() {
      var top = 130, bot = 226, x = 280, a = st.ang, n = 1.5, phi = Math.asin(Math.sin(rad(a)) / n), x2 = x + (bot - top) * Math.tan(phi), L = 150;
      LL.svg('rect', { x: 90, y: top, width: 470, height: bot - top, fill: C, 'fill-opacity': .18, stroke: C, 'stroke-width': 2 }, svg);
      LL.text(svg, 552, top + 22, 'glass', { 'text-anchor': 'end', 'font-size': 13, 'font-weight': 700, fill: C }); LL.text(svg, 552, top - 10, 'air', { 'text-anchor': 'end', 'font-size': 13, fill: 'currentColor' });
      normal(x, top, 70); normal(x2, bot, 60);
      var start = [x - L * Math.sin(rad(a)), top - L * Math.cos(rad(a))], end = [x2 + 120 * Math.sin(rad(a)), bot + 120 * Math.cos(rad(a))];
      ray([start, [x, top], [x2, bot], end]);
      if (st.straight) { var sx = x + (bot - top) * Math.tan(rad(a)); LL.svg('line', { x1: x, y1: top, x2: sx, y2: bot, stroke: RAY, 'stroke-width': 1.6, 'stroke-dasharray': '4 4', opacity: .6 }, svg); LL.text(svg, sx + 6, bot - 6, 'if it did not bend', { 'font-size': 11, fill: RAY }); }
      if (st.arcs && st.prog > .99 && a > 2) { arc(x, top, 52, -a, 0, I, Math.round(a) + '°', x - 30, top - 62);
        LL.svg('path', { d: 'M' + x + ' ' + (top + 46) + ' A46 46 0 0 0 ' + (x + 46 * Math.sin(phi)) + ' ' + (top + 46 * Math.cos(phi)), fill: 'none', stroke: G, 'stroke-width': 2.4 }, svg);
        LL.text(svg, x + 24, top + 70, Math.round(phi * 180 / Math.PI) + '°', { 'font-size': 14, 'font-weight': 700, fill: G });
        LL.text(svg, 620, 40, 'slower in glass: bends towards the normal', { 'text-anchor': 'end', 'font-size': 14, 'font-weight': 700, fill: 'currentColor' }); }
      if (a <= 2 && st.prog > .99) LL.text(svg, 620, 40, 'along the normal: no bending at all', { 'text-anchor': 'end', 'font-size': 14, 'font-weight': 700, fill: G });
    }
    function lens() {
      var lx = 300, f = 170, tilt = rad(st.ang - 30) * .5, F = [lx + f, 165 + f * Math.tan(tilt)];
      LL.svg('path', { d: 'M' + lx + ' 60 Q' + (lx + 30) + ' 165 ' + lx + ' 270 Q' + (lx - 30) + ' 165 ' + lx + ' 60 Z', fill: C, 'fill-opacity': .25, stroke: C, 'stroke-width': 2 }, svg);
      LL.svg('line', { x1: 30, y1: 165, x2: 620, y2: 165, stroke: 'currentColor', 'stroke-width': 1, 'stroke-dasharray': '6 5', opacity: .5 }, svg);
      [85, 125, 165, 205, 245].forEach(function (h) { var y0 = h - (lx - 40) * Math.tan(tilt); var dir = [F[0] - lx, F[1] - h], s = (620 - lx) / dir[0]; ray([[40, y0], [lx, h], [lx + dir[0] * s, h + dir[1] * s]], RAY, 2.6); });
      if (st.prog > .99) { LL.svg('circle', { cx: F[0], cy: F[1], r: 7, fill: Y, stroke: 'currentColor', 'stroke-width': 2 }, svg); LL.text(svg, F[0], F[1] - 14, 'focus', { 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: 'currentColor' });
        LL.text(svg, lx, 290, 'convex lens', { 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: C }); }
    }
    function draw() { LL.clear(svg); if (st.scene === 'mirror') mirror(); else if (st.scene === 'glass') glass(); else lens(); }
    function shine(dur) { cancel(); st.prog = 0; cancel = LL.tween(dur || 1200, function (t) { st.prog = t; draw(); }); }
    function setScene(s) { st.scene = s; tabs.forEach(function (o) { o.setAttribute('aria-pressed', o.getAttribute('data-scene') === s ? 'true' : 'false'); }); }
    angIn.addEventListener('input', function () { st.ang = +angIn.value; el.querySelector('[data-val]').textContent = angIn.value; st.prog = 1; draw(); });
    tabs.forEach(function (t) { t.addEventListener('click', function () { setScene(t.getAttribute('data-scene')); shine(800); }); });
    var pred = LL.predict(el, function () { if (player.i === 1) player.go(2); });
    var steps = ['Light travels in straight lines called rays. A ray box shines one narrow ray at a flat mirror.',
      'Predict: the ray hits the mirror at 30° to the normal (the dashed line at right angles to the mirror). Where does it go next?',
      'Reflection: the angle in equals the angle out, both measured from the normal. Watch it hold for every angle.',
      'Now into a glass block. Light slows down in glass, so the ray bends towards the normal as it goes in, and away again as it comes out.',
      'Contrasting case: a ray that travels straight along the normal does not bend at all. Bending only happens when light meets the surface at an angle.',
      'A convex lens is curved glass. Each ray meets the surface at a different angle and bends a different amount, so parallel rays all meet at one point: the focus.',
      'Your turn: choose mirror, glass or lens and change the angle of the ray.'];
    var player = LL.player(el, {
      steps: steps,
      gate: function (k) { return k > 1 && pred.choice === null ? 'Make your prediction first (or skip it).' : null; },
      show: function (i) {
        cancel(); run.hidden = i !== 6; st.straight = i === 3; st.arcs = true;
        if (i === 2 && pred.choice && pred.choice !== 'skip') steps[2] = (pred.choice === 'same' ? 'You predicted it. ' : 'It bounces off at 30° on the other side. ') + 'The angle in equals the angle out, both measured from the normal. Watch it hold for every angle.';
        if (i === 0) { setScene('mirror'); st.ang = 30; st.arcs = false; shine(1300); }
        if (i === 1) { setScene('mirror'); st.ang = 30; st.arcs = false; st.prog = .5; draw(); }
        if (i === 2) { setScene('mirror'); st.prog = 1; cancel = LL.tween(3200, function (t) { st.ang = 30 + 35 * Math.sin(t * Math.PI * 1.5); draw(); }, function () { st.ang = 30; draw(); }); }
        if (i === 3) { setScene('glass'); st.ang = 45; shine(1400); }
        if (i === 4) { setScene('glass'); st.prog = 1; cancel = LL.tween(1600, function (t) { st.ang = 45 * (1 - t); draw(); }); }
        if (i === 5) { setScene('lens'); st.ang = 30; shine(1500); }
        if (i === 6) { st.ang = +angIn.value; st.prog = 1; draw(); }
      }
    });
  };
})();
