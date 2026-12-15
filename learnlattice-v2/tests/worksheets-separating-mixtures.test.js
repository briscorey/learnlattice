// Separating mixtures generator: every answer recomputed, every level, every drawing read back, the answer checker.
// Verified INDEPENDENTLY of the skill: the technique for each mixture, the parts of each apparatus, the order of each
// separation and the boiling points below were checked by hand against standard KS3/GCSE and MYP chemistry texts
// (boiling points at normal pressure, rounded to the nearest °C). The printed question is read here, worked out from
// these tables (or from the numbers in it) and compared with the printed answer. Chromatograms are read back from their
// SVG: spot heights are measured from the start line and compared with the distances and Rf values printed.
// Run: node tests/worksheets-separating-mixtures.test.js
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '../static/js/worksheets');
const L = require(path.join(DIR, 'engine.js'));
require(path.join(DIR, 'separating-mixtures.js'));
require(path.join(DIR, 'units.js'));   // the online page loads it after the skill: every check below goes through its guard
const SK = L.skills['separating-mixtures'];

let pass = 0, fail = 0;
const fails = {};
function ok(cond, msg) {
  if (cond) { pass++; return true; }
  fail++; const k = msg.split(':')[0]; fails[k] = (fails[k] || 0) + 1;
  if (fails[k] <= 5) console.log('FAIL', msg);
  return false;
}
const strip = h => String(h).replace(/\u00a0/g, ' ').replace(/\u2011/g, '-').replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').replace(/ ([,.?;:)])/g, '$1').trim();

// ── verified tables ──
const NAME = { fil: 'filtration', eva: 'evaporation', cry: 'crystallisation', mag: 'magnetic separation', sie: 'sieving', dec: 'decanting', dis: 'simple distillation', chr: 'chromatography', fra: 'fractional distillation' };
// mixture (first words of the scenario) -> technique; properties that are right for it
const MIX = [
  ['Fine sand has been stirred', 'fil'], ['Chalk powder', 'fil'], ['Coffee grounds', 'fil'], ['Insoluble copper carbonate', 'fil'], ['Rock salt has been stirred', 'fil'],
  ['Sea water is salt', 'eva'], ['A sample of rainwater', 'eva'], ['You want large, pure crystals', 'cry'], ['Alum is dissolved', 'cry'], ['Sugar is dissolved', 'cry'],
  ['Iron filings are mixed with sulfur', 'mag'], ['Steel paper clips', 'mag'], ['At a recycling centre', 'mag'], ['Garden soil', 'sie'], ['Gravel is mixed with dry sand', 'sie'],
  ['Dried peas', 'sie'], ['Gravel has settled', 'dec'], ['Muddy water has stood', 'dec'], ['You want to collect pure drinking water', 'dis'], ['You want to collect pure water from a solution of blue ink', 'dis'],
  ['Salt solution must be separated', 'dis'], ['You want to find out how many different dyes', 'chr'], ['You want to check whether the colouring', 'chr'], ['A forged note', 'chr']];
const PROPS = { fil: ['particle size', 'solubility'], eva: ['boiling point'], cry: ['solubility', 'boiling point'], mag: ['magnetism'], sie: ['particle size'], dec: ['density'], dis: ['boiling point'], chr: ['solubility'] };
const PARTS = { filtration: ['funnel', 'filter paper', 'residue', 'conical flask', 'filtrate'], evaporation: ['evaporating basin', 'salt solution', 'gauze', 'tripod', 'Bunsen burner'],
  'simple distillation': ['thermometer', 'condenser', 'round-bottomed flask', 'distillate', 'Bunsen burner'], chromatography: ['chromatography paper', 'solvent front', 'spot of dye', 'start line', 'solvent'] };
const KEY = { filtration: 'fil', evaporation: 'eva', 'simple distillation': 'dis', chromatography: 'chr' };
// the cards of each separation, in the right order
const SEQ = {
  'iron filings, sand and salt': ['Hold a magnet', 'Add water to the sand and salt', 'Filter: the sand', 'Heat the filtrate'],
  'sand and salt': ['Add water to the sand and salt', 'Filter to remove the sand', 'Evaporate the water'],
  'gravel, sand and salt': ['Sieve the dry mixture', 'Add water to the sand and salt', 'Filter to remove the sand', 'Evaporate the water'],
  'sand and copper sulfate': ['Add warm water', 'Filter to remove the sand', 'Heat the blue filtrate', 'Leave the hot'],
  'iron filings, sulfur powder and salt': ['Use a magnet', 'Add water to the sulfur and salt', 'Filter: the sulfur', 'Heat the salt solution'],
  'sea water with sand in it': ['Filter the sea water', 'Boil the filtrate', 'Cool the steam', 'Collect the pure water'],
  'the dyes in a felt-tip pen ink': ['Draw a pencil line', 'Put a small spot', 'Stand the paper', 'Take the paper out'] };
const BP = { propanone: 56, methanol: 65, ethanol: 78, 'propan-1-ol': 97, water: 100, 'butan-1-ol': 118, pentane: 36, hexane: 69, heptane: 98, octane: 126 };
const MISC = [['propanone', 'methanol', 'ethanol', 'propan-1-ol', 'water', 'butan-1-ol'], ['pentane', 'hexane', 'heptane', 'octane']];   // liquids that mix
const DIST = [['solution of copper sulfate', 'dis'], ['ethanol (boiling point 78', 'fra'], ['crude oil', 'fra'], ['sea water on a ship', 'dis'], ['liquid nitrogen', 'fra']];
// sources of error: raises the mass recovered / lowers it
const RAISE = ['not completely dry', 'filter paper tore', 'still damp', 'some salt dried in it'];
const LOWER = ['spat out', 'salt solution stayed in the sand', 'too short a time', 'stuck to the filter paper', 'spilt on the way'];
const METHOD = [['drawn in ink', 'The ink of the line dissolves'], ['deeper than the start line', 'The spots dissolve into the solvent in the beaker'], ['reached the top edge', 'The solvent front cannot be marked'],
  ['thermometer bulb', 'It reads the temperature of the boiling liquid'], ['enter at the top of the condenser', 'The condenser does not fill'], ['boiled very fast', 'Liquids with close boiling points']];

const num = s => +s;
const r1 = (a, b) => { const t = a * 1000 / b; return (Math.floor(t + 0.5) / 10).toFixed(1); };          // a ÷ b × 100 to 1 d.p.
const r2 = (a, b) => (Math.floor(a * 100 / b + 0.5) / 100).toFixed(2);                                       // a ÷ b to 2 d.p.
const g = s => Math.round(parseFloat(s) * 100);                                                              // "12.34" -> 1234 hundredths
function optsOf(t) { const m = t.match(/ A: (.+) B: (.+) C: (.+)$/); return m ? [m[1], m[2], m[3]] : null; }

function readQ(q) {
  const t = q.text; let m;
  if ((m = t.match(/^(.+) Which separation technique should you use\?$/))) {
    const e = MIX.filter(x => m[1].startsWith(x[0])); if (e.length !== 1) throw new Error('mixture not on the verified list');
    return { kind: 'tq', want: NAME[e[0][1]], tech: e[0][1] };
  }
  if ((m = t.match(/^([A-Z][a-z ]+?) (?:separates|removes|grows|collects) [a-z ]+\. Which property of the substances does it use\?$/))) {
    const k = Object.keys(NAME).find(x => NAME[x] === m[1].toLowerCase()); if (!PROPS[k]) throw new Error('technique');
    return { kind: 'pr', want: PROPS[k][0], tech: k, ok: PROPS[k] };
  }
  if ((m = t.match(/^Name the part labelled ([A-E]) in this ([a-z ]+) apparatus\. \[(\w+)\]$/))) {
    if (KEY[m[2]] !== m[3]) throw new Error('apparatus'); return { kind: 'pt', want: PARTS[m[2]]['ABCDE'.indexOf(m[1])], app: m[2], j: 'ABCDE'.indexOf(m[1]) };
  }
  if ((m = t.match(/^Which separation technique does this apparatus show\? \[(\w+)\]$/))) { const n = Object.keys(KEY).find(x => KEY[x] === m[1]); return { kind: 'dg', want: n, app: n }; }
  if ((m = t.match(/^The steps below separate (?:a mixture of )?(.+) to (.+)\. Write the letters in the right order\.$/))) {
    const seq = SEQ[m[1]]; if (!seq) throw new Error('separation not on the verified list');
    const cards = [...q.html.matchAll(/<span class="wsp-card"><b>([A-E])<\/b>([^<]+)<\/span>/g)].map(x => [x[1], x[2]]);
    if (cards.length !== seq.length) throw new Error('cards');
    const want = seq.map(s => { const c = cards.filter(x => x[1].startsWith(s)); if (c.length !== 1) throw new Error('card ' + s); return c[0][0]; });
    return { kind: 'or', want: want.join(', '), letters: want, n: seq.length };
  }
  if ((m = t.match(/^A ([\d.]+) g sample of rock salt was dissolved in water, filtered and evaporated, giving ([\d.]+) g of dry salt\. What percentage of the rock salt was salt\?$/)) ||
      (m = t.match(/^A magnet removed ([\d.]+) g of iron filings from a ([\d.]+) g mixture of iron and sulfur\. What percentage of the mixture was iron\?$/)) ||
      (m = t.match(/^Sieving a ([\d.]+) g sample of builders' mix gave ([\d.]+) g of gravel\. What percentage of the sample was gravel\?$/))) {
    let W = g(m[1]), P = g(m[2]); if (/^A magnet/.test(t)) [W, P] = [P, W];
    return { kind: 'pc', want: r1(P, W) + '%', part: P, whole: W, exact: P * 100 / W };
  }
  if ((m = t.match(/^A mixture contained ([\d.]+) g of (salt|iron filings)\. (?:After dissolving, filtering and evaporating, ([\d.]+) g of dry salt was recovered\. What was the percentage yield of salt\?|The magnet recovered ([\d.]+) g of them\. What percentage of the iron was recovered\?)$/))) {
    const S = g(m[1]), R = g(m[3] || m[4]); return { kind: 'yd', want: r1(R, S) + '%', part: R, whole: S, exact: R * 100 / S };
  }
  if ((m = t.match(/^Rock salt is (\d+)% salt by mass\. What mass of salt can be recovered from (\d+) g of rock salt\?$/))) {
    const v = +m[1] * +m[2]; return { kind: 'ms', want: String(v / 100) + ' g', exact: v / 100, rest: (100 - +m[1]) * +m[2] / 100 };
  }
  if ((m = t.match(/^A ([\d.]+) g mixture of iron filings, sand and salt was separated, with nothing lost\. It gave ([\d.]+) g of iron and ([\d.]+) g of sand\. What mass of salt did it contain\?$/))) {
    const v = g(m[1]) - g(m[2]) - g(m[3]); return { kind: 'ms', want: (v / 100).toFixed(2) + ' g', exact: v / 100, slip: (g(m[1]) - g(m[2])) / 100 };
  }
  if ((m = t.match(/^The chromatogram shows one (red|blue|yellow|green|purple) dye\. The spot moved (\d+) mm and the solvent front (\d+) mm from the start line\. Work out the Rf value to 2 decimal places\.$/))) {
    const d = +m[2], f = +m[3]; return { kind: 'rf', want: r2(d, f), d, f, exact: d / f };
  }
  if ((m = t.match(/^A dye has an Rf value of (0\.\d\d)\. In a new chromatogram the solvent front moved (\d+) mm from the start line\. How far did the dye move\?$/))) {
    const v = Math.round(+m[1] * 100) * +m[2] / 100; if (v % 1) throw new Error('not a whole number of mm'); return { kind: 'rd', want: v + ' mm', exact: v };
  }
  if ((m = t.match(/^Ink X was run beside four reference dyes, A to D\. Which dyes does X contain\? \[([\d. ]+) \| ([A-D]+)\]$/))) return { kind: 'id', rf: m[1].split(' ').map(Number), tag: m[2] };
  if ((m = t.match(/^Reference dyes have these Rf values: A (0\.\d\d), B (0\.\d\d), C (0\.\d\d), D (0\.\d\d)\. A spot of an unknown dye moved (\d+) mm when the solvent front moved (\d+) mm\. Which dye is it\?$/))) {
    const R = [1, 2, 3, 4].map(i => +m[i]), v = +m[5] / +m[6], dif = R.map(x => Math.abs(x - v)), best = dif.indexOf(Math.min(...dif));
    return { kind: 'ri', want: 'ABCD'[best], gap: dif.filter((x, i) => i !== best).every(x => x > 0.1) && dif[best] < 0.011 };
  }
  if ((m = t.match(/^A mixture of (.+) is separated by fractional distillation\. Boiling points: (.+)\. (Which liquid is collected first\?|Which liquid is collected last\?|The thermometer at the top of the column stays at (\d+) °C\. Which liquid is being collected\?)$/))) {
    const names = m[1].split(/, | and /), tb = m[2].split(', ').map(x => x.match(/^(.+) (\d+) °C$/));
    if (tb.some(x => !x) || tb.map(x => x[1]).join() !== names.join()) throw new Error('table');
    tb.forEach(x => { if (BP[x[1]] !== +x[2]) throw new Error('boiling point of ' + x[1] + ' is ' + BP[x[1]]); });
    if (!MISC.some(G => names.every(n => G.includes(n)))) throw new Error('these liquids do not mix');
    const srt = names.slice().sort((a, b) => BP[a] - BP[b]);
    return { kind: 'fd', names, want: m[4] ? names.find(n => BP[n] === +m[4]) : /first/.test(m[3]) ? srt[0] : srt[2], gaps: BP[srt[1]] - BP[srt[0]] >= 8 && BP[srt[2]] - BP[srt[1]] >= 8 };
  }
  if ((m = t.match(/^(.+) Should you use simple distillation or fractional distillation\?$/))) {
    const e = DIST.filter(x => m[1].includes(x[0])); if (e.length !== 1) throw new Error('not on the list'); return { kind: 'fs', want: NAME[e[0][1]], tech: e[0][1] };
  }
  if ((m = t.match(/^A mixture contained ([\d.]+) g of (salt|sand)\. A student recovered ([\d.]+) g of dry (salt|sand)\. Which is the most likely reason for this result\? /))) {
    const S = g(m[1]), R = g(m[3]), o = optsOf(t); if (!o) throw new Error('options');
    const up = R > S, good = o.map(x => (up ? RAISE : LOWER).some(k => x.includes(k))), bad = o.map(x => (up ? LOWER : RAISE).some(k => x.includes(k)));
    if (good.filter(Boolean).length !== 1 || bad.filter(Boolean).length !== 2) throw new Error('options do not separate cleanly');
    if (o.some(x => !x.includes(m[2]) && !/filter paper tore/.test(x))) throw new Error('an option about the other substance');
    return { kind: 'ey', want: 'ABC'[good.indexOf(true)], pct: r1(R, S), up };
  }
  if ((m = t.match(/^In (chromatography|simple distillation|fractional distillation), (.+)\. Which is the best explanation of the problem this causes\? /))) {
    const e = METHOD.filter(x => m[2].includes(x[0])), o = optsOf(t); if (e.length !== 1 || !o) throw new Error('method');
    const c = o.map(x => x.startsWith(e[0][1])); if (c.filter(Boolean).length !== 1) throw new Error('options'); return { kind: 'em', want: 'ABC'[c.indexOf(true)] };
  }
  throw new Error('unknown question ' + t);
}
// chromatograms read back from the SVG
function stripOf(h) {
  const m = h.match(/<svg class="wsp-fig" viewBox="0 0 240 196" data-fd="(\d+),(\d+)"[\s\S]*?<\/svg>/); if (!m) return null;
  const s = m[0], y = re => +(s.match(re) || [])[1];
  return { f: +m[1], d: +m[2], y0: y(/<path class="wsp-pl" d="M64 ([\d.]+)h56"/), yf: y(/<path class="wsp-sf" d="M64 ([\d.]+)h56"/), ys: y(/<circle class="wsp-dye wsp-c\d" cx="92" cy="([\d.]+)"/) };
}
function chromOf(h) {
  const m = h.match(/<svg class="wsp-fig" viewBox="0 0 246 200"[\s\S]*?<\/svg>/); if (!m) return null;
  const s = m[0], y0 = +s.match(/class="wsp-pl" d="M10 ([\d.]+)h226"/)[1], yf = +s.match(/class="wsp-sf" d="M10 ([\d.]+)h226"/)[1];
  const sp = [...s.matchAll(/<circle class="wsp-dye wsp-c(\d)" cx="(\d+)" cy="([\d.]+)"/g)].map(x => ({ c: +x[1], x: +x[2], rf: (y0 - x[3]) / (y0 - yf) }));
  const ref = [34, 74, 114, 154].map(x => sp.filter(p => p.x === x)), X = sp.filter(p => p.x === 212);
  return { ref, X };
}

// ── 1. every answer, every level, many seeds ──
const SEEDS = 150, NQ = 30, stats = {};
let drawn = 0;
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
        let P;
        try { P = readQ(q); } catch (e) { ok(false, `parse: ${e.message}: ${tag}`); continue; }
        st.kinds[P.kind] = (st.kinds[P.kind] || 0) + 1;
        const Hs = q.steps.map(x => L.stepHtml(x)), all = Hs.join(' '), last = strip(Hs[Hs.length - 1]);
        ok(!/NaN|undefined|null|Infinity|-0\b|−0\b/.test(q.text + q.answerText + q.html + q.answerHtml + all), `junk: NaN/undefined: ${tag}`);
        ok(!/—|\b(simply|just|easy)\b/i.test(strip(q.html + all)), `style: em dash or banned word: ${tag}`);
        const qt = q.text.replace(/ \[[^\]]+\]$/, '').replace(/ A: .+$/, '');
        ok(strip(q.html).toLowerCase().startsWith(qt.toLowerCase()), `html: the question html differs from the text: ${tag}`);

        // ── the answer ──
        if (P.kind === 'id') {
          const C = chromOf(q.html);
          if (ok(C && C.ref.every(r => r.length === 1), `chrom: reference spots: ${tag}`)) {
            drawn++;
            ok(C.ref.every((r, i) => Math.abs(r[0].rf - P.rf[i]) < 0.002), `chrom: drawn heights ${C.ref.map(r => r[0].rf.toFixed(3))} are not the Rf values ${P.rf}: ${tag}`);
            const has = C.X.map(p => C.ref.findIndex(r => Math.abs(r[0].rf - p.rf) < 0.002 && r[0].c === p.c));
            ok(has.every(i => i >= 0) && new Set(has).size === C.X.length && C.X.length >= 2, `chrom: an X spot matches no reference: ${tag}`);
            const sorted = has.slice().sort(), L2 = sorted.map(i => 'ABCD'[i]);
            P.want = L2.length === 2 ? L2.join(' and ') : L2.slice(0, -1).join(', ') + ' and ' + L2[L2.length - 1];
            ok(L2.join('') === P.tag, `chrom: tag ${P.tag}, drawn ${L2.join('')}: ${tag}`);
            const rs = P.rf.slice().sort((a, b) => a - b); ok(rs.every((x, i) => !i || x - rs[i - 1] > 0.149) && rs[0] >= 0.15 && rs[3] <= 0.85, `chrom: references too close: ${tag}`);
          }
        }
        ok(q.answerText === P.want, `value: printed ${q.answerText}, computed ${P.want}: ${tag}`);
        if (P.kind === 'rf') {
          const S = stripOf(q.html); drawn++;
          ok(S && S.f === P.f && S.d === P.d && Math.abs(S.y0 - S.yf - 1.5 * P.f) < 0.01 && Math.abs(S.y0 - S.ys - 1.5 * P.d) < 0.01, `strip: drawn to scale: ${tag}`);
          ok(P.f >= 50 && P.f <= 90 && P.d >= 8 && P.d <= P.f - 6, `strip: distances not realistic: ${tag}`);
          ok(Math.abs(P.exact * 100 - Math.floor(P.exact * 100) - 0.5) >= 0.08, `rounding: too close to a boundary: ${tag}`);
        }
        if (P.kind === 'pc' || P.kind === 'yd') {
          ok(Math.abs(P.exact * 10 - Math.floor(P.exact * 10) - 0.5) >= 0.08, `rounding: too close to a boundary: ${tag}`);
          ok(P.whole >= 250 && P.whole <= 8000 && P.part > 0 && P.part < P.whole, `mass: not realistic: ${tag}`);
          if (P.kind === 'yd') ok(P.exact >= 70 && P.exact < 98.5, `yield: ${P.exact}: ${tag}`);
        }
        if (P.kind === 'ri') ok(P.gap, `ri: the spot is not clearly one dye: ${tag}`);
        if (P.kind === 'fd') ok(P.gaps && P.want, `fd: boiling points too close, or no liquid at that temperature: ${tag}`);
        if (P.kind === 'ey') ok(P.up ? +P.pct > 103 : +P.pct < 95, `ey: result too close to 100%: ${tag}`);

        // ── accepted forms ──
        const forms = [q.answerText, ' ' + q.answerText + ' ', q.answerText.toUpperCase()];
        if (P.kind === 'tq' || P.kind === 'dg' || P.kind === 'fs') {
          const k = P.tech || KEY[P.want];
          forms.push(...({ fil: ['filter', 'filtering', 'Filter it'], eva: ['evaporate', 'evaporating the water'], cry: ['crystallization', 'crystallise'], mag: ['magnet', 'use a magnet', 'magnetism'],
            sie: ['sieve', 'use a sieve'], dec: ['decant', 'decantation', 'pour off the water'], dis: ['distillation', 'distil'].concat(P.kind === 'fs' ? ['simple'] : []), chr: ['paper chromatography'], fra: ['fractional', 'fractional distilation'] }[k] || []));
        }
        if (P.kind === 'pr') for (const p of P.ok) forms.push(p, p + 's', { 'particle size': 'size of the particles', solubility: 'how soluble they are', 'boiling point': 'different boiling points', magnetism: 'magnetic', density: 'densities' }[p]);
        if (P.kind === 'pt') forms.push(...({ 'filter paper': ['filter-paper'], 'conical flask': ['flask'], 'round-bottomed flask': ['round bottom flask', 'flask'], distillate: ['pure water'], 'Bunsen burner': ['bunsen', 'burner'],
          'evaporating basin': ['basin', 'evaporating dish'], 'salt solution': ['solution'], 'chromatography paper': ['paper', 'filter paper'], 'spot of dye': ['spot', 'dye', 'ink spot'], 'start line': ['pencil line', 'baseline', 'base line'],
          'solvent front': ['the solvent front'], solvent: ['the solvent', 'water'] }[P.want] || []));
        if (P.kind === 'or') forms.push(P.letters.join(''), P.letters.join(' '), P.letters.join(' → '), P.letters.join(', ').toLowerCase(), P.letters.join(' then '));
        if (P.kind === 'pc' || P.kind === 'yd') forms.push(P.want.replace('%', ''), P.want.replace('%', ' %'), P.want.replace('%', ' percent'), (Math.round(P.exact * 100) / 100).toFixed(2));
        if (P.kind === 'ms') forms.push(String(P.exact), P.exact + 'g', P.exact + ' grams');
        if (P.kind === 'rf') forms.push('Rf = ' + P.want, P.want.replace(/^0/, ''), P.exact.toFixed(3));
        if (P.kind === 'rd') forms.push(String(P.exact), P.exact + 'mm');
        if (P.kind === 'id') forms.push(P.want.replace(/, | and /g, ''), P.want.replace(/, | and /g, ', ').toLowerCase(), P.want.split(/, | and /).reverse().join(' and '), 'dyes ' + P.want);
        if (P.kind === 'ri' || P.kind === 'ey' || P.kind === 'em') forms.push(P.want.toLowerCase(), '(' + P.want + ')', 'option ' + P.want, P.kind === 'ri' ? 'dye ' + P.want : P.want + '.');
        if (P.kind === 'fd') forms.push(P.want.toUpperCase(), 'the ' + P.want, P.want.replace(/-/g, ' '), { propanone: 'acetone', 'propan-1-ol': 'propanol', 'butan-1-ol': 'butanol' }[P.want] || P.want);
        for (const a of forms) { const r = q.check(a); ok(r.correct, `accept: "${a}" rejected (${strip(r.feedback || '')}): ${tag}`); }

        // ── wrong answers and the named slips ──
        const H = (a, re, what) => { const r = q.check(a); ok(!r.correct && re.test(strip(r.feedback)), `hint: ${what} ("${a}" got: ${strip(r.feedback || '')}): ${tag}`); };
        if (P.kind === 'tq' && P.tech === 'cry') H('evaporation', /cool slowly/, 'evaporation for crystals');
        if (P.kind === 'tq' && P.tech === 'dis') H('evaporation', /condensed/, 'evaporation loses the water');
        if (P.kind === 'tq' && /eva|cry/.test(P.tech)) H('filtration', /dissolved/, 'filtering a solution');
        if (P.kind === 'tq' && P.tech !== 'chr') { const r = q.check('chromatography'); ok(!r.correct, `hint: chromatography accepted: ${tag}`); }
        if (P.kind === 'fs') H(P.tech === 'fra' ? 'simple distillation' : 'fractional distillation', /column|enough/, 'simple vs fractional');
        if (P.kind === 'pr') { const w = ['particle size', 'solubility', 'boiling point', 'magnetism', 'density'].find(x => !P.ok.includes(x)); H(w, /Think about how/, 'wrong property'); }
        if (P.kind === 'pt') { const o = PARTS[P.app][(P.j + 1) % 5]; const r = q.check(o); ok(!r.correct && /labelled|Follow the line/.test(strip(r.feedback)), `hint: another part "${o}": ${tag}`); }
        if (P.kind === 'or') { const w = P.letters.slice(); [w[0], w[1]] = [w[1], w[0]]; H(w.join(', '), /first step/, 'first two swapped'); const w2 = P.letters.slice(); [w2[1], w2[2]] = [w2[2], w2[1]]; H(w2.join(', '), /Step 2 is not right/, 'steps 2 and 3 swapped'); }
        if (P.kind === 'pc' || P.kind === 'yd') { H(r1(P.whole, P.part), /Upside down/, 'inverted'); H((P.part / P.whole).toFixed(3), /Multiply by 100/, 'no × 100'); }
        if (P.kind === 'ms' && P.slip != null) H(P.slip.toFixed(2), /Subtract both/, 'only the iron subtracted');
        if (P.kind === 'ms' && P.rest != null && P.rest !== P.exact) H(String(P.rest), /everything else/, 'the rest');
        if (P.kind === 'rf') { H(r2(P.f, P.d), /less than 1/, 'inverted Rf'); if (Math.abs(+(Math.floor(P.exact * 10) / 10).toFixed(1) - P.exact) > 0.0051) H((Math.floor(P.exact * 10) / 10).toFixed(1), /round|Rf =/, 'one decimal place'); }
        if (P.kind === 'ey') H('ABC'.replace(P.want, '')[0], P.up ? /lower, not higher/ : /higher, not lower/, 'the wrong direction');
        if (P.kind === 'fd') { const o = P.names.find(n => n !== P.want); H(o, /boiling point|thermometer/, 'another liquid'); }
        for (const w of ['', P.tag === 'ABC' ? 'zz' : 'abc', 'xyz 3', '1, 2, 3, 4, 5', 'Qq', '???']) { const r = q.check(w); ok(!r.correct && typeof r.feedback === 'string' && r.feedback.length > 5, `reject: "${w}" accepted: ${tag}`); }
        if (P.kind === 'tq' || P.kind === 'dg') { const r = q.check('filtration and evaporation'); ok(!r.correct && r.kind === 'parse', `reject: two techniques: ${tag}`); }

        // ── the worked solution, read back ──
        const lastWant = P.kind === 'pr' && P.ok.length > 1 ? `${P.want} (${P.ok[1]} is also right)` : P.want;
        ok(last === lastWant, `steps: the last line (${last}) is not "${lastWant}": ${tag}`);
        if (P.kind === 'pc' || P.kind === 'yd') ok(strip(all).includes(`to 1 decimal place: ${P.want}`), `steps: rounding line: ${tag}`);
        if (P.kind === 'rf') ok(strip(all).includes(`${P.d} ÷ ${P.f} =`), `steps: the division: ${tag}`);
        if (P.kind === 'or') ok(P.letters.every((x, i) => strip(all).includes(`step ${i + 1} ${x} `)), `steps: each step explained in order: ${tag}`);
        if (P.kind === 'pt') ok(new RegExp(`class="wsp-lb wsp-hl"><line[^>]*/><circle[^>]*/><circle[^>]*/><text[^>]*>${'ABCDE'[P.j]}<`).test(all), `steps: the asked label is not highlighted: ${tag}`);
        if (P.kind === 'ey') ok(strip(all).includes(P.pct + '%'), `steps: yield ${P.pct}%: ${tag}`);
        // level rules
        const lv = { bronze: ['tq', 'pr', 'pt', 'dg'], silver: ['or', 'pc', 'yd', 'ms'], gold: ['rf', 'rd', 'id', 'ri', 'fd', 'fs', 'ey', 'em'] }[level];
        ok(lv.includes(P.kind), `level: ${P.kind} at ${level}: ${tag}`);
      }
    }
  }
}
const share = (l, k) => (stats[l].kinds[k] || 0) / stats[l].n;
ok(['tq', 'pr', 'pt'].every(k => share('bronze', k) > 0.15) && share('bronze', 'dg') > 0.03, `mix: bronze ${JSON.stringify(stats.bronze.kinds)}`);
ok(['or', 'pc', 'yd', 'ms'].every(k => share('silver', k) > 0.1), `mix: silver ${JSON.stringify(stats.silver.kinds)}`);
ok(['rf', 'id', 'ri', 'fd', 'ey', 'em'].every(k => share('gold', k) > 0.05) && ['rd', 'fs'].every(k => share('gold', k) > 0.02), `mix: gold ${JSON.stringify(stats.gold.kinds)}`);

// ── 2. reproducible sheets, versions differ, codes round-trip ──
for (let s = 0; s < 200; s++) {
  const seed = L.newCode(), level = L.LEVELS[s % 3], n = 6 + (s % 25);
  const a = L.sheets(SK, { seed, level, n, v: 4 }), b = L.sheets(SK, { seed, level, n, v: 4 });
  const flat = x => JSON.stringify(x.map(y => y.questions.map(q => q.html + '|' + q.answerText)));
  ok(flat(a) === flat(b), `reproduce: ${seed} ${level} differs on rebuild`);
  for (let v = 1; v < 4; v++) {
    const sm = a[v].questions.filter((q, i) => q.text === a[0].questions[i].text).length;
    ok(sm <= Math.ceil(n / 3), `versions: version ${a[v].ver} copies version A (${sm} of ${n}) ${seed}`);
  }
  const c = L.parseCode(a[2].code);
  ok(c && L.sheet(SK, c).questions.map(q => q.text).join() === a[2].questions.map(q => q.text).join(), `code: sheet from code ${a[2].code} differs`);
}

// ── 3. the page's worked examples ──
const mk = z => SK.make(Object.assign({}, z));
let q, r;
const hint = (qq, a, re, msg) => { r = qq.check(a); ok(!r.correct && re.test(strip(r.feedback)), `example: ${qq.text} "${a}" ${msg} (got: ${strip(r.feedback || '')})`); };
q = mk({ k: 'tq', i: 10 }); ok(q.answerText === 'magnetic separation' && q.check('a magnet').correct, 'example: iron and sulfur, a magnet');
q = mk({ k: 'tq', i: 7 }); ok(q.answerText === 'crystallisation', 'example: copper sulfate crystals'); hint(q, 'evaporation', /cool slowly/, 'evaporation');
q = mk({ k: 'pr', t: 'dis' }); ok(q.answerText === 'boiling point', 'example: simple distillation uses boiling point');
q = mk({ k: 'or', i: 0, p: [2, 0, 3, 1] }); ok(q.answerText === 'B, D, A, C', 'example: iron, sand and salt B, D, A, C (got ' + q.answerText + ')');
hint(q, 'D, B, A, C', /first step/, 'water first');
q = mk({ k: 'pc', c: 0, M: 2500, m: 1840 }); ok(q.answerText === '73.6%', 'example: rock salt 18.40 ÷ 25.00 = 73.6% (got ' + q.answerText + ')');
q = mk({ k: 'yd', c: 0, S: 500, R: 431 }); ok(q.answerText === '86.2%', 'example: 4.31 ÷ 5.00 = 86.2%');
q = mk({ k: 'ms', M: 2000, a: 412, b: 1055 }); ok(q.answerText === '5.33 g', 'example: 20.00 − 4.12 − 10.55 = 5.33 g');
q = mk({ k: 'rf', f: 80, d: 36, c: 1 }); ok(q.answerText === '0.45' && q.check('0.45').correct, 'example: 36 ÷ 80 = 0.45'); hint(q, '2.22', /less than 1/, 'inverted');
q = mk({ k: 'rf', f: 70, d: 47, c: 0 }); ok(q.answerText === '0.67', 'example: 47 ÷ 70 = 0.671… = 0.67');
q = mk({ k: 'rd', f: 60, r: 35 }); ok(q.answerText === '21 mm', 'example: 0.35 × 60 = 21 mm');
q = mk({ k: 'fd', n: ['water', 'ethanol', 'propanone'], w: 'f', m: 0 }); ok(q.answerText === 'propanone' && q.check('acetone').correct, 'example: propanone first');
q = mk({ k: 'fd', n: ['water', 'ethanol', 'propanone'], w: 't', m: 1 }); ok(q.answerText === 'ethanol', 'example: 78 °C is ethanol');
q = mk({ k: 'ey', s: 0, S: 500, R: 543, g: 0, o: [1, 0, 2] }); ok(q.answerText === 'B' && /108\.6%/.test(q.steps.map(x => L.stepHtml(x)).join('')), 'example: 5.43 g of 5.00 g = 108.6%, damp salt');
// fuzz
const pool = [{ k: 'tq', i: 0 }, { k: 'pr', t: 'fil' }, { k: 'pt', a: 'dis', j: 3 }, { k: 'or', i: 0, p: [1, 0, 2, 3] }, { k: 'pc', c: 1, M: 1200, m: 500 }, { k: 'ms', p: 80, M: 25 },
  { k: 'rf', f: 70, d: 30, c: 2 }, { k: 'id', R: [0.2, 0.4, 0.6, 0.8], C: [0, 1, 2, 3], X: [0, 2] }, { k: 'ri', R: [0.2, 0.4, 0.6, 0.8], t: 1, f: 60 },
  { k: 'fd', n: ['pentane', 'hexane', 'octane'], w: 'l', m: 0 }, { k: 'em', i: 2, o: [2, 1, 0] }].map(mk);
let seedR = 13579;
const rnd = () => (seedR = (seedR * 1103515245 + 12345) % 2147483648) / 2147483648;
for (let i = 0; i < 4000; i++) {
  const chars = '0123456789-−+.,;=()%^ abcdefgABCDEX filtrapermsolubhngw→'; let s = ''; const len = 1 + Math.floor(rnd() * 16);
  for (let j = 0; j < len; j++) s += chars[Math.floor(rnd() * chars.length)];
  for (const qq of pool) {
    let res; try { res = qq.check(s); } catch (e) { res = null; }
    ok(res && typeof res.correct === 'boolean' && typeof res.feedback === 'string' && res.feedback.length > 3, `fuzz: check("${s}") threw or said nothing (${qq.k})`);
  }
}

// ── 4. small, private, offline ──
const src = fs.readFileSync(path.join(DIR, 'separating-mixtures.js'), 'utf8'), bytes = Buffer.byteLength(src);
ok(bytes <= 37 * 1024, `size: separating-mixtures.js is ${bytes} bytes (budget 37 KB: four apparatus drawings, chromatograms and the scenario lists)`);
for (const bad of ['localStorage', 'sessionStorage', 'document.cookie', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'indexedDB', 'http://', 'https://', 'eval(', 'new Function'])
  ok(!src.includes(bad), `privacy: the skill code uses ${bad}`);
ok(!/—/.test(src) && !/\b(simply|just|easy)\b/i.test(src.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '')), 'style: em dash or banned word in the skill');

console.log(`worksheets-separating-mixtures: ${stats.bronze.n} bronze, ${stats.silver.n} silver, ${stats.gold.n} gold questions recomputed from the verified tables; ` +
  `${drawn} chromatograms read back; skill file ${bytes} bytes`);
if (fail) console.log('failures by kind:', JSON.stringify(fails));
console.log(pass + '/' + (pass + fail) + ' checks passed');
process.exit(fail ? 1 : 0);
