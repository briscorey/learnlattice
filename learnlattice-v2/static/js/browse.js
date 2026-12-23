/* Grade pages: the "Show all" rows (layouts/year-levels/term.html). They load from the compact JSON index built by
   layouts/partials/browse/index.html, fetched once, on first use. Finding things is /resources/ (static/js/find.js). */
(function () {
  'use strict';

  var cache = {};

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&#34;', "'": '&#39;' }[c];
    });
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
          return it;
        });
      });
      cache[src].catch(function () { delete cache[src]; });
    }
    return cache[src];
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
