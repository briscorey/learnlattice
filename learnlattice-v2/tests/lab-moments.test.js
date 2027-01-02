// The moments lab against hand calculations. Run: node tests/lab-moments.test.js
const fs = require('fs'), path = require('path');
const M = require(path.join(__dirname, '../static/js/labs/moments.js'));
let pass = 0, fail = 0;
function ok(cond, msg) { if (cond) pass++; else { fail++; console.log('FAIL', msg); } }
ok(M.moment(4, 20) === 80 && M.moment(2.7, 20) === 54, 'moment = force x distance');
for (const [F, d] of [[2, 40], [4, 20], [5, 16]]) ok(M.level(4, 20, F, d), '4 N at 20 cm balances ' + F + ' N at ' + d + ' cm');
ok(M.net(4, 20, 2, 50) > 0 && M.net(4, 20, 2, 30) < 0, 'the side with the larger moment goes down');
ok(!M.level(4, 20, 2, 41) && !M.level(4, 20, 2, 39), 'one centimetre away with 2 N is not level');
ok(M.level(2, 20, 1, 39) && M.level(2, 20, 1, 41) && !M.level(2, 20, 1, 38), 'friction holds the beam while the moments differ by up to 1.5 N cm');
ok(4 * 20 / 1 > M.MAX, '1 N cannot balance 4 N at 20 cm on this beam');
for (const [F, d] of [[3, 18], [6, 9], [2, 27]]) ok(M.level(M.load('m'), 20, F, d), 'mystery parcel at 20 cm: ' + F + ' N at ' + d + ' cm');
for (const F of [2, 2.5, 3, 4]) ok(!M.level(F, 20, 3, 18), 'the mystery parcel is not ' + F + ' N');
// every whole weight that fits on the beam has a place, in steps of 0.5 cm, where it is level
for (const Fl of [2, 3, 4]) for (let dl = 5; dl <= 50; dl += 2.5) for (let F = 1; F <= 6; F++) {
  const want = Fl * dl / F; if (want < 5 || want > 50) continue;
  let n = 0; for (let d = 5; d <= 50; d += 0.5) if (M.level(Fl, dl, F, d)) n++;
  ok(n >= 1, `${Fl} N at ${dl} cm can be balanced by ${F} N`);
}
const rows = fs.readFileSync(path.join(__dirname, '../data/lab_extras/moments.yaml'), 'utf8').match(/- \["4".*\]/g).map(r => JSON.parse(r.slice(2)).map(Number));
ok(rows.length === 5 && rows.every(r => M.level(r[0], r[1], r[2], r[3])), 'the sample results are level beams');
console.log(pass + '/' + (pass + fail) + ' checks passed');
process.exit(fail ? 1 : 0);
