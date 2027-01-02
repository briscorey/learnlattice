/* Lab: Catch the ruler (reaction time). The STUDENT is the experiment: the lab invents no result.
 * A metre ruler is let go after a random wait of 2.0 to 4.5 s and falls from rest with no air resistance:
 *   distance = 1/2 g t^2, so reaction time = square root of (2 x distance / g);  g = 9.8 N/kg on Earth, 1.62 N/kg on the Moon (NASA fact sheet)
 * The ruler is read to 0.5 cm and the time is worked out from that reading, to 1 ms. 1 m takes 0.452 s on Earth.
 * Less than 100 ms after the fall is a guess (the limit of the false start rule in sprint races).
 * Web pages add about 58 to 133 ms to a reaction time (Pronk et al. 2020, doi 10.3758/s13428-019-01321-2), so a time here is longer than with a real ruler.
 *   Mean simple visual reaction time of 1469 adults: 231 ms, 213 ms after correction for the device (Woods et al. 2015, doi 10.3389/fnhum.2015.00131).
 * Zoom view: only the total is measured. Rounded typical times: eye to the back of the brain 70 ms (first wave there, N70/N75, Webvision),
 *   brain to arm muscle 20 ms (1 m at about 50 m/s), muscle closes the fingers 50 ms (assumed), screen and button 90 ms (near the middle of
 *   the range above). The brain gets the rest, and never less than 20 ms: in a very fast catch the other parts are made smaller.
 * Timing: t = 0 is the first frame that shows the fall; the catch is the time stamp of the press. So late frames do not change a reading.
 */
(function (root) {
  'use strict';
  var G = { earth: 9.8, moon: 1.62 }, LEN = 100, GUESS = 0.1, WAIT = [2, 4.5];
  function fallCm(t, g) { return 50 * (g || G.earth) * t * t; }                       // cm fallen after t seconds
  function timeMs(d, g) { return Math.round(1000 * Math.sqrt(2 * d / 100 / (g || G.earth))); }   // ms from a reading in cm
  function readCm(d) { return Math.round(d * 2) / 2; }
  function limit(g) { return Math.sqrt(2 * LEN / 100 / (g || G.earth)); }             // the whole ruler has gone past
  // what a press means: seconds after the ruler was let go (null or negative: it had not fallen yet)
  function judge(sec, g) {
    if (sec == null || sec < 0) return { kind: 'early', why: 'before' };
    if (sec < GUESS) return { kind: 'early', why: 'guess', d: readCm(fallCm(sec, g)) };
    if (sec > limit(g)) return { kind: 'missed' };
    var d = readCm(fallCm(sec, g)); return { kind: 'caught', d: d, t: timeMs(d, g) };
  }
  // one drop: the wait, and for the circles job the shapes that flash during it (about two a second; the last one comes with the drop)
  function plan(job, r) {
    var w = Math.round((WAIT[0] + (WAIT[1] - WAIT[0]) * r()) * 1000) / 1000, o = { wait: w, n: 0, shapes: [], from: 80 + Math.floor(r() * 20), low: 0 }, i, m, gap, cell = -1, c;
    if (job !== 'dots') return o;
    m = Math.floor((w - 0.42) / 0.5) + 1; gap = (w - 0.42) / (m - 1);
    var t1 = Math.floor(r() * m), t2 = Math.floor(r() * m);
    for (i = 0; i < m; i++) {
      do { c = Math.floor(r() * 6); } while (c === cell); cell = c;
      var tri = i === t1 || (m > 5 && i === t2);
      o.shapes.push({ at: 0.3 + i * gap, off: i === m - 1 ? 99 : 0.3 + (i + 0.7) * gap, tri: tri, cell: c }); if (!tri) o.n++;
    }
    o.low = Math.max(1, o.n - Math.floor(r() * 3)); return o;
  }
  function stats(a) { var s = 0; a.forEach(function (v) { s += v; }); return a.length ? { mean: Math.round(s / a.length), low: Math.min.apply(0, a), high: Math.max.apply(0, a) } : {}; }
  // the measured time shared out (ms): eye, brain, cord and nerve, muscle, screen and button
  function path(T) { var f = Math.min(1, Math.max(0, T - 20) / 140), m = Math.max(0, Math.min(90, T - 160)); return [70 * f, T - 140 * f - m, 20 * f, 50 * f, m]; }
  function robotTime(r) { return Math.round(20 + r() * 24) / 100; }                   // 0.20 to 0.44 s
  function onMark(pred, t) { return Math.abs(pred - fallCm(t)) <= 1; }
  var MODEL = { G: G, LEN: LEN, GUESS: GUESS, WAIT: WAIT, fallCm: fallCm, timeMs: timeMs, readCm: readCm, limit: limit, judge: judge, plan: plan, stats: stats, path: path, robotTime: robotTime, onMark: onMark };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;

  var S = root.LLLab.svg, K = root.LLLab.scene('rea'), RX = 262, F = 258, CM = 2.2, PINK = '#C0186A';
  var STILL = !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);   // reduced motion: no frames, so the browser's own clock (SVG <set>) changes the picture
  K.css('.$-r1{stop-color:#fbe3b0}.$-r2{stop-color:#e8bd74}html.dark .$-r1{stop-color:#d9b679}html.dark .$-r2{stop-color:#b18443}.$-num{fill:#3b2408}' +
    '.lab .lab-btn.$-go,.lab .lab-btn.$-ans{min-height:58px;min-width:58px;font-size:1.15rem;touch-action:manipulation;user-select:none;-webkit-user-select:none}.lab .lab-btn.$-go{min-width:236px}.lab .lab-bar .lab-rec-msg{display:block;min-height:1.5em}@media (max-width:600px){.lab .lab-say{min-height:69px}}');
  var JOB = { none: 'No second job', dots: 'Counting circles', back: 'Counting back' };
  var view = { wake: 0 };
  var ACT = [{ id: 'go', label: 'Drop the ruler', primary: true, record: true, press: true }, { id: 'a0', label: '1', record: true }, { id: 'a1', label: '2', record: true }, { id: 'a2', label: '3', record: true }];
  function now() { return root.performance.now(); }
  function stamp() { var e = root.event, n = now(); return e && e.timeStamp > 0 && e.timeStamp <= n && n - e.timeStamp < 5000 ? e.timeStamp : n; }
  function isMiss(r) { return typeof r.vals.t === 'string'; }
  function rows() { var b = ACT[0]._btn, l = b && b.closest('.lab'); return l && l._lab ? l._lab.rows : []; }
  function label(p) { return JOB[p.job] + (p.place === 'moon' ? ', Moon' : ''); }
  function robot(p) { return p.who === 'robot'; }
  function dice() { var r = root.LLLab.rng(1 + Math.floor(now() * 997) % 2147483000); r(); r(); r(); return r; }

  /* ---- one drop, from the press that starts it to the press that stops it ---- */
  function fresh(s, p) { s.phase = 'ready'; s.up = 0; s.d = s.t = null; s.due = s.t0 = null; s.ack = true; s.hit = false; s.job = p.job; s.g = G[p.place]; s.who = p.who; if (robot(p)) { var o = s.robo; do { s.robo = robotTime(dice()); } while (s.robo === o); } return s; }
  function begin(s, p) {
    var n = now(), was = height(s, n);
    s.plan = plan(p.job, dice()); s.up = STILL ? 0 : was; s.from = n; s.d = s.t = null; s.t0 = null; s.run = (s.run || 0) + 1; s.doc = null; s.ack = true; s.said = null; s.hit = false;
    if (robot(p)) { s.hit = p.place === 'earth' && onMark(s.pred, s.robo); s.phase = 'fall'; s.t0 = n; s.up = 0; if (STILL) robotCatch(s); return s; }
    s.phase = 'wait'; s.due = n + s.plan.wait * 1000; return s;
  }
  function robotCatch(s) { s.phase = 'caught'; s.d = readCm(fallCm(s.robo, s.g)); s.t = timeMs(s.d, s.g); s.lock = now() + 300; }
  function settle(s, at) {
    var j = judge(s.t0 == null ? null : (at - s.t0) / 1000, s.g);
    s.phase = j.kind === 'caught' && s.job === 'dots' ? 'ask' : j.kind; s.why = j.why; s.d = j.d == null ? null : j.d; s.t = j.t || null; s.ack = true; s.lock = now() + 500; tally(s);
  }
  // the drop number, and the mean and range of this student's own catches in this condition (for the graph)
  function tally(s) {
    var key = JOB[s.job] + (s.g === G.moon ? ', Moon' : ''), mine = rows().filter(function (r) { return r.vals.key === key; });
    s.drop = mine.length + 1; s.sum = {}; s.miss = mine.filter(isMiss).length + (s.phase === 'missed' ? 1 : 0);
    if (s.t) s.sum = stats(mine.map(function (r) { return r.vals.t; }).filter(function (v) { return typeof v === 'number'; }).concat(s.t));
  }
  // called at every frame: lets the ruler go, closes the robot hand, and sees when the ruler is gone
  function tick(s, svg) {
    var n = now(), t = n - s.t0;
    if (STILL || (s.phase !== 'wait' && s.phase !== 'fall')) return;
    if (n - view.wake > 900 && svg) { view.wake = n; svg.dispatchEvent(new Event('focusin', { bubbles: true })); }   // tells the engine that the lab is in use, so it keeps the full frame rate
    if (s.who === 'robot') { if (t >= s.robo * 1000) robotCatch(s); } else if (s.phase === 'wait') { if (n >= s.due) { s.phase = 'fall'; s.t0 = n; } } else if (t > limit(s.g) * 1000) { s.phase = 'missed'; s.why = s.d = s.t = null; s.ack = false; tally(s); }
  }
  function height(s, n) {   // cm that the ruler has fallen, now
    if (s.phase === 'fall') return fallCm((n - s.t0) / 1000, s.g);
    if (s.phase === 'missed') return s.t0 == null ? 180 : Math.min(180, fallCm((n - s.t0) / 1000, s.g));
    if (s.d != null) return s.d;
    if (s.phase === 'wait' && s.up) { var q = Math.max(0, 1 - (n - s.from) / 450); return Math.min(s.up, 110) * q * q; }
    return 0;
  }
  function isOpen(s) { return s.phase === 'fall' || s.phase === 'missed' || s.d != null; }
  function paint(s) {
    if (!view.ruler) return;
    view.ruler.setAttribute('transform', 'translate(0 ' + (height(s, now()) * CM).toFixed(2) + ')');
    var o = isOpen(s), c = s.phase === 'caught' || s.phase === 'ask' || (s.phase === 'early' && s.why === 'guess');
    view.hold.setAttribute('display', o ? 'none' : 'inline'); view.let.setAttribute('display', o ? 'inline' : 'none');
    [view.shut, view.shutT].forEach(function (e) { e.setAttribute('display', c ? 'inline' : 'none'); }); [view.wide, view.wideT].forEach(function (e) { e.setAttribute('display', c ? 'none' : 'inline'); });
  }
  function buttons(s) {
    var b = ACT[0]._btn, ask = s.phase === 'ask', bot = s.who === 'robot', i; if (!b) return;
    if (!b.classList.contains('rea-go')) b.classList.add('rea-go');
    var t = s.phase === 'wait' || s.phase === 'fall' ? (bot ? 'Robot is catching' : 'Catch') : ask ? 'How many circles?' : s.phase === 'caught' ? (bot ? 'New robot time' : 'Drop it again') : s.phase === 'early' ? 'Try again' : s.phase === 'missed' ? (s.ack ? 'Drop it again' : 'Record the miss') : 'Drop the ruler';
    if (b.textContent !== t) b.textContent = t;
    var m = b.parentNode.querySelector('.lab-rec-msg'), w0 = words(s);   // the message beside the button follows the state
    if (m && m.textContent && m.getAttribute('data-kind') === 'block' && m.textContent !== w0) m.textContent = s.phase === 'ready' ? '' : w0;
    for (i = 0; i < 3; i++) {
      var a = ACT[i + 1]._btn, w = ask ? '' : 'none';
      if (a.style.display !== w) { a.style.display = w; a.classList.add('rea-ans'); }
      if (ask && a.textContent !== String(s.plan.low + i)) { a.textContent = s.plan.low + i; a.setAttribute('aria-label', 'I saw ' + (s.plan.low + i) + ' circles'); }
    }
  }
  // what to do next: the same words on the bench, under the picture on a phone and beside the button
  function words(s) {
    if (!s) return 'Press Drop the ruler first.';
    if (s.who === 'robot') return s.phase === 'caught' ? 'The robot caught it. This stays out of your table. Press New robot time.' : s.phase === 'fall' ? 'The robot hand is catching.' : 'Work out where the robot will catch, set the pink clip there, then drop the ruler.';
    if (s.phase === 'missed') return s.miss > 1 && s.g !== G.moon ? (s.miss === 2 ? 'Two' : s.miss) + ' misses. Do every job on the Moon, so that the test stays fair.'
      : s.ack ? 'The miss is in your table. Press Drop it again for the next try.' : 'The ruler fell past your hand. Press the button to write it down.';
    return { ready: 'Pull the pink clip to the distance you predict, then press Drop the ruler.', ask: 'How many circles did you see? Choose a number.', caught: 'Caught. Press Drop it again for the next try.', early: 'Too early. No problem, press Try again.' }[s.phase] || 'Watch the ruler. Press Catch when it falls.';
  }
  var cur = null;   // the running state, for the live hint and the graph scale

  /* ---- drawing ---- */
  function put(tag, a, f, st, sw, o, g) { a.fill = f; a.stroke = st; a['stroke-width'] = sw; for (var k in o) a[k] = o[k]; return S(tag, a, g); }
  function box(g, x, y, w, h, f, rx, st, sw, o) { return put('rect', { x: x, y: y, width: w, height: h, rx: rx }, f, st, sw, o, g); }
  function disc(g, x, y, r, f, st, sw, o) { return put('circle', { cx: x, cy: y, r: r }, f, st, sw, o, g); }
  function line(g, d, f, st, sw, o) { return put('path', { d: d }, f, st, sw, o, g); }
  function limb(g, list, col, edge) {   // rounded limbs: all the edges first, then all the fills, so that they join
    list.forEach(function (l) { line(g, l[0], 'none', edge, l[1] + 3.5, { 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }); });
    list.forEach(function (l) { line(g, l[0], 'none', col, l[1], { 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }); });
  }
  function shine(g, d, w) { line(g, d, 'none', '#fff', w, { 'stroke-opacity': 0.28, 'stroke-linecap': 'round' }); }
  function fingers(g, shut, col, edge) {   // behind the ruler
    limb(g, [['M196 262Q236 250 ' + (shut ? 288 : 294) + ' 264', 14], ['M196 276Q238 268 ' + (shut ? 290 : 297) + ' 279', 14], ['M194 288Q236 284 ' + (shut ? 287 : 293) + ' 293', 13], ['M190 299Q226 299 ' + (shut ? 278 : 282) + ' 305', 12]], col, edge);
  }
  function thumb(g, shut, col, edge) {   // in front of the ruler
    limb(g, [[shut ? 'M184 262Q214 242 268 255' : 'M184 260Q206 232 234 232', 16]], col, edge);
    shine(g, shut ? 'M206 250Q232 245 262 251' : 'M200 239Q214 229 230 229', 3);
    if (shut) { line(g, 'M266 249q9 1 9 7q-1 6 -9 6', '#fff', null, null, { 'fill-opacity': 0.35 }); limb(g, [['M291 264H284', 11], ['M293 279H285', 11], ['M290 293H283', 10]], col, edge); }
  }
  function lines(g, x, y, list, cls, st, lh) { list.forEach(function (t, i) { K.txt(g, x, y + i * (lh || 19), t, cls, st); }); }
  function tri(x, y, r) { return 'M' + x + ' ' + (y - r) + 'L' + (x + r) + ' ' + (y + r * 0.8) + 'H' + (x - r) + 'z'; }
  function screen(g, d, s, p, clock, n) {
    var x = 424, y = 84, w = 196, h = 156, cx = x + w / 2, W = 'fill:#f1f5f9;font-weight:700;font-size:', Q = 'fill:#a9c4e2;font-weight:700;font-size:', ph = s.phase, live = ph === 'wait' || ph === 'fall', i;
    K.shadow(g, cx, 362, 74, 7);
    line(g, 'M' + (cx - 9) + ' ' + (y + h) + 'h18l4 ' + (352 - y - h) + 'h-26z', 'url(#ll-steel)');
    line(g, 'M' + (cx - 48) + ' 360q2 -12 20 -12h56q18 0 20 12z', 'url(#ll-steel)');
    box(g, x - 9, y - 9, w + 18, h + 18, '#1e293b', 17, '#64748b', 1.5, { filter: 'url(#ll-shadow)' });
    box(g, x, y, w, h, 'url(#rea-scr)', 9);
    if (robot(p) && ph !== 'caught') {
      lines(g, cx, y + 34, ['The robot hand closes', 'after exactly'], null, W + '15px', 20); K.txt(g, cx, y + 102, s.robo.toFixed(2) + ' s', 'lcd-text', 'font-size:34px'); K.txt(g, cx, y + 136, 'Where will it catch?', null, Q + '14px');
    } else if (live && p.job === 'dots') {
      var el = (n - s.from) / 1000;
      s.plan.shapes.forEach(function (o) {
        if (!STILL && (el < o.at || el > o.off)) return;
        var px = x + 34 + (o.cell % 3) * 64, py = y + 46 + Math.floor(o.cell / 3) * 66, e = o.tri ? line(g, tri(px, py, 23), '#7dd3fc', '#fff', 2) : disc(g, px, py, 22, '#fbbf24', '#fff', 2);
        if (STILL) { e.setAttribute('display', 'none'); S('set', { attributeName: 'display', to: 'inline', begin: (s.doc - s.plan.wait + o.at).toFixed(3) + 's', dur: o.off > 90 ? 'indefinite' : (o.off - o.at).toFixed(3) + 's' }, e); }
      });
    } else if (live && p.job === 'back') {
      K.txt(g, cx, y + 34, 'Count back from', null, Q + '15px'); K.txt(g, cx, y + 94, String(s.plan.from), null, W + '46px'); K.txt(g, cx, y + 130, (s.plan.from - 3) + ', ' + (s.plan.from - 6) + ', ...', null, Q + '18px');
    } else if (ph === 'ask') { lines(g, cx, y + 56, ['How many circles', 'did you see?'], null, W + '18px', 24); disc(g, cx, y + 118, 17, 'none', '#fbbf24', 3, { 'stroke-dasharray': '6 5' }); } else if (ph === 'caught') {
      // a close-up of the ruler where the fingers stopped it: 1 cm = 17 units
      var cp = S('clipPath', { id: 'rea-cu' }, d), mid = y + 88, U = 17; box(cp, x + 12, y + 30, 92, h - 42, null, 5);
      K.txt(g, x + 12, y + 20, 'Close-up', null, Q + '13px', 'start');
      var c = S('g', { 'clip-path': 'url(#rea-cu)' }, g); box(c, x + 12, y + 30, 92, h - 42, 'url(#rea-wood2)');
      for (i = Math.ceil((s.d - 5) * 2) / 2; i <= s.d + 5; i += 0.5) {
        if (i < 0 || i > LEN) continue;
        var ty = mid - (i - s.d) * U, whole = i % 1 === 0; S('line', { x1: x + 12, x2: x + (i % 5 === 0 ? 48 : whole ? 38 : 26), y1: ty, y2: ty, stroke: '#3b2408', 'stroke-width': whole ? 2 : 1.2 }, c);
        if (whole && i % 2 === 0 && Math.abs(i - s.d) < 3 && i !== s.d) K.txt(c, x + 74, ty + 5, String(i), 'rea-num', 'font-size:15px;font-weight:800');
      }
      S('line', { x1: x + 12, x2: x + 118, y1: mid, y2: mid, stroke: '#ff5aa8', 'stroke-width': 3 }, g); line(g, 'M' + (x + 104) + ' ' + mid + 'l12 -7v14z', '#ff5aa8');
      K.txt(g, x + 155, mid + 2, s.d.toFixed(1), null, W + '23px'); K.txt(g, x + 155, mid + 22, 'cm', null, Q + '15px');
      if (robot(p)) { lines(g, x + 150, y + 30, ['after', s.robo.toFixed(2) + ' s'], null, W + '14px', 18); K.txt(g, x + 150, y + 142, 'clip ' + s.pred.toFixed(1), null, Q + '13px'); } else if (s.said != null) lines(g, x + 150, y + 134, ['circles: ' + s.plan.n, 'you said ' + s.said], null, Q + '13px', 16);
    } else if (ph === 'early') lines(g, cx, y + 44, s.why === 'guess' ? ['That was a guess', 'A signal needs more', 'than 0.10 s to get from', 'your eye to your hand.'] : ['Too early', 'The ruler had not', 'fallen yet. No problem,', 'try again.'], null, W + '15px', 23);
    else if (ph === 'missed') lines(g, cx, y + 40, s.miss > 1 && s.g !== G.moon ? [(s.miss === 2 ? 'Two' : s.miss) + ' misses', 'Choose the Moon and do', 'every job there, so that', 'the test stays fair.'] : ['Past your hand', 'The whole ruler fell in', (limit(s.g)).toFixed(2) + ' s. Your time was', 'longer. That is a result,', 'so it goes in the table.'], null, W + '15px', 22);
    else if (live) { eye(g, cx, y + 72, clock); K.txt(g, cx, y + 124, 'Watch the ruler', null, Q + '15px'); } else {
      if (p.job === 'none') { eye(g, cx, y + 58, clock); lines(g, cx, y + 108, ['Only watch the ruler.', 'Catch it when it falls.'], null, W + '15px', 21); }
      if (p.job === 'dots') { disc(g, cx - 26, y + 46, 19, '#fbbf24', '#fff', 2); line(g, tri(cx + 28, y + 48, 19), '#7dd3fc', '#fff', 2); lines(g, cx, y + 94, ['Shapes flash here.', 'Count the circles and', 'catch the ruler.'], null, W + '15px', 21); }
      if (p.job === 'back') { K.txt(g, cx, y + 46, '90, 87, 84', null, W + '26px'); lines(g, cx, y + 80, ['Count back in threes in', 'a whisper, in sign or in', 'your head. Use any', 'language.'], null, W + '15px', 20); }
    }
  }
  function eye(g, x, y) { line(g, 'M' + (x - 34) + ' ' + y + 'q34 -34 68 0q-34 34 -68 0z', '#e2e8f0', '#7dd3fc', 3); disc(g, x, y, 12, '#1F6FB2'); disc(g, x, y, 5.5, '#0b1830'); disc(g, x + 4, y - 4, 2.4, '#fff'); }
  function rulerFace(g) {
    var top = F - LEN * CM, i, a = '', b = '', c = '';
    box(g, RX - 20, top - 8, 40, LEN * CM + 11, 'url(#rea-wood2)', 3, '#7a5523', 1.3);
    for (i = 0; i <= LEN; i++) { var y = (F - i * CM).toFixed(1), q = 'M' + (RX - 20) + ' ' + y + 'h'; if (i % 10 === 0) a += q + 15; else if (i % 5 === 0) b += q + 11; else c += q + 6; }
    line(g, c, null, '#5b3c14', 0.6, { 'stroke-opacity': 0.75 }); line(g, b, null, '#3b2408', 1.1); line(g, a, null, '#3b2408', 1.7);
    for (i = 10; i < LEN; i += 10) K.txt(g, RX + 7, F - i * CM + 4.5, String(i), 'rea-num', 'font-size:13px;font-weight:800');
  }
  function clip(g, v) {
    var y = F - v * CM;
    line(g, 'M' + (RX - 24) + ' ' + (y - 3.5) + 'h54l9 -7.5h46q7 0 7 7v8q0 7 -7 7h-46l-9 -7.5h-54z', PINK, '#fff', 1.4);
    K.txt(g, RX + 61, y + 5, v.toFixed(1), null, 'fill:#fff;font-size:14px;font-weight:800');
  }
  function books(g) {
    [['#1F6FB2', 2, 176, 346], ['#C2410C', 12, 158, 332], ['#0E7490', 4, 166, 318]].forEach(function (b) {
      box(g, b[1], b[3], b[2], 14, b[0], 3, '#0b1830', null, { 'stroke-opacity': 0.25 }); box(g, b[1] + b[2] - 12, b[3] + 2.5, 12, 9, '#fdf6e3');
    });
  }

  root.LLLab.register('reaction-time', {
    title: 'Catch the ruler: reaction time',
    mode: 'steps',
    controls: [
      { id: 'job', label: 'Second job for your brain', type: 'select', value: 'none', live: true, options: [{ v: 'none', label: 'None' }, { v: 'dots', label: 'Count circles' }, { v: 'back', label: 'Count back in threes' }] },
      { id: 'who', label: 'Who catches', type: 'select', value: 'you', live: true, options: [{ v: 'you', label: 'You' }, { v: 'robot', label: 'Robot hand' }] },
      { id: 'place', label: 'Where it falls', type: 'select', value: 'earth', live: true, options: [{ v: 'earth', label: 'Earth' }, { v: 'moon', label: 'Moon (slow fall)' }] }
    ],
    actions: ACT,
    init: function (p) { cur = fresh({ pred: 30, lock: 0, run: 0, plan: plan('none', dice()) }, p); return cur; },
    onLive: function (s, id, p) { return fresh(s, p); },
    act: function (s, id, p) {
      var at = stamp(), n = now();
      if (id !== 'go') {
        if (s.phase === 'ask') { s.said = s.plan.low + +id.slice(1); s.phase = 'caught'; s.lock = n + 300; if (ACT[0]._btn) ACT[0]._btn.focus({ preventScroll: true }); }
        return s;
      }
      if (ACT[0]._btn) ACT[0]._btn.focus({ preventScroll: true });   // so that the space bar catches, in every browser
      if (s.phase === 'ask') return s;
      if (s.phase === 'wait' || s.phase === 'fall') {
        if (robot(p)) return s;
        if (STILL) s.t0 = s.due <= at ? s.due : null;
        settle(s, at); return s;
      }
      if (!s.ack) { if (at - s.t0 <= limit(s.g) * 1000) settle(s, at); s.ack = true; s.lock = n + 300; return s; }   // the end of the ruler passed: a press that was in time still counts
      if (n < s.lock) return s;
      return robot(p) && s.phase === 'caught' ? fresh(s, p) : begin(s, p);
    },
    big: false,   // the screen beside the hand must stay in view
    drag: function (s, p) {
      var y = F - (s.pred - (s.d || 0)) * CM;
      return [{ id: 'pred', x: RX + 62, y: y, label: 'Clip on the ruler: where you predict the catch', value: s.pred, min: 0, max: 100, step: 0.5, text: s.pred.toFixed(1) + ' cm', size: 46,
        off: s.phase === 'wait' || s.phase === 'fall' || s.phase === 'missed' || y > 384, toValue: function (x, yy) { return (F - yy) / CM + (s.d || 0); } }];
    },
    set: function (s, id, v) { s.pred = v; return s; },
    readings: function (s, p) {
      if (robot(p)) return { job: null, drop: null, d: s.phase === 'caught' ? s.d : null, t: s.phase === 'caught' ? s.t : null, count: null };
      if (s.phase === 'missed') return { job: label(p), key: label(p), drop: s.drop, d: 'over ' + LEN, t: 'over ' + Math.round(limit(s.g) * 1000), count: '-' };
      if (s.phase !== 'caught') return { job: null, drop: null, d: null, t: null, count: null };
      var m = s.sum || {};
      return { job: label(p), key: label(p), drop: s.drop, d: s.d, t: s.t, count: p.job === 'dots' ? (s.said === s.plan.n ? 'right' : 'wrong') : p.job === 'back' ? 'done' : '-', mean: m.mean, low: m.low, high: m.high };
    },
    get recordHint() { return words(cur); },
    say: words, share: ['pred'], emptyText: 'Press Drop the ruler. Each catch is written here for you.',
    readoutText: function (r) { return typeof r.t === 'number' ? 'Caught at ' + r.d.toFixed(1) + ' cm. That is ' + r.t + ' ms.' : r.t ? 'The ruler fell past the hand.' : words(cur); },
    columns: [{ key: 'job', label: 'Second job' }, { key: 'drop', label: 'Drop', dp: 0 }, { key: 'd', label: 'Distance fallen (cm)', dp: 1 }, { key: 't', label: 'Reaction time (ms)', dp: 0 }, { key: 'count', label: 'Count' }],
    tiles: ['drop', 'd', 't'],
    graph: { type: 'bars', groupBySeries: true, bars: [{ key: 'low', label: 'Shortest' }, { key: 'mean', label: 'Mean' }, { key: 'high', label: 'Longest' }], xLabel: 'Your own catches', yLabel: 'Reaction time (ms)',
      get yMax() { return rows().some(function (r) { return r.vals.high > 500; }) ? 1200 : 500; }, 
      series: function (p, r) {   // the key of the graph says how many misses are not in the mean (the older rows get the same name)
        var mine = rows().filter(function (q) { return q.vals.key === r.key; }), n = mine.filter(isMiss).length + (typeof r.t === 'string' ? 1 : 0), name = label(p) + (n ? ' (' + n + (n > 1 ? ' misses' : ' miss') + ' not in the mean)' : '');
        mine.forEach(function (q) { q.series = name; }); return name;
      } },
    challenges: [
      { text: 'Catch the ruler five times with the same second job (or none). How far apart are your shortest and longest times?', hint: 'Keep your eyes on the ruler and your finger on the button. Wait for the fall: a guess does not count.', done: 'Nobody gets the same time every drop. That is why scientists repeat a test and use the mean.',
        test: function (rs) { var c = count(rs); return Object.keys(c).some(function (k) { return c[k] >= 5; }); } },
      { text: 'Plan a fair comparison: two different second jobs, at least three catches in each, and the same number of catches in both.', hint: 'Keep the place the same, Earth or Moon. Look at the Count column: is a catch with a wrong count a fair test?', done: 'Now compare the gap between the two means with the spread in each set. Is the gap larger than the spread?',
        test: function (rs) { var c = count(rs), k = Object.keys(c); return k.some(function (a, i) { return k.some(function (b, j) { return j > i && /Moon/.test(a) === /Moon/.test(b) && c[a] >= 3 && c[a] === c[b]; }); }); } },
      { text: 'The robot hand closes after a time that you can read. On Earth, work out how far the ruler falls in that time. Set the clip there before the drop, within 1 cm.', hint: 'Distance in metres = ½ × 9.8 × time × time. Multiply by 100 for centimetres. Each new robot time needs a new calculation.', done: 'Distance = ½ × g × time². If the time doubles, the ruler falls four times as far.',
        test: function (rs, s, p) { return robot(p) && s.hit === true; } }
    ],
    notes: 'Model: the ruler falls from rest with no air resistance, distance = ½ g t², with g = 9.8 N/kg on Earth and 1.62 N/kg on the Moon. Your time is real. The screen and the button add a small delay, often 60 to 130 ms, so your times are longer than with a real ruler. Use one device for the whole test, and compare only your own results. ' +
      'This 1 m ruler gives you 0.45 s. A 30 cm ruler gives only 0.25 s. If it often falls past your hand, choose the Moon: there you have 1.1 s. Misses are in the table but not in the mean. What does that do to the mean? Your readings stay in this browser tab. Do not compare Moon times with Earth times: on the Moon the start of the fall is harder to see. The lab measures only the total time. The times in the zoom view are typical values, and the brain gets the rest.',

    ambient: true,
    bench: function (g, s, p, ctx) {
      cur = s; tick(s, g); buttons(s);
      if (STILL && s.phase === 'wait' && s.doc == null) s.doc = g.getCurrentTime() + (s.due - now()) / 1000;
      var clock = (ctx && ctx.clock) || 0, n = now(), bot = robot(p), i, el = n - s.from;
      // during a drop the room stays still and only the ruler moves, so that slow computers keep up (and nothing else distracts)
      var look = s.phase === 'wait' || s.phase === 'fall' ? s.run + '|' + p.job + '|' + s.plan.shapes.map(function (o) { return el >= o.at * 1000 && el <= o.off * 1000 ? 1 : 0; }).join('') : '';
      if (look && look === view.look && g.contains(view.ruler)) { paint(s); return; }
      view.look = look;
      while (g.firstChild) g.removeChild(g.firstChild);
      var d = K.room(g, { clock: clock, win: 30, wy: 26, ww: 132, wh: 92, lean: 60 });
      K.grad(d, 'rea-wood2', [[0, '#fbe3b0', 1, 'rea-r1'], [1, '#e8bd74', 1, 'rea-r2']]); K.grad(d, 'rea-scr', [[0, '#16305a'], [1, '#0b1a36']], { v: 1 });
      if (p.place === 'moon') {   // the view from a base on the Moon
        var m = S('g', { 'clip-path': 'url(#rea-wclip)' }, g), r = root.LLLab.rng(21); r(); r();
        box(m, 30, 26, 132, 92, '#05070f');
        for (i = 0; i < 16; i++) disc(m, 30 + r() * 132, 26 + r() * 60, 0.6 + r() * 0.7, '#fff');
        disc(m, 130, 52, 13, '#3b82c9'); line(m, 'M120 46q8 -7 14 0t6 8q-9 2 -12 -3t-8 -5zM124 60q7 -2 9 4', '#7ec27a', '#fff', 1.2, { 'stroke-opacity': 0.7 });
        line(m, 'M30 118V98q20 -12 44 -4t44 -3t44 5v22z', '#9ca3af'); S('ellipse', { cx: 66, cy: 106, rx: 13, ry: 3.5, fill: '#6b7280' }, m); S('ellipse', { cx: 122, cy: 104, rx: 9, ry: 2.5, fill: '#6b7280' }, m);
        line(g, 'M96 26v92M30 72h132', null, '#cbd5e1', 4);
      }
      screen(g, d, s, p, clock, n);
      K.shadow(g, 96, 362, 104, 7); books(g);
      // colours of the two people, or of the robot
      var A = bot ? ['#aab6c4', '#4b5a6c'] : ['#8f5b3c', '#5a3521'], B = ['#e3ae88', '#9c6844'];
      var low = { transform: 'translate(0 9)' }; view.wide = S('g', low, g); fingers(view.wide, false, A[0], A[1]); view.shut = S('g', low, g); fingers(view.shut, true, A[0], A[1]);
      // the person who lets go: the fingers behind the ruler, then the ruler, then the thumb
      var back = S('g', null, g); limb(back, [['M330 14Q300 22 274 30', 14], ['M332 24Q304 34 276 42', 13]], B[0], B[1]);
      view.ruler = S('g', null, g); rulerFace(view.ruler); clip(view.ruler, s.pred);
      limb(g, [['M408 -26L352 8', 46]], '#15803D', '#0b4a23'); limb(g, [['M350 8L332 18', 30]], B[0], B[1]);
      view.hold = S('g', null, g); limb(view.hold, [['M334 10Q300 12 264 36', 15]], B[0], B[1]);
      view.let = S('g', null, g); limb(view.let, [['M334 8Q308 -2 288 8', 15]], B[0], B[1]);
      // the hand that catches, with the arm on the books
      var arm = S('g', low, g);
      if (bot) { limb(arm, [['M-10 286L116 282', 44]], '#64748b', '#334155'); limb(arm, [['M110 282L160 276', 26]], '#cbd5e1', '#4b5a6c'); [36, 70, 104].forEach(function (x) { box(arm, x - 4, 260, 8, 46, '#334155', 3); }); disc(arm, 164, 276, 17, 'url(#ll-metal)', '#334155', 2); disc(arm, 164, 276, 5, '#334155'); } else { limb(arm, [['M96 284L172 276', 35]], A[0], A[1]); limb(arm, [['M-14 290L88 284', 50]], '#6D28D9', '#3b1480'); line(arm, 'M88 260v48', null, '#8b5cf6', 9, { 'stroke-linecap': 'round' }); }
      limb(arm, [['M182 268L190 290', 36]], A[0], A[1]); shine(arm, 'M176 258Q186 252 196 256', 4);
      view.wideT = S('g', low, g); thumb(view.wideT, false, A[0], A[1]); view.shutT = S('g', low, g); thumb(view.shutT, true, A[0], A[1]);
      if (bot) [view.shutT, view.wideT].forEach(function (q, j) { disc(q, j ? 210 : 222, j ? 240 : 250, 4.5, '#334155'); });
      if (isOpen(s) && s.d != null) { line(g, 'M' + (RX + 24) + ' ' + F + 'H404', null, PINK, 2, { 'stroke-dasharray': '5 4' }); }
      paint(s);
      if (STILL && s.phase === 'wait') {
        // reduced motion: one still change, timed by the browser's own clock. The hand lets go, the ruler is lower, and a sign appears.
        var at = s.doc.toFixed(3) + 's', set = function (e, a, to) { S('set', { attributeName: a, to: to, begin: at, fill: 'freeze' }, e); };
        set(view.hold, 'display', 'none'); set(view.let, 'display', 'inline');
        S('animateTransform', { attributeName: 'transform', type: 'translate', from: '0 40', to: '0 40', begin: at, dur: '0.01s', fill: 'freeze' }, view.ruler);
        var sign = S('g', { display: 'none' }, g); box(sign, 168, 316, 190, 34, '#15803D', 17, '#fff', 2); K.txt(sign, 263, 339, 'Falling: catch it', null, 'fill:#fff;font-size:17px;font-weight:800'); set(sign, 'display', 'inline');
      }
      var W = '', L = [], low2 = s.phase !== 'missed' && s.d > 0 && F - (s.pred - s.d) * CM > 338;   // two lines at most, clear of the clip
      words(s).split(' ').forEach(function (w) { if ((W + w).length > (low2 ? 38 : 47)) { L.push(W); W = ''; } W += w + ' '; }); L.push(W);
      L.forEach(function (t, k) { K.txt(g, low2 ? 364 : 300, (L.length > 1 ? 376 : 385) + k * 16, t.trim(), null, 'font-size:14px;font-weight:700;fill:#fff', 'start'); });
    },

    particles: {
      focus: null,
      title: 'the path of your signal',
      aria: 'A person from the side. A signal goes from the eye to the brain, down the spinal cord and along a nerve to the muscle in the arm. A bar shows about how long each part takes, and the delay of the screen and the button',
      legend: [{ color: '#1F6FB2', label: 'Eye' }, { color: '#7E22CE', label: 'Brain' }, { color: '#C2410C', label: 'Spinal cord and nerve' }, { color: '#15803D', label: 'Arm muscle' }, { color: '#64748b', label: 'Screen and button' }],
      init: function () { return { t: 0, key: '' }; },
      frame: function (P, s, p, dt, w, h, c, cs) {
        tick(s, null); paint(s);
        var ph = s.phase === 'ask' ? 'caught' : s.phase, key = s.run + ph + s.who; if (key !== P.key) { P.key = key; P.t = 0; } else P.t += dt;
        return nerve(P, s, p, ph, w, h, c, cs);
      }
    }
  });
  function count(rs) { var c = {}; rs.forEach(function (r) { if (typeof r.vals.t === 'number') c[r.vals.key] = (c[r.vals.key] || 0) + 1; }); return c; }

  /* ---- the zoom view: where the signal is ---- */
  var COL = ['#1F6FB2', '#7E22CE', '#C2410C', '#15803D', '#64748b'], LIT = ['#60a5fa', '#c084fc', '#fb923c', '#4ade80', '#94a3b8'], NAME = ['Eye to brain', 'Brain decides', 'Cord and nerve', 'Muscle pulls', 'Screen, button'];
  var WAY = [[[112, 74], [96, 76], [72, 78], [46, 70]], [[46, 70], [52, 52], [68, 60], [84, 50], [70, 40]], [[70, 40], [64, 72], [60, 104], [58, 160], [74, 176], [98, 198], [122, 220], [150, 214]], [[150, 214], [196, 204], [238, 190]]];
  WAY = WAY.map(function (w) {   // smooth curves through the points
    var o = [w[0]], i, k; for (i = 0; i < w.length - 1; i++) { var a = w[i - 1] || w[i], b = w[i], e = w[i + 1], z = w[i + 2] || e; for (k = 1; k < 7; k++) { var t = k / 6; o.push([0, 1].map(function (n) { return b[n] + t * 0.5 * (e[n] - a[n] + t * (2 * a[n] - 5 * b[n] + 4 * e[n] - z[n] + t * (3 * b[n] - a[n] - 3 * e[n] + z[n]))); })); } } return o;
  });
  function along(c, pts, f) {
    var L = 0, i, seg = [], x, y; for (i = 1; i < pts.length; i++) { seg.push(Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); L += seg[i - 1]; }
    var go = L * f; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); x = pts[0][0]; y = pts[0][1];
    for (i = 1; i < pts.length && go > 0; i++) { var q = Math.min(1, go / seg[i - 1]); x = pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * q; y = pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * q; c.lineTo(x, y); go -= seg[i - 1]; }
    c.stroke(); return [x, y];
  }
  function nerve(P, s, p, ph, w, h, c, cs) {
    var ink = (cs && cs.getPropertyValue('--lab-ink').trim()) || '#223', mut = (cs && cs.getPropertyValue('--lab-muted').trim()) || '#667', dark = document.documentElement.classList.contains('dark'), bot = robot(p), i;
    var T = s.t, parts = T ? path(T) : null, slow = false, e = -1, x;
    if (ph === 'caught' && !bot && T) {   // once in real time, then ten times slower, again and again
      if (STILL) { e = P.t > 0 ? (P.t / 0.6 * 0.25 % 1.25) * T : T; if (e > T) e = T; slow = true; }
      else { var q = P.t * 1000; if (q < T + 900) e = Math.min(T, q); else { slow = true; q = (q - T - 900) % (T * 10 + 2600); e = Math.min(T, q / 10); } }
    } else if (ph === 'fall' && !bot && s.t0) e = Math.min(now() - s.t0, 70);
    var st = -1, fr = [0, 0, 0, 0, 0], acc = 0, pt = parts || [70, 1, 1, 1, 1];
    if (e >= 0) for (i = 0; i < 5; i++) { fr[i] = Math.max(0, Math.min(1, (e - acc) / (pt[i] || 1))); if (e > acc && pt[i]) st = i; acc += pt[i]; }
    function pen(f, st, lw) { if (f) c.fillStyle = f; if (st) c.strokeStyle = st; if (lw) c.lineWidth = lw; }
    function shape(d, f, st, lw) { var q = new Path2D(d); pen(f, st, lw); if (f) c.fill(q); if (st) c.stroke(q); }
    function spot(x, y, r, f, st, lw) { pen(f, st, lw); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); if (st) c.stroke(); }
    function word(t, x, y, al, f, size, b) { c.textAlign = al; c.fillStyle = f; c.font = (b ? 'bold ' : '') + size + 'px sans-serif'; c.fillText(t, x, y); }
    // body, arm and hand; the ruler passes between the thumb and the fingers
    c.lineCap = c.lineJoin = 'round'; var sk = dark ? '#24344f' : '#dbe6f2', ed = dark ? '#5b7391' : '#8ba3bd', shut = s.d != null && (bot || ph !== 'caught' || fr[3] > 0.55);
    shape('M8 240V176Q10 152 38 146L40 122C8 104 14 22 72 20C108 20 122 44 120 66L129 84L119 88Q121 112 104 116L82 118L83 146Q106 152 110 176L112 240z', sk, ed, 2);
    var go = function (list) { [[4, ed], [0, sk]].forEach(function (q) { list.forEach(function (l) { shape(l[1], null, q[1], l[0] + q[0]); }); }); };
    go([[33, 'M72 178L122 222L196 202'], [26, 'M196 202L232 192'], [11, 'M236 186Q264 178 ' + (shut ? '284 184' : '292 176')], [11, 'M236 195Q264 192 ' + (shut ? 285 : 293) + ' 194'], [10, 'M234 203Q260 206 ' + (shut ? 280 : 286) + ' 204']]);
    if (ph !== 'missed') shape('M262 ' + (138 + (s.d || 0) * 0.45) + 'h11v50h-11z', dark ? '#b18443' : '#e8bd74', '#7a5523', 1);
    go([[11, shut ? 'M232 186Q250 170 272 180' : 'M232 184Q240 168 254 166']]);
    // the muscle that closes the fingers, the brain and the eye
    var sq = 1 + fr[3] * 0.35; pen(fr[3] > 0 ? LIT[3] : dark ? '#3c5748' : '#b9d8c3', COL[3], 1.5); c.beginPath(); c.ellipse(178, 207, 34 / Math.sqrt(sq), 8 * sq, -0.27, 0, 7); c.fill(); c.stroke();
    shape('M34 76C22 52 44 28 66 32C94 28 106 50 96 66C88 80 74 76 68 84C56 94 40 92 34 76', fr[1] > 0 ? (dark ? '#4c2a75' : '#e9d5ff') : dark ? '#3a3457' : '#efe6f8', COL[1], 1.8);
    c.globalAlpha = 0.45; shape('M44 50Q54 42 58 52M74 38Q70 50 82 48M80 64Q70 58 64 70', null, COL[1]); c.globalAlpha = 1;
    spot(112, 72, 6.5, '#fff', COL[0], 2); spot(114, 72, 3, COL[0]);
    var dot = null;
    if (!bot) {
      pen(null, dark ? 'rgba(200,215,235,.35)' : 'rgba(70,90,115,.35)', 3); WAY.forEach(function (v) { along(c, v, 1); });
      WAY.forEach(function (v, k) { if (fr[k] > 0) { pen(null, dark ? LIT[k] : COL[k], 4.5); var q = along(c, v, fr[k]); if (k === st && fr[3] < 1) dot = q; } });
      if (dot) { spot(dot[0], dot[1], 12, 'rgba(253,224,71,.35)'); spot(dot[0], dot[1], 6, '#facc15', '#7c5a00', 1.5); }
      if (p.job !== 'none' && ph !== 'ready') { var an = STILL ? 0.6 : P.t * 2.2, yy = 58 + Math.sin(an) * 12; x = 64 + Math.cos(an) * 17; spot(x, yy, 8.5, '#fbbf24', '#7c4a00', 1.5); word(p.job === 'dots' ? '○' : '−3', x, yy + 4, 'center', '#3b2408', 12, 1); }
    }
    // the parts with their times, and the whole reaction time as a bar, to scale
    var X0 = 14, W = w - 28, Y = 254, full = s.g === G.moon ? 1111 : 452; x = X0;
    pen(dark ? '#1b2a44' : '#e2e8f0'); K.rr(c, X0, Y, W, 18, 6); c.fill();
    for (i = 0; i < 5; i++) {
      var ly = 28 + i * 24, on = i === st && ph !== 'ready'; if (on) { pen(dark ? 'rgba(250,204,21,.18)' : 'rgba(250,204,21,.35)'); K.rr(c, 136, ly - 16, 220, 23, 8); c.fill(); }
      spot(148, ly - 4.5, 9.5, COL[i]); word(i < 4 ? String(i + 1) : '+', 148, ly, 'center', '#fff', 13, 1); word(NAME[i], 162, ly, 'left', ink, 14, on);
      if (parts && !bot) { word('about ' + Math.round(parts[i]) + ' ms', 352, ly, 'right', ink, 13, 1); var bw = parts[i] / full * W; pen(COL[i]); c.globalAlpha = 0.3; c.fillRect(x, Y, bw, 18); c.globalAlpha = 1; c.fillRect(x, Y, bw * fr[i], 18); x += bw; }
    }
    if (parts && !bot) { pen(ink); c.fillRect(X0 + Math.min(1, e / full) * W - 1, Y - 4, 3, 26); }
    word('0 ms', X0, 289, 'left', mut, 12); word(full + ' ms', w - X0, 289, 'right', mut, 12);
    word(bot ? 'no eye, no brain: a timer' : T && parts ? T + ' ms' + (slow && !STILL ? ', shown 10 times slower' : '') : ph === 'missed' ? 'longer than ' + full + ' ms' : 'time since the ruler fell', w / 2, 289, 'center', ink, 13, 1);
    if (bot) return 'The robot hand does not see the ruler. A timer closes it after exactly ' + s.robo.toFixed(2) + ' s, so you can test the distance rule.';
    if (ph === 'ready') return 'To catch the ruler, a signal goes from your eye to your brain, down your spinal cord and along a nerve to a muscle in your arm.';
    if (ph === 'wait') return p.job === 'none' ? 'Your eyes watch the ruler. Your brain has not sent a signal to your arm yet.' : 'Your brain is busy with its second job. It must also notice the ruler.';
    if (ph === 'fall') return 'The ruler is falling. Your eye sends a signal to your brain.';
    if (ph === 'early') return s.why === 'guess' ? 'The signal from your eye had no time to reach your arm. Your hand moved because your brain guessed.' : 'The ruler had not moved, so there was no signal from your eye to follow.';
    if (ph === 'missed') return 'Your signal was still on its way when the end of the ruler passed your fingers.';
    if (!slow) return 'This is your signal in real time: ' + T + ' ms from the fall to the catch.';
    return ['Light from the ruler enters your eye. A signal goes to the back of your brain.', 'Your brain notices the fall and decides to act. Scientists think that most of the extra time is spent here.', 'The order goes down the spinal cord and along a nerve to your arm, at about 50 metres each second.', 'The muscle in your arm pulls your fingers closed. A catch is not a reflex: your brain decided.', 'The screen and the button also need time, about ' + Math.round(parts[4]) + ' ms. This time belongs to the machine, not to you.'][Math.max(0, st)];
  }
})(typeof window !== 'undefined' ? window : this);
