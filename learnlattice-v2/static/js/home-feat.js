/* Homepage feature bands + proof (layouts/partials/home/features.html, proof.html). Small, no dependencies.
   Scroll reveal, lab previews that cycle while in view, a live generator on the real worksheet engine (lazy-loaded
   when its band comes into view), and an EAL word card that flips between languages. Every auto motion is skipped
   under prefers-reduced-motion and pauses off screen or in a hidden tab; every control works by hand; the
   server-rendered page reads fine with no JS at all. */
(function () {
  var d = document, root = d.querySelector('.hf');
  if (!root && !d.querySelector('.hf-proof')) return;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, IO = 'IntersectionObserver' in window;
  d.documentElement.classList.add('hf-js');
  function $(s, el) { return (el || d).querySelector(s); }
  function $$(s, el) { return Array.prototype.slice.call((el || d).querySelectorAll(s)); }
  function press(list, on, attr) { list.forEach(function (b) { b.setAttribute(attr || 'aria-pressed', b === on ? 'true' : 'false'); }); }
  /* run on() while el is on screen and the tab is visible, off() otherwise */
  function whileVisible(el, on, off) {
    var seen = false;
    if (!IO) { on(); return; }
    new IntersectionObserver(function (es) { seen = es[0].isIntersecting; seen ? on() : off(); }, { threshold: 0.25 }).observe(el);
    d.addEventListener('visibilitychange', function () { d.hidden ? off() : seen && on(); });
  }

  /* scroll reveal */
  var rv = $$('.hf-rv, [data-hf-deal]');
  if (IO) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add('is-in'); });

  /* 01 labs: tabs + auto-cycle with pause */
  var cyc = $('[data-hf-cycle]');
  if (cyc) {
    var tabs = $$('[role="tab"]', cyc), shots = $$('.hf-shot', cyc), panel = $('[role="tabpanel"]', cyc), pause = $('.hf-pause', cyc),
        cur = 0, timer = 0, held = false;
    var warm = function (i) { var im = $('img', shots[i % shots.length]); if (im) im.loading = 'eager'; };
    var show = function (i, focus) {
      cur = (i + tabs.length) % tabs.length;
      tabs.forEach(function (t, k) { t.setAttribute('aria-selected', k === cur ? 'true' : 'false'); t.tabIndex = k === cur ? 0 : -1; });
      shots.forEach(function (s, k) {
        s.classList.toggle('is-on', k === cur);
        if (k === cur) { s.removeAttribute('aria-hidden'); s.removeAttribute('tabindex'); } else { s.setAttribute('aria-hidden', 'true'); s.tabIndex = -1; }
      });
      panel.setAttribute('aria-labelledby', tabs[cur].id);
      if (focus) tabs[cur].focus();
      var bar = $('i', tabs[cur]); bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = '';
      warm(cur); warm(cur + 1);
    };
    var stop = function () { clearInterval(timer); timer = 0; cyc.classList.remove('hf-cyc'); };
    var play = function () { if (calm || held || timer) return; cyc.classList.add('hf-cyc'); show(cur); timer = setInterval(function () { show(cur + 1); }, 4500); };
    var hold = function () { held = true; stop(); if (pause) { pause.setAttribute('aria-pressed', 'true'); pause.textContent = 'Play'; } };
    tabs.forEach(function (t, k) {
      t.addEventListener('click', function () { hold(); show(k); });
      t.addEventListener('keydown', function (e) {
        var m = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (e.key === 'Home') m = -cur; if (e.key === 'End') m = tabs.length - 1 - cur;
        if (m !== undefined) { e.preventDefault(); hold(); show(cur + m, true); }
      });
    });
    if (!calm && pause) {
      pause.hidden = false;
      pause.addEventListener('click', function () {
        if (held) { held = false; pause.setAttribute('aria-pressed', 'false'); pause.textContent = 'Pause'; play(); } else hold();
      });
      whileVisible(cyc, play, stop);
    }
  }

  /* 02 generators: the real engine, lazy-loaded; a new question every few seconds while in view */
  var gen = $('[data-hf-gen]');
  if (gen) {
    var list = $('.hf-qs', gen), kinds = $$('.hf-pills button', gen), levels = $$('.hf-lv button', gen),
        title = $('.hf-sheet-t', gen), open = $('.hf-open', gen), kb = kinds[0], level = 'silver',
        bank = {}, gtimer = 0, typing = 0, busy = false, MAX = 5, loaded = {};
    var load = function (src, cb) {
      if (loaded[src] === true) return cb(true);
      (loaded[src] = loaded[src] || []).push(cb);
      if (loaded[src].length > 1) return;
      var s = d.createElement('script'); s.src = src; s.async = true;
      s.onload = s.onerror = function (e) { var q = loaded[src]; loaded[src] = e.type === 'load' || undefined; q.forEach(function (f) { f(e.type === 'load'); }); };
      d.head.appendChild(s);
    };
    var ready = function (cb) { load(gen.dataset.engine, function (ok) { ok ? load(kb.dataset.src, cb) : cb(false); }); };
    /* next question from the engine: a whole fresh sheet (unique questions) at a time, used one by one */
    var next = function () {
      var L = window.LLWS, sk = L && L.skills[kb.dataset.kind], key = kb.dataset.kind + level;
      if (!sk) return null;
      if (!bank[key] || !bank[key].length) bank[key] = L.sheet(sk, { seed: L.newCode(), level: level, n: 12 }).questions.slice();
      var q = bank[key].shift();
      return [q.text, q.answerText];
    };
    var add = function (instant) {
      var qa = next();
      if (!qa || busy) return;
      while (list.children.length >= MAX) list.removeChild(list.firstChild); /* roll up, never wipe the sheet */
      var li = d.createElement('li'), q = d.createElement('span'), a = d.createElement('span');
      q.className = 'hf-q'; a.className = 'hf-a'; li.appendChild(q); li.appendChild(a); list.appendChild(li);
      var fit = function () { while (list.children.length > 1 && list.scrollHeight > list.clientHeight + 1) list.removeChild(list.firstChild); };
      var answer = function () { a.textContent = qa[1]; a.classList.add('is-new'); busy = false; fit(); };
      fit();
      if (instant || calm) { q.textContent = qa[0]; answer(); return; }
      var k = 0; busy = true; q.classList.add('is-typing');
      typing = setInterval(function () {
        q.textContent = qa[0].slice(0, ++k);
        if (k >= qa[0].length) { clearInterval(typing); q.classList.remove('is-typing'); setTimeout(answer, 600); }
      }, qa[0].length > 30 ? 22 : 50);
    };
    var fill = function () {
      clearInterval(typing); busy = false;
      ready(function (ok) { if (!ok) return; list.innerHTML = ''; for (var i = 0; i < 4; i++) add(true); });
    };
    kinds.forEach(function (b) {
      b.addEventListener('click', function () { kb = b; press(kinds, b); title.textContent = b.dataset.title || b.textContent; open.href = b.dataset.url; fill(); });
    });
    levels.forEach(function (b) { b.addEventListener('click', function () { level = b.dataset.level; press(levels, b); fill(); }); });
    $('.hf-new', gen).addEventListener('click', function () { clearInterval(gtimer); gtimer = 0; ready(function (ok) { if (ok) { busy = false; add(false); } }); });
    var started = false;
    whileVisible(gen, function () {
      if (!started) { started = true; fill(); }
      if (!calm && !gtimer) gtimer = setInterval(function () { add(false); }, 3400);
    }, function () { clearInterval(gtimer); gtimer = 0; });
  }

  /* 04 EAL: a word card flipping between languages */
  var fw = $('[data-hf-flip]');
  if (fw) {
    var words = JSON.parse(fw.getAttribute('data-hf-flip')), card = $('.hf-flip', fw), faces = $$('.hf-face', fw), def = $('.hf-def-t', fw),
        lb = $$('.hf-langs button', fw), L = { en: ['English', 'en'], zh: ['简体中文', 'zh-Hans'], ko: ['한국어', 'ko'], ja: ['日本語', 'ja'] },
        order = ['en', 'zh', 'ko', 'ja'], wi = 0, li = 0, side = 0, ft = 0;
    var paint = function (f, l) { $('small', f).textContent = L[l][0]; var w = $('b', f); w.textContent = words[wi][l]; w.setAttribute('lang', L[l][1]); };
    var go = function (l) {
      li = order.indexOf(l); def.textContent = words[wi].def;
      press(lb, lb[li]);
      if (calm) { paint(faces[0], l); return; }
      side = 1 - side; paint(faces[side], l);
      faces[side].removeAttribute('aria-hidden'); faces[1 - side].setAttribute('aria-hidden', 'true');
      card.classList.toggle('is-b', side === 1);
    };
    lb.forEach(function (b) { b.addEventListener('click', function () { clearInterval(ft); ft = -1; go(b.dataset.l); }); });
    if (!calm) whileVisible(fw, function () {
      if (!ft) ft = setInterval(function () { var n = li + 1; if (n >= order.length) { n = 0; wi = (wi + 1) % words.length; } go(order[n]); }, 2400);
    }, function () { if (ft > 0) { clearInterval(ft); ft = 0; } });
  }
})();
