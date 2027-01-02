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
    /* the page large: tap the picture or "Enlarge". A real dialog, so Escape closes it and the page behind is quiet */
    var dlg, big, num, view;
    function paint() { big.src = base + at + '.webp'; big.alt = 'Page ' + at + ' of the student paper, large'; num.textContent = 'Page ' + at + ' of ' + n; view.scrollTop = 0; view.scrollLeft = 0; }
    function open() {
      stop();
      if (!dlg) {
        dlg = document.createElement('dialog'); dlg.className = 'pp-d'; dlg.setAttribute('aria-label', 'The student paper, large');
        dlg.innerHTML = '<div class="pp-db"><button type="button" data-d="-1" aria-label="Page before">\u2190</button><output></output><button type="button" data-d="1" aria-label="Next page">\u2192</button><button type="button" data-d="x">Close</button></div><div class="pp-dv" tabindex="0" role="region" aria-label="The page, scroll to read"><img width="620" height="877"></div>';
        box.appendChild(dlg); big = dlg.querySelector('img'); num = dlg.querySelector('output'); view = dlg.querySelector('.pp-dv');
        dlg.addEventListener('click', function (e) {
          e.stopPropagation();
          var b = e.target.closest('button'), d = b && b.getAttribute('data-d');
          if (d === 'x' || e.target === dlg) return dlg.close();
          if (d) { show(at + (+d)); paint(); }
        });
        dlg.addEventListener('keydown', function (e) { if (e.key === 'PageDown' || e.key === 'PageUp') { e.preventDefault(); show(at + (e.key === 'PageDown' ? 1 : -1)); paint(); } });
      }
      paint(); dlg.showModal();
    }
    if (window.HTMLDialogElement) {
      stage.classList.add('is-zoom'); img.addEventListener('click', open);
      var z = document.createElement('button'); z.type = 'button'; z.textContent = 'Enlarge'; z.addEventListener('click', function (e) { e.stopPropagation(); open(); });
      box.querySelector('.pp-bar').appendChild(z);
    }
    box.classList.add('is-live');
  });
})();
