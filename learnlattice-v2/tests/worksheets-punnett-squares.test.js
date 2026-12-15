// Genetics and Punnett squares generator: every answer recomputed, every level, the squares, the pedigrees, the
// worked steps, the answer checker. Verified INDEPENDENTLY of the skill: the printed question ("In pea plants, the
// allele for round seeds (R) is dominant to … A pea plant with genotype Rr is crossed with …") is read here, the
// parents' genotypes are worked out from the words, the four boxes of the Punnett square are built here, and the
// answer (a genotype, a set of genotypes, a probability, a ratio, an expected number, a blood group) is worked out and
// printed with this file's own formatter, then compared with the generator's answer. The Punnett squares drawn on the
// sheet and in the worked steps are read back (gametes on the edges, every box = top allele + side allele), and so are
// the pedigree charts (each symbol's sex, shading and number match the family described for screen readers).
// Run: node tests/worksheets-punnett-squares.test.js
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '../static/js/worksheets');
const L = require(path.join(DIR, 'engine.js'));
require(path.join(DIR, 'punnett-squares.js'));
const SK = L.skills['punnett-squares'];

let pass = 0, fail = 0;
const fails = {};
function ok(cond, msg) {
  if (cond) { pass++; return true; }
  fail++; const k = msg.split(':')[0]; fails[k] = (fails[k] || 0) + 1;
  if (fails[k] <= 5) console.log('FAIL', msg);
  return false;
}
const strip = h => String(h).replace(/<sup>(.*?)<\/sup>/g, '^$1').replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&#160;/g, ' ').replace(/\s+/g, ' ').trim();
const tight = h => String(h).replace(/<sup>(.*?)<\/sup>/g, '^$1').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
let seedR = 13579;
function rnd() { seedR = (seedR * 1103515245 + 12345) % 2147483648; return seedR / 2147483648; }
const gcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };

// ── alleles and genotypes, as printed: R r, X^R X^r Y, X Y, I^A I^B i, C^R C^W ──
const tok = g => g.match(/[XIC]\^[A-Za-z]|[A-Za-z]/g) || [];
function rank(a) {
  if (/^X\^/.test(a)) return a[2] === a[2].toUpperCase() ? 0 : 1;
  if (a === 'X') return 0;
  if (a === 'I^A') return 0; if (a === 'I^B') return 1; if (a === 'i') return 2;
  if (a === 'C^R') return 0; if (a === 'C^W') return 1;
  return a === a.toUpperCase() ? 0 : 1;
}
// Y is the Y chromosome next to an X (rank 2: X first), but the dominant pea allele Y (yellow) elsewhere
const canon = al => { const sx = al.some(a => a[0] === 'X'), rk = a => a === 'Y' && sx ? 2 : rank(a); return al.slice().sort((a, b) => rk(a) - rk(b)).join(''); };
const sq = (g1, g2) => { const a = tok(g1), b = tok(g2); return [canon([a[0], b[0]]), canon([a[1], b[0]]), canon([a[0], b[1]]), canon([a[1], b[1]])]; };
const fracS = (n, d) => { const g = gcd(n, d); return d / g === 1 ? String(n / g) : n / g + '/' + d / g; };
const pctS = (n, d) => n * 100 / d + '%';

// read every Punnett square in some html: top gametes, side gametes, the four boxes
function readSq(h) {
  const out = [];
  for (const m of h.matchAll(/<span class="wpq-sq"[^>]*>(.*?)<\/span>(?=<\/span>|<svg|$)/g)) out.push(m[1]);
  return [...h.matchAll(/<span class="wpq-sq" role="img" aria-label="[^"]*">((?:(?!<span class="wpq-sq").)*)/g)].map(m => {
    const s = m[1];
    const top = [...s.matchAll(/<span class="wpq-h1">(.*?)<\/span><\/span>/g)].map(x => tight(x[1]));
    const side = [...s.matchAll(/<span class="wpq-h2">(.*?)<\/span><\/span>/g)].map(x => tight(x[1]));
    const box = [...s.matchAll(/<span class="wpq-c( [^"]*)?">((?:<span class="wpq-g">(?:<span class="wpq-a[^"]*">.*?<\/span>)+<\/span>)|\?|)<\/span>/g)].map(x => ({ cls: x[1] || '', t: tight(x[2]) }));
    return { top, side, box };
  });
}

// ── read a question: returns {at, want (printed answer), kind} ──
const ART = '(?:A|An|a|an)';
function intro(t) {
  const m = t.match(/^In (.+?), the allele for (.+?) \(([A-Z])\) is dominant to the allele for (.+?) \(([a-z])\)\. /);
  if (!m) return null;
  if (m[5] !== m[3].toLowerCase()) throw new Error('letters ' + m[3] + m[5]);
  return { orgs: m[1], d: m[2], L: m[3], l: m[5], rest: t.slice(m[0].length) };
}
const first = s => s.split(' ')[0];
function phenOf(I, phrase) { // "be round", "have long hair", "be albino" -> 0 dominant, 1 recessive
  let m = phrase.match(/^have (.+)$/);
  if (m) { if (m[1] === I.d) return 0; if (m[1] === I.r) return 1; throw new Error('phrase ' + phrase); }
  m = phrase.match(/^be (.+)$/);
  if (m) { if (first(I.d) === m[1]) return 0; if (first(I.r) === m[1]) return 1; }
  throw new Error('phrase ' + phrase);
}
function parentWords(I, s) {
  let m;
  if ((m = s.match(new RegExp(`^${ART} (.+?) with genotype (\\S+)$`)))) return m[2];
  if ((m = s.match(new RegExp(`^${ART} (.+?) that is homozygous for (.+)$`))) && m[2] === I.d) return I.L + I.L;
  if ((m = s.match(/^a heterozygous (.+?) with (.+)$/)) && m[2] === I.d) return I.L + I.l;
  if ((m = s.match(new RegExp(`^${ART} (.+?) with (.+)$`))) && m[2] === I.r) return I.l + I.l;
  throw new Error('parent ' + s);
}
const isDom = (I, g) => g.includes(I.L);
function readQ(q) {
  const t = q.text;
  let m, I = intro(t);
  if (I) {
    let r = I.rest;
    // the recessive phenotype is named in the intro
    I.r = t.match(/is dominant to the allele for (.+?) \([a-z]\)/)[1];
    if ((m = r.match(new RegExp(`^${ART} (.+?) has the genotype (\\S+)\\. Is it homozygous or heterozygous\\?$`)))) {
      const a = tok(m[2]); return { kind: 'zyg', at: 'w', want: a[0] === a[1] ? 'homozygous' : 'heterozygous' };
    }
    if ((m = r.match(/^What is the phenotype of an? (.+?) with the genotype (\S+)\?$/))) return { kind: 'phen', at: 'w', want: isDom(I, m[2]) ? I.d : I.r };
    if ((m = r.match(/^Write the genotype of an? (.+?) that is (homozygous dominant|heterozygous|homozygous recessive)\.$/)))
      return { kind: 'wgeno', at: 'g', want: { 'homozygous dominant': I.L + I.L, heterozygous: I.L + I.l, 'homozygous recessive': I.l + I.l }[m[2]] };
    if ((m = r.match(/^An? (.+?) has (.+?)\. What is its genotype\?$/)) && m[2] === I.r) return { kind: 'recg', at: 'g', want: I.l + I.l };
    if ((m = r.match(/^An? (.+?) has (.+?)\. Write both of its possible genotypes\.$/)) && m[2] === I.d) return { kind: 'two', at: 'gs', want: I.L + I.L + ', ' + I.L + I.l };
    if ((m = r.match(/^(An? .+? with genotype (\S+)) is crossed with (an? .+? with genotype (\S+))\. Complete the Punnett square\. (What genotype goes in the box marked \?|Which genotypes can the offspring have\?)$/))) {
      const b = sq(m[2], m[4]), S = readSq(q.html)[0];
      ok(S && S.top.join() === tok(m[2]).join() && S.side.join() === tok(m[4]).join(), `square: the gametes on the question's square are not ${m[2]} and ${m[4]}: ${t}`);
      ok(S && S.box.every(x => x.t === '' || x.t === '?'), `square: the question's square is not blank: ${t}`);
      if (m[5][0] === 'W' && m[5][1] === 'h' && m[5].startsWith('What')) {
        const i = S ? S.box.findIndex(x => x.t === '?') : -1;
        ok(i >= 0 && S.box.filter(x => x.t === '?').length === 1, `square: one box is marked ?: ${t}`);
        return { kind: 'cell', at: 'g', want: b[i] };
      }
      return { kind: 'list', at: 'gs', want: [...new Set(b)].sort((x, y) => rank(tok(x)[0]) - rank(tok(y)[0]) || rank(tok(x)[1]) - rank(tok(y)[1])).join(', ') };
    }
    if ((m = r.match(/^(Two .+? with (.+?) are crossed|An? .+? with (.+?) is crossed with an? .+? with (.+?))\. They produce (\d+) (.+?) and (\d+) (.+?)\. What are the most likely genotypes of the two parents\?$/))) {
      const D = +m[5], R = +m[7], f = R / (D + R);
      if (m[2]) { ok(m[2] === I.d && f > 0.2 && f < 0.3, `counts: ${D} : ${R} is not near 3 : 1: ${t}`); return { kind: 'par', at: 'pair', want: `${I.L}${I.l} and ${I.L}${I.l}` }; }
      ok(m[3] === I.d && m[4] === I.r && f > 0.42 && f < 0.58, `counts: ${D} : ${R} is not near 1 : 1: ${t}`);
      return { kind: 'par', at: 'pair', want: `${I.L}${I.l} and ${I.l}${I.l}` };
    }
    if ((m = r.match(/^(.+?) is crossed with (.+?)\. (.*)$/)) && !/^(In a test cross|To find)/.test(r) && !/unknown genotype/.test(r)) {
      const g1 = parentWords(I, m[1].replace(/^A/, 'a').replace(/^An/, 'an')), g2 = parentWords(I, m[2]), b = sq(g1, g2), rest = m[3];
      let mm;
      if ((mm = rest.match(/^What is the probability that one of the (.+?) (?:will (.+)|has the genotype (\S+))\? Give your answer as a (fraction|percentage)\.$/))) {
        const n = mm[3] ? b.filter(x => x === mm[3]).length : b.filter(x => isDom(I, x) === (phenOf(I, mm[2]) === 0)).length;
        return { kind: 'prob', at: 'p', want: mm[4] === 'fraction' ? fracS(n, 4) : pctS(n, 4), n, d: 4 };
      }
      if ((mm = rest.match(/^What is the expected ratio of the genotypes (.+)\?$/))) {
        const gs = mm[1].split(' : '), c = gs.map(g => b.filter(x => x === g).length), h = c.reduce(gcd);
        ok(gs.length === new Set(b).size && c.every(x => x > 0), `ratio: the genotypes named are not all the genotypes of the cross: ${t}`);
        return { kind: 'ratio', at: 'r', want: c.map(x => x / h).join(' : ') };
      }
      if ((mm = rest.match(/^What is the expected ratio of (.+?) to (.+?)\?$/))) {
        ok(mm[1].includes(first(I.d)) && mm[2].includes(first(I.r)), `ratio: dominant first: ${t}`);
        const c = [b.filter(x => isDom(I, x)).length, b.filter(x => !isDom(I, x)).length], h = c.reduce(gcd);
        ok(c[0] && c[1], `ratio: both phenotypes appear: ${t}`);
        return { kind: 'ratio', at: 'r', want: c.map(x => x / h).join(' : ') };
      }
      if ((mm = rest.match(/^The cross produces (\d+) (.+?)\. How many of the \2 would you expect to (.+)\?$/))) {
        const N = +mm[1], g = mm[3].match(/^have the genotype (\S+)$/), n = g ? b.filter(x => x === g[1]).length : b.filter(x => isDom(I, x) === (phenOf(I, mm[3]) === 0)).length;
        ok(N * n % 4 === 0, `value: expected number is whole: ${t}`);
        return { kind: 'num', at: 'n', want: String(N * n / 4), N };
      }
      throw new Error('cross question ' + rest);
    }
    if ((m = r.match(/^An? (.+?) with (.+?) has an unknown genotype\. In a test cross, it is crossed with an? .+? with (.+?)\. They produce (\d+) (.+?) and (?:(\d+) (.+?)|no (.+?))\. What is the genotype of the parent with (.+?)\?$/))) {
      ok(m[2] === I.d && m[3] === I.r && m[9] === I.d, `test: phenotypes: ${t}`);
      const D = +m[4], R = m[6] ? +m[6] : 0;
      if (R) ok(R / (D + R) > 0.4 && R / (D + R) < 0.6, `counts: test cross ${D} : ${R} is not near 1 : 1: ${t}`); else ok(D >= 16, `counts: too few offspring to rule out a recessive allele: ${t}`);
      return { kind: 'test', at: 'g', want: R ? I.L + I.l : I.L + I.L };
    }
    if ((m = r.match(/^To find out whether an? .+? with (.+?) is (\S+) or (\S+), a test cross is done\. What genotype must the other parent have\?$/)))
      return { kind: 'test', at: 'g', want: I.l + I.l };
    if ((m = r.match(/^In a test cross, an? .+? with (.+?) is crossed with an? .+? with (.+?)\. If the parent with \1 is heterozygous, what is the probability that one of the (.+?) will (.+?)\? Give your answer as a (fraction|percentage)\.$/))) {
      const b = sq(I.L + I.l, I.l + I.l), n = b.filter(x => isDom(I, x) === (phenOf(I, m[4]) === 0)).length;
      return { kind: 'test', at: 'p', want: m[5] === 'fraction' ? fracS(n, 4) : pctS(n, 4) };
    }
    if ((m = r.match(/^The pedigree shows a family of (.+?)\. Shaded symbols have (.+?)\. \(Pedigree: (.+?)\) (.*)$/))) return ped(q, I, m);
    throw new Error('unknown question ' + t);
  }
  if ((m = t.match(/^The pedigree shows a family of (.+?)\. Shaded symbols have (.+?)\. \(Pedigree: (.+?)\) (.*)$/))) return ped(q, null, m);
  // sex determination
  if ((m = t.match(/^A mother has the sex chromosomes XX and a father has XY\. Use a Punnett square: what is the probability that their baby is a (girl|boy)\? Give your answer as a (fraction|percentage)\.$/))) {
    const b = sq('XX', 'XY'), n = b.filter(x => (x === 'XX') === (m[1] === 'girl')).length;
    return { kind: 'sex', at: 'p', want: m[2] === 'fraction' ? fracS(n, 4) : pctS(n, 4) };
  }
  if ((m = t.match(/^A couple already have (two|three|four) (sons|daughters)\. What is the probability that their next baby is a (girl|boy)\? Give your answer as a (fraction|percentage)\.$/)))
    return { kind: 'sex', at: 'p', want: m[4] === 'fraction' ? '1/2' : '50%' };
  if ((m = t.match(/^What percentage of (a woman's egg cells|a man's sperm cells) carry an? (X|Y) chromosome\?$/))) {
    ok(!(m[1].includes('egg') && m[2] === 'Y'), `sex: eggs with Y: ${t}`);
    return { kind: 'sex', at: 'p', want: m[1].includes('egg') ? '100%' : '50%' };
  }
  if (t === 'Which gamete decides whether a baby is a boy or a girl: the egg cell or the sperm cell?') return { kind: 'sex', at: 'w', want: 'the sperm cell' };
  // sex-linked
  if ((m = t.match(/^(?:In fruit flies, the allele for red eyes \(X\^R\) is dominant to the allele for white eyes \(X\^r\)\. The gene is on the X chromosome\.|The allele for red-green colour vision deficiency \(X\^b\) is recessive to the allele for typical colour vision \(X\^B\), and the gene is on the X chromosome\.) (.*)$/))) {
    const fly = /fruit flies/.test(t), D = fly ? 'X^R' : 'X^B', R = fly ? 'X^r' : 'X^b', r = m[1];
    let mm;
    if ((mm = r.match(/^What is the genotype of (.+)\?$/))) {
      const w = mm[1], want = /^a (male|man)/.test(w) ? (/white eyes|deficiency/.test(w) ? R + 'Y' : D + 'Y') : /carrier|carries/.test(w) ? D + R : R + R;
      return { kind: 'slg', at: 'g', want };
    }
    if ((mm = r.match(/^(?:A female with genotype (\S+) is crossed with a male with genotype (\S+)|A woman with genotype (\S+) and a man with genotype (\S+) have a child)\. What is the probability that (.+?)\? Give your answer as a (fraction|percentage)\.$/))) {
      const f = mm[1] || mm[3], ml = mm[2] || mm[4], b = sq(f, ml), q2 = mm[5];
      ok(tok(f).every(a => a.startsWith('X')) && tok(ml)[1] === 'Y', `sl: parents' sex chromosomes: ${t}`);
      const males = b.filter(x => x.endsWith('Y')), fem = b.filter(x => !x.endsWith('Y'));
      let n, d;
      if (/^(a male offspring has|a son has)/.test(q2)) { d = males.length; n = males.filter(x => x.startsWith(R)).length; }
      else if (/^(a female offspring has|a daughter has)/.test(q2)) { d = fem.length; n = fem.filter(x => x === R + R).length; }
      else if (/carrier/.test(q2)) { d = fem.length; n = fem.filter(x => x === D + R).length; }
      else if (/^(an offspring is a male with|their child is a son with)/.test(q2)) { d = 4; n = males.filter(x => x.startsWith(R)).length; }
      else throw new Error('sl question ' + q2);
      ok(n > 0 && n < d, `value: a probability of 0 or 1 is asked: ${t}`);
      return { kind: 'sl', at: 'p', want: mm[6] === 'fraction' ? fracS(n, d) : pctS(n, d) };
    }
    throw new Error('sl ' + r);
  }
  // codominance: cattle
  if ((m = t.match(/^In shorthorn cattle, the alleles for red coat \(C\^R\) and white coat \(C\^W\) are codominant: cattle with C\^RC\^W have a roan coat, a mix of red and white hairs\. (.*)$/))) {
    const r = m[1], P = g => g === 'C^RC^R' ? 'red' : g === 'C^WC^W' ? 'white' : 'roan', G = { red: 'C^RC^R', roan: 'C^RC^W', white: 'C^WC^W' };
    let mm;
    if ((mm = r.match(/^What is the phenotype of a calf with genotype (\S+)\?$/))) return { kind: 'cod', at: 'w', want: P(mm[1]) };
    if ((mm = r.match(/^A (red|roan|white) cow is bred with a (red|roan|white) bull\. (.*)$/))) {
      const b = sq(G[mm[1]], G[mm[2]]), ph = b.map(P), q2 = mm[3];
      let x;
      if ((x = q2.match(/^What is the expected ratio of (.+) calves\?$/))) {
        const ks = x[1].split(' : '), c = ks.map(k => ph.filter(p => p === k).length), h = c.reduce(gcd);
        ok(c.every(v => v > 0) && c.reduce((a, v) => a + v, 0) === 4, `ratio: phenotypes named are those of the cross: ${t}`);
        return { kind: 'cod', at: 'r', want: c.map(v => v / h).join(' : ') };
      }
      if ((x = q2.match(/^What is the probability that a calf is (red|roan|white)\? Give your answer as a (fraction|percentage)\.$/))) {
        const n = ph.filter(p => p === x[1]).length; ok(n > 0 && n < 4, `value: 0 or 1: ${t}`);
        return { kind: 'cod', at: 'p', want: x[2] === 'fraction' ? fracS(n, 4) : pctS(n, 4) };
      }
      if ((x = q2.match(/^Over several years they have (\d+) calves\. How many would you expect to be (red|roan|white)\?$/))) {
        const n = ph.filter(p => p === x[2]).length, N = +x[1]; ok(N * n % 4 === 0 && n > 0 && n < 4, `value: whole expected number: ${t}`);
        return { kind: 'cod', at: 'n', want: String(N * n / 4), N };
      }
    }
    throw new Error('cod ' + r);
  }
  // ABO
  if ((m = t.match(/^The ABO blood groups are controlled by one gene with three alleles: I\^A and I\^B are codominant, and i is recessive to both\. (.*)$/))) {
    const r = m[1], P = g => { const a = g.includes('I^A'), b = g.includes('I^B'); return a && b ? 'AB' : a ? 'A' : b ? 'B' : 'O'; };
    let mm;
    if ((mm = r.match(/^What blood group does a person with genotype (\S+) have\?$/))) return { kind: 'abo', at: 'bg', want: 'group ' + P(mm[1]) };
    if ((mm = r.match(/^A parent with genotype (\S+) and a parent with genotype (\S+) have a child\. (.*)$/))) {
      const b = sq(mm[1], mm[2]).map(P), q2 = mm[3];
      if (q2 === 'Which blood groups could the child have?') { const gs = ['A', 'B', 'AB', 'O'].filter(g => b.includes(g)); return { kind: 'abo', at: 'bg', want: gs.length === 1 ? gs[0] + ' only' : gs.join(', ') }; }
      const x = q2.match(/^What is the probability that the child has blood group (A|B|AB|O)\? Give your answer as a (fraction|percentage)\.$/);
      const n = b.filter(g => g === x[1]).length; ok(n > 0 && n < 4, `value: 0 or 1: ${t}`);
      return { kind: 'abo', at: 'p', want: x[2] === 'fraction' ? fracS(n, 4) : pctS(n, 4) };
    }
  }
  throw new Error('unknown question ' + t);
}
// pedigrees: the family from the screen-reader text, checked against the SVG; genotypes deduced here
function ped(q, I, m) {
  const t = q.text, desc = m[3], ask = m[4];
  const kids = [...desc.match(/Their offspring are (.+?)\./)[1].matchAll(/(\d+) (male|female)/g)].map(x => ({ n: +x[1], f: x[2] === 'female' }));
  const aff = desc.match(/With .+?: ([\d, ]+)\.$/)[1].split(', ').map(Number);
  const fam = [{ n: 1, f: false }, { n: 2, f: true }, ...kids].map(p => Object.assign(p, { a: aff.includes(p.n) }));
  ok(fam.every((p, i) => p.n === i + 1), `ped: numbered 1, 2, 3 …: ${t}`);
  const syms = [...q.html.matchAll(/<g class="wpq-pi( wpq-af)?" data-n="(\d+)" data-s="(m|f)">(<circle|<rect)[^]*?<text[^>]*>(\d+)<\/text><\/g>/g)];
  ok(syms.length === fam.length && syms.every(s => { const p = fam[+s[2] - 1]; return p && !!s[1] === p.a && (s[3] === 'f') === p.f && (s[4] === '<circle') === p.f && +s[5] === p.n; }),
    `svg: the pedigree symbols do not match the family: ${t}`);
  ok(/<rect class="wpq-lk wpq-af"/.test(q.html) && q.html.includes(m[2]), `svg: the pedigree key: ${t}`);
  ok(kids.some(k => k.a) && kids.some(k => !k.a), `ped: offspring with and without the trait: ${t}`);
  const par = fam.slice(0, 2), anyKidAff = kids.some(k => k.a);
  if (ask === `Is ${m[2]} caused by a dominant or a recessive allele?`) {
    ok(!par[0].a && !par[1].a && anyKidAff, `ped: dominant or recessive is decidable: ${t}`);
    return { kind: 'ped', at: 'w', want: 'recessive' };
  }
  ok(I && I.r === m[2], `ped: shaded = the recessive phenotype: ${t}`);
  let mm;
  if ((mm = ask.match(/^What is the genotype of individual (\d+)\?$/))) {
    const p = fam[+mm[1] - 1];
    if (p.a) return { kind: 'ped', at: 'g', want: I.l + I.l };
    const sure = p.n <= 2 ? anyKidAff : par.some(x => x.a);
    ok(sure, `ped: individual ${p.n} is not certainly heterozygous: ${t}`);
    return { kind: 'ped', at: 'g', want: I.L + I.l };
  }
  if ((mm = ask.match(/^If 1 and 2 have another offspring, what is the probability that it will (.+?)\? Give your answer as a (fraction|percentage)\.$/))) {
    ok(phenOf(I, mm[1]) === 1, `ped: asks about the shaded phenotype: ${t}`);
    const g = par.map(p => p.a ? I.l + I.l : I.L + I.l), n = sq(g[0], g[1]).filter(x => x === I.l + I.l).length;
    return { kind: 'ped', at: 'p', want: mm[2] === 'fraction' ? fracS(n, 4) : pctS(n, 4) };
  }
  throw new Error('ped ' + ask);
}

// ── 1. every answer, every level, many seeds ──
const SEEDS = 120, NQ = 30, stats = {};
const LEVEL_KINDS = { bronze: ['zyg', 'phen', 'wgeno', 'recg', 'domp', 'two', 'cell', 'list'], silver: ['prob', 'ratio', 'num', 'par'], gold: ['sex', 'sl', 'slg', 'cod', 'abo', 'test', 'ped'] };
const BIG = ['pea plants', 'tomato plants', 'fruit flies'];
for (const level of L.LEVELS) {
  const st = stats[level] = { n: 0, kinds: {}, sq: 0, ped: 0 };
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
        if (q.k === 'domp') { // "An X with the genotype Rr has round seeds. Which phenotype is dominant: …"
          const m = q.text.match(/^An? (.+?) with the genotype ([A-Z])([a-z]) has (.+?)\. Which phenotype is dominant: (.+?) or (.+?)\?$/);
          P = m && m[3] === m[2].toLowerCase() && m[4] === m[5] ? { kind: 'domp', at: 'w', want: m[4] } : null;
          ok(P, `parse: domp: ${tag}`); if (!P) continue;
        } else {
          try { P = readQ(q); } catch (e) { ok(false, `parse: ${e.message}: ${tag}`); continue; }
        }
        st.kinds[P.kind] = (st.kinds[P.kind] || 0) + 1;
        ok(LEVEL_KINDS[level].includes(P.kind), `level: ${P.kind} on ${level}: ${tag}`);
        const all = q.text + q.answerText + q.html + q.answerHtml + q.steps.map(L.stepHtml).join('');
        ok(!/NaN|undefined|Infinity|null|\[object/.test(all) && !/−0|-0\b/.test(q.text + q.answerText), `value: NaN/undefined/null/-0: ${tag}`);
        ok(!/—|\b(simply|just|easy)\b/i.test(q.text + q.steps.map(x => strip(L.stepHtml(x))).join(' ')), `words: em dash or simply/just/easy: ${tag}`);
        // the answer
        ok(q.answerText === P.want, `value: printed ${q.answerText}, computed ${P.want}: ${tag}`);
        ok(tight(q.answerHtml) === q.answerText, `html: answer html differs: ${tag}`);
        if (P.N) ok(P.N >= 20 && P.N <= 400, `value: a sensible number of offspring: ${tag}`);
        // realistic counts: hundreds for plants and flies, dozens for mammals
        const cnt = q.text.match(/They produce (\d+) .+? and (?:(\d+)|no) /);
        if (cnt) { const tot = +cnt[1] + +(cnt[2] || 0), big = BIG.some(b => q.text.startsWith('In ' + b)); ok(big ? tot >= 100 && tot <= 600 : tot >= 16 && tot <= 48, `value: ${tot} offspring is not realistic: ${tag}`); }
        // the squares: on the sheet (blank) and in the worked steps (full)
        const S = q.steps.map(x => L.stepHtml(x)).join(' '), F = readSq(S);
        for (const g of F) {
          st.sq++;
          ok(g.top.length === 2 && g.side.length === 2 && g.box.length === 4, `square: 2 gametes each side and 4 boxes: ${tag}`);
          const want = [canon([g.top[0], g.side[0]].flatMap(tok)), canon([g.top[1], g.side[0]].flatMap(tok)), canon([g.top[0], g.side[1]].flatMap(tok)), canon([g.top[1], g.side[1]].flatMap(tok))];
          ok(g.box.every((b, i) => b.t === want[i]), `square: a box is not top + side (${g.box.map(b => b.t)} vs ${want}): ${tag}`);
          ok(g.box.every(b => / wpq-p[a-z]+\d/.test(b.cls)), `square: a finished box has no phenotype colour: ${tag}`);
        }
        if (/crossed|bred|have a child|Use a Punnett square|already have|another offspring/.test(q.text)) ok(F.length >= 1, `steps: no Punnett square in the worked steps: ${tag}`);
        if (/<svg class="wpq-ped"/.test(q.html)) st.ped++;
        // worked steps end with the answer (or its value)
        const last = strip(L.stepHtml(q.steps[q.steps.length - 1]));
        const lastT = tight(L.stepHtml(q.steps[q.steps.length - 1])), wantS = P.want.replace(/ only$/, '');
        const ansIn = P.at === 'n' ? last.startsWith(P.want + ' ') : lastT.includes(wantS) || lastT.replace(/ and /g, ', ').includes(wantS.replace(/ and /g, ', '));
        ok(ansIn, `steps: the last line (${last}) is not the answer: ${tag}`);
        if (P.at === 'p' && !/^What percentage of/.test(q.text)) { const pl = last.match(/probability = (\d+)\/(\d+)/); ok(pl && last.includes(fracS(+pl[1], +pl[2])) && last.includes(pctS(+pl[1], +pl[2])), `steps: the probability line shows the fraction and the percentage: ${tag}`); }
        if (P.at === 'n') { const ml = strip(L.stepHtml(q.steps[q.steps.length - 2])).match(/(\d+)\/4 of (\d+) = \2 × \1 ÷ 4 = (\d+)/); ok(ml && +ml[2] * +ml[1] / 4 === +ml[3], `steps: the multiply line: ${tag}`); }
        // accepted answers
        const forms = [q.answerText, ' ' + q.answerText + ' '];
        if (P.at === 'g') forms.push(q.answerText.replace(/\^/g, ''), q.answerText.replace(/\^/g, '').split('').join(' '));
        if (P.at === 'gs' || P.at === 'pair') forms.push(q.answerText.replace(/,/g, ' and'), q.answerText.split(/, | and /).reverse().join(', '));
        if (P.at === 'pair' && /^(\S+) and \1$/.test(q.answerText)) forms.push('both ' + q.answerText.split(' ')[0], q.answerText.replace(' and ', ' x '));
        if (P.at === 'p' && q.answerText.endsWith('%')) forms.push(q.answerText.replace('%', ''), q.answerText.replace('%', ' %'));
        if (P.at === 'r') forms.push(q.answerText.replace(/ /g, ''));
        if (P.at === 'w') forms.push(q.answerText.toUpperCase(), q.answerText + '.');
        if (P.at === 'bg') forms.push(q.answerText.replace(/^group /, '').replace(/ only$/, ''), q.answerText.replace(/, /g, ' and ').replace(/^group /, 'blood group '));
        for (const a of forms) { const r = q.check(a); ok(r.correct, `accept: "${a}" rejected (${r.feedback}): ${tag}`); }
        // wrong answers and the hints
        let r;
        if (P.at === 'p') {
          const fr = P.want.endsWith('%') ? null : P.want.split('/').map(Number), v = fr ? fr : [parseFloat(P.want), 100];
          const other = P.want.endsWith('%') ? (100 - v[0]) + '%' : (fr.length === 1 ? '0' : fracS(v[1] - v[0], v[1]));
          if (other !== P.want) { r = q.check(other); ok(!r.correct && r.kind === 'wrong', `reject: the other outcome: ${tag}`); }
          if (P.want.endsWith('%')) { r = q.check(String(v[0] / 100)); ok(!r.correct && r.kind === 'form', `form: a decimal when a percentage is asked: ${tag}`); }
          else { r = q.check(fr.length === 1 ? '100%' : v[0] * 100 / v[1] + '%'); ok(!r.correct && r.kind === 'form', `form: a percentage when a fraction is asked: ${tag}`);
            if (fr.length === 2) { r = q.check(fr[0] * 2 + '/' + fr[1] * 2); ok(!r.correct && r.kind === 'simplify', `form: an unsimplified fraction: ${tag}`); } }
          r = q.check('3:1'); ok(!r.correct, `reject: a ratio for a probability: ${tag}`);
        }
        if (P.at === 'r') {
          const parts = P.want.split(' : ').map(Number);
          r = q.check(parts.map(x => x * 2).join(':')); ok(!r.correct && r.kind === 'simplify', `form: an unsimplified ratio: ${tag}`);
          if (parts[0] !== parts[parts.length - 1]) { r = q.check(parts.slice().reverse().join(':')); ok(!r.correct && /order/.test(r.feedback), `hint: a ratio the wrong way round: ${tag}`); }
          r = q.check(parts.slice(0, -1).join(':') || '1'); ok(!r.correct, `reject: too few parts: ${tag}`);
        }
        if (P.at === 'n' && P.N !== 2 * +P.want) { r = q.check(String(P.N - +P.want)); ok(!r.correct && /other phenotype/.test(r.feedback), `hint: the other phenotype's number: ${tag}`); r = q.check(String(+P.want + 1)); ok(!r.correct, `reject: one more: ${tag}`); }
        if (P.at === 'g') {
          const al = tok(q.answerText);
          if (al[0] !== al[1]) { r = q.check(al.slice().reverse().join('').replace(/\^/g, '')); ok(!r.correct && r.kind === 'form', `form: alleles in the wrong order: ${tag}`); }
          if (/^[A-Za-z]{2}$/.test(q.answerText)) {
            const sw = q.answerText.split('').map(c => c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase()).join('');
            r = q.check(sw); ok(!r.correct, `reject: capitals swapped: ${tag}`);
          }
          r = q.check(q.answerText.replace(/\^/g, '').slice(0, -1)); ok(!r.correct, `reject: one allele: ${tag}`);
        }
        if (P.at === 'w' && P.kind === 'zyg') { r = q.check(P.want === 'homozygous' ? 'heterozygous' : 'homozygous'); ok(!r.correct && r.feedback.length > 20, `reject: the other word: ${tag}`); }
        if (P.at === 'gs') { const g = q.answerText.split(', '); if (g.length > 1) { r = q.check(g[0]); ok(!r.correct && /more/.test(r.feedback), `hint: a genotype missing: ${tag}`); } }
      }
    }
  }
}
const pk = (l, k) => (stats[l].kinds[k] || 0) / stats[l].n;
ok(LEVEL_KINDS.bronze.every(k => pk('bronze', k) > 0.03) && pk('bronze', 'cell') + pk('bronze', 'list') > 0.3, `mix: bronze ${JSON.stringify(stats.bronze.kinds)}`);
ok(LEVEL_KINDS.silver.every(k => pk('silver', k) > 0.1), `mix: silver ${JSON.stringify(stats.silver.kinds)}`);
ok(LEVEL_KINDS.gold.every(k => pk('gold', k) > 0.04), `mix: gold ${JSON.stringify(stats.gold.kinds)}`);

// ── 2. reproducible sheets, versions differ, codes round-trip ──
for (let s = 0; s < 150; s++) {
  const seed = L.newCode(), level = L.LEVELS[s % 3], n = 6 + (s % 25);
  const a = L.sheets(SK, { seed, level, n, v: 4 }), b = L.sheets(SK, { seed, level, n, v: 4 });
  const flat = x => JSON.stringify(x.map(y => y.questions.map(q => q.text + '|' + q.answerText)));
  ok(flat(a) === flat(b), `reproduce: ${seed} ${level} differs on rebuild`);
  for (let v = 1; v < 4; v++) {
    const sm = a[v].questions.filter((q, i) => q.text === a[0].questions[i].text).length;
    ok(sm === 0, `versions: version ${a[v].ver} repeats version A at the same position (${sm} of ${n}) ${seed}`);
  }
  const c = L.parseCode(a[2].code);
  ok(c && L.sheet(SK, c).questions.map(q => q.text).join() === a[2].questions.map(q => q.text).join(), `code: sheet from code ${a[2].code} differs`);
}

// ── 3. the page's worked examples and named slips ──
const mk = z => SK.make(Object.assign({}, z));
const steps = qq => qq.steps.map(x => strip(L.stepHtml(x))).join(' | ');
let q, r;
const hint = (qq, a, re, msg) => { r = qq.check(a); ok(!r.correct && re.test(r.feedback), `example: ${qq.text} "${a}" ${msg} (got: ${r.feedback})`); };
q = mk({ k: 'zyg', t: 0, g: 1 });
ok(q.text === 'In pea plants, the allele for round seeds (R) is dominant to the allele for wrinkled seeds (r). A pea plant has the genotype Rr. Is it homozygous or heterozygous?' && q.answerText === 'heterozygous', 'example: Rr is heterozygous');
hint(q, 'homozygous', /different/, 'homozygous');
for (const a of ['heterozygous', 'Heterozygous', 'hetero']) ok(q.check(a).correct, `example: heterozygous accepts "${a}"`);
q = mk({ k: 'zyg', t: 0, g: 2 }); ok(q.check('homozygous recessive').correct && !q.check('homozygous dominant').correct, 'example: rr is homozygous recessive, not dominant');
q = mk({ k: 'phen', t: 0, g: 1 }); ok(q.answerText === 'round seeds' && q.check('round').correct && q.check('Round seeds').correct && !q.check('wrinkled').correct, 'example: Rr has round seeds');
q = mk({ k: 'cell', t: 0, a: 1, b: 1, m: [0, 1] });
ok(q.answerText === 'Rr' && /What genotype goes in the box marked \?/.test(q.text), 'example: Rr × Rr top-right box is Rr');
hint(q, 'rR', /usual order/, 'order'); hint(q, 'RR', /top of that column/, 'wrong box');
q = mk({ k: 'list', t: 0, a: 1, b: 1 }); ok(q.answerText === 'RR, Rr, rr', 'example: Rr × Rr gives RR, Rr, rr');
for (const a of ['RR, Rr, rr', 'rr Rr RR', 'RR and Rr and rr', 'RR, Rr, Rr, rr']) ok(q.check(a).correct, `example: RR, Rr, rr accepts "${a}"`);
hint(q, 'RR, rr', /more/, 'missing Rr');
q = mk({ k: 'prob', t: 0, a: 1, b: 1, w: 0, f: 'frac', e: { p: 1 } });
ok(q.answerText === '1/4' && /1\/4 = 25%/.test(steps(q)), 'example: Rr × Rr, wrinkled 1/4 = 25% (' + steps(q) + ')');
hint(q, '3/4', /other outcome/, 'the other phenotype'); hint(q, '25%', /fraction/, 'percentage'); hint(q, '1:3', /ratio/, 'ratio');
ok(q.check('1/4').correct && q.check(' 1 / 4 ').correct, 'example: 1/4 accepted');
q = mk({ k: 'prob', t: 5, a: 1, b: 2, w: 1, f: 'pct', e: { p: 1 } });
ok(/A heterozygous guinea pig with short hair is crossed with a guinea pig with long hair\./.test(q.text) && q.answerText === '50%', 'example: Hh × hh, long hair 50%');
q = mk({ k: 'ratio', t: 0, a: 1, b: 1, w: 0, gr: false }); ok(q.answerText === '3 : 1', 'example: Rr × Rr ratio 3 : 1');
hint(q, '1:3', /order/, 'reversed'); hint(q, '6:2', /simplify/, 'not simplified');
q = mk({ k: 'ratio', t: 0, a: 1, b: 1, w: 0, gr: true }); ok(q.answerText === '1 : 2 : 1', 'example: RR : Rr : rr is 1 : 2 : 1');
q = mk({ k: 'num', t: 0, a: 1, b: 1, w: 0, N: 240, e: { p: 1 } }); ok(q.answerText === '60', 'example: 1/4 of 240 = 60');
hint(q, '180', /other phenotype/, 'other phenotype');
q = mk({ k: 'par', t: 0, r: 31, D: 312, R: 108 }); ok(q.answerText === 'Rr and Rr' && q.check('both Rr').correct && q.check('Rr x Rr').correct, 'example: 312 : 108 from Rr × Rr');
q = mk({ k: 'par', t: 0, r: 11, D: 206, R: 194 }); ok(q.answerText === 'Rr and rr' && q.check('rr, Rr').correct && !q.check('RR and rr').correct, 'example: 206 : 194 from Rr × rr');
q = mk({ k: 'sex', v: 0, b: 0, f: 'pct' }); ok(q.answerText === '50%', 'example: XX × XY girl 50%');
q = mk({ k: 'sex', v: 1, b: 0, s: 0, n: 1, f: 'frac' }); ok(q.text.startsWith('A couple already have three sons.') && q.answerText === '1/2', 'example: three sons, next a girl: 1/2');
q = mk({ k: 'sex', v: 3 }); ok(q.check('sperm').correct && q.check('the sperm cell').correct && !q.check('egg').correct, 'example: the sperm decides');
q = mk({ k: 'sl', s: 0, m: 1, fa: 0, e: 'son', f: 'frac' });
ok(q.text.includes('A female with genotype X^RX^r is crossed with a male with genotype X^RY.') && q.answerText === '1/2', 'example: fly carrier × red male, son white 1/2');
hint(q, '1/4', /sex of the offspring|that sex/, 'out of 4');
q = mk({ k: 'sl', s: 0, m: 1, fa: 0, e: 'mt', f: 'frac' }); ok(q.answerText === '1/4', 'example: fly carrier × red male, white male 1/4');
q = mk({ k: 'sl', s: 1, m: 1, fa: 0, e: 'son', f: 'pct' }); ok(/a son has red-green colour vision deficiency/.test(q.text) && q.answerText === '50%', 'example: colour vision, son 50%');
q = mk({ k: 'slg', s: 0, e: 0 }); ok(q.answerText === 'X^rY' && q.check('XrY').correct && q.check('Xʳ Y').correct && q.check('X^r Y').correct, 'example: white-eyed male X^rY');
hint(q, 'XrXr', /one X chromosome and one Y/, 'female genotype for a male');
q = mk({ k: 'cod', v: 'rat', a: 1, b: 1 }); ok(q.answerText === '1 : 2 : 1' && /red : roan : white/.test(q.text), 'example: roan × roan 1 : 2 : 1');
q = mk({ k: 'cod', v: 'ph', a: 1 }); ok(q.answerText === 'roan', 'example: C^RC^W is roan');
q = mk({ k: 'abo', v: 'grp', a: 2, b: 4 }); ok(q.text.includes('I^Ai') && q.text.includes('I^Bi') && q.answerText === 'A, B, AB, O', 'example: I^Ai × I^Bi gives A, B, AB, O (' + q.text + ' ' + q.answerText + ')');
ok(q.check('A, B, AB, O').correct && q.check('O AB B A').correct && !q.check('A, B').correct && q.check('A, B, AB, 0').correct, 'example: blood groups in any order');
q = mk({ k: 'abo', v: 'p', a: 2, b: 4, p: 3, f: 'frac' }); ok(q.answerText === '1/4', 'example: I^Ai × I^Bi, group O 1/4');
q = mk({ k: 'test', t: 2, v: 'res', D: 52, R: 48 }); ok(q.answerText === 'Tt', 'example: test cross 52 tall : 48 short, Tt');
q = mk({ k: 'test', t: 2, v: 'res', D: 120, R: 0 }); ok(q.answerText === 'TT', 'example: test cross all tall, TT');
const fam = [{ n: 1, s: 0, a: 0 }, { n: 2, s: 1, a: 0 }, { n: 3, s: 0, a: 0 }, { n: 4, s: 1, a: 1 }, { n: 5, s: 0, a: 0 }];
q = mk({ k: 'ped', t: 5, v: 'dr', P: fam }); ok(q.answerText === 'recessive' && /<svg class="wpq-ped"/.test(q.html), 'example: pedigree, long hair is recessive');
q = mk({ k: 'ped', t: 5, v: 'pg', P: fam, i: 1 }); ok(q.answerText === 'Hh', 'example: pedigree parent 1 is Hh');
q = mk({ k: 'ped', t: 5, v: 'nx', P: fam, f: 'frac' }); ok(q.answerText === '1/4', 'example: pedigree, next offspring long hair 1/4');
const pool = [mk({ k: 'cell', t: 0, a: 1, b: 1, m: [1, 1] }), mk({ k: 'prob', t: 0, a: 1, b: 1, w: 0, f: 'frac', e: { p: 1 } }), mk({ k: 'ratio', t: 0, a: 1, b: 1, w: 0, gr: true }),
  mk({ k: 'slg', s: 0, e: 0 }), mk({ k: 'abo', v: 'grp', a: 2, b: 4 }), mk({ k: 'list', t: 0, a: 1, b: 1 }), mk({ k: 'par', t: 0, r: 31, D: 312, R: 108 }), mk({ k: 'num', t: 0, a: 1, b: 1, w: 0, N: 240, e: { p: 1 } }), mk({ k: 'zyg', t: 0, g: 1 })];
for (let i = 0; i < 4000; i++) {
  const chars = '0123456789/%:., RrXxYIiAaBbO^ᴿʳandboth-'; let s = ''; const n = 1 + Math.floor(rnd() * 12);
  for (let j = 0; j < n; j++) s += chars[Math.floor(rnd() * chars.length)];
  for (const qq of pool) {
    let res; try { res = qq.check(s); } catch (e) { res = null; }
    ok(res && typeof res.correct === 'boolean' && typeof res.feedback === 'string' && res.feedback.length > 3, `fuzz: check("${s}") threw or said nothing`);
  }
}

// ── 4. small, private, offline ──
const src = fs.readFileSync(path.join(DIR, 'punnett-squares.js'), 'utf8'), bytes = Buffer.byteLength(src);
ok(bytes <= 38 * 1024, `size: punnett-squares.js is ${bytes} bytes (budget 38 KB, as in tests/worksheets.test.js)`);
for (const bad of ['localStorage', 'sessionStorage', 'document.cookie', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'indexedDB', 'http://', 'https://', 'eval(', 'new Function'])
  ok(!src.includes(bad), `privacy: the skill code uses ${bad}`);

console.log(`worksheets-punnett-squares: ${stats.bronze.n} bronze, ${stats.silver.n} silver, ${stats.gold.n} gold questions recomputed; ` +
  `${stats.bronze.sq + stats.silver.sq + stats.gold.sq} worked-step squares and ${stats.gold.ped} pedigrees read back; bronze ${JSON.stringify(stats.bronze.kinds)}; silver ${JSON.stringify(stats.silver.kinds)}; gold ${JSON.stringify(stats.gold.kinds)}; skill file ${bytes} bytes`);
if (fail) console.log('failures by kind:', JSON.stringify(fails));
console.log(pass + '/' + (pass + fail) + ' checks passed');
process.exit(fail ? 1 : 0);
