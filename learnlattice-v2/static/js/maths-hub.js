/* Maths hub filters (/subjects/mathematics/ and the maths branch hubs).
   No framework: every card carries data-grades, data-crit, data-type, data-branch, data-text (and data-tier when it has one).
   One value per filter; filters combine with AND. State lives in the query string so links
   such as /subjects/mathematics/?type=exemplar#browse open pre-filtered.
   When the browser has data-mh-src, the page renders only the first cards; the full set (the same card
   markup, from partial maths/index.html) is fetched once, the first time a filter, the search or
   "Show all" is used. */
(function () {
  var root = document.querySelector('[data-mh-browser]');
  if (!root) return;
  var grid = root.querySelector('.mh-grid');
  var cards = [].slice.call(root.querySelectorAll('.mh-card'));
  var chips = [].slice.call(root.querySelectorAll('[data-f]'));
  var q = root.querySelector('[data-mh-q]');
  var n = root.querySelector('[data-mh-n]');
  var noun = root.querySelector('[data-mh-noun]');
  var empty = root.querySelector('.mh-empty');
  var clear = root.querySelector('.mh-clear:not([data-mh-all])');
  var moreBar = root.querySelector('[data-mh-more]');
  var showAll = root.querySelector('[data-mh-all]');
  var src = root.getAttribute('data-mh-src');
  var loading = null;
  var keys = ['topic', 'grade', 'tier', 'crit', 'type'];
  function blank() { return { topic: '', grade: '', tier: '', crit: '', type: '', text: '' }; }
  var state = blank();

  function has(list, v) { return (' ' + list + ' ').indexOf(' ' + v + ' ') > -1; }

  /* Run fn once every card is on the page (at once when the page already has them all). */
  function withAll(fn) {
    if (!src) return fn();
    if (!loading) {
      root.classList.add('is-loading');
      loading = fetch(src).then(function (r) {
        if (!r.ok) throw new Error('tasks ' + r.status);
        return r.json();
      }).then(function (d) {
        grid.innerHTML = d.cards.join('');
        cards = [].slice.call(grid.querySelectorAll('.mh-card'));
        src = null;
        if (moreBar) moreBar.style.display = 'none';
        root.classList.remove('is-loading');
      }, function () {
        loading = null; /* keep the first cards and the topic links; try again next time */
        root.classList.remove('is-loading');
      });
    }
    loading.then(fn);
  }

  function apply(push) {
    var shown = 0;
    cards.forEach(function (c) {
      var ok = (!state.topic || c.dataset.branch === state.topic) &&
        (!state.grade || has(c.dataset.grades, state.grade)) &&
        (!state.tier || c.dataset.tier === state.tier) &&
        (!state.crit || has(c.dataset.crit, state.crit)) &&
        (!state.type || c.dataset.type === state.type) &&
        (!state.text || c.dataset.text.indexOf(state.text) > -1);
      c.hidden = !ok;
      if (ok) shown++;
    });
    n.textContent = shown;
    noun.textContent = shown === 1 ? 'task' : 'tasks';
    empty.hidden = shown > 0;
    var any = keys.some(function (k) { return state[k]; }) || state.text;
    clear.hidden = !any;
    chips.forEach(function (b) {
      var on = state[b.dataset.f] === b.dataset.v;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    if (push) {
      var p = new URLSearchParams();
      keys.forEach(function (k) { if (state[k]) p.set(k, state[k]); });
      var s = p.toString();
      try { history.replaceState(null, '', location.pathname + (s ? '?' + s : '') + location.hash); } catch (e) {}
    }
  }

  chips.forEach(function (b) {
    b.addEventListener('click', function () {
      var f = b.dataset.f;
      state[f] = state[f] === b.dataset.v ? '' : b.dataset.v;
      withAll(function () { apply(true); });
    });
  });
  if (q) q.addEventListener('input', function () { state.text = q.value.trim().toLowerCase(); withAll(function () { apply(false); }); });
  [].slice.call(root.querySelectorAll('[data-mh-reset]')).forEach(function (b) {
    b.addEventListener('click', function () {
      state = blank();
      if (q) q.value = '';
      withAll(function () { apply(true); });
    });
  });
  if (showAll) {
    showAll.hidden = false;
    showAll.addEventListener('click', function () { withAll(function () { apply(false); }); });
  }
  /* Links elsewhere on the hub that open the browser pre-filtered: data-mh-set="type=summative-task" */
  [].slice.call(document.querySelectorAll('[data-mh-set]')).forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return;
      e.preventDefault();
      var kv = a.getAttribute('data-mh-set').split('=');
      state = blank();
      if (q) q.value = '';
      state[kv[0]] = kv[1];
      withAll(function () { apply(true); root.scrollIntoView({ block: 'start' }); });
    });
  });

  var params = new URLSearchParams(location.search);
  var fromUrl = false;
  keys.forEach(function (k) {
    var v = params.get(k);
    if (v && chips.some(function (b) { return b.dataset.f === k && b.dataset.v === v; })) { state[k] = v; fromUrl = true; }
  });
  if (fromUrl) {
    withAll(function () { apply(false); if (location.hash === '#browse') root.scrollIntoView({ block: 'start' }); });
  } else if (!src) {
    apply(false);
  }
})();
