/* Slime Swarm: a survival arcade for any topic. Tools work by themselves; the player moves, collects gems, and a full bar stops
   everything for one question. A right answer opens the strong shelf, so what the player knows decides how strong the hero is.
   Parts: 1 pictures · 2 the world (rules only, no drawing: the balance test runs it in Node) · 3 drawing · 4 the game. */
(function () {
'use strict';
var L = window.LLG, K = L.INK, PI2 = Math.PI * 2, W_ = '#FFFFFF', CR = '#FFF6E0';

/* ── 1. pictures: lists of [path, fill, line width, line colour, opacity]. One list makes both the SVG icon and the moving sprite ── */
function o(x, y, r, s) { s = s || r; return 'M' + (x - r) + ' ' + y + 'a' + r + ' ' + s + ' 0 1 0 ' + 2 * r + ' 0a' + r + ' ' + s + ' 0 1 0 ' + -2 * r + ' 0z'; }
function eyes(xs, y, r, look) { var a = '', b = '', h = ''; look = look == null ? 1 : look; xs.forEach(function (x) { a += o(x, y, r); b += o(x + look * r * .28, y + r * .1, r * .56); h += o(x + look * r * .28 + r * .2, y - r * .16, r * .2); }); return [[a, W_, 2.6], [b, K, 0], [h, W_, 0]]; }
function line(d, w, col, a) { return [d, 0, w || 3, col || K, a]; }
function goo(col, face, k) { // the slime body, feet at 0,0
  return [['M-27 -5C-31 -31 -15 -45 0 -45S31 -31 27 -5C20 3 -20 3 -27 -5z', col, 3.4], ['M-27 -6C-20 2 20 2 27 -6C28 -12 28 -17 26 -23C20 -9 -20 -9 -26 -23C-28 -17 -28 -12 -27 -6z', K, 0, 0, .13], line('M-17 -29Q-13 -38 -4 -39', 4.4, W_, .85), [o(-19, -21, 2.4), W_, 0, 0, .85]].concat(face || eyes([-7, 10], -24, 7.4).concat([line('M-3 -12q5 5 10 0', 2.8), [o(-15, -13, 3.6, 2.4) + o(18, -13, 3.6, 2.4), '#F0506E', 0, 0, .35]]), k || []);
}
function shift(p, x, y, s) { return p.map(function (q) { return {g: [x, y, s], q: q}; }); }
function tree(a, b, trunk, dots) { return [['M-10 -1C-6 -20 -8 -38 -5 -56H7C9 -38 7 -20 12 -1C5 5 -4 5 -10 -1z', trunk, 3.6], ['M-46 -56C-66 -60 -62 -94 -41 -93C-44 -122 -9 -134 4 -117C23 -134 56 -115 47 -91C67 -86 63 -56 43 -53C33 -41 -35 -41 -46 -56z', a, 3.8], ['M-34 -90C-34 -112 -8 -122 2 -107C-4 -96 -22 -84 -34 -90zM10 -96C22 -112 44 -104 38 -88C30 -82 16 -86 10 -96z', b, 0, 0, .75], ['M-46 -57C-34 -42 32 -42 43 -54C50 -56 55 -60 57 -66C40 -58 -34 -56 -57 -70C-56 -63 -52 -58 -46 -57z', K, 0, 0, .13]].concat(dots ? [[o(-22, -74, 5) + o(14, -70, 5) + o(30, -84, 5) + o(-4, -92, 5), dots, 2.4]] : []); }
function bush(a, b, dots) { return [['M-32 -3C-46 -8 -42 -28 -28 -27C-26 -44 2 -46 8 -34C22 -42 38 -28 32 -18C42 -12 38 0 28 1C14 5 -20 5 -32 -3z', a, 3.6], ['M-24 -26C-20 -38 0 -40 4 -30C-4 -22 -16 -20 -24 -26z', b, 0, 0, .8], [o(-20, -14, 4.6) + o(2, -20, 4.6) + o(20, -12, 4.6), dots, 2.2]]; }
function pine(a, b, cap) { var t = [['M-7 0V-22H8V0C4 4 -3 4 -7 0z', '#9A6A48', 3.4]]; [[0, 44, 48], [-34, 36, 46], [-66, 27, 44]].forEach(function (z) { var y = z[0] - 18, w = z[1], h = z[2]; t.push(['M' + -w + ' ' + y + 'Q' + -w * .4 + ' ' + (y - h * .5) + ' 0 ' + (y - h) + 'Q' + w * .4 + ' ' + (y - h * .5) + ' ' + w + ' ' + y + 'Q' + w * .5 + ' ' + (y + 9) + ' 0 ' + (y + 3) + 'Q' + -w * .5 + ' ' + (y + 9) + ' ' + -w + ' ' + y + 'z', a, 3.6], ['M' + -w * .52 + ' ' + (y - h * .42) + 'Q' + -w * .2 + ' ' + (y - h * .75) + ' 0 ' + (y - h) + 'Q' + w * .24 + ' ' + (y - h * .7) + ' ' + w * .52 + ' ' + (y - h * .42) + 'q-8 7 -15 -1q-7 8 -14 0q-7 8 -14 -1q-6 6 -10 2z', cap || b, cap ? 2.4 : 0, 0, cap ? 1 : .7]); }); return t; }
var rock = function (a, b) { return [['M-26 -2C-32 -16 -20 -32 -4 -32C14 -34 30 -20 28 -4C18 4 -16 4 -26 -2z', a, 3.6], ['M-16 -20C-10 -28 4 -30 10 -24C4 -18 -8 -14 -16 -20z', b, 0], line('M8 -10l7 -5M-10 -8l5 3', 2.6, K, .5)]; };
var ART = {
  /* the hero, a mushroom explorer: parts move on their own */
  cap: [[-40, -76, 80, 56], [['M-35 -31C-38 -56 -17 -71 0 -71S38 -56 35 -31C23 -24 -23 -24 -35 -31z', '#F0625F', 3.8], ['M-35 -31C-23 -24 23 -24 35 -31C24 -38 -24 -38 -35 -31z', '#F9CDA4', 3], [o(-15, -53, 7.5, 6.5) + o(9, -60, 6.5, 5) + o(21, -46, 5.5, 6) + o(-26, -40, 3.6, 4) + o(2, -44, 4.4, 3.6), CR, 2.2], line('M-25 -53Q-19 -64 -8 -66', 3.6, W_, .7)]],
  body: [[-30, -42, 60, 44], [['M-27 -29Q-29 -9 -20 -7H-10V-31z', '#7FBF8A', 3.4], line('M-26 -20H-14', 2.6), ['M-16 -6C-18 -22 -14 -37 0 -37S18 -22 16 -6C10 0 -10 0 -16 -6z', '#FFF0DA', 3.6], [o(2, -20, 2.9, 4.4) + o(12, -20, 2.9, 4.4), K, 0], [o(3, -21.6, 1.1) + o(13, -21.6, 1.1), W_, 0], [o(-4, -13, 3.4, 2.2) + o(15, -13, 2.4, 2.2), '#F0719F', 0, 0, .6], line('M5 -13q3 3 6 0', 2.4), ['M-15 -10Q0 -3 15 -10L15 -4Q0 2 -15 -4z', '#FBD34D', 2.6]]],
  foot: [[-9, -8, 18, 12], [[o(0, -2, 7, 4.6), '#C98B5E', 3]]],
  lamp: [[-9, -10, 18, 24], [line('M0 -8V-3', 2.4), ['M-6 -3H6L7 10H-7z', '#FFE98A', 2.8], [o(0, 4, 2.6, 3.6), '#F6912F', 0]]],
  /* tools and what they throw */
  spore: [[-12, -12, 24, 24], [[o(0, 0, 8.6), '#F797BE', 3], [o(-3, -3, 2) + o(3, 1, 1.8) + o(-2, 4, 1.4), CR, 0]]],
  spore5: [[-13, -13, 26, 26], [[o(0, 0, 9.6), '#FFD54A', 3], [o(-3, -3, 2.2) + o(3, 1, 2) + o(-2, 4, 1.6), W_, 0]]],
  acorn: [[-18, -24, 36, 48], [['M-11 -2C-12 11 -4 17 0 20C4 17 12 11 11 -2z', '#E3B071', 3.2], ['M-14 -2C-15 -15 15 -15 14 -2C8 2 -8 2 -14 -2z', '#A8683A', 3.2], line('M0 -12q1 -6 5 -8', 3.2), line('M-5 4v6', 2.6, W_, .8)]],
  bird: [[-20, -16, 42, 32], [[o(13, 0, 6.6), K, 0], [o(15, -3, 1.8) + o(15, 3, 1.8), W_, 0], [o(-1, 0, 14, 11.5), '#EF5548', 3.2], line('M-15 0H11', 2.6), [o(-7, -5.6, 2.6) + o(3, -5.6, 2.6) + o(-7, 5.6, 2.6) + o(3, 5.6, 2.6), K, 0]]],
  bird5: [[-20, -16, 42, 32], [[o(13, 0, 6.6), K, 0], [o(15, -3, 1.8) + o(15, 3, 1.8), W_, 0], [o(-1, 0, 14, 11.5), '#FFC933', 3.2], line('M-15 0H11', 2.6), [o(-7, -5.6, 2.6) + o(3, -5.6, 2.6) + o(-7, 5.6, 2.6) + o(3, 5.6, 2.6), '#D8412F', 0]]],
  cloud: [[-36, -26, 72, 40], [['M-25 9C-34 9 -34 -6 -23 -7C-23 -21 -4 -25 2 -14C11 -23 27 -14 24 -4C34 -3 33 9 24 9z', '#E3F0FA', 3.4], ['M-25 9H24C30 9 32 5 31 1C16 5 -18 5 -31 1C-32 5 -30 9 -25 9z', '#8FB9DE', 0, 0, .7], [o(-6, -3, 2.2, 3) + o(7, -3, 2.2, 3), K, 0], line('M-2 2q2.5 2 5 0', 2)]],
  seed: [[-14, -9, 30, 18], [line('M-9 0H5', 2.6, '#8A6A3A'), line('M5 0L13 -6M5 0L15 0M5 0L13 6M5 0L10 -7M5 0L10 7', 2, W_), [o(-9, 0, 3.6, 2.6), '#C98B3C', 2]]],
  bub: [[-20, -20, 40, 40], [[o(0, 0, 16), '#BDEBF7', 0, 0, .55], [o(0, 0, 16), 0, 3, '#2C86B8'], line('M-9 -4Q-7 -11 0 -12', 3.4, W_), [o(7, 7, 2.4), W_, 0, 0, .9]]],
  leafb: [[-16, -70, 80, 140], [['M0 -62C44 -56 62 -26 60 2C58 34 38 58 0 64C22 40 30 22 30 0S22 -40 0 -62z', '#7CC96F', 3.4], line('M10 -54C40 -34 46 -16 45 2C44 24 34 44 12 56', 2.6, '#2F7A45'), line('M44 -14l12 -6M46 4l14 0M42 22l13 6M34 -34l9 -9M34 40l9 9', 2.4, '#2F7A45')]],
  fly: [[-16, -14, 32, 28], [[o(-3, -6, 8, 4.6), W_, 2.2, K, .85], [o(-6, 1, 7, 5), '#FFE45C', 2.6], [o(5, 1, 5), '#7A4A8F', 2.6], [o(6.5, 0, 1.5), W_, 0]]],
  moss: [[-30, -20, 60, 40], [['M-26 2C-28 -10 -14 -16 -4 -13C6 -18 26 -12 26 0C27 11 12 15 0 13C-12 16 -25 12 -26 2z', '#5EC9A2', 0, 0, .8], [o(-13, -2, 4) + o(3, -5, 5) + o(14, 3, 4) + o(-3, 6, 3.4), '#C9FF8F', 0, 0, .95]]],
  shot: [[-14, -14, 28, 28], [[o(0, 0, 10.5), '#8A5BD6', 3.2], [o(0, 0, 6), '#D9B8FF', 0], [o(-3, -3, 2.2), W_, 0]]],
  shade: [[-20, -8, 40, 16], [[o(0, 0, 20, 7.2), K, 0, 0, .2]]],
  /* icons that are only pictures */
  i_darts: [[-25, -25, 50, 50], [[o(-9, 8, 11), '#F797BE', 3.2], [o(10, 10, 8), '#F5B8D3', 3], [o(4, -9, 12), '#F27CAC', 3.2], [o(0, -12, 2.6) + o(8, -7, 2.4) + o(-12, 5, 2.4) + o(-6, 11, 2) + o(10, 9, 2), CR, 0]]],
  i_seeds: [[-25, -25, 50, 50], [line('M0 24C-2 14 1 8 0 0', 3.4, '#4C9A57'), line('M0 -5L-17 -10M0 -5L-15 5M0 -5L-9 -20M0 -5L2 -22M0 -5L13 -17M0 -5L18 -6M0 -5L15 8M0 -5L5 11M0 -5L-6 11', 2.2), [o(-18, -11, 4) + o(-16, 6, 4) + o(-10, -20, 4) + o(2, -21, 4) + o(14, -17, 4) + o(19, -5, 4) + o(16, 9, 4) + o(6, 12, 4) + o(-7, 12, 4), W_, 2.2], [o(0, -5, 5), '#C98B3C', 2.6]]],
  i_wand: [[-25, -25, 50, 50], [line('M-3 5L-18 22', 5, K), line('M-3 5L-17 21', 2, '#F5B8D3'), [o(4, -4, 12), '#BDEBF7', 5, K], line('M-2 -8q3 -4 7 -4', 2.6, W_), [o(18, 13, 5), '#BDEBF7', 2.4]]],
  i_sun: [[-25, -25, 50, 50], [line('M0 -23V-17M0 23V17M-23 0H-17M23 0H17M-16 -16L-12 -12M16 16L12 12M-16 16L-12 12M16 -16L12 -12', 4.2, '#E5932B'), [o(0, 0, 12.5), '#FFD54A', 3.2], [o(-4, -1, 1.8, 2.4) + o(5, -1, 1.8, 2.4), K, 0], line('M-3 5q3.5 3 7 0', 2.2)]],
  i_fern: [[-25, -25, 50, 50], [['M-20 20C-14 -8 0 -20 20 -22C22 0 8 18 -20 20z', '#7CC96F', 3.4], line('M-20 20C-8 4 4 -8 16 -18M-10 7l-2 -10M-2 -1l-1 -11M-6 11l10 1M3 2l11 0', 2.6, '#2F7A45')]],
  i_bell: [[-25, -25, 50, 50], [[o(0, 14, 5), '#C98B3C', 3], ['M-17 12C-11 7 -14 -15 0 -16S11 7 17 12z', '#FFD54A', 3.4], line('M0 -16V-21', 3.4), line('M-7 -3Q-6 -9 -2 -10', 3, W_), line('M-22 -8Q-26 0 -23 6M22 -8Q26 0 23 6', 2.6)]],
  i_fly: [[-25, -25, 50, 50], [[o(-6, 3, 19, 17), '#FFF3A3', 0, 0, .9]].concat(shift([[o(-3, -6, 8, 4.6), W_, 2], [o(-6, 1, 7, 5), '#FFE45C', 2.2], [o(5, 1, 5), '#7A4A8F', 2.2], [o(6.5, 0, 1.5), W_, 0]], 1, 2, 1.45))],
  i_moss: [[-25, -25, 50, 50], [['M-22 12C-24 -4 -12 -8 -8 -6C-4 -18 14 -16 14 -4C24 -4 24 10 20 13C10 18 -14 18 -22 12z', '#5EC9A2', 3.4], [o(-12, 4, 3.6) + o(3, -4, 4.4) + o(13, 6, 3.4) + o(0, 9, 3), '#D9FF9E', 1.8]]],
  i_quick: [[-25, -25, 50, 50], [line('M0 22V2', 4, '#3C8A4C'), ['M0 4C-2 -12 -14 -16 -23 -12C-21 2 -10 8 0 4z', '#8FD47E', 3.2], ['M0 0C2 -18 12 -24 22 -21C22 -6 12 3 0 0z', '#6CC06A', 3.2], line('M-12 20H12', 3.4)]],
  i_roots: [[-25, -25, 50, 50], [['M-3 -8C-10 -24 -16 -20 -18 -23M0 -8V-23M3 -8C8 -22 14 -18 18 -22', 0, 3.6, '#3C8A4C'], ['M-14 -5C-14 -12 14 -12 14 -5C14 8 4 14 1 24C-4 14 -14 8 -14 -5z', '#F0719F', 3.4], line('M-8 1h6M4 7h5M-7 -5q2 -2 5 -2', 2.4, W_)]],
  i_wide: [[-25, -25, 50, 50], [['M0 21C-24 17 -26 -8 -20 -17C-10 -17 -4 -14 0 -21C4 -14 10 -17 20 -17C26 -8 24 17 0 21z', '#A6DB74', 3.4], line('M0 21V-10M0 8L-13 -5M0 8L13 -5', 2.8, '#3C8A4C')]],
  i_dew: [[-25, -25, 50, 50], [['M0 -22C5 -9 16 -2 16 8C16 17 9 22 0 22S-16 17 -16 8C-16 -2 -5 -9 0 -22z', '#7CC8E4', 3.4], line('M-9 8Q-8 15 -1 16', 3.4, W_), line('M0 -1V9M-5 4H5', 3.4, W_)]],
  i_boots: [[-25, -25, 50, 50], [['M-19 -18H-5V2C-1 6 5 6 5 14H-19z', '#F6912F', 3.4], ['M2 -12H15V6C19 9 24 10 23 18H2z', '#FFB45C', 3.4], line('M-19 14H5M2 18H23', 4.4), line('M-19 -11H-5M2 -5H15', 2.8, W_)]],
  i_cap: [[-25, -25, 50, 50], [['M-9 6H9V18C5 22 -5 22 -9 18z', '#FFF0DA', 3.2], ['M-23 6C-24 -12 -11 -21 0 -21S24 -12 23 6C14 11 -14 11 -23 6z', '#F0625F', 3.4], [o(-9, -7, 4.6) + o(6, -11, 4) + o(14, 0, 3.6) + o(0, 2, 3), CR, 1.8]]],
  i_magnet: [[-25, -25, 50, 50], [['M-19 -16H-7V3C-7 12 7 12 7 3V-16H19V4C19 27 -19 27 -19 4z', '#CDA6F7', 3.4], ['M-19 -16H-7V-7H-19zM7 -16H19V-7H7z', W_, 3.2]]],
  i_sip: [[-25, -25, 50, 50], [['M0 20C-26 4 -22 -16 -10 -16C-4 -16 0 -11 0 -8C0 -11 4 -16 10 -16C22 -16 26 4 0 20z', '#F58A9B', 3.4], line('M0 -5V9M-7 2H7', 4, W_)]],
  i_sweep: [[-25, -25, 50, 50], [['M-13 -8L0 -20L13 -8L8 12H-8z', '#5FD0CF', 3.4], line('M-13 -8H13M-5 -8L-2 11M5 -8L2 11', 2.2), line('M-23 6l6 3M23 6l-6 3M-19 18l6 -2M19 18l-6 -2', 3)]],
  i_puff: [[-25, -25, 50, 50], [['M-14 10C-24 9 -23 -5 -13 -5C-12 -17 4 -19 8 -9C18 -13 24 2 15 9C8 14 -6 14 -14 10z', '#E8EDF3', 3.4], line('M-7 1Q-3 -6 3 -3T9 2', 2.8), line('M-22 18H-8M0 20H16', 3)]],
  i_grit: [[-25, -25, 50, 50], [['M0 -22L6 -7L22 -6L10 5L14 21L0 12L-14 21L-10 5L-22 -6L-6 -7z', '#FFD54A', 3.4]]],
  i_feast: [[-25, -25, 50, 50], [['M-21 0H21C21 14 12 20 0 20S-21 14 -21 0z', '#A6CBEE', 3.4], [o(-9, -4, 7) + o(8, -5, 8) + o(0, -10, 7), '#F0719F', 3]]],
  gem1: [[-11, -14, 22, 28], [['M0 -11L8 -3L0 11L-8 -3z', '#3FD0D4', 2.8], ['M0 -11L3 -3L0 11L-3 -3z', '#B5F6F2', 0]]],
  gem3: [[-13, -16, 26, 32], [['M0 -13L10 -4L0 13L-10 -4z', '#FFCB2E', 3], ['M0 -13L4 -4L0 13L-4 -4z', '#FFF2A8', 0]]],
  gem8: [[-16, -19, 32, 38], [['M0 -16L12 -5L0 16L-12 -5z', '#FF6FAE', 3.2], ['M0 -16L5 -5L0 16L-5 -5z', '#FFD0E4', 0]]],
  heart: [[-14, -14, 28, 28], [['M0 11C-15 2 -13 -10 -6 -10C-2 -10 0 -7 0 -5C0 -7 2 -10 6 -10C13 -10 15 2 0 11z', '#F0506E', 3], line('M-7 -5q1 -2 3 -2', 2.4, W_)]],
  /* what comes from the edges */
  jelly: [[-42, -66, 84, 70], shift(goo('#7FC4F5', []), 0, 0, 1.42).concat(shift(goo('#F797BE', eyes([-7, 10], -24, 7).concat([line('M-3 -12q5 5 10 0', 3)])), 2, -9, .6), shift([line('M-17 -29Q-13 -38 -4 -39', 4.4, W_, .9)], 0, 0, 1.42))],
  cube: [[-34, -62, 68, 66], [['M-26 -46Q-27 -52 -19 -52H19Q27 -52 26 -46L29 -7Q29 1 20 1H-20Q-29 1 -29 -7z', '#FFB3CC', 3.6], ['M-27 -36V-46Q-27 -52 -19 -52H19Q27 -52 27 -46V-34Q21 -27 15 -34Q9 -40 3 -33Q-3 -25 -9 -33Q-15 -40 -27 -36z', '#8A4B32', 3], [o(4, -56, 6), '#EF4B4B', 3]].concat(eyes([-9, 11], -20, 6.6), [line('M-4 -9h9', 3)])],
  flut0: [[-46, -58, 92, 62], [['M-20 -30C-34 -54 -46 -50 -42 -38C-46 -34 -42 -26 -36 -28C-34 -20 -26 -20 -20 -22zM20 -30C34 -54 46 -50 42 -38C46 -34 42 -26 36 -28C34 -20 26 -20 20 -22z', '#C79BF2', 3.2]].concat(shift(goo('#9B6BE0', eyes([-8, 9], -25, 8).concat([line('M-5 -10q5 -4 10 0', 3), ['M-4 -11l2 5 3 -5z', W_, 1.6]])), 0, -3, .82))],
  flut1: [[-46, -58, 92, 62], [['M-20 -22C-34 -26 -46 -16 -42 -6C-38 -2 -32 -4 -31 -8C-26 -4 -20 -8 -18 -14zM20 -22C34 -26 46 -16 42 -6C38 -2 32 -4 31 -8C26 -4 20 -8 18 -14z', '#C79BF2', 3.2]].concat(shift(goo('#9B6BE0', eyes([-8, 9], -25, 8).concat([line('M-5 -10q5 -4 10 0', 3), ['M-4 -11l2 5 3 -5z', W_, 1.6]])), 0, -3, .82))],
  snail: [[-40, -58, 84, 62], [['M-34 -2C-24 -12 0 -14 16 -14L20 -36C22 -44 36 -42 36 -32C36 -14 34 0 24 0H-30C-36 0 -38 0 -34 -2z', '#F5D58A', 3.4], line('M23 -40L20 -52M31 -40L34 -52', 3), [o(20, -53, 4) + o(34, -53, 4), W_, 2.4], [o(21, -53, 1.8) + o(35, -53, 1.8), K, 0], [o(-8, -26, 23), '#E8785A', 3.6], line('M-8 -26m0 0c4 -4 9 2 4 7c-8 6 -19 -3 -14 -13c7 -13 27 -7 27 8', 3.2), line('M-24 -36q4 -7 11 -9', 3.4, W_, .8), line('M25 -26q4 3 7 0', 2.6)]],
  shell: [[-34, -54, 62, 58], [[o(-3, -25, 26, 25), '#E8785A', 3.6], line('M-3 -25m0 0c4 -4 10 2 5 8c-9 7 -21 -4 -16 -15c8 -14 30 -8 30 9', 3.2), line('M-20 -36q4 -7 11 -9', 3.4, W_, .8), ['M10 -9C20 -14 26 -8 22 0H2z', '#7A4A17', 3]]],
  burr: [[-32, -58, 64, 62], [['M0 -54L7 -47L16 -51L19 -41L28 -39L26 -29L31 -22L23 -16L22 -6L12 -6L4 0L-3 -5L-13 -1L-17 -10L-27 -12L-25 -22L-31 -30L-23 -36L-22 -46L-12 -46z', '#A9764A', 3.4], [o(1, -25, 17), '#F3D3A4', 2.8]].concat(eyes([-5, 9], -29, 6.4), [line('M-10 -38l9 3M14 -38l-9 3', 3), line('M-3 -16q5 -4 10 0', 2.8)])],
  frog: [[-38, -52, 76, 56], [['M-32 -4C-38 -30 -20 -38 0 -38S38 -30 32 -4C24 3 -24 3 -32 -4z', '#4FB58B', 3.6], ['M-22 -5C-20 -20 20 -20 22 -5C12 1 -12 1 -22 -5z', '#F9E9A8', 2.6], [o(-15, -38, 10) + o(15, -38, 10), '#4FB58B', 3.4]].concat(eyes([-15, 15], -39, 6.4), [line('M-16 -21Q0 -13 16 -21', 3), [o(-25, -20, 4, 3) + o(25, -20, 4, 3), '#F0719F', 0, 0, .6]])],
  mist: [[-32, -64, 64, 68], [['M-24 -30C-24 -50 -12 -60 0 -60S24 -50 24 -30V-3C24 3 18 3 14 -3L7 -10L0 -2L-7 -10L-14 -3C-18 3 -24 3 -24 -3z', '#C9D4F5', 3.2, K, .9], ['M-24 -20V-3C-24 3 -18 3 -14 -3L-7 -10L0 -2L7 -10L14 -3C18 3 24 3 24 -3V-20C14 -8 -14 -8 -24 -20z', '#8C9BE0', 0, 0, .35], [o(-7, -36, 4.6, 7) + o(9, -36, 4.6, 7), K, 0], [o(-6, -39, 1.6) + o(10, -39, 1.6), W_, 0], [o(1, -22, 5, 6), K, 0]]],
  crab: [[-46, -48, 92, 52], [line('M-20 -10L-34 -2M-18 -5L-28 2M20 -10L34 -2M18 -5L28 2', 4), ['M-28 -22C-44 -22 -46 -42 -34 -44L-32 -36L-26 -42C-20 -36 -22 -26 -28 -22zM28 -22C44 -22 46 -42 34 -44L32 -36L26 -42C20 -36 22 -26 28 -22z', '#FF8A4C', 3.2], ['M-26 -14C-26 -32 26 -32 26 -14C24 0 -24 0 -26 -14z', '#FF7043', 3.6], line('M-7 -28V-36M7 -28V-36', 3)].concat(eyes([-7, 7], -38, 5.6), [line('M-6 -12q6 5 12 0', 3), [o(-16, -14, 3.4, 2.4) + o(16, -14, 3.4, 2.4), W_, 0, 0, .5]])],
  mouse: [[-38, -52, 72, 56], [line('M-14 -6C-30 -2 -34 -14 -28 -20', 3.4, '#C77D93'), ['M-26 -44C-12 -52 2 -40 0 -26C-2 -14 -28 -12 -32 -24C-34 -32 -30 -36 -26 -44z', '#D9B992', 3.2], line('M-22 -34h12M-16 -40v12', 2.6), ['M-14 -2C-18 -20 0 -30 14 -24C28 -20 30 -6 28 -3C20 2 -6 3 -14 -2z', '#AEB9C7', 3.4], [o(6, -29, 8), '#F5B8D3', 3], [o(17, -15, 2.8), K, 0], [o(29, -6, 3), '#F0506E', 2.4], ['M3 -20Q14 -26 24 -19L22 -11Q13 -16 4 -12z', K, 0, 0, .28]]],
  kingx: [[-34, -78, 68, 82], goo('#B07CF0', eyes([-9, 11], -25, 8).concat([['M-10 -11Q1 -2 14 -11Q12 -3 2 -3Q-8 -3 -10 -11z', '#7A1F3D', 2.4], line('M-16 -35l11 4M20 -35l-11 4', 3)]), [['M-15 -42L-19 -64L-8 -54L0 -68L9 -54L20 -63L16 -42Q0 -37 -15 -42z', '#FFD02E', 3.2], [o(0, -49, 3) + o(-10, -48, 2.2) + o(10, -48, 2.2), '#F0506E', 1.6]])],
  burrx: [[-40, -76, 80, 80], [['M0 -56L8 -49L18 -53L21 -42L31 -39L28 -29L34 -21L25 -15L24 -4L13 -5L4 1L-4 -4L-15 0L-19 -10L-30 -12L-27 -22L-34 -31L-25 -37L-24 -48L-13 -48z', '#D15A7C', 3.4], [o(1, -25, 19), '#FBD9C0', 2.8]].concat(eyes([-6, 10], -29, 7), [line('M-13 -40l11 4M17 -40l-10 4', 3.4), line('M-5 -14q7 -5 13 0', 3), ['M-20 -50Q0 -42 22 -51L19 -56Q12 -57 12 -72Q0 -76 -10 -71Q-9 -57 -18 -55z', '#3E46A8', 3.2], line('M-10 -59Q1 -54 12 -59', 4, '#FFD54A')])],
  mothx: [[-66, -70, 132, 74], [['M-10 -34C-30 -72 -66 -68 -62 -44C-60 -32 -46 -30 -36 -30C-54 -26 -54 -4 -38 -4C-22 -4 -12 -18 -8 -26zM10 -34C30 -72 66 -68 62 -44C60 -32 46 -30 36 -30C54 -26 54 -4 38 -4C22 -4 12 -18 8 -26z', '#F3A24F', 3.4], [o(-45, -48, 9) + o(45, -48, 9) + o(-36, -16, 6) + o(36, -16, 6), '#FFF2C4', 2.8], [o(-45, -48, 4) + o(45, -48, 4), '#A4366B', 0], ['M-13 -40C-13 -58 13 -58 13 -40L10 -8Q0 4 -10 -8z', '#8A4B72', 3.4], line('M-5 -52Q-10 -64 -18 -65M5 -52Q10 -64 18 -65', 3)].concat(eyes([-5.5, 6.5], -42, 5.6, 0), [line('M-4 -31q4 4 9 0', 2.6), line('M-10 -22H10M-9 -13H9', 2.6, '#F3A24F')])],
  gloopx: [[-46, -72, 92, 78], [['M-38 -4C-46 -34 -30 -56 -14 -58C-10 -66 8 -68 14 -58C32 -56 46 -32 38 -4C36 4 28 2 24 -3C20 4 10 5 6 -2C0 5 -10 5 -14 -2C-20 4 -34 5 -38 -4z', '#3FB8A5', 3.4], ['M-38 -5C-34 5 -20 4 -14 -2C-10 5 0 5 6 -2C10 5 20 4 24 -3C28 2 36 4 38 -5C41 -14 40 -24 37 -32C28 -14 -26 -12 -39 -30C-41 -22 -41 -14 -38 -5z', '#0B4F5C', 0, 0, .28], ['M-26 -12l7 -7l7 3l-2 7l-8 3z', '#F6AC80', 2, K, .75], [o(24, -14, 5), '#FBE27D', 2, K, .7], line('M-27 -40Q-22 -51 -12 -52', 4.4, W_, .85), ['M-20 -55L-30 -70L-10 -60zM18 -56L30 -69L9 -61z', '#FFF2C4', 3]].concat(eyes([-15, 1, 17], -37, 7.2), [line('M-24 -48l13 4M27 -48l-13 4', 3.4), ['M-15 -22Q2 -12 19 -22Q16 -8 2 -8Q-12 -8 -15 -22z', '#5A1238', 2.8], ['M-9 -19l3 5 3 -4zM7 -18l3 4 4 -6z', W_, 1.4]])],
  /* small friends that never hurt */
  bunny: [[-20, -36, 40, 40], [['M2 -18C-4 -34 2 -36 5 -34C10 -30 9 -22 9 -18zM10 -18C8 -32 14 -34 17 -31C19 -27 16 -20 15 -17z', '#FFF3E6', 2.8], [o(-13, -6, 4.4), W_, 2.4], ['M-13 -2C-16 -16 0 -18 6 -16C14 -20 21 -12 17 -6C14 1 -8 2 -13 -2z', '#F6E1CB', 3], [o(12, -11, 1.9), K, 0], [o(17.5, -8, 1.8), '#F0719F', 0]]],
  squir: [[-26, -36, 48, 40], [['M-10 -3C-26 -4 -26 -34 -10 -32C0 -30 -8 -20 -4 -12z', '#D9703A', 3], ['M-10 -1C-12 -14 0 -18 5 -16C6 -26 20 -26 20 -15C20 -8 12 -8 11 -1z', '#E8874B', 3], ['M8 -22l1 -8l6 6z', '#E8874B', 2.4], [o(14, -16, 1.9), K, 0], [o(10, -6, 4), '#A8683A', 2.2]]],
  chick: [[-18, -32, 36, 36], [['M-13 -4C-16 -26 -4 -30 2 -30S17 -24 14 -4C8 2 -8 2 -13 -4z', '#5E6FB8', 3], ['M-5 -3C-7 -18 12 -20 11 -3C7 1 -1 1 -5 -3z', W_, 0], [o(4, -20, 1.9) + o(10, -20, 1.9), K, 0], ['M5 -16l9 2l-8 3z', '#F6912F', 2]]],
  bfly: [[-13, -12, 26, 24], [['M-1 0C-4 -13 -14 -10 -11 -3C-12 -1 -10 1 -8 1C-12 5 -7 11 -1 3zM1 0C4 -13 14 -10 11 -3C12 -1 10 1 8 1C12 5 7 11 1 3z', '#FFF', 2.2], line('M0 -5V6', 3)]],
  /* things that stand on the ground */
  t1: [[-68, -132, 136, 138], tree('#63B96B', '#8FDB80', '#A8764A', '#F0625F')], t2: [[-68, -132, 136, 138], tree('#F5A8C8', '#FFD0E2', '#9A6A48', 0)], b1: [[-44, -48, 88, 54], bush('#58AF66', '#86D47C', '#FFF')], b2: [[-44, -48, 88, 54], bush('#7CC46A', '#A8E08A', '#F0719F')],
  r1: [[-34, -38, 68, 44], rock('#C3CBD6', '#E6EBF1')],
  fl: [[-24, -74, 48, 78], [line('M0 0C-4 -18 3 -32 0 -48', 4.4, '#3C8A4C'), ['M0 -14C-14 -26 -20 -14 -22 -10C-14 -4 -4 -6 0 -14z', '#6CC06A', 3], ['M0 -52C-22 -46 -24 -62 -12 -62C-20 -74 -4 -78 0 -67C6 -78 20 -72 12 -62C24 -60 22 -46 0 -52z', '#FF9BC4', 3.2], [o(0, -58, 6), '#FFD54A', 3]]],
  a1: [[-68, -132, 136, 138], tree('#F0823A', '#FFB25A', '#8A5A3A', '#FFDB6E')], a2: [[-68, -132, 136, 138], tree('#D94F3D', '#F5825C', '#7A4A34', 0)], a3: [[-44, -48, 88, 54], bush('#E0A02E', '#FFD063', '#C8452F')],
  pk: [[-32, -46, 64, 50], [line('M1 -34C0 -42 6 -44 9 -43', 5, '#3C8A4C'), ['M-26 -12C-30 -34 -10 -36 0 -33C10 -36 30 -34 26 -12C24 4 -24 4 -26 -12z', '#FF9A3C', 3.6], line('M-10 -33C-18 -24 -16 -6 -10 0M10 -33C18 -24 16 -6 10 0M0 -33V1', 2.6, '#C0561A'), ['M-14 -20l8 0l-4 -7zM6 -20l8 0l-4 -7zM-13 -12Q0 -3 13 -12L9 -7H-9z', '#FFE98A', 2.2]]],
  lg: [[-40, -34, 80, 38], [['M-34 -4C-40 -16 -34 -26 -26 -26H26C36 -26 38 -4 28 -1H-28C-32 -1 -33 -2 -34 -4z', '#B07A4C', 3.6], [o(28, -13, 8, 12.5), '#EFCB98', 3.2], line('M28 -13m-3 0a3 5 0 1 0 6 0a3 5 0 1 0 -6 0', 2), line('M-24 -18H8M-20 -9H2', 2.4, K, .5)]],
  s1: [[-50, -134, 100, 140], pine('#4E9A93', '#7CC3BB', '#FFFFFF')], s2: [[-50, -134, 100, 140], pine('#5D7FC0', '#8DA8DB', '#F4F9FF')], s3: [[-34, -38, 68, 44], rock('#9FB3D6', '#FFFFFF')],
  cr: [[-32, -66, 64, 70], [['M-22 0L-26 -26L-15 -38L-5 -24L-4 0z', '#9BE3F2', 3.4], ['M-6 0L-9 -46L4 -62L14 -44L12 0z', '#C3B6FA', 3.4], ['M8 0L13 -24L23 -30L28 -16L22 0z', '#F5B8E3', 3.4], line('M4 -56V-6M-15 -32L-14 -4M22 -26L18 -4', 2.6, W_, .9)]],
  sn: [[-34, -78, 68, 82], [line('M-20 -32L-32 -42M20 -32L31 -44', 3.4, '#7A4A17'), [o(0, -17, 22, 19), W_, 3.4], [o(0, -48, 15), W_, 3.4], ['M-13 -60Q0 -55 13 -60L11 -74Q0 -77 -11 -74z', '#7A5CC7', 3], [o(-4, -49, 2) + o(6, -49, 2) + o(0, -22, 2.2) + o(0, -13, 2.2), K, 0], ['M1 -45l14 3l-14 2z', '#F6912F', 2], ['M-14 -36Q0 -29 14 -36L13 -30Q0 -24 -13 -30z', '#F0506E', 2.4]]],
  lp: [[-20, -64, 40, 68], [['M-4 0C-3 -18 -3 -30 -3 -38H4C4 -28 4 -14 6 0Q1 3 -4 0z', '#F6E3C2', 3.2], ['M-17 -36C-18 -54 -6 -60 0 -60S18 -54 17 -36C10 -31 -10 -31 -17 -36z', '#FFD76A', 3.4], [o(-6, -47, 3.4) + o(6, -50, 3) + o(8, -41, 2.4), W_, 0]]]
};
/* slimes in colours that stand out on each ground */
['#7C8BF2', '#45BFA8', '#F58FB4'].forEach(function (k, i) { ART['blob' + i] = [[-33, -50, 66, 54], goo(k)]; });
['#FFD23F', '#B7E34B', '#FFB648'].forEach(function (k, i) { ART['mini' + i] = [[-33, -58, 66, 62], goo(k, eyes([2], -25, 11).concat([line('M-3 -8q5 3 10 0', 3.2)]), [line('M0 -45q-2 -9 6 -10', 3.4)])]; });
[3, 2, 1].forEach(function (n) { var p = []; [['#8FD46B', 0], ['#FFC04A', -29], ['#FF8FA8', -58]].slice(0, n).forEach(function (z, i) { p = p.concat(shift(goo(z[0]), i % 2 ? 2 : -1, z[1], .92 - i * .08)); }); ART['stack' + n] = [[-32, -48 - (n - 1) * 29, 64, 52 + (n - 1) * 29], p]; });
var CARRY = {}; // colours for the bubbles each one leaves behind
function parts(k) { return ART[k][1]; }
function svgOf(p) { return p.map(function (q) { if (q.g) return '<g transform="translate(' + q.g[0] + ' ' + q.g[1] + ') scale(' + q.g[2] + ')">' + svgOf([q.q]) + '</g>'; return '<path d="' + q[0] + '" fill="' + (q[1] || 'none') + '"' + (q[2] ? ' stroke="' + (q[3] || K) + '" stroke-width="' + q[2] + '" stroke-linejoin="round" stroke-linecap="round"' : '') + (q[4] ? ' opacity="' + q[4] + '"' : '') + '/>'; }).join(''); }
function icon(k) { var b = ART[k][0]; return '<svg viewBox="' + b.join(' ') + '" aria-hidden="true">' + svgOf(parts(k)) + '</svg>'; }
function at(k, x, y, s, flip) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + (flip ? -s : s) + ' ' + s + ')">' + svgOf(parts(k)) + '</g>'; }
function hero(x, y, s) { return at('foot', x - 8 * s, y, s) + at('foot', x + 8 * s, y, s) + at('body', x, y, s) + at('cap', x, y, s) + at('lamp', x + 22 * s, y - 12 * s, s); }
function paint(c, p) { p.forEach(function (q) { if (q.g) { c.save(); c.translate(q.g[0], q.g[1]); c.scale(q.g[2], q.g[2]); paint(c, [q.q]); c.restore(); return; } var d = q.P || (q.P = new Path2D(q[0])); c.globalAlpha = q[4] || 1; if (q[1]) { c.fillStyle = q[1]; c.fill(d); } if (q[2]) { c.strokeStyle = q[3] || K; c.lineWidth = q[2]; c.stroke(d); } c.globalAlpha = 1; }); }

/* ── 2. the world: rules only ─────────────────────────────────────────────────────────────────────── */
/* n name, w the line on the card for levels 1 to 4, and the power that turns level 4 into a golden tool */
var TOOLS = {
  darts: {n: 'Spore Darts', i: 'i_darts', t: 'pink', w: ['Throws a spore at the nearest slime', 'Throws 2 spores', '3 spores, and each goes through one slime', '4 stronger spores'], mix: 'quick', g: 'Spore Storm', gw: 'A golden storm of spores that never stops'},
  acorn: {n: 'Acorn Loop', i: 'acorn', t: 'brown', w: ['An acorn flies out and comes back', 'Bigger hits', '2 acorns', '3 acorns, bigger hits']},
  ring: {n: 'Ladybird Ring', i: 'bird', t: 'red', w: ['2 ladybirds fly around you', '3 ladybirds', '4 ladybirds, wider ring', '5 ladybirds, bigger hits'], mix: 'wide', g: 'Ladybird Parade', gw: 'Two golden rings, 12 ladybirds'},
  cloud: {n: 'Rain Cloud', i: 'cloud', t: 'blue', w: ['A cloud rains on the biggest group', 'Wider rain', '2 clouds', 'Heavy rain'], mix: 'dew', g: 'Rainbow Rain', gw: '3 rainbow clouds. Their rain heals you too'},
  seeds: {n: 'Dandelion', i: 'i_seeds', t: 'green', w: ['Blows 8 seeds in every direction', '11 seeds', '14 seeds that go through slimes', '18 seeds, bigger hits']},
  wand: {n: 'Bubble Wand', i: 'i_wand', t: 'teal', w: ['A big bubble bursts and slows slimes', 'Bigger bursts', '2 bubbles', '3 bubbles, bigger hits']},
  sun: {n: 'Sun Ray', i: 'i_sun', t: 'yellow', w: ['A warm ray turns around you', 'A longer ray', '2 rays', '3 long rays']},
  fern: {n: 'Fern Sweep', i: 'i_fern', t: 'green', w: ['Sweeps in front of you', 'A longer sweep', 'Sweeps behind you too', 'Longer, bigger hits']},
  bell: {n: 'Bell Song', i: 'i_bell', t: 'orange', w: ['A ring of sound pushes slimes away', 'A wider ring', 'Rings more often', 'Wide, loud and strong']},
  flies: {n: 'Fireflies', i: 'i_fly', t: 'indigo', w: ['A firefly hunts slimes for you', '2 fireflies', '3 fireflies', '5 fireflies']},
  moss: {n: 'Glow Moss', i: 'i_moss', t: 'teal', w: ['Leaves glowing moss where you walk', 'Bigger patches', 'Patches stay longer', 'Big, bright patches']}
}, POWS = {
  quick: {n: 'Quick Sprout', i: 'i_quick', t: 'green', w: ['Tools work 12% faster', 'Tools work 24% faster', 'Tools work 36% faster']},
  roots: {n: 'Strong Roots', i: 'i_roots', t: 'pink', w: ['Tools are 25% stronger', 'Tools are 50% stronger', 'Tools are 75% stronger']},
  wide: {n: 'Wide Leaves', i: 'i_wide', t: 'green', w: ['Tools reach 14% wider', 'Tools reach 28% wider', 'Tools reach 42% wider']},
  dew: {n: 'Morning Dew', i: 'i_dew', t: 'blue', w: ['Health grows back slowly', 'Health grows back faster', 'Health grows back quickly']},
  boots: {n: 'Good Boots', i: 'i_boots', t: 'orange', w: ['You walk 9% faster', 'You walk 18% faster', 'You walk 27% faster']},
  cap: {n: 'Thick Cap', i: 'i_cap', t: 'red', w: ['25 more health', '50 more health, softer bumps', '75 more health, softer bumps']},
  magnet: {n: 'Magnet Moss', i: 'i_magnet', t: 'purple', w: ['Gems come from further away', 'Gems come from far away', 'Gems come from very far away']}
}, SMALL = {
  sip: {n: 'A Sip of Dew', i: 'i_sip', t: 'pink', w: '15 health back'}, sweep: {n: 'Gem Sweep', i: 'i_sweep', t: 'teal', w: 'Gems near you fly to you'},
  puff: {n: 'Big Puff', i: 'i_puff', t: 'blue', w: 'Blows the slimes near you away'}, grit: {n: 'A Little Grit', i: 'i_grit', t: 'yellow', w: 'Tools are 3% stronger'}
};
var N = { // numbers for levels 1 2 3 4 and gold
  darts: {cd: [.95, .85, .75, .62, .24], d: [10, 13, 17, 24, 27], n: [1, 2, 3, 4, 5], p: [1, 1, 2, 3, 4]}, acorn: {cd: [2, 1.8, 1.6, 1.3], d: [20, 34, 42, 62], n: [1, 1, 2, 3]},
  ring: {n: [2, 3, 4, 5, 12], d: [12, 18, 25, 36, 46], r: [74, 80, 92, 98, 92]}, cloud: {n: [1, 1, 2, 2, 3], d: [22, 32, 38, 60, 76], r: [62, 80, 82, 96, 108]},
  seeds: {cd: [2.6, 2.3, 2, 1.6], d: [13, 18, 24, 36], n: [8, 11, 14, 18], p: [1, 2, 3, 4]}, wand: {cd: [1.6, 1.4, 1.2, 1], d: [22, 34, 44, 64], n: [1, 1, 2, 3], r: [56, 74, 78, 92]},
  sun: {n: [1, 1, 2, 3], d: [32, 46, 52, 72], r: [150, 195, 205, 250]}, fern: {cd: [1.2, 1.1, 1, .85], d: [22, 34, 44, 68], r: [96, 122, 130, 154]},
  bell: {cd: [2.8, 2.5, 1.9, 1.6], d: [13, 22, 30, 46], r: [130, 165, 170, 215]}, flies: {cd: [1.3, 1.2, 1.1, 1], d: [20, 26, 34, 44], n: [1, 2, 3, 5]}, moss: {d: [24, 36, 46, 70], r: [28, 38, 40, 50], s: [2.2, 2.6, 3.4, 3.8]}
};
/* the twelve: hp, speed, bump, radius, gem, how it moves, and when it comes (part of the day 0 to 1) */
var KIND = {
  blob: {hp: 10, sp: 78, d: 7, r: 20, g: 1, m: 'hop', w: 12, a: 0, b: .55}, mini: {hp: 6, sp: 104, d: 5, r: 14, g: 1, m: 'hop', w: 7, a: .07, b: 1, s: .68}, flut: {hp: 14, sp: 82, d: 7, r: 18, g: 1, m: 'fly', w: 6, a: .14, b: .75},
  jelly: {hp: 46, sp: 50, d: 11, r: 31, g: 3, m: 'hop', w: 4, a: .18, b: 1}, mouse: {hp: 26, sp: 150, d: 3, r: 18, g: 3, m: 'mouse', w: .7, a: .1, b: 1}, cube: {hp: 34, sp: 62, d: 10, r: 24, g: 3, m: 'hop', w: 6, a: .28, b: 1},
  burr: {hp: 30, sp: 74, d: 8, r: 23, g: 3, m: 'roll', w: 3.4, a: .33, b: 1}, snail: {hp: 60, sp: 40, d: 11, r: 26, g: 3, m: 'snail', w: 3, a: .4, b: .95}, frog: {hp: 30, sp: 70, d: 8, r: 24, g: 3, m: 'spit', w: 2, a: .46, b: 1},
  crab: {hp: 42, sp: 106, d: 9, r: 25, g: 3, m: 'side', w: 4, a: .53, b: 1}, mist: {hp: 36, sp: 88, d: 10, r: 21, g: 3, m: 'fly', w: 5, a: .62, b: 1}, stack: {hp: 78, sp: 70, d: 12, r: 22, g: 8, m: 'hop', w: 4, a: .68, b: 1},
  king: {hp: 420, sp: 62, d: 15, r: 52, g: 0, m: 'king', boss: 'King Wobble', s: 2.1}, bur2: {hp: 900, sp: 70, d: 17, r: 48, g: 0, m: 'charge', boss: 'Baroness Burr', s: 1.75}, moth: {hp: 1500, sp: 96, d: 15, r: 46, g: 0, m: 'moth', boss: 'Madame Moth', s: 1.35},
  gloop: {hp: 5200, sp: 66, d: 20, r: 76, g: 0, m: 'gloop', boss: 'The Great Gloop', s: 2.35}
};
var LEVEL = {bronze: {T: 330, hp: .8, d: .56, sp: .87, n: .82, b: .72}, silver: {T: 360, hp: 1, d: .82, sp: 1, n: 1, b: 1}, gold: {T: 390, hp: 1.06, d: .9, sp: 1.05, n: 1.1, b: 1.12}};
var GRID = 40, CELL = 64, CAP = 150;

function World(opt) {
  var R = L.rng('s' + opt.seed), lv = LEVEL[opt.level] || LEVEL.silver, soft = opt.calm ? {sp: .76, d: .7, n: .85} : {sp: 1, d: 1, n: 1}, fx = opt.fx || function () {}, ev = opt.ev || function () {},
    head = new Int32Array(GRID * GRID), link = new Int32Array(CAP + 60), hit = [], pool = [], spawnT = 0, uid = 1, bossI = 0, ringI = 0, aiT = 0, ai = [0, 0], tick = 0,
    h = {x: 0, y: 0, hp: 100, inv: 0, face: 1, dx: 1, dy: 0, vx: 0, vy: 0, walk: 0, hurt: 0}, w = {h: h, t: 0, T: lv.T, en: [], gems: [], pr: [], shots: [], moss: [], waves: [], sweeps: [], clouds: [], marks: [], tools: {}, pows: {}, grit: 0, good: 0, level: 1, bar: 0, need: 4, pops: 0, boss: null, hw: 640, hh: 330, over: 0, rush: 1, sunA: 0, ringA: 0, slow: 1};
  w.u = function () { return Math.min(1, w.t / lv.T); };
  function P(k) { return w.pows[k] || 0; }
  w.max = function () { return 100 + 25 * P('cap') + 5 * w.good; };
  function power() { return 1 + .25 * P('roots') + w.grit; }
  function wide() { return 1 + .14 * P('wide'); }
  function quick() { return 1 / (1 - .12 * P('quick')); }

  /* ── who is near: a grid of cells around the hero, linked lists in two plain arrays ── */
  function build() {
    head.fill(-1); var e = w.en, x0 = h.x - GRID * CELL / 2, y0 = h.y - GRID * CELL / 2; w.gx = x0; w.gy = y0;
    for (var i = 0; i < e.length; i++) { var a = (e[i].x - x0) / CELL | 0, b = (e[i].y - y0) / CELL | 0; if (a < 0 || b < 0 || a >= GRID || b >= GRID) { link[i] = -2; continue; } var k = b * GRID + a; link[i] = head[k]; head[k] = i; }
  }
  function near(x, y, r) { // enemies that touch a circle, in `hit`; returns how many
    var n = 0, R2 = r + 40, a0 = Math.max(0, (x - R2 - w.gx) / CELL | 0), a1 = Math.min(GRID - 1, (x + R2 - w.gx) / CELL | 0), b0 = Math.max(0, (y - R2 - w.gy) / CELL | 0), b1 = Math.min(GRID - 1, (y + R2 - w.gy) / CELL | 0);
    for (var b = b0; b <= b1; b++) for (var a = a0; a <= a1; a++) for (var i = head[b * GRID + a]; i >= 0; i = link[i]) { var e = w.en[i]; if (!e || e.hp <= 0 || e.d.boss) continue; var dx = e.x - x, dy = e.y - y, q = r + e.r; if (dx * dx + dy * dy < q * q) hit[n++] = e; }
    if (w.boss && w.boss.hp > 0) for (i = 0; i < w.en.length; i++) { e = w.en[i]; if (e.d.boss && e.hp > 0 && Math.hypot(e.x - x, e.y - y) < r + e.r) hit[n++] = e; }
    return n;
  }
  function nearest(x, y, max, not) { var b = null, d = max * max; for (var i = 0; i < w.en.length; i++) { var e = w.en[i]; if (e.hp <= 0 || e.hid || not && not.indexOf(e.id) >= 0) continue; var q = (e.x - x) * (e.x - x) + (e.y - y) * (e.y - y); if (q < d) { d = q; b = e; } } return b; }

  /* ── slimes come and go ── */
  function edge() { // a point outside the view, more often in front of a walking hero
    var W = w.hw + 70, H = w.hh + 80, s = R() * (W + H) * 2, x, y; if (s < 2 * W) { x = s - W; y = -H; } else if (s < 4 * W) { x = s - 3 * W; y = H; } else { s -= 4 * W; if (s < 2 * H) { x = -W; y = s - H; } else { x = W; y = s - 3 * H; } }
    if (w.mv && R() < .55 && x * h.dx + y * h.dy < 0) { x = -x; y = -y; } return [h.x + x, h.y + y];
  }
  function add(k, x, y, o) {
    if (w.en.length >= CAP + 40) return null; var d = KIND[k], u = w.u(), e = pool.pop() || {}; e.k = k; e.d = d; e.x = x; e.y = y; e.r = d.r; e.id = uid++;
    e.mx = e.hp = d.hp * (d.boss ? lv.b : lv.hp * (1 + 2.2 * u + 1.2 * u * u)); e.sp = d.sp * lv.sp * soft.sp * (d.boss ? 1 : 1 + .5 * u) * (.92 + R() * .16); e.dm = d.d * lv.d * soft.d * (1 + .4 * u);
    e.ph = R() * PI2; e.st = 0; e.tm = 1 + R() * 2; e.kx = e.ky = 0; e.slow = 0; e.fl = 0; e.rc = e.sc = e.mc = 0; e.z = 0; e.f = 1; e.vx = e.vy = 0; e.bag = 0; e.hid = 0; e.sq = 0; e.age = 0; if (o) for (var q in o) e[q] = o[q]; w.en.push(e); return e;
  }
  function choose() { var u = w.u(), s = 0, k, l = []; for (k in KIND) { var d = KIND[k]; if (d.boss || u < d.a || u > d.b) continue; s += d.w * Math.min(1, .35 + (u - d.a) * 8); l.push([s, k]); } var r = R() * s; for (k = 0; k < l.length; k++) if (r < l[k][0]) return l[k][1]; return 'blob'; }
  function spawner(dt) {
    var u = w.u(), m = w.t / 60, want = Math.min(CAP - 12, (16 + 17 * m + 1.4 * m * m) * lv.n * soft.n) * (w.boss ? w.boss.k === 'gloop' ? .42 : .7 : 1); spawnT -= dt;
    if (spawnT <= 0) { spawnT = .62 / (1 + .8 * m) / soft.n; if (w.en.length < want) { var k = choose(), p = edge(), n = k === 'mini' ? 4 : k === 'blob' && m > 1 ? 2 : 1; while (n--) add(k, p[0] + R() * 60 - 30, p[1] + R() * 60 - 30); } }
    if (ringI < 4 && u > [.17, .4, .63, .87][ringI]) { var c = [16, 24, 30, 36][ringI] * soft.n | 0, k2 = ['blob', 'flut', 'mini', 'cube'][ringI], rr = Math.min(w.hw, 560) + 40; ringI++; ev('ring'); for (var i = 0; i < c; i++) add(k2, h.x + Math.cos(i / c * PI2) * rr, h.y + Math.sin(i / c * PI2) * rr * .8, {ph: 0}); }
    if (bossI < 4 && u >= [.25, .5, .75, 1][bossI] && !(w.boss && bossI < 3)) { var b = ['king', 'bur2', 'moth', 'gloop'][bossI++], q = [h.x + (R() < .5 ? -1 : 1) * (w.hw * .8), h.y - w.hh * .55]; w.boss = add(b, q[0], q[1], {tm: 1.4}); ev('boss', w.boss); }
  }
  function gem(x, y, v) { if (w.gems.length > 170) { var g = w.gems[R() * 60 | 0]; g.v += v; return; } w.gems.push({x: x, y: y, v: v, p: R() * 6, on: 0, a: 0}); }
  function pop(e) {
    e.hp = 0; w.pops++; fx('pop', e.x, e.y, e); if (e.d.g) gem(e.x, e.y, e.d.g + e.bag);
    if (e.k === 'jelly') for (var i = 0; i < 2; i++) add('mini', e.x + i * 40 - 20, e.y, {kx: i * 300 - 150});
    if (e.d.boss) { for (i = 0; i < 14; i++) { var a = i / 14 * PI2; gem(e.x + Math.cos(a) * 50, e.y + Math.sin(a) * 40, 3); } h.hp = Math.min(w.max(), h.hp + 30); w.shots.length = 0; w.marks.length = 0; w.boss = w.en.filter(function (z) { return z.d.boss && z.hp > 0; })[0] || null; ev('bosspop', e); if (e.k === 'gloop') { w.over = 1; w.boss = null; w.en.forEach(function (z) { if (z.hp > 0) { z.hp = 0; fx('pop', z.x, z.y, z); } }); ev('win'); } }
  }
  function hurt(e, d, dx, dy, push) {
    if (e.hp <= 0) return; d *= power() * (1 + .02 * w.good); if (e.k === 'snail' && e.hid) d *= .2; e.hp -= d; e.fl = .11; if (push) { var q = Math.hypot(dx, dy) || 1, s = push * (e.d.boss ? .05 : 20 / e.r); e.kx += dx / q * s; e.ky += dy / q * s; }
    if (e.k === 'snail' && !e.hid && e.st <= 0) { e.hid = 1; e.tm = 1.1; } if (e.hp <= 0) pop(e);
  }
  function area(x, y, r, d, push, slow) { var n = near(x, y, r); for (var i = 0; i < n; i++) { var e = hit[i]; if (slow) e.slow = Math.max(e.slow, e.d.boss ? .4 : slow); hurt(e, d, e.x - x, e.y - y, push); } return n; }
  w.nova = function (r, d, push) { build(); area(h.x, h.y, r, d, push); w.shots.length = 0; w.waves.push({x: h.x, y: h.y, r: 10, m: r, d: 0, s: [], c: 1}); };
  function bump(d, k) { if (h.inv > 0 || w.over) return; h.hp -= d * (1 - .1 * Math.max(0, P('cap') - 1)); if (w.src) w.src[k] = (w.src[k] || 0) + d; h.inv = .6; h.hurt = .35; ev('hurt'); if (h.hp <= 0) { h.hp = 0; w.over = 2; ev('down'); } }
  function shoot(x, y, a, s, d) { if (w.shots.length < 120) w.shots.push({x: x, y: y, vx: Math.cos(a) * s * soft.sp, vy: Math.sin(a) * s * soft.sp, l: 5, d: d, r: 11}); }

  function move(e, dt) {
    var dx = h.x - e.x, dy = h.y - e.y, D = Math.hypot(dx, dy) || 1, nx = dx / D, ny = dy / D, s = e.sp * (e.slow > 0 ? .45 : 1) * (e.d.boss ? 1 : w.rush), vx = 0, vy = 0, m = e.d.m, a, i; e.age += dt; if (e.slow > 0) e.slow -= dt; if (e.fl > 0) e.fl -= dt; if (e.rc > 0) e.rc -= dt; if (e.sc > 0) e.sc -= dt; if (e.mc > 0) e.mc -= dt; e.tm -= dt;
    if (m === 'hop') { e.ph += dt * (e.k === 'mini' ? 11 : e.k === 'jelly' ? 5.4 : 7) * (e.slow > 0 ? .5 : 1); var q = Math.sin(e.ph); e.z = Math.max(0, q) * (e.k === 'jelly' ? 15 : 12); e.sq = q < 0 ? q * -.16 : q * -.08; s *= q > 0 ? 1.55 * q + .3 : .25; vx = nx * s; vy = ny * s; }
    else if (m === 'fly') { e.ph += dt * 3; a = Math.sin(e.ph) * .75; e.z = 16 + Math.sin(e.ph * 1.7) * 4; vx = (nx - ny * a) * s; vy = (ny + nx * a) * s; }
    else if (m === 'snail') { if (e.hid) { if (e.tm <= 0) { e.hid = 0; e.st = 3; } } else { vx = nx * s; vy = ny * s; } if (e.st > 0) e.st -= dt; e.ph += dt * 4; }
    else if (m === 'side') { e.ph += dt * 12; a = e.id % 2 ? 1 : -1; i = D > 120 ? .95 : .35; vx = (nx * .62 - ny * a * i) * s; vy = (ny * .62 + nx * a * i) * s; }
    else if (m === 'roll') { e.ph += dt * 7; if (e.st === 0) { vx = nx * s; vy = ny * s; e.z = Math.abs(Math.sin(e.ph)) * 4; if (D < 250 && e.tm <= 0) { e.st = 1; e.tm = .85; e.vx = nx * 300 * soft.sp; e.vy = ny * 300 * soft.sp; } } else if (e.st === 1) { if (e.tm <= 0) { e.st = 2; e.tm = 1; } } else if (e.st === 2) { vx = e.vx * (e.slow > 0 ? .5 : 1); vy = e.vy * (e.slow > 0 ? .5 : 1); if (e.tm <= 0) { e.st = 0; e.tm = 2.2; } } }
    else if (m === 'spit') { e.ph += dt * 5; i = D > 270 ? 1 : D < 180 ? -.7 : 0; vx = nx * s * i; vy = ny * s * i; e.z = i ? Math.abs(Math.sin(e.ph)) * 12 : 0; if (e.tm <= 0 && D < 460) { e.tm = 3; e.st = .3; shoot(e.x, e.y - 16, Math.atan2(dy, dx), 140, e.dm * .8); } if (e.st > 0) e.st -= dt; }
    else if (m === 'mouse') { // it runs for gems, fills its bag and leaves. Pop it to get them all back
      e.ph += dt * 13; var g = null, b = 1e9; if (e.bag < 10 && e.age < 16) for (i = 0; i < w.gems.length; i += 1) { q = Math.hypot(w.gems[i].x - e.x, w.gems[i].y - e.y); if (q < b && !w.gems[i].on) { b = q; g = w.gems[i]; } }
      if (g) { vx = (g.x - e.x) / (b || 1) * s; vy = (g.y - e.y) / (b || 1) * s; if (b < 16) { e.bag += g.v; w.gems.splice(w.gems.indexOf(g), 1); } } else { vx = -nx * s; vy = -ny * s; } if (D < 110) { vx -= nx * s * .8; vy -= ny * s * .8; } }
    else boss(e, dt, nx, ny, D, s);
    if (!e.d.boss) { e.vx2 = vx; e.x += (vx + e.kx) * dt; e.y += (vy + e.ky) * dt; if (Math.abs(vx) > 8) e.f = vx > 0 ? 1 : -1; } q = Math.exp(-dt * 7); e.kx *= q; e.ky *= q;
  }
  function boss(e, dt, nx, ny, D, s) {
    var m = e.d.m, i, n, rage = e.hp < e.mx * .5, vx = 0, vy = 0; e.f = nx > 0 ? 1 : -1; e.ph += dt * 5;
    if (m === 'king' || m === 'gloop') {
      if (e.st === 0) { var q = Math.sin(e.ph); e.z = Math.max(0, q) * 12; e.sq = q < 0 ? q * -.1 : 0; s *= q > 0 ? 1.7 : .2; vx = nx * s; vy = ny * s; if (e.tm <= 0) { n = m === 'king' ? 1 : [1, 3, 1, 4][(e.c = (e.c || 0) + 1) % 4]; e.st = n; e.tm = n === 1 ? 1.05 : .7; if (n === 1) { e.tx = h.x + h.vx * .35; e.ty = h.y + h.vy * .35; e.ox = e.x; e.oy = e.y; w.marks.push({x: e.tx, y: e.ty, r: m === 'king' ? 95 : 125, l: 1.05, m: 1.05}); } } }
      else if (e.st === 1) { n = 1 - Math.max(0, e.tm) / 1.05; e.x = e.ox + (e.tx - e.ox) * n; e.y = e.oy + (e.ty - e.oy) * n; e.z = Math.sin(n * Math.PI) * 170; e.sq = -.1; if (e.tm <= 0) { e.z = 0; e.st = 2; e.tm = .75; fx('land', e.x, e.y, e); if (Math.hypot(h.x - e.x, h.y - e.y) < (m === 'king' ? 95 : 125) + 10) bump(e.dm, 'jump'); for (i = 0; i < (m === 'king' ? 3 : 4); i++) add('mini', e.x + R() * 120 - 60, e.y + R() * 80 - 40, {kx: R() * 500 - 250, ky: R() * 500 - 250}); } }
      else if (e.st === 2) { e.sq = .2 * Math.max(0, e.tm) / .75; if (e.tm <= 0) { e.st = 0; e.tm = rage ? 1.3 : 2.1; } }
      else if (e.st === 3 || e.st === 4) { e.sq = .14; if (e.tm <= 0) { n = rage ? 18 : 13; if (e.st === 3) for (i = 0; i < n; i++) shoot(e.x, e.y - 30, i / n * PI2 + e.ph, 125, e.dm * .5); else for (i = 0; i < 3; i++) for (var k = -2; k < 3; k++) shoot(e.x, e.y - 30, Math.atan2(ny, nx) + k * .24, 115 + i * 32, e.dm * .5); e.st = 0; e.tm = rage ? 1 : 1.7; fx('spit', e.x, e.y, e); } }
    } else if (m === 'charge') {
      if (e.st === 0) { vx = nx * s; vy = ny * s; e.z = Math.abs(Math.sin(e.ph)) * 6; if (e.tm <= 0) { e.st = 1; e.tm = .8; e.n = rage ? 4 : 3; } }
      else if (e.st === 1) { if (e.tm > .45) { e.a = Math.atan2(ny, nx); e.vx = nx; e.vy = ny; } if (e.tm <= 0) { e.st = 2; e.tm = .95; e.vx = Math.cos(e.a) * 440 * soft.sp; e.vy = Math.sin(e.a) * 440 * soft.sp; } }
      else if (e.st === 2) { vx = e.vx; vy = e.vy; if (e.tm <= 0) { e.st = --e.n > 0 ? 1 : 0; e.tm = e.st ? .7 : 2.6; fx('land', e.x, e.y, e); } }
    } else { // the moth keeps its distance and shakes dust from its wings
      i = D > 230 ? 1 : D < 150 ? -.9 : 0; vx = (nx * i - ny * .8) * s; vy = (ny * i + nx * .8) * s; e.z = 26 + Math.sin(e.ph) * 8; if (e.tm <= 0) { e.tm = rage ? 2 : 2.7; n = rage ? 12 : 9; for (i = 0; i < n; i++) shoot(e.x, e.y - 40, i / n * PI2 + e.ph, 110, e.dm * .4); if (rage) add('flut', e.x, e.y); fx('spit', e.x, e.y, e); }
    }
    e.x += (vx + e.kx) * dt; e.y += (vy + e.ky) * dt; if (D > w.hw + 420) { e.x = h.x + nx * -(w.hw * .7); e.y = h.y - w.hh * .5; }
  }

  /* ── the tools ── */
  function throw_(k, x, y, a, s, o) { if (w.pr.length > 260) return; var p = {k: k, x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, l: 1.6, d: 10, p: 1, r: 9, t: 0, seen: [], a: a}; for (var q in o) p[q] = o[q]; w.pr.push(p); }
  function aim() { var e = nearest(h.x, h.y, 560); return e ? Math.atan2(e.y - e.r * .5 - h.y + 18, e.x - h.x) : Math.atan2(h.dy, h.dx); }
  var RUN = {
    darts: function (z, i, n) { var a = aim(), c = n.n[i]; for (var k = 0; k < c; k++) throw_(i > 3 ? 'spore5' : 'spore', h.x, h.y - 20, a + (k - (c - 1) / 2) * (i > 3 ? .22 : .16), 430, {d: n.d[i], p: n.p[i], r: 9 * wide(), l: 1.3}); fx('throw'); },
    acorn: function (z, i, n) { var a = aim(); for (var k = 0; k < n.n[i]; k++) throw_('acorn', h.x, h.y - 18, a + k * PI2 / n.n[i], 420, {d: n.d[i], p: 99, r: 17 * wide(), l: 2.4, back: 0}); },
    seeds: function (z, i, n) { for (var k = 0, c = n.n[i]; k < c; k++) throw_('seed', h.x, h.y - 18, (k + w.t % 1) / c * PI2, 250, {d: n.d[i], p: n.p[i], r: 10 * wide(), l: 1.7}); },
    wand: function (z, i, n) { for (var k = 0; k < n.n[i]; k++) { var e = w.en.length ? w.en[R() * w.en.length | 0] : 0; if (!e || Math.hypot(e.x - h.x, e.y - h.y) > 420) e = nearest(h.x, h.y, 500); throw_('bub', h.x, h.y - 24, e ? Math.atan2(e.y - h.y, e.x - h.x) : R() * PI2, 190, {d: n.d[i], r: 17, l: 2.2, b: n.r[i] * wide()}); } },
    fern: function (z, i, n) { var a = Math.atan2(h.dy, h.dx), r = n.r[i] * wide(); for (var k = 0; k < (i > 1 ? 2 : 1); k++) { var b = a + k * Math.PI, c = near(h.x, h.y - 8, r); w.sweeps.push({a: b, r: r, l: .28, x: h.x, y: h.y}); for (var j = 0; j < c; j++) { var e = hit[j], q = Math.atan2(e.y - h.y, e.x - h.x) - b; q = Math.atan2(Math.sin(q), Math.cos(q)); if (Math.abs(q) < 1.35) hurt(e, n.d[i], e.x - h.x, e.y - h.y, 260); } } },
    bell: function (z, i, n) { w.waves.push({x: h.x, y: h.y, r: 14, m: n.r[i] * wide(), d: n.d[i], s: [], c: 0}); },
    flies: function (z, i, n) { for (var k = 0; k < n.n[i]; k++) throw_('fly', h.x, h.y - 24, R() * PI2, 230, {d: n.d[i], r: 12, l: 3.4, p: 2}); }
  };
  function tools(dt) {
    var k, i, n, z, c, j, e, q = quick(), p = power();
    for (k in w.tools) {
      z = w.tools[k]; i = z.gold ? 4 : z.lv - 1; n = N[k];
      if (RUN[k]) { z.t -= dt * q; if (z.t <= 0) { z.t = n.cd[Math.min(i, n.cd.length - 1)]; RUN[k](z, i, n); } }
      else if (k === 'ring') { w.ringA += dt * 2.7 * Math.min(1.4, q); var rr = n.r[i] * wide(); for (j = 0; j < n.n[i]; j++) { var two = i > 3 && j > 4, a = two ? -w.ringA * .8 + (j - 5) / 7 * PI2 : w.ringA + j / (i > 3 ? 5 : n.n[i]) * PI2, r2 = two ? rr * 1.75 : rr; c = near(h.x + Math.cos(a) * r2, h.y - 14 + Math.sin(a) * r2 * .86, 13); while (c--) { e = hit[c]; if (e.rc <= 0) { e.rc = .42; hurt(e, n.d[i], e.x - h.x, e.y - h.y, 150); } } } }
      else if (k === 'sun') { w.sunA += dt * 1.35 * Math.min(1.4, q); var L2 = n.r[i] * wide(); for (j = 0; j < n.n[i]; j++) { a = w.sunA + j / n.n[i] * PI2; c = near(h.x + Math.cos(a) * L2 / 2, h.y - 14 + Math.sin(a) * L2 / 2, L2 / 2); while (c--) { e = hit[c]; if (e.sc > 0) continue; var x = e.x - h.x, y = e.y - 10 - h.y + 14, f = x * Math.cos(a) + y * Math.sin(a), g = Math.abs(-x * Math.sin(a) + y * Math.cos(a)); if (f > 0 && f < L2 + e.r && g < e.r + 6 + f * .1) { e.sc = .3; hurt(e, n.d[i] * .5, x, y, 60); } } } }
      else if (k === 'cloud') { while (w.clouds.length < n.n[i]) w.clouds.push({x: h.x + R() * 200 - 100, y: h.y - 60, t: 0, tx: h.x, ty: h.y, k: 0}); w.clouds.forEach(function (o2) { o2.t -= dt; o2.k -= dt * q; if (o2.t <= 0) { o2.t = 1.5; var b = null, m = 0; for (var s = 0; s < 6 && w.en.length; s++) { var v = w.en[R() * w.en.length | 0]; if (Math.abs(v.x - h.x) > Math.min(330, w.hw) || Math.abs(v.y - h.y) > 280) continue; var cc = near(v.x, v.y, 60); if (cc >= m) { m = cc; b = v; } } b = b || nearest(h.x, h.y, 420); if (b) { o2.tx = b.x; o2.ty = b.y; } } var dx = o2.tx - o2.x, dy = o2.ty - o2.y, d = Math.hypot(dx, dy); if (d > 3) { j = Math.min(d, 230 * dt); o2.x += dx / d * j; o2.y += dy / d * j; } o2.r = n.r[i] * wide(); if (o2.k <= 0) { o2.k = .3; if (area(o2.x, o2.y, o2.r, n.d[i] * .3 / .9, 0, i > 2 ? .4 : 0) && i > 3) h.hp = Math.min(w.max(), h.hp + .5); } }); }
      else if (k === 'moss') { z.t -= dt * q; if (z.t <= 0 && w.mv) { z.t = .3; w.moss.push({x: h.x, y: h.y + 2, r: n.r[i] * wide(), l: n.s[i], m: n.s[i], d: n.d[i]}); if (w.moss.length > 40) w.moss.shift(); } }
    }
    for (i = w.moss.length - 1; i >= 0; i--) { z = w.moss[i]; z.l -= dt; if (z.l <= 0) { w.moss.splice(i, 1); continue; } if ((tick + i) % 8 === 0) { c = near(z.x, z.y, z.r); while (c--) { e = hit[c]; if (e.mc <= 0) { e.mc = .4; hurt(e, z.d * .4, 0, 0, 0); e.slow = Math.max(e.slow, .3); } } } }
    for (i = w.waves.length - 1; i >= 0; i--) { z = w.waves[i]; z.r += dt * 420; if (z.r > z.m) { w.waves.splice(i, 1); continue; } if (z.d) { c = near(z.x, z.y, z.r); while (c--) { e = hit[c]; if (z.s.indexOf(e.id) < 0) { z.s.push(e.id); hurt(e, z.d, e.x - z.x, e.y - z.y, 420); } } } }
    for (i = w.sweeps.length - 1; i >= 0; i--) { w.sweeps[i].l -= dt; if (w.sweeps[i].l <= 0) w.sweeps.splice(i, 1); }
    for (i = w.pr.length - 1; i >= 0; i--) {
      z = w.pr[i]; z.t += dt; z.l -= dt;
      if (z.k === 'acorn') { a = z.back ? 0 : 1; if (z.t > .55 && !z.back) { z.back = 1; z.seen.length = 0; } if (z.back) { var ax = h.x - z.x, ay = h.y - 18 - z.y, ad = Math.hypot(ax, ay) || 1; z.vx += (ax / ad * 520 - z.vx) * dt * 6; z.vy += (ay / ad * 520 - z.vy) * dt * 6; if (ad < 26) z.l = 0; } }
      if (z.k === 'fly') { if (!z.e || z.e.hp <= 0 || z.e.id !== z.ei) { z.e = nearest(z.x, z.y, 420, z.seen); z.ei = z.e && z.e.id; } if (z.e && z.t > .25) { a = Math.atan2(z.e.y - 14 - z.y, z.e.x - z.x); z.vx += (Math.cos(a) * 330 - z.vx) * dt * 7; z.vy += (Math.sin(a) * 330 - z.vy) * dt * 7; } z.a = Math.atan2(z.vy, z.vx); }
      z.x += z.vx * dt; z.y += z.vy * dt; c = near(z.x, z.y + 10, z.r); var burst = 0;
      while (c-- && z.p > 0) { e = hit[c]; if (e.hp <= 0 || z.seen.indexOf(e.id) >= 0) continue; if (z.b) { burst = 1; break; } z.seen.push(e.id); z.p--; hurt(e, z.d, z.vx, z.vy, 110); }
      if (z.b && (burst || z.l <= 0)) { area(z.x, z.y, z.b, z.d, 90, 2.2); fx('burst', z.x, z.y, z); z.l = 0; } if (z.l <= 0 || z.p <= 0) w.pr.splice(i, 1);
    }
  }

  /* one step of the world. ix, iy: where the player wants to go, length 0 to 1 */
  w.step = function (dt, ix, iy) {
    if (w.over) return; w.t += dt; tick++; var i, e, l = Math.hypot(ix, iy); if (l > 1) { ix /= l; iy /= l; } w.mv = l > .08;
    var s = 172 * (1 + .09 * P('boots')); h.vx = ix * s; h.vy = iy * s; h.x += h.vx * dt; h.y += h.vy * dt; if (w.mv) { h.walk += dt * 11 * Math.min(1, l); h.dx = ix / l; h.dy = iy / l; if (l > 1) { h.dx *= l; h.dy *= l; } if (Math.abs(ix) > .15) h.face = ix > 0 ? 1 : -1; }
    if (h.inv > 0) h.inv -= dt; if (h.hurt > 0) h.hurt -= dt; if (P('dew')) h.hp = Math.min(w.max(), h.hp + [0, .7, 1.4, 2.2][P('dew')] * dt);
    if (!opt.empty) spawner(dt); w.rush = 1 + .5 * Math.max(0, Math.min(1, (w.en.length - 45) / 70)); // a crowd that nobody pops gets bolder
    for (i = 0; i < w.en.length; i++) move(w.en[i], dt); build();
    for (i = 0; i < w.en.length; i++) { // give each other room; bump the hero; wrap round when left behind
      e = w.en[i]; if (e.d.boss) { if (e.hp > 0 && e.z < 60 && Math.hypot(e.x - h.x, e.y - h.y) < e.r + 12) bump(e.dm, e.k); continue; }
      for (var j = link[i]; j >= 0; j = link[j]) { var f = w.en[j], dx = e.x - f.x, dy = e.y - f.y, m = (e.r + f.r) * .8, q = dx * dx + dy * dy; if (q < m * m && q > .01 && !f.d.boss) { q = Math.sqrt(q); m = (m - q) * .22 / q; e.x += dx * m; e.y += dy * m; f.x -= dx * m; f.y -= dy * m; } }
      dx = e.x - h.x; dy = e.y - h.y; q = e.r + 11; if (dx * dx + dy * dy < q * q && e.hp > 0 && !w.over) bump(e.dm, e.k); if (Math.abs(dx) > w.hw + 330 || Math.abs(dy) > w.hh + 330) { if (e.k === 'mouse') { e.hp = 0; e.gone = 1; } else { var p = edge(); e.x = p[0]; e.y = p[1]; } }
    }
    tools(dt); for (i = w.shots.length - 1; i >= 0; i--) { e = w.shots[i]; e.x += e.vx * dt; e.y += e.vy * dt; e.l -= dt; if (Math.hypot(e.x - h.x, e.y - h.y + 16) < e.r + 11 && h.inv <= 0) { bump(e.d, 'shot'); e.l = 0; } if (e.l <= 0) w.shots.splice(i, 1); }
    for (i = w.marks.length - 1; i >= 0; i--) { w.marks[i].l -= dt; if (w.marks[i].l <= 0) w.marks.splice(i, 1); }
    var reach = 78 * (1 + .45 * P('magnet')); for (i = w.gems.length - 1; i >= 0; i--) { e = w.gems[i]; e.a += dt; dx = h.x - e.x; dy = h.y - 12 - e.y; q = Math.hypot(dx, dy) || 1; if (q < reach && e.a > .25) e.on = Math.max(e.on, 1); if (e.on) { e.on += dt * 3; m = Math.min(q, 260 * e.on * dt); e.x += dx / q * m; e.y += dy / q * m; if (q < 20) { w.bar += e.v; w.gems.splice(i, 1); fx('gem', e.x, e.y, e); } } }
    for (i = w.en.length - 1; i >= 0; i--) if (w.en[i].hp <= 0) { e = w.en[i]; w.en[i] = w.en[w.en.length - 1]; w.en.pop(); if (!e.d.boss) pool.push(e); }
    if (w.bar >= w.need && !w.over) { w.bar -= w.need; w.level++; w.need = Math.round(4 + 3 * (w.level - 1) + 1.25 * (w.level - 1) * (w.level - 1)); ev('full'); }
  };

  /* ── what a question brings ── */
  w.offers = function (strong) {
    var k, l = [], nt = Object.keys(w.tools).length, np = Object.keys(w.pows).length, out = [];
    if (!strong) return R.shuffle(Object.keys(SMALL)).filter(function (x) { return x !== 'sip' || h.hp < w.max(); }).slice(0, 3).map(function (x) { return {t: 'small', id: x}; });
    for (k in TOOLS) { var t = w.tools[k], T = TOOLS[k]; if (t && t.lv === 4 && !t.gold && T.mix && P(T.mix)) out.push({t: 'gold', id: k}); else if (t && t.lv < 4) l.push([{t: 'tool', id: k, lv: t.lv + 1}, 3.4]); else if (!t && nt < 5) l.push([{t: 'tool', id: k, lv: 1}, nt < 2 ? 3 : 1.3]); }
    for (k in POWS) { var p = P(k), want = 0; for (var z in w.tools) if (TOOLS[z].mix === k) want = 1.6; if (p ? p < 3 : np < 4) l.push([{t: 'pow', id: k, lv: p + 1}, (p ? 1.8 : 1.1) + (p ? 0 : want)]); }
    out = out.slice(0, 3); while (out.length < 3 && l.length) { var s = 0, r; l.forEach(function (x) { s += x[1]; }); r = R() * s; for (var i = 0; i < l.length; i++) { r -= l[i][1]; if (r <= 0) break; } i = Math.min(i, l.length - 1); out.push(l[i][0]); l.splice(i, 1); }
    while (out.length < 3) out.push({t: 'feast', id: out.length}); return out;
  };
  w.take = function (c) {
    if (c.t !== 'small') { w.good++; h.hp = Math.min(w.max(), h.hp + 18); } // every right answer also makes the hero a little healthier
    if (c.t === 'tool') { if (w.tools[c.id]) w.tools[c.id].lv++; else w.tools[c.id] = {lv: 1, t: .2}; } else if (c.t === 'gold') w.tools[c.id].gold = 1;
    else if (c.t === 'pow') { w.pows[c.id] = P(c.id) + 1; if (c.id === 'cap') h.hp += 25; } else if (c.t === 'feast') { h.hp = Math.min(w.max(), h.hp + 50); w.grit += .05; }
    else if (c.id === 'sip') h.hp = Math.min(w.max(), h.hp + 15); else if (c.id === 'sweep') w.gems.forEach(function (g) { if (Math.hypot(g.x - h.x, g.y - h.y) < 360) g.on = 1.5; }); else if (c.id === 'puff') w.nova(250, 0, 900); else w.grit += .03;
  };
  w.rise = function () { w.over = 0; h.hp = w.max() * .6; h.inv = 2.5; w.nova(330, 30, 1100); };
  /* a careful walker, for the balance test and the automatic player: looks eight times a second, chooses the calmest way with gems on it */
  w.walk = function (dt, noise) {
    aiT -= dt; if (aiT > 0) return ai; aiT = .13; var best = -1e9, b = [0, 0], i, j, e, S = w.en.filter(function (z) { return Math.abs(z.x - h.x) < 290 && Math.abs(z.y - h.y) < 290; }), G = w.gems.filter(function (z) { z.D = Math.hypot(z.x - h.x, z.y - h.y); return z.D < 460; });
    for (i = 0; i <= 16; i++) { var a = i / 16 * PI2, x = i === 16 ? 0 : Math.cos(a), y = i === 16 ? 0 : Math.sin(a), px = h.x + x * 75, py = h.y + y * 75, qx = h.x + x * 170, qy = h.y + y * 170, s = (R() - .5) * (noise || 0) + (x * ai[0] + y * ai[1]) * .5;
      for (j = 0; j < S.length; j++) { e = S[j]; var d = Math.hypot(e.x - px, e.y - py) - e.r, f = Math.hypot(e.x - qx, e.y - qy) - e.r; if (d < 110) s -= (e.d.boss ? 9 : 4) * Math.exp(-d / 22); if (f < 110) s -= 1.4 * Math.exp(-f / 45); if ((e.d.m === 'roll' || e.d.m === 'charge') && (e.st === 1 || e.st === 2)) { d = Math.hypot(e.vx, e.vy) || 1; var al = ((px - e.x) * e.vx + (py - e.y) * e.vy) / d, ac = Math.abs((px - e.x) * e.vy - (py - e.y) * e.vx) / d; if (al > -20 && al < 420 && ac < e.r + 40) s -= 3 * (1 - ac / (e.r + 60)); } }
      for (j = 0; j < w.shots.length; j++) { e = w.shots[j]; d = Math.hypot(e.x + e.vx * .35 - px, e.y + e.vy * .35 - py); if (d < 60) s -= 5 * Math.exp(-d / 20); } for (j = 0; j < w.marks.length; j++) { e = w.marks[j]; if (Math.hypot(e.x - px, e.y - py) < e.r + 30) s -= 6; }
      for (j = 0; j < G.length; j++) { e = G[j]; s += Math.min(4, e.v) * (e.D - Math.hypot(e.x - px, e.y - py)) / (e.D + 60) * 1.6 / (1 + e.D / 90); } if (s > best) { best = s; b = [x, y]; } }
    return (ai = b);
  };
  w.tools.darts = {lv: 1, t: .6}; w.first = function () { for (var i = 0; i < 7; i++) add('blob', Math.cos(i * 2.4) * (300 + i * 26), Math.sin(i * 2.4) * (230 + i * 14)); }; return w;
}

/* ── 3. drawing: ground in tiles that are painted once, sprites that are painted once, a small light map for day and night ── */
var MAPS = [
  {id: 'meadow', n: 'Clover Meadow', d: 'Ponds, petals and spring rain', g: '#93D285', hi: '#B2E495', lo: '#79C274', tuft: '#4E9F5F', path: '#F0DBA6', edge: '#D3B57C', water: '#6FC3E6', wave: '#B9E9F6', bits: ['#FFF', '#FFD54A', '#FF9BC4', '#C79BF2'], props: ['t1', 't1', 't2', 'b1', 'b2', 'fl', 'fl', 'r1', 'lp'], pal: 'bunny', drop: ['#FFC4DA', '#FFF'], rain: 1},
  {id: 'maple', n: 'Maple Wood', d: 'Wind, leaves and pumpkins', g: '#F2BE6A', hi: '#FAD68B', lo: '#E3A050', tuft: '#B66E2F', path: '#D8935A', edge: '#AE6A3C', water: '#58AFC4', wave: '#A5DDE4', bits: ['#D94F3D', '#F0823A', '#FFE08A', '#9A4A2C'], props: ['a1', 'a1', 'a2', 'a3', 'pk', 'pk', 'lg', 'r1', 'lp'], pal: 'squir', drop: ['#E8573A', '#F6A03A', '#C8452F'], leaf: 1},
  {id: 'frost', n: 'Frost Hollow', d: 'Snow, crystals and night lights', g: '#CFE4F8', hi: '#F0F8FF', lo: '#AECBEC', tuft: '#7FA4D2', path: '#C6BDEB', edge: '#9F95D3', water: '#8FE0EA', wave: '#E2FBFD', bits: ['#FFF', '#B9A8F2', '#8FD8EE', '#F5B8E3'], props: ['s1', 's1', 's2', 's2', 's3', 'cr', 'cr', 'sn', 'lp'], pal: 'chick', drop: ['#FFF'], snow: 1}
];
var CH = 380, POND = 1250, SPOT = 188;
var HUE = {jelly: '#7FC4F5', cube: '#FFB3CC', flut: '#B68BEF', mouse: '#C3CCD8', burr: '#D8A878', snail: '#F09A7C', frog: '#6FCBA4', crab: '#FF8F6B', mist: '#C9D4F5', stack: '#8FD46B', king: '#B07CF0', bur2: '#E07F9B', moth: '#F3A24F', gloop: '#3FB8A5'};
function hs(x, y, s) { var n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; }
function rowY(k, x) { return k * 1050 + 300 + 150 * Math.sin(x / 330 + k * 1.7); }
function colX(k, y) { return k * 1400 - 420 + 170 * Math.sin(y / 380 + k * 2.3); }
function onPath(x, y, m) { for (var k = Math.floor((y - 700) / 1050); k <= Math.ceil((y + 400) / 1050); k++) if (Math.abs(rowY(k, x) - y) < m) return true; for (k = Math.floor((x - 700) / 1400); k <= Math.ceil((x + 700) / 1400); k++) if (Math.abs(colX(k, y) - x) < m) return true; return false; }
var ponds = {}, spots = {};
function pond(i, j) { var k = i + ',' + j; if (k in ponds) return ponds[k]; var p = null; if (hs(i, j, 7) < .85) { p = {x: i * POND + 250 + hs(i, j, 8) * 750, y: j * POND + 250 + hs(i, j, 9) * 750, r: 95 + hs(i, j, 10) * 70, i: i, j: j}; if (Math.hypot(p.x, p.y) < 380) p = null; } return (ponds[k] = p); }
function pondsIn(x0, y0, x1, y1, f) { for (var j = Math.floor((y0 - 260) / POND); j <= Math.floor((y1 + 260) / POND); j++) for (var i = Math.floor((x0 - 260) / POND); i <= Math.floor((x1 + 260) / POND); i++) { var p = pond(i, j); if (p) f(p); } }
function inPond(x, y) { var r = null; pondsIn(x, y, x, y, function (p) { var a = (x - p.x) / p.r, b = (y - p.y) / (p.r * .72); if (a * a + b * b < .8) r = p; }); return r; }
function spot(m, i, j) { // what stands in one square of the map
  var k = m.id + i + ',' + j; if (k in spots) return spots[k]; var p = null; if (hs(i, j, 21) < .42) { var x = (i + .15 + hs(i, j, 22) * .7) * SPOT, y = (j + .15 + hs(i, j, 23) * .7) * SPOT, bad = Math.hypot(x, y) < 170 || onPath(x, y, 62); pondsIn(x, y, x, y, function (q) { if (Math.hypot(x - q.x, (y - q.y) / .72) < q.r + 46) bad = 1; }); if (!bad) p = {x: x, y: y, k: m.props[hs(i, j, 24) * m.props.length | 0], s: .85 + hs(i, j, 25) * .3, f: hs(i, j, 26) < .5 ? 1 : -1, o: 1, pr: 1}; } return (spots[k] = p);
}
function pondPath(c, p, r) { var n = 11, a, i, P = []; for (i = 0; i < n; i++) { a = i / n * PI2; var q = r * (.86 + .26 * hs(p.i * 31 + i, p.j, 12)); P.push([p.x + Math.cos(a) * q, p.y + Math.sin(a) * q * .72]); } c.beginPath(); for (i = 0; i <= n; i++) { var A = P[i % n], B = P[(i + 1) % n], mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2; if (i) c.quadraticCurveTo(A[0], A[1], mx, my); else c.moveTo(mx, my); } c.closePath(); }
function ground(m, cx, cy, q) {
  var cv = document.createElement('canvas'), n = Math.ceil(CH * q) + 1, c, x0 = cx * CH, y0 = cy * CH, x1 = x0 + CH, y1 = y0 + CH, i, j, a, x, y, z; cv.width = cv.height = n; c = cv.getContext('2d', {alpha: false}); c.setTransform(q, 0, 0, q, -x0 * q, -y0 * q); c.lineCap = c.lineJoin = 'round';
  c.fillStyle = m.g; c.fillRect(x0 - 2, y0 - 2, CH + 4, CH + 4);
  for (j = Math.floor(y0 / 150) - 2; j <= y1 / 150 + 1; j++) for (i = Math.floor(x0 / 150) - 2; i <= x1 / 150 + 1; i++) { a = hs(i, j, 1); c.globalAlpha = .5; c.fillStyle = a < .5 ? m.hi : m.lo; c.beginPath(); c.ellipse((i + hs(i, j, 2)) * 150, (j + hs(i, j, 3)) * 150, 50 + a * 95, 32 + hs(i, j, 4) * 50, hs(i, j, 5) * .8 - .4, 0, 7); c.fill(); } c.globalAlpha = 1;
  function road(w, col) { c.strokeStyle = col; c.lineWidth = w; for (var k = Math.floor((y0 - 700) / 1050); k <= Math.ceil((y1 + 400) / 1050); k++) { c.beginPath(); for (x = x0 - 80; x <= x1 + 80; x += 28) c.lineTo(x, rowY(k, x)); c.stroke(); } for (k = Math.floor((x0 - 700) / 1400); k <= Math.ceil((x1 + 700) / 1400); k++) { c.beginPath(); for (y = y0 - 80; y <= y1 + 80; y += 28) c.lineTo(colX(k, y), y); c.stroke(); } }
  road(84, m.edge); road(72, m.path);
  for (j = Math.floor(y0 / 44) - 1; j <= y1 / 44 + 1; j++) for (i = Math.floor(x0 / 44) - 1; i <= x1 / 44 + 1; i++) {
    a = hs(i, j, 31); if (a > .66) continue; x = (i + hs(i, j, 32)) * 44; y = (j + hs(i, j, 33)) * 44; if (onPath(x, y, 46)) { if (a < .16 && onPath(x, y, 26)) { c.fillStyle = m.edge; c.beginPath(); c.ellipse(x, y, 4 + a * 26, 3 + a * 16, 0, 0, 7); c.fill(); } continue; }
    if (a < .34) { c.strokeStyle = m.tuft; c.lineWidth = 2.5; c.globalAlpha = .85; c.beginPath(); c.moveTo(x - 6, y - 7); c.quadraticCurveTo(x - 4, y - 2, x - 2, y); c.moveTo(x, y - 11); c.lineTo(x, y); c.moveTo(x + 7, y - 8); c.quadraticCurveTo(x + 4, y - 2, x + 2, y); c.stroke(); c.globalAlpha = 1; }
    else if (a < .53) { z = m.bits[hs(i, j, 34) * 4 | 0]; if (m.leaf) { c.save(); c.translate(x, y); c.rotate(a * 90); c.fillStyle = z; c.strokeStyle = 'rgba(31,42,46,.55)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-8, 0); c.quadraticCurveTo(0, -8, 8, 0); c.quadraticCurveTo(0, 8, -8, 0); c.fill(); c.stroke(); c.restore(); } else if (m.snow) { c.strokeStyle = z; c.lineWidth = 2.4; c.beginPath(); for (var t = 0; t < 3; t++) { var b = t * 1.047; c.moveTo(x - Math.cos(b) * 6, y - Math.sin(b) * 6); c.lineTo(x + Math.cos(b) * 6, y + Math.sin(b) * 6); } c.stroke(); } else { c.fillStyle = z; c.strokeStyle = 'rgba(31,42,46,.6)'; c.lineWidth = 1.5; c.beginPath(); for (t = 0; t < 5; t++) { b = t * 1.2566 + a * 9; c.moveTo(x + Math.cos(b) * 4.6 + 3.6, y + Math.sin(b) * 4.6); c.arc(x + Math.cos(b) * 4.6, y + Math.sin(b) * 4.6, 3.6, 0, 7); } c.stroke(); c.fill(); c.fillStyle = z === '#FFD54A' ? '#E0762B' : '#FFC52E'; c.beginPath(); c.arc(x, y, 2.8, 0, 7); c.fill(); } }
  }
  pondsIn(x0, y0, x1, y1, function (p) {
    c.fillStyle = m.edge; pondPath(c, p, p.r + 13); c.fill(); c.fillStyle = m.water; c.strokeStyle = K; c.lineWidth = 3.6; pondPath(c, p, p.r); c.fill(); c.stroke(); c.save(); c.clip(); c.fillStyle = m.wave; c.globalAlpha = .55; c.beginPath(); c.ellipse(p.x - p.r * .25, p.y - p.r * .3, p.r * .6, p.r * .2, -.2, 0, 7); c.fill(); c.fillStyle = K; c.globalAlpha = .1; c.beginPath(); c.ellipse(p.x, p.y + p.r * .78, p.r * 1.1, p.r * .3, 0, 0, 7); c.fill(); c.restore(); c.globalAlpha = 1;
    if (m.snow) { c.strokeStyle = '#FFF'; c.lineWidth = 3; c.beginPath(); c.moveTo(p.x - 40, p.y + 8); c.lineTo(p.x - 12, p.y - 6); c.lineTo(p.x + 6, p.y + 10); c.lineTo(p.x + 44, p.y - 4); c.moveTo(p.x + 6, p.y + 10); c.lineTo(p.x + 2, p.y + 30); c.stroke(); return; }
    for (var k = 0; k < 4; k++) { a = hs(p.i, p.j, 40 + k) * 6.28; x = p.x + Math.cos(a) * p.r * .6; y = p.y + Math.sin(a) * p.r * .4; c.fillStyle = m.leaf ? m.bits[k % 2] : '#5DB56B'; c.strokeStyle = K; c.lineWidth = 2.6; c.beginPath(); c.moveTo(x, y); c.ellipse(x, y, 15, 10, 0, a, a + 5.6); c.closePath(); c.fill(); c.stroke(); if (!m.leaf && k < 2) { c.fillStyle = '#FF9BC4'; c.beginPath(); c.arc(x + 3, y - 4, 5, 0, 7); c.fill(); c.stroke(); } }
  });
  return cv;
}
/* the light of the day: the colour the whole picture is multiplied with */
var SKY = [[0, 255, 240, 214], [.12, 255, 255, 250], [.45, 255, 252, 238], [.6, 255, 222, 176], [.72, 240, 176, 168], [.82, 158, 146, 208], [.92, 112, 120, 200], [1.01, 98, 108, 194]];
function sky(u) { for (var i = 1; i < SKY.length - 1 && SKY[i][0] < u; i++); var a = SKY[i - 1], b = SKY[i], k = Math.max(0, Math.min(1, (u - a[0]) / (b[0] - a[0]))); return [a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, a[3] + (b[3] - a[3]) * k]; }

function View(g, w, m) {
  var cv = L.h('canvas', 'llg-cv sls-cv'), ctx = cv.getContext('2d', {alpha: false}), lc = document.createElement('canvas'), lx = lc.getContext('2d'), low = 1, S = 1, q = 1, zoom = g.wide ? 1 : .8, VW = 0, VH = 0, pw = 0, ph = 0, OX = 0, OY = 0, cx = 0, cy = 0, sprites = {}, tiles = {}, order = [], fx = [], free = [], flies = [], pals = [], shake = 0, time = 0, avg = 0, frames = 0, list = [], v = {cv: cv, map: m, joy: null, dawn: 0, ban: null, asleep: 0, dance: 0};
  cv.setAttribute('aria-label', 'The game. Walk with the arrow keys, WASD, the mouse or your finger.'); g.el.appendChild(cv);
  v.size = function () {
    var r = g.stage.getBoundingClientRect(), k = g.el._k || 1; if (!r.width) return; VW = r.width / k; VH = r.height / k; OX = (g.W - VW) / 2; OY = (g.H - VH) / 2; var d = Math.min(2, window.devicePixelRatio || 1) * low, cap = Math.sqrt(2.4e6 / (r.width * d * r.height * d)); if (cap < 1) d *= cap;
    S = k * d; pw = Math.round(VW * S); ph = Math.round(VH * S); if (cv.width === pw && cv.height === ph) return; cv.width = pw; cv.height = ph; lc.width = Math.ceil(pw / 8); lc.height = Math.ceil(ph / 8); cv.style.cssText = 'inset:auto;left:' + OX + 'px;top:' + OY + 'px;width:' + VW + 'px;height:' + VH + 'px'; q = S * zoom; w.hw = v.hw = VW / 2 / zoom; w.hh = v.hh = VH / 2 / zoom; sprites = {}; tiles = {}; order = []; v.dirty = 1;
  };
  function setMap(x) { v.map = m = x; tiles = {}; order = []; pals = []; flies = []; } v.setMap = setMap;
  function spr(k, s, f) { s = s || 1; var id = k + s + (f || ''), o2 = sprites[id]; if (o2) return o2; var b = ART[k][0], c = document.createElement('canvas'), x = c.getContext('2d'), z = s * q; c.width = Math.ceil(b[2] * z) + 4; c.height = Math.ceil(b[3] * z) + 4; x.lineCap = x.lineJoin = 'round'; x.translate(2 - b[0] * z, 2 - b[1] * z); x.scale(z, z); paint(x, ART[k][1]); if (f) { x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = f === 'w' ? 'rgba(255,255,255,.78)' : f; x.fillRect(0, 0, c.width, c.height); } return (sprites[id] = {c: c, ax: 2 - b[0] * z, ay: 2 - b[1] * z}); }
  function glow(col, n) { var id = 'g' + col, c = sprites[id]; if (c) return c; c = document.createElement('canvas'); c.width = c.height = 64; var x = c.getContext('2d'), a = x.createRadialGradient(32, 32, 2, 32, 32, 32); a.addColorStop(0, 'rgba(' + col + ',' + (n || 1) + ')'); a.addColorStop(.45, 'rgba(' + col + ',' + (n || 1) * .55 + ')'); a.addColorStop(1, 'rgba(' + col + ',0)'); x.fillStyle = a; x.fillRect(0, 0, 64, 64); return (sprites[id] = c); }
  function bubble(col) { var id = 'b' + col; if (!sprites[id]) { ART[id] = ART[id] || [[-13, -13, 26, 26], [[o(0, 0, 10), col, 0, 0, .6], [o(0, 0, 10), 0, 2.4], line('M-5 -3Q-4 -7 1 -7', 2.4, W_)]]; } return spr(id); }
  function X(x) { return (x - cx) * q + pw / 2; } function Y(y) { return (y - cy) * q + ph / 2; }
  function put(s, x, y, sx, sy, a) { x = X(x); y = Y(y); if (sx == null) sx = sy = 1; if (a) { var c = Math.cos(a), n = Math.sin(a); ctx.setTransform(c * sx, n * sx, -n * sy, c * sy, x, y); } else ctx.setTransform(sx, 0, 0, sy, x, y); ctx.drawImage(s.c, -s.ax, -s.ay); }
  function world() { ctx.setTransform(q, 0, 0, q, pw / 2 - cx * q, ph / 2 - cy * q); }
  function shade(x, y, r) { r /= 20; put(spr('shade'), x, y, r, r); }
  function bit(k, x, y, vx, vy, l, s, c, r) { if (fx.length > 260) return; var p = free.pop() || {}; p.k = k; p.x = x; p.y = y; p.vx = vx; p.vy = vy; p.l = p.m = l; p.s = s; p.c = c; p.r = r || 0; fx.push(p); }
  function rnd(a) { return (Math.random() - .5) * 2 * a; }
  v.hue = function (e) { return e.k === 'blob' ? ['#7C8BF2', '#45BFA8', '#F58FB4'][MAPS.indexOf(m)] : e.k === 'mini' ? ['#FFD23F', '#B7E34B', '#FFB648'][MAPS.indexOf(m)] : HUE[e.k]; };
  v.fx = function (k, x, y, e) {
    if (v.quiet) return; var i, n; if (Math.abs(x - cx) > v.hw + 80 || Math.abs(y - cy) > v.hh + 80) return;
    if (k === 'pop') { n = e.d.boss ? 46 : e.d.hp > 25 ? 8 : 5; if (g.still) n = Math.min(4, n); var c = v.hue(e), R = e.r; for (i = 0; i < n; i++) bit('bub', x + rnd(R * .7), y - R * .8 + rnd(R * .6), rnd(e.d.boss ? 190 : 75), -30 - Math.random() * (e.d.boss ? 160 : 60), .5 + Math.random() * .6, .3 + Math.random() * (e.d.boss ? 1.5 : .6), c); bit('ring', x, y - R * .7, 0, 0, .26, R * 1.5, '#FFF'); if (e.d.boss) shake = 14; }
    else if (k === 'gem') bit('ring', x, y, 0, 0, .22, 16, '#FFF'); else if (k === 'burst') { bit('ring', x, y, 0, 0, .3, e.b, '#8FE0F5'); for (i = 0; i < 5; i++) bit('bub', x, y, rnd(140), rnd(110), .45, .35 + Math.random() * .4, '#BDEBF7'); }
    else if (k === 'land') { shake = 10; bit('ring', x, y, 0, 0, .4, e.r * 2, '#FFF'); for (i = 0; i < 10; i++) bit('dust', x + rnd(40), y, rnd(210), -20 - Math.random() * 50, .5, 9 + Math.random() * 9, m.edge); }
    else if (k === 'spit') bit('ring', x, y - 20, 0, 0, .3, e.r * 1.5, '#FFE9A8'); else if (k === 'splash') bit('ring', x, y, 0, 0, .5, 26, '#FFF');
  };
  v.hurt = function () { shake = g.still ? 0 : 8; };
  v.banner = function (t, col) { v.ban = {t: t, l: 2.6, c: col || '#FFF'}; };

  function drawGround(all) {
    var x0 = Math.floor((cx - v.hw) / CH), x1 = Math.floor((cx + v.hw) / CH), y0 = Math.floor((cy - v.hh) / CH), y1 = Math.floor((cy + v.hh) / CH), made = 0; ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (var j = y0; j <= y1; j++) for (var i = x0; i <= x1; i++) { var k = i + ',' + j; if (!tiles[k]) { tiles[k] = ground(m, i, j, q); order.push(k); made++; } ctx.drawImage(tiles[k], Math.round(X(i * CH)), Math.round(Y(j * CH))); }
    if (!made) { var ax = w.h.vx > 9 ? x1 + 1 : w.h.vx < -9 ? x0 - 1 : null, ay = w.h.vy > 9 ? y1 + 1 : w.h.vy < -9 ? y0 - 1 : null, want = null; if (ax != null) for (j = y0; j <= y1; j++) if (!tiles[ax + ',' + j]) want = [ax, j]; if (!want && ay != null) for (i = x0; i <= x1; i++) if (!tiles[i + ',' + ay]) want = [i, ay]; if (want) { tiles[want] = ground(m, want[0], want[1], q); order.push(want + ''); } }
    while (order.length > 46) delete tiles[order.shift()];
  }
  function drawHero(h) {
    var b = Math.sin(h.walk), mv = w.mv && !v.asleep, f = h.face, up = w.over === 1 ? Math.abs(Math.sin(time * 6)) * 22 : mv ? Math.abs(b) * 3.4 : Math.sin(time * 2.4) * .8, blink = h.inv > 0 && !v.asleep && Math.floor(time * 14) % 2; if (blink) ctx.globalAlpha = .55; var wet = inPond(h.x, h.y); if (!wet) shade(h.x, h.y + 1, 20);
    if (v.asleep) { put(spr('body'), h.x, h.y + 3, f, .5); put(spr('cap'), h.x, h.y + 21, f * 1.06, .96); ctx.globalAlpha = 1; world(); ctx.font = '700 22px Fraunces,serif'; ctx.fillStyle = '#FFF'; ctx.strokeStyle = K; ctx.lineWidth = 5; for (var i = 0; i < 3; i++) { var z = (time * .5 + i / 3) % 1; ctx.globalAlpha = 1 - z; ctx.strokeText('z', h.x + 26 + z * 22, h.y - 44 - z * 44); ctx.fillText('z', h.x + 26 + z * 22, h.y - 44 - z * 44); } ctx.globalAlpha = 1; return; }
    if (!wet) { put(spr('foot'), h.x - 7 + (mv ? b * 5 * f : 0), h.y - (mv ? Math.max(0, Math.cos(h.walk)) * 5 : 0)); put(spr('foot'), h.x + 7 - (mv ? b * 5 * f : 0), h.y - (mv ? Math.max(0, -Math.cos(h.walk)) * 5 : 0)); }
    put(spr('body'), h.x, h.y - up + (wet ? 6 : 0), f, 1, mv ? b * .04 : 0); put(spr('lamp'), h.x + 21 * f, h.y - 14 - up, 1, 1, Math.sin(h.walk * .5 + time * 2) * .22); put(spr('cap'), h.x, h.y - up * 1.35 + (wet ? 6 : 0), f * (1 + up * .006), 1 - up * .008, mv ? b * .05 : 0); ctx.globalAlpha = 1;
    if (wet) { world(); ctx.strokeStyle = '#FFF'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(h.x, h.y, 22 + Math.sin(time * 6) * 2, 8, 0, 0, 7); ctx.stroke(); }
  }
  function drawEnemy(e) {
    var s = e.d.s || 1, k = e.k, f = e.f, sq = e.sq || 0, a = 0, z = e.z, sx, sy, fl = e.fl > 0 ? 'w' : '', y = e.y; if (v.dance) { z = Math.abs(Math.sin(time * 7 + e.id)) * 14; sq = 0; }
    if (k === 'blob' || k === 'mini') k += MAPS.indexOf(m); else if (k === 'flut') { k += Math.sin(time * 15 + e.id) > 0 ? 0 : 1; } else if (k === 'snail' && e.hid) k = 'shell'; else if (k === 'stack') k += e.hp > e.mx * .66 ? 3 : e.hp > e.mx * .33 ? 2 : 1; else if (k === 'king') k = 'kingx'; else if (k === 'bur2') k = 'burrx'; else if (k === 'moth') k = 'mothx'; else if (k === 'gloop') k = 'gloopx';
    if (e.d.m === 'roll' || e.d.m === 'charge') { if (e.st === 2) { a = time * 13 * (e.vx > 0 ? 1 : -1); var c = 26 * s; shade(e.x, y + 2, e.r); var S2 = spr(k, s, fl), dx = X(e.x), dy = Y(y - c); ctx.setTransform(Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), dx, dy); ctx.drawImage(S2.c, -S2.ax, -S2.ay + c * q); return; } if (e.st === 1) a = Math.sin(time * 50) * .06; }
    if (k === 'mothx') { sq = Math.sin(time * 9) * .07; f = 1; } if (e.k === 'crab') a = Math.sin(e.ph) * .07; if (e.k === 'frog' && e.st > 0) sq = -.14; if (e.k === 'mouse') { z = Math.abs(Math.sin(e.ph)) * 5; }
    if (e.d.boss && e.age < .8) z += (1 - e.age / .8) * 240; shade(e.x, y + 2, e.r * (1 - Math.min(.45, z / 300))); sx = (1 + sq) * f; sy = 1 - sq * 1.1; if (e.k === 'mist') ctx.globalAlpha = Math.max(.35, Math.min(.95, 1.25 - Math.hypot(e.x - w.h.x, e.y - w.h.y) / 420)); if (e.slow > 0 && !fl) fl = 'rgba(120,205,240,.38)';
    put(spr(k, s, fl), e.x, y - z, sx, sy, a); ctx.globalAlpha = 1; if (e.bag > 0) put(spr('gem1'), e.x - 14 * e.f, y - 34, .7, .7);
  }
  function rayPath(a, r) { ctx.beginPath(); ctx.moveTo(Math.cos(a) * 20, Math.sin(a) * 20); ctx.lineTo(Math.cos(a - .1) * r, Math.sin(a - .1) * r); ctx.arc(0, 0, r, a - .1, a + .1); ctx.closePath(); }

  v.draw = function (dt) {
    var h = w.h, i, j, e, p, s, u = w.u(), night = Math.max(0, Math.min(1, (u - .68) / .2)) * (1 - v.dawn), z; time += dt; v.dt = dt; v.dirty = 0;
    var tx = h.x + h.vx * .16, ty = h.y - 14 + h.vy * .16, k = Math.min(1, dt * 6); if (v.snap || Math.abs(tx - cx) > 700) { cx = tx; cy = ty; v.snap = 0; } cx += (tx - cx) * k; cy += (ty - cy) * k; var ccx = cx, ccy = cy; if (shake > .3 && !g.still) { cx += rnd(shake) * .5; cy += rnd(shake) * .5; shake *= Math.exp(-dt * 8); }
    drawGround(); world(); ctx.lineCap = 'round'; ctx.strokeStyle = m.wave; ctx.lineWidth = 2.6;
    pondsIn(cx - v.hw, cy - v.hh, cx + v.hw, cy + v.hh, function (p2) { for (var n = 0; n < 3; n++) { var a = (time * .22 + n / 3 + hs(p2.i, p2.j, n)) % 1; ctx.globalAlpha = Math.sin(a * Math.PI) * .8; ctx.beginPath(); ctx.ellipse(p2.x + (hs(p2.i, n, 50) - .5) * p2.r, p2.y + (hs(p2.j, n, 51) - .5) * p2.r * .6, 8 + a * 26, 3 + a * 9, 0, 0, 7); ctx.stroke(); } }); ctx.globalAlpha = 1;
    for (i = 0; i < w.moss.length; i++) { p = w.moss[i]; z = p.r / 26 * Math.min(1, (p.m - p.l) * 5); ctx.globalAlpha = Math.min(1, p.l * 1.6) * .9; put(spr('moss'), p.x, p.y, z, z); } ctx.globalAlpha = 1; world();
    for (i = 0; i < w.marks.length; i++) { p = w.marks[i]; ctx.fillStyle = 'rgba(214,64,52,.22)'; ctx.strokeStyle = '#D64034'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r, p.r * .72, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r * p.l / p.m, p.r * .72 * p.l / p.m, 0, 0, 7); ctx.stroke(); }
    for (i = 0; i < w.en.length; i++) { e = w.en[i]; if (e.st === 1 && (e.d.m === 'charge' || e.d.m === 'roll')) { var big = e.d.m === 'charge', an = Math.atan2(e.vy, e.vx), len = big ? 410 : 290; ctx.save(); ctx.translate(e.x, e.y - 4); ctx.rotate(an); ctx.fillStyle = 'rgba(214,64,52,' + (big ? .26 : .16) + ')'; ctx.fillRect(0, -e.r * .8, len, e.r * 1.6); ctx.strokeStyle = '#D64034'; ctx.lineWidth = 4; ctx.setLineDash([14, 12]); ctx.lineDashOffset = -time * 90; ctx.beginPath(); ctx.moveTo(e.r, 0); ctx.lineTo(len, 0); ctx.stroke(); ctx.restore(); } }
    for (i = 0; i < w.gems.length; i++) { p = w.gems[i]; if (Math.abs(p.x - cx) > v.hw + 20 || Math.abs(p.y - cy) > v.hh + 20) continue; put(spr(p.v > 7 ? 'gem8' : p.v > 2 ? 'gem3' : 'gem1'), p.x, p.y - 9 + Math.sin(time * 4 + p.p) * 3 - Math.max(0, .3 - p.a) * 60); }
    if (w.tools.sun) { z = N.sun; i = w.tools.sun.lv - 1; var R2 = z.r[i] * (1 + .14 * (w.pows.wide || 0)); ctx.setTransform(q, 0, 0, q, X(h.x), Y(h.y - 14)); for (j = 0; j < z.n[i]; j++) { rayPath(w.sunA + j / z.n[i] * PI2, R2); ctx.fillStyle = 'rgba(255,214,74,.5)'; ctx.fill(); ctx.strokeStyle = 'rgba(229,147,43,.85)'; ctx.lineWidth = 2.5; ctx.stroke(); rayPath(w.sunA + j / z.n[i] * PI2, R2 * .72); ctx.fillStyle = 'rgba(255,246,190,.6)'; ctx.fill(); } }
    /* everything that stands up, from back to front */
    list.length = 0; for (j = Math.floor((cy - v.hh) / SPOT) - 1; j <= (cy + v.hh + 130) / SPOT; j++) for (i = Math.floor((cx - v.hw - 60) / SPOT); i <= (cx + v.hw + 60) / SPOT; i++) if ((p = spot(m, i, j))) list.push(p);
    for (i = 0; i < w.en.length; i++) { e = w.en[i]; if (Math.abs(e.x - cx) < v.hw + 130 && Math.abs(e.y - cy) < v.hh + 170) list.push(e); } friends(dt); for (i = 0; i < pals.length; i++) list.push(pals[i]); if (!v.hideHero) list.push(h); list.sort(function (a, b) { return a.y - b.y; });
    for (i = 0; i < list.length; i++) { p = list[i]; if (p === h) drawHero(h); else if (p.d) drawEnemy(p); else if (p.pal) { shade(p.x, p.y, 13); put(spr(m.pal), p.x, p.y - p.z, p.f, 1 - (p.z > 0 ? 0 : 0)); } else { var tall = ART[p.k][0][3] > 100, beh = tall && h.y < p.y && h.y > p.y - 125 * p.s && Math.abs(h.x - p.x) < 52 * p.s; p.o += ((beh ? .42 : 1) - p.o) * .15; shade(p.x, p.y, tall ? 34 * p.s : 24 * p.s); ctx.globalAlpha = p.o; var sw = g.still || !tall ? 0 : Math.sin(time * (m.leaf ? 2.3 : 1.3) + p.x) * .018; put(spr(p.k), p.x, p.y, p.s * p.f, p.s, sw); ctx.globalAlpha = 1; } }
    /* tools in the air */
    if (w.tools.ring) { z = w.tools.ring; i = z.gold ? 4 : z.lv - 1; R2 = N.ring.r[i] * (1 + .14 * (w.pows.wide || 0)); for (j = 0; j < N.ring.n[i]; j++) { var two = z.gold && j > 4, a = two ? -w.ringA * .8 + (j - 5) / 7 * PI2 : w.ringA + j / (z.gold ? 5 : N.ring.n[i]) * PI2, r3 = two ? R2 * 1.75 : R2; shade(h.x + Math.cos(a) * r3, h.y + 4 + Math.sin(a) * r3 * .86, 10); put(spr(z.gold ? 'bird5' : 'bird'), h.x + Math.cos(a) * r3, h.y - 14 + Math.sin(a) * r3 * .86, 1, 1, a + (two ? -1.57 : 1.57)); } }
    for (i = 0; i < w.sweeps.length; i++) { p = w.sweeps[i]; z = 1 - p.l / .28; ctx.globalAlpha = Math.min(1, p.l * 7); put(spr('leafb'), h.x, h.y - 12, p.r / 60, p.r / 60, p.a - .9 + z * 1.8); } ctx.globalAlpha = 1;
    for (i = 0; i < w.pr.length; i++) { p = w.pr[i]; z = p.k === 'bub' ? .9 + Math.sin(p.t * 9) * .06 : p.k === 'acorn' ? 1.1 : 1; if (p.k === 'acorn' || p.k === 'bub') shade(p.x, p.y + 20, 9); put(spr(p.k), p.x, p.y, z, p.k === 'bub' ? 1.8 - z : z, p.k === 'acorn' ? p.t * 15 : p.k === 'bub' ? 0 : Math.atan2(p.vy, p.vx)); }
    if (w.clouds.length) { var gold = w.tools.cloud.gold; world(); for (i = 0; i < w.clouds.length; i++) { p = w.clouds[i]; if (!p.r) continue; ctx.fillStyle = 'rgba(79,150,205,.26)'; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r, p.r * .72, 0, 0, 7); ctx.fill(); ctx.lineWidth = 3; for (j = 0; j < 12; j++) { a = (time * 1.9 + j * .37) % 1; ctx.strokeStyle = gold ? ['#F0506E', '#FFB12E', '#3FB86A', '#3F8FE0'][j % 4] : '#2E7DBB'; ctx.globalAlpha = .8 * (1 - a * a); var qx = p.x + (hs(j, i, 60) - .5) * p.r * 1.5, qy = p.y - 84 + a * 92 + (hs(j, i, 61) - .5) * p.r * .6; ctx.beginPath(); ctx.moveTo(qx, qy); ctx.lineTo(qx - 2, qy + 13); ctx.stroke(); } ctx.globalAlpha = 1; } for (i = 0; i < w.clouds.length; i++) { p = w.clouds[i]; if (p.r) put(spr('cloud'), p.x, p.y - 98 + Math.sin(time * 2 + i) * 4, p.r / 48, p.r / 48); } }
    world(); for (i = 0; i < w.waves.length; i++) { p = w.waves[i]; ctx.globalAlpha = Math.max(0, 1 - p.r / p.m); ctx.strokeStyle = p.c ? '#FFF3A6' : '#FFB53A'; ctx.lineWidth = p.c ? 16 : 9; ctx.beginPath(); ctx.ellipse(p.x, p.y - 8, p.r, p.r * .82, 0, 0, 7); ctx.stroke(); ctx.strokeStyle = p.c ? '#FFF' : K; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.ellipse(p.x, p.y - 8, p.r + 6, p.r * .82 + 5, 0, 0, 7); ctx.stroke(); } ctx.globalAlpha = 1;
    for (i = 0; i < w.shots.length; i++) { p = w.shots[i]; shade(p.x, p.y + 16, 8); put(spr('shot'), p.x, p.y, 1 + Math.sin(time * 9 + i) * .08, 1); }
    for (i = fx.length - 1; i >= 0; i--) { p = fx[i]; p.l -= dt; if (p.l <= 0) { free.push(p); fx[i] = fx[fx.length - 1]; fx.pop(); continue; } p.x += p.vx * dt; p.y += p.vy * dt; z = p.l / p.m; if (p.k === 'bub') { p.vx *= 1 - 2.2 * dt; p.vy -= 26 * dt; ctx.globalAlpha = Math.min(1, z * 2.4); put(bubble(p.c), p.x, p.y, p.s * (1.25 - z * .25), p.s * (1.25 - z * .25)); } else { world(); ctx.globalAlpha = z; if (p.k === 'ring') { ctx.strokeStyle = p.c; ctx.lineWidth = 2 + 6 * z; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.s * (1.1 - z), p.s * (1.1 - z) * .8, 0, 0, 7); ctx.stroke(); } else { ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.s * (1.3 - z * .5), 0, 7); ctx.fill(); } } } ctx.globalAlpha = 1;
    light(u, night); air(dt, u, night); cx = ccx; cy = ccy; panel();
  };
  function light(u, night) {
    var c = sky(u), W = lc.width, H = lc.height, f = W / pw, i, p, s, d = v.dawn; if (d) c = [c[0] + (255 - c[0]) * d, c[1] + (236 - c[1]) * d, c[2] + (206 - c[2]) * d]; lx.setTransform(1, 0, 0, 1, 0, 0); lx.globalCompositeOperation = 'source-over'; lx.fillStyle = 'rgb(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ')'; lx.fillRect(0, 0, W, H);
    function blob(g2, x, y, r, a) { lx.globalAlpha = a == null ? 1 : a; x = X(x) * f; y = Y(y) * f; r *= q * f; lx.drawImage(g2, x - r, y - r, 2 * r, 2 * r); }
    if (night < .8) { s = glow('110,136,180', .2); for (i = 0; i < 3; i++) { var x = ((i * 900 + time * 24) - cx) % 2700; if (x < -1350) x += 2700; if (x > 1350) x -= 2700; var y = ((i * 620 + time * 7) - cy) % 1400; if (y < -700) y += 1400; if (y > 700) y -= 1400; blob(s, cx + x, cy + y, 400, 1 - night); blob(s, cx + x + 260, cy + y + 60, 300, 1 - night); } }
    lx.globalCompositeOperation = 'lighter'; if (m.snow && night > .1) for (i = 0; i < 3; i++) { s = glow(['70,220,150', '150,110,240', '70,170,230'][i], .5); for (var j = -3; j < 4; j++) blob(s, cx + j * 210 + Math.sin(time * .3 + i * 2) * 120, cy - 150 + i * 150 + Math.sin(time * .5 + j * .8 + i) * 80, 230, night * .26); }
    if (night > .02) { s = glow('255,214,150', .95); blob(s, w.h.x, w.h.y - 16, 270, night); for (i = 0; i < list.length; i++) { p = list[i]; if (p.k === 'lp' || p.k === 'pk') blob(s, p.x, p.y - 30, 130, night); else if (p.k === 'cr') blob(glow('150,190,255', .9), p.x, p.y - 30, 105, night * .8); else if (p.d && p.d.boss) blob(glow('220,170,255', .8), p.x, p.y - 40, 200, night); } s = glow('190,220,255', .7); for (i = 0; i < w.shots.length; i++) blob(s, w.shots[i].x, w.shots[i].y, 60, night); s = glow('220,255,190', .6); for (i = 0; i < w.pr.length && i < 60; i++) blob(s, w.pr[i].x, w.pr[i].y, w.pr[i].k === 'fly' ? 70 : 42, night); for (i = 0; i < w.moss.length; i += 2) blob(s, w.moss[i].x, w.moss[i].y, 70, night); s = glow('150,240,240', .5); for (i = 0; i < w.gems.length; i++) blob(s, w.gems[i].x, w.gems[i].y - 8, 26, night * .7); }
    lx.globalAlpha = 1; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'multiply'; ctx.imageSmoothingEnabled = true; ctx.drawImage(lc, 0, 0, pw, ph); ctx.globalCompositeOperation = 'source-over';
  }
  function friends(dt) { // bunnies, squirrels and little birds that run away from the noise
    while (pals.length < 5) pals.push({pal: 1, x: cx + rnd(v.hw * 1.3), y: cy + rnd(v.hh * 1.3), z: 0, t: Math.random() * 3, vx: 0, vy: 0, f: 1, p: 0});
    pals.forEach(function (p) { if (Math.abs(p.x - cx) > v.hw * 1.6 || Math.abs(p.y - cy) > v.hh * 1.7) { p.x = cx + (Math.random() < .5 ? -1 : 1) * v.hw * 1.25; p.y = cy + rnd(v.hh); } p.t -= dt; var dx = p.x - w.h.x, dy = p.y - w.h.y, d = Math.hypot(dx, dy) || 1; if (d < 95) { p.vx = dx / d * 190; p.vy = dy / d * 190; p.t = .8; } else if (p.t <= 0) { p.t = 1 + Math.random() * 3; if (p.vx || Math.random() < .4) p.vx = p.vy = 0; else { var a = Math.random() * 6.28; p.vx = Math.cos(a) * 60; p.vy = Math.sin(a) * 45; } } p.x += p.vx * dt; p.y += p.vy * dt; if (p.vx) { p.p += dt * 11; p.z = Math.abs(Math.sin(p.p)) * 10; p.f = p.vx > 0 ? 1 : -1; } else p.z = 0; });
  }
  function air(dt, u, night) { // butterflies, petals, rain, leaves, snow, fireflies
    var i, n, x, y, a, wind = m.leaf ? 70 + 60 * Math.sin(time * .35) : 26; if (!m.snow && night < .5) { while (flies.length < (m.rain ? 6 : 3)) flies.push({x: cx + rnd(v.hw), y: cy + rnd(v.hh), a: Math.random() * 6, c: ['#FFB03A', '#7FC4F5', '#FF9BC4', '#FFF', '#C79BF2', '#FFE45C'][flies.length % 6]}); flies.forEach(function (b) { b.a += dt * rnd(5); b.x += Math.cos(b.a) * 55 * dt; b.y += Math.sin(b.a) * 45 * dt; if (Math.abs(b.x - cx) > v.hw + 60) b.x = cx - Math.sign(b.x - cx) * (v.hw + 40); if (Math.abs(b.y - cy) > v.hh + 60) b.y = cy - Math.sign(b.y - cy) * (v.hh + 40); shade(b.x, b.y + 34, 6); put(spr('bfly', 1, 0), b.x, b.y + Math.sin(time * 5 + b.a) * 5, .35 + .65 * Math.abs(Math.sin(time * 13 + b.x * .01)), 1, Math.cos(b.a) * .4); tint(b); }); }
    if (g.still) return; ctx.setTransform(S, 0, 0, S, 0, 0); function wrap(p, W) { p %= W; return p < 0 ? p + W : p; } n = Math.round((m.snow ? 70 : m.leaf ? 24 : 14) * low);
    for (i = 0; i < n; i++) { var d = .7 + hs(i, 1, 70) * .7; x = wrap(hs(i, 2, 70) * 2000 + time * wind * d - cx * zoom * d, VW + 60) - 30; y = wrap(hs(i, 3, 70) * 1600 + time * (m.snow ? 48 : 40) * d - cy * zoom * d, VH + 60) - 30; if (m.snow) { x += Math.sin(time * 1.3 + i) * 14; ctx.fillStyle = '#FFF'; ctx.strokeStyle = '#8AA9D6'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x, y, 2 + d * 2.4, 0, 7); ctx.fill(); ctx.stroke(); } else { a = time * (1 + d) + i; ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(1, .35 + .65 * Math.abs(Math.sin(a * 1.3))); ctx.fillStyle = m.drop[i % m.drop.length]; ctx.strokeStyle = K; ctx.lineWidth = 1.6; ctx.beginPath(); n && ctx.moveTo(-8 * d, 0); ctx.quadraticCurveTo(0, -8 * d, 8 * d, 0); ctx.quadraticCurveTo(0, 8 * d, -8 * d, 0); ctx.fill(); ctx.stroke(); ctx.restore(); } }
    var wet = m.rain ? Math.max(0, Math.min(1, (u - .3) * 25, (.46 - u) * 25)) : 0; if (wet) { ctx.strokeStyle = '#4C86BC'; ctx.lineWidth = 2; ctx.globalAlpha = .55 * wet; ctx.beginPath(); for (i = 0; i < 80 * low; i++) { x = wrap(hs(i, 5, 70) * 2000 - time * 120 - cx * zoom, VW + 40) - 20; y = wrap(hs(i, 6, 70) * 1600 + time * 760 - cy * zoom, VH + 40) - 20; ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 20); } ctx.stroke(); ctx.globalAlpha = .16 * wet; ctx.fillStyle = '#4A6FA5'; ctx.fillRect(0, 0, VW, VH); ctx.globalAlpha = 1; if (Math.random() < .5) v.fx('splash', cx + rnd(v.hw), cy + rnd(v.hh)); }
    if (night > .2 && !m.snow) { ctx.globalCompositeOperation = 'lighter'; var s = glow('235,255,130', .9); for (i = 0; i < 16; i++) { x = wrap(hs(i, 8, 70) * 2000 + Math.sin(time * .6 + i) * 40 - cx * zoom, VW); y = wrap(hs(i, 9, 70) * 1500 + Math.cos(time * .5 + i * 2) * 30 - cy * zoom, VH); ctx.globalAlpha = night * (.5 + .5 * Math.sin(time * 2.2 + i * 1.7)); ctx.drawImage(s, x - 13, y - 13, 26, 26); } ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
  }
  function tint(b) { world(); ctx.fillStyle = b.c; ctx.globalAlpha = .75; ctx.beginPath(); ctx.arc(b.x, b.y + Math.sin(time * 5 + b.a) * 5, 4.4, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }

  /* the gem bar, the tools you carry, the boss and the thumb stick: in stage units */
  function box(x, y, W, H, r, f, lw) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, W, H, r) : ctx.rect(x, y, W, H); ctx.fillStyle = f; ctx.fill(); if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = K; ctx.stroke(); } }
  function text(t, x, y, z, f, al, st) { ctx.font = '700 ' + z + 'px ' + (st || '"Atkinson Hyperlegible",sans-serif'); ctx.textAlign = al || 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = z * .28; ctx.strokeStyle = K; ctx.strokeText(t, x, y); ctx.fillStyle = f || '#FFF'; ctx.fillText(t, x, y); }
  function icon2(k, x, y, z) { var s = spr(k), n = z / 50 / zoom; ctx.setTransform(n, 0, 0, n, x * S, y * S); ctx.drawImage(s.c, -s.ax, -s.ay); ctx.setTransform(S, 0, 0, S, 0, 0); }
  function panel() {
    if (v.bare) return; ctx.setTransform(S, 0, 0, S, 0, 0); var W = VW, wide = g.wide, x = 14, bw = W - 28 - 44, i = 0, k, s = wide ? 40 : 34, f = Math.min(1, w.bar / w.need); v.fill = (v.fill || 0) + (f - (v.fill || 0)) * .2;
    box(x, 12, bw, 22, 11, '#FFF9E9', 3); if (v.fill > .02) { ctx.save(); ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x + 2, 14, bw - 4, 18, 9) : ctx.rect(x + 2, 14, bw - 4, 18); ctx.clip(); ctx.fillStyle = '#3FD0D4'; ctx.fillRect(x + 2, 14, (bw - 4) * v.fill, 18); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(x + 2, 16, (bw - 4) * v.fill, 5); ctx.restore(); }
    ctx.beginPath(); ctx.arc(x + bw + 20, 23, 17 + (f > .85 ? Math.sin(time * 9) * 1.5 : 0), 0, 7); ctx.fillStyle = f > .85 ? '#FFD54A' : '#FFF'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = K; ctx.stroke(); ctx.fillStyle = K; ctx.font = '700 24px Fraunces,serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', x + bw + 20, 24);
    for (k in w.tools) { box(x + i * (s + 5), 44, s, s, 10, w.tools[k].gold ? '#FFE27A' : L.tones[TOOLS[k].t].soft, 2.6); icon2(TOOLS[k].i, x + i * (s + 5) + s / 2, 44 + s / 2 - 3, s - 7); pips(x + i * (s + 5) + s / 2, 44 + s - 6, w.tools[k].lv, 4); i++; }
    var j = i, y = 44, x2 = x + 10; if (!wide && i > 4) { } for (k in w.pows) { box(x2 + j * (s + 5), y, s, s, s / 2, '#FFF', 2.6); icon2(POWS[k].i, x2 + j * (s + 5) + s / 2, y + s / 2 - 3, s - 10); pips(x2 + j * (s + 5) + s / 2, y + s - 6, w.pows[k], 3); j++; }
    if (w.boss) { var b = w.boss, bw2 = wide ? 420 : W - 60, bx = (W - bw2) / 2, by = wide ? 104 : 106; text(b.d.boss, W / 2, by, wide ? 24 : 20, '#FFF', 'center', 'Fraunces,serif'); box(bx, by + 17, bw2, 17, 9, '#FFF9E9', 3); if (b.hp > 0) box(bx + 2, by + 19, Math.max(8, (bw2 - 4) * b.hp / b.mx), 13, 7, '#F0506E'); var ex = (b.x - cx) * zoom, ey = (b.y - 40 - cy) * zoom; if (Math.abs(ex) > VW / 2 || Math.abs(ey) > VH / 2) { var a = Math.atan2(ey, ex), t = Math.min((VW / 2 - 40) / Math.abs(Math.cos(a) || .01), (VH / 2 - 40) / Math.abs(Math.sin(a) || .01)); ctx.save(); ctx.translate(VW / 2 + Math.cos(a) * t, VH / 2 + Math.sin(a) * t); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(-10, -15); ctx.lineTo(-4, 0); ctx.lineTo(-10, 15); ctx.closePath(); ctx.fillStyle = '#F0506E'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = K; ctx.stroke(); ctx.restore(); } }
    if (v.ban && v.ban.l > 0) { ctx.globalAlpha = Math.min(1, v.ban.l * 2, (2.6 - v.ban.l) * 5); text(v.ban.t, W / 2, VH * (wide ? .29 : .27), wide ? 40 : 27, v.ban.c, 'center', 'Fraunces,serif'); ctx.globalAlpha = 1; v.ban.l -= v.dt; }
    if (v.joy) { ctx.globalAlpha = .5; box(v.joy.x - OX - 52, v.joy.y - OY - 52, 104, 104, 52, '#FFF', 3); ctx.globalAlpha = .95; box(v.joy.x - OX + v.joy.dx * 38 - 25, v.joy.y - OY + v.joy.dy * 38 - 25, 50, 50, 25, '#F0625F', 3); ctx.globalAlpha = 1; }
  }
  function pips(x, y, n, m2) { for (var i = 0; i < m2; i++) { ctx.beginPath(); ctx.arc(x + (i - (m2 - 1) / 2) * 7, y, 2.8, 0, 7); ctx.fillStyle = i < n ? K : '#FFF'; ctx.fill(); ctx.lineWidth = 1.4; ctx.strokeStyle = K; ctx.stroke(); } }
  v.at = function (p) { return {x: cx + (p.x - g.W / 2) / zoom, y: cy + (p.y - g.H / 2) / zoom}; };
  v.stage = function (x, y) { return {x: g.W / 2 + (x - cx) * zoom, y: g.H / 2 + (y - cy) * zoom}; };
  /* a slow computer: fewer dots, less snow, never fewer slimes */
  v.watch = function (ms) { avg += (ms - avg) * .03; if (++frames > 150 && avg > 25 && low > .55) { low -= .2; frames = 0; avg = 16; v.size(); } };
  v.swap = function (x) { w = x; w.hw = v.hw; w.hh = v.hh; fx.length = 0; pals = []; flies = []; };
  v.size(); g.onSize(function () { v.size(); }); return v;
}

/* ── 4. the game ──────────────────────────────────────────────────────────────────────────────────── */
var last = {map: 0, calm: false}; // the last choice stays while the page is open
function clock(t) { t = Math.floor(t); return Math.floor(t / 60) + ':' + ('0' + t % 60).slice(-2); }

function start(g) {
  var mode = 'menu', w, v, ts = 1, keys = {}, joy = null, goal = null, mouse = null, ff = false, step = 0, used = false, missed = [], cards = [], strong = false, seenH = '', right = 0, asked = 0, m = MAPS[last.map], calm = last.calm, seed = g.rng(), coarse = window.matchMedia && matchMedia('(pointer: coarse)').matches, wrap = null, saidGem = 0, sfxT = {}, ended = false;
  function tell(long, short) { g.say(g.wide ? long : short || long); } // one line on a phone, so the field keeps its size
  function sound(k, gap) { var n = Date.now(); if (ff || n - (sfxT[k] || 0) < (gap || 90)) return; sfxT[k] = n; g.sfx(k); }
  function make(empty) {
    var x = World({seed: seed + m.id, level: g.level, calm: calm, empty: empty, fx: function (k, x1, y1, e) { if (v) v.fx(k, x1, y1, e); if (k === 'pop') sound('pop', 110); else if (k === 'gem') sound('tick', 70); else if (k === 'land') sound('bump'); }, ev: event }); return x;
  }
  function event(k, d) {
    if (k === 'full') mode = 'full'; else if (k === 'down') mode = 'down'; else if (k === 'win') mode = 'won';
    else if (k === 'hurt') { if (!ff) v.hurt(); sound('bump', 200); }
    else if (k === 'boss') { v.banner(d.d.boss + (d.k === 'gloop' ? '!' : ' is here!'), d.k === 'gloop' ? '#FF9FB6' : '#FFE27A'); tell(d.k === 'gloop' ? 'The last one! Move out of the red circles.' : d.k === 'bur2' ? 'It rolls along the red stripe. Step to the side.' : d.k === 'king' ? 'It jumps onto the red circle. Walk out of it.' : 'Walk between the purple dust balls.', d.k === 'moth' ? 'Walk between the purple dust balls.' : d.k === 'bur2' ? 'Step to the side of the red stripe.' : 'Walk out of the red circle.'); sound('down', 500); }
    else if (k === 'bosspop') { if (d.k !== 'gloop') { v.banner('Pop! Pick up the gems', '#B9F6C4'); tell('Well done. Pick up all the gems.'); } sound('win', 500); }
    else if (k === 'ring') { v.banner('They are all around you!', '#FFF'); }
  }
  g.hud('<span class="llg-pill sls-hp"><svg viewBox="-14 -14 28 28" aria-hidden="true">' + svgOf(parts('heart')) + '</svg><span class="sls-b"><i></i></span><b></b></span><span class="llg-pill sls-t"></span><span class="llg-pill sls-l"></span>');
  var hp = g.box.querySelector('.sls-hp'), hb = hp.querySelector('i'), hn = hp.querySelector('b'), ht = g.box.querySelector('.sls-t'), hl = g.box.querySelector('.sls-l');
  function hud() { var a = Math.ceil(w.h.hp), s = a + '/' + w.max() + clock(w.t) + w.level; if (s === seenH) return; seenH = s; hb.style.width = Math.max(0, 100 * a / w.max()) + '%'; hb.style.background = a > w.max() * .5 ? '#4FB56A' : a > w.max() * .25 ? '#F6A03A' : '#E5443C'; hn.textContent = a; hp.setAttribute('aria-label', 'Health ' + a + ' of ' + w.max()); ht.textContent = clock(w.t); hl.textContent = 'Level ' + w.level; }

  /* before the run: which place, and how calm */
  function thumb(x) { var P = {meadow: ['t1', 't2', 'fl', 'b1'], maple: ['a1', 'a2', 'pk', 'a3'], frost: ['s1', 's2', 'cr', 'sn']}[x.id], i = MAPS.indexOf(x); return '<svg viewBox="0 0 240 132" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="240" height="132" fill="' + x.g + '"/><g opacity=".6"><ellipse cx="50" cy="34" rx="60" ry="22" fill="' + x.hi + '"/><ellipse cx="196" cy="104" rx="64" ry="24" fill="' + x.hi + '"/><ellipse cx="190" cy="26" rx="46" ry="16" fill="' + x.lo + '"/></g><path d="M-10 122Q70 70 130 98T260 74" fill="none" stroke="' + x.edge + '" stroke-width="33"/><path d="M-10 122Q70 70 130 98T260 74" fill="none" stroke="' + x.path + '" stroke-width="26"/><ellipse cx="186" cy="42" rx="42" ry="19" fill="' + x.water + '" stroke="' + K + '" stroke-width="3"/><path d="M160 38q12 -6 26 -4" fill="none" stroke="' + x.wave + '" stroke-width="4" stroke-linecap="round"/>' + at(P[0], 34, 82, .58) + at(P[1], 100, 62, .46) + at(P[2], 222, 122, .7) + at(P[3], 142, 124, .5) + at('blob' + i, 176, 100, .55) + at('mini' + i, 72, 122, .42) + '</svg>'; }
  function menu() {
    wrap = g.div('sls-wrap', ''); paintMenu(); g.say('Choose a place. Then press Go.');
    g.on(wrap, 'click', function (e) { var b = e.target.closest('button'); if (!b || mode !== 'menu') return; g.sfx('pop'); if (b.dataset.m) { m = MAPS[last.map = +b.dataset.m]; v.setMap(m); paintMenu(); wrap.querySelector('[data-m="' + b.dataset.m + '"]').focus({preventScroll: true}); } else if (b.dataset.c) { calm = last.calm = !calm; paintMenu(); wrap.querySelector('[data-c]').focus({preventScroll: true}); } else go(); });
  }
  function paintMenu() { wrap.innerHTML = '<div class="sls-menu"><h3>Where will you explore?</h3><div class="sls-maps" role="group" aria-label="Place">' + MAPS.map(function (x, i) { return '<button type="button" data-m="' + i + '" aria-pressed="' + (x === m) + '">' + thumb(x) + '<b>' + x.n + '</b><small>' + x.d + '</small></button>'; }).join('') + '</div><div class="sls-row"><button type="button" class="sls-calm" data-c="1" role="switch" aria-checked="' + calm + '"><i></i><span><b>Calm mode</b><small>Slower, softer slimes</small></span></button><button type="button" class="llg-key llg-key--main" data-go="1">Go</button></div></div>'; }
  function go() { if (mode !== 'menu') return; wrap.remove(); wrap = null; w = make(); g.w = w; v.setMap(m); v.world(w); w.first(); v.snap = 1; v.bare = 0; seenH = ''; mode = 'run'; ts = .5; tell(coarse ? 'Drag a finger to walk. Your tools work by themselves.' : 'Walk with the arrow keys, WASD or the mouse.', 'Drag a finger anywhere to walk.'); }

  /* a full bar: the world stops, one question, as much time as you like */
  function question() {
    mode = 'ask'; letGo(); asked++; sound('coin'); var q = g.deck.next(), back = q.id.charAt(0) === 'r'; tell(back ? 'You met this one before. Take your time.' : 'Everything has stopped. Take your time.', 'Everything has stopped. No hurry.');
    g.ask(q, {head: back ? 'It is back! You can get it now' : 'Question ' + asked}).then(function (r) { if (r.ok) right++; else missed.push(q); shelf(r.ok, q, back); });
  }
  function shelf(ok, q, back) {
    mode = 'pick'; strong = ok; cards = w.offers(ok); var why = ok ? q.x || '' : ''; tell(ok ? 'Right! Choose from the strong shelf.' : 'Choose a small help. The question will come back.', ok ? 'Right! Choose one.' : 'Choose a small help.');
    wrap = g.div('sls-wrap', '<div class="sls-shelf' + (ok ? '' : ' small') + '"><h3>' + (ok ? back ? 'You remembered it!' : 'The strong shelf' : 'The small shelf') + '</h3>' + (why ? '<p>' + why + '</p>' : ok ? '' : '<p>Right answers open the strong shelf.</p>') + '<div class="sls-cards">' + cards.map(card).join('') + '</div></div>');
    g.on(wrap, 'click', function (e) { var b = e.target.closest('[data-i]'); if (b) take(+b.dataset.i); });
  }
  function card(c, i) {
    var T, tag, line, mix = '', lv = c.lv; if (c.t === 'small') { T = SMALL[c.id]; tag = 'Small help'; line = T.w; } else if (c.t === 'feast') { T = {n: 'A Feast', i: 'i_feast', t: 'orange'}; tag = 'Full tools'; line = '50 health back, and tools 5% stronger'; }
    else if (c.t === 'gold') { T = {n: TOOLS[c.id].g, i: TOOLS[c.id].i, t: 'yellow'}; tag = 'Combination'; line = TOOLS[c.id].gw; } else { T = (c.t === 'tool' ? TOOLS : POWS)[c.id]; tag = lv > 1 ? 'Level ' + (lv - 1) + ' → ' + lv : c.t === 'tool' ? 'New tool' : 'New power'; line = T.w[lv - 1]; }
    if (c.t === 'tool' && T.mix && !w.tools[c.id]) mix = POWS[T.mix]; else if (c.t === 'tool' && T.mix) mix = POWS[T.mix]; if (mix) mix = '<em>' + icon(mix.i) + '<span>Level 4 + ' + mix.n + ' = <b>' + T.g + '</b></span></em>'; if (c.t === 'pow') for (var k in w.tools) if (TOOLS[k].mix === c.id && !w.tools[k].gold) mix = '<em>' + icon(TOOLS[k].i) + '<span>' + TOOLS[k].n + ' level 4 + this = <b>' + TOOLS[k].g + '</b></span></em>';
    var t = L.tones[T.t]; return '<button type="button" class="sls-card' + (c.t === 'gold' ? ' gold' : '') + '" data-i="' + i + '" style="--c:' + t.wash + ';--s:' + t.soft + '"><i>' + (i + 1) + '</i><span class="sls-ic">' + icon(T.i) + '</span><span class="sls-tx"><small>' + tag + '</small><b>' + T.n + '</b><span>' + line + '</span>' + mix + '</span></button>';
  }
  function take(i) {
    if (mode !== 'pick' || g.paused || !cards[i]) return; var c = cards[i]; wrap.remove(); wrap = null; w.take(c); g.sfx(strong ? 'up' : 'pop'); if (strong) { w.nova(250, 12, 850); if (c.t === 'gold') { v.banner(TOOLS[c.id].g + '!', '#FFE27A'); g.sfx('win'); } } else w.nova(120, 0, 500);
    mode = 'run'; ts = .12; tell(w.boss ? 'Back to ' + w.boss.d.boss + '!' : strong ? ['You are stronger now.', 'Good. Fill the bar again.', 'Your hero grew. Keep moving.'][right % 3] : 'Fill the bar again for another question.', w.boss ? 'Keep moving!' : 'Fill the bar again.');
  }
  /* no health left: once in a run, a question you missed can put you back on your feet */
  function down() {
    mode = 'ask'; letGo(); v.asleep = 1; sound('down'); if (used || ended) return lost(); used = true; tell('Your hero is tired. One more chance.');
    g.wait(ff ? 60 : 1100).then(function () {
      var q = missed.length ? missed[missed.length - 1] : g.deck.next(); q = {id: q.id, q: q.q, a: q.a, x: q.x, c: q.c, pic: q.pic, raw: q.raw, opts: g.rng.shuffle(q.opts)}; asked++;
      return g.ask(q, {head: 'Second chance: get this right and stand up again', always: true});
    }).then(function (r) { if (!r.ok) return lost(); right++; v.asleep = 0; w.good++; w.rise(); mode = 'run'; ts = .12; v.banner('Up again!', '#B9F6C4'); g.say('You are back. Keep moving.'); g.sfx('up'); });
  }
  function share() { return asked ? right / asked : 0; }
  function best() { var b = 'darts', k; for (k in w.tools) if (w.tools[k].lv + (w.tools[k].gold ? 1 : 0) > w.tools[b].lv + (w.tools[b].gold ? 1 : 0)) b = k; return w.tools[b].gold ? TOOLS[b].g : TOOLS[b].n; }
  function pic() { return '<svg viewBox="-50 -86 100 100">' + hero(0, 8, 1.06) + '</svg>'; }
  function lost() { if (ended) return; ended = true; mode = 'end'; v.asleep = 1; v.dance = 1; g.say('Time for a rest.'); g.wait(ff ? 200 : 2300).then(function () { g.end({title: 'You lasted ' + clock(w.t), pic: pic(), stars: w.t > w.T * .6 && share() >= .6 ? 2 : 1, line: 'You popped ' + w.pops + ' slimes and reached level ' + w.level + '. ' + (share() < .7 ? 'Read the answers below. More right answers make a stronger hero.' : 'Good answers! Next time, keep walking and leave gaps to escape.')}); }); }
  function won() { if (ended) return; ended = true; mode = 'end'; letGo(); v.banner('The sun comes up!', '#FFE27A'); g.say('You did it. The slimes are gone.'); g.sfx('win'); g.wait(ff ? 500 : 3800).then(function () { g.end({title: m.n + ' is safe!', pic: pic(), stars: share() >= .8 ? 3 : 2, line: 'You popped ' + w.pops + ' slimes in ' + clock(w.t) + '. Your strongest tool was ' + best() + '.'}); }); }

  /* walking: keys, a held mouse button or a tap, or a thumb anywhere on the screen */
  var KEY = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], KeyA: [-1, 0], KeyD: [1, 0], KeyW: [0, -1], KeyS: [0, 1]};
  function letGo() { keys = {}; joy = goal = mouse = null; v.joy = null; }
  g.on(document, 'keydown', function (e) { if (mode === 'run' && (KEY[e.code] || e.code === 'Space') && !e.ctrlKey && !e.metaKey && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) { e.preventDefault(); if (KEY[e.code] && !g.paused) { keys[e.code] = 1; goal = null; } } });
  g.on(document, 'keyup', function (e) { delete keys[e.code]; }); g.on(window, 'blur', letGo_); function letGo_() { keys = {}; }
  g.key = function (k) { if (mode === 'pick' && /^[1-3]$/.test(k)) take(+k - 1); };
  function dir() {
    var x = 0, y = 0, k, h = w.h, p; for (k in keys) { x += KEY[k][0]; y += KEY[k][1]; } if (x || y) return [x, y]; if (joy) return [joy.dx, joy.dy]; if (mouse) { p = v.at(mouse); goal = {x: p.x, y: p.y, t: 9}; }
    if (goal) { x = goal.x - h.x; y = goal.y - h.y; k = Math.hypot(x, y); goal.t -= 1 / 60; if (k < 10 || goal.t < 0) { if (!mouse) goal = null; return [0, 0]; } return [x / k, y / k]; } return [0, 0];
  }

  w = make(true); v = View(g, w, m); v.bare = 1; v.hideHero = 0; v.snap = 1; hud();
  v.world = function (x) { v.swap(x); };
  g.on(v.cv, 'pointerdown', function (e) {
    if (mode !== 'run' || g.paused) return; e.preventDefault(); try { v.cv.setPointerCapture(e.pointerId); } catch (x) {} var p = g.pt(e), t0 = Date.now(), id = e.pointerId;
    if (e.pointerType === 'mouse') mouse = p; else { joy = {x: p.x, y: p.y, dx: 0, dy: 0}; v.joy = joy; }
    function mv(e2) { if (e2.pointerId !== id) return; var q = g.pt(e2); if (mouse) { mouse = q; return; } if (!joy) return; var x = q.x - joy.x, y = q.y - joy.y, d = Math.hypot(x, y); if (d > 62) { joy.x += x * (1 - 62 / d); joy.y += y * (1 - 62 / d); } d = Math.max(38, d); joy.dx = x / d; joy.dy = y / d; joy.far = 1; if (Math.hypot(joy.dx, joy.dy) > .5) { d = Math.hypot(joy.dx, joy.dy); joy.dx /= d; joy.dy /= d; } }
    function up(e2) { if (e2.pointerId !== id) return; v.cv.removeEventListener('pointermove', mv); v.cv.removeEventListener('pointerup', up); v.cv.removeEventListener('pointercancel', up); if (mode === 'run' && Date.now() - t0 < 230 && (!joy || Math.hypot(joy.dx, joy.dy) < .3)) { var q = v.at(g.pt(e2)); goal = {x: q.x, y: q.y, t: 6}; } else goal = null; mouse = joy = v.joy = null; }
    v.cv.addEventListener('pointermove', mv); v.cv.addEventListener('pointerup', up); v.cv.addEventListener('pointercancel', up);
  });
  g.on(v.cv, 'contextmenu', function (e) { e.preventDefault(); });

  g.loop(function (dt) {
    var t0 = performance.now(), d, i, a;
    if (mode === 'menu') { step += dt; w.h.x = Math.sin(step * .12) * 260; w.h.y = step * 9; w.h.vx = 40; w.h.vy = 9; w.h.face = Math.cos(step * .12) > 0 ? 1 : -1; w.mv = 1; w.h.walk += dt * 6; v.draw(dt); return; }
    if (mode === 'run' && ff) { while (mode === 'run' && performance.now() - t0 < 45) { a = w.walk(1 / 30, .8); w.step(1 / 30, a[0], a[1]); } v.draw(dt); hud(); }
    else if (mode === 'run') { ts = Math.min(1, ts + dt * .95); d = dt * ts; a = dir(); for (i = d > .021 ? 2 : 1, d /= i; i-- && mode === 'run';) w.step(d, a[0], a[1]); if (!saidGem && w.t > 7) { saidGem = 1; tell('Walk over the gems. A full bar brings a question.', 'Pick up gems to fill the bar.'); } v.draw(dt); hud(); if (!g.still) v.watch(performance.now() - t0 > dt * 1000 ? 40 : dt * 1000); }
    else if (mode === 'end' || v.asleep) { if (w.over === 1) v.dawn = Math.min(1, v.dawn + dt * .6); w.mv = 0; w.h.vx = w.h.vy = 0; v.draw(dt); hud(); } else if (v.dirty) v.draw(0);
    if (mode === 'full') { hud(); question(); } else if (mode === 'down') { hud(); down(); } else if (mode === 'won') won();
  });
  /* for the test robot: it starts the run, chooses cards, and lets the careful walker play in fast time */
  g.bot = function () { ff = true; v.quiet = 0; if (mode === 'menu') { go(); return true; } if (mode === 'pick') { var k = cards.findIndex(function (c) { return c.t === 'gold'; }); take(k < 0 ? asked % cards.length : k); return true; } return false; };
  menu();
}

document.head.appendChild(L.h('style', '', '.sls-cv{touch-action:none;cursor:crosshair;-webkit-touch-callout:none}.sls-hp svg{width:1.35em;height:1.35em}.sls-b{display:block;width:6.2em;height:.72em;border:2px solid #1F2A2E;border-radius:99px;background:#fff;overflow:hidden}.sls-b i{display:block;height:100%;transition:width .2s}.sls-hp b{min-width:1.7em;text-align:right}[data-game=slime-swarm] .sls-wrap .llg-key--main{color:#fff}.sls-t{font-variant-numeric:tabular-nums}' +
  '.sls-wrap{position:absolute;inset:-700px;z-index:20;display:grid;place-items:center;padding:712px;background:rgba(31,42,46,.34)}.sls-menu,.sls-shelf{width:min(100%,960px);padding:24px 28px 28px;border:3px solid #1F2A2E;border-radius:28px;background:#FFFDF6;box-shadow:8px 8px 0 #F5B8D3;animation:slsIn .3s cubic-bezier(.2,.9,.3,1.25)}@keyframes slsIn{from{transform:translateY(40px) scale(.96);opacity:0}}.sls-wrap h3{font-size:34px;line-height:1.1}.sls-shelf{box-shadow:8px 8px 0 #FBE27D}.sls-shelf.small{box-shadow:8px 8px 0 #A6CBEE;width:min(100%,800px)}.sls-shelf p{margin-top:6px;font-size:20px;line-height:1.35}' +
  '.sls-maps{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin:16px 0 20px}.sls-maps button{display:grid;padding:0 0 10px;border:3px solid #1F2A2E;border-radius:20px;background:#fff;overflow:hidden;text-align:left;cursor:pointer;transition:transform .12s}.sls-maps button:hover{transform:translateY(-4px)}.sls-maps button[aria-pressed=true]{background:#FBE27D;box-shadow:0 0 0 4px #1F2A2E}.sls-maps svg{display:block;width:100%;height:158px;border-bottom:3px solid #1F2A2E}.sls-maps b{padding:9px 14px 0;font-size:23px}.sls-maps small{padding:0 14px;font-size:17px}.sls-row{display:flex;align-items:center;justify-content:space-between;gap:16px}.sls-row .llg-key{min-width:210px;min-height:62px;font-size:27px!important}' +
  '.sls-calm{display:flex;align-items:center;gap:14px;padding:8px 18px 8px 10px;border:2.5px solid #1F2A2E;border-radius:99px;background:#fff;text-align:left;cursor:pointer}.sls-calm i{position:relative;width:62px;height:36px;border:2.5px solid #1F2A2E;border-radius:99px;background:#E9E2D2;transition:background .15s}.sls-calm i::after{content:"";position:absolute;left:2px;top:2px;width:27px;height:27px;border:2.5px solid #1F2A2E;border-radius:50%;background:#fff;transition:left .15s}.sls-calm[aria-checked=true] i{background:#7CC96F}.sls-calm[aria-checked=true] i::after{left:28px}.sls-calm b,.sls-calm small{display:block;line-height:1.2}.sls-calm b{font-size:21px}.sls-calm small{font-size:17px}' +
  '.sls-cards{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-top:16px}.sls-card{position:relative;display:flex;flex-direction:column;align-items:center;gap:8px;padding:14px 14px 16px;border:3px solid #1F2A2E;border-radius:22px;background:var(--s);text-align:center;cursor:pointer;box-shadow:0 5px 0 #1F2A2E;transition:transform .1s,box-shadow .1s}.sls-card:hover,.sls-card:focus-visible{transform:translateY(-4px);box-shadow:0 9px 0 #1F2A2E}.sls-card>i{position:absolute;left:12px;top:12px;display:grid;place-items:center;width:32px;height:32px;border:2px solid #1F2A2E;border-radius:50%;background:#fff;font:700 17px/1 "Atkinson Hyperlegible",sans-serif}.sls-ic{display:grid;place-items:center;width:112px;height:112px;border:3px solid #1F2A2E;border-radius:50%;background:var(--c)}.sls-ic svg{width:88px;height:88px}.sls-tx{display:grid;gap:3px;justify-items:center}.sls-tx>small{padding:1px 12px;border-radius:99px;background:#1F2A2E;color:#fff;font-size:16px;font-weight:700}.sls-tx>b{font:700 25px/1.12 Fraunces,serif}.sls-tx>span{font-size:19px;line-height:1.25}.sls-tx em{display:flex;align-items:center;gap:7px;margin-top:5px;padding:4px 10px 4px 5px;border:2px dashed #1F2A2E;border-radius:12px;background:#fff;font-style:normal;font-size:15.5px;line-height:1.15;text-align:left}.sls-tx em svg{flex:none;width:30px;height:30px}.sls-card.gold{background:linear-gradient(#FFF3B8,#FFD54A);animation:slsG 1.2s ease-in-out infinite}@keyframes slsG{50%{filter:brightness(1.08)}}.small .sls-ic{width:88px;height:88px}.small .sls-ic svg{width:66px;height:66px}' +
  '@container (max-width:640px){[data-game=slime-swarm] .llg-say{flex:1 0 100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sls-hp b{min-width:0}.sls-b{width:3.6em}.sls-wrap{padding:706px}.sls-menu,.sls-shelf{padding:14px;border-radius:22px;box-shadow:none}.sls-wrap h3{font-size:25px}.sls-maps{grid-template-columns:1fr;gap:10px;margin:10px 0 12px}.sls-maps button{grid-template-columns:150px 1fr;grid-template-rows:1fr 1fr;padding:0;align-items:center}.sls-maps svg{grid-row:1/3;height:92px;border:0;border-right:3px solid #1F2A2E}.sls-maps b{align-self:end;padding:0 12px;font-size:20px}.sls-maps small{align-self:start;padding:0 12px;font-size:15.5px;line-height:1.2}.sls-row{gap:8px}.sls-row .llg-key{min-width:104px;font-size:23px!important}.sls-calm{gap:9px;padding:7px 12px 7px 7px}.sls-calm b{font-size:18px}.sls-calm small{font-size:15px}.sls-shelf p{font-size:16.5px}.sls-cards{grid-template-columns:1fr;gap:12px;margin-top:10px}.sls-card{flex-direction:row;gap:12px;padding:9px 12px 9px 9px;text-align:left}.sls-card>i{display:none}.sls-ic,.small .sls-ic{flex:none;width:74px;height:74px}.sls-ic svg,.small .sls-ic svg{width:56px;height:56px}.sls-tx{justify-items:start}.sls-tx>b{font-size:21px}.sls-tx>span{font-size:17px}.sls-tx>small{font-size:15px}.sls-tx em{font-size:15px}}'));

L.game({
  id: 'slime-swarm', name: 'Slime Swarm', grades: '6 to 10', time: '10 min', tone: 'pink', packs: true, action: true, world: World,
  goal: 'Slimes come from every side! What you know decides how strong your tools get.',
  how: ['Walk and pick up gems. Tools work by themselves.', 'Full bar? Everything stops for one question. No hurry.', 'A right answer gives you a strong tool. Last until sunrise!'],
  levels: {bronze: 'Remember it, gentle slimes', silver: 'Use it', gold: 'Think hard, wild slimes'}, keys: 'Arrow keys or WASD walk. 1 to 4 answer. 1 to 3 choose a card. Esc pauses. Or hold the mouse button, or drag a finger.',
  sky: MAPS[0].g, start: start,
  cover: function () {
    var s = '<svg viewBox="0 0 500 460" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="slsS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6A5AC8"/><stop offset=".55" stop-color="#F28FB0"/><stop offset="1" stop-color="#FFD98A"/></linearGradient></defs><rect width="500" height="460" fill="url(#slsS)"/><circle cx="392" cy="92" r="46" fill="#FFF3C4" stroke="#1F2A2E" stroke-width="4"/><path d="M372 78q8-10 20-10" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>'; [[60, 50], [130, 90], [220, 40], [300, 70], [455, 170], [40, 140]].forEach(function (p, i) { s += '<path d="M' + p[0] + ' ' + (p[1] - 9) + 'l3 6 6 3-6 3-3 6-3-6-6-3 6-3z" fill="#FFF6D2"/>'; });
    s += '<path d="M-10 236Q80 170 190 214T390 196T520 220V470H-10z" fill="#6FBF86" stroke="#1F2A2E" stroke-width="4"/>' + at('t1', 58, 250, .95) + at('t2', 452, 246, .9) + '<path d="M-10 290Q120 236 260 274T520 262V470H-10z" fill="#93D285" stroke="#1F2A2E" stroke-width="4"/><path d="M190 470Q230 360 280 330T330 270" fill="none" stroke="#F0DBA6" stroke-width="54" stroke-linecap="round" opacity=".9"/>';
    return s + at('jelly', 436, 336, 1.05, 1) + at('crab', 66, 330, .95) + at('mini0', 128, 262, .7) + at('flut0', 372, 206, .9) + at('mist', 142, 206, .8) + at('stack3', 474, 424, .85, 1) + at('blob0', 60, 436, 1.35) + at('cube', 396, 432, 1.05, 1) + at('burr', 150, 412, .9) + '<circle cx="250" cy="278" r="106" fill="none" stroke="#FFF6D2" stroke-width="5" stroke-dasharray="3 15" stroke-linecap="round"/>' + hero(250, 346, 1.95) + at('bird', 150, 300, 1.1) + at('bird', 352, 316, 1.1, 1) + at('bird', 262, 176, 1.05) + at('spore', 330, 236, 1.3) + at('spore', 366, 256, 1.1) + at('gem8', 212, 412, 1.2) + at('gem1', 262, 432, 1.2) + at('gem3', 312, 406, 1.1) + at('fl', 24, 340, .8) + '</svg>';
  }
});
})();
