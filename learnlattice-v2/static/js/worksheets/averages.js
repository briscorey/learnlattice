/* Skill (Statistics and probability, Grades 6–8): averages. Bronze lists; silver even lists, decimals, negatives, dot
 plots, stem-and-leaf, a missing value; gold frequency tables, grouped data, combined means. Worked solutions: tiles
 coloured by value, the middle found, tables that grow an fx column. Tests: tests/worksheets-averages.test.js */
(()=>{
'use strict';
var L=typeof module!=='undefined'&&module.exports?require('./engine.js'):window.LLWS;
const M=L.MINUS,F=L.frac.F,E=L.frac.eq,ab=Math.abs,S=a=>a.reduce((x,y)=>x+y,0),srt=a=>a.slice().sort((x,y)=>x-y);
const f=x=>(x<0?M:'')+String(+ab(x).toFixed(6)),fv=a=>f(a[0]/a[1]),r1=a=>Math.round(a[0]*10/a[1])/10,ok1=a=>10%a[1]===0;
const cum=a=>{var t=0;return a.map(x=>t+=x);},LT='&lt;',cls=(c,h)=>`${c[0]} ${h?LT:'<'} ${c.v} ≤ ${c[1]}`;
const row=(c,lab,h)=>({k:'av',html:`<span class="wav-row wav-r${c}"><span class="wav-chip">${lab}</span><span class="ws-m wav-line">${h}</span></span>`});
const RT=row('o','running total','add the frequencies down the table'),vis=h=>({k:'av',html:`<div class="wav-row wav-vis">${h}</div>`}),cv=(c,t)=>`<b class="wav-v wav-r${c}">${t}</b>`,sr=t=>`<span class="wav-sr">${t}</span>`;
// tiles coloured by value; x(v,i) adds a class
const pal=l=>{var u=[...new Set(l)].sort((a,b)=>a-b);return v=>u.indexOf(v)%8;};
const tiles=(l,x,P)=>{P=P||pal(l);return `<span class="wav-tl">${l.map((v,i)=>`<i class="wav-c${P(v)}${x?x(v,i):''}">${f(v)}</i>`).join('')}</span>`;};
// dot plot: values xs, fs dots each; h(i,k) a class for column i, dot k (in order)
function dot(xs,fs,h){
  var w=34,mx=Math.max(...fs,1),H=mx*17+42,o='',k=0,W=48+(xs.length-1)*w;
  xs.forEach((x,i)=>{var X=24+i*w;o+=`<line class="wav-tk" x1="${X}" x2="${X}" y1="${H-31}" y2="${H-23}"/><text x="${X}" y="${H-6}">${f(x)}</text>`;
    for(var j=0;j<fs[i];j++,k++) o+=`<circle class="wav-dt${h?h(i,k):''}" cx="${X}" cy="${H-40-j*17}" r="7"/>`;});
  return `<svg class="wav-dp" viewBox="0 0 ${W} ${H}" style="--w:${W}px" aria-hidden="true"><line class="wav-ax" x1="8" x2="${W-8}" y1="${H-27}" y2="${H-27}"/>${o}</svg>`;
}
// stem-and-leaf: rows [stem, [leaves]]; h(k) a class for leaf k (in order)
function sl(st,h){
  var k=0;return `<span class="wav-sl" aria-hidden="true">${st.map(r=>`<span><b>${r[0]}</b><span>${r[1].map(x=>`<i class="${h?h(k++):''}">${x}</i>`).join('')}</span></span>`).join('')}<em>Key: ${st[0][0]} | ${st[0][1][0]} means ${st[0][0]}${st[0][1][0]}</em></span>`;
}
// a table of spans (it sits in the online label); h(i) a class for row i
const tab=(hd,rs,h,ft)=>`<span class="wav-tb" style="--c:${hd.length}" aria-hidden="true">${hd.map(x=>`<b>${x}</b>`).join('')}${rs.map((r,i)=>r.map(c=>`<i class="${h&&h(i)||''}">${c}</i>`).join('')).join('')}${ft?ft.map(x=>`<b class="wav-tt">${x}</b>`).join(''):''}</span>`;
const LB=[['Goals scored in {n} matches',0,6],['Ages of {n} children at a party',7,14],['Quiz marks out of 20 for {n} students',4,20],['Pets owned by {n} families',0,5],
  ['Shoe sizes of {n} students',3,10],['Heights of {n} plants in cm',12,40],['Minutes {n} students spent reading',10,60],['{n} numbers',1,20],['Midday temperatures in °C on {n} days',-8,9]];
const DP=[['the number of pets owned by {n} students','pets'],['the number of goals scored in {n} matches','goals'],['the number of brothers and sisters of {n} students','siblings'],['how many books {n} students read last month','books'],['the shoe sizes of {n} students','size']];
const GR=[['times, t minutes, that {N} students took to get to school','t'],['heights, h cm, of {N} seedlings','h'],['masses, m kg, of {N} parcels','m'],['lengths, l cm, of {N} fish','l']];
function stats(l){var s=srt(l),n=l.length,c={},mo,best=0;l.forEach(v=>{c[v]=(c[v]||0)+1;});for(var v in c) if(c[v]>best){best=c[v];mo=+v;}
  var uniq=Object.keys(c).filter(v=>c[v]===best).length===1;
  return {s,n,sum:S(l),mean:F(S(l),n),median:n%2?F(s[(n-1)/2]):F(s[n/2-1]+s[n/2],2),mode:uniq&&best>1?F(mo):null,range:F(s[n-1]-s[0]),best};}
function make(z){
  var q={k:z.k,m:z.m,z},A,R=0,txt,html,st=[],m=z.m,lead,data,ask,pic='';
  const fin=h=>st.push({k:'av',html:`<span class="wav-row wav-fin"><span class="ws-m">${h}</span></span>`});
  const set=(a,b,c,p)=>{lead=a;data=b;ask=c;pic=p||'';};
  if(z.l){ // one list of values, shown as a list, a dot plot, a stem-and-leaf diagram or a frequency table
    var l=z.l,T=stats(l),s=T.s,n=T.n,P=pal(l),xs=z.xs,fs=z.fs,src=z.src;q.T=T;
    A=T[m];if(!A) return null;if(m==='mean'&&!ok1(A)){if(src!=='ft') return null;R=1;}
    if(src==='l'){var lb=LB[z.c];set(`${lb[0].replace('{n}',n)}: ${l.map(f).join(', ')}.`,'',`Find the ${m}.`);}
    else if(src==='dp'){var d=DP[z.c];set(`The dot plot shows ${d[0].replace('{n}',n)}.`,`Values ${xs.map(f).join(', ')} have ${fs.join(', ')} dots.`,`Find the ${m}.`,dot(xs,fs));}
    else if(src==='sl'){set(`The stem-and-leaf diagram shows the scores of ${n} players.`,`Key: ${z.st[0][0]} | ${z.st[0][1][0]} means ${z.st[0][0]}${z.st[0][1][0]}. Stems and leaves: ${z.st.map(r=>r[0]+' | '+r[1].join(' ')).join('; ')}.`,`Find the ${m}.`,sl(z.st));}
    else{var d2=DP[z.c];set(`The table shows ${d2[0].replace('{n}',n)}.`,`Values ${xs.join(', ')} have frequencies ${fs.join(', ')}.`,`Work out the ${m}.${R?' Round to 1 decimal place if you need to.':''}`,tab([d2[1],'frequency'],xs.map((x,i)=>[x,fs[i]])));}
    var mid=n%2?[(n-1)/2]:[n/2-1,n/2],hl=(v,i)=>mid.indexOf(i)>=0?' wav-hl':'';
    if(m==='mean'){
      if(src==='ft'||src==='dp'){var fx=xs.map((x,i)=>x*fs[i]);
        st.push(row('a','× each','value × frequency'),vis(tab([DP[z.c][1],'f','f × x'],xs.map((x,i)=>[x,fs[i],fx[i]]),null,['total',n,T.sum])),
          row('s','total',`${fx.join(' + ')} = ${T.sum}`));}
      else st.push(vis(tiles(l,null,P)),row('s','total',`${l.map((v,i)=>i&&v<0?'('+f(v)+')':f(v)).join(' + ')} = ${f(T.sum)}`));
      st.push(row('d','÷ '+n,dv(T.sum,n,A,R)));
    } else if(m==='median'){
      var pos=n%2?`value number ${(n+1)/2}`:`halfway between values ${n/2} and ${n/2+1}`;
      if(src==='l') st.push(row('o','in order',`${n} values, smallest first`),vis(tiles(s,hl,P)));
      else if(src==='dp') st.push(row('o','count','count the dots from the left'),vis(dot(xs,fs,(i,k)=>mid.indexOf(k)>=0?' wav-hl':'')));
      else if(src==='sl') st.push(row('o','count','the leaves are in order: count from the top'),vis(sl(z.st,k=>mid.indexOf(k)>=0?'wav-hl':'')));
      else{var cf=cum(fs),hit=i=>mid.some(p=>p<cf[i]&&p>=cf[i]-fs[i]);st.push(RT,vis(tab([DP[z.c][1],'f','running total'],xs.map((x,i)=>[x,fs[i],cf[i]]),i=>hit(i)?'wav-hl':'')));}
      st.push(row('m','middle',`(${n} + 1) ÷ 2 = ${f((n+1)/2)}, so the median is ${pos}`));
      if(n%2===0) st.push(row('d','halfway',`(${f(s[n/2-1])} + ${f(s[n/2])}) ÷ 2 = ${fv(A)}`));
    } else if(m==='mode'){
      var mv=A[0];
      if(src==='l') st.push(row('o','group','equal values together'),vis(tiles(s,v=>v===mv?' wav-hl':'',P)));
      else if(src==='dp') st.push(row('o','tallest','the tallest column'),vis(dot(xs,fs,i=>xs[i]===mv?' wav-hl':'')));
      else if(src==='sl') st.push(row('o','repeats','the leaf that repeats most'),vis(sl(z.st,k=>s[k]===mv?'wav-hl':'')));
      else st.push(row('o','highest f',`the highest frequency is ${T.best}`),vis(tab([DP[z.c][1],'frequency'],xs.map((x,i)=>[x,fs[i]]),i=>xs[i]===mv?'wav-hl':'')));
      st.push(row('m','most often',`${f(mv)} appears ${T.best} times, more than any other`));
    } else {
      var lo=s[0],hi=s[n-1];
      if(src==='l') st.push(vis(tiles(s,(v,i)=>i===0?' wav-lo':i===n-1?' wav-hi':'',P)));
      else if(src==='dp') st.push(vis(dot(xs,fs,i=>xs[i]===lo?' wav-lo':xs[i]===hi?' wav-hi':'')));
      else if(src==='sl') st.push(vis(sl(z.st,k=>k===0?'wav-lo':k===n-1?'wav-hi':'')));
      st.push(row('m','ends',`smallest ${cv('lo',f(lo))}, largest ${cv('hi',f(hi))}`),row('d','subtract',`${f(hi)} − ${lo<0?'('+f(lo)+')':f(lo)} = ${fv(A)}`));
    }
  } else if(z.k==='miss'){
    var g=z.g,N=g.length+1,tot=z.mn*N;A=F(tot-S(g));if(A[0]<0) return null;
    set(`The mean of ${N} numbers is ${z.mn}. ${['Three','Four','Five'][N-4]} of the numbers are ${g.slice(0,-1).join(', ')} and ${g[g.length-1]}.`,'',`Find the other number.`);
    st.push(row('s','total',`mean × how many: ${z.mn} × ${N} = ${tot}`),row('a','known',`${g.join(' + ')} = ${S(g)}`),row('d','missing',`${tot} − ${S(g)} = ${fv(A)}`),
      vis(tiles(g.concat(A[0]),(v,i)=>i===N-1?' wav-hl':'')));
  } else if(z.k==='add'){
    A=F(z.m2*(z.n+1)-z.m1*z.n);if(A[0]<=0) return null;
    set(`The mean of ${z.n} numbers is ${z.m1}. One more number is added and the mean of all ${z.n+1} numbers is ${z.m2}.`,'',`What number was added?`);
    st.push(row('s','before',`total of ${z.n}: ${z.m1} × ${z.n} = ${z.m1*z.n}`),row('a','after',`total of ${z.n+1}: ${z.m2} × ${z.n+1} = ${z.m2*(z.n+1)}`),row('d','difference',`${z.m2*(z.n+1)} − ${z.m1*z.n} = ${fv(A)}`));
  } else if(z.k==='comb'){
    var t1=z.a*z.x,t2=z.b*z.y;A=F(t1+t2,z.a+z.b);R=!ok1(A);
    set(`Class A has ${z.a} students with a mean score of ${z.x}. Class B has ${z.b} students with a mean score of ${z.y}.`,'',`Work out the mean score of all ${z.a+z.b} students.${R?' Round to 1 decimal place.':''}`);
    st.push(row('s','totals',`A: ${z.a} × ${z.x} = ${t1}; B: ${z.b} × ${z.y} = ${t2}`),row('a','together',`${t1} + ${t2} = ${t1+t2} for ${z.a} + ${z.b} = ${z.a+z.b} students`),
      row('d','÷ '+(z.a+z.b),dv(t1+t2,z.a+z.b,A,R)));
  } else { // grouped: gm estimated mean, gc modal class, gd class with the median
    var gr=GR[z.c],v=gr[1],C=z.lo.map(x=>({0:x,1:x+z.w,v})),fs2=z.fs,N2=S(fs2),mp=C.map(c=>(c[0]+c[1])/2),fm=mp.map((x,i)=>x*fs2[i]),hd=[`${v}`,'frequency'];
    var rows=C.map((c,i)=>[cls(c,1),fs2[i]]),tx=C.map((c,i)=>`${cls(c)}: ${fs2[i]}`).join('; ');q.C=C;
    var mx=Math.max(...fs2),mi=fs2.indexOf(mx);
    if(z.k==='gc'&&fs2.filter(x=>x===mx).length>1) return null;
    var cf2=cum(fs2),pp=(N2+1)/2,di=cf2.findIndex(x=>x>=pp);
    if(z.k==='gd'&&(N2%2===0&&di>0&&cf2[di-1]===N2/2||di===mi&&z.f)) return null;
    set(`The table shows the ${gr[0].replace('{N}',N2)}.`,tx+'.',z.k==='gm'?`Work out an estimate of the mean. Round to 1 decimal place if you need to.`:z.k==='gc'?'Write down the modal class.':'Which class contains the median?',tab(hd,rows));
    if(z.k==='gm'){A=F(S(fm)*2,N2*2);R=!ok1(A);
      st.push(row('a','midpoints','use the middle of each class'),vis(tab([v,'f','midpoint','f × midpoint'],C.map((c,i)=>[cls(c,1),fs2[i],f(mp[i]),f(fm[i])]),null,['total',N2,'',f(S(fm))])),
        row('d','÷ '+N2,dv(S(fm),N2,A,R)),row('m','estimate','an estimate: we do not know the real values'));}
    else if(z.k==='gc'){A=C[mi];st.push(row('o','highest f',`the highest frequency is ${mx}`),vis(tab(hd,rows,i=>i===mi?'wav-hl':'')));}
    else{A=C[di];st.push(RT,vis(tab([v,'f','running total'],C.map((c,i)=>[cls(c,1),fs2[i],cf2[i]]),i=>i===di?'wav-hl':'')),
      row('m','middle',`(${N2} + 1) ÷ 2 = ${f(pp)}: the median is where the running total first reaches ${f(pp)}`));}
    q.cl=z.k!=='gm';
  }
  var at=q.cl?cls(A):R?r1(A).toFixed(1):fv(A),ah=q.cl?cls(A,1):at;
  fin(`${m||(z.k==='gm'?'estimated mean':z.k==='gc'?'modal class':z.k==='gd'?'median class':z.k==='miss'||z.k==='add'?'the number':'mean')} = ${cv('a',ah)}`);
  txt=[lead,data,ask].filter(x=>x).join(' ');
  html=`<span class="ws-m wav-q">${lead.replace(/</g,LT)}${pic?`<span class="wav-pic">${pic}</span>`:' '}${data?sr(data.replace(/</g,LT)):''}<b class="wav-ask">${ask}</b></span><span class="wav-al">Answer</span>`;
  Object.assign(q,{answer:A,R,text:txt,html,equation:true,steps:st,answerText:at,answerHtml:`<span class="ws-m wav-a">${ah}</span>`});
  q.check=input=>check(q,input);
  return q;
}
const dv=(t,n,A,R)=>`${f(t)} ÷ ${n} = ${R?(A[0]/A[1]).toFixed(3)+'… = <b>'+r1(A).toFixed(1)+'</b> (1 d.p.)':fv(A)}`;
const no=(kind,feedback)=>({correct:false,kind,feedback}),yes={correct:true,feedback:'Correct!'};
function clean(s){
  s=String(s==null?'':s).toLowerCase().replace(/[−–—﹣－]/g,'-').replace(/\b(minus|negative) ?/g,'-').replace(/≤|=<|<=/g,'≤').trim();
  if(/^[a-z ]*=[^=<≤]*$/.test(s)) s=s.replace(/^[a-z ]*=/,'').trim();
  return s.replace(/\s*(°\s*c?|c|cm|kg|minutes?|mins?|goals?|marks?|pets?|years?( old)?|siblings?|books?|points?)\.?$/,'').trim();
}
function check(q,s0){
  var s=clean(s0);if(!s) return no('parse','Type your answer first.');
  if(q.cl){ // a class: two numbers in any common form: 10 < t ≤ 20, 10-20, 10 to 20
    var nums=(s.match(/\d+(\.\d+)?/g)||[]).map(Number),A=q.answer,C=q.C;
    if(nums.length===2&&nums[0]===A[0]&&nums[1]===A[1]) return yes;
    if(nums.length!==2) return nums.length===1?no('wrong',(q.k==='gc'&&q.z.fs.includes(nums[0])?'That is a frequency. ':'')+'Give the whole class, like 10-20.'):no('parse','Write the class with its two ends, like 10 < t ≤ 20 or 10-20.');
    var j=C.findIndex(c=>c[0]===nums[0]&&c[1]===nums[1]);if(j<0) return no('wrong','That is not a class in the table.');
    if(q.k==='gc') return no('wrong','The modal class has the highest frequency.');
    var mi=q.z.fs.indexOf(Math.max(...q.z.fs));
    return no('wrong',(j===mi?'That is the modal class (the highest frequency). ':'')+`Add the frequencies down the table until you reach position (${S(q.z.fs)} + 1) ÷ 2.`);
  }
  if(/^\d*,\d+$/.test(s)) return no('parse','Use a decimal point, not a comma.');
  var r=L.readNumber(s);if(r.err) return no('parse',r.err);
  var x=r.n,A2=q.answer,v=x[0]/x[1],want=A2[0]/A2[1];
  if(E(x,A2)) return yes;
  if(q.R){var dp=(s.split('.')[1]||'').length;
    if(r.d&&dp===1&&ab(v-r1(A2))<1e-9) return yes;
    if(r.d&&dp>1&&ab(v-want)<0.005) return yes;
    if(r.d&&dp===1&&ab(v-want)<0.1) return no('round',`Nearly: ${want.toFixed(3)}… rounds to ${r1(A2).toFixed(1)}. Check the second decimal place.`);
  }
  var d=diag(q,v);
  return q.R&&!r.d&&x[1]===1&&ab(v-want)<1&&/^Add/.test(d)?no('round','Close. Give the answer to 1 decimal place.'):no('wrong',d);
}
const eq=(a,b)=>ab(a-b)<1e-9;
function diag(q,x){
  var k=q.k,z=q.z,m=q.m,T=q.T,want=q.answer[0]/q.answer[1];
  if(z.l){var n=T.n,s=T.s,l=z.l,xs=z.xs,fs=z.fs,src=z.src,tab2=src==='ft'||src==='dp';
    if(x===-want&&m==='range') return 'Range = largest − smallest, never negative.';
    if(m==='mean'){
      if(eq(x,T.sum)) return `That is the total. Now divide by ${n}.`;
      if(tab2&&eq(x,S(xs)/xs.length)) return 'Multiply each value by its frequency (its number of dots), then add.';
      if(tab2&&eq(x,T.sum/xs.length)) return `Divide by the total frequency, ${n}, not the number of rows.`;
      if(tab2&&eq(x,n/xs.length)) return 'Multiply each value by its frequency first.';
      if(eq(x,T.sum/(n-1))||eq(x,T.sum/(n+1))) return `Count the values again: there are ${n}.`;
      if(eq(x,T.median[0]/T.median[1])) return 'That is the median. The mean is the total ÷ how many.';
      return `Add all ${n} values, then divide by ${n}.`;}
    if(m==='median'){
      if(src==='l'&&(n%2?x===l[(n-1)/2]:eq(x,(l[n/2-1]+l[n/2])/2))) return 'Put the numbers in order first, then find the middle.';
      if(n%2===0&&(x===s[n/2-1]||x===s[n/2])) return `The median is halfway between the two middle values, ${f(s[n/2-1])} and ${f(s[n/2])}.`;
      if(eq(x,(n+1)/2)) return `${f((n+1)/2)} is the position. Find the value there.`;
      if(tab2&&xs.length%2&&x===xs[(xs.length-1)/2]) return `Each value counts as many times as its frequency: count through all ${n}.`;
      return `Put the values in order and find position (${n} + 1) ÷ 2.`;}
    if(m==='mode'){
      if(x===T.best) return `${T.best} is how many times. The mode is the value.`;
      if(x===s[n-1]) return 'The mode is the most common value, not the largest.';
      return 'The mode is the most common value.';}
    if(x===s[n-1]) return 'That is the largest value. Range = largest − smallest.';
    if(s[0]<0&&x===s[n-1]+s[0]) return `Subtracting a negative: ${f(s[n-1])} − (${f(s[0])}) = ${f(s[n-1])} + ${f(-s[0])}.`;
    if(src==='l'&&x===ab(l[n-1]-l[0])) return 'Use the smallest and largest, not the first and last.';
  return 'Range = largest − smallest.';
  }
  if(k==='miss'){var N=z.g.length+1;
    if(x===z.mn*N) return `That is the total. Take away the numbers you know.`;
    if(x===z.mn) return 'That is the mean. Find the total first.';
    if(x===z.mn*(N-1)-S(z.g)) return `There are ${N} numbers: the total is ${z.mn} × ${N}.`;
    return `Total = ${z.mn} × ${N}. Take away the numbers you know.`;}
  if(k==='add'){
    if(x===z.m2-z.m1) return 'That is the change in the mean. Use totals.';
        if(x===(z.m2-z.m1)*z.n) return `The new total is ${z.m2} × ${z.n+1}.`;
    return `Total after (${z.m2} × ${z.n+1}) − total before (${z.m1} × ${z.n}).`;}
  if(k==='comb'){
    return (eq(x,(z.x+z.y)/2)?'The classes differ in size. ':'')+'Add the class totals (students × mean), then divide by all the students.';}
  var C=q.C,fs2=z.fs,N2=S(fs2),mp=C.map(c=>(c[0]+c[1])/2),fm=S(mp.map((v,i)=>v*fs2[i]));
  if(eq(x,fm)||eq(x,fm/C.length)) return `Divide the total by the total frequency, ${N2}.`;
  if(eq(x,S(C.map((c,i)=>c[1]*fs2[i]))/N2)||eq(x,S(C.map((c,i)=>c[0]*fs2[i]))/N2)) return 'Use the midpoint of each class, not its end.';
    return 'Add up midpoint × frequency, then divide by the total frequency.';
}
// levels
const W=(w,mk)=>({w,make:mk});
function list(r,c,n){var lb=LB[c],l=[];for(var i=0;i<n;i++) l.push(r.int(lb[1],lb[2]));return l;}
const LV=r=>{var c=r.int(0,7),n=r.int(5,8);return {c,l:list(r,c,n)};};
function ft(r,c,lo,k,fl,fh){var xs=[],fs=[],l=[];for(var i=0;i<k;i++){xs.push(lo+i);fs.push(r.int(fl,fh));for(var j=0;j<fs[i];j++) l.push(lo+i);}return {c,xs,fs,l};}
function stem(r){var a=r.int(1,6),k=r.int(3,4),st=[],l=[];for(var i=0;i<k;i++){var lv=[],m=r.int(i&&i<k-1?3:1,5);for(var j=0;j<m;j++) lv.push(r.int(0,9));lv.sort((x,y)=>x-y);st.push([a+i,lv]);lv.forEach(v=>l.push((a+i)*10+v));}
  return {st,l};}
const G=(m,src,o)=>o&&Object.assign(o,{k:m,m,src}),PK=['mean','median','mode','range'];
var levels={
  bronze:{label:'Bronze',templates:[
    W(3,r=>{var o=LV(r);return S(o.l)%o.l.length?null:G('mean','l',o);}),
    W(3,r=>{var c=r.int(0,7);return G('median','l',{c,l:list(r,c,r.pick([5,7,9]))});}),
    W(2,r=>{var o=LV(r);o.l.push(o.l[r.int(0,o.l.length-1)]);return G('mode','l',o);}),
    W(2,r=>G('range','l',LV(r)))
  ]},
  silver:{label:'Silver',templates:[
    W(2,r=>{var c=r.int(0,8);return G('median','l',{c,l:list(r,c,r.pick([6,8,10]))});}),
    W(2,r=>{var c=r.int(0,8),o={c,l:list(r,c,r.pick([4,5,6,8]))},T=stats(o.l);return T.mean[1]>1||c===8?G('mean','l',o):null;}),
    W(1,r=>G('range','l',{c:8,l:list(r,8,r.int(5,7))})),
    W(3,r=>{var c=r.int(0,3),o=ft(r,c,c===3?0:r.int(0,1),r.int(5,6),0,6),m=r.pick(PK);return o.l.length>=10&&o.l.length<=26?G(m,'dp',o):null;}),
    W(2,r=>{var o=stem(r),m=r.pick(['median','median','range','mode']);return o&&o.l.length>=9&&o.l.length<=15?G(m,'sl',o):null;}),
    W(2,r=>{var N=r.int(4,6),mn=r.int(5,15),g=[];for(var i=0;i<N-1;i++) g.push(r.int(Math.max(1,mn-6),mn+6));return {k:'miss',mn,g};})
  ]},
  gold:{label:'Gold',templates:[
    W(5,r=>{var c=r.int(0,4);return G(r.pick(PK.concat('mean','mean')),'ft',ft(r,c,c===4?r.int(3,5):r.int(0,1),r.int(5,6),1,12));}),
    W(3,r=>{var w=r.pick([5,10,10,20]),k=r.int(4,5),b=w*r.int(0,2),lo=[],fs=[];for(var i=0;i<k;i++){lo.push(b+i*w);fs.push(r.int(2,15));}return {k:r.pick(['gm','gm','gc','gd']),c:r.int(0,3),w,lo,fs,f:r()<0.5};}),
    W(1,r=>{var n=r.int(3,7),m1=r.int(4,15),m2=m1+r.pick([-2,-1,1,2,3]);return {k:'add',n,m1,m2};}),
    W(1,r=>{var a=r.pick([10,12,15,20,25]),b=r.pick([10,12,15,20,30]),x=r.int(10,20),y=x+r.int(1,6);return a===b?null:{k:'comb',a,b,x,y};})
  ]}
};
L.register({
  id:'averages',
  title:'Mean, median, mode and range',
  equation:true,
  tip:'Type a number, like <kbd>7</kbd> or <kbd>6.5</kbd> (units are optional). For a class, type <kbd>10-20</kbd> or <kbd>10 &lt; t ≤ 20</kbd>.',
  instruction:{bronze:'Mean = total ÷ how many. Median = the middle, in order. Mode = most common.',
    silver:'Count every dot or leaf. With an even number of values the median is halfway between the middle two.',
    gold:'In a table each value counts as often as its frequency. Grouped data: use midpoints, so the mean is an estimate.'},
  levels,util:{stats,dot,sl},
  make:z=>z&&make(z)
});
})();
