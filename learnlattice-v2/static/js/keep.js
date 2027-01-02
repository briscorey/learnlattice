/* My shelf and "Share with class" (layouts/partials/keep-share.html; find.js draws the shelf on /resources/).
   localStorage "ll-keep": [{u: path, t: title, y: type}], newest first. It is never sent anywhere. */
(function (root) {
  'use strict';
  var KEY = 'll-keep', MAX = 60;
  function clean(list) { return (Array.isArray(list) ? list : []).filter(function (x) { return x && typeof x.u === 'string' && /^\/(?!\/)/.test(x.u) && x.t; }).slice(0, MAX); }
  function read(s) { try { return clean(JSON.parse((s || root.localStorage).getItem(KEY) || '[]')); } catch (e) { return []; } }
  function write(list, s) { try { (s || root.localStorage).setItem(KEY, JSON.stringify(clean(list))); return true; } catch (e) { return false; } }
  function has(list, u) { return list.some(function (x) { return x.u === u; }); }
  function toggle(list, it) { return has(list, it.u) ? list.filter(function (x) { return x.u !== it.u; }) : clean([it].concat(list)); }
  /* the QR code as one SVG path, with the four quiet modules a scanner needs */
  function svg(qr) {
    var n = qr.getModuleCount(), d = '';
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (qr.isDark(r, c)) d += 'M' + (c + 4) + ' ' + (r + 4) + 'h1v1h-1z';
    return '<svg viewBox="0 0 ' + (n + 8) + ' ' + (n + 8) + '" role="img" aria-label="QR code for this page" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h' + (n + 8) + 'v' + (n + 8) + 'H0z"/><path d="' + d + '"/></svg>';
  }
  /* a plain link: nothing is sent until it is pressed */
  function classroom(url) { return 'https://classroom.google.com/share?url=' + encodeURIComponent(url); }
  var API = { classroom: classroom, read: read, write: write, has: has, toggle: toggle, clean: clean, svg: svg, MAX: MAX };
  if (typeof module !== 'undefined' && module.exports) { module.exports = API; return; }
  root.LLKeep = API;

  var qrSrc = document.currentScript && document.currentScript.getAttribute('data-qr'), box, opener;
  function qr(url, cb) {
    function make() { var q = root.qrcode(0, 'M'); q.addData(url); q.make(); cb(svg(q)); }
    if (root.qrcode) return make();
    var s = document.createElement('script'); s.src = qrSrc; s.onload = make; s.onerror = function () { cb(''); }; document.head.appendChild(s);
  }
  function share(url, title, from) {
    opener = from;
    if (!box) {
      box = document.createElement('dialog'); box.className = 'ksd'; box.setAttribute('aria-labelledby', 'ksd-h');
      box.innerHTML = '<h2 id="ksd-h"></h2><p>Scan the code or type the link.</p><div data-q></div><p class="ksd-u"></p><div class="ksd-r"><button type="button" data-c>Copy the link</button><a data-g target="_blank" rel="noopener">Google Classroom</a><button type="button" data-x>Close</button></div>';
      document.body.appendChild(box);
      box.addEventListener('click', function (e) { if (e.target === box || e.target.hasAttribute('data-x')) box.close(); });
      box.addEventListener('close', function () { if (opener) opener.focus(); });
      box.querySelector('[data-c]').addEventListener('click', function () {
        var b = this, u = box.getAttribute('data-url'), no = function () { b.textContent = 'Select the link to copy it'; };
        if (navigator.clipboard) navigator.clipboard.writeText(u).then(function () { b.textContent = 'Copied'; }, no); else no();
      });
    }
    box.setAttribute('data-url', url); box.querySelector('h2').textContent = title; box.querySelector('.ksd-u').textContent = url.replace(/^https?:\/\//, ''); box.querySelector('[data-c]').textContent = 'Copy the link'; box.querySelector('[data-g]').href = classroom(url); box.querySelector('[data-q]').innerHTML = '';
    box.showModal(); qr(url, function (h) { box.querySelector('[data-q]').innerHTML = h; });
  }
  API.share = share; // also the board button of /class-results/
  /* worksheet maker: read the sheet on the screen at the press */
  var gc = document.querySelector('[data-gc]');
  if (gc) gc.onpointerdown = gc.onclick = function () { gc.href = classroom(document.querySelector('[data-online]').href); };
  [].forEach.call(document.querySelectorAll('[data-ks]'), function (el) {
    var it = { u: el.getAttribute('data-u'), t: el.getAttribute('data-t'), y: el.getAttribute('data-y') }, save = el.querySelector('[data-ks-save]'), see = el.querySelector('[data-ks-see]'), sh = el.querySelector('[data-ks-share]');
    function paint() { var on = has(read(), it.u); save.setAttribute('aria-pressed', on ? 'true' : 'false'); save.querySelector('span').textContent = on ? 'On my shelf' : 'Save to my shelf'; see.hidden = !on; }
    save.addEventListener('click', function () { if (!write(toggle(read(), it))) save.querySelector('span').textContent = 'This browser blocks saving'; else paint(); });
    if (sh) sh.addEventListener('click', function () { share(sh.getAttribute('data-link'), it.t, sh); });
    root.addEventListener('pageshow', paint); paint(); el.hidden = false;
  });
})(typeof window !== 'undefined' ? window : this);
