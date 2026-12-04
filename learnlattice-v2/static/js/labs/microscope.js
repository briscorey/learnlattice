/* Lab: Plant and animal cells under the microscope.
 * Eyepiece x10. Objectives x4, x10, x40 give total magnification x40, x100, x400.
 * Field of view diameter: x40 4.5 mm, x100 1.8 mm, x400 0.45 mm.
 * Typical cell lengths: onion epidermis 250 micrometres, human cheek cell 60, pondweed (Elodea) leaf cell 100.
 * Students count how many cells fit across the field of view; cell size = field of view / count (counts rounded).
 * What can be seen depends on stain and magnification.
 */
(function (root) {
  'use strict';
  var FOV = { 40: 4.5, 100: 1.8, 400: 0.45 };
  var SAMPLE = { onion: { label: 'Onion skin', size: 250, plant: true, green: false }, cheek: { label: 'Cheek cells', size: 60, plant: false, green: false }, elodea: { label: 'Pondweed leaf', size: 100, plant: true, green: true } };
  function across(sample, mag) { return FOV[mag] * 1000 / SAMPLE[sample].size; }
  function estimate(sample, mag) { var n = Math.max(1, Math.round(across(sample, mag))); return Math.round(FOV[mag] * 1000 / n); }
  function seen(sample, mag, stain) {
    var S = SAMPLE[sample], out = [];
    if (S.plant) out.push('cell wall');
    if (mag >= 100 && (stain !== 'none' || S.green)) out.push('nucleus');
    if (S.green && mag >= 100) out.push('chloroplasts');
    if (mag >= 400 && stain !== 'none') out.push('cytoplasm');
    if (!S.plant) out.push(stain === 'none' ? 'faint outlines only' : 'cell membrane (outline)');
    return out;
  }
  var MODEL = { FOV: FOV, SAMPLE: SAMPLE, across: across, estimate: estimate, seen: seen };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;

  root.LLLab.register('microscope', {
    title: 'Cells under the microscope',
    mode: 'steps',
    controls: [
      { id: 'sample', label: 'Slide', type: 'select', value: 'onion', options: Object.keys(SAMPLE).map(function (k) { return { v: k, label: SAMPLE[k].label }; }) },
      { id: 'stain', label: 'Stain', type: 'select', value: 'iodine', options: [{ v: 'none', label: 'No stain' }, { v: 'iodine', label: 'Iodine' }, { v: 'blue', label: 'Methylene blue' }] },
      { id: 'mag', label: 'Objective lens (eyepiece ×10)', type: 'select', value: '100', options: [{ v: '40', label: '×4 (total ×40)' }, { v: '100', label: '×10 (total ×100)' }, { v: '400', label: '×40 (total ×400)' }] }
    ],
    actions: [{ id: 'count', label: 'Count cells across the view', record: true }],
    init: function () { return { counted: false }; },
    act: function () { return { counted: true }; },
    readings: function (s, p) {
      var m = +p.mag, n = Math.round(across(p.sample, m));
      var out = { sample: SAMPLE[p.sample].label, mag: m, fov: FOV[m], n: s.counted ? Math.max(1, n) : null, size: s.counted ? estimate(p.sample, m) : null, seen: seen(p.sample, m, p.stain).join(', ') };
      if (s.counted) out['s' + m] = out.size;
      return out;
    },
    readoutText: function (r) { return '×' + r.mag + '  ·  field of view ' + r.fov + ' mm  ·  You can see: ' + r.seen + (r.n ? '  ·  ' + r.n + ' cells across, so each is about ' + r.size + ' µm' : ''); },
    columns: [{ key: 'sample', label: 'Slide' }, { key: 'mag', label: 'Magnification', dp: 0 }, { key: 'fov', label: 'Field of view (mm)', dp: 2 }, { key: 'n', label: 'Cells across', dp: 0 }, { key: 'size', label: 'Cell size (µm)', dp: 0 }, { key: 'seen', label: 'Structures seen' }],
    graph: { type: 'bars', groupBySeries: true, xLabel: 'Magnification', yLabel: 'Estimated cell size (µm)', yMax: 400,
      bars: [{ key: 's40', label: '×40' }, { key: 's100', label: '×100' }, { key: 's400', label: '×400' }],
      series: function (p) { return SAMPLE[p.sample].label; } },
    notes: 'Typical cell sizes and field-of-view diameters for a school microscope. 1 mm = 1000 µm. Counts across the view are rounded to whole cells, so the estimate is better at the magnification where several cells fit across. Iodine is best for plant cells, methylene blue for animal cells.',

    bench: function (g, s, p) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, m = +p.mag;
      A.bench(g);
      // base, arm, stage, tube, eyepiece and turret
      S('path', { d: 'M100 360h200l-10 -26h-180z', fill: '#334155', filter: 'url(#ll-shadow)' }, g);
      S('path', { d: 'M250 334C300 300 300 150 240 100', fill: 'none', stroke: '#1e293b', 'stroke-width': 34, 'stroke-linecap': 'round' }, g);
      S('path', { d: 'M250 334C300 300 300 150 240 100', fill: 'none', stroke: '#64748b', 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-opacity': 0.6 }, g);
      S('circle', { cx: 286, cy: 230, r: 16, fill: '#475569', stroke: '#94a3b8', 'stroke-width': 3 }, g);
      S('rect', { x: 120, y: 246, width: 170, height: 12, rx: 3, fill: '#475569' }, g);
      S('rect', { x: 150, y: 238, width: 90, height: 8, rx: 1, fill: 'url(#ll-glass)', stroke: '#9cbfdc' }, g);
      S('ellipse', { cx: 195, cy: 242, rx: 16, ry: 3, fill: p.stain === 'iodine' ? '#c98a2a' : p.stain === 'blue' ? '#466ec8' : '#cbd5e1', 'fill-opacity': 0.7 }, g);
      S('circle', { cx: 195, cy: 300, r: 10, fill: '#fef3c7', filter: 'url(#ll-glow)' }, g);
      S('rect', { x: 176, y: 96, width: 40, height: 80, rx: 6, fill: '#1e293b', transform: 'rotate(-18 196 136)' }, g);
      S('rect', { x: 196, y: 52, width: 26, height: 50, rx: 4, fill: '#334155', transform: 'rotate(-18 209 77)' }, g);
      S('path', { d: 'M168 176h56l-6 14h-44z', fill: '#475569' }, g);
      var objL = { 40: 16, 100: 26, 400: 40 }[m];
      S('rect', { x: 186, y: 190, width: 18, height: objL, rx: 3, fill: 'url(#ll-metal)', stroke: '#6b7480' }, g);
      S('rect', { x: 186, y: 190 + objL - 5, width: 18, height: 4, fill: { 40: '#e23b3b', 100: '#facc15', 400: '#2563eb' }[m] }, g);
      A.tag(g, 196, 242, 40, 200, SAMPLE[p.sample].label + ', ' + (p.stain === 'none' ? 'no stain' : p.stain === 'iodine' ? 'iodine' : 'methylene blue'), '#A16207');
      A.tag(g, 204, 205, 360, 120, 'objective ×' + (m / 10), { 40: '#e23b3b', 100: '#A16207', 400: '#2563eb' }[m]);
      A.pill(g, 480, 220, 'total ×' + m + ' · field of view ' + FOV[m] + ' mm', '#0E7490');
    },

    particles: {
      title: 'View down the eyepiece', aria: 'What you see through the microscope',
      legend: [],
      init: function () { return {}; },
      frame: function (P, s, p, dt, w, h, g) {
        var smp = SAMPLE[p.sample], m = +p.mag, R = Math.min(w, h) / 2 - 8, cx = w / 2, cy = h / 2;
        var px = 2 * R / (FOV[m] * 1000) * smp.size, tint = p.stain === 'iodine' ? 'rgba(200,150,60,' : p.stain === 'blue' ? 'rgba(70,110,200,' : 'rgba(150,170,150,';
        g.fillStyle = '#111'; g.fillRect(0, 0, w, h);
        g.save(); g.beginPath(); g.arc(cx, cy, R, 0, 6.283); g.clip();
        g.fillStyle = '#f3f0e6'; g.fillRect(0, 0, w, h);
        var rr = LLLab.rng(5);
        if (smp.plant) {
          var cw = px, ch = px * 0.35;
          for (var y = -ch; y < h + ch; y += ch) for (var x = -cw + ((y / ch) % 2) * cw / 2; x < w + cw; x += cw) {
            g.strokeStyle = tint + '.9)'; g.lineWidth = Math.max(1, px / 60); g.strokeRect(x, y, cw, ch);
            g.fillStyle = tint + (p.stain === 'none' ? '.05)' : '.18)'); g.fillRect(x, y, cw, ch);
            if (smp.green && m >= 100) for (var k = 0; k < 8; k++) { g.fillStyle = '#3c9a4a'; g.beginPath(); g.arc(x + rr() * cw, y + rr() * ch, Math.max(1.2, px / 40), 0, 6.283); g.fill(); }
            if (m >= 100 && (p.stain !== 'none' || smp.green)) { g.fillStyle = tint + '.9)'; g.beginPath(); g.arc(x + cw * 0.3, y + ch / 2, Math.max(1.5, px / 18), 0, 6.283); g.fill(); }
          }
        } else {
          for (var i = 0; i < 40; i++) {
            var x2 = rr() * w, y2 = rr() * h, r2 = px / 2;
            g.strokeStyle = tint + (p.stain === 'none' ? '.25)' : '.8)'); g.lineWidth = 1.2; g.beginPath(); g.ellipse(x2, y2, r2, r2 * 0.8, rr() * 3, 0, 6.283); g.stroke();
            g.fillStyle = tint + (p.stain === 'none' ? '.03)' : '.15)'); g.fill();
            if (m >= 100 && p.stain !== 'none') { g.fillStyle = tint + '.9)'; g.beginPath(); g.arc(x2, y2, Math.max(1.5, r2 / 4), 0, 6.283); g.fill(); }
          }
        }
        g.restore();
        g.strokeStyle = '#444'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - R, cy); g.lineTo(cx + R, cy); g.stroke();
        return 'The line across the view is ' + FOV[m] + ' mm long. Count how many cells fit along it to estimate their size.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
