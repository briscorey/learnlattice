/* Lab: Titration. 25.0 cm3 of an acid in a conical flask, 0.100 mol/dm3 sodium hydroxide in a 50 cm3 burette, phenolphthalein.
 *   HCl + NaOH -> NaCl + H2O        CH3COOH + NaOH -> CH3COONa + H2O        both 1 : 1, so V(alkali) = c(acid) x V(acid) / c(alkali)
 * pH at 25 degC from the charge balance [H+] + [Na+] = [OH-] + [A-], Kw = 1.0e-14; HCl is fully ionised, ethanoic acid has
 *   Ka = 1.75e-5 (pKa 4.756, CRC Handbook, 84th edition). Phenolphthalein starts to turn pink at pH 8.2 (usual range 8.2 to 10.0).
 *   The lab calls the flask "pale pink" up to pH 10.3, about two drops of spare alkali, and "bright pink" above that.
 * Vinegars: cider 0.86 mol/dm3 (5.2 g of ethanoic acid in 100 cm3, label 5%), white wine 1.02 mol/dm3 (6.1 g, label 6%), M = 60.05 g/mol.
 *   Both are invented examples with typical values (shop vinegar is about 4 to 7 g per 100 cm3) and both are diluted 10 times before the titration.
 * Real small errors: the pipette gives 25.00 +/- 0.05 cm3 (class B pipettes: +/- 0.06), one drop is 0.05 cm3, the burette is read to 0.05 cm3.
 * Flow: 1.0 cm3/s with the tap fully open, down to one drop every 2.5 s. Pink patches take longer to fade near the end point.
 */
(function (root) {
  'use strict';
  var KW = 1e-14, KA = 1.75e-5, VA = 25, CB = 0.100, DROP = 0.05, FULL = 50, STREAM = 0.25, PINK = 8.2, BRIGHT = 10.3, MR = 60.05;
  var ACIDS = {
    hcl: { name: 'Hydrochloric acid', strong: true }, eth: { name: 'Ethanoic acid' },
    cider: { name: 'Cider vinegar', bottle: 0.86, label: '5% acidity' }, wine: { name: 'White wine vinegar', bottle: 1.02, label: '6% acidity' }
  };
  function conc(p) { var a = ACIDS[p.acid]; return a.bottle ? a.bottle / 10 : +p.conc; }   // in the flask, mol/dm3
  function veq(c, va) { return c * (va || VA) / CB; }                                       // cm3 of alkali that neutralises the acid
  function pH(strong, c, va, vb) {
    var V = va + vb, A = c * va / V, Na = CB * vb / V, lo = 0, hi = 14, m, h;
    for (var i = 0; i < 50; i++) { m = (lo + hi) / 2; h = Math.pow(10, -m); if (h + Na - KW / h - (strong ? A : A * KA / (KA + h)) > 0) lo = m; else hi = m; }
    return m;
  }
  function flow(tap) { return tap <= 0 ? 0 : Math.pow(Math.min(90, tap) / 90, 1.36); }       // cm3/s; below STREAM it falls as drops
  function r05(v) { return Math.round(v * 20) / 20; }
  var made = 0, past = {};   // past: for each concentration, the first titration that went past the end point (recorded or not)
  function fresh(r, run) { return { id: ++made, r: r, run: run, start: r05(r()), va: VA + (r() - 0.5) * 0.1, vb: 0, tap: 0, acc: 0, drops: 0, flash: 0 }; }
  function copy(s) { var n = {}; for (var k in s) n[k] = s[k]; return n; }
  function left(s) { return Math.max(0, FULL - s.start - s.vb); }
  function near(s, p) { return Math.min(1, s.vb / veq(conc(p), s.va)); }
  function mark(n, p) { var c = conc(p); if (!past[c] && n.vb > veq(c, n.va)) past[c] = n.id; return n; }
  function add(n, v) { v = Math.min(v, left(n)); if (v <= 0) return; n.vb += v; n.flash = 1; }
  function step(s, dt, p) {
    var n = copy(s), q = flow(s.tap);
    n.flash = s.flash * Math.exp(-dt / (0.3 + 0.8 * Math.pow(near(s, p), 8)));
    if (n.flash < 0.01) n.flash = 0;
    if (q >= STREAM) add(n, q * dt);
    else if (q > 0) { n.acc += q * dt; if (n.acc >= DROP) { n.acc -= DROP; if (left(n) > 0) n.drops++; add(n, DROP); } }
    return mark(n, p);
  }
  function phNow(s, p) { return pH(!!ACIDS[p.acid].strong, conc(p), s.va, s.vb); }
  function colour(s, p) {
    var h = phNow(s, p);
    return h > BRIGHT ? 'bright pink' : s.flash > 0.15 ? 'pink flash' : h < PINK ? 'colourless' : 'pale pink';
  }
  function readings(s, p) {
    var col = colour(s, p), end = r05(s.start + s.vb), ok = s.tap === 0 && s.flash <= 0.15 && (col === 'pale pink' || col === 'bright pink');
    return { name: ACIDS[p.acid].name, conc: ACIDS[p.acid].bottle ? '?' : +p.conc, run: s.run, start: s.start, end: end, titre: ok ? Math.round((end - s.start) * 100) / 100 : null, col: col, over: s.vb - veq(conc(p), s.va),
      open: s.tap ? flowWord(s.tap) : '', stays: phNow(s, p) >= PINK, cold: !past[conc(p)] || past[conc(p)] === s.id };
  }
  /* challenges: rows are the recorded readings */
  function good(v) { return v.col === 'pale pink' && v.titre > 0; }
  function pair(rows, ok) {   // index of the second of two concordant titres for the same acid, or -1
    for (var i = 1; i < rows.length; i++) for (var j = 0; j < i; j++) {
      var a = rows[i].vals, b = rows[j].vals, two = rows[i].trial !== rows[j].trial || a.run !== b.run;   // two titrations, not one recorded twice
      if (two && good(a) && good(b) && a.name === b.name && a.conc === b.conc && (!ok || ok(a)) && Math.abs(a.titre - b.titre) < 0.1001) return i;
    }
    return -1;
  }
  function firstTime(rows) {
    return rows.some(function (q, i) {
      var v = q.vals, seen = {}, ok = {};
      if (!good(v) || v.run !== 1 || v.cold === false || v.conc === '?' || v.over > DROP + 0.001) return false;
      rows.slice(0, i).forEach(function (o) { if (o.vals.conc !== '?') { seen[o.vals.conc] = 1; if (good(o.vals)) ok[o.vals.conc] = 1; } });
      return !seen[v.conc] && Object.keys(ok).length >= 2;
    });
  }
  function matched(rows) {
    return ['cider', 'wine'].some(function (k) {
      var i = pair(rows, function (v) { return v.name === ACIDS[k].name; });
      return i >= 0 && rows.slice(i + 1).some(function (q) { return good(q.vals) && q.vals.conc !== '?' && Math.abs(q.vals.conc - ACIDS[k].bottle / 10) < 0.0021; });
    });
  }
  function flowWord(t) { var q = flow(t); return q === 0 ? 'closed' : q < STREAM ? 'drops' : 'stream'; }
  function say(s, p, o) {   // what to do next: on the bench and, on a phone, under it
    var col = colour(s, p), r = o && o.rows && o.rows[o.rows.length - 1], v = r && r.vals, now = readings(s, p);
    if (left(s) <= 0) return 'Empty. Press Refill and repeat.';
    if (!s.vb && !s.tap) return 'Pull the lever to the right to open the tap.';
    if (now.titre != null && v && v.name === now.name && v.conc === now.conc && v.run === now.run && v.start === now.start && v.end === now.end) return 'Recorded. Press Refill and repeat.';
    if (col === 'bright pink') return s.tap ? 'Too much alkali. Close the tap.' : 'Too much alkali. Refill and repeat.';
    if (col === 'pale pink') return s.tap ? 'Close the tap now.' : 'The pink stays. Record the titre.';
    if (s.tap) return 'Close the tap when the pink stays.';
    return col === 'pink flash' ? 'Wait. Does the pink stay?' : 'The pink has gone. Add more alkali.';
  }
  var MODEL = { ACIDS: ACIDS, KA: KA, VA: VA, CB: CB, DROP: DROP, MR: MR, conc: conc, veq: veq, pH: pH, flow: flow, fresh: fresh, step: step, colour: colour, readings: readings, add: add, mark: mark, copy: copy, say: say, pair: pair, firstTime: firstTime, matched: matched };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;

  var S = root.LLLab.svg, A = root.LLLab.art, K = root.LLLab.scene('tit'), HOT = '#ec1e79';
  var BX = 262, Y0 = 24, CM = 3.4, TX = BX + 20, TY = 219, R = 42, TIP = 249, FT = 262, FB = 352;
  K.css('.$-tube{fill:#fff;fill-opacity:.55}html.dark .$-tube{fill:#dbeafe;fill-opacity:.2}.$-tick{stroke:#1e293b;fill:none}html.dark .$-tick{stroke:#e2e8f0}' +
    '.$-tile1{fill:#fff}.$-tile2{fill:#d5dee8}html.dark .$-tile1{fill:#e6edf5}html.dark .$-tile2{fill:#94a3b8}' +
    '[data-lab="titration"] .lab-live,[data-lab="titration"] .lab-live-dot{display:none}');
  var STILL = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var view = { fall: [], seen: 0, last: null, tuned: false };

  function btn(sel) { return root.document.querySelector('[data-lab="titration"] ' + sel); }
  function go() { var b = btn('.lab-btn-go'); if (b && b.textContent !== 'Pause') b.click(); }   // opening the tap starts the clock
  function mix(a, b, f) {
    function h(c, i) { return parseInt(c.slice(i, i + 2), 16); }
    return 'rgb(' + [1, 3, 5].map(function (i) { return Math.round(h(a, i) + (h(b, i) - h(a, i)) * f); }).join(',') + ')';
  }
  function pinkness(h) { return h < PINK ? 0 : h < BRIGHT ? 0.16 + 0.2 * (h - PINK) / (BRIGHT - PINK) : Math.min(0.92, 0.36 + (h - BRIGHT) * 0.75); }
  function hand(tap) { var a = tap * Math.PI / 180; return { x: TX + R * Math.cos(a), y: TY + R * Math.sin(a) }; }
  /* the lever: drops get half of the track, because that is where care is needed */
  var LX = 332, LY = 144;
  function leverX(t) { return LX + (t <= 30 ? t * 2 : 30 + t); }
  function leverT(x) { x -= LX; return x <= 60 ? x / 2 : x - 30; }

  function bottle(g, x, w, top, glass, liquid, cap, lines) {
    var l = x - w / 2, b = 358;
    K.shadow(g, x, 361, w * 0.62, 6);
    S('path', { d: 'M' + (x - 13) + ' ' + top + 'v18q0 10 ' + (13 - w / 2) + ' 22V' + (b - 8) + 'q0 8 8 8h' + (w - 16) + 'q8 0 8 -8V' + (top + 40) + 'q' + (13 - w / 2) + ' -12 ' + (13 - w / 2) + ' -22v-18z', fill: glass, stroke: '#475569', 'stroke-opacity': 0.5, 'stroke-width': 1.2 }, g);
    S('path', { d: 'M' + (l + 4) + ' ' + (top + 58) + 'h' + (w - 8) + 'V' + (b - 9) + 'q0 5 -5 5h' + (-w + 18) + 'q-5 0 -5 -5z', fill: liquid, 'fill-opacity': 0.75 }, g);
    S('rect', { x: l + 6, y: top + 44, width: 5, height: b - top - 56, rx: 2.5, fill: '#fff', 'fill-opacity': 0.5 }, g);
    S('rect', { x: x - 16, y: top - 13, width: 32, height: 16, rx: 4, fill: cap }, g);
    S('rect', { x: x - 13, y: top - 11, width: 26, height: 3, rx: 1.5, fill: '#fff', 'fill-opacity': 0.35 }, g);
    S('rect', { x: l, y: top + 62, width: w, height: lines.length * 16 + 12, fill: '#fffdf5', stroke: '#cbb98f', 'stroke-width': 1 }, g);
    lines.forEach(function (s, i) { K.txt(g, x, top + 79 + i * 16, s, null, 'fill:#1e293b;font-size:13px;font-weight:' + (i ? 600 : 800)); });
  }

  root.LLLab.register('titration', {
    title: 'Titration: how much acid is in vinegar?',
    mode: 'timed', maxTime: 1800, sound: true, ambient: true,
    controls: [
      { id: 'acid', label: 'In the flask (25.0 cm³)', type: 'select', value: 'hcl', options: [{ v: 'hcl', label: 'Hydrochloric acid' }, { v: 'eth', label: 'Ethanoic acid' }, { v: 'cider', label: 'Cider vinegar (diluted)' }, { v: 'wine', label: 'White wine vinegar (diluted)' }] },
      { id: 'conc', label: 'Concentration of the acid', type: 'range', min: 0.04, max: 0.12, step: 0.002, unit: 'mol/dm³', value: 0.08 }
    ],
    onParams: function (p, inputs) {
      // a vinegar has an unknown concentration; choosing a concentration goes back to ethanoic acid
      if (view.last && view.last.conc !== p.conc && ACIDS[p.acid].bottle) { p.acid = 'eth'; inputs.acid.value = 'eth'; }
      view.last = { conc: p.conc };
      var v = !!ACIDS[p.acid].bottle, box = inputs.conc.parentNode, out = box.querySelector('output');
      if (out) out.textContent = v ? 'unknown' : p.conc.toFixed(3) + ' mol/dm³';
      box.style.opacity = v ? 0.55 : 1;
    },
    actions: [{ id: 'drop', label: 'Add one drop' }, { id: 'again', label: 'Refill and repeat' }],
    canAct: function (s, id) { return id === 'again' ? s.vb > 0 || s.tap > 0 : s.tap === 0 && left(s) > 0; },
    init: function (p, r) {
      // the engine opens long experiments at 20 times real time; a tap needs real time
      if (!view.tuned) { view.tuned = true; var b = btn('.lab-btn[data-icon="⏩"]'); if (b && /20/.test(b.textContent)) b.click(); b = root.document.querySelectorAll('[data-lab="titration"] .lab-tile-l')[1]; if (b) b.textContent = 'Burette now'; }
      view.fall = []; view.seen = 0;
      return fresh(r, 1);
    },
    step: step,
    emptyText: 'Pull the lever to open the tap. Your titres appear here when you record them.',
    say: function (s, p, o) { view.rows = o.rows; return say(s, p, o); },
    act: function (s, id, p) {
      if (id === 'again') { view.fall = []; view.seen = 0; return fresh(s.r, s.run + 1); }
      go(); var n = copy(s); n.drops++; add(n, DROP); return mark(n, p);
    },
    drag: function (s) {
      return [{ id: 'tap', x: leverX(s.tap), y: LY, label: 'Burette tap. Right arrow opens it, left arrow closes it.', value: s.tap, min: 0, max: 90, step: 5, text: s.tap ? s.tap + ' degrees open, ' + flowWord(s.tap) : 'closed',
        toValue: leverT }];
    },
    set: function (s, id, v) { if (v > 0) go(); var n = copy(s); n.tap = v; return n; },
    readings: readings,
    recordHint: 'The titre is ready when the tap is closed and a pink colour stays in the flask.',
    readoutText: function (r) { return r.open ? 'Tap open, ' + r.open + '. ' + (r.stays ? 'The flask stays pink.' : 'The pink still fades.') : 'Tap closed. Run ' + r.run + '. Burette: start ' + r.start.toFixed(2) + ' cm³, now ' + r.end.toFixed(2) + ' cm³. Flask: ' + r.col + '.'; },
    columns: [{ key: 'name', label: 'Acid' }, { key: 'conc', label: 'Concentration (mol/dm³)', dp: 3 }, { key: 'run', label: 'Run', dp: 0 }, { key: 'start', label: 'Start reading (cm³)', dp: 2 }, { key: 'end', label: 'End reading (cm³)', dp: 2 }, { key: 'titre', label: 'Titre (cm³)', dp: 2 }, { key: 'col', label: 'Flask', color: '#A21A63' }],
    tiles: ['start', 'end', 'titre', 'col'],
    graph: { x: 'conc', y: 'titre', xLabel: 'Concentration of the acid (mol/dm³)', yLabel: 'Titre (cm³)', groupBySeries: true, join: false, fit: 'origin', xMax: function () { return 0.12; }, yMax: function () { return 30; }, series: function (p) { return ACIDS[p.acid].name; } },
    challenges: [
      { text: 'Get two concordant titres for the same acid: pale pink both times, and no more than 0.10 cm³ apart.', hint: 'Do a quick rough run first. Next time, slow down to drops 1 cm³ before that volume.', done: 'Two results that agree show that your method can be trusted.',
        test: function (rows) { return pair(rows) >= 0; } },
      { text: 'Record pale pink for two concentrations. Then pick a new one, predict its titre, and stop on the first drop that stays pink, with no rough run.', hint: 'How many cm³ does each 0.010 mol/dm³ need? Run the alkali fast, then change to drops 1 cm³ before your prediction.', done: 'Titre is proportional to concentration, so you knew when to slow down.',
        test: function (rows) { return firstTime(rows); } },
      { text: 'Get two concordant titres for a vinegar and work out its concentration in the flask. Then prove it: titrate a known acid of that concentration.', hint: 'Moles of alkali = 0.100 × titre ÷ 1000. The acid has the same number of moles, in 25.0 cm³.', done: 'The vinegar and the known acid need the same volume. The vinegar in the bottle is 10 times more concentrated than in the flask.',
        test: function (rows) { return matched(rows); } }
    ],
    notes: 'Model: 25 °C, sodium hydroxide 0.100 mol/dm³, 1 drop = 0.05 cm³. The pipette can be wrong by up to 0.05 cm³ and the burette is read to 0.05 cm³, so good titres differ a little. Pale pink means up to about two drops too many. The model leaves out carbon dioxide from the air, which makes a real pink slowly fade, and it counts all the acid in vinegar as ethanoic acid. The two bottles of vinegar are invented examples, not real products.',

    bench: function (g, s, p, ctx) {
      while (g.firstChild) g.removeChild(g.firstChild);
      ctx = ctx || {};
      var clk = ctx.clock || 0, a = ACIDS[p.acid], h = phNow(s, p), col = colour(s, p), lvl = Y0 + (s.start + s.vb) * CM, q = flow(s.tap), empty = left(s) <= 0, pouring = q >= STREAM && !empty && ctx.running, i, d, t;
      d = K.room(g, { clock: clk, win: 478, wy: 20, ww: 138, wh: 92, lean: -110 });
      K.grad(d, 'tit-tap', [[0, '#60a5fa'], [0.5, '#1F6FB2'], [1, '#123f6b']], { v: 1 });
      K.grad(d, 'tit-alk', [[0, '#cfe6fb', 0.95], [0.5, '#eaf5ff', 0.95], [1, '#a9cdef', 0.95]]);
      K.grad(d, 'tit-plume', [[0, HOT, 0.95], [0.55, HOT, 0.6], [1, HOT, 0]], { r: 0.5 });
      K.grad(d, 'tit-brown', [[0, '#5b3415'], [0.35, '#a5662c'], [1, '#4a2810']]);
      K.grad(d, 'tit-clear', [[0, '#c6dcec', 0.9], [0.3, '#f4faff', 0.7], [1, '#a9c5da', 0.9]]);
      K.grad(d, 'tit-green', [[0, '#3c5a35'], [0.35, '#86ab72'], [1, '#2c4427']]);

      // colour card on the wall: words as well as colours
      S('rect', { x: 12, y: 22, width: 122, height: 166, rx: 10, class: 'tit-card', 'stroke-width': 1.5, filter: 'url(#ll-shadow)' }, g);
      K.txt(g, 73, 42, 'In the flask', 'tit-ink', 'font-size:14px;font-weight:800');
      [['colourless', 'acid is left', 0], ['pale pink', 'end point', 0.3], ['bright pink', 'too much', 0.9]].forEach(function (c, k) {
        var y = 54 + k * 44;
        S('path', { d: 'M28 ' + y + 'v10l-8 20q-2 5 3 5h18q5 0 3 -5l-8 -20v-10', fill: mix('#f4f9fd', HOT, c[2]), stroke: '#64748b', 'stroke-width': 1.5 }, g);
        K.txt(g, 52, y + 16, c[0], 'tit-ink', 'font-size:13px;font-weight:800', 'start'); K.txt(g, 52, y + 32, c[1], 'tit-mut', 'font-size:13px', 'start');
      });

      // bottles
      bottle(g, 396, 102, 232, 'url(#tit-clear)', '#d8ecfb', '#1F6FB2', ['Sodium', 'hydroxide', '0.100 mol/dm³']);
      if (a.bottle) {
        // volumetric flask: the vinegar after dilution
        K.shadow(g, 489, 361, 40, 5);
        S('path', { d: 'M484 234v62a33 33 0 0 0 -15 58h40a33 33 0 0 0 -15 -58v-62z', fill: p.acid === 'cider' ? '#f3e3b6' : '#f5f2d2', 'fill-opacity': 0.9 }, g);
        S('path', { d: 'M483 212v84a33 33 0 0 0 -15 59h42a33 33 0 0 0 -15 -59v-84', fill: 'url(#ll-glass)', class: 'glass' }, g);
        S('path', { d: 'M480 234h18', stroke: '#C2410C', 'stroke-width': 2 }, g);
        S('rect', { x: 482, y: 202, width: 14, height: 12, rx: 3, fill: '#1F6FB2' }, g);
        S('rect', { x: 458, y: 312, width: 62, height: 36, rx: 3, fill: '#fffdf5', stroke: '#cbb98f' }, g);
        K.txt(g, 489, 327, 'diluted', null, 'fill:#1e293b;font-size:13px;font-weight:700'); K.txt(g, 489, 343, '10 times', null, 'fill:#1e293b;font-size:13px;font-weight:700');
        bottle(g, 580, 100, 196, p.acid === 'cider' ? 'url(#tit-brown)' : 'url(#tit-green)', p.acid === 'cider' ? '#c98a2c' : '#dfe3a0', p.acid === 'cider' ? '#7c2d12' : '#14532d', p.acid === 'cider' ? ['Cider', 'vinegar', a.label, '? mol/dm³'] : ['White wine', 'vinegar', a.label, '? mol/dm³']);
      } else bottle(g, 540, 108, 214, a.strong ? 'url(#tit-brown)' : 'url(#tit-clear)', a.strong ? '#c48a52' : '#e9f2f8', a.strong ? '#B91C1C' : '#15803D', [a.strong ? 'Hydrochloric' : 'Ethanoic', 'acid', (+p.conc).toFixed(3) + ' mol/dm³']);

      // stand, white tile
      A.stand(g, { x: 158, top: 8, arms: [{ y: 75, to: BX - 11 }, { y: 143, to: BX - 11 }] });
      K.shadow(g, BX, 366, 96, 8);
      S('path', { d: 'M' + (BX - 74) + ' 344h148l12 18h-172z', class: 'tit-tile1' }, g);
      S('path', { d: 'M' + (BX - 86) + ' 362h172v7h-172z', class: 'tit-tile2' }, g);

      // burette
      S('rect', { x: BX - 9, y: 10, width: 18, height: 192, rx: 3, class: 'tit-tube' }, g);
      if (!empty) S('path', { d: 'M' + (BX - 7.5) + ' ' + (lvl - 2) + 'q7.5 5 15 0V200l-4 8h-7l-4 -8z', fill: 'url(#tit-alk)' }, g);
      S('path', { d: 'M' + (BX - 7.5) + ' ' + (lvl - 2) + 'q7.5 5 15 0', fill: 'none', stroke: '#1F6FB2', 'stroke-width': 2 }, g);
      S('path', { d: 'M' + (BX - 9) + ' 8V200l5 9v10M' + (BX + 9) + ' 8V200l-5 9v10', fill: 'none', stroke: '#7aa6c9', 'stroke-width': 1.8 }, g);
      S('rect', { x: BX + 3.5, y: 14, width: 2.5, height: 184, rx: 1.2, fill: '#fff', 'fill-opacity': 0.8 }, g);
      for (t = '', i = 0; i <= 50; i++) t += 'M' + (BX - 9) + ' ' + (Y0 + i * CM).toFixed(1) + 'h' + (i % 10 === 0 ? 11 : i % 5 === 0 ? 8 : 5);
      S('path', { d: t, class: 'tit-tick', 'stroke-width': 0.9 }, g);
      for (i = 0; i <= 50; i += 10) K.txt(g, BX - 18, Y0 + i * CM + 4.5, String(i), 'tit-ink', 'font-size:13px;font-weight:800', 'end');
      [75, 143].forEach(function (y) { S('path', { d: 'M' + (BX - 12) + ' ' + (y - 9) + 'v18M' + (BX + 12) + ' ' + (y - 9) + 'v18', stroke: '#4c5562', 'stroke-width': 5, 'stroke-linecap': 'round' }, g); });
      // tap and jet
      S('path', { d: 'M' + (BX - 4) + ' 228l2 ' + (TIP - 228) + 'h4l2 -' + (TIP - 228) + 'z', fill: '#dcecf9', stroke: '#7aa6c9', 'stroke-width': 1.3 }, g);
      S('rect', { x: BX - 15, y: TY - 9, width: 42, height: 18, rx: 6, fill: '#f8fafc', stroke: '#94a3b8', 'stroke-width': 1.2 }, g);
      var e = hand(s.tap);

      // what falls: a stream, or drops that were counted by the model
      var sway = ctx.running && (q > 0 || s.flash > 0.05), dx = sway ? Math.sin(clk * 8) * 3.5 : 0, lv = 320 - 20 * Math.min(1, s.vb / 40), nr = near(s, p);
      if (s.drops > view.seen) { if (clk) view.fall.push(clk); if (ctx.blip) ctx.blip(760, 0.05, 0.05); }
      view.seen = s.drops;
      view.fall = view.fall.filter(function (b) { return clk - b < 0.26; }).slice(-4);
      if (pouring) S('path', { d: 'M' + BX + ' ' + TIP + 'V' + lv, stroke: '#8fc1ea', 'stroke-width': 1.6 + 2 * q, 'stroke-linecap': 'round' }, g);
      view.fall.forEach(function (b) { var f = (clk - b) / 0.26; S('path', { d: 'M' + BX + ' ' + (TIP + f * f * (lv - TIP) - 6) + 'q5 8 0 11q-5 -3 0 -11z', fill: '#8fc1ea', stroke: '#3f7fb5', 'stroke-width': 1 }, g); });
      if (!pouring && !empty) { t = 1 + 3 * s.acc / DROP; S('ellipse', { cx: BX, cy: TIP + t * 0.8, rx: t, ry: t * 1.25, fill: '#bfe0f7', stroke: '#3f7fb5', 'stroke-width': 0.8 }, g); }

      // flask
      var dark = root.document.documentElement.classList.contains('dark'), base = a.bottle ? '#f8f4e4' : '#f1f7fc', f = S('g', { transform: 'translate(' + dx.toFixed(2) + ' 0) rotate(' + (dx * 0.5).toFixed(2) + ' ' + BX + ' ' + FT + ')' }, g);
      A.flask(f, { x: BX, top: FT, bot: FB, neck: 17, neckH: 24, w: 72, level: lv, col: mix(base, HOT, pinkness(h)), op: dark ? 0.3 + 0.64 * Math.min(1, pinkness(h) * 6) : 0.94,
        inside: function () {
          if (s.flash > 0.02) { var big = Math.max(1 - s.flash, Math.pow(nr, 6)), rx = 13 + 32 * big, ry = 8 + 12 * big; S('ellipse', { cx: BX - dx, cy: lv + ry * 0.8, rx: rx, ry: ry, fill: 'url(#tit-plume)', opacity: Math.min(1, s.flash * 1.1) }, f); }
          S('path', { d: 'M' + (BX - 26) + ' ' + (lv + 9) + 'q26 ' + (6 + dx) + ' 52 0', fill: 'none', stroke: '#fff', 'stroke-width': 1.6, 'stroke-opacity': 0.6 }, f);
        } });

      // handle in front, so that it can always be seen
      S('path', { d: 'M' + TX + ' ' + TY + 'L' + e.x + ' ' + e.y, stroke: '#123f6b', 'stroke-width': 15, 'stroke-linecap': 'round' }, g);
      S('path', { d: 'M' + TX + ' ' + TY + 'L' + e.x + ' ' + e.y, stroke: '#3b8fd6', 'stroke-width': 11, 'stroke-linecap': 'round' }, g);
      S('circle', { cx: TX, cy: TY, r: 9, fill: 'url(#tit-tap)', stroke: '#123f6b', 'stroke-width': 1.2 }, g);
      S('circle', { cx: e.x, cy: e.y, r: 4, fill: '#fff', 'fill-opacity': 0.85 }, g);
      // the lever that turns the tap, in the empty space beside the burette
      var kx = leverX(s.tap), word = flowWord(s.tap);
      S('path', { d: 'M' + (LX - 2) + ' 188Q' + (LX - 4) + ' ' + TY + ' ' + (TX + 9) + ' ' + TY, fill: 'none', stroke: '#64748b', 'stroke-width': 3, 'stroke-linecap': 'round' }, g);
      S('rect', { x: LX - 24, y: 122, width: 164, height: 68, rx: 12, class: 'tit-card', 'stroke-width': 1.5, filter: 'url(#ll-shadow)' }, g);
      S('path', { d: 'M' + LX + ' ' + LY + 'h120', stroke: '#94a3b8', 'stroke-width': 8, 'stroke-linecap': 'round' }, g);
      if (s.tap) S('path', { d: 'M' + LX + ' ' + LY + 'H' + kx, stroke: '#3b8fd6', 'stroke-width': 8, 'stroke-linecap': 'round' }, g);
      S('circle', { cx: kx, cy: LY, r: 12, fill: 'url(#tit-tap)', stroke: '#123f6b', 'stroke-width': 1.5 }, g);
      S('path', { d: 'M' + (kx - 3) + ' ' + (LY - 5) + 'v10M' + (kx + 3) + ' ' + (LY - 5) + 'v10', stroke: '#fff', 'stroke-width': 1.8, 'stroke-linecap': 'round' }, g);
      [['closed', LX], ['drops', LX + 52], ['stream', LX + 106]].forEach(function (w) { K.txt(g, w[1], 182, w[0], word === w[0] ? 'tit-ink' : 'tit-mut', 'font-size:13px;font-weight:' + (word === w[0] ? 800 : 500)); });

      // until the first drop: what is in the burette and what is in the flask
      if (!s.vb) [[300, 46, 148, ['Burette: alkali', '(sodium hydroxide)'], BX + 9, 66], [10, 212, 138, ['Flask: 25.0 cm³ acid', '+ phenolphthalein', '(the indicator)'], BX - 46, 330]].forEach(function (b, k) {
        var H = b[3].length * 17 + 10, x1 = k ? b[0] + b[2] : b[0], y1 = b[1] + H / 2;
        S('path', { d: 'M' + x1 + ' ' + y1 + 'L' + b[4] + ' ' + b[5], stroke: '#0E7490', 'stroke-width': 2 }, g); S('circle', { cx: b[4], cy: b[5], r: 3.5, fill: '#0E7490' }, g);
        S('rect', { x: b[0], y: b[1], width: b[2], height: H, rx: 9, class: 'tit-card', style: 'stroke:#0E7490', 'stroke-width': 1.5 }, g);
        b[3].forEach(function (w, i) { K.txt(g, b[0] + b[2] / 2, b[1] + 18 + i * 17, w, 'tit-ink', 'font-size:13px;font-weight:' + (i ? 600 : 800)); });
      });

      A.pill(g, BX, 385, col, col === 'colourless' ? '#475569' : col === 'pale pink' ? '#15803D' : col === 'pink flash' ? '#A21A63' : '#B91C1C');
      K.txt(g, 348, 389, say(s, p, view), null, 'font-size:14px;font-weight:700;fill:#fff', 'start');
    },

    particles: {
      focus: function (s) { return { x: BX, y: Y0 + (s.start + s.vb) * CM, r: 15 }; },
      title: 'burette scale and ions',
      aria: 'Left: a close-up of the burette scale with the curved liquid surface at eye level. Right: a model of the particles in the flask, where hydroxide ions meet the acid and make water',
      legend: [{ color: '#dc2f2f', label: 'H⁺ from the acid' }, { color: '#2563eb', label: 'OH⁻ from the alkali' }, { color: '#7cc0ea', label: 'Water' }, { color: '#3aa35b', label: 'Rest of the acid' }, { color: '#9a7bea', label: 'Na⁺' }],
      init: function (p, w, h, r) { return { r: r, u: [], oh: [] }; },
      frame: function (P, s, p, dt, w, h, g, cs) {
        var dark = root.document.documentElement.classList.contains('dark'), v = function (n, f) { return (cs && cs.getPropertyValue(n).trim()) || f; }, ink = v('--lab-ink', '#1e293b'), mut = v('--lab-muted', '#64748b');
        var strong = !!ACIDS[p.acid].strong, N = Math.round(conc(p) * 120), ve = veq(conc(p), s.va), ph = phNow(s, p), r = P.r, X0 = 160, X1 = w - (strong ? 12 : 25), i, y;
        /* ---- left: the scale ---- */
        var cur = s.start + s.vb, L = 40, W = 72, M = 152, px = 110;
        g.fillStyle = dark ? 'rgba(200,225,255,.10)' : 'rgba(255,255,255,.9)'; g.fillRect(L, 0, W, h);
        g.fillStyle = dark ? 'rgba(96,165,250,.38)' : 'rgba(147,197,253,.55)';
        g.beginPath(); g.moveTo(L, M - 15); g.quadraticCurveTo(L + W / 2, M + 15, L + W, M - 15); g.lineTo(L + W, h); g.lineTo(L, h); g.closePath(); g.fill();
        g.strokeStyle = '#1F6FB2'; g.lineWidth = 3; g.beginPath(); g.moveTo(L, M - 15); g.quadraticCurveTo(L + W / 2, M + 15, L + W, M - 15); g.stroke();
        g.strokeStyle = ink; g.fillStyle = ink; g.font = 'bold 16px sans-serif'; g.textAlign = 'right'; g.textBaseline = 'middle';
        for (i = Math.max(0, Math.ceil((cur - M / px) * 10)); i <= Math.min(500, (cur + (h - M) / px) * 10); i++) {
          y = M + (i / 10 - cur) * px; g.lineWidth = i % 10 === 0 ? 2.4 : 1.3;
          g.beginPath(); g.moveTo(L + W, y); g.lineTo(L + W - (i % 10 === 0 ? 40 : i % 5 === 0 ? 30 : 19), y); g.stroke();
          if (i % 10 === 0) g.fillText(String(i / 10), L - 6, y);
        }
        g.strokeStyle = '#7aa6c9'; g.lineWidth = 3; g.beginPath(); g.moveTo(L, 0); g.lineTo(L, h); g.moveTo(L + W, 0); g.lineTo(L + W, h); g.stroke();
        g.strokeStyle = '#C0186A'; g.lineWidth = 1.8; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(L - 2, M); g.lineTo(128, M); g.stroke(); g.setLineDash([]);
        g.beginPath(); g.moveTo(125, M); g.quadraticCurveTo(135, M - 11, 145, M); g.quadraticCurveTo(135, M + 11, 125, M); g.fillStyle = '#fff'; g.fill(); g.stroke();
        g.fillStyle = '#C0186A'; g.beginPath(); g.arc(133, M, 3.4, 0, 7); g.fill();
        /* ---- right: the flask ---- */
        g.save(); g.beginPath(); g.rect(152, 0, w - 152, h); g.clip();
        g.fillStyle = mix(dark ? '#16263f' : '#eaf4fc', HOT, pinkness(ph) * 0.55); g.fillRect(152, 0, w - 152, h);
        function spot() { return { x: X0 + 10 + r() * (X1 - X0 - 20), y: 20 + r() * (h - 40), a: r() * 6.28 }; }
        function move(o, v0) { if (!dt) return; o.a += (r() - 0.5) * 0.6; o.x += Math.cos(o.a) * v0 * dt; o.y += Math.sin(o.a) * v0 * dt; if (o.x < X0 || o.x > X1) o.a = Math.PI - o.a; if (o.y < 10 || o.y > h - 10) o.a = -o.a; o.x = Math.max(X0, Math.min(X1, o.x)); o.y = Math.max(10, Math.min(h - 10, o.y)); }
        function ball(x, y0, rad, c, t) {
          var q = g.createRadialGradient(x - rad * 0.35, y0 - rad * 0.4, 1, x, y0, rad); q.addColorStop(0, '#fff'); q.addColorStop(0.35, c); q.addColorStop(1, c);
          g.fillStyle = q; g.beginPath(); g.arc(x, y0, rad, 0, 7); g.fill();
          if (t) { g.fillStyle = '#fff'; g.font = 'bold 11px sans-serif'; g.textAlign = 'center'; g.fillText(t, x, y0 + 0.5); }
        }
        while (P.u.length < N) { var o = spot(); o.h = spot(); o.na = spot(); o.st = 0; P.u.push(o); }
        var want = ph >= PINK ? N : Math.min(N - 1, Math.floor(s.vb / ve * N));
        P.u.forEach(function (o, k) {
          if (k >= want) o.st = 0; else if (o.st === 0) { o.st = dt ? 1 : 2; o.oh = { x: X0 + 20 + r() * 150, y: -10 }; }
          move(o, 22);
          if (o.st !== 1) move(o.h, o.st ? 30 : 48);
          var H = o.st === 0 && !strong ? { x: o.x + 13, y: o.y - 5 } : o.h;
          if (o.st === 1) {
            if (!strong && !o.free) { o.h.x = o.x + 13; o.h.y = o.y - 5; o.free = 1; }
            var ax = o.h.x - o.oh.x, ay = o.h.y - o.oh.y, D = Math.hypot(ax, ay), m = Math.min(D, 260 * dt);
            if (D > 1) { o.oh.x += ax / D * m; o.oh.y += ay / D * m; }
            if (D < 9) { o.st = 2; o.glow = 0.5; }
          }
          if (o.st === 0) o.free = 0;
          g.globalAlpha = 0.72; ball(o.x, o.y, 9, '#3aa35b', o.st || strong ? '−' : ''); if (o.st) { move(o.na, 22); ball(o.na.x, o.na.y, 7, '#9a7bea', '+'); } g.globalAlpha = 1;
          if (o.st === 2) {
            ball(H.x - 7, H.y + 6, 4.5, dark ? '#dbe7f3' : '#f8fafc'); ball(H.x + 7, H.y + 6, 4.5, dark ? '#dbe7f3' : '#f8fafc'); ball(H.x, H.y, 8.5, '#7cc0ea');
            if (o.glow > 0) { o.glow -= dt; g.strokeStyle = 'rgba(245,158,11,' + Math.max(0, o.glow * 2) + ')'; g.lineWidth = 3; g.beginPath(); g.arc(H.x, H.y, 24 - o.glow * 22, 0, 7); g.stroke(); }
          } else { ball(H.x, H.y, 10.5, '#dc2f2f', 'H⁺'); if (o.st === 1) ball(o.oh.x, o.oh.y, 13.5, '#2563eb', 'OH⁻'); }
        });
        var spare = ph < PINK ? 0 : Math.max(1, Math.round((s.vb - ve) / ve * N));
        while (P.oh.length < spare) P.oh.push(spot()); P.oh.length = spare;
        P.oh.forEach(function (q) { move(q, 48); ball(q.x, q.y, 13.5, '#2563eb', 'OH⁻'); });
        g.restore();
        g.strokeStyle = mut; g.lineWidth = 1; g.beginPath(); g.moveTo(151.5, 0); g.lineTo(151.5, h); g.stroke();
        if (ph > BRIGHT) return 'Every acid particle has reacted and a lot of OH⁻ is left over, so the flask is bright pink. This titre is too big.';
        if (ph >= PINK) return s.flash > 0.15 && !STILL ? 'Wait for the flask to mix. Does the pink stay?' : 'The acid has all reacted. A very small amount of spare OH⁻ turns the indicator pink. Read the bottom of the curve.';
        if (s.tap === 0 && s.flash < 0.15) return 'Read the scale at the bottom of the curve, with your eye level with it. Each small line is 0.1 cm³, so you can judge 0.05 cm³.';
        return strong ? 'Each OH⁻ that falls in meets one H⁺ and makes water. Pink shows only where the alkali has not mixed yet.' : 'Most of this weak acid holds on to its H⁺. Each OH⁻ pulls one H⁺ away and makes water, so no acid is missed.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
