/* Units in online marking (loaded by the online worksheet pages after engine.js). A bare number is still accepted,
 but a unit that is typed must match the answer's unit: for 29 mm, "29" and "29 mm" are right and "29 m" is not.
 Only units of measure and currency are read. A single letter counts as a unit only straight after a number, so
 algebra such as 5m + 3 marks exactly as before. Tests: tests/worksheets.test.js. */
(function (L) {
  'use strict';
  if (!L) return;
  var UN = Object.create(null);
  'mm millimetre|cm centimetre|m metre|km kilometre|mg milligram|g gram|kg kilogram kilo|ml millilitre|l litre|s sec second|min minute|h hr hour|° c celsius degree deg|£ pound|$ dollar|€ euro'
    .split('|').forEach(function (g) {
      var w = g.split(' ');
      w.forEach(function (x) { var y = x.replace('tre', 'ter'); UN[x] = UN[x + 's'] = UN[y] = UN[y + 's'] = w[0]; });
    });
  function unitsIn(t) {
    var s = String(t == null ? '' : t).replace(/<[^>]+>|&\w+;/g, ' ').toLowerCase()
      .replace(/([a-z]+) (squared|cubed)\b/g, function (a, u, p) { return u + (p[0] === 's' ? '²' : '³'); })
      .replace(/\b(sq|square|cubic)\b\.? ?([a-z]+)/g, function (a, p, u) { return u + (p[0] === 'c' ? '³' : '²'); });
    var o = {}, m, u, w, re = /([\dπ)²³]\s*)?(°?)(?:([a-z]+)(\^?[23](?![\d.])|[²³])?)?/g;
    (s.match(/[£$€]/g) || []).forEach(function (c) { o[c] = 1; });
    while ((m = re.exec(s))) {
      if (!m[0]) { re.lastIndex++; continue; }
      w = m[3]; u = m[2] ? '°' : w && UN[w];
      if (!u || (!m[2] && w.length < 2 && !m[1])) continue;
      o[u + (m[4] && /^.?m$/.test(u) ? m[4].replace(/\^?2/, '²').replace(/\^?3/, '³') : '')] = 1;
    }
    return Object.keys(o).sort().join(' ');
  }
  function unitGuard(q) {
    var w, c = q && q.check;
    if (typeof c !== 'function' || q.unitGuard) return q;
    q.unitGuard = true;
    if ((w = unitsIn(q.answerText || q.answerHtml))) q.check = function (x) {
      var r = c.apply(this, arguments), g;
      return r && r.correct && (g = unitsIn(x)) && g !== w ? { correct: false, kind: 'unit', feedback: 'The number is right, but check your unit.' } : r;
    };
    return q;
  }
  function guardSkill(sk) {
    if (sk && typeof sk.make === 'function' && !sk.make.unitGuard) {
      var mk = sk.make;
      sk.make = function () { return unitGuard(mk.apply(this, arguments)); };
      sk.make.unitGuard = true;
    }
    return sk;
  }
  var reg = L.register;
  L.register = function (sk) { return reg(guardSkill(sk)); };
  Object.keys(L.skills).forEach(function (k) { guardSkill(L.skills[k]); });
  L.unitsIn = unitsIn; L.unitGuard = unitGuard;
})(typeof module !== 'undefined' && module.exports ? require('./engine.js') : window.LLWS);
