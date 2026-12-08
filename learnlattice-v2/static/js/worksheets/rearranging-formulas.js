/* Skill #8: rearranging formulas (Grades 8–10; GCSE A5, Common Core HSA-CED.A.4). Bronze one step, silver two
 (y = 3x + 5, v = u + at), gold roots and powers, (ax + b)/c and the subject twice (ax + b = cx + d).
 Formulas, steps and students' answers go through one parser (/ ÷ ^2 ² √ sqrt π pi; v^2/2s is v²/(2s)).
 Marked by value: right if it gives the subject at six random points, so any equivalent form counts. Then known
 slips, sign, upside down, a missing bracket, a step short, a numeric test. Tests: tests/worksheets-rearranging.test.js */
(()=>{
'use strict';
var L=typeof module!=='undefined'&&module.exports?require('./engine.js'):window.LLWS,MI=L.MINUS;
// nodes {t:n p v g neg r + - * / i ^}: g brackets as typed, i side by side, r square root
const NORM=(s,pi)=>{s=String(s==null?'':s).replace(/[−–—﹣－]/g,'-').replace(/[×·⋅∙]/g,'*').replace(/÷/g,'/').replace(/²/g,'^2').replace(/³/g,'^3')
.replace(/sqrt/gi,'√').replace(/[[{]/g,'(').replace(/[\]}]/g,')').replace(/\s+/g,'');return pi?s.replace(/pi/gi,'π'):s;};
function parse(src,pi){
var s=NORM(src,pi),i=0,m,c,bad=s.match(/[^0-9.a-zA-Zπ½+\-*/^()√]/);
const pk=()=>s[i]||'',no=m=>{throw new Error(m);},go=c=>/[0-9.a-zA-Zπ½(√]/.test(c),N=(t,a,b)=>({t,a,b});
const ex=()=>{var t=tm();while(/[+-]/.test(pk())){var o=s[i++];if(/[+-]/.test(pk())) no('Two signs in a row: check your + and −.');t=N(o,t,tm());}return t;};
const tm=()=>{var t=pr(),o;for(;;) if(/[*/]/.test(pk())){o=s[i++];if(!pk()) no('Something is missing at the end.');t=N(o,t,pr(o==='/'));}else if(go(pk())) t=N('i',t,pw());else return t;};
const pr=d=>{if(pk()==='-'){i++;return N('neg',pr(d));}if(pk()==='+'){i++;return pr(d);}var t=pw();while(go(pk())&&!(d&&pk()==='(')) t=N('i',t,pw());return t;}; // a/2s is a/(2s), 1/3(y − 5) is (1/3)(y − 5)
const pw=()=>{var a=at();while(pk()==='^'){i++;a=N('^',a,pk()==='-'?(i++,N('neg',at())):at());}return a;};
function at(){
c=pk();
if(c==='('){i++;if(pk()===')') no('There is nothing inside the brackets.');var e=ex();if(pk()!==')') no('A bracket is not closed.');i++;return N('g',e);}
if(c==='√'){i++;if(!go(pk())) no('Put what you square root straight after √, in brackets: √( … ).');return N('r',pw());}
if(c==='π'||c==='½'){i++;return c==='π'?N('p'):{t:'n',v:0.5,h:c};}
if((m=s.slice(i).match(/^(\d+\.?\d*|\.\d+)/))){i+=m[0].length;return {t:'n',v:+m[0],h:m[0]};}
if(/[a-zA-Z]/.test(c)){i++;if(/[0-9]/.test(pk())) no('Write the number first: 2x, not x2.');return {t:'v',n:c};}
no(c===')'?'There is a closing bracket without an opening one.':c?'Something is missing before “'+c+'”.':'Your answer stops too early.');
}
if(!s) return {err:'Type your answer first.'};
if(bad) return {err:'I can’t read “'+bad[0]+'”. Use letters, numbers, + − × /, ^2 and √.'};
try {var e=ex();if(i<s.length) no(pk()===')'?'There is a closing bracket without an opening one.':'I can’t read the end of your answer.');return {e};} catch(er){return {err:er.message};}
}
const OP={'+':(a,b)=>a+b,'-':(a,b)=>a-b,'*':(a,b)=>a*b,i:(a,b)=>a*b,'/':(a,b)=>a/b,'^':Math.pow};
const ev=(e,v)=>e.t in OP?OP[e.t](ev(e.a,v),ev(e.b,v)):e.t==='n'?e.v:e.t==='p'?Math.PI:e.t==='v'?(e.n in v?v[e.n]:NaN):e.t==='r'?Math.sqrt(ev(e.a,v)):(e.t==='neg'?-1:1)*ev(e.a,v);
const lets=(e,o)=>{o=o||{};if(e.t==='v') o[e.n]=1;if(e.a) lets(e.a,o);if(e.b) lets(e.b,o);return o;};
const un=e=>e.t==='g'?e.a:e,it=x=>'<i>'+x+'</i>',fr=(t,b)=>`<span class="wrf-fr"><span>${t}</span><span>${b}</span></span>`;
function H(e,S){ // html: fraction bars, powers, roots; the subject coloured
var r=x=>H(x,S),a=e.a,b=e.b,t=e.t;
return t==='n'?e.h:t==='p'?'π':t==='v'?'<i'+(e.n===S?' class="wrf-s"':'')+'>'+e.n+'</i>':t==='g'?'('+r(a)+')':t==='neg'?MI+r(a):
t==='r'?'√<span class="wrf-rt">'+r(un(a))+'</span>':t==='+'?r(a)+' + '+r(b):t==='-'?r(a)+' '+MI+' '+r(b):t==='*'?r(a)+' × '+r(b):
t==='i'?r(a)+(b.t==='n'?' × ':'')+r(b):t==='/'?fr(r(un(a)),r(un(b))):r(a)+'<sup>'+r(un(b))+'</sup>';
}
const P=s=>parse(s).e,side=(s,S)=>H(P(s),S),eqH=(s,S)=>'<span class="ws-m wrf-eq">'+s.split(' = ').map(x=>side(x,S)).join(' = ')+'</span>';

// ── marking ──
const close=(a,b)=>a!==a?b!==b:isFinite(a)&&isFinite(b)&&Math.abs(a-b)<=1e-9*Math.max(1,Math.abs(a),Math.abs(b)); // NaN only matches NaN, ∞ nothing
function pts(q){ // six points where the answer is defined; the subject's value is the answer's value there
if(q.P) return q.P;
for(var r=L.rng(q.text),o=[],k=0;k<600&&o.length<6;k++){
var v={},x;q.vars.forEach(l=>{v[l]=+(0.6+r()*8.8).toFixed(3);});
if(isFinite(x=ev(q.A,v))&&Math.abs(x)>1e-6&&Math.abs(x)<1e6){v[q.s]=x;o.push(v);}
}
return (q.P=o);
}
const eqv=(q,e,f)=>pts(q).every(p=>close(ev(e,p),f?ev(f,p):p[q.s]));
const num=x=>close(x,Math.round(x))?String(Math.round(x)).replace('-',MI):'about '+x.toFixed(2).replace('-',MI);
const SAY={'+':x=>'add '+x+' to both sides','−':x=>'subtract '+x+' from both sides','×':x=>'multiply both sides by '+x,'÷':x=>'divide both sides by '+x,
'√': ()=>'square root both sides','²':()=>'square both sides',e:()=>'expand the bracket',f:(x,S)=>'factorise: take '+it(S)+' out as a common factor'};
const say=(o,S)=>SAY[o[0]](o.length>2?'<span class="ws-m">'+side(o.slice(2))+'</span>':'',S);
function check(q,input){
var no=(kind,feedback)=>({correct:false,kind,feedback}),S=q.s,s=String(input==null?'':input).trim(),p=s.split('='),e,bad,k,v;
const fx=t=>t.toLowerCase()===S.toLowerCase()&&!q.lets[t]?S:t,one=t=>/^[a-zA-Z]$/.test(t);
if(!s) return no('parse','Type your answer first, for example '+it(S)+' = …');
if(s.length>90||p.length>2) return no('parse',p.length>2?'Use one equals sign: '+it(S)+' = …':'That answer is too long.');
if(p[1]!=null){
var a=p[0].trim(),b=p[1].trim();
if(fx(a)===S) s=b;else if(fx(b)===S) s=a;
else return no('parse',one(a)||one(b)?'Make '+it(S)+' the subject: write '+it(S)+' = …':'Write '+it(S)+' = and then your answer.');
}
var pm=/^(±|\+\/?-)/.test(s.trim()),r=parse(s.trim().replace(/^(±|\+\/?-)/,''),q.pi);
if(r.err) return no('parse',r.err);
(function fix(n){if(n.t==='v'&&!q.lets[n.n]){var o=n.n===n.n.toLowerCase()?n.n.toUpperCase():n.n.toLowerCase();if(q.lets[o]) n.n=o;else bad=n.n;}if(n.a) fix(n.a);if(n.b) fix(n.b);})(e=r.e);
if(bad) return no('parse','There is no letter '+it(bad)+' in this formula.');
if(lets(e)[S]) return no('form',it(S)+' must end up on its own: your answer still has '+it(S)+' in it. Get every '+it(S)+' term on one side'+(q.tw?', then factorise.':'.'));
if(eqv(q,e)) return {correct:true,feedback:pm?'Correct! Here the positive square root is the one wanted.':'Correct!'};
for(var w of q.W) if(eqv(q,e,w[0])) return no('wrong',w[1]);
if(eqv(q,{t:'neg',a:q.A},e)) return no('wrong',q.sg);
if(eqv(q,{t:'/',a:{t:'n',v:1},b:q.A},e)) return no('wrong','Your answer is upside down: check which part belongs on top of the fraction.');
var t=NORM(s,q.pi),d=0,alt=[];
for(k=0;k<t.length;k++){
d+=t[k]==='('?1:t[k]===')'?-1:0;
if(t[k]==='/'&&!d) alt.push(['top','('+t.slice(0,k)+')'+t.slice(k)],['bottom',t.slice(0,k+1)+'('+t.slice(k+1)+')']);
if(t[k]==='√'&&t[k+1]!=='(') alt.push(['√',t.slice(0,k+1)+'('+t.slice(k+1)+')']);
}
for(var A of alt){var x=parse(A[1],q.pi);if(x.e&&eqv(q,x.e)) return no('wrong',A[0]==='√'?'Nearly: the √ must cover everything it applies to. Put brackets straight after it: √( … ).':
'Nearly: brackets are missing. The fraction line divides the <em>whole</em> '+A[0]+', so put the '+A[0]+' in brackets.');}
for(k=0;k<q.E.length-1;k++){
var E=q.E[k],F=E.filter(x=>!lets(x)[S]);
if(F.length===1&&eqv(q,e,F[0])) return no('wrong','You have found <span class="ws-m">'+H(E[lets(E[0])[S]?0:1],S)+'</span>, not '+it(S)+' on its own. Next step: '+say(q.ops[k+1],S)+'.');
}
for(var R=L.rng(q.text+'#'),B=null,X,Y;k<400;k++){ // last resort: a test with whole numbers where the answer is whole
v={};q.vars.forEach(l=>{v[l]=R.int(1,9);});
if(!isFinite(X=ev(q.A,v))||close(X,isFinite(Y=ev(e,v))?Y:X+1)) continue;
if(!B||X>0&&close(X,Math.round(X))){B={v,X,Y};if(X>0&&close(X,Math.round(X))) break;}
}
return no('wrong',(B?'Substitute to check: when '+q.vars.map(l=>it(l)+' = '+B.v[l]).join(', ')+', '+it(S)+' should be '+num(B.X)+', but your answer gives '+(isFinite(B.Y)?num(B.Y):'no value')+'. ':'')+q.go);
}

// ── templates: Z(formula, subject, 'op:equation|…' balance steps, 'wrong~hint|…' known slips (o: order, s: signs),
// m: a function machine (one undo per step), tw: the subject twice) ──
const sg=n=>n<0?' '+MI+' '+(-n):' + '+n,iv=n=>(n<0?'+ ':MI+' ')+Math.abs(n),T=(w,make)=>({w,make}),Z=(f,s,st,w,m,tw)=>({f,s,st,w,m,tw});
const XY=['yx','yx','yx','yx','pq','mn','st'],m=s=>'<span class="ws-m">'+s.split(' = ').map(x=>side(x)).join(' = ')+'</span>';
const PR=['Alw','VIR','Fma','dst','PIV','WFd','pmv','QIt'],QU=['sdt','DmV','IVR','avt','PFA'],SU=['pqr','Tmn','Pab','khj'];
const four=r=>{for(var o=[],c;o.length<4;) if(o.indexOf(c=r.pick('abcdkmnpqrt'.split('')))<0) o.push(c);return o;};
const MUL=(a,X)=>`${a}${it(X)} means ${a} × ${it(X)}. Undo × with ÷: divide both sides by ${a}.`,ROOT='Square root the whole side at once: the square root of a sum is not the sum of the square roots.';
const HALF='½ means halve, so undo it by doubling: multiply both sides by 2.',UNX=t=>t+' means a product: undo × with ÷.';
// science formulas only vary by subject: pooled, so two versions rarely get the same one in the same place
const pool=(w,list)=>T(w,r=>list[r.weighted(list)].make(r));
const lin=(r,k)=>{var p=r.pick(XY),a=r.int(2,9),b=r.int(1,k||12)*r.sign(0.4);return [p[0],p[1],a,b,p[0]+sg(-b)];};
var levels={
bronze: {label:'Bronze',templates:[
T(3,r=>{var [Y,X]=r.pick(XY),b=r.int(2,15)*r.sign(0.45);return Z(b>0&&r()<0.3?`${Y} = ${b} + ${X}`:`${Y} = ${X}${sg(b)}`,X,`${iv(b)}:${Y}${sg(-b)} = ${X}`,`${Y}${sg(b)}~s`,1);}),
T(3,r=>{var [Y,X]=r.pick(XY),a=r.int(2,12);return Z(`${Y} = ${a}${X}`,X,`÷ ${a}:${Y}/${a} = ${X}`,`${a}${Y}~${MUL(a,X)}|${Y} − ${a}~${MUL(a,X)}`,1);}),
T(2,r=>{var [Y,X]=r.pick(XY),a=r.int(2,12);return Z(`${Y} = ${X}/${a}`,X,`× ${a}:${a}${Y} = ${X}`,`${Y}/${a}~${it(X)} is divided by ${a}. Undo ÷ with ×: multiply both sides by ${a}.`,1);}),
pool(7,[
T(16,r=>{var [A,b,c]=r.pick(PR),s=r()<0.5?b:c,o=s===b?c:b;return Z(`${A} = ${b}${c}`,s,`÷ ${o}:${A}/${o} = ${s}`,`${A}${o}~${MUL(it(o),s)}|${A} − ${o}~${MUL(it(o),s)}`,1);}),
T(10,r=>{var [A,b,c]=r.pick(SU),s=r()<0.5?b:c,o=s===b?c:b;return r()<0.6?Z(`${A} = ${b} + ${c}`,s,`− ${o}:${A} − ${o} = ${s}`,`${A} + ${o}~s`,1):Z(`${A} = ${b} − ${c}`,b,`+ ${c}:${A} + ${c} = ${b}`,`${A} − ${c}~s`,1);}),
T(5,r=>{var [S,d,t]=r.pick(QU);return Z(`${S} = ${d}/${t}`,d,`× ${t}:${S}${t} = ${d}`,`${S}/${t}~${it(d)} is divided by ${it(t)}. Undo ÷ with ×: multiply both sides by ${it(t)}.`,1);})])
]},
silver: {label:'Silver',templates:[
T(5,r=>{var [Y,X,a,b,Yb]=lin(r);return Z(b>0&&r()<0.25?`${Y} = ${b} + ${a}${X}`:`${Y} = ${a}${X}${sg(b)}`,X,`${iv(b)}:${Yb} = ${a}${X}|÷ ${a}:(${Yb})/${a} = ${X}`,`${Y}/${a}${sg(-b)}~o|(${Y}${sg(b)})/${a}~s`,1);}),
T(2,r=>{var [Y,X,a,b,Yb]=lin(r);return Z(`${Y} = ${X}/${a}${sg(b)}`,X,`${iv(b)}:${Yb} = ${X}/${a}|× ${a}:${a}(${Yb}) = ${X}`,`${a}${Y}${sg(-b)}~o|${a}(${Y}${sg(b)})~s`,1);}),
T(2,r=>{var [Y,X,a,b,Yb]=lin(r);return Z(`${Y} = (${X}${sg(b)})/${a}`,X,`× ${a}:${a}${Y} = ${X}${sg(b)}|${iv(b)}:${a}${Y}${sg(-b)} = ${X}`,`${a}(${Yb})~o|${Y}/${a}${sg(-b)}~o|${a}${Y}${sg(b)}~s`,1);}),
T(2,r=>{var [Y,X,a,b]=lin(r);return Z(`${Y} = ${a}(${X}${sg(b)})`,X,`÷ ${a}:${Y}/${a} = ${X}${sg(b)}|${iv(b)}:${Y}/${a}${sg(-b)} = ${X}`,`(${Y}${sg(-b)})/${a}~o|${Y}/${a}${sg(b)}~s`,1);}),
T(2,r=>{var [Y,X,a]=lin(r),b=r.int(5,20);return Z(`${Y} = ${b} − ${a}${X}`,X,`+ ${a}${X}:${Y} + ${a}${X} = ${b}|− ${Y}:${a}${X} = ${b} − ${Y}|÷ ${a}:${X} = (${b} − ${Y})/${a}`,
`(${Y} − ${b})/${a}~Check the signs: ${a}${it(X)} is <em>subtracted</em> from ${b}. Add ${a}${it(X)} to both sides first, so the ${it(X)} term is positive.`);}),
pool(7,[
T(3,r=>{var s=r.pick('aattu'.split('')),o=s==='a'?'t':'a';return s==='u'?Z('v = u + at','u','− at:v − at = u','v + at~s',1):Z('v = u + at',s,`− u:v − u = at|÷ ${o}:(v − u)/${o} = ${s}`,`v/${o} − u~o|(v + u)/${o}~s`,1);}),
T(3,r=>{var s=r.pick('xxmc'.split('')),o=s==='x'?'m':'x';return s==='c'?Z('y = mx + c','c','− mx:y − mx = c','y + mx~s',1):Z('y = mx + c',s,`− c:y − c = mx|÷ ${o}:(y − c)/${o} = ${s}`,`y/${o} − c~o|(y + c)/${o}~s`,1);}),
T(2,r=>{var s=r.pick(['l','w']),o=s==='l'?'w':'l';return Z('P = 2l + 2w',s,`− 2${o}:P − 2${o} = 2${s}|÷ 2:(P − 2${o})/2 = ${s}`,`P/2 − 2${o}~o|(P + 2${o})/2~s`,1);}),
T(2,r=>{var s=r.pick(['h','b']),o=s==='h'?'b':'h';return Z('A = ½bh',s,`× 2:2A = bh|÷ ${o}:2A/${o} = ${s}`,`A/(2${o})~${HALF}|A/${o}~Do not forget the ½. ${HALF}`,1);}),
T(5,r=>{var [S,d,t]=r.pick(QU);return Z(`${S} = ${d}/${t}`,t,`× ${t}:${S}${t} = ${d}|÷ ${S}:${t} = ${d}/${S}`,`${d}${S}~${it(t)} is on the bottom of the fraction. Multiply both sides by ${it(t)} to bring it up, then divide by ${it(S)}.`);}),
T(2,r=>r()<0.5?Z('A = ½(a + b)h','h','× 2:2A = (a + b)h|÷ (a + b):2A/(a + b) = h',`A/(2(a + b))~${HALF}`,1):Z('A = ½(a + b)h','a','× 2:2A = (a + b)h|÷ h:2A/h = a + b|− b:2A/h − b = a',`A/(2h) − b~${HALF}`,1)),
T(1,()=>Z('C = 2πr','r','÷ 2π:C/(2π) = r',`C − 2π~${UNX('2π<i>r</i>')}|2πC~${UNX('2π<i>r</i>')}`,1))]),
T(2,r=>{var [A,b,c,d]=four(r);return Z(`${A} = ${b}${c} + ${d}`,b,`− ${d}:${A} − ${d} = ${b}${c}|÷ ${c}:(${A} − ${d})/${c} = ${b}`,`${A}/${c} − ${d}~o|(${A} + ${d})/${c}~s`,1);}),
]},
gold: {label:'Gold',templates:[
pool(7,[
T(4,r=>{var s=r.pick('aasuv'.split('')),o=s==='a'?'s':'a',f='v² = u² + 2as';
return s==='u'?Z(f,s,'− 2as:v² − 2as = u²|√:√(v² − 2as) = u',`v − √(2as)~${ROOT}|√(v² + 2as)~s`):s==='v'?Z(f,s,'√:v = √(u² + 2as)',`u + √(2as)~${ROOT}`):
Z(f,s,`− u²:v² − u² = 2as|÷ 2${o}:(v² − u²)/(2${o}) = ${s}`,`(v − u)/(2${o})~<i>v</i>² and <i>u</i>² stay squared: subtract <i>u</i>², do not take square roots.|(v² + u²)/(2${o})~s`);}),
T(3,r=>[Z('A = πr²','r','÷ π:A/π = r²|√:√(A/π) = r',`√(A − π)~${UNX('π<i>r</i>²')}`,1),Z('V = πr²h','r','÷ πh:V/(πh) = r²|√:√(V/(πh)) = r',`√(V − πh)~${UNX('π<i>r</i>²<i>h</i>')}`,1),
Z('V = πr²h','h','÷ πr²:V/(πr²) = h',`V − πr²~${UNX('π<i>r</i>²<i>h</i>')}`,1)][r.int(0,2)]),
T(3,r=>[Z('E = ½mv²','v','× 2:2E = mv²|÷ m:2E/m = v²|√:√(2E/m) = v',`√(E/(2m))~${HALF}`,1),Z('E = ½mv²','m','× 2:2E = mv²|÷ v²:2E/v² = m',`E/(2v²)~${HALF}|2E/v~<i>v</i> is squared: divide by <i>v</i>².`,1),
Z('E = mc²','c','÷ m:E/m = c²|√:√(E/m) = c',`√(E − m)~${UNX('<i>mc</i>²')}`,1)][r.int(0,2)]),
T(2,r=>r()<0.6?Z('T = 2π√(l/g)','l','÷ 2π:T/(2π) = √(l/g)|²:T²/(4π²) = l/g|× g:gT²/(4π²) = l','gT/(2π)~To undo √, square both sides.|T²/(4π²g)~<i>l</i> is divided by <i>g</i>: multiply both sides by <i>g</i>.',1):
Z('T = 2π√(l/g)','g','÷ 2π:T/(2π) = √(l/g)|²:T²/(4π²) = l/g|× g:gT²/(4π²) = l|× 4π²:gT² = 4π²l|÷ T²:g = 4π²l/T²','4π²l/T~<i>T</i> is squared too: divide by <i>T</i>².'))]),
T(2,r=>{var [Y,X,a,b]=lin(r,9),c=r.int(2,7),cy;if(a===c) c++;while(L.gcd(a,b)>1) b+=Math.sign(b);cy=c+Y+sg(-b);
return Z(`${Y} = (${a}${X}${sg(b)})/${c}`,X,`× ${c}:${c}${Y} = ${a}${X}${sg(b)}|${iv(b)}:${cy} = ${a}${X}|÷ ${a}:(${cy})/${a} = ${X}`,`(${c}${Y}${sg(b)})/${a}~s|${c}(${Y}${sg(-b)})/${a}~o`,1);}),
T(2,r=>{var [a,b,c,d]=four(r),X=r.pick('xxy'.split(''));
return Z(`${a}${X} + ${b} = ${c}${X} + ${d}`,X,`− ${c}${X}:${a}${X} − ${c}${X} + ${b} = ${d}|− ${b}:${a}${X} − ${c}${X} = ${d} − ${b}|f:${X}(${a} − ${c}) = ${d} − ${b}|÷ (${a} − ${c}):${X} = (${d} − ${b})/(${a} − ${c})`,
`(${d} + ${b})/(${a} − ${c})~s|(${d} − ${b})/(${a} + ${c})~s|(${d} − ${b})/${a}~${it(X)} is in two terms. Collect them on one side, then factorise: ${m(`${a}${X} − ${c}${X} = ${X}(${a} − ${c})`)}.`,0,1);}),
T(1,r=>{var [a,b]=four(r),k=r.int(2,9),X=r.pick(['x','y']);
return Z(`${k}${X} + ${a} = ${b}${X}`,X,`− ${k}${X}:${a} = ${b}${X} − ${k}${X}|f:${a} = ${X}(${b} − ${k})|÷ (${b} − ${k}):${a}/(${b} − ${k}) = ${X}`,`${a}/(${k} − ${b})~s`,0,1);}),
T(2,r=>{var a=r.int(1,9),B=r.int(1,9),b=B>1?B:'';
return Z(`y = (x + ${a})/(x − ${B})`,'x',`× (x − ${B}):y(x − ${B}) = x + ${a}|e:xy − ${b}y = x + ${a}|+ ${b}y:xy = x + ${a} + ${b}y|− x:xy − x = ${a} + ${b}y|f:x(y − 1) = ${a} + ${b}y|÷ (y − 1):x = (${a} + ${b}y)/(y − 1)`,
`(${a} + ${b}y)/y~Factorise carefully: <i>xy</i> − <i>x</i> = <i>x</i>(<i>y</i> − 1). The <i>x</i> on its own is 1<i>x</i>.|(${a} − ${b}y)/(y − 1)~s|(${a} + ${b}y)/(1 − y)~s`,0,1);}),
T(1,r=>{var [Y,X,a,b,Yb]=lin(r,20);return Z(`${Y} = ${a}${X}²${sg(b)}`,X,`${iv(b)}:${Yb} = ${a}${X}²|÷ ${a}:(${Yb})/${a} = ${X}²|√:√((${Yb})/${a}) = ${X}`,`√(${Yb})/${a}~${ROOT}|√(${Y}/${a}${sg(-b)})~o`,1);}),
T(1,r=>{var [a,b,c]=four(r),X=r.pick(['x','y']);
return Z(`${a}(${X} − ${b}) = ${c}${X}`,X,`e:${a}${X} − ${a}${b} = ${c}${X}|+ ${a}${b}:${a}${X} = ${c}${X} + ${a}${b}|− ${c}${X}:${a}${X} − ${c}${X} = ${a}${b}|f:${X}(${a} − ${c}) = ${a}${b}|÷ (${a} − ${c}):${X} = ${a}${b}/(${a} − ${c})`,
`${a}${b}/(${c} − ${a})~s|${b}/(${a} − ${c})~Expand the bracket first: ${it(a)} multiplies both terms, so ${m(`${a}(${X} − ${b}) = ${a}${X} − ${a}${b}`)}.`,0,1);}),
]}
};

// ── a question from a template ──
const INV={'+':'−','−':'+','×':'÷','÷':'×','√':'²','²':'√'},CAT={'+':'as','−':'as','×':'md','÷':'md','√':'pw','²':'pw',e:'ef',f:'ef'};
const lab=o=>({e:'Expand',f:'Factorise','√':'√','²':'( )²'})[o[0]]||o[0]+' '+side(o.slice(2));
function mach(q,f){ // build the subject, then undo in reverse order
var bx=(x,c)=>`<b class="wrf-box${c?' wrf-sb':''}">${side(x,q.s)}</b>`,lhs=f.split(' = ')[0];
const row=(k,a,ops,b,c)=>`<span class="wrf-mrow"><small>${k}</small>${bx(a,c)}${ops.map(o=>`<i>→</i><span class="wrf-op wrf-${CAT[o[0]]} ws-m">${lab(o)}</span>`).join('')}<i>→</i>${bx(b,!c)}</span>`;
return `<span class="wrf-mach">${row('Build',q.s,q.ops.slice().reverse().map(o=>INV[o[0]]+o.slice(1)),lhs,1)}${row('Undo',lhs,q.ops,q.s)}</span>`;
}
function make(t){
var S=t.s,st=t.st.split('|').map(x=>x.split(':')),last=st[st.length-1][1].split(' = '),ans=last[0]===S?last[1]:last[0],f=t.f.split(' = ').map(P),ls=Object.assign(lets(f[0]),lets(f[1]));
var q={s:S,text:`Make ${S} the subject of ${t.f}`,pi:/π/.test(t.f),A:P(ans),lets:ls,vars:Object.keys(ls).filter(l=>l!==S).sort(),tw:t.tw,
ops: st.map(x=>x[0]),E:st.map(x=>x[1].split(' = ').map(P)),answerText:S+' = '+ans,wrong:t.w};
var ord=q.ops.map(o=>say(o,S)).join(', then ')+'.';
q.go=(t.tw?'The steps: ':'Undo the operations in reverse order: ')+ord;
q.sg=t.tw?'Check the signs: a term that moves to the other side changes sign. The steps: '+ord:'Check the signs. Each step does the <em>opposite</em>: '+ord;
q.W=t.w.split('|').map(w=>(w=w.split('~'),[P(w[0]),w[1]==='o'?'Undo in reverse order: the last thing done to '+it(S)+' is undone first. So '+ord:w[1]==='s'?q.sg:w[1]]));
q.html=`<span class="wrf-q">Make <i class="wrf-s">${S}</i> the subject of ${eqH(t.f,S)}<span class="wrf-al"><i>${S}</i> =</span></span>`;
q.answerHtml=`<span class="ws-m wrf-ans"><i>${S}</i> = ${side(ans)}</span>`;
q.steps=[{k:'rf',html:'<span class="wrf-row wrf-first">'+eqH(t.f,S)+'</span>'}].concat(t.m?[{k:'mach',html:mach(q,t.f)}]:[],
st.map(x=>({k:'rf',op:x[0],eq:x[1],html:`<span class="wrf-row"><span class="wrf-chip wrf-${CAT[x[0][0]]}"><b class="ws-m">${lab(x[0])}</b> <small>${say(x[0],S)}</small></span>${eqH(x[1],S)}</span>`})),
last[0]===S?[]:[{k:'rf',f:'fin',html:'<span class="wrf-row wrf-fin"><small>so</small> '+q.answerHtml+'</span>'}]);
q.check=input=>check(q,input);
return pts(q).length<6?null:q;
}
const I='Make the letter shown the subject.';
L.register({
id: 'rearranging-formulas',
title: 'Rearranging formulas',
equation: true,
tip: 'Type <kbd>x = (y - 5)/3</kbd>: <kbd>/</kbd> for a fraction, <kbd>^2</kbd> for squared, <kbd>sqrt( )</kbd> for √.',
instruction: {bronze: I,silver: I,gold: I},
levels,util:{parse,ev,H},make
});
// online: show how the answer is read (fraction bars, powers, roots), so a missing bracket shows before Check
if(typeof document!=='undefined') document.addEventListener('input',e=>{
var t=e.target,li=t.closest&&t.closest('[data-skill="rearranging-formulas"] [data-q]'),S=li&&li.querySelector('.wrf-s'),v=t.value,p=v.split('='),r;
if(!S||!v.trim()) return;
var k=p.length===2?(p[0].trim().length===1?0:1):-1,n=k<0?S.textContent:p[k].trim();
r=parse((k<0?v:p[1-k]).trim().replace(/^(±|\+\/?-)/,''),/π/.test(li.textContent));
if(r.e) li.querySelector('.ws-echo').innerHTML='Read as: <span class="ws-m">'+(/^[a-zA-Z]$/.test(n)?'<i>'+n+'</i> = ':'')+H(r.e,S.textContent)+'</span>';
});
})();
