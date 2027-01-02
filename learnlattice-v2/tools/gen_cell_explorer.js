/* Puts the animal and plant cell of Cell City (static/js/games/cell-city.js) into the explainer static/interactives/cells.html,
   between the cell-art marks, so the game and the explainer show the same cell.
     node tools/gen_cell_explorer.js          write      node tools/gen_cell_explorer.js --check   exit 1 if out of date */
const fs = require('fs'), path = require('path'), vm = require('vm'), R = path.join(__dirname, '..');
let src = fs.readFileSync(R + '/static/js/games/cell-city.js', 'utf8');
const end = src.lastIndexOf('})();'); if (end < 0) throw new Error('cell-city.js has changed: no closing line');
src = src.slice(0, end) + ';window.__cell = cell;' + src.slice(end);
const win = { LLG: new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => '' : new Proxy(function () {}, { get: () => () => '', apply: () => '' })), apply: () => '' }), addEventListener() {}, matchMedia: () => ({ matches: false }) };
vm.runInNewContext(src, { window: win, document: { addEventListener() {}, createElement: () => ({ style: {} }), head: { appendChild() {} } }, Math, console });
const round = s => s.replace(/-?\d+\.\d{2,}/g, n => String(+(+n).toFixed(1)));
const art = [['animal', ['cyt', 'mem', 'nuc', 'mito', 'ribo'], 'An animal cell, cut open'], ['plant', ['wall', 'mem', 'cyt', 'vac', 'chl', 'mito', 'ribo', 'nuc'], 'A plant cell, cut open']].map(([k, parts, label]) => {
  const c = win.__cell(k, parts, k === 'animal' ? 270 : 262, k === 'animal' ? 178 : 168, .78);
  const at = Object.keys(c.at).filter(p => parts.includes(p)).map(p => p + ':' + c.at[p].map(Math.round).join(',')).join(';');
  return `<svg class="cx-svg" data-cell="${k}" data-at="${at}" viewBox="-320 -220 640 440" role="group" aria-label="${label}"${k === 'plant' ? ' hidden' : ''}>${round(c.svg)}<g class="cx-names" aria-hidden="true"></g></svg>`;
}).join('');
const f = R + '/static/interactives/cells.html', page = fs.readFileSync(f, 'utf8'), out = page.replace(/<!--cell-art-->[\s\S]*?<!--\/cell-art-->/, () => '<!--cell-art-->' + art + '<!--/cell-art-->');
if (!page.includes('<!--cell-art-->')) throw new Error('cells.html has no cell-art marks');
if (process.argv.includes('--check')) { if (out !== page) { console.error('static/interactives/cells.html is out of date: node tools/gen_cell_explorer.js'); process.exit(1); } console.log('cell explorer art: up to date'); } else { fs.writeFileSync(f, out); console.log('cells.html', Math.round(out.length / 1024) + ' KB'); }
