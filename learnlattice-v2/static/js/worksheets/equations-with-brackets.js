/* Skill #4: equations with brackets (Grades 7–9). Bronze 3(x + 2) = 21, silver negatives and a second step after
 expanding (−2(x + 4) = 6, 2(x + 3) + 4 = 20), gold brackets on both sides and fraction answers (3(x + 1) = 2(x + 5)).
 Worked solutions: expand (the multiplier coloured), collect, balance moves in the solving-equations style, then a
 substitution check in the original equation. Exact fractions and the answer reader: LLWS.frac, LLWS.readSolution.
 Tests: tests/worksheets-equations-brackets.test.js */
(()=>{
'use strict';
var L=typeof module!=='undefined'&&module.exports?require('./engine.js'):window.LLWS;
var MI=L.MINUS,Fr=L.frac,ab=Math.abs,ONE=[1,1];
const {F,add,sub,mul,div,eq,Z,abs,val,neg}=Fr;
const sg=a=>a[0]<0?MI:'',I=v=>'<i>'+v+'</i>';
const fr=(t,b)=>`<span class="wse-fr"><span>${t}</span><span>${b}</span></span>`;
const nh=(a,h)=>a[1]===1||!h?Fr.text(a):sg(a)+fr(ab(a[0]),a[1]);
const join=t=>t.map((s,i)=>i?(s[0]===MI?' '+MI+' '+s.slice(1):' + '+s):s).join('');
const xt=(a,v,h)=>sg(a)+(eq(abs(a),ONE)?'':nh(abs(a),h))+(h?I(v):v); // a·x, sign included
const K=(k,h)=>h>1?`<span class="web-k">${k}</span>`:k; // the multiplier, coloured in worked solutions
// a side as printed: {k, a, b, c, d, o} = k(ax + b) + cx + d, o: the number first (20 − 3(x − 2))
function sideO(s,v,h){
  var t=[];
  if(s.k) t.push(sg([s.k])+K(ab(s.k),h)+'('+join([xt(F(s.a),v,h),Fr.text(F(s.b))])+')');
  if(s.c) t.push(xt(F(s.c),v,h));
  if(s.d||!t.length) t[s.o?'unshift':'push'](Fr.text(F(s.d)));
  return join(t);
}
// expanded, before collecting: k·ax, k·b, cx, d (in the printed order)
function terms(s){var t=[];if(s.k) t.push([s.k*s.a,1],[s.k*s.b,0]);if(s.c) t.push([s.c,1]);if(s.d) t[s.o?'unshift':'push']([s.d,0]);return t;}
const tOut=(t,v,h)=>t.length?join(t.map(u=>u[1]?xt(F(u[0]),v,h):Fr.text(F(u[0])))):'0';
const needCol=t=>t.filter(u=>u[1]).length>1||t.filter(u=>!u[1]).length>1;
const col=s=>({a: F(s.k*s.a+s.c),b: F(s.k*s.b+s.d),o: s.o});
// a collected side {a, b, o} with fractions (after the last division)
function lin(sd,v,h){var t=Z(sd.a)?[]:[xt(sd.a,v,h)];if(!Z(sd.b)||!t.length) t[sd.o?'unshift':'push'](nh(sd.b,h));return join(t);}
const eqW=(l,r)=>`<span class="ws-m wse-eq"><span class="wse-l">${l}</span> = <span class="wse-r">${r}</span></span>`;
const solveX=(l,r)=>div(sub(r.b,l.b),sub(l.a,r.a));

// balance moves, as in solving-equations: take the smaller letter term off, then the number, then divide
const OPS={sub: ['−','subtract',' from both sides'],add: ['+','add',' to both sides'],div: ['÷','divide both sides by','']};
function move(e,m){
  var f=s=>m.op==='div'?{a: div(s.a,m.n),b: div(s.b,m.n),o: s.o}:m.x?{a: (m.op==='sub'?sub:add)(s.a,m.n),b: s.b,o: s.o}:{a: s.a,b: (m.op==='sub'?sub:add)(s.b,m.n),o: s.o};
  return {l: f(e.l),r: f(e.r)};
}
function solve(e){
  var list=[],c=e,s,xl;
  const go=(op,n,x)=>{var m={op,n,x};c=move(c,m);list.push({m,e: c});};
  if(!Z(e.l.a)&&!Z(e.r.a)){s=val(e.l.a)>val(e.r.a)?e.r.a:e.l.a;go(s[0]>0?'sub':'add',abs(s),1);}
  xl=!Z(c.l.a);s=xl?c.l:c.r;
  if(!Z(s.b)) go(s.b[0]>0?'sub':'add',abs(s.b));
  s=(xl?c.l:c.r).a;
  if(!eq(s,ONE)) go('div',s);
  return {list,xl};
}
function words(m,v){var o=OPS[m.op],n=m.x?xt(m.n,v,1):nh(m.n,1);return {chip: o[0]+' '+(m.n[0]<0?'('+n+')':n),say: o[1]+' '+n+o[2]};}
const row=(c,h,x)=>Object.assign({k: 'eq',html: `<span class="wse-row wse-${c}">${h}</span>`},x);
const chip=(b,s)=>`<span class="wse-chip"><b>${b}</b> <small>${s}</small></span>`;
const xIs=(v,n)=>`<span class="ws-m wse-ans"><i>${v}</i> = ${n}</span>`;
const wrapN=(a,h)=>a[0]<0?'('+nh(a,h)+')':nh(a,h);
// substitution into the original side: "−2(−7 + 4) = −2 × (−3) = 6"
function subst(s,x,h){
  var X=nh(x,h),inner,t=[],u=[],vx=add(mul(F(s.a),x),F(s.b)),v=add(add(mul(F(s.k),vx),mul(F(s.c),x)),F(s.d));
  if(!s.k&&!s.c) return {t: nh(v,h),v};
  if(s.k){
    inner=join([(s.a===1?X:s.a+' × '+wrapN(x,h)),Fr.text(F(s.b))]);
    t.push(sg([s.k])+ab(s.k)+'('+inner+')');u.push(sg([s.k])+ab(s.k)+' × '+wrapN(vx,h));
  }
  if(s.c){var c=sg([s.c])+(ab(s.c)===1?wrapN(x,h):ab(s.c)+' × '+wrapN(x,h));t.push(c);u.push(s.k?nh(mul(F(s.c),x),h):c);}
  if(s.d){t[s.o?'unshift':'push'](Fr.text(F(s.d)));u[s.o?'unshift':'push'](Fr.text(F(s.d)));}
  var T=join(t),U=join(u);
  return {t: T+(U!==T&&(s.k||u.length>1)?' = '+U:'')+' = '+nh(v,h),v};
}
function steps(q){
  var e=q.e,v=q.v,x=q.answer,out=[row('first',eqW(sideO(e.l,v,1),sideO(e.r,v,1)))],ex=[],tl=terms(e.l),tr=terms(e.r);
  [e.l,e.r].forEach(s=>{if(s.k) ex.push(`${sg([s.k])+K(ab(s.k),2)} × ${s.a===1?I(v):s.a+I(v)} = ${xt(F(s.k*s.a),v,1)}`,`${sg([s.k])+K(ab(s.k),2)} × ${wrapN(F(s.b),1)} = ${Fr.text(F(s.k*s.b))}`);});
  var ks=[e.l.k,e.r.k].filter(k=>k);
  out.push(row('exp',chip('Expand',ks.length>1?'multiply each bracket out':'multiply every term inside the bracket by '+K(Fr.text(F(ks[0])),2)),{f: 'exp'}));
  out.push(row('mults',`<span class="web-mults ws-m">${ex.map(t=>'<span>'+t+'</span>').join('<span class="web-sep">, </span>')}</span>`,{f: 'mults'}));
  out.push(row('expd',eqW(tOut(tl,v,1),tOut(tr,v,1)),{f: 'expd',lit: {l: tl,r: tr}}));
  var c={l: col(e.l),r: col(e.r)};
  if(needCol(tl)||needCol(tr))
    out.push(row('col',chip('Collect','add the like terms on each side'),{f: 'colchip'}),row('cold',eqW(lin(c.l,v,1),lin(c.r,v,1)),{f: 'col',col: c}));
  var r=solve(c);
  r.list.forEach(st=>{var w=words(st.m,v);out.push(row(st.m.op,chip(w.chip,w.say)+eqW(lin(st.e.l,v,1),lin(st.e.r,v,1)),{by: st.m,eq: st.e}));});
  var A=ab(x[0]),alt='';
  if(x[1]>1){if(A>x[1]) alt=sg(x)+Math.floor(A/x[1])+' '+A%x[1]+'/'+x[1];if(Fr.ends(x)) alt+=(alt?' or ':'')+Fr.text(x,1);}
  if(!r.xl||alt) out.push(row('fin',(r.xl?'':'<small>so</small> ')+xIs(v,nh(x,1))+(alt?' <small>also written '+alt+'</small>':''),{f: 'fin'}));
  var P=subst(e.l,x,1),R=subst(e.r,x,1),one=!e.l.k&&!e.l.c?R:!e.r.k&&!e.r.c?P:null;
  out.push(row('ck',`<b>Check</b> in the original: <span class="ws-m">${one?one.t:'left '+P.t+', right '+R.t}&nbsp;<span class="wse-tick">✓</span></span>`,{f: 'ck'}));
  return out;
}

// the usual mistakes: wrong expansions, then the solving slips on the expanded equation, then a substitution check
function diagnose(q,x){
  var e=q.e,v=q.v,h=[],c={l: col(e.l),r: col(e.r)},both=!Z(c.l.a)&&!Z(c.r.a),s=solve(c),st=s.list;
  const is=(g,t)=>{if(h.length) return;try {var n=g();if(n&&isFinite(val(n))&&!eq(n,q.answer)&&eq(n,x)) h.push(t);} catch(er){/* 0 on the bottom */}};
  const t2=n=>Fr.text(F(n)),alt=f=>{var l=f(e.l),r=f(e.r);return solveX(l,r);};
  [e.l,e.r].forEach(S=>{
    if(!S.k) return;
    var me=t=>t===S,k=S.k,KK=K(Fr.text(F(k)),2),b=F(S.b),kb=Fr.text(F(k*S.b));
    is(()=>alt(t=>me(t)?{a: F(k*t.a+t.c),b: F(t.b+t.d),o: t.o}:col(t)),`When you expand, multiply <em>every</em> term in the bracket by ${KK}: ${KK} × ${wrapN(b,1)} = ${kb}, not ${Fr.text(b)}.`);
    is(()=>alt(t=>me(t)?{a: F(t.a+t.c),b: F(k*t.b+t.d),o: t.o}:col(t)),`Multiply the letter term by ${KK} too: ${KK} × ${S.a===1?I(v):S.a+I(v)} = ${xt(F(k*S.a),v,1)}.`);
    if(k<0||S.b<0) is(()=>alt(t=>me(t)?{a: F(k*t.a+t.c),b: F(-k*t.b+t.d),o: t.o}:col(t)),`Check the sign when you expand: ${KK} × ${wrapN(b,1)} = ${kb}. ${k<0&&S.b<0?'A negative times a negative is positive.':'A negative times a positive is negative.'}`);
    if(S.d&&S.o&&k<0) is(()=>alt(t=>me(t)?{a: F((t.d+k)*t.a),b: F((t.d+k)*t.b),o: 0}:col(t)),`Multiply before you add or subtract: ${KK} multiplies the bracket, so ${sideO(S,v,1)} is not ${t2(S.d+k)}(…). Expand first.`);
  });
  var f=both?st[0].e:c,A=(s.xl?f.l:f.r).a,B=(s.xl?f.l:f.r).b,C=(s.xl?f.r:f.l).b,Ax=xt(A,v,1),last=words(st[st.length-1].m,v).say,cm=st.find(t=>!t.m.x&&t.m.op!=='div');
  if(both){
    is(()=>div(sub(c.r.b,c.l.b),add(c.l.a,c.r.a)),`Check the step after expanding: ${words(st[0].m,v).say}. A letter term changes sign when it moves to the other side.`);
    if(cm) is(()=>div(add(c.r.b,c.l.b),sub(c.l.a,c.r.a)),`Check the step that moves the number: ${words(cm.m,v).say}. A number changes sign when it moves to the other side.`);
  }
  if(!Z(B)&&cm){
    is(()=>div(add(C,B),A),`To undo the ${B[0]>0?'+':MI} ${nh(abs(B),1)}, ${words(cm.m,v).say}. Do the opposite operation on both sides.`);
    if(!eq(abs(A),ONE)) is(()=>sub(div(C,A),B),`When you divide, divide <em>every</em> term on both sides, not just one. It is easier to ${words(cm.m,v).say} first.`);
  }
  if(!eq(A,ONE)){
    is(()=>mul(sub(C,B),A),`${Ax} means ${nh(A,1)} × ${I(v)}. To undo it, ${last}.`);
    is(()=>sub(C,B),`${nh(sub(C,B),1)} is the value of ${Ax}, not of ${I(v)}. One more step: ${last}.`);
    is(()=>div(A,sub(C,B)),`Check the last step: ${last}. Divide the number side by the coefficient, not the other way round.`);
  }
  is(()=>neg(q.answer),'Check your signs, especially when you expand a negative number or divide by one.');
  var P=subst(e.l,x,1),R=subst(e.r,x,1),one=!e.l.k&&!e.l.c?R:!e.r.k&&!e.r.c?P:null;
  return (h[0]?h[0]+' ':'')+`<span class="wse-sub-ck">Substitute to check: if ${I(v)} = ${nh(x,1)}, the `+(one?`${one===P?'left':'right'} side is <span class="ws-m">${one.t}</span>, not ${nh((one===P?R:P).v,1)}.`
   :`left side is ${nh(P.v,1)} but the right side is ${nh(R.v,1)}, so the two sides are not equal.`)+'</span>';
}

// levels: a side is S(k, a, b, c, d, numberFirst); C(n) is a number on its own
const S=(k,a,b,c,d,o)=>({k,a: a||0,b: b||0,c: c||0,d: d||0,o: o?1:0}),C=n=>S(0,0,0,0,n),T=(w,make)=>({w,make});
const E=(l,r,v)=>({l,r,v: v||'x'}),flip=(r,e,p)=>r()<p?E(e.r,e.l,e.v):e;
const nz=(r,lo,hi,pn)=>r.sign(pn)*r.int(lo,hi),lt=r=>r.pick('xxxxxyanpt');
const val0=(s,x)=>s.k*(s.a*x+s.b)+s.c*x+s.d;
function until(r,f,ok){var e;for(var i=0;i<80;i++){e=f(r);var c1=col(e.l),c2=col(e.r);if(!eq(c1.a,c2.a)&&ok(solveX(c1,c2),r)) return e;}return e;}
const whole=x=>x[1]===1&&x[0]&&ab(x[0])<=20,part=x=>x[1]>1&&x[1]<=5&&ab(val(x))<10,some=(x,r)=>whole(x)||r()<0.2&&part(x);
var levels={
  bronze: {label: 'Bronze',templates: [
    T(5,r=>{var k=r.int(2,9),b=r.int(1,9),x=r.int(1,12);return flip(r,E(S(k,1,b),C(k*(x+b)),lt(r)),0.1);}),
    T(4,r=>{var k=r.int(2,9),b=r.int(1,9),x=b+r.int(1,10);return flip(r,E(S(k,1,-b),C(k*(x-b)),lt(r)),0.1);})
  ]},
  silver: {label: 'Silver',templates: [
    T(4,r=>{var s=S(r.int(2,6),r.int(2,5),nz(r,1,9,0.5)),x=nz(r,1,8,0.3);return E(s,C(val0(s,x)),lt(r));}),
    T(3,r=>{var s=S(-r.int(2,6),r()<0.3?2:1,nz(r,1,9,0.3)),x=nz(r,1,9,0.4);return E(s,C(val0(s,x)),lt(r));}),
    T(3,r=>{var s=S(r.int(2,6),r()<0.25?2:1,nz(r,1,9,0.4),0,nz(r,1,15,0.4)),x=nz(r,1,9,0.25);return flip(r,E(s,C(val0(s,x)),lt(r)),0.1);}),
    T(1,r=>{var s=S(r.int(2,5),1,nz(r,1,8,0.4),0,r.int(2,20),1),x=nz(r,1,9,0.25);return E(s,C(val0(s,x)),lt(r));})
  ]},
  gold: {label: 'Gold',templates: [
    // brackets on both sides, a whole-number answer
    T(3,r=>until(r,r=>E(S(r.int(2,6),r.int(1,3),nz(r,1,9,0.4)),S(r.int(2,6),r.int(1,3),nz(r,1,9,0.4)),lt(r)),whole)),
    // brackets on both sides, a fraction answer (7/5)
    T(2,r=>until(r,r=>E(S(r.int(2,6),r.int(1,3),nz(r,1,9,0.4)),S(r.int(2,6),r.int(1,3),nz(r,1,9,0.4)),lt(r)),part)),
    // a bracket and a number on one side: 4(2x − 1) = 3(x + 2) + 1
    T(2,r=>until(r,r=>E(S(r.int(2,6),r.int(1,3),nz(r,1,9,0.4)),S(r.int(2,5),1,nz(r,1,9,0.4),0,nz(r,1,12,0.4)),lt(r)),some)),
    // a bracket = the letter on the other side: 5(x − 2) = 2x + 3
    T(2,r=>until(r,r=>flip(r,E(S(r.int(2,7),r.int(1,3),nz(r,1,9,0.4)),S(0,0,0,nz(r,1,9,0.3),nz(r,1,20,0.4)),lt(r)),0.3),some)),
    // minus a bracket: 20 − 3(x − 2) = 5, sometimes with the letter on the right
    T(2,r=>until(r,r=>E(S(-r.int(2,6),1,nz(r,1,9,0.5),0,r.int(5,30),1),r()<0.6?C(nz(r,1,20,0.3)):S(0,0,0,r.int(1,4),nz(r,1,15,0.4)),lt(r)),some))
  ]}
};
const check=(q,input)=>L.checkNumber(q.answer,L.readSolution(input,q.v),x=>diagnose(q,x));
L.register({
  id: 'equations-with-brackets',
  title: 'Equations with brackets',
  equation: true,
  tip: 'Type <kbd>x = 5</kbd>, <kbd>-3</kbd>, <kbd>7/5</kbd> or <kbd>1.4</kbd>.',
  instruction: {bronze: 'Solve each equation.',silver: 'Solve each equation.',gold: 'Solve each equation. Give exact answers: fractions are fine.'},
  levels,util: {solve,col,terms,subst},
  make: (e,level)=>{
    var l=col(e.l),r=col(e.r);
    if(eq(l.a,r.a)) return null;
    var x=solveX(l,r),nums=[e.l,e.r].flatMap(s=>[s.k,s.a,s.b,s.c,s.d]);
    if(Z(x)||nums.some(n=>ab(n)>99)||[e.l,e.r].some(s=>s.k&&L.gcd(s.a,s.b)>1)||x[1]>9||(level!=='gold'&&x[1]>1)||(level==='bronze'&&x[0]<0)) return null;
    if([l,r].some(s=>ab(val(s.b))>150)) return null;
    var both=!Z(l.a)&&!Z(r.a),minus=[e.l,e.r].some(s=>s.k<0&&s.o);
    if(level==='gold'&&!both&&x[1]===1&&!minus) return null;
    var q={e,v: e.v,answer: x,text: sideO(e.l,e.v)+' = '+sideO(e.r,e.v),
      html: `<span class="ws-m wse-q"><span class="wse-l">${sideO(e.l,e.v,1)}</span> = <span class="wse-r">${sideO(e.r,e.v,1)}</span><span class="wse-al"><i>${e.v}</i> =</span></span>`};
    q.answerText=e.v+' = '+Fr.text(x);q.answerHtml=xIs(e.v,nh(x,1));
    q.steps=steps(q);
    q.check=input=>check(q,input);
    return q;
  }
});
})();
