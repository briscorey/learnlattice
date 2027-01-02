/* "Put it on my class page" (layouts/partials/embed-button.html, /embed/): a window with the code for one tool. Nothing is sent. */
(function (root) {
  'use strict';
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  /* it: {t name, s the tool alone, u its page, h height in px}; o: this site */
  function code(it, o) {
    return '<iframe src="' + esc(o + it.s) + '" title="' + esc(it.t) + '" width="100%" height="' + it.h + '" style="border:0" loading="lazy" allow="fullscreen; clipboard-write"></iframe>\n' +
      '<p><a href="' + esc(o + it.u) + '">Free from LearnLattice</a></p>';
  }
  var API = { code: code };
  if (typeof module !== 'undefined' && module.exports) { module.exports = API; return; }
  if (root.LLEmbed) return;
  root.LLEmbed = API;
  var D = document, box, opener, it;
  function copy(text, b, yes, field) {
    var was = b.getAttribute('data-l');
    function no() { if (field) { field.focus(); field.select(); } b.textContent = 'Select it and copy'; }
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { b.textContent = yes; }, no); else no();
    setTimeout(function () { b.textContent = was; }, 2400);
  }
  function make() {
    box = D.createElement('dialog'); box.className = 'emd'; box.setAttribute('aria-labelledby', 'emd-h');
    box.innerHTML = '<button type="button" class="emd-x" data-x aria-label="Close">×</button><h2 id="emd-h"></h2><p class="emd-p">Choose the way that your page needs.</p>' +
      '<div class="emd-w"><section style="--k:#FFD86B"><h3>Google Sites</h3><p>On your page press <b>Insert</b>, then <b>Embed</b>, and paste this link.</p><p class="emd-u" data-link></p><button type="button" data-cl data-l="Copy the link">Copy the link</button></section>' +
      '<section style="--k:#A9D3F5"><h3>Canvas, WordPress and others</h3><p>Open the <b>HTML</b> or <b>embed</b> box on your page and paste this code.</p><textarea readonly rows="4" aria-label="Code to paste" spellcheck="false"></textarea><button type="button" data-cc data-l="Copy the code">Copy the code</button></section></div>' +
      '<p class="emd-n">Some schools block this. Then share the normal link: <a data-page></a></p><p class="emd-n"><a data-try target="_blank" rel="noopener">See it alone, as your class will</a></p>';
    D.body.appendChild(box);
    box.addEventListener('click', function (e) { if (e.target === box || e.target.hasAttribute('data-x')) box.close(); });
    box.addEventListener('close', function () { if (opener) opener.focus(); });
    box.querySelector('[data-cl]').addEventListener('click', function () { copy(location.origin + it.s, this, 'Copied'); });
    box.querySelector('[data-cc]').addEventListener('click', function () { var t = box.querySelector('textarea'); copy(t.value, this, 'Copied', t); });
  }
  function open(b) {
    if (!box) make();
    var g = function (k) { return b.getAttribute('data-' + k); }, o = location.origin;
    opener = b; it = { t: g('t'), s: g('s'), u: g('u'), h: +g('h') };
    box.querySelector('h2').textContent = it.t;
    box.querySelector('[data-link]').textContent = (o + it.s).replace(/^https?:\/\//, '');
    box.querySelector('textarea').value = code(it, o);
    var p = box.querySelector('[data-page]'); p.href = it.u; p.textContent = (o + it.u).replace(/^https?:\/\//, '').replace(/\/$/, '');
    box.querySelector('[data-try]').href = it.s;
    [].forEach.call(box.querySelectorAll('[data-l]'), function (x) { x.textContent = x.getAttribute('data-l'); });
    box.showModal();
  }
  API.open = open;
  D.addEventListener('click', function (e) { var b = e.target.closest('[data-em]'); if (b) open(b); });
  [].forEach.call(D.querySelectorAll('[data-em]'), function (b) { b.hidden = false; });
})(typeof window !== 'undefined' ? window : this);
