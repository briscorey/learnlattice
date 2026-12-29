/* /assessment/examples/: shows one subject and criterion at a time. "Hide the levels" mixes the three answers and covers the notes. */
(function () {
  var root = document.querySelector('.xm'), bar = root && root.querySelector('[data-xm-pick]'); if (!bar) return;
  var panels = [].slice.call(root.querySelectorAll('[data-xm]')), hide = bar.querySelector('[data-xm-hide]'), guess = false;
  var q = new URLSearchParams(location.search), s = (q.get('subject') || '').toLowerCase(), c = (q.get('criterion') || '').toLowerCase(), h = location.hash.match(/^#(math|science)-([a-d])$/);
  var pick = { s: h ? h[1] : s === 'science' ? 'science' : 'math', c: h ? h[2] : /^[a-d]$/.test(c) ? c : 'b' };
  function order(list) {                                     // guessing: a mixed order; otherwise 3–4, 5–6, 7–8
    var items = [].slice.call(list.children).sort(function (a, b) { return a.className.match(/xm-l(\d)/)[1] - b.className.match(/xm-l(\d)/)[1]; });
    if (guess) items = [[1, 2, 0], [2, 0, 1], [1, 0, 2], [2, 1, 0]][Math.floor(Math.random() * 4)].map(function (i) { return items[i]; });
    items.forEach(function (li) { li.classList.remove('is-open'); li.querySelector('.xm-show').hidden = !guess; list.appendChild(li); });
  }
  function draw(write) {
    panels.forEach(function (p) { p.hidden = p.dataset.xm !== pick.s + '-' + pick.c; });
    bar.querySelectorAll('[data-s]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.s === pick.s)); });
    bar.querySelectorAll('[data-c]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.c === pick.c)); });
    if (write) try { history.replaceState(null, '', '?subject=' + (pick.s === 'math' ? 'maths' : 'science') + '&criterion=' + pick.c.toUpperCase()); } catch (e) {}
  }
  bar.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b === hide) {
      guess = !guess; root.classList.toggle('xm-guess', guess); hide.setAttribute('aria-pressed', String(guess));
      hide.textContent = guess ? 'Show all the levels' : 'Hide the levels and guess';
    } else if (b.dataset.s) pick.s = b.dataset.s; else pick.c = b.dataset.c;
    if (b === hide || guess) root.querySelectorAll('.xm-as').forEach(order);
    draw(b !== hide);
  });
  root.addEventListener('click', function (e) {
    var b = e.target.closest('.xm-show'); if (!b) return;
    var li = b.closest('.xm-an'), lv = li.querySelector('.xm-lv'); li.classList.add('is-open'); b.hidden = true; lv.tabIndex = -1; lv.focus({ preventScroll: true });
  });
  bar.hidden = false; draw(false); root.classList.remove('xm-wait');
}());
