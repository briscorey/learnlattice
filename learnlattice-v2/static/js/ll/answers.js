/* Three answers, side by side: predict which is the 7–8, add highlighter layers one at a time, then reveal the levels. */
(function () {
  LL.mods.answers = function (el) {
    var layers = [].slice.call(el.querySelectorAll('[data-layer]'));
    var keys = layers.map(function (b) { return b.getAttribute('data-layer'); });
    var labels = layers.map(function (b) { return b.textContent.trim().toLowerCase(); });
    var best = el.getAttribute('data-best');
    var wrap = el.querySelector('[data-answers]'), result = el.querySelector('[data-result]');
    function set(k, on) {
      el.classList.toggle('show-' + k, on);
      var b = el.querySelector('[data-layer="' + k + '"]'); if (b) b.setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    layers.forEach(function (b) {
      b.addEventListener('click', function () { set(b.getAttribute('data-layer'), b.getAttribute('aria-pressed') !== 'true'); });
    });
    function reveal(on) {
      wrap.classList.toggle('is-revealed', on);
      el.querySelectorAll('.lv-level, .lv-note').forEach(function (n) { n.hidden = !on; });
      result.hidden = !on;
      if (on) {
        var c = pred.choice;
        if (!c || c === 'skip') result.textContent = 'Answer ' + best + ' is the 7–8. What does it do that the other two do not?';
        else if (c === best) result.textContent = 'You picked Answer ' + c + '. Spot on: it is the 7–8. Which highlighter layer only shows up in that answer?';
        else result.textContent = 'You picked Answer ' + c + '; the 7–8 is Answer ' + best + '. Compare the two: what does ' + best + ' add?';
      }
    }
    var steps = ['Read all three answers to the same task. Which would you give a 7–8?'];
    keys.forEach(function (k, j) { steps.push('Highlighter on: ' + labels[j] + '. Which answers have it?'); });
    steps.push('Reveal the levels. Each step up adds something; it is not just about length.');
    var pred = LL.predict(el, function () { player.go(1); });
    var player = LL.player(el, {
      steps: steps,
      gate: function (k) { return k > 0 && pred.choice === null ? 'Make your prediction first (or skip it).' : null; },
      show: function (i) {
        keys.forEach(function (k, j) { set(k, i > j); });
        reveal(i === steps.length - 1);
      }
    });
  };
})();
