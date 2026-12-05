/* Lab: Energy and the bouncing ball.
 * A ball is dropped from rest next to a metre ruler. Air resistance is ignored; at each bounce the ball keeps a
 * fraction k of its energy, so it rises to k x the height it fell from (k = e^2, e = coefficient of restitution).
 *   k on a hard floor: super ball 0.80, tennis ball 0.55, table-tennis ball 0.65, rubber ball 0.70, plasticine 0.02
 *   On carpet, k is multiplied by 0.75.
 * The first bounce height is read by eye against the ruler: nearest 1 cm, with a reading error of up to +/-2 cm.
 * Fall time t = sqrt(2h / g), g = 9.8 m/s2. The animation runs in real time.
 */
(function (root) {
  'use strict';
  var GR = 9.8;
  var BALL = { super: { name: 'Super ball', k: 0.8, col: '#C0186A', r: 9 }, tennis: { name: 'Tennis ball', k: 0.55, col: '#c6e03a', r: 13 }, tt: { name: 'Table-tennis ball', k: 0.65, col: '#f97316', r: 8 }, rubber: { name: 'Rubber ball', k: 0.7, col: '#1F6FB2', r: 11 }, clay: { name: 'Plasticine ball', k: 0.02, col: '#8b5cf6', r: 10 } };
  var FLOOR = { hard: 1, carpet: 0.75 };
  function kept(ball, floor) { return BALL[ball].k * FLOOR[floor]; }
  function bounce(h, ball, floor) { return h * kept(ball, floor); }
  // height (cm) at time t (s) after release from h0 cm
  function height(h0, k, t) {
    var h = h0 / 100, tt = t;
    var tf = Math.sqrt(2 * h / GR);
    if (tt < tf) return (h - 0.5 * GR * tt * tt) * 100;
    tt -= tf;
    for (var n = 0; n < 12; n++) {
      h *= k; if (h < 0.002) return 0;
      var up = Math.sqrt(2 * h / GR);
      if (tt < 2 * up) { var v = GR * up; return (v * tt - 0.5 * GR * tt * tt) * 100; }
      tt -= 2 * up;
    }
    return 0;
  }
  // number of bounces completed by time t
  function bounces(h0, k, t) {
    var h = h0 / 100, tt = t - Math.sqrt(2 * h / GR), n = 0;
    while (tt >= 0 && n < 12) { n++; h *= k; if (h < 0.002) return 12; tt -= 2 * Math.sqrt(2 * h / GR); }
    return n;
  }
  var MODEL = { BALL: BALL, kept: kept, bounce: bounce, height: height, bounces: bounces };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;

  root.LLLab.register('bouncing-ball', {
    title: 'Energy and the bouncing ball',
    mode: 'timed', maxTime: 4, recordOnDone: true,
    controls: [
      { id: 'h', label: 'Drop height', type: 'range', min: 20, max: 200, step: 20, value: 100, unit: 'cm' },
      { id: 'ball', label: 'Ball', type: 'select', value: 'tennis', options: Object.keys(BALL).map(function (k) { return { v: k, label: BALL[k].name }; }) },
      { id: 'floor', label: 'Floor', type: 'select', value: 'hard', options: [{ v: 'hard', label: 'Hard floor' }, { v: 'carpet', label: 'Carpet' }] }
    ],
    tiles: ['h', 'b', 'pc'],
    init: function (p, r) { return { t: 0, peak: 0, err: Math.round(r() * 4 - 2) }; },
    step: function (s, dt, p) {
      var t = s.t + dt, h0 = +p.h, tf = Math.sqrt(2 * h0 / 100 / GR), peak = s.peak;
      if (t > tf + 0.02) { var up = Math.sqrt(2 * bounce(h0, p.ball, p.floor) / 100 / GR); if (t >= tf + up) peak = bounce(h0, p.ball, p.floor); }
      return { t: t, peak: peak, err: s.err };
    },
    readings: function (s, p) {
      var b = s.peak > 0 ? Math.max(0, Math.round(s.peak) + s.err) : 0, h0 = +p.h;
      return { ball: BALL[p.ball].name, floor: p.floor, h: h0, b: b, pc: s.peak > 0 ? Math.round(b / h0 * 100) : 0, time: s.t };
    },
    readoutText: function (r) { return r.ball + ' dropped from ' + r.h + ' cm' + (r.b ? '  ·  first bounce: ' + r.b + ' cm (' + r.pc + '% of the drop)' : ''); },
    columns: [{ key: 'ball', label: 'Ball' }, { key: 'floor', label: 'Floor' }, { key: 'h', label: 'Drop height (cm)', dp: 0 }, { key: 'b', label: 'Bounce height (cm)', dp: 0 }, { key: 'pc', label: 'Energy kept (%)', dp: 0 }],
    graph: { x: 'h', y: 'b', xLabel: 'Drop height (cm)', yLabel: 'Height of first bounce (cm)', groupBySeries: true, join: false, xMax: function () { return 200; }, yMax: function () { return 180; },
      series: function (p) { return BALL[p.ball].name + (p.floor === 'carpet' ? ' (carpet)' : ''); } },
    notes: 'Illustrative model. As the ball falls, gravitational potential energy is transferred to kinetic energy. At each bounce some energy is transferred to the surroundings as heat and sound, so the ball never returns to its starting height. Bounce height ÷ drop height shows the fraction of energy kept. Reading by eye adds an error, so repeat each drop.',

    bench: function (g, s, p) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, B = BALL[p.ball], h0 = +p.h, floorY = 352, scale = 1.5, k = kept(p.ball, p.floor);
      var hNow = s.t > 0 ? Math.max(0, height(h0, k, s.t)) : h0;
      A.bench(g);
      if (p.floor === 'carpet') S('rect', { x: 120, y: floorY - 4, width: 360, height: 10, rx: 3, fill: '#9b3d3d' }, g);
      // metre ruler 0-200 cm
      S('rect', { x: 190, y: floorY - 200 * scale - 6, width: 30, height: 200 * scale + 6, fill: '#f6d77a', stroke: '#b8962e' }, g);
      for (var c = 0; c <= 200; c += 10) {
        var y = floorY - c * scale;
        S('line', { x1: 190, x2: 190 + (c % 50 ? 9 : 16), y1: y, y2: y, stroke: '#3b2f10', 'stroke-width': c % 50 ? 1 : 1.6 }, g);
        if (c % 50 === 0) S('text', { x: 224, y: y + 4, class: 'label', style: 'font-size:11px;font-weight:700' }, g).textContent = c;
      }
      // release clamp
      A.stand(g, { x: 440, top: 20, arms: [{ y: floorY - h0 * scale - B.r - 6, to: 300 }] });
      S('line', { x1: 225, x2: 330, y1: floorY - h0 * scale, y2: floorY - h0 * scale, stroke: '#B91C1C', 'stroke-dasharray': '6 4', 'stroke-width': 1.5 }, g);
      if (s.peak > 0) S('line', { x1: 225, x2: 330, y1: floorY - s.peak * scale, y2: floorY - s.peak * scale, stroke: '#15803D', 'stroke-dasharray': '6 4', 'stroke-width': 1.5 }, g);
      // ball, squashed when touching the floor
      var by = floorY - hNow * scale - B.r, sq = hNow < 0.6 && s.t > 0 ? 0.7 : 1;
      S('ellipse', { cx: 300, cy: floorY - 2 - B.r * sq, rx: B.r * (2 - sq) * 0.95 + 1, ry: 3, fill: '#000', 'fill-opacity': 0.12 }, g);
      S('ellipse', { cx: 300, cy: hNow < 0.6 && s.t > 0 ? floorY - B.r * sq : by, rx: B.r * (2 - sq), ry: B.r * sq, fill: B.col, stroke: 'rgba(0,0,0,.3)' }, g);
      S('ellipse', { cx: 296, cy: (hNow < 0.6 && s.t > 0 ? floorY - B.r * sq : by) - B.r * 0.35, rx: B.r * 0.35, ry: B.r * 0.2, fill: '#fff', 'fill-opacity': 0.6 }, g);
      A.pill(g, 360, floorY - h0 * scale - 12, 'drop ' + h0 + ' cm', '#B91C1C');
      if (s.peak > 0) A.pill(g, 372, floorY - s.peak * scale + 14, 'bounce ≈ ' + Math.round(s.peak) + ' cm', '#15803D');
      // energy bars
      var ep = hNow / h0, lost = s.t > 0 ? 1 - Math.pow(k, bounces(h0, k, s.t)) : 0;
      var bars = [['GPE', ep, '#1F6FB2'], ['KE', Math.max(0, 1 - ep - lost), '#C0186A'], ['heat + sound', lost, '#C27A1E']];
      bars.forEach(function (b, i) {
        var x = 500 + i * 46, hgt = 150 * Math.max(0, Math.min(1, b[1]));
        S('rect', { x: x, y: 200, width: 30, height: 150, rx: 6, fill: '#eef2f6', stroke: '#cbd5e1' }, g);
        S('rect', { x: x, y: 350 - hgt, width: 30, height: hgt, rx: 6, fill: b[2] }, g);
        S('text', { x: x + 15, y: 370, 'text-anchor': 'middle', class: 'label', style: 'font-size:10px;font-weight:700' }, g).textContent = b[0];
      });
      A.pill(g, 569, 180, 'energy stores', '#475569');
    },

    particles: {
      focus: { x: 300, y: 340, r: 20 },
      title: 'Energy transfers in one bounce',
      legend: [{ color: '#1F6FB2', label: 'Gravitational potential energy' }, { color: '#C0186A', label: 'Kinetic energy' }, { color: '#C27A1E', label: 'Heat and sound to the surroundings' }],
      init: function () { return {}; },
      frame: function (P, s, p, dt, w, h, g) {
        var k = kept(p.ball, p.floor), cy = h / 2, steps = [['Top', '#1F6FB2', 1], ['Falling', '#C0186A', 1], ['Bounce', '#C27A1E', 1 - k], ['Back up', '#1F6FB2', k]];
        g.font = 'bold 12px sans-serif'; g.textAlign = 'center';
        steps.forEach(function (st, i) {
          var x = 50 + i * ((w - 100) / 3), r0 = 14 + 26 * st[2];
          g.fillStyle = st[1]; g.globalAlpha = 0.85; g.beginPath(); g.arc(x, cy, r0, 0, 6.283); g.fill(); g.globalAlpha = 1;
          g.fillStyle = '#223'; g.fillText(st[0], x, cy + 58);
          if (i < 3) { g.strokeStyle = '#99a'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 44, cy); g.lineTo(x + (w - 100) / 3 - 44, cy); g.stroke(); }
        });
        g.fillStyle = '#223'; g.fillText(Math.round(k * 100) + '% of the energy is kept after each bounce', w / 2, 34);
        g.textAlign = 'left';
        return 'Energy is never destroyed: at each bounce some is transferred to the surroundings by heating and sound, so each bounce is lower.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
