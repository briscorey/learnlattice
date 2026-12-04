/* Lab: Design a filter to clean muddy water (Grade 7 Clean Water Challenge).
 * 200 cm3 of muddy water at about 400 NTU. Three kinds of dirt: coarse grit (40 NTU), silt (200 NTU), clay and colour (160 NTU).
 * Each layer removes a share of each kind that reaches it; fine layers clog if coarse grit reaches them.
 * Reference levels shown: about 4 to 5 NTU looks cloudy (WHO, 2017 turbidity brief); below 1 NTU is wanted before disinfection.
 * Filtered water can still carry microbes: this lab never calls water safe to drink.
 */
(function (root) {
  'use strict';
  var DIRT = { coarse: 40, silt: 200, clay: 160 };
  var MAT = {
    none: { label: 'Nothing', rem: [0, 0, 0], R: 0, fine: false, col: null },
    gravel: { label: 'Gravel', rem: [0.90, 0.10, 0.00], R: 0.2, fine: false, col: '#8d8a85' },
    coarse: { label: 'Coarse sand', rem: [0.98, 0.50, 0.05], R: 1.0, fine: false, col: '#d9b77a' },
    fine: { label: 'Fine sand', rem: [0.99, 0.85, 0.40], R: 3.0, fine: true, col: '#ead6a5' },
    charcoal: { label: 'Activated charcoal', rem: [0.95, 0.60, 0.75], R: 2.0, fine: true, col: '#3b3b3b' },
    cotton: { label: 'Cotton wool', rem: [0.90, 0.50, 0.15], R: 1.5, fine: true, col: '#f3f3f3' }
  };
  var PRE = { none: [0, 0, 0], settle: [0.90, 0.60, 0.10], alum: [0.95, 0.95, 0.90] };
  function design(p) {
    var layers = [p.l1, p.l2, p.l3].filter(function (m) { return m && m !== 'none'; });
    var left = PRE[p.pre].map(function (r) { return 1 - r; });
    var R = 0, clog = 0;
    layers.forEach(function (m) {
      var M = MAT[m];
      if (M.fine) clog += left[0] * M.rem[0] * 3;
      R += M.R;
      left = left.map(function (v, i) { return v * (1 - M.rem[i]); });
    });
    var ntu = DIRT.coarse * left[0] + DIRT.silt * left[1] + DIRT.clay * left[2];
    var time = layers.length ? 20 + 25 * R * (1 + clog) : 5;
    return { layers: layers, ntu: Math.round(ntu * 10) / 10, time: Math.round(time), left: left, clog: clog };
  }
  var MODEL = { DIRT: DIRT, MAT: MAT, PRE: PRE, design: design, COLLECT: 185 };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;
  var layerOpts = Object.keys(MAT).map(function (k) { return { v: k, label: MAT[k].label }; });
  function muddy(ntu) { var a = Math.min(0.9, 0.05 + Math.log10(1 + ntu) / 3.2); return 'rgba(140,100,55,' + a.toFixed(2) + ')'; }
  function name(p) { var d = design(p); return (d.layers.map(function (m) { return MAT[m].label.toLowerCase(); }).join(' / ') || 'no filter') + (p.pre === 'none' ? '' : p.pre === 'settle' ? ', settled first' : ', alum + settled'); }

  root.LLLab.register('water-filter', {
    title: 'Design a water filter',
    mode: 'timed', maxTime: 900, recordOnDone: true,
    controls: [
      { id: 'pre', label: 'Before filtering', type: 'select', value: 'none', options: [{ v: 'none', label: 'Pour straight in' }, { v: 'settle', label: 'Let it settle for 10 min' }, { v: 'alum', label: 'Add alum, then settle' }] },
      { id: 'l1', label: 'Top layer', type: 'select', value: 'gravel', options: layerOpts },
      { id: 'l2', label: 'Middle layer', type: 'select', value: 'coarse', options: layerOpts },
      { id: 'l3', label: 'Bottom layer', type: 'select', value: 'fine', options: layerOpts }
    ],
    init: function () { return { t: 0 }; },
    step: function (s, dt) { return { t: s.t + dt }; },
    done: function (s, p) { return s.t >= design(p).time; },
    readings: function (s, p) {
      var d = design(p), v = Math.round(MODEL.COLLECT * Math.min(1, s.t / d.time));
      return { pre: p.pre === 'none' ? 'none' : p.pre === 'settle' ? 'settled' : 'alum + settled', layers: d.layers.map(function (m) { return MAT[m].label; }).join(', ') || 'none',
        time: Math.round(s.t), vol: v, ntu: v > 0 ? d.ntu : null, flow: s.t >= d.time ? d.time : null };
    },
    readoutText: function (r) { return 'Time: ' + r.time + ' s  ·  Filtered water: ' + r.vol + ' cm³' + (r.ntu != null ? '  ·  Turbidity: ' + r.ntu.toFixed(1) + ' NTU' : ''); },
    columns: [{ key: 'pre', label: 'Before filtering' }, { key: 'layers', label: 'Layers, top to bottom' }, { key: 'flow', label: 'Time to filter (s)', dp: 0 }, { key: 'vol', label: 'Volume (cm³)', dp: 0 }, { key: 'ntu', label: 'Turbidity (NTU)', dp: 1 }],
    graph: { x: 'flow', y: 'ntu', xLabel: 'Time to filter 200 cm³ (s)', yLabel: 'Turbidity of filtered water (NTU)', join: false, xMax: function () { return 100; }, yMax: function () { return 50; },
      series: function (p) { return name(p); } },
    notes: 'Simplified model of 200 cm³ of muddy water at about 400 NTU. Water at about 4 to 5 NTU or more looks cloudy; water works aim for below 1 NTU before they disinfect. Clear is not the same as safe: filtering does not reliably remove bacteria and viruses, so never drink water you have filtered in class.',

    bench: function (g, s, p, c) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var d = design(p), prog = Math.min(1, s.t / d.time), running = s.t > 0 && prog < 1;
      S('rect', { x: 0, y: 362, width: 640, height: 38, class: 'bench-top' }, g);
      // filter column (cut plastic bottle)
      var x = 120, w = 120, y0 = 70, h = 170;
      var lh = d.layers.length ? (h - 50) / d.layers.length : 0;
      d.layers.forEach(function (m, i) {
        var M = MAT[m], ly = y0 + 50 + i * lh, rnd = LLLab.rng(i + 3);
        S('rect', { x: x + 2, y: ly, width: w - 4, height: lh, fill: M.col, 'fill-opacity': 0.9 }, g);
        var gs = m === 'gravel' ? 7 : m === 'coarse' ? 3 : 1.6;
        if (m !== 'cotton' && m !== 'charcoal') for (var k = 0; k < (m === 'gravel' ? 30 : 60); k++) S('circle', { cx: x + 6 + rnd() * (w - 12), cy: ly + 3 + rnd() * (lh - 6), r: gs, fill: 'rgba(0,0,0,.12)' }, g);
        S('text', { x: x - 10, y: ly + lh / 2 + 4, class: 'label', 'text-anchor': 'end' }, g).textContent = M.label;
      });
      // dirty water waiting on top
      var top = 1 - prog;
      if (top > 0.01) S('rect', { x: x + 2, y: y0 + 50 - 46 * top, width: w - 4, height: 46 * top, fill: muddy(p.pre === 'none' ? 400 : p.pre === 'settle' ? 120 : 15) }, g);
      S('path', { d: 'M' + x + ' ' + y0 + 'V' + (y0 + h) + 'l' + (w / 2 - 10) + ' 30h20l' + (w / 2 - 10) + ' -30V' + y0, class: 'glass' }, g);
      if (d.clog > 0.5) S('text', { x: x + w / 2, y: y0 - 10, class: 'label', 'text-anchor': 'middle' }, g).textContent = 'clogging: grit is blocking a fine layer';
      // drips
      if (running) for (var i2 = 0; i2 < 3; i2++) { var ph = (c.t * 2 + i2 / 3) % 1; S('circle', { cx: x + w / 2, cy: y0 + h + 34 + ph * 40, r: 3, fill: muddy(d.ntu) }, g); }
      // collecting beaker
      var bx = x + 10, by = 280;
      S('path', { d: 'M' + bx + ' ' + by + 'v70q0 8 8 8h84q8 0 8-8v-70', class: 'glass' }, g);
      var lv = 66 * prog;
      if (lv > 0.5) S('rect', { x: bx + 2, y: by + 76 - lv, width: 96, height: lv, fill: muddy(d.ntu) }, g);
      // turbidity meter and reference
      S('rect', { x: 400, y: 120, width: 190, height: 120, rx: 12, fill: 'var(--lab-card)', stroke: 'var(--lab-line)', 'stroke-width': 2 }, g);
      S('rect', { x: 416, y: 140, width: 158, height: 52, rx: 6, class: 'lcd' }, g);
      S('text', { x: 495, y: 176, class: 'lcd-text', 'text-anchor': 'middle' }, g).textContent = prog > 0 ? d.ntu.toFixed(1) + ' NTU' : '---';
      S('text', { x: 495, y: 216, class: 'label', 'text-anchor': 'middle' }, g).textContent = 'Turbidity meter';
      var verdict = prog <= 0 ? '' : d.ntu < 1 ? 'Below 1 NTU: ready to disinfect' : d.ntu < 5 ? 'Looks clear (1 to 5 NTU)' : d.ntu < 25 ? 'Visibly cloudy' : 'Murky';
      S('text', { x: 495, y: 268, class: 'value', 'text-anchor': 'middle', style: 'font-size:14px' }, g).textContent = verdict;
      S('text', { x: 495, y: 292, class: 'label', 'text-anchor': 'middle' }, g).textContent = prog > 0 ? 'Not safe to drink: may carry germs' : '';
      S('text', { x: 320, y: 388, class: 'label', 'text-anchor': 'middle' }, g).textContent = '200 cm³ of muddy water through: ' + name(p);
    },

    particles: {
      title: 'Particle view: inside the filter',
      legend: [{ color: '#7a5230', label: 'Grit' }, { color: '#b08458', label: 'Silt' }, { color: '#c9a27a', label: 'Clay' }],
      init: function (p, w, h, r) { return { ps: [], r: r, acc: 0, trapped: [0, 0, 0], out: 0 }; },
      frame: function (P, s, p, dt, w, h, g) {
        var d = design(p), n = d.layers.length, top = 40, lh = n ? (h - top - 30) / n : 0, r = P.r;
        for (var i = 0; i < n; i++) {
          var M = MAT[d.layers[i]], ly = top + i * lh;
          g.fillStyle = M.col; g.globalAlpha = 0.35; g.fillRect(0, ly, w, lh); g.globalAlpha = 1;
          var gs = d.layers[i] === 'gravel' ? 16 : d.layers[i] === 'coarse' ? 8 : 5, rnd = LLLab.rng(i + 9);
          if (d.layers[i] !== 'cotton') for (var k = 0; k < (w * lh) / (gs * gs * 7); k++) { g.beginPath(); g.arc(rnd() * w, ly + rnd() * lh, gs, 0, 6.283); g.fillStyle = M.col; g.fill(); }
          else { g.strokeStyle = '#ccc'; for (k = 0; k < 30; k++) { g.beginPath(); g.moveTo(rnd() * w, ly + rnd() * lh); g.lineTo(rnd() * w, ly + rnd() * lh); g.stroke(); } }
          g.fillStyle = '#556'; g.font = '11px sans-serif'; g.fillText(M.label, 6, ly + 13);
        }
        // pre-treatment changes what arrives
        var arrive = PRE[p.pre].map(function (v) { return 1 - v; });
        var running = s.t > 0 && s.t < d.time;
        P.acc += running || !s.t ? dt * 7 : 0;
        while (P.acc > 1) {
          P.acc -= 1; var cls = r() < 0.2 ? 0 : r() < 0.55 ? 1 : 2;
          if (r() < arrive[cls]) P.ps.push({ c: cls, x: r() * w, y: 0, layer: -1, stop: null });
        }
        P.ps.forEach(function (o) {
          if (o.stop != null) return;
          o.y += (o.c === 0 ? 40 : 28) * dt; o.x += (r() - 0.5) * 2;
          var L = n ? Math.floor((o.y - top) / lh) : -1;
          if (L >= 0 && L < n && L !== o.layer) {
            o.layer = L;
            if (r() < MAT[d.layers[L]].rem[o.c]) { o.stop = top + L * lh + r() * lh; P.trapped[o.c]++; }
          }
          if (o.stop != null) o.y = o.stop;
          if (o.y > h) { o.gone = true; P.out++; }
        });
        P.ps = P.ps.filter(function (o) { return !o.gone; }).slice(-260);
        var cols = ['#7a5230', '#b08458', '#c9a27a'], rad = [5, 3.2, 1.8];
        P.ps.forEach(function (o) { g.beginPath(); g.arc(o.x, o.y, rad[o.c], 0, 6.283); g.fillStyle = cols[o.c]; g.fill(); });
        g.fillStyle = 'rgba(140,100,55,.15)'; g.fillRect(0, h - 26, w, 26); g.fillStyle = '#556'; g.fillText('got through to the filtered water: ' + P.out, 6, h - 9);
        return n ? 'Big grit is stopped by the first layers. Tiny clay particles slip between sand grains, so they need fine sand, charcoal or alum to catch them. Put coarse layers on top, or the grit clogs the fine ones.'
          : 'With no layers, every bit of dirt goes straight through.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
