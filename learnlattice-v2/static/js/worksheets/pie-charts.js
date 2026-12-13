/* Skill (Statistics and probability, Grades 6–8): pie charts. Bronze reads a drawn pie chart (fraction, percentage,
 most or least popular, a frequency from the total); silver draws one from a frequency table (the angle for one item,
 sector angles, a missing angle, a half-finished table); gold compares two pie charts with different totals, finds
 frequencies and totals from angles, and turns percentages into angles. Every chart is a real SVG drawn to its whole-
 degree angles, one colour per category. Tests: tests/worksheets-pie-charts.test.js */
(()=>{
'use strict';
var L=typeof module!=='undefined'&&module.exports?require('./engine.js'):window.LLWS;
const F=L.frac.F,E=L.frac.eq,S=a=>a.reduce((x,y)=>x+y,0),ab=Math.abs;
// contexts: [description, plural, singular, categories]
const CX=[['how {N} travel to school','students','student',['walk','bus','car','bike','train']],
  ['the favourite fruit of {N}','people','person',['apple','banana','orange','grapes','mango']],
  ['the favourite sport of {N}','students','student',['football','basketball','swimming','tennis','netball']],
  ['the favourite pet of {N}','children','child',['dog','cat','fish','rabbit','hamster']],
  ['the drinks chosen by {N} in a café','customers','customer',['tea','coffee','juice','water','milk']],
  ['the favourite subject of {N}','students','student',['maths','science','art','music','drama']]];
const SCH=[['Northfield','Southbrook'],['Hill Park','Riverside'],['Oak Lane','Westgate']],CS=[0,2,5];
const ft=a=>a[0]+(a[1]>1?'/'+a[1]:''),lst=a=>a.join(', ');
const row=(c,lab,h)=>({k:'pc',html:`<span class="wpc-row wpc-r${c}"><span class="wpc-chip">${lab}</span><span class="ws-m wpc-line">${h}</span></span>`});
const vis=h=>({k:'pc',html:`<div class="wpc-row wpc-vis">${h}</div>`}),cv=(c,t)=>`<b class="wpc-v wpc-r${c}">${t}</b>`,sr=t=>`<span class="wpc-sr">${t}</span>`;
// a pie chart: angles a (category i is colour i), clockwise from 12 o'clock. o.lab: write the angles; o.q: that
// sector's angle is '?'; o.hl: that sector stands out, the rest fade
const R=60,C=86,n2=v=>+v.toFixed(2),rad=x=>x*Math.PI/180,P=(t,r)=>[n2(C+r*Math.sin(rad(t))),n2(C-r*Math.cos(rad(t)))];
function pie(a,o){
  o=o||{};var t=0,s='',l='';
  a.forEach((x,i)=>{var p0=P(t,R),p1=P(t+x,R),m=t+x/2,hl=o.hl==null?'':o.hl===i?' wpc-hl':' wpc-dim';
    s+=`<path class="wpc-s wpc-c${i}${hl}" d="M${C} ${C}L${p0[0]} ${p0[1]}A${R} ${R} 0 ${x>180?1:0} 1 ${p1[0]} ${p1[1]}Z"/>`;
    if(x===90){var q0=P(t,11),q1=P(t+45,15.56),q2=P(t+90,11);s+=`<path class="wpc-ra" d="M${q0[0]} ${q0[1]}L${q1[0]} ${q1[1]}L${q2[0]} ${q2[1]}"/>`;}
    if(o.lab){var r=x>=42?.6*R:x>=30?.74*R:R+14,p=P(m,r);l+=`<text class="wpc-t${r>R?' wpc-out':''}${hl}" x="${p[0]}" y="${p[1]}" dy=".35em">${o.q===i?'?':x+'°'}</text>`;}
    t+=x;});
  return `<svg class="wpc-pie" viewBox="0 0 ${2*C} ${2*C}" aria-hidden="true">${s}${l}</svg>`;
}
const key=(nm,hl)=>`<span class="wpc-key" aria-hidden="true">${nm.map((n,i)=>`<i class="wpc-k wpc-c${i}${hl===i?' wpc-hl':''}">${n}</i>`).join('')}</span>`;
const fig=(a,nm,o,cap)=>`<span class="wpc-fig">${cap?`<b class="wpc-cap">${cap}</b>`:''}${pie(a,o)}${cap?'':key(nm,o&&o.hl)}</span>`;
// a table of spans: hd headings, rs rows, h(i) a class for row i, foot a totals row
const tab=(hd,rs,h,foot)=>`<span class="wpc-tb" style="--c:${hd.length}" aria-hidden="true">${hd.map(x=>`<b>${x}</b>`).join('')}${rs.map((r,i)=>r.map(c=>`<i class="${h&&h(i)||''}">${c}</i>`).join('')).join('')}${foot?foot.map(x=>`<b class="wpc-tt">${x}</b>`).join(''):''}</span>`;
const sw=(i,n)=>`<span class="wpc-sw wpc-c${i}">${n}</span>`;
function make(z){
  var cx=CX[z.c],u=cx[1],u1=cx[2],nm=cx[3],q={k:z.k,z},A,T,st=[],lead,data='',ask,pic='',k;
  const D=N=>cx[0].replace('{N}',N==null?'a group of '+u:N==='the'?'the '+u:N+' '+u),deg=x=>x+'°';
  const angs=(a,qi)=>'Angles: '+lst(a.map((x,i)=>nm[i]+' '+(i===qi?'?':deg(x))))+'.';
  if(z.a){k=z.a.length;nm=nm.slice(0,k);}else if(z.f){k=z.f.length;nm=nm.slice(0,k);}else if(z.p){k=z.p.length;nm=nm.slice(0,k);}else{k=z.fa.length;nm=nm.slice(0,k);}
  q.nm=nm;var i=z.i,c=nm[i];
  if(/^(frac|pct|big|small|freq|fa)$/.test(z.k)){
    var a=z.a,ai=a[i],N=z.N;lead=`The pie chart shows ${D(N)}.`;data=angs(a);
    pic=fig(a,nm,{lab:!/big|small/.test(z.k)});
    if(z.k==='frac'){T='fr';A=F(ai,360);ask=`What fraction of the ${u} chose ${c}?`;
      st.push(vis(fig(a,nm,{lab:1,hl:i})),row('o','fraction',`${sw(i,c)} is ${ai}° out of 360°: ${ai}/360`));
      st.push(row('a','simplify',A[1]===360?'it does not simplify':`${ai}/360 = ${ft(A)} (divide both by ${ai/A[0]})`));}
    else if(z.k==='pct'){T='pct';A=F(ai*100,360);if(A[1]>1) return null;ask=`What percentage of the ${u} chose ${c}?`;var fq=F(ai,360);
      st.push(vis(fig(a,nm,{lab:1,hl:i})),row('o','fraction',`${ai}/360 = ${ft(fq)}`),row('a','× 100',`${ft(fq)} × 100 = ${A[0]}%`));}
    else if(z.k==='big'||z.k==='small'){T='nm';var b=z.k==='big',v=b?Math.max(...a):Math.min(...a);if(a.filter(x=>x===v).length>1) return null;i=a.indexOf(v);c=nm[i];A=c;
      ask=`Which choice was the ${b?'most':'least'} popular?`;
      st.push(vis(fig(a,nm,{lab:1,hl:i})),row('o',b?'biggest':'smallest',`the ${b?'biggest':'smallest'} sector is ${sw(i,c)}: ${v}°`));}
    else{T='n';var f=ai*N/360;if(f%1) return null;A=F(f);ask=`How many ${u} chose ${c}?`;var per=360/N;
      st.push(vis(fig(a,nm,{lab:1,hl:i})));
      st.push(row('o','one',`${N} ${u} share 360°: 360° ÷ ${N} = ${per}° for each ${u1}`),row('d','÷ '+per,`${ai}° ÷ ${per}° = ${f}`));}
  } else if(z.k==='per'||z.k==='ang'){
    var fs=z.f,N2=S(fs),pr=360/N2;T='deg';lead=`The table shows ${D('the')}.`;data='Frequencies: '+lst(fs.map((x,j)=>nm[j]+' '+x))+'.';
    pic=tab(['choice','frequency'],fs.map((x,j)=>[sw(j,nm[j]),x]));
    st.push(row('s','total',`${fs.join(' + ')} = ${N2} ${u}`),row('d','one',`360° ÷ ${N2} = ${pr}° for each ${u1}`));
    if(z.k==='per'){A=F(pr);ask=`A pie chart is drawn. How many degrees stand for one ${u1}?`;}
    else{A=F(fs[i]*pr);ask=`A pie chart is drawn. Work out the angle for ${c}.`;
      st.push(row('a','× '+fs[i],`${fs[i]} × ${pr}° = ${A[0]}°`),vis(tab(['choice','frequency','angle'],fs.map((x,j)=>[sw(j,nm[j]),x,deg(x*pr)]),j=>j===i?'wpc-hl':'',['total',N2,'360°'])),vis(fig(fs.map(x=>x*pr),nm,{lab:1,hl:i})));}
  } else if(z.k==='missa'){
    var a3=z.a,kn=a3.filter((x,j)=>j!==i);T='deg';A=F(a3[i]);lead=`The pie chart shows ${D()}.`;data=angs(a3,i);ask=`Work out the angle for ${c}.`;
    pic=fig(a3,nm,{lab:1,q:i});
    st.push(row('o','full turn','the angles in a pie chart add up to 360°'),row('s','known',`${kn.join(' + ')} = ${S(kn)}°`),row('d','360 −',`360° − ${S(kn)}° = ${a3[i]}°`),vis(fig(a3,nm,{lab:1,hl:i})));
  } else if(z.k==='tba'||z.k==='tbf'){
    var f4=z.f,p4=z.per,j=z.j,m=z.m,ang=x=>x*p4;lead=`A pie chart is being drawn of ${D('the')}.`;
    data='Frequencies and angles: '+lst(f4.map((x,t)=>`${nm[t]} ${t===m?'?':x} and ${t===i?'?':deg(ang(x))}`))+'.';
    pic=tab(['choice','frequency','angle'],f4.map((x,t)=>[sw(t,nm[t]),t===m?'?':x,t===i?'?':deg(ang(x))]));
    st.push(row('o','one',`${nm[j]}: ${deg(ang(f4[j]))} ÷ ${f4[j]} = ${p4}° for each ${u1}`));
    if(z.k==='tba'){T='deg';A=F(ang(f4[i]));ask=`Work out the angle for ${c}.`;st.push(row('a','× '+f4[i],`${f4[i]} × ${p4}° = ${A[0]}°`));}
    else{T='n';i=m;c=nm[m];A=F(f4[m]);ask=`Work out the frequency for ${c}.`;st.push(row('d','÷ '+p4,`${ang(f4[m])}° ÷ ${p4}° = ${f4[m]}`));}
    st.push(vis(tab(['choice','frequency','angle'],f4.map((x,t)=>[sw(t,nm[t]),x,deg(ang(x))]),t=>t===i?'wpc-hl':'')));
  } else if(z.k==='cmpw'||z.k==='cmpd'){
    var sc=SCH[z.s],Ns=[S(z.fa),S(z.fb)],Fs=[z.fa,z.fb],As=Fs.map((g,t)=>g.map(x=>x*360/Ns[t])),fi=Fs.map(g=>g[i]);
    if(fi[0]===fi[1]) return null;var mo=fi[0]>fi[1]?0:1;
    lead=`The pie charts show ${D('the')} at two schools.`;data=[0,1].map(t=>`${sc[t]} has ${Ns[t]} ${u}: `+lst(As[t].map((x,j)=>nm[j]+' '+deg(x)))).join('. ')+'.';
    pic=`<span class="wpc-two">${[0,1].map(t=>fig(As[t],nm,{lab:1},`${sc[t]}: ${Ns[t]} ${u}`)).join('')}</span>${key(nm)}`;
    [0,1].forEach(t=>{var pp=360/Ns[t];st.push(row(t?'m':'s',sc[t],`360° ÷ ${Ns[t]} = ${pp}° each, so ${As[t][i]}° ÷ ${pp}° = ${fi[t]} ${u} chose ${c}`));});
    st.push(vis(`<span class="wpc-two">${[0,1].map(t=>fig(As[t],nm,{lab:1,hl:i},`${sc[t]}: ${fi[t]} of ${Ns[t]}`)).join('')}</span>`));
    if(As[0][i]>As[1][i]!==(mo===0)) st.push(row('o','careful',`the bigger sector is at ${sc[1-mo]}, but ${sc[mo]} has more ${u}: a sector is a share of its own total`));
    if(z.k==='cmpw'){T='nm';A=sc[mo];ask=`Which school had more ${u} who chose ${c}?`;st.push(row('a','compare',`${fi[mo]} > ${fi[1-mo]}`));}
    else{T='n';A=F(fi[mo]-fi[1-mo]);ask=`How many more ${u} chose ${c} at ${sc[mo]} than at ${sc[1-mo]}?`;st.push(row('d','difference',`${fi[mo]} − ${fi[1-mo]} = ${A[0]}`));}
  } else if(z.k==='ft'||z.k==='fb'){
    var f5=z.f,N5=S(f5),p5=360/N5,a5=f5.map(x=>x*p5),j5=z.j;T='n';lead=`The pie chart shows ${D('the')}.`;data=angs(a5);pic=fig(a5,nm,{lab:1});
    st.push(row('o','one',`${a5[i]}° stands for ${f5[i]}: ${a5[i]}° ÷ ${f5[i]} = ${p5}° for each ${u1}`));
    if(z.k==='ft'){A=F(N5);ask=`The ${c} sector stands for ${f5[i]} ${u}. How many ${u} are there altogether?`;st.push(row('d','360 ÷',`360° ÷ ${p5}° = ${N5}`));}
    else{A=F(f5[j5]);ask=`The ${c} sector stands for ${f5[i]} ${u}. How many ${u} chose ${nm[j5]}?`;st.push(row('d','÷ '+p5,`${nm[j5]}: ${a5[j5]}° ÷ ${p5}° = ${f5[j5]}`),vis(fig(a5,nm,{lab:1,hl:j5})));}
  } else { // pa: percentages to an angle
    var ps=z.p;T='deg';A=F(ps[i]*18/5);if(A[1]>1) return null;lead=`The table shows ${D('the')} as percentages.`;data='Percentages: '+lst(ps.map((x,t)=>nm[t]+' '+x+'%'))+'.';
    ask=`A pie chart is drawn. Work out the angle for ${c}.`;pic=tab(['choice','percentage'],ps.map((x,t)=>[sw(t,nm[t]),x+'%']));
    st.push(row('o','1%','100% is the whole 360°, so 1% is 360° ÷ 100 = 3.6°'),row('a','× '+ps[i],`${ps[i]} × 3.6° = ${A[0]}°`),vis(fig(ps.map(x=>x*18/5),nm,{lab:1,hl:i})));
  }
  var at=T==='nm'?A:T==='fr'?ft(A):T==='pct'?A[0]+'%':T==='deg'?A[0]+'°':String(A[0]);
  st.push({k:'pc',html:`<span class="wpc-row wpc-fin"><span class="ws-m">${T==='nm'?'answer: ':T==='deg'?'angle = ':'answer = '}${cv('a',at)}</span></span>`});
  Object.assign(q,{answer:A,T,text:[lead,data,ask].join(' '),equation:true,steps:st,answerText:at,answerHtml:`<span class="ws-m wpc-a">${at}</span>`,
    html:`<span class="ws-m wpc-q">${lead}${pic?`<span class="wpc-pic">${pic}</span>`:' '}${sr(data)}<b class="wpc-ask">${ask}</b></span><span class="wpc-al">Answer</span>`});
  q.check=input=>check(q,input);
  return q;
}
const no=(kind,feedback)=>({correct:false,kind,feedback}),yes={correct:true,feedback:'Correct!'};
function check(q,s0){
  var s=String(s0==null?'':s0).toLowerCase().replace(/[−–—﹣－]/g,'-').replace(/^[a-z ]*=/,'').replace(/\s+/g,' ').trim().replace(/\.$/,'');
  if(!s) return no('parse','Type your answer first.');
  var T=q.T,z=q.z;
  if(T==='nm'){
    var w=s.replace(/^the /,'').replace(/ (school|sector)$/,''),opts=z.k==='cmpw'?SCH[z.s]:q.nm,hit=opts.find(o=>o.toLowerCase()===w);
    if(hit===q.answer) return yes;
    if(!hit) return no('parse',`Type one of: ${opts.join(', ')}.`);
    if(z.k==='cmpw') return no('wrong','Not quite. The schools have different totals, so a bigger sector does not mean more students. Work out each number: angle ÷ (360 ÷ total).');
    return no('wrong',`Look for the ${z.k==='big'?'biggest':'smallest'} sector: the ${z.k==='big'?'largest':'smallest'} angle.`);
  }
  var pc=/ ?(%|per ?cent)$/.test(s);s=s.replace(/ ?(°|degrees?|deg|%|per ?cent|students?|people|persons?|children|child|customers?)$/,'').trim();
  if(/^\d*,\d+$/.test(s)) return no('parse','Use a decimal point, not a comma.');
  var r=L.readNumber(s);if(r.err) return no('parse',r.err);
  var x=r.n,A=q.answer,v=x[0]/x[1];
  if(T==='fr'){
    if(E(x,A)&&!pc&&!r.d) return r.u?no('simplify','The value is right. Now simplify the fraction.'):yes;
    if(pc&&ab(v-A[0]/A[1]*100)<1e-9||r.d&&E(x,A)) return no('form',`That is the right amount, but give it as a fraction, like ${ft(A)}.`);
  } else if(E(x,A)) return yes;
  return no('wrong',diag(q,v));
}
const eq=(a,b)=>ab(a-b)<1e-9;
function diag(q,x){
  var z=q.z,i=z.i,k=z.k,want=q.answer[0]/q.answer[1];
  if(k==='frac'||k==='pct'||k==='freq'||k==='fa'){var a=z.a[i];
    if(eq(x,a)) return `${a}° is the angle. ${k==='frac'?'The fraction is angle ÷ 360.':k==='pct'?'The percentage is angle ÷ 360 × 100.':`Find the angle for one: 360 ÷ ${z.N}.`}`;
    if(k==='pct'&&eq(x,want/100)) return 'That is the fraction. Multiply by 100 for a percentage.';
    if(k==='frac') return 'Write the angle out of 360, then simplify.';
    if(k==='pct') return 'Percentage = angle ÷ 360 × 100.';
    if(eq(x,a*z.N/100)) return 'A pie chart is out of 360°, not 100.';
    return `Each ${CX[z.c][2]} is 360° ÷ ${z.N}. Divide the angle by that.`;}
  if(k==='per'||k==='ang'){var N=S(z.f),f=z.f[i];
    if(eq(x,N)) return `${N} is the total. Share the 360° between them: 360 ÷ ${N}.`;
    if(k==='ang'&&eq(x,f)) return `${f} is the frequency. Multiply it by the angle for one (360 ÷ ${N}).`;
    if(k==='ang'&&eq(x,360/N)) return `That is the angle for one. Multiply by the frequency, ${f}.`;
    if(k==='ang'&&eq(x,f*100/N)) return 'That is a percentage. A pie chart shares out 360°, not 100.';
    if(eq(x,N/360)) return `Divide 360 by ${N}, not ${N} by 360.`;
    return k==='per'?'Add the frequencies, then divide 360 by the total.':'Angle = frequency × (360 ÷ total frequency).';}
  if(k==='missa'){var kn=S(z.a)-z.a[i];
    if(eq(x,kn)) return 'That is the total of the angles you know. Take it from 360°.';
    if(eq(x,180-kn)) return 'The angles in a pie chart add up to 360°, not 180°.';
    return 'Add the angles you know and take the total from 360°.';}
  if(k==='tba'||k==='tbf'){var p=z.per,j=z.j;
    if(eq(x,p)) return `${p}° is the angle for one ${CX[z.c][2]}. ${k==='tba'?'Multiply it by the frequency.':'Divide the angle by it.'}`;
    if(k==='tbf'&&eq(x,z.f[z.m]*p*p)) return `Divide the angle by ${p}°, do not multiply.`;
    return `Use the full row first: ${z.f[j]*p}° ÷ ${z.f[j]} gives the angle for one.`;}
  if(k==='cmpw'||k==='cmpd'){var Ns=[S(z.fa),S(z.fb)],As=[z.fa[i]*360/Ns[0],z.fb[i]*360/Ns[1]];
    if(eq(x,ab(As[0]-As[1]))) return 'That is the difference between the angles. Work out the number of students at each school first.';
    return 'Work out each number: angle ÷ (360 ÷ total). Then subtract.';}
  if(k==='ft'||k==='fb'){var N5=S(z.f),p5=360/N5,a5=z.f[i]*p5;
    if(eq(x,p5)) return `${p5}° is the angle for one. ${k==='ft'?'How many of those make 360°?':'Divide the other angle by it.'}`;
    if(k==='ft'&&eq(x,z.f[i]*360/100)) return 'A pie chart is out of 360°, not 100.';
    return `${a5}° stands for ${z.f[i]}, so each one is ${a5}° ÷ ${z.f[i]}.`;}
  var pv=z.p[i];
  if(eq(x,pv)) return `${pv}% is the percentage. Change it to degrees: 1% of 360° is 3.6°.`;
  if(eq(x,pv*3)||eq(x,pv*4)) return 'Each 1% is exactly 3.6°.';
  return 'Angle = percentage × 3.6 (because 360 ÷ 100 = 3.6).';
}
// level makers
const W=(w,mk)=>({w,make:mk});
function cut(r,T,k,mn){if(k*mn>T) return null;var w=[],rem=T-k*mn;for(var t=0;t<k;t++) w.push(r.int(1,8));var s=S(w),o=w.map(x=>mn+Math.floor(x*rem/s)),lf=T-S(o);while(lf-->0) o[r.int(0,k-1)]++;return o;}
const AS=(r,g,k,mn)=>cut(r,360/g,k,Math.ceil((mn||1)/g)).map(x=>x*g);
function fq(r,Ns,k,mn){var N=r.pick(Ns),p=360/N;return cut(r,N,k,Math.max(mn||1,Math.ceil(20/p)));}
const PK=(r,k)=>{var o=[];for(var t=0;t<k;t++) o.push(t);for(t=k-1;t>0;t--){var j=r.int(0,t),x=o[t];o[t]=o[j];o[j]=x;}return o;};
var levels={
  bronze:{label:'Bronze',templates:[
    W(3,r=>({k:'frac',c:r.int(0,5),a:AS(r,r.pick([30,45,30,60]),r.int(3,4)),i:r.int(0,2)})),
    W(2,r=>({k:'pct',c:r.int(0,5),a:AS(r,r.pick([18,36,36]),r.int(3,4)),i:r.int(0,2)})),
    W(3,r=>{var a=AS(r,r.pick([30,45,60]),r.int(3,4)),ok=[12,24,36,40,60,72,90,120].filter(N=>a.every(x=>x*N%360===0));return ok.length?{k:'freq',c:r.int(0,5),a,N:r.pick(ok),i:r.int(0,2)}:null;}),
    W(2,r=>({k:r.pick(['big','small']),c:r.int(0,5),a:AS(r,r.pick([30,45,36]),r.int(4,5)),i:0}))
  ]},
  silver:{label:'Silver',templates:[
    W(2,r=>({k:'per',c:r.int(0,5),f:fq(r,[12,15,18,20,24,30,36,40,45,60],r.int(3,5)),i:0})),
    W(4,r=>({k:'ang',c:r.int(0,5),f:fq(r,[12,15,18,20,24,30,36,40,45,60],r.int(3,5)),i:r.int(0,2)})),
    W(2,r=>{var k=r.int(4,5);return {k:'missa',c:r.int(0,5),a:AS(r,r.pick([5,10,10,15]),k,25),i:r.int(0,k-1)};}),
    W(3,r=>{var p=r.pick([6,8,9,10,12,15,18,20,24]),k=r.int(3,4),f=cut(r,360/p,k,Math.max(2,Math.ceil(24/p))),o=PK(r,k);return f&&{k:r.pick(['tba','tbf']),c:r.int(0,5),f,per:p,j:o[0],i:o[1],m:o[2]};})
  ]},
  gold:{label:'Gold',templates:[
    W(4,r=>{var NA=r.pick([60,72,90,120,180]),NB=r.pick([24,30,36,40,45,60]),k=r.int(3,4);if(NA===NB) return null;
      var fa=cut(r,NA,k,Math.ceil(20/(360/NA))),fb=cut(r,NB,k,Math.ceil(20/(360/NB))),i=r.int(0,k-1);if(r()<0.5){var t=fa;fa=fb;fb=t;}
      var agree=(fa[i]*360/S(fa)>fb[i]*360/S(fb))===(fa[i]>fb[i]);if(agree&&r()<0.75) return null;
      return {k:r.pick(['cmpw','cmpd']),c:r.pick(CS),s:r.int(0,2),fa,fb,i};}),
    W(2,r=>{var N=r.pick([30,36,40,45,72,90,120,180]),a=cut(r,N,r.int(3,5),Math.ceil(18/(360/N))).map(x=>x*360/N);return {k:'fa',c:r.int(0,5),a,N,i:r.int(0,2)};}),
    W(2,r=>{var k=r.int(3,5),f=fq(r,[20,24,30,36,40,45,60,72,90],k,2),o=PK(r,k);return {k:r.pick(['ft','fb']),c:r.int(0,5),f,i:o[0],j:o[1]};}),
    W(2,r=>({k:'pa',c:r.int(0,5),p:cut(r,20,r.int(3,5),1).map(x=>x*5),i:r.int(0,2)}))
  ]}
};
L.register({
  id:'pie-charts',
  title:'Pie charts',
  equation:true,
  tip:'Type a number, like <kbd>96</kbd> (the ° is optional), a fraction like <kbd>1/4</kbd>, a percentage like <kbd>25%</kbd>, or a word such as <kbd>bus</kbd>.',
  instruction:{bronze:'A full pie chart is 360°. Fraction of the pie = angle ÷ 360.',
    silver:'Angle for one = 360° ÷ total frequency. Angle = frequency × angle for one.',
    gold:'A sector is a share of its own total: work out the numbers before you compare two pie charts.'},
  levels,util:{pie},
  make:z=>z&&make(z)
});
})();
