/* The bridges of Königsberg: try the walk, shrink the map to dots and lines, count lines at each dot (odd dots decide everything). */
(function () {
  LL.mods.bridges = function (el) {
    var svg = el.querySelector('[data-svg]'), pad = el.querySelector('[data-pad]');
    var C = LL.css(el, '--copper', '#1F6FB2'), G = LL.css(el, '--chlorophyll', '#2E7A4C'), I = LL.css(el, '--iodine', '#A0550C'), P = LL.css(el, '--phenol', '#C0186A'), Y = LL.css(el, '--highlighter', '#FFE14D'), CARD = LL.css(el, '--surface-card', '#fff');
    var NAMES = { A: 'north bank', B: 'south bank', C: 'island', D: 'east land' };
    var MAPP = { A: [320, 62], B: [320, 254], C: [200, 160], D: [530, 160] }, GRAPHP = { A: [250, 46], B: [250, 274], C: [250, 160], D: [470, 160] };
    var ALL = [['A', 'C', 1, [160, 118], -40], ['A', 'C', 2, [240, 118], 40], ['B', 'C', 3, [160, 202], 40], ['B', 'C', 4, [240, 202], -40], ['A', 'D', 5, [520, 117], 0], ['B', 'D', 6, [520, 203], 0], ['C', 'D', 7, [350, 160], 0]];
    var st = { edges: ALL, t: 0, at: null, used: [], deg: false, path: null, k: 0, tryit: false }, cancel = function () {};
    function lerp(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
    function pos(n) { return lerp(MAPP[n], GRAPHP[n], st.t); }
    function deg(n) { return st.edges.filter(function (e) { return e[0] === n || e[1] === n; }).length; }
    function draw() {
      LL.clear(svg); var mapA = 1 - st.t;
      if (mapA > .01) {
        var m = LL.svg('g', { opacity: mapA }, svg);
        LL.svg('rect', { x: 20, y: 105, width: 600, height: 110, fill: C, 'fill-opacity': .25 }, m);
        LL.svg('rect', { x: 20, y: 20, width: 600, height: 85, fill: G, 'fill-opacity': .18 }, m);
        LL.svg('rect', { x: 20, y: 215, width: 600, height: 80, fill: G, 'fill-opacity': .18 }, m);
        LL.svg('ellipse', { cx: 200, cy: 160, rx: 80, ry: 32, fill: G, 'fill-opacity': .3, stroke: G }, m);
        LL.svg('rect', { x: 430, y: 130, width: 190, height: 60, rx: 20, fill: G, 'fill-opacity': .3, stroke: G }, m);
        LL.text(m, 600, 158, 'river', { 'text-anchor': 'end', 'font-size': 12, fill: C, 'font-weight': 700, opacity: 0 });
        LL.text(m, 30, 160, 'river', { 'font-size': 13, fill: C, 'font-weight': 700 });
      }
      st.edges.forEach(function (e) {
        var a = pos(e[0]), b = pos(e[1]), used = st.used.indexOf(e[2]) >= 0, inPath = st.path && st.path.slice(0, st.k).indexOf(e[2]) >= 0, col = used || inPath ? P : 'currentColor';
        if (st.t > .01) { var mx = (a[0] + b[0]) / 2 + e[4] * st.t, my = (a[1] + b[1]) / 2; LL.svg('path', { d: 'M' + a[0] + ' ' + a[1] + ' Q' + mx + ' ' + my + ' ' + b[0] + ' ' + b[1], fill: 'none', stroke: col, 'stroke-width': used || inPath ? 5 : 3, opacity: st.t }, svg); }
        if (mapA > .01) { var q = e[3], vert = e[2] !== 7; LL.svg('rect', { x: q[0] - (vert ? 9 : 80), y: q[1] - (vert ? 14 : 8), width: vert ? 18 : 160, height: vert ? 28 : 16, rx: 3, fill: used ? P : I, opacity: mapA }, svg); }
        var lp = st.t > .5 ? [(a[0] + b[0]) / 2 + e[4] * .85, (a[1] + b[1]) / 2 - 6] : [e[3][0] + (e[2] === 7 ? 0 : 18), e[3][1] + (e[2] === 7 ? -12 : 5)];
        LL.text(svg, lp[0], lp[1], e[2], { 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: used ? P : 'currentColor' });
      });
      ['A', 'B', 'C', 'D'].forEach(function (n) {
        var p = pos(n), d = deg(n), odd = d % 2 === 1;
        if (st.t > .01) LL.svg('circle', { cx: p[0], cy: p[1], r: 13, fill: st.deg ? (odd ? P : G) : CARD, stroke: 'currentColor', 'stroke-width': 2, opacity: st.t }, svg);
        var gr = st.t > .5, right = n === 'D'; LL.text(svg, p[0] + (gr ? (right ? 22 : -46) : 0), p[1] + 5, NAMES[n], { 'text-anchor': gr ? (right ? 'start' : 'end') : 'middle', 'font-size': 13, fill: 'currentColor', 'font-weight': 700 });
        if (st.deg) LL.text(svg, p[0], p[1] + 5, d, { 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: '#fff' });
        if (st.at === n) LL.svg('circle', { cx: p[0], cy: p[1] - (st.t > .5 ? 0 : 22), r: 8, fill: Y, stroke: 'currentColor', 'stroke-width': 2 }, svg);
      });
      if (st.deg) { var odd = ['A', 'B', 'C', 'D'].filter(function (n) { return deg(n) % 2; }).length;
        LL.text(svg, 630, 24, odd + ' odd dots: ' + (odd === 0 ? 'a loop exists' : odd === 2 ? 'a route exists' : 'no route'), { 'text-anchor': 'end', 'font-size': 15, 'font-weight': 700, fill: odd > 2 ? P : G }); }
      if (st.tryit) LL.text(svg, 630, 24, 'bridges crossed: ' + st.used.length + ' of ' + st.edges.length, { 'text-anchor': 'end', 'font-size': 15, 'font-weight': 700, fill: 'currentColor' });
    }
    function buildPad() {
      pad.innerHTML = st.at === null ? '<span class="lv-pad-lab">Start on:</span>' + ['A', 'B', 'C', 'D'].map(function (n) { return '<button type="button" class="ll-btn" data-start="' + n + '">' + NAMES[n] + '</button>'; }).join('')
        : st.edges.map(function (e) { var ok = st.used.indexOf(e[2]) < 0 && (e[0] === st.at || e[1] === st.at); return '<button type="button" class="ll-btn" data-b="' + e[2] + '"' + (ok ? '' : ' disabled') + '>Bridge ' + e[2] + '</button>'; }).join('') + '<button type="button" class="ll-btn" data-reset>Start again</button>';
    }
    pad.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; var cap = el.querySelector('[data-caption]');
      if (b.hasAttribute('data-reset')) { st.at = null; st.used = []; buildPad(); draw(); return; }
      if (b.hasAttribute('data-start')) { st.at = b.getAttribute('data-start'); buildPad(); draw(); return; }
      var id = +b.getAttribute('data-b'), ed = st.edges.filter(function (x) { return x[2] === id; })[0];
      st.used.push(id); st.at = ed[0] === st.at ? ed[1] : ed[0]; buildPad(); draw();
      var left = st.edges.filter(function (x) { return st.used.indexOf(x[2]) < 0 && (x[0] === st.at || x[1] === st.at); }).length;
      if (st.used.length === st.edges.length) cap.innerHTML = '<b>Every bridge crossed exactly once!</b> You started and finished on the two odd dots.';
      else if (!left) cap.innerHTML = 'Stuck on the ' + NAMES[st.at] + ' with ' + (st.edges.length - st.used.length) + ' bridge(s) left. Start again, or press Next to see why.';
    });
    var pred = LL.predict(el, function () { if (player.i === 1) player.go(2); });
    var steps = ['Königsberg had 7 bridges joining four pieces of land. Can you walk across every bridge exactly once?',
      'Predict: is there a walk that crosses every bridge exactly once?',
      'Try it: choose where to start, then cross bridges one at a time. A bridge you have used turns pink.',
      'Euler\'s trick: shrink each piece of land to a dot and each bridge to a line. Distances and shapes do not matter, only what joins to what.',
      'Count the lines at each dot. Passing through a dot uses 2 lines, one in and one out, so every dot except the start and finish needs an even number. Here all four are odd (3, 3, 5, 3): no walk can work.',
      'Contrasting case: take away bridge 7. Now only 2 dots are odd, so a walk exists. It must start at one odd dot and finish at the other.',
      'Your turn: find that walk on the new map. Hint: start on an odd dot.'];
    var player = LL.player(el, {
      steps: steps,
      gate: function (k) { return k > 1 && pred.choice === null ? 'Make your prediction first (or skip it).' : null; },
      show: function (i) {
        cancel(); pad.hidden = !(i === 2 || i === 6); st.tryit = i === 2 || i === 6; st.path = null; st.deg = i === 4 || i === 5;
        if (i === 4 && pred.choice && pred.choice !== 'skip') steps[4] = (pred.choice === 'no' ? 'You predicted it: ' : 'Here is the surprise: ') + 'passing through a dot uses 2 lines, one in and one out, so every dot except the start and finish needs an even number. All four are odd (3, 3, 5, 3): no walk can work.';
        st.edges = i >= 5 ? ALL.slice(0, 6) : ALL; st.at = null; st.used = [];
        if (i <= 2) { st.t = 0; draw(); }
        if (i === 3) { var from = st.t; cancel = LL.tween(1800, function (t) { st.t = from + (1 - from) * t; draw(); }); }
        if (i === 4) { st.t = 1; draw(); }
        if (i === 5) { st.t = 1; st.path = [1, 2, 5, 6, 3, 4]; st.k = 0; draw(); cancel = LL.tween(3000, function (t) { st.k = Math.round(t * 6); draw(); }); }
        if (i === 6) { st.t = 0; draw(); }
        buildPad();
      }
    });
  };
})();
