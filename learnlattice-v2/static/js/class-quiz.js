/* /students/quiz/: one review question at a time, a reason for every answer, and a result code for the teacher at the end.
   The quiz comes from the address (?t=body&seed=K7F2M&level=bronze&n=10), so a class gets the same questions. The answers
   stay in this tab (sessionStorage) for a refresh, and nothing is sent anywhere. Code and questions: js/class-code.js */
(function () {
'use strict';
var box = document.querySelector('[data-cq]'), C = window.LLClass, D = JSON.parse(document.getElementById('cq-data').textContent), set = C.setOf(new URLSearchParams(location.search));
var LV = {bronze: 'Bronze', silver: 'Silver', gold: 'Gold'}, L, Q, A, key, at = 0, tries = [], calm = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
function load(src) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
function keep() { try { sessionStorage.setItem('ll-cq-' + key, JSON.stringify(A)); } catch (e) { /* blocked */ } }
if (!set || set.k !== 't' || !D.t[set.id]) { box.querySelector('[data-pick]').hidden = false; box.querySelector('[data-wait]').hidden = true; return; }
if (!set.seed) { set.seed = C.newSeed(); history.replaceState(null, '', '?' + C.query(set, true)); }
load(D.js.g).then(function () { L = window.LLG; return load(D.t[set.id].j); }).then(function () {
  Q = C.questions(L, set); key = C.keyOf(set, Q.map(function (q) { return q.q; }));
  try { A = JSON.parse(sessionStorage.getItem('ll-cq-' + key)); } catch (e) { /* blocked */ }
  if (!Array.isArray(A) || A.length !== Q.length) A = Q.map(function () { return 0; });
  while (at < Q.length && A[at]) at++;
  document.querySelector('[data-cq-h]').textContent = D.t[set.id].n;
  document.querySelector('[data-cq-line]').innerHTML = '<span class="cq-lv cq-' + set.level + '">' + LV[set.level] + '</span> ' + Q.length + ' questions. Your first answer counts, so think before you tap.';
  box.querySelector('[data-wait]').hidden = true; at < Q.length ? ask() : end();
}).catch(function () { box.querySelector('[data-wait]').textContent = 'The questions did not load. Check the internet connection and open the link again.'; });

function dots() {
  return '<ol class="cq-dots" aria-label="Your answers so far">' + Q.map(function (q, i) { var a = A[i]; return '<li class="' + (a === 1 ? 'ok' : a ? 'no' : i === at ? 'now' : '') + '"><span class="visually-hidden">Question ' + (i + 1) + ': ' + (a === 1 ? 'right first time' : a ? 'not right first time' : 'no answer yet') + '</span><i aria-hidden="true">' + (a === 1 ? '✓' : a ? '↻' : i + 1) + '</i></li>'; }).join('') + '</ol>';
}
var stage = box.querySelector('[data-stage]');
function ask() {
  var q = Q[at];
  stage.innerHTML = dots() + '<div class="cq-card"><p class="cq-n">Question ' + (at + 1) + ' of ' + Q.length + '</p>' + (q.pic ? '<div class="cq-pic">' + q.pic + '</div>' : '') +
    '<h2 tabindex="-1">' + q.q + '</h2><div class="cq-opts">' + q.opts.map(function (o, i) { return '<button type="button" data-o="' + i + '"><i aria-hidden="true">' + 'ABCD'[i] + '</i><span>' + o.t + '</span></button>'; }).join('') +
    '</div><div class="cq-fb" role="status" aria-live="polite"></div></div>';
  if (at || tries.length) stage.querySelector('h2').focus({preventScroll: true});
  if (stage.getBoundingClientRect().top < 0) stage.scrollIntoView({block: 'start'});
}
stage.addEventListener('click', function (e) {
  var b = e.target.closest('button'); if (!b) return;
  if (b.hasAttribute('data-next')) { at++; while (at < Q.length && A[at]) at++; return at < Q.length ? ask() : end(); }
  if (b.hasAttribute('data-copy')) return;
  if (!b.hasAttribute('data-o') || b.getAttribute('aria-disabled')) return;
  var q = Q[at], o = q.opts[+b.dataset.o], fb = stage.querySelector('.cq-fb'), fresh = !A[at];
  if (fresh) { A[at] = o.v; keep(); tries.push(at); }
  if (o.v !== 1) { b.className = 'no'; b.setAttribute('aria-disabled', 'true'); b.querySelector('i').textContent = '✗'; fb.className = 'cq-fb no'; fb.innerHTML = '<b>Not this one.</b> ' + o.why + ' <b>Try again.</b>'; fb.scrollIntoView({block: 'nearest', behavior: calm}); return; }
  [].forEach.call(stage.querySelectorAll('[data-o]'), function (x) { x.setAttribute('aria-disabled', 'true'); if (x !== b && x.className !== 'no') x.className = 'off'; });
  b.className = 'ok'; b.querySelector('i').textContent = '✓'; fb.className = 'cq-fb ok';
  var more = A.some(function (a) { return !a; });
  fb.innerHTML = '<b>' + (fresh ? 'Right, first time!' : 'Right!') + '</b> ' + q.x + '<p><button type="button" class="cq-go" data-next>' + (more ? 'Next question' : 'See my result') + '</button></p>';
  stage.querySelector('.cq-dots').outerHTML = dots(); fb.querySelector('button').focus({preventScroll: true}); fb.scrollIntoView({block: 'nearest', behavior: calm});
});
function end() {
  var n = A.filter(function (a) { return a === 1; }).length, miss = Q.map(function (q, i) { return i; }).filter(function (i) { return A[i] !== 1; }), code = C.encode(key, 5, A, C.hash(key + A.join('')) >>> 3);
  try { var old = sessionStorage.getItem('ll-cq-code-' + key); if (old && String(C.decode(key, 5, Q.length, old)) === String(A)) code = old; else { code = C.encode(key, 5, A); sessionStorage.setItem('ll-cq-code-' + key, code); } } catch (e) { /* blocked: the code above */ }
  stage.innerHTML = dots() + '<div class="cq-card cq-end"><div class="cq-zoo" aria-hidden="true">' + ['glad', n >= Q.length * .8 ? 'wow' : 'happy', 'glad'].map(function (m, i) { return L.creature(set.seed + i, {mood: m, size: 92}); }).join('') + '</div><h2 tabindex="-1">' + n + ' out of ' + Q.length + ' right first time</h2>' +
    '<p>' + (n === Q.length ? 'Every one. Well done!' : n >= Q.length * .8 ? 'You know this topic well.' : n >= Q.length * .5 ? 'A good start. Look at the questions below once more.' : 'Now you know what to practise. Look at the questions below once more.') + '</p>' + C.panel(code) +
    (miss.length ? '<details class="cq-again"><summary>Look again at ' + miss.length + (miss.length === 1 ? ' question' : ' questions') + '</summary><ol>' + miss.map(function (i) { return '<li value="' + (i + 1) + '"><p>' + Q[i].q + '</p><p><b>' + Q[i].a + '</b> ' + Q[i].x + '</p></li>'; }).join('') + '</ol></details>' : '') + '</div>';
  stage.querySelector('h2').focus({preventScroll: true}); stage.scrollIntoView({block: 'start'});
}
})();
