/* Lab: Coloured light, filters and objects.
 * Light is treated as three bands, red, green and blue (the three the eye tells apart).
 * What reaches the eye in each band = lamp x fraction the filter lets through x fraction the object reflects.
 * Real filters and paints leak a little of the other colours, so nothing is a perfect 0 or 100. Sensor reading +/- 1.
 */
(function (root) {
  'use strict';
  var LAMP = { white: [1, 1, 1], red: [1, 0, 0], green: [0, 1, 0], blue: [0, 0, 1], yellow: [1, 1, 0] };
  var FILT = { none: [1, 1, 1], red: [0.88, 0.03, 0.02], green: [0.04, 0.8, 0.05], blue: [0.02, 0.05, 0.78], yellow: [0.9, 0.85, 0.04], cyan: [0.04, 0.82, 0.85], magenta: [0.88, 0.04, 0.82] };
  var OBJ = { card: [0.92, 0.92, 0.9], tomato: [0.85, 0.08, 0.06], leaf: [0.1, 0.62, 0.08], mug: [0.12, 0.12, 0.6], banana: [0.88, 0.76, 0.08] };
  var NAME = { card: 'white card', tomato: 'red tomato', leaf: 'green leaf', mug: 'blue mug', banana: 'yellow banana' };
  function after(lamp, filt) { return LAMP[lamp].map(function (v, k) { return v * FILT[filt][k]; }); }
  function eye(lamp, filt, obj) { return after(lamp, filt).map(function (v, k) { return 100 * v * OBJ[obj][k]; }); }
  // the colour the eye reports: a band counts when it is at least 45% of the strongest band
  function looks(e) {
    var m = Math.max(e[0], e[1], e[2]); if (m < 15) return 'black';
    var on = e.map(function (v) { return v >= 0.45 * m ? 1 : 0; }).join('');
    return { '111': 'white', '110': 'yellow', '011': 'cyan', '101': 'magenta', '100': 'red', '010': 'green', '001': 'blue' }[on];
  }
  var MODEL = { eye: eye, after: after, looks: looks };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg, BAND = ['#ef4444', '#22c55e', '#3b82f6'];
  function rgb(b, k) { k = k || 1; return 'rgb(' + b.map(function (v) { return Math.round(255 * Math.pow(Math.min(1, v * k), 0.75)); }).join(',') + ')'; }
  function grad(d, id, stops, vert) { var gr = S('linearGradient', { id: id, x1: 0, y1: 0, x2: vert ? 0 : 1, y2: vert ? 1 : 0 }, d); stops.forEach(function (s) { S('stop', { offset: s[0], 'stop-color': s[1], 'stop-opacity': s[2] == null ? 1 : s[2] }, gr); }); }
  // the object, drawn in the colour that reaches the eye; shade makes the darker parts
  function thing(g, o, x, y, fill) {
    var edge = { stroke: '#94a3b8', 'stroke-width': 1.6, 'stroke-linejoin': 'round' }, P = function (dd, at) { S('path', Object.assign({ d: dd, fill: fill }, edge, at || {}), g); };
    if (o === 'card') { P('M' + (x - 46) + ' ' + (y - 104) + 'h92v100h-92z'); }
    if (o === 'tomato') { P('M' + x + ' ' + (y - 84) + 'c34 -16 62 6 58 40c-4 30 -30 42 -58 42s-54 -12 -58 -42c-4 -34 24 -56 58 -40z'); P('M' + x + ' ' + (y - 84) + 'l-20 -8l14 -3l-3 -13l11 10l11 -10l-3 13l14 3z', { fill: '#1f2937', stroke: '#64748b' }); }
    if (o === 'leaf') { P('M' + (x - 58) + ' ' + (y - 16) + 'c0 -60 50 -92 116 -88c0 64 -44 104 -100 92z'); S('path', { d: 'M' + (x - 58) + ' ' + (y - 4) + 'L' + (x + 34) + ' ' + (y - 84) + 'M' + (x - 18) + ' ' + (y - 40) + 'l-6 -34M' + (x + 8) + ' ' + (y - 62) + 'l34 4', stroke: '#111827', 'stroke-opacity': 0.45, 'stroke-width': 2.4, fill: 'none' }, g); }
    if (o === 'mug') { S('path', { d: 'M' + (x + 34) + ' ' + (y - 78) + 'c40 -8 40 58 0 52', fill: 'none', stroke: '#94a3b8', 'stroke-width': 14 }, g); S('path', { d: 'M' + (x + 34) + ' ' + (y - 78) + 'c40 -8 40 58 0 52', fill: 'none', stroke: fill, 'stroke-width': 11 }, g); P('M' + (x - 44) + ' ' + (y - 100) + 'h80v84q0 14 -14 14h-52q-14 0 -14 -14z'); }
    if (o === 'banana') { P('M' + (x - 62) + ' ' + (y - 74) + 'q8 -8 14 0q22 46 92 30q14 0 10 14q-34 34 -84 18q-38 -16 -32 -62z'); }
  }
  root.LLLab.register('colour', {
    title: 'Coloured light and filters',
    mode: 'steps',
    controls: [
      { id: 'lamp', label: 'Lamp', type: 'select', value: 'white', options: ['white', 'red', 'green', 'blue', 'yellow'].map(function (v) { return { v: v, label: v.charAt(0).toUpperCase() + v.slice(1) }; }) },
      { id: 'filt', label: 'Filter', type: 'select', value: 'none', options: ['none', 'red', 'green', 'blue', 'yellow', 'cyan', 'magenta'].map(function (v) { return { v: v, label: v === 'none' ? 'No filter' : v.charAt(0).toUpperCase() + v.slice(1) }; }) },
      { id: 'obj', label: 'Object', type: 'select', value: 'card', options: Object.keys(NAME).map(function (v) { return { v: v, label: NAME[v].charAt(0).toUpperCase() + NAME[v].slice(1) }; }) }
    ],
    init: function (p, r) { return { n: [0, 0, 0].map(function () { return Math.round(r() * 2 - 1); }) }; },
    act: function (s) { return s; },
    readings: function (s, p) {
      var e = eye(p.lamp, p.filt, p.obj), q = e.map(function (v, k) { return v < 0.5 ? 0 : Math.max(0, Math.round(v) + s.n[k]); });
      return { lamp: p.lamp, filt: p.filt, obj: NAME[p.obj], R: q[0], G: q[1], B: q[2], looks: looks(e) };
    },
    readoutText: function (r) { return 'Lamp ' + r.lamp + ', filter ' + r.filt + ', ' + r.obj + ': the eye gets red ' + r.R + '%, green ' + r.G + '%, blue ' + r.B + '%. It looks ' + r.looks + '.'; },
    columns: [{ key: 'lamp', label: 'Lamp' }, { key: 'filt', label: 'Filter' }, { key: 'obj', label: 'Object' }, { key: 'R', label: 'Red light (%)', dp: 0 }, { key: 'G', label: 'Green light (%)', dp: 0 }, { key: 'B', label: 'Blue light (%)', dp: 0 }, { key: 'looks', label: 'Looks' }],
    tiles: ['R', 'G', 'B', 'looks'],
    graph: { type: 'bars', x: 'lamp', y: 'R', xLabel: 'Colour of light reaching the eye', yLabel: 'Amount of light (%)', yMax: 100, bars: [{ key: 'R', label: 'Red' }, { key: 'G', label: 'Green' }, { key: 'B', label: 'Blue' }],
      series: function (p) { return p.lamp + ' lamp, ' + (p.filt === 'none' ? 'no' : p.filt) + ' filter, ' + NAME[p.obj]; } },
    notes: 'Model: white light is treated as equal amounts of red, green and blue. A filter lets some colours through and absorbs the rest. An object reflects some colours and absorbs the rest. Real light has a whole spectrum of colours, and real filters leak a little.',
    ambient: true,
    bench: function (g, s, p, ctx) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, clock = (ctx && ctx.clock) || 0, d = S('defs', null, g), L = LAMP[p.lamp], F = after(p.lamp, p.filt), e = eye(p.lamp, p.filt, p.obj).map(function (v) { return v / 100; }), k;
      var name = looks(eye(p.lamp, p.filt, p.obj)), dark = Math.max(F[0], F[1], F[2]) < 0.15;
      grad(d, 'col-room', [[0, '#0f172a'], [1, '#253150']], true);
      grad(d, 'col-b1', [[0, rgb(L), 0.75], [1, rgb(L), 0.5]]);
      grad(d, 'col-b2', [[0, rgb(F), dark ? 0.06 : 0.6], [1, rgb(F), dark ? 0.02 : 0.38]]);
      S('rect', { x: 0, y: 0, width: 640, height: 400, rx: 10, fill: 'url(#col-room)' }, g);
      A.bench(g, 344);
      // beams: lamp to filter, filter to object
      S('path', { d: 'M112 176L252 142V262L112 212z', fill: 'url(#col-b1)' }, g);
      S('path', { d: 'M262 140L440 112V300L262 264z', fill: 'url(#col-b2)' }, g);
      // lamp
      S('rect', { x: 62, y: 214, width: 12, height: 130, fill: 'url(#ll-steel)' }, g); S('rect', { x: 34, y: 334, width: 68, height: 11, rx: 4, fill: 'url(#ll-steel)' }, g);
      S('path', { d: 'M28 170h48l38 -12v72l-38 -12h-48q-10 0 -10 -10v-28q0 -10 10 -10z', fill: '#475569', stroke: '#1e293b', 'stroke-width': 2, filter: 'url(#ll-shadow)' }, g);
      S('ellipse', { cx: 114, cy: 194, rx: 8, ry: 35, fill: rgb(L), stroke: '#fff', 'stroke-width': 1.5, filter: 'url(#ll-glow)' }, g);
      // filter in its holder
      var fc = p.filt === 'none' ? null : rgb(FILT[p.filt]);
      S('rect', { x: 251, y: 272, width: 12, height: 72, fill: 'url(#ll-steel)' }, g); S('rect', { x: 224, y: 334, width: 66, height: 11, rx: 4, fill: 'url(#ll-steel)' }, g);
      if (fc) S('path', { d: 'M246 128l22 -8v156l-22 -8z', fill: fc, 'fill-opacity': 0.82, stroke: '#f8fafc', 'stroke-width': 2.5 }, g);
      else S('path', { d: 'M246 128l22 -8v156l-22 -8z', fill: 'none', stroke: '#94a3b8', 'stroke-width': 3 }, g);
      // object on a stand
      S('rect', { x: 380, y: 300, width: 160, height: 46, rx: 6, fill: '#1f2937', stroke: '#475569' }, g);
      S('ellipse', { cx: 460, cy: 300, rx: 78, ry: 9, fill: rgb(F, 0.45), 'fill-opacity': 0.8 }, g);
      thing(g, p.obj, 460, 298, name === 'black' ? rgb(e, 0.9) : rgb(e, 0.92 / Math.max(e[0], e[1], e[2])));
      // light from the object to the eye, one line for each band that gets there
      for (k = 0; k < 3; k++) if (e[k] > 0.1) {
        var ry = 146 + k * 12;
        S('path', { d: 'M478 ' + (226 + k * 4) + 'L566 ' + ry, stroke: BAND[k], 'stroke-width': 1.5 + e[k] * 4, 'stroke-linecap': 'round', fill: 'none', 'stroke-opacity': 0.9 }, g);
        S('path', { d: 'M478 ' + (226 + k * 4) + 'L566 ' + ry, stroke: '#fff', 'stroke-width': 1.6, 'stroke-dasharray': '3 18', 'stroke-dashoffset': -clock * 50, fill: 'none' }, g);
      }
      S('path', { d: 'M562 156q30 -34 64 0q-34 34 -64 0z', fill: '#fff', stroke: '#cbd5e1', 'stroke-width': 2 }, g);
      S('circle', { cx: 590, cy: 156, r: 13, fill: '#7c5230' }, g); S('circle', { cx: 588, cy: 156, r: 6.5, fill: '#0b1220' }, g); S('circle', { cx: 585, cy: 153, r: 2, fill: '#fff' }, g);
      A.pill(g, 72, 140, p.lamp + ' lamp', '#475569');
      A.pill(g, 257, 102, p.filt === 'none' ? 'no filter' : p.filt + ' filter', '#475569');
      A.pill(g, 460, 324, NAME[p.obj], '#475569');
      A.pill(g, 540, 60, 'looks ' + name, '#7E22CE');
      if (dark) A.pill(g, 350, 60, 'almost no light gets through', '#B45309');
    },
    particles: {
      focus: { x: 257, y: 200, r: 22 },
      title: 'what happens to each colour',
      legend: [{ color: BAND[0], label: 'Red light' }, { color: BAND[1], label: 'Green light' }, { color: BAND[2], label: 'Blue light' }],
      init: function () { return { ph: 0 }; },
      frame: function (P, s, p, dt, w, h, g) {
        var L = LAMP[p.lamp], F = after(p.lamp, p.filt), e = eye(p.lamp, p.filt, p.obj), k, x, fx = 128, ox = 262, q;
        P.ph = (P.ph + dt * 60) % 628;
        g.fillStyle = '#111827'; g.fillRect(0, 0, w, h);
        g.fillStyle = p.filt === 'none' ? 'rgba(148,163,184,.12)' : rgb(FILT[p.filt]); g.globalAlpha = p.filt === 'none' ? 1 : 0.55; g.fillRect(fx, 34, 30, h - 64); g.globalAlpha = 1;
        g.fillStyle = rgb(OBJ[p.obj]); g.globalAlpha = 0.85; g.fillRect(ox, 34, 26, h - 64); g.globalAlpha = 1;
        g.fillStyle = '#e5e7eb'; g.font = '700 11px system-ui, sans-serif'; g.textAlign = 'center';
        g.fillText('lamp', 40, 22); g.fillText(p.filt === 'none' ? 'no filter' : 'filter', fx + 15, 22); g.fillText('object', ox + 13, 22); g.fillText('to the eye', 326, 22);
        function wave(x1, x2, y, amp, col, len) {
          if (amp < 0.06) return; g.strokeStyle = col; g.lineWidth = 1.2 + amp * 2.6; g.lineCap = 'round'; g.beginPath();
          for (x = x1; x <= x2; x += 2) { var yy = y + Math.sin((x - P.ph) / len * 6.2832) * 11 * Math.sqrt(amp); if (x === x1) g.moveTo(x, yy); else g.lineTo(x, yy); } g.stroke();
        }
        function stop(x, y, col) { g.strokeStyle = col; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 6, y - 6); g.lineTo(x + 6, y + 6); g.moveTo(x + 6, y - 6); g.lineTo(x - 6, y + 6); g.stroke(); }
        for (k = 0; k < 3; k++) {
          q = 78 + k * 74; var len = [30, 25, 20][k], o = e[k] / 100;
          wave(8, fx, q, L[k], BAND[k], len);
          if (L[k] > 0 && F[k] < 0.1) stop(fx + 15, q, '#fff');
          wave(fx + 30, ox, q, F[k], BAND[k], len);
          if (F[k] >= 0.1 && o < 0.15 * F[k]) stop(ox + 13, q, '#fff');
          wave(ox + 26, w - 4, q, o, BAND[k], len);
          if (L[k] === 0) { g.fillStyle = '#64748b'; g.fillText('none', 66, q + 4); }
        }
        g.textAlign = 'left';
        var nm = ['red', 'green', 'blue'], th = nm.filter(function (n, i) { return F[i] >= 0.1; }), out = nm.filter(function (n, i) { return e[i] >= 10; });
        function list(a) { return a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0]; }
        if (!th.length) return 'The filter absorbs all the light from the lamp, so the object looks black.';
        return (p.filt === 'none' ? 'With no filter, ' : 'The filter lets ') + list(th) + ' light ' + (p.filt === 'none' ? (th.length > 1 ? 'reach' : 'reaches') + ' the object. ' : 'through. ') + (out.length ? 'The object reflects ' + list(out) + ' to your eye' + (out.length < th.length ? ', and absorbs the rest.' : '.') : 'The object absorbs it, so nothing much reaches your eye and it looks black.');
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
