/* The circuit loop: charges move round the whole loop at once; series and parallel with ammeters and bulb brightness. */
(function () {
  var CFG = {
    one: { paths: [[[320, 240], [120, 240], [120, 60], [520, 60], [520, 240], [320, 240]]], bulbs: [[320, 60, 1]], meters: [[220, 60, '0.2 A'], [420, 60, '0.2 A']], speed: [1] },
    series: { paths: [[[320, 240], [120, 240], [120, 60], [520, 60], [520, 240], [320, 240]]], bulbs: [[250, 60, .25], [390, 60, .25]], meters: [[170, 60, '0.1 A'], [320, 60, '0.1 A'], [470, 60, '0.1 A']], speed: [.5] },
    parallel: { paths: [[[320, 240], [120, 240], [120, 60], [520, 60], [520, 240], [320, 240]], [[320, 240], [120, 240], [120, 150], [520, 150], [520, 240], [320, 240]]], bulbs: [[320, 60, 1], [320, 150, 1]], meters: [[210, 60, '0.2 A'], [210, 150, '0.2 A'], [430, 240, '0.4 A']], speed: [1, 1] }
  };
  LL.mods.circuit = function (el) {
    var svg = el.querySelector('[data-svg]'), modeBox = el.querySelector('[data-mode]');
    var grn = LL.css(el, '--chlorophyll', '#2E7A4C'), cop = LL.css(el, '--copper', '#1F6FB2');
    var st = { mode: 'one', meters: false, on: true, ph: 0 }, raf = null;
    function plen(p) { var L = 0; for (var i = 1; i < p.length; i++) L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return L; }
    function at(p, d) { for (var i = 1; i < p.length; i++) { var s = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (d <= s) { var u = d / s; return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * u, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * u]; } d -= s; } return p[p.length - 1]; }
    function draw() {
      LL.clear(svg); var c = CFG[st.mode], g = LL.ink(svg);
      c.paths.forEach(function (p) { LL.svg('path', { d: p.map(function (q, i) { return (i ? 'L' : 'M') + q[0] + ' ' + q[1]; }).join(''), 'stroke-width': 3 }, g); });
      LL.svg('rect', { x: 296, y: 222, width: 48, height: 36, fill: 'var(--paper, #FBF6EC)', stroke: 'none' }, svg);
      LL.svg('line', { x1: 308, y1: 222, x2: 308, y2: 258, stroke: 'currentColor', 'stroke-width': 3 }, svg); LL.svg('line', { x1: 322, y1: 230, x2: 322, y2: 250, stroke: 'currentColor', 'stroke-width': 6 }, svg);
      LL.svg('line', { x1: 334, y1: 222, x2: 334, y2: 258, stroke: 'currentColor', 'stroke-width': 3 }, svg);
      LL.text(svg, 320, 284, 'battery', { 'text-anchor': 'middle', 'font-size': 13, fill: 'currentColor' });
      if (st.on) c.paths.forEach(function (p, k) { var L = plen(p), n = Math.round(L / 34); for (var b = 0; b < n; b++) { var q = at(p, ((b / n) * L + st.ph * 60 * c.speed[k]) % L); LL.svg('circle', { cx: q[0], cy: q[1], r: 4.5, fill: cop, stroke: 'none' }, svg); } });
      c.bulbs.forEach(function (b) {
        if (st.on) LL.svg('circle', { cx: b[0], cy: b[1], r: 14 + 22 * b[2], fill: '#FFE45C', 'fill-opacity': 0.25 + 0.5 * b[2], stroke: 'none' }, svg);
        LL.svg('circle', { cx: b[0], cy: b[1], r: 14, fill: 'var(--surface-card, #fff)', stroke: 'currentColor', 'stroke-width': 2.4 }, svg);
        LL.svg('path', { d: 'M' + (b[0] - 9) + ' ' + (b[1] - 9) + ' L' + (b[0] + 9) + ' ' + (b[1] + 9) + ' M' + (b[0] + 9) + ' ' + (b[1] - 9) + ' L' + (b[0] - 9) + ' ' + (b[1] + 9), stroke: 'currentColor', 'stroke-width': 2 }, svg);
      });
      if (st.meters) c.meters.forEach(function (m) { LL.svg('circle', { cx: m[0], cy: m[1], r: 13, fill: 'var(--surface-card, #fff)', stroke: grn, 'stroke-width': 2.4 }, svg); LL.text(svg, m[0], m[1] + 5, 'A', { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: grn }); LL.text(svg, m[0], m[1] - 20, m[2], { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: grn }); });
      LL.text(svg, 20, 28, { one: 'One bulb', series: 'Two bulbs in series (one loop)', parallel: 'Two bulbs in parallel (two branches)' }[st.mode], { 'font-size': 16, 'font-weight': 700, fill: 'currentColor' });
    }
    function loop() { if (LL.reducedMotion) return draw(); st.ph += 0.016; draw(); raf = requestAnimationFrame(loop); }
    function run() { cancelAnimationFrame(raf); if (st.on) loop(); else draw(); }
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { if (!en[0].isIntersecting) cancelAnimationFrame(raf); else if (st.on) run(); }).observe(el);
    modeBox.querySelectorAll('[data-m]').forEach(function (b) { b.addEventListener('click', function () { st.mode = b.getAttribute('data-m'); modeBox.querySelectorAll('[data-m]').forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); }); run(); }); });
    var pred = LL.predict(el, function () { if (player.i === 2) player.go(3); });
    var steps = [
      'One battery, one bulb. The charges (dots) are already in every part of the wire; the battery pushes the whole loop round at once.',
      'Ammeters on both sides of the bulb read the same, 0.2 A. The bulb does not use up current; it transfers energy.',
      'Predict: add a second bulb in the same loop. Is the second bulb dimmer than the first?',
      'In series the bulbs share the battery’s push: 0.1 A everywhere, and both bulbs are equally dim.',
      'In parallel each bulb gets its own branch: 0.2 A in each, 0.4 A from the battery, and both are as bright as one bulb alone.',
      'Your turn: switch between one bulb, series and parallel, and compare the ammeters.'
    ];
    var player = LL.player(el, {
      steps: steps,
      gate: function (k) { return k > 2 && pred.choice === null ? 'Make your prediction first (or skip it).' : null; },
      show: function (i) {
        modeBox.hidden = i !== 5; st.meters = i >= 1; st.on = i !== 2;
        if (i === 3 && pred.choice && pred.choice !== 'skip') steps[3] = (pred.choice === 'same' ? 'Right: ' : 'Not quite: ') + 'in series the bulbs share the battery’s push. It is 0.1 A everywhere, so both bulbs are equally dim.';
        st.mode = i <= 1 ? 'one' : i <= 3 ? 'series' : i === 4 ? 'parallel' : st.mode;
        run();
      }
    });
  };
})();
