/* EAL unit word pages (/eal/<unit>/, layouts/eal/unit.html).
   Reads everything from the word cards in the page (no separate data file): home-language reveal, read-aloud,
   search and tier filters, the four practice games (flip, match, sort, fill the gap) and the word-mat pictures.
   Home language: window.LLEal (static/js/eal-lang.js: getLang/setLang/onChange, localStorage "ll-eal-lang").
   When that shared script is not on the page, a small stand-in with the same API is used. */
(function () {
  'use strict';
  var root = document.getElementById('eu');
  if (!root) return;
  var KEY = 'll-eal-lang';
  var LANGS = ['zh_hans', 'zh_hant', 'ko', 'ja'];

  // ── home language: shared API or stand-in ──────────────────────────────────
  function shim() {
    var subs = [];
    function read() { try { var v = localStorage.getItem(KEY); return LANGS.indexOf(v) > -1 ? v : 'off'; } catch (e) { return 'off'; } }
    var api = {
      getLang: read,
      setLang: function (code) {
        code = LANGS.indexOf(code) > -1 ? code : 'off';
        try { localStorage.setItem(KEY, code); } catch (e) { /* private mode */ }
        subs.forEach(function (cb) { cb(code); });
      },
      onChange: function (cb) { subs.push(cb); }
    };
    window.addEventListener('storage', function (e) { if (e.key === KEY) subs.forEach(function (cb) { cb(read()); }); });
    return api;
  }
  var L = (window.LLEal && typeof window.LLEal.getLang === 'function') ? window.LLEal : shim();
  var lang = L.getLang() || 'off';
  var showAll = false;
  var cards = [].slice.call(root.querySelectorAll('.eu-card'));
  var showAllBtn = root.querySelector('[data-eu-showall]');
  var hint = root.querySelector('[data-eu-langhint]');
  var sel = root.querySelector('[data-eu-langsel]');
  var live = root.querySelector('[data-eu-live]');

  function say(msg) { if (live) { live.textContent = ''; setTimeout(function () { live.textContent = msg; }, 30); } }
  function hasTr(card) { return !!card.querySelector('.eu-tr [data-l="' + lang + '"]'); }
  function setTr(card, open) {
    var btn = card.querySelector('[data-eu-tr]');
    var box = card.querySelector('.eu-tr');
    if (!btn || !box) return;
    var ok = lang !== 'off' && hasTr(card);
    btn.hidden = !ok;
    box.hidden = !(ok && open);
    btn.setAttribute('aria-expanded', ok && open ? 'true' : 'false');
  }
  function applyLang(code) {
    lang = LANGS.indexOf(code) > -1 ? code : 'off';
    root.setAttribute('data-lang', lang);
    if (sel) sel.value = lang;
    if (lang === 'off') showAll = false;
    if (showAllBtn) { showAllBtn.hidden = lang === 'off'; showAllBtn.setAttribute('aria-pressed', showAll ? 'true' : 'false'); }
    if (hint) hint.hidden = lang !== 'off';
    cards.forEach(function (c) { setTr(c, showAll); });
    root.querySelectorAll('.eu-mat-tr').forEach(function (s) { s.hidden = s.getAttribute('data-l') !== lang; });
    if (games.flip && games.flip.refresh) games.flip.refresh();
  }
  if (sel) sel.addEventListener('change', function () { L.setLang(sel.value); });
  L.onChange(function (code) { applyLang(code); });
  if (showAllBtn) showAllBtn.addEventListener('click', function () {
    showAll = !showAll;
    showAllBtn.setAttribute('aria-pressed', showAll ? 'true' : 'false');
    cards.forEach(function (c) { setTr(c, showAll); });
  });
  root.addEventListener('click', function (e) {
    var b = e.target.closest('[data-eu-tr]');
    if (!b) return;
    var card = b.closest('.eu-card');
    setTr(card, b.getAttribute('aria-expanded') !== 'true');
  });

  // ── read-aloud (SpeechSynthesis, English) ──────────────────────────────────
  var synth = window.speechSynthesis;
  var voice = null;
  function pickVoice() {
    if (!synth) return;
    var vs = synth.getVoices() || [];
    voice = vs.filter(function (v) { return /^en[-_]GB/i.test(v.lang); })[0] || vs.filter(function (v) { return /^en/i.test(v.lang); })[0] || null;
  }
  function speak(text, btn) {
    if (!synth) return;
    synth.cancel();
    var u = new SpeechSynthesisUtterance(text);
    u.lang = voice ? voice.lang : 'en-GB';
    if (voice) u.voice = voice;
    u.rate = 0.85;
    if (btn) { btn.classList.add('is-speaking'); u.onend = u.onerror = function () { btn.classList.remove('is-speaking'); }; }
    synth.speak(u);
  }
  if (synth && window.SpeechSynthesisUtterance) {
    pickVoice();
    if ('onvoiceschanged' in synth) synth.onvoiceschanged = pickVoice;
    root.querySelectorAll('.eu-say').forEach(function (b) { b.hidden = false; });
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-say]');
      if (b) speak(b.getAttribute('data-say'), b);
    });
  }

  // ── search and tier filters ────────────────────────────────────────────────
  var search = root.querySelector('[data-eu-search]');
  var count = root.querySelector('[data-eu-count]');
  var none = root.querySelector('[data-eu-none]');
  var tierBtns = [].slice.call(root.querySelectorAll('[data-eu-tier]'));
  var tier = 'all';
  // sets of six words, in the order of the list: one set at a time ('all' shows every word). A search or a word type looks
  // through all the words. The games use the open set.
  var setBtns = [].slice.call(root.querySelectorAll('[data-eu-set]')), set = setBtns.length ? '0' : 'all';
  var nextBtn = root.querySelector('[data-eu-nextset]'), setName = root.querySelectorAll('[data-eu-setname]');
  function inSet(c) { return set === 'all' || c.getAttribute('data-set') === set; }
  function filter() {
    var q = (search && search.value || '').trim().toLowerCase();
    var n = 0;
    cards.forEach(function (c) {
      var show = (q || tier !== 'all' || inSet(c)) && (tier === 'all' || c.getAttribute('data-tier') === tier) && (!q || c.getAttribute('data-search').indexOf(q) > -1);
      c.hidden = !show;
      if (show) n++;
    });
    if (count) count.textContent = n === cards.length ? cards.length + ' words' : n + ' of ' + cards.length + ' words';
    if (none) none.hidden = n > 0;
  }
  if (search) search.addEventListener('input', filter);
  function openSet(v, move) {
    set = v; tier = 'all'; if (search) search.value = '';
    setBtns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-eu-set') === v ? 'true' : 'false'); });
    tierBtns.forEach(function (x) { var on = x.getAttribute('data-eu-tier') === 'all'; x.setAttribute('aria-pressed', on ? 'true' : 'false'); x.classList.toggle('is-on', on); });
    root.classList.toggle('is-set', v !== 'all');
    var last = setBtns.length - 2;
    if (nextBtn) { nextBtn.hidden = v === 'all' || +v >= last; nextBtn.textContent = 'Next: set ' + (+v + 2); }
    setName.forEach(function (s) { s.textContent = v === 'all' ? 'all ' + cards.length + ' words' : 'set ' + (+v + 1); });
    filter();
    if (typeof rebuild === 'function') rebuild();
    if (move) document.getElementById('eu-words').scrollIntoView({ block: 'start' });
  }
  setBtns.forEach(function (b) { b.addEventListener('click', function () { openSet(b.getAttribute('data-eu-set')); }); });
  if (nextBtn) nextBtn.addEventListener('click', function () { openSet(String(+set + 1), true); });
  tierBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      tier = b.getAttribute('data-eu-tier');
      tierBtns.forEach(function (x) { var on = x === b; x.setAttribute('aria-pressed', on ? 'true' : 'false'); x.classList.toggle('is-on', on); });
      filter();
    });
  });

  // ── words from the cards ───────────────────────────────────────────────────
  function txt(card, s) { var el = card.querySelector(s); return el ? el.textContent.trim() : ''; }
  var words = cards.map(function (c) {
    var tr = {};
    c.querySelectorAll('.eu-tr [data-l]').forEach(function (s) { tr[s.getAttribute('data-l')] = s.textContent.trim(); });
    return {
      id: c.getAttribute('data-id'), picid: c.getAttribute('data-picid') || '', tier: c.getAttribute('data-tier'), pic: c.getAttribute('data-pic') === '1',
      term: txt(c, '.eu-term'), pos: txt(c, '.eu-pos'), def: txt(c, '.eu-def'),
      example: (c.querySelector('.eu-ex') ? c.querySelector('.eu-ex').lastChild.textContent.trim() : ''),
      family: [].map.call(c.querySelectorAll('.eu-fam-w'), function (s) { return s.textContent.trim(); }),
      tr: tr, card: c
    };
  });
  function pool() { var a = words.filter(function (w) { return inSet(w.card); }); return a.length > 3 ? a : words; }
  function picOf(w) { var s = w.card.querySelector('.eu-card-pic svg'); return s ? s.cloneNode(true) : document.createElement('span'); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function tierName(n) { var b = root.querySelector('.eu-chip-t' + n); return b ? b.textContent.trim() : ''; }
  function tierWhat(n) { var t = root.querySelector('.eu-legend-t' + n); return t ? t.lastChild.textContent.trim() : ''; }
  function tierFull(n) { var t = root.querySelector('.eu-legend-t' + n + ' .eu-tier'); return t ? t.textContent.trim() : tierName(n); }

  // word-mat pictures: copies of the card pictures (kept out of the HTML to keep the page small)
  root.querySelectorAll('[data-pic-of]').forEach(function (slot) {
    var c = document.getElementById('w-' + slot.getAttribute('data-pic-of'));
    var s = c && c.querySelector('.eu-card-pic svg');
    if (s) slot.appendChild(s.cloneNode(true));
  });
  if (window.print) root.querySelectorAll('[data-eu-print]').forEach(function (b) { b.hidden = false; b.addEventListener('click', function () { window.print(); }); });

  // ── games ──────────────────────────────────────────────────────────────────
  var games = {};
  function top(panel, instr) {
    var t = el('div', 'eu-gtop');
    t.appendChild(el('p', 'eu-ginstr', instr));
    var s = el('span', 'eu-score'); t.appendChild(s);
    panel.appendChild(t);
    var p = el('div', 'eu-progress'); var bar = el('i'); p.appendChild(bar); panel.appendChild(p);
    return { score: s, bar: bar };
  }
  function done(panel, title, msg, again) {
    panel.innerHTML = '';
    var d = el('div', 'eu-done');
    d.appendChild(el('div', 'eu-done-big', '🎉'));
    d.appendChild(el('h3', null, title));
    d.appendChild(el('p', null, msg));
    var row = el('div', 'eu-grow');
    var b = el('button', 'eu-gbtn eu-gbtn-main', 'Play again'); b.type = 'button';
    b.addEventListener('click', again);
    row.appendChild(b); d.appendChild(row); panel.appendChild(d);
    b.focus();
    say(title + '. ' + msg);
  }
  function keyNav(container) {
    container.addEventListener('keydown', function (e) {
      if (['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].indexOf(e.key) < 0) return;
      var bs = [].slice.call(container.querySelectorAll('button:not([disabled])'));
      var i = bs.indexOf(document.activeElement);
      if (i < 0) return;
      e.preventDefault();
      var n = (e.key === 'ArrowRight' || e.key === 'ArrowDown') ? (i + 1) % bs.length : (i - 1 + bs.length) % bs.length;
      bs[n].focus();
    });
  }

  // Flip cards
  games.flip = (function () {
    var panel = root.querySelector('[data-game="flip"]');
    var deck, i, card;
    function face(w, back) {
      var f = el('span', 'eu-face ' + (back ? 'eu-face-back' : 'eu-face-front'));
      f.style.setProperty('--c', 'var(--t' + w.tier + ')');
      if (!back) {
        f.appendChild(picOf(w));
        f.appendChild(el('span', 'eu-fterm', w.term));
        f.appendChild(el('span', 'eu-fpos', w.pos));
        f.appendChild(el('span', 'eu-fhint', 'Say what it means, then flip'));
      } else {
        f.appendChild(el('span', 'eu-fdef', w.def));
        if (w.example) f.appendChild(el('span', 'eu-fex', w.example));
        if (lang !== 'off' && w.tr[lang]) { var t = el('span', 'eu-ftr', w.tr[lang]); t.lang = { zh_hans: 'zh-Hans', zh_hant: 'zh-Hant', ko: 'ko', ja: 'ja' }[lang]; f.appendChild(t); }
      }
      return f;
    }
    function show(focus) {
      var w = deck[i];
      card.innerHTML = '';
      card.classList.remove('is-flipped');
      card.appendChild(face(w, false));
      card.appendChild(face(w, true));
      card.setAttribute('aria-label', 'Card ' + (i + 1) + ' of ' + deck.length + ': ' + w.term + '. Press to flip.');
      ui.score.textContent = (i + 1) + ' / ' + deck.length;
      ui.bar.style.width = ((i + 1) / deck.length * 100) + '%';
      if (focus) card.focus();
    }
    var ui;
    function build() {
      panel.innerHTML = '';
      ui = top(panel, 'Look at the word. Say what it means. Flip to check.');
      deck = pool(); i = 0;
      var wrap = el('div', 'eu-flip');
      card = el('button', 'eu-flipcard'); card.type = 'button';
      card.addEventListener('click', function () {
        var on = card.classList.toggle('is-flipped');
        say(on ? deck[i].def : deck[i].term);
      });
      wrap.appendChild(card); panel.appendChild(wrap);
      var row = el('div', 'eu-grow');
      [['← Back', -1], ['Listen', 0], ['Shuffle', 2], ['Next →', 1]].forEach(function (b) {
        var x = el('button', 'eu-gbtn' + (b[1] === 1 ? ' eu-gbtn-main' : ''), b[0]); x.type = 'button';
        if (b[1] === 0 && !synth) return;
        x.addEventListener('click', function () {
          if (b[1] === 0) return speak(deck[i].term);
          if (b[1] === 2) { deck = shuffle(deck); i = 0; return show(true); }
          i = (i + b[1] + deck.length) % deck.length; show(false);
        });
        row.appendChild(x);
      });
      panel.appendChild(row);
      panel.addEventListener('keydown', function (e) {
        if (e.target.closest('.eu-grow')) return;
        if (e.key === 'ArrowRight') { i = (i + 1) % deck.length; show(true); e.preventDefault(); }
        if (e.key === 'ArrowLeft') { i = (i - 1 + deck.length) % deck.length; show(true); e.preventDefault(); }
      });
      show(false);
    }
    return { build: build, refresh: function () { if (card) show(false); } };
  })();

  // Match the word to the picture (or to its meaning, for words without a drawing yet)
  games.match = (function () {
    var panel = root.querySelector('[data-game="match"]');
    function build() {
      var rounds = shuffle(pool()).slice(0, 8);
      var r = 0, score = 0;
      function round() {
        panel.innerHTML = '';
        var ui = top(panel, 'Which picture shows this word?');
        ui.score.textContent = '⭐ ' + score + ' / ' + rounds.length;
        ui.bar.style.width = (r / rounds.length * 100) + '%';
        var w = rounds[r];
        var others = [], seenPic = {}; seenPic[w.picid] = 1;
        shuffle(words.filter(function (x) { return x !== w && x.term !== w.term; })).forEach(function (x) { if (others.length < 3 && !(x.picid && seenPic[x.picid])) { seenPic[x.picid] = 1; others.push(x); } });
        var opts = shuffle([w].concat(others));
        var usePics = opts.every(function (o) { return o.pic; });
        panel.querySelector('.eu-ginstr').textContent = usePics ? 'Which picture shows this word?' : 'Which meaning matches this word?';
        var p = el('div', 'eu-prompt'); var pw = el('span', 'eu-pword', w.term); p.appendChild(pw);
        if (synth) { var sb = el('button', 'eu-say'); sb.type = 'button'; sb.setAttribute('data-say', w.term); sb.setAttribute('aria-label', 'Listen: ' + w.term); sb.innerHTML = root.querySelector('.eu-say').innerHTML; pw.appendChild(sb); }
        panel.appendChild(p);
        var grid = el('div', 'eu-opts'); grid.setAttribute('role', 'group'); grid.setAttribute('aria-label', 'Answers');
        var fb = el('p', 'eu-feedback'); fb.setAttribute('aria-live', 'polite');
        var tried = false;
        opts.forEach(function (o, k) {
          var b = el('button', 'eu-opt'); b.type = 'button';
          b.appendChild(el('span', 'eu-opt-key', 'ABCD'[k]));
          if (usePics) { b.appendChild(picOf(o)); b.setAttribute('aria-label', 'Picture ' + 'ABCD'[k]); } else b.appendChild(el('span', null, o.def));
          b.addEventListener('click', function () {
            if (b.disabled) return;
            if (o === w) {
              b.classList.add('is-right');
              if (!tried) score++;
              fb.className = 'eu-feedback ok'; fb.textContent = 'Yes! ' + w.term + ': ' + w.def;
              grid.querySelectorAll('button').forEach(function (x) { x.disabled = true; });
              var next = el('button', 'eu-gbtn eu-gbtn-main', r + 1 < rounds.length ? 'Next word →' : 'See my score'); next.type = 'button';
              next.addEventListener('click', function () { r++; if (r < rounds.length) round(); else done(panel, score + ' out of ' + rounds.length, 'Great matching. Try the flip cards for the words you missed.', build); });
              var row = el('div', 'eu-grow'); row.appendChild(next); panel.appendChild(row); next.focus();
            } else {
              tried = true; b.classList.add('is-wrong'); b.disabled = true;
              fb.className = 'eu-feedback no'; fb.textContent = 'Not this one. That is ' + o.term + '. Try again.';
            }
          });
          grid.appendChild(b);
        });
        keyNav(grid);
        panel.appendChild(grid); panel.appendChild(fb);
      }
      round();
    }
    return { build: build };
  })();

  // Sort into the three kinds of word
  games.sort = (function () {
    var panel = root.querySelector('[data-game="sort"]');
    function build() {
      var deck = shuffle(pool()).slice(0, 10);
      var k = 0, score = 0, counts = { 1: 0, 2: 0, 3: 0 };
      function next() {
        panel.innerHTML = '';
        var ui = top(panel, 'What kind of word is it? Choose a box.');
        ui.score.textContent = '⭐ ' + score + ' / ' + deck.length;
        ui.bar.style.width = (k / deck.length * 100) + '%';
        var w = deck[k];
        var c = el('div', 'eu-sortcard'); c.appendChild(picOf(w));
        var t = el('div'); t.appendChild(el('b', null, w.term)); t.appendChild(el('span', null, w.def)); c.appendChild(t);
        panel.appendChild(c);
        var bins = el('div', 'eu-bins'); bins.setAttribute('role', 'group'); bins.setAttribute('aria-label', 'Kinds of word');
        var fb = el('p', 'eu-feedback'); fb.setAttribute('aria-live', 'polite');
        var tried = false;
        ['3', '2', '1'].forEach(function (n) {
          var b = el('button', 'eu-bin eu-t' + n); b.type = 'button';
          b.appendChild(el('b', null, tierFull(n)));
          b.appendChild(el('small', null, tierWhat(n)));
          b.appendChild(el('span', 'eu-bin-n', counts[n] + ' sorted'));
          b.addEventListener('click', function () {
            if (b.disabled) return;
            if (n === w.tier) {
              b.classList.add('is-right'); if (!tried) score++; counts[n]++;
              fb.className = 'eu-feedback ok'; fb.textContent = 'Yes: “' + w.term + '” is a ' + tierFull(n).toLowerCase() + '.';
              bins.querySelectorAll('button').forEach(function (x) { x.disabled = true; });
              setTimeout(function () { k++; if (k < deck.length) { next(); panel.querySelector('.eu-bin').focus(); } else done(panel, score + ' out of ' + deck.length, 'You can tell subject words, special-meaning words and academic words apart.', build); }, 1100);
            } else {
              tried = true; b.classList.add('is-wrong');
              fb.className = 'eu-feedback no'; fb.textContent = 'Not quite. Read the meaning again and try another box.';
            }
          });
          bins.appendChild(b);
        });
        keyNav(bins);
        panel.appendChild(bins); panel.appendChild(fb);
      }
      next();
    }
    return { build: build };
  })();

  // Fill the gap in the example sentence
  games.gap = (function () {
    var panel = root.querySelector('[data-game="gap"]');
    function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
    function findForm(w) {
      var forms = [w.term].concat(w.family).filter(Boolean).sort(function (a, b) { return b.length - a.length; });
      for (var i = 0; i < forms.length; i++) {
        var m = new RegExp('(^|[^A-Za-z])(' + esc(forms[i]) + ')(?![A-Za-z])', 'i').exec(w.example);
        if (m) return { at: m.index + m[1].length, text: m[2] };
      }
      return null;
    }
    function build() {
      var gaps = pool().map(function (w) { var f = findForm(w); return f ? { w: w, f: f } : null; }).filter(Boolean);
      if (gaps.length < 2) { panel.innerHTML = ''; panel.appendChild(el('p', 'eu-noscript', 'This game needs more example sentences.')); return; }
      var rounds = shuffle(gaps).slice(0, Math.min(8, gaps.length));
      var r = 0, score = 0;
      function round() {
        panel.innerHTML = '';
        var ui = top(panel, 'Choose the missing word.');
        ui.score.textContent = '⭐ ' + score + ' / ' + rounds.length;
        ui.bar.style.width = (r / rounds.length * 100) + '%';
        var it = rounds[r], w = it.w, ex = w.example;
        var p = el('div', 'eu-prompt'); var s = el('p', 'eu-pgap');
        s.appendChild(document.createTextNode(ex.slice(0, it.f.at)));
        var blank = el('span', 'eu-blank', '?'); blank.setAttribute('aria-label', 'missing word'); s.appendChild(blank);
        s.appendChild(document.createTextNode(ex.slice(it.f.at + it.f.text.length)));
        p.appendChild(s); panel.appendChild(p);
        var others = shuffle(words.filter(function (x) { return x !== w && x.term.toLowerCase() !== it.f.text.toLowerCase(); })).slice(0, 3).map(function (x) { return x.term; });
        var opts = shuffle([it.f.text.toLowerCase()].concat(others));
        var grid = el('div', 'eu-opts eu-opts-words'); grid.setAttribute('role', 'group'); grid.setAttribute('aria-label', 'Answers');
        var fb = el('p', 'eu-feedback'); fb.setAttribute('aria-live', 'polite');
        var tried = false;
        opts.forEach(function (o, k) {
          var b = el('button', 'eu-opt'); b.type = 'button';
          b.appendChild(el('span', 'eu-opt-key', 'ABCD'[k])); b.appendChild(el('span', null, o));
          b.addEventListener('click', function () {
            if (b.disabled) return;
            if (o === it.f.text.toLowerCase()) {
              b.classList.add('is-right'); if (!tried) score++;
              blank.textContent = it.f.text; blank.removeAttribute('aria-label');
              fb.className = 'eu-feedback ok'; fb.textContent = 'Yes! ' + ex;
              grid.querySelectorAll('button').forEach(function (x) { x.disabled = true; });
              if (synth) speak(ex);
              var next = el('button', 'eu-gbtn eu-gbtn-main', r + 1 < rounds.length ? 'Next sentence →' : 'See my score'); next.type = 'button';
              next.addEventListener('click', function () { r++; if (r < rounds.length) round(); else done(panel, score + ' out of ' + rounds.length, 'You used the words in real sentences.', build); });
              var row = el('div', 'eu-grow'); row.appendChild(next); panel.appendChild(row); next.focus();
            } else {
              tried = true; b.classList.add('is-wrong'); b.disabled = true;
              fb.className = 'eu-feedback no'; fb.textContent = 'Not this word. Read the sentence again.';
            }
          });
          grid.appendChild(b);
        });
        keyNav(grid);
        panel.appendChild(grid); panel.appendChild(fb);
      }
      round();
    }
    return { build: build };
  })();

  // tabs (WAI-ARIA tabs pattern: arrows move between tabs, Enter/Space or click opens)
  var tabs = [].slice.call(root.querySelectorAll('.eu-tab'));
  var built = {};
  function open(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    var g = document.getElementById(tab.getAttribute('aria-controls')).getAttribute('data-game');
    if (!built[g]) { built[g] = true; games[g].build(); }
    if (focus) tab.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { open(t); });
    t.addEventListener('keydown', function (e) {
      var n = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (e.key === 'Home') n = -i; if (e.key === 'End') n = tabs.length - 1 - i;
      if (n == null) return;
      e.preventDefault(); open(tabs[(i + n + tabs.length) % tabs.length], true);
    });
  });
  if (tabs.length && words.length >= 2) open(tabs[0]);
  // a new set: build the open game again now, the others when they are opened
  var rebuild = function () { built = {}; var on = tabs.filter(function (t) { return t.getAttribute('aria-selected') === 'true'; })[0]; if (on) open(on); };

  applyLang(lang);
  // #w-ray opens the set that has the word; #set-3 opens set 3
  function route() {
    var id = decodeURIComponent(location.hash.slice(1)), m = id.match(/^set-(\d+)$/), c = id.indexOf('w-') === 0 && document.getElementById(id);
    if (m && root.querySelector('[data-eu-set="' + (m[1] - 1) + '"]')) openSet(String(m[1] - 1));
    else if (c) { openSet(c.getAttribute('data-set') || 'all'); c.scrollIntoView({ block: 'center' }); }
    else return false;
    return true;
  }
  window.addEventListener('hashchange', route);
  if (!route()) openSet(set);
})();
