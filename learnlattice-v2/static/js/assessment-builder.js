/* MYP Assessment Builder (rebuilt Dec 2026, ticket T01).
   - Criterion titles are bound to the subject (Mathematics and Sciences use different criteria).
   - Task prompts change with the MYP year band of the chosen grade.
   - Everything below the criterion titles is LearnLattice teacher clarification, written for this tool.
     It is NOT official IB descriptor wording: teachers must check it against their school's subject guide.
   - The student sheet and the teacher pack are separate exports; the student export never contains
     level labels, the rubric clarification or the marking guide.
   - A subject x criterion x band combination with no reviewed content is refused, never silently
     replaced by another subject's content.
   The pure function LLBuilder.build(spec) has no DOM access, so it can be tested in Node. */
(function (root) {
  'use strict';

  /* Official MYP criterion titles (MYP Mathematics guide; MYP Sciences guide). */
  var CRITERIA = {
    Mathematics: { A: 'Knowing and understanding', B: 'Investigating patterns', C: 'Communicating', D: 'Applying mathematics in real-life contexts' },
    Science: { A: 'Knowing and understanding', B: 'Inquiring and designing', C: 'Processing and evaluating', D: 'Reflecting on the impacts of science' }
  };
  var SUBJECT_LABEL = { Mathematics: 'MYP Mathematics', Science: 'MYP Sciences' };

  /* Grade -> MYP year. IB publishes descriptors for years 1, 3 and 5; schools decide how years 2 and 4 are
     interpreted. This tool uses the year 1 band for MYP 1-2, year 3 for MYP 3-4 and year 5 for MYP 5. */
  var GRADES = { '6': { myp: 1, band: 1 }, '7': { myp: 2, band: 1 }, '8': { myp: 3, band: 3 }, '9': { myp: 4, band: 3 }, '10': { myp: 5, band: 5 } };

  /* Prompts: [level 3-4, level 5-6, level 7-8]. t = student-facing task, s = what a response at that level shows (teacher clarification).
     low = what a 1-2 response typically shows. */
  var P = {
    Science: {
      A: {
        low: 'Names one or two scientific ideas but they are not linked to the scenario, or are incorrect.',
        1: [
          { t: 'Outline the scientific ideas in the scenario. Name at least three key terms and say where each one shows up in the scenario.', s: 'Outlines relevant scientific ideas with some correct terms.' },
          { t: 'Use your scientific knowledge to solve a problem from the scenario. Use its numbers or observations and explain each step.', s: 'Applies scientific knowledge to solve a problem in a familiar situation.' },
          { t: 'Use the information in the scenario to make a judgement. Say which information your judgement is based on and why.', s: 'Interprets information to make a judgement, saying what it is based on.' }],
        3: [
          { t: 'Describe the scientific ideas in the scenario, using correct scientific terms.', s: 'Describes scientific knowledge accurately with correct terms.' },
          { t: 'Apply scientific knowledge and understanding to solve problems from the scenario, including one that changes a condition you have not met before.', s: 'Applies knowledge to solve problems in familiar and unfamiliar situations.' },
          { t: 'Analyse the information in the scenario to make a scientifically supported judgement.', s: 'Analyses information to make a scientifically supported judgement.' }],
        5: [
          { t: 'Explain the scientific ideas in the scenario, using correct and precise scientific language.', s: 'Explains scientific knowledge precisely.' },
          { t: 'Apply scientific knowledge and understanding to solve problems from the scenario in familiar and unfamiliar situations, showing your reasoning.', s: 'Applies knowledge to solve unfamiliar problems with clear reasoning.' },
          { t: 'Analyse and evaluate the information in the scenario, including its limitations, to make a scientifically supported judgement.', s: 'Analyses and evaluates information, including limitations, to support a judgement.' }]
      },
      B: {
        low: 'States a question or prediction, but variables are missing or confused and there is no workable method.',
        1: [
          { t: 'State the problem: what do you want to find out? Write it as a question you could test.', s: 'States a problem or question that can be tested.' },
          { t: 'Write a prediction and say why you think it will happen. Name the variable you will change, the variable you will measure, and at least one variable you will keep the same.', s: 'Outlines a prediction with a reason and identifies the variables to change, measure and keep the same.' },
          { t: 'Plan a safe, step-by-step method that someone else could follow. List the equipment and show how you will record your results.', s: 'Designs a safe, complete method that someone else could follow, with a way to record results.' }],
        3: [
          { t: 'Explain the problem in the scenario and write a testable research question.', s: 'Explains the problem and writes a testable research question.' },
          { t: 'Write a testable hypothesis and explain it using scientific reasoning. Identify the independent, dependent and control variables, and explain how you will change, measure or control each one.', s: 'Gives a testable hypothesis explained with scientific reasoning, and explains how each variable is manipulated, measured or controlled.' },
          { t: 'Design a logical, complete and safe method. Explain how it will collect enough data to test your hypothesis (range, number of values and repeats).', s: 'Designs a logical, complete and safe method and explains how it collects sufficient data.' }],
        5: [
          { t: 'Explain the problem and formulate a focused, testable research question.', s: 'Explains the problem and formulates a focused, testable research question.' },
          { t: 'Formulate a testable hypothesis and explain it using correct scientific reasoning. Explain how each variable will be manipulated, measured or controlled.', s: 'Formulates and explains a hypothesis with correct scientific reasoning; variables fully explained.' },
          { t: 'Design a logical, complete and safe method that collects sufficient, relevant data. Justify your range, intervals and repeats, and explain how you will manage safety, ethical and environmental issues.', s: 'Designs and justifies a method that collects sufficient, relevant data and addresses safety and ethics.' }]
      },
      C: {
        low: 'Records some data but it is incomplete or unorganised, with little or no interpretation.',
        1: [
          { t: 'Present the data in a table with headings and units.', s: 'Presents data in a table with headings and units.' },
          { t: 'Describe the pattern in the data, explain it using science, and discuss whether your prediction was valid based on the results.', s: 'Outlines the results with scientific reasoning and discusses the validity of the prediction.' },
          { t: 'Discuss how far you can trust your method (its validity), then describe one way to improve it and one way to extend it.', s: 'Discusses the validity of the method and describes an improvement and an extension.' }],
        3: [
          { t: 'Present the collected data and any transformed data (for example averages) in a table and an appropriate graph.', s: 'Presents collected and transformed data correctly in a table and graph.' },
          { t: 'Interpret the data and explain the results using scientific reasoning. Discuss the validity of your hypothesis based on the outcome.', s: 'Interprets data and explains results with scientific reasoning; discusses the validity of the hypothesis.' },
          { t: 'Discuss the validity of the method (sources of error, how reliable the repeats were) and explain improvements or extensions.', s: 'Discusses the validity of the method and explains improvements or extensions.' }],
        5: [
          { t: 'Present the collected data and correctly transformed data in an appropriate table and graph.', s: 'Presents collected and correctly transformed data.' },
          { t: 'Interpret the data and explain the results using correct scientific reasoning. Evaluate the validity of the hypothesis based on the outcome.', s: 'Interprets data with correct reasoning and evaluates the hypothesis.' },
          { t: 'Evaluate the validity of the method and explain specific improvements or extensions, justifying each one.', s: 'Evaluates the method and justifies specific improvements or extensions.' }]
      },
      D: {
        low: 'Mentions the science or an effect of it, with little explanation and no sources.',
        1: [
          { t: 'Summarise how science is used to address the problem or issue in the scenario.', s: 'Summarises how science is used to address the issue.' },
          { t: 'Describe one benefit and one problem caused by this use of science. Think about people, money or the environment.', s: 'Describes at least one benefit and one problem of this use of science.' },
          { t: 'Use scientific words correctly and list where you found your information.', s: 'Uses scientific language correctly and lists sources.' }],
        3: [
          { t: 'Describe the ways science is used to address the problem in the scenario.', s: 'Describes ways science is applied to address the problem.' },
          { t: 'Discuss the implications of using science this way, considering at least two factors (moral, ethical, social, economic, political, cultural or environmental).', s: 'Discusses implications using at least two factors.' },
          { t: 'Communicate clearly using scientific language, and document your sources with a consistent referencing style. End with a supported conclusion.', s: 'Communicates clearly with scientific language, documents sources and reaches a supported conclusion.' }],
        5: [
          { t: 'Explain the ways science is applied to address the problem in the scenario.', s: 'Explains how science is applied to address the problem.' },
          { t: 'Discuss and evaluate the implications of this use of science, showing how different factors interact.', s: 'Discusses and evaluates implications, showing how factors interact.' },
          { t: 'Apply scientific language effectively, document your sources completely, and justify your conclusion.', s: 'Uses scientific language effectively, documents sources completely, justifies the conclusion.' }]
      }
    },
    Mathematics: {
      A: {
        low: 'Attempts a calculation but selects the wrong mathematics or makes errors that stop a solution.',
        1: [
          { t: 'Select and use the mathematics you need to solve a simple problem from the scenario. Show your working.', s: 'Selects and applies mathematics to solve simple problems.' },
          { t: 'Solve a more challenging problem from the scenario, showing each step.', s: 'Solves more challenging problems in familiar situations.' },
          { t: 'Change one condition in the scenario and solve the new problem. Explain how your method had to change.', s: 'Solves problems in unfamiliar situations.' }],
        3: [
          { t: 'Select appropriate mathematics and apply it correctly to a problem from the scenario.', s: 'Selects appropriate mathematics and applies it correctly.' },
          { t: 'Solve a challenging problem from the scenario correctly, showing all steps.', s: 'Solves challenging problems correctly in familiar situations.' },
          { t: 'Solve a problem in an unfamiliar version of the scenario and explain your method.', s: 'Solves challenging problems in unfamiliar situations.' }],
        5: [
          { t: 'Select appropriate mathematics and apply it correctly in a variety of parts of the scenario.', s: 'Selects and applies mathematics correctly in a variety of contexts.' },
          { t: 'Solve challenging problems from the scenario correctly and efficiently.', s: 'Solves challenging problems correctly in a variety of contexts.' },
          { t: 'Solve an unfamiliar, multi-step version of the scenario and explain why your method works.', s: 'Solves unfamiliar multi-step problems and explains the method.' }]
      },
      B: {
        low: 'Collects a few values but no pattern is described.',
        1: [
          { t: 'Use a problem-solving technique (such as a table or a diagram) to look for a pattern in the scenario.', s: 'Applies a problem-solving technique to recognise a pattern.' },
          { t: 'Describe the pattern as a rule in words, using numbers from your table.', s: 'Describes the pattern as a rule in words.' },
          { t: 'Test your rule on a new case and say whether it works.', s: 'Tests the rule with a new case.' }],
        3: [
          { t: 'Select and apply problem-solving techniques to discover a pattern in the scenario. Organise your results in a table.', s: 'Selects and applies techniques to discover complex patterns.' },
          { t: 'Describe the pattern as a general rule (in words and as a formula) that is consistent with your findings.', s: 'Describes patterns as general rules consistent with findings.' },
          { t: 'Verify your rule with further cases, and justify why it works.', s: 'Verifies and justifies the general rule.' }],
        5: [
          { t: 'Select and apply mathematical problem-solving techniques to discover complex patterns in the scenario.', s: 'Selects and applies techniques to discover complex patterns.' },
          { t: 'Describe the patterns as general rules consistent with your findings, using algebra.', s: 'Describes patterns as general rules using algebra.' },
          { t: 'Prove, or verify and justify, your general rule.', s: 'Proves, or verifies and justifies, the general rule.' }]
      },
      C: {
        low: 'Shows some working, but it is hard to follow and uses little mathematical language.',
        1: [
          { t: 'Show your working for the key calculations, using correct mathematical words and symbols.', s: 'Uses mathematical language and notation.' },
          { t: 'Show the same information in two different forms, such as a table and a graph.', s: 'Uses different forms of representation.' },
          { t: 'Organise your work in a clear order so someone else can follow your thinking.', s: 'Organises work so it can be followed.' }],
        3: [
          { t: 'Use appropriate mathematical language and notation in your working and explanations.', s: 'Uses appropriate language and notation.' },
          { t: 'Present your analysis using at least two forms (table, graph, diagram or equation) and move between them in your explanation.', s: 'Uses and moves between different forms of representation.' },
          { t: 'Communicate a complete, coherent line of reasoning, organised logically.', s: 'Communicates complete, coherent lines of reasoning.' }],
        5: [
          { t: 'Use appropriate mathematical language and notation consistently and accurately.', s: 'Uses language and notation consistently and accurately.' },
          { t: 'Use appropriate forms of representation and move between them effectively.', s: 'Moves between representations effectively.' },
          { t: 'Communicate complete, coherent and concise lines of reasoning, and organise information in a logical structure.', s: 'Communicates complete, coherent and concise reasoning.' }]
      },
      D: {
        low: 'Identifies some numbers in the scenario but the calculation does not lead to a usable answer.',
        1: [
          { t: 'Identify the parts of the scenario that matter mathematically and do the key calculations, with units.', s: 'Identifies relevant elements and performs key calculations.' },
          { t: 'Choose a mathematical strategy to find a solution to the real problem, and use it.', s: 'Selects and applies mathematical strategies to reach a solution.' },
          { t: 'Describe how accurate your answer is, and whether it makes sense in the real situation.', s: 'Describes the degree of accuracy and whether the solution makes sense.' }],
        3: [
          { t: 'Identify the relevant elements of the scenario and represent them mathematically.', s: 'Identifies relevant elements of authentic real-life situations.' },
          { t: 'Select appropriate strategies and apply them to reach a valid solution to the real problem.', s: 'Selects and applies strategies to reach a valid solution.' },
          { t: 'Explain the degree of accuracy of your solution and whether it makes sense in the real situation.', s: 'Explains accuracy and whether the solution makes sense.' }],
        5: [
          { t: 'Identify the relevant elements of the scenario and justify the mathematical model you choose.', s: 'Identifies relevant elements and justifies the model.' },
          { t: 'Apply your strategies successfully to reach a valid solution, comparing at least two options where the scenario allows.', s: 'Applies strategies successfully to reach a valid solution.' },
          { t: 'Justify the degree of accuracy of your solution and whether it makes sense in the real situation, stating your assumptions.', s: 'Justifies accuracy and whether the solution makes sense, with assumptions.' }]
      }
    }
  };

  var FRAMES = {
    Science: {
      A: ['___ means ___. In this scenario it shows up when ___.', 'Using ___, I worked out that ___.', 'The most reliable information is ___ because ___.'],
      B: ['My question is: how does ___ affect ___?', 'I predict that ___ because ___.', 'I will change ___, measure ___ using ___, and keep ___ the same by ___.'],
      C: ['The graph shows that as ___ increases, ___ ___.', 'This supports / does not support my hypothesis because ___.', 'One source of error was ___. To improve, I would ___.'],
      D: ['Science is used to ___ by ___.', 'One benefit is ___ for ___. One concern is ___ because ___.', 'According to ___ (source), ___.']
    },
    Mathematics: {
      A: ['The mathematics I need is ___ because ___.', 'First I ___, then I ___.', 'If ___ changed to ___, my method would change because ___.'],
      B: ['As ___ increases by ___, ___ changes by ___.', 'My rule is: ___. As a formula: ___.', 'I tested my rule with ___ and it gave ___.'],
      C: ['Table/Figure ___ shows that ___.', 'I chose a ___ because ___.', 'So the answer is ___, which tells us ___.'],
      D: ['The important numbers are ___ because ___.', 'Option ___ gives ___ while option ___ gives ___.', 'My answer makes sense because ___. I assumed ___.']
    }
  };

  var CHECKS = {
    Science: {
      A: ['I used correct scientific terms', 'I used numbers or observations from the scenario', 'I explained each step', 'I said what my judgement is based on'],
      B: ['My question can be tested', 'I gave a reason for my prediction or hypothesis', 'I named the variable I change, the one I measure and the ones I control', 'My method is safe and someone else could follow it', 'I said how much data I will collect'],
      C: ['My table has headings and units', 'My graph has a title, labelled axes and units', 'I said whether the hypothesis was supported', 'I suggested improvements and explained why'],
      D: ['I explained how science is used here', 'I gave benefits and problems', 'I used scientific words correctly', 'I listed my sources']
    },
    Mathematics: {
      A: ['I chose the right mathematics', 'I showed every step', 'My answers have units', 'I checked my answer'],
      B: ['My results are in a table', 'I described the pattern with numbers', 'I wrote a general rule', 'I tested or justified my rule'],
      C: ['I used correct symbols and words', 'I used more than one representation', 'My work is in a logical order', 'Someone else could follow my reasoning'],
      D: ['I used the real numbers from the scenario', 'I chose and used a strategy', 'I checked my answer makes sense', 'I stated my assumptions']
    }
  };

  var CORE_VOCAB = {
    Science: { A: ['explain', 'apply', 'judgement'], B: ['research question', 'hypothesis', 'independent variable', 'dependent variable', 'control variable'], C: ['data', 'trend', 'hypothesis', 'validity', 'improvement'], D: ['application', 'implication', 'benefit', 'source'] },
    Mathematics: { A: ['calculate', 'method', 'solution'], B: ['pattern', 'term', 'general rule', 'verify'], C: ['notation', 'representation', 'reasoning'], D: ['model', 'strategy', 'accuracy', 'assumption'] }
  };
  var TOPIC_VOCAB = { plant: ['photosynthesis', 'growth'], light: ['light intensity'], seed: ['germination'], area: ['area', 'perimeter'], volume: ['volume', 'capacity'], density: ['density', 'mass'], percent: ['percentage', 'multiplier'], fraction: ['numerator', 'denominator'], linear: ['gradient', 'intercept'], ratio: ['ratio', 'proportion'], sequence: ['term', 'common difference'], probab: ['probability', 'outcome'], force: ['force', 'newton (N)'], energy: ['energy transfer', 'kinetic'], cell: ['cell', 'nucleus'], ecosys: ['ecosystem', 'producer'], wave: ['frequency', 'amplitude'], react: ['reactant', 'product'], separat: ['filtration', 'evaporation'], dissolv: ['solute', 'solvent'], circuit: ['current', 'voltage'] };

  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function strip(h) { return String(h).replace(/<[^>]+>/g, ''); }

  function build(spec) {
    var su = spec.subject, cr = spec.criterion, gr = String(spec.grade || '');
    if (!CRITERIA[su]) return { error: 'Choose Mathematics or Science.' };
    if (!CRITERIA[su][cr]) return { error: 'Choose a criterion A to D.' };
    var g = GRADES[gr]; if (!g) return { error: 'Grade ' + esc(gr) + ' is not supported. Choose a grade from 6 to 10 (MYP years 1 to 5).' };
    var crit = P[su] && P[su][cr], qs = crit && crit[g.band];
    if (!qs || qs.length !== 3) return { error: 'This combination (' + SUBJECT_LABEL[su] + ', Criterion ' + cr + ', MYP year ' + g.myp + ') has no reviewed prompts yet, so the builder will not generate it. Nothing from another subject has been substituted.' };
    var title = CRITERIA[su][cr], topic = esc(spec.topic || ''), scen = esc(spec.context || ''), notes = esc(spec.notes || '');
    var tl = (String(spec.topic || '') + ' ' + String(spec.context || '')).toLowerCase(), extra = [];
    Object.keys(TOPIC_VOCAB).forEach(function (k) { if (tl.indexOf(k) >= 0) extra = extra.concat(TOPIC_VOCAB[k]); });
    var vocab = CORE_VOCAB[su][cr].concat(extra.slice(0, 3));
    var bandNote = 'Grade ' + gr + ' is MYP year ' + g.myp + '. IB publishes descriptors for years 1, 3 and 5, and each school decides how years 2 and 4 are interpreted. This tool uses the year ' + g.band + ' band' + (g.myp !== g.band ? ' for MYP year ' + g.myp : '') + ': check that this matches your school.';
    var CLAR = 'Prompts and level expectations are LearnLattice teacher clarifications written for this tool, not official IB wording. Check them against the descriptors in your school\'s ' + (su === 'Science' ? 'MYP Sciences' : 'MYP Mathematics') + ' guide before using them for assessment.';
    var meta = 'Criterion ' + cr + ': ' + title + ' · ' + SUBJECT_LABEL[su] + ' · Grade ' + gr + ' (MYP year ' + g.myp + ') · ' + topic;
    var levels = ['3-4', '5-6', '7-8'], lcls = ['ab-l34', 'ab-l56', 'ab-l78'];

    /* teacher: task with level labels */
    var task = '<div class="ab-card"><h3>The scenario</h3><div class="ab-scenario">' + scen + '</div></div><div class="ab-card"><h3>Questions, with the level each one targets</h3><p class="ab-clar">' + CLAR + '</p>';
    qs.forEach(function (q, i) { task += '<div class="ab-q"><span class="ab-lvl ' + lcls[i] + '">Level ' + levels[i] + '</span><p><strong>Q' + (i + 1) + '.</strong> ' + esc(q.t) + '</p></div>'; });
    task += '<p class="ab-band">' + bandNote + '</p></div>';

    /* teacher: rubric clarification */
    var rows = [['1-2', crit.low]].concat(qs.map(function (q, i) { return [levels[i], q.s]; }));
    var rubric = '<div class="ab-card"><h3>Criterion ' + cr + ': ' + title + '</h3><p class="ab-clar">' + CLAR + '</p><table class="ab-rtbl"><thead><tr><th style="width:62px">Level</th><th>What this task expects (LearnLattice clarification)</th></tr></thead><tbody>';
    rows.forEach(function (r) { rubric += '<tr><td class="rlv">' + r[0] + '</td><td>' + esc(r[1]) + '</td></tr>'; });
    rubric += '</tbody></table><p class="ab-band">' + bandNote + '</p></div>';

    /* teacher: marking guide (illustrative, clearly not real student work) */
    var guide = '<div class="ab-card"><h3>What responses at each level usually look like</h3><p class="ab-clar">These are descriptions written for calibration, not real student work. Mark a few real scripts independently, then compare them using the rubric tab.</p>';
    qs.forEach(function (q, i) { guide += '<div class="ab-sample"><span class="ab-lvl ' + lcls[i] + '">Level ' + levels[i] + '</span><div class="ab-sample-resp">' + esc(q.s) + '</div>' + (i < 2 ? '<div class="ab-sample-why"><em>To reach ' + levels[i + 1] + ':</em> ' + esc(qs[i + 1].s.charAt(0).toLowerCase() + qs[i + 1].s.slice(1)) + '</div>' : '<div class="ab-sample-why"><em>Below 3-4:</em> ' + esc(crit.low) + '</div>') + '</div>'; });
    guide += '</div><div class="ab-tip"><strong>Delivery:</strong> allow 5 minutes to read the scenario before writing. Offer the sentence frames to students who need them; they are on the student sheet.' + (notes ? '<br><strong>Your planning notes:</strong> ' + notes : '') + '</div>';

    /* student sheet: no levels, no rubric clarification, no marking guide */
    var sheet = '<div class="ab-sheet" data-audience="student"><div class="ab-sheet-hdr"><div class="s1">' + SUBJECT_LABEL[su] + ' · Criterion ' + cr + ': ' + title + '</div><div class="s2">' + topic + '</div><div class="s3">Grade ' + gr + ' · Name: _________________ · Date: _________________</div></div>' +
      '<div class="ab-sheet-sec"><h4>The scenario</h4><p class="ab-sheet-scen">' + scen + '</p></div><div class="ab-sheet-sec"><h4>Your tasks</h4>';
    qs.forEach(function (q, i) { sheet += '<div class="ab-sheet-task"><p><strong>' + (i + 1) + '.</strong> ' + esc(q.t) + '</p><div class="ab-sheet-write"></div></div>'; });
    sheet += '</div><div class="ab-sheet-sec"><h4>Key words</h4><p>' + esc(vocab.join(', ')) + '</p></div><div class="ab-sheet-sec"><h4>Sentence frames</h4>' + FRAMES[su][cr].map(function (f) { return '<div class="ab-sheet-frame">' + esc(f) + '</div>'; }).join('') + '</div>' +
      '<div class="ab-sheet-sec"><h4>Check before you hand in</h4><ul class="ab-sheet-checks">' + CHECKS[su][cr].map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul></div></div>';

    var teacherNotes = notes ? '<div class="ab-card ab-notes"><h3>Your planning notes</h3><p>' + notes + '</p></div>' : '';
    return {
      meta: meta, title: title, band: g.band, myp: g.myp, vocab: vocab,
      task: task, rubric: rubric, guide: guide, sheet: sheet,
      teacherPack: '<div class="ab-pack-hdr"><h2>Teacher pack</h2><p>' + meta + '</p></div>' + teacherNotes + task + rubric + guide,
      sheetText: strip(sheet.replace(/<\/(p|div|h4|li)>/g, '\n')).replace(/\n{2,}/g, '\n').trim(),
      prompts: qs.map(function (q) { return q.t; })
    };
  }

  var api = { build: build, CRITERIA: CRITERIA, GRADES: GRADES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.LLBuilder = api;

  /* ---------- page wiring ---------- */
  if (typeof document === 'undefined') return;
  var S = { cr: '', su: '', gr: '', topic: '', ctx: '', notes: '' }, last = null;
  function $(id) { return document.getElementById(id); }
  root.abPick = function (f, v) {
    S[f] = v;
    document.querySelectorAll('.ab-btn[data-f="' + f + '"]').forEach(function (b) { var on = b.getAttribute('data-v') === v; b.classList.toggle('sel', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    if (S.su && S.cr) { var t = $('abCritTitle'); if (t) t.textContent = 'Criterion ' + S.cr + ': ' + CRITERIA[S.su][S.cr]; }
    if (S.su) document.querySelectorAll('[data-crit-label]').forEach(function (b) { var k = b.getAttribute('data-crit-label'); b.querySelector('.ab-crit-name').textContent = CRITERIA[S.su][k]; });
    check();
  };
  function check() { var b = $('abGen'); if (b) b.disabled = !(S.cr && S.su && S.gr && S.topic && S.ctx); }
  root.abTab = function (n) { document.querySelectorAll('.ab-tab').forEach(function (t, i) { t.classList.toggle('active', i === n); t.setAttribute('aria-selected', i === n ? 'true' : 'false'); }); document.querySelectorAll('.ab-panel').forEach(function (p, i) { p.classList.toggle('active', i === n); }); };
  root.abGenerate = function () {
    var out = build({ subject: S.su, criterion: S.cr, grade: S.gr, topic: S.topic, context: S.ctx, notes: S.notes });
    var err = $('abError');
    if (out.error) { err.textContent = out.error; err.hidden = false; return; }
    err.hidden = true; last = out;
    $('abForm').style.display = 'none'; $('abOutput').style.display = 'block';
    $('abMeta').textContent = out.meta;
    $('abP0').innerHTML = out.task; $('abP1').innerHTML = out.rubric; $('abP2').innerHTML = out.sheet; $('abP3').innerHTML = out.guide;
    root.abTab(0);
  };
  root.abEdit = function () { $('abOutput').style.display = 'none'; $('abForm').style.display = 'block'; };
  function printPart(which) {
    if (!last) return;
    var area = $('abPrintArea');
    if (area.parentNode !== document.body) document.body.appendChild(area); /* must be a direct child of <body> for the print rule */
    area.innerHTML = which === 'teacher' ? last.teacherPack : last.sheet;
    area.setAttribute('data-audience', which);
    document.body.classList.add('ab-printing');
  }
  root.abPrint = function (which) { printPart(which); window.print(); };
  root.abCopy = function (which, btn) {
    if (!last) return;
    var d = document.createElement('div'); d.innerHTML = which === 'teacher' ? last.teacherPack : last.sheet;
    var text = which === 'teacher' ? d.innerText || d.textContent : last.sheetText;
    var done = function () { if (btn) { var o = btn.textContent; btn.textContent = 'Copied'; setTimeout(function () { btn.textContent = o; }, 1400); } };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, done); else done();
  };
  /* Ctrl+P / Cmd+P without choosing: print the student sheet, never the teacher material */
  window.addEventListener('beforeprint', function () { if (last && !document.body.classList.contains('ab-printing')) printPart('student'); });
  window.addEventListener('afterprint', function () { document.body.classList.remove('ab-printing'); var a = $('abPrintArea'); if (a) a.innerHTML = ''; });
  document.addEventListener('DOMContentLoaded', function () {
    ['abTopic', 'abCtx', 'abNotes'].forEach(function (id) { var el = $(id); if (el) el.addEventListener('input', function () { S[{ abTopic: 'topic', abCtx: 'ctx', abNotes: 'notes' }[id]] = el.value; check(); }); });
  });
})(typeof window !== 'undefined' ? window : this);
