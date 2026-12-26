/* Boss Battle: the whole class together against one large monster, any topic, one screen and no devices. Talk to a partner, vote
   with fingers, and the teacher taps what most hands show. The more hands agree on a right answer, the harder it hits, so it
   pays to explain. A missed question comes back as a revenge question worth double. */
(function () {
'use strict';
var L = window.LLG, INK = '#1F2A2E', HP = {bronze: 170, silver: 180, gold: 195}, MAXQ = 15, K4 = w(4, '#1F2A2E'), HEARTS = 6, HIT = [10, 15, 20], AG = ['About half', 'Most of us', 'Everyone'];
function w(n, c) { return (c ? 'stroke="' + c + '" ' : '') + 'stroke-width="' + n + '"'; }
function P(d, f, x) { return '<path d="' + d + '" fill="' + (f || 'none') + '"' + (x ? ' ' + x : '') + '/>'; }
function N(d, n, c) { return P(d, 'none', w(n, c)); }
function C(x, y, r, f, x2) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"' + (x2 ? ' ' + x2 : '') + '/>'; }
function E(x, y, a, b, f, o) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + a + '" ry="' + b + '" fill="' + f + '"' + (o ? ' ' + o : '') + '/>'; }
function limb(d, col, w) { return P(d, 'none', 'stroke-width="' + (w + 10) + '"') + P(d, 'none', 'stroke="' + col + '" stroke-width="' + w + '"'); }
function part(cls, x, y, s) { return '<g class="' + cls + '" style="transform-origin:' + x + 'px ' + y + 'px">' + s + '</g>'; }

/* one face for all six, in seven moods. o: x y R gap n lid my mw fang */
function face(o, m) {
  var x = o.x, y = o.y, R = o.R, n = o.n || 2, xs = n === 1 ? [x] : n === 2 ? [x - o.gap, x + o.gap] : [x - o.gap * 1.55, x, x + o.gap * 1.55], s = '', my = y + (o.my || R + 18), k = o.mw || 1, red = '#A92B1E';
  s += '<g class="bb-eyes">' + xs.map((e, i) => {
    var d = n === 1 ? 0 : i < n / 2 ? 1 : -1; if (n === 3 && i === 1) d = 0;
    if (m === 'hurt') return P('M' + (e - R * .7 * (d || 1)) + ' ' + (y - R * .6) + 'L' + (e + R * .6 * (d || 1)) + ' ' + y + 'L' + (e - R * .7 * (d || 1)) + ' ' + (y + R * .6), 'none', w(7));
    if (m === 'laugh' || m === 'friend') return N('M' + (e - R * .85) + ' ' + (y + R * .35) + 'q' + R * .85 + ' ' + -R * 1.5 + ' ' + R * 1.7 + ' 0', 7);
    if (m === 'beaten') return C(e, y, R, '#fff') + N('M' + e + ' ' + y + 'q' + R * .3 + ' ' + -R * .3 + ' ' + R * .4 + ' ' + R * .1 + 'q-2 ' + R * .5 + ' ' + -R * .6 + ' ' + R * .4 + 'q' + -R * .5 + ' ' + -R * .6 + ' ' + R * .1 + ' ' + -R * 1.05 + 'q' + R * .7 + ' ' + -R * .2 + ' ' + R * .85 + ' ' + R * .5, 4);
    var p = m === 'angry' ? .4 : m === 'worried' ? .24 : .46;
    return C(e, y, R, '#fff') + '<g class="bb-pup">' + C(e - (m === 'worried' ? 0 : R * .18), y + R * .14, R * p, INK, 'stroke="none"') + C(e - R * .02, y - R * .05, R * p * .34, '#fff', 'stroke="none"') + '</g>' + (m === 'idle' ? P('M' + (e - R * .97) + ' ' + (y - R * .22) + 'A' + R + ' ' + R + ' 0 0 1 ' + (e + R * .97) + ' ' + (y - R * .22) + 'z', o.lid) : '');
  }).join('') + '</g>';
  if (m === 'angry') s += P('M' + (xs[0] - R * 1.1) + ' ' + (y - R * 1.35) + 'L' + (n === 1 ? x : xs[0] + R * .95) + ' ' + (y - R * .62) + (n === 1 ? 'L' : 'M') + (xs[n - 1] + R * 1.1) + ' ' + (y - R * 1.35) + (n === 1 ? '' : 'L' + (xs[n - 1] - R * .95) + ' ' + (y - R * .62)), 'none', w(11));
  if (m === 'worried') s += N('M' + (xs[0] - R) + ' ' + (y - R * 1.15) + 'l' + R * 1.2 + ' ' + -R * .5 + 'M' + (xs[n - 1] + R) + ' ' + (y - R * 1.15) + 'l' + -R * 1.2 + ' ' + -R * .5, 8) + P('M' + (xs[n - 1] + R * 1.7) + ' ' + (y - R) + 'q15 20 0 26q-15-6 0-26z', '#BFE4EE', 'class="bb-sweat"');
  var g = '<g transform="translate(' + x + ' ' + my + ') scale(' + k + ')">', fg = o.fang ? P('M-24 1l7 19 8-18zM24 1l-7 19-8-18z', '#fff', w(4)) : '';
  s += g + {
    idle: N('M-34 2q32 24 68-6', 7) + (o.fang ? P('M-20 9l6 17 9-14zM18 8l-3 18-12-13z', '#fff', w(4)) : P('M8 13l3 14 11-18z', '#fff', w(4))),
    angry: P('M-42 2q42-13 84 0l-5 27q-37 13-74 0z', red) + (o.fang ? P('M-36 2l8 20 9-23zM36 2l-8 20-9-23z', '#fff', w(4)) : P('M-41 3l8 11 9-13 8 12 9-13 7 12 9-12 8 12 9-13 8 13 9-10q-41-11-84 0z', '#fff', w(3.5))),
    laugh: P('M-44-5q44-9 88 0-1 49-44 49T-44-5z', red) + P('M-22 34q22-17 44 0-9 10-22 10t-22-10z', '#F0719F', w(4)) + (fg || P('M-34-6q34-6 68 0v10q-34 6-68 0z', '#fff', w(4))),
    hurt: N('M-34 14q8-15 17 0t17 0 17 0 17 0', 7), worried: E(0, 14, 15, 11, red),
    beaten: N('M-30 8q15-12 30 0t30 0', 7) + P('M4 9q-1 25 12 24t9-24z', '#F0719F', w(4)), friend: P('M-40-2h80q-3 40-40 40T-40-2z', red)
  }[m] + '</g>';
  return s + '<g fill="#F0719F" stroke="none" opacity=".5">' + E(xs[0] - R * 1.1, my, 13, 8, '#F0719F') + E(xs[n - 1] + R * 1.1, my, 13, 8, '#F0719F') + '</g>';
}
function fur(cx, cy, a, b, n, d) { for (var s = '', i = 0; i < n; i++) { var t = i / n * 6.2832, u = (i + .5) / n * 6.2832, v = (i + 1) / n * 6.2832, p = (q, k) => (cx + (a + k) * Math.cos(q)).toFixed(1) + ' ' + (cy + (b + k) * Math.sin(q)).toFixed(1); s += (i ? '' : 'M' + p(t, 0)) + 'Q' + p(t + (u - t) * .4, d * .3) + ' ' + p(u + (v - u) * .3, d) + 'Q' + p(u + (v - u) * .8, d * .2) + ' ' + p(v, 0); } return s + 'z'; }
function dots(a, f) { return a.map(p => C(p[0], p[1], p[2], f, 'stroke="none"')).join(''); }

/* ── the six bosses, 400 by 400, feet on y = 390 ── */
var BOSS = [
  {name: 'Grumblecake', tone: 'pink', say: ['I am ten layers of trouble!', 'My icing!', 'More sprinkles for me!'], f: {x: 200, y: 168, R: 25, gap: 40, lid: '#F29BC3', my: 48}, sky: ['#CDEEF3', '#FFE3EE'], land: 'sweet',
    shot: C(20, 20, 13, '#F0719F') + N('M9 15l5 4M20 9l2 6M28 20l-5 4M16 28l5-3', 4, '#FBE27D'),
    draw: () => {
      var cane = d => limb(d, '#fff', 20) + P(d, 'none', 'stroke="#F3706A" stroke-width="20" stroke-dasharray="13 15" stroke-linecap="butt"'), i, pl = '', sp = '';
      for (i = 0; i < 8; i++) pl += 'M' + (112 + i * 25) + ' 268L' + (134 + i * 19) + ' 384';
      [[106, 222, 30], [150, 252, 80], [262, 248, 20], [300, 216, 100], [128, 136, 60], [284, 142, 10], [180, 84, 40], [226, 94, 120], [238, 258, 60], [84, 240, 110]].forEach((p, i) => { sp += '<rect x="' + (p[0] - 9) + '" y="' + (p[1] - 3.5) + '" width="18" height="8" rx="4" stroke-width="3" fill="' + ['#FBE27D', '#A6CBEE', '#ADDCB9', '#fff'][i % 4] + '" transform="rotate(' + p[2] + ' ' + p[0] + ' ' + p[1] + ')"/>'; });
      return E(150, 386, 34, 14, '#F3706A') + E(250, 386, 34, 14, '#F3706A') + part('bb-al', 100, 290, cane('M104 290C50 296 26 250 34 206C38 180 70 178 74 204')) + part('bb-ar', 300, 290, cane('M296 290C350 296 374 250 366 206C362 180 330 178 326 204')) +
        P('M88 262H312L282 382Q200 397 118 382z', '#A6CBEE') + P(pl, 'none', 'stroke-width="4" opacity=".55"') +
        P('M58 240c0-28 28-46 64-46h156c36 0 64 18 64 46 0 28-22 38-40 34-8 16-34 16-44 2-10 16-36 16-48 0-12 16-38 16-50 0-10 14-36 14-46-2-26 6-56-4-56-34z', '#F5B8D3') + P('M90 194c-4-64 46-88 110-88s114 24 110 88c-2 26-36 30-110 30s-108-4-110-30z', '#FBD3E3') + P('M138 112c-2-38 32-48 60-74 10 18 66 32 64 74-2 18-26 20-62 20s-60-2-62-20z', '#F5B8D3') +
        part('bb-top', 200, 60, P('M204 30Q206 6 230-4', 'none') + C(202, 40, 23, '#E8413C') + N('M190 34q4-9 13-9', 6, '#fff')) + sp;
    }},
  {name: 'Inkabod', tone: 'purple', say: ['Eight arms. Zero worries!', 'Ouch, my best tentacle!', 'Splat! Lovely.'], f: {x: 200, y: 178, R: 30, gap: 44, lid: '#A98BDD', my: 52}, sky: ['#8FD8E8', '#4FA9CC'], land: 'sea',
    shot: P('M20 5q14 4 14 16 0 13-14 14T6 21Q6 8 20 5z', '#3E3560') + dots([[14, 16, 3.5]], '#fff'),
    draw: () => {
      var T = [['M128 262C70 270 30 300 40 350C46 376 76 370 70 348', 128, 262], ['M150 284C110 310 96 340 100 374C104 392 130 388 126 370', 150, 284], ['M182 292C172 330 160 350 166 380', 182, 292], ['M272 262C330 270 370 300 360 350C354 376 324 370 330 348', 272, 262], ['M250 284C290 310 304 340 300 374C296 392 270 388 274 370', 250, 284], ['M218 292C228 330 240 350 234 380', 218, 292]];
      return part('bb-al', 118, 240, limb('M118 236C60 232 26 196 34 150C38 124 66 128 62 150', '#CDB6F1', 26)) + part('bb-ar', 282, 240, limb('M282 236C340 232 374 196 366 150C362 124 334 128 338 150', '#CDB6F1', 26)) +
        T.map((t, i) => part('bb-tent', t[1], t[2], limb(t[0], i % 2 ? '#CDB6F1' : '#BCA0EA', 25) + P(t[0], 'none', 'stroke="#F5B8D3" stroke-width="7" stroke-dasharray="1 17"'))).join('') +
        P('M112 150C70 132 50 92 62 60C96 66 124 92 134 122z', '#BCA0EA') + P('M288 150C330 132 350 92 338 60C304 66 276 92 266 122z', '#BCA0EA') + P('M96 226C78 116 128 44 200 44S322 116 304 226Q306 298 200 298T96 226z', '#CDB6F1') + '<g opacity=".4">' + dots([[130, 118, 13], [156, 88, 8], [268, 104, 14], [246, 76, 7], [118, 216, 9], [284, 222, 11]], '#6A32B0') + '</g>' +
        part('bb-top', 206, 56, '<g transform="rotate(9 206 50)">' + P('M150 52h112q8 0 8 8t-8 8H150q-8 0-8-8t8-8z', '#34506B') + P('M166 52L162-14q44-10 88 0l-4 66z', '#34506B') + P('M165 34q41 8 82 0v18h-81z', '#F3706A') + '</g>');
    }, over: () => C(244, 178, 38, 'none', w(9, '#C98A12')) + P('M280 190Q300 240 272 282', 'none', 'stroke="#C98A12" stroke-width="5" stroke-dasharray="3 9"')},
  {name: 'Toastatron', tone: 'teal', say: ['You are toast!', 'My crumbs!', 'Extra crispy power!'], f: {x: 200, y: 226, R: 29, gap: 46, lid: '#6FC0B9', my: 50}, sky: ['#FFE9B8', '#FFF6DF'], land: 'kitchen',
    shot: P('M8 12q-4-9 6-9h14q10 0 6 9v18q0 4-4 4H12q-4 0-4-4z', '#E9B76B') + P('M14 13h13v14H14z', '#FBE27D', 'stroke="none"'),
    draw: () => {
      var toast = (x, c) => '<g class="' + c + '">' + P('M' + x + ' 180V72q-16-6-12-26 4-18 26-18h34q22 0 26 18 4 20-12 26v108z', '#E9B76B') + P('M' + (x + 12) + ' 170V66q-14-6-10-16 3-8 14-8h28q11 0 14 8 4 10-10 16v104z', '#F9DFA6', 'stroke="none"') + '</g>', spring = (x, d) => { var s = 'M' + x + ' 250', i; for (i = 0; i < 6; i++) s += 'l' + d * 11 + ' ' + (i % 2 ? 30 : -30); return s; };
      return toast(118, 'bb-t1') + toast(214, 'bb-t2') + part('bb-al', 78, 250, N(spring(78, -1), 8) + P('M20 268q-26-10-20-40 4-22 24-20 4-18 20-14 16 6 8 32 10 34-12 42-10 4-20 0z', '#F3706A')) + part('bb-ar', 322, 250, N(spring(322, 1), 8) + P('M380 268q26-10 20-40-4-22-24-20-4-18-20-14-16 6-8 32-10 34 12 42 10 4 20 0z', '#F3706A')) +
        C(118, 376, 18, '#34506B') + C(282, 376, 18, '#34506B') + P('M72 184q0-32 34-32h188q34 0 34 32v150q0 32-32 32H104q-32 0-32-32z', '#99D6D1') + P('M72 316h256v18q0 32-32 32H104q-32 0-32-32z', '#6FC0B9') + P('M112 152h72v13h-72zM216 152h72v13h-72z', INK) + C(130, 340, 13, '#FBE27D') + N('M130 340l5-8', 4) + N('M170 340h90', 8, '#fff') + P('M92 190q2-18 20-18', 'none', 'stroke="#fff" stroke-width="9" opacity=".8"');
    }},
  {name: 'Count Cactula', tone: 'green', say: ['Good evening. Prickly, yes?', 'You bent my spikes!', 'More water! More power!'], f: {x: 200, y: 158, R: 24, gap: 34, lid: '#7DBE8E', my: 42, fang: 1, mw: .9}, sky: ['#BBA7E6', '#F9C6A8'], land: 'desert',
    shot: P('M4 20L36 10 30 20l6 10z', '#ADDCB9'),
    draw: () => {
      var i, sp = '', rib = 'M170 66V326M200 50V326M230 66V326'; [[150, 100], [246, 90], [152, 222], [248, 230], [184, 252], [216, 280], [150, 286], [250, 292], [200, 84], [176, 312]].forEach(p => { sp += 'M' + p[0] + ' ' + p[1] + 'l-7-9M' + p[0] + ' ' + p[1] + 'l8-8M' + p[0] + ' ' + p[1] + 'v-12'; });
      return part('bb-cape', 200, 180, P('M200 210C150 190 100 130 64 62C60 130 70 190 88 220C60 270 44 320 40 376Q74 356 98 378Q148 350 200 378Q252 350 302 378Q326 356 360 376C356 320 340 270 312 220C330 190 340 130 336 62C300 130 250 190 200 210z', '#5B2A9A') + P('M200 214C156 196 112 146 84 104C88 152 100 192 116 222H284C300 192 312 152 316 104C288 146 244 196 200 214z', '#E8413C')) +
        part('bb-al', 130, 250, limb('M140 252H112Q82 250 82 220V196', '#8FCB9F', 34) + N('M82 178l-7-12M92 176l6-12M70 200l-12-5', 4)) + part('bb-ar', 270, 250, limb('M260 252H288Q318 250 318 220V196', '#8FCB9F', 34) + N('M318 178l7-12M308 176l-6-12M330 200l12-5', 4)) +
        P('M132 344V112Q132 40 200 40T268 112V344z', '#ADDCB9') + P(rib, 'none', 'stroke="#22693C" stroke-width="4" opacity=".3"') + N(sp, 4) +
        P('M200 206l-34-15v32zM200 206l34-15v32z', '#E8413C', 'transform="translate(0 32)"') + C(200, 238, 8, '#FBE27D') + P('M110 338H290L274 384Q200 398 126 384z', '#F6AC80') + P('M100 318H300V344H100z', '#F29A66') +
        part('bb-top', 200, 40, [0, 72, 144, 216, 288].map(a => '<ellipse cx="200" cy="14" rx="12" ry="17" fill="#F0719F" transform="rotate(' + a + ' 200 32)"/>').join('') + C(200, 32, 10, '#FBE27D'));
    }},
  {name: 'Thunderpuff', tone: 'indigo', say: ['Did you bring an umbrella?', 'Hey! I am only fluff!', 'Boom! That felt good.'], f: {x: 200, y: 196, R: 30, gap: 46, lid: '#8A91D6', my: 52}, sky: ['#7F9CCB', '#DCE9F5'], land: 'hills',
    shot: P('M24 3L8 23h10l-4 15 18-21H21z', '#FBD34D'),
    draw: () => {
      var drops = ''; [120, 160, 200, 240, 280].forEach((x, i) => { drops += P('M' + x + ' 292q12 18 0 24q-12-6 0-24z', '#A6CBEE', 'class="bb-drop" style="animation-delay:-' + (i * .37 % 1.4).toFixed(2) + 's" stroke-width="4"'); });
      return drops + limb('M160 280V340', '#8A91D6', 15) + limb('M240 280V340', '#8A91D6', 15) + P('M138 330h40v34q0 26-26 26h-36q-6-22 22-28z', '#FBD34D') + P('M262 330h-40v34q0 26 26 26h36q6-22-22-28z', '#FBD34D') +
        [['bb-al', 84, 1], ['bb-ar', 316, -1]].map(p => { var z = p[2]; return part(p[0], p[1], 250, '<g transform="translate(' + p[1] + ' 250) scale(' + z + ' 1)">' + P('M-30-196L-78-112h27l-13 52 56-76h-27l25-60z', '#FBD34D') + limb('M6 0C-40 4-58-24-54-58', '#8A91D6', 20) + '</g>'); }).join('') +
        P('M92 288c-54 0-72-66-24-90-16-58 44-90 82-66 20-54 106-56 126-2 46-20 92 22 74 68 46 22 32 90-22 90-16 20-46 20-60 4-18 22-56 22-72 0-18 18-52 18-64 0-10 8-28 8-40-4z', '#AEB3EA') + P('M90 262c26 14 40 4 48-6M262 262c18 14 38 12 52 0M96 196c-4-18 8-34 24-38M176 128c12-14 34-16 46-6', 'none', 'stroke="#fff" stroke-width="9" opacity=".75"') +
        part('bb-top', 200, 90, P('M200 96c-20-8-24-26-12-38-14-4-14-24 4-26 4-18 34-16 34 4 18 2 18 24 2 28 4 16-8 32-28 32z', '#C7CAF2'));
    }},
  {name: 'Brrnard', tone: 'blue', say: ['Who wants a brain freeze?', 'My fluffy coat!', 'Two scoops of trouble!'], f: {x: 200, y: 150, R: 27, gap: 38, lid: '#8DB9E2', my: 46}, sky: ['#A6CBEE', '#EAF5FC'], land: 'snow',
    shot: C(20, 20, 14, '#fff') + N('M12 17q4-7 11-7', 4, '#A6CBEE'),
    draw: () => {
      return E(148, 382, 42, 16, '#A6CBEE') + E(252, 382, 42, 16, '#A6CBEE') + P('M128 78C84 72 66 40 78 10 104 16 142 34 156 58zM272 78C316 72 334 40 322 10 296 16 258 34 244 58z', '#FFF0C2') +
        part('bb-ar', 300, 220, limb('M296 226C350 230 368 200 358 164', '#F4F8FC', 44) + C(354, 150, 26, '#A6CBEE')) + P(fur(200, 246, 122, 128, 30, 15), '#F4F8FC') + P(fur(200, 142, 98, 90, 24, 14), '#F4F8FC') + P('M200 84C226 66 274 90 274 142S240 214 200 214 126 192 126 142 174 66 200 84z', '#A6CBEE') +
        E(200, 306, 66, 54, '#DCEAF7', 'stroke="none"') + P('M108 218Q200 262 292 218L296 244Q200 290 104 244z', '#F3706A') + N('M140 232l-5 25M182 242l-2 26M224 242l3 26M264 230l5 25', 9, '#fff') + P('M244 250l36 78-30 10-34-74z', '#F3706A') +
        part('bb-al', 100, 240, P('M22 160L52 250 74 156z', '#E9B76B') + N('M32 180l36 22M66 172l-30 32', 3.5) + P('M14 160q-4-24 16-30 0-30 30-28 26 2 24 28 16 10 2 32z', '#F5B8D3') + C(48, 100, 9, '#E8413C') + limb('M106 236C84 262 66 260 56 236', '#F4F8FC', 44) + C(54, 224, 25, '#A6CBEE'));
    }}
];
var KIDS = [['pink', 'blob', 'bunny', 2], ['yellow', 'cloud', 'antennae', 1], ['green', 'bean', 'leaf', 2], ['orange', 'drop', 'horns', 3], ['purple', 'star', 'tuft', 2]];
function kid(i, m) { var k = KIDS[i]; return L.creature('class' + i, {tone: k[0], body: k[1], top: k[2], eyes: k[3], mood: m}); }
function art(b, m, cls) { return '<svg class="bb-svg ' + (cls || '') + '" viewBox="0 -20 400 420" aria-hidden="true"><g stroke="' + INK + '" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><g class="bb-all" style="transform-origin:200px 390px">' + b.draw() + '<g class="bb-face">' + face(b.f, m) + '</g>' + (b.over ? b.over() : '') + '</g></g></svg>'; }
/* a hand with 1 to 4 fingers up */
function hand(n) { var f = '', i, h = [26, 32, 30, 22]; for (i = 0; i < 4; i++) f += i < n ? '<rect x="' + (17 + i * 9.6) + '" y="' + (32 - h[i]) + '" width="9.6" height="' + (h[i] + 10) + '" rx="4.8"/>' : '<rect x="' + (17 + i * 9.6) + '" y="28" width="9.6" height="15" rx="4.8"/>'; return '<svg viewBox="0 0 62 66" class="bb-hand"><g fill="#F7CFA6" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round">' + f + '<path d="M17 36V50Q17 63 34 63H40Q56 63 56 48V36z"/><path d="M17 50Q4 44 5 34 11 29 17 37L32 45Q35 52 28 53z"/></g></svg>'; }
var IC = {
  shield: '<path d="M20 3l15 5v11c0 9-7 15-15 18C12 34 5 28 5 19V8z" fill="#A6CBEE"/><path d="M20 10v19M11 17h18" stroke="#fff" stroke-width="4"/>', heal: '<path d="M20 35C4 24 3 14 8 9c4-4 10-2 12 3 2-5 8-7 12-3 5 5 4 15-12 26z" fill="#F3706A"/><path d="M20 15v12M14 21h12" stroke="#fff" stroke-width="4"/>',
  two: '<rect x="4" y="6" width="32" height="12" rx="4" fill="#FFF6D2"/><rect x="4" y="23" width="32" height="12" rx="4" fill="#FFF6D2"/><path d="M9 4l22 16M31 4L9 20M9 21l22 16M31 21L9 37" stroke="#E8413C" stroke-width="3.5"/>', dbl: '<path d="M14 4l3.4 7.4 8 .8-6 5.4 1.8 8L14 21.4 6.8 25.6l1.8-8-6-5.4 8-.8z" fill="#FBD34D"/><path d="M27 15l3 6.5 7 .7-5.2 4.7 1.5 7L27 30.3 20.8 34l1.5-7-5.3-4.8 7-.7z" fill="#FBD34D"/>'
}, HELP = [['shield', 'Shield', 'stops 1 attack'], ['heal', 'Heal', '+2 hearts'], ['two', 'Cut two', '2 wrong ones'], ['dbl', 'Double', 'next hit × 2']];
function ic(k) { return '<svg viewBox="0 0 40 40" class="bb-ic"><g fill="none" stroke="' + INK + '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">' + IC[k] + '</g></svg>'; }
function heart(f) { return '<svg viewBox="0 0 40 38" class="bb-h' + (f ? '' : ' off') + '"><path d="M20 35C4 24 3 14 8 9c4-4 10-2 12 3 2-5 8-7 12-3 5 5 4 15-12 26z" fill="' + (f ? '#F3706A' : '#fff') + '" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/></svg>'; }
function key() { return '<svg viewBox="0 0 44 24" class="bb-kic"><path d="M20 9h21v7h-4v5h-6v-5H20a9 9 0 1 1 0-7z" fill="#FBD34D" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/><circle cx="11" cy="12.5" r="2.6" fill="' + INK + '"/></svg>'; }

/* where each boss lives: sky, two hills, a few props */
var PX = [-330, -60, 330, 706, 1220, 1420];
function land(b, W, gy) {
  var s = '', i, k = b.land, M = (x, y) => 'M' + x + ' ' + (gy + y), hill = (y, a, f) => P(M(-900, y) + 'q300-' + a + ' 700 0t700-' + a / 2 + ' 700 0 700 0V1600H-900z', f, K4), each = f => '<g ' + K4 + ' stroke-linejoin="round" stroke-linecap="round">' + PX.map(f).join('') + '</g>',
    many = (n, y, cls, st) => { for (var o = '', j = 0; j < n; j++) o += C((j * 173) % 1300 - 40, y, 5 + j % 4 * 3, '#fff', 'opacity=".7" class="' + cls + '" style="animation-delay:-' + (j * 1.3 % 9).toFixed(1) + 's"'); return o; }, sun = (x, y, z) => C(x, y, z, '#FBE27D', K4),
    cloud = [[60, 30, 2], [540, 70, 1.6], [1090, 10, 1.8], [-300, 120, 2.4]].map(c => '<path class="bb-cl" transform="translate(' + c[0] + ' ' + c[1] + ') scale(' + c[2] + ')" d="M0 40c-24 0-26-30-2-32C4-14 40-14 46 6c22-10 40 12 26 26 0 6-6 8-12 8z" fill="#fff" opacity=".85"/>').join('');
  if (k === 'sweet') s = sun(120, 90, 46) + cloud + hill(-90, 90, '#F9C9DD') + each((x, i) => N(M(x, -26) + 'v-110', 12) + C(x, gy - 160, 40, ['#F6AC80', '#CDB6F1', '#99D6D1'][i % 3]) + N(M(x, -160) + 'q14-14 20 4t-22 20-28-20 18-36 40 10', 6, '#fff')) + hill(-20, 40, '#ADDCB9');
  else if (k === 'sea') s = P('M-200-600L200-600 60 1200H-500zM500-600h260l-60 1800H280zM1100-600h300l80 1800H1000z', '#fff', 'opacity=".13"') + hill(-80, 80, '#4C9DBF') + each((x, i) => part('bb-weed', x, gy, limb(M(x, 10) + 'q-30-50 0-90t0-80', i % 2 ? '#F0719F' : '#8FCB9F', 16))) + hill(-14, 30, '#F3DDA2') + many(12, 520, 'bb-bub');
  else if (k === 'kitchen') { for (i = -20; i < 40; i++) s += '<rect x="' + (i * 60 - 200) + '" y="-600" width="30" height="' + (gy + 560) + '" fill="#FBE27D" opacity=".38"/>'; s += '<g ' + K4 + '>' + P('M700 30h190v170H700z', '#BFE4EE') + P('M795 30v170M700 115h190', 'none') + N('M680 200h230', 12) + '</g>' + P(M(-900, -40) + 'H2200V1600H-900z', '#F6AC80', K4) + P(M(-900, -40) + 'H2200v34H-900z', '#FFF6D2', K4); }
  else if (k === 'desert') s = sun(1130, 110, 62) + P(M(-300, -60) + 'l60-190h120l70 190z' + M(560, -50) + 'l40-150h170l60 150z' + M(1190, -40) + 'l50-220h130l80 220z', '#EE9A78', K4) + hill(-74, 50, '#F6B98A') + each((x, i) => i % 2 ? '' : limb(M(x, 0) + 'v-90' + M(x, -36) + 'h26v-26', '#8FCB9F', 16)) + hill(-14, 30, '#F9DFA6');
  else if (k === 'hills') s = cloud + hill(-120, 160, '#8FBFA8') + hill(-60, 80, '#9FD3AE') + each(x => N(M(x, 6) + 'v-60', 12) + P(M(x - 38, -40) + 'l38-96 38 96z', '#5FAE86')) + hill(-10, 30, '#BFE4A8');
  else s = P(M(-500, -40) + 'l260-300 200 230 180-170 260 250 230-290 220 260 200-210 330 260z', '#8FB6DC', K4) + P(M(-240, -340) + 'l-52 60 30 14 24-16 24 18 28-20z' + M(630, -320) + 'l-46 58 26 12 22-14 22 16 26-18z', '#fff') + hill(-40, 60, '#DCEAF7') + each(x => N(M(x, 6) + 'v-40', 11) + P(M(x - 40, -26) + 'l40-60 40 60z' + M(x - 30, -62) + 'l30-54 30 54z', '#7DB59A') + P(M(x - 13, -94) + 'l13-22 13 22-13 6z', '#fff')) + hill(-8, 26, '#fff') + many(16, -20, 'bb-snow');
  return '<defs><linearGradient id="bbsky" x2="0" y2="1"><stop offset=".3" stop-color="' + b.sky[0] + '"/><stop offset=".8" stop-color="' + b.sky[1] + '"/></linearGradient></defs><rect x="-900" y="-700" width="' + (W + 1800) + '" height="' + (gy + 760) + '" fill="url(#bbsky)"/>' + s;
}

/* a pair of coordinates, or a fraction and the full stop after it, never breaks over two lines */
function nb(s) { return String(s).replace(/\(([^()<>]{1,7}), ([^()<>]{1,7})\)/g, '($1,&nbsp;$2)').replace(/(<span class="llg-fr">.*?<\/span><\/span>|<span style="display:inline-flex.*?\)<\/span><\/span>)((?:<(em|i) class="llg-v">[^<]*<\/\3>)?[.,?!;:]?)/g, function (m, a, b) { return b ? '<span style="white-space:nowrap">' + m + '</span>' : m; }); }
function start(g) {
  var W = g.W, wide = g.wide, r = g.rng, S = {m: 'pick'}, busy = false, b, hp, max = HP[g.level] || 180, hearts = HEARTS, power = 0, keys = 1, fresh = 0, used = {}, on = {}, asked = 0, right = 0, back = [], q, sel = -1, wind = false, fixed = 0, bad = false;
  var CX = wide ? 960 : 296, CY = wide ? 260 : 150, KX = wide ? 170 : 86, KY = wide ? 520 : 222, sv = g.svg(''), el = {}, TALK = ['Think first. Then tell your partner your answer and why.', 'Which answer is surely wrong? Tell your partner why.', 'Explain your choice in your own words.', 'Do you both agree? If not, who has the better reason?'];

  /* ── choose a boss ── */
  function pick() {
    sv.innerHTML = land(BOSS[4], W, wide ? 540 : 600); g.say('Which boss? Vote with 1 to 6 fingers.'); var cw = wide ? 372 : 198, ch = wide ? 284 : 204;
    el.pick = BOSS.map((x, i) => { var e = g.div('bb-pick', '', wide ? 24 + (i % 3) * 390 : 8 + (i % 2) * 206, wide ? 10 + Math.floor(i / 3) * 296 : 8 + Math.floor(i / 2) * 211, cw, ch); e.innerHTML = '<button type="button" data-boss="' + i + '" style="--c:' + L.tones[x.tone].wash + ';--s:' + L.tones[x.tone].soft + '"><i>' + (i + 1) + '</i>' + art(x, 'idle') + '<b>' + x.name + '</b></button>'; return e; });
  }
  function begin(i) {
    if (S.m !== 'pick') return; b = BOSS[i]; hp = max; el.pick.forEach(e => { e.remove(); }); sv.innerHTML = land(b, W, wide ? 486 : 262); g.sfx('up'); S.m = 'go';
    el.boss = g.div('bb-boss', art(b, 'idle'), wide ? 742 : 184, wide ? 42 : 34, wide ? 436 : 226, wide ? 458 : 237); el.bar = g.div('bb-bar', '<b></b><div class="bb-hp"><i class="lag"></i><i class="now"></i><span></span></div>', wide ? 712 : 8, wide ? 12 : 6, wide ? 472 : 404, wide ? 38 : 28); el.bar.firstChild.textContent = b.name;
    el.pow = g.div('bb-pow', '', wide ? 1022 : 292, wide ? 56 : 37, wide ? 162 : 120); el.say = g.div('bb-say', '', wide ? 704 : 8, wide ? 62 : 42, wide ? 178 : 172); el.say.hidden = true;
    el.kids = g.div('bb-kids', '', wide ? 14 : 4, wide ? 488 : 196, wide ? 312 : 176, wide ? 104 : 62); el.h = g.div('bb-hearts', '', wide ? 336 : 8, wide ? 492 : 166, wide ? 226 : 170); el.help = g.div('bb-help', '', wide ? 574 : 6, wide ? 488 : 574, wide ? 612 : 408, wide ? 106 : 62); el.card = g.div('bb-card', '', wide ? 20 : 8, wide ? 12 : 262, wide ? 676 : 404, wide ? 462 : 306);
    if (!g.still) el.boss.animate([{transform: 'translateY(-560px)'}, {transform: 'translateY(0)', offset: .7}, {transform: 'scale(1.08,.9) translateY(24px)', offset: .8}, {transform: 'none'}], {duration: 800, easing: 'ease-in'});
    kids('wow'); stats(); talk(b.say[0]); g.wait(g.still ? 100 : 850).then(() => { g.sfx('bump'); next(); });
  }
  function mood(m) { el.boss.querySelector('.bb-face').innerHTML = face(b.f, m); }
  function rest() { return hp <= 0 ? 'beaten' : hp < max * .28 ? 'worried' : power ? 'angry' : 'idle'; }
  function kids(m) { el.kids.innerHTML = KIDS.slice(0, wide ? 5 : 4).map((t, i) => '<span style="--d:-' + i * .47 + 's">' + kid(i, m === 'talk' ? (i % 2 ? 'glad' : 'happy') : m) + (m === 'talk' ? '<svg class="bb-chat" viewBox="0 0 40 32"><path d="M4 4h32v18H18l-8 8v-8H4z" fill="#fff" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/><path d="M12 13h.1M20 13h.1M28 13h.1" stroke="' + INK + '" stroke-width="4.5" stroke-linecap="round"/></svg>' : '') + '</span>').join('') + (on.shield ? '<em class="bb-dome"></em>' : ''); el.kids.classList.toggle('gold', !!on.dbl); }
  function talk(t) { el.say.textContent = t; el.say.hidden = false; var id = talk.id = (talk.id || 0) + 1; g.wait(3200).then(() => { if (talk.id === id) el.say.hidden = true; }); }
  function stats() {
    var p = Math.max(0, hp) / max * 100; el.bar.querySelector('.now').style.width = el.bar.querySelector('.lag').style.width = p + '%'; el.bar.querySelector('span').textContent = Math.max(0, hp) + ' / ' + max; el.bar.style.setProperty('--h', p > 55 ? '#6CC287' : p > 28 ? '#FBC74D' : '#F3706A');
    var c = Math.min(2, power + 1); el.pow.innerHTML = 'Next attack ' + heart(1) + (c > 1 ? heart(1) : ''); el.pow.classList.toggle('hot', c > 1);
    for (var s = '', i = 0; i < HEARTS; i++) s += heart(i < hearts); el.h.innerHTML = '<b>Our hearts</b><div role="img" aria-label="' + hearts + ' hearts left">' + s + '</div>';
    var can = !busy && (S.m === 'talk' || S.m === 'vote');
    el.help.innerHTML = '<p>' + (keys ? key().repeat(keys) + '<b>' + (keys === 1 ? '1 key' : keys + ' keys') + ': unlock a helper together</b>' : '<b>2 right answers win a key</b>') + '</p>' + HELP.map(h => { var k = h[0], u = used[k], a = on[k], off = u || !keys || !can || k === 'heal' && hearts === HEARTS || k === 'two' && S.cut; return '<button type="button" data-help="' + k + '" class="' + (a ? 'act' : u ? 'used' : '') + '"' + (off ? ' disabled' : '') + '>' + ic(k) + '<span><b>' + h[1] + '</b><small>' + (a ? 'Ready!' : u ? 'Used' : h[2]) + '</small></span></button>'; }).join('');
    el.help.classList.toggle('live', keys > 0 && can);
    g.hud('<span class="llg-pill">' + Math.max(1, asked) + ' of ' + MAXQ + '</span>');
  }

  /* ── one question: talk, vote, see what happens ── */
  function next() {
    if (hp <= 0 || hearts <= 0 || asked >= MAXQ) return finish();
    asked++; var room = MAXQ - asked + 1, rev = null; if (back.length && (back[0].at <= asked || room <= back.length)) rev = back.shift();
    q = rev ? {q: rev.q.q, a: rev.q.a, x: rev.q.x, c: rev.q.c, pic: rev.q.pic, opts: r.shuffle(rev.q.opts), rev: rev} : g.deck.next(); sel = -1; S = {m: 'talk'}; busy = false; mood(rest()); kids('talk'); draw(); stats();
    if (rev) { talk('Not that one again!'); g.sfx('up'); } if (!g.still) el.card.animate([{transform: 'translateX(-60px) rotate(-2deg)', opacity: 0}, {transform: 'none', opacity: 1}], {duration: 320, easing: 'ease-out'});
  }
  function fit(e, hi, lo) { for (var f = hi; f >= lo; f--) { e.style.fontSize = f + 'px'; if (e.scrollHeight <= e.clientHeight + 1 && e.scrollWidth <= e.clientWidth + 1) break; } }
  function draw(res) {
    fresh = Date.now();
    var cat = g.pack.cats.filter(c => c.id === q.c)[0], h = '<div class="bb-band' + (res ? res.ok ? ' ok' : ' no' : q.rev ? ' rev' : '') + '"><b>' + (res ? res.head : q.rev ? 'Revenge question' : 'Question ' + asked) + '</b><span>' + (res ? res.tag : q.rev ? 'counts double' : cat ? cat.name : '') + '</span></div><div class="bb-body' + (q.pic ? ' pic' + (!res && q.opts.every(o => L.text(o.t).length < 15) ? ' big' : '') : '') + '"><p class="bb-q">' + nb(q.q) + '</p>' + (q.pic ? '<div class="bb-pic">' + q.pic + '</div>' : '');
    if (res) h += '<div class="bb-rows">' + (res.ok ? '' : row(q.opts[sel], sel, 'no', q.opts[sel].why)) + row(q.opts[res.k], res.k, 'ok', q.x) + '</div>';
    else h += '<div class="bb-opts">' + q.opts.map((o, i) => '<button type="button" data-o="' + i + '" aria-pressed="' + (sel === i) + '"' + (o.cut ? ' disabled class="cut"' : '') + ' aria-label="' + (i + 1) + ' fingers: ' + L.esc(L.text(o.t)) + '">' + hand(i + 1) + '<span>' + nb(o.t) + '</span></button>').join('') + '</div>';
    h += '</div><div class="bb-ctl">' + (S.m === 'talk' ? '<span class="bb-tip">Talk to your partner</span><button type="button" class="llg-key llg-key--main" data-a="vote">Vote now</button>' : S.m === 'vote' ? (sel < 0 ? '<span class="bb-tip">Tap the choice most hands show</span><button type="button" class="llg-key" data-a="talk">Talk again</button>' : '<span class="bb-tip s">Who chose it?</span>' + AG.map((t, i) => '<button type="button" class="llg-key bb-ag" data-ag="' + i + '"><b>' + t + '</b><small>hits ' + dmg(i) + '</small></button>').join('')) : S.m === 'why' ? '<span class="bb-tip">' + (res.ok ? 'Who can explain it?' : hp > 0 && hearts > 0 && asked < MAXQ && !q.rev ? 'It comes back later. Remember why!' : 'Say the reason in your own words.') + '</span><button type="button" class="llg-key llg-key--main" data-a="next">' + (hp <= 0 || asked >= MAXQ || hearts <= 0 ? 'Finish' : 'Next') + '</button>' : '') + '</div>';
    el.card.innerHTML = h; fit(el.card.querySelector('.bb-body'), wide ? 34 : 21, wide ? 18 : 12);
    g.say(S.m === 'talk' ? TALK[(asked - 1) % TALK.length] : S.m === 'vote' ? (sel < 0 ? '3, 2, 1, hands up! Show 1, 2, 3 or 4 fingers.' : 'How many hands agree? More hands, harder hit.') : S.m === 'why' ? (res.ok ? 'A hit! Say the reason out loud.' : 'Read the reason together.') : '');
  }
  function row(o, i, c, why) { return '<div class="bb-res ' + c + '">' + hand(i + 1) + '<div><b>' + (c === 'ok' ? '✓ ' : '✗ ') + o.t + '</b><p>' + nb(why || '') + '</p></div></div>'; }
  function dmg(i) { return HIT[i] * (q.rev ? 2 : 1) * (on.dbl ? 2 : 1); }
  function vote() { if (busy || S.m !== 'talk') return; S.m = 'vote'; g.sfx('pop'); kids('wow'); draw(); stats(); }
  function choose(i) { if (busy || S.m !== 'talk' && S.m !== 'vote' || !q.opts[i] || q.opts[i].cut) return; S.m = 'vote'; sel = i; g.sfx('pop'); draw(); stats(); }
  function helper(k) {
    if (busy || !keys || used[k] || S.m !== 'talk' && S.m !== 'vote' || k === 'heal' && hearts === HEARTS) return; keys--; used[k] = 1; g.sfx('coin');
    if (k === 'heal') { hearts = Math.min(HEARTS, hearts + 2); g.ok(wide ? 440 : 90, wide ? 520 : 180, '+2 hearts'); }
    else if (k === 'two') { r.shuffle(q.opts.filter(o => !o.ok)).slice(0, 2).forEach(o => { o.cut = 1; }); S.cut = 1; if (sel >= 0 && q.opts[sel].cut) sel = -1; draw(); }
    else { on[k] = 1; g.burst(KX, KY, 14); if (sel >= 0) draw(); }
    kids(S.m === 'talk' ? 'talk' : 'glad'); stats();
  }
  /* something flies from a to b; resolves when it lands */
  function fly(html, x0, y0, x1, y1, o) {
    var e = g.div('bb-shot', html, x0, y0), s = o.s || 1; e.style.width = e.style.height = 40 * s + 'px'; e.style.margin = -20 * s + 'px'; if (g.still || !e.animate) { g.wait(200).then(() => { e.remove(); }); return; }
    var dx = x1 - x0, dy = y1 - y0; e.style.opacity = 0; g.wait(o.d || 0).then(() => { e.style.opacity = 1; e.animate([{transform: 'none'}, {transform: 'translate(' + dx * .5 + 'px,' + (dy * .5 - (o.up || 150)) + 'px) rotate(' + (o.rot || 300) + 'deg)', easing: 'ease-in'}, {transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(' + 2 * (o.rot || 300) + 'deg)'}], {duration: o.t || 620, easing: 'ease-out'}); return g.wait((o.t || 620) - 20); }).then(() => { e.remove(); });
  }
  function wrap(s) { return '<svg viewBox="0 0 40 40"><g stroke="' + INK + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" fill="none">' + s + '</g></svg>'; }
  function fire(i) {
    if (busy || S.m !== 'vote' || sel < 0) return; busy = true; var o = q.opts[sel], k = q.opts.findIndex(x => x.ok), d = dmg(i), n = [3, 5, 9][i], j; stats(); el.card.querySelectorAll('.bb-ctl button').forEach(x => { x.disabled = true; });
    if (!q.rev) q.log = g.log({ok: !!o.ok, q: (q.pic ? '<span class="bb-rev">' + q.pic + '</span>' : '') + q.q, a: q.a, you: o.t, why: q.x, skill: q.c}); else if (o.ok) { fixed++; q.rev.q.log.why = (q.x || '') + ' (Right the second time.)'; }
    var res = {ok: !!o.ok, k: k};
    if (o.ok) {
      kids('glad'); el.kids.classList.add('jump'); var star = '<path d="M20 2l5 12 13 1-10 8 3 13-11-7-11 7 3-13L2 15l13-1z" fill="COL"/>', col = ['#FBD34D', '#F5B8D3', '#ADDCB9', '#A6CBEE', '#F6AC80'];
      for (j = 0; j < n; j++) fly(wrap(star.replace('COL', col[j % 5])), KX + (j % 5 - 2) * (wide ? 56 : 34), KY, CX + (r() - .5) * 110, CY + (r() - .5) * 100, {d: j * 70, s: wide ? 1.3 + (i === 2 ? .5 : 0) : .8, up: 120 + j * 12}); g.sfx('whoosh');
      g.wait(560 + n * 35).then(() => { hp = Math.max(0, hp - d); right++; power = 0; var was = on.dbl; on.dbl = 0; mood('hurt'); shake('hurt'); g.ok(CX, CY - 30, L.MINUS + d); stats(); if (hp > 0) talk(b.say[1]); if (q.rev && hearts < HEARTS) { hearts++; g.float(wide ? 440 : 90, wide ? 540 : 180, '+1 heart', '#A92B1E'); } if (right % 2 === 0 && keys + Object.keys(used).length < 4) { keys++; g.float(wide ? 860 : 200, wide ? 500 : 580, 'A new key!', '#8A5A00'); }
        res.head = i === 2 ? 'Everyone! What a hit!' : 'A hit!'; res.tag = L.MINUS + d + (was ? ' (double)' : ''); return g.wait(g.still ? 500 : 1050); }).then(() => { el.kids.classList.remove('jump'); mood(rest()); show(res); if (hp <= 0) fall(); });
    } else {
      var cost = Math.min(2, power + 1), sh = on.shield; mood('laugh'); el.boss.classList.add('atk'); g.sfx('no'); g.wait(520).then(() => { shake('lunge'); for (j = 0; j < 4 + cost * 3; j++) fly(wrap(b.shot), CX - 90, CY - 30, KX + (r() - .5) * (wide ? 240 : 130), KY + (sh ? -46 : 6), {d: j * 60, s: wide ? 1.3 : .8, up: 60 + r.int(0, 90), rot: -200}); return g.wait(780); }).then(() => {
        if (sh) { on.shield = 0; g.sfx('tick'); g.float(KX, KY - 60, 'Blocked!', '#1A5E98'); } else { hearts = Math.max(0, hearts - cost); g.no(); g.float(KX, KY - 50, L.MINUS + cost + (cost > 1 ? ' hearts' : ' heart'), '#A92B1E'); }
        power++; kids(sh ? 'glad' : 'sad'); talk(b.say[2]); if (!q.rev) back.push({at: asked + 4, q: q}); q.opts.forEach(x => { x.cut = 0; }); stats(); res.head = b.name + ' powers up!'; res.tag = sh ? 'shield used' : L.MINUS + cost + (cost > 1 ? ' hearts' : ' heart'); return g.wait(g.still ? 400 : 900);
      }).then(() => { el.boss.classList.remove('atk'); mood(rest()); if (hearts <= 0 && !wind && asked < MAXQ) { wind = true; hearts = 3; power = 0; back.forEach(x => { x.at = 0; }); g.ok(wide ? 440 : 90, wide ? 500 : 180, 'Second wind!'); res.head = 'Second wind: 3 hearts!'; res.tag = 'one more chance'; kids('glad'); } show(res); });
    }
  }
  function show(res) { S.m = 'why'; busy = false; draw(res); stats(); }
  function shake(k) { if (g.still || !el.boss.animate) return; el.boss.animate(k === 'hurt' ? [{transform: 'none'}, {transform: 'translateX(34px) rotate(8deg) scale(.94)'}, {transform: 'translateX(-14px) rotate(-5deg)'}, {transform: 'translateX(8px) rotate(3deg)'}, {transform: 'none'}] : [{transform: 'none'}, {transform: 'translateX(30px) scale(.95,1.05)', offset: .3}, {transform: 'translateX(-70px) scale(1.14)', offset: .6}, {transform: 'none'}], {duration: k === 'hurt' ? 620 : 760, easing: 'ease-out'}); }
  function fall() { mood('beaten'); el.boss.classList.add('down'); g.sfx('win'); g.burst(CX, CY, 30); talk('You win! Friends?'); kids('glad'); el.kids.classList.add('jump'); }
  function finish() {
    if (S.m === 'over') return; S.m = 'over'; var won = hp <= 0, left = Math.round(hp / max * 100);
    g.end({teams: false, stars: won ? (wind || hearts < 2 ? 2 : 3) : 1, pic: art(b, won ? 'friend' : 'laugh', 'end'), title: won ? 'The class wins!' : left <= 25 ? 'So close!' : b.name + ' wins this time',
      line: (won ? b.name + ' wants to be friends now. You needed ' + asked + ' questions and kept ' + hearts + (hearts === 1 ? ' heart.' : ' hearts.') : b.name + ' has ' + hp + ' of ' + max + ' strength left. Talk about these questions, then try again.') + (fixed ? ' You put ' + fixed + (fixed > 1 ? ' missed questions' : ' missed question') + ' right.' : '')});
  }

  g.on(g.el, 'click', ev => { var t = ev.target.closest('button'); if (!t || g.paused || t.disabled) return; var d = t.dataset; if (d.a && (ev.detail > 1 || Date.now() - fresh < 380)) return; /* a double tap must not press the next button too */ if (d.boss) begin(+d.boss); else if (d.o) choose(+d.o); else if (d.ag) fire(+d.ag); else if (d.help) helper(d.help); else if (d.a === 'vote') vote(); else if (d.a === 'talk') { S.m = 'talk'; sel = -1; kids('talk'); draw(); stats(); } else if (d.a === 'next' && S.m === 'why') { S.m = 'go'; next(); } });
  g.key = (k, e) => { if (e.repeat) return; if (S.m === 'pick') { if (/^[1-6]$/.test(k)) begin(+k - 1); } else if (/^[1-4]$/.test(k)) choose(+k - 1); else if (k === 'Enter' && e.target.tagName !== 'BUTTON') { if (S.m === 'vote') fire(0); else { var m = el.card && el.card.querySelector('.llg-key--main'); if (m) m.click(); } } };
  g.bot = wrong => {
    if (wrong) bad = true; if (busy || S.m === 'go') return false; if (S.m === 'pick') { begin(r.int(0, 5)); return true; } if (S.m === 'talk') { if (keys && asked % 3 === 0) { var h = HELP.filter(x => !used[x[0]] && !(x[0] === 'heal' && hearts === HEARTS))[0]; if (h) helper(h[0]); } vote(); return true; }
    if (S.m === 'vote') { if (sel < 0) choose(q.opts.findIndex(o => !!o.ok === !bad && !o.cut)); else { bad = false; fire(asked % 3); } return true; } if (S.m === 'why') { S.m = 'go'; next(); return true; } return false;
  };
  g.bot.peek = () => { return q.opts.map(o => o.ok ? 1 : 0); };
  pick();
}

document.head.appendChild(L.h('style', '', ('.bb-svg{display:block;@V;overflow:visible}.bb-all{@NbbB 3s @E}@keyframes bbB{50%{@Tscale(1.025,.975)}}.bb-al{@NbbL 2.6s @E}@keyframes bbL{50%{@Trotate(9deg)}}.bb-ar{@NbbR 2.6s @E -.4s}@keyframes bbR{50%{@Trotate(-9deg)}}.atk .bb-al,.atk .bb-ar{animation-duration:.35s}.bb-tent{@NbbR 3.2s @E}.bb-tent:nth-of-type(odd){animation-name:bbL;animation-delay:-1.2s}.bb-top{@NbbT 2.2s @E}@keyframes bbT{50%{@Trotate(5deg) translateY(-3px)}}.bb-cape{@NbbC 3.4s @E}@keyframes bbC{50%{@TscaleX(1.05)}}.bb-t1,.bb-t2{@NbbPop 2.8s @E}.bb-t2{animation-delay:-1.2s}@keyframes bbPop{0%,60%,100%{@TtranslateY(26px)}75%{@TtranslateY(-14px)}}' +
  '.bb-pup{@NbbP 5s @E}@keyframes bbP{0%,40%,100%{@Tnone}50%,70%{@TtranslateX(7px)}}.bb-drop{@NbbD 1.4s linear infinite}@keyframes bbD{to{@TtranslateY(80px);opacity:0}}.bb-sweat{@NbbD 1.6s linear infinite}.bb-cl{@NbbCl 40s @E alternate}@keyframes bbCl{to{translate:120px 0}}.bb-weed{@NbbL 4s @E}.bb-bub{@NbbU 8s linear infinite}@keyframes bbU{to{@TtranslateY(-640px);opacity:.2}}.bb-snow{@NbbSn 9s linear infinite}@keyframes bbSn{to{@Ttranslate(50px,660px)}}' +
  '.bb-pick @U{@O;display:flex;flex-direction:column;align-items:center;@V;@P8px 8px 6px;@B;@R26px;@Glinear-gradient(var(--s) 58%,var(--c) 58%);@S0 6px 0 #1F2A2E;cursor:pointer}.bb-pick @U:hover,.bb-pick @U:focus-visible{@TtranslateY(-5px) rotate(-1deg)}.bb-pick svg{flex:1;@M0}.bb-pick b{@P0 16px;@B;@R99px;@G#fff;font:700 26px/1.35 @Z}.bb-pick i{@A;left:12px;top:10px;@C;width:50px;height:50px;@B;@R50%;@G#fff;font:700 30px/1 @Z}' +
  '.bb-boss{transform-origin:50% 95%;z-index:2}.bb-boss .bb-svg{transition:transform .8s;transform-origin:50% 96%}.bb-boss.down .bb-svg{@Tscale(.66) rotate(-5deg)}.bb-bar{@X;gap:12px;z-index:4}.bb-bar>b{@P0 14px;@B;@R99px;@G#fff;font:700 23px/1.45 @Z;white-space:nowrap}.bb-hp{@O;flex:1;height:36px;border:3.5px solid #1F2A2E;@R99px;@G#fff;overflow:hidden}.bb-hp i{@A;inset:0 auto 0 0;transition:width .3s}.bb-hp .lag{@G#F9D5CF;transition:width 1.1s .3s}.bb-hp .now{@Gvar(--h);@Sinset 0 -9px 0 rgba(31,42,46,.12)}.bb-hp span{@A;inset:0;@C;@F21px;@W}' +
  '.bb-pow{@X;@H;gap:4px;@P3px 8px;@B;@R99px;@G#fff;@F19px;@W;@L1.2;white-space:nowrap;z-index:4;width:auto!important}.bb-pow svg{width:24px}.bb-pow.hot{@G#FBC74D;@NllgBob 1s infinite}.bb-say{z-index:12;@P10px 14px;@B;@R20px 20px 4px 20px;@G#fff;font:700 21px/1.18 @Z;text-align:center}' +
  '.bb-kids{display:flex;align-items:flex-end;z-index:3}.bb-kids span{@O;flex:1}.bb-kids .llg-creature{width:100%;height:auto;@NllgBob 2.4s var(--d) @E}.bb-kids.jump .llg-creature{animation-duration:.45s}.bb-kids.gold .llg-creature{filter:drop-shadow(0 0 7px #FBD34D) drop-shadow(0 0 3px #C98A12)}.bb-chat{@A;right:2px;top:-17px;width:30px;@NbbChat 2.4s var(--d) infinite}@keyframes bbChat{0%,45%{opacity:1;@Tnone}60%,90%{opacity:0;@Tscale(.6)}}.bb-dome{@A;inset:-34px -8px -14px;border:4px solid #1A5E98;@R50% 50% 12% 12%;@Grgba(166,203,238,.38)}' +
  '.bb-hearts{@P7px 12px 9px;@B;@R18px;@G#fff;text-align:center;@F20px;@L1.2}.bb-hearts div{display:flex;@H;gap:2px;margin-top:4px}.bb-h{width:32px}.bb-hearts .off{opacity:.4}.bb-help{display:grid;grid-template-columns:repeat(4,1fr);align-content:end;gap:5px 8px;z-index:4}.bb-help p{grid-column:1/-1;justify-self:center;@X;gap:6px;@P1px 14px;border:2.5px solid #1F2A2E;@R99px;@G#fff;@F19px;@L1.3}.bb-help.live p{@G#FFF0B8}.bb-kic{width:34px}.bb-help @U{@X;gap:5px;height:72px;@P4px 5px;@B;@R16px;@G#fff;text-align:left;cursor:pointer;@S0 4px 0 #1F2A2E}.bb-help @U b{display:block;@F19px;@L1.05}.bb-help small{display:block;@F17px;white-space:nowrap;@L1.05}.bb-ic{flex:none;width:34px}.bb-help @U:disabled{cursor:default;@G#EDEAE2;@Snone}.bb-help @U:disabled .bb-ic{opacity:.5}.bb-help .act,.bb-help .act:disabled{@G#FBD34D}.bb-help .act .bb-ic{opacity:1!important}.bb-help .used{opacity:.6}.bb-help @U:not(:disabled):hover{@G#FFF6D2}' +
  '.bb-card{display:flex;flex-direction:column;@B;@R22px;@G#fff;@S7px 7px 0 rgba(31,42,46,.3);overflow:hidden;z-index:6}.bb-band{@X;justify-content:space-between;gap:12px;@P5px 20px;border-bottom:3px solid #1F2A2E;@Gvar(--g-wash);@F24px;@L1.3}.bb-band b{font-family:@Z}.bb-band span{@W;text-align:right}.bb-band.rev{@G#FBD34D}.bb-band.ok{@G#8FD3A2}.bb-band.no{@G#F6AC80}.bb-body{flex:1;@M0;display:flex;flex-direction:column;@H;gap:.4em;@P9px 20px;overflow:hidden}.llg .bb-q{font:700 .96em/1.2 @Z;text-wrap:balance}.bb-pic{@C}.bb-pic svg{max-height:210px;width:100%;max-width:100%}' +
  '.bb-opts{display:grid;gap:.26em}.bb-opts @U{@X;gap:.5em;@M1.9em;@P.06em .6em;@B;@R15px;@Gvar(--o);@F.84em!important;@W!important;@L1.12!important;text-align:left;cursor:pointer}.bb-opts @U:nth-child(1){--o:#FDEAF3}.bb-opts @U:nth-child(2){--o:#E4F0FB}.bb-opts @U:nth-child(3){--o:#FFF6D2}.bb-opts @U:nth-child(4){--o:#E5F6E9}.pic{display:grid;grid-template:auto 1fr/1.5fr 1fr;}.pic.big{grid-template-columns:1fr 1.5fr}.pic .bb-q{grid-column:1/3}.pic .bb-opts{order:1;align-content:center}.pic .bb-pic{order:2}.bb-opts [aria-pressed=true]{@G#FBD34D;@S0 0 0 3px #1F2A2E}.bb-opts .cut{opacity:.28;text-decoration:line-through}.bb-opts @U>span{text-wrap:balance}.bb-hand{flex:none;height:1.72em;width:1.62em}' +
  '.bb-ctl{@X;@H;gap:10px;@M76px;@P6px 14px 11px;border-top:3px dashed #C9BFA9;@G#FBF6EC}.bb-tip{flex:1;@F24px;@W;@L1.15}.bb-tip.s{@F21px}.llg .bb-ctl .llg-key{@W;@L1.1}.llg .bb-ctl .llg-key--main{color:#fff;min-width:150px;@F25px!important}.bb-ag{flex-direction:column;gap:0!important;min-width:140px;@P5px 10px!important}.bb-ag b{@F21px}.bb-ag small{@F19px;font-weight:400}.bb-ag[data-ag="1"]{@G#FFF0B8}.bb-ag[data-ag="2"]{@G#FBD34D}' +
  '.bb-rows{display:grid;gap:.4em}.pic .bb-rows{order:1;align-content:center}.bb-rev svg{display:block;width:auto;height:6.4em;max-width:100%}.bb-res{display:flex;gap:.6em;align-items:flex-start;@P.4em .7em;@B;@R16px;@F.86em;@L1.24}.bb-res.ok{@G#E0F5E6}.bb-res.no{@G#FEEBDF}.bb-res b{font-family:"Atkinson Hyperlegible",sans-serif}.bb-shot{z-index:25;pointer-events:none}.bb-shot svg{@V;overflow:visible}.llg-end-pic .bb-svg{aspect-ratio:1/1.05;max-height:60cqh}' +
  '@container (max-width:640px){.pic .bb-pic svg{max-height:140px}.bb-pick @U{@P4px;@R18px}.bb-pick b{@F18px;@P0 10px}.bb-pick i{width:36px;height:36px;@F21px;left:7px;top:7px}.bb-bar{gap:6px}.bb-bar>b{@F17px;@P0 9px}.bb-hp{height:27px;border-width:3px}.bb-hp span{@F16px}.bb-pow{@F15px;@P1px 7px;@Q;left:auto!important;right:8px}.bb-pow svg{width:17px}.bb-say{@F16.5px;@P7px 10px}.bb-hearts{@P2px 6px;@Q;@F15px}.bb-hearts b{display:none}.bb-hearts div{margin:0}.bb-h{width:23px}.bb-chat{width:20px;top:-12px}.bb-dome{inset:-14px -3px -6px}' +
  '.bb-help{gap:3px 5px}.bb-help p{display:none}.bb-help @U{flex-direction:column;@H;gap:0;height:60px;@P2px;text-align:center}.bb-help.live @U:not(:disabled){@G#FFF0B8}.bb-help @U b{@F15.5px}.bb-help small{display:none}.bb-ic{width:27px}.bb-card{@R16px;@S4px 4px 0 rgba(31,42,46,.3)}.bb-band{@F16.5px;@P3px 12px}.bb-body{@P6px 10px}.bb-opts @U{@Q;@R11px;@M33px}.bb-ctl{gap:6px;@M56px;@P4px 8px 8px}.bb-tip{@F16.5px}.bb-tip.s{display:none}.bb-ctl .llg-key{@M46px;@P4px 12px;@F17px!important}.llg .bb-ctl .llg-key--main{min-width:110px;@F18px!important}.bb-ag{flex:1;min-width:0;@P3px!important}.bb-ag b{@F16.5px}.bb-ag small{@F15px}.bb-res{@Q;@R12px}}').replace(/@[A-Z]/g, k => { return {'@H': 'justify-content:center', '@O': 'position:relative', '@V': 'width:100%;height:100%', '@Q': 'border-width:2.5px', '@G': 'background:', '@P': 'padding:', '@N': 'animation:', '@T': 'transform:', '@C': 'display:grid;place-items:center', '@Z': 'Fraunces,serif', '@S': 'box-shadow:', '@B': 'border:3px solid #1F2A2E', '@I': '#1F2A2E', '@R': 'border-radius:', '@F': 'font-size:', '@W': 'font-weight:700', '@X': 'display:flex;align-items:center', '@E': 'ease-in-out infinite', '@A': 'position:absolute', '@L': 'line-height:', '@M': 'min-height:', '@U': 'button'}[k]; })));

L.game({
  id: 'boss-battle', name: 'Boss Battle', grades: '6 to 10', time: '15 to 25 min', tone: 'purple', packs: true, _art: {boss: BOSS, art: art, land: land},
  goal: 'The whole class against one large, silly monster. The more hands agree on the right answer, the harder you hit.',
  how: ['Read the question and talk to your partner.', 'Hold up 1, 2, 3 or 4 fingers. Tap what most hands show.', 'A missed question comes back for revenge and counts double.'],
  levels: {bronze: 'Sleepy boss: remember it', silver: 'Strong boss: use it', gold: 'Furious boss: think hard'}, keys: '1 to 4 choose. Enter goes on.', sky: 'linear-gradient(#7F9CCB,#DCE9F5)', start: start,
  cover: L => {
    return '<svg viewBox="0 0 500 460" preserveAspectRatio="xMidYMid slice"><rect width="500" height="460" fill="#8FC8E4"/><circle cx="82" cy="82" r="40" fill="#FBE27D" stroke="#1F2A2E" stroke-width="4"/><path d="M-10 330q120-90 260-40t260-30v210H-10z" fill="#9FD3AE" stroke="#1F2A2E" stroke-width="4"/><path d="M-10 392q160-40 280-8t250-14v100H-10z" fill="#BFE4A8" stroke="#1F2A2E" stroke-width="4"/><g transform="translate(128 26) scale(.92)" stroke="#1F2A2E" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">' + BOSS[2].draw() + '<g class="bb-face">' + face(BOSS[2].f, 'angry') + '</g></g>' + [[96, 232, '#FBD34D', 1.1], [136, 176, '#F5B8D3', .8], [60, 180, '#ADDCB9', .7]].map(s => '<path transform="translate(' + s[0] + ' ' + s[1] + ') scale(' + s[3] + ')" d="M20 2l5 12 13 1-10 8 3 13-11-7-11 7 3-13L2 15l13-1z" fill="' + s[2] + '" stroke="#1F2A2E" stroke-width="4" stroke-linejoin="round"/>').join('') +
      [[6, 326], [106, 346], [200, 350], [294, 350], [388, 338]].map((p, i) => '<g transform="translate(' + p + ') scale(.92)">' + kid(i, ['cross', 'glad', 'cross', 'glad', 'wow'][i]).replace(/<svg[^>]*>|<\/svg>/g, '') + '</g>').join('') + '</svg>';
  }
});
})();
