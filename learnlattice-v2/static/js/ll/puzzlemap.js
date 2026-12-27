/* Puzzle map: every situation in a logic puzzle is a dot; moves are lines; the shortest route is found by spreading out one move at a time.
   Three puzzles share it: water jugs (5 L and 3 L, make 4), crossing the river (3 adults, 3 children), the broken calculator (keys 1, 5, +, x). */
(function () {
  LL.mods.puzzlemap = function (el) {
    var svg = el.querySelector('[data-svg]'), pad = el.querySelector('[data-pad]'), tabs = el.querySelectorAll('[data-puzzle]');
    var C = LL.css(el, '--copper', '#1F6FB2'), G = LL.css(el, '--chlorophyll', '#2E7A4C'), I = LL.css(el, '--iodine', '#A0550C'), P = LL.css(el, '--phenol', '#C0186A'), Y = LL.css(el, '--highlighter', '#FFE14D'), CARD = LL.css(el, '--surface-card', '#fff');
    var mode = (el.querySelector('[data-puzzle][aria-pressed="true"]') || tabs[0]).getAttribute('data-puzzle');
    var st = {}, cancel = function () {};

    /* ---------- puzzle definitions ---------- */
    var PZ = {
      jugs: {
        start: [0, 0], goal: function (s) { return s[0] === 4 || s[1] === 4; },
        moves: [['Fill 5', function (s) { return [5, s[1]]; }], ['Fill 3', function (s) { return [s[0], 3]; }], ['Empty 5', function (s) { return [0, s[1]]; }], ['Empty 3', function (s) { return [s[0], 0]; }],
          ['Pour 5 → 3', function (s) { var t = Math.min(s[0], 3 - s[1]); return [s[0] - t, s[1] + t]; }], ['Pour 3 → 5', function (s) { var t = Math.min(s[1], 5 - s[0]); return [s[0] + t, s[1] - t]; }]],
        key: function (s) { return s.join(','); }, cols: 6, rows: 4, xy: function (s) { return [s[0], s[1]]; },
        axis: ['litres in the 5 L jug', 'litres in the 3 L jug'],
        steps: ['Two jugs, 5 L and 3 L, with no markings. Every possible situation is a dot on the map: litres in the big jug across, litres in the small jug up.',
          'Predict before you try: what is the fewest number of moves to measure exactly 4 litres?',
          'Your turn: fill, empty and pour. Each move draws a line on the map. Aim for any dot in the 4 column.',
          'The shortest route: check every dot 1 move away, then 2 moves, then 3… The first time you reach a 4, that is the fewest. It is 6 moves.',
          'Look where the dots are: only round the edge of the map. After every move one jug is empty or full, so there are very few places to stand. That is why a map beats guessing.'],
        q: 'what is the fewest number of moves to measure exactly 4 litres?', ans: 6
      },
      river: {
        start: [3, 3, 0], goal: function (s) { return s[0] === 0 && s[1] === 0 && s[2] === 1; },
        moves: [['1 adult rows', function (s) { return boat(s, 1, 0); }], ['1 child rows', function (s) { return boat(s, 0, 1); }], ['2 children row', function (s) { return boat(s, 0, 2); }]],
        key: function (s) { return s.join(','); }, cols: 4, rows: 4, xy: function (s) { return [s[0], s[1]]; },
        axis: ['adults still on the start bank', 'children still on the start bank'],
        steps: ['Three adults, three children, one boat that holds 1 adult or up to 2 children. Each dot is how many adults and children are still on the start bank.',
          'Predict before you try: what is the fewest number of crossings to get everyone across?',
          'Your turn: choose who rows. Somebody always has to bring the boat back. Can you reach the bottom-left corner, with nobody left behind?',
          'The shortest route, found by spreading out one crossing at a time: 15 crossings. The children do most of the rowing!',
          'The pattern: two children row over, one rows back, an adult rows over, a child rows back. That 4-crossing loop moves one adult, and it repeats three times.'],
        q: 'what is the fewest number of crossings to get everyone across?', ans: 15
      },
      calc: {
        steps: ['A broken calculator: only 1, 5, + and × work, and it works left to right. Every number from 1 to 30 is a square on the map.',
          'Predict: which number from 1 to 30 needs the most key presses?',
          'Your turn: press keys to make numbers. Each number you make lights up its square with your number of presses.',
          'The fewest presses for every number, found by building up from cheap numbers. Darker means more presses. 29 is the hardest: 11 presses, because 11 can be typed as one number.',
          'Notice the shortcuts: typing 11 or 15 is only 2 presses, and × jumps a long way. Typing 1 + 5 × 5 from left to right makes 30 in just 5 presses, but 29 needs 11.'],
        q: 'which number from 1 to 30 needs the most key presses?', ans: 29
      }
    };
    function boat(s, a, c) {
      var side = s[2]; /* 0: boat at start bank */
      if (side === 0) { if (s[0] < a || s[1] < c) return null; return [s[0] - a, s[1] - c, 1]; }
      if (3 - s[0] < a || 3 - s[1] < c) return null; return [s[0] + a, s[1] + c, 0];
    }
    function bfs(pz) {
      var prev = {}, q = [pz.start], k0 = pz.key(pz.start); prev[k0] = null; var seen = {}; seen[k0] = pz.start;
      while (q.length) { var u = q.shift(); if (pz.goal(u)) { var path = [], k = pz.key(u); while (k !== null) { path.unshift(seen[k]); k = prev[k]; } return path; }
        pz.moves.forEach(function (m) { var v = m[1](u); if (!v) return; var kv = pz.key(v); if (!(kv in prev)) { prev[kv] = pz.key(u); seen[kv] = v; q.push(v); } }); }
      return [];
    }
    function reachable(pz) { var out = {}, q = [pz.start]; out[pz.key(pz.start)] = pz.start; while (q.length) { var u = q.shift(); pz.moves.forEach(function (m) { var v = m[1](u); if (v && !(pz.key(v) in out)) { out[pz.key(v)] = v; q.push(v); } }); } return out; }
    /* calculator: fewest presses, left-to-right */
    var CALC = (function () {
      var nums = { 1: 1, 5: 1, 11: 2, 15: 2, 51: 2, 55: 2, 111: 3, 115: 3, 151: 3, 155: 3, 511: 3, 515: 3, 551: 3, 555: 3 }, dist = {}, todo = [];
      Object.keys(nums).forEach(function (n) { todo.push([nums[n], +n]); });
      while (todo.length) { todo.sort(function (a, b) { return a[0] - b[0]; }); var t = todo.shift(), d = t[0], v = t[1]; if (dist[v]) continue; dist[v] = d;
        Object.keys(nums).forEach(function (n) { [v + +n, v * +n].forEach(function (w) { if (w <= 1000 && !dist[w]) todo.push([d + 1 + nums[n], w]); }); }); }
      return dist;
    })();

    /* ---------- drawing ---------- */
    function grid(pz, ox, oy, cell) {
      var reach = reachable(pz), g = LL.svg('g', {}, svg);
      for (var x = 0; x < pz.cols; x++) for (var y = 0; y < pz.rows; y++) {
        var cx = ox + x * cell, cy = oy - y * cell, ok = Object.keys(reach).some(function (k) { var p = pz.xy(reach[k]); return p[0] === x && p[1] === y; });
        LL.svg('circle', { cx: cx, cy: cy, r: ok ? 9 : 3, fill: ok ? CARD : 'currentColor', stroke: 'currentColor', 'stroke-width': ok ? 2 : 0, opacity: ok ? 1 : .35 }, g);
      }
      for (x = 0; x < pz.cols; x++) LL.text(g, ox + x * cell, oy + 26, x, { 'text-anchor': 'middle', 'font-size': 13, fill: 'currentColor' });
      for (y = 0; y < pz.rows; y++) LL.text(g, ox - 22, oy - y * cell + 5, y, { 'text-anchor': 'middle', 'font-size': 13, fill: 'currentColor' });
      LL.text(g, ox + (pz.cols - 1) * cell / 2, oy + 46, pz.axis[0], { 'text-anchor': 'middle', 'font-size': 13, fill: 'currentColor' });
      LL.text(g, ox - 40, oy - (pz.rows - 1) * cell / 2, pz.axis[1], { 'text-anchor': 'middle', 'font-size': 13, fill: 'currentColor', transform: 'rotate(-90 ' + (ox - 40) + ' ' + (oy - (pz.rows - 1) * cell / 2) + ')' });
      if (mode === 'jugs') LL.svg('rect', { x: ox + 4 * cell - 16, y: oy - 3 * cell - 16, width: 32, height: 3 * cell + 32, rx: 16, fill: Y, 'fill-opacity': .45, stroke: 'none' }, g).parentNode.insertBefore(g.lastChild, g.firstChild);
      if (mode === 'river') LL.svg('circle', { cx: ox, cy: oy, r: 18, fill: Y, 'fill-opacity': .55 }, g).parentNode.insertBefore(g.lastChild, g.firstChild);
    }
    function trail(pz, path, ox, oy, cell, col, upto) {
      var pts = path.slice(0, upto == null ? path.length : upto).map(function (s) { var p = pz.xy(s); return [ox + p[0] * cell, oy - p[1] * cell]; });
      if (pts.length > 1) LL.svg('polyline', { points: pts.map(function (p) { return p.join(','); }).join(' '), fill: 'none', stroke: col, 'stroke-width': 4, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', opacity: .85 }, svg);
      if (pts.length) { var e = pts[pts.length - 1]; LL.svg('circle', { cx: e[0], cy: e[1], r: 11, fill: col }, svg); }
    }
    function jugsPic(s) {
      [[5, 70, 200, 60, 150], [3, 170, 200, 44, 90]].forEach(function (j, k) {
        var cap = j[0], x = j[1], b = j[2], w = j[3], h = j[4], lvl = s[k] / cap * h;
        LL.svg('rect', { x: x, y: b - lvl, width: w, height: lvl, fill: C, 'fill-opacity': .55 }, svg);
        LL.svg('path', { d: 'M' + x + ' ' + (b - h) + ' V' + b + ' H' + (x + w) + ' V' + (b - h), fill: 'none', stroke: 'currentColor', 'stroke-width': 2.6, 'stroke-linecap': 'round' }, svg);
        LL.text(svg, x + w / 2, b + 22, s[k] + ' of ' + cap + ' L', { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: 'currentColor' });
      });
    }
    function riverPic(s) {
      LL.svg('rect', { x: 80, y: 40, width: 70, height: 200, fill: C, 'fill-opacity': .22 }, svg);
      LL.text(svg, 115, 258, 'river', { 'text-anchor': 'middle', 'font-size': 13, fill: C, 'font-weight': 700 });
      function people(n, m, x) { for (var i = 0; i < n; i++) person(x, 70 + i * 34, 1); for (i = 0; i < m; i++) person(x + 28, 78 + i * 34, .7); }
      function person(x, y, sz) { LL.svg('circle', { cx: x, cy: y, r: 7 * sz, fill: sz < 1 ? G : I }, svg); LL.svg('rect', { x: x - 6 * sz, y: y + 8 * sz, width: 12 * sz, height: 14 * sz, rx: 4, fill: sz < 1 ? G : I }, svg); }
      people(s[0], s[1], 26); people(3 - s[0], 3 - s[1], 168);
      LL.svg('path', { d: 'M' + (s[2] ? 128 : 84) + ' 205 h22 l-4 9 h-14 z', fill: 'currentColor' }, svg);
      LL.text(svg, 40, 30, 'start', { 'font-size': 13, fill: 'currentColor' }); LL.text(svg, 170, 30, 'other side', { 'font-size': 13, fill: 'currentColor' });
      LL.text(svg, 115, 285, 'adults ' + 'orange · children green', { 'text-anchor': 'middle', 'font-size': 12, fill: 'currentColor' });
    }
    function calcPic(made, showAll) {
      var max = 11;
      for (var n = 1; n <= 30; n++) {
        var x = 300 + ((n - 1) % 10) * 32, y = 60 + Math.floor((n - 1) / 10) * 56, d = showAll ? CALC[n] : made[n];
        LL.svg('rect', { x: x, y: y, width: 28, height: 48, rx: 3, fill: d ? (n === 29 && showAll ? P : C) : CARD, 'fill-opacity': d ? .2 + .8 * d / max : 1, stroke: 'currentColor', 'stroke-width': 1.4 }, svg);
        LL.text(svg, x + 14, y + 20, n, { 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: 'currentColor' });
        if (d) LL.text(svg, x + 14, y + 40, d, { 'text-anchor': 'middle', 'font-size': 12, fill: 'currentColor' });
      }
      LL.text(svg, 460, 248, 'small number on a square = presses used', { 'text-anchor': 'middle', 'font-size': 13, fill: 'currentColor' });
      LL.svg('rect', { x: 30, y: 60, width: 220, height: 64, rx: 6, fill: CARD, stroke: 'currentColor', 'stroke-width': 2 }, svg);
      LL.text(svg, 240, 104, st.disp || '0', { 'text-anchor': 'end', 'font-size': 30, 'font-weight': 700, fill: 'currentColor', 'font-family': 'monospace' });
      LL.text(svg, 40, 150, 'keys pressed: ' + (st.keys || ''), { 'font-size': 14, fill: 'currentColor' });
      LL.text(svg, 40, 172, 'presses: ' + (st.presses || 0), { 'font-size': 14, 'font-weight': 700, fill: 'currentColor' });
    }
    function draw() {
      LL.clear(svg); var pz = PZ[mode];
      if (mode === 'calc') return calcPic(st.made || {}, st.view === 'best');
      var ox = mode === 'jugs' ? 360 : 380, oy = 240, cell = mode === 'jugs' ? 50 : 60;
      var shown = st.view === 'best' && st.best.length ? st.best[Math.max(0, Math.min(st.upto, st.best.length) - 1)] : st.s;
      if (mode === 'jugs') jugsPic(shown); else riverPic(shown);
      grid(pz, ox, oy, cell);
      if (st.view === 'best') trail(pz, st.best, ox, oy, cell, G, st.upto); else trail(pz, st.path, ox, oy, cell, P);
      LL.text(svg, 620, 24, (st.view === 'best' ? 'shortest route: ' + (Math.min(st.upto, st.best.length) - 1) : 'your moves: ' + (st.path.length - 1)), { 'text-anchor': 'end', 'font-size': 16, 'font-weight': 700, fill: st.view === 'best' ? G : P });
    }
    function reset() { cancel(); var pz = PZ[mode]; st = { s: pz.start ? pz.start.slice() : null, path: pz.start ? [pz.start.slice()] : [], view: 'play', made: {}, disp: '', keys: '', presses: 0, acc: null, op: null, cur: '' };
      if (pz.start) { st.best = bfs(pz); st.upto = st.best.length; } buildPad(); draw(); }
    function buildPad() {
      var pz = PZ[mode];
      if (mode === 'calc') pad.innerHTML = ['1', '5', '+', '×', 'C'].map(function (k) { return '<button type="button" class="ll-btn" data-k="' + k + '">' + (k === 'C' ? 'Clear' : k) + '</button>'; }).join('');
      else pad.innerHTML = pz.moves.map(function (m, i) { return '<button type="button" class="ll-btn" data-m="' + i + '">' + m[0] + '</button>'; }).join('') + '<button type="button" class="ll-btn" data-undo>Undo</button><button type="button" class="ll-btn" data-reset>Start again</button>';
    }
    pad.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; var pz = PZ[mode], cap = el.querySelector('[data-caption]');
      if (b.hasAttribute('data-reset')) { reset(); return; }
      if (b.hasAttribute('data-undo')) { if (st.path.length > 1) { st.path.pop(); st.s = st.path[st.path.length - 1].slice(); draw(); } return; }
      if (b.hasAttribute('data-m')) {
        var v = pz.moves[+b.getAttribute('data-m')][1](st.s);
        if (!v || pz.key(v) === pz.key(st.s)) { cap.textContent = mode === 'river' ? 'Not possible: those people are not on the same side as the boat.' : 'That move changes nothing. Try another.'; return; }
        st.s = v; st.path.push(v.slice()); st.view = 'play'; draw();
        if (pz.goal(v)) cap.innerHTML = '<b>Solved in ' + (st.path.length - 1) + ' moves.</b> ' + (st.path.length - 1 === pz.ans ? 'That is the shortest possible!' : 'Can you do it in fewer? Press Next to see the shortest route.');
        return;
      }
      var k = b.getAttribute('data-k');
      if (k === 'C') { st.disp = ''; st.keys = ''; st.presses = 0; st.acc = null; st.op = null; st.cur = ''; draw(); return; }
      st.presses++; st.keys += k;
      if (k === '1' || k === '5') { st.cur += k; st.disp = st.cur; }
      else { var val = +st.cur || 0; st.acc = st.acc == null ? val : (st.op === '+' ? st.acc + val : st.acc * val); st.op = k === '+' ? '+' : '*'; st.cur = ''; st.disp = String(st.acc); }
      var now = st.cur ? (st.acc == null ? +st.cur : (st.op === '+' ? st.acc + +st.cur : st.acc * +st.cur)) : null;
      if (now && now <= 30 && (!st.made[now] || st.made[now] > st.presses)) st.made[now] = st.presses;
      draw();
      if (now) cap.innerHTML = 'Made <b>' + now + '</b> in ' + st.presses + ' presses' + (now <= 30 ? (st.presses === CALC[now] ? ': the fewest possible!' : ' (it can be done in ' + CALC[now] + ').') : '.');
    });
    tabs.forEach(function (t) { t.addEventListener('click', function () { tabs.forEach(function (o) { o.setAttribute('aria-pressed', o === t ? 'true' : 'false'); }); mode = t.getAttribute('data-puzzle'); setQ(); reset(); player.go(0); }); });
    function setQ() { var q = el.querySelector('.lv-predict-q'); if (q) q.innerHTML = '<b>Predict first:</b> ' + PZ[mode].q; var ch = el.querySelectorAll('[data-choice]'); var opts = { jugs: ['4', '6', '8', 'never'], river: ['9', '11', '15', 'never'], calc: ['19', '23', '29', '30'] }[mode];
      ch.forEach(function (b, i) { b.setAttribute('data-choice', opts[i]); b.textContent = opts[i] === 'never' ? 'It cannot be done' : opts[i]; }); }
    var pred = LL.predict(el, function () { if (player.i === 1) player.go(2); });
    var steps = PZ[mode].steps.slice();
    var player = LL.player(el, {
      steps: steps,
      gate: function (k) { return k > 1 && pred.choice === null ? 'Make your prediction first (or skip it).' : null; },
      show: function (i) {
        var pz = PZ[mode]; for (var j = 0; j < steps.length; j++) steps[j] = pz.steps[j];
        if (i === 3 && pred.choice && pred.choice !== 'skip') steps[3] = (String(pz.ans) === pred.choice ? 'You predicted it! ' : 'You predicted ' + (pred.choice === 'never' ? 'impossible' : pred.choice) + '. ') + pz.steps[3];
        pad.hidden = i !== 2; cancel();
        if (i < 2) { reset(); pad.hidden = true; }
        if (i === 3) { st.view = 'best';
          if (mode === 'calc') { draw(); return; }
          st.upto = 1; draw(); var n = st.best.length; cancel = LL.tween(n * 380, function (t) { st.upto = Math.max(1, Math.round(1 + t * (n - 1))); draw(); }); }
        if (i === 4) { cancel(); st.view = 'best'; st.upto = st.best ? st.best.length : 0; draw(); }
        if (i === 2) { st.view = 'play'; draw(); }
      }
    });
    setQ(); reset(); pad.hidden = true;
  };
})();
