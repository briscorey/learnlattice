/* Investigations library: instant filtering over every resource (data embedded at build time). */
(function () {
  LL.mods.library = function (el) {
    var data = JSON.parse(el.querySelector('script[type="application/json"]').textContent);
    var grid = el.querySelector('[data-grid]'), count = el.querySelector('[data-count]'), q = el.querySelector('input[type="search"]');
    var more = el.querySelector('[data-more]');
    var f = { subject: '', criterion: '', grade: '', type: '' }, shown = 24;
    var COL = { Mathematics: 'indigo', Biology: 'lime', Chemistry: 'coral', Physics: 'sky', 'Earth Science': 'sun', 'Space Science': 'violet', Ecology: 'teal', Science: 'sky' };
    el.querySelectorAll('[data-f]').forEach(function (s) { s.addEventListener('change', function () { f[s.getAttribute('data-f')] = s.value; shown = 24; draw(); }); });
    q.addEventListener('input', function () { shown = 24; draw(); });
    if (more) more.addEventListener('click', function () { shown += 24; draw(); });
    function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function draw() {
      var term = q.value.trim().toLowerCase();
      var hits = data.filter(function (r) {
        return (!f.subject || r.s.indexOf(f.subject) > -1) && (!f.criterion || r.c.indexOf(f.criterion) > -1) && (!f.grade || r.g.indexOf(f.grade) > -1) && (!f.type || r.y === f.type) &&
          (!term || (r.t + ' ' + r.d + ' ' + r.k).toLowerCase().indexOf(term) > -1);
      });
      count.textContent = hits.length + ' of ' + data.length + ' resources';
      grid.innerHTML = hits.slice(0, shown).map(function (r) {
        return '<a class="ll-card ll-c-' + (COL[r.s[0]] || 'teal') + '" href="' + r.u + '"><span class="ll-card-icon">' + (r.y === 'Interactive Game' ? '🎮' : r.s[0] === 'Mathematics' ? '📐' : '🔬') + '</span><strong>' + esc(r.t) + '</strong><small>' + esc(r.d) + '</small><span class="ll-card-meta">' +
          r.c.map(function (c) { return '<span>' + esc(c) + '</span>'; }).join('') + (r.g[0] ? '<span>' + esc(r.g[0]) + '</span>' : '') + '</span></a>';
      }).join('') || '<p>No matches. Try fewer filters.</p>';
      if (more) more.hidden = hits.length <= shown;
    }
    draw();
  };
})();
