// Pythagoras generator: every answer recomputed, every level, every triangle and grid read back, the answer checker.
// Verified INDEPENDENTLY of the skill: the printed question (the hypotenuse, a shorter side, a rectangle's diagonal,
// the ladder, walk, screen and kite, the distance between two coordinates, "is it right-angled?") is read here and
// worked out here with BigInt integer square roots on the squares in hundredths, so "is it whole?" and the rounding
// to 1 decimal place are exact. The printed answer is compared with a value formatted here. Every triangle is read
// back from its SVG: the right-angle mark sits on the vertex where the two shorter sides meet at 90°, the hypotenuse
// joins their other ends, every side carries the label the question gives it (the unknown dashed), and a triangle
// not marked "not drawn to scale" is drawn to scale. Grids: A and B sit at their coordinates. The squares on the
// sides in the worked solution are drawn to the sides and carry their areas.
// Run: node tests/worksheets-pythagoras.test.js
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '../static/js/worksheets');
const L = require(path.join(DIR, 'engine.js'));
require(path.join(DIR, 'pythagoras.js'));
const SK = L.skills.pythagoras;

let pass = 0, fail = 0;
const fails = {};
function ok(cond, msg) {
  if (cond) { pass++; return true; }
  fail++; const k = msg.split(':')[0]; fails[k] = (fails[k] || 0) + 1;
  if (fails[k] <= 5) console.log('FAIL', msg);
  return false;
}
const strip = h => String(h).replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<\/span><span/g, '</span> <span').replace(/<\/?(b|i|span)( [^>]*)?>/g, '').replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/\s+/g, ' ').trim();

// lengths in tenths (BigInt): "2.5" -> 25n; squares in hundredths
const T = s => { const [w, f = ''] = String(s).replace('−', '-').split('.'); if (f.length > 1) throw new Error('more than 1 dp: ' + s); return BigInt(w + (f || '0')); };
const fmt = t => { const neg = t < 0n, a = neg ? -t : t, s = (a / 10n) + (a % 10n ? '.' + (a % 10n) : ''); return (neg ? '−' : '') + s; };
function isqrt(n) { if (n < 2n) return n; let x = BigInt(Math.floor(Math.sqrt(Number(n)))); while (x * x > n) x--; while ((x + 1n) * (x + 1n) <= n) x++; return x; }
// √(sq hundredths): exact tenths, or {r1: rounded to tenths, t4: "10.8166…", near: too close to a half}
function root(sq) {
  const e = isqrt(sq); if (e * e === sq) return { exact: e };
  const k = isqrt(sq * 10n ** 10n), t = k / 1000n;            // √ in units of 1e-6 (sq in 1e-2 → ×1e10 → 1e-6)
  const tenths = k / 100000n, rest = k % 100000n, rd = rest >= 50000n ? tenths + 1n : tenths;
  return { r1: rd, t4: (t / 1000n) + '.' + String(t % 1000n).padStart(3, '0').slice(0, 3), k, near: rest > 49800n && rest < 50200n };
}
const t4s = k => { const u = k / 100n; return (u / 10000n) + '.' + String(u % 10000n).padStart(4, '0') + '…'; };   // k: √ × 10^6

function readQ(t) {
  let m; const R = ' Give your answer to 1 decimal place.';
  const tail = t.endsWith(R), s = tail ? t.slice(0, -R.length) : t;
  if ((m = s.match(/^A right-angled triangle has shorter sides ([\d.]+) (\w+) and ([\d.]+) \2\. Find the length of the hypotenuse, x\.$/))) return { kind: 'hy', a: T(m[1]), b: T(m[3]), u: m[2], hyp: true, tail };
  if ((m = s.match(/^A right-angled triangle has hypotenuse ([\d.]+) (\w+) and one shorter side ([\d.]+) \2\. Find the length of the other shorter side, x\.$/))) return { kind: 'lg', c: T(m[1]), a: T(m[3]), u: m[2], hyp: false, tail };
  if ((m = s.match(/^A rectangle is ([\d.]+) (\w+) long and ([\d.]+) \2 wide\. Find the length of its diagonal, x\.$/))) { if (T(m[1]) < T(m[3])) throw new Error('longer than wide: ' + t); return { kind: 'rc', a: T(m[1]), b: T(m[3]), u: m[2], hyp: true, tail }; }
  if ((m = s.match(/^A ([\d.]+) (\w+) ladder leans against a vertical wall\. The foot of the ladder is ([\d.]+) \2 from the wall\. How high up the wall does the ladder reach\?$/))) return { kind: 'ladder', c: T(m[1]), a: T(m[3]), u: m[2], hyp: false, tail };
  if ((m = s.match(/^(\w+) walks ([\d.]+) (\w+) north and then ([\d.]+) \3 east\. How far is \1 from the starting point in a straight line\?$/))) return { kind: 'walk', a: T(m[4]), b: T(m[2]), u: m[3], hyp: true, tail };
  if ((m = s.match(/^A TV screen is ([\d.]+) (\w+) wide and ([\d.]+) \2 tall\. How long is its diagonal\?$/))) { if (T(m[1]) < T(m[3])) throw new Error('taller than wide: ' + t); return { kind: 'tv', a: T(m[1]), b: T(m[3]), u: m[2], hyp: true, tail }; }
  if ((m = s.match(/^A kite string is ([\d.]+) (\w+) long and pulled tight\. The kite is directly above a point ([\d.]+) \2 from where the string is held\. How high is the kite above that point\?$/))) return { kind: 'kite', c: T(m[1]), a: T(m[3]), u: m[2], hyp: false, tail };
  if ((m = s.match(/^Find the distance between the points A\((−?\d+), (−?\d+)\) and B\((−?\d+), (−?\d+)\)\.$/))) {
    const [x1, y1, x2, y2] = m.slice(1).map(v => BigInt(v.replace('−', '-'))), ab = v => (v < 0n ? -v : v);
    return { kind: 'co', x1, y1, x2, y2, a: ab(x2 - x1) * 10n, b: ab(y2 - y1) * 10n, u: '', hyp: true, tail };
  }
  if ((m = t.match(/^A triangle has sides ([\d.]+) (\w+), ([\d.]+) \2 and ([\d.]+) \2\. Is it a right-angled triangle\?$/))) return { kind: 'ra', s: [m[1], m[3], m[4]].map(T), u: m[2] };
  throw new Error('unknown question ' + t);
}

// read a triangle: sides {0,1,2: {p, q, cls}} and labels
function readTri(svg) {
  const sides = {}, labs = {};
  for (const l of svg.matchAll(/<line class="wpy-s(\d)( wpy-un)?" x1="([-\d.]+)" y1="([-\d.]+)" x2="([-\d.]+)" y2="([-\d.]+)"\/><text class="wpy-t(\d)( wpy-tu)?" x="[-\d.]+" y="[-\d.]+"(?: text-anchor="(?:start|end)")?>([^<]+)<\/text>/g))
    sides[l[1]] = { p: [+l[3], +l[4]], q: [+l[5], +l[6]], un: !!l[2], lab: l[9], tu: !!l[8], same: l[1] === l[7] };
  const ra = svg.match(/<path class="wpy-ra" d="M([-\d.]+),([-\d.]+)L([-\d.]+),([-\d.]+)L([-\d.]+),([-\d.]+)"\/>/);
  return { sides, ra: ra && ra.slice(1).map(Number), ns: /not drawn to scale/.test(svg), rect: /wpy-rc/.test(svg), ground: /wpy-gr/.test(svg) };
}
const len = s => Math.hypot(s.q[0] - s.p[0], s.q[1] - s.p[1]);
const same = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.3;

let seedR = 13579;
function rnd() { seedR = (seedR * 1103515245 + 12345) % 2147483648; return seedR / 2147483648; }

const SEEDS = 150, NQ = 30, stats = {};
for (const level of L.LEVELS) {
  const st = stats[level] = { n: 0, kinds: {}, tris: 0, ns: 0, grids: 0, sqs: 0, exact: 0, halves: 0 };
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
        ok(strip(q.html) === q.text, `html: the question html (${strip(q.html)}) differs from the text: ${tag}`);
        ok(strip(q.answerHtml) === q.answerText && q.equation === true, `html: the answer html: ${tag}`);
        const Hs = q.steps.map(x => L.stepHtml(x)), all = strip(Hs.join(' | ')), last = strip(Hs[Hs.length - 1]);
        if (P.kind === 'ra') {
          const sd = P.s.slice().sort((x, y) => (x < y ? -1 : 1)), A = sd[0] * sd[0] + sd[1] * sd[1], C = sd[2] * sd[2], yes = A === C;
          const want = `${yes ? 'Yes' : 'No'}: ${fmt(sd[0])}² + ${fmt(sd[1])}² ${yes ? '=' : '≠'} ${fmt(sd[2])}²`;
          ok(q.answerText === want, `value: printed ${q.answerText}, computed ${want}: ${tag}`);
          for (const a of yes ? ['yes', 'Yes', 'YES', 'y', 'yes it is', 'Yes, it is right-angled'] : ['no', 'No', 'n', 'no it is not', 'No, it isn’t', 'not right-angled'])
            ok(q.check(a).correct, `accept: "${a}": ${tag}`);
          const r = q.check(yes ? 'no' : 'yes'); ok(!r.correct && r.kind === 'wrong' && r.feedback.includes(String(Number(A) / 100)), `reject: the wrong verdict without the sum of squares: ${tag}`);
          ok(q.check('13').kind === 'parse', `parse: a number for yes/no: ${tag}`);
          ok(last.includes(`${Number(A) / 100} ${yes ? '=' : '≠'} ${Number(C) / 100}, so ${yes ? 'yes, it is' : 'no, it is not'} right-angled`), `steps: the verdict line ${last}: ${tag}`);
          st.yes = (st.yes || 0) + (yes ? 1 : 0);
          ok(level === 'gold', `levels: "is it right-angled?" outside gold: ${tag}`);
          continue;
        }
        // the answer, worked out here
        const sq = P.hyp ? P.a * P.a + P.b * P.b : P.c * P.c - P.a * P.a;     // hundredths
        ok(sq > 0n, `value: no triangle (the hypotenuse is not the longest side): ${tag}`);
        const R0 = root(sq), exact = R0.exact != null;
        ok(!R0.near, `edge: too close to a rounding boundary: ${tag}`);
        ok(P.tail === !exact, `rounding: "Give your answer to 1 decimal place" ${P.tail ? 'on a whole answer' : 'missing'}: ${tag}`);
        const want = (exact ? fmt(R0.exact) : fmt(R0.r1).includes('.') ? fmt(R0.r1) : fmt(R0.r1) + '.0') + (P.u ? ' ' + P.u : '');
        ok(q.answerText === want, `value: printed ${q.answerText}, computed ${want}: ${tag}`);
        if (exact) st.exact++;
        if ([P.a, P.b, P.c].some(v => v != null && v % 10n)) st.halves++;
        // ── the triangle or the grid, read back ──
        const svg = (q.html.match(/<svg class="wpy-fig[^"]*"[^>]*>([\s\S]*?)<\/svg>/) || [])[1];
        if (ok(svg, `figure: nothing drawn: ${tag}`)) {
          if (P.kind === 'co') {
            st.grids++;
            const pts = [...svg.matchAll(/<circle class="wpy-pt" cx="([-\d.]+)" cy="([-\d.]+)" r="3.6"\/><text class="wpy-pl"[^>]*>([AB])\((−?\d+), (−?\d+)\)<\/text>/g)];
            const xs = [...svg.matchAll(/<line class="wpy-g0?" x1="([-\d.]+)" y1="[-\d.]+" x2="\1"/g)].map(m => +m[1]);
            const cell = xs[1] - xs[0];
            ok(pts.length === 2 && pts[0][3] === 'A' && BigInt(pts[0][4].replace('−', '-')) === P.x1 && BigInt(pts[0][5].replace('−', '-')) === P.y1 && BigInt(pts[1][4].replace('−', '-')) === P.x2 && BigInt(pts[1][5].replace('−', '-')) === P.y2, `grid: the points are labelled wrong: ${tag}`);
            if (pts.length === 2) ok(Math.abs((pts[1][1] - pts[0][1]) / cell - Number(P.x2 - P.x1)) < 0.05 && Math.abs((pts[0][2] - pts[1][2]) / cell - Number(P.y2 - P.y1)) < 0.05, `grid: A and B are not where their coordinates say: ${tag}`);
            const y0 = svg.match(/<line class="wpy-g0" x1="([-\d.]+)" y1="([-\d.]+)" x2="([-\d.]+)" y2="\2"/), x0 = svg.match(/<line class="wpy-g0" x1="([-\d.]+)" y1="[-\d.]+" x2="\1"/);
            if (pts.length === 2 && x0 && y0) ok(Math.abs((pts[0][1] - x0[1]) / cell - Number(P.x1)) < 0.05 && Math.abs((y0[2] - pts[0][2]) / cell - Number(P.y1)) < 0.05, `grid: A is not at its coordinates from the axes: ${tag}`);
          } else {
            st.tris++;
            const tr = readTri(svg), S0 = tr.sides[0], S1 = tr.sides[1], S2 = tr.sides[2];
            if (ok(S0 && S1 && S2 && S0.same && S1.same && S2.same, `triangle: three sides with their labels: ${tag}`)) {
              // the right angle: s0 and s1 start at the same vertex, at 90°, and the mark is there; s2 joins their ends
              const v0 = [S0.q[0] - S0.p[0], S0.q[1] - S0.p[1]], v1 = [S1.q[0] - S1.p[0], S1.q[1] - S1.p[1]], cos = (v0[0] * v1[0] + v0[1] * v1[1]) / len(S0) / len(S1);
              ok(same(S0.p, S1.p) && Math.abs(cos) < 0.01, `triangle: the shorter sides do not meet at a right angle (cos ${cos.toFixed(3)}): ${tag}`);
              ok(same(S2.p, S0.q) && same(S2.q, S1.q), `triangle: the hypotenuse does not join the ends: ${tag}`);
              if (ok(tr.ra, `triangle: no right-angle mark: ${tag}`)) {
                const [x1, y1, x2, y2, x3, y3] = tr.ra, d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
                ok(Math.abs(d([x1, y1], S0.p) - 9) < 0.3 && Math.abs(d([x3, y3], S0.p) - 9) < 0.3 && Math.abs(d([x2, y2], S0.p) - 9 * Math.SQRT2) < 0.4, `triangle: the right-angle mark is not at the right angle: ${tag}`);
              }
              // labels: the lengths the question gives, the unknown dashed and labelled with a letter
              const u = P.u ? ' ' + P.u : '', unk = P.hyp ? 2 : 1;
              ok([0, 1, 2].every(i => (tr.sides[i].un && tr.sides[i].tu) === (i === unk)), `triangle: the unknown side is not side ${unk}: ${tag}`);
              const L0 = fmt(P.a) + u, L1 = P.hyp ? fmt(P.b) + u : null, L2 = P.hyp ? null : fmt(P.c) + u;
              const okLab = S0.lab === L0 && (P.hyp ? S1.lab === L1 && /^[xd]$/.test(S2.lab) : /^[xh]$/.test(S1.lab) && S2.lab.endsWith(L2));
              ok(okLab, `triangle: labels ${S0.lab} / ${S1.lab} / ${S2.lab}: ${tag}`);
              // to scale unless it says so
              const la = Number(P.a), lb = P.hyp ? Number(P.b) : Math.sqrt(Number(sq)), ratio = len(S1) / len(S0);
              if (tr.ns) { st.ns++; ok(Math.max(la / lb, lb / la) > 4, `triangle: "not drawn to scale" on a triangle that fits: ${tag}`); }
              else ok(Math.abs(ratio / (lb / la) - 1) < 0.03, `triangle: not to scale (drawn ${ratio.toFixed(3)}, true ${(lb / la).toFixed(3)}) and not marked: ${tag}`);
              if (P.kind === 'rc' || P.kind === 'tv') ok(tr.rect, `triangle: the rectangle is not drawn: ${tag}`);
              if (P.kind === 'ladder' || P.kind === 'kite') ok(tr.ground && /^(ladder|string) /.test(S2.lab), `triangle: the ${P.kind} picture: ${tag}`);
              const xs = [S0.p, S0.q, S1.q].map(p => p[0]), ys = [S0.p, S0.q, S1.q].map(p => p[1]);
              ok(Math.min(...xs) >= 0 && Math.max(...xs) <= 200 && Math.min(...ys) >= 0 && Math.max(...ys) <= 150, `triangle: outside its box: ${tag}`);
            }
          }
        }
        // ── accepted forms ──
        const plain = q.answerText.replace(' ' + P.u, ''), forms = [q.answerText, plain, ' ' + plain + ' ', 'x = ' + plain, plain + (P.u || '')];
        if (!exact) { const k = R0.k / 10000n, r2 = (R0.k % 10000n) >= 5000n ? k + 1n : k; forms.push((r2 / 100n) + '.' + String(r2 % 100n).padStart(2, '0')); }
        else if (!plain.includes('.')) forms.push(plain + '.0');
        for (const a of forms) { const r = q.check(a); ok(r.correct, `accept: "${a}" rejected (${strip(r.feedback || '')}): ${tag}`); }
        // ── wrong answers ──
        const V = exact ? Number(R0.exact) / 10 : Number(R0.r1) / 10;
        for (const w of [V + (exact ? 1 : 0.1), V - (exact ? 1 : 0.1), V * 2]) { const s = exact ? String(+w.toFixed(1)) : w.toFixed(1), r = q.check(s); ok(!r.correct && r.feedback.length > 15, `reject: "${s}" accepted or no hint: ${tag}`); }
        ok(q.check('√' + fmt(sq)).kind === 'parse', `parse: a square root: ${tag}`);
        const H = (wv, re, what) => { const s = wv.toFixed(1); if (Math.abs(+s - V) < 1e-9 || (!exact && Math.round(wv * 10) === Math.round(V * 10))) return; const r = q.check(exact && Number.isInteger(wv) ? String(wv) : s); ok(!r.correct && re.test(r.feedback), `hint: ${what} (${s}) not named (${r.feedback}): ${tag}`); };
        const a = Number(P.a) / 10, b = P.hyp ? Number(P.b) / 10 : 0, c = P.hyp ? 0 : Number(P.c) / 10;
        if (P.hyp) {
          // (on a grid, a slip that gives the same number as an earlier one gets the earlier one's hint)
          const coSum = P.kind === 'co' ? Math.sqrt(Number(P.x1 + P.x2) ** 2 + Number(P.y1 + P.y2) ** 2) : -1, clash = v => Math.abs(v - coSum) < 0.05 || Math.abs(v - (a + b)) < 0.05;
          if (P.kind === 'co') H(a + b, /added across and up/, 'across + up'); else H(a + b, /added the sides/, 'a + b');
          if (!(P.kind === 'co' && clash(Number(sq) / 100))) H(Number(sq) / 100, /Take the square root/, 'x² for x');
          if (a !== b && !(P.kind === 'co' && clash(Math.sqrt(Math.abs(a * a - b * b))))) H(Math.sqrt(Math.abs(a * a - b * b)), /add the squares/, 'subtracted the squares');
        } else {
          H(Number(sq) / 100, /Take the square root/, 'x² for x');
          H(Math.sqrt(c * c + a * a), P.kind === 'lg' ? /subtract the squares/ : /hypotenuse/, 'added the squares');
        }
        // ── the worked solution, read back ──
        const fa = fmt(P.a);
        if (P.hyp) ok(new RegExp(`[xdAB]+² = ${fa}² \\+ ${fmt(P.b)}² = `).test(all) || P.kind === 'co' && all.includes(`² = ${fa}² + ${fmt(P.b)}² = `), `steps: the square line: ${tag}`);
        else ok(all.includes(`² = ${fmt(P.c)}² − ${fa}² = `), `steps: the subtract line: ${tag}`);
        ok(all.includes(`= √${(Number(sq) / 100).toString()} = ${exact ? fmt(R0.exact) : t4s(R0.k)}`), `steps: the square-root line (√${Number(sq) / 100}): ${tag}`);
        if (!exact) ok(all.includes(`${t4s(R0.k)} ≈ ${fmt(R0.r1).includes('.') ? fmt(R0.r1) : fmt(R0.r1) + '.0'} (1 decimal place)`), `steps: the rounding line: ${tag}`);
        ok(last.endsWith('= ' + q.answerText), `steps: the last line (${last}) does not end with the answer: ${tag}`);
        const sqs = Hs.join('').match(/<svg class="wpy-sqs"[^>]*>([\s\S]*?)<\/svg>/);
        if (ok(sqs, `squares: no squares on the sides: ${tag}`)) {
          st.sqs++;
          const rs = [...sqs[1].matchAll(/<rect class="wpy-q(\d)" x="[-\d.]+" y="[-\d.]+" width="([\d.]+)" height="\2"\/><text class="wpy-qa"[^>]*>([\d.]+)<\/text>/g)].map(m => ({ i: +m[1], w: +m[2], area: m[3] }));
          const side = i => [Number(P.a) / 10, P.hyp ? Number(P.b) / 10 : Math.sqrt(Number(sq)) / 10, P.hyp ? Math.sqrt(Number(sq)) / 10 : Number(P.c) / 10][i];
          ok(rs.length === 3 && rs.every(r => Math.abs(Number(r.area) - side(r.i) ** 2) < 1e-6 * Math.max(1, side(r.i) ** 2)), `squares: the areas ${rs.map(r => r.area)}: ${tag}`);
          const big = rs.find(r => r.i === 2);
          ok(rs.every(r => r.w === 10 || Math.abs(r.w / big.w - side(r.i) / side(2)) < 0.01), `squares: not drawn to their sides: ${tag}`);
          ok(rs.map(r => r.i).join() === (P.hyp ? '0,1,2' : '2,0,1'), `squares: the order ${rs.map(r => r.i)} (a² + b² = c² or c² − a² = b²): ${tag}`);
        }
        // ── level rules ──
        if (level === 'bronze') ok(P.kind === 'hy' && P.a % 10n === 0n && P.b % 10n === 0n, `bronze: only the hypotenuse, whole-number sides: ${tag}`);
        else if (level === 'silver') ok(['hy', 'lg', 'rc'].includes(P.kind), `silver: kind ${P.kind}: ${tag}`);
        else ok(['ladder', 'walk', 'tv', 'kite', 'co', 'lg'].includes(P.kind), `gold: kind ${P.kind}: ${tag}`);
      }
    }
  }
}
const share = (l, k) => (stats[l].kinds[k] || 0) / stats[l].n;
ok(stats.bronze.exact / stats.bronze.n > 0.35 && stats.bronze.exact / stats.bronze.n < 0.75, `bronze: whole-number answers ${stats.bronze.exact} of ${stats.bronze.n}`);
ok(share('silver', 'lg') > 0.35 && share('silver', 'hy') > 0.2 && share('silver', 'rc') > 0.08 && stats.silver.halves > 300, `silver: mix (${JSON.stringify(stats.silver.kinds)}, ${stats.silver.halves} with halves)`);
ok(['ladder', 'walk', 'tv', 'kite'].every(k => share('gold', k) > 0.05) && share('gold', 'co') > 0.2 && share('gold', 'ra') > 0.12 && stats.gold.yes > 0.3 * stats.gold.kinds.ra && stats.gold.yes < 0.7 * stats.gold.kinds.ra,
  `gold: mix (${JSON.stringify(stats.gold.kinds)}, ${stats.gold.yes} right-angled)`);
ok(stats.bronze.ns + stats.silver.ns > 50, `scale: ${stats.bronze.ns + stats.silver.ns} triangles marked "not drawn to scale"`);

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
const mk = z => SK.make(Object.assign({ rot: 0, fl: 0 }, z), 'gold');
let q, r;
const hint = (qq, a, re, msg) => { r = qq.check(a); ok(!r.correct && re.test(strip(r.feedback)), `hint: ${qq.text} "${a}" ${msg} (got: ${strip(r.feedback || '')})`); };
const acc = (qq, list) => list.forEach(a => ok(qq.check(a).correct, `checker-accept: ${qq.text} accepts "${a}"`));
q = mk({ k: 'hy', a: 5, b: 12, u: 'cm' }); ok(q.answerText === '13 cm', 'make: 5, 12 → 13'); acc(q, ['13', '13 cm', '13cm', 'x = 13', '13.0']);
q = mk({ k: 'hy', a: 6, b: 9, u: 'cm' }); ok(q.answerText === '10.8 cm', 'make: 6, 9 → 10.8');
hint(q, '15', /added the sides/, 'a + b'); hint(q, '117', /square root/, 'x²'); hint(q, '6.7', /add the squares/, 'subtracted'); hint(q, '30', /5 × 5/, 'doubled'); acc(q, ['10.8', '10.82', '10.8 cm']);
hint(q, '11', /1 decimal place/, 'whole number'); hint(q, '10.9', /Round to 1 decimal place/, 'rounding');
q = mk({ k: 'lg', leg: 1, a: 5, c: 13, u: 'cm' }); ok(q.answerText === '12 cm', 'make: 13, 5 → 12');
q = mk({ k: 'lg', leg: 1, a: 7, c: 10, u: 'cm' }); ok(q.answerText === '7.1 cm', 'make: 10, 7 → 7.1'); hint(q, '12.2', /subtract the squares/, 'added'); hint(q, '51', /square root/, 'x²'); hint(q, '3', /Square the sides first/, 'c − a');
q = mk({ k: 'hy', a: 8, b: 5, u: 'cm', rc: 'r' }); ok(q.text.startsWith('A rectangle is 8 cm long and 5 cm wide.') && q.answerText === '9.4 cm', 'make: rectangle 8 by 5 → 9.4');
q = mk({ k: 'wp', f: 0, leg: 1, a: 1.5, c: 5, u: 'm', w: 0 }); ok(q.answerText === '4.8 m', 'make: ladder 5, 1.5 → 4.8'); hint(q, '5.2', /ladder is the hypotenuse/, 'added');
q = mk({ k: 'wp', f: 1, a: 15, b: 8, u: 'km', w: 6 }); ok(q.text.startsWith('Noor walks 8 km north and then 15 km east.') && q.answerText === '17 km', 'make: walk 8 N, 15 E → 17');
q = mk({ k: 'co', x1: 2, y1: -1, x2: 7, y2: 11 }); ok(q.text === 'Find the distance between the points A(2, −1) and B(7, 11).' && q.answerText === '13', 'make: A(2, −1) B(7, 11) → 13'); hint(q, '17', /added across and up/, 'dx + dy');
q = mk({ k: 'co', x1: -3, y1: 4, x2: 3, y2: -2 }); ok(q.answerText === '8.5', 'make: A(−3, 4) B(3, −2) → 8.5');
q = mk({ k: 'ra', s: [9, 12, 15], u: 'cm' }); ok(q.answerText === 'Yes: 9² + 12² = 15²', 'make: 9, 12, 15 is right-angled'); acc(q, ['yes', 'Yes it is']);
q = mk({ k: 'ra', s: [8, 14, 17], u: 'cm' }); ok(q.answerText === 'No: 8² + 14² ≠ 17²', 'make: 8, 14, 17 is not'); hint(q, 'yes', /260/, 'wrong verdict');
const fq = [mk({ k: 'hy', a: 6, b: 9, u: 'cm' }), mk({ k: 'ra', s: [9, 12, 15], u: 'cm' }), mk({ k: 'co', x1: -3, y1: 4, x2: 3, y2: -2 })];
for (let i = 0; i < 4000; i++) {
  const chars = '0123456789-−+,.√ cmxyesno=()²/'; let s = ''; const l = 1 + Math.floor(rnd() * 14);
  for (let j = 0; j < l; j++) s += chars[Math.floor(rnd() * chars.length)];
  for (const qq of fq) {
    let res; try { res = qq.check(s); } catch (e) { res = null; }
    ok(res && typeof res.correct === 'boolean' && typeof res.feedback === 'string' && res.feedback.length > 3, `fuzz: check("${s}") threw or said nothing`);
  }
}

// ── 4. small, private, offline ──
const src = fs.readFileSync(path.join(DIR, 'pythagoras.js'), 'utf8'), bytes = Buffer.byteLength(src);
ok(bytes <= 16 * 1024, `size: pythagoras.js is ${bytes} bytes (budget 16 KB)`);
for (const bad of ['localStorage', 'sessionStorage', 'document.cookie', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'indexedDB', 'http://', 'https://', 'eval(', 'new Function'])
  ok(!src.includes(bad), `privacy: the skill code uses ${bad}`);

const tot = k => stats.bronze[k] + stats.silver[k] + stats.gold[k];
console.log(`worksheets-pythagoras: ${stats.bronze.n} bronze, ${stats.silver.n} silver, ${stats.gold.n} gold questions recomputed exactly (BigInt square roots), ` +
  `${tot('tris')} triangles (${tot('ns')} not to scale), ${tot('grids')} grids and ${tot('sqs')} square pictures read back; gold ${JSON.stringify(stats.gold.kinds)}; skill file ${bytes} bytes`);
if (fail) console.log('failures by kind:', JSON.stringify(fails));
console.log(pass + '/' + (pass + fail) + ' checks passed');
process.exit(fail ? 1 : 0);
