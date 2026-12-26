/* Summit Race: 2 to 6 teams, one question for everybody, one screen, no devices. Before the choices appear, each team shows with
   fingers how sure it is: walk, climb or leap. The rules make an honest judgement the best plan:
   walk +1 / 0, climb +2 / -1, leap +3 / -3. So a leap pays only when a team is right more than two times in three. */
(function () {
'use strict';
var L = window.LLG, K = '#1F2A2E', M = L.MINUS, UP = [0, 1, 2, 3], DOWN = [0, 0, 1, 3], NAME = ['', 'Walk', 'Climb', 'Leap'], PAST = ['', 'walked', 'climbed', 'leapt'], CAMP = 3;
function P(d, f, w, x) { return '<path d="' + d + '" fill="' + (f || 'none') + '" stroke="' + K + '" stroke-width="' + (w == null ? 3.5 : w) + '" stroke-linejoin="round" stroke-linecap="round"' + (x ? ' ' + x : '') + '/>'; }
function C(x, y, r, f, w) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"' + (w ? ' stroke="' + K + '" stroke-width="' + w + '"' : '') + '/>'; }
function put(svg, x, y, s) { return svg.replace('<svg ', '<svg x="' + x + '" y="' + y + '" width="' + s + '" height="' + s + '" '); }
function chev(n) { for (var s = '', i = 0; i < n; i++) s += '<path d="M5 ' + (19 - i * 7 + (n - 1) * 3.5 - 3) + 'l9-7 9 7"/>'; return '<svg viewBox="0 0 28 28" class="sr-ch" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + s + '</svg>'; }
var TICK = '<svg viewBox="0 0 28 28" class="sr-ch" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 15l6 7L23 7"/></svg>', CROSS = '<svg viewBox="0 0 28 28" class="sr-ch" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" aria-hidden="true"><path d="M7 7l14 14M21 7L7 21"/></svg>';
var STAR = 'M0-10l3 6.6 7 .8-5.2 4.8 1.4 7L0 5.6l-6.2 3.6 1.4-7L-10-2.6l7-.8z', OUT = 'M-90 566L10 470 64 398 104 340 150 262 186 184 212 122 246 100 300 106 372 98 408 116 436 180 480 252 520 326 566 396 624 470 720 566z';

/* the mountain, in its own 620 by 600 units (also used on the cover) */
function mountain(id) {
  var s = '<clipPath id="' + id + '"><path d="' + OUT + '"/></clipPath>', i;
  s += P(OUT, '#F2B08A', 0, 'stroke="none"') + '<g clip-path="url(#' + id + ')">' +
    P('M-100 600V452l60 26 50-34 56 32 62-40 54 36 66-30 58 34 70-36 62 32 58-34 60 40 54-30 60 30v130z', '#8CCB97') +
    P('M-100 392l60-14 40 16 70-22 50 18 60-20 66 22 60-18 74 20 60-20 60 18 64-14 60 20 60-14v44l-70-10-60 16-60-20-66 18-60-16-70 18-60-18-66 18-60-18-60 18-60-14-60 16z', '#34599B') +
    P('M-100 374l54-10 48 16 66-22 54 18 58-20 66 22 60-18 74 20 60-20 60 18 64-14 60 20 60-14V80H-100z', '#A9D6F2') +
    P('M60 262l54-24 34 30 40-42 34 46 44-34 38 40 42-42 40 38 40-34 40 40 36-26 60 30V40H60z', '#fff') +
    '<g fill="#1F2A2E" opacity=".09"><path d="M300 106l40 60-24 60 46 64-30 80 60 90-30 140h420V80H372z"/><path d="M186 184l28 40-20 60 30 50-34 60 20 80-40 100H70l60-140-20-80z" opacity=".6"/></g>' +
    '<g stroke="' + K + '" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".55"><path d="M330 140l22 34-14 30M232 150l-14 32 12 20M150 300l20 14-8 22M446 268l-16 22 14 24M392 300l12 20M250 296l-10 20 12 14M96 424l22 12M176 432l16 14 22-6M470 430l24 10M370 446l20-10 18 12M286 440l16 8M540 444l16 14"/></g>' +
    '<g fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"><path d="M130 320l14-12M210 346l16-14M330 344l14-14M470 336l16-14M410 262l10-10"/></g></g>' + P(OUT, 'none', 4.5);
  return s;
}
function pine(x, y, k) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')">' + P('M-5 0h10v14H-5z', '#7A4A17', 3) + P('M0-62l20 28H10l17 22H-27l17-22h-10z', '#3F9A68', 3) + '</g>'; }
function tent(x, y, k, c) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')">' + P('M-38 0L0-50 38 0z', c) + P('M-11 0L0-36 11 0z', '#1F2A2E', 2) + P('M0-50v-13l15 5-15 6', '#FBE27D', 2.5) + '</g>'; }
function eagle(x, y, k) {
  return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')">' + P('M-44 30l-22 12M46 30l20 12', '', 5) + '<g class="sr-eagle">' + P('M-20 22C-30-6-14-26 4-26c20 0 32 20 24 48z', '#9A6237') + '<g class="sr-wing">' + P('M22-6c20-6 28 6 26 26-14 2-26-2-32-8z', '#7A4A17') + '</g>' + P('M-14-20c0-20 32-22 34-2 0 12-8 18-18 18S-14-8-14-20z', '#fff') + P('M-13-22l-16 6c0 8 10 8 16 4z', '#FBD34D', 3) + C(-2, -23, 3.6, K) + P('M-11-32l12 3', '', 3.4) + '</g>' +
    P('M-44 18q46 14 90 0-2 28-45 28T-44 18z', '#D9B992') + '<g stroke="' + K + '" stroke-width="2.6" fill="none" stroke-linecap="round"><path d="M-36 26l24 14M-14 26l-14 14M4 28l22 10M34 26L10 42M-4 28l-6 14"/></g></g>';
}

function start(g) {
  var wide = g.wide, W = g.W, H = g.H, T = g.teams, n = T.length, k = wide ? 1 : .47, ox = wide ? 584 : 64, oy = wide ? 4 : -8, ROUNDS = 10, N = 22, round = 0, phase = 'set', q = null, busy = false, sv, pan, r2 = L.rng('sr'), size = wide ? (n > 4 ? 56 : 66) : 82, stars = 0;
  T.forEach(function (t, i) { t.i = i; t.at = CAMP; t.x = CAMP; t.sure = 0; t.ok = null; t.rope = 1; t.did = [[0, 0], [0, 0], [0, 0], [0, 0]]; });

  /* ── routes ── */
  function route(i, u) { // u: height as a part of the whole way, 0 = the stream, 1 = the top
    var c = i - (n - 1) / 2, base = 310 + c * Math.min(150, 470 / Math.max(1, n - 1)), top = 310 + c * Math.min(48, 136 / Math.max(1, n - 1)), v = Math.min(1, u), e = v * v * .25 + v * .75;
    return [base + (top - base) * e + Math.sin(u * 9 + i * 1.9) * 20 * (1 - v) * Math.min(1, v * 5), 582 - 480 * v - (i % 2 ? 0 : 9) * v];
  }
  function at(t) { return route(t.i, t.x / N); }
  function pegs() {
    return T.map(function (t, i) {
      var d = '', dots = '', br = []; for (var s = 0; s <= 90; s++) { var e = route(i, s / 90); if (e[1] < 458 && e[1] > 372) br.push(e); } for (s = 0; s <= N; s++) { var p = route(i, s / N); d += (s ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); if (s && s < N) dots += C(p[0].toFixed(1), p[1].toFixed(1), wide ? 5 : 8, t.col.wash, wide ? 2 : 3); }
      /* the bridge of ice over the deep crack */
      var bd = 'M' + br.map(function (e) { return e[0].toFixed(1) + ' ' + e[1].toFixed(1); }).join('L'), rung = br.filter(function (e, j) { return j % 2 === 0; }).map(function (e) { return 'M' + (e[0] - 11).toFixed(1) + ' ' + (e[1] + 1).toFixed(1) + 'q11-6 22 0'; }).join('');
      return '<path d="' + bd + '" fill="none" stroke="' + K + '" stroke-width="38"/><path d="' + bd + '" fill="none" stroke="#DDF4FF" stroke-width="31"/><path d="' + rung + '" fill="none" stroke="#8CC6EA" stroke-width="3.5" stroke-linecap="round"/>' + '<path d="' + d + '" fill="none" stroke="#fff" stroke-width="' + (wide ? 5 : 9) + '" opacity=".75" stroke-linejoin="round"/>' + dots;
    }).join('');
  }
  function sky() {
    var c = [['#F9B9A4', '#FFF0CF'], ['#BFE3F1', '#FFF6DC'], ['#6FC0EC', '#E3F5FB'], ['#F9C07C', '#FFEBB5'], ['#B97BC0', '#FBB48E'], ['#1E2A63', '#7E6BC4']];
    return '<defs>' + c.map(function (x, i) { return '<linearGradient id="srk' + i + '" x1="0" y1="0" x2="0" y2="1"><stop offset=".25" stop-color="' + x[0] + '"/><stop offset=".8" stop-color="' + x[1] + '"/></linearGradient>'; }).join('') + '</defs>' + c.map(function (x, i) { return '<rect class="sr-sky" x="-600" y="-300" width="' + (W + 1200) + '" height="' + (H + 1200) + '" fill="url(#srk' + i + ')" opacity="' + (i ? 0 : 1) + '"/>'; }).join('');
  }
  function scene() {
    var s = sky(), i, x, y; s += '<g class="sr-stars" opacity="0">'; for (i = 0; i < 70; i++) { x = r2.int(-500, W + 500); y = r2.int(-200, wide ? 330 : 200); s += C(x, y, (1 + r2() * 2.4).toFixed(1), '#FFF6D2'); } s += '</g>';
    s += '<g class="sr-sun">' + C(0, 0, wide ? 40 : 24, '#FBE27D', 3.5) + '</g><g class="sr-moon" opacity="0">' + C(wide ? 1130 : 370, wide ? 70 : 44, wide ? 36 : 22, '#FFF6D2', 3.5) + C(wide ? 1118 : 364, wide ? 62 : 40, wide ? 7 : 4, '#E7D9A8') + C(wide ? 1142 : 377, wide ? 82 : 52, wide ? 10 : 6, '#E7D9A8') + '</g>';
    s += '<g transform="translate(' + ox + ' ' + oy + ') scale(' + k + ')">' +
      P('M-1900 470l170-170 90 80 150-190 130 150 90-70 160 190 130-240 120 130 110-90 170 200 140-160 110 90 150-180 120 130 140-150 160 170 130-120 170 190 140-210 150 220 150-130 150 180V900H-1900z', '#AEB3EA', 3.5) + P('M-1900 500l140-110 120 70 160-120 170 120 140-80 170 110 150-130 160 130 170-100 140 90 160-120 180 120 150-90 170 110 170-130 160 120 190-100 170 110V900H-1900z', '#8E9BDB', 3.5) +
      '<g class="sr-cl" fill="#fff" stroke="' + K + '" stroke-width="3"><path d="M20 176c-22 0-22-30 2-30 4-26 46-26 50-2 28-10 44 32 14 32z"/><path d="M560 150c-18 0-18-24 2-24 4-20 36-20 40-2 22-8 34 26 12 26z"/><path d="M-420 120c-26 0-26-34 2-34 4-30 52-30 58-2 30-12 48 36 16 36zM-200 60c-18 0-18-24 2-24 4-20 36-20 40-2 22-8 34 26 12 26z"/></g>' +
      mountain('srm') + P('M470 246l64-6 8 14-52 26z', '#C98B66') + eagle(518, 206, .8) +
      P('M-1900 520q300-40 700-8t700 0 500-10 520 6 700-6V900H-1900z', '#7CC48B') + pine(-40, 520, .9) + pine(-90, 528, 1.1) + pine(664, 512, 1) + pine(706, 524, 1.2) + pine(618, 520, .7) + (n < 5 ? pine(20, 516, .62) : '') + [[-240, 1.2], [-300, .9], [-420, 1.1], [-560, 1], [860, 1.1], [940, .9]].map(function (a) { return pine(a[0], 536, a[1]); }).join('') +
      tent(-8, 556, .74, '#F0719F') + tent(622, 556, .78, '#FBC94A') +
      '<g transform="translate(566 548)">' + P('M-16 6L16-2M-16-2L16 6', '', 6) + '<g class="sr-fire">' + P('M0-32c14 14 16 32 0 34-16-2-14-18-8-22 0 6 4 8 6 6 2-6-4-10 2-18z', '#F6AC80', 3) + '</g></g>' +
      '<path d="M-1900 572q60-12 120 0' + 't120 0'.repeat(30) + 'V2600H-1900z" fill="#5FB3E4" stroke="' + K + '" stroke-width="3.5"/><path d="M40 590q14-7 28 0t28 0M250 588q14-7 28 0t28 0M470 590q14-7 28 0t28 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" class="sr-wave"/>' +
      '<g class="sr-pole">' + P('M307 34h7v72h-7z', '#fff', 2.5) + '<g class="sr-flag">' + P('M314 36q18-9 34 0t30-2v28q-14 7-30 1t-34 1z', '#F0719F', 3) + '<path transform="translate(344 49) scale(.8)" d="' + STAR + '" fill="#FBE27D"/></g></g><g class="routes">' + pegs() + '</g><rect class="sr-dim" x="-1900" y="-300" width="4500" height="2900" fill="#1E2A63" opacity="0" pointer-events="none"/><g class="rope"></g><g class="crew"></g><g class="got"></g></g>';
    return s;
  }
  sv = g.svg(scene()); var $ = function (c) { return sv.querySelector(c); }, crew = $('.crew'), skies = sv.querySelectorAll('.sr-sky'), sun = $('.sr-sun');
  function look(t, m) { if (t.mood === m) return; t.mood = m; t.g.firstChild.innerHTML = put(L.creature('team' + t.n, face(t, m)), -size / 2, -size + 6, size); }
  T.forEach(function (t) { var e = document.createElementNS('http://www.w3.org/2000/svg', 'g'); e.innerHTML = '<g></g><g transform="translate(' + size * .3 + ' ' + -size * .12 + ')">' + C(0, 0, wide ? 11 : 17, '#fff', wide ? 2.5 : 4) + '<text y="' + (wide ? 5.5 : 9) + '" font-size="' + (wide ? 16 : 26) + '" font-weight="700" text-anchor="middle" fill="' + K + '">' + t.n + '</text></g>'; crew.appendChild(e); t.g = e; t.dy = 0; t.rot = 0; look(t, 'happy'); t.creature = L.creature('team' + t.n, face(t)); });
  function stand() { T.forEach(function (t) { var p = at(t); t.g.setAttribute('transform', 'translate(' + p[0].toFixed(1) + ' ' + (p[1] - t.dy).toFixed(1) + ') rotate(' + t.rot.toFixed(1) + ' 0 ' + -size * .4 + ')'); }); }
  /* the day goes by: dawn, day, evening, night */
  function light(p, now) {
    p = Math.max(0, Math.min(1, p)) * 5; skies.forEach(function (e, i) { e.style.transition = now ? 'none' : ''; e.setAttribute('opacity', i ? Math.max(0, Math.min(1, p - i + 1)) : 1); });
    var night = Math.max(0, p - 4); $('.sr-stars').setAttribute('opacity', night); $('.sr-moon').setAttribute('opacity', night > .5 ? 1 : 0); $('.sr-dim').setAttribute('opacity', night * .3);
    var a = p / 5; sun.setAttribute('transform', 'translate(' + (wide ? 610 + 560 * a : 30 + 360 * a) + ' ' + (wide ? 250 - Math.sin(a * 3.1) * 185 + a * 90 : 110 - Math.sin(a * 3.1) * 72 + a * 40) + ')'); sun.setAttribute('opacity', p > 4.4 ? 0 : 1);
  }

  /* ── the climb log on the left ── */
  pan = g.div('sr-pan', '', wide ? 20 : 6, wide ? 14 : 268, wide ? 552 : 408, wide ? 572 : 366);
  function page(html) { // the largest text that fits; the notes on wrong choices give way before the text gets small
    pan.innerHTML = html; var e = pan.querySelector('.sr-in'), notes = e.querySelector('.sr-why'), f; function big() { return pan.scrollHeight > pan.clientHeight + 1; }
    function fit(lo) { for (f = wide ? 20 : 16.5; e.style.fontSize = f + 'px', big() && f > lo; f -= .5); return !big(); }
    if (fit(wide ? (notes ? 16.5 : 15.5) : 14) && (wide || !big())) return; var q0 = e.querySelector('.sr-q.s'); if (notes) notes.remove(); else if (q0 && !q.pic) q0.remove();
    var pic = e.querySelector('.sr-pic svg'); for (var h = 180; pic && !fit(16.5) && h > 80; h -= 14) pic.style.maxHeight = h + 'px'; if (big()) fit(14);
  }
  function main(label, on) { return '<button type="button" class="llg-key llg-key--main sr-main" data-a="go"' + (on ? '' : ' disabled') + '>' + label + '</button>'; }
  function head(x) { return '<div class="sr-h"><b>Question ' + (round + 1) + ' of ' + ROUNDS + '</b><span>' + x + '</span></div>'; }
  function rows(kind) {
    return '<div class="sr-ts' + (n > 2 ? '' : ' few') + '">' + T.map(function (t, i) {
      var b = kind === 'sure' ? [1, 2, 3].map(function (c) { return '<button type="button" data-t="' + i + '" data-c="' + c + '" aria-pressed="' + (t.sure === c) + '" aria-label="' + t.name + ': ' + NAME[c] + '">' + chev(c) + '</button>'; }).join('') :
        '<em title="' + NAME[t.sure] + '">' + chev(t.sure) + '</em><button type="button" class="y" data-t="' + i + '" data-ok="1" aria-pressed="' + (t.ok === true) + '" aria-label="' + t.name + ' was right">' + TICK + '</button><button type="button" class="n" data-t="' + i + '" data-ok="0" aria-pressed="' + (t.ok === false) + '" aria-label="' + t.name + ' was wrong">' + CROSS + '</button>';
      return '<div class="sr-t" style="--c:' + t.col.wash + '"><b>' + (n > 2 && !wide ? t.n : t.name) + '</b>' + b + '</div>';
    }).join('') + '</div>';
  }
  function intro() {
    phase = 'set'; g.say('How sure are you? Your answer decides how you climb.');
    pan.className = 'sr-pan'; page('<div class="sr-in"><h3>Base camp</h3><p>Everyone gets the same question. Before you see the choices, hold up fingers:</p><div class="sr-rule">' + [1, 2, 3].map(function (c) { return '<div><i>' + c + '</i>' + chev(c) + '<b>' + NAME[c] + '</b><span class="u">right: up ' + UP[c] + '</span><span class="d">wrong: ' + (DOWN[c] ? 'down ' + DOWN[c] : 'stay') + '</span></div>'; }).join('') + '</div><p><b>Be honest.</b> Leap only when you can say the reason.</p><div class="sr-n"><b>Questions</b>' + [8, 10, 12].map(function (x) { return '<button type="button" class="llg-key" data-r="' + x + '" aria-pressed="' + (ROUNDS === x) + '">' + x + '</button>'; }).join('') + '</div></div>' + main('Start the climb', true));
  }
  /* teams say how sure they are before they see the choices, so the question must make sense alone */
  var NEEDS = /\bthese\b|which one\b|one of\b|\bchoices\b|closest|which (of|list|sentence|statement|pair|food chain|equation|expression|fraction|decimal|formula|story|question|problem|rectangle|picture|clue|change|job|calculation|rule|point|value|numbers?)\b|which (is|are) (always |never |also |not )?(true|false|safe|equal|the same|right|correct|larger|a|an)\b|which size/i;
  var asked = {};
  function usable(x) { var s = L.text(x.q); return s.length <= 130 && x.q.length < 420 && !NEEDS.test(s) && (!x.pic || wide); }
  function ask() {
    for (var i = 0; i < 40; i++) { q = g.deck.next(); if (usable(q)) break; }
    if (!usable(q)) { var z = g.rng.shuffle(g.pack.qs.filter(function (x) { return usable(x) && !asked[L.text(x.q)]; }))[0]; if (z) q = {id: 'q0', q: z.q, a: z.a, x: z.x, c: z.c, pic: z.pic, opts: g.rng.shuffle([{t: z.a, ok: true}].concat(z.w.map(function (w) { return {t: w[0], why: w[1]}; })))}; } // a phone has no room for big pictures
    asked[L.text(q.q)] = 1; T.forEach(function (t) { t.sure = 0; t.ok = null; look(t, 'happy'); }); phase = 'sure'; busy = false;
    g.hud('<span class="llg-pill">Question ' + (round + 1) + ' of ' + ROUNDS + '</span>'); g.say('Talk quietly. How sure are you? Show 1, 2 or 3 fingers.'); sure();
  }
  function Q() { return (q.pic ? '<div class="sr-pic' + (n > 4 ? ' low' : '') + '">' + q.pic + '</div>' : '') + '<p class="sr-q">' + q.q + '</p>'; }
  function sure() { page('<div class="sr-in">' + head(/^r/.test(q.id) ? 'It is back! How sure now?' : 'How sure are you?') + Q() + '<div class="sr-key">' + [1, 2, 3].map(function (c) { return '<span>' + chev(c) + NAME[c] + '</span>'; }).join('') + '</div>' + rows('sure') + '</div>' + main('Show the choices', T.every(function (t) { return t.sure; }))); }
  function choices() { phase = 'choose'; g.say('Write 1, 2, 3 or 4. Hold it up together.'); page('<div class="sr-in">' + head('Choose one') + Q() + '<div class="sr-o' + (q.pic && wide ? ' two' : '') + '">' + q.opts.map(function (o, i) { return '<div><i>' + (i + 1) + '</i><span>' + o.t + '</span></div>'; }).join('') + '</div></div>' + main('Show the answer', true)); }
  function mark() {
    phase = 'mark'; g.say('Who was right? Tap a tick or a cross for each team.');
    page('<div class="sr-in">' + head('The answer') + (q.pic ? '<div class="sr-qp"><div class="sr-pic">' + q.pic + '</div>' : '') + '<p class="sr-q s">' + q.q + '</p>' + (q.pic ? '</div>' : '') + '<div class="sr-a"><i>' + (q.opts.findIndex(function (o) { return o.ok; }) + 1) + '</i><div><b>' + q.a + '</b><p>' + q.x + '</p></div></div>' + (wide ? '<ul class="sr-why">' + q.opts.map(function (o, i) { return o.ok ? '' : '<li><i>' + (i + 1) + '</i><span><b>' + o.t + ':</b> ' + (o.why || '') + '</span></li>'; }).join('') + '</ul>' : '') + rows('mark') + '</div><div class="sr-two">' + '<button type="button" class="llg-key" data-a="all">All were right</button>' + main('Climb!', T.every(function (t) { return t.ok !== null; })) + '</div>');
  }

  /* ── moving ── */
  function walk(t, to, rope) { // hop peg by peg up, or slide down
    to = Math.max(0, to); var from = t.at, up = to > from, d = Math.abs(to - from); t.at = to; t.score = to; if (!d) { look(t, t.ok === false ? 'sad' : 'happy'); return g.wait(500); }
    look(t, up ? (d > 2 ? 'glad' : 'happy') : 'wow'); return new Promise(function (res) {
      var u = 0, dur = up ? (rope ? .5 : .42) * d : .34 * d + .2, off = g.loop(function (dt) {
        u = Math.min(1, u + dt / dur); var v = u * d, w = up ? Math.floor(v) + Math.min(1, (v % 1) * 1.25) : d * u * u; if (u === 1) w = d; t.x = from + (up ? w : -w); t.dy = up && !rope ? Math.sin(Math.min(1, (v % 1) * 1.25) * Math.PI) * 15 : 0; t.rot = up ? Math.sin(v * Math.PI) * 8 : Math.sin(u * 14) * 16; if (u === 1) { t.dy = t.rot = 0; }
        stand(); if (u < 1) return; off(); if (!up) { look(t, 'sad'); if (!to) splash(t); } else if (to >= N) { look(t, 'glad'); top(t, from); } res();
      });
    });
  }
  function px(p) { return [ox + p[0] * k, oy + p[1] * k]; }
  function splash(t) { var p = px(at(t)); g.sfx('bump'); g.float(p[0], p[1] - 20, 'Splash!', '#1A5E98'); }
  function top(t, from) { // steps past the top become stars
    var p = px(at(t)); g.ok(p[0], p[1] - 40, from < N ? 'The top!' : 'A star!'); for (var s = Math.max(N, from) + (from < N ? 0 : 1); s <= t.at; s++) { stars++; var a = stars * 2.4, r = 60 + stars * 7 % 90; var e = document.createElementNS('http://www.w3.org/2000/svg', 'g'); e.setAttribute('transform', 'translate(' + (310 + Math.cos(a) * r * 2.1).toFixed(0) + ' ' + (46 + Math.sin(a) * 34).toFixed(0) + ') scale(' + (wide ? 1.5 : 2.4) + ')'); e.innerHTML = '<path class="sr-got" d="' + STAR + '" fill="' + t.col.wash + '" stroke="' + K + '" stroke-width="2" stroke-linejoin="round"/>'; $('.got').appendChild(e); }
  }
  function climb() {
    if (busy) return; busy = true; phase = 'climb'; pan.querySelectorAll('button').forEach(function (b) { b.disabled = true; }); g.say('Up we go!'); g.sfx('up');
    var right = T.filter(function (t) { return t.ok; }).length; g.log({ok: right * 2 > n, q: (q.pic || '') + q.q, a: q.a, why: q.x, skill: q.c}); if (right * 2 <= n) g.deck.miss(q);
    Promise.all(T.map(function (t, i) { t.did[t.sure][0]++; if (t.ok) t.did[t.sure][1]++; return g.wait(i * 160).then(function () { var p = px(at(t)); g.float(p[0], p[1] - size * k - 6, t.ok ? '+' + UP[t.sure] : DOWN[t.sure] ? M + DOWN[t.sure] : '0', t.ok ? '#22693C' : '#A92B1E'); return walk(t, t.at + (t.ok ? UP[t.sure] : -DOWN[t.sure])); }); })).then(function () { round++; light(round / ROUNDS); return g.wait(500); }).then(function () { if (round < ROUNDS && ropeTime()) return; go(); });
  }
  /* rope help: a team far ahead may teach the last team, and both go up */
  var pair = null, ropes = 0;
  function ropeTime() {
    if (round < 2 || ropes >= 3) return false; var o = T.slice().sort(function (a, b) { return b.at - a.at; }), last = o[n - 1], lead = o.filter(function (t) { return t.rope && t.at - last.at >= 4; })[0]; if (!lead) return false;
    pair = [lead, last]; phase = 'rope'; busy = false; var a = at(lead), b = at(last), hy = size * .45; look(last, 'happy');
    $('.rope').innerHTML = P('M' + a[0] + ' ' + (a[1] - hy) + 'Q' + (a[0] + b[0]) / 2 + ' ' + ((a[1] + b[1]) / 2 + 40) + ' ' + b[0] + ' ' + (b[1] - hy), 'none', wide ? 9 : 15) + '<path d="M' + a[0] + ' ' + (a[1] - hy) + 'Q' + (a[0] + b[0]) / 2 + ' ' + ((a[1] + b[1]) / 2 + 40) + ' ' + b[0] + ' ' + (b[1] - hy) + '" fill="none" stroke="#FBE27D" stroke-width="' + (wide ? 4.5 : 8) + '" stroke-linecap="round"/>';
    g.say('Rope help! Will ' + lead.name + ' teach ' + last.name + '?');
    page('<div class="sr-in"><h3>Rope help</h3><div class="sr-duo"><span style="--c:' + lead.col.wash + '">' + lead.creature + '<b>' + lead.name + '</b></span><span style="--c:' + last.col.wash + '">' + last.creature + '<b>' + last.name + '</b></span></div><ol class="sr-ol"><li>' + lead.name + ' explains the reason for the last answer.</li><li>' + last.name + ' says it back in new words.</li><li>Pull! ' + last.name + ' goes up 2 and ' + lead.name + ' goes up 1.</li></ol><p class="sr-last"><b>' + q.a + '</b> ' + q.x + '</p></div><div class="sr-two"><button type="button" class="llg-key" data-a="skip">Not now</button>' + main('They did it. Pull!', true) + '</div>'); return true;
  }
  function face(t, m) { return {tone: t.tone, mood: m || 'glad', body: ['bean', 'ghost', 'drop', 'tall', 'box', 'cloud'][t.i], top: ['horns', 'antennae', 'leaf', 'tuft', 'none', 'crown'][t.i], eyes: [2, 2, 1, 2, 3, 2][t.i]}; }
  function pull(yes) {
    if (busy || phase !== 'rope') return; busy = true; var a = pair[0], b = pair[1]; $('.rope').innerHTML = ''; if (!yes) return go(); a.rope = 0; a.gave = 1; ropes++; g.sfx('whoosh'); pan.querySelectorAll('button').forEach(function (x) { x.disabled = true; });
    a.ok = b.ok = true; Promise.all([walk(b, b.at + 2, true), g.wait(300).then(function () { return walk(a, a.at + 1); })]).then(function () { return g.wait(500); }).then(go);
  }
  function go() { if (round >= ROUNDS) return finale(); ask(); }

  /* ── the end: who is highest, and whose judgement was good ── */
  function times(x) { return x === 1 ? '1 time' : x + ' times'; }
  function judge(t) {
    var d = t.did, w = d[1], c = d[2], l = d[3], s;
    if (l[0]) { s = 'You leapt ' + times(l[0]) + ' and were right ' + times(l[1]) + '. '; s += l[1] / l[0] > .66 ? (w[0] > 2 && w[1] / w[0] > .7 ? 'Your walks were right too. You know more than you think.' : 'Good judgement.') : 'Say the reason out loud before you leap.'; }
    else if (w[0] >= c[0]) { s = 'You walked ' + times(w[0]) + ' and were right ' + times(w[1]) + '. ' + (w[1] / w[0] > .6 ? 'You know more than you think. Try a leap.' : 'You knew when you were not sure.'); }
    else s = 'You climbed ' + times(c[0]) + ' and were right ' + times(c[1]) + '. ' + (c[1] / c[0] > .67 ? 'You could leap more often.' : 'Good to be careful.');
    return s;
  }
  function finale() {
    phase = 'end'; busy = true; light(1); pan.classList.add('is-off'); var hi = Math.max.apply(null, T.map(function (t) { return t.at; })), w = T.filter(function (t) { return t.at === hi; }); T.forEach(function (t) { look(t, t.at === hi ? 'glad' : 'happy'); t.score = t.at; }); g.say('Night on the mountain. What a climb!'); g.sfx('win');
    w.forEach(function (t) { var p = px(at(t)); g.burst(p[0], p[1] - 30, 22); });
    g.wait(1500).then(function () { return g.feedback({ok: true, title: w.length > 1 ? w.map(function (t) { return t.name; }).join(' and ') + ' share the highest place.' : w[0].name + ' climbed the highest.', why: 'Now look at something harder: how well did each team know what it knows?', next: 'See our judgement'}); }).then(function () {
      g.end({line: '<span class="sr-j">' + T.map(function (t) { return '<span style="--c:' + t.col.wash + '"><b>' + t.name + '</b>' + judge(t) + (t.gave ? ' Rope help given: thank you.' : '') + '</span>'; }).join('') + '</span>'});
    });
  }

  function act(a) { if (g.paused || busy) return; g.sfx('pop'); if (a === 'skip') return pull(false); if (a === 'all') { T.forEach(function (t) { t.ok = true; }); return mark(); } if (phase === 'set') { N = ROUNDS * 2 + 2; $('.routes').innerHTML = pegs(); stand(); ask(); } else if (phase === 'sure') { if (T.every(function (t) { return t.sure; })) choices(); } else if (phase === 'choose') mark(); else if (phase === 'mark') { if (T.every(function (t) { return t.ok !== null; })) climb(); } else if (phase === 'rope') pull(true); }
  g.on(pan, 'click', function (e) {
    var b = e.target.closest('button'); if (!b || b.disabled || g.paused || busy) return; var d = b.dataset;
    if (d.a) act(d.a); else if (d.r) { ROUNDS = +d.r; intro(); } else if (d.c) { T[+d.t].sure = +d.c; g.sfx('tick'); sure(); } else if (d.ok) { T[+d.t].ok = d.ok === '1'; g.sfx('tick'); mark(); }
  });
  g.key = function (key, e) { if ((key === 'Enter' || key === ' ') && e.target.tagName !== 'BUTTON') { e.preventDefault(); act('go'); } };
  g.bot = function (wrong) {
    if (busy) return false; if (phase === 'sure') T.forEach(function (t, i) { t.sure = 1 + (round + i) % 3; }), sure(); if (phase === 'mark') T.forEach(function (t, i) { t.ok = i === n - 1 ? round % 3 === 2 : !(wrong && !i || (round + i) % 5 === 4); }), mark(); act('go'); return true;
  };
  light(0, true); stand(); intro();
}

document.head.appendChild(L.h('style', '', '.sr-sky,.sr-stars,.sr-moon,.sr-dim{transition:opacity 1.6s}.sr-sun{transition:transform 1.6s}.sr-pan{display:flex;flex-direction:column;gap:10px;padding:16px 20px 18px;border:3.5px solid #1F2A2E;border-radius:24px;background:#FFFDF6;box-shadow:8px 8px 0 rgba(31,42,46,.28);overflow:hidden;transition:transform .8s,opacity .8s}.sr-pan.is-off{transform:translateX(-30px);opacity:0;pointer-events:none}.sr-in{flex:1;display:flex;flex-direction:column;justify-content:space-between;gap:.5em;font-size:20px;line-height:1.3}.sr-in h3{font-size:1.9em;line-height:1}.sr-h{display:flex;justify-content:space-between;gap:10px;align-items:center;font-weight:700}.sr-h span{padding:.1em .8em;border:2.5px solid #1F2A2E;border-radius:99px;background:#A6CBEE}.sr-pic{display:grid;place-items:center}.sr-pic svg{width:100%;height:auto;max-height:190px}.sr-pic.low svg{max-height:160px}.sr-o.two{grid-template-columns:1fr 1fr}.sr-qp{display:flex;align-items:center;gap:14px}.sr-qp .sr-pic{flex:0 1 46%}.sr-qp .sr-pic svg{max-height:150px}.sr-qp .sr-q{flex:1}.llg-look svg{display:block;max-height:120px;max-width:100%}.llg .sr-q{margin:auto 0;font:700 1.4em/1.25 Fraunces,Georgia,serif;text-wrap:balance}.llg .sr-q.s{margin:0;font-size:1.08em}' +
  '.sr-ch{display:block;width:1.5em;height:1.5em}.sr-key{display:flex;justify-content:center;gap:1.4em;font-weight:700;font-size:.95em}.sr-key span{display:flex;align-items:center;gap:.3em}.sr-ts{display:grid;grid-template-columns:1fr 1fr;gap:8px}.sr-ts.few{grid-template-columns:1fr}.sr-t{display:flex;align-items:center;gap:5px;padding:5px 7px 5px 11px;border:3px solid #1F2A2E;border-radius:15px;background:var(--c)}.sr-t b{flex:1;font-size:19px;white-space:nowrap}.sr-t button,.sr-t em{display:grid;place-items:center;width:44px;height:44px;padding:0;border:2.5px solid #1F2A2E;border-radius:11px;background:#fff;cursor:pointer;color:#1F2A2E}.sr-t em{width:36px;border-color:transparent;background:none}.few .sr-t button{width:92px}.sr-t button:hover{background:#FFF6D2}.sr-t button[aria-pressed=true]{background:#1F2A2E;color:#fff}.sr-t .y[aria-pressed=true]{background:#2F8F55}.sr-t .n[aria-pressed=true]{background:#C4442F}.sr-t .sr-ch{width:28px;height:28px}' +
  '.llg .sr-pan .llg-key{font-weight:700}.llg .sr-main{align-self:stretch;flex:1;color:#fff}.sr-pan>.sr-main{flex:none}.sr-main:disabled{opacity:.35}.sr-two{display:flex;gap:10px;flex:none}.sr-o{display:grid;gap:9px}.sr-o div{display:flex;align-items:center;gap:13px;min-height:62px;padding:7px 15px;border:3px solid #1F2A2E;border-radius:16px;font-weight:700;font-size:1.12em;line-height:1.18}.sr-o div:nth-child(1){background:#FBD3E3}.sr-o div:nth-child(2){background:#C9E1F6}.sr-o div:nth-child(3){background:#FCEDA9}.sr-o div:nth-child(4){background:#CBEBD2}.sr-in i:not(.llg-v){font-style:normal}.sr-o div>i,.sr-a>i,.sr-why li>i{display:grid;place-items:center;flex:none;width:1.7em;height:1.7em;border:2.5px solid #1F2A2E;border-radius:50%;background:#fff;font-weight:700}.sr-a{display:flex;align-items:center;gap:12px;padding:9px 14px;border:3px solid #1F2A2E;border-radius:16px;background:#CBEBD2}.sr-a b{font-size:1.25em;line-height:1.15}.llg .sr-why{display:grid;gap:.3em;padding:0;list-style:none;font-size:.86em;line-height:1.25}.sr-why li{display:flex;gap:.6em;align-items:center}.sr-why li>i{width:1.6em;height:1.6em;border-width:2px;background:#F6D3BD;font-size:.9em}' +
  '.sr-rule{display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px}.sr-rule div{display:grid;justify-items:center;gap:.12em;padding:.6em .3em;border:3px solid #1F2A2E;border-radius:18px;text-align:center}.sr-rule div:nth-child(1){background:#CBEBD2}.sr-rule div:nth-child(2){background:#FCEDA9}.sr-rule div:nth-child(3){background:#FBD3E3}.sr-rule i{font:700 2.2em/1 Fraunces,serif}.sr-rule .sr-ch{width:2.2em;height:2.2em}.sr-rule b{font-size:1.3em}.sr-rule .u{color:#22693C;font-weight:700}.sr-rule .d{color:#A92B1E;font-weight:700}.sr-n{display:flex;align-items:center;gap:10px}.sr-n .llg-key{min-height:46px;min-width:64px}.sr-duo{display:flex;justify-content:center;gap:16px}.sr-duo span{display:grid;justify-items:center;padding:8px 24px;border:3px solid #1F2A2E;border-radius:18px;background:var(--c)}.sr-duo svg{width:5.4em}.llg .sr-ol{padding-left:1.3em;font-size:1.08em}.sr-ol li{margin:.25em 0}.sr-last{padding:.5em .8em;border-radius:12px;background:#E5F6E9}' +
  '.sr-j{display:grid;gap:.38em;margin:.3em 0;font-size:.8em;line-height:1.28}.sr-j>span{padding:.4em .8em;border:2px solid #1F2A2E;border-radius:.8em;background:var(--c)}.sr-j b{margin-right:.5em}' +
  '.sr-flag{animation:srFlag 2.4s ease-in-out infinite;transform-origin:314px 50px}@keyframes srFlag{50%{transform:skewY(-5deg) scaleX(.94)}}.sr-fire{animation:srFire .5s ease-in-out infinite alternate;transform-origin:0 2px}@keyframes srFire{to{transform:scale(.9,1.14)}}.sr-cl{animation:srCl 26s ease-in-out infinite alternate}@keyframes srCl{to{transform:translateX(70px)}}.sr-eagle{animation:srEagle 3.4s ease-in-out infinite}@keyframes srEagle{50%{transform:translateY(-5px) rotate(-3deg)}}.sr-wing{animation:srWing 3.4s ease-in-out infinite;transform-origin:20px 0}@keyframes srWing{70%{transform:none}80%{transform:rotate(-38deg)}90%{transform:rotate(6deg)}}.sr-wave{animation:srWave 3s ease-in-out infinite alternate}@keyframes srWave{to{transform:translateX(24px)}}.sr-got{animation:srGot .7s cubic-bezier(.2,1.6,.4,1) both}@keyframes srGot{from{transform:scale(0) rotate(-90deg)}}' +
  '@container (max-width:640px){.sr-pic svg,.sr-pic.low svg{max-height:120px}.sr-pan{gap:6px;padding:8px 11px 11px;border-width:3px;border-radius:18px;box-shadow:none}.sr-pan .llg-key{min-height:44px;font-size:17px!important;padding:4px 14px}.sr-in{gap:.3em;line-height:1.22}.sr-t{padding:2px 4px 2px 8px;gap:3px}.sr-t b{font-size:16px}.sr-ts{gap:5px}.few .sr-t button{width:76px}.sr-t button{width:43px;height:40px}.sr-t em{width:30px}.sr-o{gap:5px}.sr-o div{min-height:42px;padding:3px 10px;gap:9px}.sr-rule{gap:6px}.sr-rule div{padding:.3em .1em;border-radius:13px;font-size:.92em}.sr-rule .sr-ch{width:1.5em;height:1.5em}.sr-rule i{font-size:1.6em}.sr-duo span{padding:3px 16px}.sr-duo svg{width:3.4em}.sr-key{gap:.9em}.sr-a{padding:4px 9px}.sr-j{font-size:.95em}}'));

L.game({
  id: 'summit-race', name: 'Summit Race', grades: '6 to 10', time: '15 to 20 min', tone: 'indigo', packs: true, players: {min: 2, max: 6, start: 4},
  goal: 'Every team answers the same question. The more sure you are, the higher you can climb, or fall.',
  how: ['Read the question. Show 1, 2 or 3 fingers: walk, climb or leap.', 'See the choices. Write your answer and hold it up together.', 'Right? Up you go. Wrong? A climb slips and a leap falls.'],
  levels: {bronze: 'Remember it', silver: 'Use it', gold: 'Think hard'}, keys: 'Enter presses the dark button.', sky: '#6FC0EC', start: start,
  cover: function (L) {
    var c = function (nm, x, y, s, o) { return put(L.creature(nm, o), x, y, s); };
    return '<svg viewBox="0 0 500 460" preserveAspectRatio="xMidYMid slice"><rect width="500" height="460" fill="#6FC0EC"/><rect y="180" width="500" height="280" fill="#BFE4F4"/>' + C(92, 86, 38, '#FBE27D', 4) + P('M-10 330l80-110 60 60 60-90 80 110 80-100 70 90 90-90v240H-10z', '#8E9BDB', 4) + '<g transform="translate(-14 14) scale(.86)">' + mountain('srcv') + P('M470 246l64-6 8 14-52 26z', '#C98B66') + eagle(518, 200, .95) + P('M307 14h8v92h-8z', '#fff', 3) + P('M315 16q22-11 42 0t36-2v36q-18 8-36 1t-42 1z', '#F0719F', 4) + '<path transform="translate(352 33)" d="' + STAR + '" fill="#FBE27D"/>' +
      P('M90 540L160 420 130 340 220 250 250 170 290 112M530 540L470 430 480 350 400 270 380 180 350 112', 'none', 5, 'stroke-dasharray="1 13"') + P('M-60 520q200-34 380-10t380-6v200H-60z', '#7CC48B', 4) + tent(70, 548, 1, '#F0719F') + pine(560, 520, 1.1) + pine(20, 530, 1) + '</g>' +
      c('sc1', 96, 262, 104, {tone: 'pink', mood: 'happy', body: 'bean', top: 'horns', eyes: 2}) + c('sc2', 300, 214, 100, {tone: 'yellow', mood: 'glad', body: 'drop', top: 'leaf', eyes: 1}) + c('sc3', 178, 128, 84, {tone: 'green', mood: 'wow', body: 'tall', top: 'tuft', eyes: 2}) + '<path d="M-10 436q30-14 60 0t60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0v40H-10z" fill="#5FB3E4" stroke="' + K + '" stroke-width="4"/></svg>';
  }
});
})();
