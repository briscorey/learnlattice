/* /class-results/: the teacher's side of class results without logins. Choose a quiz, show its link, paste names and codes,
   see what to teach again. Nothing leaves the browser: the list is kept in this tab only (sessionStorage), under the key of its
   quiz. The codes are read by js/class-code.js. The questions are rebuilt here with the site's own question scripts, loaded when
   they are needed (#cr-data, partials/class/data.html). */
(function () {
'use strict';
var root = document.querySelector('[data-cr]'), C = window.LLClass, D = JSON.parse(document.getElementById('cr-data').textContent), W = {}; D.w.forEach(function (x) { W[x.id] = x; });
var LV = {bronze: 'Bronze', silver: 'Silver', gold: 'Gold'}, NAMES = 'Amira Ben Chen Dina Elif Femi Grace Hugo Ines Jonas Kofi Lena Mateo Nia Omar Priya Quinn Rosa Sami Tara Uma Viktor Wen Yara'.split(' ');
var S = C.setOf(new URLSearchParams(location.search)), Q = null, key = '', turn = 0, hide = false, hard = false, demo = false, last = {t: 'body', w: 'percentages'};
function $(s) { return root.querySelector(s); }
function all(s) { return [].slice.call(root.querySelectorAll(s)); }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
function item(s) { return s.k === 't' ? D.t[s.id] : W[s.id]; }
if (!S || !item(S)) S = {k: 't', id: last.t, seed: '', level: 'bronze', n: 10, ver: 'A', mix: ''};
if (!S.seed) S.seed = C.newSeed();
last[S.k] = S.id;

/* ── the question scripts, one time each ── */
var got = {};
function load(src, attr) {
  return got[src] || (got[src] = new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; if (attr) s.setAttribute('data-mix-files', attr); s.onload = ok; s.onerror = function () { delete got[src]; no(); }; document.head.appendChild(s); }));
}
function css(href) { if (got[href]) return; got[href] = 1; var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; document.head.appendChild(l); }
function questions(s) {
  if (s.k === 't') return load(D.js.g).then(function () { return load(D.t[s.id].j); }).then(function () { return C.questions(window.LLG, s); });
  var w = W[s.id]; [D.js.c].concat(w.c || []).forEach(css);
  return load(D.js.w).then(function () { return load(D.js.u); }).then(function () { return load(w.j, w.m); }).then(function () {
    return new Promise(function (ok, no) { var n = 0; (function wait() { var k = window.LLWS.skills[s.id]; if (k) return ok(k); if (++n > 200) return no(); setTimeout(wait, 50); })(); }); // the mixed skill registers after its parts
  }).then(function (skill) {
    var sh = window.LLWS.sheet(skill, {seed: s.seed, level: s.level, n: s.n, ver: s.ver, mix: s.mix}); s.mix = sh.mix || ''; s.n = sh.n;
    return sh.questions.map(function (q) {
      return {q: '<span class="ws">' + (q.tag || '') + q.html + '</span>', text: q.text, a: '<span class="ws">' + q.answerHtml + '</span>', line: sh.line || skill.instruction[s.level],
        x: '<ul class="ws cr-steps">' + q.steps.map(function (x) { return '<li>' + window.LLWS.stepHtml(x) + '</li>'; }).join('') + '</ul>'};
    });
  });
}

/* ── step 1: the quiz and its link ── */
function link(s) { return location.origin + (s.k === 't' ? '/students/quiz/' : W[s.id].o) + '?' + C.query(s, true); }
function title(s) { return item(s).n + ', ' + LV[s.level].toLowerCase(); }
function options() {
  var g = {}, list = S.k === 't' ? Object.keys(D.t).map(function (id) { return {id: id, n: D.t[id].n, g: D.t[id].s === 'science' ? 'Science' : 'Maths'}; }) : D.w.map(function (w) { return {id: w.id, n: w.n, g: (w.s === 'science' ? 'Science: ' : 'Maths: ') + w.b.toLowerCase()}; });
  if (S.k === 't') list.sort(function (a, b) { return a.n.localeCompare(b.n); });
  list.forEach(function (x) { (g[x.g] = g[x.g] || []).push(x); });
  $('#cr-id').innerHTML = Object.keys(g).sort(function (a, b) { return S.k === 't' ? b.localeCompare(a) : 0; }).map(function (k) { return '<optgroup label="' + esc(k) + '">' + g[k].map(function (x) { return '<option value="' + x.id + '">' + esc(x.n) + '</option>'; }).join('') + '</optgroup>'; }).join('');
  $('label[for=cr-id]').textContent = S.k === 't' ? 'Topic' : 'Skill';
}
function draw1() {
  all('[data-kind]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.kind === S.k)); });
  all('[data-level]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.level === S.level)); });
  $('#cr-id').value = S.id; var n = $('#cr-n');
  if (![].some.call(n.options, function (o) { return +o.value === S.n; })) n.add(new Option(S.n, S.n)); n.value = S.n;
  $('[data-what]').innerHTML = '<b>' + esc(item(S).n) + '</b> <span class="cr-chip cr-' + S.level + '">' + LV[S.level] + '</span> <span class="cr-chip">' + S.n + ' questions</span>' + (S.ver !== 'A' ? ' <span class="cr-chip">Version ' + S.ver + '</span>' : '');
  $('[data-url]').textContent = link(S).replace(/^https?:\/\//, ''); $('[data-try]').href = link(S);
  try { history.replaceState(null, '', '?' + C.query(S)); } catch (e) { /* file: */ }
}
function change() {
  draw1(); var me = ++turn; Q = null; $('[data-out]').innerHTML = ''; $('#cr-msg').textContent = 'Getting the questions…'; $('#cr-msg').className = 'cr-msg'; $('[data-tools]').hidden = true;
  questions(S).then(function (q) {
    if (me !== turn) return;
    Q = q; draw1(); key = C.keyOf(S, q.map(function (x) { return x.text || x.q; })); demo = false;
    var old = ''; try { old = sessionStorage.getItem('ll-cr-' + key) || ''; } catch (e) { /* blocked */ }
    $('#cr-in').value = old; $('#cr-in').placeholder = 'Amira ' + C.encode('x', C.BASE[S.k], q.map(function () { return 1; }), 1) + '\nBen ' + C.encode('y', C.BASE[S.k], q.map(function () { return 2; }), 2); results();
  }, function () { if (me === turn) $('#cr-msg').textContent = 'The questions did not load. Check the internet connection and choose the quiz again.'; });
}

/* ── step 2: names and codes ── */
function results() {
  if (!Q) return;
  var text = $('#cr-in').value, r = C.read(key, C.BASE[S.k], Q.length, text), msg = $('#cr-msg');
  try { if (text.trim() && !demo) sessionStorage.setItem('ll-cr-' + key, text); else sessionStorage.removeItem('ll-cr-' + key); } catch (e) { /* blocked */ }
  $('[data-demo]').hidden = !!text.trim(); $('[data-clear]').hidden = !text.trim();
  msg.className = 'cr-msg' + (r.bad.length ? ' is-bad' : r.rows.length ? ' is-ok' : '');
  msg.innerHTML = (r.rows.length ? '<b>' + r.rows.length + (r.rows.length === 1 ? ' student' : ' students') + ' in.</b> ' : '') + (r.bad.length ? 'Check ' + (r.bad.length === 1 ? 'this line' : 'these lines') + ': ' + r.bad.slice(0, 5).map(function (b) { return '<mark>' + esc(b) + '</mark>'; }).join(' ') + (r.bad.length > 5 ? ' and ' + (r.bad.length - 5) + ' more' : '') + '. A code for this quiz has ' + r.L + ' letters and numbers.' : r.rows.length ? '' : 'Codes for this quiz have ' + r.L + ' letters and numbers.');
  $('[data-empty]').hidden = !!r.rows.length; $('[data-tools]').hidden = !r.rows.length;
  var open = all('.cr-q[open]').map(function (d) { return d.dataset.i; });
  $('[data-out]').innerHTML = r.rows.length ? chart(C.stats(S, r.rows, Q.length)) : '';
  open.forEach(function (i) { var d = $('.cr-q[data-i="' + i + '"]'); if (d) d.open = true; });
}

/* ── step 3: the picture ── */
var KEYS = {t: [['a', '✓', 'right first time'], ['c', '✗', 'wrong first'], ['n', '–', 'no answer']], w: [['a', '✓', 'right first time'], ['b', '↻', 'right after a hint'], ['c', '✗', 'not right yet']]};
function pct(x) { return Math.round(100 * x) + '%'; }
function who(p, i) { return hide || !p.name ? 'Student ' + (i + 1) : esc(p.name); }
function state(v) { return C.first(S.k, v) ? 0 : S.k === 'w' ? (v === 1 ? 1 : 2) : v ? 1 : 2; }
function chart(st) {
  var K = KEYS[S.k], top = st.hard[0], tell = '';
  st.people.forEach(function (p, i) { p.i = i; });
  if (top.rate < .8) tell = '<b>Teach question ' + (top.i + 1) + ' again</b><span>' + (top.first === 0 ? 'Nobody' : top.first === 1 ? 'One student' : top.first + ' of ' + st.m) + ' got it right first time.</span>';
  else tell = '<b>The class is ready to move on</b><span>At least ' + pct(top.rate) + ' got every question right first time.</span>';
  var h = '<p class="cr-print">' + esc(title(S)) + ', ' + Q.length + ' questions, ' + new Date().toLocaleDateString('en-GB', {day: 'numeric', month: 'long', year: 'numeric'}) + '</p>' + (demo ? '<p class="cr-demo">Example class. Press “Clear the list” to start with your own.</p>' : '') +
    '<div class="cr-tiles"><div style="--k:#9AD0F5"><b>' + st.m + '</b><span>' + (st.m === 1 ? 'student' : 'students') + '</span></div><div style="--k:#8FDBA9"><b>' + pct(st.mean) + '</b><span>right first time</span></div><div class="cr-tell" style="--k:#FFD966">' + tell + '</div></div>';
  h += '<div class="cr-sub"><h3>Question by question</h3><div class="cr-sort" role="group" aria-label="Order"><button type="button" data-sort="" aria-pressed="' + !hard + '">In order</button><button type="button" data-sort="1" aria-pressed="' + hard + '">Hardest first</button></div></div>' +
    '<ul class="cr-key">' + K.map(function (k) { return '<li><i class="cr-' + k[0] + '" aria-hidden="true">' + k[1] + '</i>' + k[2] + '</li>'; }).join('') + '</ul><div class="cr-bars">' + (hard ? st.hard : st.qs).map(function (q) { return bar(q, st.m, K); }).join('') + '</div>';
  h += groups(st) + next(st) + grid(st, K);
  return h;
}
function bar(q, m, K) {
  var x = Q[q.i], parts = [q.first, q.mid, q.none], say = parts.map(function (n, i) { return n ? n + ' ' + K[i][2] : ''; }).filter(Boolean).join(', ');
  var trap = q.trapN > 1 ? x.opts.filter(function (o) { return o.v === q.trap; })[0] : null;
  return '<details class="cr-q" data-i="' + q.i + '"><summary><b class="cr-num">' + (q.i + 1) + '</b><span class="cr-qt">' + esc(short(x)) + '</span><span class="cr-bar" role="img" aria-label="' + say + '">' +
    parts.map(function (n, i) { return n ? '<i class="cr-' + K[i][0] + '" style="flex:' + n + '">' + (n / m >= .07 ? n : '') + '</i>' : ''; }).join('') + '</span><b class="cr-pc">' + pct(q.rate) + '</b></summary>' +
    '<div class="cr-more">' + (x.pic ? '<div class="cr-pic">' + x.pic + '</div>' : '') + '<div>' + (x.line ? '<p class="cr-line">' + esc(x.line) + '</p>' : '') + '<p class="cr-full">' + x.q + '</p><p class="cr-ans"><b>Answer:</b> ' + x.a + '</p>' + (S.k === 't' ? '<p>' + x.x + '</p>' : x.x) +
    (trap ? '<p class="cr-trap"><b>' + q.trapN + ' of ' + m + ' chose “' + trap.t + '” first.</b> ' + trap.why + '</p>' : '') + '</div></div></details>';
}
function short(x) { var d = document.createElement('div'); d.innerHTML = x.q; [].forEach.call(d.querySelectorAll('.llg-fr'), function (f) { f.textContent = f.children[0].textContent + '/' + f.children[1].textContent; }); [].forEach.call(d.querySelectorAll('svg,style,.katex-mathml'), function (e) { e.remove(); }); return d.textContent.replace(/\s+/g, ' ').replace(/\s*=\s*$/, '').trim() || x.text || 'Question'; }
/* three groups, each with a link to new questions at the right level */
function groups(st) {
  var i = C.LEVELS.indexOf(S.level), up = C.LEVELS[Math.min(2, i + 1)], down = C.LEVELS[Math.max(0, i - 1)];
  var G = [['#8FDBA9', 'Ready for more', '80% or more right first time', up, i < 2 ? 'Give them ' + up : 'Give them new ' + up + ' questions'], ['#FFD966', 'Nearly there', '50% to 79%', S.level, 'Give them new questions, ' + S.level + ' again'], ['#F9B3CB', 'Another look first', 'below 50%', down, i ? 'Go back to ' + down : 'Explain first, then new ' + down + ' questions']];
  return '<div class="cr-sub"><h3>Who needs what</h3></div><div class="cr-groups">' + G.map(function (g, k) {
    var p = st.groups[k], s = {k: S.k, id: S.id, level: g[3], n: S.n, ver: 'A', mix: g[3] === S.level ? S.mix : '', seed: C.newSeed()};
    return '<section style="--k:' + g[0] + '"><h4>' + g[1] + ' <span>' + p.length + '</span></h4><p class="cr-small">' + g[2] + '</p><p class="cr-names">' + (p.length ? p.map(function (x) { return '<span>' + who(x, x.i) + '</span>'; }).join('') : 'Nobody') + '</p>' + (p.length ? '<button type="button" data-give="' + esc(link(s)) + '">' + g[4] + ': copy link</button>' : '') + '</section>';
  }).join('') + '</div>';
}
function next(st) {
  var x = item(S), L = x.l || [], cat = {}, weak = '';
  if (S.k === 't') { st.qs.forEach(function (q) { var c = Q[q.i].cat, o = cat[c] = cat[c] || [0, 0]; o[0] += q.rate; o[1]++; }); weak = Object.keys(cat).sort(function (a, b) { return cat[a][0] / cat[a][1] - cat[b][0] / cat[b][1]; })[0]; if (cat[weak][0] / cat[weak][1] >= .8) weak = ''; }
  if (S.k === 'w') L = [{t: 'Print a worksheet', u: x.u + '?level=' + S.level}].concat(L);
  return '<div class="cr-sub"><h3>For the next lesson</h3></div><div class="cr-next">' + (weak ? '<p>The weakest part is <b>' + esc(weak) + '</b> (' + pct(cat[weak][0] / cat[weak][1]) + ' right first time).</p>' : '') + '<p class="cr-btns">' + L.map(function (l) { return '<a href="' + l.u + '" target="_blank" rel="noopener">' + esc(l.t) + '</a>'; }).join('') + '</p></div>';
}
function grid(st, K) {
  var p = st.people.slice(); if (!hide) p.sort(function (a, b) { return a.name.localeCompare(b.name) || a.i - b.i; });
  return '<div class="cr-sub"><h3>Student by student</h3></div><div class="cr-scroll" tabindex="0" role="region" aria-label="Results of every student"><table class="cr-grid2"><thead><tr><th scope="col">Student</th><th scope="col">Score</th>' + st.qs.map(function (q) { return '<th scope="col"><span class="visually-hidden">Question </span>' + (q.i + 1) + '</th>'; }).join('') + '</tr></thead><tbody>' +
    p.map(function (x) { return '<tr><th scope="row">' + who(x, x.i) + '</th><td class="cr-sc">' + x.score + '</td>' + x.s.map(function (v) { var k = K[state(v)]; return '<td><i class="cr-' + k[0] + '" title="' + k[2] + '"><span aria-hidden="true">' + k[1] + '</span><span class="visually-hidden">' + k[2] + '</span></i></td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
}

/* an example class: a few questions are harder than the rest, and one wrong answer is popular */
function example() {
  var r = window.LLG ? window.LLG.rng : window.LLWS.rng, x = r('demo' + S.seed), n = Q.length, easy = Q.map(function () { return .95 - .35 * x(); }), a = x.int(1, n - 1), b = (a + 2 + x.int(0, n - 4)) % n; easy[a] = .3; easy[b] = .5;
  return NAMES.map(function (name, i) {
    var skill = .55 + .6 * x(), s = Q.map(function (q, j) { var ok = x() < Math.min(.98, easy[j] * skill + .12); return S.k === 'w' ? (ok ? 2 : x() < .65 ? 1 : 0) : ok ? 1 : j === a && x() < .75 ? 3 : 2 + x.int(0, 2); });
    return name + ' ' + C.encode(key, C.BASE[S.k], s, i);
  }).join('\n');
}
function copy(text, b, done) {
  var was = b.innerHTML, say = function (t) { b.textContent = t; setTimeout(function () { b.innerHTML = was; }, 2200); };
  if (!navigator.clipboard) return window.prompt('Copy this:', text);
  navigator.clipboard.writeText(text).then(function () { say(done || 'Copied'); }, function () { window.prompt('Copy this:', text); });
}
function table() {
  var r = C.read(key, C.BASE[S.k], Q.length, $('#cr-in').value), st = C.stats(S, r.rows, Q.length), K = KEYS[S.k];
  return ['Student', 'Right first time', 'Out of'].concat(Q.map(function (q, i) { return 'Q' + (i + 1); })).join('\t') + '\n' + st.people.map(function (p, i) { return [hide || !p.name ? 'Student ' + (i + 1) : p.name.replace(/^[=+\-@]+/, ''), p.score, st.n].concat(p.s.map(function (v) { return K[state(v)][2]; })).join('\t'); }).join('\n');
}

root.addEventListener('click', function (e) {
  var b = e.target.closest('button'); if (!b) return; var d = b.dataset;
  if (d.kind) { if (d.kind !== S.k) { S.k = d.kind; S.id = last[S.k]; S.ver = 'A'; S.mix = ''; S.seed = C.newSeed(); options(); change(); } }
  else if (d.level) { S.level = d.level; S.mix = ''; change(); }
  else if ('new' in d) { S.seed = C.newSeed(); change(); }
  else if ('board' in d) window.LLKeep.share(link(S), title(S), b);
  else if ('copylink' in d) copy(link(S), b, 'Link copied');
  else if (d.give) copy(d.give, b, 'Link copied');
  else if ('demo' in d) { if (Q) { demo = true; $('#cr-in').value = example(); results(); $('#cr-3').scrollIntoView({block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'}); } }
  else if ('clear' in d) { demo = false; $('#cr-in').value = ''; results(); $('#cr-in').focus(); }
  else if ('names' in d) { hide = !hide; b.setAttribute('aria-pressed', String(hide)); b.textContent = hide ? 'Show names' : 'Hide names'; results(); }
  else if ('sort' in d) { hard = !!d.sort; results(); var f = $('[data-sort="' + (hard ? 1 : '') + '"]'); if (f) f.focus(); }
  else if ('table' in d) copy(table(), b, 'Copied. Paste it into a sheet');
  else if ('print' in d) window.print();
});
$('#cr-id').addEventListener('change', function () { S.id = last[S.k] = this.value; S.mix = ''; S.ver = 'A'; change(); });
$('#cr-n').addEventListener('change', function () { S.n = +this.value; change(); });
$('#cr-in').addEventListener('input', function () { demo = false; results(); });
root.hidden = false; options(); change();
})();
