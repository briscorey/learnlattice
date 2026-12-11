/* Worksheet generator finder (/worksheets/, layouts/worksheets/list.html). Progressive enhancement: without this
   script the search box and grade chips are plain links to the A–Z list. With it, typing or picking a grade filters
   the generators live into compact rows (never big cards) and hides the branch tiles; clearing brings them back.
   The state is kept in the URL (?q=&grade=) so a filtered view can be shared. Nothing is stored or sent. */
(function () {
  var root = document.querySelector('[data-wsf]');
  if (!root) return;
  var q = root.querySelector('[data-wsf-q]'), form = root.querySelector('[data-wsf-form]');
  var clear = root.querySelector('[data-wsf-clear]'), box = root.querySelector('[data-wsf-results]');
  var count = root.querySelector('[data-wsf-count]'), none = root.querySelector('[data-wsf-none]');
  var list = box.querySelector('ol'), browse = document.querySelector('[data-wsf-browse]');
  var items = [].slice.call(root.querySelectorAll('[data-wsf-item]'));
  var chips = [].slice.call(root.querySelectorAll('[data-wsf-g]'));
  var grade = '';
  // words teachers type that the titles do not use
  var ALIAS = { pemdas: 'bidmas', bodmas: 'bidmas', bedmas: 'bidmas', percent: 'percentage', stats: 'statistic',
    gcf: 'hcf', gcd: 'hcf', primes: 'prime', solve: 'solv', factorize: 'factoris', factorise: 'factoris',
    simplify: 'simplif', probabilities: 'probabilit', pythagorean: 'pythagoras', 'nth': 'nth term' };
  items.forEach(function (li, i) { li._i = i; li._s = li.getAttribute('data-s') || ''; li._g = ' ' + (li.getAttribute('data-g') || '') + ' '; li._t = (li.querySelector('b') || li).textContent.toLowerCase(); });

  chips.forEach(function (a) {
    a.setAttribute('role', 'button');
    a.setAttribute('aria-pressed', 'false');
    a.addEventListener('click', function (e) {
      e.preventDefault();
      grade = grade === a.getAttribute('data-wsf-g') ? '' : a.getAttribute('data-wsf-g');
      run(true);
    });
    a.addEventListener('keydown', function (e) { if (e.key === ' ') { e.preventDefault(); a.click(); } });
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var first = list.querySelector('li:not([hidden]) a');
    if (first && q.value.trim()) first.focus();
  });
  q.addEventListener('input', function () { run(true); });
  q.addEventListener('keydown', function (e) { if (e.key === 'Escape' && q.value) { q.value = ''; run(true); } });
  clear.addEventListener('click', function () { q.value = ''; grade = ''; run(true); q.focus(); });

  function words(s) {
    s = s.toLowerCase().replace(/[^a-z0-9%²³ ]+/g, ' ').trim();
    if (!s) return [];
    return s.split(/\s+/).map(function (w) { return ALIAS[w] || (w.length > 4 ? w.replace(/(es|s)$/, '') : w); });
  }

  function run(push) {
    var ws = words(q.value), on = ws.length > 0 || grade !== '', shown = 0;
    chips.forEach(function (a) { a.setAttribute('aria-pressed', a.getAttribute('data-wsf-g') === grade ? 'true' : 'false'); });
    var ranked = items.map(function (li) {
      var ok = !grade || li._g.indexOf(' ' + grade + ' ') >= 0, score = 0;
      ws.forEach(function (w) {
        if (!ok) return;
        if (li._t.indexOf(w) >= 0) score += 10; else if (li._s.indexOf(w) >= 0) score += 1; else ok = false;
      });
      return { li: li, ok: ok, score: score };
    });
    ranked.sort(function (a, b) { return b.score - a.score || a.li._i - b.li._i; });
    ranked.forEach(function (r) { r.li.hidden = !(on && r.ok); if (on && r.ok) shown++; list.appendChild(r.li); });
    box.hidden = !on;
    clear.hidden = !on;
    if (browse) browse.hidden = on && shown > 0;
    none.hidden = !(on && shown === 0);
    count.textContent = on ? (shown + ' generator' + (shown === 1 ? '' : 's') + (grade ? ' for Grade ' + grade : '') +
      (ws.length ? ' matching “' + q.value.trim() + '”' : '')) : '';
    if (push && window.history && history.replaceState) {
      var u = new URL(location.href);
      u.searchParams.delete('q'); u.searchParams.delete('grade');
      if (q.value.trim()) u.searchParams.set('q', q.value.trim());
      if (grade) u.searchParams.set('grade', grade);
      u.hash = '';
      history.replaceState(null, '', u.pathname + u.search);
    }
  }

  var p = new URLSearchParams(location.search);
  if (p.get('q')) q.value = p.get('q');
  if (p.get('grade') && chips.some(function (a) { return a.getAttribute('data-wsf-g') === p.get('grade'); })) grade = p.get('grade');
  if (q.value || grade) run(false);
})();
