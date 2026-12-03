/* LearnLattice small enhancements (Dec 2026)
   1. Keeps keyboard focus inside the search pop-up while it is open.
   2. Carries the typed query over to the Advanced filters page.
   3. Returns focus to the search button when the pop-up closes. */
(function () {
  var overlay = document.getElementById('searchOverlay');
  if (!overlay) return;
  var modal = overlay.querySelector('.search-modal');
  var input = document.getElementById('searchInput');
  var trigger = document.getElementById('search-trigger');
  var advanced = overlay.querySelector('a[href="/search/"]');

  function focusables() {
    return Array.prototype.filter.call(
      modal.querySelectorAll('a[href], button, input, [tabindex]:not([tabindex="-1"])'),
      function (el) { return el.offsetParent !== null; }
    );
  }

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab' || !overlay.classList.contains('open')) return;
    var els = focusables();
    if (!els.length) return;
    var first = els[0], last = els[els.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  if (advanced && input) {
    advanced.addEventListener('click', function () {
      var q = input.value.trim();
      advanced.href = q ? '/search/?q=' + encodeURIComponent(q) : '/search/';
    });
  }

  if (trigger && 'MutationObserver' in window) {
    var wasOpen = false;
    new MutationObserver(function () {
      var open = overlay.classList.contains('open');
      if (wasOpen && !open) trigger.focus();
      wasOpen = open;
    }).observe(overlay, { attributes: true, attributeFilter: ['class'] });
  }
})();
