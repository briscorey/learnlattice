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
      var T = TEST[p.test], r = result(p.food, p.test), col = s.done ? r.col : T.cols[0][0];
      S('rect', { x: 0, y: 362, width: 640, height: 38, class: 'bench-top' }, g);
      S('rect', { x: 120, y: 320, width: 200, height: 14, class: 'metal' }, g);
      S('path', { d: 'M195 110v190a25 25 0 0 0 50 0v-190', fill: 'none', stroke: 'var(--lab-glass)', 'stroke-width': 3 }, g);
      S('path', { d: 'M197 200v100a23 23 0 0 0 46 0v-100z', fill: col, 'fill-opacity': 0.9, stroke: p.test === 'emulsion' ? '#9fb4c4' : 'none' }, g);
      if (p.test === 'emulsion' && s.done && r.lvl) for (var b = 0; b < 6 * r.lvl; b++) S('circle', { cx: 203 + (b * 37 % 34), cy: 206 + (b * 23 % 80), r: 2.5, fill: '#ffffff', stroke: '#c9d6df' }, g);
      if (p.test === 'benedict') { S('rect', { x: 150, y: 220, width: 140, height: 100, fill: '#cfe3f5', 'fill-opacity': 0.3, stroke: 'var(--lab-line)' }, g); S('text', { x: 220, y: 214, class: 'label', 'text-anchor': 'middle' }, g).textContent = 'hot water bath'; }
      S('text', { x: 220, y: 96, class: 'label', 'text-anchor': 'middle' }, g).textContent = FOOD[p.food].label;
      S('text', { x: 480, y: 120, class: 'value', 'text-anchor': 'middle' }, g).textContent = T.label;
      for (var i = 0; i < 4; i++) { S('rect', { x: 400 + i * 42, y: 150, width: 36, height: 36, rx: 6, fill: T.cols[i][0], stroke: s.done && r.lvl === i ? 'var(--lab-ink)' : 'var(--lab-line)', 'stroke-width': s.done && r.lvl === i ? 3 : 1 }, g); }
      S('text', { x: 400, y: 204, class: 'label' }, g).textContent = 'negative';
      S('text', { x: 562, y: 204, class: 'label', 'text-anchor': 'end' }, g).textContent = 'strong';
      if (s.done) S('text', { x: 480, y: 250, class: 'value', 'text-anchor': 'middle', style: 'font-size:22px' }, g).textContent = r.pos ? T.nut + ' present' : 'no ' + T.nut;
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
