---
title: "Index Laws Explained (Grades 8–9)"
date: 2026-01-27
lastmod: 2026-12-06
description: "Why is 2³ × 2⁴ equal to 2⁷ and not 2¹²? Animated blocks show where every index law comes from, including zero and negative indices, then four worked examples, the three classic mistakes and a five-question self-check with answers."
subjects:
  - "Mathematics"
year_levels:
  - "Grade 8"
  - "Grade 9"
  - "MYP Year 3"
  - "MYP Year 4"
math_topic: "Algebra"
resource_types:
  - "Explainer"
tags:
  - "Criterion A"
  - "Algebra"
  - "Index Laws"
  - "Indices"
  - "EAL Friendly"
reasoning_branch: "Numerical and abstract reasoning"
key-concepts:
  - "Relationships"
related_concepts:
  - "Generalisation"
  - "Simplification"
global-contexts:
  - "Scientific and Technical Innovation"
statement_of_inquiry: "Spotting the pattern in repeated multiplication lets us write general rules that make large calculations simple."
difficulty: "meeting"
duration: "1 lesson"
math: false
interactive: false
hook: "Is 2³ × 2⁴ equal to 2⁷ or 2¹²? Write out the 2s and count them, and every index law stops being a rule to remember."
warmup: "Work out 2 × 2 × 2 × 2 × 2 × 2 × 2 in your head. Now work out 2³ and 2⁴ and multiply them. What do you notice?"
teacher_moves:
  - title: "Write it out long before you shorten it"
    description: "For the first few questions, insist students write every power as repeated multiplication (a × a × a) and count. The laws then come from the class, not from the board, and students can rebuild a law they forget."
  - title: "Check with a small number"
    description: "Every example ends with a check using 2 or 3 in place of the letter. A calculator check catches the two big slips (multiplying the indices, multiplying the bases) in seconds."
seo_title: "Index Laws Explained (Grades 8–9) | LearnLattice"
seo_description: "See where the index laws come from with animated blocks, then four worked examples with zero and negative indices, the classic mistakes and a self-check."
---

## The hook

<div class="xe-hook">
<p class="xe-hook-q">Your teacher writes 2<sup>3</sup> × 2<sup>4</sup> on the board and asks the class to write it as a single power of 2. Two answers come back.</p>
<div class="xe-hook-kids">
<p class="xe-kid"><b>Amira writes</b><span>2<sup>12</sup></span></p>
<p class="xe-kid"><b>Ben writes</b><span>2<sup>7</sup></span></p>
</div>
<p>Who is right? Work it out. 2<sup>3</sup> = 8 and 2<sup>4</sup> = 16, so 2<sup>3</sup> × 2<sup>4</sup> = 8 × 16 = 128. Ben's 2<sup>7</sup> is 128. Amira's 2<sup>12</sup> is 4096, far too big. So Ben is right. But <strong>why</strong> do you add the 3 and the 4? Count the 2s: (2 × 2 × 2) × (2 × 2 × 2 × 2) is seven 2s multiplied together.</p>
</div>

## See it: index blocks

{{< explainer-visual visual="index-laws" >}}

A power is a short way to write repeated multiplication: a<sup>3</sup> means a × a × a. Every index law is just counting how many a's are multiplied together. When you **multiply**, the a's join up, so you add. When you **divide**, a's on the bottom cancel a's on top, so you subtract.

<div class="x1-laws">
<div class="x1-law x1-law--1"><i>Multiply</i><b>a<sup>m</sup> × a<sup>n</sup> = a<sup>m+n</sup></b><span>add the indices</span></div>
<div class="x1-law x1-law--2"><i>Divide</i><b>a<sup>m</sup> ÷ a<sup>n</sup> = a<sup>m−n</sup></b><span>subtract the indices</span></div>
<div class="x1-law x1-law--3"><i>Power of a power</i><b>(a<sup>m</sup>)<sup>n</sup> = a<sup>mn</sup></b><span>multiply the indices</span></div>
<div class="x1-law x1-law--4"><i>Zero index</i><b>a<sup>0</sup> = 1</b><span>for any a that is not 0</span></div>
<div class="x1-law x1-law--5"><i>Negative index</i><b>a<sup>−n</sup> = 1 ÷ a<sup>n</sup></b><span>one over the power</span></div>
</div>

<div class="xe-rule"><span class="xe-rule-icon">=</span><p><strong>The rule:</strong> the laws only work when the <strong>bases are the same</strong>. 2<sup>3</sup> × 2<sup>4</sup> can be simplified; 2<sup>3</sup> × 5<sup>4</sup> cannot. Numbers in front (coefficients) are multiplied or divided as normal.</p></div>

Words to know: in 5<sup>3</sup>, the **base** is 5 and the **index** is 3 (also called the power or exponent; the plural of index is **indices**). 5<sup>3</sup> is read "5 to the power 3" and means 5 × 5 × 5 = 125. A **coefficient** is the number in front of a letter, like the 12 in 12x<sup>8</sup>.

### Why a<sup>0</sup> = 1 and a<sup>−1</sup> = ½: follow the pattern

Each step to the right divides by 2, and the index goes down by 1. The pattern does not stop at 2<sup>1</sup>.

<div class="x1-halve" role="img" aria-label="Powers of 2 going down: 2 cubed is 8, 2 squared is 4, 2 to the 1 is 2, 2 to the 0 is 1, 2 to the minus 1 is one half, 2 to the minus 2 is one quarter, 2 to the minus 3 is one eighth. Each step divides by 2.">
<div class="x1-h"><b>2<sup>3</sup></b><span>8</span></div>
<div class="x1-h"><b>2<sup>2</sup></b><span>4</span></div>
<div class="x1-h"><b>2<sup>1</sup></b><span>2</span></div>
<div class="x1-h x1-h--zero"><b>2<sup>0</sup></b><span>1</span></div>
<div class="x1-h x1-h--neg"><b>2<sup>−1</sup></b><span>½</span></div>
<div class="x1-h x1-h--neg"><b>2<sup>−2</sup></b><span>¼</span></div>
<div class="x1-h x1-h--neg"><b>2<sup>−3</sup></b><span>⅛</span></div>
</div>

So 2<sup>0</sup> = 1 and 2<sup>−3</sup> = 1 ÷ 2<sup>3</sup> = ⅛ = 0.125. A negative index makes a small positive number, never a negative one.

## Worked examples

Each example shows the working on the left: the <span class="xe-c1">first index</span>, the <span class="xe-c2">second index</span> and the <span class="xe-cf">coefficients</span> are colour coded. Each one ends with a check using a number.

<div class="xe-ex xe-ex--1">
<div class="xe-ex-head"><span class="xe-ex-num">Example 1</span><span class="xe-ex-tag">Multiply: add</span><p class="xe-ex-q">Simplify 5<sup>4</sup> × 5<sup>3</sup></p></div>
<div class="xe-ex-body">
<div class="x1-chips" aria-hidden="true"><span class="x1-chip x1-chip--1">5</span><span class="x1-chip x1-chip--1">5</span><span class="x1-chip x1-chip--1">5</span><span class="x1-chip x1-chip--1">5</span><span class="x1-chip x1-chip--2">5</span><span class="x1-chip x1-chip--2">5</span><span class="x1-chip x1-chip--2">5</span><em>seven 5s</em></div>
<ol class="xe-steps">
<li>The bases are the same (both 5), so the law works.</li>
<li>Multiply, so add the indices: <span class="xe-c1">4</span> + <span class="xe-c2">3</span> = 7.</li>
<li>Keep the base. Do not multiply the 5s together.</li>
</ol>
</div>
<p class="xe-ans">So 5<sup>4</sup> × 5<sup>3</sup> = 5<sup>7</sup></p>
<p class="xe-check"><strong>Check:</strong> 5<sup>4</sup> = 625 and 5<sup>3</sup> = 125, so 5<sup>4</sup> × 5<sup>3</sup> = 625 × 125 = 78125, and 5<sup>7</sup> = 78125. They match.</p>
</div>

<div class="xe-ex xe-ex--2">
<div class="xe-ex-head"><span class="xe-ex-num">Example 2</span><span class="xe-ex-tag">Divide with coefficients</span><p class="xe-ex-q">Simplify 12x<sup>8</sup> ÷ 4x<sup>3</sup></p></div>
<div class="xe-ex-body">
<div class="x1-work"><p><span class="xe-cf">12 ÷ 4</span> = <span class="xe-cf">3</span></p><p>x<sup class="xe-c1">8</sup> ÷ x<sup class="xe-c2">3</sup> = x<sup>5</sup></p></div>
<ol class="xe-steps">
<li>Deal with the numbers first: <span class="xe-cf">12</span> ÷ <span class="xe-cf">4</span> = <span class="xe-cf">3</span>. Coefficients are divided as normal.</li>
<li>Then the letters: divide, so subtract the indices: <span class="xe-c1">8</span> − <span class="xe-c2">3</span> = 5.</li>
</ol>
</div>
<p class="xe-ans">So 12x<sup>8</sup> ÷ 4x<sup>3</sup> = 3x<sup>5</sup></p>
<p class="xe-check"><strong>Check with x = 2:</strong> 12 × 2<sup>8</sup> = 12 × 256 = 3072 and 4 × 2<sup>3</sup> = 32, so 3072 ÷ 32 = 96. And 3 × 2<sup>5</sup> = 3 × 32 = 96. They match.</p>
</div>

<div class="xe-ex xe-ex--3">
<div class="xe-ex-head"><span class="xe-ex-num">Example 3</span><span class="xe-ex-tag">Power of a power</span><p class="xe-ex-q">Simplify (2y<sup>3</sup>)<sup>4</sup></p></div>
<div class="xe-ex-body">
<div class="x1-work"><p><span class="xe-cf">2</span><sup>4</sup> = <span class="xe-cf">16</span></p><p>(y<sup class="xe-c1">3</sup>)<sup class="xe-c2">4</sup> = y<sup>12</sup></p></div>
<ol class="xe-steps">
<li>The power 4 applies to <strong>everything</strong> in the bracket: the 2 and the y<sup>3</sup>.</li>
<li>The number: <span class="xe-cf">2</span><sup>4</sup> = 2 × 2 × 2 × 2 = <span class="xe-cf">16</span>.</li>
<li>The letter: power of a power, so multiply: <span class="xe-c1">3</span> × <span class="xe-c2">4</span> = 12.</li>
</ol>
</div>
<p class="xe-ans">So (2y<sup>3</sup>)<sup>4</sup> = 16y<sup>12</sup></p>
<p class="xe-check"><strong>Check with y = 2:</strong> 2 × 2<sup>3</sup> = 16, and 16<sup>4</sup> = 65536. And 16 × 2<sup>12</sup> = 16 × 4096 = 65536. They match.</p>
</div>

<div class="xe-ex xe-ex--4">
<div class="xe-ex-head"><span class="xe-ex-num">Example 4</span><span class="xe-ex-tag">Zero and negative indices</span><p class="xe-ex-q">Simplify (m<sup>6</sup> × m<sup>2</sup>) ÷ m<sup>10</sup>, then write it with a positive index</p></div>
<div class="xe-ex-body">
<div class="x1-work"><p><span class="xe-c1">6</span> + <span class="xe-c1">2</span> = 8</p><p>8 − <span class="xe-c2">10</span> = −2</p></div>
<ol class="xe-steps">
<li>The top first: m<sup><span class="xe-c1">6</span></sup> × m<sup><span class="xe-c1">2</span></sup> = m<sup>8</sup>.</li>
<li>Then divide: m<sup>8</sup> ÷ m<sup><span class="xe-c2">10</span></sup> = m<sup>8 − 10</sup> = m<sup>−2</sup>.</li>
<li>A negative index means one over: m<sup>−2</sup> = 1 ÷ m<sup>2</sup>. In the blocks, 8 m's on top cancel 8 of the 10 underneath, leaving 2 on the bottom.</li>
</ol>
</div>
<p class="xe-ans">So (m<sup>6</sup> × m<sup>2</sup>) ÷ m<sup>10</sup> = m<sup>−2</sup> = 1/m<sup>2</sup></p>
<p class="xe-check"><strong>Check with m = 2:</strong> 2<sup>6</sup> × 2<sup>2</sup> = 64 × 4 = 256, and 256 ÷ 2<sup>10</sup> = 256 ÷ 1024 = 0.25. And 1 ÷ 2<sup>2</sup> = 1 ÷ 4 = 0.25. They match.</p>
</div>

**Where the zero index turns up.** Any power with index 0 is 1, so 7<sup>0</sup> = 1, 1000<sup>0</sup> = 1 and (3x)<sup>0</sup> = 1. Scientists use the negative indices every day: a millimetre is 10<sup>−3</sup> m, which is 1 ÷ 1000 of a metre. That is the start of [standard form](/resources/understand-standard-form/).

## Common mistakes and why they happen

<div class="xe-mis">
<div class="xe-m">
<h3>1. Multiplying the indices instead of adding</h3>
<div class="xe-m-pair"><p class="xe-wrong"><b>Wrong</b>x<sup>3</sup> × x<sup>4</sup> = x<sup>12</sup></p><p class="xe-right"><b>Right</b>x<sup>3</sup> × x<sup>4</sup> = x<sup>7</sup></p></div>
<p class="xe-why"><strong>Why it happens:</strong> you see a multiplication sign and multiply everything in sight. But the × is between the powers, not between the indices. Three x's and four more x's make seven x's.</p>
<p class="xe-fix"><strong>Fix:</strong> write it out once: (x × x × x) × (x × x × x × x). Check with x = 2: 2<sup>3</sup> × 2<sup>4</sup> = 8 × 16 = 128 = 2<sup>7</sup>, but 2<sup>12</sup> = 4096.</p>
</div>
<div class="xe-m">
<h3>2. Multiplying the bases</h3>
<div class="xe-m-pair"><p class="xe-wrong"><b>Wrong</b>2<sup>3</sup> × 2<sup>4</sup> = 4<sup>7</sup></p><p class="xe-right"><b>Right</b>2<sup>3</sup> × 2<sup>4</sup> = 2<sup>7</sup></p></div>
<p class="xe-why"><strong>Why it happens:</strong> it looks like you should multiply the two 2s. But there are seven 2s multiplied together, not seven 4s. The base stays the same.</p>
<p class="xe-fix"><strong>Fix:</strong> say it out loud: "seven twos". Check: 2<sup>7</sup> = 128, but 4<sup>7</sup> = 16384, which is 128 times too big.</p>
</div>
<div class="xe-m">
<h3>3. Thinking a negative index makes a negative number</h3>
<div class="xe-m-pair"><p class="xe-wrong"><b>Wrong</b>2<sup>−3</sup> = −8</p><p class="xe-right"><b>Right</b>2<sup>−3</sup> = 1 ÷ 2<sup>3</sup> = ⅛ = 0.125</p></div>
<p class="xe-why"><strong>Why it happens:</strong> the minus sign looks like it belongs to the answer. It does not: it tells you to divide instead of multiply. (A similar slip is a<sup>0</sup> = 0. The pattern gives 1.)</p>
<p class="xe-fix"><strong>Fix:</strong> carry on the halving pattern: 2<sup>1</sup> = 2, 2<sup>0</sup> = 1, 2<sup>−1</sup> = ½, 2<sup>−2</sup> = ¼, 2<sup>−3</sup> = ⅛. A positive base to any power is always positive.</p>
</div>
</div>

## Self-check

Simplify each one. Try all five before you open the answers. Each answer shows a quick check with a number.

<ol class="xe-quiz">
<li><span class="xe-qq">7<sup>5</sup> × 7<sup>2</sup></span><details><summary>Show answer</summary><p>7<sup>7</sup><small>Check: 16807 × 49 = 823543, and 7<sup>7</sup> = 823543.</small></p></details></li>
<li><span class="xe-qq">y<sup>9</sup> ÷ y<sup>4</sup></span><details><summary>Show answer</summary><p>y<sup>5</sup><small>Check y = 2: 512 ÷ 16 = 32, and 2<sup>5</sup> = 32.</small></p></details></li>
<li><span class="xe-qq">(x<sup>3</sup>)<sup>5</sup></span><details><summary>Show answer</summary><p>x<sup>15</sup><small>Check x = 2: 8<sup>5</sup> = 32768, and 2<sup>15</sup> = 32768.</small></p></details></li>
<li><span class="xe-qq">(3p<sup>2</sup>)<sup>3</sup></span><details><summary>Show answer</summary><p>27p<sup>6</sup><small>The 3 is cubed too: 3<sup>3</sup> = 27. Check p = 2: 12<sup>3</sup> = 1728, and 27 × 64 = 1728.</small></p></details></li>
<li><span class="xe-qq">5<sup>−2</sup> as a fraction and a decimal</span><details><summary>Show answer</summary><p>1/25 = 0.04<small>5<sup>−2</sup> = 1 ÷ 5<sup>2</sup> = 1 ÷ 25. Check: 0.04 × 25 = 1.</small></p></details></li>
</ol>

Got all five? You are ready to use powers of ten in standard form. Missed one? Find the matching example or mistake above and try again.

## Practise and go further

<div class="xe-next">
<a class="xe-card xe-card--main" href="/resources/understand-standard-form/"><i>Next idea</i><b>Standard form explained</b><span>Index laws with powers of ten: write and calculate with huge and tiny numbers, from atoms to galaxies.</span></a>
<a class="xe-card" href="/resources/the-power-of-doubling/"><i>Use it</i><b>The Power of Doubling</b><span>A penny that doubles every day for 30 days: powers of 2 grow faster than anyone expects.</span></a>
<a class="xe-card" href="/worksheets/algebra/simplifying-expressions/"><i>Practise</i><b>Simplifying expressions worksheet generator</b><span>Collect like terms before you combine powers, with answer keys.</span></a>
<a class="xe-card" href="/worksheets/algebra/substitution/"><i>Practise</i><b>Substitution worksheet generator</b><span>Put numbers into expressions with powers, the same move as every check on this page.</span></a>
<a class="xe-card" href="/resources/understand-expanding-brackets/"><i>Revise</i><b>Expanding brackets explained</b><span>The area model behind x(x + 7) = x<sup>2</sup> + 7x.</span></a>
</div>
