/* Lab: Stretching a spring (Hooke's law).
 * Each slotted mass is 100 g, a weight of 0.98 N (g = 9.8 N/kg). Natural length 5.0 cm.
 *   Spring A (soft): k = 20 N/m, proportional up to 4.9 N, elastic limit 5.88 N.
 *   Spring B (stiff): k = 50 N/m, proportional up to 9.8 N, elastic limit 11.76 N.
 * Past the limit of proportionality the extension grows faster: extra = 0.012 m/N^2 x (F - F_p)^2 for A,
 * 0.004 m/N^2 for B. Past the elastic limit the spring is permanently stretched: when unloaded it keeps
 * 40% of the extra extension it had at its largest load.
 * Ruler readings are to the nearest 0.1 cm, with a parallax error of up to +/-0.1 cm.
 */
(function (root) {
  'use strict';
  var GF = 9.8, M = 0.1, L0 = 5.0;
  var SPR = { A: { k: 20, Fp: 4.9, Fe: 5.88, c: 0.012, max: 9 }, B: { k: 50, Fp: 9.8, Fe: 11.76, c: 0.004, max: 12 } };
  function extra(sp, F) { return F > sp.Fp ? sp.c * (F - sp.Fp) * (F - sp.Fp) : 0; }
  // extension in cm for force F, given the largest force the spring has carried so far
  function extension(type, F, Fmax) {
    var sp = SPR[type], x = F / sp.k + extra(sp, F);
    if (Fmax > sp.Fe) {
      var set = 0.4 * extra(sp, Fmax);
      x = Math.max(x, F / sp.k + set * (1 - F / Fmax) + extra(sp, F));
    }
    return x * 100;
  }
  var MODEL = { SPR: SPR, extension: extension, GF: GF, M: M, L0: L0 };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;
  function force(n) { return Math.round(n * M * GF * 100) / 100; }

  root.LLLab.register('spring', {
    title: 'Stretching a spring',
    mode: 'steps',
    controls: [{ id: 'type', label: 'Spring', type: 'select', value: 'A', options: [{ v: 'A', label: 'Spring A (soft)' }, { v: 'B', label: 'Spring B (stiff)' }] }],
    actions: [{ id: 'add', label: 'Add a 100 g mass' }, { id: 'remove', label: 'Remove a 100 g mass' }],
    canAct: function (s, id, p) { return id === 'add' ? s.n < SPR[p.type].max : s.n > 0; },
    init: function (p, r) { return { n: 0, Fmax: 0, r: r, errs: [] }; },
    act: function (s, id) {
      var n = s.n + (id === 'add' ? 1 : -1), errs = s.errs.slice();
      errs[n] = Math.round((s.r() * 2 - 1)) / 10; // -0.1, 0 or +0.1 cm parallax for this reading
      return { n: n, Fmax: Math.max(s.Fmax, force(n)), r: s.r, errs: errs };
    },
    readings: function (s, p) {
      var F = force(s.n), x = extension(p.type, F, s.Fmax);
      var len = Math.round((L0 + x + (s.errs[s.n] || 0)) * 10) / 10;
      return { mass: s.n * 100, F: F, len: len, ext: Math.round((len - L0) * 10) / 10 };
    },
    readoutText: function (r) { return 'Mass: ' + r.mass + ' g  ·  Force: ' + r.F.toFixed(2) + ' N  ·  Ruler: ' + r.len.toFixed(1) + ' cm  ·  Extension: ' + r.ext.toFixed(1) + ' cm'; },
    columns: [{ key: 'mass', label: 'Mass (g)', dp: 0 }, { key: 'F', label: 'Force (N)', dp: 2 }, { key: 'len', label: 'Length (cm)', dp: 1 }, { key: 'ext', label: 'Extension (cm)', dp: 1 }],
    graph: { x: 'F', y: 'ext', xLabel: 'Force (N)', yLabel: 'Extension (cm)', xMax: function () { return 6; }, yMax: function () { return 30; },
      series: function (p) { return p.type === 'A' ? 'Spring A (soft)' : 'Spring B (stiff)'; } },
    notes: 'Model: 100 g masses (0.98 N each, g = 9.8 N/kg) and a spring 5.0 cm long with no load. Ruler read to the nearest 0.1 cm, with up to 0.1 cm of parallax error. Each spring obeys Hooke\'s law up to its limit of proportionality; push it past its elastic limit and it stays stretched.',

    bench: function (g, s, p) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var r = this.readings(s, p), sc = 4.0, top = 40, x0 = 230;
      var bottom = top + r.len * sc;
      S('rect', { x: 0, y: 362, width: 640, height: 38, class: 'bench-top' }, g);
      S('rect', { x: 100, y: 350, width: 120, height: 12, class: 'metal' }, g);
      S('rect', { x: 114, y: 24, width: 8, height: 326, class: 'metal' }, g);
      S('rect', { x: 118, y: top - 10, width: 130, height: 10, class: 'metal' }, g);
      // ruler 0-70 cm
      S('rect', { x: 280, y: top, width: 34, height: 70 * sc, fill: '#f3e3b5', stroke: '#c9b27a' }, g);
      for (var c = 0; c <= 70; c++) {
        var y = top + c * sc, big = c % 10 === 0, mid = c % 5 === 0;
        S('line', { x1: 280, x2: 280 + (big ? 16 : mid ? 11 : 6), y1: y, y2: y, stroke: '#6b5a2e', 'stroke-width': big ? 1.4 : 0.8 }, g);
        if (big) S('text', { x: 300, y: y + 4, class: 'label', style: 'font-size:11px' }, g).textContent = c;
      }
      // spring coils
      var coils = 18, d = 'M' + x0 + ' ' + top, seg = (bottom - top - 8) / coils;
      for (var i = 0; i < coils; i++) d += 'L' + (x0 + (i % 2 ? -10 : 10)) + ' ' + (top + 4 + seg * (i + 0.5));
      d += 'L' + x0 + ' ' + (bottom - 4) + 'L' + x0 + ' ' + bottom;
      S('path', { d: d, fill: 'none', stroke: p.type === 'A' ? '#5a7fa8' : '#6b6b6b', 'stroke-width': p.type === 'A' ? 1.6 : 2.6, 'stroke-linejoin': 'round' }, g);
      // pointer and hanger with masses
      S('line', { x1: x0, x2: 282, y1: bottom, y2: bottom, stroke: '#c0392b', 'stroke-width': 2 }, g);
      S('line', { x1: x0, x2: x0, y1: bottom, y2: bottom + 12, stroke: 'var(--lab-ink)', 'stroke-width': 2 }, g);
      for (i = 0; i < s.n; i++) S('rect', { x: x0 - 20, y: bottom + 12 + i * 8, width: 40, height: 7, rx: 2, fill: '#9aa3ad', stroke: '#6b7480' }, g);
      // readings card
      S('text', { x: 470, y: 120, class: 'value', 'text-anchor': 'middle', style: 'font-size:30px' }, g).textContent = r.ext.toFixed(1) + ' cm';
      S('text', { x: 470, y: 146, class: 'label', 'text-anchor': 'middle' }, g).textContent = 'extension';
      S('text', { x: 470, y: 200, class: 'value', 'text-anchor': 'middle' }, g).textContent = r.F.toFixed(2) + ' N';
      S('text', { x: 470, y: 222, class: 'label', 'text-anchor': 'middle' }, g).textContent = s.n + ' × 100 g';
      var sp = SPR[p.type];
      if (s.Fmax > sp.Fe) S('text', { x: 470, y: 270, class: 'label', 'text-anchor': 'middle' }, g).textContent = 'Past the elastic limit: permanently stretched';
      else if (r.F > sp.Fp) S('text', { x: 470, y: 270, class: 'label', 'text-anchor': 'middle' }, g).textContent = 'Past the limit of proportionality';
    },

    particles: {
      title: 'Force view', aria: 'Forces on the hanging masses',
      legend: [{ color: '#c0392b', label: 'Weight (pull of gravity)' }, { color: '#2f6fd6', label: 'Spring force (pull up)' }],
      init: function () { return {}; },
      frame: function (P, s, p, dt, w, h, g) {
        var F = force(s.n), sp = SPR[p.type], cx = w / 2, cy = h / 2, k = 14;
        g.fillStyle = '#9aa3ad'; g.fillRect(cx - 34, cy - 18, 68, 36);
        g.fillStyle = '#334'; g.font = '13px sans-serif'; g.textAlign = 'center'; g.fillText(s.n * 100 + ' g', cx, cy + 5);
        function arrow(len, col, up, label) {
          if (len < 1) return;
          var y1 = up ? cy - 20 : cy + 20, y2 = up ? y1 - len : y1 + len;
          g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 5; g.beginPath(); g.moveTo(cx, y1); g.lineTo(cx, y2); g.stroke();
          g.beginPath(); g.moveTo(cx - 9, y2 + (up ? 10 : -10)); g.lineTo(cx + 9, y2 + (up ? 10 : -10)); g.lineTo(cx, y2); g.fill();
          g.font = '13px sans-serif'; g.textAlign = 'left'; g.fillText(label, cx + 16, (y1 + y2) / 2);
        }
        arrow(F * k, '#c0392b', false, F.toFixed(2) + ' N');
        arrow(F * k, '#2f6fd6', true, F.toFixed(2) + ' N');
        g.textAlign = 'left';
        if (!s.n) return 'Add a mass. Its weight pulls down; the spring stretches until it pulls back up with the same force.';
        return 'Balanced: the spring pulls up as hard as gravity pulls down. ' + (F <= sp.Fp ? 'Up to the limit of proportionality, doubling the force doubles the extension.' : 'Beyond the limit of proportionality, each extra 100 g stretches it more than the last.');
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
