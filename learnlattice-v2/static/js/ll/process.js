/* Process animator: step, scrub or play a separation technique. */
(function () {
  var G = '#94a3b8', W = '#38bdf8', S = '#a16207', F = '#f97316';
  var glass = 'fill="none" stroke="' + G + '" stroke-width="3" stroke-linejoin="round"';
  var lbl = function (x, y, t, a) { return '<text x="' + x + '" y="' + y + '" font-size="15" font-weight="700" text-anchor="' + (a || 'start') + '">' + t + '</text>'; };
  var flame = function (x, y) { return '<g><rect x="' + (x - 12) + '" y="' + y + '" width="24" height="40" rx="3" fill="' + G + '"/><path d="M' + x + ' ' + (y - 40) + 'c14 16 12 30 0 40c-12-10-14-24 0-40z" fill="' + F + '"/><path d="M' + x + ' ' + (y - 24) + 'c6 8 6 16 0 24c-6-8-6-16 0-24z" fill="#fde047"/></g>'; };
  var PROC = {
    filtration: { title: 'Filtration', svg:
      '<path d="M40 120h90v120H40z" ' + glass + '/><path d="M43 170h84v67H43z" fill="' + W + '" fill-opacity=".45"/>' +
      '<g fill="' + S + '">' + [55, 70, 88, 105, 118, 62, 96].map(function (x, i) { return '<circle cx="' + x + '" cy="' + (200 + (i % 3) * 12) + '" r="4"/>'; }).join('') + '</g>' + lbl(85, 262, 'sand + water', 'middle') +
      '<path d="M300 90h140l-55 80v30h-30v-30z" ' + glass + '/><path d="M310 96h120l-50 72h-20z" fill="#fef3c7" stroke="#d6b25e" stroke-width="2"/>' +
      '<path d="M330 230l-20 80h160l-20-80z" ' + glass + '/><path d="M355 200h30v30h-30z" ' + glass + '/>' +
      '<g data-step="1"><path d="M130 125 C 200 60 260 70 330 100" fill="none" stroke="' + W + '" stroke-width="6" stroke-opacity=".7"/>' + lbl(205, 70, 'pour slowly', 'middle') + '</g>' +
      '<g data-step="2"><g fill="' + S + '">' + [355, 365, 372, 380, 362, 386, 370].map(function (x, i) { return '<circle cx="' + x + '" cy="' + (150 + (i % 3) * 7) + '" r="4.5"/>'; }).join('') + '</g>' + lbl(445, 150, '← residue (sand)') + '</g>' +
      '<g data-step="3"><circle cx="370" cy="215" r="4" fill="' + W + '"/><circle cx="370" cy="240" r="4" fill="' + W + '"/><path d="M318 285h144l6 22H312z" fill="' + W + '" fill-opacity=".6"/>' + lbl(472, 286, '← filtrate') + lbl(486, 306, '(water)') + '</g>' +
      '<g data-step="4">' + lbl(240, 330, 'Insoluble solid stays behind; the liquid passes through', 'middle') + '</g>',
      steps: ['A mixture of sand and water. Sand does not dissolve, so its grains are mixed through the water.',
        'Pour the mixture into a funnel lined with folded filter paper, sitting in a flask.',
        'The sand grains are too big to fit through the tiny holes in the paper, so they stay behind. This is the residue.',
        'Water molecules are small enough to pass through the holes. The clear liquid collected in the flask is the filtrate.',
        'Filtration separates an insoluble solid from a liquid.'] },
    evaporation: { title: 'Evaporation', svg:
      '<path d="M170 170h220" stroke="' + G + '" stroke-width="5"/><path d="M190 175l-25 120M370 175l25 120M280 175v120" stroke="' + G + '" stroke-width="4"/>' +
      '<path d="M200 168 Q280 210 360 168" ' + glass + '/><path d="M214 172 Q280 198 346 172z" fill="' + W + '" fill-opacity=".5"/>' + lbl(410, 160, 'salt solution') +
      '<g data-step="1">' + flame(280, 255) + lbl(320, 240, 'heat') + '</g>' +
      '<g data-step="2" fill="none" stroke="' + G + '" stroke-width="3" stroke-linecap="round"><path d="M250 150c-10-15 10-25 0-40"/><path d="M280 145c-10-15 10-25 0-40"/><path d="M310 150c-10-15 10-25 0-40"/><text x="280" y="90" text-anchor="middle" font-size="15" font-weight="700" stroke="none" fill="currentColor">water vapour escapes</text></g>' +
      '<g data-step="3" fill="#fff" stroke="#64748b" stroke-width="1.5">' + [250, 266, 282, 298, 312, 274, 290].map(function (x, i) { return '<rect x="' + x + '" y="' + (178 + (i % 2) * 5) + '" width="9" height="9" transform="rotate(' + (i * 17) + ' ' + (x + 4) + ' ' + (182 + (i % 2) * 5) + ')"/>'; }).join('') + '<text x="410" y="200" font-size="15" font-weight="700" stroke="none" fill="currentColor">salt crystals</text></g>',
      steps: ['Salt is dissolved in water: you cannot see it, but it is spread through the solution.',
        'Heat the solution gently in an evaporating basin.',
        'Water evaporates and escapes as vapour. The salt does not evaporate, so the solution gets more concentrated.',
        'When crystals start to appear, stop heating and let the rest evaporate slowly: slower evaporation grows bigger crystals.'] },
    distillation: { title: 'Distillation', svg:
      '<circle cx="110" cy="210" r="55" ' + glass + '/><path d="M100 155v-55h20v55" ' + glass + '/><path d="M62 230a55 55 0 0 0 96 0z" fill="' + W + '" fill-opacity=".5"/>' + lbl(110, 300, 'salty water', 'middle') +
      '<path d="M120 110 L420 190" stroke="' + G + '" stroke-width="18" stroke-linecap="round" stroke-opacity=".35"/><path d="M120 110 L420 190" stroke="' + G + '" stroke-width="5"/>' + lbl(290, 120, 'condenser (cold water jacket)', 'middle') +
      '<path d="M400 205v-30l30 10" stroke="#0ea5e9" stroke-width="3" fill="none"/><path d="M415 220h80v80h-80z" ' + glass + '/>' +
      '<g data-step="1">' + flame(110, 305) + '</g>' +
      '<g data-step="2" fill="none" stroke="' + G + '" stroke-width="2.5" stroke-dasharray="4 6"><path d="M110 150v-30"/><path d="M135 120l60 16"/>' + '<text x="160" y="100" font-size="15" font-weight="700" stroke="none" fill="currentColor">steam rises; salt stays</text></g>' +
      '<g data-step="3"><circle cx="260" cy="153" r="5" fill="' + W + '"/><circle cx="320" cy="169" r="5" fill="' + W + '"/><circle cx="380" cy="185" r="5" fill="' + W + '"/>' + lbl(300, 225, 'vapour cools and condenses', 'middle') + '</g>' +
      '<g data-step="4"><circle cx="430" cy="210" r="4" fill="' + W + '"/><path d="M418 272h74v26h-74z" fill="' + W + '" fill-opacity=".6"/>' + lbl(500, 260, 'pure water') + '</g>',
      steps: ['A flask of salty water. We want to get pure water back out of it.',
        'Heat the flask. The water starts to boil.',
        'Water turns to steam and rises into the condenser. The salt has a much higher boiling point, so it stays in the flask.',
        'Cold water flowing around the condenser cools the steam, and it condenses back into liquid water.',
        'Pure water (the distillate) drips into the beaker. Distillation separates a solvent from a solution.'] },
    chromatography: { title: 'Chromatography', svg:
      '<path d="M200 60v250h160V60" ' + glass + '/><path d="M203 270h154v37H203z" fill="' + W + '" fill-opacity=".35"/>' +
      '<rect x="240" y="70" width="80" height="225" fill="#fff" stroke="#cbd5e1" stroke-width="2"/><path d="M240 250h80" stroke="#334155" stroke-dasharray="4 4"/>' + lbl(330, 254, 'pencil line') +
      '<circle data-step="0" class="is-on" cx="280" cy="250" r="7" fill="#1f2937"/>' + lbl(380, 300, 'solvent') +
      '<g data-step="1"><rect x="240" y="180" width="80" height="90" fill="' + W + '" fill-opacity=".25"/>' + lbl(330, 185, 'solvent rises') + '</g>' +
      '<g data-step="2"><rect x="240" y="90" width="80" height="180" fill="' + W + '" fill-opacity=".25"/><circle cx="280" cy="110" r="8" fill="#2563eb"/><circle cx="280" cy="160" r="8" fill="#db2777"/><circle cx="280" cy="215" r="8" fill="#eab308"/>' + lbl(330, 115, 'blue: travels furthest') + lbl(330, 165, 'pink') + lbl(330, 220, 'yellow: stays lowest') + '</g>' +
      '<g data-step="3">' + lbl(110, 120, 'Rf = distance moved by dye', 'middle') + lbl(110, 142, '÷ distance moved by solvent', 'middle') + '</g>',
      steps: ['A spot of black ink sits on a pencil line near the bottom of the paper. (Pencil, because pen ink would run too.)',
        'The bottom of the paper dips in solvent, just below the line. The solvent soaks up the paper.',
        'The dyes in the ink dissolve and travel with the solvent. Each dye travels a different distance, depending on how soluble it is and how strongly it sticks to the paper.',
        'Measure each spot to calculate its Rf value. The same dye always gives the same Rf in the same solvent, so we can identify it.'] }
  };
  LL.mods.process = function (el) {
    var which = (el.getAttribute('data-process') || 'filtration').split(',');
    var stage = el.querySelector('[data-stage]'), cap = el.querySelector('[data-caption]'), dots = el.querySelector('.ll-proc-dots');
    var prev = el.querySelector('[data-prev]'), next = el.querySelector('[data-next]'), play = el.querySelector('[data-play]'), tabs = el.querySelector('.ll-proc-tabs');
    var title = el.querySelector('[data-proc-title]');
    var cur, i = 0, timer = null;
    function load(name) {
      cur = PROC[name]; i = 0; stopPlay();
      stage.innerHTML = '<svg viewBox="0 0 560 340" role="img" aria-label="' + cur.title + ' diagram">' + cur.svg + '</svg>';
      if (title) title.textContent = cur.title;
      dots.innerHTML = cur.steps.map(function () { return '<i></i>'; }).join('');
      if (tabs) tabs.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-p') === name); });
      show();
    }
    function show() {
      stage.querySelectorAll('[data-step]').forEach(function (g) { g.classList.toggle('is-on', +g.getAttribute('data-step') <= i); });
      cap.textContent = 'Step ' + (i + 1) + ' of ' + cur.steps.length + ': ' + cur.steps[i];
      dots.querySelectorAll('i').forEach(function (d, k) { d.classList.toggle('is-on', k <= i); });
      prev.disabled = i === 0; next.disabled = i === cur.steps.length - 1;
    }
    function stopPlay() { if (timer) clearInterval(timer); timer = null; if (play) { play.textContent = '▶ Play'; play.setAttribute('aria-pressed', 'false'); } }
    prev.addEventListener('click', function () { stopPlay(); if (i > 0) { i--; show(); } });
    next.addEventListener('click', function () { stopPlay(); if (i < cur.steps.length - 1) { i++; show(); } });
    if (play) play.addEventListener('click', function () {
      if (timer) return stopPlay();
      if (i === cur.steps.length - 1) i = -1;
      play.textContent = '⏸ Pause'; play.setAttribute('aria-pressed', 'true');
      var adv = function () { if (i < cur.steps.length - 1) { i++; show(); } else stopPlay(); };
      adv(); timer = setInterval(adv, 3200);
    });
    el.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') next.click(); if (e.key === 'ArrowLeft') prev.click(); });
    if (tabs && which.length > 1) {
      tabs.innerHTML = which.map(function (p) { return '<button type="button" class="ll-btn" data-p="' + p + '" aria-pressed="false">' + PROC[p].title + '</button>'; }).join('');
      tabs.addEventListener('click', function (e) { var b = e.target.closest('[data-p]'); if (b) load(b.getAttribute('data-p')); });
    }
    load(which[0]);
  };
})();
