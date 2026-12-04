/* Lab: Food tests.
 * Iodine: starch turns orange-brown solution blue-black. Benedict's (heated): reducing sugar turns blue to
 * green, yellow, orange or brick red with more sugar. Biuret: protein turns blue to lilac/purple.
 * Ethanol emulsion: fat gives a cloudy white emulsion when the ethanol is poured into water.
 * Food contents scored 0 (none) to 3 (a lot), typical values: bread starch 3, sugar 1, protein 1;
 * apple sugar 3; egg white protein 3; milk sugar 2, protein 2, fat 2; cooking oil fat 3; glucose drink sugar 3; potato starch 3.
 */
(function (root) {
  'use strict';
  var FOOD = {
    bread: { label: 'Bread', starch: 3, sugar: 1, protein: 1, fat: 0 }, apple: { label: 'Apple', starch: 0, sugar: 3, protein: 0, fat: 0 },
    egg: { label: 'Egg white', starch: 0, sugar: 0, protein: 3, fat: 0 }, milk: { label: 'Milk', starch: 0, sugar: 2, protein: 2, fat: 2 },
    oil: { label: 'Cooking oil', starch: 0, sugar: 0, protein: 0, fat: 3 }, glucose: { label: 'Glucose drink', starch: 0, sugar: 3, protein: 0, fat: 0 },
    potato: { label: 'Potato', starch: 3, sugar: 0, protein: 0, fat: 0 }
  };
  var TEST = {
    iodine: { label: 'Iodine (starch)', nut: 'starch', cols: [['#c98a2a', 'orange-brown'], ['#6b4a3a', 'dark brown'], ['#3a2f55', 'blue-black'], ['#1e1a33', 'blue-black']] },
    benedict: { label: "Benedict's, heated (sugar)", nut: 'sugar', cols: [['#3d7fd6', 'blue'], ['#5aa05a', 'green'], ['#e0a52a', 'orange'], ['#b5401c', 'brick red']] },
    biuret: { label: 'Biuret (protein)', nut: 'protein', cols: [['#5b8fd6', 'blue'], ['#8a86d0', 'pale lilac'], ['#9a6fc8', 'lilac'], ['#7b3fb0', 'purple']] },
    emulsion: { label: 'Ethanol emulsion (fat)', nut: 'fat', cols: [['#bcdcf2', 'clear'], ['#d3e2ec', 'slightly cloudy'], ['#e9eef1', 'cloudy white'], ['#ffffff', 'milky white']] }
  };
  function result(food, test) { var lvl = FOOD[food][TEST[test].nut]; return { lvl: lvl, col: TEST[test].cols[lvl][0], word: TEST[test].cols[lvl][1], pos: lvl > 0 }; }
  var MODEL = { FOOD: FOOD, TEST: TEST, result: result };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;

  root.LLLab.register('food-tests', {
    title: 'Food tests',
    mode: 'steps',
    controls: [
      { id: 'food', label: 'Food sample', type: 'select', value: 'bread', options: Object.keys(FOOD).map(function (k) { return { v: k, label: FOOD[k].label }; }) },
      { id: 'test', label: 'Test', type: 'select', value: 'iodine', options: Object.keys(TEST).map(function (k) { return { v: k, label: TEST[k].label }; }) }
    ],
    actions: [{ id: 'do', label: 'Do the test', record: true }],
    canAct: function (s) { return !s.done; },
    init: function () { return { done: false }; },
    act: function () { return { done: true }; },
    readings: function (s, p) {
      var r = result(p.food, p.test), out = { food: FOOD[p.food].label, test: TEST[p.test].label, col: s.done ? r.word : null, present: s.done ? (r.pos ? 'yes' : 'no') : null };
      if (s.done) out['L' + p.test] = r.lvl;
      return out;
    },
    readoutText: function (r) { return r.col ? r.food + ', ' + r.test + ': turns ' + r.col + ', so ' + (r.present === 'yes' ? 'it is present' : 'none detected') : 'Choose a food and a test, then do the test.'; },
    columns: [{ key: 'food', label: 'Food' }, { key: 'test', label: 'Test' }, { key: 'col', label: 'Colour seen' }, { key: 'present', label: 'Present?' }],
    graph: { type: 'bars', groupBySeries: true, xLabel: 'Nutrient tested', yLabel: 'Strength of result (0 = none, 3 = strong)', yMax: 3,
      bars: [{ key: 'Liodine', label: 'Starch' }, { key: 'Lbenedict', label: 'Sugar' }, { key: 'Lbiuret', label: 'Protein' }, { key: 'Lemulsion', label: 'Fat' }],
      series: function (p) { return FOOD[p.food].label; } },
    notes: 'Typical results for these foods. The chart scores each colour from 0 (no change) to 3 (strong result) so you can compare foods; in class you would record the colour. Change the food or test for a fresh tube.',

    bench: function (g, s, p) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, T = TEST[p.test], r = result(p.food, p.test), col = s.done ? r.col : T.cols[0][0], cx = 220, i;
      A.bench(g);
      var tube = function () {
        A.tube(g, { x: cx, top: 110, bot: 330, w: 50, level: 200, col: col, op: 0.92, inside: function () {
          if (p.test === 'emulsion' && s.done && r.lvl) for (var b = 0; b < 8 * r.lvl; b++) S('circle', { cx: cx - 18 + (b * 37 % 36), cy: 206 + (b * 23 % 100), r: 2.6, fill: '#fff', stroke: '#c9d6df' }, g);
          if (p.test === 'iodine' && !s.done) S('rect', { x: cx - 20, y: 296, width: 40, height: 10, rx: 3, fill: '#f3e5b6', 'fill-opacity': 0.7 }, g);
        } });
      };
      if (p.test === 'benedict') {
        A.burner(g, cx, 360, 0.6, Date.now() / 1000);
        A.tripod(g, cx, 286);
        A.beaker(g, { x: cx, y: 282, w: 120, h: 120, level: 0.7, col: '#cfe6f5', op: 0.6, marks: false, inside: function () {
          A.tube(g, { x: cx, top: 120, bot: 270, w: 40, level: 190, col: col, op: 0.92 });
          A.bubbles(g, { x0: cx - 50, x1: cx + 50, y0: 274, y1: 200, n: 10, t: Date.now() / 1000, seed: 8, stroke: '#fff' });
        } });
        A.pill(g, cx, 96, 'hot water bath', '#C2410C');
      } else { A.rack(g, cx - 90, cx + 90, 290); tube(); }
      A.pill(g, cx, p.test === 'benedict' ? 66 : 84, FOOD[p.food].label, '#A16207');
      // colour key card
      S('rect', { x: 384, y: 100, width: 196, height: 128, rx: 14, fill: 'var(--lab-card)', stroke: 'var(--lab-line)', filter: 'url(#ll-shadow)' }, g);
      S('text', { x: 482, y: 124, class: 'value', 'text-anchor': 'middle', style: 'font-size:14px' }, g).textContent = T.label;
      for (i = 0; i < 4; i++) {
        var on = s.done && r.lvl === i;
        S('rect', { x: 400 + i * 42, y: 142, width: 36, height: 36, rx: 8, fill: T.cols[i][0], stroke: on ? '#7E22CE' : 'rgba(0,0,0,.15)', 'stroke-width': on ? 4 : 1 }, g);
      }
      S('text', { x: 400, y: 200, class: 'label', style: 'font-size:11px' }, g).textContent = 'negative';
      S('text', { x: 564, y: 200, class: 'label', 'text-anchor': 'end', style: 'font-size:11px' }, g).textContent = 'strong';
      if (s.done) A.pill(g, 482, 262, r.pos ? T.nut + ' present ✓' : 'no ' + T.nut, r.pos ? '#15803D' : '#B91C1C');
    },

    particles: {
      title: 'What the test detects',
      legend: [{ color: '#f2c230', label: 'Glucose unit' }, { color: '#e0803a', label: 'Amino acid' }, { color: '#9cc7e8', label: 'Fat molecule' }],
      init: function () { return {}; },
      frame: function (P, s, p, dt, w, h, g) {
        var nut = TEST[p.test].nut, cy = h / 2, t = (s.done ? 1 : 0);
        g.font = '13px sans-serif'; g.fillStyle = '#556'; g.textAlign = 'center';
        function dot(x, y, c, r2) { g.beginPath(); g.arc(x, y, r2, 0, 6.283); g.fillStyle = c; g.fill(); }
        if (nut === 'starch') { for (var i = 0; i < 14; i++) dot(40 + i * 21, cy + 14 * Math.sin(i / 2), '#f2c230', 9); g.fillStyle = '#556'; g.fillText('starch: a long chain of glucose units', w / 2, cy + 60); }
        if (nut === 'sugar') { dot(w / 2 - 30, cy, '#f2c230', 14); dot(w / 2 + 30, cy, '#f2c230', 14); g.fillStyle = '#556'; g.fillText('glucose: one small sugar unit', w / 2, cy + 50); }
        if (nut === 'protein') { for (i = 0; i < 12; i++) dot(40 + i * 25, cy + 18 * Math.sin(i), ['#e0803a', '#c0392b', '#d35400', '#e67e22'][i % 4], 9); g.fillStyle = '#556'; g.fillText('protein: a chain of amino acids', w / 2, cy + 60); }
        if (nut === 'fat') { dot(w / 2 - 60, cy, '#9cc7e8', 10); for (i = 0; i < 3; i++) { g.strokeStyle = '#7aa6c9'; g.lineWidth = 6; g.beginPath(); g.moveTo(w / 2 - 50, cy - 20 + i * 20); g.lineTo(w / 2 + 80, cy - 20 + i * 20); g.stroke(); } g.fillStyle = '#556'; g.fillText('fat: glycerol + three fatty acids', w / 2, cy + 60); }
        g.textAlign = 'left';
        return 'Each test reagent reacts with one kind of molecule. ' + (t ? (result(p.food, p.test).pos ? 'This food contains ' + nut + ', so the colour changed.' : 'No ' + nut + ' here, so the colour stays the same.') : 'Do the test to see the result.');
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
