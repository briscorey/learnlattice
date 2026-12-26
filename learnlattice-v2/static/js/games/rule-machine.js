/* Rule Machine: sequences, functions and the nth term. The player feeds a cartoon machine, reads the tape, sets the dials and
   proves the rule: first on every pair on the tape, then on a surprise number. Fuel makes good tests (0, or numbers in order) pay. */
(function () {
'use strict';
const L = window.LLG, INK = '#1F2A2E', M = L.MINUS, num = L.num, ROUNDS = 8, N = L.v('n'), TN = ['purple', 'teal', 'pink', 'orange', 'blue', 'green', 'yellow', 'indigo'];
const tx = (x, y, s, t, a) => `<text x="${x}" y="${y}" font-size="${s}" font-weight="700" text-anchor="${a || 'middle'}" fill="${INK}">${t}</text>`;
const sg = v => (v < 0 ? M : '+') + ' ' + Math.abs(v);
/* qn² + an + b, written properly */
function poly(q, a, b) { let s = q ? (q === 1 ? '' : num(q)) + N + '<sup>2</sup>' : ''; if (a) { const k = Math.abs(a) === 1 ? '' : Math.abs(a); s += s ? (a < 0 ? ` ${M} ` : ' + ') + k + N : (a < 0 ? M : '') + k + N; } return b || !s ? (s ? s + ' ' + sg(b) : num(b)) : s; }
const OPS = {'+': (x, v) => x + v, [M]: (x, v) => x - v, '×': (x, v) => x * v, '÷': (x, v) => x / v}, op = o => o[0] + ' ' + o[1];
function show(v) { for (let d = 1; d < 13; d++) { const t = v * d, k = Math.round(t); if (Math.abs(t - k) < 1e-6) { if (d === 1) return num(k); const w = Math.trunc(k / d), r = Math.abs(k % d); return (k < 0 ? M : '') + (w ? Math.abs(w) : '') + L.frac(r, d); } } return num(Math.round(v * 100) / 100); }

/* ── the machine: 720 × 440, a new coat and face each round ── */
function gear(x, y, r, c, k) { let p = ''; for (let i = 0; i < 8; i++) p += `<rect x="${-r * .2}" y="${-r * 1.28}" width="${r * .4}" height="${r * .5}" rx="3" transform="rotate(${i * 45})"/>`; return `<g transform="translate(${x} ${y})"><g class="gear ${k || ''}" fill="${c}">${p}<circle r="${r}"/><circle r="${r * .36}" fill="#fff"/><path d="M0 ${-r * .7}V${-r * .5}M0 ${r * .7}V${r * .5}"/></g></g>`; }
function machine(tone, k, screen) {
  const c = L.tones[tone], d = L.tones[TN[(TN.indexOf(tone) + 3) % 8]], e = L.tones[TN[(TN.indexOf(tone) + 6) % 8]], eyes = [2, 3, 1][k % 3], ex = eyes === 1 ? [440] : eyes === 2 ? [404, 476] : [388, 440, 492], er = [0, 34, 27, 22][eyes];
  return `<g class="ink"><g class="puffs" fill="#fff"><circle cx="566" cy="24" r="17"/><circle cx="582" cy="2" r="13"/><circle cx="560" cy="-14" r="9"/></g><path d="M546 130V52h38v78z" fill="${d.wash}"/><path d="M538 40h54v18h-54z" fill="${e.wash}"/>
  <path d="M352 122q0-104 88-104t88 104z" fill="${d.wash}"/><path d="M440 18V-4" fill="none"/><circle class="bulb" cx="440" cy="-12" r="11" fill="#FBE27D"/>
  <path d="M322 112V92q0-16 14-16t14 16v20" fill="none" stroke-width="15"/><path d="M322 112V92q0-16 14-16t14 16v20" fill="none" stroke="${d.wash}" stroke-width="7"/><path d="M176 112L148 26h180l-28 86z" fill="${e.wash}"/><path d="M138 12h200v20H138z" fill="${d.wash}"/><path d="M190 60l10 34M286 60l-10 34" stroke-width="3" opacity=".5"/>
  <path d="M556 196h62q34 0 34 34v36h14v20h-72v-20h14v-20q0-10-10-10h-42z" fill="${d.wash}"/>
  <path d="M196 398h44v26q0 12-22 12t-22-12zM478 398h44v26q0 12-22 12t-22-12z" fill="#7C878C"/><rect x="160" y="110" width="402" height="292" rx="38" fill="${c.wash}"/><path d="M172 330q190 34 378 0v34q0 26-28 26H200q-28 0-28-26z" fill="${c.ink}" opacity=".13" stroke="none"/>
  <g fill="#fff" stroke-width="3"><circle cx="184" cy="134" r="6"/><circle cx="538" cy="134" r="6"/><circle cx="184" cy="378" r="6"/><circle cx="538" cy="378" r="6"/></g>
  <rect x="194" y="150" width="334" height="118" rx="18" fill="#FFFDF4"/>
  <path d="M96 402V178q0-24 26-24t26 24v224z" fill="#EFF8FB"/><path d="M88 398h68v22H88zM88 146h68v22H88z" fill="${d.wash}"/><path d="M148 380h14" stroke-width="12"/></g><g class="fuel"></g>
  <g class="ink" stroke-width="3">${gear(250, 334, 30, e.wash)}${gear(322, 340, 24, d.wash, 'back')}<circle cx="386" cy="318" r="12" fill="#F3A69C"/><circle class="lamp" cx="420" cy="318" r="12" fill="#FBE27D"/><path d="M376 348h54M376 362h54" stroke-width="5"/><circle cx="484" cy="336" r="32" fill="#fff"/><path d="M462 344a23 23 0 0 1 32-29" fill="none" stroke="#8FCB9F" stroke-width="7"/><path d="M497 317a23 23 0 0 1 9 27" fill="none" stroke="#F08A7E" stroke-width="7"/><g class="needle"><path d="M484 336l-13-16" stroke-width="4.5"/></g><circle cx="484" cy="336" r="5" fill="${INK}"/></g>
  <g class="face"><g class="ink" fill="#fff">${ex.map(x => `<circle cx="${x}" cy="62" r="${er}"/>`).join('')}</g><g class="pup" fill="${INK}">${ex.map(x => `<circle cx="${x}" cy="62" r="${er * .5}"/><circle cx="${x + er * .18}" cy="${62 - er * .2}" r="${er * .17}" fill="#fff"/>`).join('')}</g><path class="mouth" d="M414 101q26 16 52 0" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/></g>
  <g class="ink"><path d="M580 352h136" stroke-width="30"/><path d="M580 352h136" stroke-width="22" stroke="#C6D0D9"/><path class="belt" d="M572 341h152" stroke-width="4" stroke-dasharray="12 12"/><circle cx="582" cy="352" r="8" fill="#fff"/><circle cx="714" cy="352" r="8" fill="#fff"/><path d="M606 368l-12 66M690 368l12 66" stroke-width="7"/></g>
  ${screen ? `<foreignObject x="196" y="152" width="330" height="114"><div class="rm-scr"></div></foreignObject>` : ''}`;
}
function scene(W, H, wide, fy = 470) { let s = `<rect x="-600" y="-600" width="${W + 1200}" height="${fy + 600}" fill="#FCE9C8"/>`;
  for (let i = -8; i < 26; i++) s += `<path d="M${i * 70} -600V${fy}" stroke="#F2D6A6" stroke-width="3"/>`;
  const wx = wide ? 650 : 300, wy = wide ? 34 : 50; s += `<g class="ink"><rect x="${wx}" y="${wy}" width="104" height="118" rx="50" fill="#BFE4F5"/><path d="M${wx + 3} ${wy + 84}q26-24 50-6t48-6v18q-4 26-48 26-46 0-50-32z" fill="#ADDCB9"/><path d="M${wx + 52} ${wy}v118M${wx} ${wy + 58}h104"/></g>`;
  const jar = (x, y, c) => `<path d="M${x} ${y}v-30q0-8 8-8h20q8 0 8 8v30z" fill="${c}"/><path d="M${x + 4} ${y - 46}h28v8h-28z" fill="#fff"/>`;
  if (wide) s += `<g class="ink" stroke-width="3.5">${jar(-190, 210, '#F5B8D3')}${jar(-140, 210, '#A6CBEE')}${jar(-90, 210, '#FBE27D')}<path d="M-210 210h180v14h-180z" fill="#D9A86C"/><path d="M1230 210h180v14h-180z" fill="#D9A86C"/>${jar(1250, 210, '#ADDCB9')}${jar(1300, 210, '#CDB6F1')}${jar(1350, 210, '#F6AC80')}</g>`;
  s += `<path d="M-600 ${fy}h${W + 1200}v900H-600z" fill="#8DB9D8" stroke="${INK}" stroke-width="4"/>`; for (let r = 0; r < 5; r++) for (let i = 0; i < 34; i++) if ((i + r) % 2) s += `<path d="M${-600 + i * 72} ${fy + 2 + r * 58}h72v58h-72z" fill="#A9CEE6"/>`;
  return s + (wide ? `<svg class="llg-bob" x="676" y="412" width="84" height="84">${L.creature('helper', {tone: 'green', mood: 'glad'})}</svg><g class="ink" stroke-width="3"><path d="M-600 4${'q200 40 400 0'.repeat(6)}" fill="none"/>${Array.from({length: 40}, (x, i) => `<path d="M${-590 + i * 50} ${4 + 80 * (z => z * (1 - z))(((i * 50 + 25) % 400) / 400)}h30l-15 26z" fill="${L.tones[TN[i % 8]].wash}"/>`).join('')}</g>` : '');
}

/* ── tile patterns: every picture is the last one plus one more group. g = 0 never changes ── */
const ENG = {1: [[1, 0]], 2: [[0, 0], [1, 0]], 3: [[0, 0], [1, 0], [0, 1]], 4: [[0, 0], [1, 0], [0, 1], [1, 1]], 5: [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2]]};
const rep = (n, f) => [].concat(...Array.from({length: n}, (x, i) => f(i, i + 1)));
const PAT = {
  L: {k: 'sq', a: 2, b: 1, f: n => [[0, 0, 0]].concat(rep(n, (i, g) => [[g, 0, g], [0, g, g]]))},
  T: {k: 'sq', a: 3, b: 1, f: n => [[0, 0, 0]].concat(rep(n, (i, g) => [[g, 0, g], [-g, 0, g], [0, g, g]]))},
  tri: {k: 'st', a: 2, b: 1, f: n => [[0, 0, .5, .87, 0]].concat(rep(n, (i, g) => i % 2 ? [[i / 2 + 0, .87, i / 2 + 1, .87, g], [i / 2 + 1, .87, i / 2 + .5, 0, g]].map(s => s) : [[i / 2, 0, i / 2 + 1, 0, g], [i / 2 + 1, 0, i / 2 + .5, .87, g]]))},
  box: {k: 'st', a: 3, b: 1, f: n => [[0, 0, 0, 1, 0]].concat(rep(n, (i, g) => [[i, 0, g, 0, g], [i, 1, g, 1, g], [g, 0, g, 1, g]]))},
  house: {k: 'st', a: 4, b: 1, f: n => [[0, 0, 0, 1, 0]].concat(rep(n, (i, g) => [[i, 0, g, 0, g], [g, 0, g, 1, g], [i, 1, i + .5, 1.6, g], [i + .5, 1.6, g, 1, g]]))},
  hex: {k: 'st', a: 5, b: 1, f: n => [[0, .5, 0, 1.5, 0]].concat(rep(n, (i, g) => { const w = 1.732, x = i * w; return [[x, 1.5, x + w / 2, 2, g], [x + w / 2, 2, x + w, 1.5, g], [x + w, 1.5, x + w, .5, g], [x + w, .5, x + w / 2, 0, g], [x + w / 2, 0, x, .5, g]]; }))}
};
function train(a, b, dot) { return {k: dot ? 'dot' : 'sq', a: a, b: b, f: n => ENG[b].map(p => [p[0], p[1], 0]).concat(rep(n, (i, g) => a < 4 ? Array.from({length: a}, (x, j) => [2.3 + i * 1.3, j, g]) : [0, 1, 2, 3].map(j => [2.3 + i * 2.3 + j % 2, j >> 1, g])))}; }
/* n² with extras: g 1 = the square, 2 = strips of n, 0 = the same in every picture */
function squares(a, b) { return {k: 'sq', q: 1, a: a, b: b, f: n => { const o = []; for (let x = 0; x < n + a; x++) for (let y = 0; y < n; y++) o.push([x, y, x < n ? 1 : 2]); for (let i = 0; i < b; i++) o.push(i ? [n + a, i - 1, 0] : [0, n, 0]); return o; }}; }
const norm = it => { const w = it[0] && it[0].length > 3, xs = it.map(p => w ? Math.min(p[0], p[2]) : p[0]), ys = it.map(p => w ? Math.min(p[1], p[3]) : p[1]), X = Math.min(...xs), Y = Math.min(...ys); return it.map(p => w ? [[p[0] - X, p[1] - Y], [p[2] - X, p[3] - Y]].map(q => q.map(v => v.toFixed(1).replace('-0.0', '0.0')).join()).sort().join('|') : (p[0] - X).toFixed(1) + ',' + (p[1] - Y)).sort().join(';'); };

function start(g) {
  const W = g.W, H = g.H, wide = g.wide, r = g.rng, luck = L.rng('luck' + r()), /* luck: numbers drawn while playing, so a slip never changes the next machines of a class code */ lv = g.level, bronze = lv === 'bronze';
  let n = 0, bad = [], slips = 0, cur = null, R = null, D = {}, tone, held = null, P = {}, ms;
  const sv = g.svg(scene(W, H, wide) + '<g class="mac"></g><g class="pap"></g><g class="fly"></g>'), mac = sv.querySelector('.mac'), pap = sv.querySelector('.pap'), fly = sv.querySelector('.fly');
  const rack = g.div('rm-rack', '', wide ? 20 : 4, wide ? 8 : 4, wide ? 610 : 412), tape = g.div('rm-tape', '', wide ? 776 : 8, wide ? 14 : 292, wide ? 404 : 404, wide ? 478 : 122), ctl = g.div('rm-ctl', '', wide ? 20 : 4, wide ? 502 : 424, wide ? 1160 : 412, wide ? 92 : 212);

  /* ── set the stage for a round ── */
  function stage(o) {
    R = Object.assign({rows: [], fuel: 0, max: 0}, o); R.max = R.fuel; tone = TN[(n * 3 + (lv === 'gold' ? 1 : lv === 'silver' ? 4 : 0)) % 8]; const pat = o.pat;
    ms = wide ? {x: 22, y: 72, k: .96} : pat ? {x: 66, y: 12, k: .4} : {x: 8, y: 50, k: .55}; mac.setAttribute('transform', `translate(${ms.x} ${ms.y}) scale(${ms.k})`); mac.innerHTML = machine(tone, n, true); pap.innerHTML = ''; tape.hidden = !!pat; rack.hidden = !R.fuel; tape.style.setProperty('--c', L.tones[tone].wash);
    rack.innerHTML = Array.from({length: 11}, (x, i) => `<button type="button" class="rm-ball" data-n="${i}" aria-label="Put in ${i}">${i}</button>`).join(''); fuel(); draw(); screen('?');
  }
  const at = (x, y) => [ms.x + x * ms.k, ms.y + y * ms.k];
  function fuel() { let s = ''; for (let i = 0; i < R.max; i++) s += `<rect x="103" y="${372 - i * 40}" width="38" height="32" rx="9" fill="${i < R.fuel ? '#7CCB6A' : 'none'}" stroke="${INK}" stroke-width="3" ${i < R.fuel ? '' : 'stroke-dasharray="5 6" opacity=".4"'}/>`; mac.querySelector('.fuel').innerHTML = s + (R.max ? tx(122, 139, 25, 'Fuel ' + R.fuel) : ''); rack.classList.toggle('dry', !R.fuel); }
  function screen(h) { mac.querySelector('.rm-scr').innerHTML = h; }
  function face(m) { const d = {happy: 'M414 101q26 16 52 0', wow: 'M430 104a10 9 0 1 1 20 0a10 9 0 1 1-20 0', sad: 'M418 108q22-14 44 0'}[m]; mac.querySelector('.mouth').setAttribute('d', d); }
  function draw() { // the tape: what went in, what came out, and what the player's rule says
    const t = R.rows.slice().sort((a, b) => a.x - b.x), J = R.jump || bronze && !R.nojump; let h = `<div class="rm-hd">In</div><div class="rm-hd">Out</div><div class="rm-hd">${R.third || 'Your rule'}</div>`;
    t.forEach((w, i) => { const p = t[i - 1], j = J && p && w.x === p.x + 1 && !w.hide && !p.hide ? `<i>${w.y >= p.y ? '+' : M}${Math.abs(w.y - p.y)}</i>` : ''; h += `<div class="in${w.s ? ' star' : ''}">${num(w.x)}</div><div class="out">${j}${w.hide ? '?' : show(w.y)}</div><div class="you ${w.ok == null ? '' : w.ok ? 'yes' : 'not'}">${w.v == null ? '' : show(w.v)}</div>`; });
    const blank = Math.max(0, 7 - t.length); for (let i = 0; i < blank; i++) h += '<div class="in"></div><div class="out"></div><div class="you"></div>'; tape.innerHTML = `${R.sign ? `<p class="rm-sign">${R.sign}</p>` : ''}<div class="rm-t" style="--n:${Math.max(7, t.length)}">${h}</div>`;
  }

  /* ── movement ── */
  function tween(ms, f) { return new Promise(res => { let t = 0; const off = g.loop(dt => { t = Math.min(1, t + dt * 1000 / (g.still ? 60 : ms)); f(t); if (t === 1) { off(); res(); } }); }); }
  function ball(x, y, s, t, c) { fly.innerHTML = s <= 0 ? '' : `<g transform="translate(${x} ${y}) scale(${s * (wide ? 1 : .8)})"><circle r="25" fill="${c}" stroke="${INK}" stroke-width="4"/><path d="M-15-8q4-9 12-11" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/><foreignObject x="-30" y="-22" width="60" height="44"><div class="rm-bt">${t}</div></foreignObject></g>`; const e = mac.querySelector('.pup'), dx = Math.max(-8, Math.min(8, (x - at(440, 0)[0]) / 25)), dy = Math.max(-7, Math.min(9, (y - at(0, 60)[1]) / 18)); e.setAttribute('transform', `translate(${dx} ${dy})`); }
  const arc = (a, b, h, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - h * 4 * t * (1 - t)];
  async function run(x, y, from, quick) { // one number through the machine
    const A = from || at(60, 20), top = at(238, -10), thr = at(238, 70), out = at(630, 276), belt = at(630, 318), end = at(712, 318), q = quick ? .6 : 1, blue = '#A6CBEE', or = '#F9C49F';
    face('wow'); g.sfx('whoosh'); await tween(380 * q, t => ball(...arc(A, top, 26, t), 1, show(x), blue)); await tween(180 * q, t => ball(...arc(top, thr, 0, t), 1 - t * .7, show(x), blue)); fly.innerHTML = '';
    mac.classList.add('run'); g.sfx('bump'); await g.wait(g.still ? 80 : 620 * q); mac.classList.remove('run'); g.sfx('pop'); await tween(150 * q, t => ball(...out, .4 + t * .6, show(y), or)); await tween(170 * q, t => ball(...arc(out, belt, 0, t * t), 1, show(y), or)); await tween(280 * q, t => ball(...arc(belt, end, 0, t), 1, show(y), or));
    const to = wide ? [930, 300] : [210, 350]; if (!R.pat) await tween(260 * q, t => ball(...arc(end, to, 40, t), 1 - t * .3, show(y), or)); else await g.wait(300); fly.innerHTML = ''; face('happy');
  }

  /* ── waiting for the player ── */
  const step = h => new Promise(res => { cur = h; h.done = v => { cur = null; res(v); }; });
  const quiet = async f => { const c = cur; cur = null; await f(); cur = c; };
  const tell = o => quiet(async () => { if (!o.ok) { if (!o.free) slips++; g.no(); face('sad'); } await g.feedback(o); face('happy'); });
  const act = (a, v) => { if (cur && !g.paused && cur.act) cur.act(a, v); };
  const key = (a, t, main) => `<button type="button" class="llg-key${main ? ' llg-key--main' : ''}" data-a="${a}">${t}</button>`;
  const next = () => n >= ROUNDS - 1 ? 'Finish' : 'Next machine';
  function log(o) { const ok = !slips; if (!ok) bad.push(n); g.log(Object.assign({ok}, o)); }

  /* ── dials: hold a button to turn faster ── */
  function dial(k, t) { return `<span class="rm-dial">${[-1, 1].map(s => `<button type="button" class="llg-key" data-d="${k}" data-s="${s}" aria-label="${s < 0 ? 'Down' : 'Up'}">${s < 0 ? M : '+'}</button>`).join(`<output data-k="${k}"></output>`)}</span>`; }
  const LIM = {q: [0, 5], a: [-9, 12], b: [-30, 40]};
  const word = {q: v => (v === 1 ? '' : v) + N + '<sup>2</sup>', a: v => bronze ? '× ' + num(v) : (v === 1 ? '' : v === -1 ? M : num(v)) + N, b: v => sg(v), x: v => num(v)};
  const mine = x => (D.q || 0) * x * x + D.a * x + D.b, txt = (d = D) => bronze ? (d.a === 1 && d.b ? '' : '× ' + num(d.a) + (d.b ? ' ' : '')) + (d.b ? sg(d.b) : '') : poly(d.q || 0, d.a, d.b);
  function outs() { ctl.querySelectorAll('output').forEach(e => { e.innerHTML = word[e.dataset.k](D[e.dataset.k]); }); if (R.dials) screen(bronze ? `<div>in <b>${txt()}</b> = out</div>` : `<b>${txt()}</b>`); }
  function turn(k, s) { if (!cur || g.paused || !(k in D)) return; const l = LIM[k] || R.lim; D[k] = Math.max(l[0], Math.min(l[1], D[k] + s)); g.sfx('tick'); R.rows.forEach(w => { w.v = null; w.ok = null; }); outs(); }
  g.on(ctl, 'pointerdown', e => { const b = e.target.closest('[data-d]'); if (b) { held = {k: b.dataset.d, s: +b.dataset.s, t: .42}; turn(held.k, held.s); } });
  ['pointerup', 'pointercancel'].forEach(v => g.on(window, v, () => { held = null; }));
  g.loop(dt => { if (held && (held.t -= dt) < 0) { held.t = .085; turn(held.k, held.s); } });
  g.on(ctl, 'click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.d) { if (!e.detail) turn(b.dataset.d, +b.dataset.s); } else { g.sfx('pop'); act(b.dataset.a, b); } });
  g.on(rack, 'click', e => { const b = e.target.closest('[data-n]'); if (b && cur && cur.feed && !g.paused) cur.feed(+b.dataset.n, b); });
  g.on(sv, 'click', e => { const o = e.target.closest('[data-o]'), s = e.target.closest('[data-slot]'); if (cur && !g.paused) { if (o && cur.tap) cur.tap(+o.dataset.o); if (s) act('slot', +s.dataset.slot); } });
  g.key = k => { if (!cur) return; if (k === 'Enter') { const b = ctl.querySelector('.llg-key--main'); if (b) act(b.dataset.a, b); } else if (/^\d$/.test(k) && cur.feed) cur.feed(+k); else if (/Arrow/.test(k)) { const ks = Object.keys(D), v = /Left|Right/.test(k); if (R.lim || v) turn(R.lim ? 'x' : 'a', /Right|Up/.test(k) ? 1 : -1); else turn('b', k === 'ArrowUp' ? 1 : -1); } };
  g.bot = w => { if (!cur || !cur.auto) return false; cur.auto(w); return true; };

  async function feed(x, b) {
    if (R.rows.some(w => w.x === x && !w.hide)) { g.say(`You know ${x} already. Try another number.`); return; } if (R.fuel < 1) { g.say('No fuel left. Read the tape and set the rule.'); g.sfx('no'); return; }
    await quiet(async () => { let p; if (b) { const q = b.getBoundingClientRect(); p = g.pt({clientX: q.left + q.width / 2, clientY: q.top + q.height / 2}); b.classList.add('used'); } R.fuel--; fuel(); await run(x, R.f(x), p && [p.x, p.y]); R.rows.push({x, y: R.f(x)}); draw(); });
  }
  /* the proof: every pair on the tape, then a number nobody has seen. my(x) = what the player's rule gives */
  async function prove(my, name, why, sur) {
    for (const w of R.rows.slice().sort((a, b) => a.x - b.x)) { w.v = my(w.x); w.ok = Math.abs(w.v - w.y) < 1e-9; draw(); g.sfx(w.ok ? 'tick' : 'no'); await g.wait(330); if (!w.ok) { R.jump = !R.nojump; draw(); const good = R.rows.filter(z => z.ok).length; await tell({ok: false, title: good ? `It fits ${good === 1 ? 'one pair' : good + ' pairs'}, but not input ${num(w.x)}.` : `It does not fit input ${num(w.x)}.`, why: `The machine gave ${show(w.y)}. ${name()} gives ${show(w.v)}. ${why(w)}`, next: 'Set it again'}); return false; } }
    const s = sur != null ? sur : luck.pick([11, 12, 15, 20].filter(v => !R.rows.some(w => w.x === v))); g.say(`Surprise test: ${s}. Your rule says ${show(my(s))}.`); await g.wait(800); await run(s, R.f(s)); const w = {x: s, y: R.f(s), v: my(s), s: 1}; w.ok = Math.abs(w.v - w.y) < 1e-9; R.rows.push(w); draw(); await g.wait(350); if (w.ok) return true;
    R.fuel++; R.max = Math.max(R.max, R.fuel); fuel(); await tell({ok: false, title: `It fits your tests, but fails on ${s}.`, why: `The machine gave ${show(w.y)}, not ${show(w.v)}. Many rules fit ${R.rows.length === 2 ? 'one pair' : 'a few pairs'}. You get one more fuel: feed ${R.rows.some(z => z.x === 0) ? 'a number next to one you know' : '0, or two numbers in order'}.`, next: 'Test more'}); return false;
  }
  function hint() { // the most useful thing on the tape for the dial that is wrong
    const t = R.rows.slice().sort((a, b) => a.x - b.x), z = t.find(w => w.x === 0), pr = t.filter((w, i) => t[i + 1] && t[i + 1].x === w.x + 1).map(w => [w, t.find(v => v.x === w.x + 1)]);
    if (R.q) { const three = t.find(w => t.some(v => v.x === w.x + 1) && t.some(v => v.x === w.x + 2)); if (z && D.b !== R.b) return `Input 0 gave ${num(z.y)}, so the last number is ${sg(z.y)}.`; if (D.q !== R.q && three) { const s = [0, 1].map(i => t.find(v => v.x === three.x + i + 1).y - t.find(v => v.x === three.x + i).y); return `The steps are ${num(s[0])}, then ${num(s[1])}: they grow by ${s[1] - s[0]}. Half of that goes in front of ${N}<sup>2</sup>.`; } return D.q === R.q ? `Take ${poly(R.q, 0, 0)} away from each output. What is left?` : 'Feed 0, 1 and 2, then look at how the steps grow.'; }
    if (z && D.b !== R.b) return `Input 0 gave ${num(z.y)}, so the + part is ${num(z.y)}.`; if (pr.length && D.a !== R.a) { const d = pr[0][1].y - pr[0][0].y; return `From ${pr[0][0].x} to ${pr[0][1].x} the output goes ${d < 0 ? 'down' : 'up'} by ${Math.abs(d)}. That is the × number.`; } if (pr.length) return `× ${num(R.a)} is right. Input ${num(pr[0][0].x)} makes ${num(R.a * pr[0][0].x)} so far. The machine gave ${num(pr[0][0].y)}. What is missing?`; return 'Feed 0, or two numbers in order.';
  }
  const pairs = () => R.rows.filter(w => !w.s).sort((a, b) => a.x - b.x).map(w => `${num(w.x)} → ${num(w.y)}`).join(', ');

  /* ── find the rule ── */
  async function rule(o) {
    stage(Object.assign({dials: true, f: x => (o.q || 0) * x * x + o.a * x + o.b}, o)); D = o.q ? {q: 0, a: 1, b: 0} : {a: 1, b: 0}; if (o.given) { o.given.forEach(x => R.rows.push({x, y: R.f(x)})); draw(); }
    ctl.innerHTML = Object.keys(D).map(k => dial(k)).join('') + key('test', 'Prove it', 1); outs(); g.say(o.say);
    await step({
      feed: async (x, b) => { await feed(x, b); if (cur && R.rows.length === 1 && o.say2) g.say(o.say2); },
      act: async a => { if (a !== 'test') return; if (!R.rows.length) { g.say('Feed the machine a number first.'); return; } const h = cur; cur = null; const ok = await prove(mine, () => `Your rule <b>${txt()}</b>`, hint, o.q ? luck.pick([12, 20, 11]) : null); cur = h; if (ok) h.done(); else g.say(R.fuel ? 'Feed one more number, or turn the dials.' : 'Read the tape. Turn the dials.'); },
      auto: w => { const want = o.q ? [0, 1, 2] : [0, 1], f = want.find(x => !R.rows.some(z => z.x === x)); if (w && R.rows.length && (D.a !== o.a || D.b !== o.b)) return act('test'); if (f != null && R.fuel && !o.given) return cur.feed(f); const k = Object.keys(D).find(k => D[k] !== (o[k] || 0)); if (k) turn(k, D[k] < (o[k] || 0) ? 1 : -1); else act('test'); }
    });
    const T = txt(o), zero = R.rows.some(w => w.x === 0), inp = pairs(); log({q: `${o.given ? 'A sequence starts ' + o.given.map(x => num(R.f(x))).join(', ') + '. What is its nth term?' : 'A machine gives ' + inp + '. What is its rule?'}`, a: T, why: o.q ? `Input 0 gives the last number. The steps grow by ${2 * o.q}, so there is ${poly(o.q, 0, 0)}.` : o.a === 1 ? `Every output is ${o.b} more than its input.` : `Each step ${o.a < 0 ? 'down' : 'up'} is ${Math.abs(o.a)}, so × ${num(o.a)}. ${o.b ? 'Then ' + sg(o.b) + '.' : ''}`, skill: 'rule'});
    g.ok(...(wide ? [704, 236] : [330, 60]), 'Proved!'); await g.feedback({ok: true, title: `The rule is ${T}.`, why: o.given ? `The steps are ${num(o.a)}, so ${poly(0, o.a, 0)}. Check term 1: ${num(o.a)} ${sg(o.b)} = ${num(R.f(1))}.` : zero && !o.q && !o.b ? 'Good test: 0 gave 0, so nothing is added.' : zero && !o.q ? `Good test: 0 makes the × part vanish, so you see the ${o.b < 0 ? num(o.b) : '+ ' + o.b} alone.` : zero ? `Good test: 0 shows the last number, ${num(o.b)}, straight away.` : 'It also works on a number you had not seen. Next time try 0 first: the × part vanishes.', next: next()});
  }

  /* ── a far term from the first five ── */
  async function far(o) {
    stage({f: x => o.a * x + o.b, nojump: false, third: 'You say'}); for (let x = 1; x <= 5; x++) R.rows.push({x, y: R.f(x)}); let X = 10, tries = 0; const put = () => { R.rows = R.rows.filter(w => !w.hide); R.rows.push({x: X, y: R.f(X), hide: 1}); draw(); g.say(`What will ${X} give? Set the number.`); }; put(); screen('<div>in <b>?</b> out</div>'); D = {x: R.f(5)}; R.lim = [-60, 200];
    ctl.innerHTML = entry() + key('go', 'Run it', 1); outs();
    await step({act: async a => {
      if (a !== 'go') return; const h = cur; cur = null; const v = D.x, y = R.f(X); await run(X, y); const w = R.rows.find(z => z.hide); w.hide = 0; w.v = v; w.ok = v === y; draw(); await g.wait(300);
      if (w.ok) return h.done(); cur = h; await tell({ok: false, title: `${X} gives ${num(y)}, not ${num(v)}.`, why: X === 10 && v === 2 * R.f(5) ? `Twice the input is not twice the output: the ${sg(o.b)} is added only once. Count the steps from 5 to ${X}.` : `From 5 to ${X} there are ${X - 5} steps of ${num(o.a)}. ${num(R.f(5))} ${o.a < 0 ? M : '+'} ${X - 5} × ${Math.abs(o.a)} = ${num(y)}.`, next: 'Try another'}); X = [8, 11, 9, 12, 7, 13, 14, 6][tries++ % 8]; if (tries > 8) R.rows = R.rows.filter(w => w.x < 6); put();
    }, auto: w => { const y = R.f(X); if (w && D.x !== y) act('go'); else if (D.x !== y) turn('x', Math.abs(y - D.x) > 9 ? 10 * Math.sign(y - D.x) : Math.sign(y - D.x)); else act('go'); }});
    log({q: `A sequence starts ${[1, 2, 3, 4, 5].map(x => num(R.f(x))).join(', ')}. What is term ${X}?`, a: num(R.f(X)), why: `${X - 5} more steps of ${num(o.a)} after ${num(R.f(5))}.`, skill: 'terms'}); g.ok(...(wide ? [704, 236] : [330, 60]), 'Yes!');
    await g.feedback({ok: true, title: `${X} gives ${num(R.f(X))}.`, why: `The rule is × ${num(o.a)} ${sg(o.b)}: ${X} × ${num(o.a)} ${sg(o.b)} = ${num(R.f(X))}. A rule is quicker than counting on.`, next: next()});
  }
  const entry = () => `<span class="rm-dial">${[-10, -1, 0, 1, 10].map(s => s ? `<button type="button" class="llg-key" data-d="x" data-s="${s}">${s < 0 ? M : '+'}${Math.abs(s)}</button>` : '<output data-k="x"></output>').join('')}</span>`;

  /* ── make this number come out, or show that it never can ── */
  async function target(o) {
    const f = x => (o.q || 0) * x * x + o.a * x + o.b, T = o.T, can = o.x != null, rt = poly(o.q || 0, o.a, o.b); stage({f, fuel: 3, sign: `Make <b>${num(T)}</b>`, third: 'Off by'}); rack.hidden = true; screen(`<b>${rt}</b>`); D = {x: 5}; R.lim = [0, 60]; let k = 0;
    g.say(`Which input makes ${num(T)}? Or can it never come out?`); ctl.innerHTML = entry() + key('go', 'Feed it', 1) + key('no', 'Never'); outs();
    const lo = can ? 0 : Math.max(...Array.from({length: 60}, (x, i) => i + 1).filter(x => o.a < 0 ? f(x) > T : f(x) < T)), un = o.q ? `Take ${sg(o.b).replace('+ ', '')} away and look for a square number.` : `Work backwards: ${num(T)} ${sg(-o.b)} = ${num(T - o.b)}. Can ${num(T - o.b)} be shared into ${num(o.a)}?`;
    await step({act: async a => {
      const h = cur, x = D.x, y = f(x);
      if (a === 'go') {
        if (R.rows.some(w => w.x === x)) { g.say(`You know ${x} already.`); return; } cur = null; if (R.fuel) R.fuel--; fuel(); await run(x, y); R.rows.push({x, y, v: y - T, ok: y === T}); draw(); cur = h; if (y === T) return h.done(); k++;
        if (!R.fuel) { R.fuel = 1; fuel(); } await tell({ok: false, free: !can && k < 3, title: `${x} gives ${num(y)}: ${Math.abs(y - T)} too ${y > T ? 'many' : 'few'}.`, why: can ? un : 'Could a whole number land on it exactly? ' + (k > 1 ? un : ''), next: 'Think again'}); return;
      }
      if (a !== 'no') return; if (!R.rows.length) { g.say(`Test it first. Feed a number that comes near ${num(T)}.`); return; } if (can) { await tell({ok: false, title: `${num(T)} can come out.`, why: un, next: 'Find it'}); return; }
      cur = null; g.say(`Test your claim: the neighbours are ${lo} and ${lo + 1}.`); for (const x of [lo, lo + 1]) if (!R.rows.some(w => w.x === x)) { await run(x, f(x), null, 1); R.rows.push({x, y: f(x), v: f(x) - T, ok: false}); draw(); } await g.wait(300); h.done();
    }, auto: w => { if (w) return act(can && R.rows.length ? 'no' : 'go'); if (!can) return act(R.rows.length ? 'no' : 'go'); if (D.x !== o.x) turn('x', Math.abs(o.x - D.x) > 9 ? 10 * Math.sign(o.x - D.x) : Math.sign(o.x - D.x)); else act('go'); }});
    const ans = o.q ? `${num(T)} ${sg(-o.b)} = ${num(T - o.b)}${can ? `, and ${T - o.b} = ${o.x}<sup>2</sup>` : ', which is not a square number'}.` : `${num(T)} ${sg(-o.b)} = ${num(T - o.b)}, and ${num(T - o.b)} ÷ ${num(o.a)} = ${show((T - o.b) / o.a)}${can ? '' : ', not a whole number'}.`;
    log({q: `Is ${num(T)} in the sequence with nth term ${rt}?`, a: can ? `Yes, it is term ${o.x}` : 'No', why: ans, skill: 'term number'}); g.ok(...(wide ? [704, 236] : [330, 60]), can ? 'Got it!' : 'Never!');
    await g.feedback({ok: true, title: can ? `Term ${o.x} is ${num(T)}.` : `${num(T)} is not in the sequence.`, why: ans + (can ? '' : ` Input ${lo} gives ${num(f(lo))} and ${lo + 1} gives ${num(f(lo + 1))}, so ${num(T)} is skipped.`), next: next()});
  }

  /* ── the rule you can see: growing patterns ── */
  async function pattern(p) {
    stage({pat: p, dials: false, f: x => p.f(x).length, nojump: true}); const box = wide ? {x: 776, y: 14, w: 404, h: 478} : {x: 8, y: 196, w: 404, h: 238}, st = p.k === 'st', pic = [1, 2, 3].map(p.f), dim = it => { const xs = [].concat(...it.map(q => st ? [q[0], q[2]] : [q[0], q[0] + 1])), ys = [].concat(...it.map(q => st ? [q[1], q[3]] : [q[1], q[1] + 1])); return {x: Math.min(...xs), y: Math.max(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys)}; }, ds = pic.map(dim), thing = st ? 'sticks' : p.k === 'dot' ? 'dots' : 'tiles';
    let u, spots; if (wide) { const free = box.h - 3 * 34 - 46, hs = ds.reduce((s, d) => s + d.h, 0); u = Math.min(st ? 92 : 58, free / hs, (box.w - 60) / ds[2].w); let y = box.y + 8; const gap = (free - hs * u) / 3; spots = ds.map(d => { const o = {x: box.x + (box.w - d.w * u) / 2, y: y + 32 + gap / 2, l: y + 24}; y += 34 + d.h * u + gap; return o; }); }
    else { u = Math.min(st ? 62 : 36, (box.h - 62) / (Math.max(ds[0].h, ds[1].h) + ds[2].h), (box.w - 60) / ds[2].w, (box.w - 60) / (ds[0].w + ds[1].w)); const h1 = Math.max(ds[0].h, ds[1].h) * u, y2 = box.y + 30 + h1 + 8; spots = [{x: box.x + 101 - ds[0].w * u / 2, y: box.y + 24 + h1 - ds[0].h * u, l: box.y + 18, c: 101}, {x: box.x + 303 - ds[1].w * u / 2, y: box.y + 24 + h1 - ds[1].h * u, l: box.y + 18, c: 303}, {x: box.x + (box.w - ds[2].w * u) / 2, y: y2 + 24 + (box.y + box.h - y2 - 30 - ds[2].h * u) / 2, l: y2 + 16}]; }
    let sel = [], painted = false, cnt = false, shown = 0; const GC = ['#FBE27D', '#F5B8D3', '#A6CBEE', '#ADDCB9'];
    function paint() {
      let s = `<rect x="${box.x}" y="${box.y}" width="${box.w}" height="${box.h}" rx="18" fill="#FFFDF4" stroke="${INK}" stroke-width="4"/>`;
      pic.forEach((it, i) => { if (i >= shown) return; const d = ds[i], o = spots[i]; s += tx(box.x + (o.c || box.w / 2), o.l, wide ? 20 : 16, `Picture ${i + 1}${cnt ? ': ' + it.length : ''}`); s += `<g class="${i === 2 && !painted ? 'tap' : ''}">`; const X = v => o.x + (v - d.x) * u, Y = v => o.y + (d.y - v) * u;
        it.forEach((q, j) => { const on = i === 2 && sel.indexOf(j) >= 0, c = painted ? GC[p.q ? q[2] : q[q.length - 1]] : on ? '#F9A66C' : '#fff', da = i === 2 && !painted ? `data-o="${j}" role="button" aria-label="${thing.slice(0, -1)} ${j + 1}"` : ''; s += st ? `<g ${da}><path d="M${X(q[0])} ${Y(q[1])}L${X(q[2])} ${Y(q[3])}" stroke="transparent" stroke-width="26"/><path d="M${X(q[0])} ${Y(q[1])}L${X(q[2])} ${Y(q[3])}" stroke="${INK}" stroke-width="${wide ? 15 : 12}" stroke-linecap="round"/><path d="M${X(q[0])} ${Y(q[1])}L${X(q[2])} ${Y(q[3])}" stroke="${c === '#fff' ? '#F2DDB4' : c}" stroke-width="${wide ? 8.5 : 6.5}" stroke-linecap="round"/></g>` : p.k === 'dot' ? `<circle ${da} cx="${X(q[0] + .5)}" cy="${Y(q[1] + .5)}" r="${u * .43}" fill="${c}" stroke="${INK}" stroke-width="3.5"/>` : `<rect ${da} x="${X(q[0]) + 1}" y="${Y(q[1] + 1) + 1}" width="${u - 2}" height="${u - 2}" rx="${u * .16}" fill="${c}" stroke="${INK}" stroke-width="3.5"/>`; }); s += '</g>'; }); pap.innerHTML = s;
    }
    screen(`<b>?</b>`); ctl.innerHTML = ''; g.say('The machine prints a growing pattern.'); paint(); for (shown = 1; shown <= 3; shown++) { mac.classList.add('run'); await g.wait(380); mac.classList.remove('run'); g.sfx('pop'); paint(); await g.wait(260); } shown = 3;
    const ask = () => p.q ? `Tap the biggest full square inside picture 3.` : `Tap the ${thing} that are new in picture 3.`; g.say(ask());
    const bar = () => { ctl.innerHTML = `<span class="rm-note"><b>${sel.length}</b> marked</span>` + key('ok', p.q ? 'That is the square' : 'These are new', 1); }; bar();
    const good = () => { const s = sel.map(j => pic[2][j]); if (p.q) return s.length === 9 && norm(s) === norm(squares(0, 0).f(3)); return s.length === p.a && norm(pic[2].filter((q, j) => sel.indexOf(j) < 0)) === norm(pic[1]); };
    await step({tap: j => { const i = sel.indexOf(j); if (i >= 0) sel.splice(i, 1); else sel.push(j); g.sfx('tick'); paint(); bar(); }, act: async a => {
      if (a !== 'ok' || !sel.length) return; if (good()) return cur.done(); const left = pic[2].length - sel.length; await tell({ok: false, title: p.q ? 'That is not the biggest full square.' : 'Look at picture 2 again.', why: p.q ? 'In picture 3 the square is 3 by 3, so mark 9 tiles. The rest are extras.' : left === pic[1].length ? `You marked the right number. But what is left must have the same shape as picture 2.` : `Without your ${sel.length}, ${left} ${thing} are left. Picture 2 has ${pic[1].length}.`, next: 'Mark again'});
    }, auto: w => { const want = pic[2].map((q, j) => (p.q ? q[2] === 1 : q[q.length - 1] === 3) ? j : -1).filter(j => j >= 0); if (w && sel.length < want.length) { if (!sel.length) cur.tap(want[0]); act('ok'); return; } const j = want.find(j => sel.indexOf(j) < 0); if (j != null) cur.tap(j); else act('ok'); }});
    painted = true; paint(); g.sfx('ok'); R.dials = true; D = p.q ? {q: 0, a: 0, b: 0} : {a: 1, b: 0}; [1, 2, 3].forEach(x => R.rows.push({x, y: R.f(x)}));
    g.say(p.b ? 'Yellow never changes. The rest grows. Set the rule.' : 'A square and strips. How do they grow? Set the rule.'); ctl.innerHTML = Object.keys(D).map(k => dial(k)).join('') + key('test', 'Prove it', 1); outs(); const same = p.b, full = p.q ? {q: 1, a: p.a, b: p.b} : {a: p.a, b: p.b};
    await step({act: async a => {
      if (a !== 'test') return; const h = cur; cur = null; cnt = true; paint(); const ok = await prove(mine, () => `Your rule <b>${txt()}</b>`, () => D.b !== same ? same ? `${same} yellow ${same > 1 ? 'stay' : 'stays'} in every picture. That is the + number.` : 'There is no yellow part here, so add 0.' : p.q ? `Picture 3 has a 3 × 3 square${p.a ? ` and ${p.a} strip${p.a > 1 ? 's' : ''} of 3` : ''}. In picture ${N}?` : `Each new group has ${p.a} ${thing}. That is the × number.`, luck.pick([10, 20])); cur = h; if (ok) h.done(); else g.say('Look at the colours. Turn the dials.');
    }, auto: w => { const k = Object.keys(D).find(k => D[k] !== full[k]); if (w && k) return act('test'); if (k) turn(k, D[k] < full[k] ? 1 : -1); else act('test'); }});
    const last = R.rows[R.rows.length - 1]; log({q: `A growing pattern has ${pic.map(i => i.length).join(', ')} ${thing}. What is the rule for picture ${N}?`, a: poly(p.q || 0, p.a, p.b), why: p.q ? `A square of ${N}<sup>2</sup>${p.a ? `, ${p.a === 1 ? 'a strip' : p.a + ' strips'} of ${N}` : ''}${p.b ? `, and ${p.b} that never ${p.b > 1 ? 'change' : 'changes'}` : ''}.` : `${p.b} never ${p.b > 1 ? 'change' : 'changes'}, and each step adds ${p.a}.`, skill: 'pattern'}); g.ok(...(wide ? [704, 236] : [330, 60]), 'Proved!');
    await g.feedback({ok: true, title: `Picture ${N} has ${poly(p.q || 0, p.a, p.b)} ${thing}.`, why: (p.q ? `The square is ${N} × ${N}. ` : `${p.b} ${p.b > 1 ? 'stay' : 'stays'}, and ${N} groups of ${p.a} grow. `) + `Picture ${last.x} has ${last.y}, and nobody had to draw it.`, next: next()});
  }

  /* ── two machines in a row, and the machine that goes back ── */
  async function parts(o) { // o.sol: two parts; o.fix: the first machine when we must undo it
    const f = x => o.fix ? x : o.sol.reduce((v, p) => OPS[p[0]](v, p[1]), x), go = (x, ps) => ps.reduce((v, p) => OPS[p[0]](v, p[1]), x), fwd = x => go(x, o.fix || []); stage({f, fuel: o.fix ? 0 : 3, third: o.fix ? 'Back' : 'Your rule', nojump: true}); D = {}; let slot = [null, null]; const shelf = r.shuffle(o.shelf);
    if (o.fix) { [2, 4].forEach(x => R.rows.push({x, y: fwd(x)})); draw(); }
    function bar() { const S = i => `<span class="rm-slot${slot[i] ? ' on' : ''}" data-slot="${i}">${slot[i] ? op(slot[i]) : '?'}</span>`; screen(o.fix ? `<small>in <b>${o.fix.map(op).join('</b> then <b>')}</b> = out</small><div>back ${S(0)}→${S(1)}</div>` : `<div>in ${S(0)}→${S(1)} out</div>`); ctl.innerHTML = `<span class="rm-shelf">${shelf.map((p, i) => `<button type="button" class="llg-key rm-part" data-a="p${i}" ${slot.indexOf(p) >= 0 ? 'disabled' : ''}>${op(p)}</button>`).join('')}</span>` + key('test', o.fix ? 'Send them back' : 'Prove it', 1); }
    bar(); g.say(o.fix ? 'Build the machine that sends every number back.' : 'Two parts in a row. Feed it, then choose the parts.');
    await step({feed: feed, act: async (a, v) => {
      if (a === 'slot') { slot[v] = null; bar(); return; } if (a[0] === 'p') { const i = slot.indexOf(null); if (i >= 0) { slot[i] = shelf[+a.slice(1)]; bar(); } else g.say('Tap a part on the machine to take it out.'); return; } if (a !== 'test') return;
      if (slot.indexOf(null) >= 0) { g.say('Choose two parts first.'); return; } if (!R.rows.length) { g.say('Feed the machine a number first.'); return; }
      const h = cur; cur = null; let ok = true;
      if (o.fix) { for (const w of R.rows) { w.v = null; w.ok = null; } draw(); for (const w of R.rows) { const b = go(w.y, slot); await run(w.y, b, null, 1); w.v = b; w.ok = Math.abs(b - w.x) < 1e-9; draw(); await g.wait(250); if (!w.ok) { ok = false; const rev = slot[0] === o.sol[1] && slot[1] === o.sol[0]; await tell({ok: false, title: `${show(w.y)} came back as ${show(b)}, not ${w.x}.`, why: rev ? `The right parts, the wrong order. ${op(o.fix[1])} was done last, so undo it first.` : `Undo each part with its opposite: + and ${M}, × and ÷. Start with the last thing done.`, next: 'Rebuild it'}); break; } } }
      else ok = await prove(x => go(x, slot), () => 'Your machine', w => { const rev = go(w.x, [slot[1], slot[0]]) === w.y; return rev ? `Right parts, wrong order: ${op(slot[0])} first is not the same as ${op(slot[1])} first.` : R.rows.some(z => z.x === 0) ? 'Try your parts on input 0 by hand. What must they give?' : 'Feed 0: a × part leaves 0 as 0.'; });
      cur = h; if (ok) h.done(); else g.say('Tap a part on the machine to take it out.');
    }, auto: w => { if (!o.fix && R.rows.length < 2) return cur.feed(R.rows.length); const s = w ? [o.sol[1], o.sol[0]] : o.sol, i = slot.indexOf(null), x = slot.findIndex((p, i) => p && p !== s[i]); if (x >= 0 && !w) act('slot', x); else if (i < 0) act('test'); else act('p' + shelf.indexOf(s[i])); }});
    const s = slot, a = s.map(op).join(' then '); log({q: o.fix ? `A machine does ${o.fix.map(op).join(' then ')}. Which machine goes back?` : `Two parts in a row give ${pairs()}. Which parts, in order?`, a: o.sol.map(op).join(' then '), why: o.fix ? 'Undo the last part first, with the opposite.' : 'Input 0 and the steps show the parts.', skill: o.fix ? 'inverse' : 'two machines'}); g.ok(...(wide ? [704, 236] : [330, 60]), 'It works!');
    const add = s[0][0] === '+' ? 1 : 0, A = add ? s[1][1] : s[0][1], B = add ? s[0][1] * A : s[1][1] * (s[1][0] === M ? -1 : 1); await g.feedback({ok: true, title: a + '.', why: o.fix ? `The last part, ${op(o.fix[1])}, is undone first. As a formula: ${s[0][0] === '÷' ? `${N} ${op(s[0])} ${op(s[1])}` : `(${N} ${op(s[0])}) ${op(s[1])}`}.` : add ? `(${N} + ${s[0][1]}) × ${A} is the same as ${poly(0, A, B)}. The × reaches the + ${s[0][1]} too.` : `The rule is ${poly(0, A, B)}.`, next: next()});
  }

  /* ── which rounds, with fresh numbers ── */
  const I = r.int, sign = p => r.chance(p) ? -1 : 1;
  const used = {}, lin = (lo, hi, b) => { let a; do a = I(lo, hi); while (used[a + ',' + b]); used[a + ',' + b] = 1; return {a, b}; }, Q = () => r.pick([squares(0, I(1, 3)), squares(1, I(0, 2)), squares(2, I(0, 1))]);
  function aim(yes, a, b, q) { const x = q ? I(6, 11) : I(12, 28), v = (q || 0) * x * x + a * x + b; return yes ? {q, a, b, x, T: v} : {q, a, b, T: q ? v + I(2, 2 * x - 2) : v + sign(.5) * I(1, Math.abs(a) - 1)}; }
  function chain() { const a = I(2, 4), b = I(2, 6), first = r.chance(.6), B = first ? a * b : b, o = [['+', b], ['×', a], ['+', first ? a * b : b + a], ['×', a + 1], [M, b]]; return {sol: first ? [o[0], o[1]] : [o[1], o[0]], shelf: o, B}; }
  function undo(first) { const a = I(2, 5); let b; do b = I(2, 9); while (b === a); const m = r.chance(.3), plus = [m ? M : '+', b], back = [m ? '+' : M, b], x = ['×', a], d = ['÷', a]; return {fix: first ? [plus, x] : [x, plus], sol: first ? [d, back] : [back, d], shelf: [back, d, plus, x, ['÷', b]]}; }
  const yes = r.chance(.5), F0 = 4, SET = {
    bronze: () => [() => rule({a: 1, b: I(3, 9), fuel: 3, say: 'Tap a number to feed the machine.', say2: 'What did it do? Feed another number to be sure.'}), () => pattern(r.pick([PAT.L, train(2, I(1, 3))])), () => rule({a: I(2, 6), b: 0, fuel: 3, say: 'A new machine. Find its rule. Which test tells you most?'}), () => far(lin(3, 5, I(1, 6))), () => rule(Object.assign(lin(2, 5, I(1, 8)), {fuel: F0, say: 'This one has two parts. What does 0 give?'})), () => pattern(r.pick([PAT.T, PAT.box, train(3, I(2, 4), true)])), () => far({a: -I(2, 4), b: I(40, 60)}), () => rule(Object.assign(lin(3, 9, I(2, 12)), {fuel: F0, nojump: true, say: 'Two parts. You choose the tests.'}))],
    silver: () => [() => rule(Object.assign(lin(2, 5, I(1, 9)), {fuel: F0, say: `Find the rule for ${N}. Good tests save fuel.`})), () => pattern(r.pick([PAT.box, PAT.house, PAT.tri])), () => target(aim(yes, I(3, 6), sign(.4) * I(1, 5))), () => rule({a: -I(2, 5), b: I(10, 24), fuel: F0, say: 'Watch closely. This machine does something new.'}), () => rule({a: I(3, 8), b: -I(1, 9), given: [1, 2, 3, 4], say: 'No fuel. Four terms are all you have. Set the rule.'}), () => target(aim(!yes, I(3, 7), sign(.4) * I(1, 6))), () => pattern(r.pick([PAT.hex, train(4, I(2, 5)), train(3, 5, true)])), () => rule({a: r.pick([-1, 1]) * I(3, 7), b: I(11, 30), given: [1, 2, 3, 4], say: 'Set the rule for this sequence.'})],
    gold: () => [() => rule({q: 1, a: 0, b: sign(.4) * I(1, 9), fuel: 5, say: 'This rule has a square in it. Feed it.'}), () => parts(chain()), () => pattern(Q()), () => parts(undo(yes)), () => rule({q: 2, a: 0, b: sign(.4) * I(1, 6), fuel: 5, say: 'Look at how the steps grow.'}), () => target(aim(yes, 0, I(1, 9), 1)), () => parts(undo(!yes)), () => rule({q: 1, a: I(1, 4), b: I(1, 6), fuel: 5, say: 'Three parts now. Choose your tests well.'})]
  }[lv]();
  (async () => { for (; n < ROUNDS; n++) { slips = 0; held = null; g.dots(n, ROUNDS, bad); await SET[n](); } g.end({line: `You proved ${ROUNDS - bad.length} of ${ROUNDS} machines at the first try.`}); })();
}

document.head.appendChild(L.h('style', '', `.ink{stroke:#1F2A2E;stroke-width:4;stroke-linejoin:round;stroke-linecap:round}.gear{transform-box:view-box}.run .gear{animation:rmSpin .5s linear infinite}.run .gear.back{animation-direction:reverse}@keyframes rmSpin{to{transform:rotate(360deg)}}.run>*{animation:rmShake .16s linear infinite}@keyframes rmShake{25%{transform:translate(2.5px,-2px)}75%{transform:translate(-2.5px,1.5px)}}.puffs{opacity:0}.run .puffs{animation:rmPuff .6s ease-out infinite}@keyframes rmPuff{0%{opacity:1;transform:translateY(24px)}to{opacity:0;transform:translateY(-34px)}}.run .lamp,.run .bulb{fill:#F277A6}.needle{transform-origin:484px 336px;transition:transform .3s}.run .needle{transform:rotate(95deg)}.run .belt{animation:rmBelt .3s linear infinite}@keyframes rmBelt{to{stroke-dashoffset:-24}}
.rm-scr{display:grid;place-content:center;justify-items:center;gap:6px;height:100%;font:600 27px/1.15 Fraunces,serif;color:#1F2A2E;text-align:center}.rm-scr b{font-size:44px}.rm-scr small{font-size:22px}.rm-scr small b{font-size:24px}.rm-scr div{display:flex;align-items:center;gap:9px}.rm-slot{display:grid;place-items:center;min-width:80px;height:58px;padding:0 8px;border:3px dashed #1F2A2E;border-radius:13px;background:#fff;font-size:29px;font-weight:700;cursor:pointer}.rm-slot.on{border-style:solid;background:#FBE27D}.rm-bt{display:grid;place-items:center;height:100%;font:700 25px/1 "Atkinson Hyperlegible",sans-serif;color:#1F2A2E}.rm-bt .llg-fr{font-size:16px}
.rm-rack{display:flex;gap:7px;padding:6px 10px;border:3.5px solid #1F2A2E;border-radius:32px;background:#D9A86C}.rm-ball{flex:1;height:46px;padding:0;border:3px solid #1F2A2E;border-radius:50%;background:radial-gradient(circle at 32% 28%,#fff 0 11%,#A6CBEE 13%);font-size:22px!important;font-weight:700;cursor:pointer;transition:transform .12s}.rm-ball:hover{transform:translateY(-4px)}.rm-ball.used{opacity:.35}.rm-rack.dry .rm-ball{filter:grayscale(1);opacity:.5}
.rm-tape{display:flex;flex-direction:column;border:4px solid #1F2A2E;border-radius:18px;background:#FFFDF4;overflow:hidden}.rm-sign{padding:9px;border-bottom:4px solid #1F2A2E;background:var(--c);font:600 27px/1.1 Fraunces,serif;text-align:center}.rm-sign b{font-size:36px}.rm-t{display:grid;flex:1;grid-template-columns:repeat(3,1fr);grid-auto-rows:minmax(0,1fr);font-size:27px;font-weight:700;min-height:0}.rm-t>div{position:relative;display:grid;place-items:center;border-top:2px solid #E9DFC6}.rm-t .rm-hd{border:0;background:var(--c);font-size:21px}.rm-t .in{background:#E4F0FB}.rm-t .star{background:#FBE27D}.rm-t .out{background:#FEEBDF}.rm-t .yes{background:#D6F0DD}.rm-t .not{background:#F3A69C}.rm-t i{position:absolute;right:-24px;top:-15px;z-index:2;padding:3px 9px;border:2px solid #1F2A2E;border-radius:12px;background:#fff;font-style:normal;font-size:18px;line-height:1.1}
.rm-ctl .llg-key,.rm-rack .rm-ball{font-weight:700}.rm-ctl{display:flex;align-items:center;justify-content:center;gap:18px}.rm-dial{display:flex;align-items:center;gap:8px;padding:8px 10px;border:3px solid #1F2A2E;border-radius:22px;background:#FFFDF4}.rm-dial .llg-key{min-width:56px;padding:4px 10px;font-size:25px!important;touch-action:manipulation}.rm-dial output{min-width:88px;text-align:center;font:700 34px/1 Fraunces,serif}.rm-ctl .llg-key--main{color:#fff;min-height:62px;padding:8px 28px;font-size:24px!important}.rm-note{padding:14px 20px;border:3px solid #1F2A2E;border-radius:18px;background:#FFFDF4;font-size:23px}.rm-shelf{display:flex;gap:12px;padding:10px 14px;border:3px solid #1F2A2E;border-radius:20px;background:#D9A86C}.rm-part{background:#FBE27D;font-size:26px!important}.tap [data-o]{cursor:pointer}.tap [data-o]:hover{filter:brightness(.93)}
@container (max-width:640px){.rm-rack{gap:3px;padding:3px 5px}.rm-ball{height:33px;font-size:17px!important;border-width:2.5px}.rm-tape{border-width:3px}.rm-sign{padding:3px;font-size:18px}.rm-sign b{font-size:24px}.rm-t{grid-auto-flow:column;grid-template:repeat(3,1fr)/78px;grid-auto-columns:minmax(0,1fr);font-size:18px}.rm-t>div{border:0;border-left:2px solid #E9DFC6}.rm-t .rm-hd{font-size:15px}.rm-t i{right:auto;left:-15px;top:-12px;padding:1px 4px;font-size:13px}.rm-ctl{flex-wrap:wrap;gap:14px 9px;align-content:center}.rm-dial{gap:4px;padding:5px}.rm-dial .llg-key{min-width:44px;min-height:46px;padding:2px 6px;font-size:21px!important}.rm-dial output{min-width:64px;font-size:26px}.rm-dial:nth-last-child(4) output,.rm-dial:nth-last-child(4)~.rm-dial output{min-width:34px;font-size:19px}.rm-dial:nth-last-child(4) .llg-key,.rm-dial:nth-last-child(4)~.rm-dial .llg-key{min-width:38px}.rm-ctl .llg-key--main{min-height:50px;font-size:20px!important}.rm-shelf{gap:6px;padding:7px}.rm-part{padding:4px 9px;font-size:20px!important}.rm-note{padding:8px 14px;font-size:18px}}`));

L.game({
  id: 'rule-machine', name: 'Rule Machine', topic: 'Sequences and nth term', grades: '6 to 9', time: '10 min', tone: 'indigo',
  goal: 'Every machine hides a rule. Feed it numbers, read the tape, and set the dials. Then prove your rule on a surprise number.',
  how: ['Feed the machine. Fuel is short, so choose good tests.', 'Set the dials to the rule you see.', 'Press Prove it. The rule must fit every pair, and a surprise.'],
  levels: {bronze: 'Times and add', silver: 'nth term, falling too', gold: 'Squares, undo machines'}, keys: '0 to 9 feed, arrows turn the dials, Enter proves.',
  sky: '#FCE9C8', start: start,
  cover: () => `<svg viewBox="0 0 500 460" preserveAspectRatio="xMidYMid slice">${scene(500, 460, false, 372).replace(/<g class="ink"><rect[\s\S]*?<\/g>/, '')}<g transform="translate(-32 82) scale(.75)">${machine('purple', 0)}</g><g class="ink">${[[70, 40, '3', '#A6CBEE'], [148, 28, '2', '#A6CBEE'], [452, 304, '11', '#F9C49F']].map(b => `<circle cx="${b[0]}" cy="${b[1]}" r="27" fill="${b[3]}"/>`).join('')}</g>${tx(70, 50, 28, 3)}${tx(148, 38, 28, 2)}${tx(452, 314, 26, 11)}${tx(240, 249, 46, '× 3 + 2')}</svg>`
});
})();
