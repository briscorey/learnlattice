/* Follow the oxygen: blood flows in a figure of eight (heart-lungs-heart-body); cells pick up oxygen in the lungs and drop it in the muscles; exercise speeds up heart AND breathing. Oxygen-poor blood is drawn dark red, not blue (blood is never blue). */
(function () {
  LL.mods.bloodflow = function (el) {
    var svg = el.querySelector('[data-svg]'), run = el.querySelector('[data-run]'), xIn = el.querySelector('[data-x]');
    var C = LL.css(el, '--copper', '#1F6FB2'), G = LL.css(el, '--chlorophyll', '#2E7A4C'), I = LL.css(el, '--iodine', '#A0550C'), P = LL.css(el, '--phenol', '#C0186A'), Y = LL.css(el, '--highlighter', '#FFE14D');
    var RICH = '#E0263D', POOR = '#6E2140';
    var st = { ex: 0, s: 0, br: 0, beat: 0, track: false, labels: true }, raf = null, last = 0, visible = true, N = 18;
    var T = { cx: 320, cy: 92, rx: 170, ry: 56 }, B = { cx: 320, cy: 204, rx: 215, ry: 56 }; /* both loops touch the heart at (320,148) */
    function at(s) { s = ((s % 1) + 1) % 1; var th;
      if (s < .5) { th = Math.PI / 2 - 2 * Math.PI * (s / .5); return [T.cx + T.rx * Math.cos(th), T.cy + T.ry * Math.sin(th)]; }
      th = -Math.PI / 2 + 2 * Math.PI * ((s - .5) / .5); return [B.cx + B.rx * Math.cos(th), B.cy + B.ry * Math.sin(th)]; }
    function oxy(s) { s = ((s % 1) + 1) % 1; return s > .25 && s < .75; } /* full after the lungs (top, s=.25) until the muscles (bottom, s=.75) */
    function rates() { return { hr: Math.round(70 + 90 * st.ex), bpm: Math.round(14 + 26 * st.ex), cycle: 9 - 5.5 * st.ex }; }
    function draw() {
      LL.clear(svg); var R = rates();
      /* vessels */
      LL.svg('ellipse', { cx: T.cx, cy: T.cy, rx: T.rx, ry: T.ry, fill: 'none', stroke: 'currentColor', 'stroke-width': 12, opacity: .1 }, svg);
      LL.svg('ellipse', { cx: B.cx, cy: B.cy, rx: B.rx, ry: B.ry, fill: 'none', stroke: 'currentColor', 'stroke-width': 12, opacity: .1 }, svg);
      /* lungs, breathing */
      var inflate = 1 + .14 * Math.sin(st.br * 2 * Math.PI);
      [-1, 1].forEach(function (sd) { LL.svg('ellipse', { cx: 320 + sd * 34, cy: 36, rx: 28 * inflate, ry: 22 * inflate, fill: '#F2A7B5', 'fill-opacity': .75, stroke: 'currentColor', 'stroke-width': 1.6 }, svg); });
      LL.text(svg, 320, 12, 'lungs: oxygen in', { 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: 'currentColor' });
      /* muscles */
      LL.svg('rect', { x: 262, y: 246, width: 116, height: 30, rx: 14, fill: I, 'fill-opacity': .45, stroke: 'currentColor', 'stroke-width': 1.6 }, svg);
      LL.text(svg, 320, 296, 'muscles: oxygen used', { 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: 'currentColor' });
      /* cells */
      for (var k = 0; k < N; k++) { var s = st.s + k / N, p = at(s), tr = st.track && k === 0;
        LL.svg('ellipse', { cx: p[0], cy: p[1], rx: tr ? 9 : 6.5, ry: tr ? 6 : 4.5, fill: oxy(s) ? RICH : POOR, stroke: tr ? Y : 'none', 'stroke-width': tr ? 3 : 0 }, svg); }
      /* heart */
      var hb = 1 + .12 * Math.max(0, Math.sin(st.beat * 2 * Math.PI));
      LL.svg('path', { d: 'M320 168 C 290 150 292 128 308 128 C 316 128 320 134 320 138 C 320 134 324 128 332 128 C 348 128 350 150 320 168 Z', transform: 'translate(320 148) scale(' + hb + ') translate(-320 -148)', fill: P, stroke: 'currentColor', 'stroke-width': 1.6 }, svg);
      if (st.labels) { LL.text(svg, 520, 92, 'to the lungs', { 'font-size': 12, fill: 'currentColor' }); LL.text(svg, 560, 210, 'out to the body', { 'font-size': 12, fill: 'currentColor' });
        LL.svg('ellipse', { cx: 40, cy: 30, rx: 7, ry: 5, fill: RICH }, svg); LL.text(svg, 52, 34, 'full of oxygen', { 'font-size': 12, fill: 'currentColor' });
        LL.svg('ellipse', { cx: 40, cy: 52, rx: 7, ry: 5, fill: POOR }, svg); LL.text(svg, 52, 56, 'oxygen dropped off', { 'font-size': 12, fill: 'currentColor' }); }
      LL.text(svg, 630, 266, 'heart: ' + R.hr + ' beats/min', { 'text-anchor': 'end', 'font-size': 13, 'font-weight': 700, fill: P });
      LL.text(svg, 630, 286, 'breathing: ' + R.bpm + ' breaths/min', { 'text-anchor': 'end', 'font-size': 13, 'font-weight': 700, fill: C });
      LL.text(svg, 10, 286, st.ex < .15 ? 'resting' : st.ex < .6 ? 'walking' : 'running', { 'font-size': 15, 'font-weight': 700, fill: 'currentColor' });
    }
    function tick(dt) { var R = rates(); st.s += dt / R.cycle; st.br += dt * R.bpm / 60; st.beat += dt * R.hr / 60; }
    function loop(ts) { if (!last) last = ts; var dt = Math.min(.05, (ts - last) / 1000); last = ts; tick(dt); if (visible) draw(); raf = requestAnimationFrame(loop); }
    if (!LL.reducedMotion) raf = requestAnimationFrame(loop);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(el);
    var cancel = function () {};
    function ex(v, dur) { var from = st.ex; cancel(); cancel = LL.tween(dur, function (t) { st.ex = from + (v - from) * t; if (LL.reducedMotion) draw(); }); }
    xIn.addEventListener('input', function () { st.ex = +xIn.value / 100; var R = rates(); el.querySelector('[data-val]').textContent = st.ex < .15 ? 'resting' : st.ex < .6 ? 'walking' : 'running'; draw(); });
    var pred = LL.predict(el, function () { if (player.i === 2) player.go(3); });
    var steps = ['Your blood travels in a figure of eight. The heart pumps it up to the lungs and back, then out round the body and back again.',
      'Follow the outlined cell. In the lungs it picks up oxygen and turns bright red. In the muscles it drops the oxygen off and turns dark red. (Blood is never blue.)',
      'Predict: when you start running, your muscles need much more oxygen. What changes?',
      'Both speed up together. The heart beats faster, so cells go round faster. You breathe faster, so the lungs can refill every cell with oxygen in time.',
      'That is two body systems working as a team: the respiratory system (lungs) brings oxygen in, and the circulatory system (heart, blood, vessels) delivers it.',
      'Your turn: drag from resting to running. Watch the heart rate, the breathing rate and the speed of the cells.'];
    var player = LL.player(el, {
      steps: steps,
      gate: function (k) { return k > 2 && pred.choice === null ? 'Make your prediction first (or skip it).' : null; },
      show: function (i) {
        cancel(); run.hidden = i !== 5; st.track = i === 1 || i === 3;
        if (i === 3 && pred.choice && pred.choice !== 'skip') steps[3] = (pred.choice === 'both' ? 'You predicted it: ' : 'In fact ') + 'both speed up together. The heart beats faster, so cells go round faster. You breathe faster, so the lungs can refill every cell with oxygen in time.';
        if (i < 3) { st.ex = 0; }
        if (i === 3) ex(.9, 2400);
        if (i === 4) ex(.5, 800);
        if (i === 5) { st.ex = +xIn.value / 100; }
        if (LL.reducedMotion) { st.s = .12; draw(); }
      }
    });
  };
})();
