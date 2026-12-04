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
      var q = parse(p);
      while (g.firstChild) g.removeChild(g.firstChild);
      S('rect', { x: 0, y: 362, width: 640, height: 38, class: 'bench-top' }, g);
      // conical flask
      var fx = 150, top = 178, bot = 352;
      S('path', { d: 'M' + (fx - 22) + ' ' + top + 'v54l-72 108q-6 12 8 12h172q14 0 8-12l-72-108v-54', class: 'glass' }, g);
      var lvl = 286;
      var wl = 22 + (lvl - (top + 54)) * (72 / 108);
      S('path', { d: 'M' + (fx - wl) + ' ' + lvl + 'L' + (fx - 78) + ' ' + (bot - 4) + 'q-3 8 8 8h156q11 0 8-8L' + (fx + wl) + ' ' + lvl + 'z', fill: '#9ec9ea', 'fill-opacity': 0.35 }, g);
      // magnesium
      var left = 1 - s.x;
      if (q.form === 'ribbon') {
        var w = 70 * left;
        if (w > 0.5) S('rect', { x: fx - w / 2, y: bot - 10, width: w, height: 5, rx: 1.5, class: 'metal' }, g);
      } else {
        var n = Math.round(40 * left), r = LLLab.rng(7);
        for (var i = 0; i < n; i++) S('circle', { cx: fx - 60 + r() * 120, cy: bot - 6 - r() * 6, r: 1.8, class: 'metal' }, g);
      }
      // bubbles: number tracks the rate
      var nb = Math.min(30, Math.round(s.rate * 3));
      var rb = LLLab.rng(3);
      for (i = 0; i < nb; i++) {
        var phase = (c.t * (0.6 + rb()) + rb()) % 1;
        var by = bot - 10 - phase * (bot - 10 - lvl);
        S('circle', { cx: fx - 50 + rb() * 100, cy: by, r: 2 + rb() * 2, fill: 'none', stroke: 'var(--lab-glass)', 'stroke-width': 1.2 }, g);
      }
      // bung and delivery tube
      S('rect', { x: fx - 26, y: top - 10, width: 52, height: 18, rx: 3, fill: '#8b5a2b' }, g);
      S('path', { d: 'M' + (fx + 8) + ' ' + (top - 10) + 'V118H332', fill: 'none', stroke: 'var(--lab-glass)', 'stroke-width': 5, 'stroke-linejoin': 'round' }, g);
      // thermometer
      S('rect', { x: fx - 14, y: top - 58, width: 7, height: 230, rx: 3.5, fill: 'none', stroke: 'var(--lab-glass)', 'stroke-width': 1.5 }, g);
      var th = 30 + (q.temp - 10) * 3.4;
      S('rect', { x: fx - 12.5, y: top + 168 - th, width: 4, height: th, fill: '#d33' }, g);
      S('text', { x: fx - 24, y: top - 64, class: 'value', 'text-anchor': 'middle' }, g).textContent = q.temp + ' °C';
      // gas syringe 0-100 cm3
      var sx = 332, sw = 260, sy = 100;
      S('rect', { x: sx, y: sy, width: sw, height: 36, rx: 6, class: 'glass' }, g);
      for (i = 0; i <= 100; i += 10) {
        var gx = sx + 10 + i / 100 * (sw - 20);
        S('line', { x1: gx, x2: gx, y1: sy, y2: sy + (i % 50 ? 8 : 14), stroke: 'var(--lab-muted)', 'stroke-width': 1 }, g);
        if (i % 20 === 0) S('text', { x: gx, y: sy - 6, class: 'label', 'text-anchor': 'middle' }, g).textContent = i;
      }
      var vol = s.x * MODEL.vmax();
      var px = sx + 10 + vol / 100 * (sw - 20);
      S('rect', { x: sx + 10, y: sy + 5, width: px - sx - 10, height: 26, fill: 'var(--lab-glass)', 'fill-opacity': 0.12 }, g);
      S('rect', { x: px, y: sy + 3, width: 6, height: 30, fill: 'var(--lab-muted)' }, g);
      S('rect', { x: px + 6, y: sy + 15, width: sw + 20, height: 6, fill: 'var(--lab-muted)' }, g);
      S('text', { x: sx + sw / 2, y: sy + 64, class: 'label', 'text-anchor': 'middle' }, g).textContent = 'Gas syringe (cm³)';
      S('text', { x: fx, y: 388, class: 'label', 'text-anchor': 'middle' }, g).textContent = q.conc + ' mol/dm³ hydrochloric acid + magnesium ' + q.form;
      // live big reading
      S('text', { x: 470, y: 250, class: 'value', 'text-anchor': 'middle', style: 'font-size:34px' }, g).textContent = MODEL.reading(s.x) + ' cm³';
      S('text', { x: 470, y: 276, class: 'label', 'text-anchor': 'middle' }, g).textContent = 'hydrogen collected';
    },

    particles: {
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
