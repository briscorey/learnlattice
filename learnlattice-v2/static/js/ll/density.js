/* Float or sink: mass against volume, with the liquid as a line. Below the line floats, above it sinks; the peeled orange crosses the line. */
(function () {
  LL.mods.density = function (el) {
    var svg = el.querySelector('[data-svg]'), run = el.querySelector('[data-run]'), mIn = el.querySelector('[data-m]'), vIn = el.querySelector('[data-v]'), liqBtns = el.querySelectorAll('[data-liq]');
    var C = LL.css(el, '--copper', '#1F6FB2'), G = LL.css(el, '--chlorophyll', '#2E7A4C'), I = LL.css(el, '--iodine', '#A0550C'), P = LL.css(el, '--phenol', '#C0186A'), Y = LL.css(el, '--highlighter', '#FFE14D'), CARD = LL.css(el, '--surface-card', '#fff');
    var LIQ = { water: [1, 'fresh water', C], salt: [1.2, 'very salty water', G], oil: [0.92, 'cooking oil', Y] };
    var OBJ = { wood: ['wooden block', 60, 100, I], steel: ['steel bolt', 39, 5, '#7A8288'], orange: ['orange with peel', 200, 240, '#F08A24'], peeled: ['peeled orange', 170, 160, '#F5B041'], mine: ['your object', 120, 150, P] };
    var st = { liq: 'water', show: [], drop: 1, cur: null }, cancel = function () {};
    function dens(o) { return OBJ[o][1] / OBJ[o][2]; }
    function tank() {
      var L = LIQ[st.liq], x0 = 30, x1 = 250, top = 100, bot = 272;
      LL.svg('rect', { x: x0, y: top, width: x1 - x0, height: bot - top, fill: L[2], 'fill-opacity': .28 }, svg);
      LL.svg('path', { d: 'M' + x0 + ' 60 V' + bot + ' H' + x1 + ' V60', fill: 'none', stroke: 'currentColor', 'stroke-width': 2.6 }, svg);
      LL.text(svg, x0 + 8, top - 8, L[1] + ': ' + L[0].toFixed(2) + ' g/cm³', { 'text-anchor': 'start', 'font-size': 12, 'font-weight': 700, fill: 'currentColor' });
      var o = st.cur; if (!o) return;
      var d = dens(o), side = Math.max(14, Math.min(64, 11 * Math.cbrt(OBJ[o][2]))), cx = (x0 + x1) / 2, floats = d < L[0];
      var restY = floats ? top - side + side * (d / L[0]) : bot - side, y = 20 + (restY - 20) * st.drop;
      if (o === 'orange' || o === 'peeled') LL.svg('circle', { cx: cx, cy: y + side / 2, r: side / 2, fill: OBJ[o][3], stroke: 'currentColor', 'stroke-width': 2, 'stroke-dasharray': o === 'orange' ? '2 3' : '' }, svg);
      else LL.svg('rect', { x: cx - side / 2, y: y, width: side, height: side, rx: 3, fill: OBJ[o][3], stroke: 'currentColor', 'stroke-width': 2 }, svg);
      if (st.drop > .99) {
        LL.text(svg, (x0 + x1) / 2, 40, floats ? 'floats: ' + Math.round(d / L[0] * 100) + '% under the surface' : 'sinks to the bottom', { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: floats ? G : P });
        if (floats) LL.svg('line', { x1: x0, y1: top, x2: x1, y2: top, stroke: L[2], 'stroke-width': 2.6 }, svg);
      }
    }
    function graph() {
      var X0 = 320, X1 = 620, Y0 = 268, Y1 = 36, MAX = 300, L = LIQ[st.liq];
      function px(v) { return X0 + v / MAX * (X1 - X0); } function py(m) { return Y0 - m / MAX * (Y0 - Y1); }
      var lx = Math.min(MAX, MAX / L[0]);
      var ex = px(lx), ey = py(lx * L[0]), onTop = L[0] >= 1;
      LL.svg('polygon', { points: (onTop ? [X0, Y0, ex, ey, X0, Y1] : [X0, Y0, ex, ey, X1, Y1, X0, Y1]).join(' '), fill: P, 'fill-opacity': .1 }, svg);
      LL.svg('polygon', { points: (onTop ? [X0, Y0, ex, ey, X1, Y1, X1, Y0] : [X0, Y0, ex, ey, X1, Y0]).join(' '), fill: G, 'fill-opacity': .1 }, svg);
      LL.svg('line', { x1: X0, y1: Y0, x2: px(lx), y2: py(lx * L[0]), stroke: L[2] === Y ? I : L[2], 'stroke-width': 3 }, svg);
      LL.svg('path', { d: 'M' + X0 + ' ' + Y1 + ' V' + Y0 + ' H' + X1, fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, svg);
      LL.text(svg, (X0 + X1) / 2, Y0 + 26, 'volume (cm³)', { 'text-anchor': 'middle', 'font-size': 12, fill: 'currentColor' });
      LL.text(svg, X0 - 10, Y1 - 10, 'mass (g)', { 'font-size': 12, fill: 'currentColor' });
      [0, 100, 200, 300].forEach(function (t) { LL.text(svg, px(t), Y0 + 13, t, { 'text-anchor': 'middle', 'font-size': 10, fill: 'currentColor' }); LL.text(svg, X0 - 5, py(t) + 4, t, { 'text-anchor': 'end', 'font-size': 10, fill: 'currentColor' }); });
      LL.text(svg, X0 + 40, Y1 + 18, 'SINKS: heavier than the same volume of liquid', { 'font-size': 11, 'font-weight': 700, fill: P });
      LL.text(svg, X1 - 6, Y0 - 12, 'FLOATS', { 'text-anchor': 'end', 'font-size': 11, 'font-weight': 700, fill: G });
      LL.text(svg, px(Math.min(lx, 110)) + 8, py(Math.min(lx, 110) * L[0]) + 16, L[1], { 'font-size': 11, 'font-weight': 700, fill: 'currentColor' });
      st.show.forEach(function (o) { var ob = OBJ[o], x = px(Math.min(MAX, ob[2])), y = py(Math.min(MAX, ob[1]));
        LL.svg('circle', { cx: x, cy: y, r: o === st.cur ? 8 : 6, fill: ob[3], stroke: 'currentColor', 'stroke-width': 1.6 }, svg);
        var lft = ob[2] > 150; LL.text(svg, x + (lft ? -10 : 10), y + (o === 'peeled' ? 16 : -6), ob[0] + ' ' + dens(o).toFixed(2), { 'text-anchor': lft ? 'end' : 'start', 'font-size': 11, 'font-weight': 700, fill: 'currentColor' }); });
      if (st.peelArrow) { LL.svg('path', { d: 'M' + px(240) + ' ' + py(200) + ' L' + (px(160) + 8) + ' ' + (py(170) + 2), stroke: 'currentColor', 'stroke-width': 1.8, 'marker-end': '', 'stroke-dasharray': '5 3' }, svg);
        LL.text(svg, px(200), py(205) - 12, 'peel off: −30 g but −80 cm³', { 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: I }); }
    }
    function draw() { LL.clear(svg); tank(); graph(); }
    function drop(o) { cancel(); st.cur = o; if (st.show.indexOf(o) < 0) st.show.push(o); st.drop = 0; cancel = LL.tween(1100, function (t) { st.drop = t; draw(); }); }
    function sync() { OBJ.mine[1] = +mIn.value; OBJ.mine[2] = +vIn.value; el.querySelector('[data-mv]').textContent = mIn.value; el.querySelector('[data-vv]').textContent = vIn.value; st.cur = 'mine'; if (st.show.indexOf('mine') < 0) st.show.push('mine'); st.drop = 1; draw();
      el.querySelector('[data-caption]').innerHTML = 'Your object: ' + mIn.value + ' g ÷ ' + vIn.value + ' cm³ = <b>' + dens('mine').toFixed(2) + ' g/cm³</b>, so it ' + (dens('mine') < LIQ[st.liq][0] ? 'floats' : 'sinks') + ' in ' + LIQ[st.liq][1] + '.'; }
    mIn.addEventListener('input', sync); vIn.addEventListener('input', sync);
    liqBtns.forEach(function (b) { b.addEventListener('click', function () { liqBtns.forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); }); st.liq = b.getAttribute('data-liq'); sync(); }); });
    var pred = LL.predict(el, function () { if (player.i === 1) player.go(2); });
    var steps = ['Water: every 1 cm³ of water has a mass of 1 g. That is its density, 1 g/cm³. On the graph, water is this straight line.',
      'Predict: an orange floats in water. What happens when you peel it?',
      'A wooden block: 60 g in 100 cm³ = 0.6 g/cm³. It is below the water line, so it floats, with 60% of it under water.',
      'A steel bolt: only 39 g, but in just 5 cm³ = 7.8 g/cm³. Light, but far above the line, so it sinks. Heavy and light do not decide it: mass per cm³ does.',
      'The orange. Its peel is full of air pockets. With peel: 200 g in 240 cm³ = 0.83 g/cm³, so it floats. Peeled: 170 g in 160 cm³ = 1.06 g/cm³, so it sinks. Peeling lost a lot of volume but not much mass.',
      'Your turn: set a mass and a volume, then change the liquid. Salty water has a steeper line, so more things float in it.'];
    var player = LL.player(el, {
      steps: steps,
      gate: function (k) { return k > 1 && pred.choice === null ? 'Make your prediction first (or skip it).' : null; },
      show: function (i) {
        cancel(); run.hidden = i !== 5; st.peelArrow = i === 4;
        if (i === 4 && pred.choice && pred.choice !== 'skip') steps[4] = (pred.choice === 'sinks' ? 'You predicted it. ' : 'Surprise: it sinks. ') + 'The peel is full of air pockets. With peel: 200 g in 240 cm³ = 0.83 g/cm³, so it floats. Peeled: 170 g in 160 cm³ = 1.06 g/cm³, so it sinks. Peeling lost a lot of volume but not much mass.';
        if (i < 2) { st.liq = 'water'; st.show = []; st.cur = null; draw(); }
        if (i === 2) { st.show = []; drop('wood'); }
        if (i === 3) { st.show = ['wood']; drop('steel'); }
        if (i === 4) { st.show = ['wood', 'steel', 'orange']; st.cur = 'orange'; st.drop = 1; draw(); var t = setTimeout(function () { drop('peeled'); }, LL.reducedMotion ? 0 : 1200); cancel = function () { clearTimeout(t); }; }
        if (i === 5) { st.show = ['wood', 'steel', 'orange', 'peeled']; sync(); }
      }
    });
  };
})();
