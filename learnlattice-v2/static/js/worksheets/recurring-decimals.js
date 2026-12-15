/* Skill (Number, Grades 8–10): fractions and recurring decimals. Bronze: terminating or recurring (the prime factors of
 the simplified denominator), a fraction to a decimal by short division, a recurring decimal in dot notation; silver:
 0.7̇ and 0.4̇5̇ (one or two repeating digits) to a fraction in its simplest form by 10x − x or 100x − x; gold (usually
 Extended): mixed decimals such as 0.16̇ and 0.24̇5̇, "prove that 0.27̇ = 5/18", ordering fractions and recurring decimals.
 Worked solutions: the bus stop with the remainder that comes back ringed, prime factor chips, and the two lines whose
 repeating tails cancel when subtracted. Everything exact with integer fractions (LLWS.frac): no floating point.
 Tests: tests/worksheets-recurring-decimals.test.js */
(()=>{
'use strict';
var L=typeof module!=='undefined'&&module.exports?require('./engine.js'):window.LLWS;
const Fr=L.frac,{F,eq}=Fr,gcd=L.gcd,T=k=>Math.pow(10,k),DOT='̇';
const fl=(f,k)=>{var a=f[0]*T(k||0);return (a-a%f[1])/f[1];}; // floor(f × 10^k), exact for whole numbers
const cmp=(a,b)=>a[0]*b[1]-b[0]*a[1];
// n/d (n ≥ 0) by long division: whole part w, digits before the repeat (pre), the repeating block (rep), the remainder
// carried into each decimal place (rs) and the remainder that comes back (back). Long division stops at the first
// remainder seen twice, so pre and rep are always the shortest (the standard dot notation).
function ex(f){var d=f[1],w=Math.floor(f[0]/d),r=f[0]%d,seen={},ds='',rs=[];
  while(r&&!(r in seen)){seen[r]=ds.length;rs.push(r);r*=10;ds+=Math.floor(r/d);r%=d;}
  var s=r?seen[r]:ds.length;return {w,pre:ds.slice(0,s),rep:ds.slice(s),rs,back:r,f};}
const val=x=>{var a=x.pre.length,p=x.rep.length,A=+(x.w+x.pre);return p?F(+(x.w+x.pre+x.rep)-A,T(a)*(T(p)-1)):F(A,T(a));};
const dT=x=>x.w+(x.pre||x.rep?'.':'')+x.pre+[...x.rep].map((c,i,a)=>c+(!i||i===a.length-1?DOT:'')).join('');
const dH=x=>`<span class="wrd-n">${x.w}${x.pre||x.rep?'.':''}${x.pre}${[...x.rep].map((c,i,a)=>!i||i===a.length-1?`<span class="wrd-d">${c}</span>`:c).join('')}</span>`;
const lg=(x,c)=>x.w+'.'+x.pre+(c?`<span class="wrd-tl">${x.rep.repeat(x.rep.length>2?2:3)}…</span>`:x.rep.repeat(x.rep.length>2?2:3)+'…');
const sh=(x,k)=>ex(F(x.f[0]*T(k),x.f[1]));
// a fraction: [n, d] as given (not simplified); text 7/40 or 1 4/9, html stacked
const fT=f=>f[1]===1?''+f[0]:f[0]>f[1]?Math.floor(f[0]/f[1])+' '+f[0]%f[1]+'/'+f[1]:f[0]+'/'+f[1];
const fH=f=>f[1]===1?''+f[0]:(f[0]>f[1]?Math.floor(f[0]/f[1]):'')+`<span class="wrd-fx"><span>${f[0]>f[1]?f[0]%f[1]:f[0]}</span><span>${f[1]}</span></span>`;
const iT=f=>f[0]+'/'+f[1],iH=f=>`<span class="wrd-fx"><span>${f[0]}</span><span>${f[1]}</span></span>`;
const pf=n=>{var o=[],p=2;while(n>1){while(n%p===0){o.push(p);n/=p;}p++;}return o;};
const row=(c,lab,h)=>({k:'rd',html:`<span class="wrd-row wrd-r${c}"><span class="wrd-chip">${lab}</span><span class="ws-m wrd-line">${h}</span></span>`});
const vis=h=>({k:'rd',html:`<div class="wrd-row wrd-vis">${h}</div>`}),cv=(c,t)=>`<b class="wrd-v wrd-r${c}">${t}</b>`;
const fin=h=>({k:'rd',f:'fin',html:`<span class="wrd-row wrd-fin"><span class="ws-m">${h}</span></span>`});
// short division n ÷ d: quotient digits on top (the repeating block coloured), remainders carried as small digits; the
// remainder that comes back is ringed both times
function bus(n,d,x){
  var nd=String(n),dec=x.pre+x.rep,s=x.pre.length,K=dec.length+(x.rep?1:0),t='<i></i>',b=`<i class="wrd-dv">${d}</i>`,r=0,i,ld=1;
  for(i=0;i<nd.length;i++){var c=r*10+ +nd[i],q=Math.floor(c/d);if(q||i===nd.length-1) ld=0;t+=`<i class="wrd-q">${ld?'':q}</i>`;b+=`<i>${r?`<sup>${r}</sup>`:''}${nd[i]}</i>`;r=c%d;}
  t+='<i class="wrd-q wrd-p">.</i>';b+='<i class="wrd-p">.</i>';
  for(i=0;i<K;i++){var ri=i<dec.length?x.rs[i]:x.back,hl=x.rep&&(i===s||i===dec.length)?' class="wrd-hl"':'';
    t+=`<i class="wrd-q${i>=s&&i<dec.length?' wrd-rp':''}">${i<dec.length?dec[i]:'…'}</i>`;b+=`<i${i<dec.length?'':' class="wrd-z"'}><sup${hl}>${ri}</sup>0</i>`;}
  return `<div class="wrd-bus" style="grid-template-columns:auto repeat(${nd.length},1.3em) .55em repeat(${K},1.3em)">${t}${b}</div>`;
}
// the subtraction: 10^(a+p)x and 10^a x have the same tail, so it cancels
function sub(x,a,p){
  var A=sh(x,a+p),B=sh(x,a),tl=x.rep.repeat(p>1?2:4)+'…',I=fl(A.f),J=fl(B.f),K=T(a+p)-T(a);
  const r=(o,l,v,tail)=>`<i class="wrd-o">${o}</i><i>${l}</i><i>=</i><i class="wrd-i">${v}</i><i class="wrd-t">${tail}</i>`;
  return `<div class="wrd-sub">${r('',T(a+p)+'x',I,'.'+tl)}${r('−',(a?T(a):'')+'x',J,'.'+tl)}<i class="wrd-ln"></i>${r('',K+'x',I-J,'')}</div>`;
}
// x = the decimal, multiply, subtract, divide, simplify
function conv(x,lab){
  var a=x.pre.length,p=x.rep.length,K=T(a+p)-T(a),N=fl(sh(x,a+p).f)-fl(sh(x,a).f),g=gcd(N,K),st=[];
  st.push(row('x','let x',`x = ${lg(x,1)}`));
  if(a) st.push(row('k','× '+T(a),`move the digit${a>1?'s':''} that do${a>1?'':'es'} not repeat (${x.pre}) in front of the point: ${T(a)}x = ${lg(sh(x,a),1)}`));
  st.push(row('n','× '+T(a+p),`${p} digit${p>1?'s':''} repeat${p>1?'':'s'}, so ${a?'multiply by '+T(p)+' more':'multiply by '+T(p)}: ${T(a+p)}x = ${lg(sh(x,a+p),1)}`));
  st.push(vis(sub(x,a,p)),row('d','÷ '+K,`the repeating tails cancel: ${K}x = ${N}, so x = ${iH([N,K])}`));
  if(g>1) st.push(row('s','÷ '+g,`simplify: ${iH([N,K])} = ${cv('s',iH([N/g,K/g]))}`));
  st.push(fin(`${dH(x)} = ${cv('a',(lab?iH:fH)(F(N,K)))}${lab||''}`));
  return {st,K,N};
}
const NO=(kind,feedback)=>({correct:false,kind,feedback}),YES={correct:true,feedback:'Correct!'};
function make(z){
  var k=z.k,q={k},txt,h,A,at,ah,st=[];
  if(k==='tr'){
    var f=F(z.n,z.d),g=z.d/f[1],ps=pf(f[1]),ok=Fr.ends(f),x=ex(f);if(z.n>=z.d||f[1]<2) return null;
    A=ok?'terminating':'recurring';txt=`Will ${z.n}/${z.d} be a terminating or a recurring decimal?`;h=`Will ${iH([z.n,z.d])} be a terminating or a recurring decimal?`;
    if(g>1) st.push(row('s','simplify',`${iH([z.n,z.d])} = ${iH(f)} <small>(÷ ${g}): look at the simplified denominator</small>`));
    st.push(row('p','primes',`${f[1]} = ${ps.map(p=>`<b class="wrd-pf${p===2||p===5?'':' wrd-bad'}">${p}</b>`).join(' × ')}`));
    st.push(row(ok?'a':'n',ok?'only 2, 5':'not only 2, 5',ok?`10 = 2 × 5, so ${f[1]} goes into a power of 10: the decimal stops`:`${f[1]} has the prime factor ${ps.filter(p=>p!==2&&p!==5)[0]}, which never goes into a power of 10: the digits repeat`));
    st.push(fin(`${cv('a',A)}: ${iH(f)} = ${dH(x)}`));q.x=x;
  } else if(k==='cv'||k==='dot'){
    var f2=F(z.n,z.d),x2=ex(f2);A=dT(x2);q.x=x2;at=A;ah=dH(x2);
    if(k==='cv'){if(z.n>=z.d||f2[1]!==z.d) return null;txt=`Write ${z.n}/${z.d} as a decimal.`;h=`Write ${iH([z.n,z.d])} as a decimal.`;
      st.push(vis(bus(z.n,z.d,x2)));
      st.push(x2.rep?row('n','repeat',`remainder ${cv('n',x2.back)} comes back, so the division never stops: ${x2.rep.length>1?'the block '+x2.rep:'the '+x2.rep} repeats for ever`):row('a','stop','the remainder reaches 0, so the decimal stops'));
      if(x2.rep) st.push(row('k','dots',`dot${x2.rep.length>1?'s over the first and last digit of the block':' over the repeating digit'}: ${lg(x2)} = ${dH(x2)}`));
      st.push(fin(`${iH([z.n,z.d])} = ${cv('a',ah)}`));
    } else {if(!x2.rep) return null;txt=`Write ${lg(x2)} using dot notation.`;h=`Write ${lg(x2)} using dot notation.`;
      st.push(row('x','spot',`the repeat starts ${x2.pre?'after '+x2.pre:'straight after the point'}: ${x2.w}.${x2.pre}${[0,1,2].slice(0,x2.rep.length>2?2:3).map(i=>`<b class="wrd-bk wrd-bk${i}">${x2.rep}</b>`).join('')}…`));
      st.push(row('k','dots',x2.rep.length>1?`one dot over the first digit (${x2.rep[0]}) and one over the last digit (${x2.rep.slice(-1)}) of the block ${x2.rep}`:`one dot over the repeating ${x2.rep}`),fin(cv('a',ah)));
    }
  } else if(k==='rf'||k==='rfm'||k==='prf'){
    var x3=ex(F(z.n,z.d));if(!x3.rep) return null;q.x=x3;
    var src=z.lg?lg(x3):dT(x3),srh=z.lg?lg(x3):dH(x3),c3=conv(x3,k==='prf'?', as required':'');st=c3.st;Object.assign(q,{K:c3.K,N:c3.N});
    if(k==='prf'){var gf=F(z.n,z.d);A=F(c3.N,c3.K);txt=`Prove that ${dT(x3)} = ${iT(gf)}.`;h=`Prove that ${dH(x3)} = ${iH(gf)}.`;
      at=`${c3.K}x = ${c3.N}, so x = ${c3.N}/${c3.K} = ${iT(gf)}`;ah=`${c3.K}x = ${c3.N}, so x = ${iH([c3.N,c3.K])} = ${iH(gf)}`;}
    else {A=F(z.n,z.d);txt=`Write ${src} as a fraction in its simplest form.`;h=`Write ${srh} as a fraction in its simplest form.`;at=fT(A);ah=fH(A);}
  } else if(k==='ord'){
    var it=z.l.map(o=>o.f?{v:F(o.f[0],o.f[1]),t:iT(o.f),h:iH(o.f)}:(o=ex(F(o.n,o.d)),{v:o.f,t:dT(o),h:dH(o)})),srt=it.slice().sort((a,b)=>cmp(a.v,b.v));
    if(srt.some((o,i)=>i&&!cmp(o.v,srt[i-1].v))) return null;
    var dp=3;while(srt.some((o,i)=>i&&fl(o.v,dp)===fl(srt[i-1].v,dp))) dp++;
    A=srt.map(o=>o.v);txt='Write in order, smallest first: '+it.map(o=>o.t).join(', ');h='Write in order, smallest first: '+it.map(o=>o.h).join(', ');
    at=srt.map(o=>o.t).join(', ');ah=srt.map(o=>o.h).join(', ');q.items=it;
    const ds=v=>{var n=fl(v,dp),s=String(n).padStart(dp+1,'0');return s.slice(0,-dp)+'.'+s.slice(-dp)+(eq(F(n,T(dp)),v)?'':'…');};
    st.push(row('k','decimals',`write each as a decimal to ${dp} places (… means it carries on)`),
      vis('<div class="wrd-ord">'+it.map(o=>`<i class="wrd-rk">${srt.indexOf(o)+1}</i><i>${o.h}</i><i>→</i><i class="wrd-dg">${ds(o.v)}</i>`).join('')+'</div>'),
      row('n','compare','compare place by place from the left'),fin(srt.map((o,i)=>`<span class="wrd-o${i}">${o.h}</span>`).join(' &lt; ')));
  }
  if(!txt) return null;
  at=at||(typeof A==='string'?A:fT(A));ah=ah||(typeof A==='string'?`${A}`:fH(A));
  Object.assign(q,{answer:A,text:txt,equation:true,steps:st,answerText:at,html:`<span class="ws-m wrd-q">${h}</span>`,answerHtml:`<span class="ws-m wrd-a">${ah}</span>`});
  q.check=input=>check(q,input);
  return q;
}
// reading a typed decimal: 0.1(6) or 0.1[6] (brackets for the repeat), 0.16̇ (combining dots), 0.1666… or 0.1666...
// (the repeat read from the end), 0.375. Returns {x: {w, pre, rep}, how} or null.
function readDec(s){
  s=s.replace(/\s+/g,'').replace(/\[/g,'(').replace(/\]/g,')');var m,w,ds;
  if((m=s.match(/^(\d*)\.(\d*)\((\d+)\)$/))) return {x:{w:+(m[1]||0),pre:m[2],rep:m[3]},how:'br'};
  if(s.includes(DOT)){if(!(m=s.match(/^(\d*)\.((?:\ḋ?)+)$/))) return null;ds=m[2].replace(/̇/g,'');var ix=[],j=0;
    for(var ch of m[2]) ch===DOT?ix.push(j-1):j++;
    return ix.length<3&&ix[ix.length-1]===ds.length-1?{x:{w:+(m[1]||0),pre:ds.slice(0,ix[0]),rep:ds.slice(ix[0])},how:'dots'}:null;}
  if((m=s.match(/^(\d*)\.(\d+)(?:\.{2,3}|…)$/))){w=+(m[1]||0);ds=m[2];
    for(var p=1;2*p<=ds.length;p++) if(ds.slice(-p)===ds.slice(-2*p,-p)){var b=ds.length-p;while(b>0&&ds[b-1]===ds[b-1+p]) b--;return {x:{w,pre:ds.slice(0,b),rep:ds.slice(b,b+p)},how:'ell',ds};}
    return {x:{w,pre:ds,rep:''},how:'cut',ds};}
  if((m=s.match(/^(\d*)\.?(\d*)$/))&&(m[1]||m[2])) return {x:{w:+(m[1]||0),pre:m[2],rep:''},how:'plain'};
  return null;
}
const WORD={terminating:1,terminates:1,terminate:1,t:1,stops:1,ends:1,recurring:2,recurs:2,recur:2,r:2,repeating:2,repeats:2};
function check(q,s){
  s=String(s==null?'':s).toLowerCase().replace(/[−–—]/g,'-').trim();
  if(!s) return NO('parse','Type your answer first.');
  var k=q.k,x=q.x,r,d;
  if(k==='tr'){var wd=WORD[s.replace(/[^a-z]/g,'')],want=q.answer==='terminating'?1:2;
    if(!wd) return NO('parse','Type terminating or recurring.');
    if(wd===want) return YES;
    var g=q.text.match(/(\d+)\/(\d+)/),n=+g[1],dd=+g[2],f=F(n,dd);
    if(want===1&&f[1]!==dd) return NO('wrong',`Simplify first: ${n}/${dd} = ${f[0]}/${f[1]}. Then look at the prime factors of ${f[1]}.`);
    return NO('wrong',`Write the denominator ${f[1]} as a product of primes. Only 2s and 5s means it terminates; any other prime means it recurs.`);}
  if(k==='ord') return checkOrd(q,s);
  if(k==='prf') return checkPrf(q,s);
  if(k==='cv'||k==='dot'){
    if(/\//.test(s)){r=L.readNumber(s);return !r.err&&eq(r.n,x.f)?NO('form','Right value. Now write it as a decimal.'):NO('parse','Write a decimal. Type repeating digits in brackets: 0.1(6) means 0.1666…');}
    if(s.includes(',')) return NO('parse','Use a decimal point, not a comma: for example 0.375.');
    r=readDec(s);if(!r) return NO('parse','Write a decimal, with the repeating digits in brackets: 0.1(6) means 0.1666…, 0.(27) means 0.272727…');
    var v=val(r.x),same=eq(v,x.f);
    if(same&&r.how!=='ell'&&(r.how==='plain'||r.x.pre===x.pre&&r.x.rep===x.rep)) return YES;
    if(same) return NO('form',r.how==='ell'?'Right digits. Now show which digits repeat: type them in brackets, like 0.1(6).':'Right value, but use the shortest block that repeats, starting as early as possible.');
    if(r.ds&&x.rep&&r.x.w===x.w&&r.ds===(x.pre+x.rep.repeat(r.ds.length)).slice(0,r.ds.length)) return NO('form','Right digits. Now show which digits repeat: type them in brackets, like 0.1(6).');
    if(x.rep&&(r.how==='plain'||r.how==='cut')&&Math.abs(cmp(v,x.f))*1000<v[1]*x.f[1]*5) return NO('round','Very close, but that decimal is cut off or rounded. The digits go on for ever: type the repeating digits in brackets, like 0.1(6).');
    if(x.rep&&r.x.rep&&r.x.w===x.w&&(r.x.pre+r.x.rep).slice(0,2)===(x.pre+x.rep+x.rep).slice(0,2)) return NO('wrong','Check where the repeat starts: only the digits that repeat get the dots (or the brackets).');
    var g2=q.text.match(/(\d+)\/(\d+)/);
    if(g2&&eq(v,F(+g2[2],+g2[1]))) return NO('wrong',`That is ${g2[2]} ÷ ${g2[1]}. Divide the top by the bottom: ${g2[1]} ÷ ${g2[2]}.`);
    return NO('wrong',k==='dot'?'Look again: find the block of digits that repeats, then put a dot over its first and last digit.':'Look again: divide the top by the bottom with short division, adding zeros after the point, until the remainder is 0 or comes back.');
  }
  // rf, rfm: a fraction in its simplest form
  if(readDec(s)&&/\.|\(/.test(s)&&!/\//.test(s)) return NO('form','Give the answer as a fraction, like 5/11.');
  r=L.readNumber(s);
  return L.checkNumber(q.answer,r,v=>diag(q,v));
}
function diag(q,v){
  var x=q.x,a=x.pre.length,p=x.rep.length,cut=F(+(x.w+x.pre+x.rep),T(a+p));
  if(eq(v,cut)) return `That is ${x.w}.${x.pre}${x.rep} exactly, a decimal that stops. Here the ${x.rep} repeats for ever: let x = ${lg(x)}, multiply by ${T(a+p)} and subtract.`;
  if(p===2&&eq(v,F(q.N,9*T(a)))) return 'Two digits repeat, so multiply by 100: the denominator comes from 100x − x = 99x.';
  if(a&&eq(v,F(+(x.pre+x.rep),T(a+p)-1))) return `Only ${x.rep} repeats, not ${x.pre+x.rep}. Multiply by ${T(a)} first to move ${x.pre} in front of the point, then subtract.`;
  return `Look again: let x = ${lg(x)}, find ${a?`${T(a+p)}x and ${T(a)}x`:`${T(p)}x`}, subtract so the repeating tails cancel, then divide and simplify.`;
}
function readItem(t){var r=readDec(t);if(r&&r.how!=='cut') return val(r.x);r=L.readNumber(t);return r.err?null:r.n;}
function checkOrd(q,s){
  var p=s.replace(/^[^:]*:/,'').split(/\s*[,;<]\s*/).filter(t=>t),v=p.map(readItem),A=q.answer,key=l=>l.map(f=>f.join('/')).sort().join();
  if(!p.length||v.some(f=>!f)) return NO('parse','Write the numbers separated by commas, smallest first, like 0.1(6), 1/6, 0.17. Type repeating digits in brackets.');
  if(v.length===A.length&&v.every((f,i)=>eq(f,A[i]))) return YES;
  if(key(v)!==key(A)) return NO('wrong',`Look again: use each of the ${A.length} numbers from the question once.`);
  if(v.every((f,i)=>eq(f,A[A.length-1-i]))) return NO('wrong','Right numbers, but biggest first. The question asks for smallest first.');
  return NO('wrong','Look again: write every number as a decimal to 4 or 5 places (a recurring decimal keeps going), then compare place by place from the left.');
}
const tenK=K=>{for(var i=1;i<9;i++) for(var j=0;j<i;j++) if(T(i)-T(j)===K) return 1;return 0;};
function checkPrf(q,s){
  s=s.replace(/\s+/g,'').replace(/[×*]/g,'');
  var ps=s.split('='),c=[],m,i;
  for(i=0;i<ps.length;i++){
    if((m=ps[i].match(/^(\d+)x$/))&&ps[i+1]&&/^\d+(\.\d+)?$/.test(ps[i+1])) c.push([ps[i+1],+m[1]]);
    if(i&&/^\d+x$/.test(ps[i])&&/^\d+(\.\d+)?$/.test(ps[i-1])) c.push([ps[i-1],+ps[i].slice(0,-1)]);
    if((m=ps[i].match(/^(\d+)\/(\d+)$/))) c.push([m[1],+m[2]]);
  }
  if(!c.length) return NO('parse','Type the line you get after subtracting, like 90x = 25 (or x = 25/90).');
  var good=c.filter(([N,K])=>K&&!/\./.test(N)&&eq(F(+N,K),q.answer));
  if(good.some(([,K])=>tenK(K))) return YES;
  if(good.length) return NO('form',`That is the fraction you were given. Show where it comes from: type the line you get after subtracting, like ${q.K}x = …`);
  if(c.some(([N,K])=>/\./.test(N)&&K&&eq(F(L.readNumber(N).n[0],L.readNumber(N).n[1]*K),q.answer))) return NO('form','Right so far, but the number on the right is not whole yet. Multiply so the repeating tails line up exactly, then subtract again.');
  return NO('wrong',diag(q,F(+c[0][0]||0,c[0][1]||1)).replace(/, then divide and simplify\.$/,'.'));
}
// levels
const W=(w,mk)=>({w,make:mk}),co=(r,d,lo)=>{var n;do n=r.int(lo||1,d-1);while(gcd(n,d)>1);return n;};
const TD=[2,4,5,8,10,16,20,25,40,50,80],RD=[3,6,7,9,11,12,14,15,18,21,22,24,30,33,35,36,45,60];
function tr(r){var ok=r()<0.45,b=r.pick(ok?TD:RD),a=co(r,b),k=r()<0.35?r.pick(ok?[3,3,6,7,9]:[2,4,5]):1;return b*k>150?null:{k:'tr',n:a*k,d:b*k};}
function cvR(r,ds){var d=r.pick(ds),n=co(r,d),x=ex(F(n,d));return x.rep.length>2&&d!==7||x.pre.length>2?null:{k:'cv',n,d};}
const ST=(r,w,p)=>{var D=T(p)-1,n;do n=r.int(1,D-1);while(p>1&&n%11===0);return {k:'rf',n:n+w*D,d:D,lg:r()<0.3};};
function mixed(r,k){ // 0.16̇, 0.24̇5̇, 1.03̇ ... (a non-repeating part, then the repeat), as n/d
  var a=r()<0.75?1:2,p=r()<0.5?1:2,w=r()<0.15?1:0,pre=String(r.int(0,T(a)-1)).padStart(a,'0'),rep=String(r.int(1,T(p)-2)).padStart(p,'0'),x={w,pre,rep},f=val(x),y=ex(f);
  return y.pre!==pre||y.rep!==rep?null:{k,n:f[0],d:f[1],lg:k==='rfm'&&r()<0.25};
}
function prf(r){var z=r()<0.6?mixed(r,'prf'):ST(r,0,2),f=z&&F(z.n,z.d);return !z||tenK(f[1])?null:{k:'prf',n:f[0],d:f[1]};}
function ord(r){ // a recurring decimal, its first two decimals, the same digits with the dots moved, one more hundredth, a close fraction
  var d=r.pick([6,12,15,18,22,30,45,3,9,11]),f=F(co(r,d),d),x=ex(f),dg=(x.pre+x.rep+x.rep).slice(0,2),best=null,e,u;
  var alt=x.pre.length===1&&x.rep.length===1?{w:0,pre:'',rep:dg}:{w:0,pre:dg[0],rep:dg[1]};
  for(e=3;e<=12;e++) for(u=1;u<e;u++){var g=F(u,e);if(g[1]===e&&!eq(g,f)&&(!best||Math.abs(cmp(g,f))*best[1]<Math.abs(cmp(best,f))*g[1])) best=g;}
  var c=[f,best,F(+dg,100),val(alt),F(+dg+1,100)].map((v,i)=>i===1?{f:v,v}:{n:v[0],d:v[1],v});
  c=c.filter((o,i)=>o.v[0]>0&&c.findIndex(p=>eq(p.v,o.v))===i);
  var l=c.slice(0,2).concat(c.slice(2).sort(()=>r()-.5).slice(0,2)).sort(()=>r()-.5);
  return l.length<4?null:{k:'ord',l:l.map(o=>o.f?{f:o.f}:{n:o.n,d:o.d})};
}
var levels={
  bronze:{label:'Bronze',templates:[W(3,tr),W(2,r=>cvR(r,[4,5,8,16,20,25,40])),W(3,r=>cvR(r,[3,6,9,11,12,15,18,22,30,33,45])),
    W(2,r=>{var d=r.pick([9,99,99,11,33,6,18,22,90,45,999,7]);return {k:'dot',n:co(r,d),d};})]},
  silver:{label:'Silver',templates:[W(3,r=>ST(r,0,1)),W(3,r=>ST(r,0,2)),W(1,r=>ST(r,r.int(1,3),r.int(1,2))),W(1,r=>cvR(r,[7]))]},
  gold:{label:'Gold',templates:[W(3,r=>mixed(r,'rfm')),W(3,prf),W(2,ord)]}
};
L.register({
  id:'recurring-decimals',
  title:'Fractions and recurring decimals',
  equation:true,
  tip:'Type terminating or recurring; repeating digits in brackets: <kbd>0.1(6)</kbd> for 0.1666…, <kbd>0.(27)</kbd> for 0.272727…; fractions like <kbd>5/11</kbd> or <kbd>1 4/9</kbd>; for a proof, the line after subtracting, like <kbd>90x = 25</kbd>; for ordering, commas between.',
  instruction:{bronze:'Divide the top by the bottom. For a recurring decimal, put dots over the first and last digits of the block that repeats.',
    silver:'Let x be the decimal. Multiply by 10 or 100 so the repeating parts line up, subtract, then simplify the fraction.',
    gold:'Move the digits that do not repeat in front of the point first, then line up the repeats and subtract. Show every line.'},
  levels,util:{ex,val,dT,dH,lg,readDec,bus,sub},
  make:(z,level)=>z&&make(z,level)
});
})();
