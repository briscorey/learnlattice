/* Two views of the sky: drag the Moon in a space view and see its phase from Earth; then seasons from the tilt. */
(function () {
  var TAU = Math.PI * 2, D = Math.PI / 180;
  function wrap(a) { a = a % TAU; return a < 0 ? a + TAU : a; }
  LL.mods.sky = function (el) {
    var svg = el.querySelector('[data-svg]'), seasonBox = el.querySelector('[data-season]');
    var sun = '#F2C230', pink = LL.css(el, '--phenol', '#C0186A'), cop = LL.css(el, '--copper', '#1F6FB2'), iod = LL.css(el, '--iodine', '#A0550C');
    var dark = 'rgba(31, 42, 46, .78)', lit = '#FFF4C4';
    var st = { a: Math.PI * 1.25, view: 'moon', month: 'jun' }, cancel = function () {}, drag = false;
    var E = [190, 150], RO = 100;
    function phaseInfo(a) {
      var s = wrap(a - Math.PI), e = s <= Math.PI ? s : TAU - s, k = (1 - Math.cos(e)) / 2, waxing = s > 0 && s < Math.PI;
      var name = k < 0.03 ? 'new moon' : k > 0.97 ? 'full moon' : Math.abs(k - 0.5) < 0.06 ? (waxing ? 'first quarter' : 'last quarter') : (waxing ? 'waxing ' : 'waning ') + (k < 0.5 ? 'crescent' : 'gibbous');
      return { e: e, k: k, waxing: waxing, name: name, day: s / TAU * 29.5 };
    }
    function phase(cx, cy, R, a) {
      var p = phaseInfo(a), rx = Math.abs(Math.cos(p.e)) * R, cres = p.e < Math.PI / 2;
      LL.svg('circle', { cx: cx, cy: cy, r: R, fill: dark, stroke: 'currentColor', 'stroke-width': 2 }, svg);
      if (p.k < 0.01) return p;
      var s1 = p.waxing ? 1 : 0, s2 = p.waxing ? (cres ? 0 : 1) : (cres ? 1 : 0);
      LL.svg('path', { d: 'M' + cx + ' ' + (cy - R) + ' A' + R + ' ' + R + ' 0 0 ' + s1 + ' ' + cx + ' ' + (cy + R) + ' A' + rx + ' ' + R + ' 0 0 ' + s2 + ' ' + cx + ' ' + (cy - R) + ' Z', fill: lit, stroke: 'none' }, svg);
      return p;
    }
    function halfLit(cx, cy, r) { /* a body lit from the left */
      LL.svg('circle', { cx: cx, cy: cy, r: r, fill: dark, stroke: 'currentColor', 'stroke-width': 1.6 }, svg);
      LL.svg('path', { d: 'M' + cx + ' ' + (cy - r) + ' A' + r + ' ' + r + ' 0 0 0 ' + cx + ' ' + (cy + r) + ' Z', fill: lit, stroke: 'none' }, svg);
    }
    function sunAndRays(h) {
      LL.svg('circle', { cx: -30, cy: 150, r: 60, fill: sun, stroke: 'none' }, svg);
      for (var y = 40; y <= 260; y += h) LL.svg('line', { x1: 38, y1: y, x2: 70, y2: y, stroke: sun, 'stroke-width': 2.4 }, svg);
    }
    function drawMoon() {
      sunAndRays(36);
      LL.svg('circle', { cx: E[0], cy: E[1], r: RO, fill: 'none', stroke: 'currentColor', 'stroke-dasharray': '4 5', 'stroke-width': 1.2 }, svg);
      halfLit(E[0], E[1], 20);
      var mx = E[0] + RO * Math.cos(st.a), my = E[1] - RO * Math.sin(st.a);
      halfLit(mx, my, 12);
      LL.svg('circle', { cx: mx, cy: my, r: 22, fill: 'none', stroke: pink, 'stroke-width': 1.6, 'stroke-dasharray': '3 3' }, svg);
      LL.text(svg, E[0], E[1] + 40, 'Earth', { 'text-anchor': 'middle', 'font-size': 13, fill: 'currentColor' });
      LL.text(svg, 196, 20, 'space view (from above)', { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: 'currentColor' });
      LL.svg('line', { x1: 380, y1: 20, x2: 380, y2: 280, stroke: 'currentColor', 'stroke-opacity': .3 }, svg);
      LL.text(svg, 515, 20, 'seen from Earth', { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: 'currentColor' });
      var p = phase(515, 140, 72, st.a);
      LL.text(svg, 515, 250, p.name, { 'text-anchor': 'middle', 'font-size': 19, 'font-weight': 700, fill: pink });
      LL.text(svg, 515, 274, 'day ' + Math.round(p.day) + ' of 29.5', { 'text-anchor': 'middle', 'font-size': 13, fill: 'currentColor' });
    }
    function drawSeasons() {
      var C = [420, 150], R = 92, tilt = 23.5 * D, pole = Math.PI / 2 + (st.month === 'jun' ? tilt : -tilt);
      sunAndRays(22);
      LL.svg('circle', { cx: C[0], cy: C[1], r: R, fill: cop, 'fill-opacity': .15, stroke: 'currentColor', 'stroke-width': 2 }, svg);
      var px = Math.cos(pole), py = -Math.sin(pole);
      LL.svg('line', { x1: C[0] - px * (R + 22), y1: C[1] - py * (R + 22), x2: C[0] + px * (R + 22), y2: C[1] + py * (R + 22), stroke: 'currentColor', 'stroke-width': 1.6, 'stroke-dasharray': '6 4' }, svg);
      LL.svg('line', { x1: C[0] + py * R, y1: C[1] - px * R, x2: C[0] - py * R, y2: C[1] + px * R, stroke: 'currentColor', 'stroke-width': 1, 'stroke-opacity': .5 }, svg);
      LL.text(svg, C[0] + px * (R + 34), C[1] + py * (R + 34) + 5, 'N', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700, fill: 'currentColor' });
      [[45, 'N'], [-45, 'S']].forEach(function (h) {
        var th = pole + (90 - h[0]) * D, yc = C[1] - R * Math.sin(th), w = 26, hits = [];
        for (var k = 0; k < 4; k++) {
          var y = yc - w / 2 + k * w / 3, dy = y - C[1]; if (Math.abs(dy) >= R) continue;
          var x = C[0] - Math.sqrt(R * R - dy * dy); hits.push([x, y]);
          LL.svg('line', { x1: 70, y1: y, x2: x, y2: y, stroke: iod, 'stroke-width': 2 }, svg);
        }
        if (hits.length > 1) {
          var a0 = hits[0], a1 = hits[hits.length - 1], spread = Math.hypot(a1[0] - a0[0], a1[1] - a0[1]);
          LL.svg('path', { d: 'M' + a0[0] + ' ' + a0[1] + ' A' + R + ' ' + R + ' 0 0 0 ' + a1[0] + ' ' + a1[1], stroke: iod, 'stroke-width': 8, fill: 'none', 'stroke-linecap': 'round' }, svg);
          var summer = spread < 40;
          LL.text(svg, 632, h[0] > 0 ? 70 : 240, (h[1] === 'N' ? 'North: ' : 'South: ') + (summer ? 'concentrated (summer)' : 'spread out (winter)'), { 'text-anchor': 'end', 'font-size': 13, 'font-weight': 700, fill: summer ? iod : cop });
        }
      });
      LL.text(svg, 20, 290, st.month === 'jun' ? 'June: the north end of the axis leans towards the Sun' : 'December: the north end leans away', { 'font-size': 14, 'font-weight': 700, fill: 'currentColor' });
    }
    function draw() { LL.clear(svg); if (st.view === 'moon') drawMoon(); else drawSeasons(); }
    function toSvg(e) { var r = svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 640, (e.clientY - r.top) / r.height * 300]; }
    svg.style.touchAction = 'none'; svg.setAttribute('tabindex', '0');
    svg.addEventListener('pointerdown', function (e) { if (st.view !== 'moon') return; var p = toSvg(e); if (p[0] > 380) return; drag = true; svg.setPointerCapture(e.pointerId); cancel(); st.a = Math.atan2(E[1] - p[1], p[0] - E[0]); draw(); });
    svg.addEventListener('pointermove', function (e) { if (!drag) return; var p = toSvg(e); st.a = Math.atan2(E[1] - p[1], p[0] - E[0]); draw(); });
    svg.addEventListener('pointerup', function () { drag = false; });
    svg.addEventListener('keydown', function (e) { if (st.view !== 'moon') return; var d = { ArrowLeft: 1, ArrowUp: 1, ArrowRight: -1, ArrowDown: -1 }[e.key]; if (!d) return; e.preventDefault(); e.stopPropagation(); cancel(); st.a += d * TAU / 29.5; draw(); svg.setAttribute('aria-label', 'Phase: ' + phaseInfo(st.a).name); });
    seasonBox.querySelectorAll('[data-month]').forEach(function (b) { b.addEventListener('click', function () { st.month = b.getAttribute('data-month'); seasonBox.querySelectorAll('[data-month]').forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); }); draw(); }); });
    var pred = LL.predict(el, function () { if (player.i === 1) player.go(2); });
    var steps = [
      'Space view: the Sun (on the left) always lights the half of the Moon that faces it. Drag the Moon round its orbit (or use the arrow keys).',
      'Predict: when the Moon is between the Earth and the Sun, what do we see from Earth?',
      'Between the Earth and the Sun, the lit half faces away from us: a new moon. The phases are not the Earth’s shadow.',
      'One orbit, about 29.5 days: new moon, first quarter, full moon, last quarter, and new again.',
      'Seasons come from the tilt, not the distance. In June the Northern Hemisphere leans towards the Sun, so its sunlight is concentrated. (The Earth is slightly closer to the Sun in January.)'
    ];
    var player = LL.player(el, {
      steps: steps,
      gate: function (k) { return k > 1 && pred.choice === null ? 'Make your prediction first (or skip it).' : null; },
      show: function (i) {
        cancel(); seasonBox.hidden = i !== 4; st.view = i === 4 ? 'seasons' : 'moon';
        if (i === 2 && pred.choice && pred.choice !== 'skip') steps[2] = (pred.choice === 'new' ? 'Right: ' : 'Not quite: ') + 'between the Earth and the Sun, the lit half faces away from us: a new moon. The phases are not the Earth’s shadow.';
        if (i === 0) { st.a = Math.PI * 1.25; draw(); }
        if (i === 1) draw();
        if (i === 2) { var from = st.a, sd = wrap(from - Math.PI), to = sd > Math.PI ? from + (TAU - sd) : from - sd; cancel = LL.tween(900, function (t) { st.a = from + (to - from) * t; draw(); }); }
        if (i === 3) { st.a = Math.PI; cancel = LL.tween(7000, function (t) { st.a = Math.PI + TAU * t; draw(); }); }
        if (i === 4) draw();
      }
    });
  };
})();
