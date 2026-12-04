/* The particle lens: a macro view with a draggable lens into the particle view, plus mass and heat scenes. */
(function () {
  function rnd(a, b) { return a + Math.random() * (b - a); }
  LL.mods.lens = function (el) {
    el.setAttribute('data-ink', 'off'); /* particles are moved by attribute every frame, so keep crisp lines here */
    var svg = el.querySelector('[data-lens]'), heat = el.querySelector('[data-heat]'), heatRow = el.querySelector('[data-heat-row]');
    var blue = LL.css(el, '--copper', '#1F6FB2'), salt = LL.css(el, '--iodine', '#A0550C'), pink = LL.css(el, '--phenol', '#C0186A'), green = LL.css(el, '--chlorophyll', '#2E7A4C');
    var NS = 'http://www.w3.org/2000/svg', uid = 'lens' + Math.random().toString(36).slice(2, 7);
    var scene = null, parts = [], lens = { x: 330, y: 170, r: 78 }, raf = null, visible = true, t0 = 0, mass = 120, step = 0;

    function build(name) {
      scene = name; LL.clear(svg); parts = [];
      var defs = LL.svg('defs', {}, svg), cp = LL.svg('clipPath', { id: uid }, defs);
      lens.c = LL.svg('circle', { cx: lens.x, cy: lens.y, r: lens.r }, cp);
      var ink = { fill: 'none', stroke: 'currentColor', 'stroke-width': 2.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
      if (name === 'dissolve') {
        LL.svg('rect', { x: 200, y: 110, width: 260, height: 160, fill: blue, 'fill-opacity': .18 }, svg);
        LL.svg('path', Object.assign({ d: 'M190 60 V270 H470 V60' }, ink), svg);
        el._crystals = [];
        for (var k = 0; k < 9; k++) el._crystals.push(LL.svg('rect', { x: 250 + k * 18, y: 255 - (k % 3) * 6, width: 10, height: 10, fill: '#fff', stroke: 'currentColor', 'stroke-width': 1.2 }, svg));
        LL.text(svg, 100, 200, 'salt water', { 'text-anchor': 'middle', fill: 'currentColor', 'font-size': 16 });
        var micro = LL.svg('g', { 'clip-path': 'url(#' + uid + ')' }, svg); el._micro = micro;
        LL.svg('rect', { x: 0, y: 0, width: 640, height: 300, fill: 'var(--surface-card, #fff)' }, micro);
        for (var i = 0; i < 70; i++) parts.push({ x: rnd(200, 460), y: rnd(112, 268), r: 8, c: blue, vx: rnd(-.6, .6), vy: rnd(-.6, .6), box: [200, 112, 460, 268] });
        for (var j = 0; j < 14; j++) parts.push({ x: rnd(200, 460), y: rnd(112, 268), r: 4.5, c: salt, vx: rnd(-.8, .8), vy: rnd(-.8, .8), box: [200, 112, 460, 268] });
        parts.forEach(function (p) { p.n = LL.svg('circle', { r: p.r, fill: p.c, 'fill-opacity': p.r > 6 ? .55 : 1 }, micro); });
        el._ring = LL.svg('g', {}, svg);
        LL.svg('circle', { cx: 0, cy: 0, r: lens.r, fill: 'none', stroke: 'currentColor', 'stroke-width': 4 }, el._ring);
        LL.svg('line', { x1: lens.r * .72, y1: lens.r * .72, x2: lens.r * 1.18, y2: lens.r * 1.18, stroke: 'currentColor', 'stroke-width': 9, 'stroke-linecap': 'round' }, el._ring);
        el._key = LL.svg('g', { 'font-size': 13, fill: 'currentColor' }, svg);
        LL.svg('circle', { cx: 520, cy: 40, r: 8, fill: blue, 'fill-opacity': .55 }, el._key); LL.text(el._key, 534, 45, 'water particle');
        LL.svg('circle', { cx: 520, cy: 66, r: 4.5, fill: salt }, el._key); LL.text(el._key, 534, 71, 'salt particle');
        placeLens();
      }
      if (name === 'mass') {
        [['sealed', 150], ['open', 460]].forEach(function (f) {
          var x = f[1];
          LL.svg('path', Object.assign({ d: 'M' + (x - 22) + ' 60 V110 L' + (x - 70) + ' 220 H' + (x + 70) + ' L' + (x + 22) + ' 110 V60' }, ink), svg);
          LL.svg('path', { d: 'M' + (x - 62) + ' 200 L' + (x - 70) + ' 220 H' + (x + 70) + ' L' + (x + 62) + ' 200 Z', fill: blue, 'fill-opacity': .22 }, svg);
          if (f[0] === 'sealed') LL.svg('rect', { x: x - 26, y: 46, width: 52, height: 16, fill: 'currentColor' }, svg);
          LL.svg('rect', Object.assign({ x: x - 90, y: 224, width: 180, height: 30, fill: 'var(--surface-card, #fff)' }, ink), svg);
          var rd = LL.text(svg, x, 245, '120.0 g', { 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 700, fill: f[0] === 'sealed' ? green : pink });
          if (f[0] === 'sealed') el._readS = rd; else el._readO = rd;
          LL.text(svg, x, 284, f[0] === 'sealed' ? 'sealed flask' : 'open flask', { 'text-anchor': 'middle', 'font-size': 15, fill: 'currentColor' });
          for (var g = 0; g < 16; g++) parts.push({ x: rnd(x - 40, x + 40), y: rnd(130, 196), r: 4, c: 'currentColor', vx: rnd(-1, 1), vy: rnd(-1.4, -.2), box: f[0] === 'sealed' ? [x - 70, 66, x + 70, 198] : [x - 70, -40, x + 70, 198], open: f[0] === 'open', fx: x });
        });
        parts.forEach(function (p) { p.n = LL.svg('circle', { r: p.r, fill: 'none', stroke: p.c, 'stroke-width': 1.8 }, svg); });
        mass = 120;
      }
      if (name === 'heat') {
        [['cold', 160, blue], ['hot', 480, pink]].forEach(function (b) {
          LL.svg('rect', Object.assign({ x: b[1] - 120, y: 40, width: 240, height: 200 }, ink, { stroke: b[2] }), svg);
          LL.text(svg, b[1], 268, b[0], { 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 700, fill: b[2] });
          for (var q = 0; q < 16; q++) parts.push({ x: rnd(b[1] - 105, b[1] + 105), y: rnd(55, 225), r: 10, c: b[2], vx: rnd(-1, 1), vy: rnd(-1, 1), box: [b[1] - 110, 50, b[1] + 110, 230], hot: b[0] === 'hot' });
        });
        parts.forEach(function (p) { p.n = LL.svg('circle', { r: p.r, fill: p.c, 'fill-opacity': .35, stroke: p.c, 'stroke-width': 2 }, svg); p.tail = LL.svg('line', { stroke: p.c, 'stroke-width': 2, 'stroke-opacity': .5 }, svg); });
        LL.text(svg, 320, 26, 'same size, different speed', { 'text-anchor': 'middle', 'font-size': 15, fill: 'currentColor', 'font-weight': 700 });
      }
      draw(0);
    }
    function placeLens() {
      if (!lens.c) return; lens.c.setAttribute('cx', lens.x); lens.c.setAttribute('cy', lens.y);
      if (el._ring) el._ring.setAttribute('transform', 'translate(' + lens.x + ' ' + lens.y + ')');
      var showLens = scene === 'dissolve' && step >= 1;
      if (el._ring) el._ring.style.display = showLens ? '' : 'none';
      if (el._micro) el._micro.style.display = showLens ? '' : 'none';
      if (el._key) el._key.style.display = showLens ? '' : 'none';
    }
    function speed(p) { if (scene !== 'heat') return 1; return p.hot ? (+heat.value) * 0.9 : 0.6; }
    function draw(dt) {
      parts.forEach(function (p) {
        var s = speed(p);
        if (dt) {
          p.x += p.vx * s * dt; p.y += p.vy * s * dt;
          var b = p.box;
          if (p.x < b[0] + p.r || p.x > b[2] - p.r) { p.vx *= -1; p.x = Math.max(b[0] + p.r, Math.min(b[2] - p.r, p.x)); }
          if (p.open && p.y < -20) { p.y = rnd(160, 196); p.x = rnd(p.fx - 30, p.fx + 30); }
          if (p.y < b[1] + p.r || p.y > b[3] - p.r) { p.vy *= -1; p.y = Math.max(b[1] + p.r, Math.min(b[3] - p.r, p.y)); }
          if (p.fx != null && p.y > 40) {
            /* stay inside the flask: a narrow neck above y = 110, then a cone */
            var hw = p.y < 110 ? 16 : 18 + (p.y - 110) * 48 / 110;
            if (Math.abs(p.x - p.fx) > hw) { p.x = p.fx + Math.sign(p.x - p.fx) * hw; p.vx *= -1; }
          }
        }
        p.n.setAttribute('cx', p.x.toFixed(1)); p.n.setAttribute('cy', p.y.toFixed(1));
        if (p.tail) { var k = 6 * s; p.tail.setAttribute('x1', p.x); p.tail.setAttribute('y1', p.y); p.tail.setAttribute('x2', p.x - p.vx * k); p.tail.setAttribute('y2', p.y - p.vy * k); }
      });
      if (scene === 'dissolve' && el._crystals) el._crystals.forEach(function (c) { c.style.opacity = step >= 1 ? 0 : 1; });
      if (scene === 'mass' && el._readO && step >= 3) { el._readO.textContent = (Math.max(118.4, mass)).toFixed(1) + ' g'; }
    }
    function loop(ts) {
      var dt = t0 ? Math.min(3, (ts - t0) / 16) : 0; t0 = ts;
      if (scene === 'mass' && step >= 3) mass = Math.max(118.4, mass - 0.004 * dt);
      draw(dt); raf = visible ? requestAnimationFrame(loop) : null;
    }
    function run() { if (LL.reducedMotion) { if (scene === 'mass' && step >= 3) mass = 118.4; draw(0); return; } if (!raf) { t0 = 0; raf = requestAnimationFrame(loop); } }
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) run(); }).observe(el);

    function toSvg(e) { var r = svg.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * 640, y: (e.clientY - r.top) / r.height * 300 }; }
    var dragging = false;
    svg.addEventListener('pointerdown', function (e) { if (scene !== 'dissolve' || step < 1) return; dragging = true; svg.setPointerCapture(e.pointerId); var p = toSvg(e); lens.x = p.x; lens.y = p.y; placeLens(); });
    svg.addEventListener('pointermove', function (e) { if (!dragging) return; var p = toSvg(e); lens.x = Math.max(80, Math.min(560, p.x)); lens.y = Math.max(80, Math.min(240, p.y)); placeLens(); });
    svg.addEventListener('pointerup', function () { dragging = false; });
    svg.addEventListener('keydown', function (e) {
      if (scene !== 'dissolve' || step < 1) return;
      var d = { ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -20], ArrowDown: [0, 20] }[e.key];
      if (!d) return; e.preventDefault(); e.stopPropagation();
      lens.x = Math.max(80, Math.min(560, lens.x + d[0])); lens.y = Math.max(80, Math.min(240, lens.y + d[1])); placeLens();
      svg.setAttribute('aria-label', lens.x < 190 || lens.x > 470 ? 'The lens is outside the beaker.' : 'The lens shows water particles with salt particles spread out between them.');
    });
    heat.addEventListener('input', function () { el.querySelector('[data-heat-val]').textContent = ['', 'very low', 'low', 'medium', 'high', 'very high'][+heat.value]; });

    var pred = LL.predict(el, function () { if (player.i === 1) player.go(2); });
    var steps = [
      'Stir salt into water. It seems to vanish.',
      'Drag the lens over the water (or use the arrow keys). The salt particles are still there, spread out between the water particles.',
      'A fizzing tablet in a sealed flask: the gas is trapped inside, so the reading stays at 120.0 g.',
      'Now an open flask: the gas escapes into the air, so the reading falls. The mass is not destroyed; it leaves the flask.',
      'Heat makes particles move faster, not grow. Drag the heat slider: the hot particles speed up but stay the same size.'
    ];
    var player = LL.player(el, {
      steps: steps,
      gate: function (k) { return k >= 2 && pred.choice === null ? 'Make your prediction first (or skip it).' : null; },
      show: function (i) {
        step = i;
        var want = i <= 1 ? 'dissolve' : i <= 3 ? 'mass' : 'heat';
        if (want !== scene) build(want);
        if (i === 2 && pred.choice && pred.choice !== 'skip') steps[2] = (pred.choice === 'same' ? 'Right: ' : 'Not quite: ') + 'in a sealed flask the gas is trapped inside, so the reading stays at 120.0 g.';
        heatRow.hidden = i !== 4; placeLens(); draw(0); run();
      }
    });
  };
})();
