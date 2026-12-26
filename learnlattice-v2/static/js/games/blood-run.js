/* Blood Run: the double circulation. The body map IS the board: the player chooses the next stop for a drop of blood, stop by stop
   first, then as a whole planned route. A stop that has no vessel to it turns the crew back with the true reason (wall, valve, no vessel).
   Glucose needs two laps, because every trip goes back through the heart. Close-ups: exchange, air sacs, "where am I?", pump, respiration, a hole.
   The picture is seen from the front: the body's right side is on the left. */
(function () {
'use strict';
var L = window.LLG, I = L.INK, BR = '#F4594B', DK = '#8E2238', M = L.MINUS, O2 = 'O<tspan dy="4" font-size=".7em">2</tspan>', CO2 = 'CO<tspan dy="4" font-size=".7em">2</tspan>';
/* stops on the map, in map units 540 by 600 */
var AT = {R: [214, 226], RA: [214, 226], RV: [230, 290], L: [322, 226], LA: [322, 226], LV: [308, 288], lungs: [420, 236], brain: [262, 62], arm: [500, 322], liver: [132, 398], gut: [258, 446], leg: [398, 552]};
var NAME = {R: 'right side of the heart', L: 'left side of the heart', RA: 'right atrium', RV: 'right ventricle', LA: 'left atrium', LV: 'left ventricle', lungs: 'lungs', brain: 'brain', arm: 'arm muscles', liver: 'liver', gut: 'small intestine', leg: 'leg muscles'};
var SHORT = {R: 'right heart', L: 'left heart', RA: 'R atrium', RV: 'R ventricle', LA: 'L atrium', LV: 'L ventricle', lungs: 'lungs', brain: 'brain', arm: 'arm', liver: 'liver', gut: 'intestine', leg: 'leg'};
var ORG = ['brain', 'arm', 'liver', 'gut', 'leg'], UP = 'M308 288C298 255 290 225 284 192', ARCH = UP + 'C276 138 342 132 344 176';
/* one piece of the journey: path, wall seen in the close-up, name of the vessel */
var SEG = {
  'RA-RV': ['M214 226C210 250 220 270 230 290', 'room', 'through a valve'], 'LA-LV': ['M322 226C326 250 318 270 308 288', 'room', 'through a valve'],
  'RV-lungs': ['M230 290C234 255 244 226 258 206C270 186 304 180 340 186C372 191 398 208 420 236', 'artery', 'pulmonary artery'], 'lungs-LA': ['M420 236C404 268 368 254 322 226', 'thin', 'pulmonary vein'],
  'LV-brain': [UP + 'C280 160 288 150 300 148C298 125 290 100 280 74', 'artery', 'aorta, then an artery to the head'], 'LV-arm': [UP + 'C280 150 312 140 332 150C392 126 468 138 486 190C496 230 498 280 500 322', 'artery', 'aorta, then an artery to the arm'],
  'LV-gut': [ARCH + 'L344 404C344 426 328 436 258 446', 'artery', 'aorta, then an artery to the gut'], 'LV-liver': [ARCH + 'L344 362C344 380 300 382 132 398', 'artery', 'aorta, then an artery to the liver'], 'LV-leg': [ARCH + 'L344 480C344 508 384 516 398 552', 'artery', 'aorta, then an artery to the leg'],
  'brain-RA': ['M262 62C240 84 242 128 226 142C208 154 206 172 208 195L214 226', 'thin', 'vena cava'], 'arm-RA': ['M500 322C524 240 516 176 482 142C440 108 330 112 244 130C210 138 206 165 208 195L214 226', 'vein', 'vein, then the vena cava'],
  'gut-liver': ['M258 446C225 422 205 410 132 398', 'thin', 'hepatic portal vein'], 'liver-RA': ['M132 398C150 372 170 372 172 345C170 300 172 270 188 254L214 226', 'thin', 'vena cava'], 'leg-RA': ['M398 552C352 520 262 516 206 508C176 500 172 480 172 440L172 300C172 272 186 252 214 226', 'vein', 'vein, then the vena cava']
};
function hop(lv, a, b) { // the pieces between two stops, or null when blood cannot go there
  if (lv === 'bronze') {
    if (a === 'R' && b === 'lungs') return ['RA-RV', 'RV-lungs']; if (a === 'lungs' && b === 'L') return ['lungs-LA']; if (a === 'L' && ORG.indexOf(b) >= 0) return ['LA-LV', 'LV-' + b];
    if (a === 'gut' && b === 'R') return ['gut-liver', 'liver-RA']; if (ORG.indexOf(a) >= 0 && b === 'R') return [a + '-RA']; if (a === 'gut' && b === 'liver') return ['gut-liver']; return null;
  }
  return SEG[a + '-' + b] ? [a + '-' + b] : null;
}
/* why not: every pair of stops without a vessel has its own true reason. [title, why, kind of stop shown] */
function whyNot(a, b) {
  var o = function (x) { return ORG.indexOf(x) >= 0; }, r = 'RA RV R'.indexOf(a) >= 0, l = 'LA LV L'.indexOf(a) >= 0, br = 'RA RV R'.split(' ').indexOf(b) >= 0, bl = 'LA LV L'.split(' ').indexOf(b) >= 0;
  if (r && bl) return ['There is a wall here.', 'A wall of muscle keeps the two sides of the heart apart. This dark red blood needs oxygen first. Where does it get that?', 'wall'];
  if (l && br) return ['There is a wall here.', 'The two sides of the heart never mix their blood. This side pushes blood out to the body.', 'wall'];
  if (a === 'RV' && b === 'RA' || a === 'LV' && b === 'LA') return ['The valve shut.', 'The valve lets blood go from atrium to ventricle only. When the ventricle squeezes, it snaps shut.', 'valve'];
  if (a === 'RA') return ['Not from an atrium.', b === 'lungs' ? 'The atrium only passes blood down to the ventricle. The ventricle has the strong push.' : 'Valves stop blood going back down the veins. An atrium passes blood on to its ventricle.', b === 'lungs' ? 'none' : 'valve'];
  if (a === 'LA') return ['Not from an atrium.', b === 'lungs' ? 'This blood came from the lungs. It moves on to the ventricle below.' : 'The atrium is too weak to push blood round the body. The ventricle below does that.', 'none'];
  if (r && o(b)) return ['No way to the body from here.', 'The right side pumps to the lungs only. This blood has little oxygen left, so it is not ready for the ' + NAME[b] + '.', 'none'];
  if (l && b === 'lungs') return ['It has been there.', 'This blood is bright red: it is full of oxygen. The left side pumps it to the body.', 'none'];
  if (a === 'lungs' && br) return ['Wrong side of the heart.', 'Blood from the lungs comes back to the <b>left</b> side. The right side is for blood from the body.', 'none'];
  if (a === 'lungs' && b === 'LV') return ['One stop too far.', 'Blood always enters the heart through an atrium. The atrium fills the ventricle.', 'none'];
  if (a === 'lungs') return ['No vessel goes that way.', 'Blood is slow after the tiny vessels of the lungs. It goes back to the heart for a strong push.', 'none'];
  if (a === 'gut' && (br)) return ['The liver comes first.', 'Blood from the small intestine goes through the liver. The liver stores some of the glucose.', 'none'];
  if (o(a) && bl) return ['Wrong side of the heart.', 'This blood gave its oxygen away. Veins take it to the <b>right</b> side of the heart, then it can go to the lungs.', 'none'];
  if (o(a) && b === 'RV') return ['One stop too far.', 'Blood always enters the heart through an atrium. The atrium fills the ventricle.', 'none'];
  if (o(a) && b === 'lungs') return ['No vessel goes that way.', 'Veins from the body lead to the heart first. The heart gives the push to the lungs.', 'none'];
  if (a === 'gut') return ['No vessel goes that way.', 'Blood from the small intestine goes to the liver first. After the liver it goes back to the heart.', 'none'];
  return ['No vessel goes that way.', 'Each organ has its own artery and its own vein. The vein leads back to the heart.', 'none'];
}

/* ── drawing ───────────────────────────────────────────────────────────────────────────────────────── */
function P(d, f, w, x) { return '<path d="' + d + '" fill="' + (f || 'none') + '" stroke="' + I + '" stroke-width="' + (w || 3) + '" stroke-linejoin="round" stroke-linecap="round" ' + (x || '') + '/>'; }
function tube(d, c, w) { return '<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="' + d + '" stroke="' + I + '" stroke-width="' + (w + 6) + '"/><path d="' + d + '" stroke="' + c + '" stroke-width="' + w + '"/><path d="' + d + '" stroke="#fff" stroke-width="' + w * .22 + '" opacity=".35" transform="translate(-' + w * .18 + ' -' + w * .14 + ')"/></g>'; }
function face(x, y, s, m) {
  var e = m === 'glad' ? '<path d="M-15 1q5-8 10 0M5 1q5-8 10 0" fill="none"/>' : '<g fill="#fff"><circle cx="-10" r="6.4"/><circle cx="10" r="6.4"/></g><g fill="' + I + '" stroke="none"><circle cx="-9" cy="' + (m === 'sad' ? 2 : 0) + '" r="3.2"/><circle cx="11" cy="' + (m === 'sad' ? 2 : 0) + '" r="3.2"/></g>';
  return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" stroke="' + I + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">' + e + (m === 'sad' ? '<path d="M-6 15q6-6 12 0" fill="none"/>' : m === 'glad' ? '<path d="M-8 9h16q-1 10-8 10t-8-10z" fill="#A92B1E"/>' : '<path d="M-6 11q6 6 12 0" fill="none"/>') + '</g>';
}
function txt(x, y, s, t, a, c) { return '<text x="' + x + '" y="' + y + '" font-size="' + s + '" font-weight="700" text-anchor="' + (a || 'middle') + '" fill="' + (c || I) + '">' + t + '</text>'; }
function pill(x, y, t, s, c) { var w = t.length * s * .54 + 20; return '<g><rect x="' + (x - w / 2) + '" y="' + (y - s * .78) + '" width="' + w + '" height="' + s * 1.56 + '" rx="' + s * .7 + '" fill="' + (c || '#fff') + '" stroke="' + I + '" stroke-width="2.4"/>' + txt(x, y + s * .35, s, t) + '</g>'; }
function red(x, y, s, bright, m, o2) {
  return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><g stroke="' + I + '" stroke-width="3"><path d="M0-31c25 0 41 13 41 31S25 31 0 31-41 18-41 0-25-31 0-31z" fill="' + (bright ? BR : '#A5304A') + '"/></g><ellipse cy="-1" rx="25" ry="17" fill="' + (bright ? '#FF9385' : '#C25670') + '"/>' + face(0, -4, .82, m || 'happy') +
    (o2 ? '<g stroke="' + I + '" stroke-width="2" fill="#DDF1FB"><circle cx="-33" cy="17" r="6"/><circle cx="-25" cy="22" r="6"/><circle cx="25" cy="22" r="6"/><circle cx="33" cy="17" r="6"/><circle cx="29" cy="-21" r="6"/><circle cx="36" cy="-15" r="6"/></g>' : '') + '</g>';
}
function white(x, y, s, m) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' + P('M-6-40c12-6 20 4 28 6s18 8 16 20 6 16-2 28-14 10-20 20-18 8-28 2-20-2-26-14-2-18-4-30 6-14 12-20 14-8 24-12z', '#FFFBEF', 3) + '<path d="M-22 16q10 16 22 6t24 0" fill="none" stroke="#B79AEA" stroke-width="11" stroke-linecap="round"/>' + face(0, -10, .95, m || 'happy') + '</g>'; }
function plat(x, y, s) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" stroke="' + I + '" stroke-width="2.6" stroke-linejoin="round" fill="#FBD34D"><path d="M-26-10l10-10 6 8 12-4-2 12 8 8-13 4-5 11-9-9-13 1 6-10z"/><path d="M8 6l9-9 6 8 11-4-2 12 7 8-12 3-5 10-8-8-12 1 5-10z"/><path d="M4-30l8-7 5 7 9-2-2 9 5 7-10 2-4 8-7-7-9 0 4-8z"/></g>'; }
function mol(k, x, y, s) { // small molecules, always the same look
  var c = {o2: '<circle cx="-8" r="11" fill="#DDF1FB"/><circle cx="8" r="11" fill="#DDF1FB"/>', co2: '<circle cx="-15" r="10" fill="#DDF1FB"/><circle cx="15" r="10" fill="#DDF1FB"/><circle r="12" fill="#7C8790"/>', glu: '<path d="M-16 0l8-14H8l8 14-8 14H-8z" fill="#FBD34D"/>', water: '<path d="M0-15c8 10 12 15 12 20a12 11 0 0 1-24 0c0-5 4-10 12-20z" fill="#8CC4F0"/>', starch: [-48, -24, 0, 24, 48].map(function (d, i) { return '<path transform="translate(' + d + ' ' + (i % 2 ? 9 : -3) + ')" d="M-14 0l7-12H7l7 12-7 12H-7z" fill="#F6AC80"/>'; }).join('')}[k];
  return '<g transform="translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')" stroke="' + I + '" stroke-width="2.6" stroke-linejoin="round">' + c + '</g>';
}
function trio(k) { return k === 'starch' ? mol(k, 0, 0, 1) : mol(k, -24, 7, .95) + mol(k, 22, 10, .95) + mol(k, 0, -16, .95); }
var CH = {RA: 'M196 207C184 216 184 238 192 247L252 246L252 224C242 208 214 200 196 207z', RV: 'M194 260L256 257L264 326C230 318 204 296 194 260z', LA: 'M348 206C360 215 360 238 352 247L290 246L290 224C300 208 330 199 348 206z', LV: 'M288 258L338 260C336 288 318 308 294 318z'};
function heart(hole) {
  return P('M194 194C176 202 174 226 179 252C186 296 224 336 286 354C334 346 370 304 368 250C367 214 354 194 332 192C304 190 292 204 271 204C250 204 224 186 194 194z', '#EC8F86', 4) + ['RA', 'RV', 'LA', 'LV'].map(function (k) { return '<g data-ch="' + k + '">' + P(CH[k], k[0] === 'R' ? '#B5475C' : '#FF8274', 3) + '</g>'; }).join('') +
    '<g fill="#FFF6D2" stroke="' + I + '" stroke-width="2.4" stroke-linejoin="round"><path d="M200 249l22 2-6 13zM248 248l-22 3 6 13zM296 248l20 3-5 13zM344 249l-22 2 5 13z"/></g>' + (hole ? '<path d="M258 284L292 280L292 296L259 300z" fill="#E0657A"/><path d="M260 284L291 280M261 300L292 296" stroke="' + I + '" stroke-width="3" fill="none"/>' : '');
}
function muscle(x, y, r, s) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + r + ') scale(' + (s || 1) + ')">' + P('M0-52C22-44 30-22 30 0S22 44 0 52C-22 44-30 22-30 0S-22-44 0-52z', '#F08A7E', 3.4) + '<path d="M-14-32q-10 32 0 64M14-32q10 32 0 64M0-40v18M0 24v16" fill="none" stroke="#B5473F" stroke-width="3" stroke-linecap="round"/></g>'; }
var LU = ['M150 150C96 154 58 214 54 282C52 318 66 330 92 322C122 312 164 316 170 290C176 260 172 190 168 168C166 154 160 149 150 150z', 'M390 150C444 154 480 214 484 282C486 318 472 330 446 322C424 314 392 322 386 304C382 292 392 286 390 270C386 250 372 200 374 168C376 154 380 149 390 150z'];
function lungArt() {
  var b = function (p) { return p.map(function (c) { return '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + c[2] + '"/>'; }).join(''); };
  return P(LU[0], '#F9C3D6', 4) + P(LU[1], '#F9C3D6', 4) +
    '<path d="M62 262Q110 236 171 252M84 190Q120 214 170 206M478 262Q430 236 388 262" fill="none" stroke="#D981A3" stroke-width="3.4" stroke-linecap="round"/><g fill="#FDE3EC" stroke="#D981A3" stroke-width="2.4">' + b([[88, 296, 10], [104, 304, 8], [76, 282, 8], [96, 282, 8], [126, 176, 8], [138, 186, 9], [122, 192, 8], [450, 298, 10], [434, 304, 8], [462, 284, 8], [444, 282, 8], [412, 178, 8], [424, 188, 8]]) + '</g>';
}
function mapArt(lv) {
  var s = '', coil = 'M210 416H298Q320 416 320 430T298 444H222Q202 444 202 458T222 472H296Q314 472 314 484T298 496H238';
  s += P('M206 74C202 28 226 4 268 4S336 28 330 74C328 100 316 116 304 122L306 136C340 146 440 138 478 158C518 178 532 240 532 330L530 460C530 480 484 480 484 460L480 344C478 320 470 300 468 280L456 430C456 470 470 540 466 660H290L272 600L254 660H74C70 540 86 470 86 430L72 280C70 300 62 320 60 344L56 460C56 480 10 480 10 460L8 330C8 240 22 178 62 158C100 138 200 146 234 136L236 122C222 116 208 100 206 74z', '#E9DFFC', 4.5);
  s += '<g fill="none" stroke="#CDBCF0" stroke-width="5" stroke-linecap="round"><path d="M82 160Q70 220 72 278M458 160Q470 220 468 278M150 520Q200 540 270 540T392 520"/></g>';
  s += '<g fill="none"><path d="M270 118V168L214 190M270 168L330 188" stroke="' + I + '" stroke-width="20" stroke-linecap="round"/><path d="M270 118V168L214 190M270 168L330 188" stroke="#fff" stroke-width="14" stroke-linecap="round"/><path d="M270 118V168" stroke="#B9D8EC" stroke-width="14" stroke-dasharray="4 6"/></g>' + lungArt();
  s += P('M214 60C208 36 228 18 248 20C262 10 288 12 296 24C316 26 328 46 320 64C322 82 306 92 292 88C280 98 258 98 248 90C230 94 214 80 214 60z', '#F9B4C8', 3.6) + '<path d="M268 18Q262 34 270 46M232 42q14-8 24 2M300 40q-12-4-20 6M226 70q12-8 22 2M310 68q-10-8-20 0M252 82q6-8 14-4" fill="none" stroke="#C7608A" stroke-width="3" stroke-linecap="round"/>';
  s += muscle(500, 322, 4, .84) + muscle(38, 322, -4, .84) + muscle(398, 552, -6, 1) + muscle(142, 552, 6, 1);
  /* vessels behind the heart */
  s += tube('M262 198C230 176 190 178 150 214', DK, 11) + tube('M146 262L190 250', BR, 10) + tube('M344 480C330 506 190 506 146 540', BR, 9) + tube(ARCH.replace(UP, 'M284 210L284 192') + 'V478C344 508 380 512 392 540', BR, 15) + tube('M300 148C298 125 292 104 284 84', BR, 9) + tube('M332 150C392 126 468 138 484 190C492 226 494 254 495 284', BR, 9);
  s += tube('M172 440V300C172 276 180 262 194 246', DK, 17) + tube('M158 560C164 536 172 520 172 440M388 566C352 524 262 520 206 512C184 508 172 490 172 440', DK, 12) + tube('M344 372C340 384 300 382 196 388', BR, 8) + tube('M344 404C344 424 336 430 314 434', BR, 9);
  s += '<g class="br-heart">' + heart() + '</g>';
  s += tube('M506 284C518 236 512 176 482 142C440 108 330 112 244 130', DK, 10) + tube('M242 90C244 126 238 134 226 142C208 154 206 172 208 208', DK, 14) + tube('M244 262C244 236 250 218 260 206C272 186 304 180 340 186C366 190 384 200 402 214', DK, 14) + tube('M396 262C380 264 366 256 346 240', BR, 12);
  /* belly */
  s += tube('M166 382L172 348', DK, 9) + P('M72 392C74 366 108 356 150 360C186 362 214 372 210 388C204 404 166 408 146 424C120 444 72 436 72 392z', '#C97F5E', 3.8) + '<path d="M150 361q-10 26-2 60" fill="none" stroke="#8C4A30" stroke-width="3"/>';
  s += '<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="' + coil + '" stroke="' + I + '" stroke-width="22"/><path d="' + coil + '" stroke="#FBC98F" stroke-width="15"/><path d="' + coil + '" stroke="#E39A54" stroke-width="2.5" stroke-dasharray="3 9"/></g>' + tube('M212 428C198 420 192 414 186 408', DK, 10);
  return s;
}
/* close-up, 600 by 310: the wall tells you which vessel you are in */
function wallRow(y, w, c) { for (var s = '', x = -20, i = 0; x < 620; x += 78, i++) s += '<rect x="' + x + '" y="' + y + '" width="76" height="' + w + '" rx="6" fill="' + c + '" stroke="' + I + '" stroke-width="2.4"/><ellipse cx="' + (x + 38) + '" cy="' + (y + w / 2) + '" rx="9" ry="' + Math.min(4.4, w / 3) + '" fill="#8E5BC4"/>'; return s; }
function closeup(kind, bright, org) {
  var lum = bright ? '#FFC9BF' : '#D9929F', s = '', half = {artery: 62, vein: 88, thin: 88, cap: 52, room: 104}[kind], w = {artery: 50, vein: 15, thin: 15, cap: 13, room: 60}[kind], y0 = 165 - half, y1 = 165 + half;
  if (kind === 'cap') {
    s += '<rect width="600" height="310" fill="' + (org === 'lungs' ? '#D5EDFB' : org === 'gut' ? '#FFF0C2' : '#FDE3DC') + '"/>';
    if (org === 'lungs') s += '<path d="M-20 100V40Q60-30 150 30T330 26T500 24T640 60V100z" fill="#EEF8FE" stroke="' + I + '" stroke-width="3"/>' + wallRow(y0 - 28, 13, '#F9C3D6') + '<rect y="' + (y1 + 13) + '" width="600" height="90" fill="#F9C3D6"/>';
    else if (org === 'gut') { for (var i = 0; i < 9; i++) s += '<rect x="' + (i * 72 - 20) + '" y="62" width="70" height="38" rx="9" fill="#FBC98F" stroke="' + I + '" stroke-width="2.6"/><ellipse cx="' + (i * 72 + 15) + '" cy="84" rx="9" ry="6" fill="#8E5BC4"/><path d="M' + (i * 72 - 12) + ' 62v-9M' + (i * 72) + ' 62v-9M' + (i * 72 + 12) + ' 62v-9M' + (i * 72 + 24) + ' 62v-9M' + (i * 72 + 36) + ' 62v-9" stroke="' + I + '" stroke-width="2.4"/>'; s += '<rect y="' + (y1 + 13) + '" width="600" height="90" fill="#FBC98F"/>'; }
    else { var c = {brain: '#F9B4C8', liver: '#DDA07F'}[org] || '#F4A398'; for (i = 0; i < 5; i++) s += '<g stroke="' + I + '" stroke-width="3"><rect x="' + (i * 136 - 34) + '" y="-20" width="128" height="112" rx="26" fill="' + c + '"/><circle cx="' + (i * 136 + 62) + '" cy="20" r="14" fill="#B79AEA"/><rect x="' + (i * 136 - 90) + '" y="' + (y1 + 20) + '" width="128" height="100" rx="26" fill="' + c + '"/></g>'; }
    return s + '<rect y="' + y0 + '" width="600" height="' + 2 * half + '" fill="' + lum + '"/>' + wallRow(y0 - 13, 13, '#FFE1DA') + wallRow(y1, 13, '#FFE1DA');
  }
  if (kind === 'room') return '<rect width="600" height="310" fill="#EC8F86"/><path d="M0 70Q150 20 300 34T600 60M0 262Q180 306 300 292T600 270" stroke="#C9584F" stroke-width="7" fill="none"/>' + P('M60 165C60 70 180 52 300 52S540 90 540 165 420 282 300 282 60 260 60 165z', lum, 4) + '<g fill="#FFF6D2" stroke="' + I + '" stroke-width="3" stroke-linejoin="round"><path d="M600 96L520 112Q500 130 506 152Q540 132 600 132zM600 236L520 220Q500 204 506 182Q540 200 600 200z"/></g>';
  s += '<rect width="600" height="310" fill="#E9DFFC"/><rect y="' + y0 + '" width="600" height="' + 2 * half + '" fill="' + lum + '"/>';
  [y0 - w, y1].forEach(function (y) { s += '<rect x="-10" y="' + y + '" width="620" height="' + w + '" fill="' + (kind === 'artery' ? '#F2A08F' : '#F7C6BB') + '" stroke="' + I + '" stroke-width="3.4"/>'; if (kind === 'artery') { for (var x = 0, q = ''; x < 600; x += 40) q += 'M' + x + ' ' + (y + 17) + 'q20-10 40 0M' + (x - 20) + ' ' + (y + 33) + 'q20-10 40 0'; s += '<path d="' + q + '" stroke="#C9584F" stroke-width="3.4" fill="none"/>'; } });
  if (kind === 'vein') s += '<g fill="#FFF6D2" stroke="' + I + '" stroke-width="3" stroke-linejoin="round"><path d="M478 ' + y0 + 'Q500 ' + (y0 + 44) + ' 552 ' + (y0 + 60) + 'Q520 ' + (y0 + 26) + ' 520 ' + y0 + 'zM478 ' + y1 + 'Q500 ' + (y1 - 44) + ' 552 ' + (y1 - 60) + 'Q520 ' + (y1 - 26) + ' 520 ' + y1 + 'z"/></g>';
  return s;
}
/* which clues fit which vessel ("where am I?") */
var VES = [
  {id: 'ao', n: 'aorta', at: [344, 330], k: 'artery', b: 1, d: ['bright red', '2 mm', '100 mmHg', 'away from the heart'], c: 'Thick wall and away from the heart: an artery. Bright red: full of oxygen, on its way to the body.'},
  {id: 'vl', n: 'vein from the leg', at: [177, 486], k: 'vein', b: 0, d: ['dark red', '0.5 mm', '10 mmHg', 'back to the heart'], c: 'Thin wall and back to the heart: a vein. Dark red: it gave its oxygen to the leg. Valves stop it falling back down.'},
  {id: 'pa', n: 'pulmonary artery', at: [352, 188], k: 'artery', b: 0, d: ['dark red', '1 mm', '15 mmHg', 'away from the heart'], c: 'It leaves the heart, so it is an artery. Its blood is dark red because it has not reached the lungs yet.'},
  {id: 'pv', n: 'pulmonary vein', at: [382, 262], k: 'thin', b: 1, d: ['bright red', '0.5 mm', '8 mmHg', 'back to the heart'], c: 'Thin wall and back to the heart: a vein. Bright red: it comes from the lungs, so it is full of oxygen.'},
  {id: 'ca', n: 'capillaries in the arm', at: [500, 322], k: 'cap', b: 1, d: ['turning darker', '0.001 mm', '25 mmHg', 'between the cells'], c: 'A wall one cell thick is a capillary. Here oxygen and glucose can cross to the cells.'}];

function start(g) {
  var lv = g.level, wide = g.wide, bz = lv === 'bronze', S = wide ? 1 : .68, ox = wide ? 16 : 26, FS = wide ? 20 : 22, RND = 8, n = 0, bad = [], busy = true, slips = 0, seen = {}, st = {pos: bz ? 'R' : 'RA', o2: false, glu: false, co2: true}, need = [], plan = null, tap = null, pickCb = null, act = null, R = null, miss = 0, xt = null, ves = null, tint = 0, spin = 0, trail = [];
  var sv = g.svg('<g><path d="M-700-600H1900V1300H-700z" fill="#BDE5E1"/><g fill="#A9DAD5"><circle cx="-60" cy="120" r="120"/><circle cx="600" cy="560" r="170"/><circle cx="1180" cy="60" r="130"/><circle cx="1240" cy="540" r="90"/><circle cx="160" cy="620" r="90"/></g><g fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"><path d="M572 40q14-12 28 0t28 0M1100 590q14-12 28 0t28 0M-90 420q14-12 28 0t28 0"/></g></g><g class="map" transform="translate(' + ox + ' 0) scale(' + S + ')">' + mapArt(lv) + '<g class="faces" pointer-events="none"></g><g class="stops"></g><g class="over" pointer-events="none"></g><g class="tok" pointer-events="none"></g><path class="run" fill="none" stroke="none"/></g>');
  var $ = function (q) { return sv.querySelector(q); }, stops = $('.stops'), faces = $('.faces'), over = $('.over'), tok = $('.tok'), run = $('.run');
  var card = wide ? g.div('br-card', '', 584, 10, 604, 92) : g.div('br-card', '', 4, 4, 150, 90);
  var cam = g.div('br-cam', '<svg viewBox="0 0 600 310"><g class="bg"></g><g class="fl" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".55"></g><g class="crew"></g><g class="tk"></g></svg><b class="br-name"></b>', wide ? 584 : 8, wide ? 114 : 422, wide ? 604 : 404, wide ? 312 : 209), c$ = function (q) { return cam.querySelector(q); };
  var ctl = g.div('br-ctl', '', wide ? 584 : 8, wide ? 436 : 422, wide ? 604 : 404, wide ? 160 : 209), go = wide ? null : g.div('br-go', '', 262, 4, 154, 90);

  /* the map: every stop can be tapped */
  function stopArt() {
    var f = wide ? 19 : 23, lab = {lungs: [112, 344], brain: [390, 50], arm: [488, 402], liver: [104, 452], gut: [258, 522], leg: [430, 624]}, sh = {lungs: '<path d="' + LU[0] + LU[1] + '"/>', brain: '<circle cx="268" cy="54" r="56"/>', arm: '<circle cx="500" cy="322" r="46"/>', liver: '<ellipse cx="140" cy="396" rx="74" ry="42"/>', gut: '<ellipse cx="260" cy="456" rx="70" ry="46"/>', leg: '<ellipse cx="398" cy="552" rx="46" ry="56"/>', R: '<path d="' + CH.RA + '"/><path d="' + CH.RV + '"/>', L: '<path d="' + CH.LA + '"/><path d="' + CH.LV + '"/>'};
    ['RA', 'RV', 'LA', 'LV'].forEach(function (k) { sh[k] = '<path d="' + CH[k] + '"/>'; });
    lab.leg = [398, wide ? 586 : 588]; lab.brain = [wide ? 388 : 268, wide ? 44 : 104];
    var h = wide ? 15.5 : 19, two = function (x, y, a, b) { return '<g class="hl">' + txt(x, y, h, a, 0, '#fff') + txt(x, y + h, h, b, 0, '#fff') + '</g>'; };
    var list = (bz ? ['R', 'L'] : ['RA', 'RV', 'LA', 'LV']).concat(['lungs'], ORG);
    stops.innerHTML = '<g class="br-side">' + (wide ? txt(66, 60, 19, 'the body\'s') + txt(66, 82, 19, 'right side') + txt(492, 60, 19, 'the body\'s') + txt(492, 82, 19, 'left side') : txt(34, 512, 21, 'body\'s') + txt(34, 535, 21, 'right') + txt(508, 512, 21, 'body\'s') + txt(508, 535, 21, 'left')) + '</g>' + list.map(function (k) {
      return '<g class="br-stop" data-s="' + k + '" role="button" tabindex="0" aria-label="' + NAME[k] + '"><g class="hit">' + sh[k] + '</g>' + (lab[k] ? pill(lab[k][0], lab[k][1], k === 'leg' ? 'leg' : k === 'arm' ? 'arm' : NAME[k], f) : k === 'R' ? two(230, 274, 'right', 'side') : k === 'L' ? two(313, 274, 'left', 'side') : k === 'RA' ? two(220, 226, 'right', 'atrium') : k === 'RV' ? two(229, 281, 'right', 'ventr.') : k === 'LA' ? two(322, 226, 'left', 'atrium') : two(313, 279, 'left', 'ventr.')) + '</g>';
    }).join('');
  }
  function mood() { faces.innerHTML = ORG.concat(['lungs']).map(function (k) { var p = {brain: [268, 56, 1], arm: [500, 316, .8], liver: [112, 392, .85], gut: [262, 440, .9], leg: [398, 546, 1], lungs: [126, 226, .9]}[k], q = need.filter(function (x) { return x.at === k; })[0]; return face(p[0], p[1], p[2], q ? q.done ? 'glad' : 'sad' : 'happy'); }).join('') + face(430, 226, .9, 'happy'); }
  function glow(k, cls) { stops.querySelectorAll('.br-stop').forEach(function (e) { e.classList.toggle(cls || 'glow', e.dataset.s === k); }); }
  function token(x, y) {
    if (x != null) { tok._x = x; tok._y = y; }
    tok.setAttribute('transform', 'translate(' + tok._x + ' ' + tok._y + ')');
    var k = (st.o2 ? 1 : 0) + (st.glu ? 2 : 0) + (st.co2 ? 4 : 0) + 1; if (tok._k !== k) { tok._k = k; tok.innerHTML = '<g transform="scale(.84)"><circle r="31" fill="#FFF6D2" stroke="' + I + '" stroke-width="4"/>' + red(-6, -7, .42, st.o2) + red(9, 8, .42, st.o2, 'glad') + (st.glu ? mol('glu', 17, -16, .62) : '') + (st.co2 ? mol('co2', -15, 17, .5) : '') + '</g>'; }
  }
  function where() { return AT[st.pos]; }

  /* the close-up of the crew */
  function look(kind, org, nm) {
    cam._k = kind; c$('.bg').innerHTML = closeup(kind, st.o2, org); c$('.tk').innerHTML = ''; c$('.br-name').innerHTML = nm || ''; c$('.br-name').hidden = !nm; crew();
    c$('.fl').innerHTML = [0, 1, 2, 3, 4, 5].map(function (i) { return '<path d="M0 0h' + (26 + i % 3 * 14) + '"/>'; }).join('');
  }
  function crew(m) {
    var k = cam._k === 'cap' ? .8 : 1; c$('.crew').innerHTML = '<g>' + red(120, 165, k, st.o2, m, st.o2) + '</g><g>' + red(270, 172, k, st.o2, m || 'glad', st.o2) + '</g><g>' + red(420, 160, k, st.o2, m, st.o2) + '</g>' + (cam._k === 'cap' ? '' : '<g>' + (st.glu ? mol('glu', 200, 196, .8) + mol('glu', 345, 130, .8) : '') + '</g><g>' + (st.co2 ? mol('co2', 195, 130, .7) + mol('co2', 345, 200, .7) : '') + '</g>');
  }
  g.loop(function (dt) {
    spin += dt; tint += dt; var cs = c$('.crew').children, i, fl = c$('.fl').children, sp = cam._k === 'cap' ? 70 : /vein|thin/.test(cam._k) ? 130 : 230;
    if (!g.still) { for (i = 0; i < cs.length; i++) cs[i].setAttribute('transform', 'translate(' + Math.sin(spin * 1.3 + i * 2) * 7 + ' ' + Math.sin(spin * 2.1 + i * 1.7) * 6 + ')'); for (i = 0; i < fl.length; i++) fl[i].setAttribute('transform', 'translate(' + ((spin * sp * (1 + i % 2 * .25) + i * 118) % 720 - 60) + ' ' + (cam._k === 'cap' ? 130 + i * 14 : 116 + i * 20) + ')'); }
  });
  function ride(id, quick) { // move the drop along one piece of the journey
    var q = SEG[id]; run.setAttribute('d', q[0]); var len = run.getTotalLength(), T = Math.max(.55, Math.min(1.5, len / 330)) * (quick ? .62 : 1), t = 0;
    look(q[1], null, q[2]); g.sfx('whoosh');
    if (g.still) { var e = run.getPointAtLength(len); token(e.x, e.y); return g.wait(500); }
    return new Promise(function (res) { var off = g.loop(function (dt) { t += dt / T; var k = Math.min(1, t), z = k < .5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k), p = run.getPointAtLength(len * z); token(p.x, p.y); if (k >= 1) { off(); res(); } }); });
  }
  async function bounce(to, kind) {
    var a = where(), b = AT[to], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, r = Math.min(46, d / 2), ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d, t = 0; g.no();
    over.innerHTML = '<g transform="translate(' + (a[0] + ux * (r + 26)) + ' ' + (a[1] + uy * (r + 26)) + ') rotate(' + Math.atan2(uy, ux) * 57.3 + ')">' + (kind === 'wall' ? '<rect x="-9" y="-38" width="18" height="76" rx="5" fill="#EC8F86" stroke="' + I + '" stroke-width="4"/>' : kind === 'valve' ? '<path d="M8-36Q-8-14-12 0Q-8 14 8 36L12 0z" fill="#FFF6D2" stroke="' + I + '" stroke-width="4" stroke-linejoin="round"/>' : '<circle r="21" fill="#fff" stroke="' + I + '" stroke-width="4"/><path d="M-9-9L9 9M9-9L-9 9" stroke="#C8322B" stroke-width="6" stroke-linecap="round"/>') + '</g>';
    if (g.still) return g.wait(300);
    await new Promise(function (res) { var off = g.loop(function (dt) { t += dt * 2.6; var k = Math.sin(Math.min(1, t) * Math.PI) * r; token(a[0] + ux * k, a[1] + uy * k); if (t >= 1) { off(); res(); } }); });
  }

  /* things to tap in the close-up: {id, art, x, y, label, good, to, why}. Resolves when every good one is tapped. */
  function tapSet(list, say) {
    return new Promise(function (res) {
      g.say(say); ctl.classList.add('off'); c$('.crew').style.opacity = list.crew ? 1 : .001; tap = {list: list, left: list.filter(function (t) { return t.good; }).length, res: res};
      c$('.tk').innerHTML = list.map(function (t, i) { var w = t.label.length * FS * .53 + 20; return '<g class="br-tk" data-t="' + i + '" role="button" tabindex="0" aria-label="' + t.label + '" style="transform:translate(' + t.x + 'px,' + t.y + 'px)"><circle r="46" fill="#fff" opacity=".6"/><g>' + t.art + '</g><rect x="' + -w / 2 + '" y="' + (t.up ? -72 : 40) + '" width="' + w + '" height="' + FS * 1.45 + '" rx="13" fill="#fff" stroke="' + I + '" stroke-width="2.4"/>' + txt(0, (t.up ? -72 : 40) + FS * 1.06, FS, t.label) + '</g>'; }).join('');
    });
  }
  async function tapIt(i) {
    var z = tap, t = z && z.list[i]; if (!t || t.done || z.hold || g.paused) return; var e = c$('[data-t="' + i + '"]');
    if (!t.good) { slips++; z.hold = true; e.classList.add('no'); g.no(); await g.feedback({ok: false, title: t.t || 'That stays where it is.', why: t.why, next: 'Try again'}); e.classList.remove('no'); z.hold = false; return; }
    t.done = true; z.left--; g.sfx('pop'); e.classList.add('gone'); if (t.to) e.style.transform = 'translate(' + t.to[0] + 'px,' + t.to[1] + 'px)';
    if (t.act) t.act(); if (!z.left) { tap = null; await g.wait(g.still ? 400 : 900); c$('.crew').style.opacity = 1; ctl.classList.remove('off'); z.res(); }
  }
  /* what crosses at a stop. The player does it the first two times at each kind of stop, then it runs by itself. */
  async function swap(at) {
    var kind = at === 'lungs' ? 'lungs' : at === 'gut' ? 'gut' : 'org', teach = !plan && (seen[kind] = (seen[kind] || 0) + 1) <= 2; look('cap', at, kind === 'lungs' ? 'an air sac in the lungs' : kind === 'gut' ? 'the wall of the small intestine' : 'cells in the ' + NAME[at].replace(' muscles', ''));
    var rc = {art: red(0, 0, .85, st.o2), label: 'red blood cell', x: wide ? 92 : 104, y: 160, t: 'The red cell is too big.', why: 'Red blood cells stay inside the vessel. Only small molecules can cross the thin wall.'};
    if (kind === 'lungs') { if (teach) await tapSet([{art: trio('o2'), label: 'oxygen', x: 250, y: 46, up: 0, good: 1, to: [250, 170]}, rc, {art: trio('glu'), label: 'glucose', x: 356, up: !wide, y: 160, t: 'Glucose is not a gas.', why: 'The lungs swap gases only. Glucose stays in the blood until a cell takes it.'}, {art: trio('co2'), label: 'carbon dioxide', x: 505, y: 160, good: 1, to: [470, 30]}], 'An air sac. Tap the two gases that cross here.'); st.o2 = true; st.co2 = false; }
    else if (kind === 'gut') { if (teach) await tapSet([{art: trio('glu'), label: 'glucose', x: 210, y: 44, good: 1, to: [240, 170]}, {art: trio('starch'), label: 'starch', x: 450, y: 44, t: 'Starch is too big.', why: 'Starch is a long chain. Digestion breaks it into glucose, and glucose is small enough to cross.'}, rc], 'The small intestine. Tap what enters the blood.'); st.glu = true; st.o2 = false; st.co2 = true; }
    else {
      if (teach && st.o2) { var l = [{art: trio('o2'), label: 'oxygen', x: 238, up: !wide, y: 160, good: 1, to: [230, 40]}, rc, {art: trio('co2'), label: 'carbon dioxide', x: 505, y: 40, good: 1, to: [505, 170]}]; if (st.glu) l.push({art: trio('glu'), label: 'glucose', x: 365, y: 160, good: 1, to: [370, 40]}); await tapSet(l, 'Tap everything that crosses the wall here.'); }
      st.o2 = false; st.co2 = true;
    }
    c$('.tk').innerHTML = ''; token(); look('cap', at, c$('.br-name').innerHTML); if (!teach) { await dots(kind); }
  }
  async function dots(kind) { // the same exchange, shown
    var a = kind === 'lungs' ? [['o2', 210, 30, 165], ['co2', 380, 165, 30]] : kind === 'gut' ? [['glu', 210, 30, 165], ['glu', 380, 30, 165]] : [['o2', 210, 165, 40], ['co2', 380, 40, 165]];
    c$('.tk').innerHTML = a.map(function (z) { return '<g class="br-mv" style="transform:translate(' + z[1] + 'px,' + z[2] + 'px)">' + trio(z[0]) + '</g>'; }).join(''); await g.wait(80); c$('.tk').querySelectorAll('.br-mv').forEach(function (e, i) { e.style.transform = 'translate(' + a[i][1] + 'px,' + a[i][3] + 'px)'; }); await g.wait(plan ? 560 : 800); c$('.tk').innerHTML = '';
  }

  /* one step to the next stop. Returns false if the crew did not get there. */
  async function step(to) {
    over.innerHTML = ''; glow(null);
    if (to === st.pos) { g.say('The blood is here already. Tap the next stop.'); g.sfx('bump'); return true; }
    var h = hop(lv, st.pos, to);
    if (!h) { slips++; miss++; var y = whyNot(st.pos, to); await bounce(to, y[2]); await g.feedback({ok: false, title: y[0], why: y[1], next: 'Try again'}); over.innerHTML = ''; token.apply(null, where()); if (miss > 1) glow(best()); return false; }
    for (var i = 0; i < h.length; i++) await ride(h[i], !!plan);
    var from = st.pos; st.pos = to; miss = 0; token.apply(null, where()); return arrive(to, from);
  }
  function open_() { return need.filter(function (q) { return !q.done; }); }
  function best() { // the next good stop from here, for the open order
    var p = st.pos, o = open_(), a = o.filter(function (q) { return q.what === 'glu'; })[0];
    if (o[0] && o[0].what === 'co2' && o[0].got) return {R: 'lungs', RA: 'RV', RV: 'lungs'}[p] || (p === 'gut' && !bz ? 'liver' : bz ? 'R' : 'RA');
    var end = a && !st.glu ? 'gut' : (o[0] || {at: 'leg'}).at; if (p === 'L' || p === 'LV') return end; if (p === 'gut') return bz ? 'R' : 'liver'; return {R: 'lungs', RA: 'RV', RV: 'lungs', LA: 'LV', lungs: bz ? 'L' : 'LA'}[p] || (bz ? 'R' : 'RA');
  }
  async function arrive(to, from) {
    var res = await reach(to, from); trail.push([to, st.o2]); road(); return res;
  }
  async function reach(to, from) {
    if (to === 'lungs') { var c = need.filter(function (q) { return q.what === 'co2' && q.got && !q.done; })[0]; await swap('lungs'); if (c) { c.done = true; } board(); return true; }
    if (ORG.indexOf(to) < 0) return true;
    var q = open_().filter(function (x) { return x.at === to && !x.got; })[0], had = {o2: st.o2, glu: st.glu};
    if (to === 'liver' && from === 'gut') { look('cap', 'liver', 'the liver stores some glucose'); await g.wait(plan ? 450 : 900); return true; }
    if (q && (q.what === 'germ' || q.what === 'cut')) { await help(q); q.done = true; st.o2 = false; st.co2 = true; token(); board(); return true; }
    var gutOk = to === 'gut' && !had.glu && open_().some(function (x) { return x.what === 'glu'; }); await swap(to);
    if (q && q.what === 'co2') { q.got = true; board(); return true; }
    if (q && q.what === 'glu' && !had.glu) { slips++; await g.feedback({ok: false, title: 'The ' + NAME[to] + ' still ' + (/muscles/.test(NAME[to]) ? 'need' : 'needs') + ' glucose.', why: 'Oxygen came, but no glucose. Food is digested first. In which organ does glucose enter the blood?', next: 'Go round again'}); return false; }
    if (q) { q.done = true; if (q.what === 'glu') st.glu = false; token(); board(); return true; }
    if (gutOk) { board(); return true; }
    slips++; await g.feedback({ok: false, title: 'The ' + NAME[to] + ' took the oxygen.', why: 'That is true for every organ, but the order was for another place. From here, the only way is back round through the heart.', next: 'Go round again'}); return false;
  }
  async function help(q) {
    var germ = q.what === 'germ', bug = function (x, y, s) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' + '<path d="M0-26V26M-26 0H26M-18-18L18 18M18-18L-18 18" stroke="' + I + '" stroke-width="5" stroke-linecap="round"/><circle r="18" fill="#8FCB6B" stroke="' + I + '" stroke-width="3"/>' + face(0, -3, .6, 'happy') + '</g>'; };
    look('cap', q.at, germ ? 'germs have got in' : 'the vessel is cut'); var x = c$('.bg'); x.innerHTML += germ ? '<g class="br-bugs">' + bug(180, 40, 1) + bug(330, 44, 1.1) + bug(470, 38, .9) + '</g>' : '<g class="br-cut"><path d="M250 60L276 122H356L386 60z" fill="#D8505E" stroke="' + I + '" stroke-width="4" stroke-linejoin="round"/><path d="M270 70q12 20 22 0t22 0 22 0" stroke="#FFB3A8" stroke-width="5" fill="none"/></g>';
    var T = [{art: red(0, 0, .85, st.o2), label: 'red blood cell', t: germ ? 'The germs are still there.' : 'It is still bleeding.', why: 'Red blood cells carry oxygen. Which part of the blood ' + (germ ? 'fights germs?' : 'can plug a hole?')}, {art: white(0, 0, .85), label: 'white blood cell', good: germ, to: [330, 60], t: 'It is still bleeding.', why: 'White blood cells fight germs. They cannot plug the cut. Look for the tiny pieces that stick together.', act: function () { var b = c$('.br-bugs'); if (b) { b.style.transition = 'opacity .7s'; b.style.opacity = 0; } }}, {art: plat(0, 0, 1.1), label: 'platelets', good: !germ, to: [318, 92], t: 'The germs are still there.', why: 'Platelets make a clot to close a cut. Which part of the blood fights germs?'}];
    T = g.rng.shuffle(T); T.forEach(function (t, i) { t.x = 105 + i * 195; t.y = 160; }); await tapSet(T, germ ? 'Germs! Tap the part of the blood that fights them.' : 'A cut! Tap the part of the blood that closes it.'); look('cap', q.at, germ ? 'the germs are gone' : 'a clot closes the cut');
    if (!germ) c$('.bg').innerHTML += '<g>' + plat(290, 98, 1) + plat(334, 98, 1) + '</g>'; await g.wait(500);
  }

  /* the order card and the planned route */
  function board() {
    mood(); if (!need.length) { card.innerHTML = '<p>' + (R && R.text || '') + '</p>'; return; }
    card.innerHTML = '<p>' + (!wide ? R.brief : need.length > 1 ? 'Two orders, one drop of blood.' : R.text) + '</p><div>' + need.map(function (q) { return '<span class="' + (q.done ? 'done' : '') + '"><svg viewBox="-44 -32 88 64">' + ({o2: trio('o2'), glu: trio('glu'), co2: trio('co2'), germ: white(0, 0, .66), cut: plat(0, 2, .9)})[q.what] + '</svg>' + (need.length > 1 || wide ? '<b>' + (q.what === 'co2' ? 'out of the body' : 'to the ' + SHORT[q.at]) + '</b>' : '') + (q.done ? '<i>✓</i>' : '') + '</span>'; }).join('') + '</div>';
  }
  function strip() {
    var h = '<div class="br-plan"><b class="here">' + SHORT[st.pos] + '</b>' + plan.map(function (k, i) { return '<b><i>' + (i + 1) + '</i>' + SHORT[k] + '</b>'; }).join('') + (plan.length ? '' : '<em>Tap the stops on the body, in order.</em>') + '</div>', b = '<button type="button" class="llg-key" data-a="undo"' + (plan.length ? '' : ' disabled') + '>Undo</button><button type="button" class="llg-key llg-key--main" data-a="go"' + (plan.length ? '' : ' disabled') + '>Go</button>';
    if (wide) ctl.innerHTML = h + '<div class="br-btn">' + b + '</div>'; else { ctl.innerHTML = h; go.innerHTML = b; }
    var at = {}; plan.forEach(function (k, i) { (at[k] = at[k] || []).push(i + 1); });
    over.innerHTML = Object.keys(at).map(function (k) { var p = AT[k], t = at[k].join(' · '), w = t.length * 11 + 20; return '<g transform="translate(' + (p[0] + (k === 'lungs' ? 14 : 0)) + ' ' + (p[1] - 20) + ')"><rect x="' + -w / 2 + '" y="-17" width="' + w + '" height="32" rx="16" fill="#FBD34D" stroke="' + I + '" stroke-width="3"/>' + txt(0, 7, 21, t) + '</g>'; }).join('');
  }
  function road() { // the trip so far, in the colour of the blood
    if (!wide || plan && !busy) return; ctl.innerHTML = '<div class="br-plan br-road"><b class="' + (trail[0] && trail[0][1] ? 'br' : 'dk') + '">' + trail.map(function (t) { return SHORT[t[0]] + '</b><u>→</u><b class="' + (t[1] ? 'br' : 'dk') + '">'; }).join('') + '…</b></div><p class="br-leg"><i class="br"></i>bright red: a lot of oxygen<i class="dk"></i>dark red: less oxygen</p>';
  }
  function pick(k) {
    if (busy || g.paused || tap) return; if (ves) return;
    if (plan) { if (plan.length < 15) { plan.push(k); g.sfx('pop'); strip(); } else g.say('Press Go now. Then plan the rest.'); return; }
    if (pickCb) { var f = pickCb; pickCb = null; f(k); }
  }
  function mode(m) { cam.hidden = false; ctl.innerHTML = ''; if (go) go.innerHTML = ''; if (!wide) { ctl.hidden = m !== 'plan'; var x = m === 'extra'; cam.style.top = (x ? 104 : 422) + 'px'; ctl.style.top = (x ? 322 : 422) + 'px'; ctl.style.height = (x ? 312 : 209) + 'px'; if (x) ctl.hidden = false; $('.map').style.display = x ? 'none' : ''; card.classList.toggle('full', x); if (m === 'plan') cam.hidden = true; } }

  async function order() {
    need = R.need; board(); token.apply(null, where()); look('cap', ORG.indexOf(st.pos) >= 0 || st.pos === 'lungs' ? st.pos : 'leg'); if (ORG.indexOf(st.pos) < 0 && st.pos !== 'lungs') look('room', null, NAME[st.pos]);
    var first = st.pos; trail = [[first, st.o2]];
    while (open_().length) {
      if (!R.plan) { plan = null; mode('steer'); road(); if (R.guide) glow(best()); g.say(R.guide ? 'Tap the glowing stop. The blood goes there next.' : 'Tap the next stop for the blood.'); busy = false; var k = await new Promise(function (r) { pickCb = r; }); busy = true; await step(k); }
      else { plan = []; mode('plan'); strip(); g.say(trail.length > 1 ? 'The blood is in the ' + NAME[st.pos] + '. Plan the rest.' : wide ? 'Plan the route: tap the stops in order, then Go.' : 'Tap the stops in order, then Go.'); busy = false; await new Promise(function (r) { act = r; }); busy = true; act = null; var list = plan; mode('steer'); road(); over.innerHTML = ''; g.say('There they go!'); for (var i = 0; i < list.length && open_().length; i++) if (!await step(list[i])) break; if (open_().length && i >= list.length) g.sfx('bump'); }
    }
    plan = null; mode('steer'); road(); crew('glad'); g.ok(Math.min(ox + where()[0] * S, wide ? 480 : 330), where()[1] * S, 'Done');
    g.log({ok: !slips, q: R.text + ' Which way does the blood go?', a: way(first), why: R.fact, skill: 'the route'});
    await g.wait(500); await g.feedback({ok: true, title: R.win, why: R.fact, next: n === RND - 1 ? 'Finish' : 'Next order'}); need = []; mood();
  }
  function way(p) { // a good route in words
    var keep = {pos: st.pos, o2: st.o2, glu: st.glu, co2: st.co2}, was = need.map(function (q) { return [q.done, q.got]; }), out = [], i = 0; need.forEach(function (q) { q.done = q.got = false; }); st.pos = p; st.glu = false;
    while (open_().length && i++ < 40) { var k = best(); out.push(k); st.pos = k; if (k === 'gut') st.glu = true; need.forEach(function (q) { if (q.what === 'co2' && q.got && k === 'lungs') q.done = true; if (q.at === k && !q.done) { if (q.what === 'co2') q.got = true; else if (q.what !== 'glu' || st.glu) { q.done = true; } } }); }
    st.pos = keep.pos; st.glu = keep.glu; need.forEach(function (q, j) { q.done = was[j][0]; q.got = was[j][1]; }); return out.map(function (k) { return NAME[k].replace('side of the heart', 'heart').replace(' muscles', ''); }).join(' → ');
  }

  /* ── close-up jobs ── */
  function keys(h) { ctl.innerHTML = '<div class="br-keys">' + h + '</div>'; }
  function press() { busy = false; return new Promise(function (r) { act = function (v) { act = null; busy = true; r(v); }; }); }
  async function closeEnd(title, why, q, a) { g.ok(wide ? 880 : 210, wide ? 220 : 200, 'Yes'); g.log({ok: !slips, q: q, a: a, why: why, skill: R.k}); await g.wait(500); await g.feedback({ok: true, title: title, why: why, next: n === RND - 1 ? 'Finish' : 'Next job'}); ctl.innerHTML = ''; }

  /* 1. build an air sac that works */
  async function sac() {
    R.text = 'Build the lungs so that all 12 oxygen molecules cross.'; board(); mode('extra'); var o = g.rng.pick([[1, 1, 0], [1, 0, 1], [0, 1, 1], [1, 1, 1]]).slice(), OPT = [['Wall', 'one cell thick', 'four cells thick'], ['Shape', 'many small sacs', 'one big sac'], ['Blood', 'keeps moving', 'stands still']];
    function draw(cnt) {
      var th = o[0] ? 58 : 13, y = 178, s = '<rect width="600" height="310" fill="#F9C3D6"/>'; // air sacs above, blood below
      s += o[1] ? P('M280-20V22C160 26 96 60 96 ' + (y - 60) + 'Q96 ' + (y - 2) + ' 160 ' + (y - 2) + 'H440Q504 ' + (y - 2) + ' 504 ' + (y - 60) + 'C504 60 440 26 320 22V-20', '#EEF8FE', 4) : '<path d="M300-20V60M300 30Q200 20 130 70M300 30Q400 20 470 70" fill="none" stroke="' + I + '" stroke-width="30" stroke-linecap="round"/>' + [0, 1].map(function (z) { return '<g ' + (z ? 'fill="#EEF8FE"' : 'fill="' + I + '"') + '>' + [[88, 128], [172, 126], [257, 128], [343, 128], [428, 126], [512, 128], [130, 76], [215, 74], [300, 70], [385, 74], [470, 76], [257, 66], [343, 66], [215, 100], [385, 100]].map(function (c) { return '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + (z ? 45 : 49) + '"/>'; }).join('') + '</g>'; }).join('') + '<path d="M300-20V60M300 30Q200 20 130 70M300 30Q400 20 470 70" fill="none" stroke="#EEF8FE" stroke-width="22" stroke-linecap="round"/><g fill="none" stroke="#9CC3DB" stroke-width="3.4" stroke-linecap="round">' + [130, 215, 300, 385, 470].map(function (x) { return '<path d="M' + x + ' 172V118"/>'; }).join('') + '</g>';
      if (o[0]) for (var i = 0; i < 4; i++) s += wallRow(y + i * 14.5, 13, '#F4A9C0'); else s += wallRow(y, 13, '#FFE1DA');
      s += '<rect y="' + (y + th) + '" width="600" height="' + (290 - y - th) + '" fill="#D9929F"/><rect y="' + (y + th) + '" width="600" height="' + (290 - y - th) + '" fill="none" stroke="' + I + '" stroke-width="3"/>';
      for (i = 0; i < 12; i++) { var q = i < (cnt || 0); s += mol('o2', q ? 50 + i * 45 : 130 + (i % 6) * 66 + (i > 5 ? 20 : 0), q ? 272 : 90 + (i > 5 ? 36 : 0), .72); }
      c$('.bg').innerHTML = s; c$('.crew').innerHTML = [90, 300, 510].map(function (x) { return '<g>' + red(x, (y + th + 290) / 2 - (o[0] ? 0 : 8), o[0] ? .6 : .85, cnt === 12, cnt === 12 ? 'glad' : 'happy') + '</g>'; }).join(''); c$('.tk').innerHTML = cnt == null ? '' : pill(300, 26, cnt + ' of 12 oxygen crossed', FS, '#FBE27D'); c$('.br-name').hidden = true;
    }
    function ui() { keys(OPT.map(function (q, i) { return '<div class="br-opt"><b>' + q[0] + '</b>' + [0, 1].map(function (j) { return '<button type="button" class="llg-key" data-o="' + i + j + '" aria-pressed="' + (o[i] === j) + '">' + q[j + 1] + '</button>'; }).join('') + '</div>'; }).join('') + '<button type="button" class="llg-key llg-key--main" data-a="go">Breathe in</button>'); }
    xt = {right: function () { var i = o.indexOf(1); return i >= 0 ? {o: i + '0'} : {a: 'go'}; }, wrong: function () { return {a: 'go'}; }};
    cam._k = 'x'; c$('.fl').innerHTML = ''; draw();
    for (;;) {
      ui(); g.say('Choose wall, shape and blood. Then breathe in.'); var v = await press(); if (v.o) { o[+v.o[0]] = +v.o[1]; g.sfx('pop'); draw(); continue; }
      var b = o.reduce(function (a, z) { return a + z; }, 0), k = [12, 5, 2, 1][b]; draw(k); g.sfx('whoosh'); await g.wait(500); if (!b) break;
      slips++; g.no(); await g.feedback({ok: false, title: 'Only ' + k + ' crossed.', why: o[0] ? 'A thick wall is a long way for oxygen to travel. How thin can it be?' : o[1] ? 'One big sac has little surface. The same air in many small sacs touches much more wall.' : 'Blood that stands still soon fills up with oxygen. Fresh blood keeps taking more.', next: 'Change it'});
    }
    xt = null; await closeEnd('All 12 crossed.', 'Thin wall, large surface, moving blood: that is how real air sacs (alveoli) work.', 'What makes oxygen cross quickly from an air sac to the blood?', 'A thin wall, a large surface and moving blood');
  }

  /* 2. where am I? read the wall and the colour, then find the vessel on the map */
  async function lost() {
    var gold = lv === 'gold', qs = LOST.splice(0, 2), ok1; if (!wide) $('.map').style.display = '';
    for (var j = 0; j < 2; j++) {
      var v = qs[j]; ok1 = slips; mode('steer'); st.o2 = !!v.b; R.text = 'The crew is lost. Which vessel are they in?'; R.brief = 'Which vessel are they in?'; need = []; board(); tok.style.display = 'none'; look(v.k, 'arm'); c$('.br-name').hidden = false; c$('.br-name').textContent = 'where is this?';
      var row = [['Blood', v.d[0]], ['Wall', v.d[1]], ['Pressure', v.d[2]], ['Flows', v.d[3]]]; if (gold) c$('.tk').innerHTML = '<rect x="40" y="20" width="520" height="270" rx="22" fill="#fff" stroke="' + I + '" stroke-width="4"/>' + row.map(function (r, i) { return '<path d="M60 ' + (84 + i * 64) + 'H540" stroke="#D9CDB4" stroke-width="' + (i < 3 ? 2.5 : 0) + '"/>' + txt(70, 64 + i * 64, 28, r[0], 'start', '#5C6366') + txt(530, 64 + i * 64, 30, r[1], 'end'); }).join(''); if (gold) c$('.br-name').hidden = true;
      ves = v; pins(); g.say(gold ? 'Read the data. Tap the right letter on the body.' : 'Look at the wall and the colour. Tap the right letter.'); if (wide) keys(VES.map(function (z, i) { return '<button type="button" class="llg-key" data-v="' + z.id + '"><i>' + 'ABCDE'[i] + '</i>' + z.n + '</button>'; }).join(''));
      for (;;) {
        var a = await press(), z = VES.filter(function (x) { return x.id === a.v; })[0]; if (!z) continue; if (z === v) break; slips++; g.no();
        await g.feedback({ok: false, title: 'Not the ' + z.n + '.', why: v.k === 'cap' ? 'This wall is one cell thick. Where do substances cross to the cells?' : z.k === 'cap' ? 'A capillary has a wall only one cell thick. This wall is much thicker.' : (z.k === 'artery') !== (v.k === 'artery') ? (v.k === 'artery' ? (gold ? 'This blood flows away from the heart.' : 'This wall is thick, for blood pushed out by the heart.') + ' So it is an artery.' : (gold ? 'This blood flows back to the heart.' : 'This wall is thin, because the pressure is low.') + ' So it is a vein.') : (v.b ? 'The type is right. But bright red blood has been to the lungs already.' : 'The type is right. But dark red blood has not been to the lungs yet.'), next: 'Try again'});
      }
      ves = null; over.innerHTML = ''; g.ok(Math.max(130, Math.min(wide ? 460 : 300, ox + v.at[0] * S)), v.at[1] * S, v.n); g.log({ok: slips === ok1, q: gold ? 'Blood ' + v.d[0] + ', wall ' + v.d[1] + ', pressure ' + v.d[2] + ', flows ' + v.d[3] + '. Which vessel?' : 'A vessel with ' + {artery: 'a thick wall', vein: 'a thin wall and valves', thin: 'a thin wall', cap: 'a wall one cell thick'}[v.k] + ' and ' + (v.b ? 'bright' : 'dark') + ' red blood. Which one?', a: 'The ' + v.n, why: v.c, skill: 'vessels'});
      await g.wait(400); await g.feedback({ok: true, title: 'Found: the ' + v.n + '.', why: v.c, next: j ? (n === RND - 1 ? 'Finish' : 'Next job') : 'One more'}); ctl.innerHTML = '';
    }
    tok.style.display = ''; st.o2 = false; st.co2 = true; if (st.pos === 'lungs' || 'LA LV L'.indexOf(st.pos) >= 0) { st.o2 = true; st.co2 = false; } token();
  }
  function pins() { over.innerHTML = VES.map(function (v, i) { return '<g class="br-pin" pointer-events="all" data-v="' + v.id + '" role="button" tabindex="0" aria-label="' + v.n + '" transform="translate(' + v.at[0] + ' ' + v.at[1] + ')"><circle r="34" fill="transparent"/><circle r="' + (wide ? 21 : 27) + '" fill="#FBD34D" stroke="' + I + '" stroke-width="4"/>' + txt(0, wide ? 9 : 10, wide ? 25 : 31, 'ABCDE'[i]) + '</g>'; }).join(''); }

  /* 3. the pump: beats × volume per beat */
  async function pump() {
    var r = g.rng, ask = R.v, vol, rate, val, lo, hi, stp;
    if (ask) { rate = r.pick([50, 60, 80, 120, 150]); vol = r.pick([70, 80, 90, 100, 110]); while (rate * vol % 500 || rate * vol < 4500) { rate = r.pick([50, 60, 80, 120, 150]); vol = r.pick([70, 80, 90, 100, 110]); } lo = 40; hi = 130; stp = 5; val = 60; } else { vol = r.pick([60, 80, 90, 100]); rate = r.pick([90, 100, 110, 120, 130, 140, 150, 160]); while (rate * vol % 1000) rate = r.pick([100, 110, 120, 130, 140, 150, 160, 200]); if (rate > 180) { rate = 100; } lo = 60; hi = 200; stp = 5; val = 70; }
    var want = rate * vol / 1000, who = ask ? r.pick(['Ravi', 'Mei', 'Amara', 'Leo']) : '', target = ask ? vol : rate; R.text = ask ? who + '\'s body needs ' + want + ' litres of blood a minute. The heart beats ' + rate + ' times a minute.' : 'You are running. The body needs ' + want + ' litres a minute. Each beat pushes out ' + vol + ' mL.'; need = []; board(); mode('extra');
    var got = 0, bpm = ask ? rate : val, tm = 0;
    function draw(show) {
      var top = 268 - Math.min(1.25, got / want) * 170; cam._k = 'x'; c$('.fl').innerHTML = ''; c$('.crew').innerHTML = ''; c$('.br-name').hidden = true;
      c$('.bg').innerHTML = '<rect width="600" height="310" fill="#E9DFFC"/><path d="M0 286H600V310H0z" fill="#CDBCF0"/>' + tube('M250 120C300 40 380 40 440 70V100', BR, 20) + '<g transform="translate(-140 -246) scale(1.3 1.45)"><g class="br-p">' + heart() + '</g></g><rect x="396" y="' + top + '" width="88" height="' + (276 - top) + '" fill="' + BR + '"/><path d="M394 70V262Q394 278 410 278H470Q486 278 486 262V70" fill="none" stroke="' + I + '" stroke-width="5"/><path d="M380 98H500" stroke="' + I + '" stroke-width="4" stroke-dasharray="9 7"/>' + txt(504, 94, FS, want + ' L', 'start') + txt(504, 118, FS - 2, 'needed', 'start', '#5C6366') + (show ? txt(440, Math.min(260, Math.max(top + 30, 130)), FS + 2, got + ' L', 0, '#fff') : '');
    }
    function ui() { keys('<div class="br-num"><button type="button" class="llg-key" data-d="-1" aria-label="less">' + M + '</button><output>' + val + '<small>' + (ask ? ' mL each beat' : ' beats a minute') + '</small></output><button type="button" class="llg-key" data-d="1" aria-label="more">+</button></div><input type="range" min="' + lo + '" max="' + hi + '" step="' + stp + '" value="' + val + '" aria-label="' + (ask ? 'volume of each beat' : 'beats a minute') + '"><button type="button" class="llg-key llg-key--main" data-a="go">Pump for one minute</button>'); }
    var off = g.loop(function (dt) { tm += dt * bpm / 60; var h = c$('.br-p'); if (h && !g.still) { var k = 1 + .05 * Math.max(0, Math.sin(tm * 6.283)); h.setAttribute('transform', 'translate(271 270) scale(' + k + ') translate(-271 -270)'); } });
    xt = {right: function () { return val === target ? {a: 'go'} : {set: target}; }, wrong: function () { return val === target ? {set: lo} : {a: 'go'}; }}; draw();
    for (var tr = 0; ;) {
      ui(); g.say(ask ? 'Set the volume of each beat. Then pump.' : 'Set the heart rate. Then pump.'); var v = await press(); if (v.d) { val = Math.max(lo, Math.min(hi, val + v.d * stp)); } if (v.set != null) val = +v.set; if (v.a !== 'go') { if (!ask) bpm = val; g.sfx('tick'); continue; }
      var end = val * (ask ? rate : vol) / 1000, t = 0; bpm = ask ? rate : val; ctl.classList.add('off'); await new Promise(function (res) { if (g.still) { got = end; draw(1); return res(); } var f = g.loop(function (dt) { t += dt / 1.5; got = +(end * Math.min(1, t)).toFixed(1); draw(1); if (t >= 1) { f(); res(); } }); }); got = +end.toFixed(2); draw(1); ctl.classList.remove('off');
      if (val === target) break; slips++; tr++; g.no();
      await g.feedback({ok: false, title: end < want ? 'Too little blood.' : 'More than the body needs.', why: (ask ? rate + ' beats × ' + val + ' mL' : val + ' beats × ' + vol + ' mL') + ' = ' + num(end * 1000) + ' mL, which is ' + got + ' L. ' + (tr > 1 ? 'Work back: ' + num(want * 1000) + ' ÷ ' + (ask ? rate : vol) + '.' : 'The body needs ' + want + ' L = ' + num(want * 1000) + ' mL. How do you work back from that?'), next: 'Try again'}); got = 0; draw();
    }
    off(); xt = null; await closeEnd(ask ? vol + ' mL each beat.' : rate + ' beats a minute.', rate + ' × ' + vol + ' mL = ' + num(want * 1000) + ' mL = ' + want + ' L a minute. ' + (ask ? 'Training can make the heart push out more with each beat.' : 'More blood brings more oxygen and glucose, and takes away more carbon dioxide.'), ask ? 'The body needs ' + want + ' L a minute at ' + rate + ' beats a minute. How much is each beat?' : 'The body needs ' + want + ' L a minute and each beat is ' + vol + ' mL. What is the heart rate?', ask ? vol + ' mL' : rate + ' beats a minute');
  }
  function num(x) { return String(Math.round(x)).replace(/\B(?=(\d{3})+$)/g, ','); }

  /* 4. respiration in a muscle cell, with the numbers from the equation */
  async function resp() {
    var k = g.rng.int(2, 6), val = 1; R.text = 'A leg muscle cell needs energy. Feed its respiration.'; R.brief = R.text; need = []; mode('extra'); board(); cam._k = 'x'; c$('.fl').innerHTML = ''; c$('.crew').innerHTML = ''; c$('.br-name').hidden = true;
    function cell(on) { c$('.bg').innerHTML = '<rect width="600" height="310" fill="#FDE3DC"/>' + P('M210 40H470C560 40 580 100 580 155S560 270 470 270H210C130 270 110 210 110 155S130 40 210 40z', '#F4A398', 4) + '<g transform="translate(345 155)">' + P('M-120 0C-120-48-70-62 0-62S120-48 120 0 70 62 0 62-120 48-120 0z', on ? '#FBE27D' : '#F9C98B', 4) + '<path d="M-92-6q14-34 28 0t28 0 28 0 28 0 28 0 28 0" transform="translate(4 10)" fill="none" stroke="#B5642A" stroke-width="6" stroke-linecap="round"/>' + face(0, 26, .9, on ? 'glad' : 'happy') + '</g>'; }
    cell(); 
    await tapSet([{art: trio('glu'), label: 'glucose', x: 70, y: 58, good: 1, to: [290, 130]}, {art: trio('co2'), label: 'carbon dioxide', x: wide ? 90 : 104, y: 215, t: 'Carbon dioxide is made here.', why: 'The cell makes it and gives it to the blood. What must go in: a food and a gas?'}, {art: trio('o2'), label: 'oxygen', x: 520, y: 58, good: 1, to: [400, 130]}, {art: trio('water'), label: 'water', x: 520, y: 215, t: 'Water is made here.', why: 'Respiration makes water and carbon dioxide. What must go in: a food and a gas?'}], 'Tap the two things the cell uses to release energy.');
    mode('extra'); cell(true); R.text = 'glucose + oxygen → carbon dioxide + water'; card.innerHTML = '<p class="br-eq">' + R.text + '<br>C<sub>6</sub>H<sub>12</sub>O<sub>6</sub> + 6O<sub>2</sub> → 6CO<sub>2</sub> + 6H<sub>2</sub>O</p>';
    xt = {right: function () { return val === 6 * k ? {a: 'go'} : {set: 6 * k}; }, wrong: function () { return val === 6 * k ? {set: k} : {a: 'go'}; }};
    function ui() { c$('.tk').innerHTML = pill(345, 50, k + ' glucose, ? oxygen', FS + 2, '#fff') + mol('glu', 60, 120, 1.5) + txt(60, 170, FS + 4, '× ' + k) + mol('o2', 60, 215, 1.4) + txt(60, 262, FS + 4, '× ' + val); keys('<div class="br-num"><button type="button" class="llg-key" data-d="-1" aria-label="less">' + M + '</button><output>' + val + '<small> oxygen molecules</small></output><button type="button" class="llg-key" data-d="1" aria-label="more">+</button></div><input type="range" min="1" max="40" step="1" value="' + val + '" aria-label="oxygen molecules"><button type="button" class="llg-key llg-key--main" data-a="go">Feed the cell</button>'); }
    for (var tr = 0; ;) {
      ui(); g.say('How many oxygen molecules for ' + k + ' glucose?'); var v = await press(); if (v.d) val = Math.max(1, Math.min(40, val + v.d)); if (v.set != null) val = +v.set; if (v.a !== 'go') { g.sfx('tick'); continue; } if (val === 6 * k) break; slips++; tr++; g.no();
      await g.feedback({ok: false, title: val < 6 * k ? 'Not enough oxygen.' : 'Some oxygen is left over.', why: val === k ? 'One each is not enough. Look at the big 6 in front of O<sub>2</sub>: every glucose needs 6.' : val === 12 * k ? 'You counted atoms. The question is about molecules: 6 O<sub>2</sub> for every glucose.' : 'The equation says 6 O<sub>2</sub> for every 1 glucose.' + (tr > 1 ? ' So work out ' + k + ' × 6.' : ' Now you have ' + k + ' glucose.'), next: 'Try again'});
    }
    xt = null; c$('.tk').innerHTML = [0, 1, 2, 3, 4].map(function (i) { return mol('co2', 60 + i * 16, 90 + i * 40, .8); }).join('') + pill(345, 50, 6 * k + ' carbon dioxide go to the blood', FS, '#fff'); await closeEnd(6 * k + ' oxygen.', k + ' × 6 = ' + 6 * k + '. The cell releases energy and makes ' + 6 * k + ' CO<sub>2</sub> and ' + 6 * k + ' H<sub>2</sub>O. The blood carries the CO<sub>2</sub> to the lungs.', 'C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O. How many oxygen molecules does a cell need for ' + k + ' glucose?', k + ' × 6 = ' + 6 * k);
  }

  /* 5. a heart with a small hole between the ventricles */
  async function hole() {
    var beat = g.rng.pick([70, 80]), leak = g.rng.pick([10, 20]), rate = g.rng.pick([80, 90, 100]), ans = (beat - leak) * rate; R.text = 'Some babies are born with a small hole between the two sides of the heart. It is quite common.'; R.brief = 'This heart has a small hole.'; need = []; mode('extra'); board(); cam._k = 'x'; c$('.fl').innerHTML = ''; c$('.crew').innerHTML = ''; c$('.br-name').hidden = true;
    function draw(f) { c$('.bg').innerHTML = '<rect width="600" height="310" fill="#E9DFFC"/><path d="M0 286H600V310H0z" fill="#CDBCF0"/><g transform="translate(-122 -324) scale(1.56 1.76)">' + tube('M262 196V176', DK, 12) + tube('M284 196V176', BR, 12) + heart(true) + '</g>' + txt(76, 40, FS, 'right side') + txt(76, 40 + FS * 1.1, FS, 'weaker push', 0, '#5C6366') + txt(524, 40, FS, 'left side') + txt(524, 40 + FS * 1.1, FS, 'stronger push', 0, '#5C6366') + (f ? '<g class="br-leak">' + [0, 1, 2].map(function (i) { return '<g style="animation-delay:-' + i * .5 + 's">' + mol('o2', 0, 0, .01) + red(0, 0, .3, true, 'happy') + '</g>'; }).join('') + '</g>' : ''); }
    draw(); var ar = function (d) { return P('M' + (d > 0 ? '-32-9H6V-24L36 0L6 24V9H-32z' : '32-9H-6V-24L-36 0L-6 24V9H32z'), '#FBD34D', 3.4); };
    await tapSet([{art: ar(-1), label: 'to the right side', x: 150, y: 212, good: 1, to: [270, 186], act: function () { draw(true); }}, {art: ar(1), label: 'to the left side', x: 452, y: 212, t: 'The push is stronger on the other side.', why: 'The left ventricle has the thick wall and the strong push. So blood goes from the left side to the right side.'}], 'Which way does blood go through the hole?');
    c$('.tk').innerHTML = ''; mode('extra'); draw(true); R.text = 'Each beat: the left ventricle pushes ' + beat + ' mL, but ' + leak + ' mL goes through the hole. ' + rate + ' beats a minute.'; R.brief = R.text; board();
    var opt = g.rng.shuffle([[ans, 1], [beat * rate, 'That is all the blood the left ventricle pushes. Some of it goes through the hole and not to the body.'], [leak * rate, 'That is the blood that goes through the hole. We want the rest of it.'], [beat - leak, 'That is right for one beat. How many beats are there in a minute?']]); keys(opt.map(function (o, i) { return '<button type="button" class="llg-key" data-i="' + i + '">' + num(o[0]) + ' mL</button>'; }).join(''));
    xt = {right: function () { return {i: opt.findIndex(function (o) { return o[1] === 1; })}; }, wrong: function () { return {i: opt.findIndex(function (o) { return o[1] !== 1; })}; }};
    for (;;) { g.say('How much blood reaches the body in one minute?'); var v = await press(), o = opt[+v.i]; if (!o) continue; if (o[1] === 1) break; slips++; g.no(); await g.feedback({ok: false, title: num(o[0]) + ' mL is another amount.', why: o[1], next: 'Try again'}); }
    xt = null; await closeEnd(num(ans) + ' mL a minute.', '(' + beat + ' ' + M + ' ' + leak + ') × ' + rate + ' = ' + num(ans) + '. The heart works a bit harder. Many small holes close by themselves, and doctors can close the others.', 'The left ventricle pushes ' + beat + ' mL a beat, and ' + leak + ' mL goes through a small hole. ' + rate + ' beats a minute. How much reaches the body?', num(ans) + ' mL');
  }

  /* ── the eight rounds ── */
  function mk(what, at, o) {
    var m = /leg|arm/.test(at), nm = NAME[at], T = {
      o2: [m ? 'The ' + nm + ' are ' + (at === 'leg' ? 'working hard' : 'lifting a box') + '. They need oxygen.' : 'The brain needs oxygen.', (at === 'brain' ? 'Brain' : at === 'leg' ? 'Leg' : 'Arm') + ' needs oxygen', 'Oxygen delivered.', 'Right heart, lungs, left heart, body: blood passes through the heart twice in every full trip.'],
      glu: [m ? 'The ' + nm + ' are tired. They need glucose.' : 'The brain needs glucose.', (at === 'brain' ? 'Brain' : at === 'leg' ? 'Leg' : 'Arm') + ' needs glucose', 'Glucose delivered.', 'Glucose enters the blood at the small intestine. Then it goes through the heart and lungs before it reaches the ' + nm + '.'],
      co2: ['Carbon dioxide is building up in the ' + nm + '. Fetch it and get it out of the body.', 'Fetch carbon dioxide: ' + SHORT[at], 'Breathed out.', 'Cells make carbon dioxide all the time. The blood takes it to the lungs and we breathe it out.'],
      germ: ['Germs have got into the ' + (at === 'arm' ? 'arm' : 'leg') + '. Bring help.', 'Germs in the ' + at + '!', 'The germs are gone.', 'White blood cells travel in the blood to every part of the body and fight germs.'],
      cut: ['There is a cut on the ' + (at === 'arm' ? 'arm' : 'leg') + '. Bring help.', 'A cut on the ' + at + '!', 'The bleeding has stopped.', 'Platelets stick together and help to make a clot. The clot dries to a scab.']}[what];
    return Object.assign({k: 'map', need: [{what: what, at: at}], text: T[0], brief: T[1], win: T[2], fact: T[3]}, o || {});
  }
  function rounds() {
    var r = g.rng, o = r.shuffle(['leg', 'arm', 'brain']), m = r.shuffle(['leg', 'arm']), x;
    if (bz) return [mk('o2', 'leg', {guide: 1}), mk('o2', 'brain'), mk('glu', o[0])].concat(r.shuffle([mk('co2', o[0], {plan: 1}), mk('germ', m[0], {plan: 1}), mk('cut', m[1], {plan: 1}), mk('glu', o[1], {plan: 1})]), [mk('glu', o[2], {plan: 1})]);
    if (lv === 'silver') return [mk('o2', m[0], {guide: 1}), {k: 'sac'}, mk('glu', 'brain'), {k: 'lost'}].concat(r.shuffle([mk('co2', o[0], {plan: 1}), mk(r.pick(['germ', 'cut']), m[1], {plan: 1})]), [{k: 'lost'}, mk('glu', m[0], {plan: 1})]);
    x = mk('glu', o[0], {plan: 1}); x.need.push({what: 'o2', at: o[1]}); x.text = 'Two orders: glucose for the ' + NAME[o[0]] + ' and oxygen for the ' + NAME[o[1]] + '.'; x.brief = 'Two orders'; x.win = 'Both delivered.'; x.fact = 'No vessel joins the ' + NAME[o[0]] + ' to the ' + NAME[o[1]] + '. Between them, blood goes back through the heart and lungs.';
    return [mk('glu', m[0], {plan: 1}), {k: 'pump', v: 0}, {k: 'resp'}, {k: 'lost'}, mk(r.pick(['germ', 'cut', 'co2']), m[1], {plan: 1}), {k: 'pump', v: 1}, {k: 'hole'}, x];
  }
  var JOB = {map: order, sac: sac, lost: lost, pump: pump, resp: resp, hole: hole}, LIST = rounds(), LOST = g.rng.shuffle(VES);
  async function main() {
    for (n = 0; n < RND; n++) { R = LIST[n]; slips = 0; miss = 0; busy = true; need = []; g.dots(n, RND, bad); over.innerHTML = ''; glow(null); mode('steer'); token.apply(null, where()); await JOB[R.k](); if (slips) bad.push(n); }
    g.dots(RND, RND, bad); g.end({line: 'You finished ' + RND + ' jobs, ' + (RND - bad.length) + ' without a wrong turn.', pic: '<svg viewBox="-60 -50 120 100">' + red(0, 0, 1.2, true, 'glad', true) + '</svg>'});
  }

  function hit(e) {
    var t = e.target.closest('[data-t]'), s = e.target.closest('.br-stop'), v = e.target.closest('[data-v]'), b = e.target.closest('button'); if (g.paused) return;
    if (t && tap) return tapIt(+t.dataset.t); if (v && ves && act) return act({v: v.dataset.v}); if (s) return pick(s.dataset.s); if (!b || !cam.isConnected) return; var d = b.dataset;
    if (plan && !busy) { if (d.a === 'undo') { plan.pop(); g.sfx('bump'); strip(); } else if (d.a === 'go' && plan.length && act) act(); return; }
    if (act && !busy) { if (d.a) act({a: d.a}); else if (d.o) act({o: d.o}); else if (d.d) act({d: +d.d}); else if (d.i) act({i: d.i}); }
  }
  g.on(g.el, 'click', hit); g.on(g.el, 'keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('[role=button]')) { e.preventDefault(); e.stopPropagation(); hit(e); } });
  g.on(g.el, 'input', function (e) { if (e.target.type === 'range') { var o = ctl.querySelector('output'); o.firstChild.nodeValue = e.target.value; } }); g.on(g.el, 'change', function (e) { if (e.target.type === 'range' && act) act({set: +e.target.value}); });
  g.key = function (k) { if (k === 'Enter' && plan && !busy && plan.length && act) act(); if (k === 'Backspace' && plan && !busy) { plan.pop(); strip(); } if (ves && act && /^[a-e]$/i.test(k)) act({v: VES['abcde'.indexOf(k.toLowerCase())].id}); };
  /* for the test robot */
  g.bot = function (wrong) {
    if (tap) { if (tap.hold) return false; var i = tap.list.findIndex(function (t) { return !t.done && !!t.good === !wrong; }); if (i < 0) i = tap.list.findIndex(function (t) { return !t.done && t.good; }); tapIt(i); return true; }
    if (busy) return false; if (ves) { act({v: wrong ? VES.filter(function (v) { return v !== ves; })[0].id : ves.id}); return true; } if (xt) { act(wrong ? xt.wrong() : xt.right()); return true; }
    if (plan) { // plan the whole route in one go, by the same taps
      if (wrong) { pick(st.pos === 'lungs' ? 'brain' : 'lungs'); if (hop(lv, st.pos, 'lungs')) { plan.pop(); pick('brain'); } act(); return true; }
      var keep = [st.pos, st.glu], was = need.map(function (q) { return [q.done, q.got]; }), list = [], c = 0; while (open_().length && c++ < 15) { var k = best(); list.push(k); st.pos = k; if (k === 'gut') st.glu = true; need.forEach(function (q) { if (q.what === 'co2' && q.got && k === 'lungs') q.done = true; if (q.at === k && !q.done) { if (q.what === 'co2') q.got = true; else if (q.what !== 'glu' || st.glu) { q.done = true; if (q.what === 'glu') st.glu = false; } } }); }
      st.pos = keep[0]; st.glu = keep[1]; need.forEach(function (q, j) { q.done = was[j][0]; q.got = was[j][1]; }); while (plan.length) plan.pop(); list.forEach(pick); act(); return true;
    }
    if (pickCb) { pick(wrong ? (st.pos === 'lungs' ? 'brain' : hop(lv, st.pos, 'lungs') ? 'leg' : 'lungs') : best()); return true; } return false;
  };
  stopArt(); mood(); token.apply(null, where()); look('room'); main();
}

document.head.appendChild(L.h('style', '', '.llg .llg-key--main{color:#fff}.br-heart{transform-box:fill-box;transform-origin:50% 60%;animation:brBeat 1s ease-in-out infinite}@keyframes brBeat{0%,60%,100%{transform:scale(1)}20%{transform:scale(1.035)}}.br-stop,.br-tk,.br-pin{cursor:pointer;outline:none}.br-stop .hit{fill:#fff;opacity:0;transition:opacity .15s}.br-stop:hover .hit,.br-stop:focus-visible .hit{opacity:.38}.br-stop .hl{pointer-events:none}.br-stop .hl text{paint-order:stroke;stroke:#6B1428;stroke-width:4px;stroke-linejoin:round}.br-stop.glow .hit{fill:#FBE27D;opacity:.6;animation:brGlow 1.1s ease-in-out infinite}@keyframes brGlow{50%{opacity:.15}}.br-side text{fill:#4B3A78}.br-card{display:flex;align-items:center;gap:14px;padding:8px 18px;border:3px solid #1F2A2E;border-radius:20px;background:#fff;box-shadow:5px 5px 0 #F5B8D3}.llg .br-card p{flex:1;font:700 23px/1.22 Fraunces,serif;text-wrap:balance}.llg .br-card .br-eq{font-size:22px;line-height:1.45;text-align:center}.br-card div{display:flex;gap:8px}.br-card span{position:relative;display:flex;align-items:center;gap:4px;padding:2px 10px 2px 4px;border:2.5px solid #1F2A2E;border-radius:14px;background:#FFF6D2;font-size:18px;line-height:1.1}.br-card span svg{width:52px;height:46px}.br-card span b{max-width:84px}.br-card .done{background:#ADDCB9}.br-card span i{position:absolute;right:-8px;top:-10px;display:grid;place-items:center;width:27px;height:27px;border:2.5px solid #1F2A2E;border-radius:50%;background:#4FA86A;color:#fff;font-style:normal}.br-cam{border:4px solid #1F2A2E;border-radius:26px;overflow:hidden;background:#fff;box-shadow:6px 6px 0 #F5B8D3}.br-cam>svg{display:block;width:100%;height:100%}.br-name{position:absolute;left:50%;bottom:8px;transform:translateX(-50%);padding:2px 16px;border:2.5px solid #1F2A2E;border-radius:99px;background:#fff;font-size:20px;white-space:nowrap}.br-tk{transition:transform .8s cubic-bezier(.5,0,.3,1)}.br-tk:hover circle:first-child,.br-tk:focus-visible circle:first-child{opacity:1}.br-tk.no{animation:llgShake .3s}.br-tk.gone{pointer-events:none}.br-tk.gone>rect,.br-tk.gone>text{opacity:0}.br-mv{transition:transform .55s ease-in-out}.br-leak>g{animation:brLeak 1.5s linear infinite}@keyframes brLeak{from{transform:translate(352px,184px)}to{transform:translate(248px,196px)}}.br-ctl.off{opacity:0;pointer-events:none}.br-ctl{display:grid;align-content:start}.br-plan{display:flex;flex-wrap:wrap;align-content:flex-start;gap:5px;min-height:104px;padding:6px 10px;border:3px solid #1F2A2E;border-radius:18px;background:#fff}.br-plan b{display:inline-flex;align-items:center;gap:5px;height:28px;padding:0 8px 0 2px;border:2px solid #1F2A2E;border-radius:99px;background:#FFF6D2;font-size:16px;line-height:1}.br-plan b.here{padding:0 10px;background:#F5B8D3}.br-plan i{display:grid;place-items:center;width:23px;height:23px;border-radius:50%;background:#1F2A2E;color:#fff;font-size:14px;font-style:normal}.br-road b{padding:0 12px;color:#fff;border-color:#1F2A2E}.br-road b.br{background:#D93A2C}.br-road b.dk{background:#8E2238}.br-road u{align-self:center;text-decoration:none;font-weight:700;line-height:1}.llg .br-leg{display:flex;align-items:center;gap:8px;margin-top:12px;padding-left:6px;font-size:19px;font-weight:700}.br-leg i{width:24px;height:24px;border:2.5px solid #1F2A2E;border-radius:50%}.br-leg i.dk{margin-left:20px;background:#8E2238}.br-leg i.br{background:#F4594B}.br-plan em{align-self:center;font-style:normal;font-size:19px;color:#5C6366}.br-btn,.br-go{display:flex;justify-content:flex-end;gap:12px}.br-btn{margin-top:6px}.br-btn .llg-key{min-width:120px;min-height:44px;padding:4px 16px}.br-keys{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:9px 12px}.br-keys .llg-key{min-height:46px;padding:6px 18px}.br-keys .llg-key i{display:grid;place-items:center;width:29px;height:29px;border:2.5px solid #1F2A2E;border-radius:50%;background:#FBD34D;font-style:normal;font-size:18px}.br-opt{display:flex;align-items:center;gap:8px}.br-opt b{width:62px;font-size:20px;text-align:right}.br-keys .br-opt .llg-key{min-height:42px;min-width:168px;padding:3px 10px;font-size:18px!important}.br-num{display:flex;align-items:center;gap:12px}.br-num .llg-key{min-width:56px;font-size:28px!important}.br-num output{min-width:270px;padding:3px 14px;border:3px solid #1F2A2E;border-radius:16px;background:#fff;font:700 33px/1.2 Fraunces,serif;text-align:center}.br-num small{font:700 19px "Atkinson Hyperlegible",sans-serif}.br-keys input{flex:1 0 92%;height:26px;accent-color:#B0155F;cursor:pointer}@container (max-width:640px){.br-card{flex-direction:column;justify-content:center;gap:4px;padding:5px 7px;border-radius:15px;box-shadow:3px 3px 0 #F5B8D3}.llg .br-card p{flex:none;font-size:16px;line-height:1.12;text-align:center}.br-card span{padding:0 6px 0 0;font-size:15px}.br-card span svg{width:38px;height:32px}.br-card.full{width:412px!important}.llg .br-card.full p{font-size:19px;line-height:1.2}.llg .br-card.full .br-eq{font-size:18px}.br-cam{border-radius:18px;border-width:3px}.br-name{font-size:16px;bottom:5px;padding:1px 12px}.br-go{align-items:flex-start;gap:7px}.br-go .llg-key{min-height:46px;padding:4px 13px;font-size:18px!important}.br-plan{height:204px;gap:5px}.br-plan b{font-size:16px;height:30px}.br-keys{gap:10px}.br-num output{min-width:236px;font-size:28px}.br-num small{font-size:16px}.br-opt{flex-wrap:wrap;justify-content:center;gap:4px 8px}.br-opt b{width:100%;text-align:center;font-size:17px;line-height:1}.br-keys .br-opt .llg-key{min-height:44px;min-width:176px}}'));

L.game({
  id: 'blood-run', name: 'Blood Run', topic: 'Heart, lungs and digestion', grades: '7 to 9', time: '10 min', tone: 'pink',
  goal: 'Guide a drop of blood around the body. Bring each organ what it needs, and find the only way back.',
  how: ['Read the order. Tap the next stop on the body.', 'Swap gases and food where the vessel wall is thin.', 'Later, plan the whole route first. Then press Go.'],
  levels: {bronze: 'Heart, lungs, body', silver: 'Chambers, valves, vessels', gold: 'Numbers and planning'}, keys: 'Tab and Enter choose a stop. Backspace takes a stop off the plan.',
  sky: 'linear-gradient(#CDEBE8,#BDE5E1)', start: start,
  cover: function () {
    return '<svg viewBox="0 0 500 460" preserveAspectRatio="xMidYMid slice"><rect width="500" height="460" fill="#BDE5E1"/><g fill="#A9DAD5"><circle cx="60" cy="70" r="90"/><circle cx="460" cy="400" r="120"/></g><g transform="translate(-81 -92) scale(1.22)">' + lungArt() + '</g>' +
      tube('M196 300C120 420 250 436 330 420S470 330 480 480', DK, 34) + tube('M300 300C330 380 420 330 520 250', BR, 34) + tube('M20 480C10 400 60 380 90 420', DK, 34) + '<g transform="translate(-170 -190) scale(1.55 1.5)"><g class="br-heart">' + tube('M208 214V150', DK, 17) + tube('M286 214C284 130 352 136 350 190', BR, 17) + P('M271 204C250 204 224 186 194 194C176 202 174 226 179 252C186 296 224 336 286 354L271 204z', '#C44A60', 3) + P('M271 204C292 204 304 190 332 192C354 194 367 214 368 250C370 304 334 346 286 354L271 204z', '#FF8274', 3) + '<path d="M194 226q4-18 22-20M350 226q-2-16-18-20" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".6"/></g>' + '</g>' + tube('M232 178C236 110 290 92 372 104', DK, 24) +
      '<g transform="translate(256 226)">' + face(0, 0, 3, 'glad') + '</g>' + red(392, 322, .8, true, 'glad', true) + red(454, 270, .72, true, 'happy', true) + red(300, 422, .8, false, 'happy') + red(206, 404, .72, false, 'happy') + mol('glu', 356, 372, 1.1) + mol('co2', 252, 380, 1) + mol('o2', 420, 200, 1.2) + mol('o2', 84, 190, 1.2) + mol('o2', 446, 160, 1) + '</svg>';
  }
});
})();
