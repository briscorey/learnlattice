/* Skill #1: expanding single brackets (Grades 7–8; MYP Year 2, GCSE A4, Common Core 7.EE.A.1).
 Bronze a(x + b), all positive. Silver negatives and subtraction, other letters, two-letter brackets.
 Gold a letter outside (2x(3x − 4)) and expand-and-simplify (5(2a − 1) − 3(a − 4)).
 Every question is data: the prompt tree, the answer polynomial (computed), the worked steps. */
(() => {
'use strict';
var L = typeof module !== 'undefined' && module.exports ? require('./engine.js') : window.LLWS;
var P = L.P, mono = L.mono;
const M = (c, x, e) => mono(c, x ? { [x]: e || 1 } : {});
const br = (f, terms) => ({ t: 'br', f, terms });
const sum = items => ({ t: 'sum', items });
const pm = r => r.sign(0.5);

var ONE = ['x', 'x', 'x', 'y', 'a', 'n']; // bronze letters
var ANY = ['x', 'y', 'a', 'b', 'm', 'n', 'p', 't', 'k', 'w']; // silver and gold letters
var PAIRS = [['x', 'y'], ['a', 'b'], ['m', 'n'], ['p', 'q'], ['s', 't']];

const lin = (c, x, b) => [M(c, x), M(b)];

var levels = {
  bronze: {
    label: 'Bronze', desc: 'a(x + b) with positive whole numbers',
    templates: [
      { w: 5, make: r => br(M(r.int(2, 9)), [M(1, r.pick(ONE)), M(r.int(1, 9))]) },
      { w: 4, make: r => br(M(r.int(2, 9)), [M(r.int(2, 5), r.pick(ONE)), M(r.int(1, 9))]) },
      { w: 1, make: r => br(M(r.int(2, 9)), [M(r.int(1, 9)), M(r.int(1, 4), r.pick(ONE))]) }
    ]
  },
  silver: {
    label: 'Silver', desc: 'negatives and subtraction, e.g. −3(2x − 5), 4(3 − 2y)',
    templates: [
      { w: 3, make: r => br(M(r.int(2, 9)), lin(r.int(1, 6), r.pick(ANY), -r.int(1, 9))) },
      { w: 3, make: r => br(M(-r.int(2, 9)), lin(r.int(1, 6), r.pick(ANY), r.int(1, 9))) },
      { w: 3, make: r => br(M(-r.int(2, 9)), lin(r.int(1, 6), r.pick(ANY), -r.int(1, 9))) },
      { w: 2, make: r => br(M(r.sign(0.4) * r.int(2, 9)), [M(r.int(1, 9)), M(-r.int(1, 6), r.pick(ANY))]) },
      { w: 2, make: r => {
        var p = r.pick(PAIRS), s = r.sign(0.5);
        return br(M(s * r.int(2, 9)), [M(r.int(1, 6), p[0]), M((s < 0 ? pm(r) : -1) * r.int(1, 6), p[1])]);
      } },
      { w: 1, make: r => { var x = r.pick(ANY), c = r.int(2, 9), b = r.int(1, 9); return br(M(-1), r.int(0, 1) ? [M(c, x), M(-b)] : [M(b), M(-c, x)]); } }
    ]
  },
  gold: {
    label: 'Gold', desc: 'a letter outside, and expand and simplify',
    templates: [
      { w: 3, make: r => { var x = r.pick(ANY); return br(M(r.sign(0.25) * r.int(1, 5), x), [M(r.int(1, 6), x), M(pm(r) * r.int(1, 9))]); } },
      { w: 1, make: r => { var p = r.pick(PAIRS); return br(M(r.int(2, 5), p[0]), [M(r.int(2, 6), p[1]), M(pm(r) * r.int(1, 9))]); } },
      { w: 4, make: r => {
        var x = r.pick(ANY);
        return sum([br(M(r.int(2, 6)), [M(r.int(1, 4), x), M(pm(r) * r.int(1, 9))]), br(M(pm(r) * r.int(2, 6)), [M(r.int(1, 4), x), M(pm(r) * r.int(1, 9))])]);
      } },
      { w: 2, make: r => {
        var x = r.pick(ANY), b = br(M(r.int(2, 9)), [M(r.int(1, 4), x), M(pm(r) * r.int(1, 9))]);
        return r.int(0, 2) ? sum([b, M(pm(r) * r.int(2, 9), x)]) : sum([b, M(pm(r) * r.int(2, 9))]);
      } },
      { w: 2, make: r => {
        var x = r.pick(ANY);
        return sum([br(M(1, x), [M(1, x), M(pm(r) * r.int(1, 9))]), br(M(pm(r) * r.int(2, 6)), [M(1, x), M(pm(r) * r.int(1, 9))])]);
      } }
    ]
  }
};

// Steps: each multiplication, a note when a minus sign belongs to the number in front, then the collecting.
function steps(node) {
  var items = node.t === 'sum' ? node.items : [node], out = [], order = [], count = {};
  items.forEach((it, i) => {
    if (it.t === 'br') {
      if (it.f.c < 0 && i > 0) out.push({ k: 'note', text: 'The minus sign belongs to the ' + L.text(mono(-it.f.c, it.f.v)) + ': multiply by ' + L.text(it.f) + '.' });
      it.terms.forEach(t => {
        var p = P.mul(L.toPoly(it.f), L.toPoly(t)), key = Object.keys(p)[0];
        out.push({ k: 'mul', f: it.f, t, p: mono(p[key], L.varsOf(key)), key });
        order.push(key); count[key] = (count[key] || 0) + 1;
      });
    } else {
      var k = L.keyOf(it.v);
      out.push({ k: 'keep', t: it, p: it, key: k });
      order.push(k); count[k] = (count[k] || 0) + 1;
    }
  });
  var keys = order.filter((k, i) => order.indexOf(k) === i), collect = keys.filter(k => count[k] > 1);
  if (collect.length) {
    out.push({ k: 'head', text: 'Collect like terms' });
    collect.forEach(k => {
      var parts = out.filter(s => s.key === k && s.p).map(s => s.p.c);
      out.push({ k: 'collect', key: k, parts, sum: parts.reduce((a, b) => a + b, 0) });
    });
  }
  return { list: out, order: keys };
}

// First wrong step: the first kind of term (in working order) whose coefficient differs from the answer.
function diagnose(q, sp) {
  var prods = q.steps.filter(s => s.k === 'mul' || s.k === 'keep');
  for (var i = 0; i < q.order.length; i++) {
    var key = q.order[i], want = q.answer[key] || 0, got = sp[key] || 0;
    if (got === want) continue;
    var mine = prods.filter(s => s.key === key), idx = q.steps.indexOf(mine[0]), sh = L.stepHtml;
    if (mine.length === 1) {
      var s = mine[0];
      if (s.k === 'mul' && got === s.t.c && s.f.c !== 1) return { step: idx, text: 'Multiply <em>every</em> term inside the bracket by ' + L.html(s.f) + ': ' + sh(s) };
      if (got === -want) return { step: idx, text: 'Check the sign in this step: ' + sh(s) };
      return { step: idx, text: 'Look again at this step: ' + sh(s) };
    }
    for (var j = 0; j < mine.length; j++) {
      if (mine[j].p.c && got === want - 2 * mine[j].p.c) return { step: q.steps.indexOf(mine[j]), text: 'Check the sign in this step: ' + sh(mine[j]) };
    }
    var list = mine.map(s => L.html(s.p)).join(' and ');
    var name = key ? 'The ' + L.html(mono(1, L.varsOf(key))) + ' terms' : 'The number terms';
    return { step: idx, text: name + ' come from ' + list + '. Collect them: add them together.' };
  }
  var extra = Object.keys(sp).filter(k => !(k in q.answer))[0];
  if (extra !== undefined) {
    return { step: -1, text: 'Your answer has ' + (extra ? 'a term in ' + L.html(mono(1, L.varsOf(extra))) : 'a number term') +
      ' that should not be there. Check each multiplication, for example ' + L.stepHtml(prods[0]) };
  }
  return { step: -1, text: 'Not quite. Compare your answer with each step of the working.' };
}

L.register({
  id: 'expanding-brackets',
  title: 'Expanding brackets',
  instruction: { bronze: 'Expand the brackets.', silver: 'Expand the brackets.', gold: 'Expand and simplify.' },
  levels: levels,
  make: node => {
    var s = steps(node), answer = L.toPoly(node);
    // keep it Grade 7 friendly: no letter term may cancel out completely
    for (var i = 0; i < s.order.length; i++) if (s.order[i] && !answer[s.order[i]]) return null;
    var q = {
      prompt: node, text: L.text(node), html: L.html(node),
      answer: answer, answerText: L.polyText(answer, s.order), answerHtml: L.polyHtml(answer, s.order),
      steps: s.list, order: s.order
    };
    q.diagnose = sp => diagnose(q, sp);
    q.check = input => L.checkPoly(q, input);
    return q;
  }
});
})();
