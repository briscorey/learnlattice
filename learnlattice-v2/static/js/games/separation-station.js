/* Separation Station: separating mixtures. The player loads a train with methods; the mixture runs through them and behaves by
   its properties (magnetic, size, soluble, boiling point). A wrong order gives a truly wrong jar: salt with sand, water lost to the air. */
(function () {
'use strict';
var L = window.LLG, I = L.INK;

/* ── substances: sol dissolves in water, mag magnetic, big, fine stays in the water, bp boiling point ── */
var S = {
  iron: {n: 'iron filings', c: '#55606B', mag: 1, heavy: 1, p: 'magnetic'}, nails: {n: 'steel nails', c: '#8C9AA8', mag: 1, big: 1, heavy: 1, p: 'magnetic, large'},
  sand: {n: 'sand', c: '#E0A94A', heavy: 1, p: 'insoluble grains'}, gravel: {n: 'gravel', c: '#A59A92', big: 1, heavy: 1, p: 'insoluble, large'},
  shells: {n: 'crushed shells', c: '#F3B9A6', heavy: 1, p: 'insoluble grains'}, beads: {n: 'glass beads', c: '#6CC5BC', heavy: 1, p: 'insoluble grains'}, marbles: {n: 'marbles', c: '#8E7BD8', big: 1, heavy: 1, p: 'insoluble, large'}, clay: {n: 'clay', c: '#C4694A', fine: 1, tint: '#DDA58C', p: 'insoluble, very fine'},
  chalk: {n: 'chalk dust', c: '#fff', fine: 1, tint: '#DDEBEE', p: 'insoluble, very fine'}, mud: {n: 'mud', c: '#8A5A34', fine: 1, tint: '#BF9A70', p: 'insoluble, very fine'}, grounds: {n: 'coffee grounds', c: '#4A2C17', p: 'insoluble grains'},
  salt: {n: 'salt', c: '#fff', sol: 1, p: 'soluble'}, sugar: {n: 'sugar', c: '#fff', sol: 1, p: 'soluble, burns if hot'}, copper: {n: 'copper sulfate', c: '#3E8FE0', sol: 1, tint: '#79BDF3', p: 'soluble, blue'}, flavour: {n: 'coffee flavour', c: '#8A5528', sol: 1, tint: '#A9713F', p: 'soluble'},
  burnt: {n: 'burnt sugar', c: '#6B3A12'}, white: {n: 'white powder', c: '#fff'}, dyes: {n: 'dyes', c: '#5B3FA0', sol: 1, tint: '#5C5470', p: 'soluble colours'},
  water: {n: 'water', liq: 1, bp: 100, c: '#A6DBF5', p: 'boils at 100\u00a0°C'}, ethanol: {n: 'ethanol', liq: 1, bp: 78, c: '#D6C8F2', p: 'boils at 78\u00a0°C'}, propanone: {n: 'propanone', liq: 1, bp: 56, c: '#F9CFE0', p: 'boils at 56\u00a0°C'}, oil: {n: 'oil', liq: 1, c: '#F6CC4C', p: 'does not mix with water'}
};
var M = {
  magnet: ['Magnet', '<path d="M12 8v14a10 10 0 0 0 20 0V8" fill="none" stroke-width="11"/><path d="M12 8v14a10 10 0 0 0 20 0V8" fill="none" stroke="#EE7F6E" stroke-width="6"/><path d="M8 13h8M28 13h8" stroke-width="3"/>'],
  sieve: ['Sieve', '<path d="M5 14h34l-4 12H9z" fill="#FBE27D"/><path d="M9 26h26M14 20h16" stroke-dasharray="3 3"/><path d="M14 33v3M22 32v5M30 33v3"/>'],
  dissolve: ['Add water, stir', '<path d="M8 12h26v24H8z" fill="#fff"/><path d="M8 21h26v15H8z" fill="#8FD0F0"/><path d="M32 3L18 31" stroke-width="4"/>'],
  filter: ['Filter', '<path d="M6 7h32L25 23v12l-6 4V23z" fill="#fff"/><path d="M11 11h22L22 24z" fill="#E0A94A"/>'],
  decant: ['Decant', '<path d="M5 9l19-5 7 17-19 6z" fill="#8FD0F0"/><path d="M30 14q5 8 4 14" fill="none"/><path d="M25 29h15v10H25z" fill="#8FD0F0"/>'],
  evaporate: ['Evaporate', '<path d="M6 21h32q-3 10-16 10T6 21z" fill="#fff"/><path d="M14 15q-4-5 0-10M22 15q-4-5 0-10M30 15q-4-5 0-10" fill="none"/><path d="M22 40q-6-3 0-8 6 5 0 8z" fill="#F6AC80"/>'],
  crystallise: ['Crystallise', '<path d="M4 27h36q-3 11-18 11T4 27z" fill="#fff"/><path d="M12 27l4-11 5 3 3 8M21 20l5-14 7 6-2 15" fill="#79BDF3"/>'],
  distil: ['Distil', '<circle cx="12" cy="28" r="9" fill="#8FD0F0"/><path d="M12 19V7l22 14" fill="none" stroke-width="5"/><path d="M29 26h10v12H29z" fill="#fff"/>'],
  frac: ['Fractional distil', '<circle cx="12" cy="32" r="8" fill="#D6C8F2"/><path d="M8 25V6h8v19" fill="#fff"/><path d="M9 11h6M9 16h6M9 21h6"/><path d="M16 8l18 12" fill="none" stroke-width="4"/><path d="M30 26h9v12h-9z" fill="#fff"/>'],
  funnel: ['Separating funnel', '<path d="M22 4q13 6 11 15-2 7-11 12-9-5-11-12Q9 10 22 4z" fill="#8FD0F0"/><path d="M13 12q9-10 18 0l2 6H11z" fill="#F6CC4C"/><path d="M22 31v9M17 35h10"/>'],
  chroma: ['Chroma&shy;tography', '<path d="M11 3h22v34H11z" fill="#fff"/><path d="M14 32h16"/><circle cx="17" cy="22" r="3" fill="#4C8FE0"/><circle cx="22" cy="14" r="3" fill="#F6CC4C"/><circle cx="27" cy="9" r="3" fill="#EE7F6E"/>']
};
var SHORT = {dissolve: 'Add water', evaporate: 'Evapo&shy;rate', crystallise: 'Crystals', funnel: 'Funnel'}; // five carriages on a phone
function ids(c) { return Object.keys(c).filter(function (k) { return c[k] > .01; }); }
function liqs(c) { return ids(c).filter(function (k) { return S[k].liq; }); }
function part(c, f) { var a = {}, b = {}; ids(c).forEach(function (k) { (f(k) ? a : b)[k] = c[k]; }); return [a, b]; }
function wet(c) { return liqs(c).length > 0; }
function hasW(c) { return c.water > 0 || c.ethanol > 0 || c.propanone > 0; }
function solid(c) { return ids(c).filter(function (k) { return !S[k].liq && !(S[k].sol && hasW(c)); }); }
function names(a) { return a.length < 2 ? a.map(nm)[0] || 'nothing' : a.slice(0, -1).map(nm).join(', ') + ' and ' + nm(a[a.length - 1]); }
function nm(k) { return S[k].n; }
function many(a) { return a.length > 1 || /s$/.test(nm(a[0])); }
function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

/* what a method truly does to a container: {out: [[contents, label]], left, lost, idle, say} */
function apply(m, c) {
  var p, q, v = liqs(c).filter(function (k) { return S[k].bp; }).sort(function (a, b) { return S[a].bp - S[b].bp; }), so = solid(c), o = {out: [], left: Object.assign({}, c), lost: []};
  function idle(t) { o.idle = 1; o.say = t; return o; }
  function split(f, l, say) { p = part(c, f); o.out = [[p[0], l]]; o.left = p[1]; o.say = say; return o; }
  if (m === 'magnet') { q = ids(c).filter(function (k) { return S[k].mag; }); return q.length ? split(function (k) { return S[k].mag; }, 'on the magnet', 'The magnet pulls out the ' + names(q) + '.') : idle('Nothing here is magnetic.'); }
  if (m === 'sieve') { q = ids(c).filter(function (k) { return S[k].big; }); return !q.length ? idle('Every piece falls through the holes.') : q.length === ids(c).length ? idle('Every piece is too big for the holes.') : split(function (k) { return S[k].big; }, 'in the sieve', 'Large pieces stay. Small ones fall through.'); }
  if (m === 'dissolve') { if (c.water) return idle('There is water here already.'); q = ids(c).filter(function (k) { return S[k].sol; }); o.left.water = 200; o.add = 1; o.say = q.length ? cap(names(q)) + (q.length > 1 ? ' dissolve' : ' dissolves') + '. You cannot see it, but it is there.' : 'Nothing dissolves. Now everything is wet.'; return o; }
  if (m === 'filter') { !wet(c) ? idle('A dry mixture stays on the paper. It needs a liquid.') : !so.length ? idle('It all runs through. Dissolved particles are too small to catch.') : split(function (k) { return so.indexOf(k) >= 0; }, 'residue', cap(names(so)) + (many(so) ? ' stay' : ' stays') + ' on the paper. The liquid runs through.');
    if (o.out.length && !hasW(c)) { o.out[0][0].oil = c.oil * .1; o.left.oil = c.oil * .9; } return o; }
  if (m === 'decant') { q = so.filter(function (k) { return S[k].heavy; }); if (!wet(c)) return idle('There is no liquid to pour off.'); if (!q.length) return idle('Nothing has settled at the bottom.'); split(function (k) { return q.indexOf(k) >= 0; }, 'sediment', 'Pour the liquid off. ' + (q.some(function (k) { return !S[k].big; }) ? 'Some fine grains come too.' : 'The large pieces stay.')); q.forEach(function (k) { if (!S[k].big) { p[0][k] = c[k] * .85; o.left[k] = c[k] * .15; } }); return o; }
  if (m === 'evaporate' || m === 'crystallise') {
    if (!v.length) return idle('There is no liquid to evaporate.'); p = part(c, function (k) { return S[k].bp; }); o.lost = v; o.left = p[1]; o.was = Object.assign({}, p[1]);
    if (m === 'evaporate') dry(o);
    q = ids(o.left); o.say = q.length ? cap(names(v)) + (v.length > 1 ? ' go' : ' goes') + ' into the air. ' + cap(names(q)) + (many(q) ? ' stay.' : ' stays.') : 'It all goes into the air. The dish is empty.'; return o;
  }
  if (m === 'distil') {
    if (!v.length) return idle('There is no liquid to boil here.'); if (v.length === 1) return dry(split(function (k) { return k === v[0]; }, 'distillate', cap(nm(v[0])) + ' boils, cools and drips into the beaker.'));
    var d = {}; v.forEach(function (k, i) { d[k] = c[k] * (i ? .3 : .9); o.left[k] = c[k] - d[k]; }); o.out = [[d, 'distillate']]; o.say = 'Both liquids make vapour, so the distillate is still a mixture.'; return o;
  }
  if (m === 'frac') { if (!v.length) return idle('There is no liquid to boil here.'); q = v.length > 1 ? v.slice(0, -1) : v; p = part(c, function (k) { return q.indexOf(k) >= 0; }); o.left = p[1]; o.out = q.map(function (k) { var z = {}; z[k] = c[k]; return [z, S[k].bp + ' °C']; }); o.say = v.length > 1 ? 'Lowest boiling point first: ' + nm(q[0]) + '.' : cap(nm(v[0])) + ' boils, cools and drips into the beaker.'; return dry(o); }
  if (m === 'funnel') { return c.oil && v.length ? split(function (k) { return k === 'oil'; }, 'top layer', 'Water is denser. Open the tap and it runs out first.') : idle(wet(c) ? 'There is only one layer. These liquids mix.' : 'There are no liquids in layers here.'); }
  if (m === 'chroma') { if (!c.dyes) return idle('There are no dyes to spread out.'); o.done = 1; o.say = 'Water climbs the paper and carries the dyes with it.'; return o; }
}
/* the method works on the main mixture; if it can do nothing there, on a jar that is still mixed */
/* heated until dry: sugar burns, blue crystals lose their water */
function dry(o) { var c = o.left; if (liqs(c).length) return o; if (c.sugar) { c.burnt = c.sugar; delete c.sugar; } if (c.copper) { c.white = c.copper; delete c.copper; } return o; }
var REST = {filter: 'filtrate', evaporate: 'in the dish', crystallise: 'in the dish', distil: 'in the flask', frac: 'in the flask', funnel: 'lower layer', magnet: 'not magnetic', sieve: 'fell through', decant: 'poured off', dissolve: 'solution'};
function step(m, st) { var a = apply(m, st.c), i; if (!a.idle) a.lab = REST[m]; if (a.idle) for (i = 0; i < st.jars.length; i++) if (ids(st.jars[i][0]).length > 1) { var b = apply(m, st.jars[i][0]); if (!b.idle && m !== 'dissolve') { b.jar = i; return b; } } return a; }
function next(st, a) { var j = st.jars.slice(), c = st.c; if (a.jar != null) { j.splice(a.jar, 1); if (ids(a.left).length) j.push([a.left, 'dry']); } else c = a.left; return {c: c, jars: j.concat(a.out), lost: st.lost.concat(a.lost), lab: a.lab || st.lab, dye: st.dye || a.done}; }
function pure(c, k) { var t = 0; ids(c).forEach(function (x) { t += c[x]; }); return (c[k] || 0) / t; }
function finalJars(st) { return ids(st.c).length ? st.jars.concat([[st.c, st.lab || 'no change']]) : st.jars; }
function missing(o, st) { if (o.dye) return st.dye ? [] : ['dyes']; var js = finalJars(st); return o.want.filter(function (k) { return !js.some(function (j) { return pure(j[0], k) >= .97; }); }); }
function solve(o) { // shortest plan
  var q = [[{c: o.mix, jars: [], lost: []}, []]], i = 0; while (i < q.length) { var x = q[i++]; if (!missing(o, x[0]).length) return x[1]; if (x[1].length >= o.slots) continue; o.tray.forEach(function (m) { if (x[1].indexOf(m) >= 0) return; var a = step(m, x[0]); if (!a.idle) q.push([next(x[0], a), x[1].concat(m)]); }); } return null;
}

/* ── orders ── {mix, want, say, slots, tray} */
var ORD = {
  bronze: [
    {k: 'mag', mix: {iron: 30, sand: 40}, want: ['iron', 'sand'], say: 'My iron filings fell into the {sand}!', slots: 1, no: ['filter', 'dissolve', 'evaporate']},
    {k: 'fil', mix: {sand: 40, water: 200}, want: ['sand', 'water'], say: 'My fish tank water is full of {sand}.', slots: 1, no: ['magnet', 'evaporate', 'funnel']},
    {k: 'fil', mix: {grounds: 25, flavour: 15, water: 200}, want: ['grounds'], say: 'I dry old coffee grounds for my roses.', slots: 1, no: ['magnet', 'evaporate', 'funnel']},
    {k: 'eva', mix: {salt: 25, water: 200}, want: ['salt'], say: 'I cook with salt from sea water.', slots: 1, no: ['filter', 'sieve', 'magnet']},
    {k: 'sie', mix: {gravel: 60, sand: 40}, want: ['gravel', 'sand'], say: 'Sort the {gravel} from the {sand}, please.', slots: 1, no: ['magnet', 'evaporate', 'funnel']},
    {k: 'dis', mix: {salt: 25, water: 200}, want: ['water'], say: 'My ship has only sea water. I need a drink.', slots: 1, no: ['filter', 'evaporate', 'sieve']},
    {k: 'fun', mix: {oil: 80, water: 160}, want: ['oil', 'water'], say: 'Rain got into my oil lamp.', slots: 1, no: ['filter', 'sieve', 'evaporate']},
    {k: 'two', mix: {sand: 40, salt: 25, water: 200}, want: ['sand', 'salt'], say: 'A wave washed over my salt store.', slots: 2, no: ['magnet', 'sieve']},
    {k: 'two2', mix: {iron: 30, gravel: 60, sand: 40}, want: ['iron', 'gravel', 'sand'], say: 'My workshop floor needs sorting.', slots: 2, no: ['filter', 'evaporate']},
    {k: 'two', mix: {mud: 25, salt: 25, water: 200}, want: ['salt'], say: 'This salt lake is full of {mud}.', slots: 2, no: ['magnet', 'funnel']}],
  silver: [
    {k: 'iss', mix: {iron: 30, sand: 40, salt: 25}, want: ['iron', 'sand', 'salt'], say: 'Three jars fell off my shelf.', slots: 4, no: ['sieve', 'distil', 'funnel']},
    {k: 'sea', mix: {mud: 25, salt: 25, water: 200}, want: ['water', 'salt'], say: 'Sea water with {mud} in it. Waste nothing!', slots: 2, no: ['evaporate', 'magnet', 'sieve', 'funnel']},
    {k: 'ss', mix: {sand: 40, salt: 25}, want: ['sand', 'salt'], say: 'Someone put {sand} in my {salt}.', slots: 3, no: ['sieve', 'magnet', 'distil', 'funnel']},
    {k: 'gcs', mix: {gravel: 60, chalk: 20, sugar: 25, water: 200}, want: ['gravel', 'chalk', 'sugar'], say: 'My sweet shop had an accident.', slots: 3, no: ['evaporate', 'magnet', 'funnel']},
    {k: 'eth', mix: {ethanol: 90, water: 160}, want: ['ethanol', 'water'], say: 'I clean my lenses with ethanol.', slots: 1, no: ['distil', 'funnel', 'evaporate', 'filter', 'sieve']},
    {k: 'oil', mix: {oil: 80, salt: 25, water: 160}, want: ['oil', 'salt'], say: 'My oil fell into a {salt} solution.', slots: 2, no: ['filter', 'sieve', 'magnet', 'dissolve']},
    {k: 'cof', mix: {grounds: 25, flavour: 15, water: 200}, want: ['grounds', 'water'], say: 'Can you turn old coffee into clean water?', slots: 2, no: ['evaporate', 'sieve', 'funnel', 'magnet']},
    {k: 'ink', dye: 1, mix: {dyes: 5, water: 60}, want: ['dyes'], say: 'Which dyes are in the ink of this letter?', slots: 1, no: ['filter', 'evaporate', 'distil', 'funnel']}],
  gold: [
    {k: 'five', mix: {iron: 30, gravel: 60, chalk: 20, salt: 25}, want: ['iron', 'gravel', 'chalk', 'salt'], say: 'Four things in one sack. I want them all.', slots: 5, no: ['decant', 'distil', 'funnel']},
    {k: 'cu', mix: {copper: 25, sand: 40}, want: ['copper', 'sand'], say: 'I collect blue crystals. Not powder!', slots: 3, no: ['evaporate', 'decant', 'sieve', 'magnet', 'distil']},
    {k: 'osw', mix: {oil: 80, mud: 25, salt: 25, water: 180}, want: ['oil', 'salt', 'water'], say: 'An oil spill at the beach. Can you sort it?', slots: 3, no: ['evaporate', 'decant', 'sieve', 'frac']},
    {k: 'sew', mix: {sand: 40, ethanol: 90, water: 160}, want: ['sand', 'ethanol', 'water'], say: 'My ethanol lamp broke on a wet beach.', slots: 2, no: ['distil', 'evaporate', 'decant', 'funnel', 'sieve'], bp: 1},
    {k: 'pew', mix: {propanone: 60, ethanol: 80, water: 120}, want: ['propanone', 'ethanol', 'water'], say: 'Three clear liquids in one bottle.', slots: 1, no: ['distil', 'evaporate', 'filter', 'funnel', 'crystallise'], bp: 1},
    {k: 'nss', mix: {nails: 50, sand: 40, sugar: 25}, want: ['nails', 'sand', 'sugar'], say: 'A ship carried nails, {sand} and sugar.', slots: 4, no: ['evaporate', 'decant', 'distil', 'funnel']},
    {k: 'rf', dye: 2, mix: {dyes: 5, water: 60}, want: ['dyes'], say: 'Is this ink from the thief? Name its dyes.', slots: 1, no: ['filter', 'evaporate', 'distil', 'frac', 'crystallise']}]
};
/* like for like: a different substance with the same property, so an order is new each time */
var SWAP = {sand: ['sand', 'shells', 'beads'], gravel: ['gravel', 'marbles'], mud: ['mud', 'clay', 'chalk'], chalk: ['chalk', 'clay', 'mud'], iron: ['iron'], salt: ['salt', 'sugar', 'copper']}, SOFT = ['ss', 'iss', 'oil', 'five'];
function vary(o, r) {
  var m = {}, f = function (k) { return m[k] || k; }, txt = function (t) { return t.replace(/\{(\w+)\}/g, function (a, k) { var l = k.toLowerCase(), n = nm(f(l)); return k === l ? n : cap(n); }); };
  ids(o.mix).forEach(function (k) { if (SWAP[k] && !o.fix && (k !== 'salt' || SOFT.indexOf(o.k) >= 0)) m[k] = r.pick(SWAP[k]); });
    /* no copper sulfate with iron (iron would push the copper out of the solution) or with shells (they would fizz slowly) */
    if (m.salt === 'copper' && o.mix.iron) m.salt = 'sugar'; if ((m.salt === 'copper' || o.mix.copper) && m.sand === 'shells') m.sand = 'beads';
  var x = Object.assign({}, o, {mix: {}, want: r.shuffle(o.want.map(f)), say: txt(o.say), teach: txt(TEACH[o.k])}); ids(o.mix).forEach(function (k) { x.mix[f(k)] = S[k].liq ? o.mix[k] : Math.round(o.mix[k] * (.8 + r() * .4)); }); x.soft = x.mix.sugar || x.mix.copper; return x;
}
var SEQ = {bronze: ['mag', 'fil', 'eva', 'sie', 'dis', 'fun', 'two', 'two2'], silver: ['ss', 'sea', 'ink', 'iss', 'eth', 'oil', 'gcs', 'cof'], gold: ['cu', 'pew', 'osw', 'rf', 'nss', 'sew', 'five']};

/* ── drawing: the bench is 600 × 300 ── */
var RN = L.rng('grains'), GR = []; for (var gi = 0; gi < 97; gi++) GR.push([RN() * 2 - 1, RN(), RN()]);
function grain(k, x, y, a) {
  var s = S[k], o = a == null || a >= 1 ? '' : ' opacity="' + Math.max(0, a).toFixed(2) + '"', t = ' transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')"', st = ' stroke="' + I + '"';
  if (k === 'iron') return '<path' + t + o + ' d="M-6 2l11-4" stroke="#46505A" stroke-width="4.5" stroke-linecap="round"/>';
  if (k === 'nails') return '<path' + t + o + st + ' stroke-width="1.8" d="M-17-5h4v3h27l5 2-5 2h-27v3h-4z" fill="' + s.c + '"/>';
  if (k === 'marbles') return '<g' + t + o + '><circle r="11" fill="' + s.c + '"' + st + ' stroke-width="2.4"/><path d="M-6-3q6-6 11 0" stroke="#fff" stroke-width="3" fill="none"/></g>';
  if (s.big) return '<path' + t + o + st + ' stroke-width="2.4" d="M-13 4l4-12 12-4 11 7 1 10-9 6H-7z" fill="' + s.c + '"/>';
  if (k === 'salt' || k === 'sugar') return '<path' + t + o + st + ' stroke-width="1.6" d="M-4-4h8v8h-8z" fill="#fff"/>';
  if (k === 'copper') return '<path' + t + o + st + ' stroke-width="1.6" d="M-6 0l5-7 7 3 1 7-7 4z" fill="' + s.c + '"/>';
  return '<circle' + t + o + (s.fine || k === 'white' ? st + ' stroke-width="1"' : ' stroke="' + (k === 'sand' ? '#9A6A1C' : I) + '" stroke-width="1"') + ' r="' + (s.fine || k === 'white' ? 3 : 4.6) + '" fill="' + s.c + '"/>';
}
function spots(k, n) { var o = [], b = Object.keys(S).indexOf(k) * 7; for (var i = 0; i < n; i++) { var a = GR[(b + i * 5) % 97], z = GR[(b * 3 + i * 7) % 97]; o.push([a[0], z[1], z[2]]); }; return o; }
function num(k) { return S[k].big ? 8 : S[k].fine ? 32 : S[k].heavy && !S[k].mag || k === 'grounds' ? 48 : k === 'iron' ? 26 : 34; }
/* a heap: list of substances, centre, floor, width */
function heap(ks, x, y, w, f) { return ks.slice().sort(function (a, b) { return (S[a].big || 0) - (S[b].big || 0); }).map(function (k) { return spots(k, num(k)).map(function (p, i) { var h = p[1] * (1 - Math.abs(p[0])), gx = x + p[0] * w / 2, gy = y - (S[k].big ? 11 : 5) - h * w * .34, q = f ? f(k, gx, gy, i, p) : [gx, gy, 1]; return q ? grain(k, q[0], q[1], q[2]) : ''; }).join(''); }).join(''); }
function hue(c) { var v = liqs(c).filter(function (k) { return k !== 'oil'; }), t = ids(c).filter(function (k) { return S[k].tint; }); return t.length ? S[t[t.length - 1]].tint : v.length === 1 ? S[v[0]].c : v.length ? '#BFD0F4' : '#F6CC4C'; }
function st(w) { return ' stroke="' + I + '" stroke-width="' + (w || 4) + '" stroke-linejoin="round" stroke-linecap="round"'; }
/* a beaker with a liquid (lv 0 to 1) and what lies or floats in it; o: {fade(k) opacity of dissolving grains} */
function beaker(x, y, w, h, c, lv, o) {
  o = o || {}; var dry = !wet(c), H = h * .86 * lv, two = c.oil && liqs(c).length > 1, u = two ? H * .36 : 0, s = '', ks = o.all ? ids(c).filter(function (k) { return !S[k].liq; }) : solid(c), l = x - w / 2;
  if (H > 1 && !dry) { s += '<path d="M' + l + ' ' + (y - H) + 'q' + w / 4 + ' -4 ' + w / 2 + ' 0t' + w / 2 + ' 0V' + y + 'H' + l + 'z" fill="' + hue(two ? part(c, function (k) { return k !== 'oil'; })[0] : c) + '"/>'; if (two) s += '<path d="M' + l + ' ' + (y - H) + 'h' + w + 'v' + u + 'h' + -w + 'z" fill="#F6CC4C"' + st(2) + '/>'; }
  s += heap(ks, x, y, w * .9, function (k, gx, gy, i, p) { var a = o.fade ? o.fade(k) : 1; if (a <= 0) return 0; return S[k].fine && !dry && H > 20 ? [x + p[0] * w * .43, y - 6 - p[2] * (H - u - 14), a] : [gx, gy, a]; });
  return s + '<path d="M' + (l - 7) + ' ' + (y - h - 3) + 'l7 6V' + (y - 6) + 'q0 6 6 6h' + (w - 12) + 'q6 0 6-6V' + (y - h + 3) + 'l7-6" fill="#fff" fill-opacity=".18"' + st() + '/><path d="M' + (l + 10) + ' ' + (y - h * .7) + 'v' + h * .4 + '" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>';
}
function dish(x, y, w, ks, f) { return heap(ks, x, y - 3, w * .8, f) + '<path d="M' + (x - w / 2) + ' ' + (y - 14) + 'q4 18 18 18h' + (w - 36) + 'q14 0 18-18" fill="#fff" fill-opacity=".45"' + st() + '/>'; }
function holder(c, x, y, w, h, f) { return wet(c) ? beaker(x, y, w, h, c, .7) : dish(x, y, w, ids(c), f); }
function flame(x, y, t, z) { z = z || 1; var f = 1 + Math.sin(t * 60) * .08; return '<g transform="translate(' + x + ' ' + y + ') scale(' + z + ' ' + z * f + ')"><path d="M0 0c-20-6-18-26-6-38 0 9 5 9 6-10 14 12 24 40 0 48z" fill="#6FA8F0"' + st(3) + '/><path d="M0-3c-8-4-7-14 0-20 7 6 8 16 0 20z" fill="#DCEBFF"/></g>'; }
function burner(x, y) { return '<path d="M' + (x - 7) + ' ' + (y - 34) + 'h14v26h-14z" fill="#B9C5CF"' + st(3) + '/><path d="M' + (x - 24) + ' ' + y + 'q2-10 24-10t24 10z" fill="#8C9AA8"' + st(3) + '/>'; }
function mantle(x, y) { return '<path d="M' + (x - 54) + ' ' + (y - 40) + 'q0 40 54 40t54-40l8 0v86h-124v-86z" fill="#F6AC80"' + st(3) + '/><circle cx="' + (x + 38) + '" cy="' + (y + 24) + '" r="5" fill="#EE4C3C"/>'; }
function vapour(x, y, w, t, n) { for (var s = '', i = 0; i < (n || 4); i++) { var q = (t * 3 + i / (n || 4)) % 1; s += '<path d="M' + (x + (i / ((n || 4) - 1) - .5) * w) + ' ' + (y - q * 60) + 'q-9-9 0-18t0-18" fill="none" stroke="#7FB4D6" stroke-width="5" stroke-linecap="round" opacity="' + (1 - q).toFixed(2) + '"/>'; } return s; }
var FS = 20;
function lab(x, y, t, tx, ty, an) { var w = t.length * FS * .5 + 14, l = an === 'end' ? x - w : an === 'start' ? x : x - w / 2; l = Math.max(2, Math.min(598 - w, l)); return (tx != null ? '<path d="M' + (l + w / 2) + ' ' + y + 'L' + tx + ' ' + ty + '" stroke="' + I + '" stroke-width="2.4"/><circle cx="' + tx + '" cy="' + ty + '" r="4" fill="' + I + '"/>' : '') + '<rect x="' + l + '" y="' + (y - FS * .72) + '" width="' + w + '" height="' + FS * 1.42 + '" rx="9" fill="#FFF6D2" stroke="' + I + '" stroke-width="2"/><text x="' + (l + w / 2) + '" y="' + (y + FS * .33) + '" font-size="' + FS + '" font-weight="700" text-anchor="middle" fill="' + I + '">' + t + '</text>'; }
function cl(x) { return Math.max(0, Math.min(1, x)); }
function ez(a, b, t) { t = cl((t - a) / (b - a)); return t * t * (3 - 2 * t); }
function mix(a, b, t) { return a + (b - a) * t; }
function thermo(x, y, h, T) { return '<path d="M' + (x - 5) + ' ' + y + 'v' + h + 'a8 8 0 1 0 10 0v' + -h + 'a5 5 0 0 0-10 0z" fill="#fff"' + st(2.6) + '/><circle cx="' + x + '" cy="' + (y + h + 6) + '" r="5" fill="#E0483A"/><path d="M' + x + ' ' + (y + h + 4) + 'v' + -h * .55 + '" stroke="#E0483A" stroke-width="3.4"/>' + (T ? lab(x + 14, y + 8, T, null, null, 'start') : ''); }
/* condenser from (x1,y1) down to (x2,y2): vapour inside, cold water jacket round it, water in at the low end */
function condenser(x1, y1, x2, y2) { var an = Math.atan2(y2 - y1, x2 - x1) * 57.3, n = Math.hypot(x2 - x1, y2 - y1); return '<g transform="translate(' + x1 + ' ' + y1 + ') rotate(' + an + ')"><path d="M' + n * .28 + ' -18v-20M' + n * .78 + ' 18v20"' + st(9) + '/><path d="M' + n * .28 + ' -18v-20M' + n * .78 + ' 18v20" stroke="#A6DBF5" stroke-width="4"/><rect x="' + n * .2 + '" y="-17" width="' + n * .66 + '" height="34" rx="9" fill="#C9EAFA"' + st(3.4) + '/><path d="M0 0H' + n + '"' + st(15) + '/><path d="M0 0H' + n + '" stroke="#F4FBFF" stroke-width="8.5" stroke-linecap="round"/></g>'; }
function drops(x, y0, y1, t, col) { for (var s = '', i = 0; i < 2; i++) { var q = (t * 9 + i / 2) % 1; s += '<path transform="translate(' + x + ' ' + mix(y0, y1, q * q) + ')" d="M0-7q7 9 0 13-7-4 0-13z" fill="' + col + '" stroke="' + I + '" stroke-width="1.6"/>'; } return s; }

var DRAW = {
  magnet: function (t, c, a) {
    var mg = a.idle ? [] : ids(a.out[0][0]), x = 170, mx = mix(x, 440, ez(.55, .82, t)), my = mix(40, 108, ez(.05, .3, t)) - 34 * ez(.42, .55, t), up = ez(.28, .45, t), dn = ez(.82, .95, t), lt = a.idle ? c : a.left;
    var s = holder(lt, x, 246, 190, 110) + (mg.length ? '<path d="M345 232q4 18 18 18h154q14 0 18-18" fill="#fff" fill-opacity=".45"' + st() + '/>' : '');
    s += heap(mg, x, 242, 150, function (k, gx, gy, i, p) { var ax = mx + (i % 2 ? 34 : -34) + p[0] * 20, ay = my + 50 + p[2] * 16; return [mix(mix(gx, ax, up), 440 + p[0] * 70, dn), mix(mix(gy, ay, up), 240 - p[1] * (1 - Math.abs(p[0])) * 40, dn), 1]; });
    s += '<g transform="translate(' + mx + ' ' + my + ')"><path d="M-34 44V0a34 34 0 0 1 68 0v44" fill="none" stroke="' + I + '" stroke-width="32"/><path d="M-34 42V0a34 34 0 0 1 68 0v42" fill="none" stroke="#EE6F5E" stroke-width="24"/><path d="M-46 24h24v19h-24zM22 24h24v19H22z" fill="#E6EDF2"/></g>';
    return s + (t > .95 && mg.length ? lab(440, 278, 'magnetic') + lab(170, 278, 'not magnetic') : '');
  },
  sieve: function (t, c, a) {
    var b = part(c, function (k) { return S[k].big; }), sh = Math.sin(t * 40) * 9 * (t < .85 ? 1 : 0), dn = function (i) { return ez(.1 + i % 9 * .05, .4 + i % 9 * .05, t); }, sm = b[1], w = wet(c);
    var s = (w ? beaker(300, 286, 190, 96, sm, .8 * ez(.1, .7, t), {fade: function () { return ez(.4, .7, t); }}) : heap(ids(sm), 300, 150, 150, function (k, gx, gy, i, p) { var q = dn(i); return [mix(gx + sh, 300 + p[0] * 78, q), mix(gy, 268 - p[1] * (1 - Math.abs(p[0])) * 50, q), 1]; }) + '<path d="M196 254q4 18 18 18h172q14 0 18-18" fill="#fff" fill-opacity=".4"' + st() + '/>');
    s += '<g transform="translate(' + sh + ' 0)">' + heap(ids(b[0]), 300, 152, 150) + '<path d="M196 92h208l-10 66H206z" fill="#FBE27D" fill-opacity=".35"' + st(5) + '/><path d="M208 156h184" stroke="' + I + '" stroke-width="7" stroke-dasharray="7 9"/></g>';
    return s + (t > .9 ? (a.idle ? '' : lab(516, 118, 'too large', 396, 130) + lab(516, 240, 'falls through', 380, 250)) : '');
  },
  dissolve: function (t, c, a) {
    var o = a.left, q = ez(.4, .92, t), rot = Math.sin(t * 26) * (t > .35 && t < .95 ? 20 : 0), so = ids(c).filter(function (k) { return S[k].sol; }), hd = ids(c).filter(function (k) { return !S[k].sol && !S[k].liq; });
    if (a.idle) o = c; var z = part(o, function (k) { return !S[k].tint || S[k].fine || q > .5; })[0];
    var s = beaker(300, 284, 230, 190, z, .72 * (a.idle ? 1 : ez(.05, .4, t)), {fade: function (k) { return S[k].sol ? 1 - q : 1; }, all: 1});
    if (!a.idle && t < .42) s += '<path d="M236 64q14 60 6 214" fill="none" stroke="#8FD0F0" stroke-width="13" stroke-linecap="round" opacity="' + (t < .38 ? 1 : 0) + '"/><g transform="translate(180 60) rotate(28)"><path d="M-48-44h84l10 14-10 66h-84z" fill="#CDEBF9"' + st() + '/><path d="M-48-26q-30 4-24 26 4 16 24 14" fill="none"' + st(6) + '/></g>';
    s += '<g transform="rotate(' + rot + ' 330 160)"><path d="M352 30L318 262"' + st(11) + '/><path d="M352 30L318 262" stroke="#E8F6FC" stroke-width="5"/></g>';
    return s + (t > .9 && !a.idle ? lab(92, 150, 'solvent: water', 200, 180) + (so.length ? lab(505, 110, 'solute: ' + nm(so[0]), 370, 190) + lab(505, 160, 'dissolved', null) : '') + (hd.length ? lab(500, 250, 'insoluble', 350, 270) : '') : '');
  },
  filter: function (t, c, a) {
    var r = a.idle ? (wet(c) ? [] : ids(c)) : ids(a.out[0][0]), l = a.idle && !wet(c) ? {} : a.left, q = ez(.15, .85, t), tilt = mix(0, -72, ez(.02, .2, t));
    var s = '<path d="M430 286V60M400 286h70" ' + st(7) + '/><path d="M430 104h-96"' + st(6) + '/>' + beaker(300, 286, 150, 96, l, .74 * q) + (wet(c) && t > .15 && t < .92 ? drops(300, 188, 250, t, hue(l)) : '');
    s += '<path d="M212 62h176l-74 84v44l-28 8v-52z" fill="#EAF6FB"' + st() + '/><path d="M226 66h148L300 144z" fill="#fff"' + st(2.6) + '/>';
    if (wet(c) && t < .9) s += '<path d="M' + (236 + 42 * q) + ' ' + (78 + 44 * q) + 'H' + (364 - 42 * q) + 'L300 140z" fill="' + hue(c) + '" opacity=".8"/>';
    s += r.map(function (k) { return spots(k, num(k)).map(function (p, i) { var d = p[2]; return grain(k, 300 + p[0] * (S[k].big ? 40 : 46) * (1 - d * .75), 88 + d * 40, ez(.15 + p[1] * .4, .3 + p[1] * .4, t)); }).join(''); }).join('');
    if (wet(c) && t > .2 && t < .84) s += '<path d="M212 48q32 4 40 40" fill="none" stroke="' + hue(c) + '" stroke-width="8" stroke-linecap="round"/>';
    if (t < .92) s += '<g opacity="' + (1 - ez(.84, .92, t)) + '" transform="translate(194 70) rotate(' + -tilt * .98 + ') scale(.46)">' + beaker(-70, 60, 120, 120, c, .7 * (1 - q)) + '</g>';
    return s + (t > .92 ? (r.length ? lab(100, 92, a.idle ? 'still mixed' : 'residue', 276, 106) : '') + lab(500, 60, 'filter paper', 356, 82) + (wet(c) ? lab(100, 236, 'filtrate', 250, 254) : '') : '');
  },
  decant: function (t, c, a) {
    var q = ez(.2, .75, t), tl = ez(.05, .3, t) * 62 * (1 - ez(.8, .95, t)), out = a.idle ? {} : a.left;
    var s = beaker(410, 286, 150, 130, out, .62 * q); if (tl > 40 && q < 1 && !a.idle) s += '<path d="M330 118q46 0 52 150" fill="none" stroke="' + hue(c) + '" stroke-width="12"/>';
    s += '<g transform="translate(' + mix(170, 250, tl / 62) + ' ' + mix(286, 220, tl / 62) + ') rotate(' + tl + ')">' + beaker(0, 0, 150, 160, a.idle ? c : Object.assign({water: 1}, part(c, function (k) { return !S[k].liq; })[0]), .62 * (a.idle ? 1 : 1 - q * .92)) + '</g>';
    return s + (t > .95 && !a.idle ? lab(170, 96, 'sediment', 160, 274) + lab(530, 150, 'liquid', 440, 240) : '');
  },
  evaporate: function (t, c, a) { return boil(t, c, a, 0); }, crystallise: function (t, c, a) { return boil(t, c, a, 1); },
  distil: function (t, c, a) { return still(t, c, a, 0); }, frac: function (t, c, a, T) { return still(t, c, a, 1, T); },
  funnel: function (t, c, a) {
    var ok = !a.idle, q = ok ? ez(.3, .85, t) : 0, set = ez(0, .25, t), rest = ok ? a.left : c, top = 30, bot = 176, lv = mix(62, 142, q), y0 = 104 + (bot - 104) * q, o = '<clipPath id="ssf"><path d="M300 14c54 8 84 46 72 86-10 32-40 52-62 78h-20c-22-26-52-46-62-78-12-40 18-78 72-86z"/></clipPath>';
    var s = '<path d="M470 290V20M430 290h90M470 90h-96"' + st(7) + '/>' + beaker(300, 288, 140, 70, rest, .8 * q); if (q > 0 && q < 1) s += '<path d="M300 206v66" stroke="' + hue(rest) + '" stroke-width="8"/>';
    s += o + '<g clip-path="url(#ssf)">' + (wet(c) ? '<rect x="200" y="' + (ok ? y0 : lv) + '" width="200" height="140" fill="' + (set < 1 && ok ? '#CFD9A8' : hue(ok ? rest : c)) + '"/>' + (ok ? '<rect x="200" y="' + lv + '" width="200" height="' + (y0 - lv) + '" fill="' + (set < 1 ? '#DCD894' : '#F6CC4C') + '"' + st(2.4) + '/>' : '') + (set < 1 && ok ? GR.slice(0, 26).map(function (p, i) { return '<circle cx="' + (300 + p[0] * 60) + '" cy="' + mix(70 + p[1] * 90, i % 2 ? 80 : 130, set) + '" r="' + (4 + p[2] * 5) + '" fill="' + (i % 2 ? '#F6CC4C' : '#A6DBF5') + '"/>'; }).join('') : '') : heap(ids(c), 300, 170, 80)) + '</g>';
    s += '<path d="M300 14c54 8 84 46 72 86-10 32-40 52-62 78v32h-20v-32c-22-26-52-46-62-78-12-40 18-78 72-86z" fill="#fff" fill-opacity=".2"' + st() + '/><path d="M288 4h24v12h-24z" fill="#C98F62"' + st(3) + '/><path d="M' + (q > 0 && q < 1 ? '300 180v24' : '282 192h48') + '"' + st(11) + '/>';
    return s + (t > .92 && ok ? lab(96, 80, 'oil: less dense', 292, 160) + lab(96, 226, names(ids(rest)).length > 14 ? 'water layer' : 'water: denser', 244, 262) + lab(540, 192, 'tap', 330, 192) : t > .3 && ok ? lab(96, 60, 'oil', 286, (lv + y0) / 2) + lab(96, 150, 'water', 288, Math.min(y0 + 26, 172)) : '');
  },
  chroma: function (t, c, a) {
    var q = ez(.15, .95, t), f = mix(232, 60, q); if (a.idle) return beaker(300, 284, 230, 190, c, .5);
    return '<path d="M200 258h200v26H200z" fill="#A6DBF5"/><path d="M236 34h128v234H236z" fill="#fff"' + st(3) + '/><path d="M238 ' + f + 'h124V266H238z" fill="#D6EEF9"/><path d="M196 34h208" ' + st(8) + '/><path d="M240 232h120" stroke="#7B8790" stroke-width="3"/>' + [['#EE5A8A', .3], ['#3E8FE0', .62], ['#F2C230', .86]].map(function (d) { return '<ellipse cx="300" cy="' + mix(232, 232 - 172 * d[1], q) + '" rx="' + (9 + q * 3) + '" ry="' + (7 + q * 5) + '" fill="' + d[0] + '" opacity=".85"/>'; }).join('') + '<path d="M193 70V284h214V70" fill="none"' + st() + '/>' +
      (t > .9 ? lab(500, 60, 'solvent front', 362, 60) + lab(500, 214, 'pencil line', 358, 232) + lab(96, 262, 'solvent', 214, 270) : '');
  }
};
function boil(t, c, a, cr) {
  var ks = ids(a.idle ? c : a.left), v = !a.idle, q = v ? ez(.1, cr ? .55 : .85, t) : 0, hot = v && t < (cr ? .5 : .88), y = 150, lv = 50 * (1 - q) * (wet(c) ? 1 : 0), base = 206, dis = part(a.was || a.left, function (k) { return S[k].sol; })[0];
  var s = '<path d="M200 206h200M214 206l-22 82M386 206l22 82"' + st(6) + '/><path d="M206 202h188" stroke="#8C9AA8" stroke-width="7" stroke-dasharray="6 5"/>' + (c.ethanol || c.propanone || c.oil ? '<path d="M232 214h136v44h-136z" fill="#B9C5CF"' + st() + '/><path d="M246 258h20v30h-20zM334 258h20v30h-20z" fill="#5B6670"' + st(3) + '/><path d="M250 228h76" stroke="' + (hot ? '#EE6F5E' : '#8C9AA8') + '" stroke-width="7" stroke-linecap="round"/><circle cx="348" cy="240" r="6" fill="#FBE27D"' + st(2.6) + '/>' : burner(300, 288) + (hot ? flame(300, 254, t, cr ? .62 : 1) : ''));  // an electric heater: no flame near liquids that burn
  s += '<clipPath id="ssb"><path d="M190 ' + y + 'h220q-14 52-110 52T190 ' + y + 'z"/></clipPath><g clip-path="url(#ssb)">' + (lv > 1 ? '<rect x="180" y="' + (base - lv) + '" width="240" height="60" fill="' + hue(c) + '"/>' : '') + (c.oil ? '<rect x="180" y="' + (base - lv - 16) + '" width="240" height="' + (lv > 1 ? 16 : 40) + '" fill="#F6CC4C"' + st(2) + '/>' : '') + heap(ks.filter(function (k) { return !S[k].liq; }), 300, 201, cr ? 130 : 140, function (k, gx, gy, i, p) { var so = S[k].sol || k === 'burnt' || k === 'white'; return [gx, gy, so && v ? ez(cr ? .5 : .35 + p[2] * .3, cr ? .8 : .6 + p[2] * .3, t) : 1]; }) + '</g>';
  if (cr && ids(dis).length && v) s += [[262, 26], [300, 38], [334, 24], [282, 20], [318, 18]].map(function (p, i) { var z = ez(.5 + i * .06, .95, t) * p[1]; return '<path d="M' + (p[0] - z * .5) + ' 196l' + z * .12 + ' ' + -z * .8 + ' ' + z * .4 + ' ' + -z * .3 + ' ' + z * .45 + ' ' + z * .35 + ' ' + z * .06 + ' ' + z * .75 + 'z" fill="' + (dis.copper ? '#3E8FE0' : '#fff') + '"' + st(2.6) + '/>'; }).join('');
  s += '<path d="M182 ' + y + 'h236q-14 56-118 56T182 ' + y + 'z" fill="#fff" fill-opacity=".35"' + st() + '/>' + (hot ? vapour(300, y - 8, 130, t, 5) : '');
  return s + (hot && t > .25 ? lab(480, 74, liqs(c).length > 1 ? 'both escape' : nm(liqs(c)[0]) + ' vapour', 366, 110) : '') + (cr && v ? lab(94, 74, t < .5 ? '1. warm gently' : '2. cool slowly') : '') + (t > .9 && v ? lab(500, 150, ks.length ? (cr ? 'crystals' : 'left in the dish') : 'empty', 336, 188) + lab(84, 190, cr ? 'dish' : 'basin', 196, 176) : '');
}
function still(t, c, a, col, T) {
  var ok = !a.idle, q = ok ? ez(.18, .9, t) : 0, out = ok ? a.out : [], n = out.length, fi = Math.min(n - 1, Math.floor(q * n)), y0 = col ? 30 : 92, rest = ok && ids(a.left).length ? a.left : {}, lv = mix(38, liqs(rest).length ? 24 : ids(rest).length ? 5 : 0, q), eth = c.ethanol || c.propanone || c.oil, x2 = 424, y2 = 176, fx = 104, low = ok ? S[liqs(out[Math.max(0, fi)][0])[0]].bp : 0;
  var s = condenser(fx + 18, y0 + 22, x2, y2); s += '<path d="M' + (x2 - 1) + ' ' + y2 + 'q14 4 14 22"' + st(15) + '/><path d="M' + (x2 - 1) + ' ' + y2 + 'q14 4 14 22" stroke="#F4FBFF" fill="none" stroke-width="8.5"/>';
  s += col ? '<path d="M' + (fx - 17) + ' ' + y0 + 'h34v132h-34z" fill="#F4FBFF"' + st() + '/>' + GR.slice(0, 36).map(function (p, i) { return '<circle cx="' + (fx + p[0] * 11) + '" cy="' + (72 + i * 2.35) + '" r="4.6" fill="#D6EEF9" stroke="#6E8792" stroke-width="1.4"/>'; }).join('') : '<path d="M' + (fx - 15) + ' ' + y0 + 'h30v70h-30z" fill="#F4FBFF"' + st() + '/>';
  s += '<clipPath id="sst"><circle cx="' + fx + '" cy="196" r="42"/></clipPath><circle cx="' + fx + '" cy="196" r="44" fill="#F4FBFF"' + st() + '/><g clip-path="url(#sst)"><rect x="40" y="' + (238 - lv * 1.5) + '" width="130" height="80" fill="' + (lv > 6 ? hue(liqs(rest).length && q > .6 ? rest : c) : 'none') + '"/>' + heap(ok ? ids(rest).filter(function (k) { return !S[k].liq; }) : solid(c), fx, 238, 66, function (k, x, y) { return [x, y, S[k].sol ? ez(.5, .9, t) : 1]; }) + '</g>';
  s += '<path d="M' + (fx - 11) + ' ' + (y0 + (col ? 126 : 62)) + 'h22v10h-22z" fill="#F4FBFF"/>' + (eth ? mantle(fx, 244) : burner(fx, 292) + (ok ? flame(fx, 262, t, .5) : ''));
  s += '<path d="M' + (fx - 20) + ' ' + (y0 - 8) + 'h40v12h-40z" fill="#C98F62"' + st(3) + '/>' + thermo(fx, y0 - 26, 40, null);
  if (ok && t > .1 && t < .95) for (var i = 0; i < 6; i++) { var p = (t * 5 + i / 6) % 1, e = p * 2; s += '<circle cx="' + (e < 1 ? fx + Math.sin(i + t * 20) * 5 : mix(fx + 18, x2, e - 1)) + '" cy="' + (e < 1 ? mix(160, y0 + 24, e) : mix(y0 + 24, y2, e - 1)) + '" r="4.5" fill="' + (e < 1.4 ? '#C4DBE8' : '#58B4E6') + '"/>'; }
  if (n < 2) s += beaker(438, 288, 110, 84, ok ? out[0][0] : {}, .72 * q); else out.forEach(function (o, i) { s += beaker(438 + (i - fi) * 92, 288, 78, 84, o[0], .72 * cl(q * n - i)); });
  if (ok && q > 0 && q < 1) s += drops(438, 206, 262, t, '#8FD0F0');
  var cd = lab(250, col ? 56 : 76, 'vapour', 176, col ? 82 : 128) + lab(478, col ? 84 : 92, FS > 20 ? 'cold condenser' : 'condenser: cold water outside', 330, col ? 134 : 148);
  return s + (ok && t > .2 ? cd + lab(T || col ? 226 : 212, col ? 14 : 38, (T || (n > 1 || col ? low : liqs(out[0][0]).length > 1 ? c.propanone ? '60 to 80' : '78 to 90' : low)) + ' °C', fx + 4, col ? 14 : 80) : '') + (ok && t > .9 ? (n < 2 ? lab(545, 214, 'distillate', 470, 250) : '') + (ids(rest).length ? lab(208, 254, 'stays behind', 132, 222) : '') + (col ? lab(234, 196, 'glass beads', 110, 130) : '') : '');
}
function jar(c, on) { var w = wet(c), ks = ids(c); return '<svg viewBox="0 0 80 84">' + (w ? '<path d="M12 40h56v32q0 8-8 8H20q-8 0-8-8z" fill="' + hue(c) + '"/>' + (c.oil && ks.length > 1 ? '<path d="M12 34h56v12H12z" fill="#F6CC4C"/>' : '') : '') + '<g transform="translate(40 77) scale(.62)">' + heap(solid(c), 0, 0, 84, function (k, x, y, i, p) { return S[k].fine && w ? [p[0] * 40, -4 - p[2] * 50, 1] : [x, y, 1]; }) + '</g><path d="M12 20h56v52q0 8-8 8H20q-8 0-8-8z" fill="#fff" fill-opacity=".2"' + st(3.4) + '/><path d="M8 8h64v13H8z" fill="' + (on ? '#7CC790' : '#C98F62') + '"' + st(3.4) + '/></svg>'; }

function gear(x, y, r, c, d) { for (var s = '', i = 0; i < 10; i++) s += '<rect x="-' + r * .15 + '" y="-' + r * 1.2 + '" width="' + r * .3 + '" height="' + r * .4 + '" rx="3" transform="rotate(' + i * 36 + ')"/>'; return '<g transform="translate(' + x + ' ' + y + ')"><g class="ss-gear' + (d ? ' rev' : '') + '" fill="' + c + '" stroke="' + I + '" stroke-width="4">' + s + '<circle r="' + r + '"/><circle r="' + r * .62 + '" fill="#FBEBD0"/><path d="M0-' + r * .62 + 'V' + r * .62 + 'M-' + r * .62 + ' 0H' + r * .62 + '" stroke-width="' + r * .16 + '"/><circle r="' + r * .22 + '"/></g></g>'; }
function hall(W, H, wide) {
  var ty = wide ? 118 : 78, s = '<path d="M-600-600H' + (W + 600) + 'V' + ty + 'H-600z" fill="#FBC9A0"/><g stroke="' + I + '" stroke-width="4"><circle cx="' + W * .72 + '" cy="' + ty * .6 + '" r="46" fill="#FBE27D"/><path d="M-600 ' + (ty - 14) + 'q120-70 260-30t240-34 260 40 300-50 260 30 300-20 240 40 340-10v80H-600z" fill="#E79A8B"/></g>';
  s += '<path d="M-600 ' + ty + 'H' + (W + 600) + 'V1300H-600z" fill="#5FA39A"/><g stroke="#4C8C84" stroke-width="3">'; for (var y = ty + 40, j = 0; y < 1200; y += 34, j++) { s += '<path d="M-600 ' + y + 'H' + (W + 600) + '"/>'; for (var x = -600 + (j % 2) * 40; x < W + 600; x += 80) s += '<path d="M' + x + ' ' + y + 'v34"/>'; }
  s += '</g><path d="M-600 ' + (ty - 4) + 'H' + (W + 600) + 'v22H-600z" fill="#B87645"' + st(4) + '/><path d="M-600 ' + (ty - 4) + 'H' + (W + 600) + '" stroke="#DDE5EA" stroke-width="4"/>';
  for (x = -580; x < W + 600; x += 44) s += '<circle cx="' + x + '" cy="' + (ty + 8) + '" r="3" fill="#FBD34D"/>';
  s += wide ? gear(292, 508, 58, '#E5B54C') + gear(906, 150, 40, '#E08E5B', 1) + gear(18, 480, 46, '#C98F62', 1) + gear(1196, 500, 60, '#E5B54C') + gear(-90, 300, 80, '#E08E5B') + gear(1300, 260, 90, '#C98F62', 1) : gear(6, 196, 34, '#E5B54C') + gear(414, 410, 34, '#E08E5B', 1) + gear(-90, 300, 60, '#C98F62') + gear(510, 300, 60, '#E5B54C', 1);
  return s;
}
var LOCO = '<svg viewBox="0 0 190 112" aria-hidden="true"><g stroke="' + I + '" stroke-width="4" stroke-linejoin="round"><path d="M10 20h58v64H10z" fill="#EE7F6E"/><path d="M20 30h38v24H20z" fill="#CFE9F7"/><path d="M4 12h70v10H4z" fill="#6A32B0"/><path d="M68 38h84q14 0 14 14v32H68z" fill="#F6AC80"/><path d="M84 38v46M138 38v46" stroke="#FBD34D" stroke-width="7"/><path d="M130 38V16l-6-8h34l-6 8v22z" fill="#5B6670"/><path d="M92 38q0-14 12-14t12 14z" fill="#FBD34D"/><path d="M166 84l18 16h-28z" fill="#FBD34D"/><path d="M4 84h164v8H4z" fill="#5B6670"/><circle cx="34" cy="94" r="15" fill="#FBE27D"/><circle cx="80" cy="96" r="13" fill="#FBE27D"/><circle cx="112" cy="96" r="13" fill="#FBE27D"/><circle cx="144" cy="96" r="13" fill="#FBE27D"/></g></svg>';

function start(g) {
  var r = g.rng, W = g.W, wide = g.wide, n = 0, bad = [], seq = SEQ[g.level].slice(0, 1).concat(r.shuffle(SEQ[g.level].slice(1))), N = seq.length, o, plan, busy = true, slips = 0, tries = 0, path, cur = null, shots = null; FS = wide ? 19 : 25;
  g.svg(hall(W, g.H, wide)); var puff = g.div('ss-puffs', '<i></i><i></i><i></i>', wide ? 1140 : 398, wide ? 2 : 0, 10, 10);
  var train = g.div('ss-train', '', 0, wide ? 6 : 4, W, wide ? 112 : 76), card = g.div('ss-card', '', wide ? 16 : 6, wide ? 146 : 87, wide ? 268 : 408, wide ? 326 : 101), bench = g.div('ss-bench', '<svg viewBox="0 0 600 300"></svg>', wide ? 296 : 6, wide ? 146 : 190, wide ? 612 : 408, wide ? 326 : 212), sv = bench.firstChild,
    shelf = g.div('ss-shelf', '', wide ? 920 : 6, wide ? 146 : 406, wide ? 264 : 408, wide ? 326 : 84), tray = g.div('ss-tray', '', wide ? 16 : 6, wide ? 482 : 494, wide ? 1168 : 408, wide ? 110 : 142);

  function drawTrain(at) {
    train.innerHTML = plan.map(function (m, i) { return '<button type="button" class="ss-car' + (m ? ' full' : '') + (at === i ? ' on' : '') + '" data-slot="' + i + '" aria-label="Place ' + (i + 1) + (m ? ', ' + L.text(M[m][0]) + ', tap to take it off' : ', empty') + '"><b>' + (i + 1) + '</b>' + (m ? '<svg viewBox="0 0 44 44"><g' + st(2.8) + '>' + M[m][1] + '</g></svg><span>' + (!wide && o.slots > 4 && SHORT[m] || M[m][0]) + '</span>' : '<span class="e">drop here</span>') + '<i></i><i></i></button>'; }).join('') + '<button type="button" class="ss-loco' + (plan.every(Boolean) && !busy ? ' go' : '') + '" data-go="1">' + LOCO + '<span>GO</span></button>';
  }
  function drawTray() { tray.className = 'ss-tray'; tray.innerHTML = o.tray.map(function (m, i) { return '<button type="button" class="ss-m" data-m="' + m + '"' + (plan.indexOf(m) >= 0 ? ' disabled' : '') + '><svg viewBox="0 0 44 44"><g' + st(2.8) + '>' + M[m][1] + '</g></svg><span>' + M[m][0] + '</span></button>'; }).join(''); }
  function drawCard() {
    card.classList.toggle('n4', ids(o.mix).length > 3); card.innerHTML = '<div class="ss-cust">' + g.creature('ss' + n + o.k, {mood: 'happy'}) + '<p>' + o.say + '</p></div><div class="ss-mix"><b>' + (o.dye ? 'Find out the dyes' : 'In the mixture') + '</b>' + ids(o.mix).map(function (k) { var w = o.want.indexOf(k) >= 0; return '<p class="' + (w ? 'w' : '') + '"><i style="background:' + S[k].c + '"></i><span>' + nm(k) + '<small>' + S[k].p + '</small></span>' + (w ? '<em>' + (o.dye ? 'find' : k === 'water' ? 'keep clean' : 'keep') + '</em>' : '') + '</p>'; }).join('') + '</div>';
  }
  function drawShelf(js, end) {
    shelf.innerHTML = '<h3>Jars</h3>' + js.map(function (j) { var ks = ids(j[0]), hit = end && !o.dye && ks.some(function (k) { return o.want.indexOf(k) >= 0 && pure(j[0], k) >= .97; }), top = ks.slice().sort(function (a, b) { return j[0][b] - j[0][a]; }), pc = g.level === 'gold' && end && ks.length > 1 ? Math.round(pure(j[0], top[0]) * 100) : 0; return '<div class="ss-jar' + (end ? hit ? ' ok' : ks.length > 1 ? ' no' : '' : '') + '">' + jar(j[0], hit) + '<b>' + (ks.length > 1 && hit ? nm(top[0]) : ks.map(nm).join(' + ')) + '</b><small>' + (pc ? pc + '% ' + nm(top[0]) : j[1]) + '</small></div>'; }).join('');
  }
  function drawMix() { sv.innerHTML = (wet(o.mix) ? beaker(300, 276, 250, 200, o.mix, .74) : dish(300, 262, 330, ids(o.mix))) + lab(300, 26, 'the mystery mixture'.replace('mystery ', '')); }

  function newOrder() {
    if (n >= N) return g.end({line: 'You sent out ' + (N - bad.length) + ' of ' + N + ' orders pure at the first try.', pic: LOCO});
    o = vary(r.pick(ORD[g.level].filter(function (x) { return x.k === seq[n]; })), r);
    var need = {mag: ['magnet'], fil: ['filter'], eva: ['evaporate'], sie: ['sieve'], dis: ['distil'], fun: ['funnel'], two: ['filter', 'evaporate'], two2: ['magnet', 'sieve'], iss: ['magnet', 'dissolve', 'filter', 'evaporate'], sea: ['filter', 'distil'], ss: ['dissolve', 'filter', 'evaporate'], gcs: ['sieve', 'filter', 'crystallise'], eth: ['frac'], oil: ['funnel', 'evaporate'], cof: ['filter', 'distil'], ink: ['chroma'], five: ['magnet', 'sieve', 'dissolve', 'filter', 'evaporate'], cu: ['dissolve', 'filter', 'crystallise'], osw: ['funnel', 'filter', 'distil'], sew: ['filter', 'frac'], pew: ['frac'], nss: ['magnet', 'dissolve', 'filter', 'crystallise'], rf: ['chroma']}[o.k]; if (o.soft) need = need.map(function (m) { return m === 'evaporate' ? 'crystallise' : m; });
    o.tray = r.shuffle(need.concat(o.no.concat(o.soft && need.length + o.no.length < 8 ? ['evaporate'] : []).filter(function (m, i, a) { return need.indexOf(m) < 0 && a.indexOf(m) === i; }))); path = solve(o) || need; plan = []; for (var i = 0; i < o.slots; i++) plan.push(null);
    slips = tries = 0; busy = false; L.games['separation-station']._t.now = {k: o.k, path: path, dyes: null}; g.dots(n, N, bad); drawCard(); drawMix(); drawShelf([]); drawTrain(); drawTray(); hint();
  }
  function hint() { var e = plan.indexOf(null) >= 0; g.say(!e ? 'The train is full. Press GO.' : n === 0 && g.level === 'bronze' ? 'Tap a method to load it on the train.' : o.slots > 1 ? 'Load ' + o.slots + ' methods in the right order.' : 'Which method fits? Load it on the train.'); }
  function load(m, i) { if (busy || plan.indexOf(m) >= 0) return; if (i == null) i = plan.indexOf(null); if (i < 0) i = plan.length - 1; plan[i] = m; g.sfx('pop'); drawTrain(); drawTray(); hint(); }
  function unload(i) { if (busy || !plan[i]) return; plan[i] = null; g.sfx('tick'); drawTrain(); drawTray(); hint(); }

  function film(m, c, a, ms, T) { return new Promise(function (res) { var t = 0, off = g.loop(function (dt) { t = Math.min(1, t + dt * 1000 / ms); sv.innerHTML = DRAW[m](g.still ? 1 : t, c, a, T); if (t >= 1) { off(); res(); } }); }); }
  async function go() {
    if (busy) return; if (!plan.some(Boolean)) { g.say('The train is empty. Load a method first.'); return; } busy = true; drawTray(); tray.classList.add('off'); var s = {c: o.mix, jars: [], lost: []}, idle = null; drawShelf([]);
    for (var i = 0; i < plan.length; i++) {
      var m = plan[i]; if (!m) continue; if (!ids(s.c).length && !s.jars.length) break; drawTrain(i); var a = step(m, s), c = a.jar != null ? s.jars[a.jar][0] : s.c, T = null; if (!ids(c).length) { a = {idle: 1, out: [], left: {}, lost: [], say: 'There is nothing left to work on.'}; }
      g.sfx('whoosh'); if (m === 'frac' && o.bp && !a.idle && c.water && c.ethanol) T = await heat(c, a);
      g.say(a.say); await film(m, c, a, a.idle ? 1500 : tries ? 1900 : 3000, T); if (a.idle && !idle) idle = [m, a.say]; await g.wait(a.idle ? 900 : 700);
      s = next(s, a); drawShelf(s.jars); if (a.out.length) { g.sfx('coin'); await g.wait(350); }
    }
    drawTrain(); var js = finalJars(s); drawShelf(s.dye ? [] : js, 1);
    if (s.dye) { await (o.dye === 2 ? rf() : match()); return won(); }
    var ms = missing(o, s); if (!ms.length) return won(js);
    slips++; tries++; g.no(); g.say('Look at the jars. What went wrong?'); var d = why(ms, js, s, idle); await g.feedback({ok: false, title: d[0], why: d[1], next: 'Change the train'}); busy = false; drawMix(); drawShelf([]); drawTrain(); drawTray(); g.say('Tap a carriage to take a method off.');
  }
  /* the reason, from the property that was missed */
  function why(ms, js, s, idle) {
    if (o.dye) return ['The dyes are still mixed.', cap(M[plan[0]][0].replace('&shy;', '')) + ' does not split dissolved colours. Which method makes them travel at different speeds?'];
    var gone = ms.filter(function (k) { return s.lost.indexOf(k) >= 0 && !js.some(function (j) { return j[0][k]; }); })[0]; if (gone) return ['The ' + nm(gone) + ' went into the air.', 'Evaporating lets the vapour escape. To keep a liquid, cool the vapour and catch it.'];
    if (ms.indexOf('sugar') >= 0 && js.some(function (j) { return j[0].burnt; })) return ['The sugar burned.', 'Sugar turns brown if you heat it dry. Warm it gently, then let crystals grow.'];
    if (ms.indexOf('copper') >= 0 && js.some(function (j) { return j[0].white; })) return ['White powder, not blue crystals.', 'Strong heat drives out the water inside the crystals. Warm gently, then cool slowly.'];
    var k = ms[0], j = js.filter(function (j) { return j[0][k]; }).sort(function (a, b) { return b[0][k] - a[0][k]; })[0], x; if (!j) return ['Something is missing: ' + nm(k) + '.', 'Follow the mixture and find where it left.'];
    var in0 = ids(j[0]), hard = in0.filter(function (q) { return !S[q].liq && !S[q].sol; })[0], melt = in0.filter(function (q) { return S[q].sol; })[0]; // still one muddy beaker
    if (hard && melt && hasW(j[0])) return [cap(nm(hard)) + ' and ' + nm(melt) + ' are still together.', plan.indexOf('filter') >= 0 && plan.indexOf('dissolve') > plan.indexOf('filter') ? 'You filtered before the ' + nm(melt) + ' dissolved. Add water first, then filter.' : 'The ' + nm(melt) + (many([melt]) ? ' are' : ' is') + ' dissolved and the ' + nm(hard) + (many([hard]) ? ' are' : ' is') + ' not. Filter now, then work on the liquid.'];
    x = ids(j[0]).filter(function (q) { return q !== k; }).sort(function (a, b) { return j[0][b] - j[0][a]; }); if (!S[k].liq && !S[k].sol) x.sort(function (a, b) { return (S[a].liq || 0) - (S[b].liq || 0); }); x = x[0];
    var A = S[k], B = S[x], w = wet(j[0]), t = cap(nm(k)) + ' and ' + nm(x) + ' are still together.', so = A.sol ? k : x, un = A.sol ? x : k;
    if (idle && idle[0] === 'filter' && w === false) return [t, wet(o.mix) ? 'You dried the mixture first. Filter it while the ' + nm(so) + ' is still dissolved.' : 'Filter paper cannot sort a dry mixture. Which one would dissolve in water?'];
    if (A.liq && B.liq) return [t, A === S.oil || B === S.oil ? 'They do not mix. Oil floats in its own layer, so let the lower layer run out.' : 'They mix completely, but they boil at different temperatures. Use a tall column to split them.'];
    if (A.sol && B === S.oil && !hasW(j[0])) return [t, 'Take the oil off first, while the ' + nm(k) + ' is dissolved in the water below it.'];
    if (A.sol && B.liq) return [t, 'The ' + nm(k) + ' is dissolved, so you cannot see it. Remove the ' + nm(x) + ' and the ' + nm(k) + ' stays.'];
    if (A.liq && B.sol) return ['The ' + nm(k) + ' still has ' + nm(x) + ' dissolved in it.', 'Filter paper cannot catch it. Boil the ' + nm(k) + ' and cool the vapour.'];
    if (A.liq || B.liq) return [t, 'The ' + nm(A.liq ? x : k) + (many([A.liq ? x : k]) ? ' do' : ' does') + ' not dissolve. Filter paper holds it back and lets the liquid through.'];
    if (A.mag !== B.mag) return [t, 'Only the ' + nm(A.mag ? k : x) + (many([A.mag ? k : x]) ? ' are' : ' is') + ' magnetic. Use that.'];
    if (A.big !== B.big) return [t, 'The pieces are very different in size. Use that.'];
    if (A.sol !== B.sol) return [t, plan.indexOf('filter') >= 0 && plan.indexOf('dissolve') > plan.indexOf('filter') ? 'You filtered before the ' + nm(so) + ' dissolved. Change the order.' : 'The ' + nm(so) + ' dissolves in water and the ' + nm(un) + (many([un]) ? ' do' : ' does') + ' not. ' + (plan.indexOf('dissolve') >= 0 || wet(o.mix) ? 'Filter while the ' + nm(so) + ' is still dissolved.' : 'Start with water.')];
    return [t, 'Find one property that is different.'];
  }
  async function won(js) {
    var ok = !slips, nmz = path.map(function (m) { return L.text(M[m][0].replace('&shy;', '')).toLowerCase(); }).join(', then '), used = plan.filter(Boolean); if (!ok) bad.push(n); card.querySelector('.ss-cust').firstChild.outerHTML = g.creature('ss' + n + o.k, {mood: 'glad'});
    g.log({ok: ok, q: (o.dye ? 'How do you find out which dyes are in an ink?' : 'Mixture: ' + names(ids(o.mix)) + '. How do you get ' + names(o.want).replace(/water$/, 'clean water') + '?'), a: cap(nmz), why: o.teach}); g.ok(wide ? 1050 : 210, wide ? 260 : 440); g.dots(n + 1, N, bad);
    await g.feedback({ok: true, title: o.dye ? 'The ink has no more secrets.' : 'The order is complete.', why: o.teach, next: n === N - 1 ? 'Finish' : 'Next order'}); n++; newOrder();
  }
  function wait(x) { return new Promise(function (res) { cur = x; x.end = function (v) { cur = null; res(v); }; }); }
  /* gold: hold the top of the column at one temperature */
  async function heat(c, a) {
    var v = liqs(c).filter(function (k) { return S[k].bp; }).sort(function (a, b) { return S[a].bp - S[b].bp; }), T = null, lo = 40, hi = 110, me; tray.className = 'ss-tray ss-heat';
    tray.innerHTML = '<p>Set the top of the column so that <b>only ' + nm(v[0]) + '</b> comes over first.</p><div class="ss-dial"><div class="ss-tr"></div><b class="ss-kn">?</b><div class="ss-tk">' + [40, 50, 60, 70, 80, 90, 100, 110].map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</div></div><button type="button" class="llg-key llg-key--main" data-ok="1">Heat</button>';
    g.say('Use the boiling points to set the temperature.'); sv.innerHTML = DRAW.frac(0, c, a); var kn = tray.querySelector('.ss-kn'), tr = tray.querySelector('.ss-tr');
    function set(x) { T = Math.max(lo, Math.min(hi, Math.round(x / 2) * 2)); kn.style.left = (T - lo) / (hi - lo) * 100 + '%'; kn.textContent = T + ' °C'; }
    kn.style.left = '0%'; g.drag(tray.querySelector('.ss-dial'), {start: function (p, e) { at(e); }, move: function (p, q, e) { at(e); }}); function at(e) { if (cur !== me) return; var b = tr.getBoundingClientRect(); set(lo + (e.clientX - b.left) / b.width * (hi - lo)); }
    me = {click: async function (d) {
      if (!d.ok) return; if (T === null) { g.say('Drag the marker to a temperature first.'); return; } if (T >= S[v[0]].bp && T <= S[v[0]].bp + 8) return me.end(T); slips++; cur = null; var cold = T < S[v[0]].bp, w = v.filter(function (k) { return S[k].bp <= T; }), some = !cold && w.length < 2; if (some) w = v.slice(0, 2);
      if (!cold) { var z = {}; w.forEach(function (k, i) { z[k] = c[k] * (some && i ? .3 : 1); }); var rest = Object.assign({}, c); w.forEach(function (k) { rest[k] = c[k] - z[k]; }); await film('frac', c, {out: [[z, '']], left: rest, lost: []}, 1500, T); } g.no();
      await g.feedback({ok: false, title: cold ? 'Too cool: nothing comes over.' : some ? 'A little too hot: some ' + nm(v[1]) + ' comes over too.' : 'Too hot: ' + names(w) + ' come over together.', why: cold ? cap(nm(v[0])) + ' boils at ' + S[v[0]].bp + ' °C. Below that, its vapour does not reach the top.' : (some ? cap(nm(v[1])) + ' gives some vapour below its boiling point. ' : '') + 'Keep the top close to ' + S[v[0]].bp + ' °C, the boiling point of ' + nm(v[0]) + '.', next: 'Set it again'}); cur = me; sv.innerHTML = DRAW.frac(0, c, a);
    }, key: function (k) { if (k === 'ArrowRight' || k === 'ArrowLeft') set((T || 40) + (k === 'ArrowRight' ? 2 : -2)); if (k === 'Enter') this.click({ok: 1}); },
      r: function () { if (T === null || T < S[v[0]].bp || T >= S[v[1]].bp) set(S[v[0]].bp + 4); else this.click({ok: 1}); }, w: function () { set(106); this.click({ok: 1}); }};
    T = null; var out = await wait(me); drawTray(); tray.classList.add('off'); return S[v[0]].bp;
  }
  /* reading a chromatogram. Silver: match heights with known dyes. Gold: measure and work out Rf */
  function dyeKeys(ds, head) { tray.className = 'ss-tray ss-dyes'; tray.innerHTML = '<p>' + head + '</p>' + ds.map(function (d, i) { return '<button type="button" class="llg-key" data-dye="' + i + '" aria-pressed="false"><b>' + d.n + '</b>' + (d.rf2 ? '<small>R<sub>f</sub> ' + d.rf.toFixed(2) + '</small>' : '') + '</button>'; }).join('') + '<button type="button" class="llg-key llg-key--main" data-ok="1">Check</button>'; }
  function picker(ds, bad1) {
    L.games['separation-station']._t.now.dyes = ds.map(function (d, i) { return d.in ? i : -1; }).filter(function (i) { return i >= 0; });
    var on = ds.map(function () { return 0; });
    return wait({click: async function (d) {
      if (d.dye) { on[+d.dye] ^= 1; tray.querySelectorAll('[data-dye]')[+d.dye].setAttribute('aria-pressed', !!on[+d.dye]); g.sfx('tick'); return; } if (!d.ok) return; if (!on.some(Boolean)) { g.say('Choose the dyes first, then press Check.'); return; }
      var w = ds.findIndex(function (x, i) { return !!on[i] !== !!x.in; }), me = this; if (w < 0) return me.end(); slips++; cur = null; g.no(); await bad1(ds[w], on[w]); cur = me;
    }, r: function () { var w = ds.findIndex(function (x, i) { return !!on[i] !== !!x.in; }); this.click(w < 0 ? {ok: 1} : {dye: String(w)}); }, w: function () { var w = ds.findIndex(function (x, i) { return !on[i] && !x.in; }); if (w >= 0) this.click({dye: String(w)}); this.click({ok: 1}); }});
  }
  var COL = ['#EE5A8A', '#3E8FE0', '#F2C230', '#5FB57C', '#8A5BD0'];
  function paper(ds, front, lanes, px) { // baseline y 248, front y 48
    var inks = ds.filter(function (d) { return d.in; }), Y = function (rf) { return 248 - 200 * rf; };
    return '<path d="M60 16h' + px + 'v268H60z" fill="#fff"' + st(3) + '/><path d="M62 48h' + (px - 4) + 'v234H62z" fill="#E3F2FA"/><path d="M62 48h' + (px - 4) + '" stroke="#5E94B5" stroke-width="3" stroke-dasharray="8 6"/><path d="M62 248h' + (px - 4) + '" stroke="#7B8790" stroke-width="3"/>' + lanes.map(function (l, i) { var x = 60 + px * (i + .5) / lanes.length; return (l ? [l] : inks).map(function (d) { return '<ellipse cx="' + x + '" cy="' + Y(d.rf) + '" rx="15" ry="10" fill="' + d.c + '" opacity=".88"/>'; }).join('') + '<circle cx="' + x + '" cy="248" r="4" fill="' + I + '"/><text x="' + x + '" y="277" font-size="' + (FS + 1) + '" font-weight="700" text-anchor="middle" fill="' + I + '">' + (l ? l.n : 'Ink') + '</text>'; }).join('');
  }
  async function match() {
    var rs = r.shuffle([.18, .34, .5, .66, .82]), c = r.shuffle(COL), k = r.int(2, 3), ds = ['A', 'B', 'C', 'D', 'E'].map(function (x, i) { return {n: x, rf: rs[i], c: c[i]}; }), pick = r.sample([0, 1, 2, 3, 4], k); pick.forEach(function (i) { ds[i].in = 1; });
    var no = ds.filter(function (d) { return !d.in; })[0]; no.c = ds[pick[0]].c; // same colour, other height
    sv.innerHTML = paper(ds, 0, [null].concat(ds), 480) + lab(520, 24, 'solvent front', 500, 48); dyeKeys(ds, 'Which dyes are in the ink?'); g.say('Match the ink spots with the dyes A to E.');
    await picker(ds, function (d, on) { return g.feedback({ok: false, title: 'Compare dye ' + d.n + ' with the ink.', why: on ? (d === no ? 'The colour matches, but the height does not. The same dye always climbs to the same height.' : 'The ink has no spot at that height.') : 'The ink has a spot of this colour at the same height. So the dye is in the ink.', next: 'Try again'}); });
  }
  async function rf() {
    var fr = r.pick([40, 60, 80]), rs = r.sample([.2, .35, .5, .65, .8, .9], 5).sort(), ds = ['A', 'B', 'C', 'D', 'E'].map(function (x, i) { return {n: 'Dye ' + x, rf: rs[i], rf2: 1, c: COL[i]}; }), cs = r.shuffle(COL); ds.forEach(function (d, i) { d.c = cs[i]; }); r.sample([0, 1, 2, 3, 4], 2).forEach(function (i) { ds[i].in = 1; });
    var u = 200 / fr, z = 284, top = Math.ceil(fr * 1.18 / 10) * 10, px = 190;
    sv.innerHTML = '<g></g><g class="ss-ruler"></g>'; var pg = sv.firstChild, rg = sv.lastChild;
    pg.innerHTML = paper(ds, fr, [null], px) + [1].concat(ds.filter(function (d) { return d.in; }).map(function (d) { return d.rf; })).map(function (q) { return '<path d="M' + (q === 1 ? 252 : 172) + ' ' + (248 - 200 * q) + 'H330" stroke="' + I + '" stroke-width="1.8" stroke-dasharray="4 5"/>'; }).join('') + '<path d="M250 248h80" stroke="#7B8790" stroke-width="1.8" stroke-dasharray="4 5"/>' + lab(500, 48, 'solvent front', 420, 48) + lab(500, 248, 'pencil line', 420, 248) + '<text x="512" y="' + (128) + '" font-size="' + (FS + 2) + '" font-weight="700" text-anchor="middle" fill="' + I + '">R<tspan dy="6" font-size="' + FS * .75 + '">f</tspan><tspan dy="-6"> =</tspan></text><text x="512" y="160" font-size="' + FS + '" text-anchor="middle" fill="' + I + '" font-weight="700">spot distance</text><path d="M440 169h144" stroke="' + I + '" stroke-width="3"/><text x="512" y="' + (172 + FS) + '" font-size="' + FS + '" text-anchor="middle" font-weight="700" fill="' + I + '">front distance</text>';
    function ruler() { var s = '<path d="M326 ' + (z + 4) + 'V' + (z - top * u - 8) + 'h74V' + (z + 4) + 'z" fill="#FBE27D"' + st(3) + '/>'; for (var i = 0; i <= top; i += fr === 40 ? 1 : 1) if (i % 5 === 0 || u > 3.2 || i % 2 === 0) s += '<path d="M327 ' + (z - i * u) + 'h' + (i % 10 ? i % 5 ? 9 : 16 : 24) + '" stroke="' + I + '" stroke-width="' + (i % 10 ? 1.3 : 2.6) + '"/>' + (i % 10 ? '' : '<text x="374" y="' + (z - i * u + 7) + '" font-size="' + FS + '" font-weight="700" text-anchor="middle" fill="' + I + '">' + i + '</text>'); rg.innerHTML = s; }
    ruler(); var z0; g.drag(rg, {start: function () { z0 = z; }, move: function (p, p0) { var k = 600 / (wide ? 600 : 396); z = Math.max(236, Math.min(292, z0 + (p.y - p0.y) * k)); if (Math.abs(z - 248) < 4) z = 248; ruler(); }});
    dyeKeys(ds, 'Which two dyes are in the ink?'); g.say('Put 0 mm on the pencil line. Then work out R<sub>f</sub>.'); g._up = function (d) { z = Math.max(236, Math.min(292, z + d)); ruler(); };
    await picker(ds, function (d, on) { var s = ds.filter(function (x) { return x.in; })[0], mm = Math.round(s.rf * fr); return g.feedback({ok: false, title: Math.abs(z - 248) > 3 ? 'Measure from the pencil line.' : 'Work out R<sub>f</sub> for each spot.', why: Math.abs(z - 248) > 3 ? 'The dyes started there, not at the edge of the paper. Move the 0 of the ruler to the pencil line.' : 'The first spot moved ' + mm + ' mm and the front ' + fr + ' mm: ' + L.frac(mm, fr) + ' = ' + s.rf.toFixed(2) + '. Do the same for the other spot.', next: 'Try again'}); }); g._up = null;
  }

  /* clicks, and dragging a method to a carriage */
  var ghost = null;
  g.on(g.el, 'pointerdown', function (ev) {
    var t = ev.target.closest('.ss-m'); if (!t || busy || t.disabled) return; var x0 = ev.clientX, y0 = ev.clientY, k = g.scale, mv = function (e) { var dx = e.clientX - x0, dy = e.clientY - y0; if (Math.hypot(dx, dy) > 8) ghost = t; if (ghost) { t.style.transform = 'translate(' + dx / k + 'px,' + dy / k + 'px)'; t.style.zIndex = 9; tray.style.zIndex = 9; } }, up = function (e) { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); t.style.transform = t.style.zIndex = tray.style.zIndex = ''; if (ghost) { t.style.pointerEvents = 'none'; var c = document.elementFromPoint(e.clientX, e.clientY), s = c && c.closest('.ss-car'); t.style.pointerEvents = ''; if (s) load(t.dataset.m, +s.dataset.slot); setTimeout(function () { ghost = null; }, 0); } };
    addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  });
  g.on(g.el, 'click', function (ev) { var b = ev.target.closest('button'); if (!b || g.paused || ghost) return; var d = b.dataset; if (cur) { cur.click(d); return; } if (d.m) load(d.m); else if (d.slot) unload(+d.slot); else if (d.go) go(); });
  g.key = function (k) { if (cur && cur.key) cur.key(k); if (g._up && /ArrowUp|ArrowDown/.test(k)) g._up(k === 'ArrowUp' ? -2 : 2); if (!cur && !busy && k === 'Enter' && plan.every(Boolean)) go(); };
  g.bot = function (wrong) {
    if (cur) { if (wrong) cur.w(); else cur.r(); return true; } if (busy) return false;
    if (wrong) { var p = path.slice().reverse(); if (p.length < 2) p = o.tray.filter(function (m) { return path.indexOf(m) < 0; }); plan = plan.map(function (m, i) { return p[i] || null; }); drawTrain(); drawTray(); go(); return true; }
    var i = plan.findIndex(function (m, i) { return m !== (path[i] || null); }); if (i < 0) go(); else if (plan[i]) unload(i); else if (plan.indexOf(path[i]) >= 0) unload(plan.indexOf(path[i])); else load(path[i], i); return true;
  };
  newOrder();
}
var TEACH = {
  mag: 'Only the iron is magnetic. The magnet uses that difference.', fil: 'The solid on the paper is the <b>residue</b>. The liquid that runs through is the <b>filtrate</b>.', eva: 'The water leaves as vapour. The salt cannot, so it stays in the dish.', sie: 'The holes stop the {gravel} and let the {sand} through. A sieve sorts by size.', dis: 'The water boils, then the condenser cools the vapour. The pure water is the <b>distillate</b>.', fun: 'Oil and water do not mix. The denser water sinks, so it runs out first.',
  two: 'Filter first, while the salt is dissolved. Then remove the water.', two2: 'One property for each step: magnetic, then size.', iss: 'Magnetic: iron. Soluble: {salt}. Neither: {sand}, so the filter paper holds it.', sea: 'Filter out the {mud}, then distil. The water is caught and the salt stays in the flask.', ss: 'Water dissolves the {salt} but not the {sand}. That difference lets the filter work.', gcs: 'Sieve for the {gravel}, filter for the {chalk}, and gentle crystallising saves the sugar.',
  eth: 'Ethanol boils at 78 °C and water at 100 °C. The tall column lets ethanol over first.', oil: 'The funnel runs off the watery layer. Then the water leaves and the {salt} stays.', cof: 'The flavour and colour are dissolved, so they pass the filter. Only distilling leaves them behind.', ink: 'Each dye travels a different distance up the paper. Match the heights to name them.', five: 'Four substances, one property at a time: magnetic, size, soluble. The residue is {chalk}.', cu: 'Gentle warming and slow cooling keep the water inside the blue crystals.', osw: 'Layers first, then the insoluble {mud}, then boiling points. Nothing went to waste.', sew: 'Filter for the {sand}. Then boiling points split the ethanol and the water.', pew: 'The lowest boiling point comes over first: 56 °C, then 78 °C. Water stays in the flask.', nss: 'Magnet for the nails. Then water dissolves the sugar and leaves the {sand}.', rf: 'R<sub>f</sub> is the spot distance divided by the front distance. It is never more than 1.'
};

document.head.appendChild(L.h('style', '', '.ss-gear{animation:ssG 26s linear infinite}.ss-gear.rev{animation-direction:reverse}@keyframes ssG{to{transform:rotate(360deg)}}.ss-puffs i{position:absolute;left:-14px;top:0;width:26px;height:26px;border:3px solid #1F2A2E;border-radius:50%;background:#fff;animation:ssP 2.4s infinite}.ss-puffs i:nth-child(2){animation-delay:.8s}.ss-puffs i:nth-child(3){animation-delay:1.6s}@keyframes ssP{from{transform:scale(.3);opacity:1}to{transform:translate(-70px,-44px) scale(1.5);opacity:0}}' +
  '.ss-train{display:flex;justify-content:flex-end;align-items:flex-end;gap:12px;padding:0 14px}.ss-car::after{content:"";position:absolute;left:100%;bottom:5px;width:20px;height:7px;background:#1F2A2E}.ss-car{position:relative;display:flex;align-items:center;justify-content:center;gap:8px;width:170px;height:92px;margin-bottom:12px;padding:4px 8px 10px;border:4px solid #1F2A2E;border-radius:14px 14px 8px 8px;background:#FFF9EA;cursor:pointer}.ss-car>b{position:absolute;left:-4px;top:-4px;display:grid;place-items:center;width:28px;height:28px;border:3px solid #1F2A2E;border-radius:9px;background:#FBD34D;font-size:18px}.ss-car svg{width:52px;height:52px;flex:none}.ss-car span{font-size:18px;font-weight:700;line-height:1.1}.ss-car .e{padding:10px 14px;border:2.5px dashed #8C7A5E;border-radius:10px;color:#6B5B48;font-size:17px}.ss-car i{position:absolute;bottom:-16px;left:18px;width:24px;height:24px;border:4px solid #1F2A2E;border-radius:50%;background:#E5B54C}.ss-car i+i{left:auto;right:18px}.ss-car.full{background:#CFE9F7}.ss-car.on{background:#FBE27D;box-shadow:0 0 0 5px #fff}' +
  '.ss-loco{position:relative;width:180px;height:108px;padding:0;border:0;background:none;cursor:pointer}.ss-loco svg{width:100%;height:100%;overflow:visible}.ss-loco span{position:absolute;left:83px;top:41px;width:48px;height:37px;display:grid;place-items:center;border:3px solid #1F2A2E;border-radius:10px;background:#fff;font:700 22px/1 Fraunces,serif}.ss-loco.go span{background:#7CC790;animation:llgBob .9s infinite;box-shadow:0 0 0 5px #FBE27D}' +
  '.ss-card,.ss-shelf,.ss-bench{border:3px solid #1F2A2E;border-radius:20px;background:#FFFDF6}.ss-bench{padding:5px 3px;background:linear-gradient(#EAF6F4 0 84%,#E0B98C 84%)}.ss-bench>svg{display:block;width:100%;height:100%}.ss-bench text{font-family:"Atkinson Hyperlegible",sans-serif}.ss-ruler{cursor:ns-resize}' +
  '.ss-card{padding:8px 11px;overflow:hidden}.ss-cust{display:flex;align-items:center;gap:8px}.ss-cust svg{flex:none;width:58px;height:auto}.ss-cust p{font-size:18px;line-height:1.15;font-weight:600}.ss-mix>b{display:block;margin:8px 0 5px;font-size:18px;line-height:1.1}.ss-mix p{display:flex;align-items:center;gap:8px;margin-top:4px;padding:3px 7px;border:2px solid transparent;border-radius:12px;font-size:18px;font-weight:700;line-height:1.08}.ss-mix .w{border-color:#1F2A2E;background:#BFE6C9}.ss-mix em{margin-left:auto;padding:1px 8px;border-radius:99px;background:#22693C;color:#fff;font-size:15px;font-style:normal;line-height:1.25;text-align:center;white-space:nowrap}.ss-mix i{flex:none;width:19px;height:19px;border:2.5px solid #1F2A2E;border-radius:50%}.ss-mix small{display:block;font-size:15.5px;font-weight:400}' +
  '.ss-shelf{display:flex;flex-wrap:wrap;align-content:flex-start;gap:4px 5px;padding:8px;background:#E9CDA6}.ss-shelf h3{flex:1 0 100%;font-size:19px!important;line-height:1.1}.ss-jar{flex:0 0 calc(33.3% - 4px);padding:2px;border-radius:12px;text-align:center;animation:ssJ .35s}@keyframes ssJ{from{transform:translateY(-16px);opacity:0}}.ss-jar svg{display:block;width:66px;height:70px;margin:auto}.ss-jar b{display:block;font-size:16px;line-height:1.05}.ss-jar small{display:block;font-size:15px;line-height:1.1}.ss-jar.ok{background:#CFF0D8}.ss-jar.no{flex-basis:calc(50% - 4px);background:#F9C4B4}' +
  '.ss-tray{display:flex;align-items:stretch;justify-content:center;gap:10px}.ss-m{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;flex:0 1 138px;padding:5px;border:3px solid #1F2A2E;border-radius:18px;background:#FFFDF6;box-shadow:0 5px 0 #1F2A2E;cursor:pointer;touch-action:none}.ss-m:hover{background:#FFF3C9}.ss-m:disabled{color:#55625D;background:#B9D0C8;box-shadow:none}.ss-m:disabled svg{opacity:.45}.ss-m svg{width:50px;height:50px}.ss-m span{font-size:18px;font-weight:700;line-height:1.05}.llg .ss-tray .llg-key--main{color:#fff}.ss-tray.off{pointer-events:none}.ss-tray.off .ss-m{color:#6A726E;background:#DCE6E0}.ss-heat,.ss-dyes{align-items:center;padding:8px 18px;border:3px solid #1F2A2E;border-radius:20px;background:#FFFDF6}.ss-heat p,.ss-dyes p{flex:0 0 250px;font-size:20px;line-height:1.2}.ss-dyes p{font-weight:700}.ss-dyes .llg-key{flex-direction:column;gap:0;min-width:104px}.ss-dyes small{font-weight:400;font-size:18px}.ss-dial{position:relative;flex:1;margin:0 34px;padding:34px 0 0;cursor:pointer}.ss-tr{height:18px;border:3px solid #1F2A2E;border-radius:12px;background:linear-gradient(90deg,#A6CBEE,#FBE27D,#EE7F6E)}.ss-kn{position:absolute;top:0;transform:translateX(-50%);padding:2px 10px;border:3px solid #1F2A2E;border-radius:10px;background:#fff;font-size:20px;white-space:nowrap}.ss-tk{display:flex;justify-content:space-between;margin:2px -14px 0;font-size:17px;font-weight:700}' +
  '@container (max-width:640px){.ss-train{gap:5px;padding:0 4px}.ss-car{flex:0 1 92px;min-width:0;flex-direction:column;gap:0;height:66px;margin-bottom:8px;padding:2px 2px 6px;border-width:3px}.ss-car>b{width:20px;height:20px;border-width:2px;font-size:14px}.ss-car svg{width:27px;height:27px}.ss-car span{font-size:12.5px;line-height:1}.ss-car .e{padding:4px;border-width:2px;font-size:13px}.ss-car i{bottom:-10px;left:9px;width:14px;height:14px;border-width:3px}.ss-car i+i{right:9px}.ss-loco{flex:none;width:98px;height:64px}.ss-loco span{left:38px;top:20px;width:36px;height:28px;font-size:17px}.ss-puffs{transform:scale(.6)}' +
  '.ss-card{padding:3px 8px;border-radius:15px}.ss-cust{justify-content:center}.ss-cust svg{display:none}.ss-cust p{font-size:15px;line-height:1.15;white-space:nowrap}.ss-mix>b{display:none}.ss-mix p{font-size:15px;margin:1px 0 0;padding:0 6px;gap:5px;line-height:1.02;border-width:1.5px;border-radius:7px;white-space:nowrap}.ss-mix i{width:11px;height:11px;border-width:2px}.ss-mix small{display:inline;font-size:15px;margin-left:6px}.ss-mix em{padding:0 7px;font-size:13px;line-height:1.05}.n4{padding-top:1px}.n4 .ss-cust p{line-height:1.05}.n4 .ss-mix p{margin:0;line-height:1}' +
  '.ss-shelf{flex-wrap:nowrap;justify-content:center;padding:3px;border-radius:15px}.ss-shelf h3{display:none}.ss-jar{flex:0 1 84px;min-width:0}.ss-jar svg{width:42px;height:43px}.ss-jar b{font-size:14px}.ss-jar small{display:none}.ss-tray{display:grid;grid-template-columns:repeat(4,1fr);grid-auto-rows:67px;gap:8px 6px}.ss-m{border-radius:13px;padding:2px;box-shadow:0 3px 0 #1F2A2E}.ss-m svg{width:32px;height:32px}.ss-m span{font-size:14.5px;line-height:1}.ss-heat{display:block;padding:6px 14px}.ss-heat p{font-size:16px}.ss-dial{margin:0 18px;padding-top:30px}.ss-kn{font-size:16px}.ss-tr{height:15px}.ss-tk{font-size:14px;line-height:1}.ss-heat .llg-key{position:absolute;right:10px;bottom:5px;min-height:44px;padding:2px 18px;font-size:18px!important}.ss-dial{margin-right:108px}.ss-dyes{grid-template-columns:repeat(3,1fr);grid-auto-rows:auto;gap:5px;padding:5px 8px}.ss-dyes p{grid-column:1/4;font-size:16px;line-height:1.05}.ss-dyes .llg-key{min-width:0;min-height:46px;padding:0 6px;font-size:17px!important;line-height:1}.ss-dyes small{font-size:15px}}'));

L.game({
  id: 'separation-station', name: 'Separation Station', topic: 'Separating mixtures', grades: '6 to 8', time: '10 min', tone: 'orange',
  goal: 'A mixture arrives. Load the train with the right methods, in the right order, and fill clean jars.',
  how: ['Read what to keep and what is in the mixture.', 'Load a method on each carriage.', 'Press GO and watch. Fix the train if a jar is not pure.'],
  levels: {bronze: 'One or two steps', silver: 'Up to four steps', gold: 'Purity, boiling points, Rf'}, keys: 'Enter starts the train. Arrows move a slider or the ruler.',
  sky: 'linear-gradient(#FBC9A0 18%,#5FA39A 18%)', cover: function () {
    return '<svg viewBox="0 0 500 460" preserveAspectRatio="xMidYMid slice"><rect width="500" height="460" fill="#FBC9A0"/><g' + st(5) + '><circle cx="380" cy="96" r="52" fill="#FBE27D"/><path d="M-10 230q70-90 150-40t150-50 220 60v90H-10z" fill="#E79A8B"/><path d="M-10 286h520v190H-10z" fill="#5FA39A"/></g>' + gear(70, 404, 60, '#E5B54C') + gear(438, 410, 46, '#E08E5B', 1) + '<path d="M-10 282h520v24H-10z" fill="#B87645"' + st(5) + '/><g transform="translate(262 146) scale(1.22)">' + LOCO.replace(/<svg[^>]*>|<\/svg>/g, '') + '</g><g fill="#fff"' + st(4) + '><circle cx="428" cy="126" r="16"/><circle cx="402" cy="92" r="23"/><circle cx="356" cy="60" r="30"/></g><g' + st(5) + '><path d="M20 176h222v84H20z" fill="#FFF9EA"/><circle cx="62" cy="268" r="17" fill="#E5B54C"/><circle cx="200" cy="268" r="17" fill="#E5B54C"/><path d="M242 250h26"/></g><g transform="translate(6 40) scale(.66)">' + DRAW.filter(1, {sand: 40, salt: 20, water: 200}, apply('filter', {sand: 40, salt: 20, water: 200})).replace(/<rect[\s\S]*$/, '').replace(/<path d="M[^"]*" stroke="#1F2A2E" stroke-width="2.4"\/><circle[^>]*r="4"[^>]*>$/, '') + '</g>' + [0, 1, 2].map(function (i) { return '<g transform="translate(' + (142 + i * 78) + ' 330) scale(.94)">' + jar([{iron: 30}, {sand: 40}, {salt: 25}][i], 1).replace(/<svg[^>]*>|<\/svg>/g, '') + '</g>'; }).join('') + '</svg>';
  }, start: start, _t: {now: null, vary: vary, DRAW: DRAW, apply: apply, ORD: ORD, SEQ: SEQ, step: step, next: next, solve: solve, missing: missing}
});
})();
