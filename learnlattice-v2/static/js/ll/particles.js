/* Particle sandbox: heat or cool a substance and watch the particle model change state. */
(function () {
  LL.mods.particles = function (el) {
    var cv = el.querySelector('canvas'), ctx = cv.getContext('2d');
    var temp = el.querySelector('[data-temp]'), tOut = el.querySelector('[data-temp-out]');
    var play = el.querySelector('[data-play]'), step = el.querySelector('[data-step]'), dye = el.querySelector('[data-dye]');
    var pills = el.querySelectorAll('[data-state]'), status = el.querySelector('[data-status]');
    var mp = parseFloat(el.getAttribute('data-mp') || '0'), bp = parseFloat(el.getAttribute('data-bp') || '100');
    var col = LL.css(el, '--c', '#0284c7'), dyeCol = LL.css(el, '--ll-pink', '#db2777');
    var W = 640, H = 360, N = 64, R = 9; cv.width = W * 2; cv.height = H * 2; ctx.scale(2, 2);
    var running = !LL.reducedMotion, ps = [];
    var cols = 8, rows = 8, gx = W / 2 - (cols - 1) * 20 / 2, gy = H - 30 - (rows - 1) * 20;
    for (var i = 0; i < N; i++) { var hx = gx + (i % cols) * 20, hy = gy + Math.floor(i / cols) * 20; ps.push({ hx: hx, hy: hy, x: hx, y: hy, vx: 0, vy: 0, dye: false }); }
    function state() { var t = +temp.value; return t < mp ? 'solid' : t < bp ? 'liquid' : 'gas'; }
    function speed() { return Math.sqrt(+temp.value + 273) / 6; }
    function tick() {
      var s = state(), sp = speed(), t = +temp.value;
      ps.forEach(function (p, i) {
        if (s === 'solid') {
          var amp = 1 + Math.max(0, (t + 50)) / 25;
          p.x += (p.hx - p.x) * .3 + (Math.random() - .5) * amp; p.y += (p.hy - p.y) * .3 + (Math.random() - .5) * amp; p.vx = p.vy = 0;
        } else {
          if (s === 'liquid') { p.vx += (Math.random() - .5) * sp * .5; p.vy += (Math.random() - .5) * sp * .5 + .25; p.vx *= .9; p.vy *= .9; }
          else { if (Math.abs(p.vx) + Math.abs(p.vy) < sp) { p.vx += (Math.random() - .5) * sp; p.vy += (Math.random() - .5) * sp; } var m = Math.hypot(p.vx, p.vy) || 1; p.vx = p.vx / m * sp * 1.6; p.vy = p.vy / m * sp * 1.6; }
          p.x += p.vx; p.y += p.vy;
          var top = s === 'liquid' ? H * .38 : R;
          if (p.x < R) { p.x = R; p.vx = Math.abs(p.vx); } if (p.x > W - R) { p.x = W - R; p.vx = -Math.abs(p.vx); }
          if (p.y > H - R) { p.y = H - R; p.vy = -Math.abs(p.vy); } if (p.y < top) { p.y = top; p.vy = Math.abs(p.vy); }
        }
      });
      if (s === 'liquid') for (var a = 0; a < N; a++) for (var b = a + 1; b < N; b++) {
        var A = ps[a], B = ps[b], dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy);
        if (d < 2 * R && d > 0) { var o = (2 * R - d) / 2, ux = dx / d, uy = dy / d; A.x -= ux * o; A.y -= uy * o; B.x += ux * o; B.y += uy * o; }
      }
      draw(s);
    }
    function draw(s) {
      ctx.clearRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(100,116,139,.6)'; ctx.lineWidth = 3; ctx.strokeRect(4, 4, W - 8, H - 8);
      if (s === 'solid') { ctx.strokeStyle = 'rgba(100,116,139,.25)'; ctx.lineWidth = 1.5; ps.forEach(function (p, i) { var r = ps[i + 1], d = ps[i + cols]; if (r && (i % cols) < cols - 1) { ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(r.x, r.y); ctx.stroke(); } if (d) { ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(d.x, d.y); ctx.stroke(); } }); }
      ps.forEach(function (p) { ctx.beginPath(); ctx.arc(p.x, p.y, R, 0, Math.PI * 2); ctx.fillStyle = p.dye ? dyeCol : col; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.stroke(); });
    }
    function loop() { if (running) tick(); requestAnimationFrame(loop); }
    function update() {
      var s = state(), t = +temp.value; tOut.textContent = t + ' °C';
      pills.forEach(function (p) { p.classList.toggle('is-on', p.getAttribute('data-state') === s); });
      var txt = { solid: 'Solid: particles are held in fixed positions by strong forces and can only vibrate. Heat makes them vibrate more.', liquid: 'Liquid: particles have enough energy to slide past each other but stay close together, so a liquid flows and takes the shape of its container.', gas: 'Gas: particles have enough energy to escape each other completely. They move fast in all directions and fill the whole container.' }[s];
      status.textContent = txt;
      if (s !== 'solid') ps.forEach(function (p) { if (!p.vx && !p.vy) { p.vx = (Math.random() - .5) * 2; p.vy = (Math.random() - .5) * 2; } });
      if (!running) draw(s);
    }
    temp.addEventListener('input', update);
    play.addEventListener('click', function () { running = !running; play.textContent = running ? '⏸ Pause' : '▶ Play'; play.setAttribute('aria-pressed', !running); });
    if (step) step.addEventListener('click', function () { for (var k = 0; k < 12; k++) tick(); });
    if (dye) dye.addEventListener('click', function () { ps.forEach(function (p, i) { p.dye = i < 8; }); ps.slice(0, 8).forEach(function (p) { p.x = R * 3; p.y = H - R * 3; }); update(); status.textContent += ' Watch the coloured particles: they spread out by themselves (diffusion), faster when hotter.'; });
    play.textContent = running ? '⏸ Pause' : '▶ Play';
    update(); draw(state()); requestAnimationFrame(loop);
  };
})();
