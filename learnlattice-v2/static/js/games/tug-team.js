/* Tug Team: two teams at one board or one laptop, both busy at the same time. Each side has its own question. A right answer
   heaves the rope one step. Talking comes first: the buttons sleep for 5 seconds, so random tapping is the slowest way to play.
   On a phone the top half is turned round, so two students can sit face to face with the phone flat between them. */
(function () {
'use strict';
var L = window.LLG, K = '#1F2A2E', KEYS = ['ASDF', 'HJKL'], LOCK = 5, REACH = 4, NEED = 2;
function P(d, f, w, x) { return '<path d="' + d + '" fill="' + (f || 'none') + '" stroke="' + K + '" stroke-width="' + (w || 3.5) + '" stroke-linejoin="round" stroke-linecap="round"' + (x ? ' ' + x : '') + '/>'; }
function E(x, y, a, b, f, w) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + a + '" ry="' + b + '" fill="' + f + '"' + (w ? ' stroke="' + K + '" stroke-width="' + w + '"' : '') + '/>'; }
function put(svg, x, y, s) { return svg.replace('<svg ', '<svg x="' + x + '" y="' + y + '" width="' + s + '" height="' + s + '" '); }
var LOOK = [[['blob', 'horns', 2], ['tall', 'antennae', 1], ['bean', 'tuft', 2]], [['cloud', 'leaf', 2], ['drop', 'none', 3], ['box', 'horns', 2]]];

function start(g) {
  var W = g.W, wide = g.wide, cx = W / 2, T = g.teams, z = wide ? {t: 0, b: 262, y: 166, s: 112, sp: 98, gap: 212, mud: 104, step: 32, h: 1} : {t: 246, b: 394, y: 336, s: 62, sp: 45, gap: 84, mud: 42, step: 11, h: .56};
  var pos = 0, off = 0, reach = REACH, pulls = 0, wins = [0, 0], round = 1, busy = false, over = null, t = 0, hv = [0, 0], sides, face = !wide, lastMood = ['', ''];
  var floor = z.y + z.s * .45;

  /* ── the meadow ── */
  function meadow() {
    var s = '', i, y0 = z.t - 600, q = z.h, r = L.rng('meadow');
    s += '<g>' + '<rect x="-600" y="' + (wide ? -600 : z.t) + '" width="' + (W + 1200) + '" height="' + (wide ? 600 + z.b : z.b - z.t) + '" fill="url(#ttsky)"/><defs><linearGradient id="ttsky" x1="0" y1="0" x2="0" y2="1"><stop offset="' + (wide ? '.68' : '0') + '" stop-color="#7CC4EA"/><stop offset="1" stop-color="#FCE9C0"/></linearGradient></defs></g>';
    if (wide) {
      s += E(1010, 52, 34, 34, '#FBE27D', 3.5) + '<g fill="#fff" stroke="' + K + '" stroke-width="3"><path d="M150 66c-20 0-20-26 2-26 4-22 40-22 44-2 24-8 38 28 12 28z"/><path d="M806 44c-16 0-16-20 2-20 4-18 32-18 36-2 20-6 30 22 10 22z"/><path d="M-160 80c-20 0-20-26 2-26 4-22 40-22 44-2 24-8 38 28 12 28zM1340 90c-20 0-20-26 2-26 4-22 40-22 44-2 24-8 38 28 12 28z"/></g>';
      s += P('M-600 170Q-300 60 0 128T420 112 820 122 1240 104 1800 130V300H-600z', '#9BD3B4') + P('M-600 190Q-200 130 160 160T760 150 1300 156 1800 150V300H-600z', '#7FC596');
      /* tents */
      [[70, '#F3A69C'], [1120, '#CDB6F1']].forEach(function (a) { s += P('M' + (a[0] - 62) + ' 152V104h124v48z', '#FFF6D2') + P('M' + (a[0] - 74) + ' 106L' + a[0] + ' 48l74 58q-12 12-25 0-12 12-24 0-13 12-25 0-12 12-25 0-12 12-24 0-13 12-25 0z', a[1]) + P('M' + a[0] + ' 48V30l20 7-20 8', '#FBE27D', 3) + P('M' + (a[0] - 14) + ' 152v-28q14-16 28 0v28z', '#7A4A17', 3); });
    } else s += P('M-600 288Q-100 262 100 280T300 272 1000 286V400H-600z', '#9BD3B4', 3);
    /* the crowd behind a fence */
    var n = wide ? 14 : 9, cs = wide ? 50 : 27, y1 = wide ? 110 : 266;
    for (i = 0; i < n; i++) { var x = wide ? (i < 7 ? 150 + i * 53 : 685 + (i - 7) * 53) : 8 + i * 46; s += '<g class="tt-fan" style="animation-delay:-' + (i * .37 % 1.6).toFixed(2) + 's">' + put(L.creature('fan' + i, {tone: wide && i < 7 || !wide && x < cx - 20 ? ['pink', 'red', 'orange'][i % 3] : ['blue', 'teal', 'indigo'][i % 3], mood: i % 3 ? 'glad' : 'wow'}), x, y1 + r.int(-5, 5) * q, cs) + '</g>'; }
    var fy = wide ? 152 : 286, fh = wide ? 18 : 9; s += P('M-600 ' + fy + 'h' + (W + 1200) + 'v' + fh + 'h-' + (W + 1200) + 'z', '#F6D7A8', wide ? 3.5 : 2.5);
    /* bunting */
    var by = wide ? 14 : 254, bw = wide ? 150 : 84, cols = ['#F0719F', '#FBE27D', '#5FB3E4', '#ADDCB9', '#F6AC80', '#CDB6F1'];
    for (i = -4; i < W / bw + 4; i++) { s += '<path d="M' + i * bw + ' ' + by + 'q' + bw / 2 + ' ' + 34 * q + ' ' + bw + ' 0" fill="none" stroke="' + K + '" stroke-width="' + (wide ? 3 : 2) + '"/>'; for (var j = 0; j < 3; j++) { var u = (j + .5) / 3, px = (i + u) * bw, py = by + 4 * 17 * q * u * (1 - u), e = 13 * q; s += '<path d="M' + (px - e) + ' ' + py + 'h' + 2 * e + 'l-' + e + ' ' + 24 * q + 'z" fill="' + cols[(i * 3 + j + 60) % 6] + '" stroke="' + K + '" stroke-width="' + (wide ? 2.5 : 1.8) + '" stroke-linejoin="round"/>'; } }
    /* grass and mud */
    s += P('M-600 ' + (z.y + 22 * q) + 'q300 -' + 14 * q + ' 600 0t600 0 600 0 600 0V' + (z.b + 30) + 'H-600z', '#5FB57C', wide ? 3.5 : 2.5) + '<g stroke="#2F7D4C" stroke-width="' + 3 * q + '" stroke-linecap="round" fill="none">';
    for (i = 0; i < 30; i++) { x = r.int(-300, W + 300); if (Math.abs(x - cx) < z.mud * 1.6) continue; s += '<path d="M' + x + ' ' + r.int(floor - 4, z.b - 6) + 'l-' + 4 * q + '-' + 10 * q + 'm' + 7 * q + ' ' + 10 * q + 'l' + 2 * q + '-' + 12 * q + '"/>'; }
    s += '</g>' + P('M' + (cx - z.mud) + ' ' + floor + 'c-' + 8 * q + '-' + 22 * q + ' ' + 40 * q + '-' + 24 * q + ' ' + 60 * q + '-' + 20 * q + 's' + 60 * q + '-' + 10 * q + ' ' + 86 * q + ' 0 ' + 62 * q + '-' + 2 * q + ' ' + 58 * q + ' ' + 20 * q + '-' + 34 * q + ' ' + 30 * q + '-' + 66 * q + ' ' + 26 * q + '-' + 50 * q + ' ' + 10 * q + '-' + 78 * q + ' ' + 2 * q + '-' + 56 * q + ' ' + 2 * q + '-' + 60 * q + '-' + 28 * q + 'z', '#9A6237', wide ? 3.5 : 2.5) +
      '<g class="tt-bub">' + E(cx - 46 * q, floor - 2 * q, 9 * q, 6 * q, '#B87E4F', 2.5 * q + .6) + E(cx + 38 * q, floor + 6 * q, 12 * q, 7 * q, '#B87E4F', 2.5 * q + .6) + '</g>' + '<path d="M' + (cx - 20 * q) + ' ' + (floor + 10 * q) + 'q' + 14 * q + ' ' + 7 * q + ' ' + 30 * q + ' 0" stroke="#7A4A17" stroke-width="' + 4 * q + '" fill="none" stroke-linecap="round"/>';
    return s;
  }
  var sv = g.svg(meadow() + '<g class="posts"></g><g class="t0"></g><g class="t1"></g><path class="r1" fill="none" stroke="' + K + '" stroke-width="' + (wide ? 15 : 9) + '" stroke-linecap="round"/><path class="r2" fill="none" stroke="#F1CF93" stroke-width="' + (wide ? 8.5 : 4.6) + '" stroke-linecap="round"/><path class="r3" fill="none" stroke="#A4703A" stroke-width="' + (wide ? 8 : 4) + '" stroke-dasharray="' + (wide ? '3 13' : '2 8') + '"/><g class="hands"></g><g class="flag"></g><g class="splash"></g>' +
    (wide ? '<path d="M-600 262H604V1300H-600z" fill="' + T[0].col.wash + '"/><path d="M600 262H1800V1300H600z" fill="' + T[1].col.wash + '"/><g opacity=".5">' + dots(T[0].col.soft, -600, 600) + dots(T[1].col.soft, 600, 1800) + '</g>' + P('M-620 262H1820', '', 5) + P('M592 262h16V1300h-16z', '#F6D7A8', 3.5) :
      '<path d="M-600-700H1020V246H-600z" fill="' + T[1].col.wash + '"/><path d="M-600 394H1020V1400H-600z" fill="' + T[0].col.wash + '"/>' + P('M-620 246H1040M-620 394H1040', '', 4)));
  function dots(c, a, b) { for (var s = '', x = a + 30; x < b; x += 60) for (var y = 290; y < 900; y += 60) s += '<circle cx="' + x + '" cy="' + y + '" r="7" fill="' + c + '"/>'; return s; }
  var $ = function (c) { return sv.querySelector(c); }, grp = [$('.t0'), $('.t1')], posts = $('.posts'), flag = $('.flag'), hands = $('.hands'), splash = $('.splash');
  flag.innerHTML = '<g transform="scale(' + z.h * 1.05 + ')">' + P('M0 4L-17 12 0 50 17 12z', '#F0719F') + '<path d="M0 14l2.6 5.6 6 .7-4.4 4 1.2 6L0 27.2l-5.4 3.1 1.2-6-4.4-4 6-.7z" fill="#FBE27D"/>' + P('M-9-9h18v16h-18z', '#FBE27D') + '</g>';

  function mood(i) { var up = i ? pos : -pos; return over !== null ? (over === i ? 'glad' : 'sad') : up >= 2 ? 'glad' : up <= -3 ? 'wow' : up < 0 ? 'cross' : 'happy'; }
  function cast(i) {
    var m = mood(i); if (m === lastMood[i]) return; lastMood[i] = m;
    grp[i].innerHTML = LOOK[i].map(function (k, n) { return '<g class="pl" data-n="' + n + '">' + E(0, z.s * .47, z.s * .4, z.s * .07, 'rgba(31,42,46,.25)') + '<g class="bd">' + put(L.creature('tug' + i + n, {tone: i ? ['blue', 'teal', 'indigo'][n] : ['pink', 'orange', 'red'][n], body: k[0], top: k[1], eyes: k[2], mood: m}), -z.s / 2, -z.s / 2, z.s) + (over !== null && over !== i ? '<g transform="scale(' + z.s / 88 + ')">' + P('M-26 30c-10-4-6-16 4-14 4-10 18-8 18 2 10-2 14 10 4 14-8 4-18 2-26-2z', '#9A6237', 2.5) + P('M14-26c-6-6 2-14 8-10 8-4 14 6 7 11-4 4-11 4-15-1z', '#9A6237', 2.5) + '</g>' : '') + '</g></g>'; }).join('');
  }
  function drawPosts() { posts.innerHTML = [-1, 1].map(function (d) { var x = cx + d * reach * z.step, q = z.h; return P('M' + (x - 5 * q) + ' ' + (floor + 2) + 'V' + (z.y - 34 * q) + 'h' + 10 * q + 'V' + (floor + 2) + 'z', d < 0 ? T[0].col.wash : T[1].col.wash, wide ? 3 : 2) + E(x, z.y - 38 * q, 9 * q, 9 * q, '#FBE27D', wide ? 3 : 2); }).join(''); }
  function place(dt) {
    t += dt; off += (pos * z.step - off) * Math.min(1, dt * 5); var ends = [], hs = '';
    [0, 1].forEach(function (i) {
      hv[i] = Math.max(0, hv[i] - dt * 1.6); var d = i ? 1 : -1, ps = grp[i].children, H = Math.sin(hv[i] * Math.PI);
      for (var n = 0; n < ps.length; n++) {
        var x = cx + d * (z.gap + n * z.sp) + off, y = z.y + (n % 2 ? 5 : 0) * z.h, lean = d * (9 + 13 * H + Math.sin(t * 5 + n * 1.7 + i) * 2.2), a = 1;
        if (over !== null) {
          var u = Math.max(0, Math.min(1, (t - over_t) / .8)); if (over !== i) { var fall = Math.max(0, Math.min(1, u * 1.5 - n * .2)); x += (cx + d * (n - 1) * z.sp * .72 - x) * fall; y += (n === 1 ? 26 : 14) * z.h * fall - Math.sin(fall * Math.PI) * 40 * z.h; lean = -d * 58 * fall * (n === 1 ? .3 : 1); } else { y -= Math.abs(Math.sin(t * 6 + n)) * 20 * z.h; lean = Math.sin(t * 6 + n) * 7; }
        }
        ps[n].setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')'); ps[n].lastChild.setAttribute('transform', 'rotate(' + lean.toFixed(1) + ' 0 ' + z.s * .4 + ')');
        if (over === null) { var hx = x - d * z.s * .5, hy = z.y + 8 * z.h; hs += '<path d="M' + (x - d * z.s * .26 + d * H * 6) + ' ' + (y + 12 * z.h) + 'Q' + (x - d * z.s * .42) + ' ' + (y + 20 * z.h) + ' ' + hx + ' ' + hy + '" stroke="' + K + '" stroke-width="' + 7 * z.h + '" fill="none" stroke-linecap="round"/>' + E(hx, hy, 7 * z.h, 7 * z.h, '#fff', 3 * z.h); }
        if (n === 2) ends[i] = x + d * z.s * .7;
      }
    });
    var y0 = z.y + 8 * z.h, w = (Math.sin(t * 21) * 1.4 + Math.sin(t * 33)) * z.h * (hv[0] + hv[1] ? 2.2 : .5), sag = over !== null ? 30 * z.h : 0, d0 = 'M' + ends[0] + ' ' + (y0 + 10 * z.h) + 'Q' + (cx - z.gap + off) + ' ' + y0 + ' ' + (cx + off) + ' ' + (y0 + w + sag) + 'T' + ends[1] + ' ' + (y0 + 10 * z.h);
    ['.r1', '.r2', '.r3'].forEach(function (c) { $(c).setAttribute('d', d0); }); hands.innerHTML = hs; flag.setAttribute('transform', 'translate(' + (cx + off) + ' ' + (y0 + w + sag) + ') rotate(' + (Math.sin(t * 3) * 4 - (pos * z.step - off) * .5) + ')');
  }
  var over_t = 0;

  /* ── one side of the screen: its own question, lock, reasons ── */
  function usable(q) { var n = L.text(q.q).length; return !q.pic && n <= 132 && q.q.length < 420 && (wide || n + Math.max.apply(null, [q.a].concat((q.w || q.raw.w).map(function (w) { return w[0]; })).map(function (x) { return L.text(x).length; })) < 130); }
  function draw1(o) { // no pictures here: when a topic is nearly all pictures, take the written question that has waited longest
    for (var i = 0, q; i < 25; i++) { q = g.deck.next(o); if (usable(q)) { used[L.text(q.q)] = ++turnN; return q; } }
    var lv = {bronze: 1, silver: 2, gold: 3}[g.level], z = g.rng.shuffle(g.pack.qs.filter(usable)).sort(function (a, b) { return (used[L.text(a.q)] || 0) - (used[L.text(b.q)] || 0) || Math.abs(a.l - lv) - Math.abs(b.l - lv); })[0];
    used[L.text(z.q)] = ++turnN; return {id: 'q' + turnN, q: z.q, a: z.a, x: z.x || '', c: z.c, opts: g.rng.shuffle([{t: z.a, ok: true}].concat(z.w.map(function (w) { return {t: w[0], why: w[1]}; })))};
  }
  var used = {}, turnN = 0;
  sides = [0, 1].map(function (i) {
    var el = g.div('tt-side s' + i, '', wide ? (i ? 616 : 14) : 6, wide ? 270 : i ? 4 : 400, wide ? 570 : 408, wide ? 324 : 236);
    return {i: i, el: el, mode: 'wait', lock: 0, tries: 0, row: 0, out: [], q: null, clean: true};
  });
  function fresh(s) { s.q = draw1({}); s.tries = 0; s.out = []; s.clean = true; ask(s); }
  function same(s) { // the same idea again: new numbers when a maker exists, or the same question without the choice that was wrong
    if (/^g/.test(s.q.id)) { for (var i = 0, n; i < 12; i++) { n = g.deck.next({cat: s.q.c}); if (/^g/.test(n.id) && usable(n)) { s.q = n; s.out = []; break; } } }
    ask(s);
  }
  function key(s, k) { return '<i>' + KEYS[s.i][k] + '</i>'; }
  function stars(i) { for (var h = '', k = 0; k < NEED; k++) h += '<svg viewBox="0 0 24 24" class="' + (k < wins[i] ? 'on' : '') + '"><path d="M12 2l3 6.6 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21.2l1.4-7L2 9.4l7-.8z"/></svg>'; return h; }
  function shell(s, tip, body) { s.el.classList.remove('tight'); s.el.innerHTML = '<div class="tt-h"><b>' + T[s.i].name + '</b><span class="tt-st">' + stars(s.i) + '</span><em>' + tip + '</em></div>' + body; fitIn(s.el); }
  function fitIn(el) {
    var q = el.querySelector('.tt-q,.tt-w'), o = el.querySelector('.tt-o'), ask = q.classList.contains('tt-q'), f = wide ? (ask ? 26 : 21) : ask ? 20 : 16.5, lo = wide ? 17 : 14.5, r = document.createRange(); r.selectNodeContents(q);
    function big() { return el.scrollHeight > el.clientHeight + 1 || r.getBoundingClientRect().height > q.getBoundingClientRect().height - 8 * (g.scale || 1); }
    for (q.style.fontSize = f + 'px'; big() && f > lo;) q.style.fontSize = (f -= .5) + 'px'; for (f = wide ? 20 : 17; o && big() && f > 14;) o.style.fontSize = (f -= .5) + 'px';
    if (big() && !el.classList.contains('tight')) { el.classList.add('tight'); if (o) o.style.fontSize = ''; fitIn(el); }
  }
  function ask(s) {
    s.mode = 'ask'; s.lock = LOCK;
    shell(s, 'Talk first<span class="tt-bar"><i></i></span>', '<p class="tt-q"><span>' + s.q.q + '</span></p><div class="tt-o is-lock">' + s.q.opts.map(function (o, k) { return '<button type="button" data-k="' + k + '" disabled' + (s.out.indexOf(k) >= 0 ? ' class="out"' : '') + '>' + key(s, k) + '<span>' + o.t + '</span></button>'; }).join('') + '</div>');
  }
  function unlock(s) {
    s.lock = 0; if (s.mode === 'ask') { var o = s.el.querySelector('.tt-o'); o.classList.remove('is-lock'); o.querySelectorAll('button').forEach(function (b, k) { b.disabled = s.out.indexOf(k) >= 0; }); s.el.querySelector('em').innerHTML = 'Agree, then choose'; g.sfx('tick'); }
    else { var b = s.el.querySelector('.tt-go'); if (b) b.disabled = false; }
  }
  function choose(s, k) {
    if (busy || g.paused || s.mode !== 'ask' || s.lock > 0 || !s.q.opts[k] || s.out.indexOf(k) >= 0) return; var o = s.q.opts[k], bs = s.el.querySelectorAll('.tt-o button');
    bs.forEach(function (b) { b.disabled = true; });
    if (o.ok) {
      s.mode = 'yes'; s.row = 0; bs[k].classList.add('ok'); if (s.clean) note(s, true); g.sfx('ok'); s.el.querySelector('em').innerHTML = 'Heave!';
      var my = round; heave(s.i); if (!busy) g.wait(500).then(function () { if (my !== round || busy) return; shell(s, 'Heave!', '<div class="tt-w yes"><b class="big">' + s.q.a + '</b><p>' + s.q.x + '</p></div>'); return g.wait(2300); }).then(function () { if (my === round && !busy) fresh(s); });
      return;
    }
    if (s.clean) note(s, false); s.clean = false; s.tries++; s.row++; s.out.push(k); g.sfx('no'); s.mode = 'why'; s.lock = 1.5; hv[1 - s.i] = Math.max(hv[1 - s.i], .5); slip(s.i);
    var teach = s.row >= 3 || s.tries >= 3; s.teach = teach; if (teach) { s.lock = 4; s.row = 0; }
    shell(s, teach ? 'Time to think together' : 'Not yet', teach ? '<div class="tt-w teach"><p>' + s.q.q + '</p><b class="big">' + s.q.a + '</b><p>' + (s.q.x || '') + '</p><p class="q">Say the reason to each other in your own words.</p></div>' + go('We can explain it') : '<div class="tt-w no"><p class="s">' + s.q.q + '</p><b class="x">' + o.t + '</b><p>' + (o.why || 'Look at the question again.') + '</p></div>' + go('Try this idea again'));
    function go(x) { return '<button type="button" class="tt-go" disabled>' + key(s, 0) + '<span>' + x + '</span></button>'; }
  }
  function note(s, ok) { g.log({ok: ok, q: s.q.q, a: s.q.a, why: s.q.x, skill: s.q.c}); }
  function onward(s) { if (busy || g.paused || s.mode !== 'why' || s.lock > 0) return; g.sfx('pop'); if (s.teach) { s.teach = false; fresh(s); } else same(s); }
  function slip(i) { var x = cx + (i ? 1 : -1) * z.gap + off; for (var n = 0; n < 4 && !g.still; n++) puff(x + (n - 1.5) * 24 * z.h, floor); }
  function puff(x, y) { var c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', 9 * z.h); c.setAttribute('class', 'tt-puff'); splash.appendChild(c); g.wait(700).then(function () { c.remove(); }); }

  /* ── the rope ── */
  function heave(i) {
    pos += i ? 1 : -1; pulls++; hv[i] = 1; slip(1 - i); g.sfx('whoosh'); if (!face || !i) g.float(cx + (i ? 1 : -1) * z.gap * 1.3 + off, z.y - z.s * .5, 'Heave!', T[i].col.ink);
    if (pulls === 12 || pulls === 16 || pulls === 20) { reach = Math.max(1, reach - 1); drawPosts(); g.say('The posts move in. One good pull could win it!'); }
    if (Math.abs(pos) >= reach) return win(pos > 0 ? 1 : 0);
    cast(0); cast(1);
  }
  function win(i) {
    busy = true; wins[i]++; T[i].score = wins[i]; over = i; over_t = t + .35; lastMood = ['', ''];
    g.wait(350).then(function () { cast(0); cast(1); g.sfx('bump'); mud(); g.ok(cx + (i ? 1 : -1) * z.gap * 1.3, z.y - 30 * z.h); });
    sides.forEach(function (s) { s.mode = 'wait'; shell(s, s.i === i ? 'You did it!' : 'Splash!', '<div class="tt-w ' + (s.i === i ? 'yes' : '') + '"><b class="big">' + (s.i === i ? 'The rope is yours.' : 'Mud bath!') + '</b><p>' + (s.i === i ? 'Tell the other team one reason you were sure of.' : 'Shake it off. Which question was hardest? Talk about it.') + '</p></div>'); });
    var last = wins[i] >= NEED; g.say(T[i].name + ' wins pull ' + round + '!');
    g.wait(2600).then(function () { return g.feedback({ok: true, title: T[i].name + (last ? ' wins the match!' : ' wins this pull.'), why: T[0].name + ': ' + wins[0] + '. ' + T[1].name + ': ' + wins[1] + '. ' + (last ? '' : 'First to win ' + NEED + '.'), next: last ? 'See how it went' : 'Next pull'}); }).then(function () {
      if (last) return g.end({line: 'Pulls won: ' + wins[0] + ' and ' + wins[1] + '. Now read the questions below together. Both teams can use them next time.'});
      round++; pos = 0; pulls = 0; reach = REACH; over = null; hv = [0, 0]; lastMood = ['', '']; busy = false; splash.innerHTML = ''; begin();
    });
  }
  function mud() { for (var s = '', r = L.rng('mud' + round), n = 0; n < 16; n++) { var a = r() * Math.PI, d = (40 + r() * 80) * z.h; s += '<circle class="tt-drop" cx="' + cx + '" cy="' + floor + '" r="' + (4 + r() * 8) * z.h + '" style="--x:' + (Math.cos(a) * d * 1.7).toFixed(0) + 'px;--y:-' + (Math.sin(a) * d + 20 * z.h).toFixed(0) + 'px"/>'; } splash.innerHTML = s; }
  function begin() { drawPosts(); cast(0); cast(1); g.hud('<span class="llg-pill">Pull ' + round + ' of 3</span>'); g.say(wide ? 'Both teams play now. Talk, agree, then choose.' : 'Phone flat between you. Talk, then choose.'); sides.forEach(fresh); }

  /* a phone: the far team reads from the other side of the table, or turns its half back */
  if (!wide) { var tb = g.div('tt-turnw', '<button type="button" class="llg-key tt-turn" aria-label="Turn the top half round">' + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9a8 8 0 0 1 14-3l2 2M20 3v5h-5M20 15a8 8 0 0 1-14 3l-2-2M4 21v-5h5"/></svg></button>', 370, 350, 44, 44); g.on(tb, 'click', function () { face = !face; turn(); }); }
  function turn() { sides[1].el.classList.toggle('is-far', face); } turn();

  sides.forEach(function (s) { g.on(s.el, 'click', function (e) { var b = e.target.closest('button'); if (!b) return; if (b.dataset.k) choose(s, +b.dataset.k); else onward(s); }); });
  g.key = function (k) { k = k.toUpperCase(); KEYS.forEach(function (ks, i) { var n = ks.indexOf(k); if (n < 0 || k.length !== 1) return; var s = sides[i]; if (s.mode === 'ask') choose(s, n); else if (n === 0) onward(s); }); };
  g.loop(function (dt) {
    place(dt); if (busy) return;
    sides.forEach(function (s) { if (s.lock > 0) { s.lock -= dt; var b = s.el.querySelector('.tt-bar i'); if (b) b.style.width = Math.max(0, 100 - s.lock / LOCK * 100) + '%'; if (s.lock <= 0) unlock(s); } });
  });
  var bt = 0;
  g.bot = function (wrong) {
    if (busy) return false; var s = sides[wrong ? 0 : (bt++ % 3 ? 1 : 0)]; if (s.mode === 'yes' || s.mode === 'wait') return false; if (s.lock > 0) unlock(s);
    if (s.mode === 'why') onward(s); else choose(s, s.q.opts.findIndex(function (o, k) { return !!o.ok === !wrong && s.out.indexOf(k) < 0; })); return true;
  };
  begin(); place(.001);
}

document.head.appendChild(L.h('style', '', '.tt-side{display:flex;flex-direction:column;gap:9px}.tt-side.is-far{transform:rotate(180deg)}.tt-h{display:flex;align-items:center;gap:10px;flex:none;font-size:20px}.tt-h b{font:700 23px/1 Fraunces,serif}.tt-st{display:flex;flex:1}.tt-st svg{width:26px;fill:#fff;stroke:#1F2A2E;stroke-width:1.8;stroke-linejoin:round}.tt-st .on{fill:#FBD34D}.tt-h em{display:flex;align-items:center;gap:9px;padding:3px 13px;border:2.5px solid #1F2A2E;border-radius:99px;background:#fff;font-style:normal;font-weight:700;font-size:18px}.tt-bar{width:90px;height:11px;border:2px solid #1F2A2E;border-radius:9px;background:#fff;overflow:hidden}.tt-bar i{display:block;height:100%;background:#4FA86A}' +
  '.llg .tt-q{flex:1;display:grid;place-content:center;min-height:0;padding:8px 18px;border:3px solid #1F2A2E;border-radius:20px;background:#fff;font:700 26px/1.24 Fraunces,Georgia,serif;text-align:center;text-wrap:balance}.tt-o{display:grid;grid-template-columns:1fr 1fr;gap:10px;flex:none;font-size:20px}.tt-side button{display:flex;align-items:center;gap:10px;min-height:68px;padding:6px 12px;border:3px solid #1F2A2E;border-radius:17px;background:#fff;font-size:inherit!important;font-weight:700!important;line-height:1.16!important;text-align:left;cursor:pointer;box-shadow:0 4px 0 #1F2A2E;transition:opacity .2s,transform .1s}.tt-side button>i{display:grid;place-items:center;flex:none;width:34px;height:34px;border:2.5px solid #1F2A2E;border-radius:9px;background:#FBE27D;font-style:normal;font-size:19px}.tt-side button:not(:disabled):hover{transform:translateY(-2px)}.tt-o.is-lock button{background:rgba(255,255,255,.62);box-shadow:none;cursor:default}.tt-o.is-lock button>i{background:#fff}.tt-o button.out,.tt-o.is-lock button.out{opacity:.38;text-decoration:line-through;box-shadow:none;cursor:default}.tt-o button.ok{background:#ADDCB9}.tight{gap:6px}.llg .tight .tt-q,.tight .tt-w{padding:2px 12px}.tight .tt-o{gap:7px}.tight .tt-o button{min-height:48px;padding:3px 10px}' +
  '.tt-w{flex:1;display:grid;align-content:center;justify-items:center;gap:9px;min-height:0;padding:12px 24px;border:3px solid #1F2A2E;border-radius:20px;background:#FFF9E3;text-align:center;font-size:21px;line-height:1.3}.tt-w.yes{background:#E9F8ED}.tt-w.teach{font-size:19.5px;gap:7px}.tt-w .big{font:700 28px/1.15 Fraunces,serif}.tt-w .x{padding:4px 16px;border-radius:12px;background:#F6AC80;font-size:22px}.llg .tt-w .s{font-family:Fraunces,serif;font-weight:700;font-size:.95em}.tt-w .q{color:#0B6B66;font-weight:700}.tt-side .tt-go{flex:none;align-self:center;min-height:54px;padding:6px 24px;background:#1F2A2E;color:#fff;font-size:20px!important}.tt-side .tt-go>i{color:#1F2A2E}.tt-go:disabled{opacity:.4}' +
  '.tt-fan{animation:ttFan 1.6s ease-in-out infinite}@keyframes ttFan{50%{transform:translateY(-7px)}}.tt-bub{animation:ttBub 2.6s ease-in-out infinite;transform-box:fill-box;transform-origin:center}@keyframes ttBub{50%{transform:scale(1.02,1.4)}}.tt-puff{fill:#FFF6D2;stroke:#1F2A2E;stroke-width:2;animation:ttPuff .7s ease-out forwards;transform-box:fill-box;transform-origin:center}@keyframes ttPuff{to{transform:translateY(-26px) scale(1.7);opacity:0}}.tt-drop{fill:#9A6237;stroke:#1F2A2E;stroke-width:2;animation:ttDrop 1s cubic-bezier(.2,.8,.5,1) both}@keyframes ttDrop{0%{transform:none}55%{transform:translate(var(--x),var(--y));opacity:1}to{transform:translate(calc(var(--x)*1.25),30px);opacity:0}}.tt-turn{width:44px;min-height:44px!important;padding:8px!important;border-radius:50%!important}.tt-turn svg{width:24px}' +
  '@container (max-width:640px){.tt-side{gap:6px}.tt-h{font-size:15px}.tt-h b{font-size:17px}.tt-h em{padding:1px 10px;font-size:15px}.tt-st svg{width:19px}.tt-bar{width:60px;height:9px}.llg .tt-q{padding:4px 10px;border-radius:15px;border-width:2.5px}.tt-o{gap:7px 6px}.tt-side button{min-height:52px;padding:3px 8px;gap:7px;border-width:2.5px;border-radius:13px;box-shadow:0 3px 0 #1F2A2E}.tt-side button>i{width:25px;height:25px;font-size:15px;border-width:2px}.tt-w{padding:6px 12px;font-size:16.5px;gap:5px}.tt-w.teach{font-size:15px;gap:3px;line-height:1.2}.tt-w .big{font-size:20px}.tt-w .x{font-size:17px}.tt-side .tt-go{min-height:44px;font-size:16.5px!important}}'));

L.game({
  id: 'tug-team', name: 'Tug Team', grades: '6 to 10', time: '10 min', tone: 'orange', packs: true, players: {min: 2, max: 2, start: 2},
  goal: 'Two teams, one rope, one very muddy pit. Every right answer is a heave.',
  how: ['Both teams play at the same time, each with its own question.', 'Talk first. The buttons wake up after 5 seconds.', 'Pull the flag past your post. Win two pulls to win.'],
  levels: {bronze: 'Remember it', silver: 'Use it', gold: 'Think hard'}, keys: 'Left team: A S D F. Right team: H J K L.', action: true,
  sky: '#7CC4EA', start: start,
  cover: function (L) {
    var c = function (n, x, y, s, r, o) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + r + ' ' + s / 2 + ' ' + s + ')">' + put(L.creature(n, o), 0, 0, s) + '</g>'; }, s = '', cols = ['#F0719F', '#FBE27D', '#5FB3E4', '#ADDCB9', '#F6AC80', '#CDB6F1'];
    for (var i = 0; i < 12; i++) { var u = i / 11, x = 14 + i * 43, y = 34 + 4 * 34 * u * (1 - u); s += '<path d="M' + (x - 15) + ' ' + y + 'h30l-15 32z" fill="' + cols[i % 6] + '" stroke="' + K + '" stroke-width="3.5" stroke-linejoin="round"/>'; }
    return '<svg viewBox="0 0 500 460" preserveAspectRatio="xMidYMid slice"><rect width="500" height="460" fill="#8FD0EE"/><circle cx="250" cy="142" r="40" fill="#FBE27D" stroke="' + K + '" stroke-width="4"/><path d="M-10 34q260 72 520 0" fill="none" stroke="' + K + '" stroke-width="4"/>' + s + P('M-10 238q90-70 210-34t160-16 160 20v260H-10z', '#9BD3B4', 4) + P('M-10 296q130-26 260-6t260-8v190H-10z', '#5FB57C', 4) + P('M150 366c-6-30 54-34 84-30 30-10 90-10 98 14 38 4 30 44-14 46-24 22-96 20-116 2-34 4-58-10-52-32z', '#9A6237', 4) + E(226, 372, 13, 8, '#B87E4F', 3) + E(286, 386, 16, 9, '#B87E4F', 3) +
      c('cv1', 18, 160, 158, -13, {tone: 'pink', mood: 'cross', body: 'blob', top: 'horns', eyes: 2}) + c('cv3', 324, 160, 158, 13, {tone: 'blue', mood: 'glad', body: 'cloud', top: 'leaf', eyes: 2}) + c('cv2', -76, 172, 130, -13, {tone: 'orange', mood: 'happy', body: 'bean', top: 'tuft', eyes: 2}) + c('cv4', 446, 172, 130, 13, {tone: 'teal', mood: 'cross', body: 'drop', top: 'none', eyes: 3}) +
      '<path d="M-20 276Q250 258 520 276" fill="none" stroke="' + K + '" stroke-width="20"/><path d="M-20 276Q250 258 520 276" fill="none" stroke="#F1CF93" stroke-width="11"/><path d="M-20 276Q250 258 520 276" fill="none" stroke="#A4703A" stroke-width="10" stroke-dasharray="3 15"/>' + [64, 164, 336, 436].map(function (x) { return E(x, 269, 13, 13, '#fff', 4); }).join('') + P('M250 270l-28 16 28 66 28-66z', '#F0719F', 4) + P('M237 254h26v26h-26z', '#FBE27D', 4) + '</svg>';
  }
});
})();
