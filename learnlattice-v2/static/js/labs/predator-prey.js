/* Lab: Predators and prey on an island.
 * A well-known predator and prey model (Rosenzweig and MacArthur, 1963): prey with a food limit, predators that can only eat so fast.
 * R rabbits, F foxes, time in years, 100 equal time steps in each year:
 *   limit of the grass   K = 2 rabbits for each mm of rain a year (600 mm feeds 1200 rabbits)
 *   rabbits born         B x R x luck      B = 2.4 a year; luck is a new number from 0.95 to 1.05 every year (good and bad years)
 *   rabbits die, other   D x R + (B - D) x R x R / K      D = 0.8 a year; the second part is hunger: it grows as the grass runs out
 *   rabbits eaten        C x F x R / (R + H)      C = 70 a year for one fox when rabbits are everywhere; half of that at H = 420 rabbits
 *   foxes born           rabbits eaten / 40       40 rabbits of 1.5 kg make one new fox of 6 kg: 6 / 60 = one tenth
 *   foxes die            M x F             M = 0.8 a year
 * Fewer than 2 animals cannot have young, so a population that falls below 2 rabbits or 1.5 foxes has died out.
 * With luck = 1 there is a balance at R = H x M / (C/40 - M) = 354 rabbits and F = 12.5 foxes. Waves around it take about 9 years.
 * B, D, C, H, M are chosen for believable numbers, not measured on a real island. The tenth is the school rule of thumb; a real fox keeps less.
 * Grass left: 100% with no rabbits, 10% at the limit. There the grass grows as fast as it is eaten, so some is always there.
 * Checked against: rabbits rise when foxes are removed (Pech and others 1992, Oecologia 89:102, doi 10.1007/BF00319021); lynx numbers follow
 * hare numbers 1 to 2 years later (Burstahler and others 2016, doi 10.1002/ece3.2115); about 10% of the energy reaches the next level
 * (Barneche and others 2021, doi 10.1038/s41586-021-03352-2); the first myxomatosis outbreak in the UK killed 99% of rabbits
 * (Flowerdew and others 1992, PubMed 1305856). The disease here is milder: 7 in 10.
 */
(function (root) {
  'use strict';
  var B = 2.4, D = 0.8, C = 70, H = 420, M = 0.8, EAT = 40, LUCK = 0.05, FEED = 2, N = 100, YEARS = 30, SICK = 0.7, BOAT = 4, SHOW = 25, DRAWN = 5;
  function limit(rain) { return FEED * rain; }
  function rates(R, F, rain, luck) {
    var eaten = R > 0 ? C * F * R / (R + H) : 0;
    return { born: B * (luck == null ? 1 : luck) * R, died: D * R + (B - D) * R * R / limit(rain), eaten: eaten, fborn: eaten / EAT, fdied: M * F };
  }
  function grass(R, rain) { return Math.max(5, Math.round(100 - 90 * R / limit(rain))); }
  function zero() { return { born: 0, eaten: 0, sick: 0, fborn: 0, fdied: 0, died: 0, ship: 0 }; }
  function create(R, F, r) { return { t: 0, n: 0, R: R, F: F, rain: 600, r: r, luck: 1 + LUCK * (2 * r() - 1), sum: zero(), last: null, from: { R: R, F: F }, c: { y: 0, R: R, F: F }, note: {}, change: 'none', ev: null }; }
  function words(n) { return [n.take && 'foxes taken away', n.boat && n.boat * BOAT + ' foxes brought', n.sick && 'rabbit disease' + (n.sick > 1 ? ' × ' + n.sick : '')].filter(Boolean).join(', '); }
  function census(s) {
    // spring count; the year's births and deaths always add up to the change between two counts
    var a = s.from, q = s.sum, c = { y: Math.round(s.n / N), R: Math.round(s.R), F: Math.round(s.F) }, L = { R0: a.R, F0: a.F };
    L.born = Math.round(q.born); L.eaten = Math.round(q.eaten); L.sick = q.sick; L.died = a.R + L.born - L.eaten - L.sick - c.R;
    L.fborn = Math.round(q.fborn); L.ship = q.ship; L.fdied = a.F + L.fborn + L.ship - c.F;
    L.dR = (q.born - q.eaten - q.died) / Math.max(1, c.R); L.dF = q.fborn - q.fdied;
    if (L.died < 0) { L.born -= L.died; L.died = 0; }
    if (L.fdied < 0) { L.fborn -= L.fdied; L.fdied = 0; }
    s.last = L; s.c = c; s.from = { R: c.R, F: c.F }; s.sum = zero(); s.change = words(s.note) || 'none'; s.note = {}; s.luck = 1 + LUCK * (2 * s.r() - 1);
  }
  function tick(s) {
    var q = rates(s.R, s.F, s.rain, s.luck), h = 1 / N;
    s.R += (q.born - q.died - q.eaten) * h; s.F += (q.fborn - q.fdied) * h;
    s.sum.born += q.born * h; s.sum.eaten += q.eaten * h; s.sum.fborn += q.fborn * h; s.sum.fdied += q.fdied * h; s.sum.died += q.died * h;
    if (s.R < 2) s.R = 0;
    if (s.F < 1.5) s.F = 0;
    s.n++; if (s.n % N === 0) census(s);
  }
  function step(s, dt) { s.t += dt; while (s.n < Math.min(YEARS * N, Math.floor(s.t * N + 1e-6))) tick(s); return s; }
  function act(s, id) {
    var had = Math.round(s.F), lost;
    s.note[id] = (s.note[id] || 0) + 1; s.ev = { k: (s.ev ? s.ev.k : 0) + 1, id: id, n: s.n };
    if (id === 'take') { s.sum.ship -= had; s.F = 0; }
    if (id === 'boat') { s.sum.ship += BOAT; s.F += BOAT; }
    if (id === 'sick') { lost = Math.round(s.R * SICK); s.sum.sick += lost; s.R = Math.max(0, s.R - lost); }
    s.c = { y: s.c.y, R: Math.round(s.R), F: Math.round(s.F) };   // the table names the change at the next count
    return s;
  }
  // in words: why the numbers rose or fell last year
  function why(s) {
    var L = s.last, R = s.from.R, F = s.from.F;
    if (!R && !F) return 'No animals are left. The foxes ate almost all the rabbits, then had no food.';
    if (!R) return 'The last rabbits are gone. Now the foxes have no food.';
    if (!F && !L.eaten) return Math.abs(L.dR) < 0.12 && R > 0.8 * limit(s.rain) ? 'The grass grows only as fast as the rabbits eat it. No more can live here.' : L.dR > 0 ? 'No foxes and enough grass: more rabbits are born than die.' : 'Too little grass for so many rabbits: more die than are born.';
    return L.dR >= 0 ? (L.dF >= 0 ? 'There is a lot of food for the foxes, so they raise more young.' : 'Fewer foxes hunt now, so more rabbits live.')
      : (L.dF >= 0 ? 'The foxes eat many rabbits, so the number of rabbits falls.' : 'Few rabbits are left. The foxes are hungry, and more die than are born.');
  }
  // one drawn rabbit stands for 5, or for fewer when the picture would wrongly show more foxes than rabbits
  function unit(R, F) { var u = DRAWN; while (u > 1 && R > F && Math.ceil(R / u) <= F) u--; return u; }
  function say(s) {
    var c = s.c, e = s.ev;
    if (e && s.n - e.n < 150 && s.n < YEARS * N) return { take: 'A boat takes all the foxes away.', boat: 'A boat brings ' + BOAT + ' foxes.', sick: 'A disease: 7 in 10 rabbits die.' }[e.id];
    if (!s.n) return 'Choose the animals, pull the cloud to change the rain, then press Start.';
    if (s.n >= YEARS * N) return 'Year ' + YEARS + '. Now change the number of foxes and compare the two graphs.';
    if (c.F && c.R > c.F && c.R <= DRAWN * (c.F + 1)) return 'Only ' + c.R + ' rabbits are left for ' + c.F + ' foxes.';
    return s.last ? why(s) : 'The animals are counted once a year, in spring.';
  }
  // a whole run, for the tests: plan = {year: action or rain}
  function run(R, F, r, plan, years) {
    var s = create(R, F, r), out = [], y, todo;
    for (y = 0; y <= (years || YEARS); y++) {
      if (y) for (var i = 0; i < N; i++) tick(s);
      out.push({ year: s.c.y, R: s.c.R, F: s.c.F, grass: grass(s.c.R, s.rain), rain: s.rain, change: s.change, last: s.last });
      todo = plan && plan[y]; if (typeof todo === 'number') s.rain = todo; else if (todo) act(s, todo);
    }
    return out;
  }
  // the challenges read the recorded rows only
  function trials(rows) { var m = {}; rows.forEach(function (r) { (m[r.trial] = m[r.trial] || []).push(r.vals); }); return Object.keys(m).map(function (k) { return m[k]; }); }
  function steady(rows) {
    return trials(rows).some(function (v) {
      var w = v.filter(function (q) { return q.year <= 20; });
      return w.length >= 18 && w[0].year === 0 && w[w.length - 1].year === 20 && w.every(function (q) { return q.R >= 150 && q.R <= 650 && q.F >= 2 && q.change === 'none' && q.rain === 600; });
    });
  }
  function plateaus(rows) {
    // four steady counts in a row: no foxes, same rain
    var found = [];
    trials(rows).forEach(function (v) {
      for (var i = 0; i + 3 < v.length; i++) {
        var w = v.slice(i, i + 4), R = w.map(function (q) { return q.R; }), lo = Math.min.apply(null, R), hi = Math.max.apply(null, R);
        if (lo > 100 && hi - lo <= 0.12 * hi && w.every(function (q) { return q.F === 0 && q.rain === w[0].rain; }) && hi > 0.85 * limit(w[0].rain)) found.push([w[0].rain, (lo + hi) / 2]);
      }
    });
    return found;
  }
  function limits(rows) { var f = plateaus(rows); return f.some(function (a) { return f.some(function (b) { return a[0] !== b[0] && Math.abs(a[1] - b[1]) >= 250; }); }); }
  function rescue(rows) {
    return trials(rows).some(function (v) {
      var ch = v.filter(function (q) { return q.change !== 'none'; }), last = v[v.length - 1];
      if (v[0].year !== 0 || v[0].F !== 0 || ch.length !== 1 || ch[0].change !== BOAT + ' foxes brought' || last.year < 23) return false;
      var w = v.filter(function (q) { return q.year >= ch[0].year && q.year <= ch[0].year + 9; }), top = w.reduce(function (a, q) { return q.F > a.F ? q : a; }, w[0]);
      return top.F >= 10 && top.year >= 19 && top.year <= 21 && last.year > top.year && last.F < top.F;
    });
  }
  var MODEL = { limit: limit, rates: rates, grass: grass, create: create, step: step, act: act, run: run, why: why, say: say, steady: steady, limits: limits, rescue: rescue, EAT: EAT, YEARS: YEARS, unit: unit };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;

  var S = root.LLLab.svg, K = root.LLLab.scene('pre'), BLUE = '#1F6FB2', RED = '#C2410C', CX = 322, CY = 246, RX = 262, RY = 104;
  var NR = 200, NF = 44, W = null, V = {};   // W: the drawn world, built once; V: what the eye sees (it follows the model smoothly)
  function rules(pre, list) { return list.split('|').map(function (q) { return pre + '.$-' + q + '}'; }).join(''); }
  var CSS = rules('', 's1{stop-color:#8fd0f7|s2{stop-color:#fdf3dc|o1{stop-color:#63bfe0|o2{stop-color:#1f7fb8|sunc{fill:#ffe08a|far{fill:#9cc3cf|shal{fill:#9fe6e0|pond{fill:#5fb6dc|foam{stroke:#fff|sandc{fill:#f3dfae|rock{fill:#b08a5c|rock2{fill:#8f6d46|cl{fill:#fff|wave{stroke:#fff|wood1{fill:#a8763f|wood2{fill:#7d5429|tuft{stroke:#3f8b34|bare{fill:#b98a50|trunk{fill:#7b5230|sign{fill:#fffdf6;stroke:#b9a27a|star{opacity:0') +
    rules('html.dark ', 's1{stop-color:#0a1534|s2{stop-color:#3a4a80|o1{stop-color:#22507c|o2{stop-color:#0c2343|sunc{fill:#eef2ff|far{fill:#1b335c|shal{fill:#2f7f93|pond{fill:#2b6a94|foam{stroke:#a9d4ea|sandc{fill:#a8946a|rock{fill:#6b5439|rock2{fill:#4b3a27|cl{fill:#b9c6de|wave{stroke:#9cc4e6|tuft{stroke:#1f5a2c|bare{fill:#6d5232|sign{fill:#15223a;stroke:#50658a|star{opacity:1') +
    '[data-lab=predator-prey] .lab-clock{display:none}[data-lab=predator-prey] .lab-bench path{stroke-linecap:round}';
  function text(e, v) { if (e.textContent !== v) e.textContent = v; }
  function hash(a, b) { var v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); }
  function mix(a, b, f) { var x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16), o = '#', s, i; for (i = 16; i >= 0; i -= 8) { s = Math.round(((x >> i) & 255) * (1 - f) + ((y >> i) & 255) * f); o += (s < 16 ? '0' : '') + s.toString(16); } return o; }
  function tr(x, y) { return 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')'; }
  function put(e, k, v) { if (e['_' + k] !== v) { e['_' + k] = v; e.setAttribute(k, v); } }
  function coast(f, dy) {
    var p = [], n = 40, i, d = '';
    for (i = 0; i < n; i++) { var a = i / n * 2 * Math.PI, q = 1 + 0.035 * Math.sin(3 * a + 1) + 0.03 * Math.sin(5 * a + 2.2); p.push([CX + Math.cos(a) * (RX * q - f), CY + (dy || 0) + Math.sin(a) * (RY * q - f * 0.62)]); }
    for (i = 0; i < n; i++) { var b = p[(i + 1) % n], m = [(p[i][0] + b[0]) / 2, (p[i][1] + b[1]) / 2]; d += i ? 'Q' + p[i][0].toFixed(1) + ' ' + p[i][1].toFixed(1) + ' ' + m[0].toFixed(1) + ' ' + m[1].toFixed(1) : 'M' + m[0].toFixed(1) + ' ' + m[1].toFixed(1); }
    return d + 'Q' + p[0][0].toFixed(1) + ' ' + p[0][1].toFixed(1) + ' ' + d.slice(1, d.indexOf('Q')) + 'z';
  }
  function span(y) { var h = RX * Math.sqrt(Math.max(0, 1 - Math.pow((y - CY) / RY, 2))) - 46; return [CX - h + (y < 250 ? 34 : 0), CX + h]; }

  function animals(d) {
    function sym(id, line, parts) { var g = S('g', { id: 'pre-' + id, stroke: line, 'stroke-width': 0.9 }, d); parts.forEach(function (p) { S(p[0], p[1], g); }); }
    var fur = '#a98765', edge = '#5b4230';
    function rabbit(id, hop) {
      sym(id, edge, [
        ['path', { d: hop ? 'M-7 -4L-13 0M6 -4L12 -1' : 'M-6 -1H1M5 -2L6 0', 'stroke-width': 2.6 }],
        ['circle', { cx: -9, cy: -6, r: 2.8, fill: '#fff', stroke: 'none' }],
        ['path', { d: hop ? 'M-9 -4Q-8 -12 0 -11Q8 -11 8 -6Q6 -2 -2 -2Q-8 -1 -9 -4z' : 'M-9 -3Q-9 -12 -1 -12Q6 -12 7 -6Q7 -1 0 -1H-6Q-9 -1 -9 -3z', fill: fur }],
        ['path', { d: hop ? 'M7 -15Q-2 -19 -3 -22Q4 -23 9 -16z' : 'M6 -15Q1 -22 3 -26Q8 -24 9 -16M9 -15Q8 -23 11 -25Q14 -21 11 -15z', fill: '#c9a684' }],
        ['ellipse', { cx: 9, cy: -12, rx: 5, ry: 4.3, fill: fur }],
        ['circle', { cx: 10.6, cy: -13, r: 1, fill: '#1c120b' }]]);
    }
    rabbit('r0', 0); rabbit('r1', 1);
    ['p0', 'p1'].forEach(function (id, n) { var q = S('g', { id: 'pre-' + id }, d); S('use', { href: '#pre-r' + n, transform: 'translate(-9 -5)' }, q); S('use', { href: '#pre-r' + n, transform: 'translate(10 2)' }, q); });
    function fox(id, legs, tail) {
      sym(id, '#8a3b0c', [
        ['path', { d: legs, stroke: '#3b2417', 'stroke-width': 3, fill: 'none' }],
        ['path', { d: tail[0], fill: '#dd6f22' }], ['path', { d: tail[1], fill: '#fff' }],
        ['path', { d: 'M-12 -12Q-6 -18 4 -16Q12 -16 13 -11Q10 -6 2 -7Q-8 -5 -12 -8z', fill: '#e8782a' }],
        ['path', { d: 'M8 -12Q14 -13 13 -8Q9 -6 5 -7z', fill: '#fff' }],
        ['path', { d: 'M9 -17L9 -25L14 -21L19 -24L19 -17L26 -12Q20 -8 14 -10Q9 -12 9 -17z', fill: '#e8782a' }],
        ['path', { d: 'M15 -11Q20 -14 26 -12Q20 -8 15 -11z', fill: '#fff' }], ['circle', { cx: 26, cy: -12, r: 1.4, fill: '#1c120b' }], ['circle', { cx: 18, cy: -16, r: 1.1, fill: '#1c120b' }]]);
    }
    fox('f0', 'M-8 -7V0M-4 -7V0M6 -7V0M10 -7V0', ['M-11 -10Q-20 -10 -23 -3Q-16 2 -9 -7z', 'M-23 -3Q-21 -7 -18 -8Q-15 -4 -18 -1Q-21 -1 -23 -3z']);
    fox('f1', 'M-8 -7L-15 -1M-5 -7L-10 0M7 -7L14 -1M9 -8L18 -4', ['M-11 -11Q-22 -17 -29 -12Q-22 -6 -11 -8z', 'M-29 -12Q-25 -15 -21 -14Q-20 -10 -22 -8Q-26 -9 -29 -12z']);
    fox('f2', 'M-8 -7L-2 -1M-5 -7L2 0M7 -7L1 -2M9 -8L5 0', ['M-11 -11Q-21 -14 -28 -9Q-21 -4 -11 -8z', 'M-28 -9Q-24 -12 -20 -12Q-19 -8 -21 -6Q-25 -6 -28 -9z']);
  }

  function build(g) {
    while (g.firstChild) g.removeChild(g.firstChild);
    K.css(CSS);
    var d = S('defs', null, g), i, r = root.LLLab.rng(23), o = { root: g, tufts: [], bare: [], flowers: [], waves: [], rain: [], puffs: [], trees: [] }, x, y, q;
    K.grad(d, 'pre-sky', [[0, '#8fd0f7', 1, 'pre-s1'], [1, '#fdf3dc', 1, 'pre-s2']], { v: 1 });
    K.grad(d, 'pre-sea', [[0, '#63bfe0', 1, 'pre-o1'], [1, '#1f7fb8', 1, 'pre-o2']], { v: 1 });
    K.grad(d, 'pre-shd', [[0, '#0b1830', 0.4], [1, '#0b1830', 0]], { r: 0.5 });
    K.grad(d, 'pre-lit', [[0, '#fff8cf', 0.42], [1, '#fff8cf', 0]], { r: 0.6, cx: 0.66, cy: 0.2 });
    animals(d);
    S('rect', { x: 0, y: 0, width: 640, height: 100, fill: 'url(#pre-sky)' }, g);
    for (i = 0; i < 9; i++) S('circle', { cx: 20 + r() * 600, cy: 6 + r() * 60, r: 0.8 + r() * 0.8, fill: '#fff', class: 'pre-star' }, g);
    S('circle', { cx: 486, cy: 40, r: 30, class: 'pre-sunc', opacity: 0.28 }, g); S('circle', { cx: 486, cy: 40, r: 18, class: 'pre-sunc' }, g);
    S('path', { d: 'M0 98Q40 80 84 92T170 98zM470 98Q520 78 566 90T640 84V98z', class: 'pre-far' }, g);
    o.sky = S('g', null, g);
    for (i = 0; i < 2; i++) S('path', { d: 'M-26 8a10 10 0 0 1 4 -18a16 16 0 0 1 30 -4a12 12 0 0 1 18 22z', class: 'pre-cl', opacity: 0.75 }, o.sky);
    S('rect', { x: 0, y: 97, width: 640, height: 303, fill: 'url(#pre-sea)' }, g);
    for (i = 0; i < 14; i++) { y = 108 + i * 19; x = (i * 197) % 640; q = 5 + (y - 100) / 40; o.waves.push([S('path', { d: 'M' + -q + ' 0q' + q / 2 + ' ' + -q * 0.5 + ' ' + q + ' 0t' + q + ' 0', class: 'pre-wave', fill: 'none', 'stroke-width': 1.6, opacity: 0.5 }, g), x, y]); }
    S('path', { d: coast(-26, 14), class: 'pre-shal', opacity: 0.35 }, g); S('path', { d: coast(-13, 12), class: 'pre-shal', opacity: 0.6 }, g);
    o.foam = S('path', { d: coast(-5, 12), fill: 'none', class: 'pre-foam', 'stroke-width': 3 }, g);
    S('path', { d: coast(0, 14), class: 'pre-rock2' }, g); S('path', { d: coast(1, 8), class: 'pre-rock' }, g); S('path', { d: coast(2, 0), class: 'pre-sandc' }, g);
    o.field = S('path', { d: coast(17, -1), stroke: '#2f5f24', 'stroke-opacity': 0.28, 'stroke-width': 2 }, g);
    for (i = 0; i < 9; i++) S('ellipse', { cx: 250 + (i * 83) % 250, cy: 184 + i * 17, rx: 62 - i * 2, ry: 9 + i % 3 * 3, fill: i % 2 ? '#fff' : '#12401c', opacity: 0.07 }, g);
    for (i = 0; i < 20; i++) { y = CY - 72 + (i % 5) * 34 + r() * 18; q = span(y); x = q[0] + r() * (q[1] - q[0]); o.bare.push(S('ellipse', { cx: x, cy: y, rx: 22 + r() * 26, ry: 6 + r() * 6, class: 'pre-bare', opacity: 0 }, g)); }
    S('path', { d: coast(17, -1), fill: 'url(#pre-lit)' }, g);
    S('path', { d: 'M92 238Q104 180 158 172Q212 170 232 216Q240 240 214 246Q150 262 92 238z', fill: '#000', opacity: 0.1 }, g);
    o.hill = S('path', { d: 'M94 234Q108 176 160 168Q208 166 226 212Q232 236 206 241Q150 254 94 234z' }, g);
    S('path', { d: 'M108 212Q124 180 160 174Q190 172 206 190Q176 182 150 190Q124 198 108 212z', fill: '#fff', opacity: 0.16 }, g);
    [[150, 232, 9], [188, 226, 8]].forEach(function (h) { S('ellipse', { cx: h[0], cy: h[1] + 2, rx: h[2] + 5, ry: h[2] * 0.55 + 2, class: 'pre-bare' }, g); S('ellipse', { cx: h[0], cy: h[1], rx: h[2], ry: h[2] * 0.62, fill: '#33210f' }, g); });
    S('ellipse', { cx: 452, cy: 205, rx: 40, ry: 12, class: 'pre-sandc' }, g); S('ellipse', { cx: 452, cy: 204, rx: 34, ry: 9, class: 'pre-pond' }, g); S('path', { d: 'M430 202q8 -4 18 -4M446 208h22', stroke: '#fff', 'stroke-width': 1.5, opacity: 0.7, fill: 'none' }, g);
    for (i = 0; i < 48; i++) { y = CY - 80 + (i + r()) * 3.4; q = span(y); x = q[0] + hash(i, 3) * (q[1] - q[0]); if (Math.abs(x - 452) < 44 && Math.abs(y - 205) < 16) x -= 90; if (x < 236 && y < 250) x += 130; var e = S('path', { class: 'pre-tuft', fill: 'none', 'stroke-width': 1.7, d: 'M-4 0q-1 -5 -4 -7M0 0q0 -6 1 -10M3 0q1 -5 5 -7' }, g); o.tufts.push([e, x, y, hash(i, 9)]); }
    for (i = 0; i < 14; i++) { y = CY - 62 + i * 11; q = span(y); x = q[0] + hash(i, 21) * (q[1] - q[0]); if (x < 236 && y < 250) x += 130; o.flowers.push(S('circle', { cx: x, cy: y, r: 2.4, fill: ['#fff', '#ffd64d', '#f49ac1'][i % 3] }, g)); }
    [[112, 196, 1], [140, 178, 1.15], [172, 166, 1], [88, 222, 0.85], [250, 158, 0.8], [392, 152, 0.8], [420, 158, 0.95], [526, 206, 0.95], [550, 226, 0.8]].forEach(function (t, n) {
      var h = S('g', { transform: 'translate(' + t[0] + ' ' + t[1] + ') scale(' + t[2] + ')' }, g); S('ellipse', { cx: 4, cy: 1, rx: 17, ry: 5, fill: '#0b1830', opacity: 0.2 }, h);
      S('path', { d: 'M-3 0L-2 -16H2L3 0z', class: 'pre-trunk' }, h);
      o.trees.push([S('path', { d: n % 2 ? 'M0 -52L14 -28H8L17 -12H-17L-8 -28H-14z' : 'M-15 -18a11 11 0 0 1 2 -19a14 14 0 0 1 27 0a11 11 0 0 1 2 19a14 9 0 0 1 -31 0z' }, h), n % 2]);
      S('path', { d: n % 2 ? 'M0 -52L-14 -28H-8L-17 -12H-9L-2 -30z' : 'M-15 -18a11 11 0 0 1 2 -19a14 14 0 0 1 9 -9q-8 14 -4 33z', fill: '#fff', opacity: 0.16 }, h);
    });
    // jetty
    S('path', { d: 'M560 292L606 312V322L560 302z', class: 'pre-wood2' }, g); S('path', { d: 'M560 292L570 286L616 306L606 312z', class: 'pre-wood1' }, g);
    [[574, 300], [592, 308], [606, 314]].forEach(function (p) { S('rect', { x: p[0], y: p[1], width: 4, height: 15, class: 'pre-wood2' }, g); });
    // rabbits and foxes, from the back of the island to the front
    var list = [];
    for (i = 0; i < NR; i++) list.push({ fox: 0, i: i, y: CY - 72 + 154 * ((i * 0.618 + 0.45) % 1), h: (i * 0.755 + 0.2) % 1 });
    for (i = 0; i < NF; i++) list.push({ fox: 1, i: i, y: CY - 62 + 146 * ((i * 0.618 + 0.2) % 1), h: (i * 0.755 + 0.62) % 1 });
    list.sort(function (a, b) { return a.y - b.y; }).forEach(function (a) {
      var w = span(a.y); a.lo = w[0]; a.hi = w[1]; if (a.y < 252) a.lo = Math.max(a.lo, a.y < 215 ? 190 : 140); if (a.y > 188 && a.y < 222) a.hi = Math.min(a.hi, 404);
      a.home = a.lo + (a.hi - a.lo) * a.h; a.k = (0.72 + (a.y - 175) / 300) * (a.fox ? 0.82 : 0.64); a.e = S('use');
    });
    o.beasts = list.reverse(); o.foxes = list.filter(function (a) { return a.fox; });
    for (i = 0; i < 4; i++) { var pg = S('g', { opacity: 0 }, g); [[-7, 0, 6], [6, -2, 7], [0, -8, 6], [1, 3, 5]].forEach(function (c) { S('circle', { cx: c[0], cy: c[1], r: c[2], fill: '#fff', stroke: '#c9b79a', 'stroke-width': 0.8 }, pg); }); o.puffs.push(pg); }
    o.tint = S('rect', { x: 0, y: 97, width: 640, height: 303, opacity: 0 }, g);
    // the boat
    o.boat = S('g', null, g);
    o.crew = S('g', null, o.boat); [[-14, -5], [12, -5]].forEach(function (c) { S('use', { href: '#pre-f0', transform: 'translate(' + c[0] + ' ' + c[1] + ') scale(-.8 .8)' }, o.crew); });
    S('path', { d: 'M-36 -10H36L28 7Q26 10 22 10H-22Q-27 10 -29 7z', fill: '#c23b4a', stroke: '#7b1f2b', 'stroke-width': 1.2 }, o.boat); S('path', { d: 'M-36 -10H36L34 -5H-34z', fill: '#fff' }, o.boat); S('path', { d: 'M-34 11q8 -4 17 0t17 0t17 0t17 0', stroke: '#fff', 'stroke-width': 2, fill: 'none', opacity: 0.8 }, o.boat);
    // the rain cloud
    for (i = 0; i < 20; i++) o.rain.push(S('path', { d: 'M0 0l-3 11', stroke: '#2f86c9', 'stroke-width': 2 }, g));
    o.cloud = S('g', null, g);
    o.cbody = S('path', { d: 'M-50 20a19 19 0 0 1 -2 -37a25 25 0 0 1 42 -19a30 30 0 0 1 50 11a22 22 0 0 1 11 45z', stroke: '#55708c', 'stroke-opacity': 0.5, 'stroke-width': 1.5, filter: 'url(#ll-shadow)' }, o.cloud);
    S('path', { d: 'M-52 -12a25 25 0 0 1 42 -20a30 30 0 0 1 38 -4q-30 2 -40 16q-20 -6 -40 8z', fill: '#fff', opacity: 0.5 }, o.cloud);
    o.mm = K.txt(o.cloud, 0, 4, '', null, 'font-size:17px;font-weight:800;fill:#12304a');
    // signs
    S('rect', { x: 536, y: 12, width: 94, height: 42, rx: 9, class: 'pre-sign', 'stroke-width': 1.5, filter: 'url(#ll-shadow)' }, g);
    o.year = K.txt(g, 574, 30, '', 'pre-ink', 'font-size:15px;font-weight:800'); o.season = K.txt(g, 574, 47, '', 'pre-mut', 'font-size:13px;font-weight:700');
    o.ring = [0, 1, 2, 3].map(function (n) { var a = (n * 90 - 90) * Math.PI / 180 + 0.09, b = a + Math.PI / 2 - 0.18; return S('path', { d: 'M' + (615 + 8 * Math.cos(a)) + ' ' + (33 + 8 * Math.sin(a)) + 'A8 8 0 0 1 ' + (615 + 8 * Math.cos(b)) + ' ' + (33 + 8 * Math.sin(b)), fill: 'none', stroke: ['#4caf50', '#f2b705', '#e0702a', '#6fa8dc'][n], 'stroke-width': 4 }, g); });
    S('rect', { x: 8, y: 308, width: 112, height: 54, rx: 10, class: 'pre-sign', 'stroke-width': 1.5 }, g);
    S('use', { href: '#pre-r0', transform: 'translate(24 332) scale(.72)' }, g); o.key = K.txt(g, 42, 331, '', 'pre-ink', 'font-size:14px;font-weight:700', 'start');
    S('use', { href: '#pre-f0', transform: 'translate(29 354) scale(.66)' }, g); K.txt(g, 50, 354, '= 1 fox', 'pre-ink', 'font-size:14px;font-weight:700', 'start');
    o.bar = S('g', null, g); S('rect', { x: 8, y: 368, width: 624, height: 27, rx: 13, fill: '#1e293b' }, o.bar); o.say = K.txt(o.bar, 320, 386.5, '', null, 'font-size:15px;font-weight:700;fill:#fff');
    var lab = g.closest && g.closest('.lab'), auto = lab && lab.querySelector('.lab-auto span'); if (auto) auto.textContent = 'Record every year';
    o.end = o.bar; return o;
  }

  function place(a, clock) {
    var T = a.fox ? 3.6 + 2 * hash(a.i, 5) : 2.8 + 2.6 * hash(a.i, 6), u = (clock + 9 * hash(a.i, 8)) / T, k = Math.floor(u), f = u - k, far = a.fox ? 120 : 42;
    function at(n) { return Math.max(a.lo, Math.min(a.hi, a.home + (hash(a.i + (a.fox ? 300 : 0), n % 997) - 0.5) * 2 * far)); }
    var x0 = at(k), x1 = at(k + 1), run = f < 0.5, e = run ? f * 2 : 1, x, hops = Math.max(1, Math.round(Math.abs(x1 - x0) / 15)), up = 0, pose;
    e = e * e * (3 - 2 * e); x = x0 + (x1 - x0) * e;
    if (Math.abs(x1 - x0) < 4 || !clock) run = false;
    if (a.fox) { pose = run ? 'f' + (1 + Math.floor(clock * 7 + a.i) % 2) : 'f0'; } else { up = run ? Math.abs(Math.sin(Math.PI * hops * e)) * 6 : 0; pose = up > 2 ? 'r1' : 'r0'; }
    return { x: x, y: a.y - up, dir: x1 < x0 ? -1 : 1, pose: pose };
  }
  function cloudX(rain) { return 92 + (rain - 300) / 600 * 236; }

  function bench(g, s, p, ctx) {
    ctx = ctx || {};
    if (!W || W.root !== g || W.end.parentNode !== g) { W = build(g); V = {}; }
    while (g.lastChild !== W.end) g.removeChild(g.lastChild);   // the lens ring that the engine adds
    var clock = ctx.clock || 0, o = W, dark = document.documentElement.classList.contains('dark'), i, q, dt = clock ? Math.min(0.1, Math.max(0, clock - (V.t || 0))) : 9, soft = 1 - Math.exp(-dt / 0.15);
    var left = Math.max(0.05, 1 - 0.9 * s.R / limit(s.rain)), frac = s.n % N / N, sn = Math.min(3, Math.floor(frac * 4 + 1e-6)), wet = (s.rain - 300) / 600;
    if (V.g == null || !clock) { V.g = left; V.se = [1, 0, 0, 0]; }
    V.t = clock; V.g += (left - V.g) * soft; for (i = 0; i < 4; i++) V.se[i] += ((i === sn ? 1 : 0) - V.se[i]) * soft;
    var lush = Math.round(V.g * 50) / 50, key = lush + '/' + s.rain + '/' + dark;
    if (V.key !== key) {
      V.key = key; var col = mix(dark ? '#77613a' : '#d3ae68', dark ? '#2f7040' : '#7fc558', Math.pow(lush, 0.65));
      o.field.setAttribute('fill', col); o.hill.setAttribute('fill', mix(col, dark ? '#16301f' : '#4d8f3a', 0.28));
      o.bare.forEach(function (e, n) { e.setAttribute('opacity', (Math.max(0, Math.min(1, (0.6 - lush + 0.3 * (hash(n, 4) - 0.5)) * 2)) * 0.55).toFixed(2)); });
      o.tufts.forEach(function (t) { var h = Math.max(0, Math.min(1, (lush + 0.06 - t[3] * 0.55) * 2.4)) * (0.75 + 0.6 * wet), yes = h > 0.08 && t[3] < 0.55 + 0.5 * wet; t[0].setAttribute('display', yes ? 'inline' : 'none'); if (yes) t[0].setAttribute('transform', tr(t[1], t[2]) + ' scale(' + (0.7 + 0.5 * h).toFixed(2) + ' ' + (0.3 + h).toFixed(2) + ')'); });
      o.flowers.forEach(function (e, n) { e.setAttribute('display', lush > 0.45 + 0.03 * n ? 'inline' : 'none'); });
    }
    var se = V.se, leaf = mix(mix(mix('#8ccf5a', '#4f9e3c', se[1]), '#d98a32', se[2] * 0.8), '#8fa39a', se[3] * 0.6), fir = mix('#2f7d4a', '#5b8f86', se[3] * 0.5);
    if (dark) { leaf = mix(leaf, '#0c1c2c', 0.45); fir = mix(fir, '#0c1c2c', 0.45); }
    o.trees.forEach(function (t) { put(t[0], 'fill', t[1] ? fir : leaf); });
    put(o.tint, 'fill', mix(mix('#fff3b0', '#ff9a3c', se[2]), '#cfe2ff', se[3])); put(o.tint, 'opacity', (0.07 * se[1] + 0.1 * se[2] + 0.16 * se[3]).toFixed(3));
    o.waves.forEach(function (w, n) { w[0].setAttribute('transform', tr((w[1] + clock * (3 + n % 3)) % 680 - 20, w[2] + Math.sin(clock + n) * 1.5)); });
    o.foam.setAttribute('opacity', (0.6 + 0.3 * Math.sin(clock * 1.3)).toFixed(2));
    [0, 1].forEach(function (n) { o.sky.childNodes[n].setAttribute('transform', tr((n * 330 + 300 + clock * (3 + n)) % 720 - 40, 34 + n * 30) + ' scale(' + (0.9 - n * 0.25) + ')'); });
    // animals, from the front to the back; rabbits sit in pairs
    var nf = Math.round(s.F), un = unit(Math.round(s.R), nf), nr = Math.ceil(Math.round(s.R) / un), next = o.puffs[0];
    text(o.key, '= ' + un + (un > 1 ? ' rabbits' : ' rabbit'));
    o.beasts.forEach(function (a) {
      var two = !a.fox && nr > a.i * 2 + 1, on = a.fox ? a.i < nf : nr > a.i * 2;
      if (!on) { if (a.e.parentNode) g.removeChild(a.e); return; }
      if (!a.e.parentNode) g.insertBefore(a.e, next);
      next = a.e; var m = place(a, clock); put(a.e, 'href', '#pre-' + (two ? m.pose.replace('r', 'p') : m.pose));
      a.e.setAttribute('transform', tr(m.x, m.y) + ' scale(' + (m.dir * a.k).toFixed(3) + ' ' + a.k.toFixed(3) + ')');
    });
    // a catch: a small puff in front of a fox
    var hunt = ctx.running && clock && nf ? Math.min(1, rates(s.R, s.F, s.rain).eaten / 500) : 0;
    o.puffs.forEach(function (e, n) {
      var u = clock / 0.9 + n * 0.25, k = Math.floor(u), f = u - k, yes = hash(n, k % 991) < hunt;
      put(e, 'opacity', yes ? ((1 - f) * 0.9).toFixed(2) : 0); if (!yes) return;
      var on = o.foxes.filter(function (a) { return a.i < nf; }), a = on[Math.floor(hash(k % 991, n + 3) * on.length)], m = place(a, (k - n * 0.25) * 0.9 + 0.01);
      e.setAttribute('transform', tr(m.x + m.dir * 26, m.y - 8 - f * 8) + ' scale(' + (0.5 + f * 0.8).toFixed(2) + ')');
    });
    // cloud and rain
    var cx = cloudX(s.rain), ck = 0.82 + 0.3 * wet, nRain = Math.round(6 + 14 * wet);
    o.cloud.setAttribute('transform', tr(cx, 58 + Math.sin(clock * 0.9) * 1.5) + ' scale(' + ck.toFixed(3) + ')');
    put(o.cbody, 'fill', mix(dark ? '#c3d0e4' : '#ffffff', dark ? '#8197b8' : '#a9bfd6', wet)); text(o.mm, s.rain + ' mm');
    o.rain.forEach(function (e, n) {
      var f = (clock * 1.5 + hash(n, 61)) % 1, on = n < nRain; put(e, 'display', on ? 'inline' : 'none');
      if (on) { e.setAttribute('transform', tr(cx + (hash(n, 62) - 0.5) * 92 * ck - f * 20, 82 + f * 96)); e.setAttribute('opacity', (0.85 * (1 - f * f)).toFixed(2)); }
    });
    // the boat
    if (!s.ev) { V.ev = 0; V.at = -99; } else if (V.ev !== s.ev.k) { V.ev = s.ev.k; V.at = clock; }
    var since = clock ? clock - V.at : 99, id = s.ev && s.ev.id, go = Math.min(1, since / 2.4), bx = 0;
    go = go * go * (3 - 2 * go);
    if (id === 'sick') id = V.was; else V.was = id;
    if (id === 'boat') bx = (1 - go) * 120; if (id === 'take') bx = go * 120;
    o.boat.setAttribute('transform', tr(588 + bx, 336 + Math.sin(clock * 1.6) * 1.6));
    put(o.crew, 'display', (id === 'take' || (id === 'boat' && go < 0.98)) ? 'inline' : 'none');
    text(o.say, say(s)); text(o.year, 'Year ' + s.c.y);
    put(o.year, 'y', ctx.running ? 39 : 30); text(o.season, ctx.running ? '' : ['spring', 'summer', 'autumn', 'winter'][sn]);
    ACTS.forEach(function (q) { if (q._btn) q._btn.disabled = !can(s, q.id); });
    o.ring.forEach(function (e, n) { put(e, 'opacity', n === sn ? 1 : 0.28); });
  }

  function frame(P, s, p, dt, w, h, g, cs) {
    P.t += dt;
    var css = function (n, d) { return (cs && cs.getPropertyValue(n).trim()) || d; }, ink = css('--lab-ink', '#223'), mut = css('--lab-muted', '#667'), card = css('--lab-card', '#fff'), L = s.last, now = L ? s.from : s.c, GR = '#15803D', GY = '#64748b', HOT = '#B91C1C', B15 = 'bold 15px sans-serif', B13 = 'bold 13px sans-serif', i;
    var rx = 180, ry = 62, fy = 186;
    function t(x, y, str, f, col, al) { g.fillStyle = col || ink; g.font = f; g.textAlign = al || 'center'; g.fillText(str, x, y); }
    function arrow(x0, y0, x1, y1, wd, col) {
      var a = Math.atan2(y1 - y0, x1 - x0), hd = wd / 2 + 7, bx = x1 - Math.cos(a) * hd, by = y1 - Math.sin(a) * hd; g.strokeStyle = col; g.lineWidth = wd; g.lineCap = 'butt'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(bx, by); g.stroke();
      g.fillStyle = col; g.beginPath(); g.moveTo(x1, y1); g.lineTo(bx + Math.sin(a) * hd, by - Math.cos(a) * hd); g.lineTo(bx - Math.sin(a) * hd, by + Math.cos(a) * hd); g.closePath(); g.fill();
    }
    function wide(n, full) { return L ? Math.max(2, Math.min(22, n / full * 22)) : 5; }
    function num(sign, n) { return L ? sign + n : '?'; }
    arrow(24, ry, 130, ry, wide(L && L.born, 1600), GR); arrow(230, ry, 338, ry, wide(L && L.died + L.sick, 1600), GY);
    arrow(24, fy, 136, fy, wide(L && L.fborn, 24), GR); arrow(224, fy, 338, fy, wide(L && L.fdied, 24), GY);
    arrow(rx, ry + 34, rx, fy - 32, wide(L && L.eaten, 800), RED);
    t(72, ry - 20, num('+', L && L.born) + ' born', B15); t(288, ry - 20, num('\u2212', L && L.died + L.sick) + ' died', B15);
    t(288, ry + 28, L && L.sick ? L.sick + ' of them: disease' : 'hunger, cold, age', '12.5px sans-serif', mut);
    t(72, fy - 20, num('+', L && L.fborn) + ' born', B15); t(288, fy - 20, num('\u2212', L && L.fdied) + ' died', B15);
    if (L && L.ship) t(288, fy + 28, (L.ship > 0 ? '+' + L.ship : '\u2212' + -L.ship) + ' by boat', B13, mut);
    t(rx + 20, 126, num('\u2212', L && L.eaten) + ' eaten', B15, null, 'left');
    [[ry, 'rabbits', now.R, BLUE], [fy, 'foxes', now.F, RED]].forEach(function (n) { K.rr(g, rx - 46, n[0] - 32, 92, 62, 16); g.fillStyle = card; g.fill(); g.strokeStyle = n[3]; g.lineWidth = 3; g.stroke(); t(rx, n[0] + 1, String(n[2]), 'bold 24px sans-serif'); t(rx, n[0] + 20, n[1], B13, mut); });
    // ten parts of food energy
    var flow = L ? L.eaten > 0 : s.F > 0 && s.R > 0, by = 256;
    for (i = 0; i < 10; i++) {
      var x = 24 + i * 31.4, u = (P.t * 0.4 + i * 0.37) % 1;
      K.rr(g, x, by, 28, 16, 4); g.fillStyle = i ? 'rgba(185,28,28,' + (flow ? 0.24 : 0.1) + ')' : RED; g.fill(); g.strokeStyle = i ? HOT : RED; g.lineWidth = 1; g.stroke();
      if (flow && i) { g.strokeStyle = HOT; g.globalAlpha = 0.7 * (1 - u); g.lineWidth = 2; g.beginPath(); for (var k = 0; k < 14; k++) g.lineTo(x + 14 + Math.sin(k * 0.55 + P.t * 3) * 3, by - 3 - u * 8 - k); g.stroke(); g.globalAlpha = 1; }
    }
    t(24, by + 33, '1/10 of the food: new fox', B13, null, 'left'); t(335, by + 33, '9/10: heat and waste', B13, null, 'right');
    if (!L) return 'Press Start. After each year you see who was born, who was eaten and who died.';
    return 'Year ' + s.c.y + ': ' + why(s) + (L.eaten ? ' About ' + EAT + ' eaten rabbits make one new fox, so there are always far fewer foxes.' : '');
  }
  function can(s, id) { return s.n > 0 && s.n < YEARS * N && (id === 'take' ? s.F > 0 : id === 'sick' ? s.R >= 2 : s.F <= 38); }
  var ACTS = [{ id: 'take', label: 'Take all foxes away' }, { id: 'boat', label: 'Bring 4 foxes' }, { id: 'sick', label: 'Rabbit disease' }];

  root.LLLab.register('predator-prey', {
    title: 'Predators and prey on an island',
    mode: 'timed', maxTime: YEARS + 0.5, autoRecordEvery: 1,
    controls: [
      { id: 'foxes', label: 'Foxes at the start', type: 'range', min: 0, max: 40, step: 2, value: 4, unit: 'foxes' },
      { id: 'rabbits', label: 'Rabbits at the start', type: 'range', min: 50, max: 1000, step: 50, value: 300, unit: 'rabbits' }
    ],
    actions: ACTS, vary: true, say: say,
    canAct: can,
    init: function (p, r) { var s = create(+p.rabbits, +p.foxes, r); if (V.rain) { s.rain = V.rain; V.rain = 0; } return s; },
    step: step,
    act: act,
    drag: function (s) {
      return [{ id: 'rain', x: cloudX(s.rain), y: 54, size: 72, label: 'Rain on the island in one year', value: s.rain, min: 300, max: 900, step: 50, text: s.rain + ' millimetres a year', rearm: true, toValue: function (x) { return 300 + (x - 92) / 236 * 600; } }];
    },
    set: function (s, id, v) { s.rain = v; if (s.n >= YEARS * N) V.rain = v; return s; },   // kept for the next run
    readings: function (s) { return { year: s.c.y, R: s.c.R, F: s.c.F, grass: grass(s.c.R, s.rain), rain: s.rain, change: s.change, F25: s.c.F * SHOW }; },
    readoutText: function (r) { return 'Year ' + r.year + '. ' + r.R + ' rabbits, ' + r.F + ' foxes. Grass left: ' + r.grass + '%. Rain: ' + r.rain + ' mm a year.'; },
    columns: [{ key: 'year', label: 'Year', dp: 0, color: '#475569' }, { key: 'R', label: 'Rabbits', dp: 0, color: BLUE }, { key: 'F', label: 'Foxes', dp: 0, color: RED }, { key: 'grass', label: 'Grass left (%)', dp: 0, color: '#15803D' }, { key: 'rain', label: 'Rain (mm)', dp: 0 }, { key: 'change', label: 'Change' }],
    tiles: ['year', 'R', 'F', 'grass'],
    graph: { x: 'year', xLabel: 'Time (years)', yLabel: 'Rabbits, or foxes × ' + SHOW, lines: [{ key: 'R', label: 'Rabbits (full line)', color: BLUE }, { key: 'F25', label: 'Foxes × ' + SHOW + ' (dotted line): 500 on the axis means 20 foxes', color: RED, dash: '3 3' }],
      xMax: function () { return YEARS; }, yMax: function () { return 1000; }, series: function (p) { return p.rabbits + ' rabbits, ' + p.foxes + ' foxes'; } },
    challenges: [
      { text: 'Find a start that keeps the island calm: from year 0 to year 20, every count is between 150 and 650 rabbits, and the foxes live too. Leave the rain at 600 mm.', hint: 'Look at a graph with big waves. Which numbers lie in the middle of the waves, for the rabbits and for the foxes? Start there. Good and bad years change each run, so test a good start twice.', done: 'Near 350 rabbits and 12 foxes, about as many animals are born as are lost. Ecologists call this a balance.', test: steady },
      { text: 'No foxes: find the largest number of rabbits that the island can feed. Then lower this limit without a fox and without a disease.', hint: 'What do the rabbits need, and what does that need? Wait until the rabbit number is steady for four years, both times.', done: 'The grass sets the limit. Half the rain grows half the grass, and that feeds half the rabbits.', test: limits },
      { text: 'Start with 0 foxes. Bring them back with one boat, so that the foxes reach their first peak in year 20 (one year early or late is fine). Say the year of the boat before you press.', hint: 'Do a test run first: send a boat after year 2 and count the years from the boat to the peak of the foxes.', done: 'Foxes need years to raise enough young. The rabbits are already falling when the foxes peak.', test: rescue }
    ],
    notes: 'Model: rabbits are born, go hungry when the grass runs out, and are caught by foxes that can only eat so much. About 40 rabbits feed one new fox. The one tenth is a rule of thumb; a real fox keeps less. Each year is up to 5% better or worse than normal, so two groups with the same settings get different numbers. Fewer than 2 animals cannot have young, so they die out. On a real island foxes also eat mice, beetles and fruit, rabbits can hide, animals breed mostly in spring, and nobody can count every rabbit. The numbers are believable, but they do not come from one real island.',
    ambient: true,
    bench: bench,
    particles: {
      focus: null,
      title: 'one year in numbers',
      aria: 'A flow diagram for one year. Arrows show how many rabbits were born, eaten and died, and how many foxes were born and died. Ten boxes show that one part of the food energy becomes fox and nine parts are used or lost',
      legend: [{ color: '#15803D', label: 'Born' }, { color: RED, label: 'Eaten by foxes' }, { color: '#64748b', label: 'Died in other ways' }],
      init: function () { return { t: 0 }; },
      frame: frame
    }
  });
})(typeof window !== 'undefined' ? window : this);
