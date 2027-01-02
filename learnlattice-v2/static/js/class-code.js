/* Class results without logins: the short result code, and everything the three pages that use it share.
     /worksheets/.../online/?class=1   a student types answers      (worksheets/engine.js)
     /students/quiz/                   a student taps answers       (class-quiz.js)
     /class-results/                   the teacher reads the codes  (class-results.js)
   A code such as K7F-2MPQ holds what happened in each question of ONE quiz. It holds no name, and nothing is sent anywhere.
   "Set" below means one quiz: {k: 'w' | 't', id, seed, level, n, ver, mix}. Both sides build its questions from the seed.
     k 'w'  a worksheet skill. Each question is 0 not yet, 1 right after a hint, 2 right first time
     k 't'  review questions. Each question is 0 no answer, 1 right first time, 2 to 4 the first wrong answer that was tapped
   The code also carries a check, made from the set and its question texts, so a typing mistake, a code from another quiz or a
   quiz that has changed is refused and never shown as a wrong result. Two students with equal results get different codes.
   Plain JS. Browser: window.LLClass. Node (tests/class_code.test.js): module.exports. */
(function (root) {
'use strict';
var ALPHA = '23456789ABCDEFGHJKMNPQRSTVWXYZ', B30 = BigInt(30), LEVELS = ['bronze', 'silver', 'gold'], SALT = 8, ROOM = 2000;
function hash(s) { for (var h = 2166136261, i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return h >>> 0; }
function pow(b, n) { return BigInt(b) ** BigInt(n); }

/* how long a code is, and how much room is left for the check */
function size(base, n) {
  var all = pow(base, n), L = 4, t = pow(30, 4);
  while (t / all < BigInt(ROOM)) { t *= B30; L++; }
  return {L: L, all: all, room: Number(t / all > BigInt(1e6) ? BigInt(1e6) : t / all), top: t};
}
function shift(key, i) { return hash(key + '|' + i) % 30; }
function encode(key, base, states, salt) {
  var n = states.length, z = size(base, n), v = BigInt(0), s = '', C = Math.floor(z.room / SALT);
  states.forEach(function (x) { v = v * BigInt(base) + BigInt(x); });
  salt = (salt == null ? Math.floor(Math.random() * SALT) : salt) % SALT;
  var tag = salt * C + hash(key + '#' + v + '#' + salt) % C;
  v = v * BigInt(z.room) + BigInt(tag);
  for (var i = 0; i < z.L; i++) { s = ALPHA[(Number(v % B30) + shift(key, i)) % 30] + s; v /= B30; }
  return split(s);
}
function split(s) { var h = Math.ceil(s.length / 2); return s.length < 6 ? s : s.length > 9 ? s.replace(/(.{4})(?=.)/g, '$1-') : s.slice(0, h) + '-' + s.slice(h); }
function clean(s) { return String(s).toUpperCase().replace(/[^0-9A-Z]/g, ''); }
function decode(key, base, n, code) {
  var z = size(base, n), c = clean(code), v = BigInt(0), out = [], C = Math.floor(z.room / SALT), i, x;
  if (c.length !== z.L) return null;
  for (i = 0; i < z.L; i++) { x = ALPHA.indexOf(c[i]); if (x < 0) return null; v = v * B30 + BigInt((x - shift(key, z.L - 1 - i) + 30) % 30); }
  var tag = Number(v % BigInt(z.room)), salt = Math.floor(tag / C); v /= BigInt(z.room);
  if (v >= z.all || salt >= SALT || tag !== salt * C + hash(key + '#' + v + '#' + salt) % C) return null;
  for (i = 0; i < n; i++) { out.unshift(Number(v % BigInt(base))); v /= BigInt(base); }
  return out;
}

/* ── a quiz ── */
function num(x, lo, hi, d) { x = Math.round(+x); return x >= lo && x <= hi ? x : d; }
function setOf(q) { // from the address of a page: ?w=percentages or ?t=body, with seed, level, n, ver, mix
  var k = q.get('t') ? 't' : q.get('w') ? 'w' : '', id = (q.get('t') || q.get('w') || '').toLowerCase(), seed = clean(q.get('seed') || '');
  if (!k || !/^[a-z0-9-]+$/.test(id)) return null;
  if (seed.length < 4 || seed.length > 8 || [].some.call(seed, function (c) { return ALPHA.indexOf(c) < 0; })) seed = '';
  return {k: k, id: id, seed: seed, level: LEVELS.indexOf(q.get('level')) < 0 ? 'bronze' : q.get('level'), n: num(q.get('n'), k === 'w' ? 6 : 5, k === 'w' ? 30 : 20, 10),
    ver: /^[A-D]$/.test(q.get('ver')) ? q.get('ver') : 'A', mix: String(q.get('mix') || '').replace(/\D/g, '')};
}
function query(s, student) {
  var p = ['seed=' + s.seed, 'level=' + s.level, 'n=' + s.n];
  if (s.k === 'w' && (student || s.ver !== 'A')) p.push('ver=' + s.ver);
  if (s.mix) p.push('mix=' + s.mix);
  return (student && s.k === 'w' ? '' : s.k + '=' + s.id + '&') + p.join('&') + (student && s.k === 'w' ? '&class=1' : '');
}
function newSeed() { for (var s = '', i = 0; i < 5; i++) s += ALPHA[Math.floor(Math.random() * 30)]; return s; }
function plain(h) { return String(h).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(); }
/* the key of a quiz: what it is and what it asks */
function keyOf(s, texts) { return [s.k, s.id, s.seed, s.level, texts.length, s.ver, s.mix, hash(texts.map(plain).join('\n'))].join(':'); }
/* review questions for a seed: the same ten for everybody, answers in the same order. L: games/engine.js with one pack */
function questions(L, s) {
  var pack = L.packs[s.id], deck = L.deck(pack, s.level, L.rng('class:' + s.seed + ':' + s.level)), out = [], i, q;
  for (i = 0; i < s.n; i++) {
    q = deck.next(); var wrong = q.raw.w.slice(0, 3).map(function (w) { return w[0]; });
    out.push({q: q.q, a: q.a, x: q.x, pic: q.pic, c: q.c, cat: (pack.cats.filter(function (c) { return c.id === q.c; })[0] || {}).name || '',
      opts: q.opts.map(function (o) { return {t: o.t, why: o.why || '', v: o.ok ? 1 : 2 + wrong.indexOf(o.t)}; })});
  }
  return out;
}

/* ── the teacher's list: one student a line, name and code in any order ("Amira K7F-2MPQ", "k7f2mpq, Amira") ── */
function read(key, base, n, text) {
  var L = size(base, n).L, rows = [], bad = [], ok = function (c) { return decode(key, base, n, c); };
  function add(name, c, s) {
    name = name.replace(/^[\s,;:.\-\u2013|]+|[\s,;:\-\u2013|=]+$/g, '').replace(/\s+/g, ' ').slice(0, 40); c = split(clean(c));
    for (var i = 0; name && i < rows.length; i++) if (rows[i].name.toLowerCase() === name.toLowerCase()) { rows[i] = {name: name, code: c, s: s, again: true}; return; }
    rows.push({name: name, code: c, s: s});
  }
  /* the code at the end (or the start) of a line: L letters, with spaces or hyphens between them */
  function tail(t) { for (var i = t.length, c = 0; i > 0; i--) if (/[0-9a-z]/i.test(t[i - 1])) { if (++c === L) return i - 1; } else if (!/[\s\-\u2013]/.test(t[i - 1]) && c) return -1; return -1; }
  function start(t) { for (var i = 0, c = 0; i < t.length; i++) if (/[0-9a-z]/i.test(t[i])) { if (++c === L) return i + 1; } else if (!/[\s\-\u2013]/.test(t[i]) && c) return -1; return -1; }
  String(text || '').split(/\r?\n/).forEach(function (line) {
    var t = line.replace(/[\s,;.]+$/, '').replace(/^[\s,;.]+/, ''), i, s; if (!/[0-9a-z]/i.test(t)) return;
    var bits = t.split(/[\s,;]+/), hit = bits.map(ok); // several codes on one line, no names
    if (bits.length > 1 && hit.every(Boolean)) return bits.forEach(function (b, j) { add('', b, hit[j]); });
    if ((i = tail(t)) >= 0 && (s = ok(t.slice(i)))) return add(t.slice(0, i), t.slice(i), s);
    if ((i = start(t)) > 0 && (s = ok(t.slice(0, i)))) return add(t.slice(i), t.slice(0, i), s);
    for (i = 0; i < bits.length; i++) if (hit[i]) return add(bits.slice(0, i).concat(bits.slice(i + 1)).join(' '), bits[i], hit[i]);
    bad.push(line.trim().slice(0, 60));
  });
  return {rows: rows, bad: bad, L: L};
}

/* ── what the codes say ── */
function first(k, v) { return k === 'w' ? v === 2 : v === 1; }
function stats(set, rows, n) {
  var m = rows.length, qs = [], i;
  for (i = 0; i < n; i++) {
    var c = [0, 0, 0, 0, 0]; rows.forEach(function (r) { c[r.s[i]]++; });
    var f = set.k === 'w' ? c[2] : c[1], none = c[0], mid = m - f - none, trap = 0;
    if (set.k === 't') [2, 3, 4].forEach(function (v) { if (c[v] > (trap ? c[trap] : 0)) trap = v; });
    qs.push({i: i, first: f, mid: mid, none: none, rate: m ? f / m : 0, trap: trap, trapN: trap ? c[trap] : 0});
  }
  var people = rows.map(function (r) { var f = r.s.filter(function (v) { return first(set.k, v); }).length; return {name: r.name, code: r.code, s: r.s, score: f, rate: n ? f / n : 0}; });
  return {n: n, m: m, qs: qs, people: people, mean: m ? people.reduce(function (t, p) { return t + p.rate; }, 0) / m : 0,
    hard: qs.slice().sort(function (a, b) { return a.rate - b.rate || a.i - b.i; }),
    groups: [people.filter(function (p) { return p.rate >= .8; }), people.filter(function (p) { return p.rate >= .5 && p.rate < .8; }), people.filter(function (p) { return p.rate < .5; })]};
}

/* the box a student sees at the end */
function panel(code) {
  return '<div class="cc"><p class="cc-k">Your result code</p><output class="cc-big">' + code + '</output><button type="button" data-copy="' + code + '">Copy my code</button><p>Write your <b>name and this code</b> where your teacher asks for it.<br>The code holds your answers only. It does not know who you are.</p></div>';
}
if (root.document) root.document.addEventListener('click', function (e) {
  var b = e.target.closest && e.target.closest('.cc [data-copy]'); if (!b || !navigator.clipboard) return;
  navigator.clipboard.writeText(b.getAttribute('data-copy')).then(function () { b.textContent = 'Copied'; }, function () {});
});

var API = {ALPHA: ALPHA, LEVELS: LEVELS, BASE: {w: 3, t: 5}, hash: hash, size: size, encode: encode, decode: decode, setOf: setOf, query: query, newSeed: newSeed, keyOf: keyOf, questions: questions, read: read, stats: stats, first: first, plain: plain, panel: panel};
if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.LLClass = API;
})(typeof window !== 'undefined' ? window : this);
