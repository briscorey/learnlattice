/* Skill #13 (Number branch, Grades 6–7): ratio. Bronze simplifying a : b, a missing number in an equivalent ratio and
 sharing in a two-part ratio; silver three-part ratios, ratio tables, sharing word problems and one part known; gold
 different units, decimals, a known difference and sharing in three parts. Worked solutions draw a bar model: each
 part is a coloured block, every block worth the same. Answers: ratios (2:3, 2 : 3, 2 to 3, unsimplified flagged),
 amounts (£12, 12, 12.00) and lists (12 and 18). Tests: tests/worksheets-ratio.test.js */
(()=>{
'use strict';
var L=typeof module!=='undefined'&&module.exports?require('./engine.js'):window.LLWS;
var Fr=L.frac,g=L.gcd;
const {F,mul,div,eq,val}=Fr;
const dt=a=>Fr.text(a,1),N=n=>F(n),sum=a=>a.reduce((t,x)=>t+x,0),hcf=a=>a.reduce((t,x)=>g(t,x),0);
const rt=a=>a.join(' : '),C='abc',ps=n=>n+(n===1?' part':' parts');
const mo=(v,u)=>u?u+(v%1?v.toFixed(2):v):''+v; // money when u is a currency sign
const cv=(i,t)=>`<span class="wrt-v wrt-${C[i]}">${t}</span>`;
const row=(c,lab,h)=>({k:'rt',html:`<span class="wrt-row wrt-r${c}"><span class="wrt-chip">${lab}</span><span class="ws-m wrt-line">${h}</span></span>`});
const vis=h=>({k:'rt',html:`<span class="wrt-row wrt-vis">${h}</span>`});
/* the bar model: one row per share, one coloured block per part; rows [[name, parts, block label, sum label, striped from]];
 brace: the label under the bars (the total or the difference) */
function bars(rows,brace){
  var n=Math.max(...rows.map(r=>r[1]));
  return `<span class="wrt-bm" style="--n:${n}">`+rows.map((r,i)=>`<span class="wrt-bl"><span class="wrt-nm">${r[0]}</span><span class="wrt-bk">`+
    Array.from({length:r[1]},(x,j)=>`<i class="wrt-${C[i]}${r[4]!=null&&j>=r[4]?' wrt-dd':''}">${r[2]}</i>`).join('')+`</span><span class="wrt-sum">${r[3]||''}</span></span>`).join('')+
    (brace?`<span class="wrt-br">${brace}</span>`:'')+'</span>';
}
// a ratio table: rows of numbers (null = to find), the multiplier from the first row shown beside each row
function table(head,rows,k){
  return `<span class="wrt-tb"><span class="wrt-th">${head.map(h=>`<i>${h}</i>`).join('')}<em></em></span>`+rows.map((r,i)=>`<span class="wrt-tr">${r.map((x,j)=>`<i class="${x===null?'wrt-q':''}">${x===null?'?':x}</i>`).join('')}<em>${i&&k[i]?'× '+k[i]:''}</em></span>`).join('')+'</span>';
}
const NM=[['Amy','Ben','Cara'],['Leo','Mia','Noor'],['Sam','Zoe','Kai'],['Ravi','Ella','Tom'],['Ana','Jake','Lily']];
const TH=[['boys','girls','pupils','a club'],['cats','dogs','pets','an animal shelter'],['red beads','blue beads','beads','a bag'],['adults','children','people','a cinema'],['apples','pears','pieces of fruit','a box']];
const UN=[['cm','m',100],['g','kg',1000],['minutes','hours',60],['ml','litres',1000],['mm','cm',10],['seconds','minutes',60]];
function steps1(r,m,names){ // simplify: the HCF as the block, then ÷
  var big=r.map(x=>x*m);
  return [vis(bars(r.map((x,i)=>[names?names[i]:'',x,m,'= '+big[i]]))),row('h','HCF',`the highest common factor of ${big.join(big.length>2?', ':' and ').replace(/, (\d+)$/,' and $1')} is ${m}`),
    row('d','÷ '+m,big.map((x,i)=>`${x} ÷ ${m} = ${cv(i,r[i])}`).join(', '))];
}
function make(z,level){
  var k=z.k,r=z.r,m=z.m,n=sum(r),q={k,r,m},T,Hq,A,at='r',st=[],al='=',u=z.u||'',nm=NM[z.n%NM.length],th=TH[z.n%TH.length];
  const fin=h=>st.push({k:'rt',f:'fin',html:`<span class="wrt-row wrt-fin"><span class="ws-m">${h}</span></span>`});
  if(!r||hcf(r)!==1||r.some(x=>x<1||x>12)||m<1||m%1) return null;
  q.nm=nm;q.th=th;
  if(k==='simp'||k==='units'||k==='dec'){
    if(r.length<3&&r[0]===r[1]) return null;
    A=r;var big=r.map(x=>x*m);
    if(k==='simp'){if(m<2) return null;T='Simplify '+rt(big);st=steps1(r,m);}
    else if(k==='units'){var U=UN[z.n%UN.length],b=r[1]*m;if(b%U[2]) return null;
      if(r[0]*m>5*U[2]||m>999) return null;var bb=b/U[2],uh=bb===1?U[1].replace(/s$/,''):U[1];T=`Simplify ${r[0]*m} ${U[0]} : ${bb} ${uh}`;
      st=[row('u','same units',`${bb} ${uh} = ${b} ${U[0]}, so the ratio is ${r[0]*m} : ${b}`)].concat(steps1(r,m));}
    else {var d=z.d,dd=big.map(x=>x/d);if(m%d===0||dd.every(x=>x%1===0)) return null;
      T='Simplify '+rt(dd);var t10=d===2?10:d;
      big=big.map(x=>x*t10/d);st=[row('u','× '+t10,`make whole numbers: ${dd.map((x,i)=>x+' × '+t10+' = '+big[i]).join(', ')}`)];m=big[0]/r[0];
      if(m>1) st=st.concat(steps1(r,m)); else st.push(vis(bars(r.map((x,i)=>['',x,1,'= '+x]))));}
    Hq=T.replace('Simplify ','Simplify <span class="wrt-rq">')+'</span>';fin(`${T.slice(9)} = ${rt(r.map((x,i)=>cv(i,x)))}`);
  } else if(k==='eq'){ // a : b = c : ?
    var j=z.j,o=1-j,M=z.t;if(M<2) return null;A=r[o]*M;at='n';q.j=j;q.m=M;
    var R2=[r[0]*M,r[1]*M];R2[o]=null;T=`${rt(r)} = ${rt(R2.map(x=>x===null?'?':x))}`;Hq=T.replace('?','<span class="wrt-qm">?</span>');al='? =';
    st=[vis(table(['first','second'],[r,R2.map(x=>x===null?cv(o,A):x)],['',M])),row('m','× '+M,`${r[j]} × ${M} = ${r[j]*M}, so multiply ${r[o]} by ${M} too`),row('a','answer',`${r[o]} × ${M} = ${cv(o,A)}`)];
    fin(`${rt(r)} = ${rt(R2.map(x=>x===null?cv(o,A):x))}, so ? = ${cv(o,A)}`);
  } else if(k==='tab'){ // ratio table, two blanks
    var ks=z.t,hd=[['flour (g)','sugar (g)'],['water (ml)','juice (ml)'],['paint A (litres)','paint B (litres)'],['boys','girls']][z.n%4];
    var base=r.map(x=>x*m),rows=[base,base.map(x=>x*ks[0]),base.map(x=>x*ks[1])];
    if(ks[0]===ks[1]||ks.some(x=>x<2)) return null;
    rows[1]=[rows[1][0],null];rows[2]=[null,rows[2][1]];A=[base[1]*ks[0],base[0]*ks[1]];at='l';
    T=`Ratio table: ${hd[0]} ${base[0]}, ${base[0]*ks[0]}, ? and ${hd[1]} ${base[1]}, ?, ${base[1]*ks[1]}. Find the missing numbers.`;
    Hq=`<span class="wrt-ask">Complete the ratio table (missing numbers, top to bottom):</span>${table(hd,rows,[])}`;al='missing =';
    st=[vis(table(hd,rows.map((x,i)=>i?x.map((y,jj)=>y===null?`<span class="wrt-v wrt-${C[jj]}">${i===1?A[0]:A[1]}</span>`:y):x),['',ks[0],ks[1]])),
      row('m','× '+ks[0],`${base[0]} × ${ks[0]} = ${base[0]*ks[0]}, so ${base[1]} × ${ks[0]} = ${cv(1,A[0])}`),
      row('m','× '+ks[1],`${base[1]} × ${ks[1]} = ${base[1]*ks[1]}, so ${base[0]} × ${ks[1]} = ${cv(0,A[1])}`)];
    fin(`missing numbers: ${A[0]} and ${A[1]}`);
  } else if(k==='share'){
    var tot=n*m,sh=r.map(x=>x*m),who=z.a,names=nm.slice(0,r.length),thing=u?'':z.s?'sweets':'';
    if(!z.w){T=`Share ${mo(tot,u)} in the ratio ${rt(r)}`;names=r.map((x,i)=>'ABC'[i]);}
    else T=`${names.slice(0,-1).join(', ')} and ${names[names.length-1]} share ${mo(tot,u)}${thing?' '+thing:''} in the ratio ${rt(r)}. `+(who<0?(u?'How much does each get?':`How many ${thing} does each get?`):(u?'How much does ':'How many '+thing+' does ')+names[who]+' get?');
    if(who<0||!z.w){A=sh;at='l';al='shares =';} else {A=sh[who];at='n';al=names[who]+' =';}
    Hq=T.replace(rt(r),`<span class="wrt-rq">${rt(r)}</span>`);
    st=[vis(bars(r.map((x,i)=>[names[i],x,mo(m,u),'= '+mo(sh[i],u)]),'total '+mo(tot,u))),row('p','parts',`${r.join(' + ')} = ${n} parts`),
      row('o','one part',`${mo(tot,u)} ÷ ${n} = ${mo(m,u)}`)].concat(r.map((x,i)=>row('s'+C[i],names[i],`${x} × ${mo(m,u)} = ${cv(i,mo(sh[i],u))}`)));
    st.push(row('k','check',`${sh.map(x=>mo(x,u)).join(' + ')} = ${mo(tot,u)} ✓`));
    fin(at==='l'?names.map((x,i)=>`${x}: ${cv(i,mo(sh[i],u))}`).join(', '):`${names[who]} gets ${cv(who,mo(A,u))}`);
  } else if(k==='one'||k==='diff'){
    var sh2=r.map(x=>x*m),tw=z.t;
    if(k==='one'){T=`The ratio of ${th[0]} to ${th[1]} in ${th[3]} is ${rt(r)}. There are ${sh2[0]} ${th[0]}. `+(tw?`How many ${th[2]} are there altogether?`:`How many ${th[1]} are there?`);
      st=[vis(bars([[th[0],r[0],m,'= '+sh2[0]],[th[1],r[1],m,'= '+sh2[1]]])),row('o','one part',`${sh2[0]} ${th[0]} ${r[0]===1?'is 1 part':'are '+r[0]+' parts'}: ${sh2[0]} ÷ ${r[0]} = ${m}`)];
      A=tw?n*m:sh2[1];al=tw?th[2]+' =':th[1]+' =';
      st.push(tw?row('p','total',`${r[0]} + ${r[1]} = ${n} parts: ${n} × ${m} = ${cv(0,A)}`):row('sb',th[1],`${ps(r[1])}: ${r[1]} × ${m} = ${cv(1,A)}`));
    } else {
      if(r[0]<=r[1]) return null;var df=(r[0]-r[1])*m;
      T=`${nm[0]} and ${nm[1]} share some ${u?'money':'sweets'} in the ratio ${rt(r)}. ${nm[0]} gets ${mo(df,u)} more than ${nm[1]}. `+(tw?(u?'How much money is there altogether?':'How many sweets are there altogether?'):(u?`How much does ${nm[1]} get?`:`How many sweets does ${nm[1]} get?`));
      A=tw?n*m:sh2[1];al=tw?'total =':nm[1]+' =';
      st=[vis(bars([[nm[0],r[0],mo(m,u),'= '+mo(sh2[0],u),r[1]],[nm[1],r[1],mo(m,u),'= '+mo(sh2[1],u)]],`difference ${ps(r[0]-r[1])} = ${mo(df,u)}`)),
        row('p','difference',`${r[0]} − ${r[1]} = ${ps(r[0]-r[1])}, worth ${mo(df,u)}`),row('o','one part',`${mo(df,u)} ÷ ${r[0]-r[1]} = ${mo(m,u)}`),
        tw?row('p','total',`${n} parts: ${n} × ${mo(m,u)} = ${cv(0,mo(A,u))}`):row('sb',nm[1],`${r[1]} × ${mo(m,u)} = ${cv(1,mo(A,u))}`)];
    }
    at='n';Hq=T.replace(rt(r),`<span class="wrt-rq">${rt(r)}</span>`);fin(`${al.replace(' =','')}: ${cv(tw?0:1,mo(A,u))}`);
  }
  if(at!=='r'&&[].concat(A).some(x=>x>9999)) return null;
  Object.assign(q,{answer:A,at,u,text:T,html:`<span class="ws-m wrt-q">${Hq}<span class="wrt-al">${al}</span></span>`,steps:st,
    answerText:at==='r'?rt(A):at==='l'?A.map(x=>mo(x,u)).join(' and ').replace(/ and (?=.* and )/g,', '):mo(A,u),
    answerHtml:'<span class="ws-m wrt-ans">'+(at==='r'?rt(A.map((x,i)=>cv(i,x))):at==='l'?A.map((x,i)=>cv(i,mo(x,u))).join(' and ').replace(/ and (?=.* and )/g,', '):mo(A,u))+'</span>'});
  q.check=input=>check(q,input);
  return q;
}
// reading answers
function nums(s){ // every number in the answer, in order (2.5, 3/4, −2); currency, units and names ignored
  s=String(s==null?'':s).toLowerCase().replace(/[−–]/g,'-').replace(/(\d),(?=\d{3}(\D|$))/g,'$1');
  return (s.match(/-?\d*\.?\d+(?:\/\d+)?/g)||[]).map(t=>L.readNumber(t)).map(x=>x.n||null);
}
function check(q,s){
  const no=(kind,feedback)=>({correct:false,kind,feedback}),A=q.answer,t=q.at,raw=String(s==null?'':s).trim();
  if(!raw) return no('parse','Type your answer first.');
  var x=nums(raw);
  if(x.some(v=>!v)) return no('parse','I can’t read one of the numbers. Write whole numbers or decimals, like 12 or 2.5.');
  if(t==='r'){
    if(x.length<2||!/[:∶]|\bto\b/i.test(raw)) return no('parse','Write a ratio with a colon between the parts, like '+A.map(()=>'?').join(' : ')+'.');
    if(x.length!==A.length) return no('parse','This ratio has '+A.length+' parts. Write it like '+A.map(()=>'?').join(' : ')+'.');
    var prop=(w)=>x.every((v,i)=>eq(mul(v,N(w[0])),mul(x[0],N(w[i])))),whole=x.every(v=>v[1]===1&&v[0]>0);
    if(prop(A)) return whole&&hcf(x.map(v=>v[0]))===1?{correct:true,feedback:'Correct!'}:no('simplify',whole?`Equivalent, but not in its simplest form yet: ${x.map(v=>v[0]).join(', ')} can all be divided by ${hcf(x.map(v=>v[0]))}.`:'Equivalent, but use whole numbers: multiply every part by 10, then simplify.');
    if(A.length===2&&prop([A[1],A[0]])) return no('wrong','Check the order: the parts go in the same order as in the question.');
    return no('wrong',diag(q,x));
  }
  var want=[].concat(A);
  if(x.length!==want.length) return no('parse',want.length>1?`Give ${want.length} amounts, in order, like ${want.map((v,i)=>'ABC'[i]).join(' and ')}.`:'Give one number.');
  if(x.every((v,i)=>eq(v,N(want[i])))) return {correct:true,feedback:'Correct!'};
  if(want.length>1&&x.map(val).sort((a,b)=>a-b).join()===want.slice().sort((a,b)=>a-b).join()) return no('wrong','The right amounts, but in the wrong order: give them in the order of the ratio.');
  return no('wrong',diag(q,x));
}
function diag(q,x){
  var r=q.r,m=q.m,n=sum(r),k=q.k,u=q.u,X=x.map(val),v=X[0],A=[].concat(q.answer);
  if(k==='simp'||k==='units'||k==='dec'){
    if(k==='units'&&x.length===2) return 'Change both amounts to the same units first, then simplify.';
    return `Look again: find the highest common factor of the numbers and divide every part by it.`;
  }
  if(k==='eq') return v===r[1-q.j]+(r[q.j]*q.m-r[q.j])?`Ratios scale by multiplying, not adding: ${r[q.j]} × ${q.m} = ${r[q.j]*q.m}.`:`Look again: what do you multiply ${r[q.j]} by to get ${r[q.j]*q.m}? Do the same to ${r[1-q.j]}.`;
  if(k==='tab') return 'Look again: each row is the first row multiplied by the same number. Find the multiplier from the full column.';
  if(X.length===1&&v===m) return `That is one part. Multiply it by the number of parts.`;
  if(k==='share'){
    if(r.some(p=>Math.abs(v-n*m/p)<0.01)) return `Divide by the total number of parts, ${r.join(' + ')} = ${n}, not by one number of the ratio.`;
    if(X.length===1&&r.some(p=>v===p*m)) return `That is the other share. Read again whose share the question asks for.`;
    return `Look again: there are ${r.join(' + ')} = ${n} parts. Find one part first.`;
  }
  if(k==='one'&&v===r[0]*m+(r[1]-r[0])) return `Ratios multiply, they do not add on: find one part first (${r[0]*m} ÷ ${r[0]}).`;
  var tw=A[0]===n*m,who=k==='one'?q.th:q.nm;
  if(tw&&(v===r[0]*m||v===r[1]*m)) return `That is one share. The question asks for the total: add both shares.`;
  if(!tw&&v===n*m) return `That is the total. The question asks for the ${k==='one'?who[1]:'share of '+who[1]} only.`;
  if(!tw&&v===r[0]*m) return `That is ${k==='one'?'the number of '+who[0]:who[0]+'’s share'}. The question asks about ${who[1]}.`;
  if(k==='diff'&&v===(r[0]-r[1])*m*r[1]) return `Find one part first: the difference is ${ps(r[0]-r[1])}, so divide by ${r[0]-r[1]}.`;
  return k==='diff'?`Look again: the difference, ${mo((r[0]-r[1])*m,u)}, is ${r[0]} − ${r[1]} = ${ps(r[0]-r[1])}. Find one part first.`:`Look again: ${r[0]*m} is ${ps(r[0])}, so one part is ${r[0]*m} ÷ ${r[0]}.`;
}
// levels
const T=(w,mk)=>({w,make:mk});
const co=(r,a,b)=>{for(;;){var x=r.int(a,b),y=r.int(a,b);if(g(x,y)===1&&x!==y) return [x,y];}};
const co3=r=>{for(;;){var t=[r.int(1,6),r.int(1,7),r.int(1,8)];if(hcf(t)===1&&new Set(t).size>1) return t;}};
const MO=r=>r.pick(['£','$','€']);
var levels={
  bronze:{label:'Bronze',templates:[
    T(4,r=>({k:'simp',r:co(r,1,7),m:r.int(2,9)})),
    T(3,r=>({k:'eq',r:co(r,1,9),m:1,j:r.int(0,1),t:r.int(2,8)})),
    T(3,r=>({k:'share',r:co(r,1,5),m:r.int(2,10),n:r.int(0,99),a:-1,w:0}))
  ]},
  silver:{label:'Silver',templates:[
    T(2,r=>({k:'simp',r:r()<0.5?co3(r):co(r,2,9),m:r.int(3,12)})),
    T(3,r=>({k:'share',r:co(r,1,9),m:r.int(2,15),n:r.int(0,99),a:r.int(-1,1),w:1,u:r()<0.6?MO(r):'',s:1})),
    T(2,r=>({k:'tab',r:co(r,1,5),m:r.pick([1,2,5,10]),t:r()<0.5?[r.int(2,5),r.int(6,10)]:[r.int(6,10),r.int(2,5)],n:r.int(0,99)})),
    T(2,r=>({k:'one',r:co(r,1,9),m:r.int(2,9),n:r.int(0,99),t:0}))
  ]},
  gold:{label:'Gold',templates:[
    T(2,r=>({k:'diff',r:co(r,1,9),m:r.int(2,12),n:r.int(0,99),t:r.int(0,1),u:r()<0.4?MO(r):''})),
    T(2,r=>({k:'share',r:co3(r),m:r.int(2,20),n:r.int(0,99),a:r.int(-1,2),w:1,u:r()<0.6?MO(r):'',s:1})),
    T(1.5,r=>{var n=r.int(0,99),rr=co(r,1,9);return {k:'units',r:rr,m:r.int(1,4)*UN[n%6][2]/rr[1],n};}),
    T(1,r=>({k:'dec',r:co(r,1,9),m:r.int(1,9),d:r.pick([2,10])})),
    T(1,r=>({k:'one',r:co(r,1,9),m:r.int(2,9),n:r.int(0,99),t:1}))
  ]}
};
L.register({
  id:'ratio',
  title:'Ratio',
  equation:true,
  tip:'Ratios like <kbd>2:3</kbd>, amounts like <kbd>£12</kbd> or <kbd>12</kbd>, and shares in order like <kbd>12 and 18</kbd>.',
  instruction:{bronze:'Simplify each ratio, find the missing number, or share the amount in the ratio.',silver:'Answer each ratio question. Draw a bar model if it helps.',
    gold:'Answer each question. Draw a bar model: find the value of one part first.'},
  levels,util:{bars,table,nums},
  make:(z,level)=>z&&make(z,level)
});
})();
