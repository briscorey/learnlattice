/* Skill #3: solving equations (Grades 6–8). Bronze one step, silver two steps, gold the letter on both sides, fraction
 answers, decimals. Built from the solution in exact fractions [n, d]; worked solutions are balance moves; the skill
 marks its own answers. Tests: tests/worksheets-equations.test.js */
(()=>{
'use strict';
var L=typeof module!=='undefined'&&module.exports?require('./engine.js'):window.LLWS;
var MI=L.MINUS,ONE=[1,1],ab=Math.abs;
const gcd=(a,b)=>b?gcd(b,a%b):ab(a);
function F(n,d){if(Array.isArray(n)) return n;d=d||1;if(d<0){n=-n;d=-d;} var g=gcd(n,d)||1;return [n/g,d/g];}
const add=(a,b)=>F(a[0]*b[1]+b[0]*a[1],a[1]*b[1]),neg=a=>[-a[0],a[1]],sub=(a,b)=>add(a,neg(b));
const mul=(a,b)=>F(a[0]*b[0],a[1]*b[1]),div=(a,b)=>F(a[0]*b[1],a[1]*b[0]);
const eq=(a,b)=>a[0]===b[0]&&a[1]===b[1],Z=a=>!a[0],abs=a=>[ab(a[0]),a[1]],val=a=>a[0]/a[1];
function ends(a){var d=a[1];while(d%2===0) d /= 2;while(d%5===0) d /= 5;return d===1;} // terminating decimal
const sg=a=>a[0]<0?MI:'',dc=(a,D)=>a[1]===1||(D&&ends(a)); // dc: printed without a fraction bar
function nt(a,D){ // 3, −3, 5/2, or 2.5 when D (decimals shown)
  var s=ab(a[0])+'',k=0;
  if(a[1]>1&&D&&ends(a)){while(Math.pow(10,k)%a[1]) k++;s=ab(val(a)).toFixed(k);}else if(a[1]>1) s+='/'+a[1];
  return sg(a)+s;
}
const fr=(t,b)=>`<span class="wse-fr"><span>${t}</span><span>${b}</span></span>`;
const nh=(a,D)=>dc(a,D)?nt(a,D):sg(a)+fr(ab(a[0]),a[1]);
const unit=(a,D)=>!dc(a,D)&&ab(a[0])===1; // x/d
function xt(a,v,D,h){ // a·v, sign included
  var p=ab(a[0]),V=h?'<i>'+v+'</i>':v,c=p>1?p:'';
  return sg(a)+(dc(a,D)?(eq(abs(a),ONE)?'':nt(abs(a),D))+V:h?fr(c+V,a[1]):c+v+'/'+a[1]);
}
const join=t=>t.map((s,i)=>i?(s[0]===MI?' '+MI+' '+s.slice(1):' + '+s):s).join('');
function side(sd,v,D,h){ // {a, b, o}: letter coefficient, number, number first
  var t=Z(sd.a)?[]:[xt(sd.a,v,D,h)];
  if(!Z(sd.b)||!t.length) t[sd.o?'unshift':'push']((h?nh:nt)(sd.b,D));
  return join(t);
}
const eqT=e=>side(e.l,e.v,e.D)+' = '+side(e.r,e.v,e.D);
const eqH=e=>`<span class="wse-l">${side(e.l,e.v,e.D,1)}</span> = <span class="wse-r">${side(e.r,e.v,e.D,1)}</span>`;
function subst(sd,x,D){ // "3 × 5 + 5" and its value
  var vx=x[0]<0?'('+nh(x,D)+')':nh(x,D),a=sd.a,t=[sg(a)+(unit(a,D)?vx+' ÷ '+a[1]:eq(abs(a),ONE)?vx:nh(abs(a),D)+' × '+vx)];
  if(!Z(sd.b)) t[sd.o?'unshift':'push'](nh(sd.b,D));
  return {t: join(t),v: add(mul(a,x),sd.b)};
}
// balance moves {op, n, x}: the same to both sides
const MD={mul: 1,div: 1},OPS={sub: ['−','subtract',' from both sides'],add: ['+','add',' to both sides'],mul: ['×','multiply both sides by',''],div: ['÷','divide both sides by','']};
function move(e,m){
  var n=m.op==='sub'?neg(m.n):m.n,f=s=>MD[m.op]?{a: (m.op==='mul'?mul:div)(s.a,n),b: (m.op==='mul'?mul:div)(s.b,n)}
   :m.x?{a: add(s.a,n),b: s.b}:{a: s.a,b: add(s.b,n)};
  return {l: f(e.l),r: f(e.r),v: e.v,D: e.D};
}
function words(m,e){
  var o=OPS[m.op],n=m.x?xt(m.n,e.v,e.D,1):nh(m.n,e.D);
  return {chip: o[0]+' '+(m.n[0]<0?'('+n+')':n),say: o[1]+' '+n+o[2]};
}
function solve(e){
  var list=[],c=e,xl,s;
  const go=(op,n,x)=>{var m={op,n,x};c=move(c,m);list.push({m,e: c});};
  if(!Z(e.l.a)&&!Z(e.r.a)){s=val(e.l.a)>val(e.r.a)?e.r.a:e.l.a;go(s[0]>0?'sub':'add',abs(s),1);}
  xl=!Z(c.l.a);s=xl?c.l:c.r;
  if(!Z(s.b)) go(s.b[0]>0?'sub':'add',abs(s.b));
  s=(xl?c.l:c.r).a;
  if(s[0]===1&&s[1]>1) go('mul',[s[1],1]);else if(!eq(s,ONE)) go('div',s);
  return {list,xl};
}
const row=(c,h,x)=>Object.assign({k: 'eq',html: `<span class="wse-row wse-${c}">${h}</span>`},x);
const xIs=(q,n)=>`<span class="ws-m wse-ans"><i>${q.v}</i> = ${n}</span>`;
function steps(q){
  var e=q.prompt,r=solve(e),D=e.D,a=q.answer,A=ab(a[0]),alt='',P=subst(e.l,a,D),R=subst(e.r,a,D),X=Z(e.l.a)?R:P;
  var out=[row('first',`<span class="ws-m wse-eq">${eqH(e)}</span>`)].concat(r.list.map(st=>{
    var w=words(st.m,e);
    return row(st.m.op,`<span class="wse-chip"><b>${w.chip}</b> <small>${w.say}</small></span><span class="ws-m wse-eq">${eqH(st.e)}</span>`,{by: st.m,eq: st.e});
 }));
  if(a[1]>1&&!D){
    if(A>a[1]) alt=sg(a)+Math.floor(A/a[1])+' '+A%a[1]+'/'+a[1];
    if(ends(a)) alt+=(alt?' or ':'')+nt(a,1);
 }
  if(!r.xl||alt) out.push(row('fin',(r.xl?'':'<small>so</small> ')+xIs(q,nh(a,D))+(alt?' <small>also written '+alt+'</small>':''),{f: 'fin'}));
  var ck=Z(e.l.a)||Z(e.r.a)?`${X.t} = ${nh(X.v,D)}`:`left ${P.t} = ${nh(P.v,D)}, right ${R.t} = ${nh(R.v,D)}`;
  out.push(row('ck',`<b>Check:</b> <span class="ws-m">${ck}&nbsp;<span class="wse-tick">✓</span></span>`,{f: 'ck'}));
  return out;
}

// marking: x = 5, 5, 5 = x, −3, 5/2, 2 1/2, 2½, 2.5 (exact decimals only)
function read(input,v){
  var s=String(input == null?'':input).toLowerCase().replace(/[−–—﹣－]/g,'-').replace(/½/g,' 1/2').replace(/\s*\/\s*/g,'/').replace(/\s+/g,' ').trim(),p,m,y,eg=', for example '+v+' = 5.';
  if(!s) return {err: 'Type your answer first.'};
  if(s.length>30) return {err: 'That answer is too long. Type just the value'+eg};
  if(s.indexOf('=')>=0){
    p=s.split('=').map(t=>t.trim());
    if(p.length>2) return {err: 'Use one equals sign'+eg};
    if(/^[a-z]$/.test(p[0])){y=p[0];s=p[1];}else if(/^[a-z]$/.test(p[1])){y=p[1];s=p[0];}else if(!p[0]) s=p[1];
    else return {err: 'Write the letter on one side and the number on the other'+eg};
    if(y&&y!==v) return {err: 'This equation uses the letter '+v+'. Write '+v+' = your answer.'};
 }
  if(/[a-z]/.test(s)) return {err: 'Give the value of '+v+eg};
  if(/\.\.|…|\.$/.test(s)) return {err: 'Give the exact answer: write a fraction such as 1/3, not a recurring decimal.'};
  var sn=s[0]==='-'?-1:1;
  if((m=s.match(/^[+-]?(\d*)(?:\.(\d+))?$/))&&(m[1]||m[2])) return {n: F(sn*+(m[1]+(m[2]||'')),Math.pow(10,(m[2]||'').length)),d: !!m[2]};
  if((m=s.match(/^[+-]?(?:(\d+) )?(\d+)\/(\d+)$/))){
    var w=+(m[1]||0),t=+m[2],b=+m[3];
    return b?{n: F(sn*(w*b+t),b),u: gcd(t,b)>1||(m[1]&&t>=b)}:{err: 'A fraction cannot have 0 on the bottom.'};
 }
  return {err: 'Write a whole number, a fraction like 5/2 or a decimal like 2.5.'};
}
// the usual mistakes, read from the equation once the letter is on one side: A·x + B = C
function diagnose(q,x,Dx){
  var e=q.prompt,l=e.l,r=e.r,D=e.D||Dx,both=!Z(l.a)&&!Z(r.a),s=solve(e),st=s.list,h=[];
  var last=st[st.length-1].m,say=m=>words(m,e).say,cm=st.find(t=>!t.m.x&&!MD[t.m.op]);
  var f=both?st[0].e:e,A=(s.xl?f.l:f.r).a,B=(s.xl?f.l:f.r).b,C=(s.xl?f.r:f.l).b,Ax=xt(A,q.v,D,1);
  const is=(g,t)=>{try {var n=g();if(isFinite(val(n))&&!eq(n,q.answer)&&eq(n,x)) h.push(t);} catch(er){/* 0 on the bottom */}};
  if(both){
    is(()=>div(sub(r.b,l.b),add(l.a,r.a)),`Check the first step: ${say(st[0].m)}. A letter term changes sign when it moves to the other side.`);
    if(cm) is(()=>div(add(r.b,l.b),sub(l.a,r.a)),`Check the step that moves the number: ${say(cm.m)}. A number changes sign when it moves to the other side.`);
 }
  if(!Z(B)){
    is(()=>div(add(C,B),A),`To undo the ${B[0] > 0 ? '+' : MI} ${nh(abs(B),D)}, ${say(cm.m)}. Do the opposite operation on both sides.`);
    if(!eq(abs(A),ONE)) is(()=>sub(div(C,A),B),`When you divide, divide <em>every</em> term on both sides, not just one. It is easier to ${say(cm.m)} first.`);
 }
  if(!eq(A,ONE)){
    is(()=>mul(sub(C,B),A),`${Ax} means ${unit(A, D) ? q.v + ' ÷ ' + A[1] : nh(A, D) + ' × <i>' + q.v + '</i>'}. To undo it, ${say(last)}.`);
    is(()=>sub(C,B),`${nh(sub(C,B),D)} is the value of ${Ax}, not of <i>${q.v}</i>. One more step: ${say(last)}.`);
    is(()=>div(A,sub(C,B)),`Check the last step: ${say(last)}. Divide the number side by the coefficient, not the other way round.`);
 }
  is(()=>neg(q.answer),'Check your signs, especially when you add, subtract or divide by a negative number.');
  var P=subst(l,x,D),R=subst(r,x,D),X=Z(l.a)?R:P;
  return (h[0]?h[0]+' ':'')+`<span class="wse-sub-ck">Substitute to check: if <i>${q.v}</i> = ${nh(x,D)}, the `+(both?`left side is ${nh(P.v,D)} but the right side is ${nh(R.v,D)}, so the scale is not level.`
   :`${X === P ? 'left' : 'right'} side is <span class="ws-m">${X.t} = ${nh(X.v,D)}</span>, not ${nh((X===P?R:P).v,D)}.`)+'</span>';
}
function check(q,input){
  var r=read(input,q.v),no=(kind,feedback)=>({correct: false,kind,feedback});
  if(r.err) return no('parse',r.err);
  if(eq(r.n,q.answer)) return r.u?no('simplify','The value is right. Now simplify the fraction.'):{correct: true,feedback: 'Correct!'};
  if(r.d&&!ends(q.answer)&&ab(val(r.n)-val(q.answer))<0.051) return no('round','Very close, but that decimal is rounded. This answer never stops as a decimal: write it as a fraction or a mixed number.');
  return no('wrong',diagnose(q,r.n,r.d));
}

// levels: each template picks the solution first
const S=(a,b,o)=>({a: F(a),b: F(b||0),o: o?1:0}),E=(l,r,v,D)=>({l,r,v: v||'x',D: D?1:0});
const flip=(r,e,p)=>r()<(p||0.5)?E(e.r,e.l,e.v,e.D):e,T=(w,make)=>({w,make});
const nz=(r,lo,hi,pn)=>r.sign(pn)*r.int(lo,hi),lt=r=>r.pick('xxxxyanmpt');
const d1=r=>F(r.sign(0.4)*(10*r.int(0,4)+r.int(1,9)),10); // one decimal place, never whole
var levels={
  bronze: {label: 'Bronze',templates: [
    T(4,r=>{var x=r.int(1,20),b=r.int(1,15);return E(S(1,b,r()<0.2),S(0,x+b),lt(r));}),
    T(3,r=>E(S(1,-r.int(1,12)),S(0,r.int(1,15)),lt(r))),
    T(4,r=>{var a=r.int(2,12);return E(S(a),S(0,a*r.int(2,12)),lt(r));}),
    T(3,r=>E(S([1,r.int(2,10)]),S(0,r.int(2,10)),lt(r))),
    T(1,r=>{var x=r.int(2,15),b=r.int(2,12);return flip(r,r()<0.5?E(S(1,b),S(0,x+b),lt(r)):E(S(b),S(0,b*x),lt(r)),1);})
  ]},
  silver: {label: 'Silver',templates: [
    T(5,r=>{var a=r.int(2,9),x=nz(r,1,10,0.35),b=nz(r,1,15,0.45);return flip(r,E(S(a,b),S(0,a*x+b),lt(r)),0.17);}),
    T(2,r=>{var b=nz(r,1,12,0.4);return E(S([1,r.int(2,6)],b),S(0,nz(r,1,9,0.3)+b),lt(r));}),
    T(3,r=>{var a=r.int(2,9),x=nz(r,1,9,0.3),b=r.int(1,20);return E(S(-a,b,r()<0.75),S(0,b-a*x),lt(r));})
  ]},
  gold: {label: 'Gold',templates: [
    T(4,r=>{var a=r.int(2,9),c=r.int(1,8),x=nz(r,1,9,0.3),b=nz(r,1,15,0.4);return flip(r,E(S(a,b,r()<0.2),S(c,a*x+b-c*x),lt(r)));}),
    T(2,r=>{var a=r.int(2,6),c=r.int(1,5),x=nz(r,1,8,0.3),b=r.int(1,20);return E(S(-a,b,1),S(c,b-a*x-c*x),lt(r));}),
    T(3,r=>{ // fraction answer p/q
      var q=r.pick([2,3,4,5]),p=nz(r,1,4*q,0.25),a=q*(q>3?1:r.int(1,2)),b=nz(r,1,12,0.4),k=r.int(1,4);
      if(gcd(p,q)>1) p+=p>0?1:-1;
      var c=add(mul(F(a),F(p,q)),F(b));
      return r()<0.5?E(S(a,b),S(0,c),lt(r)):flip(r,E(S(a+k,b),S(k,c),lt(r)));
   }),
    T(2,r=>{ // decimals in the question
      var a=r.pick([[1,2],[3,2],[5,2],[1,5],[2,5],[6,5],[1,4]]),x=F(nz(r,1,12,0.15)*(a[1]===4?2:1)),b=r()<0.5?F(nz(r,1,9,0.4)):d1(r);
      if(r()<0.4){a=[r.int(2,6),1];x=F(2*r.int(1,9)+1,2);b=d1(r);}
      return E(S(a,b),S(0,add(mul(a,x),b)),lt(r),1);
   })
  ]}
};
L.register({
  id: 'solving-equations',
  title: 'Solving equations',
  equation: true,
  tip: 'Type <kbd>x = 5</kbd>, <kbd>-3</kbd>, <kbd>5/2</kbd> or <kbd>2.5</kbd>.',
  instruction: {bronze: 'Solve each equation.',silver: 'Solve each equation.',gold: 'Solve each equation. Give exact answers: fractions are fine.'},
  levels,util: {F,read,solve},
  make: (e,level)=>{
    var dA=sub(e.l.a,e.r.a);
    if(Z(dA)) return null;
    var x=div(sub(e.r.b,e.l.b),dA);
    if(Z(x)||[e.l.a,e.l.b,e.r.a,e.r.b].some(n=>ab(val(n))>99)||(level!=='gold'&&x[1]>1)||(e.D&&!ends(x))) return null;
    var q={prompt: e,v: e.v,answer: x,text: eqT(e),html: `<span class="ws-m wse-q">${eqH(e)}<span class="wse-al"><i>${e.v}</i> =</span></span>`};
    q.answerText=e.v+' = '+nt(x,e.D);q.answerHtml=xIs(q,nh(x,e.D));
    q.steps=steps(q);
    q.check=input=>check(q,input);
    return q;
 }
});
})();
