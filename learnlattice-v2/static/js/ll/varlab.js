/* Variable lab: design a fair test (how fast does sugar dissolve?), run trials, see data. */
(function () {
  var VARS = [
    { id: 'temp', name: 'Water temperature', unit: '°C', values: [20, 30, 40, 50, 60, 70], dflt: 20, numeric: true, f: function (v) { return Math.exp(-0.025 * (v - 20)); } },
    { id: 'stir', name: 'Stirring', unit: '', values: ['none', 'slow', 'fast'], dflt: 'none', f: function (v) { return { none: 1, slow: .7, fast: .5 }[v]; } },
    { id: 'size', name: 'Sugar type', unit: '', values: ['cube', 'granulated', 'powdered'], dflt: 'granulated', f: function (v) { return { cube: 2.2, granulated: 1, powdered: .45 }[v]; } },
    { id: 'vol', name: 'Volume of water', unit: 'mL', values: [100, 200], dflt: 100, numeric: true, f: function (v) { return v === 200 ? .85 : 1; } }
  ];
  function rnd(seed) { var x = Math.sin(seed) * 10000; return x - Math.floor(x); }
  LL.mods.varlab = function (el) {
    var col = LL.css(el, '--c', '#A0550C');
    var host = el.querySelector('[data-vars]'), trialsSel = el.querySelector('[data-trials]'), run = el.querySelector('[data-run]');
    var status = el.querySelector('[data-status]'), tb = el.querySelector('[data-table]'), svg = el.querySelector('[data-graph]');
    var roles = {}; var seed = 1;
    VARS.forEach(function (v) {
      roles[v.id] = v.id === 'temp' ? 'iv' : 'ctrl';
      var row = document.createElement('div'); row.className = 'll-vl-row';
      var opts = v.values.map(function (x) { return '<option' + (x === v.dflt ? ' selected' : '') + '>' + x + '</option>'; }).join('');
      row.innerHTML = '<div><b>' + v.name + '</b>' + (v.unit ? ' (' + v.unit + ')' : '') +
        ' <select class="ll-select" data-val="' + v.id + '" aria-label="Value for ' + v.name + '">' + opts + '</select></div>' +
        '<div class="ll-vl-role" role="group" aria-label="Role of ' + v.name + '">' +
        '<button type="button" data-role="iv" data-v="' + v.id + '">Change it</button>' +
        '<button type="button" data-role="ctrl" data-v="' + v.id + '">Keep same</button></div>';
      host.appendChild(row);
    });
    function sync() {
      host.querySelectorAll('[data-role]').forEach(function (b) { b.setAttribute('aria-pressed', roles[b.getAttribute('data-v')] === b.getAttribute('data-role')); });
      host.querySelectorAll('[data-val]').forEach(function (s) { s.disabled = roles[s.getAttribute('data-val')] === 'iv'; });
      var ivs = VARS.filter(function (v) { return roles[v.id] === 'iv'; });
      if (ivs.length === 1) { status.textContent = '✓ Fair test: you change ONE variable (' + ivs[0].name.toLowerCase() + ') and keep the rest the same. Dependent variable: time for the sugar to dissolve.'; status.className = 'll-status is-good'; run.disabled = false; }
      else if (!ivs.length) { status.textContent = 'Choose ONE variable to change (the independent variable).'; status.className = 'll-status'; run.disabled = true; }
      else { status.textContent = '✗ Not a fair test: you are changing ' + ivs.length + ' variables, so you could not tell which one caused any difference.'; status.className = 'll-status is-bad'; run.disabled = true; }
    }
    host.addEventListener('click', function (e) { var b = e.target.closest('[data-role]'); if (!b) return; roles[b.getAttribute('data-v')] = b.getAttribute('data-role'); sync(); });
    run.addEventListener('click', function () {
      var iv = VARS.filter(function (v) { return roles[v.id] === 'iv'; })[0]; var n = +trialsSel.value;
      var fixed = {}; host.querySelectorAll('[data-val]').forEach(function (s) { var v = VARS.filter(function (x) { return x.id === s.getAttribute('data-val'); })[0]; fixed[v.id] = v.numeric ? +s.value : s.value; });
      var head = '<tr><th>' + iv.name + (iv.unit ? ' (' + iv.unit + ')' : '') + '</th>'; for (var k = 1; k <= n; k++) head += '<th>Trial ' + k + ' (s)</th>'; head += (n > 1 ? '<th>Mean (s)</th>' : '') + '</tr>';
      var rows = '', pts = [], anomalies = 0;
      seed++;
      iv.values.forEach(function (val, i) {
        var base = 120; VARS.forEach(function (v) { base *= v.f(v.id === iv.id ? val : fixed[v.id]); });
        var tr = [], cells = '';
        for (var k = 0; k < n; k++) {
          var t = base * (1 + (rnd(seed * 97 + i * 13 + k) - .5) * .12);
          if (n > 1 && rnd(seed * 31 + i * 7 + k * 3) > .93) { t *= 1.45; }
          tr.push(t);
        }
        var mean = tr.reduce(function (a, b) { return a + b; }, 0) / n;
        tr.forEach(function (t) { var odd = n > 1 && Math.abs(t - mean) / mean > .18; if (odd) anomalies++; cells += '<td' + (odd ? ' style="color:var(--ll-bad);font-weight:800" title="Possible anomaly"' : '') + '>' + t.toFixed(0) + (odd ? ' ' : '') + '</td>'; });
        var clean = n > 2 ? tr.filter(function (t) { return Math.abs(t - mean) / mean <= .18; }) : tr;
        var m2 = clean.reduce(function (a, b) { return a + b; }, 0) / (clean.length || 1);
        rows += '<tr><td>' + val + '</td>' + cells + (n > 1 ? '<td><b>' + m2.toFixed(0) + '</b></td>' : '') + '</tr>';
        pts.push([iv.numeric ? val : i + 1, +m2.toFixed(1)]);
      });
      tb.innerHTML = head + rows;
      LL.plot(svg, { points: pts, xlabel: iv.name + (iv.unit ? ' (' + iv.unit + ')' : '') + (iv.numeric ? '' : ' (1 = ' + iv.values[0] + ')'), ylabel: 'Time to dissolve (s)', color: col, line: !iv.numeric, fit: iv.numeric ? LL.fit(pts) : null, xmin: iv.numeric ? iv.values[0] - 5 : 0, ymin: 0 });
      var msg = 'Results recorded. ';
      msg += n === 1 ? 'Only one trial per value: how do you know a result is reliable? Try 3 trials.' : (anomalies ? anomalies + ' result(s) look out of line (shown in red). They are left out of the mean: say why in your evaluation.' : 'Repeats agree well, so the means are reliable.');
      status.textContent = msg; status.className = 'll-status';
    });
    sync();
  };
})();
