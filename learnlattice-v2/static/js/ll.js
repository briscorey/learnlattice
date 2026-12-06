/* LearnLattice component runtime (Dec 2026)
   - Small components run inline here.
   - Heavier ones (data-ll="pattern" etc.) are lazy-loaded from /js/ll/<name>.js
     only when they scroll near the viewport.
   - Everything respects prefers-reduced-motion and works with keyboard. */
(function () {
  'use strict';
  var RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* Version for lazy-loaded /js/ll/*.js: a content hash of that folder, set by baseof.html (data-ll-v). */
  var V = (document.currentScript && document.currentScript.getAttribute('data-ll-v')) || '20261204c';
  window.LL = window.LL || { reducedMotion: RM, mods: {} };

  /* ── Flip cards (misconceptions) ── */
  document.addEventListener('click', function (e) {
    var f = e.target.closest('.ll-flip');
    if (f) { f.setAttribute('aria-pressed', f.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); }
    var p = e.target.closest('[data-ll-pause]');
    if (p) {
      var g = p.closest('.ll-galaxy'); var on = !g.classList.contains('is-paused');
      g.classList.toggle('is-paused', on); p.setAttribute('aria-pressed', on); p.textContent = on ? 'Play motion' : 'Pause motion';
    }
  });
  if (RM) document.querySelectorAll('.ll-galaxy').forEach(function (g) {
    g.classList.add('is-paused'); var b = g.querySelector('[data-ll-pause]'); if (b) b.remove();
  });

  /* ── Inline components ── */
  var inline = {
    /* Smart diagram: labels on/off toggle + tap a part to reveal its label */
    diagram: function (el) {
      var btn = el.querySelector('[data-ll-labels]'); var svg = el.querySelector('svg');
      if (btn) btn.addEventListener('click', function () {
        var off = !el.classList.contains('ll-labels-off');
        el.classList.toggle('ll-labels-off', off);
        btn.setAttribute('aria-pressed', off); btn.textContent = off ? 'Show labels' : 'Hide labels (test yourself)';
        el.querySelectorAll('[data-part]').forEach(function (p) { p.classList.remove('is-shown'); });
      });
      var out = el.querySelector('[data-ll-part-info]');
      el.querySelectorAll('[data-part]').forEach(function (p) {
        p.setAttribute('tabindex', '0'); p.setAttribute('role', 'button');
        var show = function () {
          p.classList.add('is-shown');
          if (out) out.innerHTML = '<b>' + p.getAttribute('data-part') + ':</b> ' + (p.getAttribute('data-info') || '');
        };
        p.addEventListener('click', show);
        p.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(); } });
      });
    },

    /* Worked example: reveal steps one at a time; "try it" mode hides the last steps */
    worked: function (el) {
      var steps = [].slice.call(el.querySelectorAll('.ll-step'));
      var next = el.querySelector('[data-ll-next]'), all = el.querySelector('[data-ll-all]'), mode = el.querySelector('[data-ll-try]');
      var tryN = parseInt(el.getAttribute('data-try') || '1', 10);
      var shown = 1;
      function render() {
        steps.forEach(function (s, i) { s.hidden = i >= shown; });
        if (next) next.disabled = shown >= steps.length;
      }
      if (next) next.addEventListener('click', function () { shown = Math.min(steps.length, shown + 1); render(); steps[shown - 1].focus && steps[shown - 1].setAttribute('tabindex', '-1'); steps[shown - 1].focus(); });
      if (all) all.addEventListener('click', function () { shown = steps.length; render(); });
      if (mode) mode.addEventListener('click', function () {
        var on = mode.getAttribute('aria-pressed') !== 'true';
        mode.setAttribute('aria-pressed', on);
        steps.forEach(function (s, i) {
          var yours = on && i >= steps.length - tryN;
          s.classList.toggle('is-yours', yours);
          var body = s.querySelector('.ll-step-body'), mask = s.querySelector('.ll-step-mask');
          if (body && mask) { body.hidden = yours; mask.hidden = !yours; }
        });
        shown = steps.length; render();
        mode.textContent = on ? 'Show the worked answer' : 'Hide the last step: I\'ll try it';
      });
      render();
    },

    /* Exemplar viewer: switch between achievement bands; hover a highlight to light its note */
    exemplar: function (el) {
      var btns = [].slice.call(el.querySelectorAll('[data-level-btn]'));
      var works = [].slice.call(el.querySelectorAll('[data-level]'));
      function pick(l) {
        btns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-level-btn') === l); });
        works.forEach(function (w) { w.hidden = w.getAttribute('data-level') !== l; });
      }
      btns.forEach(function (b) { b.addEventListener('click', function () { pick(b.getAttribute('data-level-btn')); }); });
      el.addEventListener('mouseover', link); el.addEventListener('focusin', link);
      function link(e) {
        var m = e.target.closest('[data-note]'); if (!m) return;
        var wrap = m.closest('[data-level]');
        wrap.querySelectorAll('.ll-ex-notes li').forEach(function (li) { li.classList.toggle('is-active', li.getAttribute('data-n') === m.getAttribute('data-note')); });
      }
      if (btns[0]) pick(btns[btns.length - 1].getAttribute('data-level-btn'));
    },

    /* Command meter: pick a command term; gauge shows the depth it demands */
    meter: function (el) {
      var data = JSON.parse(el.querySelector('script[type="application/json"]').textContent);
      var btns = [].slice.call(el.querySelectorAll('.ll-meter-step'));
      var needle = el.querySelector('[data-needle]'), def = el.querySelector('[data-def]');
      var mathOn = true;
      var sw = el.querySelector('[data-subject]');
      function pick(i) {
        btns.forEach(function (b, j) { b.setAttribute('aria-pressed', i === j); });
        var t = data[i], max = data.length - 1;
        var ang = -90 + (i / max) * 180;
        if (needle) needle.setAttribute('transform', 'rotate(' + ang + ' 70 70)');
        def.innerHTML = '<strong>' + t.term + '</strong>' + t.definition +
          '<br><small>' + (t.tier || '') + '-order · e.g. “' + (mathOn ? t.math_example : t.science_example) + '”</small>';
        el._i = i;
      }
      btns.forEach(function (b, i) { b.addEventListener('click', function () { pick(i); }); });
      if (sw) sw.addEventListener('change', function () { mathOn = sw.value === 'math'; pick(el._i || 0); });
      pick(Math.floor(btns.length / 2));
    },

    /* Live embed facade: Desmos / GeoGebra / Polypad load only on click */
    embed: function (el) {
      var b = el.querySelector('[data-ll-load]');
      if (b) b.addEventListener('click', function () {
        var f = document.createElement('iframe');
        f.src = el.getAttribute('data-src'); f.title = el.getAttribute('data-title') || 'Interactive';
        f.loading = 'lazy'; f.allow = 'fullscreen'; f.setAttribute('allowfullscreen', '');
        var face = el.querySelector('.ll-embed-face'); face.replaceWith(f); f.focus();
      });
    },

    /* Scroll story: step cards drive the sticky picture */
    story: function (el) {
      var steps = [].slice.call(el.querySelectorAll('.ll-story-step'));
      var frames = [].slice.call(el.querySelectorAll('.ll-story-frame'));
      function set(i) {
        steps.forEach(function (s, j) { s.classList.toggle('is-active', i === j); });
        frames.forEach(function (f, j) { f.classList.toggle('is-active', i === j); });
      }
      set(0);
      if (!('IntersectionObserver' in window)) return;
      var io = new IntersectionObserver(function (en) {
        en.forEach(function (e) { if (e.isIntersecting) set(steps.indexOf(e.target)); });
      }, { rootMargin: '-45% 0px -45% 0px' });
      steps.forEach(function (s) { io.observe(s); });
    },

    /* Home path chooser (teacher / student) */
    path: function (el) {
      var tabs = [].slice.call(el.querySelectorAll('[role="tab"]'));
      function sel(t) {
        tabs.forEach(function (x) {
          var on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1;
          document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
        });
        try { localStorage.setItem('ll-path', t.id); } catch (e) {}
      }
      tabs.forEach(function (t, i) {
        t.addEventListener('click', function () { sel(t); });
        t.addEventListener('keydown', function (e) {
          if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { var n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length]; sel(n); n.focus(); }
        });
      });
      try { var saved = localStorage.getItem('ll-path'); if (saved && document.getElementById(saved)) sel(document.getElementById(saved)); } catch (e) {}
    },

    /* Thinking Task of the Week: show this ISO week's task from the archive */
    weekly: function (el) {
      var items = [].slice.call(el.querySelectorAll('[data-task]'));
      if (!items.length) return;
      var d = new Date(), t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
      var day = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - day);
      var y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
      var wk = Math.ceil(((t - y0) / 86400000 + 1) / 7);
      var i = (wk + t.getUTCFullYear()) % items.length;
      var slot = el.querySelector('[data-this-week]');
      if (slot) { var it = items[i]; var q = function (s) { var n = it.querySelector(s); return n ? n.textContent : ''; };
        slot.innerHTML = '<h3 style="font-size:1.7rem;margin:.2rem 0 .6rem">' + q('.ll-card-icon') + ' ' + q('strong') + '</h3><p style="font-size:1.25rem;line-height:1.5;margin:0 0 .6rem">' + q('small') + '</p><a class="ll-btn" href="' + it.getAttribute('href') + '">Explore the idea →</a> <span class="ll-crit" style="margin-left:.4rem">' + q('.ll-card-meta span') + '</span>';
        slot.setAttribute('data-week', wk); }
      var lbl = el.querySelector('[data-week-label]'); if (lbl) lbl.textContent = 'Week ' + wk + ', ' + t.getUTCFullYear();
      items[i].classList.add('is-current');
    }
  };

  /* ── Lazy modules ── */
  var lazy = { pattern: 1, varlab: 1, graph: 1, particles: 1, process: 1, converter: 1, library: 1, answers: 1, pipeline: 1, storygraph: 1, datadrop: 1, lens: 1, barmodel: 1, numberline: 1, energy: 1, forces: 1, scaling: 1, geometry: 1, zoom: 1, sky: 1, algebra: 1, chance: 1, foodweb: 1, growth: 1, earth: 1, circuit: 1, puzzlemap: 1, josephus: 1, lockers: 1, squares: 1, bridges: 1, root2: 1, density: 1, waves: 1, rays: 1, inherit: 1, bloodflow: 1, lightyear: 1, similar: 1, circle: 1, transform: 1, righttri: 1, estimate: 1, golden: 1 };

  /* the pen (Rough.js) loads once, alongside the first animation; if it fails, drawings stay crisp */
  var penP = null;
  function penLoad() {
    if (window.rough || LL.reducedData) return Promise.resolve();
    return penP || (penP = new Promise(function (res) { var s = document.createElement('script'); s.src = '/js/ll/rough.js?v=' + V; s.onload = res; s.onerror = res; document.head.appendChild(s); }));
  }

  function boot(el) {
    if (el._llBooted) return; el._llBooted = true;
    var t = el.getAttribute('data-ll');
    try {
      if (inline[t]) return inline[t](el);
      if (lazy[t]) {
        var load = Promise.all([LL.mods[t] ? Promise.resolve() : new Promise(function (res, rej) {
          var s = document.createElement('script'); s.src = '/js/ll/' + t + '.js?v=' + V; s.onload = res; s.onerror = rej; document.head.appendChild(s);
        }), penLoad()]);
        load.then(function () { if (LL.mods[t]) LL.mods[t](el); }).catch(function () { el.classList.add('ll-failed'); });
      }
    } catch (err) { if (window.console) console.warn('[LL]', t, err); }
  }

  function start() {
    var els = [].slice.call(document.querySelectorAll('[data-ll]'));
    if (!els.length) return;
    if (!('IntersectionObserver' in window)) { els.forEach(boot); return; }
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); boot(e.target); } });
    }, { rootMargin: '300px 0px' });
    els.forEach(function (el) {
      var t = el.getAttribute('data-ll');
      if (t === 'path' || t === 'story' || t === 'weekly') boot(el); else io.observe(el);
    });
  }
  /* static ink drawings draw themselves on when they scroll into view, not on page load */
  function inkOn() {
    var ills = [].slice.call(document.querySelectorAll('.ink-illo'));
    if (!ills.length || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (en) { en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-inview'); io.unobserve(e.target); } }); }, { threshold: .25 });
    ills.forEach(function (s) { var r = s.getBoundingClientRect(); s.classList.add('ink-wait'); if (r.top < innerHeight * .9 && r.bottom > 0) s.classList.add('is-inview'); else io.observe(s); });
  }
  function startAll() { start(); inkOn(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startAll); else startAll();

  /* Shared helpers for modules */
  /* Pen style (Dec 2026): every stroked line, curve and outline in the animations is redrawn by Rough.js as
     two slightly wandering ink strokes, so the drawings look made with a pen, not a ruler. The fill stays
     clean underneath, like a colour wash under an ink line. Opt out with data-ink="off" on a container or
     data-crisp on a shape; hairlines thinner than 1.2 (grids, ticks) stay crisp on purpose. */
  var NS = 'http://www.w3.org/2000/svg', PEN = { line: 1, polyline: 1, polygon: 1, path: 1, rect: 1, circle: 1, ellipse: 1 }, penGen = null;
  var COPY = ['stroke', 'stroke-dasharray', 'stroke-dashoffset', 'stroke-linecap', 'stroke-linejoin', 'opacity', 'stroke-opacity', 'transform', 'style'];
  function num(v) { return parseFloat(v) || 0; }
  function pts(s) { return String(s).trim().split(/[\s,]+/).map(Number); }
  function inkify(n, tag, a, parent) {
    var stroke = a.stroke; if (!stroke || stroke === 'none' || stroke === 'transparent') return;
    var sw = a['stroke-width'] == null ? 1 : num(a['stroke-width']); if (sw < 1.2 || a['data-crisp'] != null) return;
    var host = parent.closest && parent.closest('[data-ink], [data-ll]'); if (!host || host.getAttribute('data-ink') === 'off') return;
    penGen = penGen || window.rough.generator();
    var o = { roughness: sw > 3 ? .45 : .75, bowing: .7, strokeWidth: Math.max(1, sw * .78), seed: 7, preserveVertices: true, disableMultiStroke: sw > 4.5 }, dr = null;
    try {
      if (tag === 'line') dr = penGen.line(num(a.x1), num(a.y1), num(a.x2), num(a.y2), o);
      else if (tag === 'circle') dr = penGen.ellipse(num(a.cx), num(a.cy), 2 * num(a.r), 2 * num(a.r), o);
      else if (tag === 'ellipse') dr = penGen.ellipse(num(a.cx), num(a.cy), 2 * num(a.rx), 2 * num(a.ry), o);
      else if (tag === 'rect') { var x = num(a.x), y = num(a.y), w = num(a.width), h = num(a.height), r = Math.min(num(a.rx), w / 2, h / 2);
        if (w <= 0 || h <= 0) return;
        dr = r > 1.5 ? penGen.path('M' + (x + r) + ' ' + y + 'H' + (x + w - r) + 'A' + r + ' ' + r + ' 0 0 1 ' + (x + w) + ' ' + (y + r) + 'V' + (y + h - r) + 'A' + r + ' ' + r + ' 0 0 1 ' + (x + w - r) + ' ' + (y + h) + 'H' + (x + r) + 'A' + r + ' ' + r + ' 0 0 1 ' + x + ' ' + (y + h - r) + 'V' + (y + r) + 'A' + r + ' ' + r + ' 0 0 1 ' + (x + r) + ' ' + y + 'Z', o) : penGen.rectangle(x, y, w, h, o); }
      else if (tag === 'polyline' || tag === 'polygon') { var p = pts(a.points); if (p.length < 4) return; var d = 'M' + p[0] + ' ' + p[1]; for (var i = 2; i + 1 < p.length; i += 2) d += 'L' + p[i] + ' ' + p[i + 1]; dr = penGen.path(d + (tag === 'polygon' ? 'Z' : ''), o); }
      else if (tag === 'path' && a.d) dr = penGen.path(String(a.d), o);
    } catch (e) { return; }
    if (!dr) return;
    var g = document.createElementNS(NS, 'g');
    COPY.forEach(function (k) { if (a[k] != null) g.setAttribute(k, a[k]); });
    g.setAttribute('fill', 'none'); g.setAttribute('stroke-width', o.strokeWidth); g.setAttribute('class', 'll-ink');
    penGen.toPaths(dr).forEach(function (q) { var e = document.createElementNS(NS, 'path'); e.setAttribute('d', q.d); g.appendChild(e); });
    n.setAttribute('stroke', 'none');
    parent.insertBefore(g, n.nextSibling);
  }
  LL.svg = function (tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) { parent.appendChild(n); if (PEN[tag] && window.rough && LL.pen !== false) inkify(n, tag, attrs || {}, parent); }
    return n;
  };
  LL.css = function (el, name, fb) { var v = getComputedStyle(el).getPropertyValue(name).trim(); return v || fb; };
  LL.fit = function (pts) { /* least squares y = m x + c */
    var n = pts.length, sx = 0, sy = 0, sxy = 0, sxx = 0;
    pts.forEach(function (p) { sx += p[0]; sy += p[1]; sxy += p[0] * p[1]; sxx += p[0] * p[0]; });
    var m = (n * sxy - sx * sy) / (n * sxx - sx * sx || 1), c = (sy - m * sx) / n;
    var ss = 0; pts.forEach(function (p) { var r = p[1] - (m * p[0] + c); ss += r * r; });
    var sd = Math.sqrt(ss / Math.max(1, n - 2));
    var my = sy / n, st = 0; pts.forEach(function (p) { st += (p[1] - my) * (p[1] - my); });
    return { m: m, c: c, sd: sd, r2: st ? 1 - ss / st : 1 };
  };
  /* Draw an axis chart into an <svg> (used by graph, varlab, pattern) */
  LL.plot = function (svg, opt) {
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var W = opt.w || 520, H = opt.h || 320, L = 58, R = 16, T = 18, B = 48;
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    var pts = opt.points || [];
    var xs = pts.map(function (p) { return p[0]; }), ys = pts.map(function (p) { return p[1]; });
    var x0 = opt.xmin != null ? opt.xmin : Math.min(0, Math.min.apply(null, xs.concat([0])));
    var x1 = opt.xmax != null ? opt.xmax : Math.max.apply(null, xs.concat([1])) * 1.08;
    var y0 = opt.ymin != null ? opt.ymin : Math.min(0, Math.min.apply(null, ys.concat([0])));
    var y1 = opt.ymax != null ? opt.ymax : Math.max.apply(null, ys.concat([1])) * 1.12;
    var X = function (v) { return L + (v - x0) / (x1 - x0 || 1) * (W - L - R); };
    var Y = function (v) { return H - B - (v - y0) / (y1 - y0 || 1) * (H - T - B); };
    var col = opt.color || '#1F6FB2', ink = opt.ink || 'currentColor';
    var g = LL.svg('g', { 'font-size': '12', fill: ink }, svg);
    var nice = function (a, b) { var s = Math.pow(10, Math.floor(Math.log10((b - a) / 5 || 1))); var m = (b - a) / 5 / s; return (m > 5 ? 10 : m > 2 ? 5 : m > 1 ? 2 : 1) * s; };
    var sx = nice(x0, x1), sy = nice(y0, y1);
    for (var v = Math.ceil(y0 / sy) * sy; v <= y1 + 1e-9; v += sy) {
      LL.svg('line', { x1: L, x2: W - R, y1: Y(v), y2: Y(v), stroke: 'currentColor', 'stroke-opacity': .12 }, g);
      var t = LL.svg('text', { x: L - 8, y: Y(v) + 4, 'text-anchor': 'end', 'fill-opacity': .7 }, g); t.textContent = +v.toFixed(6);
    }
    for (var u = Math.ceil(x0 / sx) * sx; u <= x1 + 1e-9; u += sx) {
      var tx = LL.svg('text', { x: X(u), y: H - B + 18, 'text-anchor': 'middle', 'fill-opacity': .7 }, g); tx.textContent = +u.toFixed(6);
    }
    LL.svg('line', { x1: L, x2: W - R, y1: Y(y0), y2: Y(y0), stroke: 'currentColor', 'stroke-opacity': .55 }, g);
    LL.svg('line', { x1: L, x2: L, y1: T, y2: H - B, stroke: 'currentColor', 'stroke-opacity': .55 }, g);
    var xl = LL.svg('text', { x: (L + W - R) / 2, y: H - 8, 'text-anchor': 'middle', 'font-weight': 700 }, g); xl.textContent = opt.xlabel || 'x';
    var yl = LL.svg('text', { x: 14, y: (T + H - B) / 2, 'text-anchor': 'middle', 'font-weight': 700, transform: 'rotate(-90 14 ' + (T + H - B) / 2 + ')' }, g); yl.textContent = opt.ylabel || 'y';
    if (opt.fit && pts.length > 1) {
      var f = opt.fit;
      LL.svg('line', { x1: X(x0), y1: Y(f.m * x0 + f.c), x2: X(x1), y2: Y(f.m * x1 + f.c), stroke: col, 'stroke-width': 2.5, 'stroke-dasharray': '6 6', 'stroke-opacity': .85 }, svg);
    }
    if (opt.line) {
      var d = pts.map(function (p, i) { return (i ? 'L' : 'M') + X(p[0]) + ' ' + Y(p[1]); }).join('');
      LL.svg('path', { d: d, fill: 'none', stroke: col, 'stroke-width': 2.5 }, svg);
    }
    pts.forEach(function (p, i) {
      var bad = opt.anomalies && opt.anomalies.indexOf(i) > -1, cur = opt.current === i;
      var c = LL.svg('circle', { cx: X(p[0]), cy: Y(p[1]), r: cur ? 8 : 6, fill: bad ? (opt.bad || '#C0186A') : col, stroke: cur ? 'currentColor' : 'none', 'stroke-width': 2 }, svg);
      var tt = LL.svg('title', {}, c); tt.textContent = (opt.xlabel || 'x') + ' = ' + p[0] + ', ' + (opt.ylabel || 'y') + ' = ' + p[1] + (bad ? ' (possible anomaly)' : '');
      if (bad) { var ring = LL.svg('circle', { cx: X(p[0]), cy: Y(p[1]), r: 12, fill: 'none', stroke: opt.bad || '#C0186A', 'stroke-width': 2, 'stroke-dasharray': '3 3' }, svg); }
    });
    return { X: X, Y: Y };
  };
})();

/* ── Shared parts for the animation set (Wave 1, Dec 2026) ──
   LL.player: student-paced steps (Back / Next / Play), keyboard arrows, live caption.
   LL.predict: a prediction students commit to before the reveal step. */
(function () {
  'use strict';
  var LL = window.LL;
  LL.player = function (el, opt) {
    var bar = el.querySelector('[data-player]');
    var n = opt.steps.length, i = -1, timer = null;
    bar.innerHTML = '<button type="button" class="ll-btn" data-back>Back</button>' +
      '<button type="button" class="ll-btn ll-btn--solid" data-next>Next</button>' +
      '<button type="button" class="ll-btn" data-play aria-pressed="false">Play</button>' +
      '<span class="ll-dots" aria-hidden="true">' + new Array(n + 1).join('<i></i>') + '</span>' +
      '<span class="ll-stepno" aria-hidden="true"></span>';
    var back = bar.querySelector('[data-back]'), next = bar.querySelector('[data-next]'), play = bar.querySelector('[data-play]');
    var dots = bar.querySelectorAll('.ll-dots i'), no = bar.querySelector('.ll-stepno');
    var cap = el.querySelector('[data-caption]');
    function gate(k) { return opt.gate && opt.gate(k); }
    function go(k) {
      k = Math.max(0, Math.min(n - 1, k));
      var g = gate(k);
      if (g) { if (cap) cap.textContent = g; stop(); return false; }
      i = k; opt.show(i, opt.steps[i]);
      if (cap) cap.innerHTML = '<b>Step ' + (i + 1) + ' of ' + n + ':</b> ' + opt.steps[i];
      no.textContent = (i + 1) + ' / ' + n;
      back.disabled = i === 0; next.disabled = i === n - 1;
      dots.forEach(function (d, j) { d.className = j < i ? 'is-done' : j === i ? 'is-now' : ''; });
      if (i === n - 1) stop();
      return true;
    }
    function stop() { clearInterval(timer); timer = null; play.setAttribute('aria-pressed', 'false'); play.textContent = 'Play'; }
    back.addEventListener('click', function () { stop(); go(i - 1); });
    next.addEventListener('click', function () { stop(); go(i + 1); });
    play.addEventListener('click', function () {
      if (timer) return stop();
      if (i === n - 1) go(0);
      play.setAttribute('aria-pressed', 'true'); play.textContent = 'Pause';
      timer = setInterval(function () { if (!go(i + 1) || i === n - 1) stop(); }, opt.delay || (LL.reducedMotion ? 4200 : 3200));
    });
    el.addEventListener('keydown', function (e) {
      if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      if (e.key === 'ArrowRight') { stop(); go(i + 1); } else if (e.key === 'ArrowLeft') { stop(); go(i - 1); }
    });
    go(0);
    return { go: go, get i() { return i; }, stop: stop };
  };
  LL.predict = function (el, onChoose) {
    var box = el.querySelector('[data-predict]'); if (!box) return { get choice() { return null; } };
    var state = { choice: null };
    box.querySelectorAll('[data-choice]').forEach(function (b) {
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', function () {
        if (state.choice !== null) return;
        state.choice = b.getAttribute('data-choice');
        b.setAttribute('aria-pressed', 'true');
        box.querySelectorAll('[data-choice]').forEach(function (o) { if (o !== b) o.disabled = true; });
        box.classList.add('is-locked'); el.classList.add('has-predicted');
        var note = box.querySelector('[data-predict-note]'); if (note) note.textContent = 'Locked in. Now step through and see.';
        if (onChoose) onChoose(state.choice);
      });
    });
    var skip = box.querySelector('[data-skip]');
    if (skip) skip.addEventListener('click', function () { state.choice = 'skip'; box.classList.add('is-locked'); el.classList.add('has-predicted'); skip.hidden = true; if (onChoose) onChoose('skip'); });
    return state;
  };
  /* tiny helpers: clear an svg group, make text, pick a CSS variable colour */
  LL.clear = function (n) { while (n.firstChild) n.removeChild(n.firstChild); return n; };
  /* tween: calls fn(t) with t from 0 to 1 over dur ms (straight to 1 with reduced motion); returns a cancel function */
  LL.tween = function (dur, fn, done) {
    var raf, t0 = null, stop = false;
    if (LL.reducedMotion || !dur) { fn(1); if (done) done(); return function () {}; }
    function f(ts) { if (stop) return; t0 = t0 || ts; var t = Math.min(1, (ts - t0) / dur); fn(t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2); if (t < 1) raf = requestAnimationFrame(f); else if (done) done(); }
    raf = requestAnimationFrame(f);
    return function () { stop = true; cancelAnimationFrame(raf); };
  };
  LL.ink = function (svg) { return LL.svg('g', { fill: 'none', stroke: 'currentColor', 'stroke-width': 2.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg); };
  /* hand lettering: big bold labels (the ones that carry the message) use the handwriting font, a little larger
     because handwriting runs small; small labels stay in Atkinson Hyperlegible for easy reading */
  LL.text = function (parent, x, y, s, attrs) {
    attrs = Object.assign({ x: x, y: y }, attrs || {});
    var fs = +attrs['font-size'] || 0;
    if (LL.pen !== false && fs >= 15 && String(attrs['font-weight']) === '700' && !attrs['font-family'] && !attrs.style) {
      attrs.style = "font-family: var(--hand, 'Caveat'), cursive; font-size: " + Math.round(fs * 1.32) + 'px; font-weight: 700';
    }
    var t = LL.svg('text', attrs, parent); t.textContent = s; return t;
  };
})();
