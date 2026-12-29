/* /concept-map/ (layouts/pages/concept-map.html): draws one dot per task in its topic area (a sunflower pattern, so nothing moves
   or overlaps), then lights up the tasks of the chosen key concept and lists them. #change in the address opens a concept. */
(function () {
  'use strict';
  var root = document.querySelector('[data-cm]'), src = document.getElementById('cm-data'); if (!root || !src) return;
  var raw = JSON.parse(src.textContent), tasks = typeof raw === 'string' ? JSON.parse(raw) : raw;
  var say = root.querySelector('[data-cm-say]'), start = say.textContent, tip = root.querySelector('[data-cm-tip]');
  var box = root.querySelector('[data-cm-list]'), ul = box.querySelector('ul'), btns = [].slice.call(root.querySelectorAll('[data-k]')), NS = 'http://www.w3.org/2000/svg';
  var areas = [].slice.call(root.querySelectorAll('[data-a]'));
  var most = Math.max.apply(null, areas.map(function (a) { return tasks.filter(function (t) { return t.a === a.dataset.a; }).length; }));
  function slug(s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, '-'); }
  function el(n, at, parent) { var e = document.createElementNS(NS, n); Object.keys(at).forEach(function (k) { e.setAttribute(k, at[k]); }); parent.appendChild(e); return e; }
  areas.forEach(function (area) {
    var mine = tasks.filter(function (t) { return t.a === area.dataset.a; }), R = 9.4 * Math.sqrt(most) + 10;
    var svg = el('svg', { viewBox: [-R, -R, 2 * R, 2 * R].join(' ') }, area.querySelector('.cm-dots'));
    el('circle', { r: 9.4 * Math.sqrt(mine.length) + 9, 'class': 'cm-ground' }, svg);
    mine.forEach(function (t, i) {
      var r = 9.4 * Math.sqrt(i + .5), a = i * 2.39996;
      var link = el('a', { href: t.u, tabindex: '-1' }, svg);
      t.dot = el('circle', { cx: (r * Math.cos(a)).toFixed(1), cy: (r * Math.sin(a)).toFixed(1), r: 6.4 }, link);
      link.addEventListener('pointerenter', function () { tip.textContent = t.t; tip.hidden = false; });
      link.addEventListener('pointermove', function (e) { tip.style.left = Math.min(e.clientX + 14, innerWidth - tip.offsetWidth - 8) + 'px'; tip.style.top = (e.clientY + 16) + 'px'; });
      link.addEventListener('pointerleave', function () { tip.hidden = true; });
    });
  });
  function show(k, write) {
    btns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.k === k)); });
    root.classList.toggle('is-lit', !!k);
    var on = tasks.filter(function (t) { var is = !!k && t.k.indexOf(k) > -1; t.dot.classList.toggle('is-on', is); return is; });
    var here = 0;
    areas.forEach(function (a) {
      var n = on.filter(function (t) { return t.a === a.dataset.a; }).length, all = tasks.filter(function (t) { return t.a === a.dataset.a; }).length;
      a.classList.toggle('is-off', !!k && !n); if (n) here++;
      a.querySelector('[data-cm-n]').textContent = k ? n + ' of ' + all : all + ' resources';
    });
    say.textContent = k ? k + ': ' + on.length + (on.length === 1 ? ' resource' : ' resources') + ' in ' + here + (here === 1 ? ' area.' : ' areas.') : start;
    box.hidden = !k; ul.textContent = '';
    if (k) {
      box.querySelector('h2').textContent = 'Resources about ' + k;
      box.querySelector('[data-cm-page]').href = '/key-concepts/' + slug(k) + '/'; box.querySelector('[data-cm-page]').textContent = 'Open the ' + k + ' page';
      areas.forEach(function (a) {
        on.filter(function (t) { return t.a === a.dataset.a; }).forEach(function (t) {
          var li = document.createElement('li'), l = document.createElement('a'); l.href = t.u; l.textContent = t.t; li.style.cssText = a.style.cssText; li.appendChild(l); ul.appendChild(li);
        });
      });
    }
    if (write) try { history.replaceState(null, '', k ? '#' + slug(k) : location.pathname); } catch (e) { /* preview frame */ }
  }
  btns.forEach(function (b) {
    b.hidden = false;
    b.addEventListener('click', function () { show(b.getAttribute('aria-pressed') === 'true' ? '' : b.dataset.k, true); });
  });
  function fromHash() { var h = location.hash.slice(1), b = h && btns.filter(function (x) { return slug(x.dataset.k) === h; })[0]; if (b) show(b.dataset.k); }
  addEventListener('hashchange', fromHash); fromHash();
}());
