/* MYP grade calculator: criterion levels to a 1-7 grade, for one student or a whole class (layouts/shortcodes/grade-calculator.html),
   and "which level would you report?" (layouts/shortcodes/level-cases.html). Everything runs in the browser: nothing is sent or saved.
   The model is pure and tested in node (tests/grade-calculator.test.js). */
(function (root) {
  'use strict';
  /* grade boundary guidelines in "MYP: From principles into practice" (IB): total of the four final levels */
  var LOW = [1, 6, 10, 15, 19, 24, 28];
  function grade(t) { var g = 0; LOW.forEach(function (x, i) { if (t >= x) g = i + 1; }); return g; }
  function toNext(t) { var g = grade(t); return g >= 7 ? 0 : LOW[g] - t; }
  function cell(s) { s = String(s).trim(); return /^[0-8]$/.test(s) ? +s : null; }
  /* pasted rows: "Name, 6, 5, 7, 6" with tabs, commas, semicolons or spaces. The last four cells are A to D; the rest is the name.
     "-", "N/A" or an empty cell means not assessed. A row with no level in it (a heading) is skipped. */
  function parse(text) {
    var rows = [], bad = [];
    String(text).split(/\r?\n/).forEach(function (line, i) {
      if (!line.trim()) return;
      var c = /\t/.test(line) ? line.split('\t') : /;/.test(line) ? line.split(';') : /,/.test(line) ? line.split(',') : line.trim().split(/\s+/);
      if (c.length < 4) { bad.push(i + 1); return; }
      var last = c.slice(-4), lv = last.map(cell), name = c.slice(0, -4).join(' ').replace(/\s+/g, ' ').trim();
      var blank = last.map(function (x) { return /^\s*(-|–|n\/?a|na|)\s*$/i.test(x); });
      if (!lv.some(function (x) { return x !== null; })) { if (last.some(function (x) { return /\d/.test(x); })) bad.push(i + 1); return; }
      if (lv.some(function (x, k) { return x === null && !blank[k]; })) { bad.push(i + 1); return; }
      var miss = lv.map(function (x, k) { return x === null ? 'ABCD'[k] : ''; }).join(''), t = lv.reduce(function (a, b) { return a + (b || 0); }, 0);
      rows.push({ name: name || 'Student ' + (rows.length + 1), levels: lv, missing: miss, total: miss ? null : t, grade: miss ? null : grade(t), next: miss ? null : toNext(t) });
    });
    return { rows: rows, bad: bad };
  }
  var MODEL = { LOW: LOW, grade: grade, toNext: toNext, parse: parse };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }

  function each(l, f) { [].forEach.call(l, f); }
  function el(tag, text, cls) { var e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; }
  function levels(n) { return n + (n === 1 ? ' level' : ' levels'); }

  each(document.querySelectorAll('[data-gc]'), function (box) {
    var $ = function (n) { return box.querySelector('[data-gc-' + n + ']'); };
    function one() {
      var lv = 'abcd'.split('').map(function (c) { return +(box.querySelector('input[data-c="' + c + '"]:checked') || {}).value || 0; });
      var t = lv.reduce(function (a, b) { return a + b; }, 0), g = grade(t), n = toNext(t), low = Math.min.apply(null, lv), at = lv.map(function (x, i) { return x === low ? 'ABCD'[i] : ''; }).join('');
      $('grade').textContent = g || '–'; $('total').textContent = t; $('dial').setAttribute('data-g', g);
      $('mark').style.left = (t ? (t - .5) / 32 * 100 : 0) + '%'; $('mark').textContent = t;
      var s = !t ? 'Choose a level for each criterion.' : n ? levels(n) + ' more would make a ' + (g + 1) + '.' : 'This is the top grade.';
      if (t && low < Math.max.apply(null, lv)) s += at.length === 1 ? ' Criterion ' + at + ' is the lowest, so start there.' : ' The lowest are ' + at.split('').join(' and ').replace(/ and (?=.* and )/g, ', ') + '.';
      $('say').textContent = s;
    }
    box.addEventListener('change', function (e) { if (e.target.matches('input[data-c]')) one(); });
    each(box.querySelectorAll('[data-gc-tab]'), function (b) {
      b.addEventListener('click', function () {
        each(box.querySelectorAll('[data-gc-tab]'), function (x) { var on = x === b; x.setAttribute('aria-pressed', on ? 'true' : 'false'); $(x.getAttribute('data-gc-tab')).hidden = !on; });
      });
    });
    var last = null;
    function many() {
      var r = parse($('paste').value), tb = $('rows'), count = [0, 0, 0, 0, 0, 0, 0, 0];
      last = r; tb.textContent = '';
      r.rows.forEach(function (x) {
        var tr = el('tr'); tr.appendChild(el('th', x.name)).scope = 'row';
        x.levels.forEach(function (v) { tr.appendChild(el('td', v === null ? '–' : v, v === null ? 'gc-miss' : '')); });
        tr.appendChild(el('td', x.total === null ? '–' : x.total));
        var g = tr.appendChild(el('td')); if (x.grade) { g.appendChild(el('b', x.grade, 'gc-g')).setAttribute('data-g', x.grade); count[x.grade]++; } else g.textContent = '–';
        tr.appendChild(el('td', x.missing ? 'Needs a level for ' + x.missing.split('').join(', ') : x.next === 1 ? '1 level from a ' + (x.grade + 1) : '', x.next === 1 || x.missing ? 'gc-flag' : ''));
        tb.appendChild(tr);
      });
      var near = r.rows.filter(function (x) { return x.next === 1; }).length, m = r.rows.filter(function (x) { return x.missing; }).length;
      $('out').hidden = !r.rows.length;
      $('sum').textContent = !r.rows.length ? (r.bad.length ? 'I could not read those lines. Each line needs a name and four levels from 0 to 8.' : 'Paste your class list first.')
        : r.rows.length + (r.rows.length === 1 ? ' student. ' : ' students. ') + (near ? near + (near === 1 ? ' is' : ' are') + ' one level from the next grade. ' : '') + (m ? m + (m === 1 ? ' has' : ' have') + ' a missing level. ' : '')
          + (r.bad.length ? 'I skipped line ' + r.bad.join(', ') + ': check that the levels are whole numbers from 0 to 8.' : '');
      each(box.querySelectorAll('[data-gc-bar]'), function (b) { var g = +b.getAttribute('data-gc-bar'), mx = Math.max.apply(null, count) || 1; b.style.height = Math.round(count[g] / mx * 60) + 'px'; b.nextElementSibling.textContent = count[g]; });
    }
    $('go').addEventListener('click', many);
    $('example').addEventListener('click', function () { $('paste').value = 'Student 1, 6, 5, 7, 6\nStudent 2, 4, 5, 4, 5\nStudent 3, 7, 7, 6, 7\nStudent 4, 3, 4, -, 4\nStudent 5, 5, 6, 5, 6'; many(); });
    $('copy').addEventListener('click', function () {
      if (!last) return;
      var txt = ['Student\tA\tB\tC\tD\tTotal\tGrade'].concat(last.rows.map(function (x) { return [x.name].concat(x.levels.map(function (v) { return v === null ? '' : v; }), [x.total === null ? '' : x.total, x.grade || '']).join('\t'); })).join('\n'), b = this;
      function ok() { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy the results'; }, 1800); }
      if (navigator.clipboard) navigator.clipboard.writeText(txt).then(ok, function () { b.textContent = 'Select the table to copy it'; });
    });
    box.classList.add('is-live'); one();
  });

  /* which level would you report? */
  each(document.querySelectorAll('[data-lc]'), function (card) {
    card.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-v]'); if (!b) return;
      each(card.querySelectorAll('button[data-v]'), function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      card.querySelector('[data-lc-pick]').textContent = 'You chose ' + b.getAttribute('data-v') + '. ';
      card.querySelector('[data-lc-out]').hidden = false;
    });
    card.querySelector('[data-lc-out]').hidden = true; card.classList.add('is-live');
  });
})(typeof window !== 'undefined' ? window : this);
