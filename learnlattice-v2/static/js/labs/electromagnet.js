/* Lab: How strong is an electromagnet?
 * Insulated wire is coiled round a nail and connected to a power supply. The magnet's strength is measured by
 * the number of paperclips it can lift in a chain.
 * Model (illustrative): clips = 0.12 x turns x current (A) with an iron core, 0.012 x turns x current with no
 * core (air). Each test varies by +/-1 clip (how the clips hang).
 */
(function (root) {
  'use strict';
  var CORE = { iron: 0.12, steel: 0.09, none: 0.012 };
  function clips(n, I, core) { return Math.min(30, CORE[core] * n * I); }
  var MODEL = { clips: clips, CORE: CORE };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;

  root.LLLab.register('electromagnet', {
    title: 'How strong is an electromagnet?',
    mode: 'steps',
    controls: [
      { id: 'n', label: 'Turns of wire', type: 'range', min: 10, max: 60, step: 10, value: 20, unit: 'turns' },
      { id: 'I', label: 'Current', type: 'range', min: 0.5, max: 2.5, step: 0.5, value: 1, unit: 'A' },
      { id: 'core', label: 'Core', type: 'select', value: 'iron', options: [{ v: 'iron', label: 'Iron nail' }, { v: 'steel', label: 'Steel bolt' }, { v: 'none', label: 'No core (air)' }] }
    ],
    actions: [{ id: 'test', label: 'Switch on and dip in paperclips', primary: true, record: true }],
    init: function (p, r) { return { on: false, r: r, k: 0 }; },
    act: function (s, id, p) { var c = Math.max(0, Math.round(clips(+p.n, +p.I, p.core) + Math.round(s.r() * 2 - 1))); return { on: true, r: s.r, k: c }; },
    readings: function (s, p) { return { n: +p.n, I: +p.I, core: p.core === 'none' ? 'none' : p.core, k: s.on ? s.k : 0 }; },
    readoutText: function (r) { return r.n + ' turns, ' + r.I.toFixed(1) + ' A, ' + (r.core === 'none' ? 'no core' : r.core + ' core') + '  ·  paperclips lifted: ' + r.k; },
    columns: [{ key: 'n', label: 'Turns', dp: 0 }, { key: 'I', label: 'Current (A)', dp: 1 }, { key: 'core', label: 'Core' }, { key: 'k', label: 'Paperclips lifted', dp: 0 }],
    tiles: ['n', 'I', 'k'],
    graph: { x: 'n', y: 'k', xLabel: 'Number of turns', yLabel: 'Paperclips lifted', groupBySeries: true, join: false, xMax: function () { return 60; }, yMax: function () { return 32; },
      series: function (p) { return p.I + ' A, ' + (p.core === 'none' ? 'no core' : p.core); } },
    notes: 'Illustrative model. More turns or more current makes a stronger magnetic field. An iron core concentrates the field, so it is much stronger than air. Switch off between tests: the coil gets warm.',

    bench: function (g, s, p) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, n = +p.n, I = +p.I, nx = 250, top = 100, bot = 250;
      A.bench(g);
      // power pack
      S('rect', { x: 430, y: 270, width: 170, height: 86, rx: 12, fill: '#2563eb', filter: 'url(#ll-shadow)' }, g);
      A.meter(g, { x: 448, y: 180, w: 134, h: 74, text: (s.on ? I.toFixed(1) : '0.0') + ' A', label: 'ammeter', size: 20 });
      S('circle', { cx: 470, cy: 320, r: 8, fill: '#ef4444' }, g); S('circle', { cx: 560, cy: 320, r: 8, fill: '#111827' }, g);
      S('text', { x: 515, y: 300, 'text-anchor': 'middle', style: 'fill:#fff;font-size:11px;font-weight:800' }, g).textContent = 'POWER SUPPLY';
      // clamp stand holding the electromagnet
      A.stand(g, { x: 160, top: 50, arms: [{ y: 90, to: nx, jaw: true }] });
      // core
      if (p.core !== 'none') S('rect', { x: nx - 6, y: top, width: 12, height: bot - top + 10, rx: 3, fill: p.core === 'iron' ? '#6b7280' : '#9ca3af' }, g);
      S('path', { d: 'M' + (nx - 10) + ' ' + (bot + 10) + 'l10 8l10 -8z', fill: p.core === 'none' ? 'none' : '#6b7280' }, g);
      // coil
      var turnsShown = Math.min(30, n / 2), dy = (bot - top - 10) / turnsShown;
      for (var k = 0; k < turnsShown; k++) S('ellipse', { cx: nx, cy: top + 10 + k * dy, rx: 16, ry: 4, fill: 'none', stroke: '#c2410c', 'stroke-width': 2.4 }, g);
      A.wire(g, nx + 16, top + 10, 470, 320, '#ef4444'); A.wire(g, nx + 16, bot, 560, 320, '#111827');
      A.pill(g, nx + 80, top + 40, n + ' turns', '#C2410C');
      // paperclip chain
      var c = s.on ? s.k : 0;
      for (var j = 0; j < Math.min(c, 30); j++) {
        var chain = j % 3, link = Math.floor(j / 3), cx = nx + (chain - 1) * 12, cy = bot + 26 + link * 7.5;
        S('rect', { x: cx - 3.5, y: cy - 5, width: 7, height: 10, rx: 3.5, fill: 'none', stroke: '#94a3b8', 'stroke-width': 1.6, transform: 'rotate(' + (link % 2 ? 90 : 0) + ' ' + cx + ' ' + cy + ')' }, g);
      }
      // pile of clips
      for (var q = 0; q < 26; q++) S('rect', { x: nx - 70 + (q % 13) * 11, y: 346 + Math.floor(q / 13) * 5, width: 9, height: 5, rx: 2.5, fill: 'none', stroke: '#cbd5e1', 'stroke-width': 1.2 }, g);
      if (s.on) A.pill(g, nx + 90, 300, c + ' paperclips', '#15803D');
      else A.pill(g, nx + 100, 300, 'switch on to test', '#475569');
    },

    particles: {
      focus: { x: 250, y: 175, r: 26 },
      title: 'Magnetic field of the coil',
      legend: [{ color: '#2563eb', label: 'Magnetic field line' }, { color: '#c2410c', label: 'Coil carrying current' }],
      init: function () { return {}; },
      frame: function (P, s, p, dt, w, h, g) {
        var cx = w / 2, cy = h / 2, strength = s.on ? Math.min(1, clips(+p.n, +p.I, p.core) / 30) : 0, lines = 1 + Math.round(strength * 6);
        g.fillStyle = p.core === 'none' ? 'rgba(200,220,240,.3)' : '#9ca3af'; g.fillRect(cx - 90, cy - 18, 180, 36);
        g.strokeStyle = '#c2410c'; g.lineWidth = 3;
        for (var k = 0; k < 9; k++) { g.beginPath(); g.ellipse(cx - 80 + k * 20, cy, 6, 26, 0, 0, 6.283); g.stroke(); }
        if (s.on) { g.strokeStyle = '#2563eb'; g.lineWidth = 1.6;
          for (var i = 1; i <= lines; i++) { var ry = 30 + i * 12; g.beginPath(); g.ellipse(cx, cy, 110 + i * 10, ry, 0, 0, 6.283); g.stroke(); } }
        g.fillStyle = '#223'; g.font = 'bold 14px sans-serif'; g.fillText('N', cx + 100, cy + 5); g.fillText('S', cx - 112, cy + 5);
        return s.on ? 'Current in the coil makes a magnetic field like a bar magnet. More turns, more current or an iron core packs in more field lines.' : 'No current, no magnetic field.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
