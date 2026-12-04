/* Lab: Friction on different surfaces.
 * A 200 g wooden block, with 0 to 3 extra 100 g masses, is pulled with a newtonmeter until it starts to move.
 * Force to start it moving = mu x weight (g = 9.8 N/kg). Typical starting-friction coefficients for wood on:
 *   glass 0.25, varnished wood 0.40, carpet 0.60, sandpaper 0.90, rubber mat 1.00.
 * Newtonmeter read to 0.1 N, and the peak is hard to catch: each pull reads up to 0.2 N either side.
 */
(function (root) {
  'use strict';
  var SURF = { glass: { mu: 0.25, label: 'Glass' }, wood: { mu: 0.40, label: 'Varnished wood' }, carpet: { mu: 0.60, label: 'Carpet' }, sand: { mu: 0.90, label: 'Sandpaper' }, rubber: { mu: 1.00, label: 'Rubber mat' } };
  function weight(extra) { return (0.2 + 0.1 * extra) * 9.8; }
  function friction(surf, extra) { return SURF[surf].mu * weight(extra); }
  var MODEL = { SURF: SURF, weight: weight, friction: friction };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;

  root.LLLab.register('friction', {
    title: 'Friction on different surfaces',
    mode: 'steps',
    controls: [
      { id: 'surf', label: 'Surface', type: 'select', value: 'wood', options: Object.keys(SURF).map(function (k) { return { v: k, label: SURF[k].label }; }) },
      { id: 'extra', label: 'Extra 100 g masses on the block', type: 'range', min: 0, max: 3, step: 1, value: 0, unit: '' }
    ],
    actions: [{ id: 'pull', label: 'Pull until it starts to move', record: true }],
    init: function (p, r) { return { r: r, pulled: false, read: 0 }; },
    act: function (s, id, p) { var F = friction(p.surf, +p.extra) + (s.r() * 2 - 1) * 0.2; return { r: s.r, pulled: true, read: Math.max(0, Math.round(F * 10) / 10) }; },
    readings: function (s, p) { return { surf: SURF[p.surf].label, extra: +p.extra, W: Math.round(weight(+p.extra) * 100) / 100, F: s.pulled ? s.read : null }; },
    readoutText: function (r) { return 'Weight of block: ' + r.W.toFixed(2) + ' N  ·  ' + (r.F == null ? 'Pull to measure the friction' : 'Newtonmeter reading as it starts to move: ' + r.F.toFixed(1) + ' N'); },
    columns: [{ key: 'surf', label: 'Surface' }, { key: 'extra', label: 'Extra masses', dp: 0 }, { key: 'W', label: 'Weight (N)', dp: 2 }, { key: 'F', label: 'Force to start moving (N)', dp: 1 }],
    graph: { x: 'W', y: 'F', xLabel: 'Weight of block (N)', yLabel: 'Force to start moving (N)', groupBySeries: true, join: false, xMax: function () { return 5; }, yMax: function () { return 5; },
      series: function (p) { return SURF[p.surf].label.toLowerCase(); } },
    notes: 'Typical friction values for wood sliding on each surface. The newtonmeter peak is hard to catch, so each pull reads a little differently: pull three times and take the mean. Force to start moving ÷ weight is the same for one surface whatever the load.',

    bench: function (g, s, p) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, colors = { glass: '#d8eef4', wood: '#c9a36a', carpet: '#9a6fb0', sand: '#d6c08a', rubber: '#444' }, i;
      A.bench(g);
      S('rect', { x: 40, y: 300, width: 560, height: 22, rx: 4, fill: colors[p.surf], stroke: 'rgba(0,0,0,.25)', filter: 'url(#ll-shadow)' }, g);
      var rnd = LLLab.rng(4);
      if (p.surf === 'sand' || p.surf === 'carpet') for (i = 0; i < 160; i++) S('circle', { cx: 44 + rnd() * 552, cy: 302 + rnd() * 18, r: 1, fill: 'rgba(0,0,0,.2)' }, g);
      if (p.surf === 'glass') S('rect', { x: 50, y: 302, width: 540, height: 4, rx: 2, fill: '#fff', 'fill-opacity': 0.7 }, g);
      var bx = s.pulled ? 220 : 180;
      S('rect', { x: bx, y: 250, width: 110, height: 50, rx: 4, fill: '#c98f4f', stroke: '#8a5a2a', filter: 'url(#ll-shadow)' }, g);
      for (i = 0; i < 4; i++) S('path', { d: 'M' + (bx + 6) + ' ' + (258 + i * 11) + 'q50 ' + (i % 2 ? 4 : -4) + ' 98 0', fill: 'none', stroke: '#a86f37', 'stroke-width': 1.2 }, g);
      for (i = 0; i < +p.extra; i++) { S('rect', { x: bx + 20, y: 238 - i * 12, width: 70, height: 11, rx: 2, fill: '#d4a017', stroke: '#8a6a0a' }, g); S('rect', { x: bx + 24, y: 239 - i * 12, width: 62, height: 2, fill: '#fff', 'fill-opacity': 0.5 }, g); }
      // newton meter
      var F = s.pulled ? s.read : 0, mx = bx + 160;
      S('line', { x1: bx + 110, x2: mx, y1: 275, y2: 275, stroke: '#334155', 'stroke-width': 2 }, g);
      S('rect', { x: mx, y: 262, width: 160, height: 26, rx: 13, fill: '#e2e8f0', stroke: '#475569', 'stroke-width': 2 }, g);
      for (i = 0; i <= 5; i++) S('line', { x1: mx + 12 + i * 26, x2: mx + 12 + i * 26, y1: 264, y2: 272, stroke: '#475569' }, g);
      S('rect', { x: mx + 10, y: 278, width: Math.min(132, F * 26), height: 6, rx: 3, fill: '#e23b3b' }, g);
      S('rect', { x: mx + 160, y: 270, width: 26, height: 10, rx: 4, fill: '#475569' }, g);
      if (s.pulled) { S('path', { d: 'M' + (mx + 200) + ' 275h' + (20 + F * 10), stroke: '#e23b3b', 'stroke-width': 5, 'stroke-linecap': 'round' }, g); S('path', { d: 'M' + (mx + 220 + F * 10) + ' 266l14 9l-14 9z', fill: '#e23b3b' }, g); }
      A.tag(g, mx + 80, 262, mx + 80, 212, 'newton meter: ' + (s.pulled ? s.read.toFixed(1) : '0.0') + ' N', '#B91C1C');
      A.pill(g, 320, 110, SURF[p.surf].label, '#7E22CE');
      A.pill(g, 320, 142, 'block + ' + p.extra + ' × 100 g = ' + (200 + 100 * +p.extra) + ' g', '#A16207');
    },

    particles: {
      focus: { x: 250, y: 300, r: 22 },
      title: 'Close-up of the surfaces',
      legend: [{ color: '#c98f4f', label: 'Block surface' }, { color: '#888', label: 'Floor surface' }],
      init: function () { return {}; },
      frame: function (P, s, p, dt, w, h, g) {
        var rough = SURF[p.surf].mu, press = 6 + +p.extra * 4, mid = h / 2;
        function edge(y0, dir, col, seed) {
          var rr = LLLab.rng(seed); g.beginPath(); g.moveTo(0, y0 - dir * 60);
          for (var x = 0; x <= w; x += 12) g.lineTo(x, y0 + dir * rr() * rough * 22);
          g.lineTo(w, y0 - dir * 60); g.closePath(); g.fillStyle = col; g.fill();
        }
        edge(mid + 30 - press, 1, '#c98f4f', 3);
        edge(mid + 30 + 18 - press, -1, '#888', 7);
        g.fillStyle = '#556'; g.font = '12px sans-serif'; g.fillText('magnified', 8, 16);
        return 'Even smooth-looking surfaces have bumps. Rougher surfaces lock together more, and a heavier block presses the bumps together harder, so both need a bigger force to start sliding.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
