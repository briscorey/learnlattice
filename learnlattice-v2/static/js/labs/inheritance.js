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

    ambient: true,

    bench: function (g, s, p, ctx) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, clk = (ctx && ctx.clock) || 0, dark = document.documentElement.classList.contains('dark');
      var D = S('defs', null, g);
      function grad(type, id, stops, at) { var e = S(type, Object.assign({ id: id }, at || {}), D); stops.forEach(function (q) { S('stop', { offset: q[0], 'stop-color': q[1], 'stop-opacity': q[2] == null ? 1 : q[2] }, e); }); }
      grad('linearGradient', 'inh-glass', dark ? [[0, '#16294a'], [1, '#1d3a3a']] : [[0, '#d8f1ff'], [1, '#effbef']], { x1: 0, y1: 0, x2: 0, y2: 1 });
      grad('linearGradient', 'inh-pot', [[0, '#9a4a22'], [0.35, '#d9773f'], [1, '#8a3f1c']]);
      grad('linearGradient', 'inh-tray', [[0, '#a8743f'], [1, '#6e4521']], { x1: 0, y1: 0, x2: 0, y2: 1 });
      grad('radialGradient', 'inh-soil', [[0, '#6b4a2e'], [1, '#3e2a19']]);
      grad('linearGradient', 'inh-beam', [[0, '#fff7d6', dark ? 0 : 0.55], [1, '#fff7d6', 0]], { x1: 0, y1: 0, x2: 0.4, y2: 1 });
      grad('linearGradient', 'inh-leaf', [[0, '#8fd16f'], [1, '#3f8f3a']], { x1: 0, y1: 0, x2: 1, y2: 1 });

      // greenhouse: glazed walls, roof, sunbeams (or night sky)
      S('rect', { x: 0, y: 0, width: 640, height: 360, fill: 'url(#inh-glass)' }, g);
      if (dark) { var st = LLLab.rng(8); for (var k = 0; k < 24; k++) S('circle', { cx: st() * 640, cy: st() * 150, r: 0.6 + st() * 0.9, fill: '#fff', 'fill-opacity': 0.25 + 0.35 * Math.abs(Math.sin(clk + k)) }, g); }
      S('path', { d: 'M0 70L320 10L640 70', stroke: dark ? '#53627a' : '#ffffff', 'stroke-width': 7, fill: 'none' }, g);
      for (var gx = 0; gx <= 640; gx += 80) S('line', { x1: gx, x2: gx, y1: 10 + Math.abs(320 - gx) * 60 / 320, y2: 360, stroke: dark ? '#53627a' : '#ffffff', 'stroke-width': 5 }, g);
      S('line', { x1: 0, x2: 640, y1: 190, y2: 190, stroke: dark ? '#53627a' : '#ffffff', 'stroke-width': 4 }, g);
      if (!dark) for (var b = 0; b < 3; b++) { var off = Math.sin(clk * 0.4 + b) * 8; S('path', { d: 'M' + (360 + b * 90 + off) + ' 20l60 0l-150 340l-50 0z', fill: 'url(#inh-beam)' }, g); }
      // hanging label sign
      S('rect', { x: 236, y: 52, width: 168, height: 26, rx: 6, fill: dark ? '#2a3a2a' : '#fdfaf0', stroke: '#8a5a2e', 'stroke-width': 2 }, g);
      S('path', { d: 'M250 52L262 30M390 52L378 30', stroke: '#8a5a2e', 'stroke-width': 1.5 }, g);
      S('text', { x: 320, y: 70, 'text-anchor': 'middle', style: 'font-size:12px;font-weight:800;fill:' + (dark ? '#d9f99d' : '#3f6212') }, g).textContent = 'PEA GENETICS TRIAL';
      A.bench(g);

      function plant(x, base, tall, sc, seed, big) {
        var h = (tall ? 120 : 46) * sc, sw = Math.sin(clk * 1.3 + seed * 0.7) * (tall ? 5 : 2) * sc, top = base - 18 * sc - h;
        if (big) {
          S('ellipse', { cx: x, cy: base + 1, rx: 20 * sc, ry: 3, fill: '#000', 'fill-opacity': 0.18 }, g);
          S('path', { d: 'M' + (x - 17 * sc) + ' ' + (base - 22 * sc) + 'h' + 34 * sc + 'l-4 ' + 22 * sc + 'h' + (-26 * sc) + 'z', fill: 'url(#inh-pot)' }, g);
          S('rect', { x: x - 19 * sc, y: base - 26 * sc, width: 38 * sc, height: 7 * sc, rx: 2, fill: '#c4643a' }, g);
          S('ellipse', { cx: x, cy: base - 25 * sc, rx: 15 * sc, ry: 3 * sc, fill: 'url(#inh-soil)' }, g);
          // a cane for the tall plant to climb
          if (tall) S('line', { x1: x + 8 * sc, y1: base - 24 * sc, x2: x + 8 * sc, y2: top + 6, stroke: '#c9a46a', 'stroke-width': 2.5 }, g);
        } else {
          S('ellipse', { cx: x, cy: base - 17 * sc, rx: 8 * sc, ry: 3 * sc, fill: '#4a3220' }, g);
        }
        var sb = base - (big ? 25 : 18) * sc;
        S('path', { d: 'M' + x + ' ' + sb + 'q' + (6 * sc) + ' ' + (-h / 2) + ' ' + sw + ' ' + (-h + 4 * sc), stroke: '#3f8f3a', 'stroke-width': (big ? 3.2 : 2.6) * sc, fill: 'none', 'stroke-linecap': 'round' }, g);
        var nl = big ? (tall ? 5 : 2) : (tall ? 3 : 1);
        for (var k = 1; k <= nl; k++) {
          var f = k / (nl + 0.6), ly = sb - h * f, lx = x + sw * f * f + 3 * sc * Math.sin(f * 3), side = k % 2 ? 1 : -1;
          S('ellipse', { cx: lx + side * 9 * sc, cy: ly, rx: 9.5 * sc, ry: 4.6 * sc, fill: 'url(#inh-leaf)', transform: 'rotate(' + (side * -25 + sw) + ' ' + (lx + side * 9 * sc) + ' ' + ly + ')' }, g);
          if (big) S('ellipse', { cx: lx - side * 8 * sc, cy: ly + 5, rx: 7 * sc, ry: 3.6 * sc, fill: '#6dbb55', transform: 'rotate(' + (side * 25) + ' ' + (lx - side * 8 * sc) + ' ' + (ly + 5) + ')' }, g);
          if (big && k === 2) S('path', { d: 'M' + (lx + side * 2) + ' ' + (ly + 8) + 'q' + side * 10 + ' 6 ' + side * 6 + ' 18q-1 4 -4 2', stroke: '#5aa64a', 'stroke-width': 1.4, fill: 'none' }, g);
          if (big && k === 1 && tall) S('path', { d: 'M' + (lx + 4) + ' ' + (ly + 4) + 'q16 4 20 20q-12 -2 -20 -20z', fill: '#7cc95e', stroke: '#3f8f3a', 'stroke-width': 1 }, g);
        }
        var fx = x + sw, fy = top + 4 * sc;
        S('path', { d: 'M' + fx + ' ' + fy + 'm' + (-6 * sc) + ' 0a' + 6 * sc + ' ' + 6 * sc + ' 0 1 1 ' + 12 * sc + ' 0z', fill: '#c4b5fd' }, g);
        S('circle', { cx: fx, cy: fy - 1 * sc, r: 3.6 * sc, fill: '#7c3aed' }, g);
        S('circle', { cx: fx - 1 * sc, cy: fy - 2.4 * sc, r: 1.2 * sc, fill: '#fff', 'fill-opacity': 0.7 }, g);
      }
      // parents
      plant(70, 250, p.a !== 'tt', 1, 1, true); plant(150, 250, p.b !== 'tt', 1, 2, true);
      A.pill(g, 70, 270, p.a, '#7E22CE'); A.pill(g, 150, 270, p.b, '#7E22CE');
      S('circle', { cx: 110, cy: 154, r: 14, fill: dark ? '#2e1f47' : '#f3e8ff', stroke: '#7E22CE', 'stroke-width': 2 }, g);
      S('text', { x: 110, y: 161, 'text-anchor': 'middle', style: 'font-size:20px;font-weight:800;fill:' + (dark ? '#d8b4fe' : '#7E22CE') }, g).textContent = '×';
      A.pill(g, 110, 300, 'parent plants', '#7E22CE');
      // seed tray of offspring (last 40)
      S('ellipse', { cx: 420, cy: 359, rx: 205, ry: 4, fill: '#000', 'fill-opacity': 0.18 }, g);
      S('rect', { x: 220, y: 300, width: 400, height: 58, rx: 6, fill: 'url(#inh-tray)' }, g);
      S('rect', { x: 226, y: 304, width: 388, height: 10, rx: 3, fill: '#3e2a19' }, g);
      S('rect', { x: 226, y: 330, width: 388, height: 10, rx: 3, fill: '#3e2a19' }, g);
      for (var dv = 1; dv < 20; dv++) S('line', { x1: 222 + dv * 19.5, x2: 222 + dv * 19.5, y1: 302, y2: 356, stroke: '#5a3a1e', 'stroke-opacity': 0.5 }, g);
      S('rect', { x: 220, y: 300, width: 400, height: 4, rx: 2, fill: '#c89a62' }, g);
      var show = s.kids.slice(-40);
      show.forEach(function (gt, i) { var col = i % 20, row = Math.floor(i / 20); plant(232 + col * 19.5, 330 + row * 26, gt !== 'tt', 0.42, i, false); });
      if (!s.kids.length) A.pill(g, 420, 250, 'Press Grow to plant seeds from this cross', '#15803D');
      else A.pill(g, 420, 120, 'last ' + show.length + ' of ' + s.kids.length + ' plants', '#15803D');
    },

    particles: {
      title: 'Punnett square',
      legend: [{ color: '#7E22CE', label: 'T = tall allele (dominant)' }, { color: '#0E7490', label: 't = short allele (recessive)' }],
      init: function () { return { ph: 0 }; },
      frame: function (P, s, p, dt, w, h, g, cs) {
        var a = p.a.split(''), b = p.b.split(''), gx = 132, gy = 56, c = 72, gap = 6, TAU = 6.283;
        var ink = (cs && cs.getPropertyValue('--lab-ink').trim()) || '#134E4A', dark = document.documentElement.classList.contains('dark');
        P.ph += dt;
        function rr(x, y, ww, hh, rad) { g.beginPath(); g.moveTo(x + rad, y); g.arcTo(x + ww, y, x + ww, y + hh, rad); g.arcTo(x + ww, y + hh, x, y + hh, rad); g.arcTo(x, y + hh, x, y, rad); g.arcTo(x, y, x + ww, y, rad); g.closePath(); }
        function gamete(ch, x, y) {
          var col = ch === 'T' ? '#7E22CE' : '#0E7490', gr = g.createRadialGradient(x - 5, y - 6, 2, x, y, 17);
          gr.addColorStop(0, ch === 'T' ? '#e9d5ff' : '#a5f3fc'); gr.addColorStop(1, col);
          g.fillStyle = gr; g.beginPath(); g.arc(x, y, 16, 0, TAU); g.fill();
          g.fillStyle = '#fff'; g.font = '800 17px system-ui, sans-serif'; g.textAlign = 'center'; g.fillText(ch, x, y + 6);
        }
        function sprout(x, y, tall) {
          var hh = tall ? 30 : 12;
          g.strokeStyle = '#3f8f3a'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 3, y - hh / 2, x, y - hh); g.stroke();
          g.fillStyle = '#5fb35a'; g.beginPath(); g.ellipse(x + 5, y - hh * 0.45, 5, 2.4, -0.5, 0, TAU); g.fill(); g.beginPath(); g.ellipse(x - 5, y - hh * 0.7, 5, 2.4, 0.5, 0, TAU); g.fill();
          g.fillStyle = '#7c3aed'; g.beginPath(); g.arc(x, y - hh - 2, 3, 0, TAU); g.fill();
          g.fillStyle = '#8b5a2b'; rr(x - 7, y, 14, 7, 2); g.fill();
        }
        g.fillStyle = ink; g.font = '700 10.5px system-ui, sans-serif'; g.textAlign = 'center';
        g.fillText('Parent 1 (' + p.a + ')', gx + c + gap / 2, 14);
        g.save(); g.translate(gx - 52, gy + c + gap / 2); g.rotate(-Math.PI / 2); g.fillText('Parent 2 (' + p.b + ')', 0, 0); g.restore();
        a.forEach(function (ch, i) { gamete(ch, gx + c / 2 + (c + gap) * i, 32); });
        b.forEach(function (ch, j) { gamete(ch, gx - 26, gy + c / 2 + (c + gap) * j); });
        var hi = Math.floor(P.ph / 1.2) % 4;
        for (var i = 0; i < 2; i++) for (var j = 0; j < 2; j++) {
          var gt = [a[i], b[j]].sort().join(''), tall = gt.indexOf('T') > -1, x = gx + (c + gap) * i, y = gy + (c + gap) * j;
          var cg = g.createLinearGradient(x, y, x, y + c);
          cg.addColorStop(0, tall ? 'rgba(168,85,247,.28)' : 'rgba(34,211,238,.28)'); cg.addColorStop(1, tall ? 'rgba(126,34,206,.12)' : 'rgba(14,116,144,.12)');
          g.fillStyle = cg; rr(x, y, c, c, 10); g.fill();
          g.lineWidth = hi === i + j * 2 ? 3 : 1.5; g.strokeStyle = hi === i + j * 2 ? '#facc15' : (tall ? 'rgba(126,34,206,.6)' : 'rgba(14,116,144,.6)'); g.stroke();
          g.font = '800 21px system-ui, sans-serif'; g.textAlign = 'left';
          var w0 = g.measureText(gt).width, tx = x + 12;
          g.fillStyle = gt[0] === 'T' ? (dark ? '#c084fc' : '#7E22CE') : (dark ? '#22d3ee' : '#0E7490'); g.fillText(gt[0], tx, y + 30);
          var w1 = g.measureText(gt[0]).width;
          g.fillStyle = gt[1] === 'T' ? (dark ? '#c084fc' : '#7E22CE') : (dark ? '#22d3ee' : '#0E7490'); g.fillText(gt[1], tx + w1, y + 30);
          g.fillStyle = ink; g.font = '600 11px system-ui, sans-serif'; g.fillText(tall ? 'tall' : 'short', tx, y + 50);
          sprout(x + c - 18, y + c - 14, tall);
        }
        // expected vs observed
        var e = expectedTall(p.a, p.b), n = s.kids.length, obs = n ? s.kids.filter(function (k) { return k !== 'tt'; }).length / n : 0;
        function bar(y, label, frac, show) {
          g.fillStyle = ink; g.font = '700 10.5px system-ui, sans-serif'; g.textAlign = 'right'; g.fillText(label, 112, y + 12);
          g.fillStyle = 'rgba(14,116,144,.75)'; rr(120, y, 220, 16, 8); g.fill();
          if (show && frac > 0) { g.save(); rr(120, y, 220, 16, 8); g.clip(); g.fillStyle = '#7E22CE'; g.fillRect(120, y, 220 * frac, 16); g.restore(); }
          if (!show) { g.fillStyle = 'rgba(255,255,255,.35)'; rr(120, y, 220, 16, 8); g.fill(); }
          g.fillStyle = '#fff'; g.font = '800 10.5px system-ui, sans-serif'; g.textAlign = 'left';
          g.fillText(show ? Math.round(frac * 100) + '% tall' : 'grow some seeds', 128, y + 12);
        }
        bar(226, 'Expected', e, true);
        bar(252, 'Observed (' + n + ')', obs, n > 0);
        g.textAlign = 'left';
        return 'Parent 1 along the top, parent 2 down the side. Expected: ' + Math.round(e * 100) + '% tall, ' + Math.round((1 - e) * 100) + '% short.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
