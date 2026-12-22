/* Topic page (layouts/subjects/shelf-topic.html): shows and hides the cards that are already on the page.
   Every card is in the HTML, so nothing is fetched or drawn until a filter is used, and if this file or the pool JSON
   fails the page simply shows everything. The rules (URL values, search words, criterion, nearest grade) are
   static/js/shelf-core.js, the same as the subject page; this file is the DOM only.
   URL: ?sub= &grade= &crit= &type= &tier= &q= , always replaced, never pushed: Back leaves the page. No topic= (the page
   is the topic). The last grade picked on any shelf page is offered, never applied by itself. */
(function () {
  var root = document.querySelector('[data-st]');
  if (!root || !window.LLShelf) return;
  var cfg;
  try { cfg = JSON.parse(root.getAttribute('data-sp-cfg')); } catch (e) { return; }
  var S = window.LLShelf.make(cfg), KEY = 'll-shelf-grade', src = root.getAttribute('data-sp-src');
  var $ = function (sel, el) { return (el || root).querySelector(sel); };
  var $$ = function (sel, el) { return [].slice.call((el || root).querySelectorAll(sel)); };
  var phone = window.matchMedia ? window.matchMedia('(max-width:640px)') : { matches: false };
  var shelf = $('[data-st-shelf]'), pool = null, aliases = null, loading = null, failed = false, offer = '';
  var state = S.blank();
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* the finder's links and the chips become toggle buttons (same class and content) */
  $$('[data-sp-g],[data-sp-c],[data-sp-t],[data-sp-tier],[data-sp-sub]').forEach(function (el) {
    var b = document.createElement('button');
    b.type = 'button';
    [].slice.call(el.attributes).forEach(function (a) { if (a.name !== 'href' && a.name !== 'aria-disabled') b.setAttribute(a.name, a.value); });
    b.innerHTML = el.innerHTML;
    b.disabled = el.getAttribute('aria-disabled') === 'true';
    b.setAttribute('aria-pressed', 'false');
    el.parentNode.replaceChild(b, el);
  });
  var more = $('[data-sp-moref]'); if (more) more.hidden = false;
  var form = $('[data-sp-form]'), qbox = $('[data-sp-q]');
  var here = {}, cols = $$('[data-st-col]').map(function (el) {
    var c = { k: el.getAttribute('data-st-col'), el: el, n: $('[data-st-n]', el), empty: $('[data-st-empty]', el), rest: $('.st-rest', el), li: {} };
    $$('.sp-list > li', el).forEach(function (li) { var u = $('a', li).getAttribute('href'); c.li[u] = li; here[u] = 1; });
    c.total = Object.keys(c.li).length; c.none = c.empty.innerHTML; c.open = false;
    return c;
  });
  document.documentElement.classList.add('sp-ready');

  function withPool(fn) {
    if (pool || failed) return fn();
    if (!loading) {
      root.classList.add('is-loading');
      loading = fetch(src, { credentials: 'same-origin' }).then(function (r) {
        if (!r.ok) throw new Error('shelf ' + r.status);
        return r.json();
      }).then(function (d) {
        pool = (d.items || []).filter(function (it) { return here[it.u]; });
        aliases = { units: d.units || {}, words: d.words || {}, lt: d.lt || {} };
      }).catch(function () { failed = true; }).then(function () { root.classList.remove('is-loading'); });
    }
    loading.then(fn);
  }
  function copy(s) { var t = {}; S.KEYS.forEach(function (k) { t[k] = s[k]; }); return t; }
  function filtered(s) { return !!(s.grade || s.crit || s.type || s.tier || s.sub || s.q); }
  /* URL -> state: the page's own topic always; the columns and "See all" of the subject page mean nothing here */
  function read() {
    var s = S.parse('?topic=' + cfg.topic + '&' + location.search.replace(/^\?/, ''), '');
    s.col = ''; s.all = '';
    return s;
  }
  function url(s) { var t = copy(s); t.topic = ''; return location.pathname + S.serialize(t) + location.hash; }
  function results(s) {
    var r = S.results(pool, s, aliases), out = {};
    cols.forEach(function (c) {
      out[c.k] = r.topics[cfg.topic][c.k].filter(function (it) { return !s.sub || (it.b || []).indexOf(s.sub) > -1; });
    });
    out.crit = r.crit;
    return out;
  }
  function press(sel, attr, on) { $$(sel).forEach(function (b) { b.setAttribute('aria-pressed', on(b.getAttribute(attr)) ? 'true' : 'false'); }); }

  var sayT = 0;
  function say(t) { clearTimeout(sayT); sayT = setTimeout(function () { var el = $('[data-sp-status]'); if (el && el.textContent !== t) el.textContent = t; }, 400); }
  function near(col) {
    if (!state.grade) return '';
    var g0 = Number(state.grade), best = null;
    cfg.grades.forEach(function (g) {
      if (g === g0) return;
      var t = copy(state); t.grade = String(g);
      var n = results(t)[col].length, d = Math.abs(g - g0);
      if (n && (!best || d < best.d)) best = { g: g, n: n, d: d };
    });
    return best ? ' <button type="button" data-sp-set="grade=' + best.g + '">See ' + best.n + ' for Grade ' + best.g + '</button>' : '';
  }

  function draw() {
    press('[data-sp-g]', 'data-sp-g', function (v) { return state.grade === v; });
    press('[data-sp-c]', 'data-sp-c', function (v) { return state.crit.indexOf(v) > -1; });
    press('[data-sp-t]', 'data-sp-t', function (v) { return state.type === v; });
    press('[data-sp-tier]', 'data-sp-tier', function (v) { return state.tier === v; });
    press('[data-sp-sub]', 'data-sp-sub', function (v) { return state.sub === v; });
    if (more && (state.type || state.tier)) more.open = true;
    if (qbox && document.activeElement !== qbox && qbox.value !== state.q) qbox.value = state.q;
    $('[data-sp-clear]').hidden = !(qbox && qbox.value);
    var on = filtered(state) && !!pool, r = on ? results(state) : null, total = 0;
    $('[data-sp-reset]').hidden = !filtered(state);
    root.classList.toggle('is-filtered', on);
    cols.forEach(function (c) {
      var keep = {}, n = c.total;
      if (on) { r[c.k].forEach(function (it) { keep[it.u] = 1; }); n = r[c.k].length; }
      total += n;
      Object.keys(c.li).forEach(function (u) { c.li[u].hidden = on && !keep[u]; });
      if (c.n) c.n.textContent = n;
      if (c.rest) {  /* a filter shows every match; without one the list is as the reader left it */
        if (on && !c.was) { c.open = c.rest.open; c.was = true; c.rest.open = true; }
        else if (!on && c.was) { c.was = false; c.rest.open = c.open; }
      }
      c.empty.hidden = n > 0;
      if (on && !n) c.empty.innerHTML = (state.grade ? 'Nothing for Grade ' + state.grade + ' here yet.' : 'Nothing matches here.') + near(c.k);
      else c.empty.innerHTML = c.none;
      var tab = $('[data-sp-tab="' + c.k + '"] i'); if (tab) tab.textContent = n;
    });
    var note = $('[data-st-critnote]'); if (note) note.hidden = !(on && r.crit && r.practise.length);
    var none = $('[data-st-none]');
    none.hidden = !on || (total > 0 && !state.q);
    if (!none.hidden) {
      none.innerHTML = (total ? 'Not here? ' : 'Nothing in ' + esc(cfg.name) + ' matches. ') +
        (state.q ? '<a href="' + esc(cfg.page) + '?q=' + encodeURIComponent(state.q) + '">Search all ' + esc(cfg.short) + ' for “' + esc(state.q) + '”</a>'
          : '<button type="button" data-sp-reset>Clear filters</button>');
    }
    if (phone.matches && on && !r[shelf.getAttribute('data-tab')].length) { /* the open tab is empty: open one that is not */
      for (var i = 0; i < cols.length; i++) if (r[cols[i].k].length) { tab_(cols[i].k); break; }
    }
    var old = $('[data-sp-offer]'); if (old) old.parentNode.removeChild(old);
    if (offer && !filtered(state)) {
      var b = document.createElement('span'); b.setAttribute('data-sp-offer', '');
      b.innerHTML = '<button type="button" class="sp-linkbtn" data-sp-set="grade=' + offer + '">Show Grade ' + offer + ' again</button>';
      $('.sp-statusrow').appendChild(b);
    }
    say(!on ? '' : total ? cols.filter(function (c) { return r[c.k].length; }).map(function (c, i) {
      return r[c.k].length + ' to ' + $('.sp-col-h', c.el).firstChild.textContent.trim().toLowerCase();
    }).join(', ') + '.' : 'Nothing matches yet.');
  }
  function go(s) {
    var t = copy(s); t.topic = cfg.topic;
    state = S.fix(t);
    try { history.replaceState(history.state, '', url(state)); } catch (e) {}
    if (filtered(state)) withPool(draw); else draw();
  }
  function tab_(k) {
    shelf.setAttribute('data-tab', k);
    $$('[data-sp-tab]').forEach(function (a) { if (a.getAttribute('data-sp-tab') === k) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  }

  root.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('a,button') : null;
    if (!el || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var t = copy(state), v;
    if ((v = el.getAttribute('data-sp-sub'))) t.sub = state.sub === v ? '' : v;
    else if ((v = el.getAttribute('data-sp-g'))) { t.grade = state.grade === v ? '' : v; remember(t.grade); }
    else if ((v = el.getAttribute('data-sp-c'))) t.crit = state.crit.indexOf(v) > -1 ? state.crit.replace(v, '') : state.crit + v;
    else if ((v = el.getAttribute('data-sp-t'))) t.type = state.type === v ? '' : v;
    else if ((v = el.getAttribute('data-sp-tier'))) t.tier = state.tier === v ? '' : v;
    else if ((v = el.getAttribute('data-sp-set'))) { v = v.split('='); t[v[0]] = v[1] || ''; if (v[0] === 'grade') remember(t.grade); }
    else if (el.hasAttribute('data-sp-reset')) { t = S.blank(); qbox.value = ''; }
    else if (el.hasAttribute('data-sp-clear')) { t.q = ''; qbox.value = ''; qbox.focus(); }
    else if ((v = el.getAttribute('data-sp-tab')) && phone.matches) { e.preventDefault(); tab_(v); return; }
    else return;
    go(t);
  });
  function remember(g) { offer = ''; try { if (g) localStorage.setItem(KEY, g); } catch (e) {} }
  var qT = 0;
  function typed() { var t = copy(state); t.q = qbox.value; go(t); }
  form.addEventListener('submit', function (e) { e.preventDefault(); clearTimeout(qT); typed(); });
  qbox.addEventListener('focus', function () { withPool(function () {}); });
  qbox.addEventListener('input', function () { $('[data-sp-clear]').hidden = !qbox.value; clearTimeout(qT); qT = setTimeout(typed, 250); });
  qbox.addEventListener('keydown', function (e) { if (e.key === 'Escape' && qbox.value) { qbox.value = ''; typed(); } });

  function fromUrl() { state = read(); if (filtered(state)) withPool(draw); else draw(); }
  window.addEventListener('popstate', fromUrl);
  var h = location.hash.slice(1);
  tab_(cols.some(function (c) { return c.k === h; }) ? h : 'teach');
  try { offer = localStorage.getItem(KEY) || ''; } catch (e) {}
  if (cfg.grades.indexOf(Number(offer)) < 0) offer = '';
  fromUrl();
})();
