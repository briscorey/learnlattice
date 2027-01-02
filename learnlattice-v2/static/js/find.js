/* /resources/: find anything by subject, grade, need, criterion, type or words. Rules (LLFind) are pure and tested in
   tests/find.test.js; the DOM part only reads clicks, keeps the URL and draws. Index and ranking: static/js/search.js. */
(function (root) {
  'use strict';
  var KEYS = ['subject', 'grade', 'need', 'crit', 'type'];
  /* what each type in the index is for; a type not listed shows only for a typed search (guides, hubs, blog posts) */
  var NEED = { 'Investigation': 'teach', 'Thinking Task': 'teach', 'Three-Act Task': 'teach', 'IDU': 'teach', 'Lab Activity': 'teach', 'Case Study': 'teach',
    'Simulation Activity': 'teach', 'Comparison Task': 'teach', 'Fieldwork Study': 'teach', 'Explainer': 'teach', 'Worked example': 'teach', 'Interactive': 'teach', 'Unit plan': 'teach', 'Comic': 'teach',
    'Virtual lab': 'lab', 'Worksheet generator': 'practise', 'Game': 'practise', 'Summative Task': 'assess', 'Criterion B Pack': 'assess',
    'Investigation Pack': 'assess', 'Exemplar': 'assess', 'Exam Practice': 'assess', 'Rubric guide': 'assess', 'EAL unit': 'eal', 'EAL support': 'eal' };
  var SPACE = ['Earth Science', 'Space Science'], BIO = ['Biology', 'Ecology'];
  function has(it, k, v) {
    if (k === 'grade') return it.grades.indexOf(v) > -1;
    if (k === 'crit') return it.crit.indexOf(v) > -1;
    if (k === 'type') return it.type === v;
    if (k === 'need') return NEED[it.type] === v;
    if (v === 'Earth and space') return it.subjects.some(function (s) { return SPACE.indexOf(s) > -1; });
    if (v === 'Biology') return it.subjects.some(function (s) { return BIO.indexOf(s) > -1; });
    if (v === 'Science') return it.subjects.some(function (s) { return s !== 'Mathematics'; });
    return it.subjects.indexOf(v) > -1;
  }
  function blank() { return { q: '', subject: '', grade: '', need: '', crit: '', type: '' }; }
  /* lock: a grade page's own grade. It is always on, so it is no filter of the reader's and stays out of the address */
  function on(s, lock) { return !!(s.q || KEYS.some(function (k) { return s[k] && !(lock && k === 'grade'); })); }
  /* also reads old links: ?grade=Grade+8, ?criterion=B, ?criterion=Criterion+B, ?subject=Space+Science */
  function parse(search) {
    var p = new URLSearchParams(search), s = blank();
    s.q = (p.get('q') || '').trim();
    s.subject = p.get('subject') || ''; if (SPACE.indexOf(s.subject) > -1) s.subject = 'Earth and space'; if (s.subject === 'Ecology') s.subject = 'Biology';
    s.grade = ((p.get('grade') || '').match(/\d+/) || [''])[0];
    s.need = p.get('need') || ''; s.type = p.get('type') || '';
    s.crit = ((p.get('crit') || p.get('criterion') || '').match(/[A-D]$/) || [''])[0];
    return s;
  }
  function url(s, lock) {
    var p = new URLSearchParams();
    ['q'].concat(KEYS).forEach(function (k) { if (s[k] && !(lock && k === 'grade')) p.set(k, s[k]); });
    var t = p.toString(); return t ? '?' + t : '';
  }
  function pool(items, s, skip) {
    return items.filter(function (it) {
      if (!s.q && !NEED[it.type]) return false;
      return KEYS.every(function (k) { return k === skip || !s[k] || has(it, k, s[k]); });
    });
  }
  function order(S, list, q) {
    if (!q) return { hits: list, partial: false };
    var r = S.rank(list, q); return { hits: r ? r.map(function (h) { return h.it; }) : [], partial: !!(r && r.partial), read: (r && r.read) || '' };
  }
  /* with no words typed, mix the types so the first screen is not twelve of the same thing */
  function mix(list) {
    var by = {}, names = [], out = [];
    list.forEach(function (it) { var k = NEED[it.type] || 'z'; if (!by[k]) { by[k] = []; names.push(k); } by[k].push(it); });
    names.sort(function (a, b) { return 'teach lab practise assess eal z'.indexOf(a) - 'teach lab practise assess eal z'.indexOf(b); });
    while (out.length < list.length) names.forEach(function (k) { if (by[k].length) out.push(by[k].shift()); });
    return out;
  }
  /* whole units open the list (four of them), then the other types in turn: "Teach a lesson" is not a page of comics */
  function lead(list, byType) {
    var u = list.filter(function (it) { return it.type === 'Unit plan'; }).slice(0, 4), rest = list.filter(function (it) { return u.indexOf(it) < 0; });
    if (!byType) return u.concat(mix(rest));
    var by = {}, names = [], out = u;
    rest.forEach(function (it) { if (!by[it.type]) { by[it.type] = []; names.push(it.type); } by[it.type].push(it); });
    while (out.length < list.length) names.forEach(function (k) { if (by[k].length) out.push(by[k].shift()); });
    return out;
  }
  /* the class games fit every topic of both subjects: with no words typed they come after the pages about the subject */
  function general(it) { return it.type === 'Game' && it.subjects.indexOf('Mathematics') > -1 && it.subjects.indexOf('Science') > -1; }
  function results(S, items, s) {
    var r = order(S, pool(items, s), s.q);
    if (!s.q) r.hits = r.hits.filter(function (it) { return !general(it); }).concat(r.hits.filter(general));
    if (!s.q && !s.type) r.hits = lead(r.hits, !!s.need);
    return r;
  }
  /* how many results a chip would give, with everything else as it is */
  function count(S, items, s, k, v, base) { return (base || order(S, pool(items, s, k), s.q).hits).filter(function (it) { return has(it, k, v); }).length; }
  var API = { NEED: NEED, KEYS: KEYS, blank: blank, on: on, parse: parse, url: url, pool: pool, order: order, mix: mix, results: results, count: count, has: has };
  if (typeof module !== 'undefined' && module.exports) { module.exports = API; return; }
  root.LLFind = API;

  var box = document.querySelector('[data-fd]'), S = root.llSearch;
  if (!box || !S) return;
  var $ = function (n) { return box.querySelector('[data-fd-' + n + ']'); }, PAGE = 12, shown = PAGE, items = null, failed = false, LOCK = box.getAttribute('data-grade') || '', state = read(), timer, wait;
  var input = $('q'), grid = $('grid'), status = $('status'), more = $('showmore'), esc = S.esc;

  function read() { var s = parse(location.search); if (LOCK) s.grade = LOCK; return s; }
  function button(k, v, html, cls) { var b = document.createElement('button'); b.type = 'button'; b.className = cls; b.setAttribute('data-fd-f', k); b.setAttribute('data-v', v); b.setAttribute('aria-pressed', 'false'); b.innerHTML = html; return b; }
  [].forEach.call(box.querySelectorAll('a[data-fd-f]'), function (a) { a.parentNode.replaceChild(button(a.getAttribute('data-fd-f'), a.getAttribute('data-v'), a.innerHTML, a.className), a); });
  $('more').hidden = false; box.classList.add('is-live');

  function card(it, toks) {
    var g = S.gradeLabel(it.grades), c = it.crit.split('').sort().join(' ');
    return '<a class="fd-card fd-card--' + (NEED[it.type] || 'more') + '" href="' + esc(it.url) + '">' + S.typeChip(it) + '<b>' + S.mark(it.title, toks) + '</b>' +
      (it.desc ? '<span class="fd-d">' + S.mark(it.desc, toks) + '</span>' : '') +
      '<span class="fd-m">' + [it.subjects[0], g, c && 'Criterion ' + c].filter(Boolean).map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</span></a>';
  }
  function chips() {
    var bases = {};
    [].forEach.call(box.querySelectorAll('button[data-fd-f]'), function (b) {
      var k = b.getAttribute('data-fd-f'), v = b.getAttribute('data-v'), pressed = state[k] === v, n = b.querySelector('i');
      b.setAttribute('aria-pressed', pressed ? 'true' : 'false');
      if (!items) return;
      bases[k] = bases[k] || order(S, pool(items, state, k), state.q).hits;
      var c = count(S, items, state, k, v, bases[k]);
      if (n) n.textContent = ' ' + c;
      b.disabled = !c && !pressed;
      if (k === 'type') b.hidden = !c && !pressed;
    });
  }
  /* My shelf (static/js/keep.js): shown when no filter is on and something is saved, or when a link asked for it */
  function shelf(live) {
    var K = root.LLKeep, el = $('shelf'); if (!K || !el) return;
    var l = K.read(), asked = location.hash === '#my-shelf';
    el.hidden = live || !(l.length || asked); $('shelf-empty').hidden = !!l.length;
    $('shelf-list').innerHTML = l.map(function (x) { return '<li><a class="fd-card fd-card--' + (NEED[x.y] || 'more') + '" href="' + esc(x.u) + '">' + S.typeChip({ type: x.y }) + '<b>' + esc(x.t) + '</b></a><button type="button" data-fd-off="' + esc(x.u) + '">Remove<span class="sr-only"> ' + esc(x.t) + '</span></button></li>'; }).join('');
  }
  function draw() {
    var live = on(state, LOCK);
    input.value === state.q || document.activeElement === input || (input.value = state.q);
    $('clear').hidden = !state.q; $('reset').hidden = !live; $('results').hidden = !live; $('topics').hidden = live;
    if (state.crit || state.type) $('more').open = true;
    shelf(live); chips();
    $('see').hidden = true;
    if (!live) { status.textContent = ''; return; }
    if (failed) { status.textContent = 'The list could not load. Please refresh the page, or open the full list below.'; return; }
    if (!items) { status.textContent = 'Loading…'; return; }
    var r = results(S, items, state), n = r.hits.length, toks = state.q ? S.parse(state.q).toks : [];
    clearTimeout(wait);
    wait = setTimeout(function () { status.textContent = n ? (r.read ? 'Showing results for “' + r.read + '”. ' : '') + (r.partial ? 'No page matches every word. Closest: ' : '') + n + (n === 1 ? ' result' : ' results') : ''; }, 250);
    $('see').hidden = !n; $('see').textContent = 'See ' + n + (n === 1 ? ' result' : ' results') + ' ↓';
    grid.innerHTML = n ? r.hits.slice(0, shown).map(function (it) { return card(it, toks); }).join('')
      : '<div class="fd-none"><p><b>Nothing matches yet.</b> Remove a filter, or try a shorter word such as density or fractions.</p><p>Can’t find it? <a href="/about/#contact">Tell me</a> and I’ll see what I can make.</p></div>';
    more.hidden = n <= shown; more.textContent = 'Show ' + Math.min(PAGE, n - shown) + ' more';
  }
  function set(push) { shown = PAGE; var u = location.pathname + url(state, LOCK) + (on(state, LOCK) ? '' : location.hash); try { history[push ? 'pushState' : 'replaceState'](null, '', u); } catch (e) { /* private mode */ } draw(); }

  box.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-fd-f]');
    if (b) { var k = b.getAttribute('data-fd-f'), v = b.getAttribute('data-v'); state[k] = state[k] === v ? '' : v; set(true); return; }
    var off = e.target.closest('[data-fd-off]');
    if (off) { var K = root.LLKeep; K.write(K.read().filter(function (x) { return x.u !== off.getAttribute('data-fd-off'); })); draw(); $('shelf').hidden = false; $('shelf').querySelector('h2').focus(); return; }
    if (e.target === $('reset')) { state = blank(); state.grade = LOCK; input.value = ''; $('more').open = false; set(true); input.focus(); }
    if (e.target === $('clear')) { state.q = ''; input.value = ''; set(false); input.focus(); }
    if (e.target === $('see')) $('results').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    if (e.target === more) { var from = shown; shown += PAGE; draw(); var c = grid.children[from]; if (c) c.focus(); }
  });
  input.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(function () { state.q = input.value.trim(); set(false); }, 150); });
  $('form').addEventListener('submit', function (e) { e.preventDefault(); clearTimeout(timer); state.q = input.value.trim(); set(false); });
  /* grade pages: #mathematics (an old link) opens that list */
  function openList() { var d = location.hash.length > 1 && document.getElementById(location.hash.slice(1)); if (d && d.tagName === 'DETAILS' && box.contains(d)) { d.open = true; d.scrollIntoView(); } }
  root.addEventListener('hashchange', function () { draw(); openList(); }); root.addEventListener('pageshow', function (e) { if (e.persisted) draw(); });
  root.addEventListener('popstate', function () { state = read(); input.value = state.q; shown = PAGE; draw(); });

  function start() {
    S.load().then(function (d) {
      items = d; var t = {}; d.forEach(function (it) { if (NEED[it.type]) t[it.type] = (t[it.type] || 0) + 1; });
      Object.keys(t).sort(function (a, b) { return t[b] - t[a] || a.localeCompare(b); }).forEach(function (n) { $('types').appendChild(button('type', n, esc(n) + '<i></i>', 'sp-f')); });
      draw();
    }, function () { failed = true; draw(); });
  }
  /* phone: the button to the results goes away once they are on the screen */
  if (root.IntersectionObserver) new IntersectionObserver(function (e) { box.classList.toggle('fd-at', e[0].isIntersecting); }, { rootMargin: '0px 0px -30% 0px' }).observe($('results'));
  input.value = state.q; draw(); start();
  openList();
  if (location.hash === '#my-shelf' && $('shelf') && !$('shelf').hidden) $('shelf').scrollIntoView();
})(typeof window !== 'undefined' ? window : this);
