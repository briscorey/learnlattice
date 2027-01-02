/* Moss and Zib with a folded map: the picture on the 404 page (layouts/404.html). Run: node tools/comics/moss-map.js */
const fs = require('fs'), path = require('path');
const { char, ink } = require('./kit.js');
const fold = (x1, x2, a, b, c) => `<path d="M${x1} ${a}L${x2} ${b}V${b + 112}L${x1} ${a + 112}z" fill="${c}"/>`;
const map = ink(fold(112, 172, 226, 242, '#D9F2E4') + fold(172, 234, 242, 226, '#BFE6D3') + fold(234, 296, 226, 242, '#D9F2E4'), 4)
  + '<path d="M184 266q16-20 34-6t8 34-34 6-8-34z" fill="#FFE27A" stroke="#1F2A2E" stroke-width="2.6"/>'
  + '<path d="M113 306q20-16 36-6t24 6M234 306q20-10 32-2t30 12" fill="none" stroke="#5FB6E8" stroke-width="5" stroke-linecap="round"/>'
  + '<path d="M130 256q20 6 30 24t36 34 46-18 32-36" fill="none" stroke="#E2467F" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 11"/>'
  + '<path d="M266 246l16 18M282 246l-16 18" stroke="#1F2A2E" stroke-width="5" stroke-linecap="round"/>';
const svg = '<ellipse cx="204" cy="350" rx="118" ry="13" fill="#1F2A2E" opacity=".12"/><ellipse cx="376" cy="350" rx="66" ry="11" fill="#1F2A2E" opacity=".12"/>'
  + char('moss', { x: 204, y: 250, s: 1.18, mood: 'think', look: [.2, 1] })
  + map
  /* the two hands hold the edges of the map */
  + '<g fill="#BFE8C6" stroke="#1F2A2E" stroke-width="4"><circle cx="112" cy="290" r="14"/><circle cx="297" cy="296" r="14"/></g>'
  + char('zib', { x: 378, y: 290, s: 1.12, mood: 'happy', look: [-.9, -.3], front: [66, -46], back: [-54, -34] })
  + '<path d="M363 128c-3-24 32-27 31-4 0 14-15 14-15 28" fill="none" stroke="currentColor" stroke-width="6.5" stroke-linecap="round"/><circle cx="379" cy="168" r="4.5" fill="currentColor"/>';
const out = '{{- /* made by tools/comics/moss-map.js: edit that file, then run it with node */ -}}\n<svg viewBox="78 84 396 282" aria-hidden="true" focusable="false">' + svg + '</svg>\n';
fs.writeFileSync(path.join(__dirname, '../../layouts/partials/visual/moss-map.html'), out);
