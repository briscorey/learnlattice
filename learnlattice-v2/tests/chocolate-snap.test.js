/* node tests/chocolate-snap.test.js: the bar model behind /resources/the-chocolate-bar-problem/ */
const assert = require('assert');
const M = require('../static/js/chocolate-snap.js');
let n = 0;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (let rows = 1; rows <= 6; rows++) for (let cols = 1; cols <= 8; cols++) for (let go = 0; go < 6; go++) {
  let t = M.leaf(0, 0, cols, rows), snaps = 0, m;
  while ((m = M.moves(t)).length) {
    t = M.snap(t, ...m[Math.floor(rnd() * m.length)]); snaps++;
    const L = M.leaves(t), at = M.place(t, 0, 0, {}), s = M.size(t);
    assert.strictEqual(L.length, snaps + 1);                                           // pieces = snaps + 1
    assert.strictEqual(L.reduce((a, l) => a + l.w * l.h, 0), rows * cols);             // no square lost
    assert.ok(s[0] <= cols + (cols - 1) * M.GAP + 1e-9 && s[1] <= rows + (rows - 1) * M.GAP + 1e-9, 'fits the drawing');
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {        // no two pieces overlap
      const a = L[i], b = L[j], p = at[a.r + ',' + a.c], q = at[b.r + ',' + b.c];
      assert.ok(p[0] + a.w <= q[0] + 1e-9 || q[0] + b.w <= p[0] + 1e-9 || p[1] + a.h <= q[1] + 1e-9 || q[1] + b.h <= p[1] + 1e-9);
    }
    n++;
  }
  assert.strictEqual(snaps, rows * cols - 1);                                          // always one less than the squares
}
assert.strictEqual(M.snap(M.leaf(0, 0, 3, 2), 0, 0, 'v', 3), null);
assert.strictEqual(M.snap(M.leaf(0, 0, 3, 2), 1, 0, 'v', 1), null);
console.log('chocolate-snap: ' + n + ' snaps checked, every bar took rows x columns - 1');
