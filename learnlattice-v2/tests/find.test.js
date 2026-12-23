/* node tests/find.test.js [PUBLIC_DIR]: the rules behind /resources/ (static/js/find.js). With a built index it also runs teachers' choices. */
const assert = require('assert'), fs = require('fs'), path = require('path');
const F = require('../static/js/find.js'), S = require('../static/js/search.js');
const R = [
  ['Cells Test', '/r/cells/', 'Summative Task', 'Biology|Science', '7|8', 'A test.', 'Criterion A'],
  ['Osmosis', '/labs/osmosis/', 'Virtual lab', 'Biology|Science', '8|9', 'Potato.', 'Criterion B'],
  ['Fractions', '/w/fractions/', 'Worksheet generator', 'Mathematics', '6|7', 'Fractions.', 'worksheets'],
  ['Pond', '/r/pond/', 'Investigation', 'Ecology|Science', '7', 'Count species.', 'Criterion C'],
  ['Why fractions matter', '/blog/f/', 'Blog post', 'Mathematics', '', 'A post.', ''],
  ['Moon', '/r/moon/', 'Game', 'Space Science|Science', '6', 'Moon phases.', '', 'moon game'],
].map(S.prep);
const go = q => F.results(S, R, F.parse(q)).hits.map(i => i.url);
assert.deepStrictEqual(go('?grade=7&subject=Biology'), ['/r/pond/', '/r/cells/']);           // Ecology counts as Biology; types are mixed
assert.deepStrictEqual(go('?subject=Mathematics'), ['/w/fractions/']);                          // guides stay out until you type
assert.deepStrictEqual(go('?q=fractions').sort(), ['/blog/f/', '/w/fractions/']);
assert.deepStrictEqual(go('?subject=Earth+and+space'), ['/r/moon/']);
assert.deepStrictEqual(go('?need=lab&grade=9'), ['/labs/osmosis/']);
assert.deepStrictEqual(go('?subject=Science').length, 4);
// old links from /browse/ and /search/
assert.deepStrictEqual(F.parse('?grade=Grade+8&criterion=Criterion+B&subject=Space+Science&q=x'), { q: 'x', subject: 'Earth and space', grade: '8', need: '', crit: 'B', type: '' });
assert.strictEqual(F.parse('?criterion=B').crit, 'B');
for (const q of ['', '?q=a+b&subject=Physics&grade=8&need=lab&crit=B&type=Game']) assert.strictEqual(F.url(F.parse(q)), q);
assert.strictEqual(F.count(S, R, F.parse('?grade=7'), 'need', 'assess'), 1);
assert.strictEqual(F.on(F.parse('')), false);
// a grade page: its own grade is not a filter of the reader's and stays out of the address
const lock = F.parse('?need=lab'); lock.grade = '9';
assert.strictEqual(F.url(lock, '9'), '?need=lab'); assert.strictEqual(F.on(lock, '9'), true);
lock.need = ''; assert.strictEqual(F.on(lock, '9'), false); assert.strictEqual(F.on(lock), true); assert.strictEqual(F.url(lock, '9'), '');
let built = 0; const dir = process.argv[2];
if (dir) {
  const items = JSON.parse(fs.readFileSync(path.join(dir, 'index.json'))).p.map(S.prep), run = q => F.results(S, items, F.parse(q)).hits;
  const types = new Set(items.map(i => i.type)), known = new Set([...Object.keys(F.NEED), 'Blog post', 'Page', 'Hub', 'Subject hub', 'Student tool', 'Key concept', 'Global context', 'Grade', 'Unit plan', 'Resource']);
  for (const t of types) assert.ok(known.has(t), 'new type "' + t + '": give it a need in static/js/find.js');
  for (const s of ['Mathematics', 'Biology', 'Chemistry', 'Physics', 'Earth and space']) for (const g of [6, 7, 8, 9]) { built++; assert.ok(run('?subject=' + s.replace(/ /g, '+') + '&grade=' + g).length > 2, s + ' Grade ' + g); }
  for (const [q, u] of [['grade calculator', '/blog/myp-grade-boundaries-calculator/'], ['cells test', '/resources/cells-test-criterion-a/'], ['photosynthesis', '/labs/photosynthesis/'], ['quadratics', '/worksheets/algebra/quadratics/']]) { built++; assert.strictEqual(run('?q=' + q.replace(/ /g, '+'))[0].url, u, q); }
}
console.log('find: rules OK' + (dir ? ', ' + built + ' built searches OK' : ''));
