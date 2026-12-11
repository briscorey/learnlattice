/* Skill (Number, Grades 8–9): standard form. Bronze large numbers in and out of standard form, "is it in standard
 form?"; silver small numbers, fixing 23 × 10⁴, ordering; gold × and ÷ in standard form, contexts. Every value is exact:
 [n, k] = n × 10^k with n a whole number. Worked solutions draw the decimal point hopping along the digits, one
 numbered arc per place. Tests: tests/worksheets-standard-form.test.js */
(()=>{
'use strict';
var L=typeof module!=='undefined'&&module.exports?require('./engine.js'):window.LLWS;
const M=L.MINUS,ab=Math.abs,nn=x=>(x<0?M:'')+ab(x),bb=x=>x<0?'('+nn(x)+')':nn(x),SUP='⁰¹²³⁴⁵⁶⁷⁸⁹';
// exact values [n, k]: no zeros at the end of n
function V(n,k){if(!n) return [0,0];while(n%10===0){n/=10;k++;}return [n,k];}
const mul=(a,b)=>V(a[0]*b[0],a[1]+b[1]),eqv=(a,b)=>a[0]===b[0]&&a[1]===b[1];
const E=v=>v[1]+String(v[0]).length-1;                     // the power of 10 in standard form
const man=v=>{var D=String(v[0]);return D[0]+(D.length>1?'.'+D.slice(1):'');};
const sup=e=>(e<0?'⁻':'')+String(ab(e)).split('').map(d=>SUP[d]).join('');
const pT=e=>'10'+sup(e),pH=e=>`10<sup>${e<0?M:''}${ab(e)}</sup>`;
const sfT=v=>man(v)+' × '+pT(E(v)),sfH=v=>`${man(v)} × ${pH(E(v))}`;
const grp=s=>s.length>4?s.replace(/\B(?=(\d{3})+$)/g,','):s;
// an exact value as an ordinary number (g: commas in the whole-number part)
function dec(v,g){var D=String(v[0]),k=v[1],l=D.length,w,f='';
  if(k>=0) w=D+'0'.repeat(k);else if(-k<l){w=D.slice(0,l+k);f=D.slice(l+k);}else{w='0';f='0'.repeat(-k-l)+D;}
  return (g?grp(w):w)+(f?'.'+f:'');}
const ord=v=>dec(v,1);
/* the decimal point hopping: the digits of the ordinary number in boxes, the point's start (hollow) and end
 (filled), one numbered arc per place */
function hops(v,toSF){
  var e=E(v),D=String(v[0]),s,o,f=1;
  if(e>=0){s=D+'0'.repeat(Math.max(0,v[1]));o=D.length+v[1];}else{s='0'.repeat(-e)+D;o=1;f=1-e;}
  var a=toSF?o:f,b=toSF?f:o,w=24,p=10,X=i=>p+i*w,H=Math.min(30,8+Math.abs(b-a)*3),x='',i;
  for(i=0;i<s.length;i++) x+=`<rect class="wsf-bx${s[i]==='0'?' wsf-z':''}" x="${X(i)+1}" y="44" width="${w-2}" height="28" rx="5"/><text class="wsf-dg${s[i]==='0'?' wsf-z':''}" x="${X(i)+w/2}" y="64">${s[i]}</text>`;
  for(i=0;i<ab(b-a);i++){var u=X(a+(b>a?i:-i)),t=X(a+(b>a?i+1:-i-1));
    x+=`<g class="wsf-hop"><path d="M${u} 42Q${(u+t)/2} ${42-H/1.5} ${t} 42"/><text x="${(u+t)/2}" y="${42-H/3-4}">${i+1}</text></g>`;}
  x+=`<circle class="wsf-po" cx="${X(a)}" cy="74" r="4"/><circle class="wsf-pn" cx="${X(b)}" cy="74" r="4.5"/>`;
  var W=X(s.length)+p;return `<svg class="wsf-hp" viewBox="0 16 ${W} 68" style="--w:${W}px" aria-hidden="true">${x}</svg>`;
}
const row=(c,lab,h)=>({k:'sf',html:`<span class="wsf-row wsf-r${c}"><span class="wsf-chip">${lab}</span><span class="ws-m wsf-line">${h}</span></span>`});
const vis=h=>({k:'sf',html:`<div class="wsf-row wsf-vis">${h}</div>`});
const CX=[['Light travels %a m in one second. How far does it travel in %b seconds?','m'],['One grain of rice has a mass of %a g. What is the mass of %b grains?','g'],
  ['A sheet of paper is %b cm thick. How many sheets make a pile %a cm high?','sheets'],['A virus is %b m long. A cell is %a m long. How many times longer is the cell than the virus?','times']];
function make(z){
  var k=z.k,A,ans='sf',txt,st=[],q={k},u='';
  const fin=h=>st.push({k:'sf',html:`<span class="wsf-row wsf-fin"><span class="ws-m">${h}</span></span>`});
  if(k==='to'||k==='fr'){
    var v=V(z.n,z.p),e=E(v);A=v;q.e=e;
    if(k==='to'){txt=`Write ${ord(v)} in standard form.`;
      st.push(row('p','move the point',`put the point after the first non-zero digit: ${man(v)}`),row('c','count',`the point moves ${ab(e)} place${ab(e)>1?'s':''} ${e>0?'left':'right'}`),vis(hops(v,1)),
        row('e','power',e>0?`a big number, so the power is positive: ${pH(e)}`:`a number less than 1, so the power is negative: ${pH(e)}`));fin(`${ord(v)} = ${sfH(v)}`);}
    else{ans='ord';txt=`Write ${sfT(v)} as an ordinary number.`;
      st.push(row('e','power',`${pH(e)}: move the point ${ab(e)} place${ab(e)>1?'s':''} ${e>0?'right (the number gets bigger)':'left (the number gets smaller)'}`),vis(hops(v,0)),
        row('z','zeros','fill the empty places with zeros'));fin(`${sfH(v)} = ${ord(v)}`);}
  } else if(k==='is'){
    // f: 0 standard form, 1 first number 10 or more, 2 less than 1, 3 not a power of 10
    var f=z.f,v2=V(z.n,z.p),e2=E(v2),m=man(v2),sh=f===1?z.s:f===2?-z.s:0,mt=dec([v2[0],v2[1]-e2+sh]),base=f===3?z.b:10;
    ans='yn';A=f?'No':'Yes';q.f=f;q.v=v2;
    var sT=`${mt} × ${base}${sup(e2-sh)}`,sH=`${mt} × ${base}<sup>${e2-sh<0?M:''}${ab(e2-sh)}</sup>`;
    txt=`Is ${sT} written in standard form? Answer yes or no.`;
    st.push(row('a','first number',`must be at least 1 and less than 10: here it is ${mt}${f===1?', too big':f===2?', less than 1':' ✓'}`),
      row('e','power',f===3?`must be a power of 10: here it is a power of ${base}`:'must be a power of 10 ✓'));
    if(f&&f<3) st.push(row('f','fix it',`${sH} = ${sfH(v2)}`));
    fin(f?'No':'Yes');
  } else if(k==='fx'){
    var v3=V(z.n,z.p),e3=E(v3),s=z.s,m3=dec([v3[0],v3[1]-e3+s]);A=v3;Object.assign(q,{s,e0:e3-s});
    txt=`Write ${m3} × ${pT(e3-s)} in standard form.`;
    st.push(row('a','first number',`${m3} is not between 1 and 10: ${m3} = ${man(v3)} × ${pH(s)}`),
      row('e','add the powers',`${man(v3)} × ${pH(s)} × ${pH(e3-s)} = ${man(v3)} × ${pH(e3)}`));fin(sfH(v3));
  } else if(k==='od'){
    var l=z.l,S=l.slice().sort((a,b)=>E(a)-E(b)||a[0]/Math.pow(10,String(a[0]).length)-b[0]/Math.pow(10,String(b[0]).length));
    ans='list';A=S;q.l=l;
    txt=`Write in order, smallest first: ${l.map(sfT).join(', ')}`;
    st.push(row('e','powers first','the bigger the power of 10, the bigger the number'+(S.some(v=>E(v)<0)?` (${pH(-5)} is smaller than ${pH(-3)})`:'')),
      vis(`<ol class="wsf-lad">${S.map((v,i)=>`<li style="--i:${i}"><b class="wsf-pw">${pH(E(v))}</b><span>${sfH(v)}</span><small>${ord(v)}</small></li>`).join('')}</ol>`));
    if(S.some((v,i)=>i&&E(v)===E(S[i-1]))) st.push(row('a','same power','then compare the first numbers'));
    fin(S.map(sfH).join(' &lt; '));
  } else if(k==='mu'||k==='dv'||k==='cx'){
    var a=V(z.a[0],z.a[1]),b=V(z.b[0],z.b[1]),dv=k==='dv'||k==='cx'&&z.f>1,r=dv?V(z.r[0],z.r[1]):mul(a,b),x=dv?mul(r,b):a;
    // x op b = r; written as standard form numbers
    var ea=E(x),eb=E(b),ma=V(x[0],x[1]-ea),mb=V(b[0],b[1]-eb),mr=dv?V(r[0],r[1]-(ea-eb)):mul(ma,mb),eR=dv?ea-eb:ea+eb;
    A=r;Object.assign(q,{ea,eb,er:E(r),raw:eR,dv});
    var o=dv?'÷':'×';
    if(k==='cx'){var c=CX[z.f];u=c[1];txt=c[0].replace('%a',sfT(x)).replace('%b',sfT(b))+' Give your answer in standard form.';}
    else txt=`Work out (${sfT(x)}) ${o} (${sfT(b)}). Give your answer in standard form.`;
    st.push(row('a','numbers',`${dec(ma)} ${o} ${dec(mb)} = ${dec(mr)}`),row('e',dv?'subtract powers':'add powers',`${pH(ea)} ${o} ${pH(eb)} = ${pH(eR)} <small>(${nn(ea)} ${dv?'−':'+'} ${bb(eb)} = ${nn(eR)})</small>`),
      row('j','together',`${dec(mr)} × ${pH(eR)}`));
    if(E(r)!==eR) st.push(row('f','adjust',`${dec(mr)} is not between 1 and 10: ${dec(mr)} = ${man(r)} × ${pH(E(r)-eR)}, so the power ${E(r)>eR?'goes up':'goes down'} by 1`));
    fin(`${sfH(r)}${u&&u!=='times'?' '+u:''}`);
  }
  if(!txt||A==null||ans==='sf'&&!E(A)) return null;
  var at=ans==='sf'?sfT(A)+(u&&u!=='times'?' '+u:''):ans==='ord'?ord(A):ans==='list'?A.map(sfT).join(', '):A;
  var ah=ans==='sf'?sfH(A)+(u&&u!=='times'?' '+u:''):ans==='list'?A.map(sfH).join(', '):at;
  Object.assign(q,{answer:A,ans,u,text:txt,steps:st,answerText:at,
    html:`<span class="ws-m wsf-q">${txt.replace(/10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g,(m0,s0)=>'10<sup>'+s0.replace('⁻',M).split('').map(c=>SUP.indexOf(c)>=0?SUP.indexOf(c):c).join('')+'</sup>')}</span>`,answerHtml:`<span class="ws-m wsf-a">${ah}</span>`});
  q.check=s=>check(q,s);
  return q;
}
// ── reading answers: 3.4 × 10^4, 3.4x10^4, 3.4 × 10⁴, 3.4e4, 34000, 34,000, 0.00045 ──
const no=(kind,feedback)=>({correct:false,kind,feedback}),YES={correct:true,feedback:'Correct!'};
function read(s0){
  var s=String(s0==null?'':s0).toLowerCase().replace(/[−–—﹣－]/g,'-').replace(/[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+/g,m=>'^'+m.split('').map(c=>c==='⁻'?'-':SUP.indexOf(c)).join(''))
    .replace(/[×·*]/g,'x').replace(/\s*(metres?|meters?|m|grams?|g|cm|sheets?|times)\.?$/,'').trim();
  if(/^-?\d*,\d+$/.test(s)&&/^-?0,/.test(s)) return {err:'Use a decimal point, not a comma.'};
  s=s.replace(/(\d),(?=\d{3}\b)/g,'$1').replace(/\s+/g,'').replace(/\^\(([^)]*)\)/,'^$1');
  if(!s) return {err:'Type your answer first.'};
  var m=s.match(/^(\d*\.?\d+)(?:(x10\^?|e)([+-]?\d+))?$/)||s.match(/^()(10\^)([+-]?\d+)$/);
  if(!m) return {err:/,/.test(s)?'Give one number.':'Write it like 3.4 × 10^4 (type ^ for the power), or as an ordinary number like 34000.'};
  var g=(m[1]||'1').split('.'),d=g.join('').replace(/^0+(?=\d)/,''),e=m[3]?+m[3]:0,z=/^0+$/.test(d)?0:d.match(/0*$/)[0].length;d=d.slice(0,d.length-z)||'0';
  if(d.length>15||ab(e)>99) return {err:'That number is too long. Check your answer.'};
  var a=+(m[1]||1);return {v:V(+d,e-(g[1]||'').length+z),pow:!!m[2],en:m[2]==='e',std:a>=1&&a<10};
}
function check(q,s0){
  var s=String(s0==null?'':s0).trim(),A=q.answer;if(!s) return no('parse','Type your answer first.');
  if(q.ans==='yn'){var y=/^(yes|y|true)\b/i.test(s),n=/^(no|n|false)\b/i.test(s);if(!y&&!n) return no('parse','Answer yes or no.');
    return (y?'Yes':'No')===A?YES:no('wrong','Standard form is a × 10ⁿ, where a is at least 1 and less than 10 and n is a whole number. Check both parts.');}
  if(q.ans==='list'){var p=s.split(/\s*[,;<]\s*/).filter(x=>x).map(read);if(!p.length||p.some(r=>r.err)) return no('parse','Write the four numbers separated by commas, smallest first.');
    var g=p.map(r=>r.v);if(g.length===A.length&&g.every((v,i)=>eqv(v,A[i]))) return YES;
    var key=v=>v.join(':');if(g.map(key).sort().join()!==A.map(key).sort().join()) return no('wrong','Use each of the four numbers from the question once.');
    if(g.every((v,i)=>eqv(v,A[A.length-1-i]))) return no('wrong','Right numbers, but biggest first. The question asks for smallest first.');
    var bm=g.every((v,i)=>!i||+man(g[i-1])<=+man(v));
    return no('wrong',bm?'Compare the powers of 10 first: the bigger the power, the bigger the number. Only compare the first numbers when the powers are the same.':'Compare the powers of 10 first. With negative powers, 10⁻⁵ is smaller than 10⁻³.');}
  var r=read(s);if(r.err) return no('parse',r.err);
  if(eqv(r.v,A)){
    if(q.ans==='ord') return r.pow?no('form','Same value, but write it as an ordinary number, without a power of 10.'):YES;
    if(!r.pow&&!(r.std&&!q.e)) return no('form','That is the right value as an ordinary number. Now write it in standard form: a × 10ⁿ with 1 ≤ a < 10.');
    if(r.en) return no('form','Right value. Write it as a × 10ⁿ (like 3.4 × 10^4), not in calculator form.');
    return r.std?YES:no('form','Right value, but not in standard form: the first number must be at least 1 and less than 10.');
  }
  return no('wrong',diag(q,r.v));
}
function diag(q,v){
  var A=q.answer,e=E(v),w=E(A),k=q.k,sd=v[0]===A[0];
  if(k==='to'){if(sd&&e===-w) return w>0?'A big number has a positive power of 10.':'A number less than 1 has a negative power of 10.';
    if(sd&&w>0&&e===A[1]&&e!==w) return 'Count how many places the decimal point moves, not how many zeros there are.';
    return sd?'Check the power: count the places the point moves to make a number between 1 and 10.':'Look again: keep the same digits, only the decimal point moves.';}
  if(k==='fr'){if(sd&&e===-w) return w>0?'A positive power makes the number bigger: move the point to the right.':'A negative power makes the number smaller: move the point to the left.';
    return sd?`Count again: move the point exactly ${ab(w)} place${ab(w)>1?'s':''}.`:'Look again: keep the same digits and fill the empty places with zeros.';}
  if(k==='fx'){if(sd&&e===q.e0) return `You changed the first number, so the power must change too: ${q.s>0?'a smaller first number means a bigger power':'a bigger first number means a smaller power'}.`;
    if(sd&&e===w-2*q.s) return `Wrong way: the first number got ${q.s>0?'smaller, so the power goes up':'bigger, so the power goes down'}.`;return 'Look again: write the first number as a number between 1 and 10 times a power of 10, then add the powers.';}
  if(sd&&e===q.raw&&q.raw!==w) return q.raw<w?'Adjust the power too: a first number of 10 or more is divided by 10, so the power goes up by 1.':'Adjust the power too: a first number less than 1 is multiplied by 10, so the power goes down by 1.';
  if(sd&&(q.dv?[q.ea+q.eb,q.eb-q.ea]:[q.ea*q.eb]).some(x=>e===x||e===x+w-q.raw)) return q.dv?`Subtract the powers when you divide: ${nn(q.ea)} − ${bb(q.eb)}.`:'Add the powers when you multiply: 10ᵃ × 10ᵇ = 10ᵃ⁺ᵇ.';
  if(sd&&ab(e-w)===2&&q.raw!==w) return 'Check the adjusting step: the power changes by 1, in the right direction.';
  return `Look again: work in two parts: ${q.dv?'divide':'multiply'} the first numbers, then ${q.dv?'subtract':'add'} the powers of 10. Then make sure the first number is between 1 and 10.`;
}
// ── levels ──
const W=(w,mk)=>({w,make:mk}),sig=(r,d)=>{var x=r.int(1,9);for(var i=1;i<d;i++) x=x*10+r.int(0,9);return x%10||d<2?x:x+r.int(1,9);};
var levels={
  bronze:{label:'Bronze',templates:[
    W(4,r=>{var d=r.int(1,3),n=sig(r,d);return {k:'to',n,p:r.int(2,8-d)};}),
    W(4,r=>{var d=r.int(1,3),n=sig(r,d);return {k:'fr',n,p:r.int(Math.max(0,3-d),7-d)};}),
    W(2,r=>({k:'is',f:r.pick([0,0,1,2,3]),n:sig(r,r.int(1,2)),p:r.int(2,6),s:r.int(1,2),b:r.pick([2,5,100])}))
  ]},
  silver:{label:'Silver',templates:[
    W(3,r=>{var d=r.int(1,3),n=sig(r,d);return {k:'to',n,p:-r.int(d,d+5)};}),
    W(3,r=>{var d=r.int(1,3),n=sig(r,d);return {k:'fr',n,p:-r.int(d,d+4)};}),
    W(2,r=>{var d=r.int(1,2),n=sig(r,d),s=r.pick([1,1,2,-1,-2]);return {k:'fx',n,p:r.int(-6,6)+1-d,s};}),
    W(2,r=>{var l=[],e0=r.int(-4,4),t=0;while(l.length<4&&t++<50){var e=e0+r.int(-2,2),n=sig(r,r.int(1,2)),v=V(n,e-String(n).length+1);
      if(!l.some(x=>eqv(x,v))) l.push(v);}return l.length===4&&new Set(l.map(E)).size>1&&l.every(E)?{k:'od',l}:null;})
  ]},
  gold:{label:'Gold',templates:[
    W(3,r=>{var a=sig(r,r.int(1,2)),b=sig(r,1),pa=r.int(-6,9),pb=r.int(-6,9);return {k:'mu',a:[a,pa-String(a).length+1],b:[b,pb]};}),
    W(3,r=>{var q=sig(r,r.int(1,2)),b=sig(r,1);return {k:'dv',r:[q,r.int(-6,8)-String(q).length+1],b:[b,r.int(-6,6)],a:[1,0]};}),
    W(2,r=>{var f=r.int(0,3);if(f===0) return {k:'cx',f,a:[3,8],b:[sig(r,1),r.int(1,5)]};
      if(f===1) return {k:'cx',f,a:[r.int(12,35),-3],b:[sig(r,1),r.int(3,6)]};
      if(f===2) return {k:'cx',f,r:[sig(r,1),r.int(2,4)],b:[sig(r,1),-r.int(2,3)],a:[1,0]};
      return {k:'cx',f,r:[sig(r,1),r.int(2,4)],b:[sig(r,1),-r.int(7,9)],a:[1,0]};})
  ]}
};
L.register({
  id:'standard-form',
  title:'Standard form',
  equation:true,
  tip:'Type powers with ^: <kbd>3.4 x 10^4</kbd> or <kbd>3.4 × 10^-4</kbd>. Ordinary numbers: <kbd>34000</kbd> or <kbd>0.00034</kbd>.',
  instruction:{bronze:'Standard form is a × 10ⁿ: a is at least 1 and less than 10. Count how many places the decimal point moves.',
    silver:'Numbers less than 1 have a negative power of 10. Compare the powers first when you put numbers in order.',
    gold:'Multiply or divide the first numbers, then add or subtract the powers. Adjust if the first number is not between 1 and 10.'},
  levels,util:{V,E,man,sfT,ord,read,hops},
  make:z=>z&&make(z)
});
})();
