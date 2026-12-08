/* Skill #7: the nth term of linear sequences (Grades 7–9), bronze to gold. Every sequence is T(n) = dn + z: d the
 common difference, z the zero term (the term before the first); worked solutions colour both. Linear only.
 Tests: tests/worksheets-nth-term.test.js */
(()=>{
'use strict';
var L=typeof module!=='undefined'&&module.exports?require('./engine.js'):window.LLWS;
var MI=L.MINUS,Fr=L.frac,ab=Math.abs;
const {F,add,sub,mul,div,eq,neg,val,ends,Z}=Fr;
const N=n=>F(n),I='<i>n</i>';
const fr=(t,b)=>`<span class="wsn-fr"><span>${t}</span><span>${b}</span></span>`;
const dc=(a,D)=>a[1]===1||D&&ends(a);
const nt=(a,D)=>Fr.text(a,D&&ends(a));
const nh=(a,D)=>dc(a,D)?nt(a,D):(a[0]<0?MI:'')+fr(ab(a[0]),a[1]);
const sg=a=>a[0]<0?MI:'+';
const ord=n=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th');
const T=(q,n)=>add(mul(q.d,N(n)),q.z);
const lcm=(a,b)=>a/L.gcd(a,b)*b;
// the rule: 3n + 2, 23 − 3n, 0.5n + 1.5, (2n + 1)/3; h: html, c: colour d and z
function rule(d,z,D,h,c){
var q=lcm(d[1],z[1]);
if(q>1&&!(D&&ends(d)&&ends(z))){var top=rule(mul(d,N(q)),mul(z,N(q)),0,h,c);return h?fr(top,q):(/ /.test(top)?'('+top+')':top)+'/'+q;}
var A=ab(d[0])===1&&d[1]===1?'':nt(F(ab(d[0]),d[1]),D),nn=A+(h?I:'n'),zz=nt(F(ab(z[0]),z[1]),D);
if(h&&c){nn=`<span class="wsn-hd">${A}${I}</span>`;zz=`<span class="wsn-hz">${zz}</span>`;}
if(Z(z)) return (d[0]<0?MI:'')+nn;
if(d[0]<0&&z[0]>0) return zz+' '+MI+' '+nn;
return (d[0]<0?MI:'')+nn+' '+(z[0]<0?MI:'+')+' '+zz;
}
const seqT=(q,k)=>[1,2,3,4].slice(0,k||4).map(n=>nt(T(q,n),q.D)).join(', ')+', …';
const seqH=(q,k)=>'<span class="wsn-sq">'+[1,2,3,4].slice(0,k||4).map(n=>nh(T(q,n),q.D)).join(', ')+', …</span>';
const tt=d=>(d[0]<0?'subtract ':'add ')+nt(Fr.abs(d),1);

// ── reading a rule (3n + 2, T(n) = 2+3n, (2n + 1)/3, 2/3n + 1/3) as {a, b} = an + b; m: not simplified ──
function readRule(input){
var s=String(input==null?'':input).toLowerCase().replace(/[−–—﹣－]/g,'-').replace(/[×·⋅∙]/g,'*').replace(/÷/g,'/').replace(/½/g,'(1/2)').replace(/\s+/g,''),i=0;
if(!s) return {err:'Type your answer first.'};
if(s.length>40) return {err:'That answer is too long. Write the rule, for example 3n + 2.'};
var k=s.lastIndexOf('=');
if(k>=0){if(!/^[a-z_()]*$/.test(s.slice(0,k).replace(/=+$/,''))) return {err:'Write just the rule, for example 3n + 2.'};s=s.slice(k+1);}
if(/[²³^]/.test(s)) return {err:'These sequences are linear: the rule has n, not n².'};
if(/[a-mo-z]/.test(s)) return {err:'Use n for the position number, for example 3n + 2.'};
if(/[^0-9n.+\-*/()]/.test(s)) return {err:'Use numbers, n, +, −, brackets and / for fractions.'};
if(!s) return {err:'Type the rule after the = sign.'};
const pk=()=>s[i],fail=m=>{throw new Error(m);},C=v=>Z(v.a);
function ex(){
var v={a:N(0),b:N(0)},nA=0,nB=0,m=0;
do {
var sn=1;if(pk()==='+'||pk()==='-'){sn=pk()==='-'?-1:1;i++;if(/[+-]/.test(pk())) fail('Two signs in a row: check your + and −.');}
var t=te();m|=t.m;C(t.v)?nB++:nA++;
v={a:add(v.a,mul(t.v.a,N(sn))),b:add(v.b,mul(t.v.b,N(sn)))};
} while(pk()==='+'||pk()==='-');
return {v,m:m||nA>1||nB>1};
}
function te(){
var f=fa(),v=f.v,m=f.m,muls=0,br=f.br,c;
for(;;){
c=pk();
if(c==='/'){i++;var g=fa();if(!C(g.v)||Z(g.v.b)) fail(C(g.v)?'You cannot divide by 0.':'Divide by a number only, not by n.');v={a:div(v.a,g.v.b),b:div(v.b,g.v.b)};m|=g.m;continue;}
if(c==='*'){i++;if(i>=s.length) fail('Something is missing after ×.');}
else if(!(c&&/[n(0-9.]/.test(c))) break;
else if(/[0-9.]/.test(c)) fail('Write the number first: 3n, not n3.');
g=fa();
if(!C(v)&&!C(g.v)) fail('n × n makes n², but these sequences are linear.');
if(f.num&&g.num||f.num&&g.br||f.br||g.br||muls) m=1;
muls++;br=br||g.br;
v=C(v)?{a:mul(g.v.a,v.b),b:mul(g.v.b,v.b)}:{a:mul(v.a,g.v.b),b:mul(v.b,g.v.b)};
}
return {v,m:m||(br&&muls>0)};
}
function fa(){
var c=pk(),r;
if(c==='-'){i++;r=fa();r.v={a:neg(r.v.a),b:neg(r.v.b)};return r;}
if(c==='('){i++;if(pk()===')') fail('There is nothing inside the brackets.');r=ex();if(pk()!==')') fail('A bracket is not closed.');i++;return {v:r.v,m:r.m,br:!C(r.v)};}
if(c==='n'){i++;return {v:{a:N(1),b:N(0)}};}
var mm=s.slice(i).match(/^(\d+\.?\d*|\.\d+)/);
if(!mm) fail(c===')'?'There is a closing bracket without an opening one.':c?'Something is missing before “'+c+'”.':'Your answer stops too early.');
i+=mm[0].length;var p=mm[0].split('.');
return {v:{a:N(0),b:F(+(p[0]+(p[1]||'')),Math.pow(10,(p[1]||'').length))},num:1};
}
try {
var r=ex();
if(i<s.length) fail(pk()===')'?'There is a closing bracket without an opening one.':'I can’t read the end of your answer.');
if(ab(val(r.v.a))>1e6||ab(val(r.v.b))>1e6) fail('Those numbers are too big.');
return {a:r.v.a,b:r.v.b,m:r.m};
} catch(e){return {err:e.message};}
}

// ── marking and hints ──
const no=(kind,feedback)=>({correct:false,kind,feedback});
const at=(a,b,n,D)=>nh(add(mul(a,N(n)),b),D);
function checkRule(q,input){
var r=readRule(input),d=q.d,z=q.z,D=q.D,t1=T(q,1);
if(r.err) return no('parse',r.err);
if(eq(r.a,d)&&eq(r.b,z)) return r.m?no('simplify','That gives the right terms. Now simplify it to one <i>n</i> term and one number, like '+rule(d,z,D,1)+'.'):{correct:true,feedback:'Correct!'};
var h='',k=eq(add(r.a,r.b),t1)?2:1,test=` <span class="wsn-tst">Test it: with <i>n</i> = 1 your rule gives ${at(r.a,r.b,1,D)} and with <i>n</i> = 2 it gives ${at(r.a,r.b,2,D)}, but the sequence starts ${nh(t1,D)}, ${nh(T(q,2),D)}.</span>`;
if(eq(r.a,neg(d))) h=`The terms go ${d[0]<0?'down':'up'} by ${nh(Fr.abs(d),D)} each time, so the difference is ${nh(d,D)} and the rule has ${rule(d,N(0),D,1)}.`;
else if(eq(r.a,d)){
if(eq(r.b,t1)) h=`The ${rule(d,N(0),D,1)} part is right. The number added is the <em>zero term</em>, the term before the first: ${nh(t1,D)} ${d[0]<0?'+ '+nh(Fr.abs(d),D):MI+' '+nh(d,D)} = ${nh(z,D)}.`;
else if(eq(r.b,neg(z))) h=`The ${rule(d,N(0),D,1)} part is right. Check the sign of the number: the zero term is ${nh(z,D)}.`;
else h=`The ${rule(d,N(0),D,1)} part is right. Now find the zero term: go back one step from the first term.`;
}
else if(eq(r.a,t1)&&eq(r.b,d)) h='The number in front of <i>n</i> is the common difference, not the first term.';
else if(eq(r.a,N(1))&&eq(r.b,d)) h=`<i>n</i> ${sg(d)} ${nh(Fr.abs(d),D)} is the term-to-term rule written wrongly: ${tt(d)} each time means ${rule(d,N(0),D,1)} in the nth term.`;
else if(q.k==='two'&&eq(r.a,mul(d,N(q.q-q.p)))) h=`From the ${ord(q.p)} to the ${ord(q.q)} term there are ${q.q-q.p} jumps, so divide the change by ${q.q-q.p} to get the difference.`;
else if(q.k==='two'&&eq(r.a,div(sub(T(q,q.q),T(q,q.p)),N(q.q-q.p+1)))) h=`From the ${ord(q.p)} to the ${ord(q.q)} term there are ${q.q}${MI}${q.p} = ${q.q-q.p} jumps, not ${q.q-q.p+1}.`;
else return no('wrong','Look again: first find the common difference (how much the sequence goes up or down each time).'+test);
return no('wrong',h+` <span class="wsn-tst">Test: <i>n</i> = ${k} gives ${at(r.a,r.b,k,D)}, not ${nh(T(q,k),D)}.</span>`);
}
function diagTerm(q,x){ // the Nth term
var n=q.N,d=q.d,z=q.z,D=q.D,t1=T(q,1),s='';
if(eq(x,add(t1,mul(d,N(n))))) s=`From the 1st term to the ${ord(n)} there are ${n} ${MI} 1 = ${n-1} jumps, not ${n}.`;
else if(eq(x,mul(d,N(n)))) s=`${nh(d,D)} × ${n} is only the ${rule(d,N(0),D,1)} part. Add the zero term too.`;
else if(eq(x,add(mul(t1,N(n)),z))||eq(x,mul(t1,N(n)))) s=`The ${ord(n)} term is not ${n} × the first term. Use the nth term: the difference times <i>n</i>, plus the zero term.`;
else if(eq(x,add(mul(neg(d),N(n)),z))) s='Check the sign of the difference.';
return (s?s+' ':'')+`Find the nth term first, then put <i>n</i> = ${n} into it.`;
}
function diagWhich(q,x){
var n=q.N;
if(x[1]>1) return 'A position is a whole number: the 1st, 2nd, 3rd term…';
if(x[0]===n-1) return `That is the number of jumps from the first term. The first term is position 1, so add 1.`;
return `Write the nth term, then solve ${rule(q.d,q.z,q.D,1)} = ${nh(q.X,q.D)}.`;
}
function checkIn(q,input){
var s=String(input==null?'':input).toLowerCase().replace(/[−–—]/g,'-').trim(),m=s.match(/^(yes|yep|y|no|nope|n)\b/),num=s.match(/-?\d+(\.\d+)?/);
if(!s) return no('parse','Type your answer first.');
if(!m) return no('parse','Answer yes or no. For yes, you can add which term it is, for example <kbd>yes, 33rd</kbd>.');
var y=m[1][0]==='y',p=div(sub(q.X,q.z),q.d),why=`Solve ${rule(q.d,q.z,q.D,1)} = ${nh(q.X,q.D)}: <i>n</i> = ${nh(p,0)}`;
if(y!==q.yes) return no('wrong',q.yes?`It is in the sequence. ${why}, a whole number.`:`${why}, which is not a whole number, so ${nh(q.X,q.D)} is not a term.`);
if(y&&num&&+num[0]!==p[0]&&+num[0]!==val(q.X)) return no('wrong',`Yes, it is a term, but check which one: ${why}.`);
return {correct:true,feedback:'Correct!'};
}

// ── worked steps ──
const cell=(v,n,c)=>`<span class="wsn-c${c?' '+c:''}"><b>${v}</b><small>${n}</small></span>`;
const jmp=(t,c)=>`<span class="wsn-j${c?' '+c:''}">${t}</span>`;
function strip(q){
var D=q.D,j=(q.d[0]<0?'':'+')+nh(q.d,D),o=[cell(nh(q.z,D),'<i>n</i> = 0','wsn-c0'),jmp(j,'wsn-j0')];
for(var n=1;n<=4;n++){o.push(cell(nh(T(q,n),D),'<i>n</i> = '+n));if(n<4) o.push(jmp(j));}
return `<span class="wsn-strip">${o.join('')}</span>`;
}
function gap(q){ // two terms given: the jumps between them
var o=[],D=q.D;
for(var n=q.p;n<=q.q;n++){o.push(cell(n===q.p||n===q.q?nh(T(q,n),D):'?','<i>n</i> = '+n,n===q.p||n===q.q?'':'wsn-cq'));if(n<q.q) o.push(jmp('<i>d</i>'));}
return `<span class="wsn-strip">${o.join('')}</span>`;
}
const row=(c,chip,h)=>({k:'sn',html:`<span class="wsn-row wsn-${c}">${chip?`<span class="wsn-chip">${chip}</span>`:''}<span class="ws-m wsn-line">${h}</span></span>`});
function steps(q){
var d=q.d,z=q.z,D=q.D,t1=T(q,1),R=rule(d,z,D,1,1),o=[],k=q.k,dH=nh(d,D),zH=nh(z,D);
if(k==='two'){
var g=q.q-q.p,ch=sub(T(q,q.q),T(q,q.p));
o.push({k:'sn',html:gap(q)});
o.push(row('d','difference',`${g} jumps: ${nh(T(q,q.q),D)} ${MI} ${nh(T(q,q.p),D).replace(/^−.*/,'($&)')} = ${nh(ch,D)}, so <span class="wsn-hd"><i>d</i> = ${nh(ch,D)} ÷ ${g} = ${dH}</span>`));
o.push(row('z','zero term',`go back ${q.p} jumps from the ${ord(q.p)} term: ${nh(T(q,q.p),D)} ${MI} ${q.p} × ${d[0]<0?'('+dH+')':dH} = <span class="wsn-hz">${zH}</span>`));
} else {
if(k==='rule') o.push(row('d','term-to-term',`${tt(d)} each time, so the difference is <span class="wsn-hd">${dH}</span>`));
o.push({k:'sn',html:strip(q)});
if(k!=='rule') o.push(row('d','difference',`the terms go ${d[0]<0?'down':'up'} by ${nh(Fr.abs(d),D)}, so the rule has <span class="wsn-hd">${rule(d,N(0),D,1)}</span>`));
o.push(row('z','zero term',`the term before the first: ${nh(t1,D)} ${MI} ${d[0]<0?'('+dH+')':dH} = <span class="wsn-hz">${zH}</span>`));
}
o.push(row('r','nth term',`<span class="wsn-rule">${R}</span>`+(k==='rule'?' <small>(position-to-term rule)</small>':'')));
if(k==='term') o.push(row('a',ord(q.N)+' term',`${dH} × ${q.N}${Z(z)?'':' '+(z[0]<0?MI:'+')+' '+nh(Fr.abs(z),D)} = <b class="wsn-ans">${nh(T(q,q.N),D)}</b>`));
if(k==='in'||k==='which'){
var p=div(sub(q.X,z),d);
o.push(row('s','solve',`${rule(d,z,D,1)} = ${nh(q.X,D)} → ${rule(d,N(0),D,1)} = ${nh(sub(q.X,z),D)} → <i>n</i> = ${nh(p,0)}`));
if(k==='which') o.push(row('a','answer',`<b class="wsn-ans">the ${ord(q.N)} term</b>`));
if(k==='in') o.push(row('a',q.yes?'yes':'no',q.yes?`<b class="wsn-ans">Yes</b>: <i>n</i> is a whole number, so ${nh(q.X,D)} is the ${ord(p[0])} term`:`<b class="wsn-ans">No</b>: <i>n</i> = ${nh(p,0)} is not a whole number`));
}
var c1=k==='two'?q.p:1,c2=k==='two'?q.q:4;
o.push(row('ck','check',`<i>n</i> = ${c1}: ${at(d,z,c1,D)} ✓ <span class="wsn-sp"></span><i>n</i> = ${c2}: ${at(d,z,c2,D)} <span class="wsn-tick">✓</span>`));
return o;
}

// ── levels ──
const Q=(k,d,z,x)=>Object.assign({k,d:F(d[0]!==undefined?d[0]:d,d[1]||1),z:F(z[0]!==undefined?z[0]:z,z[1]||1)},x),TP=(w,make)=>({w,make});
var levels={
bronze:{label:'Bronze',templates:[
TP(6,r=>{var d=r.int(2,9);return Q('nth',d,r.int(1-d,9)||1);}),
TP(2,r=>Q('nth',r.int(2,12),0)),
TP(1,r=>Q('nth',1,r.int(2,12))),
TP(2,r=>{var d=r.int(3,9);return Q('nth',d,-r.int(1,d-1));})
]},
silver:{label:'Silver',templates:[
TP(4,r=>{var d=-r.int(2,8);return Q('nth',d,r.int(8,40));}),
TP(3,r=>Q('nth',r.int(2,7),-r.int(8,20))),
TP(3,r=>{var d=r.sign(0.35)*r.int(2,9);return Q('term',d,d<0?r.int(10,40):r.int(-9,12),{N:r.pick([10,12,15,20,25,30,40,50,100])});}),
TP(3,r=>{
var d=r.int(2,9),X=r.pick([100,100,100,50,150,200]),y=r()<0.5,n=Math.round((X-r.int(-5,9))/d),z=X-d*n+(y?0:r.int(1,d-1));
return Q('in',d,z,{X:F(X),yes:y});
})
]},
gold:{label:'Gold',templates:[
TP(3,r=>{var d=r.pick([[1,2],[3,2],[5,2],[1,4],[3,4],[1,5],[2,5],[6,5],[3,10],[7,10],[-1,2],[-3,2],[-1,4]]);return Q('nth',d,[r.int(-12,20),r.pick([2,4,5,10].filter(q=>q%d[1]===0||d[1]%q===0))],{D:1});}),
TP(2,r=>Q('nth',[r.pick([1,2,4,5,-1,-2]),3],[r.int(-6,9),3])),
TP(3,r=>{var p=r.int(2,5),g=r.int(2,6);return Q('two',r.sign(0.3)*r.int(2,9),r.int(-15,15),{p,q:p+g});}),
TP(2,r=>{var d=r.sign(0.4)*r.int(2,9),f=r.int(-8,20);return Q('rule',d,f-d);}),
TP(2,r=>{var d=r.sign(0.25)*r.int(2,9),z=d<0?r.int(60,150):r.int(-12,15),n=r.int(12,45);return Q('which',d,z,{N:n,X:F(d*n+z)});})
]}
};
L.register({
id:'nth-term',
title:'The nth term',
equation:true,
tip:'Type the rule, for example <kbd>3n + 2</kbd>, <kbd>20 - 3n</kbd> or <kbd>0.5n + 1.5</kbd>; a term as a number; yes or no.',
instruction:{bronze:'Find the nth term of each sequence.',silver:'Answer each question about the sequence.',gold:'Answer each question. Give exact answers: decimals or fractions.'},
levels,util:{readRule,rule,T},
make:(q,level)=>{
var d=q.d,z=q.z,D=q.D,t1=T(q,1),t4=T(q,4),k=q.k,S=seqH(q),A,H;
if(Z(d)||[t1,t4].some(t=>ab(val(t))>99)) return null;
if(level==='bronze'&&(val(t1)<1||z[1]>1)) return null;
if(level==='silver'&&k==='nth'&&val(d)>0&&val(t1)>=0) return null;
if(D&&(!ends(z)||Z(z)||[1,2,3,4].some(n=>T(q,n)[1]>1&&!ends(T(q,n))))) return null;
if(!D&&level==='gold'&&k==='nth'&&(d[1]===1||z[1]===1&&[1,2,3,4].every(n=>T(q,n)[1]===1))) return null;
if(k==='two'&&[q.p,q.q].some(n=>ab(val(T(q,n)))>99)) return null;
if(k==='nth'||k==='two'||k==='rule'){
if(k==='nth'){q.text='nth term of '+seqT(q);H=`<span class="wsn-ask">Find the nth term of</span> ${S}`;}
if(k==='two'){q.text=`${ord(q.p)} term ${nt(T(q,q.p))}, ${ord(q.q)} term ${nt(T(q,q.q))}: nth term`;H=`<span class="wsn-ask">The ${ord(q.p)} term is <b>${nh(T(q,q.p))}</b> and the ${ord(q.q)} term is <b>${nh(T(q,q.q))}</b>. Find the nth term.</span>`;}
if(k==='rule'){q.text=`1st term ${nt(t1)}, then ${tt(d)}: nth term`;H=`<span class="wsn-ask">The first term is <b>${nh(t1)}</b> and the term-to-term rule is <b>${tt(d)}</b>. Find the nth term.</span>`;}
q.answerText=rule(d,z,D);q.answerHtml=`<span class="ws-m wsn-a">${rule(d,z,D,1,1)}</span>`;A='nth term =';
q.check=input=>checkRule(q,input);
} else if(k==='term'){
A=T(q,q.N);if(ab(val(A))>999) return null;
q.text=`${ord(q.N)} term of ${seqT(q)}`;H=`<span class="wsn-ask">Find the ${ord(q.N)} term of</span> ${S}`;
q.answerText=nt(A,D);q.answerHtml=`<span class="ws-m wsn-a">${nh(A,D)}</span>`;
var want=A;A=ord(q.N)+' term =';
q.check=input=>L.checkNumber(want,L.readNumber(input),x=>diagTerm(q,x));
} else if(k==='which'){
q.text=`Which term of ${seqT(q,3)} is ${nt(q.X)}?`;H=`<span class="wsn-ask">Which term of</span> ${seqH(q,3)} <span class="wsn-ask">is <b>${nh(q.X)}</b>?</span>`;
q.answerText=`the ${ord(q.N)} term`;q.answerHtml=`<span class="wsn-a">the ${ord(q.N)} term</span>`;A='term number';
q.check=input=>{var s=String(input==null?'':input).toLowerCase().replace(/^\s*(it is|it's)?\s*(the\s*)?/,'').replace(/(\d)\s*(st|nd|rd|th)\b/,'$1').replace(/\s*(term|position)\s*$/,'').replace(/^(term|position)\s*/,'');
return L.checkNumber(F(q.N),L.readNumber(s,'n'),x=>diagWhich(q,x));};
} else {
if(val(q.X)<=val(t1)) return null;
var p=div(sub(q.X,z),d);if(p[1]>1!==!q.yes) return null;
q.text=`Is ${nt(q.X)} in ${seqT(q)}?`;H=`<span class="wsn-ask">Is <b>${nh(q.X)}</b> a term of</span> ${S}`;
q.answerText=q.yes?`Yes, the ${ord(p[0])} term`:'No';q.answerHtml=`<span class="wsn-a">${q.answerText}</span>`;A='yes or no:';
q.check=input=>checkIn(q,input);
}
q.answer=k==='term'?T(q,q.N):k==='which'?F(q.N):null;
q.html=`<span class="ws-m wsn-q">${H}<span class="wsn-al">${A}</span></span>`;
q.steps=steps(q);
return q;
}
});
})();
