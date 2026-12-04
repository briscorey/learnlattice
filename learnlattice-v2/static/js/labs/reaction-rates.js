/* Lab: How do temperature, concentration and surface area change the rate of reaction?
 * Magnesium + hydrochloric acid -> magnesium chloride + hydrogen. Gas collected in a 100 cm3 syringe.
 * Model (simplified, for school use):
 *   0.050 g Mg (0.00206 mol) with 25 cm3 HCl in excess -> 49 cm3 H2 at room conditions (24.0 dm3/mol).
 *   Extent follows first-order kinetics: x = 1 - exp(-k t)
 *   k = 0.020 s^-1 x (concentration / 1.0 mol/dm3) x (6 for powder) x 2^((T - 20) / 10)
 *   The 2^(dT/10) factor is the school rule of thumb that rate roughly doubles every 10 degC.
 */
(function (root) {
  'use strict';
  var MODEL = {
    MG_G: 0.050, MG_M: 24.31, VM: 24000, ACID_CM3: 25,
    vmax: function () { return MODEL.MG_G / MODEL.MG_M * MODEL.VM; },
    k: function (p) {
      return 0.020 * (p.conc / 1.0) * (p.form === 'powder' ? 6 : 1) * Math.pow(2, (p.temp - 20) / 10);
    },
    acidInExcess: function (p) { return p.conc * MODEL.ACID_CM3 / 1000 >= 2 * MODEL.MG_G / MODEL.MG_M; },
    advance: function (x, k, dt) { return 1 - (1 - x) * Math.exp(-k * dt); },
    reading: function (x) { return Math.round(x * MODEL.vmax()); } // gas syringe read to the nearest 1 cm3
  };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;

  function parse(p) { return { conc: +p.conc, temp: +p.temp, form: p.form }; }

  root.LLLab.register('reaction-rates', {
    title: 'Rate of reaction: magnesium and hydrochloric acid',
    mode: 'timed', maxTime: 600, autoRecordEvery: 10,
    controls: [
      { id: 'conc', label: 'Acid concentration', type: 'select', value: '1.0', options: [
        { v: '0.5', label: '0.5 mol/dm³' }, { v: '1.0', label: '1.0 mol/dm³' }, { v: '1.5', label: '1.5 mol/dm³' }, { v: '2.0', label: '2.0 mol/dm³' }] },
      { id: 'temp', label: 'Acid temperature', type: 'range', min: 15, max: 55, step: 5, value: 20, unit: '°C' },
      { id: 'form', label: 'Magnesium (0.050 g)', type: 'select', value: 'ribbon', options: [
        { v: 'ribbon', label: 'Ribbon (one piece)' }, { v: 'powder', label: 'Powder' }] }
    ],
    init: function () { return { t: 0, x: 0, rate: 0 }; },
    step: function (s, dt, p) {
      var q = parse(p), k = MODEL.k(q), x = MODEL.advance(s.x, k, dt);
      return { t: s.t + dt, x: x, rate: (x - s.x) * MODEL.vmax() / dt };
    },
    done: function (s) { return s.x > 0.9995; },
    readings: function (s, p) {
      var q = parse(p);
      return { time: Math.round(s.t), conc: q.conc, temp: q.temp, form: q.form, vol: MODEL.reading(s.x) };
    },
    readoutText: function (r) { return 'Time: ' + r.time + ' s  ·  Volume of hydrogen: ' + r.vol + ' cm³'; },
    columns: [
      { key: 'conc', label: 'Acid (mol/dm³)', dp: 1 }, { key: 'temp', label: 'Temperature (°C)', dp: 0 },
      { key: 'form', label: 'Magnesium' }, { key: 'time', label: 'Time (s)', dp: 0 }, { key: 'vol', label: 'Volume of gas (cm³)', dp: 0 }],
    graph: { x: 'time', y: 'vol', xLabel: 'Time (s)', yLabel: 'Volume of gas (cm³)',
      yMax: function () { return 60; }, xMax: function () { return 60; },
      series: function (p) { return p.conc + ' mol/dm³, ' + p.temp + ' °C, ' + p.form; } },
    notes: 'Simplified model: 0.050 g of magnesium and 25 cm³ of acid (always in excess), so every trial ends at about 49 cm³ of hydrogen. The rate roughly doubles for every 10 °C rise. Use this to plan and practise; real results vary, so check them with a real experiment.',

    bench: function (g, s, p, c) {
      var q = parse(p), i;
      while (g.firstChild) g.removeChild(g.firstChild);
      function tag(x, y, tx, ty, text, col) { // leader-line label
        S('line', { x1: x, y1: y, x2: tx, y2: ty, stroke: col, 'stroke-width': 1.5 }, g);
        S('circle', { cx: x, cy: y, r: 3, fill: col }, g);
        var w = text.length * 6.6 + 16, t = S('g', null, g);
        S('rect', { x: tx - (tx < x ? w : 0), y: ty - 11, width: w, height: 22, rx: 11, fill: col }, t);
        S('text', { x: tx - (tx < x ? w : 0) + w / 2, y: ty + 4, 'text-anchor': 'middle', style: 'fill:#fff;font-size:11.5px;font-weight:700' }, t).textContent = text;
      }
      // bench, mat and clamp stand
      S('rect', { x: 0, y: 360, width: 640, height: 40, class: 'bench-top' }, g);
      S('rect', { x: 0, y: 360, width: 640, height: 3, fill: '#fff', 'fill-opacity': 0.35 }, g);
      S('rect', { x: 78, y: 352, width: 184, height: 10, rx: 3, fill: '#3b4a5c', filter: 'url(#ll-shadow)' }, g);
      S('rect', { x: 556, y: 348, width: 70, height: 14, rx: 3, fill: 'url(#ll-steel)', filter: 'url(#ll-shadow)' }, g);
      S('rect', { x: 586, y: 64, width: 8, height: 286, rx: 3, fill: 'url(#ll-steel)' }, g);
      S('rect', { x: 520, y: 112, width: 74, height: 7, rx: 3, fill: 'url(#ll-steel)' }, g);
      // conical flask
      var fx = 170, top = 172, bot = 350, lvl = 282;
      var flask = 'M' + (fx - 22) + ' ' + top + 'v56l-74 106q-7 14 9 14h174q16 0 9-14l-74-106v-56z';
      var wl = 22 + (lvl - (top + 56)) * (74 / 106);
      S('path', { d: 'M' + (fx - wl) + ' ' + lvl + 'L' + (fx - 90) + ' ' + (bot - 12) + 'q-6 12 9 12h162q15 0 9-12L' + (fx + wl) + ' ' + lvl + 'z', fill: 'url(#ll-water)' }, g);
      S('ellipse', { cx: fx, cy: lvl, rx: wl, ry: 3, fill: '#ffffff', 'fill-opacity': 0.55 }, g);
      // magnesium
      var left = 1 - s.x;
      if (q.form === 'ribbon') {
        var w = 80 * left;
        if (w > 0.5) {
          S('rect', { x: fx - w / 2, y: bot - 14, width: w, height: 6, rx: 2, fill: 'url(#ll-metal)', stroke: '#7b8794', 'stroke-width': 0.8 }, g);
          S('rect', { x: fx - w / 2 + 3, y: bot - 13, width: Math.max(0, w - 6), height: 1.5, fill: '#fff', 'fill-opacity': 0.8 }, g);
        }
      } else {
        var n = Math.round(46 * left), r = LLLab.rng(7);
        for (i = 0; i < n; i++) S('circle', { cx: fx - 70 + r() * 140, cy: bot - 6 - r() * 7, r: 2.1, fill: 'url(#ll-metal)', stroke: '#7b8794', 'stroke-width': 0.4 }, g);
      }
      // bubbles: how many tracks the rate; they wobble as they rise
      var nb = Math.min(44, Math.round(s.rate * 4)), rb = LLLab.rng(3);
      for (i = 0; i < nb; i++) {
        var ph = (c.t * (0.7 + rb()) + rb()) % 1, x0 = fx + (q.form === 'ribbon' ? -36 + rb() * 72 : -68 + rb() * 136);
        var by = bot - 14 - ph * (bot - 14 - lvl), rad = 2 + rb() * 2.6 + ph * 1.5;
        S('circle', { cx: x0 + Math.sin(ph * 12 + i) * 3, cy: by, r: rad, fill: 'url(#ll-bubble)', stroke: '#7fb6e0', 'stroke-width': 0.8 }, g);
      }
      if (s.rate > 1.5) for (i = 0; i < Math.min(14, s.rate * 2); i++) S('circle', { cx: fx - wl + 6 + (i * 37 % (2 * wl - 12)), cy: lvl - 2 - (i % 3) * 2, r: 2.4, fill: '#fff', 'fill-opacity': 0.8 }, g);
      S('path', { d: flask, fill: 'url(#ll-glass)', class: 'glass' }, g);
      S('path', { d: 'M' + (fx - 16) + ' ' + (top + 8) + 'v46l-60 88', fill: 'none', stroke: '#fff', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-opacity': 0.7 }, g);
      // bung, delivery tube, thermometer
      S('path', { d: 'M' + (fx + 8) + ' ' + (top - 8) + 'V118H520', fill: 'none', stroke: '#8fb8da', 'stroke-width': 8, 'stroke-linejoin': 'round' }, g);
      S('path', { d: 'M' + (fx + 8) + ' ' + (top - 8) + 'V118H520', fill: 'none', stroke: '#eef6fd', 'stroke-width': 3.5, 'stroke-linejoin': 'round' }, g);
      S('path', { d: 'M' + (fx - 27) + ' ' + (top - 14) + 'h54l-4 24h-46z', fill: 'url(#ll-cork)' }, g);
      S('rect', { x: fx - 17, y: top - 66, width: 9, height: 250, rx: 4.5, fill: '#ffffff', 'fill-opacity': 0.7, stroke: '#9cbfdc', 'stroke-width': 1.2 }, g);
      var th = 22 + (q.temp - 10) * 3.6;
      S('circle', { cx: fx - 12.5, cy: top + 180, r: 7, fill: '#e23b3b' }, g);
      S('rect', { x: fx - 14.5, y: top + 178 - th, width: 4, height: th, rx: 2, fill: '#e23b3b' }, g);
      S('rect', { x: fx - 64, y: top - 92, width: 58, height: 26, rx: 13, fill: '#e23b3b' }, g);
      S('text', { x: fx - 35, y: top - 74, 'text-anchor': 'middle', style: 'fill:#fff;font-size:14px;font-weight:800' }, g).textContent = q.temp + ' °C';
      // gas syringe 0-100 cm3, clamped to the stand
      var sx = 312, sw = 250, sy = 100, vol = s.x * MODEL.vmax(), px = sx + 10 + vol / 100 * (sw - 20);
      S('rect', { x: sx + 10, y: sy + 5, width: Math.max(0, px - sx - 10), height: 26, fill: '#bfe3ff', 'fill-opacity': 0.75 }, g);
      for (i = 0; i < Math.min(12, vol / 4); i++) S('circle', { cx: sx + 18 + (i * 53 % Math.max(8, px - sx - 24)), cy: sy + 10 + (i * 7 % 16), r: 2.2, fill: '#fff', 'fill-opacity': 0.9 }, g);
      S('rect', { x: px, y: sy + 3, width: 8, height: 30, rx: 2, fill: '#2f3b4a' }, g);
      S('rect', { x: px + 8, y: sy + 15, width: Math.max(0, 560 + 52 - px), height: 6, fill: 'url(#ll-steel)' }, g);
      S('rect', { x: sx, y: sy, width: sw, height: 36, rx: 8, fill: 'url(#ll-glass)', class: 'glass' }, g);
      S('rect', { x: sx + 8, y: sy + 4, width: sw - 16, height: 3, rx: 1.5, fill: '#fff', 'fill-opacity': 0.8 }, g);
      for (i = 0; i <= 100; i += 10) {
        var gx = sx + 10 + i / 100 * (sw - 20);
        S('line', { x1: gx, x2: gx, y1: sy + 36, y2: sy + 36 - (i % 50 ? 8 : 14), stroke: '#2f3b4a', 'stroke-width': 1.2 }, g);
        if (i % 20 === 0) S('text', { x: gx, y: sy - 8, class: 'label', 'text-anchor': 'middle', style: 'font-weight:700' }, g).textContent = i;
      }
      S('rect', { x: 532, y: 94, width: 16, height: 48, rx: 4, fill: 'url(#ll-steel)' }, g);
      // stopwatch on the bench
      S('rect', { x: 392, y: 296, width: 124, height: 64, rx: 16, fill: '#1d2735', filter: 'url(#ll-shadow)' }, g);
      S('rect', { x: 402, y: 306, width: 104, height: 40, rx: 8, fill: '#0f1a12' }, g);
      var mm = Math.floor(s.t / 60), ss = Math.floor(s.t % 60);
      S('text', { x: 454, y: 334, 'text-anchor': 'middle', class: 'lcd-text', style: 'font-size:22px' }, g).textContent = mm + ':' + (ss < 10 ? '0' : '') + ss;
      S('rect', { x: 446, y: 288, width: 16, height: 8, rx: 2, fill: '#1d2735' }, g);
      // labels
      tag(fx + 44, 316, 262, 236, 'magnesium + ' + q.conc + ' mol/dm³ acid', '#0E7490');
      tag(sx + sw / 2, sy + 36, sx + sw / 2 + 20, 178, 'hydrogen gas: ' + MODEL.reading(s.x) + ' cm³', '#7E22CE');
    },

    particles: {
      title: 'the magnesium surface',
      focus: function (st, p) { return st.x > 0.999 ? null : { x: 170, y: 336, r: 26 }; },
      legend: [{ color: '#e03a3a', label: 'H⁺ (acid)' }, { color: '#3aa35b', label: 'Cl⁻' }, { color: '#9aa3ad', label: 'Mg atom' }, { color: '#cfd8e3', label: 'H₂ molecule' }],
      init: function (p, w, h, r) {
        var q = parse(p), n = Math.round(6 * q.conc) + 2, ps = [];
        for (var i = 0; i < n * 2; i++) ps.push({ x: r() * w, y: 20 + r() * (h - 110), a: r() * 6.283, ion: i % 2 ? 'Cl' : 'H' });
        return { ps: ps, h2: [], flashes: [], hits: 0, wins: 0, r: r, cols: 18, w: w, h: h };
      },
      frame: function (P, s, p, dt, w, h, g) {
        var q = parse(p), surf = h - 56, left = 1 - s.x, r = P.r;
        var cols = Math.ceil(P.cols * left);
        var speed = 70 * Math.sqrt((q.temp + 273) / 293);
        var success = Math.min(0.85, 0.12 * Math.pow(2, (q.temp - 20) / 10));
        // Mg lattice: powder shows extra exposed edges
        for (var cx = 0; cx < cols; cx++) for (var ry = 0; ry < 3; ry++) {
          var gap = q.form === 'powder' && cx % 4 === 3;
          if (gap && ry < 2) continue;
          g.beginPath(); g.arc(18 + cx * 19, surf + 12 + ry * 15, 8, 0, 6.283); g.fillStyle = '#9aa3ad'; g.fill();
        }
        var edge = 18 + cols * 19 - 10;
        P.ps.forEach(function (o) {
          o.a += (r() - 0.5) * 0.6;
          o.x += Math.cos(o.a) * speed * dt; o.y += Math.sin(o.a) * speed * dt;
          if (o.x < 6 || o.x > w - 6) { o.a = Math.PI - o.a; o.x = Math.max(6, Math.min(w - 6, o.x)); }
          if (o.y < 6) { o.a = -o.a; o.y = 6; }
          if (o.y > surf - 4) {
            o.a = -o.a; o.y = surf - 4;
            if (o.ion === 'H' && o.x < edge && cols > 0) {
              P.hits++;
              if (r() < success * (q.form === 'powder' ? 1.6 : 1)) {
                P.wins++; P.flashes.push({ x: o.x, y: surf, life: 0.5 });
                if (P.wins % 2 === 0) P.h2.push({ x: o.x, y: surf - 10 });
                o.y = 10; o.x = r() * w;
              }
            }
          }
          g.beginPath(); g.arc(o.x, o.y, o.ion === 'H' ? 5 : 6.5, 0, 6.283);
          g.fillStyle = o.ion === 'H' ? '#e03a3a' : '#3aa35b'; g.fill();
        });
        P.flashes = P.flashes.filter(function (f) {
          f.life -= dt; g.beginPath(); g.arc(f.x, f.y, 14 * (1 - f.life * 2) + 4, 0, 6.283);
          g.strokeStyle = 'rgba(240,180,40,' + Math.max(0, f.life * 2) + ')'; g.lineWidth = 3; g.stroke(); return f.life > 0;
        });
        P.h2 = P.h2.filter(function (b) {
          b.y -= 50 * dt; g.fillStyle = '#cfd8e3';
          g.beginPath(); g.arc(b.x - 4, b.y, 5, 0, 6.283); g.fill(); g.beginPath(); g.arc(b.x + 4, b.y, 5, 0, 6.283); g.fill();
          return b.y > -10;
        });
        var pct = P.hits ? Math.round(100 * P.wins / P.hits) : 0;
        return 'H⁺ hits on magnesium: ' + P.hits + ', with enough energy to react: ' + P.wins + ' (' + pct + '%). ' +
          (cols === 0 ? 'All the magnesium has reacted.' : 'Hotter acid moves faster, so more hits have enough energy. More concentrated acid means more hits each second.');
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
