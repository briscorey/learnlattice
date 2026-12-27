/* Comic 1: Where did the sugar go? (dissolving, Grades 6-7). Numbers: 100 g of water + 10 g of sugar = 110 g of solution. */
const { INK, f, g, ink, limb, hand, char, bubble, caption, sfx, dots, rays, rng } = require('./kit');

/* the kitchen: wall, window, shelf and table */
const kitchen = (wall, tone, o = {}) => `<rect width="600" height="470" fill="${wall}"/>${dots(tone, .28)}` +
  (o.window ? ink(`<rect x="${o.window}" y="44" width="150" height="130" rx="8" fill="#BDE6FF"/><circle cx="${o.window + 108}" cy="80" r="18" fill="#FFE27A" stroke="none"/><path d="M${o.window} 146q38-34 74-8t76-10v38q0 8-8 8H${o.window + 8}q-8 0-8-8z" fill="#9BD6A4" stroke="none"/><path d="M${o.window + 75} 44v130M${o.window} 109h150" fill="none"/><rect x="${o.window}" y="44" width="150" height="130" rx="8" fill="none"/><path d="M${o.window - 12} 178h174" stroke-width="10" fill="none"/>`) : '') +
  (o.shelf ? ink(`<path d="M${o.shelf} 136h170" stroke-width="9"/><path d="M${o.shelf + 16} 130v-46h38v46z" fill="#F7A9C4"/><path d="M${o.shelf + 12} 84h46v-13h-46z" fill="#fff"/><circle cx="${o.shelf + 92}" cy="108" r="22" fill="#8CC9F2"/><path d="M${o.shelf + 126} 130l5-52h24l5 52z" fill="#FFD36B"/>`, 3.6) : '') +
  ink(`<path d="M-10 372h620v110H-10z" fill="#E9A66B"/><path d="M-10 372h620" stroke-width="6"/>`) + `<path d="M0 398h600M60 430h220M360 446h190" stroke="#B9743C" stroke-width="4" opacity=".5" stroke-linecap="round"/>`;

/* a glass of water, bottom middle at (x, y) */
const glass = (x, y, s = 1, o = {}) => g(
  `<ellipse cx="0" cy="4" rx="62" ry="9" fill="${INK}" opacity=".18"/><path d="M-50-112L-42 0H42L50-112z" fill="#7CC8F5" opacity=".62"/>` + (o.inside || '') +
  `<ellipse cx="0" cy="-112" rx="50" ry="10" fill="#C7EBFF" stroke="${INK}" stroke-width="3"/>` +
  ink('<path d="M-55-150L-43-3q1 5 8 5h70q7 0 8-5l12-147" fill="none"/><ellipse cx="0" cy="-150" rx="55" ry="11" fill="#fff" fill-opacity=".35"/>', 4.5) +
  '<path d="M-38-128l6 84" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".85"/>', `translate(${x} ${y}) scale(${s})`);
const cube = (x, y, s = 1, r = 0) => g(ink('<path d="M-15-9L2-17 17-9 0 0z" fill="#fff"/><path d="M-15-9V9L0 18V0z" fill="#EFE4F2"/><path d="M17-9V9L0 18V0z" fill="#D9C8E2"/>', 3) + '<g fill="#BFA6CC"><circle cx="-8" cy="4" r="1.6"/><circle cx="7" cy="7" r="1.6"/><circle cx="2" cy="-9" r="1.6"/></g>', `translate(${x} ${y}) rotate(${r}) scale(${s})`);
const steam = (x, y) => `<g fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".9"><path d="M${x - 22} ${y}q-12-16 0-30t0-28"/><path d="M${x + 4} ${y - 6}q-12-16 0-30t0-28"/><path d="M${x + 28} ${y}q-12-16 0-30t0-28"/></g>`;
const scale = (x, y, txt) => ink(`<path d="M${x - 100} ${y - 14}h200l14 58h-228z" fill="#5E7C93"/><rect x="${x - 112}" y="${y - 28}" width="224" height="16" rx="7" fill="#DDE8EE"/><rect x="${x - 56}" y="${y - 2}" width="112" height="36" rx="6" fill="#17323B"/>`) + `<text x="${x}" y="${y + 27}" text-anchor="middle" font-family="'Atkinson Hyperlegible',sans-serif" font-weight="700" font-size="30" fill="#9CF5B2">${txt}</text>`;

/* particles: water = small blue, sugar = bigger pink */
const water = (x, y, r = 15) => `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="#4FA9EC" stroke="${INK}" stroke-width="3"/><circle cx="${f(x - r * .33)}" cy="${f(y - r * .35)}" r="${f(r * .27)}" fill="#fff" opacity=".9"/>`;
const sugar = (x, y, r = 24) => { let p = ''; for (let i = 0; i < 6; i++) p += (i ? 'L' : 'M') + f(x + Math.cos(i * Math.PI / 3) * r) + ' ' + f(y + Math.sin(i * Math.PI / 3) * r); return `<path d="${p}z" fill="#FF8FB4" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/><ellipse cx="${f(x - r * .3)}" cy="${f(y - r * .4)}" rx="${f(r * .26)}" ry="${f(r * .16)}" fill="#fff" opacity=".9"/>`; };
const sea = `<rect width="600" height="470" fill="#CDEEFF"/><path d="M0 0h600v470H0z" fill="#8FD0F7" opacity=".45"/>${dots('#fff', .4, 26)}`;
/* keep new particles off the ones already there and off the no-go boxes */
function scatter(n, r, seed, taken, boxes, draw) {
  const R = rng(seed); let s = '', tries = 0, k = 0;
  while (k < n && tries++ < 6000) {
    const x = R() * 640 - 20, y = R() * 500 - 15;
    if (taken.some(t => Math.hypot(t[0] - x, t[1] - y) < t[2] + r + 3) || boxes.some(b => x > b[0] - r && x < b[2] + r && y > b[1] - r && y < b[3] + r)) continue;
    taken.push([x, y, r]); s += draw(x, y, r); k++;
  }
  return s;
}
const swoosh = (x, y, dx, dy) => `<path d="M${x} ${y}l${dx} ${dy}" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`;

const P = [];
P.push({ alt: 'Zib, a small yellow creature with two antennae, drops three sugar cubes into a glass of warm water. Moss, a big green creature with a leaf on its head, watches.',
  say: [['Zib', 'Watch my magic trick! 10 grams of sugar...'], ['Moss', 'I am watching.']],
  svg: kitchen('#FFE9BF', '#FFC76B', { window: 410 }) + steam(300, 214) + glass(300, 404, 1.12) + cube(284, 200, 1.05, -14) + cube(318, 168, 1.05, 18) + cube(292, 130, 1.05, 8) + `<g stroke="${INK}" stroke-width="3.4" stroke-linecap="round"><path d="M262 176v-22M340 206v-20M264 134v-18"/></g>` +
    char('zib', { x: 128, y: 330, s: 1.12, mood: 'glad', front: [128, -118, 92, -36], back: [-70, -34] }) + char('moss', { x: 494, y: 338, s: .86, mood: 'calm', look: [-1, .1], back: [-84, 52], front: [84, 52] }) +
    sfx(300, 352, 'plop!', '#FF5C8A', 46, -6) + bubble(176, 62, ['Watch my magic trick!', '10 grams of sugar...'], [140, 196]) + bubble(486, 176, ['I am watching.'], [494, 222], { fs: 23 }) });
P.push({ alt: 'The sugar can no longer be seen. The water is clear. Zib holds out both arms. Moss raises an eyebrow.',
  say: [['Zib', 'Ta-da! The sugar has gone!'], ['Moss', 'Has it?']],
  svg: rays(300, 300, '#FFD6E5', '#FFC0D7') + ink('<path d="M-10 372h620v110H-10z" fill="#E9A66B"/><path d="M-10 372h620" stroke-width="6"/>') + glass(300, 408, 1.2) +
    [[214, 214], [392, 224], [226, 330], [378, 332], [300, 178]].map(([x, y], i) => `<path d="M${x} ${y - 15}l5 11 11 4-11 5-5 11-5-11-11-5 11-4z" fill="${['#fff', '#FFE27A'][i % 2]}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`).join('') +
    char('zib', { x: 122, y: 330, s: 1.15, mood: 'glad', front: [98, -66], back: [-92, -70] }) + char('moss', { x: 486, y: 322, s: .98, mood: 'think', look: [-1, .2], back: [-28, 18, -96, 46], front: [84, 52] }) +
    bubble(192, 78, ['Ta-da!', 'The sugar has gone!'], [138, 200], { kind: 'shout', fs: 27 }) + bubble(484, 146, ['Has it?'], [486, 214]) });
P.push({ alt: 'The glass stands on a kitchen scale. The scale reads 110 g. Zib stares at it with wide eyes. Moss points at the number.',
  say: [['Moss', '100 g of water and 10 g of sugar. Now look.'], ['Zib', '110 grams? Nothing has gone!']],
  svg: kitchen('#D9F2DF', '#9BD6A4') + scale(306, 390, '110 g') + glass(306, 366, .92) + `<text x="306" y="462" text-anchor="middle" font-family="'Atkinson Hyperlegible',sans-serif" font-weight="700" font-size="23" fill="#5B3212">(the empty glass is not counted)</text>` +
    char('moss', { x: 104, y: 322, s: .92, mood: 'happy', look: [1, .3], front: [118, 74, 104, 26], back: [-84, 52] }) + char('zib', { x: 498, y: 336, s: 1.1, mood: 'wow', look: [-1, .4], front: [54, -44, 80, -6], back: [-54, -44, -80, -6] }) +
    bubble(170, 72, ['100 g of water', 'and 10 g of sugar.', 'Now look.'], [118, 220]) + bubble(448, 170, ['110 grams?', 'Nothing has gone!'], [498, 248]) });
P.push({ alt: 'Zib sips the water through a straw and looks surprised. A note says that you never taste things in a science lab.',
  say: [['Zib', 'It tastes sweet! The sugar is still here. But where?'], ['Note', 'At home only. Never taste anything in a science lab.']],
  svg: kitchen('#E6DBFA', '#C2A8EF') + glass(236, 412, 1.24) + ink('<path d="M244 330L300 196l44-14" fill="none" stroke-width="15"/>') + '<path d="M244 330L300 196l44-14" fill="none" stroke="#FF7FA8" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M250 316l6-14M264 282l6-14M278 248l6-14M292 214l6-14M314 191l13-4" stroke="#fff" stroke-width="8"/>' +
    char('zib', { x: 420, y: 296, s: 1.62, mood: 'wow', look: [-.9, .5], front: [66, -30, 88, 10], back: [-62, 22, -80, 16] }) +
    bubble(196, 72, ['It tastes sweet!', 'The sugar is still here.', 'But where?'], [376, 176], { w: 336, bx: 316 }) + caption(262, 402, ['At home only. Never taste', 'things in a science lab.']) });
P.push({ alt: 'Zib and Moss wear swimming goggles. They shrink and dive towards the water with a loud ZOOM.',
  say: [['Moss', 'Then we look closer. Much closer!']],
  svg: rays(300, 420, '#7CC8F5', '#A9DDFA', 20) + `<ellipse cx="300" cy="452" rx="250" ry="58" fill="#4FA9EC" stroke="${INK}" stroke-width="5"/><ellipse cx="300" cy="452" rx="178" ry="36" fill="#7CC8F5"/><ellipse cx="300" cy="452" rx="100" ry="18" fill="#C7EBFF"/>` +
    `<g stroke="#fff" stroke-width="8" stroke-linecap="round"><path d="M92 92l34 62M172 60l18 56M500 96l-34 62M556 180l-46 44M44 200l44 40"/></g>` +
    char('moss', { x: 196, y: 238, s: 1.02, rot: 16, mood: 'glad', goggles: true, front: [98, 58], back: [-98, -46] }) + char('zib', { x: 398, y: 322, s: .92, rot: 26, mood: 'wow', goggles: true, front: [84, 58], back: [-88, -40] }) +
    sfx(448, 142, 'ZOOOM!', '#FFC93C', 58, -10) + bubble(170, 62, ['Then we look closer.', 'Much closer!'], [196, 134]) });
{ const taken = [[92, 384, 82], [512, 398, 66]], boxes = [[40, -20, 560, 128], [70, 120, 130, 330], [196, 168, 388, 340]];
  let grid = ''; const free = [[438, 208], [452, 298], [168, 196]];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) if (!((r === 0 && c === 3) || (r === 1 && c === 3) || (r === 0 && c === 0))) grid += sugar(218 + c * 49 + (r % 2 ? 0 : 0), 186 + r * 48, 25);
  free.forEach(p => taken.push([p[0], p[1], 27]));
  P.push({ alt: 'Inside the water. Small blue water particles move around a block of pink sugar particles. They bump into the edges, and some sugar particles float away.',
    say: [['Moss', 'Water particles bump into the sugar. They pull its particles away, one by one.']],
    svg: sea + scatter(42, 15, 77, taken, boxes, water) + grid + free.map(p => sugar(p[0], p[1], 25)).join('') + swoosh(392, 214, 18, -2) + swoosh(400, 296, 22, 0) + swoosh(190, 214, 10, 4) + [[372, 196], [186, 262], [250, 356], [346, 358], [186, 332]].map(p => water(p[0], p[1])).join('') +
      char('moss', { x: 92, y: 384, s: .62, mood: 'happy', goggles: true, noFeet: true, look: [.8, -.6], front: [96, -40], back: [-88, 40] }) + char('zib', { x: 512, y: 398, s: .74, mood: 'wow', goggles: true, noFeet: true, look: [-.8, -.5], front: [72, -36], back: [-70, -44] }) +
      bubble(300, 66, ['Water particles bump into the sugar.', 'They pull its particles away, one by one.'], [100, 312], { fs: 24, w: 510, bx: 112 }) }); }
{ const taken = [[424, 292, 96], [118, 372, 62]], boxes = [[30, -20, 420, 136]]; const S = scatter(13, 25, 41, taken, boxes, sugar), W = scatter(52, 15, 93, taken, boxes, water);
  P.push({ alt: 'All the pink sugar particles are now spread out between the blue water particles. Zib rides on one of them.',
    say: [['Zib', 'The sugar is everywhere! It is mixed in between the water particles.']],
    svg: sea + W + S + sugar(424, 356, 48) + char('zib', { x: 424, y: 274, s: .96, mood: 'glad', goggles: true, front: [84, -70], back: [-84, -66] }) + char('moss', { x: 118, y: 372, s: .52, mood: 'glad', goggles: true, noFeet: true, look: [.8, -.4], front: [96, -60], back: [-92, -20] }) +
      `<g stroke="#fff" stroke-width="6" stroke-linecap="round"><path d="M336 372h-34M342 396h-22M330 348h-22"/></g>` + bubble(232, 72, ['The sugar is everywhere!', 'It is mixed in between', 'the water particles.'], [382, 206], { fs: 25, w: 360 }) }); }
P.push({ alt: 'Back in the kitchen. Moss smiles beside the glass. Zib holds a sheet of homework above the water.',
  say: [['Moss', 'It did not vanish. It dissolved.'], ['Zib', 'Can I dissolve my homework?'], ['Moss', 'No.']],
  svg: kitchen('#FFE9BF', '#FFC76B') + glass(306, 410, 1.12) +
    char('moss', { x: 112, y: 322, s: 1, mood: 'sly', look: [1, -.1], front: [80, 54], back: [-84, 52] }) + char('zib', { x: 494, y: 334, s: 1.12, mood: 'glad', flip: true, front: [122, -88, 92, -20], back: [-66, 34] }) +
    g(ink('<path d="M-38-48h62l14 14v82h-76z" fill="#fff"/><path d="M24-48v14h14" fill="#D9E6EE"/>', 3.6) + '<g stroke="#4FA9EC" stroke-width="4" stroke-linecap="round"><path d="M-26-8h50M-26 8h50M-26 24h36"/></g><text x="-26" y="-20" font-family="\'Atkinson Hyperlegible\',sans-serif" font-weight="700" font-size="17" fill="#B3261E">Maths</text>', 'translate(326 196) rotate(-10)') +
    bubble(170, 60, ['It did not vanish.', 'It dissolved.'], [118, 206]) + bubble(462, 156, ['Can I dissolve', 'my homework?'], [494, 224]) + bubble(216, 428, ['No.'], [166, 356], { fs: 30 }) });

module.exports = P;
if (require.main === module) {
  const fs = require('fs'), path = require('path');
  const out = P.map((p, i) => `<li class="cm-p"><svg viewBox="0 0 600 470" role="img" aria-label="Panel ${i + 1}. ${p.alt.replace(/"/g, '&quot;')}">${p.svg}</svg><p class="cm-t">${p.say.map(([w, t]) => `<b>${w}:</b> ${t}`).join(' ')}</p></li>`).join('\n');
  const dir = path.join(__dirname, '../../layouts/partials/comics'); fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'where-did-the-sugar-go.html'), '{{- /* made by tools/comics/where-did-the-sugar-go.js: edit that file, then run it with node */ -}}\n' + out + '\n');
  fs.writeFileSync('/tmp/s1/comic.html', '<style>body{margin:0;background:#FBF6EC;width:1240px}ol{display:grid;grid-template-columns:1fr 1fr;gap:16px;padding:16px;list-style:none;margin:0}svg{width:100%;display:block;border:4px solid #1F2A2E;border-radius:6px}.cm-t{display:none}</style><ol>' + out + '</ol>');
  console.log(out.length);
}
