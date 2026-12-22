// Tests for the shelf subject page logic (static/js/shelf-core.js): URL state, old links, filters, the All topics
// view, ordering, nearest grade, search with aliases, the remembered grade and Back/Forward.
// Run: node tests/shelf-core.test.js            (a small fixture pool, below)
//      node tests/shelf-core.test.js PUBLIC_DIR (also the real maths and science pools and configs from the built pages)
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const ROOT = path.join(__dirname, '..');
const CORE = fs.readFileSync(path.join(ROOT, 'static/js/shelf-core.js'), 'utf8');
let failures = 0, count = 0;
function test(name, fn) {
  count++;
  try { fn(); console.log('ok   ' + name); } catch (e) { failures++; console.log('FAIL ' + name + '\n     ' + e.message); }
}
function load() { const ctx = {}; vm.createContext(ctx); vm.runInContext(CORE, ctx); return ctx.LLShelf; }
const L = load();

const CFG = {
  subject: 'Mathematics', page: '/subjects/mathematics/', hi: 9, size: 4, cap: 1, allCap: 6,
  grades: [6, 7, 8, 9],
  topics: [
    { k: 'number', l: 'Number', old: ['number-sense'], see: '/subjects/number-sense/', chips: { negatives: 'Negatives', money: 'Money' } },
    { k: 'fractions-ratio', l: 'Fractions and ratio', old: ['fractions', 'decimals'], see: '/subjects/fractions/', chips: { ratio: 'Ratio and proportion', fractions: 'Fractions' } },
    { k: 'algebra', l: 'Algebra', old: [], see: '/subjects/algebra/', chips: { sequences: 'Sequences' } },
    { k: 'geometry', l: 'Geometry', old: [], see: '/subjects/geometry/', chips: { triangles: 'Pythagoras and trigonometry' } },
    { k: 'statistics', l: 'Statistics and probability', old: ['probability'], see: '/subjects/statistics/', chips: {} }
  ],
  cols: [{ k: 'teach', l: 'Teach', s: 'lessons' }, { k: 'practise', l: 'Practise', s: 'generators' }, { k: 'assess', l: 'Assess', s: 'summatives' }],
  crit: { A: 'Knowing', B: 'Patterns', C: 'Communicating', D: 'Real-life' },
  types: [{ k: 'investigation', l: 'investigation' }, { k: 'generator', l: 'generator' }, { k: 'summative-task', l: 'summative task' },
    { k: 'exemplar', l: 'exemplar' }, { k: '3-act-task', l: '3-act task' }, { k: 'interdisciplinary-unit', l: 'interdisciplinary unit' },
    { k: 'worked-example', l: 'worked example' }, { k: 'criterion-b-pack', l: 'criterion B pack' }, { k: 'thinking-task', l: 'thinking task' },
    { k: 'explainer', l: 'explainer' }, { k: 'game', l: 'game' }],
  tiers: ['extended']
};
function it(u, k, c, g, o) { return Object.assign({ u: u, t: u, k: k, c: c, g: g, r: '', y: 'investigation', s: 100, d: '2026-01-01', b: [], x: u.replace(/[-/]/g, ' ') }, o || {}); }
const POOL = [
  it('/n-doubling/', 'number', 'teach', [7, 8, 9], { f: 1, r: 'B', b: ['money'] }),
  it('/n-chess/', 'number', 'teach', [6, 7, 8], { r: 'BC' }),
  it('/n-old/', 'number', 'teach', [6], { r: 'D', s: 40 }),
  it('/n-newer/', 'number', 'teach', [6], { r: 'D', s: 40, d: '2026-05-01' }),
  it('/n-g9/', 'number', 'teach', [9, 10], { r: 'A', s: 100 }),
  it('/n-tool-1/', 'number', 'teach', [6, 7], { o: 1, y: 'worked example', s: 50 }),
  it('/n-tool-2/', 'number', 'teach', [6, 7], { o: 1, y: 'worked example', s: 50 }),
  it('/n-neg-gen/', 'number', 'practise', [6, 7], { y: 'generator', b: ['negatives'], x: 'negative numbers' }),
  it('/n-indices/', 'number', 'practise', [9, 10], { y: 'generator' }),
  it('/n-currency/', 'number', 'assess', [6, 7], { f: 1, r: 'D', y: 'summative task', b: ['money'], x: 'currency exchange rubric answers' }),
  it('/f-ratio-gen/', 'fractions-ratio', 'practise', [6, 7], { y: 'generator', b: ['ratio'], x: 'ratio' }),
  it('/f-recipe/', 'fractions-ratio', 'teach', [6, 7], { r: 'BD', b: ['ratio'], x: 'the recipe problem scaling a recipe' }),
  it('/f-fdp/', 'fractions-ratio', 'assess', [7], { r: 'A', y: 'summative task', b: ['fractions'] }),
  it('/a-phone/', 'algebra', 'assess', [7, 8], { r: 'D', y: 'summative task' }),
  it('/a-exemplar/', 'algebra', 'assess', [7, 8], { r: 'B', y: 'exemplar' }),
  it('/a-stairs/', 'algebra', 'teach', [7, 8, 9], { r: 'BC', b: ['sequences'] }),
  it('/a-eq-gen/', 'algebra', 'practise', [6, 7, 8], { y: 'generator' }),
  it('/g-pyth-gen/', 'geometry', 'practise', [8, 9], { y: 'generator', b: ['triangles'], t: "Pythagoras' theorem", x: "pythagoras' theorem" }),
  it('/g-shadow/', 'geometry', 'teach', [6, 7], { r: 'BC', b: ['triangles'], x: 'shadow detectives similar triangles' }),
  it('/g-tiny/', 'geometry', 'assess', [8, 9], { r: 'D', y: 'summative task' }),
  it('/g-ext/', 'geometry', 'teach', [9], { r: 'B', e: 'extended' }),
  it('/s-die/', 'statistics', 'teach', [7, 8], { r: 'BC', y: '3-act task' }),
  it('/s-idu/', 'statistics', 'teach', [8, 9], { r: 'BCD', y: 'interdisciplinary unit', m: 1 })
];
const ALIASES = {
  units: {
    pythagoras: [{ topic: 'geometry', subtopic: 'triangles' }],
    'ratio and proportion': [{ topic: 'fractions-ratio', subtopic: 'ratio' }],
    ratio: [{ topic: 'fractions-ratio', subtopic: 'ratio' }],
    algebra: [{ topic: 'algebra' }],
    forces: [{ subject: 'science' }]
  },
  words: {
    rubric: { column: 'assess', links: ['/assessment/criterion-a/', '/free-rubric-pack/'] },
    worksheet: { column: 'practise' },
    exemplar: { column: 'assess', tag: 'exemplar' },
    'criterion d': { crit: 'D', links: ['/assessment/criterion-d/'] },
    investigation: { column: 'teach', tag: 'investigation' }
  }
};
const S = L.make(CFG);
const urls = (list) => Array.from(list, (x) => x.u);
const flat = (r, col) => { const o = []; CFG.topics.forEach((t) => (col ? [col] : ['teach', 'practise', 'assess']).forEach((c) => o.push(...r.topics[t.k][c]))); return o; };

// ── URL state ────────────────────────────────
test('round trip: serialize(parse(u)) === u for canonical URLs', () => {
  ['', '?topic=algebra', '?topic=algebra&sub=sequences&grade=8&crit=BD&type=exemplar&tier=extended&col=assess&all=teach&q=ratio+tables',
    '?grade=7', '?crit=D', '?q=pythagoras', '?type=3-act-task', '?col=assess', '?topic=geometry&all=practise'].forEach((u) => {
    assert.strictEqual(S.serialize(S.parse(u, '')), u, u);
  });
});
test('junk values are dropped one by one, the rest still counts', () => {
  const s = S.parse('?grade=11&crit=E&topic=<script>&type=nope&tier=x&col=side&all=teach&sub=ratio&q=fractions', '');
  assert.deepStrictEqual(Object.assign({}, s), { topic: '', sub: '', grade: '', crit: '', type: '', tier: '', col: '', all: '', q: 'fractions' });
  assert.strictEqual(S.parse('?grade=10', '').grade, '', 'Grade 10 is not live');
  assert.strictEqual(S.parse('?crit=b,d,b', '').crit, 'BD');
  assert.strictEqual(S.parse('?grade=grade-8', '').grade, '8');
  assert.strictEqual(S.parse('?q=' + 'x'.repeat(200), '').q.length, 80);
  assert.strictEqual(S.parse('?topic=algebra&sub=ratio', '').sub, '', 'a chip of another topic');
  assert.strictEqual(S.parse('?%E0%A4%A=1&topic=algebra', '').topic, 'algebra', 'bad escapes do not throw');
});
test('old ?topic values map to the new keys', () => {
  assert.strictEqual(S.parse('?topic=number-sense', '').topic, 'number');
  assert.strictEqual(S.parse('?topic=fractions', '').topic, 'fractions-ratio');
  assert.strictEqual(S.parse('?topic=Probability', '').topic, 'statistics');
  assert.strictEqual(S.serialize(S.parse('?topic=number-sense', '')), '?topic=number');
});
test('all old ?type values map (the old page had these 9, plus the rest of its list)', () => {
  const want = { 'three-act-task': '3-act-task', idu: 'interdisciplinary-unit', 'thinking-task': 'thinking-task', investigation: 'investigation',
    'criterion-b-pack': 'criterion-b-pack', 'summative-task': 'summative-task', exemplar: 'exemplar', explainer: 'explainer', game: 'game' };
  Object.keys(want).forEach((k) => assert.strictEqual(S.parse('?type=' + k, '').type, want[k], k));
  assert.strictEqual(S.parse('?type=maths-lab', '').type, '', 'no maths labs yet: dropped, not an error');
  assert.strictEqual(S.parse('?tier=extended', '').tier, 'extended');
});
test('old #fragments map to states; a parameter wins over a fragment', () => {
  assert.strictEqual(S.parse('', '#assessment').col, 'assess');
  assert.strictEqual(S.view(S.parse('', '#assessment')), 'all');
  assert.strictEqual(S.parse('', '#worksheets').col, 'practise');
  assert.strictEqual(S.parse('', '#worked-examples').type, 'worked-example');
  assert.strictEqual(S.parse('', '#algebra').topic, 'algebra');
  assert.strictEqual(S.parse('', '#number-sense').topic, 'number');
  assert.strictEqual(S.parse('', '#decimals').topic, 'fractions-ratio');
  assert.strictEqual(S.parse('', '#probability').topic, 'statistics');
  const tc = S.parse('', '#geometry-assess'); assert.strictEqual(tc.topic, 'geometry'); assert.strictEqual(tc.col, 'assess');
  ['#browse', '#start', '#maths-labs', '#support-for-eal-learners', '#'].forEach((h) => assert.strictEqual(S.view(S.parse('', h)), 'none', h));
  assert.strictEqual(S.parse('?topic=algebra', '#geometry').topic, 'algebra');
  assert.strictEqual(S.parse('?col=teach', '#assessment').col, 'teach');
});
test('?type=exemplar#browse opens the All topics view on the exemplars (Assess)', () => {
  const s = S.parse('?type=exemplar', '#browse');
  assert.strictEqual(S.view(s), 'all');
  const r = S.results(POOL, s, ALIASES);
  assert.deepStrictEqual(urls(flat(r)), ['/a-exemplar/']);
  assert.strictEqual(r.counts.assess, 1);
});
test('view(): topic, all (a filter or search with no topic, or any search), none', () => {
  assert.strictEqual(S.view(S.parse('', '')), 'none');
  assert.strictEqual(S.view(S.parse('?topic=algebra&grade=8', '')), 'algebra');
  assert.strictEqual(S.view(S.parse('?grade=8', '')), 'all');
  assert.strictEqual(S.view(S.parse('?topic=algebra&q=ratio', '')), 'all');
});

// ── filters and the All topics view ───────────
test('every result matches every filter (all topic x grade x crit x type combinations)', () => {
  const tops = ['', 'number', 'fractions-ratio', 'algebra', 'geometry', 'statistics'];
  const crits = ['', 'A', 'B', 'D', 'BD'];
  const types = ['', 'generator', 'summative-task', 'investigation'];
  let n = 0;
  tops.forEach((t) => ['', '6', '7', '8', '9'].forEach((g) => crits.forEach((c) => types.forEach((y) => {
    const s = S.parse(S.serialize({ topic: t, grade: g, crit: c, type: y }), '');
    const r = S.results(POOL, s, ALIASES);
    flat(r).forEach((x) => {
      n++;
      if (t) assert.strictEqual(x.k, t);
      if (g) assert.ok(x.g.indexOf(Number(g)) > -1);
      if (y) assert.strictEqual(L.slug(x.y), y);
      if (c && x.c !== 'practise') assert.ok(c.split('').some((l) => x.r.indexOf(l) > -1), x.u + ' crit ' + c);
      if (c && !t) assert.notStrictEqual(x.c, 'practise', 'All view leaves Practise out under a criterion');
    });
    assert.strictEqual(r.total, flat(r).length);
  }))));
  assert.ok(n > 100);
});
test('all Criterion D in one click: every D item of Teach and Assess, across topics', () => {
  const r = S.results(POOL, S.parse('?crit=D', ''), ALIASES);
  const want = POOL.filter((x) => x.c !== 'practise' && x.r.indexOf('D') > -1).map((x) => x.u).sort();
  assert.deepStrictEqual(urls(flat(r)).sort(), want);
  assert.ok(r.critNote);
  assert.strictEqual(r.counts.practise, 0);
});
test('criterion in a topic narrows Teach and Assess only; Practise keeps its items with a note', () => {
  const r = S.results(POOL, S.parse('?topic=number&crit=D', ''), ALIASES);
  assert.deepStrictEqual(urls(r.topics.number.teach), ['/n-newer/', '/n-old/']);
  assert.strictEqual(r.topics.number.practise.length, 2);
  assert.ok(r.critNote);
});
test('#assessment shows only the Assess column, every topic', () => {
  const r = S.results(POOL, S.parse('', '#assessment'), ALIASES);
  assert.deepStrictEqual(Object.keys(r.counts).filter((c) => r.counts[c]), ['assess']);
  assert.strictEqual(r.counts.assess, POOL.filter((x) => x.c === 'assess').length);
});
test('a chip narrows the open topic', () => {
  const r = S.results(POOL, S.parse('?topic=number&sub=money', ''), ALIASES);
  assert.deepStrictEqual(urls(flat(r)).sort(), ['/n-currency/', '/n-doubling/']);
});
test('tier filter (Extended)', () => {
  assert.deepStrictEqual(urls(flat(S.results(POOL, S.parse('?tier=extended', ''), ALIASES))), ['/g-ext/']);
});
test('tile counts follow the filters, and are null with none', () => {
  assert.strictEqual(S.topicCounts(POOL, S.parse('?topic=algebra', ''), ALIASES), null);
  const c = S.topicCounts(POOL, S.parse('?topic=algebra&grade=6', ''), ALIASES);
  assert.strictEqual(c.number, POOL.filter((x) => x.k === 'number' && x.g.indexOf(6) > -1).length);
});

// ── order and preview ─────────────────────────
test('order: featured, then score, then newest, stable; Grade 9-and-up items last with no grade', () => {
  const r = S.results(POOL, S.parse('?topic=number&all=teach', ''), ALIASES);
  assert.deepStrictEqual(urls(r.topics.number.teach), ['/n-doubling/', '/n-chess/', '/n-tool-1/', '/n-tool-2/', '/n-newer/', '/n-old/', '/n-g9/']);
  const p = S.order(POOL.filter((x) => x.k === 'number' && x.c === 'practise'));
  assert.deepStrictEqual(urls(p), ['/n-neg-gen/', '/n-indices/']);
});
test('order with a grade: items for that grade first (featured still first)', () => {
  const list = POOL.filter((x) => x.k === 'number' && x.c === 'teach');
  assert.deepStrictEqual(urls(S.order(list, '9')).slice(0, 2), ['/n-doubling/', '/n-g9/']);
});
test('missing score counts as 50', () => {
  const a = { u: 'a', s: undefined, g: [7] }, b = { u: 'b', s: 49, g: [7] }, c = { u: 'c', s: 51, g: [7] };
  assert.deepStrictEqual(urls(S.order([b, a, c])), ['c', 'a', 'b']);
});
test('preview: size cards, at most cap teach tools', () => {
  const list = S.order(POOL.filter((x) => x.k === 'number' && x.c === 'teach'));
  const p = S.preview(list, 4);
  assert.strictEqual(p.length, 4);
  assert.strictEqual(p.filter((x) => x.o).length, 1);
  assert.deepStrictEqual(urls(p), ['/n-doubling/', '/n-chess/', '/n-tool-1/', '/n-newer/']);
});

// ── empty cells and the nearest grade ─────────
test('empty cell: the nearest grade with items (ties go to the lower grade); none at any grade gives null', () => {
  const s = S.parse('?topic=algebra&grade=6', '');
  const r = S.results(POOL, s, ALIASES);
  assert.strictEqual(r.topics.algebra.assess.length, 0);
  assert.deepStrictEqual(Object.assign({}, S.nearest(POOL, s, 'algebra', 'assess', ALIASES)), { grade: 7, n: 2 });
  const s2 = S.parse('?topic=fractions-ratio&grade=8', '');
  assert.deepStrictEqual(Object.assign({}, S.nearest(POOL, s2, 'fractions-ratio', 'assess', ALIASES)), { grade: 7, n: 1 });
  const s3 = S.parse('?topic=statistics&grade=6', '');
  assert.strictEqual(S.nearest(POOL, s3, 'statistics', 'assess', ALIASES), null);
  assert.strictEqual(S.nearest(POOL, S.parse('?topic=statistics', ''), 'statistics', 'assess', ALIASES), null);
});
test('status line', () => {
  const s = S.parse('?topic=algebra&grade=8', '');
  assert.strictEqual(S.status(s, S.results(POOL, s, ALIASES)), 'Algebra · Grade 8: 1 to teach, 1 to practise, 2 to assess.');
  const d = S.parse('?crit=D', '');
  assert.strictEqual(S.status(d, S.results(POOL, d, ALIASES)), 'All topics · Criterion D: 4 to teach, 3 to assess.');
  assert.strictEqual(S.status(S.blank(), S.results(POOL, S.blank(), ALIASES)), '');
  const z = S.parse('?q=zzzz', '');
  assert.ok(/nothing matches/.test(S.status(z, S.results(POOL, z, ALIASES))));
});

// ── search ────────────────────────────────────
test('search "Pythagoras": the alias opens the triangles chip, text matches first', () => {
  const r = S.results(POOL, S.parse('?q=Pythagoras', ''), ALIASES);
  assert.deepStrictEqual(urls(flat(r)).sort(), ['/g-pyth-gen/', '/g-shadow/']);
  assert.strictEqual(r.topics.geometry.practise[0].u, '/g-pyth-gen/');
});
test('search "rubric": the whole Assess column plus the guide links', () => {
  const r = S.results(POOL, S.parse('?q=rubric', ''), ALIASES);
  assert.strictEqual(r.col, 'assess');
  assert.strictEqual(r.counts.assess, POOL.filter((x) => x.c === 'assess').length);
  assert.strictEqual(r.counts.teach + r.counts.practise, 0);
  assert.deepStrictEqual(Array.from(r.links), ['/assessment/criterion-a/', '/free-rubric-pack/']);
});
test('search "ratio and proportion" uses the longer alias, not "ratio" alone, and ignores "and"', () => {
  const sr = S.search(POOL, 'Ratio and Proportion', ALIASES);
  assert.deepStrictEqual(urls(sr.items).sort(), ['/f-ratio-gen/', '/f-recipe/']);
  assert.deepStrictEqual(Array.from(sr.topics), ['fractions-ratio']);
});
test('search: case, plurals and stop words are ignored; words narrow column and tag; crit word', () => {
  assert.deepStrictEqual(urls(S.search(POOL, 'RECIPES', ALIASES).items), ['/f-recipe/']);
  assert.deepStrictEqual(urls(S.search(POOL, 'the shadows', ALIASES).items), ['/g-shadow/']);
  const w = S.results(POOL, S.parse('?q=algebra+worksheet', ''), ALIASES);
  assert.deepStrictEqual(urls(flat(w)), ['/a-eq-gen/']);
  const ex = S.search(POOL, 'exemplars', ALIASES);
  assert.deepStrictEqual(urls(ex.items), ['/a-exemplar/']);
  const d = S.results(POOL, S.parse('?q=criterion+d+investigation', ''), ALIASES);
  flat(d).forEach((x) => { assert.ok(x.r.indexOf('D') > -1); assert.strictEqual(x.y, 'investigation'); });
  assert.ok(flat(d).length > 0);
  assert.strictEqual(S.search(POOL, '   ', ALIASES), null);
  assert.strictEqual(S.search(POOL, 'the and of', ALIASES).items.length, 0);
});
test('search: a science unit points to the Science page', () => {
  const sr = S.search(POOL, 'forces', ALIASES);
  assert.ok(sr.science);
});

// ── a second subject (science): the same core with data/shelf_pages.yaml settings ──
const SCFG = {
  subject: 'Science', key: 'science', short: 'science', page: '/subjects/science/', hi: 9, size: 4, cap: 1, allCap: 6,
  grades: [6, 7, 8, 9],
  topics: [
    { k: 'physics', l: 'Physics', old: [], see: '/subjects/physics/', chips: {}, c: 'b-physics' },
    { k: 'chemistry', l: 'Chemistry', old: [], see: '/subjects/chemistry/', chips: {}, c: 'b-chemistry' },
    { k: 'earth-space', l: 'Earth and space', old: ['earth-science', 'space-science'], see: '/subjects/earth-science/', chips: {}, c: 'nb-lab-earth' }
  ],
  cols: CFG.cols,
  crit: { A: 'Knowing', B: 'Inquiring and designing', C: 'Processing and evaluating', D: 'Reflecting' },
  types: [{ k: 'lab', l: 'lab' }, { k: 'investigation-pack', l: 'investigation pack' }, { k: 'generator', l: 'generator' }, { k: 'worked-example', l: 'worked example' }],
  tiers: [],
  others: { mathematics: { l: 'Mathematics', p: '/subjects/mathematics/', s: 'maths' } },
  stop: ['science', 'sciences'],
  hashes: { assessment: { col: 'assess' }, worksheets: { col: 'practise' }, 'worked-examples': { type: 'worked-example' }, labs: { type: 'lab' } }
};
const SPOOL = [
  it('/labs/ramp/', 'physics', 'teach', [6, 7], { y: 'lab', x: 'speed down a ramp forces motion' }),
  it('/labs/em/', 'physics', 'teach', [7, 8], { y: 'lab', x: 'electromagnet coils current' }),
  it('/p-pack/', 'physics', 'assess', [7, 8], { r: 'BC', y: 'investigation pack', x: 'forces friction trainers lab report' }),
  it('/p-gen/', 'physics', 'practise', [6, 7, 8], { y: 'generator', x: 'speed distance time' }),
  it('/labs/rust/', 'chemistry', 'teach', [8, 9], { y: 'lab', x: 'what makes iron rust' }),
  it('/c-pack/', 'chemistry', 'assess', [8, 9], { r: 'C', y: 'investigation pack', x: 'camping stove fuels lab report' }),
  it('/labs/moon/', 'earth-space', 'teach', [6], { y: 'lab', x: 'phases of the moon' })
];
const SALIAS = {
  units: { forces: [{ subject: 'science' }], algebra: [{ subject: 'mathematics' }], 'moon phases': [{ topic: 'earth-space' }] },
  words: { 'criterion c': { crit: 'C', links: ['/blog/myp-science-criterion-c-complete-guide/'] }, 'virtual labs': { column: 'teach', tag: 'lab' } }
};
const SS = L.make(SCFG);
test('science: a unit that points at this subject is searched as text ("forces" finds the forces items, not the whole pool)', () => {
  const r = SS.search(SPOOL, 'forces', SALIAS);
  assert.deepStrictEqual(r.items.map((x) => x.u).sort(), ['/labs/ramp/', '/p-pack/']);
  assert.strictEqual(r.others.length, 0);
  assert.strictEqual(r.science, false);
});
test('science: a maths unit offers the Mathematics page; the maths page still offers Science', () => {
  assert.strictEqual(SS.search(SPOOL, 'algebra', SALIAS).others.join(), 'mathematics');
  assert.strictEqual(S.search(POOL, 'forces', ALIASES).others.join(), 'science');
});
test('science: "science" is a stop word; "lab report" is plain text search', () => {
  assert.deepStrictEqual(SS.search(SPOOL, 'science lab report', SALIAS).items.map((x) => x.u).sort(), ['/c-pack/', '/p-pack/']);
});
test('science: #labs opens All topics on the virtual labs; old discipline names open Earth and space', () => {
  const s = SS.parse('', '#labs');
  assert.strictEqual(s.type, 'lab'); assert.strictEqual(SS.view(s), 'all');
  const r = SS.results(SPOOL, s, SALIAS);
  assert.strictEqual(r.total, 4);
  assert.strictEqual(SS.parse('?topic=space-science', '').topic, 'earth-space');
  assert.strictEqual(SS.parse('', '#earth-science').topic, 'earth-space');
  assert.strictEqual(S.parse('', '#labs').type, '', 'the maths page has no #labs: nothing opens');
  assert.strictEqual(S.view(S.parse('', '#labs')), 'none');
});
test('science: Grade 8 and criterion C narrow; "virtual labs" lists the labs in Teach', () => {
  const r = SS.results(SPOOL, SS.parse('?grade=8&crit=C', ''), SALIAS);
  assert.deepStrictEqual([].concat.apply([], SS.cfg.topics.map((t) => r.topics[t.k].assess)).map((x) => x.u).sort(), ['/c-pack/', '/p-pack/']);
  const v = SS.results(SPOOL, SS.parse('?q=virtual+labs', ''), SALIAS);
  assert.strictEqual(v.counts.teach, 4); assert.strictEqual(v.total, 4);
});

// ── remembered grade and history ──────────────
test('remembered grade: the URL wins; only on a first load with a topic; junk ignored', () => {
  assert.strictEqual(S.applySaved(S.parse('?topic=algebra', ''), '7', true).state.grade, '7');
  assert.strictEqual(S.applySaved(S.parse('?topic=algebra&grade=8', ''), '7', true).state.grade, '8');
  assert.strictEqual(S.applySaved(S.parse('?topic=algebra', ''), '7', false).applied, false);
  assert.strictEqual(S.applySaved(S.parse('', ''), '7', true).applied, false, 'a bare visit keeps Start here');
  assert.strictEqual(S.applySaved(S.parse('?topic=algebra', ''), '12', true).applied, false);
  assert.strictEqual(S.applySaved(S.parse('?topic=algebra', ''), null, true).applied, false);
});
test('Back/Forward: topic pushes, filters replace', () => {
  const stack = [''], go = (s, push) => { const u = S.serialize(s); if (push) { stack.splice(pos + 1); stack.push(u); pos++; } else stack[pos] = u; };
  let pos = 0, s = S.parse(stack[0], '');
  s = Object.assign({}, s, { topic: 'algebra' }); go(s, true);
  s = Object.assign({}, s, { grade: '8' }); go(s, false);
  s = Object.assign({}, s, { topic: 'geometry' }); go(s, true);
  assert.deepStrictEqual(stack, ['', '?topic=algebra&grade=8', '?topic=geometry&grade=8']);
  pos--; let back = S.parse(stack[pos], ''); assert.strictEqual(back.topic, 'algebra'); assert.strictEqual(back.grade, '8');
  pos++; let fwd = S.parse(stack[pos], ''); assert.strictEqual(fwd.topic, 'geometry'); assert.strictEqual(fwd.grade, '8');
  pos = 0; assert.strictEqual(S.view(S.parse(stack[pos], '')), 'none');
});
test('slug matches the template rule (shelf-hub/slug.html)', () => {
  assert.strictEqual(L.slug('criterion B pack'), 'criterion-b-pack');
  assert.strictEqual(L.slug('3-act task'), '3-act-task');
  assert.strictEqual(L.slug(' interdisciplinary unit '), 'interdisciplinary-unit');
});

// ── optional: the real pools from a build ───────
const pub = process.argv[2];
// Both subject pages use the shelf layout (content/subjects/<subject>/_index.md `layout: "shelf-hub"`). After a
// rollback of one page to its old layout it has no shelf config: its build tests are then skipped, not failed.
function built(subject) {
  const page = path.join(pub, 'subjects', subject, 'index.html');
  const htmlS = fs.existsSync(page) ? fs.readFileSync(page, 'utf8') : '';
  if (htmlS.indexOf('data-sp-cfg=') < 0) { console.log('skip built-pool tests: /subjects/' + subject + '/ does not use the shelf layout'); return null; }
  const unesc = (s) => s.replace(/&#34;|&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#43;/g, '+').replace(/&amp;/g, '&');
  const m = htmlS.match(/data-sp-cfg=(?:"([^"]*)"|'([^']*)')/);
  const cfg = JSON.parse(unesc(m[1] || m[2]));
  const src = htmlS.match(/data-sp-src="?([^"' >]*)/)[1];
  const data = JSON.parse(fs.readFileSync(path.join(pub, src), 'utf8'));
  return { cfg: cfg, data: data, R: L.make(cfg), al: { units: data.units, words: data.words } };
}
function commonBuilt(subject, B, review) {
  test('built ' + subject + ' pool: every item is found by its own title', () => {
    const { data, R, al } = B;
    const miss = data.items.filter((x) => x.t.trim().split(/\s+/).length > 1).filter((x) => {
      const r = R.results(data.items, R.parse('?q=' + encodeURIComponent(x.t), ''), al);
      return !Object.values(r.topics[x.k]).some((list) => list.some((y) => y.u === x.u));
    });
    assert.deepStrictEqual(miss.map((x) => x.t), []);
  });
  const cfg = B.cfg, data = B.data, R = B.R, al = B.al;
  const buckets = {};
  review.subjects.filter((s) => s.key === subject).forEach((s) => s.topics.forEach((t) => { if (t.bucket) buckets[t.key] = 1; }));
  test('built ' + subject + ' pool: the same shelf items as the review page', () => {
    const a = data.items.map((x) => x.u).sort(), b = review.items.filter((x) => x.subject === subject && !buckets[x.topic]).map((x) => x.url).sort();
    assert.deepStrictEqual(a, b);
  });
  test('built ' + subject + ' pool: Criterion D count equals the D items of Teach and Assess', () => {
    const r = R.results(data.items, R.parse('?crit=D', ''), al);
    assert.strictEqual(r.total, data.items.filter((x) => x.c !== 'practise' && x.r.indexOf('D') > -1).length);
  });
  test('built ' + subject + ' pool: no empty topic column at any live grade without a nearest grade or the whole column empty', () => {
    cfg.grades.forEach((g) => cfg.topics.forEach((t) => cfg.cols.forEach((c) => {
      const s = R.parse('?topic=' + t.k + '&grade=' + g, ''), r = R.results(data.items, s, al);
      const any = data.items.some((x) => x.k === t.k && x.c === c.k);
      if (!r.topics[t.k][c.k].length && any) assert.ok(R.nearest(data.items, s, t.k, c.k, al), t.k + ' ' + c.k + ' G' + g);
    })));
  });
  test('built ' + subject + ' pool: aliases name only this page\'s topics (others become a subject link)', () => {
    const mine = {}; cfg.topics.forEach((t) => { mine[t.k] = 1; });
    Object.keys(data.units).forEach((k) => data.units[k].forEach((t) => {
      if (t.subject) assert.notStrictEqual(t.subject, subject, k); else assert.ok(mine[t.topic], k + ' -> ' + t.topic);
    }));
  });
}
if (pub) {
  const review = JSON.parse(fs.readFileSync(path.join(pub, 'internal/shelf-review/index.json'), 'utf8'));
  const M = built('mathematics');
  if (M) {
    const data = M.data, R = M.R, al = M.al;
    commonBuilt('mathematics', M, review);
    test('built pool: "Pythagoras" finds the Pythagoras generator first in Practise', () => {
      const r = R.results(data.items, R.parse('?q=Pythagoras', ''), al);
      assert.ok(/pythagoras/i.test(r.topics.geometry.practise[0].t), r.topics.geometry.practise[0].t);
    });
    test('built pool: "rubric" is every Assess item plus the criterion guides', () => {
      const r = R.results(data.items, R.parse('?q=rubric', ''), al);
      assert.strictEqual(r.counts.assess, data.items.filter((x) => x.c === 'assess').length);
      assert.ok(r.links.indexOf('/assessment/criterion-a/') > -1);
    });
    test('built pool: "ratio and proportion" lands on Fractions and ratio', () => {
      const r = R.results(data.items, R.parse('?q=ratio+and+proportion', ''), al);
      const top = Object.keys(r.perTopic).sort((a, b) => r.perTopic[b] - r.perTopic[a])[0];
      assert.strictEqual(top, 'fractions-ratio');
      assert.ok(r.perTopic['fractions-ratio'] >= 0.8 * r.total, JSON.stringify(r.perTopic));
    });
  }
  const Sc = built('science');
  if (Sc) {
    const data = Sc.data, R = Sc.R, al = Sc.al;
    commonBuilt('science', Sc, review);
    test('built science pool: "forces" finds forces items (not the whole pool), mostly Physics', () => {
      const r = R.results(data.items, R.parse('?q=forces', ''), al);
      assert.ok(r.total > 0 && r.total < data.items.length / 2, r.total + ' of ' + data.items.length);
      assert.ok(r.perTopic.physics >= r.total / 2, JSON.stringify(r.perTopic));
    });
    test('built science pool: "lab report" finds the marked lab report; criterion C links the science guide', () => {
      const r = R.results(data.items, R.parse('?q=lab+report', ''), al);
      assert.ok(r.total > 0);
      const c = R.results(data.items, R.parse('?q=criterion+c', ''), al);
      assert.ok(c.links.indexOf('/blog/myp-science-criterion-c-complete-guide/') > -1, JSON.stringify(c.links));
      assert.strictEqual(c.links.indexOf('/assessment/criterion-c/'), -1);
    });
    test('built science pool: #labs lists every virtual lab', () => {
      const r = R.results(data.items, R.parse('', '#labs'), al);
      assert.strictEqual(r.total, data.items.filter((x) => x.y === 'lab').length);
      assert.ok(r.total > 20);
    });
    test('built science pool: "algebra" offers the Mathematics page', () => {
      assert.ok(R.search(data.items, 'algebra', al).others.indexOf('mathematics') > -1);
    });
  }
}

console.log('\n' + (count - failures) + '/' + count + ' passed');
if (failures) process.exit(1);
