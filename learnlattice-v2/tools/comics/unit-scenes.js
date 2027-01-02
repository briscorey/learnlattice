/* Two scenes with no words for the unit cards of topics that have no comic yet (data/units.yaml, tools/comics/unit_art.py). Prints JSON. */
const { INK, f, ink, char, rays, wall, table, text, spark, dots } = require('./kit');
/* algebra: a level balance. Two bags marked x and one block on the left, seven blocks on the right: 2x + 1 = 7, so x = 3 */
const bag = (x, y) => ink(`<path d="M${x - 29} ${y}q-9-44 15-58q14-7 28 0q24 14 15 58z" fill="#C2A8EF"/><path d="M${x - 13} ${y - 60}l-7-16h40l-7 16z" fill="#E6DBFA"/>`, 4) + `<text x="${x}" y="${y - 17}" text-anchor="middle" font-family="Fraunces,serif" font-style="italic" font-weight="700" font-size="40" fill="#4A2A86">x</text>`;
const block = (x, y, c) => ink(`<rect x="${x}" y="${y - 30}" width="30" height="30" rx="5" fill="${c}"/>`, 3.5);
const pan = x => ink(`<path d="M${x} 176L${x - 82} 268M${x} 176L${x + 82} 268" stroke-width="3.5"/><path d="M${x - 104} 268h208q-12 30-60 30h-88q-48 0-60-30z" fill="#4FA9EC"/>`, 4);
const balance = ink(`<path d="M290 400l-46 0q46-20 46-60V170h20v170q0 40 46 60z" fill="#EE9A1F"/><rect x="130" y="166" width="340" height="18" rx="9" fill="#FFC93C"/><circle cx="300" cy="166" r="18" fill="#F0719F"/>`, 4);
const algebra = rays(300, 210, '#FFF0C9', '#FFE39A', 18) + table(398) + balance + pan(150) + pan(450) +
  bag(96, 268) + bag(160, 268) + block(194, 268, '#FF8FB4') +
  [0, 1, 2, 3].map(i => block(386 + i * 33, 268, '#FF8FB4')).join('') + [0, 1, 2].map(i => block(402 + i * 33, 236, '#FF8FB4')).join('') +
  char('moss', { x: 84, y: 372, s: .62, mood: 'glad', front: [86, -70], back: [-84, 50] }) + char('zib', { x: 516, y: 378, s: .8, mood: 'wow', look: [-.8, -.8], back: [-72, -66], front: [70, 20] });
/* light: a white beam goes into a prism; the colours come out with red bent least and violet bent most */
const C = ['#E5484D', '#F58A3C', '#FFD23F', '#57B26F', '#4FA9EC', '#8E6BD8'];
const band = i => { const a = 262 + i * 24, b = a + 24; return `<path d="M${336 + i * 3} ${216 + i * 7}L620 ${a + 6}V${b + 6}L${339 + i * 3} ${223 + i * 7}z" fill="${C[i]}"/>`; };
const light = `<rect width="600" height="470" fill="#2B2450"/>${dots('#6A55A8', .35)}` + `<path d="M122 306L272 240" stroke="#FFF8DC" stroke-width="15" stroke-linecap="round"/><path d="M122 306L272 240" stroke="#fff" stroke-width="6" stroke-linecap="round"/>` +
  C.map((_, i) => band(i)).join('') + `<path d="M300 112L392 292H208z" fill="#CFEBFF" fill-opacity=".82" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M272 240Q306 222 338 224" stroke="#fff" stroke-width="9" fill="none" opacity=".9"/><path d="M300 140L236 268" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".75"/>` +
  ink('<path d="M44 322l70-31 12 27-70 31z" fill="#E2467F"/><path d="M110 284l22-10 20 46-22 10z" fill="#FFC93C"/>', 4) + table(404) +
  char('zib', { x: 62, y: 372, s: .88, mood: 'glad', front: [44, -42] }) + char('moss', { x: 458, y: 360, s: .74, mood: 'wow', look: [-.5, -.9], back: [-86, -30], front: [84, 30] });
process.stdout.write(JSON.stringify({ algebra, light }));
