// Tests for the shared home-language preference (static/js/eal-lang.js) and the size of the EAL scripts.
// Run: node tests/eal-lang.test.js
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const ROOT = path.join(__dirname, '..');
const LANG_JS = fs.readFileSync(path.join(ROOT, 'static/js/eal-lang.js'), 'utf8');
const TIPS_JS = fs.readFileSync(path.join(ROOT, 'static/js/eal-tips.js'), 'utf8');
let failures = 0;
function test(name, fn) {
  try { fn(); console.log('ok   ' + name); } catch (e) { failures++; console.log('FAIL ' + name + '\n     ' + e.message); }
}

// a tiny DOM: <html> attributes, switch buttons, click and storage listeners
function env(storage) {
  const attrs = {};
  const buttons = ['off', 'zh_hans', 'zh_hant', 'ko', 'ja'].map((l) => {
    const b = { a: { 'data-lang': l } };
    b.getAttribute = (k) => b.a[k];
    b.setAttribute = (k, v) => { b.a[k] = String(v); };
    b.closest = () => b;
    return b;
  });
  const listeners = {};
  const document = {
    readyState: 'complete',
    documentElement: { setAttribute: (k, v) => { attrs[k] = v; } },
    querySelectorAll: () => buttons,
    addEventListener: (t, f) => { (listeners['doc:' + t] = listeners['doc:' + t] || []).push(f); }
  };
  const window = { addEventListener: (t, f) => { (listeners['win:' + t] = listeners['win:' + t] || []).push(f); } };
  if (storage !== undefined) Object.defineProperty(window, 'localStorage', { get: storage });
  const ctx = { window, document };
  vm.createContext(ctx);
  vm.runInContext(LANG_JS, ctx);
  return { L: window.LLEal, attrs, buttons, listeners, click: (b) => listeners['doc:click'].forEach((f) => f({ target: b })) };
}
function memStore(init) {
  const m = Object.assign({}, init);
  const s = { getItem: (k) => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, m };
  return () => s;
}

test('defaults to off and marks <html data-eal-lang>', () => {
  const e = env(memStore());
  assert.strictEqual(e.L.getLang(), 'off');
  assert.strictEqual(e.attrs['data-eal-lang'], 'off');
  assert.strictEqual(e.buttons[0].a['aria-pressed'], 'true');
});

test('reads and writes localStorage ll-eal-lang', () => {
  const st = memStore({ 'll-eal-lang': 'ko' });
  const e = env(st);
  assert.strictEqual(e.L.getLang(), 'ko');
  e.L.setLang('ja');
  assert.strictEqual(st().m['ll-eal-lang'], 'ja');
  assert.strictEqual(e.attrs['data-eal-lang'], 'ja');
  assert.deepStrictEqual(e.buttons.map((b) => b.a['aria-pressed']), ['false', 'false', 'false', 'false', 'true']);
});

test('ignores unknown stored and requested values', () => {
  const e = env(memStore({ 'll-eal-lang': 'fr' }));
  assert.strictEqual(e.L.getLang(), 'off');
  e.L.setLang('<script>');
  assert.strictEqual(e.L.getLang(), 'off');
});

test('onChange fires once per real change, with the code', () => {
  const e = env(memStore());
  const seen = [];
  e.L.onChange((c) => seen.push(c));
  e.L.setLang('zh_hans'); e.L.setLang('zh_hans'); e.L.setLang('off');
  assert.deepStrictEqual(seen, ['zh_hans', 'off']);
});

test('a throwing callback does not stop the others', () => {
  const e = env(memStore());
  const seen = [];
  e.L.onChange(() => { throw new Error('x'); });
  e.L.onChange((c) => seen.push(c));
  e.L.setLang('ko');
  assert.deepStrictEqual(seen, ['ko']);
});

test('works when localStorage throws (private mode, blocked storage)', () => {
  const e = env(() => { throw new Error('SecurityError'); });
  assert.strictEqual(e.L.getLang(), 'off');
  e.L.setLang('zh_hant');
  assert.strictEqual(e.L.getLang(), 'zh_hant');
});

test('clicking a switch button sets the language', () => {
  const e = env(memStore());
  e.click(e.buttons[3]);
  assert.strictEqual(e.L.getLang(), 'ko');
});

test('storage event from another tab syncs the choice', () => {
  const st = memStore();
  const e = env(st);
  const seen = [];
  e.L.onChange((c) => seen.push(c));
  st().setItem('ll-eal-lang', 'ja');
  e.listeners['win:storage'].forEach((f) => f({ key: 'll-eal-lang' }));
  assert.deepStrictEqual(seen, ['ja']);
});

test('LANGS carry BCP 47 tags for lang attributes', () => {
  const e = env(memStore());
  assert.deepStrictEqual(Object.keys(e.L.LANGS), ['zh_hans', 'zh_hant', 'ko', 'ja']);
  assert.deepStrictEqual(Object.values(e.L.LANGS).map((x) => x.tag), ['zh-Hans', 'zh-Hant', 'ko', 'ja']);
});

test('script sizes stay small (unminified): eal-lang.js <= 4 KB, eal-tips.js <= 14 KB', () => {
  assert.ok(LANG_JS.length <= 4 * 1024, 'eal-lang.js is ' + LANG_JS.length + ' bytes');
  assert.ok(Buffer.byteLength(TIPS_JS) <= 14 * 1024, 'eal-tips.js is ' + Buffer.byteLength(TIPS_JS) + ' bytes');
});

test('no third-party requests: the only fetch is the same-origin word file, no XHR, no external URL', () => {
  for (const [name, src] of [['eal-lang.js', LANG_JS], ['eal-tips.js', TIPS_JS]]) {
    assert.ok(!/https?:\/\//.test(src.replace(/http:\/\/www\.w3\.org\/2000\/svg/g, '')), name + ' has an absolute URL');
    assert.ok(!/XMLHttpRequest|sendBeacon|WebSocket|import\(/.test(src), name + ' opens another connection');
  }
  assert.strictEqual((TIPS_JS.match(/fetch\(/g) || []).length, 1);
  assert.ok(/fetch\(G\.u\)/.test(TIPS_JS));
});

if (failures) { console.log(failures + ' failure(s)'); process.exit(1); }
console.log('eal-lang: all tests passed');
