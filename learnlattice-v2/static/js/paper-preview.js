/* Look through a printable paper, page by page (layouts/partials/paper-preview.html). */
(function () {
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  [].forEach.call(document.querySelectorAll('[data-pp]'), function (stage) {
    var box = stage.closest('.pv'), img = box.querySelector('[data-pp-img]'), out = box.querySelector('[data-pp-n]'), base = stage.getAttribute('data-pp'), n = +stage.getAttribute('data-pages'), at = 1, timer = 0;
    function show(p, turn) {
      at = (p - 1 + n) % n + 1;
      img.classList.remove('is-turn');
      img.src = base + at + '.webp';
      img.alt = 'Page ' + at + ' of the student paper';
      out.textContent = 'Page ' + at + ' of ' + n;
      if (turn && !still) { void img.offsetWidth; img.classList.add('is-turn'); }
      new Image().src = base + (at % n + 1) + '.webp';
    }
    function stop() { clearInterval(timer); timer = 0; }
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      if (b.hasAttribute('data-pp-go')) { stop(); show(at + (+b.getAttribute('data-pp-go')), true); }
      else if (b.hasAttribute('data-pp-flip')) {
        if (timer) return stop();
        var left = n;
        show(at + 1, true);
        timer = setInterval(function () { if (--left < 1) return stop(); show(at + 1, true); }, 1100);
      }
    });
    box.classList.add('is-live');
  });
})();
