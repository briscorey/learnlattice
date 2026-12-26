/* Question Board: a class game for 2 to 6 teams, any topic, one screen and no devices. A team chooses a square, but EVERY team
   writes an answer and every team that is right scores, so nobody waits. Choices stay hidden until the teacher shows them.
   Scores are always worked out from the list of played questions, so Undo reopens the last marking and changes it. */
(function () {
'use strict';
var L = window.LLG, INK = '#1F2A2E', TONE = ['pink', 'blue', 'yellow', 'green', 'orange'], BONUS = 100, SAFE = 100,
  LV = {bronze: [1, 1, 1, 2, 2], silver: [1, 1, 2, 2, 3], gold: [1, 2, 2, 3, 3]}, 
  BODY = ['blob', 'box', 'tall', 'drop', 'cloud', 'ghost', 'bean', 'star'], TOP = ['none', 'horns', 'antennae', 'leaf', 'cat', 'bunny', 'tuft', 'crown'];
/* "Which material…?" makes no sense until the choices are there; "Which planet is nearest to the Sun?" does. Safe side: only these stay open. */
var NEEDS = /\bwhich (?!(is|are|has|part|layer|planet|star|force|tool|particle|waves?|blood|scientist|gas|cells?|organ|element|process|angles?|sides?|direction|way|instrument|letter|box|bulb|three|average|colours?|quadrant|unit|units|state|type|kind|word|store|electromagnetic)\b)|\bwhich (is|are) (true|false|right|correct|the right|the best|a fair|safe|also)\b|\bwhich has the (most|least)\b|\b(of these|following)\b/i;

/* A to D, but 1 to 4 when the choices are letters themselves ("Which letter marks…") */
function tags(q) { return q.opts.some(function (o) { return /\b[A-D]\b/.test(L.text(o.t)); }) ? '1234' : 'ABCD'; }

/* a pair of coordinates, or a fraction and the full stop after it, never breaks over two lines */
function nb(s) { return String(s).replace(/\(([^()<>]{1,7}), ([^()<>]{1,7})\)/g, '($1,&nbsp;$2)').replace(/(<span class="llg-fr">.*?<\/span><\/span>|<span style="display:inline-flex.*?\)<\/span><\/span>)((?:<(em|i) class="llg-v">[^<]*<\/\3>)?[.,?!;:]?)/g, function (m, a, b) { return b ? '<span style="white-space:nowrap">' + m + '</span>' : m; }); }
function start(g) {
  var W = g.W, H = g.H, wide = g.wide, T = g.teams, N = T.length, cats = g.pack.cats, turn = 0, hist = [], fresh = 0, S = {m: 'board'}, sand = null, r = g.rng,
    B = wide ? {x: 22, y: 10, w: 962, h: 436} : {x: 8, y: 6, w: 404, h: 384}, C = wide ? {x: 1000, y: 10, w: 184, h: 436} : {x: 8, y: 396, w: 404, h: 50};
  var plan = LV[g.level] || LV.silver, sq = [];
  plan.forEach(function (l, row) { cats.forEach(function (c, col) { sq.push({c: col, r: row, val: 100 * (row + 1), l: l, q: g.deck.next({cat: c.id, l: l}), by: null}); }); });
  var c2 = r.sample([0, 1, 2, 3, 4], 2); c2.forEach(function (c) { sq[r.int(1, 4) * 5 + c].dbl = true; });
  var lc = r.int(0, 4), last = {c: lc, last: true, q: g.deck.next({cat: cats[lc].id, l: plan[4]})}, swaps = T.map(function () { return 1; });
  T.forEach(function (t) { t.face = function (m) { return L.creature('team' + t.n, {tone: t.tone, body: BODY[(t.n * 3) % 8], top: TOP[1 + t.n % 7], eyes: t.n % 3 + 1, mood: m}); }; });

  /* ── the set: sunburst, curtains, floor, a board with lamps ── */
  var ray = '', i, cx = B.x + B.w / 2, cy = wide ? 240 : 200;
  for (i = 0; i < 24; i += 2) { var a = i * Math.PI / 12, b = a + Math.PI / 12; ray += 'M' + cx + ' ' + cy + 'L' + (cx + 1500 * Math.cos(a)).toFixed(0) + ' ' + (cy + 1500 * Math.sin(a)).toFixed(0) + 'L' + (cx + 1500 * Math.cos(b)).toFixed(0) + ' ' + (cy + 1500 * Math.sin(b)).toFixed(0) + 'z'; }
  var fy = wide ? 508 : 520, lamps = '', per = [], k;
  for (k = 0; k <= 24; k++) { per.push([B.x + B.w * k / 24, B.y - 1], [B.x + B.w * k / 24, B.y + B.h + 1]); } for (k = 1; k < 11; k++) per.push([B.x - 1, B.y + B.h * k / 11], [B.x + B.w + 1, B.y + B.h * k / 11]);
  if (wide) per.forEach(function (p, i) { lamps += '<circle class="qb-lamp" style="animation-delay:-' + (i % 5) * .5 + 's" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="5" fill="#FFF6D2" stroke="' + INK + '" stroke-width="2"/>'; });
  function curtain(x, d) { var s = '<path d="M' + x + ' -400V' + (fy + 26) + (d > 0 ? 'q-30 16-60 0t-60 0-60 0-60 0-60 0-60 0-60 0-60 0-60 0' : 'q30 16 60 0t60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0') + 'V-400z" fill="#F0719F" stroke="' + INK + '" stroke-width="4"/><path d="'; for (var j = 1; j < 9; j++) s += 'M' + (x - d * j * 60) + ' -400V' + (fy + 24); return s + '" stroke="' + INK + '" stroke-width="3" opacity=".45"/>'; }
  g.svg('<rect x="-900" y="-900" width="' + (W + 1800) + '" height="2400" fill="#8FD0E8"/><g class="qb-rays" style="transform-origin:' + cx + 'px ' + cy + 'px"><path d="' + ray + '" fill="#B5E3F0"/></g>' +
    '<path d="M-900 ' + fy + 'H' + (W + 900) + 'V1500H-900z" fill="#F6C68A" stroke="' + INK + '" stroke-width="4"/><path d="M-900 ' + (fy + 34) + 'H' + (W + 900) + 'M-900 ' + (fy + 78) + 'H' + (W + 900) + 'M120 ' + fy + 'v34M420 ' + (fy + 34) + 'v44M700 ' + fy + 'v34M980 ' + (fy + 34) + 'v44M240 ' + (fy + 78) + 'v400M840 ' + (fy + 78) + 'v400" stroke="#C98F4E" stroke-width="3" fill="none"/>' + curtain(-14, 1) + curtain(W + 14, -1) +
    (wide ? '<path d="M' + (B.x + 120) + ' ' + (B.y + B.h) + 'l-26 ' + (fy - B.y - B.h + 20) + 'M' + (B.x + B.w - 120) + ' ' + (B.y + B.h) + 'l26 ' + (fy - B.y - B.h + 20) + '" stroke="' + INK + '" stroke-width="16" stroke-linecap="round"/>' : '') +
    '<rect x="' + (B.x - 7) + '" y="' + (B.y - 7) + '" width="' + (B.w + 14) + '" height="' + (B.h + 14) + '" rx="22" fill="#FBD34D" stroke="' + INK + '" stroke-width="4"/>' + lamps);
  var board = g.div('qb-board', '', B.x + 6, B.y + 6, B.w - 12, B.h - 12), card = g.div('qb-card', '', B.x + 6, B.y + 6, B.w - 12, B.h - 12), side = g.div('qb-side', '', C.x, C.y, C.w, C.h); card.hidden = true;
  var cols = wide ? N : N < 4 ? N : N === 4 ? 2 : 3, tw = wide ? Math.min(290, (W - 32 - (N - 1) * 12) / N) : (404 - (cols - 1) * 6) / cols, th = wide ? 134 : N > 3 ? 90 : 132, tx = wide ? (W - N * tw - (N - 1) * 12) / 2 : 8;
  var pod = T.map(function (t, i) { return g.div('qb-team', '', tx + (i % cols) * (tw + (wide ? 12 : 6)), wide ? 458 : 452 + Math.floor(i / cols) * (th + 5), tw, th); });
  g.el.classList.toggle('qb-many', tw < 215); g.el.classList.toggle('qb-two', !wide && N > 3);

  /* ── scores, from the list of played questions ── */
  function gain(h, t) { return h.last ? (h.marks[t] ? h.set[t] : h.set[t] === SAFE ? 0 : -h.set[t]) : h.marks[t] ? h.sq.val * (h.sq.dbl ? 2 : 1) + (h.who === t ? BONUS : 0) : 0; }
  function score(t) { return hist.reduce(function (s, h) { return Math.max(0, s + gain(h, t)); }, 0); }
  function left() { return sq.filter(function (s) { return !s.by; }).length; }

  function drawBoard() {
    board.innerHTML = (wide ? cats.map(function (c, i) { return '<div class="qb-cat" style="--c:' + L.tones[TONE[i]].wash + ';grid-area:1/' + (i + 1) + '"><span>' + c.name + '</span></div>'; }).join('') : cats.map(function (c, i) { return '<div class="qb-cat" style="--c:' + L.tones[TONE[i]].wash + ';grid-area:' + (i * 2 + 1) + '/1/auto/6"><span>' + c.name + '</span></div>'; }).join('')) +
      sq.map(function (s, k) {
        var at = 'style="--c:' + L.tones[TONE[s.c]].wash + ';--d:' + (s.c + s.r) * 45 + 'ms;grid-area:' + (wide ? (s.r + 2) + '/' + (s.c + 1) : (s.c * 2 + 2) + '/' + (s.r + 1)) + '"';
        if (s.by) return '<div class="qb-done" ' + at + ' role="img" aria-label="Played. ' + s.by.marks.filter(Boolean).length + ' of ' + N + ' teams were right">' + T.map(function (t, i) { return '<i class="' + (s.by.marks[i] ? 'y' : '') + '" style="--t:' + t.col.wash + '"></i>'; }).join('') + '</div>';
        return '<button type="button" class="qb-sq" data-k="' + k + '" ' + at + ' aria-label="' + cats[s.c].name + ', ' + s.val + ' points">' + s.val + '</button>';
      }).join('');
  }
  function cap(i) { return Math.max(500, Math.floor(score(i) / 200) * 100); }
  function drawTeams(moods) {
    T.forEach(function (t, i) {
      var on = S.m !== 'set' && !(S.sq && S.sq.last) && i === turn, e = pod[i]; t.score = score(i); e.className = 'qb-team' + (on ? ' on' : '') + (S.m === 'answer' ? ' mark' : S.m === 'set' ? ' setting' : '') + (S.marks && S.marks[i] ? ' yes' : ''); e.style.setProperty('--c', t.col.wash);
      e.innerHTML = '<div class="qb-face">' + t.face(moods && moods[i] || (S.m === 'answer' ? (S.marks[i] ? 'glad' : 'happy') : on && S.m === 'board' ? 'wow' : 'happy')) + '</div><div class="qb-info"><button type="button" class="qb-name" data-name="' + i + '" title="Change the name">' + L.esc(t.name) + '</button>' +
        (S.m === 'set' ? '<div class="qb-set"><button type="button" data-set="' + i + '" data-by="-100" aria-label="Less for ' + L.esc(t.name) + '"' + (S.set[i] <= SAFE ? ' disabled' : '') + '>' + L.MINUS + '</button><b>' + S.set[i] + '</b><button type="button" data-set="' + i + '" data-by="100" aria-label="More for ' + L.esc(t.name) + '"' + (S.set[i] >= cap(i) ? ' disabled' : '') + '>+</button></div><small>of ' + t.score + '</small>' :
          '<b class="qb-pts' + (t.score > 9999 ? ' long' : '') + '">' + t.score + '</b>' + (S.sq && S.sq.last ? '<small>' + S.set[i] + ' set aside</small>' : '<small class="qb-tok' + (swaps[i] ? '' : ' off') + '">' + (swaps[i] ? '1 swap' : 'no swap') + '</small>')) + '</div>' +
        (S.m === 'answer' ? '<button type="button" class="qb-mark" data-mark="' + i + '" aria-pressed="' + !!S.marks[i] + '" aria-label="' + L.esc(t.name) + ' was right"><i>' + (S.marks[i] ? '✓' : '') + '</i></button>' : on ? '<span class="qb-flag">' + (S.m === 'board' ? 'Choose!' : '+' + BONUS + ' if right') + '</span>' : '');
    });
  }
  /* text as big as the space allows, for the back row */
  function fit(el, hi, lo) { for (var f = hi; f >= lo; f -= 1) { el.style.fontSize = f + 'px'; if (el.scrollHeight <= el.clientHeight + 1 && el.scrollWidth <= el.clientWidth + 1) break; } }
  function key(a, label, main, cls) { return '<button type="button" class="llg-key qb-key' + (main ? ' llg-key--main' : '') + (cls ? ' ' + cls : '') + '" data-a="' + a + '">' + label + '</button>'; }

  function drawCard() {
    var s = S.sq, q = S.q, h = '';
    if (S.m === 'set') h = '<div class="qb-band" style="--c:#CDB6F1"><b>Last question</b><span>about ' + cats[s.c].name + '</span></div><div class="qb-body qb-setup"><p class="qb-q">How sure is your team about <u>' + cats[s.c].name + '</u>?</p><div class="qb-rules"><div style="--c:#ADDCB9"><b>Right</b><span>You gain the points you set aside.</span></div><div style="--c:#F6AC80"><b>Wrong</b><span>You lose them.</span></div><div style="--c:#A6CBEE"><b>100 is safe</b><span>It never costs you a point.</span></div></div></div>';
    else {
      var show = S.m === 'choices' || S.m === 'answer', ans = S.m === 'answer';
      h = '<div class="qb-band" style="--c:' + L.tones[TONE[s.c]].wash + '"><b>' + cats[s.c].name + '</b><span>' + (s.last ? 'Last question' : s.val + ' points') + '</span>' + (s.dbl ? '<em>Double! ' + s.val * 2 + '</em>' : '') + (S.m === 'think' && !s.last ? '<button type="button" data-a="back" title="Wrong square: back to the board" aria-label="Wrong square: back to the board">×</button>' : '') + '</div><div class="qb-body' + (show ? ' has' + (q.pic ? ' pic' : '') : '') + '">' + (q.pic ? '<div class="qb-pic">' + q.pic + '</div>' : '') + '<p class="qb-q">' + nb(q.q) + '</p>' +
        (show ? '<div class="qb-opts">' + q.opts.map(function (o, i) { return '<' + (ans ? 'button type="button" data-why="' + i + '"' : 'div') + ' class="qb-opt' + (ans ? o.ok ? ' ok' : ' dim' : '') + (S.why === i ? ' look' : '') + '"><i>' + (ans && o.ok ? '✓' : tags(q)[i]) + '</i><span>' + nb(o.t) + '</span></' + (ans ? 'button' : 'div') + '>'; }).join('') + '</div>' : '<p class="qb-do"><svg viewBox="0 0 60 44" aria-hidden="true"><g stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"><rect x="3" y="6" width="42" height="32" rx="4" fill="#fff"/><path d="M11 17h18M11 26h12" fill="none"/><path class="qb-pen" d="M30 30l3-9 17-17 7 7-17 17z" fill="#FBE27D"/></g></svg>Every team writes one answer.</p>') +
        (ans ? '<p class="qb-why">' + (S.why != null && !q.opts[S.why].ok ? '<b>' + tags(q)[S.why] + ':</b> ' + (q.opts[S.why].why || 'Not this one.') : '<b>Why?</b> ' + nb(q.x)) + '</p>' : '') + '</div>';
    }
    card.hidden = false; card.innerHTML = h; var bd = card.querySelector('.qb-body'); if (S.m === 'think') fit(bd, wide ? 54 : 34, 18); else if (S.m === 'set') fit(bd, wide ? 40 : 24, 16); else fit(bd, wide ? 38 : 24, wide ? 20 : 13);
  }
  function glass(f) {
    var y = 14 + 44 * (1 - f), h = 44 * (1 - f), w = function (d) { return 2 + 24 * d / 44; }, a = w(58 - y), b2 = 112 - h, c = w(b2 - 68);
    return '<svg viewBox="0 0 76 126" aria-hidden="true"><path d="M' + (38 - a) + ' ' + y + 'H' + (38 + a) + 'L40 60H36z" fill="#F6AC80"/><path d="M' + (38 - Math.max(2, c)) + ' ' + b2 + 'H' + (38 + Math.max(2, c)) + 'L64 112H12z" fill="#F6AC80"/>' + (f > 0 && f < 1 ? '<path d="M38 60V108" stroke="#F6AC80" stroke-width="3"/>' : '') + '<path d="M12 12V16Q14 44 35 60V66Q14 82 12 110V114H64V110Q62 82 41 66V60Q62 44 64 16V12z" fill="rgba(255,255,255,.35)" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/><path d="M6 8H70M6 118H70" stroke="' + INK + '" stroke-width="10" stroke-linecap="round"/></svg>';
  }
  function drawSide() {
    var h = '', n = hist.length, m = S.m, sw = !S.sq || S.sq.last || !swaps[turn] || S.seen ? '' : key('swap', wide ? 'Swap question' : 'Swap'), rounds = Math.floor(n / N);
    if (m === 'board') h = (wide ? '<div class="qb-host"><p>' + (left() ? '<b>' + L.esc(T[turn].name) + '</b>, choose a square!' : 'The board is empty. One more to go!') + '</p>' + L.creature('host', {tone: 'purple', body: 'tall', top: 'tuft', eyes: 2, mood: 'glad', pattern: 'belly'}) + '</div>' : '') + key('last', 'Last question', !left()) + (n ? key('undo', 'Undo points') : '') + (wide && rounds && n % N === 0 && left() ? '<small>Fair time to stop: ' + rounds + (rounds > 1 ? ' turns' : ' turn') + ' each.</small>' : '');
    else if (m === 'set') h = (wide ? '<div class="qb-host"><p>Talk in your team. Then set your points.</p>' + L.creature('host', {tone: 'purple', body: 'tall', top: 'tuft', eyes: 2, mood: 'wow', pattern: 'belly'}) + '</div>' : '') + key('ready', 'All teams ready', true) + (left() ? key('back', wide ? 'Back to board' : 'Back') : '');
    else {
      h = m === 'answer' ? (wide ? '<div class="qb-host"><p>Tap <b>every team</b> that was right.</p>' + L.creature('host', {tone: 'purple', body: 'tall', top: 'tuft', eyes: 2, mood: 'glad', pattern: 'belly'}) + '</div>' : '') + key('give', S.sq.last ? S.marks.some(Boolean) ? 'See the result' : 'No team: finish' : S.marks.some(Boolean) ? 'Give the points' : 'No team this time', true) :
        (wide ? '<div class="qb-glass"></div>' : '') + (m === 'think' ? key('choices', wide ? 'Show choices' : 'Choices', true) : '') + key('answer', wide ? 'Show the answer' : 'Answer', m !== 'think') + sw + key('sand', sand ? '<span class="qb-sec"></span>' : wide ? 'Sand-glass, 30 s' : '30 s');
    }
    side.innerHTML = h; side.classList.toggle('row', !wide); drawSand();
  }
  function drawSand() { var e = side.querySelector('.qb-glass'), s = side.querySelector('.qb-sec'), f = sand ? sand.t / 30 : 1; if (e) { e.innerHTML = glass(Math.max(0, f)); e.classList.toggle('end', !!sand && sand.t <= 0); e.classList.toggle('idle', !sand); } if (s) s.textContent = sand.t > 0 ? Math.ceil(sand.t) + ' s left' : 'Again, 30 s'; }
  function say() {
    var m = S.m, L1 = S.sq && S.sq.last;
    g.say(m === 'board' ? (left() ? L.esc(T[turn].name) + ', choose a square.' : 'Time for the last question.') : m === 'think' ? (S.sq.dbl ? 'Double points for everyone! Talk, then write.' : r2(['Talk quietly. Then write one answer.', 'Pass the pen. A new writer this time.', 'Agree on one answer. Can everyone explain it?'])) : m === 'choices' ? (tags(S.q) === '1234' ? 'Write 1, 2, 3 or 4, and your reason.' : 'Write A, B, C or D, and your reason.') : m === 'answer' ? 'Boards up! Tap every team that was right.' : 'How sure are you? Set some points aside.');
    g.hud('<span class="llg-pill">' + (L1 ? 'Last question' : left() + ' left') + '</span>');
  }
  function r2(a) { return a[hist.length % a.length]; }
  function draw(moods) { fresh = Date.now(); board.classList.toggle('off', S.m !== 'board'); if (S.m === 'board') { card.hidden = true; drawBoard(); } else drawCard(); drawTeams(moods); drawSide(); say(); }

  /* ── moves ── */
  function open(k) {
    var s = sq[k]; if (S.m !== 'board' || g.paused || !s || s.by) return; var btn = board.querySelector('[data-k="' + k + '"]'), x = btn.offsetLeft, y = btn.offsetTop, w = btn.offsetWidth, h = btn.offsetHeight;
    g.sfx('whoosh'); S = {m: NEEDS.test(L.text(s.q.q)) ? 'choices' : 'think', sq: s, q: s.q}; sand = null; draw();
    if (!g.still && card.animate) card.animate([{transformOrigin: '0 0', transform: 'translate(' + x + 'px,' + y + 'px) scale(' + w / card.offsetWidth + ',' + h / card.offsetHeight + ')', opacity: .6}, {transformOrigin: '0 0', transform: 'none', opacity: 1}], {duration: 420, easing: 'cubic-bezier(.2,.8,.3,1.1)'});
    if (s.dbl) g.wait(420).then(function () { if (S.sq !== s) return; g.sfx('win'); g.burst(B.x + B.w / 2, B.y + 60, 26); g.float(B.x + B.w / 2, B.y + 120, 'Double points!', '#B0155F'); });
  }
  function lastQ() { if (S.m !== 'board' || g.paused) return; g.sfx('up'); S = {m: 'set', sq: last, q: last.q, set: T.map(function () { return SAFE; })}; sand = null; draw(); }
  function choices() { if (S.m !== 'think') return; S.m = 'choices'; S.seen = 1; g.sfx('pop'); draw(); }
  function answer() { if (S.m !== 'think' && S.m !== 'choices') return; S.m = 'answer'; S.marks = S.marks || T.map(function () { return false; }); sand = null; g.sfx('up'); draw(); }
  function mark(i) { if (S.m !== 'answer' || i >= N) return; S.marks[i] = !S.marks[i]; g.sfx(S.marks[i] ? 'coin' : 'pop'); drawTeams(); drawSide(); }
  function give() {
    if (S.m !== 'answer') return; var h = {sq: S.sq, q: S.q, marks: S.marks.slice(), who: turn, last: S.sq.last, set: S.set}; hist.push(h); if (h.last) return finish();
    h.sq.by = h; turn = (turn + 1) % N; S = {m: 'board'}; draw(h.marks.map(function (m) { return m ? 'glad' : 'happy'; }));
    h.marks.forEach(function (m, i) { if (m) { var e = pod[i], x = e.offsetLeft + e.offsetWidth / 2, y = e.offsetTop + 34; g.float(x, y, '+' + gain(h, i), '#22693C'); g.burst(x, y, 9); } }); g.sfx(h.marks.some(Boolean) ? 'ok' : 'down');
  }
  function undo() { if (S.m !== 'board' || !hist.length) return; var h = hist.pop(); h.sq.by = null; turn = h.who; S = {m: 'answer', sq: h.sq, q: h.q, marks: h.marks, seen: 1}; g.sfx('down'); draw(); }
  function swap() { if (!S.sq || S.sq.last || !swaps[turn] || S.seen || S.m === 'answer') return; swaps[turn] = 0; S.sq.q = g.deck.next({cat: cats[S.sq.c].id, l: S.sq.l}); S.q = S.sq.q; S.m = NEEDS.test(L.text(S.q.q)) ? 'choices' : 'think'; sand = null; g.sfx('whoosh'); draw(); if (!g.still && card.animate) card.animate([{transform: 'rotateY(90deg)'}, {transform: 'none'}], {duration: 320, easing: 'ease-out'}); }
  function back() { if (S.m === 'set' && !left()) return; S = {m: 'board'}; sand = null; g.sfx('down'); draw(); }
  function ready() { if (S.m !== 'set') return; S.m = NEEDS.test(L.text(S.q.q)) ? 'choices' : 'think'; g.sfx('up'); draw(); }
  function setBy(i, d) { if (S.m !== 'set') return; S.set[i] = Math.max(SAFE, Math.min(cap(i), S.set[i] + d)); g.sfx('tick'); drawTeams(); }
  function finish() {
    var part = cats.map(function () { return [0, 0]; }); T.forEach(function (t, i) { t.score = score(i); });
    hist.forEach(function (h) { var n = h.marks.filter(Boolean).length; part[h.sq.c][0] += n; part[h.sq.c][1] += N; g.log({ok: n * 2 >= N, q: (h.q.pic ? '<span class="qb-rev">' + h.q.pic + '</span>' : '') + h.q.q, a: h.q.a, why: h.q.x, skill: h.q.c}); });
    var weak = -1; part.forEach(function (p, i) { if (p[1] && p[0] < p[1] && (weak < 0 || p[0] / p[1] < part[weak][0] / part[weak][1])) weak = i; }); S = {m: 'over'}; T.forEach(function (t) { t.creature = t.face('glad'); });
    g.end({line: weak < 0 ? 'Every team was right every time.' : hist.every(function (h) { return h.marks.filter(Boolean).length * 2 >= N; }) ? 'At least half the teams were right every time.' : 'The part to look at again: <b>' + cats[weak].name + '</b>.'});
  }
  /* names: tap, type, Enter */
  function rename(i) {
    var b = pod[i].querySelector('.qb-name'), f = L.h('input', 'qb-in'), done = false; f.maxLength = 14; f.value = T[i].name; f.setAttribute('aria-label', 'Team name'); b.replaceWith(f); f.focus(); f.select();
    function save() { if (done) return; done = true; T[i].name = f.value.replace(/[<>&"]/g, '').trim() || 'Team ' + (i + 1); drawTeams(); if (S.m === 'board' || S.m === 'answer') drawSide(); say(); }
    f.addEventListener('blur', save); f.addEventListener('keydown', function (e) { e.stopPropagation(); if (e.key === 'Enter' || e.key === 'Escape') f.blur(); });
  }
  var act = {choices: choices, answer: answer, give: give, undo: undo, swap: swap, back: back, ready: ready, last: lastQ, sand: function () { sand = {t: 30}; g.sfx('tick'); drawSide(); }};
  g.on(g.el, 'click', function (ev) {
    var b = ev.target.closest('button'); if (!b || g.paused || !g.el.contains(b)) return; var d = b.dataset;
    if (!d.mark && !d.set && ev.detail > 1 || Date.now() - fresh < 380) return; /* a double tap must not press what opens under the finger */
    if (d.k) open(+d.k); else if (d.mark) mark(+d.mark); else if (d.set) setBy(+d.set, +d.by); else if (d.name) rename(+d.name); else if (d.why) { S.why = S.why === +d.why ? null : +d.why; drawCard(); } else if (act[d.a]) act[d.a]();
  });
  g.key = function (k, e) { if (e.repeat) return; if (/^[1-6]$/.test(k)) mark(+k - 1); else if (k === 'Enter' && e.target.tagName !== 'BUTTON') { var b = side.querySelector('.llg-key--main'); if (b) b.click(); } };
  g.loop(function (dt) { if (!sand || sand.t <= 0) return; var a = Math.ceil(sand.t); sand.t -= dt; if (sand.t <= 0) { sand.t = 0; g.sfx('ok'); drawSand(); } else if (Math.ceil(sand.t) !== a || wide) drawSand(); });
  var bad = false, made = 0;
  g.bot = function (wrong) {
    if (wrong) bad = true;
    if (S.m === 'board') { if (!left()) lastQ(); else { open(sq.indexOf(r.pick(sq.filter(function (s) { return !s.by; })))); made++; } return true; }
    if (S.m === 'set') { ready(); return true; } if (S.m === 'think') { if (made === 3 && swaps[turn] && !S.sq.last) swap(); else choices(); return true; } if (S.m === 'choices') { answer(); return true; }
    if (S.m === 'answer') { if (bad) bad = false; else S.marks = T.map(function (t, i) { return i === turn || (made + i) % 3 > 0; }); give(); return true; } return false;
  };
  draw(); board.classList.add('in'); g.wait(900).then(function () { board.classList.remove('in'); });
}

document.head.appendChild(L.h('style', '', '.qb-rays{animation:qbTurn 160s linear infinite}@keyframes qbTurn{to{transform:rotate(360deg)}}.qb-lamp{animation:qbLamp 2.5s steps(2) infinite}@keyframes qbLamp{50%{fill:#F6AC80}}' +
  '.qb-board{display:grid;grid-template-columns:repeat(5,1fr);grid-template-rows:66px repeat(5,1fr);gap:7px;padding:8px;border:3px solid #1F2A2E;border-radius:16px;background:#34506B}.qb-cat{display:grid;place-items:center;padding:3px 8px;border:3px solid #1F2A2E;border-radius:12px;background:#FFFDF6;border-bottom:9px solid var(--c);font:700 22px/1.08 "Atkinson Hyperlegible",sans-serif;text-align:center;text-wrap:balance}' +
  '.qb-rev svg{display:block;width:auto;height:6.4em;max-width:100%}.qb-sq{border:3px solid #1F2A2E;border-radius:14px;background:var(--c);font:700 40px/1 Fraunces,serif!important;cursor:pointer;box-shadow:inset 0 -7px 0 rgba(31,42,46,.13),0 3px 0 #1F2A2E;transition:transform .12s}.qb-sq:hover,.qb-sq:focus-visible{transform:translateY(-3px) scale(1.03);z-index:2}.in .qb-sq{animation:qbIn .45s var(--d) cubic-bezier(.2,.9,.3,1.4) both}@keyframes qbIn{from{transform:rotateY(90deg) scale(.6);opacity:0}}' +
  '.qb-done{display:flex;flex-wrap:wrap;align-content:center;justify-content:center;gap:6px;border:2.5px dashed #6F8CA8;border-radius:14px;background:#2B4359}.qb-done i{width:21px;height:21px;border:2.5px solid #6F8CA8;border-radius:50%}.qb-done i.y{border-color:#fff;background:var(--t)}.qb-board.off{visibility:hidden}' +
  '.qb-card{display:flex;flex-direction:column;border:3px solid #1F2A2E;border-radius:16px;background:#fff;overflow:hidden}.qb-band{display:flex;align-items:center;gap:16px;min-height:56px;padding:5px 20px;border-bottom:3px solid #1F2A2E;background:var(--c);font-size:26px}.qb-band b{font-family:Fraunces,serif}.qb-band span{font-weight:700}.qb-band em{margin-left:auto;padding:2px 16px;border:3px solid #1F2A2E;border-radius:99px;background:#FBD34D;font:700 25px/1.25 Fraunces,serif;transform:rotate(-2deg)}.qb-band button{width:44px;height:44px;margin-left:auto;border:2.5px solid #1F2A2E;border-radius:50%;background:#fff;font-size:26px;line-height:1;cursor:pointer}.qb-band em+button{margin-left:0}' +
  '.qb-body{flex:1;min-height:0;display:flex;flex-direction:column;justify-content:center;gap:.55em;padding:12px 26px;overflow:hidden}.llg .qb-q{font:700 1em/1.24 Fraunces,serif;text-align:center;text-wrap:balance}.has .qb-q{font-size:.98em}.qb-pic{display:grid;place-items:center}.qb-pic svg{max-height:150px;max-width:100%}.llg .qb-do{display:flex;align-items:center;justify-content:center;gap:12px;font-size:28px;font-weight:700;color:#3E46A8}.qb-do svg{width:72px}.qb-pen{animation:qbPen 1.6s ease-in-out infinite}@keyframes qbPen{50%{transform:translate(-9px,5px)}}' +
  '.qb-opts{display:grid;grid-template-columns:1fr 1fr;gap:.36em}.qb-opt{display:flex;align-items:center;gap:.45em;min-height:2em;padding:.24em .55em;border:3px solid #1F2A2E;border-radius:16px;background:var(--o);font-size:.8em!important;font-weight:700!important;line-height:1.14;text-align:left}.qb-opt:nth-child(1){--o:#FDEAF3}.qb-opt:nth-child(2){--o:#E4F0FB}.qb-opt:nth-child(3){--o:#FFF6D2}.qb-opt:nth-child(4){--o:#F1E9FD}button.qb-opt{cursor:pointer}.qb-opt>span{text-wrap:balance}.qb-opt i{display:grid;place-items:center;flex:none;width:1.5em;height:1.5em;border:2.5px solid #1F2A2E;border-radius:50%;background:#fff;font-style:normal;font-family:Fraunces,serif}.qb-opt.ok{background:#8FD3A2}.qb-opt.dim{background:#F3F1EC;color:#565E61}.qb-opt.look{background:#FEEBDF;color:#1F2A2E;box-shadow:0 0 0 4px #F6AC80}' +
  '.llg .qb-why{padding:.35em .7em;border-left:9px solid #4FA86A;border-radius:8px;background:#E9F8ED;font-size:.76em;line-height:1.28}.qb-rules{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}.qb-rules div{padding:12px 16px;border:3px solid #1F2A2E;border-radius:18px;background:var(--c);font-size:.64em;line-height:1.24}.qb-rules b{display:block;font:700 1.2em/1.3 Fraunces,serif}.qb-setup u{text-decoration-color:#CDB6F1;text-decoration-thickness:.16em}' +
  '.qb-side{display:flex;flex-direction:column;justify-content:flex-end;gap:10px}.llg .qb-key{font-weight:700}.llg .qb-key.llg-key--main{color:#fff}.qb-key{width:100%;padding:8px 8px!important;font-size:20px!important}.qb-key.llg-key--main{min-height:66px;font-size:22px!important}.qb-side small{padding:4px 8px;border-radius:10px;background:#FFFDF6;font-size:19px;line-height:1.15;text-align:center}.qb-host{flex:1;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-end}.qb-host p{position:relative;z-index:1;padding:9px 11px;border:3px solid #1F2A2E;border-radius:18px;background:#fff;font-size:20px;line-height:1.18;text-align:center;overflow-wrap:anywhere}.qb-host p::after{content:"";position:absolute;left:50%;bottom:-12px;width:18px;height:18px;border:solid #1F2A2E;border-width:0 3px 3px 0;background:#fff;transform:rotate(45deg)}.qb-host .llg-creature{width:min(100%,165px);min-height:0;margin-top:10px;animation:llgBob 2.4s ease-in-out infinite}' +
  '.qb-glass{flex:1;min-height:0;display:grid;place-items:center}.qb-glass svg{height:150px}.qb-glass.idle{opacity:.45}.qb-glass.end svg{animation:qbWob .4s 4}@keyframes qbWob{25%{transform:rotate(-9deg)}75%{transform:rotate(9deg)}}' +
  '.qb-team{display:flex;align-items:center;gap:8px;padding:8px 12px;border:3px solid #1F2A2E;border-radius:20px 20px 10px 10px;background:linear-gradient(var(--c) 0 100%);box-shadow:0 7px 0 #1F2A2E;transition:transform .25s}.qb-face{flex:none;width:92px}.qb-face svg{width:100%;height:auto}.qb-info{flex:1;min-width:0;display:grid;justify-items:start}.qb-name{max-width:100%;padding:3px 6px;margin-left:-6px;border:0;border-bottom:2px dotted #1F2A2E;border-radius:6px 6px 0 0;background:none;font-size:21px!important;font-weight:700!important;line-height:1.1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;cursor:text;text-align:left}.qb-name:hover{background:rgba(255,255,255,.5)}.qb-in{width:100%;padding:2px 6px;border:2.5px solid #1F2A2E;border-radius:8px;background:#fff;color:#1F2A2E;font:700 20px/1.2 "Atkinson Hyperlegible",sans-serif;user-select:text;-webkit-user-select:text}.qb-pts{font:700 46px/1.05 Fraunces,serif}.qb-info small{font-size:19px;line-height:1.1}.qb-tok.off{opacity:.5}' +
  '.qb-team.on{transform:translateY(-8px);box-shadow:0 0 0 5px #fff,0 0 0 8px #1F2A2E,0 14px 0 4px #1F2A2E}.qb-flag{position:absolute;right:8px;top:-17px;padding:2px 12px;border:3px solid #1F2A2E;border-radius:99px;background:#FBD34D;font-size:19px;font-weight:700;line-height:1.2;white-space:nowrap}.qb-mark{position:absolute;inset:-3px;border:0;border-radius:20px;background:none;cursor:pointer}.qb-mark i{position:absolute;right:9px;top:50%;display:grid;place-items:center;width:52px;height:52px;margin-top:-26px;border:3.5px solid #1F2A2E;border-radius:15px;background:#fff;color:#22693C;font:700 42px/1 "Atkinson Hyperlegible",sans-serif}.qb-team.yes{box-shadow:0 0 0 7px #4FA86A,0 9px 0 6px #1F2A2E}.qb-team.yes .qb-mark i{background:#C9F0D3}' +
  '.mark .qb-pts{font-size:38px}.setting .qb-face{width:68px}.qb-many .mark .qb-face,.qb-many .setting .qb-face{display:none}.qb-many .mark .qb-info{padding-left:58px}.qb-many .setting .qb-info{justify-items:center}.qb-set{display:flex;align-items:center;gap:5px}.qb-set b{min-width:72px;font:700 32px/1 Fraunces,serif;text-align:center}.qb-set button{width:46px;height:46px;border:3px solid #1F2A2E;border-radius:14px;background:#fff;font-size:29px;font-weight:700;line-height:1;cursor:pointer}.qb-set button:disabled{opacity:.35}' +
  '.qb-pts.long{letter-spacing:-.06em}.qb-many .qb-face{width:62px}.qb-many .qb-pts{font-size:34px}.qb-many .qb-pts.long{font-size:28px}.qb-many .qb-team{gap:5px;padding:8px}.qb-many .qb-name{font-size:19px!important}.qb-many .qb-mark i{right:auto;left:9px}.qb-many .qb-set b{min-width:64px;font-size:28px}' +
  '.pic.has{display:grid;grid-template-columns:1fr 1.9fr;align-content:center;align-items:center;gap:.4em .8em}.pic .qb-q,.pic .qb-why{grid-column:1/3}.pic .qb-q{order:-1}.pic.has .qb-pic svg{max-height:200px;width:100%}@container (max-width:640px){.qb-board{grid-template-rows:repeat(5,21px 1fr);gap:3px 5px;padding:5px 7px}.qb-cat{display:block;padding:0 9px;border:0;border-radius:6px;background:var(--c);font-size:15.5px;line-height:20px;text-align:left}.qb-sq{border-width:2.5px;border-radius:10px;font-size:23px!important;box-shadow:inset 0 -4px 0 rgba(31,42,46,.13)}.qb-done{gap:3px;border-radius:10px}.qb-done i{width:13px;height:13px;border-width:2px}.qb-band{min-height:46px;gap:9px;padding:3px 10px;font-size:18px}.qb-band em{font-size:17px;padding:2px 9px}.qb-body{padding:8px 12px}.llg .qb-do{font-size:19px}.qb-do svg{width:50px}.has.qb-body .qb-opts{grid-template-columns:1fr}.qb-opt{border-width:2.5px;border-radius:12px;min-height:1.7em;padding:.18em .5em}.qb-rules{grid-template-columns:1fr;gap:8px}.qb-rules div{padding:6px 12px;font-size:.74em}.qb-side.row{flex-direction:row;align-items:center;gap:6px}.row .qb-key,.row .qb-key.llg-key--main{flex:1 1 auto;width:auto;min-height:46px;padding:4px 7px!important;font-size:16.5px!important;white-space:nowrap}' +
  '.qb-team,.qb-many .qb-team{flex-direction:column;gap:0;justify-content:center;padding:4px;border-radius:14px}.qb-face,.qb-many .qb-face{width:44px}.qb-info,.qb-many .mark .qb-info{flex:none;justify-items:center;width:100%;padding:0}.qb-many .mark .qb-face{display:block}.qb-many .qb-info small{display:none}.qb-many .setting small{display:block}.qb-name,.qb-many .qb-name{margin:0;padding:1px 4px;min-height:34px;border-bottom-width:0;font-size:16px!important}.qb-pts,.qb-many .qb-pts{font-size:25px}.qb-info small{font-size:15px}.qb-flag{top:-13px;right:4px;font-size:15px;padding:0 7px;border-width:2.5px}.qb-team.on{transform:none;box-shadow:0 0 0 3px #fff,0 0 0 6px #1F2A2E}.qb-mark i,.qb-many .qb-mark i{width:32px;height:32px;left:auto;right:4px;top:4px;margin:0;font-size:25px}.qb-team.yes{box-shadow:0 0 0 5px #4FA86A}.setting .qb-face,.qb-many .setting .qb-face{display:none}.qb-set{gap:1px}.qb-set b,.qb-many .qb-set b{min-width:42px;font-size:20px}.qb-set button{width:36px;height:42px;font-size:23px}.qb-band span:has(+em){display:none}.qb-band em{white-space:nowrap}.qb-two .qb-team{display:block}.qb-two .qb-face{position:absolute;left:6px;bottom:4px;width:46px!important}.qb-two .qb-pts{margin:4px 0 0 50px}.qb-two .mark .qb-face,.qb-two .setting small{display:none!important}.qb-two .qb-mark i{left:7px!important;right:auto;top:auto;bottom:7px;width:40px;height:40px}.pic.has .qb-pic svg{max-height:130px}}'));

L.game({
  id: 'question-board', name: 'Question Board', grades: '6 to 10', time: '15 to 40 min', tone: 'yellow', packs: true, players: {min: 2, max: 6, start: 4},
  goal: 'One team chooses a square, but every team writes an answer. Every team that is right wins the points.',
  how: ['Choose a square: part and points. The question opens without choices.', 'Talk, write one answer, then hold up your boards.', 'Tap every team that was right. The choosing team gets 100 extra.'],
  levels: {bronze: 'Remember it', silver: 'Use it', gold: 'Think hard'}, keys: 'Enter presses the dark button. 1 to 6 mark the teams.', sky: '#8FD0E8', start: start,
  cover: function (L) {
    var s = '', ray = '', i, V = [100, 200, 300, 400, 500], cr = function (k, x, y, z, o) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + z + ')">' + L.creature(k, o).replace(/<svg[^>]*>|<\/svg>/g, '') + '</g>'; };
    for (i = 0; i < 20; i += 2) { var a = i * Math.PI / 10, b = a + Math.PI / 10; ray += 'M250 190L' + (250 + 700 * Math.cos(a)).toFixed(0) + ' ' + (190 + 700 * Math.sin(a)).toFixed(0) + 'L' + (250 + 700 * Math.cos(b)).toFixed(0) + ' ' + (190 + 700 * Math.sin(b)).toFixed(0) + 'z'; }
    for (i = 0; i < 25; i++) { var x = 76 + (i % 5) * 71, y = 62 + Math.floor(i / 5) * 53, d = i === 7 || i === 13 || i === 16; s += d ? '<rect x="' + x + '" y="' + y + '" width="64" height="46" rx="9" fill="#2B4359" stroke="#6F8CA8" stroke-width="3" stroke-dasharray="6 6"/><circle cx="' + (x + 22) + '" cy="' + (y + 23) + '" r="8" fill="#F5B8D3" stroke="#fff" stroke-width="2.5"/><circle cx="' + (x + 43) + '" cy="' + (y + 23) + '" r="8" fill="#ADDCB9" stroke="#fff" stroke-width="2.5"/>' : '<g' + (i === 18 ? ' transform="rotate(-9 330 240) translate(-8 -10) scale(1.04)"' : '') + '><rect x="' + x + '" y="' + y + '" width="64" height="46" rx="9" fill="' + L.tones[TONE[i % 5]].wash + '" stroke="#1F2A2E" stroke-width="4"/><text x="' + (x + 32) + '" y="' + (y + 32) + '" font-size="24" font-weight="700" text-anchor="middle" font-family="Fraunces,serif" fill="#1F2A2E">' + V[Math.floor(i / 5)] + '</text></g>'; }
    return '<svg viewBox="0 0 500 460" preserveAspectRatio="xMidYMid slice"><rect width="500" height="460" fill="#8FD0E8"/><path d="' + ray + '" fill="#B5E3F0"/><path d="M-5 392H505V465H-5z" fill="#F6C68A" stroke="#1F2A2E" stroke-width="4"/><path d="M120 330l-20 90M380 330l20 90" stroke="#1F2A2E" stroke-width="12" stroke-linecap="round"/><rect x="50" y="36" width="400" height="306" rx="22" fill="#FBD34D" stroke="#1F2A2E" stroke-width="5"/><rect x="64" y="50" width="372" height="278" rx="12" fill="#34506B" stroke="#1F2A2E" stroke-width="4"/>' + s +
      cr('team1', 22, 318, 1.02, {tone: 'pink', body: 'drop', top: 'antennae', mood: 'glad', eyes: 2}) + cr('team2', 138, 334, .92, {tone: 'blue', body: 'bean', top: 'leaf', mood: 'wow', eyes: 3}) + cr('team3', 250, 334, .92, {tone: 'yellow', body: 'box', top: 'cat', mood: 'happy', eyes: 1}) + cr('team4', 358, 318, 1.02, {tone: 'green', body: 'tall', top: 'bunny', mood: 'glad', eyes: 2}) + '</svg>';
  }
});
})();
