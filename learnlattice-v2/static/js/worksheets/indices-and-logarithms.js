/* Skill (Number, Grades 9–10): indices and logarithms. Bronze (MYP Standard) the laws of indices with whole-number
 powers: × adds, ÷ subtracts, a power of a power multiplies, zero and negative indices, with numbers and with terms like
 (3x²)³; silver (MYP Extended) fractional indices: 8^(2/3), (16/81)^(3/4), x^(1/2) × x^(3/2), solving 9^x = 27 by
 matching bases; gold (Extended) logarithms: index and log form, log₈ 4, the three log laws, solving 3^x = 20 to 3 s.f.,
 growth and decay. Exact fractions throughout (L.frac); only "take logs" answers use floating point, rounded to 3 s.f.
 and kept away from any rounding edge. Each worked step is coloured by the law it uses, and each log law wears the colour
 of the index law it comes from (product = add, quotient = subtract, power = multiply). The question text is made from
 the question HTML (T), so the two always agree. Tests: tests/worksheets-indices-and-logarithms.test.js */
(()=>{
'use strict';
var L=typeof module!=='undefined'&&module.exports?require('./engine.js'):window.LLWS;
const M=L.MINUS,X=L.frac,F=(n,d)=>Array.isArray(n)?X.F(n[0],n[1]):X.F(n,d),ab=Math.abs,gcd=L.gcd,SUP='⁰¹²³⁴⁵⁶⁷⁸⁹',SUB='₀₁₂₃₄₅₆₇₈₉';
// ── exact powers of fractions: null when a root is not exact ──
function ir(n,k){if(n<0&&k%2===0) return null;var a=ab(n),r=Math.round(Math.pow(a,1/k));for(var t=Math.max(0,r-1);t<=r+1;t++) if(Math.pow(t,k)===a) return n<0?-t:t;return null;}
function rp(c,e){c=F(c);e=F(e);var p=e[0],n=c[0],d=c[1];if(p<0){if(!n) return null;p=-p;var t=n;n=d;d=t;if(d<0){n=-n;d=-d;}}
  var a=ir(n,e[1]),b=ir(d,e[1]);if(a==null||b==null) return null;a=Math.pow(a,p);b=Math.pow(b,p);return ab(a)>9e15||b>9e15?null:F(a,b);}
// monomials {c: fraction, v: {letter: fraction power}}
const mo=(c,v)=>{var o={};for(var x in v||{}) if(v[x][0]) o[x]=F(v[x]);c=F(c);return {c:[c[0]||0,c[1]],v:o};};
const mm=(A,B,s)=>{var v=Object.assign({},A.v);for(var x in B.v){var e=s<0?X.neg(B.v[x]):B.v[x];v[x]=v[x]?X.add(v[x],e):e;}return mo(s<0?X.div(A.c,B.c):X.mul(A.c,B.c),v);};
const mp=(A,e)=>{var c=rp(A.c,e);if(!c) return null;var v={};for(var x in A.v) v[x]=X.mul(A.v[x],F(e));return mo(c,v);};
const ks=A=>Object.keys(A.v).sort();
const meq=(A,B)=>X.eq(A.c,B.c)&&ks(A).join()===ks(B).join()&&ks(A).every(x=>X.eq(A.v[x],B.v[x]));
const val=q=>q[0]/q[1];
// ── HTML (the question text is derived from it by T) ──
const V=x=>`<i>${x}</i>`,FR=(a,b)=>`<span class="wix-fr"><span>${a}</span><span>${b}</span></span>`;
const eh=e=>{e=F(e);return (e[0]<0?M:'')+ab(e[0])+(e[1]>1?'/'+e[1]:'');};
const S=e=>`<sup>${typeof e==='string'?e:eh(e)}</sup>`;
const Pw=(b,e)=>typeof e!=='string'&&X.eq(F(e),[1,1])?''+b:b+S(e);
const nh=q=>{q=F(q);return (q[0]<0?M:'')+(q[1]>1?FR(ab(q[0]),q[1]):ab(q[0]));};
const nb=q=>(F(q)[1]>1||F(q)[0]<0)?'('+nh(q)+')':nh(q);
const ft=q=>{q=F(q);return (q[0]<0?M:'')+ab(q[0])+(q[1]>1?'/'+q[1]:'');};      // 3/2 in a line of working
const bb=e=>F(e)[0]<0?'('+ft(e)+')':ft(e);
const RT=d=>d===2?'√':d===3?'∛':d===4?'∜':`<sup>${d}</sup>√`,RD=(d,h)=>`${RT(d)}<em class="wix-rad">${h}</em>`;
const dn=x=>String(x).replace('-',M),grp=n=>String(n).replace(/\B(?=(\d{3})+$)/g,',');
function mw(A){var c=A.c,l=ks(A);return (l.length&&ab(c[0])===1&&c[1]===1?(c[0]<0?M:''):nh(c))+l.map(x=>Pw(V(x),A.v[x])).join('');}
function ma(A){var l=ks(A),up=l.filter(x=>A.v[x][0]>0),lo=l.filter(x=>A.v[x][0]<0),c=A.c,n=ab(c[0]);
  var t=up.map(x=>Pw(V(x),A.v[x])).join(''),b=lo.map(x=>Pw(V(x),X.neg(A.v[x]))).join('');
  t=(n===1&&t?'':n)+t;b=(c[1]===1?'':c[1])+b;return (c[0]<0?M:'')+(b?FR(t,b):t);}
const SU=s=>s.replace(/−/g,'⁻').replace(/\d/g,d=>SUP[d]);
const Wn=s=>/[+−-]|\s/.test(s)?'('+s+')':s,Wd=s=>/^(\d+|[a-z][⁻⁰¹²³⁴⁵⁶⁷⁸⁹]*)$/.test(s)?s:'('+s+')';
function T(h){return h.replace(/<span class="wix-fr"><span>(.*?)<\/span><span>(.*?)<\/span><\/span>/g,(m,a,b)=>Wn(T(a))+'/'+Wd(T(b)))
  .replace(/<em class="wix-rad">(.*?)<\/em>/g,(m,a)=>'('+T(a)+')')
  .replace(/<sup>(.*?)<\/sup>/g,(m,s)=>{s=T(s);return /^−?\d+$/.test(s)?SU(s):'^('+s+')';})
  .replace(/<sub>(\d+)<\/sub>/g,(m,s)=>s.replace(/\d/g,d=>SUB[d])).replace(/<[^>]+>/g,'').replace(/&gt;/g,'>').replace(/&lt;/g,'<').replace(/\s+/g,' ').trim();}
const LG=b=>b===10?'log':`log<sub>${b}</sub>`,LA=(b,x)=>LG(b)+(F(x)[1]>1?'('+nh(x)+')':' '+nh(x));
// worked steps: a chip naming the law, coloured by it
const row=(c,lab,h)=>({k:'ix',html:`<span class="wix-row wix-r${c}"><span class="wix-chip">${lab}</span><span class="ws-m wix-line">${h}</span></span>`});
const fin=h=>({k:'ix',html:`<span class="wix-row wix-fin"><span class="ws-m">${h}</span></span>`});
const tok=(b,n,c)=>Array.from({length:n},()=>`<b class="wix-t wix-t${c}">${b}</b>`).join(' × ');
const OP={m:['m','add the powers','×','+'],d:['d','subtract the powers','÷',M],p:['p','multiply the powers','','×']};
function law(o,b,m,n,e){var t=OP[o];return row(t[0],t[1],(o==='p'?`(${Pw(b,m)})${S(n)}`:`${Pw(b,m)} ${t[2]} ${Pw(b,n)}`)+` = ${b}${S(ft(m)+' '+t[3]+' '+bb(n))} = ${Pw(b,e)}`);}
function why(o,b,m,n){
  if(o==='m'&&m>0&&n>0&&m+n<=9) return row('m','see why',`${tok(b,m,1)} × ${tok(b,n,2)} <small>(${m+n} of them)</small>`);
  if(o==='d'&&m>n&&n>0&&m<=8) return row('d','see why',FR(Array.from({length:m},(x,i)=>i<n?`<s>${b}</s>`:`<b class="wix-t wix-t1">${b}</b>`).join(' × '),Array.from({length:n},()=>`<s>${b}</s>`).join(' × '))+` <small>(${n} cancel, ${m-n} left)</small>`);
  if(o==='p'&&m>1&&n>1&&m*n<=9) return row('p','see why',Array.from({length:n},(x,i)=>`(${tok(b,m,i%2+1)})`).join(' × ')+` <small>(${n} lots of ${m})</small>`);
  return null;}
// 3 significant figures, and a step's long value
const s3=x=>+x.toPrecision(3),p3=x=>dn(x.toPrecision(3)),s6=x=>dn(+x.toPrecision(6))+'…';
const edge=x=>{if(ab(x)<0.1||ab(x)>=1000) return 1;var k=Math.floor(Math.log10(ab(x)))-2,f=ab(x)/Math.pow(10,k);f-=Math.floor(f);return ab(f-0.5)<0.03||f<0.005||f>0.995;};
const CX=[
  ['A colony of %P bacteria grows by %r% every hour. After how many whole hours will there first be more than %T bacteria?','hours','hour'],
  ['A car is worth $%P. Its value falls by %r% each year. After how many whole years will it first be worth less than $%T?','years','year'],
  ['A patient takes %P mg of a medicine. Each hour the amount in the body falls by %r%. After how many whole hours will less than %T mg be left?','hours','hour'],
  ['A savings account starts with $%P and earns %r% compound interest each year. After how many whole years will it first hold more than $%T?','years','year'],
  ['The number of fish in a lake is modelled by N = %P × %g<sup><i>t</i></sup>, where <i>t</i> is the time in years. Find <i>t</i> when N = %T. Give <i>t</i> to 3 significant figures.','t','years'],
  ['The mass of a radioactive sample after <i>t</i> days is M = %P × %g<sup><i>t</i></sup> grams. Find <i>t</i> when M = %T grams. Give <i>t</i> to 3 significant figures.','t','days']];
function make(z){
  var k=z.k,q={k},h,A,ans,st=[],ah,s;
  if(k==='pw'){var b=z.b,m=z.m,n=z.n,o=z.o,e=o==='m'?m+n:o==='d'?m-n:m*n;if(e===0||e===1||m===1||n===1||!m||!n) return null;
    h=`Write ${o==='p'?`(${Pw(b,m)})${S(n)}`:`${Pw(b,m)} ${OP[o][2]} ${Pw(b,n)}`} as a single power of ${b}.`;
    st.push(law(o,b,m,n,e));s=why(o,b,m,n);if(s) st.push(s);
    if(e<0) st.push(row('n','negative power',`a negative power is fine: ${Pw(b,e)} = ${FR(1,Pw(b,-e))}`));
    A={b,e};ans='pow';ah=Pw(b,e);Object.assign(q,{o,m,n});}
  else if(k==='ev'){var f=z.f;ans='num';
    if(f==='z'){A=rp(z.c,z.n);h=`Evaluate ${nb(z.a)}${S(0)} × ${Pw(z.c,z.n)}.`;
      st.push(row('z','zero power',`${nb(z.a)}${S(0)} = 1 <small>(any number except 0 to the power 0 is 1)</small>`),row('c','work out',`${Pw(z.c,z.n)} = ${tok(z.c,z.n,1)} = ${nh(A)}`));}
    else if(f==='n'){A=rp(z.b,-z.n);h=`Evaluate ${Pw(z.b,-z.n)}.`;
      st.push(row('n','negative power',`${Pw(z.b,-z.n)} = ${FR(1,Pw(z.b,z.n))} <small>(one over the positive power)</small>`));
      if(z.n>1) st.push(row('c','work out',`${Pw(z.b,z.n)} = ${tok(z.b,z.n,1)} = ${Math.pow(z.b,z.n)}`));}
    else if(f==='q'){var B=F(z.p,z.r);if(B[1]===1||B[0]===1&&z.n===1) return null;A=rp(B,-z.n);h=`Evaluate ${nb(B)}${S(-z.n)}.`;
      st.push(row('n','negative power',`flip the fraction: ${nb(B)}${S(-z.n)} = ${Pw(nb([B[1],B[0]]),z.n)}`));
      if(z.n>1) st.push(row('c','work out',`${FR(Pw(B[1],z.n),Pw(B[0],z.n))} = ${nh(A)}`));}
    else{var o2=z.o,e2=o2==='m'?z.m+z.n:z.m-z.n;A=rp(z.b,e2);if(!e2||e2===1||!A) return null;
      h=`Evaluate ${Pw(z.b,z.m)} ${OP[o2][2]} ${Pw(z.b,z.n)}.`;st.push(law(o2,z.b,z.m,z.n,e2));
      if(e2<0) st.push(row('n','negative power',`${Pw(z.b,e2)} = ${FR(1,Pw(z.b,-e2))}`));Object.assign(q,{o:o2,m:z.m,n:z.n});}
    if(!A) return null;Object.assign(q,{f,z});ah=nh(A);st.push(fin(`${h.slice(9,-1)} = ${ah}`));}
  else if(k==='si'||k==='fs'){
    var o=z.o,P=mo(z.A[0],z.A[1]),Q=z.B&&mo(z.B[0],z.B[1]),R,e3=F(z.n||1),hx;
    if(o==='w'){var d=z.d,p=z.p,x=z.x;R=mo(1,{[x]:F(z.inv?-p:p,d)});
      hx=z.inv?FR(1,RD(d,Pw(V(x),p))):RD(d,Pw(V(x),p));h=`Write ${hx} as a single power of ${V(x)}.`;
      st.push(row('r','root',`${RD(d,Pw(V(x),p))} = (${Pw(V(x),p)})${S([1,d])} = ${Pw(V(x),[p,d])} <small>(the ${d===2?'square':d===3?'cube':d+'th'} root is the power 1/${d})</small>`));
      if(z.inv) st.push(row('n','negative power',`${FR(1,Pw(V(x),[p,d]))} = ${Pw(V(x),R.v[x])}`));
      A=R;ans='xpow';ah=Pw(V(x),R.v[x]);}
    else{
      R=o==='m'?mm(P,Q):o==='d'?mm(P,Q,-1):mp(P,e3);if(!R||ab(val(R.c))>999||R.c[1]>999||!ks(R).length) return null;
      if(k==='si'&&R.c[1]>1&&o==='d'||k==='fs'&&[P,Q||P].every(U=>ks(U).every(x=>U.v[x][1]===1))&&e3[1]===1) return null;
      h=`Simplify ${o==='m'?`${mw(P)} × ${mw(Q)}`:o==='d'?`${mw(P)} ÷ ${mw(Q)}`:`(${mw(P)})${S(e3)}`}.`;
      var neg=e3[0]<0,E=neg?X.neg(e3):e3;
      if(neg) st.push(row('n','negative power',`(${mw(P)})${S(e3)} = ${FR(1,`(${mw(P)})${S(E)}`)}`));
      var c1=P.c,c2=Q?Q.c:null;
      if(o==='m'&&!(X.eq(c1,[1,1])&&X.eq(c2,[1,1]))) st.push(row('c','numbers',`${nh(c1)} × ${nh(c2)} = ${nh(R.c)}`));
      if(o==='d'&&!(X.eq(c1,[1,1])&&X.eq(c2,[1,1]))) st.push(row('c','numbers',`${nh(c1)} ÷ ${nh(c2)} = ${nh(R.c)}`));
      if(o==='p'&&!X.eq(c1,[1,1])){var cp=rp(c1,E),pr=E[1]>1?`${RT(E[1])}${nb(c1)} = ${nh(rp(c1,[1,E[1]]))}`+(E[0]>1?`, then ${nb(rp(c1,[1,E[1]]))}${S(E[0])} = ${nh(cp)}`:''):`${nb(c1)}${S(E)} = ${nh(cp)}`;
        st.push(row(E[1]>1?'r':'c',E[1]>1?'root, then power':'numbers',pr+(c1[0]<0&&E[0]%2===0?' <small>(an even power of a negative is positive)</small>':'')));}
      Array.from(new Set(ks(P).concat(Q?ks(Q):[]))).sort().forEach(x=>{
        var a=P.v[x]||F(0),b2=Q&&Q.v[x]||F(0),r2=R.v[x]||F(0);
        if(o==='p') st.push(row('p','multiply the powers',`(${Pw(V(x),a)})${S(E)} = ${V(x)}${S(ft(a)+' × '+ft(E))} = ${Pw(V(x),X.mul(a,E))}`));
        else if(!a[0]||!b2[0]) st.push(row('k','stays',`${Pw(V(x),a[0]?a:b2)} has no partner, so it stays`+(o==='d'&&!a[0]?`: ÷ ${Pw(V(x),b2)} is × ${Pw(V(x),X.neg(b2))}`:'')));
        else st.push(row(o,OP[o][1],`${Pw(V(x),a)} ${OP[o][2]} ${Pw(V(x),b2)} = ${V(x)}${S(ft(a)+' '+OP[o][3]+' '+bb(b2))} = ${r2[0]?Pw(V(x),r2):V(x)+S(0)+' = 1'}`+
          (a[1]>1||b2[1]>1?` <small>(${ft(a)} ${OP[o][3]} ${bb(b2)} = ${ft(r2)})</small>`:'')));});
      if(neg) st.push(row('n','one over',`${FR(1,mw(mp(P,E)))} = ${ma(R)}`));
      else if(ks(R).some(x=>R.v[x][0]<0)) st.push(row('n','negative power',ks(R).filter(x=>R.v[x][0]<0).map(x=>`${Pw(V(x),R.v[x])} = ${FR(1,Pw(V(x),X.neg(R.v[x])))}`).join(', ')));
      A=R;ans='mono';ah=ma(R);}
    Object.assign(q,{o,P,Q,e:e3,z});}
  else if(k==='fe'){var B2=F(z.p,z.r),d2=z.d,n2=z.n,Bv=rp(B2,d2),rt=B2,Pv=rp(B2,ab(n2));A=rp(B2,n2);if(!A||gcd(ab(n2),d2)!==1||d2<2||ab(A[0])>1000||A[1]>1000) return null;
    var bh=nb(Bv);h=`Evaluate ${bh}${S([n2,d2])}.`;ans='num';
    if(n2<0) st.push(row('n','negative power',`${bh}${S([n2,d2])} = ${FR(1,bh+S([-n2,d2]))} <small>(deal with the minus last: one over)</small>`));
    st.push(row('r','root',`the bottom of the index is ${d2}: ${RT(d2)}${bh} = ${nh(rt)}`));
    if(ab(n2)>1) st.push(row('p','power',`the top of the index is ${ab(n2)}: ${Pw(nb(rt),ab(n2))} = ${nh(Pv)}`));
    if(n2<0) st.push(row('n','one over',`${FR(1,nb(Pv))} = ${nh(A)}`));
    ah=nh(A);st.push(fin(`${bh}${S([n2,d2])} = ${ah}`));Object.assign(q,{B:Bv,d:d2,n:n2});}
  else if(k==='eq'){var c=z.c,m3=z.m,a3=z.a,b3=z.b,n3=z.n,Bb=Math.pow(c,m3),Rv=rp(c,n3);A=F(n3-m3*b3,m3*a3);
    if(Bb>1000||!Rv||X.eq(Rv,[Bb,1])&&!b3||val(Rv)>1000||Rv[1]>1000||m3*b3===n3&&!b3) return null;
    var ex=(a3>1?a3:'')+V('x')+(b3?` ${b3<0?M:'+'} ${ab(b3)}`:''),exm=(m3*a3>1?m3*a3:'')+V('x')+(b3?` ${b3<0?M:'+'} ${ab(m3*b3)}`:'');
    h=`Solve ${Bb}${S(ex)} = ${nh(Rv)}.`;ans='x';
    st.push(row('b','same base',[m3>1?`${Bb} = ${Pw(c,m3)}`:'',`${nh(Rv)} = ${Pw(c,n3)}`].filter(x=>x).join(' and ')));
    if(m3>1) st.push(row('p','multiply the powers',`(${Pw(c,m3)})${S(ex)} = ${c}${S((m3>1&&(b3||a3>1)?m3+'('+ex+')':m3+ex))} = ${c}${S(exm)}`));
    st.push(row('b','match the powers',`${c}${S(exm)} = ${Pw(c,n3)}, so ${exm} = ${dn(n3)}`));
    if(b3||m3*a3>1) st.push(row('c','solve',(b3?`${(m3*a3>1?m3*a3:'')+V('x')} = ${dn(n3)} ${b3<0?'+':M} ${ab(m3*b3)} = ${dn(n3-m3*b3)}`:'')+(m3*a3>1?`${b3?', ':''}${V('x')} = ${FR(dn(n3-m3*b3),m3*a3)}`:'')));
    ah=`${V('x')} = ${nh(A)}`;Object.assign(q,{c,m:m3,a:a3,b:b3,n:n3,B:Bb,R:Rv});}
  else if(k==='cv'){var b4=z.b,e4=F(z.n),x4=rp(b4,e4);if(!x4||val(x4)>1e5||x4[1]>1e5) return null;
    var ix=`${Pw(b4,e4)} = ${nh(x4)}`,lg=`log<sub>${b4}</sub>${x4[1]>1?'('+nh(x4)+')':' '+nh(x4)} = ${nh(e4)}`;
    h=z.dir==='il'?`Write ${ix} in logarithm form.`:`Write ${lg} in index form.`;
    st.push(row('l','the log is the power',`${ix} <span class="wix-eqv">⇔</span> ${lg}`),
      row('k','read it',`the base is ${b4}, the power is ${dn(ft(e4))} and the number is ${dn(ft(x4))}`));
    ans=z.dir;A={b:b4,e:e4,x:x4};ah=z.dir==='il'?lg:ix;}
  else if(k==='lv'){var b5=Math.pow(z.c,z.m),x5=rp(z.c,z.j);A=F(z.j,z.m);if(b5>1000||!x5||val(x5)>1e4||x5[1]>1e4||z.c===10&&z.m>1) return null;
    var la=z.c===10&&z.j<0?'log '+(1/x5[1]).toFixed(-z.j):LA(b5,x5);h=`Evaluate ${la}.`;ans='num';
    st.push(row('l','the log is the power',`${la} asks: ${b5} to what power makes ${z.c===10&&z.j<0?la.slice(4):nh(x5)}?`));
    if(z.m>1){st.push(row('b','same base',`${b5} = ${Pw(z.c,z.m)} and ${nh(x5)} = ${Pw(z.c,z.j)}`),
      row('p','match the powers',`(${Pw(z.c,z.m)})${S(V('y'))} = ${Pw(z.c,z.j)}, so ${z.m}${V('y')} = ${dn(z.j)} and ${V('y')} = ${nh(A)}`));}
    else st.push(row('b','check',`${Pw(b5,z.j)} = ${nh(x5)}`+(z.j<0?' <small>(a negative power: one over)</small>':'')));
    ah=nh(A);st.push(fin(`${la} = ${ah}`));Object.assign(q,{b:b5,x:x5});}
  else if(k==='lc'||k==='le'){var b6=z.b,t=z.t.map(u=>[F(u[0]),u[1]]),Rr=[1,1],ok=1,pre=[];
    t.forEach(u=>{var v=rp(u[1],ab(u[0][0])===u[0][0]?u[0]:X.neg(u[0]));if(!v){ok=0;return;}pre.push([u[0][0]<0?-1:1,v,u]);Rr=u[0][0]<0?X.div(Rr,v):X.mul(Rr,v);});
    if(!ok||Rr[1]!==1||Rr[0]<2) return null;var lb=Math.round(Math.log(Rr[0])/Math.log(b6)),isP=Math.pow(b6,lb)===Rr[0];
    if(k==='le'?!isP||lb<1:isP||t.some(u=>u[1]===Rr[0])) return null;
    const co=c=>{c=X.abs(c);return X.eq(c,[1,1])?'':X.eq(c,[1,2])?'½ ':ft(c)+' ';};
    var expr=t.map((u,i)=>(i?(u[0][0]<0?` ${M} `:' + '):u[0][0]<0?M:'')+co(u[0])+LG(b6)+' '+u[1]).join('');
    h=k==='lc'?`Write ${expr} as a single logarithm.`:`Evaluate ${expr}.`;
    t.forEach(u=>{if(!X.eq(X.abs(u[0]),[1,1])) st.push(row(u[0][1]>1?'r':'p','power law',`${co(u[0])}${LG(b6)} ${u[1]} = ${LG(b6)} ${Pw(u[1],X.abs(u[0]))} = ${LG(b6)} ${nh(rp(u[1],X.abs(u[0])))}`));});
    var cur=pre[0][1];if(pre[0][0]<0) return null;
    pre.slice(1).forEach(p=>{var nx=p[0]<0?X.div(cur,p[1]):X.mul(cur,p[1]);if(nx[1]!==1) ok=0;
      st.push(row(p[0]<0?'d':'m',p[0]<0?'quotient law':'product law',`${LG(b6)} ${nh(cur)} ${p[0]<0?M:'+'} ${LG(b6)} ${nh(p[1])} = ${LG(b6)}(${nh(cur)} ${p[0]<0?'÷':'×'} ${nh(p[1])}) = ${LG(b6)} ${nh(nx)}`));cur=nx;});
    if(!ok) return null;
    if(k==='le'){st.push(row('l','the log is the power',`${LG(b6)} ${Rr[0]} = ${lb} because ${Pw(b6,lb)} = ${Rr[0]}`));A=F(lb);ans='num';ah=''+lb;}
    else{A=Rr;ans='log';ah=`${LG(b6)} ${Rr[0]}`;}
    Object.assign(q,{b:b6,t});}
  else if(k==='lx'){var e7=z.e,ls=Object.keys(e7),up=ls.filter(x=>e7[x][0]>0),lo=ls.filter(x=>e7[x][0]<0);if(!up.length) return null;
    const pa=(x,e)=>X.eq(e,[1,2])?RD(2,V(x)):Pw(V(x),e);
    var nu=up.map(x=>pa(x,e7[x])).join(''),de=lo.map(x=>pa(x,X.neg(e7[x]))).join(''),arg=de?FR(nu,de):nu;
    var od=up.concat(lo),names=ls.map(x=>'log '+V(x)),cf=c=>X.eq(c,[1,1])?'':X.eq(c,[1,2])?'½ ':ft(c)+' ';
    h=`Write log(${arg}) in terms of ${names.slice(0,-1).join(', ')} and ${names[names.length-1]}.`;
    if(de) st.push(row('d','quotient law',`log(${arg}) = log(${nu}) ${M} log(${de})`));
    [[up,nu],[lo,de]].forEach(g=>{if(g[0].length>1) st.push(row('m','product law',`log(${g[1]}) = ${g[0].map(x=>'log '+pa(x,X.abs(e7[x]))).join(' + ')}`));});
    ls.forEach(x=>{var e=X.abs(e7[x]);if(X.eq(e,[1,2])) st.push(row('r','root',`${RD(2,V(x))} = ${Pw(V(x),[1,2])}, so log ${RD(2,V(x))} = ½ log ${V(x)}`));
      else if(e[0]>1) st.push(row('p','power law',`log ${Pw(V(x),e)} = ${ft(e)} log ${V(x)}`));});
    A=e7;ans='lx';ah=od.map((x,i)=>(i?(e7[x][0]<0?` ${M} `:' + '):'')+cf(X.abs(e7[x]))+'log '+V(x)).join('');}
  else if(k==='ls'){var a8=z.a,c8=z.c||1,s8=z.s||0,b8=z.b,r8=b8/c8,ex8=Math.log(r8)/Math.log(a8)-s8;
    if(edge(ex8)||ab(ex8-Math.round(ex8))<0.02||Math.abs(r8*1e4-Math.round(r8*1e4))>1e-6) return null;
    var xe=V('x')+(s8?` ${s8<0?M:'+'} ${ab(s8)}`:''),rs=dn(+r8.toFixed(4));
    h=`Solve ${c8>1?c8+' × ':''}${a8}${S(xe)} = ${b8}. Give ${V('x')} to 3 significant figures.`;
    if(c8>1) st.push(row('d','divide',`${a8}${S(xe)} = ${b8} ÷ ${c8} = ${rs}`));
    st.push(row('k','take logs',`log ${a8}${S(xe)} = log ${rs}`),row('p','power law',`${s8?'('+xe+')':xe} log ${a8} = log ${rs}`),
      row('d','divide',`${xe} = log ${rs} ÷ log ${a8} = ${s6(ex8+s8)}`));
    if(s8) st.push(row('c',s8>0?'subtract':'add',`${V('x')} = ${s6(ex8+s8)} ${s8>0?M:'+'} ${ab(s8)} = ${s6(ex8)}`));
    A=s3(ex8);st.push(row('x','3 s.f.',`${V('x')} = ${p3(ex8)}`));ans='dec';q.v='x';q.ex=ex8;ah=`${V('x')} = ${p3(ex8)}`;Object.assign(q,{a:a8,r:r8,s:s8,c:c8});}
  else if(k==='gx'){var C=CX[z.f],P0=z.P,g=z.f>3?z.g:z.f%2?1-z.r/100:1+z.r/100,T0=z.T,up9=g>1,n9=Math.log(T0/P0)/Math.log(g),nm=z.f>3?'t':'n';
    if(!(n9>0)||T0%1||(z.f<4?n9%1<0.06||n9%1>0.94:edge(n9))) return null;
    h=C[0].replace('%P',grp(P0)).replace('%r',z.r).replace('%T',grp(T0)).replace('%g',z.g);
    var gg=dn(+g.toFixed(4)),fk=F(T0,P0),te=X.ends(fk),kk=te?dn(T0/P0):nh(fk),lk=te?' '+kk:'('+kk+')';if(fk[1]>100) return null;
    if(z.f<4) st.push(row('c','multiplier',`${up9?'up':'down'} ${z.r}% each ${C[2]}: × ${up9?'(1 + ':'(1 '+M+' '}${z.r/100}) = × ${gg}`),
      row('k','model',`${grp(P0)} × ${gg}${S(V('n'))} ${up9?'&gt;':'&lt;'} ${grp(T0)}`));
    st.push(row('d','divide',`${gg}${S(V(nm))} ${z.f>3?'=':up9?'&gt;':'&lt;'} ${grp(T0)} ÷ ${grp(P0)} = ${kk}`),
      row('k','take logs',`${V(nm)} ${z.f>3?'=':'&gt;'} log${lk} ÷ log ${gg} = ${s6(n9)}`+(!up9&&z.f<4?` <small>(log ${gg} is negative, so the sign turns round)</small>`:'')));
    if(z.f<4){var N=Math.ceil(n9),w=x=>{var y=P0*Math.pow(g,x);return Math.round(y)===T0?y.toFixed(1):grp(Math.round(y));};A=N;ans='whole';
      st.push(row('x','whole number',`the first whole number of ${C[1]} is ${N}`),row('c','check',`after ${N-1}: ${w(N-1)} (not yet); after ${N}: ${w(N)} ✓`));ah=`${N} ${C[1]}`;}
    else{A=s3(n9);ans='dec';q.v='t';q.ex=n9;st.push(row('x','3 s.f.',`${V('t')} = ${p3(n9)}`));ah=`${V('t')} = ${p3(n9)}`;}
    Object.assign(q,{P:P0,g,T:T0,n:n9,u:C[1]});}
  if(!h||A==null) return null;
  if(k!=='ev'&&k!=='fe'&&k!=='lv') st.push(fin(ah));
  Object.assign(q,{answer:A,ans,html:`<span class="ws-m wix-q">${h}</span>`,answerHtml:`<span class="ws-m wix-a">${ah}</span>`,steps:st});
  q.text=T(h);q.answerText=T(ah);q.check=x=>check(q,x);
  return q;
}
// ── reading answers ──
const no=(kind,feedback)=>({correct:false,kind,feedback}),YES={correct:true,feedback:'Correct!'};
const pre=s0=>String(s0==null?'':s0).toLowerCase().replace(/[−–—﹣－]/g,'-').replace(/[×·⋅∙]/g,'*').replace(/÷/g,'/')
  .replace(/½/g,'(1/2)').replace(/⅓/g,'(1/3)').replace(/¼/g,'(1/4)').replace(/¾/g,'(3/4)').replace(/[₀₁₂₃₄₅₆₇₈₉]+/g,m=>'_'+m.split('').map(c=>SUB.indexOf(c)).join(''))
  .replace(/[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+/g,m=>'^('+m.split('').map(c=>c==='⁻'?'-':SUP.indexOf(c)).join('')+')').replace(/sqrt/g,'√').trim();
function rat(t){var m=String(t).match(/^([+-]?)(\d+(?:\.\d+)?)(?:\/(\d+))?$/);if(!m||m[3]==='0') return null;var p=m[2].split('.'),d=Math.pow(10,(p[1]||'').length);
  return F((m[1]==='-'?-1:1)*+(p[0]+(p[1]||'')),d*(m[3]?+m[3]:1));}
// one term: 27x^6, 1/(4x^6), x^(-2), 2x^(1/2), √x; implicit × binds tighter than / (1/3x = 1/(3x))
function pe(s0){
  var s=pre(s0).replace(/\s+/g,'').replace(/^=/,''),i=0,st={nu:[],de:[],lt:{},pw:0,ug:0,bare:0};
  if(!s) return {err:'Type your answer first.'};
  const er=m=>{throw new Error(m);};
  function grp(dn){var a=una(dn);while(i<s.length&&/[\da-z(√∛]/.test(s[i])) a=mm(a,una(dn));return a;}
  function prod(dn){var a=grp(dn);while(i<s.length&&s[i]!==')'){var c=s[i];if(c!=='*'&&c!=='/') er(/[+-]/.test(c)?'Write your answer as one term, like 5x^3.':'Check the symbols in your answer.');i++;a=mm(a,grp(c==='/'?!dn:dn),c==='/'?-1:1);}return a;}
  function una(dn){if(s[i]==='-'){i++;var a=una(dn);return mo(X.neg(a.c),a.v);}if(s[i]==='+') i++;return pow(dn);}
  function pow(dn){var j=i,a=atom(dn),g=/[(\d]/.test(s[j]);
    while(s[i]==='^'){i++;var m,e;if(s[i]==='('){m=s.slice(i).match(/^\(([+-]?\d+(?:\.\d+)?(?:\/\d+)?)\)/);if(!m) er('Write the power as a number or a fraction in brackets, like x^(2/3).');}
      else{m=s.slice(i).match(/^([+-]?\d+(?:\.\d+)?)/);if(!m) er('Write a number after ^, like x^3.');if(/^\/\d/.test(s.slice(i+m[0].length))) st.bare=1;}
      i+=m[0].length;e=rat(m[1]);if(!e) er('Check the power.');var r=m[1].match(/(\d+)\/(\d+)/);if(r&&gcd(+r[1],+r[2])>1||!e[0]) st.ug=1;
      if(g) st.pw=1;a=mp(a,e);if(!a) er('That power does not work out exactly. Check your answer.');}
    return a;}
  function atom(dn){var c=s[i],m;
    if(/\d/.test(c)){m=s.slice(i).match(/^\d+(\.\d+)?/);i+=m[0].length;var v=rat(m[0]);(dn?st.de:st.nu).push(v);return mo(v,{});}
    if(/[a-z]/.test(c)){i++;st.lt[c]=(st.lt[c]||0)+1;return mo(1,{[c]:F(1)});}
    if(c==='('){i++;var a=prod(dn);if(s[i]!==')') er('Check your brackets.');i++;return a;}
    if(c==='√'||c==='∛'){i++;var b=pow(dn);return mp(b,[1,c==='√'?2:3])||er('That root does not work out exactly.');}
    er(c==null?'Your answer seems to stop early.':'Check the symbols in your answer.');}
  try{var a=prod(false);if(i<s.length) er('Check your brackets.');return {m:a,st,s};}catch(e){return {err:e.message};}
}
const simp=t=>!t.pw&&!t.ug&&Object.values(t.lt).every(n=>n<2)&&t.nu.length<2&&t.de.length<2&&!(t.nu.length&&t.de.length&&(t.nu[0][1]>1||t.de[0][1]>1||gcd(t.nu[0][0],t.de[0][0])>1));
// log_b x: {b (null if not written), x}; "log_2 32", "log2(32)", "log₂ 32", "lg 100"
function rlog(t){var m=t.trim().match(/^(log|lg)\s*(?:_\s*\(?\s*(\d+)\s*\)?|(\d+)(?=[\s(]))?\s*(?:\(\s*([^()]+?)\s*\)|([\d./]+))$/);
  if(!m) return null;var x=rat(m[4]||m[5]);return x&&{b:m[1]==='lg'?10:m[2]||m[3]?+(m[2]||m[3]):null,x};}
function rnum(s,v){var r=L.readNumber(String(s==null?'':s).replace(/\s*(hours?|years?|days?)\.?\s*$/i,''),v);return r;}
function check(q,s0){
  var s=String(s0==null?'':s0).trim(),A=q.answer,a=q.ans,r;if(!s) return no('parse','Type your answer first.');
  if(a==='num'||a==='x'||a==='whole'){
    if(/\^|log|[⁰¹²³⁴⁵⁶⁷⁸⁹√]/.test(s)) return no('parse','Work it out to a single number, like 3, '+M+'2, 1/8 or 0.125.');
    r=rnum(s,a==='x'?'x':a==='whole'?'n':null);if(a==='whole'&&r.n&&r.n[1]>1) return no('wrong',dg(q,r.n));
    return L.checkNumber(a==='whole'?F(A):A,r,v=>dg(q,v));}
  if(a==='dec'){r=rnum(s,q.v);if(r.err) return no('parse',r.err);var v=val(r.n),ex=q.ex;
    if(ab(v-A)<1e-9) return YES;if(+v.toPrecision(3)===A) return no('form','Right. Now round it to 3 significant figures.');return no('wrong',dg(q,v));}
  if(a==='log'){r=rlog(pre(s));if(!r) return no('parse',`Write one logarithm, like ${q.b===10?'log 7':'log_'+q.b+' 7'}.`);
    if(r.b&&r.b!==q.b) return no('wrong',`Keep the same base, ${q.b}: the laws of logs never change the base.`);
    if(X.eq(r.x,A)) return r.b||q.b===10?YES:no('form',`Right number. Write the base too: log_${q.b} ${A[0]}.`);return no('wrong',dg(q,r.x));}
  if(a==='il'||a==='li'){var p=pre(s).replace(/\s+/g,' ').split('=').map(x=>x.trim());if(p.length!==2) return no('parse','Write a statement with one equals sign.');
    var lgS=p.map(rlog),ixS=p.map(x=>{var m=x.replace(/\s/g,'').match(/^\(?(\d+)\)?\^\(?([+-]?[\d.]+(?:\/\d+)?)\)?$/);return m&&{b:+m[1],e:rat(m[2])};});
    var li=lgS[0]?0:lgS[1]?1:-1,ii=ixS[0]?0:ixS[1]?1:-1;
    if(li>=0){var g=lgS[li],o=rat(p[1-li].replace(/\s/g,''));if(!o) return no('parse','Write it like log_2 8 = 3.');
      if(X.eq(g.x,A.x)&&X.eq(o,A.e)&&(g.b===A.b||!g.b&&A.b===10)) return a==='il'?YES:no('form','That is the logarithm form again. Write it in index form, like 2^3 = 8.');
      if(!g.b) return no('form','Write the base of the log, like log_2 8 = 3.');
      if(g.b===A.b&&X.eq(g.x,A.e)&&X.eq(o,A.x)) return no('wrong','Swapped: the log gives the power. The number goes inside the log, the power on the other side.');
      return no('wrong','The base of the power is the base of the log, and the log equals the power.');}
    if(ii>=0){var w=ixS[ii],o2=rat(p[1-ii].replace(/\s/g,''));if(!o2||!w.e) return no('parse','Write it like 2^3 = 8.');
      if(w.b===A.b&&X.eq(w.e,A.e)&&X.eq(o2,A.x)) return a==='li'?YES:no('form','That is the index form again. Write it with log, like log_2 8 = 3.');
      if(w.b===A.b&&X.eq(w.e,A.x)&&X.eq(o2,A.e)) return no('wrong','Swapped: the log is the power, so it goes up in the index.');
      return no('wrong','The base of the log is the base of the power, and the log is the power.');}
    return no('parse',a==='il'?'Write it like log_2 8 = 3 (type log_2 for log₂).':'Write it like 2^3 = 8 (type ^ for the power).');}
  if(a==='lx'){var tm=pre(s).replace(/\s+/g,'').replace(/^=/,'').match(/[+-]?[^+-]+/g)||[],got={},flag=0,bad=0;
    tm.forEach(u=>{var m=u.match(/^([+-]?)(\(?\d*\.?\d+(?:\/\d+)?\)?)?\*?(?:log|lg)(?:_?10)?\(?(√?)([a-z])(?:\^\(?([+-]?\d+(?:\/\d+)?)\)?)?\)?$/);
      if(!m||m[4]==='l'){bad=1;return;}var c=m[2]?rat(m[2].replace(/[()]/g,'')):F(1),e=m[5]?rat(m[5]):F(1);if(!c||!e){bad=1;return;}
      if(m[3]||m[5]) flag=1;if(m[3]) e=X.mul(e,[1,2]);c=X.mul(c,e);if(m[1]==='-') c=X.neg(c);got[m[4]]=got[m[4]]?X.add(got[m[4]],c):c;});
    if(bad||!tm.length) return no('parse','Write it like 2 log x + log y '+M+' log z (one log for each letter).');
    var lt=Object.keys(A),okk=lt.every(x=>got[x]&&X.eq(got[x],A[x]))&&Object.keys(got).every(x=>A[x]&&got[x][0]);
    if(okk) return flag?no('form','Right value, but finish it: bring each power or root to the front, like 3 log x.'):YES;
    return no('wrong',dg(q,got));}
  if(a==='pow'){var gg=pre(s).replace(/\s+/g,'').match(/^\(?(\d+)\)?\^\(?([+-]?\d+)\)?$/);if(gg) return +gg[1]===A.b&&+gg[2]===A.e?YES:no('wrong',dg(q,{b:+gg[1],e:+gg[2]}));
    r=pe(s);if(r.err) return no('parse',r.err);if(ks(r.m).length) return no('parse','There are no letters in this question.');
    var w=rp(A.b,A.e);return w&&X.eq(r.m.c,w)?no('form',`That is the right value. The question asks for a single power of ${A.b}, written like ${A.b}^n.`):no('wrong',dg(q,{}));}
  r=pe(s);if(r.err) return no('parse',r.err);var m=r.m;
  if(meq(m,A)){if(a==='xpow') return /^[a-z]\^(\([+-]?\d+(\.\d+)?(\/\d+)?\)|[+-]?\d+(\.\d+)?)$/.test(r.s)?YES:no('form','Right value. Now write it as one power, like x^(3/4).');
    return simp(r.st)?YES:no('form','That is the right value, but simplify it fully: one number and each letter once, with no brackets left.');}
  return no('wrong',(r.st.bare?'Put a fractional power in brackets: x^(2/3), not x^2/3. ':'')+dg(q,m));
}
// ── hints aimed at the slip ──
function dg(q,v){
  var k=q.k,A=q.answer,eq=(a,b)=>a&&b&&X.eq(F(a),F(b)),o=q.o;
  if(k==='pw'){var m=q.m,n=q.n;if(v.b&&v.b!==A.b) return `Keep the base, ${A.b}. The laws of indices only change the power.`;
    if(v.e===-A.e) return 'Check the sign of the power.';
    if(o==='m'&&v.e===m*n) return 'Multiplying powers of the same base: add the indices, do not multiply them.';
    if(o==='d'&&(v.e===m+n||n&&v.e===m/n)) return 'Dividing powers of the same base: subtract the indices.';
    if(o==='p'&&(v.e===m+n||v.e===Math.pow(m,n))) return 'A power of a power: multiply the indices.';
    return 'Look again: × adds the powers, ÷ subtracts them, a power of a power multiplies them.';}
  if(k==='ev'){var z=q.z;if(z.f==='z'&&(eq(v,0)||eq(v,[z.c*z.n,1]))) return eq(v,0)?'Any number (except 0) to the power 0 is 1, not 0.':`${z.c}${SU(''+z.n)} means ${z.c} multiplied by itself ${z.n} times, not ${z.c} × ${z.n}.`;
    if(v[0]<0&&A[0]>0) return 'A negative power does not make the answer negative: it means one over the positive power.';
    if(z.f==='n'&&eq(v,[1,z.b*z.n])) return `${z.b}${SU(''+z.n)} means ${z.b} multiplied by itself ${z.n} times, not ${z.b} × ${z.n}.`;
    if(eq(v,[A[1],A[0]])) return z.f==='c'&&!(q.m+(o==='m'?q.n:-q.n)<0)?'Upside down: this power is positive.':'A negative power means one over: flip it.';
    return z.f==='c'?'Work out the power first (× add, ÷ subtract), then its value.':'Look again: a negative power means one over the positive power.';}
  if(k==='fe'){var B=q.B;if(eq(v,X.mul(B,[q.n,q.d]))) return 'A fractional index is not a multiplication: the bottom of the index is a root, the top a power.';
    if(v[0]<0) return 'A negative index never makes the answer negative: it means one over.';
    if(eq(v,[A[1],A[0]])) return q.n<0?'Then the minus in the index flips it: one over.':'The index is positive, so nothing flips.';
    if(eq(v,rp(B,[q.d,q.n]))) return 'Root and power the other way round: the bottom of the index is the root.';
    return 'Work in order: the root (bottom of the index), then the power (top), then one over if the index is negative.';}
  if(k==='eq'){var x=val(v);if(x===q.n) return `Write ${q.B} as a power of ${q.c} first, then match the powers.`;
    if(ab(x-val(q.R)/q.B)<1e-9) return 'Match the powers, not the numbers: write both sides as powers of the same base.';
    if(q.b&&eq(v,F(q.n,q.m*q.a))) return 'Keep the number in the power: it is part of the power you match.';
    return 'Write both sides as powers of the same base, then set the powers equal.';}
  if(k==='lv'){if(v[0]<0!==A[0]<0) return 'Check the sign: a number less than 1 has a negative log (for a base bigger than 1).';
    if(eq(v,[A[1],A[0]])) return `Upside down: you want the power of ${q.b} that makes ${ft(q.x)}.`;
    return `A log is a power: ask "${q.b} to what power makes ${ft(q.x)}?"`;}
  if(k==='le'){var R=q.t.reduce((p,u)=>X.mul(p,rp(u[1],u[0])),[1,1]);if(eq(v,R)) return 'Nearly: now evaluate the single log. It is the power of the base that makes that number.';
    return 'Combine into one log first (+ multiplies, − divides, a number in front is a power), then evaluate it.';}
  if(k==='lc'){var t=q.t,sm=t.reduce((p,u)=>p+(u[0][0]<0?-1:1)*u[1]*(u[0][1]>1?1:ab(u[0][0])),0),pm=t.reduce((p,u)=>u[0][0]<0?X.div(p,F(u[1]*ab(u[0][0]))):X.mul(p,F(u[1]*ab(u[0][0]))),[1,1]);
    if(eq(v,F(t.reduce((p,u)=>p+(u[0][0]<0?-1:1)*u[1],0)))||eq(v,F(sm))) return 'log a + log b = log(a × b), not log(a + b). And a minus sign divides.';
    if(t.some(u=>!X.eq(X.abs(u[0]),[1,1]))&&eq(v,pm)) return 'The power law: 2 log 3 = log 3², not log 6. A number in front becomes a power.';
    return 'Use the laws one at a time: a number in front becomes a power, + multiplies, − divides.';}
  if(k==='lx'){var bad=Object.keys(A).filter(x=>!(v[x]&&X.eq(v[x],A[x])));
    if(bad.some(x=>v[x]&&X.eq(v[x],X.neg(A[x])))) return 'Dividing inside a log gives a minus: log(a/b) = log a '+M+' log b.';
    if(bad.some(x=>X.eq(A[x],[1,2])||X.eq(A[x],[-1,2]))) return 'A square root is the power ½, so log √x = ½ log x.';
    if(bad.some(x=>v[x]&&ab(val(v[x]))===1)) return 'The power law: log x³ = 3 log x. Bring each power to the front.';
    return 'Split it with the laws: × becomes +, ÷ becomes '+M+', and each power moves to the front.';}
  if(k==='ls'||k==='gx'&&q.ans==='dec'){var x2=v,ex=q.ex,rr=q.r||q.T/q.P,aa=q.a||q.g,s=q.s||0,c=x=>x&&ab(x2-s3(x))<1e-9;
    if(c(Math.log(rr/aa)/Math.LN10-s)||c(Math.log10(rr)/aa-s)) return 'Divide the logs: log '+ft(rr)+' ÷ log '+aa+', not log('+ft(rr)+' ÷ '+aa+').';
    if(c(rr/aa-s)||c(rr/aa)) return 'Take logs of both sides first; then the power law brings the power down.';
    if(s&&c(ex+s)) return `Then ${s>0?'subtract':'add'} ${ab(s)}: the power is ${V('x')} ${s>0?'+':M} ${ab(s)}.`;
    if(ab(x2-ex)<Math.pow(10,Math.floor(Math.log10(ab(ex)))-1)) return 'Close. Give exactly 3 significant figures, rounded: look at the 4th figure.';
    if(k==='gx') return 'Divide by the starting amount first, then take logs: '+V('t')+' = log(ratio) ÷ log(multiplier).';
    return 'Take logs of both sides, bring the power down, then divide.';}
  if(k==='gx'){var n=q.n,x3=val(v);if(x3===Math.floor(n)) return `Not yet: after ${x3} ${q.u} it has not passed ${grp(q.T)}. Round up to the next whole number.`;
    if(ab(x3-n)<0.1) return `That is the exact solution. The question asks for whole ${q.u}: which whole number first passes the target?`;
    return 'Write the rule: start × multiplierⁿ, divide by the start, then take logs.';}
  // monomials
  var Pp=q.P,Q=q.Q,E=q.e;if(!v||!v.c) return 'Look again.';
  if(o==='w'){var x=ks(A)[0],w=v.v[x];if(w&&eq(w,[A.v[x][1],A.v[x][0]])) return 'Upside down: the root goes on the bottom of the fraction, the power on top.';
    if(w&&eq(w,X.neg(A.v[x]))) return 'Check the sign: one over means a negative power.';return 'A root is a fractional power: the cube root of x² is x^(2/3).';}
  if(ks(v).join()!==ks(A).join()&&ks(A).every(x=>v.v[x])) return 'Look again at which letters are left.';
  if(!X.eq(v.c,A.c)){
    if(o==='p'&&Pp&&(eq(v.c,X.mul(Pp.c,E))||eq(v.c,Pp.c))) return 'The number in the bracket gets the power too: work out '+ft(Pp.c)+' to the power '+ft(E)+'.';
    if(o==='p'&&eq(v.c,X.neg(A.c))) return 'Check the sign: a negative number to an even power is positive, to an odd power negative.';
    if(o==='m'&&eq(v.c,X.add(Pp.c,Q.c))) return 'Multiply the numbers in front, do not add them.';
    if(o==='d'&&eq(v.c,X.sub(Pp.c,Q.c))) return 'Divide the numbers in front, do not subtract them.';
    if(E[0]<0&&eq(v.c,[A.c[1],A.c[0]])) return 'The negative power puts everything on the bottom, the number too.';
    return 'Check the number in front: work it out separately from the letters.';}
  var bad2=ks(A).find(x=>!eq(v.v[x],A.v[x]));if(!bad2) return 'Look again at the letters.';var a=Pp.v[bad2]||F(0),b=Q&&Q.v[bad2]||F(0),gv=v.v[bad2];
  if(gv&&eq(gv,X.neg(A.v[bad2]))) return 'Check the sign of the power of '+bad2+'.';
  if(o==='m'&&gv&&eq(gv,X.mul(a,b))) return 'Multiplying: add the powers of '+bad2+', do not multiply them.';
  if(o==='d'&&gv&&(eq(gv,X.add(a,b))||b[0]&&eq(gv,X.div(a,b)))) return 'Dividing: subtract the powers of '+bad2+'.';
  if(o==='p'&&gv&&eq(gv,X.add(a,X.abs(E)))) return 'A power of a power: multiply the powers, do not add them.';
  return 'Check the power of '+bad2+': '+(o==='m'?'add':o==='d'?'subtract':'multiply')+' the powers.';
}
// ── levels ──
const W=(w,make)=>({w,make}),LT=['xy','ab','mn','pq'],FB=[[1,2],[2,3],[3,4],[1,3],[2,5],[3,5],[4,5],[5,2],[3,2],[4,3]];
const rm=(r,l,lo,hi,c)=>[c,Object.fromEntries(l.split('').filter(()=>1).map(x=>[x,[r.int(lo,hi),1]]))];
const FD=[[2,[2,3,4,5,6,7,8,9,10,11,12]],[3,[2,3,4,5,10]],[4,[2,3,10]],[5,[2,3]]],FQ={2:[[2,3],[3,4],[2,5],[4,5],[3,7],[5,6]],3:[[2,3],[3,4],[1,2]],4:[[2,3],[1,2]],5:[[1,2],[2,3]]};
var levels={
  bronze:{label:'Bronze',templates:[
    W(3,r=>{var o=r.pick(['m','m','d','d','p']);return {k:'pw',b:r.int(2,9),o,m:o==='p'?r.sign(.15)*r.int(2,6):r.int(2,10),n:o==='p'?r.int(2,5):o==='m'?r.sign(.25)*r.int(2,8):r.int(2,9)};}),
    W(1,r=>({k:'ev',f:'z',a:r.pick([r.int(11,99),[r.int(1,4),r.int(5,9)],2026]),c:r.int(2,5),n:r.int(2,3)})),
    W(1,r=>{var b=r.int(2,10),n=b>5?r.int(1,2):r.int(1,3);return {k:'ev',f:'n',b,n};}),
    W(1,r=>{var f=r.pick(FB);return {k:'ev',f:'q',p:f[0],r:f[1],n:r.int(1,3)};}),
    W(1,r=>{var b=r.int(2,5),e=r.pick([-3,-2,-1,2,3]),o=r.pick(['m','d']),m=r.int(2,7),n=o==='m'?e-m:m-e;return n?{k:'ev',f:'c',b,o,m,n}:null;}),
    W(2,r=>{var l=r.pick(LT),t=r.int(0,2);return {k:'si',o:'m',A:rm(r,l.slice(0,t?2:1),1,6,r.int(1,6)),B:rm(r,l.slice(0,t>1?2:1),1,6,r.int(2,6))};}),
    W(2,r=>{var l=r.pick(LT),c=r.int(1,6),two=r.int(0,1);return {k:'si',o:'d',A:rm(r,l.slice(0,two+1),2,9,c*r.int(1,5)),B:rm(r,l.slice(0,two+1),1,4,c)};}),
    W(2,r=>{var l=r.pick(LT),n=r.int(2,4),c=r.sign(.2)*r.int(1,n>3?2:n>2?4:6);return {k:'si',o:'p',A:rm(r,l.slice(0,r.int(1,2)),1,5,c),n};}),
    W(1,r=>{var l=r.pick(LT);return {k:'si',o:'p',A:rm(r,l.slice(0,r.int(1,2)),1,4,r.int(2,5)),n:-r.int(1,2)};})
  ]},
  silver:{label:'Silver',templates:[
    W(4,r=>{var D=r.pick(FD),d=D[0],fr=r.int(0,3)===0,pq=fr?r.pick(FQ[d]):[r.pick(D[1]),1],n=r.sign(.4)*r.int(1,3);return {k:'fe',p:pq[0],r:pq[1],d,n};}),
    W(1,r=>{var d=r.pick([2,2,3,3,4]),x=r.pick(['x','x','y','a']);return {k:'fs',o:'w',d,p:r.pick([1,1,2,3,5].filter(p=>gcd(p,d)===1)),x,inv:r.int(0,2)===0,A:[1,{}]};}),
    W(1,r=>{var d=r.pick([2,3,4]),e=[r.int(1,3*d),d],f=[r.sign(.3)*r.int(1,3*d),r.pick([d,d,2,3])],x=r.pick(['x','y','a']);return {k:'fs',o:'m',A:[1,{[x]:e}],B:[1,{[x]:f}]};}),
    W(1,r=>{var d=r.pick([2,3,4]),e=[r.int(2,4*d),d],f=[r.int(1,2*d),r.pick([d,d,2,3])],x=r.pick(['x','y','a']);return {k:'fs',o:'d',A:[r.int(1,3)*r.pick([2,3]),{[x]:e}],B:[r.pick([1,2,3]),{[x]:f}]};}),
    W(1,r=>{var x=r.pick(['x','y','a']),d=r.pick([2,3,4]);return {k:'fs',o:'p',A:[1,{[x]:[r.pick([d,2*d,3*d,r.int(1,5)]),r.pick([1,1,2,3])]}],n:[r.sign(.25)*r.int(1,3),d]};}),
    W(2,r=>{var d=r.pick([2,2,3,3,4]),k=r.int(2,d>2?3:5),x=r.pick(['x','y']),n=r.sign(.3)*r.pick([1,1,2,3].filter(p=>gcd(p,d)===1));
      return {k:'fs',o:'p',A:[Math.pow(k,d),{[x]:[d*r.int(1,4),1]}],n:[n,d]};}),
    W(3,r=>{var c=r.pick([2,2,3,3,5,7,10]),m=r.pick([1,2,2,3]),n=r.int(-4,7);if(!n) n=r.int(2,5);var a=r.pick([1,1,1,2,3]),b=r.pick([0,0,0,1,-1,2]);return {k:'eq',c,m,a,b,n};})
  ]},
  gold:{label:'Gold',templates:[
    W(2,r=>{var b=r.int(2,10),f=r.int(0,5),n=f===0?[1,2]:f===1?-r.int(1,3):r.int(2,b>5?3:5);if(f===0) b=r.pick([4,9,16,25,36,49,64,81,100]);return {k:'cv',dir:r.pick(['il','li']),b,n};}),
    W(2,r=>{var c=r.pick([2,2,3,3,5,10]),m=c===10?1:r.pick([1,1,2,3]),kk=r.int(-3,c>5?3:6);if(!kk) kk=r.int(1,4);return {k:'lv',c,m,j:kk};}),
    W(2,r=>{var b=r.pick([10,10,10,2,3,5]),p=r.int(0,4),a=r.int(2,9),c=r.int(2,9),d=r.int(2,6);
      var t=p===0?[[1,a],[1,c]]:p===1?[[1,a*c],[-1,c]]:p===2?[[r.int(2,3),r.int(2,5)],[1,c]]:p===3?[[2,r.int(2,5)],[1,a*d],[-1,d]]:[[[1,2],a*a],[1,c]];return {k:'lc',b,t};}),
    W(1,r=>{var b=r.pick([2,2,3,5,6,10]),kk=r.int(1,b>5?2:3),R=Math.pow(b,kk),p=r.int(0,2),c=r.pick([2,3,4,5,6,7,8].filter(x=>x%b||b===6));
      var t=p===0?[[1,R*c],[-1,c]]:p===1?[[1,c],[1,R*r.int(2,5)],[-1,0]]:[[1,R*c*c],[-2,c]];if(p===1) t[2][1]=t[1][1]/R*c;return {k:'le',b,t};}),
    W(2,r=>{var l=r.pick(['xyz','xyz','abc','pqr']),n=r.int(2,3),e={},E=[1,2,3,-1,-2,[1,2],-1,1];for(var i=0;i<n;i++){var v=r.pick(E);if(Array.isArray(v)&&Object.values(e).some(w=>w[1]>1)) v=2;e[l[i]]=Array.isArray(v)?F(v[0],v[1]):F(v);}
      if(Object.values(e).every(v=>X.eq(v,[1,1]))) e[l[0]]=F(r.int(2,3));return {k:'lx',e};}),
    W(2,r=>{var a=r.pick([2,3,4,5,6,7,1.5,1.2,0.5]),f=r.int(0,3);return {k:'ls',a,b:r.pick([5,7,10,12,15,20,30,40,50,75,100,200,0.3]),s:f===1?r.sign(.5)*r.int(1,3):0,c:f===2?r.pick([2,3,4,5]):1};}),
    W(2,r=>{var f=r.int(0,5),P,T,rr=0,g=0;
      if(f===0){P=r.pick([200,300,400,500,800]);rr=r.pick([5,8,10,12,15,20,25]);T=P*r.pick([2,3,4,5,10]);}
      else if(f===1){P=r.pick([12000,15000,18000,24000,30000]);rr=r.pick([10,12,15,18,20]);T=P/r.pick([2,3,4]);}
      else if(f===2){P=r.pick([200,400,500,800]);rr=r.pick([10,15,20,25,30]);T=P/r.pick([4,5,8,10]);}
      else if(f===3){P=r.pick([1000,2000,2500,4000,5000]);rr=r.pick([2,3,4,5,6]);T=P*r.pick([1.5,2]);}
      else if(f===4){P=r.pick([120,240,300,450]);g=r.pick([1.05,1.08,1.1,1.12,1.15]);T=P*r.pick([2,2.5,3,4]);}
      else{P=r.pick([40,60,80,120]);g=r.pick([0.8,0.85,0.9,0.95]);T=P/r.pick([2,4,5]);}
      return {k:'gx',f,P,r:rr,g,T};})
  ]}
};
L.register({
  id:'indices-and-logarithms',
  title:'Indices and logarithms',
  equation:true,
  tip:'Type powers with ^: <kbd>x^6</kbd>, <kbd>x^-2</kbd> or <kbd>1/x^2</kbd>, <kbd>x^(2/3)</kbd>. Logs: <kbd>log_2 32 = 5</kbd> or <kbd>log 15</kbd>. Fractions like <kbd>3/2</kbd> or decimals like <kbd>1.5</kbd>.',
  instruction:{bronze:'Use the laws of indices: × add the powers, ÷ subtract them, a power of a power multiplies them. A negative power means one over. Give exact answers.',
    silver:'A fractional index is a root and a power: the bottom of the index is the root, the top is the power. Give exact answers.',
    gold:'log means log₁₀. The log is the power: logₐ x = n means aⁿ = x. Round to 3 significant figures where the answer is not exact.'},
  levels,util:{T,rp,pe,rlog},
  make:z=>z&&make(z)
});
})();
