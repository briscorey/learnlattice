/* The locker problem: 100 students toggle lockers; the square numbers stay open because their factors do not all pair up. */
(function () {
  LL.mods.lockers = function (el) {
    var svg = el.querySelector('[data-svg]');
    var C = LL.css(el, '--copper', '#1F6FB2'), G = LL.css(el, '--chlorophyll', '#2E7A4C'), I = LL.css(el, '--iodine', '#A0550C'), P = LL.css(el, '--phenol', '#C0186A'), Y = LL.css(el, '--highlighter', '#FFE14D'), CARD = LL.css(el, '--surface-card', '#fff');
    var st = { students: 0, pick: null, tap: false }, cancel = function () {};
    function open(n, s) { var c = 0; for (var k = 1; k <= Math.min(s, n); k++) if (n % k === 0) c++; return c % 2 === 1; }
    function factors(n) { var f = []; for (var k = 1; k <= n; k++) if (n % k === 0) f.push(k); return f; }
    function draw() {
      LL.clear(svg);
      var w = 23, h = 22, ox = 18, oy = 34;
      LL.text(svg, ox + 5 * w, 22, st.students ? 'after student ' + st.students : '100 closed lockers', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: 'currentColor' });
      for (var n = 1; n <= 100; n++) {
        var x = ox + ((n - 1) % 10) * w, y = oy + Math.floor((n - 1) / 10) * h, o = open(n, st.students), hit = st.students && n % st.students === 0 && st.students < 100;
        var g = LL.svg('g', { 'data-n': n, style: st.tap ? 'cursor:pointer' : '' }, svg);
        LL.svg('rect', { x: x, y: y, width: w - 3, height: h - 3, rx: 2, fill: o ? Y : CARD, stroke: n === st.pick ? P : hit ? I : 'currentColor', 'stroke-width': n === st.pick || hit ? 2.6 : 1 }, g);
        LL.text(g, x + (w - 3) / 2, y + 14, n, { 'text-anchor': 'middle', 'font-size': 10, 'font-weight': o ? 700 : 400, fill: 'currentColor' });
      }
      LL.svg('rect', { x: ox, y: 268, width: 14, height: 12, fill: Y, stroke: 'currentColor' }, svg); LL.text(svg, ox + 20, 279, 'open', { 'font-size': 12, fill: 'currentColor' });
      LL.svg('rect', { x: ox + 70, y: 268, width: 14, height: 12, fill: CARD, stroke: 'currentColor' }, svg); LL.text(svg, ox + 90, 279, 'closed', { 'font-size': 12, fill: 'currentColor' });
      if (!st.pick) return;
      var n2 = st.pick, f = factors(n2), X = 290;
      LL.text(svg, X, 30, 'Locker ' + n2 + ' is touched by students ' + f.join(', '), { 'font-size': 14, 'font-weight': 700, fill: 'currentColor' });
      LL.text(svg, X, 50, f.length + ' touches, so it ends ' + (f.length % 2 ? 'OPEN' : 'closed'), { 'font-size': 14, 'font-weight': 700, fill: f.length % 2 ? G : 'currentColor' });
      var pairs = []; f.forEach(function (a) { if (a <= n2 / a) pairs.push([a, n2 / a]); });
      var sc = Math.min(10, 150 / Math.max.apply(null, pairs.map(function (p) { return p[1]; }))), x = X, y = 70;
      pairs.forEach(function (p) {
        var ww = p[1] * sc, hh = p[0] * sc, sq = p[0] === p[1];
        if (x + ww > 630) { x = X; y += 70; }
        LL.svg('rect', { x: x, y: y, width: ww, height: Math.max(hh, 4), fill: sq ? P : C, 'fill-opacity': .55, stroke: 'currentColor', 'stroke-width': 1.4 }, svg);
        LL.text(svg, x + ww / 2, y + Math.max(hh, 4) + 16, p[0] + ' × ' + p[1] + (sq ? ' (a pair with itself!)' : ''), { 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: sq ? P : 'currentColor' });
        x += Math.max(ww, sq ? 130 : 60) + 20;
      });
    }
    svg.addEventListener('click', function (e) { if (!st.tap) return; var g = e.target.closest('[data-n]'); if (!g) return; st.pick = +g.getAttribute('data-n'); draw(); });
    function students(from, to, dur) { cancel(); cancel = LL.tween(dur, function (t) { st.students = Math.round(from + t * (to - from)); draw(); }); }
    var pred = LL.predict(el, function () { if (player.i === 2) player.go(3); });
    var steps = ['100 closed lockers and 100 students. Student 1 opens every locker.',
      'Student 2 closes every 2nd locker. Student 3 changes every 3rd locker: opens it if it is closed, closes it if it is open. The orange outlines are the lockers that student just changed.',
      'Predict: after all 100 students have passed, which lockers will be open?',
      'All 100 students have passed. The open lockers are 1, 4, 9, 16, 25, 36, 49, 64, 81 and 100: the square numbers.',
      'Why? Locker 12 is touched by students 1, 2, 3, 4, 6 and 12: six times, so it ends closed. Its factors come in pairs: 1 × 12, 2 × 6, 3 × 4.',
      'A square like 16 has a pair that doubles up: 4 × 4. So it has an odd number of factors (1, 2, 4, 8, 16) and ends open.',
      'Your turn: tap any locker to see its factor pairs and who touched it.'];
    var player = LL.player(el, {
      steps: steps,
      gate: function (k) { return k > 2 && pred.choice === null ? 'Make your prediction first (or skip it).' : null; },
      show: function (i) {
        cancel(); st.tap = i === 6; if (i < 4) st.pick = null;
        if (i === 3 && pred.choice && pred.choice !== 'skip') steps[3] = (pred.choice === 'squares' ? 'You predicted it! ' : 'Not what you predicted: ') + 'the open lockers are 1, 4, 9, 16, 25, 36, 49, 64, 81 and 100, the square numbers.';
        if (i === 0) { st.students = 0; draw(); students(0, 1, 700); }
        if (i === 1) students(1, 3, 1400);
        if (i === 2) { st.students = 3; draw(); }
        if (i === 3) students(3, 100, 4200);
        if (i === 4) { st.students = 100; st.pick = 12; draw(); }
        if (i === 5) { st.students = 100; st.pick = 16; draw(); }
        if (i === 6) { st.students = 100; draw(); }
      }
    });
  };
})();
