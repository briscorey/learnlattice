/* Force arrows in motion: feather and hammer in air and on the Moon, balanced forces, Newton's cannon. */
(function () {
  LL.mods.forces = function (el) {
    var svg = el.querySelector('[data-svg]'), speed = el.querySelector('[data-speed]'), cRow = el.querySelector('[data-cannon-row]');
    var W = LL.css(el, '--copper', '#1F6FB2'), A = LL.css(el, '--phenol', '#C0186A'), grn = LL.css(el, '--chlorophyll', '#2E7A4C');
    var raf = null, scene = 'air', objs = [], path = [], ball = null;
    function arrow(g, x, y, len, col, up) {
      if (len < 3) return;
      var y2 = up ? y - len : y + len, hd = up ? 7 : -7;
      LL.svg('line', { x1: x, y1: y, x2: x, y2: y2, stroke: col, 'stroke-width': 3.5 }, g);
      LL.svg('path', { d: 'M' + (x - 6) + ' ' + (y2 + hd) + ' L' + x + ' ' + y2 + ' L' + (x + 6) + ' ' + (y2 + hd), stroke: col, 'stroke-width': 3.5, fill: 'none' }, g);
    }
    function feather(g, x, y) { LL.svg('path', { d: 'M' + x + ' ' + (y - 16) + ' q14 10 0 32 q-14 -14 0 -32 M' + x + ' ' + (y - 14) + ' V' + (y + 20), fill: grn, 'fill-opacity': .25, stroke: grn, 'stroke-width': 2 }, g); }
    function hammer(g, x, y) { LL.svg('rect', { x: x - 18, y: y - 16, width: 36, height: 12, fill: 'currentColor', 'fill-opacity': .7, stroke: 'currentColor' }, g); LL.svg('line', { x1: x, y1: y - 4, x2: x, y2: y + 22, 'stroke-width': 4 }, g); }
    function reset(sc) {
      cancelAnimationFrame(raf); scene = sc; path = [];
      objs = [{ kind: 'feather', x: 210, y: 50, v: 0, w: 14 }, { kind: 'hammer', x: 430, y: 50, v: 0, w: 60 }];
      if (sc === 'balance') objs = [{ kind: 'feather', x: 320, y: 60, v: 60, w: 14 }];
      if (sc === 'cannon') { var v = [0, 25, 38, 50, 60, 70][+speed.value]; ball = { x: 320, y: 92, vx: v, vy: 0, done: false, ang: 0 }; path = [[320, 92]]; }
    }
    function physics(dt) {
      if (scene === 'cannon') {
        if (ball.done) return;
        for (var s = 0; s < 4; s++) {
          var dx = ball.x - 320, dy = ball.y - 190, r = Math.sqrt(dx * dx + dy * dy), a = 352800 / (r * r);
          ball.vx -= a * dx / r * dt / 4; ball.vy -= a * dy / r * dt / 4; ball.x += ball.vx * dt / 4; ball.y += ball.vy * dt / 4;
          var ang = Math.atan2(dy, dx); if (path.length > 2) { var d = ang - (ball.last || ang); if (d < -Math.PI) d += 2 * Math.PI; if (d > Math.PI) d -= 2 * Math.PI; ball.ang += Math.abs(d); } ball.last = ang;
          if (r < 90 || ball.ang > 2 * Math.PI + 0.05 || r > 400) { ball.done = true; break; }
        }
        path.push([ball.x, ball.y]); return;
      }
      objs.forEach(function (o) {
        if (o.y >= 252) { o.y = 252; o.v = 0; return; }
        var g = scene === 'moon' ? 100 : 600, drag = scene === 'moon' ? 0 : (o.kind === 'feather' ? g * Math.pow(o.v / 60, 2) : 0.0004 * o.v * o.v);
        if (scene === 'balance') { o.v = 60; drag = g; }
        o.v += (g - drag) * dt; o.y += o.v * dt;
        if (scene === 'balance' && o.y > 230) o.y = 60;
        o.drag = drag / g * o.w;
      });
    }
    function draw() {
      LL.clear(svg); var g = LL.ink(svg);
      if (scene === 'cannon') {
        LL.svg('circle', { cx: 320, cy: 190, r: 90, fill: grn, 'fill-opacity': .18, stroke: 'currentColor' }, g);
        LL.svg('path', { d: 'M300 102 L320 86 L340 102', fill: 'currentColor', 'fill-opacity': .3 }, g);
        if (path.length > 1) LL.svg('path', { d: path.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(''), stroke: W, 'stroke-width': 2.2, fill: 'none', 'stroke-dasharray': '5 4' }, svg);
        LL.svg('circle', { cx: ball.x, cy: ball.y, r: 6, fill: A, stroke: 'none' }, svg);
        var lbl = ['', 'falls nearby', 'falls further', 'further still', 'falls all the way round: an orbit', 'an even wider loop'][+speed.value];
        LL.text(svg, 20, 30, 'Launch speed ' + speed.value + ': ' + lbl, { 'font-size': 16, 'font-weight': 700, fill: 'currentColor' });
        return;
      }
      LL.svg('line', { x1: 60, y1: 274, x2: 580, y2: 274, stroke: scene === 'moon' ? 'currentColor' : 'currentColor', 'stroke-width': 2 }, g);
      LL.text(svg, 20, 30, scene === 'moon' ? 'On the Moon: no air' : scene === 'balance' ? 'Falling at a steady speed' : 'On Earth, in air', { 'font-size': 17, 'font-weight': 700, fill: 'currentColor' });
      objs.forEach(function (o) {
        if (o.kind === 'feather') feather(g, o.x, o.y); else hammer(g, o.x, o.y);
        var wl = scene === 'moon' ? o.w / 6 * 2.4 : o.w;
        arrow(svg, o.x + 34, o.y, wl, W, false);
        if (scene !== 'moon') arrow(svg, o.x - 34, o.y, o.drag || 0, A, true);
        LL.text(svg, o.x, 296, o.kind + (o.y >= 252 ? ': landed' : ''), { 'text-anchor': 'middle', 'font-size': 13, fill: 'currentColor' });
      });
      LL.text(svg, 600, 30, 'weight', { 'text-anchor': 'end', 'font-size': 14, 'font-weight': 700, fill: W });
      if (scene !== 'moon') LL.text(svg, 600, 50, 'air resistance', { 'text-anchor': 'end', 'font-size': 14, 'font-weight': 700, fill: A });
    }
    function run() {
      cancelAnimationFrame(raf);
      if (LL.reducedMotion) { for (var k = 0; k < 2000 && !(scene === 'cannon' ? ball.done : objs.every(function (o) { return o.y >= 252; })); k++) physics(0.02); if (scene === 'balance') objs[0].y = 150; draw(); return; }
      var t0 = null;
      (function f(ts) { var dt = t0 ? Math.min(0.05, (ts - t0) / 1000) : 0; t0 = ts; physics(dt); draw(); if (scene === 'balance' || (scene === 'cannon' ? !ball.done : !objs.every(function (o) { return o.y >= 252; }))) raf = requestAnimationFrame(f); })(performance.now());
    }
    speed.addEventListener('input', function () { el.querySelector('[data-val]').textContent = ['', 'slow', 'medium', 'fast', 'faster', 'fastest'][+speed.value]; reset('cannon'); run(); });
    var pred = LL.predict(el, function () { if (player.i === 1) player.go(2); });
    var steps = [
      'In air: air resistance pushes up on the feather almost as hard as its weight pulls down, so it falls slowly. The hammer barely notices the air.',
      'Now the Moon, where there is no air. Predict: which lands first?',
      'With no air, only weight acts, and both fall together (more slowly than on Earth, because the Moon’s gravity is weaker).',
      'When the arrows balance, the feather keeps falling at a steady speed. Balanced forces do not mean stopped.',
      'Newton’s cannon: drag the launch speed. Fast enough, and the ball keeps falling round the Earth without ever landing: an orbit.'
    ];
    var player = LL.player(el, {
      steps: steps,
      gate: function (k) { return k > 1 && pred.choice === null ? 'Make your prediction first (or skip it).' : null; },
      show: function (i) {
        cRow.hidden = i !== 4;
        if (i === 2 && pred.choice && pred.choice !== 'skip') steps[2] = (pred.choice === 'together' ? 'Right: ' : 'Not quite: ') + 'with no air, only weight acts, and both fall together (more slowly than on Earth, because the Moon’s gravity is weaker).';
        reset(['air', 'moon', 'moon', 'balance', 'cannon'][i]);
        if (i === 1) { draw(); return; }
        run();
      }
    });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { if (!en[0].isIntersecting) cancelAnimationFrame(raf); }).observe(el);
  };
})();
