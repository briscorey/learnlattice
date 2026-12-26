/* The Locked Lab: an escape room for any topic. Five rooms; each has one machine and one door. The class code shuffles the rooms and
   the five plans (power, stars, fake, map, chest). All questions of a game are drawn first, from one small number, so two code words
   can bring a class back to the same door next lesson. Nothing is saved. */
(function () {
'use strict';
var L = window.LLG, TN = L.tones, K = L.INK, NS = 'stroke="none"', IS = 'stroke-linejoin="round" stroke-linecap="round" stroke="' + K + '" stroke-width="3.5"';
/* ── drawing helpers ── */
function p(d, f, x) { return '<path d="' + d + '" fill="' + (f || 'none') + '"' + (x ? ' ' + x : '') + '/>'; }
function c(x, y, r, f, e) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + (f || 'none') + '"' + (e ? ' ' + e : '') + '/>'; }
function b(x, y, w, h, f, q, e) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (q || 0) + '" fill="' + (f || 'none') + '"' + (e ? ' ' + e : '') + '/>'; }
function t(x, y, s, a, r) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')' + (r ? ' rotate(' + r + ')' : '') + '">' + a + '</g>'; }
function mv(a, how, o) { return '<g class="lkl-mv" style="--m:' + how + ';transform-origin:' + (o || '50% 50%') + '">' + a + '</g>'; }
function tube(d, w, f) { return p(d, '', 'stroke-width="' + (w + 7) + '"') + p(d, '', 'stroke="' + f + '" stroke-width="' + w + '"'); }
function ln(d, col, w, x) { return p(d, '', 'stroke="' + col + '" stroke-width="' + (w || 4) + '" ' + (x || '')); }
function rep(a, z, step, fn) { for (var s = '', i = a; i <= z; i += step) s += fn(i); return s; }
function cr(seed, o, x, y, s) { return t(x, y, s, L.creature(seed, o).replace(/<svg[^>]*>|<\/svg>/g, '')); }
function gear(x, y, r, n, f, cls) { for (var d = '', i = 0; i < n * 4; i++) { var a = (i + .5) * Math.PI / n / 2, q = i % 4 < 2 ? r : r * .8; d += (i ? 'L' : 'M') + (x + q * Math.cos(a)).toFixed(1) + ' ' + (y + q * Math.sin(a)).toFixed(1); } return '<g class="lkl-spin ' + (cls || '') + '">' + p(d + 'z', f) + c(x, y, r * .5, '#FFF6D2') + c(x, y, r * .16, K) + '</g>'; }
function leaf(x, y, r, s, f) { return t(x, y, s, p('M0 0Q-34-26-26-66 0-96 0-104 0-96 26-66 34-26 0 0z', f) + ln('M0-4V-88M0-30l-14-16M0-30l14-16M0-56l-12-14M0-56l12-14', 'rgba(31,42,46,.45)', 2.5), r); }

/* ── signs on the clue cards ── */
var SG = [['star', '#FBD34D', 'M12 2l3 6.6 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21.2l1.4-7L2 9.4l7-.8z'], ['moon', '#A6CBEE', 'M15 2A10.500 10.500 0 1 0 22 17 9 9 0 0 1 15 2z'], ['diamond', '#F5B8D3', 'M12 1.500L21 12 12 22.500 3 12z'], ['leaf', '#8FCB9F', 'M3 21C2 9 9 2 21 3c1 12-6 19-18 18zM3 21L15 9'], ['drop', '#CDB6F1', 'M12 2c5 6 8 9 8 13a8 8 0 0 1-16 0c0-4 3-7 8-13z'], ['bolt', '#F6AC80', 'M14 1.500L4 14h6l-1 8.500L20 9.500h-7z']];
function svg(a, w, h, vb) { return '<svg viewBox="' + (vb || '0 0 24 24') + '" width="' + w + '" height="' + (h || w) + '" aria-hidden="true">' + a + '</svg>'; }
function sg(i, z) { return svg('<path d="' + SG[i][2] + '" fill="' + SG[i][1] + '" stroke="' + K + '" stroke-width="1.8" stroke-linejoin="round"/>', z || 34); }
var DG = {5: [50, 8, 12, 8, 12, 46, 48, 46, 50, 88, 10, 92], 6: [46, 6, 14, 44, 12, 90, 50, 90, 50, 52, 14, 52], 7: [8, 10, 52, 10, 34, 50, 22, 94], 8: [30, 50, 10, 28, 30, 6, 50, 28, 30, 50, 8, 76, 30, 96, 52, 76, 30, 50], 9: [48, 46, 12, 46, 12, 10, 48, 10, 48, 46, 40, 94]};
function starDigit(n, h) { var a = DG[n], d = '', s = ''; for (var i = 0; i < a.length; i += 2) { d += (i ? 'L' : 'M') + a[i] + ' ' + a[i + 1]; s += c(a[i], a[i + 1], 6, '#FBD34D', 'stroke="' + K + '" stroke-width="2"'); } return svg(b(-12, -8, 84, 116, '#232B5E', 14) + ln(d, '#FFF6D2', 4, 'class="lkl-draw" pathLength="1"') + s, h * .73, h, '-12 -8 84 116'); }

/* ── things to search. Each fits a box 100 by 100 and stands on y = 100; the part in mv() moves when it opens ── */
var HOLE = '#3B2F3F';
function drawers(f, g) { return b(6, 14, 88, 86, f, 6) + b(0, 6, 100, 13, g, 5) + b(14, 26, 72, 18, g, 3) + c(50, 35, 3.5, K) + b(14, 74, 72, 18, g, 3) + c(50, 83, 3.5, K) + b(14, 49, 72, 20, HOLE, 3) + mv(b(14, 49, 72, 20, g, 3) + c(50, 59, 3.5, K), 'translateY(13px) scale(1.13)'); }
function frame(f, a) { return b(12, 14, 76, 76, HOLE, 4) + mv(b(2, 4, 96, 94, f, 6) + b(13, 15, 74, 72, '#FFF6D2', 2) + a, 'rotate(32deg)', '4% 4%'); }
function box(f, g, a) { return b(4, 38, 92, 62, HOLE, 3) + mv(p('M0 40V28q0-8 8-8h84q8 0 8 8v12z', g), 'translate(-8px,-24px) rotate(-16deg)', '0 100%') + b(4, 44, 92, 56, f, 4) + (a || ''); }
var ROOMS = [
  {id: 'obs', n: 'The old observatory', dim: '#10163F', door: ['#F2C14E', '#8D6BC9', 90], many: 'ringed planets', P: [
    ['globe', p('M50 78v14M22 100h56q-6-12-28-12t-28 12z', '#B5763F') + c(50, 44, 34, HOLE) + p('M16 44a34 34 0 0 0 68 0z', '#A6CBEE') + p('M30 54q10-6 18 2t-4 14q-14-2-14-16z', '#ADDCB9', 'stroke-width="2.500"') + mv(p('M16 44a34 34 0 0 1 68 0z', '#A6CBEE') + p('M40 18q18-4 22 8t-14 10-8-18z', '#ADDCB9', 'stroke-width="2.500"'), 'translateY(-22px) rotate(14deg)') + p('M20 74A44 44 0 0 1 24 8')],
    ['star chart', frame('#B5763F', p('M20 22h60v58H20z', '#2B3472') + p('M28 66l12-22 16 8 16-24', '', 'stroke="#FBD34D" stroke-width="2.500"') + c(28, 66, 3.5, '#FBD34D') + c(40, 44, 3.5, '#FBD34D') + c(56, 52, 3.5, '#FBD34D') + c(72, 28, 3.5, '#FBD34D'))],
    ['desk drawer', drawers('#C98A55', '#E2AE7C')],
    ['pile of books', b(4, 80, 92, 20, '#F3A69C', 4) + b(12, 60, 80, 20, '#99D6D1', 4) + b(18, 52, 66, 9, HOLE) + mv(b(8, 38, 84, 20, '#FBE27D', 4) + p('M20 38v20M80 38v20'), 'translate(10px,-24px) rotate(13deg)') + p('M20 80v20M24 60v20M80 60v20')],
    ['travel trunk', box('#7FB8A8', '#A9D6C8', c(28, 72, 11, '#FBE27D') + p('M12 76q16-8 32-8') + p('M66 60l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z', '#F5B8D3', 'stroke-width="2.500"'))]],
    W: [[330, 372, 1.150], [300, 86, 1.150], [676, 366, 1.200], [812, 116, .95, 1], [92, 96, 1, 1]],
    bg: function () {
      var S = [[540, 70], [585, 150], [520, 215], [690, 200], [720, 270], [640, 230], [570, 20], [700, 10], [480, 280], [605, 95], [655, -60], [560, -110], [610, -200], [690, -150], [530, -230], [500, 130], [735, 150]];
      return b(-2000, -1200, 5200, 1700, '#8A86DC', 0, NS) + rep(0, 3, 1, function (i) { var x = -700 + i * 370; return ln('M600 -900Q' + (x + 60) + ' -80 ' + x + ' 450M600 -900Q' + (1140 - x) + ' -80 ' + (1200 - x) + ' 450', '#6F6AC8', 10); }) + ln('M-900 60Q600 -110 2100 60M-900 -160Q600 -330 2100 -160M-900 250Q600 110 2100 250', '#6F6AC8', 7) +
      p('M500 -900L436 318Q600 282 764 318L700 -900z', '#1E2658', 'stroke-width="26"') + p('M500 -900L436 318Q600 282 764 318L700 -900z', '#1E2658', 'stroke="#FBE27D" stroke-width="15"') + p('M508 -700Q640 -100 480 296L620 290Q720 0 600 -700z', '#3A3F8A', NS + ' opacity=".7"') + S.map(function (z, i) { return p('M' + z[0] + ' ' + (z[1] - 7) + 'q1 6 7 7-6 1-7 7-1-6-7-7 6-1 7-7z', i % 3 ? '#FFF6D2' : '#F5B8D3', NS + ' class="lkl-tw" style="animation-delay:-' + i * .37 + 's"'); }).join('') + c(660, 118, 34, '#FFF1BF') + c(650, 110, 6, '#EED98F', NS) + c(672, 128, 8, '#EED98F', NS) + ln('M470 60l-24 38', '#fff', 4, 'opacity=".8"') +
      b(-2000, 322, 5200, 126, '#C08A58') + rep(-900, 2100, 124, function (x) { return b(x, 342, 96, 82, '#D5A272', 6); }) + b(-2000, 440, 5200, 1400, '#93613F') + ln(rep(-2000, 3000, 170, function (x) { return 'M' + x + ' 440l' + (x - 600) * .5 + ' 260'; }), '#7A4E31', 4) + '<ellipse cx="600" cy="512" rx="330" ry="46" fill="#CDB6F1"/><ellipse cx="600" cy="512" rx="270" ry="33" fill="#FBE27D"/><ellipse cx="600" cy="512" rx="205" ry="22" fill="#8D6BC9"/>' +
      p('M536 506l46-190h28l46 190h-26l-34-110-34 110z', '#8A5530') + '<g transform="rotate(-52 596 300)" class="lkl-scope">' + b(470, 272, 60, 56, '#B5763F', 6) + b(440, 284, 34, 32, K, 6) + b(520, 262, 190, 76, '#F2C14E', 8) + b(566, 262, 18, 76, '#D9962B') + b(690, 250, 74, 100, '#FBE27D', 10) + b(748, 244, 20, 112, '#A6CBEE', 8) + ln('M534 278h140', '#FFF6D2', 7) + '</g>' + c(596, 312, 24, '#D9962B') + c(596, 312, 8, K);
    }, one: function (x, y) { return p('M' + x + ' -1200V' + (y - 20), '', 'stroke-width="2.500"') + c(x, y, 19, '#F6AC80') + p('M' + (x - 14) + ' ' + (y - 5) + 'q14 6 28 0', '', 'stroke="#A4460A" stroke-width="3"') + p('M' + (x - 19) + ' ' + (y + 3) + 'c-24 12-14 20 12 10s56-26 42-30q-5-1-17 4', '', 'stroke-width="9"') + p('M' + (x - 19) + ' ' + (y + 3) + 'c-24 12-14 20 12 10s56-26 42-30q-5-1-17 4', '', 'stroke="#FBE27D" stroke-width="4"'); }, at: [[372, 40], [456, 168], [828, 56], [300, 262], [770, 210], [890, 262]]},
  {id: 'green', n: 'The night greenhouse', dim: '#06251F', door: ['#FFF6E4', '#4FA86A', 90], many: 'pink moths', P: [
    ['watering can', p('M10 92h60V52H10z', HOLE) + mv(p('M8 100V46h64v54z', '#99D6D1') + p('M72 78L94 40l6 5-20 48z', '#99D6D1') + p('M90 34l14 12', '', 'stroke-width="8"') + p('M14 46Q18 12 44 14t24 32', '', 'stroke-width="6"') + p('M8 62h64'), 'rotate(-34deg) translate(-6px,-10px)', '10% 100%')],
    ['flower pot', p('M20 96h60', '', 'stroke-width="6"') + mv(p('M50 50V18', '', 'stroke="#22693C" stroke-width="6"') + p('M50 42q-22 2-26-14 20-4 26 14z', '#8FCB9F') + rep(0, 4, 1, function (i) { return c(50 + 15 * Math.cos(i * 1.257), 12 + 15 * Math.sin(i * 1.257), 10, '#F0719F'); }) + c(50, 12, 8, '#FBE27D') + p('M18 50h64v14h-6l-7 36H31l-7-36h-6z', '#E08A5B'), 'translateY(-30px) rotate(-9deg)')],
    ['beehive', p('M14 100h72V80H14z', '#F2C14E') + p('M18 80h64V58H18z', '#FBE27D') + b(26, 42, 48, 16, HOLE) + mv(p('M22 58h56V38H22z', '#F2C14E') + p('M30 38q0-30 20-30t20 30z', '#FBE27D'), 'translate(8px,-26px) rotate(12deg)') + c(50, 86, 8, K) + p('M88 22q-4-12 4-12t2 12zM92 22q6-10 11-4t-9 8z', '#E4F0FB', 'stroke-width="2"') + '<ellipse cx="90" cy="27" rx="9" ry="6.500" fill="#F2C14E" stroke-width="2.500"/>' + p('M87 21v12M93 21v12', '', 'stroke-width="2.500"')],
    ['seed box', box('#D9A066', '#EBC295', p('M20 90q-2-22 12-26 8 20-12 26zM50 90q-6-18 4-26 14 12-4 26zM80 90q-10-10-6-24 16 6 6 24z', '#8FCB9F', 'stroke-width="2.500"'))],
    ['big mushroom', p('M38 100q8-26 0-44h28q-8 20 2 44z', '#FFF6E4') + p('M26 58h50', '', 'stroke-width="7"') + mv(p('M4 58Q6 10 51 10T98 58Q50 72 4 58z', '#E8675A') + c(32, 38, 8, '#FFF6E4') + c(60, 26, 7, '#FFF6E4') + c(76, 46, 7, '#FFF6E4'), 'translate(6px,-28px) rotate(16deg)')]],
    W: [[316, 388, 1.100], [806, 96, 1, 1], [690, 380, 1.150], [88, 92, 1, 1], [470, 420, .9]],
    bg: function () {
      var G = ['#4FA86A', '#6BBF7E', '#2F8F63', '#8FCB9F'];
      return b(-2000, -1200, 5200, 1700, '#215C80', 0, NS) + b(-2000, 60, 5200, 500, '#2F7C93', 0, NS) + c(770, 92, 118, '#FFF6D2', NS + ' opacity=".14"') + c(770, 92, 62, '#FFF1BF') + c(752, 78, 9, '#EED98F', NS) + c(790, 110, 13, '#EED98F', NS) + p('M-2000 330Q100 150 520 292T1300 240 3000 260V500H-2000z', '#1F6B62') + rep(-700, 1900, 118, function (x) { return p('M' + x + ' 350l34-96 34 96z', '#17564F', NS); }) + p('M-90 -300l250 640h70L-20 -300zM470 -300l250 640h34L504 -300zM1000 -300l250 640h70L1070 -300z', '#fff', NS + ' opacity=".09"') +
      tube(rep(-800, 2000, 200, function (x) { return 'M' + x + ' -1200V345'; }) + 'M-2000 -150H3200M-2000 60H3200', 7, '#EAF7EE') + tube('M300 345V20Q300 -230 600 -230T900 20V345', 11, '#FFFDF6') +
      p('M-400 -20Q-100 90 100 14Q300 80 500 6Q700 78 900 12Q1100 86 1500 0', '', 'stroke-width="3"') + rep(-60, 1240, 100, function (x) { return c(x, 46 + (Math.round(x / 100) % 2 ? 8 : -2), 11, '#FBE27D', 'class="lkl-tw" stroke-width="2.500" style="animation-delay:-' + (x % 7) * .4 + 's"') + c(x, 46, 24, '#FBE27D', NS + ' opacity=".2"'); }) +
      rep(-560, 1760, 88, function (x) { var i = Math.abs(Math.round(x / 88)); return leaf(x, 372, -26, .8 + i % 3 * .15, G[i % 4]) + leaf(x + 22, 372, 20, .7 + i % 2 * .3, G[(i + 2) % 4]) + (i % 3 ? '' : c(x + 56, 322, 11, '#FFFDF6') + c(x + 56, 322, 4, '#F2C14E')); }) + b(-2000, 352, 5200, 94, '#D98356') + b(-2000, 344, 5200, 20, '#EDA57A', 6) + ln(rep(-1000, 2100, 90, function (x) { return 'M' + x + ' 366v30M' + (x + 45) + ' 398v42'; }) + 'M-2000 397H3200', '#B9653B', 4) +
      b(-2000, 440, 5200, 1400, '#E9C79F') + ln(rep(-2400, 3600, 150, function (x) { return 'M' + x + ' 440l' + (x - 600) * .6 + ' 300'; }) + 'M-2000 484H3200M-2000 552H3200', '#CFA376', 4) +
      p('M586 430q30-120 0-250h28q20 130 4 250z', '#8A5530') + [[-78, 1.6, 2], [78, 1.6, 0], [-46, 1.75, 1], [46, 1.75, 2], [-14, 1.85, 0], [18, 1.7, 1]].map(function (z) { return leaf(600, 200, z[0], z[1], G[z[2]]); }).join('') + c(566, 196, 14, '#F2C14E') + c(596, 210, 15, '#F2C14E') + c(628, 196, 14, '#F2C14E') + p('M520 414h160l-20 92H540z', '#5E8FD0') + b(508, 400, 184, 24, '#8DB5E8', 8) + ln('M548 446q26 16 52 0t52 0', '#FFF6E4', 5);
    }, one: function (x, y) { return '<g class="lkl-fl">' + p('M' + x + ' ' + y + 'q-26-26-30-6 0 18 30 12 30 6 30-12-4-20-30 6z', '#F7A8CC') + p('M' + x + ' ' + (y + 5) + 'q-18 2-12 16 10 2 12-12 2 14 12 12 6-14-12-16z', '#FFD9EA') + p('M' + x + ' ' + (y - 6) + 'v20', '', 'stroke-width="6"') + p('M' + x + ' ' + (y - 6) + 'l-7-10M' + x + ' ' + (y - 6) + 'l7-10', '', 'stroke-width="2.500"') + '</g>'; }, at: [[368, 128], [468, 222], [738, 214], [330, 262], [276, 62], [858, 246]]},
  {id: 'clock', n: 'The clock tower', dim: '#2A1408', door: ['#B9B2A6', '#3F8F93', 0], many: 'white pigeons', P: [
    ['cuckoo clock', p('M30 88v10M66 88v10', '', 'stroke-width="5"') + c(30, 98, 5, '#F2C14E') + c(66, 98, 5, '#F2C14E') + p('M10 88V40L50 6l40 34v48z', '#7FB8A8') + p('M2 44L50 2l48 42', '', 'stroke-width="9"') + c(50, 66, 15, '#FFF6E4') + p('M50 56v10l7 5') + b(39, 24, 22, 22, HOLE, 3) + mv(b(39, 24, 22, 22, '#F6AC80', 3) + p('M50 24v22'), 'scaleX(.15)', '0 50%')],
    ['brass bell', p('M10 12h80', '', 'stroke-width="9"') + p('M50 12v10') + c(50, 88, 8, K) + mv(p('M14 84q12-10 12-34 0-28 24-28t24 28q0 24 12 34z', '#F2C14E') + ln('M38 40q-2 14-6 28', '#FFF6D2', 6), 'rotate(38deg)', '50% 0')],
    ['toolbox', box('#E8675A', '#F3A69C', b(38, 38, 24, 14, '#F2C14E', 3) + p('M16 82h68', '', 'stroke-width="3"'))],
    ['hourglass', b(14, 90, 72, 10, '#B5763F', 4) + mv(b(14, 4, 72, 10, '#B5763F', 4) + b(14, 90, 72, 10, '#B5763F', 4) + p('M24 14h52q0 24-20 38 20 14 20 38H24q0-24 20-38Q24 38 24 14z', '#E4F0FB') + p('M34 26h32q-4 14-16 24-12-10-16-24zM28 90q2-16 22-20 20 4 22 20z', '#F2C14E', 'stroke-width="2.500"'), 'rotate(180deg)')],
    ['oil barrel', b(16, 24, 68, 76, HOLE, 10) + p('M14 34q36 12 72 0v56q-36 18-72 0z', '#8DB5E8') + p('M14 52q36 12 72 0M14 76q36 12 72 0', '', 'stroke-width="5"') + mv('<ellipse cx="50" cy="30" rx="36" ry="12" fill="#A6CBEE"/>' + c(50, 28, 5, K), 'translate(20px,-20px) rotate(24deg)')]],
    W: [[80, 70, 1.200], [806, 88, 1.050], [318, 384, 1.150], [812, 0, 0], [676, 380, 1.150]],
    bg: function () {
      var h = '';
      for (var i = 0; i < 60; i++) { var a = i * Math.PI / 30, q = i % 5 ? 184 : i % 15 ? 166 : 154; h += 'M' + (600 + 198 * Math.cos(a)).toFixed(1) + ' ' + (178 + 198 * Math.sin(a)).toFixed(1) + 'L' + (600 + q * Math.cos(a)).toFixed(1) + ' ' + (178 + q * Math.sin(a)).toFixed(1); }
      return '<pattern id="lklbr" width="120" height="76" patternUnits="userSpaceOnUse">' + b(0, 0, 120, 76, '#D98A5E', 0, NS) + b(4, 4, 74, 32, '#E39C70', 5, NS) + b(64, 42, 52, 32, '#CF7D52', 5, NS) + ln('M0 38H120M0 0H120M82 0V38M60 38V76', '#B9683F', 4) + '</pattern>' + b(-2000, -1200, 5200, 1700, 'url(#lklbr)', 0, NS) +
      tube('M-2000 -110H3200', 34, '#9A6238') + tube('M220 450L330 -110M980 450L870 -110', 26, '#9A6238') + gear(330, 300, 66, 11, '#F2C14E') + gear(420, 372, 46, 8, '#99D6D1', 'back') + gear(846, 318, 72, 12, '#F3A69C', 'back') + gear(748, 384, 42, 8, '#CDB6F1') +
      c(600, 178, 226, '#C6862A') + c(600, 178, 208, '#FFF0BE') + p('M394 200Q500 120 600 186T806 196A208 208 0 0 1 394 200z', '#FBD98A', NS + ' opacity=".7"') + p(h, '', 'stroke-width="5"') + '<g class="lkl-min">' + p('M592 178l8-138 8 138z', K) + p('M592 178h16l-4 40h-8z', K) + '</g><g class="lkl-hr">' + p('M590 178l10-88 10 88z', '#B0155F') + '</g>' + c(600, 178, 14, '#F2C14E') + ln('M470 100Q520 30 600 14', '#fff', 10, 'opacity=".7"') +
      b(-2000, 440, 5200, 1400, '#B0733F') + ln('M-2000 478H3200M-2000 528H3200M-2000 596H3200' + rep(-1500, 2600, 260, function (x) { return 'M' + x + ' 440v38M' + (x + 130) + ' 478v50M' + (x + 50) + ' 528v68'; }), '#8A5530', 4) + b(-2000, 432, 5200, 14, '#8A5530');
    }, one: function (x, y) { return p('M' + (x - 22) + ' ' + (y + 4) + 'l-14-8 2 14 12 6q10 12 26 6 18-8 14-32 0-12-10-12t-10 12q-4 14-20 14z', '#FFFDF6') + p('M' + (x + 17) + ' ' + (y - 14) + 'l12 4-11 5z', '#F6AC80', 'stroke-width="2.500"') + c(x + 8, y - 14, 2.5, K, NS) + p('M' + (x - 14) + ' ' + (y + 6) + 'q12 8 20-4', '', 'stroke-width="2.500"') + p('M' + x + ' ' + (y + 21) + 'v9M' + (x + 8) + ' ' + (y + 18) + 'v11', '', 'stroke="#C0504A" stroke-width="3"'); }, at: [[340, 206], [856, 216], [420, 296], [744, 312], [508, 352], [676, 352]]},
  {id: 'sub', n: 'The submarine lab', dim: '#04202E', door: ['#F2C14E', '#E8675A', 60], many: 'orange fish', P: [
    ['locker', b(18, 2, 64, 98, '#5E8FD0', 5) + b(25, 10, 50, 82, HOLE, 3) + mv(b(25, 10, 50, 82, '#8DB5E8', 3) + p('M36 24h28M36 32h28M36 40h28', '', 'stroke-width="3"') + c(67, 60, 4, K), 'scaleX(.18)', '0 50%')],
    ['round hatch', c(50, 50, 48, '#4F8F98') + rep(0, 7, 1, function (i) { return c(50 + 42 * Math.cos(i * .785), 50 + 42 * Math.sin(i * .785), 2.5, K, NS); }) + c(50, 50, 33, HOLE) + mv(c(50, 50, 34, '#F2C14E') + c(50, 50, 17) + p('M50 30v40M30 50h40', '', 'stroke-width="5"'), 'translate(-40px,0) rotate(-120deg)')],
    ['diving helmet', p('M12 100q2-24 20-26h36q18 2 20 26z', '#D9962B') + c(50, 44, 38, '#F2C14E') + c(50, 46, 22, HOLE) + mv(c(50, 46, 23, '#BFE6E2') + p('M34 40h32M34 52h32M44 26v40M56 26v40', '', 'stroke-width="2.500"'), 'rotate(-70deg) translateY(-26px)', '0 50%') + c(26, 88, 3, K, NS) + c(50, 88, 3, K, NS) + c(74, 88, 3, K, NS)],
    ['treasure crate', box('#B5763F', '#D9A066', p('M4 62h92M34 44v56M66 44v56', '', 'stroke-width="3"') + b(40, 40, 20, 18, '#F2C14E', 3))],
    ['coral tank', p('M8 100V30h84v70z', '#BFE6E2') + p('M8 100V84q20-8 42 0t42 0v16z', '#FBE27D') + p('M28 88q-8-24 0-34M28 70q10-4 10-14M70 88q8-20 0-30M70 74q-10-4-10-12', '', 'stroke="#D9437E" stroke-width="7"') + p('M14 40v26', '', 'stroke="#fff" stroke-width="5"') + mv(b(2, 16, 96, 16, '#5E8FD0', 5), 'translate(8px,-18px) rotate(11deg)')]],
    W: [[316, 326, 1.550], [96, 86, 1.050], [806, 96, 1, 1], [690, 386, 1.100], [452, 418, .92]],
    bg: function () {
      return b(-2000, -1200, 5200, 1700, '#78BFC3', 0, NS) + ln(rep(-900, 2100, 250, function (x) { return 'M' + x + ' -1200V440'; }) + 'M-2000 -90H3200M-2000 250H3200', '#5AA3A9', 6) + rep(-900, 2100, 250, function (x) { return rep(-280, 420, 38, function (y) { return c(x + 14, y, 4, '#4B8F96', NS) + c(x - 14, y, 4, '#4B8F96', NS); }); }) +
      tube('M-2000 -30H150Q190 -30 190 10V40Q190 62 230 62H330M1300 40H1010Q970 40 970 80V100M-2000 -190H3200', 20, '#F6AC80') + tube('M-2000 300H20Q50 300 50 330V460', 16, '#FBE27D') + t(268, 62, 1, c(0, 0, 24, 'none', 'stroke-width="13"') + c(0, 0, 24, 'none', 'stroke="#E8675A" stroke-width="7"') + p('M-22 0h44M0-22v44', '', 'stroke-width="6"')) +
      c(600, 176, 236, '#C6862A') + rep(0, 15, 1, function (i) { return c(+(600 + 221 * Math.cos(i * .3927)).toFixed(1), +(176 + 221 * Math.sin(i * .3927)).toFixed(1), 7, '#FBE27D', 'stroke-width="2.500"'); }) + '<clipPath id="lklsea">' + c(600, 176, 205) + '</clipPath>' + c(600, 176, 206, '#2C80BC') + '<g clip-path="url(#lklsea)">' + b(390, -40, 420, 130, '#4FA3D6', 0, NS) + p('M470 -40l-90 440h120L540 -40zM620 -40l20 440h130L690 -40z', '#fff', NS + ' opacity=".13"') + p('M380 330q60-50 120-20t120-6 200 16v90H380z', '#E9C79F') + p('M440 330q-26-60-4-110 22 40 14 108zM470 330q-6-40 12-66 14 30 2 64z', '#4FA86A') + p('M740 330v-64M740 300l-22-24M740 290l24-28M716 330v-22', '', 'stroke-width="17"') + p('M740 330v-64M740 300l-22-24M740 290l24-28M716 330v-22', '', 'stroke="#F0719F" stroke-width="10"') + t(520, 150, 1, p('M0 30q20-46 84-40 40 4 56 30l28-20q6 26-14 38 10 14 0 26l-30-18q-30 22-74 16Q8 58 0 30z', '#7C83D6') + p('M10 44q40 16 90 6', '', 'stroke="#FFF6E4" stroke-width="5"') + c(28, 24, 4, K, NS), 0) + rep(0, 6, 1, function (i) { return c(500 + i * 37, 330, 5 + i % 3 * 3, '#BFE6F8', 'class="lkl-bu" stroke-width="2" style="animation-delay:-' + i * 1.3 + 's"'); }) + '</g>' + ln('M430 130Q460 40 540 4', '#fff', 11, 'opacity=".75"') +
      b(-2000, 440, 5200, 1400, '#5A7F92') + ln(rep(-2400, 3600, 110, function (x) { return 'M' + x + ' 440l' + (x - 600) * .6 + ' 300'; }) + 'M-2000 478H3200M-2000 536H3200', '#466777', 5) + p('M452 440V396h296v44z', '#4B6FB0') + p('M440 400l24-34h272l24 34z', '#A6B6C2') + c(500, 384, 8, '#E8675A') + c(530, 384, 8, '#FBE27D') + c(560, 384, 8, '#6BBF7E') + b(590, 374, 64, 18, '#1E3A2F', 5) + ln('M596 384h14l6-6 8 11 6-5h18', '#8FE0A8', 2.5) + c(690, 384, 9, '#FFF6E4') + ln('M690 384l5-5', K, 2.5);
    }, one: function (x, y) { return '<g class="lkl-fl">' + p('M' + (x + 16) + ' ' + y + 'l18-13q4 13 0 26z', '#F08A2C') + p('M' + (x - 26) + ' ' + y + 'q18-24 44 0-26 24-44 0z', '#F6923C') + p('M' + (x - 4) + ' ' + (y - 12) + 'q8 12 0 24', '', 'stroke="#FFF6E4" stroke-width="6"') + c(x - 14, y - 3, 3, K, NS) + '</g>'; }, at: [[466, 86], [612, 62], [720, 126], [470, 216], [742, 222], [640, 292]]},
  {id: 'vault', n: 'The museum vault', dim: '#2B0A20', door: ['#A6B6C2', '#F2C14E', 0], many: 'green gems', P: [
    ['painting', frame('#F2C14E', p('M15 17h70v68H15z', '#A6CBEE') + p('M15 85V62l22-24 18 22 12-12 18 20v17z', '#6BBF7E', 'stroke-width="2.500"') + c(68, 32, 8, '#FBE27D', 'stroke-width="2.500"'))],
    ['blue vase', p('M34 98h32', '', 'stroke-width="6"') + mv(p('M36 14h28q-4 18 4 26 22 20 4 48l-8 12H36l-8-12q-18-28 4-48 8-8 4-26z', '#6FA5E0') + p('M24 56q26 12 52 0M24 72q26 12 52 0', '', 'stroke="#FFF6E4" stroke-width="5"') + p('M32 14h36', '', 'stroke-width="7"'), 'rotate(-28deg) translateY(-6px)', '20% 100%')],
    ['dinosaur egg', p('M16 100q34-22 68 0z', '#D9A066') + p('M20 62q30 8 60 0-2 36-30 36T20 62z', '#CFEBD6') + p('M26 60q24-12 48 0-24 10-48 0z', HOLE) + mv(p('M20 62Q24 10 50 10t30 52l-10-8-10 9-10-9-10 9-10-9z', '#CFEBD6') + c(44, 32, 6, '#8FCB9F', NS) + c(60, 44, 5, '#8FCB9F', NS), 'translate(16px,-20px) rotate(24deg)') + c(38, 80, 6, '#8FCB9F', NS) + c(60, 76, 5, '#8FCB9F', NS)],
    ['knight’s helmet', p('M22 100q-2-14 6-20h44q8 6 6 20z', '#8FA1AE') + p('M50 14q-6-16 18-14 26 4 26 30-10-14-26-12z', '#E8675A') + p('M18 78V48q0-34 32-34t32 34v30z', '#C6D0D9') + b(26, 46, 48, 26, HOLE, 4) + mv(p('M14 44h72v12q-20 24-36 24T14 56z', '#A6B6C2') + p('M28 52h44M36 62h28', '', 'stroke-width="3"'), 'translateY(-26px) rotate(-6deg)')],
    ['old cash desk', drawers('#5E9C8F', '#99D6D1')]],
    W: [[96, 66, 1.200], [812, 98, 1, 1], [316, 390, 1.100], [452, 424, .86], [690, 384, 1.150]],
    bg: function () {
      function col(x) { return b(x - 32, -1200, 64, 1640, '#FFF6E4') + ln('M' + (x - 13) + ' -1200V400M' + (x + 13) + ' -1200V400', '#E2CFAE', 5) + b(x - 46, 402, 92, 42, '#F6EBDD', 4) + b(x - 46, -150, 92, 30, '#F2C14E', 4); }
      return '<pattern id="lklda" width="96" height="112" patternUnits="userSpaceOnUse">' + b(0, 0, 96, 112, '#E390B0', 0, NS) + p('M48 10l18 28-18 28-18-28zM0 66l18 28-18 28zM96 66v56L78 94z', '#EBA5C0', NS) + '</pattern><pattern id="lklti" width="120" height="120" patternUnits="userSpaceOnUse" patternTransform="scale(1 .42) rotate(45)">' + b(0, 0, 120, 120, '#FFF6E4', 0, NS) + p('M0 0h60v60H0zM60 60h60v60H60z', '#9A6BB8', NS) + '</pattern>' + b(-2000, -1200, 5200, 1700, 'url(#lklda)', 0, NS) + p('M352 440V120Q352 -110 600 -110T848 120V440z', '#7B3F86', 'stroke-width="22"') + p('M352 440V120Q352 -110 600 -110T848 120V440z', '#7B3F86', 'stroke="#F2C14E" stroke-width="13"') + p('M600 -100L450 440H750z', '#FFF1BF', NS + ' opacity=".2"') + c(600, -84, 14, '#FBE27D') + [-300, 40, 300, 900, 1200, 1500].map(col).join('') +
      tube('M374 296Q392 330 424 300 446 252 500 246T640 226Q690 206 702 136', 13, '#FFF6E4') + tube(rep(0, 4, 1, function (i) { return 'M' + (520 + i * 25) + ' ' + (246 - i * 3) + 'q22 26 4 ' + (52 - Math.abs(i - 2) * 5); }), 6, '#FFF6E4') + tube('M504 250l-26 62 20 66h22M520 252l14 60-14 66h24M652 236l24 34-12 18M640 238l10 40 12 6', 10, '#FFF6E4') + p('M680 132q-6-44 36-50l72 14q14 4 12 18l-4 12-64 2 2 12 52-2-4 12q-50 14-78-2-20-6-24-16z', '#FFF6E4') + c(724, 102, 9, K) + p('M744 128l6 9 6-9M764 127l5 9 6-9M750 140l5-7M772 139l4-7', '', 'stroke-width="2.500"') +
      b(-2000, 440, 5200, 1400, 'url(#lklti)') + b(420, 384, 360, 58, '#B0557E', 6) + b(404, 374, 392, 20, '#F2C14E', 5) + b(548, 402, 104, 26, '#FFF6D2', 4) + ln('M562 415h76', K, 4) ;
    }, one: function (x, y) { return p('M' + (x - 20) + ' ' + (y - 7) + 'l10-11h20l10 11-20 25z', '#4FC285') + p('M' + (x - 20) + ' ' + (y - 7) + 'h40M' + (x - 8) + ' ' + (y - 7) + 'l8 25 8-25-8-11z', '', 'stroke-width="2.200"') + ln('M' + (x - 24) + ' ' + (y - 24) + 'v8m-4-4h8', '#fff', 3) + b(x - 24, y + 19, 48, 9, '#F2C14E', 3); }, at: [[420, 176], [520, 56], [600, 146], [452, 336], [792, 236], [742, 330]]}
];
ROOMS[2].W[3] = [456, 424, .84];
/* on a phone: where the things to count are, clear of the door, the machine and Kettle */
var PA = [[48, 166], [132, 222], [214, 162], [58, 246], [264, 240], [168, 302]]; ROOMS[2].A = [[100, 190], [150, 152], [262, 160], [48, 263], [116, 263], [214, 252]]; ROOMS[3].A = [[126, 244], [188, 184], [252, 182], [270, 250], [206, 232], [186, 304]];

function door(r, plan) { // 190 by 345
  var f = r.door[0], q = r.door[1], a = r.door[2], fr = 'M0 345V' + a + (a ? 'Q0 0 95 0T190 ' + a : 'H190') + 'V345z', i = Math.max(18, a - 6), inn = 'M20 345V' + (a ? i + 10 + 'Q20 20 95 20T170 ' + (i + 10) : 20 + 'H170') + 'V345z', L5 = Object.keys(TN);
  return p(fr, f) + p(inn, '#FFF6D2') + p('M95 60L30 345H160z', '#FBE27D', NS) + mv(p(inn, q) + ln('M58 40V340M95 24V340M132 40V340', 'rgba(31,42,46,.25)', 4) + p('M20 120h54M20 270h54', '', 'stroke-width="10"') + c(95, 84, 27, '#BFE6F8') + p('M95 57v54M68 84h54') + b(112, 156, 50, 76, '#FFF6E4', 9) + (plan === 'map' ? rep(0, 2, 1, function (k) { return p('M' + (124 + k * 13) + ' 220v-34', '', 'stroke-width="5"') + c(124 + k * 13, 182 - k % 2 * 6, 6, TN[L5[k]].wash); }) : plan === 'chest' ? rep(0, 4, 1, function (k) { return b(116, 162 + k * 13.5, 42, 9, TN[L5[k]].wash, 4, 'stroke-width="2"'); }) : rep(0, 8, 1, function (k) { return c(124 + k % 3 * 13, 178 + Math.floor(k / 3) * 17, 4.5, k % 2 ? '#F6AC80' : '#99D6D1', 'stroke-width="2"'); })), 'scaleX(.1)', '0 50%');
}
var DEV = { // 230 by 240, standing on 240
  power: function (s) { return p('M48 200v40M182 200v40', '', 'stroke-width="12"') + b(8, 14, 204, 192, '#A6B6C2', 16) + b(22, 28, 176, 164, '#E4EEF3', 10) + rep(0, 4, 1, function (i) { return c(44 + i * 33, 58, 12, s.done ? '#FBE27D' : '#6E7E88') + b(35 + i * 33, 86, 18, 38, '#fff', 8) + c(44 + i * 33, s.done ? 95 : 114, 7, s.done ? '#6BBF7E' : '#E8675A', 'stroke-width="2.500"'); }) + b(34, 140, 78, 40, '#3B4A55', 8) + (s.fuse || s.done ? b(44, 150, 58, 20, '#FBE27D', 10) : p('M48 160h8M90 160h8', '', 'stroke="#F6AC80" stroke-width="6"')) + p('M150 138l-16 26h14l-6 20 24-28h-14l8-18z', '#FBD34D') + p(s.done ? 'M212 120h12V70' : 'M212 120h12v50', '', 'stroke-width="7"') + c(224, s.done ? 66 : 174, 9, '#E8675A'); },
  stars: function (s) { return p('M70 180l-34 60M150 180l34 60', '', 'stroke-width="12"') + c(110, 102, 100, '#C6862A') + c(110, 102, 86, '#232B5E') + [[60, 70], [104, 44], [156, 74], [140, 132], [82, 146]].map(function (z, i) { return t(z[0] - 15, z[1] - 15, 1.250, p(SG[0][2], s.done ? '#FBD34D' : '#5B639E', 'stroke-width="2"')); }).join('') + (s.done ? ln('M60 70L104 44 156 74 140 132 82 146z', '#FFF6D2', 3, 'stroke-dasharray="5 7"') : c(110, 98, 5, '#fff', NS)); },
  fake: function (s) { return b(2, 6, 226, 234, '#B5763F', 8) + b(14, 18, 202, 98, '#7A4A2A', 4) + b(14, 128, 202, 100, '#7A4A2A', 4) + [0, 1, 2, 3].map(function (i) { return t(24 + i % 2 * 98, i > 1 ? 136 : 24, .86, jar(s.seed + i, i)); }).join(''); },
  map: function (s) { return p('M50 20L20 240M180 20l30 220M115 180v60', '', 'stroke-width="11"') + b(6, 34, 218, 142, '#B5763F', 8) + b(18, 46, 194, 118, '#F6EBDD', 3) + rep(0, 4, 1, function (i) { return (s.got[i] ? b(19 + i * 38.6, 47, 38, 116, TN[['green', 'yellow', 'teal', 'orange', 'pink'][i]].wash, 0, 'stroke-width="2"') + ln('M' + (22 + i * 38.6) + ' ' + (110 + i % 2 * 14) + 'q16-20 32 ' + (i % 2 ? -14 : 14), '#B0155F', 4, 'stroke-dasharray="5 7"') : ln('M' + (19 + i * 38.6) + ' 50v110', '#CDBB9C', 2.5, 'stroke-dasharray="6 7"')); }) + (s.done ? '' : '<text x="115" y="120" font-size="44" font-weight="700" text-anchor="middle" fill="#A48E6B" stroke="none">?</text>'); },
  chest: function (s) { return b(12, 116, 206, 40, HOLE) + '<g' + (s.done ? ' class="on"' : '') + '>' + mv(p('M6 128V108Q8 58 62 58h106q54 0 56 50v20z', '#E0965A') + p('M52 60v68M178 60v68', '', 'stroke-width="12"') + ln('M52 62v64M178 62v64', '#F2C14E', 6), 'translate(-6px,-52px) rotate(-9deg)', '0 100%') + '</g>' + b(8, 128, 214, 112, '#C97B3F', 6) + p('M52 128v112M178 128v112', '', 'stroke-width="12"') + ln('M52 130v108M178 130v108', '#F2C14E', 6) + b(84, 146, 62, 62, '#FFF6E4', 10) + rep(0, 2, 1, function (i) { return b(91 + i * 17, 162, 14, 26, s.done ? '#ADDCB9' : '#fff', 3, 'stroke-width="2.500"'); }); }
};
function jar(seed, i) { return p('M16 24h68q12 10 12 24v40q0 12-12 12H16Q4 100 4 88V48q0-14 12-24z', '#E4F6F6') + cr('jar' + seed, {tone: ['pink', 'yellow', 'green', 'purple'][i % 4], mood: ['happy', 'wow', 'glad', 'happy'][i % 4]}, 20, 32, .52) + b(12, 8, 76, 18, ['#F6AC80', '#A6CBEE', '#CDB6F1', '#FBE27D'][i % 4], 5) + ln('M14 48v28', '#fff', 6, 'opacity=".9"'); }
/* Kettle the robot: 130 by 140 */
function robot(mem, mood) {
  var e = mood === 'glad' ? 'M42 74q7-9 14 0M66 74q7-9 14 0' : '';
  return '<g ' + IS + '>' + p('M30 54Q18 4 61 4t31 50', '', 'stroke-width="9"') + ln('M30 54Q18 4 61 4t31 50', '#F6AC80', 3) + p('M98 82q18-6 18-32l14 2q2 42-28 54z', '#5FBFB6') + p('M38 48q24-26 46 0z', '#FBE27D') + c(61, 28, 7, '#E8675A') + p('M22 122Q6 60 38 48h46q32 12 16 74z', '#7FD1C9') + ln('M26 84q2-18 12-26', '#E1F5F3', 6) + b(33, 58, 56, 32, '#1E3A3A', 13) + (e ? ln(e, '#8FF0E0', 5) : c(49, 73, 7, '#8FF0E0', NS) + c(73, 73, mood === 'wow' ? 9 : 5, '#8FF0E0', NS)) + rep(0, 4, 1, function (i) { return c(35 + i * 13, 106, 5, i < mem ? '#FBD34D' : '#3E8E87', 'stroke-width="2.200"'); }) + c(40, 128, 11, '#3B4A55') + c(82, 128, 11, '#3B4A55') + c(40, 128, 3, '#fff', NS) + c(82, 128, 3, '#fff', NS) + '</g>';
}
var OBJ = {fuse: b(4, 8, 16, 8, '#FBE27D', 4, 'stroke="' + K + '" stroke-width="1.8"') + p('M1 12h3M20 12h3', '', 'stroke="' + K + '" stroke-width="2.500"'), key: '<g stroke="' + K + '" stroke-width="1.8">' + p('M11 10h11v4h-3v4h-3v-4h-5z', '#F2C14E') + c(7, 12, 5.5, '#F2C14E') + c(7, 12, 1.8, '#fff') + '</g>', handle: '<g stroke="' + K + '" stroke-width="1.8" stroke-linejoin="round">' + p('M4 20V8h12V3h5v9H9v8z', '#F3A69C') + '</g>', lock: '<g stroke="' + K + '" stroke-width="1.8">' + p('M7 11V7a5 5 0 0 1 10 0v4') + b(4, 10, 16, 12, '#F2C14E', 2.5) + c(12, 16, 2, K) + '</g>'};

/* ── two words for a door: which game (1 of 1024) and which room ── */
var WD = 'OWL FOX BEE CAT DOG HEN PIG COW ANT BAT EEL RAM BEAR CRAB DEER DUCK FISH FROG GOAT LION MOLE SEAL SWAN WOLF CUP PEN HAT BOX MAP KEY BED BUS LAMP DRUM BELL COIN KITE BOAT DOOR RING SHOE BOOK DESK FORK TREE LEAF ROCK SAND STAR MOON SUN RAIN SNOW WIND LAKE HILL CAKE CORN PEAR PLUM RICE SOUP MILK LIME'.split(' ');
function words(seed, k) { var v = ((seed * 4 + k - 1) * 1237 + 911) & 4095; return WD[v >> 6] + ' ' + WD[v & 63]; }
function unword(s) { var a = String(s).toUpperCase().match(/[A-Z]+/g) || [], v; if (a.length !== 2 || WD.indexOf(a[0]) < 0 || WD.indexOf(a[1]) < 0) return null; v = WD.indexOf(a[0]) * 64 + WD.indexOf(a[1]); for (var i = 0; i < 4096; i++) if (((i * 1237 + 911) & 4095) === v) return {seed: i >> 2, k: (i & 3) + 1}; }

var MEM = ['I remember! I am Kettle. I make the tea here.', 'Today is a special day. Someone told me a secret.', 'I remember balloons. Why were there balloons?', 'Someone said: Kettle, let nobody in yet!', 'It was me! I locked the doors to hide the party.'];
var DN = {power: ['switch board', 'The power is off. Fix the switch board.'], stars: ['star board', 'Light up the star board.'], fake: ['shelf of jars', 'One jar on the shelf is a fake.'], map: ['map', 'Find all 5 pieces of the map.'], chest: ['big chest', 'Open the big chest with a code.']};

/* ── all the questions of one game, drawn before it starts ── */
function build(g, seed) {
  var r = L.rng('lab' + seed + g.level + g.topic), dk = L.deck(g.pack, g.level, r), used = {}, cats = r.shuffle(g.pack.cats), ci = 0;
  var lv = {bronze: 1, silver: 2, gold: 3}[g.level], order = [0].concat([[2, 3], [1, 3], [2, 1]][lv - 1]);
  function pull(ok, cat, any) { // never the same question twice; when a level runs out, the next level helps, then (any) another part
    var z = cat || cats[ci++ % 5].id, q, n, i, e; for (e = 0; e < (any ? 5 : 1); e++) { for (n = 0; n < 3; n++) for (i = 0; i < 24; i++) { q = dk.next(order[n] ? {cat: z, l: order[n]} : {cat: z}); if (!used[L.text(q.q)] && (!ok || ok(q))) { used[L.text(q.q)] = 1; return q; } } z = cats[ci++ % 5].id; }
    if (any && ok) for (i = 0; i < 300; i++) { q = dk.next({cat: cats[i % 5].id, l: 1 + i % 3}); if (!q.pic && !used[L.text(q.q)] && !/\bthese\b|which one/i.test(L.text(q.q))) { used[L.text(q.q)] = 1; return q; } }
    return q;
  }
  /* a claim must make sense alone: no picture, no "which of these" */
  function claim(q) { var s = L.text(q.q); return !q.pic && s.length < 101 && !/\b(these|which one|most|least|best|four|not|\w{2,}est)\b/i.test(s); }
  function free(q) { return !q.pic && L.text(q.q).length < 88; }
  function wrong(q) { return r.pick(q.opts.filter(function (o) { return !o.ok; })); }
  function five(ok) { return r.shuffle(g.pack.cats).map(function (z) { return pull(ok, z.id, 1); }); }
  var qs = g.pack.cats.map(function (z) { return pull(free, z.id); }), rowQ = five(claim), jarQ = five(claim).slice(0, 4); // these need questions without a picture, so they choose first
  var pl = r.shuffle(['power', 'stars', 'fake', 'map', 'chest']); while (pl[0] === 'map' || pl[0] === 'chest') pl.push(pl.shift());
  return r.shuffle(ROOMS).map(function (rm, k) {
    var pn = pl[k], s = {room: rm, plan: pn, n: r.int(3, 6), signs: r.shuffle([0, 1, 2, 3, 4, 5]), cards: [], done: false, got: [], seed: seed + k * 7, obj: {}}, it = [];
    if (pn !== 'map') s.cards = [0, 1, 2].map(function (i) { return {s: s.signs[i], q: pull(), pick: -1, no: [], found: false}; });
    if (pn === 'power') { var bad = r.sample([0, 1, 2, 3, 4], r.int(2, 3)); s.rows = rowQ.map(function (q, i) { var f = bad.indexOf(i) >= 0, w = f && wrong(q); return {q: q, say: f ? w.t : q.a, ok: !f, why: f ? w.why : '', v: null}; }); it = [0, 1, 'plate', 'fuse', null]; }
    if (pn === 'stars') { s.digit = r.int(5, 9); var ws = r.sample(g.pack.words.filter(function (w) { return w.t.length < 24; }), 5); s.L = ws.map(function (w) { return w.t; }); s.R = r.shuffle([0, 1, 2, 3, 4]).map(function (i) { return {i: i, t: ws[i].d}; }); it = [0, 1, 2, 'plate', null]; }
    if (pn === 'fake') { var x = r.int(0, 3); s.fake = x; s.jars = jarQ.map(function (q, i) { return {q: q, say: i === x ? (q._w = wrong(q)).t : q.a}; }); var fx = [x], tx = [L.text(jarQ[x].x)]; s.jars.forEach(function (z, i) { var h = L.text(z.q.x); if (fx.length < 3 && tx.indexOf(h) < 0) { fx.push(i); tx.push(h); } }); s.facts = r.shuffle(fx); it = [0, 1, 'plate', 'lock', null]; }
    if (pn === 'map') { s.env = five().map(function (q, i) { return {q: q, i: i}; }); s.turn = r.int(0, 1); s.lev = r.shuffle(s.signs.slice(0, 5)); it = [0, 1, 2, 3, 4]; }
    if (pn === 'chest') { s.L = g.pack.cats.map(function (z) { return z.name; }); s.R = r.shuffle([0, 1, 2, 3, 4]).map(function (i) { return {i: i, t: qs[i].q, a: qs[i].a, q: qs[i]}; }); it = [0, 1, 2, 'plate', null]; }
    if (pn !== 'map') { s.code = s.cards.map(function (z, i) { return i; }); if (pn === 'power') s.code.push('n'); if (pn === 'stars') s.code.push('d'); s.code = r.shuffle(s.code); s.back = g.level === 'gold' && r.chance(.6); }
    s.items = r.shuffle(it).map(function (z) { return {it: z, open: false, done: false}; });
    return s;
  });
}

function start(g) {
  var wide = g.wide, W = g.W, H = g.H, k = 0, seed = g.rng.int(0, 1023), all = build(g, seed), s, busy = false, P = null, hints = 0, paid = false, secs = 0, opened = 0, shown = {}, sv, tray, bub, cont, wrap = null, bubN = 0;
  var B0 = wide ? [0, 0, 1] : [-150, 166, .6], D0 = wide ? [962, 112, 1] : [294, 212, .63], V0 = wide ? [44, 224, 1] : [6, 280, .62], R0 = wide ? [818, 322, 1.080] : [176, 340, .72], PH = [[16, 22, .96, 1], [162, 22, .96, 1], [308, 22, .96, 1], [22, 452, .98], [300, 452, .98]];
  g.svg('', 'lkl-room'); sv = g.el.lastChild;
  tray = g.div('lkl-t', '', 0, wide ? 522 : 566, W); bub = g.div('lkl-bub', '', wide ? 640 : 70, wide ? 196 : 246, wide ? 300 : 280);
  bub.setAttribute('aria-live', 'polite'); bub.hidden = true;
  function clock() { var n = Math.floor(secs); return Math.floor(n / 60) + ':' + ('0' + n % 60).slice(-2); }
  function hud() { g.hud('<span class="llg-pill">Room ' + (k + 1) + ' of 5</span><span class="llg-clock lkl-ck">' + clock() + '</span>'); }
  g.loop(function (dt) { secs += dt; var e = g.box.querySelector('.lkl-ck'); if (e) { if (e.parentNode.querySelectorAll('.llg-clock').length > 1) e.remove(); else if (e.textContent !== clock()) e.textContent = clock(); } });

  /* ── the room ── */
  function hot(cls, i, x, y, z, a, lab, w, h) { return '<g class="lkl-hot ' + cls + '" data-h="' + i + '" role="button" tabindex="0" aria-label="' + lab + '" transform="translate(' + x + ' ' + y + ') scale(' + z + ')"><rect class="f" x="-5" y="-5" width="' + (w + 10) + '" height="' + (h + 10) + '" rx="16"/>' + a + '</g>'; }
  function draw() {
    var r = s.room, a = '<g ' + IS + '>' + t(B0[0], B0[1], B0[2], r.bg()) + (wide ? r.at : r.A || PA).slice(0, s.n).map(function (z) { return t(z[0], z[1], wide ? 1 : .66, r.one(0, 0)); }).join('');
    var ps = r.P.map(function (z, i) {
      var w = wide ? r.W[i] : PH[i], it = s.items[i], sh = w[3] ? b(w[0] - 12, w[1] + 100 * w[2], 100 * w[2] + 24, 11, '#B5763F', 4) : '';
      return sh + hot('lkl-pr' + (it.open ? ' on' : ''), i, w[0], w[1], w[2], z[1] + (it.it === 'lock' && !it.open ? t(34, 48, 1.450, OBJ.lock) : '') + (it.open ? '' : '<g class="lkl-sp" style="animation-delay:-' + i * .6 + 's">' + p('M92-10q3 16 18 18-15 3-18 18-3-15-18-18 15-2 18-18z', '#FFF1BF', 'stroke-width="2.500"') + '</g>'), z[0] + (it.open ? ', open' : ''), 100, 100);
    }).join('');
    if (s.plan === 'power' && !s.done) a += b(-2000, -1200, 5200, 3000, r.dim, 0, NS + ' opacity=".52"');
    a += hot('lkl-door' + (s.out ? ' on' : ''), 'door', D0[0], D0[1], D0[2], door(r, s.plan), 'The door', 190, 345) + hot('lkl-dev', 'dev', V0[0], V0[1], V0[2], DEV[s.plan](s.plan === 'power' ? {done: s.done, fuse: s.obj.fuse} : s), 'The ' + DN[s.plan][0], 230, 240) + ps +
      hot('lkl-rob', 'rob', R0[0], R0[1], R0[2], '<g class="lkl-bobs">' + robot(k, s.out ? 'glad' : '') + '</g>' + b(18, 142, 88, 27, '#fff', 13, 'stroke-width="2.500"') + '<text x="62" y="162" font-size="' + (wide ? 18 : 21) + '" font-weight="700" text-anchor="middle" stroke="none" fill="' + K + '">' + (hints < 3 ? 'Hints ' + (3 - hints) : 'Hint') + '</text>', 'Kettle the robot. Ask for a hint', 122, 166) + '</g>';
    var f = document.activeElement, ff = f && sv.contains(f) && f.dataset.h; sv.innerHTML = a; if (ff) { f = sv.querySelector('[data-h="' + ff + '"]'); if (f) f.focus({preventScroll: true}); }
    bag();
  }
  function plate(z) { var o = s.code.map(function (i) { return '<span>' + (i === 'n' ? cnt(z) : i === 'd' ? starDigitSign(z) : sg(s.cards[i].s, z)) + '</span>'; }); if (s.back) o.reverse(); return o.join('') + '<em>' + (s.back ? '←' : '→') + '</em>'; }
  function cnt(z) { return svg('<g ' + IS + '>' + s.room.one(0, 0).replace(/M0 -1200V-20/, '') + '</g>', z, z, '-40 -40 80 80'); }
  function starDigitSign(z) { return svg(c(12, 12, 11, '#232B5E', 'stroke="' + K + '" stroke-width="1.500"') + p('M12 5l2 5 5 .6-3.800 3.400 1 5L12 16.500 7.800 19l1-5L5 10.600 10 10z', '#FBD34D'), z); }
  function bag() { // what you have found; dashed = still to find
    var z = wide ? 38 : 30, h = '', e = '<span class="lkl-i no">?</span>';
    if (s.plan === 'map') h = s.env.map(function (x, i) { return s.got[i] ? '<button type="button" class="lkl-i" data-t="map" aria-label="Map piece ' + (i + 1) + '" style="background:' + TN[['green', 'yellow', 'teal', 'orange', 'pink'][i]].wash + '">' + svg(ln('M2 18Q12 0 22 14', '#B0155F', 2.5, 'stroke-dasharray="3 4"'), z) + '</button>' : e; }).join('');
    else {
      h = s.cards.map(function (x, i) { return x.found ? '<button type="button" class="lkl-i' + (x.pick < 0 || x.bad ? ' new' : '') + '" data-t="' + i + '" aria-label="' + SG[x.s][0] + ' clue">' + sg(x.s, z) + (x.pick >= 0 ? '<b' + (x.bad ? ' class="x"' : '') + '>' + (x.pick + 1) + '</b>' : '<b class="x">?</b>') + '</button>' : e; }).join('');
      if (s.plan === 'stars') h += s.done ? '<button type="button" class="lkl-i" data-t="star" aria-label="Star digit">' + starDigitSign(z) + '<b>' + s.digit + '</b></button>' : e;
      h += s.obj.plate ? '<button type="button" class="lkl-i lkl-pl" data-t="plate" aria-label="The order of the signs">' + plate(z - 6) + '</button>' : '<span class="lkl-i no lkl-pl">order ?</span>';
      ['fuse', 'key', 'handle'].forEach(function (o) { if (s.obj[o]) h += '<button type="button" class="lkl-i" data-t="' + o + '" aria-label="' + o + '">' + svg(OBJ[o], z) + '</button>'; });
    }
    tray.innerHTML = h; tray.querySelectorAll('[data-t]').forEach(function (e) { var id = k + e.dataset.t; if (!shown[id]) { shown[id] = 1; e.classList.add('pop'); } });
  }
  function pos(i) { var w = i === 'dev' ? [V0[0], V0[1], V0[2] * 2.2] : i === 'door' ? [D0[0], D0[1], D0[2] * 1.8] : wide ? s.room.W[i] : PH[i]; return [w[0] + 50 * w[2], w[1] + 45 * w[2]]; }
  function talk(html, ms) { var n = ++bubN; bub.innerHTML = html; bub.hidden = false; g.wait(ms || 6500).then(function () { if (n === bubN) bub.hidden = true; }); }
  /* the next useful thing: used for the top line, for hints and by the test robot */
  function step() {
    var i, x;
    for (i = 0; i < s.cards.length; i++) { x = s.cards[i]; if (x.found && (x.pick < 0 || x.bad)) return {k: 'card', i: i, t: 'Read the ' + SG[x.s][0] + ' clue below. Choose a number.', say: 'Read your new clue card. Choose a number.'}; }
    for (i = 0; i < 5; i++) { x = s.items[i]; if (x.it !== null && !x.done && (x.it !== 'lock' || s.obj.key)) return {k: 'prop', i: i, t: 'Look inside the ' + s.room.P[i][0] + '.', say: s.obj.key && x.it === 'lock' ? 'You have a key. What does it open?' : 'Search the room. Tap things to look inside.'}; }
    if (!s.done && s.plan !== 'map') return {k: 'dev', t: DN[s.plan][1], say: DN[s.plan][1]};
    return {k: 'door', t: s.plan === 'map' ? 'The map is complete. Follow it at the door.' : s.plan === 'chest' ? 'Take the handle to the door.' : 'You have every clue. Go to the door.', say: 'You have all you need. Go to the door.'};
  }
  function tell() { g.say(s.out ? 'The door is open!' : step().say); }
  function enter(n) {
    k = n; s = all[k]; bub.hidden = true; draw(); hud(); busy = false; tell();
    if (cont) { cont.remove(); cont = null; }
    if (!opened && !k) { cont = g.div('lkl-c', '<button type="button" class="llg-key" data-c>I have a room word</button>', wide ? 12 : 116, wide ? 6 : 508, wide ? 250 : 190); }
    talk(k ? '<b>' + s.room.n + '.</b> ' + DN[s.plan][1] : 'Hello! I am a robot, but I forgot my name. <b>Tap me for a hint.</b>', 9000);
  }
  function hit(h) {
    if (busy || P || g.paused || s.out) return; bub.hidden = true; bubN++;
    if (h === 'rob') return hint(); if (h === 'door') return atDoor(); if (h === 'dev') return atDev();
    var it = s.items[+h], nm = s.room.P[+h][0], at = pos(+h);
    if (it.it === 'lock' && !s.obj.key && !it.open) { g.sfx('bump'); return talk('The ' + nm + ' is locked. It needs a small key.'); }
    var first = !it.open; it.open = true; if (first) { g.sfx('up'); var e = sv.querySelector('[data-h="' + h + '"]'); e.classList.add('on'); busy = true; return g.wait(g.still ? 60 : 420).then(function () { busy = false; found(+h, it, at, nm); }); }
    if (s.plan === 'map' && !it.done) return envelope(it.it, it); g.sfx('tick'); talk('Nothing more in the ' + nm + '.', 2500);
  }
  function found(h, it, at, nm) {
    var x = it.it; if (s.plan === 'map') { draw(); return envelope(x, it); }
    it.done = true; if (x === 'lock') { x = 2; s.obj.key = 0; } draw();
    if (x === null) { g.sfx('pop'); var d = g.div('lkl-boo', L.creature('boo' + s.seed, {mood: 'wow'}), at[0] - 40, at[1] - 62, 80); g.wait(1900).then(function () { d.remove(); }); talk('Someone was asleep in there! No clue here.', 3000); return tell(); }
    g.ok(at[0], at[1]);
    if (typeof x === 'number') { s.cards[x].found = true; if (s.plan === 'power' && it.it !== 'lock' && x === 2) x = 2; bag(); tell(); return card(x); }
    s.obj[x] = 1; bag(); tell(); talk(x === 'fuse' ? 'A fuse! The switch board needs one.' : 'A metal plate. It shows the <b>order of the signs</b>.' + (s.back ? ' Look at the arrow!' : ''), 5000);
  }
  function hint() {
    if (hints >= 3 && !paid) { paid = 'ask'; if (P) note('The free hints are used. The next hints cost 1 star. Tap again for a hint.'); else talk('My free hints are used. More hints cost <b>1 star</b> in total. Tap me again if you want one.'); return; }
    if (paid === 'ask') paid = true; hints++;
    if (P) { var x = P.hint(); if (x.charAt(0) === '~') { hints--; x = x.slice(1); } note(x); return; } // ~ nothing new to say, so it is not counted
    var z = step(), e = sv.querySelector('[data-h="' + (z.k === 'prop' ? z.i : z.k) + '"]') || tray.querySelector('[data-t="' + z.i + '"]'); draw(); e = z.k === 'card' ? tray.querySelector('[data-t="' + z.i + '"]') : sv.querySelector('[data-h="' + (z.k === 'prop' ? z.i : z.k) + '"]'); if (e) e.classList.add('lkl-look'); talk(z.t);
  }

  /* ── a panel over the room: {title, kind, body(), tap(d), hint(), bot(wrong), key(k)} ── */
  function open(o) {
    shut(true); P = o; if (o.say) g.say(o.say); wrap = g.div('lkl-w', '<div class="lkl-p lkl-k-' + o.kind + '"><div class="lkl-h"><h3>' + o.title + '</h3>' + (o.hint ? '<button type="button" class="llg-key" data-q>Hint</button>' : '') + (o.fixed ? '' : '<button type="button" class="llg-key" data-x>Back to the room</button>') + '</div><div class="lkl-b"></div><p class="lkl-n" aria-live="polite"></p></div>');
    show(); var f = wrap.querySelector('.lkl-b button:not(:disabled)'); if (f && matchMedia('(hover:hover)').matches) f.focus({preventScroll: true});
    var me = wrap; g.on(wrap, 'click', function (e) { if (e.target === me && !P.fixed && !busy) return shut(); var q = e.target.closest('button'); if (!q || busy || g.paused || !P) return; if ('x' in q.dataset) return shut(); if ('q' in q.dataset) return hint(); g.sfx('pop'); P.tap(q.dataset); });
  }
  function show() {
    if (!P) return; var bd = wrap.querySelector('.lkl-b'), f = document.activeElement, ix = f && bd.contains(f) ? [].indexOf.call(bd.querySelectorAll('button'), f) : -1; bd.innerHTML = P.body(); if (P.after) P.after(bd); fit();
    if (ix >= 0) { f = bd.querySelectorAll('button')[ix]; if (f && !f.disabled) f.focus({preventScroll: true}); }
  }
  function fit() { var e = wrap.firstChild, h = e.offsetHeight, m = wide ? 484 : H - 14, q = Math.min(1, Math.max(wide ? .86 : 0, m / h)); if (h * q > H - 12) q = (H - 12) / h; e.style.transform = 'scale(' + q + ')'; e.style.marginTop = (wide ? Math.max(6, (m - h * q) / 2 + 8) : 6) + 'px'; }
  function note(x) { var e = wrap && wrap.querySelector('.lkl-n'); if (e) { e.innerHTML = x || ''; fit(); } }
  function shut(q) { if (wrap) { wrap.remove(); wrap = null; } P = null; if (!q) { draw(); tell(); } }
  function fb(o) { busy = true; return g.feedback(o).then(function () { busy = false; }); }
  function opts(q, on, off) { return '<div class="llg-opts">' + q.opts.map(function (o, i) { return '<button type="button" data-o="' + i + '"' + (off.indexOf(i) >= 0 ? ' disabled' : '') + (on === i ? ' class="lkl-on" aria-pressed="true"' : '') + '><i>' + (i + 1) + '</i><span>' + o.t + '</span></button>'; }).join('') + '</div>'; }
  function ques(q) { return (q.pic ? '<div class="llg-ask-p">' + q.pic + '</div>' : '') + '<p class="llg-ask-q">' + q.q + '</p>'; }
  function good(q) { return q.opts.findIndex(function (o) { return o.ok; }); }
  function bad(q, off) { return q.opts.findIndex(function (o, i) { return !o.ok && off.indexOf(i) < 0; }); }

  /* a clue card: the number of your answer is a digit for the lock. The lock tells you if it was right. */
  function card(i) {
    var x = s.cards[i], q = x.q, nm = SG[x.s][0];
    open({kind: 'card', say: 'Answer the question. The number of your answer is a digit.', title: sg(x.s, 40) + 'The ' + nm + ' clue', body: function () { return ques(q) + opts(q, x.pick, x.no) + '<p class="lkl-f">' + (x.pick < 0 || x.bad ? 'The number of your answer is the <b>' + nm + '</b> digit.' : sg(x.s, 28) + ' = <b>' + (x.pick + 1) + '</b>. You can change it later.') + '</p>'; },
      tap: function (d) { if (!d.o) return; x.pick = +d.o; x.bad = false; show(); bag(); g.sfx('tick'); }, key: function (z) { if (/^[1-4]$/.test(z) && x.no.indexOf(z - 1) < 0) this.tap({o: String(z - 1)}); },
      hint: function () { var w = bad(q, x.no); if (x.no.length > 1 || w < 0) return '~Try each answer in the question. Only one fits.'; x.no.push(w); if (x.pick === w) x.pick = -1; x.help = true; show(); bag(); return 'It is not number ' + (w + 1) + '. ' + (q.opts[w].why || ''); },
      bot: function (w) { if (x.pick < 0 || x.bad) { var j = w ? bad(q, x.no) : -1; this.tap({o: String(j < 0 ? good(q) : j)}); } else shut(); }});
  }
  /* a code lock */
  function digit(i) { return i === 'n' ? s.n : i === 'd' ? s.digit : good(s.cards[i].q) + 1; }
  function lock(done) {
    var v = '', N = s.code.length;
    function miss() { return s.cards.some(function (x) { return !x.found; }) || s.plan === 'stars' && !s.done; }
    open({kind: 'code', say: 'Put your numbers in the order of the metal plate.', title: s.plan === 'chest' ? 'The chest has a code lock' : 'The door has a code lock', body: function () {
      return '<div class="lkl-2"><div class="lkl-cl"><h4>Your clues</h4><div class="lkl-cs">' + s.code.slice().sort().map(function (i) { var f = i === 'd' ? s.done : i === 'n' ? s.obj.plate : s.cards[i].found, x = s.cards[i]; return '<span class="lkl-i' + (f ? '' : ' no') + '">' + (!f ? '?' : (i === 'n' ? cnt(40) : i === 'd' ? starDigitSign(38) : sg(x.s, 38)) + '<b class="' + (x && (x.pick < 0 || x.bad) || i === 'n' ? 'x' : '') + '">' + (i === 'n' ? '?' : i === 'd' ? s.digit : x.pick < 0 ? '?' : x.pick + 1) + '</b>') + '</span>'; }).join('') + '</div><h4>The order</h4>' + (s.obj.plate ? '<div class="lkl-i lkl-pl big">' + plate(38) + '</div>' : '<div class="lkl-i no lkl-pl big">Find the metal plate</div>') + (s.plan === 'power' ? '<p>' + (s.obj.plate ? 'Count the <b>' + s.room.many + '</b> in the room.' : '') + '</p>' : '') + '</div><div><div class="lkl-wh">' + rep(0, N - 1, 1, function (i) { return '<span class="' + (i === v.length ? 'at' : '') + '">' + (v[i] || '') + '</span>'; }) + '</div><div class="lkl-kp">' + rep(1, 9, 1, function (i) { return '<button type="button" class="llg-key" data-n="' + i + '">' + i + '</button>'; }) + '<button type="button" class="llg-key" data-n="del" aria-label="Delete">Delete</button><button type="button" class="llg-key llg-key--main" data-n="go"' + (v.length < N ? ' disabled' : '') + '>Open</button></div></div></div>'; },
      key: function (z) { if (/^[1-9]$/.test(z)) this.tap({n: z}); else if (z === 'Backspace') this.tap({n: 'del'}); else if (z === 'Enter') this.tap({n: 'go'}); },
      tap: function (d) { if (!d.n) return; if (d.n === 'del') v = v.slice(0, -1); else if (d.n !== 'go') { if (v.length < N) v += d.n; g.sfx('tick'); } else if (v.length === N) return this.go(); show(); if (v.length === N) wrap.querySelector('[data-n=go]').focus({preventScroll: true}); },
      go: function () {
        if (miss() || !s.obj.plate) { g.no(); return fb({ok: false, title: 'It does not move.', why: !s.obj.plate ? 'You need the metal plate. It shows the order of the signs.' : 'One clue is still missing. Look for a ? in your clues.', next: 'Back to the room'}).then(function () { shut(); }); }
        for (var i = 0, j, x; i < N; i++) if (+v[i] !== digit(s.code[i])) break;
        if (i === N) {
          s.cards.forEach(function (x) { if (!x.log) { x.log = 1; g.log({ok: !x.miss, q: x.q.q, a: x.q.a, why: x.q.x, skill: x.q.c}); } }); g.ok(wide ? 700 : 210, wide ? 180 : 250, 'Click!'); x = s.cards.filter(function (z) { return z.miss; })[0] || s.cards[0];
          return fb({ok: true, title: 'The lock opens.', why: sg(x.s, 26) + ' ' + x.q.x, next: 'Open it'}).then(function () { shut(); done(); });
        }
        j = s.code[i]; x = s.cards[j]; g.no(); var why, tt = 'Wheel ' + (i + 1) + ' is wrong.', go = null;
        if (j === 'n') why = 'This wheel is for the ' + s.room.many + '. Go back and count them again.'; else if (j === 'd') why = 'This wheel is for the star board. The stars drew a ' + s.digit + '.';
        else if (x.pick >= 0 && !x.q.opts[x.pick].ok) { x.miss = x.bad = true; if (x.no.indexOf(x.pick) < 0) x.no.push(x.pick); why = 'Look at the <b>' + SG[x.s][0] + '</b> clue again. You chose “' + x.q.opts[x.pick].t + '”. ' + (x.q.opts[x.pick].why || ''); go = j; }
        else why = 'Wheel ' + (i + 1) + ' is for the <b>' + SG[x.s][0] + '</b>. ' + (x.pick < 0 ? 'Read that clue first.' : 'Your number for it is ' + (x.pick + 1) + '.' + (s.back ? ' Which way does the arrow point?' : ''));
        return fb({ok: false, title: tt, why: why, next: go !== null ? 'Read the clue again' : 'Try again'}).then(function () { v = v.slice(0, i); if (go !== null) { bag(); card(go); } else show(); });
      },
      hint: function () { for (var i = 0; i < N; i++) { var j = s.code[i], x = s.cards[j]; if (+v[i] !== digit(j)) { if (!s.obj.plate) return 'First find the metal plate. It shows the order.'; return 'Wheel ' + (i + 1) + ' is for the ' + (j === 'n' ? s.room.many + '. Count them.' : j === 'd' ? 'star board.' : SG[x.s][0] + (x.found ? '. ' + (x.pick < 0 ? 'Read that clue first.' : x.q.opts[x.pick].ok ? 'Your number is ' + (x.pick + 1) + '.' : 'Read that clue again.') : '. Find that clue.')); } } return '~All the wheels are right. Press Open.'; },
      bot: function (w) { if (v.length < N) { var j = s.code[v.length], x = s.cards[j]; this.tap({n: String(j === 'n' ? (w ? 9 : s.n) : j === 'd' ? s.digit : x.pick + 1)}); } else this.go(); }});
  }
  /* true or false: the current runs down the board until it meets a wrong switch */
  function power() {
    if (!s.obj.fuse) { g.sfx('bump'); return talk('There is an empty place for a <b>fuse</b>. Look for one.'); }
    var lit = 0, R = s.rows;
    open({kind: 'pow', say: 'Is each yellow answer true or false?', title: 'The switch board', body: function () { return '<p class="lkl-f">Set each switch: is the answer true or false?</p>' + R.map(function (x, i) { return '<div class="lkl-row' + (i < lit ? ' lit' : '') + (x.out ? ' out' : '') + '"><i class="lkl-bulb"></i><p>' + x.q.q + ' <b class="lkl-a">' + x.say + '</b></p><span>' + [true, false].map(function (z) { return '<button type="button" data-i="' + i + '" data-v="' + (z ? 1 : 0) + '" aria-pressed="' + (x.v === z) + '"' + (x.fix ? ' disabled' : '') + '>' + (z ? 'True' : 'False') + '</button>'; }).join('') + '</span></div>'; }).join('') + '<div class="lkl-go"><button type="button" class="llg-key llg-key--main" data-go="1"' + (R.some(function (x) { return x.v === null; }) ? ' disabled' : '') + '>Turn on the power</button></div>'; },
      tap: function (d) { if (d.go) return this.go(); if (d.v) { R[d.i].v = d.v === '1'; R[d.i].out = 0; show(); } },
      go: function () {
        busy = true; lit = 0; show(); var me = this;
        (function run() {
          if (lit === 5) { R.forEach(function (x) { g.log({ok: !x.miss, q: x.q.q, a: x.q.a, why: x.q.x, skill: x.q.c}); }); g.ok(wide ? 600 : 210, 200, 'Power!'); s.done = true; s.obj.fuse = 0; s.cards.filter(function (x) { return !x.found; })[0].found = true; return fb({ok: true, title: 'The lights are on!', why: 'A printer wakes up and prints a new clue card.', next: 'Take the card'}).then(function () { shut(); card(s.cards.findIndex(function (x) { return x.pick < 0; })); }); }
          g.wait(g.still ? 80 : 340).then(function () {
            var x = R[lit]; if (P !== me) return; if (x.v === x.ok) { x.fix = 1; lit++; g.sfx('tick'); show(); return run(); }
            x.miss = 1; x.out = 1; show(); g.no();
            fb({ok: false, title: 'Light ' + (lit + 1) + ' stays dark. This one is ' + (x.ok ? 'true.' : 'false.'), why: x.ok ? x.q.x : (x.why || '') + ' ' + x.q.x, next: 'Change the switch'}).then(function () { x.v = null; show(); });
          });
        })();
      },
      hint: function () { var x = R.filter(function (z) { return z.v !== z.ok; })[0]; if (!x) return '~All the switches look right. Turn on the power.'; x.v = x.ok; x.miss = x.fix = 1; show(); return 'Switch ' + (R.indexOf(x) + 1) + ' is ' + x.ok + '. ' + x.q.x; },
      bot: function (w) { var i = R.findIndex(function (x) { return x.v === null; }); if (i < 0) return this.go(); this.tap({i: i, v: (w ? !R[i].ok : R[i].ok) ? '1' : '0'}); }});
  }
  /* join five and five: words to meanings (stars), questions to the parts of the topic (the bolts of a door) */
  function pairs(o) {
    var ln5 = [-1, -1, -1, -1, -1], sel = null, fix = [], T5 = ['yellow', 'teal', 'pink', 'purple', 'green'], miss = {};
    function join(i, j) { ln5 = ln5.map(function (z, q) { return z === i && q !== j ? -1 : z; }); ln5[j] = i; sel = null; g.sfx('tick'); }
    open({kind: 'pair ' + o.cls, say: o.say, title: o.title, body: function () { return '<p class="lkl-f">' + o.lead + '</p><div class="lkl-jn"><svg class="lkl-ls"></svg><div class="lkl-l">' + s.L.map(function (x, i) { return '<button type="button" data-l="' + i + '" style="--c:' + TN[T5[i]].wash + '" class="' + (ln5.indexOf(i) >= 0 ? 'in' : '') + (sel && sel[0] === 'l' && sel[1] === i ? ' sel' : '') + (fix.indexOf(i) >= 0 ? ' fix' : '') + '"><i>' + (i + 1) + '</i><span>' + x + '</span></button>'; }).join('') + '</div><div class="lkl-r">' + s.R.map(function (x, j) { var i = ln5[j]; return '<button type="button" data-r="' + j + '" class="' + (sel && sel[0] === 'r' && sel[1] === j ? 'sel' : '') + (fix.indexOf(i) >= 0 && i >= 0 ? ' fix' : '') + '"' + (i >= 0 ? ' style="background:' + TN[T5[i]].wash + '"' : '') + '><i>' + (i >= 0 ? i + 1 : '') + '</i><span>' + x.t + (x.a ? ' <b class="lkl-a">' + x.a + '</b>' : '') + '</span></button>'; }).join('') + '</div></div><div class="lkl-go"><button type="button" class="llg-key llg-key--main" data-go="1"' + (ln5.indexOf(-1) >= 0 ? ' disabled' : '') + '>' + o.btn + '</button></div>'; },
      after: function (bd) { var e = bd.querySelector('.lkl-ls'), l = bd.querySelectorAll('[data-l]'), r = bd.querySelectorAll('[data-r]'), h = ''; ln5.forEach(function (i, j) { if (i < 0) return; var a = l[i], z = r[j], d = 'M' + (a.offsetLeft + a.offsetWidth) + ' ' + (a.offsetTop + a.offsetHeight / 2) + 'L' + z.offsetLeft + ' ' + (z.offsetTop + z.offsetHeight / 2); h += p(d, '', 'stroke="' + K + '" stroke-width="10" stroke-linecap="round"') + p(d, '', 'stroke="' + TN[T5[i]].wash + '" stroke-width="5" stroke-linecap="round"'); }); e.innerHTML = h; },
      tap: function (d) {
        if (d.go) return this.go(); var a = d.l ? ['l', +d.l] : d.r ? ['r', +d.r] : null; if (!a || fix.indexOf(a[0] === 'l' ? a[1] : ln5[a[1]]) >= 0 && (a[0] === 'l' || ln5[a[1]] >= 0)) return;
        if (sel && sel[0] !== a[0]) join(a[0] === 'l' ? a[1] : sel[1], a[0] === 'r' ? a[1] : sel[1]); else sel = sel && sel[1] === a[1] ? null : a; show();
      },
      go: function () {
        var w = s.R.findIndex(function (x, j) { return ln5[j] !== x.i; });
        fix = s.R.filter(function (x, j) { return ln5[j] === x.i; }).map(function (x) { return x.i; });
        if (w < 0) { show(); o.log(miss); g.ok(wide ? 600 : 210, 200, o.yes); return o.done(); }
        s.R.forEach(function (x, j) { if (ln5[j] !== x.i) miss[x.i] = 1; }); show(); g.no(); var x = s.R[w], y = s.L[ln5[w]];
        return fb({ok: false, title: o.no, why: o.why(x, s.L[x.i], y), next: 'Join them again'}).then(function () { s.R.forEach(function (x, j) { if (ln5[j] !== x.i) ln5[j] = -1; }); show(); });
      },
      hint: function () { var j = s.R.findIndex(function (x, j) { return ln5[j] !== x.i; }); if (j < 0) return '~All five are right. Press the black button.'; var x = s.R[j]; miss[x.i] = 1; join(x.i, j); fix.push(x.i); show(); return 'Number ' + (x.i + 1) + ', ' + s.L[x.i] + ', is in place now.'; },
      bot: function (w) { var j = ln5.indexOf(-1); if (j < 0) return this.go(); var i = s.R[j].i, f = [0, 1, 2, 3, 4].filter(function (z) { return z !== i && ln5.indexOf(z) < 0; })[0]; if (w && f >= 0) i = f; if (ln5.indexOf(i) >= 0) i = [0, 1, 2, 3, 4].filter(function (z) { return ln5.indexOf(z) < 0; })[0]; this.tap({l: String(i)}); this.tap({r: String(j)}); }});
  }
  function stars() {
    pairs({cls: 'st', say: 'Which meaning belongs to each word?', title: 'The star board', lead: 'Join each word to its meaning. Tap a word, then a meaning.', btn: 'Light the stars', yes: 'All five!', no: 'Some stars stay dark.', why: function (x, t1, y) { return '“' + x.t + '” That is <b>' + t1 + '</b>, not ' + y + '.'; },
      log: function (m) { s.R.forEach(function (x) { g.log({ok: !m[x.i], q: 'Which word means this? ' + x.t, a: s.L[x.i], why: '', skill: 'words'}); }); },
      done: function () { busy = true; return g.wait(700).then(function () { s.done = true; open({kind: 'sky', fixed: 1, title: 'The stars draw a number', body: function () { return '<div class="lkl-sky">' + starDigit(s.digit, wide ? 230 : 260) + '</div>'; }, tap: function () {}}); return fb({ok: true, title: 'The number is ' + s.digit + '.', why: 'Keep it for the lock. It is in your bag now.', next: 'Back to the room'}); }).then(function () { shut(); g.ok(pos('dev')[0], pos('dev')[1]); }); }});
  }
  function sort() {
    pairs({cls: 'so', say: 'Which part of the topic is each question about?', title: 'The door has five bolts', lead: 'Join each question to its part of the topic. One for each bolt.', btn: 'Turn the handle', yes: 'Clunk!', no: 'Some bolts do not move.', why: function (x, t1, y) { return '“' + x.t + '” This is about <b>' + t1 + '</b>, not ' + y.charAt(0).toLowerCase() + y.slice(1) + '.'; },
      log: function (m) { s.R.forEach(function (x) { g.log({ok: !m[x.i], q: 'Which part of the topic is this about? ' + x.t, a: s.L[x.i], why: 'The answer is ' + x.a + '. ' + x.q.x, skill: x.q.c}); }); },
      done: function () { busy = true; return g.wait(900).then(function () { busy = false; shut(); leave(); }); }});
  }
  /* one jar has a wrong label; then the fact that proves it */
  function fake() {
    var J = s.jars, F = J[s.fake], st = 0, no = [], fo = [], m1 = 0, m2 = 0;
    open({kind: 'fake', say: 'Find the false label. Then find the proof.', title: 'Which label is a fake?', body: function () { return '<div class="lkl-js">' + J.map(function (x, i) { return '<button type="button" data-j="' + i + '" class="' + (no.indexOf(i) >= 0 ? 'fix' : '') + (st && i === s.fake ? ' sel' : '') + '"' + (st || no.indexOf(i) >= 0 ? ' disabled' : '') + '>' + svg('<g ' + IS + '>' + jar(s.seed + i, i) + '</g>', wide ? 92 : 62, 0, '0 4 100 100') + '<span>' + x.q.q + ' <b class="lkl-a">' + x.say + '</b></span></button>'; }).join('') + '</div>' + (st ? '<p class="lkl-f">Which fact proves that it is a fake?</p><div class="lkl-fs">' + s.facts.map(function (i, z) { return '<button type="button" data-f="' + i + '"' + (fo.indexOf(i) >= 0 ? ' disabled' : '') + '><i>' + (z + 1) + '</i><span>' + J[i].q.x + '</span></button>'; }).join('') + '</div>' : '<p class="lkl-f">Three labels are true. Tap the one that is wrong.</p>'); },
      tap: function (d) {
        var i = +(d.j || d.f), x = J[i], me = this;
        if (d.j) { if (i === s.fake) { st = 1; g.sfx('ok'); return show(); } m1 = 1; no.push(i); show(); g.no(); return fb({ok: false, title: 'That label is true.', why: x.q.x, next: 'Look at the others'}); }
        if (d.f) { if (i === s.fake) { g.log({ok: !m1, q: F.q.q, a: F.q.a, why: F.q.x, skill: F.q.c}); if (m2) g.log({ok: false, q: 'A label says: ' + F.q.q + ' ' + F.say + '. Which fact proves it is wrong?', a: F.q.x, why: '', skill: F.q.c}); s.done = true; s.obj.key = 1; g.ok(wide ? 600 : 210, 200, 'A key!'); return fb({ok: true, title: 'Fake found! It should say: ' + F.q.a, why: (F.q._w.why || F.q.x) + ' There is a small key in the jar.', next: 'Take the key'}).then(function () { shut(); }); }
          m2 = 1; fo.push(i); show(); g.no(); return fb({ok: false, title: 'True, but it is about another jar.', why: 'It fits the question “' + x.q.q + '” Find the fact about your jar.', next: 'Try again'}); }
      },
      key: function (z) { z = +z - 1; if (st && s.facts[z] != null && fo.indexOf(s.facts[z]) < 0) this.tap({f: String(s.facts[z])}); else if (!st && z >= 0 && z < 4 && no.indexOf(z) < 0) this.tap({j: String(z)}); },
      hint: function () { var i = [0, 1, 2, 3].filter(function (z) { return z !== s.fake && (st ? s.facts.indexOf(z) >= 0 && fo.indexOf(z) < 0 : no.indexOf(z) < 0); })[0]; if (i == null) return '~There is only one left.'; (st ? fo : no).push(i); if (st) m2 = 1; else m1 = 1; show(); return st ? 'One fact is about another jar. It is gone now.' : 'Jar ' + (i + 1) + ' is true. ' + J[i].q.x; },
      bot: function (w) { var A = st ? s.facts : [0, 1, 2, 3], i = w ? A.filter(function (z) { return z !== s.fake && (st ? fo : no).indexOf(z) < 0; })[0] : s.fake; if (i == null) i = s.fake; this.tap(st ? {f: String(i)} : {j: String(i)}); }});
  }
  /* an envelope with a piece of the map. A wrong answer is explained, then another question comes */
  function envelope(i, it) {
    var x = s.env[i];
    open({kind: 'card', say: 'Answer the question to get a piece of the map.', title: 'A sealed envelope: map piece ' + (i + 1), body: function () { return ques(x.q) + opts(x.q, -1, x.no || []); },
      tap: function (d) {
        if (!d.o) return; var q = x.q, o = q.opts[+d.o], me = this; g.log({ok: o.ok && !x.help, q: q.q, a: q.a, why: q.x, skill: q.c});
        wrap.querySelectorAll('.llg-opts button').forEach(function (e, j) { e.disabled = true; if (q.opts[j].ok) e.classList.add('ok'); else if (j === +d.o) e.classList.add('no'); });
        if (o.ok) { it.done = true; s.got[i] = 1; if (s.got.filter(Boolean).length === 5) s.done = true; g.ok(wide ? 600 : 210, 220, 'Map piece!'); return fb({ok: true, title: 'The envelope opens.', why: q.x, next: 'Take the piece'}).then(function () { shut(); if (s.done) { g.ok(pos('dev')[0], pos('dev')[1]); talk('The map is complete! Follow the path at the door.'); } }); }
        g.no(); return fb({ok: false, title: 'It stays shut.', why: (o.why || '') + ' ' + q.x, show: 'Answer: <b>' + q.a + '</b>', next: 'New question'}).then(function () { if (P !== me) return; for (var n = 0; n < 40; n++) { x.q = g.deck.next({cat: q.c}); if (L.text(x.q.q) !== L.text(q.q) && !all.some(function (z) { return (z.env || []).concat(z.cards).some(function (y) { return y !== x && L.text(y.q.q) === L.text(x.q.q); }); })) break; } x.no = []; x.help = 0; show(); });
      },
      key: function (z) { if (/^[1-4]$/.test(z) && (x.no || []).indexOf(z - 1) < 0) this.tap({o: String(z - 1)}); },
      hint: function () { x.no = x.no || []; if (x.no.length > 1) return '~Two answers are left. Test each one in the question.'; var w = bad(x.q, x.no); x.no.push(w); show(); return 'It is not number ' + (w + 1) + '. ' + (x.q.opts[w].why || ''); },
      bot: function (w) { this.tap({o: String(w ? bad(x.q, x.no || []) : good(x.q))}); }});
  }
  /* the finished map: a path past four of the five signs */
  function chart(w) {
    var T = s.turn ? [[0, 1], [1, 0], [3, 0], [2, 1], [4, 1], [4, 0], [1, 1]] : [[0, 0], [2, 0], [1, 1], [3, 1], [4, 0], [4, 1], [3, 0]], q = T.map(function (z) { return [50 + z[0] * 100, z[1] ? 178 : 62]; }), d = 'M' + q[0], a = '', i;
    for (i = 1; i < 6; i++) { var A = q[i - 1], Z = q[i], m = [(A[0] + Z[0]) / 2, (A[1] + Z[1]) / 2], g1 = Math.atan2(Z[1] - A[1], Z[0] - A[0]) * 180 / Math.PI; d += 'L' + Z; a += '<path transform="translate(' + m + ') rotate(' + g1 + ')" d="M-8-9L8 0-8 9z" fill="#B0155F"/>'; }
    return svg('<g ' + IS + '>' + rep(0, 4, 1, function (i) { return s.got[i] ? b(i * 100, 0, 100, 240, TN[['green', 'yellow', 'teal', 'orange', 'pink'][i]].soft, 0, 'stroke-width="2"') : ''; }) + [[30, 130], [250, 30], [330, 215], [140, 215]].map(function (z) { return p('M' + z[0] + ' ' + z[1] + 'l11-22 11 22zM' + (z[0] + 16) + ' ' + z[1] + 'l9-16 9 16z', '#ADDCB9', 'stroke-width="2"'); }).join('') + ln('M200 120q20-10 40 0t40 0M420 120q16-8 32 0t32 0', '#6FA5E0', 4) + p(d, '', 'stroke="#B0155F" stroke-width="6" stroke-dasharray="3 13"') + a + c(q[0][0], q[0][1], 15, '#fff') + c(q[0][0], q[0][1], 5, K) + p('M' + (q[5][0] - 17) + ' ' + (q[5][1] + 24) + 'v-30q0-18 17-18t17 18v30z', '#8D6BC9') + [1, 2, 3, 4, 6].map(function (z, j) { return c(q[z][0], q[z][1], 27, '#fff') + t(q[z][0] - 18, q[z][1] - 18, 1.5, p(SG[s.signs[j]][2], SG[s.signs[j]][1], 'stroke-width="1.800"')); }).join('') + rep(0, 4, 1, function (i) { return s.got[i] ? '' : b(i * 100, 0, 100, 240, '#EFE3CC', 0, 'stroke-dasharray="8 8" stroke-width="2"'); }) + '</g>', w, w * .48, '-3 -3 506 246');
  }
  function look() { open({kind: 'map', title: s.done ? 'The finished map' : 'The map: ' + s.got.filter(Boolean).length + ' of 5 pieces', body: function () { return '<div class="lkl-mp">' + chart(wide ? 720 : 380) + '</div><p class="lkl-f">' + (s.done ? 'Follow the path from the dot to the door. The door has levers with these signs.' : 'Search the room for envelopes. Each one holds a piece.') + '</p>'; }, tap: function () {}, bot: function () { shut(); }}); }
  function levers() {
    if (!s.done) { g.sfx('bump'); return talk('Five levers with signs. Which order? <b>Finish the map first.</b>'); }
    var on = [];
    open({kind: 'map', say: 'Follow the path from the dot. Pull the levers in that order.', title: 'Pull four levers', body: function () { return '<div class="lkl-mp">' + chart(wide ? 560 : 372) + '</div><div class="lkl-lv">' + s.lev.map(function (z, i) { var u = on.indexOf(z); return '<button type="button" data-v="' + z + '" class="' + (u >= 0 ? 'dn' : '') + '" aria-label="' + SG[z][0] + ' lever">' + sg(z, wide ? 44 : 34) + '<i></i>' + (u >= 0 ? '<b>' + (u + 1) + '</b>' : '') + '</button>'; }).join('') + '</div>'; },
      tap: function (d) {
        if (!d.v) return; var z = +d.v, w = s.signs[on.length]; if (on.indexOf(z) >= 0) return;
        if (z === w) { on.push(z); g.sfx('ok'); show(); if (on.length === 4) { busy = true; g.wait(500).then(function () { busy = false; shut(); leave(); }); } return; }
        g.no(); var n = on.length; return fb({ok: false, title: 'The levers jump back up.', why: (n ? 'After the ' + SG[on[n - 1]][0] + ', the path' : 'Start at the dot. The path') + ' does not go to the ' + SG[z][0] + ' next. Follow the arrows.', next: 'Try again'}).then(function () { on = []; show(); });
      },
      key: function (z) { if (/^[1-5]$/.test(z)) this.tap({v: String(s.lev[z - 1])}); },
      hint: function () { return 'The next sign on the path is the ' + SG[s.signs[on.length]][0] + '.'; }, bot: function (w) { this.tap({v: String(s.signs[w ? 4 : on.length])}); }});
  }
  function atDev() {
    if (s.plan === 'map') return look();
    if (s.done) { g.sfx('tick'); return talk('The ' + DN[s.plan][0] + ' is finished. Well done!', 2500); }
    if (s.plan === 'power') power(); else if (s.plan === 'stars') stars(); else if (s.plan === 'fake') fake(); else lock(function () { s.done = true; s.obj.handle = 1; draw(); tell(); g.ok(pos('dev')[0], pos('dev')[1]); talk('A door handle was in the chest! Take it to the door.'); });
  }
  function atDoor() {
    if (s.plan === 'map') return levers();
    if (s.plan === 'chest') { if (!s.obj.handle) { g.sfx('bump'); return talk('Five bolts, but the <b>handle is missing</b>. Is it in the chest?'); } return sort(); }
    lock(leave);
  }
  /* out of the room: the door swings, Kettle remembers, the class gets its room word */
  function leave() {
    busy = true; s.out = true; opened++; if (cont) { cont.remove(); cont = null; } bag(); g.sfx('win'); g.say('The door is open!'); var e = sv.querySelector('.lkl-door'), at = pos('door'); e.classList.add('on'); g.burst(at[0], at[1], 26);
    g.wait(g.still ? 200 : 1100).then(function () {
      busy = false; if (k === 4) return party();
      open({kind: 'next', fixed: 1, title: 'Door ' + opened_() + ' is open', body: function () { return '<div class="lkl-nx">' + svg(robot(k + 1, 'wow'), wide ? 190 : 130, 0, '-4 -4 140 146') + '<div><p class="lkl-me">“' + MEM[k] + '”</p><p>Time to stop? Write down this <b>room word</b>:</p><p class="lkl-wd">' + words(seed, k + 1) + '</p><p class="lkl-sm">Next lesson: same topic, same level, then “I have a room word” in room 1.</p></div></div><div class="lkl-go"><button type="button" class="llg-key llg-key--main" data-go="1">Go to room ' + (k + 2) + '</button></div>'; }, tap: function (d) { if (d.go) { shut(true); enter(k + 1); } }, key: function (z) { if (z === 'Enter') this.tap({go: 1}); }, bot: function () { this.tap({go: 1}); }});
    });
  }
  function opened_() { return k + 1; }
  function back() { // continue with a room word
    open({kind: 'next', title: 'I have a room word', body: function () { return '<label class="lkl-in">Type the two words from last lesson<input type="text" maxlength="12" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="OWL MOON"></label><p class="lkl-er" aria-live="polite"></p><div class="lkl-go"><button type="button" class="llg-key llg-key--main" data-go="1">Open that door</button></div>'; },
      after: function (bd) { var i = bd.querySelector('input'); g.on(i, 'keydown', function (e) { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); P.tap({go: 1}); } }); g.wait(60).then(function () { i.focus({preventScroll: true}); }); },
      tap: function (d) { if (!d.go) return; var z = unword(wrap.querySelector('input').value); if (!z) { wrap.querySelector('.lkl-er').textContent = 'That is not a room word. Check the spelling of both words.'; return; } seed = z.seed; all = build(g, seed); opened = z.k; shut(true); enter(z.k); }, bot: function () { shut(); }});
  }
  function party() {
    tray.innerHTML = ''; bub.hidden = true; busy = true; g.say('The party can start!');
    var bl = ['pink', 'yellow', 'teal', 'purple', 'orange', 'green', 'blue'];
    sv.innerHTML = '<g ' + IS + '>' + t(B0[0], B0[1] + (wide ? 0 : -20), B0[2], b(-2000, -1200, 5200, 1700, '#BFE6F8', 0, NS) + c(210, 90, 60, '#FBE27D') + p('M-2000 400Q200 190 640 330T3000 260V900H-2000z', '#ADDCB9') + p('M-2000 440Q400 360 900 430T3000 400V1900H-2000z', '#8FCB9F') + p('M250 -60Q600 120 950 -60', '', 'stroke-width="3"') + bl.map(function (z, i) { var x = 290 + i * 93, y = -18 + 70 * (1 - Math.pow((x - 600) / 330, 2)); return p('M' + x + ' ' + y.toFixed(0) + 'l44 4-20 42z', TN[z].wash); }).join('') + bl.map(function (z, i) { var x = 300 + i * 100 + i % 2 * 20, y = 170 + i % 3 * 26; return '<g class="lkl-fl">' + p('M' + x + ' ' + (y + 34) + 'q14 60-6 120', '', 'stroke-width="2.500"') + '<ellipse cx="' + x + '" cy="' + y + '" rx="28" ry="34" fill="' + TN[z].wash + '"/>' + ln('M' + (x - 12) + ' ' + (y - 12) + 'q2-8 8-10', '#fff', 5) + '</g>'; }).join('') + cr('sci1', {tone: 'pink', mood: 'glad'}, 236, 300, 1.15) + cr('sci2', {tone: 'yellow', mood: 'glad'}, 330, 262, 1.25) + cr('sci3', {tone: 'purple', mood: 'glad'}, 752, 262, 1.25) + cr('sci4', {tone: 'orange', mood: 'glad'}, 852, 300, 1.15) + b(420, 418, 360, 26, '#FFF6E4', 6) + p('M446 444v70M754 444v70', '', 'stroke-width="12"') + t(84, 0, 1, b(520, 344, 160, 74, '#F5B8D3', 10) + p('M520 366q14 24 28 0t28 0 28 0 28 0 28 0 20 0V350q0-6-8-6H528q-8 0-8 8z', '#FFF6E4') + b(552, 300, 96, 46, '#CDB6F1', 8) + p('M576 300v-24M600 300v-24M624 300v-24', '', 'stroke-width="7"') + [576, 600, 624].map(function (x) { return p('M' + x + ' 274q-8-10 0-20 8 10 0 20z', '#FBD34D', 'stroke-width="2.500" class="lkl-tw"'); }).join('')) + t(440, 270, 1.080, robot(5, 'glad'))) + '</g>';
    g.sfx('win'); for (var i = 0; i < 4; i++) g.burst(W * (.2 + i * .2), 180, 12);
    fb({ok: true, title: '“' + MEM[4] + '”', why: 'You opened every door. All five lights in Kettle’s memory are on.', next: 'Finish'}).then(function () { g.end({title: 'The lab is open!', line: 'Time ' + clock() + '. Hints used: ' + hints + '. Kettle remembers everything now.', stars: Math.max(1, g.stars() - (paid === true ? 1 : 0)), pic: svg(robot(5, 'glad'), 200, 0, '-4 -4 140 146')}); });
  }
  g.up = function () { g.end({title: 'Time is up', line: 'You opened ' + k + ' of 5 doors. ' + (k ? 'Room word for next lesson: <b>' + words(seed, k) + '</b>' : 'Next time, ask Kettle for a hint.')}); };

  g.on(sv, 'click', function (e) { var h = e.target.closest('.lkl-hot'); if (h) hit(h.dataset.h); });
  g.on(sv, 'keydown', function (e) { var h = e.target.closest('.lkl-hot'); if (h && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); hit(h.dataset.h); } });
  g.on(tray, 'click', function (e) { var q = e.target.closest('button'); if (!q || busy || P || g.paused) return; q = q.dataset.t; g.sfx('pop'); if (/^\d$/.test(q)) card(+q); else if (q === 'map') look(); else talk({plate: 'Put the numbers in this order, the way the arrow points.', star: 'The stars drew a ' + s.digit + '.', fuse: 'This goes in the switch board.', key: 'What does this key open? Look for a padlock.', handle: 'This fits the door.'}[q], 4000); });
  g.on(g.el, 'click', function (e) { if (e.target.closest('[data-c]') && !busy && !P) back(); });
  g.key = function (z, e) { if (P && P.key && !busy && !(z === 'Enter' && e && e.target.tagName === 'BUTTON')) P.key(z); else if (!P && /^h$/i.test(z)) hit('rob'); };
  var owe = false; g.bot = function (w) { if (busy) return false; owe = owe || w; if (P) { w = owe && !/code|next|sky/.test(P.kind); if (w) owe = false; P.bot(w); return true; } if (s.out) return false; var z = step(); if (z.k === 'card') card(z.i); else hit(String(z.k === 'prop' ? z.i : z.k)); return true; };
  g.see = function () { return s; }; enter(0);
}

document.head.appendChild(L.h('style', '', `
.lkl-room{overflow:visible}.lkl-hot{cursor:pointer;outline:none}.lkl-hot .f{fill:transparent;stroke:none;pointer-events:all}.lkl-hot:hover .f,.lkl-hot:focus-visible .f{fill:rgba(255,255,255,.3);stroke:#fff;stroke-width:4;stroke-dasharray:9 9}.lkl-look .f{fill:rgba(251,211,77,.5);stroke:#fff;stroke-width:6;animation:lklP 1s infinite}@keyframes lklP{50%{fill:rgba(251,211,77,.15)}}
.lkl-mv{transform-box:fill-box;transition:transform .42s cubic-bezier(.3,1.3,.5,1)}.on .lkl-mv{transform:var(--m)}.lkl-door .lkl-mv{transition-duration:.9s}
.lkl-sp{transform-box:fill-box;transform-origin:center;animation:lklS 2.6s ease-in-out infinite}@keyframes lklS{0%,100%{transform:scale(.35);opacity:.5}50%{transform:scale(1.1);opacity:1}}
.lkl-spin,.lkl-min,.lkl-hr{transform-box:fill-box;transform-origin:center;animation:lklR 24s linear infinite}.lkl-spin.back{animation-direction:reverse}.lkl-min{transform-box:view-box;transform-origin:600px 178px;animation-duration:60s;animation-delay:-9s}.lkl-hr{transform-box:view-box;transform-origin:600px 178px;animation-duration:720s;animation-delay:-607s}@keyframes lklR{to{transform:rotate(360deg)}}
.lkl-tw{animation:lklT 3s ease-in-out infinite}@keyframes lklT{50%{opacity:.45}}.lkl-fl{animation:llgBob 3.2s ease-in-out infinite;transform-box:fill-box}.lkl-bobs{animation:llgBob 2.8s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}.lkl-bu{animation:lklU 8s linear infinite}@keyframes lklU{to{transform:translateY(-380px)}}
.lkl-draw{stroke-dasharray:1;animation:lklD 1.8s ease-out both}@keyframes lklD{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
.lkl-t{display:flex;justify-content:center;gap:10px;pointer-events:none}.lkl-i{position:relative;display:inline-flex;align-items:center;justify-content:center;gap:6px;min-width:66px;height:64px;padding:0 9px;border:2.5px solid #1F2A2E;border-radius:14px;background:#FFF9E9;font-size:19px;font-weight:700;pointer-events:auto}button.lkl-i{cursor:pointer;box-shadow:0 4px 0 #1F2A2E}.lkl-i.pop{animation:lklI .5s}button.lkl-i:hover{transform:translateY(-3px)}@keyframes lklI{0%{transform:scale(.4)}70%{transform:scale(1.12)}}.lkl-i.no{border-style:dashed;background:rgba(255,249,233,.72);color:#4A4F52;font-size:24px}.lkl-i.no.lkl-pl{font-size:19px}.lkl-i>b{position:absolute;right:-8px;top:-10px;display:grid;place-items:center;min-width:29px;height:29px;border:2.5px solid #1F2A2E;border-radius:50%;background:#ADDCB9;font-size:19px;line-height:1}.lkl-i>b.x{background:#F6AC80}.lkl-i.new{background:#FBE27D}.lkl-pl{min-width:150px;background:#C6D0D9}.lkl-pl span{display:grid}.lkl-pl em{font-style:normal;font-size:27px}
.lkl-bub{z-index:9;padding:12px 16px;border:2.5px solid #1F2A2E;border-radius:18px;background:#fff;font-size:20px;line-height:1.28;pointer-events:none;transform:translateY(-100%);margin-top:112px;animation:none}.lkl-bub::after{content:'';position:absolute;right:52px;bottom:-13px;width:20px;height:20px;border:solid #1F2A2E;border-width:0 2.5px 2.5px 0;background:#fff;transform:rotate(45deg)}
.lkl-boo{animation:lklI .4s;pointer-events:none}.lkl-c .llg-key{width:100%;min-height:44px;font-size:19px!important}
.lkl-w{position:absolute;inset:-700px;z-index:15;padding:700px;background:rgba(20,24,40,.5)}.lkl-p{width:min(100% - 12px,980px);margin:6px auto 0;padding:12px 22px 14px;border:3px solid #1F2A2E;border-radius:24px;background:#FFFDF6;box-shadow:7px 7px 0 var(--g-wash);transform-origin:50% 0}.lkl-p .llg-key--main{color:#fff}.lkl-h{display:flex;align-items:center;gap:10px;margin-bottom:8px}.lkl-h h3{flex:1;display:flex;align-items:center;gap:10px;font-size:25px;line-height:1.15}.lkl-h .llg-key{min-height:44px;padding:4px 16px;font-size:19px!important}.lkl-h [data-q]{background:#99D6D1}
.lkl-f{display:flex;align-items:center;justify-content:center;gap:8px;margin:8px 0!important;font-size:20px;text-align:center}.lkl-k-card .lkl-f{display:block}.lkl-f svg{vertical-align:middle}.lkl-n:not(:empty){margin-top:9px;padding:8px 14px;border-radius:12px;background:#D7F1EE;font-size:20px;line-height:1.3}
.lkl-k-card .llg-ask-q{font-size:25px;margin:2px 0 12px;text-align:center}.lkl-k-card .llg-ask-p{margin-bottom:4px}.lkl-k-card .llg-opts{gap:11px}.lkl-k-card .llg-opts button{min-height:60px}.llg-opts .lkl-on{outline:5px solid #1F2A2E;outline-offset:-2px;background:#FBE27D}
.lkl-2{display:grid;grid-template-columns:1fr 1.1fr;gap:30px}.lkl-2 h4{margin:4px 0 12px;font-size:20px}.lkl-cs{display:flex;gap:15px;margin-bottom:14px}.lkl-2 p{font-size:20px;margin-top:10px}.lkl-pl.big{gap:14px;padding:0 18px}.lkl-wh{display:flex;justify-content:center;gap:12px;margin-bottom:14px}.lkl-wh span{display:grid;place-items:center;width:74px;height:84px;border:3px solid #1F2A2E;border-radius:14px;background:linear-gradient(#D9D2C2,#fff 30%,#fff 70%,#D9D2C2);font:700 48px/1 Fraunces,serif}.lkl-wh .at{box-shadow:0 0 0 5px #FBD34D}.lkl-kp{display:grid;grid-template-columns:repeat(6,1fr);gap:9px}.lkl-kp .llg-key{padding:4px;font-size:25px!important}.lkl-kp [data-n=del]{grid-column:span 3;font-size:21px!important}.lkl-kp [data-n=go]{grid-column:span 6;font-size:21px!important}
.lkl-a{display:inline-block;max-width:100%;padding:0 9px;border:2px solid #1F2A2E;border-radius:9px;background:#FFF6D2}.lkl-row{display:grid;grid-template-columns:34px 1fr auto;align-items:center;gap:14px;padding:6px 12px;border:2.5px solid #1F2A2E;border-radius:14px;margin-bottom:7px;background:#EEF3F6;font-size:19.5px;line-height:1.42;transition:background .2s}.lkl-row.lit{background:#FFF3B8}.lkl-row.out{background:#FDDCCB}.lkl-bulb{width:32px;height:32px;border:3px solid #1F2A2E;border-radius:50%;background:#6E7E88}.lit .lkl-bulb{background:#FBD34D;box-shadow:0 0 0 6px #FBE27D}.lkl-row>span{display:flex}.lkl-row button{min-width:74px;min-height:46px;border:2.5px solid #1F2A2E;background:#fff;font-size:19px;font-weight:700;cursor:pointer}.lkl-row button:first-child{border-radius:14px 0 0 14px}.lkl-row button:last-child{border-radius:0 14px 14px 0;margin-left:-2.5px}.lkl-row button[aria-pressed=true]{background:#ADDCB9}.lkl-row button:last-child[aria-pressed=true]{background:#F5B8D3}.lkl-go{display:flex;justify-content:center;margin-top:9px}
.lkl-jn{position:relative;display:grid;grid-template-columns:250px 1fr;gap:84px}.lkl-ls{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}.lkl-l,.lkl-r{display:grid;gap:8px;grid-auto-rows:1fr}.lkl-jn button{display:flex;align-items:center;gap:11px;min-height:58px;padding:5px 12px;border:2.5px solid #1F2A2E;border-radius:14px;background:#fff;font-size:19.5px;line-height:1.3;text-align:left;cursor:pointer}.lkl-l button{background:var(--c)!important;font-weight:700}.lkl-jn i,.lkl-fs i{display:grid;place-items:center;flex:none;width:28px;height:28px;border:2px solid #1F2A2E;border-radius:50%;background:#fff;font-style:normal;font-size:17px;font-weight:700}.lkl-jn .sel{box-shadow:0 0 0 5px #1F2A2E}.lkl-jn .fix{cursor:default}.lkl-jn .fix i{background:#4FA86A;color:#fff}.lkl-so .lkl-l button{border-radius:30px 8px 8px 30px;box-shadow:inset 0 -8px 0 rgba(31,42,46,.14);transition:transform .4s}.lkl-so .lkl-l .fix{transform:translateX(-16px)}
.lkl-js{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}.lkl-js button{display:grid;justify-items:center;align-content:start;gap:8px;padding:10px;border:2.5px solid #1F2A2E;border-radius:16px;background:#F6E3C8;font-size:19.5px;line-height:1.36;cursor:pointer;color:#1F2A2E}.lkl-js button:not(:disabled):hover{background:#FBE27D}.lkl-js .sel{background:#F9C9B6;box-shadow:0 0 0 4px #1F2A2E}.lkl-js .fix{background:#E5F6E9}.lkl-k-fake .lkl-js svg{transition:height .2s}.lkl-fs{display:grid;gap:7px}.lkl-fs button{display:flex;align-items:center;gap:12px;min-height:46px;padding:5px 14px;border:2.5px solid #1F2A2E;border-radius:13px;background:#fff;font-size:19.5px;line-height:1.25;text-align:left;cursor:pointer}.lkl-fs button:hover{background:#FFF6D2}.lkl-fs button:disabled{opacity:.4}
.lkl-sky,.lkl-mp{display:grid;place-items:center}.lkl-lv{display:flex;justify-content:center;gap:20px;margin-top:10px}.lkl-lv button{position:relative;display:grid;justify-items:center;gap:6px;width:92px;padding:9px 0 12px;border:2.5px solid #1F2A2E;border-radius:16px;background:#E4EEF3;cursor:pointer}.lkl-lv i{width:18px;height:48px;border:2.5px solid #1F2A2E;border-radius:10px;background:linear-gradient(#E8675A 45%,#3B4A55 45%)}.lkl-lv .dn{background:#ADDCB9}.lkl-lv .dn i{transform:scaleY(-1)}.lkl-lv b{position:absolute;right:-9px;top:-10px;width:31px;height:31px;border:2.5px solid #1F2A2E;border-radius:50%;background:#FBE27D;font-size:19px;line-height:26px}
.lkl-nx{display:flex;align-items:center;justify-content:center;gap:30px}.lkl-nx p{font-size:21px}.lkl-nx .lkl-me{margin-bottom:14px;font:700 28px/1.25 Fraunces,serif}.lkl-nx .lkl-wd{display:inline-block;margin:8px 0;padding:6px 24px;border:3px dashed #1F2A2E;border-radius:14px;background:#FBE27D;font:700 38px/1.2 Fraunces,serif;letter-spacing:.04em;user-select:all;-webkit-user-select:all}.lkl-nx .lkl-sm{font-size:19px}.lkl-in{display:grid;justify-items:center;gap:12px;font-size:22px;font-weight:700}.lkl-in input{width:min(100%,420px);padding:10px 16px;border:3px solid #1F2A2E;border-radius:16px;background:#fff;color:#1F2A2E;font:700 34px/1.2 Fraunces,serif;text-align:center;text-transform:uppercase}.lkl-er{min-height:28px;font-size:20px;text-align:center;color:#A92B1E;font-weight:700}
@container (max-width:640px){.lkl-t{gap:7px}.lkl-i{min-width:50px;height:52px;padding:0 5px;font-size:15px}.lkl-i>b{min-width:25px;height:25px;font-size:16px;right:-6px;top:-9px}.lkl-pl{min-width:112px;gap:3px}.lkl-pl em{font-size:20px}.lkl-i.no.lkl-pl{font-size:16px}.lkl-bub{font-size:16.5px;padding:9px 12px;margin-top:86px}.lkl-bub::after{right:130px}.lkl-c .llg-key{font-size:16px!important;padding:4px}
.lkl-p{padding:9px 10px 12px;border-radius:18px;box-shadow:none}.lkl-h{gap:6px;margin-bottom:6px}.lkl-h h3{font-size:19px;gap:6px}.lkl-h h3 svg{width:28px;height:28px;flex:none}.lkl-h .llg-key{padding:4px 9px;font-size:15px!important}.lkl-f{font-size:16px;margin:6px 0!important}.lkl-n:not(:empty){font-size:16px}.lkl-k-card .llg-ask-q{font-size:20px;margin-bottom:9px}.lkl-k-card .llg-ask-p svg{max-height:130px}.lkl-k-card .llg-opts{gap:8px}.lkl-k-card .llg-opts button{min-height:50px;font-size:18px}
.lkl-2{grid-template-columns:1fr;gap:10px}.lkl-2 h4{margin:0 0 8px;font-size:16px}.lkl-2 p{font-size:16px}.lkl-cs{margin-bottom:8px}.lkl-wh span{width:62px;height:66px;font-size:38px}
.lkl-row{grid-template-columns:22px 1fr auto;gap:8px;padding:5px 7px;font-size:15.5px;line-height:1.36}.lkl-bulb{width:21px;height:21px;border-width:2.5px}.lkl-row button{min-width:49px;min-height:44px;font-size:15px;padding:0}.lkl-a{padding:0 5px;border-width:1.5px}
.lkl-jn{grid-template-columns:122px 1fr;gap:26px}.lkl-jn button{font-size:15.5px;padding:4px 7px;gap:6px;min-height:50px;line-height:1.22}.lkl-jn i{width:22px;height:22px;font-size:14px}.lkl-l,.lkl-r{gap:6px;grid-auto-rows:auto;align-content:space-between}.lkl-k-pair .lkl-f{display:none}.lkl-js{grid-template-columns:1fr 1fr;gap:7px}.lkl-js button{font-size:15.5px;padding:6px;gap:3px;line-height:1.28}.lkl-fs button{font-size:15.5px;padding:4px 8px;gap:8px}
.lkl-lv{gap:8px}.lkl-lv button{width:68px}.lkl-nx{flex-direction:column;gap:8px;text-align:center}.lkl-nx p,.lkl-nx .lkl-sm{font-size:16.5px}.lkl-nx .lkl-me{font-size:22px;margin-bottom:8px}.lkl-nx .lkl-wd{font-size:32px}.lkl-in{font-size:18px}.lkl-in input{font-size:28px}}`));

L.game({
  id: 'locked-lab', name: 'The Locked Lab', grades: '6 to 10', time: '15 to 20 min', tone: 'purple', packs: true, timed: true, timeUp: function (g) { g.up(); },
  goal: 'The lab is locked and its robot lost its memory. Search five rooms and find out what happened.',
  how: ['Tap things to find clues.', 'Your answers open the locks.', 'Stuck? Tap the robot for a hint.'],
  levels: {bronze: 'Remember it', silver: 'Use it', gold: 'Think hard'}, keys: 'Tab moves around the room, Enter looks inside. Numbers choose answers and turn the lock. H asks for a hint.',
  sky: '#8A86DC', start: start,
  cover: function () {
    var R = ROOMS[0], bk = {door: ['#F2C14E', '#4FA8A0', 90]};
    return '<svg viewBox="0 0 500 460" preserveAspectRatio="xMidYMid slice"><g ' + IS + '>' + b(-400, -300, 1300, 1000, '#8A86DC', 0, NS) + ln('M-60 -100Q-120 200 -90 480M60 -100Q20 200 40 480M440 -100Q490 200 470 480', '#6F6AC8', 9) + p('M28 226V96Q28 34 96 34T164 96V226z', '#1E2658', 'stroke-width="18"') + p('M28 226V96Q28 34 96 34T164 96V226z', '#1E2658', 'stroke="#FBE27D" stroke-width="10"') + c(112, 104, 26, '#FFF1BF') + c(104, 98, 5, '#EED98F', NS) + [[58, 92], [66, 170], [134, 172], [90, 60], [100, 196]].map(function (z) { return c(z[0], z[1], 3.5, '#FFF6D2', NS); }).join('') + p('M96 34V226M28 140H164', '', 'stroke-width="5"') + b(-400, 330, 1300, 60, '#C08A58') + b(-400, 380, 1300, 400, '#93613F') + '<ellipse cx="270" cy="420" rx="190" ry="24" fill="#CDB6F1"/><g class="on">' + t(196, 34, 1.050, door(bk, 'power').replace('--m:scaleX(.1)', '--m:scaleX(.8)')) + '</g>' + t(24, 282, 1.250, R.P[2][1]) + t(48, 192, .95, R.P[0][1]) + t(388, 312, 1.050, R.P[4][1]) + t(400, 232, .9, ROOMS[1].P[4][1]) + t(238, 262, 1.250, robot(2, 'wow')) + t(420, 40, 2.1, '<g stroke-width="1.700">' + OBJ.key + '</g>', 24) + t(196, 52, 1.7, p(SG[0][2], SG[0][1], 'stroke-width="2"'), -8) + t(410, 140, 1.7, p(SG[2][2], SG[2][1], 'stroke-width="2"'), 8) + '</g></svg>';
  }
});
})();
