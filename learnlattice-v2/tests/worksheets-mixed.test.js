// Mixed algebra practice generator: it has no maths of its own, so these checks are about the dealing.
// Every chosen skill appears, counts are fair, no two neighbours share a skill, same seed gives the same sheet,
// versions keep the skill and difficulty at each position, codes round-trip (including the -135 skill choice), and
// every question is a real question of its own skill at the same level: its own checker accepts its own answer.
// The page's front matter (mix:) and data/worksheets.yaml must agree with mixed.js.
// Run: node tests/worksheets-mixed.test.js
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '../static/js/worksheets');
const ROOT = path.join(__dirname, '..');
const L = require(path.join(DIR, 'engine.js'));
require(path.join(DIR, 'mixed.js'));
const MX = L.skills.mixed;

let pass = 0, fail = 0;
const fails = {};
function ok(cond, msg) {
  if (cond) { pass++; return true; }
  fail++; const k = msg.split(':')[0]; fails[k] = (fails[k] || 0) + 1;
  if (fails[k] <= 5) console.log('FAIL', msg);
  return false;
}

// ── 1. wiring: mixed.js, the page front matter and data/worksheets.yaml agree ──
ok(MX && typeof MX.sheet === 'function' && typeof MX.mix === 'function', 'wiring: mixed.js registers skill "mixed" with sheet() and mix()');
const IDS = MX.parts.map(p => p[0]);
IDS.forEach(id => ok(L.skills[id], `wiring: skill ${id} is loaded by mixed.js`));
const yaml = fs.readFileSync(path.join(ROOT, 'data/worksheets.yaml'), 'utf8');
const live = [...yaml.matchAll(/- id: ([a-z-]+)\n(?:\s+\w+:.*\n)*?\s+status: live/g)].map(m => m[1]);
ok(live.includes('mixed'), 'wiring: data/worksheets.yaml lists mixed as live');
IDS.forEach(id => ok(live.includes(id), `wiring: ${id} (mixed by mixed.js) is live in data/worksheets.yaml`));
for (const f of ['mixed-algebra-practice.md', 'mixed-algebra-practice-online.md']) {
  const md = fs.readFileSync(path.join(ROOT, 'content/worksheets/algebra', f), 'utf8');
  const fm = [...md.matchAll(/^\s+- \{id: "([a-z-]+)", tag: "([^"]+)"\}/gm)].map(m => [m[1], m[2]]);
  ok(JSON.stringify(fm) === JSON.stringify(MX.parts.map(p => [p[0], p[1]])), `wiring: ${f} mix: list matches mixed.js PARTS (order is the code digit)`);
  ok(/^skill: "mixed"$/m.test(md), `wiring: ${f} has skill: "mixed"`);
}

// ── 2. the skill choice ──
ok(MX.mix('') === '' && MX.mix('123456') === '' && MX.mix('654321') === '', 'mix: all six (or none) is the default ""');
ok(MX.mix('531') === '135' && MX.mix('1x3,3') === '13' && MX.mix('7890') === '', 'mix: sorted, unique digits 1 to 6');

// ── 3. dealing, fairness, neighbours, reproducibility, versions ──
const rnd = L.rng('mixed-test');
const MIXES = ['', '1', '12', '25', '135', '246', '1234', '23456', '13456'];
let sheetsN = 0, qN = 0;
for (let s = 0; s < 120; s++) for (const level of L.LEVELS) {
  const seed = codeOf(s);
  const mix = MIXES[s % MIXES.length], n = 6 + Math.floor(rnd() * 25);
  const vs = L.sheets(MX, { seed, level, n, v: 4, mix });
  const a = vs[0], want = (MX.mix(mix) || '123456').split('').map(d => IDS[+d - 1]);
  sheetsN += 4;
  ok(a.questions.length === n && a.n === n, `count: ${a.code} has ${a.questions.length} questions, wanted ${n}`);
  const per = {};
  a.questions.forEach((q, i) => {
    qN++;
    per[q.skill] = (per[q.skill] || 0) + 1;
    ok(want.includes(q.skill), `choice: ${a.code} q${i + 1} is ${q.skill}, not chosen`);
    ok(q.num === i + 1, `numbering: ${a.code} q${i + 1}`);
    ok(q.tag && q.tag.includes('wsm-t' + (IDS.indexOf(q.skill) + 1)) && q.tag.includes(MX.parts[IDS.indexOf(q.skill)][1]), `tag: ${a.code} q${i + 1} tag matches its skill`);
    ok(q.equation === !!L.skills[q.skill].equation, `equation flag: ${a.code} q${i + 1}`);
    if (want.length > 1 && i) ok(a.questions[i - 1].skill !== q.skill, `neighbours: ${a.code} q${i} and q${i + 1} are both ${q.skill}`);
  });
  const counts = want.map(id => per[id] || 0);
  ok(Math.max(...counts) - Math.min(...counts) <= 1, `fair: ${a.code} counts ${counts.join('/')}`);
  if (n >= want.length) ok(counts.every(c => c > 0), `coverage: ${a.code} leaves out a chosen skill`);
  const keys = a.questions.map(q => q.skill + ':' + q.text);
  ok(new Set(keys).size === keys.length, `repeat: ${a.code} repeats a question`);
  ok(a.intro.includes('In this mix') && want.every(id => a.intro.includes('wsm-t' + (IDS.indexOf(id) + 1))), `legend: ${a.code} names every chosen skill`);
  // same seed, same sheet
  const b = L.sheets(MX, { seed, level, n, v: 4, mix });
  ok(b.every((x, vi) => x.code === vs[vi].code && x.questions.map(q => q.text).join('|') === vs[vi].questions.map(q => q.text).join('|')), `repro: ${a.code} rebuilt differently`);
  // versions: same skill at each position, different numbers somewhere
  vs.forEach((x, vi) => {
    ok(x.ver === 'ABCD'[vi], `versions: ${a.code} version ${vi}`);
    ok(x.questions.map(q => q.skill).join() === a.questions.map(q => q.skill).join(), `versions: ${x.code} changes the skill order`);
  });
  ok(vs.slice(1).every(x => x.questions.some((q, i) => q.text !== a.questions[i].text)), `versions: ${a.code} B to D repeat A`);
  // the code rebuilds the sheet, skill choice included
  vs.forEach(x => {
    const c = L.parseCode(x.code);
    ok(c && c.seed === seed && c.level === level && c.n === n && c.ver === x.ver && (c.mix || '') === MX.mix(mix), `code: ${x.code} does not parse back`);
    const y = L.sheet(MX, Object.assign({}, c, { mix: c.mix }));
    ok(y.code === x.code && y.questions.map(q => q.text).join('|') === x.questions.map(q => q.text).join('|'), `code: ${x.code} rebuilds a different sheet`);
  });
  ok(MX.mix(mix) ? a.code.endsWith('-' + MX.mix(mix)) : /-[A-D]$/.test(a.code), `code: ${a.code} carries the skill choice`);
  // ── 4. reuse: each question is its own skill's question at this level, marked by its own checker ──
  for (const q of a.questions) {
    const r = q.check(q.answerText);
    ok(r && r.correct, `own answer: ${q.skill} ${level} "${q.text}" -> "${q.answerText}" marked ${r && r.feedback}`);
    ok(Array.isArray(q.steps) && q.steps.length > 0 && q.steps.every(st => typeof L.stepHtml(st) === 'string'), `steps: ${q.skill} "${q.text}" has worked steps`);
    if (/equations/.test(q.skill) && level !== 'gold') ok(q.answer[1] === 1, `level: ${q.skill} ${level} "${q.text}" has a fraction answer below gold`);
    const wrong = q.check('12345');
    ok(!wrong.correct && wrong.feedback.length > 5, `wrong: ${q.skill} "${q.text}" accepts 12345`);
  }
}
function codeOf(i) { const A = '23456789ABCDEFGHJKMNPQRSTVWXYZ'; let s = ''; for (let k = 0; k < 5; k++) { s += A[(i * 7 + k * 13 + (i >> k)) % 30]; } return s; }

// one chosen skill: still a full sheet, all of that skill
const one = L.sheet(MX, { seed: 'SOLO', level: 'silver', n: 10, mix: '6' });
ok(one.questions.length === 10 && one.questions.every(q => q.skill === 'substitution'), 'one skill: a mix of one still fills the sheet');

// ── 5. small, private, offline ──
const src = fs.readFileSync(path.join(DIR, 'mixed.js'), 'utf8'), bytes = Buffer.byteLength(src);
ok(bytes <= 16 * 1024, `size: mixed.js is ${bytes} bytes (budget 16 KB)`);
for (const bad of ['localStorage', 'sessionStorage', 'document.cookie', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'indexedDB', 'http://', 'https://', 'eval(', 'new Function'])
  ok(!src.includes(bad), `privacy: mixed.js uses ${bad}`);
ok(!/\bP\.(add|mul|scale)\b|frac\.(add|mul|div)/.test(src), 'reuse: mixed.js does no algebra of its own');

console.log(`worksheets-mixed: ${sheetsN} sheets, ${qN} questions dealt and marked by their own skills; mixed.js ${bytes} bytes`);
console.log(pass + '/' + (pass + fail) + ' checks passed');
process.exit(fail ? 1 : 0);
