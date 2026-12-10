/* EAL word tooltips. Reads <script type="application/json" id="eal-glossary"> (layouts/partials/eal/glossary.html):
   { s: "CSS selector of the main content", c: "#unit colour", t: ["id|term|family form|...", ...], u: "/eal/data/<unit>.<hash>.json" }
   The u file (same origin, cached) is fetched on the first hover, focus or tap: { w: {id: {t, d, p, x, c, g, zh_hans,
   zh_hant, ko, ja}}, g: {picture-id: "<svg ...>"} }.
   Wraps the FIRST use of each word (or a family form) in the main content in a dotted-underline button-like span.
   Hover, focus or tap shows a card: picture, simple English definition, read aloud, and the home-language word only
   when one is chosen (window.LLEal, static/js/eal-lang.js). Skips headings, links, code, buttons, form fields and maths.
   No layout shift (the card floats), Escape closes, reduced motion respected, no third-party requests. */
(function () {
  var el = document.getElementById('eal-glossary');
  if (!el || !window.LLEal) return;
  var G;
  try { G = JSON.parse(el.textContent); } catch (e) { return; }
  if (!G || !G.t || !G.t.length) return;
  var L = window.LLEal, byId = {}, forms = {}, alts = [], D = null, req = null;
  var SKIP = 'h1,h2,h3,h4,h5,h6,a,code,pre,kbd,samp,button,input,textarea,select,label,summary,script,style,noscript,svg,math,' +
    '.katex,[data-lab],[role=button],[role=tab],[role=navigation],[aria-current],[contenteditable],nav,th,.breadcrumbs,.eal-panel,.eal-w,.eal-pop,[data-eal-skip]';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function norm(s) { return s.toLowerCase().replace(/\s+/g, ' '); }
  G.t.forEach(function (e) {
    var fs = String(e).split('|'), w = { i: fs[0], t: fs[1] || fs[0] };
    byId[w.i] = w;
    fs.slice(1).forEach(function (f) {
      f = norm(String(f || '').trim());
      if (f && !forms[f]) { forms[f] = w.i; alts.push(f); }
    });
  });
  alts.sort(function (a, b) { return b.length - a.length; });
  var RE = new RegExp('(^|[^A-Za-z0-9\\-])(' + alts.map(function (a) {
    return a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s+');
  }).join('|') + ')(s|es)?(?![A-Za-z0-9])', 'gi');

  /* ---- underline first uses: tier 3 first, then tier 2, at most G.n (12), each word once ---- */
  var done = {}, found = [], tier2 = {}, cap = G.n || 12;
  (G.k || []).forEach(function (id) { tier2[id] = 1; });
  function folded(p) { var d = p.closest('details'); return d && !d.open && !p.closest('summary'); }
  function scan(root, open) {
    var tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        if (!/[A-Za-z]{2}/.test(n.nodeValue) || /\\\(|\\\[|\$\$/.test(n.nodeValue)) return NodeFilter.FILTER_REJECT;
        var p = n.parentElement;
        return p && !p.closest(SKIP) && !p.closest('[hidden]') && !(open && folded(p)) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    var n, m;
    while ((n = tw.nextNode())) {
      RE.lastIndex = 0;
      while ((m = RE.exec(n.nodeValue))) {
        var id = forms[norm(m[2])];
        if (!id || done[id]) continue;
        done[id] = 1;
        found.push({ n: n, at: m.index + m[1].length, len: m[2].length + (m[3] || '').length, id: id, o: found.length });
      }
    }
  }
  function wrapAll() {
    var pick = found.filter(function (f) { return !tier2[f.id]; }).concat(found.filter(function (f) { return tier2[f.id]; })).slice(0, cap);
    /* wrap from the last match back, so offsets inside a text node stay valid */
    pick.sort(function (a, b) { return b.o - a.o; });
    pick.forEach(function (f) {
      var word = f.n.splitText(f.at);
      word.splitText(f.len);
      var s = document.createElement('span');
      s.className = 'eal-w';
      s.setAttribute('role', 'button');
      s.setAttribute('tabindex', '0');
      s.setAttribute('aria-haspopup', 'dialog');
      s.setAttribute('aria-expanded', 'false');
      s.setAttribute('data-eal', f.id);
      word.parentNode.replaceChild(s, word);
      s.appendChild(word);
    });
    return pick.length;
  }
  var scopes = document.querySelectorAll(G.s || 'main');
  /* first pass: text a reader can see now (not inside a closed <details>); second pass: the rest */
  for (var i = 0; i < scopes.length; i++) { if (G.c) scopes[i].style.setProperty('--eal-c', G.c); scan(scopes[i], true); }
  for (i = 0; i < scopes.length; i++) scan(scopes[i], false);
  if (!wrapAll()) { var hint = document.querySelector('.eal-panel-hint'); if (hint) hint.hidden = true; }

  /* ---- the card ---- */
  var tip = document.createElement('div');
  tip.className = 'eal-pop';
  tip.id = 'eal-pop';
  tip.setAttribute('role', 'dialog');
  tip.setAttribute('aria-modal', 'false');
  tip.tabIndex = -1;
  tip.hidden = true;
  if (G.c) tip.style.setProperty('--eal-c', G.c);
  document.body.appendChild(tip);
  var cur = null, anchor = null, pinned = false, quiet = false, tOpen = 0, tClose = 0;
  var canSpeak = 'speechSynthesis' in window && typeof SpeechSynthesisUtterance === 'function';
  var SPK = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

  function load() {
    if (req || !G.u || !window.fetch) return;
    req = fetch(G.u).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }).then(function (j) {
      D = j && j.w ? j : { w: {}, g: {} };
      if (cur) { render(cur); place(); }
      chips();
    });
  }
  /* home-language word under each key-word chip in the panel */
  function chips() {
    var lang = L.getLang(), info = L.LANGS[lang], cs = document.querySelectorAll('[data-eal-chip]');
    if (info && !D) { load(); return; }
    for (var i = 0; i < cs.length; i++) {
      var t = cs[i].querySelector('.eal-chip-hl'), d = info && D.w[cs[i].getAttribute('data-eal-chip')], v = d && d[lang];
      if (!v) { if (t) t.remove(); continue; }
      if (!t) { t = document.createElement('span'); t.className = 'eal-chip-hl'; cs[i].appendChild(t); }
      t.lang = info.tag; t.textContent = v;
    }
  }
  function render(w) {
    var d = (D && D.w[w.i]) || { t: w.t }, lang = L.getLang(), info = L.LANGS[lang], hl = info && d[lang];
    var svg = D && d.g && D.g[d.g];
    tip.setAttribute('aria-label', 'Word help: ' + d.t);
    tip.innerHTML =
      '<div class="eal-pop-top"><span class="eal-pop-pic' + (svg ? '' : ' is-letter') + '" aria-hidden="true">' + (svg || '<b>' + esc(d.t.charAt(0)) + '</b>') + '</span>' +
      '<div class="eal-pop-head"><span class="eal-pop-word" lang="en">' + esc(d.t) + '</span>' +
      (d.p ? '<span class="eal-pop-pos">' + esc(d.p) + '</span>' : '') +
      (hl ? '<span class="eal-pop-hl"><small>' + esc(info.short) + '</small><b lang="' + info.tag + '">' + esc(hl) + '</b></span>' : '') +
      '</div>' +
      (canSpeak ? '<button type="button" class="eal-pop-say" data-say="w" aria-label="Read aloud: ' + esc(d.t) + '">' + SPK + '</button>' : '') +
      '<button type="button" class="eal-pop-x" aria-label="Close word help">&times;</button></div>' +
      (D ? '<p class="eal-pop-def">' + esc(d.d || '') + (canSpeak && d.d ? ' <button type="button" class="eal-pop-say eal-pop-say--s" data-say="d" aria-label="Read the meaning aloud">' + SPK + '</button>' : '') + '</p>' +
        (d.x ? '<p class="eal-pop-ex"><span>Example</span>' + esc(d.x) + '</p>' : '') +
        (d.c ? '<p class="eal-pop-c"><span>Careful</span>' + esc(d.c) + '</p>' : '') +
        (lang === 'off' || hl ? '' : '<p class="eal-pop-none">No ' + esc(info.name) + ' word yet: ask your teacher.</p>')
        : '<p class="eal-pop-def eal-pop-wait">Loading the meaning…</p>');
    cur.d = d;
  }
  /* headwords never break inside a word: shrink a long one until it fits beside the picture and buttons */
  function fit() {
    var el = tip.querySelector('.eal-pop-word');
    if (!el) return;
    el.style.fontSize = '';
    var px = parseFloat(getComputedStyle(el).fontSize);
    while (el.scrollWidth > el.clientWidth + 1 && px > 13) { px -= 1; el.style.fontSize = px + 'px'; }
  }
  function place() {
    if (!anchor) return;
    fit();
    var rs = anchor.getClientRects(), r = rs.length ? rs[0] : anchor.getBoundingClientRect();
    var vw = document.documentElement.clientWidth, w = Math.min(340, vw - 24);
    tip.style.width = w + 'px';
    var h = tip.offsetHeight, x = r.left + r.width / 2 - w / 2;
    x = Math.max(12, Math.min(x, vw - w - 12));
    var below = r.bottom + h + 16 <= window.innerHeight || r.top < h + 16;
    var y = below ? r.bottom + 10 : r.top - h - 10;
    tip.classList.toggle('is-above', !below);
    tip.style.left = (x + window.pageXOffset) + 'px';
    tip.style.top = (y + window.pageYOffset) + 'px';
    tip.style.setProperty('--eal-ax', Math.max(18, Math.min(w - 18, r.left + r.width / 2 - x)) + 'px');
  }
  function open(a, pin, focusIn) {
    clearTimeout(tOpen); clearTimeout(tClose);
    var w = byId[a.getAttribute('data-eal') || a.getAttribute('data-eal-chip')];
    if (!w) return;
    if (anchor && anchor !== a) anchor.setAttribute('aria-expanded', 'false');
    anchor = a; cur = w; pinned = pin || (pinned && tip.hidden === false);
    a.setAttribute('aria-expanded', 'true');
    a.setAttribute('aria-controls', 'eal-pop');
    render(w);
    tip.hidden = false;
    place();
    tip.classList.add('is-on');
    load();
    if (focusIn) tip.focus({ preventScroll: true });
  }
  function close(refocus) {
    clearTimeout(tOpen); clearTimeout(tClose);
    if (tip.hidden) return;
    tip.hidden = true; tip.classList.remove('is-on'); pinned = false;
    if (canSpeak) speechSynthesis.cancel();
    if (anchor) { anchor.setAttribute('aria-expanded', 'false'); if (refocus) { quiet = true; anchor.focus(); quiet = false; } }
    anchor = null; cur = null;
  }
  function say(text) {
    speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-GB'; u.rate = 0.9;
    speechSynthesis.speak(u);
  }
  function target(e) { return e.target.closest && e.target.closest('.eal-w,[data-eal-chip]'); }

  document.addEventListener('click', function (e) {
    var a = target(e);
    if (a) { e.preventDefault(); if (anchor === a && pinned) close(); else open(a, true, e.detail === 0 && !a.classList.contains('eal-w')); return; }
    if (tip.contains(e.target)) {
      var b = e.target.closest('button');
      if (!b || !cur) return;
      if (b.classList.contains('eal-pop-x')) close(true);
      else if (b.getAttribute('data-say')) say(b.getAttribute('data-say') === 'w' ? cur.t : cur.t + '. ' + (cur.d.d || ''));
      return;
    }
    if (!tip.hidden) close();
  });
  document.addEventListener('keydown', function (e) {
    var a = target(e);
    if (a && a.classList.contains('eal-w') && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(a, true, true); return; }
    if (e.key === 'Escape' && !tip.hidden) { e.preventDefault(); close(true); }
  });
  document.addEventListener('pointerover', function (e) {
    var a = target(e);
    if (a) load();
    if (e.pointerType !== 'mouse') return;
    if (a && a.classList.contains('eal-w')) { clearTimeout(tClose); if (anchor !== a && !pinned) tOpen = setTimeout(function () { open(a, false); }, 160); }
    else if (tip.contains(e.target)) clearTimeout(tClose);
  });
  document.addEventListener('pointerout', function (e) {
    if (e.pointerType !== 'mouse' || pinned) return;
    var a = target(e);
    if (a || tip.contains(e.target)) { clearTimeout(tOpen); tClose = setTimeout(function () { if (!pinned) close(); }, 260); }
  });
  document.addEventListener('focusin', function (e) {
    var a = e.target.classList && e.target.classList.contains('eal-w') ? e.target : null;
    if (a && !quiet && anchor !== a && a.matches(':focus-visible')) open(a, false);
    else if (!a && !tip.hidden && !tip.contains(e.target) && e.target !== anchor) close();
  });
  window.addEventListener('resize', function () { if (!tip.hidden) place(); });
  L.onChange(function () { chips(); if (cur) { render(cur); place(); } });
  chips();
})();
