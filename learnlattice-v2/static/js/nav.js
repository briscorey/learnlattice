/* nav.js: main navigation (layouts/partials/header.html).
   Desktop: each menu is a disclosure. The top link keeps its href; Enter, Space or Down opens the panel and focuses the
   first item, Up/Down move, Escape closes and returns focus, and Tab out closes. Closed panel items are tabindex=-1.
   Mobile (the hamburger is shown): the open panel is a modal list. Every link in it is tabbable, Tab wraps inside the
   menu, the page behind is inert, and Escape closes it and returns focus to the hamburger. */
(function () {
  var nav = document.querySelector('nav[aria-label="Main navigation"]') || document.querySelector('nav');
  if (!nav) return;
  var toggle = nav.querySelector('.nav-toggle'), panel = nav.querySelector('.nav-panel');
  var items = Array.prototype.slice.call(nav.querySelectorAll('.nav-item.has-dropdown'));
  var FOCUSABLE = 'a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])';

  function mobile() { return !!toggle && getComputedStyle(toggle).display !== 'none'; }
  function isOpen() { return !!panel && panel.classList.contains('open'); }
  function subLinks(li) { var d = li.querySelector('.nav-dropdown'); return d ? Array.prototype.slice.call(d.querySelectorAll('a,button')) : []; }
  function setTab(li, on) { subLinks(li).forEach(function (a) { a.setAttribute('tabindex', on ? '0' : '-1'); }); }

  /* ── desktop disclosures ── */
  function closeItem(li) {
    li.classList.remove('menu-open');
    var l = li.querySelector('.nav-link');
    if (l && !mobile()) l.setAttribute('aria-expanded', 'false');
    if (!isOpen()) setTab(li, false);
  }
  function openItem(li) {
    items.forEach(function (o) { if (o !== li) closeItem(o); });
    li.classList.add('menu-open');
    var l = li.querySelector('.nav-link'); if (l) l.setAttribute('aria-expanded', 'true');
    setTab(li, true);
    var s = subLinks(li); if (s[0]) s[0].focus();
  }
  items.forEach(function (li) {
    var link = li.querySelector('.nav-link'), dd = li.querySelector('.nav-dropdown');
    if (!link || !dd) return;
    link.addEventListener('keydown', function (e) {
      if (mobile()) return;                                   /* on mobile the link is a plain link */
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') { e.preventDefault(); openItem(li); }
      else if (e.key === 'Escape') closeItem(li);
    });
    dd.addEventListener('keydown', function (e) {
      if (mobile()) return;
      var s = subLinks(li), i = s.indexOf(document.activeElement);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        var n = s[(i + (e.key === 'ArrowDown' ? 1 : -1) + s.length) % s.length]; if (n) n.focus();
      } else if (e.key === 'Escape') { e.preventDefault(); closeItem(li); link.focus(); }
      else if (e.key === 'Tab') setTimeout(function () { if (!li.contains(document.activeElement)) closeItem(li); }, 0);
    });
  });
  document.addEventListener('click', function (e) {
    if (mobile()) return;
    items.forEach(function (li) { if (!li.contains(e.target)) closeItem(li); });
  });

  /* ── mobile menu ── */
  if (!toggle || !panel) return;
  var lastMobile = mobile();
  function outside() {   /* everything in <body> except the nav and the scripts: made inert while the menu is open */
    return Array.prototype.filter.call(document.body.children, function (el) {
      return el !== nav && !el.contains(nav) && el.tagName !== 'SCRIPT';
    });
  }
  function syncExpanded() {
    /* On mobile every submenu is shown in the open panel, so the top links report expanded; on desktop they start closed */
    var m = mobile();
    items.forEach(function (li) {
      var l = li.querySelector('.nav-link'); if (l) l.setAttribute('aria-expanded', m && isOpen() ? 'true' : 'false');
      setTab(li, m && isOpen());
      li.classList.remove('menu-open');
    });
  }
  function setOpen(open, focusBack) {
    panel.classList.toggle('open', open);
    toggle.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    nav.classList.toggle('nav-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
    outside().forEach(function (el) { if (open) el.setAttribute('inert', ''); else el.removeAttribute('inert'); });
    syncExpanded();
    if (open) { var f = panel.querySelector('a[href]'); if (f) f.focus(); }
    else if (focusBack) toggle.focus();
  }
  toggle.setAttribute('aria-label', 'Open navigation');
  toggle.addEventListener('click', function () { setOpen(!isOpen(), false); });
  panel.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('a[href]') && isOpen()) setOpen(false, false); });
  nav.addEventListener('keydown', function (e) {
    if (!isOpen() || !mobile()) return;
    if (e.key === 'Escape') { e.preventDefault(); setOpen(false, true); return; }
    if (e.key !== 'Tab') return;
    var f = Array.prototype.filter.call(nav.querySelectorAll(FOCUSABLE), function (el) {
      return el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden';
    });
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    else if (f.indexOf(document.activeElement) < 0) { e.preventDefault(); first.focus(); }
  });
  addEventListener('resize', function () {
    var m = mobile(); if (m === lastMobile) return; lastMobile = m;
    if (!m && isOpen()) setOpen(false, false); else syncExpanded();
  });
})();
