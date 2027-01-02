/* The picture at the top of /class-results/: Zib has a code, Moss shows the chart. Writes static/img/class-results.svg.
   node tools/comics/class-results.js */
const fs = require('fs'), path = require('path'), { INK, ink, g, char, text, spark } = require('./kit');
const bars = [['#3DBB6B', 84, '#F5C842', 14], ['#3DBB6B', 62, '#F5C842', 26], ['#3DBB6B', 24, '#F5C842', 30], ['#3DBB6B', 72, '#F5C842', 18]];
const chart = ink('<rect x="0" y="0" width="172" height="150" rx="12" fill="#FFFDF5"/>', 5) + bars.map(([a, w, b, v], i) => {
  const y = 20 + i * 30; return `<rect x="36" y="${y}" width="120" height="18" rx="5" fill="#F48FB1"/><rect x="36" y="${y}" width="${(w + v) * 1.2}" height="18" rx="5" fill="${b}"/><rect x="36" y="${y}" width="${w * 1.2}" height="18" rx="5" fill="${a}"/>` + ink(`<rect x="36" y="${y}" width="120" height="18" rx="5" fill="none"/>`, 2.6) + text(20, y + 15, String(i + 1), 17);
}).join('');
const phone = g(ink('<rect x="-34" y="-58" width="68" height="116" rx="12" fill="#1F2A2E"/><rect x="-27" y="-46" width="54" height="88" rx="4" fill="#FDE8F1"/>', 4) + text(0, -12, 'K7F', 23) + text(0, 14, '2MPQ', 17) + '<circle cx="0" cy="50" r="3.4" fill="#fff"/>', 'translate(196 150) rotate(8)');
const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 326" width="560" height="326">' + char('zib', { x: 92, y: 226, s: 1.06, mood: 'glad', look: [.8, -.2], front: [78, -50], back: [-66, 34] }) + phone +
  ink('<path d="M246 120q30 -26 58 -8M292 100l14 12l-16 8" fill="none"/>', 5) + g(chart, 'translate(318 12)') + char('moss', { x: 470, y: 250, s: .8, mood: 'happy', look: [-.8, -.6], front: [84, 40], back: [-92, -34] }) + spark(262, 56, 13) + spark(38, 96, 12) + '</svg>';
fs.writeFileSync(path.join(__dirname, '../../static/img/class-results.svg'), svg);
console.log('class-results.svg', svg.length, 'bytes');
