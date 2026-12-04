/* Lab: What does iron need to rust?
 * Five tubes, one iron nail in each, checked once a day for a week. Share of the nail's surface rusted (illustrative):
 *   A air + tap water: 6% a day   B boiled water under oil (almost no air): 0.3% a day
 *   C dry air with calcium chloride (no water): 0%   D air + salt water: 13% a day
 *   E zinc-coated (galvanised) nail in air + water: 0% (the zinc corrodes instead)
 * Rust needs iron, oxygen and water; salt speeds it up. Readings rounded to the nearest 5%.
 */
(function (root) {
  'use strict';
  var TUBES = {
    A: { name: 'A: air + tap water', rate: 6, o2: 1, w: 1 }, B: { name: 'B: boiled water under oil', rate: 0.3, o2: 0.05, w: 1 },
    C: { name: 'C: dry air (drying agent)', rate: 0, o2: 1, w: 0 }, D: { name: 'D: air + salt water', rate: 13, o2: 1, w: 1, salt: 1 },
    E: { name: 'E: galvanised nail, air + water', rate: 0, o2: 1, w: 1, zinc: 1 }
  };
  function rusted(tube, days) { return Math.min(100, TUBES[tube].rate * days); }
  function rating(pc) { return pc < 1 ? 'no rust' : pc < 15 ? 'a little' : pc < 40 ? 'some' : pc < 70 ? 'a lot' : 'heavy'; }
  var MODEL = { TUBES: TUBES, rusted: rusted, rating: rating };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;

  root.LLLab.register('rusting', {
    title: 'What makes iron rust?',
    mode: 'steps',
    controls: [],
    actions: [{ id: 'day', label: 'Leave all tubes for 1 day', record: true }],
    canAct: function (s) { return s.days < 7; },
    init: function () { return { days: 0 }; },
    act: function (s) { return { days: s.days + 1 }; },
    readings: function (s) {
      var out = { days: s.days };
      Object.keys(TUBES).forEach(function (k) { out['p' + k] = Math.round(rusted(k, s.days) / 5) * 5; });
      return out;
    },
    readoutText: function (r) { return 'Day ' + r.days + '  \u00b7  Surface rusted: ' + Object.keys(TUBES).map(function (k) { return k + ' ' + r['p' + k] + '%'; }).join(', '); },
    columns: [{ key: 'days', label: 'Day', dp: 0 }].concat(Object.keys(TUBES).map(function (k) { return { key: 'p' + k, label: 'Tube ' + k + ' (%)', dp: 0 }; })),
    graph: { type: 'bars', groupBySeries: true, xLabel: 'Tube', yLabel: 'Surface rusted (%)', yMax: 100,
      bars: Object.keys(TUBES).map(function (k) { return { key: 'p' + k, label: k }; }),
      series: function (p, r) { return 'Day ' + r.days; } },
    notes: 'Illustrative rates. Each day, estimate the % of each nail\'s surface that is rusted, by eye, as you would in class. Tubes: A air + tap water, B boiled water under oil, C dry air with a drying agent, D air + salt water, E galvanised (zinc-coated) nail in air + water.',

    bench: function (g, s, p) {
      while (g.firstChild) g.removeChild(g.firstChild);
      S('rect', { x: 0, y: 362, width: 640, height: 38, class: 'bench-top' }, g);
      S('rect', { x: 40, y: 330, width: 560, height: 14, class: 'metal' }, g);
      Object.keys(TUBES).forEach(function (k, i) {
        var T = TUBES[k], x = 80 + i * 110, sel = false, pc = rusted(k, s.days);
        S('path', { d: 'M' + (x - 20) + ' 110v200a20 20 0 0 0 40 0v-200', fill: 'none', stroke: sel ? 'var(--lab-accent)' : 'var(--lab-glass)', 'stroke-width': sel ? 4 : 2.5 }, g);
        if (T.w) S('rect', { x: x - 18, y: 230, width: 36, height: 96, fill: T.salt ? '#d6e6f2' : '#cfe3f5', 'fill-opacity': 0.8 }, g);
        if (k === 'B') S('rect', { x: x - 18, y: 222, width: 36, height: 10, fill: '#f1d27a' }, g);
        if (k === 'C') { for (var j = 0; j < 8; j++) S('circle', { cx: x - 12 + (j % 4) * 8, cy: 314 - Math.floor(j / 4) * 8, r: 3.5, fill: '#fff', stroke: '#bbb' }, g); S('rect', { x: x - 18, y: 290, width: 36, height: 4, fill: '#ddd' }, g); }
        if (k !== 'C') S('rect', { x: x - 22, y: 100, width: 44, height: 12, rx: 3, fill: k === 'B' ? '#8b5a2b' : 'none', stroke: k === 'B' ? 'none' : 'none' }, g);
        var nail = k === 'E' ? '#c9d0d6' : '#8a8f96';
        S('rect', { x: x - 3, y: 150, width: 6, height: 150, fill: nail }, g); S('rect', { x: x - 9, y: 146, width: 18, height: 6, fill: nail }, g);
        if (pc > 0) S('rect', { x: x - 4, y: 300 - 150 * pc / 100, width: 8, height: 150 * pc / 100, fill: '#b5541c', 'fill-opacity': 0.4 + pc / 200 }, g);
        S('text', { x: x, y: 94, class: sel ? 'value' : 'label', 'text-anchor': 'middle' }, g).textContent = k;
      });
      S('text', { x: 320, y: 40, class: 'value', 'text-anchor': 'middle' }, g).textContent = 'Day ' + s.days + ' of 7';
      Object.keys(TUBES).forEach(function (k, i) { S('text', { x: 80 + i * 110, y: 356, class: 'label', 'text-anchor': 'middle', style: 'font-size:11px' }, g).textContent = rating(rusted(k, s.days)); });
    },

    particles: {
      title: 'What reaches the iron',
      legend: [{ color: '#8a8f96', label: 'Iron' }, { color: '#e03a3a', label: 'Oxygen' }, { color: '#3b82c4', label: 'Water' }, { color: '#b5541c', label: 'Rust (iron oxide)' }],
      init: function (p, w, h, r) { var ps = []; for (var i = 0; i < 40; i++) ps.push({ x: r() * w, y: r() * (h - 90), k: i % 2 ? 'o' : 'w' }); return { ps: ps, r: r }; },
      frame: function (P, s, p, dt, w, h, g) {
        P.tt = (P.tt || 0) + dt; var key = Object.keys(TUBES)[Math.floor(P.tt / 4) % 5], T = TUBES[key], r = P.r, pc = rusted(key, s.days);
        g.fillStyle = '#556'; g.font = '13px sans-serif'; g.fillText(T.name, 8, 16);
        for (var x = 10; x < w; x += 22) { var rust = (x / w) < pc / 100; g.fillStyle = rust ? '#b5541c' : (T.zinc ? '#c9d0d6' : '#8a8f96'); g.beginPath(); g.arc(x, h - 30, 10, 0, 6.283); g.fill(); }
        if (T.zinc) { g.fillStyle = '#556'; g.font = '12px sans-serif'; g.fillText('zinc coating', 8, h - 48); }
        P.ps.forEach(function (o) {
          var show = o.k === 'o' ? r() < T.o2 + 0.02 && (o.k !== 'o' || T.o2 > 0.1 || r() < 0.2) : T.w > 0;
          if (o.k === 'o' && T.o2 < 0.1 && r() > 0.1) return;
          if (!show) return;
          o.x += (r() - 0.5) * 6; o.y += (r() - 0.5) * 6; o.x = Math.max(6, Math.min(w - 6, o.x)); o.y = Math.max(6, Math.min(h - 50, o.y));
          g.beginPath(); g.arc(o.x, o.y, o.k === 'o' ? 5 : 4, 0, 6.283); g.fillStyle = o.k === 'o' ? '#e03a3a' : '#3b82c4'; g.fill();
        });
        var need = !T.w ? 'There is no water, so no rust forms.' : T.o2 < 0.1 ? 'Boiling removed most of the oxygen and the oil stops more dissolving, so almost no rust.' : T.zinc ? 'The zinc coating keeps oxygen and water off the iron, and the zinc reacts first.' : T.salt ? 'Iron, oxygen and water are all here, and salt speeds the reaction up.' : 'Iron, oxygen and water are all here, so the iron rusts.';
        return 'iron + oxygen + water → hydrated iron(III) oxide (rust). ' + need;
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
