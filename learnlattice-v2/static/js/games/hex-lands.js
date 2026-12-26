/* Hex Lands: a class game for 2 to 4 teams, any topic. Answer to win land; only JOINED land scores, so where you choose matters.
   A wrong answer opens the hex to a steal, so every team has a reason to work out every question. Land that does not count yet
   is asleep, touching land grows a bridge, and Undo puts back a wrong tap. */
(function () {
'use strict';
var L = window.LLG, INK = '#1F2A2E', ROWS = [4, 5, 4, 5, 4], S4 = 'stroke="' + INK + '" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"',
  BODY = ['blob', 'box', 'tall', 'drop', 'cloud', 'ghost', 'bean', 'star'], TOP = ['none', 'horns', 'antennae', 'leaf', 'cat', 'bunny', 'tuft', 'crown'], STAR = 'M12 2l3 6.6 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21.2l1.4-7L2 9.4l7-.8z';

/* ── things that live in the sea. Each is drawn round its own 0, 0 ── */
function at(x, y, k, s, cls, st) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')">' + (cls ? '<g class="' + cls + '"' + (st ? ' style="' + st + '"' : '') + '>' + s + '</g>' : s) + '</g>'; }
function P(d, f, x) { return '<path d="' + d + '" fill="' + (f || 'none') + '"' + (x ? ' ' + x : '') + '/>'; }
function palm(x, y, k) { return at(x, y, k, P('M-5 4Q4-30-2-62l9-2Q14-30 7 4z', '#C98F4E') + P('M2-62Q-22-86-46-66-24-70 2-62M2-62Q-26-66-36-40-20-58 2-62M2-62Q26-88 50-66 28-70 2-62M2-62Q30-66 38-38 24-58 2-62', '#6DB08A') + '<circle cx="-2" cy="-56" r="5" fill="#A4460A"/><circle cx="8" cy="-55" r="5" fill="#A4460A"/>'); }
var ART = {
  isle: function (top) { return '<g ' + S4 + '>' + P('M-104 12Q-108-20-52-26 0-46 54-26 108-20 104 12 60 42 0 38-62 42-104 12z', '#D8F2F4', 'stroke="none" transform="scale(1.16 1.3)"') + P('M-100 8Q-100-20-50-24 0-42 52-24 100-20 100 8 60 34 0 32-62 34-100 8z', '#F9DFA6') + P('M-70-2Q-66-24-30-26 4-38 36-26 70-22 70-2 36 14 0 12-40 14-70-2z', '#9CD08F') + top + '</g>'; },
  light: P('M-20-8L-13-104H13L20-8z', '#fff') + P('M-18.5-32L-16-62H16L18.5-32zM-14.5-84L-13-104H13L14.5-84z', '#F3706A') + P('M-20-104H20V-112H-20zM-12-112V-134H12V-112zM-16-134L0-152 16-134z', '#34506B') + '<path class="hxl-beam" d="M0-123L-150-164V-92zM0-123L150-164V-92z" fill="#FFF6B8" stroke="none" opacity=".75"/><circle cy="-123" r="7" fill="#FBE27D"/>',
  volcano: P('M-52 0L-18-86H18L56 0z', '#B98A6A') + P('M-18-86q9 12 18 2t18-2l8 22q-10 14-20 0t-18 4-14-6z', '#F3706A') + '<g fill="#fff" class="hxl-puff"><circle cx="0" cy="-104" r="13"/><circle cx="16" cy="-124" r="17"/><circle cx="-6" cy="-138" r="12"/></g>',
  hut: P('M-28 0V-34H28V0z', '#D9B992') + P('M-42-32L0-72 42-32z', '#F6AC80') + P('M-9 0V-22H9V0z', '#7A4A17'),
  boat: '<g ' + S4 + '>' + P('M0 0V-92') + P('M6-90Q58-52 56-14H6z', '#fff') + P('M6-62Q40-46 50-34H6z', '#F0719F', 'stroke="none" opacity=".9"') + P('M-6-78Q-36-46-36-14H-6z', '#FBE27D') + P('M-58 0H66Q58 32 34 34H-32Q-52 30-58 0z', '#C46A5A') + P('M-50 14H60', 'none', 'stroke="#fff" stroke-width="5"') + '</g>',
  whale: '<g ' + S4 + '>' + P('M66 8Q90-4 88-34q18 4 22 20 12-14 28-12-2 30-40 44z', '#7FA6D9') + P('M-84 14Q-86-44-20-46 46-46 84 16 40 22-84 14z', '#7FA6D9') + P('M-84 12Q-40 0 10 16', 'none', 'stroke="#E4F0FB" stroke-width="9"') + '<circle cx="-52" cy="-12" r="5" fill="' + INK + '" stroke="none"/></g><g class="hxl-spout" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"><path d="M-26-54v-26M-26-80q-4-18-22-16M-26-80q4-18 22-16"/></g><path d="M-104 16q16-12 32 0t32 0 32 0 32 0 32 0 32 0" fill="none" stroke="#E9F8FB" stroke-width="7" stroke-linecap="round"/>',
  turtle: '<g ' + S4 + '>' + P('M-34-14Q-56-34-60-18-54-2-34-4zM26-18Q44-40 52-26 48-6 28-6zM-30 14Q-48 32-34 34-22 32-18 20zM18 20Q30 36 38 28 38 16 28 12z', '#ADDCB9') + '<circle cx="54" cy="4" r="13" fill="#ADDCB9"/>' + P('M-42 4Q-40-30 0-30T42 4Q36 28 0 28T-42 4z', '#6DB08A') + P('M-16-10L0-20 16-10V8L0 16-16 8z', '#ADDCB9') + '<circle cx="58" cy="0" r="2.5" fill="' + INK + '"/></g>',
  octo: '<g ' + S4 + '>' + P('M-34 20Q-62 22-58-4M-18 24Q-34 46-52 36M34 20Q62 22 58-4M18 24Q34 46 52 36', 'none', 'stroke-width="17"') + P('M-34 20Q-62 22-58-4M-18 24Q-34 46-52 36M34 20Q62 22 58-4M18 24Q34 46 52 36', 'none', 'stroke="#F6AC80" stroke-width="9"') + P('M-36 22Q-44-46 0-48T36 22Q0 36-36 22z', '#F6AC80') + '<circle cx="-13" cy="-10" r="8" fill="#fff"/><circle cx="13" cy="-10" r="8" fill="#fff"/><circle cx="-11" cy="-9" r="3.5" fill="' + INK + '"/><circle cx="15" cy="-9" r="3.5" fill="' + INK + '"/>' + P('M-8 6q8 8 16 0') + '</g>',
  gull: '<path d="M-24-6Q-12-20 0-2 12-20 24-6" fill="none" ' + S4 + '/>',
  cloud: '<path d="M-70 26c-26 0-30-34-2-36 2-30 44-34 54-10 24-18 54 0 48 24 26-4 34 22 10 22z" fill="#fff" ' + S4 + '/>'
};
function fish(c) { return '<g ' + S4 + ' stroke-width="3">' + P('M14 0L30-11 28 11z', c) + P('M-22 0Q-6-17 16 0-6 17-22 0z', c) + '<circle cx="-11" cy="-3" r="2.2" fill="' + INK + '" stroke="none"/></g>'; }

/* a pair of coordinates, or a fraction and the full stop after it, never breaks over two lines */
function nb(s) { return String(s).replace(/\(([^()<>]{1,7}), ([^()<>]{1,7})\)/g, '($1,&nbsp;$2)').replace(/(<span class="llg-fr">.*?<\/span><\/span>|<span style="display:inline-flex.*?\)<\/span><\/span>)((?:<(em|i) class="llg-v">[^<]*<\/\3>)?[.,?!;:]?)/g, function (m, a, b) { return b ? '<span style="white-space:nowrap">' + m + '</span>' : m; }); }
function start(g) {
  var W = g.W, H = g.H, wide = g.wide, R = wide ? 66 : 47, dx = R * 1.732, step = R * 1.5 + (wide ? 2 : 1), x0 = W / 2 - 2 * dx, y0 = wide ? 86 : 54, cells = [], turn = 0, busy = false, taken = 0, T = g.teams, N = T.length, cats = g.pack.cats, hist = [], best = [], sure = 0, i;
  ROWS.forEach(function (n, r) { for (var i = 0; i < n; i++) cells.push({r: r, i: i, x: x0 + (n === 4 ? dx / 2 : 0) + i * dx, y: y0 + r * step, own: -1}); });
  g.rng.shuffle(cells).forEach(function (c, k) { c.cat = cats[k % cats.length]; c.gold = k < 3; });
  T.forEach(function (t) { t.face = function (m) { return L.creature('team' + t.n, {tone: t.tone, body: BODY[t.n * 3 % 8], top: TOP[1 + t.n % 7], eyes: t.n % 3 + 1, mood: m}); }; });
  var tone = ['yellow', 'teal', 'orange', 'indigo', 'green'];
  function hex(c, k) { for (var p = [], i = 0; i < 6; i++) { var a = Math.PI / 3 * i + Math.PI / 6; p.push((c.x + Math.cos(a) * (R - k)).toFixed(1) + ',' + (c.y + Math.sin(a) * (R - k)).toFixed(1)); } return p.join(' '); }
  function near(a, b) { return a !== b && Math.hypot(a.x - b.x, a.y - b.y) < dx * 1.15; }
  function around(c, t) { return cells.filter(function (d) { return d.own === t && near(c, d); }); }
  /* every joined piece of a team's land; a star hex counts as 2 */
  function pieces(t) {
    var seen = [], out = []; cells.forEach(function (c) { if (c.own !== t || seen.indexOf(c) >= 0) return; var q = [c], p = {n: 0, has: []}; seen.push(c); while (q.length) { var z = q.pop(); p.n += z.gold ? 2 : 1; p.has.push(z); around(z, t).forEach(function (d) { if (seen.indexOf(d) < 0) { seen.push(d); q.push(d); } }); } out.push(p); }); return out;
  }

  /* ── the sea ── */
  function far() {
    var s = '', k, wv = 'fill="none" stroke="#E9F8FB" stroke-width="4" stroke-linecap="round" opacity=".75"';
    for (k = 0; k < 90; k++) { var x = -580 + k * 397 % (W + 1160), y = -560 + k * 211 % (H + 1120); s += '<path d="M' + x + ' ' + y + 'q9-9 18 0t18 0' + (k % 3 ? '' : ' 18 0') + '" ' + wv + '/>'; }
    var I = ART.isle, a = '<rect x="-900" y="-900" width="' + (W + 1800) + '" height="' + (H + 1800) + '" fill="#83CCE1"/><path d="M-900-900H' + (W + 900) + 'V-330Q' + W / 2 + '-180-900-360zM-900 ' + (H + 340) + 'Q' + W / 2 + ' ' + (H + 200) + ' ' + (W + 900) + ' ' + (H + 360) + 'V' + (H + 900) + 'H-900z" fill="#5FB4D3"/><ellipse cx="' + W / 2 + '" cy="' + (y0 + 2 * step) + '" rx="' + (wide ? 392 : 330) + '" ry="' + (wide ? 338 : 260) + '" fill="#A9E2EA"/>' + s;
    if (wide) a += at(120, 522, .95, I(at(-22, 0, .82, ART.light) + palm(42, 2, .7))) + at(1072, 470, .8, I(at(28, -2, .75, ART.hut) + palm(-30, 0, .95))) + at(262, 440, .42, ART.whale, 'hxl-swim') + at(945, 446, .5, ART.octo, 'hxl-swim', 'animation-delay:-2s') + at(268, 556, .5, ART.turtle, 'hxl-swim', 'animation-delay:-4s');
    else a += at(28, 600, .5, I(at(-10, 0, .8, ART.light))) + at(392, 610, .5, I(palm(0, 0, .9)));
    a += at(-190, 170, 1.35, I(ART.volcano)) + at(-330, 480, 1.2, I(at(-26, 0, 1, ART.hut) + palm(42, 2, .9))) + at(-130, 470, .8, ART.whale, 'hxl-swim') + at(W + 200, 150, 1.3, I(palm(-34, 0, 1) + palm(28, 4, .8))) + at(W + 330, 440, 1.3, I(ART.volcano)) + at(W + 120, 330, .8, ART.boat, 'hxl-swim') +
      at(W * .2, -190, 1.2, I(at(0, 0, 1, ART.hut) + palm(-46, 2, .8))) + at(W * .8, -230, 1, ART.whale, 'hxl-swim') + at(W * .25, H + 180, 1.1, ART.octo, 'hxl-swim') + at(W * .75, H + 190, 1.1, I(palm(-20, 0, 1) + palm(34, 2, .8)));
    a += '<g class="hxl-sail">' + at(0, wide ? 588 : H - 6, wide ? .55 : .4, ART.boat, 'hxl-swim') + '</g>';
    [[290, 330, '#F6AC80'], [930, 60, '#FBE27D'], [915, 545, '#F5B8D3'], [-60, 330, '#FBE27D'], [W + 60, 540, '#F6AC80']].forEach(function (f, i) { if (wide || i > 2) a += at(f[0], f[1], .85, fish(f[2]), 'hxl-jump', 'animation-delay:-' + i * 1.7 + 's'); });
    return a;
  }
  function sky() { return [[-30, wide ? 6 : -34, 1], [W + 20, wide ? -4 : -40, 1.1], [-420, 60, 1.5], [W + 420, 40, 1.5], [W / 2, -300, 1.6]].map(function (c, i) { return at(c[0] + 14, c[1] + 40, c[2], P('M-70 26c-26 0-30-34-2-36 2-30 44-34 54-10 24-18 54 0 48 24 26-4 34 22 10 22z', INK, 'opacity=".12"'), 'hxl-cloud', 'animation-delay:-' + i * 7 + 's') + at(c[0], c[1], c[2], ART.cloud, 'hxl-cloud', 'animation-delay:-' + i * 7 + 's'); }).join('') + (wide ? [[300, 28], [336, 46], [884, 580]] : [[60, 16], [360, 20]]).map(function (b, i) { return at(b[0], b[1], .6, ART.gull, 'hxl-gull', 'animation-delay:-' + i * .8 + 's'); }).join(''); }
  g.svg(far()); var bow = g.svg('<g class="hxl-bow" fill="none" stroke-width="' + (wide ? 16 : 10) + '">' + ['#F3706A', '#F6AC80', '#FBE27D', '#8FCB9F', '#A6CBEE', '#CDB6F1'].map(function (c, i) { var r = (wide ? 520 : 200) - i * (wide ? 16 : 10); return '<path pathLength="100" d="M' + (W / 2 - r) + ' ' + (H + 20) + 'A' + r + ' ' + r * (wide ? 1.06 : 2.6) + ' 0 0 1 ' + (W / 2 + r) + ' ' + (H + 20) + '" stroke="' + c + '"/>'; }).join('') + '</g>');
  var sv = g.svg('<g class="map"></g><g class="fx"></g>'), map = sv.querySelector('.map'), fx = sv.querySelector('.fx'), air = g.svg(sky(), 'hxl-air');

  /* ── the name of the part, as big as its hex allows ── */
  var pen = document.createElement('canvas').getContext('2d');
  function fitName(name) {
    var w = name.split(' '), out = null, n = w.length, m, k;
    pen.font = '700 20px "Atkinson Hyperlegible",sans-serif';
    for (m = 0; m < 1 << (n - 1); m++) { var ls = [w[0]]; for (k = 1; k < n; k++) if (m >> (k - 1) & 1) ls.push(w[k]); else ls[ls.length - 1] += ' ' + w[k]; if (ls.length > 3) continue; var big = Math.max.apply(null, ls.map(function (l) { return pen.measureText(l).width / 20; })), f = Math.min(wide ? 22 : 16, (dx - (wide ? 14 : 8)) / big, R * 1.02 / (ls.length * 1.08)); if (!out || f > out.f + .3) out = {f: f, l: ls}; }
    return out;
  }
  function names() { cats.forEach(function (c) { c._hx = fitName(c.name); }); } names();
  function word(c) { var o = c.cat._hx, h = o.f * 1.08, y = c.y + (c.gold ? R * .16 : 0) - (o.l.length - 1) * h / 2 + o.f * .35; return '<text text-anchor="middle" font-size="' + o.f.toFixed(1) + '" font-weight="700" fill="' + INK + '">' + o.l.map(function (l, i) { return '<tspan x="' + c.x.toFixed(1) + '" y="' + (y + i * h).toFixed(1) + '">' + L.esc(l) + '</tspan>'; }).join('') + '</text>'; }
  function star(c) { var k = R / 47; return '<g transform="translate(' + (c.x - 12 * k) + ' ' + (c.y - R * .94) + ') scale(' + k + ')"><path d="' + STAR + '" fill="#FBD34D" stroke="' + INK + '" stroke-width="1.9" stroke-linejoin="round"/><text x="12" y="16.5" font-size="10" font-weight="700" text-anchor="middle" fill="' + INK + '">2</text></g>'; }

  var pw = 236, side = T.map(function (t, i) { return wide ? g.div('hxl-team', '', i % 2 ? 946 : 18, i > 1 ? 206 : 34, pw) : g.div('hxl-team', '', 8 + i * 404 / N, 440, 404 / N - 6); });
  var bar = g.div('hxl-bar', '', wide ? 932 : 8, wide ? 536 : 584, wide ? 256 : 404);

  function draw(fresh) {
    var o1 = '', o2 = '', o3 = '', o4 = '', o5 = '', count = T.map(function (t, i) { var p = pieces(i), m = p.reduce(function (a, x) { return Math.max(a, x.n); }, 0); t.score = m; t.on = []; p.forEach(function (x) { if (x.n === m) t.on = t.on.concat(x.has); }); return m; });
    cells.forEach(function (c, k) {
      var free = c.own === -1, lost = c.own === -2, tn = L.tones[tone[cats.indexOf(c.cat)]], cls = c === fresh ? ' new' : '';
      if (lost) { o1 += '<g class="hxl-lost"><polygon points="' + hex(c, 5) + '" fill="#5FA9CC" stroke="#E9F8FB" stroke-width="4" stroke-dasharray="11 9" stroke-linejoin="round"/>' + at(c.x, c.y + R * .42, R / 95, fish('#F6AC80'), 'hxl-swim') + '<g stroke="#E4F0FB" stroke-width="4" stroke-linecap="round" class="hxl-rain"><path d="M' + (c.x - 16) + ' ' + (c.y - 2) + 'l-4 11M' + c.x + ' ' + (c.y + 2) + 'l-4 11M' + (c.x + 16) + ' ' + (c.y - 2) + 'l-4 11"/></g>' + at(c.x + 6, c.y - R * .3, R / 115, ART.cloud.replace('#fff', '#C9D6E2')) + '</g>'; return; }
      o1 += '<polygon class="hxl-foam" points="' + hex(c, -5) + '" fill="#E9F8FB"/><polygon points="' + hex({x: c.x, y: c.y + 6}, 4) + '" fill="' + INK + '"/>';
      if (free) { var join = !busy && around(c, turn).length; o2 += '<g class="hxl free" data-k="' + k + '" role="button" tabindex="0" aria-label="' + L.esc(c.cat.name) + (c.gold ? ', counts double' : '') + (join ? ', joins your land' : '') + '"><polygon class="f" points="' + hex(c, 4) + '" fill="' + tn.wash + '" stroke="' + INK + '" stroke-width="3.5" stroke-linejoin="round"/>' + (join ? '<polygon class="hxl-join" points="' + hex(c, 9) + '" fill="none" stroke="' + T[turn].col.ink + '" stroke-width="5" stroke-dasharray="10 7" stroke-linejoin="round"/>' : '') + word(c) + (c.gold ? star(c) : '') + '</g>'; return; }
      var t = T[c.own], up = t.on.indexOf(c) >= 0, s = R * 1.12, org = 'style="transform-origin:' + c.x.toFixed(0) + 'px ' + c.y.toFixed(0) + 'px"';
      o2 += '<g class="hxl-own' + cls + '" ' + org + '><polygon points="' + hex(c, 4) + '" fill="' + t.col.wash + '" stroke="' + INK + '" stroke-width="3.5" stroke-linejoin="round"/>' + P('M' + (c.x - R * .62) + ' ' + (c.y + R * .3) + 'l3-9 4 9 4-11 4 11M' + (c.x + R * .4) + ' ' + (c.y + R * .42) + 'l3-9 4 9 4-11 4 11', 'none', 'stroke="' + t.col.ink + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity=".7"') + '</g>';
      cells.forEach(function (d, j) { if (j > k && d.own === c.own && near(c, d)) { cells.forEach(function (e, m) { if (m > j && e.own === c.own && near(c, e) && near(d, e)) o5 += '<circle cx="' + ((c.x + d.x + e.x) / 3).toFixed(1) + '" cy="' + ((c.y + d.y + e.y) / 3).toFixed(1) + '" r="' + R * .29 + '" fill="' + t.col.wash + '"' + (c === fresh || d === fresh || e === fresh ? ' class="hxl-bridge"' : '') + '/>'; }); var a = Math.atan2(d.y - c.y, d.x - c.x) * 57.296, h = R * .34; o3 += '<g transform="translate(' + (c.x + d.x) / 2 + ' ' + (c.y + d.y) / 2 + ') rotate(' + a.toFixed(1) + ')"><g class="' + (c === fresh || d === fresh ? 'hxl-bridge' : '') + '"><rect x="-10" y="' + -h + '" width="20" height="' + 2 * h + '" fill="' + t.col.wash + '"/><path d="M-9 ' + -h + 'H9M-9 ' + h + 'H9" stroke="' + INK + '" stroke-width="3.5" stroke-linecap="round"/></g></g>'; } });
      o4 += '<g class="hxl-own' + cls + '" ' + org + '><svg x="' + (c.x - s / 2) + '" y="' + (c.y - s * .52) + '" width="' + s + '" height="' + s + '" class="' + (fresh && up && t.on.indexOf(fresh) >= 0 ? 'hxl-hop' : '') + '" style="animation-delay:' + (fresh ? Math.round(Math.hypot(c.x - fresh.x, c.y - fresh.y) * 1.1 + 250) : 0) + 'ms">' + t.face(up ? 'glad' : 'sleep') + '</svg>' + (up ? '' : '<text x="' + (c.x + R * .42) + '" y="' + (c.y - R * .3) + '" font-size="' + R * .36 + '" font-weight="700" fill="' + INK + '">z<tspan dx="1" dy="-7" font-size="' + R * .27 + '">z</tspan></text>') + (c.gold ? star(c) : '') + '</g>';
    });
    map.innerHTML = o1 + o2 + o3 + o5 + o4;
    T.forEach(function (t, i) { var on = i === turn && !g.over; side[i].className = 'hxl-team' + (on ? ' on' : ''); side[i].style.setProperty('--c', t.col.wash); side[i].innerHTML = t.face(on ? 'wow' : t.score ? 'glad' : 'happy') + '<b>' + t.name + '</b><span' + (fresh && count[i] !== best[i] ? ' class="up"' : '') + '>' + t.score + '</span><small>joined land</small>'; });
    best = count; g.hud('<span class="llg-pill">' + (cells.length - taken) + ' left</span>'); tools();
  }
  function tools() { bar.hidden = busy || !hist.length; bar.innerHTML = '<button type="button" class="llg-key" data-a="undo">Undo</button><button type="button" class="llg-key' + (sure ? ' sure' : '') + '" data-a="end">' + (sure ? 'Sure? Finish' : 'Finish') + '</button>'; }
  function tell() { var own = cells.some(function (c) { return c.own === turn; }), can = cells.some(function (c) { return c.own === -1 && around(c, turn).length; }); g.say(T[turn].name + (!own ? ': choose any hex.' : can ? ': choose a hex that joins your land.' : ': choose a hex. Start new land!')); }

  /* ── one question on a large card. The first team to try may not see the right answer: the next team can still steal ── */
  function card(q, t, c, steal) {
    var box = g.div('llg-askwrap hxl-wrap' + (q.pic ? ' pic' : '') + (steal ? '' : ' first')), t0 = Date.now(), pr = g.ask(q, {into: box, head: '<b style="--c:' + T[t].col.wash + '">' + (steal ? 'Steal! ' : '') + T[t].name + '</b> ' + c.cat.name + (c.gold ? ' · counts double' : ''), explain: false}), a = g._ask, go = a.choose, ask = box.querySelector('.llg-ask'), f;
    a.choose = function (i) { if (q.opts[i] && !q.opts[i].ok) box.classList.add('miss'); go(i); };
    /* a double tap on the map must not answer the question that opens under the finger */
    box.addEventListener('click', function (e) { var b = e.target.closest('.llg-opts button'); if (b && (e.detail > 1 || Date.now() - t0 < 450)) { e.stopImmediatePropagation(); e.preventDefault(); } else if (b && !q.opts[+b.dataset.i].ok) box.classList.add('miss'); }, true);
    for (f = wide ? 40 : 25; f > (wide ? 20 : 14); f--) { ask.style.fontSize = f + 'px'; if (ask.offsetHeight <= (wide ? 474 : 500) && ask.scrollWidth <= ask.clientWidth + 1) break; }
    if (!steal) { var x = L.h('button', 'hxl-x', '×'); x.type = 'button'; x.title = 'Wrong hex: back to the map'; x.setAttribute('aria-label', x.title); ask.querySelector('.llg-ask-h').appendChild(x); g.on(x, 'click', function () { if (g._ask !== a || g.paused || Date.now() - t0 < 450) return; g._ask = null; box.remove(); hist.pop(); busy = false; g.sfx('down'); draw(); tell(); }); }
    return pr.then(function (r) { r.box = box; if (steal) g.log_.pop(); else if (q.pic) { var e = g.log_[g.log_.length - 1]; e.q = '<span class="hxl-rev">' + q.pic + '</span>' + e.q; } return r; });
  }
  function ask(o) { var q = g.deck.next(o); q.q = nb(q.q); q.opts.forEach(function (x) { x.t = nb(x.t); }); return q; }
  function pick(k) {
    var c = cells[k]; if (busy || g.paused || g.over || !c || c.own !== -1) return; busy = true; sure = 0; g.sfx('pop');
    hist.push({own: cells.map(function (d) { return d.own; }), turn: turn, taken: taken, log: g.log_.length});
    var q = c.q = c.q || ask({cat: c.cat.id}), t0 = turn, t1 = (t0 + 1) % N, box; tools();
    g.say(T[t0].name + ', talk first, then choose.');
    card(q, t0, c).then(function (r) {
      box = r.box; if (r.ok) return win(c, t0, q, box);
      var why = r.opt.why || '', told = L.text(why).toLowerCase().indexOf(L.text(q.a).toLowerCase()) >= 0, left = {q: q.q, a: q.a, x: q.x, c: q.c, pic: q.pic, raw: q.raw, opts: q.opts.filter(function (o) { return o !== r.opt; })};
      g.say(T[t1].name + ', what do you think?');
      return g.feedback({ok: false, title: 'Not that one.', why: told ? 'Which answer is right, and why?' : why, next: T[t1].name + ' can steal'}).then(function () { box.remove(); g.say('Steal! ' + T[t1].name + ', choose your answer.'); return card(left, t1, c, true); }).then(function (r2) {
        box = r2.box; if (r2.ok) return win(c, t1, q, box);
        return g.feedback({ok: false, title: 'The sea keeps this one.', why: (r2.opt.why || '') + ' ' + q.x, show: 'Answer: <b>' + q.a + '</b>'}).then(function () { box.remove(); c.own = -2; taken++; g.sfx('down'); });
      });
    }).then(function () { turn = (turn + 1) % N; busy = false; if (taken >= cells.length) return end(); draw(); tell(); });
  }
  function win(c, t, q, box) {
    box.remove(); c.own = t; taken++; draw(c); var p = pieces(t).filter(function (x) { return x.has.indexOf(c) >= 0; })[0], n = p.has.length, big = p.n >= 4 && p.has.length > 1 && T[t].on.indexOf(c) >= 0;
    g.sfx('ok'); fx.innerHTML = g.still ? '' : [0, 1, 2].map(function (i) { return '<polygon class="hxl-ring" style="animation-delay:' + i * 160 + 'ms;transform-origin:' + c.x + 'px ' + c.y + 'px" points="' + hex(c, 0) + '" fill="none" stroke="#fff" stroke-width="7" stroke-linejoin="round"/>'; }).join('') + (n > 1 ? [-1, 1].map(function (z, i) { return at(c.x + z * R * 1.2, c.y + 10, 1, fish(['#FBE27D', '#F6AC80'][i]), 'hxl-leap', '--z:' + z); }).join('') : '');
    g.burst(c.x, c.y, 16); g.float(c.x, Math.max(70, c.y - R * .7), n > 1 ? 'Joined! ' + p.n : c.gold ? 'Star land: 2' : 'New land!', '#22693C');
    if (n > 1) p.has.forEach(function (d, i) { g.wait(200 + i * 110).then(function () { g.sfx('coin'); if (d !== c) g.burst(d.x, d.y, 6); }); });
    if (big) { bow.querySelector('.hxl-bow').classList.remove('on'); void bow.getBoundingClientRect(); bow.querySelector('.hxl-bow').classList.add('on'); g.wait(300).then(function () { g.sfx('win'); }); }
    g.say(T[t].name + (n > 1 ? ' joins ' + n + ' hexes. The score is ' + T[t].score + '.' : cells.filter(function (d) { return d.own === t; }).length > 1 ? ' has new land. Join it to wake it up.' : ' has land!'));
    return g.wait(g.still ? 500 : n > 1 ? 1900 : 1300).then(function () { fx.innerHTML = ''; return g.feedback({ok: true, title: T[t].name + ' takes the hex.', why: nb(q.x), show: 'Answer: <b>' + q.a + '</b>'}); });
  }
  function undo() { if (busy || !hist.length) return; var h = hist.pop(); cells.forEach(function (c, i) { c.own = h.own[i]; }); turn = h.turn; taken = h.taken; g.log_.length = h.log; sure = 0; g.sfx('down'); draw(); g.say('One turn back. ' + T[turn].name + ' chooses again.'); }
  function end() { busy = true; T.forEach(function (t) { t.creature = t.face('glad'); }); draw(); g.end({line: 'The score is each team\'s biggest piece of joined land.'}); }
  g.on(sv, 'click', function (e) { var k = e.target.closest('.hxl.free'); if (k) pick(+k.dataset.k); });
  g.on(sv, 'keydown', function (e) { var k = e.target.closest('.hxl.free'); if (k && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pick(+k.dataset.k); } });
  g.on(bar, 'click', function (e) { var b = e.target.closest('button'); if (!b || busy || g.paused) return; if (b.dataset.a === 'undo') undo(); else if (sure && Date.now() - sure > 450) end(); else if (!sure) { sure = Date.now(); tools(); } });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (!g.over && !busy) { names(); draw(); } });
  g.bot = function (wrong) {
    if (g._ask) { var o = g._ask.q.opts, i = o.findIndex(function (x) { return !!x.ok === !wrong; }); g._ask.choose(i); return true; } if (busy) return false;
    var f = cells.filter(function (c) { return c.own === -1; }), j = f.filter(function (c) { return around(c, turn).length; })[0]; pick(cells.indexOf(j || f[Math.floor(f.length / 2)])); return true;
  };
  g._hx = {cells: cells, pieces: pieces};
  draw(); tell();
}

document.head.appendChild(L.h('style', '', '.hxl.free{cursor:pointer;outline:none}.hxl.free .f{transition:stroke-width .12s}.hxl.free:hover,.hxl.free:focus-visible{filter:brightness(1.08)}.hxl.free:hover .f,.hxl.free:focus-visible .f{stroke-width:7}.hxl-air{pointer-events:none}.hxl-join{animation:hxlJoin 1.2s linear infinite}@keyframes hxlJoin{to{stroke-dashoffset:-34}}' +
  '.hxl-swim{animation:llgBob 4s ease-in-out infinite}.hxl-cloud{animation:hxlCloud 26s ease-in-out infinite alternate}@keyframes hxlCloud{from{transform:translateX(-26px)}to{transform:translateX(34px)}}.hxl-gull{animation:hxlGull 3.4s ease-in-out infinite}@keyframes hxlGull{50%{transform:translate(14px,-8px) scaleY(.6)}}.hxl-sail{animation:hxlSail 90s linear infinite}@keyframes hxlSail{from{transform:translateX(-200px)}to{transform:translateX(1500px)}}.hxl-spout{animation:hxlSpout 5s ease-in-out infinite;transform-origin:-26px -54px}@keyframes hxlSpout{0%,60%,100%{transform:scale(1,0)}70%,90%{transform:none}}.hxl-beam{animation:hxlBeam 5s ease-in-out infinite;transform-origin:0 -123px}@keyframes hxlBeam{50%{transform:scaleX(.15)}}.hxl-puff{animation:hxlPuff 5s ease-in-out infinite;transform-origin:0 -90px}@keyframes hxlPuff{50%{transform:scale(1.25) translateY(-6px)}}' +
  '.hxl-jump{animation:hxlJump 9s linear infinite;transform-origin:0 60px}@keyframes hxlJump{0%,70%{transform:translateX(34px) rotate(70deg);opacity:0}72%{opacity:1}85%{transform:translateX(0) translateY(-34px)}98%{opacity:1}100%{transform:translateX(-34px) rotate(-70deg);opacity:0}}.hxl-rain{animation:hxlRain 1s linear infinite}@keyframes hxlRain{from{transform:translate(2px,-5px);opacity:0}30%{opacity:1}to{transform:translate(-4px,12px);opacity:0}}' +
  '.hxl-own.new{animation:hxlPop .6s cubic-bezier(.2,.9,.3,1.5)}@keyframes hxlPop{from{transform:scale(0)}}.hxl-bridge{transform-box:fill-box;transform-origin:50% 50%;animation:hxlBridge .5s .45s cubic-bezier(.2,.9,.3,1.6) both}@keyframes hxlBridge{from{transform:scale(0,1);opacity:0}}.hxl-hop{animation:hxlHop .55s ease-out 2}@keyframes hxlHop{40%{transform:translateY(-17px)}70%{transform:none}}.hxl-ring{animation:hxlRing .95s ease-out both}@keyframes hxlRing{from{transform:scale(.8);opacity:.95}to{transform:scale(2.1);opacity:0}}.hxl-leap{animation:hxlLeap 1.2s .3s ease-in-out both}@keyframes hxlLeap{0%{transform:translateY(20px) rotate(50deg);opacity:0}20%{opacity:1}50%{transform:translate(calc(var(--z)*16px),-58px)}85%{opacity:1}100%{transform:translate(calc(var(--z)*34px),24px) rotate(-50deg);opacity:0}}' +
  '.hxl-bow path{stroke-dasharray:100;stroke-dashoffset:100;opacity:0}.hxl-bow.on path{animation:hxlBow 3.4s ease-in-out}@keyframes hxlBow{0%{stroke-dashoffset:100;opacity:.85}35%,75%{stroke-dashoffset:0;opacity:.85}100%{stroke-dashoffset:0;opacity:0}}' +
  '.hxl-team{display:grid;grid-template-columns:auto 1fr;align-items:center;gap:0 22px;padding:10px 12px 12px;border:3.5px solid #1F2A2E;border-radius:24px;background:linear-gradient(90deg,var(--c) 104px,#fff 104px);box-shadow:0 6px 0 rgba(31,42,46,.35);transition:transform .2s,box-shadow .2s}.hxl-team svg{grid-row:1/4;width:80px;height:auto}.hxl-team b{font-size:23px;line-height:1.1}.hxl-team span{font:700 52px/1 Fraunces,serif;justify-self:start}.hxl-team span.up{animation:hxlHop .5s 3}.hxl-team small{font-size:19px;line-height:1.1}.hxl-team.on{background:var(--c);box-shadow:0 0 0 4px #fff,0 0 0 8px #1F2A2E,0 13px 0 4px #1F2A2E;transform:translateY(-4px)}' +
  '.hxl-bar{display:flex;gap:10px;justify-content:flex-end}.hxl-bar .llg-key{min-height:48px;padding:5px 16px;font-size:20px!important}.hxl-bar .sure{background:#FBD34D}' +
  '.hxl-wrap.llg-askwrap{padding:712px 760px 818px}.hxl-wrap .llg-ask{width:100%;padding:.45em .8em .8em;box-shadow:8px 9px 0 rgba(31,42,46,.35);animation:hxlIn .3s cubic-bezier(.2,.9,.3,1.2)}@keyframes hxlIn{from{transform:scale(.7);opacity:0}}.hxl-wrap .llg-ask-h{display:flex;align-items:center;gap:12px;min-height:46px;margin-bottom:8px;color:#1F2A2E;font-size:22px}.hxl-wrap .llg-ask-h b{padding:2px 16px;border:3px solid #1F2A2E;border-radius:99px;background:var(--c);font:700 24px/1.3 Fraunces,serif}.hxl-x{width:46px;height:46px;margin-left:auto;border:2.5px solid #1F2A2E;border-radius:50%;background:#fff;font-size:27px!important;line-height:1!important;cursor:pointer}.hxl-x:hover{background:#FDE7E4}' +
  '.llg .hxl-wrap .llg-ask-q{margin:0 0 .5em;font-size:1em;line-height:1.22}.hxl-wrap .llg-opts{gap:.36em}.hxl-wrap .llg-opts button{min-height:2.1em;padding:.25em .6em;font-size:.82em;line-height:1.16}.hxl-wrap .llg-opts span{text-wrap:balance}.hxl-wrap .llg-opts button>i{width:1.4em;height:1.4em;font-size:.8em}.hxl-wrap .llg-opts .ok>i{font-size:0}.hxl-wrap .llg-opts .ok>i::after{font-size:24px}.hxl-wrap .llg-opts .ok>i{width:34px;height:34px}.hxl-wrap .llg-opts button:disabled{opacity:.7}' +
  '.hxl-wrap.first.miss .llg-opts .ok{background:var(--o);opacity:.7!important}.hxl-wrap.first.miss .llg-opts .ok>i{width:1.4em;height:1.4em;font-size:.8em}.hxl-wrap.first.miss .llg-opts .ok>i::after{content:none}' +
  '.hxl-wrap.pic .llg-ask{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-rows:auto auto 1fr;gap:0 26px}.hxl-wrap.pic .llg-ask-h{grid-column:1/3}.hxl-wrap.pic .llg-ask-p{grid-row:2/4;margin:0}.hxl-wrap.pic .llg-ask-p svg{width:100%;height:auto;max-height:370px}.hxl-wrap.pic .llg-opts{grid-template-columns:1fr;align-content:start}.hxl-rev{display:block}.hxl-rev svg{display:block;width:auto;height:6.4em;max-width:100%}' +
  '@container (max-width:640px){.hxl-team{grid-template-columns:1fr;justify-items:center;padding:6px;text-align:center;border-radius:16px;background:#fff}.hxl-team svg{grid-row:auto;width:46px}.hxl-team b{font-size:16px}.hxl-team span{font-size:28px;justify-self:center}.hxl-team small{font-size:15px}.hxl-bar{justify-content:center}.hxl-bar .llg-key{min-height:46px;font-size:17px!important}.hxl-wrap.llg-askwrap{padding:706px 706px 840px}.hxl-wrap .llg-ask-h{font-size:16px;margin-bottom:4px}.hxl-wrap .llg-ask-h b{font-size:18px;padding:1px 10px}.hxl-wrap .llg-opts{grid-template-columns:1fr}.hxl-wrap.pic .llg-ask{display:block}.hxl-wrap.pic .llg-ask-p svg{max-height:150px}}'));
L.game({
  id: 'hex-lands', name: 'Hex Lands', grades: '6 to 10', time: '15 min', tone: 'blue', packs: true, players: {min: 2, max: 4, start: 2},
  goal: 'Win hexes by answering questions. Only land that is joined together scores, so choose your next hex with care.',
  how: ['Choose a hex. Talk about the question in your team.', 'Right? The hex is yours. Wrong? The next team can steal it.', 'The biggest piece of joined land wins. Star hexes count as 2.'],
  levels: {bronze: 'Remember it', silver: 'Use it', gold: 'Think hard'}, keys: 'Tab and Enter choose a hex. 1 to 4 answer.', sky: '#83CCE1', start: start,
  cover: function (L) {
    var s = '', T = ['pink', 'pink', 'yellow', 'pink', 'green', 'orange', 'green'], P2 = [[190, 128], [310, 128], [130, 232], [250, 232], [370, 232], [190, 336], [310, 336]], cr = [1, 1, 0, 1, 1, 0, 1], in2 = function (o, x, y, z) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + z + ')">' + o.replace(/<svg[^>]*>|<\/svg>/g, '') + '</g>'; }, hx = function (x, y, r) { for (var k = 0, q = ''; k < 6; k++) { var a = Math.PI / 3 * k + Math.PI / 6; q += (x + r * Math.cos(a)).toFixed(0) + ',' + (y + r * Math.sin(a)).toFixed(0) + ' '; } return q; };
    P2.forEach(function (p) { s += '<polygon points="' + hx(p[0], p[1], 76) + '" fill="#E9F8FB"/>'; }); P2.forEach(function (p, i) { s += '<polygon points="' + hx(p[0], p[1] + 9, 64) + '" fill="#1F2A2E"/><polygon points="' + hx(p[0], p[1], 64) + '" fill="' + L.tones[T[i]].wash + '" stroke="#1F2A2E" stroke-width="5" stroke-linejoin="round"/>'; });
    [[0, 1, 0], [0, 3, 60], [1, 3, 120], [4, 6, 120]].forEach(function (b) { var a = P2[b[0]], c = P2[b[1]]; s += '<g transform="translate(' + (a[0] + c[0]) / 2 + ' ' + (a[1] + c[1]) / 2 + ') rotate(' + b[2] + ')"><rect x="-10" y="-22" width="20" height="44" fill="' + L.tones[T[b[0]]].wash + '"/><path d="M-10-22H10M-10 22H10" stroke="#1F2A2E" stroke-width="5" stroke-linecap="round"/></g>'; });
    s += '<circle cx="250" cy="163" r="19" fill="' + L.tones.pink.wash + '"/>';
    P2.forEach(function (p, i) { if (cr[i]) s += in2(L.creature('team' + (T[i] === 'pink' ? 1 : 4), {tone: T[i], body: T[i] === 'pink' ? 'drop' : 'cloud', top: T[i] === 'pink' ? 'antennae' : 'bunny', eyes: 2, mood: i % 2 ? 'glad' : 'happy'}), p[0] - 41, p[1] - 45, .68); else s += '<path transform="translate(' + (p[0] - 26) + ' ' + (p[1] - 26) + ') scale(2.2)" d="' + STAR + '" fill="#FBD34D" stroke="#1F2A2E" stroke-width="2" stroke-linejoin="round"/>'; });
    return '<svg viewBox="0 0 500 460" preserveAspectRatio="xMidYMid slice"><rect width="500" height="460" fill="#83CCE1"/><ellipse cx="250" cy="236" rx="238" ry="214" fill="#A9E2EA"/><g fill="none" stroke="#E9F8FB" stroke-width="6" stroke-linecap="round"><path d="M20 150q12-11 24 0t24 0M420 330q12-11 24 0t24 0M60 330q12-11 24 0t24 0M392 120q12-11 24 0t24 0M230 440q12-11 24 0t24 0"/></g>' + at(74, 420, .62, ART.isle(at(-20, 0, .8, ART.light) + palm(40, 2, .75))) + at(428, 66, .56, ART.whale) + at(440, 420, .62, ART.boat) + at(66, 66, .62, ART.cloud) + at(452, 246, .8, fish('#F6AC80')) + at(48, 236, .8, fish('#FBE27D')) + s + '</svg>';
  }
});
})();
