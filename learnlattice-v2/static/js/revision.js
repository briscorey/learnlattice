/* /revision/ (layouts/pages/revision.html): flashcards, a quick quiz or formulas for 3, 5 or 10 minutes.
   Data: /js/revision-data.json {words, questions, formulas}: s = subject, q = front or question, a = answer, e = example or note, w = wrong answers. */
(function () {
  'use strict';
  var root = document.querySelector('[data-rvn]'); if (!root) return;
  var $ = function (n) { return root.querySelector('[data-rvn-' + n + ']'); };
  var set = $('set'), play = $('play'), end = $('end'), card = $('card'), data = null, tick = 0, left = 0, total = 0;
  var deck = [], at = 0, right = 0, done = 0, missed = [], mode = 'words', open = false, busy = false, count = 0, wait = 0;
  function make(tag, cls, text, parent) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; if (parent) parent.appendChild(e); return e; }
  function mix(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pick(n) { return set.elements[n].value; }
  function load() { return data ? Promise.resolve(data) : fetch(root.dataset.src).then(function (r) { if (!r.ok) throw r; return r.json(); }).then(function (d) { data = d; return d; }); }
  function cards(d) {
    var s = pick('topic'); mode = pick('mode');
    return d[mode].filter(function (x) { return s === 'all' || x.s === s || (x.s === 'Science' && s !== 'Maths'); });
  }
  set.addEventListener('submit', function (e) {
    e.preventDefault();
    load().then(function (d) {
      deck = mix(cards(d)); count = deck.length;
      if (!count) { $('none').textContent = 'There are no formulas for this topic. Try flashcards.'; return; }
      $('none').textContent = ''; at = right = done = 0; missed = []; total = left = +pick('mins') * 60;
      set.hidden = end.hidden = true; play.hidden = false; clock(); clearInterval(tick); tick = setInterval(function () { left--; clock(); if (left <= 0) finish(); }, 1000);
      next();
    }).catch(function () { $('none').textContent = 'The cards did not load. Check your connection and press Start again.'; });
  });
  set.addEventListener('change', function () { $('none').textContent = ''; });
  function clock() {
    var l = Math.max(0, left); $('time').textContent = Math.floor(l / 60) + ':' + ('0' + l % 60).slice(-2);
    $('line').style.width = 100 * l / total + '%';
  }
  function next() {
    if (at >= deck.length) { finish(); return; }
    var x = deck[at]; open = busy = false; card.textContent = ''; card.className = 'rvn-card'; $('n').textContent = (at + 1) + ' of ' + count;
    make('p', 'rvn-s', x.s === 'Science' ? 'All sciences' : x.s, card); make('h2', '', x.q, card);
    if (mode === 'questions') {
      var ol = make('ol', 'rvn-a', null, card);
      mix([x.a].concat(x.w)).forEach(function (t) { var b = make('button', '', t, make('li', '', null, ol)); b.type = 'button'; b.addEventListener('click', function () { choose(b, x); }); });
      card.focus({ preventScroll: true });
    } else { var b = make('button', 'rvn-go', mode === 'words' ? 'Show the meaning' : 'Show the formula', card); b.type = 'button'; b.addEventListener('click', turn); b.focus({ preventScroll: true }); }
  }
  function turn() {
    if (open) return; open = true; var x = deck[at]; card.querySelector('.rvn-go').remove(); card.classList.add('is-open');
    var a = make('p', mode === 'words' ? 'rvn-m' : 'rvn-f', x.a, card); a.tabIndex = -1; if (x.e) make('p', 'rvn-e', x.e, card);
    var r = make('div', 'rvn-two', null, card);
    [['Not yet', false], ['I knew it', true]].forEach(function (o) { var b = make('button', o[1] ? 'is-yes' : 'is-no', o[0], r); b.type = 'button'; b.addEventListener('click', function () { mark(o[1]); }); });
    a.focus({ preventScroll: true });
  }
  function mark(ok) { if (!open) return; done++; if (ok) right++; else missed.push(deck[at]); at++; next(); }
  function choose(b, x) {
    if (busy) return; busy = true; var ok = b.textContent === x.a; done++; if (ok) right++; else missed.push(x);
    card.querySelectorAll('.rvn-a button').forEach(function (o) { o.disabled = true; if (o.textContent === x.a) o.className = 'is-yes'; }); if (!ok) b.className = 'is-no';
    var say = make('p', 'rvn-say', ok ? 'Yes.' : 'Not this time. The answer is: ' + x.a, card); say.setAttribute('role', 'status');
    var go = make('button', 'rvn-go', 'Next', card); go.type = 'button'; go.addEventListener('click', function () { clearTimeout(wait); at++; next(); }); go.focus({ preventScroll: true });
    if (ok) wait = setTimeout(function () { if (!play.hidden && busy) { at++; next(); } }, 900);
  }
  function finish() {
    clearInterval(tick); clearTimeout(wait); play.hidden = true; end.hidden = false;
    $('score').textContent = done ? right + ' of ' + done + (mode === 'questions' ? ' right.' : ' known.') : 'No cards this time.';
    var box = $('miss'), dl = box.querySelector('dl'); dl.textContent = ''; box.hidden = !missed.length;
    missed.slice(0, 12).forEach(function (x) { make('dt', '', x.q, dl); make('dd', '', x.a, dl); });
    end.querySelector('h2').textContent = left > 0 && done >= count ? 'You finished the set' : 'Time to stop'; end.querySelector('h2').focus({ preventScroll: true }); root.scrollIntoView({ block: 'start' });
  }
  $('stop').addEventListener('click', finish);
  $('again').addEventListener('click', function () { end.hidden = true; set.hidden = false; set.querySelector('.rvn-go').focus({ preventScroll: true }); });
  document.addEventListener('keydown', function (e) {
    if (play.hidden || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return;
    if (e.key === 'Escape') finish();
    else if (mode === 'questions') { var b = /^[1-4]$/.test(e.key) && card.querySelectorAll('.rvn-a button')[e.key - 1]; if (b) b.click(); }
    else if (e.key === ' ' && !open && !/^(BUTTON|A)$/.test(document.activeElement.tagName)) { e.preventDefault(); turn(); }
    else if (open && e.key === 'ArrowRight') { e.preventDefault(); mark(true); }
    else if (open && e.key === 'ArrowLeft') { e.preventDefault(); mark(false); }
  });
}());
