/* The comic kit: the cast (Zib and Moss, drawn for LearnLattice), speech bubbles, sound words and backgrounds. Everything is
   plain SVG made here, so there are no outside pictures. A story file (tools/comics/<slug>.js) builds its panels with it.
   Panel size 600 x 470. Text is at least 23 units high: about 14 px on a 360 px phone. */
const INK = '#1F2A2E';
const f = n => Math.round(n * 10) / 10;
let uid = 0;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const g = (s, t = '') => `<g${t ? ` transform="${t}"` : ''}>${s}</g>`;
const ink = (s, w = 4) => `<g stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${s}</g>`;

/* one limb: an ink line with a coloured line on top */
const limb = (d, c, w = 11) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 7}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const hand = (x, y, c, r = 10) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${INK}" stroke-width="3.5"/>`;

const CAST = {
  zib: { c: '#FFC93C', d: '#EE9A1F', l: '#FFE693', body: 'M0-66C34-66 52-40 52-8S34 48 0 48-52 24-52-8-34-66 0-66z', eye: [19, -18, 14], mouth: 12,
    top: '<path d="M-17-62C-22-84-34-94-46-94M17-62c5-22 17-32 29-32" fill="none"/><circle cx="-49" cy="-95" r="9" fill="#F0719F"/><circle cx="49" cy="-95" r="9" fill="#F0719F"/>',
    mark: '<g fill="#EE9A1F" opacity=".55"><circle cx="-34" cy="22" r="6"/><circle cx="-22" cy="34" r="4"/><circle cx="36" cy="24" r="5"/></g>', feet: 47, sh: [-44, 6, 44, 6], limb: '#FFC93C' },
  moss: { c: '#7CC98F', d: '#3F9A5B', l: '#BFE8C6', body: 'M-52 74C-74 74-84 56-80 34c3-15 10-22 12-36C-72-52-44-92 0-92s72 40 68 90c2 14 9 21 12 36 4 22-6 40-28 40z', eye: [25, -34, 16], mouth: 2,
    top: '<path d="M0-90v-16" fill="none"/><path d="M0-104c3-20 21-28 44-23-3 20-23 32-44 23z" fill="#57B26F"/><path d="M0-102c-6-16-20-20-37-15 3 16 20 24 37 15z" fill="#8FD79F"/>',
    mark: '<ellipse cx="0" cy="44" rx="42" ry="34" fill="#E3F6E4" opacity=".85"/><g fill="none" stroke="#3F9A5B" stroke-width="3" opacity=".5" stroke-linecap="round"><path d="M-14 34q5 6 10 0M6 34q5 6 10 0M-4 50q5 6 10 0"/></g>', feet: 74, sh: [-66, 10, 66, 10], limb: '#7CC98F' }
};
/* who, where, how big; mood: happy glad wow think sly calm; look: [-1..1, -1..1]; arms: end points relative to the body (or null) */
function char(who, o) {
  const k = CAST[who], [ex, ey, R] = k.eye, m = o.mood || 'happy', lk = o.look || [0, 0], id = 'cm' + (++uid), my = k.mouth;
  const arm = (a, sx, sy) => { if (!a) return ''; const [x, y, bx, by] = a, cx = bx == null ? (sx + x) / 2 + (x < sx ? -10 : 10) : bx, cy = by == null ? (sy + y) / 2 + 12 : by; return limb(`M${sx} ${sy}Q${cx} ${cy} ${x} ${y}`, k.limb) + hand(x, y, k.l); };
  let s = '';
  if (!o.noFeet) s += ink(`<ellipse cx="-22" cy="${k.feet}" rx="19" ry="10" fill="${k.d}"/><ellipse cx="22" cy="${k.feet}" rx="19" ry="10" fill="${k.d}"/>`);
  if (o.back) s += arm(o.back, k.sh[0], k.sh[1]);
  s += ink(k.top) + ink(`<path d="${k.body}" fill="${k.c}"/>`, 4.5) + `<clipPath id="${id}"><path d="${k.body}"/></clipPath><g clip-path="url(#${id})">${k.mark}<path d="${k.body}" transform="translate(-13 -9)" fill="none" stroke="${k.d}" stroke-width="0"/><path d="${k.body}" fill="none" stroke="${k.d}" stroke-width="20" opacity=".3" transform="translate(-9 -9)"/><ellipse cx="${-ex - 8}" cy="${ey - 30}" rx="13" ry="7" fill="#fff" opacity=".75" transform="rotate(-28 ${-ex - 8} ${ey - 30})"/></g>`;
  const eye = x => {
    if (m === 'glad') return `<path d="M${x - R} ${ey + 5}q${R} ${-R * 1.7} ${2 * R} 0" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
    const q = m === 'wow' ? 1.25 : 1, lid = m === 'calm' || m === 'sly';
    return `<circle cx="${x}" cy="${ey}" r="${f(R * q)}" fill="#fff" stroke="${INK}" stroke-width="3.6"/><circle cx="${f(x + lk[0] * R * .42)}" cy="${f(ey + lk[1] * R * .42)}" r="${f(R * (m === 'wow' ? .42 : .55))}" fill="${INK}"/><circle cx="${f(x + lk[0] * R * .42 + R * .2)}" cy="${f(ey + lk[1] * R * .42 - R * .22)}" r="${f(R * .19)}" fill="#fff"/>` +
      (lid ? `<path d="M${x - R - 1} ${ey - 2}a${R + 1} ${R + 1} 0 0 1 ${2 * R + 2} 0z" fill="${k.c}" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>` : '');
  };
  s += eye(-ex) + eye(ex);
  if (m === 'think') s += `<path d="M${ex - R - 2} ${ey - R - 12}q${R} -9 ${2 * R + 4} -2M${-ex - R} ${ey - R - 6}h${2 * R}" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>`;
  if (o.goggles) s += `<path d="M${-ex - R - 14} ${ey - 6}q-18 2 -24 4M${ex + R + 14} ${ey - 6}q18 2 24 4" fill="none" stroke="${INK}" stroke-width="6"/><g fill="#9FE0FF" fill-opacity=".38" stroke="#E2467F" stroke-width="7"><circle cx="${-ex}" cy="${ey}" r="${R + 9}"/><circle cx="${ex}" cy="${ey}" r="${R + 9}"/></g>`;
  const M = { happy: `<path d="M-13 ${my}q13 14 26 0" fill="none"/>`, glad: `<path d="M-19 ${my - 3}h38q-2 24-19 24t-19-24z" fill="#9B2335"/><path d="M-10 ${my + 14}q10-9 20 0-4 7-10 7t-10-7z" fill="#F0719F" stroke="none"/>`, wow: `<ellipse cx="0" cy="${my + 9}" rx="10" ry="14" fill="#9B2335"/>`, think: `<path d="M-10 ${my + 5}q9-6 20 0" fill="none"/>`, sly: `<path d="M-12 ${my + 2}q16 10 26-5" fill="none"/>`, calm: `<path d="M-11 ${my + 2}q11 8 22 0" fill="none"/>` };
  s += ink(M[m], 4) + `<g fill="#F0719F" opacity=".5"><ellipse cx="${-ex - R - 4}" cy="${ey + R + 8}" rx="9" ry="6"/><ellipse cx="${ex + R + 4}" cy="${ey + R + 8}" rx="9" ry="6"/></g>`;
  if (o.front) s += arm(o.front, k.sh[2], k.sh[3]);
  if (o.extra) s += o.extra;
  return g(s, `translate(${o.x} ${o.y})${o.rot ? ` rotate(${o.rot})` : ''} scale(${o.flip ? -(o.s || 1) : o.s || 1} ${o.s || 1})`);
}

/* a speech bubble: middle (x, y), lines of text, tail tip [tx, ty]. kind: say | shout | think */
function bubble(x, y, lines, tail, o = {}) {
  const fs = o.fs || 25, w = o.w || Math.max(...lines.map(l => l.length)) * fs * .555 + 46, h = lines.length * fs * 1.2 + 30;
  x = Math.max(w / 2 + 9, Math.min(591 - w / 2, x)); y = Math.max(h / 2 + 10, y);
  const L = x - w / 2, T = y - h / 2, r = Math.min(30, h / 2);
  const [tx, ty] = tail, down = ty > y, bx = Math.max(L + r + 16, Math.min(L + w - r - 16, o.bx == null ? x + (tx - x) * .45 : o.bx)), e = down ? T + h : T;
  let shape; const side = !o.kind && ty > T + 8 && ty < T + h - 8 && (tx < L || tx > L + w); /* the speaker is beside the bubble */
  if (o.kind === 'shout') {
    const n = 22, p = []; for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, q = i % 2 ? 1 : 1.17 + (i % 6 ? 0 : .06); p.push(f(x + Math.cos(a) * w * .5 * q) + ' ' + f(y + Math.sin(a) * h * .64 * q)); }
    shape = `<path d="M${bx - 13} ${y}L${tx} ${ty}L${bx + 15} ${y}z" fill="#fff"/><path d="M${p.join('L')}z" fill="#fff"/>`;
  } else if (side) {
    const e2 = tx < L ? L : L + w, q = tx < L ? 1 : -1;
    shape = `<path d="M${f(e2 + q * 8)} ${f(y - 13)}L${tx} ${ty}L${f(e2 + q * 8)} ${f(y + 13)}z" fill="#fff"/><rect x="${f(L)}" y="${f(T)}" width="${f(w)}" height="${f(h)}" rx="${r}" fill="#fff"/><path d="M${f(e2)} ${f(y - 8)}v16" stroke="#fff" stroke-width="7"/>`;
  } else {
    const t1 = `L${f(bx + (down ? 15 : -15))} ${e}Q${f((bx + tx) / 2 + 4)} ${f((e + ty) / 2)} ${tx} ${ty}Q${f((bx + tx) / 2 - 8)} ${f((e + ty) / 2)} ${f(bx - (down ? 15 : -15))} ${e}`;
    shape = `<path d="M${f(L + r)} ${T}${down ? '' : t1.replace(/^L/, 'L')}H${f(L + w - r)}Q${f(L + w)} ${T} ${f(L + w)} ${f(T + r)}V${f(T + h - r)}Q${f(L + w)} ${f(T + h)} ${f(L + w - r)} ${f(T + h)}${down ? t1 : ''}H${f(L + r)}Q${f(L)} ${f(T + h)} ${f(L)} ${f(T + h - r)}V${f(T + r)}Q${f(L)} ${T} ${f(L + r)} ${T}z" fill="#fff"/>`;
  }
  const y0 = y - (lines.length - 1) * fs * .6 + fs * .35;
  return `<g class="cm-b">${ink(shape, 4)}<g class="cm-w" fill="${INK}" font-family="'Atkinson Hyperlegible',sans-serif" font-weight="700" font-size="${fs}" text-anchor="middle">${lines.map((l, i) => `<text x="${f(x)}" y="${f(y0 + i * fs * 1.2)}">${esc(l)}</text>`).join('')}</g></g>`;
}
/* a caption box in the corner: the story's own voice */
function caption(x, y, lines, o = {}) {
  const fs = 23, w = o.w || Math.max(...lines.map(l => l.length)) * fs * .53 + 32, h = lines.length * fs * 1.2 + 20;
  return ink(`<path d="M${x} ${y}h${f(w)}v${f(h)}h${f(-w)}z" fill="${o.c || '#FFF3B8'}"/>`, 3.5) + `<g fill="${INK}" font-family="'Atkinson Hyperlegible',sans-serif" font-weight="700" font-size="${fs}">${lines.map((l, i) => `<text x="${x + 16}" y="${f(y + 10 + fs * .85 + i * fs * 1.2)}">${esc(l)}</text>`).join('')}</g>`;
}
/* a sound word: big, tilted, outlined twice */
function sfx(x, y, t, c = '#FF5C8A', size = 70, rot = -8) {
  const a = `x="0" y="0" text-anchor="middle" font-family="'Fraunces',serif" font-weight="800" font-size="${size}" letter-spacing="1"`;
  return `<g transform="translate(${x} ${y}) rotate(${rot})"><text ${a} stroke="${INK}" stroke-width="${size * .24}" stroke-linejoin="round" fill="${INK}">${esc(t)}</text><text ${a} stroke="#fff" stroke-width="${size * .12}" stroke-linejoin="round" fill="#fff">${esc(t)}</text><text ${a} fill="${c}">${esc(t)}</text></g>`;
}
const dots = (c, o = .25, step = 22) => { const id = 'cmd' + (++uid); return `<pattern id="${id}" width="${step}" height="${step}" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="${step / 2}" cy="${step / 2}" r="${step * .23}" fill="${c}"/></pattern><rect width="600" height="470" fill="url(#${id})" opacity="${o}"/>`; };
const rays = (cx, cy, a, b, n = 16) => { let s = `<rect width="600" height="470" fill="${a}"/>`; for (let i = 0; i < n; i++) { const p = i / n * Math.PI * 2, q = (i + .5) / n * Math.PI * 2; s += `<path d="M${cx} ${cy}L${f(cx + Math.cos(p) * 900)} ${f(cy + Math.sin(p) * 900)}L${f(cx + Math.cos(q) * 900)} ${f(cy + Math.sin(q) * 900)}z" fill="${b}"/>`; } return s; };
const rng = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
/* ── places and props ── */
const FONT = "font-family=\"'Atkinson Hyperlegible',sans-serif\" font-weight=\"700\"";
const text = (x, y, t, size = 26, c = INK, anchor = 'middle') => `<text x="${x}" y="${y}" text-anchor="${anchor}" ${FONT} font-size="${size}" fill="${c}">${esc(t)}</text>`;
const table = (y = 372) => ink(`<path d="M-10 ${y}h620v${480 - y}H-10z" fill="#E9A66B"/><path d="M-10 ${y}h620" stroke-width="6"/>`) + `<path d="M0 ${y + 26}h600M60 ${y + 58}h220M360 ${y + 74}h190" stroke="#B9743C" stroke-width="4" opacity=".5" stroke-linecap="round"/>`;
const wall = (a, b) => `<rect width="600" height="470" fill="${a}"/>${dots(b, .28)}`;
const spark = (x, y, r = 15, c = '#FFE27A') => `<path d="M${x} ${y - r}l${r * .33} ${r * .7} ${r * .7} ${r * .3}-${r * .7} ${r * .3}-${r * .33} ${r * .7}-${r * .33}-${r * .7}-${r * .7}-${r * .3} ${r * .7}-${r * .3}z" fill="${c}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`;
const arrow = (x1, y1, x2, y2, c, w = 10) => { const a = Math.atan2(y2 - y1, x2 - x1), h = w * 1.9, hx = x2 - Math.cos(a) * h * .8, hy = y2 - Math.sin(a) * h * .8, p = q => f(hx + Math.cos(a + q) * h) + ' ' + f(hy + Math.sin(a + q) * h), d = `M${x1} ${y1}L${f(hx)} ${f(hy)}`, hd = `M${f(x2)} ${f(y2)}L${p(Math.PI / 2 + .35)}L${p(-Math.PI / 2 - .35)}z`; return `<path d="${d}" stroke="${INK}" stroke-width="${w + 6}" stroke-linecap="round"/><path d="${hd}" fill="${c}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/><path d="${hd}" fill="${c}"/>`; };
const sign = (x, y, w, h, lines, o = {}) => ink(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.r == null ? 10 : o.r}" fill="${o.c || '#fff'}"/>`, 4) + lines.map((l, i) => text(x + w / 2, y + h / 2 + (i - (lines.length - 1) / 2) * (o.fs || 28) * 1.2 + (o.fs || 28) * .35, l, o.fs || 28, o.t || INK)).join('');
/* writes the page partial of a story */
function build(slug, P) {
  const fs = require('fs'), path = require('path'), dir = path.join(__dirname, '../../layouts/partials/comics');
  const out = P.map((p, i) => `<li class="cm-p"><svg viewBox="0 0 600 470" role="img" aria-label="Panel ${i + 1}. ${esc(p.alt).replace(/"/g, '&quot;')}">${p.svg}</svg><p class="cm-t">${p.say.map(([w, t]) => `<b>${esc(w)}:</b> ${esc(t)}`).join(' ')}</p></li>`).join('\n');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, slug + '.html'), `{{- /* made by tools/comics/${slug}.js: edit that file, then run it with node */ -}}\n${out}\n`);
  console.log(slug, P.length + ' panels', Math.round(out.length / 1024) + ' KB');
}
module.exports = { text, table, wall, spark, arrow, sign, build, INK, f, g, ink, limb, hand, char, bubble, caption, sfx, dots, rays, rng, esc };
