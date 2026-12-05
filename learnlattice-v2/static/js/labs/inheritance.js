/* Lab: Inheritance in pea plants (monohybrid crosses).
 * Height is controlled by one gene: T (tall) is dominant to t (short). Choose the genotype of each parent.
 * Each offspring gets one allele from each parent at random (probability 1/2 for a heterozygous parent),
 * so the expected proportion of tall offspring is 1 - P(t from parent 1) x P(t from parent 2):
 *   TT x anything: 100% tall · Tt x Tt: 75% tall (3:1) · Tt x tt: 50% tall (1:1) · tt x tt: 0% tall.
 * Seeds are grown 20 at a time; real counts vary by chance, and get closer to the expected ratio as more are grown.
 */
(function (root) {
  'use strict';
  var PT = { TT: 0, Tt: 0.5, tt: 1 }; // probability of passing on t
  function expectedTall(a, b) { return 1 - PT[a] * PT[b]; }
  function offspring(a, b, r) { var t1 = r() < PT[a] ? 't' : 'T', t2 = r() < PT[b] ? 't' : 'T'; return t1 === 'T' || t2 === 'T' ? (t1 + t2 === 'TT' ? 'TT' : 'Tt') : 'tt'; }
  var MODEL = { expectedTall: expectedTall, offspring: offspring, PT: PT };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;
  var G = [{ v: 'TT', label: 'TT (tall, pure-breeding)' }, { v: 'Tt', label: 'Tt (tall, carries short)' }, { v: 'tt', label: 'tt (short)' }];

  root.LLLab.register('inheritance', {
    title: 'Inheritance in pea plants',
    mode: 'steps',
    controls: [
      { id: 'a', label: 'Parent 1', type: 'select', value: 'Tt', options: G },
      { id: 'b', label: 'Parent 2', type: 'select', value: 'Tt', options: G }
    ],
    actions: [{ id: 'grow', label: 'Grow 20 seeds' }, { id: 'grow100', label: 'Grow 100 seeds' }],
    canAct: function (s) { return s.kids.length < 400; },
    init: function (p, r) { return { kids: [], r: r }; },
    act: function (s, id, p) { var k = s.kids.slice(), n = id === 'grow100' ? 100 : 20; for (var i = 0; i < n; i++) k.push(offspring(p.a, p.b, s.r)); return { kids: k, r: s.r }; },
    readings: function (s, p) {
      var n = s.kids.length, tall = s.kids.filter(function (g) { return g !== 'tt'; }).length, short = n - tall;
      return { cross: p.a + ' × ' + p.b, n: n, tall: tall, short: short,
        ratio: !n ? '' : !short ? 'all tall' : !tall ? 'all short' : (tall / short).toFixed(2) + ' : 1',
        pcT: n ? Math.round(tall / n * 1000) / 10 : 0, pcS: n ? Math.round(short / n * 1000) / 10 : 0, exp: Math.round(expectedTall(p.a, p.b) * 100) };
    },
    readoutText: function (r) { return r.cross + '  ·  ' + r.n + ' plants: ' + r.tall + ' tall, ' + r.short + ' short' + (r.n ? '  ·  ' + r.pcT + '% tall' : ''); },
    columns: [{ key: 'cross', label: 'Cross' }, { key: 'n', label: 'Plants grown', dp: 0 }, { key: 'tall', label: 'Tall', dp: 0 }, { key: 'short', label: 'Short', dp: 0 }, { key: 'ratio', label: 'Tall : short' }, { key: 'pcT', label: 'Tall (%)', dp: 1 }],
    tiles: ['n', 'tall', 'short', 'ratio'],
    graph: { type: 'bars', groupBySeries: true, xLabel: 'Offspring', yLabel: 'Percentage of offspring (%)', yMax: 100,
      bars: [{ key: 'pcT', label: 'Tall' }, { key: 'pcS', label: 'Short' }],
      series: function (p) { return p.a + ' × ' + p.b; } },
    notes: 'Each seed gets one allele from each parent by chance, like tossing two coins. Small samples rarely give the exact ratio: grow more seeds and watch the percentage settle near the value the Punnett square predicts.',

    bench: function (g, s, p) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, r = window.LLLab.rng(11);
      A.bench(g);
      function plant(x, base, tall, sc) {
        var h = (tall ? 120 : 46) * sc;
        S('rect', { x: x - 14 * sc, y: base - 18 * sc, width: 28 * sc, height: 18 * sc, rx: 3, fill: '#b5652d' }, g);
        S('path', { d: 'M' + x + ' ' + (base - 18 * sc) + 'q' + (4 * sc) + ' ' + (-h / 2) + ' 0 ' + (-h), stroke: '#3f8f3a', 'stroke-width': 3 * sc, fill: 'none' }, g);
        for (var k = 1; k <= (tall ? 4 : 2); k++) { var ly = base - 18 * sc - h * k / ((tall ? 4 : 2) + 0.5); S('ellipse', { cx: x + (k % 2 ? 9 : -9) * sc, cy: ly, rx: 9 * sc, ry: 4.5 * sc, fill: '#5fb35a', transform: 'rotate(' + (k % 2 ? -25 : 25) + ' ' + (x + (k % 2 ? 9 : -9) * sc) + ' ' + ly + ')' }, g); }
        S('circle', { cx: x, cy: base - 18 * sc - h, r: 5 * sc, fill: '#f4f1fb', stroke: '#a78bfa' }, g);
      }
      // parents
      plant(70, 250, p.a !== 'tt', 1); plant(150, 250, p.b !== 'tt', 1);
      A.pill(g, 70, 270, p.a, '#7E22CE'); A.pill(g, 150, 270, p.b, '#7E22CE');
      S('text', { x: 110, y: 160, 'text-anchor': 'middle', style: 'font-size:22px;font-weight:800;fill:#7E22CE' }, g).textContent = '×';
      A.pill(g, 110, 300, 'parent plants', '#7E22CE');
      // tray of offspring (last 40)
      S('rect', { x: 220, y: 300, width: 400, height: 58, rx: 6, fill: '#8b5a2b', filter: 'url(#ll-shadow)' }, g);
      var show = s.kids.slice(-40);
      show.forEach(function (gt, i) { var col = i % 20, row = Math.floor(i / 20); plant(232 + col * 19.5, 330 + row * 26, gt !== 'tt', 0.42); });
      if (!s.kids.length) A.pill(g, 420, 250, 'Press Grow to plant seeds from this cross', '#15803D');
      else A.pill(g, 420, 120, 'last ' + show.length + ' of ' + s.kids.length + ' plants', '#15803D');
    },

    particles: {
      title: 'Punnett square',
      legend: [{ color: '#7E22CE', label: 'T = tall allele (dominant)' }, { color: '#0E7490', label: 't = short allele (recessive)' }],
      init: function () { return {}; },
      frame: function (P, s, p, dt, w, h, g) {
        var a = p.a.split(''), b = p.b.split(''), x0 = w / 2 - 90, y0 = 46, c = 70;
        g.font = 'bold 20px sans-serif'; g.textAlign = 'center';
        function al(ch, x, y) { g.fillStyle = ch === 'T' ? '#7E22CE' : '#0E7490'; g.fillText(ch, x, y); }
        a.forEach(function (ch, i) { al(ch, x0 + 87 + c * i, y0 + 22); });
        b.forEach(function (ch, j) { al(ch, x0 + 30, y0 + c * (j + 1) - 6); });
        for (var i = 0; i < 2; i++) for (var j = 0; j < 2; j++) {
          var gt = [a[i], b[j]].sort().join(''), tall = gt.indexOf('T') > -1, x = x0 + 55 + c * i, y = y0 + 32 + c * j;
          g.fillStyle = tall ? 'rgba(126,34,206,.14)' : 'rgba(14,116,144,.14)'; g.fillRect(x, y, c - 6, c - 6);
          g.strokeStyle = '#999'; g.strokeRect(x, y, c - 6, c - 6);
          g.fillStyle = '#223'; g.fillText(gt, x + (c - 6) / 2, y + 30); g.font = '11px sans-serif'; g.fillText(tall ? 'tall' : 'short', x + (c - 6) / 2, y + 48); g.font = 'bold 20px sans-serif';
        }
        g.textAlign = 'left';
        var e = expectedTall(p.a, p.b);
        return 'Parent 1 along the top, parent 2 down the side. Expected: ' + Math.round(e * 100) + '% tall, ' + Math.round((1 - e) * 100) + '% short.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
