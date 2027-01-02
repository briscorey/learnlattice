/* The picture at the top of /embed/: a class page with an empty space, and Zib brings the lab that fits. Writes static/img/embed.svg.
   node tools/comics/embed.js */
const fs = require('fs'), path = require('path'), { ink, g, char, text, spark } = require('./kit');
const page = ink('<rect x="0" y="0" width="250" height="210" rx="14" fill="#FFFDF5"/><path d="M0 34h250" fill="none"/>', 5) + '<circle cx="18" cy="17" r="5" fill="#F79BBE"/><circle cx="34" cy="17" r="5" fill="#FFD86B"/><circle cx="50" cy="17" r="5" fill="#8FD9A8"/>' + text(142, 24, 'Our class page', 17) +
  '<rect x="20" y="50" width="120" height="10" rx="5" fill="#A9D3F5"/><rect x="20" y="68" width="80" height="10" rx="5" fill="#D9C6F5"/><rect x="20" y="92" width="210" height="100" rx="10" fill="#FFF3CC" stroke="#1F2A2E" stroke-width="3" stroke-dasharray="9 8"/>';
const lab = g(ink('<rect x="-88" y="-54" width="176" height="108" rx="12" fill="#E3F3FF"/>', 5) + ink('<path d="M-60 -34h60" fill="none"/><path d="M-30 -34l26 50" fill="none"/><circle cx="-2" cy="22" r="12" fill="#F26B6B"/>', 4) + ink('<path d="M34 -32v24l-18 42q-3 8 6 8h44q9 0 6 -8l-18 -42v-24M28 -32h32" fill="#fff"/><path d="M24 14l-8 20q-3 8 6 8h44q9 0 6 -8l-8 -20z" fill="#8FD9A8"/>', 4), 'translate(226 176) rotate(-7)');
const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 326" width="560" height="326">' + g(page, 'translate(292 30)') + char('zib', { x: 84, y: 222, s: 1.06, mood: 'glad', look: [.9, -.2], front: [74, -20], back: [-60, 40] }) + lab + spark(196, 76, 13) + spark(38, 92, 12) + spark(262, 288, 10) + '</svg>';
fs.writeFileSync(path.join(__dirname, '../../static/img/embed.svg'), svg);
console.log('embed.svg', svg.length, 'bytes');
