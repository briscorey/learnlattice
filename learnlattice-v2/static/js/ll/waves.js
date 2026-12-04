/* See the sound: air particles jiggle in place while compressions travel; the wavy graph is a picture of the squashing; amplitude = loudness, frequency = pitch. */
(function () {
  LL.mods.waves = function (el) {
    var svg = el.querySelector('[data-svg]'), run = el.querySelector('[data-run]'), aIn = el.querySelector('[data-a]'), fIn = el.querySelector('[data-f]');
    var C = LL.css(el, '--copper', '#1F6FB2'), G = LL.css(el, '--chlorophyll', '#2E7A4C'), I = LL.css(el, '--iodine', '#A0550C'), P = LL.css(el, '--phenol', '#C0186A'), Y = LL.css(el, '--highlighter', '#FFE14D');
    var st = { A: 1, f: 1, graph: false, track: false, lam: false, t: 0, label: '' }, raf = null, last = 0, visible = true;
    var X0 = 96, X1 = 624, COLS = 44, ROWS = 4;
    function draw() {
      LL.clear(svg);
      var k = 2 * Math.PI / (190 / st.f), w = 2 * Math.PI * 0.55 * st.f, amp = 4.5 * st.A, ph = w * st.t;
      /* speaker */
      var cone = amp * Math.sin(-ph) * .6;
      LL.svg('rect', { x: 18, y: 50, width: 30, height: 70, rx: 4, fill: 'currentColor', opacity: .8 }, svg);
      LL.svg('path', { d: 'M48 62 L' + (70 + cone) + ' 40 V130 L48 108 Z', fill: C, 'fill-opacity': .6, stroke: 'currentColor', 'stroke-width': 2 }, svg);
      LL.text(svg, 46, 152, 'speaker', { 'text-anchor': 'middle', 'font-size': 12, fill: 'currentColor' });
      /* particles */
      var sp = (X1 - X0) / COLS;
      for (var r = 0; r < ROWS; r++) for (var c = 0; c < COLS; c++) {
        var x0 = X0 + c * sp + (r % 2) * sp / 2, dx = amp * Math.sin(k * (x0 - X0) - ph), hl = st.track && r === 1 && c === 20;
        LL.svg('circle', { cx: x0 + dx, cy: 46 + r * 26, r: hl ? 6 : 4, fill: hl ? P : 'currentColor', opacity: hl ? 1 : .7 }, svg);
        if (hl) { LL.svg('line', { x1: x0, y1: 36, x2: x0, y2: 136, stroke: P, 'stroke-width': 1.2, 'stroke-dasharray': '3 3' }, svg); LL.text(svg, x0, 30, 'its home spot', { 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: P }); }
      }
      LL.text(svg, X1, 160, 'air particles', { 'text-anchor': 'end', 'font-size': 12, fill: 'currentColor' });
      if (!st.graph) return;
      /* pressure graph: high where particles are squashed */
      var yc = 228, H = 9 * st.A, pts = [];
      for (var x = X0; x <= X1; x += 4) pts.push(x + ',' + (yc + H * Math.cos(k * (x - X0) - ph)));
      LL.svg('line', { x1: X0, y1: yc, x2: X1, y2: yc, stroke: 'currentColor', 'stroke-width': 1, opacity: .4 }, svg);
      LL.svg('polyline', { points: pts.join(' '), fill: 'none', stroke: G, 'stroke-width': 3.2, 'stroke-linejoin': 'round' }, svg);
      LL.text(svg, X0 - 8, yc - 22, 'squashed', { 'text-anchor': 'end', 'font-size': 11, fill: G, 'font-weight': 700 });
      LL.text(svg, X0 - 8, yc + 30, 'spread out', { 'text-anchor': 'end', 'font-size': 11, fill: G, 'font-weight': 700 });
      if (st.lam) { var lam = 190 / st.f, xs = X0 + (((ph + Math.PI) / k) % lam), y = yc - H - 16;
        LL.svg('path', { d: 'M' + xs + ' ' + (y + 6) + ' V' + y + ' H' + (xs + lam) + ' V' + (y + 6), fill: 'none', stroke: I, 'stroke-width': 2.4 }, svg);
        LL.text(svg, xs + lam / 2, y - 6, 'one wavelength', { 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: I }); }
      LL.text(svg, X1, 290, 'loudness (amplitude) ×' + st.A.toFixed(1) + '   ·   pitch (frequency) ×' + st.f.toFixed(1), { 'text-anchor': 'end', 'font-size': 13, 'font-weight': 700, fill: 'currentColor' });
    }
    function loop(ts) { if (!last) last = ts; st.t += Math.min(50, ts - last) / 1000; last = ts; if (visible) draw(); raf = requestAnimationFrame(loop); }
    if (LL.reducedMotion) { st.t = .3; } else raf = requestAnimationFrame(loop);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(el);
    function to(key, v, dur) { var from = st[key]; return LL.tween(dur, function (t) { st[key] = from + (v - from) * t; if (LL.reducedMotion) draw(); }); }
    var cancel = function () {};
    function sync() { st.A = +aIn.value; st.f = +fIn.value; el.querySelector('[data-av]').textContent = st.A.toFixed(1); el.querySelector('[data-fv]').textContent = st.f.toFixed(1); draw(); }
    aIn.addEventListener('input', sync); fIn.addEventListener('input', sync);
    var pred = LL.predict(el, function () { if (player.i === 1) player.go(2); });
    var steps = ['A vibrating speaker pushes on the air. The particles bunch up (compressions) and spread out, and that pattern races away from the speaker.',
      'Predict: does the air itself travel from the speaker to your ear?',
      'Follow the pink particle. It never leaves its home spot: it just jiggles back and forth. The squashes move along, carrying energy, but the air stays put.',
      'The wavy line is a picture of the same thing: high where the particles are squashed, low where they are spread out. One squash to the next is one wavelength.',
      'Make the speaker vibrate harder: the particles squash harder and the line gets taller. Bigger amplitude means a louder sound.',
      'Make it vibrate faster: the squashes come closer together. Shorter wavelength, higher frequency, higher pitch.',
      'Your turn: change the loudness and the pitch. Can you make a quiet high note? A loud low one?'];
    var player = LL.player(el, {
      steps: steps,
      gate: function (k) { return k > 1 && pred.choice === null ? 'Make your prediction first (or skip it).' : null; },
      show: function (i) {
        cancel(); run.hidden = i !== 6; st.track = i === 2 || i === 3; st.graph = i >= 3; st.lam = i === 3 || i === 5;
        if (i === 2 && pred.choice && pred.choice !== 'skip') steps[2] = (pred.choice === 'energy' ? 'You predicted it. Follow' : 'Not quite. Follow') + ' the pink particle. It never leaves its home spot: it just jiggles back and forth. The squashes move along, carrying energy, but the air stays put.';
        if (i < 4) { st.A = 1; st.f = 1; }
        if (i === 4) { st.f = 1; cancel = to('A', 2, 1400); }
        if (i === 5) { st.A = 1.4; cancel = to('f', 2, 1400); }
        if (i === 6) { aIn.value = st.A.toFixed(1); fIn.value = st.f.toFixed(1); sync(); }
        draw();
      }
    });
  };
})();
