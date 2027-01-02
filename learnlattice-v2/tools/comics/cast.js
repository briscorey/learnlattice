/* Zib and Moss together, for the head of /comics/: writes static/img/comics/zib-and-moss.svg.  node tools/comics/cast.js */
const fs = require('fs'), path = require('path');
const { char, ink } = require('./kit');
const pair = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 236">' + ink('<path d="M10 222h320" fill="none"/>', 4) +
  char('moss', { x: 98, y: 142, s: 1, mood: 'sly', look: [1, .1], back: [-84, 44] }) + char('zib', { x: 246, y: 163, s: 1.08, mood: 'glad', front: [66, -48], back: [-70, -44] }) + '</svg>\n';
fs.writeFileSync(path.join(__dirname, '../../static/img/comics/zib-and-moss.svg'), pair);
console.log('zib-and-moss.svg', pair.length, 'bytes');
