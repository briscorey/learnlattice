/* Lab: Paper chromatography of inks. Who wrote the mystery note?
 * Five spots on a 10 cm strip, start line 1.5 cm from the bottom, solvent front rising to about 8 cm:
 *   front(t) = 8 x (1 - exp(-t / tau)), tau = 90 s for water, 160 s for ethanol.
 * Each dye has its own Rf in each solvent (illustrative values): spot distance = Rf x front distance.
 * Permanent marker does not dissolve in water (Rf 0) but does in ethanol.
 * A start line drawn in ballpoint pen dissolves too and smears up the paper; pencil does not.
 */
(function (root) {
  'use strict';
  var DYES = {
    blue: { col: '#2f5fd0', rf: { water: 0.72, ethanol: 0.55 } },
    red: { col: '#d43a5a', rf: { water: 0.45, ethanol: 0.66 } },
    yellow: { col: '#e8c21c', rf: { water: 0.88, ethanol: 0.74 } },
    purple: { col: '#7a3fb0', rf: { water: 0.28, ethanol: 0.40 } },
    black: { col: '#2b2b2b', rf: { water: 0, ethanol: 0.62 } }
  };
  var LANES = [
    { id: 'A', name: 'Black pen A', dyes: ['blue', 'red', 'yellow'] },
    { id: 'B', name: 'Black pen B', dyes: ['purple', 'blue', 'yellow'] },
    { id: 'C', name: 'Green felt-tip', dyes: ['blue', 'yellow'] },
    { id: 'P', name: 'Permanent marker', dyes: ['black'] },
    { id: 'M', name: 'Mystery note', dyes: ['purple', 'blue', 'yellow'] }
  ];
  function front(t, solvent) { return 8 * (1 - Math.exp(-t / (solvent === 'water' ? 90 : 160))); }
  function spots(lane, solvent, f) {
    return LANES.filter(function (l) { return l.id === lane; })[0].dyes
      .map(function (d) { return { dye: d, rf: DYES[d].rf[solvent], dist: DYES[d].rf[solvent] * f }; })
      .sort(function (a, b) { return a.dist - b.dist; });
  }
  var MODEL = { DYES: DYES, LANES: LANES, front: front, spots: spots };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;
  var r1 = function (v) { return Math.round(v * 10) / 10; };

  root.LLLab.register('chromatography', {
    title: 'Paper chromatography',
    mode: 'timed', maxTime: 600,
    controls: [
      { id: 'solvent', label: 'Solvent', type: 'select', value: 'water', options: [{ v: 'water', label: 'Water' }, { v: 'ethanol', label: 'Ethanol' }] },
      { id: 'line', label: 'Start line drawn in', type: 'select', value: 'pencil', options: [{ v: 'pencil', label: 'Pencil' }, { v: 'pen', label: 'Ballpoint pen' }] }
    ],
    actions: LANES.map(function (l) { return { id: 'm' + l.id, label: 'Measure ' + l.name, record: true }; }),
    init: function () { return { t: 0, lane: 'A' }; },
    step: function (s, dt) { return { t: s.t + dt, lane: s.lane }; },
    act: function (s, id) { return { t: s.t, lane: id.slice(1) }; },
    done: function (s, p) { return front(s.t, p.solvent) > 7.95; },
    readings: function (s, p) {
      var f = front(s.t, p.solvent), lane = LANES.filter(function (l) { return l.id === s.lane; })[0];
      var sp = spots(s.lane, p.solvent, f), moved = sp.filter(function (x) { return x.dist > 0.05; });
      var out = { lane: lane.name, front: r1(f), n: moved.length, colours: moved.map(function (x) { return x.dye; }).join(', ') || 'none moved' };
      [0, 1, 2].forEach(function (i) {
        var x = moved[i];
        out['d' + i] = x ? r1(x.dist) : null;
        out['rf' + i] = x && f > 0.2 ? Math.round(r1(x.dist) / r1(f) * 100) / 100 : null;
      });
      return out;
    },
    readoutText: function (r) { return 'Solvent front: ' + r.front.toFixed(1) + ' cm from the start line  ·  Selected: ' + r.lane; },
    columns: [{ key: 'lane', label: 'Ink' }, { key: 'front', label: 'Solvent front (cm)', dp: 1 }, { key: 'colours', label: 'Spots, lowest first' },
      { key: 'd0', label: 'Spot 1 (cm)', dp: 1 }, { key: 'rf0', label: 'Rf 1', dp: 2 }, { key: 'd1', label: 'Spot 2 (cm)', dp: 1 }, { key: 'rf1', label: 'Rf 2', dp: 2 }, { key: 'd2', label: 'Spot 3 (cm)', dp: 1 }, { key: 'rf2', label: 'Rf 3', dp: 2 }],
    graph: { type: 'bars', groupBySeries: true, xLabel: 'Spots, lowest first', yLabel: 'Rf value', yMax: 1,
      bars: [{ key: 'rf0', label: 'Spot 1' }, { key: 'rf1', label: 'Spot 2' }, { key: 'rf2', label: 'Spot 3' }],
      series: function (p, r) { return r.lane + ' (' + p.solvent + ')'; } },
    notes: 'Rf = distance moved by the spot ÷ distance moved by the solvent, both from the start line. The Rf values here are illustrative, not measured for real brands. Wait for the solvent to rise most of the way, then use the Measure buttons: each one adds that ink\'s spots to the table.',

    bench: function (g, s, p) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, f = front(s.t, p.solvent), sc = 26, bottom = 330, start = bottom - 1.5 * sc, x0 = 120, lw = 60, pw = LANES.length * lw + 20;
      A.bench(g);
      A.beaker(g, { x: 270, y: 356, w: 370, h: 296, level: 0.11, col: p.solvent === 'water' ? '#9ec9ea' : '#bfe5cb', op: 0.6, marks: false, inside: function () {
        S('rect', { x: x0 - 20, y: bottom - 10 * sc, width: pw, height: 10 * sc, fill: '#fdfcf7', stroke: '#e2dccb', filter: 'url(#ll-shadow)' }, g);
        if (s.t > 0) S('rect', { x: x0 - 20, y: start - f * sc, width: pw, height: f * sc + 1.5 * sc, fill: p.solvent === 'water' ? '#cfe4f5' : '#dcefe2', 'fill-opacity': 0.7 }, g);
        S('line', { x1: x0 - 20, x2: x0 - 20 + pw, y1: start - f * sc, y2: start - f * sc, stroke: '#1F6FB2', 'stroke-dasharray': '5 3', 'stroke-width': 1.5 }, g);
        if (p.line === 'pencil') S('line', { x1: x0 - 14, x2: x0 + LANES.length * lw - 6, y1: start, y2: start, stroke: '#888', 'stroke-width': 1.2 }, g);
        else {
          S('line', { x1: x0 - 14, x2: x0 + LANES.length * lw - 6, y1: start, y2: start, stroke: '#2f5fd0', 'stroke-width': 1.4, opacity: s.t > 0 ? 0.35 : 1 }, g);
          if (s.t > 0) S('rect', { x: x0 - 14, y: start - f * 0.7 * sc, width: LANES.length * lw + 8, height: f * 0.7 * sc, fill: '#2f5fd0', 'fill-opacity': 0.12 }, g);
        }
        LANES.forEach(function (l, i) {
          var cx = x0 + i * lw + lw / 2 - 10;
          if (s.t <= 0) S('circle', { cx: cx, cy: start, r: 5, fill: l.id === 'C' ? '#2e9a52' : '#222' }, g);
          spots(l.id, p.solvent, f).forEach(function (sp) {
            var y = start - sp.dist * sc;
            S('ellipse', { cx: cx, cy: y, rx: 4 + sp.dist * 1.4, ry: 3 + sp.dist * 0.9, fill: DYES[sp.dye].col, 'fill-opacity': sp.dist > 0.05 ? 0.8 : 0.9 }, g);
          });
          S('text', { x: cx, y: bottom - 10 * sc + 18, 'text-anchor': 'middle', style: 'font-size:13px;font-weight:800;fill:' + (l.id === s.lane ? '#7E22CE' : '#475569') }, g).textContent = l.id;
        });
      } });
      // glass rod and clips holding the paper
      S('rect', { x: 70, y: bottom - 10 * sc - 12, width: 400, height: 8, rx: 4, fill: 'url(#ll-glass)', stroke: '#9cbfdc' }, g);
      [x0 - 8, x0 + pw - 52].forEach(function (x) { S('rect', { x: x, y: bottom - 10 * sc - 14, width: 22, height: 14, rx: 3, fill: '#C2410C' }, g); });
      S('text', { x: x0 - 16, y: start - f * sc - 5, style: 'fill:#1F6FB2;font-size:11px;font-weight:800' }, g).textContent = 'front';
      S('text', { x: x0 - 16, y: start + 14, style: 'fill:#475569;font-size:11px;font-weight:800' }, g).textContent = 'start';
      // ink key
      S('rect', { x: 476, y: 108, width: 158, height: 30 + LANES.length * 22, rx: 12, fill: 'var(--lab-card)', stroke: 'var(--lab-line)', filter: 'url(#ll-shadow)' }, g);
      S('text', { x: 490, y: 130, class: 'value', style: 'font-size:14px' }, g).textContent = 'Inks';
      LANES.forEach(function (l, i) { S('text', { x: 490, y: 154 + i * 22, class: 'label', style: 'font-size:12px;font-weight:' + (l.id === s.lane ? 800 : 500) }, g).textContent = l.id + ': ' + l.name; });
    },

    particles: {
      focus: function (st, p) { return { x: 130, y: 291 - front(st.t, p.solvent) * 26 * 0.6, r: 22 }; },
      legend: [{ color: '#2f5fd0', label: 'Dye that sticks less to paper' }, { color: '#7a3fb0', label: 'Dye that sticks more' }, { color: '#9cc7e8', label: 'Solvent' }],
      init: function (p, w, h, r) {
        var ps = []; for (var i = 0; i < 40; i++) ps.push({ x: r() * w, y: h - r() * 60, k: 'sol' });
        for (i = 0; i < 10; i++) ps.push({ x: 60 + r() * 60, y: h - 70, k: i % 2 ? 'blue' : 'purple', stuck: 0 });
        return { ps: ps, r: r };
      },
      frame: function (P, s, p, dt, w, h, g) {
        var f = front(s.t, p.solvent) / 8, top = h - 20 - f * (h - 40), r = P.r;
        g.strokeStyle = '#e6dfcc'; g.lineWidth = 1; for (var x = 10; x < w; x += 18) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 6, h); g.stroke(); }
        g.fillStyle = 'rgba(158,201,234,.18)'; g.fillRect(0, top, w, h - top);
        P.ps.forEach(function (o) {
          if (o.k === 'sol') { o.y -= (s.t > 0 && s.t < 600 ? 40 : 0) * dt; if (o.y < top) o.y = h - r() * 20; }
          else if (s.t > 0) {
            var grip = o.k === 'purple' ? 0.75 : 0.35; // fraction of time stuck to the paper
            if (o.stuck > 0) o.stuck -= dt; else if (r() < grip * dt * 6) o.stuck = 0.4; else o.y -= 30 * dt * f * 1.2;
            o.y = Math.max(top + 6, o.y); o.x += (r() - 0.5) * 2;
          }
          g.beginPath(); g.arc(o.x, o.y, o.k === 'sol' ? 2.5 : 6, 0, 6.283);
          g.fillStyle = o.k === 'sol' ? '#9cc7e8' : o.k === 'blue' ? '#2f5fd0' : '#7a3fb0'; g.fill();
        });
        return 'The solvent soaks up the paper and carries the dyes with it. A dye that dissolves well and sticks less to the paper travels further, so the dyes in one ink separate.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
