/* Circuit Rescue: electric circuits. The board is a real network: every junction is a node, every part is a branch, and nodal
   analysis finds the current in each one. Brightness, dots, meters, fuses and short circuits all come from that answer. */
(function () {
'use strict';
var L = window.LLG, INK = '#1F2A2E', M = L.MINUS, W_ = 1e-4;
/* edges of a 5 by 4 grid of pegs: h c r goes right from peg (c, r), v c r goes down */
var EDGES = {}; (function () { for (var r = 0; r < 4; r++) for (var c = 0; c < 5; c++) { if (c < 4) EDGES['h' + c + r] = {a: r * 5 + c, b: r * 5 + c + 1, h: 1, c: c, r: r}; if (r < 3) EDGES['v' + c + r] = {a: r * 5 + c, b: r * 5 + c + 5, h: 0, c: c, r: r}; } })();
function edge(p, q) { var a = Math.min(p, q), b = Math.max(p, q); return (b - a === 1 ? 'h' : 'v') + a % 5 + Math.floor(a / 5); }

/* ── nodal analysis. B: {edgeId: part}. Returns the current in each branch, a to b, in amperes ── */
function ohms(p, o) { return p.k === 'lamp' || p.k === 'res' || p.k === 'motor' ? (p.blown && !o.mend ? 0 : p.R) : p.k === 'snap' || p.k === 'fuse' && p.blown ? 0 : p.k === 'switch' && (p.main ? o.off : o.open) ? 0 : W_; }
function solve(B, o) {
  o = o || {}; var ids = Object.keys(B).filter(function (i) { return B[i] && B[i] !== o.skip && ohms(B[i], o); }), N = 20, A = [], I = {}, root = [], i, j, k, first = true;
  for (i = 0; i < N; i++) { A.push(new Array(N + 1).fill(0)); root.push(i); } function top(x) { while (root[x] !== x) x = root[x]; return x; }
  var br = ids.map(function (id) { var p = B[id], e = EDGES[id], g = 1 / ohms(p, o), V = p.k === 'cell' ? p.V * (p.plus === 'b' ? 1 : -1) : 0; if (V && o.one) { if (!first) V = 0; first = false; } A[e.a][e.a] += g; A[e.b][e.b] += g; A[e.a][e.b] -= g; A[e.b][e.a] -= g; A[e.a][N] -= V * g; A[e.b][N] += V * g; root[top(e.a)] = top(e.b); return {id: id, e: e, g: g, V: V}; });
  for (i = 0; i < N; i++) if (top(i) === i) A[i][i] += 1; // one peg of each separate piece is 0 V
  for (i = 0; i < N; i++) { var m = i; for (j = i + 1; j < N; j++) if (Math.abs(A[j][i]) > Math.abs(A[m][i])) m = j; var t = A[i]; A[i] = A[m]; A[m] = t; for (j = i + 1; j < N; j++) { var f = A[j][i] / A[i][i]; if (f) for (k = i; k <= N; k++) A[j][k] -= f * A[i][k]; } }
  var V = []; for (i = N - 1; i >= 0; i--) { var s = A[i][N]; for (j = i + 1; j < N; j++) s -= A[i][j] * V[j]; V[i] = s / A[i][i]; }
  br.forEach(function (b) { var x = (V[b.e.a] - V[b.e.b] + b.V) * b.g; I[b.id] = Math.abs(x) < 1e-6 ? 0 : x; }); return I;
}
function shorted(B, I) { return Object.keys(I).some(function (i) { return B[i].k === 'cell' && Math.abs(I[i]) > 60; }); }

/* ── puzzles. Each has a board, a tray, a check that asks the solver, and one solution (for the test robot) ── */
function make(type, r, o) {
  o = o || {}; var fx = r.chance(.5), fy = r.chance(.5), B = {}, P = {type: type, B: B, tray: [], sol: [], V0: 3, need: [], build: r.pick(['light', 'house', 'shop', 'tower'])};
  function nd(c, y) { return (fy ? 3 - y : y) * 5 + (fx ? 4 - c : c); }
  function path(s) { var q = s.split(' ').map(function (z) { return z.split('').map(Number); }), out = []; for (var i = 1; i < q.length; i++) { var c = q[i - 1][0], y = q[i - 1][1]; while (c !== q[i][0] || y !== q[i][1]) { var c2 = c + Math.sign(q[i][0] - c), y2 = y + Math.sign(q[i][1] - y), a = nd(c, y), b = nd(c2, y2); out.push({id: edge(a, b), fwd: b > a ? 'b' : 'a'}); c = c2; y = y2; } } return out; }
  function wire(p) { p.forEach(function (e) { if (!B[e.id]) B[e.id] = {k: 'wire'}; }); }
  function put(e, p) { p.fix = true; B[e.id] = p; return p; }
  function cell(e, V, back) { return put(e, {k: 'cell', V: V || 1.5, plus: back ? (e.fwd === 'b' ? 'a' : 'b') : e.fwd}); }
  function main(e) { return put(e, {k: 'switch', main: true}); }
  function lamp(n, R) { return {k: 'lamp', R: R || 6, n: n}; }
  function tool(k, n, x) { var t = Object.assign({k: k, n: n}, x); P.tray.push(t); return t; }
  function go(e, t, plus) { P.sol.push({id: e.id, t: t, plus: plus}); }
  function gaps(l, a) { a.forEach(function (i) { delete B[l[i].id]; }); }
  /* battery and main switch on the left, up to three rungs on the right */
  function ladder(cols, V) { var last = cols[cols.length - 1], back = path('03 00'), topp = path('00 ' + last + '0'), low = path(last + '3 03'); wire(topp); wire(low); wire(back); cell(back[1], V || 3); main(topp[0]); return {top: topp, low: low, back: back, rung: cols.map(function (c) { var q = path(c + '0 ' + c + '3'); wire(q); return q; })}; }
  var l, i, k, w, a, t, V, R, X;
  if (type === 'gap' || type === 'cells1' || type === 'flip' || type === 'snap' || type === 'blown' || type === 'short') { // one loop
    l = path(r.pick(['03 00 40 43 03', '13 10 40 43 13', '02 00 40 42 02'])); wire(l); var n = l.length, s = r.int(1, 2); l = l.slice(s).concat(l.slice(0, s)); // e.g. 10 to 14 edges in order
    cell(l[0], 1.5); main(l[2]); P.V0 = 1.5; w = tool('wire', Infinity);
    if (type === 'gap') { put(l[5], lamp(0)); gaps(l, o.two ? [3, n - 2] : [n - 3, n - 2]); (o.two ? [3, n - 2] : [n - 3, n - 2]).forEach(function (i) { go(l[i], w); }); P.say = o.two ? 'Find both gaps. Close the loop with wire.' : 'Draw wires to close the loop. Then switch on.'; P.good = ['A complete loop!', 'The cell pushes charge all the way round, through the lamp and back. The same current flows at every point.']; P.q = 'What does a lamp need before it can light?'; P.a = 'A complete loop with a cell'; P.why = 'With any gap in the loop, no current flows anywhere.'; }
    if (type === 'cells1') { k = o.n || 2; P.V0 = 1.5 * k; put(l[6], lamp(0)); delete B[l[0].id]; X = [0, n - 1, n - 2, 4].slice(0, k); gaps(l, X.slice(0)); t = tool('cell', k + (k < 3 ? 1 : 0), {V: 1.5}); X.forEach(function (i) { go(l[i], t, l[i].fwd); }); P.say = 'This lamp needs ' + k + ' cells. Mind + and ' + M + '.'; P.good = [k + ' cells, one direction.', 'Each cell joins + to ' + M + ', so the pushes add: ' + k + ' × 1.5 V = ' + 1.5 * k + ' V.']; P.q = k + ' cells of 1.5 V are joined the same way round. What is the total voltage?'; P.a = 1.5 * k + ' V'; P.why = 'Cells joined + to ' + M + ' add their voltages.'; }
    if (type === 'flip') { k = r.pick([2, 3]); P.V0 = 1.5 * k; X = [0, n - 1, 4].slice(0, k); i = r.int(0, k - 1); X.forEach(function (j, z) { cell(l[j], 1.5, z === i); }); put(l[6], lamp(0)); go(l[X[i]], null, l[X[i]].fwd); P.demo = true; P.say = 'Tap a cell to turn it round. Make the lamp bright.'; P.good = ['Now all the cells push one way.', 'A cell the wrong way round pushes against the others, so their voltages cancel.']; P.q = 'Two equal cells are joined + to +. Why is the lamp dark?'; P.a = 'They push in opposite directions'; P.why = 'Their voltages cancel, so no current flows.'; }
    if (type === 'snap') { put(l[5], lamp(0)); i = r.pick([3, 4, 7, 8, n - 1]); B[l[i].id] = {k: 'snap'}; go(l[i], w); P.demo = true; P.say = 'No light. Find the broken wire and replace it.'; P.good = ['One small break stopped everything.', 'In a single loop the current is zero everywhere if there is one gap, even after the lamp.']; P.q = 'A wire breaks after the lamp. Does the lamp still light?'; P.a = 'No, the loop is broken'; P.why = 'A gap anywhere stops the current everywhere in the loop.'; }
    if (type === 'blown') { cell(l[n - 1], 1.5); P.V0 = 1.5; put(l[4], lamp(0)); put(l[7], lamp(1)); i = r.pick([4, 7]); B[l[i].id].blown = true; t = tool('lamp', 1); go(l[i], t); P.demo = true; P.say = 'Both lamps are dark. Replace the broken one.'; P.good = ['One broken lamp stopped both.', 'In series there is one path. A broken filament is a gap, so the other lamp goes out too.']; P.q = 'Two lamps are in series. One breaks. What happens to the other?'; P.a = 'It goes out'; P.why = 'There is only one path, and now it has a gap.'; }
    if (type === 'short') { // a loose wire makes a path that misses the lamp
      B = P.B = {}; l = path('02 00 40 42 02'); wire(l); cell(l[0], 1.5); main(l[2]); i = path('20 22'); wire(i); put(l[r.pick([5, 6, 7])], lamp(0)); P.cut = i.map(function (e) { return e.id; }); P.sol.push({id: i[0].id, cut: true}); P.demo = true; P.say = 'Short circuit! Take off the wire that misses the lamp.'; P.good = ['Safe again.', 'The extra wire was a path with almost no resistance. A huge current took it and made the wires hot. Now all the current must go through the lamp.']; P.q = 'Why is a short circuit dangerous?'; P.a = 'The huge current makes wires very hot'; P.why = 'A path of plain wire has almost no resistance.'; }
    P.need = type === 'blown' ? [1, 1] : [1];
  }
  if (type === 'series' || type === 'parallel' || type === 'three') { // the same start, three different jobs
    l = ladder([2]); P.V0 = 3; put(l.rung[0][1], lamp(0)); w = tool('wire', Infinity); t = tool('lamp', type === 'three' ? 2 : 1); a = path('20 40 43 23');
    if (type === 'series') { go(l.low[1], t); P.need = [.25, .25]; P.say = 'Night lights: make both lamps equally dim.'; P.good = ['In series, they share the voltage.', 'One path, two lamps: each gets half of the 3 V. The current is the same through both, so they are equally dim.']; P.q = 'Two equal lamps are in series. How bright are they?'; P.a = 'Equally dim'; P.why = 'They share the voltage, and the same current flows through both.'; }
    if (type === 'parallel') { a.forEach(function (e, j) { go(e, j === 3 ? t : w); }); P.need = [1, 1]; P.say = 'Add lamp 2. Both lamps must be fully bright.'; P.good = ['In parallel, each gets the full voltage.', 'Each lamp has its own path to the battery, so both are bright. The battery gives twice the current.']; P.q = 'Two equal lamps are in parallel. How bright are they?'; P.a = 'Both fully bright'; P.why = 'Each lamp gets the full battery voltage.'; }
    if (type === 'three') { a.forEach(function (e, j) { go(e, j === 2 || j === 4 ? t : w); }); P.need = [1, .25, .25]; P.say = 'Keep lamp 1 bright. Make lamps 2 and 3 equally dim.'; P.good = ['Series inside parallel.', 'Lamp 1 has the full 6 V. Lamps 2 and 3 share the other path, so each gets 3 V.']; l.back.forEach(function (e) { if (B[e.id].k === 'cell') B[e.id].V = 6; }); P.V0 = 6; P.q = 'Lamps 2 and 3 share one path beside lamp 1. How do they compare with lamp 1?'; P.a = 'Dimmer, and equal to each other'; P.why = 'They share the voltage that lamp 1 has for itself.'; }
  }
  if (type === 'fault') { // parallel: only one path fails
    k = r.pick([2, 3]); l = ladder(k === 3 ? [2, 3, 4] : [2, 4]); l.rung.forEach(function (g, j) { put(g[1], lamp(j)); }); w = tool('wire', Infinity); t = tool('lamp', 1); i = r.int(0, k - 1); a = o.snap == null ? r.chance(.5) : o.snap; if (a) { X = l.rung[i][r.pick([0, 2])]; B[X.id] = {k: 'snap'}; go(X, w); } else { X = l.rung[i][1]; B[X.id].blown = true; go(X, t); }
    P.need = l.rung.map(function () { return 1; }); P.demo = true; P.say = 'One lamp is dark. Is it the lamp or the wire?'; P.good = [a ? 'The wire had a break.' : 'The lamp had a broken filament.', 'The other lamps stayed bright, because in parallel each lamp has its own path.']; P.q = 'Lamps are in parallel. One breaks. What happens to the others?'; P.a = 'They stay bright'; P.why = 'Each lamp has its own path to the battery.';
  }
  if (type === 'switch' || type === 'combo') {
    l = ladder([2, 4], type === 'combo' ? 6 : 3); i = r.int(0, 1); X = i ? l.rung[1] : l.rung[0]; w = tool('wire', Infinity); t = tool('switch', 1); P.V0 = type === 'combo' ? 6 : 3; put(l.rung[0][1], lamp(0)); put(l.rung[1][1], lamp(1, type === 'combo' ? 3 : 6)); go(X[2], t); P.one = i; P.need = [1, 1]; P.build = 'house';
    if (type === 'combo') { a = tool('amm', 1); go(l.low[l.low.length - 1], a); P.meter = 'total'; }
    P.say = type === 'combo' ? 'Switch controls lamp ' + (i + 1) + ' only. Ammeter reads the total current.' : 'Add a switch that controls lamp ' + (i + 1) + ' only.'; P.good = ['One branch, one switch.', 'The switch sits in the branch of lamp ' + (i + 1) + ', so it opens only that path.' + (type === 'combo' ? ' The ammeter sits where all the current flows: 1 A + 2 A = 3 A.' : ' Homes are wired like this.')]; P.q = 'Where do you put a switch that controls only one of two parallel lamps?'; P.a = 'In the branch of that lamp'; P.why = 'A switch near the battery would turn off both.';
  }
  if (type === 'amm') {
    k = o.total ? 2 : r.int(0, 1); V = 6; R = r.pick([[6, 3], [3, 6], [12, 4], [4, 12]]); l = ladder([2, 4], V); put(l.rung[0][1], lamp(0, R[0])); put(l.rung[1][1], lamp(1, R[1])); w = tool('wire', Infinity); t = tool('amm', 1); X = k === 2 ? l.low[l.low.length - 1] : l.rung[k][2]; go(X, t); P.V0 = 6; P.need = [1, 1]; P.meter = k === 2 ? 'total' : k; a = k === 2 ? V / R[0] + V / R[1] : V / R[k];
    P.say = k === 2 ? 'Place the ammeter to measure the total current.' : 'Place the ammeter to measure the current in lamp ' + (k + 1) + ' only.'; P.good = ['It reads ' + a + ' A.', k === 2 ? 'Before the paths split, the ammeter carries all the current: ' + V / R[0] + ' A + ' + V / R[1] + ' A = ' + a + ' A.' : 'An ammeter goes in series. In this branch it carries only the current of lamp ' + (k + 1) + '.']; P.q = k === 2 ? 'Where does an ammeter read the total current of a parallel circuit?' : 'How do you connect an ammeter to measure one lamp?'; P.a = k === 2 ? 'Next to the battery, before the split' : 'In series with that lamp'; P.why = 'The current must flow through the ammeter.';
  }
  if (type === 'read') { // two readings are given: what is the third?
    V = 6; if (o.series) { l = path('03 00 40 43 03'); wire(l); cell(l[1], V); main(l[3]); R = r.pick([[6, 6], [3, 3], [2, 4], [4, 2], [1, 2], [2, 1]]); put(l[6], lamp(0, R[0])); put(l[9], lamp(1, R[1])); X = [l[5], l[8], l[11]]; a = V / (R[0] + R[1]); P.good = [a + ' A all the way round.', 'Lamps do not use up current. In one loop the same charge flows through every part, so every ammeter agrees.']; P.q = 'An ammeter before a lamp reads ' + a + ' A. What does one after the lamp read?'; P.a = a + ' A'; P.why = 'Current is not used up. It is the same all round a series loop.'; }
    else { l = ladder([2, 4], V); R = o.ohm ? r.pick([[6, 3], [3, 6], [2, 6], [12, 4], [4, 12]]) : r.pick([[6, 3], [6, 6], [12, 4], [4, 6], [3, 12]]); put(l.rung[0][1], lamp(0, R[0])); put(l.rung[1][1], lamp(1, R[1])); X = [l.low[l.low.length - 1], l.rung[0][2], l.rung[1][2]]; if (o.ohm) X = r.pick([[X[1], X[2], X[0]], [X[0], X[2], X[1]]]).slice(2); else X = r.shuffle(X); }
    P.V0 = V; X.forEach(function (e, j) { put(e, {k: 'amm', n: X.length === 1 ? 0 : j + 1, ask: j === X.length - 1}); }); var Q = solve(B), z = X.map(function (e) { return Math.round(Math.abs(Q[e.id]) * 100) / 100; }), ans = z[z.length - 1], nm = X.length === 1 ? 'the ammeter' : 'A' + X.length; P.need = [null, null]; P.dial = {v: 0, step: .5, max: 6, ans: ans, name: nm}; P.sol.push({dial: ans}); P.read = {}; X.forEach(function (e, j) { if (j < X.length - 1) P.read[e.id] = z[j]; });
    if (o.ohm) P.V = true; P.say = o.ohm ? 'Use V, I and R. What will the ammeter read?' : 'Two ammeters are read. What will ' + nm + ' read?';
    if (!o.series) { var tot = V / R[0] + V / R[1], one = V / R[0], two = V / R[1], big = Math.abs(ans - tot) < .01; P.good = ['It reads ' + ans + ' A.', o.ohm ? 'I = V ÷ R. ' + (big ? '6 ÷ ' + R[0] + ' = ' + one + ' A and 6 ÷ ' + R[1] + ' = ' + two + ' A. Together: ' + tot + ' A.' : 'That lamp has the full 6 V: 6 ÷ ' + (Math.abs(ans - one) < .01 ? R[0] : R[1]) + ' = ' + ans + ' A.') : 'The current splits, and no charge is lost: ' + tot + ' A = ' + one + ' A + ' + two + ' A.']; P.q = o.ohm ? (big ? 'Lamps of ' + R[0] + ' Ω and ' + R[1] + ' Ω are in parallel on 6 V. What is the total current?' : 'A 6 V battery drives a ' + (Math.abs(ans - one) < .01 ? R[0] : R[1]) + ' Ω lamp in parallel with others. What is its current?') : 'The branch currents are ' + one + ' A and ' + two + ' A. What is the total?'; P.a = (o.ohm ? ans : tot) + ' A'; P.why = o.ohm ? 'Current in each path = 6 V ÷ its resistance. Add the paths for the total.' : 'At a junction the currents add up.'; }
  }
  if (type === 'ohm' || type === 'ohm2') { // meet a target current with one resistor
    X = r.pick(type === 'ohm' ? [[6, .5], [6, 1], [6, 1.5], [6, 2], [12, 1], [12, 2], [12, 3], [12, 4]] : [[6, .5, 4], [6, 1, 2], [6, 1, 4], [12, 1, 4], [12, 2, 2], [12, 1.5, 3], [12, 1, 2]]); V = X[0]; var I = X[1], Rm = X[2] || 0; R = V / I - Rm; l = path('03 00 40 43 03'); wire(l); cell(l[1], V); main(l[3]); put(l[12], {k: 'amm', n: 0}); if (Rm) put(l[9], {k: 'motor', R: Rm}); gaps(l, [6]); P.build = 'mill'; P.motor = !!Rm; if (!Rm) { P.build = 'light'; P.V0 = V; }
    var c = [R, V / I, V * I, V + Rm, 2 * R, R + 1, R + 2, 3, 6, 10, 5].map(function (x) { return Math.round(x * 10) / 10; }).filter(function (x, j, q) { return x > 0 && q.indexOf(x) === j && x === Math.round(x); }).slice(0, 4); if (c.indexOf(R) < 0) c[0] = R; r.shuffle(c).forEach(function (x) { var t = tool(Rm ? 'res' : 'lamp', 1, {R: x}); if (x === R) go(l[6], t); }); P.target = I; P.hole = l[6].id;
    P.say = 'Choose a ' + (Rm ? 'resistor' : 'lamp') + '. The ammeter must read ' + I + ' A.'; P.good = [V + ' V ÷ ' + (R + Rm) + ' Ω = ' + I + ' A', Rm ? 'The whole loop needs ' + V + ' ÷ ' + I + ' = ' + (R + Rm) + ' Ω. The motor has ' + Rm + ' Ω, so the resistor is ' + R + ' Ω.' : 'R = V ÷ I = ' + V + ' ÷ ' + I + ' = ' + R + ' Ω.']; P.q = Rm ? 'A ' + V + ' V battery drives a ' + Rm + ' Ω motor and a resistor in series. Which resistor gives ' + I + ' A?' : 'A lamp must take ' + I + ' A from a ' + V + ' V battery. What is its resistance?'; P.a = R + ' Ω'; P.why = Rm ? 'Total resistance = ' + V + ' ÷ ' + I + ' = ' + (R + Rm) + ' Ω. Take away the ' + Rm + ' Ω motor.' : 'R = V ÷ I = ' + V + ' ÷ ' + I + '.';
  }
  if (type === 'volt') { k = r.int(2, 4); X = r.pick([[.5, 3 * k], [1.5, k], [.3, 5 * k]]); l = path('03 00 40 43 03'); wire(l); main(l[3]); put(l[12], {k: 'amm', n: 0}); put(l[8], {k: 'motor', R: X[1]}); P.motor = true; P.build = 'mill'; gaps(l, [0, 1, 2, 5]); w = tool('wire', Infinity); t = tool('cell', 5, {V: 1.5}); [0, 1, 2, 5].forEach(function (j, z) { go(l[j], z < k ? t : w, l[j].fwd); }); P.target = X[0]; P.say = 'Add 1.5 V cells until the ammeter reads ' + X[0] + ' A.'; P.good = [k + ' cells make ' + 1.5 * k + ' V.', 'V = I × R = ' + X[0] + ' × ' + X[1] + ' = ' + 1.5 * k + ' V, and ' + 1.5 * k + ' ÷ 1.5 = ' + k + ' cells.']; P.q = 'What voltage drives ' + X[0] + ' A through ' + X[1] + ' Ω?'; P.a = 1.5 * k + ' V'; P.why = 'V = I × R = ' + X[0] + ' × ' + X[1] + '.'; }
  if (type === 'fuse') {
    X = r.pick([[6, 12, 6, 2, 1], [6, 4, 6, 2.5, 1], [12, 6, 6, 4, 3], [12, 2, 6, 8, 5], [6, 6, 12, 1.5, 1], [12, 4, 3, 7, 5]]); V = X[0]; l = ladder([2, 4], V); put(l.rung[0][1], lamp(0, X[1])); put(l.rung[1][1], {k: 'motor', R: X[2]}); P.motor = true; P.build = 'mill'; X[3] = V / X[1] + V / X[2]; gaps(l.low, [l.low.length - 1]); P.hole = l.low[l.low.length - 1].id; var F = [1, 2, 3, 5, 10, 13], up = F.filter(function (f) { return f > X[3] + .01; })[0], j = F.indexOf(up); F.slice(Math.max(0, Math.min(j - 1, 2)), Math.max(0, Math.min(j - 1, 2)) + 4).forEach(function (f) { var t = tool('fuse', 1, {A: f}); if (f === up) go({id: P.hole}, t); }); P.fuse = up; P.V0 = V; P.need = [1]; P.V = true;
    P.say = 'Choose the smallest fuse that lets both parts work.'; P.good = ['A ' + up + ' A fuse protects it.', 'The paths take ' + V + ' ÷ ' + X[1] + ' = ' + V / X[1] + ' A and ' + V + ' ÷ ' + X[2] + ' = ' + V / X[2] + ' A: ' + X[3] + ' A in total. The fuse is a little above that, so it melts first if there is a fault.']; P.q = 'A circuit normally carries ' + X[3] + ' A. Which fuse fits: ' + F.slice(Math.max(0, Math.min(j - 1, 2)), Math.max(0, Math.min(j - 1, 2)) + 4).join(' A, ') + ' A?'; P.a = up + ' A'; P.why = 'A fuse must be a little above the normal current.';
  }
  if (P.V == null && /ohm|volt|three|combo/.test(type)) P.V = true; if (!P.tray.length && !P.dial) tool('wire', Infinity); if (type === 'short') P.snip = true;
  return P;
}
var PLAN = {
  bronze: [['gap'], ['cells1'], ['flip'], ['snap'], ['blown'], ['short'], ['cells1', {n: 3}], ['gap', {two: 1}]],
  silver: [['series'], ['parallel'], ['read', {series: 1}], ['fault'], ['switch'], ['amm'], ['read'], ['amm', {total: 1}]],
  gold: [['ohm'], ['read', {ohm: 1}], ['volt'], ['three'], ['fuse'], ['ohm2'], ['combo'], ['fault', {snap: true}]]
};
function levels(P, I) { var o = []; Object.keys(P.B).forEach(function (id) { var p = P.B[id]; if (p && p.k === 'lamp') o[p.n] = I[id] ? I[id] * I[id] * p.R * p.R / P.V0 / P.V0 : 0; }); return o; }
function same(a, b) { return Math.abs(a - b) < .03; }

/* What is wrong? Always answered by asking the solver, never by comparing with the stored solution. null = it works. */
function judge(P) {
  var B = P.B, I = solve(B), ids = Object.keys(B).filter(function (i) { return B[i]; }), lv = levels(P, I), of = function (k) { return ids.filter(function (i) { return B[i].k === k; }); }, any = ids.some(function (i) { return Math.abs(I[i] || 0) > 1e-4; }), am = of('amm')[0];
  if (shorted(B, I)) return {t: 'Short circuit!', w: (P.type === 'amm' || P.type === 'combo') && Math.abs(I[am] || 0) > 60 ? 'The ammeter has almost no resistance, so beside a lamp it makes a short circuit. Put it <b>in series</b>, in the path.' : 'There is a path from + to ' + M + ' with only wire. It has almost no resistance, so a huge current flows and the wires get hot. Every path needs a lamp or a resistor.', hot: ids.filter(function (i) { return Math.abs(I[i] || 0) > 60; })};
  var f = of('fuse').filter(function (i) { return Math.abs(I[i] || 0) > B[i].A; })[0]; if (f) return {t: 'The fuse melted.', w: 'The circuit needs ' + num(Math.abs(I[f])) + ' A, but this fuse melts above ' + B[f].A + ' A. Add the currents of both paths.', melt: f, mark: [f]};
  if (P.hole && !B[P.hole]) return {t: 'There is still a gap.', w: 'Choose a part from the tray for the empty place.', ends: ends(B)};
  if (P.dial) { var id = ids.filter(function (i) { return B[i].ask; })[0], x = Math.abs(I[id]), d = P.dial, l = P.type === 'read' && !P.V; return Math.abs(d.v - x) < .02 ? null : {t: 'It reads ' + num(x) + ' A, not ' + num(d.v) + ' A.', w: Object.keys(P.read).length && !of('lamp').some(function (i) { return !same(Math.abs(I[i]), x); }) && of('amm').every(function (i) { return same(Math.abs(I[i]), x); }) ? 'Lamps do not use up current. Watch the dots: the same number pass every point in a single loop each second.' : l ? 'Watch the dots at the junctions. The current from the battery splits, then joins again. Total = path 1 + path 2.' : 'Each path has the full 6 V, so its current is 6 V ÷ its resistance. The battery carries the sum of the paths.', mark: [id]}; }
  var onOff = levels(P, solve(B, {off: true})); if (onOff.some(function (x) { return x > .01; })) return {t: 'It is on with the switch open!', w: 'A wire goes around the main switch, so the switch cannot stop the current.'};
  if (!any) {
    var m = solve(B, {mend: true}), mended = Object.keys(m).some(function (i) { return Math.abs(m[i]) > 1e-4; }), one = solve(B, {one: true}), loop = Object.keys(one).some(function (i) { return Math.abs(one[i]) > 1e-4; });
    if (of('cell').length > 1 && loop) return {t: 'The cells push against each other.', w: 'The voltages cancel to 0 V. Join + of one cell to ' + M + ' of the next.', mark: of('cell')};
    if (mended) return {t: 'No current anywhere.', w: 'The wires make a complete loop, so look at the lamps. A broken filament is a gap.', mark: of('lamp')};
    return {t: 'No current: there is a gap.', w: 'Start at the + of the cell and follow the path with your finger. Where does it stop?', ends: ends(B)};
  }
  if (P.need.length) {
    if (lv.filter(function (x) { return x != null; }).length < P.need.filter(function (x) { return x; }).length) return {t: 'A lamp is missing.', w: 'There is still a lamp in the tray. The town needs all of them.'};
    var bad = -1; P.need.forEach(function (x, i) { if (bad < 0 && !same(lv[i] || 0, x)) bad = i; });
    if (P.type === 'three' && lv.length === 3 && bad >= 0) return {t: lv[0] < .9 ? 'Lamp 1 is not fully bright.' : 'Look at lamps 2 and 3.', w: lv.every(function (x) { return x > .9; }) ? 'All three have their own path, so all are bright. Which lamps must share a path?' : 'Lamp 1 needs its own path. Lamps 2 and 3 must share one other path.', mark: of('lamp')};
    if (bad >= 0) {
      var b = lv[bad] || 0, k = P.need[bad], who = P.need.length > 1 ? 'Lamp ' + (bad + 1) : 'The lamp', mk = ids.filter(function (i) { return B[i].k === 'lamp' && B[i].n === bad; });
      if (b < .001) { if (P.B[mk[0]] && P.B[mk[0]].blown) return {t: who + ' is still dark.', w: 'Current reaches the other lamps, so the battery works. Compare this path with the bright ones: the wires, then the filament.', mark: mk}; return {t: who + ' is dark.', w: 'No current goes through it. Is its path complete on both sides, or does a wire go around it?', mark: mk, ends: ends(B)}; }
      if (P.type === 'series') return {t: 'They are bright, not dim.', w: 'Each lamp has its own path to the battery, so each gets the full voltage. To share the voltage, put them on <b>one path</b>.', mark: mk};
      if (P.type === 'parallel') return {t: 'Both are dim.', w: 'The lamps are on one path, so they share the voltage. Give lamp 2 its <b>own path</b> to the battery.', mark: mk};
      if (b < k) return {t: who + ' is too dim.', w: of('cell').length > 1 ? 'Look at the cells. Count them, and check that each + joins a ' + M + '.' : P.type === 'cells1' || P.type === 'flip' ? 'One cell gives only 1.5 V. This lamp needs more push.' : 'Something shares its path and takes some of the voltage.', mark: of('cell').length > 1 ? of('cell') : mk}; return {t: who + ' is too bright.', w: 'It gets too much voltage.', mark: mk};
    }
  }
  if (P.one != null) {
    var s = of('switch').filter(function (i) { return !B[i].main; })[0]; if (!s) return {t: 'The new switch is still in the tray.', w: 'Both lamps work, but lamp ' + (P.one + 1) + ' needs its own switch.'};
    var q = levels(P, solve(B, {open: true})), on = q[P.one] > .01, ot = q[1 - P.one] > .01; if (on || !ot) return {t: !on && !ot ? 'It turns off both lamps.' : on && !ot ? 'It controls the wrong lamp.' : 'It does not stop lamp ' + (P.one + 1) + '.', w: !on && !ot ? 'All the current flows through this place. Move the switch past the junction, into the branch of lamp ' + (P.one + 1) + '.' : 'Follow the path of lamp ' + (P.one + 1) + '. The switch must sit in that branch.', mark: [s], demo: true};
  }
  if (P.meter != null) {
    if (!am) return {t: 'The ammeter is still in the tray.', w: 'It must sit in the path, in place of a wire.'}; var A = Math.abs(I[am]), Lp = [0, 1].map(function (n) { return ids.filter(function (i) { return B[i].k === 'lamp' && B[i].n === n; })[0]; }), C = Lp.map(function (i) { return Math.abs(I[i]); });
    if (A < 1e-4) return {t: 'The ammeter reads 0 A.', w: 'No current flows there. Put it in the path of the current.', mark: [am]};
    var hit = P.meter === 'total' ? same(A, C[0] + C[1]) : same(Math.abs(I[am]), C[P.meter]) && Math.abs(solve(B, {skip: B[Lp[P.meter]]})[am] || 0) < 1e-4; if (!hit) return {t: 'It reads ' + num(A) + ' A.', w: P.meter === 'total' ? 'That is the current of one lamp. Move the ammeter to where the paths are joined, near the battery.' : same(A, C[0] + C[1]) ? 'That is the total for both lamps. Move the ammeter into the branch of lamp ' + (P.meter + 1) + '.' : 'That is the other lamp. Follow the branch of lamp ' + (P.meter + 1) + '.', mark: [am]};
  }
  if (P.target) { var T = Math.abs(I[am] || 0); if (Math.abs(T - P.target) > .006) { var Rt = 0, Vt = 0; of('res').concat(of('motor'), of('lamp')).forEach(function (i) { Rt += B[i].R; }); of('cell').forEach(function (i) { Vt += B[i].V; }); return {t: 'The ammeter reads ' + num(T) + ' A.', w: (T > P.target ? 'Too much current. ' : 'Not enough current. ') + (P.type === 'volt' ? 'V = I × R. You need ' + P.target + ' A through ' + Rt + ' Ω. Each cell gives 1.5 V.' : 'The loop now has ' + num(Rt) + ' Ω. R = V ÷ I gives the resistance of the <b>whole loop</b>' + (P.type === 'ohm2' ? '. The motor has some of it already.' : '.')), mark: [am]}; } }
  if (P.fuse) { var fu = of('fuse')[0]; if (!fu) return {t: 'There is no fuse.', w: 'Plain wire would never melt first. Put a fuse in the gap.'}; if (B[fu].A !== P.fuse) return {t: 'It works, but it is not safe.', w: 'The circuit takes ' + num(Math.abs(I[fu])) + ' A. A ' + B[fu].A + ' A fuse lets far more through before it melts, and the wires could get hot. Choose a smaller one.', mark: [fu]}; }
  return null;
}
function nb(t) { return t.replace(/(\d) (?=[AVΩ](?![a-z]))/g, '$1\u00a0'); }
function num(x) { return String(Math.round(x * 100) / 100); }
function ends(B) { var d = {}; Object.keys(B).forEach(function (i) { if (!B[i]) return; var e = EDGES[i]; [e.a, e.b].forEach(function (n, k) { d[n] = (d[n] || 0) + (B[i].k === 'snap' ? 0 : 1); }); }); return Object.keys(d).filter(function (n) { return d[n] === 1; }).map(Number); }
function apply(P, s) { if (s.dial != null) { P.dial.v = s.dial; return; } if (s.cut) { delete P.B[s.id]; return; } if (!s.t) { P.B[s.id].plus = s.plus; return; } place(P, s.id, s.t); if (s.plus) P.B[s.id].plus = s.plus; }
function place(P, id, t) { // a part from the tray goes on an edge; what was there goes back
  var old = P.B[id], p = {k: t.k}; if (old && old.t && old.t.k !== 'wire') old.t.n++; ['V', 'R', 'A'].forEach(function (k) { if (t[k]) p[k] = t[k]; }); p.t = t; if (t.k === 'cell') p.plus = 'b';
  if (t.k === 'lamp') { p.R = t.R || 6; if (old && old.k === 'lamp') { p.n = old.n; p.R = old.R; p.fix = old.fix; } else { var u = Object.keys(P.B).filter(function (i) { return P.B[i] && P.B[i].k === 'lamp'; }).map(function (i) { return P.B[i].n; }); p.n = 0; while (u.indexOf(p.n) >= 0) p.n++; } }
  t.n--; P.B[id] = p; return p;
}

/* ── parts, drawn along an edge 100 long, centre 0,0: a picture or the standard symbol ── */
function mixc(a, b, t) { function h(c, i) { return parseInt(c.substr(1 + 2 * i, 2), 16); } return 'rgb(' + [0, 1, 2].map(function (i) { return Math.round(h(a, i) * (1 - t) + h(b, i) * t); }).join(',') + ')'; }
function cable(a, b, sym, hot) { return sym ? '<path d="M' + a + ' 0H' + b + '" stroke="' + (hot ? '#D8301F' : INK) + '" stroke-width="4.5" stroke-linecap="round"/>' : '<path d="M' + a + ' 0H' + b + '" stroke="' + INK + '" stroke-width="13" stroke-linecap="round"/><path d="M' + a + ' 0H' + b + '" stroke="' + (hot ? '#FF5A3C' : '#2FA39A') + '" stroke-width="7.5" stroke-linecap="round"/>'; }
function pic(p, sym, o) { // o: {on, lv, hot, I, spin}
  o = o || {}; var k = p.k, s = '', c = function (a, b) { return cable(a, b, sym, o.hot); }, S = 'stroke="' + INK + '" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"', lv = Math.min(2, o.lv || 0), f = p.plus === 'a' ? -1 : 1, open = k === 'switch' && (p.main ? !o.on : o.open);
  if (k === 'wire') return c(-50, 50);
  if (k === 'snap') return c(-50, -13) + c(13, 50) + '<path d="M-13-5l8 3-7 4 8 3M13-6l-8 5 7 3-8 4" fill="none" stroke="' + (sym ? INK : '#C9752B') + '" stroke-width="2.4" stroke-linecap="round"/>';
  if (k === 'cell') {
    var many = p.V > 1.6;
    if (sym) { s = many ? c(-50, -22) + c(22, 50) + '<path d="M-22-9V9M12-9V9" stroke="' + INK + '" stroke-width="8"/><path d="M-12-20V20M22-20V20" stroke="' + INK + '" stroke-width="3.6"/><path d="M-9 0H9" stroke="' + INK + '" stroke-width="3" stroke-dasharray="4 4"/>' : c(-50, -7) + c(7, 50) + '<path d="M-7-9V9" stroke="' + INK + '" stroke-width="8"/><path d="M7-21V21" stroke="' + INK + '" stroke-width="3.6"/>'; s += '<path d="M' + (many ? 34 : 20) + '-19v12M' + (many ? 28 : 14) + '-13h12" stroke="#C2261A" stroke-width="3.4" stroke-linecap="round"/>'; }
    else s = c(-50, -30) + c(34, 50) + (many ? '<rect x="-33" y="-22" width="66" height="44" rx="6" fill="' + (o.hot ? '#FF7A55' : '#CDB6F1') + '" ' + S + '/><path d="M8-22h25v44H8z" fill="#FFF6E0" ' + S + '/>' : '<path d="M29-7h7v14h-7z" fill="#C6D0D9" ' + S + '/><rect x="-31" y="-16" width="60" height="32" rx="6" fill="' + (o.hot ? '#FF7A55' : '#F6AC80') + '" ' + S + '/><path d="M6-16h17q6 0 6 6v20q0 6-6 6H6z" fill="#FBE27D" ' + S + '/>') + '<path d="M' + (many ? 20 : 17) + '-7v14M' + (many ? 13 : 10) + ' 0h14" stroke="#C2261A" stroke-width="4" stroke-linecap="round"/><path d="M-21-6v12" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>';
    return '<g transform="scale(' + f + ' 1)">' + s + '</g>';
  }
  if (k === 'switch') return c(-50, -22) + c(22, 50) + (sym ? '' : '<rect x="-31" y="-15" width="62" height="30" rx="8" fill="' + (p.main ? '#F3A69C' : '#ADDCB9') + '" ' + S + '/>') + '<path d="M-20 0L' + (open ? '17-27' : '20 0') + '" stroke="' + INK + '" stroke-width="' + (sym ? 4.5 : 8) + '" stroke-linecap="round"/>' + (sym ? '' : '<path d="M-20 0L' + (open ? '17-27' : '20 0') + '" stroke="#FFF6E0" stroke-width="3" stroke-linecap="round"/>') + '<circle cx="-20" r="5" fill="#fff" ' + S + '/><circle cx="20" r="5" fill="#fff" ' + S + '/>';
  if (k === 'lamp') {
    if (lv > .01) s += '<circle r="' + (34 + 46 * Math.sqrt(lv)) + '" fill="url(#crg)" opacity="' + Math.min(1, .45 + .55 * lv) + '"/>';
    s += c(-50, -20) + c(20, 50); var gl = p.blown && !sym ? '#8E8A93' : lv > .01 ? mixc('#F4E9C4', '#FFD92E', Math.min(1, .25 + lv * .75)) : '#EEF3F6'; s += '<circle r="22" fill="' + gl + '" ' + S + '/>';
    if (sym) return s + '<path d="M-15.5-15.5l31 31M15.5-15.5l-31 31" stroke="' + INK + '" stroke-width="3.6"/>';
    return s + '<circle r="15.5" fill="none" stroke="#fff" stroke-width="2" opacity=".6"/>' + (p.blown ? '<path d="M-20 0h9l4-8 3 7M20 0h-8l-4 8-3-6" fill="none" stroke="' + INK + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M-9 13q8-6 17 1" stroke="#4E4A55" stroke-width="5" opacity=".6" fill="none"/>' : '<path d="M-20 0h8l4-8 5 16 5-16 5 16 4-8h9" fill="none" stroke="' + (lv > .01 ? '#D9480F' : INK) + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>');
  }
  if (k === 'res') return c(-50, -26) + c(26, 50) + '<rect x="-27" y="-11" width="54" height="22" rx="' + (sym ? 0 : 9) + '" fill="' + (sym ? '#fff' : '#E8CFA6') + '" ' + S + '/>' + (sym ? '' : '<path d="M-14-10v20M0-10v20M14-10v20" stroke="#B0713A" stroke-width="5"/>');
  if (k === 'fuse') return c(-50, -26) + c(26, 50) + '<rect x="-27" y="-10" width="54" height="20" rx="' + (sym ? 0 : 5) + '" fill="' + (p.blown ? '#A9A3AE' : '#fff') + '" ' + S + '/>' + (p.blown ? '<path d="M-27 0h17l5 5M27 0H12l-4-5" stroke="' + INK + '" stroke-width="3" fill="none"/>' : '<path d="M-27 0h54" stroke="' + INK + '" stroke-width="3"/>') + (sym ? '' : '<path d="M-27-10h9v20h-9zM18-10h9v20h-9z" fill="#C6D0D9" ' + S + '/>');
  if (k === 'motor') return c(-50, -22) + c(22, 50) + '<circle r="22" fill="' + (sym ? '#fff' : '#A6CBEE') + '" ' + S + '/>' + (sym ? '' : '<g class="cr-spin"><path d="M0 0C-9-17 9-17 0 0C17-9 17 9 0 0C9 17-9 17 0 0C-17 9-17-9 0 0" fill="#FFF6E0" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/></g>');
  if (k === 'amm') return c(-50, -22) + c(22, 50) + '<circle r="22" fill="#fff" ' + S + '/>' + (sym ? '' : '<circle r="17" fill="#E1F5F3"/>');
  return '';
}
function win(x, y, w, h, lv, round) { var on = lv > .01; return (on ? '<circle cx="' + (x + w / 2) + '" cy="' + (y + h / 2) + '" r="' + (34 + w * 1.3 * Math.sqrt(Math.min(1, lv))) + '" fill="url(#crg)" opacity="' + (.35 + .6 * Math.min(1, lv)) + '"/>' : '') + '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (round || 3) + '" fill="' + (on ? mixc('#8A6A4A', '#FFE36B', Math.min(1, .3 + lv * .7)) : '#26305E') + '"/><path d="M' + (x + w / 2) + ' ' + y + 'v' + h + 'M' + x + ' ' + (y + h * .5) + 'h' + w + '" stroke-width="3"/>'; }
function house(kind, lv, tone) { // the building of this round, base at 0,0
  var t = L.tones[tone], a = lv[0] || 0, b = lv[1] || 0, c = lv[2] || 0, s = '';
  if (kind === 'light') s = (a > .01 ? '<path d="M0-352L-520-452V-262zM0-352L520-452V-262z" fill="#FFF3A6" stroke="none" opacity="' + (.12 + .4 * Math.min(1, a)) + '"/>' : '') + '<path d="M-60 0L-36-300h72L60 0z" fill="#FFF6E0"/><path d="M-55-62l-5 62h120l-5-62zM-45-186l-5 62h100l-5-62zM-36-300l-4 52h80l-4-52z" fill="' + t.wash + '"/><path d="M-52-300h104v-14h-104z" fill="#C6D0D9"/>' + win(-28, -376, 56, 60, a, 4) + '<path d="M-40-376h80L0-420z" fill="#E4695A"/><circle cy="-424" r="6" fill="#FBE27D"/>' + win(-14, -170, 28, 36, b, 14) + '<path d="M-18 0v-42q18-22 36 0V0z" fill="#7A4A17"/>';
  if (kind === 'house') s = '<path d="M-120 0v-210h240V0z" fill="' + t.soft + '"/><path d="M-140-200L0-330l140 130z" fill="' + t.ink + '"/><path d="M62-268v-56h34v88z" fill="#D9B992"/>' + win(-96, -176, 72, 70, a) + win(24, -176, 72, 70, b) + win(-22, -272, 44, 40, c, 20) + '<path d="M-28 0v-82q28-26 56 0V0z" fill="#7A4A17"/><circle cx="16" cy="-38" r="4" fill="#FBE27D"/>' + win(-104, -80, 44, 44, c) + win(60, -80, 44, 44, c);
  if (kind === 'shop') s = '<path d="M-124 0v-290h248V0z" fill="' + t.wash + '"/><path d="M-134-290h268v-22h-268z" fill="' + t.ink + '"/>' + win(-104, -106, 118, 80, a) + win(-92, -266, 62, 66, b) + win(30, -266, 62, 66, c) + '<path d="M-130-164h260l12 46h-284z" fill="#FFF6E0"/><path d="M-78-164h52l0 46h-60zM26-164h52l8 46h-60z" fill="#E4695A"/><path d="M36 0v-94h62V0z" fill="#7A4A17"/><path d="M46-84h42v36h-42z" fill="#A6CBEE"/>';
  if (kind === 'tower') s = '<path d="M-116 0v-150h232V0z" fill="' + t.soft + '"/><path d="M-126-150h252l-22-34h-208z" fill="' + t.ink + '"/><path d="M-46-150v-170h92v170z" fill="' + t.wash + '"/><path d="M-58-320L0-416l58 96z" fill="' + t.ink + '"/>' + (a > .01 ? '<circle cy="-262" r="96" fill="url(#crg)"/>' : '') + '<circle cy="-262" r="36" fill="' + (a > .01 ? mixc('#8A6A4A', '#FFE36B', Math.min(1, .3 + a * .7)) : '#26305E') + '"/><path d="M0-262v-22M0-262l14 10" stroke-width="5"/>' + win(-96, -112, 54, 62, b) + win(42, -112, 54, 62, c) + '<path d="M-24 0v-76q24-24 48 0V0z" fill="#7A4A17"/>';
  if (kind === 'mill') s = '<path d="M-78 0L-50-230h100L78 0z" fill="#FFF6E0"/><path d="M-58-226q58-88 116 0z" fill="' + t.ink + '"/>' + win(-22, -168, 44, 48, a, 20) + '<path d="M-22 0v-64q22-22 44 0V0z" fill="#7A4A17"/><g class="cr-mill" data-y="-246" transform="translate(0 -246)">' + [0, 90, 180, 270].map(function (d) { return '<g transform="rotate(' + (d + 20) + ')"><path d="M0 0V-150" stroke-width="7"/><path d="M4-44h34v-102H4z" fill="' + t.wash + '"/><path d="M4-78h34M4-112h34" stroke-width="3"/></g>'; }).join('') + '<circle r="12" fill="#FBE27D"/></g>';
  return '<g stroke="' + INK + '" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round" fill="none">' + s.replace(/(<circle[^>]*url\(#crg\)[^>]*?)(\/>)/g, '$1 stroke="none"$2') + '</g>';
}
var GLOW = '<radialGradient id="crg"><stop offset="0" stop-color="#FFE14A" stop-opacity=".95"/><stop offset=".45" stop-color="#FFC93C" stop-opacity=".42"/><stop offset="1" stop-color="#FFC93C" stop-opacity="0"/></radialGradient>';
function night(W, H, hy) { // sky, sea and hills; hy: ground line
  var r = L.rng('night'), s = '<defs>' + GLOW + '</defs>'; for (var i = 0; i < 70; i++) s += '<circle cx="' + r.int(-560, W + 560) + '" cy="' + r.int(-300, hy * .8) + '" r="' + (1 + r() * 2.2).toFixed(1) + '" fill="#FFF6D2" opacity="' + (.35 + r() * .6).toFixed(2) + '"/>';
  return s + '<path d="M-600 ' + (hy - 70) + 'Q-300 ' + (hy - 150) + ' 0 ' + (hy - 80) + 'T' + W * .5 + ' ' + (hy - 90) + 'T' + (W + 600) + ' ' + (hy - 100) + 'V' + (H + 700) + 'H-600z" fill="#4B4A9E"/><path d="M-600 ' + (hy - 16) + 'Q-200 ' + (hy - 60) + ' ' + W * .2 + ' ' + (hy - 12) + 'T' + W * .7 + ' ' + hy + 'T' + (W + 600) + ' ' + (hy - 20) + 'V' + (H + 700) + 'H-600z" fill="#2F6E74" stroke="' + INK + '" stroke-width="4"/>';
}
function moon(x, y, k) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')"><circle r="74" fill="#FFF3C4" opacity=".14"/><circle r="40" fill="#FFF3C4" stroke="' + INK + '" stroke-width="4"/><circle cx="-12" cy="-10" r="8" fill="#EBD48F"/><circle cx="13" cy="8" r="11" fill="#EBD48F"/><circle cx="-10" cy="18" r="5" fill="#EBD48F"/></g>'; }
function cottage(x, y, k, on, tn) { var t = L.tones[tn]; return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round">' + (on ? '<circle cy="-16" r="46" fill="url(#crg)" stroke="none"/>' : '') + '<path d="M-17 0v-28h34V0z" fill="' + (on ? t.soft : mixc(t.wash, '#2A2F6B', .55)) + '"/><path d="M-23-26L0-48l23 22z" fill="' + (on ? t.ink : mixc(t.ink, '#1D2456', .5)) + '"/><path d="M-7-20h14v13h-14z" fill="' + (on ? '#FFE36B' : '#1D2456') + '" stroke-width="3"/></g>'; }

function start(g) {
  var wide = g.wide, S = wide ? 122 : 86, X0 = wide ? 462 : 38, Y0 = wide ? 58 : 186, u = S / 130, plan = PLAN[g.level], N = plan.length, n = 0, bad = [], P, B, cur, on = false, open2 = false, I = {}, busy = true, slips = 0, step = 0, sym = g.level !== 'bronze', marks = [], tips = [], trav = {}, shock = 0, puffs = [], done = false, touched = false, lv = [], spin = 0, tone = 'pink', cursor = null, ref = 1, seeds = plan.map(function () { return g.rng.int(1, 1e9); }), tones = g.rng.shuffle(['pink', 'teal', 'orange', 'green', 'purple', 'yellow', 'blue', 'red']), litN = 0;
  var sky = g.svg(night(g.W, g.H, wide ? 506 : 132) + moon(wide ? 66 : 36, wide ? 74 : 34, wide ? 1 : .5) + '<g class="town"></g><g class="house"></g>'), town = sky.querySelector('.town'), home = sky.querySelector('.house');
  var bd = wide ? [400, 8, 612, 466] : [6, 142, 408, 346], sv = g.svg('<rect x="' + bd[0] + '" y="' + bd[1] + '" width="' + bd[2] + '" height="' + bd[3] + '" rx="' + 26 * u + '" fill="#C79B5E" stroke="' + INK + '" stroke-width="4"/><rect x="' + (bd[0] + 11 * u) + '" y="' + (bd[1] + 11 * u) + '" width="' + (bd[2] - 22 * u) + '" height="' + (bd[3] - 22 * u) + '" rx="' + 18 * u + '" fill="#CDD2F6" stroke="' + INK + '" stroke-width="3"/><g class="b"></g>'), board = sv.querySelector('.b'), cv = g.canvas('cr-top'), x = cv.ctx, over = g.svg('', 'cr-top');
  var tray = g.div('cr-tray', '', wide ? 1040 : 6, wide ? 10 : 494, wide ? 154 : 408), ctl = g.div('cr-ctl', '', wide ? 400 : 6, wide ? 500 : 574, wide ? 612 : 408, 66);
  function pt(nd) { return {x: X0 + nd % 5 * S, y: Y0 + Math.floor(nd / 5) * S}; }
  function mid(id) { var e = EDGES[id], a = pt(e.a); return {x: a.x + (e.h ? S / 2 : 0), y: a.y + (e.h ? 0 : S / 2)}; }

  function next() {
    if (n >= N) return g.end({line: 'You lit ' + N + ' buildings, ' + (N - bad.length) + ' of them first time. The whole town is bright again.'});
    var t = plan[n]; P = make(t[0], L.rng('c' + seeds[n]), t[1]); B = P.B; var Q = make(t[0], L.rng('c' + seeds[n]), t[1]); Q.sol.forEach(function (s) { apply(Q, s); }); var q = solve(Q.B); ref = Math.max.apply(0, Object.keys(q).map(function (i) { return Math.abs(q[i]); }));
    slips = 0; done = false; g.dots(n, N, bad); board0();
  }
  function reset() { if (busy || g.paused) return; P = make(plan[n][0], L.rng('c' + seeds[n]), plan[n][1]); B = P.B; g.sfx('whoosh'); board0(); }
  function board0() { // the board as this round starts
    step = 0; touched = false; marks = []; tips = []; on = open2 = false; I = {}; tone = tones[n % 8]; cur = P.snip ? null : P.tray[0] || null; cursor = null; busy = false;
    g.say(P.say); tools(); draw(); if (P.demo) fire(true);
  }
  function parts(k) { return Object.keys(B).filter(function (i) { return B[i] && B[i].k === k; }); }
  function power(v) { on = v; I = v ? solve(B, {open: open2}) : {}; lv = v ? levels(P, I) : []; if (shorted(B, I)) lv = []; var L_ = parts('lamp'), mx = Math.max.apply(0, L_.map(function (i) { return B[i].R; })); L_.forEach(function (i) { if (lv[B[i].n]) lv[B[i].n] *= Math.sqrt(mx / B[i].R); }); }

  /* ── the board ── */
  function label(id, t, col) { // always inside the loop, never on the frame
    var e = EDGES[id], m = mid(id), f = wide ? 20 : 15, a = 'middle', X = m.x, Y, up = e.h && e.r > 0; if (e.h) Y = m.y + (up ? (B[id].k === 'switch' ? -42 : -31) : 45) * u + (up || wide ? 0 : 3); else { var rt = e.c < 2 || e.c === 2 && B['v1' + e.r] && B['v1' + e.r].k !== 'wire'; X += (rt ? 32 : -32) * u; a = rt ? 'start' : 'end'; Y = m.y + 6 - (t.length - 1) * f * .55; }
    return t.map(function (z, i) { return '<text x="' + X + '" y="' + (Y + (up ? i - t.length + 1 : i) * f * 1.1) + '" font-size="' + f + '" font-weight="700" text-anchor="' + a + '" fill="' + (col || INK) + '" stroke="#CDD2F6" stroke-width="6" paint-order="stroke" stroke-linejoin="round">' + z + '</text>'; }).join(''); }
  function draw() {
    var s = '', tx = '', hot = on && shorted(B, I), k = S / 100, id, deg = {};
    for (id in EDGES) { var e = EDGES[id], a = pt(e.a), b = pt(e.b); if (!B[id]) s += '<path d="M' + a.x + ' ' + a.y + 'L' + b.x + ' ' + b.y + '" stroke="#8E95CF" stroke-width="' + 3 * u + '" stroke-dasharray="3 9" stroke-linecap="round"/>'; else [e.a, e.b].forEach(function (z) { deg[z] = (deg[z] || 0) + 1; }); }
    if (P.hole && !B[P.hole]) { var h = mid(P.hole); s += '<circle class="cr-p" cx="' + h.x + '" cy="' + h.y + '" r="' + 34 * u + '" fill="#FFF6D2" stroke="' + INK + '" stroke-width="3" stroke-dasharray="7 6"/><text x="' + h.x + '" y="' + (h.y + 9 * u) + '" font-size="' + 28 * u + '" font-weight="700" text-anchor="middle" fill="' + INK + '">?</text>'; }
    for (var i = 0; i < 20; i++) { var q = pt(i); if (!deg[i]) s += '<circle cx="' + q.x + '" cy="' + q.y + '" r="' + 5.5 * u + '" fill="#8E95CF"/>'; }
    Object.keys(B).sort(function (a, b) { return (B[a] && B[a].k === 'wire' ? 0 : 1) - (B[b] && B[b].k === 'wire' ? 0 : 1); }).forEach(function (id) {
      var p = B[id]; if (!p) return; var m = mid(id), e = EDGES[id], hh = hot && Math.abs(I[id] || 0) > 60, l = p.k === 'lamp' ? on && lv[p.n] || 0 : 0, t = [];
      s += '<g transform="translate(' + m.x + ' ' + m.y + ') rotate(' + (e.h ? 0 : 90) + ') scale(' + k + ')">' + pic(p, sym, {on: on, open: open2, lv: l, hot: hh}) + '</g>';
      if ((p.k === 'amm' || p.k === 'motor') && (sym || p.k === 'amm')) s += '<text x="' + m.x + '" y="' + (m.y + 8 * k) + '" font-size="' + 23 * k + '" font-weight="700" text-anchor="middle" fill="' + INK + '">' + (p.k === 'amm' ? 'A' + (p.n || '') : 'M') + '</text>';
      if (p.k === 'lamp') { if (P.need.length > 1) t.push(wide ? 'lamp ' + (p.n + 1) : 'L' + (p.n + 1)); if (P.V || P.type === 'amm' || P.type === 'ohm') t.push(p.R + ' Ω'); } if (p.k === 'cell') t.push(num(p.V) + ' V'); if (p.k === 'res' || p.k === 'motor') t.push(p.R + ' Ω'); if (p.k === 'fuse') t.push(p.A + ' A'); if (p.k === 'switch' && p.main && !on) t.push('open');
      if (p.k === 'amm') t = [on ? (hot ? 'off scale' : num(Math.abs(I[id] || 0)) + ' A') : P.read && P.read[id] != null ? num(P.read[id]) + ' A' : p.ask ? '? A' : P.target && !p.ask ? 'needs ' + P.target + ' A' : '0 A']; if (t.length) tx += label(id, t, p.k === 'amm' ? '#A4460A' : INK);
    });
    for (i in deg) if (deg[i] > 2) { q = pt(+i); s += '<circle cx="' + q.x + '" cy="' + q.y + '" r="' + (sym ? 7 : 10) * u + '" fill="' + INK + '"/>' + (sym ? '' : '<circle cx="' + q.x + '" cy="' + q.y + '" r="' + 5 * u + '" fill="#FBE27D"/>'); }
    marks.forEach(function (id) { var m = mid(id); s += '<circle class="cr-p" cx="' + m.x + '" cy="' + m.y + '" r="' + 43 * u + '" fill="none" stroke="#C2261A" stroke-width="4" stroke-dasharray="10 7"/>'; });
    tips.forEach(function (z) { var m = pt(z); s += '<circle class="cr-p" cx="' + m.x + '" cy="' + m.y + '" r="' + 21 * u + '" fill="none" stroke="#C2261A" stroke-width="4.5"/>'; });
    if (cursor) { q = mid(cursor); s += '<circle cx="' + q.x + '" cy="' + q.y + '" r="' + 46 * u + '" fill="none" stroke="#1F6FB2" stroke-width="4"/>'; }
    board.innerHTML = s + tx; scene();
    over.innerHTML = hot ? '<g transform="translate(' + (bd[0] + bd[2] / 2) + ' ' + (Y0 + S * 1.5) + ') scale(' + (wide ? 1.15 : .8) + ')"><g class="cr-p"><path d="M0-78L82 62H-82z" fill="#FFD92E" stroke="' + INK + '" stroke-width="9" stroke-linejoin="round"/><path d="M6-42L-20 14H0L-8 48L24-8H4z" fill="' + INK + '"/></g></g>' : '';
  }
  function scene() {
    var k = wide ? 1.1 : .29, l = P.motor && P.build === 'mill' ? [on && !shorted(B, I) && lv.length ? lv[0] : done ? 1 : 0] : [0, 1, 2].map(function (i) { var has = i < P.need.length; return on && has ? lv[i] || 0 : done ? Math.min(1, lv[0] || 1) : 0; }); if (P.build === 'light' && P.target) l = [on && Math.abs(I[parts('amm')[0]] || 0) > .001 && !shorted(B, I) ? Math.min(1, Math.abs(I[parts('amm')[0]]) / P.target) : done ? 1 : 0, 0, 0];
    home.innerHTML = '<g transform="translate(' + (wide ? 200 : 210) + ' ' + (wide ? 504 : 134) + ') scale(' + k + ')">' + house(P.build, l, tone) + '</g>'; home._k = null;
    var s = ''; for (var i = 0; i < N; i++) s += wide ? cottage(30 + i * 48, 574 + (i % 2) * 8, .84, i < litN, tones[i % 8]) : cottage(i < 4 ? 22 + i * 36 : 290 + (i - 4) * 36, 132 + (i % 2) * 3, .62, i < litN, tones[i % 8]); town.innerHTML = s;
  }
  function tools() {
    var h = ''; if (P.dial) { h = '<div class="cr-dial"><b>' + P.dial.name.replace('the ammeter', 'Ammeter') + '</b><button type="button" class="llg-key" data-n="1" aria-label="more"' + (busy ? ' disabled' : '') + '>+</button><span>' + num(P.dial.v) + ' A</span><button type="button" class="llg-key" data-n="-1" aria-label="less"' + (busy ? ' disabled' : '') + '>' + M + '</button></div>'; }
    else h = P.tray.map(function (t, i) { var nm = {wire: 'Wire', lamp: t.R ? t.R + ' Ω' : 'Lamp', cell: 'Cell', switch: 'Switch', amm: 'Ammeter', res: t.R + ' Ω', fuse: t.A + ' A fuse'}[t.k]; return '<button type="button" class="cr-it' + (t.n < 1 ? ' used' : '') + '" data-t="' + i + '" aria-pressed="' + (cur === t) + '"' + (busy ? ' disabled' : '') + '><svg viewBox="-46 -30 92 60">' + pic({k: t.k, plus: 'b', V: t.V, main: false}, sym, {}) + (t.k === 'amm' ? '<text y="8" font-size="23" font-weight="700" text-anchor="middle" fill="' + INK + '">A</text>' : '') + '</svg><span>' + nm + (t.n < 100 && t.n > 1 ? ' ×' + t.n : '') + '</span></button>'; }).join('') + '<button type="button" class="cr-it" data-cut aria-pressed="' + (cur === 'cut') + '"' + (busy ? ' disabled' : '') + '><svg viewBox="0 0 60 40"><g fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"><path d="M20 27L46 8M20 13L46 32"/><circle cx="14" cy="30" r="6" fill="#F3A69C"/><circle cx="14" cy="10" r="6" fill="#F3A69C"/></g></svg><span>Take off</span></button>';
    tray.innerHTML = h; ctl.innerHTML = '<button type="button" class="llg-key cr-sym" data-sym>' + (wide ? sym ? 'Show pictures' : 'Show symbols' : sym ? 'Pictures' : 'Symbols') + '</button><button type="button" class="llg-key cr-sym" data-reset' + (busy ? ' disabled' : '') + '>Reset</button><button type="button" class="llg-key cr-go" data-go' + (busy ? ' disabled' : '') + '><svg viewBox="0 0 24 24"><path d="M13 2L5 14h6l-2 8 9-13h-6z" fill="currentColor"/></svg>Switch on</button>';
    tray.querySelectorAll('[data-t]').forEach(function (b) { var t = P.tray[+b.dataset.t], gh; g.drag(b, {can: function () { return !busy && t.n > 0; }, move: function (p) { if (!gh) gh = g.div('cr-gh', b.querySelector('svg').outerHTML); gh.style.left = p.x + 'px'; gh.style.top = p.y + 'px'; }, end: function (p, moved) { if (gh) gh.remove(); gh = null; if (!moved) return; hush = Date.now(); cur = t; var id = near(p, .55); if (id) put(id, t); tools(); }}); });
  }
  var hush = 0;
  function near(p, d) { var best = null, m = d * S; for (var id in EDGES) { var e = EDGES[id], a = pt(e.a), t = Math.max(.12, Math.min(.88, ((e.h ? p.x - a.x : p.y - a.y)) / S)), q = Math.hypot(p.x - a.x - (e.h ? t * S : 0), p.y - a.y - (e.h ? 0 : t * S)); if (q < m) { m = q; best = id; } } return best; }

  /* ── what the player can do ── */
  function changed() { touched = true; marks = []; tips = []; if (on) power(false); g.say(P.say); draw(); tools(); }
  function put(id, t) {
    if (busy || g.paused) return; var p = B[id]; if (P.type === 'short' && !p) { g.say('Take the extra wire off. You need no new wire.'); g.sfx('bump'); return; }
    if (t.n < 1) { g.say('There are none left in the tray.'); g.sfx('bump'); return; }
    if (p && p.fix) { if (t.k === 'lamp' && p.k === 'lamp') { if (!p.blown) { slips++; g.no(); g.say('This filament is whole. That lamp works.'); return; } } else { g.say('That part is bolted on.'); g.sfx('bump'); return; } }
    if (p && p.k === 'wire' && t.k === 'wire') return; if (t.k !== 'wire') g.sfx('pop'); else g.sfx('tick'); place(P, id, t); if (t.n < 1 && P.tray.length > 1 && t.k !== 'wire') cur = P.tray.filter(function (z) { return z.n > 0; })[0] || cur; changed();
  }
  function flip(id) { if (busy || g.paused) return; B[id].plus = B[id].plus === 'a' ? 'b' : 'a'; g.sfx('whoosh'); changed(); }
  function cut(id) { if (busy || g.paused) return; var p = B[id]; if (!p) return; if (p.fix || p.k === 'wire' && P.type !== 'short' && !P.tray.some(function (t) { return t.k === 'wire'; })) { g.say(p.fix ? 'That part is bolted on.' : 'The wires are fine. Look at the empty place.'); g.sfx('bump'); return; } if (p.t && p.t.k !== 'wire') p.t.n++; delete B[id]; g.sfx('pop'); changed(); }
  function tap(id) { var p = B[id]; if (cur === 'cut') return cut(id); if (p && p.main) return fire(); if (p && p.k === 'cell' && !(cur && cur.k === 'cell' && !p.V)) return flip(id); if (p && p.k === 'wire' && (!cur || cur.k === 'wire')) return cur ? cut(id) : g.say('Choose a tool first.'); if (cur) put(id, cur); else g.say('Choose a tool first.'); }
  function turn(d) { if (busy || !P.dial) return; P.dial.v = Math.max(0, Math.min(P.dial.max, P.dial.v + d * P.dial.step)); g.sfx('tick'); touched = true; if (on) { power(false); draw(); } tools(); }

  function fire(demo) {
    if (busy || g.paused) return; busy = true; marks = []; tips = []; open2 = false; trav = {}; power(true); var j = demo ? null : judge(P), hot = shorted(B, I); if (hot) { shock = 1.5; g.sfx('bump'); } else g.sfx('up'); draw(); tools();
    var T = g.still ? 500 : 1000; g.wait(T * (hot ? 1.5 : 1)).then(function () { if (j && j.melt) { B[j.melt].blown = true; power(true); g.sfx('bump'); draw(); return g.wait(T); } if (!demo && P.one != null && !hot && (!j || j.demo)) { return g.wait(T * .4).then(function () { open2 = true; power(true); g.say('Now the new switch opens…'); g.sfx('tick'); draw(); return g.wait(T * 1.6); }); } return g.wait(T * .5); }).then(function () {
      if (demo) { if (hot) power(false); busy = false; draw(); tools(); return; }
      if (!j) return won(); if (touched || !P.demo) slips++; g.no(); marks = j.mark || []; tips = j.ends || []; if (hot) power(false); draw();
      return g.feedback({ok: false, title: nb(j.t), why: nb(j.w), next: 'Try again'}).then(function () { if (j.melt) delete B[j.melt].blown; open2 = false; power(false); busy = false; g.say(P.say); draw(); tools(); });
    });
  }
  function won() {
    var ok = slips === 0; if (!ok) bad.push(n); done = true; open2 = false; power(true); litN = n + 1; g.say('Light!'); draw(); g.log({ok: ok, q: P.q, a: P.a, why: P.why, skill: P.type}); g.ok(wide ? 200 : 210, wide ? 210 : 80, 'Light!');
    g.wait(g.still ? 500 : 1300).then(function () { return g.feedback({ok: true, title: nb(P.good[0]), why: nb(P.good[1]), next: n === N - 1 ? 'Finish' : 'Next building'}); }).then(function () { n++; next(); });
  }

  g.on(tray, 'click', function (ev) { var b = ev.target.closest('button'); if (!b || busy || g.paused) return; if (b.dataset.n) return turn(+b.dataset.n); if (b.dataset.t && Date.now() - hush < 80) return; cur = 'cut' in b.dataset ? 'cut' : P.tray[+b.dataset.t]; g.sfx('tick'); g.say(cur === 'cut' ? 'Tap a wire or part to take it off.' : cur.k === 'wire' ? 'Drag from peg to peg, or tap a gap.' : 'Tap the board to put it there.'); tools(); });
  g.on(ctl, 'click', function (ev) { var b = ev.target.closest('button'); if (!b) return; if ('sym' in b.dataset) { sym = !sym; g.sfx('tick'); draw(); tools(); } else if ('reset' in b.dataset) reset(); else fire(); });
  var last = null, from = null;
  g.drag(sv, {can: function () { return !busy && !P.dial; }, start: function (p) { cursor = null; last = peg(p, .5); from = near(p, .4); }, move: function (p, p0) {
    if (cur && cur.k === 'wire' && P.tray.indexOf(cur) >= 0 && last != null && Math.hypot(p.x - p0.x, p.y - p0.y) > 12) { var q = peg(p, .36); if (q != null && q !== last) { var a = pt(last), b = pt(q), d = Math.round((Math.abs(a.x - b.x) + Math.abs(a.y - b.y)) / S); if (d === 1) { var id = edge(last, q); if (!B[id] || B[id].k === 'snap') put(id, cur); } last = q; } }
  }, end: function (p, moved, p0) { if (!moved || Math.hypot(p.x - p0.x, p.y - p0.y) < 12) { var id = near(p, .4); if (id) tap(id); return; } var q = from && B[from], to = near(p, .45); if (q && !q.fix && q.k !== 'wire' && q.t && to && to !== from && !(B[to] && B[to].k !== 'wire') && !busy) { B[to] = q; delete B[from]; g.sfx('pop'); changed(); } }}); sv.style.cursor = 'pointer';
  function peg(p, d) { var c = Math.round((p.x - X0) / S), r = Math.round((p.y - Y0) / S); return c < 0 || c > 4 || r < 0 || r > 3 || Math.hypot(p.x - X0 - c * S, p.y - Y0 - r * S) > d * S ? null : r * 5 + c; }
  g.key = function (k, e) {
    if (P.dial && /^Arrow(Up|Down|Left|Right)$/.test(k)) { e.preventDefault(); return turn(/Up|Right/.test(k) ? 1 : -1); } var d = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]}[k];
    if (d) { e.preventDefault(); if (!cursor) cursor = 'h11'; else { var m = mid(cursor), b = null, s = 1e9; for (var id in EDGES) { var q = mid(id), a = (q.x - m.x) * d[0] + (q.y - m.y) * d[1], o = Math.abs((q.x - m.x) * d[1]) + Math.abs((q.y - m.y) * d[0]); if (a > 5 && a + 2 * o < s) { s = a + 2 * o; b = id; } } if (b) cursor = b; } draw(); }
    else if ((k === 'Enter' || k === ' ') && cursor && e.target.tagName !== 'BUTTON') { e.preventDefault(); tap(cursor); } else if (k === 's') fire(); else if (/^[1-6]$/.test(k) && !P.dial && !busy) { cur = P.tray[+k - 1] || 'cut'; tools(); }
  };

  /* ── moving charge: conventional current, + to −. Dots keep their spacing; more current means faster dots ── */
  var HIDE = {cell: .32, amm: .24, motor: .24, res: .28, switch: .1};
  g.loop(function (dt) {
    x.clearRect(0, 0, g.W, g.H); var hot = on && shorted(B, I), sp = S / 4;
    if (on) Object.keys(I).forEach(function (id) {
      var i = I[id], p = B[id]; if (!p || Math.abs(i) < 1e-3) return; var e = EDGES[id], a = pt(i > 0 ? e.a : e.b), s = i > 0 ? 1 : -1, v = hot ? (Math.abs(i) > 60 ? 420 : 0) : Math.abs(i) / ref * 95; trav[id] = ((trav[id] || 0) + (g.still ? 0 : v * u * dt)) % sp;
      for (var d = trav[id]; d < S; d += sp) { if (Math.abs(d / S - .5) < (HIDE[p.k] || 0)) continue; var X = a.x + (e.h ? s * d : 0), Y = a.y + (e.h ? 0 : s * d); x.beginPath(); x.arc(X, Y, (sym ? 7 : 6.2) * u, 0, 7); x.fillStyle = hot ? '#FFF3C4' : '#FFDF3A'; x.fill(); x.lineWidth = 2.4 * u; x.strokeStyle = INK; x.stroke(); }
    });
    if (shock > 0) { shock -= dt; if (!g.still && Math.random() < .5) { var c = parts('cell')[0], m = mid(c); puffs.push({x: m.x + (Math.random() - .5) * 40, y: m.y, r: 8, a: .8}); } if (hot) { x.fillStyle = 'rgba(255,70,40,' + (.1 + .08 * Math.sin(shock * 18)) + ')'; x.fillRect(bd[0], bd[1], bd[2], bd[3]); } }
    puffs = puffs.filter(function (f) { f.y -= 60 * dt; f.r += 22 * dt; f.a -= .8 * dt; if (f.a <= 0) return false; x.beginPath(); x.arc(f.x, f.y, f.r * u, 0, 7); x.fillStyle = 'rgba(70,64,84,' + f.a + ')'; x.fill(); return true; });
    var mo = parts('motor')[0]; if (on && mo && !hot && !g.still) { spin += dt * Math.min(400, Math.abs(I[mo] || 0) / ref * 240); board.querySelectorAll('.cr-spin').forEach(function (e) { e.setAttribute('transform', 'rotate(' + spin * 2 + ')'); }); }
    var ml = home.querySelector('.cr-mill'); if (ml) ml.setAttribute('transform', 'translate(0 ' + ml.dataset.y + ') rotate(' + spin + ')');
  });
  g.bot = function (wrong) {
    if (busy) return false; if (wrong) { fire(); return true; } var s = P.sol[step]; if (!s) { if (!on && judge(P)) { reset(); return true; } fire(); return true; } step++;
    if (s.dial != null) { while (P.dial.v < s.dial) turn(1); } else if (s.cut) cut(s.id); else if (!s.t) flip(s.id); else { put(s.id, s.t); if (s.plus && B[s.id].plus !== s.plus) flip(s.id); } return true;
  };
  g._cr = {get P() { return P; }, get busy() { return busy; }, mid: mid, pt: pt};
  next();
}
document.head.appendChild(L.h('style', '', '.cr-top{pointer-events:none}@keyframes crp{50%{opacity:.35}}.cr-p{animation:crp .9s ease-in-out infinite}.cr-tray{display:flex;flex-direction:column;gap:9px}.cr-it{display:grid;justify-items:center;padding:4px 8px 6px;border:3px solid #1F2A2E;border-radius:16px;background:#FFF6E0;box-shadow:0 4px 0 #1F2A2E;cursor:grab;touch-action:none}.cr-it svg{width:92px;height:54px;overflow:hidden}.cr-it span{font-size:19px;font-weight:700;line-height:1}.cr-it[aria-pressed=true]{background:#FFD92E}.cr-it.used{opacity:.5}.cr-ctl{display:flex;align-items:center;justify-content:center;gap:18px}.llg .cr-go{min-height:62px;padding:8px 32px;background:#FFD92E;color:#1F2A2E;font-size:26px!important}.llg .cr-go:hover{background:#FFE773}.cr-go svg{width:28px;height:28px}.cr-gh{position:absolute;z-index:20;width:92px;transform:translate(-50%,-50%);pointer-events:none}.cr-dial{display:grid;justify-items:center;gap:12px;padding:16px 8px;border:3px solid #1F2A2E;border-radius:22px;background:#FFF6E0;box-shadow:0 5px 0 #1F2A2E}.cr-dial b{font:700 24px/1 Fraunces,serif}.cr-dial span{padding:12px 4px;width:122px;border:3px solid #1F2A2E;border-radius:14px;background:#E1F5F3;font:700 30px/1 Fraunces,serif;text-align:center}.cr-dial .llg-key{width:84px;font-size:32px!important}@container (max-width:640px){.cr-tray{flex-direction:row;justify-content:center;gap:5px}.cr-it{flex:1 1 0;min-width:0;max-width:92px;padding:2px 3px 5px;border-radius:13px}.cr-it svg{width:62px;height:40px}.cr-it span{font-size:15px;white-space:nowrap}.cr-ctl{gap:8px}.llg .cr-go{white-space:nowrap}.llg .cr-go{min-height:52px;padding:6px 22px;font-size:21px!important}.cr-sym{padding:5px 12px;min-height:48px;font-size:17px!important}.cr-dial{grid-template-columns:auto auto auto auto;align-items:center;padding:7px 14px;gap:10px}.cr-dial b{font-size:19px}.cr-dial span{width:88px;padding:9px 2px;font-size:22px}.cr-dial .llg-key{width:58px;font-size:26px!important}.cr-dial [data-n="-1"]{order:-1}.cr-dial b{order:-2}}'));

L.game({
  id: 'circuit-rescue', name: 'Circuit Rescue', topic: 'Electric circuits', grades: '6 to 9', time: '10 min', tone: 'yellow',
  goal: 'A storm has put out the lights of the whole town. Repair one circuit in each building and light it again.',
  how: ['Choose a part, then tap the board. Drag from peg to peg to lay wire.', 'Tap a cell to turn it round.', 'Switch on. Watch the dots of charge and fix what goes wrong.'],
  levels: {bronze: 'Loops and faults', silver: 'Series and parallel', gold: 'Current in numbers'}, keys: 'Arrow keys move on the board, Enter puts or turns a part, 1 to 6 choose a tool, S switches on.',
  sky: 'linear-gradient(#141F4B,#38408F 48%,#8C63B4 84%)', start: start, _t: {make: make, solve: solve, judge: judge, apply: apply, PLAN: PLAN, levels: levels},
  cover: function () {
    function w(d) { return '<path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="19" stroke-linejoin="round" stroke-linecap="round"/><path d="' + d + '" fill="none" stroke="#2FA39A" stroke-width="11" stroke-linejoin="round" stroke-linecap="round"/>'; }
    var s = '<svg viewBox="0 0 500 460" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="crs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#141F4B"/><stop offset=".6" stop-color="#4A4699"/><stop offset="1" stop-color="#9A6BB8"/></linearGradient></defs><rect width="500" height="460" fill="url(#crs)"/>' + night(500, 460, 330) + moon(400, 74, .9) + '<g transform="translate(196 336) scale(.7)">' + house('light', [1, 1], 'pink') + '</g>' + cottage(318, 338, 1.25, true, 'orange') + cottage(384, 344, 1.35, true, 'teal') + cottage(88, 340, 1.25, false, 'blue');
    s += w('M130 392H370V436H130z'); [[160, 392], [200, 392], [330, 392], [370, 414], [330, 436], [170, 436], [130, 414]].forEach(function (q) { s += '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="7.5" fill="#FFDF3A" stroke="' + INK + '" stroke-width="3"/>'; });
    return s + '<g transform="translate(260 392) scale(1.15)">' + pic({k: 'lamp', R: 6}, false, {lv: 1}) + '</g><g transform="translate(250 436) scale(1.15)">' + pic({k: 'cell', V: 1.5, plus: 'a'}, false) + '</g></svg>';
  }
});
})();
