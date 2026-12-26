/* "One thing at a time" on the long EAL pages (teacher guide, organisers, writing guides, sentence frames).
   [data-one] wraps the page; [data-one-nav] holds the links; each [data-one-s] section shows alone. The first section has
   .is-on in the HTML and an inline line adds .one-js before first paint, so nothing jumps. Any #id inside a section opens it.
   Without JavaScript, and on paper, every section is there. A "Next" button follows the open section. */
(function () {
  'use strict';
  [].forEach.call(document.querySelectorAll('[data-one]'), function (box) {
    var own = function (s) { return [].filter.call(box.querySelectorAll(s), function (e) { return e.closest('[data-one]') === box; }); }; // one inside another: the writing genres
    var nav = own('[data-one-nav]')[0], secs = own('[data-one-s]');
    if (!nav || !secs.length) return;
    var links = [].slice.call(nav.querySelectorAll('a[href^="#"]')), bar = document.createElement('p');
    bar.className = 'one-next';
    function name(s) { var l = links.filter(function (a) { return a.hash.slice(1) === s.id; })[0]; return l ? l.textContent.trim() : ''; }
    function show(s, move) {
      secs.forEach(function (x) { x.classList.toggle('is-on', x === s); });
      links.forEach(function (a) { if (a.hash.slice(1) === s.id) { a.setAttribute('aria-current', 'true'); if (nav.scrollWidth > nav.clientWidth) nav.scrollLeft = a.offsetLeft - 20; } else a.removeAttribute('aria-current'); });
      var n = secs[secs.indexOf(s) + 1]; bar.innerHTML = ''; bar.hidden = !n;
      if (n) { var a = document.createElement('a'); a.href = '#' + n.id; a.textContent = 'Next: ' + name(n); bar.appendChild(a); }
      s.parentNode.insertBefore(bar, s.nextSibling);
      if (move) { var y = nav.getBoundingClientRect().top + scrollY - 76; if (scrollY > y) scrollTo(0, y); }
    }
    function route(e) {
      var id = decodeURIComponent(location.hash.slice(1)), t = id && document.getElementById(id), s = t && secs.filter(function (x) { return x.contains(t); })[0];
      if (s) { show(s, false); if (t !== s) t.scrollIntoView(); else if (e || id) { scrollTo(0, nav.getBoundingClientRect().top + scrollY - 76); } }
      else if (!e) show(secs[0]);
    }
    addEventListener('hashchange', route); route();
  });
})();
