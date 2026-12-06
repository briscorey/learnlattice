/* Pack pilot (pages with `summary_card`): plays each animated diagram once when it scrolls into
   view, replays it on request, and opens the folded full pack (<details id="full-pack">) for the
   "Open full pack" button, for deep links to anything inside it, and for printing.
   The pack's content is always in the HTML; this only toggles the <details>. */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── Diagrams ──
  var vis = Array.prototype.slice.call(document.querySelectorAll('[data-pv]'));
  function done(v) {
    clearTimeout(v._pvT);
    v._pvT = setTimeout(function () { v.classList.add('is-done'); }, 5200);
  }
  function play(v) {
    v.classList.remove('is-play', 'is-armed', 'is-done');
    void v.getBoundingClientRect();
    v.classList.add('is-armed');
    void v.getBoundingClientRect();
    v.classList.add('is-play');
    done(v);
  }
  if (!reduce && 'IntersectionObserver' in window && vis.length) {
    vis.forEach(function (v) { v.classList.add('is-armed'); });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-play'); done(e.target); io.unobserve(e.target); }
      });
    }, { threshold: 0.45 });
    vis.forEach(function (v) { io.observe(v); });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-pv-replay]');
    if (b) { var v = b.closest('[data-pv]'); if (v) play(v); }
  });

  // ── Folded full pack ──
  var pack = document.getElementById('full-pack');
  if (!pack) return;
  function reveal(el, smooth) {
    if (!pack.open) pack.open = true;
    if (!el) return;
    requestAnimationFrame(function () {
      el.scrollIntoView({ behavior: smooth && !reduce ? 'smooth' : 'auto', block: 'start' });
    });
  }
  function fromHash(smooth) {
    var id = '';
    try { id = decodeURIComponent(location.hash.slice(1)); } catch (err) { id = location.hash.slice(1); }
    if (!id) return;
    var el = document.getElementById(id);
    if (el && (el === pack || pack.contains(el))) reveal(el, smooth);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-pack-open]');
    if (!a) return;
    e.preventDefault();
    reveal(pack, true);
    if (history.replaceState) history.replaceState(null, '', '#full-pack');
  });
  // Widgets inside the pack measure themselves on resize: tell them when it opens.
  pack.addEventListener('toggle', function () {
    if (pack.open) { try { window.dispatchEvent(new Event('resize')); } catch (err) { /* old browsers */ } }
  });
  window.addEventListener('hashchange', function () { fromHash(true); });
  window.addEventListener('beforeprint', function () { pack.open = true; });
  fromHash(false);
  window.addEventListener('load', function () { fromHash(false); });
})();
