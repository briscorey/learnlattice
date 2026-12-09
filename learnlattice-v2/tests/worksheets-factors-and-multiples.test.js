// Factors, multiples and primes generator: every answer recomputed, every level, every diagram, the answer checker.
// Verified INDEPENDENTLY of the skill: the printed question ("List all the factors of 36.", "Write 60 as a product of
// prime factors.", "Find the highest common factor (HCF) of 60 and 72.", "A = 2³ × 3 and B = ... Find the LCM of A and
// B.", the bus, bell, light, roll, pack, ribbon and tile problems, "Two numbers have HCF 6 and LCM 72. One is 18. Find the
// other.") is read here and the answer worked out here by trial division. The
// diagrams are read back from the HTML: every factor tree's circled leaves are primes multiplying to the number, every
// rainbow's pairs multiply to the number and cover all its factors, every Venn diagram's three regions hold the right
// primes (the middle multiplies to the HCF, everything to the LCM).
// Run: node tests/worksheets-factors-and-multiples.test.js
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '../static/js/worksheets');
const L = require(path.join(DIR, 'engine.js'));
require(path.join(DIR, 'factors-and-multiples.js'));
const SK = L.skills['factors-and-multiples'];

let pass = 0, fail = 0;
const fails = {};
function ok(cond, msg) {
  if (cond) { pass++; return true; }
  fail++; const k = msg.split(':')[0]; fails[k] = (fails[k] || 0) + 1;
  if (fails[k] <= 5) console.log('FAIL', msg);
  return false;
}

// ── independent number theory, by trial division ──
const divisors = n => { const o = []; for (let d = 1; d <= n; d++) if (n % d === 0) o.push(d); return o; };
const prime = n => divisors(n).length === 2;
const primeFactors = n => { const o = []; let d = 2; while (n > 1) { if (n % d === 0) { o.push(d); n /= d; } else d++; } return o; };
const hcf = (a, b) => Math.max(...divisors(a).filter(d => b % d === 0));
const lcm = (a, b) => { let m = Math.max(a, b); while (m % a || m % b) m++; return m; };
const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
const index = l => { const c = new Map(); l.forEach(p => c.set(p, (c.get(p) || 0) + 1)); return [...c].map(([p, e]) => p + (e > 1 ? String(e).split('').map(d => SUP[d]).join('') : '')).join(' × '); };
const readIndex = s => s.split(' × ').flatMap(t => { const m = t.match(/^(\d+)([⁰¹²³⁴⁵⁶⁷⁸⁹]*)$/); const e = m[2] ? +m[2].split('').map(c => Object.keys(SUP).find(k => SUP[k] === c)).join('') : 1; return Array(e).fill(+m[1]); });
const product = l => l.reduce((a, b) => a * b, 1);
const sameBag = (a, b) => a.slice().sort((x, y) => x - y).join() === b.slice().sort((x, y) => x - y).join();
const strip = h => String(h).replace(/<sup>(\d+)<\/sup>/g, (m, d) => d.split('').map(x => SUP[x]).join('')).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').replace(/ ,/g, ',').trim();
const plainText = h => String(h).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
let seedR = 97531;
function rnd() { seedR = (seedR * 1103515245 + 12345) % 2147483648; return seedR / 2147483648; }
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// read a printed question; returns {kind, want, at ('l' list, 'p' product of primes, 'n' number, 't' time), ...}
const WORDS = [
  [/^Two buses leave the bus station together at (\d+):00\. One leaves every (\d+) minutes and the other every (\d+) minutes\. When do they next leave together\?$/, 'bus'],
  [/^Two bells ring together\. One rings every (\d+) seconds and the other every (\d+) seconds\. After how many seconds do they next ring together\?$/, 'bell'],
  [/^A red light flashes every (\d+) seconds and a green light every (\d+) seconds\. They flash together now\. How many seconds until they next flash together\?$/, 'light'],
  [/^Sausages come in packs of (\d+) and bread rolls in packs of (\d+)\. What is the smallest number of sausages you can buy to have exactly one roll for each sausage\?$/, 'roll'],
  [/^\w+ has (\d+) pencils and (\d+) rubbers\. They are shared into identical packs with nothing left over\. What is the greatest number of packs that can be made\?$/, 'pack'],
  [/^Two ribbons are (\d+) cm and (\d+) cm long\. Both are cut into pieces of the same length, as long as possible, with nothing left over\. How long is each piece\?$/, 'rib'],
  [/^A floor is (\d+) cm by (\d+) cm\. It is covered with square tiles, as large as possible, with no cutting\. What is the side length of each tile\?$/, 'tile']
];
function readQ(t) {
  let m;
  if ((m = t.match(/^List all the factors of (\d+)\.$/))) return { kind: 'fac', n: +m[1], want: divisors(+m[1]), at: 'l' };
  if ((m = t.match(/^Write the first five multiples of (\d+)\.$/))) return { kind: 'mul', n: +m[1], want: [1, 2, 3, 4, 5].map(k => k * m[1]), at: 'l' };
  if ((m = t.match(/^List the multiples of (\d+) between (\d+) and (\d+)\.$/))) { const w = []; for (let x = +m[2] + 1; x < +m[3]; x++) if (x % m[1] === 0) w.push(x); return { kind: 'mulr', n: +m[1], lo: +m[2], hi: +m[3], want: w, at: 'l' }; }
  if ((m = t.match(/^Which of these numbers are prime\? ([\d, ]+)$/))) { const ns = m[1].split(', ').map(Number); return { kind: 'pr', ns, want: ns.filter(prime), at: 'l' }; }
  if ((m = t.match(/^List the prime numbers between (\d+) and (\d+)\.$/))) { const ns = []; for (let x = +m[1] + 1; x < +m[2]; x++) ns.push(x); return { kind: 'prr', ns, want: ns.filter(prime), at: 'l' }; }
  if ((m = t.match(/^Write (\d+) as a product of prime factors\.$/))) return { kind: 'pf', n: +m[1], want: primeFactors(+m[1]), at: 'p' };
  if ((m = t.match(/^Find the (highest common factor \(HCF\)|lowest common multiple \(LCM\)) of (\d+) and (\d+)\.$/))) {
    const h = m[1][0] === 'h', a = +m[2], b = +m[3];
    return { kind: h ? 'hcf' : 'lcm', h, a, b, want: h ? hcf(a, b) : lcm(a, b), at: 'n' };
  }
  if ((m = t.match(/^A = ([\d⁰¹²³⁴⁵⁶⁷⁸⁹ ×]+) and B = ([\d⁰¹²³⁴⁵⁶⁷⁸⁹ ×]+)\. Find the (HCF|LCM) of A and B\.$/))) {
    const a = product(readIndex(m[1])), b = product(readIndex(m[2])), h = m[3] === 'HCF';
    return { kind: 'idx', h, a, b, A: readIndex(m[1]), B: readIndex(m[2]), want: h ? hcf(a, b) : lcm(a, b), at: 'n' };
  }
  if ((m = t.match(/^Two numbers have HCF (\d+) and LCM (\d+)\. One is (\d+)\. Find the other\.$/))) {
    const H = +m[1], Lc = +m[2], a = +m[3], b = H * Lc / a;
    return { kind: 'rev', H, Lc, a, b, want: b, at: 'n' };
  }
  for (const [re, c] of WORDS) if ((m = t.match(re))) {
    const nums = m.slice(1).map(Number), [a, b] = c === 'bus' ? nums.slice(1) : nums, h = ['pack', 'rib', 'tile'].includes(c);
    const v = h ? hcf(a, b) : lcm(a, b);
    if (c === 'bus') { const mins = nums[0] * 60 + v; return { kind: 'word', c, h, a, b, h0: nums[0], want: Math.floor(mins / 60) + ':' + String(mins % 60).padStart(2, '0'), at: 't', v }; }
    return { kind: 'word', c, h, a, b, want: v, v, unit: { bell: ' seconds', light: ' seconds', rib: ' cm', tile: ' cm' }[c] || '', at: 'n' };
  }
  throw new Error('unknown question ' + t);
}
const fmt = P => P.at === 'l' ? P.want.join(', ') : P.at === 'p' ? index(P.want) : P.at === 't' ? P.want : P.want + (P.unit || '');

// diagrams, read from the HTML
function trees(h) {   // [{n, leaves}] from every factor tree
  return [...h.matchAll(/<svg class="wfm-svg wfm-tree" data-tree="(\d+)"[^>]*>([\s\S]*?)<\/svg>/g)].map(m => ({
    n: +m[1], leaves: [...m[2].matchAll(/<circle [^>]*\/><text x="[\d.]+" y="[\d.]+" class="wfm-tp">(\d+)<\/text>/g)].map(x => +x[1]),
    inner: [...m[2].matchAll(/<rect [^>]*class="wfm-tn"\/><text x="[\d.]+" y="[\d.]+">(\d+)<\/text>/g)].map(x => +x[1])
  }));
}
function venns(h) {
  return [...h.matchAll(/<svg class="wfm-svg wfm-venn" data-venn="([\d.]*)\|([\d.]*)\|([\d.]*)"[^>]*>([\s\S]*?)<\/svg>/g)].map(m => {
    const part = s => s ? s.split('.').map(Number) : [];
    const circles = [...m[4].matchAll(/<circle cx="([\d.]+)" cy="[\d.]+" r="12" class="wfm-p(\w+)"\/><text [^>]*>(\d+)<\/text>/g)].map(x => ({ x: +x[1], p: +x[3], cls: x[2] }));
    return { A: part(m[1]), M: part(m[2]), B: part(m[3]), circles, labels: [...m[4].matchAll(/class="wfm-vl">(\d+)</g)].map(x => +x[1]) };
  });
}
const COLOUR = { 2: '2', 3: '3', 5: '5', 7: '7', 11: '11', 13: '13' };

// ── 1. every answer, every level, many seeds ──
const SEEDS = 150, NQ = 30, stats = {};
for (const level of L.LEVELS) {
  const st = stats[level] = { n: 0, kinds: {}, trees: 0, venns: 0, rainbows: 0 };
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
        const K = P.kind === 'word' ? 'word-' + (P.h ? 'hcf' : 'lcm') : P.kind;
        st.kinds[K] = (st.kinds[K] || 0) + 1;
        ok(q.answerText === fmt(P), `value: printed ${q.answerText}, computed ${fmt(P)}: ${tag}`);
        ok(strip(q.answerHtml) === q.answerText, `html: the answer html (${strip(q.answerHtml)}) differs from the text: ${tag}`);
        ok(!/<b[ >]/.test(q.answerHtml), `html: the answer uses <b>: ${tag}`);
        ok(strip(q.html).startsWith(q.text.replace(/^A = .*$/, '').slice(0, 20)), `html: question html differs from the text: ${tag}`);
        // sensible questions
        if (P.at === 'l') ok(P.want.length >= 1 && (P.kind !== 'pr' && P.kind !== 'prr' || P.want.length < P.ns.length), `range: list answer ${P.want}: ${tag}`);
        if (P.kind === 'fac') ok(P.want.length >= 4 && P.n <= 100, `range: factors of ${P.n}: ${tag}`);
        if (P.kind === 'pr') ok(P.want.length >= 2 && P.ns.length === 5, `range: primes question needs 2+ primes among 5 numbers: ${tag}`);
        if (P.kind === 'pf') ok(P.want.length >= 3 && P.want.length <= 7, `range: ${P.n} has ${P.want.length} prime factors: ${tag}`);
        if (['hcf', 'lcm', 'idx', 'word', 'rev'].includes(P.kind)) {
          const a = P.a, b = P.b;
          ok(a !== b && a % b && b % a && hcf(a, b) >= 2, `range: ${a} and ${b} share a factor, neither divides the other: ${tag}`);
          if (P.kind === 'rev') ok(Number.isInteger(P.b) && hcf(P.a, P.b) === P.H && lcm(P.a, P.b) === P.Lc, `value: HCF ${P.H}, LCM ${P.Lc} and ${P.a} do not fit ${P.b}: ${tag}`);
        }
        // level rules
        const lvKinds = { bronze: ['fac', 'mul', 'mulr', 'pr', 'prr'], silver: ['pf', 'hcf', 'lcm'], gold: ['pf', 'hcf', 'lcm', 'idx', 'word', 'rev'] };
        ok(lvKinds[level].includes(P.kind), `level: ${P.kind} at ${level}: ${tag}`);
        if (level === 'silver' && P.kind === 'hcf') ok(P.a <= 100 && P.b <= 100, `silver: HCF of numbers up to 100: ${tag}`);
        if (level === 'silver' && P.kind === 'lcm') ok(P.a <= 30 && P.b <= 30, `silver: LCM of numbers up to 30: ${tag}`);
        if (level === 'silver' && P.kind === 'pf') ok(P.n <= 150, `silver: product of primes up to 150: ${tag}`);
        // diagrams
        const Hs = q.steps.map(x => L.stepHtml(x)), all = Hs.join(' ');
        for (const t of trees(all)) {
          st.trees++;
          ok(t.leaves.length >= 2 && t.leaves.every(prime) && product(t.leaves) === t.n, `tree: leaves ${t.leaves} of ${t.n}: ${tag}`);
          ok(t.inner.length === t.leaves.length - 1 && t.inner.every(v => !prime(v) && t.n % v === 0) && t.inner.includes(t.n), `tree: inner nodes ${t.inner} of ${t.n}: ${tag}`);
        }
        if (P.kind === 'pf') ok(trees(all).length === 1 && trees(all)[0].n === P.n, `tree: no factor tree for ${P.n}: ${tag}`);
        if (['hcf', 'lcm'].includes(P.kind) || P.kind === 'word') ok(trees(all).map(t => t.n).join() === P.a + ',' + P.b, `tree: trees for ${P.a} and ${P.b}: ${tag}`);
        if (['hcf', 'lcm', 'idx', 'word', 'rev'].includes(P.kind)) {
          const v = venns(all);
          ok(v.length === 1, `venn: ${v.length} Venn diagrams: ${tag}`);
          if (v.length) {
            const V = v[0]; st.venns++;
            ok(sameBag(V.A.concat(V.M), primeFactors(P.a)) && sameBag(V.M.concat(V.B), primeFactors(P.b)), `venn: regions ${V.A}|${V.M}|${V.B} do not split ${P.a} and ${P.b}: ${tag}`);
            ok(product(V.M) === hcf(P.a, P.b) && product(V.A.concat(V.M, V.B)) === lcm(P.a, P.b), `venn: middle ${product(V.M)} is not the HCF or the whole is not the LCM: ${tag}`);
            ok(V.labels.join() === P.a + ',' + P.b, `venn: circle labels ${V.labels}: ${tag}`);
            // every prime drawn once, in its own colour, in its own region (left x < 120, middle 120–156, right > 156)
            const drawn = { A: [], M: [], B: [] };
            V.circles.forEach(c => { drawn[c.x < 110 ? 'A' : c.x < 170 ? 'M' : 'B'].push(c.p); ok(c.cls === (COLOUR[c.p] || 'z'), `venn: prime ${c.p} drawn in colour ${c.cls}: ${tag}`); });
            ok(sameBag(drawn.A, V.A) && sameBag(drawn.M, V.M) && sameBag(drawn.B, V.B), `venn: drawn ${JSON.stringify(drawn)} does not match the regions: ${tag}`);
            const hl = strip(Hs.find(x => /wfm-rh/.test(x)) || ''), ll = strip(Hs.find(x => /wfm-rl/.test(x)) || '');
            if (P.kind !== 'rev') ok(hl.endsWith('= ' + hcf(P.a, P.b)) || hl.endsWith(' ' + hcf(P.a, P.b)), `steps: the HCF line (${hl}): ${tag}`);
            if (P.kind !== 'rev') ok(ll.endsWith('= ' + lcm(P.a, P.b)), `steps: the LCM line (${ll}): ${tag}`);
            if (P.kind !== 'rev') ok(/wfm-other/.test(Hs.find(x => P.h ? /wfm-rl/.test(x) : /wfm-rh/.test(x)) || ''), `steps: the line not asked for is not marked "compare": ${tag}`);
          }
        }
        if (P.kind === 'fac') {
          const m = all.match(/data-pairs="([^"]+)"/); st.rainbows++;
          const pairs = m ? m[1].split(',').map(x => x.split('x').map(Number)) : [];
          ok(pairs.length && pairs.every(([u, v]) => u * v === P.n && u <= v) && sameBag([...new Set(pairs.flat())], P.want), `rainbow: pairs ${m && m[1]} for ${P.n}: ${tag}`);
          const arcs = (all.match(/<path d="M[\d.]+ [\d.]+A/g) || []).length, rings = (all.match(/<circle cx="[\d.]+" cy="[\d.]+" r="11"/g) || []).length;
          ok(arcs + rings === pairs.length && rings === (Number.isInteger(Math.sqrt(P.n)) ? 1 : 0), `rainbow: ${arcs} arcs and ${rings} rings for ${pairs.length} pairs: ${tag}`);
        }
        if (P.kind === 'mul') ok((all.match(/class="wfm-hl">\+(\d+)</g) || []).length === 5, `hops: five hops of ${P.n}: ${tag}`);
        if (P.kind === 'pr' || P.kind === 'prr') {
          const yes = [...all.matchAll(/<span class="wfm-yes">(\d+) /g)].map(x => +x[1]), nos = [...all.matchAll(/<s class="wfm-no">(\d+) <small>(?:(\d+) × (\d+)|one factor)/g)];
          ok(sameBag(yes, P.want) && yes.length + nos.length === P.ns.length, `sieve: primes ${yes} of ${P.ns}: ${tag}`);
          nos.forEach(x => ok(x[2] ? +x[2] * +x[3] === +x[1] && +x[2] > 1 && +x[3] > 1 : +x[1] === 1, `sieve: ${x[1]} = ${x[2]} × ${x[3]}: ${tag}`));
        }
        if (P.kind === 'pf') {
          const pl = strip(Hs.find(x => /wfm-rp/.test(x)) || '');
          ok(pl.endsWith(P.n + ' = ' + P.want.join(' × ')), `steps: the primes line (${pl}): ${tag}`);
        }
        const fin = strip(Hs[Hs.length - 1]);
        ok(fin.endsWith(q.answerText) || P.kind === 'word' && fin.endsWith(String(P.want) + (P.unit || '')), `steps: the last line (${fin}) does not end with the answer: ${tag}`);
        // checker: accepted forms, built here
        const forms = [q.answerText, ' ' + q.answerText + ' '];
        if (P.at === 'l') forms.push(shuffle(P.want).join(', '), P.want.join(' '), P.want.slice().reverse().join(','), P.want.join(', ').replace(/, (\d+)$/, ' and $1'));
        if (P.at === 'p') {
          forms.push(P.want.join(' × '), P.want.join('x'), shuffle(P.want).join(' * '), P.want.join('·'), P.n + ' = ' + q.answerText);
          forms.push(q.answerText.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, m => '^' + m.split('').map(c => Object.keys(SUP).find(k => SUP[k] === c)).join('')).replace(/×/g, 'x'));
        }
        if (P.at === 'n') { forms.push(String(P.want), (P.h || P.kind === 'hcf' ? 'HCF = ' : 'answer = ') + P.want); if (P.unit) forms.push(P.want + P.unit.trim(), P.want + ' ' + P.unit.trim()); if (P.kind === 'idx') forms.push(primeFactors(P.want).join(' × ')); }
        if (P.at === 't') forms.push(P.want.replace(':', '.'), P.want.padStart(5, '0'), P.want + ' am');
        for (const a of forms) { const r = q.check(a); ok(r.correct, `accept: "${a}" rejected (${plainText(r.feedback || '')}): ${tag}`); }
        // wrong answers get a hint, never "Correct"
        const wrongs = [];
        if (P.at === 'l') { if (P.want.length > 1) wrongs.push(P.want.slice(1).join(', '), P.want.slice(0, -1).join(', ')); wrongs.push(P.want.concat(P.want[P.want.length - 1] + 1).join(', ')); }
        if (P.at === 'p') wrongs.push(P.want.slice(1).join(' × '), P.want.concat(2).join(' × '));
        if (P.at === 'n') wrongs.push(String(P.want + 1), String(P.want * 2));
        if (P.at === 't') { const [hh, mm] = P.want.split(':').map(Number); wrongs.push(hh + ':' + String((mm + 7) % 60).padStart(2, '0')); }
        for (const w of wrongs) { const r = q.check(w); ok(!r.correct && plainText(r.feedback).length > 20, `reject: "${w}" accepted or no hint: ${tag}`); }
        // the typical slips get a hint that names them
        let r;
        if (P.kind === 'fac' && P.want.length > 4) {
          const d = P.want[2], miss = P.want.filter(x => x !== d && x !== P.n / d);
          r = q.check(miss.join(', ')); ok(!r.correct && /pair/.test(r.feedback), `hint: missing the pair ${d} × ${P.n / d} (${plainText(r.feedback)}): ${tag}`);
          r = q.check([1, 2, 3].map(k => k * P.n).join(', ')); ok(!r.correct && /multiples/.test(r.feedback), `hint: multiples for factors: ${tag}`);
        }
        if (P.kind === 'mul') { r = q.check(divisors(P.n).join(', ')); ok(!r.correct && /factors/.test(r.feedback), `hint: factors for multiples: ${tag}`); }
        if (P.kind === 'pr' || P.kind === 'prr') {
          r = q.check([1].concat(P.want).join(', ')); ok(!r.correct && /1 is not prime/.test(r.feedback), `hint: 1 counted as prime: ${tag}`);
          const c = P.ns.find(x => x > 3 && !prime(x));
          if (c) { r = q.check(P.want.concat(c).join(', ')); ok(!r.correct && new RegExp(c + ' is not prime').test(plainText(r.feedback)), `hint: ${c} counted as prime (${plainText(r.feedback)}): ${tag}`); }
        }
        if (P.kind === 'pf') {
          const i = P.want.indexOf(P.want.find((x, j) => P.want[j + 1] !== undefined));
          const merged = P.want.slice(0, i).concat(P.want[i] * P.want[i + 1], P.want.slice(i + 2));
          r = q.check(merged.join(' × ')); ok(!r.correct && /is not prime/.test(r.feedback), `hint: ${merged.join(' × ')} has a factor that is not prime: ${tag}`);
          r = q.check(['1'].concat(P.want).join(' × ')); ok(!r.correct && /Leave out 1/.test(r.feedback), `hint: 1 in the product: ${tag}`);
        }
        if (['hcf', 'lcm', 'idx'].includes(P.kind) || P.kind === 'word' && P.at === 'n') {
          const other = P.h || P.kind === 'hcf' ? lcm(P.a, P.b) : hcf(P.a, P.b);
          r = q.check(String(other)); ok(!r.correct && /That is the (LCM|HCF)/.test(r.feedback), `hint: HCF and LCM swapped (${plainText(r.feedback)}): ${tag}`);
          if (!(P.h || P.kind === 'hcf') && P.a * P.b !== P.want) { r = q.check(String(P.a * P.b)); ok(!r.correct && /not the lowest/.test(r.feedback), `hint: a × b for the LCM: ${tag}`); }
        }
        if (P.at === 't') { r = q.check(String(P.v)); ok(!r.correct && /how many minutes/.test(r.feedback), `hint: minutes for a time: ${tag}`); }
        if (P.kind === 'rev') { r = q.check(String(P.H * P.Lc)); ok(!r.correct && /divide/.test(r.feedback), `hint: HCF × LCM not divided: ${tag}`); }
      }
    }
  }
}
const pk = (l, k) => (stats[l].kinds[k] || 0) / stats[l].n;
ok(['fac', 'mul', 'pr'].every(k => pk('bronze', k) > 0.12) && pk('bronze', 'mulr') > 0.03 && pk('bronze', 'prr') > 0.03, `bronze: mix of kinds (${JSON.stringify(stats.bronze.kinds)})`);
ok(['pf', 'hcf', 'lcm'].every(k => pk('silver', k) > 0.2), `silver: mix of kinds (${JSON.stringify(stats.silver.kinds)})`);
ok(['word-hcf', 'word-lcm', 'rev', 'idx', 'hcf', 'lcm', 'pf'].every(k => pk('gold', k) > 0.04), `gold: mix of kinds (${JSON.stringify(stats.gold.kinds)})`);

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

// ── 3. the page's examples and the classic mistakes ──
const mk = z => SK.make(Object.assign({}, z), 'gold');
const lines = q => q.steps.map(x => strip(L.stepHtml(x))).join(' | ');
let q, r;
const hint = (qq, a, re, msg) => { r = qq.check(a); ok(!r.correct && re.test(plainText(r.feedback)), `hint: ${qq.text} "${a}" ${msg} (got: ${plainText(r.feedback || '')})`); };
q = mk({ k: 'fac', a: 36 });
ok(q.text === 'List all the factors of 36.' && q.answerText === '1, 2, 3, 4, 6, 9, 12, 18, 36', 'make: factors of 36');
ok(/1 × 36 2 × 18 3 × 12 4 × 9 6 × 6/.test(lines(q)) && /5 does not divide 36/.test(lines(q)), 'steps: the pairs of 36 (' + lines(q) + ')');
for (const a of ['1,2,3,4,6,9,12,18,36', '36 18 12 9 6 4 3 2 1', '1, 2, 3, 4, 6, 9, 12, 18 and 36']) ok(q.check(a).correct, `checker-accept: factors of 36 "${a}"`);
hint(q, '1,2,3,4,6,12,18,36', /9 is missing: you have 4, and 4 × 9 = 36/, 'missing 9');
hint(q, '1,2,3,4,6,9,12,18,36,72', /72 is not a factor/, 'extra 72');
hint(q, '36, 72, 108', /multiples of 36/, 'multiples');
r = q.check('1,2,2,3,4,6,9,12,18,36'); ok(!r.correct && r.kind === 'form', 'checker-form: a number written twice');
q = mk({ k: 'mul', a: 7 });
ok(q.text === 'Write the first five multiples of 7.' && q.answerText === '7, 14, 21, 28, 35', 'make: multiples of 7');
hint(q, '0, 7, 14, 21, 28', /0 is not counted/, 'starting at 0');
q = mk({ k: 'pr', ns: [1, 21, 23, 25, 27, 29] });
ok(q.answerText === '23, 29', 'make: primes among 1, 21, 23, 25, 27, 29');
ok(/21 3 × 7/.test(lines(q)) && /25 5 × 5/.test(lines(q)) && /27 3 × 9/.test(lines(q)), 'steps: 21 = 3 × 7, 25 = 5 × 5, 27 = 3 × 9');
hint(q, '1, 23, 29', /1 is not prime/, '1');
hint(q, '21, 23, 29', /21 is not prime: 21 = 3 × 7/, '21');
q = mk({ k: 'pf', a: 60 });
ok(q.text === 'Write 60 as a product of prime factors.' && q.answerText === '2² × 3 × 5', 'make: 60 = 2² × 3 × 5');
ok(trees(lines(q) && q.steps.map(x => L.stepHtml(x)).join(''))[0].inner.join() === '6,10,60', 'tree: 60 splits into 6 × 10');
for (const a of ['2^2 x 3 x 5', '2 × 2 × 3 × 5', '5 × 3 × 2²', '2·2·3·5', '2*2*3*5', '60 = 2^2 × 3 × 5', '2 ^ 2 × 3 × 5', '3 x 2^2 x 5']) ok(q.check(a).correct, `checker-accept: 60 "${a}"`);
hint(q, '4 × 3 × 5', /4 is not prime: split it again \(4 = 2 × 2\)/, '4 not prime');
hint(q, '1 × 2 × 2 × 3 × 5', /Leave out 1/, '1');
hint(q, '2 × 3 × 5', /multiply to 30, not 60/, 'missing a 2');
r = q.check('60'); ok(!r.correct && r.kind === 'form', 'checker-form: 60 alone');
q = mk({ k: 'hcf', a: 60, b: 72, h: 1 });
ok(q.answerText === '12' && /HCF = the middle only: 2 × 2 × 3 = 12/.test(lines(q)) && /5 × 2 × 2 × 3 × 2 × 3 = 360/.test(lines(q)), 'make: HCF of 60 and 72 is 12 (' + lines(q) + ')');
hint(q, '360', /That is the LCM/, 'swapped');
hint(q, '6', /6 is a common factor, but not the highest/, 'common factor');
hint(q, '72', /cannot be bigger than 60/, 'too big');
q = mk({ k: 'lcm', a: 60, b: 72 });
ok(q.answerText === '360', 'make: LCM of 60 and 72 is 360');
hint(q, '4320', /60 × 72 is a common multiple, but not the lowest/, 'a × b');
hint(q, '12', /That is the HCF/, 'swapped');
hint(q, '720', /720 is a common multiple, but not the lowest/, 'common multiple');
q = mk({ k: 'word', a: 12, b: 18, h: false, c: 'bus', w: 0 });
ok(q.text === 'Two buses leave the bus station together at 9:00. One leaves every 12 minutes and the other every 18 minutes. When do they next leave together?' && q.answerText === '9:36', 'make: buses at 9:36');
for (const a of ['9:36', '9.36', '09:36', '9:36 am', '9h36']) ok(q.check(a).correct, `checker-accept: bus "${a}"`);
hint(q, '36', /how many minutes/, 'minutes');
hint(q, '9:06', /HCF/, 'HCF used');
hint(q, '12:36', /common multiple, but not the lowest/, 'a × b minutes');
q = mk({ k: 'word', a: 24, b: 36, h: true, c: 'pack', w: 0 });
ok(/24 pencils and 36 rubbers/.test(q.text) && q.answerText === '12', 'make: 12 packs');
hint(q, '72', /That is the LCM/, 'swapped');
q = mk({ k: 'word', a: 48, b: 60, h: true, c: 'rib', w: 0 });
ok(q.answerText === '12 cm', 'make: ribbons 12 cm');
for (const a of ['12', '12 cm', '12cm', '12 centimetres']) ok(q.check(a).correct, `checker-accept: ribbons "${a}"`);
q = mk({ k: 'rev', a: 18, b: 24 });
ok(q.text === 'Two numbers have HCF 6 and LCM 72. One is 18. Find the other.' && q.answerText === '24', 'make: HCF 6, LCM 72, 18 and 24');
ok(/6 × 72 = 432/.test(lines(q)) && /432 ÷ 18 = 24/.test(lines(q)), 'steps: 6 × 72 = 432, 432 ÷ 18 = 24');
hint(q, '432', /divide it by 18/, 'not divided');
q = mk({ k: 'idx', a: 120, b: 252, h: true });
ok(q.text === 'A = 2³ × 3 × 5 and B = 2² × 3² × 7. Find the HCF of A and B.' && q.answerText === '12', 'make: index form HCF 12');
for (const a of ['12', '2^2 × 3', '2² × 3', '3 x 2 x 2']) ok(q.check(a).correct, `checker-accept: index HCF "${a}"`);
for (let i = 0; i < 4000; i++) {
  const chars = '0123456789,. x×*^²:-−=abcmh'; let s = ''; const len = 1 + Math.floor(rnd() * 14);
  for (let j = 0; j < len; j++) s += chars[Math.floor(rnd() * chars.length)];
  for (const qq of [mk({ k: 'fac', a: 36 }), mk({ k: 'pr', ns: [1, 21, 23, 25, 27, 29] }), mk({ k: 'pf', a: 60 }), mk({ k: 'lcm', a: 60, b: 72 }), mk({ k: 'word', a: 12, b: 18, h: false, c: 'bus', w: 0 }), mk({ k: 'rev', a: 18, b: 24 })]) {
    let res; try { res = qq.check(s); } catch (e) { res = null; }
    ok(res && typeof res.correct === 'boolean' && typeof res.feedback === 'string' && res.feedback.length > 3, `fuzz: check("${s}") threw or said nothing`);
  }
}

// ── 4. small, private, offline ──
const src = fs.readFileSync(path.join(DIR, 'factors-and-multiples.js'), 'utf8'), bytes = Buffer.byteLength(src);
ok(bytes <= 20 * 1024, `size: factors-and-multiples.js is ${bytes} bytes (budget 20 KB: four kinds of diagram)`);
for (const bad of ['localStorage', 'sessionStorage', 'document.cookie', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'indexedDB', 'http://', 'https://', 'eval(', 'new Function'])
  ok(!src.includes(bad), `privacy: the skill code uses ${bad}`);

console.log(`worksheets-factors-and-multiples: ${stats.bronze.n} bronze, ${stats.silver.n} silver, ${stats.gold.n} gold questions recomputed by trial division; ` +
  `${stats.bronze.trees + stats.silver.trees + stats.gold.trees} factor trees, ${stats.silver.venns + stats.gold.venns} Venn diagrams, ${stats.bronze.rainbows} rainbows read back; ` +
  `gold ${JSON.stringify(stats.gold.kinds)}; skill file ${bytes} bytes`);
if (fail) console.log('failures by kind:', JSON.stringify(fails));
console.log(pass + '/' + (pass + fail) + ' checks passed');
process.exit(fail ? 1 : 0);
