/* Shelf subject page: the pure logic (no DOM). layouts/subjects/shelf-hub.html; the DOM side is static/js/shelf.js;
   tests: node tests/shelf-core.test.js. Works in the browser (window.LLShelf) and in node (module.exports, or a vm
   context's global).

   LLShelf.make(cfg) -> the functions below, bound to one page's config (the data-sp-cfg JSON on the page):
     cfg.topics  [{k, l, old: [old names], see: topic page, chips: {key: label}}]   cfg.grades  live grades [6,7,8,9]
     cfg.hi      the "Grade 9 and up last" rule (jobs.yaml back_from)               cfg.cols    [{k, l, s}]
     cfg.crit    {A: "Knowing", ...}   cfg.types [{k: slug, l: card tag}]   cfg.tiers ["extended"]
     cfg.size    preview cards per column (4)   cfg.cap  teach tools among them (1)   cfg.allCap  cards per cell in
                 the All topics view before "Show more" (6)
     cfg.key     this subject ("mathematics", "science")   cfg.short  its word in a sentence ("maths", "science")
     cfg.others  {subject key: {l: label, p: page, s: short}} the other shelf subjects (the "sounds like a science
                 unit" link)   cfg.stop  extra words the search ignores   cfg.hashes  extra old #fragments, as HASHES
     (all from data/shelf_pages.yaml; a config without them behaves as the maths page always did)
   Pool items (shelf-hub/pool.html): u t k c g r y s d b x, and f h o m e when true.

   URL state: ?topic= &sub= &grade= &crit= &type= &tier= &col= &all= &q=  (serialize() writes them in that order).
     topic  a topic key; old names (cfg.topics[].old, e.g. number-sense) are read too
     sub    a subtopic chip of that topic      grade  a live grade      crit  one or more of A-D ("BD")
     type   a card tag slug; the old maths page's ?type= values (three-act-task, idu, ...) are read too
     tier   standard | extended               col    teach | practise | assess (that column: All view shows only it;
     all    the column shown in full ("See all") in the open topic        a topic shelf opens its phone tab)
     q      the search box
   Old #fragments: #<topic or old name>, #<topic>-<column>, #assessment (Assess), #worksheets (Practise),
   #worked-examples (worked examples), and cfg.hashes (science: #labs = the virtual labs). A URL parameter always wins
   over a fragment.
   view(state): "<topic>", "all" (a search, or a filter with no topic) or "none" (Start here). */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.LLShelf = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var KEYS = ['topic', 'sub', 'grade', 'crit', 'type', 'tier', 'col', 'all', 'q'];
  /* the old maths page's ?type= values (urlized resource types) -> card tag slugs */
  var LEGACY_TYPES = {
    'three-act-task': '3-act-task', 'idu': 'interdisciplinary-unit', 'thinking-task': 'thinking-task',
    'investigation': 'investigation', 'criterion-b-pack': 'criterion-b-pack', 'summative-task': 'summative-task',
    'exam-practice': 'exam-practice', 'exemplar': 'exemplar', 'explainer': 'explainer', 'worked-example': 'worked-example',
    'maths-lab': 'maths-lab', 'game': 'game', 'investigation-pack': 'investigation-pack'
  };
  var HASHES = { 'assessment': { col: 'assess' }, 'worksheets': { col: 'practise' }, 'worked-examples': { type: 'worked-example' } };
  var STOP = ' a an and the of for in on to with by my our i me some any all every free myp maths math mathematics grade grades year years resource resources task tasks activity activities ';
  var Q_MAX = 80;

  function slug(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''); }
  function norm(s) {
    return String(s || '').toLowerCase().replace(/[‘’']/g, '').replace(/[–—]/g, '-')
      .replace(/[^a-z0-9%.+\-]+/g, ' ').replace(/(^|\s)[-.]+|[-.]+(?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function stem(w) {
    if (w.length > 4 && /ies$/.test(w)) return w.slice(0, -3) + 'y';
    if (w.length > 4 && /(ch|sh|x|ss|z)es$/.test(w)) return w.slice(0, -2);
    if (w.length > 3 && /s$/.test(w) && !/(ss|us|is)$/.test(w)) return w.slice(0, -1);
    return w;
  }
  function words(s) { var n = norm(s); return n ? n.split(' ') : []; }
  function decode(s) { try { return decodeURIComponent(String(s).replace(/\+/g, ' ')); } catch (e) { return String(s); } }
  function enc(s) { return encodeURIComponent(s).replace(/%20/g, '+').replace(/%2C/gi, ','); }
  function params(search) {
    var out = {};
    String(search || '').replace(/^\?/, '').split('&').forEach(function (kv) {
      if (!kv) return;
      var i = kv.indexOf('='), k = decode(i < 0 ? kv : kv.slice(0, i)).toLowerCase(), v = i < 0 ? '' : decode(kv.slice(i + 1));
      if (!(k in out)) out[k] = v;
    });
    return out;
  }

  function make(cfg) {
    cfg = cfg || {};
    var topics = cfg.topics || [], cols = (cfg.cols || []).map(function (c) { return c.k; });
    var grades = (cfg.grades || []).map(Number), hi = Number(cfg.hi || grades[grades.length - 1] || 99);
    var size = cfg.size || 4, cap = cfg.cap == null ? 1 : cfg.cap, allCap = cfg.allCap || 6;
    var tmap = {}, tby = {}, types = {}, tiers = {}, hashes = {}, self = cfg.key || '';
    var stopW = STOP + (cfg.stop || []).join(' ').toLowerCase() + ' ';
    Object.keys(HASHES).forEach(function (h) { hashes[h] = HASHES[h]; });
    Object.keys(cfg.hashes || {}).forEach(function (h) { var v = cfg.hashes[h]; if (v && typeof v === 'object') hashes[h] = v; });
    topics.forEach(function (t) { tmap[t.k] = t.k; tby[t.k] = t; (t.old || []).forEach(function (o) { if (!tmap[o]) tmap[o] = t.k; }); });
    (cfg.types || []).forEach(function (t) { types[t.k] = t.l; });
    (cfg.tiers || []).forEach(function (t) { tiers[t] = 1; });

    function blank() { return { topic: '', sub: '', grade: '', crit: '', type: '', tier: '', col: '', all: '', q: '' }; }
    function topicOf(v) { return tmap[String(v || '').toLowerCase()] || ''; }
    function cleanCrit(v) {
      var seen = {}, out = '';
      String(v || '').toUpperCase().replace(/[^A-D]/g, '').split('').sort().forEach(function (l) { if (!seen[l]) { seen[l] = 1; out += l; } });
      return out;
    }
    function cleanQ(v) { return String(v || '').replace(/\s+/g, ' ').trim().slice(0, Q_MAX).trim(); }
    function typeOf(v) { v = String(v || '').toLowerCase(); v = LEGACY_TYPES[v] && types[LEGACY_TYPES[v]] ? LEGACY_TYPES[v] : v; return types[v] ? v : ''; }

    /* The state a URL asks for. Junk values are dropped one by one (the rest of the URL still counts). */
    function parse(search, hash) {
      var p = params(search), s = blank();
      s.topic = topicOf(p.topic);
      var g = String(p.grade || '').replace(/^grade-?/i, '');
      if (/^\d{1,2}$/.test(g) && grades.indexOf(Number(g)) > -1) s.grade = String(Number(g));
      s.crit = cleanCrit(p.crit);
      s.type = typeOf(p.type);
      s.tier = tiers[String(p.tier || '').toLowerCase()] ? String(p.tier).toLowerCase() : '';
      s.col = cols.indexOf(String(p.col || '').toLowerCase()) > -1 ? String(p.col).toLowerCase() : '';
      s.q = cleanQ(p.q);
      var h = decode(String(hash || '').replace(/^#/, '')).toLowerCase();
      if (h) {
        var leg = hashes[h], m = h.match(/^(.+)-(teach|practise|assess)$/);
        if (leg) {
          if (leg.col && !s.col) s.col = leg.col;
          if (leg.type && !s.type) s.type = typeOf(leg.type);
        } else if (m && topicOf(m[1])) {
          if (!s.topic) { s.topic = topicOf(m[1]); if (!s.col && cols.indexOf(m[2]) > -1) s.col = m[2]; }
        } else if (topicOf(h) && !s.topic) {
          s.topic = topicOf(h);
        }
      }
      var sub = String(p.sub || '').toLowerCase();
      if (s.topic && tby[s.topic].chips && tby[s.topic].chips[sub]) s.sub = sub;
      var all = String(p.all || '').toLowerCase();
      if (s.topic && cols.indexOf(all) > -1) s.all = all;
      return s;
    }
    function fix(s) { /* a state from code (not a URL): the same rules */ return parse(serialize(s), ''); }
    function serialize(s) {
      var out = [];
      KEYS.forEach(function (k) { if (s && s[k]) out.push(k + '=' + enc(String(s[k]))); });
      return out.length ? '?' + out.join('&') : '';
    }
    function filtered(s) { return !!(s.grade || s.crit || s.type || s.tier || s.sub || s.col || s.q); }
    function view(s) {
      if (s.q) return 'all';
      if (s.topic) return s.topic;
      return (s.grade || s.crit || s.type || s.tier || s.col) ? 'all' : 'none';
    }
    /* A remembered grade (localStorage) applies only on the first load, when the URL names a topic but no grade and
       no search: the URL always wins, and a bare visit keeps the calm Start here view (the status line offers it). */
    function applySaved(s, saved, first) {
      var g = String(saved || '');
      if (!first || s.grade || s.q || !s.topic || grades.indexOf(Number(g)) < 0 || !/^\d+$/.test(g)) return { state: s, applied: false };
      var t = {}; KEYS.forEach(function (k) { t[k] = s[k]; }); t.grade = g;
      return { state: t, applied: true };
    }

    /* ordering: featured, then (grade chosen) the items for that grade, or (no grade) items whose lowest grade is
       cfg.hi or above last unless featured; then page score (missing = 50), newest, and the pool order. */
    function order(items, grade) {
      var g = grade ? Number(grade) : 0;
      return items.map(function (it, i) { return { it: it, i: i }; }).sort(function (a, b) {
        var x = a.it, y = b.it, d;
        d = (y.f ? 1 : 0) - (x.f ? 1 : 0); if (d) return d;
        if (g) { d = (has(y.g, g) ? 1 : 0) - (has(x.g, g) ? 1 : 0); if (d) return d; }
        else { d = (late(x) ? 1 : 0) - (late(y) ? 1 : 0); if (d) return d; }
        d = num(y.s) - num(x.s); if (d) return d;
        if ((x.d || '') !== (y.d || '')) return (x.d || '') < (y.d || '') ? 1 : -1;
        return a.i - b.i;
      }).map(function (o) { return o.it; });
    }
    function num(v) { return v == null || v === '' ? 50 : Number(v); }
    function has(list, v) { return (list || []).indexOf(Number(v)) > -1; }
    function late(it) { return !it.f && it.g && it.g.length && Math.min.apply(null, it.g) >= hi; }
    /* the first n of an ordered list with at most cfg.cap teach tools (o) */
    function preview(items, n) {
      var out = [], tools = 0;
      for (var i = 0; i < items.length && out.length < n; i++) {
        if (items[i].o) { if (tools >= cap) continue; tools++; }
        out.push(items[i]);
      }
      return out;
    }

    /* search: the box text against the whole pool, with data/unit_aliases.yaml (units: topic/chip targets; words: a
       column, card tag, criterion and link lines). Returns null for an empty query. */
    function search(pool, q, aliases) {
      var qn = norm(q);
      if (!qn) return null;
      aliases = aliases || {};
      var units = aliases.units || {}, wordsA = aliases.words || {};
      var toks = qn.split(' '), used = toks.map(function () { return false; });
      var targets = [], w = {}, links = [], others = [], matchedKeys = [], aliasWords = [];
      function mark(key) {
        var kt = key.split(' ');
        for (var i = 0; i + kt.length <= toks.length; i++) {
          var ok = true;
          for (var j = 0; j < kt.length; j++) if (toks[i + j] !== kt[j] && stem(toks[i + j]) !== stem(kt[j])) { ok = false; break; }
          if (ok) { var fresh = false; for (j = 0; j < kt.length; j++) { if (!used[i + j]) fresh = true; used[i + j] = true; } return fresh; }
        }
        return false;
      }
      var keys = [];
      Object.keys(units).forEach(function (k) { keys.push({ k: norm(k), u: units[k] }); });
      Object.keys(wordsA).forEach(function (k) { keys.push({ k: norm(k), w: wordsA[k] }); });
      keys.sort(function (a, b) { return b.k.split(' ').length - a.k.split(' ').length || b.k.length - a.k.length; });
      keys.forEach(function (e) {
        /* a unit that only points at this very subject is no alias here: the word is searched as text */
        if (e.u && self && e.u.every(function (t) { return t.subject === self; })) return;
        if (!e.k || !mark(e.k)) return;
        matchedKeys.push(e.k);
        if (e.u) {
          e.u.forEach(function (t) { if (t.subject) { if (t.subject !== self && others.indexOf(t.subject) < 0) others.push(t.subject); } else targets.push(t); });
          e.k.split(' ').forEach(function (x) { if (stopW.indexOf(' ' + x + ' ') < 0) aliasWords.push(stem(x)); });
        }
        if (e.w) {
          if (e.w.column && !w.column) w.column = e.w.column;
          if (e.w.tag && !w.tag) w.tag = e.w.tag;
          if (e.w.crit) w.crit = cleanCrit((w.crit || '') + e.w.crit);
          (e.w.links || []).forEach(function (l) { if (links.indexOf(l) < 0) links.push(l); });
        }
      });
      var rest = [];
      toks.forEach(function (t, i) { if (!used[i] && stopW.indexOf(' ' + t + ' ') < 0) rest.push(stem(t)); });
      function idx(it) {
        if (!it._w) {
          var ws = {}; words((it.x || '') + ' ' + (it.t || '') + ' ' + (it.y || '')).forEach(function (x) { ws[stem(x)] = 1; ws[x] = 1; });
          it._w = Object.keys(ws);
        }
        return it._w;
      }
      function hit(it, tok) { var ws = idx(it); for (var i = 0; i < ws.length; i++) if (ws[i].indexOf(tok) === 0) return true; return tok.length > 3 && (it.x || '').indexOf(tok) > -1; }
      function hitAll(it, list) { for (var i = 0; i < list.length; i++) if (!hit(it, list[i])) return false; return true; }
      function onTarget(it) {
        for (var i = 0; i < targets.length; i++) {
          var t = targets[i];
          if (it.k === t.topic && (!t.subtopic || (it.b || []).indexOf(t.subtopic) > -1)) return true;
        }
        return false;
      }
      var cand, text = {}, science = others.indexOf('science') > -1;
      if (targets.length) {
        cand = pool.filter(function (it) {
          var tx = aliasWords.length && hitAll(it, aliasWords);
          if (tx) text[it.u] = 1;
          return onTarget(it) || tx;
        });
      } else cand = pool.slice();
      if (rest.length) {
        var narrowed = cand.filter(function (it) { return hitAll(it, rest); });
        if (!narrowed.length && targets.length) narrowed = pool.filter(function (it) { return hitAll(it, rest); });
        narrowed.forEach(function (it) { text[it.u] = 1; });
        cand = narrowed;
      } else if (!targets.length && !w.column && !w.tag && !w.crit && !links.length && !others.length) {
        cand = []; /* only stop words, or nothing an alias knows */
        if (!matchedKeys.length) cand = pool.filter(function (it) { return (it.x || '').indexOf(qn) > -1; });
        cand.forEach(function (it) { text[it.u] = 1; });
      }
      if (w.tag) { var tg = slug(w.tag); cand = cand.filter(function (it) { return slug(it.y) === tg; }); }
      /* two or more words typed as they stand in a title always find that item, whatever an alias made of them
         ("Data Investigation Assessment" is a page, not only a column) */
      var exact = {};
      if (toks.length > 1) pool.forEach(function (it) {
        if ((' ' + norm(it.t)).indexOf(' ' + qn) < 0) return;
        exact[it.u] = 1;
        if (cand.indexOf(it) < 0) cand = cand.concat([it]);
        text[it.u] = 1;
      });
      return { items: cand, exact: exact, text: text, col: w.column || '', crit: w.crit || '', tag: w.tag ? slug(w.tag) : '', links: links, science: science, others: others, topics: uniqTopics(targets) };
    }
    function uniqTopics(ts) { var o = []; ts.forEach(function (t) { if (o.indexOf(t.topic) < 0) o.push(t.topic); }); return o; }

    /* Everything the page shows for a state: per topic, per column, the ordered matching items.
       Criterion narrows Teach and Assess only: Practise keeps its items in a topic view and is left out of the All
       view (critNote says so). The search's own column/tag/criterion (from an alias word) apply like filters. */
    function results(pool, s, aliases) {
      var v = view(s), sr = s.q ? search(pool, s.q, aliases) : null;
      var allCrit = cleanCrit(s.crit + (sr ? sr.crit : '')), allCol = s.col || (sr ? sr.col : ''), tag = s.type;
      var set = sr ? sr.items : pool;
      var out = { view: v, topics: {}, counts: {}, perTopic: {}, total: 0, crit: allCrit, col: allCol, critNote: !!allCrit,
        links: sr ? sr.links : [], science: sr ? sr.science : false, others: sr ? sr.others : [], search: sr, grade: s.grade };
      cols.forEach(function (c) { out.counts[c] = 0; });
      topics.forEach(function (t) { out.perTopic[t.k] = 0; out.topics[t.k] = {}; cols.forEach(function (c) { out.topics[t.k][c] = []; }); });
      set.forEach(function (it) {
        if (!out.topics[it.k] || !out.topics[it.k][it.c]) return;
        var own = !!(sr && sr.exact[it.u]), crit = own ? cleanCrit(s.crit) : out.crit, col = own ? s.col : out.col;
        if (v !== 'all' && it.k !== v) return;
        if (s.sub && v !== 'all' && (it.b || []).indexOf(s.sub) < 0) return;
        if (s.grade && !has(it.g, s.grade)) return;
        if (tag && slug(it.y) !== tag) return;
        if (s.tier && it.e !== s.tier) return;
        if (crit && it.c !== 'practise' && !critHit(it.r, crit)) return;
        if (crit && it.c === 'practise' && v === 'all') return;
        if (col && v === 'all' && it.c !== col) return;
        out.topics[it.k][it.c].push(it);
      });
      topics.forEach(function (t) {
        cols.forEach(function (c) {
          var list = order(out.topics[t.k][c], s.grade);
          if (sr) list = list.filter(function (it) { return sr.text[it.u]; }).concat(list.filter(function (it) { return !sr.text[it.u]; }));
          out.topics[t.k][c] = list;
          out.counts[c] += list.length; out.perTopic[t.k] += list.length; out.total += list.length;
        });
      });
      return out;
    }
    function critHit(r, crit) { for (var i = 0; i < crit.length; i++) if (String(r || '').indexOf(crit[i]) > -1) return true; return false; }
    /* tile counts for the current filters (every topic, whatever is open) */
    function topicCounts(pool, s, aliases) {
      var t = {}; KEYS.forEach(function (k) { t[k] = s[k]; }); t.topic = ''; t.sub = ''; t.all = '';
      if (!filtered(t)) return null;
      return results(pool, t, aliases).perTopic;
    }

    /* The nearest grade that has items in this topic column under the same other filters: {grade, n} or null.
       Ties go to the lower grade. */
    function nearest(pool, s, topic, col, aliases) {
      if (!s.grade) return null;
      var best = null, g0 = Number(s.grade);
      grades.forEach(function (g) {
        if (g === g0) return;
        var t = {}; KEYS.forEach(function (k) { t[k] = s[k]; }); t.grade = String(g);
        if (view(t) !== 'all') t.topic = topic;
        var r = results(pool, t, aliases), n = r.topics[topic] ? r.topics[topic][col].length : 0;
        if (!n) return;
        var d = Math.abs(g - g0);
        if (!best || d < best.d || (d === best.d && g < best.grade)) best = { grade: g, n: n, d: d };
      });
      return best ? { grade: best.grade, n: best.n } : null;
    }

    /* the one status line (aria-live): what the current view holds */
    function status(s, r) {
      if (!r || r.view === 'none') return '';
      var bits = [], lab = function (c) { for (var i = 0; i < (cfg.cols || []).length; i++) if (cfg.cols[i].k === c) return cfg.cols[i].l.toLowerCase(); return c; };
      var head = r.view === 'all' ? (s.q ? '“' + s.q + '”' : 'All topics') : (tby[r.view] ? tby[r.view].l : r.view);
      var f = [];
      if (s.sub && tby[r.view] && tby[r.view].chips) f.push(tby[r.view].chips[s.sub]);
      if (s.grade) f.push('Grade ' + s.grade);
      if (r.crit) f.push((r.crit.length > 1 ? 'Criteria ' : 'Criterion ') + r.crit.split('').join(', '));
      if (s.type) f.push(types[s.type]);
      if (s.tier) f.push(s.tier.charAt(0).toUpperCase() + s.tier.slice(1) + ' ' + (cfg.short || 'maths'));
      cols.forEach(function (c) {
        if (r.col && r.view === 'all' && c !== r.col) return;
        if (r.critNote && c === 'practise' && r.view === 'all') return;
        if (!r.counts[c] && r.view === 'all') return;
        bits.push(r.counts[c] + ' to ' + lab(c));
      });
      if (!r.total) return head + (f.length ? ' · ' + f.join(' · ') : '') + ': nothing matches yet.';
      return head + (f.length ? ' · ' + f.join(' · ') : '') + ': ' + bits.join(', ') + '.';
    }

    return {
      cfg: cfg, KEYS: KEYS, LEGACY_TYPES: LEGACY_TYPES, hashes: hashes, blank: blank, parse: parse, serialize: serialize, fix: fix,
      view: view, filtered: filtered, applySaved: applySaved, order: order, preview: preview, search: search,
      results: results, topicCounts: topicCounts, nearest: nearest, status: status, slug: slug, norm: norm, stem: stem,
      size: size, cap: cap, allCap: allCap, topicOf: topicOf
    };
  }
  return { make: make, slug: slug, norm: norm, stem: stem };
});
