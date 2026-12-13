/* /browse/ filters and search, and the "Show all" rows on grade pages.
   The page itself is complete without this file: /browse/ renders 48 cards per page (/browse/page/2/ ...)
   and every filter is a link to its collection page. With JavaScript, the filters and search run over
   every resource, read from the compact JSON index built by layouts/partials/browse/index.html
   (fetched once, on first use). Cards are built with the same markup as layouts/partials/browse/card.html. */
(function () {
  'use strict';

  var ICONS = { 'Mathematics': 'abacus', 'Biology': 'dna', 'Chemistry': 'flask', 'Physics': 'bolt', 'Earth Science': 'globe', 'Space Science': 'planet', 'Ecology': 'leaf', 'Science': 'microscope' };
  var KEYS = ['subject', 'grade', 'criterion', 'type', 'context', 'concept'];
  var cache = {};

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&#34;', "'": '&#39;' }[c];
    });
  }
  function urlize(s) { return String(s).toLowerCase().replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-'); }

  /* Search words (FUN-02, the same rules as static/js/search.js): whole words, or the start of a word once 3+ letters
     are typed, so "eal" no longer finds "real" or "health". Plural "s" is ignored. A single letter or digit only
     matches a whole word ("b" finds "Criterion B", not "basalt"); after "criterion" or "grade" it is a filter. */
  var STOP = ' a an and the of for to in on at by with from or is are how what ';
  function stem(w) {
    if (w.length > 4 && /ies$/.test(w)) return w.slice(0, -3) + 'y';
    return w.length > 3 && /s$/.test(w) && !/(ss|us|is)$/.test(w) ? w.slice(0, -1) : w;
  }
  function words(s) { return String(s || '').toLowerCase().replace(/['\u2019]/g, '').split(/[^a-z0-9]+/).filter(Boolean).map(stem); }
  function query(q) {
    var raw = String(q || '').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean), out = { toks: [], crit: [], grade: '' };
    for (var i = 0; i < raw.length; i++) {
      var w = raw[i], nx = raw[i + 1];
      if (/^(criterion|criteria|crit)$/.test(w) && /^[a-d]$/.test(nx || '')) {
        while (/^([a-d]|and)$/.test(raw[i + 1] || '')) { i++; if (raw[i] !== 'and') out.crit.push(raw[i].toUpperCase()); }
      } else if (/^(grade|grades)$/.test(w) && /^\d+$/.test(nx || '')) { out.grade = 'Grade ' + nx; i++; }
      else if (STOP.indexOf(' ' + w + ' ') < 0) out.toks.push(stem(w));
    }
    return out;
  }
  /* 2 = whole word, 1 = start of a word, 0 = none */
  function wordHit(list, w) {
    var best = 0;
    for (var i = 0; i < list.length; i++) {
      if (list[i] === w) return 2;
      if (w.length >= 3 && list[i].lastIndexOf(w, 0) === 0) best = 1;
    }
    return best;
  }
  function textScore(it, qy) {
    var s = 0;
    for (var c = 0; c < qy.crit.length; c++) if (it.crit.indexOf(qy.crit[c]) < 0) return 0;
    if (qy.grade && it.grades.indexOf(qy.grade) < 0) return 0;
    for (var j = 0; j < qy.toks.length; j++) {
      var t = wordHit(it.tw, qy.toks[j]);
      if (t) { s += t === 2 ? 10 : 7; continue; }
      t = wordHit(it.ws, qy.toks[j]);
      if (!t) return 0;
      s += t === 2 ? 3 : 2;
    }
    return s + 1;
  }

  /* Fetch and decode the index once per page: [{title, url, desc, subjects, grades, types, contexts, concepts, tags, crit, diff, tier, course, text}]
     (tier and course are optional: '' when the index row has no such field) */
  function load(src) {
    if (!cache[src]) {
      cache[src] = fetch(src).then(function (r) {
        if (!r.ok) throw new Error('index ' + r.status);
        return r.json();
      }).then(function (d) {
        function pick(v, l) { return l.map(function (i) { return v[i]; }); }
        return d.r.map(function (r) {
          var it = {
            title: r[0], url: r[1], desc: r[2],
            subjects: pick(d.s, r[3]), grades: pick(d.g, r[4]), types: pick(d.y, r[5]),
            contexts: pick(d.x, r[6]), concepts: pick(d.k, r[7]), tags: pick(d.t, r[8]), diff: r[9] || '',
            tier: r[10] || '', course: r[11] || ''
          };
          it.crit = [];
          it.tags.forEach(function (t) { var m = /^Criterion ([A-D])$/.exec(t); if (m && it.crit.indexOf(m[1]) < 0) it.crit.push(m[1]); });
          it.crit.sort();
          it.tw = words(it.title);
          it.ws = it.tw.concat(words([it.desc, it.subjects.join(' '), it.types.join(' '), it.grades.join(' '), it.tags.join(' '),
            it.contexts.join(' '), it.concepts.join(' '), it.tier, it.course].join(' ')));
          return it;
        });
      });
      cache[src].catch(function () { delete cache[src]; });
    }
    return cache[src];
  }

  function card(it) {
    var s = it.subjects[0] || '', t = it.types[0] || '';
    var h = '<a class="browse-card bx-card bx-s-' + (s ? urlize(s) : 'general') + '" href="' + esc(it.url) + '"><span class="bx-band">' +
      '<svg class="ink-icon" aria-hidden="true" focusable="false"><use href="/icons/ink.svg#' + (ICONS[s] || 'note') + '"></use></svg>' +
      '<span class="bx-subj">' + esc(s) + '</span>' + (t ? '<span class="bx-type">' + esc(t) + '</span>' : '') + '</span>' +
      '<h3>' + esc(it.title) + '</h3><p>' + esc(it.desc) + '</p><span class="bx-meta">';
    it.grades.slice(0, 2).forEach(function (g) { var n = g.replace('Grade ', ''); h += '<span class="bx-g bx-g' + esc(n) + '">G' + esc(n) + '</span>'; });
    it.crit.forEach(function (c) { h += '<b class="bx-c bx-c' + c.toLowerCase() + '" title="Criterion ' + c + '">' + c + '</b>'; });
    if (it.diff) h += '<span class="bx-d bx-d-' + esc(it.diff) + '">' + esc(it.diff) + '</span>';
    return h + '</span></a>';
  }

  /* ── /browse/ ───────────────────────────────────────────────────────────────────────────────── */
  var root = document.querySelector('[data-browse]');
  if (root) initBrowse(root);

  function initBrowse(root) {
    var src = root.getAttribute('data-src');
    var size = parseInt(root.getAttribute('data-size'), 10) || 48;
    var total = parseInt(root.getAttribute('data-total'), 10) || 0;
    var input = document.getElementById('browseInput');
    var chipsEl = document.getElementById('browseChips');
    var countEl = document.getElementById('browseCount');
    var serverGrid = document.getElementById('bxServer');
    var liveGrid = document.getElementById('bxLive');
    var more = document.getElementById('bxMore');
    var pager = document.getElementById('bxPager');
    var emptyEl = document.getElementById('browseEmpty');
    var clearAll = document.getElementById('browseClearAll');
    var filtersEl = document.getElementById('browseFilters');
    var mobileBtn = document.getElementById('browseMobileToggle');
    var mobileLabel = document.getElementById('browseMobileLabel');
    var mobileCount = document.getElementById('browseMobileCount');
    var serverCount = countEl.textContent;
    var opts = [].slice.call(document.querySelectorAll('[data-key][data-value]'));
    var sideOpts = opts.filter(function (o) { return o.classList.contains('browse-filter-option'); });
    var state = { q: '' };
    var items = null, matches = [], shown = 0, debounce, seq = 0;
    KEYS.forEach(function (k) { state[k] = []; });

    /* Filter names are links to collection pages; with JavaScript they toggle a filter instead. */
    opts.forEach(function (o) {
      if (o.classList.contains('browse-filter-option')) { o.setAttribute('role', 'checkbox'); o.setAttribute('aria-checked', 'false'); }
      else o.setAttribute('aria-pressed', 'false');
      o.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return; /* new tab: keep the link */
        e.preventDefault();
        toggle(o.getAttribute('data-key'), o.getAttribute('data-value'));
      });
      o.addEventListener('keydown', function (e) {
        if (e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); toggle(o.getAttribute('data-key'), o.getAttribute('data-value')); }
      });
    });

    function toggle(k, v) {
      var l = state[k], i = l.indexOf(v);
      if (i < 0) l.push(v); else l.splice(i, 1);
      run(true);
    }
    function active() { return KEYS.some(function (k) { return state[k].length; }) || !!state.q; }
    function nFilters() { return KEYS.reduce(function (n, k) { return n + state[k].length; }, 0); }

    function field(k) { return { subject: 'subjects', grade: 'grades', criterion: 'crit', type: 'types', context: 'contexts', concept: 'concepts' }[k]; }
    function hit(it, k, vals) {
      var have = it[field(k)];
      return vals.some(function (v) { return have.indexOf(v) > -1; });
    }
    /* Any value within a filter, every filter, every search word (words: a parsed query, or null).
       skip: leave one filter out (facet counts). */
    function matchesAll(it, words, skip) {
      for (var i = 0; i < KEYS.length; i++) {
        var k = KEYS[i];
        if (k !== skip && state[k].length && !hit(it, k, state[k])) return false;
      }
      return !words || textScore(it, words) > 0;
    }

    function syncControls() {
      opts.forEach(function (o) {
        var on = state[o.getAttribute('data-key')].indexOf(o.getAttribute('data-value')) > -1;
        o.classList.toggle('is-on', on);
        o.setAttribute(o.hasAttribute('role') ? 'aria-checked' : 'aria-pressed', on ? 'true' : 'false');
      });
      var chips = '';
      KEYS.forEach(function (k) {
        state[k].forEach(function (v) {
          var label = k === 'criterion' ? 'Criterion ' + v : v;
          chips += '<button type="button" class="browse-chip bx-chip-' + k + '" data-k="' + k + '" data-v="' + esc(v) + '" aria-label="Remove filter ' + esc(label) + '">' + esc(label) +
            ' <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>';
        });
      });
      if (state.q) chips += '<button type="button" class="browse-chip bx-chip-q" data-k="q" aria-label="Clear search">“' + esc(state.q) + '” <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>';
      if (active()) chips += '<button type="button" class="browse-chips-clear" data-k="all">Clear all</button>';
      chipsEl.innerHTML = chips;
      clearAll.hidden = !active();
      var n = nFilters();
      mobileCount.textContent = n ? '(' + n + ')' : '';
    }

    function writeUrl() {
      var p = new URLSearchParams();
      KEYS.forEach(function (k) { state[k].forEach(function (v) { p.append(k, v); }); });
      if (state.q) p.set('q', state.q);
      var s = p.toString();
      try { history.replaceState(null, '', location.pathname + (s ? '?' + s : '') + location.hash); } catch (e) {}
    }

    function facetCounts() {
      var words = state.q ? query(state.q) : null;
      var counts = {};
      KEYS.forEach(function (k) { counts[k] = {}; });
      items.forEach(function (it) {
        KEYS.forEach(function (k) {
          if (!matchesAll(it, words, k)) return;
          it[field(k)].forEach(function (v) { counts[k][v] = (counts[k][v] || 0) + 1; });
        });
      });
      sideOpts.forEach(function (o) {
        var n = counts[o.getAttribute('data-key')][o.getAttribute('data-value')] || 0;
        var c = o.querySelector('.browse-filter-count');
        if (c) c.textContent = n;
        o.classList.toggle('is-zero', n === 0);
      });
    }
    function resetCounts() {
      sideOpts.forEach(function (o) {
        var c = o.querySelector('.browse-filter-count');
        if (c) c.textContent = c.getAttribute('data-n');
        o.classList.remove('is-zero');
      });
    }

    function showMore() {
      var next = matches.slice(shown, shown + size);
      liveGrid.insertAdjacentHTML('beforeend', next.map(card).join(''));
      shown += next.length;
      var left = matches.length - shown;
      more.hidden = left <= 0;
      more.textContent = 'Show ' + Math.min(size, left) + ' more (' + left + ' left)';
    }

    function run(push) {
      syncControls();
      if (push) writeUrl();
      if (!active()) {
        /* Nothing chosen: the server-rendered page (and its page links) is the list. */
        seq++;
        serverGrid.hidden = false;
        if (pager) pager.hidden = false;
        liveGrid.hidden = true;
        liveGrid.innerHTML = '';
        more.hidden = true;
        emptyEl.hidden = true;
        countEl.textContent = serverCount;
        root.classList.remove('is-filtered', 'is-loading');
        resetCounts();
        return;
      }
      root.classList.add('is-filtered');
      if (!items) {
        var mine = ++seq;
        root.classList.add('is-loading');
        countEl.textContent = 'Loading all ' + total + ' resources…';
        load(src).then(function (d) {
          items = d;
          root.classList.remove('is-loading');
          if (mine === seq) run(false);
        }, function () {
          root.classList.remove('is-loading');
          countEl.textContent = 'Could not load the filters. Use the page links below, or the collection links in Filters.';
        });
        return;
      }
      var words = state.q ? query(state.q) : null;
      matches = items.filter(function (it) { return matchesAll(it, words, null); });
      /* With a search, best first: title words, then the rest; the index order breaks ties. */
      if (words) {
        var sc = {};
        matches.forEach(function (it, i) { sc[it.url] = textScore(it, words) * 1e4 - i; });
        matches.sort(function (a, b) { return sc[b.url] - sc[a.url]; });
      }
      serverGrid.hidden = true;
      if (pager) pager.hidden = true;
      liveGrid.hidden = matches.length === 0;
      liveGrid.innerHTML = '';
      shown = 0;
      showMore();
      emptyEl.hidden = matches.length > 0;
      countEl.textContent = matches.length + ' of ' + items.length + ' resource' + (items.length === 1 ? '' : 's') + ' match';
      facetCounts();
    }

    function clear() {
      KEYS.forEach(function (k) { state[k] = []; });
      state.q = '';
      input.value = '';
      run(true);
    }

    chipsEl.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      var k = b.getAttribute('data-k');
      if (k === 'all') return clear();
      if (k === 'q') { state.q = ''; input.value = ''; run(true); return; }
      toggle(k, b.getAttribute('data-v'));
    });
    clearAll.addEventListener('click', clear);
    document.getElementById('browseEmptyClear').addEventListener('click', clear);
    more.addEventListener('click', showMore);
    input.addEventListener('focus', function () { load(src).then(function (d) { items = items || d; }, function () {}); }, { once: true });
    input.addEventListener('input', function () {
      clearTimeout(debounce);
      debounce = setTimeout(function () { state.q = input.value.trim(); run(true); }, 150);
    });
    var kbd = document.querySelector('.browse-kbd');
    if (kbd) kbd.addEventListener('click', function () { var t = document.getElementById('search-trigger'); if (t) t.click(); });

    /* Small screens: the filters open as a full-screen panel. */
    mobileBtn.addEventListener('click', function () {
      var open = filtersEl.classList.toggle('open');
      mobileBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      mobileLabel.textContent = open ? 'Show results' : 'Filters';
      document.body.classList.toggle('bx-noscroll', open);
      if (!open) root.scrollIntoView({ block: 'start' });
    });

    /* Pre-filtered links: /browse/?subject=Physics&grade=Grade+8&criterion=B&q=forces (older links used "Criterion B"). */
    var params = new URLSearchParams(location.search);
    KEYS.forEach(function (k) {
      params.getAll(k).forEach(function (v) {
        if (k === 'criterion') v = v.replace(/^Criterion /, '');
        if (opts.some(function (o) { return o.getAttribute('data-key') === k && o.getAttribute('data-value') === v; }) && state[k].indexOf(v) < 0) state[k].push(v);
      });
    });
    if (params.get('q')) { state.q = params.get('q').trim(); input.value = state.q; }
    if (active()) run(false); else syncControls();
  }

  /* ── Grade pages: "Show all" rows (layouts/year-levels/term.html) ───────────────────────────── */
  var LEGACY = { 'Interactive Game': 'Game', 'Exam Revision': 'Game', 'Visual Explainer': 'Explainer', 'Investigation Pack': 'Investigation' };
  var DISC = ['Biology', 'Chemistry', 'Physics', 'Earth Science', 'Space Science', 'Ecology'];
  [].slice.call(document.querySelectorAll('[data-gl-more]')).forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return;
      e.preventDefault();
      var section = a.closest('.gl-subject');
      var grade = a.getAttribute('data-grade'), subj = a.getAttribute('data-subj'), type = a.getAttribute('data-type');
      var label = a.querySelector('.gl-row-title'), was = label.textContent;
      label.textContent = 'Loading…';
      load(a.getAttribute('data-gl-more')).then(function (all) {
        var have = {};
        [].slice.call(section.querySelectorAll('a[href]')).forEach(function (l) { have[l.getAttribute('href')] = 1; });
        var html = '';
        all.forEach(function (it) {
          var t0 = it.types[0] || 'Investigation';
          if (have[it.url] || it.grades.indexOf(grade) < 0 || it.subjects.indexOf(subj) < 0 || (LEGACY[t0] || t0) !== type) return;
          if (subj === 'Science' && it.subjects.some(function (s) { return DISC.indexOf(s) > -1; })) return;
          html += '<a class="gl-resource-row" href="' + esc(it.url) + '"><div class="gl-row-main"><span class="gl-row-title">' + esc(it.title) +
            '</span><span class="gl-row-desc">' + esc(it.desc) + '</span></div><div class="gl-row-tags">' +
            it.tags.slice(0, 2).map(function (t) { return '<span class="gl-row-tag">' + esc(t) + '</span>'; }).join('') +
            '</div><svg class="gl-row-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg></a>';
        });
        a.insertAdjacentHTML('beforebegin', html);
        a.remove();
      }, function () { label.textContent = was; location.href = a.href; });
    });
  });
})();
