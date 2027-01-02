/* Site search: the ranking engine, the header search dialog and the helpers /resources/ (static/js/find.js) uses.
   Loaded on demand: the header trigger (layouts/partials/header.html, data-search-js) and the stub in site.js
   load this file on first click, Enter/Space on the trigger, or Ctrl K / Cmd K; /resources/ loads it directly.
   Index: /index.json (layouts/index.json), {"v":3,"p":[[title, url, type, subjects, grades, summary, keywords, exact searches]]};
   grades "8|9|10" (whole numbers joined by "|"). An older cached v2 index joined single digits ("678"): load() reads both.

   Matching (FUN-02): whole words, or the start of a word for words of 3+ letters ("photo" finds photosynthesis,
   "eal" does not find "real"). Plural "s" is ignored. Single letters and digits only count inside "criterion B"
   (or "criteria B and C") and "grade 7", which filter by the criterion and the grade, or as whole words ("b").
   Every word must match; when nothing matches them all, the pages that match most of them are shown.
   Words teachers type that the pages do not use (WORDS) are read as the site's own word; a word nobody uses is read as
   the closest word that is on the site (one or two letters off), and the screen says so.
   Ranking: exact title, then title words, then type and subject, then keywords, then the summary.
   Tested by tests/search.test.js (node), against a built index. */
(function (root) {
  'use strict';

  var STOP = ' a an and the of for to in on at by with from or is are be my our your i me we how what which do does about using use into vs '.replace(/ /g, '  ');
  var TYPE_ICONS = {
    'Virtual lab': 'beaker', 'Worksheet generator': 'worksheet', 'EAL unit': 'globe-language', 'EAL support': 'globe-language',
    'Explainer': 'bulb', 'Worked example': 'pencil', 'Interactive': 'play', 'Game': 'gamepad', 'Hub': 'compass',
    'Subject hub': 'compass', 'Grade': 'cap', 'Rubric guide': 'rubric', 'Blog post': 'note', 'Student tool': 'student',
    'Unit plan': 'calendar-week', 'Comic': 'speech', 'Key concept': 'brain', 'Global context': 'globe', 'Summative Task': 'clipboard',
    'Investigation': 'magnifier', 'Investigation Pack': 'magnifier', 'Exemplar': 'star', 'Thinking Task': 'thinking',
    'Three-Act Task': 'film', 'IDU': 'link', 'Lab Activity': 'flask', 'Criterion B Pack': 'crit-b', 'Exam Practice': 'stopwatch'
  };
  var SUBJ_TONE = { mathematics: 'teal', biology: 'sky', physics: 'sky', chemistry: 'rose', 'earth science': 'amber', 'space science': 'amber', ecology: 'teal', science: 'sky' };

  /* What people type -> what the pages say. Whole words only; the longest phrase first. Right side: words of the index. */
  var WORDS = {
    'slope intercept': 'straight line graphs', slope: 'straight line graphs', slopes: 'straight line graphs', gradient: 'straight line graphs', 'y mx b': 'straight line graphs', 'linear equations': 'solving equations',
    esl: 'eal', ell: 'eal', efl: 'eal', 'english learners': 'eal', newcomers: 'eal',
    integers: 'negative numbers', integer: 'negative numbers', 'directed numbers': 'negative numbers',
    'distributive property': 'expanding brackets', 'distributive law': 'expanding brackets', foil: 'expanding double brackets', factoring: 'factorising', factorizing: 'factorising', factorize: 'factorising', factor: 'factors',
    exponents: 'index laws', exponent: 'index laws', 'laws of exponents': 'index laws', 'exponent rules': 'index laws', powers: 'index laws', 'scientific notation': 'standard form',
    sohcahtoa: 'trigonometry', 'soh cah toa': 'trigonometry', trig: 'trigonometry', sine: 'trigonometry', cosine: 'trigonometry',
    pemdas: 'order of operations', bodmas: 'order of operations', bidmas: 'order of operations', gemdas: 'order of operations',
    gcf: 'factors and multiples', lcm: 'factors and multiples', hcf: 'factors and multiples', gcd: 'factors and multiples', 'prime factorization': 'factors and multiples',
    'surface area': 'packaging', 'systems of equations': 'simultaneous equations', 'system of equations': 'simultaneous equations', 'literal equations': 'rearranging formulas', 'combining like terms': 'simplifying expressions', 'like terms': 'simplifying expressions',
    'arithmetic sequences': 'nth term', 'arithmetic sequence': 'nth term', 'central tendency': 'averages', 'circle graphs': 'pie charts', 'circle graph': 'pie charts', scatterplot: 'scatter graphs', 'scatter plot': 'scatter graphs', 'scatter plots': 'scatter graphs', 'rational numbers': 'fractions decimals', 'unit rate': 'ratio proportion', 'unit rates': 'ratio proportion',
    jeopardy: 'question board', kahoot: 'class review game', blooket: 'class review game', gimkit: 'class review game', bingo: 'class bingo', 'escape room': 'locked lab', quizlet: 'pair up', charades: 'say it', taboo: 'say it',
    math: 'mathematics', maths: 'mathematics', homework: 'worksheet', printables: 'worksheet', printable: 'worksheet', handout: 'worksheet', powerpoint: 'lab slides', ppt: 'lab slides', 'bell ringer': 'thinking task', 'bell work': 'thinking task', bellringer: 'thinking task', starter: 'thinking task', starters: 'thinking task', 'do now': 'thinking task',
    'scheme of work': 'unit plan', 'schemes of work': 'unit plan', 'whole unit': 'unit plan', chinese: 'eal', mandarin: 'eal', korean: 'eal', japanese: 'eal', 'lesson plan': 'unit plan', 'lesson plans': 'unit plan', 'unit plans': 'unit plan', 'marking scheme': 'rubric', 'grading rubric': 'rubric', simulation: 'virtual lab', simulations: 'virtual lab', phet: 'virtual lab', practical: 'virtual lab',
    'plant cells': 'cells', mitosis: 'cells', 'simple circuits': 'circuits', ohm: 'resistance', 'ohms law': 'resistance', 'mole ratio': 'moles', stoichiometry: 'moles', 'states of matter': 'particles and states', 'food chain': 'ecosystems', 'food chains': 'ecosystems', dna: 'genetics', heredity: 'genetics', 'electromagnetic spectrum': 'light spectrum', 'chemical equations': 'balancing equations', 'titration': 'neutralisation', 'acids and bases': 'acids and alkalis', bases: 'alkalis', distillation: 'separating mixtures',
    surds: 'irrational', surd: 'irrational', radicals: 'irrational', bonding: 'atomic structure', 'chemical bonding': 'atomic structure', 'ionic bonding': 'atomic structure', 'covalent bonding': 'atomic structure'
  };
  var MAXW = 3;
  /* "6th grade math" -> "grade 6 math"; then the WORDS list, longest phrase first. */
  function translate(q) {
    var w = fold(q).replace(/['’]/g, '').replace(/\b(\d{1,2})(?:st|nd|rd|th)[ -]grade(?:rs?)?\b/g, 'grade $1').split(/[^a-z0-9]+/).filter(Boolean), out = [];
    for (var i = 0; i < w.length;) {
      for (var n = Math.min(MAXW, w.length - i), hitOne = ''; n > 0; n--) {
        var k = w.slice(i, i + n).join(' ');
        if (Object.prototype.hasOwnProperty.call(WORDS, k)) { hitOne = WORDS[k]; break; }
      }
      if (hitOne) { out.push(hitOne); i += n; } else { out.push(w[i]); i++; }
    }
    return out.join(' ');
  }
  /* How many letters are wrong between two words (a swapped pair counts once); stops caring above `max`. */
  function off(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    var p2 = [], p1 = [], c = [], i, j;
    for (j = 0; j <= b.length; j++) p1[j] = j;
    for (i = 1; i <= a.length; i++) {
      c = [i]; var low = i;
      for (j = 1; j <= b.length; j++) {
        c[j] = Math.min(p1[j] + 1, c[j - 1] + 1, p1[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], p2[j - 2] + 1);
        if (c[j] < low) low = c[j];
      }
      if (low > max) return max + 1;
      p2 = p1; p1 = c;
    }
    return p1[b.length];
  }
  /* The site's own words with how often they appear, most used first. */
  function lexicon(items) {
    if (items._lex) return items._lex;
    var n = {};
    items.forEach(function (it) { it.tw.concat(it.kws, it.yw).forEach(function (w) { if (w.length > 3 && !/\d/.test(w)) n[w] = (n[w] || 0) + 1; }); });
    var l = Object.keys(n).sort(function (a, b) { return n[b] - n[a]; });
    try { Object.defineProperty(items, '_lex', { value: l }); } catch (e) { items._lex = l; }
    return l;
  }
  /* "pythagora" (a word without its s) -> "pythagoras", as a title writes it */
  function surface(items, w) {
    for (var i = 0; i < items.length; i++) {
      var l = fold(items[i].title).split(/[^a-z0-9]+/);
      for (var j = 0; j < l.length; j++) if (l[j] && stem(l[j]) === w) return l[j];
    }
    return w;
  }
  function nearest(items, w) {
    if (w.length < 5) return '';
    var max = w.length >= 8 ? 2 : 1, best = '', bd = max + 1, bare = w.replace(/s$/, ''); /* the lists hold words without the plural s */
    lexicon(items).forEach(function (x) { if (bd > 1) { var d = Math.min(off(w, x, max), off(bare, x, max)); if (d < bd) { bd = d; best = x; } } });
    return best;
  }

  function fold(s) {
    s = String(s || '').toLowerCase();
    return s.normalize ? s.normalize('NFD').replace(/[̀-ͯ]/g, '') : s;
  }
  function stem(w) {
    if (w.length > 4 && /ies$/.test(w)) return w.slice(0, -3) + 'y';
    if (w.length > 3 && /s$/.test(w) && !/(ss|us|is)$/.test(w)) return w.slice(0, -1);
    return w;
  }
  function words(s) {
    return fold(s).replace(/['’]/g, '').split(/[^a-z0-9]+/).filter(Boolean).map(stem);
  }
  /* Criterion letters a text names: "Criterion B", "Criteria B and D", "Criteria A, C & D". */
  function crits(s) {
    var out = '', re = /[Cc]riteri(?:on|a)\s+([A-D](?:\s*(?:,|and|&)\s*[A-D])*)(?![A-Za-z])/g, m;
    while ((m = re.exec(s || ''))) m[1].replace(/[A-D]/g, function (c) { if (out.indexOf(c) < 0) out += c; });
    return out;
  }

  /* Grades field -> ["8", "9", "10"] (strings, ascending by number). Accepts "8|9|10" or an array. */
  function grades(g) {
    var a = Array.isArray(g) ? g.map(String) : String(g || '').split('|');
    return a.filter(Boolean).sort(function (x, y) { return x - y; });
  }
  /* Words that every page of a type has: kept here and not in every row of the index. */
  var TYPE_WORDS = { 'Virtual lab': 'experiment practical simulation lesson slides', Comic: 'comic cartoon story printable', Game: 'game games play review no prep' };
  /* One index row -> a search item with its word lists. */
  function prep(r) {
    var it = { title: r[0], url: r[1], type: r[2] || '', subjects: r[3] ? r[3].split('|') : [], grades: grades(r[4]), desc: r[5] || '', kw: ((r[6] || '') + ' ' + (TYPE_WORDS[r[2]] || '')).trim() };
    it.also = (r[7] || '').split('|').filter(Boolean);
    it.tw = words(it.title);
    it.yw = words(it.type + ' ' + it.subjects.join(' '));
    it.kws = words(it.kw + ' ' + it.also.join(' ')); /* an exact search also counts word by word */
    it.dw = words(it.desc);
    it.ft = fold(it.title).replace(/[^a-z0-9]+/g, ' ').trim();
    it.tcrit = crits(it.title);
    it.crit = crits(it.title + ' ' + it.kw);
    return it;
  }

  /* Parse a query: words to match, plus criterion and grade filters. */
  function parse(q) {
    var raw = fold(q).replace(/['’]/g, '').split(/[^a-z0-9]+/).filter(Boolean), toks = [], crit = '', grade = '';
    for (var i = 0; i < raw.length; i++) {
      var w = raw[i], nx = raw[i + 1];
      if (/^(criterion|criteria|crit)$/.test(w) && nx && /^[a-d]$/.test(nx)) {
        while (raw[i + 1] && /^([a-d]|and)$/.test(raw[i + 1])) { i++; if (raw[i] !== 'and') crit += raw[i].toUpperCase(); }
        continue;
      }
      if (/^(grade|grades|g|year)$/.test(w) && nx && /^([6-9]|1[0-2])$/.test(nx)) { grade = nx; i++; continue; }
      if (/^g([6-9]|1[0-2])$/.test(w)) { grade = w.slice(1); continue; }
      if (STOP.indexOf(' ' + w + ' ') > -1) continue;
      toks.push(stem(w));
    }
    return { raw: q, toks: toks, crit: crit, grade: grade, phrase: fold(q).replace(/[^a-z0-9]+/g, ' ').trim() };
  }

  /* 2 = the whole word, 1 = the start of a word (3+ letters typed), 0 = no match */
  function hit(list, w) {
    var best = 0;
    for (var i = 0; i < list.length; i++) {
      if (list[i] === w) return 2;
      if (w.length >= 3 && list[i].lastIndexOf(w, 0) === 0) best = 1;
    }
    return best;
  }
  /* Small tie-breakers: the site's main tools come first among equally good matches. */
  var BOOST = { 'Virtual lab': 6, 'Worksheet generator': 6, 'Unit plan': 5, 'EAL unit': 4, 'Rubric guide': 4, 'Explainer': 2 };
  var FIELDS = [['tw', 60, 40], ['yw', 45, 30], ['kws', 25, 15], ['dw', 10, 6]];

  function scoreItem(it, p) {
    if (p.grade && it.grades.indexOf(p.grade) < 0) return null;
    for (var c = 0; c < p.crit.length; c++) if (it.crit.indexOf(p.crit[c]) < 0) return null;
    var s = 0, matched = 0;
    for (var i = 0; i < p.toks.length; i++) {
      var w = p.toks[i], best = 0;
      for (var f = 0; f < FIELDS.length; f++) {
        var h = hit(it[FIELDS[f][0]], w);
        if (h) { best = Math.max(best, h === 2 ? FIELDS[f][1] : FIELDS[f][2]); if (f === 0) break; }
      }
      if (best) { matched++; s += best; }
    }
    if (p.toks.length && !matched) return null;
    if (p.phrase && it.also.indexOf(p.phrase) > -1) s += 600; /* front matter searches: this page IS the answer */
    if (p.phrase && it.ft === p.phrase) s += 1000;
    else if (p.phrase.length > 2 && it.ft.lastIndexOf(p.phrase, 0) === 0) s += 120;
    if (p.toks.length > 1 && p.toks.every(function (w) { return hit(it.tw, w); })) s += 40;
    for (c = 0; c < p.crit.length; c++) s += it.tcrit.indexOf(p.crit[c]) > -1 ? 30 : 10;
    if (p.grade) s += it.type === 'Grade' ? 60 : 5;
    if (p.toks.length && it.tw[0] === p.toks[0]) s += 4; /* the page is about this word, not only naming it */
    s += BOOST[it.type] || 0;
    return { it: it, s: s, m: matched };
  }

  /* Rank items for a query. Returns [{it, s}] best first, or null for an empty query. `read` on the list: the words it
     was read as ("photosynthesis"), when that is not what was typed; `toks`: the words to highlight. */
  function rank(items, q) {
    var p = typeof q === 'string' ? parse(q) : q, plain = fold(p.raw).replace(/['’]/g, '').split(/[^a-z0-9]+/).filter(Boolean).join(' ');
    var said = p.raw == null ? plain : translate(p.raw);
    if (said === plain) return rankWords(items, p);
    var p2 = parse(said), a, b;
    if (p.grade && !p2.grade) p2.grade = p.grade;
    a = rankWords(items, p2); b = rankWords(items, p);
    if (!a || !a.length) return b;
    /* pages that really use the typed words come after; an exact title or front matter search stays first */
    var own = b && !b.partial && !b.read ? b : [], first = own.filter(function (r) { return r.s >= 600; });
    var out = first.concat(a.filter(function (r) { return !first.some(function (x) { return x.it === r.it; }); }));
    own.forEach(function (r) { if (!out.some(function (x) { return x.it === r.it; })) out.push(r); });
    out.partial = a.partial; out.read = a.read; out.toks = a.toks.concat(p.toks);
    return out;
  }
  function rankWords(items, p) {
    if (!p.toks.length && !p.crit && !p.grade) return null;
    /* a word that no page has: try the closest word that one has */
    var read = '';
    var toks = p.toks.map(function (w) {
      if (w.length < 5 || items.some(function (it) { return hit(it.tw, w) || hit(it.yw, w) || hit(it.kws, w) || hit(it.dw, w); })) return w;
      var n = nearest(items, w);
      if (n) { var asWritten = surface(items, n); read = read ? read + ' ' + asWritten : asWritten; }
      return n || w;
    });
    if (read) p = { toks: toks, crit: p.crit, grade: p.grade, phrase: toks.join(' ') };
    var all = [];
    for (var i = 0; i < items.length; i++) { var r = scoreItem(items[i], p); if (r) all.push(r); }
    var full = all.filter(function (r) { return r.m === p.toks.length; });
    if (!full.length && p.toks.length > 1) {
      var most = all.reduce(function (m, r) { return Math.max(m, r.m); }, 0);
      full = all.filter(function (r) { return r.m === most; });
      full.partial = true;
    }
    var out = full.sort(function (a, b) { return b.s - a.s || a.it.title.length - b.it.title.length; });
    out.partial = !!full.partial;
    out.read = read; out.toks = p.toks;
    return out;
  }

  var loading = null;
  function load() {
    if (!loading) {
      loading = fetch('/index.json').then(function (r) {
        if (!r.ok) throw new Error('index ' + r.status);
        return r.json();
      }).then(function (d) {
        var rows = d.p || [];
        /* v2 (a cached older index): grades were single digits, "678" */
        if (!(d.v >= 3)) rows.forEach(function (r) { r[4] = String(r[4] || '').split('').join('|'); });
        return rows.map(prep);
      });
      loading.catch(function () { loading = null; });
    }
    return loading;
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  function icon(type) {
    return '<svg class="ink-icon" aria-hidden="true" focusable="false"><use href="/icons/ink.svg#' + (TYPE_ICONS[type] || 'book') + '"></use></svg>';
  }
  function tone(it) { return SUBJ_TONE[(it.subjects[0] || '').toLowerCase()] || 'teal'; }
  /* The type chip shown on every result, in the dialog and on /resources/. */
  function typeChip(it) {
    return it.type ? '<span class="sr-type">' + icon(it.type) + esc(it.type) + '</span>' : '';
  }
  /* ["8", "9", "10"] or "8|9|10" -> "Grades 8–10"; one grade -> "Grade 8"; none -> "". */
  function gradeLabel(g) {
    var a = grades(g);
    if (!a.length) return '';
    return a.length === 1 ? 'Grade ' + a[0] : 'Grades ' + a[0] + '–' + a[a.length - 1];
  }
  function mark(text, toks) {
    var h = esc(text);
    toks.forEach(function (w) {
      if (w.length < 2) return;
      h = h.replace(new RegExp('\\b(' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[a-z]*)', 'gi'), '<mark>$1</mark>');
    });
    return h;
  }

  var api = { load: load, rank: rank, translate: translate, parse: parse, prep: prep, words: words, crits: crits, esc: esc, icon: icon, tone: tone, typeChip: typeChip, gradeLabel: gradeLabel, grades: grades, mark: mark };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  root.llSearch = api;

  /* ── Header search dialog (A11Y-02/03): built on first use; hidden (not just transparent) when closed, so
     nothing in it is in the tab order; focus stays inside while open and returns to the trigger on close. ── */
  var overlay, input, list, empty, none, read, status, items = null, active = -1, opener = null, closeT;
  var MAX = 10;

  function build() {
    overlay = document.createElement('div');
    overlay.id = 'searchOverlay';
    overlay.className = 'search-overlay';
    overlay.hidden = true;
    overlay.innerHTML =
      '<div class="search-modal" role="dialog" aria-modal="true" aria-label="Search LearnLattice">' +
      '<div class="search-input-row">' +
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true" focusable="false"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>' +
      '<label for="searchInput" class="sr-only">Search resources</label>' +
      '<input id="searchInput" class="search-input" type="search" placeholder="Labs, worksheets, tasks, EAL units…" autocomplete="off" spellcheck="false" enterkeyhint="go"' +
      ' role="combobox" aria-expanded="false" aria-controls="searchList" aria-autocomplete="list" aria-describedby="searchHint">' +
      '<button type="button" class="search-esc" id="searchClose" aria-label="Close search">Esc</button></div>' +
      '<div class="search-body">' +
      '<div id="searchEmpty" class="search-state"><p class="search-state-text" id="searchHint">Search labs, worksheet generators, tasks, EAL units and explainers.</p>' +
      '<div class="search-suggestions"><span class="search-suggestions-label">Try:</span>' +
      ['osmosis lab', 'pythagoras worksheet', 'criterion B', 'EAL chemistry', 'grade 8 forces'].map(function (q) {
        return '<button type="button" class="search-chip" data-q="' + q + '">' + q + '</button>';
      }).join('') + '</div></div>' +
      '<div id="searchNone" class="search-state" hidden><p class="search-state-text">No results for “<strong id="searchNoneTerm"></strong>”</p>' +
      '<p class="search-state-sub">Try one word, or start here:</p><div class="search-suggestions">' +
      [['Labs', '/labs/'], ['Worksheets', '/worksheets/'], ['Games', '/games/'], ['Tests', '/assessment/'], ['Maths topics', '/subjects/mathematics/'], ['Science topics', '/subjects/science/'], ['Topics for students', '/students/']].map(function (l) {
        return '<a class="search-chip" href="' + l[1] + '">' + l[0] + '</a>';
      }).join('') + '</div></div>' +
      '<p id="searchRead" class="search-read" style="margin:0;padding:10px 18px 4px;font-size:15px" hidden></p><ul id="searchList" class="search-list" role="listbox" aria-label="Search results"></ul></div>' +
      '<p id="searchStatus" class="sr-only" role="status" aria-live="polite"></p>' +
      '<div class="search-footer"><span aria-hidden="true"><kbd>↑</kbd><kbd>↓</kbd> move</span><span aria-hidden="true"><kbd>↵</kbd> open</span>' +
      '<span aria-hidden="true"><kbd>Esc</kbd> close</span><a href="/resources/" id="searchAll" class="search-all">All results and filters <span aria-hidden="true">→</span></a></div></div>';
    document.body.appendChild(overlay);
    input = overlay.querySelector('#searchInput');
    list = overlay.querySelector('#searchList');
    empty = overlay.querySelector('#searchEmpty');
    none = overlay.querySelector('#searchNone');
    read = overlay.querySelector('#searchRead');
    status = overlay.querySelector('#searchStatus');

    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) close();
      var chip = e.target.closest && e.target.closest('[data-q]');
      if (chip) { input.value = chip.getAttribute('data-q'); run(); input.focus(); }
      var opt = e.target.closest && e.target.closest('.sr-item');
      if (opt) go(opt);
    });
    list.addEventListener('mousemove', function (e) {
      var opt = e.target.closest && e.target.closest('.sr-item');
      if (opt) move([].indexOf.call(list.children, opt), true);
    });
    overlay.querySelector('#searchClose').addEventListener('click', close);
    input.addEventListener('input', run);
    overlay.addEventListener('keydown', key);
  }

  function key(e) {
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.target === input && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); move(active + (e.key === 'ArrowDown' ? 1 : -1)); return; }
    if (e.target === input && e.key === 'Enter') {
      e.preventDefault();
      var opts = list.querySelectorAll('.sr-item');
      if (active >= 0 && opts[active]) go(opts[active]);
      else if (opts[0]) go(opts[0]);
      return;
    }
    if (e.key === 'Tab') {
      var f = [].filter.call(overlay.querySelectorAll('input, button, a[href]'), function (el) { return el.offsetParent !== null; });
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  }

  function go(opt) { var u = opt.getAttribute('data-url'); if (u) { close(); location.href = u; } }

  function move(i, quiet) {
    var opts = list.querySelectorAll('.sr-item');
    if (!opts.length) return;
    active = Math.max(0, Math.min(opts.length - 1, i));
    for (var k = 0; k < opts.length; k++) {
      opts[k].classList.toggle('active', k === active);
      opts[k].setAttribute('aria-selected', k === active ? 'true' : 'false');
    }
    input.setAttribute('aria-activedescendant', opts[active].id);
    if (!quiet) opts[active].scrollIntoView({ block: 'nearest' });
  }

  function show(state) {
    empty.hidden = state !== 'empty';
    none.hidden = state !== 'none';
    list.hidden = state !== 'list';
    if (state !== 'list') read.hidden = true;
    input.setAttribute('aria-expanded', state === 'list' ? 'true' : 'false');
    if (state !== 'list') { list.innerHTML = ''; input.removeAttribute('aria-activedescendant'); }
  }

  function run() {
    var q = input.value.trim();
    overlay.querySelector('#searchAll').setAttribute('href', '/resources/' + (q ? '?q=' + encodeURIComponent(q) : ''));
    active = -1;
    if (!q) { show('empty'); status.textContent = ''; return; }
    if (!items) { status.textContent = 'Loading…'; return; }
    var hits = rank(items, q);
    if (!hits || !hits.length) {
      show('none');
      overlay.querySelector('#searchNoneTerm').textContent = q;
      status.textContent = 'No results';
      return;
    }
    list.innerHTML = hits.slice(0, MAX).map(function (h, i) {
      var it = h.it, desc = it.desc.length > 110 ? it.desc.slice(0, 110) + '…' : it.desc, meta = [it.subjects[0], gradeLabel(it.grades)].filter(Boolean);
      return '<li class="sr-item" role="option" id="sr-opt-' + i + '" aria-selected="false" data-url="' + esc(it.url) + '">' +
        '<span class="sr-icon sr-icon--' + tone(it) + '">' + icon(it.type) + '</span>' +
        '<span class="sr-body"><span class="sr-title">' + mark(it.title, hits.toks) + '</span>' +
        (desc ? '<span class="sr-desc">' + mark(desc, hits.toks) + '</span>' : '') +
        '<span class="sr-tags">' + typeChip(it) + meta.map(function (m) { return '<span class="sr-tag">' + esc(m) + '</span>'; }).join('') + '</span></span></li>';
    }).join('');
    show('list');
    read.hidden = !hits.read;
    if (hits.read) read.innerHTML = 'Showing results for <b>' + esc(hits.read) + '</b>';
    status.textContent = (hits.read ? 'Showing results for ' + hits.read + '. ' : '') + (hits.partial ? 'No exact match. ' : '') + hits.length + ' result' + (hits.length === 1 ? '' : 's') + (hits.length > MAX ? ', showing the top ' + MAX : '');
  }

  function open(q) {
    if (!overlay) build();
    clearTimeout(closeT);
    opener = document.activeElement && document.activeElement !== document.body ? document.activeElement : document.getElementById('search-trigger');
    overlay.hidden = false;
    document.body.style.overflow = 'hidden';
    if (typeof q === 'string') input.value = q;
    requestAnimationFrame(function () { overlay.classList.add('open'); });
    input.focus();
    run();
    if (!items) load().then(function (d) { items = d; run(); }, function () { status.textContent = 'Search could not load. Please try again.'; });
  }

  function close() {
    if (!overlay || overlay.hidden) return;
    overlay.classList.remove('open');
    document.body.style.overflow = '';
    closeT = setTimeout(function () { overlay.hidden = true; }, 180);
    if (opener && opener.focus) opener.focus();
  }

  api.open = open;
  api.close = close;
  api.isOpen = function () { return !!overlay && !overlay.hidden && overlay.classList.contains('open'); };
})(this);
