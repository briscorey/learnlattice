/* Snail Derby: probability. A machine (two dice, a spinner, a dice, a bag) moves snails along lanes, so each lane is a bar of a chart.
   The player chooses and proves the choice by marking the outcomes BEFORE the race. The choice scores, never the luck. */
(function () {
'use strict';
var L = window.LLG, INK = '#1F2A2E', F = L.frac, ROUNDS = 8,
  RB = ['#F5B8D3', '#F6AC80', '#FBE27D', '#D3E28C', '#A9DBB5', '#8FD3CD', '#A6CBEE', '#AEB3EA', '#CDB6F1', '#DDBE98', '#F3A69C'],
  COL = [['Red', '#F08A7E', 'R'], ['Blue', '#8FC0EC', 'B'], ['Yellow', '#FBDD66', 'Y'], ['Green', '#98D3A6', 'G']];

/* 100 × 70, nose at x = 100, foot at y = 68 */
function snail(c, t) {
  return `<g stroke-width="4"><path d="M85 34L79 9M92 34l6-24" fill="none"/><path d="M3 67q4-13 24-13h38q10-1 11-15 1-13 12-13t11 14q-1 26-19 27z" fill="#F9E3B4"/><circle cx="78" cy="8" r="6.5" fill="#fff"/><circle cx="96" cy="9" r="6.5" fill="#fff"/><circle cx="42" cy="34" r="29" fill="${c}"/><path d="M42 5a29 29 0 0 1 25 43" fill="none" stroke-width="8" opacity=".14"/><path d="M85 48q5 5 10 0" fill="none" stroke-width="3"/></g><circle cx="80" cy="8" r="2.6" fill="${INK}"/><circle cx="98" cy="9" r="2.6" fill="${INK}"/>` +
    `<circle cx="42" cy="34" r="19" fill="#fff" opacity=".78"/><text x="42" y="45" font-size="${String(t).length > 1 ? 27 : 31}" fill="${INK}">${t}</text>`;
}
var PIP = {1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]};
function die(x, y, s, n, fill) { return `<rect x="${x - s / 2}" y="${y - s / 2}" width="${s}" height="${s}" rx="${s * .22}" fill="` + (fill || '#fff') + `" stroke-width="3"/>` + PIP[n].map(p => `<circle cx="${x + p[0] * s * .25}" cy="${y + p[1] * s * .25}" r="${s * .09}" fill="${INK}"/>`).join(''); }
function coin(x, y, s, t) { return `<circle cx="${x}" cy="${y}" r="${s / 2}" fill="` + (t === 'H' ? '#FBE27D' : t === '?' ? '#fff' : '#C6D0D9') + `" stroke-width="3"` + (t === '?' ? ' stroke-dasharray="6 5"' : '') + `/><text x="${x}" y="${y + s * .18}" font-size="${s * .52}">${t}</text>`; }
function lettuce(x, y, s) { return `<g transform="translate(${x} ${y}) scale(${s})" stroke-width="3.4"><path d="M-22 6c-8-12 2-24 12-20 2-12 20-12 22 0 12-4 20 10 12 20 4 10-8 16-14 12-6 6-16 6-20 0-8 2-15-4-12-12z" fill="#9BD37F"/><path d="M0 16V-4M0 6l-9-8M0 8l9-8" fill="none" stroke-width="2.6"/></g>`; }
function simp(a, b) { var k = L.gcd(a, b); return a === b ? '1' : a && k > 1 ? F(a, b) + ' = ' + F(a / k, b / k) : F(a, b); }
function shroom(x, y, s, c) { return `<g transform="translate(${x} ${y}) scale(${s})" stroke-width="4"><path d="M-10 0q3-18 0-34h20q-3 16 0 34z" fill="#FFF6E2"/><path d="M-36-30q2-34 36-34t36 34q-36 10-72 0z" fill="${c}"/><g fill="#fff" stroke="none"><circle cx="-14" cy="-44" r="6"/><circle cx="10" cy="-50" r="7"/><circle cx="22" cy="-36" r="4"/></g></g>`; }
function flower(x, y, s, c) { for (var p = '', i = 0; i < 6; i++) p += `<ellipse cx="0" cy="-15" rx="8" ry="12" fill="${c}" transform="rotate(${i * 60})"/>`; return `<g transform="translate(${x} ${y}) scale(${s})" stroke-width="3"><path d="M0 0q5 34 0 62M2 40q14-14 22-4-8 12-22 4" fill="#8FCB9F" stroke-width="4"/>${p}<circle r="8" fill="#FBE27D"/></g>`; }

function start(g) {
  var W = g.W, H = g.H, wide = g.wide, r = g.rng, T = wide ? {x: 22, y: 80, w: 718, h: 416} : {x: 8, y: 32, w: 404, h: 260}, B = wide ? {x: 764, y: 14, w: 416, h: 484} : {x: 8, y: 300, w: 404, h: 268},
    n = 0, bad = [], cur = null, lanes = [], m = null, spinA = 0, fast = false, slips = 0, cheer = [];
  function scene() {
    var s = `<circle cx="${wide ? 690 : 372}" cy="${wide ? 30 : 4}" r="${wide ? 34 : 22}" fill="#FBE27D" stroke-width="3.5"/><path d="M-600 ${T.y + 40}V${T.y - 22}q30-26 60 0t60 0` + 't60 0'.repeat(30) + `V${T.y + 40}z" fill="#8FCB9F" stroke-width="3.5"/>`;
    s += '<g class="crowd">'; for (var i = 0, k = wide ? 9 : 5; i < k; i++) { var sz = wide ? 58 : 36; s += `<svg class="llg-bob" style="animation-delay:-${i * .37}s" x="${T.x + 16 + i * (wide ? 72 : 66)}" y="${T.y - (wide ? 62 : 37)}" width="${sz}" height="${sz}">` + L.creature('fan' + i, {mood: i % 3 ? 'happy' : 'glad'}) + '</svg>'; } s += '</g>';
    s += `<path d="M-600 ${T.y - 6}H${W + 600}V${H + 600}H-600z" fill="#BFE3B4"/><path d="M-600 ${H - 70}q400-50 900-10t900-20 900 20v700H-600z" fill="#A5D7A0"/><g fill="none" stroke="#6FB07B" stroke-width="3.5">`;
    for (i = 0; i < 26; i++) s += `<path d="M${-520 + i * 88 + i * i % 37} ${H - 30 + i * 41 % 90 - 40}q2-12-5-19m5 19q1-10 8-16"/>`; s += '</g>';
    if (wide) s += flower(-60, 300, 1.2, '#F5B8D3') + flower(-150, 420, 1.4, '#CDB6F1') + shroom(-70, 520, 1.1, '#F3A69C') + flower(1262, 330, 1.3, '#F6AC80') + shroom(1290, 540, 1.2, '#F5B8D3') + `<g stroke-width="4" fill="#D9A86C"><path d="M${B.x + 60} 490h22v120h-22zM${B.x + B.w - 82} 490h22v120h-22z"/></g>`;
    else s += shroom(-60, 300, .8, '#F3A69C') + flower(470, 300, 1, '#F5B8D3') + flower(-90, 560, 1.1, '#CDB6F1') + shroom(490, 560, .9, '#F6AC80') + flower(60, 700, 1, '#F5B8D3') + shroom(330, 740, .9, '#F3A69C');
    return s;
  }
  var sv = g.svg(scene() + '<g class="trk"></g><g class="mch"></g>'), trk = sv.querySelector('.trk'), mch = sv.querySelector('.mch'), ctl = g.div('sd-ctl', '', wide ? 22 : 4, wide ? 508 : 574, wide ? 1158 : 412, wide ? 82 : 62);
  sv.style.touchAction = 'none'; sv.classList.add('sd');

  /* ── the track: every lane is a bar ── */
  function track(sn, o) {
    o = o || {}; var k = sn.length, h = o.h || T.h, lh = h / k, big = k <= 6 && sn[0].label, lab = big ? (wide ? 27 : 21) : 0, sh = Math.min(lh - lab - (big ? 5 : 2), wide ? 96 : 58), sc = sh / 70, col = big ? 0 : wide ? 32 : 22, x0 = T.x + col + sc * 100 + 8, x1 = T.x + T.w - (wide ? 50 : 32), s = '';
    s += `<rect x="${T.x - 5}" y="${T.y - 5}" width="${T.w + 10}" height="${h + 10}" rx="16" fill="#C08F57" stroke-width="4"/>`;
    sn.forEach((a, i) => { var y = T.y + i * lh; s += `<g class="lane" data-s="${i}" role="button" aria-label="Snail ${a.label || a.t}"><rect class="bed" x="${T.x}" y="${y + 1.5}" width="${T.w}" height="${lh - 3}" rx="9" fill="` + (i % 2 ? '#F1DCB2' : '#F7E8C8') + '"/><g class="fin"></g>' + (big ? `<text class="l" x="${T.x + 12}" y="${y + lab - 4}" font-size="${wide ? 21 : 16}">${a.label}</text>` : `<text x="${T.x + col / 2 + 2}" y="${y + lh / 2 + 7}" font-size="${wide ? 21 : 16}">${a.t}</text>`) + `<rect class="bar" x="${x0}" y="${y + lh - sh * .5 - 4}" height="${sh * .5}" width="0" rx="5" fill="${a.c}" stroke-width="2.5"/><g class="sn">${snail(a.c, a.t)}</g><g class="flag"></g><text class="cnt r" x="${T.x + T.w - 12}" y="${y + lh - 8}" font-size="${wide ? 20 : 15}"></text></g>`; });
    trk.innerHTML = s + '<g class="over"></g>';
    lanes = [].map.call(trk.querySelectorAll('.lane'), (e, i) => ({el: e, bar: e.querySelector('.bar'), sn: e.querySelector('.sn'), cn: e.querySelector('.cnt'), fl: e.querySelector('.flag'), fi: e.querySelector('.fin'), y: T.y + i * lh, base: T.y + i * lh + lh - 3 - sh * .97, lh: lh, pos: 0, cur: -1, n: 0}));
    lanes.x0 = x0; lanes.x1 = x1; lanes.sc = sc; lanes.h = h; lanes.lh = lh; lanes.sn = sn; lanes.lab = lab;
  }
  function finish(need) { // step marks and the lettuce line
    lanes.need = need; lanes.forEach(l => { for (var s = '', i = 1; i < need; i++) { var x = lanes.x0 + (lanes.x1 - lanes.x0) * i / need; s += `<path d="M${x} ${l.y + lanes.lab + 6}V${l.y + l.lh - 6}" stroke="#C9A366" stroke-width="2.5" stroke-dasharray="3 6"/>`; } l.fi.innerHTML = need ? s + `<path d="M${lanes.x1} ${l.y + 1.5}v${l.lh - 3}" stroke-width="3.5"/>` + lettuce(lanes.x1 + (wide ? 25 : 16), l.y + l.lh / 2, Math.min(wide ? .9 : .56, l.lh / 48)) : ''; });
  }
  function me(list) { lanes.forEach((l, i) => { l.el.classList.toggle('me', list.indexOf(i) >= 0); }); }
  function flags(vals, tx) { lanes.forEach((l, i) => { var v = vals && vals[i]; if (v == null) { l.fl.innerHTML = ''; return; } var x = lanes.x0 + v * (lanes.x1 - lanes.x0), y = l.y + lanes.lab * .5 + 3, b = l.y + l.lh - 3; l.fl.innerHTML = `<path d="M${x} ${y}V${b}" stroke-width="3.5"/><path d="M${x} ${y}l${wide ? 22 : 15} ${wide ? 7 : 5}-${wide ? 22 : 15} ${wide ? 7 : 5}z" fill="` + (tx ? '#FBD34D' : '#F277A6') + `" stroke-width="2.5"/>`; }); }
  function clearT() { lanes.forEach(l => { l.n = 0; l.pos = 0; l.cn.textContent = ''; }); flags(null); m.N = 0; tally(); }
  g.loop(dt => { lanes.forEach(l => { if (Math.abs(l.cur - l.pos) < .0004) { if (l.done) return; l.done = 1; l.cur = l.pos; } else l.done = 0; var a = l.cur < 0 ? 0 : l.cur; l.cur = g.still ? l.pos : a + (l.pos - a) * Math.min(1, dt * 9); var v = Math.min(.22, Math.abs(l.pos - l.cur) * 1.6), x = lanes.x0 + l.cur * (lanes.x1 - lanes.x0), sc = lanes.sc; l.bar.setAttribute('width', Math.max(0, x - lanes.x0)); l.bar.style.opacity = l.cur > .004 ? 1 : 0; l.sn.setAttribute('transform', `translate(${x - 100 * sc * (1 + v)} ${l.base + 70 * sc * v * .5}) scale(${sc * (1 + v)} ${sc * (1 - v * .5)})`); }); });

  /* ── the machines. Every outcome in m.outs is equally likely and knows which snails it moves ── */
  var GR = {
    sum: {k: 6, t: 'Total of two dice', v: (a, b) => a + b, s: (a, b) => a + ` + ${b} = ` + (a + b)},
    diff: {k: 6, t: 'Difference of two dice', v: (a, b) => Math.abs(a - b), s: (a, b) => Math.max(a, b) + ` ${L.MINUS} ${Math.min(a, b)} = ` + Math.abs(a - b)},
    max: {k: 6, t: 'The higher of two dice', v: Math.max, s: (a, b) => a === b ? `Two ${a}s: the higher number is ` + a : `With ${a} and ${b}, the higher number is ` + Math.max(a, b)},
    sum4: {k: 4, t: 'Total of two spinners', v: (a, b) => a + b, s: (a, b) => a + ` + ${b} = ` + (a + b)},
    coin: {k: 2, t: 'Two coins', v: (a, b) => a + b - 2, s: (a, b) => 'This square is ' + (a > 1 ? 'tails' : 'heads') + ', then ' + (b > 1 ? 'tails' : 'heads')}
  };
  function grid(kind, sn) { var K = GR[kind], o = []; for (var a = 1; a <= K.k; a++) for (var b = 1; b <= K.k; b++) { var v = K.v(a, b); o.push({a: a, b: b, v: v, lab: kind === 'coin' ? 'HT'[a - 1] + ' ' + 'HT'[b - 1] : v, s: sn ? sn.map((x, i) => x.v === v ? i : -1).filter(i => i >= 0) : []}); } return {type: 'grid', kind: kind, k: K.k, title: K.t, unit: kind === 'coin' ? 'flips' : kind === 'sum4' ? 'spins' : 'rolls', part: 'square', outs: o, show: true, tell: K.s}; }
  function numSn(lo, hi, nm) { for (var a = [], v = lo; v <= hi; v++) a.push({t: v, v: v, name: 'Snail ' + v, c: hi - lo > 6 ? RB[v - 2] : RB[(v - lo) * 2 % 11], label: nm ? nm(v) : ''}); return a; }
  function colSn(k, lab) { return COL.slice(0, k).map((c, i) => ({t: c[2], name: c[0], c: c[1], label: lab ? lab(i) : c[0]})); }
  function spinner(own, sn) { return {type: 'spin', title: 'Spinner', unit: 'spins', part: 'part', outs: own.map(s => ({s: s < 0 ? [] : [s]})), color: true}; }
  function bag(cs, title) { return {type: 'bag', title: title || 'Bag', unit: 'draws', part: 'counter', bags: [{x: 0, w: 1}], outs: cs.map(c => ({c: c, bag: 0, s: [c]}))}; }
  function ways(s) { return m.outs.filter(o => o.s.indexOf(s) >= 0).length; }
  function tot(s) { return m.bags && m.bags.length > 1 ? m.outs.filter(o => o.bag === s).length : m.outs.length; }
  function P(s) { return ways(s) / tot(s); }
  function fill(o) { var s = o.s[0]; return m.color && s != null && lanes.sn[s] ? lanes.sn[s].c : '#fff'; }
  function draw() {
    var s = `<rect x="${B.x}" y="${B.y}" width="${B.w}" height="${B.h}" rx="20" fill="#FFF9EC" stroke-width="4"/><path d="M${B.x + 2} ${B.y + (wide ? 44 : 27)}h${B.w - 4}" stroke-width="2.5"/><text class="l" x="${B.x + 16}" y="${B.y + (wide ? 30 : 20)}" font-size="${wide ? 21 : 16}">${m.title}</text><text class="tly r" x="${B.x + B.w - 16}" y="${B.y + (wide ? 30 : 20)}" font-size="${wide ? 20 : 16}"></text>`, top = B.y + (wide ? 44 : 27), bh = B.h - (wide ? 44 : 27), mk = m.marks || [];
    function tick(x, y) { return `<g transform="translate(${x} ${y})"><circle r="${wide ? 10 : 8}" fill="${INK}"/><path d="M-4 0l3 4 6-7" fill="none" stroke="#fff" stroke-width="2.6"/></g>`; }
    if (m.type === 'grid') {
      var hd = wide ? 50 : 31, k = m.k, cw = Math.min((B.w - hd - 22) / k, k < 4 ? 130 : 200), ch = Math.min((bh - hd - 14) / k, k < 4 ? 130 : 200), gx = B.x + (B.w - hd - cw * k) / 2 + hd - 2, gy = top + (bh - hd - ch * k) / 2 + hd - 1, z = Math.min(hd - 10, 40);
      for (var i = 0; i < k; i++) { var cx = gx + cw * (i + .5), cy = gy + ch * (i + .5); [[cx, gy - hd / 2, 'c'], [gx - hd / 2 + 2, cy, 'r']].forEach(q => { s += `<g class="hd" data-${q[2]}="${i + 1}">` + (m.kind === 'coin' ? coin(q[0], q[1], z, 'HT'[i]) : m.kind === 'sum4' ? `<circle cx="${q[0]}" cy="${q[1]}" r="${z / 2}" fill="#E4F0FB" stroke-width="3"/><text x="${q[0]}" y="${q[1] + 7}" font-size="21">${i + 1}</text>` : die(q[0], q[1], z, i + 1, q[2] === 'c' ? '#E4F0FB' : '#FDEAF3')) + '</g>'; }); }
      m.outs.forEach((o, i) => { var x = gx + (o.b - 1) * cw, y = gy + (o.a - 1) * ch, on = mk.indexOf(i) >= 0; s += `<g class="o" data-o="${i}" role="button" aria-label="${m.tell(o.a, o.b)}"><rect x="${x + 2}" y="${y + 2}" width="${cw - 4}" height="${ch - 4}" rx="8" fill="` + (on ? '#FBE27D' : fill(o)) + `" stroke-width="${on ? 4.5 : 2}"/>` + (m.show || on ? `<text x="${x + cw / 2}" y="${y + ch / 2 + 8}" font-size="${wide ? 24 : 20}">${o.lab}</text>` : '') + '</g>'; });
    } else if (m.type === 'spin') {
      var N = m.outs.length, R = Math.min(B.w, bh) / 2 - (wide ? 18 : 10), X = B.x + B.w / 2, Y = top + bh / 2, pt = (a, q) => { a = a * Math.PI / 180; return (X + Math.sin(a) * q).toFixed(1) + ' ' + (Y - Math.cos(a) * q).toFixed(1); };
      s += `<circle cx="${X}" cy="${Y + 5}" r="${R + 5}" fill="${INK}"/>`;
      m.outs.forEach((o, i) => { var a0 = i * 360 / N, a1 = a0 + 360 / N, c = pt((a0 + a1) / 2, R * .74).split(' '), on = mk.indexOf(i) >= 0; s += `<g class="o" data-o="${i}" role="button" aria-label="part ` + (i + 1) + (o.s.length ? ', ' + lanes.sn[o.s[0]].name : '') + `"><path d="M${X} ${Y}L${pt(a0, R)}A${R} ${R} 0 0 1 ${pt(a1, R)}Z" fill="${fill(o)}" stroke-width="3"/><text x="${c[0]}" y="${+c[1] + 9}" font-size="${wide ? 25 : 20}">` + (o.s.length ? lanes.sn[o.s[0]].t : '') + '</text>' + (on ? tick.apply(0, pt((a0 + a1) / 2, R * .92).split(' ').map(Number)) : '') + '</g>'; });
      s += `<g class="arr" style="transform-origin:${X}px ${Y}px;transform:rotate(${spinA}deg)" stroke-width="3"><path d="M${X - 6} ${Y + 22}L${X - 5} ${Y - R * .56}h-9l14-22 14 22h-9l1 ${R * .56 + 22}z" fill="#fff"/><circle cx="${X}" cy="${Y}" r="13" fill="#F6AC80"/></g>`;
    } else if (m.type === 'die') {
      var dz = Math.min((B.w - 40) / 3, (bh - 24) / 2) * .8; m.outs.forEach((o, i) => { var x = B.x + B.w / 2 + (i % 3 - 1) * (B.w - 30) / 3, y = top + bh / 2 + (i < 3 ? -1 : 1) * Math.min(bh / 4, dz * .66), on = mk.indexOf(i) >= 0; s += `<g class="o" data-o="${i}" role="button" aria-label="${i + 1}">` + die(x, y, dz, i + 1, on ? '#FBE27D' : '#fff') + (on ? tick(x + dz / 2 - 6, y - dz / 2 + 6) : '') + '</g>'; });
    } else if (m.type === 'bag') {
      m.bags.forEach((b, bi) => { var x = B.x + b.x * B.w, w = b.w * B.w, cx = x + w / 2, bw = Math.min(w * .9, 330), y0 = top + (wide ? 26 : 10), y1 = top + bh - (wide ? 14 : 6), hh = y1 - y0, list = m.outs.map((o, i) => [o, i]).filter(q => q[0].bag === bi), c = list.length, cols = Math.max(2, Math.ceil(Math.sqrt(c * bw * .8 / (hh * .68)))), rows = Math.ceil(c / cols), R = Math.min(bw * .8 / cols, hh * .68 / rows, wide ? 74 : 54) / 2;
        s += `<g stroke-width="4"><path d="M${cx - bw * .2} ${y0 + hh * .15}C${cx - bw * .62} ${y0 + hh * .34} ${cx - bw * .56} ${y1} ${cx - bw * .3} ${y1}h${bw * .6}C${cx + bw * .56} ${y1} ${cx + bw * .62} ${y0 + hh * .34} ${cx + bw * .2} ${y0 + hh * .15}z" fill="` + (b.c || '#EADBF7') + `"/><path d="M${cx - bw * .2} ${y0 + hh * .15}l-${bw * .07}-${hh * .13}q${bw * .13} ${hh * .06} ${bw * .27} 0t${bw * .27} 0l-${bw * .07} ${hh * .13}z" fill="` + (b.c || '#EADBF7') + `"/><path d="M${cx - bw * .22} ${y0 + hh * .15}h${bw * .44}" stroke="#D08A4E" stroke-width="9"/></g>` + (b.lab ? `<text x="${cx}" y="${y0 + hh * .26}" font-size="${wide ? 20 : 16}">${b.lab}</text>` : '');
        list.forEach((q, j) => { var row = Math.floor(j / cols), inr = Math.min(cols, c - row * cols), px = cx + (j % cols - (inr - 1) / 2) * R * 2.04, py = y1 - hh * .06 - R - row * R * 2.04, on = mk.indexOf(q[1]) >= 0, cc = COL[q[0].c]; s += `<g class="o" data-o="${q[1]}" role="button" aria-label="${cc[0]} counter">` + `<circle cx="${px}" cy="${py}" r="${R * .92}" fill="` + (q[0].out ? 'none' : cc[1]) + `" stroke-width="3" ` + (q[0].out ? 'stroke-dasharray="6 6"' : '') + '/>' + (q[0].out ? '' : `<text x="${px}" y="${py + R * .32}" font-size="${R * .9}">${cc[2]}</text>`) + (on ? tick(px + R * .62, py - R * .62) : '') + '</g>'; }); });
    } else if (m.type === 'line') { // what came before, then the next one
      var per = 5, z2 = wide ? 62 : 52, q = m.past; q.concat(['?']).forEach((t, i) => { var last = i === q.length, x = B.x + B.w / 2 + (last ? 0 : (i % per - (Math.min(per, q.length - Math.floor(i / per) * per) - 1) / 2) * (z2 + 12)), y = last ? B.y + B.h - (wide ? 92 : 54) : top + (wide ? 96 : 44) + Math.floor(i / per) * (z2 + 12), k = last ? (wide ? 124 : 80) : z2; s += (last ? '<g class="o" data-o="0">' : '') + (m.coin || last ? coin(x, y, k, t) : die(x, y, k, t)) + (last ? '</g>' : ''); });
      if (wide) s += `<text x="${B.x + B.w / 2}" y="${B.y + B.h - 170}" font-size="21">Next:</text>`;
    }
    m.N = m.N || 0; mch.innerHTML = s; tally();
  }
  function tally() { var e = mch.querySelector('.tly'); if (e) e.textContent = m.N ? m.N + ' ' + m.unit : ''; }
  function hit(is) {
    mch.querySelectorAll('.hi').forEach(e => { e.classList.remove('hi'); });
    is.forEach(i => { var o = m.outs[i], e = mch.querySelector(`[data-o="${i}"]`); if (e) e.classList.add('hi'); if (m.type === 'grid') mch.querySelectorAll(`[data-r="${o.a}"],[data-c="${o.b}"]`).forEach(x => { x.classList.add('hi'); }); if (m.type === 'spin') { var A = 360 / m.outs.length; spinA = spinA - spinA % 360 + 360 + A * (i + .25 + r() * .5); mch.querySelector('.arr').style.transform = `rotate(${spinA}deg)`; } });
  }
  function turn() { return m.next ? m.next() : m.bags && m.bags.length > 1 ? m.bags.map((b, bi) => r.pick(m.outs.map((o, i) => o.bag === bi ? i : -1).filter(i => i >= 0))) : [r.int(0, m.outs.length - 1)]; }
  function count(is) { m.N++; var mv = []; is.forEach(i => { m.outs[i].s.forEach(s => { if (mv.indexOf(s) < 0) mv.push(s); }); }); mv.forEach(s => { lanes[s].n++; }); return mv; }

  /* ── waiting for the player ── */
  function step(h) { return new Promise(res => { cur = h; h.done = v => { cur = null; res(v); }; }); }
  async function tell(o) { var c = cur; cur = null; if (!o.ok) { slips++; g.no(); } await g.feedback(o); cur = c; }
  function act(d) { if (cur && !g.paused && cur.act) { g.sfx('pop'); cur.act(d); } }
  g.on(sv, 'click', e => { if (!cur || g.paused) return; var o = e.target.closest('[data-o]'), s = e.target.closest('[data-s]'); if (o && cur.out) { g.sfx('pop'); cur.out(+o.dataset.o); } else if (s && cur.snail) { g.sfx('pop'); cur.snail(+s.dataset.s, g.pt(e)); } });
  g.on(sv, 'pointermove', e => { if (e.buttons && cur && cur.move && !g.paused) { var s = e.target.closest('[data-s]'); if (s) cur.move(+s.dataset.s, g.pt(e)); } });
  g.on(ctl, 'click', e => { var b = e.target.closest('button'); if (b) { if (b.dataset.a === 'fast') { fast = true; b.disabled = true; } else act(b.dataset.a); } });
  g.key = k => { if (!cur) return; if (cur.key && cur.key(k)) return; if (k === 'Enter' && cur.act) { var b = ctl.querySelector('.llg-key--main:not(:disabled)'); if (b) act(b.dataset.a); } else if (cur.snail && lanes.length > 6 && /Arrow(Up|Down)/.test(k)) cur.snail(((cur.at == null ? (k === 'ArrowUp' ? 0 : -1) : cur.at) + (k === 'ArrowUp' ? -1 : 1) + lanes.length) % lanes.length); else if (/^[1-9]$/.test(k) && cur.snail && lanes[+k - 1]) cur.snail(+k - 1); };
  g.bot = wrong => { if (!cur || !cur.auto) return false; cur.auto(wrong); return true; };
  function key(a, t, main, dis) { return '<button type="button" class="llg-key' + (main ? ' llg-key--main' : '') + `" data-a="${a}"` + (dis ? ' disabled' : '') + `>${t}</button>`; }
  function use(on) { sv.classList.toggle('sd-pick', on === 's'); sv.classList.toggle('sd-out', on === 'o'); }

  /* ── running it ── */
  async function run(need, sel) {
    var out = [], i = 0; fast = false; finish(need); use(); lanes.forEach(l => { l.n = 0; l.pos = 0; }); m.N = 0;
    ctl.innerHTML = '<span class="sd-you">' + (sel.length ? 'Your snail' + (sel.length > 1 ? 's' : '') + ': <b>' + sel.map(s => lanes.sn[s].name).join(', ') + '</b>' : 'Race!') + '</span>' + key('fast', 'Faster');
    while (!out.length) {
      var is = turn(); hit(is); await g.wait(fast ? 40 : i < 3 ? 420 : i < 9 ? 200 : 110); var mv = count(is); g.sfx('tick'); mv.forEach(s => { lanes[s].pos = Math.min(1, lanes[s].n / need); if (lanes[s].n >= need) out.push(s); }); tally(); i++; await g.wait(fast ? 45 : i < 3 ? 380 : i < 9 ? 200 : 130);
    }
    await g.wait(450); out.forEach(s => { g.burst(lanes.x1, lanes[s].y + lanes.lh / 2, 16); }); g.sfx('win'); await g.wait(500); return out;
  }
  async function many(N, scale, fl) { // many turns, bars against the flags
    finish(0); hit([]); use(); if (fl) flags(fl, true); ctl.innerHTML = '<span class="sd-you"><svg viewBox="0 0 24 24"><path d="M4 2v20" stroke="#1F2A2E" stroke-width="3"/><path d="M4 3l16 5-16 5z" fill="#FBD34D" stroke="#1F2A2E" stroke-width="2.4"/></svg> Each flag shows the number the theory expects</span>'; if (!fl) ctl.innerHTML = '';
    var from = m.N, i, j; for (i = 1; i <= 24; i++) { while (m.N < from + (N - from) * i / 24) count(turn()); show(scale); await g.wait(i < 6 ? 170 : 75); } await g.wait(500);
  }
  function show(scale) { lanes.forEach(l => { l.pos = Math.min(1, l.n / (scale * m.N)); l.cn.textContent = l.n; }); tally(); }
  function next(t) { return n >= ROUNDS - 1 ? 'Finish' : t || 'Next race'; }
  function log(o) { var ok = slips === 0; if (!ok) bad.push(n); g.log(Object.assign({ok: ok}, o)); }

  /* ── round 1 of bronze: choose anything, then look at the grid ── */
  async function hello() {
    var sn = numSn(2, 12), a = -1; track(sn); m = grid('sum', sn); draw(); finish(6);
    g.say('Two dice are rolled. Their total moves a snail. Choose one!'); use('s');
    await step({snail: i => { a = cur.at = i; me([i]); ctl.innerHTML = key('go', 'Race with snail ' + (i + 2), 1); }, act: () => { if (a >= 0) cur.done(); }, auto: () => { if (a < 0) cur.snail(3); else cur.act(); }});
    g.say('First to 6 steps wins. Watch the grid.'); m.color = true; draw(); var w = await run(6, [a]);
    await g.feedback({ok: true, title: 'Snail ' + w.map(i => i + 2).join(' and ') + ' wins!', why: 'Look at the colours in the grid. Total 7 has 6 squares. Total 2 has only 1. The totals are <b>not</b> equally likely.', next: 'Roll 1080 times'});
    g.say('One race is luck. What do many rolls show?'); await many(1080, .23, sn.map((x, i) => P(i) / .23));
    await g.feedback({ok: true, title: 'Now you can see the pattern.', why: 'More squares in the grid, more steps on the track. Count outcomes <b>before</b> you choose.', next: 'Next race'});
  }

  /* ── choose, prove, race ── */
  async function race(o) {
    var sn = o.sn, k = o.team || 1, sel = [], c, all = sn.map((x, i) => i), best;
    track(sn); m = o.m(sn); draw(); finish(o.need || 8);
    best = all.slice().sort((a, b) => P(b) - P(a)); var top = best.slice(0, k).reduce((s, i) => s + P(i), 0);
    g.say(o.ask || 'Which snail has the best chance? Choose before the race.'); use('s'); ctl.innerHTML = '<span class="sd-you">Tap ' + (k > 1 ? k + ' snails' : 'a snail') + '</span>';
    await step({
      snail: i => { cur.at = i; var j = sel.indexOf(i); if (j >= 0) sel.splice(j, 1); else { sel.push(i); if (sel.length > k) sel.shift(); } me(sel); ctl.innerHTML = key('go', sel.length < k ? `Choose ${k - sel.length} more` : 'Choose ' + sel.map(i => sn[i].name).join(', '), 1, sel.length < k); },
      act: () => { if (sel.length === k) cur.done(); }, auto: w => { if (sel.length < k) cur.snail(w ? best[best.length - 1 - sel.length] : best[sel.length]); else cur.act(); }
    });
    var right = Math.abs(sel.reduce((s, i) => s + P(i), 0) - top) < 1e-9, good = [], nm = sel.map(i => sn[i].name).join(', '), part = m.part; m.marks = [];
    m.outs.forEach((x, i) => { if (x.s.some(s => sel.indexOf(s) >= 0)) good.push(i); });
    /* the proof: mark the outcomes */
    g.say(`Now prove it. Tap every ${part} that moves ` + (k > 1 ? 'your snails' : 'this snail') + '.'); use('o');
    function bar() { ctl.innerHTML = '<span class="sd-you"><b>' + (k > 1 ? 'Your team' : nm) + `</b>: ${m.marks.length} marked</span>` + key('chk', 'That is all of them', 1, !m.marks.length); }
    function pals(i) { return k > 1 ? m.outs.map((x, j) => x.v === m.outs[i].v ? j : -1).filter(j => j >= 0) : [i]; }
    bar(); draw();
    await step({
      out: i => { var on = m.marks.indexOf(i) >= 0; pals(i).forEach(j => { var q = m.marks.indexOf(j); if (on && q >= 0) m.marks.splice(q, 1); if (!on && q < 0) m.marks.push(j); }); draw(); bar(); },
      act: async a => { if (a !== 'chk' || !m.marks.length) return; var x = m.marks.filter(i => good.indexOf(i) < 0), miss = good.filter(i => m.marks.indexOf(i) < 0);
        if (!x.length && !miss.length) return cur.done();
        var i = x.length ? x[0] : miss[0]; hit([i]); await tell({ok: false, title: x.length ? 'One of these does not move ' + (k > 1 ? 'your team' : sn[sel[0]].name) + '.' : 'There are more.', why: x.length ? o.no(m.outs[i], sn[sel[0]], i) : m.type === 'grid' ? m.tell(m.outs[i].a, m.outs[i].b) + '. This one counts too.' + (m.outs[i].a !== m.outs[i].b ? ' Order matters: ' + (m.kind === 'coin' ? 'H T and T H' : m.outs[i].a + `, ${m.outs[i].b} and ${m.outs[i].b}, ` + m.outs[i].a) + ' are two different squares.' : '') : 'The one with the dark ring counts too.', next: 'Mark again'});
        m.marks = m.marks.filter(i => good.indexOf(i) >= 0); draw(); bar(); },
      auto: w => { if (w) { var z = m.outs.findIndex((x, i) => good.indexOf(i) < 0 && m.marks.indexOf(i) < 0); if (z >= 0) cur.out(z); act('chk'); return; } var i = good.filter(i => m.marks.indexOf(i) < 0)[0]; if (i != null) cur.out(i); else act('chk'); }
    });
    var w1 = good.length, N = k > 1 ? m.outs.length : tot(sel[0]);
    if (k === 1) { // out of how many?
      var op = [N, N - w1, sn.length > 2 && sn.length !== N ? sn.length : N + w1, N + 1].filter((v, i, a) => v > 0 && a.indexOf(v) === i).slice(0, 3).sort((a, b) => a - b);
      g.say(w1 + ' ' + part + (w1 > 1 ? 's' : '') + ' marked. Out of how many?'); use(); ctl.innerHTML = `<span class="sd-you">Chance: <b>${w1}</b> out of</span>` + op.map(v => key('v' + v, v)).join('');
      await step({act: async a => { var v = +a.slice(1); if (v === N) return cur.done(); await tell({ok: false, title: `Count every ${part}.`, why: v === N - w1 ? v + ` is only the others. The bottom number counts <b>all</b> of them, also the ones you marked: ${N}.` : v === sn.length ? `There are ${v} snails, but their chances are not equal. Count the ${part}s: ${N}.` : `All the ${part}s together: ${N}.`, next: 'Choose again'}); }, key: k => { if (op[+k - 1]) { act('v' + op[+k - 1]); return true; } }, auto: w => { act('v' + (w ? op.filter(v => v !== N)[0] : N)); }});
    }
    m.marks = []; m.color = true; m.show = true; draw(); g.say(`Your chance: ${F(w1, N)} on each turn. Go!`);
    var win = await run(o.need || 8, sel), won = win.some(i => sel.indexOf(i) >= 0), bn = best.slice(0, k).map(i => sn[i].name).join(', '), bw = m.outs.filter(x => x.s.some(s => best.slice(0, k).indexOf(s) >= 0)).length;
    if (!right) slips++;
    log({q: o.q + (k > 1 ? ` Choose ${k}.` : ''), a: bn + ': ' + simp(bw, k > 1 ? N : tot(best[0])), why: `Count the ${part}s that move ` + (k > 1 ? 'them' : 'it') + `. Then divide by all the ${part}s.`, skill: 'choose'});
    var wn = win.map(i => sn[i].name).join(' and '), cmp = k > 1 ? `Best team: ${bn}, ${F(bw, N)}. Yours: ${F(w1, N)}.` : bn + ` has the best chance: ${F(bw, tot(best[0]))}. ${nm} has ${F(w1, N)}.` + (tot(best[0]) !== N ? ` As decimals: ${dec(bw / tot(best[0]))} and ${dec(w1 / N)}.` : '');
    var t = right && won ? ['Good decision, and it won.', nm + ` had the best chance: ${F(w1, N)}. Next time luck may go the other way.`] : right ? ['Good decision, unlucky result.', wn + ` won, but ${nm} had the best chance: ${F(w1, N)}. It was still the right choice, so <b>you score</b>.`] : won ? ['Lucky result, but not the best choice.', cmp] : ['Another choice was better.', cmp];
    await g.feedback({ok: right, title: t[0], why: t[1], next: o.long ? (m.unit === 'flips' ? 'Flip ' : m.unit === 'rolls' ? 'Roll ' : 'Repeat ') + o.long + ' times' : next()});
    if (o.long) { var sc = P(best[0]) * 1.4; g.say(`Many ${m.unit}. Do the bars come close to the flags?`); await many(o.long, sc, all.map(i => P(i) / sc)); await g.feedback({ok: true, title: 'Closer to the theory.', why: `One race is full of luck. After ${m.N} ${m.unit}, the bars are close to the flags, but not exact.`, next: next()}); }
  }
  function dec(v) { return String(Math.round(v * 100) / 100); }
  function derby(o) { return () => race(Object.assign({sn: numSn(2, 12), need: 6, long: 1080, q: 'Two dice: which total from 2 to 12 has the best chance?', m: sn => { var a = grid('sum', sn); a.show = !o || !o.hide; return a; }, no: x => GR.sum.s(x.a, x.b) + `. That square moves snail ${x.v}.`}, o)); }
  function other(kind) { return () => { var sn = kind === 'coin' ? [{t: 'HH', v: 0, name: 'Two heads'}, {t: 'HT', v: 1, name: 'One of each'}, {t: 'TT', v: 2, name: 'Two tails'}].map((x, i) => { x.c = RB[[2, 6, 0][i]]; x.label = x.name; return x; }) : kind === 'diff' ? numSn(0, 5, v => 'Difference ' + v) : numSn(1, 6, v => 'Higher number is ' + v);
    return race({sn: sn, need: kind === 'coin' ? 8 : 7, long: kind === 'coin' ? 400 : 1080, q: kind === 'coin' ? 'Two coins: which is most likely, two heads, one of each or two tails?' : kind === 'diff' ? 'Two dice: which difference from 0 to 5 has the best chance?' : 'Two dice: which is most likely to be the higher number?', m: s => { var a = grid(kind, s); a.show = kind === 'coin'; return a; }, no: x => GR[kind].s(x.a, x.b) + (kind === 'coin' ? '. That moves another snail.' : `. That moves snail ${x.v}.`)}); }; }
  function colours() { // a wide block looks big; the best colour is spread out
    var k = r.int(3, 4), N = r.pick([8, 10]), c = k === 3 ? (N === 8 ? [4, 3, 1] : r.pick([[5, 3, 2], [4, 3, 3], [5, 4, 1]])) : N === 8 ? [3, 2, 2, 1] : [4, 3, 2, 1], id = r.shuffle(COL.map((x, i) => i).slice(0, k)), own = [], rest = [], i, j;
    for (i = 1; i < k; i++) for (j = 0; j < c[i]; j++) rest.push(id[i]); i = 0; var a = c[0]; while (rest.length || a) { if (a && (i % 2 === 0 || !rest.length)) { own.push(id[0]); a--; } else own.push(rest.shift()); i++; }
    return race({sn: colSn(k), m: () => spinner(own), q: `A spinner has ${N} equal parts: ` + c.map((v, i) => v + ' ' + COL[id[i]][0].toLowerCase()).join(', ') + '. Which colour has the best chance?', no: (x, s) => `That part is ${COL[x.s[0]][0].toLowerCase()}. It moves the ${COL[x.s[0]][0].toLowerCase()} snail, not ${s.name.toLowerCase()}.`});
  }
  var EV = [['an even number', [2, 4, 6]], ['a 6', [6]], ['less than 5', [1, 2, 3, 4]], ['more than 4', [5, 6]], ['a multiple of 3', [3, 6]], ['an odd number', [1, 3, 5]], ['more than 1', [2, 3, 4, 5, 6]], ['a 1 or a 2', [1, 2]], ['a prime number', [2, 3, 5]], ['a factor of 6', [1, 2, 3, 6]]];
  function faces() {
    var p; do { p = r.sample(EV, 3); p.sort((a, b) => b[1].length - a[1].length); } while (p[0][1].length === p[1][1].length || p[1][1].length === p[2][1].length); p = r.shuffle(p);
    return race({sn: p.map((e, i) => ({t: 'ABC'[i], name: 'Snail ' + 'ABC'[i], c: RB[[0, 6, 2][i]], label: 'ABC'[i] + ': ' + e[0], ev: e})), m: sn => ({type: 'die', title: 'One dice', unit: 'rolls', part: 'face', outs: [1, 2, 3, 4, 5, 6].map(v => ({v: v, s: sn.map((s, i) => s.ev[1].indexOf(v) >= 0 ? i : -1).filter(i => i >= 0)}))}), ask: 'One roll can move more than one snail. Who has the best chance?', q: 'One dice: which is most likely, ' + p.map(e => e[0]).join(', ') + '?', no: (x, s) => x.v + ` is not ${s.ev[0]}.` + (/prime/.test(s.ev[0]) && x.v === 1 ? ' A prime has exactly two factors. 1 has only one.' : '')});
  }
  function bags() { // more reds, but a smaller share
    var p = r.pick([[2, 3, 4, 10], [3, 5, 4, 10], [2, 4, 3, 9], [3, 4, 5, 9], [3, 5, 5, 10], [2, 3, 5, 9], [3, 4, 6, 10], [1, 2, 3, 8]]), sw = r.chance(.5), A = sw ? [p[2], p[3]] : [p[0], p[1]], Z = sw ? [p[0], p[1]] : [p[2], p[3]];
    return race({sn: ['A', 'B'].map((t, i) => ({t: t, name: 'Snail ' + t, label: `Snail ${t} moves on a red from bag ` + t, c: RB[[0, 6][i]]})), m: () => { var o = []; [A, Z].forEach((q, b) => { r.shuffle(Array.from({length: q[1]}, (z, i) => i < q[0] ? 0 : 1)).forEach(c => { o.push({c: c, bag: b, s: c ? [] : [b]}); }); }); return {type: 'bag', title: 'Two bags', unit: 'draws', part: 'counter', bags: [{x: 0, w: .5, lab: 'A', c: '#FBDCE9'}, {x: .5, w: .5, lab: 'B', c: '#D9E9F8'}], outs: o}; }, need: 7, ask: 'Each counter goes back after a draw. Which bag is better?', q: `Bag A: ${A[0]} red of ${A[1]}. Bag B: ${Z[0]} red of ${Z[1]}. Which bag is better for red?`, no: (x, s) => x.c ? 'That counter is blue. Only red moves the snail.' : 'That counter is in the other bag.'});
  }

  /* ── paint a spinner, or share the totals, so the race does what the labels say ── */
  async function paint(o) {
    var b = 0, sn = o.sn, grp = o.grid; track(sn); m = o.m(); m.color = true; draw(); finish(0); g.say(o.say); use('o'); lanes.forEach(l => { l.pos = 0; });
    function own(i) { return m.outs[i].s[0]; }
    function mine() { lanes.forEach((l, i) => { var t = []; m.outs.forEach(x => { if (x.s[0] === i && t.indexOf(x.v) < 0) t.push(x.v); }); var z = wide ? 50 : 32; l.fi.innerHTML = t.sort((a, b) => a - b).map((v, j) => `<rect x="${lanes.x0 + 14 + j * (z + 7)}" y="${l.y + 10}" width="${z}" height="${z}" rx="10" stroke-width="3" fill="${sn[i].c}"/><text x="${lanes.x0 + 14 + z / 2 + j * (z + 7)}" y="${l.y + 10 + z * .68}" font-size="${z * .5}">${v}</text>`).join(''); }); }
    function set(i) { m.outs.forEach((x, j) => { if (grp ? x.v === m.outs[i].v : i === j) x.s = own(i) === b && j === i && !grp ? [] : [b]; }); }
    function bar() { ctl.innerHTML = '<span class="sd-lab">Paint with</span>' + sn.map((s, i) => `<button type="button" class="llg-key sd-br" data-a="b${i}" aria-pressed="${i === b}" style="--c:${s.c}">${s.name}</button>`).join('') + key('test', 'Test it', 1); }
    bar(); var goal = o.goal, okc = c => goal.every((q, i) => !q || q.ok(c[i]));
    await step({
      snail: i => { b = i; bar(); }, out: i => { set(i); draw(); if (grp) mine(); }, key: k => { if (sn[+k - 1]) { b = +k - 1; bar(); return true; } },
      act: async a => { if (a[0] === 'b') { b = +a[1]; bar(); return; }
        if (m.outs.some(x => !x.s.length)) { var c0 = cur; cur = null; await g.feedback({ok: false, title: 'Some parts are still white.', why: `Paint every ${m.part} first. Then test it.`, next: 'Carry on'}); cur = c0; return; }
        var h = cur, c = sn.map((s, i) => ways(i)), N = m.outs.length, ok = okc(c), fl = goal.map(q => q && q.p != null ? q.p / o.scale : null); cur = null; g.say(`Testing: 600 ${m.unit}.`);
        await many(600, o.scale, fl);
        if (ok) { cur = h; log({q: o.q, a: c.map((v, i) => sn[i].name + ' ' + v).join(', ') + ' of ' + N, why: o.why, skill: 'design'}); g.ok(lanes.x0 + 260, T.y + 120, 'It works'); await g.feedback({ok: true, title: 'Good design.', why: c.map((v, i) => sn[i].name + ' ' + F(v, N)).join(', ') + '. ' + (o.after || 'The bars are close to these chances, not exact.'), next: next()}); return h.done(); }
        var w = goal.findIndex((q, i) => q && !q.ok(c[i])); cur = h; await tell({ok: false, title: sn[w].name + ` has ${c[w]} of ${N}.`, why: goal[w].why(c[w], N), next: 'Change the design'}); clearT(); g.say(o.say); use('o'); bar(); },
      auto: w => { var want = o.sol; if (w && m.outs.some(x => x.s.length)) { m.outs.forEach((x, i) => { if (!x.s.length) { b = 0; set(i); } }); draw(); act('test'); return; } var i = m.outs.findIndex((x, i) => own(i) !== want[i]); if (i < 0) return act('test'); b = want[i]; set(i); draw(); bar(); if (grp) mine(); }
    });
  }
  function sol(c) { var o = []; c.forEach((v, i) => { for (; v > 0; v--) o.push(i); }); return o; }
  function blank(N) { return () => spinner(Array.from({length: N}, () => -1)); }
  var WORD = {
    'an even chance': {f: (v, N) => v === N / 2, p: .5, w: 'An even chance is one half. How many parts are half of N?'}, impossible: {f: v => !v, p: 0, w: 'Impossible means it can never happen: 0 parts.'},
    unlikely: {f: (v, N) => v > 0 && v < N / 2, w: 'Unlikely is less than half, but it can happen.'}, likely: {f: (v, N) => v > N / 2 && v < N, w: 'Likely is more than half, but not every part.'}, certain: {f: (v, N) => v === N, p: 1, w: 'Certain means it always happens: every part.'}
  };
  function words() {
    var N = r.pick([8, 10, 12]), q = r.pick([['an even chance', 'impossible', null, [N / 2, 0, N / 2]], ['likely', 'unlikely', 'impossible', [N - 2, 2, 0]], ['unlikely', 'an even chance', null, [2, N / 2, N / 2 - 2]], ['impossible', 'likely', 'unlikely', [0, N - 2, 2]], ['impossible', 'certain', null, [0, N, 0]]]), tx = q.slice(0, 3);
    return paint({sn: colSn(3, i => COL[i][0] + ': ' + (tx[i] || 'you decide')), m: blank(N), say: 'Paint the spinner so each snail has the chance on its lane.', scale: 1.12, sol: sol(q[3]), q: `Design a spinner with ${N} equal parts. ` + tx.map((t, i) => t ? COL[i][0] + `: ${t}.` : '').join(' ').trim(), why: `Half of ${N} is ${N / 2}. Impossible is 0, certain is all ${N}.`, goal: tx.map(t => { var d = WORD[t]; return d && {p: d.p, ok: v => d.f(v, N), why: () => d.w.replace('N?', N + '?')}; })});
  }
  function fairSpin() {
    if (r.chance(.5)) { var k = r.int(3, 4); return paint({sn: colSn(k), m: blank(12), say: 'Paint a fair spinner: every snail needs the same chance.', scale: .62, sol: sol(Array(k).fill(12 / k)), q: `Share 12 equal parts of a spinner between ${k} snails so the race is fair.`, why: `12 ÷ ${k} = ${12 / k} parts each.`, after: 'Where a colour sits does not matter. Only how many parts it has.', goal: Array.from({length: k}, () => ({p: 1 / k, ok: v => v === 12 / k, why: v => `Fair means the same number of parts for all: 12 ÷ ${k}.`}))}); }
    var N = r.pick([10, 12]); return paint({sn: colSn(3, i => i ? COL[i][0] : 'Red: should move about half the time'), m: blank(N), say: 'Make red move about half the time. Use all three colours.', scale: .8, sol: sol([N / 2, 2, N / 2 - 2]), q: `A spinner has ${N} equal parts. How many must be red so that red comes about half the time?`, why: `Half of ${N} is ${N / 2}.`, goal: [{p: .5, ok: v => v === N / 2, why: v => v === 4 ? 'With three colours, half is not one third. Red needs as many parts as the other two together.' : `Red needs as many parts as all the others together. Half of ${N}?`}, {ok: v => v > 0, why: () => 'Every colour needs at least one part.'}, {ok: v => v > 0, why: () => 'Every colour needs at least one part.'}]});
  }
  function expSpin() {
    var N = r.pick([10, 12]), S = N === 10 ? r.pick([50, 100, 200]) : r.pick([60, 120, 240]), a = r.int(2, 4), b; do b = r.int(2, N === 10 ? 4 : 6); while (b === a); var e = v => v * S / N;
    return paint({sn: colSn(3, i => COL[i][0] + (i === 2 ? ': the rest' : `: about ${e(i ? b : a)} times in ${S} spins`)), m: blank(N), say: 'Paint the spinner so it should give these results.', scale: .75, sol: sol([a, b, N - a - b]), q: `A spinner has ${N} equal parts. In ${S} spins, red should come about ${e(a)} times and blue about ${e(b)} times. How many parts each?`, why: `Each part should come about ${S} ÷ ${N} = ${S / N} times. ${e(a)} ÷ ${S / N} = ${a}.`, goal: [a, b].map(t => ({p: t / N, ok: v => v === t, why: () => S + ` spins over ${N} parts: each part should come about ${S / N} times. How many parts give ${e(t)}?`})).concat([null])});
  }
  function share(kind, k) { return () => { var sn = [['Pink', RB[0]], ['Blue', RB[6]], ['Gold', RB[2]]].slice(0, k).map(x => ({t: x[0][0], name: x[0], c: x[1], label: x[0]})), all = grid(kind).outs, N = all.length, each = N / k,
      S = kind === 'sum4' ? {5: 0, 4: 0, 2: 0, 3: 1, 6: 1, 7: 1, 8: 1} : k === 2 ? {7: 0, 6: 0, 8: 0, 2: 0, 12: 0, 3: 1, 4: 1, 5: 1, 9: 1, 10: 1, 11: 1} : {7: 0, 6: 0, 2: 0, 8: 1, 5: 1, 4: 1, 9: 2, 10: 2, 3: 2, 11: 2, 12: 2};
    if (kind === 'sum4') S = {5: 0, 4: 0, 8: 0, 2: 1, 3: 1, 6: 1, 7: 1}; if (k === 3) S = {7: 0, 6: 0, 2: 0, 8: 1, 5: 1, 3: 1, 4: 2, 9: 2, 10: 2, 11: 2, 12: 2};
    var c = Array(k).fill(0); all.forEach(o => { c[S[o.v]]++; }); if (k === 3) { S = {7: 0, 6: 0, 12: 0, 8: 1, 9: 1, 4: 1, 5: 2, 10: 2, 3: 2, 11: 2, 2: 2}; c = [0, 0, 0]; all.forEach(o => { c[S[o.v]]++; }); }
    return paint({sn: sn, grid: true, m: () => grid(kind), say: 'Share the totals so the race is fair. Tap a square.', scale: k === 2 ? .85 : .6, sol: all.map(o => S[o.v]), q: 'Share the totals ' + (kind === 'sum4' ? '2 to 8 of two spinners numbered 1 to 4' : '2 to 12 of two dice') + ` between ${k} snails so the race is fair.`, why: `There are ${N} squares, so each snail needs ${each}. Other ways to share are right too.`, after: 'Fair means equal numbers of <b>squares</b>, not equal numbers of totals.', goal: sn.map(() => ({p: 1 / k, ok: v => v === each, why: v => `There are ${N} squares, so a fair race needs ${each} each. Count squares, not totals.`}))}); }; }

  /* ── put a flag where the bar will end ── */
  async function expect() {
    var sn = numSn(2, 12), k = r.pick([2, 3, 5, 10]), N = 36 * k, a = r.int(5, 7), b = r.pick([1, 2, 3, 9, 10]), vals = {}, sel = a, X = v => lanes.x0 + v / 11 * (lanes.x1 - lanes.x0), i;
    if (r.chance(.5)) { i = a; a = b; b = i; sel = a; } vals[a] = 0; vals[b] = 0; track(sn); m = grid('sum', sn); draw(); lanes.fixed = 1;
    var ov = ''; for (i = 1; i < 11; i++) ov += `<path d="M${X(i)} ${T.y}v${T.h}" stroke="#C9A366" stroke-width="2" stroke-dasharray="3 7"/>`; ov += `<g class="axis" font-size="${wide ? 18 : 15}">`; for (i = 0; i < 11; i += wide ? 1 : 2) ov += `<text x="${X(i)}" y="${T.y + 0}" class="halo">${i * k}</text>`; trk.querySelector('.over').innerHTML = ov + '</g>'; trk.querySelector('.over').style.pointerEvents = 'none';
    g.say(N + ` rolls are coming. Flag where snails ${a + 2} and ${b + 2} should end.`); use();
    function up() { var f = []; f[a] = vals[a] / 11; f[b] = vals[b] / 11; flags(f); me([sel]); lanes[a].el.classList.add('want'); lanes[b].el.classList.add('want'); ctl.innerHTML = [a, b].map(s => '<span class="sd-set' + (s === sel ? ' on' : '') + `"><b>Snail ${s + 2}</b>` + key('m' + s, L.MINUS) + `<output>${vals[s] * k}</output>` + key('p' + s, '+') + '</span>').join('') + key('go', 'Roll ' + N, 1); }
    function put(i, p) { if (i !== a && i !== b) return; sel = i; if (p) vals[i] = Math.max(0, Math.min(10, Math.round((p.x - lanes.x0) / (lanes.x1 - lanes.x0) * 11))); up(); } up();
    await step({
      snail: put, move: put, key: q => { if (/Arrow(Left|Right)/.test(q)) { vals[sel] = Math.max(0, Math.min(10, vals[sel] + (q === 'ArrowLeft' ? -1 : 1))); up(); return true; } if (/Arrow/.test(q)) { sel = sel === a ? b : a; up(); return true; } },
      act: async q => { if (q !== 'go') { sel = +q.slice(1); vals[sel] = Math.max(0, Math.min(10, vals[sel] + (q[0] === 'p' ? 1 : -1))); up(); return; }
        var h = cur; cur = null; m.color = true; draw(); lanes.forEach(l => { l.n = 0; }); m.N = 0; ctl.innerHTML = '';
        for (i = 1; i <= 24; i++) { while (m.N < N * i / 24) count(turn()); lanes.forEach(l => { l.pos = Math.min(1, l.n / (11 * k)); l.cn.textContent = l.n; }); tally(); await g.wait(i < 6 ? 170 : 80); } await g.wait(400); cur = h;
        var wr = [a, b].filter(s => vals[s] !== ways(s)), ex = s => `Snail ${s + 2} has ${F(ways(s), 36)} of the rolls. ${F(ways(s), 36)} of ${N} = ` + ways(s) * k;
        if (wr.length) { var s = wr[0]; await tell({ok: false, title: `Snail ${s + 2} took ${lanes[s].n} steps. Your flag: ${vals[s] * k}.`, why: (Math.abs(vals[s] * k - N / 11) <= k * .6 ? 'The 11 totals do not get equal shares. ' : '') + `Count the squares for ${s + 2}. Each square should come about ${N} ÷ 36 = ${k} times.`, next: 'Move the flag'}); clearT(); m.color = false; draw(); up(); return; }
        log({q: `Two dice are rolled ${N} times. About how many times should the totals ${a + 2} and ${b + 2} come?`, a: ways(a) * k + ' and ' + ways(b) * k, why: F(ways(a), 36) + ` of ${N} = ${ways(a) * k}.`, skill: 'expected'});
        await g.feedback({ok: true, title: 'Good prediction.', why: ex(a) + `. The dice gave ${lanes[a].n} and ${lanes[b].n}. Expected means <b>about</b>, not exactly.`, next: next()}); h.done(); },
      auto: w => { if (w && vals[a] !== ways(a)) return act('go'); var s = vals[a] !== ways(a) ? a : vals[b] !== ways(b) ? b : -1; if (s < 0) act('go'); else act((vals[s] < ways(s) ? 'p' : 'm') + s); }
    });
  }

  /* ── is this dice fair? ── */
  async function cheat() {
    var load = r.chance(.6) ? r.int(0, 5) : -1, sn = numSn(1, 6), sc; sn.forEach(s => { s.c = RB[(s.v * 2 + 7) % 11]; }); track(sn);
    m = {type: 'die', title: 'Is this dice fair?', unit: 'rolls', part: 'face', N: 0, outs: sn.map((s, i) => ({v: i + 1, s: [i]})), next: () => [load >= 0 && r.chance(.24) ? load : r.int(0, 5)]}; draw(); finish(0);
    async function roll(k) { var h = cur; cur = null; var i, to = m.N + k; for (i = 1; i <= 12; i++) { var is; while (m.N < to - k + k * i / 12) { is = turn(); count(is); } hit(is); line(); await g.wait(70); } hit([]); cur = h; bar(); }
    function line() { var mx = Math.max.apply(0, lanes.map(l => l.n)); sc = Math.max(mx * 1.18, m.N / 6 * 2); lanes.forEach(l => { l.pos = l.n / sc; l.cn.textContent = l.n; }); tally(); var x = lanes.x0 + m.N / 6 / sc * (lanes.x1 - lanes.x0); trk.querySelector('.over').innerHTML = `<path d="M${x} ${T.y - 2}v${T.h + 4}" stroke="#A92B1E" stroke-width="4" stroke-dasharray="10 7"/><text x="${x}" y="${T.y + T.h + (wide ? -8 : -6)}" font-size="${wide ? 19 : 15}" style="fill:#A92B1E" class="halo">fair: about ${Math.round(m.N / 6)} each</text>`; }
    function bar() { ctl.innerHTML = key('r10', 'Roll 10') + key('r100', 'Roll 100') + key('fair', 'It is fair', 1) + '<span class="sd-lab">or tap the snail it helps</span>'; }
    ctl.innerHTML = ''; await g.wait(200); cur = {}; await roll(12); g.say('Roll until you are sure. Fair, or does it help one snail?'); use('s');
    await step({
      act: async a => { if (a[0] === 'r') return roll(+a.slice(1)); judge(-1); }, snail: i => { judge(i); },
      auto: w => { if (w && m.N < 100) return judge(-1); if (m.N < 200) return act('r100'); judge(w ? (load + 2) % 6 : load); }
    });
    async function judge(i) {
      var N = m.N, f = Math.round(N / 6), h = cur;
      if (N < 150) return tell({ok: false, title: 'Too early to tell.', why: `After only ${N} rolls, a fair dice looks uneven too. Collect more data, then decide.`, next: 'Roll more'});
      if (i !== load) return tell({ok: false, title: load < 0 ? 'Look at the red line again.' : i < 0 ? 'One bar is far from the red line.' : 'Another snail gets more help.', why: load < 0 ? `Every bar is near ${f}. Small differences are normal luck.` : `Snail ${load + 1} has ${lanes[load].n}. A fair dice gives about ${f}.`, next: 'Decide again'});
      cur = null; log({q: `A dice is rolled ${N} times. The results for 1 to 6 are ` + lanes.map(l => l.n).join(', ') + '. Is it fair?', a: load < 0 ? 'Yes, it looks fair' : 'No, it helps ' + (load + 1), why: `Fair: about ${N} ÷ 6 = ${f} each.`, skill: 'data'});
      await g.feedback({ok: true, title: load < 0 ? 'It looks fair.' : `Not fair. It helps snail ${load + 1}.`, why: (load < 0 ? `All six results are close to ${f}. ` : lanes[load].n + ` is far more than ${f}. `) + `With ${N} rolls, you can trust the pattern.`, next: next()}); h.done();
    }
  }

  /* ── is it due? The machine has no memory ── */
  async function due() {
    var c = r.chance(.65), face = r.pick(['H', 'T']), k = c ? r.int(5, 6) : 10, p = c ? F(1, 2) : F(1, 6), nm = {H: 'heads', T: 'tails'}, o = face === 'H' ? 'T' : 'H', past = Array.from({length: k}, () => c ? face : r.int(1, 5)), want = c ? nm[o] : 'a 6',
      sn = c ? [{t: 'H', name: 'Heads', label: 'Heads next', c: RB[2]}, {t: 'T', name: 'Tails', label: 'Tails next', c: RB[7]}] : [{t: '6', name: 'Six', label: 'a 6 next', c: RB[0]}, {t: 'N', name: 'Not six', label: 'not a 6 next', c: RB[6]}];
    track(sn); m = {type: 'line', coin: c, past: past, title: c ? k + ` ${nm[face]} in a row` : 'Ten rolls and no 6', unit: 'tests', outs: [{s: [0]}, {s: [1]}], next: () => { var run = 0, x; if (c) { while (run < k) { x = r.int(0, 1); run = x === (face === 'H' ? 0 : 1) ? run + 1 : 0; } return [r.int(0, 1)]; } while (run < k) { run = r.int(1, 6) === 6 ? 0 : run + 1; } return [r.int(1, 6) === 6 ? 0 : 1]; }}; draw(); finish(0);
    g.say((c ? 'A fair coin. ' : 'A fair dice. ') + `What is the chance of ${want} next?`); use(); var op = [['up', 'More than ' + p], ['eq', 'Still ' + p], ['dn', 'Less than ' + p]]; ctl.innerHTML = op.map(q => key(q[0], q[1])).join('');
    var a = await step({act: a => { cur.done(a); }, key: q => { if (op[+q - 1]) { act(op[+q - 1][0]); return true; } }, auto: w => { act(w ? 'up' : 'eq'); }}), ok = a === 'eq'; if (!ok) slips++;
    g.say('Test it: wait for ' + (c ? k + ` ${nm[face]} in a row` : 'ten rolls with no 6') + ', then look at the next.'); var pr = c ? [.5, .5] : [1 / 6, 5 / 6]; await many(200, 1.1, pr.map(v => v / 1.1));
    log({q: (c ? `A fair coin lands on ${nm[face]} ${k} times in a row.` : 'A fair dice gives no 6 in ten rolls.') + ` What is the chance of ${want} next?`, a: p, why: 'The ' + (c ? 'coin' : 'dice') + ' has no memory.', skill: 'independent'});
    await g.feedback({ok: ok, title: ok ? 'Yes. The ' + (c ? 'coin' : 'dice') + ' has no memory.' : 'Nothing is "due".', why: `We found 200 runs like this one. Next came ${want} ` + lanes[c ? (o === 'H' ? 0 : 1) : 0].n + ` times. The chance stays ${p} every time.`, next: next()});
  }

  /* ── two draws and a tree ── */
  function tree(keep) { return async () => { var q = keep ? r.pick([[3, 1], [6, 3], [4, 2], [5, 3], [3, 3], [4, 4], [5, 2], [2, 4]]) : r.pick([[3, 3], [4, 4], [3, 2], [2, 3], [4, 1], [2, 5]]), R = q[0], Z = q[1], N = R + Z, d = keep ? 1 : 0, N2 = N - d, lh = wide ? 132 : 92, D = N * N2, ty = T.y + lh + (wide ? 14 : 10), th = T.h - lh - (wide ? 12 : 8), X = f => T.x + T.w * f, Y = f => ty + th * f,
      sn = [{t: '=', name: 'Same', label: 'Same: both counters match', c: RB[4]}, {t: '≠', name: 'Different', label: 'Different: one red, one blue', c: RB[8]}], v = {}, all = sol([R, Z]);
    track(sn, {h: lh}); m = bag(all); draw(); finish(8); var g2 = trk.querySelector('.over'), at = null;
    function look(first) { m.outs.forEach(o => { o.out = 0; }); if (first != null && keep) { var o = m.outs.filter(o => o.c === first)[0]; o.out = 1; } m.title = first == null ? 'First draw' : 'After a ' + (first ? 'blue' : 'red') + (keep ? ', kept out' : ', put back'); draw(); }
    function fr(x, y, id) { var a = v[id], z = wide ? 21 : 14, on = at === id, w = z * 2.1; return `<g transform="translate(${x} ${y})"><rect x="` + -w / 2 + '" y="' + -z * 1.25 + `" width="${w}" height="${z * 2.5}" rx="8" fill="` + (on ? '#FBE27D' : '#fff') + `" stroke-width="${on ? 4 : 2.5}"/>` + (a ? '<text y="' + -z * .2 + `" font-size="${z}">${a[0]}</text><path d="M` + -z * .7 + ` 0h${z * 1.4}" stroke-width="2.4"/><text y="${z * .98}" font-size="${z}">${a[1]}</text>` : `<text y="${z * .4}" font-size="${z * 1.2}">?</text>`) + '</g>'; }
    function paintT() {
      var s = `<rect x="${T.x - 5}" y="${ty - 2}" width="${T.w + 10}" height="${th + 6}" rx="16" fill="#EAF6E4" stroke-width="4"/>`, br = (x0, y0, x1, y1) => { var p = `M${X(x0)} ${Y(y0)}Q${X((x0 + x1) / 2)} ${Y(y0 + (y1 - y0) * .15)} ${X(x1)} ` + Y(y1); return `<path d="${p}" fill="none" stroke-width="${wide ? 13 : 10}"/><path d="${p}" fill="none" stroke="#8FCB9F" stroke-width="${wide ? 7 : 5}"/>`; }, nd = (x, y, c) => { var z = wide ? 21 : 14; return `<circle cx="${X(x)}" cy="${Y(y)}" r="${z}" fill="${COL[c][1]}" stroke-width="3.4"/><text x="${X(x)}" y="${Y(y) + z * .34}" font-size="${z}">${COL[c][2]}</text>`; };
      s += br(.03, .5, .3, .25) + br(.03, .5, .3, .75) + [0, 1, 2, 3].map(i => br(.3, i < 2 ? .25 : .75, .62, .125 + i * .25)).join('') + `<circle cx="${X(.035)}" cy="${Y(.5)}" r="${wide ? 10 : 7}" fill="#D08A4E" stroke-width="3.4"/>` + nd(.3, .25, 0) + nd(.3, .75, 1) + [0, 1, 2, 3].map(i => nd(.62, .125 + i * .25, i % 2)).join('');
      s += fr(X(.16), Y(.27), 'R') + fr(X(.16), Y(.73), 'B') + ['RR', 'RB', 'BR', 'BB'].map((id, i) => fr(X(.47), Y([.13, .37, .63, .87][i]), id) + fr(X(.8), Y(.125 + i * .25), 'p' + id)).join(''); g2.innerHTML = s;
      g2.innerHTML += ['Same', 'Different', 'Different', 'Same'].map((t, i) => `<text x="${X(.71)}" y="${Y(.125 + i * .25) + 7}" font-size="20">=</text><text class="l" x="${X(wide ? .845 : .85)}" y="${Y(.125 + i * .25) + 6}" font-size="${wide ? 18 : 14}">${t}</text>`).join('');
    }
    async function put(id, say, good, wrong, why, then) {
      at = id; paintT(); g.say(say); use(); var seen = [good[0] / good[1]], op = [good]; wrong.forEach(w => { var z = w[0] / w[1]; if (op.length < 4 && w[0] >= 0 && seen.every(s => Math.abs(s - z) > 1e-9)) { seen.push(z); op.push(w); } }); op = r.shuffle(op); ctl.innerHTML = op.map((w, i) => key('c' + i, F(w[0], w[1]))).join('');
      await step({act: async a => { var w = op[+a.slice(1)]; if (w === good) { v[id] = good; then(); at = null; paintT(); g.sfx('ok'); return cur.done(); } await tell({ok: false, title: F(w[0], w[1]) + ' does not match ' + (id[0] === 'p' ? 'this path.' : 'the bag.'), why: why, next: 'Choose again'}); }, key: k => { if (op[+k - 1]) { act('c' + (+k - 1)); return true; } }, auto: w => { act('c' + op.findIndex(x => (x === good) === !w)); }});
    }
    look(); await put('R', 'Two draws' + (keep ? ', nothing goes back' : '. The counter goes back') + '. Chance of red first?', [R, N], [[R, Z], [Z, N], [1, N], [R + 1, N]], `There are ${R} red counters out of ${N} counters in the bag.`, () => { v.B = [Z, N]; });
    look(0); await put('RR', 'Red came first' + (keep ? ' and stays out' : ' and went back') + '. Chance of red now?', [R - d, N2], [keep ? [R, N] : [R - 1, N - 1], [R - (1 - d), N2 - (1 - d)], [R - 1, N], [R, N - 1]], keep ? `Look in the bag. ${N2} counters are left and ${R - 1} of them ` + (R === 2 ? 'is' : 'are') + ' red.' : `The red counter went back. The bag is full again: ${R} red of ${N}.`, () => { v.RB = [Z, N2]; });
    look(1); await put('BR', 'This time blue came first. Chance of red now?', [R, N2], [[R, keep ? N : N - 1], [R - 1, N2], [R - 1, N], [Z, N2]], keep ? `A blue is out, so ${N2} counters are left. All ${R} reds are still inside.` : `The blue went back. The bag is the same as before: ${R} red of ${N}.`, () => { v.BB = [Z - d, N2]; });
    look(); await put('pRR', 'Chance of red, then red? Follow the path.', [R * (R - d), D], [[2 * R - d, N + N2], [R * N2 + (R - d) * N, D], [R - d, N2], [R, N]], `Red and then red: multiply along the path. ${F(R, N)} × ${F(R - d, N2)}. Adding gives a bigger chance, but two reds are harder than one.`, () => { v.pRB = v.pBR = [R * Z, D]; v.pBB = [Z * (Z - d), D]; });
    var A = v.pRR[0] + v.pBB[0], E = 2 * R * Z, want = A === E ? 2 : A > E ? 0 : 1, sel = -1; g.say('Which snail has the better chance? Add its two paths.'); use('s'); ctl.innerHTML = key('0', 'Same') + key('1', 'Different') + key('2', 'Equal chance');
    var c = await step({snail: i => { cur.done(i); }, act: a => { cur.done(+a); }, auto: w => { act(w ? (want + 1) % 3 : want); }}), ok = c === want; if (!ok) slips++; if (c < 2) me([c]);
    m.title = keep ? 'Two draws, none goes back' : 'Two draws, the first goes back'; m.unit = 'pairs'; m.next = () => { var a = r.int(0, N - 1), b; do b = r.int(0, N - 1); while (keep && b === a); m.last = m.outs[a].c === m.outs[b].c ? 0 : 1; return [a, b]; }; m.outs.forEach(o => { o.s = []; }); var cnt = count; count = is => { m.N++; lanes[m.last].n++; return [m.last]; }; draw(); g.say('Race! Each pair of counters moves one snail.');
    var win = (await run(8, c < 2 ? [c] : []))[0]; count = cnt; var sums = `Same: ${F(v.pRR[0], D)} + ${F(v.pBB[0], D)} = ${F(A, D)}. Different: ${F(E, D)}.`;
    log({q: `A bag has ${R} red and ${Z} blue counters. Two are drawn ` + (keep ? 'without' : 'with') + ' replacement. Which is more likely, the same colour or different colours?', a: want === 2 ? `Equal: ${F(1, 2)} each` : sn[want].name + ': ' + simp(Math.max(A, E), D), why: sums, skill: 'tree'});
    await g.feedback({ok: ok, title: ok ? (want === 2 ? 'Yes, a fair race.' : c === win ? 'Good decision, and it won.' : 'Good decision, unlucky result.') : want === 2 ? 'The chances are equal.' : sn[want].name + ' had the better chance.', why: sums + (ok && want < 2 && c !== win ? ' You chose well, so <b>you score</b>.' : ''), next: next()}); }; }

  var SET = {
    bronze: [hello, colours, words, faces, due, fairSpin, bags, derby()],
    silver: [derby({hide: true}), expect, bags, share('sum4', 2), cheat, other('diff'), expSpin, derby({hide: true, team: 3, long: 0, need: 6, ask: 'Choose three snails for your team.'})],
    gold: [other('coin'), tree(false), share('sum', 2), tree(true), due, other('max'), tree(true), share('sum', 3)]
  }[g.level];
  (async function () { for (; n < ROUNDS; n++) { slips = 0; g.dots(n, ROUNDS, bad); lanes.fixed = 0; await SET[n](); } g.end({line: 'You are scored on good choices, never on luck.'}); })();
}

document.head.appendChild(L.h('style', '', '.sd{stroke:#1F2A2E;stroke-width:0;stroke-linejoin:round;stroke-linecap:round}.sd text{text-anchor:middle;font-weight:700;fill:#1F2A2E;stroke-width:0}.sd .l{text-anchor:start}.sd .r{text-anchor:end}.sd .halo{stroke:#FFF9EC;stroke-width:6;paint-order:stroke}.sd-pick .lane{cursor:pointer}.sd-pick .lane:hover .bed{fill:#FFF3B8}.lane.me .bed{stroke:#1F2A2E;stroke-width:4;fill:#FFF0A8}.lane.want .bed{fill:#FFF0A8}.lane .bed{transition:fill .15s}.sd-out .o{cursor:pointer}.sd-out .o:hover rect,.sd-out .o:hover path,.sd-out .o:hover>circle{filter:brightness(1.06);stroke-width:4.5}.o.hi>rect,.o.hi>path,.o.hi>circle{stroke-width:7}.o.hi{filter:drop-shadow(0 0 7px #fff)}.hd{transition:transform .15s;transform-box:fill-box;transform-origin:center}.hd.hi{transform:scale(1.16)}.arr{transition:transform .3s cubic-bezier(.2,.7,.3,1);pointer-events:none}.sd-ctl{display:flex;align-items:center;justify-content:center;gap:14px;flex-wrap:nowrap}.sd-ctl .llg-key{min-height:60px;font-weight:700;white-space:nowrap}.sd-ctl .llg-key--main{color:#fff}.sd-you,.sd-lab{display:inline-flex;align-items:center;gap:8px;min-height:52px;padding:6px 20px;border:2.5px solid #1F2A2E;border-radius:16px;background:#FFF9EC;font-size:22px}.sd-lab{border:0;background:none;padding:0;font-weight:700}.sd-you svg{width:26px}.sd-br{background:var(--c)!important}.sd-br[aria-pressed=true]{box-shadow:0 0 0 4px #fff,0 0 0 8px #1F2A2E}.sd-set{display:flex;align-items:center;gap:10px;padding:5px 12px;border:2.5px solid #1F2A2E;border-radius:18px;background:#FFF9EC;font-size:21px}.sd-set.on{background:#FFF0A8}.sd-set output{min-width:44px;text-align:center;font:700 28px/1 Fraunces,serif}.sd-set .llg-key{min-height:50px;min-width:50px;padding:4px;font-size:26px!important}@container (max-width:640px){.sd-ctl{gap:6px}.sd-ctl .llg-key{min-height:48px;padding:4px 11px;font-size:17px!important}.sd-you{font-size:16px;padding:4px 10px;min-height:46px;line-height:1.2}.sd-lab{font-size:15px;line-height:1.1}.sd-lab:first-child{display:none}.sd-br+.sd-br{margin-left:3px}.sd-set{gap:3px;padding:3px 5px;font-size:14px;line-height:1.05}.sd-set output{min-width:28px;font-size:20px}.sd-set .llg-key{min-width:36px;min-height:44px;font-size:22px!important}}'));

L.game({
  id: 'snail-derby', name: 'Snail Derby', topic: 'Probability', grades: '6 to 9', time: '10 min', tone: 'green',
  goal: 'Snails race on dice, spinners and bags. Work out who has the best chance <b>before</b> the race. A good choice scores, even when luck goes the other way.',
  how: ['Choose a snail, or build the machine that moves them.', 'Prove it: mark the outcomes and count them.', 'Watch the race. Then repeat it many times.'],
  levels: {bronze: 'Chance words, fractions', silver: 'Two dice, expected results', gold: 'Trees, fair games'}, keys: 'Arrows or numbers choose. Enter goes on.',
  sky: 'linear-gradient(#BFE4F5,#E9F6EE 40%)', start: start,
  cover: () => { var s = `<svg class="sd" viewBox="0 0 500 460" preserveAspectRatio="xMidYMid slice"><rect width="500" height="460" fill="#BFE4F5"/><circle cx="420" cy="70" r="40" fill="#FBE27D" stroke-width="4"/><path d="M-10 170q26-34 60-14 20-36 62-12 30-34 66-4 34-30 66 2 32-30 64-2 34-26 64 4 30-28 62-6 30-22 76 12v40H-10z" fill="#8FCB9F" stroke-width="4"/><path d="M0 178h500v282H0z" fill="#BFE3B4"/>`;
    [['#F7E8C8', 190], ['#F1DCB2', 270], ['#F7E8C8', 350]].forEach(q => { s += `<path d="M-10 ${q[1]}h520v80H-10z" fill="${q[0]}" stroke-width="4"/>`; });
    [[0, 5, 190, 150, 1.12], [6, 7, 270, 330, 1.18], [2, 10, 350, 90, 1.12]].forEach(q => { var y = q[2] + 80 - 72 * q[4]; s += `<path d="M-10 ${q[2] + 52}h${q[3] - 10}v24H-10z" fill="${RB[q[1] - 2]}" stroke-width="4"/><g transform="translate(${q[3] - 50} ${y}) scale(${q[4]})">${snail(RB[q[1] - 2], q[1])}</g>`; });
    return s + `<path d="M452 192v236" stroke-width="5" stroke-dasharray="12 9"/>` + lettuce(478, 232, .9) + lettuce(478, 312, .9) + lettuce(478, 392, .9) + `<g transform="rotate(-12 110 90)">${die(110, 90, 92, 3)}</g><g transform="rotate(10 232 80)">` + die(232, 80, 92, 4, '#FDEAF3') + '</g>' + shroom(60, 452, .8, '#F3A69C') + flower(330, 80, 1.1, '#F5B8D3') + '</svg>'; }
});
})();
