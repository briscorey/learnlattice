#!/usr/bin/env node
/* Pictures and sample questions for the games pages, made from the games themselves: node tools/gen_game_data.js [--check]
   static/img/games/covers/<id>.svg   each game's start-screen picture (its cover function)
   data/game_topics.json              per topic: its parts and 15 questions with answers and reasons (from packs/<topic>.js) */
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), dir = path.join(root, 'static/js/games'), out = path.join(root, 'static/img/games/covers'), check = process.argv.includes('--check');
const el = () => new Proxy(function () {}, {get: (t, k) => k === Symbol.toPrimitive ? () => '' : k === 'style' || k === 'classList' || k === 'dataset' ? el() : el(), set: () => true, apply: () => el()});
const LLG = require(path.join(dir, 'engine.js')); globalThis.LLG = LLG; globalThis.window = globalThis; globalThis.document = {head: el(), createElement: el, createElementNS: el, addEventListener() {}, querySelectorAll: () => []}; globalThis.matchMedia = () => ({matches: false});
const topics = require(path.join(dir, 'topics.js')); let stale = 0; const wrote = (f, s) => { const old = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : null; if (old === s) return; stale++; if (check) console.log('stale: ' + path.relative(root, f)); else { fs.mkdirSync(path.dirname(f), {recursive: true}); fs.writeFileSync(f, s); } };
// an .svg file must be valid XML: the first of two equal attributes stays, as in a browser
const once = s => s.replace(/<[a-zA-Z][^<>]*>/g, t => { const seen = {}; return t.replace(/\s([\w:-]+)=("[^"]*"|'[^']*')/g, (m, k) => seen[k] ? '' : (seen[k] = 1, m)); });
let n = 0; for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.js') && !['engine.js', 'topics.js', 'download.js'].includes(f)).sort()) {
  const id = f.slice(0, -3); try { (0, eval)(fs.readFileSync(path.join(dir, f), 'utf8')); } catch (e) { console.log(id + ': does not load in Node: ' + e.message); process.exitCode = 1; continue; }
  const g = LLG.games[id]; if (!g || !g.cover) { console.log(id + ': no game or no cover'); process.exitCode = 1; continue; }
  LLG._cid = 0; let s = g.cover(LLG).trim(); if (!/^<svg[^>]*xmlns=/.test(s)) s = s.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'); wrote(path.join(out, id + '.svg'), once(s).replace(/&nbsp;/g, '&#160;') + '\n'); n++;
}
const data = {}; for (const t of topics) {
  const f = path.join(dir, 'packs', t.id + '.js'); if (!fs.existsSync(f)) continue; (0, eval)(fs.readFileSync(f, 'utf8')); const p = LLG.packs[t.id], r = LLG.rng('page-' + t.id), qs = [];
  // on paper there are no choices to pick from: take questions that stand alone, and print the choices with the few that do not
  const used = q => qs.some(e => LLG.text(e.q) === LLG.text(q.q)), needs = q => used(q) || q.pic || /\b(which|these|closest|best)\b/i.test(LLG.text(q.q));
  for (const c of p.cats) [['bronze', 1], ['silver', 2], ['gold', 3]].forEach(([lv, l]) => {
    const d = LLG.deck(p, lv, r), hand = (p.qs || []).filter(q => q.c === c.id && q.l === l && !q.pic && !used(q)), alone = hand.filter(q => !needs(q));
    let q = p.gen && r.chance(.6) || !hand.length ? d.next({cat: c.id, l}) : r.pick(alone.length ? alone : hand); for (let i = 0; i < 60 && needs(q) && p.gen; i++) q = d.next({cat: c.id, l});
    for (let i = 0; i < 30 && (q.pic || used(q)); i++) q = d.next({cat: c.id, l}); if (q.pic || used(q)) return;
    const e = {c: c.name, l, q: q.q, a: q.a, x: q.x || ''}; if (needs(q)) e.o = r.shuffle([q.a].concat((q.w || (q.raw && q.raw.w) || []).map(w => w[0]))); qs.push(e);
  });
  data[t.id] = {id: t.id, name: t.name, subject: t.subject, icon: t.icon, tone: t.tone, grades: p.grades || '', cats: p.cats.map(c => c.name), n: (p.qs || []).length, makers: Object.keys(p.gen || {}).length, words: (p.words || []).slice(0, 12).map(w => ({t: w.t, d: w.d})), qs};
}
wrote(path.join(root, 'data/game_topics.json'), JSON.stringify(data, null, 1) + '\n');
console.log('gen_game_data: ' + n + ' covers, ' + Object.keys(data).length + ' topics' + (stale ? check ? ', ' + stale + ' stale' : ', ' + stale + ' written' : ', all current')); if (check && stale) process.exitCode = 1;
