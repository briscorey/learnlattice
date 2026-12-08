// Rearranging formulas generator: every answer, every level, every balance step and function machine, the checker.
// Verified INDEPENDENTLY of the skill's parser: the printed formula ("Make a the subject of v² = u² + 2as") and the
// printed answer ("a = (v² − u²)/(2s)") are turned into JavaScript here. At random points the answer gives the
// subject, and the formula must then balance; every printed step must balance at the same points; the function
// machine's "Build" row, applied to the subject, must give the left-hand side, and its "Undo" row must give it back.
// Run: node tests/worksheets-rearranging.test.js
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '../static/js/worksheets');
const L = require(path.join(DIR, 'engine.js'));
require(path.join(DIR, 'rearranging-formulas.js'));
const SK = L.skills['rearranging-formulas'];

let pass = 0, fail = 0;
const fails = {};
function ok(cond, msg) {
  if (cond) { pass++; return true; }
  fail++; const k = msg.split(':')[0]; fails[k] = (fails[k] || 0) + 1;
  if (fails[k] <= 5) console.log('FAIL', msg);
  return false;
}

// ── independent evaluator for the printed text: − ² √( π ½, side by side means × ──
const cache = {};
function fn(text) {
  if (cache[text]) return cache[text];
  let s = text.replace(/−/g, '-').replace(/\s+/g, '');
  if (/[^0-9a-zA-Z+\-/()²√π½.]/.test(s)) throw new Error('unexpected character in ' + text);
  s = s.replace(/([0-9a-zA-Z)²½π])(?=[a-zA-Z(√π½])/g, '$1*').replace(/²/g, '**2');
  s = s.replace(/([a-zA-Z])/g, 'E.$1').replace(/π/g, 'Math.PI').replace(/√/g, 'Math.sqrt').replace(/½/g, '(1/2)');
  s = s.replace(/(^|[(*/+\-])-(E\.[a-zA-Z])\*\*2/g, '$1-($2**2)');
  return (cache[text] = Function('E', '"use strict";return (' + s + ');'));
}
const val = (text, env) => fn(text)(env);
const close = (a, b) => isFinite(a) && isFinite(b) && Math.abs(a - b) <= 1e-7 * Math.max(1, Math.abs(a), Math.abs(b));
let seedR = 86420;
function rnd() { seedR = (seedR * 1103515245 + 12345) % 2147483648; return seedR / 2147483648; }
const strip = h => h.replace(/<span class="wrf-fr"><span>(.*?)<\/span><span>(.*?)<\/span><\/span>/g, '($1)/($2)').replace(/<sup>2<\/sup>/g, '²')
  .replace(/√<span class="wrf-rt">(.*?)<\/span>/g, '√($1)').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const ascii = t => t.replace(/−/g, '-').replace(/²/g, '^2').replace(/√/g, 'sqrt').replace(/π/g, 'pi').replace(/½/g, '(1/2)');
function points(subject, formula, answer, n) {   // values for the other letters; the subject from the answer
  const lets = [...new Set(formula.match(/[a-zA-Z]/g))].filter(l => l !== subject), out = [];
  for (let k = 0; k < 400 && out.length < n; k++) {
    const e = {}; for (const l of lets) e[l] = 0.5 + rnd() * 9;
    const x = val(answer, e);
    if (isFinite(x) && Math.abs(x) > 1e-4) { e[subject] = x; out.push(e); }
  }
  return out;
}
const APPLY = { '+': (v, x) => v + x, '−': (v, x) => v - x, '×': (v, x) => v * x, '÷': (v, x) => v / x };
function run(v, ops, e) {                         // apply machine operations ("× 3", "√", "( )²") to a value
  for (const o of ops) v = o === '√' ? Math.sqrt(v) : o === '( )²' ? v * v : APPLY[o[0]](v, val(o.slice(2), e));
  return v;
}

// ── 1. every answer, every level, many seeds ──
const SEEDS = 100, N = 30, stats = {};
for (const level of L.LEVELS) {
  const st = stats[level] = { n: 0, root: 0, twice: 0, pi: 0, letters: 0, mach: 0, slips: 0 };
  for (let s = 0; s < SEEDS; s++) {
    const seed = L.newCode();
    for (const ver of ['A', 'B']) {
      const sh = L.sheet(SK, { seed, level, n: N, ver });
      ok(sh.questions.length === N && new Set(sh.questions.map(q => q.text)).size === N, `count: ${sh.code} has a repeat or the wrong count`);
      for (const q of sh.questions) {
        st.n++;
        const tag = `${level} ${sh.code} Q${q.num} ${q.text} -> ${q.answerText}`;
        const m = q.text.match(/^Make ([a-zA-Z]) the subject of (.+) = (.+)$/), a = q.answerText.match(/^([a-zA-Z]) = (.+)$/);
        if (!ok(m && a && a[1] === m[1], `shape: question or answer cannot be read: ${tag}`)) continue;
        const S = m[1], lhs = m[2], rhs = m[3], ans = a[2], F = lhs + ' = ' + rhs;
        ok(!new RegExp('(^|[^a-zA-Z])' + S + '([^a-zA-Z]|$)').test(ans.replace(/[a-zA-Z]/g, c => ' ' + c + ' ')), `answer: the subject is still in the answer: ${tag}`);
        ok([...ans.matchAll(/[a-zA-Z]/g)].every(c => F.includes(c[0])), `answer: a letter that is not in the formula: ${tag}`);
        const P = points(S, F, ans, 6);
        if (!ok(P.length >= 4, `points: the answer is hardly ever defined: ${tag}`)) continue;
        ok(P.every(e => close(val(lhs, e), val(rhs, e))), `answer: the formula does not balance with this answer: ${tag}`);
        ok(strip(q.answerHtml) .replace(/[()]/g, '') === q.answerText.replace(/[()]/g, ''), `html: the answer html differs from the text: ${tag}`);
        // every balance step balances at the same points, the last one is the answer
        const rows = q.steps.filter(x => x.k === 'rf' && x.eq);
        ok(rows.length >= 1 && rows.map(x => x.op).join('|') === q.ops.join('|'), `steps: steps differ from the operations: ${tag}`);
        for (const r of rows) {
          const [l2, r2] = r.eq.split(' = ');
          ok(P.every(e => close(val(l2, e), val(r2, e))), `steps: "${r.eq}" does not balance: ${tag}`);
        }
        const last = rows[rows.length - 1].eq.split(' = ');
        ok(last.includes(S) && last.includes(ans), `steps: the last step is not "${S} = ${ans}": ${tag}`);
        ok(q.steps.some(x => x.f === 'fin') === (last[0] !== S), `steps: "so ${S} = …" line missing or extra: ${tag}`);
        // the function machine: Build turns the subject into the left-hand side, Undo turns it back
        const mach = q.steps.find(x => x.k === 'mach');
        if (mach) {
          st.mach++;
          const all = [...mach.html.matchAll(/<span class="wrf-op [^"]*">(.*?)<\/span><i>/g)].map(x => strip(x[1])), half = all.length / 2;
          const build = all.slice(0, half), undo = all.slice(half);
          ok(half === q.ops.length && /^[a-zA-Z]$/.test(lhs), `machine: one machine step per balance step: ${tag}`);
          ok(P.every(e => close(run(e[S], build, e), val(lhs, e)) && close(run(val(lhs, e), undo, e), e[S])), `machine: Build does not make ${lhs} or Undo does not give ${S} back (${build} / ${undo}): ${tag}`);
        }
        // the checker: the answer in every sensible form; equivalent forms; wrong ones get a hint
        const A = ascii(ans);
        for (const f of [q.answerText, ans, A, `${A} = ${S}`, ` ${S}=${A} `, `(${A})*1`, `2*(${A})/2`, `-(-(${A}))`, `${S} = ${A} + 0`])
          ok(q.check(f).correct, `accept: "${f}" rejected: ${tag}`);
        const fm = ans.match(/^\((.+)\)\/\((.+)\)$/);
        if (fm && !/[()]/.test(fm[1] + fm[2])) ok(q.check(`(-(${ascii(fm[1])}))/(-(${ascii(fm[2])}))`).correct, `accept: minus top and bottom rejected: ${tag}`);
        for (const w of [`(${A}) + 1`, `2*(${A})`, `-(${A})`, `(${A})^2 + 1`, `(${A})/(2-2)`, `(${A})*(3-3)`]) {
          const r = q.check(w);
          ok(!r.correct && (r.kind === 'wrong') && r.feedback.length > 25, `reject: "${w}" accepted or no hint (${r.kind}): ${tag}`);
        }
        let r = q.check(`${A} + ${S} - ${S}`); ok(!r.correct && r.kind === 'form', `reject: the subject on both sides not flagged: ${tag}`);
        r = q.check(`${A} + Z`); ok(!r.correct && r.kind === 'parse' && /no letter/.test(r.feedback), `reject: unknown letter not flagged: ${tag}`);
        // known slips are really wrong, and get their own hint (not the numeric test)
        for (const w of q.wrong.split('|').map(x => x.split('~')[0])) {
          const isWrong = P.some(e => { const v = val(w, e); return !isFinite(v) || !close(v, e[S]); });
          ok(isWrong, `slip: listed slip "${w}" is actually right: ${tag}`);
          r = q.check(w); st.slips++;
          ok(!r.correct && r.kind === 'wrong' && !/^Substitute to check/.test(strip(r.feedback)), `slip: "${w}" has no specific hint (${strip(r.feedback)}): ${tag}`);
        }
        // level rules
        const nOps = q.ops.length, root = /√/.test(F + ans), twice = q.ops.includes('f');
        if (root) st.root++; if (twice) st.twice++; if (/π/.test(F)) st.pi++; if (!/\d/.test(F)) st.letters++;
        if (level === 'bronze') ok(nOps === 1 && !root && !/π/.test(F), `bronze: one step, no roots: ${tag}`);
        else if (level === 'silver') ok(nOps <= 3 && !root && !/²/.test(F), `silver: up to three steps, no powers: ${tag}`);
        else ok(root || twice || /²/.test(F) || nOps >= 3, `gold: a root, a power, the subject twice or three steps: ${tag}`);
      }
    }
  }
}
const pc = (l, k) => (100 * stats[l][k] / stats[l].n).toFixed(0) + '%';
ok(stats.silver.letters / stats.silver.n > 0.2 && stats.silver.letters / stats.silver.n < 0.8, `silver: letter-only formulas in ${pc('silver', 'letters')} (want 20–80%)`);
ok(stats.gold.root / stats.gold.n > 0.25 && stats.gold.twice / stats.gold.n > 0.2, `gold: roots in ${pc('gold', 'root')}, subject twice in ${pc('gold', 'twice')} (want > 25%, > 20%)`);
ok(stats.bronze.mach === stats.bronze.n, 'bronze: every question has a function machine');

// ── 2. reproducible sheets, versions differ, codes round-trip ──
const same = [0, 0];
for (let s = 0; s < 200; s++) {
  const seed = L.newCode(), level = L.LEVELS[s % 3], n = 6 + (s % 25);
  const a = L.sheets(SK, { seed, level, n, v: 4 }), b = L.sheets(SK, { seed, level, n, v: 4 });
  const flat = x => JSON.stringify(x.map(y => y.questions.map(q => q.text + '|' + q.answerText)));
  ok(flat(a) === flat(b), `reproduce: ${seed} ${level} differs on rebuild`);
  // science formulas (v = u + at, A = πr²) only vary by subject (the skill pools them so repeats stay rare)
  for (let v = 1; v < 4; v++) {
    const sm = a[v].questions.filter((q, i) => q.text === a[0].questions[i].text).length;
    same[0] += sm; same[1] += n;
    ok(sm <= Math.ceil(n / 3), `versions: version ${a[v].ver} copies version A (${sm} of ${n}) ${seed} ${level}`);
  }
  const c = L.parseCode(a[2].code);
  ok(c && L.sheet(SK, c).questions.map(q => q.text).join() === a[2].questions.map(q => q.text).join(), `code: sheet from code ${a[2].code} differs`);
}

ok(same[0] / same[1] < 0.08, `versions: ${(100 * same[0] / same[1]).toFixed(1)}% of questions repeat in the same place in another version (want < 8%)`);

// ── 3. the brief's examples: equivalent forms accepted, the classic slips named ──
const mk = (f, s, st, w, m, tw) => SK.make({ f, s, st, w, m, tw });
const hint = (q, a, re, msg) => { const r = q.check(a); ok(!r.correct && re.test(strip(r.feedback || '')), `hint: ${q.text} "${a}" ${msg} (got: ${strip(r.feedback || '')})`); };
const yes = (q, list) => list.forEach(a => ok(q.check(a).correct, `checker-accept: ${q.text} accepts "${a}" (${strip(q.check(a).feedback)})`));
let q = mk('y = x + 5', 'x', '− 5:y − 5 = x', 'y + 5~s', 1);
ok(q.answerText === 'x = y − 5', 'make: y = x + 5 gives x = y − 5');
yes(q, ['x = y - 5', 'y-5', '(y − 5)', 'x=(y-5)', '-5+y', 'y - 5 = x', 'X = y - 5']);
hint(q, 'y + 5', /Check the signs/, 'added instead of subtracting');
q = mk('A = lw', 'l', '÷ w:A/w = l', 'Aw~x', 1);
yes(q, ['A/w', 'l = A/w', 'a/w', 'A÷w', 'A * w^-1', '(A)/(w)', '1/w*A']);
hint(q, 'w/A', /upside down/, 'upside down');
q = mk('y = 3x + 5', 'x', '− 5:y − 5 = 3x|÷ 3:(y − 5)/3 = x', 'y/3 − 5~o|(y + 5)/3~s', 1);
ok(q.answerText === 'x = (y − 5)/3', 'make: y = 3x + 5 gives x = (y − 5)/3');
yes(q, ['(y-5)/3', 'x = (y − 5)/3', 'y/3 - 5/3', '(5 - y)/(-3)', '1/3(y-5)', '(1/3)(y - 5)', '(y-5)÷3', '(y-5)*3^-1', '−(5 − y)/3']);
hint(q, 'y - 5/3', /brackets are missing.*whole top/, 'y − 5/3');
hint(q, 'y/3 - 5', /reverse order/, 'undid in the wrong order');
hint(q, '(y+5)/3', /Check the signs/, 'sign');
hint(q, 'y - 5', /You have found 3x, not x on its own\. Next step: divide both sides by 3/, 'stopped a step early');
hint(q, '3y + 5', /Substitute to check: when y = \d+, x should be \d+, but your answer gives/, 'a wild guess gets a numeric test');
let r = q.check('x = 3x + 5'); ok(!r.correct && r.kind === 'form' && /still has x/.test(strip(r.feedback)), 'checker: x on both sides is flagged');
r = q.check('y = (x-5)/3'); ok(!r.correct && r.kind === 'parse' && /Make x the subject/.test(strip(r.feedback)), 'checker: the wrong subject is a friendly parse message');
q = mk('v² = u² + 2as', 'a', '− u²:v² − u² = 2as|÷ 2s:(v² − u²)/(2s) = a', '(v − u)/(2s)~x|(v² + u²)/(2s)~s');
yes(q, ['(v^2-u^2)/(2s)', '(v^2-u^2)/2s', '(v²−u²)/2/s', '(v*v - u*u)/(2*s)', 'a = (v^2 - u^2) / (2 * s)', '(v^2-u^2)÷2s']);
hint(q, 'v^2 - u^2/2s', /brackets are missing.*whole top/, 'missing top bracket');
hint(q, '(v^2-u^2)/2', /Substitute to check|found/, 'forgot s');
q = mk('v² = u² + 2as', 'u', '− 2as:v² − 2as = u²|√:√(v² − 2as) = u', 'v − √(2as)~Square root the whole side|√(v² + 2as)~s');
yes(q, ['sqrt(v^2-2as)', '√(v²−2as)', '(v^2-2as)^(1/2)', 'u = sqrt(v^2 - 2*a*s)', '±√(v²−2as)', '+-sqrt(v^2-2as)']);
ok(/positive square root/.test(q.check('±√(v²−2as)').feedback), 'checker: ± accepted with a note about the positive root');
hint(q, 'v - sqrt(2as)', /Square root the whole side/, 'root of a difference');
hint(q, 'v^2 - 2as', /You have found u², not u on its own\. Next step: square root both sides/, 'u² instead of u');
hint(q, 'sqrt v^2-2as', /√ must cover everything/, 'root without brackets');
q = mk('ax + b = cx + d', 'x', '− cx:ax − cx + b = d|− b:ax − cx = d − b|f:x(a − c) = d − b|÷ (a − c):x = (d − b)/(a − c)', '(d + b)/(a − c)~s', 0, 1);
yes(q, ['(d-b)/(a-c)', '(b-d)/(c-a)', '(d − b) ÷ (a − c)', '-(b-d)/(a-c)', 'x = (d-b)/(a-c)']);
hint(q, '(d-b)/a-c', /brackets are missing.*whole bottom/, 'missing bottom bracket');
hint(q, '(d+b)/(a-c)', /a term that moves to the other side changes sign/, 'sign of b');
r = q.check('(d - cx - b)/a'); ok(!r.correct && r.kind === 'form' && /then factorise/.test(strip(r.feedback)), 'checker: subject twice left in, told to factorise');
q = mk('y = (2x + 3)/5', 'x', '× 5:5y = 2x + 3|− 3:5y − 3 = 2x|÷ 2:(5y − 3)/2 = x', '(5y + 3)/2~s', 1);
yes(q, ['(5y-3)/2', '5y/2 - 3/2', '2.5y - 1.5', '(5y-3)*0.5']);
q = mk('A = πr²', 'r', '÷ π:A/π = r²|√:√(A/π) = r', 'x~x', 1);
yes(q, ['sqrt(A/pi)', '√(A/π)', 'sqrt(A)/sqrt(pi)', '(A/π)^(1/2)', 'r = sqrt(a/pi)']);
hint(q, 'A/pi', /You have found r², not r/, 'stopped at r²');
hint(q, 'sqrt(A)/pi', /√ must cover|Substitute to check/, 'root of A only');
q = mk('s = d/t', 't', '× t:st = d|÷ s:t = d/s', 'ds~x');
hint(q, 's/d', /upside down/, 'upside down');
for (const [a, re] of [['', /Type/], ['x = = 3', /one equals/], ['(y-5/3', /not closed/], ['y--5', /Two signs/], ['x2', /number first/], ['y # 3', /can’t read/], ['y = 3', /Make t the subject/]])
  { r = q.check(a); ok(!r.correct && r.kind === 'parse' && re.test(strip(r.feedback)), `checker-parse: "${a}" gives a friendly message (${strip(r.feedback)})`); }
for (let i = 0; i < 5000; i++) {
  const chars = '0123456789xyvtsd=+-*/^()√π .²±'; let s = ''; const len = 1 + Math.floor(rnd() * 16);
  for (let j = 0; j < len; j++) s += chars[Math.floor(rnd() * chars.length)];
  let res; try { res = q.check(s); } catch (e) { res = null; }
  ok(res && typeof res.correct === 'boolean' && typeof res.feedback === 'string' && res.feedback.length > 3, `fuzz: check("${s}") threw or said nothing`);
}

// ── 4. small, private, offline ──
const src = fs.readFileSync(path.join(DIR, 'rearranging-formulas.js'), 'utf8'), bytes = Buffer.byteLength(src);
ok(bytes <= 21 * 1024, `size: rearranging-formulas.js is ${bytes} bytes (budget 21 KB: it carries its own parser for fractions and roots)`);
for (const bad of ['localStorage', 'sessionStorage', 'document.cookie', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'indexedDB', 'http://', 'https://', 'eval(', 'new Function'])
  ok(!src.includes(bad), `privacy: the skill code uses ${bad}`);

console.log(`worksheets-rearranging: ${stats.bronze.n} bronze, ${stats.silver.n} silver, ${stats.gold.n} gold answers checked by putting them back into the formula; ` +
  `${stats.bronze.slips + stats.silver.slips + stats.gold.slips} listed slips each got their own hint; gold ${pc('gold', 'root')} roots, ${pc('gold', 'twice')} subject twice, ${pc('gold', 'pi')} with π; skill file ${bytes} bytes`);
console.log(pass + '/' + (pass + fail) + ' checks passed');
process.exit(fail ? 1 : 0);
