/* Tip the Scale: solving equations at the balloon fair. The scale IS the equation: take something off one side only and it tips,
   and the = turns into < or >. Rounds 1-4 use boxes, weights and balloons to tap or to swipe; rounds 5-8 use big numbers and one
   move at a time. Every creature that comes out of its box takes a seat, so the stand fills up. */
(function () {
'use strict';
var L = window.LLG, M = L.MINUS, X = L.v('x'), INK = '#1F2A2E', ROUNDS = 8, KG = ' stroke="' + INK + '" stroke-linejoin="round" stroke-linecap="round"';

/* ── the equations: {a, b, c, d} means ax + b = cx + d, with its solution x ── */
function make(r, lv, n) {
  for (;;) {
    var a = 1, b, c = 0, d, x, big = n >= 4;
    if (lv === 'bronze') { a = n % 4 === 3 ? (big ? r.int(3, 6) : r.int(2, 4)) : 1; x = a > 1 ? (big ? r.int(6, 15) : r.int(2, 4)) : big ? r.int(9, 40) : r.int(2, 6); b = a > 1 ? 0 : big ? r.int(7, 35) : r.int(2, 5); if (n % 4 === 2) b = -b; }
    else if (lv === 'silver') { a = r.int(2, big ? 6 : 3); x = big ? r.int(4, 15) : r.int(2, 4); b = big ? r.int(5, 30) : r.int(1, 4); if (n % 2) b = -b; }
    else { c = r.int(1, big ? 4 : 2); a = c + r.int(big ? 2 : 1, big ? 4 : 2); x = big ? r.int(3, 9) : r.int(2, 4); b = big ? r.int(3, 20) : r.int(1, 4); if (n % 2) b = -b; }
    d = a * x + b - c * x; if (!big && (Math.abs(d) > 12 || a * x + b < 1) || lv !== 'gold' && d < 1) continue;
    return n && r.chance(.35) ? {a: c, b: d, c: a, d: b, x: x, big: big} : {a: a, b: b, c: c, d: d, x: x, big: big};
  }
}
function rounds(r, lv) { // all eight at the start: a slip never changes the next equation of a class code
  for (var o = [], got = {}, n = 0; n < ROUNDS; n++) { var e, k, t = 0; do { e = make(r, lv, n); k = e.big ? Math.max(e.a, e.c) + ',' + Math.min(e.a, e.c) + ',' + e.x : side(e.a, e.b) + side(e.c, e.d); } while ((got[k] || n && o[n - 1].x === e.x) && ++t < 60); got[k] = 1; o.push(e); }
  return o;
}
function side(a, b) { return L.lin(a, b, 'x'); }
function name(m) { return m.x ? (m.x < 0 ? M : '+') + ' ' + (Math.abs(m.x) > 1 ? Math.abs(m.x) : '') + X : m.n ? (m.n < 0 ? M : '+') + ' ' + Math.abs(m.n) : m.div ? '÷ ' + m.div : '× ' + m.mul; }
function act(m, s) { function f(v) { return m.div ? v / m.div : m.mul ? v * m.mul : v; } return {a: f(s.a) + (m.x || 0), b: f(s.b) + (m.n || 0), c: f(s.c) + (m.x || 0), d: f(s.d) + (m.n || 0)}; }
function whole(s) { return [s.a, s.b, s.c, s.d].every(function (v) { return v % 1 === 0; }); }
/* how far from "x alone": a move helps when this gets smaller, so every sensible order of steps is accepted */
function far(s) { var two = s.a && s.c; return (two ? 4 + !!s.b + !!s.d : (s.a ? s.b : s.d) ? 1 : 0) + (Math.max(s.a, s.c) > 1 ? 1 : 0); }
function helps(m, s) { var t = act(m, s); return whole(t) && t.a >= 0 && t.c >= 0 && far(t) < far(s); }
/* four moves for one equation: one or two that help, and the usual slips */
function moves(s, r) {
  var one = s.a && s.c, xs = Math.min(s.a, s.c), A = s.a || s.c, k = s.a ? s.b : s.d, good, slip, o = [], seen = {};
  if (one) { good = [{x: -xs}]; if (s.b || s.d) good.push({n: -(s.a > s.c ? s.b || s.d : s.d || s.b)}); slip = r.shuffle([{x: xs}, {div: Math.max(s.a, s.c)}].concat(s.b ? [{n: s.b}] : [{x: -xs - 1}])); }
  else if (k) { good = [{n: -k}]; slip = A > 1 ? [{n: k}, {div: A}, {n: -A}, {mul: A}] : [{n: k}, {n: k > 0 ? -k - 1 : 1 - k}, {div: 2}]; }
  else { good = [{div: A}]; slip = [{n: -A}, {mul: A}, {n: A}]; }
  good.concat(slip).forEach(function (m) { var t = name(m); if (o.length < 4 && !seen[t] && !(m.x && s.a + m.x < 0) && !(m.x && s.c + m.x < 0)) { seen[t] = 1; o.push(m); } });
  return r.shuffle(o);
}

/* ── the fair ── */
function plain(s) { return s.replace(/<svg[^>]*>|<\/svg>/g, ''); }
function airship(x, y, s, a, b, i) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><g class="tts-air" style="animation-delay:-' + i * 2.7 + 's"' + KG + ' stroke-width="4"><path d="M-17 62l4 22M17 62l-4 22" fill="none" stroke-width="3"/><path d="M-15 82h30l-3 22h-24z" fill="#D9A86C"/><path d="M0-62c40 0 62 28 62 60 0 28-26 46-42 66h-40C-36 44-62 26-62-2c0-32 22-60 62-60z" fill="' + a + '"/><path d="M0-62c16 8 24 32 24 60 0 28-8 46-12 66h-24c-4-20-12-38-12-66 0-28 8-52 24-60z" fill="' + b + '"/><path d="M-57 18q57 22 114 0" fill="none" stroke-width="3"/></g></g>'; }
function tent(x, y, s, c, d) { for (var i = 0, o = ''; i < 5; i++) o += '<path d="M' + (-60 + i * 24) + '-58h24v10a12 12 0 0 1-24 0z" fill="' + (i % 2 ? '#fff' : c) + '"/>'; return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"' + KG + ' stroke-width="4"><path d="M-52-50h104V0h-104z" fill="' + d + '"/><path d="M-16 0v-30q16-14 32 0V0z" fill="#7A4A17"/><path d="M-60-58L0-104l60 46z" fill="' + c + '"/><path d="M-20-58L0-104l20 46z" fill="#fff"/>' + o + '<path d="M0-104v-20" fill="none"/><path d="M0-124l22 7-22 8z" fill="#F0719F"/></g>'; }
function cloud(x, y, s) { return '<path transform="translate(' + x + ' ' + y + ') scale(' + s + ')" d="M-50 16q-22-2-18-20 4-14 20-12 4-22 28-20 16 2 20 14 26-6 30 16 20 0 18 14-2 10-16 10z" fill="#fff"' + KG + ' stroke-width="4" opacity=".95"/>'; }
function tree(x, y, s, c) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"' + KG + ' stroke-width="4"><path d="M-6 0v-34h12V0z" fill="#B98A57"/><path d="M-34-40q-14-26 12-36 4-28 30-22 26 2 24 26 18 14 0 32-32 12-66 0z" fill="' + c + '"/></g>'; }
function flags(x0, x1, y, dip) { for (var s = '<path d="M' + x0 + ' ' + y + 'Q' + (x0 + x1) / 2 + ' ' + (y + 2 * dip) + ' ' + x1 + ' ' + y + '" fill="none" stroke-width="3"/>', n = Math.round((x1 - x0) / 44), c = ['#F0719F', '#FBE27D', '#7CC9E8', '#ADDCB9', '#F6AC80', '#CDB6F1'], i = 0; i < n; i++) { var t = (i + .5) / n, X0 = x0 + (x1 - x0) * t, Y = y + 4 * dip * t * (1 - t); s += '<path d="M' + (X0 - 11) + ' ' + Y + 'h22l-11 24z" fill="' + c[i % 6] + '"/>'; } return '<g' + KG + ' stroke-width="3">' + s + '</g>'; }
function blooms(r, x0, x1, y0, y1, n) { for (var s = '', c = ['#F0719F', '#fff', '#FBE27D', '#CDB6F1'], i = 0; i < n; i++) { var x = r.int(x0, x1), y = r.int(y0, y1); s += '<g transform="translate(' + x + ' ' + y + ')"><path d="M0 0v12" stroke="#2F7D4B" stroke-width="3"/><circle r="6" fill="' + c[i % 4] + '" stroke="' + INK + '" stroke-width="2.4"/><circle r="2" fill="' + INK + '"/></g>'; } return s; }
function meadow(y, W, H) { // three hills and the paved square; y is where the square begins
  return '<path d="M-600 ' + (y - 96) + 'Q' + W * .1 + ' ' + (y - 190) + ' ' + W * .42 + ' ' + (y - 96) + 'T' + (W + 600) + ' ' + (y - 130) + 'V1300H-600z" fill="#C4E8C6"' + KG + ' stroke-width="3" stroke-opacity=".45"/>' +
    '<path d="M-600 ' + (y - 40) + 'Q' + W * .2 + ' ' + (y - 96) + ' ' + W * .55 + ' ' + (y - 36) + 'T' + (W + 600) + ' ' + (y - 60) + 'V1300H-600z" fill="#9AD6A4"' + KG + ' stroke-width="3.5"/>';
}
function square(y, W, u) { for (var s = '<path d="M-600 ' + y + 'Q' + W / 2 + ' ' + (y - 22) + ' ' + (W + 600) + ' ' + y + 'V1300H-600z" fill="#F3DDB0"' + KG + ' stroke-width="4"/><g fill="none" stroke="#D9BC86" stroke-width="3" stroke-linecap="round">', r = 0; r < 12; r++) for (var i = 0; i < (W + 1200) / (u * 2.4); i++) s += '<path d="M' + (-600 + i * u * 2.4 + (r % 2) * u * 1.2) + ' ' + (y + 20 + r * u * .8) + 'q' + u * .5 + ' ' + -u * .32 + ' ' + u + ' 0"/>'; return s + '</g>'; }

/* ── things on the scale ── */
function box(tone) { var c = L.tones[tone]; return '<svg viewBox="0 0 60 60" class="tts-box"><g' + KG + ' stroke-width="3"><path d="M7 23h46v34H7z" fill="' + c.wash + '"/><path d="M11 17h38v9H11z" fill="' + INK + '"/></g><g class="tts-eyes" fill="#fff"><circle cx="24" cy="21" r="4"/><circle cx="36" cy="21" r="4"/><g fill="' + INK + '"><circle cx="24.7" cy="21.3" r="1.8"/><circle cx="36.7" cy="21.3" r="1.8"/></g></g><g' + KG + ' stroke-width="3"><path d="M4 7h52v9H4z" fill="' + c.soft + '"/><path d="M30 7q-13-9-13-3t13 3q13-9 13-3t-13 3" fill="' + c.wash + '" stroke-width="2.4"/></g><text x="30" y="51" font-size="28" font-weight="700" font-style="italic" text-anchor="middle" style="font-family:Fraunces,serif" fill="' + INK + '">x</text></svg>'; }
function weight() { return '<svg viewBox="0 0 40 40" class="tts-w"><path d="M14 13a6 6 0 1 1 12 0" fill="none" stroke="' + INK + '" stroke-width="3"/><path d="M9 13h22l5 23H4z" fill="#C6D0D9" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/><path d="M12 17l-3 14" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".8"/><text x="20" y="31" font-size="16" font-weight="700" text-anchor="middle" fill="' + INK + '">1</text></svg>'; }
function balloon(j) { return '<svg viewBox="0 0 40 52" class="tts-b" style="animation-delay:-' + j * .4 + 's"><path d="M20 36q-4 7 0 14" fill="none" stroke="' + INK + '" stroke-width="2"/><path d="M20 3c10 0 16 7 16 16 0 9-9 17-16 17S4 28 4 19C4 10 10 3 20 3z" fill="#F3A69C" stroke="' + INK + '" stroke-width="3"/><path d="M10 16q1-6 6-8" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><text x="20" y="25" font-size="15" font-weight="700" text-anchor="middle" fill="' + INK + '">' + M + '1</text></svg>'; }
function heavy(k) { var t = String(Math.abs(k)), f = t.length > 2 ? 31 : 38; // one weight, or one bunch of balloons, for a big number
  return k > 0 ? '<svg viewBox="0 0 110 96" class="tts-big"><path d="M38 28a17 17 0 1 1 34 0" fill="none" stroke="' + INK + '" stroke-width="7"/><path d="M24 26h62l18 66H6z" fill="#C6D0D9"' + KG + ' stroke-width="4.5"/><path d="M31 36L20 80" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/><text x="55" y="75" font-size="' + f + '" font-weight="700" text-anchor="middle" style="font-family:Fraunces,serif" fill="' + INK + '">' + t + '</text></svg>' :
    '<svg viewBox="0 0 110 118" class="tts-big tts-bunch"><path d="M26 56l27 58M86 54L57 114M55 84v30" fill="none" stroke="' + INK + '" stroke-width="3"/><g' + KG + ' stroke-width="4"><ellipse cx="25" cy="36" rx="19" ry="23" fill="#F5B8D3"/><ellipse cx="86" cy="34" rx="19" ry="23" fill="#F6AC80"/><ellipse cx="55" cy="46" rx="36" ry="40" fill="#F3A69C"/></g><path d="M32 36q4-14 16-18" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><text x="54" y="59" font-size="' + (f - 3) + '" font-weight="700" text-anchor="middle" style="font-family:Fraunces,serif" fill="' + INK + '">' + M + t + '</text></svg>'; }
var PAL = ['pink', 'blue', 'yellow', 'purple', 'green', 'orange', 'red', 'indigo'];

function start(g) {
  var W = g.W, H = g.H, wide = g.wide, cx = wide ? 440 : 210, cy = wide ? 130 : 92, arm = wide ? 262 : 104, pw = wide ? 322 : 186, ph = wide ? 190 : 196, rope = wide ? 88 : 62, floor = wide ? 462 : 398,
    n = 0, bad = [], all = rounds(g.rng, g.level), luck = L.rng('luck' + g.rng()), e, st, base, tilt = 0, goal = 0, busy = true, slips = 0, hist = [], back = [], cards = [], sweep = null, taught = {}, kin = [], mood = '', fresh = false, bob = 0;
  var r0 = L.rng('fair'), sc = '<circle cx="' + (wide ? 60 : 372) + '" cy="' + (wide ? 74 : 120) + '" r="' + (wide ? 42 : 26) + '" fill="#FBE27D"' + KG + ' stroke-width="4"/>';
  if (wide) sc += cloud(-150, 110, 1) + cloud(300, 40, .7) + cloud(812, 70, .8) + cloud(1290, 60, 1.1) + airship(-160, 250, 1, '#F0719F', '#FDEAF3', 0) + airship(1330, 230, 1.1, '#7CC9E8', '#FFF6D2', 1) + airship(368, 232, .42, '#F6AC80', '#FFF6D2', 2) + airship(514, 208, .34, '#F0719F', '#FDEAF3', 5) + airship(22, 214, .5, '#CDB6F1', '#F1E9FD', 3) + airship(846, 196, .46, '#8FD0A4', '#FBE27D', 4) + meadow(floor, W, H) + tree(-250, 420, 1.2, '#6CBF7C') + tent(-110, 440, 1.2, '#F0719F', '#FFF6D2') + tree(24, 408, .8, '#6CBF7C') + tent(330, 414, .56, '#7CC9E8', '#FFF6D2') + tree(400, 410, .5, '#7CCB8B') + tent(556, 416, .56, '#F6AC80', '#FFF6D2') + tree(852, 418, .8, '#6CBF7C') + tent(1290, 440, 1.3, '#8E7BD8', '#FFF6D2') + tree(1440, 430, 1.3, '#6CBF7C') + square(floor, W, 34) + blooms(r0, -420, -30, 480, 590, 14) + blooms(r0, 1230, 1500, 480, 590, 12);
  else sc += cloud(60, 74, .5) + airship(24, 120, .3, '#CDB6F1', '#F1E9FD', 1) + meadow(floor, W, H) + tent(-90, 380, .8, '#F0719F', '#FFF6D2') + tent(210, 362, .4, '#7CC9E8', '#FFF6D2') + tree(30, 362, .5, '#6CBF7C') + tree(396, 360, .5, '#6CBF7C') + tent(520, 380, .8, '#8E7BD8', '#FFF6D2') + square(floor, W, 22);
  var post = floor - cy; sc += '<g' + KG + ' stroke-width="4"><path d="M' + (cx - (wide ? 104 : 62)) + ' ' + (floor + (wide ? 22 : 10)) + 'h' + (wide ? 208 : 124) + 'l-10-20h-' + (wide ? 188 : 104) + 'z" fill="#D98A5C"/><path d="M' + (cx - (wide ? 62 : 34)) + ' ' + (floor + (wide ? 2 : -10)) + 'q' + (wide ? 50 : 26) + '-6 ' + (wide ? 50 : 26) + '-34h' + (wide ? 24 : 16) + 'q0 28 ' + (wide ? 50 : 26) + ' 34z" fill="#F6AC80"/><path d="M' + (cx - (wide ? 12 : 8)) + ' ' + cy + 'h' + (wide ? 24 : 16) + 'v' + (post - 30) + 'h' + (wide ? -24 : -16) + 'z" fill="#FBE27D"/><path d="M' + (cx - (wide ? 17 : 11)) + ' ' + (cy + 40) + 'h' + (wide ? 34 : 22) + 'v12h' + (wide ? -34 : -22) + 'zM' + (cx - (wide ? 17 : 11)) + ' ' + (cy + post - 74) + 'h' + (wide ? 34 : 22) + 'v12h' + (wide ? -34 : -22) + 'z" fill="#F6AC80"/></g>' +
    '<g class="ropes" fill="none"' + KG + ' stroke-width="3"></g><g class="beam"' + KG + ' stroke-width="4"><path d="M' + (cx - arm) + ' ' + (cy - 8) + 'q' + arm + ' -26 ' + 2 * arm + ' 0v16q' + -arm + ' -20 ' + -2 * arm + ' 0z" fill="#FBE27D"/><path d="M' + (cx - arm * .62) + ' ' + (cy - 5) + 'q' + arm * .62 + ' -15 ' + arm * 1.24 + ' 0" fill="none" stroke="#F6AC80" stroke-width="5"/><circle cx="' + (cx - arm) + '" cy="' + cy + '" r="8" fill="#fff"/><circle cx="' + (cx + arm) + '" cy="' + cy + '" r="8" fill="#fff"/></g><circle cx="' + cx + '" cy="' + (cy - 6) + '" r="' + (wide ? 19 : 14) + '" fill="#F0719F"' + KG + ' stroke-width="4"/><path transform="translate(' + cx + ' ' + (cy - 6) + ') scale(' + (wide ? .62 : .44) + ')" d="M0-17l5 11 12 1.4-9 8.2 2.5 12L0 9.8-10.5 15.6-8 3.6-17-4.6-5-6z" fill="#fff"/>';
  if (wide) sc += '<g' + KG + ' stroke-width="4"><path d="M872 516h314v84h-314z" fill="#E9C48F"/><path d="M860 582h338v34h-338z" fill="#D9A86C"/><path d="M872 516h314v14h-314z" fill="#F6AC80"/></g>'; // the stand
  var sv = g.svg(sc), beam = sv.querySelector('.beam'), ropes = sv.querySelector('.ropes');
  var keep = wide ? [0, 1].map(function (i) { return g.div('tts-keep', '', i ? cx + 26 : cx - 92, floor - 70, 66); }) : [];
  var pans = [0, 1].map(function (i) { return g.div('tts-pan', '<div class="tts-load"></div><div class="tts-dish"></div>', cx + (i ? arm : -arm) - pw / 2, cy + rope, pw, ph + 24); });
  var eqn = g.div('tts-eq', '', wide ? cx - 300 : 8, wide ? 10 : 6, wide ? 600 : 404, wide ? 66 : 50), book = g.div('tts-book', '', wide ? 884 : 8, wide ? 16 : 466, wide ? 290 : 404, wide ? 366 : 60), ctl = g.div('tts-ctl', '', wide ? 14 : 4, wide ? 494 : 534, wide ? 846 : 412, wide ? 96 : 106), tip = g.div('tts-tip', '', 0, 0); tip.hidden = true;
  var seats = all.map(function (z, i) { return g.div('tts-seat', '', wide ? 884 + (i % 4) * 74 : 10 + i * 50.6, wide ? (i < 4 ? 440 : 512) : 410, wide ? 68 : 48); });

  function val(i, z) { z = z || st; return i ? z.c * e.x + z.d : z.a * e.x + z.b; }
  function level() { return val(0) === val(1); }
  function same() { return st.a - base.a === st.c - base.c && st.b - base.b === st.d - base.d; }
  function done() { return same() && (st.a === 1 && !st.b && !st.c || st.c === 1 && !st.d && !st.a); }
  function copy(z) { return {a: z.a, b: z.b, c: z.c, d: z.d}; }
  function gave(i) { var x = i ? st.c - base.c : st.a - base.a, k = i ? st.d - base.d : st.b - base.b; return (x ? name({x: x}) : '') + (x && k ? ' ' : '') + (k ? name({n: k}) : ''); }

  /* ── drawing ── */
  function face(m) { if (mood === m) return; mood = m; keep.forEach(function (k, i) { k.innerHTML = g.creature(i ? 'fair2' : 'fair1', {tone: i ? 'blue' : 'teal', body: i ? 'tall' : 'blob', top: i ? 'tuft' : 'antennae', eyes: i ? 1 : 2, mood: m}); }); }
  function sit(hop) { seats.forEach(function (s, i) { var h = kin[i] ? kin[i] + '<b>' + L.num(all[i].x) + '</b>' : '<i></i>'; if (s._h !== h) s.innerHTML = s._h = h; s.classList.toggle('hop', !!(hop && kin[i])); s.style.animationDelay = i * .07 + 's'; }); }
  function items(i, z) {
    var bx = i ? z.c : z.a, k = i ? z.d : z.b, where = i ? 'right' : 'left', h = '', j;
    if (e.big && bx > 8) { h = '<span class="tts-in tts-n">' + bx + ' ×</span><span class="tts-in">' + box(e.tone) + '</span>'; bx = 0; }
    for (j = 0; j < bx; j++) h += e.big ? '<span class="tts-in">' + box(e.tone) + '</span>' : '<button type="button" class="tts-it" data-s="' + i + '" data-k="x" aria-label="Take one box off the ' + where + '">' + box(e.tone) + '</button>';
    if (e.big) return h + (k ? '<span class="tts-in">' + heavy(k) + '</span>' : '');
    for (j = 0; j < Math.abs(k); j++) h += '<button type="button" class="tts-it" data-s="' + i + '" data-k="' + (k < 0 ? 'b' : 'w') + '" aria-label="' + (k < 0 ? 'Cancel one balloon on the ' : 'Take 1 off the ') + where + '">' + (k < 0 ? balloon(j) : weight()) + '</button>';
    return h;
  }
  function draw(z) {
    z = z || st; var d = val(1, z) - val(0, z), s = d === 0 ? '=' : d > 0 ? '&lt;' : '&gt;', off = !e.big && !same();
    eqn.innerHTML = [0, 1].map(function (i) { return '<span>' + (off ? '<em class="' + (gave(i) ? '' : 'none') + '">' + (gave(i) || 'no change') + '</em>' : '') + '<u>' + (i ? side(z.c, z.d) : side(z.a, z.b)) + '</u></span>'; }).join('<b class="' + (d ? 'off' : '') + '">' + s + '</b>');
    goal = Math.max(-10, Math.min(10, d * 2.4)); if (d && Math.abs(goal) < 5) goal = d > 0 ? 5 : -5;
    [0, 1].forEach(function (i) { var l = pans[i].firstChild; l.innerHTML = items(i, z) || '<em>empty: 0</em>'; l.className = 'tts-load' + ((i ? z.c : z.a) + (e.big ? 2 : Math.abs(i ? z.d : z.b)) > (wide ? 8 : 9) ? ' many' : '') + (fresh ? ' drop' : ''); });
    book.innerHTML = '<h3>Your steps</h3><ol>' + hist.map(function (x) { return '<li>' + (x.op ? '<em>' + x.op + '</em>' : '') + '<span>' + x.eq + '</span></li>'; }).join('') + '</ol>'; book.scrollTop = 9999; face(d ? 'wow' : 'happy');
  }
  function controls() {
    ctl.className = 'tts-ctl' + (e.big ? ' big' : '');
    if (e.big) { cards = moves(st, luck); ctl.innerHTML = '<b class="tts-lab">Do the same to both sides:</b>' + cards.map(function (m, i) { return '<button type="button" class="llg-key" data-card="' + i + '"><span>' + name(m) + '</span></button>'; }).join(''); return; }
    var neg = base.b < 0 || base.d < 0, div = Math.max(e.a, e.c) > 1; function add(i) { return neg ? '<button type="button" class="llg-key tts-add" data-add="' + i + '">+ 1 on the ' + (i ? 'right' : 'left') + '</button>' : ''; }
    ctl.innerHTML = add(0) + (div ? '<span class="tts-share"><b>Share into</b>' + [2, 3, 4].map(function (k) { return '<button type="button" class="llg-key" data-div="' + k + '" aria-label="Share both sides into ' + k + '">' + k + '</button>'; }).join('') + '</span>' : '') + '<button type="button" class="llg-key" data-undo' + (back.length ? '' : ' disabled style="visibility:hidden"') + '>Undo</button>' + add(1);
  }
  function hint() {
    if (e.big) return g.say('Get ' + X + ' on its own. Which move helps?');
    if (!same()) return g.say(gave(0) && gave(1) ? 'Not the same yet. Make both changes match.' : 'It tipped! Do the same on the ' + (gave(0) ? 'right' : 'left') + ' side.');
    var t = st.a && st.c ? 'x' : (st.a ? st.b : st.d) < 0 ? 'b' : (st.a ? st.b : st.d) ? 'w' : 'd';
    g.say(taught[t] > 1 ? 'Get one box alone. Keep the scale level.' : {x: 'Boxes on both sides. Take a box off each side.', b: 'A balloon lifts by 1. Add 1 to both sides to cancel it.', w: 'Take off the loose weights. Swipe across them to take several.', d: 'Only boxes on one side. Share both sides into equal groups.'}[t]);
    if (!back.length || back[back.length - 1].t !== t) taught[t] = (taught[t] || 0) + 1;
  }

  /* ── a round ── */
  function next() {
    if (n >= ROUNDS) return g.end({line: 'All ' + ROUNDS + ' friends are out of their boxes. You freed ' + (ROUNDS - bad.length) + ' without a slip.', pic: photo()});
    e = all[n]; e.tone = PAL[n % 8]; st = copy(e); base = copy(e); slips = 0; back = []; hist = [{eq: side(e.a, e.b) + ' = ' + side(e.c, e.d)}]; e.text = hist[0].eq; sweep = null;
    g.dots(n, ROUNDS, bad); fresh = true; draw(); fresh = false; sit(); controls(); hint(); busy = false;
  }
  function who(i, m) { return g.creature('fair' + g.level + i, {tone: PAL[i % 8], mood: m || 'glad', eyes: i % 3 === 1 ? 3 : i % 3 + 1}); }
  function photo() { return '<svg viewBox="0 0 520 430" style="width:100%"><g>' + flags(10, 510, 14, 26) + '</g><g' + KG + ' stroke-width="5"><path d="M30 262h460v60H30z" fill="#F6AC80"/><path d="M10 382h500v40H10z" fill="#E9C48F"/></g>' + all.map(function (z, i) { var a = i < 4; return '<g transform="translate(' + (a ? 62 + i * 102 : 14 + (i - 4) * 126) + ' ' + (a ? 150 : 268) + ') scale(' + (a ? .98 : 1.04) + ')">' + plain(who(i)) + '</g>'; }).join('') + '</svg>'; }

  function remember() { back.push({st: copy(st), base: copy(base), hist: hist.slice()}); }
  function undo() { var z = back.pop(); if (!z) return; st = z.st; base = z.base; hist = z.hist; g.sfx('down'); draw(); controls(); hint(); }
  /* the two sides gave the same: write it down. Equal steps in a row (− 1, then − 1) become one line. */
  function note(op) { var p = hist[hist.length - 1], re = /^([−+]) (\d*)(.*)$/, a = p.op && re.exec(p.op), b = re.exec(op); hist = hist.slice(); if (!e.big && a && b && a[1] === b[1] && a[3] === b[3]) { hist.pop(); op = a[1] + ' ' + (+(a[2] || 1) + +(b[2] || 1)) + a[3]; } hist.push({op: op, eq: side(st.a, st.b) + ' = ' + side(st.c, st.d)}); }
  function off(els, s) { // what was taken flies away
    if (g.still) return; els.forEach(function (el, i) { var r = el.getBoundingClientRect(), p = g.pt({clientX: r.left, clientY: r.top}), k = fitK(); var c = g.div('tts-fly', el.innerHTML, p.x, p.y, r.width / k); c.style.setProperty('--fx', (s ? 1 : -1) * (60 + i * 16) + 'px'); c.style.animationDelay = i * .04 + 's'; g.wait(620).then(function () { c.remove(); }); });
  }
  function fitK() { return g.el.getBoundingClientRect().width / W || 1; }

  /* take q things of one kind off side s ('x' a box, 'w' a weight). A balloon is cancelled by adding 1. */
  function take(s, k, q, els) {
    if (busy || g.paused || q < 1) return; if (k === 'b') return add(s, q); remember();
    var kk = k === 'x' ? (s ? 'c' : 'a') : (s ? 'd' : 'b'), ok = k === 'x' ? (s ? 'a' : 'c') : (s ? 'b' : 'd'), other = s ? 'left' : 'right', have = Math.max(0, base[ok]); if (els) off(els, s);
    st[kk] -= q; g.sfx('pop'); draw(); var gone = base[kk] - st[kk];
    if (gone > have) { var th = k === 'x' ? (have === 1 ? ' box' : ' boxes') : (have === 1 ? ' weight' : ' weights');
      return slip('The other side cannot do that.', 'You took ' + gone + ' off the ' + (s ? 'right' : 'left') + '. ' + (have ? 'The ' + other + ' has only ' + have + th + ' to give. Take the <b>same</b> off both sides.' : base[ok] < 0 ? 'The ' + other + ' has balloons, not weights. A balloon is ' + M + '1, so <b>add 1</b> to both sides.' : k === 'x' ? 'The ' + other + ' has no boxes. Leave the box on.' : 'The ' + other + ' has only boxes, no loose weights. ' + (st.a + st.c > 1 ? '<b>Share</b> both sides into equal groups.' : ''))); }
    if (!same() && level()) return slip('It looks level, but the sides did not get the same.', 'A box and some weights came off. That works only if you already know what is in the box. Take the <b>same thing</b> off both sides.');
    after();
  }
  function add(s, q) {
    if (busy || g.paused) return; var kk = s ? 'd' : 'b', top = Math.max(-base.b, -base.d, 0); q = Math.min(q, top - (st[kk] - base[kk])); if (q < 1) return g.say('That is enough. Now the ' + (s ? 'left' : 'right') + ' side.');
    remember(); for (var i = 0, p = pans[s].getBoundingClientRect(), z = g.pt({clientX: p.left + p.width / 2, clientY: p.top}); i < q; i++) { if (st[kk] < 0) g.burst(z.x + (i - q / 2) * 20, z.y + ph * .6, 5); st[kk]++; }
    g.sfx('pop'); draw(); after();
  }
  function after() { if (!same()) { controls(); hint(); return; } var op = gave(0); base = copy(st); note(op); g.sfx('ok'); draw(); if (done()) return open(); controls(); hint(); }
  function slip(title, why) { slips++; busy = true; controls(); g.wait(650).then(function () { g.no(); return g.feedback({ok: false, title: title, why: why, next: 'Put it back'}); }).then(function () { busy = false; undo(); }); }

  function share(k) {
    if (busy || g.paused) return;
    if (!same()) { slips++; busy = true; g.no(); return g.feedback({ok: false, title: 'The scale is not level.', why: 'Make it level first. Then share both sides.', next: 'Carry on'}).then(function () { busy = false; }); }
    var t = act({div: k}, st), bx = st.a || st.c, loose = st.a && st.c ? st.b || st.d : st.a ? st.b : st.d;
    if (!whole(t)) {
      slips++; busy = true; g.no(); var p = [[st.a, 'box'], [st.b, st.b < 0 ? 'balloon' : 'weight'], [st.c, 'box'], [st.d, st.d < 0 ? 'balloon' : 'weight']].filter(function (z) { return z[0] % k; })[0], q = Math.abs(p[0]), nm = q + ' ' + p[1] + (q === 1 ? '' : p[1] === 'box' ? 'es' : 's');
      return g.feedback({ok: false, title: nm + (q === 1 ? ' does' : ' do') + ' not share into ' + k + '.', why: st.a && st.c ? 'Every part must share equally. First take the boxes off one side.' : loose ? 'Every part must share equally, the loose ' + (loose < 0 ? 'balloons' : 'weights') + ' too. Clear those first.' : 'There are ' + bx + ' boxes, so make ' + bx + ' equal groups: one box in each.', next: 'Carry on'}).then(function () { busy = false; });
    }
    remember(); busy = true; g.sfx('whoosh'); ctl.querySelectorAll('button').forEach(function (b) { b.disabled = true; });
    [0, 1].forEach(function (i) { var s = '', j, z = items(i, t); for (j = 0; j < k; j++) s += '<div class="tts-grp">' + (z || '0') + '</div>'; pans[i].firstChild.innerHTML = s; pans[i].firstChild.className = 'tts-load many share g' + k; });
    g.say(k + ' equal groups on each side. Keep one.');
    g.wait(1300).then(function () { pans.forEach(function (p) { p.firstChild.classList.add('keep1'); }); g.sfx('pop'); return g.wait(450); }).then(function () { st = t; base = copy(st); note('÷ ' + k); busy = false; draw(); if (done()) return open(); controls(); hint(); });
  }

  /* big numbers: one card does the same to both sides. The scale shows what it gives, also when it does not help. */
  function card(i) {
    var m = cards[i]; if (busy || g.paused || !m) return; busy = true; var old = copy(st), t = act(m, st), ok = helps(m, st), nm = name(m), fits = whole(t);
    ctl.querySelectorAll('[data-card]').forEach(function (b, j) { b.disabled = j !== i; if (j === i) b.setAttribute('aria-pressed', 'true'); });
    pans.forEach(function (p, s) { p.appendChild(L.h('div', 'tts-op', nm)); }); g.sfx('whoosh'); bob = 1;
    g.wait(620).then(function () {
      if (fits) draw(t); if (ok) { st = t; base = copy(t); note(nm); g.sfx('ok'); draw(); clearOps(); busy = false; if (done()) return open(); controls(); hint(); return; }
      slips++; return g.wait(fits ? 420 : 0).then(function () { g.no(); return g.feedback({ok: false, title: fits ? 'Level, but ' + X + ' is not closer to being alone.' : 'That makes fractions.', why: whyNot(m, old, t, nm), next: 'Undo and try again'}); }).then(function () { clearOps(); busy = false; draw(); var b = ctl.querySelectorAll('[data-card]'); b.forEach(function (q, j) { q.disabled = j === i; q.removeAttribute('aria-pressed'); }); });
    });
  }
  function clearOps() { pans.forEach(function (p) { p.querySelectorAll('.tts-op').forEach(function (o) { o.remove(); }); }); }
  function whyNot(m, s, t, nm) {
    var two = s.a && s.c, A = Math.max(s.a, s.c), k = s.a ? s.b : s.d, eq = '<b>' + side(t.a, t.b) + ' = ' + side(t.c, t.d) + '</b>. ';
    if (m.div) { var odd = [s.a, s.b, s.c, s.d].filter(function (v) { return v % m.div; })[0]; return 'Every part must be divided, and ' + (odd === 1 ? 'one ' + X : L.num(odd)) + ' does not divide by ' + m.div + '. ' + (two ? 'First take ' + X + ' off one side.' : 'First clear the ' + L.num(k) + '.'); }
    if (m.mul) return nm + ' gives ' + eq + side(A, 0) + ' means ' + A + ' times ' + X + '. ' + (k && !two ? 'First clear the ' + L.num(k) + '.' : 'Undo it with ÷ ' + A + '.');
    if (m.x) return nm + ' gives ' + eq + (m.x > 0 ? 'Now there is more ' + X + ' on both sides. Take ' + X + ' away instead.' : 'That is too much: one side is below 0.');
    if (!two && !k || !two && m.n === -A && A > 1) return nm + ' gives ' + eq + 'The ' + A + ' is <b>multiplying</b> ' + X + ', so taking or adding ' + A + ' does not remove it.' + (k ? ' First clear the ' + L.num(k) + '.' : ' Use ÷ ' + A + '.');
    return nm + ' gives ' + eq + 'The number did not go away. Use the opposite of ' + name({n: two ? s.b : k}) + '.';
  }

  /* x is alone: the box opens and somebody new takes a seat */
  function open() {
    busy = true; var ok = !slips, i = st.a ? 0 : 1, load = pans[i].firstChild, A = val(0, e), chk = put(e.a, e.b) + ' = ' + L.num(A) + (e.a && e.c ? ' and ' : ''); if (!e.a || !e.c) chk = (e.a ? put(e.a, e.b) : put(e.c, e.d)) + ' = ' + L.num(A); else chk += put(e.c, e.d) + ' = ' + L.num(A);
    if (!ok) bad.push(n); ctl.innerHTML = ''; g.say('Who is in the box?');
    g.log({ok: ok, q: 'Solve ' + e.text, a: X + ' = ' + L.num(e.x), why: 'Check: ' + chk + '.', skill: e.a && e.c ? 'both sides' : e.a > 1 || e.c > 1 ? (e.a ? e.b : e.d) ? 'two steps' : 'sharing' : 'one step'});
    load.firstChild.classList.add('shake'); g.wait(600).then(function () {
      load.className = 'tts-load'; load.innerHTML = '<div class="tts-out">' + who(n) + '<b>' + L.num(e.x) + '</b></div>'; g.ok(cx + (i ? arm : -arm), cy + rope + 60, X + ' = ' + L.num(e.x)); face('glad'); g.say('Out of the box! ' + X + ' = ' + L.num(e.x)); kin[n] = who(n); sit(true); return g.wait(700);
    }).then(function () { return g.feedback({ok: true, title: X + ' = ' + L.num(e.x), why: 'Check it in the first equation: ' + chk + (e.a && e.c ? '. Both sides match.' : '.'), next: n === ROUNDS - 1 ? 'Finish' : 'Next box'}); }).then(function () { n++; next(); });
  }
  function put(a, b) { return (a === 1 ? '' : L.num(a) + ' × ') + L.num(e.x) + (b ? (b < 0 ? ' ' + M + ' ' : ' + ') + Math.abs(b) : ''); }

  /* ── hands: tap one thing, or press and swipe over several of the same kind ── */
  function under(x, y) { var t = document.elementFromPoint(x, y); return t && t.closest && t.closest('.tts-it'); }
  function pick(b) { if (!b || sweep.els.indexOf(b) >= 0 || +b.dataset.s !== sweep.s || sweep.k && b.dataset.k !== sweep.k) return; sweep.k = b.dataset.k; sweep.els.push(b); b.classList.add('sel'); g.sfx('tick'); }
  function label(ev) { var p = g.pt(ev), q = sweep.els.length; tip.hidden = q < 2; if (q > 1) { tip.innerHTML = name(sweep.k === 'x' ? {x: -q} : {n: sweep.k === 'b' ? q : -q}); tip.style.left = p.x + 'px'; tip.style.top = p.y - (ev.pointerType === 'touch' ? 74 : 54) + 'px'; } }
  pans.forEach(function (p, s) { g.on(p, 'pointerdown', function (ev) { if (busy || g.paused || e.big || ev.button > 0) return; ev.preventDefault(); sweep = {s: s, k: '', els: [], x: ev.clientX, y: ev.clientY}; pick(ev.target.closest('.tts-it')); }); });
  g.on(window, 'pointermove', function (ev) { if (!sweep) return; var d = Math.hypot(ev.clientX - sweep.x, ev.clientY - sweep.y), m = Math.max(1, Math.ceil(d / 9)), i; for (i = 1; i <= m; i++) pick(under(sweep.x + (ev.clientX - sweep.x) * i / m, sweep.y + (ev.clientY - sweep.y) * i / m)); sweep.x = ev.clientX; sweep.y = ev.clientY; label(ev); });
  g.on(window, 'pointerup', function () { var w = sweep; sweep = null; tip.hidden = true; if (w && w.els.length) take(w.s, w.k, w.els.length, w.els); });
  g.on(window, 'pointercancel', function () { if (sweep) sweep.els.forEach(function (b) { b.classList.remove('sel'); }); sweep = null; tip.hidden = true; });
  g.on(g.el, 'click', function (ev) {
    var b = ev.target.closest('button'); if (!b || busy || g.paused) return; var d = b.dataset;
    if (d.k) { if (!ev.detail) take(+d.s, d.k, 1, [b]); } else if (d.add) add(+d.add, 1); else if (d.div) share(+d.div); else if (d.card) card(+d.card); else if ('undo' in d) undo();
  });
  g.key = function (k) { if (e.big && /^[1-4]$/.test(k)) { var b = ctl.querySelector('[data-card="' + (k - 1) + '"]'); if (b && !b.disabled) card(k - 1); } else if (!e.big && !busy && (k === 'Backspace' || k === 'u')) undo(); };
  g.loop(function (dt) {
    tilt += (goal - tilt) * Math.min(1, dt * 7); beam.setAttribute('transform', 'rotate(' + tilt.toFixed(2) + ' ' + cx + ' ' + cy + ')'); bob = Math.max(0, bob - dt * 1.4);
    var a = tilt * Math.PI / 180, dy = g.still ? 0 : Math.sin(bob * 12) * bob * 9, s = '';
    [[cx - arm * Math.cos(a), cy - arm * Math.sin(a)], [cx + arm * Math.cos(a), cy + arm * Math.sin(a)]].forEach(function (q, i) { pans[i].style.transform = 'translate(' + (q[0] - (cx + (i ? arm : -arm))).toFixed(1) + 'px,' + (q[1] - cy + dy).toFixed(1) + 'px)'; [-1, 1].forEach(function (z) { s += '<path d="M' + q[0].toFixed(1) + ' ' + q[1].toFixed(1) + 'L' + (q[0] + z * (pw / 2 - 8)).toFixed(1) + ' ' + (q[1] + dy + rope + ph).toFixed(1) + '"/>'; }); });
    ropes.innerHTML = s;
  });

  /* for the test robot: one right move, or a real slip */
  g.bot = function (wrong) {
    if (busy) return false; var i;
    if (e.big) { i = cards.findIndex(function (m) { return helps(m, st) === !wrong; }); card(i < 0 ? 0 : i); return true; }
    if (!same()) { var x = st.a - st.c - base.a + base.c, k = st.b - st.d - base.b + base.d; if (x) take(x < 0 ? 1 : 0, 'x', Math.abs(x)); else { var up = st.b > base.b || st.d > base.d; if (up) add(k > 0 ? 1 : 0, Math.abs(k)); else take(k < 0 ? 1 : 0, 'w', Math.abs(k)); } return true; }
    if (wrong) { var s = st.b > Math.max(0, st.d) ? 0 : st.d > Math.max(0, st.b) ? 1 : -1; if (s < 0) take(st.a > st.c ? 0 : 1, 'x', Math.min(st.a, st.c) + 1); else take(s, 'w', Math.max(0, s ? st.b : st.d) + 1); return true; }
    if (st.a && st.c) take(0, 'x', Math.min(st.a, st.c)); else { var c = st.a ? st.b : st.d, z = st.a ? 0 : 1; if (c > 0) take(z, 'w', c); else if (c < 0) add(z, -c); else share(st.a || st.c); } return true;
  };
  g._t = {get e() { return e; }, get st() { return st; }, get cards() { return cards; }, get busy() { return busy; }, helps: helps};
  next();
}
L.ttsTest = {rounds: rounds, moves: moves, act: act, helps: helps, far: far, whole: whole};

document.head.appendChild(L.h('style', '', '.tts-air{animation:ttsAir 9s ease-in-out infinite}@keyframes ttsAir{50%{transform:translate(12px,-14px)}}.tts-keep{pointer-events:none;animation:llgBob 2.8s ease-in-out infinite}.tts-keep+.tts-keep{animation-delay:-1.2s}' +
  '.tts-pan{will-change:transform;touch-action:none}.tts-load{position:absolute;left:8px;right:8px;bottom:26px;display:flex;flex-wrap:wrap-reverse;justify-content:center;align-items:flex-start;align-content:flex-start;gap:3px}.tts-load em{padding:6px 12px;border-radius:10px;background:#FFFDF4;font-size:19px;font-style:normal;font-weight:700}.tts-dish{position:absolute;left:0;right:0;bottom:0;height:28px;border:4px solid #1F2A2E;border-radius:6px 6px 60px 60px;background:linear-gradient(#C9E2F7 0 7px,#7FB6E4 7px)}' +
  '.tts-it{padding:0;border:0;background:none;cursor:pointer;touch-action:none;transition:transform .12s}.tts-it svg{pointer-events:none}.tts-it:hover{transform:translateY(-5px)}.tts-it.sel{transform:translateY(-8px);filter:drop-shadow(0 0 0 #fff) drop-shadow(0 0 5px #F2A900) drop-shadow(0 0 5px #F2A900)}.tts-box{display:block;width:76px;height:76px}.tts-eyes{animation:ttsBlink 4.2s infinite;transform-origin:30px 21px}@keyframes ttsBlink{0%,92%,100%{transform:none}96%{transform:scaleY(.1)}}.tts-n{align-self:center;padding:2px 10px;border-radius:12px;background:#FFFDF4;font:700 34px/1.3 Fraunces,serif}.tts-w{display:block;width:50px;height:50px}.tts-b{display:block;width:48px;height:62px;animation:llgBob 2.2s ease-in-out infinite}.tts-big{display:block;width:112px;height:98px}.tts-bunch{height:120px;animation:llgBob 2.4s ease-in-out infinite}.many .tts-w{width:42px;height:42px}.many .tts-b{width:38px;height:50px}.many .tts-box{width:58px;height:58px}.many .tts-big{width:92px;height:80px}' +
  '.drop>*{animation:ttsDrop .5s cubic-bezier(.3,.7,.4,1.3) both}.drop>:nth-child(3n+2){animation-delay:.08s}.drop>:nth-child(3n){animation-delay:.16s}@keyframes ttsDrop{from{transform:translateY(-110px);opacity:0}}.tts-fly{pointer-events:none;z-index:6;animation:ttsFly .6s ease-in both}@keyframes ttsFly{30%{transform:translateY(-34px);opacity:1}to{transform:translate(var(--fx),70px) rotate(24deg) scale(.6);opacity:0}}.shake{animation:ttsShake .3s linear infinite}@keyframes ttsShake{25%{transform:rotate(-7deg)}75%{transform:rotate(7deg)}}' +
  '.tts-load.share{flex-wrap:nowrap;gap:5px;align-items:stretch}.tts-grp{display:flex;flex-wrap:wrap-reverse;justify-content:center;align-items:flex-start;align-content:flex-start;gap:2px;flex:1;min-width:0;padding:4px 2px;border:3px dashed #1F2A2E;border-radius:14px;background:rgba(255,253,244,.8);transition:opacity .35s,transform .35s}.share .tts-w{width:34px;height:34px}.share .tts-box{width:50px;height:50px}.keep1 .tts-grp:not(:first-child){opacity:0;transform:translateY(-40px)}.keep1 .tts-grp:first-child{background:#FBE27D}' +
  '.tts-op{position:absolute;left:50%;top:-14px;z-index:5;transform:translateX(-50%);padding:3px 16px;border:3px solid #1F2A2E;border-radius:99px;background:#FBE27D;font:700 30px/1.3 Fraunces,serif;white-space:nowrap;animation:ttsOp .45s cubic-bezier(.3,.7,.4,1.4)}@keyframes ttsOp{from{transform:translate(-50%,-70px);opacity:0}}.tts-tip{z-index:20;transform:translateX(-50%);padding:2px 14px;border:3px solid #1F2A2E;border-radius:99px;background:#FBE27D;font:700 27px/1.3 Fraunces,serif;white-space:nowrap;pointer-events:none}' +
  '.tts-eq{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:14px;padding:0 16px;border:3.5px solid #1F2A2E;border-radius:18px;background:#FFFDF4;box-shadow:0 5px 0 #1F2A2E;font:700 40px/1 Fraunces,serif;z-index:3}.tts-eq span{display:flex;align-items:center;gap:12px;white-space:nowrap}.tts-eq u{text-decoration:none}.tts-eq span:first-child{justify-content:flex-end}.tts-eq span:last-child{flex-direction:row-reverse;justify-content:flex-end}.tts-eq em{padding:4px 11px;border:2.5px solid #1F2A2E;border-radius:99px;background:#FBE27D;font-style:normal;font-size:23px}.tts-eq em.none{border-style:dashed;background:#fff;font:700 17px/1.3 "Atkinson Hyperlegible",sans-serif}.tts-eq b{display:grid;place-items:center;width:52px;height:52px;border:3px solid #1F2A2E;border-radius:50%;background:#ADDCB9}.tts-eq b.off{background:#F6AC80}' +
  '.tts-book{padding:12px 18px;border:3px solid #1F2A2E;border-radius:18px;background:#fff repeating-linear-gradient(transparent 0 37px,#DCE9F5 37px 38.5px);box-shadow:6px 6px 0 #1F2A2E;overflow:auto}.tts-book h3{font-size:22px!important}.tts-book ol{margin:4px 0 0;padding:0;list-style:none;font:600 25px/1.52 Fraunces,serif}.tts-book li{display:flex;align-items:baseline;gap:10px;justify-content:space-between;white-space:nowrap}.tts-book li span{order:-1}.tts-book li em{padding:0 9px;border:2px solid #1F2A2E;border-radius:9px;background:#FBE27D;font-style:normal;font-size:20px;line-height:1.3}' +
  '.tts-ctl{display:flex;flex-wrap:wrap;align-items:center;align-content:center;justify-content:center;gap:12px 14px}.tts-lab{padding:8px 14px;border:2.5px solid #1F2A2E;border-radius:14px;background:#FFFDF4;font-size:20px}.tts-ctl [data-card]{min-width:104px;min-height:60px;font:700 28px/1 Fraunces,serif!important}.tts-ctl [data-card]:nth-of-type(4n+1){background:#FDEAF3}.tts-ctl [data-card]:nth-of-type(4n+2){background:#E4F0FB}.tts-ctl [data-card]:nth-of-type(4n+3){background:#FFF6D2}.tts-ctl [data-card]:nth-of-type(4n){background:#E5F6E9}.tts-ctl [data-card][aria-pressed=true]{background:#FBE27D;opacity:1}.tts-add{background:#E4F0FB}.tts-share{display:flex;align-items:center;gap:9px;padding:6px 12px;border:3px solid #1F2A2E;border-radius:20px;background:#FFF6D2;font-size:21px}.tts-share .llg-key{width:52px;padding:0}' +
  '.tts-out{position:relative;width:136px;animation:ttsPop .5s cubic-bezier(.3,.7,.4,1.6)}@keyframes ttsPop{from{transform:scale(.2) translateY(60px)}}.tts-out b,.tts-seat b{position:absolute;display:grid;place-items:center;border:3px solid #1F2A2E;border-radius:99px;background:#FBE27D;font:700 28px/1 Fraunces,serif}.tts-out b{right:-20px;top:-6px;min-width:54px;height:54px;padding:0 8px}.tts-seat{pointer-events:none}.tts-seat i{display:block;width:70%;aspect-ratio:1.9;margin:44% auto 0;border:3px dashed #1F2A2E;border-radius:50%;background:#FFFDF4;opacity:.75}.tts-seat b{right:-6px;top:-4px;min-width:30px;height:28px;padding:0 5px;border-width:2.5px;font-size:18px}.tts-seat.hop{animation:ttsHop .5s ease-in-out 3}@keyframes ttsHop{50%{transform:translateY(-14px)}}' +
  '@container (max-width:640px){.tts-load{left:4px;right:4px;gap:2px}.tts-box{width:50px;height:50px}.tts-w{width:36px;height:36px}.tts-b{width:34px;height:46px}.tts-big{width:82px;height:72px}.tts-bunch{height:88px}.many .tts-w{width:34px;height:34px}.many .tts-b{width:32px;height:44px}.many .tts-box{width:42px;height:42px}.many .tts-big{width:72px;height:63px}.share .tts-w{width:24px;height:24px}.share .tts-box{width:34px;height:34px}.tts-eq{padding:0 8px;gap:7px;font-size:27px;border-width:3px;box-shadow:0 3px 0 #1F2A2E}.tts-eq span{gap:6px}.tts-eq em{padding:2px 7px;font-size:17px}.tts-eq em.none{font-size:15px;white-space:normal;text-align:center}.tts-eq b{width:38px;height:38px}.tts-book{padding:3px 12px;box-shadow:3px 3px 0 #1F2A2E;background:#fff}.tts-book h3{display:none}.tts-book ol{margin:0;font-size:18px;line-height:1.45}.tts-book li em{font-size:16px}.tts-ctl{gap:8px}.tts-ctl .llg-key{min-height:46px;padding:4px 12px;font-size:18px!important}.tts-ctl [data-card]{min-width:92px;min-height:50px;font-size:23px!important}.tts-lab{flex:1 0 90%;padding:2px;border:0;background:none;text-align:center;font-size:17px}.tts-share{gap:6px;padding:1px 8px 5px;font-size:17px}.tts-share .llg-key{width:46px;padding:0}.tts-out{width:92px}.tts-out b{min-width:42px;height:42px;font-size:22px}.tts-seat b{min-width:22px;height:21px;padding:0 3px;border-width:2px;font-size:15px}.tts-add{order:3}.tts-op{font-size:22px}}'));

L.game({
  id: 'tip-the-scale', name: 'Tip the Scale', topic: 'Solving equations', grades: '6 to 8', time: '10 min', tone: 'teal',
  goal: 'Somebody is hiding in each box. Keep the scale level and get one box on its own to find out who.',
  how: ['Tap a weight or a box to take it off. Swipe to take several.', 'The scale tips! Do the same on the other side.', 'One box alone? It opens, and you know ' + X + '.'],
  levels: {bronze: 'One step', silver: 'Two steps', gold: X + ' on both sides'}, keys: '1 to 4 choose a move. U is undo. Enter goes on.',
  sky: 'linear-gradient(#A9DDF5,#FFF1CF 74%)', cover: function (L) {
    function c(s, x, y, k, o) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')">' + plain(L.creature(s, o)) + '</g>'; }
    return '<svg viewBox="0 0 500 460" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="ttsk" x2="0" y2="1"><stop stop-color="#A9DDF5"/><stop offset=".75" stop-color="#FFF1CF"/></linearGradient></defs><rect x="-300" width="1100" height="460" fill="url(#ttsk)"/>' + cloud(150, 70, .7) + airship(66, 96, .62, '#F0719F', '#FDEAF3', 0) + airship(430, 90, .72, '#8E7BD8', '#FBE27D', 1) + meadow(392, 500, 460) + tent(42, 372, .72, '#7CC9E8', '#FFF6D2') + tent(462, 366, .66, '#F0719F', '#FFF6D2') + square(388, 500, 26) +
      '<g' + KG + ' stroke-width="5"><path d="M174 420h152l-14-24H188z" fill="#D98A5C"/><path d="M214 398q28-6 28-40h16q0 34 28 40z" fill="#F6AC80"/><path d="M241 150h18v212h-18z" fill="#FBE27D"/><path d="M110 180L56 316h108zM390 128L336 264h108z" fill="none" stroke-width="3.5"/><g transform="rotate(-10.5 250 150)"><path d="M108 142q142-28 284 0v16q-142-20-284 0z" fill="#FBE27D"/></g><circle cx="250" cy="142" r="17" fill="#F0719F"/><path d="M42 316h136q-10 32-68 32t-68-32z" fill="#7FB6E4"/><path d="M322 264h136q-10 32-68 32t-68-32z" fill="#7FB6E4"/></g>' +
      c('peek', 62, 196, .8, {tone: 'pink', mood: 'wow', body: 'blob', top: 'antennae', eyes: 2}) + '<g' + KG + ' stroke-width="4.5"><path d="M68 262h84v54H68z" fill="#F5B8D3"/><path d="M60 248h100v18H60z" fill="#FDEAF3"/><path transform="rotate(16 180 236)" d="M150 226h64v13h-64z" fill="#FDEAF3"/></g><text x="110" y="305" font-size="42" font-weight="700" font-style="italic" text-anchor="middle" font-family="Fraunces,serif" fill="' + INK + '">x</text>' +
      '<g' + KG + ' stroke-width="4.5" fill="#C6D0D9">' + [[340, 226], [378, 226], [416, 226], [359, 190], [397, 190]].map(function (p) { return '<g transform="translate(' + p[0] + ' ' + p[1] + ')"><path d="M-7 6a7 7 0 1 1 14 0" fill="none"/><path d="M-12 6h24l6 31h-36z"/></g>'; }).join('') + '</g>' +
      c('fair1', 196, 356, .56, {tone: 'teal', body: 'blob', top: 'antennae', eyes: 2, mood: 'glad'}) + c('fair2', 10, 350, .86, {tone: 'blue', body: 'tall', top: 'tuft', eyes: 1, mood: 'happy'}) + c('fairbronze2', 330, 346, .84, {tone: 'yellow', mood: 'glad', eyes: 3}) + c('fairbronze3', 414, 362, .72, {tone: 'purple', mood: 'glad', eyes: 1}) + '</svg>';
  }, start: start
});
})();
