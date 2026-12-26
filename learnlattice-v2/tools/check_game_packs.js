#!/usr/bin/env node
/* Checks the class games' question sets: node tools/check_game_packs.js [topic-id ...]. Every fault is printed; exit 1 if any. */
const fs = require('fs'), path = require('path'), dir = path.join(__dirname, '../static/js/games');
const LLG = require(path.join(dir, 'engine.js')); globalThis.LLG = LLG; globalThis.window = {LLG};
const topics = require(path.join(dir, 'topics.js')), want = process.argv.slice(2), ids = want.length ? want : topics.map(t => t.id);
let bad = 0, tot = 0; const say = (id, m) => { bad++; console.log(id + ': ' + m); };
for (const id of ids) {
  const f = path.join(dir, 'packs', id + '.js'); if (!fs.existsSync(f)) { say(id, 'no question set'); continue; }
  try { (0, eval)(fs.readFileSync(f, 'utf8')); } catch (e) { say(id, 'does not load: ' + e.message); continue; }
  const p = LLG.packs[id]; if (!p) { say(id, 'LLG.pack id is wrong'); continue; }
  if (!p.cats || p.cats.length !== 5) say(id, 'needs 5 parts (cats)');
  (p.cats || []).forEach(c => { if (LLG.text(c.name).length > 24) say(id, 'part name over 24 characters: ' + c.name); });
  const cid = (p.cats || []).map(c => c.id), seen = {}, longest = {n: 0, k: 0}, qs = (p.qs || []).slice(), per = {};
  const one = (q, tag) => {
    const T = LLG.text, o = [q.a].concat((q.w || []).map(w => w[0])), t = o.map(T); tot++;
    if (!q.q || !q.a || !q.x) say(id, tag + ' needs q, a and x: ' + JSON.stringify(q).slice(0, 90));
    if ((q.w || []).length !== 3) say(id, tag + ' needs 3 wrong answers: ' + T(q.q || '')); if (new Set(t).size !== t.length) say(id, tag + ' has two equal answers: ' + T(q.q) + ' → ' + t.join(' | '));
    if ((q.w || []).some(w => !w[1])) say(id, tag + ' a wrong answer has no reason: ' + T(q.q));
    if (T(q.q).length > 125) say(id, tag + ' question over 125 characters: ' + T(q.q)); t.forEach(x => { if (x.length > 52) say(id, tag + ' answer over 52 characters: ' + x); });
    [q.q, q.x, ...o, ...(q.w || []).map(w => w[1])].forEach(s => { s = String(s); if (/—/.test(s)) say(id, tag + ' em dash: ' + s); if (/\b(simply|just|easy|obviously)\b/i.test(T(s))) say(id, tag + ' banned word: ' + T(s)); if (/NaN|undefined|Infinity/.test(s)) say(id, tag + ' broken text: ' + s); if (/(^|[\s(=])-\d/.test(T(s))) say(id, tag + ' hyphen used as a minus: ' + T(s)); });
    if (t[0].length > 8) { longest.n++; if (t.slice(1).every(x => x.length < t[0].length)) longest.k++; }
  };
  qs.forEach(q => { if (cid.indexOf(q.c) < 0) say(id, 'unknown part ' + q.c); if (![1, 2, 3].includes(q.l)) say(id, 'level must be 1, 2 or 3'); const k = LLG.text(q.q); if (seen[k]) say(id, 'the same question twice: ' + k); seen[k] = 1; per[q.c + q.l] = (per[q.c + q.l] || 0) + 1; one(q, 'question'); });
  const g = p.gen || {}; Object.keys(g).forEach(c => { if (cid.indexOf(c) < 0) say(id, 'gen for unknown part ' + c); for (const l of [1, 2, 3]) { const d = new Set(); for (let i = 0; i < 300; i++) { const q = g[c](LLG.rng(c + l + '-' + i), l); d.add(LLG.text(q.q)); const b = bad; one(q, 'made (' + c + ', level ' + l + ', ' + i + ')'); if (bad > b + 2) break; } if (d.size < 25) say(id, c + ' level ' + l + ' makes only ' + d.size + ' different questions'); } });
  cid.forEach(c => { if (!g[c]) for (const l of [1, 2, 3]) if ((per[c + l] || 0) < 3) say(id, 'part ' + c + ' level ' + l + ' has ' + (per[c + l] || 0) + ' questions (3 or more needed)'); });
  if (longest.n > 12 && longest.k / longest.n > .38) say(id, 'the right answer is the longest too often: ' + longest.k + ' of ' + longest.n);
  if (!p.words || p.words.length < 12) say(id, 'needs 12 or more words {t, d}'); (p.words || []).forEach(w => { if (!w.t || !w.d || w.d.length > 95) say(id, 'word needs t and a short d: ' + JSON.stringify(w)); else if (w.d.toLowerCase().includes(w.t.toLowerCase())) say(id, 'the meaning gives the word away: ' + w.t); if (w.no && w.no.length !== 4) say(id, 'no: needs 4 words: ' + w.t); });
  console.log((id + '            ').slice(0, 16) + qs.length + ' questions, ' + Object.keys(g).length + ' makers, ' + (p.words || []).length + ' words');
}
console.log(bad ? bad + ' fault(s)' : 'check_game_packs: OK (' + ids.length + ' sets, ' + tot + ' questions tried)'); process.exit(bad ? 1 : 0);
