/* Market Day: percentages on a bar you cut. 100% is the full price. Pieces of 50, 25, 10, 5 and 1% are cut off, joined on or
   put together, and the price sits at the end of the bar. Every round is a market in another place. A wrong price is hung on the
   same bar, so the player sees which percentage it really is. Jobs are made of legs {k: part|sign|pct|off|on|rev|mult}. */
(function () {
'use strict';
var L = window.LLG, M = L.MINUS, INK = '#1F2A2E', ROUNDS = 8, PC = {50: 'purple', 25: 'blue', 10: 'pink', 5: 'yellow', 1: 'green'};
function r2(v) { return Math.round(v * 100) / 100; }
function dec(v) { return String(Math.round(v * 1e4) / 1e4); }

/* ── the streets: small drawing kit, ground line y = 330, 1200 wide ── */
function box(x, y, w, h, c) { return '<path d="M' + x + ' ' + y + 'h' + w + 'v' + h + 'h' + -w + 'z" fill="' + c + '"/>'; }
function H(x, w, h, c, roof, rc, win) { // a house: roof g(able) f(lat) t(iled eaves), win: a(rch) s(hutters) b(eams)
  var y = 330 - h, s = box(x, y, w, h + 20, c), n = Math.max(1, Math.round(w / 52)), m = Math.max(1, Math.round((h - 34) / 58)), i, j, wx, wy;
  if (win === 'b') s += '<path d="M' + x + ' ' + (y + h * .45) + 'h' + w + 'M' + (x + w / 2) + ' ' + y + 'v' + h + 'M' + x + ' ' + (y + h * .45) + 'l' + w / 2 + ' ' + -h * .45 + 'l' + w / 2 + ' ' + h * .45 + '" fill="none"/>';
  for (j = 0; j < m; j++) for (i = 0; i < n; i++) { wx = x + w * (i + .5) / n - 10; wy = y + 18 + j * 56; s += win === 'a' ? '<path d="M' + wx + ' ' + (wy + 30) + 'v-18a10 11 0 0 1 20 0v18z" fill="#5B6E86"/>' : (win === 's' ? box(wx - 9, wy, 9, 28, rc) + box(wx + 20, wy, 9, 28, rc) : '') + box(wx, wy, 20, 28, j % 2 === i % 2 ? '#FFF2B8' : '#8FB7D6'); }
  if (roof === 'g') s += '<path d="M' + (x - 8) + ' ' + (y + 2) + 'L' + (x + w / 2) + ' ' + (y - w * .42) + 'L' + (x + w + 8) + ' ' + (y + 2) + 'z" fill="' + rc + '"/>';
  if (roof === 't') s += '<path d="M' + (x - 16) + ' ' + (y + 6) + 'q' + 20 + ' -8 ' + 30 + ' -32h' + (w - 28) + 'q10 24 30 32z" fill="' + rc + '"/>';
  if (roof === 'f') s += box(x - 5, y - 10, w + 10, 13, rc);
  return s;
}
function hill(d, c) { return '<path d="M-700 ' + d + 'V500H-700z" fill="' + c + '"/>'; }
function palm(x, h) { var y = 330 - h; return '<path d="M' + (x - 5) + ' 340Q' + (x + 4) + ' ' + (y + h / 2) + ' ' + x + ' ' + y + 'h8Q' + (x + 14) + ' ' + (y + h / 2) + ' ' + (x + 7) + ' 340z" fill="#C99A67"/><path d="M' + (x + 4) + ' ' + y + 'q-38-24-58 14 30-12 58-14-24 14-26 46 24-14 26-46 14 26 38 40 0-28-38-40 32-6 56 12-14-38-56-12 6-22-18-38-10 26 18 38z" fill="#6FB97E"/>'; }
function tree(x, h, c) { return '<path d="M' + (x - 4) + ' 340v' + -h * .6 + 'h9v' + h * .6 + 'z" fill="#A9764A"/><path d="M' + x + ' ' + (330 - h) + 'c30-6 44 22 30 38 12 22-14 36-30 28-18 8-44-6-32-28-14-18 2-44 32-38z" fill="' + c + '"/>'; }
function peak(x, w, h, c, snow) { return '<path d="M' + (x - w) + ' 340L' + x + ' ' + (330 - h) + 'L' + (x + w) + ' 340z" fill="' + c + '"/>' + (snow ? '<path d="M' + (x - w * .24) + ' ' + (330 - h * .76) + 'L' + x + ' ' + (330 - h) + 'l' + w * .24 + ' ' + h * .24 + 'l' + -w * .13 + ' -7-' + w * .1 + ' 12-' + w * .1 + '-12z" fill="#fff"/>' : ''); }
function dome(x, y, r, c) { return '<path d="M' + (x - r) + ' ' + y + 'q-3-' + r * 1.1 + ' ' + r + '-' + r * 1.35 + 'q' + (r + 3) + ' ' + r * .25 + ' ' + r + ' ' + r * 1.35 + 'zM' + x + ' ' + (y - r * 1.35) + 'v-9" fill="' + c + '"/>'; }
function sea(y) { return '<path d="M-700 ' + y + 'h2600v200h-2600z" fill="#7FC6DD"/><path d="M60 ' + (y + 18) + 'h60M420 ' + (y + 26) + 'h70M900 ' + (y + 16) + 'h60M1050 ' + (y + 34) + 'h50" stroke="#fff" fill="none"/>'; }
function boat(x, y, c) { return '<path d="M' + (x - 34) + ' ' + y + 'h68l-12 16h-44z" fill="' + c + '"/><path d="M' + x + ' ' + (y - 4) + 'v-62l30 54zM' + (x - 5) + ' ' + (y - 4) + 'v-46l-22 42z" fill="#fff"/>'; }

/* a, z: what stands before and after the number. s: scale of prices there. d: has cents we use. goods: [name, picture, tone, cheap?] */
var PLACES = [
  {n: 'Marrakesh, Morocco', z: '\u00a0DH', s: 5, sky: '#FCE3C0', aw: 'orange', sc: function () { return peak(250, 260, 190, '#B9B4D6', 1) + peak(620, 300, 230, '#A9A6CF', 1) + peak(980, 260, 180, '#B9B4D6', 1) + H(-80, 230, 110, '#E6A27C', 'f', '#D98B62', 'a') + H(330, 540, 150, '#DE9168', 'f', '#C97849') + '<path d="M530 345v-90a70 74 0 0 1 140 0v90z" fill="#8A4B2E"/><path d="M548 345v-88a52 56 0 0 1 104 0v88z" fill="#FCE3C0"/>' + H(960, 280, 120, '#E9AE88', 'f', '#D98B62', 'a') + palm(270, 170) + palm(905, 190); }, goods: [['leather bag', 'bag', 'brown'], ['glass lamp', 'lamp', 'yellow', 1]], fr: ['oranges', '#F59A3C']},
  {n: 'Oaxaca, Mexico', a: '$', s: 5, sky: '#CDEBFA', aw: 'pink', sc: function () { return hill('250Q200 150 560 220T1200 170T1900 240', '#A7CFA0') + ['#F07CA8', '#F7C948', '#5FB6C9', '#EF8354', '#9A7FD1', '#7CC48B', '#F49AB8'].map(function (c, i) { return H(-60 + i * 185, 172, [150, 120, 165, 130, 155, 125, 145][i], c, 'f', '#FFF6E0'); }).join('') + '<path d="M-100 84Q250 130 600 92T1300 84" fill="none"/>' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(function (i) { var x = 10 + i * 100, y = 104 - Math.cos(i) * 5; return '<path d="M' + x + ' ' + y + 'h46v32l-7.6 8-7.7-8-7.7 8-7.7-8-7.7 8-7.6-8zM' + (x + 16) + ' ' + (y + 11) + 'h14v12h-14z" fill-rule="evenodd" fill="' + ['#F07CA8', '#F7C948', '#5FB6C9', '#7CC48B'][i % 4] + '" stroke-width="2.5"/>'; }).join(''); }, goods: [['clay jug', 'jug', 'orange', 1], ['woven bag', 'bag', 'teal']], fr: ['mangoes', '#F7B33C']},
  {n: 'Jaipur, India', a: '₹', s: 10, sky: '#FFE9C9', aw: 'yellow', sc: function () { return hill('260Q300 190 700 230T1400 200T1900 250', '#D9C79A') + H(-90, 260, 120, '#F6BFA5', 'f', '#E98F7A', 'a') + H(980, 300, 130, '#F6BFA5', 'f', '#E98F7A', 'a') + H(300, 600, 145, '#F0998A', 'f', '#fff', 'a') + H(420, 360, 190, '#EE8C7E', 'f', '#fff', 'a') + dome(470, 131, 20, '#FBD9C8') + dome(600, 131, 24, '#FBD9C8') + dome(730, 131, 20, '#FBD9C8') + dome(340, 176, 22, '#FBD9C8') + dome(860, 176, 22, '#FBD9C8') + tree(240, 110, '#7DB87C') + tree(945, 100, '#7DB87C'); }, goods: [['silk scarf', 'scarf', 'pink', 1], ['brass lamp', 'lamp', 'yellow']], fr: ['mangoes', '#F7B33C']},
  {n: 'Takayama, Japan', a: '¥', s: 50, sky: '#DCEFF5', aw: 'indigo', sc: function () { return peak(300, 340, 210, '#A9C6B8') + peak(760, 380, 250, '#94B8AC') + peak(1100, 300, 190, '#A9C6B8') + [[-70, 230, 110], [180, 210, 95], [660, 240, 115], [930, 280, 100]].map(function (h, i) { return H(h[0], h[1], h[2], i % 2 ? '#9C7352' : '#85603F', 't', '#5D6B78'); }).join('') + box(-60, 280, 210, 7, '#6B4A2F') + box(670, 280, 220, 7, '#6B4A2F') + tree(460, 190, '#F7B9CF') + tree(575, 160, '#F9CADB'); }, goods: [['tea bowl', 'bowl', 'teal', 1], ['paper umbrella', 'umb', 'red']], fr: ['persimmons', '#F08A3C']},
  {n: 'Istanbul, Türkiye', a: '₺', s: 10, sky: '#D6ECF8', aw: 'red', sc: function () { return sea(270) + hill('330Q100 330 240 260T900 220T1900 300', '#B9D8A8') + H(60, 130, 110, '#F3D8A8', 'g', '#D9694C') + H(210, 120, 150, '#F6B7A0', 'g', '#D9694C') + H(350, 130, 130, '#A9CFE0', 'g', '#D9694C') + box(560, 160, 92, 190, '#DCCBB0') + box(550, 146, 112, 22, '#C7B08C') + '<path d="M552 146L606 92l54 54z" fill="#7E8DA3"/>' + box(578, 188, 16, 24, '#5B6E86') + box(618, 188, 16, 24, '#5B6E86') + box(598, 240, 16, 24, '#5B6E86') + H(690, 130, 145, '#F3D8A8', 'g', '#D9694C') + H(840, 120, 115, '#F5C7D6', 'g', '#D9694C') + H(980, 160, 90, '#CFE3C2', 'g', '#D9694C') + '<path d="M800 90q12-12 22 0 10-12 22 0M880 120q10-10 18 0 8-10 18 0" fill="none"/>'; }, goods: [['small rug', 'rug', 'red'], ['tea glass', 'glass', 'orange', 1]], fr: ['figs', '#9B6BB3']},
  {n: 'Aix-en-Provence, France', a: '€', s: 1, d: 1, sky: '#D9EEFB', aw: 'purple', sc: function () { return hill('240Q300 150 640 210T1300 180T1900 240', '#C4B1E6') + '<path d="M-60 330L90 262M40 330L190 258M140 330L240 280M1040 330L975 262M1140 330L1040 236M1240 330L1130 230" stroke="#8E72C9" stroke-width="7" fill="none"/>' + H(310, 120, 190, '#F6CE8C', 'g', '#D98260', 's') + H(436, 130, 160, '#F3B28E', 'g', '#D98260', 's') + H(572, 116, 200, '#F9E0A6', 'g', '#D98260', 's') + H(694, 140, 165, '#F0C1AE', 'g', '#D98260', 's') + [240, 278, 880, 916].map(function (x) { return '<path d="M' + x + ' 330q-26-70 0-160 26 90 0 160z" fill="#5E9C75"/>'; }).join(''); }, goods: [['straw hat', 'hat', 'yellow', 1], ['wheel of cheese', 'cheese', 'yellow']], fr: ['peaches', '#F9A48A']},
  {n: 'Accra, Ghana', a: 'GH₵\u00a0', s: 5, sky: '#CFEFF6', aw: 'green', sc: function () { return sea(235) + boat(180, 240, '#F07CA8') + boat(1010, 236, '#F7C948') + hill('300Q300 270 700 296T1900 290', '#F2D9A0') + H(300, 170, 120, '#F7C948', 'f', '#fff') + H(490, 190, 150, '#fff', 'f', '#5FB6C9') + H(700, 170, 110, '#EF8354', 'f', '#fff') + palm(240, 200) + palm(920, 170) + [[80, '#EF8354'], [420, '#7CC48B'], [800, '#F07CA8'], [1090, '#5FB6C9']].map(function (u) { return '<path d="M' + (u[0] - 3) + ' 340v-70h6v70z" fill="#A9764A"/><path d="M' + (u[0] - 58) + ' 282q58-66 116 0z" fill="' + u[1] + '"/><path d="M' + (u[0] - 20) + ' 282q8-36 20-34 12-2 20 34" fill="#fff"/>'; }).join(''); }, goods: [['kente cloth', 'rug', 'yellow'], ['woven basket', 'basket', 'orange', 1]], fr: ['papayas', '#F7A24C']},
  {n: 'Salvador, Brazil', a: 'R$\u00a0', s: 2, d: 1, sky: '#CFF0F4', aw: 'blue', sc: function () { return sea(250) + boat(1080, 256, '#EF8354') + hill('330Q200 200 520 230T1000 330H1900', '#8CCB93') + ['#F9A8C0', '#8FD0E0', '#FBD66B', '#B79BE0', '#F6A271', '#94D3A2'].map(function (c, i) { return H(90 + i * 142, 128, 190 - Math.abs(i - 2) * 26, c, 'g', '#D9694C', 'a'); }).join('') + palm(30, 190) + palm(985, 210); }, goods: [['clay pot', 'jug', 'brown'], ['straw hat', 'hat', 'yellow', 1]], fr: ['guavas', '#A9CF6B']},
  {n: 'Taipei, Taiwan', a: 'NT$\u00a0', s: 10, sky: '#D5ECF2', aw: 'teal', sc: function () { var s = peak(200, 330, 190, '#9CCBA4') + peak(900, 420, 220, '#8CC097') + peak(560, 300, 160, '#A9D4AE') + H(60, 120, 130, '#F3D8A8', 'f', '#C7B08C') + H(200, 130, 100, '#F6B7A0', 'f', '#D98B72') + H(350, 120, 150, '#C9D9E6', 'f', '#8FA9BD') + H(520, 130, 140, '#F9E0A6', 'f', '#D9B25C') + H(890, 130, 105, '#CFE3C2', 'f', '#8DB87C') + H(1040, 130, 150, '#F5C7D6', 'f', '#D98BA6'), i; for (i = 0; i < 7; i++) s += '<path d="M' + 736 + ' ' + (310 - i * 26) + 'h48l8-26h-64z" fill="#6FB9AC"/>'; return s + '<path d="M744 128h32l-6-18h-20zM760 110v-16" fill="#6FB9AC"/>' + box(720, 310, 80, 40, '#5AA496'); }, goods: [['tin of tea', 'tin', 'green', 1], ['paper umbrella', 'umb', 'pink']], fr: ['guavas', '#A9CF6B']},
  {n: 'Hobart, Australia', a: '$', s: 1, d: 1, sky: '#D8EAF8', aw: 'blue', sc: function () { return '<path d="M-700 330L100 220 420 90 640 84 900 190 1900 330z" fill="#9DB3D3"/><path d="M372 110L420 90 640 84 690 106 600 112 520 104 450 116z" fill="#fff"/>' + sea(262) + boat(130, 270, '#D9694C') + boat(1080, 268, '#F7C948') + H(300, 170, 110, '#E9C98F', 'g', '#A46A4E') + H(478, 170, 110, '#DDB97C', 'g', '#A46A4E') + H(656, 170, 110, '#E9C98F', 'g', '#A46A4E') + tree(250, 120, '#7DB87C') + tree(880, 130, '#7DB87C'); }, goods: [['wool hat', 'hat', 'teal', 1], ['wooden bowl', 'bowl', 'brown']], fr: ['apples', '#E8584F']},
  {n: 'York, UK', a: '£', s: 1, d: 1, sky: '#DFEBF3', aw: 'green', sc: function () { return hill('270Q300 220 700 250T1900 240', '#B4D6A2') + H(20, 130, 140, '#FFF8E8', 'g', '#8A5A44', 'b') + H(165, 120, 170, '#FBE9C6', 'g', '#6E5A5A', 'b') + H(300, 140, 135, '#FFF8E8', 'g', '#8A5A44', 'b') + '<path d="M470 345V170h26v18h28v-18h28v18h28v-18h28v18h28v-18h28v18h28v-18h24v175z" fill="#D9D2C3"/><path d="M552 345v-60a40 42 0 0 1 80 0v60z" fill="#7C7468"/>' + H(740, 130, 160, '#FBE9C6', 'g', '#6E5A5A', 'b') + H(885, 125, 130, '#FFF8E8', 'g', '#8A5A44', 'b') + H(1025, 135, 155, '#FBE9C6', 'g', '#6E5A5A', 'b'); }, goods: [['wool scarf', 'scarf', 'red', 1], ['picnic basket', 'basket', 'brown']], fr: ['plums', '#9A6BC0']},
  {n: 'Cusco, Peru', a: 'S/\u00a0', s: 1, d: 1, sky: '#CFE8F8', aw: 'red', sc: function () { return peak(180, 300, 230, '#A7A3C9', 1) + peak(560, 360, 270, '#9691BF', 1) + peak(1000, 320, 235, '#A7A3C9', 1) + hill('280Q300 220 700 262T1900 250', '#A9CF9A') + [[-40, 190, 105], [170, 170, 125], [360, 200, 100], [640, 190, 120], [850, 170, 100], [1040, 200, 125]].map(function (h) { return H(h[0], h[1], h[2], '#FFF8EC', 't', '#D9694C', 's').replace(/fill="#D9694C"\/><path d="M(\d+\.?\d* \d+)h20/g, 'fill="#4F86C6"/><path d="M$1h20'); }).join(''); }, goods: [['alpaca hat', 'hat', 'pink', 1], ['woven rug', 'rug', 'orange']], fr: ['avocados', '#7FA65A']},
  {n: 'Nairobi, Kenya', a: 'KSh\u00a0', s: 20, sky: '#DDF0F8', aw: 'purple', sc: function () { return hill('260Q300 210 700 236T1900 230', '#B9DBA2') + H(120, 110, 150, '#F3D8A8', 'f', '#C7A46C') + H(250, 100, 200, '#A9CFE0', 'f', '#6F9DB5') + H(370, 110, 130, '#F6B7A0', 'f', '#D98B72') + box(520, 118, 96, 230, '#E6C9A4') + [0, 1, 2, 3, 4, 5].map(function (i) { return box(520, 134 + i * 32, 96, 12, '#8A6A50'); }).join('') + '<path d="M508 118q60-44 120 0z" fill="#C99A67"/>' + H(660, 120, 175, '#CFE3C2', 'f', '#8DB87C') + H(800, 110, 135, '#C9D0EA', 'f', '#8A93C4') + H(930, 120, 165, '#F9E0A6', 'f', '#D9B25C') + tree(70, 150, '#B79BE0') + tree(470, 110, '#C6AEE8') + tree(645, 100, '#B79BE0') + tree(1090, 150, '#C6AEE8'); }, goods: [['sisal basket', 'basket', 'purple', 1], ['wooden bowl', 'bowl', 'brown']], fr: ['avocados', '#7FA65A']}
];
var GOOD = {
  bag: '<path d="M30 42q0-28 20-28t20 28" fill="none"/><path d="M16 42h68l7 50H9z" fill="C"/><path d="M13 64l12 10 12-10 13 10 13-10 12 10 12-10" fill="none"/>',
  jug: '<path d="M70 34q26 0 16 26-4 10-10 10" fill="none"/><path d="M34 10h32l-5 20q24 12 22 36-2 26-33 26T17 66q-2-24 22-36z" fill="C"/><path d="M18 58q32 14 64 0M20 70q30 14 60 0" fill="none"/>',
  scarf: '<path d="M14 26q36-18 72 0l-4 22q-32-14-64 0z" fill="C"/><path d="M26 42h26v44H26z" fill="C"/><path d="M26 56h26M26 66h26M30 86v8M39 86v8M48 86v8" fill="none"/>',
  lamp: '<path d="M50 2v14" fill="none"/><path d="M36 16h28l16 28-18 34H38L20 44z" fill="C"/><path d="M20 44h60M50 16v62M36 16l-2 28 4 34M64 16l2 28-4 34" fill="none"/><path d="M40 78h20v12H40z" fill="#D9B992"/>',
  bowl: '<path d="M8 38h84q-2 40-30 46v8H38v-8Q10 78 8 38z" fill="C"/><path d="M12 54q12 8 20 0t18 0 18 0 20 0" fill="none"/>',
  umb: '<path d="M50 12v68q0 13 13 10" fill="none"/><path d="M50 10q42 4 46 46-12-9-23 0-11-9-23 0-12-9-23 0-11-9-23 0Q8 14 50 10z" fill="C"/><path d="M50 10Q28 24 27 56M50 10q22 14 23 46" fill="none"/>',
  cheese: '<path d="M6 54L62 22q30 4 32 32z" fill="#FFF6D2"/><path d="M6 54h88v32H6z" fill="C"/><circle cx="30" cy="70" r="6" fill="#fff"/><circle cx="58" cy="66" r="4" fill="#fff"/><circle cx="76" cy="75" r="5" fill="#fff"/>',
  basket: '<path d="M18 46Q20 8 50 8t32 38" fill="none"/><path d="M8 46h84l-11 46H19z" fill="C"/><path d="M12 61h76M16 77h68M32 46l5 46M68 46l-5 46M50 46v46" fill="none"/>',
  hat: '<path d="M4 72q46-18 92 0-10 18-46 18T4 72z" fill="C"/><path d="M24 70Q22 24 50 24t26 46q-26 9-52 0z" fill="C"/><path d="M24 60q26 9 52 0v9q-26 9-52 0z" fill="#fff"/>',
  tin: '<path d="M22 26h56v62q-28 8-56 0z" fill="C"/><path d="M26 12h48v14H26z" fill="#D9B992"/><path d="M34 42h32v32H34z" fill="#FFF6D2"/><path d="M40 66q0-18 20-18 0 18-20 18z" fill="#6FB97E"/>',
  rug: '<path d="M10 20h80v56H10z" fill="C"/><path d="M10 32h80M10 64h80M18 48l12-10 12 10-12 10zM58 48l12-10 12 10-12 10z" fill="#fff"/><path d="M14 76v12M26 76v12M38 76v12M50 76v12M62 76v12M74 76v12M86 76v12" fill="none"/>',
  glass: '<path d="M32 12h36q-8 24 2 40 8 26-20 28-28-2-20-28 10-16 2-40z" fill="#E8F6FA"/><path d="M35 30h30q-3 14 3 24 6 22-18 24-24-2-18-24 6-10 3-24z" fill="C"/><path d="M20 84h60q-6 9-30 9t-30-9z" fill="#fff"/>'
};
function good(k, c) { return '<g stroke="' + INK + '" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round">' + GOOD[k].replace(/"C"/g, '"' + c + '"') + '</g>'; }
function fruit(x, y, r, c, on) { return on ? '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '" stroke="' + INK + '" stroke-width="2"/><path d="M' + x + ' ' + (y - r * .7) + 'q2-' + r * .7 + ' ' + r * .8 + '-' + r * .6 + '" stroke="#3F7D4E" stroke-width="2.5" fill="none"/>' : '<circle cx="' + x + '" cy="' + y + '" r="' + r * .8 + '" fill="#8A5A32" opacity=".45"/>'; }
function awning(c, y, w0, w1, st) { var s = '', i, x; for (i = 0, x = w0; x < w1; x += st, i++) s += '<path d="M' + x + ' ' + (y - 700) + 'h' + st + 'v700a' + st / 2 + ' ' + st * .36 + ' 0 0 1-' + st + ' 0z" fill="' + (i % 2 ? '#FFFDF6' : c) + '"/>'; return '<g stroke="' + INK + '" stroke-width="3.5">' + s + '</g>'; }
function street(p) { return '<g stroke="' + INK + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">' + p.sc() + '</g>'; }

/* ── the jobs ── */
function plan(r, lv, n) { // which job in which round
  if (lv === 'bronze') return ['part0', 'part1', 'frac', 'part2', 'left0', 'deci', 'one', 'part3'][n];
  if (lv === 'silver') return ['off0', 'on1', 'left', 'off', 'up', 'on', 'down', 'off'][n];
  return ['mult', 'rev', 'claim', 'offers', 'grow', 'revon', 'mult', 'claim'][n];
}
function job(r, t, P, used) {
  var gd = r.pick(P.goods), S = P.s, J = {t: t, gd: gd}, base = gd[3] ? [20, 40, 60, 80] : [60, 80, 100, 120, 160, 200], p, W, i, a, b, ps;
  function fm(v) { v = r2(v); return (P.a || '') + (v % 1 ? v.toFixed(2) : String(v).replace(/\B(?=(\d{3})+$)/g, ',')) + (P.z || ''); }
  function whole(v) { return Math.abs(v - Math.round(v)) < 1e-9; }
  function price(f, list) { for (var i = 0; i < 80; i++) { W = r.pick(list || base) * S; if (f(W)) return W; } return 100 * S; }
  function pickP(list) { for (var i = 0; i < 40; i++) { p = r.pick(list); if (used.indexOf(p) < 0) break; } used.push(p); return p; }
  J.fm = fm; var it = 'this ' + gd[0];
  if (/^part|^one/.test(t)) {
    p = pickP(t === 'part0' ? [50, 25, 10] : t === 'part1' ? [30, 15, 60, 75, 20] : t === 'part2' ? [5, 20, 30, 40] : t === 'one' ? [3, 11, 12, 21, 4, 26] : [35, 45, 65, 55, 85]);
    W = price(function (w) { return whole(w * p / 100); }, t === 'one' ? [100, 200] : 0); i = p > 40 ? r.int(1, 2) : r.int(0, 2);
    J.say = ['I pay a ' + p + '% deposit on ' + it + '. How much is that?', p + '% of the price goes to our school. How much is that?', 'I have a ' + p + '% voucher for ' + it + '. How much is it worth?'][i];
    J.q = 'What is ' + p + '% of ' + fm(W) + '?'; J.a = fm(W * p / 100); J.legs = [{k: 'part', p: p, W: W, live: t === 'part0' || t === 'part1', help: 1}];
  } else if (t === 'frac' || t === 'deci') {
    a = r.pick(t === 'frac' ? [[1, 4], [3, 4], [1, 5], [2, 5], [3, 10], [7, 10], [3, 5], [1, 20]] : [[4], [35], [5], [70], [8], [60], [15], [40]]); W = price(function () { return true; });
    p = t === 'frac' ? 100 * a[0] / a[1] : a[0] === 4 ? 4 : a[0]; b = t === 'frac' ? L.frac(a[0], a[1]) : dec(p / 100); J.sg = [t, a, b];
    J.say = 'My voucher pays ' + b + ' of the price. Show me that as a percentage.'; J.q = 'Write ' + b + ' as a percentage.'; J.a = p + '%'; J.legs = [{k: 'sign', p: p, W: W, live: 1, help: 1}];
  } else if (/^left/.test(t)) {
    for (i = 0; i < 99; i++) { W = r.pick(t === 'left0' ? [10, 20, 50] : [20, 25, 40, 50]); a = r.int(1, W - 1); p = 100 * a / W; ps = greedy(p); if (whole(p) && ps.length <= 5 && p !== 50 && (t === 'left0' ? p % 5 === 0 : p % 10)) break; }
    J.count = [W, a]; J.say = a + ' of the ' + W + ' ' + P.fr[0] + (a > 1 ? ' are' : ' is') + ' left. What percentage is that?'; J.q = 'What percentage is ' + a + ' out of ' + W + '?'; J.a = p + '%'; J.legs = [{k: 'pct', m: 'part', p: p, W: W, T: a, live: t === 'left0', help: t === 'left0' ? 1 : 0, cnt: 1}];
  } else if (/^(off|on)\d?$/.test(t)) {
    var on = t[1] === 'n'; p = pickP(t === 'off0' ? [10, 20, 30] : t === 'on1' ? [5, 10, 20] : on ? [15, 5, 25, 12, 30] : [15, 35, 45, 25, 40, 60]);
    W = price(function (w) { return whole(w * p / 100) && w * p / 100 !== p && w !== 2 * p; }, p === 12 ? [100, 200] : 0);
    J.say = on ? (p <= 20 ? 'Please add ' + p + '% tax to ' + it + '. What do I pay?' : 'Prices are up ' + p + '% today. What does ' + it + ' cost now?') : 'The sign says ' + p + '% off ' + it + '. What do I pay?';
    J.q = on ? 'Increase ' + fm(W) + ' by ' + p + '%.' : 'Take ' + p + '% off ' + fm(W) + '.'; J.a = fm(W * (100 + (on ? p : -p)) / 100); J.legs = [{k: on ? 'on' : 'off', p: p, W: W, live: t === 'off0', help: /[01]$/.test(t) ? 1 : 0}];
  } else if (t === 'up' || t === 'down') {
    p = pickP(t === 'up' ? [20, 25, 50, 15, 30] : [20, 25, 40, 15, 35]); W = price(function (w) { return whole(w * p / 100) && r2(w * p / 100) !== p; }); b = r2(W * (100 + (t === 'up' ? p : -p)) / 100);
    J.say = 'Last year ' + it + ' cost ' + fm(W) + '. Now it costs ' + fm(b) + '. What percentage ' + t + ' is that?'; J.q = 'A price goes from ' + fm(W) + ' to ' + fm(b) + '. What is the percentage change?'; J.a = p + '% ' + t; J.legs = [{k: 'pct', m: t === 'up' ? 'on' : 'off', p: p, W: W, T: b, help: 0, hang: 'whole'}];
  } else if (t === 'rev' || t === 'revon') {
    on = t === 'revon'; p = pickP(on ? [10, 20, 25, 50] : [20, 10, 25, 40, 30]); W = price(function (w) { return whole(w * p / 100) && whole(w * p * p / 1e4 * 100); }); b = r2(W * (100 + (on ? p : -p)) / 100);
    J.say = on ? 'I paid ' + fm(b) + ' with ' + p + '% tax added. What was the price before tax?' : 'I paid ' + fm(b) + ' after ' + p + '% off. What was the full price?'; J.q = on ? 'With ' + p + '% tax added, a price is ' + fm(b) + '. What was it before tax?' : 'After ' + p + '% off, a price is ' + fm(b) + '. What was the full price?'; J.a = fm(W); J.legs = [{k: 'rev', m: on ? 'on' : 'off', p: p, W: W, T: b, help: 0, hang: 'tag'}];
  } else if (t === 'mult') {
    on = used.mult == null ? r.chance(.5) : !used.mult; used.mult = on; p = pickP(on ? [5, 15, 30, 8, 2] : [15, 5, 35, 12, 40]); W = price(function (w) { return whole(w * p / 100); }, [100, 200]);
    J.say = on ? 'All prices go up ' + p + '%. What one number can my till multiply by?' : p + '% off everything! What one number can my till multiply by?'; J.q = 'Which one multiplier ' + (on ? 'increases' : 'decreases') + ' a price by ' + p + '%?'; J.a = '× ' + dec(1 + (on ? p : -p) / 100); J.legs = [{k: 'mult', m: on ? 'on' : 'off', p: p, W: W, help: 0}];
  } else if (t === 'grow') {
    p = pickP([10, 20, 50]); on = r.chance(.6); W = price(function (w) { return whole(w * p / 100) && whole(w * p * p / 1e4); }, [100, 200, 400]);
    J.say = 'The price of ' + it + ' goes ' + (on ? 'up' : 'down') + ' ' + p + '% every year. What is it after 2 years?'; a = r2(W * (100 + (on ? p : -p)) / 100); b = r2(a * (100 + (on ? p : -p)) / 100);
    J.q = fm(W) + ' ' + (on ? 'grows' : 'falls') + ' by ' + p + '% each year. What is it after 2 years?'; J.a = fm(b); J.legs = [{k: on ? 'on' : 'off', p: p, W: W}, {k: on ? 'on' : 'off', p: p, W: a}]; J.rows = [['Start', W], ['Year 1', a], ['Year 2', b]];
  } else if (t === 'claim') {
    var C = [['off', 20, 'on', 20], ['off', 10, 'on', 10], ['off', 50, 'on', 50], ['on', 10, 'on', 10], ['off', 50, 'off', 50], ['on', 20, 'off', 20], ['off', 50, 'on', 100], ['off', 20, 'on', 25], ['on', 25, 'off', 20]];
    for (i = 0; i < 40; i++) { a = r.int(0, 8); if (used.claim == null ? a < 6 || r.chance(.4) : (a < 6) !== (used.claim < 6)) break; } used.claim = a; a = C[a];
    W = price(function (w) { return whole(w * a[1] / 100) && whole(w * (100 + (a[0] === 'on' ? a[1] : -a[1])) * a[3] / 1e4); }, [100, 200, 80]); b = r2(W * (100 + (a[0] === 'on' ? a[1] : -a[1])) / 100); i = r2(b * (100 + (a[2] === 'on' ? a[3] : -a[3])) / 100);
    var tx = a[1] + '% ' + a[0] + ', then ' + a[3] + '% ' + a[2], end = a[0] === 'on' && a[2] === 'on' ? 'That is ' + 2 * a[1] + '% on.' : a[0] === 'off' && a[2] === 'off' ? 'Now it is free!' : 'That is the full price again.';
    J.true_ = i === W; J.say = '“' + tx + '. ' + end + '”'; J.q = 'True or false? ' + tx + '. ' + end; J.a = J.true_ ? 'True' : 'False'; J.pick = [['True', J.true_], ['False', !J.true_]]; J.legs = [{k: a[0], p: a[1], W: W}, {k: a[2], p: a[3], W: b}]; J.rows = [['Full price', W], [a[1] + '% ' + a[0], b], [a[3] + '% ' + a[2], i]];
  } else if (t === 'offers') {
    a = r.pick([[25, 20, 10], [30, 20, 10], [45, 25, 25], [35, 20, 20], [50, 25, 25], [50, 40, 20], [30, 25, 10], [45, 30, 20]]); W = price(function (w) { return whole(w * a[0] / 100) && whole(w * (100 - a[1]) / 100) && whole(w * (100 - a[1]) * (100 - a[2]) / 1e4); }, [100, 200, 80, 160]);
    var A = r2(W * (100 - a[0]) / 100), B1 = r2(W * (100 - a[1]) / 100), B = r2(B1 * (100 - a[2]) / 100), n1 = a[0] + '% off', n2 = a[1] + '% off, then ' + a[2] + '% off'; J.say = 'Two signs for ' + it + '. Which one is cheaper for me?';
    J.q = 'Full price ' + fm(W) + '. Which is cheaper: ' + n1 + ', or ' + n2 + '?'; J.a = A < B ? n1 : n2; J.pick = [[n1, A < B, [{k: 'off', p: a[0], W: W}]], [n2, B < A, [{k: 'off', p: a[1], W: W}, {k: 'off', p: a[2], W: B1}]]]; J.legs = J.pick[1][2]; J.rows = [[n1, A], [n2, B]]; J.off = [A, B, W, a];
  }
  J.W = J.legs[0].W; J.max = Math.max.apply(null, J.legs.map(function (l) { var m = l.m || l.k; return m === 'on' ? (l.p > 50 ? 200 : l.p > 30 ? 160 : 135) : 100; })); return J;
}
function greedy(p) { var o = []; [50, 25, 10, 5, 1].forEach(function (k) { while (p >= k - 1e-9) { if (k === 25 && p < 25) break; o.push(k); p -= k; } }); return o; }

/* ── the game ── */
function start(g) {
  var W = g.W, wide = g.wide, n = 0, bad = [], used = [], J, P, leg, li, ps, slips, busy = false, entry = '', wrongAt = null, hung, grid, picked, help, z = 1, rows = null, won,
    bx = wide ? 66 : 28, bl = wide ? 788 : 362, by = wide ? 386 : 278, bh = wide ? 58 : 44, cy = wide ? 304 : 212, order = g.rng.shuffle(PLACES).slice(0, ROUNDS);
  var back = g.svg('', 'mkd-np'), walk = [0, 1, 2].map(function (i) { var d = g.div('mkd-walk', g.creature('walk' + g.rng.int(1, 999) + i, {mood: 'happy'}), 0, wide ? 236 - i * 6 : 164 - i * 3, wide ? 74 : 46); d._x = W * (i + .4) / 3; d._v = (i % 2 ? -1 : 1) * (wide ? 22 + i * 6 : 12 + i * 3); return d; });
  var cust = g.div('mkd-cust', '', wide ? 66 : 4, wide ? 138 : 120, wide ? 176 : 98), front = g.svg('', 'mkd-np'), stock = g.svg('', 'mkd-np'), bub = g.div('mkd-bub', '', wide ? 262 : 98, wide ? 84 : 70, wide ? 440 : 306), sv = g.svg('', 'mkd-np'), hooks = g.div('mkd-hooks', '', 0, 0), tray = g.div('mkd-tray', '', wide ? bx - 24 : 10, wide ? 496 : 358, wide ? bl + 48 : 400, wide ? 74 : 54), till = g.div('mkd-till', '', wide ? 906 : 8, wide ? 320 : 420, wide ? 278 : 404, wide ? 266 : 216);
  function mode() { return leg.m || (leg.k === 'sign' ? 'part' : leg.k); }
  function sum() { return ps.reduce(function (a, b) { return a + b; }, 0); }
  function end() { var m = mode(), s = sum(); return m === 'part' ? s : m === 'on' ? 100 + s : 100 - s; }
  function want() { var m = mode(); return m === 'part' ? leg.p : m === 'on' ? 100 + leg.p : 100 - leg.p; }
  function amt(p) { return leg.cnt ? r2(leg.W * p / 100) + '' : J.fm(leg.W * p / 100); }
  function typed() { return leg.k === 'rev' || leg.k === 'mult' || !leg.live && leg.k !== 'pct' && leg.k !== 'sign'; }
  function mood(m) { cust.innerHTML = g.creature(J.cs, {mood: m}); }

  /* the scene of a round */
  function scene() {
    var c = L.tones[P.aw], k = wide ? 1 : .64, dx = wide ? 0 : -174, H0 = g.H, i, s = '';
    back.innerHTML = '<rect x="-700" y="-700" width="2700" height="1800" fill="' + P.sky + '"/><circle cx="' + (wide ? 800 : 40) + '" cy="' + (wide ? 112 : 84) + '" r="' + (wide ? 34 : 20) + '" fill="#FFE27A" stroke="' + INK + '" stroke-width="3"/><g transform="translate(' + dx + ' ' + (wide ? -26 : 0) + ') scale(' + k + ')">' + street(P) + '</g><path d="M-700 ' + (cy - (wide ? 24 : 14)) + 'h2700v80h-2700z" fill="#E9DCC3"/>';
    for (i = -4; i < 14; i++) s += '<path d="M' + (i * 150 + (i % 2) * 30) + ' ' + (cy + 20) + 'v' + 700 + '" stroke="#A86E3D" stroke-width="2.5"/>';
    front.innerHTML = awning(c.wash, wide ? 40 : 22, wide ? -720 : -300, wide ? 1920 : 740, wide ? 60 : 40) + '<path d="M-700 ' + cy + 'h2700v900h-2700z" fill="#CE9156"/>' + s + '<path d="M-700 ' + cy + 'h2700v' + (wide ? 16 : 11) + 'h-2700z" fill="#E7B47C" stroke="' + INK + '" stroke-width="3.5"/>' +
      '<g transform="translate(' + (wide ? 906 : 236) + ' ' + (wide ? 72 : 38) + ')"><path d="M40-20V6M' + (wide ? 226 : 138) + '-20V6" stroke="' + INK + '" stroke-width="3"/><rect y="4" width="' + (wide ? 266 : 178) + '" height="' + (wide ? 40 : 26) + '" rx="9" fill="' + c.soft + '" stroke="' + INK + '" stroke-width="3"/><text x="' + (wide ? 133 : 89) + '" y="' + (wide ? 31 : 22) + '" text-anchor="middle" font-size="' + (wide ? 20 : 13.5) + '" font-weight="700" fill="' + INK + '">' + P.n + '</text></g>';
    goods(); J.cs = 'mk' + P.n + g.rng.int(1, 9999); mood('happy'); cust.classList.remove('in'); void cust.offsetWidth; cust.classList.add('in');
    bub.innerHTML = J.say;
  }
  function goods() {
    var s = '', i, c = L.tones[J.gd[2]].wash;
    if (J.count) { var tw = wide ? 25 : 14, rw = Math.ceil(J.count[0] / 10), x0 = wide ? 770 : 262, h = rw * tw + 14, y0 = cy - h; s += '<path d="M' + (x0 - 12) + ' ' + (y0 - 4) + 'h' + (10 * tw + 24) + 'l-6 ' + (h + 4) + 'H' + (x0 - 6) + 'z" fill="#E3B57F" stroke="' + INK + '" stroke-width="3.5" stroke-linejoin="round"/>'; for (i = 0; i < J.count[0]; i++) s += fruit(x0 + (i % 10 + .5) * tw, y0 + 8 + (Math.floor(i / 10) + .5) * tw, tw * .4, P.fr[1], i < J.count[1]); }
    else { var q = wide ? 1.16 : .6, xs = wide ? 740 : 262; s += (wide ? [[870, .82], [955, .98]] : [[330, .42], [368, .5]]).map(function (o, i) { return '<g transform="translate(' + o[0] + ' ' + (cy - 94 * o[1]) + ') scale(' + o[1] + ')">' + good(P.goods[(P.goods.indexOf(J.gd) + 1 + i) % 2][1], L.tones[['green', 'orange'][i]].wash) + '</g>'; }).join('') + '<g transform="translate(' + xs + ' ' + (cy - 93 * q) + ') scale(' + q + ')">' + good(J.gd[1], c) + '</g>'; }
    if (wide) s += '<g stroke="' + INK + '" stroke-width="3.5" stroke-linejoin="round"><path d="M1072 ' + (cy - 38) + 'h96l-9 38h-78z" fill="#D9B992"/>' + [1090, 1120, 1150].map(function (x, i) { return '<circle cx="' + x + '" cy="' + (cy - 47) + '" r="15" fill="' + P.fr[1] + '"/>'; }).join('') + '<circle cx="1105" cy="' + (cy - 71) + '" r="15" fill="' + P.fr[1] + '"/><circle cx="1135" cy="' + (cy - 71) + '" r="15" fill="' + P.fr[1] + '"/></g>';
    stock.innerHTML = s;
  }

  /* the bar */
  function X(p) { return bx + p * bl / J.max * z; }
  function hookX(i) { // the two hooks stand above the bar and never cover each other
    var a = X(100), b = X(want()), gap = wide ? 86 : 72, up = b > a, d = Math.max(0, gap - Math.abs(a - b)), hi = Math.max(a, b) + d / 2, end = bx + bl - (wide ? 8 : 12); hi = Math.min(hi, end); var lo = Math.min(Math.min(a, b), hi - gap); return (i ? up : !up) ? hi : lo;
  }
  function flag(p, t, o) { // a price flag that stands on the bar
    var x = Math.min(X(p), bx + bl), f = o.f || (wide ? 21 : 16), w = Math.max(wide ? 46 : 34, String(t).replace(/<[^>]+>/g, '').length * f * .56 + 16), x1 = Math.max(bx - 6, Math.min(bx + bl + (wide ? 14 : 14) - w, x - w / 2)), y = by - (o.up || (wide ? 50 : 40)), h = f + 11;
    return '<g class="' + (o.c || '') + '"><path d="M' + x + ' ' + (y + h) + 'V' + (by + bh) + '" stroke="' + INK + '" stroke-width="3" ' + (o.dash ? 'stroke-dasharray="5 5"' : '') + '/><rect x="' + x1 + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="8" fill="' + o.w + '" stroke="' + INK + '" stroke-width="3"/><text x="' + (x1 + w / 2) + '" y="' + (y + h - 9) + '" text-anchor="middle" font-size="' + f + '" font-weight="700" fill="' + INK + '">' + t + '</text></g>';
  }
  function seg(a, b, col, cls, op) { return '<rect class="' + (cls || '') + '" x="' + X(a) + '" y="' + by + '" width="' + Math.max(0, X(b) - X(a)) + '" height="' + bh + '" fill="' + col + '" stroke="' + INK + '" stroke-width="' + (X(b) - X(a) < 9 ? 1.6 : 3) + '" ' + (op || '') + '/>'; }
  function lab(a, b, t, u, col) { var w = X(b) - X(a), f = wide ? 19 : 14, m = (X(a) + X(b)) / 2; if (w < t.length * f * .56 + 3) return ''; var two = u && w > u.length * (f - 3) * .56 + 4; return '<text x="' + m + '" y="' + (by + bh / 2 + (two ? -3 : 7)) + '" text-anchor="middle" font-size="' + f + '" font-weight="700" fill="' + (col || INK) + '">' + t + '</text>' + (two ? '<text x="' + m + '" y="' + (by + bh / 2 + (wide ? 18 : 14)) + '" text-anchor="middle" font-size="' + (f - 2) + '" fill="' + INK + '">' + u + '</text>' : ''); }
  function draw(fresh) {
    if (rows) return strips();
    var m = mode(), s = '<rect x="' + (bx - (wide ? 26 : 20)) + '" y="' + (by - (wide ? 71 : 56)) + '" width="' + (bl + (wide ? 52 : 40)) + '" height="' + (bh + (wide ? 106 : 85)) + '" rx="16" fill="#FFF8E6" stroke="' + INK + '" stroke-width="3.5"/>', i, a, e = end(), show = hung !== false, tn = L.tones[P.aw], full = leg.k === 'rev' && !won ? '?' : amt(100), last = ps.length - 1;
    s += '<defs><pattern id="mkdh" width="10" height="10" patternTransform="rotate(45)" patternUnits="userSpaceOnUse"><path d="M0 0v10" stroke="#C9A36B" stroke-width="5"/></pattern></defs>';
    /* the 100% bar */
    if (m === 'part') s += seg(0, 100, '#fff'); else s += seg(0, m === 'on' ? 100 : Math.max(0, e), tn.wash) + (show && !grid ? lab(0, m === 'on' ? 100 : e, m === 'on' ? '100%' : Math.round(e) + '%' + (sum() ? ' left' : '')) : '');
    a = m === 'part' ? 0 : 100;
    ps.forEach(function (p, i) {
      var b = m === 'off' ? a - p : a + p, lo = Math.min(a, b), hi = Math.max(a, b), c = L.tones[PC[p] || 'orange'].wash, cl = fresh && i === last ? (m === 'off' ? 'mkd-cut' : 'mkd-in') : '';
      s += m === 'off' ? seg(lo, hi, '#FFF1D2') + seg(lo, hi, 'url(#mkdh)', '', 'stroke-dasharray="6 5"') + (cl ? seg(lo, hi, tn.wash, cl) : '') + (grid ? '' : lab(lo, hi, M + p + '%')) : seg(lo, hi, c, cl) + (grid ? '' : lab(lo, hi, (m === 'on' ? '+' : '') + p + '%', leg.live ? amt(p) : '')); a = b;
    });
    /* ruler */
    for (i = 0; i <= J.max + .1; i += 5) if (X(i) <= bx + bl + 1) s += '<path d="M' + X(i) + ' ' + (by + bh + 2) + 'v' + (i % 10 ? 5 : 9) + '" stroke="' + INK + '" stroke-width="2"/>' + (i % 10 || !wide && i % 50 && !(J.max === 100 && i % 20 === 0 && i !== 40 && i !== 60) || wide && J.max === 200 && i % 20 ? '' : '<text x="' + X(i) + '" y="' + (by + bh + (wide ? 27 : 23)) + '" text-anchor="middle" font-size="' + (wide ? 15.5 : 13) + '" font-weight="' + (i % 50 ? 400 : 700) + '" fill="' + INK + '">' + i + '%</text>');
    if (grid) { for (i = 0; i <= Math.max(100, want()) + .1; i += grid) s += '<path d="M' + X(i) + ' ' + (by - 3) + 'v' + (bh + 6) + '" stroke="#B0155F" stroke-width="3"/>'; if (help) for (i = 0; i < Math.max(100, want()) - .1; i += grid) s += lab(i, i + grid, wide ? J.fm(leg.W * grid / 100) : r2(leg.W * grid / 100) + ''); }
    /* flags */
    var hi1 = wide ? 67 : 54, lo1 = wide ? 33 : 27, near = Math.abs(X(e) - X(100)) < (wide ? 120 : 84);
    if (show && leg.k !== 'mult') { s += flag(100, full, {w: '#fff', f: wide ? 18 : 14, up: lo1});
      if (leg.k === 'rev') s += flag(want(), J.fm(leg.T), {w: L.tones.yellow.wash, up: hi1});
      else if ((sum() || m === 'part') && wrongAt == null) s += flag(e, leg.k === 'sign' || leg.cnt && !leg.live ? r2(e) + '%' : leg.live || won ? amt(e) : '?', {w: L.tones.yellow.wash, up: near ? hi1 : 0, c: fresh ? 'mkd-pop' : ''}); }
    if (hung === false && leg.k === 'rev') [100, want()].forEach(function (p, i) { s += '<path d="M' + hookX(i) + ' ' + (by - (wide ? 20 : 14)) + 'L' + X(p) + ' ' + by + 'v' + bh + '" fill="none" stroke="#B0155F" stroke-width="3.5"/><circle cx="' + X(p) + '" cy="' + by + '" r="5" fill="#B0155F"/>'; });
    if (leg.k === 'mult') s += flag(100, '× 1', {w: '#fff', f: wide ? 18 : 14, up: lo1}) + (sum() && wrongAt == null ? flag(e, won ? '× ' + dec(e / 100) : '× ?', {w: L.tones.yellow.wash, up: near ? hi1 : 0}) : '');
    if (wrongAt) s += flag(wrongAt[0], wrongAt[1], {w: '#F6AC80', up: hi1, c: 'mkd-pop', dash: 1});
    sv.innerHTML = s;
  }
  function strips() { // compare finished prices, one under the other, on one scale
    var mx = Math.max.apply(null, rows.map(function (r) { return r[1]; }).concat(J.W)), k = rows.length, h = (wide ? 106 : 92) / k, y0 = by - (wide ? 40 : 34), lw = wide ? 270 : 130, s = '<rect x="' + (bx - (wide ? 26 : 20)) + '" y="' + (by - (wide ? 71 : 56)) + '" width="' + (bl + (wide ? 52 : 40)) + '" height="' + (bh + (wide ? 106 : 85)) + '" rx="16" fill="#FFF8E6" stroke="' + INK + '" stroke-width="3.5"/>', cs = ['blue', 'yellow', 'pink'];
    rows.forEach(function (r, i) { var y = y0 + i * (h + 8) - (k > 2 ? 14 : 0), w = (bl - lw - (wide ? 90 : 66)) * r[1] / mx; s += '<text x="' + (bx + 2) + '" y="' + (y + h / 2 + 6) + '" font-size="' + (wide ? 18 : r[0].length > 14 ? 11.5 : 14) + '" font-weight="700" fill="' + INK + '">' + r[0] + '</text><rect class="mkd-in" x="' + (bx + lw) + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="5" fill="' + L.tones[cs[i]].wash + '" stroke="' + INK + '" stroke-width="3"/><text x="' + (bx + lw + w + 8) + '" y="' + (y + h / 2 + 7) + '" font-size="' + (wide ? 21 : 15) + '" font-weight="700" stroke="#FFF8E6" stroke-width="6" paint-order="stroke" fill="' + INK + '">' + J.fm(r[1]) + '</text>'; });
    s += '<path d="M' + (bx + lw + (bl - lw - (wide ? 90 : 66)) * J.W / mx) + ' ' + (by - (wide ? 62 : 50)) + 'v' + (bh + (wide ? 82 : 68)) + '" stroke="' + INK + '" stroke-width="2.5" stroke-dasharray="6 6"/>'; sv.innerHTML = s;
  }

  /* the tray under the bar */
  function key(cls, html, attr) { return '<button type="button" class="' + cls + '" ' + (attr || '') + '>' + html + '</button>'; }
  function trays() {
    hooks.innerHTML = '';
    if (J.pick && picked == null) { tray.innerHTML = J.pick.map(function (o, i) { return key('mkd-pick', (J.t === 'offers' ? '<i>' + 'AB'[i] + '</i>' : '') + o[0], 'data-pick="' + i + '"'); }).join(''); }
    else if (hung === false && leg.hang === 'whole') { tray.innerHTML = '<b class="mkd-l">Which price is 100%?</b>' + [['Last year', leg.W], ['Now', leg.T]].map(function (o, i) { return key('mkd-tag', (wide ? o[0] + ': ' : '') + '<b>' + J.fm(o[1]) + '</b>', 'data-tag="' + i + '" aria-label="' + o[0] + ' ' + J.fm(o[1]) + '"'); }).join('');
      tray.querySelectorAll('[data-tag]').forEach(function (b) { dragOn(b, function () { hang(+b.dataset.tag); }); }); }
    else if (hung === false) { tray.innerHTML = '<b class="mkd-l">Hang this price on a hook:</b>' + key('mkd-tag', '<b>' + J.fm(leg.T) + '</b>', 'data-tag="0" aria-label="The price paid. Choose a hook on the bar."'); dragOn(tray.querySelector('.mkd-tag'), function (p) { if (!p) { g.say('Now tap a hook on the bar.'); return; } hang(Math.abs(p.x - hookX(0)) < Math.abs(p.x - hookX(1)) ? 0 : 1); });
      [100, want()].forEach(function (p, i) { var b = L.h('button', 'mkd-hook', p + '%'); b.type = 'button'; b.dataset.hook = i; b.style.left = hookX(i) + 'px'; b.style.top = by - (wide ? 38 : 30) + 'px'; hooks.appendChild(b); }); }
    else if (leg.k === 'rev') { tray.innerHTML = '<b class="mkd-l">Cut the bar into equal pieces:</b>' + [5, 10, 20, 25].map(function (k) { return key('mkd-pc', k + '%', 'data-grid="' + k + '" aria-pressed="' + (grid === k) + '" style="--c:' + L.tones[k === 20 ? 'teal' : PC[k]].wash + '"'); }).join(''); }
    else {
      var m = mode(), sh = leg.live && leg.k !== 'sign' ? 3 : help; tray.innerHTML = '<b class="mkd-l">' + (m === 'off' ? 'Cut off' : m === 'on' ? 'Join on' : 'Pieces') + '</b>' + [50, 25, 10, 5, 1].map(function (k) { var w = leg.k !== 'mult' && leg.k !== 'sign' && (sh > 1 || sh === 1 && k === 10); return key('mkd-pc', '<b>' + k + '%</b>' + (w ? '<small>' + amt(k) + '</small>' : ''), 'data-pc="' + k + '" style="--c:' + L.tones[PC[k]].wash + '" aria-label="' + k + '% piece"'); }).join('') + key('mkd-un', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6L4 11l5 5M4 11h10a5 5 0 0 1 0 10h-2"/></svg>', 'data-undo aria-label="Take the last piece back"');
      tray.querySelectorAll('[data-pc]').forEach(function (b) { dragOn(b, function (p) { if (!p || p.y < by + bh + 50) piece(+b.dataset.pc); }); });
    }
  }
  function dragOn(b, drop) { // drag it to the bar, or tap it
    var gh; g.drag(b, {can: function () { return !busy; }, move: function (p) { if (!gh) { gh = b.cloneNode(true); gh.classList.add('mkd-gh'); g.el.appendChild(gh); b.classList.add('up'); } gh.style.left = p.x + 'px'; gh.style.top = p.y + 'px'; }, end: function (p, moved) { if (gh) { gh.remove(); gh = null; b.classList.remove('up'); } if (!moved) drop(null); else if (p.y < by + bh + 50) drop(p); } });
    g.on(b, 'click', function (e) { if (!e.detail) drop(null); });
  }
  function tills() {
    var t = typed(), go = leg.k === 'pct' || leg.k === 'sign' ? 'Show the customer' : 'Give the price', dis = J.pick && picked == null || hung === false, v = leg.live && leg.k !== 'sign' && !leg.cnt ? amt(end()) : leg.k === 'pct' || leg.k === 'sign' ? r2(mode() === 'part' ? end() : sum()) + '%' : entry ? (leg.k === 'mult' ? '× ' + entry : (P.a || '') + entry.replace(/\B(?=(\d{3})+(\.|$))/g, ',') + (P.z || '')) : leg.k === 'mult' ? '× _' : (P.a || '') + '_' + (P.z || '');
    till.className = 'mkd-till' + (t ? '' : ' plain') + (dis ? ' off' : '');
    till.innerHTML = '<div class="mkd-scr">' + (dis ? '…' : v) + '</div>' + (t ? '<div class="mkd-keys">' + ['7', '8', '9', '←', '4', '5', '6', '.', '1', '2', '3', '0'].map(function (k) { return key('', k, 'data-k="' + k + '"' + (dis || k === '.' && !P.d && leg.k !== 'mult' ? ' disabled' : '') + (k === '←' ? ' aria-label="Delete"' : '')); }).join('') + '</div>' : receipt()) + key('llg-key mkd-go', go, 'data-go' + (dis ? ' disabled' : ''));
  }
  function receipt() { // pieces written as working, in the rounds where the price follows the bar
    var o = {}; ps.forEach(function (p) { o[p] = (o[p] || 0) + 1; }); var m = mode();
    return '<div class="mkd-rec">' + (m === 'off' ? '<p><span>100%</span><span>' + amt(100) + '</span></p>' : '') + Object.keys(o).sort(function (a, b) { return b - a; }).map(function (k) { return '<p><span>' + (m === 'off' ? M + ' ' : '') + (o[k] > 1 ? o[k] + ' × ' : '') + k + '%</span><span>' + (leg.k === 'sign' || !leg.live ? '' : (m === 'off' ? M + ' ' : '') + amt(k * o[k])) + '</span></p>'; }).join('') + (ps.length ? '' : '<p>No pieces yet</p>') + '</div>';
  }
  function all(fresh) { draw(fresh); tills(); }
  function hint() {
    var p = leg.p, a = J.pick && picked == null ? (J.t === 'claim' ? 'True or false? Choose, then prove it on the bar.' : 'Which sign is cheaper? Choose, then work it out.') :
      hung === false ? (leg.hang === 'whole' ? 'We measure the change from one price. Which one is 100%?' : 'Where does ' + J.fm(leg.T) + ' belong on the bar?') :
      leg.k === 'part' ? (leg.live ? 'Tap pieces until the bar shows ' + p + '%.' : 'Build ' + p + '%. Then type how much it is.') : leg.k === 'sign' ? 'Build the same amount in % pieces.' : leg.k === 'pct' ? (leg.cnt ? 'Build the bar until it matches ' + leg.T + ' ' + P.fr[0] + '.' : (mode() === 'on' ? 'Join' : 'Cut') + ' pieces ' + (mode() === 'on' ? 'on' : 'off') + ' until the bar is worth ' + J.fm(leg.T) + '.') :
      leg.k === 'off' ? 'Cut off ' + p + '%.' + (leg.live ? ' The price follows the bar.' : ' Then type what is left.') : leg.k === 'on' ? 'Join on ' + p + '%. Then type the new price.' : leg.k === 'rev' ? 'Find one piece first. Then type the price at 100%.' : 'Show the change on the bar. Then type the multiplier.';
    g.say((li ? 'A new 100%! ' : '') + a);
  }

  /* moves */
  function piece(k) {
    if (busy || g.paused || !leg || leg.k === 'rev' || hung === false || J.pick && picked == null) return; var m = mode(), s = sum() + k;
    if (m !== 'on' && s > 100 || m === 'on' && 100 + s > J.max) { g.sfx('bump'); g.say('That piece is too long for the bar.'); return; }
    ps.push(k); wrongAt = null; g.sfx(m === 'off' ? 'whoosh' : 'pop'); all(true);
  }
  function undo() { if (busy || g.paused || !ps.length) return; ps.pop(); g.sfx('tick'); all(); }
  function press(k) {
    if (busy || g.paused || !typed() || hung === false || J.pick && picked == null) return;
    if (k === '←') entry = entry.slice(0, -1); else if (k === '.') { if (!P.d && leg.k !== 'mult' || entry.indexOf('.') >= 0) return; entry = (entry || '0') + '.'; } else if (entry.replace('.', '').length < 6 && !/\.\d{3}/.test(entry)) entry = entry === '0' ? k : entry + k;
    g.sfx('tick'); wrongAt = null; tills();
  }
  function choose(i) { if (busy || g.paused || !J.pick || picked != null) return; picked = i; if (J.pick[i][2]) J.legs = J.pick[i][2]; g.sfx('pop'); setLeg(0); }
  function hang(i) {
    if (busy || g.paused || hung !== false) return; var ok = i === (leg.hang === 'whole' ? 0 : 1);
    if (ok) { hung = true; g.sfx('ok'); trays(); all(true); hint(); return; }
    slips++; busy = true; g.no(); mood('wow');
    g.feedback({ok: false, title: leg.hang === 'whole' ? 'That is the price at the end.' : J.fm(leg.T) + ' is not the full price.', why: leg.hang === 'whole' ? 'A change starts from the <b>old</b> price. The old price is 100%.' : 'The customer paid it ' + (mode() === 'off' ? 'after the cut, so it belongs at the end of what is left: <b>' : 'with the tax, so it belongs at the end of the longer bar: <b>') + want() + '%</b>.', next: 'Try again'}).then(function () { busy = false; mood('happy'); });
  }
  function serve() {
    if (busy || g.paused || !leg || hung === false || J.pick && picked == null) return; var T = typed();
    if (!ps.length && leg.k !== 'rev') { g.sfx('bump'); g.say(mode() === 'off' ? 'Cut the bar first.' : 'Put pieces on the bar first.'); return; }
    if (T && !entry) { g.sfx('bump'); g.say(leg.k === 'mult' ? 'Type the multiplier on the till.' : 'Type the price on the till.'); return; }
    var e = end(), w = want(), v = parseFloat(entry), m = mode();
    if (leg.k !== 'rev' && Math.abs(e - w) > 1e-9) return wrongBar(e, w, m);
    if (T && Math.abs(v - (leg.k === 'rev' ? leg.W : leg.k === 'mult' ? w / 100 : r2(leg.W * w / 100))) > 1e-9) return wrongPrice(v, w, m);
    right(w, m);
  }
  function no(title, why, md) { slips++; help = Math.min(3, help + 1); busy = true; g.no(); mood(md || 'wow'); draw(); g.feedback({ok: false, title: title, why: why, next: 'Try again'}).then(function () { busy = false; entry = ''; wrongAt = null; mood('happy'); trays(); all(); hint(); }); }
  function wrongBar(e, w, m) {
    var s = r2(sum()), p = leg.p;
    if (leg.k === 'sign') { var d = J.sg[0] === 'deci', q = J.sg[1]; return no('That is ' + s + '%, not ' + J.sg[2] + '.', d ? 'A percentage is out of 100. ' + s + '% is ' + dec(s / 100) + '. Read ' + J.sg[2] + ' as hundredths.' : '100% shared into ' + q[1] + ' equal parts is ' + 100 / q[1] + '% each.' + (q[0] > 1 ? ' You need ' + q[0] + ' parts.' : '')); }
    if (leg.k === 'pct') {
      if (leg.cnt) { wrongAt = [e, amt(e)]; return no(s + '% of ' + leg.W + ' is ' + amt(s) + '. There are ' + leg.T + '.', (s === leg.T ? leg.T + ' is a number of ' + P.fr[0] + ', not a percentage. ' : '') + 'The whole crate is ' + leg.W + ', so 10% is ' + amt(10) + '.'); }
      wrongAt = [e, amt(e)]; return no((m === 'on' ? 'Up ' : 'Down ') + s + '% makes ' + amt(e) + ', not ' + J.fm(leg.T) + '.', 'The change is ' + J.fm(Math.abs(leg.T - leg.W)) + '. 10% of the old price, ' + J.fm(leg.W) + ', is ' + amt(10) + '. How many of those?');
    }
    no('The bar shows ' + s + '%, not ' + p + '%.', (greedy(p).length > 1 ? p + '% can be ' + greedy(p).map(function (x) { return x + '%'; }).join(' + ') : 'One piece is enough: ' + p + '%') + '. Tap the arrow to take a piece back.');
  }
  function wrongPrice(v, w, m) {
    var p = leg.p, V = leg.W, part = r2(V * p / 100), R = r2(V * w / 100), f = J.fm, over = v > R, t = m === 'part' ? (over ? 'Too much!' : 'Too little!') : over ? 'Too much! The customer is overcharged.' : 'Too little! You lose money.', y, ten = ' 10% of ' + f(V) + ' is ' + f(V / 10) + '.';
    if (leg.k === 'rev') { var back2 = r2(v * w / 100), wr = r2(leg.T * (m === 'off' ? 100 + p : 100 - p) / 100); wrongAt = null; return no('Test it: ' + p + '% ' + (m === 'off' ? 'off ' : 'on ') + f(v) + ' makes ' + f(back2) + ', not ' + f(leg.T) + '.', v === wr ? 'You found ' + p + '% of ' + f(leg.T) + '. But the ' + p + '% was measured from the full price.' : f(leg.T) + ' is ' + w + '% of the full price. ' + (grid && w % grid === 0 ? w / grid + ' pieces make ' + f(leg.T) + '. How much is one?' : 'Cut the bar into equal pieces and find one piece.')); }
    if (leg.k === 'mult') { wrongAt = [Math.min(v * 100, J.max), '× ' + entry]; return no('× ' + entry + ' makes the price ' + r2(v * 100) + '% of what it was.', v === p / 100 ? 'That is only the part that changes. The bar ends at ' + w + '%.' : v === w ? w + '% means ' + w + ' out of 100. Write it as a decimal.' : 'The bar ends at ' + w + '%. Write ' + w + '% as a decimal.', v * 100 > w ? 'cross' : 'wow'); }
    var pv = v / V * 100; wrongAt = [Math.min(pv, J.max), f(v)];
    if (m === 'part') y = v === p ? p + '% is not ' + f(p) + '. It means ' + p + ' out of every 100.' + ten : v === r2(V - R) ? 'That is the rest of the bar. You need the ' + p + '% part.' : r2(pv) === Math.round(pv) && pv <= 100 ? f(v) + ' is ' + r2(pv) + '% of ' + f(V) + '. You need ' + p + '%.' + ten : 'Use your pieces.' + ten;
    else if (v === part) y = m === 'off' ? f(v) + ' is the part you cut off. The customer pays the part that is <b>left</b>.' : f(v) + ' is only the extra part. Add it to the full price.';
    else if (v === r2(V + (m === 'off' ? -p : p))) y = 'You ' + (m === 'off' ? 'took off ' : 'added ') + f(p) + ', not ' + p + '%.' + ten;
    else if (v === p) y = p + '% is not ' + f(p) + '. It means ' + p + ' out of every 100.' + ten;
    else if (li && v === r2(J.W * (100 + (J.legs[0].k === 'on' ? J.legs[0].p : -J.legs[0].p) + (m === 'on' ? p : -p)) / 100)) y = 'You measured ' + p + '% of the first price. Now 100% is ' + f(V) + ', so ' + p + '% is ' + f(part) + '.';
    else y = (Math.abs(pv - Math.round(pv)) < .001 ? f(v) + ' is ' + Math.round(pv) + '% of ' + f(V) + '. The bar ends at ' + w + '%.' : 'The bar ends at ' + w + '%.') + ten;
    no(t, y, over ? 'cross' : 'wow');
  }
  function right(w, m) {
    var f = J.fm, V = leg.W, p = leg.p, res = r2(V * w / 100), last = li === J.legs.length - 1; busy = true; won = true; wrongAt = null; mood('glad'); draw();
    if (!last) { g.sfx('ok'); g.float(Math.min(X(end()), W - 80), by - 40, f(res), '#22693C'); var from = end() / 100; g.wait(750).then(function () { setLeg(li + 1, from); }); return; }
    var ok = slips === 0, why, ttl = J.a, p10 = '10% is ' + f(V / 10), part = r2(V * p / 100);
    if (leg.k === 'part') why = p === 50 ? 'Half of ' + f(V) + '.' : p === 25 ? 'A quarter of ' + f(V) + ': half, and half again.' : p === 10 ? f(V) + ' ÷ 10 = ' + f(res) + '.' : p === 5 ? p10 + ', and 5% is half of that.' : p10 + (p % 5 ? ' and 1% is ' + f(V / 100) : p % 10 ? ' and 5% is ' + f(V / 20) : '') + '. ' + p + '% is ' + f(res) + '.';
    else if (leg.k === 'sign') why = J.sg[0] === 'deci' ? J.sg[2] + ' is ' + p + ' hundredths, so ' + p + '%.' : '100% ÷ ' + J.sg[1][1] + ' = ' + 100 / J.sg[1][1] + '%' + (J.sg[1][0] > 1 ? ', and ' + J.sg[1][0] + ' of those make ' + p + '%.' : '.');
    else if (leg.k === 'pct') why = leg.cnt ? L.frac(leg.T, V) + ' of 100% is ' + p + '%.' : 'The change is ' + f(Math.abs(leg.T - V)) + '. ' + L.frac(r2(Math.abs(leg.T - V)), V) + ' of the old price is ' + p + '%.';
    else if (leg.k === 'rev') why = w + '% is ' + f(leg.T) + ', so ' + L.gcd(w, 100) + '% is ' + f(r2(V * L.gcd(w, 100) / 100)) + ' and 100% is ' + f(V) + '.';
    else if (leg.k === 'mult') why = (m === 'off' ? '100% ' + M + ' ' : '100% + ') + p + '% = ' + w + '%, and ' + w + '% = ' + dec(w / 100) + '. So ' + f(V) + ' × ' + dec(w / 100) + ' = ' + f(res) + '.';
    else why = p + '% of ' + f(V) + ' is ' + f(part) + '. ' + f(V) + (m === 'off' ? ' ' + M + ' ' : ' + ') + f(part) + ' = ' + f(res) + '.';
    if (J.rows) {
      rows = J.rows; var pk = J.pick && J.pick[picked]; if (pk && !pk[1]) ok = false; var R = J.rows, x = R[R.length - 1][1];
      if (J.t === 'grow') why = 'The second ' + p + '% is measured from ' + f(R[1][1]) + ', not from ' + f(R[0][1]) + '. So the change is ' + f(Math.abs(x - R[1][1])) + ' this time, not ' + f(Math.abs(R[1][1] - R[0][1])) + '.';
      if (J.t === 'claim') { var L1 = J.legs, c1 = r2(Math.abs(R[1][1] - R[0][1])), c2 = r2(Math.abs(x - R[1][1])); ttl = J.a + (pk[1] ? '. You proved it.' : ', and the bar proves it.'); why = J.true_ ? L1[0].p + '% of ' + f(L1[0].W) + ' and ' + L1[1].p + '% of ' + f(L1[1].W) + ' are both ' + f(c1) + '. So the price comes back.' : 'The two percentages are of different amounts: ' + f(c1) + ' and then ' + f(c2) + '. The price ends at ' + f(x) + '.'; }
      if (J.t === 'offers') { var o = J.off; ttl = pk[1] ? 'Yes, that sign is cheaper.' : 'The other sign was cheaper.'; why = o[3][1] + '% and then ' + o[3][2] + '% is not ' + (o[3][1] + o[3][2]) + '% off, because the second cut is from a smaller price: ' + f(o[1]) + '. One cut of ' + o[3][0] + '% gives ' + f(o[0]) + '.'; if (!pk[1]) mood('wow'); }
    }
    if (!ok) bad.push(n); g.log({ok: ok, q: J.q, a: J.a, why: why, skill: J.t}); hooks.innerHTML = ''; draw(); tills();
    if (J.pick && !J.pick[picked][1]) g.sfx('no'); else { g.ok(wide ? 160 : 60, wide ? 200 : 150, ''); g.sfx('coin'); coins(); }
    g.wait(rows ? 1000 : 650).then(function () { return g.feedback({ok: !J.pick || J.pick[picked][1], title: ttl, why: why, next: n === ROUNDS - 1 ? 'Close the stall' : 'Next market'}); }).then(function () { n++; next(); });
  }
  function coins() { if (g.still) return; for (var i = 0; i < 6; i++) { var c = L.h('i', 'mkd-coin'); c.style.cssText = 'left:' + (wide ? 230 : 90) + 'px;top:' + (cy - 60) + 'px;--dx:' + ((wide ? 640 : 160) + i * 12) + 'px;--dy:' + (wide ? 90 : 230) + 'px;animation-delay:' + i * .08 + 's'; g.el.appendChild(c); c.addEventListener('animationend', function () { this.remove(); }); } }
  function setLeg(i, from) {
    li = i; won = false; leg = J.legs[i]; ps = leg.k === 'rev' ? [leg.p] : []; entry = ''; wrongAt = null; grid = 0; help = leg.help || 0; hung = leg.hang ? false : null; rows = null; busy = false; z = 1;
    if (from && !g.still) { z = from; busy = true; var t = 0, stop = g.loop(function (dt) { t = Math.min(1, t + dt / .8); z = from + (1 - from) * (1 - Math.pow(1 - t, 3)); draw(); if (t >= 1) { stop(); z = 1; busy = false; all(); hint(); } }); }
    trays(); all(); hint(); if (from) hint();
  }
  function next() {
    if (n >= ROUNDS) { leg = null; busy = true; return g.end({line: 'You ran a stall in ' + ROUNDS + ' cities. ' + (ROUNDS - bad.length) + ' customers paid the right price first time.'}); }
    P = order[n]; J = job(g.rng, plan(g.rng, g.level, n), P, used); slips = 0; picked = null; g.dots(n, ROUNDS, bad); leg = J.legs[0]; scene(); setLeg(0);
  }

  g.on(g.el, 'click', function (ev) {
    var b = ev.target.closest('button'); if (!b || b.disabled) return; var d = b.dataset;
    if (d.k) press(d.k); else if ('go' in d) serve(); else if ('undo' in d) undo(); else if (d.pick) choose(+d.pick); else if (d.hook) hang(+d.hook);
    else if (d.grid && !busy) { grid = grid === +d.grid ? 0 : +d.grid; g.sfx('pop'); trays(); draw(); }
  });
  g.key = function (k, e) { if (/^\d$/.test(k) || k === '.') press(k); else if (k === 'Backspace') { if (typed() && entry) press('←'); else undo(); } else if (k === 'Enter' && e.target.tagName !== 'BUTTON') serve(); };
  g.loop(function (dt) { walk.forEach(function (d) { if (!g.still) d._x += d._v * dt; if (d._x > W + 90) d._x = -160; if (d._x < -170) d._x = W + 80; d.style.transform = 'translateX(' + d._x + 'px)'; }); });
  g.peek = function () { return {P: P, J: J, leg: leg, li: li, busy: busy, want: leg && want(), sum: ps && sum(), hung: hung, picked: picked, typed: leg && typed()}; };
  g.bot = function (wrong) {
    if (busy || !leg) return false;
    if (J.pick && picked == null) { choose(J.pick[0][1] !== !!wrong ? 0 : 1); return true; }
    if (hung === false) { hang((leg.hang === 'whole') !== !!wrong ? 0 : 1); return true; }
    if (leg.k !== 'rev' && sum() > leg.p) { undo(); return true; }
    if (leg.k !== 'rev' && sum() < leg.p) { piece(greedy(leg.p - sum())[0]); return true; }
    if (typed()) { var a = leg.k === 'rev' ? leg.W : leg.k === 'mult' ? want() / 100 : r2(leg.W * want() / 100); if (wrong) a = leg.k === 'mult' ? leg.p / 100 : leg.k === 'rev' ? leg.T : r2(leg.W * leg.p / 100) === a ? leg.p : r2(leg.W * leg.p / 100); dec(a).split('').forEach(press); }
    else if (wrong) piece(1);
    serve(); return true;
  };
  next();
}

document.head.appendChild(L.h('style', '', '.mkd-np{pointer-events:none}.mkd-walk{pointer-events:none}.mkd-cust.in{animation:mkdCome .6s cubic-bezier(.2,.8,.3,1.1)}@keyframes mkdCome{from{transform:translateX(-160px)}}.mkd-bub{padding:14px 20px;border:3px solid #1F2A2E;border-radius:22px;background:#fff;font-size:24px;font-weight:700;line-height:1.3;text-wrap:balance}.mkd-bub::before{content:"";position:absolute;left:-15px;bottom:26px;width:24px;height:24px;border:3px solid #1F2A2E;border-width:0 0 3px 3px;background:#fff;transform:rotate(45deg) skew(8deg,8deg)}' +
  '.mkd-in{animation:mkdIn .3s cubic-bezier(.2,.8,.3,1.2)}@keyframes mkdIn{from{transform:translateY(34px);opacity:0}}.mkd-cut{animation:mkdCut .55s ease-in forwards}@keyframes mkdCut{to{transform:translate(12px,80px);opacity:0}}.mkd-pop{animation:mkdPop .3s}@keyframes mkdPop{from{transform:translateY(-12px);opacity:0}}' +
  '.mkd-tray{display:flex;align-items:center;gap:12px}.mkd-l{font-size:20px;color:#fff;text-shadow:0 0 4px #5B3413,0 1px 3px #5B3413;white-space:nowrap}.llg .mkd-pc,.llg .mkd-tag,.llg .mkd-pick,.llg .mkd-un{display:grid;place-items:center;min-height:62px;border:3px solid #1F2A2E;border-radius:12px;background:var(--c,#fff);font-size:22px;font-weight:700;line-height:1.1;cursor:pointer;box-shadow:0 5px 0 #1F2A2E;touch-action:none}.llg .mkd-pc{flex:1;min-width:104px;padding:4px 10px}.mkd-pc small{font-size:17px;font-weight:400}.llg .mkd-un{width:62px;background:#fff}.mkd-un svg{width:30px}.llg .mkd-pc:hover,.llg .mkd-tag:hover,.llg .mkd-pick:hover{filter:brightness(1.05);transform:translateY(-2px)}.llg .mkd-pc.up,.llg .mkd-tag.up{opacity:.4}.llg .mkd-pc[aria-pressed=true]{box-shadow:0 0 0 4px #B0155F}' +
  '.llg .mkd-tag{padding:6px 22px;background:#FBE27D;border-radius:12px 30px 30px 12px}.llg .mkd-pick{flex:1;grid-auto-flow:column;justify-content:center;gap:12px;background:#FFF6D2;font-size:24px}.llg .mkd-pick:nth-child(2){background:#E4F0FB}.mkd-pick i{display:grid;place-items:center;width:38px;height:38px;border:2.5px solid #1F2A2E;border-radius:50%;background:#fff;font-style:normal}.llg .mkd-gh{position:absolute;z-index:25;transform:translate(-50%,-50%) rotate(-3deg)!important;pointer-events:none;box-shadow:0 12px 0 rgba(31,42,46,.25)}' +
  '.llg .mkd-hook{position:absolute;width:66px;height:56px;margin:-28px 0 0 -33px;border:4px dashed #B0155F;border-radius:28px;background:#fff;font-size:20px;font-weight:700;cursor:pointer;animation:mkdHook 1.4s ease-in-out infinite}@keyframes mkdHook{50%{box-shadow:0 0 0 8px rgba(176,21,95,.22)}}.llg .mkd-hook:hover{background:#FDEAF3}' +
  '.mkd-till{display:flex;flex-direction:column;gap:8px;padding:10px;border:3.5px solid #1F2A2E;border-radius:18px;background:#8FA9BD}.mkd-scr{display:grid;place-items:center;min-height:46px;border:3px solid #1F2A2E;border-radius:10px;background:#22343B;color:#B9F5C6;font:700 29px/1 Fraunces,serif}.mkd-keys{flex:1;display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.llg .mkd-keys button{min-height:40px;border:2.5px solid #1F2A2E;border-radius:10px;background:#FFFDF6;font-size:22px;font-weight:700;cursor:pointer}.llg .mkd-keys button:hover{background:#FFF6D2}.llg .mkd-keys button:active{transform:translateY(2px)}.llg .mkd-keys button:disabled{opacity:.4}.llg .mkd-go{min-height:46px;background:#22693C;color:#fff}.llg .mkd-go:hover{background:#2C8049}' +
  '.mkd-rec{flex:1;padding:6px 14px;border:2.5px solid #1F2A2E;border-radius:4px;background:#fff repeating-linear-gradient(transparent 0 25px,#E3E8EC 25px 26px);font-size:18px;line-height:26px;overflow:hidden}.mkd-rec p{display:flex;justify-content:space-between}.mkd-coin{position:absolute;z-index:26;width:24px;height:24px;border:3px solid #1F2A2E;border-radius:50%;background:#FBD34D;pointer-events:none;animation:mkdCoin .8s ease-in both}@keyframes mkdCoin{0%{opacity:0}15%{opacity:1}50%{transform:translate(calc(var(--dx)*.5),-90px)}100%{transform:translate(var(--dx),var(--dy));opacity:1}}' +
  '@container (max-width:640px){.mkd-bub{padding:8px 12px;border-radius:16px;font-size:16.500px;line-height:1.25}.mkd-bub::before{bottom:14px;left:-11px;width:16px;height:16px}.mkd-tray{gap:5px;justify-content:center}.mkd-l{font-size:15px;white-space:normal;line-height:1.1;flex:0 1 auto}.llg .mkd-pc,.llg .mkd-tag,.llg .mkd-pick,.llg .mkd-un{min-height:48px;font-size:18px;border-width:2.500px;box-shadow:0 3px 0 #1F2A2E}.llg .mkd-pc{min-width:0;flex:1 1 0;padding:2px}.mkd-pc small{font-size:12.500px}.llg .mkd-un{width:44px}.llg .mkd-pick{font-size:17px}.mkd-pick i{width:28px;height:28px}.mkd-till{gap:6px;padding:8px}.mkd-scr{min-height:38px;font-size:24px}.llg .mkd-keys button{min-height:36px;font-size:20px}.llg .mkd-go{min-height:44px;font-size:19px!important;padding:4px}.llg .mkd-hook{width:58px;height:46px;margin:-23px 0 0 -29px;font-size:17px}}'));

L.game({
  id: 'market-day', name: 'Market Day', topic: 'Percentages', grades: '6 to 9', time: '10 min', tone: 'pink',
  goal: 'Run a stall in eight markets around the world. Cut the price bar and give every customer the right price.',
  how: ['The whole bar is 100%, the full price.', 'Cut off or join on pieces of 50, 25, 10, 5 and 1%.', 'Give the price. The customer will tell you if it is wrong!'],
  levels: {bronze: 'Percentages of a price', silver: 'Off, on and change', gold: 'Backwards and repeated'}, keys: 'Number keys type on the till. Backspace takes back. Enter gives the price.',
  sky: '#CFEBFA', cover: function (L) {
    var p = PLACES[7], cr = function (s, x, y, w, o) { return '<svg x="' + x + '" y="' + y + '" width="' + w + '" height="' + w + '">' + L.creature(s, o) + '</svg>'; };
    return '<svg viewBox="0 0 500 460" preserveAspectRatio="xMidYMid slice"><rect x="-200" y="-200" width="900" height="900" fill="' + p.sky + '"/><circle cx="420" cy="120" r="30" fill="#FFE27A" stroke="#1F2A2E" stroke-width="4"/><g transform="translate(-40 28) scale(.8)">' + street(p) + '</g>' + cr('mkA', 40, 176, 128, {tone: 'purple', mood: 'glad', body: 'bean', top: 'cat', eyes: 2}) + cr('mkB', 186, 196, 108, {tone: 'yellow', mood: 'happy', body: 'drop', top: 'none', eyes: 1}) + awning('#F5B8D3', 52, -210, 710, 60) + '<path d="M-200 296h900v400h-900z" fill="#CE9156"/><path d="M-200 296h900v16h-900z" fill="#E7B47C" stroke="#1F2A2E" stroke-width="4"/><g transform="translate(318 206) scale(.96)">' + good('jug', L.tones.orange.wash) + '</g><g transform="translate(404 212) scale(.9)">' + good('hat', L.tones.yellow.wash) + '</g>' +
      '<g stroke="#1F2A2E" stroke-width="4.5" stroke-linejoin="round" font-family="Fraunces,serif" font-weight="700" font-size="27"><path d="M34 340h292v66H34z" fill="#99D6D1"/><path d="M326 340h140v66H326z" fill="#FFF1D2" stroke-dasharray="9 7"/><g transform="translate(20 22) rotate(7 370 380)"><path d="M326 340h118v66H326z" fill="#F5B8D3"/><text x="385" y="383" text-anchor="middle" stroke="none" fill="#1F2A2E">30%</text></g><text x="180" y="383" text-anchor="middle" stroke="none" fill="#1F2A2E">70%</text></g></svg>';
  }, start: start
});
})();
