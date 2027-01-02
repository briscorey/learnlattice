/* Class results without logins: node tests/class_code.test.js */
const assert = require('assert'), fs = require('fs'), path = require('path');
const C = require('../static/js/class-code.js'), L = require('../static/js/games/engine.js'), W = require('../static/js/worksheets/engine.js');
const dir = path.join(__dirname, '../static/js');
let done = 0; const ok = (name, f) => { f(); done++; console.log('ok ' + name); };
const rnd = L.rng('tests'), states = (base, n) => Array.from({length: n}, () => rnd.int(0, base - 1));

ok('a code gives back exactly the result it was made from', () => {
  for (const base of [3, 5]) for (const n of [5, 6, 8, 10, 12, 15, 20, 30]) for (let i = 0; i < 60; i++) {
    const s = states(base, n), code = C.encode('k' + i, base, s);
    assert.deepStrictEqual(C.decode('k' + i, base, n, code), s);
    assert.deepStrictEqual(C.decode('k' + i, base, n, ' ' + code.toLowerCase().replace(/-/g, ' ')), s);
  }
});
ok('codes are short', () => {
  const len = (b, n) => C.size(b, n).L;
  assert.ok(len(3, 10) <= 6 && len(5, 10) <= 7 && len(3, 30) <= 12, [len(3, 10), len(5, 10), len(3, 30)].join());
});
ok('codes never use letters that look alike', () => { for (let i = 0; i < 400; i++) assert.ok(!/[01ILOU]/.test(C.encode('a', 5, states(5, 10)))); });
ok('two perfect students do not get the same code every time', () => {
  const all = new Set(); for (let i = 0; i < 80; i++) all.add(C.encode('same', 3, Array(10).fill(2)));
  assert.ok(all.size >= 6, all.size);
});
ok('a typing mistake or a code from another quiz is refused', () => {
  let miss = 0, other = 0; const N = 6000;
  for (let i = 0; i < N; i++) {
    const s = states(3, 10), code = C.encode('quiz', 3, s, i).replace(/-/g, ''), at = rnd.int(0, code.length - 1);
    let c; do { c = C.ALPHA[rnd.int(0, 29)]; } while (c === code[at]);
    if (C.decode('quiz', 3, 10, code.slice(0, at) + c + code.slice(at + 1))) miss++;
    if (C.decode('another quiz', 3, 10, code)) other++;
  }
  assert.ok(miss / N < .008, 'typing mistakes read as a result: ' + miss); assert.ok(other / N < .008, 'codes of another quiz: ' + other);
});
ok('names and codes are read in any order', () => {
  const k = 'q', a = C.encode(k, 5, states(5, 10)), b = C.encode(k, 5, states(5, 10)), c = C.encode(k, 5, states(5, 10)), d = C.encode(k, 5, states(5, 10));
  const r = C.read(k, 5, 10, `Amira ${a}\n${b.toLowerCase()}  Ben Otto\n\nChen: ${c.replace('-', ' ')}\nDina\t${d}\nEli K7F-2MPQ\n`);
  assert.deepStrictEqual(r.rows.map(x => x.name), ['Amira', 'Ben Otto', 'Chen', 'Dina']);
  assert.deepStrictEqual(r.bad, ['Eli K7F-2MPQ']);
  assert.strictEqual(C.read(k, 5, 10, `${a}, ${b}, ${c}`).rows.length, 3, 'codes without names on one line');
  assert.strictEqual(C.read(k, 5, 10, `${a}\n${a}`).rows.length, 2, 'equal codes without names are two students');
  const again = C.read(k, 5, 10, `Amira ${a}\nBen ${b}\namira ${c}`).rows;
  assert.deepStrictEqual([again.length, again[0].code], [2, c], 'a new code for the same name replaces the old one');
});
ok('the address of a quiz goes round and comes back', () => {
  for (const s of [{k: 'w', id: 'percentages', seed: 'K7F2M', level: 'gold', n: 12, ver: 'B', mix: '13'}, {k: 't', id: 'body', seed: 'ABCD2', level: 'silver', n: 10, ver: 'A', mix: ''}])
    assert.deepStrictEqual(C.setOf(new URLSearchParams(C.query(s))), s);
  assert.strictEqual(C.setOf(new URLSearchParams('seed=AAAA')), null);
  assert.deepStrictEqual(C.setOf(new URLSearchParams('t=body&seed=<b>&level=x&n=999')), {k: 't', id: 'body', seed: '', level: 'bronze', n: 10, ver: 'A', mix: ''});
  assert.ok(/class=1/.test(C.query({k: 'w', id: 'ratio', seed: 'AAAA', level: 'gold', n: 8, ver: 'A', mix: ''}, true)));
});
ok('every review topic makes the same quiz twice, with one right answer and three different wrong ones', () => {
  for (const f of fs.readdirSync(dir + '/games/packs')) {
    global.window = {LLG: L}; global.LLG = L; require(dir + '/games/packs/' + f);
  }
  const ids = Object.keys(L.packs); assert.ok(ids.length >= 42, ids.length);
  for (const id of ids) for (const level of C.LEVELS) {
    const s = {k: 't', id, seed: 'K7F2M', level, n: 20, ver: 'A', mix: ''}, a = C.questions(L, s), b = C.questions(L, s);
    assert.deepStrictEqual(a, b, id); assert.strictEqual(a.length, 20);
    for (const q of a) { assert.deepStrictEqual(q.opts.map(o => o.v).sort(), [1, 2, 3, 4], id + ': ' + q.q); assert.ok(q.cat, id); }
    assert.ok(new Set(a.map(q => C.plain(q.q) + C.plain(q.pic || ''))).size >= 18, id + ' ' + level + ' repeats questions');
  }
});
ok('the key changes when a question changes', () => {
  const s = {k: 't', id: 'x', seed: 'AAAA', level: 'gold', n: 2, ver: 'A', mix: ''};
  assert.notStrictEqual(C.keyOf(s, ['one', 'two']), C.keyOf(s, ['one', 'too']));
  assert.strictEqual(C.keyOf(s, ['<b>one</b>', 'two']), C.keyOf(s, ['one', 'two']));
});
ok('the numbers on the teacher page', () => {
  const rows = [{name: 'A', s: [1, 1, 2]}, {name: 'B', s: [1, 2, 2]}, {name: 'C', s: [1, 3, 0]}, {name: 'D', s: [1, 2, 1]}];
  const r = C.stats({k: 't'}, rows, 3);
  assert.deepStrictEqual(r.qs.map(q => [q.first, q.mid, q.none]), [[4, 0, 0], [1, 3, 0], [1, 2, 1]]);
  assert.deepStrictEqual([r.qs[1].trap, r.qs[1].trapN, r.hard[2].i], [2, 2, 0]);
  assert.ok(Math.abs(r.mean - 6 / 12) < 1e-9); assert.deepStrictEqual(r.groups.map(g => g.length), [0, 2, 2]);
  const w = C.stats({k: 'w'}, [{name: '', s: [2, 1, 0]}], 3); assert.deepStrictEqual(w.qs.map(q => [q.first, q.mid, q.none]), [[1, 0, 0], [0, 1, 0], [0, 0, 1]]);
});
console.log('class_code: ' + done + ' passed');
