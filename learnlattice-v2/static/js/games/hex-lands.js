/* Hex Lands: a class game for 2 to 4 teams, any topic. Answer to win land; only JOINED land scores, so where you choose matters.
   A wrong answer opens the hex to a steal, so every team has a reason to work out every question. */
(function () {
'use strict';
var L = window.LLG, ROWS = [4, 5, 4, 5, 4];

function start(g) {
  var W = g.W, wide = g.wide, R = wide ? 62 : 44, dx = R * 1.732, x0 = wide ? 330 : g.W / 2 - 2 * dx, y0 = wide ? 78 : 96, cells = [], turn = 0, busy = false, taken = 0, T = g.teams, cats = g.pack.cats;
  ROWS.forEach(function (n, r) { for (var i = 0; i < n; i++) cells.push({r: r, i: i, x: x0 + (n === 4 ? dx / 2 : 0) + i * dx, y: y0 + r * R * 1.52, own: -1, l: 1}); });
  g.rng.shuffle(cells).forEach(function (c, k) { c.cat = cats[k % cats.length]; c.gold = k < 3; });
  var tone = ['yellow', 'teal', 'orange', 'indigo', 'green', 'pink'];
  function hex(c, k) { for (var p = [], i = 0; i < 6; i++) { var a = Math.PI / 3 * i + Math.PI / 6; p.push((c.x + Math.cos(a) * (R - k)).toFixed(1) + ',' + (c.y + Math.sin(a) * (R - k)).toFixed(1)); } return p.join(' '); }
  function near(a, b) { return a !== b && Math.hypot(a.x - b.x, a.y - b.y) < dx * 1.1; }
  function land(t) { // the largest joined piece; a golden hex counts as 2
    var seen = [], best = 0; cells.forEach(function (c) { if (c.own !== t || seen.indexOf(c) >= 0) return; var q = [c], n = 0; seen.push(c); while (q.length) { var z = q.pop(); n += z.gold ? 2 : 1; cells.forEach(function (d) { if (d.own === t && near(z, d) && seen.indexOf(d) < 0) { seen.push(d); q.push(d); } }); } best = Math.max(best, n); }); return best;
  }
  var sv = g.svg('<path d="M-600 ' + (g.H - 120) + 'q400-70 800-10t700-20 700 10v800H-600z" fill="#BFE4EE"/><path d="M-600 ' + (g.H - 60) + 'q300-40 700 0t700-10 700 0v800H-600z" fill="#A6CBEE"/><g class="map"></g>'), map = sv.querySelector('.map');
  var side = T.map(function (t, i) { return wide ? g.div('hxl-team', '', i % 2 ? 960 : 20, (i > 1 ? 300 : 40), 220) : g.div('hxl-team', '', 8 + i * 404 / T.length, 440, 404 / T.length - 6); });
  function draw() {
    map.innerHTML = cells.map(function (c, k) {
      var o = c.own >= 0 ? T[c.own].col.wash : '#fff', tn = L.tones[tone[cats.indexOf(c.cat)]];
      return '<g class="hxl' + (c.own < 0 ? ' free' : '') + '" data-k="' + k + '" ' + (c.own < 0 ? 'role="button" tabindex="0" aria-label="' + c.cat.name + (c.gold ? ', counts double' : '') + '"' : '') + '><polygon points="' + hex({x: c.x, y: c.y + 7}, 3) + '" fill="#1F2A2E"/><polygon class="f" points="' + hex(c, 3) + '" fill="' + (c.own < 0 ? tn.wash : o) + '" stroke="#1F2A2E" stroke-width="3.5" stroke-linejoin="round"/>' + (c.own < 0 ? '<foreignObject x="' + (c.x - R * .78) + '" y="' + (c.y - R * .5) + '" width="' + R * 1.56 + '" height="' + R + '"><div class="hxl-n">' + c.cat.name + '</div></foreignObject>' : '<svg x="' + (c.x - R * .6) + '" y="' + (c.y - R * .68) + '" width="' + R * 1.2 + '" height="' + R * 1.2 + '">' + T[c.own].creature + '</svg>') + (c.gold ? '<path transform="translate(' + (c.x - 13) + ' ' + (c.y - R * .93) + ') scale(1.1)" d="M12 2l3 6.6 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21.2l1.4-7L2 9.4l7-.8z" fill="#FBD34D" stroke="#1F2A2E" stroke-width="2" stroke-linejoin="round"/>' : '') + '</g>';
    }).join('');
    T.forEach(function (t, i) { t.score = land(i); side[i].className = 'hxl-team' + (i === turn ? ' on' : ''); side[i].style.setProperty('--c', t.col.wash); side[i].innerHTML = t.creature + '<b>' + t.name + '</b><span>' + t.score + '</span><small>joined land</small>'; });
    g.hud('<span class="llg-pill">' + (cells.length - taken) + ' left</span>');
  }
  function tell() { g.say(T[turn].name + ': choose a hex. Join your land!'); }
  function pick(k) {
    var c = cells[k]; if (busy || g.paused || !c || c.own >= 0) return; busy = true; g.sfx('pop');
    var q = g.deck.next({cat: c.cat.id}), t0 = turn;
    g.say(T[t0].name + ', talk first, then choose.');
    g.ask(q, {head: T[t0].name + ' · ' + c.cat.name, explain: false}).then(function (r) {
      if (r.ok) return win(c, t0, q);
      /* steal: the next team, with the wrong choice gone */
      var t1 = (t0 + 1) % T.length, left = {q: q.q, a: q.a, x: q.x, c: q.c, pic: q.pic, raw: q.raw, opts: q.opts.filter(function (o) { return o !== r.opt; })};
      return g.feedback({ok: false, title: 'Not that one.', why: r.opt.why || 'Look again.', next: T[t1].name + ' can steal'}).then(function () { return g.ask(left, {head: 'Steal! ' + T[t1].name + ' · ' + c.cat.name, explain: false}); }).then(function (r2) {
        if (r2.ok) return win(c, t1, q); c.own = -2; taken++; return g.feedback({ok: false, title: 'Nobody wins this hex.', why: (r2.opt.why || '') + ' ' + q.x, show: 'Answer: <b>' + q.a + '</b>'});
      });
    }).then(function () { turn = (turn + 1) % T.length; busy = false; if (cells.some(function (c) { return c.own === -2; })) cells.forEach(function (c) { if (c.own === -2) c.sea = 1; }); draw(); sea(); if (taken >= cells.length) g.end({line: 'The score is each team\'s biggest piece of joined land.'}); else tell(); });
  }
  function sea() { cells.forEach(function (c, k) { if (c.own === -2) { var e = map.querySelector('[data-k="' + k + '"]'); e.innerHTML = '<polygon points="' + hex(c, 3) + '" fill="#A6CBEE" stroke="#1F2A2E" stroke-width="3" stroke-dasharray="7 7"/><path d="M' + (c.x - 26) + ' ' + c.y + 'q9-10 18 0t18 0 18 0" fill="none" stroke="#1F2A2E" stroke-width="3" stroke-linecap="round"/>'; } }); }
  function win(c, t, q) { c.own = t; taken++; draw(); sea(); g.ok(c.x, c.y, T[t].name); return g.feedback({ok: true, title: T[t].name + ' takes the hex.', why: q.x}); }
  g.on(sv, 'click', function (e) { var k = e.target.closest('.hxl.free'); if (k) pick(+k.dataset.k); });
  g.on(sv, 'keydown', function (e) { var k = e.target.closest('.hxl.free'); if (k && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pick(+k.dataset.k); } });
  g.bot = function (wrong) { if (g._ask) { var o = g._ask.q.opts, i = o.findIndex(function (x) { return !!x.ok === !wrong; }); g._ask.choose(i); return true; } if (busy) return false; pick(cells.findIndex(function (c) { return c.own === -1; })); return true; };
  draw(); tell();
}
document.head.appendChild(L.h('style', '', '.hxl.free{cursor:pointer;outline:none}.hxl .f{transition:transform .12s;transform-box:fill-box}.hxl.free:hover,.hxl.free:focus-visible{filter:brightness(1.07)}.hxl.free:hover .f,.hxl.free:focus-visible .f{stroke-width:6}.hxl-n{display:grid;place-items:center;height:100%;font:700 16.5px/1.12 "Atkinson Hyperlegible",sans-serif;text-align:center;color:#1F2A2E}.hxl-team{display:grid;grid-template-columns:auto 1fr;align-items:center;gap:0 12px;padding:12px 16px;border:3px solid #1F2A2E;border-radius:20px;background:#fff;transition:transform .2s,box-shadow .2s}.hxl-team svg{grid-row:1/4;width:74px;height:auto}.hxl-team b{font-size:21px}.hxl-team span{font:700 40px/1 Fraunces,serif}.hxl-team small{font-size:15px}.hxl-team.on{background:var(--c);box-shadow:7px 7px 0 #1F2A2E;transform:scale(1.05)}@container (max-width:640px){.hxl-n{font-size:12.5px}.hxl-team{grid-template-columns:1fr;justify-items:center;padding:6px;text-align:center}.hxl-team svg{grid-row:auto;width:46px}.hxl-team b{font-size:15px}.hxl-team span{font-size:26px}.hxl-team small{font-size:12px}}'));
L.game({
  id: 'hex-lands', name: 'Hex Lands', grades: '6 to 10', time: '15 min', tone: 'blue', packs: true, players: {min: 2, max: 4, start: 2},
  goal: 'Win hexes by answering questions. Only land that is joined together scores, so choose your next hex with care.',
  how: ['Your team chooses a hex and talks about the question.', 'Right? The hex is yours. Wrong? The next team can steal it.', 'The biggest piece of joined land wins. Star hexes count double.'],
  levels: {bronze: 'Remember it', silver: 'Use it', gold: 'Think hard'}, sky: 'linear-gradient(#E4F0FB,#CFE8F3)', start: start,
  cover: function (L) { var s = '', T = ['pink', 'yellow', 'green', 'purple', 'orange', 'pink', 'yellow'], P = [[250, 105], [145, 165], [355, 165], [250, 225], [145, 285], [355, 285], [250, 345]]; P.forEach(function (p, i) { for (var k = 0, q = ''; k < 6; k++) { var a = Math.PI / 3 * k; q += (p[0] + 66 * Math.cos(a)).toFixed(0) + ',' + (p[1] + 57 * Math.sin(a) * 1).toFixed(0) + ' '; } s += '<polygon points="' + q + '" fill="' + L.tones[T[i]].wash + '" stroke="#1F2A2E" stroke-width="5" stroke-linejoin="round"/>' + (i % 3 !== 1 ? '<g transform="translate(' + (p[0] - 40) + ' ' + (p[1] - 42) + ') scale(.67)">' + L.creature('hx' + i, {tone: T[(i + 2) % 7], mood: i % 2 ? 'glad' : 'happy'}).replace(/<svg[^>]*>|<\/svg>/g, '') + '</g>' : ''); }); return '<svg viewBox="0 0 500 460" preserveAspectRatio="xMidYMid slice"><rect width="500" height="460" fill="#A6CBEE"/><path d="M0 70q30-16 60 0t60 0M380 420q30-16 60 0t60 0M20 400q26-14 52 0t52 0" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>' + s + '</svg>'; }
});
})();
