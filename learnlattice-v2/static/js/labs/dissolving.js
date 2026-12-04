/* Lab: What makes sugar dissolve faster?
 * 5 g of sugar in 100 cm3 of water. Time for the last crystal to disappear (illustrative):
 *   t = 60 s x form factor x stirring factor / e^(0.03 x (T - 20))
 *   form: sugar cube 6, granulated 1, icing sugar 0.3; not stirred x 4.
 * The student judges when the last crystal goes, so each timing is off by up to about 5%.
 */
(function (root) {
  'use strict';
  var FORM = { cube: { f: 6, label: 'Sugar cube' }, granulated: { f: 1, label: 'Granulated sugar' }, icing: { f: 0.3, label: 'Icing sugar' } };
  function tDissolve(T, form, stir) { return 60 * FORM[form].f * (stir === 'yes' ? 1 : 4) / Math.exp(0.03 * (T - 20)); }
  var MODEL = { FORM: FORM, tDissolve: tDissolve };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;

  root.LLLab.register('dissolving', {
    title: 'Dissolving sugar',
    mode: 'timed', maxTime: 3000, recordOnDone: true,
    controls: [
      { id: 'T', label: 'Water temperature', type: 'range', min: 10, max: 80, step: 10, value: 20, unit: '°C' },
      { id: 'form', label: 'Sugar (5 g)', type: 'select', value: 'granulated', options: Object.keys(FORM).map(function (k) { return { v: k, label: FORM[k].label }; }) },
      { id: 'stir', label: 'Stirring', type: 'select', value: 'yes', options: [{ v: 'yes', label: 'Stir all the time' }, { v: 'no', label: 'Do not stir' }] }
    ],
    init: function (p, r) { return { t: 0, judge: 1 + (r() * 2 - 1) * 0.05 }; },
    step: function (s, dt) { return { t: s.t + dt, judge: s.judge }; },
    done: function (s, p) { return s.t >= tDissolve(+p.T, p.form, p.stir) * s.judge; },
    readings: function (s, p) {
      var end = tDissolve(+p.T, p.form, p.stir) * s.judge, fin = s.t >= end;
      return { T: +p.T, form: FORM[p.form].label, stir: p.stir === 'yes' ? 'stirred' : 'not stirred', left: Math.max(0, Math.round(100 * (1 - s.t / end))), time: fin ? Math.round(end) : null };
    },
    readoutText: function (r) { return r.time != null ? 'All dissolved after ' + r.time + ' s' : 'Sugar still visible: about ' + r.left + '% left'; },
    columns: [{ key: 'form', label: 'Sugar' }, { key: 'stir', label: 'Stirring' }, { key: 'T', label: 'Temperature (°C)', dp: 0 }, { key: 'time', label: 'Time to dissolve (s)', dp: 0 }],
    graph: { x: 'T', y: 'time', xLabel: 'Water temperature (°C)', yLabel: 'Time to dissolve (s)', groupBySeries: true, xMin: 10, xMax: function () { return 80; }, yMax: function () { return 100; },
      series: function (p) { return FORM[p.form].label.toLowerCase() + ', ' + (p.stir === 'yes' ? 'stirred' : 'not stirred'); } },
    notes: 'Illustrative model of 5 g of sugar in 100 cm³ of water. Deciding when the last crystal has gone is a judgement, so your times vary by a few per cent: repeat and take a mean.',

    bench: function (g, s, p, c) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, end = tDissolve(+p.T, p.form, p.stir) * s.judge, left = Math.max(0, 1 - s.t / end), T = +p.T, cx = 220;
      A.bench(g);
      A.beaker(g, { x: cx, y: 358, w: 180, h: 210, level: 0.78, col: T >= 60 ? '#f6dccb' : '#cfe3f5', op: 0.7, inside: function () {
        if (left > 0) {
          if (p.form === 'cube') { var sz = 40 * Math.cbrt(left); S('rect', { x: cx - sz / 2, y: 350 - sz, width: sz, height: sz, rx: 3, fill: '#fff', stroke: '#c8c8c8' }, g); }
          else { var n = Math.ceil((p.form === 'icing' ? 90 : 45) * left), rnd = LLLab.rng(3); for (var i = 0; i < n; i++) S('rect', { x: cx - 80 + rnd() * 160, y: 346 - rnd() * (p.stir === 'yes' && s.t > 0 ? 120 : 14), width: p.form === 'icing' ? 2.2 : 4.2, height: p.form === 'icing' ? 2.2 : 4.2, fill: '#fff', stroke: '#bbb', 'stroke-width': 0.4 }, g); }
        }
      } });
      if (p.stir === 'yes' && s.t > 0 && left > 0) { var a = c.t * 6; S('line', { x1: cx + 40 * Math.cos(a), y1: 120, x2: cx + 30 * Math.cos(a), y2: 340, stroke: '#cfe0ee', 'stroke-width': 7, 'stroke-linecap': 'round' }, g); S('line', { x1: cx + 40 * Math.cos(a), y1: 120, x2: cx + 30 * Math.cos(a), y2: 340, stroke: '#9cbfdc', 'stroke-width': 1.5 }, g); }
      A.thermometer(g, cx + 66, 110, 340, (T - 10) / 80, T + ' °C');
      if (T >= 60) for (var k = 0; k < 3; k++) S('path', { d: 'M' + (cx - 40 + k * 30) + ' 136q-8 -12 0 -24t0 -24', fill: 'none', stroke: '#cbd5e1', 'stroke-width': 4, 'stroke-linecap': 'round', opacity: 0.6 }, g);
      A.stopwatch(g, 480, 358, Math.min(s.t, end));
      A.pill(g, 480, 200, left > 0 ? (s.t > 0 ? 'dissolving…' : 'ready: press Start') : 'last crystal gone!', left > 0 ? '#0E7490' : '#15803D');
      A.tag(g, cx - 60, 330, 60, 120, { cube: 'sugar cube', granulated: 'granulated sugar', icing: 'icing sugar' }[p.form] || p.form, '#A16207');
    },

    particles: {
      focus: { x: 220, y: 330, r: 24 },
      legend: [{ color: '#f2c230', label: 'Sugar molecule' }, { color: '#9cc7e8', label: 'Water molecule' }],
      init: function (p, w, h, r) { var ps = []; for (var i = 0; i < 60; i++) ps.push({ x: r() * w, y: r() * h, a: r() * 6.28 }); var su = []; for (i = 0; i < 25; i++) su.push({ hx: w / 2 - 50 + (i % 5) * 20, hy: h - 110 + Math.floor(i / 5) * 20, x: 0, y: 0, free: false, a: r() * 6.28 }); return { ps: ps, su: su, r: r }; },
      frame: function (P, s, p, dt, w, h, g) {
        var end = tDissolve(+p.T, p.form, p.stir) * s.judge, freed = Math.floor(25 * Math.min(1, s.t / end)), r = P.r, sp = 30 + (+p.T) * 1.2, swirl = p.stir === 'yes' && s.t > 0 ? 40 : 0;
        P.ps.forEach(function (o) { o.a += (r() - 0.5) * 0.7; o.x += (Math.cos(o.a) * sp + swirl) * dt; o.y += Math.sin(o.a) * sp * dt; if (o.x > w) o.x = 0; if (o.x < 0) o.x = w; o.y = Math.max(6, Math.min(h - 6, o.y)); g.beginPath(); g.arc(o.x, o.y, 4, 0, 6.283); g.fillStyle = '#9cc7e8'; g.fill(); });
        P.su.forEach(function (o, i) {
          if (i < freed && !o.free) { o.free = true; o.x = o.hx; o.y = o.hy; }
          if (o.free) { o.a += (r() - 0.5) * 0.7; o.x += (Math.cos(o.a) * sp * 0.6 + swirl) * dt; o.y += Math.sin(o.a) * sp * 0.6 * dt; if (o.x > w) o.x = 0; if (o.x < 0) o.x = w; o.y = Math.max(6, Math.min(h - 6, o.y)); }
          g.beginPath(); g.arc(o.free ? o.x : o.hx, o.free ? o.y : o.hy, 8, 0, 6.283); g.fillStyle = '#f2c230'; g.fill();
        });
        return 'Water molecules knock sugar molecules off the crystal surface. Hotter water moves faster, stirring brings fresh water to the crystal, and smaller grains have more surface, so all three speed up dissolving.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
