/* The "MYP now / Enhanced MYP" switch (layouts/partials/myp/switch.html). The choice stays in this browser ("ll-myp"); it is never
   sent anywhere. The words themselves are in the page: CSS shows .my-n or .my-e. Also "Copy these notes" on unit pages. */
(function () {
  'use strict';
  var D = document, H = D.documentElement, KEY = 'll-myp';
  if (H.mypReady) return; H.mypReady = true;
  function sync() {
    var v = H.getAttribute('data-myp') === 'e' ? 'e' : 'n';
    D.querySelectorAll('[data-myp-switch] button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === v)); });
    D.querySelectorAll('[data-myp-copy] span').forEach(function (s) { s.textContent = 'Copy these notes'; });
  }
  function set(v) { if (v === 'e') H.setAttribute('data-myp', 'e'); else H.removeAttribute('data-myp'); sync(); }
  D.addEventListener('click', function (e) {
    var b = e.target.closest('[data-myp-switch] button');
    if (b) {
      var top = b.getBoundingClientRect().top;
      set(b.getAttribute('data-v'));
      try { localStorage.setItem(KEY, b.getAttribute('data-v')); } catch (x) { /* private window: the choice holds for this page */ }
      scrollBy({ top: b.getBoundingClientRect().top - top, behavior: 'instant' });
      return;
    }
    var c = e.target.closest('[data-myp-copy]');
    if (c) {
      var t = D.getElementById('myp-text-' + (H.getAttribute('data-myp') === 'e' ? 'e' : 'n')), s = c.querySelector('span');
      navigator.clipboard.writeText(JSON.parse(t.textContent)).then(function () { s.textContent = 'Copied'; }, function () { s.textContent = 'Your browser did not allow the copy'; });
    }
  });
  addEventListener('storage', function (e) { if (e.key === KEY) set(e.newValue === 'e' ? 'e' : 'n'); });
  if (navigator.clipboard) D.querySelectorAll('[data-myp-copy]').forEach(function (b) { b.hidden = false; });
  sync();
})();
