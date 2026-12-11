// Circles generator: every answer recomputed, every level, every drawn shape read back, the answer checker.
// Verified INDEPENDENTLY of the skill: the printed question ("Find the area of a semicircle with diameter 12 cm. Give
// your answer to 1 decimal place.", "A circle has area 49π cm². Find its radius.", the wheel) is read here and worked
// out here in exact decimal arithmetic (BigInt, 39 decimal places, π to 39 places, integer square roots), so the
// rounding to 1 decimal place is never at the mercy of floating point. The printed answer is compared with a value
// formatted here (1 dp, a whole number or "a + bπ" with its unit). Every question's shape is read back from its SVG
// (circle, semicircle or quarter circle; the radius or diameter drawn with the right length through the right point
// and labelled with the value in the question), every perimeter picture's curved and straight labels, the rounding
// line (the first four decimal places) and the last line.
// Run: node tests/worksheets-circles.test.js
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '../static/js/worksheets');
const L = require(path.join(DIR, 'engine.js'));
require(path.join(DIR, 'circles.js'));
const SK = L.skills.circles;

let pass = 0, fail = 0;
const fails = {};
function ok(cond, msg) {
  if (cond) { pass++; return true; }
  fail++; const k = msg.split(':')[0]; fails[k] = (fails[k] || 0) + 1;
  if (fails[k] <= 5) console.log('FAIL', msg);
  return false;
}
const strip = h => String(h).replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<\/span><span/g, '</span> <span').replace(/<\/?(b|i|span)( [^>]*)?>/g, '').replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&nbsp;|&#160;/g, ' ').replace(/\s+/g, ' ').trim();

// ── exact decimals: BigInt scaled by 10^39 ──
const E = 39n, S = 10n ** E;
const PI = 3141592653589793238462643383279502884197n;                 // π × 10^39
const D = s => { const [w, f = ''] = String(s).split('.'); return BigInt(w + f.padEnd(Number(E), '0').slice(0, Number(E))); };
const mul = (a, b) => a * b / S, div = (a, b) => a * S / b;
function isqrt(n) { if (n < 2n) return n; let x = BigInt(Math.floor(Math.sqrt(Number(n)))); for (;;) { const y = (x + n / x) >> 1n; if (y >= x && x * x <= n && (x + 1n) * (x + 1n) > n) return x; x = y; if (x * x <= n && (x + 1n) * (x + 1n) > n) return x; } }
const sqrtD = a => isqrt(a * S);
const r1 = a => { const t = a * 10n, q = t / S, rem = t % S; return rem * 2n >= S ? q + 1n : q; };    // tenths, half up (all values positive)
const t1 = a => { const q = r1(a); return (q / 10n) + '.' + (q % 10n); };
const trunc4 = a => { const q = a * 10000n / S; return (q / 10000n) + '.' + String(q % 10000n).padStart(4, '0') + '…'; };
const num = a => { let s = (a / S) + '.' + String(a % S).padStart(Number(E), '0'); return s.replace(/0+$/, '').replace(/\.$/, ''); };
const val = a => Number(a) / 1e39;
const nearHalf = a => { const t = (a * 10n) % S; const d = t * 2n - S; return (d < 0n ? -d : d) < S / 500n; };

// ── read a question ──
function readQ(t) {
  let m;
  if ((m = t.match(/^A circle has (radius|diameter) ([\d.]+) (cm|m|mm)\. What is its (diameter|radius)\?$/))) {
    if (m[1] === m[4]) throw new Error('asks for what it gives: ' + t);
    const v = D(m[2]); return { kind: 'rd', g: m[1][0], v, u: m[3], exact: m[1] === 'radius' ? 2n * v : v / 2n, round: false, want: m[4][0] };
  }
  if ((m = t.match(/^Find the (circumference|area|perimeter) of a (circle|semicircle|quarter circle) with (radius|diameter) ([\d.]+) (cm|m|mm)\. Give your answer (to 1 decimal place|in terms of π)\.$/))) {
    const what = m[1], sh = m[2], g = m[3][0], v = D(m[4]), r = g === 'r' ? v : v / 2n, u = m[5], pi = m[6] !== 'to 1 decimal place';
    let p = 0n, c = 0n, kind;
    if (what === 'circumference') { if (sh !== 'circle') throw new Error('circumference of a part: ' + t); p = 2n * r; kind = 'C'; }
    else if (what === 'area') { const f = sh === 'circle' ? 1n : sh === 'semicircle' ? 2n : 4n; p = mul(r, r) / f; kind = { circle: 'A', semicircle: 'sA', 'quarter circle': 'qA' }[sh]; }
    else { if (sh === 'circle') throw new Error('perimeter of a circle: ' + t); if (sh === 'semicircle') { p = r; c = 2n * r; kind = 'sP'; } else { p = r / 2n; c = 2n * r; kind = 'qP'; } }
    return { kind, sh, g, v, r, u, pi, p, c, unit: what === 'area' ? u + '²' : u, round: !pi };
  }
  if ((m = t.match(/^A circle has (circumference|area) ([\d.]+)(π)? (cm|m|mm)(²)?\. Find its (radius|diameter)\.( Give your answer to 1 decimal place\.)?$/))) {
    const isC = m[1] === 'circumference', X = D(m[2]), xp = !!m[3], want = m[6][0];
    if (isC === !!m[5]) throw new Error('unit: ' + t);
    if (xp === !!m[7]) throw new Error('exact answers need no rounding, others do: ' + t);
    const d = isC ? (xp ? X : div(X, PI)) : 2n * (xp ? sqrtD(X) : sqrtD(div(X, PI)));
    const ans = want === 'd' ? d : d / 2n;
    if (xp) ok(isC ? true : isqrt(X / S) ** 2n * S === X, `reverse: a π area that is not a square number: ${t}`);
    return { kind: isC ? 'rC' : 'rA', X, xp, want, u: m[4], exact: xp ? ans : null, value: ans, round: !xp, unit: m[4] };
  }
  if ((m = t.match(/^(\w+)’s bicycle wheel has diameter (\d+) cm\. How far does the bicycle travel in (\d+) full turns of the wheel\? Give your answer to 1 decimal place\.$/)))
    return { kind: 'wh', d: D(m[2]), n: BigInt(m[3]), p: D(m[2]) * BigInt(m[3]), c: 0n, u: 'cm', unit: 'cm', round: true, pi: false, g: 'd', v: D(m[2]) };
  throw new Error('unknown question ' + t);
}
const pform = (p, c) => (p ? (p === S ? '' : num(p)) + 'π' : '') + (c ? (p ? ' + ' : '') + num(c) : '');

let seedR = 24681;
function rnd() { seedR = (seedR * 1103515245 + 12345) % 2147483648; return seedR / 2147483648; }

// ── 1. every answer, every level, many seeds ──
const SEEDS = 150, NQ = 30, stats = {};
for (const level of L.LEVELS) {
  const st = stats[level] = { n: 0, kinds: {}, pi: 0, shapes: 0, pics: 0 };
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
        st.kinds[P.kind] = (st.kinds[P.kind] || 0) + 1;
        // the value, worked out here
        const V = P.exact != null ? P.exact : P.value != null ? P.value : mul(P.p, PI) + P.c;
        if (P.round) ok(!nearHalf(V), `edge: the value ${num(V)} is too close to a rounding boundary: ${tag}`);
        const want = (P.pi ? pform(P.p, P.c) : P.round ? t1(V) : num(V)) + ' ' + (P.unit || P.u);
        ok(q.answerText === want, `value: printed ${q.answerText}, computed ${want}: ${tag}`);
        ok(strip(q.answerHtml) === q.answerText, `html: the answer html: ${tag}`);
        ok(strip(q.html) === q.text, `html: the question html (${strip(q.html)}) differs from the text: ${tag}`);
        ok(q.equation === true, `equation: every question is a sentence: ${tag}`);
        if (P.pi) st.pi++;
        // ── the shape in the question, read back ──
        const svg = (q.html.match(/<svg class="wci-fig"[^>]*>([\s\S]*?)<\/svg>/) || [])[1];
        if (ok(svg, `shape: no shape drawn: ${tag}`)) {
          st.shapes++;
          const shape = /<circle class="wci-sh" cx="80" cy="75" r="58"/.test(svg) ? 'circle' : /<path class="wci-sh" d="M18 106A62 62 0 0 1 142 106Z"/.test(svg) ? 'semicircle' : /<path class="wci-sh" d="M30 125L30 25A100 100 0 0 1 130 125Z"/.test(svg) ? 'quarter circle' : '?';
          ok(shape === (P.sh || 'circle'), `shape: drew a ${shape}, the question is about a ${P.sh || 'circle'}: ${tag}`);
          const ln = [...svg.matchAll(/<line class="wci-l([rd])( wci-un)?" x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)"\/><text class="wci-t[rd]" x="[\d.]+" y="[\d.]+">([^<]+)<\/text>/g)];
          if (ok(ln.length === 1, `shape: ${ln.length} labelled lengths: ${tag}`)) {
            const [, k, un, x1, y1, x2, y2, lab] = ln[0], len = Math.hypot(x2 - x1, y2 - y1);
            const R = shape === 'circle' ? 58 : shape === 'semicircle' ? 62 : 100, c0 = shape === 'circle' ? [80, 75] : shape === 'semicircle' ? [80, 106] : [30, 125];
            const isR = k === 'r', from = Math.hypot(x1 - c0[0], y1 - c0[1]) < 0.5, mid = Math.hypot((+x1 + +x2) / 2 - c0[0], (+y1 + +y2) / 2 - c0[1]) < 0.5;
            ok(Math.abs(len - (isR ? R : 2 * R)) < 0.6 && (isR ? from : mid), `shape: the ${isR ? 'radius' : 'diameter'} is drawn ${len.toFixed(1)} long (${isR ? 'from' : 'through'} the centre?): ${tag}`);
            if (P.kind === 'rC' || P.kind === 'rA') {
              ok(un && lab === (P.want === 'd' ? 'd = ?' : 'r = ?') && k === P.want, `shape: the unknown ${P.want} is not marked: ${tag}`);
              const inside = (svg.match(/<text class="wci-tin"[^>]*>([^<]+)<\/text>/) || [])[1];
              ok(inside === (P.kind === 'rC' ? 'C = ' : 'A = ') + num(P.X) + (P.xp ? 'π' : '') + ' ' + P.u + (P.kind === 'rA' ? '²' : ''), `shape: the label inside reads ${inside}: ${tag}`);
            } else {
              ok(!un && k === P.g && lab === num(P.v) + ' ' + P.u, `shape: labelled ${k} "${lab}", the question gives ${P.g} ${num(P.v)} ${P.u}: ${tag}`);
            }
          }
          if (shape === 'quarter circle') ok(/<path class="wci-ra" d="M30 113h12v12"\/>/.test(svg), `shape: the quarter circle has no right angle: ${tag}`);
        }
        // ── accepted forms, built here ──
        const unit = P.unit || P.u, forms = [q.answerText, ' ' + q.answerText + ' ', q.answerText.replace(' ', '')];
        if (P.pi) {
          const p = num(P.p), c = num(P.c);
          forms.push(pform(P.p, P.c), pform(P.p, P.c).replace('π', 'pi'), pform(P.p, P.c).replace('π', ' π'));
          if (P.c) forms.push(c + ' + ' + (P.p === S ? '' : p) + 'π', c + '+' + p + 'pi');
          if (P.p % (S / 4n)) { /* not a quarter */ } else if (P.p % S) { const nq = P.p * 4n / S; const g = nq % 2n ? 4n : 2n; forms.push(`${nq * g / 4n}π/${g}` + (P.c ? ' + ' + c : '')); }
          if (unit.endsWith('²')) forms.push(pform(P.p, P.c) + ' ' + unit.replace('²', '2'), pform(P.p, P.c) + ' sq ' + unit.replace('²', ''));
        } else {
          const plain = q.answerText.replace(' ' + unit, '');
          forms.push(plain, plain + unit, 'r = ' + plain, '≈ ' + plain);
          if (unit.endsWith('²')) forms.push(plain + ' ' + unit.replace('²', '2'), plain + ' sq ' + unit.replace('²', ''), plain + unit.replace('²', '^2'));
          if (P.round) { const q2 = V * 100n / S + ((V * 100n) % S * 2n >= S ? 1n : 0n); forms.push((q2 / 100n) + '.' + String(q2 % 100n).padStart(2, '0')); }
          if (!P.round && !num(V).includes('.')) forms.push(num(V) + '.0');
        }
        for (const a of forms) { const r = q.check(a); ok(r.correct, `accept: "${a}" rejected (${strip(r.feedback || '')}): ${tag}`); }
        // ── wrong answers: never "Correct", always a hint ──
        const vv = val(V), step = P.round ? 0.1 : 1;
        for (const w of [vv + step, vv - step, vv * 2, vv / 2].filter(w => w > 0)) {
          const s = P.round ? w.toFixed(1) : String(+w.toFixed(3)), r = q.check(s);
          if (!P.pi) ok(!r.correct && r.feedback.length > 15, `reject: "${s}" accepted or no hint: ${tag}`);
        }
        if (P.pi) {
          const r = q.check(t1(V)); ok(!r.correct && r.kind === 'parse' && /in terms of π/.test(r.feedback), `pi: a decimal for "in terms of π" not named: ${tag}`);
          const r2 = q.check(num(P.p + S) + 'π' + (P.c ? ' + ' + num(P.c) : '')); ok(!r2.correct, `pi: a wrong π answer accepted: ${tag}`);
        } else if (P.kind !== 'rd' && P.kind !== 'rC' && P.kind !== 'rA') {
          const r = q.check(pform(P.p, P.c)); ok(!r.correct && r.kind === 'parse' && /1 decimal place/.test(r.feedback), `pi: an exact π answer for a 1 dp question not named: ${tag}`);
        }
        // the classic slips each kind names (only where the slip gives a different answer)
        const H = (wv, re, what) => { const s = P.round ? val(wv).toFixed(1) : num(wv); if (P.round ? r1(wv) === r1(V) : wv === V) return; const r = q.check(P.pi && wv % PI === 0n ? num(wv * S / PI) + 'π' : s); ok(!r.correct && re.test(r.feedback), `hint: ${what} (${s}) not named (${r.feedback}): ${tag}`); };
        const R = P.r, Dm = P.r != null ? 2n * P.r : null;
        if (P.kind === 'C' && P.g === 'r' && !P.pi) H(mul(R, PI), /not by 2/, 'πr');
        if (P.kind === 'A' && P.g === 'd' && !P.pi) H(mul(mul(Dm, Dm), PI), /used the diameter/, 'πd²');
        if ((P.kind === 'sA' || P.kind === 'qA') && !P.pi) H(mul(mul(R, R), PI), /whole circle/, 'the whole circle');
        if ((P.kind === 'sP' || P.kind === 'qP') && !P.pi) H(mul(P.p, PI), /only the curved edge/, 'the curved edge only');
        if (P.kind === 'qP' && !P.pi) H(mul(P.p, PI) + R, /two straight edges/, 'one radius');
        if (P.kind === 'rA') H((P.xp ? P.X : div(P.X, PI)) * (P.want === 'd' ? 2n : 1n), /square root/, 'r² for r');
        if (P.kind === 'rC' && P.want === 'r') H(P.xp ? P.X : div(P.X, PI), /diameter/, 'd for r');
        if (P.kind === 'wh') H(mul(P.d, PI), /Multiply by the \d+ turns/, 'one turn');
        if (P.round && P.kind !== 'rC' && P.kind !== 'rA') {
          const tr = (V * 10n / S); if (tr !== r1(V)) { const s = (tr / 10n) + '.' + (tr % 10n), r = q.check(s); ok(!r.correct && /Round to 1 decimal place|accurate/.test(r.feedback) || !r.correct && r.feedback.length > 20, `hint: truncated ${s}: ${tag}`); }
        }
        // ── the worked solution, read back ──
        const Hs = q.steps.map(x => L.stepHtml(x)), all = strip(Hs.join(' | '));
        ok(strip(Hs[Hs.length - 1]).endsWith('= ' + q.answerText), `steps: the last line (${strip(Hs[Hs.length - 1])}) does not end with the answer: ${tag}`);
        if (P.round) ok(all.includes(`${trunc4(V)} ≈ ${t1(V)} (1 decimal place)`), `steps: no rounding line ${trunc4(V)} ≈ ${t1(V)}: ${tag}`);
        if (P.g === 'd' && P.kind !== 'rd' && P.kind !== 'C' && P.kind !== 'wh') ok(all.includes(`r = d ÷ 2 = ${num(Dm)} ÷ 2 = ${num(R)}`), `steps: no "radius first" line: ${tag}`);
        if (P.kind === 'sP' || P.kind === 'qP') {
          const pic = Hs.join('').match(/<text class="wci-ta"[^>]*>([^<]+)<\/text><text class="wci-ts"[^>]*>([^<]+)<\/text>/);
          if (ok(pic, `picture: no curved and straight labels: ${tag}`)) {
            st.pics++;
            ok(pic[1] === (P.pi ? pform(P.p, 0n) : '≈ ' + t1(mul(P.p, PI))) + ' ' + P.u, `picture: the curved edge reads ${pic[1]}: ${tag}`);
            ok(pic[2] === num(P.c) + ' ' + P.u, `picture: the straight edges read ${pic[2]}: ${tag}`);
          }
        }
        if (P.kind === 'A' || P.kind === 'sA' || P.kind === 'qA') ok(all.includes(`π × ${num(R)}² = π × ${num(mul(R, R))} = ${pform(mul(R, R), 0n)}`), `steps: the substitution line: ${tag}`);
        // ── level rules ──
        if (level === 'bronze') {
          ok(['rd', 'C', 'A'].includes(P.kind) && !P.pi, `bronze: kind ${P.kind}: ${tag}`);
          if (P.kind === 'A') ok(P.g === 'r', `bronze: an area from the diameter: ${tag}`);
          if (P.v != null) ok(P.v % S === 0n, `bronze: a decimal length: ${tag}`);
        } else if (level === 'silver') {
          ok(['rd', 'C', 'A', 'sA', 'sP', 'qA', 'qP'].includes(P.kind) && !P.pi, `silver: kind ${P.kind}: ${tag}`);
          if (P.kind === 'A') ok(P.g === 'd', `silver: an area from the radius: ${tag}`);
        } else ok(P.pi || ['rC', 'rA', 'wh'].includes(P.kind) || P.v % S !== 0n, `gold: a plain bronze or silver question: ${tag}`);
      }
    }
  }
}
const share = (l, k) => (stats[l].kinds[k] || 0) / stats[l].n;
ok(['rd', 'C', 'A'].every(k => share('bronze', k) > 0.15), `bronze: mix (${JSON.stringify(stats.bronze.kinds)})`);
ok(['A', 'sA', 'sP', 'qA', 'qP'].every(k => share('silver', k) > 0.06), `silver: mix (${JSON.stringify(stats.silver.kinds)})`);
ok(['rC', 'rA', 'wh'].every(k => share('gold', k) > 0.04) && stats.gold.pi / stats.gold.n > 0.25, `gold: mix (${JSON.stringify(stats.gold.kinds)}, ${stats.gold.pi} in terms of π)`);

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
const mk = z => SK.make(Object.assign({}, z), 'gold');
let q, r;
const hint = (qq, a, re, msg) => { r = qq.check(a); ok(!r.correct && re.test(strip(r.feedback)), `hint: ${qq.text} "${a}" ${msg} (got: ${strip(r.feedback || '')})`); };
const acc = (qq, list) => list.forEach(a => ok(qq.check(a).correct, `checker-accept: ${qq.text} accepts "${a}"`));
q = mk({ k: 'rd', g: 'r', v: 7, u: 'cm' }); ok(q.answerText === '14 cm', 'make: radius 7 → diameter 14');
hint(q, '3.5', /twice the radius/, 'halved');
q = mk({ k: 'rd', g: 'd', v: 18, u: 'cm' }); ok(q.answerText === '9 cm', 'make: diameter 18 → radius 9');
q = mk({ k: 'C', g: 'r', v: 5, u: 'cm' }); ok(q.answerText === '31.4 cm', 'make: C of r = 5 is 31.4');
hint(q, '15.7', /not by 2/, 'πr'); acc(q, ['31.4', '31.4cm', '31.42', '31.41', 'C = 31.4 cm']);
q = mk({ k: 'C', g: 'd', v: 12, u: 'cm' }); ok(q.answerText === '37.7 cm', 'make: C of d = 12 is 37.7');
q = mk({ k: 'A', g: 'r', v: 6, u: 'cm' }); ok(q.answerText === '113.1 cm²', 'make: A of r = 6 is 113.1');
hint(q, '37.7', /circumference/, '2πr'); hint(q, '355.3', /Only the radius is squared/, '(πr)²'); acc(q, ['113.1 cm2', '113.1 sq cm', '113.1cm²', '113.10']);
hint(q, '113', /1 decimal place/, 'not rounded to 1 dp'); hint(q, '113.04', /π button/, '3.14');
q = mk({ k: 'A', g: 'd', v: 10, u: 'm' }); ok(q.answerText === '78.5 m²', 'make: A of d = 10 is 78.5');
hint(q, '314.2', /used the diameter/, 'πd²');
q = mk({ k: 'sA', g: 'd', v: 12, u: 'cm' }); ok(q.answerText === '56.5 cm²', 'make: semicircle d = 12 area 56.5');
hint(q, '113.1', /whole circle/, 'whole circle');
q = mk({ k: 'sP', g: 'd', v: 12, u: 'cm' }); ok(q.answerText === '30.8 cm', 'make: semicircle d = 12 perimeter 30.8');
hint(q, '18.8', /only the curved edge/, 'curved only'); hint(q, '37.7', /whole circle/, 'whole circumference');
q = mk({ k: 'qA', g: 'r', v: 8, u: 'cm' }); ok(q.answerText === '50.3 cm²', 'make: quarter r = 8 area 50.3');
q = mk({ k: 'qP', g: 'r', v: 8, u: 'cm' }); ok(q.answerText === '28.6 cm', 'make: quarter r = 8 perimeter 28.6');
hint(q, '20.6', /two straight edges/, 'one radius');
q = mk({ k: 'A', g: 'r', v: 6, u: 'cm', pi: 1 }); ok(q.answerText === '36π cm²', 'make: 36π');
acc(q, ['36π', '36pi', '36 π', '36π cm²', '36 pi cm2', '(36)π', '36×π', '36*pi']); hint(q, '113.1', /in terms of π/, 'a decimal');
q = mk({ k: 'sP', g: 'd', v: 10, u: 'cm', pi: 1 }); ok(q.answerText === '5π + 10 cm', 'make: 5π + 10');
acc(q, ['5π + 10', '5π+10', '10 + 5π', '10+5pi cm']); hint(q, '5π', /only the curved edge/, 'curved only');
q = mk({ k: 'qA', g: 'r', v: 5, u: 'cm', pi: 1 }); ok(q.answerText === '6.25π cm²', 'make: 6.25π');
acc(q, ['6.25π', '25π/4', '25/4π', '25/4 π']);
q = mk({ k: 'rA', x: 49, xp: 1, want: 'r', u: 'cm' }); ok(q.text === 'A circle has area 49π cm². Find its radius.' && q.answerText === '7 cm', 'make: area 49π → r = 7');
hint(q, '49', /square root/, 'r²'); acc(q, ['7', '7 cm', '7.0', 'r = 7']);
q = mk({ k: 'rC', x: 40, want: 'd', u: 'cm' }); ok(q.answerText === '12.7 cm', 'make: C = 40 → d = 12.7');
hint(q, '20', /not by 2/, 'C ÷ 2');
q = mk({ k: 'rC', x: 40, want: 'r', u: 'cm' }); ok(q.answerText === '6.4 cm', 'make: C = 40 → r = 6.4');
hint(q, '12.7', /diameter/, 'd for r');
q = mk({ k: 'rA', x: 200, want: 'r', u: 'cm' }); ok(q.answerText === '8.0 cm', 'make: A = 200 → r = 8.0');
acc(q, ['8.0', '8', '7.98', '8.0 cm']); hint(q, '63.7', /square root/, 'r²'); hint(q, '14.1', /Divide by π first/, '√200');
q = mk({ k: 'wh', g: 'd', v: 70, n: 10, w: 0, u: 'cm' }); ok(q.answerText === '2199.1 cm', 'make: wheel 70 cm × 10 turns = 2199.1');
hint(q, '219.9', /Multiply by the 10 turns/, 'one turn');
for (const bad of ['', '   ', 'abc', '3,5', '1/0', 'π+', '--5', 'ππ', '5π/0', '9'.repeat(50)]) { r = q.check(bad); ok(r && !r.correct && r.feedback.length > 3, `fuzz: "${bad}"`); }
for (let i = 0; i < 4000; i++) {
  const chars = '0123456789-−+,./πpi cm²^2×*()=r'; let s = ''; const len = 1 + Math.floor(rnd() * 14);
  for (let j = 0; j < len; j++) s += chars[Math.floor(rnd() * chars.length)];
  for (const qq of [q, mk({ k: 'sP', g: 'd', v: 10, u: 'cm', pi: 1 }), mk({ k: 'rA', x: 49, xp: 1, want: 'r', u: 'cm' })]) {
    let res; try { res = qq.check(s); } catch (e) { res = null; }
    ok(res && typeof res.correct === 'boolean' && typeof res.feedback === 'string' && res.feedback.length > 3, `fuzz: check("${s}") threw or said nothing`);
  }
}

// ── 4. small, private, offline ──
const src = fs.readFileSync(path.join(DIR, 'circles.js'), 'utf8'), bytes = Buffer.byteLength(src);
ok(bytes <= 16 * 1024, `size: circles.js is ${bytes} bytes (budget 16 KB)`);
for (const bad of ['localStorage', 'sessionStorage', 'document.cookie', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'indexedDB', 'http://', 'https://', 'eval(', 'new Function'])
  ok(!src.includes(bad), `privacy: the skill code uses ${bad}`);

console.log(`worksheets-circles: ${stats.bronze.n} bronze, ${stats.silver.n} silver, ${stats.gold.n} gold questions recomputed exactly (BigInt, π to 39 places), ` +
  `${stats.bronze.shapes + stats.silver.shapes + stats.gold.shapes} shapes and ${stats.silver.pics + stats.gold.pics} perimeter pictures read back; gold ${JSON.stringify(stats.gold.kinds)}; skill file ${bytes} bytes`);
if (fail) console.log('failures by kind:', JSON.stringify(fails));
console.log(pass + '/' + (pass + fail) + ' checks passed');
process.exit(fail ? 1 : 0);
