/* From question to conclusion: sort variables, read the table, decide about the anomaly, fit, conclude. */
(function () {
  var TEMPS = [20, 30, 40, 50, 60, 70];
  var TRIALS = [[120, 117, 117], [93, 91, 92], [75, 73, 74], [62, 86, 60], [50, 48, 49], [41, 42, 40]];
  var fitY = function (x) { return 180.4 * Math.exp(-0.0212 * x); };
  LL.mods.pipeline = function (el) {
    var $ = function (s) { return el.querySelector(s); };
    var panels = { vars: $('[data-panel="vars"]'), data: $('[data-panel="data"]'), graph: $('[data-panel="graph"]'), concl: $('[data-panel="concl"]') };
    var pool = $('[data-bin="pool"]'), chips = [].slice.call(el.querySelectorAll('.lv-chip'));
    var tbody = $('[data-table] tbody'), decide = $('[data-decide]'), dnote = $('[data-decide-note]');
    var svg = $('[data-graph]'), fixChoice = null, lineMode = 'none', timers = [];
    var bad = LL.css(el, '--phenol', '#C0186A'), green = LL.css(el, '--chlorophyll', '#2E7A4C'), ink = 'currentColor';

    function showPanel(name) { Object.keys(panels).forEach(function (k) { panels[k].hidden = k !== name; }); }
    function clearTimers() { timers.forEach(clearTimeout); timers = []; }
    function sortChips(on, instant) {
      chips.forEach(function (c, i) {
        var dest = on ? $('[data-bin="' + c.getAttribute('data-var') + '"]') : pool;
        if (on && !instant && !LL.reducedMotion) timers.push(setTimeout(function () { dest.appendChild(c); c.classList.add('is-placed'); }, 220 * i));
        else { dest.appendChild(c); c.classList.toggle('is-placed', on); }
      });
    }
    function mean(i) {
      var t = TRIALS[i].slice();
      if (i === 3) { if (fixChoice === 'repeat') t[1] = 61; if (fixChoice === 'delete') t.splice(1, 1); }
      return t.reduce(function (a, b) { return a + b; }, 0) / t.length;
    }
    function fillTable(animate, withMeans) {
      LL.clear(tbody);
      TEMPS.forEach(function (T, i) {
        var tr = document.createElement('tr');
        var cells = '<th scope="row">' + T + '</th>' + TRIALS[i].map(function (v, j) {
          var odd = i === 3 && j === 1;
          var shown = odd && fixChoice === 'repeat' ? '<s>86</s> 61' : odd && fixChoice === 'delete' ? '<s>86</s>' : v;
          return '<td' + (odd ? ' class="is-odd"' : '') + '>' + shown + '</td>';
        }).join('') + '<td class="lv-mean">' + (withMeans ? (Math.round(mean(i) * 10) / 10) : '') + '</td>';
        tr.innerHTML = cells;
        if (animate && !LL.reducedMotion) { tr.style.opacity = 0; timers.push(setTimeout(function () { tr.style.opacity = 1; }, 260 * i)); }
        tbody.appendChild(tr);
      });
    }
    function drawGraph() {
      LL.clear(svg);
      var W = 520, H = 300, L = 56, R = 18, Tp = 16, B = 46;
      var X = function (v) { return L + (v - 10) / 70 * (W - L - R); }, Y = function (v) { return H - B - v / 130 * (H - Tp - B); };
      var g = LL.svg('g', { fill: ink, 'font-size': 13 }, svg);
      LL.svg('line', { x1: L, y1: H - B, x2: W - R, y2: H - B, stroke: ink, 'stroke-width': 1.6 }, g);
      LL.svg('line', { x1: L, y1: Tp, x2: L, y2: H - B, stroke: ink, 'stroke-width': 1.6 }, g);
      TEMPS.forEach(function (T) { LL.text(g, X(T), H - B + 18, T, { 'text-anchor': 'middle' }); });
      [0, 40, 80, 120].forEach(function (v) { LL.text(g, L - 8, Y(v) + 4, v, { 'text-anchor': 'end' }); });
      LL.text(g, (L + W - R) / 2, H - 8, 'Temperature (°C)', { 'text-anchor': 'middle', 'font-weight': 700 });
      LL.text(g, 14, (Tp + H - B) / 2, 'Mean time (s)', { 'text-anchor': 'middle', 'font-weight': 700, transform: 'rotate(-90 14 ' + (Tp + H - B) / 2 + ')' });
      var pts = TEMPS.map(function (T, i) { return [X(T), Y(mean(i))]; });
      if (lineMode === 'dots') LL.svg('path', { d: pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0] + ' ' + p[1]; }).join(''), fill: 'none', stroke: bad, 'stroke-width': 2.5, 'stroke-dasharray': '6 5' }, svg);
      if (lineMode === 'fit') {
        var d = ''; for (var x = 18; x <= 72; x += 1) d += (x === 18 ? 'M' : 'L') + X(x) + ' ' + Y(fitY(x));
        LL.svg('path', { d: d, fill: 'none', stroke: green, 'stroke-width': 3 }, svg);
      }
      pts.forEach(function (p, i) {
        var off = Math.abs(mean(i) - fitY(TEMPS[i])) > 5;
        var c = LL.svg('circle', { cx: p[0], cy: p[1], r: 6, fill: off ? bad : ink }, svg);
        LL.svg('title', {}, c).textContent = TEMPS[i] + ' °C: ' + (Math.round(mean(i) * 10) / 10) + ' s';
        if (off) LL.svg('circle', { cx: p[0], cy: p[1], r: 12, fill: 'none', stroke: bad, 'stroke-width': 2, 'stroke-dasharray': '3 3' }, svg);
      });
    }
    el.querySelectorAll('[data-fix]').forEach(function (b) {
      b.addEventListener('click', function () {
        fixChoice = b.getAttribute('data-fix');
        el.querySelectorAll('[data-fix]').forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
        dnote.textContent = fixChoice === 'repeat' ? 'Best choice: the repeat gives 61 s, close to the other two. Say why you repeated it in your evaluation.'
          : fixChoice === 'delete' ? 'Deleting it gives a mean of 61 s, but you lose a reading without knowing why. Repeating is better when you can.'
          : 'Keeping it drags the 50 °C mean up to 69 s, which breaks the pattern. Watch for it on the graph.';
        fillTable(false, true);
      });
    });
    el.querySelectorAll('[data-line]').forEach(function (b) {
      b.addEventListener('click', function () {
        lineMode = b.getAttribute('data-line');
        el.querySelectorAll('[data-line]').forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
        cap(lineMode === 'fit' ? 'A line of best fit follows the trend. It is a smooth curve here, and it does not have to touch every point.'
          : 'Dot to dot zigzags through every wobble in the data. Scientists draw the trend instead: try the line of best fit.');
        drawGraph();
      });
    });
    var capEl = $('[data-caption]');
    function cap(s) { capEl.textContent = s; }
    $('[data-check]').addEventListener('click', function () {
      var want = { t1: '20', t2: '70', dir: 'fell', s1: '118', s2: '41' }, ok = 0, n = 0;
      Object.keys(want).forEach(function (k) {
        var s = el.querySelector('[data-blank="' + k + '"]'); n++;
        var right = s.value === want[k]; s.classList.toggle('is-wrong', !right); s.classList.toggle('is-right', right); if (right) ok++;
      });
      $('[data-concl-note]').textContent = ok === n ? 'That is a conclusion with evidence: the direction, the range and numbers with units. For a 7–8, add the scientific reason and judge how reliable it is.'
        : ok + ' of ' + n + ' right. Check the highlighted blanks against the table.';
    });

    var pred = LL.predict(el, function () { player.go(1); });
    var steps = [
      'A fair test changes one thing, measures one thing and keeps everything else the same.',
      'The variables sorted: change the temperature, measure the time, keep the rest the same.',
      'Three trials at each temperature. Repeats show how reliable a reading is.',
      'One reading at 50 °C does not fit the other two. Decide what to do with it.',
      'Plot the means. Now: join the dots, or draw a line of best fit?',
      'Finish the conclusion. It has to use numbers from the table.'
    ];
    var player = LL.player(el, {
      steps: steps,
      gate: function (k) {
        if (k > 0 && pred.choice === null) return 'Make your prediction first (or skip it).';
        if (k > 3 && fixChoice === null) return 'Decide what to do with the odd reading first.';
        return null;
      },
      show: function (i) {
        clearTimers();
        if (i <= 1) { showPanel('vars'); sortChips(i === 1); } else sortChips(true, true);
        if (i === 1 && pred.choice && pred.choice !== 'skip') steps[1] = (pred.choice === 'temp' ? 'Right: ' : 'Not quite: ') + 'change the temperature, measure the time, keep the rest the same.';
        if (i === 2 || i === 3) { showPanel('data'); fillTable(i === 2, fixChoice !== null); decide.hidden = i !== 3; el.classList.toggle('show-odd', i === 3); }
        if (i === 4) { showPanel('graph'); drawGraph(); }
        if (i === 5) showPanel('concl');
      }
    });
  };
})();
