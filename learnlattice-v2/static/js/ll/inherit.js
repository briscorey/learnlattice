/* Pass it on: each parent gives one of its two gene copies at random; the Punnett square shows the four equal chances; breeding 100 gives about, not exactly, the expected numbers. Pea flowers (Mendel): purple P beats white p. */
(function () {
  LL.mods.inherit = function (el) {
    var svg = el.querySelector('[data-svg]'), run = el.querySelector('[data-run]');
    var C = LL.css(el, '--copper', '#1F6FB2'), G = LL.css(el, '--chlorophyll', '#2E7A4C'), I = LL.css(el, '--iodine', '#A0550C'), P = LL.css(el, '--phenol', '#C0186A'), Y = LL.css(el, '--highlighter', '#FFE14D'), CARD = LL.css(el, '--surface-card', '#fff');
    var PUR = '#7B3FA0', WHI = '#F4F1FA';
    var st = { a: 'Pp', b: 'Pp', split: 0, grid: 0, kids: [], n: 0 }, cancel = function () {};
    function col(g) { return g.indexOf('P') >= 0 ? PUR : WHI; }
    function flower(x, y, g, r, lab) {
      for (var k = 0; k < 5; k++) { var a = k * 2 * Math.PI / 5 - Math.PI / 2; LL.svg('ellipse', { cx: x + r * .62 * Math.cos(a), cy: y + r * .62 * Math.sin(a), rx: r * .48, ry: r * .34, transform: 'rotate(' + (a * 180 / Math.PI) + ' ' + (x + r * .62 * Math.cos(a)) + ' ' + (y + r * .62 * Math.sin(a)) + ')', fill: col(g), stroke: 'currentColor', 'stroke-width': 1.4 }, svg); }
      LL.svg('circle', { cx: x, cy: y, r: r * .3, fill: Y, stroke: 'currentColor', 'stroke-width': 1.2 }, svg);
      if (lab) LL.text(svg, x, y + r + 18, lab, { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: 'currentColor' });
    }
    function gene(x, y, a) { LL.svg('rect', { x: x - 13, y: y - 13, width: 26, height: 26, rx: 13, fill: a === 'P' ? PUR : WHI, stroke: 'currentColor', 'stroke-width': 1.6 }, svg); LL.text(svg, x, y + 5, a, { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: a === 'P' ? '#fff' : '#1F2A2E' }); }
    function draw() {
      LL.clear(svg);
      flower(70, 48, st.a, 26, 'parent ' + st.a); flower(250, 48, st.b, 26, 'parent ' + st.b);
      LL.text(svg, 160, 54, '×', { 'text-anchor': 'middle', 'font-size': 26, fill: 'currentColor' });
      var gx = 90, gy = 140, cs = 64;
      if (st.split > 0) { /* gametes */
        for (var k = 0; k < 2; k++) { gene(gx + cs / 2 + k * cs, gy - 22 + (1 - st.split) * -40, st.b[k]); gene(gx - 22 + (1 - st.split) * -20, gy + cs / 2 + k * cs, st.a[k]); }
        LL.text(svg, gx + 2 * cs + 8, gy - 18, 'sex cells', { 'text-anchor': 'start', 'font-size': 11, fill: 'currentColor' });
        LL.text(svg, gx - 48, gy + cs, 'from ' + st.a, { 'text-anchor': 'middle', 'font-size': 11, fill: 'currentColor', transform: 'rotate(-90 ' + (gx - 48) + ' ' + (gy + cs) + ')' });
      }
      for (var r = 0; r < 2; r++) for (var c = 0; c < 2; c++) {
        var i = r * 2 + c, show = st.grid > i, g = st.a[r] + st.b[c], x = gx + c * cs, y = gy + r * cs;
        LL.svg('rect', { x: x, y: y, width: cs, height: cs, fill: show ? (g === 'pp' ? Y : CARD) : 'none', 'fill-opacity': show && g === 'pp' ? .5 : 1, stroke: 'currentColor', 'stroke-width': 1.6, opacity: st.split > 0 ? 1 : 0 }, svg);
        if (show) { flower(x + cs / 2, y + cs / 2 - 6, g, 14); LL.text(svg, x + cs / 2, y + cs - 6, g.split('').sort().join(''), { 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: 'currentColor' }); }
      }
      if (st.grid >= 4) { var w = [st.a[0] + st.b[0], st.a[0] + st.b[1], st.a[1] + st.b[0], st.a[1] + st.b[1]].filter(function (g) { return g === 'pp'; }).length;
        LL.text(svg, gx + cs, gy + 2 * cs + 24, 'white: ' + w + ' in 4 = ' + w * 25 + '%', { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: w ? I : G }); }
      /* offspring */
      if (st.kids.length || st.n) {
        var X = 340, Y0 = 46, s = 26, white = 0;
        for (var j = 0; j < st.n; j++) { var kg = st.kids[j]; if (kg === 'pp') white++;
          var kx = X + (j % 10) * s, ky = Y0 + Math.floor(j / 10) * 22; LL.svg('circle', { cx: kx + s / 2, cy: ky + 8, r: 8.5, fill: col(kg), stroke: 'currentColor', 'stroke-width': 1.2 }, svg); }
        LL.text(svg, X + 5 * s, 34, st.n + ' offspring', { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: 'currentColor' });
        LL.text(svg, X + 5 * s, 282, 'purple ' + (st.n - white) + '   ·   white ' + white, { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: 'currentColor' });
      }
    }
    function breed(dur) { cancel(); st.kids = []; for (var j = 0; j < 100; j++) st.kids.push(st.a[Math.random() < .5 ? 0 : 1] + st.b[Math.random() < .5 ? 0 : 1]); st.n = 0; cancel = LL.tween(dur, function (t) { st.n = Math.round(t * 100); draw(); }); }
    function setPar(which, g) { st[which] = g; el.querySelectorAll('[data-par="' + which + '"]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-g') === g ? 'true' : 'false'); }); st.kids = []; st.n = 0; st.split = 1; st.grid = 4; draw(); }
    el.querySelectorAll('[data-par]').forEach(function (b) { b.addEventListener('click', function () { setPar(b.getAttribute('data-par'), b.getAttribute('data-g')); }); });
    el.querySelector('[data-go]').addEventListener('click', function () { breed(1600); });
    var pred = LL.predict(el, function () { if (player.i === 2) player.go(3); });
    var steps = ['Pea flowers, like the ones Gregor Mendel studied. Each plant has two copies of the gene for flower colour. Purple (P) wins over white (p), so a Pp plant looks purple.',
      'Each parent passes on just ONE of its two copies, chosen at random, in each sex cell.',
      'Predict: two purple Pp parents have 100 offspring. About how many will be white?',
      'The Punnett square shows the four equally likely pairings. Only pp has no purple copy, so only 1 in 4 is white.',
      'Breed 100 offspring at random: close to 25 white, but rarely exactly 25. Chance makes every family different.',
      'Contrasting case: a PP parent with a pp parent. Every offspring gets one P, so every flower is purple, even though each one carries a hidden white copy.',
      'Your turn: choose each parent\'s genes, then breed 100 offspring.'];
    var player = LL.player(el, {
      steps: steps,
      gate: function (k) { return k > 2 && pred.choice === null ? 'Make your prediction first (or skip it).' : null; },
      show: function (i) {
        cancel(); run.hidden = i !== 6;
        if (i === 3 && pred.choice && pred.choice !== 'skip') steps[3] = (pred.choice === '25' ? 'You predicted it. ' : 'You predicted about ' + pred.choice + '. ') + 'The Punnett square shows the four equally likely pairings. Only pp has no purple copy, so only 1 in 4 is white.';
        if (i < 5) { st.a = 'Pp'; st.b = 'Pp'; }
        if (i === 0) { st.split = 0; st.grid = 0; st.kids = []; st.n = 0; draw(); }
        if (i === 1) { st.grid = 0; st.kids = []; st.n = 0; cancel = LL.tween(1200, function (t) { st.split = Math.max(.01, t); draw(); }); }
        if (i === 2) { st.split = 1; st.grid = 0; st.kids = []; st.n = 0; draw(); }
        if (i === 3) { st.split = 1; st.kids = []; st.n = 0; cancel = LL.tween(1600, function (t) { st.grid = Math.round(t * 4); draw(); }); }
        if (i === 4) { st.split = 1; st.grid = 4; breed(2200); }
        if (i === 5) { st.a = 'PP'; st.b = 'pp'; st.split = 1; st.grid = 4; breed(2000); }
        if (i === 6) { setPar('a', 'Pp'); setPar('b', 'pp'); }
      }
    });
  };
})();
