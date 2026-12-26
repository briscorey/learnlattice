/* Student home (/students/, layouts/pages/students.html): the subject switch, one topic path at a time, #topic links that a
   teacher can share, and "Carry on with ..." for the last topic (kept on this device only). Without this file every path is open. */
(function () {
  'use strict';
  var home = document.querySelector('[data-st-home]'); if (!home) return;
  var all = function (s) { return [].slice.call(home.querySelectorAll(s)); };
  var paths = all('[data-st-path]'), pick = home.querySelector('[data-st-pick]'), subs = home.querySelector('[data-st-subs]');
  var carry = home.querySelector('[data-st-carry]'), KEY = 'll-st-topic', SUB = 'll-st-subject';
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function put(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private window */ } }
  function subject(k, keep) {
    all('[data-st-group]').forEach(function (g) { g.hidden = g.dataset.stGroup !== k; });
    all('[data-st-sub]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.stSub === k ? 'true' : 'false'); });
    if (keep) put(SUB, k);
  }
  function route(e) {
    var id = decodeURIComponent(location.hash.slice(1)), on = null;
    paths.forEach(function (p) { var is = p.id === id; p.classList.toggle('is-on', is); if (is) on = p; });
    pick.hidden = !!on;
    home.classList.toggle('st-open', !!on);
    if (on) {
      put(KEY, id); carry.hidden = true;
      var tile = home.querySelector('.st-tile[href="#' + id + '"]'); if (tile) subject(tile.closest('[data-st-group]').dataset.stGroup, true);
      if (e) { on.querySelector('h2').focus({ preventScroll: true }); }
      home.scrollIntoView({ block: 'start' });
    } else showCarry();
  }
  function showCarry() {
    var last = get(KEY), p = last && document.getElementById(last);
    if (!p || !p.hasAttribute('data-st-path')) return;
    carry.innerHTML = ''; var a = document.createElement('a'); a.href = '#' + last; a.textContent = 'Carry on with ' + p.querySelector('h2').textContent; carry.appendChild(a); carry.hidden = false;
  }
  all('[data-st-sub]').forEach(function (b) { b.addEventListener('click', function () { subject(b.dataset.stSub, true); }); });
  all('[data-st-back]').forEach(function (b) {
    b.hidden = false;
    b.addEventListener('click', function () {
      var id = location.hash; history.pushState(null, '', location.pathname); route();
      var t = home.querySelector('.st-tile[href="' + id + '"]'); if (t) t.focus({ preventScroll: true });
    });
  });
  subs.hidden = false;
  subject(get(SUB) === 'maths' ? 'maths' : 'science');
  window.addEventListener('hashchange', route); window.addEventListener('popstate', route);
  route();
})();
