// Order of operations generator: every answer recomputed, every level, every worked line, the answer checker.
// Verified INDEPENDENTLY of the skill: the printed question ("3 + 4 × 2", "(6 − 2)² ÷ 4", "2 × [3 + (8 − 2) ÷ 3]",
// "(12 + 6)/(5 − 2)", "Insert brackets to make this true: 3 + 4 × 2 = 14") is read here and evaluated with this file's
// own parser and exact fractions. Every line of the worked solution is read back from the HTML: each expression must
// still equal the answer, each "a op b = c" must be right, the underline colour must match the operation, and the
// order must follow BIDMAS (no + or − done while a × or ÷ at the same bracket level waits on its left). The crossed-out
// slips are recomputed here (left to right, × before ÷, + before −, 3² as 3 × 2, brackets or fraction bar ignored).
// Run: node tests/worksheets-order-of-operations.test.js
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '../static/js/worksheets');
const L = require(path.join(DIR, 'engine.js'));
require(path.join(DIR, 'order-of-operations.js'));
const SK = L.skills['order-of-operations'];

let pass = 0, fail = 0;
const fails = {};
function ok(cond, msg) {
  if (cond) { pass++; return true; }
  fail++; const k = msg.split(':')[0]; fails[k] = (fails[k] || 0) + 1;
  if (fails[k] <= 5) console.log('FAIL', msg);
  return false;
}

// ── independent exact fractions and parser ──
const g = (a, b) => (b ? g(b, a % b) : Math.abs(a));
function Q(n, d = 1) { if (!d) return null; if (d < 0) { n = -n; d = -d; } const k = g(n, d) || 1; return { n: n / k, d: d / k }; }
const OPS = {
  '+': (a, b) => Q(a.n * b.d + b.n * a.d, a.d * b.d), '-': (a, b) => Q(a.n * b.d - b.n * a.d, a.d * b.d),
  '*': (a, b) => Q(a.n * b.n, a.d * b.d), '/': (a, b) => (b.n ? Q(a.n * b.d, a.d * b.n) : null)
};
const qe = (a, b) => !!a && !!b && a.n === b.n && a.d === b.d;
const qt = v => (v.n < 0 ? '−' : '') + Math.abs(v.n) + (v.d > 1 ? '/' + v.d : '');
// text as printed: × ÷ − ² ³ [ ] and "/" between brackets for a fraction bar
function norm(s) { return s.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/²/g, '^2').replace(/³/g, '^3').replace(/\s+/g, ''); }
function tokens(s) { const t = norm(s).match(/\d+|[-+*/^()[\]]/g) || []; if (t.join('') !== norm(s)) throw new Error('bad characters in ' + s); return t; }
// prec: {'+':1,'-':1,'*':2,'/':2} (standard) or variants for the slips
function evalT(s, prec = { '+': 1, '-': 1, '*': 2, '/': 2 }) {
  const t = tokens(s); let i = 0, bad = false;
  function atom() {
    const x = t[i++];
    let v;
    if (/^\d+$/.test(x)) v = Q(+x);
    else if (x === '(' || x === '[') { v = expr(1); const c = t[i++]; if (c !== (x === '(' ? ')' : ']')) throw new Error('unbalanced ' + s); }
    else throw new Error('unexpected ' + x + ' in ' + s);
    while (t[i] === '^') { i++; const e = +t[i++]; let r = Q(1); for (let k = 0; k < e; k++) r = OPS['*'](r, v); v = r; }
    return v;
  }
  function expr(min) {
    let a = atom();
    while (t[i] && prec[t[i]] >= min) { const o = t[i++]; const b = expr(prec[o] + 1); a = a && b ? OPS[o](a, b) : null; if (!a) bad = true; }
    return a;
  }
  const v = expr(1);
  if (i !== t.length) throw new Error('trailing tokens in ' + s);
  return bad ? null : v;
}
// html -> text: a fraction bar becomes (top)/(bottom); <sup>2</sup> becomes ²; tags dropped
function fracFix(h) {
  for (;;) {
    const at = h.indexOf('<span class="wbd-fr">'); if (at < 0) return h;
    let i = at + '<span class="wbd-fr">'.length; const parts = [];
    for (let p = 0; p < 2; p++) {
      if (!h.startsWith('<span>', i)) throw new Error('bad fraction html');
      i += 6; let d = 1; const s0 = i;
      while (d) { const o = h.indexOf('<span', i), c = h.indexOf('</span>', i); if (o >= 0 && o < c) { d++; i = o + 5; } else { d--; i = c + 7; } }
      parts.push(h.slice(s0, i - 7));
    }
    i += 7;   // the closing </span> of wbd-fr
    h = h.slice(0, at) + '((' + parts[0] + ')/(' + parts[1] + '))' + h.slice(i);
  }
}
const strip = h => fracFix(String(h).replace(/<span class="wbd-br">([()[\]])<\/span>/g, '$1')).replace(/<sup>(\d)<\/sup>/g, (m, d) => '²³'[d - 2] || '^' + d).replace(/<[^>]+>/g, ' ').replace(/&#160;|&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const plainText = h => String(h).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
/* the next operation by BIDMAS, as its position among the operations of the line (0 = first): the innermost bracket
 (the leftmost one when two are equally deep; a fraction's top and bottom count as brackets), then inside it a power,
 else the first × or ÷, else the first + or −. A bracket round a single number is already done. */
function nextOp(s) {
  const t = tokens(s);
  for (let ch = true; ch;) {
    ch = false;
    for (let i = 0; i + 2 < t.length; i++) if (/[([]/.test(t[i]) && /^\d+$/.test(t[i + 1]) && /[)\]]/.test(t[i + 2])) { t.splice(i, 3, t[i + 1]); ch = true; break; }
  }
  let d = 0, k = 0; const stack = [-1], ops = [];
  t.forEach((x, i) => {
    if (/[([]/.test(x)) { d++; stack.push(i); } else if (/[)\]]/.test(x)) { d--; stack.pop(); } else if (/^[-+*/^]$/.test(x)) ops.push({ o: x, d, g: stack[stack.length - 1], k: k++ });
  });
  const md = Math.max(...ops.map(o => o.d)), g0 = ops.find(o => o.d === md).g, grp = ops.filter(o => o.d === md && o.g === g0);
  return (grp.find(o => o.o === '^') || grp.find(o => '*/'.includes(o.o)) || grp[0]).k;
}
const opsIn = s => (norm(s).match(/[-+*/^]/g) || []).length;
let seedR = 24680;
function rnd() { seedR = (seedR * 1103515245 + 12345) % 2147483648; return seedR / 2147483648; }

// read a printed question
function readQ(t) {
  let m;
  if ((m = t.match(/^Insert brackets to make this true: (.+) = (\d+)$/))) return { kind: 'in', expr: m[1], target: Q(+m[2]) };
  return { kind: 'ev', expr: t, want: evalT(t) };
}
const LETTER = { '+': 'A', '−': 'S', '×': 'M', '÷': 'D' };
const PREC = { lr: { '+': 1, '-': 1, '*': 1, '/': 1 }, md: { '+': 1, '-': 1, '*': 3, '/': 2 }, as: { '+': 2, '-': 1, '*': 3, '/': 3 } };

// ── 1. every answer, every level, many seeds ──
const SEEDS = 150, NQ = 30, stats = {};
for (const level of L.LEVELS) {
  const st = stats[level] = { n: 0, kinds: {}, slips: {}, steps: 0, frac: 0, nested: 0, pow: 0 };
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
        ok(!/<b[ >]/.test(q.answerHtml), `html: the answer uses <b>: ${tag}`);
        ok(strip(q.answerHtml) === q.answerText, `html: the answer html (${strip(q.answerHtml)}) differs from the text: ${tag}`);
        if (P.kind === 'in') ok(strip(q.html) === q.text, `html: the question html (${strip(q.html)}) differs from the text: ${tag}`);
        if (P.kind === 'ev') {
          // the answer: a whole number from 0 to 400, worked out here
          ok(P.want && P.want.d === 1 && P.want.n >= 0 && P.want.n <= 400, `range: answer ${P.want && qt(P.want)}: ${tag}`);
          ok(P.want && q.answerText === qt(P.want), `value: printed ${q.answerText}, computed ${P.want && qt(P.want)}: ${tag}`);
          ok(evalT(strip(q.html)) && qe(evalT(strip(q.html)), P.want), `html: the question html is a different calculation (${strip(q.html)}): ${tag}`);
          ok(q.equation !== true, `equation: an evaluate question must show " =": ${tag}`);
          const nOps = opsIn(q.text), brackets = /[([]/.test(q.text), frac = /\)\/|\d\/\(/.test(q.text), nested = /\[/.test(q.text) || /\([^)]*\(/.test(q.text), pw = /[²³]/.test(q.text);
          if (frac) st.frac++; if (nested) st.nested++; if (pw) st.pow++;
          // level rules
          if (level === 'bronze') ok(nOps === 2 && !brackets && !pw, `bronze: two operations, no brackets or powers: ${tag}`);
          if (level === 'silver') ok((brackets || pw) && !frac && !/\[/.test(q.text) && !/\([^)]*\(/.test(q.text) && nOps <= 4, `silver: brackets or powers, not nested: ${tag}`);
          if (level === 'gold') ok(nested || frac, `gold: nested brackets or a fraction bar: ${tag}`);
          // every intermediate value is a whole number, every division exact (evaluate each step's line below)
          const rows = q.steps.map(x => L.stepHtml(x));
          const work = rows.filter(h => /class="wbd-u /.test(h));
          ok(work.length === nOps + (frac ? 0 : 0), `steps: ${work.length} worked lines for ${nOps} operations: ${tag}`);
          let prevOps = nOps + 1, lastR = null;
          for (const h of work) {
            st.steps++;
            const ex = h.match(/<span class="ws-m wbd-ex">([\s\S]*?)<\/span><span class="wbd-say">/);
            const say = strip(h.split('<span class="wbd-say">')[1] || '');
            const exT = ex ? strip(ex[1]) : '';
            let v = null; try { v = evalT(exT); } catch (e) { /* reported below */ }
            ok(v && qe(v, P.want), `steps: the line ${exT} does not equal the answer: ${tag}`);
            ok(opsIn(exT) === prevOps - 1, `steps: the line ${exT} is not one operation on from the last: ${tag}`);
            prevOps = opsIn(exT);
            // "a op b = c" (or "a² = a × a = c") is right, the underline is the same calculation in its colour
            const um = h.match(/<u class="wbd-u wbd-(\w)">/), sm = say.match(/^(\d+) ([+−×÷]) (\d+) = (\d+)/) || say.match(/^(\d+)([²³]) = [\d × ]+ = (\d+)/);
            ok(um && sm, `steps: no underline or no "a op b = c" (${say}): ${tag}`);
            if (!um || !sm) continue;
            let r, L1;
            if (sm[2] === '²' || sm[2] === '³') { r = Q((+sm[1]) ** (sm[2] === '²' ? 2 : 3)); L1 = 'I'; ok(+sm[3] === r.n, `steps: ${say} is wrong: ${tag}`); }
            else { r = OPS[norm(sm[2])](Q(+sm[1]), Q(+sm[3])); L1 = LETTER[sm[2]]; ok(r && r.d === 1 && r.n === +sm[4] && r.n >= 1, `steps: ${say} is wrong or not a positive whole number: ${tag}`); }
            ok(um[1] === L1 || um[1] === 'D' && /fraction bar/.test(say), `steps: underline colour ${um[1]} for ${sm[2]} (${say}): ${tag}`);
            const chips = [...h.matchAll(/<span class="wbd-ch wbd-(\w)">/g)].map(x => x[1]);
            ok(chips[chips.length - 1] === um[1], `steps: chip ${chips.join('')} does not match the underline ${um[1]}: ${tag}`);
            // BIDMAS order: the underlined part, read as text, must be a calculation a op b of the line
            const u = strip(h.match(/<u class="wbd-u wbd-\w">([\s\S]*)<\/u>/)[1].replace(/<u[\s\S]*$/, ''));
            ok(evalT(u) && r && qe(evalT(u), r), `steps: the underlined part (${u}) is not ${say}: ${tag}`);
            // BIDMAS order: the underlined operation is the one a careful pupil does next (worked out here)
            const marked = strip(h.match(/<span class="ws-m wbd-ex">([\s\S]*?)<\/span><span class="wbd-say">/)[1].replace(/<u class="wbd-u wbd-\w">/, '§'));
            ok(opsIn(marked.split('§')[0]) === nextOp(exT), `order: ${say} is not the next step of ${exT} by BIDMAS: ${tag}`);
            lastR = r;
          }
          ok(lastR && qe(lastR, P.want), `steps: the last line does not give the answer: ${tag}`);
          // the slips: each crossed-out line names a method; recompute its value here
          const sl = rows.filter(h => /wbd-slip/.test(h));
          const slip = { lr: null, md: null, as: null };
          for (const k of ['lr', 'md', 'as']) { try { slip[k] = evalT(q.text.replace(/\((\d+(?: [^()]+)?)\)\/\(/g, '($1)/('), PREC[k]); } catch (e) { slip[k] = null; } }
          for (const h of sl) {
            const t = strip(h), m = t.match(/^✗ (.+?)\? (.+) Wrong:/), vm = m && m[2].match(/= (−?\d+)$/), val = vm && +vm[1].replace('−', '-');
            ok(m && Number.isInteger(val) && val !== P.want.n, `slip: unreadable or equal to the answer (${t}): ${tag}`);
            if (!m) continue;
            st.slips[m[1]] = (st.slips[m[1]] || 0) + 1;
            const k = { 'Left to right': 'lr', '× before ÷': 'md', '+ before −': 'as' }[m[1]];
            if (k && !frac) ok(slip[k] && slip[k].n === val && slip[k].d === 1, `slip: ${m[1]} gives ${slip[k] && qt(slip[k])}, not ${val}: ${tag}`);
            if (m[1] === 'Powers as ×') ok(qe(evalT(q.text.replace(/²/g, ' × 2').replace(/³/g, ' × 3')), Q(val)), `slip: powers as × is not ${val}: ${tag}`);
            if (m[1] === 'Brackets ignored' && !frac) ok(qe(evalT(q.text.replace(/[()[\]]/g, '')), Q(val)), `slip: brackets ignored is not ${val}: ${tag}`);
          }
          if (level === 'bronze' && !frac) {
            const trap = ['lr', 'md', 'as'].filter(k => slip[k] && !qe(slip[k], P.want) && slip[k].d === 1 && slip[k].n >= 0);
            ok(trap.length ? sl.length >= 1 : true, `slip: a trap (${trap}) is not shown: ${tag}`);
          }
          // checker: the answer and its forms; wrong values get a hint; the classic slips get a named hint
          for (const a of [q.answerText, ' ' + q.answerText + ' ', q.answerText + '.0', '= ' + q.answerText]) { const r = q.check(a); ok(r.correct, `accept: "${a}" rejected (${plainText(r.feedback || '')}): ${tag}`); }
          for (const w of [P.want.n + 1, Math.max(0, P.want.n - 1), P.want.n * 2 + 3]) if (w !== P.want.n) {
            const r = q.check(String(w)); ok(!r.correct && r.kind === 'wrong' && plainText(r.feedback).length > 20, `reject: "${w}" accepted or no hint: ${tag}`);
          }
          if (slip.lr && slip.lr.d === 1 && slip.lr.n >= 0 && !qe(slip.lr, P.want) && !frac) { const r = q.check(qt(slip.lr)); ok(!r.correct && /left to right/i.test(r.feedback) && /before/.test(r.feedback), `hint: left-to-right value ${qt(slip.lr)} gets no left-to-right hint (${r.feedback}): ${tag}`); }
          if (slip.md && slip.md.d === 1 && !qe(slip.md, P.want) && !(slip.lr && qe(slip.lr, slip.md)) && !frac) { const r = q.check(qt(slip.md)); ok(!r.correct && /share a step/.test(r.feedback), `hint: × before ÷ value gets no "share a step" hint (${r.feedback}): ${tag}`); }
          if (slip.as && slip.as.d === 1 && slip.as.n >= 0 && !qe(slip.as, P.want) && !(slip.lr && qe(slip.lr, slip.as)) && !(slip.md && qe(slip.md, slip.as)) && !frac) { const r = q.check(qt(slip.as)); ok(!r.correct && /share a step/.test(r.feedback), `hint: + before − value gets no "share a step" hint (${r.feedback}): ${tag}`); }
          { const r = q.check(q.text); ok(!r.correct && r.kind === 'parse', `parse: typing the question back is not a friendly parse message: ${tag}`); }
        } else {
          // insert brackets: no brackets in the question, the target needs them, exactly one placement of one pair works
          ok(level === 'gold', `level: insert brackets only at gold: ${tag}`);
          ok(q.equation === true, `equation: insert brackets carries its own "= target": ${tag}`);
          const nums = P.expr.match(/\d+/g), ops = P.expr.match(/[+−×÷]/g), v0 = evalT(P.expr);
          ok(!/[()[\]]/.test(P.expr) && nums.length >= 3 && nums.length === ops.length + 1, `insert: the question has brackets or the wrong shape: ${tag}`);
          ok(!qe(v0, P.target), `insert: the target is reached with no brackets: ${tag}`);
          const t = P.expr.split(' '), works = [];
          for (let i = 0; i < nums.length; i++) for (let j = i + 1; j < nums.length; j++) {
            if (i === 0 && j === nums.length - 1) continue;
            const u = t.slice(); u[2 * i] = '(' + u[2 * i]; u[2 * j] += ')';
            const v = evalT(u.join(' ')); if (qe(v, P.target)) works.push(u.join(' '));
          }
          ok(works.length === 1, `insert: ${works.length} placements of one pair make the target: ${tag}`);
          ok(q.answerText === works[0] + ' = ' + qt(P.target), `value: printed ${q.answerText}, computed ${works[0]}: ${tag}`);
          const body = works[0] || '';
          for (const a of [body, body + ' = ' + qt(P.target), body.replace(/\s+/g, ''), body.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-'),
            body.replace(/×/g, 'x'), body.replace('(', '[').replace(')', ']'), '(' + body + ')']) {
            const r = q.check(a); ok(r.correct, `accept: "${a}" rejected (${plainText(r.feedback || '')}): ${tag}`);
          }
          for (let i = 0; i < nums.length; i++) for (let j = i + 1; j < nums.length; j++) {
            const u = t.slice(); u[2 * i] = '(' + u[2 * i]; u[2 * j] += ')'; const v = evalT(u.join(' '));
            if (!qe(v, P.target)) { const r = q.check(u.join(' ')); ok(!r.correct && r.kind === 'wrong' && /make/.test(r.feedback), `reject: "${u.join(' ')}" (${v && qt(v)}) not rejected with its value: ${tag}`); }
          }
          let r = q.check(P.expr); ok(!r.correct && /Without brackets/.test(r.feedback), `hint: no brackets: ${tag}`);
          r = q.check(qt(P.target)); ok(!r.correct && r.kind === 'parse', `hint: the target alone: ${tag}`);
          r = q.check(body.replace(nums[0], String(+nums[0] + 1))); ok(!r.correct && /same numbers/.test(r.feedback), `hint: a changed number: ${tag}`);
          // the worked solution tries every placement and ticks the right one
          const rows = q.steps.map(x => strip(L.stepHtml(x)));
          const ticks = rows.filter(x => x.startsWith('✓'));
          ok(ticks.length === 1 && ticks[0].replace(/^✓ /, '') === body + ' = ' + qt(P.target), `steps: the ticked line (${ticks}) is not the answer: ${tag}`);
          for (const x of rows.filter(x => x.startsWith('✗'))) {
            const m = x.match(/^✗ (.+) = (−?\d+(?:\/\d+)?)(?: no brackets)?$/);
            ok(m && qt(evalT(m[1])) === m[2] && !qe(evalT(m[1]), P.target), `steps: tried line "${x}" is wrong: ${tag}`);
          }
          ok(rows[rows.length - 1] === 'So ' + body + ' = ' + qt(P.target), `steps: last line (${rows[rows.length - 1]}): ${tag}`);
        }
      }
    }
  }
}
const pk = (l, k) => (stats[l].kinds[k] || 0) / stats[l].n;
ok(pk('gold', 'in') > 0.2 && pk('gold', 'in') < 0.55, `gold: insert brackets share ${pk('gold', 'in').toFixed(2)}`);
ok(stats.gold.frac / stats.gold.n > 0.15 && stats.gold.nested / stats.gold.n > 0.2, `gold: fraction bars ${stats.gold.frac}, nested ${stats.gold.nested} of ${stats.gold.n}`);
ok(stats.silver.pow / stats.silver.n > 0.25, `silver: powers in ${stats.silver.pow} of ${stats.silver.n}`);
ok(['Left to right', '× before ÷', '+ before −'].every(k => stats.bronze.slips[k] > 50), `bronze: all three slips shown (${JSON.stringify(stats.bronze.slips)})`);
ok(['Powers as ×', 'Brackets ignored'].every(k => stats.silver.slips[k] > 50), `silver: power and bracket slips shown (${JSON.stringify(stats.silver.slips)})`);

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
q = mk({ k: 'ev', s: '3+4*2' });
ok(q.text === '3 + 4 × 2' && q.answerText === '11', 'make: 3 + 4 × 2 = 11');
ok(/4 × 2 = 8/.test(lines(q)) && /3 \+ 8 = 11/.test(lines(q)) && /3 \+ 4 = 7, then 7 × 2 = 14/.test(lines(q)), 'steps: 3 + 4 × 2 (' + lines(q) + ')');
hint(q, '14', /left to right.*Start with 4 × 2/, 'left to right');
q = mk({ k: 'ev', s: '24/4*2' });
ok(q.text === '24 ÷ 4 × 2' && q.answerText === '12', 'make: 24 ÷ 4 × 2 = 12');
ok(/4 × 2 = 8, then 24 ÷ 8 = 3/.test(lines(q)), 'steps: the × before ÷ slip is worked out');
hint(q, '3', /× before ÷.*share a step/, '× before ÷');
q = mk({ k: 'ev', s: '10-3+2' });
ok(q.text === '10 − 3 + 2' && q.answerText === '9', 'make: 10 − 3 + 2 = 9');
hint(q, '5', /\+ before −.*share a step/, '+ before −');
q = mk({ k: 'ev', s: '2+3*(7-4)^2' });
ok(q.text === '2 + 3 × (7 − 4)²' && q.answerText === '29', 'make: 2 + 3 × (7 − 4)² = 29');
ok(/7 − 4 = 3 .*3² = 3 × 3 = 9 .*3 × 9 = 27 .*2 \+ 27 = 29/.test(lines(q)), 'steps: B, I, M, A (' + lines(q) + ')');
hint(q, '45', /left to right/, 'left to right');
hint(q, '20', /3² = 3 × 3, not 3 × 2/, 'power as × 2');
q = mk({ k: 'ev', s: '2*[3+(8-2)/3]' });
ok(q.text === '2 × [3 + (8 − 2) ÷ 3]' && q.answerText === '10', 'make: 2 × [3 + (8 − 2) ÷ 3] = 10');
ok(/8 − 2 = 6 innermost brackets first .*6 ÷ 3 = 2 .*3 \+ 2 = 5 .*2 × 5 = 10/.test(lines(q)), 'steps: nested (' + lines(q) + ')');
q = mk({ k: 'ev', s: '{12+6|5-2}' });
ok(q.text === '(12 + 6)/(5 − 2)' && q.answerText === '6', 'make: (12 + 6)/(5 − 2) = 6');
ok(/18 ÷ 3 = 6 fraction bar/.test(lines(q)), 'steps: fraction bar');
q = mk({ k: 'in', s: '3+4*2', p: 0 });
ok(q.text === 'Insert brackets to make this true: 3 + 4 × 2 = 14' && q.answerText === '(3 + 4) × 2 = 14', 'make: insert brackets (3 + 4) × 2 = 14');
ok(/✗ 3 \+ 4 × 2 = 11 no brackets/.test(lines(q)) && /✓ \(3 \+ 4\) × 2 = 14/.test(lines(q)) && /✗ 3 \+ \(4 × 2\) = 11/.test(lines(q)), 'steps: insert tries each place');
for (const a of ['(3+4)*2', '(3 + 4) × 2 = 14', '(3+4)x2', '[3+4]*2', '{3+4}*2', '((3+4))*2']) ok(q.check(a).correct, `checker-accept: "${a}"`);
hint(q, '3+4*2', /Without brackets it makes 11/, 'no brackets');
hint(q, '3+(4*2)', /make 11, not 14/, 'wrong place');
hint(q, '(3+4)*2=15', /must stay 14/, 'changed target');
hint(q, '(3+4*2', /Check your brackets/, 'unbalanced');
hint(q, '3*(4+2)', /same numbers and signs/, 'changed order');
for (let i = 0; i < 4000; i++) {
  const chars = '0123456789+-*/x×÷()[]{}= .^²a'; let s = ''; const len = 1 + Math.floor(rnd() * 14);
  for (let j = 0; j < len; j++) s += chars[Math.floor(rnd() * chars.length)];
  for (const qq of [q, mk({ k: 'ev', s: '2+3*(7-4)^2' }), mk({ k: 'ev', s: '{12+6|5-2}' })]) {
    let res; try { res = qq.check(s); } catch (e) { res = null; }
    ok(res && typeof res.correct === 'boolean' && typeof res.feedback === 'string' && res.feedback.length > 3, `fuzz: check("${s}") threw or said nothing`);
  }
}

// ── 4. small, private, offline ──
const src = fs.readFileSync(path.join(DIR, 'order-of-operations.js'), 'utf8'), bytes = Buffer.byteLength(src);
ok(bytes <= 16 * 1024, `size: order-of-operations.js is ${bytes} bytes (budget 16 KB)`);
for (const bad of ['localStorage', 'sessionStorage', 'document.cookie', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'indexedDB', 'http://', 'https://', 'eval(', 'new Function'])
  ok(!src.includes(bad), `privacy: the skill code uses ${bad}`);

console.log(`worksheets-order-of-operations: ${stats.bronze.n} bronze, ${stats.silver.n} silver, ${stats.gold.n} gold questions recomputed exactly, ` +
  `${stats.bronze.steps + stats.silver.steps + stats.gold.steps} worked lines read back; gold ${JSON.stringify(stats.gold.kinds)}; skill file ${bytes} bytes`);
if (fail) console.log('failures by kind:', JSON.stringify(fails));
console.log(pass + '/' + (pass + fail) + ' checks passed');
process.exit(fail ? 1 : 0);
