/* Atom Builder: a diner in space where customers order atoms. The player adds protons, neutrons and electrons; the shells fill
   2, 8, 8 and the nucleus shivers when the neutron number is wrong for a stable atom. First 20 elements only.
   A nucleus counts as stable when its neutron number is one of the stable isotopes of that element. */
(function () {
'use strict';
var L = window.LLG, M = L.MINUS, INK = '#1F2A2E', ROUNDS = 8;
var RED = '#F07C6C', AMB = '#FBD25B', BLU = '#7FB4F2';

/* symbol | name | most common mass number | neutron numbers of the stable isotopes | a fact */
var EL = [null].concat(('H|hydrogen|1|0 1|Most of the atoms in the universe are hydrogen.;He|helium|4|1 2|Helium is lighter than air and does not burn, so it fills balloons.;Li|lithium|7|3 4|There is lithium in the battery of a phone.;Be|beryllium|9|5|The big mirror of the James Webb telescope is made of beryllium.;B|boron|11|5 6|Boron goes into glass that does not crack when it gets hot.;C|carbon|12|6 7|Every living thing we know is built with carbon.;N|nitrogen|14|7 8|Most of the air you breathe is nitrogen.;O|oxygen|16|8 9 10|About one fifth of the air is oxygen.;F|fluorine|19|10|Fluorine compounds in toothpaste protect your teeth.;Ne|neon|20|10 11 12|Neon glows red-orange in shop signs.;' +
  'Na|sodium|23|12|Table salt is made of sodium and chlorine.;Mg|magnesium|24|12 13 14|There is magnesium at the centre of the green stuff in leaves.;Al|aluminium|27|14|Aluminium is light and strong, so it is used in planes.;Si|silicon|28|14 15 16|Computer chips are made from silicon.;P|phosphorus|31|16|There is phosphorus in your bones and in your DNA.;S|sulfur|32|16 17 18 20|Sulfur makes yellow crystals near volcanoes.;Cl|chlorine|35|18 20|Chlorine compounds keep swimming pools clean.;Ar|argon|40|18 20 22|Argon is about 1% of the air and almost never reacts.;K|potassium|39|20 22|Your nerves need potassium. Beans and bananas contain it.;Ca|calcium|40|20 22 23 24 26|Calcium makes your bones and teeth hard.').split(';').map(function (t, i) { t = t.split('|'); return {z: i + 1, s: t[0], name: t[1], a: +t[2], ok: t[3].split(' ').map(Number), fact: t[4]}; }));
/* less common isotopes that are worth ordering */
var ISO = {'1-2': 'Hydrogen-2 is also called deuterium. It makes “heavy water”.', '1-3': 'Hydrogen-3 is radioactive. It can make watch hands glow in the dark.', '2-3': 'Helium-3 is very rare on Earth. There is more of it in Moon dust.', '3-6': 'About 1 in 13 lithium atoms is lithium-6.', '5-10': 'Boron-10 absorbs neutrons, so nuclear power stations use it.', '6-13': 'About 1 in 90 carbon atoms is carbon-13.', '6-14': 'Carbon-14 is radioactive. It tells us the age of old wood and bones.', '8-18': 'Oxygen-18 in old ice tells us how warm the Earth was long ago.', '10-22': 'About 1 in 11 neon atoms is neon-22.', '11-24': 'Sodium-24 is radioactive. It helps to find leaks in pipes.', '12-26': 'About 1 in 9 magnesium atoms is magnesium-26.', '15-32': 'Phosphorus-32 is radioactive. Doctors and biologists use it.', '16-34': 'About 4 in 100 sulfur atoms are sulfur-34.', '17-37': 'About 1 in 4 chlorine atoms is chlorine-37.', '19-40': 'Potassium-40 is slightly radioactive. There is a little inside you.', '20-44': 'About 2 in 100 calcium atoms are calcium-44.'};
var ION = {3: 1, 7: -3, 8: -2, 9: -1, 11: 1, 12: 2, 13: 3, 15: -3, 16: -2, 17: -1, 19: 1, 20: 2};
var GT = ['red', 'orange', 'brown', 'indigo', 'blue', 'teal', 'green', 'purple'], GN = [1, 2, 13, 14, 15, 16, 17, 18];

function shells(e) { var o = [], c = [2, 8, 8, 2], i = 0; while (e > 0 && i < 4) { o.push(Math.min(e, c[i])); e -= c[i++]; } return o; }
function home(z) { var s = shells(z), v = s[s.length - 1]; return {row: s.length - 1, col: z === 2 ? 7 : v - 1, out: v, sh: s}; }
function far(z, n) { return z ? Math.min.apply(null, EL[z].ok.map(function (k) { return Math.abs(k - n); })) : n ? 9 : 0; }
function chg(c) { return !c ? '0' : (Math.abs(c) > 1 ? Math.abs(c) : '') + (c > 0 ? '+' : M); }
function word(c) { return c === 1 ? '1+' : c === -1 ? '1' + M : chg(c); }
function cap(s) { return s[0].toUpperCase() + s.slice(1); }
function an(s) { return (/^[aeiou]/.test(s) ? 'an ' : 'a ') + s; }
function nuc(z, a) { return '<span class="ab-nuc"><span><i>' + a + '</i><i>' + z + '</i></span>' + EL[z].s + '</span>'; }
function num(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
function calm(z) { return EL[z].a - z; }

/* an order: {p, n (null: any stable number), e, big, say, kind, from?: the atom on the bench at the start} */
function order(r, kind, z) {
  var x = EL[z], a = x.a, c = ION[z] || 0, N = cap(x.name), o = {kind: kind, p: z, n: a - z, e: z, a: a}, keep = 'Any steady nucleus will do.', no = 'No charge, please.', isos, b;
  if (kind === 'tile') { o.big = '<span class="ab-tile"><i>' + a + '</i><b>' + x.s + '</b><i>' + z + '</i></span>'; o.say = 'One ' + x.name + ' atom, please. Mass number on top, atomic number below.'; o.q = N + ', mass number ' + a + ', atomic number ' + z + ', no charge'; }
  if (kind === 'count') { o.big = z + ' protons, ' + (a - z) + ' neutrons'; o.say = no; }
  if (kind === 'mass') { o.big = 'Mass number ' + a + ', ' + z + ' protons'; o.say = no; }
  if (kind === 'name') { o.big = N + '-' + a; o.say = 'Its atomic number is in the table. ' + no; }
  if (kind === 'iso' || kind === 'heavy') { isos = Object.keys(ISO).filter(function (k) { return +k.split('-')[0] === z; }); a = o.a = +r.pick(isos).split('-')[1]; o.n = a - z; o.iso = 1;
    if (kind === 'iso') { o.big = N + '-' + a; o.say = no; } else { b = a - x.a; o.from = [z, x.a - z, z]; o.big = Math.abs(b) + (Math.abs(b) > 1 ? ' neutrons ' : ' neutron ') + (b > 0 ? 'more' : 'fewer'); o.say = 'Here is ' + x.name + '-' + x.a + '. Change it for me. Still ' + x.name + ', no charge.'; o.q = 'Change ' + x.name + '-' + x.a + ': ' + o.big + ', no charge'; } }
  if (kind === 'nuc') { o.big = nuc(z, a); o.say = no; o.q = nuc(z, a) + ' with no charge'; }
  if (kind === 'arr') { o.big = 'Electrons ' + shells(z).join(', '); o.say = no + ' ' + keep; o.n = null; }
  if (kind === 'spot') { b = home(z); o.big = 'Group ' + GN[b.col] + ', period ' + (b.row + 1); o.say = no + ' ' + keep; o.n = null; }
  /* ions */
  if (kind === 'ion') { o.e = z - c; o.big = x.s + '<sup>' + chg(c) + '</sup> ion'; o.say = 'Mass number ' + a + ', please.'; }
  if (kind === 'fix') { o.e = z - c; o.from = [z, a - z, z]; o.big = x.s + '<sup>' + chg(c) + '</sup> ion'; o.say = 'Here is an atom of ' + x.name + '. Turn it into the ion.'; o.q = 'Turn an atom of ' + x.name + '-' + a + ' into the ' + o.big; }
  if (kind === 'like') { o.e = z - c; o.big = 'As many electrons as ' + EL[o.e].name; o.say = 'But the charge is <b>' + word(c) + '</b>. ' + keep; o.n = null; o.q = o.big + ', charge ' + word(c); }
  if (kind === 'sum') { o.e = z - c; o.big = z + ' protons, ' + o.e + ' electrons'; o.say = 'Mass number ' + a + '.'; }
  if (kind === 'shell') { o.e = z - c; o.big = 'Electrons ' + shells(o.e).join(', ') + ', charge ' + word(c); o.say = keep; o.n = null; }
  if (kind === 'deep') { o.e = z - c; o.big = 'Mass number ' + a + ', charge ' + word(c); o.say = 'It has ' + o.e + ' electrons.'; }
  o.q = o.from ? o.q : 'Build this: ' + (o.q || o.big + '. ' + o.say); o.c = o.p - o.e; return o;
}
function plan(r, lv) {
  var K = lv === 'bronze' ? ['tile', 'tile', 'count', 'mass', 'tile', 'name', 'mass', 'name'] : lv === 'silver' ? ['nuc', 'iso', 'arr', 'heavy', 'mass', 'spot', 'iso', 'arr'] : ['fix', 'ion', 'like', 'heavy', 'sum', 'shell', 'deep', 'like'],
    used = {}, isoZ = Object.keys(ISO).map(function (k) { return +k.split('-')[0]; }), pool = {b: [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], s: [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20], g: Object.keys(ION).map(Number)}[lv[0]];
  return K.map(function (k, i) {
    var ps = k === 'iso' || k === 'heavy' ? isoZ : pool; if (lv === 'bronze') ps = ps.filter(function (z) { return i < 2 ? z < 8 : i > 4 ? z > 8 : z > 4; }); if (i === 0 && lv === 'silver') ps = ps.filter(function (z) { return z < 12; }); if (k === 'fix') ps = ps.filter(function (z) { return ION[z] > 0; }); if (k === 'like' || k === 'shell') ps = ps.filter(function (z) { return z - ION[z] > 2; });
    var free = ps.filter(function (z) { return !used[z]; }), z = r.pick(free.length ? free : ps); used[z] = 1; return order(r, k, z);
  });
}

/* what went wrong, in the order a student would check it. null = right */
function judge(o, p, n, e) {
  var t = EL[o.p], c = p - e, h = p ? EL[p].name : '';
  if (!p) return ['No protons, no element.', 'The number of protons decides which element it is. Start in the nucleus.'];
  if (p !== o.p) {
    if (o.n !== null && p === o.a) return ['That is ' + h + '!', 'The mass number ' + o.a + ' counts protons <b>and</b> neutrons together. The protons are the atomic number.'];
    if (o.c > 0 && p === o.p + o.c && e >= o.p) return ['You made ' + h + '!', 'A new proton makes a new element. For a ' + word(o.c) + ' charge, take electrons <b>away</b>.'];
    if (o.c < 0 && p === o.p + o.c) return ['You made ' + h + '!', 'Taking protons away makes a new element. For a ' + word(o.c) + ' charge, <b>add</b> electrons.'];
    if (o.c && p === o.e) return ['That is ' + h + '.', 'In an ion, protons and electrons are not equal. Charge ' + word(o.c) + ' means ' + Math.abs(o.c) + (o.c > 0 ? ' more' : ' fewer') + ' protons than electrons.'];
    if (o.from) return ['Now it is ' + h + '!', 'You changed the protons, so you changed the element. Put them back to ' + o.p + '.'];
    return ['That is ' + h + '.', cap(h) + ' always has ' + p + ' proton' + (p > 1 ? 's' : '') + '. ' + ({arr: 'No charge means protons = electrons. Add up the electrons in the order.', spot: 'The period is the number of shells. The last digit of the group is the number of outer electrons.', name: 'Find the atomic number in the table.', iso: 'Find the atomic number in the table.', ion: 'Find the atomic number in the table.', tile: 'The atomic number is the number of protons.', nuc: 'The lower number is the number of protons.', like: 'Charge = protons − electrons.', shell: 'Charge = protons − electrons.', deep: 'Charge = protons − electrons.'}[o.kind] || 'Read the order again.')];
  }
  if (o.n === null) { if (far(p, n)) return ['The nucleus is not stable.', 'It has ' + n + ' neutron' + (n === 1 ? '' : 's') + '. ' + (n < p ? 'Add neutrons. Small atoms are calm with about as many neutrons as protons.' : n > calm(p) ? 'Take some neutrons out and watch when the shaking stops.' : 'Add neutrons and watch when the shaking stops.')]; }
  else if (n !== o.n) {
    if (n === o.a) return ['That is ' + h + '-' + (p + n) + '. Too heavy!', 'You added ' + o.a + ' neutrons. The mass number is protons <b>plus</b> neutrons, so neutrons = ' + o.a + ' − ' + p + '.'];
    return ['That is ' + h + '-' + (p + n) + '.', o.kind === 'count' ? 'The order asks for ' + o.n + ' neutrons. You have ' + n + '.' : o.kind === 'heavy' ? 'The order asks for ' + h + '-' + o.a + '. Count from ' + h + '-' + t.a + '.' : 'You need mass number ' + o.a + '. Neutrons = mass number − protons = ' + o.a + ' − ' + p + '.'];
  }
  if (e !== o.e) {
    if (o.c && e === o.p + o.c) return ['The charge is ' + word(c) + ', not ' + word(o.c) + '.', 'Electrons are negative. ' + (o.c > 0 ? 'Losing' : 'Gaining') + ' electrons makes an ion ' + (o.c > 0 ? 'positive.' : 'negative.')];
    if (!o.c) return ['That is an ion. Its charge is ' + word(c) + '.', 'No charge means equal numbers of protons and electrons. You have ' + num(p, 'proton') + ' and ' + num(e, 'electron') + '.'];
    return ['The charge is ' + (c ? word(c) : '0') + ', not ' + word(o.c) + '.', 'Charge = protons − electrons. You have ' + p + ' − ' + e + '. Change the electrons only.'];
  }
  return null;
}

function start(g) {
  var W = g.W, wide = g.wide, r = g.rng, n = 0, bad = [], o, P = 0, N = 0, E = 0, busy = true, awake, slips, tries, placing = false, zoom = false, lit = {}, held = null, plans = plan(r, g.level), who, flash = 0,
    A = wide ? {x: 556, y: 236, r1: 86, st: 38, nu: 62, nr: 17, er: 12} : {x: 134, y: 214, r1: 45, st: 25, nu: 32, nr: 10, er: 8.5}, bar = wide ? 452 : 466, sh = 0, give = 0, giving = 0;

  /* space, and the diner counter */
  var s = '', i, q = L.rng('stars');
  for (i = 0; i < 130; i++) s += '<circle cx="' + q.int(-600, W + 600) + '" cy="' + q.int(-500, bar) + '" r="' + (q() * 2.4 + .8).toFixed(1) + '" fill="' + q.pick(['#fff', '#FBE27D', '#F5B8D3', '#A6CBEE']) + '" opacity="' + (q() * .5 + .4).toFixed(2) + '"/>';
  var stripe = ''; for (i = -8; i < 22; i++) stripe += '<path d="M' + i * 80 + ' -4h80v24q-40 34-80 0z" fill="' + (i % 2 ? '#F5B8D3' : '#FFFDF6') + '"/>';
  g.svg(s + '<g stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"><circle cx="' + (wide ? 384 : 392) + '" cy="' + (wide ? 392 : 330) + '" r="' + (wide ? 34 : 18) + '" fill="#F6AC80"/><circle cx="' + (wide ? 742 : 30) + '" cy="' + (wide ? 60 : 330) + '" r="' + (wide ? 22 : 12) + '" fill="#99D6D1"/><g transform="translate(-130 250)"><circle r="74" fill="#F6AC80"/><path d="M-70-20q70 26 140 0M-72 18q72 26 144 0" fill="none" stroke-width="3" opacity=".5"/><ellipse rx="118" ry="24" transform="rotate(-16)" fill="none" stroke="#FBE27D" stroke-width="13"/></g><circle cx="' + (W + 130) + '" cy="180" r="66" fill="#ADDCB9"/><g transform="translate(0 ' + (wide ? -12 : -78) + ')">' + stripe + '</g></g>' +
    '<g stroke="' + INK + '" stroke-width="4"><path d="M-600 ' + bar + 'H' + (W + 600) + 'v900H-600z" fill="#4FB3AA"/><path d="M-600 ' + (bar - 6) + 'H' + (W + 600) + 'v20H-600z" fill="#FBE27D"/></g><g stroke="#3E9A92" stroke-width="4">' + Array(30).join('.').split('.').map(function (_, k) { return '<path d="M' + (-590 + k * 82) + ' ' + (bar + 18) + 'v800"/>'; }).join('') + '</g>');
  var cv = g.canvas('ab-cv'), cx = cv.ctx, bits = [];
  var guest = g.div('ab-guest', '', wide ? 78 : 10, wide ? 262 : 12, wide ? 190 : 66), note = g.div('ab-note', '', wide ? 24 : 80, wide ? 18 : 6, wide ? 300 : 334, wide ? 226 : 82), read = g.div('ab-read', '', wide ? 806 : 270, wide ? 16 : 98, wide ? 372 : 144, wide ? 182 : 232), table = g.div('ab-tab', '', 0, 0),
    bins = [['p', 'protons', RED], ['n', 'neutrons', AMB], ['e', 'electrons', BLU]].map(function (b, k) { return g.div('ab-bin', '<button type="button" class="ab-b" data-d="-1" data-k="' + b[0] + '" aria-label="Take one of the ' + b[1] + ' away">' + M + '</button><button type="button" class="ab-m" data-d="1" data-k="' + b[0] + '" aria-label="Add to the ' + b[1] + '"><svg viewBox="-20 -20 40 40" aria-hidden="true"><circle r="17" fill="' + b[2] + '" stroke="' + INK + '" stroke-width="3"/><path d="' + (k === 0 ? 'M-8 0h16M0-8v16' : k === 2 ? 'M-8 0h16' : '') + '" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/></svg><b>0</b><span>' + b[1] + '</span></button><button type="button" class="ab-b plus" data-d="1" data-k="' + b[0] + '" tabindex="-1" aria-label="Add one of the ' + b[1] + '">+</button>', wide ? 24 + k * 290 : 6 + k * 137, wide ? 484 : 482, wide ? 278 : 131, wide ? 100 : 90); }),
    send = g.div('ab-send', '<button type="button" class="llg-key" data-clear>Clear</button><button type="button" class="llg-key llg-key--main" data-send>Send it!</button>', wide ? 896 : 6, wide ? 488 : 580, wide ? 282 : 408, wide ? 88 : 52);

  function mood(m) { guest.innerHTML = g.creature(who, {mood: m}); }
  /* the small periodic table: a lookup while you build, a puzzle when you place the atom. On a phone a tap makes it big first */
  function drawTable() {
    var big = placing || zoom; g.el.classList.toggle('ab-placing', big);
    var w = wide ? 372 : 408, x = wide ? 806 : 6, y = big ? (wide ? 18 : 340) : wide ? 208 : 333, H = big ? (wide ? 428 : 232) : wide ? 232 : 132, s = '', top = big ? (wide ? 62 : 38) : 0, pw = big ? 26 : 0, h = (H - top) / 4, cw = (w - pw) / 8, z;
    table.style.cssText = 'position:absolute;left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + H + 'px'; table.className = 'ab-tab' + (big ? ' big' : '') + (zoom ? ' zoom' : '');
    if (big) { for (var k = 0; k < 8; k++) s += '<i class="ab-gn" style="left:' + (pw + k * cw) + 'px;width:' + cw + 'px">' + GN[k] + '</i>'; for (k = 0; k < 4; k++) s += '<i class="ab-pn" style="top:' + (top + k * h) + 'px;height:' + h + 'px">' + (k + 1) + '</i>'; if (wide) s += '<em>Groups across, periods down</em>'; }
    for (z = 1; z < 21; z++) { var p = home(z), on = lit[z]; s += '<button type="button" class="ab-c' + (on ? ' on' : '') + '" data-z="' + z + '" style="left:' + (pw + p.col * cw + 1.5) + 'px;top:' + (top + p.row * h + 1.5) + 'px;width:' + (cw - 3) + 'px;height:' + (h - 3) + 'px;' + (on ? 'background:' + g.tones[GT[p.col]].wash : '') + '" aria-label="' + (placing && !on ? 'Group ' + GN[p.col] + ', period ' + (p.row + 1) : EL[z].name) + '">' + (placing && !on ? '' : '<small>' + z + '</small>' + EL[z].s) + '</button>'; }
    if (zoom) s += '<button type="button" class="llg-key llg-key--main" data-back>Back to the atom</button>';
    table.innerHTML = s;
  }
  function drawRead() {
    var x = EL[P], c = P - E, d = far(P, N), un = P + N > 0 && d > 0, q = '<b>?</b>';
    read.className = 'ab-read' + (awake ? '' : ' nap'); if (!awake) { read.innerHTML = '<div class="ab-el"><i>?</i><b>?</b><span>asleep</span></div><p class="ab-nap">Work it out yourself. The read-out wakes up when you send.</p>'; return; }
    read.innerHTML = '<div class="ab-el" style="background:' + (P ? g.tones[GT[home(P).col]].wash : '#E8E4D8') + '"><i>' + (P || '') + '</i><b' + (P && c && (x.s + chg(c)).length > 3 ? ' class="sm"' : '') + '>' + (P ? x.s : '–') + (P && c ? '<sup>' + chg(c) + '</sup>' : '') + '</b><span>' + (P ? x.name : 'no element') + '</span></div><dl><div><dt>Atomic number</dt><dd>' + P + '</dd></div><div><dt>Mass number</dt><dd>' + (P + N) + '</dd></div><div><dt>Charge</dt><dd>' + word(c) + '</dd></div><div class="' + (un ? 'un' : '') + '"><dt>Nucleus</dt><dd>' + (!P && !N ? '–' : un ? 'unstable' : 'stable') + '</dd></div></dl>';
  }
  function say() {
    if (placing) return g.say('Find its place. Count shells and outer electrons.');
    if (o.guide) return g.say(P !== o.p ? 'Atomic number ' + o.p + ': you need ' + o.p + ' protons.' : N !== o.n ? 'Mass number ' + o.a + (N < o.n ? ': add neutrons until the read-out says ' : ': take neutrons away until the read-out says ') + o.a + '.' : E !== o.e ? 'No charge: give it as many electrons as protons.' : 'It matches the order. Send it!');
    g.say(awake ? 'Build the order. Then send it.' : 'Build it without the read-out. Then send it.');
  }
  function sync() { [P, N, E].forEach(function (v, k) { var b = bins[k].querySelector('.ab-m b'); if (b.textContent !== String(v)) { b.textContent = v; } }); drawRead(); say(); slots(); }

  /* every particle glides to its slot */
  function slots() {
    var kinds = {p: P, n: N, e: E}, have = {p: [], n: [], e: []}, k, t = P + N;
    bits.forEach(function (b) { if (!b.out) have[b.k].push(b); });
    for (k in kinds) { while (have[k].length > kinds[k]) { var z = have[k].pop(); z.out = 1; z.vx = (Math.random() - .5) * 300; z.vy = -260; } while (have[k].length < kinds[k]) { var i = 'pne'.indexOf(k), nb = {k: k, x: wide ? 24 + i * 290 + 120 : 70 + i * 137, y: wide ? 510 : 500, r: 3, a: 1}; bits.push(nb); have[k].push(nb); } }
    var mix = have.p.map(function (b, i) { return {b: b, f: (i + .5) / P}; }).concat(have.n.map(function (b, i) { return {b: b, f: (i + .52) / N}; })).sort(function (a, b) { return a.f - b.f; }), nr = Math.min(A.nr, A.nu / (Math.sqrt(t) / .93 + .8)), c = nr / .93;
    mix.forEach(function (m, i) { var a = i * 2.39996, d = t === 1 ? 0 : t === 2 ? c * .95 : c * Math.sqrt(i + .4); if (t === 2) a = i * Math.PI; m.b.dx = Math.cos(a) * d; m.b.dy = Math.sin(a) * d; m.b.tr = nr; });
    var i2 = 0; shells(E).forEach(function (cnt, s) { for (var j = 0; j < cnt; j++) { var b = have.e[i2++], q = j % 4, pair = cnt > q + 4, R = A.r1 + A.st * s; b.s = s; b.ang = s === 0 || s === 3 ? j * Math.PI - Math.PI / 2 : q * Math.PI / 2 - Math.PI / 2 + (pair ? (j < 4 ? -1 : 1) * A.er * 1.2 / R : 0); b.tr = A.er; } });
  }
  function disc(b, x, y, k) {
    cx.beginPath(); cx.arc(x, y, Math.max(1, b.r * k), 0, 6.283); cx.fillStyle = b.k === 'p' ? RED : b.k === 'n' ? AMB : BLU; cx.fill(); cx.lineWidth = Math.max(1, Math.min(3, b.r * .2)) * k; cx.strokeStyle = INK; cx.stroke();
    if (b.k !== 'n') { var h = b.r * .46 * k; cx.beginPath(); cx.moveTo(x - h, y); cx.lineTo(x + h, y); if (b.k === 'p') { cx.moveTo(x, y - h); cx.lineTo(x, y + h); } cx.lineWidth = Math.max(1.2, b.r * .22) * k; cx.lineCap = 'round'; cx.stroke(); }
  }
  var spin = [0, 0, 0, 0], T = 0, ns = 0;
  var tell = 0; // the element says its name when the protons have stopped changing
  g.loop(function (dt) {
    T += dt; if (tell > 0 && (tell -= dt) <= 0 && P && !busy && (!o.guide || P === o.p)) g.float(A.x, A.y - A.nu - 16, cap(EL[P].name) + '!', '#3B2A8C'); if (held && (held.t += dt) > .42) { held.t -= .11; held.done = true; change(held.k, held.d); }
    if (!g.still) for (var i = 0; i < 4; i++) spin[i] += dt * (i % 2 ? -.1 : .13); sh = Math.max(0, sh - dt); flash = Math.max(0, flash - dt * 1.4); if (giving) give = Math.min(1, give + (g.still ? 1 : dt * 1.5));
    var v = give * give * (3 - 2 * give), k = 1 - .66 * v, gx = wide ? 296 : 60, gy = wide ? 330 : 118, X = A.x + (gx - A.x) * v, Y = A.y + (gy - A.y) * v - Math.sin(v * 3.14) * 60, d = far(P, N), am = P + N > 1 || d ? Math.min(d, 5) * (wide ? 1.5 : .9) : 0, wx = 0, wy = 0, c = shells(E), nn = Math.max(1, c.length);
    if (am && !g.still) { wx = Math.sin(T * 31) * am; wy = Math.cos(T * 27) * am; }
    cx.clearRect(-700, -700, 3000, 2600);
    if (!give) { var gr = cx.createRadialGradient(A.x, A.y, 10, A.x, A.y, A.r1 + A.st * 3 + 14); gr.addColorStop(0, flash ? 'rgba(251,226,125,' + (.4 + flash * .5) + ')' : 'rgba(166,203,238,.38)'); gr.addColorStop(1, 'rgba(166,203,238,0)'); cx.fillStyle = gr; cx.beginPath(); cx.arc(A.x, A.y, A.r1 + A.st * 3 + 14, 0, 6.283); cx.fill(); }
    ns += (nn - ns) * Math.min(1, dt * 8);
    for (i = 0; i < 4; i++) { if (i > ns + .4 || give && i >= c.length) continue; cx.beginPath(); cx.arc(X, Y, (A.r1 + A.st * i) * k, 0, 6.283); cx.lineWidth = (wide ? 3 : 2.2) * Math.max(.6, k); cx.strokeStyle = i < c.length ? '#FFF6D2' : 'rgba(255,246,210,.35)'; cx.setLineDash(i < c.length ? [] : [7, 9]); cx.stroke(); cx.setLineDash([]); }
    if (!P && !N && !give) { cx.beginPath(); cx.arc(X, Y, A.nu * .55, 0, 6.283); cx.setLineDash([6, 7]); cx.strokeStyle = '#F5B8D3'; cx.lineWidth = 3; cx.stroke(); cx.setLineDash([]); }
    if (d && P + N && !give) { cx.beginPath(); for (i = 0; i < 8; i++) { var an = i * .785 + T * .4, r0 = A.nu * (Math.min(1, .35 + Math.sqrt(P + N) / 7)) + 9 + Math.sin(T * 9 + i) * 2; cx.moveTo(X + Math.cos(an) * r0, Y + Math.sin(an) * r0); cx.lineTo(X + Math.cos(an) * (r0 + (wide ? 9 : 5)), Y + Math.sin(an) * (r0 + (wide ? 9 : 5))); } cx.strokeStyle = '#F6AC80'; cx.lineWidth = 4; cx.lineCap = 'round'; cx.stroke(); }
    var f = Math.min(1, dt * 9); if (g.still) f = 1;
    bits.forEach(function (b) {
      if (b.out) { b.x += b.vx * dt; b.vy += 900 * dt; b.y += b.vy * dt; b.a -= dt * 1.8; if (b.a > 0) { cx.globalAlpha = b.a; disc(b, b.x, b.y, 1); cx.globalAlpha = 1; } return; }
      var tx, ty; if (b.k === 'e') { var R = A.r1 + A.st * b.s, a = b.ang + spin[b.s]; tx = Math.cos(a) * R; ty = Math.sin(a) * R; } else { tx = b.dx + wx; ty = b.dy + wy; }
      if (b.rx == null) { b.rx = b.x - A.x; b.ry = b.y - A.y; } if (b.near) { b.rx += (tx - b.rx) * Math.min(1, f * 2.5); b.ry += (ty - b.ry) * Math.min(1, f * 2.5); } else { b.rx += (tx - b.rx) * f; b.ry += (ty - b.ry) * f; } if (Math.hypot(tx - b.rx, ty - b.ry) < 5) b.near = 1;
      b.r += (b.tr - b.r) * f; b.x = A.x + b.rx; b.y = A.y + b.ry; disc(b, X + b.rx * k, Y + b.ry * k, k);
    });
    bits = bits.filter(function (b) { return !b.out || b.a > 0; });
  });

  function change(k, d) {
    if (busy || placing || g.paused) return; if (zoom) unzoom(); var v = k === 'p' ? P : k === 'n' ? N : E, top = k === 'n' ? 28 : 20;
    if (v + d < 0) return; if (v + d > top) { g.say(k === 'n' ? 'That is too many neutrons for these small atoms.' : 'This diner only makes the first 20 elements.'); g.sfx('bump'); return; }
    if (k === 'p') { P += d; if (awake && P) { flash = 1; tell = .4; } } else if (k === 'n') N += d; else E += d;
    g.sfx(d > 0 ? 'pop' : 'tick'); sync();
  }
  function unzoom() { zoom = false; drawTable(); say(); }
  function serve() {
    if (busy || placing || g.paused) return; if (zoom) unzoom(); busy = true; tries++; var w = judge(o, P, N, E), was = awake; awake = true; drawRead();
    if (w) { slips++; mood('sad'); g.no(); g.feedback({ok: false, title: w[0], why: w[1], next: 'Fix the atom'}).then(function () { mood('happy'); busy = false; say(); }); return; }
    note.classList.add('done'); mood('glad'); g.ok(A.x, A.y, was ? 'Matched!' : 'You did it alone!'); score(slips === 0, o.q, (P + N ? cap(EL[P].name) + '-' + (P + N) : '') + ': ' + num(P, 'proton') + ', ' + num(N, 'neutron') + ', ' + num(E, 'electron'), 'Neutrons = ' + (P + N) + ' − ' + P + '. ' + num(P, 'proton') + ' and ' + num(E, 'electron') + ': charge ' + word(P - E) + '.');
    g.wait(900).then(function () { if (o.place && !lit[o.p]) { placing = true; slips = 0; drawTable(); say(); busy = false; } else deliver(); });
  }
  function score(ok, q, a, why) { if (!ok && bad.indexOf(n) < 0) bad.push(n); g.log({ok: ok, q: q, a: a, why: why, skill: o.kind}); }
  function put(z) {
    if (g.paused || busy) return; var t = home(z), h = home(o.p), nm = EL[o.p].name;
    if (!placing) { if (!wide && !zoom) { zoom = true; drawTable(); } g.say('<b>' + EL[z].s + '</b> is ' + EL[z].name + '. Atomic number ' + z + '.'); g.sfx('tick'); return; }
    if (z !== o.p) {
      busy = true; slips++; g.no(); var ion = o.c ? 'Use the atom before it became an ion: ' + h.sh.join(', ') + '. ' : '';
      g.feedback({ok: false, title: 'Not in group ' + GN[t.col] + ', period ' + (t.row + 1) + '.', why: ion + (t.row !== h.row ? 'The period is the number of shells. ' + cap(nm) + ' has ' + h.sh.length + '. ' : '') + (o.p === 2 ? 'Helium is special. Its only shell is full, so it sits with the noble gases in group 18.' : t.col !== h.col ? 'It has ' + h.out + ' outer electron' + (h.out > 1 ? 's' : '') + (h.col > 1 ? ', so the group number ends in ' + h.out + '.' : ', so it is in group ' + h.out + '.') : ''), next: 'Try another place'}).then(function () { busy = false; }); return;
    }
    busy = true; placing = false; lit[z] = 1; score(slips === 0, 'Where is ' + nm + ' (' + h.sh.join(', ') + ') in the periodic table?', 'Group ' + GN[h.col] + ', period ' + (h.row + 1), h.sh.length + ' shell' + (h.sh.length > 1 ? 's' : '') + ' and ' + h.out + ' outer electron' + (h.out > 1 ? 's' : '') + '.'); drawTable(); g.sfx('coin'); deliver();
  }
  function deliver() {
    lit[o.p] = 1; drawTable(); giving = 1; g.sfx('whoosh'); var x = EL[o.p], a = P + N, c = P - E;
    g.wait(800).then(function () { mood('glad'); return g.feedback({ok: true, title: cap(x.name) + '-' + a + (c ? ', charge ' + word(c) : '') + '. Thank you!', why: num(P, 'proton') + ' + ' + num(N, 'neutron') + ' = ' + a + '. ' + (o.iso ? ISO[o.p + '-' + a] || x.fact : x.fact), next: n === ROUNDS - 1 ? 'Finish' : 'Next customer'}); }).then(function () { n++; next(); });
  }
  function next() {
    if (n >= ROUNDS) return g.end({line: 'You served ' + ROUNDS + ' customers and lit up: ' + Object.keys(lit).map(function (z) { return EL[z].s; }).join(', ') + '.'});
    o = plans[n]; o.guide = n === 0 && g.level === 'bronze'; o.place = {bronze: [2, 4, 6], silver: [1, 4, 6], gold: [1, 4, 6]}[g.level].indexOf(n) >= 0; awake = n < (g.level === 'bronze' ? 6 : g.level === 'silver' ? 4 : 3); slips = tries = 0; give = giving = 0; bits = []; who = 'guest' + g.level + n + r.int(1, 999);
    var f = o.from || [0, 0, 0]; P = f[0]; N = f[1]; E = f[2]; placing = false; mood('happy'); note.className = 'ab-note'; note.innerHTML = '<b class="ab-big' + (L.text(o.big).length > (/ /.test(o.big) ? 17 : 10) ? ' long' : '') + (/^[A-Z][a-z]+-\d+$/.test(o.big) ? ' nb' : '') + '">' + o.big + '</b><p>' + o.say + '</p>';
    g.dots(n, ROUNDS, bad); drawTable(); busy = false; sync();
  }

  g.on(g.el, 'click', function (ev) {
    var b = ev.target.closest('button'), p, h; if (held && held.done) { held = null; return; } held = null;
    if (b) { var d = b.dataset; if (d.k) change(d.k, +d.d); else if ('back' in d) { if (!busy && !g.paused) unzoom(); } else if ('send' in d) serve(); else if ('clear' in d) { if (!busy && !placing) { var f = o.from || [0, 0, 0]; P = f[0]; N = f[1]; E = f[2]; g.sfx('down'); sync(); } } else if (d.z) put(+d.z); return; }
    p = g.pt(ev); bits.forEach(function (q) { if (!q.out && Math.hypot(q.x - p.x, q.y - p.y) < q.r + 4) h = q; }); if (h && !busy && !placing) change(h.k, -1);
  });
  g.on(g.el, 'pointerdown', function (ev) { var b = ev.target.closest('[data-k]'); held = b && {k: b.dataset.k, d: +b.dataset.d, t: 0}; });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (k) { g.on(g.el, k, function () { if (held) held.t = -1e9; }); });
  g.key = function (k) { var q = {p: 'p', n: 'n', e: 'e', P: 'p', N: 'n', E: 'e'}[k]; if (q) change(q, k === q ? 1 : -1); else if (k === 'Enter' && !/BUTTON/.test((document.activeElement || {}).tagName)) serve(); };
  g.bot = function (wrong) {
    if (busy) return false; if (placing) { put(wrong ? o.p % 20 + 1 : o.p); return true; }
    if (wrong) { var w = judge(o, P, N, E); if (!w) change('e', E < 20 ? 1 : -1); serve(); return true; }
    var tn = o.n === null ? calm(o.p) : o.n; if (P !== o.p) change('p', P < o.p ? 1 : -1); else if (N !== tn) change('n', N < tn ? 1 : -1); else if (E !== o.e) change('e', E < o.e ? 1 : -1); else serve(); return true;
  };
  g._ab = function () { return {o: o, P: P, N: N, E: E, placing: placing, awake: awake}; };
  next();
}

document.head.appendChild(L.h('style', '', '.ab-guest svg{width:100%;height:auto;animation:llgBob 2.8s ease-in-out infinite}.ab-note{display:grid;align-content:center;gap:10px;padding:16px 18px;border:4px solid #1F2A2E;border-radius:24px;background:#FFFDF6;text-align:center}.ab-note::after{content:"";position:absolute;left:130px;bottom:-19px;width:30px;height:30px;border:4px solid #1F2A2E;border-top:0;border-left:0;background:#FFFDF6;transform:rotate(45deg)}.ab-note.done{background:#D6F3DE}.ab-note.done::after{background:#D6F3DE}.ab-big{font:700 36px/1.12 Fraunces,serif;text-wrap:balance}.ab-big.long{font-size:29px}.ab-big.nb{white-space:nowrap}.ab-big sup{font-size:.6em}.ab-note p{font-size:20px;line-height:1.25;text-wrap:balance}' +
  '.ab-tile{display:inline-grid;width:92px;padding:2px 9px 5px;border:4px solid #1F2A2E;border-radius:14px;background:#FFF0B8;line-height:1}.ab-tile i{font:700 23px/1.1 Atkinson Hyperlegible,sans-serif;text-align:left}.ab-tile b{font-size:42px;line-height:.95}.ab-nuc{display:inline-flex;align-items:center;font-size:1.7em}.ab-nuc span{display:grid;margin-right:3px;text-align:right}.ab-nuc i{font:700 .44em/1.15 Atkinson Hyperlegible,sans-serif}' +
  '.ab-read{display:flex;gap:14px;align-items:center;padding:12px 16px;border:4px solid #1F2A2E;border-radius:22px;background:#FFFDF6}.ab-el{display:grid;flex:none;width:126px;height:142px;padding:7px 11px;border:4px solid #1F2A2E;border-radius:16px;text-align:center;align-content:space-between;background:#E8E4D8}.ab-el i{font:700 23px/1 Atkinson Hyperlegible,sans-serif;text-align:left}.ab-el b{font:700 54px/1 Fraunces,serif}.ab-el sup{font-size:.48em}.ab-el b.sm{font-size:38px;line-height:54px;white-space:nowrap}.ab-el span{font-size:19px;line-height:1.1;margin:0 -8px}.ab-read dl{flex:1;margin:0;display:grid;gap:3px;font-size:19px}.ab-read dl div{display:flex;justify-content:space-between;align-items:baseline;padding:3px 7px;border-radius:9px}.ab-read .un{background:#FFD3B5}.ab-read dd{margin:0;font-weight:700}.ab-read.nap .ab-el{background:#CFCBE8}.ab-nap{font-size:20px;line-height:1.3}' +
  '.ab-c{position:absolute;padding:0;border:2.5px solid #1F2A2E;border-radius:9px;background:#CFCBE8;font:700 21px/1 Fraunces,serif!important;cursor:pointer}.ab-c small{display:block;font:700 15px/1 Atkinson Hyperlegible,sans-serif}.ab-c.on{box-shadow:0 0 0 2.5px #FFF6D2}.ab-c:hover{filter:brightness(1.12)}.big{border-radius:14px}.big .ab-c{background:#FFFDF6}.big .ab-c:not(.on){animation:abAsk 1.6s ease-in-out infinite}@keyframes abAsk{50%{background:#FBE27D}}.zoom .ab-c:not(.on){animation:none!important;background:#CFCBE8!important}.zoom .llg-key{position:absolute;left:0;right:0;top:calc(100% + 8px);width:100%;color:#fff;font-weight:700}.ab-gn,.ab-pn{position:absolute;font:700 21px/1.1 Atkinson Hyperlegible,sans-serif;color:#FFF6D2;text-align:center}.ab-gn{top:32px}.ab-pn{left:0;width:22px;display:grid;place-items:center}.ab-tab em{position:absolute;top:0;left:0;right:0;text-align:center;font-style:normal;font-weight:700;color:#FFF6D2}' +
  '.ab-placing .ab-send,.ab-placing .ab-bin{opacity:.35;pointer-events:none}.ab-bin{display:flex;border:4px solid #1F2A2E;border-radius:22px;background:#FFFDF6;box-shadow:0 6px 0 #23756E;overflow:hidden}.ab-bin button{border:0;padding:0;background:none;cursor:pointer}.ab-b{flex:0 0 56px;font-size:38px!important;font-weight:700!important;background:#FFE0C9!important}.ab-b.plus{background:#CBEBD3!important}.ab-m{flex:1;display:grid;grid-template-columns:auto auto;align-content:center;justify-content:center;align-items:center;gap:0 10px;border-left:3px solid #1F2A2E!important;border-right:3px solid #1F2A2E!important}.ab-m svg{width:46px}.ab-m b{font:700 40px/1 Fraunces,serif;min-width:46px;text-align:left}.ab-m span{grid-column:1/3;font-size:20px;font-weight:700}.ab-bin button:hover{filter:brightness(.96)}.ab-send{display:flex;gap:12px}.ab-send .llg-key{min-height:0;height:100%;font-weight:700}.ab-send .llg-key--main{flex:1;color:#fff;font-size:29px!important;font-family:Fraunces,serif}' +
  '@container (min-width:641px){.ab-placing .ab-read{display:none}}@container (max-width:640px){.ab-placing .ab-bin,.ab-placing .ab-send{display:none}.ab-note{gap:2px;padding:4px 10px;border-width:3px;border-radius:16px}.ab-note::after{left:-9px;bottom:26px;width:14px;height:14px;border-width:3px;transform:rotate(135deg)}.ab-big{font-size:22px}.ab-big.long{font-size:18px}.ab-note p{font-size:15.5px;line-height:1.15}.ab-tile{grid-template-columns:auto auto;justify-self:center;align-items:center;gap:0 5px;width:auto;padding:1px 9px;border-width:2.5px;border-radius:9px}.ab-tile i{font-size:14.5px;line-height:1;text-align:right}.ab-tile b{grid-area:1/2/3/3;font-size:27px}.ab-big:has(.ab-tile){line-height:1}.ab-nuc{font-size:1.25em}.ab-read{flex-direction:column;gap:5px;padding:7px;border-width:3px;border-radius:16px}.ab-el{width:100%;height:88px;border-width:3px;padding:4px 8px}.ab-el i,.ab-el span{font-size:16px}.ab-el b,.ab-el b.sm{font-size:34px;line-height:1;margin-top:-12px}.ab-read dl{width:100%;font-size:14.5px;letter-spacing:-.01em;gap:1px}.ab-read dl div{padding:2px 3px}.ab-nap{font-size:16px;text-align:center}.ab-c{font-size:16.5px!important;border-width:2px;border-radius:7px;display:inline-flex;align-items:center;justify-content:center;gap:2px}.ab-c small{font-size:13px;letter-spacing:-.03em}.big .ab-c{flex-direction:column;gap:1px;font-size:20px!important}.big .ab-c small{font-size:15px}.ab-gn{top:14px;font-size:18px}.ab-pn{font-size:18px}' +
  '.ab-bin{flex-wrap:wrap;border-width:3px;border-radius:15px;box-shadow:0 3px 0 #23756E}.ab-m{order:-1;flex:1 0 100%;height:44px;gap:0 5px;grid-template-columns:auto auto auto;border:0!important;border-bottom:2.5px solid #1F2A2E!important}.ab-m svg{width:22px}.ab-m b{font-size:21px;min-width:0}.ab-m span{grid-column:auto;font-size:14.5px;letter-spacing:-.02em}.ab-b{flex:1 0 40%;height:40px;font-size:26px!important}.ab-b.plus{border-left:2.5px solid #1F2A2E!important}.ab-send .llg-key--main{font-size:24px!important}}'));

L.game({
  id: 'atom-builder', name: 'Atom Builder', topic: 'Atoms and the periodic table', grades: '7 to 10', time: '10 min', tone: 'indigo',
  goal: 'Your diner in space serves atoms. Read each order, build the atom and keep the customers happy.',
  how: ['Add protons, neutrons and electrons. Hold a button to add many.', 'Watch the read-out: which element, what mass, what charge?', 'Send it. Sometimes you must also find its place in the table.'],
  levels: {bronze: 'Atoms from numbers', silver: 'Isotopes and shells', gold: 'Ions'}, keys: 'P, N, E add one. Shift + P, N, E take one away. Enter sends.',
  sky: 'linear-gradient(#2B2A6B,#5A4BA8 75%)', cover: function (L) {
    function d(x, y, r, c, k) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '"/>' + (k ? '<path d="M' + (x - r * .45) + ' ' + y + 'h' + r * .9 + (k > 1 ? 'M' + x + ' ' + (y - r * .45) + 'v' + r * .9 : '') + '"/>' : ''); }
    var s = '', i, a, st = '', cx = 256, cy = 190; for (i = 0; i < 12; i++) { a = i * 2.4; s += d(+(cx + Math.cos(a) * 13 * Math.sqrt(i + .4)).toFixed(1), +(cy + Math.sin(a) * 13 * Math.sqrt(i + .4)).toFixed(1), 14, i % 2 ? AMB : RED, i % 2 ? 0 : 2); }
    [[78, 2], [128, 4]].forEach(function (q, k) { for (i = 0; i < q[1]; i++) { a = i * 6.283 / q[1] + .5 + k * .5; s += d(+(cx + Math.cos(a) * q[0]).toFixed(1), +(cy + Math.sin(a) * q[0]).toFixed(1), 13, BLU, 1); } });
    for (i = 0; i < 46; i++) st += '<circle cx="' + (i * 137 % 500) + '" cy="' + (i * 89 % 350) + '" r="' + (1 + i % 3 * .8) + '" fill="' + ['#fff', '#FBE27D', '#F5B8D3'][i % 3] + '"/>';
    return '<svg viewBox="0 0 500 460" preserveAspectRatio="xMidYMid slice"><rect width="500" height="460" fill="#433D93"/>' + st + '<g stroke="#1F2A2E" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><circle cx="104" cy="66" r="30" fill="#F6AC80"/><ellipse cx="104" cy="66" rx="52" ry="11" transform="rotate(-18 104 66)" fill="none" stroke="#FBE27D" stroke-width="8"/><circle cx="432" cy="66" r="22" fill="#99D6D1"/></g><circle cx="' + cx + '" cy="' + cy + '" r="146" fill="#A6CBEE" opacity=".2"/><g fill="none" stroke="#FFF6D2" stroke-width="4"><circle cx="' + cx + '" cy="' + cy + '" r="78"/><circle cx="' + cx + '" cy="' + cy + '" r="128"/></g><g stroke="#1F2A2E" stroke-width="3.4" stroke-linecap="round">' + s + '</g><g stroke="#1F2A2E" stroke-width="5"><path d="M-10 384h520v90H-10z" fill="#4FB3AA"/><path d="M-10 374h520v20H-10z" fill="#FBE27D"/></g><g transform="translate(46 268) scale(1.02)">' + L.creature('diner', {tone: 'pink', mood: 'wow', body: 'drop', top: 'none', eyes: 2, pattern: 'spots'}).replace(/<svg[^>]*>|<\/svg>/g, '') + '</g><g transform="translate(350 290) scale(.84)">' + L.creature('chef', {tone: 'green', mood: 'glad', body: 'box', top: 'antennae', eyes: 1, pattern: 'belly'}).replace(/<svg[^>]*>|<\/svg>/g, '') + '</g></svg>';
  }, start: start
});
if (window.__AB_TEST) window.__AB_TEST = {EL: EL, ISO: ISO, ION: ION, shells: shells, home: home, far: far, plan: plan, judge: judge, calm: calm};
})();
