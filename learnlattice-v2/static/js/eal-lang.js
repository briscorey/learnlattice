/* Home-language preference for EAL support (shared by every /eal/ page and the word tooltips).
   window.LLEal = { getLang(), setLang(code), onChange(cb), LANGS }
   Stored in localStorage 'll-eal-lang': off (default) | zh_hans | zh_hant | ko | ja. Works when storage
   throws (private mode, blocked cookies): the choice then lasts for this page only.
   Also sets <html data-eal-lang="..."> so CSS can show only the chosen language (.eal-tr[data-l]), and
   wires every switch rendered by layouts/partials/eal/lang-switch.html ([data-eal-switch] button[data-lang]). */
(function () {
  if (window.LLEal) return;
  var KEY = 'll-eal-lang';
  var LANGS = {
    zh_hans: { tag: 'zh-Hans', short: '简体', name: 'Simplified Chinese' },
    zh_hant: { tag: 'zh-Hant', short: '繁體', name: 'Traditional Chinese' },
    ko: { tag: 'ko', short: '한국어', name: 'Korean' },
    ja: { tag: 'ja', short: '日本語', name: 'Japanese' }
  };
  var cbs = [];
  var mem = 'off';
  function valid(c) { return c === 'off' || LANGS.hasOwnProperty(c); }
  function read() {
    try { var v = window.localStorage.getItem(KEY); if (v && valid(v)) mem = v; } catch (e) {}
    return mem;
  }
  function paint(code) {
    document.documentElement.setAttribute('data-eal-lang', code);
    var bs = document.querySelectorAll('[data-eal-switch] [data-lang]');
    for (var i = 0; i < bs.length; i++) bs[i].setAttribute('aria-pressed', bs[i].getAttribute('data-lang') === code ? 'true' : 'false');
  }
  function fire(code) {
    paint(code);
    for (var i = 0; i < cbs.length; i++) { try { cbs[i](code); } catch (e) {} }
  }
  var api = {
    LANGS: LANGS,
    getLang: function () { return mem; },
    setLang: function (code) {
      code = valid(code) ? code : 'off';
      if (code === mem) { paint(code); return; }
      mem = code;
      try { window.localStorage.setItem(KEY, code); } catch (e) {}
      fire(code);
    },
    onChange: function (cb) { if (typeof cb === 'function') cbs.push(cb); }
  };
  window.LLEal = api;
  read();
  paint(mem);
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-eal-switch] [data-lang]');
    if (b) api.setLang(b.getAttribute('data-lang'));
  });
  window.addEventListener('storage', function (e) {
    if (e.key === KEY) { var old = mem; read(); if (mem !== old) fire(mem); }
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { paint(mem); });
})();
