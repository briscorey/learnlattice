// Fractions and recurring decimals generator: every answer recomputed, every level, the worked pictures read back, the
// answer checker. Verified INDEPENDENTLY of the skill and of the engine's fractions: the printed question ("Will 9/12 be
// a terminating or a recurring decimal?", "Write 5/6 as a decimal.", "Write 0.2272727… using dot notation.",
// "Write 0.4̇5̇ as a fraction in its simplest form.", "Prove that 0.27̇ = 5/18.", "Write in order, smallest first: ...")
// is read here, its value worked out here with integer fractions written here (a dotted decimal from the formula
// (digits up to the end of the block − digits before the block) / (10^a × (10^p − 1)), long division done digit by digit
// here), and the printed answer is compared. Dot notation is checked to be the standard one: the shortest block,
// starting as early as possible. The bus stop is read back cell by cell (quotient digits and carried remainders, the
// ringed remainder that comes back), and so is the subtraction (both tails the same, the whole parts right).
// Run: node tests/worksheets-recurring-decimals.test.js
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '../static/js/worksheets');
const L = require(path.join(DIR, 'engine.js'));
require(path.join(DIR, 'recurring-decimals.js'));
const SK = L.skills['recurring-decimals'];
const DOT = '̇';

let pass = 0, fail = 0;
const fails = {};
function ok(cond, msg) {
  if (cond) { pass++; return true; }
  fail++; const k = msg.split(':')[0]; fails[k] = (fails[k] || 0) + 1;
  if (fails[k] <= 5) console.log('FAIL', msg);
  return false;
}

// ── integer fractions, written here ──
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const R = (n, d) => { const g = gcd(n, d) || 1; return [n / g, d / g]; };
const same = (a, b) => a[0] * b[1] === b[0] * a[1];
const less = (a, b) => a[0] * b[1] < b[0] * a[1];
const P10 = k => 10 ** k;
const terminates = f => { let d = R(f[0], f[1])[1]; while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5; return d === 1; };
// a dotted decimal "0.22̇7̇" -> {w, pre, rep}; "0.375" -> rep ''
function dotted(t) {
  const m = t.match(/^(\d+)(?:\.([\ḋ]+))?$/); if (!m) throw new Error('not a decimal: ' + t);
  const s = m[2] || '', ds = s.replace(/̇/g, ''), at = []; let j = 0;
  for (const c of s) { if (c === DOT) at.push(j - 1); else j++; }
  if (!at.length) return { w: +m[1], pre: ds, rep: '' };
  if (at.length > 2 || at[at.length - 1] !== ds.length - 1) throw new Error('dots not over the end of the number: ' + t);
  return { w: +m[1], pre: ds.slice(0, at[0]), rep: ds.slice(at[0]) };
}
const value = x => { const a = x.pre.length, p = x.rep.length, A = +(x.w + x.pre); return p ? R(+(x.w + x.pre + x.rep) - A, P10(a) * (P10(p) - 1)) : R(A, P10(a)); };
// the standard notation: the block is not a smaller block repeated, the repeat cannot start earlier, no 0̇ or 9̇ tails
function standard(x) {
  const p = x.rep.length;
  if (!p) return !/0$/.test(x.pre);
  for (let q = 1; q < p; q++) if (p % q === 0 && x.rep.slice(0, q).repeat(p / q) === x.rep) return false;
  if (x.pre && x.pre.slice(-1) === x.rep.slice(-1)) return false;
  return !/^0+$/.test(x.rep) && !/^9+$/.test(x.rep);
}
// the first k decimal digits of n/d by long division, done here
function digits(f, k) { let r = f[0] % f[1], s = ''; for (let i = 0; i < k; i++) { r *= 10; s += Math.floor(r / f[1]); r %= f[1]; } return s; }
// a long form "0.2272727…": the repeat read as the earliest start, then the shortest block, that fits the shown digits
function longForm(t) {
  const m = t.match(/^(\d+)\.(\d+)…$/); if (!m) throw new Error('not a long form: ' + t);
  const ds = m[2];
  for (let s = 0; s < ds.length; s++) for (let p = 1; 2 * p <= ds.length - s; p++) {
    let fits = true; for (let i = s + p; i < ds.length; i++) if (ds[i] !== ds[i - p]) fits = false;
    if (fits) return { w: +m[1], pre: ds.slice(0, s), rep: ds.slice(s, s + p), shown: ds };
  }
  throw new Error('no repeat in ' + t);
}
const fracText = t => { const m = t.match(/^(?:(\d+) )?(\d+)\/(\d+)$/); if (!m) return null; const w = +(m[1] || 0); return { f: [w * +m[3] + +m[2], +m[3]], w, n: +m[2], d: +m[3] }; };
const readAny = t => /\//.test(t) ? fracText(t).f : value(/…$/.test(t) ? longForm(t) : dotted(t));
const brackets = x => x.w + '.' + x.pre + (x.rep ? '(' + x.rep + ')' : '');
const strip = h => String(h).replace(/<span class="wrd-d">(\d)<\/span>/g, '$1' + DOT)
  .replace(/(\d)?<span class="wrd-fx"><span>(\d+)<\/span><span>(\d+)<\/span><\/span>/g, (a, w, n, d) => (w ? w + ' ' : ' ') + n + '/' + d + ' ')
  .replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&nbsp;|&#160;/g, ' ').replace(/\s+/g, ' ').trim();
const flat = t => t.replace(/\s+/g, '');
const tenK = K => { for (let i = 1; i < 10; i++) for (let j = 0; j < i; j++) if (P10(i) - P10(j) === K) return true; return false; };

// read the bus stop: quotient cells and dividend cells (with the carried remainders)
function readBus(h) {
  const m = h.match(/<div class="wrd-bus" style="grid-template-columns:auto repeat\((\d+),1\.3em\) \.55em repeat\((\d+),1\.3em\)">(.*?)<\/div>/);
  if (!m) return null;
  const a = +m[1], k = +m[2], cells = [...m[3].matchAll(/<i(?: class="([^"]*)")?>(.*?)<\/i>/g)].map(c => ({ cls: c[1] || '', html: c[2] }));
  const n = a + k + 2, top = cells.slice(0, n), bot = cells.slice(n);
  return { a, k, top, bot, ok: cells.length === 2 * n };
}
const supOf = c => { const m = c.html.match(/<sup( class="wrd-hl")?>(\d+)<\/sup>/); return m ? { r: +m[2], hl: !!m[1] } : { r: 0, hl: false }; };
// read the subtraction: rows [coefficient, whole part, tail]
function readSub(h) {
  const m = h.match(/<div class="wrd-sub">(.*?)<\/div>/); if (!m) return null;
  const c = [...m[1].matchAll(/<i(?: class="([^"]*)")?>(.*?)<\/i>/g)].filter(x => x[1] !== 'wrd-ln').map(x => x[2]), rows = [];
  if (c.length !== 15) return null;
  for (let i = 0; i < 15; i += 5) rows.push({ op: c[i], lhs: c[i + 1], eq: c[i + 2], n: c[i + 3], tail: c[i + 4] });
  return rows.every(r => r.eq === '=') ? rows : null;
}

let seedR = 13579;
function rnd() { seedR = (seedR * 1103515245 + 12345) % 2147483648; return seedR / 2147483648; }

// ── 1. every answer, every level, many seeds ──
const SEEDS = 150, NQ = 30, stats = {};
for (const level of L.LEVELS) {
  const st = stats[level] = { n: 0, kinds: {}, trap: 0, rec: 0, whole: 0, long: 0, p2: 0, pre2: 0 };
  for (let s = 0; s < SEEDS; s++) {
    const seed = L.newCode();
    for (const ver of ['A', 'B']) {
      const sh = L.sheet(SK, { seed, level, n: NQ, ver });
      ok(sh.questions.length === NQ, `count: ${sh.code} has ${sh.questions.length} questions`);
      ok(new Set(sh.questions.map(q => q.text)).size === NQ, `duplicate: ${sh.code} repeats a question`);
      for (const q of sh.questions) {
        st.n++;
        const tag = `${level} ${sh.code} Q${q.num} ${q.text} -> ${q.answerText}`, t = q.text, A = q.answerText;
        const Hs = q.steps.map(x => L.stepHtml(x)), all = Hs.join(' ');
        ok(!/NaN|undefined|Infinity|−0\b|-0\b/.test(t + A + q.html + q.answerHtml + all), `nan: ${tag}`);
        ok(flat(strip(q.html)) === flat(t), `html: the question html reads ${strip(q.html)}: ${tag}`);
        ok(flat(strip(q.answerHtml)) === flat(A), `html: the answer html reads ${strip(q.answerHtml)}: ${tag}`);
        ok(q.equation === true, `equation: every question is a sentence: ${tag}`);
        let m, kind, P = {};
        try {
          if ((m = t.match(/^Will (\d+)\/(\d+) be a terminating or a recurring decimal\?$/))) {
            kind = 'tr'; const n = +m[1], d = +m[2], f = R(n, d), want = terminates([n, d]) ? 'terminating' : 'recurring';
            ok(n < d && f[1] > 1, `range: a proper fraction: ${tag}`);
            ok(A === want, `value: printed ${A}, worked out ${want}: ${tag}`);
            if (f[1] !== d) { st.trap++; ok(/simplify/.test(all), `steps: no "simplify" for ${n}/${d}: ${tag}`); }
            const fin = strip(Hs[Hs.length - 1]), dm = fin.match(/= (\S+)$/);
            ok(dm && same(value(dotted(dm[1])), f) && standard(dotted(dm[1])), `steps: the last line's decimal (${fin}) is not ${f[0]}/${f[1]}: ${tag}`);
            ok(all.includes(`${f[1]} = `) && (all.match(/class="wrd-pf[^"]*">(\d+)</g) || []).map(x => +x.match(/>(\d+)</)[1]).reduce((a, b) => a * b, 1) === f[1], `steps: the prime chips do not multiply to ${f[1]}: ${tag}`);
            for (const w of [A, A.toUpperCase(), A === 'terminating' ? 'terminates' : 'recurs', ' ' + A + ' ']) ok(q.check(w).correct, `accept: "${w}": ${tag}`);
            const r = q.check(A === 'terminating' ? 'recurring' : 'terminating');
            ok(!r.correct && r.kind === 'wrong' && /prime|Simplify/.test(r.feedback), `reject: the other word: ${tag}`);
            if (f[1] !== d && A === 'terminating') ok(/Simplify first/.test(q.check('recurring').feedback), `hint: the simplify trap is not named: ${tag}`);
          } else if ((m = t.match(/^Write (\d+)\/(\d+) as a decimal\.$/))) {
            kind = 'cv'; const n = +m[1], d = +m[2], f = [n, d], x = dotted(A);
            ok(n < d && gcd(n, d) === 1, `range: proper, simplest form: ${tag}`);
            ok(same(value(x), f) && standard(x) && x.w === 0, `value: ${A} is not ${n}/${d} in standard dot notation: ${tag}`);
            ok(!!x.rep === !terminates(f), `value: terminating or not: ${tag}`);
            if (x.rep) st.rec++;
            // the bus stop, read back
            const B = readBus(all);
            ok(B && B.ok, `bus: no bus stop: ${tag}`);
            if (B && B.ok) {
              const nd = String(n), dec = x.pre + x.rep;
              ok(B.a === nd.length && B.k === dec.length + (x.rep ? 1 : 0), `bus: ${B.a} + ${B.k} columns: ${tag}`);
              ok(B.bot[0].html === String(d) && /wrd-dv/.test(B.bot[0].cls), `bus: the divisor is not ${d}: ${tag}`);
              const q1 = B.top.slice(1).map(c => c.html.replace(/<[^>]+>/g, '')).join('');
              ok(q1 === '0.' + dec + (x.rep ? '…' : ''), `bus: the quotient reads ${q1}: ${tag}`);
              // remainders: worked out here
              let r = 0, good = true;
              for (let i = 0; i < nd.length; i++) { if (supOf(B.bot[1 + i]).r !== r) good = false; r = (r * 10 + +nd[i]) % d; }
              for (let i = 0; i < B.k; i++) { const c = B.bot[2 + nd.length + i]; if (supOf(c).r !== r || !/0$/.test(c.html)) good = false; r = (r * 10) % d; }
              ok(good, `bus: the carried remainders are wrong: ${tag}`);
              const hl = B.bot.map(supOf).filter(o => o.hl);
              ok(x.rep ? hl.length === 2 && hl[0].r === hl[1].r : !hl.length, `bus: the remainder that comes back is not ringed twice: ${tag}`);
              ok(B.top.filter(c => /wrd-rp/.test(c.cls)).map(c => c.html).join('') === x.rep, `bus: the coloured digits are not the block ${x.rep}: ${tag}`);
            }
            const forms = [A, brackets(x), brackets(x).replace(/^0\./, '.'), ' ' + brackets(x) + ' '];
            if (x.rep) forms.push(brackets(x).replace('(', '[').replace(')', ']'));
            for (const w of forms) ok(q.check(w).correct, `accept: "${w}" (${q.check(w).feedback}): ${tag}`);
            ok(q.check(`${n}/${d}`).kind === 'form', `form: the fraction back: ${tag}`);
            if (x.rep) {
              const lf = '0.' + x.pre + x.rep.repeat(3) + '...', r1 = q.check(lf);
              ok(!r1.correct && r1.kind === 'form', `form: the long form is not asked for dots: ${tag}`);
              const cut = '0.' + digits(f, 3), r2 = q.check(cut);
              ok(!r2.correct && r2.kind === 'round', `round: ${cut} is not named as rounded: ${tag}`);
              const r3 = q.check(brackets({ w: 0, pre: x.pre, rep: x.rep + x.rep }));
              ok(!r3.correct && r3.kind === 'form', `form: a doubled block is accepted: ${tag}`);
              if (x.pre) { const r4 = q.check(brackets({ w: 0, pre: '', rep: x.pre + x.rep })); ok(!r4.correct && /repeat starts/.test(r4.feedback), `hint: dots over the whole decimal not named (${r4.feedback}): ${tag}`); }
            }
          } else if ((m = t.match(/^Write (\d+\.\d+…) using dot notation\.$/))) {
            kind = 'dot'; const lf = longForm(m[1]), x = dotted(A);
            ok(same(value(x), value(lf)) && standard(x), `value: ${A} is not ${m[1]} in standard dot notation: ${tag}`);
            ok(digits(value(x), lf.shown.length) === lf.shown, `value: the long form's digits are not ${A}'s: ${tag}`);
            ok(lf.shown.length - lf.pre.length >= 2 * lf.rep.length, `range: the block is not shown twice: ${tag}`);
            for (const w of [A, brackets(x)]) ok(q.check(w).correct, `accept: "${w}": ${tag}`);
            ok(q.check(m[1]).kind === 'form', `form: the question typed back: ${tag}`);
            if (x.rep.length > 1) ok(all.includes(`(${x.rep[0]})`) && all.includes(`(${x.rep.slice(-1)})`), `steps: the first and last digit of the block are not named: ${tag}`);
          } else if ((m = t.match(/^Write (\S+) as a fraction in its simplest form\.$/)) || (m = t.match(/^Prove that (\S+) = (\d+)\/(\d+)\.$/))) {
            const prove = /^Prove/.test(t), src = m[1], x = /…$/.test(src) ? longForm(src) : dotted(src), v = value(x);
            P.x = x;
            kind = prove ? 'prf' : x.pre ? 'rfm' : 'rf';
            if (/…$/.test(src)) st.long++;
            ok(x.rep && standard(x), `range: ${src} is not a standard recurring decimal: ${tag}`);
            if (x.w) st.whole++;
            if (x.rep.length === 2) st.p2++;
            if (x.pre.length === 2) st.pre2++;
            const a = x.pre.length, p = x.rep.length, K = P10(a + p) - P10(a), N = +(x.w + x.pre + x.rep) - +(x.w + x.pre);
            if (prove) {
              const g = [+m[2], +m[3]];
              ok(same(g, v) && gcd(g[0], g[1]) === 1 && !tenK(g[1]), `value: ${src} is not ${g[0]}/${g[1]} (or the fraction is trivial): ${tag}`);
              ok(A === `${K}x = ${N}`, `value: the proof line reads ${A}, worked out ${K}x = ${N}: ${tag}`);
              ok(strip(Hs[Hs.length - 2] + ' ' + Hs[Hs.length - 3]).includes(`${N}/${K}`) || strip(all).includes(`so x = ${N}/${K}`), `steps: x = ${N}/${K} is not shown: ${tag}`);
              for (const w of [`${K}x = ${N}`, `x = ${N}/${K}`, `${K}x=${N}`, `${P10(a + p)}x - ${a ? P10(a) : ''}x = ${K}x = ${N}`]) ok(q.check(w).correct, `accept: "${w}" (${q.check(w).feedback}): ${tag}`);
              ok(q.check(`${g[0]}/${g[1]}`).kind === 'form', `form: the given fraction typed back: ${tag}`);
              ok(!q.check(`${K}x = ${N + 1}`).correct, `reject: ${K}x = ${N + 1}: ${tag}`);
              ok(/as required/.test(strip(Hs[Hs.length - 1])), `steps: a proof ends "as required": ${tag}`);
            } else {
              const fa = fracText(A);
              ok(fa && same(fa.f, v) && gcd(fa.n, fa.d) === 1 && fa.n < fa.d && fa.w === x.w, `value: ${A} is not ${src} as a fraction in simplest form: ${tag}`);
              const imp = `${v[0]}/${v[1]}`, mix = x.w ? `${x.w} ${v[0] - x.w * v[1]}/${v[1]}` : imp;
              for (const w of [imp, mix, ' ' + imp + ' ']) ok(q.check(w).correct, `accept: "${w}": ${tag}`);
              if (gcd(N, K) > 1) ok(q.check(`${N}/${K}`).kind === 'simplify', `simplify: ${N}/${K} is not sent back to simplify: ${tag}`);
              const cut = R(+(x.w + x.pre + x.rep), P10(a + p)), r1 = q.check(`${cut[0]}/${cut[1]}`);
              ok(!r1.correct && /stops/.test(r1.feedback), `hint: the cut-off decimal is not named (${r1.feedback}): ${tag}`);
              if (a) { const r2 = q.check(`${+(x.pre + x.rep)}/${P10(a + p) - 1}`); ok(!r2.correct && (same(R(+(x.pre + x.rep), P10(a + p) - 1), v) || /Only/.test(r2.feedback)), `hint: dots over the whole decimal not named: ${tag}`); }
              ok(!q.check(`${v[0] + 1}/${v[1]}`).correct, `reject: a wrong fraction: ${tag}`);
              ok(q.check(brackets(x)).kind === 'form', `form: a decimal answer: ${tag}`);
            }
            // the subtraction, read back
            const rows = readSub(all);
            ok(rows && rows.length === 3, `sub: no subtraction: ${tag}`);
            if (rows && rows.length === 3) {
              const c1 = P10(a + p), c2 = P10(a), wp = c => Math.floor(v[0] * c / v[1]);
              ok(rows[0].lhs === c1 + 'x' && rows[1].lhs === (a ? c2 : '') + 'x' && rows[2].lhs === K + 'x' && rows[1].op === '−', `sub: the left sides read ${rows.map(r => r.lhs)}: ${tag}`);
              ok(+rows[0].n === wp(c1) && +rows[1].n === wp(c2) && +rows[2].n === N && wp(c1) - wp(c2) === N, `sub: the whole parts read ${rows.map(r => r.n)}: ${tag}`);
              const tl = rows[0].tail.replace(/^\./, '').replace(/…$/, '');
              ok(rows[0].tail === rows[1].tail && digits([v[0] * c1, v[1]], tl.length) === tl && digits([v[0] * c2, v[1]], tl.length) === tl, `sub: the tails ${rows[0].tail} and ${rows[1].tail} are not both the tail: ${tag}`);
            }
            ok(all.includes(`${K}x = ${N}, so x =`), `steps: no "${K}x = ${N}" line: ${tag}`);
          } else if ((m = t.match(/^Write in order, smallest first: (.+)$/))) {
            kind = 'ord'; const items = m[1].split(', '), vals = items.map(readAny);
            items.forEach(i => { if (!/\//.test(i)) ok(standard(dotted(i)), `range: ${i} is not standard: ${tag}`); });
            ok(items.length === 4 && vals.every((v, i) => vals.every((u, j) => i === j || !same(u, v))), `range: four different values: ${tag}`);
            ok(items.some(i => /̇/.test(i)) && items.some(i => /\//.test(i)), `range: no recurring decimal or no fraction: ${tag}`);
            const order = items.map((s2, i) => [s2, vals[i]]).sort((u, w) => less(u[1], w[1]) ? -1 : 1);
            ok(A === order.map(o => o[0]).join(', '), `value: printed ${A}, worked out ${order.map(o => o[0]).join(', ')}: ${tag}`);
            const fr = order.map(o => `${R(o[1][0], o[1][1])[0]}/${R(o[1][0], o[1][1])[1]}`);
            for (const w of [order.map(o => brackets(/\//.test(o[0]) ? { w: 0, pre: '', rep: '' } : dotted(o[0]))).join(', ').replace(/0\.(, |$)/g, 'X$1'), fr.join(', '), fr.join(' < ')]) if (!/X/.test(w)) ok(q.check(w).correct, `accept: "${w}" (${q.check(w).feedback}): ${tag}`);
            const rv = q.check(fr.slice().reverse().join(', '));
            ok(!rv.correct && /biggest first/.test(rv.feedback), `reject: reversed order: ${tag}`);
            ok(/each of the/.test(q.check(fr.slice(1).join(', ')).feedback), `reject: a missing number: ${tag}`);
            const ranks = [...all.matchAll(/<i class="wrd-rk">(\d)<\/i>/g)].map(x => +x[1]);
            ok(ranks.length === 4 && ranks.every((k, i) => same(order[k - 1][1], vals[i])), `steps: the rank badges ${ranks} are wrong: ${tag}`);
            ok(flat(strip(Hs[Hs.length - 1])) === flat(order.map(o => o[0]).join(' < ')), `steps: the last line reads ${strip(Hs[Hs.length - 1])}: ${tag}`);
          } else throw new Error('unknown question');
        } catch (e) { ok(false, `parse: ${e.message}: ${tag}`); continue; }
        st.kinds[kind] = (st.kinds[kind] || 0) + 1;
        if (level === 'bronze') ok(['tr', 'cv', 'dot'].includes(kind), `bronze: kind ${kind}: ${tag}`);
        if (level === 'silver') ok(kind === 'rf' || kind === 'cv' && /\/7 /.test(t), `silver: kind ${kind}: ${tag}`);
        if (level === 'silver' && kind === 'rf') ok(P.x.rep.length <= 2 && !P.x.pre, `silver: one or two repeating digits, no part that does not repeat: ${tag}`);
        if (level === 'gold' && kind === 'rfm') ok(P.x.rep.length <= 2 && P.x.pre.length <= 2, `gold: short blocks: ${tag}`);
        if (level === 'gold') ok(['rfm', 'prf', 'ord'].includes(kind), `gold: kind ${kind}: ${tag}`);
        const fb = q.check('qq');
        ok(!fb.correct && typeof fb.feedback === 'string', `check: nonsense is not marked: ${tag}`);
      }
    }
  }
}
const share = (l, k) => (stats[l].kinds[k] || 0) / stats[l].n;
ok(['tr', 'cv', 'dot'].every(k => share('bronze', k) > 0.12), `bronze: mix of kinds (${JSON.stringify(stats.bronze.kinds)})`);
ok(stats.bronze.trap > 100 && stats.bronze.rec > 300, `bronze: simplify traps ${stats.bronze.trap}, recurring conversions ${stats.bronze.rec}`);
ok(share('silver', 'rf') > 0.75 && stats.silver.whole > 100 && stats.silver.long > 200 && stats.silver.p2 > 500, `silver: rf share, whole parts ${stats.silver.whole}, long forms ${stats.silver.long}, two-digit blocks ${stats.silver.p2}`);
ok(['rfm', 'prf', 'ord'].every(k => share('gold', k) > 0.15) && stats.gold.pre2 > 50, `gold: mix of kinds (${JSON.stringify(stats.gold.kinds)}), two non-repeating digits ${stats.gold.pre2}`);

// ── 2. reproducible sheets, versions differ, codes round-trip ──
for (let s = 0; s < 200; s++) {
  const seed = L.newCode(), level = L.LEVELS[s % 3], n = 6 + (s % 25);
  const a = L.sheets(SK, { seed, level, n, v: 4 }), b = L.sheets(SK, { seed, level, n, v: 4 });
  const fl = x => JSON.stringify(x.map(y => y.questions.map(q => q.text + '|' + q.answerText)));
  ok(fl(a) === fl(b), `reproduce: ${seed} ${level} differs on rebuild`);
  for (let v = 1; v < 4; v++) {
    const sm = a[v].questions.filter((q, i) => q.text === a[0].questions[i].text).length;
    ok(sm <= Math.ceil(n / 3), `versions: version ${a[v].ver} copies version A (${sm} of ${n}) ${seed}`);
  }
  const c = L.parseCode(a[2].code);
  ok(c && L.sheet(SK, c).questions.map(q => q.text).join() === a[2].questions.map(q => q.text).join(), `code: sheet from code ${a[2].code} differs`);
}

// ── 3. the page's examples ──
const mk = z => SK.make(Object.assign({}, z), 'gold');
let q;
q = mk({ k: 'tr', n: 7, d: 40 }); ok(q.answerText === 'terminating', 'page: 7/40 terminates');
q = mk({ k: 'tr', n: 9, d: 12 }); ok(q.answerText === 'terminating' && /Simplify first: 9\/12 = 3\/4/.test(q.check('recurring').feedback), 'page: 9/12 terminates, the trap named');
q = mk({ k: 'tr', n: 7, d: 30 }); ok(q.answerText === 'recurring', 'page: 7/30 recurs');
q = mk({ k: 'cv', n: 5, d: 6 }); ok(q.answerText === '0.83' + DOT, 'page: 5/6 = 0.83̇');
ok(!q.check('0.(83)').correct, 'page: dots over 8 and 3 is wrong for 5/6');
q = mk({ k: 'cv', n: 5, d: 22 }); ok(q.answerText === '0.22' + DOT + '7' + DOT, 'page: 5/22 = 0.22̇7̇');
q = mk({ k: 'rf', n: 5, d: 11 }); ok(q.answerText === '5/11' && q.N === 45 && q.K === 99, 'page: 0.4̇5̇ = 45/99 = 5/11');
ok(/stops/.test(q.check('45/100').feedback), 'page: 45/100 named');
q = mk({ k: 'rf', n: 7, d: 9 }); ok(q.answerText === '7/9', 'page: 0.7̇ = 7/9');
q = mk({ k: 'rfm', n: 1, d: 6 }); ok(q.answerText === '1/6' && q.N === 15 && q.K === 90 && /Only 6 repeats/.test(q.check('16/99').feedback), 'page: 0.16̇ = 15/90 = 1/6, 16/99 named');
q = mk({ k: 'rfm', n: 27, d: 110 }); ok(q.text === 'Write 0.24' + DOT + '5' + DOT + ' as a fraction in its simplest form.' && q.N === 243 && q.K === 990, 'page: 0.24̇5̇ = 243/990 = 27/110');
q = mk({ k: 'prf', n: 5, d: 18 }); ok(q.text === 'Prove that 0.27' + DOT + ' = 5/18.' && q.answerText === '90x = 25', 'page: prove 0.27̇ = 5/18');
q = mk({ k: 'ord', l: [{ n: 28, d: 45 }, { n: 62, d: 99 }, { f: [5, 8] }, { n: 31, d: 50 }] });
ok(q.text === 'Write in order, smallest first: 0.62' + DOT + ', 0.6' + DOT + '2' + DOT + ', 5/8, 0.62' && q.answerText === '0.62, 0.62' + DOT + ', 5/8, 0.6' + DOT + '2' + DOT, 'page: the ordering example: ' + q.answerText);
ok(q.check('0.62, 0.6(2), 5/8, 0.(62)').correct && q.check('31/50, 28/45, 0.625, 62/99').correct, 'page: ordering typed in brackets or fractions');

// ── 4. the reader never throws ──
for (let i = 0; i < 4000; i++) {
  const chars = '0123456789.()[]/ -x=…,<' + DOT + 'tr'; let s = ''; const len = 1 + Math.floor(rnd() * 14);
  for (let j = 0; j < len; j++) s += chars[Math.floor(rnd() * chars.length)];
  for (const qq of [mk({ k: 'cv', n: 5, d: 6 }), mk({ k: 'rf', n: 5, d: 11 }), mk({ k: 'prf', n: 5, d: 18 }), mk({ k: 'tr', n: 9, d: 12 }), mk({ k: 'ord', l: [{ n: 28, d: 45 }, { n: 62, d: 99 }, { f: [5, 8] }, { n: 31, d: 50 }] })]) {
    let res; try { res = qq.check(s); } catch (e) { res = null; }
    ok(res && typeof res.correct === 'boolean' && typeof res.feedback === 'string' && res.feedback.length, `fuzz: check("${s}") threw or gave no feedback`);
  }
}

// ── 5. small and private ──
const src = fs.readFileSync(path.join(DIR, 'recurring-decimals.js'), 'utf8');
ok(Buffer.byteLength(src) <= 21 * 1024, `size: recurring-decimals.js is ${Buffer.byteLength(src)} bytes (budget 21 KB)`);
for (const bad of ['localStorage', 'sessionStorage', 'document.cookie', 'fetch(', 'XMLHttpRequest', 'http://', 'https://', 'eval(', 'new Function', 'toFixed', 'parseFloat'])
  ok(!src.includes(bad), `privacy: the generator uses ${bad}`);

console.log(JSON.stringify(Object.fromEntries(Object.entries(stats).map(([k, v]) => [k, v.kinds]))));
console.log(`recurring decimals: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
