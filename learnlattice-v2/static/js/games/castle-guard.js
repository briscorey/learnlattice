/* Castle Guard: a tower defence game for any topic. Coins come ONLY from answers, and the questions come between waves,
   never during one. Part 1 holds the rules with no drawing (a Node script plays thousands of games with it to tune the
   balance), part 2 the pictures, part 3 the game on the screen. Distances are in tiles, times in seconds. */
(function () {
'use strict';
var L = window.LLG, INK = '#1F2A2E';

/* ── 1. rules ───────────────────────────────────────────────────────────────────────────────────── */
/* four numbers = level 1, two upgrades, then the power (which needs a challenge question) */
var TW = {
  arch: {n: 'Archers', tone: 'pink', cost: 60, dmg: [8, 12, 14, 14], cd: [.6, .6, .45, .45], rng: [2.2, 2.2, 2.7, 2.8], num: [1, 1, 1, 3], role: 'Fast arrows. They bounce off armour.', ups: [['Sharp arrows', 'More damage'], ['Long bows', 'Faster and further'], ['Triple shot', '3 arrows at once']]},
  cat: {n: 'Catapult', tone: 'orange', cost: 90, dmg: [17, 26, 28, 30], cd: [1.7, 1.7, 1.7, 1.7], rng: [2.6, 2.6, 2.8, 3], num: [.95, .95, 1.3, 1.35], role: 'A rock hits a whole group. It misses flyers.', ups: [['Big rocks', 'More damage'], ['Heavy sling', 'A wider splash'], ['Fire rocks', 'The ground burns']]},
  frost: {n: 'Frost', tone: 'blue', cost: 80, dmg: [2, 3, 4, 6], cd: [1.1, 1.1, 1.1, 1.1], rng: [1.8, 1.8, 2.4, 2.5], num: [.62, .45, .45, .4], role: 'Slows every monster near it.', ups: [['Deep cold', 'Slows them more'], ['Wide wind', 'Reaches further'], ['Blizzard', 'Freezes them still']]},
  storm: {n: 'Storm', tone: 'yellow', cost: 120, dmg: [16, 24, 26, 28], cd: [1.25, 1.25, 1.25, 1.25], rng: [2.2, 2.2, 2.4, 2.6], num: [3, 3, 5, 8], role: 'A spark jumps between 3 monsters.', ups: [['Bright sparks', 'More damage'], ['Long chain', 'Jumps to 5'], ['Thunder', 'Jumps to 8 and stuns']]},
  bow: {n: 'Ballista', tone: 'green', cost: 130, dmg: [40, 62, 64, 75], cd: [2, 2, 1.5, 1.5], rng: [3.4, 3.4, 4.2, 4.4], num: [3, 3, 4, 6], role: 'Long bolts go through armour.', ups: [['Steel tips', 'More damage'], ['Tight string', 'Faster and further'], ['Dragon bolt', 'Double damage to bosses']]},
  drum: {n: 'Drum', tone: 'red', cost: 100, dmg: [0, 0, 0, 0], cd: [1, 1, 1, 1], rng: [1.6, 1.6, 2.4, 2.4], num: [1.25, 1.45, 1.45, 1.5], role: 'Towers near it shoot faster.', ups: [['Louder', 'They shoot even faster'], ['Big beat', 'Reaches further'], ['Hero song', 'They also hit harder']]}
}, TK = Object.keys(TW);
function upCost(k, lv) { return Math.round(TW[k].cost * [.7, 1, 1.4][lv] / 5) * 5; }
/* hp, sp speed, gap between two of them, z size, and one special thing each */
var FO = {
  b: {n: 'Grumble', hp: 34, sp: 1.6, gap: .95, z: .84, look: ['orange', 'blob', 'tuft', 2], say: 'Grumbles walk in a line.'},
  h: {n: 'Hopper', hp: 25, sp: 2.7, gap: .75, z: .74, look: ['yellow', 'drop', 'bunny', 2], say: 'Hoppers are fast. Frost slows them.'},
  m: {n: 'Nibbler', hp: 14, sp: 1.95, gap: .32, z: .52, look: ['pink', 'blob', 'horns', 1], say: 'Nibblers come in a swarm. Rocks hit many.'},
  s: {n: 'Shellback', hp: 62, sp: 1.2, gap: 1.25, z: .92, arm: 1, look: ['brown', 'box', 'none', 2], say: 'Shellbacks have armour. Use rocks or bolts.'},
  f: {n: 'Flutter', hp: 36, sp: 1.75, gap: .9, z: .72, fly: 1, look: ['teal', 'bean', 'antennae', 2], say: 'Flutters fly. Rocks miss them.'},
  e: {n: 'Mender', hp: 75, sp: 1.3, gap: 2, z: .86, heal: 1, look: ['pink', 'cloud', 'leaf', 2], say: 'Menders heal their friends. Aim at the strongest.'},
  p: {n: 'Puffball', hp: 60, sp: 1.4, gap: 1.3, z: .96, split: 3, look: ['purple', 'cloud', 'horns', 3], say: 'A Puffball bursts into 3 Nibblers.'},
  u: {n: 'Bubbler', hp: 40, sp: 1.5, gap: 1.1, z: .76, bub: 5, look: ['blue', 'star', 'none', 1], say: 'A bubble stops 5 hits. Fast arrows help.'},
  g: {n: 'Ghoster', hp: 52, sp: 1.8, gap: .9, z: .84, cold: 1, look: ['indigo', 'ghost', 'none', 2], say: 'Ghosters do not feel frost.'},
  r: {n: 'Rumbler', hp: 72, sp: 1.3, gap: 1.1, z: .94, rage: 1, look: ['red', 'tall', 'horns', 2], say: 'Rumblers run when they are hurt.'},
  A: {n: 'King Grump', hp: 430, sp: 1, gap: 2, z: 1.6, boss: 1, look: ['orange', 'blob', 'crown', 2], say: 'Boss! King Grump is slow and very strong.'},
  Q: {n: 'Queen Nibble', hp: 540, sp: .95, gap: 2, z: 1.6, boss: 1, call: 1, look: ['pink', 'drop', 'crown', 3], say: 'Boss! Queen Nibble calls her swarm.'},
  D: {n: 'Iron Duke', hp: 560, sp: .85, gap: 2, z: 1.75, boss: 1, arm: 1, cold: 1, look: ['indigo', 'box', 'crown', 2], say: 'Boss! Iron Duke has armour and feels no frost.'}
};
/* one string per wave: kind and number; & = together with the group before it */
var WAVES = {
  bronze: ['b6', 'b6 h4', 'm12 b4', 'A1 b6', 's4 h6', 'f7 &b6', 'e2 &s5 h4', 'Q1 m8', 'p5 f6', 'r6 &h8', 'e3 &p4 s6 f6', 'D1 &b8 m12 f5'],
  silver: ['b7', 'h5 s2', 'f5 b5', 'A1 h6', 'u5 m10', 's6 e2', 'f8 &r5', 'Q1 u5', 'g8 p5', 's8 &e3 h8', 'f10 &g6 r6', 'D1 &e2 u6 f8'],
  gold: ['b6 h4', 's3 f4', 'u5 m12', 'A1 s4', 'g7 r5', 'f9 &e2 s5', 'p6 u6', 'Q1 g6 e2', 's9 &r6', 'f12 u8', 'g8 &e3 p7 s6', 'D1 &e3 f10 r8']
};
var SHORT = [0, 2, 3, 5, 6, 7, 9, 11], PAY = 50, BONUS = 25, CURE = 2, COINS = 190, HEARTS = 12;
var HARD = {bronze: [.95, .24, 1], silver: [1.05, .245, 1.06], gold: [1.02, .275, 1.04]}; // monster health: at wave 1, how much of that it grows by each wave, and a factor for the 8-wave game
function waveOf(level, len, w) { return WAVES[level][len === 8 ? SHORT[w] : w].split(' ').map(function (s) { var a = s[0] === '&'; if (a) s = s.slice(1); return {k: s[0], n: +s.slice(1), with: a}; }); }

/* the three maps. w = laptop (15 × 10 tiles), p = phone (9 × 10). The path runs from the cave up to the castle gate. */
var MAPS = [
  {id: 'meadow', name: 'Meadow', tip: 'A long and winding path', w: [[0, 8], [5, 8], [5, 5], [1, 5], [1, 1], [8, 1], [8, 7], [12, 7], [12, 2.7]], p: [[0, 8], [7, 8], [7, 6], [1, 6], [1, 1], [4, 1], [4, 4], [7, 4], [7, 2.7]]},
  {id: 'desert', name: 'Desert', tip: 'The path crosses itself', w: [[2, 0], [2, 7], [9, 7], [9, 2], [5, 2], [5, 5], [12, 5], [12, 2.7]], p: [[0, 0], [0, 7], [5, 7], [5, 2], [2, 2], [2, 5], [7, 5], [7, 2.7]]},
  {id: 'ice', name: 'Ice', tip: 'Monsters slide on the blue ice', w: [[0, 8], [4, 8], [4, 5], [1, 5], [1, 1], [7, 1], [7, 8], [11, 8], [11, 5], [13, 5], [13, 2.7]], p: [[0, 9], [4, 9], [4, 7], [1, 7], [1, 1], [4, 1], [4, 5], [7, 5], [7, 2.7]], slide: [[.3, .42], [.6, .72]]}
];
var STEP = .05;
function layout(i, wide) {
  var m = MAPS[i], P = wide ? m.w : m.p, C = wide ? 15 : 9, R = 10, tile = {}, way = [], d = 0, r = L.rng('cg' + m.id + wide), last, k, x, y;
  function add(x, y) { if (last) { var l = Math.hypot(x - last[0], y - last[1]); while (d + l >= way.length * STEP && l) { var f = (way.length * STEP - d) / l; way.push([last[0] + (x - last[0]) * f, last[1] + (y - last[1]) * f]); } d += l; } else way.push([x, y]); last = [x, y]; }
  P.forEach(function (p, n) { // corners are round
    var a = P[n - 1], b = P[n + 1], X = p[0] + .5, Y = p[1] + .5, q = .5;
    if (!a || !b) return add(X, Y);
    var sx = Math.sign(p[0] - a[0]) * q, sy = Math.sign(p[1] - a[1]) * q, tx = Math.sign(b[0] - p[0]) * q, ty = Math.sign(b[1] - p[1]) * q;
    for (k = 0; k <= 6; k++) { var t = k / 6, u = 1 - t; add(u * u * (X - sx) + 2 * u * t * X + t * t * (X + tx), u * u * (Y - sy) + 2 * u * t * Y + t * t * (Y + ty)); }
  });
  way.forEach(function (p) { tile[Math.floor(p[0]) + ',' + Math.floor(p[1])] = 'path'; });
  var e = P[P.length - 1], s = P[0];
  for (x = -1; x < 2; x++) for (y = 0; y < 3; y++) tile[e[0] + x + ',' + y] = 'castle';
  if (s[1] > 0) tile[s[0] + ',' + (s[1] - 1)] = 'cave';
  var o = {i: i, m: m, C: C, R: R, tile: tile, way: way, len: d, start: s, end: e, slide: (m.slide || []).map(function (z) { return [z[0] * d, z[1] * d]; }), props: [], hi: []}, all = [];
  o.cover = function (c, r, g) { var n = 0; for (var j = 0; j < way.length; j += 4) if (Math.hypot(way[j][0] - c - .5, way[j][1] - r - .5) <= g) n++; return n; };
  o.free = function (c, r) { return c >= 0 && r >= 0 && c < C && r < R && !tile[c + ',' + r]; };
  for (x = 0; x < C; x++) for (y = 0; y < R; y++) if (o.free(x, y)) all.push({c: x, r: y, v: o.cover(x, y, 2) + r() * 3, u: o.cover(x, y, 2) + r() * 8});
  all.sort(function (a, b) { return b.v - a.v; });
  all.slice(5).some(function (a) { if (o.hi.every(function (h) { return Math.hypot(h.c - a.c, h.r - a.r) >= 3.5; })) { o.hi.push(a); tile['^' + a.c + ',' + a.r] = 1; } return o.hi.length > 2; });
  /* scenery stands where a tower would see little of the path: one big thing (2 × 2 tiles) and some small ones */
  var few = all.slice().sort(function (a, b) { return a.u - b.u; });
  if (wide) few.some(function (a) { var q = [[0, 0], [1, 0], [0, 1], [1, 1]].map(function (z) { return a.c + z[0] + ',' + (a.r + z[1]); }); if (a.r > 7 || a.c > 12 || q.some(function (z) { return tile[z] || tile['^' + z]; })) return false; q.forEach(function (z) { tile[z] = 'prop'; }); o.big = a; return true; });
  few.forEach(function (a) { var n = function (x, y) { return tile[a.c + x + ',' + (a.r + y)] === 'prop' ? 1 : 0; }; if (o.props.length < (wide ? 15 : 6) && !tile['^' + a.c + ',' + a.r] && !tile[a.c + ',' + a.r] && n(1, 0) + n(-1, 0) + n(0, 1) + n(0, -1) < 2) { tile[a.c + ',' + a.r] = 'prop'; o.props.push(a); } });
  /* a path that folds back on itself is easier to guard, so its monsters are a little tougher */
  o.ease = Math.pow(all.slice(0, 14).reduce(function (n, a) { return n + o.cover(a.c, a.r, 2.6); }, 0) / 14 / (way.length / 4) / .26, .75);
  return o;
}

function Sim(lay, level, len) {
  var S = {lay: lay, level: level, len: len, pay: len === 8 ? PAY + 15 : PAY, wave: 0, on: false, t: 0, coins: COINS, hearts: HEARTS, foes: [], towers: [], shots: [], fires: [], queue: [], ev: []}, id = 0, pace = lay.len / 36, way = lay.way;
  function at(d) { var i = Math.max(0, d / STEP), a = way[Math.min(way.length - 1, i | 0)], b = way[Math.min(way.length - 1, (i | 0) + 1)], f = i % 1; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; }
  function ev() { if (S.ev.length < 400) S.ev.push([].slice.call(arguments)); }
  function spawn(k, d) { var f = FO[k], h = f.hp * HARD[level][0] * (1 + HARD[level][1] * S.wave) * lay.ease * (len === 8 ? HARD[level][2] : 1) * (S.wave < 1 ? .85 : 1), p = at(d || 0); S.foes.push({k: k, f: f, id: ++id, hp: h, max: h, d: d || 0, x: p[0], y: p[1], slow: 1, slowT: 0, stun: 0, bub: f.bub || 0, cl: 2, hurt: 0}); }
  S.next = function () { return S.wave < len ? waveOf(level, len, S.wave) : []; };
  S.begin = function () { var t = 0, t0 = 0; S.t = 0; S.on = true; S.queue = []; S.towers.forEach(function (w) { w.fresh = false; }); S.next().forEach(function (q) { var s = q.with ? t0 + .5 : t; t0 = s; for (var i = 0; i < q.n; i++) S.queue.push({t: s + i * FO[q.k].gap, k: q.k}); t = Math.max(t, s + q.n * FO[q.k].gap + .6); }); S.queue.sort(function (a, b) { return a.t - b.t; }); };
  S.tower = function (c, r) { return S.towers.filter(function (t) { return t.c === c && t.r === r; })[0]; };
  S.can = function (c, r) { return lay.free(c, r) && !S.tower(c, r); };
  S.range = function (k, lv, c, r) { return TW[k].rng[lv] + (lay.tile['^' + c + ',' + r] ? .7 : 0); };
  S.build = function (k, c, r) { if (!S.can(c, r) || S.coins < TW[k].cost) return null; var t = {k: k, c: c, r: r, x: c + .5, y: r + .5, lv: 0, cd: 0, paid: TW[k].cost, aim: 'first', ang: -.6, kick: 0, n: 0, fresh: !S.on}; S.coins -= t.paid; S.towers.push(t); S.tune(); return t; };
  S.up = function (t) { var c = upCost(t.k, t.lv); if (t.lv > 2 || S.coins < c) return false; S.coins -= c; t.paid += c; t.lv++; S.tune(); return true; };
  S.back = function (t) { return t.fresh ? t.paid : Math.round(t.paid * .7 / 5) * 5; };
  S.sell = function (t) { S.coins += S.back(t); S.towers.splice(S.towers.indexOf(t), 1); S.tune(); };
  S.tune = function () { S.towers.forEach(function (t) { t.rng = S.range(t.k, t.lv, t.c, t.r); t.fast = 1; t.hard = 1; S.towers.forEach(function (d) { if (d.k === 'drum' && t.k !== 'drum' && Math.hypot(d.c - t.c, d.r - t.r) <= S.range('drum', d.lv, d.c, d.r)) { t.fast = Math.max(t.fast, TW.drum.num[d.lv]); if (d.lv > 2) t.hard = 1.3; } }); }); };
  function pop(f) { f.dead = 1; ev('pop', f.x, f.y, f); if (f.f.split) for (var i = 0; i < f.f.split; i++) spawn('m', Math.max(0, f.d - i * .3)); }
  function hit(f, dmg, by) {
    if (f.dead) return; if (f.bub > 0) { f.bub--; ev(f.bub ? 'clink' : 'burst', f.x, f.y, f); return; }
    if (f.f.arm && (by === 'arch' || by === 'storm')) { dmg *= .3; ev('clink', f.x, f.y, f); }
    f.hp -= dmg; f.hurt = .14; if (f.hp <= 0) pop(f);
  }
  function near(x, y, g) { return S.foes.filter(function (f) { return !f.dead && f.d > .5 && Math.hypot(f.x - x, f.y - y) <= g; }); }
  function best(t, L) { return L.sort(function (a, b) { return t.aim === 'strong' ? b.hp - a.hp || b.d - a.d : b.d - a.d; }); }
  S.step = function (dt) {
    S.t += dt; while (S.queue.length && S.queue[0].t <= S.t) spawn(S.queue.shift().k);
    S.foes.forEach(function (f) {
      var F = f.f, v = F.sp * pace; f.hurt -= dt;
      if ((f.slowT -= dt) > 0) v *= f.slow; if (F.rage && f.hp < f.max * .55) v *= 1.75;
      if (!F.fly) lay.slide.forEach(function (z) { if (f.d > z[0] && f.d < z[1]) v *= 1.45; });
      if ((f.stun -= dt) > 0) v = 0; f.d += v * dt; var p = at(f.d); f.x = p[0]; f.y = p[1];
      if ((F.heal || F.call) && (f.cl -= dt) <= 0) { f.cl = F.call ? 2.6 : 1.8; if (F.call) { spawn('m', f.d - .4); spawn('m', f.d - .1); } else { ev('heal', f.x, f.y); near(f.x, f.y, 1.7).forEach(function (o) { if (!o.f.boss) o.hp = Math.min(o.max, o.hp + o.max * .14); }); } }
      if (f.d >= lay.len && !f.dead) { f.dead = 1; S.hearts = Math.max(0, S.hearts - (F.boss ? 6 : 1)); ev('leak', f.x, f.y, f); }
    });
    S.towers.forEach(function (t) {
      t.kick -= dt; t.cd -= dt * t.fast; var K = TW[t.k], lv = t.lv, C; if (t.cd > 0 || t.k === 'drum') return;
      C = near(t.x, t.y, t.rng); if (t.k === 'cat') C = C.filter(function (f) { return !f.f.fly; }); if (!C.length) return;
      best(t, C); var f = C[0], dmg = K.dmg[lv] * t.hard; t.cd = K.cd[lv]; t.kick = .16; t.n++; t.ang = Math.atan2(f.y - t.y, f.x - t.x); ev('fire', t.x, t.y, t);
      if (t.k === 'arch') for (var i = 0; i < K.num[lv]; i++) S.shots.push({k: 'arch', x: t.x, y: t.y - .4, f: C[i % C.length], dmg: dmg});
      else if (t.k === 'cat') { var T = .6, p = at(f.d + (f.stun > 0 ? 0 : f.f.sp * pace * (f.slowT > 0 ? f.slow : 1) * T)); S.shots.push({k: 'cat', x: t.x, y: t.y - .3, x0: t.x, y0: t.y - .3, tx: p[0], ty: p[1], t: 0, T: T, dmg: dmg, g: K.num[lv], fire: lv > 2}); }
      else if (t.k === 'frost') { ev('ring', t.x, t.y, t.rng); C.forEach(function (o) { hit(o, dmg, 'frost'); if (o.f.cold || o.dead) return; var cold = K.num[lv] + (o.f.boss ? .2 : 0); o.slow = o.slowT > 0 ? Math.min(o.slow, cold) : cold; o.slowT = 1.5; if (lv > 2 && t.n % 3 === 0) o.stun = o.f.boss ? .3 : .8; }); }
      else if (t.k === 'storm') { var pts = [[t.x, t.y - .75]], seen = [], o = f; while (o && seen.length < K.num[lv]) { seen.push(o); pts.push([o.x, o.y - (o.f.fly ? .4 : .1)]); hit(o, dmg, 'storm'); if (lv > 2 && !o.f.boss) o.stun = Math.max(o.stun, .35); o = near(o.x, o.y, 1.7).filter(function (z) { return seen.indexOf(z) < 0; })[0]; } ev('zap', 0, 0, pts); }
      else if (t.k === 'bow') S.shots.push({k: 'bow', x: t.x, y: t.y, a: t.ang, left: t.rng * 1.25, dmg: dmg, n: K.num[lv], hit: [], big: lv > 2});
    });
    S.shots = S.shots.filter(function (s) {
      if (s.k === 'arch') { if (s.f.dead) return false; var dx = s.f.x - s.x, dy = s.f.y - (s.f.f.fly ? .4 : .1) - s.y, l = Math.hypot(dx, dy), v = 12 * dt; s.a = Math.atan2(dy, dx); if (l <= v) { hit(s.f, s.dmg, 'arch'); ev('hit', s.f.x, s.f.y); return false; } s.x += dx / l * v; s.y += dy / l * v; return true; }
      if (s.k === 'cat') { s.t += dt; var q = Math.min(1, s.t / s.T); s.x = s.x0 + (s.tx - s.x0) * q; s.y = s.y0 + (s.ty - s.y0) * q; if (q < 1) return true; near(s.tx, s.ty, s.g).forEach(function (f) { if (!f.f.fly) hit(f, s.dmg, 'cat'); }); if (s.fire) S.fires.push({x: s.tx, y: s.ty, g: s.g * .85, t: 2.6}); ev('splash', s.tx, s.ty, s.g); return false; }
      var m = 15 * dt; s.x += Math.cos(s.a) * m; s.y += Math.sin(s.a) * m; s.left -= m;
      S.foes.forEach(function (f) { if (s.hit.length < s.n && !f.dead && f.d > .3 && s.hit.indexOf(f) < 0 && Math.hypot(f.x - s.x, f.y - s.y) < .32 + f.f.z * .3) { s.hit.push(f); hit(f, s.dmg * (s.big && f.f.boss ? 2 : 1), 'bow'); ev('hit', f.x, f.y); } });
      return s.left > 0 && s.hit.length < s.n;
    });
    S.fires = S.fires.filter(function (z) { near(z.x, z.y, z.g).forEach(function (f) { if (!f.f.fly) { f.hp -= 15 * dt; if (f.hp <= 0) pop(f); } }); return (z.t -= dt) > 0; });
    S.foes = S.foes.filter(function (f) { return !f.dead; });
    if (S.on && !S.queue.length && !S.foes.length) { S.on = false; S.wave++; S.shots = []; S.fires = []; }
    if (S.hearts <= 0) S.on = false;
  };
  /* a sensible builder, for the test robot and the tuning script: one action, or null when it is time to start */
  S.plan = function (rnd) {
    var up = [], i, w = S.next().map(function (q) { return FO[q.k]; }).concat(S.wave + 1 < len ? waveOf(level, len, S.wave + 1).map(function (q) { return FO[q.k]; }) : []), n = {}, k = null; TK.forEach(function (t) { n[t] = 0; }); S.towers.forEach(function (t) { n[t.k]++; });
    if (n.arch < 2) k = 'arch'; else if (w.some(function (f) { return f.arm; }) && n.cat + n.bow * 2 < 2) k = n.cat ? 'bow' : 'cat'; else if (!n.cat) k = 'cat'; else if (!n.frost) k = 'frost';
    else if (S.towers.length < 3 + S.wave * .8) k = ['bow', 'storm', 'arch', 'cat', 'drum', 'bow', 'storm', 'frost'][S.towers.length % 8];
    if (k) {
      if (S.coins < TW[k].cost) return null; var L = []; for (var c = 0; c < lay.C; c++) for (var r = 0; r < lay.R; r++) if (S.can(c, r)) L.push({c: c, r: r, v: k === 'drum' ? S.towers.filter(function (t) { return t.k !== 'drum' && Math.hypot(t.c - c, t.r - r) < 1.7; }).length * 9 : lay.cover(c, r, S.range(k, 0, c, r))});
      L.sort(function (a, b) { return b.v - a.v; }); i = L[Math.floor(rnd() * Math.min(6, L.length))]; return i ? {k: k, c: i.c, r: i.r} : null;
    }
    S.towers.forEach(function (t) { if (t.lv < 3 && (t.lv < 2 || t.no !== S.wave) && S.coins >= upCost(t.k, t.lv)) up.push(t); }); up.sort(function (a, b) { return a.lv - b.lv; }); return up.length ? {up: up[0]} : null;
  };
  return S;
}

/* ── 2. pictures: SVG strings, used on the buttons and drawn once into small canvases for the moving field ─────── */
var O = 'stroke="' + INK + '" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"';
function pa(d, f, x) { return '<path d="' + d + '" fill="' + (f || 'none') + '"' + (x || '') + '/>'; }
function ci(x, y, r, f, x2) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"' + (x2 || '') + '/>'; }
function svgOf(vb, w, h, s) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb + '" width="' + w + '" height="' + h + '" aria-hidden="true">' + s + '</svg>'; }
var STAR = 'M0-9l2.7 5.6 6.1.7-4.5 4.2 1.2 6L0 3.6l-5.5 2.9 1.2-6-4.5-4.2 6.1-.7z';
/* a tower stands in 80 × 96; its foot is at (40, 80). HEAD turns to the target round the point PIV. */
var PIV = {arch: [40, 20], cat: [40, 46], bow: [40, 44]};
var HEAD = {
  arch: pa('M24 3q22 27 0 54', 0, ' stroke-width="7"') + pa('M24 3q22 27 0 54', 0, ' stroke="#F6AC80" stroke-width="2.6"') + pa('M24 3L14 30l10 27M8 30h42', 0) + pa('M44 23l13 7-13 7z', '#fff'),
  cat: pa('M2 24h36v12H2z', '#D9B992') + ci(43, 30, 15, '#F6AC80') + ci(43, 30, 9, '#8A9299'),
  bow: pa('M34 0q20 30 0 60l-7-3q12-27 0-54z', '#F6AC80') + pa('M30 3L10 30l20 27', 0, ' stroke-width="2.4"') + pa('M2 23h38v14H2z', '#D9B992') + pa('M10 30h40', 0) + pa('M46 22l13 8-13 8z', '#C6D0D9')
};
function bodyOf(k, lv) {
  var w = L.tones[TW[k].tone].wash, trim = lv ? '#FBD34D' : '#FFF6D2', s = '<ellipse cx="40" cy="82" rx="33" ry="10" fill="' + INK + '" opacity=".22"/><g ' + O + '>', fl = lv > 1 ? pa('M8 50V20', 0) + pa('M8 20q9-6 17 1-8 6-17 7z', w) : '';
  if (k === 'arch') s += fl + pa('M19 78V40h42v38q-21 9-42 0z', '#E9D3AE') + pa('M24 56h9M47 66h9M44 50h8', 0, ' stroke-width="2.2"') + pa('M34 82V69q6-8 12 0v13z', '#8A5A3A') + pa('M12 44V24h11v6h11v-6h12v6h11v-6h11v20q-28 9-56 0z', w) + pa('M16 45q24 8 48 0', 0, ' stroke="' + trim + '" stroke-width="3"');
  if (k === 'cat') s += fl + pa('M12 74l8-34h40l8 34z', w) + pa('M16 60h48', 0, ' stroke="' + trim + '" stroke-width="4"') + ci(20, 76, 9, '#D9B992') + ci(60, 76, 9, '#D9B992') + ci(20, 76, 2, INK) + ci(60, 76, 2, INK) + ci(40, 46, 7, '#FFF6D2');
  if (k === 'frost') s += fl + pa('M20 74L10 46l12-8 10 34zM60 74l10-28-12-8-10 34z', '#CDE9F7') + pa('M40 2l15 26-7 48H32l-7-48z', '#E4F6FD') + pa('M40 2v70M25 28l15 6 15-6', 0, ' stroke-width="2.2"') + pa('M10 70q30-9 60 0v9q-30 11-60 0z', w) + pa('M14 75q26 7 52 0', 0, ' stroke="' + trim + '" stroke-width="3"');
  if (k === 'storm') s += fl + pa('M20 80l8-40h24l8 40q-20 8-40 0z', '#CDB6F1') + pa('M22 66q18 7 36 0', 0, ' stroke="' + trim + '" stroke-width="4"') + pa('M26 46h28M29 38h22', 0, ' stroke="#A4460A" stroke-width="7"') + ci(40, 19, 17, w) + pa('M43 7L32 21h8l-4 11 13-15h-8z', '#fff', ' stroke-width="2.4"');
  if (k === 'bow') s += fl + pa('M12 74V50q28-11 56 0v24q-28 12-56 0z', '#C6D0D9') + pa('M12 50q28 11 56 0-28-11-56 0z', w) + pa('M12 64q28 11 56 0', 0, ' stroke="' + trim + '" stroke-width="4"') + pa('M26 66v8M54 66v8M40 69v8', 0, ' stroke-width="2.4"');
  if (k === 'drum') s += pa('M64 60V10', 0) + pa('M64 10q-12-6-24 2 10 6 24 9z', '#FBE27D') + pa('M12 44v28q28 15 56 0V44z', w) + pa('M12 48l9 28 9-24 10 28 10-28 9 24 9-28', 0, ' stroke="' + trim + '" stroke-width="3"') + '<ellipse cx="40" cy="44" rx="28" ry="11" fill="#FFF9E9"/>' + pa('M22 30l14 12M56 28L44 42', 0) + ci(21, 29, 4, '#F6AC80') + ci(57, 27, 4, '#F6AC80');
  if (lv > 2) s += '<g transform="translate(40 66) scale(1.25)">' + pa(STAR, '#FBD34D', ' stroke-width="2.2"') + '</g>';
  return s + '</g>';
}
function towerPic(k, lv, z) { var p = PIV[k]; return svgOf('0 -8 80 104', z * .8, z, bodyOf(k, lv || 0) + (p ? '<g ' + O + ' transform="translate(' + p[0] + ' ' + p[1] + ') rotate(-32) scale(.9) translate(-24 -30)">' + HEAD[k] + '</g>' : '')); }
function foePic(k, mood) {
  var f = FO[k], l = f.look, x = '<g ' + O + '>';
  if (f.arm) x += pa('M20 46q0-42 40-42t40 42z', k === 'D' ? '#8A93C9' : '#B9C4CD') + pa('M60 4v40M20 46h80', 0) + ci(34, 34, 2, INK) + ci(86, 34, 2, INK);
  if (k === 'D') x += pa('M38 12L35-8l13 9 12-13 12 13 13-9-3 20z', '#FBD34D');
  if (f.heal) x += pa('M54 78h12v8h8v11h-8v8H54v-8h-8V86h8z', '#fff');
  return svgOf('-10 -14 140 134', 140, 134, L.creature('cg' + k, {tone: l[0], body: l[1], top: f.arm ? 'none' : l[2], eyes: l[3], mood: mood || (f.boss ? 'cross' : 'happy'), pattern: f.arm ? 'belly' : 'spots', eyesY: f.arm ? 62 : 0}).replace(/^<svg[^>]*>|<\/svg>$/g, '') + x + '</g>');
}
var CAKE = pa('M-30 4h60q-4 8-30 8t-30-8z', '#fff') + pa('M-23 4v-22h46V4z', '#F5B8D3') + pa('M-23-16q5 9 11.5 0 5.5 8 11.5 0 6 8 11.5 0 5.5 9 11.5 0v-5q-23-9-46 0z', '#fff') + pa('M0-22v-11', 0) + pa('M0-34q-5-6 0-11 5 5 0 11z', '#FBD34D', ' stroke-width="2.4"');
var CASTLE = '<g ' + O + '>' + pa('M46 60h68v100H46z', '#FFF1CF') + pa('M40 64V46h15v8h14v-8h22v8h14v-8h15v18z', '#FBE27D') + '<g transform="translate(80 36) scale(.95)">' + CAKE + '</g>' + [0, 92].map(function (x) { return '<g transform="translate(' + x + ' 0)">' + pa('M16 80h36v84H16z', '#F5B8D3') + pa('M34 38V16', 0) + pa('M34 16q10-5 20 2-10 5-20 6z', '#F6AC80') + pa('M9 82q12-20 25-46 13 26 25 46-25 9-50 0z', '#B48FE8') + pa('M28 118v-12q6-8 12 0v12z', '#1F2A2E') + pa('M22 134h8M38 146h8', 0, ' stroke-width="2.2"') + '</g>'; }).join('') + pa('M58 168v-36q22-28 44 0v36z', '#8A5A3A') + pa('M69 122v44M80 118v48M91 122v44', 0, ' stroke-width="2.4"') + '</g>';
/* scenery: [ground, patches, path edge, path, specks, far props, near props] */
var LOOK = {
  meadow: ['#A5DB8B', '#93CF7B', '#D9B36C', '#F6DFA8', '#E3C07D', ['tree', 'tree', 'bush'], ['tree', 'bush', 'shroom']],
  desert: ['#F8D27F', '#F1C263', '#C98F4E', '#FDF0CB', '#E6C68C', ['rock', 'palm', 'cactus'], ['cactus', 'rock', 'palm']],
  ice: ['#DDF1F9', '#C6E4F2', '#7C8FCB', '#B9C6EC', '#E7EDFB', ['pine', 'pine', 'gem'], ['pine', 'gem', 'snowman']]
};
var PROP = {
  meadow: pa('M-54 0q-4-26 34-28 26-10 50 4 32 6 26 28-12 26-54 24-50 2-56-28z', '#8CCBEE') + pa('M-30-4q10-6 20 0M6 12q10-6 20 0', 0, ' stroke="#fff" stroke-width="3"') + pa('M22-10q-12-8-20 0 6 9 20 6l-8-5z', '#6FBF6B', ' stroke-width="2.6"') + pa('M-24 14q-8-12 4-14-2-10 8-10 9 0 8 9 6 4 14 0 0 15-16 17-12 1-18-2z', '#FFF6D2') + pa('M-14-6l-9 2 8 3z', '#F6AC80', ' stroke-width="2.4"') + ci(-9, -5, 1, INK),
  desert: pa('M-58 26L-4-44 58 26z', '#F2B65A') + pa('M-4-44l18 70h44z', '#DB9440') + pa('M-46 10h56M-32-8h36M-18-26h18', 0, ' stroke-width="2.2"') + pa('M-22 26V12h12v14z', '#5A3E2B'),
  ice: pa('M-46 26q-4-62 40-62t42 62z', '#fff') + pa('M-42 4h72M-30-18h50M-12 4v-22M10-18v-16M-26 26V4M20 4v-20', 0, ' stroke="#A9C6E6" stroke-width="2.6"') + pa('M-46 26q-4-62 40-62t42 62z') + pa('M16 26q-2-32 20-32t22 32z', '#EAF6FC') + pa('M26 26q0-20 11-20t12 20z', '#3B4A6B'),
  tree: pa('M-5 8V-10H5V8z', '#B07A4A') + pa('M-22-8q-10-14 4-23 2-17 19-15 17-1 18 15 13 9 3 23-22 9-44 0z', '#6FBF6B') + pa('M-10-22q3-6 9-7M4-14q5 0 8-4', 0, ' stroke-width="2.4"'),
  bush: pa('M-24 8q-6-16 9-18 5-14 18-7 16-3 16 11 11 5 5 14z', '#7CC96F') + ci(-8, -1, 3.5, '#F5719F') + ci(9, -4, 3.5, '#F5719F') + ci(2, 3, 3, '#FBE27D'),
  shroom: pa('M-7 8q2-10 0-16H8q-2 8 0 16z', '#FFF6D2') + pa('M-20-6q2-20 20-20T21-6q-20 7-41 0z', '#F08A7C') + ci(-7, -14, 3, '#fff') + ci(8, -13, 3.6, '#fff'),
  cactus: pa('M-7 10v-20h-6q-8 0-8-9v-8h8v6h6v-16q7-8 14 0v24h6v-7h8v8q0 9-8 9H7v13z', '#6DB585') + pa('M0-32v34', 0, ' stroke-width="2" stroke-dasharray="3 6"') + ci(0, -42, 4.5, '#F5719F'),
  rock: pa('M-24 10l4-20 14-12 18 4 12 28z', '#E0996B') + pa('M-6-22l3 16-9 16M-3-6l15 4', 0, ' stroke-width="2.4"'),
  palm: pa('M-4 10q4-18 0-36h7q4 18 2 36z', '#C98F4E') + pa('M0-26q-20-14-28 4 14-6 28-4-6 10-16 12 16 4 18-12 8 12 20 8-12-4-18-12 14-4 26 2-6-18-28-6 6-10 18-8-14-10-20 16z', '#6FBF6B'),
  pine: pa('M-4 10V0h8v10z', '#8A5A3A') + pa('M-22 2l12-16h-8L0-44l18 30h-8L22 2z', '#5FA9A0') + pa('M-9-29L0-44l9 15q-5 5-9 0-4 5-9 0zM-22 2l7-9q6 7 14 1 9 6 16-1l7 9z', '#fff'),
  gem: pa('M-18 8l-4-16 9-10 9 14zM18 8l5-14-8-9-9 12z', '#A6CBEE') + pa('M-9 10l-4-26L0-34l13 18-4 26z', '#CDEBFA') + pa('M0-34v42M-13-16l13 5 13-5', 0, ' stroke-width="2.2"'),
  snowman: ci(0, 0, 15, '#fff') + ci(0, -20, 11, '#fff') + pa('M-10-28h20M-6-28v-9H6v9', '#B48FE8') + ci(-4, -21, .8, INK) + ci(4, -21, .8, INK) + pa('M0-18l9 2-9 2z', '#F6AC80', ' stroke-width="2"') + pa('M-10-11q10 5 20 0', 0, ' stroke="#D9534A" stroke-width="5"')
};
function sceneOf(lay, T, W, H) {
  var c = LOOK[lay.m.id], r = L.rng('scene' + lay.m.id), s = '', i, k, z = T / 60, mw = lay.C * T, id = lay.m.id, X, Y, far = [];
  function put(kind, x, y, q) { return '<g transform="translate(' + x.toFixed(0) + ' ' + y.toFixed(0) + ') scale(' + (z * q).toFixed(2) + ')">' + PROP[kind] + '</g>'; }
  s += '<rect x="-700" y="-400" width="' + (W + 1400) + '" height="' + (H + 1000) + '" fill="' + c[0] + '"/>';
  for (i = 0; i < 44; i++) s += '<ellipse cx="' + r.int(-600, W + 600) + '" cy="' + r.int(-60, H + 200) + '" rx="' + r.int(40, 130) + '" ry="' + r.int(16, 44) + '" fill="' + c[1] + '"/>';
  for (i = 0; i < 210; i++) { X = r.int(-160, W + 160); Y = r.int(0, H + 60); s += id === 'ice' ? pa('M' + X + ' ' + Y + 'q8-6 16 0', 0, ' stroke="#fff" stroke-width="3" stroke-linecap="round"') : id === 'desert' ? pa('M' + X + ' ' + Y + 'q7-5 14 0t14 0', 0, ' stroke="#E2AE55" stroke-width="2.4" stroke-linecap="round"') : i % 3 ? pa('M' + X + ' ' + Y + 'l-3-8M' + X + ' ' + Y + 'l1-11M' + X + ' ' + Y + 'l6-8', 0, ' stroke="#5FA85A" stroke-width="2.4" stroke-linecap="round"') : ci(X, Y, 4.5, r.pick(['#fff', '#F5B8D3', '#FBE27D']), ' stroke="' + INK + '" stroke-width="1.6"'); }
  lay.hi.forEach(function (h) { X = h.c * T; Y = h.r * T; s += '<g ' + O + '><path d="M' + (X + 2) + ' ' + (Y + T * .72) + 'v' + T * .2 + 'q' + T * .47 + ' ' + T * .22 + ' ' + (T - 4) + ' 0v' + -T * .2 + 'z" fill="' + c[2] + '"/><ellipse cx="' + (X + T / 2) + '" cy="' + (Y + T * .6) + '" rx="' + (T * .48) + '" ry="' + T * .34 + '" fill="' + (id === 'ice' ? '#fff' : id === 'desert' ? '#FBE3A6' : '#C6EDAF') + '"/></g><path d="M' + (X + T * .36) + ' ' + (Y + T * .66) + 'l' + T * .14 + ' ' + -T * .14 + ' ' + T * .14 + ' ' + T * .14 + '" fill="none" stroke="' + INK + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity=".45"/>'; });
  var d = lay.way.filter(function (p, i) { return i % 3 === 0; }).map(function (p, i) { return (i ? 'L' : 'M') + (p[0] * T).toFixed(1) + ' ' + (p[1] * T).toFixed(1); }).join('');
  d = d.replace('M', lay.start[1] ? 'M' + T * .15 + ' ' + (lay.start[1] + .5) * T + 'L' : 'M' + (lay.start[0] + .5) * T + ' ' + -T * .2 + 'L');
  [[.96, INK], [.86, c[2]], [.74, c[3]]].forEach(function (q) { s += '<path d="' + d + '" fill="none" stroke="' + q[1] + '" stroke-width="' + q[0] * T + '" stroke-linejoin="round" stroke-linecap="' + (q[0] > .8 ? 'round' : 'butt') + '"/>'; });
  lay.slide.forEach(function (q) { var P = lay.way.slice(Math.round(q[0] / STEP), Math.round(q[1] / STEP)).filter(function (p, i) { return i % 4 === 0; }).map(function (p) { return (p[0] * T).toFixed(1) + ' ' + (p[1] * T).toFixed(1); }).join('L'); s += pa('M' + P, 0, ' stroke="#7FD0EE" stroke-width="' + T * .74 + '" stroke-linejoin="round"') + pa('M' + P, 0, ' stroke="#D9F5FF" stroke-width="' + T * .1 + '" stroke-dasharray="' + T * .3 + ' ' + T * .5 + '" stroke-linecap="round"'); });
  lay.way.forEach(function (p, i) { if (i % 9 === 0 && !lay.slide.some(function (q) { return i * STEP > q[0] && i * STEP < q[1]; })) s += ci((p[0] * T + r.int(-16, 16) * z).toFixed(1), (p[1] * T + r.int(-16, 16) * z).toFixed(1), r.int(2, 4) * z, c[4]); });
  lay.props.forEach(function (p, i) { far.push([(p.c + .4 + r() * .2) * T, (p.r + .55 + r() * .2) * T, r.pick(c[6]), .8 + r() * .25]); });
  if (lay.big) far.push([(lay.big.c + 1) * T, (lay.big.r + 1.4) * T, id, 1]);
  for (i = 0; i < 90; i++) { X = r.int(-620, W + 620); Y = r.int(0, H + 160); if (X < -T * .6 || X > mw + T * .6 || Y > lay.R * T + T * .8) far.push([X, Y, r.pick(c[5]), 1.05 + r() * .4]); }
  far.sort(function (a, b) { return a[1] - b[1]; }); s += '<g ' + O + '>' + far.map(function (f) { return put(f[2], f[0], f[1], f[3]); }).join('') + '</g>';
  X = (lay.start[0] + .5) * T; Y = (lay.start[1] + .5) * T; if (lay.start[1]) X -= T * .34;
  s += '<g transform="translate(' + X + ' ' + Y + ') scale(' + z * 1.05 + ')" ' + O + '>' + pa('M-40 27q-6-52 20-64 22-14 44 2 24 14 18 62-9 5-15 0-2-34-24-34T-22 27q-9 5-18 0z', id === 'ice' ? '#A9B6E6' : id === 'desert' ? '#E0996B' : '#B9A58C') + pa('M-22 27q3-34 25-34t24 34z', '#3B2F52', ' opacity=".55"') + pa('M-26-18l9 6M12-28l8 8', 0, ' stroke-width="2.4"') + '</g>';
  return s;
}
function castleOf(lay, T) { return '<g transform="translate(' + (lay.end[0] + .5) * T + ' ' + T * 3.02 + ') scale(' + T / 60 * .98 + ')"><ellipse cx="0" cy="-2" rx="86" ry="14" fill="' + INK + '" opacity=".2"/><g transform="translate(-80 -168)">' + CASTLE + '</g></g>'; }

/* ── 3. the game on the screen ──────────────────────────────────────────────────────────────────── */
var COIN = '<svg class="cg-i" viewBox="0 0 24 24" aria-label="coins"><circle cx="12" cy="12" r="9.5" fill="#FBD34D" stroke="' + INK + '" stroke-width="2.4"/><path d="M12 7v10M9 9.5h4.5a2 2 0 0 1 0 4H9" fill="none" stroke="' + INK + '" stroke-width="0"/><circle cx="12" cy="12" r="5" fill="none" stroke="' + INK + '" stroke-width="1.6"/></svg>',
  HEART = '<svg class="cg-i" viewBox="0 0 24 24" aria-label="hearts"><path d="M12 20.5C3 14 2 10 2.5 7.5 3.5 3 9 2.5 12 7c3-4.5 8.5-4 9.5.5.5 2.5-.5 6.5-9.5 13z" fill="#F0719F" stroke="' + INK + '" stroke-width="2.2" stroke-linejoin="round"/></svg>';
var WIZ = svgOf('-6 -44 132 160', 44, 52, L.creature('wiz', {tone: 'purple', body: 'blob', top: 'none', eyes: 2, pattern: 'belly'}).replace(/^<svg[^>]*>|<\/svg>$/g, '') + '<g ' + O + '>' + pa('M14 34q46-18 92 0-10-10-24-13L66-40 38 21q-14 3-24 13z', '#8E6BD6') + '<g transform="translate(62 4)">' + pa(STAR, '#FBD34D', ' stroke-width="2"') + '</g></g>');

function start(g) {
  var W = g.W, H = g.H, wide = g.wide, T = wide ? 60 : W / 9, k60 = T / 60, PAD = 60, len = 12, lay, S, phase = 'setup', pick = null, sel = null, hov = null, cur = null, drag = 0, speed = 1, fx = [], clock = 0, hush = {}, wiz = 1, cv, ctx, castle, spr = {}, board, shop, info, nextBox, seenNext = '', drawn = false, go, spd, rb = L.rng('bot');
  g.el.classList.toggle('cg-p', !wide);
  function sprite(key, svg, w, h) { var o = spr[key]; if (o) return o; o = spr[key] = {w: w, h: h}; var im = new Image(); im.onload = function () { var c = document.createElement('canvas'), q = 2.2 * Math.max(.8, k60); c.width = w * q; c.height = h * q; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); o.c = c; }; im.src = 'data:image/svg+xml,' + encodeURIComponent(svg); return o; }
  function tSpr(k, lv) { return sprite(k + lv, svgOf('0 -8 80 104', 160, 208, bodyOf(k, lv)), 80, 104); }
  function hSpr(k) { return sprite('h' + k, svgOf('-4 -4 68 68', 136, 136, '<g ' + O + '>' + HEAD[k] + '</g>'), 68, 68); }
  function fSpr(k, m) { return sprite('f' + k + (m || ''), foePic(k, m).replace('width="140" height="134"', 'width="280" height="268"'), 140, 134); }

  /* choose a map */
  var back = g.svg('<path d="M-700 ' + (H - 130) + 'q500-90 1000-20t1700-10v900H-700z" fill="#A5DB8B" ' + O + '/><path d="M-700 ' + (H - 60) + 'q700-50 1300 0t1300 0v900H-700z" fill="#86C974"/><g transform="translate(' + (wide ? 60 : 8) + ' ' + (H - (wide ? 160 : 150)) + ') scale(' + (wide ? .84 : .76) + ')">' + CASTLE + '</g>' + ['b', 'h', 's', 'f', 'e', 'r'].slice(0, wide ? 6 : 3).map(function (k, i) { return '<svg x="' + (wide ? 330 + i * 138 : 150 + i * 88) + '" y="' + (H - (wide ? 132 : 108) - i % 2 * 12) + '" width="' + (wide ? 118 : 86) + '" height="' + (wide ? 112 : 82) + '" viewBox="-10 -14 140 134">' + foePic(k).replace(/^<svg[^>]*>|<\/svg>$/g, '') + '</svg>'; }).join('')),
    pre = g.div('cg-set', '<div class="cg-len">' + [[8, '8 waves', 'about 8 minutes'], [12, '12 waves', 'about 12 minutes']].map(function (x) { return '<button type="button" class="llg-key" data-len="' + x[0] + '" aria-pressed="' + (x[0] === 12) + '">' + x[1] + '<small>' + x[2] + '</small></button>'; }).join('') + '</div><div class="cg-maps">' + MAPS.map(function (m, i) { var l = layout(i, wide), t = wide ? 60 : W / 9; return '<button type="button" data-m="' + i + '"><svg viewBox="0 0 ' + l.C * t + ' ' + 10 * t + '" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + sceneOf(l, t, l.C * t, 10 * t) + castleOf(l, t) + '</svg><b>' + m.name + '</b><small>' + m.tip + '</small></button>'; }).join('') + '</div>', 0, 0, W, H);
  g.say('Choose a map to guard.');
  g.on(pre, 'click', function (e) { var b = e.target.closest('button'); if (!b) return; if (b.dataset.len) { len = +b.dataset.len; pre.querySelectorAll('[data-len]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); g.sfx('pop'); } else begin(+b.dataset.m); });

  function begin(m) {
    if (phase !== 'setup') return; pre.remove(); back.remove(); lay = layout(m, wide); S = Sim(lay, g.level, len);
    g.svg(sceneOf(lay, T, W, H)); castle = g.svg(castleOf(lay, T), 'cg-castle');
    cv = L.h('canvas', 'cg-cv'); cv.setAttribute('aria-label', 'The map. Arrow keys move, Enter builds.'); ctx = cv.getContext('2d'); g.el.appendChild(cv); var cw = lay.C * T + 2 * PAD, ch = lay.R * T + 2 * PAD; cv.style.cssText = 'left:' + -PAD + 'px;top:' + -PAD + 'px;width:' + cw + 'px;height:' + ch + 'px';
    function fit(k) { var d = Math.min(2, (k || 1) * (window.devicePixelRatio || 1)); cv.width = Math.round(cw * d); cv.height = Math.round(ch * d); ctx.setTransform(d, 0, 0, d, PAD * d, PAD * d); ctx.lineJoin = ctx.lineCap = 'round'; drawn = false; if (g.paused) draw(); } fit(g.scale); g.onSize(fit);
    board = g.div('cg-board', '<div class="cg-next"></div><div class="cg-shop">' + TK.map(function (k, i) { var K = TW[k]; return '<button type="button" data-k="' + k + '" style="--c:' + L.tones[K.tone].wash + '" aria-label="' + K.n + ', ' + K.cost + ' coins. ' + K.role + '">' + towerPic(k, 0, wide ? 72 : 48) + (wide ? '<b>' + K.n + '</b>' : '') + '<span>' + COIN + K.cost + '</span></button>'; }).join('') + '</div><div class="cg-info"></div><div class="cg-go"><button type="button" class="llg-key cg-spd" data-a="speed" aria-label="Speed">×1</button><button type="button" class="llg-key llg-key--main" data-a="go">Start wave 1</button></div>', wide ? 908 : 0, wide ? 7 : 469, wide ? 286 : W, wide ? 586 : 171);
    shop = board.querySelector('.cg-shop'); info = board.querySelector('.cg-info'); nextBox = board.querySelector('.cg-next'); go = board.querySelector('[data-a=go]'); spd = board.querySelector('.cg-spd');
    TK.forEach(function (k) { for (var i = 0; i < 4; i++) tSpr(k, i); if (HEAD[k]) hSpr(k); }); Object.keys(FO).forEach(function (k) { fSpr(k); fSpr(k, 'wow'); });
    shop.querySelectorAll('button').forEach(function (b) {
      var k = b.dataset.k; g.on(b, 'click', function () { if (drag) { drag = 0; return; } choose(pick === k ? null : k); });
      g.drag(b, {start: function () { drag = 0; }, move: function (p, p0, e) { if (Math.hypot(p.x - p0.x, p.y - p0.y) < 14 && !drag) return; if (pick !== k) choose(k); drag = 1; hov = tileAt(p, e.pointerType === 'touch' ? T : 0); }, end: function () { if (!drag) return; if (hov) tap(hov.c, hov.r); hov = null; g.wait(60).then(function () { drag = 0; }); }});
    });
    g.on(board, 'click', function (e) { var b = e.target.closest('[data-a]'); if (!b || b.disabled) return; act(b.dataset.a); });
    g.on(cv, 'pointermove', function (e) { if (e.pointerType !== 'touch') hov = tileAt(g.pt(e), 0); }); g.on(cv, 'pointerleave', function () { hov = null; });
    g.on(cv, 'click', function (e) { var p = tileAt(g.pt(e), 0); cur = null; if (p) tap(p.c, p.r); });
    phase = 'build'; refresh(); tell(); g.loop(frame);
  }
  function tileAt(p, up) { var c = Math.floor(p.x / T), r = Math.floor((p.y - up) / T); return c >= 0 && r >= 0 && c < lay.C && r < lay.R ? {c: c, r: r} : null; }
  function choose(k) { pick = k; sel = null; g.sfx('pop'); refresh(); if (k) g.say(TW[k].n + ': ' + TW[k].role.charAt(0).toLowerCase() + TW[k].role.slice(1)); else tell(); }

  /* a tap on a tile: build, or open the tower that stands there */
  function tap(c, r) {
    if (g.paused || phase !== 'build' && phase !== 'wave') return; var t = S.tower(c, r), x = (c + .5) * T, y = (r + .5) * T;
    if (t && clock - t.at < .4) return; // the second half of a double click
    if (t) { sel = sel === t ? null : t; pick = null; g.sfx('pop'); refresh(); if (!sel) tell(); return; }
    if (!pick) { if (sel) { sel = null; refresh(); } if (S.can(c, r)) g.say('Choose a tower first. Then tap the ' + ground() + '.'); return; }
    if (!S.can(c, r)) { g.sfx('no'); g.say(lay.tile[c + ',' + r] === 'path' ? 'Monsters walk here. Build beside the path.' : 'Something is there already. Choose a free place.'); return; }
    if (S.coins < TW[pick].cost) { g.sfx('no'); g.say('That costs ' + TW[pick].cost + ' coins. Right answers earn coins.'); return; }
    S.build(pick, c, r).at = clock; g.sfx('bump'); puff(x / T, y / T + .3, '#fff', 8, 1.6); pick = null; refresh(); tell();
  }
  function ground() { return ['grass', 'sand', 'snow'][lay.i]; }
  function act(a) {
    if (g.paused) return; var t = sel;
    if (a === 'go') launch(); else if (a === 'speed') { speed = 3 - speed; g.sfx('tick'); refresh(); }
    else if (a === 'close') { sel = null; refresh(); tell(); } else if (a === 'aim' && t) { t.aim = t.aim === 'first' ? 'strong' : 'first'; g.sfx('tick'); refresh(); }
    else if (a === 'sell' && t) { S.sell(t); sel = null; g.sfx('coin'); puff(t.x, t.y, '#FBD34D', 8, 2); refresh(); tell(); }
    else if (a === 'up' && t && phase !== 'ask') { if (t.lv === 2) power(t); else if (S.up(t)) better(t); }
  }
  function better(t) { g.sfx('up'); puff(t.x, t.y - .3, '#FBD34D', 10, 2.4, 1); refresh(); }
  function power(t) { // the last upgrade is earned with a question from the next level
    if (phase !== 'build' || t.no === S.wave || S.coins < upCost(t.k, 2)) return; phase = 'ask'; var n = TW[t.k].ups[2][0];
    g.say(g.level === 'gold' ? 'Challenge question. Take your time.' : 'Challenge question: a step harder.');
    ask(g.deck.next({l: Math.min(3, {bronze: 1, silver: 2, gold: 3}[g.level] + 1)}), 'Challenge for ' + n).then(function (r) { phase = 'build'; if (r.ok) { S.up(t); better(t); g.say(n + '! ' + TW[t.k].ups[2][1] + '.'); } else { t.no = S.wave; refresh(); g.say('You can try for ' + n + ' again after the next wave.'); } });
  }

  function tell() {
    if (phase === 'wave') return g.say(['Watch your towers work.', 'You can build during a wave too.'][S.wave] || star().say); if (phase !== 'build') return;
    if (!S.towers.length) return g.say('Tap Archers. Then tap the ' + ground() + ' beside the path.');
    if (!S.wave && S.coins >= 60) return g.say('Build more, or start the wave.');
    g.say('Next: ' + star().say);
  }
  function star() { var q = S.next(), old = '', i; for (i = 0; i < S.wave; i++) old += waveOf(g.level, len, i).map(function (x) { return x.k; }).join(''); q = q.map(function (x) { return x.k; }); return FO[q.filter(function (k) { return FO[k].boss; })[0] || q.filter(function (k) { return old.indexOf(k) < 0; })[0] || q[q.length - 1]] || FO.b; }
  function pills() {
    g.hud('<span class="llg-pill">' + HEART + S.hearts + '</span><span class="llg-pill cg-coins">' + COIN + S.coins + '</span><span class="llg-pill">Wave ' + Math.min(S.wave + 1, len) + ' of ' + len + '</span>');
  }
  function refresh() {
    pills(); drawn = false; var n = {}, now; S.next().forEach(function (q) { n[q.k] = (n[q.k] || 0) + q.n; });
    now = '<b>' + (phase === 'wave' ? 'This wave' : 'Next wave') + '</b><div>' + Object.keys(n).map(function (k) { return '<span title="' + FO[k].n + '">' + foePic(k) + (n[k] > 1 ? '×' + n[k] : FO[k].boss ? 'Boss' : '×1') + '</span>'; }).join('') + '</div>'; if (phase + S.wave !== seenNext) { seenNext = phase + S.wave; nextBox.innerHTML = now; }
    shop.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', pick === b.dataset.k); b.classList.toggle('poor', S.coins < TW[b.dataset.k].cost); });
    board.classList.toggle('has-sel', !!sel); var K = sel ? TW[sel.k] : pick ? TW[pick] : null;
    if (sel) {
      var lv = sel.lv, u = K.ups[lv], c = lv < 3 ? upCost(sel.k, lv) : 0, p = lv === 2, no = lv > 2 || S.coins < c || p && (phase !== 'build' || sel.no === S.wave);
      info.innerHTML = '<div class="cg-h">' + (wide ? towerPic(sel.k, lv, 92) : '') + '<p><b>' + K.n + '</b><i>' + [1, 2, 3].map(function (i) { return '<svg viewBox="-10 -10 20 20"><path d="' + STAR + '" fill="' + (i <= lv ? '#FBD34D' : '#fff') + '" stroke="' + INK + '" stroke-width="1.8"/></svg>'; }).join('') + '</i></p><button type="button" class="cg-x" data-a="close" aria-label="Close">×</button></div>' + (wide ? '<p>' + K.role + '</p>' : '') +
        '<button type="button" class="llg-key cg-up" data-a="up"' + (no ? ' disabled' : '') + '>' + (lv > 2 ? '<b>Full power</b><small>' + K.ups[2][1] + '</small>' : '<b>' + (p ? 'Power: ' : '') + u[0] + '</b><small>' + (p && sel.no === S.wave ? 'Try again after this wave' : p && phase === 'wave' ? 'Ask for it between waves' : u[1] + (p && wide ? '. Needs a challenge question.' : '')) + '</small><span>' + COIN + c + '</span>') + '</button>' +
        '<div class="cg-two">' + (sel.k === 'drum' || sel.k === 'frost' ? '' : '<button type="button" class="llg-key" data-a="aim">Aim: ' + (sel.aim === 'first' ? 'first in line' : 'strongest') + '</button>') + '<button type="button" class="llg-key" data-a="sell">Sell ' + COIN + S.back(sel) + '</button></div>';
    } else info.innerHTML = !wide ? '' : K ? '<p><b>' + K.n + '.</b> ' + K.role + '</p><p>Now tap a place beside the path.</p>' : '<p>' + (S.towers.length ? 'Tap a tower to make it stronger or sell it.' : 'Towers on <b>high ground</b> see further.') + '</p>';
    go.disabled = phase !== 'build'; go.textContent = phase === 'wave' ? 'Wave ' + (S.wave + 1) : 'Start wave ' + Math.min(S.wave + 1, len); spd.textContent = '×' + speed; spd.setAttribute('aria-pressed', speed === 2);
  }
  function launch() { if (phase !== 'build' || g.paused) return; pick = null; phase = 'wave'; S.begin(); g.sfx('whoosh'); g.float(lay.C * T / 2, lay.R * T * .45, 'Wave ' + (S.wave + 1)); refresh(); tell(); }

  /* questions, only between waves */
  function ask(q, head) {
    var p = g.ask(q, {head: '<span>' + head + '</span>'}), h = g.el.querySelector('.llg-ask-h'), A = g._ask;
    if (wiz && h) { var b = L.h('button', 'cg-wiz', WIZ + (wide ? 'Ask the wizard' : 'Wizard')); b.type = 'button'; h.appendChild(b); g.on(b, 'click', function () { var i = q.opts.findIndex(function (o) { return !o.ok && o.why; }), was = A.choose; if (!wiz || i < 0 || g._ask !== A) return; wiz = 0; g.sfx('up'); A.choose = function (j) { if (j !== i) was(j); }; var o = h.parentNode.querySelectorAll('.llg-opts button')[i]; o.disabled = true; o.classList.add('cg-out'); b.outerHTML = '<p class="cg-tip">' + WIZ + '<span>Not <b>' + q.opts[i].t + '</b>. ' + q.opts[i].why + '</span></p>'; }); }
    return p;
  }
  function earn(n, why) { S.coins += n; g.sfx('coin'); refresh(); g.float(wide ? why ? 430 : 1060 : why ? 210 : 320, wide ? why ? 130 : 44 : why ? 110 : 30, (why ? why + ' ' : '') + '+' + n + ' coins', '#8A5A00'); }
  async function quiz() {
    phase = 'ask'; sel = pick = null; wiz = 1; refresh(); g.sfx('win'); g.say('Wave ' + S.wave + ' held! Three questions for coins.'); g.float(lay.C * T / 2, lay.R * T * .45, 'Wave ' + S.wave + ' held!'); await g.wait(1350);
    for (var i = 0, first = 0; i < 3; i++) {
      var q = g.deck.next(), r = await ask(q, 'Question ' + (i + 1) + ' of 3 · ' + (q.id[0] === 'r' ? 'this one came back · ' : '') + S.pay + ' coins');
      if (r.ok) { first++; earn(S.pay); } else { r = await ask(g.deck.next({cat: q.c, l: q.l}), 'One more like that · ' + (S.pay >> 1) + ' coins'); if (r.ok) earn(S.pay >> 1); }
    }
    if (first === 3) { await g.wait(1300); S.hearts = Math.min(HEARTS, S.hearts + CURE); earn(BONUS, 'All 3 right! +' + CURE + ' hearts,'); }
    phase = 'build'; refresh(); tell();
  }
  function over() {
    phase = 'over'; refresh(); var won = S.hearts > 0, w = S.wave; if (won) g.burst(lay.end[0] * T, 2 * T, 40);
    g.wait(1200).then(function () { g.end({title: won ? 'The cake is safe!' : w ? 'You held ' + w + (w > 1 ? ' waves' : ' wave') : 'Good try', line: won ? 'You held all ' + len + ' waves with ' + S.hearts + ' of ' + HEARTS + ' hearts left.' : 'The monsters had some cake this time. Look at the questions below, then build again.', stars: won ? g.stars() : Math.min(w > len / 2 ? 2 : 1, g.stars()), pic: svgOf('0 -8 160 190', 160, 190, CASTLE)}); });
  }

  /* time and effects */
  function sound(k, n) { if (clock - (hush[k] || 0) < (n || .12)) return; hush[k] = clock; g.sfx(k); }
  function puff(x, y, c, n, v, st) { if (g.still) n = 2; for (var i = 0; i < n && fx.length < 170; i++) { var a = Math.random() * 6.28, s = v * (.4 + Math.random() * .6); fx.push({k: st || i % 3 === 0 ? 'star' : 'dot', x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - .5, t: 0, l: .4 + Math.random() * .25, c: c, r: 4 + Math.random() * 5}); } }
  function advance(dt) {
    for (var n = Math.ceil(dt / .025), i = 0; i < n && S.on; i++) S.step(dt / n);
    var h = S.hearts, leak = 0; S.ev.splice(0).forEach(function (e) {
      var k = e[0], x = e[1], y = e[2], a = e[3];
      if (k === 'pop') { sound('pop', .08); puff(x, y, L.tones[a.f.look[0]].wash, a.f.boss ? 30 : 9, a.f.boss ? 4 : 2.4); }
      else if (k === 'hit') puff(x, y, '#fff', 1, 1.5); else if (k === 'fire') sound(a.k === 'bow' ? 'bump' : 'tick', .35);
      else if (k === 'clink') fx.push({k: 'star', x: x, y: y - .4, vx: 0, vy: -1.4, t: 0, l: .3, c: '#fff', r: 7}); else if (k === 'burst') fx.push({k: 'ring', x: x, y: y, t: 0, l: .3, g: .7, c: '#fff'});
      else if (k === 'splash') { sound('bump'); fx.push({k: 'ring', x: x, y: y, t: 0, l: .32, g: a, c: '#F6AC80'}); puff(x, y, LOOK[lay.m.id][2], 6, 2.6); }
      else if (k === 'ring') fx.push({k: 'ring', x: x, y: y, t: 0, l: .5, g: a, c: '#8FD8F5'}); else if (k === 'zap') { sound('tick'); fx.push({k: 'zap', p: a, t: 0, l: .2}); }
      else if (k === 'heal') fx.push({k: 'ring', x: x, y: y, t: 0, l: .6, g: 1.7, c: '#8FE0A6'}); else if (k === 'leak') leak += a.f.boss ? 6 : 1;
    });
    if (leak) { sound('down', .2); g.float((lay.end[0] + .5) * T, 2.4 * T, L.MINUS + leak, '#A92B1E'); if (!g.still) { castle.classList.remove('hit'); void castle.getBoundingClientRect(); castle.classList.add('hit'); } pills(); }
    if (!S.on && phase === 'wave') { if (S.hearts <= 0 || S.wave >= len) over(); else quiz(); }
  }
  function frame(dt) { clock += dt; if (phase === 'wave') advance(dt * speed); var v = phase === 'wave' ? dt * speed : dt; fx = fx.filter(function (f) { f.t += v; if (f.vx != null) { f.x += f.vx * v; f.y += f.vy * v; f.vy += 4 * v; } return f.t < f.l; }); if (phase !== 'ask' || fx.length || !drawn) draw(); drawn = !fx.length; } // nothing moves behind a question, so it is drawn once

  /* drawing: tiles to stage units inside each helper */
  function disc(x, y, r, fill, st, lw) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (st) { ctx.strokeStyle = st; ctx.lineWidth = lw || 2.5; ctx.stroke(); } }
  function oval(x, y, a, b, fill, st, rot) { ctx.beginPath(); ctx.ellipse(x, y, a, b, rot || 0, 0, 7); ctx.fillStyle = fill; ctx.fill(); if (st) { ctx.strokeStyle = st; ctx.lineWidth = 3 * k60; ctx.stroke(); } }
  function range(c, r, g_, ok) { ctx.setLineDash([9, 8]); disc((c + .5) * T, (r + .5) * T, g_ * T, ok ? 'rgba(255,255,255,.3)' : 'rgba(217,83,74,.28)', ok ? '#fff' : '#A92B1E', 3); ctx.setLineDash([]); }
  function drawTower(t) {
    var x = (t.c + .5) * T, y = (t.r + .5) * T + .36 * T, q = k60 * (.82 + .03 * t.lv), b = tSpr(t.k, t.lv), kick = t.kick > 0 ? t.kick / .16 : 0, sy = t.k === 'arch' || t.k === 'bow' || t.k === 'cat' ? 1 : t.k === 'drum' ? 1 + (phase === 'wave' && !g.still ? Math.abs(Math.sin(clock * 9)) * .05 : 0) : 1 + kick * .07;
    if (b.c) ctx.drawImage(b.c, x - 40 * q, y - 88 * q * sy, 80 * q, 104 * q * sy);
    var p = PIV[t.k], h; if (p && (h = hSpr(t.k)).c) { ctx.save(); ctx.translate(x + (p[0] - 40) * q, y + (p[1] - 80) * q); ctx.rotate(t.ang); ctx.translate(-kick * 5 * q, 0); ctx.scale(q * .9, q * .9); ctx.drawImage(h.c, -28, -34, 68, 68); ctx.restore(); }
  }
  function drawFoe(f) {
    var F = f.f, z = F.z * T, x = f.x * T, y = f.y * T + z * .3, ph = f.d * 4.4 + f.id * 1.7, grow = Math.min(1, .25 + f.d / .7), s = fSpr(f.k, f.hurt > 0 || f.stun > 0 ? 'wow' : ''), up = 0, sq = 0, w = z * 1.42 * grow, h = w * 134 / 140;
    oval(x, y, z * .36 * grow, z * .12 * grow, 'rgba(31,42,46,.25)'); if (F.fly) { up = T * .42 + (g.still ? 0 : Math.sin(clock * 5 + f.id) * T * .06); var fl = g.still ? .5 : .5 + Math.sin(clock * 22 + f.id) * .5; [-1, 1].forEach(function (d) { oval(x + d * z * .46, y - up - z * .45, z * .32, z * (.1 + .14 * fl), '#FFF9E9', INK, d * (-.7 + fl * .5)); }); }
    else if (!(f.stun > 0) && !g.still) { var j = Math.sin(ph); up = Math.abs(j) * (f.k === 'h' ? .26 : .09) * T; sq = (1 - Math.abs(j)) * .07; }
    if (s.c) { ctx.save(); ctx.translate(x, y - up); ctx.rotate(f.stun > 0 || g.still ? 0 : Math.sin(ph) * .07); ctx.scale(1 + sq, 1 - sq); ctx.drawImage(s.c, -w / 2, -h * .92, w, h); ctx.restore(); }
    if (f.stun > 0) { ctx.fillStyle = 'rgba(165,222,247,.6)'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.rect(x - z * .45, y - up - z * .86, z * .9, z * .92); ctx.fill(); ctx.stroke(); } else if (f.slowT > 0 && f.slow < 1) oval(x, y - up, z * .42, z * .14, 'rgba(143,216,245,.85)', '#fff');
    if (f.bub) disc(x, y - up - z * .4, z * .62, 'rgba(190,230,250,.35)', 'rgba(255,255,255,.95)', 3);
    if (f.hp < f.max) { var bw = (F.boss ? 1.3 : .62) * T, bx = x - bw / 2, by = y - up - z * (F.boss ? 1.2 : 1.12), bh = F.boss ? 9 : 6; ctx.fillStyle = INK; ctx.fillRect(bx - 2, by - 2, bw + 4, bh + 4); ctx.fillStyle = '#fff'; ctx.fillRect(bx, by, bw, bh); ctx.fillStyle = f.hp > f.max * .4 ? '#4FA86A' : '#E0653A'; ctx.fillRect(bx, by, bw * Math.max(0, f.hp / f.max), bh); }
  }
  function starAt(x, y, r, c) { var o = sprite('star' + c, svgOf('-11 -11 22 22', 44, 44, '<path d="' + STAR + '" fill="' + c + '" stroke="' + INK + '" stroke-width="2" stroke-linejoin="round"/>'), 22, 22); if (o.c) ctx.drawImage(o.c, x - r * 1.2, y - r * 1.2, r * 2.4, r * 2.4); }
  function draw() {
    var i, p, x, y, a = cur || hov; ctx.clearRect(-PAD, -PAD, lay.C * T + 2 * PAD, lay.R * T + 2 * PAD);
    if (phase === 'build' && !g.still) for (i = 0; i < 9; i++) { var d = (clock * 1.6 + i * lay.len / 9) % lay.len, j = d / STEP | 0, m = lay.way[Math.min(j + 4, lay.way.length - 1)]; p = lay.way[j]; if (!p || !m) continue; ctx.save(); ctx.globalAlpha = .5; ctx.translate(p[0] * T, p[1] * T); ctx.rotate(Math.atan2(m[1] - p[1], m[0] - p[0])); ctx.beginPath(); ctx.moveTo(-5, -9); ctx.lineTo(5, 0); ctx.lineTo(-5, 9); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke(); ctx.restore(); }
    if (pick) { ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.strokeStyle = 'rgba(31,42,46,.4)'; ctx.lineWidth = 1.5; ctx.beginPath(); for (x = 0; x < lay.C; x++) for (y = 0; y < lay.R; y++) if (S.can(x, y)) ctx.rect(x * T + 5, y * T + 5, T - 10, T - 10); ctx.fill(); ctx.stroke(); }
    S.fires.forEach(function (z) { oval(z.x * T, z.y * T, z.g * T, z.g * T * .7, 'rgba(240,120,50,.35)'); for (i = 0; i < 5; i++) { var q = i * 1.256, h = (9 + 6 * Math.sin(clock * 14 + i)) * k60; x = (z.x + Math.cos(q) * z.g * .55) * T; y = (z.y + Math.sin(q) * z.g * .4) * T; ctx.beginPath(); ctx.moveTo(x - 7, y); ctx.quadraticCurveTo(x - 6, y - h, x, y - h * 1.9); ctx.quadraticCurveTo(x + 6, y - h, x + 7, y); ctx.closePath(); ctx.fillStyle = i % 2 ? '#FBD34D' : '#F08A4B'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke(); } });
    fx.forEach(function (f) { if (f.k !== 'ring') return; var q = f.t / f.l; ctx.globalAlpha = 1 - q; disc(f.x * T, f.y * T, f.g * T * (.3 + .7 * q), f.c + '55', f.c, 5); ctx.globalAlpha = 1; });
    if (sel) range(sel.c, sel.r, sel.rng, 1);
    S.towers.concat(S.foes).sort(function (a, b) { return a.y - b.y; }).forEach(function (o) { if (o.f) drawFoe(o); else drawTower(o); });
    S.shots.forEach(function (s) {
      x = s.x * T; y = s.y * T; if (s.k === 'cat') { var q = s.t / s.T, hi = Math.sin(q * 3.14) * T * 1.1; oval(x, y, 9 * k60, 4 * k60, 'rgba(31,42,46,.3)'); disc(x, y - hi, 10 * k60, s.fire ? '#F08A4B' : '#8A9299', INK, 3); return; }
      var l = (s.k === 'bow' ? 30 : 15) * k60; ctx.save(); ctx.translate(x, y); ctx.rotate(s.a || 0); ctx.beginPath(); ctx.moveTo(-l, 0); ctx.lineTo(l * .5, 0); ctx.strokeStyle = INK; ctx.lineWidth = s.k === 'bow' ? 9 : 5; ctx.stroke(); ctx.strokeStyle = s.big ? '#FBD34D' : s.k === 'bow' ? '#C6D0D9' : '#fff'; ctx.lineWidth = s.k === 'bow' ? 4 : 2; ctx.stroke(); ctx.restore();
    });
    fx.forEach(function (f) {
      var q = 1 - f.t / f.l; if (f.k === 'dot') disc(f.x * T, f.y * T, f.r * q * k60 + 1, f.c, INK, 1.8); else if (f.k === 'star') starAt(f.x * T, f.y * T, (f.r + 3) * (.4 + q * .6) * k60, f.c === '#fff' ? '#fff' : '#FBD34D');
      else if (f.k === 'zap') [[8, INK], [4, '#FFF27A']].forEach(function (c) { ctx.beginPath(); f.p.forEach(function (p, i) { if (i) { var o = f.p[i - 1], n = ((i * 7) % 5 - 2) * 5; ctx.lineTo((o[0] + p[0]) / 2 * T + n, (o[1] + p[1]) / 2 * T - n); ctx.lineTo(p[0] * T, p[1] * T); } else ctx.moveTo(p[0] * T, p[1] * T); }); ctx.strokeStyle = c[1]; ctx.lineWidth = c[0]; ctx.stroke(); });
    });
    if (pick && a) { var ok = S.can(a.c, a.r); range(a.c, a.r, S.range(pick, 0, a.c, a.r), ok); ctx.globalAlpha = .75; drawTower({k: pick, c: a.c, r: a.r, lv: 0, ang: -.6, kick: 0}); ctx.globalAlpha = 1; }
    if (cur) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 7; ctx.strokeRect(cur.c * T + 3, cur.r * T + 3, T - 6, T - 6); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(cur.c * T + 3, cur.r * T + 3, T - 6, T - 6); }
    cv.style.cursor = a && (pick || S.tower(a.c, a.r)) ? 'pointer' : 'default';
  }

  g.key = function (k, e) {
    if (e.repeat && !/^Arrow/.test(k)) return;
    if (g._ask) { if (k === 'w' || k === 'W') { var b = g.el.querySelector('.cg-wiz'); if (b) b.click(); } return; }
    if (phase === 'setup') { if (/^[1-3]$/.test(k)) begin(+k - 1); return; } if (phase !== 'build' && phase !== 'wave') return;
    var mv = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]}[k], f = document.activeElement;
    if (mv) { e.preventDefault(); if (f && f.blur) f.blur(); cur = cur ? {c: Math.max(0, Math.min(lay.C - 1, cur.c + mv[0])), r: Math.max(0, Math.min(lay.R - 1, cur.r + mv[1]))} : {c: lay.hi[0].c, r: lay.hi[0].r}; return; }
    if (k === 'Enter' || k === ' ') { if (f && f.tagName === 'BUTTON') return; e.preventDefault(); if (k === ' ') launch(); else if (cur) tap(cur.c, cur.r); return; }
    if (/^[1-6]$/.test(k)) choose(TK[+k - 1]); else k = {u: 'up', s: 'sell', a: 'aim', f: 'speed'}[k.toLowerCase()], k && act(k);
  };
  /* the test robot: a sensible builder. Only here do waves run faster than ×2. */
  g.bot = function (wrong) {
    if (phase === 'setup') { begin(g.level === 'silver' ? 1 : g.level === 'gold' ? 2 : 0); return true; }
    if (phase === 'wave') { advance(2.4); return true; } if (phase !== 'build') return false;
    if (wrong) { choose('arch'); tap(lay.end[0], Math.ceil(lay.end[1])); return true; }
    var a = S.plan(rb); if (!a) launch(); else if (a.k) { pick = a.k; tap(a.c, a.r); } else if (a.up.lv === 2) { sel = a.up; power(a.up); } else { sel = a.up; act('up'); } return true;
  };
}

document.head.appendChild(L.h('style', '', '.cg-cv{position:absolute;touch-action:manipulation}.cg-i{width:1.15em;height:1.15em;flex:none}.cg-coins{background:#FFF1B8}.cg-castle.hit{animation:llgShake .4s}.cg-set{display:grid;align-content:start;justify-items:center;gap:16px;padding-top:14px}.cg-len{display:flex;gap:14px}.cg-len .llg-key{display:grid;justify-items:center;gap:0;min-width:200px}.cg-len small,.cg-up small{font-size:16px;font-weight:400}.cg-maps{display:grid;grid-template-columns:repeat(3,1fr);gap:24px;width:1080px}.cg-maps button{display:grid;padding:0 0 10px;border:3px solid ' + INK + ';border-radius:22px;background:#fff;overflow:hidden;cursor:pointer;box-shadow:0 6px 0 ' + INK + ';transition:transform .12s}.cg-maps button:hover{transform:translateY(-5px)}.cg-maps svg{display:block;width:100%;height:206px;border-bottom:3px solid ' + INK + '}.cg-maps b{margin-top:6px;font:700 27px/1.2 Fraunces,serif}.cg-maps small{font-size:19px}' +
  '.cg-board{display:flex;flex-direction:column;gap:9px;padding:11px;border:3px solid ' + INK + ';border-radius:22px;background:#FFF9E9;box-shadow:0 6px 0 rgba(31,42,46,.25)}.cg-next{padding:6px 10px 8px;border:2.5px solid ' + INK + ';border-radius:15px;background:#E1D3FA}.cg-next>b{font:700 21px/1.2 Fraunces,serif}.cg-next>div{display:flex;flex-wrap:wrap;gap:0 9px;min-height:48px;align-items:center}.cg-next span{display:flex;align-items:center;font-size:19px;font-weight:700}.cg-next svg{width:46px;height:44px}.cg-shop{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.cg-shop button{display:grid;justify-items:center;padding:5px 2px;border:2.5px solid ' + INK + ';border-radius:15px;background:var(--c);cursor:grab;line-height:1.1}.cg-shop svg:first-child{display:block;margin:-2px 0}.cg-shop b{font-size:19px}.cg-shop span{display:flex;align-items:center;gap:4px;font-size:19px;font-weight:700}.cg-shop .poor{background:#EFE9DB}.cg-shop .poor>*{opacity:.5}.cg-shop [aria-pressed=true]{box-shadow:0 0 0 3px #fff,0 0 0 6px ' + INK + '}.cg-info{flex:1;min-height:0;font-size:20px;line-height:1.28}.cg-info>p+p{margin-top:4px!important}.cg-go{display:flex;gap:9px}.cg-go .llg-key{flex:1;padding:8px 6px;min-height:58px;font-size:23px!important}.cg-go .cg-spd{flex:0 0 72px}.has-sel .cg-shop{display:none}.cg-board .llg-key,.cg-len .llg-key{font-weight:700}.cg-board .llg-key--main{color:#fff}' +
  '.cg-h{display:flex;align-items:center;gap:8px}.cg-h p{flex:1;font-size:25px}.cg-h i{display:flex}.cg-h i svg{width:25px}.cg-x{align-self:start;width:46px;height:46px;border:2.5px solid ' + INK + ';border-radius:50%;background:#fff;font-size:27px!important;line-height:1;cursor:pointer}.cg-info .cg-up{display:grid;grid-template-columns:1fr auto;gap:2px 10px;width:100%;margin:14px 0 12px;padding:12px 16px;background:#C9EBD2;text-align:left}.cg-up small{grid-row:2;grid-column:1/-1;font-size:19px;line-height:1.2}.cg-up span,.cg-two .llg-key{display:flex;align-items:center;gap:5px}.cg-two{display:grid;gap:12px}.cg-two .llg-key{font-size:20px!important}' +
  '.llg-ask-h{display:flex;align-items:center;justify-content:space-between;gap:14px;min-height:54px}.llg-ask-h>span{flex:none}.cg-wiz{display:flex;align-items:center;gap:8px;padding:2px 16px 2px 8px;border:2.5px solid ' + INK + ';border-radius:16px;background:#E1D3FA;font-weight:700;cursor:pointer}.cg-tip{display:flex;align-items:center;gap:8px;padding:4px 12px;border-radius:14px;background:#F1E9FD;color:' + INK + ';font-weight:400;font-size:19px;line-height:1.25}.cg-wiz svg,.cg-tip svg{flex:none}.llg-opts .cg-out{opacity:.35!important}.cg-out span{text-decoration:line-through}.cg-p .llg-opts .cg-out{display:none}' +
  '.cg-p .cg-set{gap:10px;padding-top:10px}.cg-p .cg-len{gap:8px}.cg-p .cg-len .llg-key{min-width:190px;min-height:48px;padding:4px;font-size:18px!important}.cg-p .cg-len small{font-size:15px}.cg-p .cg-maps{grid-template-columns:1fr;gap:9px;width:396px}.cg-p .cg-maps button{grid-template-columns:176px 1fr;grid-template-rows:1fr 1fr;padding:0;border-radius:18px;text-align:left;column-gap:14px}.cg-p .cg-maps svg{grid-row:1/3;height:124px;border:0;border-right:3px solid ' + INK + '}.cg-p .cg-maps b{align-self:end;font-size:23px}.cg-p .cg-maps small{font-size:16px;padding-right:8px}' +
  '.cg-p .cg-info{min-height:auto}.cg-p .cg-board{display:grid;grid-template-columns:1fr auto;gap:7px 8px;padding:6px;border-width:3px 0 0;border-radius:0;align-content:start;box-shadow:0 300px 0 300px #FFF9E9}.cg-p .cg-board::before{content:"";position:absolute;left:-400px;right:-400px;top:-3px;height:3px;background:' + INK + '}.cg-p .cg-shop,.cg-p .cg-info{grid-area:1/1/2/3}.cg-p .cg-shop{grid-template-columns:repeat(6,1fr);gap:5px}.cg-p .cg-shop button{height:84px;padding:4px 0}.cg-p .cg-shop span{font-size:17px}.cg-p .cg-info:empty,.cg-p .has-sel .cg-next{display:none}@container (max-width:640px){[data-game=castle-guard] .llg-say{display:grid;align-content:center;min-height:2.5em}}.cg-p .cg-next{grid-area:2/1;padding:3px 8px;min-width:0}.cg-p .cg-next>b{font-size:15px}.cg-p .cg-next>div{gap:0 5px;min-height:36px;flex-wrap:nowrap}.cg-p .cg-next span{font-size:15px}.cg-p .cg-next svg{width:32px;height:32px}.cg-p .cg-go{grid-area:2/2}.cg-p .cg-go .llg-key{padding:4px 10px;font-size:17px!important;flex:0 0 auto}.cg-p .cg-go .cg-spd{flex:0 0 50px}.cg-p .has-sel .cg-go{grid-column:1/3;justify-self:end}' +
  '.cg-p .has-sel{align-content:start}.cg-p .cg-info{display:grid;grid-template-columns:auto 1fr auto;gap:4px 8px}.cg-p .cg-h{display:contents}.cg-p .cg-h p{font-size:18px;align-self:center}.cg-p .cg-h i svg{width:19px}.cg-p .cg-x{grid-area:1/3;width:44px;height:44px}.cg-p .cg-info .cg-up{grid-area:1/2;margin:0;padding:3px 12px;min-height:48px;gap:0 8px;font-size:17px!important}.cg-p .cg-info .cg-up small{font-size:15px;line-height:1.1}.cg-p .has-sel .cg-go .llg-key{min-height:44px;padding:2px 14px}.cg-p .cg-two{grid-area:2/1/3/4;display:flex;gap:8px}.cg-p .cg-two .llg-key{min-height:44px;padding:2px 14px;font-size:17px!important}' +
  '.cg-p .llg-opts{grid-template-columns:1fr;gap:8px}.cg-p .llg-ask-h{font-size:16px;flex-wrap:wrap;gap:6px}.cg-p .cg-tip{font-size:16px}.cg-p .cg-wiz svg,.cg-p .cg-tip svg{width:30px;height:35px}.cg-p .cg-wiz{padding:0 14px 0 6px}.cg-p .llg-ask{padding:11px 14px 13px}.cg-p .llg-ask-h{min-height:40px;margin-bottom:4px}.cg-p .llg-ask-p{margin-bottom:4px}.cg-p .llg-ask-p svg{max-height:180px!important}.cg-p .llg-ask-q{margin-bottom:9px}'));

L.game({
  id: 'castle-guard', name: 'Castle Guard', grades: '6 to 10', time: '8 to 14 min', tone: 'purple', packs: true, action: true, rules: {Sim: Sim, layout: layout, PAY: PAY, BONUS: BONUS, CURE: CURE, HEARTS: HEARTS, MAPS: MAPS},
  goal: 'Hungry monsters can smell the castle\'s cake. Answer well, earn coins, and build towers to send them home.',
  how: ['Choose a tower, then a place beside the path. Start the wave.', 'After each wave, 3 questions. Right answers are your only coins.', 'Look at the next wave, then choose the tower that stops it.'],
  levels: {bronze: 'Remember it', silver: 'Use it', gold: 'Think hard'}, keys: '1 to 6 choose a tower, arrows and Enter build, Space starts the wave, F changes speed, U upgrades, S sells, W asks the wizard.',
  sky: 'linear-gradient(#BFE4F7,#E8F6E4 70%)', start: start,
  cover: function () {
    function at(x, y, k, s) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')">' + s.replace(/<svg[^>]*>|<\/svg>/g, '') + '</g>'; }
    return '<svg viewBox="0 0 500 460" preserveAspectRatio="xMidYMid slice"><rect width="500" height="460" fill="#BFE4F7"/><g ' + O + '><circle cx="70" cy="70" r="36" fill="#FBE27D"/><path d="M330 74q-4-24 22-24 14-22 38-6 30-4 28 24 0 10-12 10h-64q-12 0-12-4z" fill="#fff"/><path d="M-10 250q130-90 270-70t260-10v300H-10z" fill="#C6EDAF"/><path d="M-10 330q160-60 300-20t230-30v200H-10z" fill="#A5DB8B"/><path d="M-10 440C120 440 90 350 200 356S420 372 392 300 300 262 268 232h54c30 20 134 30 134 90 0 100-140 90-226 88S140 480-10 490z" fill="#F6DFA8"/></g>' + at(196, 62, 1.12, CASTLE) + '<g ' + O + '>' + at(60, 216, 1.3, PROP.tree) + at(452, 214, 1.2, PROP.tree) + at(478, 420, 1.3, PROP.bush) + '</g>' + at(66, 226, 1.25, towerPic('arch', 2, 96)) + at(300, 300, 1.15, towerPic('cat', 1, 96)) + at(8, 338, .74, foePic('s')) + at(104, 316, .7, foePic('b', 'wow')) + at(196, 372, .56, foePic('m')) + at(396, 336, .8, foePic('A')) + '</svg>';
  }
});
})();
