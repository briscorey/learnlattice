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
      S('rect', { x: 0, y: 362, width: 640, height: 38, class: 'bench-top' }, g);
      S('path', { d: 'M120 362h160v-20h-160z', fill: '#334' }, g);
      S('path', { d: 'M240 342v-200q0-20-20-20h-10', fill: 'none', stroke: '#334', 'stroke-width': 22, 'stroke-linecap': 'round' }, g);
      S('rect', { x: 120, y: 250, width: 140, height: 10, fill: '#556' }, g);
      S('rect', { x: 150, y: 244, width: 80, height: 6, fill: '#cfe3f5', stroke: '#9bb' }, g);
      S('path', { d: 'M180 120l30 -60', stroke: '#334', 'stroke-width': 26, 'stroke-linecap': 'round' }, g);
      S('rect', { x: 168, y: 120, width: 34, height: 40, fill: '#556' }, g);
      var objL = { 40: 16, 100: 26, 400: 40 }[p.mag];
      S('rect', { x: 177, y: 160, width: 16, height: objL, fill: '#888' }, g);
      S('text', { x: 470, y: 196, class: 'label', 'text-anchor': 'middle' }, g).textContent = SAMPLE[p.sample].label + ', ' + (p.stain === 'none' ? 'no stain' : p.stain === 'iodine' ? 'iodine' : 'methylene blue');
      S('text', { x: 470, y: 140, class: 'value', 'text-anchor': 'middle', style: 'font-size:32px' }, g).textContent = '×' + p.mag;
      S('text', { x: 470, y: 166, class: 'label', 'text-anchor': 'middle' }, g).textContent = 'field of view ' + FOV[+p.mag] + ' mm';
      var r = this.readings(s, p);
      if (r.size) { S('text', { x: 470, y: 250, class: 'value', 'text-anchor': 'middle' }, g).textContent = r.n + ' cells across'; S('text', { x: 470, y: 276, class: 'label', 'text-anchor': 'middle' }, g).textContent = 'each about ' + r.size + ' µm'; }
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
