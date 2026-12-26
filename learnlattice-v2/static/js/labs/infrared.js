/* Lab: Beyond the red. A prism spreads sunlight into a spectrum; thermometers with painted bulbs sit in each colour, just past the red, and in the shade.
 * Warming follows T = T0 + rise x (1 - e^(-t / TAU)), where the rise depends on the light that the bulb absorbs. Black paint absorbs about 95%, a clear bulb about 35%.
 * The rises are typical of a small glass-prism spectrum in bright sun: red light is squeezed closer together than violet, and infrared just past the red warms the bulb most.
 * Thermometer read to 0.1 degC.
 */
(function (root) {
  'use strict';
  var T0 = 20.0, TAU = 110;
  var PLACE = { shade: { rise: 0, wl: 0, label: 'in the shade' }, violet: { rise: 1.2, wl: 410, label: 'violet', col: '#7c3aed' }, blue: { rise: 1.8, wl: 470, label: 'blue', col: '#2563eb' }, green: { rise: 2.6, wl: 530, label: 'green', col: '#16a34a' }, yellow: { rise: 3.2, wl: 580, label: 'yellow', col: '#eab308' }, red: { rise: 4.2, wl: 660, label: 'red', col: '#dc2626' }, past: { rise: 5.4, wl: 900, label: 'just past the red', col: '#7f1d1d' } };
  var BULB = { black: 1, clear: 0.35 / 0.95 };
  function temp(place, bulb, t) { return T0 + PLACE[place].rise * BULB[bulb] * (1 - Math.exp(-t / TAU)); }
  var MODEL = { PLACE: PLACE, temp: temp, T0: T0 };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg, ORDER = ['violet', 'blue', 'green', 'yellow', 'red', 'past'];
  function grad(d, id, stops, vert) { var gr = S('linearGradient', { id: id, x1: 0, y1: 0, x2: vert ? 0 : 1, y2: vert ? 1 : 0 }, d); stops.forEach(function (s) { S('stop', { offset: s[0], 'stop-color': s[1], 'stop-opacity': s[2] == null ? 1 : s[2] }, gr); }); }
  function txt(g, x, y, s, st) { var t = S('text', { x: x, y: y, 'text-anchor': 'middle', style: 'font-size:12px;font-weight:700;' + (st || '') }, g); t.textContent = s; return t; }
  function X(place) { return place === 'shade' ? 590 : 255 + ORDER.indexOf(place) * 50; }
  root.LLLab.register('infrared', {
    title: 'Beyond the red: finding invisible light',
    mode: 'timed', maxTime: 480, autoRecordEvery: 60,
    controls: [
      { id: 'place', label: 'Put the thermometer', type: 'select', value: 'green', options: [{ v: 'violet', label: 'In violet' }, { v: 'blue', label: 'In blue' }, { v: 'green', label: 'In green' }, { v: 'yellow', label: 'In yellow' }, { v: 'red', label: 'In red' }, { v: 'past', label: 'Just past the red' }, { v: 'shade', label: 'In the shade' }] },
      { id: 'bulb', label: 'Bulb', type: 'select', value: 'black', options: [{ v: 'black', label: 'Painted black' }, { v: 'clear', label: 'Clear glass' }] }
    ],
    init: function () { return { t: 0 }; },
    step: function (s, dt) { return { t: s.t + dt }; },
    readings: function (s, p) { var T = Math.round(temp(p.place, p.bulb, s.t) * 10) / 10; return { place: PLACE[p.place].label, bulb: p.bulb, min: Math.round(s.t / 6) / 10, T: T, up: Math.round((T - T0) * 10) / 10 }; },
    readoutText: function (r) { return 'Thermometer ' + (/^(in|just)/.test(r.place) ? r.place : 'in ' + r.place) + ', ' + r.bulb + ' bulb. Time ' + r.min.toFixed(1) + ' min. Temperature ' + r.T.toFixed(1) + ' °C.'; },
    columns: [{ key: 'place', label: 'Place' }, { key: 'bulb', label: 'Bulb' }, { key: 'min', label: 'Time (min)', dp: 1 }, { key: 'T', label: 'Temperature (°C)', dp: 1 }, { key: 'up', label: 'Rise (°C)', dp: 1 }],
    tiles: ['min', 'T', 'up'],
    graph: { x: 'min', y: 'T', xLabel: 'Time (minutes)', yLabel: 'Temperature (°C)', groupBySeries: true, yMin: 19, xMax: function () { return 8; }, yMax: function () { return 26; },
      series: function (p) { return PLACE[p.place].label + (p.bulb === 'clear' ? ', clear bulb' : ''); } },
    notes: 'Model: typical warming for a small spectrum from a glass prism in bright sun. How much each place warms depends on the prism, the Sun and the bulb, so use the order of the results, not the exact numbers, as your evidence. The spectrum is drawn wider than life. The room is at 20.0 °C.',
    ambient: true,
    bench: function (g, s, p, ctx) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, clock = (ctx && ctx.clock) || 0, d = S('defs', null, g), P = PLACE[p.place], T = temp(p.place, p.bulb, s.t), read = this.readings(s, p), k, tx = X(p.place);
      grad(d, 'ir-room', [[0, '#1b2440'], [1, '#33415f']], true);
      grad(d, 'ir-sun', [[0, '#fff7cc', 0.95], [1, '#fff7cc', 0.7]]);
      grad(d, 'ir-prism', [[0, '#f0fbff', 0.95], [1, '#9fd4ea', 0.75]], true);
      S('rect', { x: 0, y: 0, width: 640, height: 400, rx: 10, fill: 'url(#ir-room)' }, g);
      // window with a slit in the blind, and the sunbeam
      S('rect', { x: 14, y: 34, width: 74, height: 116, rx: 4, fill: '#7dd3fc', stroke: '#e2e8f0', 'stroke-width': 5 }, g);
      S('circle', { cx: 42, cy: 66, r: 15 + Math.sin(clock * 2) * 0.7, fill: '#fde047' }, g);
      S('rect', { x: 70, y: 30, width: 34, height: 124, rx: 3, fill: '#475569' }, g);
      for (k = 0; k < 9; k++) S('line', { x1: 70, x2: 104, y1: 42 + k * 13, y2: 42 + k * 13, stroke: '#1e293b', 'stroke-width': 1.5 }, g);
      S('rect', { x: 70, y: 95, width: 34, height: 7, fill: '#fef9c3' }, g);
      S('path', { d: 'M88 95L142 110L139 120L88 102z', fill: 'url(#ir-sun)' }, g);
      S('path', { d: 'M96 99L138 113', stroke: '#fff', 'stroke-width': 2, 'stroke-dasharray': '4 26', 'stroke-dashoffset': -clock * 70, 'stroke-linecap': 'round' }, g);
      // spectrum fanning from the prism to the table: six strips side by side, the last one invisible
      var cols = ['#7c3aed', '#2563eb', '#16a34a', '#facc15', '#ef4444'], y0 = 116, y1 = 292;
      for (k = 0; k < 6; k++) {
        var a = 158 + k * 3, b = 230 + k * 50, dd = 'M' + a + ' ' + y0 + 'L' + b + ' ' + y1 + 'H' + (b + 50) + 'L' + (a + 3) + ' ' + y0 + 'z';
        if (k < 5) S('path', { d: dd, fill: cols[k], 'fill-opacity': 0.5 }, g);
        else S('path', { d: dd, fill: '#fff', 'fill-opacity': 0.04, stroke: '#cbd5e1', 'stroke-opacity': 0.55, 'stroke-dasharray': '4 5' }, g);
      }
      S('path', { d: 'M156 78L190 138H122z', fill: 'url(#ir-prism)', stroke: '#e0f2fe', 'stroke-width': 2.5, 'stroke-linejoin': 'round', filter: 'url(#ll-shadow)' }, g);
      S('path', { d: 'M151 92L134 126', stroke: '#fff', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-opacity': 0.75 }, g);
      // table with the band of colour on white paper
      S('rect', { x: 0, y: 330, width: 640, height: 70, class: 'bench-top' }, g);
      S('path', { d: 'M206 288H620L640 334H186z', fill: '#f8fafc', stroke: '#cbd5e1' }, g);
      for (k = 0; k < 5; k++) S('path', { d: 'M' + (230 + k * 50) + ' 292h50l' + (k - 2) * 2 + ' 34h-50z', fill: cols[k], 'fill-opacity': 0.88 }, g);
      S('path', { d: 'M480 292h50l6 34h-50z', fill: 'none', stroke: '#64748b', 'stroke-dasharray': '4 4', 'stroke-width': 1.4 }, g);
      txt(g, 508, 346, 'looks dark', 'fill:#475569;font-size:11px');
      txt(g, 590, 346, 'shade', 'fill:#475569;font-size:11px');
      // thermometer lying in the place chosen
      var top = 168, bot = 306, frac = (T - 18) / 10;
      S('ellipse', { cx: tx + 3, cy: 318, rx: 15, ry: 4, fill: '#0b1a2e', 'fill-opacity': 0.3 }, g);
      A.thermometer(g, tx, top, bot, frac, T.toFixed(1) + ' °C');
      for (k = 20; k <= 26; k += 2) { var yy = bot - (bot - top - 10) * (k - 18) / 10; S('line', { x1: tx + 4.5, x2: tx + 10, y1: yy, y2: yy, stroke: '#e2e8f0', 'stroke-width': 1.2 }, g); txt(g, tx + 20, yy + 4, k, 'fill:#fff;stroke:#1b2440;stroke-width:3px;paint-order:stroke;font-size:11px'); }
      S('circle', { cx: tx, cy: bot, r: 9, fill: p.bulb === 'black' ? '#0b0f19' : '#e23b3b', stroke: '#e2e8f0', 'stroke-width': 1.5 }, g);
      if (P.rise && s.t > 0) for (k = 0; k < 6; k++) { var an = k * 1.047 + clock * 0.4, r1 = 14 + Math.sin(clock * 3 + k) * 1.5; S('line', { x1: tx + r1 * Math.cos(an), y1: bot + r1 * Math.sin(an), x2: tx + (r1 + P.rise * 1.6) * Math.cos(an), y2: bot + (r1 + P.rise * 1.6) * Math.sin(an), stroke: '#fb923c', 'stroke-width': 2, 'stroke-linecap': 'round' }, g); }
      A.pill(g, 54, 176, 'sunlight', '#B45309'); A.pill(g, 156, 60, 'glass prism', '#0E7490');
      A.pill(g, 320, 376, (/^(in|just)/.test(P.label) ? '' : 'in ') + P.label + ': up ' + read.up.toFixed(1) + ' °C', '#7E22CE');
      A.stopwatch(g, 560, 100, s.t);
    },
    particles: {
      focus: function (s, p) { return { x: X(p.place), y: 306, r: 22 }; },
      title: 'light arriving at the bulb',
      legend: [{ color: '#f59e0b', label: 'Wave: one wavelength is marked' }, { color: '#fb923c', label: 'Particles in the bulb' }],
      init: function (p, w, h, r) { var q = [], k; for (k = 0; k < 34; k++) q.push({ x: 232 + (k % 6) * 21, y: 52 + Math.floor(k / 6) * 36 + (k % 2) * 8, a: r() * 6.28, b: r() * 6.28 }); return { q: q, ph: 0, t: 0 }; },
      frame: function (P, s, p, dt, w, h, g) {
        var L = PLACE[p.place], T = temp(p.place, p.bulb, s.t), k, x; P.ph += dt * 70; P.t += dt;
        g.fillStyle = '#111827'; g.fillRect(0, 0, w, h);
        g.fillStyle = p.bulb === 'black' ? '#020617' : '#475569'; g.beginPath(); g.arc(300, 150, 118, 0, 6.2832); g.fill(); g.strokeStyle = '#94a3b8'; g.lineWidth = 3; g.stroke();
        var amp = 1.2 + (T - T0) * 1.1;
        P.q.forEach(function (o) { var d = Math.hypot(o.x - 300, o.y - 150); if (d > 104) return; g.fillStyle = '#fb923c'; g.beginPath(); g.arc(o.x + Math.sin(P.t * 17 + o.a) * amp, o.y + Math.cos(P.t * 15 + o.b) * amp, 6, 0, 6.2832); g.fill(); });
        if (L.wl) {
          var len = L.wl / 9, vis = p.place !== 'past';
          g.strokeStyle = vis ? L.col : '#fca5a5'; g.lineWidth = 4; g.lineCap = 'round'; if (!vis) g.setLineDash([8, 8]);
          [96, 204].forEach(function (y0) { g.beginPath(); for (x = 6; x <= 186; x += 2) { var y = y0 + 20 * Math.sin((x - P.ph) / len * 6.2832); if (x === 6) g.moveTo(x, y); else g.lineTo(x, y); } g.stroke(); });
          g.setLineDash([]);
          g.strokeStyle = '#f59e0b'; g.lineWidth = 2; g.beginPath(); g.moveTo(24, 142); g.lineTo(24 + len, 142); g.moveTo(24, 136); g.lineTo(24, 148); g.moveTo(24 + len, 136); g.lineTo(24 + len, 148); g.stroke();
          g.fillStyle = '#fde68a'; g.font = '700 12px system-ui, sans-serif'; g.fillText(L.wl + ' nm', 24 + len + 10, 146);
        } else { g.fillStyle = '#94a3b8'; g.font = '700 13px system-ui, sans-serif'; g.fillText('no light from the prism', 14, 150); }
        if (!L.wl) return 'This thermometer is the control. It shows the temperature of the room, so you can be sure that the light causes any change.';
        if (p.place === 'past') return 'Your eye sees nothing here, but the bulb warms up. Waves just longer than red light are arriving. They are called infrared.';
        return (p.bulb === 'black' ? 'Black paint absorbs almost all the ' : 'Clear glass lets most of the ') + L.label + ' light' + (p.bulb === 'black' ? '. The energy makes the particles in the bulb vibrate more.' : ' pass through, so the bulb warms less.');
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
