/* LearnLattice: Statement of Inquiry guide (interactive parts). No external dependencies. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ── 1. Anatomy highlighter ─────────────────────────────── */
  var anat = $('.anat');
  if (anat) {
    $$('.lg', anat).forEach(function (b) {
      var on = function () { anat.setAttribute('data-active', b.dataset.part); };
      var off = function () { anat.removeAttribute('data-active'); };
      b.addEventListener('mouseenter', on); b.addEventListener('focus', on);
      b.addEventListener('mouseleave', off); b.addEventListener('blur', off);
      b.addEventListener('click', function () {
        anat.getAttribute('data-active') === b.dataset.part ? off() : on();
      });
    });
  }

  /* ── 2. Flip cards ──────────────────────────────────────── */
  $$('.flip').forEach(function (f) {
    f.addEventListener('click', function () {
      var on = f.classList.toggle('flipped');
      f.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  });

  /* ── Copy helper ────────────────────────────────────────── */
  function copy(text, btn) {
    var done = function () { if (!btn) return; var t = btn.textContent; btn.textContent = '✓ Copied'; setTimeout(function () { btn.textContent = t; }, 1400); };
    if (navigator.clipboard && window.isSecureContext) { navigator.clipboard.writeText(text).then(done, done); return; }
    var ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) {} document.body.removeChild(ta); done();
  }
  $$('.ex-copy').forEach(function (b) { b.addEventListener('click', function () { copy(b.dataset.copy, b); }); });

  /* ── 3. Builder ─────────────────────────────────────────── */
  var KC = {
    maths: { Form: 'The shape and underlying structure of something, and how that structure lets us recognise and use it.',
             Logic: 'A way of reasoning: the principles we use to build arguments, justify and reach conclusions.',
             Relationships: 'The connections between quantities, properties, objects, people and ideas.' },
    sci:   { Change: 'A conversion, transformation or movement from one form, state or value to another.',
             Relationships: 'The connections and interactions between properties, organisms, objects and ideas.',
             Systems: 'Sets of interacting or interdependent parts that work together.' }
  };
  var RC = {
    maths: ['Change', 'Equivalence', 'Generalization', 'Justification', 'Measurement', 'Model', 'Pattern', 'Quantity', 'Representation', 'Simplification', 'Space', 'System'],
    sci:   ['Balance', 'Consequences', 'Development', 'Energy', 'Environment', 'Evidence', 'Form', 'Function', 'Interaction', 'Models', 'Movement', 'Patterns', 'Transfer', 'Transformation']
  };
  var GC = {
    'Identities and relationships':        { d: 'Who we are, our health and wellbeing, and how we live together.', care: 'who we are and how we live together' },
    'Orientation in space and time':       { d: 'Discoveries, history, migration and the scale of time and space.', care: 'how people understand their place in time and space' },
    'Personal and cultural expression':    { d: 'Creativity, culture and the ways people express ideas.', care: 'how people create and express ideas' },
    'Scientific and technical innovation': { d: 'How people use science and technology to understand and change the world.', care: 'how we use science and technology to solve problems' },
    'Globalization and sustainability':    { d: 'Shared resources, the environment and interconnected communities.', care: 'how we share and protect the planet' },
    'Fairness and development':            { d: 'Rights, equality, access and opportunity.', care: 'fairness and equal access' }
  };

  var sSubj = $('#bSubject'), sKC = $('#bKC'), rcBox = $('#bRC'), sGC = $('#bGC');
  var chosenRC = [];

  function fillKC() {
    var g = sSubj.value; sKC.innerHTML = '';
    Object.keys(KC[g]).forEach(function (k) { var o = document.createElement('option'); o.value = o.textContent = k; sKC.appendChild(o); });
    rcBox.innerHTML = ''; chosenRC = [];
    RC[g].forEach(function (r, i) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'rcp'; b.textContent = r; b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', function () {
        var idx = chosenRC.indexOf(r);
        if (idx > -1) { chosenRC.splice(idx, 1); } else { if (chosenRC.length >= 3) return; chosenRC.push(r); }
        b.setAttribute('aria-pressed', idx > -1 ? 'false' : 'true'); b.classList.toggle('on', idx === -1);
        update();
      });
      rcBox.appendChild(b);
      if (i === 0 && g === 'maths') { b.click(); }
      if (g === 'sci' && r === 'Energy') { b.click(); }
    });
  }
  function fillGC() {
    Object.keys(GC).forEach(function (k) { var o = document.createElement('option'); o.value = o.textContent = k; sGC.appendChild(o); });
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function update() {
    if (!sKC) return;
    var g = sSubj.value, kc = sKC.value, gc = sGC.value;
    $('#bKCdesc').textContent = KC[g][kc] || '';
    $('#bGCdesc').textContent = (GC[gc] || {}).d || '';
    var r1 = (chosenRC[0] || 'this idea').toLowerCase(), r2 = chosenRC[1] ? chosenRC[1].toLowerCase() : '';
    var care = (GC[gc] || {}).care || '';
    var R1 = r1.charAt(0).toUpperCase() + r1.slice(1);
    var frames = [
      'Understanding ' + r1 + ' helps us ______, which matters for ' + care + '.',
      '______ depends on ' + r1 + (r2 ? ' and ' + r2 : '') + ', and this shapes ' + care + '.',
      R1 + ' reveals how ______, so that people can ______.',
      (kc === 'Systems' ? 'In any system, ' : kc === 'Logic' ? 'Logical reasoning about ' + r1 + ' lets us ' : kc === 'Form' ? 'The form of ______ reveals ' : kc === 'Change' ? 'When ______ changes, ' : 'The relationship between ______ and ______ ') + '______.'
    ];
    $('#bFrames').innerHTML = frames.map(function (f) {
      return '<button type="button" class="frame">' + esc(f).replace(/______/g, '<span class="gap">______</span>') + '</button>';
    }).join('');
    $$('#bFrames .frame').forEach(function (b, i) {
      b.addEventListener('click', function () { var t = $('#chkInput'); t.value = frames[i]; t.focus(); check(); t.scrollIntoView({ behavior: 'smooth', block: 'center' }); });
    });
    // models: examples in the gallery with the same key concept or global context
    var cards = $$('.excard').filter(function (c) { return c.dataset.group === g; });
    var scored = cards.map(function (c) {
      var s = (c.dataset.kc === kc ? 2 : 0) + (c.dataset.gc === gc ? 2 : 0);
      chosenRC.forEach(function (r) { if (c.dataset.text.indexOf(r.toLowerCase()) > -1) s += 1; });
      return { c: c, s: s };
    }).filter(function (x) { return x.s > 0; }).sort(function (a, b) { return b.s - a.s; }).slice(0, 3);
    $('#bModels').innerHTML = scored.length ? scored.map(function (x) {
      var c = x.c;
      return '<a class="model" href="#' + c.id + '"><span>' + esc($('.ex-topic', c).textContent) + ' · Grade ' + c.dataset.grade + '</span>' + esc($('.ex-soi', c).textContent) + '</a>';
    }).join('') : '<p class="bld-hint">No close match yet. Try another global context.</p>';
    $$('#bModels .model').forEach(function (a) {
      a.addEventListener('click', function () { var t = document.getElementById(a.getAttribute('href').slice(1)); if (t) { resetFilters(); setTimeout(function () { t.classList.add('pulse'); setTimeout(function () { t.classList.remove('pulse'); }, 1600); }, 300); } });
    });
    check();
  }
  if (sSubj) {
    fillGC(); fillKC();
    sSubj.addEventListener('change', function () { fillKC(); update(); });
    sKC.addEventListener('change', update); sGC.addEventListener('change', update);
    sGC.value = 'Globalization and sustainability';
    update();
  }

  /* ── 4. Checker ─────────────────────────────────────────── */
  var ALL_CONCEPTS = ['form', 'logic', 'relationship', 'change', 'system', 'equivalen', 'generali', 'justif', 'measure', 'model', 'pattern', 'quantit', 'represent', 'simplif', 'space', 'balance', 'consequence', 'develop', 'energy', 'environment', 'evidence', 'function', 'interact', 'movement', 'move', 'transfer', 'transform'];
  var input = $('#chkInput');
  function check() {
    if (!input) return;
    var t = input.value.trim(), list = $('#chkAuto'), pts = 0, out = [];
    if (!t || /______/.test(t)) {
      list.innerHTML = '<li class="neutral">' + (t ? 'Fill in the gaps (______) to check your statement.' : 'Start typing to see feedback.') + '</li>';
    } else {
      var words = t.split(/\s+/).filter(Boolean).length, low = t.toLowerCase();
      if (words >= 10 && words <= 30) { pts++; out.push(['ok', 'Good length: ' + words + ' words.']); }
      else if (words < 10) out.push(['warn', 'Only ' + words + ' words. Is there a full idea here, with a reason it matters?']);
      else out.push([words > 40 ? 'bad' : 'warn', words + ' words. Could you say it in one sentence of 12–25 words?']);

      if (/\b(students|we|you) (will|should|are going to)\b|\blearn(ing)? (about|how)\b/.test(low)) out.push(['bad', 'Sounds like a learning objective ("students will…"). State the understanding itself.']);
      else { pts++; out.push(['ok', 'Written as an understanding, not an objective.']); }

      if (/\b(19|20)\d\d\b|\bgrade \d|\bunit \d|\byear \d|\bour (school|class)\b|\bthis unit\b/.test(low)) out.push(['bad', 'Mentions a grade, year, unit or place. Statements should transfer beyond one class.']);
      else { pts++; out.push(['ok', 'Not locked to one class, place or time.']); }

      var mine = [sKC ? sKC.value : ''].concat(chosenRC).filter(Boolean).map(function (w) { return w.toLowerCase().slice(0, 6); });
      var hitMine = mine.some(function (w) { return low.indexOf(w) > -1; });
      var hitAny = ALL_CONCEPTS.some(function (w) { return low.indexOf(w) > -1; });
      if (hitMine) { pts++; out.push(['ok', 'Your chosen concepts are visible in the sentence.']); }
      else if (hitAny) { pts++; out.push(['warn', 'Uses concept language, but not the concepts you chose in the builder. Is that intended?']); }
      else out.push(['warn', "No concept words found. That's fine if the concepts clearly shape the meaning, but check."]);

      if (/\b(is|are) (very )?important\b|\bmany (ways|things)\b|\bthings\b|\bstuff\b|\betc\b/.test(low)) out.push(['bad', 'Vague filler ("is important", "many ways", "things"). Say what is actually true.']);
      else { pts++; out.push(['ok', 'No vague filler words.']); }

      var proper = t.split(/\s+/).slice(1).filter(function (w) { return /^[A-Z][a-z]/.test(w) && ['Earth', 'Sun', 'Moon', 'Grade', 'Year', 'Unit', 'MYP', 'I'].indexOf(w.replace(/[^A-Za-z]/g, '')) === -1; });
      if (proper.length) out.push(['warn', 'Contains names (' + proper.slice(0, 3).join(', ') + '). Named people, places or brands can lock a statement to one case.']);
      if (/\?\s*$/.test(t)) out.push(['info', 'Written as a question. The enhanced MYP allows this; a traditional unit planner expects a statement.']);

      list.innerHTML = out.map(function (o) { var ic = { ok: '', warn: '', bad: '', info: 'ℹ️' }[o[0]]; return '<li class="' + o[0] + '">' + ic + ' ' + esc(o[1]) + '</li>'; }).join('');
    }
    var self = $$('.self').filter(function (c) { return c.checked; }).length;
    var total = pts + self;
    $('#chkScore').textContent = total + ' / 10';
    var fill = $('#chkFill'); fill.style.width = (total * 10) + '%';
    fill.style.background = total >= 8 ? 'var(--ll-lime)' : total >= 5 ? 'var(--ll-sun)' : 'var(--ll-coral)';
  }
  if (input) {
    input.addEventListener('input', check);
    $$('.self').forEach(function (c) { c.addEventListener('change', check); });
    $('#chkCopy').addEventListener('click', function (e) { if (input.value.trim()) copy(input.value.trim(), e.currentTarget); });
    check();
  }

  /* ── 5. Example filters ─────────────────────────────────── */
  var state = { group: 'all', grade: 'all', kc: 'all', gc: 'all' };
  var search = $('#exSearch');
  /* six examples first; the button, or a filter that finds fewer, shows the rest */
  var FIRST = 6, allEx = location.hash.indexOf('#ex-') === 0, moreEx = $('#exMore');
  if (moreEx) moreEx.addEventListener('click', function () { allEx = true; applyFilters(); });
  /* the first paint too */
  function applyFilters() {
    var q = search ? search.value.trim().toLowerCase() : '', n = 0;
    $$('.excard').forEach(function (c) {
      var ok = (state.group === 'all' || c.dataset.group === state.group) &&
               (state.grade === 'all' || c.dataset.grade === state.grade) &&
               (state.kc === 'all' || c.dataset.kc === state.kc) &&
               (state.gc === 'all' || c.dataset.gc === state.gc) &&
               (!q || c.dataset.text.indexOf(q) > -1);
      if (ok) n++;
      c.hidden = !ok || (!allEx && n > FIRST);
    });
    if (moreEx) { moreEx.hidden = allEx || n <= FIRST; moreEx.textContent = 'Show all ' + n + ' examples'; }
    var cnt = $('#exCount'); if (cnt) cnt.textContent = 'Showing ' + (allEx ? n : Math.min(n, FIRST)) + ' of ' + $$('.excard').length + ' examples';
    var empty = $('#exEmpty'); if (empty) empty.hidden = n > 0;
  }
  function resetFilters() {
    allEx = true; /* the link that calls this points at one example */
    Object.keys(state).forEach(function (k) { state[k] = 'all'; });
    $$('.exf-row').forEach(function (row) { $$('.exf-chip', row).forEach(function (b) { b.classList.toggle('on', b.dataset.v === 'all'); }); });
    if (search) search.value = '';
    applyFilters();
  }
  $$('.exf-row').forEach(function (row) {
    var key = row.dataset.filter;
    $$('.exf-chip', row).forEach(function (b) {
      b.setAttribute('aria-pressed', b.classList.contains('on') ? 'true' : 'false');
      b.addEventListener('click', function () {
        state[key] = b.dataset.v;
        $$('.exf-chip', row).forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        applyFilters();
      });
    });
  });
  if (search) search.addEventListener('input', applyFilters);
  applyFilters();

  /* ── 6. Print planner ───────────────────────────────────── */
  var pb = $('#printPlanner');
  if (pb) pb.addEventListener('click', function () {
    document.body.classList.add('print-planner');
    var off = function () { document.body.classList.remove('print-planner'); window.removeEventListener('afterprint', off); };
    window.addEventListener('afterprint', off);
    window.print();
    setTimeout(off, 1500);
  });
})();
