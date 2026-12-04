/* Statement of inquiry → draft central idea. Strips the planning scaffolding
   (concept labels, global-context names, "through the lens of") and checks the result. */
(function () {
  var CONCEPTS = ['aesthetics','change','communication','communities','connections','creativity','culture','development','form','global interactions','identity','logic','perspective','relationships','systems','time, place and space'];
  var CONTEXTS = ['identities and relationships','orientation in space and time','personal and cultural expression','scientific and technical innovation','globalization and sustainability','globalisation and sustainability','fairness and development'];
  var JARGON = ['related concept','key concept','global context','statement of inquiry','lens'];
  function clean(s) {
    var t = ' ' + s.trim().replace(/\s+/g, ' ') + ' ';
    t = t.replace(/\b(through|via|using) the (lens|context) of [^,.;]+[,;]?/gi, ' ');
    t = t.replace(/\bin the context of [^,.;]+[,;]?/gi, ' ');
    CONTEXTS.forEach(function (c) { t = t.replace(new RegExp('\\b' + c + '\\b', 'gi'), ''); });
    t = t.replace(/\s+([,.;])/g, '$1').replace(/\s{2,}/g, ' ').trim().replace(/^[,;]\s*/, '');
    t = t.charAt(0).toUpperCase() + t.slice(1);
    if (!/[.!?]$/.test(t)) t += '.';
    return t;
  }
  LL.mods.converter = function (el) {
    var inp = el.querySelector('[data-soi]'), out = el.querySelector('[data-out]'), checks = el.querySelector('[data-checks]');
    var ex = el.querySelectorAll('[data-example]');
    function run() {
      var s = inp.value.trim();
      if (!s) { out.textContent = 'Your draft central idea will appear here.'; checks.innerHTML = ''; return; }
      var c = clean(s), words = c.split(/\s+/).length, low = c.toLowerCase();
      var named = CONCEPTS.filter(function (k) { return new RegExp('\\b' + k + '\\b', 'i').test(c); });
      out.textContent = 'Students will understand that ' + c.charAt(0).toLowerCase() + c.slice(1);
      var list = [
        [words <= 25, 'One sentence of 25 words or fewer (' + words + ' words)'],
        [!JARGON.some(function (j) { return low.indexOf(j) > -1; }), 'No planning jargon (key concept, global context, lens)'],
        [!/\b\d{3,4}\b/.test(c) && !/\b(grade|unit|lesson|students will)\b/i.test(c), 'Transferable: no dates, unit names or lesson details'],
        [named.length <= 1, named.length ? 'Concept words read naturally (' + named.join(', ') + '): check they are not just labels' : 'Concepts are embedded, not named as labels'],
        [/\b(can|is|are|depends|affects|allows|helps|shapes|requires|determines|change|changes|reveal|reveals)\b/i.test(c), 'States an idea about how things are or work, not a topic']
      ];
      checks.innerHTML = list.map(function (x) { return '<li class="' + (x[0] ? 'is-good' : 'is-bad') + '">' + (x[0] ? '✓ ' : '✗ ') + x[1] + '</li>'; }).join('');
    }
    inp.addEventListener('input', run);
    ex.forEach(function (b) { b.addEventListener('click', function () { inp.value = b.getAttribute('data-example'); run(); inp.focus(); }); });
    run();
  };
})();
