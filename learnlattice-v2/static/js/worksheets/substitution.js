/* Skill #6: substitution into expressions and formulas (Grades 6–8). Bronze positive whole numbers (3x + 4 when x = 5),
 silver negatives, powers and the order of operations (x² − 3x when x = −2), gold formulas with decimals and fractions
 (v = u + at, A = ½bh, (a + b)/c), exact answers. An expression is a small tree: worked solutions substitute (negatives
 in brackets), then do one BIDMAS stage per line. Exact fractions and the answer reader: LLWS.frac, LLWS.readNumber.
 Tests: tests/worksheets-substitution.test.js */
(()=>{
'use strict';
var L=typeof module!=='undefined'&&module.exports?require('./engine.js'):window.LLWS;
var MI=L.MINUS,Fr=L.frac,ab=Math.abs;
const {F,add,sub,mul,div,eq,neg,val}=Fr;
const I=v=>'<i>'+v+'</i>',SUP={2: '²',3: '³'};
const dec=s=>{var p=s.split('.');return F(+(p[0]+(p[1]||'')),Math.pow(10,(p[1]||'').length));};
const fr=(t,b)=>`<span class="wsu-fr"><span>${t}</span><span>${b}</span></span>`;
// a value: whole number, exact decimal, otherwise a fraction (a bar in HTML)
const num=(a,h)=>a[1]===1||Fr.ends(a)||!h?Fr.text(a,1):(a[0]<0?MI:'')+fr(ab(a[0]),a[1]);

// template text -> tree: n (number, h: ½), v (letter), + − × (imp: written side by side), / (fraction bar), ^, ()
function parse(s){
  var i=0;s=s.replace(/\s+/g,'').replace(/−/g,'-');
  const pk=()=>s[i],un=n=>n.t==='()'?n.e:n;
  function ex(){var n=te();while(pk()==='+'||pk()==='-'){var o=s[i++];n={t: o==='+'?'+':'−',l: n,r: te()};}return n;}
  function te(){
    var n=fa(),c;
    for(;;){
      c=pk();
      if(c==='/'){i++;n={t: '/',l: un(n),r: un(fa())};}
      else if(c&&/[a-zA-Z(½]/.test(c)) n={t: '×',l: n,r: fa(),imp: 1};
      else return n;
    }
  }
  function fa(){
    var c=s[i],n,m;
    if(c==='('){i++;n={t: '()',e: ex()};i++;}
    else if(c==='½'){i++;n={t: 'n',v: [1,2],h: 1};}
    else if(/[a-zA-Z]/.test(c)){i++;n={t: 'v',v: c};}
    else {m=s.slice(i).match(/^-?\d+(\.\d+)?/);i+=m[0].length;n={t: 'n',v: dec(m[0])};}
    if(pk()==='^'){i++;n={t: '^',l: n,k: +s[i++]};}
    return n;
  }
  return ex();
}
const isN=n=>n.t==='n',atom=n=>n.t==='n'||n.t==='v';
// rendering; f = first in its group (a negative needs no bracket there), 2 = a power's base
function R(n,h,f){
  var s,t=n.t;
  if(t==='n'){
    s=n.h?'½':num(n.v,h);if(n.s&&h) s=`<b class="wsu-val">${s}</b>`;
    return n.v[0]<0&&(f!==1||n.s)?'('+s+')':s;
  }
  if(t==='v') return h?I(n.v):n.v;
  if(t==='+'||t==='−') return R(n.l,h,f)+' '+(t==='+'?'+':MI)+' '+R(n.r,h,0);
  if(t==='×'){var r=n.r,jx=n.imp&&(r.t==='v'||r.t==='()'||r.t==='^'&&r.l.t==='v');return R(n.l,h,f)+(jx?'':' × ')+R(r,h,0);}
  if(t==='^') return R(n.l,h,2)+(h?'<sup>'+n.k+'</sup>':SUP[n.k]);
  if(t==='()') return '('+R(n.e,h,1)+')';
  if(h) return fr(R(n.l,h,1),R(n.r,h,1));
  return (/[+−]/.test(n.l.t)?'('+R(n.l,h,1)+')':R(n.l,h,f))+'/'+(atom(n.r)?R(n.r,h,0):'('+R(n.r,h,1)+')');
}
// exact value; m switches on one typical mistake (for hints)
function ev(n,env,m){
  m=m||{};var t=n.t,l,r;
  if(t==='n') return n.h&&m.half?[1,1]:n.v;
  if(t==='v') return env[n.v];
  if(t==='()') return ev(n.e,env,m);
  if(m.ltr&&/[+−×]/.test(t)){ // left to right, ignoring the order of operations
    var q=[],fl=x=>{if(/[+−×]/.test(x.t)){fl(x.l);q.push(x.t);fl(x.r);}else q.push(x);};fl(n);
    var a=ev(q[0],env,m);for(var i=1;i<q.length;i+=2){var b=ev(q[i+1],env,m);a=q[i]==='+'?add(a,b):q[i]==='−'?sub(a,b):mul(a,b);}
    return a;
  }
  if(t==='^'){
    l=ev(n.l,env,m);var p=[1,1];for(var k=0;k<n.k;k++) p=mul(p,l);
    return m.negPow&&l[0]<0&&n.k%2===0?neg(p):p;
  }
  if(t==='/'){
    if(m.bar&&/[+−]/.test(n.l.t)) return ev({t: n.l.t,l: n.l.l,r: {t: '/',l: n.l.r,r: n.r}},env,{});
    return div(ev(n.l,env,m),ev(n.r,env,m));
  }
  if(t==='×'&&n.imp&&n.r.t==='v'&&n.l.t==='n'&&!n.l.h){
    var c=n.l.v,x=env[n.r.v];
    if(m.cat&&c[1]===1&&x[1]===1&&x[0]>0&&c[0]>0) return F(+(c[0]+''+x[0]));
    if(m.imp) return add(c,x);
  }
  if(t==='×'&&m.cpow&&n.imp&&n.r.t==='^'&&n.r.l.t==='v'&&isN(n.l)) return ev({t: '^',l: {t: 'n',v: mul(n.l.v,env[n.r.l.v])},k: n.r.k},env,{});
  l=ev(n.l,env,m);r=ev(n.r,env,m);
  if(t==='+') return m.addMul?mul(l,r):add(l,r);
  if(t==='−') return m.subNeg&&r[0]<0?add(l,r):sub(l,r);
  if(t==='×') return m.negNeg&&l[0]<0&&r[0]<0?neg(mul(l,r)):mul(l,r);
}
// worked solution: substitute, then one stage of BIDMAS per line
const PRI={'^': 3,'×': 2,'/': 2,'+': 1,'−': 1};
const kids=n=>n.t==='()'?[n.e]:n.t==='^'?[n.l]:n.l?[n.l,n.r]:[];
function scan(n,d,g,out){
  if(atom(n)) return out;
  var k=kids(n),G=n.t==='()'?'B':n.t==='/'?'F':g;
  if(n.t!=='()'&&k.every(isN)) out.push({n,p: d*10+PRI[n.t],g});
  k.forEach(c=>scan(c,d+(n.t==='()'||n.t==='/'?1:0),G,out));
  return out;
}
function rebuild(n,set){
  if(set.has(n)) return {t: 'n',v: ev(n,{})};
  if(atom(n)) return n;
  var m=Object.assign({},n);
  ['e','l','r'].forEach(k=>{if(m[k]) m[k]=rebuild(m[k],set);});
  return m.t==='()'&&isN(m.e)?m.e:m;
}
const subst=(n,env)=>n.t==='v'?{t: 'n',v: env[n.v],s: 1}:atom(n)?n:Object.assign({},n,...['e','l','r'].filter(k=>n[k]).map(k=>({[k]: subst(n[k],env)})));
const STAGE={B: ['B','brackets first'],F: ['B','top and bottom of the fraction first'],I: ['I','powers'],D: ['M','multiply'],V: ['D','divide'],A: ['A','add and subtract']};
function work(q){
  var cur=subst(q.tree,q.vals),out=[{st: ['S','substitute'],h: R(cur,1,1),n: cur}],last=out[0].h;
  while(!isN(cur)){
    var o=scan(cur,0,'',[]),p=Math.max(...o.map(x=>x.p)),now=o.filter(x=>x.p===p),ts=now.map(x=>x.n.t);
    var k=now[0].g||(ts.includes('^')?'I':ts.every(t=>t==='/')?'V':ts.every(t=>t==='×')?'D':ts.some(t=>t==='×'||t==='/')?'DV':'A');
    do {cur=rebuild(cur,new Set(now.map(x=>x.n)));now=isN(cur)?[]:scan(cur,0,'',[]).filter(x=>x.p===p);} while(now.length);
    var h=R(cur,1,1);
    if(h!==last) out.push({st: k==='DV'?['M','multiply and divide']:STAGE[k],h,n: cur});
    last=h;
  }
  return out;
}
function steps(q){
  var w=work(q);
  var rows=w.map((s,i)=>({k: 'su',html: `<span class="wsu-row wsu-${s.st[0]}"><span class="wsu-chip"><b>${s.st[0]==='S'?'↓':s.st[0]}</b> ${s.st[1]}</span>`+
    `<span class="ws-m wsu-lhs">${q.f&&!i?I(q.f):''}</span><span class="ws-m wsu-line">=&nbsp;${s.h}</span></span>`,val: s.n}));
  rows.push({k: 'su',f: 'fin',html: `<span class="wsu-row wsu-fin"><span class="ws-m">${q.f?'':R(q.tree,1,1)+' = '}${q.answerHtml}</span>${q.alt?' <small>also written '+q.alt+'</small>':''}</span>`});
  return rows;
}
// hints: the typical slips, worked out from the same tree
const HINT=[
  ['negPow',(q,n)=>`Squaring a negative number gives a positive: (${num(n,1)})² = (${num(n,1)}) × (${num(n,1)}) = ${num(mul(n,n),1)}. Keep the brackets: (${num(n,1)})², not ${num(n,1)}².`],
  ['cpow',q=>'Only the letter is squared: work out the power first, then multiply by the number in front. 3x² means 3 × x², not (3x)².'],
  ['cat',q=>'A number next to a letter means multiply: 3x is 3 × x, so with x = 5 it is 15, not 35.'],
  ['imp',q=>'A number next to a letter means multiply, not add: 3x is 3 × x.'],
  ['subNeg',q=>'Subtracting a negative is the same as adding: 5 − (−8) = 5 + 8 = 13.'],
  ['negNeg',q=>'A negative times a negative is positive: −2 × (−4) = 8.'],
  ['bar',q=>'The fraction line groups the whole top: work out the top, then divide it by the bottom.'],
  ['half',q=>'Do not forget the ½: halve your answer.'],
  ['addMul',q=>'Check each sign: + means add. Multiply only where two things are written side by side or with ×.'],
  ['ltr',q=>'Use the order of operations (BIDMAS): brackets, then powers, then × and ÷, then + and −. Working left to right gives a different answer here.']
];
function diagnose(q,x){
  var negB=null,fb=n=>{if(atom(n)||negB) return;if(n.t==='^'&&n.k%2===0){var b=ev(n.l,q.vals);if(b[0]<0) negB=b;}kids(n).forEach(fb);};fb(q.tree); // the negative that is squared, e.g. (−3) in (p + q)²
  for(var i=0;i<HINT.length;i++){
    var m={[HINT[i][0]]: 1},v;
    try {v=ev(q.tree,q.vals,m);} catch(e){continue;}
    if(v&&isFinite(val(v))&&!eq(v,q.answer)&&eq(v,x)) return HINT[i][1](q,negB||[2,1]);
  }
  return `Put each value in, with brackets round negatives: <span class="ws-m">${work(q)[0].h}</span>. Then work it out in BIDMAS order: brackets, powers, × and ÷, then + and −.`;
}

// levels: Z(text, values, subject) with whole numbers or decimals as strings
const T=(w,make)=>({w,make}),Z=(s,vals,f)=>({s,vals,f});
const nz=(r,lo,hi)=>-r.int(lo,hi),one=r=>r.pick('xxxyanpt'),PR=[['a','b'],['x','y'],['p','q'],['m','n']];
const D=r=>r.pick(['0.5','1.5','2.5','-0.5','-1.5','-2.5']);
var levels={
  bronze: {label: 'Bronze',templates: [
    T(4,r=>{var x=one(r);return Z(`${r.int(2,9)}${x} + ${r.int(1,12)}`,{[x]: r.int(1,10)});}),
    T(3,r=>{var x=one(r),a=r.int(2,9),v=r.int(2,10);return Z(`${a}${x} − ${r.int(1,Math.min(20,a*v-1))}`,{[x]: v});}),
    T(3,r=>{var p=r.pick(PR);return Z(`${r.int(2,6)}${p[0]} + ${p[1]}`,{[p[0]]: r.int(1,10),[p[1]]: r.int(1,12)});}),
    T(2,r=>{var p=r.pick(PR);return Z(`${r.int(2,6)}${p[0]} + ${r.int(2,6)}${p[1]}`,{[p[0]]: r.int(1,10),[p[1]]: r.int(1,10)});}),
    T(2,r=>{var p=r.pick(PR),a=r.int(2,9),b=r.int(2,9);return Z(`${p[0]}${p[1]} ${r()<0.5?'+':'−'} ${r.int(1,Math.min(a*b-1,15))}`,{[p[0]]: a,[p[1]]: b});}),
    T(2,r=>{var x=one(r);return Z(`${r.int(2,6)}(${x} + ${r.int(1,9)})`,{[x]: r.int(1,10)});})
  ]},
  silver: {label: 'Silver',templates: [
    T(3,r=>{var x=one(r);return Z(`${x}^2 ${r()<0.6?'−':'+'} ${r.int(2,6)}${x}`,{[x]: nz(r,1,6)});}),
    T(3,r=>{var y=one(r);return Z(`${r.int(2,20)} − ${r.int(2,6)}${y}`,{[y]: nz(r,1,9)});}),
    T(2,r=>{var x=one(r);return Z(`${r.int(2,5)}${x}^2`+(r()<0.6?` − ${r.int(1,20)}`:''),{[x]: nz(r,1,5)});}),
    T(2,r=>{var p=r.pick(PR);return Z(`${r.int(2,5)}(${p[0]} − ${p[1]})`,{[p[0]]: r.int(-6,9)||3,[p[1]]: nz(r,1,8)});}),
    T(2,r=>{var p=r.pick(PR);return Z(r()<0.5?`${p[0]}^2 + ${p[1]}^2`:`(${p[0]} + ${p[1]})^2`,{[p[0]]: nz(r,1,6),[p[1]]: r.int(1,7)});}),
    T(2,r=>{var p=r.pick(PR);return Z(r()<0.5?`${r.int(2,6)}${p[0]} + ${r.int(2,6)}${p[1]}`:`${p[0]}${p[1]} − ${r.int(1,12)}`,{[p[0]]: nz(r,1,8),[p[1]]: r.int(-9,9)||-2});}),
    T(2,r=>{var x=one(r);return Z(`${r.int(1,12)} + ${r.int(2,5)}${x}^2`,{[x]: nz(r,1,5)});}),
    T(1,r=>{var x=one(r);return Z(`${x}^3 + ${r.int(1,30)}`,{[x]: nz(r,1,3)});})
  ]},
  gold: {label: 'Gold',templates: [
    T(2,r=>Z('u + at',{u: r.int(0,20),a: r.pick(['1.5','2.5','9.8','0.5','3.2','-2','-1.5']),t: r.int(2,10)},'v')),
    T(2,r=>Z('½bh',{b: r.int(3,15),h: r()<0.3?r.pick(['2.5','4.5','1.5']):r.int(2,13)},'A')),
    T(2,r=>Z('(a + b)/c',{a: r.int(-9,15),b: r.int(-9,15)||4,c: r.pick([2,3,4,5,6,-2,-3])})),
    T(2,r=>{var p=r.pick(PR);return Z(`${r.int(2,4)}${p[0]}^2 − ${r.int(2,5)}${p[1]}`,{[p[0]]: D(r),[p[1]]: r.int(-6,8)||4});}),
    T(1,r=>Z('5(F − 32)/9',{F: r.pick([32,41,50,59,68,77,86,95,104,212,0,14,-4,100,40])},'C')),
    T(1,r=>Z('½(a + b)h',{a: r.int(2,12),b: r.int(3,15),h: r.int(2,10)},'A')),
    T(1,r=>Z('½mv^2',{m: r.int(2,12),v: r.pick([2,3,4,5,6,'1.5','0.5','2.5'])},'E')),
    T(1,r=>Z('mx + c',{m: r.pick(['0.5','-2','1.5','-3','2.5','-0.5']),x: r.pick([-4,-2,3,6,'-1.5','2.5']),c: r.int(-8,10)||3},'y'))
  ]}
};
L.register({
  id: 'substitution',
  title: 'Substitution',
  equation: true,
  tip: 'Type the value, for example <kbd>19</kbd>, <kbd>-7</kbd>, <kbd>17.5</kbd> or <kbd>7/3</kbd>.',
  instruction: {bronze: 'Work out the value of each expression.',silver: 'Work out the value of each expression. Put negative numbers in brackets.',
    gold: 'Work out the value. Give exact answers: decimals that stop, or fractions.'},
  levels,util: {parse,ev,work,R},
  make: (z,level)=>{
    var tree=parse(z.s),vals={},keys=Object.keys(z.vals),a;
    keys.forEach(k=>{vals[k]=typeof z.vals[k]==='string'?dec(z.vals[k]):F(z.vals[k]);});
    try {a=ev(tree,vals);} catch(e){return null;}
    var vs=keys.map(k=>vals[k]),pos=vs.every(v=>v[0]>0&&v[1]===1),ok=a&&a[0]&&a[1]<=12&&ab(val(a))<=999;
    if(!ok||level==='bronze'&&(!pos||a[0]<=0||a[1]>1)||level==='silver'&&(a[1]>1||vs.every(v=>v[0]>=0)&&!/\^/.test(z.s))) return null;
    if(level==='gold'&&!z.f&&vs.every(v=>v[1]===1)&&a[1]===1) return null;
    var when=keys.map(k=>k+' = '+Fr.text(vals[k],1)).join(', '),whenH=keys.map(k=>I(k)+' = '+Fr.text(vals[k],1)).join(', ');
    var ex=R(tree,0,1),q={tree,vals,f: z.f,answer: a,v: z.f,text: (z.f?z.f+' = ':'')+ex+' when '+when};
    q.html=`<span class="ws-m wsu-q"><span class="wsu-ex">${z.f?I(z.f)+' = ':''}${R(tree,1,1)}</span> <span class="wsu-when">when ${whenH}</span><span class="wsu-al">${z.f?I(z.f)+' ':''}=</span></span>`;
    q.answerText=(z.f?z.f+' = ':'')+Fr.text(a,1);
    q.answerHtml=(z.f?I(z.f)+' = ':'')+'<b class="wsu-ans">'+num(a,1)+'</b>';
    var A=ab(a[0]);
    if(a[1]>1&&!Fr.ends(a)&&A>a[1]) q.alt=(a[0]<0?MI:'')+Math.floor(A/a[1])+' '+A%a[1]+'/'+a[1];
    else if(a[1]>1&&Fr.ends(a)) q.alt=Fr.text(a)+(A>a[1]?' or '+(a[0]<0?MI:'')+Math.floor(A/a[1])+' '+A%a[1]+'/'+a[1]:'');
    q.steps=steps(q);
    q.check=input=>L.checkNumber(a,L.readNumber(input,z.f&&z.f.toLowerCase()),x=>diagnose(q,x));
    return q;
  }
});
})();
