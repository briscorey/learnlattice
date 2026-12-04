/* Energy you can count: a bouncing ball with energy stores as blocks; the total never changes. */
(function () {
  LL.mods.energy = function (el) {
    var svg = el.querySelector('[data-svg]');
    var C = { G: LL.css(el, '--iodine', '#A0550C'), K: LL.css(el, '--copper', '#1F6FB2'), T: LL.css(el, '--phenol', '#C0186A'), S: LL.css(el, '--chlorophyll', '#2E7A4C') };
    var NAMES = { G: 'gravity', K: 'kinetic', T: 'thermal', S: 'sound' };
    var st = { h: 1, G: 10, K: 0, T: 0, S: 0, sankey: false }, cancel = function () {};
    function draw() {
      LL.clear(svg); var g = LL.ink(svg);
      LL.svg('line', { x1: 30, y1: 270, x2: 290, y2: 270 }, g);
      for (var k = 0; k < 9; k++) LL.svg('line', { x1: 40 + k * 30, y1: 270, x2: 30 + k * 30, y2: 282, 'stroke-width': 1.2 }, g);
      var by = 254 - st.h * 200;
      LL.svg('circle', { cx: 160, cy: by, r: 16, fill: '#FFE45C', stroke: 'currentColor' }, g);
      LL.svg('line', { x1: 120, y1: 54, x2: 200, y2: 54, stroke: 'currentColor', 'stroke-dasharray': '4 4', 'stroke-width': 1.2 }, g);
      LL.text(svg, 206, 58, 'start', { 'font-size': 12, fill: 'currentColor' });
      if (!st.sankey) {
        ['G', 'K', 'T', 'S'].forEach(function (s, i) {
          var x = 340 + i * 74, v = st[s];
          for (var b = 0; b < 10; b++) {
            var f = Math.max(0, Math.min(1, v - b));
            LL.svg('rect', { x: x, y: 246 - b * 21, width: 50, height: 18, fill: 'none', stroke: 'currentColor', 'stroke-opacity': .25, 'stroke-width': 1 }, svg);
            if (f > 0) LL.svg('rect', { x: x, y: 246 - b * 21 + 18 * (1 - f), width: 50, height: 18 * f, fill: C[s], stroke: 'none' }, svg);
          }
          LL.text(svg, x + 25, 284, NAMES[s], { 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: C[s] });
        });
        var tot = st.G + st.K + st.T + st.S;
        LL.text(svg, 470, 22, 'total: ' + (Math.round(tot * 10) / 10) + ' blocks', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700, fill: 'currentColor' });
      } else {
        LL.text(svg, 330, 66, '10 in', { 'font-size': 16, 'font-weight': 700, fill: 'currentColor' });
        LL.svg('path', { d: 'M330 110 H420', stroke: C.K, 'stroke-width': 60, fill: 'none' }, svg);
        LL.svg('path', { d: 'M420 92 C480 92 500 70 610 70', stroke: C.G, 'stroke-width': 42, fill: 'none' }, svg);
        LL.svg('path', { d: 'M420 124 C480 124 500 150 610 150', stroke: C.T, 'stroke-width': 12, fill: 'none' }, svg);
        LL.svg('path', { d: 'M420 136 C470 140 500 210 610 214', stroke: C.S, 'stroke-width': 6, fill: 'none' }, svg);
        LL.text(svg, 612, 38, '7 back to gravity', { 'text-anchor': 'end', 'font-size': 14, 'font-weight': 700, fill: C.G });
        LL.text(svg, 612, 136, '2 thermal', { 'text-anchor': 'end', 'font-size': 14, 'font-weight': 700, fill: C.T });
        LL.text(svg, 612, 234, '1 sound', { 'text-anchor': 'end', 'font-size': 14, 'font-weight': 700, fill: C.S });
        LL.text(svg, 470, 270, 'arrow widths show the amount', { 'text-anchor': 'middle', 'font-size': 13, fill: 'currentColor' });
      }
    }
    function fall(from, to, top, lost) { /* move between heights; top = gravity blocks at height 1 of this bounce; lost = blocks already spread out */
      cancel();
      cancel = LL.tween(Math.abs(from - to) * 1300, function (t) {
        st.h = from + (to - from) * t; st.G = top * st.h; st.K = Math.max(0, 10 - lost - st.G); draw();
      });
    }
    function set(h, G, K, T, S) { cancel(); st.h = h; st.G = G; st.K = K; st.T = T; st.S = S; draw(); }
    function bounces() {
      cancel(); var n = 0, top = 1;
      (function one() {
        if (n >= 4) return;
        var lost = 10 - 10 * top, nextTop = top * 0.7, lostAfter = 10 - 10 * nextTop;
        cancel = LL.tween(top * 900, function (t) { st.h = top * (1 - t); st.G = 10 * st.h; st.K = 10 - lost - st.G; st.T = lost * 2 / 3; st.S = lost / 3; draw(); }, function () {
          cancel = LL.tween(nextTop * 900, function (t) { st.h = nextTop * t; st.G = 10 * st.h; st.T = lostAfter * 2 / 3; st.S = lostAfter / 3; st.K = 10 - st.G - st.T - st.S; draw(); }, function () { top = nextTop; n++; one(); });
        });
      })();
    }
    var pred = LL.predict(el, function () { if (player.i === 2) player.go(3); });
    var steps = [
      'Held high, the ball has 10 blocks of energy in its gravitational store.',
      'As it falls, blocks move from the gravitational store to the kinetic store.',
      'Just before it hits the ground, all 10 blocks are kinetic. Predict: why will the bounce be lower?',
      'At the bounce, 2 blocks spread out as heat and 1 as sound. Only 7 go back up, so the bounce is lower.',
      'An energy flow diagram of the bounce: the width of each arrow shows how much energy goes that way.',
      'Bounce after bounce, more energy ends up spread out as heat. The total is still 10: it is spread out, not used up.'
    ];
    var player = LL.player(el, {
      steps: steps,
      gate: function (k) { return k > 2 && pred.choice === null ? 'Make your prediction first (or skip it).' : null; },
      show: function (i) {
        st.sankey = i === 4;
        if (i === 3 && pred.choice && pred.choice !== 'skip') steps[3] = (pred.choice === 'spread' ? 'Right: ' : 'Not quite: ') + 'at the bounce, 2 blocks spread out as heat and 1 as sound. Only 7 go back up, so the bounce is lower.';
        if (i === 0) set(1, 10, 0, 0, 0);
        if (i === 1) { set(1, 10, 0, 0, 0); fall(1, 0.5, 10, 0); }
        if (i === 2) { set(0.5, 5, 5, 0, 0); fall(0.5, 0.02, 10, 0); }
        if (i === 3) { set(0, 0, 7, 2, 1); cancel = LL.tween(900, function (t) { st.h = 0.7 * t; st.G = 7 * t; st.K = 7 - st.G; draw(); }); }
        if (i === 4) set(0.7, 7, 0, 2, 1);
        if (i === 5) bounces();
      }
    });
  };
})();
