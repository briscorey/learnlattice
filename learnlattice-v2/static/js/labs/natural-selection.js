/* Lab: Natural selection in peppered moths.
 * A population of 200 moths lives on tree bark. Each generation, birds eat moths they can see easily.
 * Chance of surviving to breed (illustrative):
 *   pale lichen-covered bark: pale moths 0.70, dark moths 0.40
 *   sooty bark (polluted):    pale moths 0.40, dark moths 0.70
 * Survivors breed; the fraction of dark offspring equals the fraction of dark survivors (dark is inherited).
 * The next generation of 200 is drawn at random from that fraction (binomial), so repeats differ slightly.
 * Time runs in generations (1 to 20).
 */
(function (root) {
  'use strict';
  var N = 200;
  var SURV = { lichen: { pale: 0.7, dark: 0.4 }, soot: { pale: 0.4, dark: 0.7 } };
  // expected fraction of dark moths after one generation of selection
  function nextDark(f, bark) { var s = SURV[bark], d = f * s.dark, l = (1 - f) * s.pale; return d + l > 0 ? d / (d + l) : f; }
  function sample(f, r) { var k = 0; for (var i = 0; i < N; i++) if (r() < f) k++; return k / N; }
  var MODEL = { nextDark: nextDark, SURV: SURV, N: N };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;

  root.LLLab.register('natural-selection', {
    title: 'Natural selection in peppered moths',
    mode: 'timed', maxTime: 20, autoRecordEvery: 1,
    controls: [
      { id: 'bark', label: 'Tree bark', type: 'select', value: 'soot', options: [{ v: 'lichen', label: 'Pale, covered in lichen (clean air)' }, { v: 'soot', label: 'Dark, covered in soot (polluted air)' }] },
      { id: 'start', label: 'Dark moths at the start', type: 'select', value: '5', options: [{ v: '5', label: '5%' }, { v: '50', label: '50%' }, { v: '95', label: '95%' }] }
    ],
    init: function (p, r) { return { t: 0, gen: 0, f: +p.start / 100, r: r, hist: [] }; },
    step: function (s, dt, p) {
      var t = s.t + dt, gen = s.gen, f = s.f;
      while (gen < Math.floor(t + 1e-9) && gen < 20) { f = sample(nextDark(f, p.bark), s.r); gen++; }
      return { t: t, gen: gen, f: f, r: s.r };
    },
    readings: function (s, p) {
      var dark = Math.round(s.f * N);
      return { bark: p.bark === 'soot' ? 'sooty' : 'lichen', start: +p.start, gen: s.gen, dark: dark, pale: N - dark, pc: Math.round(s.f * 1000) / 10 };
    },
    readoutText: function (r) { return 'Generation ' + r.gen + '  ·  ' + r.dark + ' dark, ' + r.pale + ' pale  ·  ' + r.pc + '% dark'; },
    columns: [{ key: 'bark', label: 'Bark' }, { key: 'gen', label: 'Generation', dp: 0 }, { key: 'dark', label: 'Dark moths', dp: 0 }, { key: 'pale', label: 'Pale moths', dp: 0 }, { key: 'pc', label: 'Dark moths (%)', dp: 1 }],
    tiles: ['gen', 'dark', 'pale', 'pc'],
    graph: { x: 'gen', y: 'pc', xLabel: 'Generation', yLabel: 'Dark moths in the population (%)', groupBySeries: true, xMax: function () { return 20; }, yMax: function () { return 100; },
      series: function (p) { return (p.bark === 'soot' ? 'sooty bark' : 'lichen bark') + ', ' + p.start + '% start'; } },
    notes: 'Illustrative model of a real story: in industrial Britain, soot darkened tree bark and dark moths became common; after clean-air laws, pale moths returned. The moths do not change colour: birds eat more of the moths that stand out, so the better-camouflaged colour is passed on more often.',

    bench: function (g, s, p) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, soot = p.bark === 'soot', r = window.LLLab.rng(5 + s.gen);
      A.bench(g);
      // tree trunk
      S('rect', { x: 150, y: 20, width: 340, height: 330, rx: 30, fill: soot ? '#2d2a28' : '#cfcab8', filter: 'url(#ll-shadow)' }, g);
      for (var k = 0; k < 40; k++) {
        var x = 160 + r() * 320, y = 30 + r() * 310;
        S('ellipse', { cx: x, cy: y, rx: 8 + r() * 22, ry: 3 + r() * 6, fill: soot ? (r() < 0.5 ? '#1c1a19' : '#3b3735') : (r() < 0.5 ? '#b8c4a2' : '#e4e1d3'), 'fill-opacity': 0.8 }, g);
      }
      // 30 moths shown, in proportion
      var nd = Math.round(s.f * 30);
      for (var i = 0; i < 30; i++) {
        var mx = 175 + r() * 290, my = 45 + r() * 280, dark = i < nd, c = dark ? '#262321' : '#e9e6dc', a = r() * 40 - 20;
        var gp = S('g', { transform: 'translate(' + mx + ' ' + my + ') rotate(' + a + ')' }, g);
        S('path', { d: 'M0 0C-14 -10 -20 2 -16 8C-10 10 -4 6 0 2C4 6 10 10 16 8C20 2 14 -10 0 0z', fill: c, stroke: dark ? '#111' : '#9a968a', 'stroke-width': 0.8 }, gp);
        if (!dark) for (var d = 0; d < 4; d++) S('circle', { cx: (d < 2 ? -9 : 9) + (d % 2 ? 3 : -3), cy: 3, r: 1, fill: '#555' }, gp);
        S('rect', { x: -1.2, y: -6, width: 2.4, height: 14, rx: 1.2, fill: dark ? '#111' : '#7d7a70' }, gp);
      }
      // bird
      var bx = 560, by = 90 + Math.sin(s.t * 3) * 10;
      S('path', { d: 'M' + (bx - 30) + ' ' + by + 'q15 -18 30 0q15 -18 30 0q-15 6 -30 4q-15 2 -30 -4z', fill: '#475569' }, g);
      A.pill(g, 560, 130, 'birds hunt by sight', '#475569');
      A.meter(g, { x: 510, y: 200, w: 120, h: 70, text: (Math.round(s.f * 1000) / 10) + '%', label: 'dark moths', size: 20 });
      A.meter(g, { x: 510, y: 284, w: 120, h: 70, text: 'Gen ' + s.gen, label: 'generation', size: 20, col: '#3b2f4a' });
      A.tag(g, 320, 340, 70, 380, soot ? 'sooty bark' : 'lichen-covered bark', soot ? '#334155' : '#15803D');
    },

    particles: {
      title: 'Who survives to breed?',
      legend: [{ color: '#262321', label: 'Dark moth' }, { color: '#cfcab8', label: 'Pale moth' }, { color: '#B91C1C', label: 'Eaten by a bird' }],
      init: function () { return {}; },
      frame: function (P, s, p, dt, w, h, g) {
        var sv = SURV[p.bark], rows = [['dark', '#262321'], ['pale', '#e9e6dc']];
        g.font = 'bold 13px sans-serif';
        rows.forEach(function (row, j) {
          var y = 60 + j * 90, kept = Math.round(sv[row[0]] * 10);
          g.fillStyle = '#334'; g.fillText(row[0] === 'dark' ? 'Dark moths' : 'Pale moths', 20, y - 14);
          for (var i = 0; i < 10; i++) {
            var x = 30 + i * ((w - 60) / 10);
            g.fillStyle = row[1]; g.strokeStyle = '#777'; g.beginPath(); g.ellipse(x, y + 10, 12, 7, 0, 0, 6.283); g.fill(); g.stroke();
            if (i >= kept) { g.strokeStyle = '#B91C1C'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 10, y); g.lineTo(x + 10, y + 20); g.moveTo(x + 10, y); g.lineTo(x - 10, y + 20); g.stroke(); g.lineWidth = 1; }
          }
          g.fillStyle = '#334'; g.fillText(kept + ' in 10 survive', w - 130, y - 14);
        });
        return p.bark === 'soot' ? 'On sooty bark the pale moths stand out, so more of them are eaten. Dark moths survive to breed and pass on their colour.' : 'On pale lichen the dark moths stand out, so more of them are eaten. Pale moths survive to breed and pass on their colour.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
