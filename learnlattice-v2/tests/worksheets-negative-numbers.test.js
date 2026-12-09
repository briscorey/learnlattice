// Negative numbers generator: every answer recomputed, every level, the number lines read back, the answer checker.
// Verified INDEPENDENTLY of the skill: the printed question ("−3 + 5", "6 − (−7) × (−5)", "(−4)² − 10", the
// temperature, bank, diver, lift, freezer and mean stories, "Write in order, smallest first: ...") is read here and
// worked out here with BigInt arithmetic (its own small parser: brackets, powers, × and ÷ before + and −, exact
// division only), and the printed answer is compared with a value formatted here with its unit. Every number line in
// the worked solution is read back from its SVG: the tick labels must sit at evenly spaced x, every jump arrow must
// start where the last one ended, point the right way, carry its signed size as its label, split at zero when it
// crosses it, and run from the start dot to the answer dot. Counters, the sign table and the × pattern are counted.
// Run: node tests/worksheets-negative-numbers.test.js
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '../static/js/worksheets');
const L = require(path.join(DIR, 'engine.js'));
require(path.join(DIR, 'negative-numbers.js'));
const SK = L.skills['negative-numbers'];

let pass = 0, fail = 0;
const fails = {};
function ok(cond, msg) {
  if (cond) { pass++; return true; }
  fail++; const k = msg.split(':')[0]; fails[k] = (fails[k] || 0) + 1;
  if (fails[k] <= 5) console.log('FAIL', msg);
  return false;
}
const strip = h => String(h).replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&nbsp;|&#160;/g, ' ').replace(/\s+/g, ' ').trim();
const I = s => BigInt(String(s).replace(/^−/, '-'));          // "−7" -> -7n
const T = v => (v < 0n ? '−' : '') + (v < 0n ? -v : v);           // -7n -> "−7"
const abs = v => (v < 0n ? -v : v);

// ── an expression parser of our own: integers, unary minus only straight before a digit or "(", + − × ÷, ( ), ² ──
function evaluate(src) {
  const toks = src.match(/\d+|[−+×÷()²]|\s+/g).filter(t => !/^\s+$/.test(t)), sp = [];
  // a "−" is unary when it is glued to the next token in the source (no space after it)
  let pos = 0; const glued = [];
  for (const t of toks) { const at = src.indexOf(t, pos); glued.push(src[at + t.length] !== ' '); pos = at + t.length; }
  let i = 0;
  const peek = () => toks[i], eat = t => { if (toks[i] !== t) throw new Error('expected ' + t + ' in ' + src); i++; };
  function atom() {
    let v;
    if (peek() === '(') { eat('('); v = expr(); eat(')'); }
    else if (peek() === '−' && glued[i]) { i++; v = -atom(); return v; }
    else if (/^\d+$/.test(peek())) v = BigInt(toks[i++]);
    else throw new Error('unexpected ' + peek() + ' in ' + src);
    while (peek() === '²') { i++; v = v * v; }
    return v;
  }
  function term() {
    let v = atom();
    while (peek() === '×' || peek() === '÷') {
      const o = toks[i++], w = atom();
      if (o === '×') v *= w; else { if (w === 0n || v % w) throw new Error('inexact division in ' + src); v /= w; }
    }
    return v;
  }
  function expr() {
    let v = term();
    while ((peek() === '+' || peek() === '−') && !(peek() === '−' && glued[i])) { const o = toks[i++], w = term(); v = o === '+' ? v + w : v - w; }
    return v;
  }
  const v = expr();
  if (i !== toks.length) throw new Error('trailing tokens in ' + src);
  return v;
}
const N = '(−?\\d+)';
function readQ(t) {
  let m;
  if ((m = t.match(/^Write in order, smallest first: (.+)$/))) {
    const list = m[1].split(', ').map(I);
    return { kind: 'ord', list, sorted: list.slice().sort((a, b) => (a < b ? -1 : a > b ? 1 : 0)) };
  }
  if ((m = t.match(new RegExp(`^The temperature is ${N} °C\\. It (rises|falls) by (\\d+) °C\\. What is the new temperature\\?$`))))
    return { kind: 'tmp', a: I(m[1]), d: m[2] === 'rises' ? I(m[3]) : -I(m[3]), u: '°C' };
  if ((m = t.match(new RegExp(`^At 6 am the temperature was ${N} °C\\. At noon it was ${N} °C\\. By how many degrees did it rise\\?$`))) ||
      (m = t.match(new RegExp(`^The lowest temperature one week was ${N} °C and the highest was ${N} °C\\. What is the difference\\?$`))))
    return { kind: 'diff', a: I(m[1]), c: I(m[2]), d: I(m[2]) - I(m[1]), want: I(m[2]) - I(m[1]), u: '°C' };
  if ((m = t.match(/^(\w+)’s bank balance is −£(\d+)\. \1 pays in £(\d+)\. What is the balance now\?$/))) return { kind: 'ctx', f: 0, a: -I(m[2]), d: I(m[3]), u: '£' };
  if ((m = t.match(/^(\w+) has £(\d+) in the bank and spends £(\d+) with a card\. What is the balance now\?$/))) return { kind: 'ctx', f: 1, a: I(m[2]), d: -I(m[3]), u: '£' };
  if ((m = t.match(new RegExp(`^A diver is at ${N} m \\((\\d+) m below sea level\\)\\. She swims up (\\d+) m\\. Where is she now\\?$`)))) {
    if (I(m[1]) !== -I(m[2])) throw new Error('the depth in brackets differs: ' + t);
    return { kind: 'ctx', f: 2, a: I(m[1]), d: I(m[3]), u: 'm' };
  }
  if ((m = t.match(new RegExp(`^A lift is on floor ${N}\\. It goes down (\\d+) floors\\. Which floor is it on now\\?$`)))) return { kind: 'ctx', f: 3, a: I(m[1]), d: -I(m[2]), u: '' };
  if ((m = t.match(new RegExp(`^The temperature in a freezer is ${N} °C\\. It falls (\\d+) °C every hour for (\\d+) hours\\. What is the temperature now\\?$`))))
    return { kind: 'ctx', f: 4, a: I(m[1]), rate: I(m[2]), h: I(m[3]), d: -I(m[2]) * I(m[3]), u: '°C' };
  if ((m = t.match(/^Find the mean of these temperatures: (.+)\.$/))) {
    const l = m[1].split(', ').map(x => I(x.replace(/ °C$/, ''))), s = l.reduce((a, b) => a + b, 0n);
    if (s % BigInt(l.length)) throw new Error('the mean is not whole: ' + t);
    return { kind: 'mean', l, sum: s, want: s / BigInt(l.length), u: '°C' };
  }
  if (/^[−+×÷()²\d ]+$/.test(t)) {
    let kind = 'mix', a, c;
    if ((m = t.match(new RegExp(`^${N} ([+−]) (\\d+)$`)))) { kind = m[2] === '+' ? 'add' : 'sub'; a = I(m[1]); c = I(m[3]); }
    else if ((m = t.match(new RegExp(`^${N} ([+−]) \\(−(\\d+)\\)$`)))) { kind = m[2] === '+' ? 'addn' : 'subn'; a = I(m[1]); c = I(m[3]); }
    else if ((m = t.match(new RegExp(`^${N} ([×÷]) (?:\\(${N}\\)|(\\d+))$`)))) { kind = m[2] === '×' ? 'mul' : 'div'; a = I(m[1]); c = I(m[3] || m[4]); }
    return { kind, a, c, want: evaluate(t), expr: t };
  }
  throw new Error('unknown question ' + t);
}
const fmt = (v, u) => u === '£' ? (v < 0n ? '−' : '') + '£' + abs(v) : u ? T(v) + ' ' + u : T(v);

// read every number line: {ticks: [[value, x]], jumps: [{x1, x2, dir, label}], dots: [{cls, x, label}]}
function lines(html) {
  return [...html.matchAll(/<svg class="wng-nl"[^>]*>(.*?)<\/svg>/g)].map(sv => {
    const s = sv[1];
    const ticks = [...s.matchAll(/<text class="wng-lb[^"]*" x="([\d.]+)" y="[\d.]+">(−?\d+)<\/text>/g)].map(t => [I(t[2]), +t[1]]);
    const jumps = [...s.matchAll(/<g class="wng-j(r|l)"><path d="M([\d.]+) ([\d.]+)Q([\d.]+) (-?[\d.]+) ([\d.]+) ([\d.]+)"\/><polygon points="([^"]+)"\/><text x="[\d.]+" y="[\d.]+">([−+]\d+)<\/text><\/g>/g)]
      .map(j => ({ dir: j[1], x1: +j[2], x2: +j[6], head: j[8].split(' ')[0], label: j[9] }));
    const dots = [...s.matchAll(/<circle class="wng-d(\w+)" cx="([\d.]+)" cy="[\d.]+" r="6"\/>(?:<text class="wng-dl[^"]*" x="[\d.]+" y="[\d.]+">(−?\d+)<\/text>)?/g)].map(d => ({ cls: d[1], x: +d[2], label: d[3] }));
    return { ticks, jumps, dots, raw: s };
  });
}
function scale(nl) {   // x -> value, from the tick labels (must be evenly spaced)
  const t = nl.ticks; if (t.length < 2) return null;
  const z = t[t.length - 1], s = (z[1] - t[0][1]) / Number(z[0] - t[0][0]);   // positions are rounded to 0.1
  if (!(s > 0) || t.some(([v, x]) => Math.abs(t[0][1] + Number(v - t[0][0]) * s - x) > 0.11)) return null;
  return x => { const v = (x - t[0][1]) / s + Number(t[0][0]); return Math.abs(v - Math.round(v)) < 0.02 ? BigInt(Math.round(v)) : null; };
}
// a path of jumps from `from` by `d` (split at zero if it crosses), start and end dots
function checkMove(nl, from, d, tag) {
  const V = scale(nl), to = from + d;
  if (!ok(V, `line: the tick labels are not evenly spaced: ${tag}`)) return;
  const J = nl.jumps.map(j => ({ a: V(j.x1), b: V(j.x2), dir: j.dir, label: j.label, head: j.head }));
  const cross = from * to < 0n, want = cross ? [[from, 0n], [0n, to]] : [[from, to]];
  ok(J.length === want.length && J.every((j, i) => j.a === want[i][0] && j.b === want[i][1]), `line: jumps ${J.map(j => T(j.a) + '→' + T(j.b))} instead of ${want.map(w => T(w[0]) + '→' + T(w[1]))}: ${tag}`);
  J.forEach(j => {
    ok(j.label === (j.b > j.a ? '+' : '−') + abs(j.b - j.a) && j.dir === (j.b > j.a ? 'r' : 'l'), `line: a jump ${T(j.a)}→${T(j.b)} is labelled ${j.label} (${j.dir}): ${tag}`);
    ok(V(+j.head.split(',')[0]) === j.b, `line: an arrowhead is not at the end of its jump: ${tag}`);
  });
  const st = nl.dots.find(x => x.cls === 's'), en = nl.dots.find(x => x.cls === 'e');
  ok(st && en && V(st.x) === from && V(en.x) === to, `line: the start and end dots are not at ${T(from)} and ${T(to)}: ${tag}`);
  // the start and the answer are labelled under the line
  ok([from, to].every(v => nl.ticks.some(t => t[0] === v)), `line: the start or the answer has no label: ${tag}`);
}

let seedR = 97531;
function rnd() { seedR = (seedR * 1103515245 + 12345) % 2147483648; return seedR / 2147483648; }

// ── 1. every answer, every level, many seeds ──
const SEEDS = 150, NQ = 30, stats = {};
for (const level of L.LEVELS) {
  const st = stats[level] = { n: 0, kinds: {}, lines: 0, jumps: 0, split: 0, counters: 0, pattern: 0 };
  for (let s = 0; s < SEEDS; s++) {
    const seed = L.newCode();
    for (const ver of ['A', 'B']) {
      const sh = L.sheet(SK, { seed, level, n: NQ, ver });
      ok(sh.questions.length === NQ, `count: ${sh.code} has ${sh.questions.length} questions`);
      ok(new Set(sh.questions.map(q => q.text)).size === NQ, `duplicate: ${sh.code} repeats a question`);
      for (const q of sh.questions) {
        st.n++;
        const tag = `${level} ${sh.code} Q${q.num} ${q.text} -> ${q.answerText}`;
        let P;
        try { P = readQ(q.text); } catch (e) { ok(false, `parse: ${e.message}: ${tag}`); continue; }
        const K = P.kind === 'mix' ? 'mix' : P.kind;
        st.kinds[K] = (st.kinds[K] || 0) + 1;
        if (P.want == null && P.kind !== 'ord') P.want = P.a + P.d;
        const want = P.kind === 'ord' ? P.sorted.map(T).join(', ') : fmt(P.want, P.u);
        ok(q.answerText === want, `value: printed ${q.answerText}, computed ${want}: ${tag}`);
        ok(strip(q.answerHtml) === q.answerText && !/<b[ >]/.test(q.answerHtml), `html: the answer html: ${tag}`);
        ok(strip(q.html).replace(/ /g, '') === q.text.replace(/ /g, ''), `html: the question html (${strip(q.html)}) differs from the text: ${tag}`);
        ok(q.equation === !/^(add|sub|addn|subn|mul|div|mix)$/.test(P.kind), `equation: sums get " =", stories carry their own words: ${tag}`);
        if (P.kind !== 'ord') ok(abs(P.want) <= 200n, `range: ${tag}`);
        // accepted forms, built here
        const forms = [q.answerText, ' ' + q.answerText + ' '];
        if (P.kind === 'ord') {
          const a = P.sorted.map(T);
          forms.push(a.join(','), a.join(' '), a.join(' < '), a.map(x => x.replace('−', '-')).join(', '), 'smallest first: ' + a.join(', '));
        } else {
          const v = P.want, t = T(v), asc = t.replace('−', '-');
          forms.push(asc, v < 0n ? '− ' + abs(v) : '+' + v, v < 0n ? 'minus ' + abs(v) : t, v < 0n ? 'negative ' + abs(v) : t);
          if (P.u === '°C') forms.push(asc + '°C', asc + ' °c', asc + 'C', asc + ' degrees', v < 0n ? abs(v) + ' below zero' : asc);
          if (P.u === '£') forms.push(v < 0n ? '-£' + abs(v) : '£' + v, v < 0n ? '£-' + abs(v) : '£ ' + v, v < 0n ? '−£' + abs(v) : 'balance = £' + v);
          if (P.u === 'm') forms.push(asc + 'm', asc + ' metres', v < 0n ? abs(v) + ' m below sea level' : asc + ' m');
          if (P.kind === 'ctx' && P.f === 3) forms.push('floor ' + asc);
        }
        for (const a of forms) { const r = q.check(a); ok(r.correct, `accept: "${a}" rejected (${strip(r.feedback || '')}): ${tag}`); }
        // wrong answers: never "Correct", always a hint
        if (P.kind === 'ord') {
          const r = q.check(P.sorted.slice().reverse().map(T).join(', '));
          ok(!r.correct && /biggest first/.test(r.feedback), `reject: reversed order not named: ${tag}`);
          const neg = P.sorted.filter(v => v < 0n), mag = neg.slice().reverse().concat(P.sorted.filter(v => v >= 0n));
          if (neg.length > 1 && mag.some((v, i) => v !== P.sorted[P.sorted.length - 1 - i])) { const r2 = q.check(mag.map(T).join(', ')); ok(!r2.correct && /further below zero/.test(r2.feedback), `hint: negatives ordered by size not named: ${tag}`); }
          const r3 = q.check(P.sorted.map(v => T(abs(v))).join(', '));
          ok(!r3.correct && /with its sign/.test(r3.feedback), `hint: dropped signs not named: ${tag}`);
        } else {
          for (const w of [P.want + 1n, P.want - 1n, -P.want].filter(w => w !== P.want)) {
            const r = q.check(T(w));
            ok(!r.correct && r.kind === 'wrong' && strip(r.feedback).length > 20, `reject: "${T(w)}" accepted or no hint: ${tag}`);
          }
          const r = q.check(T(P.want) + '.5'); ok(!r.correct, `reject: a decimal: ${tag}`);
        }
        // the slips each kind names
        const H = (w, re, what) => { if (w === P.want) return; const r = q.check(T(w)); ok(!r.correct && re.test(r.feedback), `hint: ${what} (${T(w)}) not named (${r.feedback}): ${tag}`); };
        if ((P.kind === 'sub' || P.kind === 'addn' || P.kind === 'tmp' && P.d < 0n) && P.a < 0n && P.want < 0n) H(-P.want, /× and ÷ only/, '"two negatives make a positive" for + and −');
        if (P.kind === 'subn') H(P.a - P.c, /Subtracting a negative is the same as adding/, 'a − (−c) taken as a − c');
        if (P.kind === 'addn') H(P.a + P.c, /Adding a negative is the same as taking away/, 'a + (−c) taken as a + c');
        if (P.kind === 'add') H(P.a - P.c, /moves you right/, 'the wrong direction');
        if (P.kind === 'mul' || P.kind === 'div') H(-P.want, /Check the sign/, 'a sign-rule slip');
        if (P.kind === 'mix') {
          let m;
          if ((m = q.text.match(new RegExp(`^${N} − (?:\\(${N}\\)|(\\d+)) × (?:\\(${N}\\)|(\\d+))$`)))) H((I(m[1]) - I(m[2] || m[3])) * I(m[4] || m[5]), /Multiply before you subtract/, 'left to right');
          if ((m = q.text.match(new RegExp(`^\\(${N} \\+ (?:\\(${N}\\)|(\\d+))\\) × (?:\\(${N}\\)|(\\d+))$`)))) H(I(m[1]) + I(m[2] || m[3]) * I(m[4] || m[5]), /Brackets first/, 'no brackets');
          if ((m = q.text.match(/^\(−(\d+)\)² ([+−]) (\d+)$/))) H(-I(m[1]) * I(m[1]) + (m[2] === '+' ? 1n : -1n) * I(m[3]), /positive/, '(−a)² as −a²');
        }
        if (P.kind === 'diff' && P.a < 0n && P.c > 0n) H(abs(abs(P.c) - abs(P.a)), /Count up to 0 and then on/, 'the rise as a difference of sizes');
        if (P.kind === 'ctx' && P.f === 4) H(P.a - P.rate, /every hour/, 'one hour only');
        if (P.kind === 'mean') H(P.sum, /That is the total/, 'the total');

        // ── the worked solution, read back ──
        const Hs = q.steps.map(x => L.stepHtml(x)), all = Hs.join(' '), NL = lines(all);
        st.lines += NL.length; NL.forEach(nl => { st.jumps += nl.jumps.length; });
        if (/^(add|sub|addn|subn|tmp|ctx|diff)$/.test(P.kind) || P.kind === 'mix') {
          let from, d;
          if (P.kind === 'diff') { from = P.a; d = P.d; }
          else if (P.kind === 'mix') {
            // the line shows the last + or − of the working: from the value worked out first
            const first = strip(Hs.find(h => /wng-ro/.test(h)) || '').match(/= (−?\d+)(?: |$)/), br = strip(Hs[0]).match(/^move brackets first: .* = (−?\d+)/);
            if (br) { const mm = q.text.match(new RegExp(`^\\(${N} \\+ (?:\\(${N}\\)|(\\d+))\\)`)); from = I(mm[1]); d = I(mm[2] || mm[3]); ok(I(br[1]) === from + d, `mix: the bracket line is wrong: ${tag}`); }
            else if (first) { from = I(first[1]); d = P.want - from; if (/^−?\d+ − /.test(q.text) && !/^\(/.test(q.text)) { from = I(q.text.match(/^(−?\d+)/)[1]); d = P.want - from; } }
          } else { from = P.a; d = P.kind === 'sub' || P.kind === 'addn' ? -P.c : P.kind === 'add' || P.kind === 'subn' ? P.c : P.d; }
          const fits = abs(d) <= 40n && abs(from) <= 45n && abs(from + d) <= 45n;
          if (fits && from !== undefined) { ok(NL.length >= 1, `line: no number line: ${tag}`); if (NL.length) { checkMove(NL[NL.length - 1], from, d, tag); if (from * (from + d) < 0n) st.split++; } }
          else ok(NL.length === 0 || P.kind === 'mix', `line: a number line too wide to read: ${tag}`);
          const mv = strip(Hs.find(h => /wng-rj/.test(h)) || '');
          if (from !== undefined && from * (from + d) < 0n && fits) ok(mv.endsWith(`: ${abs(from)} to reach 0, then ${abs(from + d)} more`), `steps: the move line (${mv}) does not split at zero: ${tag}`);
        }
        if (P.kind === 'addn' || P.kind === 'subn') {
          const two = strip(Hs.find(h => /wng-rs/.test(h)) || '');
          ok(two.startsWith(`two signs ${P.kind === 'subn' ? '− (−' : '+ (−'}${P.c}) = ${P.kind === 'subn' ? '+' : '−'} ${P.c}`), `steps: the two-signs line reads ${two}: ${tag}`);
          ok(all.includes(`wng-flip${P.kind === 'addn' ? ' wng-fm' : ''}"`), `steps: no flip picture: ${tag}`);
          if (P.kind === 'subn' && abs(P.a) <= 6n && P.c <= 6n) {
            const rows = [...all.matchAll(/<span class="wng-ctr"><em>(.*?)<\/em>(.*?)<\/span>/g)], last = rows[rows.length - 1][2];
            const y = (last.match(/class="wng-cp/g) || []).length, rd = (last.match(/class="wng-cn/g) || []).length;
            ok(BigInt(y - rd) === P.want && (y === 0 || rd === 0), `counters: ${y} yellow and ${rd} red left, not ${T(P.want)}: ${tag}`);
            const out = (all.match(/wng-cn wng-out/g) || []).length;
            ok(BigInt(out) === P.c, `counters: ${out} red counters taken away, not ${P.c}: ${tag}`);
            const r0 = rows[0][2], v0 = (r0.match(/class="wng-cp/g) || []).length - (r0.match(/class="wng-cn/g) || []).length;
            ok(BigInt(v0) === P.a, `counters: the first row is ${v0}, not ${T(P.a)}: ${tag}`);
            st.counters++;
          }
        }
        if (P.kind === 'mul' || P.kind === 'div') {
          const on = [...all.matchAll(/<i class="wng-on">([+−]) [×÷] ([+−]) = ([+−])<\/i>/g)];
          ok(on.length === 1 && on[0][1] === (P.a < 0n ? '−' : '+') && on[0][2] === (P.c < 0n ? '−' : '+') && on[0][3] === (P.want < 0n ? '−' : '+'), `signs: the sign table highlights ${on.map(o => o[0])}: ${tag}`);
          const ns = strip(Hs[0]);
          ok(ns === `no signs ${abs(P.a)} ${P.kind === 'mul' ? '×' : '÷'} ${abs(P.c)} = ${abs(P.want)}`, `signs: the "no signs" line reads ${ns}: ${tag}`);
          const pat = all.match(/<span class="wng-pat">(.*?)<\/span>/);
          if (pat) {
            const rows = [...pat[1].matchAll(/<i class="([^"]*)">(−?\d+) × \(?(−?\d+)\)? = <b>(−?\d+)<\/b><\/i>/g)];
            ok(rows.length >= 4 && rows.every((r, i) => I(r[2]) === P.a && I(r[3]) === 2n - BigInt(i) && I(r[4]) === P.a * I(r[3])) && I(rows[rows.length - 1][3]) === P.c && /wng-on/.test(rows[rows.length - 1][1]),
              `pattern: the rows are wrong: ${tag}`);
            st.pattern++;
          }
          if (P.kind === 'mul' && (P.a < 0n) !== (P.c < 0n) && NL.length) {
            const nl = NL[0], V = scale(nl), w = P.a < 0n ? P.a : P.c, n = P.a < 0n ? P.c : P.a;
            ok(V && BigInt(nl.jumps.length) === n && nl.jumps.every((j, i) => V(j.x1) === BigInt(i) * w && V(j.x2) === BigInt(i + 1) * w && j.label === T(w)), `jumps: ${n} jumps of ${T(w)} from 0 not drawn: ${tag}`);
          }
          if (P.kind === 'div') ok(strip(all).includes(`check ${T(P.c)} × ${P.want < 0n ? '(' + T(P.want) + ')' : T(P.want)} = ${T(P.a)} ✓`), `check: no check line: ${tag}`);
        }
        if (P.kind === 'ord') {
          // each dot is at its value, labelled with it, coloured by its place in the order (o0 smallest)
          const nl = NL[0], V = scale(nl), rk = nl.dots.map(d => [V(d.x), d.label, +d.cls.replace('o', '')]);
          ok(V && rk.length === P.list.length && rk.every(([v, lab, k]) => P.sorted[k] === v && lab === T(v)), `order: the ranked dots are wrong (${rk.map(x => x.join(':'))}): ${tag}`);
          ok(strip(Hs[Hs.length - 1]) === P.sorted.map(T).join(' < '), `order: the last line: ${tag}`);
        }
        if (P.kind === 'mean') ok(strip(all).includes(`= ${T(P.sum)}`) && strip(all).includes(`${T(P.sum)} ÷ ${P.l.length} = ${T(P.want)}`), `mean: the total and the division: ${tag}`);
        if (q.equation) ok(strip(Hs[Hs.length - 1]).endsWith(P.kind === 'ord' ? P.sorted.map(T).join(' < ') : q.answerText), `steps: the last line does not end with the answer: ${tag}`);
        // level rules
        if (level === 'bronze') {
          ok(['ord', 'add', 'sub', 'tmp'].includes(K), `bronze: kind ${K}: ${tag}`);
          if (K === 'ord') ok(P.list.filter(v => v < 0n).length >= 2, `bronze: at least two negatives to order: ${tag}`);
          if (K === 'add' || K === 'sub') ok(P.c > 0n && (K === 'sub' ? P.want < 0n : P.a < 0n), `bronze: a positive number added to a negative, or taken away to go below zero: ${tag}`);
        } else if (level === 'silver') {
          ok(['addn', 'subn', 'mul', 'div', 'add', 'sub'].includes(K), `silver: kind ${K}: ${tag}`);
          if (K === 'mul' || K === 'div') ok(P.a < 0n || P.c < 0n, `silver: × and ÷ always have a negative: ${tag}`);
        } else { ok(['mix', 'diff', 'ctx', 'mean'].includes(K), `gold: kind ${K}: ${tag}`); if (K === 'mix') ok(/−\d/.test(q.text), `gold: a mixed calculation without a negative number: ${tag}`); }
      }
    }
  }
}
const share = (l, k) => (stats[l].kinds[k] || 0) / stats[l].n;
ok(['ord', 'add', 'sub', 'tmp'].every(k => share('bronze', k) > 0.15), `bronze: mix (${JSON.stringify(stats.bronze.kinds)})`);
ok(['addn', 'subn', 'mul', 'div'].every(k => share('silver', k) > 0.12), `silver: mix (${JSON.stringify(stats.silver.kinds)})`);
ok(['mix', 'diff', 'ctx', 'mean'].every(k => share('gold', k) > 0.08), `gold: mix (${JSON.stringify(stats.gold.kinds)})`);
ok(stats.bronze.split > 500 && stats.silver.counters > 200 && stats.silver.pattern > 50, `pictures: ${stats.bronze.split} split jumps, ${stats.silver.counters} counter pictures, ${stats.silver.pattern} patterns`);

// ── 2. reproducible sheets, versions differ, codes round-trip ──
for (let s = 0; s < 200; s++) {
  const seed = L.newCode(), level = L.LEVELS[s % 3], n = 6 + (s % 25);
  const a = L.sheets(SK, { seed, level, n, v: 4 }), b = L.sheets(SK, { seed, level, n, v: 4 });
  const flat = x => JSON.stringify(x.map(y => y.questions.map(q => q.text + '|' + q.answerText)));
  ok(flat(a) === flat(b), `reproduce: ${seed} ${level} differs on rebuild`);
  for (let v = 1; v < 4; v++) {
    const sm = a[v].questions.filter((q, i) => q.text === a[0].questions[i].text).length;
    ok(sm <= Math.ceil(n / 3), `versions: version ${a[v].ver} copies version A (${sm} of ${n}) ${seed}`);
  }
  const c = L.parseCode(a[2].code);
  ok(c && L.sheet(SK, c).questions.map(q => q.text).join() === a[2].questions.map(q => q.text).join(), `code: sheet from code ${a[2].code} differs`);
}

// ── 3. the page's examples and the classic slips ──
const mk = (z, lv) => SK.make(Object.assign({}, z), lv || 'gold');
let q, r;
const hint = (qq, a, re, msg) => { r = qq.check(a); ok(!r.correct && re.test(strip(r.feedback)), `hint: ${qq.text} "${a}" ${msg} (got: ${strip(r.feedback || '')})`); };
q = mk({ k: 'ord', l: [3, -7, 0, -2, 5] }, 'bronze');
ok(q.text === 'Write in order, smallest first: 3, −7, 0, −2, 5' && q.answerText === '−7, −2, 0, 3, 5', 'make: ordering 3, −7, 0, −2, 5');
hint(q, '-2, -7, 0, 3, 5', /further below zero/, 'by size');
q = mk({ k: 'add', a: -3, b: 5 }, 'bronze'); ok(q.answerText === '2', 'make: −3 + 5 = 2');
hint(q, '-8', /moves you right/, 'wrong way');
q = mk({ k: 'sub', a: -4, b: 3 }, 'bronze'); ok(q.answerText === '−7', 'make: −4 − 3 = −7');
hint(q, '7', /× and ÷ only/, 'two negatives');
for (const a of ['−7', '-7', '− 7', '- 7', 'minus 7', 'negative 7', ' -7 ']) ok(q.check(a).correct, `checker-accept: −7 accepts "${a}"`);
q = mk({ k: 'tmp', a: -6, b: 9, up: true }, 'bronze'); ok(q.answerText === '3 °C', 'make: −6 °C rises 9 °C to 3 °C');
q = mk({ k: 'subn', a: 5, b: 3 }, 'silver'); ok(q.text === '5 − (−3)' && q.answerText === '8', 'make: 5 − (−3) = 8');
hint(q, '2', /Subtracting a negative is the same as adding/, 'ignores the sign');
q = mk({ k: 'subn', a: -2, b: 5 }, 'silver'); ok(q.answerText === '3' && /zero pair/.test(q.steps.map(x => L.stepHtml(x)).join(' ')), 'make: −2 − (−5) = 3 with zero pairs');
q = mk({ k: 'addn', a: -3, b: 5 }, 'silver'); ok(q.answerText === '−8', 'make: −3 + (−5) = −8');
hint(q, '8', /× and ÷ only/, 'two negatives');
q = mk({ k: 'mul', a: -4, b: 6 }, 'silver'); ok(q.answerText === '−24' && /6 jumps of −4 from 0/.test(strip(q.steps.map(x => L.stepHtml(x)).join(' '))), 'make: −4 × 6 = −24 with 6 jumps');
q = mk({ k: 'mul', a: -3, b: -2 }, 'silver'); ok(q.answerText === '6' && /wng-pat/.test(q.steps.map(x => L.stepHtml(x)).join(' ')), 'make: −3 × (−2) = 6 with the pattern');
hint(q, '-6', /same sign/, 'sign rule');
q = mk({ k: 'div', a: -24, b: -6 }, 'silver'); ok(q.answerText === '4', 'make: −24 ÷ (−6) = 4');
q = mk({ k: 'mix', f: 1, a: 6, b: -7, c: -5, s: 1 }); ok(q.text === '6 − (−7) × (−5)' && q.answerText === '−29', 'make: 6 − (−7) × (−5) = −29');
hint(q, '-65', /Multiply before you subtract/, 'left to right');
q = mk({ k: 'mix', f: 2, a: -2, b: 7, c: -3, s: 1 }); ok(q.text === '(−2 + 7) × (−3)' && q.answerText === '−15', 'make: (−2 + 7) × (−3) = −15');
q = mk({ k: 'mix', f: 4, a: 4, c: 10, s: -1 }); ok(q.text === '(−4)² − 10' && q.answerText === '6', 'make: (−4)² − 10 = 6');
hint(q, '-26', /positive/, '−16');
q = mk({ k: 'diff', a: -8, b: 5, f: 1 }); ok(q.answerText === '13 °C', 'make: −8 °C to 5 °C is a rise of 13 °C');
hint(q, '3', /8 up to 0, then 5 more/, '8 − 5');
q = mk({ k: 'ctx', f: 1, a: 14, b: 35, h: 2, w: 0 }); ok(q.text === 'Sam has £14 in the bank and spends £35 with a card. What is the balance now?' && q.answerText === '−£21', 'make: £14 − £35 = −£21');
for (const a of ['-21', '−£21', '-£21', '£-21', 'minus 21', '-21 pounds'.replace(' pounds', '')]) ok(q.check(a).correct, `checker-accept: −£21 accepts "${a}"`);
q = mk({ k: 'ctx', f: 4, a: -7, b: 6, h: 2, w: 0 }); ok(q.answerText === '−19 °C', 'make: freezer −7 − 2 × 6 = −19 °C');
hint(q, '-13', /every hour for 2 hours/, 'one hour');
q = mk({ k: 'mean', l: [-3, 5, -8, 2] }); ok(q.text === 'Find the mean of these temperatures: −3 °C, 5 °C, −8 °C, 2 °C.' && q.answerText === '−1 °C', 'make: the mean of −3, 5, −8, 2 is −1');
hint(q, '-4', /That is the total/, 'the total');
for (let i = 0; i < 4000; i++) {
  const chars = '0123456789-−+,.£°C <abcmnus:='; let s = ''; const len = 1 + Math.floor(rnd() * 14);
  for (let j = 0; j < len; j++) s += chars[Math.floor(rnd() * chars.length)];
  for (const qq of [q, mk({ k: 'ord', l: [3, -7, 0, -2, 5] }, 'bronze'), mk({ k: 'mix', f: 1, a: 6, b: -7, c: -5, s: 1 })]) {
    let res; try { res = qq.check(s); } catch (e) { res = null; }
    ok(res && typeof res.correct === 'boolean' && typeof res.feedback === 'string' && res.feedback.length > 3, `fuzz: check("${s}") threw or said nothing`);
  }
}

// ── 4. small, private, offline ──
const src = fs.readFileSync(path.join(DIR, 'negative-numbers.js'), 'utf8'), bytes = Buffer.byteLength(src);
ok(bytes <= 18 * 1024, `size: negative-numbers.js is ${bytes} bytes (budget 18 KB, SKILL_KB in tests/worksheets.test.js)`);
for (const bad of ['localStorage', 'sessionStorage', 'document.cookie', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'indexedDB', 'http://', 'https://', 'eval(', 'new Function'])
  ok(!src.includes(bad), `privacy: the skill code uses ${bad}`);

console.log(`worksheets-negative-numbers: ${stats.bronze.n} bronze, ${stats.silver.n} silver, ${stats.gold.n} gold questions recomputed exactly, ` +
  `${stats.bronze.lines + stats.silver.lines + stats.gold.lines} number lines and ${stats.bronze.jumps + stats.silver.jumps + stats.gold.jumps} jumps read back; gold ${JSON.stringify(stats.gold.kinds)}; skill file ${bytes} bytes`);
if (fail) console.log('failures by kind:', JSON.stringify(fails));
console.log(pass + '/' + (pass + fail) + ' checks passed');
process.exit(fail ? 1 : 0);
