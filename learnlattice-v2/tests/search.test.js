// Site search (static/js/search.js): word matching, query parsing and ranking (audit FUN-01, FUN-02).
// Run: node tests/search.test.js [PUBLIC_DIR]
//   Part 1 always runs, on a small fixed index.
//   Part 2 runs the teacher queries against a built index: PUBLIC_DIR/index.json (default public/, or set
//   SEARCH_INDEX to a file). With no built index it says so and exits 1, so CI cannot pass it by accident;
//   pass --unit-only to run part 1 alone.
const fs = require('fs');
const path = require('path');
const S = require(path.join(__dirname, '../static/js/search.js'));
let pass = 0, fail = 0;
function ok(cond, msg) { if (cond) pass++; else { fail++; console.log('FAIL', msg); } }
const top = (items, q, n) => (S.rank(items, q) || []).slice(0, n || 1).map(h => h.it.url);

// ── Part 1: unit checks on a fixed index ──
const rows = [
  ['Granite or Basalt? Rock Identification', '/r/granite/', 'Lab Activity', 'Earth Science|Science', '7', 'Identify basalt and granite by grain size.', 'Rocks Criterion C'],
  ['Reading Every Baby’s Genome: Criterion D', '/r/genome/', 'Summative Task', 'Biology', '9', 'Ethics of genome screening.', 'Criterion D Genetics'],
  ['The Bouncing Ball: MYP Criterion B (Grades 7–8)', '/r/ball/', 'Summative Task', 'Physics|Science', '7|8', 'Design an investigation.', 'Criterion B Energy'],
  ['Criterion B: Investigating Patterns', '/assessment/criterion-b/', 'Rubric guide', '', '', 'Plain-language rubric.', 'Criterion B rubric assessment marking'],
  ['Healthy Meals and Real Data', '/r/meals/', 'Investigation', 'Mathematics', '6', 'A real-world survey of meal choices.', 'Statistics Health'],
  ['Cells: EAL Word Bank and Word Mat', '/eal/cells/', 'EAL unit', 'Science|Biology', '7|8', 'EAL vocabulary for cells.', 'EAL ELL vocabulary word bank'],
  ['Osmosis in Potato', '/labs/osmosis/', 'Virtual lab', 'Biology|Science', '8|9', 'Weigh potato cylinders in sugar solutions.', 'osmosis Criterion B Criterion C experiment'],
  ['Osmosis in Potato Cells: Investigation Pack', '/r/osmosis-pack/', 'Investigation Pack', 'Biology', '8', 'Potato cylinders in six solutions.', 'Osmosis Cells Criterion C'],
  ['Photosynthesis and Light', '/labs/photosynthesis/', 'Virtual lab', 'Biology|Science', '7|8', 'Count oxygen bubbles from pondweed.', 'photosynthesis Criterion B experiment'],
  ['Friction on Different Surfaces', '/labs/friction/', 'Virtual lab', 'Physics|Science', '6|7', 'Pull a block over surfaces.', 'forces experiment practical'],
  ['Pythagoras Worksheet Generator (Free, with Answers)', '/worksheets/geometry/pythagoras/', 'Worksheet generator', 'Mathematics', '8|9|10', 'Find a missing side.', 'Geometry Pythagoras worksheets printable answers'],
  ['Pythagoras’ theorem', '/worked-examples/pythagoras.html', 'Worked example', 'Mathematics', '', 'Finding a missing side', 'Geometry students step by step'],
];
const items = rows.map(S.prep);

ok(S.parse('criterion B').crit === 'B' && S.parse('criterion B').toks.length === 0, 'criterion B is a filter, not two words');
ok(S.parse('Criteria B and D').crit === 'BD', 'criteria B and D gives both letters');
ok(S.parse('grade 8 forces').grade === '8' && S.parse('grade 8 forces').toks.join() === 'force', 'grade 8 is a filter; forces is stemmed');
ok(S.parse('the labs').toks.join() === 'lab', 'stop words dropped, plural s ignored');
ok(S.parse('grade 10 functions').grade === '10' && S.parse('g10 functions').grade === '10' && S.parse('g7').grade === '7', 'grade 10 and the g10 shorthand are grade filters');
ok(S.gradeLabel('8|9|10') === 'Grades 8–10' && S.gradeLabel('10|8|9') === 'Grades 8–10' && S.gradeLabel('9') === 'Grade 9' && S.gradeLabel('') === '', 'grade labels read whole numbers, sorted by number');
ok(S.prep(['T', '/t/', 'Page', '', '8|9|10', '', '']).grades.join() === '8,9,10', 'grades field "8|9|10" -> ["8","9","10"]');
ok(S.icon('Exam Practice').includes('#stopwatch'), 'the Exam Practice type has its stopwatch icon');
ok(S.crits('Water Quality IDU: MYP Criteria B, C and D') === 'BCD', 'criterion letters read from "Criteria B, C and D"');
ok(S.crits('Criterion A: Knowing') === 'A' && S.crits('criteria assessed') === '', 'criterion letters need a capital letter');
ok(S.rank(items, '') === null && S.rank(items, '   ') === null, 'empty query gives no ranking');

// FUN-02: no substring matches inside words
ok(!top(items, 'eal', 20).includes('/r/meals/'), '"eal" does not find "real", "meal" or "health"');
ok(top(items, 'eal')[0] === '/eal/cells/', '"eal" finds the EAL unit');
ok(!top(items, 'b', 20).includes('/r/granite/'), '"b" does not find "basalt"');
ok(top(items, 'b', 20).every(u => ['/r/ball/', '/assessment/criterion-b/', '/labs/osmosis/', '/labs/photosynthesis/'].includes(u)), '"b" only matches the whole token (Criterion B)');
const cb = top(items, 'criterion B', 20);
ok(!cb.includes('/r/genome/') && !cb.includes('/r/granite/'), '"criterion B" never returns Criterion C or D pages');
ok(cb[0] === '/assessment/criterion-b/' && cb[1] === '/r/ball/', '"criterion B": exact title first, then a title naming Criterion B, then tagged pages');
ok(top(items, 'photo')[0] === '/labs/photosynthesis/', 'a 3+ letter word matches the start of a word');
ok(top(items, 'ph', 5).length === 0, 'two letters never match part of a word');
ok(top(items, 'labs')[0] && S.rank(items, 'labs').every(h => /\blab\b/i.test(h.it.type)), '"labs" matches the lab types (plural ignored)');
ok(top(items, 'osmosis')[0] === '/labs/osmosis/', 'osmosis: the lab ranks above the pack (type tie-break)');
ok(top(items, 'photosynthesis lab')[0] === '/labs/photosynthesis/' && top(items, 'photosynthesis lab', 5).length === 1, 'photosynthesis lab: only the lab, not other labs');
ok(top(items, 'pythagoras worksheet')[0] === '/worksheets/geometry/pythagoras/', 'pythagoras worksheet: the generator');
ok(top(items, 'Osmosis in Potato')[0] === '/labs/osmosis/' && S.rank(items, 'Osmosis in Potato')[0].s >= 1000, 'an exact title ranks first');
ok(top(items, 'grade 6 forces', 5).join() === '/labs/friction/', 'grade filter keeps only pages for that grade');
ok(top(items, 'grade 10 pythagoras', 5).join() === '/worksheets/geometry/pythagoras/' && S.rank(items, Object.assign(S.parse('pythagoras'), { grade: '1' })).length === 0, 'grade 10 filter matches "10" as a whole grade, never "1"');
const partial = S.rank(items, 'osmosis volcano');
ok(partial.partial && partial[0].it.url === '/labs/osmosis/', 'when no page has every word, the best partial matches are shown and flagged');
ok(S.mark('Osmosis in potato', ['osmosi']) === '<mark>Osmosis</mark> in potato', 'highlighting marks the whole word');
ok(S.mark('<b>', ['b']) === '&lt;b&gt;', 'highlighting escapes HTML first');

// ── Part 2: the teacher queries on the built index ──
const args = process.argv.slice(2);
if (args.includes('--unit-only')) return finish();
const pub = args.find(a => !a.startsWith('--')) || path.join(__dirname, '../public');
const idxFile = process.env.SEARCH_INDEX || path.join(pub, 'index.json');
if (!fs.existsSync(idxFile)) {
  console.log('No built index at ' + idxFile + ': run hugo first, pass PUBLIC_DIR, or use --unit-only.');
  fail++;
  return finish();
}
const idx = JSON.parse(fs.readFileSync(idxFile, 'utf8'));
ok(idx.v === 3 && Array.isArray(idx.p), 'index.json is the compact v3 format');
const all = idx.p.map(S.prep);
const urls = new Set(all.map(i => i.url));
const types = new Set(all.map(i => i.type));

// FUN-01: every indexable page type is in the index
for (const t of ['Virtual lab', 'Worksheet generator', 'EAL unit', 'EAL support', 'Explainer', 'Worked example', 'Interactive', 'Game', 'Grade', 'Subject hub', 'Rubric guide', 'Student tool', 'Blog post', 'Hub'])
  ok(types.has(t), 'index has type ' + t);
// Exam Practice (resource type, Grade 10): checked once a page of that type exists
ok(all.filter(i => i.type === 'Exam Practice').every(i => i.grades.length), 'Exam Practice pages (when any exist) carry their grades');
for (const u of ['/labs/', '/labs/osmosis/', '/worksheets/', '/worksheets/geometry/', '/worksheets/geometry/pythagoras/', '/eal/', '/eal/cells/',
  '/understand/cells/', '/worked-examples/pythagoras.html', '/year-levels/grade-7/', '/subjects/physics/', '/games/', '/students/help/'])
  ok(urls.has(u), 'index has ' + u);
ok(all.filter(i => i.type === 'Virtual lab').length >= 40, 'all virtual labs are indexed');
ok(all.filter(i => i.type === 'Worksheet generator').length >= 20, 'all worksheet generators are indexed');
ok(!all.some(i => /\/online\/$|\/review\/|thanks/.test(i.url)), 'no online twins, review queue or thank-you pages');
ok(all.every(i => i.title && i.url && i.type), 'every row has a title, URL and type');
ok(all.every(i => i.desc.length <= 121), 'summaries are short');
ok(idx.p.every(r => /^(\d+(\|\d+)*)?$/.test(r[4])), 'grades are whole numbers joined by "|" ("8|9|10")');
ok(idx.p.every(r => { const g = r[4] ? r[4].split('|').map(Number) : []; return g.every((n, k) => n >= 6 && n <= 12 && (!k || n > g[k - 1])); }), 'grades are school grades, ascending, no repeats');
ok(!all.some(i => i.url.startsWith('/year-levels/myp-year-')), 'no /year-levels/myp-year-N/ term page is indexed');
ok((all.find(i => i.url === '/year-levels/') || { grades: [] }).grades.length >= 4, 'the grades hub carries the site grade range');
ok(!all.some(i => /&#\d+;|&lt;|&amp;/.test(i.title + i.desc)), 'no HTML entities in titles or summaries');
ok(fs.statSync(idxFile).size < 200 * 1024, 'index.json stays under 200 KB raw');

// The teacher queries from the audit (functional.md FUN-01, FUN-02) and a few more, with the page that must come first
// (or be in the top N).
const teacher = [
  ['osmosis', '/labs/osmosis/', 1],
  ['pythagoras', '/worksheets/geometry/pythagoras/', 1],
  ['percentages worksheet', '/worksheets/number/percentages/', 1],
  ['photosynthesis lab', '/labs/photosynthesis/', 1],
  ['EAL chemistry', '/eal/chemical-reactions/', 4],
  ['criterion B', '/assessment/criterion-b/', 1],
  ['eal', '/eal/', 2],
  ['density lab', '/labs/density/', 1],
  ['fractions game', '/resources/fraction-fighter-game/', 1],
  ['grade 7', '/year-levels/grade-7/', 1],
  ['worked example density', '/worked-examples/calculating-density.html', 1],
  ['particles explainer', '/understand/particles-and-states/', 1],
  // words the pages do not use (WORDS in search.js), and small spelling mistakes
  ['slope', '/worksheets/algebra/straight-line-graphs/', 1],
  ['surds', '/resources/the-number-that-broke-mathematics/', 1],
  ['bonding', '/worksheets/science/chemistry/atomic-structure/', 3],
  ['ESL', '/eal/', 1],
  ['integers', '/worksheets/number/negative-numbers/', 2],
  ['distributive property', '/worksheets/algebra/expanding-brackets/', 1],
  ['exponents', '/resources/understand-index-laws/', 1],
  ['scientific notation', '/worksheets/number/standard-form/', 1],
  ['jeopardy', '/games/question-board/', 1],
  ['sohcahtoa', '/worksheets/geometry/trigonometry/', 1],
  ['homework', '/worksheets/', 1],
  ['6th grade math', '/year-levels/grade-6/', 1],
  ['games', '/games/', 1],
  ['cell explorer', '/resources/cell-explorer-game/', 1],
  ['newtons first law', '/comics/do-moving-things-need-a-push/', 1],
  ['seasons', '/comics/why-is-summer-hot/', 1],
  ['comparing decimals', '/comics/longer-is-not-bigger/', 1],
  ['light unit', '/sequences/light-unit/', 1],
  ['scheme of work forces', '/sequences/forces-unit/', 1],
  ['forces chinese', '/eal/forces-and-motion/', 3],
  ['forces unit', '/sequences/forces-unit/', 1],
  ['electricity unit', '/sequences/electricity-unit/', 1],
  ['cells unit', '/sequences/cells-unit/', 1],
  ['genetics unit', '/sequences/genetics-unit/', 1],
  ['strawberry dna', '/resources/what-is-dna-strawberry-extraction/', 1],
  ['reactions unit', '/sequences/reactions-unit/', 1],
  ['acids unit', '/sequences/acids-unit/', 1],
  ['moles unit', '/sequences/moles-unit/', 1],
  ['moles worksheet', '/worksheets/science/chemistry/moles/', 1],
  ['baking soda', '/resources/the-baking-soda-mystery/', 2],
  ['waves unit', '/sequences/waves-unit/', 1],
  ['speed of sound', '/resources/catch-the-speed-of-sound/', 2],
  ['waves test', '/resources/the-waves-test-criterion-a/', 2],
  ['homeostasis unit', '/sequences/body-control-unit/', 1],
  ['climate unit', '/sequences/climate-unit/', 1],
  ['energy and heat unit', '/sequences/energy-unit/', 1],
  ['heat transfer unit', '/sequences/energy-unit/', 3],
  ['energy and heat test', '/resources/the-energy-and-heat-test-criterion-a/', 2],
  ['ice in a jumper', '/resources/ice-in-a-jumper-criterion-c/', 1],
  ['snowman coat', '/comics/will-a-coat-melt-the-snowman/', 1],
  ['body systems unit', '/sequences/body-unit/', 1],
  ['digestion unit', '/sequences/body-unit/', 2],
  ['body at work test', '/resources/the-body-at-work-test-criterion-a/', 2],
  ['blood bus', '/resources/the-blood-bus-criterion-d/', 1],
  ['is blood blue', '/comics/is-your-blood-blue-inside/', 1],
  ['particles unit', '/sequences/particles-unit/', 1],
  ['atoms unit', '/sequences/atoms-unit/', 1],
  ['periodic table unit', '/sequences/atoms-unit/', 1],
  ['atoms test', '/resources/the-atoms-test-criterion-a/', 3],
  ['helium balloons', '/resources/balloons-or-brain-scans-criterion-d/', 2],
  ['atoms are empty space', '/comics/why-dont-we-fall-through-the-floor/', 2],
  ['separating mixtures unit plan', '/sequences/particles-unit/', 1],
  ['compressing gases syringe', '/resources/the-squash-test/', 2],
  ['can you filter salt water', '/comics/can-a-filter-take-the-salt-out-of-the-sea/', 2],
  ['ecosystems unit', '/sequences/ecosystems-unit/', 1],
  ['space unit', '/sequences/space-unit/', 1],
  ['rocks unit', '/sequences/rocks-unit/', 1],
  ['plate tectonics unit', '/sequences/rocks-unit/', 1],
  ['rocks test', '/resources/the-rocks-and-plates-test-criterion-a/', 3],
  ['living near a volcano', '/resources/the-town-under-the-volcano-criterion-d/', 3],
  ['is the mantle liquid', '/comics/is-there-a-sea-of-lava-under-your-feet/', 1],
  ['space test', '/resources/space-test-criterion-a/', 3],
  ['10 percent rule activity', '/resources/the-leaky-food-chain/', 2],
  ['predator and prey comic', '/comics/are-rabbits-better-off-without-foxes/', 2],
  ['greenhouse effect experiment', '/resources/two-bottles-and-a-lamp/', 2],
  ['climate test', '/resources/the-climate-test-criterion-a/', 3],
  ['sweating experiment', '/resources/why-sweat-works/', 2],
  ['kidney practical', '/resources/mystery-samples-kidneys/', 2],
  ['homeostasis test', '/resources/the-body-control-test-criterion-a/', 3],
  ['acids and alkalis worksheet', '/worksheets/science/chemistry/acids-and-alkalis/', 1],
  ['acids and alkalis test', '/resources/acids-and-alkalis-test-criterion-a/', 3],
  ['copper sulfate crystals', '/resources/make-a-salt-blue-crystals/', 3],
  ['acid rain', '/resources/lime-for-the-lakes-criterion-d/', 3],
  ['fractions unit', '/sequences/fractions-unit/', 1],
  ['statistics unit', '/sequences/statistics-unit/', 1],
  ['transformations unit', '/sequences/transformations-unit/', 1],
  ['quadratics unit', '/sequences/quadratics-unit/', 1],
  ['trigonometry unit', '/sequences/trigonometry-unit/', 1],
  ['probability unit', '/sequences/probability-unit/', 1],
  ['ratio unit', '/sequences/ratio-unit/', 1],
  ['area unit', '/sequences/area-unit/', 1],
  ['angles unit', '/sequences/angles-unit/', 1],
  ['powers unit', '/sequences/powers-unit/', 1],
  ['powers and roots test', '/resources/the-powers-and-roots-test-criterion-a/', 2],
  ['museum wall', '/resources/the-museum-wall-criterion-c/', 1],
  ['strong password', '/resources/the-strong-password-criterion-d/', 1],
  ['powers comic', '/comics/is-two-cubed-the-same-as-two-times-three/', 2],
  ['angles test', '/resources/angles-and-shapes-test-criterion-a/', 3],
  ['robot pen', '/resources/the-robot-pen-criterion-c/', 1],
  ['safe ladder', '/resources/the-safe-ladder-criterion-d/', 1],
  ['angles comic', '/comics/do-longer-lines-make-a-bigger-angle/', 2],
  ['negative numbers unit', '/sequences/numbers-unit/', 1],
  ['factors and multiples unit', '/sequences/numbers-unit/', 2],
  ['numbers test', '/resources/the-numbers-test-criterion-a/', 3],
  ['prime numbers comic', '/comics/do-bigger-numbers-have-more-factors/', 2],
  ['star maker', '/resources/the-star-maker-criterion-b/', 1],
  ['straight-line graphs unit', '/sequences/graphs-unit/', 1],
  ['straight lines test', '/resources/straight-lines-test-criterion-a/', 2],
  ['distance time graph comic', '/comics/is-that-graph-a-hill/', 3],
  ['area and perimeter test', '/resources/area-test-criterion-a/', 3],
  ['ratio test', '/resources/ratio-test-criterion-a/', 3],
  ['tree diagrams worksheet', '/worksheets/statistics/tree-diagrams/', 1],
  ['conditional probability test', '/resources/chance-test-criterion-a/', 3],
  ['clinometer', '/resources/how-tall-is-your-school-clinometer/', 1],
  ['sine rule', '/worksheets/geometry/trigonometry/', 1],
  ['trigonometry worksheet', '/worksheets/geometry/trigonometry/', 1],
  ['completing the square', '/resources/complete-the-square-with-tiles/', 3],
  ['quadratics', '/worksheets/algebra/quadratics/', 1],
  ['transformations worksheet', '/worksheets/geometry/transformations/', 1],
  ['transformations test', '/resources/transformations-test-criterion-a/', 3],
  ['translate reflect rotate', '/resources/translate-reflect-rotate-follow-one-corner/', 3],
  ['averages test', '/resources/averages-and-graphs-test-criterion-a/', 3],
  ['what is the mean', '/resources/what-is-the-mean-level-the-towers/', 3],
  ['adding fractions paper strips', '/resources/adding-fractions-with-paper-strips/', 1],
  ['percentages bar', '/resources/percentages-on-a-bar/', 3],
  ['balancing equations bricks', '/resources/balancing-equations-with-bricks/', 1],
  ['why are cells small', '/comics/do-big-animals-have-big-cells/', 1],
  ['conductors and insulators', '/resources/conductors-and-insulators-investigation/', 2],
  ['pythagarus', '/worksheets/geometry/pythagoras/', 1],
  ['fotosynthesis', '/labs/photosynthesis/', 1],
  ['photosythesis', '/labs/photosynthesis/', 1],
  ['densty', '/worksheets/science/physics/density/', 1],
  ['equasions', '/worksheets/algebra/solving-equations/', 4],
];
for (const [q, want, n] of teacher) {
  const got = top(all, q, n);
  ok(got.includes(want), `"${q}": ${want} in the top ${n} (got ${got.join(', ') || 'nothing'})`);
}
// "criterion B" lists only pages that name Criterion B
ok((S.rank(all, 'criterion B') || []).every(h => h.it.crit.includes('B')), '"criterion B" returns only Criterion B pages');
// "EAL chemistry" top 4 are all EAL units
ok(top(all, 'EAL chemistry', 4).every(u => u.startsWith('/eal/')), '"EAL chemistry": the top 4 are EAL pages');
ok(S.rank(all, 'pythagarus').read === 'pythagoras' && !S.rank(all, 'pythagoras').read, 'a corrected spelling is named; a right one is not');
ok((S.rank(all, 'xyzzyq') || []).length === 0, 'nonsense still finds nothing');
const GAMES = all.filter(i => i.type === 'Game');
ok(GAMES.every(i => i.subjects.length), 'every game has a subject: ' + GAMES.filter(i => !i.subjects.length).map(i => i.url).join(' '));
ok(all.filter(i => i.url.startsWith('/worksheets/science/')).every(i => i.subjects.includes('Science')), 'science worksheets are listed under Science');
// "b" alone does not flood: only whole-token matches
ok((S.rank(all, 'b') || []).every(h => h.it.tw.includes('b') || h.it.kws.includes('b') || h.it.dw.includes('b') || h.it.yw.includes('b')), '"b" only matches the whole token');
finish();

function finish() {
  console.log(`search: ${pass} passed, ${fail} failed`);
  process.exitCode = fail ? 1 : 0;
}
