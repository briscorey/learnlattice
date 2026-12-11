/* Skill (Statistics and probability, Grades 6–8): probability. Bronze bags, spinners, dice, the scale, "not"; silver
 missing probabilities, relative frequency, expected outcomes; gold sample spaces, listing, counting. Worked solutions
 colour the counters, sections, faces or cells that count. Tests: tests/worksheets-probability.test.js */
(()=>{
'use strict';
var L=typeof module!=='undefined'&&module.exports?require('./engine.js'):window.LLWS;
const F=L.frac.F,E=L.frac.eq,fr=L.frac,ab=Math.abs,S=a=>a.reduce((x,y)=>x+y,0);
const CO=['red','blue','green','yellow','purple'],UP=c=>c[0].toUpperCase();
const ft=a=>a[0]+(a[1]>1?'/'+a[1]:''),dt=a=>String(+(a[0]/a[1]).toFixed(6)),pt=a=>dt([a[0]*100,a[1]])+'%';
const okd=a=>(a[0]*1000)%a[1]===0,okp=okd;
const fq=(k,n)=>`${k}/${n}${F(k,n)[1]!==n?' = '+ft(F(k,n)):''}`,out=(a,m)=>m==='d'?dt(a):m==='p'?pt(a):ft(a);
const row=(c,lab,h)=>({k:'pr',html:`<span class="wpr-row wpr-r${c}"><span class="wpr-chip">${lab}</span><span class="ws-m wpr-line">${h}</span></span>`});
const vis=h=>({k:'pr',html:`<div class="wpr-row wpr-vis">${h}</div>`}),cv=(c,t)=>`<b class="wpr-v wpr-r${c}">${t}</b>`,sr=t=>`<span class="wpr-sr">${t}</span>`;
const lst=(a,o)=>a.length>1?a.slice(0,-1).join(', ')+` ${o||'and'} `+a[a.length-1]:a[0];
// a bag: n[i] counters of colour i; h(i): ringed
function bag(n,h){
  var k=S(n),w=Math.min(6,Math.ceil(Math.sqrt(k*1.6))),rw=Math.ceil(k/w),W=w*26+24,H=rw*26+40,o='',j=0;
  n.forEach((c,i)=>{for(var t=0;t<c;t++,j++){var x=24+(j%w)*26,y=34+Math.floor(j/w)*26;o+=`<g class="wpr-c${i}${h&&h(i)?' wpr-hl':''}"><circle cx="${x}" cy="${y}" r="11"/><text x="${x}" y="${y+4}">${UP(CO[i])}</text></g>`;}});
  return `<svg class="wpr-bag" viewBox="0 0 ${W+8} ${H}" style="--w:${W+8}px" aria-hidden="true"><rect class="wpr-sack" x="4" y="14" width="${W}" height="${H-18}" rx="18"/><path class="wpr-sack" d="M${W/2-10} 4h28l-8 10h-12z"/>${o}</svg>`;
}
// a spinner: s colour per section, lab labels
function spin(s,h,lab){
  var n=s.length,o='',P=a=>[60+52*Math.sin(a),60-52*Math.cos(a)].map(v=>v.toFixed(1)).join(' ');
  s.forEach((c,i)=>{var a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n,m=(a+b)/2;o+=`<g class="wpr-c${c}${h&&h(i)?' wpr-hl':''}"><path d="M60 60L${P(a)}A52 52 0 0 1 ${P(b)}z"/><text x="${(60+33*Math.sin(m)).toFixed(1)}" y="${(64-33*Math.cos(m)).toFixed(1)}">${lab?lab[i]:UP(CO[c])}</text></g>`;});
  return `<svg class="wpr-spin" viewBox="0 0 120 120" aria-hidden="true">${o}<path class="wpr-arrow" d="M60 64L57 60L60 26L63 60z"/><circle class="wpr-hub" cx="60" cy="60" r="4"/></svg>`;
}
// the scale from 0 to 1, a marker at p
const WD=['impossible','unlikely','even chance','likely','certain'];
function scale(p,lab){
  var X=v=>20+v*260,o=[0,.5,1].map(v=>`<line x1="${X(v)}" x2="${X(v)}" y1="26" y2="40"/><text class="wpr-sn" x="${X(v)}" y="56">${v===.5?'1/2':v}</text>`).join('')+WD.map((w,i)=>`<text class="wpr-sw" x="${X(i/4)}" y="72">${w}</text>`).join('');
  return `<svg class="wpr-scale" viewBox="-14 0 328 78" aria-hidden="true">${[0,1,2,3].map(i=>`<rect class="wpr-s${i}" x="${X(i/4)}" y="29" width="65" height="8"/>`).join('')}${o}`+
    (p==null?'':`<path class="wpr-mk" d="M${X(p)} 25l-7-12h14z"/><text class="wpr-ml" x="${X(p)}" y="10">${lab}</text>`)+'</svg>';
}
// sample space grid: rows R, columns C, cell v(r,c), h(r,c) counts
const grid=(R,C,v,h,c0)=>`<span class="wpr-grid" style="--c:${C.length+1}" aria-hidden="true"><b>${c0||''}</b>${C.map(c=>`<b>${c}</b>`).join('')}${R.map(r=>`<b>${r}</b>`+C.map(c=>`<i${h(r,c)?' class="wpr-hl"':''}>${v(r,c)}</i>`).join('')).join('')}</span>`;
const chips=(a,h)=>`<span class="wpr-oc">${a.map((x,i)=>`<i class="${h(x,i)?'wpr-hl':''}">${x}</i>`).join('')}</span>`;
const DE=[['an even number',x=>x%2===0],['an odd number',x=>x%2],['a number greater than 4',x=>x>4],['a number less than 3',x=>x<3],['a multiple of 3',x=>x%3===0],['a prime number',x=>[2,3,5].includes(x)],['a square number',x=>x===1||x===4],['a 6',x=>x===6],['a factor of 6',x=>6%x===0]];
const CX=[['a bus is late','the bus is not late'],['it rains tomorrow','it does not rain tomorrow'],['Ana wins a game','Ana does not win the game'],['a seed grows','the seed does not grow']];
const RF=[['A drawing pin is dropped','It lands point up','it lands point up'],['A biased coin is flipped','It lands on heads','it lands on heads'],['A basketball player takes a shot','She scores','she scores with a shot'],['A paper cup is thrown','It lands on its side','it lands on its side']];
const OPS={add:[' and the scores are added','total',(a,b)=>a+b,'+'],mul:[' and the scores are multiplied','product',(a,b)=>a*b,'×'],sub:[' and the smaller score is taken from the larger','difference',(a,b)=>ab(a-b),'−']};
const D6=[1,2,3,4,5,6],rg=n=>Array.from({length:n},(_,i)=>i+1);
// two-event question: [words, test]
function ev2(op,c,t){var w=OPS[op][1];return c==='eq'?[`the ${w} is ${t}`,v=>v===t]:c==='gt'?[`the ${w} is greater than ${t}`,v=>v>t]:c==='ev'?[`the ${w} is even`,v=>v%2===0]:[`the two scores are the same`,0];}
function make(z){
  var q={k:z.k,z},A,m=z.f||'',st=[],lead,data='',ask,pic='',w,I=0;
  const P=(k,n,h)=>{A=F(k,n);q.cnt=k;st.push(row('o','count',h),row('a','P',`${k} out of ${n} = ${fq(k,n)}`));};
  if(z.k==='bag'||z.k==='spin'){
    var n=z.n,c=z.c,tot=S(n),k=z.not?tot-n[c]:n[c],cn=CO[c],hit=i=>z.not?i!==c:i===c,ws=n.map((x,i)=>x+' '+CO[i]);
    if(z.k==='bag'){lead=`A bag holds ${lst(ws)} counters. One counter is taken at random.`;pic=bag(n);}
    else{var se=[];n.forEach((x,i)=>{for(var j=0;j<x;j++) se.push(i);});lead=`A fair spinner has ${tot} equal sections: ${lst(ws)}.`;pic=spin(se);}
    ask=`What is the probability that it ${z.k==='bag'?'is':'lands on'} ${z.not?'not ':''}${cn}?`;
    st.push(vis(z.k==='bag'?bag(n,hit):spin(se,i=>hit(se[i]))));
    P(k,tot,z.not?`not ${cn}: ${tot} − ${n[c]} = ${k} of the ${tot} ${z.k==='bag'?'counters':'sections'}`:`${k} ${cn} out of ${tot} altogether`);
  } else if(z.k==='dice'){
    var e=DE[z.e],ok=D6.filter(e[1]);lead='A fair six-sided dice is rolled.';ask=`What is the probability of rolling ${e[0]}?`;
    st.push(vis(chips(D6,x=>e[1](x))));P(ok.length,6,`${lst(ok)}: ${ok.length} of the 6 faces`);
  } else if(z.k==='sc'){
    A=z.p;I=1;var pw=A[0]===0?0:E(A,[1,1])?4:E(A,[1,2])?2:A[0]*2<A[1]?1:3;q.w=pw;
    lead='Choose impossible, unlikely, even chance, likely or certain to describe this:';ask=z.t+'.';
    st.push(vis(scale(A[0]/A[1],z.ps||ft(A))),row('a','place',['0: it cannot happen','between 0 and 1/2','exactly 1/2','between 1/2 and 1','1: it must happen'][pw]));
    w=WD[pw];
  } else if(z.k==='not'){
    var p=z.p;A=fr.sub([1,1],p);lead=`The probability that ${CX[z.c][0]} is ${out(p,m)}.`;ask=`What is the probability that ${CX[z.c][1]}?`;
    st.push(row('o','add to 1','it happens or it does not: they add up to 1'+(m==='p'?' (100%)':'')),row('a','take away',m==='p'?`100% − ${pt(p)} = ${pt(A)}`:`1 − ${out(p,m)} = ${out(A,m)}`));
  } else if(z.k==='miss'){
    var ps=z.ps,cs=CO.slice(0,ps.length+1),ks=ps.reduce((a,b)=>fr.add(a,b),[0,1]);A=fr.sub([1,1],ks);m='d';
    lead=`A spinner can land on ${lst(cs,'or')}. The table shows some of the probabilities.`;data=`P(${ps.map((p,i)=>cs[i]+') = '+dt(p)).join(', P(')}.`;ask=`What is the probability that it lands on ${cs[ps.length]}?`;
    pic=grid(['probability'],cs,(x,c)=>ps[cs.indexOf(c)]?dt(ps[cs.indexOf(c)]):'?',()=>0,'colour');
    st.push(row('o','add to 1','all the probabilities add up to 1'),row('s','known',`${ps.map(dt).join(' + ')} = ${dt(ks)}`),row('a','take away',`1 − ${dt(ks)} = ${dt(A)}`));
  } else if(z.k==='rf'){
    var R=RF[z.c];lead=`${R[0]} ${z.N} times. ${R[1]} ${z.k2} times.`;ask=`Estimate the probability that ${R[2]}.`;
    A=F(z.k2,z.N);st.push(row('o','relative frequency','times it happened ÷ trials'),row('a','P',fq(z.k2,z.N)+(m?' = '+out(A,m):'')));
  } else if(z.k==='res'){
    var r=z.r,cs2=CO.slice(0,r.length),N=S(r);lead=`A spinner is spun ${N} times. The table shows the results.`;data=`The results are ${r.map((x,i)=>cs2[i]+' '+x).join(', ')}.`;ask=`Estimate the probability that it lands on ${cs2[z.c]}.`;
    pic=grid(['frequency'],cs2,(x,c)=>r[cs2.indexOf(c)],()=>0,'colour');A=F(r[z.c],N);
    st.push(row('o','total',`${r.join(' + ')} = ${N} spins`),row('a','P',fq(r[z.c],N)+(m?' = '+out(A,m):'')));
  } else if(z.k==='exp'){
    I=1;var pp=z.p,T=z.T;A=fr.mul(pp,[T,1]);if(A[1]>1) return null;
    lead=z.s?`A fair six-sided dice is rolled ${T} times.`:`The probability that a spinner lands on red is ${out(pp,z.pf)}. It is spun ${T} times.`;
    ask=z.s?`How many times would you expect to roll ${DE[z.e][0]}?`:'How many times would you expect it to land on red?';
    st.push(row('o','P',`P = ${out(pp,z.pf)}`),row('a','× trials',`P × trials = ${out(pp,z.pf)} × ${T} = ${A[0]}`));
  } else if(z.k==='est'){
    I=1;A=F(z.k2*z.T,z.N);if(A[1]>1) return null;
    lead=`In ${z.N} spins, a spinner landed on red ${z.k2} times.`;ask=`Estimate how many times it will land on red in ${z.T} spins.`;
    st.push(row('o','P','relative frequency = '+fq(z.k2,z.N)),row('a','× trials',`${ft(F(z.k2,z.N))} × ${z.T} = ${A[0]}`));
  } else if(z.k==='two'){
    var a=z.A,b=z.B,o=OPS[z.op],E2=ev2(z.op,z.c,z.t),tst=E2[1]?(x,y)=>E2[1](o[2](x,y)):(x,y)=>x===y,cnt=0;
    a.forEach(x=>b.forEach(y=>{if(tst(x,y)) cnt++;}));if(!cnt) return null;
    lead=z.d?'Two fair six-sided dice are rolled':['A','B'].map((x,i)=>`Spinner ${x} has ${[a,b][i].length} equal sections numbered 1 to ${[a,b][i].length}. `).join('')+'Both are spun';
    lead+=(E2[1]?o[0]:'')+'.';ask=`What is the probability that ${E2[0]}?`;
    if(!z.d) pic=spin(a.map(()=>5),0,a)+spin(b.map(()=>6),0,b);
    q.cnt=cnt;q.nA=a.length;q.nB=b.length;
    st.push(row('o','grid',`${a.length} × ${b.length} = ${a.length*b.length} equally likely outcomes`),vis(grid(a,b,E2[1]?(x,y)=>o[2](x,y):(x,y)=>x+','+y,tst,E2[1]?o[3]:'')));
    P(cnt,a.length*b.length,`${cnt} coloured cell${cnt>1?'s':''}`);
  } else if(z.k==='cd'){
    var oc=[],e3=DE[z.e];['H','T'].forEach(h=>D6.forEach(x=>oc.push(h+x)));var hh=x=>x[0]==='H'===!z.t&&e3[1](+x[1]);
    lead='A fair coin is flipped and a fair six-sided dice is rolled.';
    if(z.n){I=1;A=[12,1];ask='How many different outcomes are there?';st.push(vis(chips(oc,()=>0)),row('a','count','2 × 6 = 12'));}
    else{ask=`What is the probability of ${z.t?'a tail':'a head'} and ${e3[0]}?`;var c3=oc.filter(hh).length;q.cnt=c3;st.push(row('o','list','list every outcome: H1 means a head and a 1'),vis(chips(oc,hh)));P(c3,12,`${c3} of the 12 outcomes`);}
  } else if(z.k==='meal'){
    I=1;var cs3=z.c;A=[cs3.reduce((x,y)=>x*y,1),1];var nm=['starters','main courses','desserts'];
    lead=`A café sells ${lst(cs3.map((x,i)=>x+' '+nm[i]))}.`;ask=`How many different meals of ${lst(['one starter','one main course','one dessert'].slice(0,cs3.length))} can you choose?`;
    if(cs3.length===2) st.push(vis(grid(rg(cs3[0]).map(x=>'S'+x),rg(cs3[1]).map(x=>'M'+x),(x,y)=>x+y,()=>1)));
    st.push(row('a','multiply',`each choice goes with every other: ${cs3.join(' × ')} = ${A[0]}`));
  } else { // two coins, expected
    I=1;A=F(z.T,4);if(A[1]>1) return null;lead=`Two fair coins are flipped together ${z.T} times.`;ask=`How many times would you expect ${z.t?'one head and one tail':'two heads'}?`;
    if(z.t) A=F(z.T,2);
    st.push(vis(chips(['HH','HT','TH','TT'],x=>z.t?x[0]!==x[1]:x==='HH')),row('o','P',`P = ${z.t?'2/4 = 1/2':'1/4'}`),row('a','× trials',`${z.t?'1/2':'1/4'} × ${z.T} = ${A[0]}`));
  }
  if(m&&!I&&z.k!=='miss'){if(m==='d'&&!okd(A)||m==='p'&&!okp(A)) return null;ask+=` Give your answer as a ${m==='d'?'decimal':'percentage'}.`;if(!/rf|res|not/.test(z.k)) st.push(row('d',m==='d'?'decimal':'%',m==='d'?`${ft(A)} = ${A[0]} ÷ ${A[1]} = ${dt(A)}`:`${ft(A)} = ${dt(A)} = ${pt(A)}`));}
  var at=w||(I?String(A[0]):out(A,m));
  st.push({k:'pr',html:`<span class="wpr-row wpr-fin"><span class="ws-m">${w?'it is '+cv('a',w):I?'answer = '+cv('a',at):'P = '+cv('a',at)}</span></span>`});
  Object.assign(q,{answer:A,f:m,I,text:[lead,data,ask].filter(x=>x).join(' '),equation:true,steps:st,answerText:at,answerHtml:`<span class="ws-m wpr-a">${at}</span>`,
    html:`<span class="ws-m wpr-q">${lead}${pic?`<span class="wpr-pic">${pic}</span>`:' '}${data?sr(data):''}<b class="wpr-ask">${ask}</b></span><span class="wpr-al">Answer</span>`});
  q.check=input=>check(q,input);
  return q;
}
const no=(kind,feedback)=>({correct:false,kind,feedback}),yes={correct:true,feedback:'Correct!'};
function check(q,s0){
  var s=String(s0==null?'':s0).toLowerCase().replace(/[−–—﹣－]/g,'-').replace(/^.*=/,'').replace(/\s+/g,' ').trim();
  if(!s) return no('parse','Type your answer first.');
  if(q.w!=null){
    var g=/^(impossible|no chance)$/.test(s)?0:/^unlikely$/.test(s)?1:/^(evens?( chance)?|50 ?[-/:]? ?50|fifty[- ]fifty|equally likely)$/.test(s)?2:/^likely$/.test(s)?3:/^certain$/.test(s)?4:-1;
    if(g<0) return no('parse','Use one word: impossible, unlikely, even chance, likely or certain.');
    return g===q.w?yes:no('wrong',`Work out the probability first: ${q.z.ps||ft(q.answer)}. Then place it on the scale from 0 to 1.`);
  }
  if(/^\d+ ?: ?\d+$/.test(s)) return no('parse','Write a probability as a fraction like 3/10, not a ratio.');
  var pc=/(%|per ?cent)$/.test(s),mm=s.match(/^(\d+) (?:out of|in) (\d+)$/);
  s=s.replace(/ ?(%|per ?cent)$/,'').replace(/ ?(times|counters?|meals?|outcomes?)$/,'');
  var r=mm?{n:F(+mm[1],+mm[2]||1)}:L.readNumber(s);if(r.err) return no('parse',r.err);
  var x=pc?fr.div(r.n,[100,1]):r.n,A=q.answer,v=x[0]/x[1],want=A[0]/A[1];
  if(v<0) return no('parse','A probability is never negative.');
  if(q.I) return E(x,A)?yes:no('wrong',diag(q,v,x));
  if(q.f==='p'&&!pc&&E(x,fr.mul(A,[100,1]))) return yes;
  if(E(x,A)){
    if(q.f==='d'&&(pc||!r.d)) return no('form',`Right value. Now write it as a decimal: ${A[0]} ÷ ${A[1]}.`);
    if(q.f==='p'&&!pc) return no('form','Right value. Now write it as a percentage: multiply by 100 and add %.');
    return yes;
  }
  if(r.d&&!okd(A)&&(s.split('.')[1]||'').length>!pc&&ab(v-want)<(pc?5e-4:5e-3)) return yes;
  return no('wrong',diag(q,v,x));
}
function diag(q,v,x){
  var z=q.z,k=q.k,A=q.answer,want=A[0]/A[1],c=ab(v-want)<1e-9;
  if(q.I){
    if(k==='meal') return v===S(z.c)?'Each choice goes with every other: multiply, do not add.':`Multiply the numbers of choices: ${z.c.join(' × ')}.`;
    if(k==='cd') return 'Each coin side goes with each dice face: 2 × 6.';
    if(k==='c2') return v===z.T/3?'HT and TH are different: there are four outcomes, not three.':'List the outcomes HH, HT, TH, TT, then probability × trials.';
    if(v>0&&v<=1) return `That is a probability. Multiply it by the number of trials, ${z.T}.`;
    return k==='est'?`Relative frequency ${z.k2}/${z.N}, then × ${z.T}.`:'Expected number = probability × number of trials.';
  }
  if(v>1){
    if(A[1]>1&&(v===A[0]||v===q.cnt)) return 'That is how many ways. Probability = ways ÷ total outcomes.';
    if(E(x,[A[1],A[0]])) return 'Upside down: the total goes on the bottom.';
    return 'A probability is never more than 1 (or 100%).';
  }
  if(k==='bag'||k==='spin'){var n=z.n,tot=S(n),kk=z.not?tot-n[z.c]:n[z.c];
    if(ab(v-kk/(tot-kk))<1e-9) return `The bottom is the total of all ${k==='bag'?'counters':'sections'}: ${tot}.`;
    if(ab(v-(1-want))<1e-9) return z.not?`That is the probability it is ${CO[z.c]}. The question asks for not ${CO[z.c]}.`:`That is the probability it is not ${CO[z.c]}.`;
    return `Count the ${z.not?'others':CO[z.c]}, then divide by the total, ${tot}.`;}
  if(k==='dice') return `Count the faces that work, out of 6: ${lst(D6.filter(DE[z.e][1]))}.`;
  if(k==='not') return ab(v-z.p[0]/z.p[1])<1e-9?'That is the probability it happens. Take it from 1.':'The two add up to 1: take it from 1.';
  if(k==='miss') return 'All the probabilities add up to 1: add the ones you know, take from 1.';
  if(k==='rf'||k==='res'){var kk2=k==='rf'?z.k2:z.r[z.c],N=k==='rf'?z.N:S(z.r);
    if(ab(v-(N-kk2)/N)<1e-9) return 'That is for it not happening.';
    if(ab(v-kk2/(N-kk2))<1e-9) return `Divide by the total number of trials, ${N}.`;
    return `Relative frequency = ${kk2} ÷ ${N}.`;}
  var n2=q.nA*q.nB||12;
  if(k==='two'&&ab(v-q.cnt/(q.nA+q.nB))<1e-9) return `There are ${q.nA} × ${q.nB} = ${n2} outcomes, not ${q.nA} + ${q.nB}.`;
  if(k==='two'&&x[1]===11) return 'There are 36 equally likely outcomes, not 11 different totals. Use the grid.';
  if(k==='two'&&v<want) return `Count every cell: (1, 2) and (2, 1) are different outcomes.`;
  if(k==='cd'&&ab(v-1)<1e-9) return 'Do not add. List all 12 outcomes and count.';
  return `Draw the sample space (${n2} outcomes) and count.`;
}
// levels
const W=(w,mk)=>({w,make:mk}),FR=r=>r.pick(['','','','d','p']);
const BG=r=>{var m=r.int(2,3),n=[];for(var i=0;i<m;i++) n.push(r.int(2,8));return n;};
function SC(r){var t=r.int(0,5),n;
  if(t===0) return {p:[1,2],t:'a fair coin lands on heads'};
  if(t===1){var e=r.pick([[0,'shows a 7'],[6,'shows a number less than 7'],[1,'shows a 6'],[5,'shows a number greater than 1'],[3,'shows an even number'],[2,'shows a number less than 3']]);return {p:F(e[0],6),t:'a fair six-sided dice '+e[1]};}
  if(t===2){var a=r.int(1,9),b=r.int(1,9);return {p:F(a,a+b),t:`a counter taken at random from a bag of ${a} red and ${b} blue counters is red`};}
  if(t===3){n=r.int(1,19)*5;return {p:F(n,100),t:`an event with probability ${n}%`,ps:n+'%'};}
  if(t===4){n=r.int(1,9);return {p:F(n,10),t:`an event with probability 0.${n}`,ps:'0.'+n};}
  n=r.int(0,1);return {p:[n,1],t:'an event with probability '+n};}
var levels={
  bronze:{label:'Bronze',templates:[
    W(3,r=>{var n=BG(r);return {k:'bag',n,c:r.int(0,n.length-1),f:FR(r)};}),
    W(2,r=>{var t=r.pick([4,5,6,8,10]),n=[],a=t;while(a>0){var x=Math.min(a,r.int(1,Math.ceil(t/2)));n.push(x);a-=x;}return n.length>1&&n.length<5?{k:'spin',n,c:r.int(0,n.length-1),f:FR(r)}:null;}),
    W(2,r=>({k:'dice',e:r.int(0,8),f:FR(r)})),
    W(2,r=>Object.assign({k:'sc'},SC(r))),
    W(2,r=>{var f=r.pick(['d','d','p','']),p=f===''?F(r.int(1,9),r.pick([4,5,7,8,9,10])):F(r.int(1,19)*5,100);return p[0]&&p[0]<p[1]?{k:'not',p,c:r.int(0,3),f}:null;})
  ]},
  silver:{label:'Silver',templates:[
    W(2,r=>{var m=r.int(2,3),ps=[],t=20;for(var i=0;i<m;i++){var x=r.int(1,Math.max(1,t-(m-i)-1));ps.push(F(x,20));t-=x;}return t>0?{k:'miss',ps}:null;}),
    W(2,r=>{var N=r.pick([20,25,40,50,80,100,200]),k2=r.int(3,N-3);return {k:'rf',c:r.int(0,3),N,k2,f:r.pick(['','d'])};}),
    W(2,r=>{var N=r.pick([40,50,60,80,100]),a=r.int(5,N/2),b=r.int(5,N-a-5);return {k:'res',r:[a,b,N-a-b],c:r.int(0,2),f:r.pick(['','d'])};}),
    W(2,r=>{var s=r.int(0,1),T=r.pick([20,30,40,50,60,100,120,200,300]),e=r.int(0,8);return {k:'exp',s,T,e,p:s?F(D6.filter(DE[e][1]).length,6):F(r.int(1,19)*5,100),pf:s?'':r.pick(['d','p'])};}),
    W(1,r=>{var N=r.pick([20,40,50,60,100]),k2=r.int(2,N/2),T=r.pick([100,200,300,500,1000]);return {k:'est',N,k2,T};}),
    W(2,r=>{var n=BG(r);return {k:'bag',n,c:r.int(0,n.length-1),not:1,f:r.pick(['','d'])};})
  ]},
  gold:{label:'Gold',templates:[
    W(4,r=>{var op=r.pick(['add','add','mul','sub']),c=r.pick(op==='mul'?['ev','gt','eq']:op==='sub'?['eq','eq','gt']:['eq','eq','gt','ev','same']),t=op==='add'?r.int(3,11):op==='mul'?r.pick([6,12,4,10]):r.int(0,4);
      return {k:'two',d:1,A:D6,B:D6,op,c,t:c==='gt'&&op==='mul'?r.pick([12,15,20]):c==='gt'&&op==='add'?r.int(6,10):t};}),
    W(2,r=>{var a=r.int(3,5),b=r.int(3,5),op=r.pick(['add','mul']),c=r.pick(['eq','gt','ev']),t=op==='add'?r.int(3,a+b-1):r.pick([4,6,8,12]);return {k:'two',d:0,A:rg(a),B:rg(b),op,c,t};}),
    W(2,r=>({k:'cd',e:r.int(0,6),t:r()<0.4,n:r()<0.2})),
    W(1,r=>({k:'meal',c:r()<0.6?[r.int(2,5),r.int(3,6)]:[r.int(2,4),r.int(3,5),r.int(2,4)]})),
    W(1,r=>({k:'c2',T:r.pick([40,60,80,100,120,200]),t:r()<0.4}))
  ]}
};
L.register({
  id:'probability',
  title:'Probability',
  equation:true,
  tip:'Type a fraction like <kbd>3/10</kbd>, a decimal like <kbd>0.3</kbd> or a percentage like <kbd>30%</kbd>; for a word, type it: <kbd>unlikely</kbd>.',
  instruction:{bronze:'Probability = ways it can happen ÷ all the outcomes.',
    silver:'All the probabilities add up to 1. Expected number = probability × trials.',
    gold:'Draw a sample space: a row for each outcome of one event, a column for each of the other.'},
  levels,util:{bag,spin,scale,grid},
  make:z=>z&&make(z)
});
})();
