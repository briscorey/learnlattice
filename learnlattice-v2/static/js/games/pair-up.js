/* Pair Up: matching pairs in a moonlit garden, for one student or 2 to 4 teams, any topic. Each card back is one wing: left wings hold
   a word, a question or a mistake; right wings hold the meaning, the answer or the correction. A pair makes a butterfly, but it
   flies in full colour only when somebody can say WHY the two belong together. Seen cards keep a pencil note, so thinking beats memory. */
(function () {
'use strict';
var L = window.LLG, K = '#1F2A2E';
function P(d, f, w, x) { return '<path d="' + d + '" fill="' + (f || 'none') + '" stroke="' + K + '" stroke-width="' + (w == null ? 3 : w) + '" stroke-linejoin="round" stroke-linecap="round"' + (x ? ' ' + x : '') + '/>'; }
function C(x, y, r, f, w) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"' + (w ? ' stroke="' + K + '" stroke-width="' + w + '"' : '') + '/>'; }
function put(svg, x, y, s) { return svg.replace('<svg ', '<svg x="' + x + '" y="' + y + '" width="' + s + '" height="' + s + '" '); }

/* ── a butterfly, about 110 wide, centred on 0 0 ── */
var UPW = ['M3-4C8-40 40-62 54-46C66-30 44 0 3 2z', 'M3-4C2-46 30-58 44-50C60-40 58-8 3 2z', 'M3-4C16-30 48-54 58-36C62-16 34 4 3 2z'], LOW = ['M3 2C28 0 48 12 42 30C36 46 12 38 3 12z', 'M3 2C30 4 40 16 34 28C36 44 24 52 18 36C10 32 4 20 3 12z', 'M3 2C34-2 52 20 36 34C24 42 8 34 3 12z'];
function wing(sd, a, b, plain) {
  var r = L.rng('w' + sd), i = r.int(0, 2), j = r.int(0, 2), k = r.int(0, 2), s = P(LOW[j], plain ? '#EDE7DA' : b) + P(UPW[i], plain ? '#FBF6EC' : a);
  if (plain) return s; s += C(38, -32, 8, b, 2.5) + C(38, -32, 3, '#fff') + C(24, 22, 6, a, 2.5);
  return s + (k === 0 ? C(22, -16, 4.5, '#fff', 2) + C(50, -22, 2.6, K) : k === 1 ? '<path d="M10-6q14-10 22-6M14-14q10-10 16-10" stroke="' + K + '" stroke-width="2.4" fill="none" stroke-linecap="round"/>' : C(18, -20, 3.4, K) + C(28, -12, 3.4, K) + C(33, 14, 2.6, K));
}
function fly(sd, a, b, plain, still) { var w = wing(sd, a, b, plain); return '<g class="pu-w' + (still ? '' : ' go') + '">' + w + '</g><g transform="scale(-1 1)"><g class="pu-w' + (still ? '' : ' go') + '">' + w + '</g></g>' + '<path d="M-2-18q-4-16-14-20M2-18q4-16 14-20" stroke="' + K + '" stroke-width="2.6" fill="none" stroke-linecap="round"/>' + P('M0-22c6 0 7 8 5 14 3 14 1 30-5 36-6-6-8-22-5-36-2-6-1-14 5-14z', '#7A4A17', 2.6); }
var HUES = [['#F0719F', '#FBE27D'], ['#5FB3E4', '#CDB6F1'], ['#FBC94A', '#F28A5C'], ['#7CD0A0', '#FBE27D'], ['#B58BF0', '#F5B8D3'], ['#F28A5C', '#A6CBEE'], ['#4FC3BC', '#FBE27D'], ['#F3706A', '#FBD3E3'], ['#8F9BF2', '#ADDCB9'], ['#F5B8D3', '#5FB3E4']];

/* ── the pairs, made from the topic's words, questions and usual mistakes ── */
var STOP = ' the a an and of to in is it its are that this for with you your by on or not so as at from can into one two be has have was more less than then there they them which when what where how very same some only each every both all no any do does if between through '.split(' ');
function toks(s) { return (L.text(s).toLowerCase().match(/[a-z]{3,}|\d+/g) || []).map(function (w) { return w.replace(/(ings?|ed|es|s)$/, ''); }).filter(function (w) { return w.length > 1 && STOP.indexOf(w) < 0; }); }
function nums(s) { return L.text(s).match(/\d+(\.\d+)?/g) || []; }
function shares(a, b) { return a.filter(function (x) { return b.indexOf(x) >= 0; }).length; }
function makePairs(g, count, len) {
  var r = g.rng, pack = g.pack, lv = {bronze: 1, silver: 2, gold: 3}[g.level], qs = pack.qs || [], gen = pack.gen || {}, gk = Object.keys(gen), out = [], used = {}, back = {},
    mix = {1: {6: [4, 2, 0], 8: [5, 3, 0], 10: [6, 4, 0]}, 2: {6: [3, 2, 1], 8: [4, 2, 2], 10: [5, 3, 2]}, 3: {6: [2, 2, 2], 8: [3, 3, 2], 10: [4, 3, 3]}}[lv][count];
  var size = function (s) { return L.text(s).length + (String(s).split('llg-fr').length - 1) * 7; }, low = function (s) { return L.text(s).toLowerCase(); }, common = {};
  qs.forEach(function (q) { toks(q.x || '').forEach(function (w, i, a) { if (a.indexOf(w) === i) common[w] = (common[w] || 0) + 1; }); }); Object.keys(common).forEach(function (w) { common[w] = common[w] > qs.length * .2; });
  function key(s) { return toks(s).filter(function (w) { return !common[w]; }); }
  function val(s) { s = L.text(s).replace(/\u2212/g, '-').replace(/\s/g, '').replace(/^[a-z]=/, ''); var m = s.match(/^(-?\d+(?:\.\d+)?)(%|\/(\d+))?$/); return m ? m[1] / (m[3] || (m[2] ? 100 : 1)) : null; } // 1/2, 0.5 and 50% never meet
  function clash(a, b) { var n = val(b); if (n !== null && out.some(function (p) { var z = val(p.b); return z !== null && Math.abs(z - n) < 1e-9; })) return true; return back[low(b)] || out.some(function (p) { return low(p.a) === low(a) || low(p.b) === low(b) || p.kind === 'q' && low(p.b).indexOf(low(b)) >= 0; }); }
  /* a question that makes sense without its choices, and is short enough for a card */
  function plain(q, max) { return !q.pic && q.x && size(q.q) <= max && size(q.a) <= Math.min(60, max) && !/\bthese\b|which one\b|one of\b|which of\b|closest|which (list|sentence|pair|statement)|\bchoose\b|___/i.test(L.text(q.q)); }
  function draw(max) { // one question near this level: from a maker when the topic has them
    for (var i = 0; i < 60; i++) {
      var q, c; if (gk.length && r() < .72) { c = r.pick(gk); q = gen[c](r, i > 40 ? 1 : lv); if (/^\s*(which|one of)/i.test(L.text(q.q))) continue; q = {q: q.q, a: q.a, w: q.w, x: q.x, c: c, made: 1}; }
      else { if (!qs.length) continue; q = r.pick(qs); if (i < 45 && q.l > lv) continue; if (i < 25 && lv > 1 && q.l < lv - 1) continue; }
      if (used[low(q.q)] || !plain(q, max + (i > 40 ? 12 : 0))) continue; return q;
    } return null;
  }
  /* the other reason: a true sentence that belongs to a different pair */
  function other(q) {
    var here = key(q.q + ' ' + q.a + ' ' + q.x), n0 = nums(q.q + ' ' + q.a + ' ' + q.x), i, o, n = size(q.x), pick = null;
    for (i = 0; i < 90; i++) {
      if (q.made) { var c = i < 50 ? q.c : r.pick(gk); o = gen[c](r, lv); if (low(o.x) === low(q.x) || !nums(o.x).some(function (z) { return +z > 1 && n0.indexOf(z) < 0; })) continue; }
      else { o = r.pick(qs); if (!o.x || o === q || o.c === q.c || o.pic || shares(key(o.x), here) || low(o.x).indexOf(low(q.a)) >= 0) continue; }
      if (!pick || Math.abs(size(o.x) - n) < Math.abs(size(pick.x) - n)) pick = o; if (Math.abs(size(pick.x) - n) < 14 + i / 3) break;
    } return pick;
  }
  function why(q, lead) { var o = other(q); return o ? {lead: lead, yes: q.x, no: o.x, tip: size(o.q) < 75 ? 'That is true, but it explains something else: “' + o.q + '”' : 'That is true, but it does not explain this pair. Read both cards again.'} : null; }
  function word(w) {
    var bare = function (s) { return low(s).replace(/^(the|an|a) /, ''); }, q = qs.filter(function (z) { return bare(z.a) === low(w.t) && z.x && !z.pic && size(z.x) < 100; })[0], y = q && why(q, 'They belong together, because');
    if (y) return y;
    var d = toks(w.d + ' ' + w.t), fam = function (z) { return (z.no || []).filter(function (n) { return n.length > 2 && STOP.indexOf(n.toLowerCase()) < 0; }); }, mine = fam(w).sort(function (a, b) { return shares(toks(b), d) - shares(toks(a), d); }).slice(0, 3), m = toks(mine.join(' '));
    if (mine.length < 2) return null;
    var alt = r.shuffle(pack.words).filter(function (z) { var f = fam(z).slice(0, 3); return z !== w && f.length >= 2 && !shares(toks(f.join(' ') + ' ' + z.t), d.concat(m)); })[0]; if (!alt) return null;
    return {lead: 'They belong together, because both make us think of', yes: mine.join(', '), no: fam(alt).slice(0, mine.length).join(', '), tip: 'Those words go with “' + alt.t + '”. Read the meaning again.'};
  }
  var ws = r.shuffle(pack.words || []).filter(function (w) { return size(w.d) <= len; }); if (ws.length < mix[0] + 1) ws = (pack.words || []).slice().sort(function (a, b) { return a.d.length - b.d.length; }).slice(0, mix[0] + 4);
  ws.forEach(function (w) { if (out.length >= mix[0] || clash(w.t, w.d)) return; var y = word(w); if (y) out.push({kind: 'w', a: w.t, b: w.d, y: y, hint: y.yes, q: 'What does “' + w.t + '” mean?', c: 'words'}); });
  var i, q, cs = {};
  for (i = 0; i < 90 && out.length < mix[0] + mix[2]; i++) { // mistakes
    q = draw(len - (len < 70 ? 20 : 26)); if (!q) break; var m = q.w.filter(function (z) { return z[1] && size(z[1]) >= 24 && size(z[1]) <= Math.max(62, len) && size(z[0]) <= (len < 70 ? 15 : 26) && !/^(look|try|check|read) |each step|not right|look again|too (small|big|large)\b|working again/i.test(L.text(z[1])); }); if (!m.length || cs['m' + q.c] && i < 60) continue; m = r.pick(m);
    var ym = why(q, 'The right answer is <b>' + q.a + '</b>, because'); if (!ym || clash(q.q, m[1])) continue; cs['m' + q.c] = 1; used[low(q.q)] = 1; out.push({kind: 'm', a: q.q, bad: m[0], b: m[1], y: ym, q: 'What went wrong? ' + q.q + ' Someone answered: ' + m[0] + '.', ans: L.text(q.a).replace(/\.$/, '') === L.text(q.a) ? q.a + '.' : q.a, tell: m[1], c: q.c});
  }
  for (i = 0; i < 120 && out.length < count; i++) { // questions; two questions that could share an answer never meet
    q = draw(len); if (!q) break; var opt = q.w.map(function (z) { return low(z[0]); }); if (clash(q.q, q.a) || !q.made && cs['q' + q.c] && i < 40) continue;
    if (/^which/i.test(L.text(q.q)) && out.some(function (p) { return p.kind === 'q' && p.c === q.c && opt.indexOf(low(p.b)) < 0; })) continue;
    var yq = why(q, 'This is the answer, because'); if (!yq) continue; cs['q' + q.c] = 1; used[low(q.q)] = 1; out.push({kind: 'q', a: q.q, b: q.a, y: yq, w: q.w, q: q.q, c: q.c});
  }
  for (i = 0; i < ws.length && out.length < count; i++) if (!clash(ws[i].t, ws[i].d)) { var yw = word(ws[i]); if (yw) out.push({kind: 'w', a: ws[i].t, b: ws[i].d, y: yw, hint: yw.yes, q: 'What does “' + ws[i].t + '” mean?', c: 'words'}); }
  return out;
}
var LAB = {w: ['word', 'meaning'], q: ['question', 'answer'], m: ['mistake', 'put it right']};

function start(g) {
  var W = g.W, H = g.H, wide = g.wide, T = g.teams, solo = T.length === 1, turn = 0, busy = true, phase = 'set', num = 16, up = false, cards = [], pairs = [], open = [], turns = 0, done = 0, bright = 0, cur = null, flies = [], t = 0, mid = null, tries = 0;
  if (!wide) num = 12;

  /* ── the garden at night ── */
  function garden() {
    var r = L.rng('garden'), s = '<defs><linearGradient id="pusky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1D2768"/><stop offset=".55" stop-color="#5A4AA3"/><stop offset="1" stop-color="#E58FB1"/></linearGradient></defs><rect x="-600" y="-300" width="' + (W + 1200) + '" height="' + (H + 340) + '" fill="url(#pusky)"/>', i;
    for (i = 0; i < 90; i++) s += C(r.int(-500, W + 500), r.int(-200, H * .6), (1 + r() * 2.2).toFixed(1), '#FFF6D2'); var mx = wide ? 560 : 300, my = wide ? 130 : 110, R = wide ? 84 : 56;
    s += '<circle cx="' + mx + '" cy="' + my + '" r="' + R * 1.45 + '" fill="#FFF6D2" opacity=".16"/>' + C(mx, my, R, '#FFF3C4', 4) + C(mx - R * .35, my - R * .2, R * .16, '#EBD99A') + C(mx + R * .3, my + R * .35, R * .22, '#EBD99A') + C(mx + R * .25, my - R * .45, R * .1, '#EBD99A');
    s += P('M-600 ' + H * .72 + 'Q' + W * .1 + ' ' + H * .5 + ' ' + W * .4 + ' ' + H * .66 + 'T' + W * .95 + ' ' + H * .6 + 'T' + (W + 600) + ' ' + H * .68 + 'V' + (H + 700) + 'H-600z', '#3E4C9C', 4) + P('M-600 ' + H * .84 + 'Q' + W * .25 + ' ' + H * .68 + ' ' + W * .55 + ' ' + H * .8 + 'T' + (W + 600) + ' ' + H * .78 + 'V' + (H + 700) + 'H-600z', '#2F7A73', 4) + P('M-600 ' + H * .94 + 'Q' + W * .3 + ' ' + H * .86 + ' ' + W * .6 + ' ' + H * .92 + 'T' + (W + 600) + ' ' + H * .9 + 'V' + (H + 700) + 'H-600z', '#3F9A68', 4);
    for (i = 0; i < 26; i++) { var x = r.int(-500, W + 500), y = r.int(H * .9, H + 40), h = r.int(14, 30), c = r.pick(['#F5B8D3', '#FBE27D', '#CDB6F1', '#fff']); s += '<path d="M' + x + ' ' + y + 'v-' + h + '" stroke="' + K + '" stroke-width="3"/>' + [0, 1, 2, 3, 4].map(function (k) { return C((x + Math.cos(k * 1.257) * 6).toFixed(1), (y - h + Math.sin(k * 1.257) * 6).toFixed(1), 5, c, 1.8); }).join('') + C(x, y - h, 3.4, '#F6AC80', 1.6); }
    return s;
  }
  /* what grows where a pair of cards was */
  function sprite(i, low, s) {
    var r = L.rng('sp' + i), a = HUES[r.int(0, 9)], k = r.int(0, 3), z = '';
    if (!low) z = k < 2 ? '<path d="M0-62V-34" stroke="' + K + '" stroke-width="3"/><circle r="50" fill="#FBE27D" opacity=".25"/>' + P('M-12-34h24v7h-24zM-12 26h24v7h-24z', '#7A4A17') + P('M-12-27C-38-20-38 20-12 26h24C38 20 38-20 12-27z', a[0]) + '<path d="M-4-27C-14-10-14 10-4 26M4-27C14-10 14 10 4 26" stroke="' + K + '" stroke-width="2.4" fill="none"/>' : k === 2 ? P('M-34 18c-20 0-20-28 2-28 4-24 42-24 46-2 26-8 34 30 8 30z', '#CDB6F1') + '<path d="M-14 6q5 5 10 0M8 6q5 5 10 0" stroke="' + K + '" stroke-width="3" fill="none" stroke-linecap="round"/>' : P('M0-40l11 25 27 3-20 18 5 27L0 19l-23 14 5-27-20-18 27-3z', '#FBE27D') + C(-7, -4, 3.4, K) + C(9, -4, 3.4, K) + '<path d="M-5 5q6 6 12 0" stroke="' + K + '" stroke-width="3" fill="none" stroke-linecap="round"/>';
    else z = k === 0 ? put(L.creature('pug' + i, {mood: 'glad'}), -48, -48, 96) : k === 1 ? '<path d="M0 50Q-8 10 0-14" stroke="' + K + '" stroke-width="10" fill="none"/><path d="M0 50Q-8 10 0-14" stroke="#7CD0A0" stroke-width="5" fill="none"/>' + P('M-3 34c-22 2-30-10-30-18 16-2 28 4 30 18zM-3 28c20 0 28-12 28-20-16 0-26 6-28 20z', '#7CD0A0') + [0, 1, 2, 3, 4, 5].map(function (n) { return '<g transform="translate(0 -20) rotate(' + n * 60 + ')">' + P('M0-6c-14-8-12-28 0-30 12 2 14 22 0 30z', a[0]) + '</g>'; }).join('') + C(0, -20, 10, '#FBE27D', 3) : k === 2 ? P('M-11 46C-6 20-8 4-8-6H8C8 4 6 20 11 46z', '#FFF6D2') + P('M-46 0C-46-38-20-48 0-48S46-38 46 0q-46 14-92 0z', a[0]) + C(-20, -22, 8, '#fff', 2.5) + C(12, -32, 7, '#fff', 2.5) + C(26, -12, 6, '#fff', 2.5) : '<path d="M0 50V0" stroke="' + K + '" stroke-width="10"/><path d="M0 50V0" stroke="#7CD0A0" stroke-width="5"/>' + P('M0 46c-24-4-30-24-26-34 14 4 26 16 26 34zM0 46c24-4 30-24 26-34-14 4-26 16-26 34z', '#7CD0A0') + P('M-26-40l13 12L0-46l13 18 13-12c6 26-4 44-26 44S-32-14-26-40z', a[0]);
    return '<g transform="scale(' + s + ')">' + z + '</g>';
  }
  g.svg(garden());
  for (var f = 0; f < 14; f++) { var fr = L.rng('ff' + f); g.div('pu-ff', '', fr.int(20, W - 20), fr.int(H * .3, H - 20)).style.animationDelay = -fr() * 6 + 's'; }
  var grow = g.svg('<g></g>').firstChild, tree = g.svg(''), field = g.div('pu-field' + (g.level === 'gold' ? ' gold' : ''), '', 0, 0, W, H), air = g.svg('', 'pu-air'), ctl = g.div('pu-ctl', '', wide ? 1006 : 250, wide ? 530 : 566, wide ? 186 : 164);
  /* the butterfly tree on the right (a branch at the foot of a phone) */
  var perch = wide ? [[1052, 452], [1148, 404], [1040, 342], [1144, 292], [1050, 236], [1150, 184], [1044, 130], [1140, 84], [1086, 40], [1180, 480]] : [[30, 594], [70, 610], [110, 592], [150, 610], [190, 592], [230, 612], [270, 592], [310, 610], [350, 592], [392, 610]];
  (function () {
    var s, d, i; if (!wide) { d = 'M-300 622Q100 600 210 616T720 604'; s = ''; } else { d = 'M1098 640C1090 520 1110 400 1096 300S1100 120 1094 60'; s = ''; }
    var b = wide ? perch.map(function (p) { var y = p[1] + 34; return 'M1098 ' + (y + 40) + 'Q' + (p[0] + 1098) / 2 + ' ' + (y + 34) + ' ' + p[0] + ' ' + y; }).join('') : '';
    s = P(d + b, 'none', wide ? 17 : 13) + '<path d="' + d + b + '" fill="none" stroke="#B9794A" stroke-width="' + (wide ? 10 : 7) + '" stroke-linecap="round"/>';
    perch.forEach(function (p, i) { var x = p[0], y = p[1] + (wide ? 34 : 14); s += '<g transform="translate(' + x + ' ' + y + ') scale(' + (wide ? 1 : .55) + ')">' + P('M0 0c-24 6-34-6-36-16 18-4 32 2 36 16zM0 0c24 6 34-6 36-16-18-4-32 2-36 16z', i % 2 ? '#7CD0A0' : '#5FB57C') + '</g>'; });
    tree.innerHTML = '<g class="pu-tree">' + s + '</g>';
  })();

  /* ── choose the cards ── */
  function setup() {
    g.say(solo ? 'Choose your cards.' : 'Choose the cards for your teams.'); var sizes = wide ? [12, 16, 20] : [12, 16];
    field.innerHTML = '<div class="pu-set"><h3>How many cards?</h3><div>' + sizes.map(function (n) { return '<button type="button" class="llg-key" data-n="' + n + '" aria-pressed="' + (n === num) + '">' + n + '</button>'; }).join('') + '</div><h3>How do they lie?</h3><div>' + [['0', 'Face down', 'Find and remember'], ['1', 'Face up', 'Read and think']].map(function (x) { return '<button type="button" class="llg-key pu-way" data-up="' + x[0] + '" aria-pressed="' + (up === (x[0] === '1')) + '"><b>' + x[1] + '</b><small>' + x[2] + '</small></button>'; }).join('') + '</div><button type="button" class="llg-key llg-key--main pu-go" data-go>Open the garden</button></div>';
  }
  var cols, rows, cw, ch, x0, y0;
  function deal() {
    phase = 'play'; cols = wide ? (num === 20 ? 5 : 4) : num === 12 ? 3 : 4; rows = num / cols; var aw = wide ? 984 : 412, ah = wide ? 584 : 556, gap = wide ? 10 : 6; cw = (aw - gap * (cols - 1)) / cols; ch = Math.min(wide ? 184 : 136, (ah - gap * (rows - 1)) / rows); x0 = wide ? 10 : 4; y0 = 6 + (ah - (ch + gap) * rows + gap) / 2;
    pairs = makePairs(g, num / 2, wide ? (num === 20 ? 78 : 95) : num === 12 ? 82 : num === 16 ? 66 : 52); num = pairs.length * 2; var spots = g.rng.shuffle(Array.from({length: cols * rows}, function (_, i) { return i; }));
    cards = []; pairs.forEach(function (p, i) { p.i = i; p.hue = HUES[i % 10]; [0, 1].forEach(function (h) { cards.push({p: p, h: h, at: spots[i * 2 + h], seen: false}); }); }); cards.sort(function (a, b) { return a.at - b.at; });
    field.classList.toggle('sm', cw < 120); field.innerHTML = cards.map(function (c, i) { c.x = x0 + c.at % cols * (cw + gap); c.y = y0 + Math.floor(c.at / cols) * (ch + gap); return '<button type="button" class="pu-c h' + c.h + '" data-i="' + i + '" style="left:' + c.x.toFixed(1) + 'px;top:' + c.y.toFixed(1) + 'px;width:' + cw.toFixed(1) + 'px;height:' + ch.toFixed(1) + 'px;animation-delay:' + (c.at * 35) + 'ms"><span class="pu-in">' + back(c) + face(c) + '</span></button>'; }).join('');
    field.querySelectorAll('.pu-c').forEach(function (e, i) { cards[i].el = e; fit(e.querySelector('.pu-f'), wide ? (num === 12 ? 23 : num === 16 ? 21 : 19.5) : 17); label(cards[i]); });
    grow.innerHTML = cards.map(function (c) { return '<g transform="translate(' + (c.x + cw / 2) + ' ' + (c.y + ch / 2) + ')"><g class="pu-sp">' + sprite(c.at, Math.floor(c.at / cols) >= rows / 2, Math.min(cw, ch) / 128) + '</g></g>'; }).join('');
    if (up) { cards.forEach(function (c) { c.el.classList.add('up'); c.seen = true; label(c); }); } busy = false; tell(); score();
  }
  function back(c) { var w = wing('back', c.h ? '#A9D6F2' : '#F5B8D3', c.h ? '#7CB4E4' : '#E58FB1'); return '<span class="pu-b"><svg viewBox="' + (c.h ? '-2 -66 70 122' : '-68 -66 70 122') + '" aria-hidden="true">' + (c.h ? w : '<g transform="scale(-1 1)">' + w + '</g>') + '</svg><em>' + LAB[c.p.kind][c.h] + '</em><i class="pu-note"></i></span>'; }
  function glue(s) { return String(s).replace(/((?:\d+ ?)?<span class="llg-fr"><span>.*?<\/span><span>.*?<\/span><\/span>[.,?]?)/g, '<span class="pu-nb">$1</span>').replace(/\(([^\s(),]+), ([^\s(),]+)\)/g, '($1,&nbsp;$2)'); }
  function inner(c) { var p = c.p; return glue(c.h ? p.b : p.kind === 'm' ? p.a + '<s><i>wrong:</i> ' + p.bad + '</s>' : p.a); }
  function face(c) { return '<span class="pu-f k-' + c.p.kind + (c.h ? ' b' : ' a') + '"><em>' + LAB[c.p.kind][c.h] + '</em><b>' + inner(c) + '</b></span>'; }
  function fit(e, f) { var b = e.querySelector('b'); if (e.classList.contains('k-w') && e.classList.contains('a')) f *= 1.3; b.style.overflowWrap = 'normal'; for (; f > 13; f -= .5) { b.style.fontSize = f + 'px'; b.style.width = 'min-content'; var w = b.offsetWidth; b.style.width = ''; if (w <= e.clientWidth && e.scrollHeight <= e.clientHeight + 1 && b.offsetHeight + e.querySelector('em').offsetHeight + (wide ? 14 : 8) <= e.clientHeight) return; } b.style.overflowWrap = ''; }
  function label(c) { c.el.setAttribute('aria-label', c.el.classList.contains('up') ? LAB[c.p.kind][c.h] + ': ' + L.text(inner(c)) : LAB[c.p.kind][c.h] + ' card, face down'); }
  function who() { return solo ? '' : T[turn].name + ': '; }
  function tell() { var o = open.length === 1 ? open[0] : null; g.say(who() + (o ? (o.h ? 'What goes with it? Say it, then find it.' : o.p.kind === 'm' ? 'What went wrong? Say it, then find the help.' : 'Say the ' + LAB[o.p.kind][1] + ' first. Then find it.') : up ? 'choose two cards that belong together.'.replace(/^c/, solo ? 'C' : 'c') : (solo ? 'Turn' : 'turn') + ' over one left wing and one right wing.')); }
  function score() {
    g.hud(solo ? '<span class="llg-pill">' + done + ' of ' + pairs.length + ' pairs</span>' : T.map(function (x, i) { return '<span class="llg-pill pu-tm' + (i === turn && phase !== 'end' ? ' on' : '') + '" style="--c:' + x.col.wash + '" title="' + x.name + '">' + x.creature + x.score + '</span>'; }).join(''));
  }

  /* ── turning cards ── */
  function flip(c, on) { c.el.classList.toggle('up', on || up); c.el.classList.toggle('sel', on); if (on) c.seen = true; else if (!up) { c.el.classList.add('seen'); if (g.level !== 'gold') c.el.querySelector('.pu-note').textContent = L.text(inner(c)).split(' ').slice(0, 2).join(' ').slice(0, wide ? 17 : 10) + '…'; } label(c); }
  function shut() { open.forEach(function (c) { flip(c, false); }); open = []; ctl.innerHTML = ''; if (phase === 'miss') { phase = 'play'; pass(); } tell(); }
  function pass() { if (!solo) { turn = (turn + 1) % T.length; score(); } }
  function pick(i) {
    var c = cards[i]; if (!c || busy || g.paused || c.gone) return; if (phase === 'miss') { shut(); return; } if (phase !== 'play') return;
    if (open[0] === c) { if (up) { flip(c, false); open = []; tell(); } return; }
    if (open.length && open[0].h === c.h) { if (up) { flip(open[0], false); open = [c]; flip(c, true); g.sfx('pop'); return tell(); } g.sfx('bump'); c.el.classList.remove('wob'); void c.el.offsetWidth; c.el.classList.add('wob'); g.say('Now a ' + (open[0].h ? 'left' : 'right') + ' wing: the other colour.'); return; }
    var known = c.seen; flip(c, true); g.sfx('pop'); open.push(c); if (open.length < 2) return tell(); turns++; busy = true;
    var a = open[0].h ? open[1] : open[0], b = open[0].h ? open[0] : open[1];
    if (a.p === b.p) { g.wait(up ? 250 : 750).then(function () { explain(a, b); }); return; }
    g.wait(up ? 200 : 700).then(function () {
      var w = a.p.kind === 'q' && b.p.kind === 'q' && a.p.w.filter(function (z) { return L.text(z[0]).toLowerCase() === L.text(b.p.b).toLowerCase(); })[0]; g.sfx('no'); [a, b].forEach(function (c) { c.el.classList.remove('wob'); void c.el.offsetWidth; c.el.classList.add('wob'); });
      if (up || w) {
        if (up) a.p.bad1 = 1; var tip = w ? w[1] : a.p.kind !== b.p.kind ? 'A ' + LAB[a.p.kind][0] + ' card needs ' + (a.p.kind === 'q' ? 'an answer' : a.p.kind === 'w' ? 'a meaning' : 'a card that puts it right') + '.' : b.p.kind === 'w' ? 'This meaning makes us think of: <b>' + (b.p.hint.length < 60 ? b.p.hint : b.p.b) + '</b>. Which word is that?' : b.p.kind === 'q' ? 'Cover the answers. Work out the question first, then look for your answer.' : 'This help does not fit that mistake. Do the question yourself. Where does it go wrong?';
        return g.feedback({ok: false, title: 'Not a pair yet.', why: tip, next: 'Look again'}).then(function () { busy = false; phase = 'miss'; shut(); });
      }
      busy = false; phase = 'miss'; g.say(known ? 'Not a pair. Read both again, then turn them back.' : 'Not a pair this time. Read both, then turn them back.'); ctl.innerHTML = '<button type="button" class="llg-key llg-key--main">Turn back</button>';
    });
  }

  /* ── because … ── */
  function explain(a, b) {
    var p = a.p; phase = 'why'; cur = p; tries = 0; p.opts = g.rng.shuffle([{t: p.y.yes, ok: true}, {t: p.y.no}]); g.sfx('ok'); g.say(who() + 'A pair! Now say why. Which reason fits?');
    mid = g.div('pu-mid', '<div class="pu-two">' + [a, b].map(function (c) { return '<div class="pu-big">' + face(c) + '</div>'; }).join('') + '<svg class="pu-bf" viewBox="-70 -70 140 130" aria-hidden="true">' + fly('p' + p.i, p.hue[0], p.hue[1], true) + '</svg></div><p class="pu-lead">' + p.y.lead + ' …</p><div class="pu-why">' + p.opts.map(function (o, i) { return '<button type="button" data-w="' + i + '"><i>' + (i + 1) + '</i><span>' + o.t + '</span></button>'; }).join('') + '</div>');
    mid.querySelectorAll('.pu-f').forEach(function (e) { fit(e, wide ? 27 : 19); }); a.el.style.visibility = b.el.style.visibility = 'hidden'; var bs = mid.querySelector('button'); if (bs) bs.focus({preventScroll: true}); busy = false;
  }
  function reason(i) {
    if (phase !== 'why' || busy || g.paused || !cur.opts[i] || cur.opts[i].out) return; var o = cur.opts[i], bs = mid.querySelectorAll('.pu-why button'), p = cur; busy = true;
    if (!o.ok) { tries++; o.out = 1; bs[i].classList.add('no'); bs[i].disabled = true; g.no(); g.feedback({ok: false, title: 'That reason belongs to another pair.', why: p.y.tip, next: 'Choose again'}).then(function () { busy = false; }); return; }
    var good = !tries; bs[i].classList.add('ok'); bs.forEach(function (b) { b.disabled = true; }); g.log({ok: good && !p.bad1, q: p.q, a: p.ans || p.b, why: p.kind === 'w' ? '' : (p.tell ? p.tell + ' ' : '') + p.y.yes, skill: p.kind === 'w' ? 'words' : p.c}); done++; if (good) bright++; T[turn].score += good ? 2 : 1;
    var a = solo ? p.hue : [T[turn].col.wash, HUES[(p.i * 3 + 2) % 10][1]], bf = mid.querySelector('.pu-bf'); if (good) { bf.innerHTML = fly('p' + p.i, a[0], a[1], false); bf.classList.add('pop'); g.ok(W / 2, wide ? 150 : 170, solo ? '' : '+2'); } else g.sfx('coin');
    g.wait(good ? 1500 : 1100).then(function () {
      var r = bf.getBoundingClientRect(), q0 = g.pt({clientX: r.left + r.width / 2, clientY: r.top + r.height / 2}); mid.remove(); mid = null; launch(p, q0, a, !good); g.sfx('whoosh');
      cards.forEach(function (c, i) { if (c.p !== p) return; c.gone = 1; c.el.remove(); grow.children[i].firstChild.classList.add('on'); }); open = []; cur = null; score(); return g.wait(700);
    }).then(function () { if (done >= pairs.length) return finale(); phase = 'play'; busy = false; pass(); tell(); });
  }
  function launch(p, q, a, plain) { var e = document.createElementNS('http://www.w3.org/2000/svg', 'g'); e.innerHTML = '<g>' + fly('p' + p.i, a[0], a[1], plain) + '</g>'; air.appendChild(e); flies.push({e: e, x: q.x, y: q.y, x0: q.x, y0: q.y, to: perch[flies.length % 10], u: 0, n: flies.length, plain: plain}); }
  g.loop(function (dt) {
    t += dt; flies.forEach(function (f) {
      f.u = Math.min(1, f.u + dt / 1.7); var v = f.u * f.u * (3 - 2 * f.u), s0 = wide ? 1.5 : 1.1, s1 = (wide ? .92 : .42) * (f.plain ? .85 : 1), x = f.x0 + (f.to[0] - f.x0) * v + Math.sin(v * 9) * 50 * (1 - v) * (wide ? 1 : .4), y = f.y0 + (f.to[1] - f.y0) * v - Math.sin(v * Math.PI) * 90, s = s0 + (s1 - s0) * v;
      if (f.party) { f.pt += dt; var k = Math.min(1, f.pt), an = t * .9 + f.n * 6.283 / flies.length; x += (W / 2 + Math.cos(an) * W * (wide ? .3 : .34) - x) * k; y += (H * .46 + Math.sin(an) * H * .24 + Math.sin(t * 4 + f.n) * 12 - y) * k; s += ((wide ? 1.5 : .95) - s) * k; }
      f.e.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + (y + Math.sin(t * 2 + f.n) * 2).toFixed(1) + ') scale(' + s.toFixed(3) + ') rotate(' + (Math.sin(t * 1.4 + f.n) * 5).toFixed(1) + ')');
    });
  });
  function finale() {
    phase = 'end'; score(); flies.forEach(function (f) { f.party = 1; f.pt = 0; }); g.sfx('win'); g.say('Every pair is found. Look at them go!'); g.burst(W / 2, H / 2, 24);
    g.wait(3400).then(function () { g.end({line: (solo ? 'You found ' + pairs.length + ' pairs in ' + turns + ' turns. ' : 'A pair is 1 point. The right reason first time is 1 more. ') + bright + ' of ' + pairs.length + ' butterflies fly in full colour.', pic: '<svg viewBox="-70 -70 140 130">' + fly('p1', '#F0719F', '#FBE27D', false) + '</svg>'}); });
  }

  g.on(field, 'click', function (e) {
    var b = e.target.closest('button'), d = b && b.dataset; if (!b) { if (phase === 'miss') shut(); return; } if (g.paused) return;
    if (d.n) { num = +d.n; g.sfx('tick'); setup(); } else if (d.up) { up = d.up === '1'; g.sfx('tick'); setup(); } else if ('go' in d) deal(); else if (d.i) pick(+d.i);
  });
  g.on(ctl, 'click', function (e) { if (e.target.closest('button') && phase === 'miss' && !busy && !g.paused) shut(); });
  g.on(g.el, 'click', function (e) { var b = e.target.closest('[data-w]'); if (b) reason(+b.dataset.w); });
  g.key = function (k) { if (phase === 'why' && /^[12]$/.test(k)) reason(+k - 1); else if (phase === 'miss' && k === 'Escape') shut(); };
  g.bot = function (wrong) {
    if (phase === 'set') { if (T.length > 2) num = wide ? 20 : 16; deal(); return true; } if (busy || phase === 'end') return false; if (phase === 'miss') { shut(); return true; }
    if (phase === 'why') { reason(cur.opts.findIndex(function (o) { return !!o.ok === !wrong; })); return true; }
    if (!open.length) { pick(cards.findIndex(function (c) { return !c.gone && !c.h; })); return true; }
    pick(cards.findIndex(function (c) { return !c.gone && c.h && (c.p === open[0].p) === !wrong; })); return true;
  };
  g.pairs = function () { return pairs; }; setup();
}

document.head.appendChild(L.h('style', '', '.pu-nb{white-space:nowrap}.pu-air{pointer-events:none;z-index:12}.pu-w.go{animation:puFlap .5s ease-in-out infinite alternate}@keyframes puFlap{to{transform:scaleX(.62)}}.pu-ff{width:9px;height:9px;border-radius:50%;background:#FFF3A0;box-shadow:0 0 14px 6px rgba(255,240,140,.7);pointer-events:none;animation:puFf 6s ease-in-out infinite}@keyframes puFf{25%{transform:translate(26px,-30px);opacity:.3}50%{transform:translate(-14px,-52px);opacity:1}75%{transform:translate(-34px,-18px);opacity:.2}}' +
  '.pu-c{position:absolute;padding:0;border:0;background:none;perspective:900px;cursor:pointer;animation:puDeal .45s cubic-bezier(.2,1.3,.4,1) both}@keyframes puDeal{from{transform:translateY(60px) scale(.6);opacity:0}}.pu-c.wob{animation:puWob .4s}@keyframes puWob{25%{transform:translateX(-7px) rotate(-1.5deg)}60%{transform:translateX(6px) rotate(1.5deg)}}.pu-in{position:absolute;inset:0;transform-style:preserve-3d;transition:transform .42s}.pu-c.up .pu-in{transform:rotateY(180deg)}.pu-c:not(.up):hover .pu-in{transform:translateY(-4px) rotateY(12deg)}' +
  '.pu-b,.pu-f{position:absolute;inset:0;overflow:hidden;border:3.5px solid #1F2A2E;border-radius:18px;backface-visibility:hidden;-webkit-backface-visibility:hidden;box-shadow:0 5px 0 rgba(20,26,60,.55)}.pu-b{background:radial-gradient(circle at 50% 50%,rgba(255,255,255,.17) 0 3px,transparent 3.6px) 0 0/26px 26px,#6B56B8}.h1 .pu-b{background:radial-gradient(circle at 50% 50%,rgba(255,255,255,.17) 0 3px,transparent 3.6px) 0 0/26px 26px,#2E6BA8}.pu-b svg{position:absolute;top:1%;height:86%;right:0}.h1 .pu-b svg{right:auto;left:0}.pu-b em{position:absolute;left:0;right:0;bottom:0;padding:2px 12px 5px;color:#fff;font-style:normal;font-weight:700;font-size:18px;line-height:1.2;text-align:left}.h1 .pu-b em{text-align:right}.pu-note{position:absolute;top:8px;left:9px;display:none;padding:2px 9px;border:2px solid #1F2A2E;border-radius:4px 10px 10px 10px;background:#FFF6D2;font-size:16px;font-weight:700;font-style:normal;line-height:1.2;transform:rotate(-3deg)}.h1 .pu-note{left:auto;right:9px;border-radius:10px 4px 10px 10px;transform:rotate(3deg)}.seen .pu-note{display:block}.gold .seen .pu-note{width:22px;height:26px;padding:0}' +
  '.pu-f{display:flex;flex-direction:column;align-items:center;gap:3px;background:#FFFDF6;transform:rotateY(180deg)}.pu-f>em{flex:none;align-self:stretch;padding:2px 10px;border-bottom:2.5px solid #1F2A2E;font-style:normal;font-weight:700;font-size:16px;line-height:1.25;text-align:center}.pu-f.a>em{background:#F5B8D3}.pu-f.b>em{background:#A6CBEE}.pu-f.k-m.a>em{background:#F6AC80}.pu-f.k-m.b>em{background:#ADDCB9}.pu-f b{margin:auto 0;width:100%;padding:0 9px;font-size:20px;font-weight:700;line-height:1.18;text-align:center;overflow-wrap:break-word}.pu-f.k-w.a b{font-family:Fraunces,Georgia,serif}.pu-f s{display:block;width:fit-content;margin:3px auto 0;padding:0 9px;border-radius:8px;background:#F9CDB3;text-decoration:none}.pu-f s>i:first-child{font-style:normal;font-weight:400;font-size:.86em}.sm .pu-f s>i:first-child{display:none}.sm .pu-f s{padding:0 2px}.pu-c.sel .pu-f{box-shadow:0 0 0 5px #FBE27D,0 5px 0 5px rgba(20,26,60,.55)}' +
  '.pu-mid{position:absolute;inset:0;z-index:15;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:6px 60px 118px}.pu-mid::before{content:"";position:absolute;inset:-700px;z-index:-1;background:rgba(20,24,70,.72)}.pu-two{position:relative;display:flex;gap:120px;animation:puIn .5s cubic-bezier(.2,1.2,.4,1)}@keyframes puIn{from{transform:scale(.5);opacity:0}}.pu-big{position:relative;width:390px;height:226px}.pu-big .pu-f{transform:none}.pu-bf{position:absolute;left:50%;top:50%;width:190px;margin:-96px 0 0 -95px;overflow:visible}.pu-bf.pop{animation:puPop .6s cubic-bezier(.2,1.8,.4,1)}@keyframes puPop{from{transform:scale(.4) rotate(-20deg)}}.llg .pu-lead{color:#fff;font:700 27px/1.25 Fraunces,Georgia,serif;text-align:center}.pu-lead b{color:#FBE27D}.pu-why{display:grid;grid-template-columns:1fr 1fr;gap:16px;width:min(100%,1000px)}.pu-why button{display:flex;align-items:center;gap:13px;min-height:92px;padding:10px 18px;border:3.5px solid #1F2A2E;border-radius:20px;background:#fff;font-size:22px;font-weight:700;line-height:1.22;text-align:left;cursor:pointer;box-shadow:0 5px 0 #1F2A2E}.pu-why button:not(:disabled):hover{background:#FFF6D2}.pu-why button>i{display:grid;place-items:center;flex:none;width:36px;height:36px;border:2.5px solid #1F2A2E;border-radius:50%;background:#FBE27D;font-style:normal;font-size:19px}.pu-why .ok{background:#ADDCB9}.pu-why .no{background:#F6AC80;opacity:.6}' +
  '.pu-set{position:absolute;left:50%;top:50%;display:grid;justify-items:center;gap:15px;width:min(640px,94%);padding:28px 30px 32px;transform:translate(-50%,-50%);border:4px solid #1F2A2E;border-radius:30px;background:#FFFDF6;box-shadow:9px 9px 0 rgba(20,26,60,.6)}.pu-set h3{font-size:29px}.pu-set>div{display:flex;flex-wrap:wrap;justify-content:center;gap:14px}.pu-set .llg-key{min-width:104px}.pu-set [data-n]{font-size:28px!important}.pu-way{flex-direction:column;gap:2px!important;min-width:220px!important}.pu-way small{font-size:17px;font-weight:400}.llg .pu-go,.llg .pu-ctl .llg-key--main{color:#fff;font-weight:700}.pu-go{margin-top:8px;min-width:260px!important}.pu-ctl{z-index:9;display:grid;justify-items:center}.pu-sp{transform:scale(0);transition:transform .7s cubic-bezier(.2,1.7,.4,1)}.pu-sp.on{transform:none}.pu-tm{padding:.1em .6em .1em .2em;opacity:.75}.pu-tm svg{width:1.7em}.pu-tm.on{background:var(--c);opacity:1;box-shadow:0 0 0 2px #1F2A2E}' +
  '@container (max-width:640px){.pu-b,.pu-f{border-width:2.5px;border-radius:13px}.pu-b em{padding:1px 7px 3px;font-size:14.5px}.pu-note{top:5px;left:5px;padding:1px 5px;font-size:13px}.h1 .pu-note{right:5px}.pu-f>em{padding:0 4px;font-size:13px;border-bottom-width:2px}.pu-f b{padding:0 4px;line-height:1.13}.pu-mid{justify-content:flex-start;padding:82px 8px 8px;gap:10px}.pu-two{gap:12px}.pu-big{width:190px;height:190px}.pu-bf{top:-58px;width:120px;margin:-40px 0 0 -60px}.llg .pu-lead{font-size:20px}.pu-why{grid-template-columns:1fr;gap:10px}.pu-why button{min-height:64px;padding:7px 12px;font-size:18px}.pu-why button>i{width:30px;height:30px;font-size:16px}.pu-set{padding:18px 12px 22px;gap:11px}.pu-set h3{font-size:23px}.pu-set>div{gap:8px}.pu-set .llg-key{min-width:80px}.pu-way{min-width:168px!important}.pu-way small{font-size:15px}.pu-ctl .llg-key{min-height:46px;font-size:18px!important}}'));

L.game({
  id: 'pair-up', name: 'Pair Up', grades: '6 to 10', time: '10 min', tone: 'purple', packs: true, players: {min: 1, max: 4, start: 1, one: 'One student', label: 'Players'},
  goal: 'Two cards that belong together make a butterfly. Say why they match, and it flies in full colour.',
  how: ['Turn over one left wing. Say what its partner is.', 'Find the right wing. Cards you have seen keep a pencil note.', 'A pair? Choose the reason that fits.'],
  levels: {bronze: 'Words and first questions', silver: 'Questions and mistakes', gold: 'Harder, and no notes'}, keys: '1 and 2 choose a reason.', sky: '#1D2768', start: start,
  cover: function (L) {
    var s = '', r = L.rng('cov'), i; for (i = 0; i < 60; i++) s += C(r.int(0, 500), r.int(0, 260), (1 + r() * 2.2).toFixed(1), '#FFF6D2');
    var card = function (x, y, a, h, lab) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + a + ')"><rect x="-56" y="-72" width="112" height="144" rx="16" fill="' + (h ? '#2E6BA8' : '#6B56B8') + '" stroke="' + K + '" stroke-width="5"/><g transform="translate(' + (h ? -54 : 54) + ' 2) scale(' + (h ? 1.35 : -1.35) + ' 1.35)">' + wing('back', h ? '#A9D6F2' : '#F5B8D3', h ? '#7CB4E4' : '#E58FB1') + '</g></g>'; };
    return '<svg viewBox="0 0 500 460" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="pucv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1D2768"/><stop offset=".6" stop-color="#5A4AA3"/><stop offset="1" stop-color="#E58FB1"/></linearGradient></defs><rect width="500" height="460" fill="url(#pucv)"/>' + s + C(250, 160, 142, 'rgba(255,246,210,.16)') + C(250, 160, 108, '#FFF3C4', 5) + C(196, 116, 15, '#EBD99A') + C(312, 214, 20, '#EBD99A') + C(300, 98, 9, '#EBD99A') +
      P('M-10 330Q90 250 220 318T510 290V470H-10z', '#3E4C9C', 4) + P('M-10 392Q130 330 280 384T510 366V470H-10z', '#2F7A73', 4) + card(116, 330, -9, 0) + card(384, 330, 9, 1) +
      '<g transform="translate(250 176) scale(2.15)">' + fly('p0', '#F0719F', '#FBE27D', false) + '</g><g transform="translate(92 118) scale(.78) rotate(-14)">' + fly('p3', '#7CD0A0', '#FBE27D', false) + '</g><g transform="translate(412 110) scale(.7) rotate(16)">' + fly('p5', '#5FB3E4', '#CDB6F1', false) + '</g>' +
      P('M-10 436Q150 396 300 428T510 420V470H-10z', '#3F9A68', 4) + put(L.creature('puc', {tone: 'teal', mood: 'wow', body: 'bean', top: 'leaf', eyes: 2}), 196, 324, 108) + '</svg>';
  }
});
L.pairUp = makePairs;
})();
