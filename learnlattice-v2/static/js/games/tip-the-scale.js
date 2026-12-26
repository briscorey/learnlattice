/* Tip the Scale: solving equations. The scale IS the equation: take something off one side only and it tips, and the = turns
   into < or >. Rounds 1-4 use boxes, weights and balloons you can tap; later rounds use big numbers and one move at a time. */
(function () {
'use strict';
var L = window.LLG, M = L.MINUS, X = L.v('x');
var ROUNDS = 8;

/* an equation {a, b, c, d}: ax + b = cx + d, with its solution x */
function make(r, lv, n) {
  var a, b, c = 0, d, x, big = n >= 4;
  if (lv === 'bronze') { x = big ? r.int(9, 40) : r.int(2, 6); a = n % 4 === 3 ? r.int(2, 4) : 1; b = a > 1 ? 0 : (big ? r.int(7, 35) : r.int(2, 5)); if (n % 4 === 2 && a === 1) b = -b; if (a > 1 && !big) x = r.int(2, 4); }
  else if (lv === 'silver') { a = r.int(2, big ? 6 : 3); x = big ? r.int(4, 15) : r.int(2, 4); b = big ? r.int(5, 30) : r.int(1, 4); if (n % 2) b = -b; if (a * x + b < 0) b = -b; }
  else { c = r.int(1, big ? 4 : 2); a = c + r.int(big ? 2 : 1, big ? 4 : 2); x = big ? r.int(3, 9) : r.int(2, 4); b = big ? r.int(3, 20) : r.int(1, 4); if (n % 2) b = -b; }
  d = a * x + b - c * x; if (!big && Math.abs(d) > 13) return make(r, lv, n); if (d < 0 && lv !== 'gold') return make(r, lv, n);
  if (r.chance(.35) && lv !== 'bronze') return {a: c, b: d, c: a, d: b, x: x, big: big};
  return {a: a, b: b, c: c, d: d, x: x, big: big};
}
function side(a, b) { return L.lin(a, b, 'x'); }

function start(g) {
  var W = g.W, wide = g.wide, cx = wide ? 440 : 210, cy = wide ? 150 : 150, arm = wide ? 262 : 118, pw = wide ? 330 : 188, ph = wide ? 210 : 220, rope = wide ? 104 : 78,
    n = 0, bad = [], e, st, tilt = 0, goal = 0, busy = false, slips = 0, hist = [], undo = null, pal = ['pink', 'blue', 'yellow', 'purple', 'green', 'orange'];
  var sv = g.svg('<g id="hill"><path d="M-600 ' + (g.H - 60) + 'Q' + W * .25 + ' ' + (g.H - 150) + ' ' + W * .5 + ' ' + (g.H - 70) + 'T' + (W + 600) + ' ' + (g.H - 80) + 'v700H-600z" fill="#CFEBD6"/><path d="M-600 ' + (g.H - 24) + 'Q' + W * .3 + ' ' + (g.H - 84) + ' ' + W * .62 + ' ' + (g.H - 30) + 'T' + (W + 600) + ' ' + (g.H - 40) + 'v700H-600z" fill="#B4DFC0"/></g>' +
    '<g stroke="#1F2A2E" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path d="M' + (cx - 78) + ' ' + (cy + rope + ph + 26) + 'h156l-26-30h-104z" fill="#F6AC80"/><path d="M' + (cx - 11) + ' ' + (cy + 6) + 'h22v' + (rope + ph - 8) + 'h-22z" fill="#FBE27D"/></g>' +
    '<g class="beam"><path d="M' + (cx - arm) + ' ' + (cy - 8) + 'q' + arm + ' -26 ' + 2 * arm + ' 0v16q' + -arm + ' -20 ' + -2 * arm + ' 0z" fill="#FBE27D" stroke="#1F2A2E" stroke-width="4" stroke-linejoin="round"/><circle cx="' + (cx - arm) + '" cy="' + cy + '" r="8" fill="#fff" stroke="#1F2A2E" stroke-width="4"/><circle cx="' + (cx + arm) + '" cy="' + cy + '" r="8" fill="#fff" stroke="#1F2A2E" stroke-width="4"/></g>' +
    '<circle cx="' + cx + '" cy="' + (cy - 6) + '" r="17" fill="#F5B8D3" stroke="#1F2A2E" stroke-width="4"/><g class="ropes" fill="none" stroke="#1F2A2E" stroke-width="3"></g>');
  var beam = sv.querySelector('.beam'), ropes = sv.querySelector('.ropes');
  var pans = [0, 1].map(function (i) { return g.div('tts-pan', '<div class="tts-load"></div><div class="tts-dish"></div>', cx + (i ? arm : -arm) - pw / 2, cy + rope, pw, ph + 24); });
  var eqn = g.div('tts-eq', '', wide ? cx - 330 : 10, wide ? 22 : 14, wide ? 660 : 400), book = g.div('tts-book', '', wide ? 880 : 10, wide ? 24 : 474, wide ? 296 : 400, wide ? 420 : 74), ctl = g.div('tts-ctl', '', wide ? 40 : 6, wide ? 512 : 560, wide ? 1120 : 408, 76);

  function val(i) { return i ? st.c * e.x + st.d : st.a * e.x + st.b; }
  function balanced() { return val(0) === val(1); }
  function done() { return balanced() && ((st.a === 1 && !st.b && !st.c) || (st.c === 1 && !st.d && !st.a)); }

  function draw() {
    var d = val(1) - val(0), s = d === 0 ? '=' : d > 0 ? '&lt;' : '&gt;';
    eqn.innerHTML = '<span>' + side(st.a, st.b) + '</span><b class="' + (d ? 'off' : '') + '">' + s + '</b><span>' + side(st.c, st.d) + '</span>';
    goal = Math.max(-11, Math.min(11, d * (e.big ? .6 : 2.4))); if (d && Math.abs(goal) < 5) goal = d > 0 ? 5 : -5;
    [0, 1].forEach(function (i) {
      var bx = i ? st.c : st.a, k = i ? st.d : st.b, load = pans[i].firstChild, html = '';
      if (e.big) { for (var j = 0; j < bx; j++) html += box(); if (k) html += '<span class="tts-plate' + (k < 0 ? ' neg' : '') + '">' + (k < 0 ? M : bx ? '+ ' : '') + Math.abs(k) + '</span>'; }
      else { for (j = 0; j < bx; j++) html += '<button type="button" class="tts-it" data-s="' + i + '" data-k="x" aria-label="Take one box off the ' + (i ? 'right' : 'left') + '">' + box() + '</button>'; for (j = 0; j < Math.abs(k); j++) html += '<button type="button" class="tts-it" data-s="' + i + '" data-k="' + (k < 0 ? 'b' : 'w') + '" aria-label="' + (k < 0 ? 'Cancel one balloon on the ' : 'Take 1 off the ') + (i ? 'right' : 'left') + '">' + (k < 0 ? balloon(j) : weight()) + '</button>'; }
      load.innerHTML = html || '<em>empty: 0</em>'; load.classList.toggle('many', bx + (e.big ? 1 : Math.abs(k)) > 9);
    });
    book.innerHTML = '<h3>Your steps</h3><ol>' + hist.map(function (x) { return '<li>' + (x.op ? '<em>' + x.op + '</em>' : '') + '<span>' + x.eq + '</span></li>'; }).join('') + '</ol>'; book.scrollTop = 9999;
  }
  function box() { var c = L.tones[e.tone]; return '<svg viewBox="0 0 60 60" class="tts-box"><g stroke="#1F2A2E" stroke-width="3" stroke-linejoin="round"><path d="M7 21h46v34H7z" fill="' + c.wash + '"/><path d="M4 11h52v12H4z" fill="' + c.soft + '"/></g><text x="30" y="48" font-size="29" font-weight="700" font-style="italic" text-anchor="middle" style="font-family:Fraunces,serif" fill="#1F2A2E">x</text></svg>'; }
  function weight() { return '<svg viewBox="0 0 40 40" class="tts-w"><path d="M14 13a6 6 0 1 1 12 0" fill="none" stroke="#1F2A2E" stroke-width="3"/><path d="M9 13h22l5 23H4z" fill="#C6D0D9" stroke="#1F2A2E" stroke-width="3" stroke-linejoin="round"/><text x="20" y="31" font-size="16" font-weight="700" text-anchor="middle" fill="#1F2A2E">1</text></svg>'; }
  function balloon(j) { return '<svg viewBox="0 0 40 52" class="tts-b" style="animation-delay:-' + j * .4 + 's"><path d="M20 36v14" stroke="#1F2A2E" stroke-width="2"/><path d="M20 3c10 0 16 7 16 16 0 9-9 17-16 17S4 28 4 19C4 10 10 3 20 3z" fill="#F3A69C" stroke="#1F2A2E" stroke-width="3"/><text x="20" y="25" font-size="15" font-weight="700" text-anchor="middle" fill="#1F2A2E">' + M + '1</text></svg>'; }

  function controls() {
    if (e.big) { cards(); return; }
    var neg = st.b < 0 || st.d < 0 || balanced() === false && undo && undo.add;
    ctl.innerHTML = (neg || e.neg ? '<button type="button" class="llg-key" data-add="0">Add 1 to left</button><button type="button" class="llg-key" data-add="1">Add 1 to right</button>' : '') + (Math.max(st.a, st.c) > 1 || e.share ? '<span class="tts-share"><b>Share both sides into</b>' + [2, 3, 4].map(function (k) { return '<button type="button" class="llg-key" data-div="' + k + '">' + k + '</button>'; }).join('') + '</span>' : '') + '<button type="button" class="llg-key" data-reset>Start again</button>';
  }
  /* big numbers: four moves, one of them useful. The others are honest moves that do not help, or the usual slips. */
  function cards() {
    var xs = Math.min(st.a, st.c), one = st.a && st.c, k = st.a ? st.b : st.d, A = one ? 0 : st.a || st.c, good, L4 = [];
    if (one) { good = {x: -xs}; L4 = [{x: xs}, {n: -(st.b || st.d)}, {div: st.a > 1 ? st.a : st.c}]; }
    else if (k) { good = {n: -k}; L4 = [{n: k}, A > 1 ? {div: A} : {n: k > 0 ? -(k + 1) : -(k - 1)}, A > 1 ? {n: -A} : {div: 2}]; }
    else { good = {div: A}; L4 = [{n: -A}, {mul: A}, {n: A}]; }
    if (one) L4 = L4.filter(function (m) { return !(m.n === 0 || m.n && Object.is(m.n, -0)); });
    e.good = good; e.cards = g.rng.shuffle([good].concat(L4.slice(0, wide ? 3 : 3)));
    ctl.innerHTML = '<b class="tts-lab">Do the same to both sides:</b>' + e.cards.map(function (m, i) { return '<button type="button" class="llg-key" data-card="' + i + '">' + name(m) + '</button>'; }).join('');
  }
  function name(m) { return m.x ? (m.x < 0 ? M : '+') + ' ' + (Math.abs(m.x) > 1 ? Math.abs(m.x) : '') + X : m.n ? (m.n < 0 ? M : '+') + ' ' + Math.abs(m.n) : m.div ? '÷ ' + m.div : '× ' + m.mul; }

  function next() {
    if (n >= ROUNDS) return g.end({line: 'You kept ' + (ROUNDS - bad.length) + ' of ' + ROUNDS + ' scales level all the way.'});
    e = make(g.rng, g.level, n); e.tone = pal[n % 6]; e.neg = e.b < 0 || e.d < 0; e.share = Math.abs(e.a - e.c) > 1; st = {a: e.a, b: e.b, c: e.c, d: e.d}; slips = 0; undo = null; hist = [{eq: side(e.a, e.b) + ' = ' + side(e.c, e.d)}]; e.text = hist[0].eq;
    g.dots(n, ROUNDS, bad); hint(); draw(); controls(); busy = false;
  }
  function hint() {
    g.say(e.big ? 'Get ' + X + ' on its own. Which move helps?' : !balanced() ? 'It tipped! Do the same on the other side.' : e.neg && (st.b < 0 || st.d < 0) ? 'A balloon lifts by 1. Add 1 to cancel it, on both sides.' : st.a && st.c ? 'Take a box off both sides.' : (st.a ? st.b : st.d) ? 'Tap the weights beside the box to take them off.' : 'Only boxes on one side. Share both sides equally.');
  }
  function note(op) { var p = hist[hist.length - 1], q = /^([−+]) (\d*)(.*)$/, a = p.op && q.exec(p.op), b = q.exec(op); if (!e.big && a && b && a[1] === b[1] && a[3] === b[3]) { hist.pop(); op = a[1] + ' ' + (+(a[2] || 1) + +(b[2] || 1)) + a[3]; } hist.push({op: op, eq: side(st.a, st.b) + ' = ' + side(st.c, st.d)}); }
  function changed(from) { // one plain line for what was done to both sides since the last level moment
    var dx = st.a - from.a, dn = st.b - from.b; return dx ? (dx < 0 ? M : '+') + ' ' + (Math.abs(dx) > 1 ? Math.abs(dx) : '') + X : (dn < 0 ? M : '+') + ' ' + Math.abs(dn);
  }
  /* one tap on a small scale: s side, k 'x' | 'w' | 'b' (a balloon is cancelled by adding 1) */
  function tap(s, k, add) {
    if (busy || g.paused) return; var kx = s ? 'c' : 'a', kn = s ? 'd' : 'b', was = balanced(), before = Math.abs(val(1) - val(0));
    if (was) undo = {a: st.a, b: st.b, c: st.c, d: st.d, add: k === 'b' || add};
    if (add || k === 'b') st[kn]++; else if (k === 'x') st[kx]--; else st[kn]--;
    g.sfx('pop'); var now = Math.abs(val(1) - val(0)), dx = (st.a - undo.a) - (st.c - undo.c);
    /* a box off one side, weights off the other: the scale may even look level, but the two sides did not get the same thing */
    if (k === 'x' && !was && balanced() && dx || !was && balanced() && dx) { slip('A box and some weights came off. That works only if you already know what is in the box. Take the <b>same thing</b> off both sides.'); return; }
    if (!was && now > before + 0 && !(k === 'x')) { slips++; }
    draw();
    if (balanced()) { if (st.a !== undo.a || st.b !== undo.b) { note(changed(undo)); g.sfx('ok'); } settle(); } else { controls(); hint(); }
  }
  function slip(why) { slips++; g.no(); busy = true; g.feedback({ok: false, title: 'Not the same on both sides.', why: why, next: 'Put it back'}).then(function () { st = {a: undo.a, b: undo.b, c: undo.c, d: undo.d}; busy = false; draw(); controls(); hint(); }); }
  function share(k) {
    if (busy || g.paused) return; if (!balanced()) { slips++; busy = true; g.no(); g.feedback({ok: false, title: 'The scale is not level.', why: 'Make it level first. Then share both sides.', next: 'Carry on'}).then(function () { busy = false; }); return; }
    var v = [st.a, st.b, st.c, st.d];
    if (v.some(function (y) { return y % k; })) { slips++; busy = true; g.no(); var y = [st.a || st.c, st.a ? st.b : st.d, st.a ? st.d : st.b]; g.feedback({ok: false, title: 'It does not share into ' + k + '.', why: y[1] ? 'Every part must share equally, also the loose ' + (y[1] < 0 ? 'balloons' : 'weights') + '. Clear those first.' : 'There ' + (y[0] === 1 ? 'is 1 box' : 'are ' + y[0] + ' boxes') + ', so make ' + y[0] + ' equal groups.', next: 'Carry on'}).then(function () { busy = false; }); return; }
    st = {a: st.a / k, b: st.b / k, c: st.c / k, d: st.d / k}; note('÷ ' + k); g.sfx('whoosh'); draw(); settle();
  }
  function card(i) {
    var m = e.cards[i]; if (busy || g.paused || !m) return; var old = {a: st.a, b: st.b, c: st.c, d: st.d};
    function f(z) { return m.x ? {x: z.x + m.x, n: z.n} : m.n ? {x: z.x, n: z.n + m.n} : m.div ? {x: z.x / m.div, n: z.n / m.div} : {x: z.x * m.mul, n: z.n * m.mul}; }
    var l = f({x: st.a, n: st.b}), r = f({x: st.c, n: st.d}), nm = name(m);
    if (m === e.good) { st = {a: l.x, b: l.n, c: r.x, d: r.n}; note(nm); g.sfx('ok'); draw(); settle(); return; }
    slips++; busy = true; g.no();
    var why, sh = function (z) { return z.x % 1 || z.n % 1 ? '(' + side(old.a, old.b) + ') ÷ ' + m.div : side(z.x, z.n); };
    if (m.div) why = 'You can divide, but every part must be divided, and that makes fractions here. Clear ' + (old.a && old.c ? 'the ' + X + ' from one side' : 'the ' + Math.abs(old.a ? old.b : old.d)) + ' first.';
    else if (m.mul) why = '<b>' + nm + '</b> gives ' + side(l.x, l.n) + ' = ' + side(r.x, r.n) + '. True, but ' + X + ' is further from being alone. ' + (old.a || old.c) + X + ' means ' + (old.a || old.c) + ' times ' + X + ', so undo it with ÷ ' + (old.a || old.c) + '.';
    else if (m.n && !(old.a ? old.b : old.d) && !(old.a && old.c)) why = '<b>' + nm + '</b> gives ' + side(l.x, l.n) + ' = ' + side(r.x, r.n) + '. The ' + (old.a || old.c) + ' is <b>multiplying</b> ' + X + ', so undo it with ÷ ' + (old.a || old.c) + '.';
    else why = '<b>' + nm + '</b> gives ' + side(l.x, l.n) + ' = ' + side(r.x, r.n) + '. It is still level, but not simpler. Use the opposite: <b>' + name(e.good) + '</b>.';
    g.feedback({ok: false, title: 'That does not get ' + X + ' alone.', why: why, next: 'Undo and try again'}).then(function () { busy = false; cards(); });
  }
  function settle() {
    if (!done()) { controls(); hint(); return; }
    busy = true; var ok = slips === 0; if (!ok) bad.push(n);
    var A = e.a * e.x + e.b, chk = sub(e.a, e.b) + ' = ' + A + (e.c ? ' and ' + sub(e.c, e.d) + ' = ' + (e.c * e.x + e.d) : '');
    g.log({ok: ok, q: 'Solve ' + e.text, a: X + ' = ' + L.num(e.x), why: 'Check: ' + chk, skill: e.a && e.c ? 'both sides' : e.a > 1 || e.c > 1 ? 'two steps' : 'one step'});
    var i = st.a ? 0 : 1, load = pans[i].firstChild; load.innerHTML = '<div class="tts-out">' + g.creature('box' + e.text + n, {tone: e.tone, mood: 'glad'}) + '<b>' + L.num(e.x) + '</b></div>'; g.ok(cx + (i ? arm : -arm), cy + rope + 60, X + ' = ' + L.num(e.x));
    g.wait(500).then(function () { return g.feedback({ok: true, title: X + ' = ' + L.num(e.x), why: 'Check it: ' + chk + (e.c ? '. Both sides match.' : '.'), next: n === ROUNDS - 1 ? 'Finish' : 'Next scale'}); }).then(function () { n++; next(); });
  }
  function sub(a, b) { return a ? (a === 1 ? '' : L.num(a) + ' × ') + L.num(e.x) + (b ? (b < 0 ? ' ' + M + ' ' : ' + ') + Math.abs(b) : '') : L.num(b); }

  g.on(g.el, 'click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return; var d = b.dataset;
    if (d.k) tap(+d.s, d.k); else if (d.add) tap(+d.add, 'w', true); else if (d.div) share(+d.div); else if (d.card) card(+d.card);
    else if ('reset' in d && !busy) { st = {a: e.a, b: e.b, c: e.c, d: e.d}; hist = hist.slice(0, 1); undo = null; draw(); controls(); hint(); }
  });
  g.key = function (k) { if (e.big && /^[1-4]$/.test(k)) card(+k - 1); };
  g.loop(function (dt) {
    tilt += (goal - tilt) * Math.min(1, dt * 7); beam.setAttribute('transform', 'rotate(' + tilt + ' ' + cx + ' ' + cy + ')');
    var a = tilt * Math.PI / 180, p = [[cx - arm * Math.cos(a), cy - arm * Math.sin(a)], [cx + arm * Math.cos(a), cy + arm * Math.sin(a)]], s = '';
    p.forEach(function (q, i) { pans[i].style.transform = 'translate(' + (q[0] - (cx + (i ? arm : -arm))) + 'px,' + (q[1] - cy) + 'px)'; s += '<path d="M' + q[0] + ' ' + q[1] + 'l' + (-pw / 2 + 10) + ' ' + (rope + ph - 14) + 'M' + q[0] + ' ' + q[1] + 'l' + (pw / 2 - 10) + ' ' + (rope + ph - 14) + '"/>'; });
    ropes.innerHTML = s;
  });
  /* for the test robot: one right move (or a wrong one) */
  g.bot = function (wrong) {
    if (busy) return false;
    if (e.big) { var i = e.cards.indexOf(e.good); card(wrong ? (i + 1) % e.cards.length : i); return true; }
    if (wrong) { share(7); return true; }
    if (!balanced()) { var d = {a: st.a - undo.a, b: st.b - undo.b, c: st.c - undo.c, d: st.d - undo.d}; if (undo.add) tap(d.b > d.d ? 1 : 0, 'w', true); else if (d.a < d.c) tap(1, 'x'); else if (d.c < d.a) tap(0, 'x'); else if (d.b < d.d) tap(1, 'w'); else if (d.d < d.b) tap(0, 'w'); return true; }
    if (st.a && st.c) tap(0, 'x'); else { var k = st.a ? st.b : st.d, s = st.a ? 0 : 1; if (k > 0) tap(s, 'w'); else if (k < 0) tap(s, 'w', true); else share(st.a || st.c); } return true;
  };
  next();
}

document.head.appendChild(L.h('style', '', '.tts-pan{will-change:transform}.tts-load{position:absolute;left:6px;right:6px;bottom:30px;display:flex;flex-wrap:wrap-reverse;justify-content:center;align-items:flex-end;gap:3px}.tts-load em{padding:8px;color:#5C6366;font-size:18px}.tts-dish{position:absolute;left:0;right:0;bottom:0;height:28px;border:4px solid #1F2A2E;border-radius:6px 6px 60px 60px;background:#A6CBEE}.tts-it{padding:0;border:0;background:none;cursor:pointer;transition:transform .12s}.tts-it:hover{transform:translateY(-5px)}.tts-box{display:block;width:74px;height:74px}.tts-w{display:block;width:50px;height:50px}.tts-b{display:block;width:46px;height:60px;animation:llgBob 2.2s ease-in-out infinite}.many .tts-w{width:42px;height:42px}.many .tts-b{width:38px;height:50px}.many .tts-box{width:58px;height:58px}.tts-plate{display:grid;place-items:center;min-width:84px;height:66px;padding:0 14px;border:3px solid #1F2A2E;border-radius:14px;background:#C6D0D9;font:700 32px/1 Fraunces,serif}.tts-plate.neg{background:#F3A69C}.tts-eq{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:18px;font:700 42px/1.1 Fraunces,serif}.tts-eq span:first-child{text-align:right}.tts-eq b{display:grid;place-items:center;width:58px;height:58px;border:3px solid #1F2A2E;border-radius:50%;background:#ADDCB9}.tts-eq b.off{background:#F6AC80}.tts-book{padding:14px 18px;border:2.5px solid #1F2A2E;border-radius:18px;background:#fff repeating-linear-gradient(transparent 0 37px,#DCE9F5 37px 38.5px);box-shadow:6px 6px 0 #CDB6F1;overflow:auto}.tts-book h3{font-size:22px!important}.tts-book ol{margin:4px 0 0;padding:0;list-style:none;font:600 25px/1.52 Fraunces,serif}.tts-book li{display:flex;align-items:baseline;gap:10px;justify-content:space-between}.tts-book li span{order:-1}.tts-book li em{padding:0 9px;border-radius:9px;background:#FBE27D;font-style:normal;font-size:20px}.tts-ctl{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:12px}.tts-lab{font-size:22px}.tts-share{display:flex;align-items:center;gap:8px;padding:5px 12px;border:2.5px solid #1F2A2E;border-radius:18px;background:#FFF6D2}.tts-out{position:relative;width:128px;animation:llgBob 1.6s infinite}.tts-out b{position:absolute;right:-18px;top:-8px;display:grid;place-items:center;min-width:54px;height:54px;border:3px solid #1F2A2E;border-radius:50%;background:#FBE27D;font:700 28px/1 Fraunces,serif}@container (max-width:640px){.tts-box{width:48px;height:48px}.tts-w{width:36px;height:36px}.tts-b{width:34px;height:46px}.many .tts-w{width:29px;height:29px}.many .tts-box{width:40px;height:40px}.tts-eq{font-size:30px;gap:10px}.tts-eq b{width:44px;height:44px}.tts-book{padding:6px 12px}.tts-book h3{display:none}.tts-book ol{font-size:19px}.tts-ctl{gap:7px}.tts-ctl .llg-key{padding:5px 12px;min-height:44px;font-size:18px!important}.tts-lab{flex:1 0 100%;text-align:center;font-size:17px}.tts-plate{min-width:62px;height:50px;font-size:24px}.tts-share{padding:3px 8px;font-size:16px}}'));

L.game({
  id: 'tip-the-scale', name: 'Tip the Scale', topic: 'Solving equations', grades: '6 to 8', time: '10 min', tone: 'teal',
  goal: 'Someone is hiding in each box. Keep the scale level and get the box on its own to find out who.',
  how: ['Tap a weight or a box to take it off.', 'The scale tips! Do the same on the other side.', 'One box alone? It opens, and you have solved for ' + X + '.'],
  levels: {bronze: 'One step', silver: 'Two steps', gold: X + ' on both sides'}, keys: '1 to 4 choose a move. Enter goes on.',
  sky: 'linear-gradient(#DDF1FB,#FFF9E9 70%)', cover: function (L) {
    return '<svg viewBox="0 0 500 460" preserveAspectRatio="xMidYMid slice"><rect width="500" height="460" fill="#BFE6E2"/><circle cx="405" cy="80" r="44" fill="#FBE27D" stroke="#1F2A2E" stroke-width="4"/><path d="M0 370q130-60 260-14t240-20v124H0z" fill="#ADDCB9" stroke="#1F2A2E" stroke-width="4"/><g stroke="#1F2A2E" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M243 150h16v232h-16z" fill="#FBE27D"/><path d="M180 408h142l-24-30h-94z" fill="#F6AC80"/><g transform="rotate(-7 250 150)"><path d="M96 142q154-24 308 0v14q-154-18-308 0z" fill="#FBE27D"/></g><path d="M98 168l-66 138h132zM402 131l-66 138h132z" fill="none" stroke-width="3.5"/><path d="M28 306h140q-10 34-70 34t-70-34z" fill="#A6CBEE"/><path d="M332 269h140q-10 34-70 34t-70-34z" fill="#A6CBEE"/><path d="M52 256l46-15 46 15v36l-46 14-46-14z" fill="#F5B8D3"/><path d="M52 256l46 15 46-15M98 271v35" fill="none"/></g><text x="98" y="266" font-size="27" font-weight="700" font-style="italic" text-anchor="middle" font-family="Fraunces,serif" fill="#1F2A2E">x</text><g transform="translate(68 163) scale(.52)">' + L.creature('peek', {tone: 'pink', mood: 'wow', body: 'blob', top: 'antennae', eyes: 2}).replace(/<svg[^>]*>|<\/svg>/g, '') + '</g><g stroke="#1F2A2E" stroke-width="4" stroke-linejoin="round" fill="#C6D0D9"><path d="M348 236h36l6 33h-48zM392 236h36l6 33h-48zM430 236h28l6 33h-28z"/><path d="M372 203h36l6 33h-48z"/></g></svg>';
  }, start: start
});
})();
