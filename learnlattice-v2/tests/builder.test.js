// T01 regression test: every supported subject x grade x criterion.  Run: node tests/builder.test.js
const B = require('../static/js/assessment-builder.js');
let fails = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('FAIL', m); } };
const MATHS_ONLY = /\bgeneral rule\b|\bformula\b|\bprove\b|investigating patterns/i;
const spec = (su, cr, gr, extra) => Object.assign({ subject: su, criterion: cr, grade: gr, topic: 'Plant growth', context: 'Bean seedlings near the windows grow faster.' }, extra || {});
for (const su of ['Mathematics', 'Science']) for (const cr of 'ABCD') for (const gr of ['6', '7', '8', '9', '10']) {
  const o = B.build(spec(su, cr, gr)); const tag = `${su} ${cr} G${gr}`;
  ok(!o.error, tag + ' builds'); if (o.error) continue;
  ok(o.meta.includes(B.CRITERIA[su][cr]), tag + ' title matches subject');
  ok(!/level\s*\d|calibration|clarification|marking/i.test(o.sheet.replace(/class="[^"]*"/g, '')), tag + ' student sheet has no levels, clarification or marking text');
  ok(o.teacherPack.includes('Level 7-8') && o.teacherPack.includes('not official IB wording'), tag + ' teacher pack has levels + caveat');
  if (su === 'Science') ok(!MATHS_ONLY.test(o.sheet), tag + ' science sheet has no maths-only demands');
}
// Science B vs Maths B contrast
const sb = B.build(spec('Science', 'B', '7')), mb = B.build(spec('Mathematics', 'B', '7'));
ok(/Inquiring and designing/.test(sb.meta) && /Investigating patterns/.test(mb.meta), 'Science B and Maths B titles differ');
ok(/variable/i.test(sb.sheet) && /pattern/i.test(mb.sheet), 'Science B asks about variables; Maths B about patterns');
// grade band changes output
const g7 = B.build(spec('Science', 'B', '7')), g10 = B.build(spec('Science', 'B', '10'));
ok(g7.prompts.join() !== g10.prompts.join(), 'Grade 10 prompts differ from Grade 7');
ok(B.build(spec('Science', 'B', '6')).prompts.join() === g7.prompts.join(), 'Grades 6 and 7 share the year 1 band (documented)');
// notes reach the teacher pack only
const wn = B.build(spec('Science', 'B', '7', { notes: 'EAL-heavy class, 2 periods' }));
ok(wn.teacherPack.includes('EAL-heavy class') && !wn.sheet.includes('EAL-heavy class'), 'notes in teacher pack, not student sheet');
// guards
ok(!!B.build(spec('Science', 'B', '11')).error, 'unsupported grade refused');
ok(!!B.build(spec('Art', 'B', '7')).error, 'unsupported subject refused');
ok(!!B.build(spec('Science', 'E', '7')).error, 'unsupported criterion refused');
// escaping
ok(!B.build(spec('Science', 'B', '7', { context: '<script>x</script>' })).sheet.includes('<script>'), 'context is escaped');
console.log(`${n - fails}/${n} checks passed`); process.exit(fails ? 1 : 0);
