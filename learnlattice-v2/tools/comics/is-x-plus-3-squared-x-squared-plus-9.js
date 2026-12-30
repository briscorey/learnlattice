/* Comic 19: Is (x + 3)² the same as x² + 9? (expanding, Grades 8-10). A square garden has sides of x + 3. The mats x² and 9 leave two
   bare strips, each 3 wide and x long, so (x + 3)² = x² + 3x + 3x + 9 = x² + 6x + 9. Check with x = 2: 5² = 25, but 2² + 9 = 13. */
const { INK, f, ink, char, bubble, rays, text, table, wall, spark, arrow, sign, build } = require('./kit');
const SOIL = '#C68A54', G = '#8FD47C', P = '#F7A8CC', Y = '#FFDB66';
/* a garden of side s with its top left corner at (x, y); the x part is 0.64 of the side. o: which mats are down; tags: their names */
const K = .64;
const garden = (x, y, s, o = {}) => {
  const a = s * K, b = s - a, u = b / 3; let r = ink(`<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="3" fill="${SOIL}"/>`, 5);
  if (!o.all) for (let i = 0; i < 9; i++) r += `<path d="M${f(x + s * .08 + (i % 3) * s * .3)} ${f(y + s * .12 + Math.floor(i / 3) * s * .3)}q6 -5 12 0" stroke="#8A5527" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  const box = (X, Yy, w, h, c) => ink(`<rect x="${f(X)}" y="${f(Yy)}" width="${f(w)}" height="${f(h)}" fill="${c}"/>`, 4);
  if (o.x2 || o.all) r += box(x, y, a, a, G);
  if (o.st || o.all) r += box(x + a, y, b, a, P) + box(x, y + a, a, b, P);
  if (o.n9 || o.all) r += box(x + a, y + a, b, b, Y) + `<path d="M${f(x + a + u)} ${f(y + a)}v${f(b)}M${f(x + a + 2 * u)} ${f(y + a)}v${f(b)}M${f(x + a)} ${f(y + a + u)}h${f(b)}M${f(x + a)} ${f(y + a + 2 * u)}h${f(b)}" stroke="${INK}" stroke-width="2"/>`;
  const t = o.fs || s * .13;
  if (o.x2 || o.all) r += text(f(x + a / 2), f(y + a / 2 + t * .35), 'x²', f(t * 1.25));
  if (o.st || o.all) r += text(f(x + a + b / 2), f(y + a / 2 + t * .35), '3x', f(t)) + text(f(x + a / 2), f(y + a + b / 2 + t * .35), '3x', f(t));
  if (o.q) r += text(f(x + a + b / 2), f(y + a / 2 + t * .5), '?', f(t * 1.7), '#fff') + text(f(x + a / 2), f(y + a + b / 2 + t * .5), '?', f(t * 1.7), '#fff');
  if ((o.n9 || o.all) && !o.no9) r += `<circle cx="${f(x + a + b / 2)}" cy="${f(y + a + b / 2)}" r="${f(t * .62)}" fill="#FFFDF4" stroke="${INK}" stroke-width="2.6"/>` + text(f(x + a + b / 2), f(y + a + b / 2 + t * .33), '9', f(t * .95));
  if (o.side) r += text(f(x + a / 2), y - 12, 'x', o.lf || 28, '#22683A') + text(f(x + a + b / 2), y - 12, '3', o.lf || 28, '#8A5A00') + text(x - 17, f(y + a / 2 + 9), 'x', o.lf || 28, '#22683A') + text(x - 17, f(y + a + b / 2 + 9), '3', o.lf || 28, '#8A5A00');
  return r;
};
const lawn = (y = 418, c = '#BFE6B0') => `<rect y="${y}" width="600" height="${480 - y}" fill="${c}"/>` + ink(`<path d="M-10 ${y}H610" stroke-width="5"/>`, 5);
const mat = (x, y, w, c, t, grid) => ink(`<rect x="${x}" y="${y}" width="${w}" height="${w}" fill="${c}"/>`, 4.5) + (grid ? `<path d="M${f(x + w / 3)} ${y}v${w}M${f(x + 2 * w / 3)} ${y}v${w}M${x} ${f(y + w / 3)}h${w}M${x} ${f(y + 2 * w / 3)}h${w}" stroke="${INK}" stroke-width="2"/><circle cx="${x + w / 2}" cy="${y + w / 2}" r="${w * .25}" fill="#FFFDF4" stroke="${INK}" stroke-width="2.6"/>` : '') + text(x + w / 2, y + w / 2 + (grid ? 9 : 14), t, grid ? 27 : 42);

build('is-x-plus-3-squared-x-squared-plus-9', [
  { alt: 'Zib stands next to a square garden with bare soil. Each side is marked x and 3.', say: [['Zib', 'My garden is a square. Each side is x + 3 metres.']],
    svg: wall('#D3E9FB', '#A7CDF0') + lawn() + garden(328, 184, 216, { side: 1 }) + char('zib', { x: 146, y: 344, s: 1.14, mood: 'glad', look: [1, 0], front: [86, -22], back: [-74, 32] }) + bubble(226, 72, ['My garden is a square.', 'Each side is x + 3 metres.'], [150, 222], { bx: 158, fs: 27 }) },
  { alt: 'Zib holds up a finger. Two mats of grass lie ready: a large green one marked x squared and a small yellow one marked 9.', say: [['Zib', '(x + 3)² is x² + 9. So I need two mats.']],
    svg: rays(300, 310, '#FFF0C9', '#FFE09A') + lawn() + mat(300, 222, 158, G, 'x²') + mat(486, 304, 84, Y, '9', 1) + char('zib', { x: 142, y: 346, s: 1.12, mood: 'happy', look: [1, .1], front: [70, -78], back: [-74, 30] }) + bubble(300, 74, ['(x + 3)² is x² + 9.', 'So I need two mats.'], [146, 226], { bx: 170, fs: 29 }) },
  { alt: 'The two mats lie in the garden, in opposite corners. Two strips of bare soil are left. Zib is shocked.', say: [['Zib', 'Oh no! There are two bare strips!']],
    svg: wall('#FFE1EA', '#FFB9CF') + lawn() + garden(300, 160, 250, { x2: 1, n9: 1 }) + char('zib', { x: 142, y: 340, s: 1.14, mood: 'wow', look: [1, .1], front: [82, -54], back: [-82, -48] }) + spark(236, 200, 11) + bubble(226, 72, ['Oh no! There are', 'two bare strips!'], [144, 218], { bx: 160, fs: 29 }) },
  { alt: 'Moss points at the bare strips, which are marked with question marks. Zib looks and thinks.', say: [['Moss', 'Look at the bare parts. How wide are they? How long are they?']],
    svg: wall('#E6DBFA', '#C2A8EF') + lawn() + garden(222, 172, 226, { x2: 1, n9: 1, q: 1, side: 1 }) + char('moss', { x: 92, y: 338, s: .88, mood: 'happy', look: [1, -.1], front: [92, -40], back: [-80, 50] }) + char('zib', { x: 526, y: 358, s: .94, mood: 'think', look: [-1, -.2], front: [64, 30], back: [-62, 34] }) + bubble(300, 72, ['Look at the bare parts. How wide', 'are they? How long are they?'], [94, 230], { bx: 104, fs: 26 }) },
  { alt: 'One strip in close view: it is 3 wide and x long. Moss holds a pink mat marked 3x.', say: [['Moss', 'Each strip is 3 wide and x long. Its area is 3 × x = 3x.']],
    svg: wall('#FFE9BF', '#FFC76B') + lawn(424) + ink(`<rect x="262" y="204" width="280" height="138" rx="3" fill="${P}"/>`, 5) + text(402, 292, '3x', 62) + arrow(300, 376, 536, 376, '#22683A', 7) + arrow(504, 376, 266, 376, '#22683A', 7) + text(402, 412, 'x', 34, '#22683A') + text(566, 284, '3', 38, '#8A5A00') + '<path d="M232 236h20M232 310h20" stroke="none"/>' +
      char('moss', { x: 106, y: 336, s: .96, mood: 'glad', look: [1, -.1], front: [108, -28], back: [-80, 50] }) + bubble(300, 74, ['Each strip is 3 wide and x long.', 'Its area is 3 × x = 3x.'], [108, 216], { bx: 120, fs: 27 }) },
  { alt: 'The garden is full: a green square, two pink strips and a yellow corner. Zib jumps for joy.', say: [['Zib', 'Two strips make 6x. So (x + 3)² = x² + 6x + 9!']],
    svg: rays(430, 300, '#E2F6DE', '#C5EBBC') + lawn() + garden(306, 168, 242, { all: 1 }) + char('zib', { x: 142, y: 330, s: 1.16, mood: 'glad', look: [1, 0], front: [74, -84], back: [-74, -84] }) + spark(250, 190, 12) + spark(48, 232, 10) + bubble(300, 70, ['Two strips make 6x.', 'So (x + 3)² = x² + 6x + 9!'], [146, 204], { bx: 160, fs: 28 }) },
  { alt: 'A sign compares the two sides when x is 2: 5 squared is 25, but 2 squared plus 9 is 13. Moss points at it.', say: [['Moss', 'Not sure? Put in a number. Try x = 2.'], ['Zib', '25 is not 13!']],
    svg: wall('#D3E9FB', '#A7CDF0') + table(424) + sign(186, 160, 250, 196, [], { r: 14, c: '#FFFDF4' }) + text(311, 198, 'x = 2', 30, '#5A2F99') + '<path d="M206 214h210" stroke="#C6D0D6" stroke-width="3"/>' + text(311, 254, '(2 + 3)² = 25', 30, '#22683A') + text(311, 298, '2² + 9 = 13', 30, '#A8202B') + text(311, 341, '2² + 12 + 9 = 25', 25, '#22683A') + ink('<path d="M232 358V418M390 358V418" stroke-width="7"/>', 7) +
      char('moss', { x: 90, y: 344, s: .88, mood: 'happy', look: [1, -.2], front: [94, -44], back: [-80, 50] }) + char('zib', { x: 514, y: 354, s: 1, mood: 'wow', look: [-1, -.2], front: [64, 28], back: [-66, -10] }) + bubble(216, 72, ['Not sure? Put in a number.', 'Try x = 2.'], [92, 238], { bx: 104, fs: 26 }) + bubble(530, 192, ['25 is', 'not 13!'], [514, 258], { bx: 516, fs: 23 }) },
  { alt: 'Zib and Moss sit in the finished garden with a sign that says (x + 3) squared means (x + 3)(x + 3).', say: [['Moss', '(x + 3)² means (x + 3)(x + 3). Every part meets every part.'], ['Zib', 'So I draw the square first!']],
    svg: rays(300, 300, '#FFF0C9', '#FFE09A') + lawn() + garden(200, 208, 186, { all: 1, side: 1, lf: 24 }) + char('moss', { x: 92, y: 342, s: .9, mood: 'glad', look: [1, -.1], front: [90, -30], back: [-80, 50] }) + char('zib', { x: 508, y: 350, s: 1.04, mood: 'glad', look: [-1, -.1], front: [66, 28], back: [-74, -34] }) + bubble(206, 70, ['(x + 3)² means (x + 3)(x + 3).', 'Every part meets every part.'], [94, 234], { bx: 106, fs: 24 }) + bubble(512, 176, ['So I draw the', 'square first!'], [510, 248], { bx: 512, fs: 20 }) }
]);
