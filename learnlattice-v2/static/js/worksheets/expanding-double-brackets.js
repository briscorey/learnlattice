/* Skill #7: expanding double brackets (Grades 8–10; MYP Years 3–5, GCSE A4, Common Core HSA-APR.A.1, HSA-SSE.A.2).
 Bronze (x + 3)(x + 5) and (x + 4)², silver negatives, (x − 5)² and (x − 5)(x + 5), gold (2x − 3)(3x + 4), (3x − 2)²,
 (2x + 1)(3 − x) and two letters. Worked solutions: FOIL arrows over the brackets, the grid (area model) with each of
 the four products in its FOIL colour, the four products in a row, then the like terms collected. Marking:
 LLWS.checkPoly (terms in any order, x^2 or x², like terms must be collected) plus a diagnosis that names the product
 to fix (only first and last, a product missed, a sign slip, the middle terms not added).
 Tests: tests/worksheets-double-brackets.test.js */
(()=>{
'use strict';
var L=typeof module!=='undefined'&&module.exports?require('./engine.js'):window.LLWS;
var P=L.P,mono=L.mono,MI=L.MINUS;
const M=(c,x,e)=>mono(c,x?{[x]:e||1}:{});
const sum=items=>({t: 'sum',items});
const ih=n=>L.html(n).slice(19,-7); // the engine's html without its ws-m wrapper
const FOIL=[['F','First','firsts'],['O','Outer','outers'],['I','Inner','inners'],['L','Last','lasts']];
const tm=(m,i)=>i?(m.c<0?MI:'+')+ih(mono(Math.abs(m.c),m.v)):ih(m); // a term as a chip: x, +5, −3, −x
const wrap=m=>m.c<0?'('+ih(m)+')':ih(m);
const brk=t=>'('+ih(sum(t))+')',brt=t=>'('+L.text(sum(t))+')';

// ── worked steps ──
function foil(q){ // the brackets as chips with the four FOIL arcs (F, O above; I, L below), all sized in em
  var t=q.a.concat(q.b),C=[17.5,43.5,78.5,104.5],arc=(k,i,j,y,ly)=>{
    var a=C[i],b=C[j],e=y<20?18:34;
    return `<path class="wdb-${k}" d="M${a} ${e}C${a} ${y} ${b} ${y} ${b} ${e}"/><circle class="wdb-${k}" cx="${a}" cy="${e}" r="1.6"/><circle class="wdb-${k}" cx="${b}" cy="${e}" r="1.6"/><text class="wdb-${k}" x="${(a+b)/2}" y="${ly}">${k}</text>`;
  };
  return `<span class="wdb-foil" role="img" aria-label="FOIL: first, outer, inner, last"><svg viewBox="0 0 122 52" aria-hidden="true">${arc('F',0,2,8,10.5)+arc('O',0,3,-4,5)+arc('I',1,2,42,45)+arc('L',1,3,54,51)}</svg>`+
    `<span class="wdb-fr ws-m"><b>(</b>${t.map((m,i)=>`<span class="wdb-t">${tm(m,i%2)}</span>`+(i===1?'<b>)(</b>':'')).join('')}<b>)</b></span></span>`;
}
function grid(q){ // the area model: a rectangle (first bracket) by (second bracket), four coloured parts
  var c=(i,j)=>{var k=2*i+j;return `<td class="wdb-${FOIL[k][0]}"><span class="ws-m">${ih(q.pr[k].m)}</span><small>${FOIL[k][0]}</small></td>`;};
  return `<table class="wdb-grid" aria-label="Grid method"><tr><th class="wdb-x">×</th><th class="ws-m">${tm(q.b[0],0)}</th><th class="ws-m">${tm(q.b[1],1)}</th></tr>`+
    [0,1].map(i=>`<tr><th class="ws-m">${tm(q.a[i],i)}</th>${c(i,0)+c(i,1)}</tr>`).join('')+'</table>';
}
function steps(q){
  var out=[],keys={};
  if(q.sq) out.push({k: 'note',text: `<span class="ws-m">${q.html.slice(19,-7)}</span> means <span class="ws-m">${brk(q.a)+brk(q.a)}</span>: four products, not two.`});
  out.push({k: 'foil',html: foil(q)},{k: 'grid',html: grid(q)});
  out.push({k: 'four',html: '<span class="ws-m wdb-four">'+q.pr.map((p,i)=>`<span class="wdb-${FOIL[i][0]}">${i?tm(p.m,1).replace(/^[+−]/,'$& '):ih(p.m)}</span>`).join(' ')+'</span>'});
  q.pr.forEach(p=>{(keys[p.key]=keys[p.key]||[]).push(p.m.c);});
  Object.keys(keys).forEach(k=>{
    var parts=keys[k];if(parts.length<2) return;
    var s=parts.reduce((a,b)=>a+b,0);
    out.push({k: 'collect',key: k,parts,sum: s,html: s?'':'<span class="ws-m">'+ih(sum(parts.map(c=>mono(c,L.varsOf(k)))))+' = 0</span>'});
    if(!s) out.push({k: 'note',text: k?'The '+ih(mono(1,L.varsOf(k)))+' terms cancel out: this is the difference of two squares.':'The number terms cancel out.'});
  });
  return out;
}

// ── marking: which of the four products went wrong ──
function diagnose(q,sp){
  var A=q.answer,pr=q.pr,neg=a=>P.scale(a,-1),is=p=>P.eq(sp,p),st=q.steps.findIndex(s=>s.k==='grid');
  const sh=i=>`<b class="wdb-h${FOIL[i][0]}">${FOIL[i][1]}</b> ${wrap(q.fa[i])} × ${wrap(q.fb[i])} = ${ih(pr[i].m)}`;
  const nn=i=>q.fa[i].c<0&&q.fb[i].c<0?' A negative times a negative is positive.':q.fa[i].c<0||q.fb[i].c<0?' A negative times a positive is negative.':'';
  var qs=Object.keys(A).join(''),odd=Object.keys(sp).join('').replace(/\d/g,'').split('').filter(c=>qs.indexOf(c)<0);
  if(odd.length) return {step: -1,text: `This question uses the letter${new Set(qs.replace(/\d/g,'')).size>1?'s':''} ${[...new Set(qs.replace(/\d/g,''))].map(c=>'<i>'+c+'</i>').join(' and ')}, not <i>${odd[0]}</i>.`};
  if(is(P.add(pr[0].p,pr[3].p))) return {step: st,text: (q.sq?`Squaring a bracket is not squaring each term: <span class="ws-m">${q.html.slice(19,-7)}</span> = <span class="ws-m">${brk(q.a)+brk(q.a)}</span>. `:'You multiplied the firsts and the lasts only. ')+
    `There are four products: the middle terms come from ${sh(1)} and ${sh(2)}.`};
  for(var i=0;i<4;i++) if(is(P.add(A,neg(pr[i].p)))) return {step: st,text: `You missed one of the four products: ${sh(i)}. Every term in the first bracket multiplies every term in the second.`};
  for(i=0;i<4;i++) if(is(P.add(A,P.scale(pr[i].p,-2)))) return {step: st,text: `Check the sign of this product: ${sh(i)}.${nn(i)}`};
  for(i=1;i<3;i++) if(pr[i].key===pr[3-i].key&&is(P.add(P.add(A,neg(pr[1].p)),P.add(neg(pr[2].p),P.scale(pr[i].p,2)))))
    return {step: st,text: `Check the sign of this product: ${sh(3-i)}.${nn(3-i)}`};
  var ks=Object.keys(A).sort((a,b)=>P.degree(b)-P.degree(a)||(a<b?-1:1));
  for(var k of ks){
    if((sp[k]||0)===A[k]) continue;
    var from=[0,1,2,3].filter(j=>pr[j].key===k),name=k?'The '+ih(mono(1,L.varsOf(k)))+' term'+(from.length>1?'s':''):'The number term';
    if(from.length>1) return {step: st,text: `${name} come from ${from.map(sh).join(' and ')}. Add them together: ${ih(mono(A[k],L.varsOf(k)))}.`};
    return {step: st,text: `${name} comes from ${sh(from[0])}.`+(from[0]===0&&keyOf(q.fa[0])&&keyOf(q.fb[0])?' Multiply the numbers and the letters: a letter times itself is squared.':nn(from[0]))};
  }
  var extra=Object.keys(sp).find(k=>!(k in A));
  return {step: st,text: `Your answer has ${extra?'a term in '+ih(mono(1,L.varsOf(extra))):'a number term'} that should not be there. Work through the grid: ${[0,1,2,3].map(sh).join(', ')}.`};
}
const keyOf=m=>L.keyOf(m.v);

// ── levels: D(first bracket, second bracket), Q(bracket) for a square ──
const D=(a,b)=>({a,b}),Q=a=>({a,b: a,sq: 1}),T=(w,make)=>({w,make});
const lt=r=>r.pick('xxxxxxxanpty'.split('')),pm=r=>r.sign(0.5),two=(r,n)=>{var a=r.int(1,n),b;do b=r.int(1,n);while(b===a);return [a,b];};
var levels={
  bronze: {label: 'Bronze',templates: [
    T(6,r=>{var x=lt(r),[a,b]=two(r,9);return D([M(1,x),M(a)],[M(1,x),M(b)]);}),
    T(2,r=>{var x=lt(r);return Q([M(1,x),M(r.int(1,9))]);}),
    T(1,r=>{var x=lt(r),[a,b]=two(r,9);return D([M(a),M(1,x)],[M(1,x),M(b)]);})
  ]},
  silver: {label: 'Silver',templates: [
    T(3,r=>{var x=lt(r),[a,b]=two(r,10),o=[M(1,x),M(-b)],p=[M(1,x),M(a)];return r()<0.5?D(p,o):D(o,p);}),
    T(3,r=>{var x=lt(r),[a,b]=two(r,10);return D([M(1,x),M(-a)],[M(1,x),M(-b)]);}),
    T(2,r=>{var x=lt(r);return Q([M(1,x),M(-r.int(1,10))]);}),
    T(2,r=>{var x=lt(r),a=r.int(1,10),p=[M(1,x),M(a)],o=[M(1,x),M(-a)];return r()<0.5?D(p,o):D(o,p);}),
    T(1,r=>{var x=lt(r),[a,b]=two(r,9);return D([M(1,x),M(-a)],[M(b),M(1,x)]);})
  ]},
  gold: {label: 'Gold',templates: [
    T(4,r=>{var x=lt(r);return D([M(r.int(1,5),x),M(pm(r)*r.int(1,9))],[M(r.int(2,5),x),M(pm(r)*r.int(1,9))]);}),
    T(2,r=>{var x=lt(r);return Q([M(r.int(2,5),x),M(pm(r)*r.int(1,9))]);}),
    T(1,r=>{var x=lt(r),a=r.int(2,6),b=r.int(1,9),p=[M(a,x),M(b)],o=[M(a,x),M(-b)];return r()<0.5?D(p,o):D(o,p);}),
    T(1,r=>{var x=lt(r);return D([M(r.int(1,4),x),M(pm(r)*r.int(1,9))],[M(r.int(2,9)),M(-r.int(1,3),x)]);}),
    T(2,r=>{var p=r.pick([['x','y'],['a','b'],['m','n'],['p','q']]);return D([M(r.int(1,3),p[0]),M(pm(r)*r.int(1,5),p[1])],[M(r.int(1,3),p[0]),M(pm(r)*r.int(1,5),p[1])]);})
  ]}
};

L.register({
  id: 'expanding-double-brackets',
  title: 'Expanding double brackets',
  instruction: {bronze: 'Expand and simplify.',silver: 'Expand and simplify.',gold: 'Expand and simplify.'},
  tip: 'Type <kbd>x^2</kbd> for x², for example <kbd>x^2 + 8x + 15</kbd>. The terms can go in any order.',
  levels,util: {foil,grid},
  make: (n,level)=>{
    var a=n.a,b=n.b,fa=[a[0],a[0],a[1],a[1]],fb=[b[0],b[1],b[0],b[1]];
    if(!n.sq&&brt(a)===brt(b)) return null; // (x + 4)(x + 4) is asked as (x + 4)²
    if([a,b].some(t=>L.gcd(t[0].c,t[1].c)>1)) return null; // no common factor inside a bracket: (2x + 4) is 2(x + 2)
    var pr=fa.map((f,i)=>{var p=P.mul(L.toPoly(f),L.toPoly(fb[i])),k=Object.keys(p)[0];return {p,key: k,m: mono(p[k],L.varsOf(k))};});
    var answer=P.mul(L.toPoly(sum(a)),L.toPoly(sum(b)));
    if(Object.keys(answer).length<2||Object.keys(answer).some(k=>Math.abs(answer[k])>99)) return null;
    var q={prompt: n,a,b,sq: !!n.sq,fa,fb,pr,answer,
      text: brt(a)+(n.sq?'²':brt(b)),html: '<span class="ws-m">'+brk(a)+(n.sq?'<sup>2</sup>':brk(b))+'</span>',
      answerText: L.polyText(answer),answerHtml: L.polyHtml(answer)};
    q.steps=steps(q);
    q.diagnose=sp=>diagnose(q,sp);
    q.check=input=>L.checkPoly(q,input);
    return q;
  }
});
})();
