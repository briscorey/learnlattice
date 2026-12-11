// Angles generator: every answer recomputed, every diagram measured, every level, the answer checker.
// Verified INDEPENDENTLY of the skill: the question's words ("Angles on a straight line: 40°, x and 75°.", the isosceles
// sentence, "x is vertically opposite 70°", the parallel-lines sentence that says where each angle sits) are read
// here and the answer is worked out here: angle sums, linear equations solved with exact integers, and the parallel
// lines answer from the positions alone (above-right and below-left are one size, above-left and below-right the
// other). Every diagram is measured from its SVG: each angle marker's two ends must lie on drawn lines through its
// centre and the angle between them must be the angle its label says (x as the answer, 2x + 10 at the answer), so
// the pictures are drawn to the right angles; squares only mark a known 90°; isosceles ticks sit on the two equal
// sides; the parallel lines are parallel and carry arrows.
// Run: node tests/worksheets-angles.test.js
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '../static/js/worksheets');
const L = require(path.join(DIR, 'engine.js'));
require(path.join(DIR, 'angles.js'));
const SK = L.skills.angles;

let pass = 0, fail = 0;
const fails = {};
function ok(cond, msg) {
  if (cond) { pass++; return true; }
  fail++; const k = msg.split(':')[0]; fails[k] = (fails[k] || 0) + 1;
  if (fails[k] <= 5 || process.env.ALL) console.log('FAIL', msg);
  return false;
}
const strip = h => String(h).replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/\s+/g, ' ').trim();
const SUMS = { 'Angles on a straight line': 180, 'Angles around a point': 360, 'Angles in a triangle': 180, 'Angles in a quadrilateral': 360 };
// "3x − 15" -> [3, -15]; "x" -> [1, 0]; "40°" -> [0, 40]
function expr(t) {
  let m = t.match(/^(\d+)°$/); if (m) return [0, +m[1]];
  m = t.match(/^(\d*)x(?: ([+−]) (\d+))?$/); if (!m) throw new Error('cannot read the label ' + t);
  return [m[1] ? +m[1] : 1, m[2] ? (m[2] === '+' ? 1 : -1) * m[3] : 0];
}
const list = s => s.replace(/ and /, ', ').split(', ');
// positions: [crossing (0 top), above?, right?]
function where(s) {
  const m = s.match(/^at the (top|bottom) crossing, (above|below) the line, (left|right) of the transversal$/);
  if (!m) throw new Error('cannot read the position ' + s);
  return { top: m[1] === 'top', up: m[2] === 'above', right: m[3] === 'right' };
}
const acute = p => p.up === p.right;       // above-right and below-left are equal (the transversal's angle t)
function relation(a, b) {                   // the one-step fact for two positions at different crossings, or ''
  if (a.up === b.up && a.right === b.right) return 'corr';
  const T = a.top ? a : b, B = a.top ? b : a;
  if (!T.up && B.up) return T.right !== B.right ? 'alt' : 'coint';   // both between the lines
  return '';
}
function readQ(text) {
  let m;
  if ((m = text.match(/^Find x\. (Angles on a straight line|Angles around a point|Angles in a triangle|Angles in a quadrilateral): (.+)\.$/))) {
    const S = SUMS[m[1]], E = list(m[2]).map(expr), a = E.reduce((s, e) => s + e[0], 0), b = E.reduce((s, e) => s + e[1], 0);
    if (a === 1 && E.filter(e => e[0]).length === 1 && E.some(e => e[0] === 1 && !e[1]) && !/\dx/.test(m[2])) {
      const x = S - b; return { kind: m[1].split(' ').pop() === 'line' ? 'line' : m[1].includes('point') ? 'point' : m[1].includes('triangle') ? 'tri' : 'quad', x, S, E, angles: E.map(e => e[0] * x + e[1]), alg: false };
    }
    if ((S - b) % a) throw new Error('x is not whole: ' + text);
    const x = (S - b) / a;
    return { kind: 'alg', sub: m[1], x, S, E, angles: E.map(e => e[0] * x + e[1]), alg: true };
  }
  if ((m = text.match(/^Find x\. Two straight lines cross\. x is (vertically opposite|next to) (\d+)°\.$/)))
    return { kind: 'vert', x: m[1] === 'next to' ? 180 - m[2] : +m[2], a: +m[2], opp: m[1] !== 'next to' };
  if ((m = text.match(/^Find x\. An isosceles triangle: the angle between the equal sides is (\d+)°, and x is a base angle\.$/)))
    return { kind: 'iso', apex: true, T: +m[1], x: (180 - m[1]) / 2 };
  if ((m = text.match(/^Find x\. An isosceles triangle: each base angle is (\d+)°, and x is the angle between the equal sides\.$/)))
    return { kind: 'iso', apex: false, B: +m[1], x: 180 - 2 * m[1] };
  if ((m = text.match(/^Find x( and give a reason| Give a reason for each step)?\.?(?: Give a reason for each step\.)? Two parallel lines are crossed by a transversal\. (.+) is (at the .+?); (.+) is (at the .+?)\.$/))) {
    const p1 = where(m[3]), p2 = where(m[5]), same = acute(p1) === acute(p2), rel = relation(p1, p2);
    if (p1.top === p2.top) throw new Error('both angles at one crossing: ' + text);
    if (m[2] === 'x') throw new Error('x first');
    if (/x/.test(m[2])) {   // algebra: equal or adding to 180
      const e1 = expr(m[2]), e2 = expr(m[4]), a = same ? e1[0] - e2[0] : e1[0] + e2[0], b = same ? e2[1] - e1[1] : 180 - e1[1] - e2[1];
      if (!a || b % a) throw new Error('x is not whole: ' + text);
      return { kind: 'paralg', x: b / a, E: [e1, e2], rel, same };
    }
    const v = +m[2].replace('°', ''), x = same ? v : 180 - v;
    return { kind: /and give a reason/.test(text) ? 'par' : 'par2', x, v, rel, same, p1, p2 };
  }
  throw new Error('unknown question ' + text);
}

// ── measuring a diagram ──
const num = s => +s;
function readSvg(h) {
  const segs = [], marks = [];
  for (const m of h.matchAll(/<line class="wan-ln" x1="([-\d.]+)" y1="([-\d.]+)" x2="([-\d.]+)" y2="([-\d.]+)"\/>/g)) segs.push([[+m[1], +m[2]], [+m[3], +m[4]]]);
  let poly = null;
  const pm = h.match(/<polygon class="wan-ln" points="([^"]+)"\/>/);
  if (pm) { const n = pm[1].split(' ').map(num), V = []; for (let i = 0; i < n.length; i += 2) V.push([n[i], n[i + 1]]); poly = V; V.forEach((v, i) => segs.push([v, V[(i + 1) % V.length]])); }
  for (const m of h.matchAll(/<g class="wan-a wan-(\w)" data-c="([-\d.]+) ([-\d.]+)">(<path[^>]*\/>)(?:<text x="([-\d.]+)" y="([-\d.]+)">([^<]+)<\/text>)?<\/g>/g)) {
    const c = [+m[2], +m[3]], p = m[4];
    let a, b, sq = /wan-sq/.test(p), r;
    const nums = (p.match(/-?\d+(?:\.\d+)?/g) || []).map(num);
    if (sq) { a = [nums[0], nums[1]]; b = [nums[4], nums[5]]; const k = [nums[2], nums[3]]; r = { corner: k }; }
    else { a = [nums[0], nums[1]]; b = [nums[7], nums[8]]; r = { r: nums[2], large: nums[5], sweep: nums[6] }; }
    marks.push({ cls: m[1], c, a, b, sq, ...r, label: m[7] || '', lx: +m[5], ly: +m[6] });
  }
  const ticks = [...h.matchAll(/<line class="wan-tk" x1="([-\d.]+)" y1="([-\d.]+)" x2="([-\d.]+)" y2="([-\d.]+)"\/>/g)].map(m => [(+m[1] + +m[3]) / 2, (+m[2] + +m[4]) / 2]);
  const arrows = (h.match(/class="wan-ar"/g) || []).length;
  const vb = (h.match(/viewBox="([^"]+)"/) || [])[1];
  return { segs, marks, poly, ticks, arrows, vb: vb && vb.split(' ').map(num) };
}
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
function segDist(p, s) {
  const [a, b] = s, dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy;
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l));
  return dist(p, [a[0] + t * dx, a[1] + t * dy]);
}
const dirOf = (c, p) => (Math.atan2(c[1] - p[1], p[0] - c[0]) * 180 / Math.PI + 360) % 360;
function measure(mk) { return ((dirOf(mk.c, mk.b) - dirOf(mk.c, mk.a)) % 360 + 360) % 360; }
// the value a label stands for
function labelValue(t, x) {
  t = t.replace(/^[a-z0-9 +−]+ = /, m => m);   // "x = 55°" -> its value after "="
  const eq = t.match(/^(.+) = (\d+)°$/);
  if (eq) return { v: +eq[2], also: eq[1] === 'x' || eq[1] === 'y' ? null : expr(eq[1]) };
  if (t === 'x') return { v: x };
  const e = expr(t); return { v: e[0] * x + e[1] };
}

let seedR = 24680;
function rnd() { seedR = (seedR * 1103515245 + 12345) % 2147483648; return seedR / 2147483648; }

// ── 1. every answer, every diagram, every level ──
const SEEDS = 150, NQ = 30, stats = {};
let measured = 0, squares = 0;
for (const level of L.LEVELS) {
  const st = stats[level] = { n: 0, kinds: {} };
  for (let s = 0; s < SEEDS; s++) {
    const seed = L.newCode();
    for (const ver of ['A', 'B']) {
      const sh = L.sheet(SK, { seed, level, n: NQ, ver });
      ok(sh.questions.length === NQ, `count: ${sh.code} has ${sh.questions.length} questions`);
      ok(new Set(sh.questions.map(q => q.text)).size === NQ, `duplicate: ${sh.code} repeats a question`);
      for (const q of sh.questions) {
        st.n++;
        const tag = `${level} ${sh.code} Q${q.num} ${q.text} -> ${q.answerText}`;
        let Q;
        try { Q = readQ(q.text); } catch (e) { ok(false, `parse: ${e.message}: ${tag}`); continue; }
        st.kinds[Q.kind] = (st.kinds[Q.kind] || 0) + 1;
        const alg = Q.kind === 'alg' || Q.kind === 'paralg';
        ok(Number.isInteger(Q.x) && Q.x > 0 && Q.x < 360, `value: x = ${Q.x} is not a whole number of degrees: ${tag}`);
        const reason = { corr: 'corresponding', alt: 'alternate', coint: 'co-interior' }[Q.rel];
        const want = alg ? `x = ${Q.x}` : `x = ${Q.x}°` + (Q.kind === 'par' ? ` (${reason} angles)` : '');
        ok(q.answerText === want, `value: printed ${q.answerText}, computed ${want}: ${tag}`);
        ok(strip(q.answerHtml) === q.answerText, `html: the answer html: ${tag}`);
        ok(strip(q.html) === q.text + ' x =', `html: the question words (${strip(q.html)}) differ from the text: ${tag}`);
        ok(/<span class="wan-sr">/.test(q.html) && /<svg[^>]*aria-hidden="true"/.test(q.html), `a11y: the diagram is hidden from screen readers and described in words: ${tag}`);
        if (Q.kind === 'par') ok(!!Q.rel, `par: a one-step question without a one-step fact: ${tag}`);
        if (Q.kind === 'par2') ok(!Q.rel, `par2: a two-step question that is one step: ${tag}`);
        if (Q.angles) ok(Q.angles.every(a => a >= 15 && a < 200), `range: an angle ${Q.angles} too small to draw: ${tag}`);
        if (Q.kind === 'paralg') ok(Q.E.every(e => e[0] * Q.x + e[1] > 0 && e[0] * Q.x + e[1] < 180) && (Q.same ? Q.E[0][0] * Q.x + Q.E[0][1] === Q.E[1][0] * Q.x + Q.E[1][1] : true), `paralg: the angles: ${tag}`);

        // ── the diagram, measured ──
        const qs = q.html.match(/<svg[\s\S]*?<\/svg>/)[0], D = readSvg(qs);
        const sol = q.steps.map(x => L.stepHtml(x)).join(' '), solSvgs = sol.match(/<svg[\s\S]*?<\/svg>/g) || [];
        ok(solSvgs.length === 1, `steps: the worked solution has ${solSvgs.length} diagrams: ${tag}`);
        for (const [which, d] of [['question', D], ['solution', readSvg(solSvgs[0] || '')]]) {
          ok(d.marks.length >= 2, `diagram: ${d.marks.length} angle marks in the ${which}: ${tag}`);
          for (const mk of d.marks) {
            const onA = d.segs.some(sg => segDist(mk.c, sg) < 0.35 && segDist(mk.a, sg) < 0.35), onB = d.segs.some(sg => segDist(mk.c, sg) < 0.35 && segDist(mk.b, sg) < 0.35);
            ok(onA && onB, `diagram: an angle mark at ${mk.c} is not on two drawn lines (${which}): ${tag}`);
            if (!mk.sq) ok(Math.abs(dist(mk.a, mk.c) - mk.r) < 0.3 && Math.abs(dist(mk.b, mk.c) - mk.r) < 0.3 && mk.sweep === 0, `diagram: an arc is not centred on its vertex (${which}): ${tag}`);
            const got = measure(mk);
            if (mk.sq) { squares++; ok(Math.abs(got - 90) < 0.6 && mk.label !== 'x' && mk.cls !== 'x', `diagram: a right-angle square on a ${got.toFixed(1)}° angle or on x (${which}): ${tag}`); }
            if (!mk.label) continue;
            let lv; try { lv = labelValue(mk.label, Q.x); } catch (e) { ok(false, `diagram: label ${mk.label}: ${tag}`); continue; }
            measured++;
            ok(Math.abs(got - lv.v) < 0.6, `diagram: the angle labelled ${mk.label} is drawn ${got.toFixed(1)}° (${which}): ${tag}`);
            if (lv.also) ok(lv.also[0] * Q.x + lv.also[1] === lv.v, `diagram: ${mk.label} is wrong at x = ${Q.x}: ${tag}`);
            if (which === 'question') ok((mk.label === 'x' || /x/.test(mk.label)) === (mk.cls === 'x'), `diagram: x is not in its own colour: ${tag}`);
            ok(!d.vb || (mk.lx > d.vb[0] && mk.lx < d.vb[0] + d.vb[2] && mk.ly > d.vb[1] && mk.ly < d.vb[1] + d.vb[3]), `diagram: the label ${mk.label} is outside the picture (${which}): ${tag}`);
          }
          // labels never sit on top of each other
          const lb = d.marks.filter(m => m.label);
          for (let i = 0; i < lb.length; i++) for (let j = i + 1; j < lb.length; j++) {
            const w = (lb[i].label.length + lb[j].label.length) * 3.6;
            ok(Math.abs(lb[i].lx - lb[j].lx) >= w || Math.abs(lb[i].ly - lb[j].ly) >= 13, `diagram: labels ${lb[i].label} and ${lb[j].label} overlap (${which}): ${tag}`);
          }
        }
        // what each kind draws
        const lbl = D.marks.map(m => m.label).filter(Boolean);
        if (Q.kind === 'line' || Q.kind === 'point' || Q.kind === 'tri' || Q.kind === 'quad' || Q.kind === 'alg') {
          ok(lbl.length === Q.E.length, `diagram: ${lbl.length} labels for ${Q.E.length} angles: ${tag}`);
          const total = D.marks.reduce((s, m) => s + measure(m), 0);
          ok(Math.abs(total - Q.S) < 1.5, `diagram: the drawn angles add up to ${total.toFixed(1)}°, not ${Q.S}°: ${tag}`);
          if (Q.kind === 'tri' || Q.kind === 'quad' || Q.sub === 'Angles in a triangle') ok(D.poly && D.poly.length === (Q.kind === 'quad' ? 4 : 3), `diagram: the shape has the wrong number of corners: ${tag}`);
        }
        if (Q.kind === 'iso') {
          ok(D.poly && D.poly.length === 3 && D.ticks.length === 2, `iso: a triangle with two tick marks: ${tag}`);
          if (D.poly) {
            const V = D.poly, sides = [0, 1, 2].map(i => [V[i], V[(i + 1) % 3]]);
            const ticked = D.ticks.map(t => sides.findIndex(sg => segDist(t, sg) < 0.4));
            ok(ticked.every(i => i >= 0) && ticked[0] !== ticked[1], `iso: the ticks are not on two sides: ${tag}`);
            const [s1, s2] = ticked.map(i => sides[i]);
            if (s1 && s2) {
              ok(Math.abs(dist(...s1) - dist(...s2)) < 0.5, `iso: the ticked sides are not equal: ${tag}`);
              const apex = [s1[0], s1[1]].find(p => (dist(p, s2[0]) < 0.01 || dist(p, s2[1]) < 0.01));
              const T = Q.apex ? Q.T : Q.x, mk = D.marks.find(m => dist(m.c, apex) < 0.01);
              ok(mk && Math.abs(measure(mk) - T) < 0.6, `iso: the angle between the ticked sides is not ${T}°: ${tag}`);
            }
          }
        }
        if (Q.kind === 'vert') ok(D.segs.length === 2 && D.marks.length === 2, `vert: two crossing lines, two marks: ${tag}`);
        if (/^par/.test(Q.kind)) {
          const hz = D.segs.filter(s => s[0][1] === s[1][1]);
          ok(hz.length === 2 && hz[0][0][1] !== hz[1][0][1] && D.arrows === 2, `par: two parallel lines with arrows: ${tag}`);
          const cs = new Set(D.marks.map(m => m.c.join()));
          ok(cs.size === 2 && D.marks.every(m => hz.some(h => Math.abs(h[0][1] - m.c[1]) < 0.01)), `par: one mark at each crossing: ${tag}`);
        }
        // the worked solution: the fact, the working, the answer
        const words = strip(sol);
        const fact = { line: 'angles on a straight line add up to 180°', point: 'angles around a point add up to 360°', tri: 'angles in a triangle add up to 180°', quad: 'angles in a quadrilateral add up to 360°' }[Q.kind];
        if (fact) ok(words.includes(fact) && words.includes(`= ${Q.x}°`), `steps: the fact or the working is missing (${words}): ${tag}`);
        if (Q.kind === 'vert') ok(words.includes(Q.opp ? 'vertically opposite angles are equal' : 'angles on a straight line add up to 180°'), `steps: the fact: ${tag}`);
        if (Q.kind === 'iso') ok(words.includes('base angles of an isosceles triangle are equal') && words.includes(Q.apex ? `÷ 2 = ${Q.x}°` : `= ${Q.x}°`), `steps: iso: ${tag}`);
        if (Q.kind === 'alg') ok(words.includes(`= ${Q.S}`) && words.includes(`x = `) && words.includes(`✓`), `steps: alg (${words}): ${tag}`);
        if (Q.kind === 'par') ok(words.includes({ corr: 'corresponding angles are equal', alt: 'alternate angles are equal', coint: 'co-interior angles add up to 180°' }[Q.rel]), `steps: par reason: ${tag}`);
        if (Q.kind === 'par2') ok(words.includes(`y = ${Q.v}° (corresponding angles are equal)`) && /vertically opposite|straight line/.test(words), `steps: par2 chain (${words}): ${tag}`);
        ok(words.endsWith(want.replace(/^x = /, 'x = ')), `steps: the last line is not the answer (${words.slice(-60)}): ${tag}`);

        // ── answers accepted ──
        const n = Q.x, forms = [String(n), ` ${n} `, `x = ${n}`, `x=${n}`, `X = ${n}`];
        if (!alg) forms.push(`${n}°`, `x = ${n}°`, `${n} degrees`, `${n}º`, `${n} deg`);
        const withR = Q.kind === 'par';
        const R = { corr: ['corresponding', 'corresponding angles', 'corresponding angles are equal', 'corr'], alt: ['alternate', 'alternate angles', 'alternate angles are equal', 'alt angles'], coint: ['co-interior', 'cointerior angles', 'co interior angles add up to 180', 'allied angles', 'same-side interior angles', 'consecutive interior angles'] }[Q.rel] || [];
        const acc = withR ? forms.flatMap(f => R.map((r, i) => [`${f}, ${r}`, `${f} (${r})`, `${f} ${r}`, `${f} because ${r}`][i % 4])) : forms;
        for (const a of acc) { const r = q.check(a); ok(r.correct, `accept: "${a}" rejected (${strip(r.feedback)}): ${tag}`); }
        // ── answers rejected, with a hint ──
        for (const w of [n + 1, n - 1, n + 10].filter(w => w > 0)) { const r = q.check(withR ? `${w}, ${R[0]}` : String(w)); ok(!r.correct && r.kind === 'wrong' && strip(r.feedback).length > 20, `reject: ${w} accepted or no hint: ${tag}`); }
        const H = (w, re, what) => { if (w === n || w <= 0) return; const r = q.check(withR ? `${w}, ${R[0]}` : String(w)); ok(!r.correct && re.test(strip(r.feedback)), `hint: ${what} (${w}) not named (${strip(r.feedback)}): ${tag}`); };
        if (fact) {
          const K = Q.S - n, o = Q.S === 180 ? 360 : 180;
          H(o - K, new RegExp(`add up to ${Q.S}°, not ${o}°`), 'the wrong angle sum');
          if (Q.E.length > 2 || K !== o - K) H(K, /(total of the angles|the angle) you know/, 'the known total');
        }
        if (Q.kind === 'vert') H(Q.opp ? 180 - Q.a : Q.a, Q.opp ? /Vertically opposite angles are equal/ : /side by side on a straight line/, 'opposite against adjacent');
        if (Q.kind === 'iso' && Q.apex && Q.T !== 90) { H(180 - Q.T, /both base angles together.*halve/, 'not halved'); H(Q.T, /equal to each other/, 'the apex angle'); }
        if (Q.kind === 'iso' && !Q.apex) { H(180 - Q.B, /two base angles/, 'one base angle only'); H(Q.B, /not a base angle/, 'a base angle'); }
        if (Q.kind === 'par') H(180 - n, Q.rel === 'coint' ? /not equal: they add up to 180°/ : /angles are equal/, 'equal against adding to 180');
        if (Q.kind === 'par2') H(180 - n, /second step/, 'the second step');
        if (alg) {
          const ang = (Q.kind === 'alg' ? Q.E : Q.E).map(e => e[0] * n + e[1]).find(a => a !== n && a > 0);
          if (ang) H(ang, /size of an angle/, 'the angle instead of x');
        }
        if (withR) {
          let r = q.check(String(n)); ok(!r.correct && r.kind === 'form' && /add the reason/.test(r.feedback), `reason: no reason not asked for: ${tag}`);
          r = q.check(`${n}, ${Q.rel === 'alt' ? 'Z' : Q.rel === 'corr' ? 'F' : 'C'} angles`); ok(!r.correct && /proper name/.test(r.feedback), `reason: Z, F, C not named: ${tag}`);
          const other = Q.rel === 'alt' ? 'corresponding' : 'alternate';
          r = q.check(`${n}, ${other} angles`); ok(!r.correct && r.kind === 'wrong' && new RegExp(`not ${other}`).test(r.feedback), `reason: the wrong name not named: ${tag}`);
        } else if (!alg) {
          const r = q.check(`${n}, because`); ok(!r.correct && r.kind === 'parse', `parse: words after the number: ${tag}`);
        }
        { const r = q.check(`y = ${n}`); ok(!r.correct && r.kind === 'parse', `parse: the wrong letter: ${tag}`); }
        // level rules
        if (level === 'bronze') ok(['line', 'point', 'tri', 'vert'].includes(Q.kind), `bronze: kind ${Q.kind}: ${tag}`);
        else if (level === 'silver') ok(['iso', 'quad', 'alg'].includes(Q.kind), `silver: kind ${Q.kind}: ${tag}`);
        else ok(['par', 'par2', 'paralg'].includes(Q.kind), `gold: kind ${Q.kind}: ${tag}`);
      }
    }
  }
}
const share = (l, k) => (stats[l].kinds[k] || 0) / stats[l].n;
ok(['line', 'point', 'tri', 'vert'].every(k => share('bronze', k) > 0.12), `bronze: mix (${JSON.stringify(stats.bronze.kinds)})`);
ok(['iso', 'quad', 'alg'].every(k => share('silver', k) > 0.2), `silver: mix (${JSON.stringify(stats.silver.kinds)})`);
ok(['par', 'par2', 'paralg'].every(k => share('gold', k) > 0.2), `gold: mix (${JSON.stringify(stats.gold.kinds)})`);
ok(squares > 200, `squares: only ${squares} right-angle squares drawn`);

// ── 2. reproducible sheets, versions differ, codes round-trip ──
for (let s = 0; s < 200; s++) {
  const seed = L.newCode(), level = L.LEVELS[s % 3], n = 6 + (s % 25);
  const a = L.sheets(SK, { seed, level, n, v: 4 }), b = L.sheets(SK, { seed, level, n, v: 4 });
  const flat = x => JSON.stringify(x.map(y => y.questions.map(q => q.text + '|' + q.answerText + '|' + q.html)));
  ok(flat(a) === flat(b), `reproduce: ${seed} ${level} differs on rebuild`);
  for (let v = 1; v < 4; v++) {
    const sm = a[v].questions.filter((q, i) => q.text === a[0].questions[i].text).length;
    ok(sm === 0, `versions: version ${a[v].ver} repeats version A at the same position (${sm} of ${n}) ${seed}`);
  }
  const c = L.parseCode(a[2].code);
  ok(c && L.sheet(SK, c).questions.map(q => q.text).join() === a[2].questions.map(q => q.text).join(), `code: sheet from code ${a[2].code} differs`);
}

// ── 3. the page's worked examples and the classic slips ──
const mk = z => SK.make(Object.assign({}, z), 'gold');
let q, r;
const hint = (qq, a, re, msg) => { r = qq.check(a); ok(!r.correct && re.test(strip(r.feedback)), `hint: ${qq.text} "${a}" ${msg} (got: ${strip(r.feedback || '')})`); };
q = mk({ k: 'line', A: [125, 55], xi: 1, rot: 0 }); ok(q.text === 'Find x. Angles on a straight line: 125° and x.' && q.answerText === 'x = 55°', 'example: 180 − 125 = 55');
hint(q, '235', /add up to 180°, not 360°/, '360 − 125');
q = mk({ k: 'point', A: [90, 140, 75, 55], xi: 3, rot: 0 }); ok(q.answerText === 'x = 55°', 'example: 360 − (90 + 140 + 75) = 55');
q = mk({ k: 'tri', A: [48, 67, 65], xi: 2, rot: 0 }); ok(q.text === 'Find x. Angles in a triangle: 48°, 67° and x.' && q.answerText === 'x = 65°', 'example: 180 − (48 + 67) = 65');
hint(q, '245', /add up to 180°, not 360°/, '360 − 115');
q = mk({ k: 'vert', a: 70, xs: 2, rot: 20 }); ok(q.answerText === 'x = 70°', 'example: vertically opposite 70');
hint(q, '110', /Vertically opposite angles are equal/, 'adjacent');
q = mk({ k: 'iso', b: 70, apex: true, iso: 0, rot: 0 }); ok(q.text === 'Find x. An isosceles triangle: the angle between the equal sides is 40°, and x is a base angle.' && q.answerText === 'x = 70°', 'example: isosceles 40 at the top gives 70');
hint(q, '140', /halve/, 'not halved');
q = mk({ k: 'quad', A: [85, 110, 70, 95], l: SK.util.quadL([85, 110, 70, 95]), xi: 3, rot: 0 }); ok(q.answerText === 'x = 95°', 'example: quadrilateral 360 − 265 = 95');
hint(q, '-85', /not 180°/, 'used 180');
q = mk({ k: 'line', E: [[2, 0], [3, 0], [0, 30]], x: 30, rot: 0, l: 0, xi: -1 }); ok(q.text === 'Find x. Angles on a straight line: 2x, 3x and 30°.' && q.answerText === 'x = 30', 'example: 2x + 3x + 30 = 180, x = 30');
hint(q, '90', /size of an angle/, '3x instead of x');
q = mk({ k: 'tri', E: [[1, 0], [2, 0], [1, 20]], x: 40, rot: 0, l: null, xi: -1 }); ok(q.answerText === 'x = 40', 'example: x + 2x + x + 20 = 180, x = 40');
q = mk({ k: 'par', t: 65, g: 2, p: 0, top: true }); ok(q.answerText === 'x = 65° (alternate angles)', 'example: alternate 65');
for (const a of ['65, alternate', 'x = 65° (alternate angles)', '65 alternate angles are equal', '65° because alternate angles']) ok(q.check(a).correct, `checker-accept: "${a}"`);
hint(q, '65', /add the reason/, 'no reason'); hint(q, '65 z angles', /proper name/, 'Z angles'); hint(q, '115, alternate', /Alternate angles are equal/, '180 − 65');
q = mk({ k: 'par', t: 65, g: 2, p: 1, top: true }); ok(q.answerText === 'x = 115° (co-interior angles)', 'example: co-interior 115');
hint(q, '65, co-interior', /add up to 180°/, 'equal');
hint(q, '115, alternate', /not alternate/, 'wrong name');
q = mk({ k: 'par2', t: 76, g: 0, p: 1, top: false }); ok(q.answerText === 'x = 104°', 'example: two steps 104');
q = mk({ k: 'paralg', t: 70, e1: [3, 10], e2: [2, 30], x: 20, g: 2, p: 0, top: true }); ok(q.text === 'Find x. Two parallel lines are crossed by a transversal. 3x + 10 is at the top crossing, below the line, left of the transversal; 2x + 30 is at the bottom crossing, above the line, right of the transversal.' && q.answerText === 'x = 20', 'example: 3x + 10 = 2x + 30');
hint(q, '70', /size of an angle/, 'the angle');
for (let i = 0; i < 4000; i++) {
  const chars = '0123456789-−+,.°x= ()abcilnorstzy'; let s = ''; const len = 1 + Math.floor(rnd() * 16);
  for (let j = 0; j < len; j++) s += chars[Math.floor(rnd() * chars.length)];
  for (const qq of [q, mk({ k: 'par', t: 65, g: 2, p: 0, top: true }), mk({ k: 'line', A: [125, 55], xi: 1, rot: 0 })]) {
    let res; try { res = qq.check(s); } catch (e) { res = null; }
    ok(res && typeof res.correct === 'boolean' && typeof res.feedback === 'string' && res.feedback.length > 3, `fuzz: check("${s}") threw or said nothing`);
  }
}

// ── 4. small, private, offline ──
const src = fs.readFileSync(path.join(DIR, 'angles.js'), 'utf8'), bytes = Buffer.byteLength(src);
ok(bytes <= 20 * 1024, `size: angles.js is ${bytes} bytes (budget 20 KB, SKILL_KB in tests/worksheets.test.js)`);
for (const bad of ['localStorage', 'sessionStorage', 'document.cookie', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'indexedDB', 'http://', 'https://', 'eval(', 'new Function'])
  ok(!src.includes(bad), `privacy: the skill code uses ${bad}`);

console.log(`worksheets-angles: ${stats.bronze.n} bronze, ${stats.silver.n} silver, ${stats.gold.n} gold questions recomputed, ${measured} labelled angles measured on the drawings (${squares} right-angle squares); ` +
  `bronze ${JSON.stringify(stats.bronze.kinds)}; skill file ${bytes} bytes`);
if (fail) console.log('failures by kind:', JSON.stringify(fails));
console.log(pass + '/' + (pass + fail) + ' checks passed');
process.exit(fail ? 1 : 0);
