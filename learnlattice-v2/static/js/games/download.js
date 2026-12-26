/* "Download": one HTML file with the whole game inside, for a slow school network or a learning platform. Built here in the
   browser from the files the page already uses. With a class game it holds the chosen topic only. */
(function () {
  'use strict';
  window.LLGdownload = function (btn) {
    var box = document.querySelector('.llg'), L = window.LLG; if (!box || !L) return;
    var id = box.dataset.game, def = L.games[id], topic = def.packs ? box._api.set.topic : '', label = btn.innerHTML;
    if (def.packs && !topic) { btn.innerHTML = 'Choose a topic first'; setTimeout(function () { btn.innerHTML = label; }, 2500); return; }
    var tname = topic && L.topicList.filter(function (x) { return x.id === topic; })[0].name; btn.disabled = true;
    var files = [].map.call(document.querySelectorAll('script[src*="/js/games/"]'), function (s) { return s.src; }).filter(function (u) { return !/download\.js/.test(u); }), css = document.querySelector('link[href*="/css/games.css"]').href;
    if (topic) files.push('/js/games/packs/' + topic + '.js' + (L.v_ ? '?v=' + L.v_ : ''));
    var get = function (u) { return fetch(u).then(function (r) { if (!r.ok) throw u; return r.text(); }); };
    Promise.all([get(css)].concat(files.map(get))).then(function (t) {
      var src = t.slice(1).join('\n'), names = {}, m, re = /icon\((?:'|")([a-z0-9-]+)(?:'|")/g; while ((m = re.exec(src))) names[m[1]] = 1; if (topic) L.topicList.forEach(function (x) { if (x.id === topic) names[x.icon] = 1; });
      return Promise.all(Object.keys(names).map(function (n) { return get('/icons/v/' + n + '.svg').then(function (s) { return [n, s]; }, function () { return null; }); })).then(function (ic) {
        var art = ic.map(function (x) { return x ? x[1].slice(x[1].indexOf('<svg')) : ''; }).join('');
        var name = def.name + (topic ? ': ' + tname : ''), safe = function (s) { return s.replace(/<\/script/gi, '<\\/script'); };
        var html = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + name + ' (LearnLattice)</title><style>' + t[0] + '\nbody{margin:0;background:#FBF6EC}.llg{height:100vh;max-height:none;border:0;border-radius:0}</style></head><body>' + art + '<div data-game="' + id + '"' + (topic ? ' data-topic="' + topic + '" data-offline="1"' : ' data-offline="1"') + '></div>' + t.slice(1).map(function (s, i) { return '<script>' + safe(s) + '<\/script>' + (i === 0 ? '<script>LLG.offline=true<\/script>' : ''); }).join('') + '</body></html>';
        var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([html], {type: 'text/html'})); a.download = name.replace(/[^A-Za-z0-9]+/g, ' ').trim() + '.html'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
        btn.innerHTML = 'Downloaded';
      });
    }).catch(function () { btn.innerHTML = 'It did not download. Try again.'; }).then(function () { btn.disabled = false; setTimeout(function () { btn.innerHTML = label; }, 3000); });
  };
})();
