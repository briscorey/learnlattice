/* LearnLattice virtual lab engine.
 * One engine drives every lab: controls, bench (SVG), particle view (canvas),
 * clock, recorded results table and a live graph.
 *
 * A lab registers a spec:
 *   LLLab.register('slug', {
 *     title, mode: 'timed' | 'steps',
 *     controls: [{id, label, type: 'select'|'range', options:[{v,label}], min, max, step, unit, value}],
 *     maxTime, autoRecordEvery,               // timed labs
 *     actions: [{id, label}],                 // buttons that change the state (steps labs); press: true acts when the button goes down
 *     init(params) -> state,
 *     step(state, dt, params) -> state,        // timed labs: advance by dt seconds
 *     act(state, actionId, params) -> state,   // steps labs
 *     readings(state, params) -> {key: value}, // what the instruments show now (tile_KEY: what the tile shows when it must differ from the table)
 *     columns: [{key, label}],                 // results table, in order
 *     graph: {x: 'key', y: 'key', xLabel, yLabel, series: params => label},
 *     bench(svg, state, params, ctx),          // draw/update the bench
 *     particles: {legend:[{color,label}], init(params, w, h), frame(p, state, params, dt, w, h, g)},
 *     notes: 'model note shown under the lab',
 *     // ---- optional, January 2027 (a lab that leaves them out works as before) ----
 *     drag: (state, params) -> [{id, x, y, label, value, min, max, step, text, toValue(x, y), off}],
 *                              // things to grab on the bench (bench units, 640 x 400); also work with the arrow keys
 *     set(state, id, value, params) -> state,   // a grabbed thing has a new value (already clamped and snapped to step)
 *     controls: [{..., live: true}],            // this control changes the running experiment; it does not reset it
 *     onLive(state, id, params) -> state,       // called after a live control changes
 *     // a handle may also have size (bench units across) and rearm: true (moving it after a finished run sets up the next run)
 *     share: ['dl', 'dr'],     // handles whose place goes into the link of "Copy my setup"
 *     timeUnit: 'Day',         // the clock shows "Day 12" and not "12 s"
 *     graph: {..., live: false},   // no moving line during a run (when x does not change in a run)
 *     big: false,              // no "Bigger picture" button on a phone (when the whole bench must stay in view)
 *     emptyText: 'Pull the tap handle to begin. Readings appear here.',   // for the empty table, when Start is not the first step
 *     vary: true,              // labs about chance: a different run of luck each time the page opens (left out: always the same runs)
 *     say: (state, params, {running, rows}) -> text,   // the words on the bench again as page text, shown under the picture on a phone
 *     columns: [{..., color: '#1F6FB2'}],       // the colour of this tile, to match the bench
 *     graph: {..., yStep: 4},                   // distance between the lines of the y-axis
 *     challenges: [{text, hint, test(rows, state, params) -> bool, done}],  // rows: [{trial, series, vals}], checked after every
 *                              // reading, action and drag; done: one sentence shown when it is solved
 *     graph: {..., fit: 'line' | 'origin'},     // adds a "Best-fit line" button (gradient, and intercept for 'line')
 *     graph: {..., lines: [{key, label, color}]},   // several lines against x, for timed labs (graph.y is then not needed)
 *     sound: true,             // adds a "Sound" button, off at first; ctx.blip(freq, seconds, volume) plays only when it is on
 *     ambient: true   // redraw the bench ~30 fps even when idle; bench gets ctx.clock (wall seconds, 0 if reduced motion)
 *   });
 */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var PALETTE = ['#1F6FB2', '#C2410C', '#15803D', '#7E22CE', '#B91C1C', '#0E7490', '#A16207', '#BE185D'];
  var specs = {};

  function el(tag, attrs, parent, text) {
    var e = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      if (k === 'class') e.className = attrs[k];
      else if (k === 'html') e.innerHTML = attrs[k];
      else e.setAttribute(k, attrs[k]);
    }
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }
  function svg(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    if (attrs) for (var k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function fmt(v, dp) {
    if (typeof v !== 'number' || !isFinite(v)) return v == null ? '' : String(v);
    return v.toFixed(dp == null ? 1 : dp);
  }
  // Deterministic random numbers so a trial repeats exactly.
  function rng(seed) {
    var s = seed >>> 0 || 1;
    return function () { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; };
  }
  function niceStep(range, target) {
    var raw = range / Math.max(1, target), mag = Math.pow(10, Math.floor(Math.log10(raw)));
    var n = raw / mag;
    return (n < 1.5 ? 1 : n < 3 ? 2 : n < 7 ? 5 : 10) * mag;
  }

  // Shared art kit: gradients and filters every bench can use via url(#ll-...).
  function artKit() {
    if (document.getElementById('ll-artkit')) return;
    var k = svg('svg', { id: 'll-artkit', width: 0, height: 0, 'aria-hidden': 'true', style: 'position:absolute;width:0;height:0;overflow:hidden' }, document.body);
    var d = svg('defs', null, k);
    function lin(id, stops, vert) {
      var g = svg('linearGradient', { id: id, x1: 0, y1: 0, x2: vert ? 0 : 1, y2: vert ? 1 : 0 }, d);
      stops.forEach(function (st) { svg('stop', { offset: st[0], 'stop-color': st[1], 'stop-opacity': st[2] == null ? 1 : st[2] }, g); });
    }
    lin('ll-glass', [[0, '#ffffff', 0.55], [0.18, '#ffffff', 0.08], [0.75, '#bcd9ee', 0.10], [1, '#ffffff', 0.35]]);
    lin('ll-water', [[0, '#bfe0f7', 0.75], [1, '#6fb2e6', 0.85]], true);
    lin('ll-bench', [[0, '#e9dcc4'], [0.12, '#d9c7a6'], [1, '#c4ad86']], true);
    lin('ll-metal', [[0, '#eef2f6'], [0.45, '#a9b3be'], [1, '#6f7a86']], true);
    lin('ll-steel', [[0, '#5b6673'], [0.5, '#9aa6b2'], [1, '#4c5562']]);
    lin('ll-cork', [[0, '#b07a44'], [1, '#7a4f26']], true);
    lin('ll-sheen', [[0, '#ffffff', 0.4], [0.22, '#ffffff', 0], [1, '#000000', 0.08]], true);
    lin('ll-wall', [[0, '#f9fbfe'], [1, '#e8f0f8']], true);
    var rg = svg('radialGradient', { id: 'll-bubble', cx: 0.35, cy: 0.35, r: 0.65 }, d);
    svg('stop', { offset: 0, 'stop-color': '#ffffff', 'stop-opacity': 0.95 }, rg);
    svg('stop', { offset: 1, 'stop-color': '#9cc9ec', 'stop-opacity': 0.35 }, rg);
    var f = svg('filter', { id: 'll-shadow', x: '-20%', y: '-20%', width: '140%', height: '150%' }, d);
    svg('feDropShadow', { dx: 0, dy: 3, stdDeviation: 3, 'flood-color': '#0b2540', 'flood-opacity': 0.18 }, f);
    var gl = svg('filter', { id: 'll-glow', x: '-50%', y: '-50%', width: '200%', height: '200%' }, d);
    svg('feGaussianBlur', { stdDeviation: 4, result: 'b' }, gl);
    var m = svg('feMerge', null, gl); svg('feMergeNode', { in: 'b' }, m); svg('feMergeNode', { in: 'SourceGraphic' }, m);
  }
  function splitUnit(label) {
    var m = /^(.*?)\s*\(([^)]+)\)\s*$/.exec(label || '');
    return m ? { name: m[1], unit: m[2] } : { name: label, unit: '' };
  }

  function mount(root) {
    var slug = root.getAttribute('data-lab'), spec = specs[slug];
    if (!spec) { root.textContent = 'Lab not found.'; return; }
    root.classList.add('lab');
    var timed = spec.mode !== 'steps';
    artKit();
    var shared = {};
    try { var qs = new URLSearchParams(location.search).get('lab'); if (qs) shared = JSON.parse(qs) || {}; } catch (e) { shared = {}; }

    /* ---------- layout ---------- */
    // Start and Record come first, above the bench (on narrow screens the CSS puts them straight under it)
    var bar = el('div', { class: 'lab-bar' }, root);
    var top = el('div', { class: 'lab-top' }, root);
    var benchWrap = el('figure', { class: 'lab-bench' }, top);
    var wide = el('div', { class: 'lab-wide' }, benchWrap);   // on a phone the picture can be made twice as large and moved with a finger
    var benchBox = spec.drag ? el('div', { class: 'lab-stage' }, wide) : wide;
    var bench = svg('svg', { viewBox: '0 0 640 400', role: 'img', 'aria-label': spec.title + ': lab bench' }, benchBox);
    var grabs = spec.drag ? el('div', { class: 'lab-grabs' }, benchBox) : null, grabEls = {}, holding = null;
    var ctlIds = (spec.controls || []).map(function (c) { return c.id; });
    var tileCols = spec.tiles ? spec.tiles.map(function (k) { return spec.columns.filter(function (c) { return c.key === k; })[0]; }).filter(Boolean)
      : spec.columns.filter(function (c) { return ctlIds.indexOf(c.key) < 0; }).slice(0, 4);
    var under = el('div', { class: 'lab-under' }, benchWrap), sayBox = spec.say ? el('p', { class: 'lab-say' }, under) : null;
    var bigBtn = el('button', { type: 'button', class: 'lab-btn lab-big', 'aria-pressed': 'false' }, under, 'Bigger picture');
    bigBtn.addEventListener('click', function () {
      var on = wide.classList.toggle('is-big'), b = grabs && grabs.querySelector('.lab-grab:not([hidden]):not(:disabled)');
      bigBtn.textContent = on ? 'Whole picture' : 'Bigger picture'; bigBtn.setAttribute('aria-pressed', String(on));
      if (on) wide.scrollLeft = (b ? parseFloat(b.style.left) / 100 : 0.5) * wide.scrollWidth - wide.clientWidth / 2;
    });
    if (spec.big === false) bigBtn.remove();
    var tilesBox = el('div', { class: 'lab-tiles', 'aria-hidden': 'true' }, benchWrap), tileEls = {};
    tileCols.forEach(function (c, i) {
      var u = splitUnit(c.label), t = el('div', { class: 'lab-tile', style: '--tile:' + (c.color || PALETTE[(i + 1) % PALETTE.length]) }, tilesBox);
      var v = el('span', { class: 'lab-tile-v' }, t); var num = el('b', null, v, '–'); if (u.unit) el('small', null, v, u.unit);
      el('span', { class: 'lab-tile-l' }, t, u.name);
      tileEls[c.key] = { num: num, dp: c.dp };
    });
    var readout = el('figcaption', { class: 'lab-readout lab-sr', 'aria-live': 'polite' }, benchWrap);

    var pWrap = el('figure', { class: 'lab-particles' }, top);
    var pHead = el('div', { class: 'lab-p-head' }, pWrap);
    var pt = el('span', { class: 'lab-p-title' }, pHead); el('i', { class: 'lab-lens-ico', 'aria-hidden': 'true' }, pt); el('span', null, pt, 'Zoom in: ' + ((spec.particles && spec.particles.title) || 'particle view'));
    var pBtn = el('button', { type: 'button', class: 'lab-btn lab-btn-quiet' }, pHead, REDUCED ? 'Play' : 'Pause');
    var DPR = Math.min(2, window.devicePixelRatio || 1), CW = 360, CH = 300;
    var P = spec.particles || {}, pLeg = (P.legend || []).map(function (l) { return l.label; });
    var pAria = P.aria || ((P.title ? P.title.charAt(0).toUpperCase() + P.title.slice(1) + ': zoomed-in model for ' : 'Zoomed-in particle model for ') + spec.title.replace(/[.:?]$/, '') + (pLeg.length ? ', showing ' + (pLeg.length > 1 ? pLeg.slice(0, -1).join(', ') + ' and ' + pLeg[pLeg.length - 1] : pLeg[0]) : ''));
    var pId = 'lab-p-' + slug;
    var canvas = el('canvas', { width: CW * DPR, height: CH * DPR, role: 'img', 'aria-label': pAria, 'aria-describedby': pId }, pWrap);
    var legend = el('ul', { class: 'lab-legend' }, pWrap);
    (spec.particles && spec.particles.legend || []).forEach(function (l) {
      var li = el('li', null, legend); el('i', { style: 'background:' + l.color }, li); el('span', null, li, l.label);
    });
    var pText = el('figcaption', { class: 'lab-p-text', id: pId }, pWrap);

    var ctrl = el('div', { class: 'lab-controls' }, root);
    var params = {};
    var inputs = {};
    var chipSyncs = [];
    function syncChips() { chipSyncs.forEach(function (f) { f(); }); }
    (spec.controls || []).forEach(function (c) {
      var useChips = c.type === 'select' && c.options.length <= 7;
      var box = el(useChips ? 'div' : 'label', { class: 'lab-ctl' + (useChips ? ' lab-ctl-chips' : '') }, ctrl);
      var lab = el('span', { class: 'lab-ctl-label' }, box, c.label);
      var inp, value = c.value;
      if (shared[c.id] != null) {
        if (c.type === 'select') { if (c.options.some(function (o) { return String(o.v) === String(shared[c.id]); })) value = String(shared[c.id]); }
        else if (isFinite(+shared[c.id])) value = Math.max(c.min, Math.min(c.max, +shared[c.id]));
      }
      if (c.type === 'select') {
        inp = el('select', useChips ? { class: 'lab-sr', tabindex: '-1', 'aria-hidden': 'true' } : null, box);
        c.options.forEach(function (o) { var op = el('option', { value: o.v }, inp, o.label); if (String(o.v) === String(value)) op.selected = true; });
        if (useChips) {
          lab.id = 'lc-' + slug + '-' + c.id;
          var chips = el('div', { class: 'lab-chips', role: 'radiogroup', 'aria-labelledby': lab.id }, box);
          var btns = c.options.map(function (o, i) {
            var b = el('button', { type: 'button', role: 'radio', class: 'lab-chip', style: '--chip:' + PALETTE[i % PALETTE.length] }, chips);
            b.addEventListener('click', function () { if (inp.value !== String(o.v)) { inp.value = o.v; inp.dispatchEvent(new Event('change')); } });
            b.addEventListener('keydown', function (e) {
              var d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
              if (!d) return; e.preventDefault();
              var nb = btns[(i + d + btns.length) % btns.length]; nb.click(); nb.focus();
            });
            return b;
          });
          chipSyncs.push(function () {
            btns.forEach(function (b, i) {
              var on = inp.value === String(c.options[i].v);
              b.textContent = inp.options[i].textContent;
              b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1;
            });
          });
        }
      } else {
        var row = el('span', { class: 'lab-range' }, box);
        el('small', { class: 'lab-range-end', 'aria-hidden': 'true' }, row, String(c.min));
        inp = el('input', { type: 'range', min: c.min, max: c.max, step: c.step, value: value, 'aria-label': c.label }, row);
        el('small', { class: 'lab-range-end', 'aria-hidden': 'true' }, row, String(c.max));
        var out = el('output', null, row, value + ' ' + (c.unit || ''));
        var fill = function () { inp.style.setProperty('--fill', ((inp.value - c.min) / (c.max - c.min) * 100) + '%'); };
        inp.addEventListener('input', function () { out.textContent = inp.value + ' ' + (c.unit || ''); fill(); }); fill();
      }
      inputs[c.id] = inp;
      params[c.id] = c.type === 'select' ? String(value) : +value;
      function live() {
        params[c.id] = c.type === 'select' ? inp.value : +inp.value;
        syncChips();
        if (spec.onLive) state = spec.onLive(state, c.id, params) || state;
        draw(); syncActions(); if (REDUCED || !pRunning) drawParticles(0);
      }
      if (c.live && c.type !== 'select') inp.addEventListener('input', live);
      inp.addEventListener('change', function () {
        if (c.live) { live(); quest(); return; }
        params[c.id] = c.type === 'select' ? inp.value : +inp.value;
        if (spec.onParams) spec.onParams(params, inputs);
        syncChips(); reset();
      });
    });

    if (!(spec.controls || []).length) ctrl.style.display = 'none';
    var startBtn, speedBtn, autoBox, clock;
    if (timed) {
      startBtn = el('button', { type: 'button', class: 'lab-btn lab-btn-go', 'data-icon': '▶' }, bar, 'Start');
      speedBtn = el('button', { type: 'button', class: 'lab-btn', 'data-icon': '⏩', title: 'Time in the lab runs faster than real time. Press to change the speed.' }, bar, 'Speed ×1');
      clock = el('span', { class: 'lab-clock', 'aria-live': 'off' }, bar, spec.timeUnit ? spec.timeUnit + ' 0' : '0 s');
    }
    (spec.actions || []).forEach(function (a) {
      var b = el('button', { type: 'button', class: 'lab-btn' + (a.primary ? ' lab-btn-go' : '') }, bar, a.label);
      var go = function () { doAction(a.id); if (a.record) record(false); }, pressed = false;
      // press: true acts the moment the button goes down (reaction times); the click that follows is then ignored
      if (a.press) {
        b.style.touchAction = 'manipulation';
        b.addEventListener('pointerdown', function (e) { if (b.disabled || e.button) return; pressed = true; go(); });
        b.addEventListener('keydown', function (e) { if (e.key !== ' ' && e.key !== 'Enter') return; e.preventDefault(); if (!e.repeat && !b.disabled) go(); });
        b.addEventListener('keyup', function (e) { if (e.key === ' ') e.preventDefault(); });
      }
      b.addEventListener('click', function () { if (pressed) { pressed = false; return; } go(); });
      a._btn = b;
    });
    var recBtn = el('button', { type: 'button', class: 'lab-btn lab-btn-rec', 'data-icon': '✚' }, bar, 'Record reading');
    var recMsg = el('span', { class: 'lab-rec-msg', role: 'status' }, bar);
    if (timed && spec.autoRecordEvery) {
      var al = el('label', { class: 'lab-auto' }, bar);
      autoBox = el('input', { type: 'checkbox' }, al); autoBox.checked = true;
      el('span', null, al, 'Auto-record every ' + spec.autoRecordEvery + ' s');
    }
    var resetBtn = el('button', { type: 'button', class: 'lab-btn lab-btn-quiet', 'data-icon': '↺' }, bar, 'Reset');
    var tools = el('div', { class: 'lab-tools' }, bar);
    var linkBtn = el('button', { type: 'button', class: 'lab-btn lab-btn-quiet', 'data-icon': '🔗', title: 'Copy a link that opens this lab with these settings' }, tools, 'Copy my setup');
    var fsBtn = el('button', { type: 'button', class: 'lab-btn lab-btn-quiet', 'data-icon': '⛶', title: 'Full screen, for projecting to the class' }, tools, 'Full screen');

    var soundOn = false, audio = null;
    function blip(f, d, v) {
      if (!soundOn || !audio) return;
      var o = audio.createOscillator(), a = audio.createGain(), n = audio.currentTime; d = d || 0.05;
      o.frequency.value = f || 880; a.gain.setValueAtTime(v || 0.08, n); a.gain.exponentialRampToValueAtTime(0.0001, n + d);
      o.connect(a); a.connect(audio.destination); o.start(n); o.stop(n + d);
    }
    if (spec.sound && (window.AudioContext || window.webkitAudioContext)) {
      var sndBtn = el('button', { type: 'button', class: 'lab-btn lab-btn-quiet', 'aria-pressed': 'false' }, tools, 'Sound: off');
      sndBtn.addEventListener('click', function () {
        soundOn = !soundOn; sndBtn.textContent = 'Sound: ' + (soundOn ? 'on' : 'off'); sndBtn.setAttribute('aria-pressed', String(soundOn));
        if (soundOn) { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); blip(660, 0.12); }
      });
    }

    /* ---------- lab challenges: three things to make happen, checked from the readings ---------- */
    var QKEY = 'll-labquest-' + slug, solved = {}, qCards = [], qCount, qSay;
    if (spec.challenges) {
      var qBox = el('section', { class: 'lab-quest', 'aria-label': 'Lab challenges' }, root), qh = el('div', { class: 'lab-q-head' }, qBox);
      el('h2', null, qh, 'Lab challenges'); qCount = el('span', { class: 'lab-q-n' }, qh);
      var qList = el('ol', null, qBox); qSay = el('p', { class: 'lab-sr', role: 'status' }, qBox);
      spec.challenges.forEach(function (c, i) {
        var li = el('li', { style: '--k:' + ['#FFD86B', '#A9D3F5', '#F7B2CC'][i % 3] }, qList);
        el('i', { 'aria-hidden': 'true' }, li, String(i + 1));
        var b = el('div', null, li); el('p', null, b, c.text);
        var hint = null;
        if (c.hint) { hint = el('details', null, b); el('summary', null, hint, 'Hint'); el('p', null, hint, c.hint); }
        qCards.push({ li: li, box: b, hint: hint, done: el('p', { class: 'lab-q-done', hidden: '' }, b) });
      });
      try { solved = JSON.parse(sessionStorage.getItem(QKEY) || '{}') || {}; } catch (e) { solved = {}; }
      paintQuest();
    }
    function paintQuest() {
      var n = 0;
      qCards.forEach(function (c, i) {
        if (!solved[i]) return;
        n++; c.li.classList.add('is-done'); c.li.firstChild.textContent = '★'; if (c.hint) c.hint.hidden = true;
        c.done.hidden = false; c.done.textContent = spec.challenges[i].done || 'Solved.';
      });
      qCount.textContent = n + ' of ' + qCards.length + ' solved';
    }
    function quest() {
      if (!qCards.length) return;
      spec.challenges.forEach(function (c, i) {
        if (solved[i]) return;
        var yes = false; try { yes = !!c.test(rows, state, params); } catch (e) { yes = false; }
        if (!yes) return;
        solved[i] = 1; qCards[i].li.classList.add('is-new');
        try { sessionStorage.setItem(QKEY, JSON.stringify(solved)); } catch (e) { /* storage full or blocked */ }
        paintQuest(); qSay.textContent = 'Challenge ' + (i + 1) + ' solved. ' + (c.done || '');
      });
    }

    var results = el('div', { class: 'lab-results' }, root);
    var tWrap = el('div', { class: 'lab-table-wrap', tabindex: '0', role: 'region', 'aria-label': 'Results table' }, results);
    var tHead = el('div', { class: 'lab-r-head' }, tWrap);
    el('h2', null, tHead, 'Results');
    var copyBtn = el('button', { type: 'button', class: 'lab-btn lab-btn-quiet' }, tHead, 'Copy table');
    var clearBtn = el('button', { type: 'button', class: 'lab-btn lab-btn-quiet' }, tHead, 'Clear');
    var table = el('table', { class: 'lab-table' }, tWrap);
    var thead = el('thead', null, table), tr = el('tr', null, thead);
    el('th', { scope: 'col' }, tr, 'Trial');
    spec.columns.forEach(function (c) { el('th', { scope: 'col' }, tr, c.label); });
    var tbody = el('tbody', null, table);
    var empty = el('p', { class: 'lab-empty' }, tWrap, spec.emptyText ? spec.emptyText : timed ? 'Press Start. Readings appear here as you record them.' : 'Make a change, then press Record reading.');
    var gWrap = el('figure', { class: 'lab-graph' }, results);
    var graph = svg('svg', { viewBox: '0 0 520 340', role: 'img', 'aria-label': 'Graph of ' + spec.graph.yLabel + ' against ' + spec.graph.xLabel }, gWrap);
    var gKey = el('figcaption', { class: 'lab-g-key' }, gWrap), fitOn = false;
    if (spec.graph.fit) {
      var fitBtn = el('button', { type: 'button', class: 'lab-btn lab-btn-quiet lab-fit', 'aria-pressed': 'false' }, gWrap, 'Show the best-fit line');
      var fitOut = el('p', { class: 'lab-fit-out', role: 'status' }, gWrap);
      fitBtn.addEventListener('click', function () { fitOn = !fitOn; fitBtn.setAttribute('aria-pressed', String(fitOn)); fitBtn.textContent = (fitOn ? 'Hide' : 'Show') + ' the best-fit line'; drawGraph(); });
    }

    if (spec.notes) el('p', { class: 'lab-note' }, root, spec.notes);

    /* ---------- state ---------- */
    var state, t = 0, running = false, finished = false, speed = !timed || spec.maxTime < 100 ? 1 : spec.maxTime < 240 ? 5 : 20, lastRec = -1, trial = 0, rows = [], trialKey = null, lastFrame = 0, visible = true, born = performance.now(), lastAmb = 0;
    var pState = null, pRunning = !REDUCED, seed = spec.vary ? 1 + Math.floor(Math.random() * 2147480000) : 1,   // vary: every group gets its own luck
        live = [], lastGraph = 0;
    var showSpeed = function () { if (speedBtn) speedBtn.textContent = 'Speed ×' + speed; };
    showSpeed();   // a long experiment opens fast: at real time a class would think that nothing happens
    // Idle policy: animate at full rate while the experiment runs or someone is using the lab,
    // at about 15 fps for a while after that, then stop the loop until the next input.
    var lastInput = performance.now(), looping = false, lastPart = 0, partDt = 0, csCache = null;
    var BUSY_MS = 2500, IDLE_MS = 10000, IDLE_GAP = 66;
    // Lab colours come from CSS variables: read each once, again only after a theme change.
    function styles() {
      if (!csCache) {
        var live0 = getComputedStyle(root), memo = {};
        csCache = { getPropertyValue: function (n) { if (!(n in memo)) memo[n] = live0.getPropertyValue(n); return memo[n]; } };
      }
      return csCache;
    }
    function restyle() { csCache = null; draw(); drawParticles(0); wake(); }

    // The readings stay with this browser tab: a refresh keeps them, and the next student on the same computer starts empty.
    var cleared = null, KEEP = 'll-labrows-' + slug;
    function keep() { try { if (rows.length) sessionStorage.setItem(KEEP, JSON.stringify({ trial: trial, rows: rows })); else sessionStorage.removeItem(KEEP); } catch (e) { /* storage full or blocked */ } }
    function restore() {
      try {
        var k = JSON.parse(sessionStorage.getItem(KEEP) || 'null');
        if (k && k.rows && k.rows.length && k.rows.every(function (r) { return r && r.vals && r.trial; })) { rows = k.rows; trial = k.trial || 0; rows.forEach(addRow); say('Your readings are still here.'); }
      } catch (e) { rows = []; }
    }
    function currentTrial() {
      var key = JSON.stringify(params);
      if (key !== trialKey) { trialKey = key; trial += 1; }
      return trial;
    }
    function syncActions() {
      (spec.actions || []).forEach(function (a) { if (spec.canAct) a._btn.disabled = !spec.canAct(state, a.id, params); });
    }
    function reset() {
      seed = (seed * 16807) % 2147483647;
      state = spec.init(Object.assign({}, params), rng(seed));
      t = 0; running = false; finished = false; lastRec = -1; trialKey = null; live = [];
      if (startBtn) { startBtn.textContent = 'Start'; startBtn.setAttribute('data-icon', '▶'); }
      if (spec.particles) pState = spec.particles.init(params, CW, CH, rng(seed + 7));
      draw(); drawParticles(0); syncActions(); if (rows.length || live.length === 0) drawGraph();
    }
    function blank(v) { return v == null || v === '' || (typeof v === 'number' && !isFinite(v)); }
    function recBlock() {
      if (timed && spec.recordOnDone && !finished) return running ? 'Wait for the run to finish: the reading is recorded for you.' : 'Press Start. The reading is recorded when the run finishes.';
      var r = spec.readings(state, params);
      if (spec.columns.some(function (c) { return blank(r[c.key]); })) return spec.recordHint || 'Nothing to record yet: set up the experiment first.';
      return '';
    }
    function syncRec() {
      var why = recBlock();
      if (recBtn.title === why && recBtn.hasAttribute('aria-disabled')) return;
      recBtn.setAttribute('aria-disabled', String(!!why));
      recBtn.title = why;
      if (!why && recMsg.textContent && recMsg.getAttribute('data-kind') === 'block') recMsg.textContent = '';
    }
    function say(msg, kind) { recMsg.textContent = msg; recMsg.setAttribute('data-kind', kind || ''); }
    function record(auto) {
      var r = spec.readings(state, params);
      if (!auto) {
        var why = recBlock();
        if (why) { say(why, 'block'); return; }
      } else if (!spec.graph.lines && spec.graph.y && blank(r[spec.graph.y])) return;   // nothing measured yet: no empty row
      var n = currentTrial();
      var prev = rows[rows.length - 1];
      if (prev && prev.trial === n && spec.columns.every(function (c) { return prev.vals[c.key] === r[c.key]; })) {
        if (!auto) say('Already recorded. Change something first.', 'dup');
        return;
      }
      if (!auto) say('');
      var row = { trial: n, series: spec.graph.series(params, r), vals: r };
      rows.push(row); addRow(row); keep(); cleared = null; clearBtn.textContent = 'Clear';
      if (!auto) { readout.setAttribute('data-flash', String(Date.now())); tilesBox.classList.remove('lab-flash'); void tilesBox.offsetWidth; tilesBox.classList.add('lab-flash'); }
      drawGraph(true); mission(); quest(); if (!running && spec.say) draw();   // the words on the bench can say what comes next
    }
    function addRow(row) {
      empty.hidden = true;
      var tr = el('tr', null, tbody);
      el('td', null, tr, String(row.trial));
      spec.columns.forEach(function (c) {
        var v = row.vals[c.key];
        el('td', null, tr, typeof v === 'number' ? fmt(v, c.dp) : (v == null ? '' : String(v)));
      });
      tWrap.scrollTop = tWrap.scrollHeight;
    }
    function doAction(id) {
      state = spec.act(state, id, params);
      if (pState && spec.particles.onAction) spec.particles.onAction(pState, id, state, params);
      draw(); syncActions(); quest();
      if (REDUCED || !pRunning) drawParticles(0);
    }

    /* ---------- things to grab on the bench: real buttons over the drawing, so touch, mouse and arrow keys all work ---------- */
    function setGrab(h, v) {
      v = Math.max(h.min, Math.min(h.max, h.min + Math.round((v - h.min) / h.step) * h.step)); v = +v.toFixed(6);
      if (v === h.value) return;
      state = spec.set(state, h.id, v, params) || state;
      if (h.rearm && finished) reset();
      draw(); syncActions(); wake(); if (REDUCED || !pRunning) drawParticles(0);
    }
    function grabbed(id) { return spec.drag(state, params).filter(function (h) { return h.id === id; })[0]; }
    function syncGrabs() {
      if (!grabs) return;
      var seen = {};
      spec.drag(state, params).forEach(function (h) {
        var b = grabEls[h.id]; seen[h.id] = 1;
        if (!b) {
          b = grabEls[h.id] = el('button', { type: 'button', class: 'lab-grab', role: 'slider', 'data-grab': h.id }, grabs);
          b.addEventListener('pointerdown', function (e) {
            if (b.disabled) return; e.preventDefault(); b.focus({ preventScroll: true }); b.setPointerCapture(e.pointerId); holding = h.id; benchBox.classList.add('is-used'); b.classList.add('is-held');
          });
          b.addEventListener('pointermove', function (e) {
            if (holding !== h.id) return;
            var box = bench.getBoundingClientRect(), now = grabbed(h.id);
            if (now && !now.off) setGrab(now, now.toValue((e.clientX - box.left) / box.width * 640, (e.clientY - box.top) / box.height * 400));
          });
          ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (ev) { b.addEventListener(ev, function () { if (holding === h.id) { holding = null; b.classList.remove('is-held'); quest(); } }); });
          b.addEventListener('keydown', function (e) {
            var now = grabbed(h.id), k = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 5, PageDown: -5 }[e.key];
            if (!now || now.off) return;
            if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); setGrab(now, e.key === 'Home' ? now.min : now.max); } else if (k) { e.preventDefault(); setGrab(now, now.value + k * now.step); } else return;
            benchBox.classList.add('is-used'); quest();
          });
        }
        b.hidden = false; b.disabled = !!h.off;
        b.style.left = h.x / 6.4 + '%'; b.style.top = h.y / 4 + '%';
        if (h.size) b.style.width = h.size / 6.4 + '%';
        b.setAttribute('aria-label', h.label); b.setAttribute('aria-valuemin', h.min); b.setAttribute('aria-valuemax', h.max); b.setAttribute('aria-valuenow', h.value); b.setAttribute('aria-valuetext', h.text || String(h.value));
      });
      for (var id in grabEls) if (!seen[id]) grabEls[id].hidden = true;
    }

    /* ---------- drawing ---------- */
    function draw() {
      spec.bench(bench, state, params, { t: t, svg: svg, running: running, reduced: REDUCED, clock: REDUCED ? 0 : (performance.now() - born) / 1000, timed: timed, blip: blip });
      syncGrabs();
      if (sayBox) { var sy = spec.say(state, params, { running: running, rows: rows }) || ''; if (sayBox.textContent !== sy) sayBox.textContent = sy; }
      var r = spec.readings(state, params);
      var rt = spec.readoutText ? spec.readoutText(r, params) : '';
      if (readout.textContent !== rt) readout.textContent = rt;
      tileCols.forEach(function (c) {
        var v = r['tile_' + c.key] != null ? r['tile_' + c.key] : r[c.key], txt = v == null || v === '' ? '–' : typeof v === 'number' ? fmt(v, c.dp) : String(v), te = tileEls[c.key];
        if (te.num.textContent !== txt) te.num.textContent = txt; te.num.parentNode.parentNode.classList.toggle('is-text', txt.length > 9);
      });
      var F = spec.particles && spec.particles.focus;
      if (F) {
        var f = typeof F === 'function' ? F(state, params) : F;
        if (f) {
          var lg = svg('g', { class: 'lab-lens', 'aria-hidden': 'true' }, bench);
          svg('circle', { cx: f.x, cy: f.y, r: f.r || 22, class: 'lab-lens-ring' }, lg);
          var ang = Math.PI / 4, hx = f.x + (f.r || 22) * Math.cos(ang), hy = f.y + (f.r || 22) * Math.sin(ang);
          svg('line', { x1: hx, y1: hy, x2: hx + 14, y2: hy + 14, class: 'lab-lens-handle' }, lg);
        }
      }
      if (timed && running && spec.graph.lines) {
        var lx = r[spec.graph.x], ll = live[live.length - 1];
        if (typeof lx === 'number' && (!ll || ll[0] !== lx)) live.push([lx, r]);
        var nw = performance.now(); if (nw - lastGraph > 120) { lastGraph = nw; drawGraph(); }
      } else if (timed && running && spec.graph.type !== 'bars') {
        var gx = r[spec.graph.x], gy = r[spec.graph.y];
        if (typeof gx === 'number' && typeof gy === 'number') {
          var lp = live[live.length - 1];
          if (spec.graph.live !== false && (!lp || lp[0] !== gx || lp[1] !== gy)) live.push([gx, gy]);
          var now = performance.now(); if (now - lastGraph > 120) { lastGraph = now; drawGraph(); }
        }
      }
      if (clock) clock.textContent = spec.timeUnit ? spec.timeUnit + ' ' + Math.floor(t) : Math.floor(t) + ' s';
      syncRec();
    }
    function drawParticles(dt) {
      if (!spec.particles || !pState) return;
      var g = canvas.getContext('2d');
      var cs = styles();
      g.setTransform(DPR, 0, 0, DPR, 0, 0);
      g.fillStyle = cs.getPropertyValue('--lab-well').trim() || '#f4f7fb';
      g.fillRect(0, 0, CW, CH);
      g.save();
      var txt = spec.particles.frame(pState, state, params, dt, CW, CH, g, cs);
      g.restore();
      if (txt) pText.textContent = txt;
    }
    function drawGraph(fresh) {
      while (graph.firstChild) graph.removeChild(graph.firstChild);
      gKey.textContent = '';
      if (spec.graph.type === 'bars') { drawBars(); return; }
      if (spec.graph.lines) { drawLines(); return; }
      var gx = spec.graph.x, gy = spec.graph.y;
      var pts = rows.filter(function (r) { return typeof r.vals[gx] === 'number' && typeof r.vals[gy] === 'number'; });
      var L = 62, R = 506, T = 18, B = 286;
      var xmax = spec.graph.xMax ? spec.graph.xMax(params, pts) : 0, ymax = spec.graph.yMax ? spec.graph.yMax(params, pts) : 0;
      var xmin = spec.graph.xMin || 0, ymin = spec.graph.yMin != null ? spec.graph.yMin : 0;
      pts.forEach(function (p) { xmax = Math.max(xmax, p.vals[gx]); ymax = Math.max(ymax, p.vals[gy]); ymin = Math.min(ymin, p.vals[gy]); });
      live.forEach(function (q) { xmax = Math.max(xmax, q[0]); ymax = Math.max(ymax, q[1]); ymin = Math.min(ymin, q[1]); });
      var xs = niceStep(xmax - xmin || 1, 6), ys = spec.graph.yStep || niceStep(ymax - ymin || 1, 5);
      xmax = Math.ceil(xmax / xs) * xs || xs; ymax = Math.ceil(ymax / ys - 1e-9) * ys || ys;
      ymin = Math.floor(ymin / ys + 1e-9) * ys;
      var X = function (v) { return L + (v - xmin) / (xmax - xmin) * (R - L); };
      var Y = function (v) { return B - (v - ymin) / (ymax - ymin) * (B - T); };
      var axis = svg('g', { class: 'lab-axis' }, graph);
      for (var v = xmin; v <= xmax + 1e-9; v += xs) {
        svg('line', { x1: X(v), x2: X(v), y1: T, y2: B, class: 'lab-grid' }, axis);
        svg('text', { x: X(v), y: B + 18, 'text-anchor': 'middle' }, axis).textContent = +v.toFixed(3);
      }
      for (v = ymin; v <= ymax + 1e-9; v += ys) {
        svg('line', { x1: L, x2: R, y1: Y(v), y2: Y(v), class: 'lab-grid' }, axis);
        svg('text', { x: L - 8, y: Y(v) + 4, 'text-anchor': 'end' }, axis).textContent = (Math.abs(v) < 1e-9 ? 0 : +v.toFixed(3));
      }
      svg('line', { x1: L, x2: R, y1: B, y2: B, class: 'lab-axis-line' }, axis);
      if (ymin < 0) svg('line', { x1: L, x2: R, y1: Y(0), y2: Y(0), class: 'lab-axis-line' }, axis);
      svg('line', { x1: L, x2: L, y1: T, y2: B, class: 'lab-axis-line' }, axis);
      svg('text', { x: (L + R) / 2, y: 330, 'text-anchor': 'middle', class: 'lab-axis-title' }, axis).textContent = spec.graph.xLabel;
      var yt = svg('text', { x: 16, y: (T + B) / 2, 'text-anchor': 'middle', class: 'lab-axis-title', transform: 'rotate(-90 16 ' + (T + B) / 2 + ')' }, axis);
      yt.textContent = spec.graph.yLabel;
      var bySeries = {}, order = [];
      pts.forEach(function (p) {
        var k = spec.graph.groupBySeries ? p.series : String(p.trial);
        if (!bySeries[k]) { bySeries[k] = { label: p.series, trial: p.trial, pts: [] }; order.push(k); }
        bySeries[k].pts.push(p);
      });
      order.forEach(function (k, i) {
        var s = bySeries[k], col = PALETTE[i % PALETTE.length];
        var sorted = s.pts.slice().sort(function (a, b) { return a.vals[gx] - b.vals[gx]; });
        if (sorted.length > 1 && spec.graph.join !== false) {
          svg('polyline', { points: sorted.map(function (p) { return X(p.vals[gx]) + ',' + Y(p.vals[gy]); }).join(' '), fill: 'none', stroke: col, 'stroke-width': 2, 'stroke-linejoin': 'round' }, graph);
        }
        sorted.forEach(function (p) {
          var c = svg('circle', { cx: X(p.vals[gx]), cy: Y(p.vals[gy]), r: 4, fill: col, stroke: 'var(--lab-card)', 'stroke-width': 1.5, class: fresh && p === rows[rows.length - 1] ? 'lab-pt-new' : null }, graph);
          if (!c.getAttribute('class')) c.removeAttribute('class');
          svg('title', null, c).textContent = s.label + ': ' + fmt(p.vals[gx], 1) + ', ' + fmt(p.vals[gy], 2);
        });
        var item = el('span', { class: 'lab-g-item' }, gKey);
        el('i', { style: 'background:' + col }, item);
        el('span', null, item, (spec.graph.groupBySeries ? '' : 'Trial ' + s.trial + ': ') + s.label);
      });
      if (live.length > 1) {
        svg('polyline', { points: live.map(function (q) { return X(q[0]) + ',' + Y(q[1]); }).join(' '), class: 'lab-live' }, graph);
        var lq = live[live.length - 1];
        svg('circle', { cx: X(lq[0]), cy: Y(lq[1]), r: 6, class: 'lab-live-dot' }, graph);
      }
      if (spec.graph.fit) {
        var said = [];
        if (fitOn) order.forEach(function (k, i) {
          var q = bySeries[k].pts, n = q.length, sx = 0, sy = 0, sxx = 0, sxy = 0, distinct = {};
          q.forEach(function (p) { var a = p.vals[gx], b = p.vals[gy]; sx += a; sy += b; sxx += a * a; sxy += a * b; distinct[a] = 1; });
          if (Object.keys(distinct).length < 2) return;
          var m = spec.graph.fit === 'origin' ? sxy / sxx : (n * sxy - sx * sy) / (n * sxx - sx * sx), c0 = spec.graph.fit === 'origin' ? 0 : (sy - m * sx) / n;
          if (!isFinite(m)) return;
          // the part of the line that is inside the graph
          var a0 = xmin, a1 = xmax, lim = function (y) { return (y - c0) / m; };
          if (m) { var u = Math.min(lim(ymin), lim(ymax)), w = Math.max(lim(ymin), lim(ymax)); a0 = Math.max(a0, u); a1 = Math.min(a1, w); }
          svg('line', { x1: X(a0), y1: Y(m * a0 + c0), x2: X(a1), y2: Y(m * a1 + c0), stroke: PALETTE[i % PALETTE.length], class: 'lab-fit-line' }, graph);
          said.push(bySeries[k].label + ': gradient ' + +m.toPrecision(3) + (spec.graph.fit === 'line' ? ', meets the y-axis at ' + +c0.toPrecision(3) : ''));
        });
        fitOut.textContent = !fitOn ? '' : said.length ? said.join(' · ') : 'Record at least two different readings first.';
      }
      if (!pts.length && live.length < 2) svg('text', { x: (L + R) / 2, y: (T + B) / 2, 'text-anchor': 'middle', class: 'lab-g-empty' }, graph).textContent = timed && !spec.emptyText ? 'Press Start: the graph draws itself as the experiment runs' : 'Your recorded readings will be plotted here';
    }


    /* several lines against x (populations, energies): the newest run solid, the run before it pale for comparing */
    function drawLines() {
      var G = spec.graph, L = 62, R = 506, T = 18, B = 286, sets = [], byTrial = {}, tr = [];
      rows.forEach(function (q) { if (!byTrial[q.trial]) { byTrial[q.trial] = []; tr.push(q.trial); } byTrial[q.trial].push([q.vals[G.x], q.vals]); });
      if (live.length > 1) { if (tr.length > 1 || (tr.length && tr[tr.length - 1] !== trial)) sets.push(byTrial[tr[tr.length - 1] === trial ? tr[tr.length - 2] : tr[tr.length - 1]]); sets.push(live); } else tr.slice(-2).forEach(function (k) { sets.push(byTrial[k]); });
      var xmax = G.xMax ? G.xMax(params, rows) : 0, ymax = G.yMax ? G.yMax(params, rows) : 0;
      sets.forEach(function (s) { s.forEach(function (q) { xmax = Math.max(xmax, q[0]); G.lines.forEach(function (l) { if (typeof q[1][l.key] === 'number') ymax = Math.max(ymax, q[1][l.key]); }); }); });
      var xs = niceStep(xmax || 1, 6), ys = niceStep(ymax || 1, 5), v;
      xmax = Math.ceil(xmax / xs - 1e-9) * xs || xs; ymax = Math.ceil(ymax / ys - 1e-9) * ys || ys;
      var X = function (a) { return L + a / xmax * (R - L); }, Y = function (a) { return B - a / ymax * (B - T); }, axis = svg('g', { class: 'lab-axis' }, graph);
      for (v = 0; v <= xmax + 1e-9; v += xs) { svg('line', { x1: X(v), x2: X(v), y1: T, y2: B, class: 'lab-grid' }, axis); svg('text', { x: X(v), y: B + 18, 'text-anchor': 'middle' }, axis).textContent = +v.toFixed(3); }
      for (v = 0; v <= ymax + 1e-9; v += ys) { svg('line', { x1: L, x2: R, y1: Y(v), y2: Y(v), class: 'lab-grid' }, axis); svg('text', { x: L - 8, y: Y(v) + 4, 'text-anchor': 'end' }, axis).textContent = +v.toFixed(3); }
      svg('line', { x1: L, x2: R, y1: B, y2: B, class: 'lab-axis-line' }, axis); svg('line', { x1: L, x2: L, y1: T, y2: B, class: 'lab-axis-line' }, axis);
      svg('text', { x: (L + R) / 2, y: 330, 'text-anchor': 'middle', class: 'lab-axis-title' }, axis).textContent = G.xLabel;
      svg('text', { x: 16, y: (T + B) / 2, 'text-anchor': 'middle', class: 'lab-axis-title', transform: 'rotate(-90 16 ' + (T + B) / 2 + ')' }, axis).textContent = G.yLabel;
      sets.forEach(function (s, i) {
        var old = i < sets.length - 1;
        G.lines.forEach(function (l, j) {
          var pts = s.filter(function (q) { return typeof q[1][l.key] === 'number'; }), col = l.color || PALETTE[j % PALETTE.length];
          if (!pts.length) return;
          svg('polyline', { points: pts.map(function (q) { return X(q[0]) + ',' + Y(q[1][l.key]); }).join(' '), fill: 'none', stroke: col, 'stroke-width': old ? 2 : 3, 'stroke-linejoin': 'round', opacity: old ? 0.35 : 1, 'stroke-dasharray': old ? '6 5' : l.dash || null }, graph);
          if (!old) { var e = pts[pts.length - 1]; svg('circle', { cx: X(e[0]), cy: Y(e[1][l.key]), r: 5, fill: col, stroke: 'var(--lab-card)', 'stroke-width': 1.5 }, graph); }
        });
      });
      G.lines.forEach(function (l, j) { var it = el('span', { class: 'lab-g-item' }, gKey); el('i', { style: 'background:' + (l.color || PALETTE[j % PALETTE.length]) }, it); el('span', null, it, l.label); });
      if (sets.length > 1) el('span', { class: 'lab-g-item' }, gKey, 'Pale dashed: the run before');
      if (!sets.length) svg('text', { x: (L + R) / 2, y: (T + B) / 2, 'text-anchor': 'middle', class: 'lab-g-empty' }, graph).textContent = 'Press Start: the graph draws itself as the experiment runs';
    }

    function drawBars() {
      var G = spec.graph, cats = G.bars, last = {}, order = [];
      rows.forEach(function (r) {
        var k = G.groupBySeries ? r.series : r.trial;
        if (!(k in last)) { order.push(k); last[k] = { series: r.series, vals: {} }; }
        // merge: a later reading fills in or replaces only the values it has
        Object.keys(r.vals).forEach(function (key) { if (r.vals[key] != null) last[k].vals[key] = r.vals[key]; });
      });
      var L = 62, R = 506, T = 18, B = 286, ymax = G.yMax || 100;
      var Y = function (v) { return B - Math.max(0, Math.min(v, ymax)) / ymax * (B - T); };
      var axis = svg('g', { class: 'lab-axis' }, graph), ys = niceStep(ymax, 5);
      for (var v = 0; v <= ymax + 1e-9; v += ys) {
        svg('line', { x1: L, x2: R, y1: Y(v), y2: Y(v), class: 'lab-grid' }, axis);
        svg('text', { x: L - 8, y: Y(v) + 4, 'text-anchor': 'end' }, axis).textContent = +v.toFixed(3);
      }
      svg('line', { x1: L, x2: R, y1: B, y2: B, class: 'lab-axis-line' }, axis);
      svg('line', { x1: L, x2: L, y1: T, y2: B, class: 'lab-axis-line' }, axis);
      var yt = svg('text', { x: 16, y: (T + B) / 2, 'text-anchor': 'middle', class: 'lab-axis-title', transform: 'rotate(-90 16 ' + (T + B) / 2 + ')' }, axis);
      yt.textContent = G.yLabel;
      svg('text', { x: (L + R) / 2, y: 330, 'text-anchor': 'middle', class: 'lab-axis-title' }, axis).textContent = G.xLabel;
      var band = (R - L) / cats.length, n = Math.max(1, order.length), bw = Math.min(34, (band - 16) / n);
      cats.forEach(function (c, ci) {
        var cx = L + band * ci + band / 2;
        svg('text', { x: cx, y: B + 18, 'text-anchor': 'middle' }, axis).textContent = c.label;
        order.forEach(function (t, i) {
          var r = last[t], v = r.vals[c.key];
          if (typeof v !== 'number') return;
          var x = cx - n * bw / 2 + i * bw;
          var rect = svg('rect', { x: x + 1, y: Y(v), width: bw - 2, height: B - Y(v), fill: PALETTE[i % PALETTE.length], rx: 2 }, graph);
          svg('title', null, rect).textContent = (G.groupBySeries ? t : 'Trial ' + t) + ', ' + c.label + ': ' + fmt(v, 2);
        });
      });
      order.forEach(function (t, i) {
        var item = el('span', { class: 'lab-g-item' }, gKey);
        el('i', { style: 'background:' + PALETTE[i % PALETTE.length] }, item);
        el('span', null, item, G.groupBySeries ? last[t].series : 'Trial ' + t + ': ' + last[t].series);
      });
      if (!order.length) svg('text', { x: (L + R) / 2, y: (T + B) / 2, 'text-anchor': 'middle', class: 'lab-g-empty' }, graph).textContent = 'Record your results to compare trials here';
      if (G.target != null) {
        svg('line', { x1: L, x2: R, y1: Y(G.target), y2: Y(G.target), stroke: 'var(--lab-muted)', 'stroke-dasharray': '5 4' }, graph);
        svg('text', { x: R - 4, y: Y(G.target) - 6, 'text-anchor': 'end', class: 'lab-g-empty', style: 'font-size:11px' }, graph).textContent = G.targetLabel || '';
      }
    }

    /* ---------- loop ---------- */
    // CSS animations inside the bench (the spinning lens ring) repaint every frame too: hold them while idle
    function holdCss(hold) {
      if (!root.getAnimations) return;
      root.getAnimations({ subtree: true }).forEach(function (a) { try { if (hold) a.pause(); else if (a.playState === 'paused') a.play(); } catch (e) { /* finished */ } });
    }
    function wake() {
      lastInput = performance.now();
      if (!looping && visible) { looping = true; lastFrame = 0; holdCss(false); requestAnimationFrame(loop); }
    }
    function loop(now) {
      var dt = Math.min(0.05, (now - (lastFrame || now)) / 1000); lastFrame = now;
      var quiet = now - lastInput, act = timed && running;
      // nothing to animate: let the loop stop (wake() restarts it)
      if (!visible || (!act && (REDUCED || quiet > IDLE_MS || (!spec.ambient && !pRunning)))) { looping = false; holdCss(true); return; }
      var gap = act || quiet < BUSY_MS ? 0 : IDLE_GAP;
      if (act) {
        var simDt = Math.min(dt * speed, Math.max(0, spec.maxTime - t));
        // fixed sub-steps keep the model stable at high speed
        var n = Math.max(1, Math.ceil(simDt / 0.02));
        for (var i = 0; i < n; i++) state = spec.step(state, simDt / n, params);
        t += simDt;
        var justRec = false;
        if (autoBox && autoBox.checked) {
          var due = Math.floor(t / spec.autoRecordEvery + 1e-9);
          if (due > lastRec) { lastRec = due; record(true); justRec = true; }
        }
        if (t >= spec.maxTime - 1e-9 || (spec.done && spec.done(state, params))) {
          if (spec.graph.lines) { var fin = spec.readings(state, params); live.push([fin[spec.graph.x], fin]); }   // the last point belongs to the line
          running = false; finished = true; quest(); startBtn.textContent = 'Finished'; startBtn.setAttribute('data-icon', '✓'); drawGraph(); syncActions();
          if (!justRec && ((autoBox && autoBox.checked) || spec.recordOnDone)) record(true);
        }
        draw();
        if (!pRunning && now - lastPart > 250) { lastPart = now; drawParticles(0); }   // paused or reduced motion: still shows the run
      } else if (spec.ambient && now - lastAmb > Math.max(33, gap)) { lastAmb = now; draw(); }
      if (pRunning) {
        partDt += dt;
        if (now - lastPart >= gap) { lastPart = now; drawParticles(Math.min(0.05, partDt) * (running || !timed ? Math.min(speed, 3) : 1)); partDt = 0; }
      }
      requestAnimationFrame(loop);
    }

    /* ---------- events ---------- */
    if (startBtn) startBtn.addEventListener('click', function () {
      if (startBtn.textContent === 'Finished') { reset(); }
      running = !running;
      startBtn.textContent = running ? 'Pause' : 'Start'; startBtn.setAttribute('data-icon', running ? '❚❚' : '▶');
      wake();
      if (running && autoBox && autoBox.checked && lastRec < 0) { lastRec = 0; record(true); }
    });
    if (speedBtn) speedBtn.addEventListener('click', function () {
      speed = speed === 1 ? 5 : speed === 5 ? 20 : 1;
      showSpeed();
    });
    recBtn.addEventListener('click', function () { record(false); });
    resetBtn.addEventListener('click', reset);
    clearBtn.addEventListener('click', function () {
      if (cleared) { rows = cleared.rows; trial = cleared.trial; cleared = null; clearBtn.textContent = 'Clear'; tbody.textContent = ''; rows.forEach(addRow); say('Your readings are back.'); }
      else if (rows.length) { cleared = { rows: rows, trial: trial }; rows = []; trial = 0; clearBtn.textContent = 'Undo clear'; tbody.textContent = ''; empty.hidden = false; say('Table cleared. Press Undo clear to bring it back.'); }
      trialKey = null; keep(); drawGraph(); mission();
    });
    linkBtn.addEventListener('click', function () {
      var u = new URL(document.documentElement.getAttribute('data-page') || location.href); var d = {}; (spec.share || []).forEach(function (id) { var h = grabbed(id); if (h && !h.off) d[id] = h.value; }); u.searchParams.set('lab', JSON.stringify(spec.share ? Object.assign({}, params, { drag: d }) : params)); // data-page: the full page, from labs/single.embed.html
      u.hash = '';
      copyText(u.toString(), linkBtn, 'Copy my setup', 'Link copied', 'Copy this link:');
    });
    fsBtn.addEventListener('click', function () {
      var host = root.closest('.labs-main') || root;
      if (document.fullscreenElement) document.exitFullscreen(); else if (host.requestFullscreen) host.requestFullscreen();
    });
    document.addEventListener('fullscreenchange', function () { fsBtn.textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen'; });

    /* ---------- mission: predict, investigate, explain ---------- */
    var M = document.querySelector('.lab-mission'), store = null;
    try { store = window.localStorage; store.getItem('x'); } catch (e) { store = null; }
    function mkey(k) { return 'll-lab-' + slug + '-' + k; }
    function mget(k) { try { return store ? store.getItem(mkey(k)) || '' : ''; } catch (e) { return ''; } }
    function mset(k, v) { try { if (store) store.setItem(mkey(k), v); } catch (e) { /* storage full or blocked */ } }
    var stage = 'predict', picked = false;
    function mission() {
      if (!M) return;
      var pred = (M.querySelector('[data-field=predict]') || {}).value || '';
      var trials = {}; rows.forEach(function (r) { trials[r.trial] = 1; });
      var enough = rows.length >= 3 && (Object.keys(trials).length >= 2 || !timed || !(spec.controls || []).length);
      var auto = !pred.trim() ? 'predict' : enough ? 'explain' : 'investigate';
      if (!picked) stage = auto;
      M.querySelectorAll('[data-step]').forEach(function (b) {
        var k = b.getAttribute('data-step'), doneK = (k === 'predict' && pred.trim()) || (k === 'investigate' && enough) || (k === 'explain' && (M.querySelector('[data-field=explain]') || {}).value);
        b.setAttribute('aria-selected', String(k === stage)); b.classList.toggle('is-done', !!doneK);
      });
      M.querySelectorAll('[data-panel]').forEach(function (p) { p.hidden = p.getAttribute('data-panel') !== stage; });
      var echo = M.querySelector('.lm-echo'); if (echo)  echo.textContent = pred.trim() ? pred.trim() : 'You did not write a prediction. What did you expect before you started?';
      var cnt = M.querySelector('.lm-count'); if (cnt) cnt.textContent = rows.length + ' reading' + (rows.length === 1 ? '' : 's') + ' from ' + Object.keys(trials).length + ' trial' + (Object.keys(trials).length === 1 ? '' : 's');
    }
    if (M) {
      M.querySelectorAll('[data-field]').forEach(function (f) {
        var k = f.getAttribute('data-field'); f.value = mget(k);
        f.addEventListener('input', function () { mset(k, f.value); mission(); });
      });
      M.querySelectorAll('[data-step]').forEach(function (b) { b.addEventListener('click', function () { picked = true; stage = b.getAttribute('data-step'); mission(); }); });
      mission();
    }
    // Say "Copied" only when it is true; if the browser refuses, show the text so that it can be copied by hand
    function copyText(text, btn, label, yes, ask) {
      var ok = function () { btn.textContent = yes; say(yes + '.'); setTimeout(function () { btn.textContent = label; }, 1600); };
      var no = function () { window.prompt(ask, text); };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(ok, no); else no();
    }
    copyBtn.addEventListener('click', function () {
      var lines = [['Trial'].concat(spec.columns.map(function (c) { return c.label; })).join('\t')];
      rows.forEach(function (r) { lines.push([r.trial].concat(spec.columns.map(function (c) { var v = r.vals[c.key]; return typeof v === 'number' ? fmt(v, c.dp) : (v || ''); })).join('\t')); });
      copyText(lines.join('\n'), copyBtn, 'Copy table', 'Copied', 'Copy your table:');
    });
    pBtn.addEventListener('click', function () {
      if (REDUCED) { drawParticles(0.6); return; }
      pRunning = !pRunning; pBtn.textContent = pRunning ? 'Pause' : 'Play';
      wake();
    });
    if (REDUCED) pBtn.textContent = 'Step';
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[es.length - 1].isIntersecting; if (visible) wake(); }).observe(root);
    document.addEventListener('visibilitychange', function () { if (document.hidden) visible = false; else { visible = true; wake(); } });
    // any use of the page counts as activity: the lab animates again for a while
    ['pointerdown', 'keydown', 'input', 'change', 'wheel', 'focusin'].forEach(function (ev) { document.addEventListener(ev, wake, { passive: true }); });
    root.addEventListener('pointermove', function () { if (performance.now() - lastInput > 250) wake(); }, { passive: true });
    if (window.MutationObserver) new MutationObserver(restyle).observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] });
    try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', restyle); } catch (e) { /* old Safari */ }

    if (spec.onParams) spec.onParams(params, inputs);
    restore(); syncChips(); reset(); drawGraph(); mission();
    if (shared.drag && spec.share) spec.share.forEach(function (id) { var h = shared.drag[id] != null && grabbed(id); if (h && !h.off && isFinite(+shared.drag[id])) setGrab(h, +shared.drag[id]); });
    wake();
    quest();
    root._lab = { record: record, act: doAction, set: function (id, v) { var h = grabbed(id); if (h && !h.off) { setGrab(h, v); quest(); } }, get solved() { return Object.keys(solved).length; }, get state() { return state; }, get rows() { return rows; }, reset: reset, params: params, inputs: inputs };
  }

  window.LLLab = {
    register: function (slug, spec) { specs[slug] = spec; },
    svg: svg, rng: rng, fmt: fmt,
    mountAll: function () { document.querySelectorAll('[data-lab]').forEach(mount); }
  };
  // Lab scripts load after this one (both deferred), so mount once parsing is done.
  if (document.readyState === 'complete') setTimeout(function () { window.LLLab.mountAll(); }, 0);
  else document.addEventListener('DOMContentLoaded', function () { window.LLLab.mountAll(); });
})();
