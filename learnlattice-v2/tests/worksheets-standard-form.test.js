// Standard form generator: every answer recomputed, every level, the decimal-point hops read back, the answer checker.
// Verified INDEPENDENTLY of the skill: the printed question ("Write 0.000816 in standard form.", "Work out
// (3.9 × 10⁴) × (3 × 10⁻⁶).", the light, rice, paper and virus stories, "Write in order, smallest first: ...") is read
// here and worked out with BigInt decimals (a value is n / 10^s), and the printed answer is compared with a standard
// form or an ordinary number formatted here. The worked solution's hop diagram is read back from its SVG: the boxed
// digits must be the ordinary number's digits, the point must start and end in the right gaps and make one numbered
// hop per place, as many as the power of 10. Run: node tests/worksheets-standard-form.test.js
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '../static/js/worksheets');
const L = require(path.join(DIR, 'engine.js'));
require(path.join(DIR, 'standard-form.js'));
const SK = L.skills['standard-form'];

let pass = 0, fail = 0;
const fails = {};
function ok(cond, msg) {
  if (cond) { pass++; return true; }
  fail++; const k = msg.split(':')[0]; fails[k] = (fails[k] || 0) + 1;
  if (fails[k] <= 5) console.log('FAIL', msg);
  return false;
}
const strip = h => String(h).replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<sup>(.*?)<\/sup>/g, (m, s) => s.replace('−', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d])).replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/\s+/g, ' ').trim();
const SUPS = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const fromSup = s => +s.replace('⁻', '-').replace(/[⁰-⁹¹²³]/g, c => SUPS.indexOf(c));
const toSup = e => (e < 0 ? '⁻' : '') + String(Math.abs(e)).split('').map(d => SUPS[d]).join('');

// ── BigInt decimals: {n, s} = n / 10^s, n > 0 with no zeros at the end ──
function D(n, s) { n = BigInt(n); if (n === 0n) return { n, s: 0 }; while (n % 10n === 0n) { n /= 10n; s--; } return { n, s }; }
const p10 = k => 10n ** BigInt(k);
function dec(str) { const t = str.replace(/,/g, ''), [w, f = ''] = t.split('.'); return D(BigInt(w + f), f.length); }
function sfVal(str) {   // "3.4 × 10⁻⁴" or "23 × 10⁴"
  const m = str.match(/^(\d+(?:\.\d+)?) × 10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)$/); if (!m) throw new Error('not a power of 10: ' + str);
  const v = dec(m[1]); return D(v.n, v.s - fromSup(m[2]));
}
const same = (a, b) => a.n === b.n && a.s === b.s;
const cmp = (a, b) => { const s = Math.max(a.s, b.s), x = a.n * p10(s - a.s), y = b.n * p10(s - b.s); return x < y ? -1 : x > y ? 1 : 0; };
const mul = (a, b) => D(a.n * b.n, a.s + b.s);
function div(a, b) { for (let k = 0; k < 40; k++) { const t = a.n * p10(k); if (t % b.n === 0n) return D(t / b.n, a.s - b.s + k); } throw new Error('does not terminate'); }
const digits = v => v.n.toString();
const power = v => digits(v).length - 1 - v.s;
const sfText = v => { const d = digits(v); return (d.length > 1 ? d[0] + '.' + d.slice(1) : d) + ' × 10' + toSup(power(v)); };
function ordText(v) {
  const d = digits(v); let w, f = '';
  if (v.s <= 0) w = d + '0'.repeat(-v.s); else if (v.s < d.length) { w = d.slice(0, d.length - v.s); f = d.slice(d.length - v.s); } else { w = '0'; f = '0'.repeat(v.s - d.length) + d; }
  if (w.length > 4) w = w.replace(/\B(?=(\d{3})+$)/g, ',');
  return w + (f ? '.' + f : '');
}
const asc = s => s.replace(/⁻/g, '^-').replace(/([⁰-⁹¹²³]+)/g, m => (m.startsWith('^') ? '' : '^') + m.split('').map(c => SUPS.indexOf(c)).join('')).replace('^-^', '^-');
const ascii = t => t.replace(/10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g, (m, s) => '10^' + fromSup(s));

function readQ(t) {
  let m;
  if ((m = t.match(/^Write (\d+(?:\.\d+)?) × 10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+) in standard form\.$/))) return { kind: 'fx', want: sfVal(m[1] + ' × 10' + m[2]), shown: dec(m[1]), e0: fromSup(m[2]) };
  if ((m = t.match(/^Write ([\d,.]+) in standard form\.$/))) return { kind: 'to', want: dec(m[1]), q: m[1] };
  if ((m = t.match(/^Write (.+) as an ordinary number\.$/))) return { kind: 'fr', want: sfVal(m[1]), q: m[1] };
  if ((m = t.match(/^Is (\d+(?:\.\d+)?) × (\d+)([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+) written in standard form\? Answer yes or no\.$/))) { const a = +m[1]; return { kind: 'is', want: a >= 1 && a < 10 && m[2] === '10' ? 'Yes' : 'No', a, base: +m[2] }; }
  if ((m = t.match(/^Write in order, smallest first: (.+)$/))) { const l = m[1].split(', ').map(sfVal); return { kind: 'od', list: l, want: l.slice().sort(cmp) }; }
  if ((m = t.match(/^Work out \((.+)\) ([×÷]) \((.+)\)\. Give your answer in standard form\.$/))) { const a = sfVal(m[1]), b = sfVal(m[3]); return { kind: m[2] === '×' ? 'mu' : 'dv', a, b, want: m[2] === '×' ? mul(a, b) : div(a, b) }; }
  if ((m = t.match(/^Light travels (.+) m in one second\. How far does it travel in (.+) seconds\? Give your answer in standard form\.$/))) return { kind: 'cx', a: sfVal(m[1]), b: sfVal(m[2]), op: '×', unit: 'm', want: mul(sfVal(m[1]), sfVal(m[2])) };
  if ((m = t.match(/^One grain of rice has a mass of (.+) g\. What is the mass of (.+) grains\? Give your answer in standard form\.$/))) return { kind: 'cx', a: sfVal(m[1]), b: sfVal(m[2]), op: '×', unit: 'g', want: mul(sfVal(m[1]), sfVal(m[2])) };
  if ((m = t.match(/^A sheet of paper is (.+) cm thick\. How many sheets make a pile (.+) cm high\? Give your answer in standard form\.$/))) return { kind: 'cx', a: sfVal(m[2]), b: sfVal(m[1]), op: '÷', unit: 'sheets', want: div(sfVal(m[2]), sfVal(m[1])) };
  if ((m = t.match(/^A virus is (.+) m long\. A cell is (.+) m long\. How many times longer is the cell than the virus\? Give your answer in standard form\.$/))) return { kind: 'cx', a: sfVal(m[2]), b: sfVal(m[1]), op: '÷', unit: '', want: div(sfVal(m[2]), sfVal(m[1])) };
  throw new Error('unknown question ' + t);
}
function hopsOf(html) {
  return [...html.matchAll(/<svg class="wsf-hp"[^>]*>([\s\S]*?)<\/svg>/g)].map(m => {
    const s = m[1], gap = x => (x - 10) / 24;
    const dg = [...s.matchAll(/<text class="wsf-dg[^"]*" x="([\d.]+)" y="64">(\d)<\/text>/g)].map(d => d[2]).join('');
    const hops = [...s.matchAll(/<g class="wsf-hop"><path d="M([\d.]+) 42Q[\d.]+ [-\d.]+ ([\d.]+) 42"\/><text[^>]*>(\d+)<\/text><\/g>/g)].map(h => [gap(+h[1]), gap(+h[2]), +h[3]]);
    const po = s.match(/<circle class="wsf-po" cx="([\d.]+)"/), pn = s.match(/<circle class="wsf-pn" cx="([\d.]+)"/);
    return { dg, hops, from: po && gap(+po[1]), to: pn && gap(+pn[1]), aria: /aria-hidden="true"/.test(m[0]) };
  });
}

let seedR = 13579;
function rnd() { seedR = (seedR * 1103515245 + 12345) % 2147483648; return seedR / 2147483648; }

// ── 1. every answer, every level, many seeds ──
const SEEDS = 160, NQ = 30, stats = {};
for (const level of L.LEVELS) {
  const st = stats[level] = { n: 0, kinds: {}, hops: 0, adjust: 0 };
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
        const wantT = P.kind === 'fr' ? ordText(P.want) : P.kind === 'is' ? P.want : P.kind === 'od' ? P.want.map(sfText).join(', ') : sfText(P.want) + (P.unit && P.unit !== '' ? ' ' + P.unit : '');
        ok(q.answerText === wantT, `value: printed ${q.answerText}, computed ${wantT}: ${tag}`);
        ok(strip(q.html) === q.text, `html: the question html (${strip(q.html)}) differs from the text: ${tag}`);
        ok(strip(q.answerHtml) === q.answerText, `html: the answer html (${strip(q.answerHtml)}) differs: ${tag}`);
        if (P.kind === 'to') ok(ordText(P.want) === P.q, `print: the question number ${P.q} is not printed as ${ordText(P.want)}: ${tag}`);
        if (P.kind === 'fx') ok(!(cmp(P.shown, D(1, 0)) >= 0 && cmp(P.shown, D(10, 0)) < 0), `fx: the number to fix is already in standard form: ${tag}`);

        // ── accepted forms ──
        const forms = [q.answerText, ' ' + q.answerText + ' '];
        if (P.kind === 'fr') { const o = q.answerText; forms.push(o.replace(/,/g, ''), o.replace(/,/g, ' ')); }
        else if (P.kind === 'od') forms.push(P.want.map(v => ascii(sfText(v))).join(', '), P.want.map(v => ascii(sfText(v)).replace(' × ', 'x')).join('; '), P.want.map(v => ordText(v).replace(/,/g, '')).join(', '), P.want.map(sfText).join(' < '));
        else if (P.kind === 'is') forms.push(P.want.toLowerCase(), P.want === 'Yes' ? 'y' : 'n', P.want + ', because …');
        else {
          const sfT = sfText(P.want), a = ascii(sfT), e = power(P.want);
          forms.push(a, a.replace(' × ', 'x'), a.replace(' × ', ' X '), a.replace(' × ', '*'), a.replace(' × ', ' x '), a.replace('^' + e, '^(' + e + ')'), a.replace(/-/g, '−'), sfT.replace(' × ', '×'));
          if (P.unit) forms.push(a + ' ' + P.unit, sfT + P.unit);
        }
        for (const a of forms) { const r = q.check(a); ok(r.correct, `accept: "${a}" rejected (${strip(r.feedback || '')}): ${tag}`); }

        // ── wrong answers and the named slips ──
        const H = (a, re, what) => { const r = q.check(a); ok(!r.correct && re.test(strip(r.feedback)), `hint: ${what} ("${a}" got: ${strip(r.feedback || '')}): ${tag}`); };
        if (P.kind === 'is') H(P.want === 'Yes' ? 'no' : 'yes', /at least 1 and less than 10/, 'yes/no');
        else if (P.kind === 'od') {
          H(P.want.slice().reverse().map(v => ascii(sfText(v))).join(', '), /biggest first/, 'reversed');
          const byMan = P.list.slice().sort((x, y) => { const a = +sfText(x).split(' ')[0], b = +sfText(y).split(' ')[0]; return a - b || cmp(x, y); });
          if (byMan.some((v, i) => !same(v, P.want[i])) && byMan.some((v, i) => !same(v, P.want[P.want.length - 1 - i]))) H(byMan.map(v => ascii(sfText(v))).join(', '), /powers of 10 first/, 'by the first number only');
          H(P.want.slice(0, 3).map(v => ascii(sfText(v))).join(', '), /each of the four/, 'a missing number');
        } else {
          const v = P.want, e = power(v), d = digits(v), man = d.length > 1 ? d[0] + '.' + d.slice(1) : d, at = (m, k) => `${m} × 10^${k}`;
          if (P.kind === 'fr') {
            H(ascii(sfText(v)), /ordinary number/, 'standard form typed back');
            H(ordText(D(v.n, v.s - 1)).replace(/,/g, ''), /Count again|place/, 'one place too many');
            H(ordText(D(v.n, v.s + 2 * e)).replace(/,/g, ''), e > 0 ? /move the point to the right/ : /move the point to the left/, 'the wrong direction');
          } else {
            H(ordText(v).replace(/,/g, ''), /Now write it in standard form/, 'an ordinary number');
            H(at(d.length > 2 ? d.slice(0, 2) + '.' + d.slice(2) : d.length === 2 ? d : d + '0', e - 1), /at least 1 and less than 10/, 'first number 10 or more');
            H(`${man}e${e}`, /calculator/, 'calculator form');
            if (e) H(at(man, -e), P.kind === 'to' ? (e > 0 ? /positive power/ : /negative power/) : /./, 'the sign of the power');
          }
          if (P.kind === 'to' && e > 0 && -P.want.s !== e && P.want.s <= 0) H(at(man, -P.want.s), /not how many zeros/, 'the zeros counted');
          if (P.kind === 'fx') {
            H(at(man, P.e0), /the power must change too/, 'the power unchanged');
            const wrong = e - 2 * (e - P.e0); if (wrong !== P.e0) H(at(man, wrong), /Wrong way/, 'the wrong way');
          }
          if (P.kind === 'mu' || P.kind === 'dv' || P.kind === 'cx') {
            const ea = power(P.a), eb = power(P.b), op = P.kind === 'cx' ? P.op : P.kind === 'mu' ? '×' : '÷', raw = op === '×' ? ea + eb : ea - eb;
            if (raw !== e) { st.adjust++; H(at(man, raw), /Adjust the power too/, 'not adjusted'); }
            const slip = op === '×' ? ea * eb : ea + eb;
            if (slip !== e && slip !== raw) H(at(man, slip), op === '×' ? /Add the powers/ : /Subtract the powers/, op === '×' ? 'powers multiplied' : 'powers added');
          }
          for (const w of [at(man, e + 1), at(man, e - 1)]) { const r = q.check(w); ok(!r.correct && r.kind === 'wrong' && strip(r.feedback).length > 20, `reject: "${w}" accepted or no hint: ${tag}`); }
        }
        for (const w of ['3.4 × 10', '10^', 'x', '1,2,3', 'abc', '']) { const r = q.check(w); ok(!r.correct, `reject: "${w}" accepted: ${tag}`); }

        // ── the worked solution, read back ──
        const Hs = q.steps.map(x => L.stepHtml(x)), all = Hs.join(' '), last = strip(Hs[Hs.length - 1]);
        ok(last.endsWith(P.kind === 'is' ? P.want : P.kind === 'od' ? P.want.map(sfText).join(' < ') : P.kind === 'fr' ? ordText(P.want) : sfText(P.want) + (P.unit && P.unit !== 'sheets' && P.unit ? ' ' + P.unit : P.unit === 'sheets' ? ' sheets' : '')), `steps: the last line (${last}) does not give the answer: ${tag}`);
        if (P.kind === 'to' || P.kind === 'fr') {
          const hp = hopsOf(all);
          if (ok(hp.length === 1 && hp[0].aria, `hops: no hop diagram: ${tag}`)) {
            const h = hp[0], o = ordText(P.want).replace(/,/g, ''), seq = o.replace('.', ''), ordGap = o.includes('.') ? o.indexOf('.') : o.length, sfGap = seq.search(/[1-9]/) + 1, e = power(P.want);
            ok(h.dg === seq, `hops: digits ${h.dg}, not ${seq}: ${tag}`);
            const [a, b] = P.kind === 'to' ? [ordGap, sfGap] : [sfGap, ordGap];
            ok(h.from === a && h.to === b, `hops: the point goes ${h.from}→${h.to}, not ${a}→${b}: ${tag}`);
            ok(h.hops.length === Math.abs(e) && h.hops.every((x, i) => x[0] === a + i * Math.sign(b - a) && x[1] === x[0] + Math.sign(b - a) && x[2] === i + 1), `hops: ${h.hops.length} hops, not ${Math.abs(e)} numbered hops in a row: ${tag}`);
            st.hops += h.hops.length;
            ok(strip(all).includes(`moves ${Math.abs(e)} place`) || strip(all).includes(`point ${Math.abs(e)} place`), `steps: the count of places is not stated: ${tag}`);
          }
        }
        if (P.kind === 'od') {
          const lad = [...all.matchAll(/<li style="--i:\d+"><b class="wsf-pw">.*?<\/b><span>(.*?)<\/span><small>(.*?)<\/small><\/li>/g)];
          ok(lad.length === 4 && lad.every((l, i) => strip(l[1]) === sfText(P.want[i]) && l[2] === ordText(P.want[i])), `ladder: the ordered list is wrong: ${tag}`);
        }
        if (P.kind === 'mu' || P.kind === 'dv' || P.kind === 'cx') {
          const op = P.kind === 'cx' ? P.op : P.kind === 'mu' ? '×' : '÷', ma = dec(sfText(P.a).split(' ')[0]), mb = dec(sfText(P.b).split(' ')[0]), mr = op === '×' ? mul(ma, mb) : div(ma, mb);
          const nr = strip(Hs[0]);
          ok(nr === `numbers ${ordText(ma).replace(/,/g, '')} ${op} ${ordText(mb).replace(/,/g, '')} = ${ordText(mr).replace(/,/g, '')}`, `steps: the numbers line reads "${nr}": ${tag}`);
          const pw = strip(Hs[1]), ea = power(P.a), eb = power(P.b), raw = op === '×' ? ea + eb : ea - eb;
          ok(pw.includes(`= 10${toSup(raw)}`), `steps: the powers line (${pw}) does not give 10^${raw}: ${tag}`);
          ok(cmp(mul(mr, D(1, -raw)), P.want) === 0, `steps: the working does not multiply out to the answer: ${tag}`);
          ok(/adjust/.test(all) === (raw !== power(P.want)), `steps: an adjusting line where none is needed, or none where one is: ${tag}`);
        }
        // level rules
        const lv = { bronze: ['to', 'fr', 'is'], silver: ['to', 'fr', 'fx', 'od'], gold: ['mu', 'dv', 'cx'] }[level];
        ok(lv.includes(P.kind), `level: ${P.kind} at ${level}: ${tag}`);
        if (level === 'bronze' && (P.kind === 'to' || P.kind === 'fr')) ok(power(P.want) >= 2, `bronze: a large number: ${tag}`);
        if (level === 'silver' && (P.kind === 'to' || P.kind === 'fr')) ok(power(P.want) < 0, `silver: a small number: ${tag}`);
      }
    }
  }
}
const share = (l, k) => (stats[l].kinds[k] || 0) / stats[l].n;
ok(share('bronze', 'to') > 0.3 && share('bronze', 'fr') > 0.3 && share('bronze', 'is') > 0.1, `mix: bronze ${JSON.stringify(stats.bronze.kinds)}`);
ok(['to', 'fr', 'fx', 'od'].every(k => share('silver', k) > 0.12), `mix: silver ${JSON.stringify(stats.silver.kinds)}`);
ok(['mu', 'dv', 'cx'].every(k => share('gold', k) > 0.15) && stats.gold.adjust > 1000, `mix: gold ${JSON.stringify(stats.gold.kinds)}, ${stats.gold.adjust} needing an adjustment`);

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

// ── 3. the page's worked examples and named slips ──
const mk = z => SK.make(Object.assign({}, z));
let q, r;
const hint = (qq, a, re, msg) => { r = qq.check(a); ok(!r.correct && re.test(strip(r.feedback)), `example: ${qq.text} "${a}" ${msg} (got: ${strip(r.feedback || '')})`); };
q = mk({ k: 'to', n: 34, p: 3 }); ok(q.text === 'Write 34,000 in standard form.' && q.answerText === '3.4 × 10⁴', 'example: 34,000 = 3.4 × 10⁴');
hint(q, '3.4 × 10^3', /not how many zeros/, 'zeros'); hint(q, '34 × 10^3', /at least 1 and less than 10/, '34 × 10³');
q = mk({ k: 'fr', n: 62, p: 4 }); ok(q.text === 'Write 6.2 × 10⁵ as an ordinary number.' && q.answerText === '620,000', 'example: 6.2 × 10⁵ = 620,000');
for (const a of ['620000', '620 000', '620,000']) ok(q.check(a).correct, `example: 620,000 accepts "${a}"`);
q = mk({ k: 'is', f: 1, n: 12, p: 3, s: 1, b: 10 }); ok(q.text === 'Is 12 × 10³ written in standard form? Answer yes or no.' && q.answerText === 'No', 'example: 12 × 10³ is not in standard form');
q = mk({ k: 'to', n: 45, p: -5 }); ok(q.text === 'Write 0.00045 in standard form.' && q.answerText === '4.5 × 10⁻⁴', 'example: 0.00045 = 4.5 × 10⁻⁴');
hint(q, '4.5 × 10^4', /negative power/, 'the sign');
q = mk({ k: 'fr', n: 31, p: -4 }); ok(q.text === 'Write 3.1 × 10⁻³ as an ordinary number.' && q.answerText === '0.0031', 'example: 3.1 × 10⁻³ = 0.0031');
hint(q, '3100', /move the point to the left/, 'the direction');
q = mk({ k: 'fx', n: 23, p: 4, s: 1 }); ok(q.text === 'Write 23 × 10⁴ in standard form.' && q.answerText === '2.3 × 10⁵', 'example: 23 × 10⁴ = 2.3 × 10⁵');
hint(q, '2.3 × 10^4', /the power must change too/, 'unchanged power');
q = mk({ k: 'od', l: [[32, 3], [98, 2], [5, -3], [7, -5]].map(([n, k]) => [n, k]) });
ok(q.answerText === '7 × 10⁻⁵, 5 × 10⁻³, 9.8 × 10³, 3.2 × 10⁴', 'example: ordering 3.2 × 10⁴, 9.8 × 10³, 5 × 10⁻³, 7 × 10⁻⁵ (got ' + q.answerText + ')');
q = mk({ k: 'mu', a: [3, 4], b: [5, 6] }); ok(q.text === 'Work out (3 × 10⁴) × (5 × 10⁶). Give your answer in standard form.' && q.answerText === '1.5 × 10¹¹', 'example: (3 × 10⁴) × (5 × 10⁶) = 1.5 × 10¹¹');
hint(q, '15 × 10^10', /at least 1 and less than 10/, 'not adjusted'); hint(q, '1.5 × 10^10', /Adjust the power too/, 'adjusted mantissa only'); hint(q, '1.5 × 10^24', /Add the powers/, 'powers multiplied');
q = mk({ k: 'dv', r: [5, 5], b: [6, -2], a: [1, 0] }); ok(q.text === 'Work out (3 × 10⁴) ÷ (6 × 10⁻²). Give your answer in standard form.' && q.answerText === '5 × 10⁵', 'example: (3 × 10⁴) ÷ (6 × 10⁻²) = 5 × 10⁵ (got ' + q.text + ' ' + q.answerText + ')');
hint(q, '5 × 10^6', /Adjust the power too/, 'not adjusted'); hint(q, '5 × 10^1', /Subtract the powers/, 'powers added');
q = mk({ k: 'cx', f: 0, a: [3, 8], b: [5, 2] }); ok(q.answerText === '1.5 × 10¹¹ m', 'example: light in 5 × 10² s is 1.5 × 10¹¹ m');
for (const a of ['1.5 × 10^11', '1.5x10^11 m', '1.5 × 10¹¹ metres']) ok(q.check(a).correct, `example: light accepts "${a}"`);
// fuzz
const pool = [mk({ k: 'to', n: 34, p: 3 }), mk({ k: 'fr', n: 31, p: -4 }), q, mk({ k: 'od', l: [[32, 3], [98, 2], [5, -3], [7, -5]] }), mk({ k: 'is', f: 0, n: 35, p: 6, s: 1, b: 10 })];
for (let i = 0; i < 4000; i++) {
  const chars = '0123456789-−+.,;×x*^⁻⁴²()e mgyesno '; let s = ''; const len = 1 + Math.floor(rnd() * 16);
  for (let j = 0; j < len; j++) s += chars[Math.floor(rnd() * chars.length)];
  for (const qq of pool) {
    let res; try { res = qq.check(s); } catch (e) { res = null; }
    ok(res && typeof res.correct === 'boolean' && typeof res.feedback === 'string' && res.feedback.length > 3, `fuzz: check("${s}") threw or said nothing`);
  }
}

// ── 4. small, private, offline ──
const src = fs.readFileSync(path.join(DIR, 'standard-form.js'), 'utf8'), bytes = Buffer.byteLength(src);
ok(bytes <= 16 * 1024, `size: standard-form.js is ${bytes} bytes (budget 16 KB)`);
for (const bad of ['localStorage', 'sessionStorage', 'document.cookie', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'indexedDB', 'http://', 'https://', 'eval(', 'new Function'])
  ok(!src.includes(bad), `privacy: the skill code uses ${bad}`);

console.log(`worksheets-standard-form: ${stats.bronze.n} bronze, ${stats.silver.n} silver, ${stats.gold.n} gold questions recomputed exactly with BigInt; ` +
  `${stats.bronze.hops + stats.silver.hops} decimal-point hops read back; gold ${JSON.stringify(stats.gold.kinds)}; skill file ${bytes} bytes`);
if (fail) console.log('failures by kind:', JSON.stringify(fails));
console.log(pass + '/' + (pass + fail) + ' checks passed');
process.exit(fail ? 1 : 0);
