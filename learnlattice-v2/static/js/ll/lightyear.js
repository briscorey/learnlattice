/* Light's journey: how long light takes to reach us, on a ruler where each mark is 10 times further; a light-year is a distance; build 9.46 million million km from 300,000 km/s. */
(function () {
  LL.mods.lightyear = function (el) {
    var svg = el.querySelector('[data-svg]'), run = el.querySelector('[data-run]'), tIn = el.querySelector('[data-t]');
    var C = LL.css(el, '--copper', '#1F6FB2'), G = LL.css(el, '--chlorophyll', '#2E7A4C'), I = LL.css(el, '--iodine', '#A0550C'), P = LL.css(el, '--phenol', '#C0186A'), Y = LL.css(el, '--highlighter', '#FFE14D');
    var YR = 365.25 * 86400;
    var OBJ = [['Moon', 1.28, '#B9B9B9'], ['Sun', 499, '#F5B700'], ['Jupiter', 2600, '#D39C6A'], ['Neptune', 14900, '#4F7FD9'], ['Proxima Centauri (nearest star)', 4.24 * YR, '#E0533C'], ['Sirius', 8.6 * YR, '#BFD8FF'], ['centre of our galaxy', 26000 * YR, '#C9A0DC'], ['Andromeda galaxy', 2.5e6 * YR, '#9FB3E8']];
    var st = { view: 'earth', lap: 0, upto: 0, light: 0, calc: 0, hi: -1, mark: null }, cancel = function () {};
    var X0 = 40, X1 = 620, LMAX = 14.2, RY = 150;
    function px(t) { return X0 + Math.log10(Math.max(1, t)) / LMAX * (X1 - X0); }
    function human(t) {
      if (t < 60) return t.toFixed(t < 10 ? 1 : 0) + ' seconds'; if (t < 3600) { var m = Math.floor(t / 60), s = Math.round(t % 60); return m + ' min' + (s && m < 20 ? ' ' + s + ' s' : ''); }
      if (t < 86400) return (t / 3600).toFixed(1) + ' hours'; if (t < YR) return Math.round(t / 86400) + ' days';
      var y = t / YR; return (y < 10 ? y.toFixed(1) : y < 1e6 ? Math.round(y).toLocaleString('en-GB') : (y / 1e6).toFixed(1) + ' million') + ' years';
    }
    function km(t) { var d = t * 3e5; if (d < 1e6) return Math.round(d).toLocaleString('en-GB') + ' km'; if (d < 1e9) return Math.round(d / 1e6) + ' million km'; if (d < 1e12) return (d / 1e9).toFixed(1) + ' billion km'; return (d / 1e12).toLocaleString('en-GB', { maximumFractionDigits: d < 1e14 ? 1 : 0 }) + ' million million km'; }
    function earth() {
      LL.svg('circle', { cx: 150, cy: 150, r: 70, fill: C, 'fill-opacity': .5, stroke: 'currentColor', 'stroke-width': 2 }, svg);
      LL.svg('path', { d: 'M110 120 q20 -20 40 0 t30 10 q-10 25 -40 20 z M130 185 q25 -10 45 5 q-15 15 -40 5 z', fill: G, 'fill-opacity': .7 }, svg);
      var a = st.lap * 2 * Math.PI, R = 86;
      for (var k = 0; k < 14; k++) { var b = a - k * .07; LL.svg('circle', { cx: 150 + R * Math.cos(b - Math.PI / 2), cy: 150 + R * Math.sin(b - Math.PI / 2), r: 6 - k * .38, fill: Y, opacity: 1 - k / 14 }, svg); }
      LL.text(svg, 150, 268, 'laps: ' + Math.min(7.5, st.lap).toFixed(1), { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: 'currentColor' });
      LL.text(svg, 300, 110, '300,000 km', { 'font-size': 30, 'font-weight': 700, fill: I });
      LL.text(svg, 300, 140, 'every second', { 'font-size': 20, 'font-weight': 700, fill: 'currentColor' });
      LL.text(svg, 300, 180, 'enough to go round the Earth 7½ times', { 'font-size': 15, fill: 'currentColor' });
      LL.text(svg, 300, 204, '(slowed down here: really it takes 1 second)', { 'font-size': 12, fill: 'currentColor' });
    }
    function ruler() {
      LL.svg('line', { x1: X0, y1: RY, x2: X1, y2: RY, stroke: 'currentColor', 'stroke-width': 2.4 }, svg);
      var ticks = [[1, '1 s'], [60, '1 min'], [3600, '1 hour'], [86400, '1 day'], [YR, '1 year'], [100 * YR, '100 years'], [1e4 * YR, '10,000 years'], [1e6 * YR, '1 million years']];
      for (var e = 0; e <= 14; e++) LL.svg('line', { x1: px(Math.pow(10, e)), y1: RY - 5, x2: px(Math.pow(10, e)), y2: RY + 5, stroke: 'currentColor', 'stroke-width': 1.2, opacity: .6 }, svg);
      ticks.forEach(function (t) { LL.svg('line', { x1: px(t[0]), y1: RY - 10, x2: px(t[0]), y2: RY + 10, stroke: 'currentColor', 'stroke-width': 2 }, svg); LL.text(svg, px(t[0]), RY + 26, t[1], { 'text-anchor': 'middle', 'font-size': 10.5, fill: 'currentColor' }); });
      LL.text(svg, X0, RY + 50, 'how long the light has been travelling  ·  each small tick is 10 times further than the last', { 'font-size': 11.5, fill: 'currentColor' });
      if (st.light > 0) { var lx = px(Math.pow(10, st.light)); LL.svg('line', { x1: X0, y1: RY, x2: lx, y2: RY, stroke: Y, 'stroke-width': 7, 'stroke-linecap': 'round', opacity: .8 }, svg); LL.svg('circle', { cx: lx, cy: RY, r: 7, fill: Y, stroke: 'currentColor', 'stroke-width': 1.6 }, svg); }
      OBJ.forEach(function (o, k) { if (k >= st.upto) return; var x = px(o[1]), up = k % 2 === 0, yy = up ? RY - 34 - (k % 4 === 0 ? 0 : 0) : RY - 64;
        LL.svg('line', { x1: x, y1: RY - 8, x2: x, y2: yy + 8, stroke: 'currentColor', 'stroke-width': 1, opacity: .5 }, svg);
        LL.svg('circle', { cx: x, cy: yy, r: k === st.hi ? 9 : 6, fill: o[2], stroke: 'currentColor', 'stroke-width': k === st.hi ? 2.4 : 1.2 }, svg);
        LL.text(svg, x, yy - 12, o[0].replace(' (nearest star)', ''), { 'text-anchor': k > 5 ? 'end' : 'middle', 'font-size': 11, 'font-weight': 700, fill: 'currentColor' }); });
      if (st.hi >= 0) { var o = OBJ[st.hi]; LL.text(svg, 330, 246, o[0] + ': light takes ' + human(o[1]), { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: 'currentColor' }); LL.text(svg, 330, 270, 'that is ' + km(o[1]) + ' away', { 'text-anchor': 'middle', 'font-size': 14, fill: I, 'font-weight': 700 }); }
      if (st.mark != null) { var t = Math.pow(10, st.mark), mx = px(t); LL.svg('path', { d: 'M' + mx + ' ' + (RY + 12) + ' l-7 12 h14 z', fill: P }, svg);
        LL.text(svg, 330, 246, 'light travelling for ' + human(t), { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: P }); LL.text(svg, 330, 270, 'covers ' + km(t), { 'text-anchor': 'middle', 'font-size': 14, fill: I, 'font-weight': 700 }); }
    }
    function calc() {
      var rows = [['300,000 km', 'in 1 second'], ['× 60', '= 18 million km in 1 minute'], ['× 60', '= 1,080 million km in 1 hour'], ['× 24', '= 25,920 million km in 1 day'], ['× 365¼', '≈ 9,460,000 million km in 1 year']];
      LL.text(svg, 40, 34, 'Build a light-year', { 'font-size': 18, 'font-weight': 700, fill: 'currentColor' });
      rows.forEach(function (r, k) { if (k >= st.calc) return; LL.text(svg, 60, 76 + k * 40, r[0], { 'font-size': 17, 'font-weight': 700, fill: k ? C : I }); LL.text(svg, 210, 76 + k * 40, r[1], { 'font-size': 16, fill: 'currentColor', 'font-weight': k === 4 ? 700 : 400 }); });
      if (st.calc >= 5) { LL.svg('rect', { x: 50, y: 248, width: 540, height: 36, rx: 4, fill: Y, 'fill-opacity': .5 }, svg); LL.text(svg, 320, 272, '1 light-year ≈ 9.46 million million km: a DISTANCE, not a time', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: '#1F2A2E' }); }
    }
    function draw() { LL.clear(svg); if (st.view === 'earth') earth(); else if (st.view === 'calc') calc(); else ruler(); }
    tIn.addEventListener('input', function () { st.mark = +tIn.value / 10; st.hi = -1; draw(); el.querySelector('[data-caption]').textContent = 'Light travelling for ' + human(Math.pow(10, st.mark)) + ' covers ' + km(Math.pow(10, st.mark)) + '.'; });
    var pred = LL.predict(el, function () { if (player.i === 2) player.go(3); });
    var steps = ['Nothing travels faster than light: 300,000 km every second. In one second it could go round the Earth seven and a half times.',
      'Even so, space is so big that light takes time to reach us. From the Moon: 1.3 seconds. From the Sun: about 8 minutes 20 seconds. From Neptune: about 4 hours.',
      'Predict: the light from the nearest star after the Sun left it how long ago?',
      'Proxima Centauri: 4.2 years. The light you see tonight set off 4.2 years ago. So we say the star is 4.2 light-years away. A light-year is a distance: how far light travels in one year.',
      'How far is that? Build it from what you know: speed × time, one unit at a time.',
      'The rest of the universe on the same ruler. The light from the Andromeda galaxy set off 2.5 million years ago, before there were any humans to see it.',
      'Your turn: drag along the ruler. How far does light get in an hour? In a day? In a year?'];
    var player = LL.player(el, {
      steps: steps,
      gate: function (k) { return k > 2 && pred.choice === null ? 'Make your prediction first (or skip it).' : null; },
      show: function (i) {
        cancel(); run.hidden = i !== 6; st.mark = null;
        if (i === 3 && pred.choice && pred.choice !== 'skip') steps[3] = (pred.choice === '4y' ? 'You predicted it: ' : 'It is ') + '4.2 years for Proxima Centauri. The light you see tonight set off 4.2 years ago, so we say the star is 4.2 light-years away. A light-year is a distance: how far light travels in one year.';
        if (i === 0) { st.view = 'earth'; st.lap = 0; draw(); cancel = LL.tween(3600, function (t) { st.lap = 7.5 * t; draw(); }); }
        if (i === 1) { st.view = 'ruler'; st.hi = 1; st.upto = 4; st.light = 0; draw(); cancel = LL.tween(2600, function (t) { st.light = t * Math.log10(14900); st.hi = st.light >= Math.log10(14900) - .01 ? 3 : st.light > Math.log10(499) ? 1 : st.light > .1 ? 0 : -1; draw(); }); }
        if (i === 2) { st.view = 'ruler'; st.upto = 4; st.hi = -1; st.light = Math.log10(14900); draw(); }
        if (i === 3) { st.view = 'ruler'; st.upto = 5; var a = Math.log10(14900), b = Math.log10(OBJ[4][1]); cancel = LL.tween(2000, function (t) { st.light = a + (b - a) * t; st.hi = t > .99 ? 4 : -1; draw(); }); }
        if (i === 4) { st.view = 'calc'; st.calc = 0; draw(); cancel = LL.tween(3000, function (t) { st.calc = Math.round(t * 5); draw(); }); }
        if (i === 5) { st.view = 'ruler'; st.upto = 8; var a2 = Math.log10(OBJ[4][1]), b2 = Math.log10(OBJ[7][1]); cancel = LL.tween(2600, function (t) { st.light = a2 + (b2 - a2) * t; st.hi = t > .99 ? 7 : -1; draw(); }); }
        if (i === 6) { st.view = 'ruler'; st.upto = 8; st.hi = -1; st.light = 0; st.mark = +tIn.value / 10; draw(); }
      }
    });
  };
})();
