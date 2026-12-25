/* LearnLattice game feel: the start screen, the small celebrations and the question dots every game in static/games/ shares.
   Nothing here decides an answer: it only watches what a game puts on the page. With "reduce motion" nothing flies or bounces.
   Start screen markup: <!--lls-cover game="..."--> filled by tools/standalone.py from data/game_covers.yaml. Styles: game-shell.css. */
(function () {
  var still = matchMedia('(prefers-reduced-motion: reduce)'), main = document.getElementById('main') || document.body, cover = document.getElementById('gcov');
  var TONES = ['yellow', 'pink', 'teal', 'purple', 'green', 'orange', 'blue'];
  var BITS = ['M2 10a8 8 0 1 0 16 0a8 8 0 1 0-16 0z', 'M10 1l2.7 6 6.3.7-4.7 4.3 1.3 6.5L10 15.2l-5.6 3.3 1.3-6.5L1 7.7 7.3 7z', 'M3 4l13-1 1 13-13 1z', 'M10 2l8 15H2z'];

  function bit(x, y, i, tone) {
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    s.setAttribute('viewBox', '0 0 20 20'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('class', 'gf-bit');
    p.setAttribute('d', BITS[i % BITS.length]); p.setAttribute('style', 'fill:var(--wash-' + (tone || TONES[i % TONES.length]) + ')');
    s.appendChild(p); s.style.left = x + 'px'; s.style.top = y + 'px'; document.body.appendChild(s); return s;
  }
  function fly(s, frames, ms, delay, ease) {
    var a = s.animate(frames, { duration: ms, delay: delay || 0, easing: ease || 'cubic-bezier(.2,.7,.4,1)', fill: 'both' });
    a.onfinish = a.oncancel = function () { s.remove(); };
  }
  /* a small burst out of one thing, for a right answer */
  function burst(el, n) {
    if (still.matches || !el || !el.animate) return;
    var r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    for (var i = 0; i < (n || 14); i++) {
      var a = Math.PI * 2 * i / (n || 14) + Math.random() * .4, dx = Math.cos(a) * (r.width / 2 + 34 + Math.random() * 30), dy = Math.sin(a) * (r.height / 2 + 26 + Math.random() * 26), t = Math.random() * 260 - 130;
      fly(bit(cx, cy, i), [{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 1 }, { transform: 'translate(calc(-50% + ' + dx + 'px),calc(-50% + ' + dy + 'px)) rotate(' + t + 'deg) scale(1)', opacity: 1, offset: .65 }, { transform: 'translate(calc(-50% + ' + dx * 1.08 + 'px),calc(-50% + ' + (dy + 26) + 'px)) rotate(' + t * 1.3 + 'deg) scale(.6)', opacity: 0 }], 900);
    }
  }
  /* a shower from the top, for a finished stage */
  function shower(n) {
    if (still.matches || !document.body.animate || document.querySelectorAll('.gf-bit').length > 40) return;
    for (var i = 0; i < (n || 34); i++) {
      var h = innerHeight + 60, sway = Math.random() * 120 - 60, t = Math.random() * 720 - 360;
      fly(bit(Math.random() * innerWidth, -30, i), [{ transform: 'translate(0,0) rotate(0)' }, { transform: 'translate(' + sway + 'px,' + h * .5 + 'px) rotate(' + t / 2 + 'deg)' }, { transform: 'translate(' + sway * .3 + 'px,' + h + 'px) rotate(' + t + 'deg)' }], 1900 + Math.random() * 1100, Math.random() * 500, 'cubic-bezier(.3,.2,.7,1)');
    }
  }
  window.LLGame = { burst: burst, shower: shower };

  /* right answer, wrong answer, finished stage: found by the class names the games already use */
  var OK = '.fb-ok,.fbok,.feedback.correct,.quiz-feedback.correct', NO = '.fb-no,.fbno,.feedback.incorrect,.feedback.wrong,.quiz-feedback.wrong',
      END = '.sd,.stage-done,.results,.stage-celebrate,.quiz-complete', HIT = '.correct,.ok,.ok-o,.ok-m,.ok-b,.ok-m2,.correct-pos,.placed', last = null, lastEnd = null;
  function seen(el) { return el && el.offsetParent !== null; }
  function look() {
    var ok = main.querySelector(OK), no = main.querySelector(NO), fb = seen(ok) ? ok : seen(no) ? no : null, end = main.querySelector(END);
    if (fb && fb !== last || fb && fb.textContent !== look.t) {
      if (fb === ok) { var hit = [].filter.call(main.querySelectorAll(HIT), function (e) { return seen(e) && !e.matches(OK) && !e.matches(END); })[0]; burst(hit || fb); }
      else if (!still.matches && fb.closest) { var c = fb.closest('.q-card,.cd') || main.querySelector('.q-card,.cd,.predict,.classify,.chain,.machine'); if (c && c.animate) c.animate([{ transform: 'none' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(-3px)' }, { transform: 'none' }], { duration: 320 }); }
    }
    if (fb && fb !== last) { var nx = main.querySelector('#nx button,.nx,.next-btn'); clearTimeout(look.s); if (nx) look.s = setTimeout(function () { if (nx.isConnected && nx.getBoundingClientRect().bottom > innerHeight) nx.scrollIntoView({ block: 'end', behavior: still.matches ? 'auto' : 'smooth' }); }, 1700); }
    last = fb; look.t = fb ? fb.textContent : '';
    if (seen(end) && end !== lastEnd) { var m = end.textContent.match(/(\d+)\s*\/\s*(\d+)/); if (!m || m[1] / m[2] >= .5) shower(end.matches('.results') ? 46 : 30); stars(end); }
    lastEnd = seen(end) ? end : null; dots(); picture();
  }
  function stars(end) {
    if (still.matches) return;
    [].forEach.call(end.querySelectorAll('.sd-stars .ink-icon'), function (s, i) { if (s.animate) s.animate([{ transform: 'scale(0) rotate(-70deg)', opacity: 0 }, { transform: 'scale(1.35) rotate(8deg)', opacity: 1, offset: .7 }, { transform: 'none' }], { duration: 480, delay: 180 + i * 220, fill: 'backwards', easing: 'ease-out' }); });
  }
  /* "Question 2 of 6" gets a row of dots, so everyone can see how far there is to go */
  function dots() {
    [].forEach.call(main.querySelectorAll('.q-num'), function (q) {
      if (q.querySelector('.gf-dots')) return;
      var m = q.textContent.match(/(\d+)\s+of\s+(\d+)/); if (!m || +m[2] > 12) return;
      var h = ''; for (var i = 1; i <= +m[2]; i++) h += '<i class="' + (i < +m[1] ? 'done' : i === +m[1] ? 'on' : '') + '"></i>';
      q.insertAdjacentHTML('beforeend', '<span class="gf-dots" aria-hidden="true">' + h + '</span>');
    });
  }
  /* the game's own picture comes back, small, on each stage card */
  var art = cover && cover.querySelector('svg.art'); art = art && art.cloneNode(true);
  if (art) art.removeAttribute('class'), art.setAttribute('class', 'art');
  function picture() {
    var c = main.querySelector('.intro'); if (!art || !c || c.querySelector('.gf-pic')) return;
    var d = document.createElement('div'); d.className = 'gf-pic'; d.setAttribute('aria-hidden', 'true'); d.appendChild(art.cloneNode(true)); c.insertBefore(d, c.firstChild);
  }

  new MutationObserver(function () { clearTimeout(look.q); look.q = setTimeout(look, 0); }).observe(main, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style'] });

  /* Play: the start screen goes, and the first question is already waiting */
  if (cover) cover.querySelector('.gcov-play').addEventListener('click', function () {
    document.body.classList.remove('gcov-on'); cover.remove(); window.dispatchEvent(new Event('resize'));
    var go = main.querySelector('.rb,.resume-box') ? null : main.querySelector('.intro .btn-go,.scr .stb,.screen .start-btn'); if (go) go.click();
    document.dispatchEvent(new CustomEvent('ll:play'));
    var f = main.querySelector('.opt,.tf-btn,.cl-opt,.ob,.opt-btn,.btn-go,.stb,.start-btn,input,[tabindex="0"]'); if (f) f.focus({ preventScroll: true });
    scrollTo(0, 0);
  });
  look();
})();
