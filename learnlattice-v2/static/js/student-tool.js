/* Student tools (layouts/pages/student-tool.html, student-help.html): the tool sits in a frame from this site, so this page can
   tidy it: no second title, bigger text, and a height that follows the content (one scroll bar). If anything fails the tool
   still works in the height the page gives it. [data-fixed] keeps that height (the concept map draws to the window). */
(function () {
  'use strict';
  var CSS = 'html{font-size:18.5px!important}body.lls,.lls-main{background:transparent!important}.lls-main{padding-top:4px!important}' +
    '.atl-header,.ct-header,.cs-header,.sp-header,.vp-header,.app>h1:first-of-type,.app>h1:first-of-type+.sub,.lls-main>h1:first-child,.lls-main>h1:first-child+.sub{display:none!important}' +
    'html.dark .cs-crit-name{color:var(--ink)!important}#spEngBar,#atlEngBar{display:none!important}@media(max-width:560px){html{font-size:17px!important}}';
  function tidy(box, f) {
    var d; try { d = f.contentDocument; } catch (e) { return; }
    if (!d || !d.body) return;
    var s = d.createElement('style'); s.textContent = CSS; d.head.appendChild(s);
    var top = d.querySelector('h1'); if (top && getComputedStyle(top).display !== 'none' && !top.closest('[class*="header"]') && !box.hasAttribute('data-keep')) { var n = top.nextElementSibling; top.style.display = 'none'; if (n && /\bsub\b/.test(n.className)) n.style.display = 'none'; }
    if (!box.hasAttribute('data-fixed')) {
      var main = d.querySelector('.lls-main') || d.body, last = 0;
      var fit = function () { var h = Math.ceil(main.getBoundingClientRect().bottom + (f.contentWindow.scrollY || 0)) + 6; if (h > 120 && Math.abs(h - last) > 2) { last = h; f.style.height = h + 'px'; } };
      fit(); if (window.ResizeObserver) new ResizeObserver(fit).observe(main); else setInterval(fit, 600);
      d.documentElement.style.overflowY = 'hidden';
    }
    box.classList.add('is-ready');
    open(d);
  }
  // #forces on the quick check page starts that quiz: the button in the tool whose words match
  function open(d) {
    var k = location.hash.slice(1).toLowerCase(); if (!k || k.indexOf('job-') === 0) return;
    [].some.call(d.querySelectorAll('.topic-btn'), function (b) { if (b.textContent.toLowerCase().indexOf(k) > -1) { b.click(); return true; } return false; });
  }
  function wire(box) {
    var f = box.querySelector('iframe'); if (!f) return;
    f.addEventListener('load', function () { tidy(box, f); });
    try { if (f.contentDocument && f.contentDocument.readyState === 'complete' && f.contentDocument.querySelector('.lls-main')) tidy(box, f); } catch (e) { /* not loaded */ }
  }
  window.LLStudentTool = wire;
  [].forEach.call(document.querySelectorAll('[data-st-tool]'), wire);
})();
