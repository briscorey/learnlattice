/* Lab: Focusing with a convex lens on a metre-rule bench.
 * Thin lens: 1/f = 1/u + 1/v. Magnification = image height / object height = v / u. Object: a slide 2.0 cm tall.
 * Blur: when the screen is not where the rays meet, each point of the slide makes a disc of width LENS x |s - v| / v on the screen.
 * The picture counts as sharp within 0.3 cm of the true place. Image height read with a ruler to 0.1 cm.
 */
(function (root) {
  'use strict';
  var H = 2.0, LENS = 5.0, TOL = 0.3;
  function image(f, u) { return u > f + 1e-9 ? 1 / (1 / f - 1 / u) : null; }
  function height(f, u) { var v = image(f, u); return v == null ? null : H * v / u; }
  function blur(f, u, s) { var v = image(f, u); return v == null ? LENS * (1 + s * (1 / f - 1 / u) * -1) : LENS * Math.abs(s - v) / v; }
  function sharp(f, u, s) { var v = image(f, u); return v != null && Math.abs(s - v) <= TOL + 1e-9; }
  var MODEL = { image: image, height: height, blur: blur, sharp: sharp, H: H, TOL: TOL };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;
  function grad(d, id, stops, vert) { var gr = S('linearGradient', { id: id, x1: 0, y1: 0, x2: vert ? 0 : 1, y2: vert ? 1 : 0 }, d); stops.forEach(function (s) { S('stop', { offset: s[0], 'stop-color': s[1], 'stop-opacity': s[2] == null ? 1 : s[2] }, gr); }); }
  function txt(g, x, y, s, st) { var t = S('text', { x: x, y: y, 'text-anchor': 'middle', style: 'font-size:11.5px;font-weight:700;' + (st || '') }, g); t.textContent = s; return t; }
  var X0 = 330, PX = 4.7, AX = 176, VY = 15; // lens position, px per cm along the rule, optical axis, px per cm up and down
  var pic = null; // the slide, drawn once: a boat with its sail on one side and the sun on the other, so a flip shows
  function slide() {
    if (pic) return pic;
    pic = document.createElement('canvas'); pic.width = 160; pic.height = 160; var c = pic.getContext('2d');
    var sky = c.createLinearGradient(0, 0, 0, 110); sky.addColorStop(0, '#38bdf8'); sky.addColorStop(1, '#fde68a'); c.fillStyle = sky; c.fillRect(0, 0, 160, 112);
    c.fillStyle = '#0369a1'; c.fillRect(0, 108, 160, 52); c.fillStyle = '#7dd3fc'; for (var k = 0; k < 7; k++) c.fillRect(8 + k * 22, 126 + (k % 3) * 9, 14, 3);
    c.fillStyle = '#f97316'; c.beginPath(); c.arc(128, 34, 17, 0, 6.2832); c.fill();
    c.fillStyle = '#7c2d12'; c.beginPath(); c.moveTo(24, 104); c.lineTo(108, 104); c.lineTo(94, 124); c.lineTo(38, 124); c.fill();
    c.fillStyle = '#dc2626'; c.beginPath(); c.moveTo(62, 22); c.lineTo(62, 98); c.lineTo(22, 98); c.fill();
    c.fillStyle = '#facc15'; c.beginPath(); c.moveTo(68, 34); c.lineTo(68, 98); c.lineTo(98, 98); c.fill();
    c.fillStyle = '#451a03'; c.fillRect(63, 16, 4, 90);
    return pic;
  }
  root.LLLab.register('lenses', {
    title: 'Focusing with a convex lens',
    mode: 'steps',
    controls: [
      { id: 'u', label: 'Slide to lens', type: 'range', min: 10, max: 60, step: 5, value: 30, unit: 'cm' },
      { id: 's', label: 'Lens to screen (focus here)', type: 'range', min: 5, max: 60, step: 0.5, value: 25, unit: 'cm' },
      { id: 'f', label: 'Lens (focal length)', type: 'select', value: '10', options: [{ v: '5', label: '5 cm, fat' }, { v: '10', label: '10 cm' }, { v: '15', label: '15 cm, thin' }] }
    ],
    init: function (p, r) { return { e: Math.round(r() * 2 - 1) / 10 }; },
    act: function (s) { return s; },
    readings: function (s, p) {
      var f = +p.f, u = +p.u, sc = +p.s, ok = sharp(f, u, sc), h = ok ? Math.max(0.1, Math.round(height(f, u) * 10) / 10 + (height(f, u) > 1 ? s.e : 0)) : null;
      return { f: f, u: u, s: sc, h: h, m: ok ? h / H : null, way: ok ? 'upside down' : null };
    },
    readoutText: function (r) { return 'Focal length ' + r.f + ' cm. Slide to lens ' + r.u + ' cm. Lens to screen ' + r.s + ' cm. ' + (r.h == null ? 'The picture is blurred.' : 'The picture is sharp, upside down and ' + r.h.toFixed(1) + ' cm tall.'); },
    recordHint: 'Move the screen until the picture is sharp. If no place works, the slide is too close to the lens.',
    columns: [{ key: 'f', label: 'Focal length (cm)', dp: 0 }, { key: 'u', label: 'Slide to lens (cm)', dp: 0 }, { key: 's', label: 'Lens to screen (cm)', dp: 1 }, { key: 'h', label: 'Image height (cm)', dp: 1 }, { key: 'm', label: 'Magnification', dp: 2 }, { key: 'way', label: 'Way up' }],
    tiles: ['s', 'h', 'm', 'way'],
    graph: { x: 'u', y: 's', xLabel: 'Slide to lens (cm)', yLabel: 'Lens to screen (cm)', groupBySeries: true, xMax: function () { return 60; }, yMax: function () { return 60; }, series: function (p) { return p.f + ' cm lens'; } },
    notes: 'Model: a thin lens, 1 ÷ f = 1 ÷ u + 1 ÷ v, with a slide 2.0 cm tall. The picture counts as sharp within 0.3 cm of the true place, as it would for your eye. Rays are drawn taller than life so you can follow them.',
    ambient: true,
    bench: function (g, s, p, ctx) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, f = +p.f, u = +p.u, sc = +p.s, v = image(f, u), ok = sharp(f, u, sc), clock = (ctx && ctx.clock) || 0, k;
      var d = S('defs', null, g), xo = X0 - u * PX, xs = X0 + sc * PX, bl = Math.min(6, blur(f, u, sc)), dir = 1 / f - 1 / u;
      grad(d, 'len-night', [[0, '#16213d'], [1, '#2b3a63']], true);
      grad(d, 'len-body', [[0, '#e0f7ff', 0.95], [0.5, '#8ed3f0', 0.75], [1, '#e0f7ff', 0.95]]);
      grad(d, 'len-rule', [[0, '#fde9b8'], [1, '#e2b862']], true);
      S('rect', { x: 0, y: 0, width: 640, height: 400, rx: 10, fill: 'url(#len-night)' }, g);
      var st = LLLab.rng(3); for (k = 0; k < 26; k++) S('circle', { cx: st() * 640, cy: st() * 60, r: 0.6 + st(), fill: '#fff', 'fill-opacity': 0.25 }, g);
      // metre rule
      S('rect', { x: X0 - 62 * PX, y: 318, width: 124 * PX, height: 34, rx: 4, fill: 'url(#len-rule)', stroke: '#a57c2c', filter: 'url(#ll-shadow)' }, g);
      for (k = -60; k <= 60; k += 2) { var big = k % 10 === 0; S('line', { x1: X0 + k * PX, x2: X0 + k * PX, y1: 318, y2: 318 + (big ? 13 : 7), stroke: '#5b3a1a', 'stroke-width': big ? 1.6 : 0.8 }, g); if (big) txt(g, X0 + k * PX, 346, Math.abs(k), 'fill:#5b3a1a;font-size:11px'); }
      S('line', { x1: 20, x2: 620, y1: AX, y2: AX, stroke: '#94a3b8', 'stroke-dasharray': '2 6', 'stroke-opacity': 0.7 }, g);
      // focal points
      [-1, 1].forEach(function (q) { S('circle', { cx: X0 + q * f * PX, cy: AX, r: 4.5, fill: '#fde047', stroke: '#713f12' }, g); txt(g, X0 + q * f * PX, AX + 20, 'F', 'fill:#fde047'); });
      // rays from the top and the bottom of the slide, through the top, middle and bottom of the lens, on to the screen
      function rays(yo, col) {
        [-1, 0, 1].forEach(function (q) {
          var hl = q * 2.3, y1 = AX - yo * VY, y2 = AX - hl * VY, ys = AX - (hl + sc * (-yo / u - hl * dir)) * VY; // after the lens the slope changes by -h/f
          ys = Math.max(-200, Math.min(600, ys));
          var pd = 'M' + xo + ' ' + y1 + 'L' + X0 + ' ' + y2 + 'L' + xs + ' ' + ys;
          S('path', { d: pd, fill: 'none', stroke: col, 'stroke-width': 6, 'stroke-opacity': 0.12 }, g);
          S('path', { d: pd, fill: 'none', stroke: col, 'stroke-width': 1.8, 'stroke-opacity': 0.95 }, g);
          S('path', { d: pd, fill: 'none', stroke: '#fff', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-dasharray': '2 30', 'stroke-dashoffset': -clock * 60, 'stroke-opacity': 0.9 }, g);
        });
      }
      rays(H / 2, '#fb7185'); rays(-H / 2, '#4ade80');
      // lamp and slide
      S('rect', { x: xo - 26, y: AX + 24, width: 10, height: 122, fill: 'url(#ll-steel)' }, g);
      S('rect', { x: xo - 42, y: AX - 30, width: 40, height: 60, rx: 9, fill: '#f59e0b', stroke: '#92400e', filter: 'url(#ll-shadow)' }, g);
      S('circle', { cx: xo - 22, cy: AX, r: 12 + Math.sin(clock * 6) * 0.6, fill: '#fef9c3', filter: 'url(#ll-glow)' }, g);
      S('rect', { x: xo - 3, y: AX - 26, width: 6, height: 52, rx: 2, fill: '#0f172a' }, g);
      S('rect', { x: xo - 1.5, y: AX - H / 2 * VY, width: 4, height: H / 2 * VY, fill: '#fb7185' }, g);
      S('rect', { x: xo - 1.5, y: AX, width: 4, height: H / 2 * VY, fill: '#4ade80' }, g);
      // lens on its stand
      var fat = { 5: 19, 10: 12, 15: 8 }[f];
      S('rect', { x: X0 - 4, y: AX + 58, width: 8, height: 88, fill: 'url(#ll-steel)' }, g);
      S('path', { d: 'M' + X0 + ' ' + (AX - 56) + 'Q' + (X0 + fat * 2) + ' ' + AX + ' ' + X0 + ' ' + (AX + 56) + 'Q' + (X0 - fat * 2) + ' ' + AX + ' ' + X0 + ' ' + (AX - 56) + 'z', fill: 'url(#len-body)', stroke: '#bae6fd', 'stroke-width': 2 }, g);
      // screen, seen slightly from the side, with the patch of light on it
      S('rect', { x: xs - 3, y: AX + 78, width: 8, height: 68, fill: 'url(#ll-steel)' }, g);
      S('rect', { x: xs, y: 40, width: 8, height: AX + 66 - 40 + 14, rx: 2, fill: '#f8fafc', stroke: '#cbd5e1', filter: 'url(#ll-shadow)' }, g);
      var hi = Math.abs((H / 2) * sc / u) * VY + bl * VY / 2;
      S('rect', { x: xs - 2, y: Math.max(42, AX - hi), width: 4, height: Math.min(AX + 100, AX + hi) - Math.max(42, AX - hi), fill: ok ? '#fde047' : '#fef9c3', 'fill-opacity': ok ? 1 : 0.6 }, g);
      A.pill(g, Math.max(40, Math.min(X0 - 78, xo - 10)), 100, 'slide', '#B45309');
      A.pill(g, X0, 100, f + ' cm lens', '#0E7490');
      A.pill(g, Math.min(590, xs + 4), 26, 'screen', '#475569');
      A.pill(g, 320, 376, ok ? 'Sharp! Record it.' : v == null ? 'No picture on any screen: the slide is too close' : 'Blurred: move the screen', ok ? '#15803D' : '#B91C1C');
      // distances
      [[xo, X0, u + ' cm', '#fbbf24'], [X0, xs, sc + ' cm', '#93c5fd']].forEach(function (q) {
        S('path', { d: 'M' + q[0] + ' 298V308M' + q[1] + ' 298V308M' + q[0] + ' 303H' + q[1], stroke: q[3], 'stroke-width': 1.6, fill: 'none' }, g);
        txt(g, (q[0] + q[1]) / 2, 294, q[2], 'fill:' + q[3] + ';font-size:12.5px');
      });
    },
    particles: {
      title: 'what the screen shows',
      legend: [{ color: '#dc2626', label: 'Red sail: on the left of the slide' }, { color: '#f97316', label: 'Sun: top right of the slide' }],
      init: function () { return {}; },
      frame: function (P, s, p, dt, w, h, g) {
        var f = +p.f, u = +p.u, sc = +p.s, v = image(f, u), ok = sharp(f, u, sc), px = 34, size = Math.max(8, H * sc / u * px), b = Math.min(150, blur(f, u, sc) * px), k;
        var key = f + '|' + u + '|' + sc;
        if (P.key !== key) { // the picture only changes when something on the bench moves
          var mk = function () { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
          P.key = key; P.out = P.out || mk(); P.tmp = P.tmp || mk();
          var q = 3, W = w / q, V = h / q, tc = P.tmp.getContext('2d', { willReadFrequently: true }), o = P.out.getContext('2d');
          tc.setTransform(1, 0, 0, 1, 0, 0); tc.fillStyle = '#111827'; tc.fillRect(0, 0, w, h);
          tc.translate(ok ? w / 2 : W / 2, ok ? h / 2 : V / 2); if (v != null) tc.rotate(Math.PI);
          var sz = ok ? size : size / q; tc.drawImage(slide(), -sz / 2, -sz / 2, sz, sz);
          if (ok) o.drawImage(P.tmp, 0, 0);
          else { // each point of the slide spreads into a disc: average shifted copies, a third of the size
            var src = tc.getImageData(0, 0, W, V).data, out = tc.createImageData(W, V), x, y, c, off = [];
            for (k = 0; k < 90; k++) { var r = b / q / 2 * Math.sqrt((k + 0.5) / 90), a = k * 2.39996; off.push([Math.round(r * Math.cos(a)), Math.round(r * Math.sin(a))]); }
            for (y = 0; y < V; y++) for (x = 0; x < W; x++) {
              var R = 0, G = 0, B = 0;
              for (k = 0; k < 90; k++) { var xx = x + off[k][0], yy = y + off[k][1]; if (xx < 0 || yy < 0 || xx >= W || yy >= V) { R += 17; G += 24; B += 39; } else { c = (yy * W + xx) * 4; R += src[c]; G += src[c + 1]; B += src[c + 2]; } }
              c = (y * W + x) * 4; out.data[c] = 17 + (R / 90 - 17) * 1.5; out.data[c + 1] = 24 + (G / 90 - 24) * 1.5; out.data[c + 2] = 39 + (B / 90 - 39) * 1.5; out.data[c + 3] = 255;
            }
            tc.setTransform(1, 0, 0, 1, 0, 0); tc.putImageData(out, 0, 0);
            o.imageSmoothingEnabled = true; o.drawImage(P.tmp, 0, 0, W, V, 0, 0, w, h);
          }
        }
        g.drawImage(P.out, 0, 0, w, h);
        g.fillStyle = '#94a3b8'; for (k = px / 2; k < w; k += px) g.fillRect(k, h - 8, 1.5, 8);
        g.fillStyle = '#e5e7eb'; g.font = '700 11px system-ui, sans-serif'; g.textAlign = 'right'; g.fillText('1 cm marks', w - 8, h - 14); g.textAlign = 'left';
        if (v == null) return 'The slide is at the focal length or closer, so the rays never meet after the lens. The screen can only show a blur.';
        if (ok) return 'The rays from each point of the slide meet at one point on the screen, so the picture is sharp. It is upside down, and left and right have swapped.';
        return sc < v ? 'The rays have not met yet when they reach the screen, so each point of the slide makes a small disc of light.' : 'The rays have already met and are spreading out again, so each point of the slide makes a small disc of light.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
