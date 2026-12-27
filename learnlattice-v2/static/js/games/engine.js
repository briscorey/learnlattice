/* LearnLattice games engine: one stage, one start screen, one way to explain a wrong answer, one end review.
   A game file calls LLG.game({...}); a question set calls LLG.pack({...}). Guide for authors: docs/games.md.
   Plain JS, no libraries, nothing sent anywhere. Browser: window.LLG. Node (tests): module.exports. */
(function (root) {
'use strict';
var LLG = {games: {}, packs: {}, W: 1200, H: 600, PW: 420, PH: 640};
var MINUS = '\u2212';
LLG.MINUS = MINUS;

/* ── seeded random numbers: the same class code gives the same game ─────────────────────────────── */
var ALPHA = '23456789ABCDEFGHJKMNPQRSTVWXYZ';
function hash(s) { for (var h = 2166136261, i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }
function rng(seed) {
  var a = hash(String(seed));
  function next() { a = (a + 0x6D2B79F5) >>> 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  next.int = function (lo, hi) { return lo + Math.floor(next() * (hi - lo + 1)); };
  next.pick = function (arr) { return arr[Math.floor(next() * arr.length)]; };
  next.shuffle = function (arr) { arr = arr.slice(); for (var i = arr.length - 1; i > 0; i--) { var j = Math.floor(next() * (i + 1)), t = arr[i]; arr[i] = arr[j]; arr[j] = t; } return arr; };
  next.sample = function (arr, n) { return next.shuffle(arr).slice(0, n); };
  next.chance = function (p) { return next() < p; };
  return next;
}
function newCode() { for (var s = '', i = 0; i < 4; i++) s += ALPHA[Math.floor(Math.random() * ALPHA.length)]; return s; }
LLG.rng = rng; LLG.newCode = newCode;

/* ── small maths typesetting: always these, never a / for a fraction or a hyphen for a minus ─────── */
LLG.num = function (n) { return String(n).replace(/^-/, MINUS); };
LLG.frac = function (t, b) { return '<span class="llg-fr"><span>' + LLG.num(t) + '</span><span>' + LLG.num(b) + '</span></span>'; };
LLG.v = function (s) { return '<i class="llg-v">' + (s || 'x') + '</i>'; };
LLG.gcd = function (a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; };
/* ax + b written properly: LLG.lin(1,-3) -> x − 3 */
LLG.lin = function (a, b, v) {
  var x = LLG.v(v), t = a === 0 ? '' : (a === 1 ? x : a === -1 ? MINUS + x : LLG.num(a) + x);
  if (!b) return t || '0';
  return t ? t + (b < 0 ? ' ' + MINUS + ' ' : ' + ') + Math.abs(b) : LLG.num(b);
};
LLG.text = function (h) { return String(h).replace(/<span class="llg-fr"><span>(.*?)<\/span><span>(.*?)<\/span><\/span>/g, '$1/$2').replace(/<sup>(.*?)<\/sup>/g, '^$1').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim(); };
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]; }); }
LLG.esc = esc;

/* ── colours: the site's washes and inks. tone = {wash, ink, deep} ──────────────────────────────── */
var T = LLG.tones = {
  yellow: {wash: '#FBE27D', ink: '#8A5A00', soft: '#FFF6D2'}, pink: {wash: '#F5B8D3', ink: '#B0155F', soft: '#FDEAF3'},
  teal: {wash: '#99D6D1', ink: '#0B6B66', soft: '#E1F5F3'}, purple: {wash: '#CDB6F1', ink: '#6A32B0', soft: '#F1E9FD'},
  green: {wash: '#ADDCB9', ink: '#22693C', soft: '#E5F6E9'}, orange: {wash: '#F6AC80', ink: '#A4460A', soft: '#FEEBDF'},
  blue: {wash: '#A6CBEE', ink: '#1A5E98', soft: '#E4F0FB'}, red: {wash: '#F3A69C', ink: '#A92B1E', soft: '#FDE7E4'},
  indigo: {wash: '#AEB3EA', ink: '#3E46A8', soft: '#E8EAFB'}, brown: {wash: '#D9B992', ink: '#7A4A17', soft: '#F6EBDD'}
};
var TK = Object.keys(T), INK = LLG.INK = '#1F2A2E', PAPER = LLG.PAPER = '#FBF6EC';
LLG.teamTones = ['pink', 'blue', 'yellow', 'green', 'purple', 'orange'];
LLG.icon = function (id, size) { // the downloaded one-file game carries its icons inside (LLG.offline)
  return '<svg class="llg-ic" aria-hidden="true"' + (size ? ' style="width:' + size + ';height:' + size + '"' : '') + '><use href="' + (LLG.offline ? '' : '/icons/v/' + id + '.svg') + '#' + id + '"></use></svg>';
};

/* ── the cast: hand-inked creatures. LLG.creature(seed, {tone, mood, body, top, eyes}) -> <svg> ───
   mood: happy glad wow sad sleep cross. The same seed is always the same creature. */
var BODY = {
  blob: 'M60 20c27 0 41 19 41 43 0 27-16 43-41 43S19 90 19 63c0-24 14-43 41-43z',
  box: 'M36 22h48c10 0 16 6 16 16v50c0 11-6 18-17 18H37c-11 0-17-7-17-18V38c0-10 6-16 16-16z',
  tall: 'M60 10c19 0 30 14 30 33v43c0 13-11 20-30 20s-30-7-30-20V43c0-19 11-33 30-33z',
  drop: 'M61 9c5 18 39 35 39 62 0 22-17 35-40 35S20 93 20 71C20 45 55 27 61 9z',
  cloud: 'M38 104c-15 0-25-9-25-22 0-11 7-18 16-20-2-20 12-36 31-36s33 16 31 36c9 2 16 9 16 20 0 13-10 22-25 22z',
  ghost: 'M60 14c24 0 38 17 38 42v44c0 5-5 7-9 3l-7-7-8 8c-3 3-6 3-9 0l-5-6-6 6c-3 3-6 3-9 0l-8-8-7 7c-4 4-9 2-9-3V56c0-25 15-42 39-42z',
  bean: 'M44 24c14-7 33-6 45 5 13 12 15 32 8 49-6 16-20 28-40 28-21 0-37-12-39-32-1-23 9-42 26-50z',
  star: 'M60 12c5 0 9 6 13 17 12-2 21 0 23 5 2 6-2 12-9 20 10 7 15 13 13 19-2 5-10 7-21 6-3 12-8 20-14 24-5 4-10 0-15-9-8 7-16 11-21 8-6-4-5-12-1-23-11-4-17-9-17-15s6-10 18-13c-3-12-3-20 2-24 5-3 12 0 21 7 3-14 6-22 8-22z'
};
var BK = Object.keys(BODY);
var TOP = {
  none: '', horns: '<path d="M38 27c-9-3-14-11-13-20 8 1 16 6 19 15zM82 27c9-3 14-11 13-20-8 1-16 6-19 15z" fill="#FFF6D2"/>',
  antennae: '<path d="M46 24C43 14 38 9 31 8M74 24c3-10 8-15 15-16" fill="none"/><circle cx="29" cy="8" r="5.5" fill="#FBE27D"/><circle cx="91" cy="8" r="5.5" fill="#FBE27D"/>',
  leaf: '<path d="M60 22V11" fill="none"/><path d="M60 13C62 3 72-1 84 2 83 12 72 18 60 13z" fill="#ADDCB9"/><path d="M60 14C57 6 49 3 40 6c2 8 11 13 20 8z" fill="#8FCB9F"/>',
  cat: '<path d="M30 38L28 9l22 14zM90 38l2-29-22 14z" fill="VAR"/>', bunny: '<path d="M44 28C34 14 34 0 41-1s11 12 11 26zM76 28C86 14 86 0 79-1S68 11 68 25z" fill="VAR"/>',
  tuft: '<path d="M60 22c-10-3-14-9-13-16 5 1 8 4 9 7 0-6 3-10 7-12 1 5 1 9 0 12 3-3 7-4 11-4-1 7-6 12-14 13z" fill="#F6AC80"/>',
  crown: '<path d="M38 25L35 5l13 9L60 1l12 13 13-9-3 20z" fill="#FBE27D"/>'
};
var TPK = Object.keys(TOP);
LLG.creature = function (seed, o) {
  o = o || {};
  var r = rng('c' + seed), b = o.body || r.pick(BK), top = o.top || r.pick(TPK), t = T[o.tone] || T[r.pick(TK)], n = o.eyes || r.pick([1, 2, 2, 2, 3]),
    m = o.mood || 'happy', pat = o.pattern || r.pick(['spots', 'stripes', 'belly', 'none']), k = 'llgc' + (LLG._cid = (LLG._cid || 0) + 1), ey = b === 'tall' || b === 'ghost' ? 46 : b === 'drop' || b === 'cloud' ? 64 : 54,
    xs = n === 1 ? [60] : n === 2 ? [46, 74] : [38, 60, 82], R = n === 1 ? 13 : n === 2 ? 9.5 : 7.5, s = '';
  if (o.eyesY) ey = o.eyesY;
  s += '<g stroke="' + INK + '" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">';
  s += '<ellipse cx="44" cy="107" rx="11" ry="6" fill="' + t.wash + '"/><ellipse cx="77" cy="107" rx="11" ry="6" fill="' + t.wash + '"/>';
  if (top === 'cat' || top === 'bunny') s += TOP[top].replace(/VAR/g, t.wash);
  s += '<path d="' + BODY[b] + '" fill="' + t.wash + '"/></g><clipPath id="' + k + '"><path d="' + BODY[b] + '"/></clipPath><g clip-path="url(#' + k + ')">';
  if (pat === 'spots') s += '<g fill="' + t.ink + '" opacity=".2"><circle cx="28" cy="80" r="8"/><circle cx="90" cy="42" r="6"/><circle cx="92" cy="86" r="10"/><circle cx="42" cy="98" r="5"/><circle cx="32" cy="38" r="5"/></g>';
  if (pat === 'stripes') s += '<g stroke="' + t.ink + '" opacity=".2" stroke-width="7" fill="none"><path d="M10 88q50 16 100 0M10 104q50 14 100 0M18 32q12-6 20-12M102 32q-12-6-20-12"/></g>';
  if (pat === 'belly') s += '<ellipse cx="60" cy="100" rx="27" ry="24" fill="#fff" opacity=".55"/>';
  s += '<path d="M20 30q8-14 26-16" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".0"/></g>';
  if (top !== 'cat' && top !== 'bunny') s += '<g class="llg-c-top" stroke="' + INK + '" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">' + TOP[top] + '</g>';
  /* face */
  s += '<g class="llg-c-eyes">' + xs.map(function (x) {
    if (m === 'sleep') return '<path d="M' + (x - R) + ' ' + ey + 'q' + R + ' ' + R * .9 + ' ' + 2 * R + ' 0" fill="none" stroke="' + INK + '" stroke-width="3.2" stroke-linecap="round"/>';
    if (m === 'glad') return '<path d="M' + (x - R) + ' ' + (ey + 3) + 'q' + R + ' ' + -R * 1.5 + ' ' + 2 * R + ' 0" fill="none" stroke="' + INK + '" stroke-width="3.6" stroke-linecap="round"/>';
    var q = m === 'wow' ? 1.18 : 1;
    return '<circle cx="' + x + '" cy="' + ey + '" r="' + R * q + '" fill="#fff" stroke="' + INK + '" stroke-width="2.8"/><circle cx="' + (x + 1) + '" cy="' + (ey + (m === 'sad' ? 3 : 1)) + '" r="' + R * .52 + '" fill="' + INK + '"/><circle cx="' + (x + 1 + R * .2) + '" cy="' + (ey - R * .2) + '" r="' + R * .2 + '" fill="#fff"/>';
  }).join('') + '</g>';
  if (m === 'cross') s += '<path d="M' + (xs[0] - R) + ' ' + (ey - R - 5) + 'l' + 1.7 * R + ' 5M' + (xs[xs.length - 1] + R) + ' ' + (ey - R - 5) + 'l' + -1.7 * R + ' 5" stroke="' + INK + '" stroke-width="3.6" stroke-linecap="round"/>';
  var my = ey + R + 9, M = {
    happy: '<path d="M49 ' + my + 'q11 11 22 0" fill="none"/>', glad: '<path d="M47 ' + (my - 2) + 'h26q-2 15-13 15t-13-15z" fill="#A92B1E"/>', wow: '<ellipse cx="60" cy="' + (my + 5) + '" rx="6" ry="8" fill="#A92B1E"/>',
    sad: '<path d="M50 ' + (my + 7) + 'q10-9 20 0" fill="none"/>', sleep: '<path d="M55 ' + (my + 2) + 'q5 4 10 0" fill="none"/>', cross: '<path d="M50 ' + (my + 4) + 'l6-4 5 4 5-4 5 4" fill="none"/>'
  };
  s += '<g stroke="' + INK + '" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">' + M[m] + '</g><g fill="#F0719F" opacity=".45"><ellipse cx="' + (xs[0] - R - 3 < 28 ? 30 : xs[0] - R - 3) + '" cy="' + (my + 1) + '" rx="5" ry="3.4"/><ellipse cx="' + (120 - (xs[0] - R - 3 < 28 ? 30 : xs[0] - R - 3)) + '" cy="' + (my + 1) + '" rx="5" ry="3.4"/></g>';
  return '<svg class="llg-creature' + (o.cls ? ' ' + o.cls : '') + '" viewBox="0 -6 120 122" ' + (o.size ? 'width="' + o.size + '" height="' + o.size + '" ' : '') + 'aria-hidden="true">' + s + '</svg>';
};

/* ── question sets ──────────────────────────────────────────────────────────────────────────────────
   {id, name, subject, grades, icon, tone, cats: [{id, name}], qs: [{c, l, q, a, w: [[wrong, why] x3], x, pic?}],
    gen: {catId: function (r, level) -> {q, a, w, x}}, words: [{t, d}]}   (qs, gen or both) */
LLG.pack = function (p) { LLG.packs[p.id] = p; return p; };
function deckOf(pack, level, r, cats) {
  var lv = {bronze: 1, silver: 2, gold: 3}[level] || 1, seen = {}, back = [], turn = 0, last = null, n = 0;
  function dress(raw, c, id) {
    var opts = [{t: raw.a, ok: true}].concat(raw.w.slice(0, 3).map(function (w) { return {t: w[0], ok: false, why: w[1] || ''}; }));
    return {id: id, q: raw.q, a: raw.a, x: raw.x || '', c: raw.c || c, l: raw.l || lv, pic: raw.pic, opts: r.shuffle(opts), raw: raw};
  }
  function make(cat, l) {
    var L = l || lv, pool = (pack.qs || []).filter(function (q) { return !cat || q.c === cat; }), g = pack.gen || {}, gk = Object.keys(g).filter(function (k) { return !cat || k === cat; });
    if (cats) { pool = pool.filter(function (q) { return cats.indexOf(q.c) >= 0; }); gk = gk.filter(function (k) { return cats.indexOf(k) >= 0; }); }
    var near = pool.filter(function (q) { return l ? q.l === L : q.l <= L && q.l >= L - 1; }); if (near.length < 3) near = pool;
    var left = near.filter(function (q) { return !seen[LLG.text(q.q)]; }).length, useGen = gk.length && (!left || r() < gk.length * 6 / (gk.length * 6 + near.length));
    if (useGen) {
      for (var i = 0, q, key; i < 40; i++) { var k = r.pick(gk); q = g[k](r, L); q.c = k; q.l = L; key = LLG.text(q.q); if (!seen[key]) break; }
      seen[key] = 1; return dress(q, k, 'g' + (++n));
    }
    var fresh = near.filter(function (q) { return !seen[LLG.text(q.q)] && q.c !== last; }); if (!fresh.length) fresh = near.filter(function (q) { return !seen[LLG.text(q.q)]; });
    if (!fresh.length) { near.forEach(function (q) { delete seen[LLG.text(q.q)]; }); fresh = near; }
    var p = r.pick(fresh); seen[LLG.text(p.q)] = 1; last = p.c; return dress(p, p.c, 'q' + (++n));
  }
  return {
    /* next({cat, l}): a question. A missed question comes back after three others. */
    next: function (o) { o = o || {}; turn++; if (!o.cat && !o.l && back.length && back[0].at <= turn) { var b = back.shift(); return dress(b.raw, b.c, 'r' + (++n)); } return make(o.cat, o.l); },
    miss: function (q) { if (q && q.raw) back.push({at: turn + 4, raw: q.raw, c: q.c}); }
  };
}
LLG.deck = deckOf;

/* ── sound: short soft tones made here, off until someone turns them on ─────────────────────────── */
var AC, soundOn = false, store = {get: function (k) { try { return localStorage.getItem('llg-' + k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem('llg-' + k, v); } catch (e) {} }};
var SFX = {ok: [[660, 0, .09], [880, .08, .16]], no: [[220, 0, .16, 'triangle'], [180, .12, .2, 'triangle']], pop: [[520, 0, .05]], coin: [[990, 0, .06], [1320, .06, .16]], tick: [[1200, 0, .03]], whoosh: [[300, 0, .12, 'sine', 700]], win: [[523, 0, .12], [659, .12, .12], [784, .24, .12], [1047, .36, .35]], bump: [[120, 0, .12, 'triangle']], up: [[400, 0, .16, 'sine', 900]], down: [[600, 0, .2, 'sine', 220]]};
LLG.sfx = function (k) {
  if (!soundOn || !SFX[k]) return;
  try {
    AC = AC || new (root.AudioContext || root.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume();
    SFX[k].forEach(function (n) { var o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + n[1]; o.type = n[3] || 'sine'; o.frequency.setValueAtTime(n[0], t); if (n[4]) o.frequency.exponentialRampToValueAtTime(n[4], t + n[2]); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.12, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + n[2] + .04); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + n[2] + .06); });
  } catch (e) {}
};

/* ── the stage ──────────────────────────────────────────────────────────────────────────────────── */
var LV = {bronze: ['Bronze', '#D08A4E'], silver: ['Silver', '#9AA9B5'], gold: ['Gold', '#E5B62C']};
LLG.game = function (def) { LLG.games[def.id] = def; if (LLG.onGame) LLG.onGame(def); return def; };

function h(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
LLG.h = h;
function mount(box) {
  var def = LLG.games[box.dataset.game]; if (!def || box._llg) return; box._llg = 1;
  if (box.dataset.v) LLG.v_ = box.dataset.v;
  var q = new URLSearchParams(location.search.slice(1) + '&' + (/=/.test(location.hash) ? location.hash.slice(1) : '')), still = matchMedia('(prefers-reduced-motion: reduce)');
  soundOn = store.get('sound') === '1';
  var packIds = def.packs ? Object.keys(LLG.packs) : [], pl = def.players, set = {
    level: LV[q.get('level')] && (!def.levels || def.levels[q.get('level')]) ? q.get('level') : def.levels ? Object.keys(def.levels)[0] : 'bronze',
    topic: LLG.topicList && LLG.topicList.some(function (t) { return t.id === q.get('topic'); }) ? q.get('topic') : box.dataset.topic || '',
    teams: pl ? Math.max(pl.min, Math.min(pl.max, +q.get('teams') || pl.start || pl.min)) : 1,
    mins: +q.get('mins') || 0, code: (q.get('code') || '').toUpperCase().replace(/[^0-9A-Z]/g, '').slice(0, 8)
  }, t = T[def.tone] || T.teal, g = null, wide = true;
  box.classList.add('llg'); box.style.setProperty('--g-wash', t.wash); box.style.setProperty('--g-ink', t.ink); box.style.setProperty('--g-soft', t.soft);
  if (def.sky) box.style.setProperty('--g-sky', def.sky);
  box.innerHTML = '<div class="llg-bar"><b class="llg-name"></b><p class="llg-say" aria-live="polite"></p><div class="llg-hud"></div><div class="llg-tools"></div></div><div class="llg-stage"><div class="llg-fit"></div><div class="llg-fb" hidden></div></div><div class="llg-ov" hidden></div>';
  var bar = box.querySelector('.llg-bar'), say = box.querySelector('.llg-say'), hud = box.querySelector('.llg-hud'), tools = box.querySelector('.llg-tools'), stage = box.querySelector('.llg-stage'), fit = box.querySelector('.llg-fit'), fb = box.querySelector('.llg-fb'), ov = box.querySelector('.llg-ov');
  box.querySelector('.llg-name').textContent = def.name;
  /* When a move removes the button that had the keyboard focus, the browser drops the focus to nowhere and Tab jumps past
     the game. Put it back on the stage: the next Tab is the first control of the game. */
  stage.tabIndex = -1; stage.setAttribute('role', 'group'); stage.setAttribute('aria-label', def.name + ', game area');
  ['click', 'keyup'].forEach(function (ev) {
    root.document.addEventListener(ev, function (e) {
      if (ev === 'click' && !box.contains(e.target) && e.target.isConnected) return;
      [90, 450].forEach(function (ms) { setTimeout(function () { var a = root.document.activeElement; if (g && ov.hidden && (!a || a === root.document.body)) stage.focus({preventScroll: true}); }, ms); });
    }, true);
  });
  function tool(icon, label, fn) { var b = h('button', 'llg-tool', icon); b.type = 'button'; b.title = label; b.setAttribute('aria-label', label); b.addEventListener('click', function () { fn(b); }); tools.appendChild(b); return b; }
  var P = {pause: '<path d="M8 5v14M16 5v14"/>', play: '<path d="M7 4l13 8-13 8z"/>', on: '<path d="M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 0 1 0 7M19 6a9 9 0 0 1 0 12"/>', off: '<path d="M4 9v6h4l5 4V5L8 9zM17 9.5l5 5M22 9.5l-5 5"/>', full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', help: '<path d="M9 9a3 3 0 1 1 4 2.8c-.8.4-1 1-1 2.2M12 17.6v.1"/>', home: '<path d="M4 12l8-8 8 8M6 10v10h12V10"/>'};
  function sv(k) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + P[k] + '</svg>'; }
  var bHome = tool(sv('home'), 'Start screen', function () { stop(); start(); }), bHelp = tool(sv('help'), 'How to play', help), bPause = tool(sv('pause'), 'Pause', function () { if (g && !g.over) g.pause(!g.paused); }),
    bSound = tool(sv(soundOn ? 'on' : 'off'), 'Sound', function (b) { soundOn = !soundOn; store.set('sound', soundOn ? '1' : '0'); b.innerHTML = sv(soundOn ? 'on' : 'off'); b.setAttribute('aria-pressed', soundOn); LLG.sfx('ok'); });
  tool(sv('full'), 'Full screen', function () {
    if (document.fullscreenElement) document.exitFullscreen(); else if (box.requestFullscreen) box.requestFullscreen().catch(function () { box.classList.toggle('llg-big'); size(); }); else { box.classList.toggle('llg-big'); size(); }
  });
  function size() {
    var r = stage.getBoundingClientRect(); if (!r.width) return;
    var w = r.width / r.height > 1; if (!g) wide = w;
    var W = wide ? LLG.W : LLG.PW, H = wide ? LLG.H : LLG.PH, k = Math.min(r.width / W, r.height / H);
    fit.style.width = W + 'px'; fit.style.height = H + 'px'; fit.style.transform = 'translate(' + (r.width - W * k) / 2 + 'px,' + (r.height - H * k) / 2 + 'px) scale(' + k + ')'; fit._k = k;
    if (g) { g.scale = k; g._size.forEach(function (f) { f(k); }); }
  }
  if (root.ResizeObserver) new ResizeObserver(size).observe(stage); root.addEventListener('resize', size); document.addEventListener('fullscreenchange', function () { box.classList.toggle('llg-fs', !!document.fullscreenElement); setTimeout(size, 60); });

  function stop() { if (g) { g._end(); g = null; } root.__llg = null; fit.innerHTML = ''; fb.hidden = true; hud.innerHTML = ''; say.innerHTML = ''; box.classList.remove('is-play'); }
  function over(cls, html) { ov.hidden = false; ov.className = 'llg-ov ' + cls; ov.innerHTML = html; ov.scrollTop = 0; return ov; }

  /* ── start screen ── */
  function topicOf(id) { return (LLG.topicList || []).filter(function (x) { return x.id === id; })[0]; }
  function link() {
    var p = new URLSearchParams(); if (def.levels) p.set('level', set.level); if (def.packs && set.topic) p.set('topic', set.topic); if (pl) p.set('teams', set.teams); if (set.mins) p.set('mins', set.mins); if (set.code) p.set('code', set.code);
    return location.origin + location.pathname + '?' + p.toString();
  }
  function start() {
    var lv = def.levels ? Object.keys(def.levels) : [], tp = topicOf(set.topic);
    var html = '<div class="llg-start"><div class="llg-cover">' + (def.cover ? def.cover(LLG) : cast(def.id, 3)) + '</div><div class="llg-card"><p class="llg-kick">' + esc(def.topic || 'Any topic') + (def.grades ? ' · Grades ' + def.grades : '') + (def.time ? ' · ' + def.time : '') + '</p><h2>' + esc(def.name) + '</h2><p class="llg-goal">' + def.goal + '</p>' +
      '<ol class="llg-how">' + def.how.map(function (x, i) { return '<li><b>' + (i + 1) + '</b><span>' + x + '</span></li>'; }).join('') + '</ol>';
    if (def.packs) html += '<div class="llg-row"><span>Topic</span><button type="button" class="llg-topic" data-a="topics">' + (tp ? LLG.icon(tp.icon) + '<b>' + esc(tp.name) + '</b>' : '<b>Choose a topic</b>') + '' + (box.dataset.offline ? '' : '<i>Change</i>') + '</button></div>';
    if (lv.length > 1) html += '<div class="llg-row" role="group" aria-label="Level"><span>Level</span><div class="llg-chips">' + lv.map(function (k) { return '<button type="button" data-lv="' + k + '" aria-pressed="' + (set.level === k) + '" style="--c:' + LV[k][1] + '"><b>' + LV[k][0] + '</b><small>' + def.levels[k] + '</small></button>'; }).join('') + '</div></div>';
    if (pl) html += '<div class="llg-row" role="group" aria-label="Teams"><span>' + (pl.label || 'Teams') + '</span><div class="llg-chips llg-chips--n">' + range(pl.min, pl.max).map(function (n) { return '<button type="button" data-tm="' + n + '" aria-pressed="' + (set.teams === n) + '"><b>' + (n === 1 ? pl.one || '1' : n) + '</b></button>'; }).join('') + '</div></div>';
    if (def.timed) html += '<div class="llg-row" role="group" aria-label="Time"><span>Time</span><div class="llg-chips llg-chips--n">' + [0, 3, 5, 10].map(function (n) { return '<button type="button" data-mn="' + n + '" aria-pressed="' + (set.mins === n) + '"><b>' + (n ? n + ' min' : 'No timer') + '</b></button>'; }).join('') + '</div></div>';
    html += '<div class="llg-go"><button type="button" class="llg-btn llg-btn--main" data-a="play">Play</button>' + (box.dataset.offline ? '' : '<button type="button" class="llg-btn" data-a="share">Share with a class</button>') + '</div></div></div>';
    over('llg-ov--start', html); bar.classList.add('is-start'); bPause.hidden = bHome.hidden = bHelp.hidden = true; size();
  }
  function range(a, b) { for (var o = []; a <= b; a++) o.push(a); return o; }
  function cast(id, n) { return '<div class="llg-cast">' + range(1, n).map(function (i) { return LLG.creature(id + i, {tone: i === 1 ? def.tone : undefined, mood: ['happy', 'glad', 'wow'][i % 3]}); }).join('') + '</div>'; }
  function topics(then) {
    var L = LLG.topicList || [];
    over('llg-ov--panel', '<div class="llg-panel"><h2>Choose a topic</h2>' + ['maths', 'science'].map(function (s) { return '<h3>' + (s === 'maths' ? 'Maths' : 'Science') + '</h3><div class="llg-topics">' + L.filter(function (x) { return x.subject === s; }).map(function (x) { return '<button type="button" data-tp="' + x.id + '" style="--c:' + (T[x.tone] || t).wash + '">' + LLG.icon(x.icon) + '<b>' + esc(x.name) + '</b></button>'; }).join('') + '</div>'; }).join('') + '<button type="button" class="llg-btn" data-a="back">Back</button></div>');
    ov._then = then;
  }
  function share() {
    if (!set.code) set.code = newCode();
    var u = link();
    over('llg-ov--panel', '<div class="llg-panel llg-share"><h2>Share with a class</h2><div class="llg-share-g"><div class="llg-qr" aria-label="QR code"></div><div><p>Students scan the code or open the link. They get the same level' + (def.packs ? ', topic' : '') + ' and questions. No login.</p><p class="llg-url">' + esc(u) + '</p><button type="button" class="llg-btn llg-btn--main" data-a="copy">Copy the link</button> <a class="llg-btn" target="_blank" rel="noopener" href="https://classroom.google.com/share?url=' + encodeURIComponent(u) + '">Google Classroom</a> <button type="button" class="llg-btn" data-a="back">Back</button></div></div></div>');
    var draw = function () { var c = root.qrcode(0, 'M'), i, j, s = ''; c.addData(u); c.make(); var n = c.getModuleCount(); for (i = 0; i < n; i++) for (j = 0; j < n; j++) if (c.isDark(i, j)) s += 'M' + j + ' ' + i + 'h1v1h-1z'; var e = ov.querySelector('.llg-qr'); if (e) e.innerHTML = '<svg viewBox="-2 -2 ' + (n + 4) + ' ' + (n + 4) + '"><path fill="#1F2A2E" d="' + s + '"/></svg>'; };
    if (root.qrcode) draw(); else { var s = document.createElement('script'); s.src = '/js/vendor/qrcode.js'; s.onload = draw; document.head.appendChild(s); }
  }
  function help() { if (!g) return; g.pause(true, 1); over('llg-ov--panel', '<div class="llg-panel"><h2>How to play</h2><p class="llg-goal">' + def.goal + '</p><ol class="llg-how">' + def.how.map(function (x, i) { return '<li><b>' + (i + 1) + '</b><span>' + x + '</span></li>'; }).join('') + '</ol>' + (def.keys ? '<p class="llg-keys"><b>Keys:</b> ' + def.keys + '</p>' : '') + '<button type="button" class="llg-btn llg-btn--main" data-a="resume">Back to the game</button></div>'); }
  function needPack(id, cb) {
    if (!def.packs || LLG.packs[id]) return cb();
    var s = document.createElement('script'); s.src = '/js/games/packs/' + id + '.js' + (LLG.v_ ? '?v=' + LLG.v_ : ''); s.onload = cb; s.onerror = function () { over('llg-ov--panel', '<div class="llg-panel"><h2>That topic did not load</h2><p>Check the connection and try again.</p><button type="button" class="llg-btn" data-a="back">Back</button></div>'); }; document.head.appendChild(s);
  }
  ov.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; var d = b.dataset, a = d.a; LLG.sfx('pop');
    if (d.lv) { set.level = d.lv; start(); refocus('[data-lv="' + d.lv + '"]'); }
    else if (d.tm) { set.teams = +d.tm; start(); refocus('[data-tm="' + d.tm + '"]'); }
    else if (d.mn) { set.mins = +d.mn; start(); refocus('[data-mn="' + d.mn + '"]'); }
    else if (d.tp) { set.topic = d.tp; start(); refocus('[data-a="play"]'); }
    else if (a === 'topics') { if (!box.dataset.offline) topics(); } else if (a === 'back') start(); else if (a === 'share') share();
    else if (a === 'copy') { var u = link(), ok = function () { b.textContent = 'Copied'; }; if (navigator.clipboard) navigator.clipboard.writeText(u).then(ok, function () {}); }
    else if (a === 'play' || a === 'again') play(); else if (a === 'harder') { var k = Object.keys(def.levels); set.level = k[Math.min(k.length - 1, k.indexOf(set.level) + 1)]; play(); }
    else if (a === 'home') { stop(); start(); } else if (a === 'resume') { ov.hidden = true; g.pause(false); } else if (a === 'print') printResult(); else if (a === 'look') { ov.querySelector('.llg-end').classList.toggle('show-look'); }
  });
  function refocus(s) { var e = ov.querySelector(s); if (e) e.focus({preventScroll: true}); }

  /* ── one session ── */
  function play() {
    if (def.packs && !set.topic) return topics();
    needPack(set.topic, function () {
      stop(); ov.hidden = true; bar.classList.remove('is-start'); bPause.hidden = bHome.hidden = bHelp.hidden = false; box.classList.add('is-play'); size();
      var r = stage.getBoundingClientRect(); wide = r.width / r.height > 1; size();
      g = root.__llg = session(); size();
      fit.style.pointerEvents = 'none'; setTimeout(function () { fit.style.pointerEvents = ''; }, 380); // the second click of a double click on Play
      def.start(g);
      if (set.mins && def.timed) g.timer(set.mins * 60, function () { if (def.timeUp) def.timeUp(g); else g.end({title: 'Time is up'}); });
    });
  }
  function session() {
    var ac = new AbortController(), outs = new Set(), loops = [], raf = 0, last = 0, log = [], score = 0, clock = null;
    var s = {
      def: def, el: fit, box: box, stage: stage, level: set.level, topic: set.topic, wide: wide, W: wide ? LLG.W : LLG.PW, H: wide ? LLG.H : LLG.PH, scale: 1, still: still.matches, paused: false, over: false, tones: T, _size: [],
      rng: rng((set.code || newCode()) + def.id + set.level), log_: log, icon: LLG.icon, creature: LLG.creature,
      teams: range(1, set.teams).map(function (i) { var tn = LLG.teamTones[i - 1]; return {n: i, name: 'Team ' + i, tone: tn, col: T[tn], score: 0, creature: LLG.creature('team' + i, {tone: tn, body: BK[(i * 3) % BK.length], top: TPK[1 + i % 7], eyes: i % 3 + 1})}; }),
      sfx: LLG.sfx,
      /* time that stops with the game */
      wait: function (ms) { return new Promise(function (res) { var o = {left: ms, res: res}; o.go = function () { o.t0 = Date.now(); o.id = setTimeout(function () { outs.delete(o); res(); }, o.left); }; o.hold = function () { clearTimeout(o.id); o.left -= Date.now() - o.t0; }; outs.add(o); if (!s.paused) o.go(); }); },
      loop: function (fn) { loops.push(fn); if (!raf) raf = requestAnimationFrame(tick); return function () { loops = loops.filter(function (f) { return f !== fn; }); }; },
      on: function (el, ev, fn, o) { el.addEventListener(ev, fn, Object.assign({signal: ac.signal}, o || {})); return s; },
      onSize: function (f) { s._size.push(f); },
      pause: function (p, quiet) { if (s.over || s.paused === p) return; s.paused = p; outs.forEach(function (o) { if (p) o.hold(); else o.go(); }); if (!p) { last = 0; } bPause.innerHTML = sv(p ? 'play' : 'pause'); if (!quiet) { if (p) over('llg-ov--panel llg-ov--pause', '<div class="llg-panel"><h2>Paused</h2><button type="button" class="llg-btn llg-btn--main" data-a="resume">Carry on</button> <button type="button" class="llg-btn" data-a="home">Start screen</button></div>'); else ov.hidden = true; } },
      /* top line: what to do now */
      say: function (html) { say.innerHTML = html; },
      hud: function (html) { hud.innerHTML = html; if (clock) hud.appendChild(clock.el); return hud; },
      /* progress as dots: g.dots(done, total) */
      dots: function (i, n, bad) { bad = bad || []; s.hud('<span class="llg-dots" role="img" aria-label="Round ' + Math.min(i + 1, n) + ' of ' + n + '">' + range(1, n).map(function (k) { return '<i class="' + (k <= i ? bad.indexOf(k - 1) >= 0 ? 'no' : 'ok' : k === i + 1 ? 'on' : '') + '"></i>'; }).join('') + '</span>'); },
      get score() { return score; }, set score(v) { score = v; },
      timer: function (sec, done) { clock = {left: sec, el: h('span', 'llg-clock')}; var f = s.loop(function (dt) { if (!fb.hidden) return; clock.left -= dt; var n = Math.max(0, Math.ceil(clock.left)); clock.el.textContent = Math.floor(n / 60) + ':' + ('0' + n % 60).slice(-2); if (clock.left <= 0) { f(); done(); } }); hud.appendChild(clock.el); return clock; },
      /* drawing: all in the same units, W by H */
      svg: function (inner, cls) { var e = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); e.setAttribute('viewBox', '0 0 ' + s.W + ' ' + s.H); e.setAttribute('class', 'llg-svg ' + (cls || '')); e.innerHTML = inner || ''; fit.appendChild(e); return e; },
      div: function (cls, html, x, y, w, ht) { var e = h('div', cls, html); if (x != null) e.style.cssText += ';position:absolute;left:' + x + 'px;top:' + y + 'px;' + (w ? 'width:' + w + 'px;' : '') + (ht ? 'height:' + ht + 'px;' : ''); fit.appendChild(e); return e; },
      canvas: function (cls) {
        var c = h('canvas', 'llg-cv ' + (cls || '')), x = c.getContext('2d'); fit.appendChild(c);
        var f = function (k) { var d = Math.min(2, (k || 1) * (root.devicePixelRatio || 1)); c.width = Math.round(s.W * d); c.height = Math.round(s.H * d); x.setTransform(d, 0, 0, d, 0, 0); }; f(fit._k); s.onSize(f); return {el: c, ctx: x};
      },
      pt: function (e) { var r = fit.getBoundingClientRect(); return {x: (e.clientX - r.left) / fit._k, y: (e.clientY - r.top) / fit._k}; },
      /* drag anything: {start, move(p), end(p)}; p in stage units. Give a click or keyboard way to do the same thing. */
      drag: function (el, o) {
        el.style.touchAction = 'none'; el.style.cursor = 'grab';
        s.on(el, 'pointerdown', function (e) {
          if (s.paused || o.can && !o.can()) return; e.preventDefault(); var p0 = s.pt(e), moved = false; try { el.setPointerCapture(e.pointerId); } catch (x) {} if (o.start) o.start(p0, e);
          var mv = function (e) { var p = s.pt(e); if (Math.hypot(p.x - p0.x, p.y - p0.y) > 6) moved = true; if (o.move) o.move(p, p0, e); }, up = function (e) { el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); if (o.end) o.end(s.pt(e), moved, p0); };
          el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
        });
      },
      /* small celebrations */
      burst: function (x, y, n) {
        if (s.still) return; for (var i = 0; i < (n || 14); i++) { var e = h('i', 'llg-bit'), a = Math.random() * 6.283, d = 40 + Math.random() * 90, tn = T[TK[i % TK.length]]; e.style.cssText = 'left:' + x + 'px;top:' + y + 'px;background:' + tn.wash + ';--dx:' + Math.cos(a) * d + 'px;--dy:' + (Math.sin(a) * d - 30) + 'px;--r:' + (Math.random() * 720 - 360) + 'deg;border-radius:' + (i % 3 ? '3px' : '50%'); fit.appendChild(e); setTimeout(function (e) { e.remove(); }, 900, e); }
      },
      float: function (x, y, text, col) { var e = h('b', 'llg-float', text); e.style.cssText = 'left:' + x + 'px;top:' + y + 'px;color:' + (col || INK); fit.appendChild(e); setTimeout(function () { e.remove(); }, 1300); },
      ok: function (x, y, text) { LLG.sfx('ok'); if (x != null) { s.burst(x, y); if (text) s.float(x, y - 30, text, '#22693C'); } },
      no: function () { LLG.sfx('no'); if (!s.still) { stage.classList.remove('llg-shake'); void stage.offsetWidth; stage.classList.add('llg-shake'); } },
      /* for the end review. One entry per decision: {ok, q, a, you, why, skill} */
      log: function (e) { log.push(e); return e; },
      /* the explanation panel. The game waits; the player presses Next when ready (or Enter). */
      feedback: function (o) {
        return new Promise(function (res) {
          fb.className = 'llg-fb ' + (o.ok ? 'is-ok' : 'is-no'); fb.innerHTML = '<div class="llg-fb-face">' + LLG.creature('guide', {tone: o.ok ? 'green' : 'yellow', mood: o.ok ? 'glad' : 'happy', body: 'blob', top: 'leaf', eyes: 2}) + '</div><div class="llg-fb-t"><b>' + (o.title || (o.ok ? s.rng.pick(['Yes!', 'Spot on.', 'That works.', 'Correct.']) : 'Not yet.')) + '</b>' + (o.why ? '<p>' + o.why + '</p>' : '') + (o.show ? '<div class="llg-fb-show">' + o.show + '</div>' : '') + '</div><button type="button" class="llg-btn llg-btn--main">' + (o.next || 'Next') + '</button>';
          fb.hidden = false; var b = fb.querySelector('button'); var done = function () { if (fb.hidden) return; fb.hidden = true; s._fb = null; res(); }; s._fb = done; s.on(b, 'click', done); setTimeout(function () { b.focus({preventScroll: true}); }, 60);
        });
      },
      /* one multiple-choice question, drawn in `into` (or a card over the stage). Resolves {ok, opt}. o: {into, head, explain: false to skip the panel} */
      ask: function (qn, o) {
        o = o || {};
        return new Promise(function (res) {
          var own = !o.into, w = o.into || h('div', 'llg-askwrap'); if (own) fit.appendChild(w);
          w.innerHTML = '<div class="llg-ask">' + (o.head ? '<div class="llg-ask-h">' + o.head + '</div>' : '') + (qn.pic ? '<div class="llg-ask-p">' + qn.pic + '</div>' : '') + '<p class="llg-ask-q">' + qn.q + '</p><div class="llg-opts">' + qn.opts.map(function (x, i) { return '<button type="button" data-i="' + i + '"><i>' + (i + 1) + '</i><span>' + x.t + '</span></button>'; }).join('') + '</div></div>';
          var done = false, choose = function (i) {
            if (done || s.paused || !qn.opts[i]) return; done = true; s._ask = null; var opt = qn.opts[i], bs = w.querySelectorAll('.llg-opts button'); bs.forEach(function (b, k) { b.disabled = true; if (qn.opts[k].ok) b.classList.add('ok'); }); if (!opt.ok) bs[i].classList.add('no');
            log.push({ok: opt.ok, q: qn.q, pic: qn.pic, a: qn.a, you: opt.t, why: qn.x || opt.why, skill: qn.c}); if (!opt.ok && s.deck) s.deck.miss(qn);
            LLG.sfx(opt.ok ? 'ok' : 'no');
            var fin = function () { if (own) w.remove(); res({ok: opt.ok, opt: opt, i: i}); };
            if (o.explain === false || opt.ok && !o.always) s.wait(opt.ok ? 650 : 900).then(fin); else s.feedback({ok: opt.ok, why: opt.ok ? qn.x : (opt.why ? opt.why + ' ' : '') + (qn.x || ''), show: opt.ok ? '' : 'Answer: <b>' + qn.a + '</b>'}).then(fin);
          };
          s._ask = {choose: choose, q: qn}; s.on(w, 'click', function (e) { var b = e.target.closest('.llg-opts button'); if (b) choose(+b.dataset.i); });
        });
      },
      stars: function () { var n = log.length, k = log.filter(function (x) { return x.ok; }).length / (n || 1); return !n ? 1 : k >= .9 ? 3 : k >= .65 ? 2 : 1; },
      /* finish: {title, line, stars 0-3, teams: true} */
      end: function (o) { if (s.over) return; o = o || {}; s.over = true; if (s._fb) s._fb(); setTimeout(function () { finish(s, o); }, o.delay || 0); },
      _end: function () { ac.abort(); cancelAnimationFrame(raf); raf = 0; loops = []; outs.forEach(function (o) { clearTimeout(o.id); }); outs.clear(); s.over = true; }
    };
    if (def.packs) { s.pack = LLG.packs[set.topic]; s.deck = deckOf(s.pack, set.level, s.rng); }
    function tick(t) { raf = requestAnimationFrame(tick); var dt = last ? Math.min(.05, (t - last) / 1000) : 0; last = t; if (s.paused || s.over || !dt) return; loops.slice().forEach(function (f) { f(dt, t / 1000); }); }
    s.on(document, 'visibilitychange', function () { if (document.hidden && !s.paused && def.action) s.pause(true); });
    s.on(document, 'keydown', function (e) {
      if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || !box.isConnected) return;
      if (e.key === 'Escape' && !document.fullscreenElement) { if (!ov.hidden && s.paused) { ov.hidden = true; s.pause(false); } else s.pause(true); }
      if (s.paused) return;
      if (s._ask && /^[1-4]$/.test(e.key)) { e.preventDefault(); if (e.repeat) return; s._ask.choose(+e.key - 1); }
      else if (!fb.hidden && e.key === 'Enter' && e.target.tagName !== 'BUTTON') { e.preventDefault(); s._fb && s._fb(); }
      else if (s.key && fb.hidden) s.key(e.key, e);
    });
    return s;
  }

  /* ── end screen: how it went, what to look at again ── */
  function finish(s, o) {
    var log = s.log_, ok = log.filter(function (x) { return x.ok; }).length, bad = [], seen = {}; log.forEach(function (x) { var k = LLG.text(x.q); if (!x.ok && !seen[k]) { seen[k] = 1; bad.push(x); } });
    var st = o.stars != null ? o.stars : s.stars(), ks = def.levels ? Object.keys(def.levels) : [], more = ks.indexOf(s.level) < ks.length - 1 && st >= 2, tm = s.teams.slice().sort(function (a, b) { return b.score - a.score; }), teams = s.teams.length > 1 && o.teams !== false, top = tm[0].score, wins = tm.filter(function (x) { return x.score === top; });
    LLG.sfx('win');
    var head = o.title || (teams ? (wins.length > 1 ? 'A draw!' : esc(tm[0].name) + ' wins!') : ['Good start', 'Good start', 'Well done', 'Brilliant'][st]);
    var html = '<div class="llg-end"><div class="llg-end-l">' + (teams ? '<ol class="llg-podium">' + tm.map(function (x) { return '<li style="--c:' + x.col.wash + '">' + x.creature + '<b>' + esc(x.name) + '</b><span>' + x.score + '</span></li>'; }).join('') + '</ol>' : '<div class="llg-end-pic">' + (o.pic || LLG.creature('guide', {tone: 'green', mood: st > 1 ? 'glad' : 'happy', body: 'blob', top: st > 2 ? 'crown' : 'leaf', eyes: 2})) + '</div>') + '</div><div class="llg-card"><h2>' + head + '</h2>' + (teams ? '' : '<p class="llg-stars" role="img" aria-label="' + st + ' of 3 stars">' + [1, 2, 3].map(function (i) { return '<svg viewBox="0 0 24 24" class="' + (i <= st ? 'on' : '') + '"><path d="M12 2l3 6.6 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21.2l1.4-7L2 9.4l7-.8z"/></svg>'; }).join('') + '</p>') + (o.line ? '<p class="llg-goal">' + o.line + '</p>' : '') +
      (log.length ? '<p class="llg-tally"><b>' + ok + '</b> of <b>' + log.length + '</b> right first time</p>' : '') +
      (bad.length ? '<div class="llg-look"><h3>Look at these again</h3><ul>' + bad.slice(0, 8).map(function (x) { return '<li>' + (x.pic ? '<div class="llg-look-p">' + x.pic + '</div>' : '') + '<p>' + x.q + '</p><p class="a"><b>' + x.a + '</b>' + (x.why ? ' <span>' + x.why + '</span>' : '') + '</p></li>'; }).join('') + '</ul></div>' : log.length ? '<p class="llg-clean">Nothing to look at again.</p>' : '') +
      '<div class="llg-go">' + (more ? '<button type="button" class="llg-btn llg-btn--main" data-a="harder">Try ' + LV[ks[ks.indexOf(s.level) + 1]][0].toLowerCase() + '</button>' : '') + '<button type="button" class="llg-btn' + (more ? '' : ' llg-btn--main') + '" data-a="again">Play again</button><button type="button" class="llg-btn" data-a="home">' + (def.packs ? 'Change topic' : 'Start screen') + '</button>' + (log.length ? '<button type="button" class="llg-btn" data-a="print">Print result</button>' : '') + '</div></div></div>';
    if (!set.keep) set.code = q.get('code') ? set.code : '';
    over('llg-ov--end', html); bPause.hidden = bHelp.hidden = true; box.classList.remove('is-play'); fb.hidden = true;
    if (!s.still && (st > 1 || teams)) for (var i = 0; i < 36; i++) { var e = h('i', 'llg-conf'); e.style.cssText = 'left:' + Math.random() * 100 + '%;background:' + T[TK[i % TK.length]].wash + ';animation-delay:' + Math.random() * .8 + 's;border-radius:' + (i % 3 ? '3px' : '50%'); ov.appendChild(e); }
    root.__llgResult = {game: def.id, level: s.level, topic: s.topic, stars: st, right: ok, total: log.length}; if (!set.mins || !teams) store.set('best-' + def.id + (set.topic ? '-' + set.topic : '') + '-' + s.level, Math.max(+store.get('best-' + def.id + (set.topic ? '-' + set.topic : '') + '-' + s.level) || 0, st));
    refocus('.llg-btn--main'); LLG._last = {s: s, log: log, ok: ok, st: st, bad: bad};
  }
  function printResult() {
    var L = LLG._last, tp = topicOf(set.topic), w = document.querySelector('.llg-print') || document.body.appendChild(h('section', 'llg-print'));
    w.innerHTML = '<h1>' + esc(def.name) + (tp ? ': ' + esc(tp.name) : '') + '</h1><p>Name: ______________________________ &nbsp; Class: ____________ &nbsp; Date: ____________</p><p>Level: <b>' + LV[L.s.level][0] + '</b> &nbsp; Right first time: <b>' + L.ok + ' of ' + L.log.length + '</b></p>' + (L.bad.length ? '<h2>Look at these again</h2><ol>' + L.bad.map(function (x) { return '<li>' + (x.pic ? '<div class="llg-look-p">' + x.pic + '</div>' : '') + x.q + '<br><b>' + x.a + '</b> ' + (x.why || '') + '</li>'; }).join('') + '</ol>' : '') + '<h2>One thing I know now that I did not know before</h2><p class="lines">&nbsp;</p><p class="lines">&nbsp;</p><p class="foot">learnlattice.org/games</p>';
    document.documentElement.classList.add('llg-printing'); root.print(); setTimeout(function () { document.documentElement.classList.remove('llg-printing'); }, 500);
  }
  box._api = {play: play, set: set, start: start, stop: function () { stop(); start(); }, get g() { return g; }};
  size(); start(); if (q.get('play') === '1') play();
}
LLG.mount = function () { document.querySelectorAll('[data-game]').forEach(mount); };
if (typeof module !== 'undefined' && module.exports) module.exports = LLG;
else { root.LLG = LLG; if (document.readyState === 'complete') setTimeout(LLG.mount, 0); else document.addEventListener('DOMContentLoaded', LLG.mount); }
})(typeof window !== 'undefined' ? window : globalThis);
