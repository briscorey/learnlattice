/* Paper picker: tap a grade, a subject and a criterion, and only the matching papers stay. Tap a button again to let go of it. */
(function () {
  var STEP = 6;
  document.querySelectorAll('[data-ppk]').forEach(function (box) {
    var pick = { g: '', s: '', c: '' }, open = STEP, start = +box.dataset.ppk;      // start: papers before the first choice
    var items = [].slice.call(box.querySelectorAll('.ppk-l > li')), keys = [].slice.call(box.querySelectorAll('button[data-k]'));
    var say = box.querySelector('[data-ppk-n]'), more = box.querySelector('[data-ppk-more]'), none = box.querySelector('[data-ppk-0]'), clear = box.querySelector('[data-ppk-clear]'), hint = box.querySelector('[data-ppk-w]');
    function fits(li) {
      return (!pick.g || li.dataset.g.split(' ').indexOf(pick.g) > -1) && (!pick.s || li.dataset.s === pick.s) && (!pick.c || li.className === 'ppk-' + pick.c);
    }
    function fill(li) {                  // picture and PDF links; the first six papers have them in the HTML
      var b = li.querySelector('b'), slug = li.querySelector('.ppk-l div>a').getAttribute('href').split('/')[2], span = li.querySelector('span');
      if (!b.firstElementChild) { var i = new Image(74, 105); i.alt = ''; i.src = '/img/papers/pages/' + slug + '-1.webp'; b.appendChild(i); }
      if (!span) {
        span = document.createElement('span');
        [['student', 'Student PDF'], ['teacher', 'Answers']].forEach(function (k) { var a = document.createElement('a'); a.href = '/downloads/papers/' + slug + '-' + k[0] + '.pdf'; a.textContent = k[1]; span.appendChild(a); });
        li.querySelector('div').appendChild(span);
      }
      [].forEach.call(span.children, function (a, n) { a.download = ''; a.dataset.paper = n ? 'teacher' : 'student'; });
    }
    function draw() {
      var n = 0, parts = [pick.g && 'Grade ' + pick.g, pick.s && (pick.s === 'math' ? 'maths' : 'science'), pick.c && 'Criterion ' + pick.c].filter(Boolean);
      var cap = parts.length || start ? open : 0;
      items.forEach(function (li) { var ok = fits(li); if (ok) n++; li.hidden = !ok || n > cap; if (!li.hidden) fill(li); });
      keys.forEach(function (b) { b.setAttribute('aria-pressed', String(pick[b.dataset.k] === b.dataset.v)); });
      say.textContent = n + (n === 1 ? ' paper' : ' papers') + (parts.length ? ': ' + parts.join(', ') : start ? '' : '. Tap a grade to start.');
      more.hidden = !cap || n <= cap; if (hint) hint.hidden = !cap || !n; none.hidden = n > 0; clear.hidden = !parts.length;
      if (!more.hidden) more.textContent = 'Show ' + (n - open) + ' more';
    }
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.k) { pick[b.dataset.k] = pick[b.dataset.k] === b.dataset.v ? '' : b.dataset.v; open = STEP; }
      else if (b === more) { var first = items.filter(fits)[open]; open = Infinity; draw(); if (first) first.querySelector('.ppk-l div>a').focus({ preventScroll: true }); return; }
      else if (b === clear) { pick = { g: '', s: '', c: '' }; open = STEP; keys[0].focus({ preventScroll: true }); }
      draw();
    });
    var q = new URLSearchParams(location.search), g = q.get('grade'), s = (q.get('subject') || '').toLowerCase(), c = (q.get('criterion') || '').toUpperCase();
    if (/^(6|7|8|9|10)$/.test(g)) pick.g = g;
    if (/^maths?$/.test(s)) pick.s = 'math'; else if (s === 'science') pick.s = s;
    if (/^[A-D]$/.test(c)) pick.c = c;
    draw();
  });
})();
