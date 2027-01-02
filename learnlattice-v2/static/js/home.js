/* Homepage shell (layouts/index.html): hero intro and parallax, scroll reveal for every home section (.hc-reveal),
   and ?season=<id> to preview another season's card (data/seasons.yaml). Small and dependency-free. Motion only
   when prefers-reduced-motion is not set; the page reads fine with no JS at all. */
(function () {
  var root = document.querySelector('.hc');
  if (!root) return;
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.add('hc-js');

  /* hero intro, with the Web Animations API (no CSS for it in the critical file): the lattice's lines draw, its
     nodes pop, the objects land, the notes write themselves in, the highlighter swipes and the season card is taped
     on. Only from the top of the page, with motion allowed; "backwards" fill, so each part ends in its CSS state. */
  var hero = root.querySelector('.hc-hero');
  if (hero && !calm && hero.animate && window.scrollY < 200) {
    var play = function (sel, frames, opt, each) {
      hero.querySelectorAll(sel).forEach(function (el, i) {
        var o = { duration: opt.d, delay: opt.at + (opt.step || 0) * i, easing: opt.e || 'ease', fill: 'backwards' };
        if (each) each(el);
        el.animate(frames, o);
      });
    };
    var spring = 'cubic-bezier(.3,1.5,.5,1)';
    var mid = function (el) { el.style.transformBox = 'fill-box'; el.style.transformOrigin = 'center'; };
    play('.hc-edges path', [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { d: 900, at: 0, step: 130, e: 'cubic-bezier(.6,0,.3,1)' });
    play('.hc-nodes circle', [{ transform: 'scale(0)' }, { transform: 'scale(1)' }], { d: 500, at: 500, step: 40, e: spring }, mid);
    play('.hc-tail', [{ transform: 'scale(0)' }, { transform: 'scale(1)' }], { d: 500, at: 1300, e: spring }, mid);
    play('.hc-ghost, .hc-links', [{ opacity: 0 }, { opacity: 1 }], { d: 1000, at: 1600 });
    play('.hc-obj-i > svg', [{ opacity: 0, transform: 'translateY(26px) scale(.7) rotate(-6deg)' }, { opacity: 1, transform: 'none' }], { d: 800, at: 750, step: 140, e: spring });
    play('.hc-note', [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { d: 900, at: 2000, step: 350, e: 'steps(18)' });
    play('.hc-hl > .orn', [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { d: 700, at: 1000 });
    play('.hc-season', [{ opacity: 0, transform: 'rotate(-6deg) translateY(-14px) scale(.96)' }, { opacity: 1, transform: 'rotate(-1.3deg)' }], { d: 700, at: 1600, e: spring });
  }

  /* scroll reveal: sections add .hc-reveal; is-in is set once, as each comes into view */
  var rev = root.querySelectorAll('.hc-reveal');
  if ('IntersectionObserver' in window && !calm) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
    rev.forEach(function (el) { io.observe(el); });
  } else rev.forEach(function (el) { el.classList.add('is-in'); });

  /* hero parallax: pointer and scroll move the layers at different depths (paused once the hero is off screen) */
  var stage = root.querySelector('.hc-stage');
  if (stage && !calm) {
    var tx = 0, ty = 0, cx = 0, cy = 0, sy = 0, raf = 0, near = true;
    var tick = function () {
      cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
      stage.style.setProperty('--mx', cx.toFixed(3));
      stage.style.setProperty('--my', cy.toFixed(3));
      stage.style.setProperty('--sy', sy.toFixed(3));
      raf = (Math.abs(tx - cx) > 0.002 || Math.abs(ty - cy) > 0.002) ? requestAnimationFrame(tick) : 0;
    };
    var kick = function () { if (near && !raf) raf = requestAnimationFrame(tick); };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { near = es[0].isIntersecting; }).observe(stage);
    }
    if (window.matchMedia('(pointer: fine)').matches) {
      window.addEventListener('pointermove', function (e) {
        tx = (e.clientX / window.innerWidth - 0.5) * 2; ty = (e.clientY / window.innerHeight - 0.5) * 2; kick();
      }, { passive: true });
    }
    window.addEventListener('scroll', function () {
      if (!near) return;
      sy = Math.min(1, window.scrollY / Math.max(1, stage.offsetHeight)); kick();
    }, { passive: true });
  }

  /* Pause animations: the hero and the map loop their motion (bobbing objects, flowing lines, ants, the boat).
     One state for both buttons, remembered across visits; under reduced motion nothing loops and the buttons stay hidden. */
  var mbtn = root.querySelectorAll('[data-hc-motion]');
  if (mbtn.length && !calm) {
    var still = false;
    try { still = localStorage.getItem('ll-motion') === 'paused'; } catch (e) {}
    var setStill = function (on, save) {
      still = on; root.classList.toggle('hc-still', on);
      mbtn.forEach(function (b) { b.querySelector('.hc-motion-t').textContent = on ? 'Play animations' : 'Pause animations'; });
      if (save) try { localStorage.setItem('ll-motion', on ? 'paused' : 'on'); } catch (e) {}
    };
    mbtn.forEach(function (b) { b.hidden = false; b.addEventListener('click', function () { setStill(!still, true); }); });
    setStill(still, false);
  }

  /* ?season=<id>: preview another season's card (the build month picks the real one) */
  var want = (location.search.match(/[?&]season=([a-z]+)/) || [])[1];
  var card = root.querySelector('.hc-season');
  var tpl = want && root.querySelector('template[data-season="' + want + '"]');
  if (card && tpl) {
    var d = tpl.dataset, art = card.querySelector('.hc-season-art');
    art.innerHTML = ''; art.appendChild(tpl.content.cloneNode(true));
    card.className = card.className.replace(/hc-tone-\w+/, 'hc-tone-' + d.tone);
    card.dataset.season = want; card.href = d.url;
    card.querySelector('.hc-season-k').textContent = d.label;
    card.querySelector('.hc-season-note').textContent = d.note;
    card.querySelector('.hc-season-go').firstChild.textContent = d.go + ' ';
    var dl = root.querySelector('.hc-dl-season'); if (dl) dl.textContent = 'The ' + d.label;
  }
  /* a teacher who saved pages before finds the way back beside the picker (keep.js writes this list; it stays in the browser) */
  var sh = root.querySelector('[data-hc-shelf]');
  if (sh) try { var kept = JSON.parse(localStorage.getItem('ll-keep') || '[]').length; if (kept) { sh.textContent = 'My shelf (' + kept + ')'; sh.hidden = false; } } catch (e) {}
})();
