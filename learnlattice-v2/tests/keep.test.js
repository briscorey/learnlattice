/* node tests/keep.test.js: My shelf and the QR code (static/js/keep.js) */
const assert = require('assert'), vm = require('vm'), fs = require('fs'), path = require('path');
const K = require('../static/js/keep.js');
const store = { d: {}, getItem(k) { return this.d[k] || null; }, setItem(k, v) { this.d[k] = v; } };
const a = { u: '/labs/osmosis/', t: 'Osmosis', y: 'Virtual lab' }, b = { u: '/resources/x/', t: 'X', y: 'Task' };
K.write(K.toggle(K.read(store), a), store); K.write(K.toggle(K.read(store), b), store);
assert.deepStrictEqual(K.read(store).map(x => x.u), [b.u, a.u]);                       // newest first
K.write(K.toggle(K.read(store), b), store); assert.deepStrictEqual(K.read(store), [a]); // a second press removes it
for (const bad of ['{', '{"u":1}', '[null,{"u":"//evil.example","t":"x"},{"u":"javascript:1","t":"x"}]']) { store.d['ll-keep'] = bad; assert.deepStrictEqual(K.read(store), []); }
assert.strictEqual(K.clean(Array.from({ length: 99 }, (_, i) => ({ u: '/' + i, t: 't' }))).length, K.MAX);
assert.strictEqual(K.write([a], { setItem() { throw new Error('blocked'); } }), false);
const ctx = {}; vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(__dirname, '../static/js/vendor/qrcode.js'), 'utf8'), ctx);
const q = vm.runInContext("(function(){var q=qrcode(0,'M');q.addData('https://learnlattice.org/labs/osmosis/');q.make();return q})()", ctx);
const s = K.svg(q); assert.ok(q.getModuleCount() >= 25 && s.includes('viewBox="0 0 ' + (q.getModuleCount() + 8)) && s.length > 2000);
assert.strictEqual(K.classroom('https://learnlattice.org/w/?s=A-B&n=12'), 'https://classroom.google.com/share?url=https%3A%2F%2Flearnlattice.org%2Fw%2F%3Fs%3DA-B%26n%3D12');
console.log('keep: shelf and QR code OK');
