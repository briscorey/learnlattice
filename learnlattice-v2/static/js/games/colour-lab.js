/* Colour Lab: ratio. Half of each thing is painted already; the player mixes scoops and paints the other half, so the seam shows whether
   the ratio is right. The shade is worked out from the share of each paint (Kubelka-Munk mixing, one strength per paint), so 2 : 3 and
   4 : 6 are the same colour and 3 : 4 is not. Every paint also has its own shape, so colour is never the only information. */
(function () {
'use strict';
var L = window.LLG, M = L.MINUS, frac = L.frac, ROUNDS = 8;
var PAINT = {
  blue: {c: [28, 98, 210], s: .2, n: 'blue', d: 'M12 2a10 10 0 1 1 0 20 10 10 0 1 1 0-20z'}, yellow: {c: [255, 214, 20], s: 1, n: 'yellow', d: 'M3 3h18v18H3z'}, red: {c: [222, 44, 52], s: .12, n: 'red', d: 'M12 2l11 19H1z'},
  white: {c: [250, 250, 246], s: 1, n: 'white', d: 'M12 0l12 12-12 12L0 12z'}, pink: {c: [226, 38, 140], s: .15, n: 'pink', d: 'M6 2h12l6 10-6 10H6L0 12z'}
};
var PAIRS = [['blue', 'yellow'], ['red', 'yellow'], ['blue', 'white'], ['pink', 'white'], ['red', 'white'], ['pink', 'yellow']], TRIOS = [['blue', 'yellow', 'white'], ['red', 'yellow', 'white'], ['pink', 'yellow', 'white']];

/* ── the colour of a mix: absorption and scattering of each paint, added by share ── */
function lin(v) { v /= 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }
function srgb(v) { return 255 * (v <= .0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - .055); }
function mix(p, x) {
  var w = 0, k = [0, 0, 0]; p.forEach((id, i) => { var q = PAINT[id], z = x[i] * q.s; w += z; q.c.forEach((v, j) => { var R = Math.max(.004, Math.min(.985, lin(v))); k[j] += z * (1 - R) * (1 - R) / (2 * R); }); });
  return w ? k.map(v => srgb(1 + v / w - Math.sqrt(v * v / w / w + 2 * v / w))) : [255, 255, 255];
}
function css(c) { return `rgb(${c.map(Math.round)})`; }
function sum(a) { return a.reduce((s, v) => s + v, 0); }
function gcd(a) { return a.reduce((s, v) => L.gcd(s, v)); }
function same(x, a) { return sum(x) > 0 && x.every((v, i) => v * sum(a) === a[i] * sum(x)); }
function shape(id, z, x, y) { return `<svg class="cl-sh" viewBox="-1 -1 26 26"${z ? ` width="${z}" height="${z}"` : ''}${x != null ? ` x="${x}" y="${y}"` : ''}><path d="${PAINT[id].d}" fill="${css(PAINT[id].c)}" stroke="#1F2A2E" stroke-width="2" stroke-linejoin="round"/></svg>`; }
function ratio(a) { return a.join(' : '); }
function list(a) { return a.length < 2 ? a[0] : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
function count(p, x) { return list(p.map((id, i) => `${x[i]} ${id}`).filter(t => t[0] !== '0')); }

/* ── rounds ── */
var SMALL = [[2, 3], [3, 2], [1, 3], [3, 1], [1, 2], [3, 4], [2, 5], [4, 3], [1, 4], [5, 2]], MID = [[3, 4], [2, 5], [3, 5], [5, 3], [4, 5], [5, 2], [4, 3], [3, 7], [1, 4], [5, 4]], THREE = [[1, 2, 3], [2, 3, 1], [3, 2, 1], [2, 1, 2], [1, 3, 2], [3, 1, 4], [2, 5, 1], [2, 3, 4]];
var make = {
  any: r => ({a: r.pick(SMALL.slice(0, 5)), k: 'any'}),
  total: (r, big) => { var a = r.pick(big ? MID : SMALL), k = r.int(2, big ? 6 : 4), t = sum(a) * k; return t > (big ? 42 : 24) || k < 3 && big ? make.total(r, big) : {a, k: 'total', T: t}; },
  few: r => { var a = r.pick(SMALL), k = r.pick([2, 3, 4, 5, 6]); return Math.max(...a) * k > 24 ? make.few(r) : {a, k: 'few', show: a.map(v => v * k), f: k}; },
  lock: (r, big) => { var a = r.pick(big ? MID : SMALL), k = r.int(2, big ? 5 : 4), i = r.int(0, 1); return Math.max(...a) * k > 25 ? make.lock(r, big) : {a, k: 'lock', i, v: a[i] * k}; },
  diff: r => { var a = r.pick(MID), k = r.int(2, 5), i = a[0] > a[1] ? 0 : 1, d = a[i] - a[1 - i]; return Math.max(...a) * k > 25 || d * k < 3 ? make.diff(r) : {a, k: 'diff', i, D: d * k}; },
  three: r => { var a = r.pick(THREE), k = r.int(2, 4); return {a, k: 'total', T: sum(a) * k, trio: 1}; },
  threeL: r => { var a = r.pick(THREE), k = r.int(2, 4), i = r.int(0, 2); return a[i] === 1 && k < 3 ? make.threeL(r) : {a, k: 'lock', i, v: a[i] * k, trio: 1}; },
  frac: r => { var d = r.pick([5, 6, 7, 8, 9, 10]), n; do { n = r.int(1, d - 1); } while (L.gcd(n, d) > 1 || n * 2 === d); return {a: [n, d - n], k: 'frac', T: d * r.int(2, d > 7 ? 3 : 4)}; },
  pots: r => { // two old pots go in first, then add scoops
    var A = r.pick(SMALL), B = r.pick(SMALL), m = r.int(1, 2), n = r.int(1, 2), base = [A[0] * m + B[0] * n, A[1] * m + B[1] * n], a = r.pick([[1, 1], [2, 1], [1, 2], [2, 3], [3, 2], [3, 1], [1, 3]]), k = Math.ceil(Math.max(base[0] / a[0], base[1] / a[1])), x = [a[0] * k - base[0], a[1] * k - base[1]];
    return ratio(A) === ratio(B) || sum(x) < 2 || sum(x) > 9 || sum(base) > 20 || same(base, a) ? make.pots(r) : {a, k: 'pots', pots: [[A, m], [B, n]], base, sol: x};
  },
  line: r => {
    var q = []; while (q.length < 3) { var a = [r.int(1, 6), r.int(1, 7)]; if (L.gcd(a[0], a[1]) === 1 && a[0] !== a[1] && q.every(b => Math.abs(b[0] / sum(b) - a[0] / sum(a)) > .035)) q.push(a); }
    return q.some((a, i) => q.some((b, j) => i < j && a[1] - a[0] === b[1] - b[0])) ? order(r, {t: 'line', pots: q}, a => a[0] / sum(a)) : make.line(r);
  },
  value: r => {
    var u = r.sample([1.5, 2, 2.5, 3, 3.5, 4], 3), q = r.sample([2, 4, 6, 8, 10], 3).map((l, i) => [l, l * u[i]]), low = q.slice().sort((a, b) => a[1] - b[1])[0], best = q.slice().sort((a, b) => a[1] / a[0] - b[1] / b[0])[0];
    return low === best ? make.value(r) : order(r, {t: 'line', value: 1, pots: q}, a => a[1] / a[0]);
  }
};
function order(r, o, f) { o.f = f; o.sorted = o.pots.slice().sort((a, b) => f(a) - f(b)); do { o.pots = r.shuffle(o.pots); } while (o.pots.every((x, i) => x === o.sorted[i])); return o; }
var PLAN = {
  bronze: [['any'], ['total'], ['few'], ['lock'], ['total'], ['few'], ['lock'], ['total']],
  silver: [['total', 1], ['line'], ['lock', 1], ['diff'], ['total', 1], ['line'], ['diff'], ['lock', 1]],
  gold: [['three'], ['frac'], ['value'], ['pots'], ['threeL'], ['frac'], ['value'], ['pots']]
};

/* ── things to paint, in a 240 by 240 box: [paint area, behind, in front] ── */
var ITEM = {
  balloon: ['M120 8c58 0 92 40 92 86 0 44-42 72-66 96H94c-24-24-66-52-66-96C28 48 62 8 120 8z', '', '<path d="M98 190l6 20M142 190l-6 20M94 190h52"/><path d="M96 208h48v24q0 6-6 6h-36q-6 0-6-6z" fill="#D9A56B"/>'],
  boat: ['M18 146h204q-10 64-60 64H78q-50 0-60-64z', '<path d="M118 18v130" stroke-width="7"/><path d="M128 26q70 46 74 104h-74zM108 46q-52 38-62 84h62z" fill="#FFFDF4"/>', '<path d="M-6 208q21-14 42 0t42 0 42 0 42 0 42 0 42 0v30H-6z" fill="#A6CBEE"/>'],
  house: ['M34 106h172v128H34z', '', '<path d="M12 112L120 20l108 92z" fill="#F4935A"/><path d="M54 234v-60q0-18 20-18t20 18v60z" fill="#7A5BC4"/><path d="M146 140h40v38h-40zM166 140v38M146 159h40" fill="#D9EEFB"/>'],
  rocket: ['M120 6q52 48 52 122v62H68v-62Q68 54 120 6z', '<path d="M90 188h60l-30 50z" fill="#F7CB45"/><path d="M70 138l-38 40v42l38-28zM170 138l38 40v42l-38-28z" fill="#F277A6"/>', '<circle cx="120" cy="84" r="19" fill="#D9EEFB"/>'],
  umbrella: ['M12 124Q18 20 120 20t108 104q-18-18-36 0-18-18-36 0-18-18-36 0-18-18-36 0-18-18-36 0-18-18-36 0z', '<path d="M120 100v104q0 20 18 20t18-18" stroke-width="9"/>', '<path d="M120 20V8M120 20q-36 34-36 104M120 20q36 34 36 104"/>'],
  car: ['M12 184v-38q2-22 28-24l20-4 26-44q8-12 24-12h38q16 0 24 12l24 42q30 4 32 32v36z', '', '<path d="M82 116l18-32q4-6 10-6h4v38zM128 78h20q8 0 12 8l14 30h-46z" fill="#D9EEFB"/><g fill="#53606B"><circle cx="64" cy="186" r="26"/><circle cx="178" cy="186" r="26"/></g><g fill="#FFFDF4"><circle cx="64" cy="186" r="9"/><circle cx="178" cy="186" r="9"/></g>'],
  snail: ['M120 30a80 80 0 1 1 0 160 80 80 0 1 1 0-160z', '<path d="M18 226q-4-34 34-36l120-4q18-2 20-30l4-50q2-18 20-18t18 20l-4 62q-4 56-50 56z" fill="#FBE27D"/><path d="M206 90l-6-26M224 90l8-24"/>', '<path d="M120 112q14-2 14 12t-20 14q-26-2-26-30t36-32q46 2 46 48t-50 52" stroke-width="5"/><circle cx="216" cy="106" r="3.5" fill="#1F2A2E"/>'],
  mug: ['M46 62h136v118q0 34-34 34H80q-34 0-34-34z', '<path d="M182 86h18q28 0 28 34t-28 36h-18" stroke-width="13"/><path d="M182 86h18q28 0 28 34t-28 36h-18" stroke="#FFFDF4" stroke-width="5"/>', '<path d="M90 44q-12-12 0-22t0-20M132 44q-12-12 0-22t0-20" stroke="#fff" stroke-width="7"/>']
};

function start(g) {
  var W = g.W, wide = g.wide, floor = wide ? 470 : 270, n = 0, bad = [], seen = {}, flags = [], T = 0, dirty = true, busy = false, slips = 0, r, x = [], cur = null, goalC = null, tried = 0, roll = null, drops = [], streak = [], lens = 0, compare = false, sel = -1, lids = 1, ks = [], pots = [],
    items = g.rng.shuffle(Object.keys(ITEM)), who = null, tub = wide ? {x: 574, t: 218, b: 466, w: 130, v: 100} : {x: 300, t: 132, b: 268, w: 98, v: 80};
  g.svg(scene(W, wide, floor));
  var fl = g.svg(''), sv = g.svg('', 'cl-live'), cust = g.div('cl-who', '', wide ? 14 : 2, wide ? 330 : 6, wide ? 140 : 84), tk = g.div('cl-tk', '', wide ? 24 : 90, wide ? 16 : 6, wide ? 380 : 324, wide ? 132 : 80),
    bd = g.div('cl-bd', '', wide ? 744 : 8, wide ? 20 : 280, wide ? 436 : 404, wide ? 446 : 170), mid = g.div('cl-mid', '', 0, 0), ctl = g.div('cl-ctl', '', wide ? 20 : 6, wide ? 494 : 455, wide ? 1160 : 408, wide ? 100 : 178);

  /* ── drawing: the tub, the thing to paint, flying scoops ── */
  function all() { return r.base ? x.map((v, i) => v + r.base[i]) : x; }
  function draw() {
    if (r.t === 'line') { sv.innerHTML = pots.map(pot).join(''); return; }
    var X = all(), tot = sum(X) - drops.length, cap = r.T ? r.T * 1.12 : r.k === 'few' ? 30 : Math.max(36, 1.12 * sum(r.a) * (r.v / r.a[r.i] || r.D / Math.abs(r.a[0] - r.a[1]) || 1)), h = tub.b - tub.t, lv = Math.max(0, Math.min(1.02, tot / cap)) * (h - 12), y = tub.b - lv, half = tub.v + (tub.w - tub.v) * lv / h, s = '', i, c = cur && css(cur), dk = cur && css(cur.map(v => v * .8)), ry = wide ? 17 : 11;
    /* the tub is clear, so the level can be read */
    s += `<ellipse cx="${tub.x}" cy="${tub.b + 4}" rx="${tub.v + 20}" ry="${ry * .8}" fill="#1F2A2E" opacity=".16"/><path d="M${tub.x - tub.w} ${tub.t}L${tub.x - tub.v} ${tub.b}a${tub.v} ${ry} 0 0 0 ${2 * tub.v} 0L${tub.x + tub.w} ${tub.t}z" fill="#F4FAFD"/>`;
    if (tot > 0) {
      s += `<path d="M${tub.x - half} ${y}L${tub.x - tub.v} ${tub.b}a${tub.v} ${ry} 0 0 0 ${2 * tub.v} 0L${tub.x + half} ${y}z" fill="${c}"/><ellipse cx="${tub.x}" cy="${y}" rx="${half}" ry="${ry}" fill="${c}" class="clk"/>`;
      for (i = 0; i < 3; i++) s += `<ellipse cx="${tub.x + Math.sin(T * 1.6 + i) * 9}" cy="${y}" rx="${half * (.78 - i * .24)}" ry="${ry * (.74 - i * .22)}" fill="none" stroke="${i % 2 ? '#fff' : dk}" stroke-width="3" opacity=".5" stroke-dasharray="${half * .9} ${half * .6}" stroke-dashoffset="${-T * 60 * (i + 1)}"/>`;
      streak.forEach(q => { s += `<path d="M${tub.x - half * .7} ${y + 12 + q.y * lv * .6}q${half * .4} ${26 * Math.sin(T * 4)} ${half * .7} 6t${half * .7} -4" fill="none" stroke="${q.c}" stroke-width="${10 * q.k}" stroke-linecap="round" opacity="${q.k}"/>`; });
    }
    if (r.T) { var ty = tub.b - (h - 12) / 1.12, tw = tub.v + (tub.w - tub.v) * (h - 12) / 1.12 / h; s += `<path d="M${tub.x - tw} ${ty}h${2 * tw}" stroke="#C2185B" stroke-width="4" stroke-dasharray="12 7"/><g class="clk"><rect x="${tub.x - 27}" y="${ty - 18}" width="54" height="35" rx="10" fill="#fff"/></g><text x="${tub.x}" y="${ty + 8}" font-size="24" font-weight="700" text-anchor="middle" fill="#1F2A2E">${r.T}</text>`; }
    s += `<path d="M${tub.x - tub.w - 7} ${tub.t}h${2 * tub.w + 14}M${tub.x - tub.w} ${tub.t}L${tub.x - tub.v} ${tub.b}a${tub.v} ${ry} 0 0 0 ${2 * tub.v} 0L${tub.x + tub.w} ${tub.t}" class="clK" fill="none"/><path d="M${tub.x - tub.w + 20} ${tub.t + 22}L${tub.x - tub.v + 16} ${tub.b - 24}" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".6"/>`;
    s += thing(); drops.forEach(d => { var k = Math.max(0, d.k), px = d.x + (tub.x + d.o - d.x) * k, py = d.y + (y - d.y) * k - Math.sin(k * Math.PI) * (wide ? 130 : 90); if (d.k > 0) s += shape(d.id, wide ? 38 : 28, px - 18, py - 18); }); sv.innerHTML = s;
  }
  function thing() { // left half: painted before. right half: yours
    var it = ITEM[r.item], z = wide ? 1.14 : .62, ox = wide ? 152 : 8, oy = wide ? 194 : 121, k = roll ? roll.k : 0, a = css(goalC), b = roll && css(roll.c), s = `<g transform="translate(${ox} ${oy}) scale(${z})" class="clK" fill="none"><clipPath id="clc"><path d="${it[0]}"/></clipPath>${it[1]}<g clip-path="url(#clc)" stroke="none"><rect width="240" height="240" fill="#FFFDF4"/><rect x="-9" width="129" height="240" fill="${a}"/>`;
    if (k < 1) s += `<path d="M120 ${10 + k * 230}h130M120 ${50 + k * 230}h130M120 ${90 + k * 230}h130M120 ${130 + k * 230}h130M120 ${170 + k * 230}h130M120 ${210 + k * 230}h130" stroke="#D8CDB6" stroke-width="3" stroke-dasharray="10 12"/>`;
    if (k) s += `<rect x="120" width="130" height="${240 * k}" fill="${b}"/>`; if (k < 1) s += '<path d="M120 0v240" stroke="#1F2A2E" stroke-width="2.5" stroke-dasharray="7 7"/>';
    s += `</g><path d="${it[0]}"/>${it[2]}`; if (roll && k < 1) s += `<g stroke-width="4"><path d="M186 ${240 * k}v34h34v44" /><rect x="126" y="${240 * k - 16}" width="112" height="32" rx="9" fill="${b}"/><rect x="212" y="${240 * k + 70}" width="16" height="52" rx="7" fill="#F4935A"/></g>`; s += '</g>';
    if (lens) { // the seam under a glass, the difference made stronger, and the label says by how much
      var A = goalC, B = roll.c, m = A.map((v, i) => (v + B[i]) / 2), f = Math.max(1, Math.min(50, Math.round(70 / Math.max(.1, ...A.map((v, i) => Math.abs(v - B[i])))))), up = q => css(q.map((v, i) => Math.max(0, Math.min(255, m[i] + (v - m[i]) * f)))), cx = ox + 120 * z, cy = oy + 118 * z, R = (wide ? 62 : 40) * lens; s += `<g class="clK"><path d="M${cx + R * .7} ${cy + R * .7}l${R * .6} ${R * .6}" stroke-width="13" stroke-linecap="round" style="stroke-width:13"/><path d="M${cx} ${cy - R}a${R} ${R} 0 0 0 0 ${2 * R}z" fill="${up(A)}"/><path d="M${cx} ${cy - R}a${R} ${R} 0 0 1 0 ${2 * R}z" fill="${up(B)}"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="none" style="stroke-width:6"/></g>`;
      if (lens === 1) s += `<g class="clk"><rect x="${cx - (wide ? 74 : 60)}" y="${cy - R - (wide ? 38 : 28)}" width="${wide ? 148 : 120}" height="${wide ? 31 : 25}" rx="9" fill="#fff"/></g><text x="${cx}" y="${cy - R - (wide ? 16 : 10)}" font-size="${wide ? 19 : 15}" font-weight="700" text-anchor="middle" fill="#1F2A2E">${f > 1 ? 'difference × ' + f : 'close up'}</text>`; }
    return s;
  }
  function pot(p, i) { // a closed pot for the ordering rounds
    var w = wide ? 92 : 50, h = wide ? 116 : 96, b = wide ? 464 : 446, y = b - h - (p.up || 0), k = lids, c = css(p.c), s = `<path d="M${p.x - w} ${y}l12 ${h}h${2 * w - 24}l12-${h}z" fill="${['#CDB6F1', '#A6CBEE', '#F5B8D3'][p.i]}" class="clK"/><ellipse cx="${p.x}" cy="${y}" rx="${w}" ry="${w * .2}" fill="${c}" class="clK"/>`;
    if (k < 1) s += `<path d="M${p.x - w * .5} ${y + 2}v${h * .5 * (1 - k)}q8 12 16 0V${y + 4}z" fill="${c}" class="clk"/>`;
    s += `<g transform="translate(${p.x + (1 - k) * w * .2} ${y - (1 - k) * (wide ? 9 : 14)}) rotate(${-(1 - k) * 16})"><path d="M${-w - 5}-6v12a${w + 5} ${w * .22} 0 0 0 ${2 * w + 10} 0v-12z" fill="#D9A56B" class="clK"/><ellipse cy="-6" rx="${w + 5}" ry="${w * .22}" fill="#EAC797" class="clK"/><ellipse cy="-12" rx="${w * .2}" ry="${w * .08}" fill="#F4935A" class="clk"/></g><circle cx="${p.x}" cy="${y + h * .62}" r="${wide ? 27 : 19}" fill="#FFFDF4" class="${p.sel ? 'clK' : 'clk'}"/><text x="${p.x}" y="${y + h * .62 + (wide ? 10 : 7)}" font-size="${wide ? 29 : 20}" font-weight="700" text-anchor="middle" fill="#1F2A2E">${'ABC'[p.i]}</text>`;
    if (r.value && !k && wide) s += `<g class="clk"><rect x="${p.x + 34}" y="${y + 20}" width="92" height="58" rx="9" fill="#FBE27D"/></g><text x="${p.x + 80}" y="${y + 44}" font-weight="700" text-anchor="middle" fill="#1F2A2E" font-size="21">${r.f(p.a)}<tspan x="${p.x + 80}" dy="22" font-size="19">for 1 litre</tspan></text>`;
    return p.sel ? `<g><ellipse cx="${p.x}" cy="${b + 4}" rx="${w + 10}" ry="13" fill="#FBE27D" class="clk"/>${s}</g>` : s;
  }

  /* ── the board: scoops you can count, in parts or in tens ── */
  function board() {
    if (r.t === 'line') { bd.hidden = true; return; } bd.hidden = false;
    var parts = r.show || r.k === 'pots' ? false : r.k === 'frac' ? tried > 0 : n < 3 || tried > 0, m = r.p.length, w = (wide ? 412 : 384) - (wide ? 96 : 74), mh = wide ? (compare ? 292 : 400) / m : (compare ? 104 : 142) / m, h = '';
    if (r.pots) h += `<div class="cl-pots">${r.pots.map((q, i) => `<span><b>Pot ${'AB'[i]}</b> ${r.p.map((id, j) => shape(id) + q[0][j]).join(' : ')} <em>${sum(q[0]) * q[1]} scoops</em></span>`).join('')}</div>`;
    h += r.p.map((id, i) => {
      var v = x[i], c = shape(id), s = '', j, a = r.a[i], fit = m === 3 ? .72 : 1;
      if (parts) { var bw = Math.min(wide ? 92 : 62, w / Math.max(...r.a) - 5, mh - (wide ? 14 : 6)), most = Math.ceil(Math.max(...r.a.map((q, e) => x[e] / q))), col = Math.max(2, Math.ceil(Math.sqrt(most))), z = (bw - 10) / col; for (j = 0; j < a; j++) { var q = Math.floor(v / a) + (j < v % a ? 1 : 0); s += `<span class="cl-box" style="width:${bw}px;height:${bw}px;--z:${z}px">${c.repeat(q)}</span>`; } }
      else { var zz = Math.min(w / 10 - 1, (mh - 8) / Math.max(1, Math.ceil(v / 10)), wide ? 30 : 24); s = `<span class="cl-tens" style="--z:${zz}px;width:${zz * 10 + 1}px">${c.repeat(v)}</span>`; }
      return `<div class="cl-r" style="height:${r.pots ? mh * (wide ? .78 : compare ? .59 : .68) : mh}px"><b class="cl-n">${c}${v}</b><div class="cl-bx">${s}</div></div>`;
    }).join('');
    if (compare) { var X = all(); h += `<div class="cl-cmp">${[['Wanted', r.a], ['Yours', X]].map(q => `<b>${q[0]}</b><span>${q[1].map((v, i) => `<i style="flex:${v} 0 0;background:${css(PAINT[r.p[i]].c)}">${v ? shape(r.p[i]) : ''}</i>`).join('')}</span>`).join('')}</div>`; }
    bd.innerHTML = h;
  }
  function ticket() {
    var h, rt = a => `<div class="cl-rt">${r.p.map((id, i) => `<span>${shape(id)}<small>${id}</small><b>${a[i]}</b></span>`).join('<b class="c">:</b>')}</div>`, s;
    if (r.t === 'line') { h = `<b class="big">${r.value ? 'Best value first' : `From least to most ${r.p[0]}`}</b>`; s = r.value ? 'Fewest coins for 1 litre on the left.' : 'Put the pots in order.'; }
    else if (r.k === 'frac') { h = `<b class="big">${frac(r.a[0], sum(r.a))} ${shape(r.p[0])} ${r.p[0]}, the rest ${shape(r.p[1])} ${r.p[1]}</b>`; s = `<b>${r.T}</b> scoops in all`; }
    else { h = rt(r.show || r.a); s = {any: 'Match my shade. Any amount.', total: `The same shade. <b>${r.T}</b> scoops in all.`, few: 'Same shade, <b>fewest</b> scoops.', lock: `<b>${r.v} ${r.p[r.i]}</b> ${r.v === 1 ? 'is' : 'are'} in the tub. Add the rest.`, diff: `<b>${r.D} more</b> ${r.p[r.i]} than ${r.p[1 - r.i]}.`, pots: 'Pots A and B are in. Add the rest.'}[r.k]; }
    tk.innerHTML = `<div>${h}<p>${s}</p></div>`;
  }
  function controls() {
    if (r.t === 'line') { ctl.innerHTML = `<button type="button" class="llg-key llg-key--main cl-go" data-go>Open the lids</button>`; return; }
    ctl.className = 'cl-ctl p' + r.p.length; ctl.innerHTML = r.p.map((id, i) => { var off = r.k === 'lock' && r.i === i ? ' disabled' : ''; return `<div class="cl-p"><button type="button" class="llg-key cl-s" data-add="${i},-1" aria-label="Take 1 ${id} scoop back"${off}>${M}1</button><button type="button" class="cl-tin" data-add="${i},1" aria-label="Add 1 ${id} scoop"${off}><svg viewBox="0 0 120 84" class="cl-tsv"><g stroke="#1F2A2E" stroke-width="3.5" stroke-linejoin="round"><path d="M14 18v52q0 11 46 11t46-11V18z" fill="#E3E9EC"/><path d="M14 32h92v36q-46 13-92 0z" fill="${css(PAINT[id].c)}"/><ellipse cx="60" cy="18" rx="46" ry="12" fill="#F4FAFD"/><ellipse cx="60" cy="18" rx="36" ry="8" fill="${css(PAINT[id].c)}"/></g></svg><span>${off ? 'locked' : '+1'} ${shape(id)}</span></button><button type="button" class="llg-key cl-s" data-add="${i},5" aria-label="Add 5 ${id} scoops"${off}>+5</button></div>`; }).join('') + '<button type="button" class="llg-key llg-key--main cl-go" data-go>Paint it</button>';
  }
  function hint() {
    g.say(r.t === 'line' ? 'Tap two pots to swap them. Use × to make bigger batches.' : {any: 'Tap the tins until the mix matches the painted half.', total: `Mix ${r.T} scoops in the ratio ${ratio(r.a)}.`, few: 'Which number divides both? Mix the smallest batch.', lock: 'What must you add to keep the ratio?', diff: 'How many scoops in each part?', frac: `The fraction is out of all the scoops.`, pots: 'First find what is in the two pots.'}[r.k]);
  }

  /* ── a round ── */
  function next() {
    if (n >= ROUNDS) return g.end({line: `${ROUNDS - bad.length} of ${ROUNDS} jobs were right at the first try.`});
    var p = PLAN[g.level][n], i = 0, key; do { r = make[p[0]](g.rng, p[1]); key = JSON.stringify([r.k, r.a, r.T, r.v, r.D, r.sorted]); } while (seen[key] && ++i < 30); seen[key] = 1;
    var old = who && who.p; do { r.p = g.rng.pick(r.trio ? TRIOS : r.t === 'line' && !r.value ? PAIRS.slice(0, 3) : PAIRS); } while (old && r.p.join() === old.join()); r.item = items[n % items.length];
    who = {p: r.p, seed: 'k' + g.rng.int(1, 9999), tone: g.rng.pick(['teal', 'orange', 'pink', 'blue', 'green', 'purple'])}; slips = tried = 0; busy = compare = false; roll = null; lens = 0; drops = []; streak = []; goalC = r.a && mix(r.p, r.a); x = r.p.map((q, j) => r.k === 'lock' && j === r.i ? r.v : 0); cur = sum(all()) ? mix(r.p, all()) : null;
    if (r.t === 'line') { lids = 1; sel = -1; pots = r.pots.map((a, j) => ({a, i: j, k: 1, x: slot(j), c: r.value ? PAINT[r.p[0]].c : mix(r.p, a)})); }
    face('happy'); ticket(); controls(); board(); cards(); hint(); g.dots(n, ROUNDS, bad); dirty = true;
  }
  function slot(j) { return wide ? 330 + j * 290 : 76 + j * 134; }
  function face(m) { cust.innerHTML = L.creature(who.seed, {tone: who.tone, mood: m}); cust.classList.toggle('hop', m === 'glad'); }
  function cards() { // the ordering rounds: a card over each pot, a bigger batch keeps the ratio
    mid.innerHTML = r.t !== 'line' ? '' : pots.map((p, j) => { var a = p.a, k = p.k, x0 = p.x - (wide ? 134 : 65); return `<div class="cl-card" style="left:${x0}px;top:${wide ? 154 : 126}px;width:${wide ? 268 : 130}px"><div class="cl-cr${r.value ? ' v' : ''}">${r.value ? `<b>${a[0] * k}</b><small>litres</small><b>${a[1] * k}</b><small>coins</small>` : `${shape(r.p[0])}<b>${a[0] * k}</b><b>:</b><b>${a[1] * k}</b>${shape(r.p[1])}`}</div>${r.value ? '' : `<div class="cl-un" style="--z:${Math.min(wide ? 24 : 15, (wide ? 230 : 116) / Math.max(5, Math.ceil(sum(a) * k / 2)) - 1)}px">${a.map((v, e) => `<span>${shape(r.p[e]).repeat(v * k)}</span>`).join('')}</div>`}<div class="cl-st"><button type="button" class="llg-key" data-k="${j},-1" aria-label="Smaller batch">${M}</button><b>× ${k}</b><button type="button" class="llg-key" data-k="${j},1" aria-label="Bigger batch">+</button></div></div><button type="button" class="cl-hit" data-pot="${j}" aria-label="Pot ${'ABC'[p.i]}, place ${j + 1}" style="left:${x0 + (wide ? 34 : 8)}px;top:${wide ? 326 : 330}px;width:${wide ? 200 : 114}px;height:${wide ? 144 : 122}px"></button>`; }).join('');
  }

  /* ── the player's moves ── */
  function addTo(i, k) {
    if (busy || g.paused || r.t === 'line' || r.k === 'lock' && r.i === i) return; k = Math.max(-x[i], Math.min(40 - x[i], k)); if (!k) { g.sfx('bump'); return; }
    if (compare) { compare = false; roll = null; lens = 0; } x[i] += k; g.sfx(k > 0 ? 'pop' : 'down'); var id = r.p[i], m = r.p.length, bx = wide ? W / 2 + (i - m / 2) * (m > 2 ? 290 : 340) : (i + .5) * 408 / m;
    if (k > 0 && !g.still) for (var j = 0; j < k; j++) drops.push({id, x: bx, y: wide ? 520 : 470, k: -j * .16, o: (j % 3 - 1) * 26}); if (g.still) cur = sum(all()) ? mix(r.p, all()) : null; board(); dirty = true;
  }
  function go() {
    if (busy || g.paused) return; if (r.t === 'line') return open(); if (!sum(x) || r.k === 'lock' && sum(x) === r.v) { g.say('Add some scoops first: tap a tin.'); g.sfx('bump'); return; }
    busy = true; drops = []; cur = mix(r.p, all()); roll = {k: 0, c: cur}; g.sfx('whoosh');
    var off = g.loop(dt => { roll.k = Math.min(1, roll.k + dt * (g.still ? 9 : .95)); dirty = true; if (roll.k === 1) { off(); judge(); } });
  }
  function judge() {
    var X = all(), okR = same(X, r.a), ok = okR && (r.T ? sum(X) === r.T : r.k === 'few' ? sum(X) === sum(r.a) : r.k === 'diff' ? X[r.i] - X[1 - r.i] === r.D : true), why;
    compare = true; board();
    if (ok) {
      if (slips) bad.push(n); var k = sum(X) / sum(r.a), p = r.p, each = r.a.map((v, i) => `${v} × ${k} = ${v * k} ${p[i]}`).join(', '), q, a = count(p, x);
      if (r.k === 'any') { q = `Mix ${list(p)} in the ratio ${ratio(r.a)}`; why = k === 1 ? `${ratio(X)} is the recipe itself. Twice as much, ${ratio(r.a.map(v => v * 2))}, is the same shade.` : `${ratio(X)} is ${k} batches of ${ratio(r.a)}. The shade does not change.`; }
      else if (r.k === 'few') { q = `Write ${ratio(r.show)} in its simplest form`; a = ratio(r.a); why = `${list(r.show)} both divide by ${r.f}. The shade stays the same.`; }
      else if (r.k === 'lock') { q = `${p.join(' : ')} = ${ratio(r.a)}. There are ${r.v} ${p[r.i]}. How much of the other${p.length > 2 ? 's' : ''}?`; a = count(p.filter((v, i) => i !== r.i), x.filter((v, i) => i !== r.i)); why = `${r.a[r.i]} became ${r.v}, so it is × ${k}: ${each}.`; }
      else if (r.k === 'diff') { q = `${p.join(' : ')} = ${ratio(r.a)}, with ${r.D} more ${p[r.i]}. How many of each?`; why = `The difference is ${Math.abs(r.a[0] - r.a[1])} part${Math.abs(r.a[0] - r.a[1]) > 1 ? 's' : ''}, so 1 part is ${k} scoops: ${each}.`; }
      else if (r.k === 'frac') { q = `${frac(r.a[0], sum(r.a))} of ${r.T} scoops are ${p[0]}, the rest ${p[1]}. How many of each?`; why = `${r.T} ÷ ${sum(r.a)} = ${k}, so ${each}. The ratio is ${ratio(r.a)}.`; }
      else if (r.k === 'pots') { q = `Pots of ${r.pots.map(o => `${ratio(o[0])} (${sum(o[0]) * o[1]} scoops)`).join(' and ')}. What makes ${ratio(r.a)}?`; a = 'Add ' + count(p, x); why = `The pots hold ${count(p, r.base)}. With yours it is ${ratio(X)} = ${ratio(r.a)}.`; }
      else { q = `Share ${r.T} scoops in the ratio ${ratio(r.a)}`; why = `${sum(r.a)} parts in all. ${r.T} ÷ ${sum(r.a)} = ${k} in each part: ${each}.`; }
      g.log({ok: !slips, q, a, why, skill: r.k}); flags.push(css(goalC)); bunting(); face('glad'); g.ok(wide ? 282 : 82, wide ? 320 : 180);
      return g.wait(g.still ? 200 : 700).then(() => g.feedback({ok: true, title: r.k === 'few' ? ratio(r.a) + ' is the simplest form.' : 'You cannot see the join! ' + (r.k === 'any' ? '' : a[0].toUpperCase() + a.slice(1) + '.'), why, next: n === ROUNDS - 1 ? 'Finish' : 'Next job'})).then(() => { n++; next(); });
    }
    slips++; tried++; board(); g.no(); face('sad'); var o = okR ? amount(X) : shade(X);
    var after = () => g.feedback({ok: false, title: o[0], why: o[1], next: 'Change the mix'}).then(() => { busy = false; compare = false; roll = null; lens = 0; face('happy'); board(); dirty = true; hint(); });
    if (okR) return g.wait(400).then(after); var off = g.loop(dt => { lens = Math.min(1, lens + dt * (g.still ? 9 : 2.6)); dirty = true; if (lens === 1) { off(); g.wait(g.still ? 100 : 500).then(after); } });
  }
  function amount(X) { // the shade is right, the amount is not
    var t = sum(X); if (r.k === 'few') return ['Right shade, but not the fewest.', `${ratio(X)} still divides by ${gcd(X)}. Divide until no number fits into every part.`];
    if (r.k === 'diff') return ['Right shade, wrong gap.', `You have ${Math.abs(X[0] - X[1])} more ${r.p[r.i]}. The job needs ${r.D} more. Change the size of every part.`];
    return ['Right shade, wrong amount.', `You mixed ${t} scoops. The job needs ${r.T}. How many scoops go in each of the ${sum(r.a)} parts?`];
  }
  function shade(X) { // which mistake was it?
    var p = r.p, a = r.a, zero = X.findIndex(v => !v), from = r.show || a, d = X.map((v, i) => v - from[i]), t = sum(a), ex = X.map((v, i) => v * t - a[i] * sum(X)), much = p[ex.indexOf(Math.max(...ex))];
    if (zero >= 0) return [`There is no ${p[zero]} in it.`, `The recipe needs ${p.join(' : ')} = ${ratio(from)}.`];
    if (r.k === 'pots' && same(x, a)) return ['The old pots count too.', `Your scoops are ${ratio(a)}, but the pots hold ${count(p, r.base)}. The whole tub must be ${ratio(a)}.`];
    if (r.k === 'pots') return ['Look at the whole tub.', `The pots hold ${count(p, r.base)}. With yours it is ${ratio(X)}. That is not ${ratio(a)}.`];
    if (d.every(v => v === d[0])) return [`${d[0] > 0 ? 'Adding the same to' : 'Taking the same from'} each changes the shade.`, `${ratio(X)} has a bigger share of ${much} than ${ratio(from)}. <b>${d[0] > 0 ? 'Multiply' : 'Divide'}</b> each part by the same number.`];
    if (p.length === 2 && same([X[1], X[0]], a)) return ['The two numbers changed places.', `The order matters. ${p[0][0].toUpperCase() + p[0].slice(1)} comes first, so ${p[0]} is ${from[0]}.`];
    if (r.k === 'frac' && X[0] * sum(a) === X[1] * a[0]) return [`That is ${a[0]} ${p[0]} for ${t} ${p[1]}.`, `${frac(a[0], t)} means ${a[0]} out of <b>all</b> ${t} scoops. So ${t - a[0]} of every ${t} are ${p[1]}.`];
    if (r.k === 'few') return ['Look closely at the join.', `There is too much ${much}. <b>Divide</b> ${list(r.show)} by the same number, as far as you can.`];
    if (r.T && sum(X) === r.T) return ['The total is right. The parts are not.', `${t} equal parts make ${r.T}, so each part is ${r.T / t} scoops.` + (X.every(v => v === X[0]) ? ' The paints do not get the same number of parts.' : '')];
    if (r.k === 'lock') return ['Look closely at the join.', `${a[r.i]} ${p[r.i]} became ${r.v}. That is × ${r.v / a[r.i]}. Do the same to the other${p.length > 2 ? 's' : ''}.`];
    return ['Look closely at the join.', `There is too much ${much}. Look at the boxes: every box must hold the same number of scoops.`];
  }
  function batch(j, d) { if (busy || g.paused) return; var p = pots[j]; p.k = Math.max(1, Math.min(6, p.k + d)); g.sfx('pop'); cards(); }
  function tapPot(j) {
    if (busy || g.paused) return; if (sel < 0) { sel = j; pots[j].sel = 1; pots[j].up = 10; dirty = true; g.sfx('pop'); g.say('Now tap the pot to swap with.'); return; }
    var a = pots[sel], b = pots[j], i = sel, xa = slot(i), xb = slot(j), k = 0; a.sel = a.up = 0; sel = -1; dirty = true; if (i === j) { hint(); return; } pots[i] = b; pots[j] = a; busy = true; g.sfx('whoosh'); mid.innerHTML = '';
    var off = g.loop(dt => { k = Math.min(1, k + dt * (g.still ? 12 : 3.2)); var e = k * k * (3 - 2 * k); a.x = xa + (xb - xa) * e; b.x = xb + (xa - xb) * e; a.up = Math.sin(k * Math.PI) * 40; dirty = true; if (k === 1) { off(); busy = false; cards(); hint(); } });
  }
  function open() {
    busy = true; if (sel >= 0) { pots[sel].sel = pots[sel].up = 0; sel = -1; } g.sfx('whoosh'); var off = g.loop(dt => { lids = Math.max(0, lids - dt * (g.still ? 9 : 1.6)); dirty = true; if (!lids) { off(); told(); } });
  }
  function told() {
    var i = 0, f = r.f, nm = p => 'ABC'[p.i], a, b, why; while (i < 2 && f(pots[i].a) <= f(pots[i + 1].a)) i++; var ok = i === 2; if (ok) i = 1; a = pots[i]; b = pots[i + 1];
    var m = r.value ? 0 : 1, c = a.a[m] * b.a[m] / L.gcd(a.a[m], b.a[m]), u = p => p.a[1 - m] * c / p.a[m];
    why = r.value ? `For 1 litre: ${pots.map(p => `${nm(p)} is ${f(p.a)}`).join(', ')} coins.` : `With ${c} ${r.p[1]} each, ${nm(a)} has ${u(a)} ${r.p[0]} and ${nm(b)} has ${u(b)}.`; 
    if (ok) { if (slips) bad.push(n); g.log({ok: !slips, q: r.value ? `Best value first: ${r.pots.map(q => `${q[0]} litres for ${q[1]} coins`).join('; ')}` : `Least ${r.p[0]} first (${r.p[0]} : ${r.p[1]}): ${r.pots.map(ratio).join(', ')}`, a: r.sorted.map(q => r.value ? `${q[0]} litres for ${q[1]}` : ratio(q)).join(', '), why, skill: r.value ? 'best value' : 'comparing ratios'}); flags.push(css(pots[2].c)); bunting(); face('glad'); g.ok(wide ? 620 : 210, wide ? 300 : 300); return g.wait(700).then(() => g.feedback({ok: true, title: r.value ? `Pot ${nm(pots[0])} is the best value.` : `Pot ${nm(pots[2])} is the most ${r.p[0]}.`, why, next: n === ROUNDS - 1 ? 'Finish' : 'Next job'})).then(() => { n++; next(); }); }
    slips++; g.no(); face('sad'); var gap = !r.value && a.a[1] - a.a[0] === b.a[1] - b.a[0];
    g.wait(500).then(() => g.feedback({ok: false, title: r.value ? `Pot ${nm(b)} costs less for each litre than ${nm(a)}.` : `Pot ${nm(a)} is more ${r.p[0]} than ${nm(b)}.`, why: r.value ? `For ${c} litres, ${nm(a)} costs ${a.a[1] * c / a.a[0]} coins and ${nm(b)} costs ${b.a[1] * c / b.a[0]}. A low price on the pot can be a small pot.` : why + (gap ? ' The same gap is not the same ratio.' : ''), next: 'Close the lids'})).then(() => { lids = 1; busy = false; dirty = true; face('happy'); hint(); });
  }
  function bunting() { // one flag for each shade you made
    var s = '', w = wide ? 36 : 50, x0 = wide ? 432 : 10, y = wide ? 16 : 92, i; for (i = 0; i < ROUNDS; i++) s += `<path d="M${x0 + i * w + 3} ${y + 5}h${w - 6}l-${w / 2 - 3} ${wide ? 40 : 21}z" fill="${flags[i] || '#FFFDF4'}" class="clk"/>`; fl.innerHTML = `<path d="M${x0 - 14} ${y - 4}q${ROUNDS * w / 2 + 14} 22 ${ROUNDS * w + 28} 0" class="clk" fill="none"/>${s}`;
  }

  /* ── wiring ── */
  g.on(g.el, 'click', e => { var b = e.target.closest('button'); if (!b || b.disabled) return; var d = b.dataset, q; if (d.add) { q = d.add.split(','); addTo(+q[0], +q[1]); } else if (d.k) { q = d.k.split(','); batch(+q[0], +q[1]); } else if (d.pot) tapPot(+d.pot); else if ('go' in d) go(); });
  g.key = (k, e) => { var i = '123'.indexOf(k); if (r.t !== 'line' && i >= 0 && i < r.p.length) addTo(i, 1); else if (k === 'Enter' && e && e.target.tagName !== 'BUTTON') { e.preventDefault(); go(); } };
  var acc = 0; g.loop(dt => {
    T += dt; acc += dt; if (drops.length) { dirty = true; drops = drops.filter(d => { d.k += dt * 2.3; if (d.k < 1) return true; streak.push({c: css(PAINT[d.id].c), k: 1, y: Math.random()}); g.sfx('tick'); return false; }); }
    streak = streak.filter(q => (q.k -= dt * 1.1) > 0).slice(-7); var X = r.t !== 'line' && !busy && all(); if (X && sum(X)) { var c = mix(r.p, X); cur = cur ? cur.map((v, i) => v + (c[i] - v) * Math.min(1, dt * 5)) : c; } else if (X) cur = null;
    if (dirty || acc > .04 && !g.still && r.t !== 'line') { acc = 0; dirty = false; draw(); }
  });
  g.peek = () => ({r, x, pots, busy, sel});
  g.bot = wrong => {
    if (busy) return false; var i;
    if (r.t === 'line') { if (wrong) { go(); return true; } for (i = 0; i < 3 && pots[i].a === r.sorted[i]; i++); if (i === 3) go(); else if (sel < 0) tapPot(i); else tapPot(pots.findIndex(p => p.a === r.sorted[sel])); return true; }
    var k = r.T ? r.T / sum(r.a) : r.k === 'lock' ? r.v / r.a[r.i] : r.k === 'diff' ? r.D / Math.abs(r.a[0] - r.a[1]) : 1, w = r.sol || r.a.map(v => v * k); if (wrong) { x.forEach((v, j) => { if (!v) addTo(j, 1); }); if (x.every((v, j) => v === w[j])) addTo(r.i === 0 ? 1 : 0, 1); go(); return true; }
    for (i = 0; i < w.length; i++) if (x[i] !== w[i]) { addTo(i, w[i] - x[i] >= 5 ? 5 : w[i] > x[i] ? 1 : -1); return true; } go(); return true;
  };
  bunting(); next();
}

/* the studio: a bright wall with splashes, a big window, shelves of tubes and a wooden floor */
function splat(x, y, z, c) { return `<g transform="translate(${x} ${y}) scale(${z})"><path d="M0-30c9-1 10 12 18 13s16-10 21-3-7 12-8 19 14 10 10 18-17-1-23 4 1 20-9 21-7-15-14-18-17 9-22 2 9-12 8-19-16-9-12-17 15 2 20-3 1-16 11-17z" fill="${c}"/><circle cx="40" cy="-26" r="5" fill="${c}"/><circle cx="-34" cy="30" r="6" fill="${c}"/></g>`; }
function scene(W, wide, f) {
  var s = `<rect x="-600" y="-600" width="${W + 1200}" height="${f + 600}" fill="#BFE6E2"/><path d="M-600 ${f - (wide ? 120 : 66)}H${W + 600}V${f}H-600z" fill="#A5D9D3"/>` + (wide ? splat(1060, 440, 1.3, '#F5B8D3') + splat(470, 132, .9, '#FBE27D') + splat(700, 170, 1.1, '#CDB6F1') + splat(-90, 200, 2, '#F6AC80') + splat(1290, 160, 2, '#A6CBEE') + splat(60, 250, 1, '#ADDCB9') : splat(190, 150, .7, '#FBE27D') + splat(40, 128, .6, '#CDB6F1') + splat(180, 236, .6, '#F5B8D3'));
  return s + `<rect x="-620" y="${f}" width="${W + 1240}" height="900" fill="#EBC493" class="clK"/><path d="M-600 ${f + 46}H${W + 600}M-600 ${f + 100}H${W + 600}M-600 ${f + 164}H${W + 600}M-600 ${f + 240}H${W + 600}" stroke="#CFA066" stroke-width="3"/>` + (wide ? splat(90, 560, .8, '#F277A6') + splat(1130, 545, .9, '#4F9FE3') + splat(-60, 540, 1, '#63C285') + splat(1260, 560, 1, '#F7CB45') : splat(30, 610, .7, '#F277A6') + splat(390, 600, .7, '#4F9FE3'));
}

document.head.appendChild(L.h('style', '', `.clk,.clK{stroke:#1F2A2E;stroke-width:3;stroke-linejoin:round}.clK{stroke-width:4;stroke-linecap:round}.cl-sh{display:inline-block;vertical-align:middle;width:1em;height:1em}.cl-who{position:absolute;pointer-events:none}.cl-who svg{width:100%;height:auto;animation:llgBob 2.4s ease-in-out infinite}.cl-who.hop{animation:clH .5s ease-in-out infinite alternate}@keyframes clH{to{transform:translateY(-26px)}}
.cl-tk{display:grid;place-items:center;border:3px solid #1F2A2E;border-radius:18px;background:#FFFDF4;box-shadow:5px 5px 0 rgba(31,42,46,.2);text-align:center}.cl-tk p{font-size:21px;line-height:1.2;margin-top:4px!important}.cl-tk .big{font:700 24px/1.15 Fraunces,serif}.cl-tk .big .llg-fr{font-size:28px}.cl-tk::after{content:'';position:absolute;left:66px;bottom:-29px;border:solid transparent;border-width:29px 26px 0 0;border-top-color:#1F2A2E}.cl-tk::before{content:'';position:absolute;z-index:1;left:70px;bottom:-19px;border:solid transparent;border-width:22px 19px 0 0;border-top-color:#FFFDF4}.cl-ctl .llg-key{font-weight:700}.cl-rt{display:flex;align-items:center;justify-content:center;gap:12px}.cl-rt span{display:grid;grid-template-columns:auto auto;align-items:center;column-gap:7px}.cl-rt .cl-sh{width:26px;height:26px}.cl-rt small{grid-row:2;grid-column:1/3;font-size:18px;line-height:1}.cl-rt b{font:700 46px/1 Fraunces,serif}.cl-rt .c{margin-bottom:18px}
.cl-bd{padding:12px;border:3px solid #1F2A2E;border-radius:20px;background:#fff;box-shadow:6px 6px 0 #FBE27D}.cl-r{display:flex;align-items:center;gap:8px}.cl-r+.cl-r{border-top:2px dashed #C9D6DA}.cl-n{display:flex;align-items:center;gap:7px;flex:none;width:86px;font:700 38px/1 Fraunces,serif}.cl-n .cl-sh{width:32px;height:32px}.cl-bx{display:flex;flex-wrap:wrap;gap:5px}.cl-box{display:flex;flex-wrap:wrap;align-content:center;justify-content:center;border:2.5px solid #1F2A2E;border-radius:12px;background:#FFF6D2}.cl-box .cl-sh,.cl-tens .cl-sh,.cl-un .cl-sh{width:var(--z);height:var(--z)}.cl-tens{display:flex;flex-wrap:wrap}.cl-tens .cl-sh:nth-child(10n+5){margin-right:0}
.cl-pots{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:4px}.cl-pots span{padding:6px;border:2.5px solid #1F2A2E;border-radius:12px;background:#E4F0FB;text-align:center;font-weight:700;font-size:23px;line-height:1.25}.cl-pots b{display:block;font-size:18px}.cl-pots em{display:block;font-style:normal;font-size:19px;font-weight:400}.cl-cmp{display:grid;grid-template-columns:auto 1fr;gap:9px 10px;align-items:center;padding-top:12px;border-top:3px solid #1F2A2E;font-size:20px}.cl-cmp span{display:flex;height:36px;border:2.5px solid #1F2A2E;border-radius:9px;overflow:hidden}.cl-cmp i{display:grid;place-items:center;min-width:0;overflow:hidden;font-size:20px}.cl-cmp i+i{border-left:3px solid #1F2A2E}
.cl-ctl{display:flex;align-items:center;justify-content:center;gap:26px}.cl-p{display:flex;align-items:center;gap:8px}.cl-s{min-width:62px;padding:6px 8px!important}.cl-tin{position:relative;width:128px;height:94px;padding:0;border:0;background:none;cursor:pointer;transition:transform .1s}.cl-tin:hover{transform:translateY(-4px)}.cl-tin:active{transform:translateY(2px)}.cl-tin:disabled{opacity:.55;cursor:default;transform:none}.cl-tsv{width:100%;height:100%}.cl-tin span{position:absolute;left:50%;top:41px;transform:translateX(-50%);display:flex;align-items:center;gap:6px;padding:2px 11px;border:2.5px solid #1F2A2E;border-radius:10px;background:#fff;font-weight:700;font-size:21px;white-space:nowrap}.p3{gap:16px}.p3 .cl-tin{width:112px}.p3 .cl-s{min-width:54px}.llg .cl-go{min-height:70px;padding:8px 30px;font-size:25px!important;color:#fff}
.cl-card{position:absolute;display:grid;justify-items:center;gap:5px;padding:7px 6px;border:3px solid #1F2A2E;border-radius:16px;background:#FFFDF4}.cl-cr{display:flex;align-items:center;gap:8px;font:700 34px/1 Fraunces,serif}.cl-cr small{font:400 19px/1 'Atkinson Hyperlegible',sans-serif}.cl-un{display:grid;gap:2px;height:44px;align-content:center}.cl-un span{display:flex}.cl-st{display:flex;align-items:center;gap:8px;font-size:22px}.cl-st .llg-key{min-height:44px;width:54px;padding:0}.cl-hit{position:absolute;padding:0;border:0;background:none;cursor:pointer;border-radius:20px}.cl-hit:hover{background:rgba(255,255,255,.2)}
@container (max-width:640px){.cl-tk::after,.cl-tk::before{display:none}.cl-tk p{font-size:16px;margin-top:1px!important}.cl-tk .big{font-size:19px}.cl-tk .big .llg-fr{font-size:19px}.cl-rt b{font-size:31px}.cl-rt small{font-size:14.5px}.cl-rt .cl-sh{width:19px;height:19px}.cl-rt .c{margin-bottom:12px}.cl-bd{padding:7px 9px}.cl-r{gap:6px}.cl-n{width:64px;font-size:27px;gap:5px}.cl-n .cl-sh{width:22px;height:22px}.cl-pots{gap:6px;margin:0}.cl-pots span{padding:1px 4px;font-size:17px}.cl-pots b{display:inline;font-size:15px}.cl-pots em{font-size:15px;line-height:1.1}.cl-cr.v{display:grid;grid-template-columns:auto auto;justify-items:start;line-height:1.05}.cl-cmp{font-size:15px;gap:4px 8px;padding-top:5px}.cl-cmp span{height:19px}.cl-cmp i{font-size:14px}
.cl-ctl{flex-wrap:wrap;gap:6px 14px;align-content:flex-start}.cl-p{flex-wrap:wrap;justify-content:center;gap:4px 6px;width:180px}.cl-tin{order:-1;flex:0 0 100%;height:78px}.cl-tsv{width:108px}.cl-tin span{top:36px;font-size:18px}.cl-s{min-height:44px;min-width:66px;font-size:19px!important}.p3{gap:5px 3px}.p3 .cl-p{width:132px}.p3 .cl-s{min-width:60px}.p3 .cl-tin{width:auto}.llg .cl-go{flex:0 0 92%;min-height:46px;padding:4px;font-size:21px!important}
.cl-card{padding:6px 2px;gap:4px}.cl-cr{gap:4px;font-size:22px;flex-wrap:wrap;justify-content:center}.cl-cr small{font-size:15px}.cl-cr .cl-sh{width:17px;height:17px}.cl-un{height:34px}.cl-st{gap:4px;font-size:17px}.cl-st .llg-key{width:42px}}`));

L.game({
  id: 'colour-lab', name: 'Colour Lab', topic: 'Ratio', grades: '6 to 8', time: '10 min', tone: 'yellow',
  goal: 'Half of each thing is painted. Mix the same shade and paint the rest so nobody can see the join.',
  how: ['Read the ratio on the order.', 'Tap the tins to add scoops. The mix changes colour.', 'Paint it. The wrong ratio shows at the join.'],
  levels: {bronze: 'Equal ratios, simplest form', silver: 'Share, find what is missing, compare', gold: 'Three parts, value, two mixes'}, keys: '1, 2 and 3 add a scoop. Enter paints.',
  sky: '#BFE6E2', cover: L => {
    var A = css(mix(['blue', 'yellow'], [2, 3])), B = css(mix(['red', 'yellow'], [1, 3])), it = ITEM.balloon, dot = (id, z, x, y) => shape(id, z, x, y);
    return `<svg viewBox="0 0 500 460" preserveAspectRatio="xMidYMid slice"><rect width="500" height="460" fill="#BFE6E2"/>${splat(70, 70, 1.6, '#F5B8D3')}${splat(440, 300, 1.5, '#CDB6F1')}${splat(250, 40, .9, '#FBE27D')}<path d="M-9 372h520v100H-9z" fill="#EBC493" class="clK"/>${splat(60, 420, .8, '#F277A6')}<g transform="translate(222 14) scale(1.220)" class="clK" fill="none"><path d="${it[0]}" fill="${B}"/><clipPath id="clv"><path d="${it[0]}"/></clipPath><g clip-path="url(#clv)" stroke="none"><path d="M120 150h130v-150H120z" fill="${A}"/><path d="M0 0h120v240H0z" fill="${A}"/><path d="M120 128h130v120H120z" fill="#FFFDF4"/></g><path d="${it[0]}"/>${it[2]}<path d="M180 128v26h40v30"/><rect x="118" y="112" width="112" height="32" rx="9" fill="${A}"/><rect x="211" y="182" width="18" height="50" rx="8" fill="#F4935A"/></g><path d="M40 236l22 150q66 18 132 0l22-150z" fill="#F4FAFD"/><path d="M48 290l14 96q66 18 132 0l14-96z" fill="${A}"/><ellipse cx="128" cy="290" rx="80" ry="16" fill="${A}" class="clk"/><path d="M80 290q48 13 96 0" fill="none" stroke="#fff" stroke-width="4" opacity=".6" stroke-linecap="round"/><path d="M32 236h192M40 236l22 150q66 18 132 0l22-150" fill="none" class="clK"/>${dot('blue', 46, 62, 150)}${dot('yellow', 46, 120, 116)}${dot('yellow', 46, 150, 186)}${dot('blue', 40, 104, 216)}${dot('yellow', 38, 40, 92)}<g transform="translate(196 296) scale(1.050)">${L.creature('painter', {tone: 'orange', mood: 'glad', body: 'bean', top: 'tuft', eyes: 2, pattern: 'belly'}).replace(/<svg[^>]*>|<\/svg>/g, '')}</g></svg>`;
  }, start: start
});
})();
