/* Skill #2: factorising by taking out the highest common factor (Grades 7–8; MYP Years 2–3, GCSE A4,
 Common Core 6.EE.A.3 / 7.EE.A.1). Bronze takes out a number (6x + 15). Silver: negatives and a letter in the HCF
 (12xy − 18x, −4x − 10). Gold: powers and three terms (6x² + 9x, 4a²b − 10ab², 3x³ + 6x² − 9x).
 A question is made backwards: HCF × a bracket with no common factor, expanded by code. Marking: LLWS.checkFactor. */
(() => {
'use strict';
var L = typeof module !== 'undefined' && module.exports ? require('./engine.js') : window.LLWS;
var P = L.P, mono = L.mono;
const V = (c, vars) => mono(c, vars || {});
const pm = r => r.sign(0.5);
const v1 = x => ({ [x]: 1 });

var ONE = ['x', 'x', 'x', 'a', 'y', 'n', 'p', 't'];
var PAIRS = [['x', 'y'], ['a', 'b'], ['m', 'n'], ['p', 'q'], ['s', 't'], ['x', 'y']];

// spec: {out: monomial taken out (signed), inner: [monomials]}
const S = (out, inner) => ({ out, inner });
var levels = {
  bronze: {
    label: 'Bronze', desc: 'take out a number, e.g. 6x + 15 = 3(2x + 5)',
    templates: [
      { w: 4, make: r => S(V(r.int(2, 9)), [V(r.int(1, 5), v1(r.pick(ONE))), V(r.int(1, 9))]) },
      { w: 3, make: r => S(V(r.int(2, 9)), [V(r.int(1, 5), v1(r.pick(ONE))), V(-r.int(1, 9))]) },
      { w: 1, make: r => S(V(r.int(2, 9)), [V(r.int(1, 9)), V(r.int(1, 5), v1(r.pick(ONE)))]) },
      { w: 2, make: r => { var p = r.pick(PAIRS); return S(V(r.int(2, 9)), [V(r.int(1, 5), v1(p[0])), V(r.int(1, 5), v1(p[1]))]); } }
    ]
  },
  silver: {
    label: 'Silver', desc: 'negatives and letters in the HCF, e.g. 12xy − 18x = 6x(2y − 3)',
    templates: [
      { w: 4, make: r => { var p = r.pick(PAIRS); return S(V(r.int(2, 9), v1(p[0])), [V(r.int(1, 5), v1(p[1])), V(pm(r) * r.int(1, 9))]); } },
      { w: 3, make: r => S(V(-r.int(2, 9)), [V(r.int(1, 5), v1(r.pick(ONE))), V(pm(r) * r.int(1, 9))]) },
      { w: 2, make: r => { var p = r.pick(PAIRS); return S(V(-r.int(2, 6), v1(p[0])), [V(r.int(1, 5), v1(p[1])), V(pm(r) * r.int(1, 9))]); } },
      { w: 1, make: r => { var p = r.pick(PAIRS); return S(V(1, v1(p[0])), [V(r.int(2, 9), v1(p[1])), V(pm(r) * r.int(2, 9))]); } },
      { w: 2, make: r => { var p = r.pick(PAIRS); return S(V(r.int(2, 6)), [V(r.int(1, 5), v1(p[0])), V(-r.int(1, 5), v1(p[1])), V(pm(r) * r.int(1, 9))]); } }
    ]
  },
  gold: {
    label: 'Gold', desc: 'powers and three terms, e.g. 3x³ + 6x² − 9x = 3x(x² + 2x − 3)',
    templates: [
      { w: 3, make: r => { var x = r.pick(ONE); return S(V(r.int(1, 9), v1(x)), [V(r.int(1, 5), v1(x)), V(pm(r) * r.int(1, 9))]); } },
      { w: 2, make: r => { var p = r.pick(PAIRS); return S(V(r.int(2, 6), { [p[0]]: 1, [p[1]]: 1 }), [V(r.int(1, 5), v1(p[0])), V(pm(r) * r.int(1, 5), v1(p[1]))]); } },
      { w: 3, make: r => { var x = r.pick(ONE); return S(V(r.int(1, 6), v1(x)), [V(r.int(1, 3), { [x]: 2 }), V(pm(r) * r.int(1, 6), v1(x)), V(pm(r) * r.int(1, 9))]); } },
      { w: 1, make: r => { var x = r.pick(ONE); return S(V(r.int(2, 7), { [x]: 2 }), [V(r.int(1, 4), v1(x)), V(pm(r) * r.int(1, 9))]); } },
      { w: 1, make: r => { var x = r.pick(ONE); return S(V(-r.int(2, 6), v1(x)), [V(r.int(1, 5), v1(x)), V(pm(r) * r.int(1, 9))]); } },
      { w: 1, make: r => { var p = r.pick(PAIRS); return S(V(r.int(2, 5), { [p[0]]: 1, [p[1]]: 1 }), [V(r.int(1, 4), v1(p[0])), V(pm(r) * r.int(1, 4), v1(p[1])), V(pm(r) * r.int(1, 5))]); } }
    ]
  }
};

// Rendering helpers: the common factor is colour coded everywhere (sheet answers, key, worked solutions)
const bare = n => L.html(n).replace(/^<span class="ws-m">|<\/span>$/g, '');
const hc = s => '<b class="ws-hcf">' + s + '</b>';
const sp = s => '<span class="ws-m">' + s + '</span>';
const wrap = m => (m.c < 0 ? '(' + bare(m) + ')' : bare(m));
function factors(n) { var a = []; for (var i = 1; i <= n; i++) if (n % i === 0) a.push(i); return a; }
function primes(n) { var a = []; for (var p = 2; n > 1; p++) while (n % p === 0) { a.push(p); n /= p; } return a; }

// Worked steps: find the HCF (factor lists for small numbers, prime factors for bigger ones), then divide each term.
function steps(spec, terms, g) {
  var out = [], nums = terms.map(t => Math.abs(t.c)).filter((n, i, a) => a.indexOf(n) === i), H = mono(Math.abs(spec.out.c), spec.out.v);
  out.push({ k: 'head', text: 'Find the HCF' });
  if (g === 1) out.push({ k: 'hcf', html: nums.join(' and ') + ' have no common factor bigger than 1.' });
  else if (Math.max(...nums) <= 30) {
    nums.forEach(n => out.push({ k: 'hcf', html: 'Factors of ' + n + ': ' + factors(n).map(f => f === g ? hc(f) : f > 1 && g % f === 0 ? '<u>' + f + '</u>' : f).join(', ') }));
  } else {
    var common = primes(g);
    nums.forEach(n => {
      var left = common.slice(), list = primes(n);
      out.push({ k: 'hcf', html: n + ' = ' + list.map(p => { var j = left.indexOf(p); if (j < 0) return p; left.splice(j, 1); return hc(p); }).join(' × ') + (list.length === 1 ? ' (prime)' : '') });
    });
    if (common.length > 1) out.push({ k: 'hcf', html: 'Common primes: ' + common.join(' × ') + ' = ' + hc(g) });
  }
  var lets = Object.keys(spec.out.v).sort();
  out.push({ k: 'hcf', html: (lets.length ? lets.map(x => sp(hc('<i>' + x + '</i>' + (spec.out.v[x] > 1 ? '<sup>' + spec.out.v[x] + '</sup>' : '')))).join(' and ') +
    ' in every term' + (lets.some(x => spec.out.v[x] > 1) ? ' (lowest power)' : '') : 'No letter in every term') + ', so the HCF is ' + sp(hc(bare(H))) + '.' });
  if (spec.out.c < 0) out.push({ k: 'note', text: 'The first term is negative: take out ' + L.text(spec.out) + ' so the bracket starts with a positive term (' + L.text(H) + ' also works).' });
  out.push({ k: 'head', text: 'Divide each term by ' + L.text(spec.out) });
  terms.forEach((t, i) => out.push({ k: 'div', html: sp(bare(t) + ' ÷ ' + hc(wrap(spec.out)) + ' = ' + bare(spec.inner[i])) }));
  return out;
}

L.register({
  id: 'factorising',
  title: 'Factorising',
  instruction: { bronze: 'Factorise fully.', silver: 'Factorise fully.', gold: 'Factorise fully.' },
  levels: levels,
  make: spec => {
    var terms = spec.inner.map(t => L.polyNode(P.mul(L.toPoly(spec.out), L.toPoly(t))).items[0]);
    var target = L.toPoly({ t: 'sum', items: terms }), order = terms.map(t => L.keyOf(t.v)), h = L.hcf(target);
    // the factor taken out must be exactly the HCF, every term must survive, numbers stay classroom sized
    if (Object.keys(target).length !== terms.length || h.c !== Math.abs(spec.out.c) || L.keyOf(h.v) !== L.keyOf(spec.out.v)) return null;
    if (terms.some(t => Math.abs(t.c) > 90)) return null;
    var node = { t: 'br', f: spec.out, terms: spec.inner }, prompt = { t: 'sum', items: terms };
    var q = {
      prompt, text: L.text(prompt), html: L.html(prompt), factor: node, hcf: spec.out,
      target, order, answer: target, answerText: L.text(node),
      answerHtml: sp(hc(spec.out.c === -1 && !L.keyOf(spec.out.v) ? L.MINUS : bare(spec.out)) + '(' + bare({ t: 'sum', items: spec.inner }) + ')'),
      steps: steps(spec, terms, h.c)
    };
    q.check = input => L.checkFactor(q, input);
    return q;
  }
});
})();
