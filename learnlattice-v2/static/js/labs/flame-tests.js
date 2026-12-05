/* Lab: Flame tests for metal ions.
 * A clean nichrome wire loop is dipped in a solid sample and held in a blue Bunsen flame.
 * Characteristic flame colours (main emission wavelengths, nm):
 *   lithium crimson (671) · sodium yellow-orange (589) · potassium lilac (766 and 404) · calcium orange-red (622)
 *   copper blue-green (515) · strontium red (650)
 * Unknown X is calcium chloride and unknown Y is copper(II) chloride. A dirty loop adds sodium contamination:
 * a strong yellow that hides weaker colours, which is why the loop is cleaned in acid first.
 */
(function (root) {
  'use strict';
  var SAMP = {
    li: { name: 'Lithium chloride', ion: 'Li⁺ (lithium)', col: '#dc143c', word: 'crimson red', wl: 671 },
    na: { name: 'Sodium chloride', ion: 'Na⁺ (sodium)', col: '#ffb300', word: 'yellow-orange', wl: 589 },
    k: { name: 'Potassium chloride', ion: 'K⁺ (potassium)', col: '#c084fc', word: 'lilac', wl: 766 },
    ca: { name: 'Calcium chloride', ion: 'Ca²⁺ (calcium)', col: '#ff5a1f', word: 'orange-red', wl: 622 },
    cu: { name: 'Copper(II) chloride', ion: 'Cu²⁺ (copper)', col: '#10b981', word: 'blue-green', wl: 515 },
    sr: { name: 'Strontium chloride', ion: 'Sr²⁺ (strontium)', col: '#ef1f3b', word: 'red', wl: 650 },
    x: { name: 'Unknown X', is: 'ca' },
    y: { name: 'Unknown Y', is: 'cu' }
  };
  function real(k) { return SAMP[k].is || k; }
  function colourOf(k, loop) { return loop === 'dirty' && real(k) !== 'na' ? 'yellow-orange (masked)' : SAMP[real(k)].word; }
  var MODEL = { SAMP: SAMP, real: real, colourOf: colourOf };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;

  root.LLLab.register('flame-tests', {
    title: 'Flame tests for metal ions',
    mode: 'steps',
    controls: [
      { id: 'k', label: 'Sample', type: 'select', value: 'li', options: Object.keys(SAMP).map(function (k) { return { v: k, label: SAMP[k].name }; }) },
      { id: 'loop', label: 'Wire loop', type: 'select', value: 'clean', options: [{ v: 'clean', label: 'Cleaned in acid' }, { v: 'dirty', label: 'Not cleaned (used before)' }] }
    ],
    actions: [{ id: 'test', label: 'Hold the loop in the flame', primary: true, record: true }],
    canAct: function (s) { return !s.on; },
    init: function () { return { on: false }; },
    act: function () { return { on: true }; },
    readings: function (s, p) {
      var R = SAMP[real(p.k)], unknown = !!SAMP[p.k].is, dirty = p.loop === 'dirty' && real(p.k) !== 'na';
      var out = { sample: SAMP[p.k].name, colour: s.on ? colourOf(p.k, p.loop) : '', ion: s.on ? (unknown ? '? (use the table)' : dirty ? '? (sodium contamination)' : R.ion) : '', wl: s.on ? (dirty ? 589 : R.wl) : 0 };
      return out;
    },
    readoutText: function (r) { return r.colour ? r.sample + ': flame is ' + r.colour : 'Choose a sample, then hold the loop in the flame.'; },
    columns: [{ key: 'sample', label: 'Sample' }, { key: 'colour', label: 'Flame colour' }, { key: 'ion', label: 'Metal ion' }, { key: 'wl', label: 'Main wavelength (nm)', dp: 0 }],
    tiles: ['colour', 'wl'],
    graph: { type: 'bars', groupBySeries: true, xLabel: 'Sample', yLabel: 'Main wavelength of the light (nm)', yMax: 800,
      bars: [{ key: 'wl', label: 'Main wavelength' }],
      series: function (p) { return SAMP[p.k].name + (p.loop === 'dirty' ? ' (dirty loop)' : ''); } },
    notes: 'Heating gives the metal ions\' electrons energy; as they fall back they give out light of particular colours, a fingerprint for each metal. Clean the loop in hydrochloric acid between samples: a trace of sodium gives a bright yellow that hides other colours. Match unknowns X and Y with your table.',

    bench: function (g, s, p) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, R = SAMP[real(p.k)], dirty = p.loop === 'dirty' && real(p.k) !== 'na', cx = 260, t = performance.now() / 1000;
      A.bench(g);
      A.burner(g, cx, 358, 0.9, t);
      if (s.on) {
        var col = dirty ? '#ffb300' : R.col;
        for (var k = 0; k < 4; k++) { var hgt = 90 + k * 18 + Math.sin(t * 9 + k) * 6, wdt = 26 - k * 4; S('path', { d: 'M' + (cx - wdt) + ' 288Q' + cx + ' ' + (288 - hgt * 1.4) + ' ' + (cx + wdt) + ' 288z', fill: col, 'fill-opacity': 0.35 + k * 0.12, filter: 'url(#ll-glow)' }, g); }
        if (dirty) A.pill(g, cx, 100, 'bright yellow: sodium!', '#B45309');
      }
      // wire loop on a handle
      S('rect', { x: cx + 70, y: 224, width: 120, height: 12, rx: 6, fill: '#7c3aed' }, g);
      S('line', { x1: cx + 70, y1: 230, x2: cx + 6, y2: 250, stroke: '#9ca3af', 'stroke-width': 2 }, g);
      S('circle', { cx: cx, cy: 252, r: 6, fill: 'none', stroke: dirty ? '#a16207' : '#9ca3af', 'stroke-width': 2 }, g);
      // sample dishes
      var keys = Object.keys(SAMP);
      keys.forEach(function (k, i) {
        var dx = 70 + (i % 4) * 46, dy = 300 + Math.floor(i / 4) * 30, sel = k === p.k;
        S('ellipse', { cx: dx, cy: dy, rx: 18, ry: 7, fill: sel ? '#fde68a' : '#f8fafc', stroke: sel ? '#d97706' : '#94a3b8', 'stroke-width': sel ? 2 : 1 }, g);
        S('text', { x: dx, y: dy + 4, 'text-anchor': 'middle', class: 'label', style: 'font-size:9px;font-weight:800' }, g).textContent = k.length > 1 ? k : k.toUpperCase();
      });
      // colour chart
      S('rect', { x: 440, y: 70, width: 180, height: 200, rx: 14, fill: '#fff', stroke: '#e2e8f0', filter: 'url(#ll-shadow)' }, g);
      ['li', 'na', 'k', 'ca', 'cu', 'sr'].forEach(function (k, i) {
        S('rect', { x: 454, y: 84 + i * 30, width: 24, height: 20, rx: 5, fill: SAMP[k].col }, g);
        S('text', { x: 486, y: 98 + i * 30, class: 'label', style: 'font-size:11px;font-weight:700' }, g).textContent = SAMP[k].ion.split(' ')[0] + ' ' + SAMP[k].word;
      });
      A.pill(g, 530, 288, s.on ? 'flame: ' + colourOf(p.k, p.loop) : 'flame: blue (no sample)', s.on ? '#7E22CE' : '#1F6FB2');
    },

    particles: {
      focus: { x: 260, y: 250, r: 24 },
      title: 'Inside a heated metal atom',
      legend: [{ color: '#f59e0b', label: 'Electron' }, { color: '#888', label: 'Energy levels' }],
      init: function () { return { t: 0, photons: [] }; },
      frame: function (P, s, p, dt, w, h, g) {
        P.t += dt; var cx = w / 2 - 60, cy = h / 2, R = SAMP[real(p.k)], col = p.loop === 'dirty' && real(p.k) !== 'na' ? '#ffb300' : R.col;
        g.fillStyle = '#7c3aed'; g.beginPath(); g.arc(cx, cy, 14, 0, 6.283); g.fill();
        g.strokeStyle = '#999'; g.lineWidth = 1.5; [45, 80].forEach(function (r) { g.beginPath(); g.arc(cx, cy, r, 0, 6.283); g.stroke(); });
        if (s.on) {
          var ph = (P.t * 0.8) % 1, r = ph < 0.5 ? 45 + ph * 70 : 80 - (ph - 0.5) * 70, a = P.t * 3;
          g.fillStyle = '#f59e0b'; g.beginPath(); g.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 6, 0, 6.283); g.fill();
          if (ph > 0.95 && (!P.photons.length || P.photons[P.photons.length - 1].x > cx + 100)) P.photons.push({ x: cx + 90 });
        }
        P.photons = P.photons.filter(function (q) { q.x += dt * 140; g.strokeStyle = col; g.lineWidth = 3; g.beginPath(); for (var i = 0; i < 30; i++) { var x = q.x + i; g[i ? 'lineTo' : 'moveTo'](x, cy + Math.sin(i / 3) * 8); } g.stroke(); return q.x < w; });
        return s.on ? 'Heat lifts an electron to a higher energy level. When it falls back it gives out light of one colour: ' + (p.loop === 'dirty' && real(p.k) !== 'na' ? 'here sodium\'s yellow swamps it.' : R.word + ' for ' + R.ion.split(' ')[1].replace(/[()]/g, '') + '.') : 'Put the loop in the flame to excite the electrons.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
