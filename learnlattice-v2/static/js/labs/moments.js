/* Lab: Balancing a beam (the principle of moments).
 * A light beam 100 cm long turns on a pivot in the middle. One weight hangs on each side, 5 to 50 cm from the pivot.
 *   moment (N cm) = weight (N) x distance from the pivot (cm)
 * The beam is level when the two moments are equal. The pivot has a little friction, so it also stays level while the moments
 * differ by 1.5 N cm or less. The beam's own weight acts at the pivot, so it has no turning effect. The mystery parcel weighs 2.7 N.
 */
(function (root) {
  'use strict';
  var MYSTERY = 2.7, STICK = 1.5, MIN = 5, MAX = 50;
  function load(v) { return v === 'm' ? MYSTERY : +v; }
  function moment(F, d) { return Math.round(F * d * 100) / 100; }
  function net(Fl, dl, Fr, dr) { return moment(Fr, dr) - moment(Fl, dl); }   // positive: the right side goes down
  function level(Fl, dl, Fr, dr) { return Math.abs(net(Fl, dl, Fr, dr)) <= STICK + 1e-9; }
  var MODEL = { MYSTERY: MYSTERY, MIN: MIN, MAX: MAX, load: load, moment: moment, net: net, level: level };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg, K = root.LLLab.scene('mom'), PX = 320, PY = 150, CM = 4.9, RED = '#C2410C', BLUE = '#1F6FB2';
  K.css('.$-b1{stop-color:#f2d3a0}.$-b2{stop-color:#c9924f}html.dark .$-b1{stop-color:#b98a52}html.dark .$-b2{stop-color:#7c5427}.$-tick{stroke:#4a2f14}.$-num{fill:#4a2f14}html.dark .$-tick{stroke:#1c1108}html.dark .$-num{fill:#1c1108}');
  var view = { a: 0, v: 0, t: 0 };   // the angle on the screen: it follows the model and settles like a real beam
  function target(s, p) { return Math.max(-11, Math.min(11, level(load(p.load), s.dl, +p.w, s.dr) ? 0 : net(load(p.load), s.dl, +p.w, s.dr) * 0.16 + (net(load(p.load), s.dl, +p.w, s.dr) > 0 ? 1 : -1))); }
  function at(d, side) { var a = view.a * Math.PI / 180, x = side * d * CM; return { x: PX + x * Math.cos(a), y: PY + x * Math.sin(a) }; }

  function weight(g, d, x, y, n, label) {
    // a hanger with n newtons of brass discs
    S('path', { d: 'M' + x + ' ' + (y + 6) + 'V' + (y + 44), stroke: '#64748b', 'stroke-width': 3 }, g);
    S('path', { d: 'M' + (x - 5) + ' ' + (y + 2) + 'a5 5 0 1 1 5 6', fill: 'none', stroke: '#64748b', 'stroke-width': 3 }, g);
    for (var i = 0; i < n; i++) {
      var yy = y + 44 + i * 13;
      S('rect', { x: x - 24, y: yy, width: 48, height: 12, rx: 4, fill: 'url(#mom-brass)', stroke: '#8a5a12', 'stroke-width': 1 }, g);
      S('rect', { x: x - 20, y: yy + 2, width: 40, height: 2.4, rx: 1.2, fill: '#fff', 'fill-opacity': 0.5 }, g);
    }
    K.txt(g, x + (Math.abs(x - PX) < 50 ? (x < PX ? -46 : 46) : 0), y + (Math.abs(x - PX) < 50 ? 60 : 44 + n * 13 + 19), label, 'mom-ink', 'font-size:16px;font-weight:800');
  }
  function parcel(g, x, y, clock) {
    S('path', { d: 'M' + x + ' ' + (y + 4) + 'V' + (y + 40), stroke: '#64748b', 'stroke-width': 3 }, g);
    S('path', { d: 'M' + (x - 5) + ' ' + (y + 2) + 'a5 5 0 1 1 5 6', fill: 'none', stroke: '#64748b', 'stroke-width': 3 }, g);
    S('rect', { x: x - 33, y: y + 40, width: 66, height: 54, rx: 5, fill: 'url(#mom-box)', stroke: '#7c4a1e', 'stroke-width': 1.5, filter: 'url(#ll-shadow)' }, g);
    S('path', { d: 'M' + (x - 33) + ' ' + (y + 64) + 'h66M' + x + ' ' + (y + 40) + 'v54', stroke: '#C0186A', 'stroke-width': 7 }, g);
    S('path', { d: 'M' + x + ' ' + (y + 40) + 'q-20 -18 -24 -4t24 4q20 -18 24 -4t-24 4', fill: '#e2569a', stroke: '#8a1550', 'stroke-width': 1.5 }, g);
    K.txt(g, x + 17, y + 86, '?', null, 'font-size:20px;font-weight:800;fill:#fff');
    K.txt(g, Math.min(x, PX - 88), y + 114, 'mystery parcel', 'mom-ink', 'font-size:14px;font-weight:800');
  }

  root.LLLab.register('moments', {
    title: 'Balancing a beam',
    mode: 'steps',
    controls: [
      { id: 'load', label: 'On the left', type: 'select', value: '4', live: true, options: [{ v: '2', label: '2 N' }, { v: '3', label: '3 N' }, { v: '4', label: '4 N' }, { v: 'm', label: 'Mystery parcel' }] },
      { id: 'w', label: 'On the right', type: 'select', value: '2', live: true, options: [1, 2, 3, 4, 5, 6].map(function (n) { return { v: String(n), label: n + ' N' }; }) }
    ],
    init: function () { view.a = 0; return { dl: 20, dr: 20 }; },
    share: ['dl', 'dr'],
    drag: function (s, p) {
      function h(id, side, d, name) {
        var q = at(d, side);
        // the value is the place along the beam (left of the pivot is negative), so the arrow keys move a weight the way they point
        return { id: id, x: q.x, y: q.y + 2, label: 'Distance of the ' + name + ' weight from the pivot', value: side * d, min: side < 0 ? -MAX : MIN, max: side < 0 ? -MIN : MAX, step: 0.5, text: d + ' cm', toValue: function (x) { return (x - PX) / CM; } };
      }
      return [h('dl', -1, s.dl, 'left'), h('dr', 1, s.dr, 'right')];
    },
    set: function (s, id, v) { var n = { dl: s.dl, dr: s.dr }; n[id] = Math.abs(v); return n; },
    readings: function (s, p) {
      var Fl = load(p.load), Fr = +p.w, m = p.load === 'm', ok = level(Fl, s.dl, Fr, s.dr);
      return { Fl: m ? '?' : Fl, dl: s.dl, Fr: Fr, dr: s.dr, beam: ok ? 'level' : '', tile_beam: ok ? 'level' : 'tilted' };
    },
    recordHint: 'The beam is not level yet. Pull a weight along the beam until it is, then record.',
    readoutText: function (r) { return 'Left: ' + r.Fl + ' N at ' + r.dl + ' cm. Right: ' + r.Fr + ' N at ' + r.dr + ' cm. ' + (r.beam ? 'The beam is level.' : 'The beam is not level.'); },
    columns: [{ key: 'Fl', label: 'Left weight (N)', dp: 0 }, { key: 'dl', label: 'Left distance (cm)', dp: 1, color: '#C2410C' }, { key: 'Fr', label: 'Right weight (N)', dp: 0 }, { key: 'dr', label: 'Right distance (cm)', dp: 1, color: '#1F6FB2' }, { key: 'beam', label: 'Beam' }],
    tiles: ['dl', 'dr', 'beam'],
    say: function (s, p) { var n = net(load(p.load), s.dl, +p.w, s.dr); return level(load(p.load), s.dl, +p.w, s.dr) ? 'The beam is level. Record the reading.' : (n > 0 ? 'Right' : 'Left') + ' side down. Pull a hook along the beam.'; },
    graph: { x: 'Fr', y: 'dr', xLabel: 'Weight on the right (N)', yLabel: 'Distance from the pivot (cm)', groupBySeries: true, xMax: function () { return 6; }, yMax: function () { return 50; },
      series: function (p, r) { return (p.load === 'm' ? 'Mystery parcel' : p.load + ' N') + ' at ' + r.dl + ' cm'; } },
    challenges: [
      { text: 'Make the beam level with a different weight on each side.', hint: 'Which weight needs to be closer to the pivot?', done: 'The heavier weight sits closer to the pivot.',
        test: function (rows) { return rows.some(function (r) { return typeof r.vals.Fl === 'number' && r.vals.Fl !== r.vals.Fr; }); } },
      { text: 'Keep 4 N at 20 cm on the left. Balance it with the smallest weight you can.', hint: 'Work out the left moment first. The beam is only 50 cm long on each side.', done: 'The left moment is 80 N cm, and 2 N at 40 cm makes 80 N cm too. 1 N would need 80 cm of beam.',
        test: function (rows) { return rows.some(function (r) { var v = r.vals; return v.Fl === 4 && v.dl === 20 && v.Fr === 2; }); } },
      { text: 'Find the weight of the mystery parcel. Check it with a second, different weight.', hint: 'Use the rule that you found. A long distance on the left gives a better answer.', done: 'Weight × distance is the same on both sides. Are your two answers within 0.2 N of each other?',
        test: function (rows) { var w = {}; rows.forEach(function (r) { if (r.vals.Fl === '?') w[r.vals.Fr] = 1; }); return Object.keys(w).length > 1; } }
    ],
    notes: 'Model: a light beam with its centre on the pivot, so the weight of the beam has no turning effect. Moment = force × distance from the pivot. A little friction in the pivot keeps the beam level while the moments differ by 1.5 N cm or less. The beam is drawn so that it stops at an angle: a real one would turn until one end hit something.',

    ambient: true,
    bench: function (g, s, p, ctx) {
      while (g.firstChild) g.removeChild(g.firstChild);
      ctx = ctx || {};
      var clock = ctx.clock || 0, want = target(s, p), dt = Math.min(0.05, Math.max(0, clock - view.t)), i, x;
      if (!clock) { view.a = want; view.v = 0; } else { for (i = 0; i < 4; i++) { view.v += ((want - view.a) * 60 - view.v * 5) * dt / 4; view.a += view.v * dt / 4; } }
      view.t = clock;
      var Fl = load(p.load), Fr = +p.w, ok = level(Fl, s.dl, Fr, s.dr);
      var d = K.room(g, { clock: clock, win: 470, wy: 20, ww: 136, wh: 78, lean: -90 }), A = root.LLLab.art;
      K.grad(d, 'mom-beam', [[0, '#f2d3a0', 1, 'mom-b1'], [1, '#c9924f', 1, 'mom-b2']], { v: 1 });
      K.grad(d, 'mom-brass', [[0, '#b9791c'], [0.3, '#ffe08a'], [0.55, '#e7a92f'], [1, '#8f5a10']]);
      K.grad(d, 'mom-box', [[0, '#d9a066'], [1, '#a9713a']], { v: 1 });
      // the stand, with a scale behind the pointer
      K.shadow(g, PX, 361, 90, 7);
      S('path', { d: 'M' + (PX - 62) + ' 360q4 -18 40 -22h44q36 4 40 22z', fill: 'url(#ll-steel)', filter: 'url(#ll-shadow)' }, g);
      S('path', { d: 'M' + (PX - 9) + ' 342L' + (PX - 5) + ' ' + (PY + 14) + 'h10L' + (PX + 9) + ' 342z', fill: 'url(#ll-steel)' }, g);
      S('path', { d: 'M' + (PX - 46) + ' 262a90 90 0 0 0 92 0l-6 -14a74 74 0 0 1 -80 0z', class: 'mom-card', 'stroke-width': 1.5 }, g);
      for (i = -2; i <= 2; i++) { var q = (90 + i * 13) * Math.PI / 180; S('line', { x1: PX + Math.cos(q) * 109, y1: PY + Math.sin(q) * 109, x2: PX + Math.cos(q) * (i ? 116 : 120), y2: PY + Math.sin(q) * (i ? 116 : 120), stroke: i ? '#64748b' : '#15803D', 'stroke-width': i ? 2 : 4, 'stroke-linecap': 'round' }, g); }
      // the beam turns about the pivot
      var b = S('g', { transform: 'rotate(' + view.a.toFixed(3) + ' ' + PX + ' ' + PY + ')' }, g);
      S('path', { d: 'M' + PX + ' ' + PY + 'V' + (PY + 104), stroke: ok ? '#15803D' : '#C0186A', 'stroke-width': 4, 'stroke-linecap': 'round' }, b);
      S('rect', { x: PX - 50 * CM - 14, y: PY - 11, width: 100 * CM + 28, height: 24, rx: 6, fill: 'url(#mom-beam)', stroke: '#6b4319', 'stroke-width': 1.5, filter: 'url(#ll-shadow)' }, b);
      S('rect', { x: PX - 50 * CM - 10, y: PY - 9, width: 100 * CM + 20, height: 3, rx: 1.5, fill: '#fff', 'fill-opacity': 0.45 }, b);
      for (i = -50; i <= 50; i += 1) {
        x = PX + i * CM;
        S('line', { x1: x, x2: x, y1: PY + 13, y2: PY + 13 - (i % 10 === 0 ? 9 : i % 5 === 0 ? 7 : 4), class: 'mom-tick', 'stroke-width': i % 10 === 0 ? 1.8 : 0.8 }, b);
        if (i % 10 === 0 && i) K.txt(b, x, PY + 2, String(Math.abs(i)), 'mom-num', 'font-size:11.5px;font-weight:800');
      }
      S('circle', { cx: PX, cy: PY, r: 12, fill: 'url(#ll-metal)', stroke: '#334155', 'stroke-width': 1.5 }, g);
      S('circle', { cx: PX, cy: PY, r: 4, fill: '#1e293b' }, g);
      // weights hang straight down, whatever the beam does
      var l = at(s.dl, -1), r = at(s.dr, 1);
      if (p.load === 'm') parcel(g, l.x, l.y + 8, clock); else weight(g, d, l.x, l.y + 8, +p.load, p.load + ' N');
      weight(g, d, r.x, r.y + 8, Fr, Fr + ' N');
      [[l, -1, s.dl, RED], [r, 1, s.dr, BLUE]].forEach(function (o) {
        // distance line above the beam
        var y = Math.min(PY, o[0].y) - 34;
        S('path', { d: 'M' + PX + ' ' + y + 'H' + o[0].x + 'M' + PX + ' ' + (y - 6) + 'v12M' + o[0].x + ' ' + (y - 6) + 'v12', fill: 'none', stroke: o[3], 'stroke-width': 3, 'stroke-linecap': 'round' }, g);
        S('line', { x1: o[0].x, x2: o[0].x, y1: y + 6, y2: o[0].y - 12, stroke: o[3], 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }, g);
        A.pill(g, o[2] < 12 ? o[0].x + o[1] * 34 : (PX + o[0].x) / 2, o[2] < 12 ? y : y - 17, o[2] + ' cm', o[3]);
      });
      if (ok) { A.pill(g, PX, 300, 'level', '#15803D'); } else A.pill(g, PX, 300, view.a > 0 ? 'right side down' : 'left side down', '#C0186A');
      K.txt(g, 20, 386, 'Pull a hook along the beam', null, 'font-size:14px;font-weight:700;fill:#fff', 'start');
    },

    particles: {
      focus: null,
      title: 'Two rectangles',
      aria: 'Two rectangles. Each one is as wide as the distance from the pivot and as tall as the weight. Compare their areas when the beam is level',
      legend: [{ color: RED, label: 'Left side' }, { color: BLUE, label: 'Right side' }],
      init: function () { return { t: 0, l: 0, r: 0 }; },
      frame: function (P, s, p, dt, w, h, g, cs) {
        P.t += dt;
        var Fl = load(p.load), Fr = +p.w, m = p.load === 'm', ok = level(Fl, s.dl, Fr, s.dr), ink = (cs && cs.getPropertyValue('--lab-ink').trim()) || '#223', mut = (cs && cs.getPropertyValue('--lab-muted').trim()) || '#667';
        var cx = w / 2, base = h - 40, ux = (w / 2 - 18) / 50, uy = (h - 96) / 6, f = 0.5 + 0.5 * Math.sin(P.t * 3);
        g.strokeStyle = mut; g.lineWidth = 2; g.beginPath(); g.moveTo(12, base); g.lineTo(w - 12, base); g.moveTo(cx, base + 6); g.lineTo(cx, 34); g.stroke();
        [[-1, s.dl, Fl, '194,65,12', m], [1, s.dr, Fr, '31,111,178', false]].forEach(function (o) {
          var W = o[1] * ux, H = o[2] * uy, x0 = o[0] < 0 ? cx - W : cx, hide = o[4] && !ok;
          if (hide) H = 3.2 * uy;
          g.fillStyle = 'rgba(' + o[3] + ',' + (ok ? 0.3 + 0.16 * f : 0.26) + ')'; g.fillRect(x0, base - H, W, H);
          g.strokeStyle = 'rgba(' + o[3] + ',.45)'; g.lineWidth = 1;
          if (!o[4]) for (var i = 0; i < o[2]; i++) for (var j = 0; j < o[1]; j += 5) { g.strokeRect(o[0] < 0 ? cx - Math.min(W, (j + 5) * ux) : cx + j * ux, base - (i + 1) * uy, Math.min(5, o[1] - j) * ux, uy); }
          g.strokeStyle = 'rgb(' + o[3] + ')'; g.lineWidth = 3; if (hide) g.setLineDash([7, 6]); g.strokeRect(x0, base - H, W, H); g.setLineDash([]);
          g.fillStyle = ink; g.font = 'bold 14px sans-serif'; var thin = W < 74; g.textAlign = thin ? (o[0] < 0 ? 'right' : 'left') : 'center';
          var tx = thin ? cx + o[0] * 6 : x0 + W / 2;
          g.fillText(o[1] + ' cm wide', tx, base + 20);
          g.fillText((o[4] ? '?' : o[2]) + ' N tall', tx, base - H - 8);
        });
        return ok ? 'The beam is level. Count the squares in each rectangle and compare the two areas.' : 'Each rectangle is as wide as the distance and as tall as the weight. What is the same about them when the beam is level?';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
