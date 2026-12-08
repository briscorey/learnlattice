/* Mixed algebra practice (interleaved revision): one sheet that mixes questions from the six live algebra skills.
 No maths of its own: every question, answer, worked solution and online hint comes from that skill's own generator
 (its templates at the same level, its make(), its check()); this file only chooses which skill goes where.
 - bronze, silver and gold use each skill's own bronze, silver and gold
 - the teacher picks the skills (default all six); the choice is in the sheet code (-135) and the link (?mix=135)
 - questions are dealt in rounds (every chosen skill once per round, in a new order), so no two neighbours come from
   the same skill once two or more are chosen, and the counts differ by at most one
 - versions B to D keep the same skill and template at each position, with different numbers (like every skill)
 - each question carries a coloured tag (q.tag): Expand, Factorise, Solve, Expand and solve, Simplify, Substitute
 Browser: the page loads engine.js and this file; this file then loads the chosen skills' scripts and styles
 (versioned URLs in data-mix-files, written by layouts/partials/worksheets/mix-files.html) and registers when they are in.
 Node (tests, pins, sample pack): it requires the six skill files. Tests: tests/worksheets-mixed.test.js */
(() => {
'use strict';
var node = typeof module !== 'undefined' && module.exports;
var L = node ? require('./engine.js') : window.LLWS;
var me = !node && document.currentScript;
// [skill id, tag, what the tag asks]: the position (1 to 6) is the skill's digit in codes and its colour class wsm-tN
var PARTS = [
  ['expanding-brackets', 'Expand', 'multiply out the brackets (and simplify)'],
  ['factorising', 'Factorise', 'take out the highest common factor'],
  ['solving-equations', 'Solve', 'find the value of the letter'],
  ['equations-with-brackets', 'Expand and solve', 'multiply out, then solve'],
  ['simplifying-expressions', 'Simplify', 'collect like terms'],
  ['substitution', 'Substitute', 'put the numbers in and work it out']
];
var ALL = PARTS.map((p, i) => String(i + 1)).join('');
var LV = L.LEVELS, clampN = n => Math.max(6, Math.min(30, Math.round(+n || 12)));

// '531' -> '135' (digits 1 to PARTS.length); nothing chosen, or all -> '' (the default, left out of codes and links)
function mix(s) {
  var d = String(s || '').replace(new RegExp('[^1-' + PARTS.length + ']', 'g'), '').split('').filter((c, i, a) => a.indexOf(c) === i).sort().join('');
  return d === ALL ? '' : d;
}
// the skills a sheet mixes, in PARTS order; a skill whose script did not load is left out
function chosen(m) {
  var d = mix(m) || ALL, out = [];
  for (var i = 0; i < PARTS.length; i++) if (d.indexOf(String(i + 1)) >= 0 && L.skills[PARTS[i][0]]) out.push(i);
  return out.length ? out : PARTS.map((p, i) => i).filter(i => L.skills[PARTS[i][0]]);
}
// n positions dealt in rounds: each round is every chosen skill once in a fresh order, and a round never starts with
// the skill that ended the last one, so neighbours always differ when two or more skills are chosen
function deal(idx, n, r) {
  var out = [];
  while (out.length < n) {
    var p = idx.slice(), j, t;
    for (var i = p.length - 1; i > 0; i--) { j = Math.floor(r() * (i + 1)); t = p[i]; p[i] = p[j]; p[j] = t; }
    if (p.length > 1 && p[0] === out[out.length - 1]) { j = 1 + Math.floor(r() * (p.length - 1)); t = p[0]; p[0] = p[j]; p[j] = t; }
    out = out.concat(p.slice(0, n - out.length));
  }
  return out;
}
const tag = (i, inner) => `<span class="wsm-tag wsm-t${i + 1}">${inner || PARTS[i][1]}</span>`;

function sheet(o) {
  var level = LV.indexOf(o.level) >= 0 ? o.level : 'bronze', n = clampN(o.n), m = mix(o.mix);
  var vi = Math.max(0, 'ABCD'.indexOf(o.ver || 'A')), idx = chosen(m), key = o.seed + ':' + level + ':mix' + (m || ALL);
  var tr = L.rng(key + ':t'), r = L.rng(key + ':' + vi);
  var where = deal(idx, n, tr), plan = where.map(k => tr.weighted(L.skills[PARTS[k][0]].levels[level].templates));
  var qs = [], seen = {}, count = {};
  where.forEach((k, i) => {
    var sk = L.skills[PARTS[k][0]], gens = sk.levels[level].templates, q = null, tries = 0;
    while (tries < 200) {
      q = sk.make(gens[tries < 60 ? plan[i] : r.weighted(gens)].make(r), level);
      if (q && !seen[k + ':' + q.text]) break;
      tries++;
    }
    seen[k + ':' + q.text] = 1;
    q.num = i + 1; q.skill = sk.id; q.part = k + 1; q.tag = tag(k) + ' '; q.tagText = PARTS[k][1];
    q.equation = !!sk.equation;
    count[k] = (count[k] || 0) + 1;
    qs.push(q);
  });
  var ver = 'ABCD'[vi];
  return {
    skill: 'mixed', seed: o.seed, level, n, ver, mix: m, parts: idx.map(k => PARTS[k][0]),
    code: o.seed + '-' + 'BSG'[LV.indexOf(level)] + n + '-' + ver + (m ? '-' + m : ''),
    intro: '<p class="wsm-legend"><span class="wsm-legend-h">In this mix</span>' +
      idx.map(k => tag(k, PARTS[k][1] + ' <b>×' + (count[k] || 0) + '</b>')).join('') + '</p>',
    questions: qs
  };
}

var lvl = (label, desc) => ({ label, desc, templates: [] });
var MIXED = {
  id: 'mixed',
  title: 'Mixed algebra practice',
  instruction: {
    bronze: 'Each coloured tag tells you what to do.',
    silver: 'Each coloured tag tells you what to do. Watch the signs.',
    gold: 'Each coloured tag tells you what to do. Give exact answers: fractions are fine.'
  },
  tip: 'Type expressions like <kbd>6x + 15</kbd>, <kbd>3(2x + 5)</kbd> or <kbd>x^2</kbd>, and values like <kbd>x = 5</kbd>, <kbd>-3</kbd> or <kbd>5/2</kbd>.',
  levels: { bronze: lvl('Bronze', 'each skill at bronze'), silver: lvl('Silver', 'each skill at silver'), gold: lvl('Gold', 'each skill at gold') },
  mix, sheet, parts: PARTS, util: { deal, chosen }
};

if (node) { PARTS.forEach(p => require('./' + p[0] + '.js')); L.register(MIXED); return; }
// browser: load the skill scripts and styles the page lists (only those not already on the page), then register
var src = {};
try { src = JSON.parse((me && me.getAttribute('data-mix-files')) || '{}'); } catch (e) { /* no list: use what is loaded */ }
var wait = [];
PARTS.forEach(p => {
  var s = src[p[0]];
  if (!s || L.skills[p[0]]) return;
  if (s.css) {
    var ln = document.createElement('link');
    ln.rel = 'stylesheet'; ln.href = s.css;
    wait.push(new Promise(ok => { ln.onload = ln.onerror = ok; }));
    document.head.appendChild(ln);
  }
  var sc = document.createElement('script');
  sc.src = s.js; sc.async = false;
  wait.push(new Promise(ok => { sc.onload = sc.onerror = ok; }));
  document.head.appendChild(sc);
});
Promise.all(wait).then(() => L.register(MIXED));
})();
