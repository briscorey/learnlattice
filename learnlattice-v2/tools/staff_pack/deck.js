/* The staff meeting slides: static/downloads/enhanced-myp/enhanced-myp-staff-meeting.pptx, from data/staff_pack.yaml and
   data/enhanced_myp.yaml. Ten slides, 20 minutes, with speaker notes. Real text and shapes, so a school can change everything.
     python3 tools/staff_pack/icons.py /tmp/staff-icons && node tools/staff_pack/deck.js /tmp/staff-icons
   Needs pptxgenjs and js-yaml. APPLY_THEME=<path to a module with applyTheme(file, THEME)> writes the colours into the file's theme. */
const fs = require('fs'), path = require('path'), P = require('pptxgenjs'), yaml = require('js-yaml');
const ROOT = path.join(__dirname, '..', '..'), IC = process.argv[2], OUT = path.join(ROOT, 'static/downloads/enhanced-myp/enhanced-myp-staff-meeting.pptx');
const curl = s => s.replace(/'/g, '\u2019');
const D = yaml.load(fs.readFileSync(path.join(ROOT, 'data/staff_pack.yaml'), 'utf8')), M = yaml.load(fs.readFileSync(path.join(ROOT, 'data/enhanced_myp.yaml'), 'utf8'));
const THEME = { name: 'LearnLattice', headFontFace: 'Bookman Old Style', bodyFontFace: 'Calibri',
  colors: { dk1: '1F2A2E', lt1: 'FFFFFF', dk2: '17444A', lt2: 'FBF6EC', accent1: 'FFC93C', accent2: 'FF8FB4', accent3: '7CC98F', accent4: '7CC8F5', accent5: 'C2A8EF', accent6: 'F6AC80', hlink: '1F6FB2', folHlink: '6D3FC0' } };
const p = new P(); p.layout = 'LAYOUT_WIDE'; p.title = 'The Enhanced MYP in 20 minutes'; p.author = 'LearnLattice'; p.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
const C = p.SchemeColor, ACC = [C.accent1, C.accent2, C.accent3, C.accent4, C.accent5, C.accent6];
const foot = c => ({ text: { text: 'learnlattice.org/enhanced-myp · Reported changes, not final. Not an IB document.', options: { isTextBox: true, x: 0.6, y: 6.98, w: 10.5, h: 0.3, fontSize: 11, color: c, margin: 0 } } });
const num = c => ({ x: 12.2, y: 6.98, w: 0.55, h: 0.3, fontSize: 11, color: c, align: 'right' });
p.defineSlideMaster({ title: 'Cover', background: { color: THEME.colors.dk2 }, objects: [
  { placeholder: { options: { name: 'title', type: 'title', x: 0.8, y: 1.6, w: 7.0, h: 2.5, fontSize: 50, bold: true, color: C.background1, align: 'left', valign: 'bottom', margin: 0 }, text: 'Title' } },
  { placeholder: { options: { name: 'body', type: 'body', x: 0.8, y: 4.35, w: 6.6, h: 1.2, fontSize: 22, color: C.background1, align: 'left', valign: 'top', margin: 0 }, text: 'Subtitle' } }, foot(C.background1)] });
p.defineSlideMaster({ title: 'Title only', background: { color: THEME.colors.lt2 }, slideNumber: num(C.text1), objects: [
  { placeholder: { options: { name: 'title', type: 'title', x: 0.6, y: 0.45, w: 12.1, h: 0.85, fontSize: 36, bold: true, color: C.text1, align: 'left', valign: 'middle', margin: 0 }, text: 'Title' } }, foot(C.text1)] });
const S = (layout, sec, title, notes) => { const s = p.addSlide({ masterName: layout, sectionTitle: sec }); s.addText(title, { placeholder: 'title' }); s.addNotes(notes); return s; };
const T = (s, t, o) => s.addText(t, Object.assign({ isTextBox: true, margin: 0, color: C.text1, fontSize: 16, valign: 'top' }, o));
const card = (s, x, y, w, h, tint, name) => { s.addShape(p.ShapeType.roundRect, { x: x + 0.08, y: y + 0.08, w, h, rectRadius: 0.1, fill: { color: tint }, line: { color: tint, width: 1 }, objectName: name + ' shadow' }); s.addShape(p.ShapeType.roundRect, { x, y, w, h, rectRadius: 0.1, fill: { color: C.background1 }, line: { color: C.text1, width: 1.5 }, objectName: name }); };
const dot = (s, x, y, d, tint, icon) => { s.addShape(p.ShapeType.ellipse, { x, y, w: d, h: d, fill: { color: tint }, line: { color: C.text1, width: 1.5 }, objectName: 'Icon circle ' + icon }); const k = d * 0.68; s.addImage({ path: path.join(IC, icon + '.png'), x: x + (d - k) / 2, y: y + (d - k) / 2, w: k, h: k, altText: icon.replace('-', ' ') + ' icon', objectName: 'Icon ' + icon }); };
['What we know', 'Activity', 'Next step'].forEach(title => p.addSection({ title }));
let s;

/* 1 */
s = S('Cover', 'What we know', 'The Enhanced MYP in 20 minutes', 'TIME: 1 minute.\n\nBefore the meeting: print one handout for each person (both pages). People sit in pairs.\n\nSay: By the end you will know what is coming, what you can stop doing, and the one small thing we will do next. Nothing in this meeting changes what you teach tomorrow.');
s.addText('What is changing, what you can stop doing, and what can wait', { placeholder: 'body' });
[['compass', 8.6, 1.5, 1.7, 0], ['bulb', 10.7, 1.15, 1.45, 1], ['puzzle', 8.35, 3.55, 1.45, 2], ['checklist', 10.2, 3.0, 1.9, 3], ['calendar', 9.6, 5.15, 1.4, 5], ['chat', 11.4, 5.05, 1.2, 4]].forEach(a => dot(s, a[1], a[2], a[3], ACC[a[4]], a[0]));

/* 2 */
s = S('Title only', 'What we know', 'Nothing changes in your lessons this year', 'TIME: 2 minutes.\n\nSay: These dates are reported. ManageBac+ cites the IB Transition Guide for 2028, and notes from the 2026 IB conferences give May 2030. We found no open IB page that confirms them.\n\nIf we have a myIB login, open the Transition Guide and check the dates before this meeting.\n\nWe have not found an answer yet about how students who are already in MYP 4 or 5 will move over.');
s.addShape(p.ShapeType.line, { x: 1.4, y: 2.55, w: 10.5, h: 0, line: { color: C.text1, width: 3 }, objectName: 'Timeline' });
[['Now', 'Teach and assess with today\u2019s MYP', 'flag'], ['Feb 2028', 'New guides are published', 'book'], ['Sep 2028', 'First teaching starts', 'teacher'], ['May 2030', 'First eAssessment', 'trophy']].forEach((a, i) => { const x = 0.6 + i * 3.08; dot(s, x + 0.8, 1.9, 1.3, ACC[i], a[2]); card(s, x, 3.6, 2.8, 1.75, ACC[i], 'Date ' + (i + 1)); T(s, a[0], { x: x + 0.2, y: 3.78, w: 2.4, h: 0.5, fontSize: 24, bold: true, align: 'center' }); T(s, a[1], { x: x + 0.2, y: 4.35, w: 2.4, h: 0.8, fontSize: 17, align: 'center' }); });
T(s, 'All 2028 and 2030 dates are reported. No open IB page confirms them yet.', { x: 0.6, y: 5.95, w: 12.1, h: 0.4, fontSize: 18, bold: true, align: 'center' });

/* 3 */
s = S('Title only', 'What we know', 'Five things that are changing', 'TIME: 3 minutes.\n\nSay: The ideas behind these stay. Most of the change is in the names and in how much we have to write down.\n\nCriteria: the reports describe three criteria for each subject group. For Sciences and Mathematics they are Knowing and understanding, Investigating, and Exploring beyond the classroom. Other subjects have their own three.\n\nConcepts: reports do not agree on how many concepts each subject will list. One says 12 for each subject group, another says 28 for Language and Literature.');
[['Statement of inquiry', 'Central idea'], ['Global contexts', 'Six MYP Themes'], ['Key and related concepts', 'One list of specified concepts'], ['Four criteria', 'Three criteria'], ['Service as action', 'Community engagement']].forEach((a, i) => { const y = 1.95 + i * 0.96;
  s.addShape(p.ShapeType.roundRect, { x: 0.6, y, w: 4.9, h: 0.78, rectRadius: 0.1, fill: { color: C.background1 }, line: { color: C.text1, width: 1.5 }, objectName: 'Today ' + (i + 1) }); T(s, a[0], { x: 0.85, y, w: 4.5, h: 0.78, fontSize: 21, valign: 'middle' });
  s.addShape(p.ShapeType.rightArrow, { x: 5.85, y: y + 0.17, w: 1.0, h: 0.44, fill: { color: C.text1 }, line: { color: C.text1, width: 1 }, objectName: 'Arrow ' + (i + 1) });
  s.addShape(p.ShapeType.roundRect, { x: 7.2, y, w: 5.5, h: 0.78, rectRadius: 0.1, fill: { color: ACC[i] }, line: { color: C.text1, width: 1.5 }, objectName: 'Reported ' + (i + 1) }); T(s, a[1], { x: 7.45, y, w: 5.1, h: 0.78, fontSize: 21, bold: true, valign: 'middle' }); });
T(s, 'Today', { x: 0.6, y: 1.45, w: 4.9, h: 0.4, fontSize: 18, bold: true }); T(s, 'Reported for 2028', { x: 7.2, y: 1.45, w: 5.5, h: 0.4, fontSize: 18, bold: true });

/* 4 */
s = S('Title only', 'What we know', 'What we can stop doing from September 2028', 'TIME: 3 minutes.\n\nSay: This is the good news. These jobs are reported to go. We still do them until the new MYP starts, unless our coordinator says otherwise.\n\nAsk: Which one will you miss the least? Take two or three answers.\n\nWhat takes their place is on the handout. Full list with sources: learnlattice.org/blog/enhanced-myp-what-you-can-stop-doing');
D.stops.slice(0, 6).forEach((a, i) => { const x = 0.6 + (i % 3) * 4.13, y = 1.65 + Math.floor(i / 3) * 2.55; card(s, x, y, 3.8, 2.2, ACC[i], 'Stop ' + (i + 1)); dot(s, x + 0.22, y + 0.25, 0.85, ACC[i], a.icon); T(s, a.short, { x: x + 0.22, y: y + 1.22, w: 3.4, h: 0.85, fontSize: 19, bold: true }); });

/* 5 */
s = S('Title only', 'What we know', 'What stays', 'TIME: 2 minutes.\n\nSay: If you teach the MYP well now, you are already doing most of the Enhanced MYP.\n\nInterdisciplinary learning stays, but it gets more flexible: at least one planned and assessed experience a year is reported, in a shape that fits the school.\n\nThe Personal Project is reported to keep its guidance, criteria and moderation.');
[['bulb', 'Teaching through concepts', 'Big ideas stay at the centre of every unit.'], ['question', 'Inquiry', 'Good questions still lead the learning.'], ['checklist', 'ATL skills', 'Five categories, taught on purpose.'], ['link', 'Interdisciplinary learning', 'At least one planned experience a year.'], ['trophy', 'The Personal Project', 'Same criteria, same moderation.'], ['group', 'Community engagement', 'New name, and more ways to do it.']].forEach((a, i) => { const x = 0.6 + (i % 2) * 6.2, y = 1.75 + Math.floor(i / 2) * 1.65; dot(s, x, y, 1.15, ACC[(i + 2) % 6], a[0]); T(s, a[1], { x: x + 1.45, y: y + 0.12, w: 4.4, h: 0.45, fontSize: 22, bold: true }); T(s, a[2], { x: x + 1.45, y: y + 0.6, w: 4.4, h: 0.5, fontSize: 17 }); });

/* 6 */
s = S('Title only', 'Activity', 'Your turn: keep, change or wait?', 'TIME: 4 minutes.\n\nHand out page 2. Pairs tick one box for each of the twelve jobs.\n\nKeep = we do it now and it stays.\nChange = we can start a small version this year.\nWait = we leave it alone until the guides are published.\n\nWalk around. Listen for the jobs that pairs disagree on, and start with those on the next slide.');
[['Keep', 'We do it now, and it stays.', 'tick', 2], ['Change', 'We can start small this year.', 'cycle', 0], ['Wait', 'We leave it until the guides arrive.', 'stopwatch', 3]].forEach((a, i) => { const x = 0.6 + i * 4.13; card(s, x, 1.7, 3.8, 3.35, ACC[a[3]], a[0]); dot(s, x + 1.2, 1.95, 1.4, ACC[a[3]], a[2]); T(s, a[0], { x: x + 0.2, y: 3.5, w: 3.4, h: 0.6, fontSize: 30, bold: true, align: 'center' }); T(s, a[1], { x: x + 0.3, y: 4.15, w: 3.2, h: 0.75, fontSize: 18, align: 'center' }); });
T(s, 'In pairs. Page 2 of the handout. Twelve jobs, one tick each. Four minutes.', { x: 0.6, y: 5.65, w: 12.1, h: 0.5, fontSize: 22, bold: true, align: 'center' });

/* 7 */
s = S('Title only', 'Activity', 'One way to sort them', 'TIME: 2 minutes.\n\nSay: This is one sensible answer, not an official one. Our coordinator may decide differently.\n\nReasons:\n' + D.cards.map(c => '- ' + c.t + ': ' + c.why).join('\n'));
[['k', 'Keep', 2, 'tick'], ['c', 'Change', 0, 'cycle'], ['w', 'Wait', 3, 'stopwatch']].forEach((a, i) => { const x = 0.6 + i * 4.13; card(s, x, 1.55, 3.8, 5.05, ACC[a[2]], a[1]); dot(s, x + 0.2, 1.72, 0.75, ACC[a[2]], a[3]); T(s, a[1], { x: x + 1.12, y: 1.72, w: 2.5, h: 0.75, fontSize: 26, bold: true, valign: 'middle' });
  const L = D.cards.filter(c => c.a === a[0]); T(s, L.map((c, k) => ({ text: curl(c.t), options: { breakLine: k < L.length - 1, paraSpaceAfter: 12 } })), { x: x + 0.25, y: 2.7, w: 3.35, h: 3.75, fontSize: 18 }); });

/* 8 */
s = S('Title only', 'Next step', 'Try one: say it in one plain sentence', 'TIME: 1 minute.\n\nSay: Here is the same unit twice. The new sentence is shorter, but it is not easier. It is the reason that every separation method works.\n\nThree checks for a central idea: one sentence, no planning words, and still true in another unit.\n\nThere is a free converter for a first draft at learnlattice.org/enhanced-myp');
[['Statement of inquiry', 'Through the lens of scientific and technical innovation, systems can be designed to separate mixtures based on the form and properties of their components.', 5, 'note'], ['Draft central idea', 'Mixtures can be separated because the substances in them keep their own properties.', 2, 'bulb']].forEach((a, i) => { const x = 0.6 + i * 6.2; card(s, x, 1.65, 5.85, 3.3, ACC[a[2]], a[0]); dot(s, x + 0.25, 1.88, 0.8, ACC[a[2]], a[3]); T(s, a[0], { x: x + 1.25, y: 1.88, w: 4.4, h: 0.8, fontSize: 22, bold: true, valign: 'middle' }); T(s, a[1], { x: x + 0.3, y: 2.95, w: 5.25, h: 1.85, fontSize: 21 }); });
['One sentence', 'No planning words', 'True in another unit too'].forEach((t, i) => { const x = 0.6 + i * 4.13; s.addShape(p.ShapeType.roundRect, { x, y: 5.6, w: 3.8, h: 0.75, rectRadius: 0.35, fill: { color: ACC[[0, 3, 4][i]] }, line: { color: C.text1, width: 1.5 }, objectName: 'Check ' + (i + 1) }); T(s, t, { x, y: 5.6, w: 3.8, h: 0.75, fontSize: 19, bold: true, align: 'center', valign: 'middle' }); });

/* 9 */
s = S('Title only', 'Next step', 'One small step for each team', 'TIME: 2 minutes.\n\nAsk each department to name the unit and the person before they leave.\n\nSay: That is all we need this term. Please do not rewrite rubrics or planners yet. The wording is not final, so the work could be wasted.\n\nChange the dates on this slide to fit our calendar.');
[['1', 'Pick one unit', 'Choose one that you will teach soon.'], ['2', 'Write a central idea', 'Put it next to the statement of inquiry. Keep both.'], ['3', 'Bring it back', 'Share it at our next team meeting.']].forEach((a, i) => { const y = 1.7 + i * 1.6; card(s, 0.6, y, 7.3, 1.3, ACC[i], 'Step ' + a[0]); s.addShape(p.ShapeType.ellipse, { x: 0.85, y: y + 0.22, w: 0.86, h: 0.86, fill: { color: ACC[i] }, line: { color: C.text1, width: 1.5 }, objectName: 'Number ' + a[0] }); T(s, a[0], { x: 0.85, y: y + 0.22, w: 0.86, h: 0.86, fontSize: 28, bold: true, align: 'center', valign: 'middle' }); T(s, a[1], { x: 2.0, y: y + 0.2, w: 5.7, h: 0.45, fontSize: 23, bold: true }); T(s, a[2], { x: 2.0, y: y + 0.7, w: 5.7, h: 0.45, fontSize: 18 }); });
card(s, 8.5, 1.7, 4.2, 4.5, ACC[1], 'Not yet'); dot(s, 8.75, 1.95, 0.9, ACC[1], 'stopwatch'); T(s, 'Not yet', { x: 9.85, y: 1.95, w: 2.6, h: 0.9, fontSize: 26, bold: true, valign: 'middle' });
T(s, ['New rubrics', 'New unit planners', 'MYP Themes on every unit'].map((t, k) => ({ text: t, options: { breakLine: k < 2, paraSpaceAfter: 12 } })), { x: 8.8, y: 3.15, w: 3.6, h: 2.2, fontSize: 21 });

/* 10 */
s = S('Title only', 'Next step', 'What we do not know yet', 'TIME: questions, if there is time.\n\nIt is fine to say "we do not know yet". Write new questions on the board and give them to the coordinator.\n\nSources:\n' + Object.values(D.sources).map(x => x.name + ': ' + x.url).join('\n') + '\n\nThis deck is free to use and change (CC BY-SA). Made by LearnLattice. It is not an IB document and the IB has not endorsed it.');
[['student', 'How will students who are already in MYP 4 or 5 move over?'], ['puzzle', 'Which concepts will be on each subject\u2019s list?'], ['rubric', 'What will the new criteria say, word for word?']].forEach((a, i) => { const y = 1.7 + i * 1.2; dot(s, 0.6, y, 0.95, ACC[i + 1], a[0]); T(s, a[1], { x: 1.85, y, w: 10.8, h: 0.95, fontSize: 23, bold: true, valign: 'middle' }); });
card(s, 0.6, 5.35, 12.1, 1.35, ACC[0], 'Sources');
T(s, [{ text: 'Where this comes from  ', options: { bold: true, breakLine: true } }].concat(Object.values(D.sources).map((x, k) => ({ text: x.name, options: { hyperlink: { url: x.url }, color: C.hyperlink || THEME.colors.hlink, breakLine: k < 1 } }))), { x: 0.9, y: 5.5, w: 6.6, h: 1.05, fontSize: 16 });
T(s, 'Check the dates in the IB Transition Guide if you have a myIB login.', { x: 7.7, y: 5.5, w: 4.7, h: 1.05, fontSize: 18, bold: true, valign: 'middle' });

p.writeFile({ fileName: OUT }).then(async () => { if (process.env.APPLY_THEME) await require(process.env.APPLY_THEME).applyTheme(OUT, THEME); console.log('wrote', OUT); }).catch(e => { console.error(e); process.exit(1); });
