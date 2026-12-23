/* Shelf subject page: the DOM side (layouts/subjects/shelf-hub.html). All rules live in static/js/shelf-core.js
   (LLShelf, tested in node); this file only reads clicks, keeps the URL and draws.
   - Before this runs, the inline head script (partial shelf-hub/head.html) has already opened the right shelf from the
     URL (html[data-sp]). Here: finder links become aria-pressed toggle buttons, tiles open a topic in place.
   - Topic changes push a history entry; grade, criterion, type, chips, search and "See all" replace it. Back/Forward
     and a page restored from the back-forward cache re-read the URL (focus is never moved then).
   - The full pool (data-sp-src, a fingerprinted JSON) is fetched once, the first time a filter, search or "See all"
     needs it; if it fails, the server cards stay and nothing breaks.
   - The last grade is remembered (localStorage, ignored if blocked): the URL always wins, see core applySaved().
   No other network request, no tracking. */
(function () {
  var root = document.querySelector('[data-sp-root]');
  if (!root || !window.LLShelf) return;
  var cfg;
  try { cfg = JSON.parse(root.getAttribute('data-sp-cfg')); } catch (e) { return; }
  var S = window.LLShelf.make(cfg);
  var html = document.documentElement;
  var src = root.getAttribute('data-sp-src');
  var pool = null, aliases = null, loading = null, failed = false;
  var state = S.blank(), saved = '', offer = '', appliedSaved = false;
  var KEY = 'll-shelf-grade';
  var cellOpen = {};
  var $ = function (sel, el) { return (el || root).querySelector(sel); };
  var $$ = function (sel, el) { return [].slice.call((el || root).querySelectorAll(sel)); };
  var phone = window.matchMedia ? window.matchMedia('(max-width:640px)') : { matches: false };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function topicCfg(k) { for (var i = 0; i < cfg.topics.length; i++) if (cfg.topics[i].k === k) return cfg.topics[i]; return null; }
  function colCfg(k) { for (var i = 0; i < cfg.cols.length; i++) if (cfg.cols[i].k === k) return cfg.cols[i]; return null; }
  function gradeLabel(g) { if (!g || !g.length) return ''; var a = g[0], z = g[g.length - 1]; return a === z ? 'Grade ' + a : 'Grades ' + a + '–' + z; }
  var TAG_WORDS = { 'exemplar': 'marked example', 'lab': 'virtual lab' };
  function tagText(it) { return TAG_WORDS[it.y] || it.y || ''; }
  /* a page on both subjects: the short "+ Science" / "+ Maths" pill (partial shelf-hub/cross.html) */
  function crossPill(it) { return it.m ? '<span class="sp-x"><span aria-hidden="true">+ </span><span class="sr-only">also </span>' + (cfg.subject === 'Mathematics' ? 'Science' : 'Maths') + '</span>' : ''; }
  /* the same markup as partial shelf-hub/card.html */
  function card(it) {
    return '<li><a class="sp-c" href="' + esc(it.u) + '"><b>' + esc(it.t) + '</b><span class="sp-m">' +
      (it.g && it.g.length ? '<span>' + gradeLabel(it.g) + '</span>' : '') +
      (it.r ? '<span class="sp-cr"><span class="sr-only">Criteria </span>' + it.r.split('').join(' ') + '</span>' : '') +
      '<span class="sp-tg' + (it.y === 'lab' ? ' sp-lab' : '') + '">' + esc(tagText(it)) + '</span>' + crossPill(it) + '</span></a></li>';
  }

  /* links and spans -> real toggle buttons (same class, data and content) */
  function toButton(el) {
    var b = document.createElement('button');
    b.type = 'button';
    for (var i = 0; i < el.attributes.length; i++) {
      var a = el.attributes[i];
      if (a.name === 'href') continue;
      b.setAttribute(a.name, a.value);
    }
    b.innerHTML = el.innerHTML;
    if (el.getAttribute('aria-disabled') === 'true') { b.disabled = true; b.removeAttribute('aria-disabled'); }
    el.parentNode.replaceChild(b, el);
    return b;
  }
  $$('[data-sp-g],[data-sp-c],[data-sp-t],[data-sp-tier],[data-sp-sub]').forEach(function (el) { toButton(el).setAttribute('aria-pressed', 'false'); });
  $$('a[data-sp-more]').forEach(function (el) { var b = toButton(el); b.setAttribute('aria-expanded', 'false'); });
  var more = $('[data-sp-moref]'); if (more) more.hidden = false;
  /* each column's server HTML, to put back when no filter is on */
  var orig = {}, toolsLine = {};
  $$('[data-sp-shelf]').forEach(function (sh) {
    $$('[data-sp-col]', sh).forEach(function (c) {
      var key = sh.getAttribute('data-sp-shelf') + '|' + c.getAttribute('data-sp-col'), tl = $$('.sp-tools', c);
      orig[key] = c.innerHTML;
      if (tl.length) toolsLine[key] = tl.map(function (x) { return x.outerHTML; }).join('');
    });
  });
  var allBody = $('[data-sp-allbody]'), allOrig = allBody ? allBody.innerHTML : '';
  var tileN = {};
  $$('[data-sp-topic]').forEach(function (t) { var n = $('[data-sp-n]', t); if (n) tileN[t.getAttribute('data-sp-topic')] = n.textContent; });
  html.classList.add('sp-ready');

  function needPool(s) { return S.filtered(s) || !!s.all || S.view(s) === 'all'; }
  function withPool(fn) {
    if (pool || failed) return fn();
    if (!loading) {
      root.classList.add('is-loading');
      loading = fetch(src, { credentials: 'same-origin' }).then(function (r) {
        if (!r.ok) throw new Error('shelf ' + r.status);
        return r.json();
      }).then(function (d) {
        pool = d.items || []; aliases = { units: d.units || {}, words: d.words || {}, lt: d.lt || {} };
      }, function () { failed = true; }).then(function () { root.classList.remove('is-loading'); });
    }
    loading.then(fn);
  }

  /* ── drawing ─────────────────────────────── */
  var lastStatus = '', statusT = 0;
  function say(text) {
    if (text === lastStatus) return;
    lastStatus = text;
    clearTimeout(statusT);
    statusT = setTimeout(function () { var el = $('[data-sp-status]'); if (el) el.textContent = text; }, 500);
  }
  function emptyLine(r, topic, col) {
    var bits = [];
    var what = state.grade ? 'Nothing for Grade ' + state.grade + ' here yet.' : 'Nothing matches here yet.';
    var near = pool ? S.nearest(pool, state, topic, col, aliases) : null;
    if (near) bits.push('<button type="button" data-sp-set="grade=' + near.grade + '">See ' + near.n + ' for Grade ' + near.grade + '</button>');
    if (r.crit) bits.push('<button type="button" data-sp-set="crit=">Remove criterion ' + r.crit.split('').join(', ') + '</button>');
    var t = topicCfg(topic);
    if (t) bits.push('<a href="' + esc(t.see) + '">' + esc(t.l) + ' page</a>');
    return '<p class="sp-empty">' + what + (bits.length ? ' ' + bits.join(' · ') : '') + '</p>';
  }
  function critNote() { return '<p class="sp-note">Practice is not marked by MYP criterion, so this column ignores that filter.</p>'; }

  function drawShelf(topic, r) {
    var sh = root.querySelector('[data-sp-shelf="' + topic + '"]');
    if (!sh) return;
    $$('[data-sp-sub]', sh).forEach(function (b) { b.setAttribute('aria-pressed', state.sub === b.getAttribute('data-sp-sub') ? 'true' : 'false'); });
    var plain = !S.filtered(state) && !state.all;
    $$('[data-sp-col]', sh).forEach(function (el) {
      var c = el.getAttribute('data-sp-col'), key = topic + '|' + c;
      if (plain || !r || !pool) { if (el.innerHTML !== orig[key]) el.innerHTML = orig[key]; return; }
      var list = r.topics[topic][c], open = state.all === c, shown = open ? list : S.preview(list, S.size);
      var out = el.querySelector('.sp-col-h').outerHTML;
      if (r.critNote && c === 'practise') out += critNote();
      out += list.length ? '<ul class="sp-list" data-sp-list>' + shown.map(card).join('') + '</ul>' : emptyLine(r, topic, c);
      if (toolsLine[key] && !S.filtered(state)) out += toolsLine[key];
      if (list.length > S.preview(list, S.size).length) {
        out += '<button type="button" class="sp-more" data-sp-more="' + c + '" aria-expanded="' + open + '">' +
          (open ? 'Show fewer' : 'Show ' + (list.length - shown.length) + ' more') + '</button>';
      }
      el.innerHTML = out;
    });
    $$('[data-sp-tab]', sh).forEach(function (a) {
      var c = a.getAttribute('data-sp-tab'), n = a.querySelector('i');
      if (n && r && pool && S.filtered(state)) n.textContent = r.topics[topic][c].length;
      else if (n && pool) { var all = 0; pool.forEach(function (it) { if (it.k === topic && it.c === c) all++; }); n.textContent = all; }
    });
  }

  function drawAll(r) {
    if (!allBody) return;
    var hd = $('#sp-all-h');
    if (hd) hd.textContent = state.q ? 'Results for “' + state.q + '”' : 'All topics';
    var links = $('[data-sp-links]');
    if (links) {
      var ls = [];
      (r.links || []).forEach(function (u) { ls.push('<a href="' + esc(u) + '">' + esc((aliases.lt || {})[u] || u) + '</a>'); });
      (r.others || []).forEach(function (k) {
        var o = (cfg.others || {})[k] || (k === 'science' ? { l: 'Science', p: '/subjects/science/', s: 'science' } : null);
        if (o) ls.push('<a href="' + esc(o.p) + '">' + esc(o.l) + '</a> (that sounds like a ' + esc(o.s) + ' unit)');
      });
      links.innerHTML = ls.length ? 'Also see: ' + ls.join(' · ') : '';
      links.hidden = !ls.length;
    }
    if (!r.total) {
      allBody.innerHTML = '<p class="sp-all-none">No matches for ' + (state.q ? '“' + esc(state.q) + '”' : 'these filters') + '. ' +
        '<button type="button" data-sp-reset>Clear filters</button>' +
        (state.q ? ' or <a href="/resources/?q=' + encodeURIComponent(state.q) + '">search the whole site</a>' : '') + '.</p>';
      return;
    }
    var allCols = cfg.cols.filter(function (c) {
      if (r.col && c.k !== r.col) return false;
      return !(r.critNote && c.k === 'practise');
    });
    var out = '';
    if (r.critNote && !r.col) out += critNote().replace('this column ignores that filter', 'the Practise column is left out here');
    cfg.topics.forEach(function (t) {
      if (!r.perTopic[t.k]) return;
      /* a search shows only the columns it found something in */
      var cols = state.q ? allCols.filter(function (c) { return r.counts[c.k]; }) : allCols;
      var colour = t.c || (((root.querySelector('[data-sp-shelf="' + t.k + '"]') || {}).className || '').match(/\bb-[a-z-]+/) || [''])[0];
      out += '<section class="sp-group ' + colour + '" aria-labelledby="sp-gh-' + t.k + '"><h3 class="sp-group-h" id="sp-gh-' + t.k + '"><a href="?topic=' + t.k + '" data-sp-topic="' + t.k + '">' + esc(t.l) + '</a> <small>' + r.perTopic[t.k] + '</small></h3>' +
        '<div class="sp-cols' + (cols.length === 1 ? ' sp-cols--one' : cols.length === 2 ? ' sp-cols--two' : '') + '">';
      cols.forEach(function (c) {
        var list = r.topics[t.k][c.k], key = t.k + '|' + c.k, open = !!cellOpen[key];
        var shown = open ? list : S.preview(list, S.allCap);
        out += '<div class="sp-col sp-col--' + c.k + '"><h4 class="sp-col-h">' + esc(c.l) + ' <span>' + esc(c.s) + '</span></h4>';
        out += list.length ? '<ul class="sp-list">' + shown.map(card).join('') + '</ul>' : '<p class="sp-empty">' + (state.grade ? 'Nothing for Grade ' + state.grade + ' yet.' : 'Nothing here yet.') + '</p>';
        if (list.length > S.preview(list, S.allCap).length) out += '<button type="button" class="sp-more" data-sp-cell="' + key + '" aria-expanded="' + open + '">' + (open ? 'Show fewer' : 'Show ' + (list.length - shown.length) + ' more') + '</button>';
        out += '</div>';
      });
      out += '</div></section>';
    });
    if (state.q) out += '<p class="sp-jump">Not here? <a href="/resources/?q=' + encodeURIComponent(state.q) + '">Search the whole site for “' + esc(state.q) + '”</a></p>';
    allBody.innerHTML = out;
  }

  /* Phone: a shelf's subtopic chips wrap onto at most two lines; the rest hide behind a "+N more" button (a chip that
     is pressed is never hidden). Wider screens, or once opened, show them all. Measured, so it follows the real
     label widths; done again when the screen width changes. */
  function fitChips(ul, force) {
    if (!ul) return;
    var w = String(window.innerWidth);
    if (!force && ul.getAttribute('data-fit') === w) return;
    var lis = $$('li', ul), more = $('.sp-chipmore', ul);
    if (more) ul.removeChild(more);
    lis = $$('li', ul);
    lis.forEach(function (li) { li.classList.remove('sp-chip-cut'); });
    if (!phone.matches || !lis.length || !lis[0].offsetParent) { ul.removeAttribute('data-fit'); return; }
    ul.setAttribute('data-fit', w);
    var tops = [];
    lis.forEach(function (li) { if (tops.indexOf(li.offsetTop) < 0) tops.push(li.offsetTop); });
    if (tops.length <= 2) return;
    var open = ul.getAttribute('data-open') === '1';
    var li = document.createElement('li'); li.className = 'sp-chipmore';
    li.innerHTML = '<button type="button" class="sp-chip sp-chip--more" data-sp-chipmore aria-expanded="' + open + '"></button>';
    ul.appendChild(li);
    var btn = li.firstChild;
    if (open) { btn.textContent = 'Fewer'; return; }
    var limit = tops[1], n = 0;
    btn.textContent = '+' + lis.length + ' more';  /* the label's width, before measuring */
    for (var i = lis.length - 1; i >= 0 && li.offsetTop > limit; i--) { lis[i].classList.add('sp-chip-cut'); n++; }
    if ($('.sp-chip-cut [aria-pressed="true"]', ul)) { ul.setAttribute('data-open', '1'); fitChips(ul, true); return; }
    btn.textContent = '+' + n + ' more';
    btn.setAttribute('aria-label', 'Show ' + n + ' more subtopics');
  }
  function fitShown() { $$('[data-sp-shelf] .sp-chips').forEach(function (ul) { fitChips(ul); }); }
  var fitT = 0;
  window.addEventListener('resize', function () { clearTimeout(fitT); fitT = setTimeout(fitShown, 150); });
  /* the web fonts change the label widths: measure again once they are in */
  function refitAll() { $$('[data-sp-shelf] .sp-chips').forEach(function (ul) { fitChips(ul, true); }); }
  if (document.fonts) { if (document.fonts.ready) document.fonts.ready.then(refitAll); if (document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', refitAll); }
  window.addEventListener('load', refitAll);

  function draw() {
    var v = S.view(state);
    html.setAttribute('data-sp', v);
    $$('.sp-tiles [data-sp-topic]').forEach(function (t) {
      if (t.getAttribute('data-sp-topic') === v) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current');
    });
    $$('[data-sp-g]').forEach(function (b) { b.setAttribute('aria-pressed', state.grade === b.getAttribute('data-sp-g') ? 'true' : 'false'); });
    $$('[data-sp-c]').forEach(function (b) { b.setAttribute('aria-pressed', state.crit.indexOf(b.getAttribute('data-sp-c')) > -1 ? 'true' : 'false'); });
    $$('[data-sp-t]').forEach(function (b) { b.setAttribute('aria-pressed', state.type === b.getAttribute('data-sp-t') ? 'true' : 'false'); });
    $$('[data-sp-tier]').forEach(function (b) { b.setAttribute('aria-pressed', state.tier === b.getAttribute('data-sp-tier') ? 'true' : 'false'); });
    if (more && (state.type || state.tier)) more.open = true;
    var q = $('[data-sp-q]');
    if (q && document.activeElement !== q && q.value !== state.q) q.value = state.q;
    var clr = $('[data-sp-clear]'); if (clr) clr.hidden = !(q && q.value);
    var reset = $('[data-sp-reset]', $('[data-sp-find]'));
    if (reset) reset.hidden = !S.filtered(state);
    $$('[data-sp-shelf]').forEach(function (sh) {
      var k = sh.getAttribute('data-sp-shelf');
      var tab = (v === k && state.col) || sh.getAttribute('data-tab') || 'teach';
      setTab(sh, tab);
    });
    var r = pool ? S.results(pool, state, aliases) : null;
    if (v !== 'all' && v !== 'none') drawShelf(v, r);
    if (v === 'all') { if (r) drawAll(r); }
    else if (allBody && allBody.innerHTML !== allOrig) { allBody.innerHTML = allOrig; var lk = $('[data-sp-links]'); if (lk) lk.hidden = true; var hd = $('#sp-all-h'); if (hd) hd.textContent = 'All topics'; }
    /* other shelves (hidden now) go back to their server cards */
    $$('[data-sp-shelf]').forEach(function (sh) { var k = sh.getAttribute('data-sp-shelf'); if (k !== v) $$('[data-sp-col]', sh).forEach(function (el) { var o = orig[k + '|' + el.getAttribute('data-sp-col')]; if (el.innerHTML !== o) el.innerHTML = o; }); });
    var counts = pool ? S.topicCounts(pool, state, aliases) : null;
    $$('.sp-tiles [data-sp-topic]').forEach(function (t) {
      var k = t.getAttribute('data-sp-topic'), n = $('[data-sp-n]', t);
      if (n) n.textContent = counts ? (counts[k] ? counts[k] + ' match' + (counts[k] === 1 ? '' : 'es') : 'No matches') : tileN[k];
      /* nothing here for this search or filter: dimmed, still a working link (no aria-disabled: it still opens) */
      t.classList.toggle('sp-tile--none', !!counts && !counts[k]);
    });
    $$('[data-sp-shelf] .sp-chips').forEach(function (ul) { fitChips(ul, true); });
    drawOffer();
    say(r ? S.status(state, r) : (v !== 'none' && v !== 'all' && topicCfg(v) ? topicCfg(v).l : ''));
  }
  function drawOffer() {
    var row = $('.sp-statusrow'); if (!row) return;
    var old = $('[data-sp-offer]', row); if (old) old.parentNode.removeChild(old);
    var b = null;
    if (appliedSaved && state.grade === saved) {
      b = document.createElement('span'); b.setAttribute('data-sp-offer', '');
      b.innerHTML = 'Grade ' + esc(saved) + ' is your last choice. <button type="button" class="sp-linkbtn" data-sp-set="grade=">Show all grades</button>';
    } else if (offer && !state.grade && S.view(state) === 'none') {
      b = document.createElement('span'); b.setAttribute('data-sp-offer', '');
      b.innerHTML = '<button type="button" class="sp-linkbtn" data-sp-set="grade=' + esc(offer) + '">Show Grade ' + esc(offer) + ' again</button>';
    }
    if (b) row.appendChild(b);
  }
  function setTab(sh, c) {
    sh.setAttribute('data-tab', c);
    $$('[data-sp-tab]', sh).forEach(function (a) { if (a.getAttribute('data-sp-tab') === c) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  }

  /* ── state changes ───────────────────────── */
  function url(s, hash) { return location.pathname + S.serialize(s) + (hash || ''); }
  function go(next, push, then) {
    state = S.fix(next);
    var u = url(state);
    try { if (push) history.pushState({ sp: 1 }, '', u); else history.replaceState({ sp: 1 }, '', u); } catch (e) {}
    if (needPool(state)) withPool(function () { draw(); if (then) then(); }); else { draw(); if (then) then(); }
  }
  function copy(s) { var t = {}; S.KEYS.forEach(function (k) { t[k] = s[k]; }); return t; }
  function focusEl(el) {
    if (!el) return;
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
    try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); }
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
  }
  function openTopic(k) {
    var t = copy(state);
    if (t.topic === k && !t.q && S.view(t) === k) { focusEl($('#sp-h-' + k)); return; }
    t.topic = k; t.q = ''; t.sub = ''; t.col = ''; t.all = '';
    go(t, true, function () { focusEl($('#sp-h-' + k)); });
  }
  function remember(g) { try { if (g) localStorage.setItem(KEY, g); } catch (e) {} }

  root.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('a,button') : null;
    if (!el || !root.contains(el)) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button > 0) return;
    var t = copy(state), v;
    if ((v = el.getAttribute('data-sp-topic')) && el.tagName === 'A') { e.preventDefault(); openTopic(v); return; }
    if ((v = el.getAttribute('data-sp-g'))) { t.grade = state.grade === v ? '' : v; remember(t.grade); appliedSaved = false; go(t); return; }
    if ((v = el.getAttribute('data-sp-c'))) { t.crit = state.crit.indexOf(v) > -1 ? state.crit.replace(v, '') : state.crit + v; go(t); return; }
    if ((v = el.getAttribute('data-sp-t'))) { t.type = state.type === v ? '' : v; go(t); return; }
    if ((v = el.getAttribute('data-sp-tier'))) { t.tier = state.tier === v ? '' : v; go(t); return; }
    if (el.hasAttribute('data-sp-chipmore')) {
      var ul = el.closest('.sp-chips'), opening2 = ul.getAttribute('data-open') !== '1';
      var cut = $$('.sp-chip-cut', ul);
      if (opening2) ul.setAttribute('data-open', '1'); else ul.removeAttribute('data-open');
      fitChips(ul, true);
      if (opening2 && cut[0]) cut[0].querySelector('button,a,span').focus(); else { var mb = $('[data-sp-chipmore]', ul); if (mb) mb.focus(); }
      return;
    }
    if ((v = el.getAttribute('data-sp-sub'))) { t.sub = state.sub === v ? '' : v; go(t); return; }
    if ((v = el.getAttribute('data-sp-more'))) {
      e.preventDefault();
      var opening = state.all !== v;
      t.all = opening ? v : '';
      var col = el.closest('[data-sp-col]'), shelf = el.closest('[data-sp-shelf]');
      go(t, false, function () {
        var c = shelf && shelf.querySelector('[data-sp-col="' + v + '"]');
        if (!c) return;
        if (opening) { var a = c.querySelectorAll('.sp-c')[S.size]; if (a) a.focus(); }
        else { var m = c.querySelector('[data-sp-more]'); if (m) m.focus(); }
      });
      return;
    }
    if ((v = el.getAttribute('data-sp-cell'))) {
      var opened = !cellOpen[v]; cellOpen[v] = opened;
      draw();
      var btn = root.querySelector('[data-sp-cell="' + v + '"]');
      if (opened && btn) { var cards = btn.parentNode.querySelectorAll('.sp-c'); if (cards[S.allCap]) cards[S.allCap].focus(); }
      else if (btn) btn.focus();
      return;
    }
    if (el.hasAttribute('data-sp-set')) {
      var kv = el.getAttribute('data-sp-set').split('=');
      t[kv[0]] = kv[1] || '';
      if (kv[0] === 'grade') { remember(t.grade); appliedSaved = false; offer = ''; }
      go(t);
      return;
    }
    if (el.hasAttribute('data-sp-reset')) {
      var keep = state.q ? '' : state.topic;
      var b = S.blank(); b.topic = keep; cellOpen = {};
      var q = $('[data-sp-q]'); if (q) q.value = '';
      appliedSaved = false;
      go(b);
      return;
    }
    if (el.hasAttribute('data-sp-clear')) {
      var qq = $('[data-sp-q]'); qq.value = ''; t.q = ''; go(t); qq.focus(); return;
    }
    if ((v = el.getAttribute('data-sp-tab')) && phone.matches) {
      e.preventDefault();
      var sh = el.closest('[data-sp-shelf]'); setTab(sh, v);
      return;
    }
  });

  var form = $('[data-sp-form]'), qbox = $('[data-sp-q]'), qT = 0;
  if (form) form.addEventListener('submit', function (e) { e.preventDefault(); clearTimeout(qT); var t = copy(state); t.q = qbox.value; go(t, false, function () { focusEl($('#sp-all-h')); }); });
  if (qbox) {
    qbox.addEventListener('focus', function () { withPool(function () {}); });
    qbox.addEventListener('input', function () {
      var clr = $('[data-sp-clear]'); if (clr) clr.hidden = !qbox.value;
      clearTimeout(qT);
      qT = setTimeout(function () { var t = copy(state); t.q = qbox.value; if (S.fix(t).q !== state.q) go(t); }, 250);
    });
    qbox.addEventListener('keydown', function (e) { if (e.key === 'Escape' && qbox.value) { qbox.value = ''; var t = copy(state); t.q = ''; go(t); } });
  }

  /* the About <details> opens when a link points inside it */
  function openAbout() {
    var id = decodeURIComponent(location.hash.slice(1)), el = id && document.getElementById(id), d = el && el.closest && el.closest('details');
    if (d && !d.open) { d.open = true; el.scrollIntoView(); }
  }

  function fromUrl(first) {
    var s = S.parse(location.search, location.hash);
    if (first) {
      try { saved = localStorage.getItem(KEY) || ''; } catch (e) { saved = ''; }
      var a = S.applySaved(s, saved, true);
      s = a.state; appliedSaved = a.applied;
      if (!a.applied && saved && !s.grade && S.view(s) === 'none' && cfg.grades.indexOf(Number(saved)) > -1) offer = saved;
    }
    state = s;
    var canon = S.serialize(s);
    if (canon !== location.search || appliedSaved) {
      try { history.replaceState({ sp: 1 }, '', location.pathname + canon + location.hash); } catch (e) {}
    }
    if (needPool(state)) { html.setAttribute('data-sp', S.view(state)); withPool(draw); } else draw();
  }
  window.addEventListener('popstate', function () { cellOpen = {}; fromUrl(false); });
  window.addEventListener('pageshow', function (e) { if (e.persisted) fromUrl(false); });
  window.addEventListener('hashchange', function () {
    var h = location.hash, s = S.parse('', h);
    if (S.view(s) !== 'none') {
      var t = S.blank(); S.KEYS.forEach(function (k) { t[k] = s[k] || ''; });
      state = S.fix(t);
      try { history.replaceState({ sp: 1 }, '', location.pathname + S.serialize(state) + h); } catch (e) {}
      var after = function () { draw(); var el = document.getElementById(h.slice(1)); if (el) focusEl(el.closest('section') ? el.closest('section').querySelector('h2') || el : el); };
      if (needPool(state)) { html.setAttribute('data-sp', S.view(state)); withPool(after); } else after();
    } else openAbout();
  });
  fromUrl(true);
  openAbout();
})();
