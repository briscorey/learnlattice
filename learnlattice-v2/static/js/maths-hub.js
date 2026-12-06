/* Maths hub filters (/subjects/mathematics/ and the maths branch hubs).
   No framework: every card carries data-grades, data-crit, data-type, data-branch, data-text.
   One value per filter; filters combine with AND. State lives in the query string so links
   such as /subjects/mathematics/?type=exemplar#browse open pre-filtered. */
(function () {
  var root = document.querySelector('[data-mh-browser]');
  if (!root) return;
  var cards = [].slice.call(root.querySelectorAll('.mh-card'));
  var chips = [].slice.call(root.querySelectorAll('[data-f]'));
  var q = root.querySelector('[data-mh-q]');
  var n = root.querySelector('[data-mh-n]');
  var noun = root.querySelector('[data-mh-noun]');
  var empty = root.querySelector('.mh-empty');
  var clear = root.querySelector('.mh-clear');
  var keys = ['topic', 'grade', 'crit', 'type'];
  var state = { topic: '', grade: '', crit: '', type: '', text: '' };

  function has(list, v) { return (' ' + list + ' ').indexOf(' ' + v + ' ') > -1; }

  function apply(push) {
    var shown = 0;
    cards.forEach(function (c) {
      var ok = (!state.topic || c.dataset.branch === state.topic) &&
        (!state.grade || has(c.dataset.grades, state.grade)) &&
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
      apply(true);
    });
  });
  if (q) q.addEventListener('input', function () { state.text = q.value.trim().toLowerCase(); apply(false); });
  [].slice.call(root.querySelectorAll('[data-mh-reset]')).forEach(function (b) {
    b.addEventListener('click', function () {
      state = { topic: '', grade: '', crit: '', type: '', text: '' };
      if (q) q.value = '';
      apply(true);
    });
  });

  var params = new URLSearchParams(location.search);
  var fromUrl = false;
  keys.forEach(function (k) {
    var v = params.get(k);
    if (v && chips.some(function (b) { return b.dataset.f === k && b.dataset.v === v; })) { state[k] = v; fromUrl = true; }
  });
  apply(false);
  if (fromUrl && location.hash === '#browse') root.scrollIntoView({ block: 'start' });
})();
