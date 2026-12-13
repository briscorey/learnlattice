/* Skill (Statistics and probability, Grades 6–9): two-way tables and Venn diagrams. Bronze complete a table (row and
 column totals) and read it; silver build a table from a description, two-set Venn diagrams from totals; gold
 probabilities (and "given that") from tables and Venn diagrams as fractions in simplest form, a table that takes two
 steps. Every gap is filled by code, line by line. Tests: tests/worksheets-two-way-tables.test.js */
(()=>{
'use strict';
var L=typeof module!=='undefined'&&module.exports?require('./engine.js'):window.LLWS;
const F=L.frac.F,E=L.frac.eq,S=a=>a.reduce((x,y)=>x+y,0),ft=a=>a[0]+(a[1]>1?'/'+a[1]:''),cap=s=>s[0].toUpperCase()+s.slice(1);
const lst=(a,o)=>a.length>1?a.slice(0,-1).join(', ')+` ${o||'and'} `+a[a.length-1]:a[0];
const fq=(k,n)=>`${k}/${n}${F(k,n)[1]!==n?' = '+ft(F(k,n)):''}`;
const row=(c,lab,h)=>({k:'pr',html:`<span class="wtw-row wtw-r${c}"><span class="wtw-chip">${lab}</span><span class="ws-m wtw-line">${h}</span></span>`});
const vis=h=>({k:'pr',html:`<div class="wtw-row wtw-vis">${h}</div>`}),sr=t=>`<span class="wtw-sr">${t}</span>`;
// two-way table contexts: [lead(columns), rows [header, noun, is, are], columns [header, singular, plural]]
const gr=a=>[`Grade ${a}`,`Grade ${a} students`,`is in Grade ${a}`,`are in Grade ${a}`],cl=k=>[`Class ${k}`,`students in ${k}`,`is in ${k}`,`are in ${k}`];
const lw=c=>lst(c.map(x=>x[0].toLowerCase()),'or');
const TC=[
  [c=>`Students in Grades 6 and 7 each chose one after-school club: ${lw(c)}.`,[gr(6),gr(7)],[['Art','chose art club'],['Chess','chose chess club'],['Drama','chose drama club'],['Coding','chose coding club']]],
  [c=>`Students in Grades 7 and 8 each chose one lunch: ${lw(c)}.`,[gr(7),gr(8)],[['Pasta','chose pasta'],['Salad','chose salad'],['Soup','chose soup'],['Curry','chose curry']]],
  [c=>`Students in classes 8A and 8B said how they travel to school: ${lw(c)}.`,[cl('8A'),cl('8B')],[['Walk','walks to school','walk to school'],['Bus','comes by bus','come by bus'],['Car','comes by car','come by car'],['Bike','cycles to school','cycle to school']]],
  [()=>'Students in Grades 6 and 7 were asked whether they have a pet.',[gr(6),gr(7)],[['Pet','has a pet','have a pet'],['No pet','does not have a pet','do not have a pet']]],
  [c=>`Students in Grades 8 and 9 each chose one sport: ${lw(c)}.`,[gr(8),gr(9)],[['Football','chose football'],['Basketball','chose basketball'],['Swimming','chose swimming'],['Tennis','chose tennis']]],
  [()=>'Students in Grades 6 and 7 were asked whether they play a musical instrument.',[gr(6),gr(7)],[['Plays','plays an instrument','play an instrument'],['Does not play','does not play an instrument','do not play an instrument']]]
];
// two rows of cells -> the full table with a Total column and a Total row
function grid(M){var G=M.map(r=>r.concat(S(r)));G.push(G[0].map((v,c)=>v+G[1][c]));return G;}
// every row and column: [parts, total, name]
function lines(C){var o=[],r,c;for(r=0;r<3;r++){var a=[];for(c=0;c<C;c++) a.push([r,c]);o.push([a,[r,C],'r'+r]);}
  for(c=0;c<=C;c++) o.push([[[0,c],[1,c]],[2,c],'c'+c]);return o;}
// fill the gaps, a line with one gap at a time: [{k, n: round, l: line}] in order, or null if it gets stuck
function solve(G,gap){var C=G[0].length-1,u={},o=[],n=0;gap.forEach(k=>u[k]=1);
  while(o.length<gap.length){n++;var got=[];
    lines(C).forEach(l=>{var m=l[0].concat([l[1]]).filter(k=>u[k]);if(m.length===1&&!got.some(g=>g.k+''===m[0]+'')) got.push({k:m[0],n,l});});
    if(!got.length) return null;got.forEach(g=>{delete u[g.k];o.push(g);});}
  return o;}
// the table: gap(r, c) -> a label for a gap (or null), hl(r, c) the cells that count, dn(r, c) the group chosen from
function tab(rows,cols,G,gap,hl,dn){var C=cols.length,h=`<b></b>${cols.map(x=>`<b class="wtw-ch">${x[0]}</b>`).join('')}<b class="wtw-ch wtw-tc">Total</b>`;
  for(var r=0;r<3;r++){h+=`<b class="wtw-rh${r>1?' wtw-tc':''}">${r<2?rows[r][0]:'Total'}</b>`;
    for(var c=0;c<=C;c++){var g=gap?gap(r,c):null,k=[r>1||c===C?'wtw-t':'',g!=null?'wtw-gap':'',hl&&hl(r,c)?'wtw-hl':'',dn&&dn(r,c)?'wtw-dn':''].filter(x=>x).join(' ');
      h+=`<i${k?` class="${k}"`:''}>${g!=null?g:G[r][c]}</i>`;}}
  return `<span class="wtw-tab" style="--c:${C+2}" aria-hidden="true">${h}</span>`;}
// Venn contexts: [verb, verb with he/she, set A, set B]
const VC=[['play','plays','football','tennis'],['have','has','a cat','a dog'],['study','studies','French','Spanish'],['play','plays','the piano','the guitar'],['like','likes','apples','bananas'],['go to','goes to','chess club','drama club']];
const hd=s=>cap(s.replace(/^(a|the) /,'')),VR={a:'a',b:'b',i:'i',n:'n',A:'ai',B:'bi',N:'aibn',ab:'ab',or:'aib',nA:'bn',nB:'an'};
const VP={a:[76,84],i:[130,84],b:[184,84],n:[234,132]};
// two overlapping sets: s(region) the text in each region ('' for none), hl(region) ringed
function venn(x,s,hl){var c=VC[x];
  return `<svg class="wtw-venn" viewBox="0 0 260 150" aria-hidden="true"><rect class="wtw-u" x="2" y="2" width="256" height="146" rx="10"/><circle class="wtw-A" cx="104" cy="80" r="54"/><circle class="wtw-B" cx="156" cy="80" r="54"/><text class="wtw-la" x="66" y="19">${hd(c[2])}</text><text class="wtw-lb" x="194" y="19">${hd(c[3])}</text>`+
    'aibn'.split('').map(k=>{var t=s(k),p=VP[k];return t===''?'':`<g class="wtw-n wtw-v${k}${hl&&hl(k)?' wtw-hl':''}"><circle cx="${p[0]}" cy="${p[1]-5}" r="14"/><text x="${p[0]}" y="${p[1]}">${t}</text></g>`;}).join('')+'</svg>';}
function make(z){
  var q={k:z.k,z},A,I=1,st=[],lead,data='',ask,pic='',wr=[],gh,num,den;
  const P=(nk,dk,h)=>{num=nk;den=dk;A=F(num,den);I=0;st.push(row('a','P',fq(num,den)));};
  if(z.t){
    var T=TC[z.t.x],cols=z.t.ci.map(i=>T[2][i]),rows=T[1],C=cols.length,G=grid(z.t.M),N=G[2][C],at=(r,c)=>(k=>k[0]===r&&k[1]===c),hc=(i,j)=>((r,c)=>r===i&&c===j);
    const rn=r=>rows[r][1],cp=c=>cols[c][2]||cols[c][1],tt=(g,h,d)=>tab(rows,cols,G,g,h,d),
      hm=(r,c)=>`How many ${r<2?rn(r):'students'}${c<C?' '+cp(c):r<2?' are there':' are there altogether'}?`,
      dt=g=>'The table reads: '+[0,1,2].map(r=>(r<2?rows[r][0]:'Total')+': '+cols.map((x,c)=>x[0]+' '+(g&&g(r,c)||G[r][c])).join(', ')+', total '+(g&&g(r,C)||G[r][C])).join('; ')+'.',
      ln=id=>id[0]==='r'?(+id[1]<2?rows[+id[1]][0]:'Total row'):(+id[1]<C?cols[+id[1]][0]:'Total column'),
      V=k=>G[k[0]][k[1]],
      sstep=(g,lab)=>{var k=g.k,l=g.l,isT=k+''===l[1]+'';
        return row('s',ln(l[2]),`${lab?lab+' = ':''}${isT?l[0].map(V).join(' + '):[V(l[1])].concat(l[0].filter(p=>p+''!==k+'').map(V)).join(' − ')} = <b>${V(k)}</b>`);};
    if(z.k==='fill'||z.k==='three'){
      var gs=z.gap,gi=(r,c)=>{var i=gs.findIndex(at(r,c));return i<0?null:'ABC'[i];},s=solve(G,gs),tg=gs[z.q],lb='ABC'[z.q];if(!s) return null;
      lead=T[0](cols)+' The two-way table shows the results, with some numbers missing.';pic=tt(gi);data=dt(gi);ask=`What number goes in box ${lb}?`;
      s.forEach(g=>st.push(sstep(g,gi(g.k[0],g.k[1]))));st.push(vis(tt(null,hc(tg[0],tg[1]))));A=[V(tg),1];
      gh=z.k==='fill'?`Find the row or column with box ${lb}: its numbers add up to its total.`:`Box ${lb} is not the only gap in its row or column. Fill another box first.`;
    } else if(z.k==='read'){
      var k=z.ask;lead=T[0](cols)+' The two-way table shows the results.';pic=tt();data=dt();ask=hm(k[0],k[1]);A=[V(k),1];
      var w=`the ${k[0]<2?rows[k[0]][0]:'Total'} row and the ${k[1]<C?cols[k[1]][0]:'Total'} column`;
      st.push(vis(tt(null,hc(k[0],k[1]))),row('a','read',`${w} meet at ${A[0]}`));gh=`Find ${w}: read the number where they meet.`;
      if(k[0]<2&&k[1]<C) wr.push([G[k[0]][C],'That is a total. Read the cell where the row and the column meet.'],[G[2][k[1]],'That is a total. Read the cell where the row and the column meet.']);
    } else if(z.k==='build'){
      var gb=z.gap,ig=(r,c)=>gb.some(at(r,c)),sb=solve(G,gb),tb=z.ask,se=[];if(!sb) return null;
      if(!ig(2,C)) se.push(`There are ${N} students altogether.`);
      [0,1].forEach(r=>{if(!ig(r,C)) se.push(`${G[r][C]} of the students ${rows[r][3]}.`);});
      cols.forEach((x,c)=>{if(!ig(2,c)) se.push(`${G[2][c]} of the students ${cp(c)}.`);});
      [0,1].forEach(r=>cols.forEach((x,c)=>{if(!ig(r,c)) se.push(`${G[r][c]} of the ${rn(r)} ${cp(c)}.`);}));
      lead=T[0](cols)+' '+se.join(' ');ask=hm(tb[0],tb[1]);A=[V(tb),1];
      pic=tt((r,c)=>ig(r,c)?(r===tb[0]&&c===tb[1]?'?':''):null);
      st.push(row('o','draw','put the numbers you know in a two-way table'));
      for(var g of sb){st.push(sstep(g));if(g.k+''===tb+'') break;}
      st.push(vis(tt(null,hc(tb[0],tb[1]))));gh='Draw the table and put in the numbers you know. Then fill a row or column that has one gap.';
    } else { // tp: a probability from the table
      var r=z.r,c=z.c,e=z.e,K={j:[[r,c],[2,C]],r:[[r,C],[2,C]],c:[[2,c],[2,C]],cr:[[r,c],[r,C]],cc:[[r,c],[2,c]]}[e],nk=K[0],dk=K[1],rs=rows[r][2],cs=cols[c][1];
      lead=T[0](cols)+' The two-way table shows the results. One of these students is chosen at random.';pic=tt();data=dt();
      ask=e==='cr'?`Given that the student ${rs}, what is the probability that they ${cp(c)}?`:e==='cc'?`Given that the student ${cs}, what is the probability that they ${rows[r][3]}?`:
        `What is the probability that the student ${e==='j'?rs+' and '+cs:e==='r'?rs:cs}?`;
      var gw=e==='cr'?rn(r):'students who '+cp(c);
      st.push(row('o',e[1]?'given':'total',e[1]?`choose only from the ${V(dk)} ${gw}: the bottom is ${V(dk)}`:`choose from all ${N} students: the bottom is ${N}`),
        row('s','fit',`${V(nk)} of them fit: the top is ${V(nk)}`),vis(tt(null,hc(nk[0],nk[1]),hc(dk[0],dk[1]))));
      P(V(nk),V(dk));
      if(e[1]) wr.push([F(V(nk),N),`"Given that" means you choose only from the ${V(dk)} ${gw}, not from everyone.`],[F(V(nk),e==='cr'?G[2][c]:G[r][C]),'Read the "given that" part again: that group goes on the bottom.']);
      if(e==='j') wr.push([F(V(nk),G[r][C]),`The student is chosen from everyone, so the bottom is ${N}.`],[F(V(nk),G[2][c]),`The student is chosen from everyone, so the bottom is ${N}.`]);
    }
  } else {
    var v=z.v,vc=VC[v.x],a=vc[2],b=vc[3],cn=k=>S(VR[k].split('').map(x=>v[x])),M=cn('N'),u=vc[0],
      vp=(sg,k)=>{var w=sg?vc[1]:u,no=(sg?'does not ':'do not ')+u;return {a:`${w} ${a} but not ${b}`,b:`${w} ${b} but not ${a}`,i:`${w} both ${a} and ${b}`,n:`${w} neither ${a} nor ${b}`,ab:`${w} exactly one of ${a} and ${b}`,A:`${w} ${a}`,B:`${w} ${b}`,nA:`${no} ${a}`,nB:`${no} ${b}`,or:`${w} ${a} or ${b} or both`,N:'are in the group altogether'}[k];},
      full=h=>venn(v.x,k=>v[k],h),RN={a:hd(a)+' only',i:'both',b:hd(b)+' only',n:'neither'},
      vdt=()=>`The Venn diagram shows: ${hd(a)} only ${v.a}, both ${v.i}, ${hd(b)} only ${v.b}, neither ${v.n}.`,
      given=t=>`In a group of ${M} students, ${cn('A')} ${u} ${a}, ${cn('B')} ${u} ${b} and ${t?v.n+' '+(v.n>1?u:vc[1])+' neither':v.i+' '+u+' both'}.`,
      fill=()=>st.push(row('o','both',`${v.i} ${u} both: they go in the overlap`),row('s',RN.a,`${cn('A')} − ${v.i} = ${v.a}`),row('s',RN.b,`${cn('B')} − ${v.i} = ${v.b}`),row('s','neither',`${M} − ${v.a} − ${v.i} − ${v.b} = ${v.n}`)),
      add=k=>row('a','add',VR[k].split('').map(x=>v[x]).join(' + ')+' = '+cn(k));
    if(z.k==='vfill'){
      var y=z.ask;lead=given();pic=venn(v.x,k=>k===y?'?':'');ask=`How many students ${vp(0,y)}?`;A=[cn(y),1];
      fill();st.push(vis(full(k=>VR[y].includes(k))));if(y==='ab') st.push(add('ab'));
      gh='Start in the middle with both, then the "only" parts, then neither.';
      if(y==='a') wr.push([cn('A'),'That includes the overlap. Take away the ones who do both.']);
      if(y==='b') wr.push([cn('B'),'That includes the overlap. Take away the ones who do both.']);
      if(y==='n') wr.push([M-cn('A')-cn('B'),'The overlap was taken away twice. Fill the Venn diagram from the middle out.']);
      if(y==='ab') wr.push([cn('A')+cn('B'),'That counts the overlap twice. Add the two "only" parts.']);
    } else if(z.k==='vboth'){
      lead=given(1);pic=venn(v.x,k=>k==='i'?'?':'');ask=`How many students ${vp(0,'i')}?`;A=[v.i,1];var o=cn('or'),t2=cn('A')+cn('B');
      st.push(row('o','in a circle',`${M} − ${v.n} = ${o} are inside a circle`),row('s','add',`${cn('A')} + ${cn('B')} = ${t2}: the overlap is counted twice`),row('s','both',`${t2} − ${o} = ${v.i}`),vis(full(k=>k==='i')));
      gh='Add the two totals: the ones who do both are counted twice. Compare with the number inside a circle (everyone except neither).';
      wr.push([o,'That is how many are inside a circle. Add the two totals and compare.'],[t2,'That counts the overlap twice: take away the number inside a circle.']);
    } else if(z.k==='vread'){
      var y2=z.ask;lead='The Venn diagram shows a group of students.';pic=full();data=vdt();ask=`How many students ${vp(0,y2)}?`;A=[cn(y2),1];
      st.push(row('o','count',lst(VR[y2].split('').map(x=>RN[x]))),vis(full(k=>VR[y2].includes(k))),add(y2));gh='Add the numbers in every region that fits.';
      wr.push([{A:v.a,B:v.b,N:M-v.n,ab:v.a+v.b+v.i,or:v.a+v.b,nA:v.n,nB:v.n}[y2],{A:'Include the overlap: it is inside the circle too.',B:'Include the overlap: it is inside the circle too.',N:'Include the students outside both circles too.',ab:'"Exactly one" leaves out the overlap.',or:'"Or both" includes the overlap.',nA:'Everyone outside that circle counts, inside the other circle too.',nB:'Everyone outside that circle counts, inside the other circle too.'}[y2]]);
    } else { // vp: a probability from the Venn diagram
      var e2=z.e,cd={ia:['i','ai'],ib:['i','bi'],bn:['b','bn']}[e2],nr=cd?cd[0]:VR[e2],dr=cd?cd[1]:'aibn',S2=x=>S(x.split('').map(y=>v[y])),pn=S2(nr),pd=S2(dr);
      lead=(z.w?given():'The Venn diagram shows a group of students.')+' One student is chosen at random.';pic=z.w?venn(v.x,()=>''):full();data=z.w?'':vdt();
      ask=e2==='ia'?`Given that the student ${vc[1]} ${a}, what is the probability that they also ${u} ${b}?`:e2==='ib'?`Given that the student ${vc[1]} ${b}, what is the probability that they also ${u} ${a}?`:
        e2==='bn'?`Given that the student does not ${u} ${a}, what is the probability that they ${u} ${b}?`:`What is the probability that the student ${vp(1,e2)}?`;
      if(z.w) fill();
      st.push(row('o',cd?'given':'total',(cd?`choose only from ${e2==='bn'?'outside':'inside'} the ${hd(e2==='ib'?b:a)} circle: `:'everyone: ')+dr.split('').map(x=>v[x]).join(' + ')+' = '+pd),
        row('s','fit',lst(nr.split('').map(x=>RN[x]))+': '+(nr.length>1?nr.split('').map(x=>v[x]).join(' + ')+' = ':'')+pn),vis(full(k=>nr.includes(k))));
      P(pn,pd);
      if(cd) wr.push([F(pn,M),'"Given that" means you choose only from that group, not from everyone.']);
      if(e2==='ia') wr.push([F(v.i,cn('B')),'Read the "given that" part again: that group goes on the bottom.']);
      if(e2==='ib') wr.push([F(v.i,cn('A')),'Read the "given that" part again: that group goes on the bottom.']);
      if(e2==='a') wr.push([F(cn('A'),M),'"But not" leaves out the overlap.']);
      if(e2==='or') wr.push([F(cn('A')+cn('B'),M),'That counts the overlap twice.']);
    }
  }
  if(!I) gh='Count the students that fit, then divide by the number in the group you choose from.';
  var aT=ft(A);
  st.push({k:'pr',html:`<span class="wtw-row wtw-fin"><span class="ws-m">${I?'answer':'P'} = <b class="wtw-v">${aT}</b></span></span>`});
  Object.assign(q,{answer:A,I,cn:num,gh,wr:wr.map(x=>[F(x[0].length?x[0]:[x[0],1]),x[1]]).filter(x=>!E(x[0],A)),text:[lead,data,ask].filter(x=>x).join(' '),equation:true,steps:st,answerText:aT,answerHtml:`<span class="ws-m wtw-a">${aT}</span>`,
    html:`<span class="ws-m wtw-q">${lead}${pic?`<span class="wtw-pic">${pic}</span>`:' '}${data?sr(data):''}<b class="wtw-ask">${ask}</b></span><span class="wtw-al">Answer</span>`});
  q.check=input=>check(q,input);
  return q;
}
const no=(kind,feedback)=>({correct:false,kind,feedback}),yes={correct:true,feedback:'Correct!'};
function check(q,s0){
  var s=String(s0==null?'':s0).toLowerCase().replace(/[−–—﹣－]/g,'-').replace(/^.*=/,'').replace(/\s+/g,' ').trim();
  if(!s) return no('parse','Type your answer first.');
  if(/^\d+ ?: ?\d+$/.test(s)) return no('parse','Write a probability as a fraction like 3/10, not a ratio.');
  var m=s.match(/^(\d+) (?:out of|in) (\d+)$/);s=s.replace(/ ?(students?|people)$/,'');
  var r=L.readNumber(m?m[1]+'/'+m[2]:s);if(r.err) return no('parse',r.err);
  var x=r.n,A=q.answer;
  if(x[0]<0) return no('parse',q.I?'A number of students is never negative.':'A probability is never negative.');
  if(E(x,A)){
    if(!q.I&&r.d) return no('form','Right value. Now write it as a fraction in its simplest form.');
    if(r.u) return no('simplify','Right value. Now simplify the fraction: divide the top and the bottom by the same number.');
    return yes;
  }
  if(!q.I&&r.d&&Math.abs(x[0]/x[1]-A[0]/A[1])<5e-3) return no('form','Very close. Write it as an exact fraction in its simplest form.');
  for(var w of q.wr) if(E(x,w[0])) return no('wrong',w[1]);
  if(!q.I&&x[0]>x[1]) return x[1]===1&&x[0]===q.cn?no('wrong','That is how many fit. Probability = the number that fit ÷ the number in the group you choose from.'):
    E(x,[A[1],A[0]])?no('wrong','Upside down: the group you choose from goes on the bottom.'):no('wrong','A probability is never more than 1.');
  return no('wrong',q.gh);
}
// levels
const W=(w,mk)=>({w,make:mk});
// a table: a context, 2 or 3 of its columns, two rows of counts from lo to hi
function tb(r,lo,hi,C){var x=r.int(0,5),ci=[0,1,2,3];if(TC[x][2].length===2) ci=[0,1];else{C=C||r.int(2,3);while(ci.length>C) ci.splice(r.int(0,ci.length-1),1);}
  return {x,ci,M:[0,1].map(()=>ci.map(()=>r.int(lo,hi)))};}
// n gaps that the line-by-line fill completes, with ok(order) true: [gaps in reading order, order]
function gaps(r,t,n,ok){var G=grid(t.M),all=[];G.forEach((w,i)=>w.forEach((x,j)=>all.push([i,j])));
  for(var k=0;k<80;k++){var ks=[];while(ks.length<n){var y=r.pick(all);if(!ks.includes(y)) ks.push(y);}
    ks.sort((p,q)=>p[0]-q[0]||p[1]-q[1]);var s=solve(G,ks);if(s&&ok(s)) return [ks,s];}
  return null;}
const vg=(r,lo,hi,n)=>({x:r.int(0,5),a:r.int(lo,hi),b:r.int(lo,hi),i:r.int(lo,hi),n:r.int(n,hi)});
const ix=(p,g)=>p[0].findIndex(k=>k+''===g.k+'');
var levels={
  bronze:{label:'Bronze',templates:[
    W(3,r=>{var t=tb(r,1,15),n=r.int(2,3),p=gaps(r,t,n,s=>s.every(g=>g.n===1));return p&&{k:'fill',t,gap:p[0],q:r.int(0,n-1)};}),
    W(3,r=>{var t=tb(r,2,20),C=t.ci.length,e=r.int(0,5);return {k:'read',t,ask:e<3?[r.int(0,1),r.int(0,C-1)]:e===3?[r.int(0,1),C]:e===4?[2,r.int(0,C-1)]:[2,C]};})
  ]},
  silver:{label:'Silver',templates:[
    W(3,r=>{var t=tb(r,3,25,2),p=gaps(r,t,5,s=>s.some(g=>g.n>1&&g.k[0]<2&&g.k[1]<2));if(!p) return null;var g=r.pick(p[1].filter(g=>g.n>1&&g.k[0]<2&&g.k[1]<2));return {k:'build',t,gap:p[0],ask:g.k};}),
    W(3,r=>({k:'vfill',v:vg(r,2,20,1),ask:r.pick(['a','b','n','n','ab'])})),
    W(1,r=>({k:'vboth',v:vg(r,2,15,1)})),
    W(2,r=>({k:'vread',v:vg(r,1,20,0),ask:r.pick(['A','B','N','ab','nA','nB','or'])}))
  ]},
  gold:{label:'Gold',templates:[
    W(4,r=>{var t=tb(r,2,25);return {k:'tp',t,r:r.int(0,1),c:r.int(0,t.ci.length-1),e:r.pick(['j','r','c','cr','cr','cc','cc'])};}),
    W(4,r=>({k:'vp',v:vg(r,2,20,1),e:r.pick(['i','a','n','or','ia','ib','bn']),w:r()<0.4})),
    W(2,r=>{var t=tb(r,2,25,r.int(2,3)),p=gaps(r,t,3,s=>s.some(g=>g.n>1));return p&&{k:'three',t,gap:p[0],q:ix(p,p[1].filter(g=>g.n>1).pop())};})
  ]}
};
L.register({
  id:'two-way-tables',
  title:'Two-way tables and Venn diagrams',
  equation:true,
  tip:'Type a whole number like <kbd>12</kbd>, or a probability as a fraction in its simplest form like <kbd>3/10</kbd>.',
  instruction:{bronze:'Each row and each column adds up to its total.',
    silver:'Fill a Venn diagram from the middle out: both first, then the "only" parts, then neither.',
    gold:'Probability = number that fit ÷ number in the group you choose from. "Given that" makes the group smaller. Write fractions in their simplest form.'},
  levels,util:{grid,solve,tab,venn},
  make:z=>z&&make(z)
});
})();
