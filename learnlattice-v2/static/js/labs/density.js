/* Lab: Measuring density. Will it float?
 * Objects with typical densities (g/cm3): pine wood 0.50, candle wax 0.90, rubber stopper 1.15, PVC plastic 1.40,
 * granite pebble 2.70, aluminium 2.70, steel bolt 7.80. Liquids: water 1.00, salt water 1.20.
 * Mass on a balance to 0.1 g. Volume by displacement in a measuring cylinder read to 1 cm3.
 * An object floats if its density is less than the liquid's.
 */
(function (root) {
  'use strict';
  var OBJ = {
    wood: { label: 'Pine wood block', rho: 0.50, V: 48, col: '#d9b77a' }, wax: { label: 'Candle wax', rho: 0.90, V: 30, col: '#f3efe2' },
    rubber: { label: 'Rubber stopper', rho: 1.15, V: 18, col: '#8a3b3b' }, pvc: { label: 'PVC plastic cube', rho: 1.40, V: 27, col: '#7fb3d5' },
    rock: { label: 'Granite pebble', rho: 2.70, V: 14, col: '#9a948c' }, al: { label: 'Aluminium block', rho: 2.70, V: 20, col: '#c9ccd1' },
    steel: { label: 'Steel bolt', rho: 7.80, V: 6, col: '#6b7480' }
  };
  var LIQ = { water: { label: 'Water', rho: 1.00 }, salt: { label: 'Salt water', rho: 1.20 } };
  function mass(o) { return Math.round(OBJ[o].rho * OBJ[o].V * 10) / 10; }
  function floats(o, l) { return OBJ[o].rho < LIQ[l].rho; }
  var MODEL = { OBJ: OBJ, LIQ: LIQ, mass: mass, floats: floats };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;

  root.LLLab.register('density', {
    title: 'Measuring density',
    mode: 'steps',
    controls: [
      { id: 'obj', label: 'Object', type: 'select', value: 'wood', options: Object.keys(OBJ).map(function (k) { return { v: k, label: OBJ[k].label }; }) },
      { id: 'liq', label: 'Liquid in the tank', type: 'select', value: 'water', options: Object.keys(LIQ).map(function (k) { return { v: k, label: LIQ[k].label }; }) }
    ],
    actions: [{ id: 'weigh', label: 'Weigh it' }, { id: 'vol', label: 'Measure volume by displacement' }, { id: 'drop', label: 'Put it in the tank' }],
    canAct: function (s, id) { return !s[id]; },
    init: function () { return {}; },
    act: function (s, id) { var o = Object.assign({}, s); o[id] = true; return o; },
    readings: function (s, p) {
      var m = s.weigh ? mass(p.obj) : null, V = s.vol ? OBJ[p.obj].V : null;
      return { obj: OBJ[p.obj].label, liq: LIQ[p.liq].label, m: m, V: V, rho: m != null && V ? Math.round(m / V * 100) / 100 : null, fate: s.drop ? (floats(p.obj, p.liq) ? 'floats' : 'sinks') : null };
    },
    readoutText: function (r) { return r.obj + ': mass ' + (r.m == null ? '?' : r.m.toFixed(1) + ' g') + '  ·  volume ' + (r.V == null ? '?' : r.V + ' cm³') + (r.rho != null ? '  ·  density ' + r.rho.toFixed(2) + ' g/cm³' : '') + (r.fate ? '  ·  it ' + r.fate + ' in ' + r.liq.toLowerCase() : ''); },
    columns: [{ key: 'obj', label: 'Object' }, { key: 'm', label: 'Mass (g)', dp: 1 }, { key: 'V', label: 'Volume (cm³)', dp: 0 }, { key: 'rho', label: 'Density (g/cm³)', dp: 2 }, { key: 'liq', label: 'Liquid' }, { key: 'fate', label: 'Floats or sinks' }],
    graph: { x: 'V', y: 'm', xLabel: 'Volume (cm³)', yLabel: 'Mass (g)', join: false, xMax: function () { return 50; }, yMax: function () { return 60; },
      series: function (p) { return OBJ[p.obj].label.toLowerCase(); } },
    notes: 'Typical densities for these materials. Density = mass ÷ volume. On the graph, steeper points are denser materials; any point above the line mass = volume is denser than water. Choose a new object to start again.',

    bench: function (g, s, p) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var O = OBJ[p.obj], sz = 14 + Math.cbrt(O.V) * 6;
      S('rect', { x: 0, y: 362, width: 640, height: 38, class: 'bench-top' }, g);
      // balance
      S('rect', { x: 30, y: 320, width: 150, height: 42, rx: 6, fill: 'var(--lab-card)', stroke: 'var(--lab-line)', 'stroke-width': 2 }, g);
      S('rect', { x: 80, y: 330, width: 92, height: 24, rx: 4, class: 'lcd' }, g);
      S('text', { x: 166, y: 349, class: 'lcd-text', 'text-anchor': 'end', style: 'font-size:16px' }, g).textContent = s.weigh ? mass(p.obj).toFixed(1) + ' g' : '0.0 g';
      if (s.weigh && !s.vol) S('rect', { x: 105 - sz / 2, y: 320 - sz, width: sz, height: sz, rx: 3, fill: O.col, stroke: '#666' }, g);
      // measuring cylinder 0-100 cm3
      var cx = 300, base = 340, scale = 2.2, w0 = 50 + (s.vol && !s.drop ? O.V : 0);
      S('path', { d: 'M' + (cx - 26) + ' 100v' + (base - 100) + 'h52v-' + (base - 100), class: 'glass' }, g);
      S('rect', { x: cx - 24, y: base - w0 * scale, width: 48, height: w0 * scale, fill: '#9ec9ea', 'fill-opacity': 0.45 }, g);
      for (var v = 0; v <= 100; v += 10) S('line', { x1: cx + 26, x2: cx + 34, y1: base - v * scale, y2: base - v * scale, stroke: 'var(--lab-muted)' }, g);
      for (v = 0; v <= 100; v += 20) S('text', { x: cx + 38, y: base - v * scale + 4, class: 'label', style: 'font-size:11px' }, g).textContent = v;
      if (s.vol && !s.drop) S('rect', { x: cx - Math.min(20, sz / 2), y: base - Math.min(40, sz), width: Math.min(40, sz), height: Math.min(40, sz), rx: 3, fill: O.col, stroke: '#666' }, g);
      S('text', { x: cx, y: 90, class: 'label', 'text-anchor': 'middle' }, g).textContent = s.vol ? '50 → ' + (50 + O.V) + ' cm³' : '50 cm³ of water';
      // tank
      S('rect', { x: 430, y: 200, width: 170, height: 150, fill: p.liq === 'salt' ? '#d6e6f2' : '#cfe3f5', 'fill-opacity': 0.7, stroke: 'var(--lab-glass)', 'stroke-width': 2 }, g);
      if (s.drop) { var fl = floats(p.obj, p.liq), sub = O.rho / LIQ[p.liq].rho; var y = fl ? 200 - sz + sz * sub : 350 - sz; S('rect', { x: 515 - sz / 2, y: y, width: sz, height: sz, rx: 3, fill: O.col, stroke: '#666' }, g); }
      S('text', { x: 515, y: 190, class: 'label', 'text-anchor': 'middle' }, g).textContent = LIQ[p.liq].label + ' (' + LIQ[p.liq].rho.toFixed(2) + ' g/cm³)';
    },

    particles: {
      title: 'Particle packing',
      legend: [{ color: '#888', label: 'Particles in 1 cm³ (not to scale)' }],
      init: function () { return {}; },
      frame: function (P, s, p, dt, w, h, g) {
        function box(x, rho, label, col) {
          g.strokeStyle = '#8aa'; g.lineWidth = 2; g.strokeRect(x, 60, 140, 140);
          var n = Math.round(Math.sqrt(rho) * 5), step = 140 / n, rr = Math.min(step / 2 - 1, 4 + rho * 1.2);
          for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) { g.beginPath(); g.arc(x + step / 2 + i * step, 60 + step / 2 + j * step, rr, 0, 6.283); g.fillStyle = col; g.fill(); }
          g.fillStyle = '#556'; g.font = '12px sans-serif'; g.textAlign = 'center'; g.fillText(label, x + 70, 220); g.fillText(rho.toFixed(2) + ' g/cm³', x + 70, 238); g.textAlign = 'left';
        }
        box(20, OBJ[p.obj].rho, OBJ[p.obj].label, OBJ[p.obj].col === '#f3efe2' ? '#c9b98a' : OBJ[p.obj].col);
        box(200, LIQ[p.liq].rho, LIQ[p.liq].label, '#3b82c4');
        return 'Density is how much mass is packed into each cm³. If the object packs less mass per cm³ than the liquid, it floats.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
