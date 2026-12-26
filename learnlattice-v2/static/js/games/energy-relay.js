/* Energy Relay: energy stores and pathways. Build a chain of machines from a source store to a goal. A machine passes energy on
   only if it takes energy in the way the one before gives it. The flow bar under the chain always adds up to the same total.
   Efficiencies are rounded model values (a solar panel passes on about one fifth, a steam turbine about two fifths). */
(function () {
'use strict';
var L = window.LLG, INK = '#1F2A2E', ROUNDS = 8;
var PATH = {rad: ['by radiation', '#FBD34D'], ele: ['electrically', '#7DB8F0'], mec: ['mechanically', '#8FCB9F'], hea: ['by heating', '#F58A6B']};
var PLAN = {
  bronze: ['b1', 'b1', 'b1', 'b2', 'b2', 'b2', 'b2', 'b3'],
  silver: ['b2', 'cold', 'fix2', 'b3', 'split1', 'fix2', 'cold', 'fix3'],
  gold: ['best2', 'power', 'split2', 'best2', 'power', 'split2', 'best3', 'power']
};
/* what each store is for, and why some favourite wrong answers are not stores at all */
var STORE = {
  chemical: 'Chemical stores are in food, fuels and batteries.', thermal: 'Thermal stores are in warm things.', kinetic: 'Kinetic stores are in moving things.', 'gravitational potential': 'This store fills when something is lifted higher.',
  elastic: 'Elastic stores are in things that are stretched or squashed.', nuclear: 'Nuclear stores are in the nuclei of atoms.', magnetic: 'Magnetic stores are in magnets held near each other.', electrostatic: 'Electrostatic stores are in separated charges.',
  electrical: 'Electricity is not stored here. Electrically is a way energy moves.', light: 'Light is not a store. It is energy on the move, by radiation.', sound: 'Sound is not a store. It is energy on the move.'
};
/* store, pathway out, wrong choices, why the right one is right */
var SRC = {
  sun: {n: 'The Sun', s: 'nuclear', o: 'rad', w: ['light', 'thermal', 'chemical'], y: 'In the Sun\'s core, nuclei join together. That empties its nuclear store.', h: 'The Sun is hot, but something in its core keeps it hot.'},
  food: {n: 'Rider and lunch', s: 'chemical', o: 'mec', w: ['kinetic', 'thermal', 'elastic'], y: 'Muscles use the chemical store of food (with oxygen).'},
  fire: {n: 'Campfire', s: 'chemical', o: 'hea', w: ['thermal', 'light', 'nuclear'], y: 'Wood is a fuel. Burning it empties a chemical store.', h: 'What must you keep adding to a fire?'},
  rock: {n: 'High rock', s: 'gravitational potential', o: 'mec', w: ['kinetic', 'elastic', 'chemical'], y: 'The rock was lifted high. As it falls, that store empties.'},
  coil: {n: 'Wound spring', s: 'elastic', o: 'mec', w: ['kinetic', 'magnetic', 'chemical'], y: 'The spring is squashed. As it opens, its elastic store empties.'},
  wind: {n: 'Wind', s: 'kinetic', o: 'mec', w: ['gravitational potential', 'thermal', 'elastic'], y: 'Wind is moving air, so its kinetic store empties.'},
  cell: {n: 'Full battery', s: 'chemical', o: 'ele', w: ['electrical', 'electrostatic', 'magnetic'], y: 'Substances react inside the battery, so it is a chemical store.'},
  hot: {n: 'Hot rocks', s: 'thermal', o: 'hea', w: ['chemical', 'elastic', 'kinetic'], y: 'The rocks are hot and they cool down. That empties a thermal store.'},
  mag: {n: 'Squeezed magnets', s: 'magnetic', o: 'mec', w: ['electrostatic', 'elastic', 'electrical'], y: 'Two north poles are held close. Let go, and the magnetic store empties.', lv: 1},
  storm: {n: 'Storm cloud', s: 'electrostatic', o: 'ele', w: ['electrical', 'light', 'magnetic'], y: 'Charges are separated in the cloud. Lightning empties that store.', lv: 1}
};
var GOAL = {
  lamp: {n: 'Street lamp', i: 'ele', s: 'thermal', w: ['light', 'chemical', 'electrical'], y: 'The light warms what it lands on. All the energy ends in the thermal store of the surroundings.', end: 1, t: 'light the street lamp'},
  robot: {n: 'Singing robot', i: 'ele', s: 'thermal', w: ['sound', 'magnetic', 'electrical'], y: 'The sound dies away and warms the air a little. The energy ends in the thermal store of the surroundings.', end: 1, t: 'make the robot sing'},
  bath: {n: 'Warm bath', i: 'hea', s: 'thermal', w: ['chemical', 'kinetic', 'light'], y: 'The water gets warmer, so its thermal store fills.', t: 'warm the bath'},
  ride: {n: 'Carousel', i: 'mec', s: 'kinetic', w: ['elastic', 'gravitational potential', 'chemical'], y: 'The carousel moves faster and faster, so its kinetic store fills.', t: 'spin the carousel'},
  lift: {n: 'Balloon lift', i: 'mec', s: 'gravitational potential', w: ['kinetic', 'elastic', 'thermal'], y: 'The basket ends higher up and still. Its gravitational potential store has filled.', t: 'raise the basket'},
  scoot: {n: 'Scooter battery', i: 'ele', s: 'chemical', w: ['electrical', 'kinetic', 'electrostatic'], y: 'Charging makes substances in the battery react. That fills a chemical store.', t: 'charge the scooter'},
  plant: {n: 'Hungry plant', i: 'rad', s: 'chemical', w: ['light', 'thermal', 'nuclear'], y: 'The plant uses light to make glucose. That fills a chemical store.', t: 'feed the plant'}
};
var MACH = {
  panel: {n: 'Solar panel', i: 'rad', o: 'ele', e: .2}, tank: {n: 'Solar heater', i: 'rad', o: 'hea', e: .6, jacket: .8, m: [.6, .5, .4]}, motor: {n: 'Motor', i: 'ele', o: 'mec', e: .8, oil: .9, m: [.9, .8, .75, .6]}, dyn: {n: 'Dynamo', i: 'mec', o: 'ele', e: .8, oil: .9, m: [.9, .8, .75, .6]},
  steam: {n: 'Steam turbine', i: 'hea', o: 'mec', e: .4, jacket: .5, oil: .42, m: [.4, .3, .25]}, heat: {n: 'Heater', i: 'ele', o: 'hea', e: .9, jacket: .95, m: [.9, .8]}, led: {n: 'LED lamp', i: 'ele', o: 'rad', e: .5, m: [.5, .4, .25]}, batt: {n: 'Battery', i: 'ele', o: 'ele', e: .8, m: [.9, .8, .75]}, rub: {n: 'Brake wheels', i: 'mec', o: 'hea', e: .9, jacket: .95},
  bounce: {n: 'Spring', i: 'mec', o: 'mec', e: .9, oil: .95}, ball: {n: 'Rolling ball', i: 'mec', o: 'mec', e: .8, oil: .85}
};
var TOOL = {oil: {n: 'Oil can', d: 'less rubbing'}, jacket: {n: 'Wool jacket', d: 'keeps thermal energy in'}, paint: {n: 'Red paint', d: 'looks fast'}};
var SILLY = ['motor dyn', 'led panel', 'heat steam', 'led tank', 'rub steam', 'batt batt', 'bounce ball', 'ball bounce', 'tank steam motor'];

function S(f, w) { return ' fill="' + f + '" stroke="' + INK + '" stroke-width="' + (w || 3.5) + '" stroke-linejoin="round" stroke-linecap="round"'; }
function ln(d, w, c) { return '<path d="' + d + '" fill="none" stroke="' + (c || INK) + '" stroke-width="' + (w || 3.5) + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
function who(seed, x, y, k, mood, o) { return '<g transform="translate(' + (x - 60 * k) + ' ' + (y - 113 * k) + ') scale(' + k + ')">' + L.creature(seed, Object.assign({mood: mood}, o)).replace(/<svg[^>]*>|<\/svg>/g, '') + '</g>'; }
function wheel(x, y, r, c, n) { for (var s = '', i = 0; i < (n || 3); i++) { var a = Math.PI * i / (n || 3); s += 'M' + (-r * Math.cos(a)).toFixed(1) + ' ' + (-r * Math.sin(a)).toFixed(1) + 'L' + (r * Math.cos(a)).toFixed(1) + ' ' + (r * Math.sin(a)).toFixed(1); } return '<g transform="translate(' + x + ' ' + y + ')"><g class="sp"><circle r="' + r + '"' + S(c) + '/>' + ln(s, 3) + '<circle r="' + r * .28 + '"' + S('#fff', 3) + '/></g></g>'; }
function gear(x, y, r, c) { for (var p = '', i = 0; i < 16; i++) { var a = Math.PI * i / 8, q = i % 2 ? r : r * 1.28; p += (i ? 'L' : 'M') + (q * Math.cos(a - .13)).toFixed(1) + ' ' + (q * Math.sin(a - .13)).toFixed(1) + 'L' + (q * Math.cos(a + .13)).toFixed(1) + ' ' + (q * Math.sin(a + .13)).toFixed(1); } return '<g transform="translate(' + x + ' ' + y + ')"><g class="sp"><path d="' + p + 'z"' + S(c, 3) + '/><circle r="' + r * .4 + '"' + S('#fff', 3) + '/><circle cy="' + -r * .68 + '" r="2.500" fill="' + INK + '"/></g></g>'; }
var BOLT = 'M4 -14l-13 16h9l-4 13 14 -17h-9z';
function bolt(x, y, k, c) { return '<path transform="translate(' + x + ' ' + y + ') scale(' + (k || 1) + ')" d="' + BOLT + '"' + S(c || '#FBD34D', 2.500) + '/>'; }
function coil(x, y, n, w, h) { for (var d = 'M' + (x - w) + ' ' + y, i = 0; i < n; i++) d += 'q0 ' + -h * .7 + ' ' + w + ' ' + -h * .7 + 't' + w + ' ' + h * .2 + 'q0 ' + h * .1 + ' ' + -w * 2 + ' ' + -h * .5; return ln(d, 8) + ln(d, 3.5, '#A6CBEE'); }
function flames(x, y, k) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')"><g class="fk"><path d="M-26 0q-12 -26 6 -44 2 12 9 14 -4 -24 13 -40 0 22 14 32 6 8 6 -10 14 18 4 48z"' + S('#F58A4B') + '/><path d="M-11 0q-6 -16 6 -27 4 -8 5 -10 2 14 9 20 6 8 0 17z" fill="#FBE27D"/></g></g>'; }
/* pictures stand on y = 50 and are about 110 wide */
var ART = {
  sun: function () { for (var r = '', i = 0; i < 12; i++) { var a = Math.PI * i / 6; r += 'M' + (42 * Math.cos(a)).toFixed(1) + ' ' + (42 * Math.sin(a)).toFixed(1) + 'L' + (56 * Math.cos(a)).toFixed(1) + ' ' + (56 * Math.sin(a)).toFixed(1); } return '<g transform="translate(0 -8)"><g class="sp slow">' + ln(r, 9) + ln(r, 4, '#F6AC80') + '</g><circle r="35"' + S('#FBE27D', 4) + '/>' + ln('M-17 -5q5 -8 10 0M7 -5q5 -8 10 0') + '<path d="M-9 7h18q-1 10 -9 10t-9 -10z"' + S('#A92B1E', 3) + '/></g>'; },
  food: function () { return wheel(28, 26, 22, '#F5B8D3', 4) + ln('M28 26L2 8M-22 48L2 8L-14 6M-34 48h26', 6) + who('rider7', -6, 16, .58, 'happy', {tone: 'green', body: 'bean', top: 'tuft', eyes: 2}) + '<g transform="translate(-42 30)"><path d="M-14 12q-6 -14 4 -20 6 -3 10 0 5 -3 10 0 9 7 3 20 -6 9 -13 5 -8 4 -14 -5z"' + S('#F3A69C', 3) + '/>' + ln('M0 -8q0 -7 6 -9', 3) + '</g>'; },
  fire: function () { return flames(0, 36, 1.150) + '<path d="M-44 36l80 14M44 36l-80 14" stroke="' + INK + '" stroke-width="16" stroke-linecap="round"/><path d="M-44 36l80 14M44 36l-80 14" stroke="#C98B4E" stroke-width="9" stroke-linecap="round"/>'; },
  rock: function () { return '<path d="M-40 50V-16l14 -8 18 6V50z"' + S('#D9B992') + '/><path d="M-40 14h30M-40 32h30" stroke="' + INK + '" stroke-width="2.500"/><g class="dr"><path d="M-46 -20l-4 -18 16 -16 24 2 12 18 -8 14z"' + S('#AEB3EA', 4) + '/>' + ln('M-32 -36l8 6 10 -6', 2.500) + '</g>' + ln('M0 -30Q24 -46 34 -22V0', 3) + wheel(34, 18, 16, '#FBE27D') + ln('M34 34V50M18 50h32', 5); },
  coil: function () { return '<path d="M-44 50V30h88v20z"' + S('#D9B992') + '/>' + coil(0, 28, 3, 26, 22) + '<path d="M-40 -34h80v12h-80z"' + S('#F5B8D3') + '/>' + ln('M-48 -46V30M48 -46V30M-48 -42h96', 5); },
  wind: function () { return '<g class="bl">' + who('gust', -14, 34, .62, 'wow', {tone: 'blue', body: 'cloud', top: 'none', eyes: 2}) + '</g><g class="fk">' + ln('M22 -14q24 -10 26 6 -2 12 -14 6M24 6h28M20 22q22 -4 28 6 2 12 -10 12', 4, '#1A5E98') + '</g>'; },
  cell: function () { return '<rect x="-24" y="-38" width="48" height="88" rx="9"' + S('#ADDCB9', 4) + '/><rect x="-11" y="-49" width="22" height="12" rx="3"' + S('#C6D0D9') + '/><rect class="lv" x="-16" y="-12" width="32" height="54" rx="4" fill="#4FA86A"/>' + ln('M-7 -25h14M0 -32v14', 4) + bolt(0, 16, 1); },
  hot: function () { return '<path d="M-52 50l10 -34 24 -10 8 -22 24 0 14 24 20 12 8 30z"' + S('#E07A5F', 4) + '/><path d="M-36 40l10 -16 12 6 10 -22 12 8 6 14 14 10" fill="none" stroke="#FBE27D" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><g class="fk">' + ln('M-24 -14q-8 -10 0 -18t0 -18M4 -26q-8 -8 0 -15t0 -14M30 -8q-8 -10 0 -18t0 -18', 4, '#F58A4B') + '</g>'; },
  mag: function () { function u(x, s, a) { return '<g transform="translate(' + x + ' 0) scale(' + s + ' 1)"><path d="M0 -20h40v40H0z"' + S('#A6CBEE') + '/><path d="M0 -20h19v40H0z"' + S('#F3A69C') + '/></g><text x="' + (x + s * 10) + '" y="7" font-size="17" font-weight="700" text-anchor="middle">N</text><text x="' + (x + s * 30) + '" y="7" font-size="17" font-weight="700" text-anchor="middle">S</text>'; } return u(-7, -1) + u(7, 1) + ln('M-54 -34V34M54 -34V34M-54 32h108', 6) + ln('M-20 50h40M0 34v14', 6) + ln('M-3 -30l-14 -10M3 -30l14 -10M0 -32v-14', 3); },
  storm: function () { return '<path transform="translate(2 -14) scale(1.050)" d="M-46 14c-16 0 -20 -22 -2 -25 0 -22 30 -26 38 -9 14 -12 36 0 32 16 20 -2 22 19 6 19z"' + S('#AEB3EA', 4) + '/><text x="-20" y="-20" font-size="19" font-weight="700" text-anchor="middle">+ +</text><text x="0" y="-4" font-size="21" font-weight="700" text-anchor="middle">− − −</text><g class="fk">' + bolt(-6, 26, 1.500) + '</g>'; },
  panel: function () { return ln('M0 10V48M-20 49h40', 6) + '<path d="M-46 20l18 -58h74l-18 58z"' + S('#5A8FD8', 4) + '/>' + ln('M-39 -2h74M-34 -20h74M-22 20l18 -58M2 20l18 -58', 2.500, '#E4F0FB') + '<path class="gl" d="M-40 12l12 -38 16 0 -14 38z" fill="#fff" opacity=".35"/>'; },
  tank: function () { return ln('M-20 22V50M26 22V50', 5) + '<path d="M-48 24l14 -44h72l-14 44z"' + S('#3E4A66', 4) + '/>' + ln('M-36 12h58l4 -12h-58l4 -12h58', 5, '#F58A6B') + '<rect x="-30" y="-46" width="68" height="22" rx="11"' + S('#C6D0D9') + '/>'; },
  motor: function () { return '<rect x="-46" y="-26" width="62" height="54" rx="12"' + S('#F6AC80', 4) + '/>' + ln('M-32 -26v54M-20 -26v54M-8 -26v54', 2.500) + '<path d="M-40 28h50l8 22h-66z"' + S('#C6D0D9') + '/><path d="M16 -4h16v10H16z"' + S('#C6D0D9', 3) + '/>' + gear(38, 0, 17, '#FBE27D') + bolt(-20, 2, 1.100); },
  dyn: function () { return '<path d="M-10 50l8 -20h50v20z"' + S('#C6D0D9') + '/><rect x="0" y="-24" width="48" height="54" rx="12"' + S('#CDB6F1', 4) + '/>' + bolt(25, 4, 1.300) + wheel(-26, 14, 28, '#99D6D1', 3) + '<path d="M0 8h-24v10H0z"' + S('#C6D0D9', 3) + '/>'; },
  steam: function () { return '<path d="M-52 50V0q0 -14 14 -14h20q14 0 14 14v50z"' + S('#F3A69C', 4) + '/>' + ln('M-28 -14V-32H14', 9) + ln('M-28 -14V-32H14', 4, '#C6D0D9') + '<g class="fk">' + ln('M-40 -24q-6 -8 0 -14t0 -12', 3.5, '#5C6366') + '</g>' + ln('M26 8V50M8 50h38', 6) + '<g transform="translate(26 0)"><circle r="32"' + S('#E4F0FB', 4) + '/><g class="sp"><path d="M0 0q-4 -22 10 -26 6 14 -10 26q22 -4 26 10 -14 6 -26 -10q4 22 -10 26 -6 -14 10 -26q-22 4 -26 -10 14 -6 26 10z"' + S('#FBE27D', 2.500) + '/></g></g><path d="M-44 26h32" stroke="#FBE27D" stroke-width="6" stroke-linecap="round"/>'; },
  heat: function () { return '<path d="M-34 50l8 -62h48l10 62z"' + S('#99D6D1', 4) + '/><path d="M-20 -12q18 -22 36 0z"' + S('#C6D0D9') + '/>' + ln('M26 0q28 -4 22 26 -4 10 -16 12M-28 6l-18 -14', 6) + '<path class="gl" d="M-22 36h12l-4 -12 14 0 -4 12h12l-4 -12h14" fill="none" stroke="#A92B1E" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><g class="fk">' + ln('M-6 -30q-7 -8 0 -15M10 -30q-7 -8 0 -15', 3.5, '#F58A4B') + '</g>'; },
  led: function () { return ln('M-24 48V0L6 -26', 6) + '<path d="M-44 50h40v-8h-40z"' + S('#C6D0D9') + '/><path d="M-6 -40l30 24 -28 12 -16 -14z"' + S('#F5B8D3', 4) + '/><path class="gl" d="M26 -14L52 34H-6z" fill="#FBE27D" opacity=".85"/><circle cx="16" cy="-6" r="8"' + S('#FFF6D2', 3) + '/>'; },
  batt: function () { return '<rect x="-46" y="-18" width="84" height="60" rx="10"' + S('#CDB6F1', 4) + '/><rect x="38" y="-3" width="11" height="28" rx="3"' + S('#C6D0D9') + '/><rect class="lv" x="-38" y="-10" width="46" height="44" rx="5" fill="#8B5FD0"/>' + bolt(-8, 12, 1.400) + ln('M-30 42v8M24 42v8', 6); },
  rub: function () { return wheel(-20, 14, 30, '#D9B992', 4) + wheel(27, 20, 22, '#F3A69C', 3) + '<g class="fk">' + ln('M4 -18l6 -14M14 -14l14 -10M0 -18l-2 -16', 4, '#F58A4B') + '</g>' + ln('M-46 50h92', 6); },
  bounce: function () { return coil(0, 40, 3, 28, 24) + '<path d="M-44 38h88v12h-88z"' + S('#C6D0D9') + '/><path d="M-40 -34h80v12h-80z"' + S('#99D6D1') + '/>'; },
  ball: function () { return '<path d="M-52 -20Q-20 50 14 34T54 26V50H-52z"' + S('#D9B992', 4) + '/><circle class="rl" cx="-34" cy="-24" r="16"' + S('#F5B8D3', 4) + '/>' + ln('M-42 -30q8 -8 14 0', 3, '#fff'); },
  lamp: function (on) { return ln('M-26 50V-34q0 -14 14 -14H10', 7) + '<path d="M-42 50h32v-9h-32z"' + S('#C6D0D9') + '/><path class="gl" d="M12 -26L-10 50H54L30 -26z" fill="#FBE27D" opacity="' + (on ? .75 : 0) + '"/><path d="M2 -48h36l6 18H-4z"' + S('#1A5E98') + '/><circle cx="20" cy="-22" r="13"' + S(on ? '#FFF1A8' : '#8794A0', 4) + '/>'; },
  robot: function (on) { return '<g class="' + (on ? 'hop' : '') + '"><rect x="-26" y="4" width="52" height="38" rx="9"' + S('#99D6D1', 4) + '/>' + ln('M-26 16l-16 ' + (on ? -18 : 14) + 'M26 16l16 ' + (on ? -18 : 14) + 'M-12 42v8M12 42v8M0 -42v-10', 5) + '<circle cy="-53" r="5"' + S('#F3A69C', 3) + '/><rect x="-32" y="-42" width="64" height="44" rx="12"' + S('#FBE27D', 4) + '/>' + (on ? ln('M-20 -24q5 -8 10 0M10 -24q5 -8 10 0') + '<ellipse cy="-11" rx="8" ry="7"' + S('#A92B1E', 3) + '/>' : ln('M-20 -24h10M10 -24h10M-6 -12h12')) + '<circle cy="22" r="8"' + S(on ? '#F58A6B' : '#fff', 3) + '/></g>' + (on ? '<g class="fk">' + ln('M-44 -28v-18l12 -4v16M40 -34v-16l12 -4v14', 3) + '<circle cx="-47" cy="-27" r="4"/><circle cx="37" cy="-33" r="4"/></g>' : ''); },
  bath: function (on) { return who('bather', 0, 38, .62, on ? 'glad' : 'sad', {tone: 'pink', body: 'blob', top: 'leaf', eyes: 2}) + '<path d="M-54 8h108l-10 34q-4 6 -12 6h-64q-8 0 -12 -6z"' + S('#fff', 4) + '/><path d="M-46 12h92l-2 9h-88z" fill="' + (on ? '#F6AC80' : '#A6CBEE') + '"/>' + ln('M-32 48v4M32 48v4', 7) + (on ? '<g class="fk">' + ln('M-38 -4q-7 -10 0 -18t0 -16M38 -4q-7 -10 0 -18t0 -16', 3.5, '#F58A4B') + '</g>' : ''); },
  ride: function (on) { return ln('M0 -30V46M-40 48h80', 6) + '<g class="' + (on ? 'sway' : '') + '">' + ln('M-32 -22V20M32 -22V20', 3) + who('rideA', -32, 34, .32, on ? 'glad' : 'sleep', {tone: 'purple', body: 'blob', eyes: 2}) + who('rideB', 32, 34, .32, on ? 'glad' : 'sleep', {tone: 'teal', body: 'box', eyes: 2}) + '</g><path d="M0 -52L52 -24H-52z"' + S('#F5B8D3', 4) + '/><path d="M0 -52L18 -24H-18z" fill="#fff" stroke="' + INK + '" stroke-width="3"/><path d="M-52 -24h104v8h-104z"' + S('#FBE27D', 3) + '/>'; },
  lift: function (on) { return ln('M-44 50V-50H44V50', 6) + ln('M0 -50V' + (on ? -34 : 4), 4) + '<g class="up" transform="translate(0 ' + (on ? -36 : 0) + ')">' + who('lifted', 0, 38, .42, on ? 'glad' : 'happy', {tone: 'green', body: 'bean', top: 'cat', eyes: 2}) + '<path d="M-26 22h52l-6 26h-40z"' + S('#D9B992', 4) + '/>' + ln('M-24 32h48', 2.500) + '</g><circle cy="-50" r="8"' + S('#FBE27D') + '/>'; },
  scoot: function (on) { return ln('M-30 36L30 36M28 36L16 -36h-16M-30 36', 7) + '<path d="M-26 30h46v-12h-40z"' + S('#F5B8D3') + '/>' + wheel(-32, 38, 13, '#C6D0D9', 2) + wheel(32, 38, 13, '#C6D0D9', 2) + '<rect x="-46" y="-34" width="40" height="42" rx="7"' + S('#fff', 3.5) + '/><rect x="-40" y="' + (on ? -28 : -2) + '" width="28" height="' + (on ? 30 : 4) + '" rx="3" fill="' + (on ? '#4FA86A' : '#F58A6B') + '"/>' + bolt(-26, -12, .9); },
  plant: function (on) { return '<path d="M-26 14h52l-7 36h-38z"' + S('#F6AC80', 4) + '/><path d="M-31 6h62v11h-62z"' + S('#F6AC80', 4) + '/>' + ln('M0 6V' + (on ? -28 : -6), 5, '#22693C') + '<path d="M0 -4q-24 4 -30 -16 24 -6 30 16zM0 -10q24 4 30 -16 -24 -6 -30 16z"' + S('#8FCB9F', 3) + '/>' + (on ? '<g transform="translate(0 -36)">' + [0, 1, 2, 3, 4].map(function (i) { return '<ellipse transform="rotate(' + i * 72 + ')" cy="-11" rx="7" ry="10"' + S('#F5B8D3', 2.500) + '/>'; }).join('') + '<circle r="6"' + S('#FBE27D', 2.500) + '/></g>' : ''); }
};
function icon(p, x, y, r) { // a socket: one colour and one sign for each way energy moves
  var i = {rad: ln('M0 -7V7M-7 0H7M-5 -5L5 5M5 -5L-5 5', 2.600), ele: '<path transform="scale(.62)" d="' + BOLT + '" fill="' + INK + '"/>', mec: '<circle r="6" fill="none" stroke="' + INK + '" stroke-width="4" stroke-dasharray="3.100 1.600"/><circle r="2.200" fill="' + INK + '"/>', hea: ln('M-4 7q-5 -4 0 -7t0 -7M4 7q-5 -4 0 -7t0 -7', 2.600)}[p];
  return '<g transform="translate(' + x + ' ' + y + ') scale(' + r / 12 + ')"><circle r="12" fill="' + PATH[p][1] + '" stroke="' + INK + '" stroke-width="2.600"/>' + i + '</g>';
}
function tag(p) { return '<svg viewBox="-14 -14 28 28" class="nrl-i">' + icon(p, 0, 0, 12) + '</svg>'; }

/* ── rounds ── */
function chains(src, k, lvl) { // every chain of k machines from a source to any goal
  var out = [], keys = Object.keys(MACH).filter(function (m) { return lvl !== 'bronze' || m !== 'tank'; });
  (function go(p, way) {
    if (p.length === k) { Object.keys(GOAL).forEach(function (g) { if (GOAL[g].i === way && (way !== SRC[src].o || way === 'mec') && !(g === 'scoot' && p[k - 1] === 'batt') && !(src === 'sun' && g === 'plant')) out.push({src: src, p: p.slice(), goal: g}); }); return; }
    keys.forEach(function (m) { if (MACH[m].i === way && p.indexOf(m) < 0 && SILLY.indexOf((p[p.length - 1] || '') + ' ' + m) < 0) go(p.concat(m), MACH[m].o); });
  })([], SRC[src].o); return out.filter(function (c) { return !(c.goal === 'lift' && c.p.length > 2 && c.p.indexOf('ball') >= 0); });
}
function run(ids, src, goal, total, eff) { // honest flow: amounts after each machine; stops at the first machine that cannot take the energy in
  var a = [total], way = SRC[src].o, i; for (i = 0; i < ids.length; i++) { var M = MACH[ids[i]]; if (!M || M.i !== way) return {a: a, stop: i, way: way}; var x = a[i], y = Math.round(x * eff(i)); if (total <= 20 && y >= x && x > 1) y = x - 1; a.push(y); way = M.o; }
  return {a: a, stop: GOAL[goal].i === way ? -1 : ids.length, way: way};
}
function make(r, lv, code, st) {
  var t = code.replace(/\d/, ''), k = +(code.match(/\d/) || [1])[0], m = {t: t, lv: lv, put: [], slips: 0, tags: {}, tool: null, total: lv === 'bronze' ? 20 : 100}, c, z;
  if (t === 'cold') { m.hot = st.cold == null ? r.chance(.5) : !st.cold; st.cold = m.hot; m.k = 0; return m; }
  for (z = 0; z < 900; z++) {
    var ks = Object.keys(SRC).filter(function (s) { return (lv !== 'bronze' || !SRC[s].lv) && (z > 500 || st.src.slice(-5).indexOf(s) < 0); }), src = r.pick(ks), all = chains(src, k, lv).filter(function (c) { return z > 500 || st.goal.slice(-3).indexOf(c.goal) < 0; }); if (!all.length) continue; c = r.pick(all);
    if (st.last && c.p.join() === st.last) continue;
    if (t === 'fix') { m.total = 100; var f = fixes(c, m.total); if (f[0].v - f[1].v < 2 || f[0].v - f.base < 4) continue; m.needJ = f[0].v; m.base = f.base; m.extra = decoys(r, c, k, m.needJ); if (!m.extra) continue; }
    if (t === 'best') { if (c.p.some(function (p) { return !MACH[p].m; })) continue; m.total = r.pick([400, 600, 800, 1000]); m.models = {}; c.p.forEach(function (p) { var e = r.sample(MACH[p].m, 2).sort().reverse(); m.models[p] = e; }); if (!combos(c, m).every(function (v) { return v % 1 === 0; })) continue; m.needJ = Math.max.apply(0, combos(c, m)); }
    if (t === 'split') { if (c.p.some(function (p) { return !MACH[p].m; })) continue; m.total = r.pick(lv === 'gold' ? [400, 600, 800, 1000] : [100, 200]); m.eff = c.p.map(function (p) { return r.pick(MACH[p].m); }); var a = [m.total]; m.eff.forEach(function (e, i) { a.push(Math.round(a[i] * e * 1000) / 1000); }); m.sp = m.total / 20; if (a.some(function (v) { return v % m.sp; }) || k > 1 && (m.eff[0] === m.eff[1] || a[2] === 0)) continue; m.ans = a; }
    if (t === 'power') { if (c.p.some(function (p) { return !MACH[p].m; })) continue; m.eff = [r.pick(MACH[c.p[0]].m)]; m.P = r.pick([20, 40, 50, 60, 80, 100, 200]); m.time = r.pick([5, 8, 10, 12, 15, 20, 25, 30]); m.needJ = m.P * m.eff[0] * m.time; if (m.needJ % 10 || m.P * m.eff[0] % 1 || st.time === m.time) continue; st.time = m.time; }
    break;
  }
  m.src = c.src; m.goal = c.goal; m.sol = c.p; m.k = k; st.src.push(m.src); st.goal.push(m.goal); st.last = c.p.join(); m.effs = m.eff;
  if (t === 'split' || t === 'power') { m.put = c.p.slice(); m.fixed = 1; return m; }
  if (t === 'best') { m.tray = []; c.p.forEach(function (p) { m.models[p].forEach(function (e, j) { var big = j ? r.pick([300, 400, 500]) : r.pick([20, 40, 60, 80, 100]), z = 0; while (big * e % 1 && z++ < 9) big += 20; if (big * e % 1) big = 100; m.tray.push({id: p, e: e, i: big, u: Math.round(big * e)}); }); }); m.tray = r.shuffle(m.tray); return m; }
  var ways = Object.keys(MACH).filter(function (p) { return c.p.indexOf(p) < 0 && (lv !== 'bronze' || p !== 'tank'); });
  m.tray = r.shuffle(c.p.concat(m.extra || r.sample(ways, lv === 'bronze' ? (k === 1 ? 2 : 3) : k === 3 ? 4 : 4))).map(function (p) { return {id: p}; });
  m.ask = t === 'fix' ? [] : lv === 'bronze' && st.n === 0 ? ['src'] : lv === 'bronze' && st.n === 1 ? ['goal'] : ['src', 'goal'];
  m.opts = {}; m.ask.forEach(function (w) { var o = w === 'src' ? SRC[m.src] : GOAL[m.goal]; m.opts[w] = r.shuffle([o.s].concat(o.w)); });
  return m;
}
function effOf(id, tool) { var M = MACH[id]; return tool && M[tool] || M.e; }
function fixes(c, total) { // every tool on every machine, best first
  var o = [], v = function (at, tl) { return run(c.p, c.src, c.goal, total, function (i) { return effOf(c.p[i], i === at ? tl : null); }).a.slice(-1)[0]; };
  c.p.forEach(function (p, i) { ['oil', 'jacket'].forEach(function (tl) { o.push({i: i, tl: tl, v: v(i, tl)}); }); }); o.sort(function (a, b) { return b.v - a.v; }); o.base = v(-1); return o;
}
/* a repair round has one target in joules, so no other chain from the tray may miss it for ever or reach it without a tool */
function decoys(r, c, k, need) {
  function fair(set) {
    var ok = true; (function go(p, way) {
      if (!ok) return; if (p.length === k) { if (GOAL[c.goal].i !== way || p.join() === c.p.join()) return; var f = fixes({p: p, src: c.src, goal: c.goal}, 100); ok = f.base < need && f.filter(function (z) { return z.v >= need; }).length === 1; return; }
      set.forEach(function (x) { if (p.indexOf(x) < 0 && MACH[x].i === way) go(p.concat(x), MACH[x].o); });
    })([], SRC[c.src].o); return ok;
  }
  var ways = Object.keys(MACH).filter(function (p) { return c.p.indexOf(p) < 0; }), z, d; for (z = 0; z < 60; z++) { d = r.sample(ways, z < 40 ? 4 : 3); if (fair(c.p.concat(d))) return d; } return null;
}
function combos(c, m) { var o = [m.total]; c.p.forEach(function (p) { var q = []; o.forEach(function (x) { m.models[p].forEach(function (e) { q.push(Math.round(x * e * 1e4) / 1e4); }); }); o = q.concat(o.filter(function (x) { return x % 1; })); }); return o; }

function start(g) {
  var W = g.W, H = g.H, wide = g.wide, n = 0, bad = [], m, busy = true, sel = 0, st = {src: [], goal: [], n: 0}, nodes = [], open = null, res = null,
    F = wide ? {y: 306, mx: 84, end: 432, x0: 60, x1: 1140} : {y: 336, mx: 50, end: 424, x0: 26, x1: 394}, sc = wide ? 1.180 : .82;
  var sv = g.svg('<g class="bg"></g><g class="flow"></g><g class="link"></g><g class="nd"></g><g class="balls"></g>'), q = function (s) { return sv.querySelector(s); }, bg = q('.bg'), flow = q('.flow'), link = q('.link'), nd = q('.nd'), balls = q('.balls');
  var tags = g.div('nrl-tags', '', 0, 0), tray = g.div('nrl-tray', '', wide ? 20 : 6, wide ? 474 : 452, wide ? 1160 : 408, wide ? 118 : 184);

  /* ── the scene ── */
  function place() {
    var N = m.k + 2, i; nodes = [];
    if (wide) { var d = Math.min(270, 1010 / (N - 1)); for (i = 0; i < N; i++) nodes.push({x: 600 + (i - (N - 1) / 2) * d, y: 202}); }
    else if (N <= 3) for (i = 0; i < N; i++) nodes.push({x: 64 + i * 146, y: 176}); else for (i = 0; i < N; i++) nodes.push(i < 3 ? {x: 66 + i * 144, y: 112} : {x: 354 - (i - 3) * 144, y: 250});
    nodes.forEach(function (p, i) { p.fx = wide ? p.x : 40 + i * 340 / (N - 1); });
  }
  function scenery() {
    var gy = wide ? 262 : N3() ? 218 : 292, s = '<rect x="-700" y="-700" width="' + (W + 1400) + '" height="' + (H + 1400) + '" fill="#BFE6F7"/><circle cx="' + W * .5 + '" cy="' + (gy + 40) + '" r="' + (wide ? 330 : 230) + '" fill="#FFF6D2" opacity=".75"/>', r = L.rng('scene' + n), cl = function (x, y, k) { return '<g class="nrl-dr"><path transform="translate(' + x + ' ' + y + ') scale(' + k + ')" d="M-52 14c-16 0 -20 -22 -2 -25 0 -22 30 -26 38 -9 14 -12 36 0 32 16 20 -2 22 19 6 19z"' + S('#fff', 3) + '/></g>'; };
    s += cl(W * .27, wide ? 46 : 30, wide ? .8 : .45) + cl(W * .72, wide ? 66 : 40, wide ? 1 : .5) + cl(-160, 90, 1) + cl(W + 160, 60, 1.100);
    s += '<path d="M-700 ' + (gy - 40) + 'q180 -110 360 -30t330 -40 300 30 320 -50 320 40 380 -30 330 40v700H-700z"' + S('#A9DEC0', 3) + '/><path d="M-700 ' + (gy - 10) + 'q240 -70 520 -20t480 -10 460 10 440 -20 700 20v700H-700z"' + S('#8FD0A5', 3) + '/>';
    [[-520, 1], [-300, 0], [-60, 1], [wide ? 190 : 140, 0], [wide ? 455 : 286, 1], [wide ? 745 : 380, 0], [wide ? 1010 : 520, 1], [1260, 0], [1430, 1]].forEach(function (t, i) { var x = t[0], y = gy - 26 - i % 3 * 8, k = wide ? .85 : .5; if (m.k && nodes.some(function (p) { return Math.abs(p.x - x) < (wide ? 78 : 44); })) return; s += '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')">' + ln('M0 0V-30', 7) + (t[1] ? '<path d="M-30 -26L0 -96L30 -26z"' + S('#4FA878', 3.5) + '/>' : '<circle cy="-54" r="30"' + S(['#F5B8D3', '#FBE27D', '#F6AC80'][i % 3], 3.5) + '/>') + '</g>'; });
    // bunting
    if (wide) { s += ln('M-120 -6Q300 60 600 14T1320 -6', 3); for (var i = 0; i < 26; i++) { var u = i / 25, x = -120 + 1440 * u, y = x < 600 ? 14 + 28 * Math.sin((x + 120) / 720 * Math.PI) - 12 : 14 - 14 * Math.sin((x - 600) / 720 * Math.PI); s += '<path d="M' + (x - 10) + ' ' + y + 'h20l-10 19z"' + S(['#F5B8D3', '#FBE27D', '#99D6D1', '#CDB6F1', '#F6AC80'][i % 5], 2) + '/>'; } }
    // the ground is cut open: the flow bar is drawn inside it
    if (!wide && !N3()) s += '<rect x="-60" y="' + 153 + '" width="540" height="14"' + S('#D9B992', 3) + '/>';
    s += '<path d="M-700 ' + gy + 'H' + (W + 700) + 'V1400H-700z"' + S('#E9BE8C', 4) + '/><path d="M-700 ' + gy + 'H' + (W + 700) + 'v' + (wide ? 27 : 20) + 'H-700z"' + S('#6DBB85', 4) + '/>';
    for (i = 0; i < 26; i++) s += '<ellipse cx="' + r.int(-500, W + 500) + '" cy="' + r.int(gy + 40, H + 60) + '" rx="' + r.int(6, 16) + '" ry="' + r.int(4, 8) + '" fill="#C98B4E" opacity=".45"/>';
    if (m.k) { s += '<rect x="' + (wide ? 24 : 6) + '" y="' + (F.y - 11) + '" width="' + (wide ? 1152 : 408) + '" height="' + (F.end - F.y + (wide ? 44 : 34)) + '" rx="18"' + S('#FFFDF6', 3.5) + '/><path d="M' + (wide ? 26 : 8) + ' ' + F.end + 'h' + (wide ? 1148 : 404) + 'v' + (wide ? 16 : 8) + 'q0 16 -16 16h' + (wide ? -1116 : -372) + 'q-16 0 -16 -16z" fill="#FBD9C6"/>'; }
    bg.innerHTML = s;
  }
  function N3() { return m.k + 2 <= 3; }
  function art(id, i, on) { var p = nodes[i], k = sc; return '<g transform="translate(' + p.x + ' ' + p.y + ') scale(' + k + ')" class="' + (on ? 'run' : '') + '" data-n="' + i + '">' + ART[id](on) + '</g>'; }
  function label(p, t, y, dark) { return '<text x="' + p.x + '" y="' + (p.y + (y || (wide ? 81 : 57))) + '" text-anchor="middle" font-size="' + (wide ? 19 : 14.500) + '" font-weight="700" class="nrl-t">' + t + '</text>'; }
  function draw(live) { // live: how many nodes are working
    var s = '', i, id, lv = live == null ? 0 : live, last = m.k + 1, plug = function (p, side, way) { return icon(way, p.x + side * (wide ? 76 : 50), p.y + (wide ? 44 : 32), wide ? 15 : 11); };
    s += art(m.src, 0, lv > 0) + label(nodes[0], SRC[m.src].n);
    for (i = 0; i < m.k; i++) {
      id = m.put[i] && (m.put[i].id || m.put[i]); var p = nodes[i + 1], w = 62 * sc;
      if (!id) s += '<g class="slot' + (i === sel ? ' on' : '') + '" data-s="' + i + '"><rect x="' + (p.x - w) + '" y="' + (p.y - w) + '" width="' + 2 * w + '" height="' + (w + 50 * sc) + '" rx="16" fill="#fff" fill-opacity=".82" stroke="' + INK + '" stroke-width="' + (i === sel ? 4 : 3) + '" stroke-dasharray="11 9"/><text x="' + p.x + '" y="' + (p.y + 10) + '" text-anchor="middle" font-size="' + (wide ? 44 : 32) + '" font-weight="700" fill="#5C6366">?</text></g>';
      else { s += '<g class="slot" data-s="' + i + '"><rect x="' + (p.x - w) + '" y="' + (p.y - w) + '" width="' + 2 * w + '" height="' + 2 * w + '" fill="transparent"/>' + art(id, i + 1, lv > i + 1) + (m.tool && m.tool.at === i ? toolArt(m.tool.t, p.x + 38 * sc, p.y - 46 * sc, .62 * sc) : '') + '</g>' + label(p, MACH[id].n + (m.effs || m.t === 'best' ? '' : '')); if (m.effs) s += '<text x="' + p.x + '" y="' + (p.y - (wide ? 76 : 50)) + '" text-anchor="middle" font-size="' + (wide ? 21 : 16) + '" font-weight="700" class="nrl-t">' + Math.round(m.effs[i] * 100) + '% efficient</text>'; }
    }
    s += art(m.goal, last, lv > last) + label(nodes[last], GOAL[m.goal].n); nd.innerHTML = s;
    s = ''; for (i = 0; i <= m.k; i++) { var a = nodes[i], b = nodes[i + 1], idd = i ? m.put[i - 1] && (m.put[i - 1].id || m.put[i - 1]) : null, way = i ? idd && MACH[idd].o : SRC[m.src].o; s += wire(a, b, way, lv > i, i); } link.innerHTML = s;
    drawTags(); if (!live) sankey(res && res.show ? res.a : null, res ? res.stop : -1);
  }
  /* the way energy travels between two machines */
  function wire(a, b, way, on, i) {
    var dn = b.y > a.y + 9, e = (wide ? 58 : 44), y = a.y + (wide ? 16 : 12), x0 = a.x + (b.x < a.x ? -e : e), x1 = b.x + (b.x < a.x ? e : -e), s, k = b.x < a.x ? -1 : 1, L_ = Math.abs(x1 - x0), c = way ? PATH[way][1] : '#fff';
    if (dn) { x0 = x1 = a.x; var y0 = a.y + 62, y1 = b.y - 44; s = way ? ln('M' + x0 + ' ' + y0 + 'V' + y1, 12) + ln('M' + x0 + ' ' + y0 + 'V' + y1, 6, c) : ln('M' + x0 + ' ' + y0 + 'V' + y1, 3, '#5C6366'); return s + (way ? icon(way, x0 + 26, (y0 + y1) / 2, 11) : ''); }
    if (!way) return '<path d="M' + x0 + ' ' + y + 'H' + x1 + '" stroke="#5C6366" stroke-width="3" stroke-dasharray="4 9" stroke-linecap="round"/>';
    if (way === 'ele') { var d = 'M' + x0 + ' ' + y + 'q' + k * L_ / 2 + ' ' + (wide ? 34 : 16) + ' ' + k * L_ + ' 0'; s = ln(d, 9) + '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="4"' + (on ? ' class="nrl-dash" stroke-dasharray="10 7"' : '') + '/>'; }
    else if (way === 'mec') s = '<rect x="' + Math.min(x0, x1) + '" y="' + (y - 6) + '" width="' + L_ + '" height="12" rx="6"' + S(c, 3) + '/><path d="M' + x0 + ' ' + y + 'H' + x1 + '" stroke="' + INK + '" stroke-width="3" stroke-dasharray="3 9"' + (on ? ' class="nrl-dash"' : '') + '/>';
    else if (way === 'rad') { s = ''; [-13, 3, 19].forEach(function (o) { for (var d = 'M' + x0 + ' ' + (y + o), j = 0, st = L_ / Math.round(L_ / 16); j < Math.round(L_ / 16); j++) d += 'q' + k * st / 2 + ' ' + (j % 2 ? 9 : -9) + ' ' + k * st + ' 0'; s += ln(d, 6) + ln(d, 3, c); }); }
    else { s = '<rect x="' + Math.min(x0, x1) + '" y="' + (y - 11) + '" width="' + L_ + '" height="22" rx="8"' + S('#F9C4B2', 3) + '/>'; for (var d2 = 'M' + x0 + ' ' + y, j2 = 0, s2 = L_ / Math.round(L_ / 14); j2 < Math.round(L_ / 14); j2++) d2 += 'q' + k * s2 / 2 + ' ' + (j2 % 2 ? 9 : -9) + ' ' + k * s2 + ' 0'; s += '<g class="' + (on ? 'fk' : '') + '">' + ln(d2, 3.5, '#D9482F') + '</g>'; }
    return s + icon(way, (x0 + x1) / 2, y - (way === 'rad' ? 32 : 26) * (wide ? 1 : .85), wide ? 14 : 11);
  }
  /* the flow bar: useful energy goes on, the rest turns down into the surroundings. Heights are to scale and always add up. */
  function sankey(a, stop, upto) {
    var s = '', fs = wide ? 19 : 14.500, T = m.total || 1, i, u = F.mx / T, tot = 0, all = a && (upto == null || upto >= m.k + 1), Fx = function (i) { return i > m.k + 1 ? F.x1 : nodes[i].fx; }, guessing = m.t === 'split' && !(res && res.show);
    if (m.t === 'split' && guessing) { a = m.g; stop = -1; }
    if (m.t === 'power' && !a) a = null;
    s += '<text x="' + (wide ? 44 : 16) + '" y="' + (F.end + (wide ? 23 : 17)) + '" font-size="' + fs + '" font-weight="700">Surroundings</text>';
    if (!a) { if (m.t !== 'power') s += '<path d="M' + Fx(0) + ' ' + F.y + 'h' + (wide ? 120 : 62) + 'l' + (wide ? 22 : 12) + ' ' + F.mx / 2 + 'l' + (wide ? -22 : -12) + ' ' + F.mx / 2 + 'h' + (wide ? -120 : -62) + 'z"' + S(PATH[SRC[m.src].o][1], 3) + '/><text x="' + (Fx(0) + (wide ? 64 : 34)) + '" y="' + (F.y + F.mx / 2 + 7) + '" text-anchor="middle" font-size="' + (wide ? 22 : 15.500) + '" font-weight="700">' + m.total + ' J</text>'; flow.innerHTML = s + '<text x="' + (Fx(0) + (wide ? 160 : 84)) + '" y="' + (F.y + (wide ? 50 : 30)) + '" font-size="' + (wide ? 22 : 16) + '" fill="#5C6366">' + (m.t === 'power' ? '' : (wide ? 'Where will the ' + m.total + ' J go? Build the chain to find out.' : 'Where will it go?')) + '</text>' + (m.t === 'power' ? facts() : ''); return; }
    for (i = 0; i < a.length; i++) {
      if (upto != null && i > upto) break; var h = Math.max(a[i] * u, a[i] > 0 ? 3 : 0), x0 = Fx(i), way = i ? MACH[m.put[i - 1].id || m.put[i - 1]].o : SRC[m.src].o, x1 = i < a.length - 1 ? Fx(i + 1) : stop === i ? Fx(i + 1) - (wide ? 66 : 30) : Fx(i + 1); if (upto != null && i === upto) x1 = Math.min(x1, x0 + (wide ? 120 : 50));
      s += '<path d="M' + x0 + ' ' + F.y + 'H' + x1 + 'v' + h + 'H' + x0 + 'z"' + S(PATH[way][1], 3) + '/>'; var tx = (x0 + x1) / 2 + (i ? (wide ? 34 : 10) : 0);
      s += '<text x="' + tx + '" y="' + (h > fs + 6 ? F.y + h / 2 + fs * .36 : F.y + h + fs + 1) + '" text-anchor="middle" font-size="' + (wide ? 22 : 15.500) + '" font-weight="700" class="' + (h > fs + 6 ? '' : 'nrl-t') + '">' + a[i] + ' J</text>';
      if (i) { var w = a[i - 1] - a[i], hw = Math.max(w * u, w ? 3 : 0), yt = F.y + h, X1 = x0 + (wide ? 12 : 5), X2 = X1 + hw; tot += w; if (w) { s += '<path d="M' + x0 + ' ' + yt + 'H' + X1 + 'Q' + X2 + ' ' + yt + ' ' + X2 + ' ' + (yt + hw) + 'V' + (F.end - 8) + 'h7L' + (X1 + X2) / 2 + ' ' + (F.end + 8) + 'L' + (X1 - 7) + ' ' + (F.end - 8) + 'H' + X1 + 'V' + (yt + hw) + 'H' + x0 + 'z"' + S('#F9B9A4', 3) + '/><text x="' + (X2 + (wide ? 13 : 6)) + '" y="' + (F.end - (wide ? 14 : 9)) + '" font-size="' + (wide ? 20 : 14.500) + '" font-weight="700" class="nrl-t" fill="#A92B1E">' + w + ' J</text>'; } }
      if (m.t === 'split' && guessing && i === sel + 1) s += '<circle class="nrl-kn" cx="' + (x0) + '" cy="' + (F.y + h) + '" r="' + (wide ? 15 : 13) + '"' + S('#fff', 3.5) + '/>' + ln('M' + x0 + ' ' + (F.y + h - 7) + 'v14M' + (x0 - 4) + ' ' + (F.y + h - 4) + 'l4 -4 4 4M' + (x0 - 4) + ' ' + (F.y + h + 4) + 'l4 4 4 -4', 2.500);
    }
    if (all && stop < 0) s += '<text x="' + (wide ? 1160 : 404) + '" y="' + (F.end + (wide ? 23 : 17)) + '" text-anchor="end" font-size="' + fs + '" font-weight="700">' + a[a.length - 1] + ' J' + (wide ? ' to the goal' : '') + ' + ' + tot + ' J spread out = ' + m.total + ' J</text>';
    flow.innerHTML = s;
  }
  function facts() { // power rounds: what the machine takes in each second
    var M = MACH[m.put[0]], x = wide ? 600 : 210, y = F.y + (wide ? 40 : 24), f = wide ? 25 : 16.500; return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="' + f + '"><tspan font-weight="700">' + M.n + ':</tspan> takes in ' + m.P + ' J each second (' + m.P + ' W)</text><text x="' + x + '" y="' + (y + f * 1.500) + '" text-anchor="middle" font-size="' + f + '">' + Math.round(m.eff[0] * 100) + '% of it is useful. The goal needs exactly <tspan font-weight="700">' + m.needJ + ' J</tspan>.</text>';
  }
  function drawTags() {
    var h = ''; if (!m.k) { tags.innerHTML = ''; return; }
    ['src', 'goal'].forEach(function (w) {
      var i = w === 'src' ? 0 : m.k + 1, p = nodes[i], o = w === 'src' ? SRC[m.src] : GOAL[m.goal], tw = wide ? 226 : 136, x = p.x - tw / 2, y = p.y - (wide ? 184 : 102); if (!wide && !N3() && w === 'goal') { x = p.x - 60 - tw; y = p.y - 34; } if (!wide) x = Math.max(4, Math.min(W - tw - 4, x));
      var ask = m.ask && m.ask.indexOf(w) >= 0, v = m.tags[w], lab = w === 'src' ? 'Store that empties' : o.end ? 'Store it ends up in' : 'Store that fills';
      if (w === 'goal' && m.needJ && m.t !== 'power') { h += '<div class="nrl-need" style="left:' + x + 'px;top:' + y + 'px;width:' + tw + 'px"><small>Needs at least</small><b>' + m.needJ + ' J</b></div>'; return; }
      if (!ask) return;
      h += '<button type="button" class="nrl-tag' + (open === w ? ' on' : '') + (m.badTag === w ? ' no' : '') + '" data-tag="' + w + '" style="left:' + x + 'px;top:' + y + 'px;width:' + tw + 'px"><small>' + lab + '</small><b>' + (v || '?') + '</b><i><u style="width:' + (w === 'src' ? 100 - (m.lvl || 0) * 100 : (m.lvl || 0) * 100) + '%"></u></i></button>';
    }); tags.innerHTML = h;
  }
  function toolArt(t, x, y, k) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')">' + {oil: '<path d="M-22 26V-6q0 -10 10 -10H8q10 0 10 10V26z"' + S('#FBE27D', 4) + '/><path d="M-8 -16l4 -12h8l4 12z"' + S('#C6D0D9', 3) + '/>' + ln('M18 0l22 -18', 7) + '<path d="M42 -10q8 12 0 14 -8 -2 0 -14z"' + S('#F6AC80', 2.500) + '/>', jacket: '<path d="M-14 -24q14 10 28 0l22 12 -8 20 -10 -4V28H-18V4l-10 4 -8 -20z"' + S('#CDB6F1', 4) + '/>' + ln('M0 -18V28M-12 0h8M4 0h8M-12 12h8M4 12h8', 2.500), paint: '<path d="M-22 -10h44l-5 38h-34z"' + S('#fff', 4) + '/><path d="M-22 -10q22 -14 44 0 -2 12 -8 8 -4 14 -10 2 -8 10 -14 0 -8 4 -12 -10z"' + S('#F3A69C', 3.5) + '/>'}[t] + '</g>'; }

  /* ── the tray: machines, store choices, tools, dials ── */
  function trayDraw() {
    var h = '', full = filled(), go = '<button type="button" class="llg-key llg-key--main nrl-go' + (ready() ? ' rdy' : '') + '" data-go' + (ready() ? '' : ' disabled') + '>Start!</button>'; tray.className = 'nrl-tray';
    if (busy) { tray.innerHTML = ''; return; }
    if (m.t === 'cold') { tray.classList.add('cold'); tray.innerHTML = coldTray() + go; return; }
    if (open) { h = '<div class="nrl-q"><b>' + (open === 'src' ? 'Which store empties?' : GOAL[m.goal].end ? 'Where does the energy end up?' : 'Which store fills?') + '</b><div>' + m.opts[open].map(function (o) { return '<button type="button" class="llg-key" aria-pressed="' + (m.tags[open] === o) + '" data-st="' + o + '">' + o.charAt(0).toUpperCase() + o.slice(1) + '</button>'; }).join('') + '</div></div>' + go; }
    else if (m.t === 'split') { var a = m.g; h = '<div class="nrl-dial"><b>' + MACH[m.put[sel]].n + ':</b><button type="button" class="llg-key" data-d="-1" aria-label="Less useful">−</button><em>' + a[sel + 1] + ' J useful</em><button type="button" class="llg-key" data-d="1" aria-label="More useful">+</button>' + (m.k > 1 ? '<button type="button" class="llg-key" data-swap>' + (sel ? '← ' + MACH[m.put[0]].n : MACH[m.put[1]].n + ' →') + '</button>' : '') + '</div>' + go; }
    else if (m.t === 'power') h = '<div class="nrl-dial"><b>Run it for</b><button type="button" class="llg-key" data-d="-5" aria-label="5 seconds less">−5</button><button type="button" class="llg-key" data-d="-1" aria-label="1 second less">−1</button><em>' + m.set + ' s</em><button type="button" class="llg-key" data-d="1" aria-label="1 second more">+1</button><button type="button" class="llg-key" data-d="5" aria-label="5 seconds more">+5</button></div>' + go;
    else if (m.phase === 'tool') h = ['oil', 'jacket', 'paint'].map(function (t) { return '<button type="button" class="nrl-tile tool' + (m.pick === t ? ' sel' : '') + '" data-tl="' + t + '"><svg viewBox="-44 -36 96 72">' + toolArt(t, 0, 0, 1) + '</svg><b>' + TOOL[t].n + '</b><small>' + TOOL[t].d + '</small></button>'; }).join('') + go;
    else { tray.classList.toggle('many', m.tray.length > 5); h = m.tray.map(function (t, i) { var M = MACH[t.id], used = m.put.indexOf(t) >= 0, sig = !t.e && (g.level === 'bronze' || m.slips); return '<button type="button" class="nrl-tile' + (t.e ? ' data' : sig ? ' sig' : '') + (used ? ' used' : '') + '" data-i="' + i + '"' + (used ? ' disabled' : '') + '><svg viewBox="-60 -58 120 112">' + ART[t.id]() + '</svg><b>' + M.n + '</b>' + (t.e ? '<small>' + t.i + ' J in<br><strong>' + t.u + ' J useful</strong></small>' : sig ? '<span>' + tag(M.i) + '<i>→</i>' + tag(M.o) + '</span>' : '') + '</button>'; }).join('') + go; }
    tray.innerHTML = h;
  }
  function filled() { for (var i = 0; i < m.k; i++) if (!m.put[i]) return false; return true; }
  function ready() { return m.t === 'cold' ? m.dir != null && m.wrap != null : filled() && (!m.ask || m.ask.every(function (w) { return m.tags[w]; })) && !(m.phase === 'tool' && !m.tool); }
  function tell() {
    var t; if (m.t === 'cold') t = m.dir == null ? 'Which way will energy move?' : m.wrap == null ? 'Now choose a cover to keep it ' + (m.hot ? 'hot.' : 'cold.') : 'Ready? Press Start.';
    else if (open) t = 'Name the store on the glowing tag.'; else if (m.t === 'split') t = 'Drag the knob: how much is useful, how much spreads out?'; else if (m.t === 'power') t = 'How long must it run? Set the time.';
    else if (m.phase === 'tool') t = m.tool ? 'Ready? Press Start.' : m.pick ? 'Now tap the machine that needs it.' : 'Too much is wasted. Choose a tool, then a machine.';
    else if (!filled()) t = m.t === 'best' ? 'Choose the best machines to ' + GOAL[m.goal].t + '.' : 'Choose ' + (m.k > 1 ? 'machines' : 'a machine') + ' to ' + GOAL[m.goal].t + '.'; else t = 'Ready? Press Start.'; g.say(t);
  }
  function refresh() { if (m.t === 'cold') coldDraw(); else draw(); trayDraw(); tell(); }

  /* ── play ── */
  function next() {
    if (n >= ROUNDS) return g.end({line: 'You got ' + (ROUNDS - bad.length) + ' of ' + ROUNDS + ' relays right first time.', pic: '<svg viewBox="-70 -76 140 136"><g class="run">' + ART.robot(true) + '</g></svg>'});
    st.n = n; m = make(g.rng, g.level, PLAN[g.level][n], st); sel = 0; open = null; res = null; busy = false; balls.innerHTML = ''; if (m.k) place(); else nodes = [];
    if (m.t === 'split') { m.g = [m.total]; for (var i = 0; i < m.k; i++) m.g.push(Math.floor(m.g[i] / 2 / m.sp) * m.sp); } if (m.t === 'power') m.set = 1;
    g.dots(n, ROUNDS, bad); scenery(); flow.innerHTML = link.innerHTML = nd.innerHTML = ''; if (m.t === 'cold') tags.innerHTML = ''; refresh();
  }
  function autoOpen() { open = null; if (filled() && m.ask) m.ask.some(function (w) { if (!m.tags[w]) { open = w; return true; } }); }
  function putTile(i, slot) {
    var t = m.tray && m.tray[i]; if (busy || !t || m.phase === 'tool' || m.put.indexOf(t) >= 0) return; if (slot == null) slot = m.put[sel] ? firstEmpty() : sel; if (slot < 0 || slot >= m.k) return;
    m.put[slot] = t; g.sfx('pop'); res = null; sel = firstEmpty(); if (sel < 0) sel = 0; autoOpen(); refresh();
  }
  function firstEmpty() { for (var i = 0; i < m.k; i++) if (!m.put[i]) return i; return -1; }
  function tapSlot(i) {
    if (busy || g.paused) return; if (m.t === 'split') { sel = i; refresh(); return; } if (m.fixed) return;
    if (m.phase === 'tool') { if (m.pick) { m.tool = {t: m.pick, at: i}; g.sfx('coin'); refresh(); } return; }
    if (m.put[i]) { m.put[i] = null; res = null; g.sfx('tick'); } sel = i; open = null; refresh();
  }
  function dial(d) { if (busy) return; if (m.t === 'power') m.set = Math.max(1, Math.min(60, m.set + d)); else if (m.t === 'split') setSplit(m.g[sel + 1] + d * m.sp); g.sfx('tick'); refresh(); }
  function setSplit(v) { var a = m.g; v = Math.max(0, Math.min(a[sel], Math.round(v / m.sp) * m.sp)); if (v === a[sel + 1]) return; a[sel + 1] = v; m.touched = 1; if (!sel && m.k > 1) a[2] = Math.min(a[2], v); refresh(); }
  function begin() {
    if (busy || g.paused || !ready()) return; busy = true; open = null; m.badTag = null; tray.innerHTML = ''; g.say('Watch the energy move.'); g.sfx('whoosh');
    if (m.t === 'cold') return coldRun();
    var ids = m.put.map(function (t) { return t.id || t; }), eff = function (i) { return m.effs ? m.effs[i] : m.put[i].e || effOf(ids[i], m.tool && m.tool.at === i ? m.tool.t : null); };
    if (m.t === 'power') { m.total = m.P * m.set; }
    res = run(ids, m.src, m.goal, m.total, eff); if (m.t === 'power') res.a[1] = Math.round(m.P * m.set * m.eff[0] * 100) / 100;
    animate().then(function () { res.show = 1; judge(); });
  }
  function clock(f) { return new Promise(function (ok) { var t = 0, off = g.loop(function (dt) { t += dt; if (f(t)) { off(); ok(); } }); }); }
  /* 20 balls stand for the whole energy: some drop out at each machine, none disappears */
  function animate() {
    var B = 20, a = res.a, end = [], i, j, lastNode = res.stop < 0 ? m.k + 1 : res.stop, SEG = .85, live = 0, s = '';
    for (i = 1; i < a.length; i++) { var cnt = Math.round(B * a[i - 1] / a[0]) - Math.round(B * a[i] / a[0]); for (j = 0; j < cnt; j++) end.push(i); } while (end.length < B) end.push(99); end = L.rng('b' + n).shuffle(end);
    for (j = 0; j < B; j++) s += '<circle r="' + (wide ? 9 : 6.500) + '"' + S('#FFD23F', 2.500) + '/>'; balls.innerHTML = s; var el = balls.children, yb = F.end + (wide ? 16 : 13), seen = {};
    return clock(function (t) {
      var done = true, front = Math.min(lastNode, Math.floor(t / SEG)) + 1;
      for (j = 0; j < B; j++) {
        var tj = Math.max(0, t - j * .045), k = Math.floor(tj / SEG), f = tj / SEG - k, e = end[j], stopAt = Math.min(e, lastNode), x, y, op = 1;
        if (k < stopAt || k === stopAt && res.stop === stopAt && e > stopAt) {
          var A = nodes[k], Z = nodes[k + 1], jam = res.stop === k; if (jam) { f = Math.min(f, .56 - (j % 7) * .035); if (tj / SEG - k < .95) done = false; } else done = false;
          f = f * f * (3 - 2 * f); x = A.x + (Z.x - A.x) * f; y = A.y + (Z.y - A.y) * f + (wide ? 16 : 12) - Math.abs(Math.sin(f * Math.PI)) * (Z.y > A.y + 9 ? 0 : wide ? 24 : 12) - (jam ? (j / 7 | 0) * 14 : 0);
        } else if (e <= lastNode && e < 99) { var N = nodes[e], q2 = Math.min(1, (tj / SEG - e) / .8); if (q2 < 1) done = false; x = N.x + (N.fx + (wide ? 60 : 24) + (j % 5) * (wide ? 15 : 8) - N.x) * q2; y = N.y + 10 + (yb - N.y - 10) * q2 * q2; if (q2 >= 1) op = 0; if (!seen[j] && q2 > 0) { seen[j] = 1; } }
        else { var G = nodes[lastNode]; x = G.x + (j % 5 - 2) * 8; y = G.y + 10; op = Math.max(0, 1 - (tj / SEG - lastNode) * 3); if (op) done = false; }
        el[j].setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')'); el[j].style.opacity = op;
      }
      var lv = Math.min(front, res.stop < 0 ? m.k + 2 : res.stop + 1); if (lv !== live) { live = lv; m.lvl = res.stop < 0 ? Math.max(0, live - m.k - 1) : 0; draw(live); g.sfx('tick'); }
      sankey(a, res.stop, live - 1); if (m.t === 'power' && done) { }
      return done;
    }).then(function () { m.lvl = res.stop < 0 ? 1 : 0; draw(live); sankey(a, res.stop); });
  }

  /* ── what happened and why ── */
  function flowWords() { var a = res.a, w = a[0] - a[a.length - 1]; return a[a.length - 1] + ' J reached the goal and ' + w + ' J spread to the surroundings. Together: ' + a[0] + ' J. None is used up.'; }
  function chainWords() { var x = [SRC[m.src].n]; m.sol.forEach(function (p) { x.push(MACH[p].n.toLowerCase().replace('led', 'LED')); }); return x.join(' → ') + ' → ' + GOAL[m.goal].n.toLowerCase(); }
  function judge() {
    var S0 = SRC[m.src], G0 = GOAL[m.goal], i, id, log, ok = true, title, why, got = res.a[res.a.length - 1];
    if (m.t === 'split') {
      var wrong = -1; for (i = 1; i <= m.k; i++) if (m.g[i] !== m.ans[i]) { wrong = i; break; } var c = function (i) { return Math.round(m.eff[i - 1] * 100) + '% of ' + m.ans[i - 1] + ' J = ' + m.ans[i] + ' J'; };
      log = {q: an(m.put[m.k - 1]) + ' is ' + Math.round(m.eff[m.k - 1] * 100) + '% efficient. It takes in ' + m.ans[m.k - 1] + ' J. How much is useful, and how much spreads out?', a: m.ans[m.k] + ' J useful, ' + (m.ans[m.k - 1] - m.ans[m.k]) + ' J spreads out', why: c(m.k) + '.', skill: 'efficiency'};
      if (wrong < 0) return finish(true, 'The flow adds up.', m.ans.slice(1).map(function (x, k) { return c(k + 1); }).join('. Then ') + '. ' + flowWords(), log);
      var gv = m.g[wrong], In = m.ans[wrong - 1], w = In - m.ans[wrong]; why = '<b>' + MACH[m.put[wrong - 1]].n + ':</b> you set ' + gv + ' J useful. ' + (gv === w ? 'That is the part that spreads out. ' : wrong > 1 && gv === Math.round(m.eff[1] * m.total) ? 'That is a share of the first ' + m.total + ' J, but only ' + In + ' J came in. ' : wrong > 1 && m.g[1] !== m.ans[1] ? '' : '') + 'Efficiency = useful ÷ total, so take ' + Math.round(m.eff[wrong - 1] * 100) + '% of ' + In + ' J.' + (m.slips ? ' That is ' + m.ans[wrong] + ' J.' : '');
      return again('That is not what the machine did.', why, log, function () { sel = wrong - 1; });
    }
    if (m.t === 'power') {
      var use = m.P * m.eff[0], e = got - m.needJ; log = {q: an(m.put[0]) + ' takes in ' + m.P + ' W and is ' + Math.round(m.eff[0] * 100) + '% efficient. How long does it need to give ' + m.needJ + ' J of useful energy?', a: m.time + ' s', why: use + ' J useful each second. ' + m.needJ + ' ÷ ' + use + ' = ' + m.time + ' s.', skill: 'power'};
      if (!e) return finish(true, 'Right on time.', use + ' J useful each second, and ' + use + ' × ' + m.time + ' = ' + m.needJ + ' J. Power = energy ÷ time.', log);
      why = 'In ' + m.set + ' s the goal got ' + got + ' J. It needs ' + m.needJ + ' J. ' + (m.set === Math.round(m.needJ / m.P) ? 'You used all ' + m.P + ' J each second, but only ' + Math.round(m.eff[0] * 100) + '% is useful.' : m.slips ? 'Useful each second: ' + Math.round(m.eff[0] * 100) + '% of ' + m.P + ' = ' + use + ' J. Then divide: ' + m.needJ + ' ÷ ' + use + '.' : 'First find the useful joules each second.');
      return again(e < 0 ? 'It stopped too early.' : 'It ran too long.', why, log);
    }
    log = {q: 'Which machine' + (m.k > 1 ? 's connect ' : ' connects ') + the(S0.n) + ' to ' + the(G0.n) + '?', a: chainWords(), why: '', skill: 'pathways'};
    if (res.stop >= 0) {
      i = res.stop; id = m.put[i] && m.put[i].id; var from = i ? 'The ' + low(m.put[i - 1].id) : S0.n === 'The Sun' || S0.n === 'Wind' ? S0.n : 'The ' + S0.n.toLowerCase(), need = i < m.k ? MACH[id].i : G0.i, to = i < m.k ? (i && m.put[i - 1].id === id ? 'next ' : '') + low(id) : G0.n.toLowerCase();
      log.why = m.sol.map(function (p) { return MACH[p].n + ': in ' + PATH[MACH[p].i][0] + ', out ' + PATH[MACH[p].o][0]; }).join('. ') + '.';
      return again(i < m.k ? 'The ' + to + ' did nothing.' : 'The ' + to + ' got nothing.', from + ' passes energy on <b>' + PATH[res.way][0] + '</b>. The ' + to + ' takes it in <b>' + PATH[need][0] + '</b>. ' + (i < m.k ? 'Choose a machine that takes energy in ' + PATH[res.way][0] + '.' : 'Change the last machine.'), log, function () { if (i < m.k) { m.put[i] = null; sel = i; } else { m.put[m.k - 1] = null; sel = m.k - 1; } });
    }
    if (m.t === 'fix') {
      if (m.phase !== 'tool') { m.phase = 'tool'; m.res0 = res; g.sfx('ok'); return g.feedback({ok: true, title: 'It runs, but not well enough.', why: 'Only ' + got + ' J arrive. The goal needs ' + need_() + ' J. Look at the arrows that turn down: that energy warms the surroundings.', next: 'Cut the waste'}).then(function () { busy = false; balls.innerHTML = ''; refresh(); }); }
      var T = m.tool, M = MACH[m.put[T.at].id], base = m.res0.a, sv = got - base[base.length - 1]; log = {q: 'A ' + M.n.toLowerCase().replace('led', 'LED') + ' wastes energy. Which cuts the waste: oil, a wool jacket or red paint?', a: '', skill: 'waste'};
      var best = fixes({p: m.put.map(function (t) { return t.id; }), src: m.src, goal: m.goal}, m.total)[0], bm = m.put[best.i].id; log.q = 'In the chain ' + chainNow() + ', which tool on which machine saves the most?'; log.a = TOOL[best.tl].n + ' on the ' + low(bm); log.why = best.tl === 'oil' ? 'Oil cuts rubbing between moving parts, so less energy warms the surroundings.' : 'Wool slows energy that leaves hot parts by heating.';
      if (got >= m.needJ) return finish(true, 'Less waste, same total.', log.why + ' Now ' + flowWords(), log);
      return again(sv ? 'Better, but still not enough.' : 'No change at all.', T.t === 'paint' ? 'Paint does not change how much energy spreads out. Think about rubbing and hot parts.' : sv ? 'That saved ' + sv + ' J. A bigger saving is waiting: look for a wide waste arrow that this kind of tool can cut.' : T.t === 'oil' ? 'Oil helps moving parts that rub. That is not where the ' + low(m.put[T.at].id) + ' wastes energy.' : 'A jacket helps hot parts. The ' + low(m.put[T.at].id) + ' is not a hot part of this chain.', log, function () { m.tool = null; m.pick = null; res = m.res0; res.show = 1; });
    }
    if (m.t === 'best') {
      var bestE = m.sol.map(function (p) { return p; }); log = {q: 'Which ' + low(m.sol[0]) + ' is more efficient: ' + m.tray.filter(function (t) { return t.id === m.sol[0]; }).map(function (t) { return t.i + ' J in, ' + t.u + ' J useful'; }).join(', or ') + '?', skill: 'efficiency'}; var bt = m.tray.filter(function (t) { return t.id === m.sol[0]; }).sort(function (a, b) { return b.e - a.e; }); log.a = bt[0].i + ' J in, ' + bt[0].u + ' J useful'; log.why = bt[0].u + ' ÷ ' + bt[0].i + ' = ' + pc(bt[0].e) + ', and ' + bt[1].u + ' ÷ ' + bt[1].i + ' = ' + pc(bt[1].e) + '.';
      if (got >= m.needJ) return finish(true, 'The best team of machines.', m.put.map(function (t, i) { return res.a[i] + ' × ' + pc(t.e) + ' = ' + res.a[i + 1] + ' J'; }).join(', then ') + '. ' + (res.a[0] - got) + ' J spread out.', log);
      var worst = m.put.filter(function (t) { return m.tray.some(function (u) { return u.id === t.id && u.e > t.e; }); })[0]; return again('Only ' + got + ' J arrived. The goal needs ' + m.needJ + ' J.', 'Look at the ' + low(worst.id) + ': ' + worst.u + ' ÷ ' + worst.i + ' = ' + pc(worst.e) + ' efficient. ' + (m.slips ? 'The other one is better.' : 'A bigger number of joules is not the same as a bigger share. Compare useful ÷ total.'), log, function () { m.put[m.put.indexOf(worst)] = null; sel = firstEmpty(); });
    }
    var wt = m.ask.filter(function (w) { return m.tags[w] !== (w === 'src' ? S0.s : G0.s); })[0];
    if (wt || m.tagLog) { var o = (wt || m.tagLog) === 'src' ? S0 : G0, isS = o === S0; log = isS ? {q: 'Which store empties: ' + the(o.n) + '?', a: cap(o.s) + ' store', why: o.y, skill: 'stores'} : {q: (o.end ? 'Where does the energy end up after ' : 'Which store fills: ') + the(o.n) + '?', a: cap(o.s) + ' store' + (o.end ? ' of the surroundings' : ''), why: o.y, skill: 'stores'}; m.tagLog = wt || m.tagLog; }
    if (wt) return again('The chain works! One store has the wrong name.', '“' + cap(m.tags[wt]) + '”? ' + STORE[m.tags[wt]] + ' ' + (m.slips ? o.y : o.h || 'Think about what changes at ' + the(o.n) + '.'), log, function () { m.tags[wt] = null; m.badTag = wt; open = wt; m.keep = 1; });
    log.why = log.why || flowWords(); finish(true, 'It works!', m.k > 1 ? flowWords() : (n % 2 ? G0.y : S0.y) + ' ' + flowWords(), log);
  }
  function an(id) { return (id === 'led' ? 'An ' : 'A ') + low(id); } function need_() { return m.needJ; } function pc(e) { return Math.round(e * 100) + '%'; } function low(id) { return MACH[id.id || id].n.toLowerCase().replace('led', 'LED'); } function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); } function the(s) { return /^The /.test(s) ? 'the ' + s.slice(4) : 'the ' + s.toLowerCase(); }
  function chainNow() { return SRC[m.src].n + ' → ' + m.put.map(low).join(' → ') + ' → ' + GOAL[m.goal].n.toLowerCase(); }
  function again(title, why, log, fix) {
    if (!m.logged) { m.logged = 1; log.ok = false; g.log(log); bad.push(n); } g.no();
    g.wait(300).then(function () { return g.feedback({ok: false, title: title, why: why, next: 'Try again'}); }).then(function () { m.slips++; busy = false; balls.innerHTML = ''; m.lvl = 0; if (m.t !== 'fix') res = null; if (fix) fix(); refresh(); });
  }
  function finish(ok, title, why, log) {
    if (!m.logged) { log.ok = true; g.log(log); } if (m.k) { var p = nodes[m.k + 1]; g.ok(p.x, p.y - 30, 'Yes!'); } else g.ok(W / 2, H * .35, 'Yes!');
    g.wait(600).then(function () { return g.feedback({ok: true, title: title, why: why, next: n === ROUNDS - 1 ? 'Finish' : 'Next relay'}); }).then(function () { n++; next(); });
  }

  /* ── hot soup in the snow, ice cream in a warm room: energy moves from warmer to cooler, and a cover only slows it ── */
  var WRAP = {wool: ['Wool jacket', .1], metal: ['Metal box', .9], none: ['No cover', 1]};
  function coldDraw(t) {
    t = t || 0; var cx = wide ? 600 : 210, cy = wide ? 250 : 215, hot = m.hot, room = hot ? -5 : 25, T0 = hot ? 70 : -10, k = m.wrap ? WRAP[m.wrap][1] : 1, T = room + (T0 - room) * Math.exp(-k * t * 1.900), s = '', gy = cy + (wide ? 92 : 66), z = wide ? 1.900 : 1.350, i, r = L.rng('cold' + n), melt = !hot && T > -2;
    s += '<rect x="-700" y="-700" width="' + (W + 1400) + '" height="1500" fill="' + (hot ? '#A6CBEE' : '#FFE3A6') + '"/>';
    if (hot) { s += '<path d="M-700 ' + (gy - 70) + 'l260 -150 200 120 240 -180 260 170 220 -140 260 160 240 -130 300 150v600H-700z"' + S('#D5E6F7', 3) + '/><path d="M-700 ' + (gy - 4) + 'q400 -40 800 0t800 -6 800 6v900H-700z"' + S('#fff', 4) + '/>'; for (i = 0; i < 46; i++) s += '<circle class="nrl-sn" style="animation-delay:-' + (r() * 6).toFixed(1) + 's" cx="' + r.int(-300, W + 300) + '" cy="' + r.int(-20, gy) + '" r="' + (2 + r() * 4).toFixed(1) + '" fill="#fff"/>'; }
    else { for (i = 0; i < 24; i++) s += '<path d="M' + (-500 + i * 100) + ' -300V' + gy + '" stroke="#FBD07C" stroke-width="34" opacity=".5"/>'; s += '<path d="M' + (cx + (wide ? 250 : 92)) + ' ' + (cy - (wide ? 200 : 180)) + 'h' + (wide ? 200 : 96) + 'v' + (wide ? 140 : 80) + 'h' + (wide ? -200 : -96) + 'z"' + S('#BFE6F7', 5) + '/><circle cx="' + (cx + (wide ? 380 : 150)) + '" cy="' + (cy - (wide ? 140 : 142)) + '" r="' + (wide ? 34 : 18) + '"' + S('#FBD34D') + '/><path d="M-700 ' + gy + 'H' + (W + 700) + 'V1500H-700z"' + S('#E9A66B', 4) + '/>'; }
    var gw = wide ? [170, 940] : [48, 372], gk = wide ? 1.150 : .62, by = gy + (wide ? 26 : 34); // friends, trees or a sofa
    if (hot) s += [wide ? 300 : -30, wide ? 1090 : 450, wide ? -120 : 130, wide ? 1290 : 318].map(function (x, i) { return '<g transform="translate(' + x + ' ' + (gy - 2 + i % 2 * 6) + ') scale(' + (wide ? 1.250 : .62) + ')">' + ln('M0 0V-22', 8) + '<path d="M-34 -18L0 -62L34 -18zM-28 -46L0 -92L28 -46z"' + S('#4FA878', 3.5) + '/><path d="M-12 -72L0 -92L12 -72q-6 6 -12 0t-12 0z" fill="#fff"/></g>'; }).join('');
    else s += '<path d="M' + (gw[1] - 130 * gk) + ' ' + (by + 6) + 'v' + -84 * gk + 'q0 -26 26 -26h' + 208 * gk + 'q26 0 26 26v' + 84 * gk + 'z"' + S('#F3A69C', 4) + '/><ellipse cx="' + cx + '" cy="' + (gy + (wide ? 62 : 50)) + '" rx="' + (wide ? 330 : 190) + '" ry="' + (wide ? 30 : 18) + '"' + S('#F5B8D3', 3) + '/>';
    s += who('coldA', gw[0], by, gk, hot ? 'happy' : 'glad', {tone: 'teal', body: 'blob', top: 'bunny', eyes: 2}) + who('coldB', gw[1], by - (hot ? 0 : 14), gk, t > .8 && m.wrap !== 'wool' ? 'sad' : t > .8 ? 'glad' : 'happy', {tone: 'purple', body: 'box', top: 'horns', eyes: 2});
    s += ln('M' + (cx - 78 * z) + ' ' + (cy + 46 * z / 1.200) + 'v' + (wide ? 74 : 56) + 'M' + (cx + 78 * z) + ' ' + (cy + 46 * z / 1.200) + 'v' + (wide ? 74 : 56), 14) + ln('M' + (cx - 78 * z) + ' ' + (cy + 46 * z / 1.200) + 'v' + (wide ? 74 : 56) + 'M' + (cx + 78 * z) + ' ' + (cy + 46 * z / 1.200) + 'v' + (wide ? 74 : 56), 7, '#C98B4E') + '<path d="M' + (cx - 150 * z / 1.500) + ' ' + (cy + 46 * z / 1.200) + 'h' + 300 * z / 1.500 + 'v16h' + -300 * z / 1.500 + 'z"' + S('#C98B4E', 4) + '/>';
    s += '<g transform="translate(' + cx + ' ' + (cy + (wide ? 0 : 6)) + ') scale(' + z + ')">' + (hot ? '<path d="M-34 -8h68q0 44 -24 46h-20q-24 -2 -24 -46z"' + S('#F3A69C', 3) + '/><ellipse cy="-8" rx="34" ry="8"' + S('#F6AC80', 3) + '/>' + (T > 20 ? '<g class="fk">' + ln('M-14 -20q-5 -7 0 -13t0 -12M4 -20q-5 -7 0 -13t0 -12M20 -18q-5 -7 0 -13', 2.600, '#fff') + '</g>' : '') : '<path d="M-24 6h48l-8 34h-32z"' + S('#fff', 3) + '/><path d="M-24 16h48" stroke="#F0719F" stroke-width="5"/>' + (melt ? '<path d="M-28 6q0 -14 14 -16 10 -8 26 0 18 2 16 16 4 18 -2 24 -6 -2 -5 -14 -4 12 -8 0z"' + S('#F5B8D3', 3) + '/>' : '<circle cx="-11" cy="-4" r="14"' + S('#F5B8D3', 3) + '/><circle cx="12" cy="-4" r="14"' + S('#FBE27D', 3) + '/><circle cx="1" cy="-20" r="14"' + S('#99D6D1', 3) + '/>'));
    if (m.wrap === 'wool') s += '<path d="M-44 -38q44 -18 88 0l6 78h-100z"' + S('#CDB6F1', 3).replace('fill="', 'fill-opacity=".74" fill="') + '/>' + ln('M-40 -12q8 -8 16 0t16 0 16 0 16 0 16 0M-42 14q8 -8 16 0t16 0 16 0 16 0 18 0', 2.500, '#6A32B0'); if (m.wrap === 'metal') s += '<path d="M-44 -40h88v80h-88z"' + S('#C6D0D9', 3).replace('fill="', 'fill-opacity=".6" fill="') + '/><path d="M-36 -30l20 0M-36 -20h10" stroke="#fff" stroke-width="4" stroke-linecap="round"/>';
    s += '</g>';
    if (m.dir != null && !t) { [-1, 1].forEach(function (d) { var o = m.dir === 'in' || m.dir === 'cold' && hot, x0 = cx + d * (o ? (wide ? 250 : 178) : (wide ? 104 : 72)), l = (wide ? 118 : 88), dx = o ? -d : d, c = m.dir === 'cold' ? '#7DB8F0' : '#F58A6B', y = cy + 6; s += '<path d="M' + x0 + ' ' + (y - 12) + 'h' + dx * (l - 32) + 'v-14l' + dx * 32 + ' 26 ' + -dx * 32 + ' 26v-14h' + -dx * (l - 32) + 'z"' + S(c, 4) + '/><text x="' + (x0 + dx * l * .46) + '" y="' + (y - 34) + '" text-anchor="middle" font-size="' + (wide ? 22 : 16) + '" font-weight="700" class="nrl-t">' + (m.dir === 'cold' ? 'cold' : 'energy') + '</text>'; }); }
    if (t) for (i = 0; i < Math.round(3 + 15 * k); i++) { var a = i * 2.400, f = (t * 1.300 + i * .37) % 1, ro = wide ? 250 : 170, ri = wide ? 90 : 62, rr = hot ? ri + (ro - ri) * f : ro + (ri - ro) * f; s += '<circle cx="' + (cx + Math.cos(a) * rr).toFixed(1) + '" cy="' + (cy + Math.sin(a) * rr * .62).toFixed(1) + '" r="' + (wide ? 9 : 6.500) + '"' + S('#FFD23F', 2.500) + ' opacity="' + (f < .1 || f > .9 ? .4 : 1) + '"/>'; }
    var bx = function (x, y, a, b, c) { return '<g transform="translate(' + x + ' ' + y + ')"><rect width="' + (wide ? 216 : 132) + '" height="' + (wide ? 66 : 46) + '" rx="14"' + S(c, 3.5) + '/><text x="' + (wide ? 108 : 66) + '" y="' + (wide ? 26 : 18) + '" text-anchor="middle" font-size="' + (wide ? 19 : 14.500) + '">' + a + '</text><text x="' + (wide ? 108 : 66) + '" y="' + (wide ? 54 : 38) + '" text-anchor="middle" font-size="' + (wide ? 27 : 19) + '" font-weight="700">' + L.num(b) + ' °C</text></g>'; };
    s += bx(wide ? 90 : 10, wide ? 50 : 12, hot ? 'Snowy air' : 'Warm room', room, hot ? '#E4F0FB' : '#FBD9C6') + bx(wide ? 492 : 144, wide ? 24 : 12, hot ? 'Soup' : 'Ice cream', Math.round(T), hot ? '#FBD9C6' : '#E4F0FB') + '<text x="' + (wide ? 1100 : 408) + '" y="' + (wide ? 48 : 40) + '" text-anchor="end" font-size="' + (wide ? 24 : 16) + '" font-weight="700" class="nrl-t">' + Math.round(t * 60) + ' min</text>';
    bg.innerHTML = s; return T;
  }
  function coldTray() {
    var it = m.hot ? 'soup' : 'ice cream', b = function (a, v, t, on) { return '<button type="button" class="llg-key" data-' + a + '="' + v + '" aria-pressed="' + on + '">' + t + '</button>'; };
    return '<div class="nrl-q cold"><b>What moves?</b><div>' + b('dir', 'in', 'Energy into the ' + it, m.dir === 'in') + b('dir', 'out', 'Energy out of the ' + it, m.dir === 'out') + b('dir', 'cold', m.hot ? 'Cold into the soup' : 'Cold out of the ice cream', m.dir === 'cold') + '</div></div><div class="nrl-q cold"><b>Which cover?</b><div>' + ['wool', 'metal', 'none'].map(function (w) { return b('wr', w, WRAP[w][0], m.wrap === w); }).join('') + '</div></div>';
  }
  function coldRun() {
    clock(function (t) { var u = Math.min(1, t / 3.200); coldDraw(Math.max(.001, u)); return t > 3.400; }).then(function () {
      var right = m.hot ? 'out' : 'in', it = m.hot ? 'soup' : 'ice cream', okD = m.dir === right, okW = m.wrap === 'wool', log = {q: m.hot ? 'Hot soup stands in the snow. Which way does energy move, and what does a wool jacket do?' : 'Ice cream stands in a warm room. Which way does energy move, and what does a wool jacket do?', a: 'Energy moves ' + (m.hot ? 'out of the soup' : 'into the ice cream') + '. Wool slows it down', why: 'Energy moves by heating from the warmer thing to the cooler thing. Cold is not a thing that moves.', skill: 'heating'};
      if (okD && okW) return finish(true, m.hot ? 'Still hot after an hour!' : 'Still frozen after an hour!', 'Energy moved ' + (m.hot ? 'out of the warmer soup into the cooler air' : 'from the warmer room into the cooler ice cream') + '. Wool traps air, so it moved slowly. Wool does not make things ' + (m.hot ? 'hotter' : 'warm') + '.', log);
      again(okW ? 'Good cover. Look which way the energy went.' : m.hot ? 'The soup went cold.' : 'The ice cream melted.', (okD ? '' : m.dir === 'cold' ? 'Cold does not move. Only energy moves, from the warmer thing to the cooler thing. ' : 'Energy moves from the warmer thing to the cooler thing. Which is warmer, the ' + it + ' or the air? ') + (okW ? '' : m.wrap === 'metal' ? 'Metal is a good conductor, so energy passes through it quickly.' : 'Nothing slowed the energy down.' + (m.hot ? '' : ' A wool jacket does not make heat. It slows energy down, both in and out.')), log);
    });
  }

  /* ── hands ── */
  g.on(g.el, 'click', function (e) {
    if (g.paused || busy) return; var b = e.target.closest('button'), sl = e.target.closest('.slot'); if (sl && !b) return tapSlot(+sl.dataset.s); if (!b) return; var d = b.dataset;
    if ('go' in d) begin(); else if (d.i && e.detail === 0) putTile(+d.i); else if (d.tl && e.detail === 0) pickTool(d.tl); else if (d.tag) { if (m.ask) { open = open === d.tag ? null : d.tag; m.badTag = null; refresh(); } }
    else if (d.st) { m.tags[open] = d.st; g.sfx('pop'); m.badTag = null; autoOpen(); refresh(); } else if (d.d) dial(+d.d); else if ('swap' in d) { sel = 1 - sel; refresh(); } else if (d.dir) { m.dir = d.dir; g.sfx('pop'); refresh(); } else if (d.wr) { m.wrap = d.wr; g.sfx('pop'); refresh(); }
  });
  function pickTool(t) { m.pick = m.pick === t ? null : t; m.tool = null; g.sfx('pop'); refresh(); }
  function slotAt(p) { var o = -1; for (var i = 0; i < m.k; i++) if (Math.abs(nodes[i + 1].x - p.x) < 80 * sc && Math.abs(nodes[i + 1].y - p.y) < 90 * sc) o = i; return o; }
  /* tiles: tap to place, or drag onto a slot */
  var ghost = null, held = null;
  tray.style.touchAction = 'manipulation';
  g.on(tray, 'pointerdown', function (e) {
    var b = e.target.closest('.nrl-tile'); if (!b || busy || g.paused || b.disabled) return; e.preventDefault(); held = {b: b, p: g.pt(e), i: b.dataset.i, t: b.dataset.tl, mv: false};
  });
  g.on(window, 'pointermove', function (e) { if (!held) return; var p = g.pt(e); if (!held.mv && Math.hypot(p.x - held.p.x, p.y - held.p.y) > 8) { held.mv = true; ghost = g.div('nrl-ghost', held.b.querySelector('svg').outerHTML, 0, 0); } if (ghost) { ghost.style.left = p.x - 60 + 'px'; ghost.style.top = p.y - 60 + 'px'; } });
  function drop(e) {
    if (!held) return; var h = held, p = g.pt(e), s = slotAt(p); held = null; if (ghost) { ghost.remove(); ghost = null; } if (e.type === 'pointercancel') return;
    if (h.t) { if (!h.mv) pickTool(h.t); else if (s >= 0) { m.pick = h.t; m.tool = {t: h.t, at: s}; g.sfx('coin'); refresh(); } } else if (!h.mv) putTile(+h.i); else if (s >= 0) { m.put[s] = null; putTile(+h.i, s); }
  }
  g.on(window, 'pointerup', drop); g.on(window, 'pointercancel', drop);
  g.drag(flow, {can: function () { return m && m.t === 'split' && !busy; }, start: function (p) { if (m.k > 1) { var s = Math.abs(p.x - nodes[1].fx) <= Math.abs(p.x - nodes[2].fx) ? 0 : 1; if (s !== sel) { sel = s; refresh(); } } }, move: function (p) { setSplit((p.y - F.y) / F.mx * m.total); }}); flow.style.cursor = '';
  g.key = function (k, e) { if (busy) return; if (/^[1-9]$/.test(k)) { if (open) { var o = m.opts[open][+k - 1]; if (o) { m.tags[open] = o; autoOpen(); refresh(); } } else if (m.tray && m.phase !== 'tool') putTile(+k - 1); } else if (/^Arrow(Up|Right|Down|Left)$/.test(k) && m.fixed) { e.preventDefault(); dial(/Up|Right/.test(k) ? 1 : -1); } else if (k === 'Enter' && e.target.tagName !== 'BUTTON') begin(); };
  g.peek = function () { return {m: m, sel: sel, busy: busy, open: open, nodes: nodes, F: F, stores: m.k ? {src: SRC[m.src].s, goal: GOAL[m.goal].s} : 0, fix: m.phase ? fixes({p: m.put.map(function (t) { return t.id; }), src: m.src, goal: m.goal}, m.total)[0] : 0}; }; // for tests
  g.bot = function (wrong) {
    if (busy) return false; var i;
    if (m.t === 'cold') { if (m.dir == null || !wrong && m.dir !== (m.hot ? 'out' : 'in')) { m.dir = wrong ? 'cold' : m.hot ? 'out' : 'in'; refresh(); return true; } if (m.wrap == null || !wrong && m.wrap !== 'wool') { m.wrap = wrong ? 'none' : 'wool'; refresh(); return true; } begin(); return true; }
    if (m.t === 'split') { for (i = 1; i <= m.k; i++) if (m.g[i] !== m.ans[i] && !(wrong && m.touched)) { sel = i - 1; setSplit(wrong ? m.ans[i] + m.sp * (m.ans[i] + m.sp > m.g[i - 1] ? -1 : 1) : m.ans[i]); return true; } begin(); return true; }
    if (m.t === 'power') { if (m.set !== m.time && !wrong) { dial(m.time - m.set); return true; } begin(); return true; }
    if (m.phase === 'tool') { if (m.tool) { begin(); return true; } if (wrong) { m.pick = 'paint'; tapSlot(0); return true; } var b = fixes({p: m.put.map(function (t) { return t.id; }), src: m.src, goal: m.goal}, m.total)[0]; pickTool(b.tl); tapSlot(b.i); return true; }
    if (!filled()) { var s = firstEmpty(), c = m.tray.map(function (t, i) { return {i: i, t: t}; }).filter(function (o) { return m.put.indexOf(o.t) < 0; }), good = c.filter(function (o) { return o.t.id === m.sol[s]; }).sort(function (a, b) { return (b.t.e || 0) - (a.t.e || 0); }); putTile((wrong ? c.filter(function (o) { return o.t.id !== m.sol[s]; })[0] || c[0] : good[0] || c[0]).i, s); return true; }
    if (open) { var o = open === 'src' ? SRC[m.src] : GOAL[m.goal]; m.tags[open] = wrong ? o.w[0] : o.s; autoOpen(); refresh(); return true; }
    begin(); return true;
  };
  next();
}

document.head.appendChild(L.h('style', '', '.nrl-t{paint-order:stroke;stroke:#fff;stroke-width:5px;stroke-linejoin:round}.run .sp{animation:nrlS 1.1s linear infinite}.sp.slow,.run .sp.slow{animation:nrlS 22s linear infinite}@keyframes nrlS{to{transform:rotate(360deg)}}.fk{animation:nrlK .8s ease-in-out infinite alternate}@keyframes nrlK{to{transform:translateY(-3px);opacity:.75}}.run .hop,.hop{animation:nrlH .4s ease-in-out infinite alternate}@keyframes nrlH{to{transform:translateY(-6px)}}.sway{animation:nrlW .7s ease-in-out infinite alternate}@keyframes nrlW{from{transform:translateX(-5px)}to{transform:translateX(5px)}}.run .dr{animation:nrlD .9s ease-in forwards}@keyframes nrlD{to{transform:translate(22px,40px)}}.run .rl{animation:nrlR .9s ease-in-out infinite alternate}@keyframes nrlR{to{transform:translate(44px,36px)}}.nrl-dash{animation:nrlA .5s linear infinite}@keyframes nrlA{to{stroke-dashoffset:-17px}}.nrl-dr{animation:nrlC 14s ease-in-out infinite alternate}@keyframes nrlC{to{transform:translateX(30px)}}.nrl-sn{animation:nrlN 6s linear infinite}@keyframes nrlN{from{transform:translateY(-60px)}to{transform:translateY(60px)}}.slot{cursor:pointer}.slot.on rect{fill:#FFF6D2;fill-opacity:1}.nrl-kn{animation:nrlP 1s infinite}@keyframes nrlP{50%{fill:#FBE27D;stroke-width:6}}.nrl-tag,.nrl-need{position:absolute;display:grid;justify-items:center;gap:1px;padding:5px 10px 9px;border:3px solid #1F2A2E;border-radius:16px;background:#fff;text-align:center;line-height:1.15}.nrl-tag{cursor:pointer;box-shadow:0 4px 0 #1F2A2E}.nrl-tag small,.nrl-need small{font-size:16px}.nrl-tag b,.nrl-need b{font:700 21px/1.15 Fraunces,serif}.nrl-need{background:#FFF6D2}.nrl-need b{font-size:27px}.nrl-tag.on{background:#FBE27D}.nrl-tag.no{background:#F9B9A4}.nrl-tag i{display:block;width:100%;height:11px;margin-top:3px;border:2px solid #1F2A2E;border-radius:9px;background:#fff;overflow:hidden}.nrl-tag u{display:block;height:100%;background:#FFB400;transition:width .9s}.nrl-tray{display:flex;align-items:center;justify-content:center;gap:11px;touch-action:manipulation}.nrl-tile{position:relative;display:grid;justify-items:center;align-content:space-between;width:130px;height:110px;padding:3px 4px 5px;border:3px solid #1F2A2E;border-radius:16px;background:#FFFDF6;box-shadow:0 4px 0 #1F2A2E;cursor:grab;line-height:1.05;touch-action:none}.nrl-tile:hover{background:#FFF6D2}.nrl-tile>svg{height:56px;width:100%;pointer-events:none}.nrl-tile.data>svg{height:42px}.nrl-tile.sig>svg{height:43px}.nrl-tile b{font-size:16.5px}.nrl-tile small{font-size:15.5px;line-height:1.1}.nrl-tile span{display:flex;align-items:center;gap:5px}.nrl-tile span i{font-style:normal;font-weight:700}.nrl-tile .nrl-i{width:23px;height:23px}.nrl-tile.used{opacity:.3;box-shadow:none}.nrl-tile.sel{background:#FBE27D}.nrl-tile.tool{width:190px}.nrl-go{color:#fff!important;min-width:120px;font-size:24px!important}.nrl-go.rdy{animation:llgBob 1.4s ease-in-out infinite}.nrl-ghost{z-index:35;width:120px;pointer-events:none}.nrl-ghost svg{width:120px;height:112px}.nrl-q{display:grid;gap:7px;padding:8px 14px 12px;border:3px solid #1F2A2E;border-radius:20px;background:#FFFDF6;text-align:center}.nrl-q>b{font-size:20px}.nrl-q>div{display:flex;flex-wrap:wrap;justify-content:center;gap:9px}.nrl-q .llg-key{padding:6px 16px;min-height:46px;font-size:20px!important}.nrl-q .llg-key[aria-pressed=true]{background:#FBE27D}.nrl-tray.cold{transform:translateY(-17px)}.nrl-q.cold{padding:6px 12px 10px;gap:5px}.nrl-q.cold>div{gap:7px 9px}.nrl-q.cold .llg-key{min-height:44px;padding:3px 10px;font-size:18px!important}.nrl-dial{display:flex;align-items:center;gap:11px;padding:12px 18px;border:3px solid #1F2A2E;border-radius:20px;background:#FFFDF6;font-size:22px}.nrl-dial em{min-width:180px;font:700 28px/1 Fraunces,serif;text-align:center}.nrl-dial .llg-key{min-width:56px}@container (max-width:640px){.nrl-tray.cold{transform:none}.nrl-tag,.nrl-need{padding:3px 5px 6px;border-width:2.5px;border-radius:12px}.nrl-tag small,.nrl-need small{font-size:14px}.nrl-tag b{font-size:15.5px}.nrl-need b{font-size:20px}.nrl-tag i{height:8px;margin-top:2px}.nrl-tray{flex-wrap:wrap;gap:6px 5px;align-content:center}.nrl-tile{width:97px;height:88px;border-width:2.5px;border-radius:12px;padding:1px 2px 3px}.nrl-tile>svg{height:31px}.nrl-tile.data>svg{height:29px}.nrl-tile.sig>svg{height:28px}.nrl-tile b{font-size:15px;line-height:.98}.nrl-tile small{font-size:14.5px}.nrl-tile .nrl-i{width:18px;height:18px}.nrl-tile.tool{width:130px;height:112px}.nrl-tile.tool>svg{height:42px}.nrl-go{min-height:46px;min-width:94px;font-size:18px!important;padding:6px 12px}.nrl-q{width:100%;padding:5px 6px 8px;gap:4px;border-radius:14px}.nrl-q>b{font-size:15px}.nrl-q>div{gap:6px}.nrl-q .llg-key{flex:1 1 44%;min-height:44px;font-size:16px!important;padding:3px 6px}.nrl-q.cold .llg-key{flex:1 1 30%;font-size:14.5px!important;padding:2px 4px}.nrl-dial{flex-wrap:wrap;justify-content:center;gap:7px;padding:8px;font-size:17px}.nrl-dial>b{flex:1 0 100%;text-align:center}.nrl-dial em{min-width:104px;font-size:20px}.nrl-dial .llg-key{min-width:44px;min-height:44px;padding:4px 9px;font-size:18px!important}}'));

L.game({
  id: 'energy-relay', name: 'Energy Relay', topic: 'Energy stores and transfers', grades: '6 to 9', time: '10 min', tone: 'yellow',
  goal: 'Build a chain of machines that carries energy from a full store all the way to the goal.',
  how: ['Choose a machine for each gap. The signs must match.', 'Name the store that empties and the store that fills.', 'Press Start and follow the energy. None is used up.'],
  levels: {bronze: 'Stores and short chains', silver: 'Longer chains, less waste', gold: 'Joules, efficiency, power'}, keys: '1 to 9 choose a tile, arrow keys turn a dial, Enter starts.', action: true,
  sky: '#BFE6F7', cover: function () {
    var c = function (x, y, k) { return '<path transform="translate(' + x + ' ' + y + ') scale(' + k + ')" d="M-52 14c-16 0 -20 -22 -2 -25 0 -22 30 -26 38 -9 14 -12 36 0 32 16 20 -2 22 19 6 19z"' + S('#fff', 3) + '/>'; };
    return '<svg viewBox="0 0 500 460" preserveAspectRatio="xMidYMid slice"><rect x="-300" y="-300" width="1100" height="1060" fill="#BFE6F7"/><circle cx="250" cy="330" r="290" fill="#FFF6D2" opacity=".8"/>' + c(300, 62, .9) + c(440, 130, .6) + '<path d="M-300 270q170 -100 330 -30t240 -40 260 30 300 -10v560H-300z"' + S('#A9DEC0', 3) + '/><path d="M-300 336q230 -60 460 -14t380 -8 300 10v500H-300z"' + S('#8FD0A5', 4) + '/>' +
      '<g transform="translate(104 98) scale(1.350)">' + ART.sun() + '</g>' + ln('M142 160q34 30 42 66M168 142q36 30 48 78', 9) + ln('M142 160q34 30 42 66M168 142q36 30 48 78', 5, '#FBD34D') + '<g transform="translate(216 268) scale(1.300)">' + ART.panel() + '</g>' + ln('M276 268q50 60 92 14', 10) + ln('M276 268q50 60 92 14', 5, '#7DB8F0') + '<g transform="translate(392 250) scale(1.500)" class="run">' + ART.robot(true) + '</g>' +
      '<rect x="-300" y="352" width="1100" height="500"' + S('#E9BE8C', 4) + '/><path d="M40 372h170v56H40z"' + S('#FBD34D', 4) + '/><path d="M210 372h250v18H210z"' + S('#7DB8F0', 4) + '/><path d="M210 390h14q38 0 38 38v40h-38v-40h-14z"' + S('#F9B9A4', 4) + '/>' + [70, 104, 138, 172].map(function (x) { return '<circle cx="' + x + '" cy="400" r="10"' + S('#fff', 3) + '/>'; }).join('') + '<circle cx="330" cy="381" r="6"' + S('#fff', 2.500) + '/></svg>';
  }, start: start
});
})();
