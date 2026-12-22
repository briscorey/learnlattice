/* node tests/grade-calculator.test.js: the model behind /blog/myp-grade-boundaries-calculator/ */
const assert = require('assert'), fs = require('fs'), path = require('path');
const M = require('../static/js/grade-calculator.js');
const B = { 1: [1, 5], 2: [6, 9], 3: [10, 14], 4: [15, 18], 5: [19, 23], 6: [24, 27], 7: [28, 32] };
assert.strictEqual(M.grade(0), 0);
for (const g in B) for (let t = B[g][0]; t <= B[g][1]; t++) { assert.strictEqual(M.grade(t), +g); assert.strictEqual(M.toNext(t), +g === 7 ? 0 : B[+g + 1][0] - t); }
// the numbers quoted in the post
let all = 0, edge = 0, up = 0, low7 = 9, low6 = 9;
for (let a = 1; a < 9; a++) for (let b = 1; b < 9; b++) for (let c = 1; c < 9; c++) for (let d = 1; d < 9; d++) {
  const t = a + b + c + d, g = M.grade(t); all++;
  const u = t < 32 && M.grade(t + 1) !== g, dn = M.grade(t - 1) !== g; if (u) up++; if (u || dn) edge++;
  if (g === 7) low7 = Math.min(low7, a, b, c, d); if (g === 6) low6 = Math.min(low6, a, b, c, d);
}
assert.deepStrictEqual([all, edge, low7, low6], [4096, 1820, 4, 1]);
const post = fs.readFileSync(path.join(__dirname, '../content/blog/myp-grade-boundaries-calculator.md'), 'utf8');
for (const s of ['4,096', '1,820', '44%', '28–32', '24–27', '19–23', '15–18', '10–14', '6–9', '1–5']) assert.ok(post.includes(s), 'the post no longer says ' + s);
// pasted lists
let r = M.parse('Name,A,B,C,D\nKim, Mina,6,5,7,6\nLee\t4\t4\t-\t5\n\nPat 8 8 8 4\nBad,9,5,5,5\nshort,1');
assert.deepStrictEqual(r.rows.map(x => [x.name, x.total, x.grade, x.missing]), [['Kim Mina', 24, 6, ''], ['Lee', null, null, 'C'], ['Pat', 28, 7, '']]);
assert.deepStrictEqual(r.bad, [6, 7]);
assert.strictEqual(M.parse('6,5,7,6').rows[0].name, 'Student 1');
console.log('grade-calculator: 33 totals, 4096 combinations and pasted lists checked');
