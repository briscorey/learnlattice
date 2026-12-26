/* Monster Genes: inheritance and Punnett squares. Every monster is drawn from its alleles. Choose two parents for an order,
   fill the square, predict, then hatch real eggs: 4 eggs (luck shows) and a big batch (the ratio shows). */
(function () {
'use strict';
var L = window.LLG, I = L.INK, ROUNDS = 8;

/* ── genes: allele 0 is written first. co: both alleles show. Letters whose capital and small forms look different ── */
var GENES = {
  horns: {al: ['H', 'h'], ph: [['with horns', 'horns', {horns: 1}], ['with no horns', 'no horns', {}]]},
  tail: {al: ['T', 't'], ph: [['with a tail', 'a tail', {tail: 1}], ['with no tail', 'no tail', {}]]},
  wings: {al: ['F', 'f'], ph: [['with no wings', 'no wings', {}], ['with wings', 'wings', {wings: 1}]]},
  spots: {al: ['N', 'n'], ph: [['with no spots', 'no spots', {}], ['with spots', 'spots', {spots: 1}]]},
  colour: {al: ['B', 'b'], ph: [['with blue skin', 'blue skin', {col: '#8DBBEE'}], ['with yellow skin', 'yellow skin', {col: '#FBE07A'}]]},
  coat: {co: 1, al: ['C<sup>R</sup>', 'C<sup>W</sup>'], ph: [['that are all red', 'all red', {col: '#EE8C80'}], ['with red and white patches', 'red and white patches', {col: '#EE8C80', col2: '#FFFDF6'}], ['that are all white', 'all white', {col: '#FFFDF6'}]]},
  sex: {co: 1, sex: 1, al: ['X', 'Y'], ph: [['that are female', 'female', {sex: '♀'}], ['that are male', 'male', {sex: '♂'}]]}
};
var WG = {}; // the gene in play
function sorted(p) { return p[0] <= p[1] ? p : [p[1], p[0]]; }
function pheno(gn, p) { var s = p[0] + p[1], G = GENES[gn]; return G.co ? s : s < 2 ? 0 : 1; }
function boxes(a, b) { return [[a[0], b[0]], [a[1], b[0]], [a[0], b[1]], [a[1], b[1]]].map(sorted); }
function count(gn, a, b, ph) { return boxes(a, b).filter(function (x) { return pheno(gn, x) === ph; }).length; }
function tx(gn, p) { return '<b class="mg-g">' + sorted(p).map(function (i) { return GENES[gn].al[i]; }).join('') + '</b>'; }
function word(p) { if (WG.co) return p[0] !== p[1] ? 'heterozygous' : 'homozygous'; return p[0] !== p[1] ? 'heterozygous' : p[0] ? 'homozygous recessive' : 'homozygous dominant'; }
function tok(gn, i, cls) { return '<b class="mg-a a' + (i == null ? 'q' : i) + ' ' + (cls || '') + '"><span>' + (i == null ? '?' : GENES[gn].al[i]) + '</span></b>'; }
var FR = {0: 'none', 1: '1 in 4', 2: 'half', 3: '3 in 4', 4: 'all'}, PC = {0: '0%', 1: '25%', 2: '50%', 3: '75%', 4: '100%'};

/* ── the monsters ── */
function fuzz() { for (var s = '', i = 0; i < 18; i++) { var a = i / 18 * 6.2832 - 1.5708, b = a + .1745, c = a + .349, f = function (t, r) { return (75 + Math.cos(t) * r * .86).toFixed(1) + ' ' + (89 + Math.sin(t) * r).toFixed(1); }; s += (i ? '' : 'M' + f(a, 50)) + 'Q' + f(b, 63) + ' ' + f(c, 50); } return s + 'z'; }
var SHAPE = [
  {p: 'M75 34c30 0 47 24 47 54s-17 54-47 54-47-24-47-54 17-54 47-54z', hx: 27, hy: 46, ey: 76},
  {p: 'M75 32c21 0 30 13 33 31 3 17 17 27 17 47 0 24-20 33-50 33s-50-9-50-33c0-20 14-30 17-47 3-18 12-31 33-31z', hx: 21, hy: 44, ey: 70},
  {p: 'M48 36h54c12 0 19 8 19 19v66c0 14-8 21-22 21H51c-14 0-22-7-22-21V55c0-11 7-19 19-19z', hx: 29, hy: 42, ey: 74},
  {p: fuzz(), hx: 25, hy: 46, ey: 76}
], uid = 0;
var ACC = [
  '<path d="M38 112q37 17 74 0l3 12q-40 18-80 0z" fill="#EE7F6E"/><path d="M92 121l15-3 5 25-15 3z" fill="#EE7F6E"/>',
  '<path d="M75 118l-19-10v21zM75 118l19-10v21z" fill="#6FB7E8"/><circle cx="75" cy="118" r="5" fill="#fff"/>',
  '<path d="M36 112q39 16 78 0" fill="none" stroke-width="9"/><path d="M36 112q39 16 78 0" fill="none" stroke="#5FB57C" stroke-width="4"/><path d="M66 122h18l3 15H63z" fill="#FBD34D"/>',
  '<g fill="#F58BB8"><circle cx="37" cy="60" r="7"/><circle cx="49" cy="60" r="7"/><circle cx="39" cy="71" r="7"/><circle cx="48" cy="71" r="7"/><circle cx="43" cy="51" r="7"/></g><circle cx="43" cy="63" r="5" fill="#FBD34D"/>',
  '<g stroke-width="2.4"><circle cx="75" cy="108" r="6" fill="#CDB6F1"/><circle cx="60" cy="106" r="6" fill="#FBE27D"/><circle cx="90" cy="106" r="6" fill="#99D6D1"/><circle cx="46" cy="101" r="6" fill="#F6AC80"/><circle cx="104" cy="101" r="6" fill="#F5B8D3"/></g>'];
/* t: {horns, tail, wings, spots, col, col2, sex}; b: the breed {shape, col, eyes} */
function mon(b, t, o) {
  o = o || {}; var S = SHAPE[b.shape], c = t.col || b.col, k = 'mgc' + (++uid), s = '', by = o.baby, ey = S.ey + (by ? 8 : 0), xs = b.eyes === 1 ? [75] : b.eyes === 3 ? [51, 75, 99] : [59, 91], R = (b.eyes === 1 ? 14 : b.eyes === 3 ? 9 : 11) * (by ? 1.18 : 1), my = ey + R + 7;
  s += '<g stroke="' + I + '" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round">';
  if (t.wings) { var w = '<path d="M44 92L2 38q-6 20 2 38-9 5-9 18 13-1 18 7 7-8 16-1 6-8 16-4z" fill="#CFE9F7"/><path d="M8 50l28 38M4 78l30 13" fill="none" stroke-width="2.4"/>'; s += w + '<g transform="translate(150 0) scale(-1 1)">' + w + '</g>'; }
  if (t.tail) s += '<path d="M104 130c30 10 48-8 42-30" fill="none" stroke-width="17"/><path d="M104 130c30 10 48-8 42-30" fill="none" stroke="' + c + '" stroke-width="10"/><path d="M146 106c-13-6-14-20-3-31 12 8 16 23 3 31z" fill="#F6AC80"/>';
  s += '<ellipse cx="55" cy="143" rx="15" ry="8" fill="' + c + '"/><ellipse cx="95" cy="143" rx="15" ry="8" fill="' + c + '"/><path d="' + S.p + '" fill="' + c + '"/></g>';
  s += '<clipPath id="' + k + '"><path d="' + S.p + '"/></clipPath><g clip-path="url(#' + k + ')">';
  if (t.col2) s += '<g fill="' + t.col2 + '" stroke="' + I + '" stroke-width="2"><path d="M20 30h44q10 22-8 34-24 8-40 0z"/><path d="M96 88q26-14 38 4v40q-26 8-36-8-12-18-2-36z"/><path d="M30 116q22-10 32 6 4 18-10 30H20z"/></g>';
  else s += '<ellipse cx="75" cy="138" rx="30" ry="27" fill="#fff" opacity=".42"/>';
  if (t.spots) s += '<g fill="#7A3E8E" stroke="' + I + '" stroke-width="2"><circle cx="41" cy="102" r="9"/><circle cx="109" cy="98" r="10"/><circle cx="61" cy="126" r="8"/><circle cx="94" cy="125" r="8"/><circle cx="75" cy="45" r="8"/><circle cx="34" cy="76" r="6"/><circle cx="116" cy="72" r="6"/></g>';
  s += '</g><g stroke="' + I + '" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round">';
  if (t.horns) [-1, 1].forEach(function (d) { s += '<g transform="translate(' + (75 + d * S.hx) + ' ' + S.hy + ') scale(' + d + ' 1)"><path d="M-9 -1C6-6 6-24 1-41c15 7 25 25 13 44q-12 6-23-4z" fill="#FFF3C9"/><path d="M4-12l13-1M5-23l10 0" fill="none" stroke-width="2.4"/></g>'; });
  else s += '<path d="M67 ' + (S.hy - 11) + 'q-3-12-12-13M76 ' + (S.hy - 12) + 'q0-13 7-18" fill="none"/>';
  if (o.acc != null) s += ACC[o.acc % 5];
  s += '</g>' + xs.map(function (x) {
    if (o.mood === 'glad') return '<path d="M' + (x - R * .9) + ' ' + (ey + 3) + 'q' + R * .9 + ' ' + -R * 1.5 + ' ' + R * 1.8 + ' 0" fill="none" stroke="' + I + '" stroke-width="4" stroke-linecap="round"/>';
    return '<circle cx="' + x + '" cy="' + ey + '" r="' + R + '" fill="#fff" stroke="' + I + '" stroke-width="3"/><circle cx="' + (x + 1) + '" cy="' + (ey + 1) + '" r="' + R * .54 + '" fill="' + I + '"/><circle cx="' + (x + 3) + '" cy="' + (ey - 2) + '" r="' + R * .2 + '" fill="#fff"/>';
  }).join('');
  s += '<g stroke="' + I + '" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round">' + (o.mood === 'glad' || by ? '<path d="M64 ' + my + 'h22q-2 12-11 12t-11-12z" fill="#A92B1E"/>' : '<path d="M62 ' + my + 'q13 12 26 0" fill="none"/><path d="M69 ' + (my + 4) + 'l3 7 4-5z" fill="#fff" stroke-width="2.4"/>') + '</g><g fill="#F0719F" opacity=".5"><ellipse cx="' + (xs[0] - R - 1) + '" cy="' + (my + 1) + '" rx="6" ry="4"/><ellipse cx="' + (xs[xs.length - 1] + R + 1) + '" cy="' + (my + 1) + '" rx="6" ry="4"/></g>';
  if (by) s += '<path d="M30 122l11-9 11 10 12-10 12 10 12-10 12 10 11-9 9 8c0 22-18 33-45 33s-45-11-45-33z" fill="#FFFDF6" stroke="' + I + '" stroke-width="3.6" stroke-linejoin="round"/>';
  if (t.sex) s += '<circle cx="122" cy="34" r="19" fill="#fff" stroke="' + I + '" stroke-width="3"/><text x="122" y="44" font-size="28" font-weight="700" text-anchor="middle" fill="' + I + '">' + t.sex + '</text>';
  return '<svg class="mg-m" viewBox="-10 0 170 156" aria-hidden="true">' + s + '</svg>';
}
function egg(c, i) { return '<svg class="mg-m mg-egg" style="animation-delay:-' + i * .3 + 's" viewBox="-10 0 170 156"><path d="M75 16c28 0 46 38 46 70s-18 56-46 56-46-24-46-56 18-70 46-70z" fill="' + c + '" stroke="' + I + '" stroke-width="4"/><g fill="#fff" opacity=".6"><circle cx="60" cy="62" r="10"/><circle cx="92" cy="92" r="12"/><circle cx="58" cy="110" r="8"/></g></svg>'; }

function room(W, H, wide) {
  var fl = wide ? 424 : 470, s = '<path d="M-600-600H' + (W + 600) + 'V' + fl + 'H-600z" fill="#F9D9C3"/><g stroke="#EFC3A6" stroke-width="3">';
  for (var x = -600; x < W + 600; x += 75) s += '<path d="M' + x + '-600V' + fl + '"/>';
  s += '</g><g stroke="' + I + '" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">';
  [[wide ? -190 : -300, 150], [W + (wide ? 190 : 300), 150]].forEach(function (p) { s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="118" fill="#8C6BC4"/><path d="M' + (p[0] - 112) + ' ' + (p[1] + 38) + 'q60-44 112-6t112 0a118 118 0 0 1-224 6z" fill="#5E9E86"/><circle cx="' + (p[0] + 34) + '" cy="' + (p[1] - 46) + '" r="26" fill="#FFF3C9"/><path d="M' + p[0] + ' ' + (p[1] - 118) + 'v236M' + (p[0] - 118) + ' ' + p[1] + 'h236" fill="none"/>'; });
  s += '<path d="M-600 ' + fl + 'H' + (W + 600) + 'v800H-600z" fill="#C98F62"/><path d="M-600 ' + (fl + 58) + 'H' + (W + 600) + 'M-600 ' + (fl + 122) + 'H' + (W + 600) + 'M-600 ' + (fl + 200) + 'H' + (W + 600) + '" stroke="#A9714A" stroke-width="3"/>';
  if (wide) { s += '<path d="M-20 352q290 60 580 0" fill="none"/>'; for (x = 0; x < 11; x++) { var gx = 8 + x * 51, gy = 352 + 30 * (1 - Math.pow((gx - 270) / 290, 2)); s += '<path d="M' + gx + ' ' + gy + 'h34l-17 34z" fill="' + ['#EE7F6E', '#FBD34D', '#7CC790', '#8DBBEE', '#C9B2F0'][x % 5] + '"/>'; } }
  return s + '</g><g opacity=".5" fill="#FFF3C9"><ellipse cx="' + W / 2 + '" cy="' + (fl + 60) + '" rx="' + W * .6 + '" ry="40"/></g>';
}

function start(g) {
  var r = g.rng, W = g.W, H = g.H, wide = g.wide, n = 0, bad = [], cur = null, slips = 0, breed, gn, G, sel = [null, null], key0 = null, plan;
  g.svg(room(W, H, wide));
  /* things on the floor, seen when no monsters are waiting there */
  var props = g.svg((wide ? '<g>' : '<g transform="translate(-412 206) scale(.69)">') + '<g stroke="' + I + '" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path d="M620 520h150l-16 62H636z" fill="#E5B54C"/><path d="M636 540h118M641 560h108" fill="none"/><path d="M640 520c0-34 34-34 34 0M668 520c0-44 40-44 40 0M706 520c0-34 38-34 38 0" fill="#CDEBF0"/><path d="M880 586h64l8-52h-80z" fill="#EE7F6E"/><path d="M912 534c-4-34-34-46-52-40 2 26 26 42 52 40zM912 534c0-42 22-62 46-60 2 34-18 56-46 60z" fill="#7CC790"/><path d="M1050 540h50v46h-50z" fill="#8DBBEE"/><path d="M1104 540h50v46h-50z" fill="#FBE07A"/><path d="M1076 492h50v46h-50z" fill="#F5B8D3"/><circle cx="100" cy="560" r="25" fill="#EE7F6E"/><path d="M76 554q24 16 48 0" fill="none"/><path d="M220 584q-8-46 40-46h120q44 0 40 46z" fill="#B99AE6"/><path d="M236 566h168" fill="none" stroke="#FBE07A" stroke-width="9"/></g><g font-family="Fraunces,serif" font-size="30" font-weight="700" text-anchor="middle" fill="' + I + '"><text x="1075" y="574">A</text><text x="1129" y="574">a</text><text x="1101" y="526">B</text></g><g transform="translate(275 490) scale(.6)">' + mon({shape: 3, col: '#F6B98F', eyes: 2}, {}, {mood: 'glad'}).replace(/<\/?svg[^>]*>/g, '') + '</g></g>');
  var ord = g.div('mg-ord', '', wide ? 16 : 6, wide ? 12 : 4, wide ? 530 : 408, wide ? 108 : 76),
    nests = [0, 1].map(function (i) { return g.div('mg-nest', '', wide ? 16 + i * 274 : 6 + i * 206, wide ? 128 : 86, wide ? 256 : 202, wide ? 206 : 112); }),
    board = g.div('mg-board', '', wide ? 562 : 6, wide ? 12 : 204, wide ? 420 : 232, wide ? 398 : 206),
    key = g.div('mg-key', '', wide ? 996 : 244, wide ? 12 : 204, wide ? 190 : 170, wide ? 398 : 206),
    low = g.div('mg-low', '', wide ? 16 : 6, wide ? 342 : 416, wide ? 530 : 408, wide ? 148 : 108),
    pens = g.div('mg-pens', '', wide ? 16 : 6, wide ? 424 : 204, wide ? 1168 : 408, wide ? 172 : 430);
  if (wide) low.style.zIndex = 3;

  function show(e, on) { e.style.display = on ? '' : 'none'; if (e === pens) show(props, !on); }
  function wait(o) { return new Promise(function (res) { cur = o; o.end = function (v) { cur = null; res(v); }; }); }
  function newBreed(gene) { gn = gene; G = WG = GENES[gn]; var cols = ['#99D6D1', '#F5B8D3', '#B7E0A4', '#F6B98F', '#C9B2F0']; breed = {shape: r.int(0, 3), col: r.pick(cols), eyes: r.pick([1, 2, 2, 3]), x: {}}; if (gene === 'coat' || gene === 'colour') breed.x = r.pick([{horns: 1}, {tail: 1}, {}]); }
  function look(gene, p) { return Object.assign({}, breed.x, G2(gene, pheno(gene, p))); }
  function G2(gene, ph) { return GENES[gene].ph[ph][2]; }
  function order(txt, seed) { ord.innerHTML = '<div class="mg-cust">' + g.creature('mgc' + n + (seed || ''), {mood: 'happy', tone: ['orange', 'pink', 'teal', 'yellow', 'indigo', 'green'][n % 6]}) + '</div><div class="mg-bub">' + txt + '</div>'; }
  function mood(m) { var c = ord.querySelector('.mg-cust'); if (c) c.innerHTML = g.creature('mgc' + n, {mood: m, tone: ['orange', 'pink', 'teal', 'yellow', 'indigo', 'green'][n % 6]}); }
  /* a parent in its nest. gs: [[gene, alleles]...], o: {acc, name, slots, hide} */
  function nest(i, gs, o) {
    o = o || {}; var e = nests[i];
    if (!gs) { e.innerHTML = '<div class="mg-straw"></div><p class="mg-empty">Parent ' + (i + 1) + '</p>'; return; }
    var t = Object.assign({}, breed.x); gs.forEach(function (x) { Object.assign(t, G2(x[0], pheno(x[0], x[1]))); });
    e.innerHTML = '<div class="mg-straw"></div><div class="mg-par">' + mon(breed, t, {acc: o.acc}) + '</div><div class="mg-gt">' + gs.map(function (x) { return '<span>' + sorted(x[1]).map(function (a, j) { return o.slots ? '<button type="button" class="mg-slot" data-slot="' + i + j + '" aria-label="Allele ' + (j + 1) + ' of parent ' + (i + 1) + '">' + tok(x[0], null) + '</button>' : tok(x[0], o.hide && j ? null : a); }).join('') + '</span>'; }).join('') + '</div>' + (o.cap && wide ? '<p class="mg-cap">' + o.cap + '</p>' : '');
  }
  var HH = '<small><b>Homozygous:</b> two the same.</small><small><b>Heterozygous:</b> two different.</small>';
  function setKey(extra) {
    if (G.sex) { key.innerHTML = '<h3>Sex</h3><p>' + tok(gn, 0) + tok(gn, 0) + ' female</p><p>' + tok(gn, 0) + tok(gn, 1) + ' male</p>' + (extra || ''); return; }
    if (G.co) { key.innerHTML = '<h3>Skin</h3><p>' + tok(gn, 0) + tok(gn, 0) + ' red</p><p>' + tok(gn, 0) + tok(gn, 1) + ' patches</p><p>' + tok(gn, 1) + tok(gn, 1) + ' white</p><small><b>Codominant:</b> both alleles show.</small>' + (extra || ''); return; }
    key.innerHTML = '<h3>The gene</h3><p>' + tok(gn, 0) + ' <span>' + G.ph[0][1] + '<small>dominant</small></span></p><p>' + tok(gn, 1) + ' <span>' + G.ph[1][1] + '<small>recessive</small></span></p><div class="mg-words">' + (extra || '<small>One ' + G.al[0] + ' is enough to show ' + G.ph[0][1] + '.</small>') + (wide ? HH : '') + '</div>';
  }
  /* the Punnett square: parent 1 across the top, parent 2 down the side */
  function square(host, gene, a, b, o) {
    o = o || {}; var bs = a && b ? boxes(a, b) : null; host.innerHTML = (o.head ? '<h3>' + o.head + '</h3>' : '') + '<div class="mg-sq' + (o.small ? ' sm' : '') + '"><i></i>' + [0, 1].map(function (j) { return '<div class="mg-h">' + (a ? tok(gene, a[j]) : '') + '</div>'; }).join('') + [0, 1].map(function (row) { return '<div class="mg-h">' + (b ? tok(gene, b[row]) : '') + '</div>' + [0, 1].map(function (c) { return '<button type="button" class="mg-box" data-box="' + (o.id || '') + (row * 2 + c) + '" aria-label="Box ' + (row * 2 + c + 1) + '"></button>'; }).join(''); }).join('') + '</div>';
    return {el: host, gene: gene, bs: bs, box: function (i) { return host.querySelectorAll('.mg-box')[i]; }};
  }
  function fillBox(s, i) { var e = s.box(i), p = s.bs[i]; e.innerHTML = mon(breed, Object.assign({}, breed.x, G2(s.gene, pheno(s.gene, p))), {}) + tx(s.gene, p); e.classList.add('in'); e.classList.remove('on'); g.sfx('pop'); }
  async function autoFill(s) { for (var i = 0; i < 4; i++) { fillBox(s, i); await g.wait(g.still ? 60 : 170); } }

  /* bronze: put a genotype tile in every box */
  async function tiles(s) {
    var at = 0, a = sel[0].p, b = sel[1].p, ts = r.shuffle([[0, 0], [0, 1], [1, 1]]), pick = null;
    show(low, 1); low.innerHTML = '<p class="mg-lab">Which alleles go in the ringed box?</p><div class="mg-tiles">' + ts.map(function (t, i) { return '<button type="button" class="llg-key mg-tile" data-tile="' + i + '">' + tx(gn, t) + '</button>'; }).join('') + '</div>';
    g.say('Each box gets one allele from the top and one from the side.');
    function ring() { for (var i = 0; i < 4; i++) s.box(i).classList.toggle('on', i === at); }
    ring();
    return wait({
      put: async function (ti, bi) {
        if (s.box(bi).classList.contains('in')) return; var t = ts[ti], me = cur;
        if (t[0] + t[1] === s.bs[bi][0] + s.bs[bi][1]) { fillBox(s, bi); at = [0, 1, 2, 3].findIndex(function (i) { return !s.box(i).classList.contains('in'); }); if (at < 0) return me.end(); ring(); return; }
        slips++; cur = null; g.no(); var x = s.bs[bi];
        await g.feedback({ok: false, title: 'Follow the two lines into the box.', why: 'From above: ' + tok(gn, a[bi % 2]) + ' From the side: ' + tok(gn, b[bi >> 1]) + ' Together that is ' + tx(gn, x) + '.', next: 'Try again'}); cur = me;
      },
      click: function (d) { if (d.tile) { this.put(+d.tile, at); } else if (d.box && !s.box(+d.box).classList.contains('in')) { at = +d.box; ring(); } },
      drag: function (d, p) { var e = document.elementFromPoint(p.clientX, p.clientY), b = e && e.closest('.mg-box'); if (b) this.put(+d.tile, +b.dataset.box); },
      r: function () { this.put(ts.findIndex(function (t) { return t[0] + t[1] === s.bs[at][0] + s.bs[at][1]; }), at); }, w: function () { this.put(ts.findIndex(function (t) { return t[0] + t[1] !== s.bs[at][0] + s.bs[at][1]; }), at); }
    });
  }
  /* tap the boxes that show the trait, then Done */
  async function mark(s, ph) {
    var on = [0, 0, 0, 0], ge = GENES[s.gene], P = ge.ph[ph], id = s.id || '';
    show(low, 1); low.innerHTML = '<p class="mg-lab">Tap every box for a baby <b>' + P[0].replace('that are ', '') + '</b>.</p><div class="mg-tiles"><button type="button" class="llg-key llg-key--main" data-done="1">Done</button></div>';
    g.say('Tap every box that fits. None? Press Done.'); s.el.classList.add('pick');
    await wait({
      click: async function (d) {
        var me = this; if (d.box && d.box.slice(0, id.length) === id && s.el.contains(d.el)) { var i = +d.box.slice(-1); on[i] ^= 1; s.box(i).classList.toggle('hit', !!on[i]); g.sfx('tick'); return; }
        if (!d.done) return; var w = s.bs.findIndex(function (x, i) { return !!on[i] !== (pheno(s.gene, x) === ph); });
        if (w < 0) { me.end(); return; }
        slips++; cur = null; g.no(); s.box(w).classList.add('look'); var x = s.bs[w], show1 = ge.ph[pheno(s.gene, x)][1];
        await g.feedback({ok: false, title: 'Look at the ' + tx(s.gene, x) + ' box.', why: ge.sex ? 'X and X make a female. X and Y make a male.' : ge.co ? (x[0] !== x[1] ? 'Both alleles show here, so this baby has patches of red and white.' : 'Two of the same allele: this baby is ' + show1 + '.') : x[0] !== x[1] ? 'One ' + ge.al[0] + ' is enough. This baby shows <b>' + show1 + '</b> and hides ' + ge.al[1] + '.' : 'This baby has two ' + ge.al[x[0]] + ', so it shows <b>' + show1 + '</b>.', next: 'Try again'});
        s.box(w).classList.remove('look'); cur = me;
      },
      r: function () { var i = s.bs.findIndex(function (x, i) { return !!on[i] !== (pheno(s.gene, x) === ph); }); if (i < 0) this.click({done: 1}); else this.click({box: id + i, el: s.box(i)}); }, w: function () { this.click({done: 1}); }
    });
    s.el.classList.remove('pick');
  }
  function gauge(N, unit) { return '<div class="mg-gauge"><div class="mg-track"><i class="mg-fill"></i><b class="mg-flag"><span></span></b></div><div class="mg-tick"><span>0</span><span>' + N / 2 + unit + '</span><span>' + N + unit + '</span></div></div>'; }
  /* silver and gold: put the flag where the big batch should land */
  async function flag(o) { // {N, step, want, label, why(v), unit}
    var v = null, N = o.N; show(low, 1); low.innerHTML = '<p class="mg-lab">' + o.label + '</p><div class="mg-row">' + gauge(N, o.unit || '') + '<button type="button" class="llg-key llg-key--main" data-done="1">' + (o.btn || 'Hatch') + '</button></div>';
    g.say(o.say || 'Set the flag, then hatch the eggs.'); var tr = low.querySelector('.mg-track'), fl = low.querySelector('.mg-flag'), me;
    function set(x) { v = Math.max(0, Math.min(N, Math.round(x / o.step) * o.step)); fl.style.left = v / N * 100 + '%'; fl.classList.add('set'); fl.firstChild.textContent = v + (o.unit || ''); g.sfx('tick'); }
    fl.style.left = '0%'; fl.firstChild.textContent = '?';
    function at(p, e) { var b = tr.getBoundingClientRect(); if (cur === me) set((e.clientX - b.left) / b.width * N); }
    g.drag(low.querySelector('.mg-gauge'), {start: function (p, e) { at(p, e); }, move: function (p, q, e) { at(p, e); }});
    me = {
      click: async function (d) {
        if (!d.done) return; if (v === null) { g.say('Drag the flag along the line first.'); return; } if (v === o.want) return me.end();
        slips++; cur = null; g.no(); await g.feedback({ok: false, title: o.no || 'The flag is not there yet.', why: o.why(v), next: 'Move the flag'}); cur = me;
      },
      key: function (k) { if (k === 'ArrowRight' || k === 'ArrowLeft') set((v || 0) + (k === 'ArrowRight' ? o.step : -o.step)); if (k === 'Enter') this.click({done: 1}); },
      r: function () { if (v !== o.want) set(o.want); else this.click({done: 1}); }, w: function () { set(o.want ? 0 : N); this.click({done: 1}); }
    };
    await wait(me);
  }
  /* a real family of four, then a big batch. hit(kid) -> bool; make() -> {look, hit} */
  async function hatch(make, name, want, N) {
    show(low, 1); cur = null; low.innerHTML = '<div class="mg-eggs">' + [0, 1, 2, 3].map(function (i) { return '<div>' + egg(breed.col, i) + '</div>'; }).join('') + '<p class="mg-count">4 eggs…</p></div>' + gauge(N, '');
    var fl = low.querySelector('.mg-flag'), fi = low.querySelector('.mg-fill'), ct = low.querySelector('.mg-count'), k = 0, big = 0; fl.style.left = want / N * 100 + '%'; fl.classList.add('set'); fl.firstChild.textContent = want; g.say('First a small family of 4 eggs.');
    await g.wait(500); var es = low.querySelectorAll('.mg-eggs>div');
    for (var i = 0; i < 4; i++) { var b = make(); if (b.hit) k++; es[i].innerHTML = mon(breed, b.look, {baby: 1}); es[i].className = 'born' + (b.hit ? ' hit' : ''); g.sfx('pop'); await g.wait(g.still ? 80 : 330); }
    ct.innerHTML = '4 eggs: <b>' + k + '</b><br>' + name; await g.wait(800); g.say('Now ' + N + ' eggs from the same pair.');
    for (i = 1; i <= 25; i++) { for (var j = 0; j < N / 25; j++) if (make().hit) big++; fi.style.width = big / N * 100 + '%'; ct.innerHTML = Math.round(i * N / 25) + ' eggs: <b>' + big + '</b><br>' + name; await g.wait(g.still ? 10 : 45); }
    return {k: k, big: big, say: N + ' eggs: ' + big + ' ' + name + '. The square says ' + want + '.' + (!want || want === N ? ' All four boxes agree, so there is no luck here.' : big === want ? ' Exactly on it this time.' : Math.abs(big - want) > N * .08 ? ' Luck moved it more than usual.' : ' Close, not exact.') + (want && want < N && k !== want / N * 4 ? ' In a small family, luck shows more: ' + k + ' of 4.' : '')};
  }
  function maker(gene, a, b, ph) { return function () { var x = r.pick(boxes(a, b)); return {look: look(gene, x), hit: pheno(gene, x) === ph}; }; }

  /* ── round 1: choose the parents ── */
  function pairText(o) { // the order in words
    var A = G.ph[o.ph][0]; if (o.word) return 'My pair: ' + o.word + '.'; if (o.some) return 'One baby <b>' + A + '</b>, please. None of these parents has any!'.replace('any', G.ph[o.ph][1]);
    if (o.style === 'pct') return '<b>' + PC[o.k] + '</b> of the babies <b>' + A + '</b>, please.';
    if (o.style === 'ratio') return 'Babies in the ratio <b>' + o.k + ' : ' + (4 - o.k) + '</b>, ' + G.ph[o.ph][1] + ' : ' + G.ph[1 - o.ph][1] + '.';
    if (/^that are/.test(A)) return 'I want about <b>' + (o.k === 2 ? 'half' : FR[o.k]) + '</b> of the babies to be <b>' + G.ph[o.ph][1] + '</b>.';
    return o.k === 4 ? 'Every baby <b>' + A + '</b>, please.' : o.k === 0 ? 'A pair that can <b>never</b> have a baby <b>' + A + '</b>.' : (o.k === 2 ? 'About <b>half</b> of the babies <b>' : 'About <b>' + FR[o.k] + '</b> babies <b>') + A + '</b>, please.';
  }
  function good(o, a, b) { if (o.both) { var w = [word(a), word(b)].sort().join(); return w === o.both.slice().sort().join(); } var k = count(gn, a, b, o.ph); return o.some ? k > 0 : k === o.k; }
  function stock(o) { // five monsters with at least one right pair, but not too many
    for (var t = 0; t < 900; t++) {
      var ps = [0, 0, 0, 0, 0].map(function () { return r.pick([[0, 0], [0, 1], [0, 1], [1, 1]]); }); if (o.some) ps = r.shuffle([[0, 0], [0, 0], [0, 0], [0, 1], [0, 1]]);
      var ok = 0; ps.forEach(function (a, i) { ps.forEach(function (b, j) { if (j > i && good(o, a, b)) ok++; }); }); if (ok && ok <= (t < 500 ? 3 : 5) && (o.some || new Set(ps.map(String)).size === 3)) return ps;
    }
    return [[0, 0], [0, 1], [0, 1], [1, 1], [1, 1]];
  }
  async function pairRound(o) {
    order(pairText(o)); setKey(o.both && !wide ? HH : ''); sel = [null, null]; nest(0); nest(1); if (wide) square(board, gn); show(board, wide); show(key, wide); show(low, 0); show(pens, 1);
    var ps = o.fixed || stock(o), acc = r.shuffle([0, 1, 2, 3, 4]), tries = 0, ms = ps.map(function (p, i) { return {p: p, acc: acc[i], i: i}; }), res, a, b, s;
    function clue(p) { return p[0] !== p[1] ? 'Mum: ' + G.ph[1][1] : p[0] ? '' : 'Mum, Dad: ' + tx(gn, p); }
    function drawPens() { pens.innerHTML = ms.map(function (m) { var off = sel.indexOf(m) >= 0; return '<button type="button" class="mg-pen' + (off ? ' off' : '') + '" data-pen="' + m.i + '" aria-label="Monster ' + (m.i + 1) + '">' + mon(breed, look(gn, m.p), {acc: m.acc}) + '<span>' + (o.clue ? clue(m.p) || '<i>no clue</i>' : tx(gn, m.p)) + '</span></button>'; }).join('') + '<div class="mg-breed"><button type="button" class="llg-key llg-key--main" data-breed="1"' + (sel[0] && sel[1] ? '' : ' disabled') + '>Breed</button></div>'; }
    function put(i) { var m = ms[i], at = sel.indexOf(m); if (at >= 0) sel[at] = null; else { at = !sel[0] ? 0 : 1; sel[at] = m; } [0, 1].forEach(function (j) { nest(j, sel[j] && [[gn, sel[j].p]], sel[j] && {acc: sel[j].acc, cap: o.clue ? '' : word(sel[j].p), hide: o.clue}); if (o.clue && sel[j]) nests[j].querySelectorAll('.mg-gt span').forEach(function (e) { e.innerHTML = tok(gn, null) + tok(gn, null); }); }); g.sfx('pop'); drawPens(); g.say(sel[0] && sel[1] ? 'Ready? Press Breed.' : 'Choose ' + (sel[0] || sel[1] ? 'one more parent.' : 'two parents for this order.')); }
    g.say(o.clue ? 'Work out the hidden alleles. Then choose two parents.' : 'Choose two parents for this order.');
    for (;;) {
      drawPens();
      await wait({
        click: function (d) { if (d.pen) put(+d.pen); else if (d.breed && sel[0] && sel[1]) this.end(); },
        go: function (ok) { for (var i = 0; i < 5; i++) for (var j = i + 1; j < 5; j++) if (good(o, ms[i].p, ms[j].p) === ok) { if (sel[0] && sel[1] && good(o, sel[0].p, sel[1].p) === ok) return this.end(); if (sel[0] && sel[0] !== ms[i]) return put(sel[0].i); if (sel[1] && sel[1] !== ms[j]) return put(sel[1].i); return put(!sel[0] ? i : j); } this.click({}); },
        r: function () { this.go(true); }, w: function () { this.go(false); }
      });
      a = sel[0]; b = sel[1]; show(pens, 0); show(board, 1); show(key, 1); s = square(board, gn, a.p, b.p); [a, b].forEach(function (m, j) { nest(j, [[gn, m.p]], {acc: m.acc, cap: word(m.p)}); });
      if (good(o, a.p, b.p)) break;
      slips++; tries++; g.say('The square shows what this pair can have.'); await autoFill(s); await g.wait(300); mood('sad'); g.no(); s.bs.forEach(function (x, i) { if (pheno(gn, x) === o.ph) s.box(i).classList.add('hit'); });
      var k = count(gn, a.p, b.p, o.ph), P = G.ph[o.ph], A = P[0];
      await g.feedback({ok: false, title: o.both ? 'That is ' + word(a.p) + ' and ' + word(b.p) + '.' : tx(gn, a.p) + ' × ' + tx(gn, b.p) + ' gives ' + (k ? k + ' of 4' : 'no') + ' boxes ' + A + '.', why: tip(o, tries), next: 'Choose again'});
      mood('happy'); sel = [null, null]; nest(0); nest(1); if (wide) square(board, gn); show(board, wide); show(key, wide); show(pens, 1);
    }
    if (o.teach) await tiles(s); else await autoFill(s);
    await predictAndHatch(s, a.p, b.p, o, o.log || 'Which parents fit this order? ' + L.text(pairText(o)), tx(gn, a.p) + ' × ' + tx(gn, b.p));
  }
  function tip(o, t) {
    var d = G.al[0], c = G.al[1];
    if (o.both) return 'Heterozygous: two different alleles (' + d + c + '). Homozygous: two the same (' + d + d + ' or ' + c + c + ').';
    if (o.some) return 'A hidden ' + c + ' can sit behind ' + d + '. The baby needs ' + c + ' from <b>both</b> parents' + (t > 1 ? ', so choose ' + d + c + ' × ' + d + c : '') + '.';
    if (G.co) return o.ph === 1 ? (o.k === 4 ? 'Patches need one of each allele. For every box, one parent gives only ' + d + ' and the other only ' + c + '.' : 'Patches need one of each allele. Count the ' + d + c + ' boxes.') : 'For ' + G.ph[o.ph][1] + ' a baby needs the same allele from both parents.' + (t > 1 && o.k === 1 ? ' Try two parents with patches.' : '');
    var k = o.ph ? 4 - o.k : o.k; // boxes with the dominant look
    return k === 4 ? 'To hide ' + c + ' in every box, one parent must give ' + d + ' each time' + (t > 1 ? ': ' + d + d : '') + '.' : k === 3 ? 'You need one box in four with ' + c + c + '. Both parents must carry ' + c + (t > 1 ? ': ' + d + c + ' × ' + d + c : ' and show ' + G.ph[0][1]) + '.' : k === 2 ? 'Half the boxes need ' + c + c + '. One parent can give only ' + c + (t > 1 ? ', the other ' + d + ' or ' + c + ': ' + d + c + ' × ' + c + c : '') + '.' : 'No baby may get ' + d + ', so no parent may have it.';
  }
  async function predictAndHatch(s, a, b, o, q, ans) {
    var k = count(gn, a, b, o.ph), N = 100, P = G.ph[o.ph], nm = P[0].replace('that are ', '').replace('red and white ', '');
    if (g.level === 'bronze') { await mark(s, o.ph); await g.wait(250); }
    else { N = r.pick([100, 200, 400]); await flag({N: N, step: N / 20, want: N * k / 4, label: N + ' eggs from this pair. How many ' + nm + '?', why: function (v) { return 'Count the boxes ' + nm + ': ' + k + ' of 4, so ' + PC[k] + ' of ' + N + '.' + (v === N - N * k / 4 && k !== 2 ? ' You marked the other babies.' : ''); }}); s.bs.forEach(function (x, i) { if (pheno(gn, x) === o.ph) s.box(i).classList.add('hit'); }); }
    var h = await hatch(maker(gn, a, b, o.ph), nm, N * k / 4, N); mood('glad');
    await finish(q, ans, k + ' of 4 boxes: ' + PC[k] + ' ' + nm + '.', (k ? k === 4 ? 'All 4 boxes' : k + ' in 4 = ' + PC[k] : 'No box gives a baby') + ' ' + nm, o.after ? o.after + ' ' + N + ' eggs: ' + h.big + ' ' + nm + '.' : h.say);
  }
  async function finish(q, a, why, title, say) {
    var ok = !slips; if (!ok) bad.push(n); g.log({ok: ok, q: q, a: a, why: why}); g.ok(wide ? 280 : 210, wide ? 210 : 140); g.dots(n + 1, ROUNDS, bad);
    await g.feedback({ok: true, title: title, why: say, next: n === ROUNDS - 1 ? 'Finish' : 'Next order'});
  }

  /* slots: set the hidden alleles, then check. sl: [{p: true pair, v: [null, null]}] */
  function slotStep(sl, check, bare) {
    if (!bare) show(low, 1);
    function paint() { sl.forEach(function (x, i) { x.v.forEach(function (v, j) { var e = g.el.querySelector('[data-slot="' + i + j + '"]'); if (e) e.innerHTML = tok(gn, v); }); }); }
    return wait({
      click: async function (d) {
        if (d.slot) { var x = sl[+d.slot[0]], j = +d.slot[1]; if (x.lock && x.lock[j]) return; x.v[j] = x.v[j] === null ? 0 : x.v[j] === 0 ? 1 : 0; paint(); g.sfx('tick'); return; }
        if (!d.done) return; if (sl.some(function (x) { return x.v.indexOf(null) >= 0; })) { g.say('Tap every ? to choose an allele.'); return; }
        var me = this, i = sl.findIndex(function (x) { return x.v[0] + x.v[1] !== x.p[0] + x.p[1]; }); if (i < 0) return me.end(); slips++; cur = null; g.no(); await check(i, sl[i]); cur = me;
      },
      go: function (w) { for (var i = 0; i < sl.length; i++) for (var j = 0; j < 2; j++) { var t = sorted(sl[i].p)[j]; if (w) t = 1 - t; if (!(sl[i].lock && sl[i].lock[j]) && sl[i].v[j] !== t) return this.click({slot: '' + i + j}); } this.click({done: 1}); },
      r: function () { this.go(false); }, w: function () { for (var k = 0; k < 40; k++) { if (cur !== this) return; this.go(true); } }
    });
  }
  /* why a genotype cannot be right: v is the pair chosen, m = {p, kids, parents} */
  function whyNot(p, v, kid, who) {
    var d = G.al[0], c = G.al[1], ph = pheno(gn, p);
    if (ph === 1) return who + ' shows ' + G.ph[1][1] + '. That is recessive, so it needs two ' + c + '.';
    if (v[0] + v[1] === 2) return who + ' shows ' + G.ph[0][1] + ', so it has at least one ' + d + '.';
    return p[0] !== p[1] ? who + ' must carry a hidden ' + c + '. ' + kid : who + ' has no hidden ' + c + '.';
  }
  async function backRound() {
    var B = [0, 1], two = r.chance(.5), A = two ? [0, 1] : [1, 1], kids = [], bs = boxes(B, A); do { kids = [0, 0, 0, 0, 0].map(function () { return r.pick(bs); }); var rec = kids.filter(function (x) { return x[0] + x[1] === 2; }).length; } while (rec < 1 || rec > 3);
    order('Two parents, five babies. What are the <b>genotypes</b> of the parents?'); setKey('<small><b>Genotype:</b> the alleles.</small><small><b>Phenotype:</b> what you see.</small>'); show(pens, 0); show(board, 1); show(key, 1);
    var ac = r.shuffle([0, 1, 2, 3, 4]), s = square(board, gn); nest(0, [[gn, B]], {acc: ac[0], slots: 1}); nest(1, [[gn, A]], {acc: ac[1], slots: 1});
    show(low, 1); low.innerHTML = '<div class="mg-eggs">' + kids.map(function (k) { return '<div class="born">' + mon(breed, look(gn, k), {baby: 1}) + '</div>'; }).join('') + '</div><p class="mg-note">Their five babies</p><button type="button" class="llg-key llg-key--main mg-chk" data-done="1">Check</button>';
    var sl = [{p: B, v: [null, null]}, {p: A, v: [null, null]}];
    await slotStep(sl, async function (i, x) {
      s = square(board, gn, sorted(sl[0].v), sorted(sl[1].v)); await autoFill(s); var miss = kids.findIndex(function (k) { return !s.bs.some(function (y) { return pheno(gn, y) === pheno(gn, k); }); }); if (miss >= 0) low.querySelectorAll('.mg-eggs>div')[miss].classList.add('miss');
      await g.feedback({ok: false, title: miss >= 0 ? 'No box makes the ringed baby.' : 'Check the look of parent ' + (i + 1) + '.', why: whyNot(x.p, x.v, 'A baby with ' + G.ph[1][1] + ' gets one ' + G.al[1] + ' from each parent.', 'Parent ' + (i + 1)), next: 'Try again'});
      low.querySelectorAll('.miss').forEach(function (e) { e.classList.remove('miss'); }); s = square(board, gn);
    });
    s = square(board, gn, B, A); g.say('This square can make every baby in the family.'); await autoFill(s); await g.wait(400); mood('glad');
    await finish('Parents: ' + G.ph[0][1] + ' and ' + G.ph[two ? 0 : 1][1] + '. Some babies have ' + G.ph[1][1] + '. What are the genotypes of the parents?', tx(gn, B) + ' × ' + tx(gn, A), 'A recessive baby gets one ' + G.al[1] + ' from each parent.', tx(gn, B) + ' × ' + tx(gn, A), 'A baby with ' + G.ph[1][1] + ' is ' + tx(gn, [1, 1]) + ': one ' + G.al[1] + ' from each parent.' + (two ? ' Both parents are <b>carriers</b>: they hide it.' : ''));
  }
  /* the next egg does not remember the others */
  async function nextRound() {
    var sx = G.sex, a = sx ? [0, 0] : [0, 1], b = [0, 1], ph = sx ? r.int(0, 1) : 1, had = sx ? 1 - ph : 0, m = r.int(3, 4), k = count(gn, a, b, ph), nm = G.ph[ph][0].replace('that are ', '');
    order('We have ' + m + ' babies, all <b>' + G.ph[had][0].replace('that are ', '') + '</b>. What is the chance that the <b>next</b> one is ' + (sx ? '<b>' + nm + '</b>' : 'a baby <b>' + nm + '</b>') + '?');
    setKey(sx ? '<small>A mother gives X. A father gives X or Y.</small>' : ''); show(pens, 0); show(board, 1); show(key, 1); var ac = r.shuffle([0, 1, 2, 3, 4]); nest(0, [[gn, a]], {acc: ac[0], cap: sx ? 'mother' : word(a)}); nest(1, [[gn, b]], {acc: ac[1], cap: sx ? 'father' : word(b)}); var s = square(board, gn, a, b); await autoFill(s);
    await flag({N: 100, unit: '%', step: 5, want: k * 25, label: 'Chance for the next egg', btn: 'Hatch', why: function (v) { return (v > k * 25 ? 'Eggs do not remember. The next one is not "due". ' : '') + 'For every egg the square is the same: ' + k + ' of 4 boxes.'; }});
    var h = await hatch(maker(gn, a, b, ph), nm, k * 25, 100); mood('glad');
    await finish('Parents ' + L.text(tx(gn, a)) + ' × ' + L.text(tx(gn, b)) + ' have ' + m + ' babies, all ' + G.ph[had][0].replace('that are ', '') + '. What is the chance that the next one is ' + (sx ? '' : 'a baby ') + nm + '?', PC[k], 'Each egg is a new chance. It does not depend on the others.', 'Still ' + PC[k], 'Each egg is a new chance. 100 more eggs: ' + h.big + ' ' + nm + '.');
  }
  async function testRound() {
    var p = r.pick([[0, 0], [0, 1]]), ac = r.shuffle([0, 1, 2, 3, 4]), D = G.ph[0][1], tries = 0, mate, ms = r.shuffle([[0, 0], [0, 1], [1, 1]]).map(function (x, i) { return {p: x, acc: ac[i + 1], i: i}; }), kids, s, d = G.al[0], c = G.al[1];
    order('Is my monster ' + tx(gn, [0, 0]) + ' or ' + tx(gn, [0, 1]) + '? Find the best partner to <b>test</b> it.'); setKey('<small><b>Test cross:</b> breed it and look at the babies.</small>'); 
    for (;;) {
      nest(0, [[gn, p]], {acc: ac[0], hide: 1, cap: 'mystery'}); nest(1); if (wide) square(board, gn); show(board, wide); show(key, wide); show(low, 0); show(pens, 1); g.say('Which partner will show the hidden allele?');
      pens.innerHTML = ms.map(function (m) { return '<button type="button" class="mg-pen" data-pen="' + m.i + '">' + mon(breed, look(gn, m.p), {acc: m.acc}) + '<span>' + tx(gn, m.p) + '</span></button>'; }).join('');
      var i = await wait({click: function (d) { if (d.pen) this.end(+d.pen); }, r: function () { this.end(ms.findIndex(function (m) { return m.p[0]; })); }, w: function () { this.end(ms.findIndex(function (m) { return !m.p[1]; })); }}); mate = ms[i];
      show(pens, 0); show(board, 1); show(key, 1); nest(1, [[gn, mate.p]], {acc: mate.acc, cap: word(mate.p)}); s = square(board, gn, [null, null].map(function (x, j) { return j ? null : 0; }), mate.p);
      do { kids = [0, 0, 0, 0, 0, 0].map(function () { return r.pick(boxes(p, mate.p)); }); } while (mate.p[0] && p[1] && !kids.some(function (x) { return x[0]; }));
      show(low, 1); low.innerHTML = '<div class="mg-eggs six">' + kids.map(function (x, i) { return '<div>' + egg(breed.col, i) + '</div>'; }).join('') + '</div>'; await g.wait(400); var es = low.querySelectorAll('.mg-eggs>div');
      for (var j = 0; j < 6; j++) { es[j].innerHTML = mon(breed, look(gn, kids[j]), {baby: 1}); es[j].className = 'born' + (pheno(gn, kids[j]) ? ' hit' : ''); g.sfx('pop'); await g.wait(g.still ? 60 : 260); }
      if (mate.p[0]) break;
      slips++; g.no(); mood('sad'); await g.feedback({ok: false, title: mate.p[1] ? 'This partner can hide the answer.' : 'This partner always hides the answer.', why: mate.p[1] ? 'Its own ' + d + ' covers a hidden ' + c + ' in half of the babies. Choose a partner that never gives ' + d + '.' : 'It gives ' + d + ' to every baby. They all show ' + D + ', so we learn nothing.', next: 'Choose another partner'}); mood('happy');
    }
    low.insertAdjacentHTML('beforeend', '<p class="mg-note">Yellow: ' + G.ph[1][1] + '</p><button type="button" class="llg-key llg-key--main mg-chk" data-done="1">Check</button>'); g.say('Look at the babies. Now set the hidden allele.');
    nests[0].querySelector('.mg-gt').innerHTML = '<span>' + tok(gn, 0) + '<button type="button" class="mg-slot" data-slot="01" aria-label="Hidden allele">' + tok(gn, null) + '</button></span>';
    await slotStep([{p: p, v: [0, null], lock: [1, 0]}], async function () { await g.feedback({ok: false, title: p[1] ? 'Look at the babies on yellow.' : 'Count the babies with ' + G.ph[1][1] + '.', why: p[1] ? 'They are ' + tx(gn, [1, 1]) + '. One ' + c + ' came from the partner. Where did the other come from?' : 'There are none. With a hidden ' + c + ', about half would show it.', next: 'Try again'}); });
    s = square(board, gn, p, mate.p); nest(0, [[gn, p]], {acc: ac[0], cap: word(p)}); await autoFill(s); mood('glad');
    await finish('A monster shows ' + D + ' (dominant). How do you find out if it is ' + L.text(tx(gn, [0, 0])) + ' or ' + L.text(tx(gn, [0, 1])) + '?', 'Breed it with ' + tx(gn, [1, 1]) + ' and look at the babies', 'The recessive partner gives only ' + c + ', so it hides nothing.', (p[1] ? 'It is ' : 'Almost surely ') + tx(gn, p), p[1] ? 'One baby with ' + G.ph[1][1] + ' is enough proof: it got ' + (/[hnf]/.test(c) ? 'an ' : 'a ') + c + ' from this parent.' : 'If it were ' + tx(gn, [0, 1]) + ', six in a row would be 1 chance in 64. So we are nearly sure, not certain.');
  }
  var twoOld = '';
  async function twoRound() {
    var gs; do { gs = r.sample(['horns', 'tail', 'wings', 'spots', 'colour'], 2); if (gs.indexOf('colour') < 0 && r.chance(.6)) gs[0] = 'colour'; } while (gs.slice().sort().join() === twoOld); twoOld = gs.slice().sort().join(); var cr = [[[0, 1], [0, 1]], [[0, 1], [1, 1]], [[0, 1], [0, 1]]], c = r.sample(cr, 2), ph, k; if (c[0][1][0] + c[1][1][0] === 2) c[0] = cr[0];
    ph = gs.map(function (x, i) { return c[i][1][0] ? r.int(0, 1) : r.chance(.75) ? 0 : 1; }); breed.x = {}; if (gs.indexOf('colour') >= 0) breed.col = '#D9D3C7'; k = gs.map(function (x, i) { return count(x, c[i][0], c[i][1], ph[i]); });
    var nm = gs.map(function (x, i) { return GENES[x].ph[ph[i]]; }), txt = nm[0][1] + ' <b>and</b> ' + nm[1][1], ac = r.shuffle([0, 1, 2, 3, 4]); order('I want babies with <b>' + nm[0][1] + '</b> <i>and</i> <b>' + nm[1][1] + '</b>. How many can I expect?');
    show(pens, 0); show(key, 0); show(low, 0); show(board, 1); board.classList.add('two');
    [0, 1].forEach(function (j) { nest(j, gs.map(function (x, i) { return [x, c[i][j]]; }), {acc: ac[j]}); }); board.innerHTML = '<div></div><div></div><p class="mg-times"></p>';
    var ss = [0, 1].map(function (i) { var s = square(board.children[i], gs[i], c[i][0], c[i][1], {small: 1, id: i ? 'b' : 'a', head: GENES[gs[i]].al[0] + ' ' + GENES[gs[i]].ph[0][1] + ', ' + GENES[gs[i]].al[1] + ' ' + GENES[gs[i]].ph[1][1]}); s.id = i ? 'b' : 'a'; return s; }), fr = [];
    for (var i = 0; i < 2; i++) { await autoFill(ss[i]); await mark(ss[i], ph[i]); fr.push(L.frac(k[i] === 2 ? 1 : k[i], k[i] === 2 ? 2 : 4)); board.lastChild.innerHTML += (i ? ' <i>and</i> ' : '') + fr[i] + ' ' + nm[i][1]; }
    var N = 160, want = N * k[0] * k[1] / 16;
    await flag({N: N, step: 10, want: want, label: N + ' eggs. How many have <b>both</b>?', say: 'The two genes work alone. Find the chance of both.', why: function (v) { return 'First ' + fr[0] + ' of ' + N + ' = ' + N * k[0] / 4 + '. Then ' + fr[1] + ' of those ' + N * k[0] / 4 + '.' + (v === N * k[0] / 4 || v === N * k[1] / 4 ? ' You stopped after one gene.' : ''); }});
    board.lastChild.innerHTML = fr[0] + ' × ' + fr[1] + ' = ' + L.frac(k[0] * k[1] / L.gcd(k[0] * k[1], 16), 16 / L.gcd(k[0] * k[1], 16));
    var h = await hatch(function () { var t = {}, hit = true; gs.forEach(function (x, i) { var y = r.pick(boxes(c[i][0], c[i][1])), q = pheno(x, y); Object.assign(t, G2(x, q)); if (q !== ph[i]) hit = false; }); return {look: t, hit: hit}; }, 'with both', want, N); mood('glad');
    await finish('Parents ' + gs.map(function (x, i) { return L.text(tx(x, c[i][0])); }).join(' ') + ' × ' + gs.map(function (x, i) { return L.text(tx(x, c[i][1])); }).join(' ') + ': how many of 160 babies have ' + L.text(txt) + '?', String(want), fr[0] + ' × ' + fr[1] + ' of 160', fr[0] + ' × ' + fr[1] + ' of ' + N + ' = ' + want, N + ' eggs: ' + h.big + ' with both. The genes are on different chromosomes, so we multiply.');
    board.classList.remove('two');
  }
  /* family tree: 0,1 grandparents; 2 their child, 3 partner; 4,5,6 children of 2 and 3 */
  async function treeRound() {
    var T, par = {2: [0, 1], 4: [2, 3], 5: [2, 3], 6: [2, 3]}, all = [[0, 0], [0, 1], [1, 1]], det, marks, sexes = [0, 1, r.int(0, 1), 0, r.int(0, 1), r.int(0, 1), r.int(0, 1)]; sexes[3] = 1 - sexes[2];
    function can(k, a, b) { return boxes(a, b).some(function (x) { return x[0] === k[0] && x[1] === k[1]; }); }
    for (var t = 0; t < 400; t++) {
      T = [0, 1, 2, 3, 4, 5, 6].map(function () { return r.pick([[0, 0], [0, 1], [0, 1], [1, 1]]); }); T[2] = r.pick(boxes(T[0], T[1])); [4, 5, 6].forEach(function (i) { T[i] = r.pick(boxes(T[2], T[3])); });
      var sets = T.map(function () { return {}; }); // every family that looks like this one
      (function go(i, q) { if (i === 7) { q.forEach(function (x, j) { sets[j][x] = 1; }); return; } all.forEach(function (x) { if (pheno(gn, x) !== pheno(gn, T[i]) || par[i] && !can(x, q[par[i][0]], q[par[i][1]])) return; go(i + 1, q.concat([x])); }); })(0, []);
      det = [0, 1, 2, 3, 4, 5, 6].filter(function (i) { return Object.keys(sets[i]).length === 1; }); var het = det.filter(function (i) { return T[i][0] !== T[i][1]; }), rec = det.filter(function (i) { return T[i][0]; });
      if (het.length >= 2 && rec.length >= 1 && rec.length <= 3) { marks = r.sample(het, 2).concat(r.sample(rec, 1)).sort(); break; }
    }
    if (!marks) { T = [[0, 1], [0, 1], [0, 1], [0, 1], [1, 1], [0, 0], [0, 1]]; T[2] = [0, 1]; marks = [2, 3, 4]; }
    order('My family tree has gaps. Fill in the <b>three genotypes</b> marked with ?'); setKey('<small>Circle: female. Square: male. Shaded: ' + G.ph[1][1] + '.</small>'); show(pens, 0); show(low, 0); show(key, 1); show(board, 1);
    [0, 1].forEach(function (j) { show(nests[j], 0); }); board.classList.add('tree'); var bw = wide ? 960 : 408, sc = wide ? 1 : .86;
    var X = wide ? [330, 550, 440, 660, 330, 550, 770] : [70, 190, 130, 290, 90, 210, 330], Y = wide ? [66, 66, 190, 190, 316, 316, 316] : [40, 40, 156, 156, 274, 274, 274], R = wide ? 48 : 34, ln = 'M' + X[0] + ' ' + Y[0] + 'H' + X[1] + 'M' + X[2] + ' ' + Y[0] + 'V' + Y[2] + 'H' + X[3] + 'M' + X[5] + ' ' + (Y[4] - (wide ? 62 : 56)) + 'V' + Y[2] + 'M' + X[4] + ' ' + Y[4] + 'v' + (wide ? -62 : -56) + 'H' + X[6] + 'v' + (wide ? 62 : 56) + 'M' + X[5] + ' ' + Y[5] + 'v' + (wide ? -62 : -56);
    if (wide) { X = X.map(function (x) { return x - 110; }); ln = 'M' + X[0] + ' ' + Y[0] + 'H' + X[1] + 'M' + X[2] + ' ' + Y[0] + 'V' + Y[2] + 'H' + X[3] + 'M' + X[5] + ' ' + Y[2] + 'V' + Y[4] + 'M' + X[4] + ' ' + Y[4] + 'v-62H' + X[6] + 'v62'; }
    board.innerHTML = '<svg class="mg-ln"><path d="' + ln + '" fill="none" stroke="' + I + '" stroke-width="4"/></svg>' + T.map(function (p, i) {
      var m = marks.indexOf(i); return '<div class="mg-n ' + (sexes[i] ? 'sq' : '') + (pheno(gn, p) ? ' dk' : '') + '" style="left:' + (X[i] - R) + 'px;top:' + (Y[i] - R) + 'px;width:' + 2 * R + 'px;height:' + 2 * R + 'px">' + mon(breed, look(gn, p), {}) + (m >= 0 ? '<span class="mg-gt">' + [0, 1].map(function (j) { return '<button type="button" class="mg-slot" data-slot="' + m + j + '" aria-label="Allele">' + tok(gn, null) + '</button>'; }).join('') + '</span>' : '') + '</div>'; }).join('') + '<button type="button" class="llg-key llg-key--main mg-tchk" data-done="1">Check</button>';
    g.say('Tap each ? to set the alleles. Start with the shaded ones.');
    await slotStep(marks.map(function (i) { return {p: T[i], v: [null, null]}; }), async function (i, x) {
      var id = marks[i], nd = board.querySelectorAll('.mg-n')[id], pr = par[id], kidR = Object.keys(par).some(function (k) { return par[k].indexOf(id) >= 0 && T[k][0]; }); nd.classList.add('miss');
      await g.feedback({ok: false, title: 'Look at the ringed monster.', why: whyNot(x.p, x.v, kidR ? 'It has a baby with ' + G.ph[1][1] + ', and that baby got one ' + G.al[1] + ' from each parent.' : 'One of its parents is ' + G.al[1] + G.al[1] + ' and can only give ' + G.al[1] + '.', 'This monster'), next: 'Try again'}); nd.classList.remove('miss');
    }, 1);
    mood('glad'); await finish('Two parents show ' + G.ph[0][1] + ' and have a baby with ' + G.ph[1][1] + '. What are the parents?', 'Both ' + tx(gn, [0, 1]), 'The baby is ' + G.al[1] + G.al[1] + ': one ' + G.al[1] + ' from each parent.', 'The family tree is complete.', 'Shaded monsters are ' + tx(gn, [1, 1]) + '. A parent or baby of a shaded one carries at least one ' + G.al[1] + '.');
    board.classList.remove('tree'); [0, 1].forEach(function (j) { show(nests[j], 1); });
  }

  /* ── the plan for each level ── */
  function makePlan() {
    var dom = r.shuffle(['horns', 'tail', 'colour']), mix = r.shuffle(['horns', 'tail', 'wings', 'spots', 'colour']), hid = r.shuffle(['wings', 'spots']);
    if (g.level === 'bronze') {
      var W2 = [{both: ['heterozygous', 'heterozygous'], word: 'both <b>heterozygous</b> (two different alleles)', ph: 1}, {both: ['homozygous dominant', 'homozygous recessive'], word: 'one <b>homozygous dominant</b>, one <b>homozygous recessive</b>', ph: 0}, {both: ['heterozygous', 'homozygous recessive'], word: 'one <b>heterozygous</b>, one <b>homozygous recessive</b>', ph: 1}];
      return [['first', dom[0]], ['pair', dom[1], {k: 4, ph: 0, teach: 1}], ['pair', dom[2], Object.assign({teach: 1}, W2[0])], ['pair', hid[0], {some: 1, ph: 1, after: 'Two parents without ' + GENES[hid[0]].ph[1][1] + ' can have a baby with ' + GENES[hid[0]].ph[1][1] + '.'}], ['pair', dom[0], {k: 2, ph: r.int(0, 1)}], ['pair', hid[1], {k: 0, ph: 1}], ['pair', dom[1], {k: 3, ph: 0}], ['pair', mix[0], r.pick([W2[1], W2[2]])]];
    }
    if (g.level === 'silver') return [['pair', mix[0], {k: 3, ph: 0, style: 'pct'}], ['pair', mix[1], {k: 2, ph: r.int(0, 1), clue: 1}], ['back', mix[2]], ['pair', mix[3], {k: 1, ph: 1, clue: 1, style: 'pct'}], ['next', mix[4]], ['pair', mix[0], {k: 3, ph: 0, style: 'ratio'}], ['back', mix[1]], ['pair', mix[2], {k: 0, ph: 1, clue: 1}]];
    var cos = r.sample([{k: 4, ph: 1}, {k: 1, ph: r.pick([0, 2])}, {k: 2, ph: r.pick([0, 2])}, {k: 2, ph: 1}], 2);
    return [['pair', 'coat', cos[0]], ['test', mix[0]], ['two', mix[1]], ['next', 'sex'], ['tree', hid[0]], ['pair', 'coat', cos[1]], ['two', mix[2]], ['tree', dom[0]]];
  }
  async function first() { // the guided one: the parents are already there
    var a = {p: [0, 1], acc: 0}, b = {p: [1, 1], acc: 1}; sel = [a, b]; order('These two want a family. What can their babies look like?'); setKey(); show(pens, 0); show(board, 1); show(key, 1);
    nest(0, [[gn, a.p]], {acc: 0, cap: word(a.p)}); nest(1, [[gn, b.p]], {acc: 1, cap: word(b.p)}); var s = square(board, gn, a.p, b.p); await tiles(s);
    setKey('<small><b>Genotype:</b> the alleles, like ' + tx(gn, [0, 1]) + '.</small><small><b>Phenotype:</b> what you see, like ' + G.ph[0][1] + '.</small>');
    await predictAndHatch(s, a.p, b.p, {ph: 0, k: 2}, 'Parents ' + L.text(tx(gn, a.p)) + ' × ' + L.text(tx(gn, b.p)) + ': what part of the babies are ' + G.ph[0][0] + '?', '2 in 4, half');
  }
  async function run() {
    plan = makePlan();
    for (n = 0; n < ROUNDS; n++) {
      if (g.over) return; slips = 0; g.dots(n, ROUNDS, bad); var p = plan[n]; newBreed(p[1]);
      if (p[0] === 'first') await first(); else if (p[0] === 'pair') await pairRound(p[2]); else if (p[0] === 'back') await backRound(); else if (p[0] === 'next') await nextRound(); else if (p[0] === 'test') await testRound(); else if (p[0] === 'two') await twoRound(); else await treeRound();
    }
    breed = {shape: 1, col: '#C9B2F0', eyes: 2, x: {}}; g.end({line: 'You filled ' + (ROUNDS - bad.length) + ' of ' + ROUNDS + ' orders at the first try.', pic: mon(breed, {horns: 1, tail: 1, wings: 1, spots: 1}, {mood: 'glad'})});
  }
  /* one click handler; tiles can also be dragged */
  var ghost = null;
  g.on(g.el, 'pointerdown', function (ev) {
    var t = ev.target.closest('.mg-tile'); if (!t || !cur || !cur.drag) return; var x0 = ev.clientX, y0 = ev.clientY, k = g.scale, mv = function (e) { var dx = e.clientX - x0, dy = e.clientY - y0; if (Math.hypot(dx, dy) > 8) ghost = t; if (ghost) t.style.transform = 'translate(' + dx / k + 'px,' + dy / k + 'px)'; }, up = function (e) { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); t.style.transform = ''; if (ghost) { t.style.pointerEvents = 'none'; if (cur && cur.drag) cur.drag(t.dataset, e); t.style.pointerEvents = ''; setTimeout(function () { ghost = null; }, 0); } };
    addEventListener('pointermove', mv); addEventListener('pointerup', up);
  });
  g.on(g.el, 'click', function (ev) { var b = ev.target.closest('button'); if (!b || !cur || g.paused || ghost || b.closest('.llg-fb')) return; cur.click(Object.assign({el: b}, b.dataset)); });
  g.key = function (k) { if (cur && cur.key) cur.key(k); };
  g.bot = function (wrong) { if (!cur) return false; if (wrong) cur.w(); else cur.r(); return true; };
  run();
}

document.head.appendChild(L.h('style', '', '.mg-m{display:block;width:100%;height:100%;overflow:visible}.mg-ord{display:flex;align-items:center;gap:14px;z-index:2}.mg-cust{flex:none;width:92px}.mg-cust svg{width:100%;height:auto}.mg-bub{position:relative;flex:1;padding:12px 18px;border:3px solid #1F2A2E;border-radius:20px;background:#fff;font-size:22px;line-height:1.25;font-weight:600;text-wrap:balance}.mg-bub:before{content:"";position:absolute;left:-12px;top:40%;width:18px;height:18px;border:solid #1F2A2E;border-width:0 0 3px 3px;background:#fff;transform:rotate(45deg)}.mg-g{font-family:Fraunces,serif;font-weight:700;white-space:nowrap}.mg-g sup,.mg-a sup{font-size:.55em!important}' +
  '.mg-nest{border:3px solid #1F2A2E;border-radius:26px;background:#FFF6E4}.mg-straw{position:absolute;left:12%;right:12%;bottom:44px;height:30px;border:3px solid #1F2A2E;border-radius:10px 10px 50px 50px;background:repeating-linear-gradient(100deg,#F3CE6B 0 7px,#E5B54C 7px 10px)}.mg-par{position:absolute;left:0;right:0;top:6px;height:134px;animation:mgIn .35s}.mg-gt{position:absolute;left:0;right:0;bottom:26px;display:flex;gap:14px;justify-content:center}.mg-gt>span{display:flex;gap:5px}.mg-note{position:absolute;left:18px;bottom:18px;font-size:19px;font-weight:700}.mg-cap{position:absolute;left:0;right:0;bottom:2px;text-align:center;font-size:18px;font-weight:700}.mg-empty{position:absolute;left:0;right:0;top:44%;text-align:center;color:#6B5B48;font-weight:700}@keyframes mgIn{from{transform:translateY(14px) scale(.8);opacity:0}}' +
  '.mg-a{display:inline-grid;place-items:center;width:44px;height:44px;border:3px solid #1F2A2E;border-radius:50%;background:#CDB6F1;font:700 25px/1 Fraunces,serif}.mg-a.a1{background:#FFE9A8}.mg-a.aq{background:#fff;color:#A4460A}.mg-slot{padding:4px;margin:-4px;border:0;background:none;cursor:pointer}.mg-slot .mg-a{border-style:dashed;box-shadow:0 0 0 4px rgba(251,211,77,.75)}.mg-slot .a0,.mg-slot .a1{border-style:solid}' +
  '.mg-board{padding:14px;border:4px solid #1F2A2E;border-radius:22px;background:#4E8C74;box-shadow:inset 0 0 0 9px #D9A066,inset 0 0 0 12px #1F2A2E}.mg-sq{display:grid;grid-template-columns:52px 1fr 1fr;grid-template-rows:52px 1fr 1fr;gap:7px;width:100%;height:100%;padding:6px 14px 8px 4px}.mg-h{display:grid;place-items:center}.mg-box{position:relative;display:block;min-width:0;min-height:0;padding:0;border:3px solid #1F2A2E;border-radius:16px;background:#F7F1DF}.mg-box .mg-m{position:absolute;left:10%;top:3%;width:80%;height:74%;animation:mgIn .3s}.mg-box .mg-g{position:absolute;left:0;right:0;bottom:2px;font-size:25px;line-height:1.2;text-align:center}.mg-box.on{box-shadow:0 0 0 6px #FBD34D;background:#FFF6D2}.pick .mg-box{cursor:pointer}.pick .mg-box:hover{background:#fff}.mg-box.hit{background:#FBE27D;box-shadow:0 0 0 5px #fff}.mg-box.look{box-shadow:0 0 0 6px #F28E7B}' +
  '.mg-key{padding:14px;border:3px solid #1F2A2E;border-radius:22px;background:#FFFDF6;overflow:hidden}.mg-key h3{font-size:23px!important;margin-bottom:8px}.mg-key p{display:flex;align-items:center;gap:8px;margin:0 0 11px;font-size:20px;font-weight:700;line-height:1.1}.mg-key p .mg-a+.mg-a{margin-left:-10px}.mg-key small{display:block;margin-bottom:8px;font-size:18px;line-height:1.28;font-weight:400}.mg-key p small{margin:2px 0 0}' +
  '.mg-low{padding:10px 14px;border:3px solid #1F2A2E;border-radius:22px;background:#FFFDF6}.mg-lab{margin:0 0 8px!important;font-size:20px;font-weight:600;text-align:center}.llg .mg-low .llg-key--main,.llg .mg-tchk,.llg .mg-breed .llg-key--main{color:#fff}.mg-tiles{display:flex;justify-content:center;gap:16px}.mg-tile{min-width:112px;font-size:30px!important;touch-action:none;background:#FFF3C9;z-index:9}.mg-row{display:flex;align-items:center;gap:24px;padding-left:10px}.mg-gauge{flex:1;padding:26px 0 0;cursor:pointer}.mg-track{position:relative;height:26px;border:3px solid #1F2A2E;border-radius:14px;background:repeating-linear-gradient(90deg,#fff 0 calc(25% - 2px),#C9BFA9 calc(25% - 2px) 25%)}.mg-fill{position:absolute;left:0;top:0;bottom:0;width:0;border-radius:10px;background:#7CC790}.mg-flag{position:absolute;top:-17px;width:4px;height:42px;margin-left:-2px;background:#A92B1E}.mg-flag span{position:absolute;left:50%;bottom:32px;transform:translateX(-50%);min-width:44px;padding:1px 9px;border:2.5px solid #1F2A2E;border-radius:9px;background:#F3A69C;font-size:18px;line-height:1.2;text-align:center}.mg-tick{display:flex;justify-content:space-between;line-height:1.15;font-size:17px;font-weight:700}' +
  '.mg-eggs{display:flex;align-items:center;gap:6px;height:58px}.mg-eggs>div{flex:none;width:78px;height:60px;border-radius:16px}.mg-eggs .born{animation:mgIn .3s}.mg-eggs .hit{background:#FBE27D}.mg-eggs .miss,.mg-n.miss{box-shadow:0 0 0 5px #F28E7B}.mg-eggs .llg-key{margin-left:auto}.mg-egg{animation:llgBob 1s infinite}.mg-count{flex:1;font-size:19px;line-height:1.2;font-weight:600;text-align:center}.mg-count b{font-size:25px}.mg-chk{position:absolute;right:14px;bottom:10px;min-height:44px;padding:4px 18px}.six>div{width:76px}' +
  '.mg-pens{display:flex;align-items:stretch;gap:12px}.mg-pen{position:relative;flex:1;min-width:0;padding:4px 6px;border:3px solid #1F2A2E;border-radius:22px;background:#E5F6E9;cursor:pointer;transition:transform .12s}.mg-pen:nth-child(2n){background:#E4F0FB}.mg-pen:nth-child(3n){background:#FDEAF3}.mg-pen:hover{transform:translateY(-5px)}.mg-pen .mg-m{height:122px}.mg-pen span{display:block;font-size:19px;font-weight:700;line-height:1.3}.mg-pen span .mg-g{font-size:26px}.mg-pen i{font-weight:400}.mg-pen.off{opacity:.45}.mg-breed{display:grid;place-items:center;width:130px}' +
  '.mg-board.two{display:grid;grid-template-columns:1fr 1fr;gap:4px 12px;width:622px!important;padding:20px}.mg-board.two .mg-sq{height:276px;padding:0 6px 0 0;grid-template-columns:44px 1fr 1fr;grid-template-rows:44px 1fr 1fr;gap:5px}.mg-board.two h3{height:30px;color:#fff;font:700 18px/1.2 "Atkinson Hyperlegible",sans-serif;text-align:center}.mg-board.two .mg-m{height:66%}.mg-times{grid-column:1/3;color:#fff;font-size:22px;font-weight:700;text-align:center;min-height:42px}.mg-board.two .mg-a{width:38px;height:38px;font-size:22px}.mg-board.tree{left:16px!important;top:128px!important;width:966px!important;height:466px!important;background:#FBF3DF;box-shadow:none;padding:0}.mg-ln{position:absolute;inset:0;width:100%;height:100%}.mg-n{position:absolute;border:4px solid #1F2A2E;border-radius:50%;background:#fff}.mg-n.sq{border-radius:12px}.mg-n.dk{background:#B9A2D8}.mg-n .mg-gt{bottom:-34px;gap:4px}.mg-n .mg-a{width:40px;height:40px;font-size:23px}.mg-tchk{position:absolute;right:30px;top:40px}' +
  '@container (max-width:640px){.mg-note{left:12px;bottom:14px;font-size:16px}.mg-cust{width:58px}.mg-ord{gap:12px}.mg-bub{padding:7px 12px;font-size:17px;border-radius:16px}.mg-nest{border-radius:18px}.mg-par{left:-4px;right:84px;top:4px;height:94px}.mg-straw{left:8px;right:92px;bottom:4px;height:20px}.mg-gt{left:auto;right:8px;bottom:0;top:0;width:78px;flex-direction:column;align-items:center;gap:6px}.mg-a{width:35px;height:35px;font-size:20px;border-width:2.5px}.mg-board{padding:8px;border-radius:16px;box-shadow:inset 0 0 0 5px #D9A066,inset 0 0 0 7px #1F2A2E}.mg-sq{grid-template-columns:36px 1fr 1fr;grid-template-rows:36px 1fr 1fr;gap:4px;padding:2px 4px 2px 0}.mg-box{border-width:2.5px;border-radius:11px}.mg-box .mg-m{top:0;height:72%}.mg-box .mg-g{font-size:18px;bottom:0;line-height:1.1}.mg-key{padding:9px;border-radius:16px}.mg-key h3{display:none}.mg-key p{font-size:16px;margin-bottom:7px;gap:6px}.mg-key small{font-size:15px;margin-bottom:5px}.mg-low{padding:6px 10px;border-radius:16px}.mg-lab{margin-bottom:4px!important;font-size:16px}.mg-tiles{gap:10px}.mg-low .llg-key{min-height:44px;padding:4px 16px;font-size:18px!important}.mg-tile{min-width:92px;font-size:23px!important}.mg-row{gap:16px}.mg-eggs{height:40px;gap:3px}.mg-eggs>div{width:48px;height:40px}.mg-gauge{padding-top:20px}.six>div{width:46px}.mg-count{font-size:15px}.mg-count b{font-size:19px}.mg-track{height:18px}.mg-flag{height:32px;top:-13px}.mg-flag span{bottom:25px;font-size:15px;min-width:34px;padding:0 6px}.mg-tick{font-size:15px;line-height:1}' +
  '.mg-pens{display:grid;grid-template-columns:repeat(3,1fr);grid-auto-rows:150px;gap:10px}.mg-pen .mg-m{height:98px}.mg-pen span{font-size:15px;line-height:1.12}.mg-pen span .mg-g{font-size:21px}.mg-breed{width:auto}.mg-board.two{width:408px!important;padding:12px 8px 4px;gap:0 6px}.mg-board.two .mg-sq{height:133px;padding:0;grid-template-columns:28px 1fr 1fr;grid-template-rows:28px 1fr 1fr;gap:3px}.mg-board.two h3{height:19px;font-size:15px;letter-spacing:-.02em}.mg-board.two .mg-a{width:28px;height:28px;font-size:16px}.mg-board.two .mg-box .mg-g{font-size:16px}.mg-times{font-size:15px;min-height:28px}.mg-board.tree{left:6px!important;top:86px!important;width:408px!important;height:400px!important}.mg-n .mg-gt{left:-10px;right:-10px;top:auto;width:auto;flex-direction:row;bottom:-32px}.mg-n .mg-a{width:33px;height:33px;font-size:19px}.mg-tchk{right:8px;top:8px;min-height:44px;padding:4px 14px}.tree~.mg-key{top:494px!important;left:6px!important;width:408px!important;height:140px!important}}'));

L.game({
  id: 'monster-genes', name: 'Monster Genes', topic: 'Inheritance and Punnett squares', grades: '8 to 10', time: '10 min', tone: 'purple',
  goal: 'You run a monster nursery. Choose the right parents so the babies match each order.',
  how: ['Read the order and choose two parents.', 'Fill the square: one allele from each parent.', 'Predict, then hatch the eggs. Were you close?'],
  levels: {bronze: 'One gene, new words', silver: 'Percentages, carriers, clues', gold: 'Test cross, two genes, family trees'}, keys: 'Left and right arrows move the flag. Enter goes on.',
  sky: 'linear-gradient(#F9D9C3 60%,#C98F62 60%)', cover: function () {
    var b = {shape: 1, col: '#C9B2F0', eyes: 2, x: {}}, c = {shape: 3, col: '#99D6D1', eyes: 1}, p = function (x, y, s, h) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' + h.replace('<svg class="mg-m" viewBox="-10 0 170 156" aria-hidden="true">', '').replace(/<\/svg>$/, '') + '</g>'; };
    return '<svg viewBox="0 0 500 460" preserveAspectRatio="xMidYMid slice"><rect width="500" height="460" fill="#F9C9B0"/><g stroke="' + I + '" stroke-width="5" stroke-linejoin="round"><circle cx="250" cy="150" r="130" fill="#8C6BC4"/><path d="M127 192q66-46 123-6t123 0a130 130 0 0 1-246 6z" fill="#5E9E86"/><circle cx="294" cy="92" r="28" fill="#FFF3C9"/><path d="M250 20v260M120 150h260" fill="none"/><path d="M-10 350h520v130H-10z" fill="#C98F62"/><path d="M176 398h148q-6 46-74 46t-74-46z" fill="#F3CE6B"/></g><path d="M170 392h160" stroke="' + I + '" stroke-width="12" stroke-linecap="round"/><path d="M170 392h160" stroke="#F3CE6B" stroke-width="5" stroke-linecap="round" stroke-dasharray="14 9"/>' + p(22, 176, 1.22, mon(b, {horns: 1, tail: 1}, {acc: 0})) + p(296, 176, 1.22, mon(b, {wings: 1, spots: 1, col: '#FBE07A'}, {acc: 1})) + p(194, 288, .74, mon(b, {horns: 1, spots: 1}, {baby: 1})) + '</svg>';
  }, start: start
});
})();
