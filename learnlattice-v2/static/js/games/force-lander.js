/* Force Lander: resultant forces. Plan the force on Pip for each 2-second step, say what a locked step will do, then let go.
   The flight is worked out from the RESULTANT (v changes by R ÷ m × t), so a wrong arrow gives a wrong flight that you can see.
   Speeds are along the direction of travel: + is with the motion, − is against it. */
(function () {
'use strict';
var L = window.LLG, M = L.MINUS, INK = '#1F2A2E', ROUNDS = 8, T2 = 2;
var COL = {thrust: '#F58A4B', weight: '#A77BE8', friction: '#C98B4E', drag: '#5AA5E6', res: '#3FAE66'};
var PLAN = {
  bronze: ['land2', 'dock2', 'haul2', 'lift3', 'land3?', 'dock3?', 'haul3?', 'land4?'],
  silver: ['land3', 'chute', 'dock3?', 'twin', 'haul3?', 'push', 'lift4', 'chute'],
  gold: ['dock2', 'land3', 'twin', 'haul3', 'lift3?', 'dock4?', 'twin', 'land4?']
};
var WORLDS = [
  {sky: ['#86DAD3', '#FFF6D2'], g: '#7CCB9A', d: '#4FA878', hill: '#A9E0C4', a: '#F5B8D3', b: '#FBE27D'},
  {sky: ['#A98CEB', '#FFD6E6'], g: '#B08CE6', d: '#7F57C6', hill: '#CDB6F1', a: '#99D6D1', b: '#F6AC80'},
  {sky: ['#FF9F73', '#FFF1C4'], g: '#F0A35E', d: '#C96F34', hill: '#FBC892', a: '#ADDCB9', b: '#F5B8D3'},
  {sky: ['#F48DB6', '#FFEBD0'], g: '#EE86AE', d: '#C4527F', hill: '#F9B9CF', a: '#FBE27D', b: '#99D6D1'},
  {sky: ['#6FB4F2', '#E8FAF4'], g: '#74A9E8', d: '#4277BC', hill: '#A6CBEE', a: '#F6AC80', b: '#ADDCB9'}
];
function S(fill, w) { return ' fill="' + fill + '" stroke="' + INK + '" stroke-width="' + (w || 3.5) + '" stroke-linejoin="round" stroke-linecap="round"'; }

/* ── drawing ── */
function pip(kind, mood) {
  var eye = mood === 'sad' ? '<path d="M-19 -20l12 7M19 -20l-12 7M-19 -11l12 -4M19 -11l-12 -4" fill="none" stroke="' + INK + '" stroke-width="3.4" stroke-linecap="round"/><path d="M-8 3q8 -8 16 0" fill="none" stroke="' + INK + '" stroke-width="3.2" stroke-linecap="round"/>'
    : mood === 'glad' ? '<path d="M-20 -14q6 -10 12 0M8 -14q6 -10 12 0" fill="none" stroke="' + INK + '" stroke-width="3.6" stroke-linecap="round"/><path d="M-10 -4h20q-1 11 -10 11t-10 -11z" fill="#A92B1E" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>'
    : '<g class="frl-blink"><circle cx="-13" cy="-16" r="6.5" fill="' + INK + '"/><circle cx="13" cy="-16" r="6.5" fill="' + INK + '"/><circle cx="-11" cy="-18.500" r="2.200" fill="#fff"/><circle cx="15" cy="-18.500" r="2.200" fill="#fff"/></g><path d="M-8 -2q8 8 16 0" fill="none" stroke="' + INK + '" stroke-width="3.2" stroke-linecap="round"/>';
  var s = '<path d="M26 -48l12 -20" fill="none" stroke="' + INK + '" stroke-width="3.5" stroke-linecap="round"/><circle cx="40" cy="-72" r="7"' + S('#FBE27D', 3) + '/>';
  if (kind === 'rover') s = '<path d="M-52 34h104l-8 14h-88z"' + S('#C6D0D9') + '/>' + s;
  else if (kind === 'ship') s = '<path d="M-44 -14l-20 -7v34l20 -6zM44 -14l20 -7v34l-20 -6z"' + S('#C6D0D9') + '/>' + s;
  else s = '<path d="M-34 32l-16 26M34 32l16 26" fill="none" stroke="' + INK + '" stroke-width="7" stroke-linecap="round"/><path d="M-64 60h26M38 60h26" stroke="' + INK + '" stroke-width="9" stroke-linecap="round"/><path d="M-32 36h18l5 13h-28zM14 36h18l5 13h-28z"' + S('#C6D0D9', 3) + '/>' + s;
  s += '<path d="M-46 28V-8C-46 -42 -24 -56 0 -56S46 -42 46 -8V28Q46 40 34 40H-34Q-46 40 -46 28z"' + S('#FBE27D', 4) + '/><path d="M-44 19h88v9q0 10 -10 10H-34q-10 0 -10 -10z" fill="#F6AC80"/><path d="M-46 18h92" stroke="' + INK + '" stroke-width="3"/><circle cx="-22" cy="28.500" r="3.500" fill="#fff"/><circle cx="0" cy="28.500" r="3.500" fill="#fff"/><circle cx="22" cy="28.500" r="3.500" fill="#fff"/>' +
    '<ellipse cx="0" cy="-13" rx="33" ry="26"' + S('#E9F8FD', 3.5) + '/>' + eye + '<g fill="#F0719F" opacity=".5"><ellipse cx="-22" cy="-4" rx="5" ry="3.400"/><ellipse cx="22" cy="-4" rx="5" ry="3.400"/></g>';
  if (kind === 'rover') s += '<g class="frl-wh"><circle cx="-31" cy="50" r="16"' + S('#5B6A73', 4) + '/><circle cx="31" cy="50" r="16"' + S('#5B6A73', 4) + '/><path data-x="-31" d="M-31 40v20M-41 50h20" stroke="#fff" stroke-width="3"/><path data-x="31" d="M31 40v20M21 50h20" stroke="#fff" stroke-width="3"/></g>';
  return s;
}
function pod(t, kg) { return '<path d="M-40 26V-6C-40 -34 -20 -44 0 -44S40 -34 40 -6V26q0 10 -10 10H-30q-10 0 -10 -10z"' + S(t.wash, 4) + '/><rect x="-30" y="-14" width="60" height="34" rx="9"' + S('#fff', 3) + '/><text y="11" font-size="22" font-weight="700" text-anchor="middle" fill="' + INK + '">' + kg + ' kg</text>'; }
function parcel(x, y, k) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + (k || 1) + ')"><rect x="-20" y="-34" width="40" height="34" rx="4"' + S('#F5B8D3', 3) + '/><path d="M0 -34v34M-20 -18h40M0 -34q-14 -14 -14 -3 2 5 14 3 12 2 14 -3 0 -11 -14 3" fill="none" stroke="#B0155F" stroke-width="3.4"/></g>'; }
function plant(k, w, x, y, s) {
  var p = ['<path d="M0 0V-46" stroke="' + INK + '" stroke-width="6" stroke-linecap="round"/><circle cy="-66" r="27"' + S(w.a) + '/><path d="M-12 -72q10 -14 22 -4" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>',
    '<path d="M-10 0q4 -26 0 -40h22q-6 18 -2 40z"' + S('#FFF9E9') + '/><path d="M-36 -36q36 -52 74 0z"' + S(w.b) + '/><circle cx="-8" cy="-48" r="5" fill="#fff"/><circle cx="14" cy="-45" r="4" fill="#fff"/>',
    '<path d="M-22 0l6 -38 14 -20 12 22 4 36z"' + S(w.a) + '/><path d="M8 0l6 -24 12 -8 6 32z"' + S(w.b) + '/>',
    '<path d="M0 0Q-4 -30 -22 -44M0 0Q2 -34 0 -60M0 0Q6 -28 24 -40" fill="none" stroke="' + INK + '" stroke-width="4.500" stroke-linecap="round"/><circle cx="-24" cy="-48" r="9"' + S(w.b, 3) + '/><circle cy="-66" r="10"' + S(w.a, 3) + '/><circle cx="27" cy="-44" r="9"' + S(w.b, 3) + '/>'][k % 4];
  return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' + p + '</g>';
}
function cloud(x, y, k, c) { return '<path transform="translate(' + x + ' ' + y + ') scale(' + k + ')" d="M-52 14c-16 0 -20 -22 -2 -25 0 -22 30 -26 38 -9 14 -12 36 0 32 16 20 -2 22 19 6 19z"' + S(c || '#fff', 3) + '/>'; }
function planet(x, y, r, c, ring) { return '<g transform="translate(' + x + ' ' + y + ')"><circle r="' + r + '"' + S(c) + '/><path d="M' + -r * .7 + ' ' + -r * .2 + 'q' + r * .7 + ' ' + r * .3 + ' ' + r * 1.4 + ' 0M' + -r * .6 + ' ' + r * .35 + 'q' + r * .6 + ' ' + r * .25 + ' ' + r * 1.2 + ' 0" fill="none" stroke="#fff" stroke-width="' + r * .13 + '" opacity=".55" stroke-linecap="round"/>' + (ring ? '<path d="M' + -r * .96 + ' ' + r * .1 + 'C' + -r * 2.300 + ' ' + r * .75 + ' ' + r * .4 + ' ' + r * .6 + ' ' + r * 1.500 + ' ' + -r * .35 + 'q' + r * .7 + ' ' + -r * .62 + ' ' + -r * .56 + ' ' + -r * .1 + '" fill="none" stroke="' + INK + '" stroke-width="3.5" stroke-linecap="round"/>' : '') + '</g>'; }
function who(seed, x, y, k, mood, o) { return '<g transform="translate(' + (x - 60 * k) + ' ' + (y - 113 * k) + ') scale(' + k + ')">' + L.creature(seed, Object.assign({mood: mood}, o)).replace(/<svg[^>]*>|<\/svg>/g, '') + '</g>'; }
/* an arrow from (x,y), len along (dx,dy) */
function arrow(x, y, dx, dy, len, col, w) {
  if (len < 3) return ''; w = w || 13; var hd = Math.min(len, w * 1.7), px = -dy, py = dx, b = len - hd;
  function q(a, s) { return (x + dx * a + px * s).toFixed(1) + ' ' + (y + dy * a + py * s).toFixed(1); }
  return '<path d="M' + q(0, -w / 2) + 'L' + q(b, -w / 2) + 'L' + q(b, -w * 1.15) + 'L' + q(len, 0) + 'L' + q(b, w * 1.15) + 'L' + q(b, w / 2) + 'L' + q(0, w / 2) + 'z"' + S(col, 3) + '/>';
}
function bars(k) { // little motion icon: the gaps show the speed
  var h = {up: [7, 14, 21], same: [14, 14, 14], down: [21, 14, 7], still: [3, 3, 3], back: [14, 7, 3]}[k], c = {up: '#ADDCB9', same: '#A6CBEE', down: '#F6AC80', still: '#fff', back: '#CDB6F1'}[k];
  return '<svg viewBox="0 0 34 24" class="frl-ic">' + h.map(function (a, i) { return '<rect x="' + (2 + i * 11) + '" y="' + (23 - a) + '" width="8" height="' + (a - 1) + '" rx="2" fill="' + c + '" stroke="' + INK + '" stroke-width="2"/>'; }).join('') + '</svg>';
}

/* ── missions ── */
function path(r, kind, n, lv) {
  var gold = lv === 'gold', u = gold ? 2 : 1, end = kind === 'lift' || kind === 'haul' ? 0 : gold ? 2 : 1, top = gold ? 10 : 8;
  for (var z = 0; z < 4000; z++) {
    var v = [kind === 'lift' ? 0 : gold ? 2 * r.int(kind === 'dock' ? 0 : 1, 4) : r.int(3, 7)], last = 9, okay = true;
    for (var i = 0; i < n && okay; i++) {
      var s = i === n - 1 ? -1 : r.pick([0, 0, 1, -1]), k = s * u * r.int(1, gold ? 3 : 4); if (s === last || i === 0 && kind === 'lift' && s <= 0) okay = false; last = s; v.push(v[i] + k); if (v[i + 1] > top || v[i + 1] < (i < n - 1 ? 1 : 0)) okay = false;
    }
    if (okay && v[n] === end && (n < 3 || v.some(function (a, i) { return i && a === v[i - 1]; }))) return v;
  }
  return [4, 4, end];
}
function make(r, lv, code, idx) {
  var kind = code.slice(0, 4), n = +(code.match(/\d/) || [0])[0], lock = /\?/.test(code), m = {kind: kind, n: n, w: WORLDS[(idx * 2 + r.int(0, 1)) % 5], lv: lv, plan: [], guess: {}, slips: 0, seed: 'fl' + r.int(1, 999)}, j;
  if (kind === 'chut') return chute(r, m, idx); if (kind === 'twin') return twin(r, m, lv); if (kind === 'push') return pushOff(r, m);
  m.steps = 1; m.v = path(r, kind, n, lv); m.lock = -1;
  if (lock) { var can = []; for (j = 0; j < n; j++) if (m.v[j] > 0 && (j < n - 1 || kind === 'haul')) can.push(j); m.lock = r.pick(can); }
  if (lv === 'gold') { m.m = r.pick([2, 4, 5, 10]); m.unit = m.m < 5 ? 2 : 5; } else { m.unit = lv === 'silver' ? 5 : 1; m.m = 2 * m.unit; }
  var U = m.unit, f;
  if (kind === 'land' || kind === 'lift') {
    m.dp = kind === 'land' ? 'down' : 'up'; m.dn = kind === 'land' ? 'up' : 'down'; var sg = kind === 'land' ? 1 : -1;
    var big = 0; for (j = 0; j < n; j++) big = Math.max(big, sg * (m.v[j + 1] - m.v[j]));
    if (lv === 'gold') { m.gf = Math.max(r.pick([2, 3, 4, 5]), big / 2); m.W = m.m * m.gf; m.oth = [{n: 'Weight', v: sg * m.W, c: 'weight'}]; }
    else if (lv === 'silver') { var cg = r.int(2, 4), pw = Math.max(r.int(3, 6), big + 1 - cg); m.W = (cg + pw) * 5; m.oth = [{n: 'Pip\'s weight', v: sg * pw * 5, c: 'weight'}, {n: 'Parcel\'s weight', v: sg * cg * 5, c: 'weight'}]; m.cargo = 1; }
    else { m.W = Math.max(r.int(3, 6), big); m.oth = [{n: 'Weight', v: sg * m.W, c: 'weight'}]; }
    m.pd = -sg; m.name = 'Thrust'; m.lo = 0;
  } else {
    m.dp = 'forward'; m.dn = 'back'; m.pd = 1; m.name = kind === 'dock' ? 'Thrust' : 'Push'; m.oth = [];
    if (kind === 'haul') {
      f = lv === 'gold' ? m.m * r.int(1, 2) : lv === 'silver' ? 5 * r.int(3, 5) : r.int(2, 4);
      if (lock) { var d = m.v[m.lock] - m.v[m.lock + 1]; if (lv === 'gold' ? d > 0 : d >= (lv === 'silver' ? 3 : 2)) f = m.m * d / 2; } // an engine that is off: friction alone slows it
      if (lv === 'silver') m.oth = [{n: 'Friction on Pip', v: -(f - 5), c: 'friction'}, {n: 'Friction on trailer', v: -5, c: 'friction'}]; else m.oth = [{n: 'Friction', v: -f, c: 'friction'}];
      m.f = f;
    } else if (lv === 'silver') m.oth = [{n: 'Tractor beam', v: 5 * r.int(2, 4), c: 'drag'}];
  }
  m.sum = m.oth.reduce(function (a, o) { return a + o.v; }, 0);
  m.need = m.v.slice(1).map(function (v, i) { return (m.m * (v - m.v[i]) / T2 - m.sum) * m.pd; });
  var mx = Math.max.apply(0, m.need.map(Math.abs).concat(m.oth.map(function (o) { return Math.abs(o.v); })));
  m.max = lv === 'bronze' ? Math.max(8, mx + 2) : Math.ceil((mx * 1.25 + U) / U) * U; if (m.lo == null) m.lo = -m.max;
  if (m.lock >= 0) m.plan[m.lock] = m.need[m.lock];
  m.D = 0; for (j = 0; j < n; j++) m.D += (m.v[j] + m.v[j + 1]) / 2 * T2; m.T = n * T2; m.vmax = Math.max(lv === 'gold' ? 8 : 6, Math.max.apply(0, m.v) + (lv === 'gold' ? 2 : 1)); if (m.vmax % 2) m.vmax++;
  if (m.lock >= 0) ask(r, m);
  return m;
}
function ask(r, m) {
  var i = m.lock, a = m.v[i], b = m.v[i + 1], tr = b > a ? 'up' : b < a ? 'down' : 'same', alt = m.kind === 'land' && b < a ? 'back' : 'stop';
  if (m.lv === 'gold') {
    var d = b - a, c = [[b, ''], [a + d / 2, 'That is one second of change. The step lasts 2 seconds.'], [a - d, 'Check the direction of the resultant. Is it with the motion or against it?'], [a, 'The forces are not balanced here, so the speed must change.'], [a + 2 * d, 'Too much. Use change = a × 2 s once.'], [b + 2, 'Work out the resultant first, then a = F ÷ m, then × 2 s.'], [b + 4, 'Work out the resultant first, then a = F ÷ m, then × 2 s.'], [b + 1, 'Work out the resultant first, then a = F ÷ m, then × 2 s.']], seen = [];
    if (!d) c = [[a, ''], [0, 'Balanced forces do not stop it. They leave the speed as it is.'], [a + 2, 'Resultant 0 N, so there is nothing to speed it up.'], [a > 2 ? a - 2 : a + 4, 'Resultant 0 N, so the speed does not change.']];
    c = c.filter(function (o) { if (o[0] < 0 || seen.indexOf(o[0]) >= 0) return false; seen.push(o[0]); return true; }).slice(0, 4);
    m.q = {t: 'Speed at the end of step ' + (i + 1) + '?', o: c.sort(function (x, y) { return x[0] - y[0]; }).map(function (o) { return {t: L.num(o[0]) + ' m/s', ok: o[0] === b, why: o[1]}; }), a: b + ' m/s'}; return;
  }
  var R = m.sum + m.pd * m.need[i], bal = m.kind === 'dock' && !m.oth.length ? 'No force acts, and nothing rubs in space. It keeps its speed.' : 'The forces balance: resultant 0 N. So it keeps the speed it has.',
    un = 'Resultant ' + Math.abs(R) + ' N ' + (R > 0 ? m.dp : m.dn) + (R < 0 ? ', against the motion.' : ', with the motion.');
  var why = tr === 'same' ? {up: bal + ' Speeding up needs a resultant.', down: bal + ' Slowing down needs a resultant too.', stop: bal + ' Balanced does not mean stopped.'}
    : tr === 'down' ? {up: un + ' That takes speed away.', same: un + ' Only a resultant of 0 N keeps the speed the same.', stop: un + ' It loses speed bit by bit, not all at once.', back: un + ' It is still moving down, only slower and slower.'}
    : {down: un + ' That adds speed.', same: un + ' Only a resultant of 0 N keeps the speed the same.', stop: un + ' That adds speed.'};
  m.q = {t: 'Step ' + (i + 1) + ' is locked. What will Pip do?', o: ['up', 'same', 'down', alt].map(function (k) { return {k: k, t: {up: 'Speed up', same: 'Keep the same speed', down: 'Slow down', stop: 'Stop at once', back: 'Go back up'}[k], ok: k === tr, why: why[k]}; }), a: {up: 'It speeds up', same: 'It keeps the same speed', down: 'It slows down'}[tr], x: (tr === 'same' ? bal : un.slice(0, -1) + (tr === 'up' ? ', so it speeds up.' : ', so it slows down.'))};
}
function chute(r, m, idx) {
  m.W = r.pick([16, 32, 48]); m.goal = r.pick([2, 4, 4]); m.g = 4; m.T = 8; m.dp = 'down'; m.dn = 'up'; m.vmax = 10; m.cards = r.shuffle([2, 4, 8]).map(function (vt) { return {vt: vt, c: m.W / vt / vt}; });
  m.x = function (vt, t) { var a = 4 * t / vt; return vt * vt / 4 * Math.log((Math.exp(a) + Math.exp(-a)) / 2); }; m.sp = function (vt, t) { return vt * Math.tanh(4 * t / vt); }; m.D = m.x(m.goal, 7.2);
  m.q = {t: 'When drag has grown to equal the weight, Pip will…', o: r.shuffle([{t: 'fall at a steady speed', ok: true}, {t: 'stop in the air', why: 'Equal forces do not stop it. Resultant 0 N means the speed stays as it is.'}, {t: 'keep speeding up', why: 'Speeding up needs a resultant. Now the resultant is 0 N.'}, {t: 'go back up', why: 'Going up would need a resultant that points up. Here it is 0 N.'}])};
  if (idx > 1) m.q = {early: 1, t: 'While drag is smaller than the weight, Pip will…', o: r.shuffle([{t: 'speed up, but less and less', ok: true}, {t: 'fall at a steady speed', why: 'Steady speed needs a resultant of 0 N. Here the weight is still bigger than the drag.'}, {t: 'slow down', why: 'The drag is smaller than the weight, so the resultant still points down, with the motion.'}, {t: 'speed up more and more', why: 'The drag grows with speed. So the resultant gets smaller, and the speed changes less and less.'}])}; return m;
}
function twin(r, m, lv) {
  var a = r.int(2, 4); m.gf = r.pick([4, 5]); m.dp = 'down'; m.dn = 'up'; m.T = 4; m.m1 = 2; m.m2 = r.pick([4, 6, 8]); m.vmax = 20; m.left = r.chance(.5);
  if (lv === 'gold') { a = r.int(1, m.gf - 2); m.set = 1; m.t1 = 2 * (m.gf - a); m.need = [m.m2 * (m.gf - a)]; m.max = m.m2 * m.gf; m.lo = 0; m.unit = 2; m.pd = -1; m.name = 'Thrust'; m.a1 = a; m.D = a * 8; m.vmax = 14; if (m.need[0] === m.t1) m.need[0] = m.t1; }
  else {
    m.air = r.chance(.5); m.a1 = m.gf; m.D = m.air ? 24 : m.gf * 8; m.vmax = 24; m.c = .5; m.T = m.air ? 7 : 4;
    var no = m.air ? 'They have the same shape, so at the same speed the drag is the same. The heavy pod needs more drag to balance its weight, so it goes on speeding up for longer.' : 'The heavy pod has more weight, but it also has more mass to get moving. With no air both gain ' + m.gf + ' m/s each second.';
    m.q = {t: m.air ? 'Air this time! Same shape. Which lands first?' : 'No air here. Engines off. Which lands first?', o: [{t: 'The heavy pod', ok: m.air, why: no}, {t: 'The light pod', ok: false, why: no}, {t: 'Both together', ok: !m.air, why: no}], x: no, a: m.air ? 'The heavy pod' : 'Both together'};
  }
  return m;
}
function pushOff(r, m) {
  m.F = 10 * r.int(1, 3); m.pl = r.chance(.5); m.mp = m.pl ? 5 : 10; m.mc = m.pl ? 10 : 5; m.dp = 'forward'; m.dn = 'back'; m.need = [-m.F]; m.max = 40; m.lo = -40; m.unit = 5; m.pd = 1; m.name = 'Force on Pip'; m.T = 4; m.vmax = 8; m.set = 1;
  var w = 'The two forces are the same size. The smaller mass changes speed more.';
  m.q = {t: 'After the push, which one moves faster?', o: [{t: 'Pip, ' + m.mp + ' kg', ok: m.pl, why: w}, {t: 'The crate, ' + m.mc + ' kg', ok: !m.pl, why: w}, {t: 'Both the same', why: w}], x: w, a: m.pl ? 'Pip, because it has less mass' : 'The crate, because it has less mass'}; return m;
}

function start(g) {
  var W = g.W, H = g.H, wide = g.wide, n = 0, bad = [], used = {}, m, sel = 0, busy = true, sc = wide ? 1 : .8, K = wide ? 30 : 22, P = {x: 0, y: 0}, amax = wide ? 112 : 52,
    pn = wide ? {x: 640, y: 14, w: 546, h: 474, l: 46, r: 532, t: 32, b: 232, cy: 264, ch: 190} : {x: 6, y: 326, w: 408, h: 256, l: 34, r: 400, t: 16, b: 104, cy: 124, ch: 126};
  var sv = g.svg('<defs></defs><g class="sky"></g><g class="far"></g><g class="mid"></g><g class="near"></g><g class="back"></g><g class="fl"></g><g class="pip"></g><g class="arr"></g><g class="hand" style="touch-action:none"></g>'), q = function (s) { return sv.querySelector(s); }, back = q('.back'), sky = q('.sky'), far = q('.far'), mid = q('.mid'), near = q('.near'), fl = q('.fl'), pg = q('.pip'), arr = q('.arr'), hand = q('.hand');
  var rule = g.div('frl-rule', '', wide ? 14 : 6, wide ? 14 : 6), bub = g.div('frl-bub', '', 0, 0), ctl = g.div('frl-ctl', '', wide ? 20 : 6, wide ? 426 : 228, wide ? 600 : 408), pan = g.div('frl-pan', '', pn.x, pn.y, pn.w, pn.h), go = g.div('frl-go', '<button type="button" class="llg-key llg-key--main" data-go>Let go!</button>', wide ? 640 : 6, wide ? 502 : 587, wide ? 546 : 408);
  hand.innerHTML = '<circle r="' + (wide ? 34 : 30) + '" fill="transparent"/><circle class="k" r="' + (wide ? 18 : 15) + '"' + S('#fff', 3.5) + '/><path class="i" fill="none" stroke="' + INK + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>';
  var vert = function () { return m.kind === 'land' || m.kind === 'lift' || m.kind === 'chut' || m.kind === 'twin'; };
  function dir(v) { var s = v < 0 ? -1 : 1; return !vert() ? [s, 0] : m.kind === 'lift' ? [0, -s] : [0, s]; }
  function N(v) { return v ? Math.abs(v) + ' N ' + (v > 0 ? m.dp : m.dn) : '0 N'; }
  function edge() { return (vert() ? (m.kind === 'twin' ? 46 : 60) : m.kind === 'ship' ? 66 : 62) * sc; }

  /* ── the world ── */
  function world() {
    var w = m.w, r = L.rng(m.seed), sp = m.kind === 'dock' || m.kind === 'push', dark = sp || m.kind === 'twin' && !m.air, i, s = '', V = vert();
    P = V ? {x: wide ? 322 : 210, y: wide ? 222 : 122} : {x: wide ? 300 : 190, y: wide ? 262 : 130}; if (m.kind === 'twin' && wide) P.y = 210;
    q('defs').innerHTML = '<linearGradient id="frlS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + (dark ? '#2A2D6E' : w.sky[0]) + '"/><stop offset="1" stop-color="' + (dark ? '#A86CC9' : w.sky[1]) + '"/></linearGradient>';
    sky.innerHTML = '<rect x="-700" y="-700" width="' + (W + 1400) + '" height="1400" fill="' + (dark ? '#2A2D6E' : w.sky[0]) + '"/><rect x="-700" y="0" width="' + (W + 1400) + '" height="' + H + '" fill="url(#frlS)"/><rect x="-700" y="' + (H - 1) + '" width="' + (W + 1400) + '" height="800" fill="' + (dark ? '#A86CC9' : w.sky[1]) + '"/>';
    if (dark) for (i = 0; i < 90; i++) s += '<circle cx="' + r.int(-300, W + 300) + '" cy="' + r.int(-300, H) + '" r="' + (1 + r() * 2.600).toFixed(1) + '" fill="#FFF6D2" opacity="' + (.4 + r() * .6).toFixed(2) + '"/>';
    s += planet(wide ? 92 : 46, wide ? 118 : 66, wide ? 40 : 20, w.b, 1) + planet(wide ? 588 : 384, wide ? 92 : 58, wide ? 22 : 14, w.a);
    far.innerHTML = s; s = '';
    var hy = m.kind === 'haul' ? P.y - (wide ? 6 : 4) : wide ? 470 : 262; // a far landscape so that the lowest part is never empty
    mid.innerHTML = '<path d="M-700 ' + (hy + 30) + 'q160 -90 330 -20t300 -30 280 10 260 -20 300 20 380 -10 300 10v900H-700z"' + S(sp ? '#6E4FB8' : w.hill, 3) + '/>' + [-260, -90, 60, 210, 420, 570, 760, 980, 1190].map(function (x, i) { return plant(i, w, x * (wide ? 1 : .7), hy + 26 + (i % 3) * 5, .62); }).join('') + '<path d="M-700 ' + (hy + 80) + 'q240 -60 500 -10t520 -6 500 -4 700 10v900H-700z"' + S(sp ? '#8E6BD0' : w.g, 3) + '/>';
    var D = (m.D || 0) * K, f = 62 * sc;
    if (m.kind === 'twin') f = 44 * sc;
    if (V) {
      for (i = 0; i < D / 70 + 8; i++) { var side = i % 2, x = side ? r.int(-20, 100) : r.int(500, 640), y = P.y - 200 + i * 78; if (m.kind === 'lift') y = P.y + 160 - i * 78; if (!wide) x = side ? r.int(-10, 40) : r.int(370, 430); if (y > P.y + f + D - 90 && m.kind !== 'lift' || m.kind === 'lift' && y > P.y - 40) continue; s += dark ? '<path transform="translate(' + x + ' ' + y + ')" d="M-17 -6l10 -12 18 2 10 14 -8 16 -20 2z"' + S(['#CDB6F1', '#99D6D1', '#F5B8D3'][i % 3], 3) + '/>' : i % 3 ? cloud(x, y, (.6 + r() * .5) * sc) : who('fly' + m.seed + i, x, y + 30, .5 * sc, 'happy', {body: 'cloud'}); }
      var gy = m.kind === 'lift' ? P.y + f : P.y + f + D, pads = m.kind === 'twin' ? [xs(0), xs(1)] : [P.x];
      s += '<g transform="translate(0 ' + gy + ')">' + (m.kind === 'lift' ? '' : '') + '<path d="M-700 -18q200 -46 420 0t240 18H' + (P.x + 260) + 'q120 -50 300 -20t700 -10V1500H-700z"' + S(w.g, 4) + '/><path d="M-700 60q260 -40 560 0t620 0 900 -10v1500H-700z" fill="' + w.d + '" opacity=".55"/>' + plant(0, w, P.x - 230 * sc, 2, 1.05 * sc) + plant(1, w, P.x + 225 * sc, 2, sc) + plant(2, w, P.x - 178 * sc, 5, .7 * sc) + plant(3, w, P.x + 285 * sc, -4, .9 * sc) + plant(3, w, P.x - 330 * sc, -4, sc) + [0, 1, 2, 3, 4, 5].map(function (i) { return '<ellipse cx="' + (P.x - 260 + i * 105) + '" cy="' + (75 + i % 3 * 46) + '" rx="20" ry="9" fill="#fff" opacity=".35"/>'; }).join('') +
        pads.map(function (px) { return m.kind === 'twin' ? '<path d="M' + (px - 72 * sc) + ' 4q' + 72 * sc + ' 26 ' + 144 * sc + ' 0v26q' + -72 * sc + ' 16 ' + -144 * sc + ' 0z"' + S('#F5B8D3') + '/>' : '<path d="M' + (px - 96 * sc) + ' 0h' + 192 * sc + 'l-16 20h' + (-192 * sc + 32) + 'z"' + S('#fff') + '/><path d="M' + (px - 66 * sc) + ' 0h' + 132 * sc + '" stroke="#F6AC80" stroke-width="7"/>'; }).join('') + (m.kind === 'lift' || m.kind === 'twin' ? '' : '<g class="frl-pal">' + who(m.seed, P.x + 142 * sc, 6, .72 * sc, 'happy') + '</g>') + '</g>';
      if (m.kind === 'lift') s += '<g transform="translate(' + (P.x - 74 * sc) + ' ' + (P.y + f - D) + ')"><path d="M' + -190 * sc + ' 0H0q-8 46 -70 60 -70 4 -108 -50z"' + S(w.g) + '/><path d="M' + -190 * sc + ' 0H0l-10 14H' + -178 * sc + 'z"' + S('#fff', 3) + '/><g class="frl-pal">' + who(m.seed, -64 * sc, 4, .74 * sc, 'happy') + '</g>' + plant(1, w, -152 * sc, 0, .7 * sc) + '</g>';
    } else if (m.kind === 'haul') {
      gy = P.y + 66 * sc; s += '<path d="M-1500 ' + gy + 'H' + (D + 2600) + 'V1500H-1500z"' + S(w.g, 4) + '/><path d="M-1500 ' + (gy + 46) + 'H' + (D + 2600) + 'V1500H-1500z" fill="' + w.d + '" opacity=".5"/>'; // sand
      for (i = 0; i < D / 60 + 26; i++) s += (i % 3 ? '<ellipse cx="' + (i * 62 - 520) + '" cy="' + (gy + 22 + i % 4 * 24) + '" rx="' + r.int(8, 20) + '" ry="6" fill="#fff" opacity=".4"/>' : '') + (i % 4 === 1 && Math.abs(i * 62 - 520 - (P.x + D + 150)) > 130 ? plant(i >> 2, w, i * 62 - 520, gy + 2, (.7 + r() * .4) * sc) : '');
      s += '<g transform="translate(' + (P.x + D + 190 * sc) + ' ' + gy + ')"><path d="M' + -30 * sc + ' 0v' + -96 * sc + 'h' + 120 * sc + 'V0z"' + S('#FFF9E9', 4) + '/><path d="M' + -48 * sc + ' ' + -92 * sc + 'l' + 78 * sc + ' ' + -64 * sc + ' ' + 78 * sc + ' ' + 64 * sc + 'z"' + S(w.a, 4) + '/><path d="M' + 34 * sc + ' 0v' + -52 * sc + 'q' + 17 * sc + ' ' + -18 * sc + ' ' + 34 * sc + ' 0V0z"' + S(w.b) + '/><g class="frl-pal">' + who(m.seed, -66 * sc, 4, .66 * sc, 'happy') + '</g></g>';
    } else {
      for (i = 0; i < D / 60 + 20; i++) { x = i * 90 - 460; s += '<circle cx="' + x + '" cy="' + (P.y + 104 * sc) + '" r="6"' + S(i % 2 ? '#FBE27D' : '#99D6D1', 2.500) + '/>'; if (i % 2) s += '<path transform="translate(' + (x + r.int(-20, 20)) + ' ' + (i % 4 === 1 ? r.int(20, wide ? 90 : 26) : r.int(P.y + 140 * sc, P.y + 175 * sc)) + ') scale(' + (.6 + r() * .6) * sc + ')" d="M-24 -8l14 -18 24 4 14 20 -10 22 -30 4z"' + S(['#CDB6F1', '#F5B8D3', '#A6CBEE'][i % 3]) + '/>'; }
      if (m.kind === 'dock') s += '<g transform="translate(' + (P.x + 66 * sc + D) + ' ' + P.y + ') scale(' + sc + ')"><path d="M0 -34h34v68H0z"' + S('#F6AC80', 4) + '/><path d="M34 -26h26v52H34z"' + S('#C6D0D9', 4) + '/><circle cx="150" r="96"' + S('#FFF9E9', 4) + '/><circle cx="150" r="58"' + S('#A6CBEE', 4) + '/><g class="frl-pal">' + who(m.seed, 150, 46, .82, 'happy') + '</g><path d="M150 -96v-36M130 -132h40" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/><path d="M200 -150h150v60H230zM200 150h150v-60H230z"' + S('#7FA5E8', 4) + '/></g>';
    }
    near.innerHTML = s; scroll(0);
  }
  function scroll(x) { var d = x * K, a = m.kind === 'lift' ? [0, d] : vert() ? [0, -d] : [-d, 0]; near.setAttribute('transform', 'translate(' + a[0].toFixed(1) + ' ' + a[1].toFixed(1) + ')'); mid.setAttribute('transform', 'translate(' + (vert() ? 0 : a[0] * .06) + ' ' + (vert() ? Math.max(-30, Math.min(240, a[1] * (m.kind === 'lift' ? .2 : .03))) : 0) + ')'); far.setAttribute('transform', 'translate(' + a[0] * .02 + ' ' + a[1] * .02 + ')'); }
  function xs(i) { var a = wide ? 160 : 100, b = wide ? 470 : 310; return (m.left ? [b, a] : [a, b])[i]; } // twin pods: 0 light, 1 heavy
  function hero(mood, dx, dy, tilt) {
    if (m.kind === 'twin') { pg.innerHTML = [0, 1].map(function (i) { return '<g transform="translate(' + xs(i) + ' ' + (P.y + (dx ? dx[i] : 0)) + ') scale(' + sc * (i ? 1 : m.air ? 1 : .86) + ')">' + pod(L.tones[i ? 'orange' : 'teal'], i ? m.m2 : m.m1) + '</g>'; }).join(''); return; }
    var extra = '', kd = m.kind === 'haul' ? 'rover' : m.kind === 'dock' || m.kind === 'push' ? 'ship' : 'lander';
    if (m.kind === 'chut' && sel != null && m.plan[0] != null) { var vt = m.cards[m.plan[0]].vt, z = {2: 1.250, 4: .85, 8: .5}[vt]; extra = '<path d="M0 -56L' + -92 * z + ' ' + (-74 - 34 * z) + 'M0 -56L' + 92 * z + ' ' + (-74 - 34 * z) + 'M0 -56V' + (-74 - 30 * z) + '" stroke="' + INK + '" stroke-width="2.500" fill="none"/><path d="M' + -94 * z + ' ' + (-74 - 32 * z) + 'q' + 94 * z + ' ' + -124 * z + ' ' + 188 * z + ' 0q' + -23 * z + ' -12 ' + -47 * z + ' 0q' + -23 * z + ' -12 ' + -47 * z + ' 0q' + -23 * z + ' -12 ' + -47 * z + ' 0q' + -23 * z + ' -12 ' + -47 * z + ' 0z"' + S('#F3A69C') + '/>'; }
    if (m.cargo) extra += parcel(0, 78, .8);
    if (m.kind === 'haul' && m.lv === 'silver') extra += '<path d="M-52 42h-24" stroke="' + INK + '" stroke-width="5"/><path d="M-134 14h58l-6 34h-46z"' + S('#99D6D1', 4) + '/>' + parcel(-105, 14, .8) + '<circle cx="-105" cy="55" r="11"' + S('#5B6A73', 4) + '/>'; else if (m.kind === 'haul') extra += parcel(-36, -30, .0001);
    pg.innerHTML = '<g transform="translate(' + (P.x + (dx || 0)) + ' ' + (P.y + (dy || 0)) + ') rotate(' + (tilt || 0) + ') scale(' + sc + ')"><g class="' + (busy ? '' : 'frl-float') + '">' + extra + pip(kd, mood) + '</g></g>';
    if (m.kind === 'push') back.innerHTML = '<g transform="translate(' + (P.x + 118 * sc + (m.cx || 0)) + ' ' + P.y + ') scale(' + sc + ')"><rect x="-50" y="-44" width="96" height="88" rx="10"' + S('#D9B992', 4) + '/><path d="M-50 -14h96M-50 16h96" stroke="' + INK + '" stroke-width="3"/><rect x="-32" y="-18" width="60" height="36" rx="8"' + S('#fff', 3) + '/><text x="-2" y="8" font-size="22" font-weight="700" text-anchor="middle">' + m.mc + ' kg</text></g>'; else back.innerHTML = '';
  }
  function flame(u) {
    var s = '', f = Math.abs(u) / (m.max || 1);
    if (u && m.kind !== 'push' && m.kind !== 'haul') { var ln = (16 + f * 46) * sc, z = [0, 1]; if (m.kind === 'dock') { var sd = u > 0 ? -1 : 1; s = '<g transform="translate(' + (P.x + sd * 64 * sc) + ' ' + (P.y - 4 * sc) + ')"><path class="frl-fl" d="M0 -13q' + sd * ln * 1.300 + ' 4 ' + sd * ln * 1.600 + ' 13q' + -sd * ln * .3 + ' 9 ' + -sd * ln * 1.600 + ' 13z"' + S('#FBE27D', 3) + '/></g>'; } else if (m.kind !== 'twin') s = z.map(function (i) { return '<g transform="translate(' + (P.x + (i ? 23 : -23) * sc) + ' ' + (P.y + 49 * sc) + ')"><path class="frl-fl" d="M-9 0q-6 ' + ln * .6 + ' 9 ' + ln + 'q15 ' + -ln * .4 + ' 9 ' + -ln + 'z"' + S('#FBE27D', 3) + '/></g>'; }).join(''); }
    fl.innerHTML = s;
  }

  /* ── arrows: every force on Pip, and the resultant when it is time to see it ── */
  function drawForces(list, showR, x0, y0) {
    var mx = m.max || 1, s = '', V = vert(), e = edge(), cnt = {}, fs = wide ? 19 : 15, cx = x0 == null ? P.x : x0, cy = y0 == null ? P.y : y0, R = 0;
    list.forEach(function (o) { mx = Math.max(mx, Math.abs(o.v)); R += o.v; }); mx = Math.max(mx, m.big || 0); m.k = amax / mx;
    var tot = {}; list.forEach(function (o) { var k = o.v < 0 ? 'n' : 'p'; tot[k] = (tot[k] || 0) + 1; });
    list.forEach(function (o) {
      if (!o.v && !o.me) return; var d = o.v ? dir(o.v) : dir(m.kind === 'push' ? -1 : m.pd || 1), k = o.v < 0 ? 'n' : 'p', i = cnt[k] = (cnt[k] || 0) + 1, off = tot[k] > 1 ? (i === 1 ? -1 : 1) * (wide ? 25 : 18) : 0, ln = Math.max(Math.abs(o.v) * m.k, 0), x = cx + d[0] * e + (V ? off : 0), y = cy + d[1] * e + (V ? 0 : off), lab = '<tspan font-weight="700">' + o.n + '</tspan>', val = o.v || o.me && o.set ? Math.abs(o.v) + ' N' : '?', tx, ty, an;
      if (o.v) s += arrow(x, y, d[0], d[1], ln, COL[o.c], wide ? 14 : 11);
      if (V) { var lf = off < 0 || o.me && 0; tx = x + (lf ? -1 : 1) * (wide ? 24 : 18); ty = y + d[1] * (o.v ? Math.max(ln - 12, 14) : 20) + (d[1] > 0 ? 0 : 0); an = lf ? 'end' : 'start'; if (m.kind === 'twin' && !wide && cx > 200) { tx = x - 18; an = 'end'; } s += o.v || o.me ? txt(tx, ty, an, o.n, val, fs) : ''; }
      else { an = d[0] > 0 ? 'start' : 'end'; tx = x + d[0] * (o.v ? Math.min(ln * .1, 8) : 6); ty = y + (off > 0 ? 30 : -34) * (wide ? 1 : .8); if (o.v || o.me) s += '<text x="' + tx + '" y="' + ty + '" text-anchor="' + an + '" font-size="' + fs + '" class="frl-t">' + lab + ' ' + val + '</text>'; }
    });
    if (showR) {
      var dr = dir(R), l2 = Math.abs(R) * m.k;
      if (V) { var rx = cx + (wide ? 158 : 118) * (m.kind === 'twin' ? .62 : 1), ry = cy - dr[1] * l2 / 2; s += R ? arrow(rx, ry, dr[0], dr[1], Math.max(l2, 16), COL.res, wide ? 20 : 14) : '<circle cx="' + rx + '" cy="' + cy + '" r="' + (wide ? 19 : 14) + '"' + S(COL.res) + '/><path d="M' + (rx - 8) + ' ' + (cy - 4) + 'h16M' + (rx - 8) + ' ' + (cy + 5) + 'h16" stroke="#fff" stroke-width="3.5"/>'; if (m.kind !== 'twin') s += txt(rx + (wide ? 22 : 17), cy - 2, 'start', 'Resultant', N(R), fs, 1); else s += txt(rx + (cx > 300 && !wide ? -40 : 18), cy - 2, cx > 300 && !wide ? 'end' : 'start', 'Resultant', N(R), fs, 1); }
      else { ry = cy - (wide ? 122 : 88); s += (R ? arrow(cx - dr[0] * l2 / 2, ry, dr[0], 0, Math.max(l2, 16), COL.res, wide ? 20 : 14) : '<circle cx="' + cx + '" cy="' + ry + '" r="' + (wide ? 19 : 13) + '"' + S(COL.res) + '/><path d="M' + (cx - 8) + ' ' + (ry - 4) + 'h16M' + (cx - 8) + ' ' + (ry + 5) + 'h16" stroke="#fff" stroke-width="3.5"/>') + '<text x="' + cx + '" y="' + (ry - (wide ? 28 : 19)) + '" text-anchor="middle" font-size="' + fs + '" class="frl-t" font-weight="700">Resultant ' + N(R) + '</text>'; }
    }
    return s;
  }
  function txt(x, y, an, a, b, fs, up) { return '<text text-anchor="' + an + '" font-size="' + fs + '" class="frl-t"><tspan x="' + x + '" y="' + y + '" font-weight="700">' + a + '</tspan><tspan x="' + x + '" y="' + (y + fs * 1.150) + '">' + b + '</tspan></text>'; }
  function forces(i) { var u = m.plan[i]; return m.oth.concat([{n: m.name, v: (u || 0) * m.pd, c: 'thrust', me: 1, set: u != null}]); }
  function R(i) { return m.sum + (m.plan[i] || 0) * m.pd; }
  function editing() { return !busy && (m.steps ? sel !== m.lock : m.set); }
  function show(live) {
    var e = edge();
    if (m.steps) { arr.innerHTML = drawForces(forces(sel), live || (n < 2 && g.level === 'bronze' || m.slips) && m.plan[sel] != null && sel !== m.lock); flame(m.plan[sel] || 0); }
    else if (m.kind === 'push') { var cr = P.x + 72 * sc + (m.cx || 0); m.big = 0; arr.innerHTML = drawForces([{n: 'Force on Pip', v: m.plan[0] || 0, c: 'thrust', me: 1, set: m.plan[0] != null}]) + (m.done ? '' : arrow(cr + 94 * sc, P.y, 1, 0, m.F * m.k, COL.drag, wide ? 14 : 11) + txt(cr + 96 * sc, P.y - 56 * sc, 'start', wide ? 'Force on crate' : 'On crate', m.F + ' N', wide ? 19 : 15)); }
    else if (m.kind === 'twin') twinForces(live); else chuteForces(0);
    var on = editing(); hand.style.display = on ? '' : 'none';
    if (on) { var u = (m.plan[m.steps ? sel : 0] || 0) * m.pd, d = u ? dir(u) : dir(m.pd * (m.kind === 'push' ? -1 : 1)), ln = Math.abs(u) * m.k, hx = m.kind === 'twin' ? xs(1) : P.x, a = e + ln + (wide ? 16 : 13); hand.setAttribute('transform', 'translate(' + (hx + d[0] * a) + ' ' + (P.y + d[1] * a) + ')'); hand.querySelector('.i').setAttribute('d', vert() ? 'M0 -9v18M-5 -5l5 -5 5 5M-5 5l5 5 5 -5' : 'M-9 0h18M-5 -5l-5 5 5 5M5 -5l5 5 -5 5'); hand.classList.toggle('frl-hint', m.plan[m.steps ? sel : 0] == null); }
  }
  function twinForces(live) {
    var s = ''; m.big = m.m2 * m.gf; [0, 1].forEach(function (i) { var ms = i ? m.m2 : m.m1, l = [{n: 'Weight', v: ms * m.gf, c: 'weight'}]; if (m.set) l.push({n: 'Thrust', v: -(i ? m.plan[0] || 0 : m.t1), c: 'thrust', me: i, set: m.plan[0] != null}); if (m.air && live) { var D = m.c * live[i] * live[i]; l.push({n: 'Drag', v: -Math.round(D), c: 'drag'}); } s += drawForces(l, false, xs(i), P.y); }); arr.innerHTML = s;
  }
  function chuteForces(v) { var c = m.plan[0] != null ? m.cards[m.plan[0]].c : 0; m.big = m.W * 1.200; arr.innerHTML = drawForces([{n: 'Weight', v: m.W, c: 'weight'}], false) + (v ? (function () { var D = Math.round(c * v * v), x = P.x + (wide ? 82 : 60); return arrow(x, P.y + 20, 0, -1, D * m.k, COL.drag, wide ? 14 : 11) + txt(x + (wide ? 22 : 16), P.y + 6, 'start', 'Drag', D + ' N', wide ? 19 : 15); })() : ''); fl.innerHTML = ''; }

  /* ── the flight plan: a speed-time graph over the step cards ── */
  function gx(t) { return pn.l + (pn.r - pn.l) * t / m.T; } function gy(v) { return pn.b - (pn.b - pn.t) * v / m.vmax; }
  function panel() {
    var s = '', i, fs = wide ? 17 : 13.500, st = m.vmax > 12 ? 4 : 2, gold = m.lv === 'gold';
    for (i = 0; i <= m.vmax; i += st) s += '<path d="M' + pn.l + ' ' + gy(i) + 'H' + pn.r + '" stroke="' + (i ? '#CFE0EC' : INK) + '" stroke-width="' + (i ? 1.500 : 3) + '"/><text x="' + (pn.l - 8) + '" y="' + (gy(i) + 5) + '" text-anchor="end" font-size="' + fs + '">' + i + '</text>';
    var cols = m.steps ? m.n : m.T / 2 | 0; for (i = 0; i <= cols; i++) s += '<path d="M' + gx(m.T * i / cols) + ' ' + pn.t + 'V' + pn.b + '" stroke="' + (i ? '#CFE0EC' : INK) + '" stroke-width="' + (i ? 1.500 : 3) + '"/>';
    s += '<text x="' + (pn.l + 8) + '" y="' + (pn.t - (wide ? 9 : 4)) + '" font-size="' + fs + '" font-weight="700">Speed (m/s)</text><text x="' + pn.r + '" y="' + (pn.b + (wide ? 21 : 15)) + '" text-anchor="end" font-size="' + fs + '" font-weight="700">Time' + (m.steps ? ': each step is 2 s' : ' (s)') + '</text>';
    if (!m.steps) for (i = 2; i < m.T - 1; i += 2) s += '<text x="' + gx(i) + '" y="' + (pn.b + (wide ? 20 : 15)) + '" text-anchor="middle" font-size="' + fs + '">' + i + '</text>';
    if (m.steps && gold) for (i = 0; i < m.n; i++) s += i === m.lock ? '<text x="' + gx(i * 2 + 1) + '" y="' + (gy(m.vmax / 2) + 14) + '" text-anchor="middle" font-size="' + (wide ? 40 : 28) + '" font-weight="700" fill="#A4460A">?</text>' : '<path d="M' + gx(i * 2) + ' ' + gy(m.v[i]) + 'L' + gx(i * 2 + 2) + ' ' + gy(m.v[i + 1]) + '" stroke="#F58A4B" stroke-width="' + (wide ? 6 : 5) + '" stroke-dasharray="10 9" stroke-linecap="round"/><circle cx="' + gx(i * 2 + 2) + '" cy="' + gy(m.v[i + 1]) + '" r="6"' + S('#FFF6D2', 2.500) + '/>';
    if (m.kind === 'chut') s += '<path d="M' + pn.l + ' ' + gy(m.goal) + 'H' + pn.r + '" stroke="#F58A4B" stroke-width="5" stroke-dasharray="10 9"/><text x="' + (pn.r - 4) + '" y="' + (gy(m.goal) - 9) + '" text-anchor="end" font-size="' + fs + '" font-weight="700" fill="#A4460A">Goal: land at ' + m.goal + ' m/s</text>';
    if (m.steps) s += '<circle cx="' + gx(0) + '" cy="' + gy(m.v[0]) + '" r="7"' + S(COL.res, 3) + '/>';
    s += '<path class="ln" fill="none" stroke="' + COL.res + '" stroke-width="' + (wide ? 7 : 5) + '" stroke-linecap="round" stroke-linejoin="round"/><path class="ln2" fill="none" stroke="#F58A4B" stroke-width="' + (wide ? 5 : 4) + '" stroke-dasharray="13 12" stroke-linejoin="round"/>';
    pan.innerHTML = '<svg viewBox="0 0 ' + pn.w + ' ' + (pn.cy - 2) + '" width="' + pn.w + '" height="' + (pn.cy - 2) + '">' + s + '</svg><div class="frl-cards"></div>'; cards();
  }
  function cards() {
    var box = pan.querySelector('.frl-cards'), h = '', gap = wide ? 10 : 6, i;
    if (m.steps) {
      var cw = (pn.r - pn.l) / m.n;
      for (i = 0; i < m.n; i++) {
        var d = m.v[i + 1] - m.v[i], lk = i === m.lock, u = m.plan[i], st = m.res && m.res[i], w = lk ? (m.guess.i == null ? m.lv === 'gold' ? 'Speed at the end?' : 'What will it do?' : m.q.o[m.guess.i].t) : m.lv === 'gold' ? 'Follow the line' : !d ? (m.v[i] ? 'Keep steady' : 'Stay still') : (d > 0 ? 'Speed up' : 'Slow down') + ' by ' + Math.abs(d);
        h += '<button type="button" class="frl-card' + (i === sel ? ' sel' : '') + (lk ? ' lock' : '') + (st ? ' ' + st : '') + '" data-c="' + i + '" style="left:' + (pn.l + cw * i + gap / 2) + 'px;width:' + (cw - gap) + 'px;height:' + pn.ch + 'px"><i>' + (st === 'ok' ? '✓' : st === 'no' ? '✗' : i + 1) + '</i>' + (lk ? (m.lv === 'gold' || m.guess.i == null ? '<svg viewBox="0 0 30 30" class="frl-ic"><path d="M8 13V9a7 7 0 0 1 14 0v4" fill="none" stroke="' + INK + '" stroke-width="3"/><rect x="4" y="13" width="22" height="15" rx="4" fill="#FBE27D" stroke="' + INK + '" stroke-width="2.500"/></svg>' : bars({stop: 'still'}[m.q.o[m.guess.i].k] || m.q.o[m.guess.i].k)) : m.lv === 'gold' ? '<svg viewBox="0 0 60 40" class="frl-ic" style="width:' + (wide ? 74 : 48) + 'px;height:auto"><path d="M4 2v34h52" fill="none" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/><path d="M8 ' + (d ? d > 0 ? 28 : 8 : 18) + 'L52 ' + (d ? d > 0 ? 8 : 28 : 18) + '" stroke="#F58A4B" stroke-width="5" stroke-dasharray="8 7" stroke-linecap="round"/></svg>' : bars(!d ? (m.v[i] ? 'same' : 'still') : d > 0 ? 'up' : 'down')) + '<b>' + w + '</b><span class="' + (u == null ? 'q' : '') + '">' + (u == null ? m.name + ' ?' : u ? Math.abs(u) + ' N ' + (u * m.pd > 0 ? m.dp : m.dn) : m.kind === 'land' || m.kind === 'lift' || m.kind === 'dock' ? 'Engine off' : 'No push') + '</span></button>';
      }
    } else if (m.kind === 'chut') {
      cw = (pn.r - pn.l + 30) / 3; h = m.cards.map(function (c, i) { return '<button type="button" class="frl-card ch' + (m.plan[0] === i ? ' sel' : '') + '" data-c="' + i + '" style="left:' + (pn.l - 30 + cw * i + gap / 2) + 'px;width:' + (cw - gap) + 'px;height:' + pn.ch + 'px"><b>' + {2: 'Large', 4: 'Medium', 8: 'Small'}[c.vt] + '</b><table>' + [2, 4, 8].map(function (v) { return '<tr><td>' + v + ' m/s</td><td>' + c.c * v * v + ' N</td></tr>'; }).join('') + '</table><small>speed, drag</small></button>'; }).join('');
    } else {
      cw = (pn.r - pn.l + 30) / 2; var it = m.kind === 'push' ? [['Pip', 'Mass ' + m.mp + ' kg', 'Force on Pip: ' + (m.plan[0] == null ? '?' : N(m.plan[0]))], ['Crate', 'Mass ' + m.mc + ' kg', 'Force on crate: ' + m.F + ' N forward']]
        : [['Light pod', 'Mass ' + m.m1 + ' kg', m.set ? 'Thrust ' + m.t1 + ' N up' : 'Weight ' + m.m1 * m.gf + ' N'], ['Heavy pod', 'Mass ' + m.m2 + ' kg', m.set ? 'Thrust ' + (m.plan[0] == null ? '?' : m.plan[0] + ' N up') : 'Weight ' + m.m2 * m.gf + ' N']];
      h = it.map(function (x, i) { return '<div class="frl-card info" style="left:' + (pn.l - 30 + cw * i + gap / 2) + 'px;width:' + (cw - gap) + 'px;height:' + pn.ch * .8 + 'px;border-top:12px solid ' + (i ? '#F58A4B' : COL.res) + '"><b>' + x[0] + '</b><span class="p">' + x[1] + '</span><span class="p">' + x[2] + '</span></div>'; }).join('');
    }
    box.innerHTML = h;
  }
  function askNow() { return !busy && m.q && (m.steps ? sel === m.lock : m.set ? m.plan[0] != null && m.asked : m.kind === 'chut' ? m.plan[0] != null : true); }
  function controls() {
    var h = '', a = askNow(), i = m.steps ? sel : 0, u = m.plan[i];
    if (a) h = '<div class="frl-q"><b>' + m.q.t + '</b><div>' + m.q.o.map(function (o, k) { return '<button type="button" class="llg-key" aria-pressed="' + (m.guess.i === k) + '" data-g="' + k + '">' + o.t + '</button>'; }).join('') + '</div></div>';
    else if (editing()) h = '<div class="frl-set"><button type="button" class="llg-key" data-d="-1" aria-label="Less">' + M + '</button><b>' + (m.name + ' ') + '<em>' + (u == null ? '?' : u ? Math.abs(u) + ' N ' + (u * m.pd > 0 ? m.dp : m.dn) : '0 N') + '</em></b><button type="button" class="llg-key" data-d="1" aria-label="More">+</button></div>';
    ctl.innerHTML = busy ? '' : h; ctl.classList.toggle('ask', !!a);
    var ready = !busy && (full() || m.kind === 'push' && m.plan[0] != null && !m.asked); go.style.visibility = busy ? 'hidden' : ''; go.firstChild.disabled = !ready; go.firstChild.textContent = m.kind === 'push' && !m.asked ? 'Next' : 'Let go!'; go.classList.toggle('rdy', ready);
  }
  function full() { if (m.steps) { for (var i = 0; i < m.n; i++) if (m.plan[i] == null) return false; return m.lock < 0 || m.guess.i != null; } return (!(m.set || m.kind === 'chut') || m.plan[0] != null) && (!m.q || m.guess.i != null); }
  function tell() {
    if (!wide && askNow() && m.guess.i == null) return g.say(m.q.t);
    var t = {land: 'Land Pip gently', lift: 'Lift the parcel to the island', dock: 'Dock Pip gently', haul: 'Bring Pip to the house', chut: '', twin: '', push: ''}[m.kind];
    if (m.kind === 'chut') t = m.plan[0] == null ? 'Weight ' + m.W + ' N. Which parachute lands at ' + m.goal + ' m/s?' : 'Now say what happens next.';
    else if (m.kind === 'twin') t = m.set ? 'Make both pods land together. Set the heavy pod\'s thrust.' : 'Which pod will land first?';
    else if (m.kind === 'push') t = m.asked ? 'Which one will be faster?' : 'Pip pushes the crate. Draw the force on Pip.';
    else t += full() ? '. Ready? Let go!' : sel === m.lock ? '. Say what step ' + (sel + 1) + ' will do.' : m.lv === 'gold' ? '. Make step ' + (sel + 1) + ' follow the line.' : '. Drag the arrow for step ' + (sel + 1) + '.';
    g.say(t);
  }
  function refresh() { cards(); show(); controls(); tell(); }
  function speed(v, x, y) { bub.style.display = v == null ? 'none' : ''; if (v == null) return; var s = Math.abs(v) < .05 ? '0' : Math.abs(v).toFixed(Math.abs(v % 1) < .05 || Math.abs(v % 1) > .95 ? 0 : 1); bub.innerHTML = '<b>' + s + '</b> m/s'; bub.style.left = (x == null ? vert() ? P.x - (wide ? 232 : 196) : P.x - 46 : x) + 'px'; bub.style.top = (y == null ? vert() ? P.y - 24 : P.y + (wide ? 118 : 60) : y) + 'px'; }

  /* ── play ── */
  function next() {
    if (n >= ROUNDS) return g.end({line: 'You flew ' + (ROUNDS - bad.length) + ' of ' + ROUNDS + ' missions right first time.', pic: '<svg viewBox="-90 -100 180 190"><g>' + pip('lander', 'glad') + '</g></svg>'});
    for (var z = 0, id; z < 20; z++) { m = make(g.rng, g.level, PLAN[g.level][n], n); id = [m.kind, m.v, m.need, m.W, m.goal, m.a1, m.m2].join('|'); if (!used[id]) break; } used[id] = 1; sel = 0; if (m.steps && m.lock === 0) sel = 1; busy = false; g.dots(n, ROUNDS, bad); world(); hero('happy'); fl.innerHTML = '';
    var U = m.unit; rule.innerHTML = m.steps ? (m.lv === 'gold' ? 'Mass <b>' + m.m + ' kg</b>' + (m.gf ? ' · g = <b>' + m.gf + ' N/kg</b>' : '') + ' · step <b>2 s</b>' : 'Each <b>' + U + ' N</b> of resultant changes the speed by <b>1 m/s</b> in a step') : m.kind === 'twin' ? 'g = <b>' + m.gf + ' N/kg</b>' + (m.air ? ' · <b>air</b>' : ' · <b>no air</b>') : m.kind === 'push' ? 'The push lasts <b>1 second</b>. Then both drift.' : 'Weight <b>' + m.W + ' N</b> · more speed, more drag';
    panel(); speed(m.steps ? m.v[0] : null); if (m.lv === 'gold' && m.oth) m.oth.forEach(function (o) { if (o.n === 'Weight') o.hide = 1; }); refresh();
  }
  function setU(u) {
    var i = m.steps ? sel : 0; if (!editing()) return; u = Math.max(m.lo, Math.min(m.max, Math.round(u / m.unit) * m.unit)); if (Object.is(u, -0)) u = 0; if (m.plan[i] === u) return; m.plan[i] = u; if (m.res) m.res[i] = ''; if (m.kind === 'push') m.asked = 0; g.sfx('tick'); refresh();
  }
  function pickCard(i) { if (busy || g.paused) return; if (m.kind === 'chut') { m.plan[0] = i; g.sfx('pop'); hero('happy'); } else if (m.steps) sel = i; else return; g.sfx('pop'); refresh(); }
  function guess(k) { if (!askNow() || !m.q.o[k]) return; m.guess.i = k; g.sfx('pop'); if (m.steps) for (var i = 0; i < m.n; i++) if (m.plan[i] == null) { sel = i; break; } refresh(); }
  function letGo() {
    if (busy || g.paused) return; if (m.kind === 'push' && m.plan[0] != null && !m.asked) { m.asked = 1; refresh(); return; } if (!full()) return; busy = true; m.ev = null; ctl.innerHTML = ''; hand.style.display = 'none'; go.style.visibility = 'hidden'; g.say('Watch Pip fly.'); if (m.kind === 'twin') g.say('Watch both pods.'); g.sfx('whoosh');
    (m.steps ? fly() : m.kind === 'chut' ? drop() : m.kind === 'twin' ? race() : shove()).then(judge);
  }
  /* a run: f(t) is called until it returns true */
  function clock(rate, f) { return new Promise(function (res) { var t = 0, off = g.loop(function (dt) { t += dt * rate; if (f(t)) { off(); res(); } }); }); }
  function segs() { // exact motion with a constant force in each step; friction stops a slider and then holds it
    var out = [], v = m.v[0], x = 0, i, k = m.pd, fr = m.kind === 'haul' ? m.f : 0;
    for (i = 0; i < m.n; i++) {
      var t0 = i * T2, left = T2, F = m.plan[i] * k + (fr ? 0 : m.sum);
      for (var z = 0; z < 4 && left > 1e-9; z++) {
        var net = !fr ? F : v > 1e-9 ? F - fr : v < -1e-9 ? F + fr : Math.abs(F) <= fr ? 0 : F - fr * Math.sign(F), a = net / m.m, d = left;
        if (m.kind === 'lift' && x <= 1e-9 && v <= 1e-9 && a < 0) { a = 0; v = 0; } // it stands on the ground
        if (fr && v && a * v < 0) d = Math.min(left, -v / a);
        if (m.kind === 'lift' && a < 0) { var ds = (-v - Math.sqrt(Math.max(0, v * v - 2 * a * x))) / a; if (ds > 1e-6 && ds < left) d = ds; }
        out.push({t: t0 + T2 - left, d: d, v: v, a: a, x: x, i: i}); x += v * d + a * d * d / 2; v += a * d; if (Math.abs(v) < 1e-9 || m.kind === 'lift' && x < 1e-6 && v < 0) v = 0; if (Math.abs(x) < 1e-9) x = 0; left -= d;
      }
    }
    return out;
  }
  function trace(cls, pts) { var e = pan.querySelector(cls); if (e) e.setAttribute('d', pts); }
  function fly() {
    var sg = segs(), d = '', cur = -1, hit = false; m.res = [];
    return clock(1.3, function (t) {
      var end = t >= m.T; if (end) t = m.T; var s = sg.filter(function (z) { return t >= z.t - 1e-9; }).pop(), dt = Math.min(t - s.t, s.d), v = s.v + s.a * dt, x = s.x + s.v * dt + s.a * dt * dt / 2;
      if (x >= m.D - 1e-6 && t < m.T - 1e-6 && v > 0) { x = m.D; hit = true; }
      if (s.i !== cur) { if (cur >= 0) m.res[cur] = mark(cur); cur = sel = s.i; cards(); show(true); flame(m.plan[cur]); }
      scroll(x); speed(v); d += (d ? 'L' : 'M') + gx(t).toFixed(1) + ' ' + gy(Math.max(-.4, Math.min(m.vmax + .6, v))).toFixed(1); trace('.ln', d);
      if (m.kind === 'haul') pg.querySelectorAll('.frl-wh path').forEach(function (e) { e.setAttribute('transform', 'rotate(' + x * 70 % 360 + ' ' + e.dataset.x + ' 50)'); });
      if (end || hit) { m.fin = {v: v, x: x, hit: hit}; m.res[cur] = mark(cur); cards(); show(true); flame(0); return true; }
    });
  }
  function mark(i) { return i === m.lock ? (m.q.o[m.guess.i].ok ? 'ok' : 'no') : m.plan[i] === m.need[i] ? 'ok' : 'no'; }
  function drop() {
    var c = m.cards[m.plan[0]], d = '';
    return clock(1.6, function (t) { var end = t >= m.T; if (end) t = m.T; var x = m.x(c.vt, t), v = m.sp(c.vt, t), hit = x >= m.D; if (hit) x = m.D; scroll(x); speed(v); chuteForces(v); d += (d ? 'L' : 'M') + gx(t).toFixed(1) + ' ' + gy(v).toFixed(1); trace('.ln', d); if (hit || end) { m.fin = {v: v, hit: hit}; return true; } });
  }
  function race() {
    var d = ['', ''], xw = [], y = [0, 0], v = [0, 0], x = [0, 0], ms = [m.m1, m.m2], last = 0, at = [0, 0];
    return clock(m.air ? 1.5 : 1.1, function (t) {
      for (; last < t; last += .004) for (var i = 0; i < 2; i++) if (x[i] < m.D) { var a = m.set ? (i ? m.gf - m.plan[0] / m.m2 : m.a1) : m.gf - (m.air ? m.c * v[i] * v[i] / ms[i] : 0); v[i] += a * .004; x[i] += v[i] * .004; if (x[i] <= 0 && v[i] <= 0) x[i] = v[i] = 0; if (x[i] >= m.D) { x[i] = m.D; at[i] = last; g.sfx('bump'); } d[i] += (d[i] ? 'L' : 'M') + gx(Math.min(last, m.T)).toFixed(1) + ' ' + gy(Math.min(m.vmax, v[i])).toFixed(1); }
      var lead = Math.max(x[0], x[1]); scroll(lead); hero('', [(x[0] - lead) * K, (x[1] - lead) * K]); twinForces2(v, x, lead); trace('.ln', d[0]); trace('.ln2', d[1]);
      if (x[0] >= m.D && x[1] >= m.D || t > m.T + 1.5) { m.at = at; return true; }
    });
    function twinForces2(v, x, lead) { if (Math.abs(x[0] - x[1]) * K > 60) { arr.innerHTML = ''; return; } twinForces(v); }
  }
  function shove() {
    var vp = m.F / m.mp, vc = m.F / m.mc, d = ['', '']; m.plan0 = m.plan[0];
    return clock(1, function (t) { var end = t >= m.T, a = Math.min(t, 1), xp = vp * a * a / 2 + vp * Math.max(0, t - 1), xc = vc * a * a / 2 + vc * Math.max(0, t - 1), kk = wide ? 13 : 9; m.cx = xc * kk; hero('wow', -xp * kk, 0); var s0 = P.x; P.x = s0 - xp * kk; m.big = 0; arr.innerHTML = t < 1.200 ? drawForces([{n: wide ? 'Crate pushes Pip' : 'On Pip', v: -m.F, c: 'thrust'}]) + arrow(s0 + 166 * sc + m.cx, P.y, 1, 0, m.F * m.k, COL.drag, wide ? 14 : 11) + txt(s0 + 168 * sc + m.cx, P.y - 56 * sc, 'start', wide ? 'Pip pushes crate' : 'On crate', m.F + ' N', wide ? 19 : 15) : '<text x="' + P.x + '" y="' + (P.y - 92 * sc) + '" text-anchor="middle" class="frl-t" font-weight="700" font-size="' + (wide ? 22 : 17) + '">' + vp + ' m/s</text><text x="' + (s0 + 118 * sc + m.cx) + '" y="' + (P.y - 92 * sc) + '" text-anchor="middle" class="frl-t" font-weight="700" font-size="' + (wide ? 22 : 17) + '">' + vc + ' m/s</text>'; P.x = s0;
      d[0] += (d[0] ? 'L' : 'M') + gx(Math.min(t, m.T)).toFixed(1) + ' ' + gy(vp * a).toFixed(1); d[1] += (d[1] ? 'L' : 'M') + gx(Math.min(t, m.T)).toFixed(1) + ' ' + gy(vc * a).toFixed(1); trace('.ln', d[0]); trace('.ln2', d[1]); return end || xp * kk > P.x - 60 * sc; });
  }

  /* ── what happened and why ── */
  function calc(i) { // the sum for step i in words
    var dv = m.v[i + 1] - m.v[i], r = m.m * dv / T2, a = [];
    if (m.lv === 'gold') a.push(dv ? 'Speed changes by ' + Math.abs(dv) + ' in 2 s, so a = ' + Math.abs(dv / 2) + ' m/s². Resultant = ' + m.m + ' × ' + Math.abs(dv / 2) + ' = ' + N(r) + '.' : 'A flat line: resultant 0 N.'); else a.push(dv ? 'You need a resultant of ' + N(r) + '.' : 'You need a resultant of 0 N: balanced.');
    if (m.gf) a.push('Weight = ' + m.m + ' × ' + m.gf + ' = ' + m.W + ' N.'); else if (m.oth.length > 1) a.push(m.oth[0].n.split(' ')[0] === 'Friction' ? 'Friction in all: ' + m.f + ' N back.' : 'Weight in all: ' + m.W + ' N down.');
    a.push(m.name + ': <b>' + N(m.need[i] * m.pd) + '</b>.'); return a.join(' ');
  }
  function judge() {
    if (m.steps) return judgeSteps();
    var ok = true, title = '', why = '', q, a, gu = m.q && m.q.o[m.guess.i], phys = true;
    if (m.kind === 'chut') {
      var c = m.cards[m.plan[0]]; phys = c.vt === m.goal; ok = phys && gu.ok; q = 'Weight ' + m.W + ' N. The drag on a parachute is ' + m.W + ' N at ' + m.goal + ' m/s. What happens at that speed?'; a = 'It falls at a steady ' + m.goal + ' m/s';
      why = !phys ? 'This parachute gives ' + m.W + ' N of drag only at ' + c.vt + ' m/s. Look for the one with ' + m.W + ' N at ' + m.goal + ' m/s.' : !gu.ok ? gu.why : 'Drag grew with speed until it equalled the weight, ' + m.W + ' N. Then the speed stayed at ' + m.goal + ' m/s.'; title = phys ? ok ? 'A gentle landing.' : 'Gentle, but look at the graph.' : c.vt > m.goal ? 'Too fast!' : 'Too slow. Pip is still in the air.';
      var log = {q: q, a: a, why: 'Balanced forces: the speed stays the same. This is terminal speed.', skill: 'terminal speed'}; if (m.q.early) { log.q = 'A parachute opens. The drag is still smaller than the weight. What happens to the speed?'; log.a = 'It grows, but less and less'; log.why = 'The resultant points down, and it gets smaller as the drag grows.'; if (ok) why = 'At first the weight was bigger, so Pip sped up. Drag grew until it equalled the weight, ' + m.W + ' N. Then the speed stayed at ' + m.goal + ' m/s.'; }
    } else if (m.kind === 'twin' && m.set) {
      phys = ok = m.plan[0] === m.need[0]; var w2 = m.m2 * m.gf, u = m.plan[0]; title = ok ? 'Down together!' : m.at[1] && m.at[1] < m.at[0] ? 'The heavy pod came down too fast.' : 'The heavy pod came down too slowly.';
      var ex = 'Light pod: ' + m.m1 * m.gf + ' ' + M + ' ' + m.t1 + ' = ' + 2 * m.a1 + ' N, so a = ' + 2 * m.a1 + ' ÷ 2 = ' + m.a1 + ' m/s².';
      why = ok ? ex + ' Heavy pod: (' + w2 + ' ' + M + ' ' + u + ') ÷ ' + m.m2 + ' = ' + m.a1 + ' m/s² too.' : ex + (m.slips ? ' Heavy pod needs ' + m.m2 + ' × ' + m.a1 + ' = ' + m.m2 * m.a1 + ' N left over from its ' + w2 + ' N weight.' : w2 - u === 2 * m.a1 ? ' You gave the same resultant, but the heavy pod has more mass, so it speeds up less.' : ' Give the heavy pod the same acceleration. Use F = m × a.');
      log = {q: 'A ' + m.m2 + ' kg pod falls where g = ' + m.gf + ' N/kg. Which thrust makes it accelerate down at ' + m.a1 + ' m/s²?', a: m.need[0] + ' N up', why: 'Weight ' + w2 + ' N ' + M + ' resultant ' + m.m2 * m.a1 + ' N = ' + m.need[0] + ' N.', skill: 'F = ma'};
    } else if (m.kind === 'twin') { ok = gu.ok; title = ok ? 'Yes: ' + (m.air ? 'the heavy pod lands first.' : 'both land together.') : m.air ? 'The heavy pod landed first.' : 'They landed together!'; why = m.q.x; log = {q: 'Two pods have the same shape and different mass. They fall ' + (m.air ? 'through air' : 'where there is no air') + '. Which lands first?', a: m.q.a, why: m.q.x, skill: 'falling'}; }
    else {
      phys = m.plan[0] === -m.F; ok = phys && gu.ok; title = !phys ? 'The crate pushed back with ' + m.F + ' N.' : ok ? 'A pair of forces.' : 'Look at the two speeds.';
      why = !phys ? (m.plan[0] === 0 ? 'Pip cannot push without being pushed. ' : m.plan[0] > 0 ? 'The force on Pip points the other way. ' : 'The two forces are always the same size. ') + 'One acts on the crate, the other acts on Pip.' : (ok ? '' : gu.why + ' ') + 'The forces are equal, but each acts on a different object, so they do not cancel.' + (ok ? ' Less mass, bigger change of speed.' : '');
      log = {q: 'Pip pushes a crate with ' + m.F + ' N forward. What force acts on Pip?', a: m.F + ' N back', why: 'Forces come in pairs: same size, opposite direction, on two different objects.', skill: 'force pairs'};
    }
    done(ok, phys, title, why, log);
  }
  function judgeSteps() {
    var i, w = -1; for (i = 0; i < m.n; i++) if (i !== m.lock && m.plan[i] !== m.need[i]) { w = i; break; }
    var phys = w < 0, gu = m.lock >= 0 && m.q.o[m.guess.i], ok = phys && (!gu || gu.ok), title, why, k = phys ? (gu ? m.lock : m.v[1] === m.v[0] ? 0 : m.n - 1) : w, dv = m.v[k + 1] - m.v[k], rr = m.m * dv / T2;
    if (phys) {
      title = ok ? {land: 'A soft landing!', lift: 'Special delivery!', dock: 'Docked!', haul: 'Right to the door!'}[m.kind] : 'Pip arrived, but look at step ' + (m.lock + 1) + '.';
      why = !ok ? (gu.why || m.q.x) + (m.lv === 'gold' ? ' ' + lockSum() : '') : gu ? 'Step ' + (k + 1) + ': ' + (m.lv === 'gold' ? lockSum() : m.q.x) : 'Step ' + (k + 1) + ': ' + (dv ? 'resultant ' + N(rr) + ', ' + (dv < 0 ? 'against' : 'with') + ' the motion, so Pip ' + (dv < 0 ? 'slowed' : 'sped up') + ' by ' + Math.abs(dv) + ' m/s.' : 'resultant 0 N, so the speed stayed at ' + m.v[k] + ' m/s.');
    } else {
      var r = R(w), dA = 2 * r / m.m, u = m.plan[w], v2 = m.v[w] + dA, sl = m.fin;
      title = sl.hit ? (sl.v > 2 ? 'Ouch! Too fast.' : 'Pip got there too soon.') : m.fin.v < -.1 ? 'Pip is going the wrong way!' : 'Pip did not get there.';
      why = '<b>Step ' + (w + 1) + ':</b> ' + sumText(w) + ' ' + (m.kind === 'lift' && !w && r <= 0 ? 'The thrust is not bigger than the weight, so Pip stays on the ground. ' : r === 0 ? 'Balanced, so the speed did not change. ' : 'Resultant ' + N(r) + (m.v[w] === 0 ? '. ' : r < 0 ? ', against the motion: ' + (v2 < 0 ? m.kind === 'haul' ? 'it stopped too early. ' : 'it slowed, stopped and turned back. ' : 'it slowed by ' + r2(dA) + '. ') : ', with the motion: it sped up by ' + r2(dA) + '. '));
      if (m.slips) why = '<b>Step ' + (w + 1) + ':</b> ' + calc(w);
      else if (m.gf && u === m.W && dv) why += 'That thrust only balances the weight.'; else if (m.gf && dv && Math.abs(u) === Math.abs(rr)) why += 'That is m × a, the resultant. The weight still pulls too.';
      else if (!dv && r * 1 > 0) why += 'Steady speed needs no force left over.'; else why += dv ? 'You need to ' + (dv < 0 ? 'slow down' : 'speed up') + ' by ' + Math.abs(dv) + '.' : 'Steady speed needs a resultant of 0 N.';
    }
    var o = m.oth.map(function (o) { return o.n + ' ' + N(o.v); }).join(', '), lg = gu && phys ? {q: (m.kind === 'haul' ? 'A rover moves forward. ' : 'Pip is moving ' + m.dp + '. ') + (o ? o + '. ' : 'No friction. ') + m.name + ' ' + N(m.need[k] * m.pd) + '. ' + (m.lv === 'gold' ? 'Mass ' + m.m + ' kg, speed ' + m.v[k] + ' m/s. What is the speed 2 s later?' : 'What will it do?'), a: m.q.a, why: m.lv === 'gold' ? lockSum() : m.q.x, skill: 'resultant'}
      : {q: (o ? o + '. ' : 'In space, no friction. ') + (m.lv === 'gold' ? 'Mass ' + m.m + ' kg. ' : m.unit === 1 ? '' : 'Each 5 N left over changes the speed by 1 m/s in a step. ') + 'Pip moves ' + m.dp + '. Which ' + m.name.toLowerCase() + ' will ' + (!dv ? (m.v[k] ? 'keep the speed steady' : 'keep it still') : (dv > 0 ? 'speed it up' : 'slow it down') + ' by ' + Math.abs(dv) + ' m/s in ' + (m.unit === 1 && m.lv === 'bronze' ? 'one step (1 N for each 1 m/s)' : m.lv === 'gold' ? '2 s' : 'one step')) + '?', a: N(m.need[k] * m.pd), why: calc(k).replace(/<[^>]+>/g, ''), skill: 'resultant'};
    if (!phys) sel = w;
    done(ok, phys, title, why, lg);
  }
  function r2(x) { return String(Math.round(Math.abs(x) * 10) / 10) + ' m/s'; }
  function sumText(i) { return m.oth.concat([{n: m.name, v: m.plan[i] * m.pd}]).map(function (o, k) { return (k ? o.n.charAt(0).toLowerCase() + o.n.slice(1) : o.n).replace('pip', 'Pip') + ' ' + N(o.v); }).join(', ') + '.'; }
  function lockSum() { var i = m.lock, r = R(i), a = r / m.m; return 'Resultant ' + N(r) + '. a = ' + Math.abs(r) + ' ÷ ' + m.m + ' = ' + Math.abs(a) + ' m/s². In 2 s the speed changes by ' + Math.abs(2 * a) + ': ' + m.v[i] + ' to ' + m.v[i + 1] + ' m/s.'; }
  function done(ok, phys, title, why, log) {
    if (!phys) { // the world answers, then another try
      if (m.fin && m.fin.hit && m.fin.v > 2) { g.sfx('bump'); hero('sad', 0, 0, vert() ? -14 : 0); } else if (m.kind !== 'twin') hero('sad'); g.no();
      if (!m.logged) { m.logged = 1; log.ok = false; g.log(log); bad.push(n); }
      g.wait(350).then(function () { return g.feedback({ok: false, title: title, why: why, next: 'Change the plan'}); }).then(function () {
        m.slips++; busy = false; m.cx = 0; m.asked = 0; scroll(0); trace('.ln', ''); trace('.ln2', ''); hero('happy'); speed(m.steps ? m.v[0] : null); if (!m.steps) { if (m.kind !== 'chut') { if (m.set && m.kind === 'push') m.guess = {}; } } refresh();
      }); return;
    }
    if (!m.logged) { log.ok = ok; g.log(log); if (!ok) bad.push(n); }
    near.querySelectorAll('.frl-pal').forEach(function (e) { e.classList.add('yay'); }); if (m.kind !== 'push') hero(ok ? 'glad' : 'happy'); if (m.kind !== 'push' && m.kind !== 'twin') m.parc = 1;
    if (ok) g.ok(P.x, P.y - 40, 'Yes!'); else g.no();
    g.wait(500).then(function () { return g.feedback({ok: ok, title: title, why: why, next: n === ROUNDS - 1 ? 'Finish' : 'Next mission'}); }).then(function () { n++; next(); });
  }

  g.on(g.el, 'click', function (e) { var b = e.target.closest('button'); if (!b || g.paused) return; var d = b.dataset; if (d.c) pickCard(+d.c); else if (d.g) guess(+d.g); else if (d.d) { var u = m.plan[m.steps ? sel : 0]; setU(u == null ? m.kind === 'push' ? +d.d * m.unit : m.lo < 0 ? +d.d * m.unit : +d.d > 0 ? m.unit : 0 : u + +d.d * m.unit); } else if ('go' in d) letGo(); });
  g.drag(hand, {can: editing, move: function (p) {
    var hx = m.kind === 'twin' ? xs(1) : P.x, c = vert() ? P.y - p.y : p.x - hx, s = c < 0 ? -1 : 1, a = Math.max(0, Math.abs(c) - edge() - (wide ? 16 : 13)) / (m.k || 1); if (vert()) setU(s > 0 ? a : 0); else setU(s * a);
  }});
  g.key = function (k, e) { var u = m.plan[m.steps ? sel : 0] || 0; if (/^Arrow/.test(k) && editing()) { e.preventDefault(); setU(u + (k === 'ArrowUp' || k === 'ArrowRight' ? 1 : -1) * m.unit); } else if (/^[1-4]$/.test(k)) { if (askNow() && !m.steps) guess(+k - 1); else if (m.steps && +k <= m.n) pickCard(+k - 1); } else if (k === 'Enter' && e.target.tagName !== 'BUTTON') letGo(); };
  g.peek = function () { return {m: m, sel: sel, busy: busy}; }; // for tests
  g.bot = function (wrong) {
    if (busy) return false; if (m.kind === 'push' && m.plan[0] == null) { setU(wrong ? m.F : -m.F); return true; }
    if (askNow() && m.guess.i == null) { guess(m.q.o.findIndex(function (o) { return !!o.ok === !wrong; })); return true; }
    if (m.kind === 'chut') { var c = m.cards.findIndex(function (c) { return (c.vt === m.goal) === !wrong; }); if (m.plan[0] == null || !wrong && m.plan[0] !== c) { pickCard(c); return true; } }
    else if (m.need) for (var i = 0; i < m.need.length; i++) if (i !== m.lock && (m.plan[i] == null || m.plan[i] !== m.need[i] && m.slips)) { if (m.steps && sel !== i) pickCard(i); setU(wrong ? m.need[i] + m.unit * (m.need[i] >= m.max ? -1 : 1) : m.need[i]); if (m.plan[i] == null) setU(0); return true; }
    if (m.steps && m.lock >= 0 && m.guess.i == null) { pickCard(m.lock); return true; }
    letGo(); return true;
  };
  next();
}

document.head.appendChild(L.h('style', '', '.frl-t{paint-order:stroke;stroke:#fff;stroke-width:5px;stroke-linejoin:round;fill:#1F2A2E;font-weight:700}.frl-rule{padding:5px 14px;border:2.5px solid #1F2A2E;border-radius:99px;background:#FFF6D2;font-size:19px;white-space:nowrap}.frl-bub{padding:3px 14px;border:2.5px solid #1F2A2E;border-radius:14px;background:#fff;font-size:20px;white-space:nowrap}.frl-bub b{font:700 30px/1 Fraunces,serif}.frl-pan{border:3px solid #1F2A2E;border-radius:22px;background:#fff;box-shadow:7px 7px 0 rgba(31,42,46,.28)}.frl-pan>svg{display:block;position:absolute;left:0;top:0}.frl-card{position:absolute;top:264px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;gap:4px;padding:10px 6px 9px;border:3px solid #1F2A2E;border-radius:16px;background:#E4F0FB;color:#1F2A2E;font-size:19px!important;line-height:1.15;text-align:center;cursor:pointer}.frl-card>i{position:absolute;left:-9px;top:-9px;display:grid;place-items:center;width:30px;height:30px;border:2.5px solid #1F2A2E;border-radius:50%;background:#fff;font-style:normal;font-weight:700;font-size:17px}.frl-card span{padding:4px 8px;border:2px solid #1F2A2E;border-radius:10px;background:#F6AC80;font-weight:700;font-size:18px}.frl-card span.q{border-style:dashed;background:#fff}.frl-card.lock{background:#FFF6D2}.frl-card.lock span{background:#EADFC4}.frl-card.sel{box-shadow:0 0 0 4px #1F6FB2;background:#fff}.frl-card.ok>i{background:#ADDCB9}.frl-card.no>i{background:#F6AC80}.frl-card.no{background:#FDE7E4}.frl-card.info{cursor:default;justify-content:center;gap:8px;background:#fff}.frl-card.info b{font:700 24px/1 Fraunces,serif}.frl-card.info .p{padding:0;border:0;background:none;font-weight:400;font-size:20px}.frl-card.ch{background:#FDEAF3}.frl-card.ch b{font-size:21px}.frl-card table{border-collapse:collapse;font-size:18.5px}.frl-card td{padding:3px 8px;border-top:1.5px solid #C9BFA9;text-align:right;white-space:nowrap}.frl-card td+td{font-weight:700}.frl-card small{font-size:15px}.frl-ic{width:44px;height:32px}.frl-ctl{z-index:3;display:grid;justify-items:center}.frl-ctl:not(.ask){padding-top:68px}.frl-set{display:flex;align-items:center;gap:12px;padding:7px 12px;border:3px solid #1F2A2E;border-radius:20px;background:#FFF9E9}.frl-set .llg-key{min-width:58px;font-size:30px!important}.frl-set b{min-width:236px;font-size:22px;text-align:center}.frl-set em{font:700 26px/1.1 Fraunces,serif}.frl-q{display:grid;width:100%;max-width:560px;gap:9px;padding:10px 14px 14px;border:3px solid #1F2A2E;border-radius:20px;background:#FFF9E9;text-align:center}.frl-q>b{font-size:21px}.frl-q>div{display:flex;flex-wrap:wrap;justify-content:center;gap:9px}.frl-q .llg-key{flex:1 1 210px;min-height:46px;padding:5px 12px}.frl-q .llg-key[aria-pressed=true]{background:#FBE27D}.frl-go{display:grid;justify-items:center}.frl-go .llg-key{color:#fff!important;min-width:230px;font-size:25px!important}.frl-go.rdy .llg-key{animation:llgBob 1.5s ease-in-out infinite}.frl-fl{transform-box:fill-box;animation:frlF .22s infinite alternate}@keyframes frlF{to{transform:scale(.9)}}.frl-float{animation:frlB 2.4s ease-in-out infinite}@keyframes frlB{50%{transform:translateY(-3px)}}.frl-hint .k{animation:frlH 1s infinite}@keyframes frlH{50%{fill:#FBE27D;stroke-width:6}}.frl-pal.yay{animation:frlY .5s ease-in-out infinite alternate}@keyframes frlY{to{transform:translateY(-12px)}}@container (max-width:640px){.frl-rule{padding:2px 10px;font-size:15px}.frl-bub{font-size:15px;padding:1px 9px}.frl-bub b{font-size:21px}.frl-card{top:124px;padding:7px 3px 6px;font-size:15px!important;border-radius:12px;border-width:2.5px}.frl-card>i{width:24px;height:24px;font-size:14px;left:-6px;top:-8px}.frl-card span{padding:3px 4px;font-size:15px}.frl-card.info b{font-size:18px}.frl-card.info .p{font-size:15px}.frl-card table{font-size:15px}.frl-card td{padding:1px 4px}.frl-card.ch b{font-size:16px}.frl-ic{width:32px;height:24px}.frl-ctl:not(.ask){padding-top:36px}.frl-set{padding:3px 8px}.frl-set .llg-key{min-height:44px;min-width:52px}.frl-set b{min-width:180px;font-size:17px}.frl-set em{font-size:20px}.frl-q{padding:4px 8px 8px;gap:4px;width:100%}.frl-q>b{display:none}.frl-ctl.ask{margin-top:-14px}.frl-q>div{gap:5px}.frl-q .llg-key{flex:1 1 170px;min-height:44px;font-size:16px!important;padding:2px 6px;box-shadow:none}.frl-pan{border-width:2.5px;border-radius:16px}.frl-go .llg-key{min-height:46px;font-size:20px!important}}'));

L.game({
  id: 'force-lander', name: 'Force Lander', topic: 'Forces and motion', grades: '6 to 9', time: '10 min', tone: 'orange',
  goal: 'Fly Pip to new worlds. Plan the forces first, then let go and see where they take it.',
  how: ['Drag the force arrow for each step of the flight.', 'A locked step? Say what Pip will do.', 'Let go. The resultant force decides what happens.'],
  levels: {bronze: 'Balanced or not', silver: 'Drag, pairs, falling', gold: 'F = ma, W = mg, graphs'}, keys: 'arrow keys change the force, 1 to 4 choose a step, Enter lets go.', action: true,
  sky: 'linear-gradient(#86DAD3,#FFF6D2)', cover: function (L) {
    var w = WORLDS[2];
    return '<svg viewBox="0 0 500 460" preserveAspectRatio="xMidYMid slice"><rect x="-300" y="-300" width="1100" height="1060" fill="#A98CEB"/><circle cx="250" cy="520" r="430" fill="#C9A4F0"/><circle cx="250" cy="560" r="380" fill="#F5B8D3"/><circle cx="250" cy="600" r="330" fill="#FFD9A8"/>' + planet(410, 84, 46, '#99D6D1', 1) + planet(72, 118, 24, '#FBE27D') + '<g fill="#FFF6D2"><circle cx="150" cy="46" r="4"/><circle cx="318" cy="40" r="3"/><circle cx="40" cy="42" r="3"/><circle cx="460" cy="190" r="4"/><circle cx="118" cy="200" r="3"/></g>' + cloud(62, 262, .75) + cloud(440, 268, .65) +
      '<path d="M-300 376q220 -66 420 -14t280 -14 500 10v500H-300z"' + S(w.g, 4) + '/><path d="M-300 420q300 -30 600 0t600 -6v400H-300z" fill="' + w.d + '" opacity=".5"/>' + plant(0, w, 62, 372, 1) + plant(1, w, 438, 370, 1.05) + plant(3, w, 122, 384, .7) + '<path d="M152 378h196l-18 20h-160z"' + S('#fff', 4) + '/>' + who('palcover', 388, 398, .62, 'glad', {tone: 'teal', body: 'blob', top: 'antennae', eyes: 2}) +
      '<g transform="translate(250 196) scale(1.18)"><path class="frl-fl" d="M-32 49q-6 26 9 44q15 -16 9 -44zM14 49q-6 26 9 44q15 -16 9 -44z"' + S('#FBE27D', 3) + '/>' + pip('lander', 'glad') + '</g>' + arrow(250, 122, 0, -1, 92, COL.thrust, 20) + arrow(250, 272, 0, 1, 74, COL.weight, 20) + '</svg>';
  }, start: start
});
})();
