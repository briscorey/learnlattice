/* Skill #8: linear inequalities (Grades 7–9), bronze to gold. Answers are read as sets (x < 5, 5 > x, x<5).
 Tests: tests/worksheets-inequalities.test.js */
(()=>{
'use strict';
var L=typeof module!=='undefined'&&module.exports?require('./engine.js'):window.LLWS;
var MI=L.MINUS,Fr=L.frac,ab=Math.abs,ONE=[1,1];
const {F,add,sub,mul,div,eq,neg,val,Z}=Fr;
const N=n=>F(n),cmp=(a,b)=>a[0]*b[1]-b[0]*a[1],ms=k=>k<0?MI+(-k):k;
const fr=(t,b)=>`<span class="wsi-fr"><span>${t}</span><span>${b}</span></span>`;
const nt=a=>Fr.text(a),nh=a=>a[1]===1?nt(a):(a[0]<0?MI:'')+fr(ab(a[0]),a[1]);
const FL={'<':'>','>':'<','≤':'≥','≥':'≤'},LT=o=>o==='<'||o==='≤',INC=o=>o==='≤'||o==='≥';
const oh=o=>`<span class="wsi-op">${o==='<'?'&lt;':o==='>'?'&gt;':o}</span>`;
// side {a, b, o}: av + b
function side(s,v,h){
var t=[],A=ab(s.a[0]),c=A>1?A:'',V=h?'<i>'+v+'</i>':v;
if(!Z(s.a)) t.push((s.a[0]<0?MI:'')+(s.a[1]>1?(h?fr(c+V,s.a[1]):c+v+'/'+s.a[1]):c+V));
if(!Z(s.b)||!t.length) t[s.o?'unshift':'push']((h?nh:nt)(s.b));
return t.map((x,i)=>i?(x[0]===MI?' '+MI+' '+x.slice(1):' + '+x):x).join('');
}
const at=(s,x)=>add(mul(s.a,x),s.b);
// e: {l, op, r} or {lo, o1, m, o2, hi}
const eT=(e,h)=>{var n=h?nh:nt,o=h?oh:x=>x;return e.m?n(e.lo)+' '+o(e.o1)+' '+side(e.m,e.v,h)+' '+o(e.o2)+' '+n(e.hi):side(e.l,e.v,h)+' '+o(e.op)+' '+side(e.r,e.v,h);};
const hd=(a,o,b)=>{var c=cmp(a,b);return o==='<'?c<0:o==='≤'?c<=0:o==='>'?c>0:c>=0;};
const fits=(e,x)=>e.m?hd(e.lo,e.o1,at(e.m,x))&&hd(at(e.m,x),e.o2,e.hi):hd(at(e.l,x),e.op,at(e.r,x));
// set {lo, li, hi, hI}: no end = for ever; li, hI: end included
const inS=(S,x)=>(!S.lo||hd(x,S.li?'≥':'>',S.lo))&&(!S.hi||hd(x,S.hI?'≤':'<',S.hi));
const same=(S,U)=>['lo','hi'].every(k=>!S[k]===!U[k]&&(!S[k]||eq(S[k],U[k])))&&(!S.lo||S.li===U.li)&&(!S.hi||S.hI===U.hI);
const set=(o,b)=>LT(o)?{hi:b,hI:INC(o)}:{lo:b,li:INC(o)};
function sT(S,v,h){ // x < 5, x ≥ −2, −2 < x ≤ 4
var V=h?'<i>'+v+'</i>':v,n=h?nh:nt,o=x=>h?oh(x):x;
return (S.lo?S.hi?n(S.lo)+' '+o(S.li?'≤':'<')+' '+V:V+' '+o(S.li?'≥':'>')+' '+n(S.lo):V)+(S.hi?' '+o(S.hI?'≤':'<')+' '+n(S.hi):'');
}
const ints=S=>{var o=[];for(var k=Math.ceil(val(S.lo))-1;k<=Math.floor(val(S.hi))+1;k++) if(inS(S,N(k))) o.push(k);return o;};

// ── balance moves; × or ÷ by a negative turns the signs round ──
const OPS={sub:['−','subtract',' from'],add:['+','add',' to'],mul:['×','multiply',' by','Multiplying'],div:['÷','divide',' by','Dividing']};
function move(e,m){
var n=m.op==='sub'?neg(m.n):m.n,M=OPS[m.op][3],g=M?(m.op==='mul'?mul:div):add,o=x=>m.fl?FL[x]:x;
var f=s=>({a:M||m.x?g(s.a,n):s.a,b:M||!m.x?g(s.b,n):s.b,o:s.o});
return e.m?{lo:g(e.lo,n),o1:o(e.o1),m:f(e.m),o2:o(e.o2),hi:g(e.hi,n),v:e.v}:{l:f(e.l),op:o(e.op),r:f(e.r),v:e.v};
}
function solve(e){
var list=[],c=e,s,xl;
const go=(op,n,x)=>{var m={op,n,x,fl:OPS[op][3]&&n[0]<0};c=move(c,m);list.push({m,e:c});},
last=s=>{if(s[1]>1&&ab(s[0])===1) go('mul',F(s[0]*s[1]));else if(!eq(s,ONE)) go('div',s);};
if(e.m){
if(!Z(e.m.b)) go(e.m.b[0]>0?'sub':'add',Fr.abs(e.m.b));
last(c.m.a);
return {list,turn:!LT(c.o1),S:LT(c.o1)?{lo:c.lo,li:INC(c.o1),hi:c.hi,hI:INC(c.o2)}:{lo:c.hi,li:INC(c.o2),hi:c.lo,hI:INC(c.o1)}};
}
if(!Z(e.l.a)&&!Z(e.r.a)){s=val(e.l.a)>val(e.r.a)?e.r.a:e.l.a;go(s[0]>0?'sub':'add',Fr.abs(s),1);}
xl=!Z(c.l.a);s=xl?c.l:c.r;
if(!Z(s.b)) go(s.b[0]>0?'sub':'add',Fr.abs(s.b));
last((xl?c.l:c.r).a);
return {list,turn:!xl,S:set(xl?c.op:FL[c.op],xl?c.r.b:c.l.b)};
}

function line(S,list){
var lo,hi,o=['<path class="wsi-nl-ax" d="M4 22h312M4 22l7-5v10zM316 22l-7-5v10z"/>'];
if(S.lo&&S.hi){lo=Math.floor(val(S.lo))-1;hi=Math.ceil(val(S.hi))+1;while(hi-lo<8){lo--;hi++;}}
else {lo=Math.round(val(S.lo||S.hi))-5;hi=lo+10;}
var X=v=>(18+(v-lo)/(hi-lo)*284).toFixed(1);
for(var k=lo;k<=hi;k++) o.push(`<path class="wsi-nl-tk" d="M${X(k)} 16v12"/><text class="wsi-nl-n" x="${X(k)}" y="44">${ms(k)}</text>`);
o.push(`<path class="wsi-nl-on" d="M${S.lo?X(val(S.lo)):6} 22H${S.hi?X(val(S.hi)):314}"/>`);
if(!S.lo) o.push('<path class="wsi-nl-ar" d="M2 22l11-7v14z"/>');
if(!S.hi) o.push('<path class="wsi-nl-ar" d="M318 22l-11-7v14z"/>');
(list||[]).forEach(k=>o.push(`<circle class="wsi-nl-dot" cx="${X(k)}" cy="22" r="4.6"/>`));
[[S.lo,S.li],[S.hi,S.hI]].forEach(p=>{if(p[0]){var x=X(val(p[0]));o.push(`<circle class="wsi-nl-${p[1]?'c':'o'}" cx="${x}" cy="22" r="6.5"/>`+(p[0][1]>1?`<text class="wsi-nl-f" x="${x}" y="9">${nt(p[0])}</text>`:''));}});
return `<svg class="wsi-nl" viewBox="0 0 320 50" role="img" aria-label="Number line: ${list?'the integers ':''}${sT(S,'x')}">${o.join('')}</svg>`;
}

// ── worked steps ──
const row=(c,h)=>({k:'iq',html:`<span class="wsi-row wsi-${c}">${h}</span>`}),EQ=h=>` <span class="ws-m wsi-eq">${h}</span>`;
const chip=(b,t)=>`<span class="wsi-chip"><b>${b}</b> <small>${t}</small></span>`;
function steps(q){
var e=q.e,s=solve(e),out=[],S=q.S,v=e.v,B=q.big,b=B?S.hi:S.lo;
s.list.forEach(t=>{
var m=t.m,o=OPS[m.op],n=m.x?side({a:m.n,b:N(0)},v,1):nh(m.n),all=e.m?' all three parts':' both sides';
out.push(row(m.fl?'flip':m.op,chip(o[0]+' '+(m.n[0]<0?'('+n+')':n),o[1]+(o[3]?all+o[2]+' '+n:' '+n+o[2]+all)+(m.fl?' <em>⇄ flip the sign</em>':''))+EQ(eT(t.e,1))+
(m.fl?` <span class="wsi-why">${o[3]} by a negative number turns every inequality sign round.</span>`:'')));
});
if(s.turn) out.push(row('turn',chip('⇆',e.m?'smaller number first':'read it from the '+v+' side')+EQ(sT(S,v,1))));
if(q.k==='int') out.push(row('fin',`<span class="ws-m">integers: <b class="wsi-ans">${q.answerText}</b></span>`));
if(q.k==='end') out.push(row('fin',`<span class="ws-m">${sT(S,v,1)}, so the ${B?'largest':'smallest'} integer is <b class="wsi-ans">${q.answerText}</b></span>`+
(b[1]===1&&!(B?S.hI:S.li)?` <small>(${nt(b)} itself is not included)</small>`:'')));
out.push({k:'iq',html:line(S,q.k==='int'&&ints(S))});
var sh=x=>`<span class="ws-m${inS(S,x)?'':' wsi-no'}"><i>${v}</i> = ${nh(x)}: `+(e.m?`${nh(e.lo)} ${oh(e.o1)} ${nh(at(e.m,x))} ${oh(e.o2)} ${nh(e.hi)}`:`${nh(at(e.l,x))} ${oh(e.op)} ${nh(at(e.r,x))}`)+(fits(e,x)?' <span class="wsi-tick">✓</span>':' <span class="wsi-cross">✗</span>')+'</span>';
out.push(row('ck',`<b>Check:</b> ${sh(test(S,1))} ${sh(test(S,0))}`));
return out;
}
function test(S,inside){
var b=Math.round(val(S.lo||S.hi)),c=S.lo&&S.hi?[Math.round((val(S.lo)+val(S.hi))/2)]:[];
for(var k=0;k<40;k++) c.push(b+k,b-k);
return N(c.find(x=>inS(S,N(x))===!!inside)||0);
}

// ── reading answers ──
const norm=s=>String(s==null?'':s).toLowerCase().replace(/[−–—﹣－]/g,'-').replace(/<=|=<|⩽/g,'≤').replace(/>=|=>|⩾/g,'≥').replace(/\s+/g,' ').trim();
function readSet(input,v){
var s=norm(input),p,ops,S,u=0,like=' like −2 &lt; '+v+' ≤ 4.',E=t=>({err:t});
if(!s) return E('Type your answer first.');
if(s.length>40) return E('That answer is too long. Write it like '+v+' &lt; 5.');
if(/ and |,|&/.test(s)){
p=s.split(/ and |,|&/).map(t=>readSet(t,v));var A=p[0].S,C=p[1]&&p[1].S;
if(p.length!==2||!A||!C||A.lo&&A.hi||C.lo&&C.hi||!A.lo===!C.lo) return p.find(t=>t.err)||E('Write it as one double inequality,'+like);
S=Object.assign({},A,C);
return cmp(S.lo,S.hi)>0?E('No number fits both parts.'):{S,u:p[0].u||p[1].u};
}
p=s.split(/[<>≤≥]/).map(t=>t.trim());ops=s.match(/[<>≤≥]/g)||[];
if(!ops.length) return E((/=/.test(s)?'That is the boundary, where both sides are equal. The answer is an inequality:':'Write an inequality, for example '+v+' &lt; 5:')+' use &lt;, &gt;, ≤ or ≥ (type <kbd>&lt;=</kbd> for ≤, <kbd>&gt;=</kbd> for ≥).');
if(ops.length>2||p.some(t=>!t)) return E('Write it like '+v+' &lt; 5 or'+like.slice(5));
var vi=p.indexOf(v);
if(vi<0) return E(p.some(t=>/^[a-z]$/.test(t))?`This question uses the letter ${v}.`:`Get ${v} on its own on one side, like ${v} &lt; 5.`);
if(ops.length===2&&vi!==1) return E(`Put ${v} in the middle,`+like);
var n=p.map((t,i)=>i===vi?{}:L.readNumber(t)),bad=n.find(x=>x.err);
if(bad) return E(bad.err);
n.forEach(x=>{if(x.u) u=1;});
if(ops.length===2){
if(LT(ops[0])!==LT(ops[1])) return E('Both signs must point the same way,'+like);
S=LT(ops[0])?{lo:n[0].n,li:INC(ops[0]),hi:n[2].n,hI:INC(ops[1])}:{lo:n[2].n,li:INC(ops[1]),hi:n[0].n,hI:INC(ops[0])};
return cmp(S.lo,S.hi)>0||eq(S.lo,S.hi)&&!(S.li&&S.hI)?E(`No number is ${S.li?'≥':'&gt;'} ${nh(S.lo)} and ${S.hI?'≤':'&lt;'} ${nh(S.hi)}. Check the order of the numbers.`):{S,u};
}
return {S:set(vi?FL[ops[0]]:ops[0],n[vi?0:1].n),u};
}
const no=(kind,feedback)=>({correct:false,kind,feedback});
function why(q,x,ok){
var e=q.e,m=e.m&&nh(at(e.m,x));
return `With <i>${e.v}</i> = ${nh(x)}`+(m?` the middle is ${m}, and ${nh(e.lo)} ${oh(e.o1)} ${m} ${oh(e.o2)} ${nh(e.hi)}`:`: ${nh(at(e.l,x))} ${oh(e.op)} ${nh(at(e.r,x))}`)+` is ${ok?'true':'false'}.`;
}
function counter(q,U){
var S=q.S,c=[],m=val(S.lo||S.hi);
[S.lo,S.hi,U.lo,U.hi].forEach((b,i)=>{if(b){for(var j=-3;j<=3;j++) c.push(N(Math.round(val(b))+j));if(i<2) c.push(add(b,F(1,2)),sub(b,F(1,2)),b);}});
c.sort((a,b)=>a[1]-b[1]||ab(val(a)-m)-ab(val(b)-m));
var x=c.find(x=>inS(U,x)&&!inS(S,x));if(x) return `${nh(x)} fits your answer, but it does not work. `+why(q,x,0);
x=c.find(x=>inS(S,x)&&!inS(U,x));return x?`Your answer leaves out ${nh(x)}, but it works. `+why(q,x,1):'';
}
function checkSet(q,input){
var r=readSet(input,q.e.v),S=q.S,U=r.S,h='',sb=S.lo&&S.hi,ub=U&&U.lo&&U.hi,b=S.lo||S.hi,c=U&&(U.lo||U.hi),d=U&&!S.lo!==!U.lo,TR=' must turn round.';
if(r.err) return no('parse',r.err);
if(same(S,U)) return r.u?no('simplify','Right, now simplify the fraction.'):{correct:true,feedback:'Correct!'};
if(!sb&&!ub){
if(!d&&!eq(b,c)&&!Fr.ends(b)&&ab(val(b)-val(c))<0.051) return no('round','Very close, but that decimal is rounded. Write the boundary as an exact fraction.');
h=!eq(b,c)?'Find the boundary first: solve it as if the sign were =.'+(q.flip&&d?' Then: × or ÷ by a negative means the sign'+TR:'')
:d?q.flip?'You multiplied or divided by a negative number, so the inequality sign'+TR:'The boundary is right, but the sign points the wrong way.'
:`The boundary ${nh(b)} is right. Check whether it is included: the question uses ${oh(q.e.op)}.`;
} else if(sb&&ub) h=eq(S.lo,U.lo)&&eq(S.hi,U.hi)?'The ends are right. Check each sign: &lt; leaves the end out, ≤ includes it.':q.flip?'When you multiply or divide by a negative, turn both signs round, then write the smaller number first.':'';
else h=sb?'The answer has two ends: the letter is between two numbers.':'This inequality has one sign, so the answer has one end.';
return no('wrong',(h+' '+counter(q,U)).trim());
}
function checkInts(q,input){
var s=norm(input),S=q.S,want=ints(S),got=[...new Set((s.match(/-?\d+/g)||[]).map(Number))],eg=', for example −1, 0, 1, 2.';
if(!s) return no('parse','Type your answer first.');
if(/[<>≤≥=]/.test(s)||/[a-z]/.test(s.replace(/\band\b/g,''))||!got.length) return no('parse','List the integers that fit, separated by commas'+eg);
if(/\d\.\d|\//.test(s)) return no('parse','Integers are whole numbers: list only those.');
var miss=want.filter(k=>!got.includes(k)),extra=got.filter(k=>!want.includes(k)),x=extra.length?extra[0]:miss[0],t='';
if(x===undefined) return {correct:true,feedback:'Correct!'};
[[S.lo,S.li],[S.hi,S.hI]].forEach(p=>{var k=val(p[0]);if(!t&&p[0][1]===1)
t=p[1]&&miss.includes(k)?`${ms(k)} is included: ≤ means “less than or equal to”, so the end counts.`:!p[1]&&extra.includes(k)?`${ms(k)} is not included: &lt; means strictly less than, so the end does not count.`:'';});
return no('wrong',t||(extra.length?`${ms(x)} is in your list, but it does not fit. `:`Your list leaves out ${ms(x)}, but it fits. `)+why(q,N(x),!extra.length));
}

// ── levels ──
const Sd=(a,b,o)=>({a:a.length?a:F(a),b:F(b||0),o:o?1:0});
const E1=(l,op,r,v)=>({l,op,r,v}),E2=(lo,o1,m,o2,hi,v,k)=>({lo:F(lo),o1,m,o2,hi:F(hi),v,k});
const TP=(w,make)=>({w,make}),OP=r=>r.pick('<≤>≥'),lt=r=>r.pick('xxxxyanpt'),nz=(r,lo,hi,p)=>r.sign(p)*r.int(lo,hi);
const sw=(r,e,p)=>r()<p?E1(e.r,FL[e.op],e.l,e.v):e,l2=r=>r.pick('<≤');
var levels={
bronze:{label:'Bronze',templates:[
TP(3,r=>{var x=r.int(1,15),b=r.int(1,12);return sw(r,E1(Sd(1,b,r()<0.3),OP(r),Sd(0,x+b),lt(r)),0.15);}),
TP(2,r=>E1(Sd(1,-r.int(1,9)),OP(r),Sd(0,r.int(1,12)),lt(r))),
TP(3,r=>{var a=r.int(2,9);return sw(r,E1(Sd(a),OP(r),Sd(0,a*r.int(1,12)),lt(r)),0.15);}),
TP(2,r=>E1(Sd([1,r.int(2,6)]),OP(r),Sd(0,r.int(1,8)),lt(r))),
TP(3,r=>{var a=r.int(2,7),b=r.int(1,15);return sw(r,E1(Sd(a,b),OP(r),Sd(0,a*r.int(1,10)+b),lt(r)),0.2);})
]},
silver:{label:'Silver',templates:[
TP(3,r=>{var a=r.int(2,9);return E1(Sd(-a),OP(r),Sd(0,-a*nz(r,1,9,0.5)),lt(r));}),
TP(3,r=>{var a=r.int(2,6),b=r.int(1,20);return E1(Sd(-a,b,1),OP(r),Sd(0,b-a*nz(r,1,8,0.4)),lt(r));}),
TP(3,r=>{var a=r.int(2,9),c=r.int(1,8),x=nz(r,1,9,0.4),b=nz(r,1,15,0.4);if(a===c)a++;return sw(r,E1(Sd(a,b),OP(r),Sd(c,a*x+b-c*x),lt(r)),0.5);}),
TP(2,r=>{var a=r.int(2,7),b=nz(r,1,15,0.4);return E1(Sd(a,b),OP(r),Sd(0,b-a*r.int(1,9)),lt(r));}),
TP(2,r=>{var a=r.int(2,5),b=nz(r,1,12,0.4),big=r()<0.5;return Object.assign(E1(Sd(a,b),big?l2(r):r.pick('>≥'),Sd(0,a*nz(r,1,8,0.3)+b+r.int(0,a-1)),lt(r)),{k:'end',big});})
]},
gold:{label:'Gold',templates:[
TP(3,r=>{var a=r.int(2,5),b=nz(r,1,9,0.4),p=r.int(-6,3);return E2(a*p+b,l2(r),Sd(a,b),l2(r),a*(p+r.int(2,7))+b,lt(r));}),
TP(2,r=>{var a=r.int(2,4),b=r.int(1,12),p=r.int(-5,2);return E2(b-a*(p+r.int(2,6)),l2(r),Sd(-a,b,1),l2(r),b-a*p,lt(r));}),
TP(3,r=>{var a=r.int(2,5),b=nz(r,1,9,0.4),lo=r.int(-15,0),hi=lo+r.int(a+2,7*a),v=r.pick('xnnn');return r()<0.3?E2(b-hi,l2(r),Sd(-a,b,1),l2(r),b-lo,v,'int'):E2(lo,l2(r),Sd(a,b),l2(r),hi,v,'int');}),
TP(3,r=>{var a=r.int(2,7)*r.sign(0.35);return E1(Sd(a,nz(r,1,12,0.4),a<0),OP(r),Sd(0,nz(r,1,20,0.3)),lt(r));}),
TP(1,r=>{var p=r.int(-4,1);return E2(p,l2(r),Sd([1,r.int(2,4)],nz(r,1,5,0.4)),l2(r),p+r.int(2,4),lt(r));}),
TP(1,r=>{var a=r.int(3,8);return sw(r,E1(Sd(a,nz(r,1,12,0.4)),OP(r),Sd(r.int(1,a-1),nz(r,1,12,0.4)),lt(r)),0.4);})
]}
};
L.register({
id:'inequalities',
title:'Solving inequalities',
equation:true,
tip:'Type <kbd>x &lt; 5</kbd>, <kbd>x &gt;= -2</kbd> for ≥, <kbd>-2 &lt; x &lt;= 4</kbd>, or a list such as <kbd>-1, 0, 1, 2</kbd>.',
instruction:{bronze:'Solve each inequality.',silver:'Solve each inequality. Watch for the sign flip.',gold:'Solve each inequality. Give exact answers: fractions are fine.'},
levels,util:{readSet,solve,ints,same,fits},
make:(e,level)=>{
var k=e.k||(e.m?'dbl':'one'),big=e.big,v=e.v;
if(e.m?Z(e.m.a):eq(e.l.a,e.r.a)) return null;
var s=solve(e),S=s.S,ends=[S.lo,S.hi].filter(Boolean),flip=s.list.some(t=>t.m.fl),W=k==='int'&&ints(S).length,fx=ends.some(n=>n[1]>1);
if((e.m?[e.lo,e.hi,e.m.b]:[e.l.b,e.r.b]).some(n=>ab(val(n))>60)||ends.some(n=>n[1]>7||ab(val(n))>40)||
level!=='gold'&&fx&&k!=='end'||level==='bronze'&&(flip||ends.some(n=>val(n)<=0))||
level==='silver'&&k==='one'&&!flip&&Z(e.r.a)&&ends.every(n=>val(n)>0)||W!==false&&(W<2||W>8)||
k==='dbl'&&fx&&e.m.a[1]===1||level==='gold'&&k==='one'&&!fx&&Z(e.r.a)) return null;
var q={e,k,S,flip,big,v},Q=`<span class="wsi-eq">${eT(e,1)}</span>`,ask=t=>`<span class="ws-m wsi-q"><span class="wsi-ask">${t}</span> ${Q}<span class="wsi-al">`,w;
q.text=(k==='int'?'Integers with ':k==='end'?(big?'Largest':'Smallest')+' integer with ':'')+eT(e);
if(k==='int'){
q.answerText=ints(S).map(ms).join(', ');q.check=i=>checkInts(q,i);
q.html=ask(`List the integers <i>${v}</i> with`)+'integers:</span></span>';
} else if(k==='end'){
var b=big?S.hi:S.lo,B=big?'largest':'smallest';
w=b[1]===1&&!(big?S.hI:S.li)?val(b)+(big?-1:1):Math[big?'floor':'ceil'](val(b));
q.answer=N(w);q.answerText=v+' = '+ms(w);
q.html=ask(`The ${B} integer <i>${v}</i> with`)+`<i>${v}</i> =</span></span>`;
q.check=i=>L.checkNumber(q.answer,L.readNumber(i,v),x=>(x[1]>1?`An integer is a whole number, so it cannot be ${nh(x)}. `:eq(x,b)&&!inS(S,b)?`${nh(b)} itself is not included: the sign is ${oh(big?'<':'>')}, not ${big?'≤':'≥'}. `:'')+
`Solve the inequality first, then pick the ${B} whole number that fits. `+why(q,x,inS(S,x)));
} else {
q.answerText=sT(S,v);q.check=i=>checkSet(q,i);
q.html=`<span class="ws-m wsi-q">${Q}<span class="wsi-al"></span></span>`;
}
q.answerHtml=`<span class="ws-m wsi-a">${k==='int'?q.answerText:k==='end'?`<i>${v}</i> = `+ms(w):sT(S,v,1)}</span>`;
q.steps=steps(q);
return q;
}
});
})();
