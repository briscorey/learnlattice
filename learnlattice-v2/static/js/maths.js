/* Draws the maths on a page ( \( \) and $$ $$ ) with KaTeX 0.16.9, served from this site (js/vendor/katex, MIT licence), so it
   also works where a school blocks other websites. Loaded by layouts/_default/baseof.html only on pages with maths. */
(function () {
  var me = document.currentScript, D = document;
  var css = D.createElement('link'); css.rel = 'stylesheet'; css.href = me.getAttribute('data-css'); D.head.appendChild(css);
  function add(src, done) { var s = D.createElement('script'); s.src = src; s.async = false; if (done) s.onload = done; D.head.appendChild(s); }
  add(me.getAttribute('data-katex'));
  add(me.getAttribute('data-render'), function () {
    window.renderMathInElement(D.body, { delimiters: [{ left: '$$', right: '$$', display: true }, { left: '\\(', right: '\\)', display: false }], throwOnError: false });
  });
})();
