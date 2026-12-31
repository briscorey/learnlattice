/* Skill (Statistics and probability, Grades 8–10): probability tree diagrams. Bronze finish a tree and multiply along
 one path (independent events); silver two paths, "at least one", and one path without putting back; gold two paths
 without putting back, "given that" with 1000 whole things, three tries, working backwards. Fractions are exact.
 Tests: tests/worksheets-tree-diagrams.test.js */
(()=>{
'use strict';
var L=typeof module!=='undefined'&&module.exports?require('./engine.js'):window.LLWS;
const F=L.frac.F,E=L.frac.eq,mul=(a,b)=>F(a[0]*b[0],a[1]*b[1]),add=(a,b)=>F(a[0]*b[1]+b[0]*a[1],a[1]*b[1]),inv=a=>F(a[1]-a[0],a[1]);
const ft=a=>a[0]+(a[1]>1?'/'+a[1]:''),dt=a=>String(+(a[0]/a[1]).toFixed(6)),raw=a=>a[0]+'/'+a[1],cap=s=>s[0].toUpperCase()+s.slice(1);
const row=(c,lab,h)=>({k:'pr',html:`<span class="wtd-row wtd-r${c}"><span class="wtd-chip">${lab}</span><span class="ws-m wtd-line">${h}</span></span>`});
const vis=h=>({k:'pr',html:`<div class="wtd-row wtd-vis">${h}</div>`}),sr=t=>`<span class="wtd-sr">${t}</span>`;
// two events that do not change each other: names, lead(p, q), path(i, j), exactly one, at least one, the same
const IC=[
  {n:['red','blue'],s:['Spinner 1','Spinner 2'],lead:(p,q)=>`Two spinners have only red and blue parts. Spinner 1 lands on red with probability ${p}. Spinner 2 lands on red with probability ${q}.`,
    path:(i,j)=>i===j?`both spinners land on ${['red','blue'][i]}`:`spinner 1 lands on ${['red','blue'][i]} and spinner 2 lands on ${['red','blue'][j]}`,one:'the two spinners show different colours',least:'at least one spinner lands on red',same:'the two spinners show the same colour'},
  {n:['green','red'],s:['Light 1','Light 2'],lead:(p,q)=>`There are two traffic lights on the way to school. Light 1 is green with probability ${p}. Light 2 is green with probability ${q}. The lights do not affect each other.`,
    path:(i,j)=>i===j?`both lights are ${['green','red'][i]}`:`light 1 is ${['green','red'][i]} and light 2 is ${['green','red'][j]}`,one:'exactly one light is green',least:'at least one light is green',same:'the two lights show the same colour'},
  {n:['grows','fails'],s:['Bean','Pumpkin'],lead:(p,q)=>`Zara plants two seeds. The bean grows with probability ${p}. The pumpkin grows with probability ${q}. The seeds do not affect each other.`,
    path:(i,j)=>i===j?(i?'neither seed grows':'both seeds grow'):i?'the pumpkin grows and the bean does not':'the bean grows and the pumpkin does not',one:'exactly one seed grows',least:'at least one seed grows'},
  {n:['scores','misses'],s:['Kofi','Mei'],lead:(p,q)=>`Kofi and Mei each take one shot. Kofi scores with probability ${p}. Mei scores with probability ${q}. The shots do not affect each other.`,
    path:(i,j)=>i===j?(i?'both of them miss':'both of them score'):i?'Mei scores and Kofi misses':'Kofi scores and Mei misses',one:'exactly one of them scores',least:'at least one of them scores'}];
// two picks: [container, noun, colours]
const BC=[['A bag','counters',['red','blue']],['A box','pens',['black','green']],['A drawer','socks',['grey','white']],['A pack','cards',['yellow','purple']]];
// "given that": [lead(p, s, f), event, sign, ask, thing, names of the two groups, names of the two signs]
const GC=[
  [(p,s,f)=>`${p}% of the trees on a farm are ill. A test is positive for ${s}% of the ill trees, but also for ${f}% of the healthy trees.`,'the test for a tree is positive','the tree is ill','trees',['ill','healthy'],['positive','negative']],
  [(p,s,f)=>`${p}% of the emails to a school are spam. A filter marks ${s}% of the spam, but also ${f}% of the good emails.`,'an email is marked','it is spam','emails',['spam','good'],['marked','not']],
  [(p,s,f)=>`${p}% of the lamps from a factory are broken. A camera rejects ${s}% of the broken lamps, but also ${f}% of the good lamps.`,'the camera rejects a lamp','the lamp is broken','lamps',['broken','good'],['rejected','not']],
  [(p,s,f)=>`It rains on ${p}% of the days. The bus is late on ${s}% of the rainy days and on ${f}% of the dry days.`,'the bus is late','the day is rainy','days',['rainy','dry'],['late','on time']]];
const PT=[[0,0],[0,1],[1,0],[1,1]],Y1=[46,128],Y2=[22,68,106,152],W=t=>String(t).length*7.8+8;
// the tree. a, b: names; T: [[p, not p], [q after 1, ...], [q after 2, ...]] as text ('' empty); hl: paths in colour; end: text at the ends
function tree(a,b,T,hl,end){
  var on=(i,j)=>hl&&hl.some(k=>k[0]===i&&(j==null||k[1]===j)),x1=112,x2=236,o='',lab=(x,y,t)=>t===''?`<rect class="wtd-box" x="${x-15}" y="${y-10}" width="30" height="19" rx="4"/>`:(/^[A-Z?]$/.test(t)?`<rect class="wtd-box" x="${x-13}" y="${y-10}" width="26" height="20" rx="4"/><text class="wtd-p wtd-gap"`:'<text class="wtd-p"')+` x="${x}" y="${y+4.5}">${t}</text>`;
  const ln=(X,Y,x,y,h)=>`<path class="wtd-b${h?' wtd-on':''}" d="M${X} ${Y}L${x} ${y}"/>`,nd=(x,y,t,h)=>`<text class="wtd-n${h?' wtd-on':''}" x="${x}" y="${y+4.5}">${t}</text>`;
  a.forEach((n,i)=>{o+=ln(10,87,x1-6,Y1[i],on(i))+nd(x1,Y1[i],n,on(i));b.forEach((m,j)=>{var y=Y2[i*2+j];o+=ln(x1+W(n)-4,Y1[i],x2-6,y,on(i,j))+nd(x2,y,m,on(i,j));if(end) o+=`<text class="wtd-e${on(i,j)?' wtd-on':''}" x="${x2+W(m)}" y="${y+4.5}">${end[i*2+j]}</text>`;});});
  a.forEach((n,i)=>{o+=lab(56,Y1[i]+(i?-1:1)*(i?4:2)+(i?2:-2),T[0][i]);b.forEach((m,j)=>{var X=x1+W(n)-4;o+=lab((X+x2-6)/2,(Y1[i]+Y2[i*2+j])/2,T[i+1][j]);});});
  return `<svg class="wtd-tree" viewBox="0 0 ${end?352:300} 172" aria-hidden="true">${o}</svg>`;}
const rd=(a,b,T)=>`The tree diagram reads: first ${a[0]} ${T[0][0]}, ${a[1]} ${T[0][1]}; after ${a[0]}: ${b[0]} ${T[1][0]}, ${b[1]} ${T[1][1]}; after ${a[1]}: ${b[0]} ${T[2][0]}, ${b[1]} ${T[2][1]}.`;
const KP={both:[[0,0]],none:[[1,1]],one:[[0,1],[1,0]],least:[[0,0],[0,1],[1,0]],same:[[0,0],[1,1]]};
function make(z){
  var q={k:z.k,z},A,st=[],lead,data='',ask,pic='',wr=[],gh,dec=!!z.dec,tx=v=>dec?dt(v):ft(v),n1,n2,P,big=0;
  if(z.k==='gap'||z.k==='path'||z.k==='two'){
    var c=IC[z.x],p=z.p,r=z.q;n1=n2=c.n;P=[[p,inv(p)],[r,inv(r)],[r,inv(r)]];var T=P.map(w=>w.map(tx)),O='1 − ';
    lead=c.lead(tx(p),tx(r));
    if(z.k==='gap'){
      var g=z.g,v=P[g[0]][g[1]],o=P[g[0]][0],G=T.map(w=>w.slice());G[g[0]][g[1]]='A';if(g[0]) G[3-g[0]][1]=tx(v);
      if(g[0]) G=G.map((w,i)=>i&&i!==g[0]?[w[0],'?']:w);
      pic=tree(n1,n2,G);data=rd(n1,n2,G);ask='What number goes in box A?';A=v;
      st.push(row('o','rule','the branches from one point add up to 1'),row('s','A',`1 − ${tx(o)} = <b>${tx(v)}</b>`),vis(tree(n1,n2,T,g[0]?[[g[0]-1,1]]:[[1,0],[1,1]])));
      gh='The two branches that start at the same point add up to 1.';wr.push([o,'That is the other branch. The two of them add up to 1.']);
    } else {
      var K=z.k==='path'?[z.j]:KP[z.e],V=K.map(k=>mul(P[0][k[0]],P[k[0]+1][k[1]])),e=PT.map(k=>tx(mul(P[0][k[0]],P[k[0]+1][k[1]])));
      A=V.reduce(add);ask=`What is the probability that ${z.k==='path'?c.path(z.j[0],z.j[1]):c[z.e]}?`;
      pic=tree(n1,n2,z.k==='path'?T:[['',''],['',''],['','']]);data=z.k==='path'?rd(n1,n2,T):'';
      if(z.k==='two') st.push(row('o','tree',`${n1[0]}: ${tx(p)} and ${tx(r)}, so ${n1[1]}: ${tx(inv(p))} and ${tx(inv(r))}`));
      if(z.e==='least'){st.push(row('s','none',`${tx(inv(p))} × ${tx(inv(r))} = ${e[3]}`),vis(tree(n1,n2,T,[[1,1]],e)),row('a','1 −',`1 − ${e[3]} = ${tx(A)}`));gh='"At least one" is everything except "none". Find the probability of none and take it from 1.';
        wr.push([mul(p,r),'That is both. "At least one" also has the paths with only one.'],[mul(inv(p),inv(r)),'That is none at all. Now take it from 1.'],[add(mul(p,inv(r)),mul(inv(p),r)),'That is exactly one. "At least one" also has both.']);}
      else{K.forEach((k,i)=>st.push(row('s','path'+(K.length>1?' '+(i+1):''),`${tx(P[0][k[0]])} × ${tx(P[k[0]+1][k[1]])} = ${tx(V[i])}`)));st.push(vis(tree(n1,n2,T,K,e)));if(K.length>1) st.push(row('a','add',`${tx(V[0])} + ${tx(V[1])} = ${tx(A)}`));
        gh=K.length>1?'Two paths fit. Multiply along each path, then add the two results.':'Multiply the two numbers along the path.';
        if(K.length<2){var s1=add(P[0][K[0][0]],P[K[0][0]+1][K[0][1]]);wr.push([s1,'You added. Along a path, multiply: both things must happen.']);}
        else V.forEach(v=>wr.push([v,'That is only one of the two paths. Add the other path.']));}
    }
  } else if(z.k==='bag'){
    var b=BC[z.x],a=z.a,m=z.b,N=a+m,D=z.rep?N:N-1,cx=[a,m],K2=KP[z.e]||[z.j],R=[[a,N],[m,N]],S=[[0,1].map(j=>[cx[j]-(z.rep||j!==0?0:1),D]),[0,1].map(j=>[cx[j]-(z.rep||j!==1?0:1),D])];
    if(z.e==='both'||z.e==='none') K2=KP[z.e];n1=n2=b[2];
    var T2=[R.map(raw),S[0].map(raw),S[1].map(raw)],pv=k=>[R[k[0]][0]*S[k[0]][k[1]][0],N*D],e2=PT.map(k=>raw(pv(k))),V2=K2.map(pv),tot=[V2.reduce((s,v)=>s+v[0],0),N*D];
    lead=`${b[0]} has ${a} ${b[2][0]} and ${m} ${b[2][1]} ${b[1]}. You take one without looking${z.rep?', put it back and take one again':'. You keep it and take a second one'}.`;
    ask=`What is the probability that ${z.e==='same'?`both ${b[1]} have the same colour`:z.e==='one'?`the two ${b[1]} have different colours`:z.e==='least'?`at least one of the ${b[1]} is ${b[2][0]}`:z.e?`both ${b[1]} are ${b[2][z.e==='none'?1:0]}`:`the first is ${b[2][z.j[0]]} and the second is ${b[2][z.j[1]]}`}?`;
    pic=tree(n1,n2,[['',''],['',''],['','']]);A=F(tot[0],tot[1]);
    st.push(row('o','second',z.rep?`you put it back, so the second pick is out of ${N} again`:`one is gone, so the second pick is out of ${D}`));
    if(z.e==='least') st.push(row('s','none',`${T2[0][1]} × ${T2[2][1]} = ${e2[3]}`),vis(tree(n1,n2,T2,[[1,1]],e2)),row('a','1 −',`1 − ${e2[3]} = ${raw(tot)}${A[1]!==tot[1]?' = '+ft(A):''}`));
    else{K2.forEach((k,i)=>st.push(row('s','path'+(K2.length>1?' '+(i+1):''),`${T2[0][k[0]]} × ${T2[k[0]+1][k[1]]} = ${raw(V2[i])}`)));st.push(vis(tree(n1,n2,T2,K2,e2)));
      if(K2.length>1) st.push(row('a','add',`${raw(V2[0])} + ${raw(V2[1])} = ${raw(tot)}`));if(A[1]!==tot[1]) st.push(row('a','simplify',`${raw(tot)} = ${ft(A)}`));}
    gh=z.rep?'You put it back, so the numbers for the second pick are the same. Multiply along the path.':'You keep the first one. For the second pick there is one less in total, and one less of the kind that you took.';
    if(z.e==='least') gh+=' "At least one" is 1 minus "none".';else if(K2.length>1) gh+=' Two paths fit, so add them.';
    if(!z.rep){var w=k=>[cx[k[0]]*cx[k[1]],N*N];wr.push([K2.map(w).reduce((s,v)=>[s[0]+v[0],v[1]]),'That is with putting the first one back. Here you keep it, so the second pick changes.']);}
    if(K2.length===2) V2.forEach(v=>wr.push([v,'That is only one of the two paths. Add the other path.']));
    if(z.e==='least') wr.push([pv([0,0]),'That is both. "At least one" also has the paths with only one.'],[pv([1,1]),'That is none at all. Now take it from 1.']);
    if(K2.length===1&&!z.e) wr.push([pv([z.j[0],z.j[1]]).map((v,i)=>i?v:v*2),'The order is fixed here: only one path fits.']);
  } else if(z.k==='given'){
    var g2=GC[z.x],i=z.n*10,h=1000-i,s2=i*z.s/100,f2=h*z.f/100;n1=g2[4];n2=g2[5];big=1;
    lead=g2[0](z.n,z.s,z.f);ask=`Given that ${g2[1]}, what is the probability that ${g2[2]}?`;A=F(s2,s2+f2);
    pic=tree(n1,n2,[['',''],['',''],['','']]);var Q=[[z.n+'%',100-z.n+'%'],[z.s+'%',100-z.s+'%'],[z.f+'%',100-z.f+'%']];
    st.push(row('o','think of',`1000 ${g2[3]}: ${i} ${n1[0]} and ${h} ${n1[1]}`),row('s',n1[0],`${z.s}% of ${i} = ${s2}`),row('s',n1[1],`${z.f}% of ${h} = ${f2}`),vis(tree(n1,n2,Q,[[0,0],[1,0]],[s2,i-s2,f2,h-f2])),
      row('o','given',`${s2} + ${f2} = ${s2+f2} are ${n2[0]}`),row('a','fit',`${s2} of them are ${n1[0]}: ${s2}/${s2+f2}${A[1]!==s2+f2?' = '+ft(A):''}`));
    gh=`Think of 1000 ${g2[3]}. How many are ${n2[0]} in total, and how many of those are ${n1[0]}?`;
    wr.push([[z.s,100],`That is the other way round: how many of the ${n1[0]} ${g2[3]} are ${n2[0]}. Start with everything that is ${n2[0]}.`],[[s2,1000],`"Given that" means you choose only from the ${n2[0]} ones, not from all 1000.`],[[s2,i],`That is the other way round. Start with everything that is ${n2[0]}.`],[[f2,s2+f2],`That is the probability that it is ${n1[1]}.`]);
  } else if(z.k==='three'){
    var ng=inv(z.p),n3=[ng[0]**3,ng[1]**3],t3=['A spinner lands on red with probability','A basketball player scores with probability','A seed grows with probability'][z.x];
    lead=`${t3} ${ft(z.p)}. ${['You spin it 3 times.','She takes 3 shots, and they do not affect each other.','You plant 3 seeds, and they do not affect each other.'][z.x]}`;ask=`What is the probability that ${['at least one spin is red','she scores at least once','at least one seed grows'][z.x]}?`;A=F(n3[1]-n3[0],n3[1]);
    st.push(row('o','not',`1 − ${ft(z.p)} = ${ft(ng)}`),row('s','none',`${ft(ng)} × ${ft(ng)} × ${ft(ng)} = ${raw(n3)}`),row('a','1 −',`1 − ${raw(n3)} = ${ft(A)}`));
    gh='Find the probability of none in all three tries. Then take it from 1.';wr.push([n3,'That is none at all. Now take it from 1.'],[[z.p[0]**3,z.p[1]**3],'That is all three. "At least one" can also be one or two.'],[[z.p[0]*3,z.p[1]],'You added three times. Then some results are counted more than once.']);
  } else { // back: two equal events, both given
    var sq=[z.p[0]**2,z.p[1]**2];lead=[`Ana spins the same spinner twice. The probability that both spins are red is ${raw(sq)}.`,`Omar takes the same shot twice. The shots do not affect each other. The probability that he scores both times is ${raw(sq)}.`,`Two seeds are of the same kind and do not affect each other. The probability that both grow is ${raw(sq)}.`][z.x];
    ask=['What is the probability of red in one spin?','What is the probability that he scores with one shot?','What is the probability that one of these seeds grows?'][z.x];A=z.p;
    st.push(row('o','same',`□ × □ = ${raw(sq)}, with the same number in both boxes`),row('s','root',`√${sq[0]} = ${z.p[0]} and √${sq[1]} = ${z.p[1]}`),row('a','check',`${ft(z.p)} × ${ft(z.p)} = ${raw(sq)}`));
    gh='The same number is multiplied by itself. Which fraction gives this result?';wr.push([[sq[0],sq[1]*2],'You halved it. Two equal numbers are multiplied, so find the square root.']);
  }
  var aT=dec?dt(A):ft(A);
  st.push({k:'pr',html:`<span class="wtd-row wtd-fin"><span class="ws-m">${z.k==='gap'?'A':'P'} = <b class="wtd-v">${aT}</b></span></span>`});
  Object.assign(q,{answer:A,gh,wr:wr.map(x=>[F(x[0][0],x[0][1]),x[1]]).filter(x=>!E(x[0],A)),text:[lead,data,ask].filter(x=>x).join(' '),equation:true,steps:st,answerText:aT,answerHtml:`<span class="ws-m wtd-a">${aT}</span>`,
    html:`<span class="ws-m wtd-q">${lead}${pic?`<span class="wtd-pic">${pic}</span>`:' '}${data?sr(data):''}<b class="wtd-ask">${ask}</b></span><span class="wtd-al">Answer</span>`});
  q.check=input=>check(q,input);
  return q;
}
const no=(kind,feedback)=>({correct:false,kind,feedback}),yes={correct:true,feedback:'Correct!'};
function check(q,s0){
  var s=String(s0==null?'':s0).toLowerCase().replace(/[−–—﹣－]/g,'-').replace(/^.*=/,'').replace(/,(?=\d)/g,'.').replace(/\s+/g,' ').trim();
  if(!s) return no('parse','Type your answer first.');
  if(/^\d+ ?: ?\d+$/.test(s)) return no('parse','Write a probability as a fraction like 3/10, not a ratio.');
  var m=s.match(/^(\d+) (?:out of|in) (\d+)$/),pc=s.match(/^(\d+(?:\.\d+)?) ?%$/),r;
  if(pc){var d=(pc[1].split('.')[1]||'').length;r={n:F(Math.round(+pc[1]*10**d),100*10**d),d:1};}else r=L.readNumber(m?m[1]+'/'+m[2]:s);
  if(r.err) return no('parse',r.err);
  var x=r.n,A=q.answer;
  if(x[0]<0) return no('parse','A probability is never negative.');
  if(E(x,A)) return r.u?no('simplify','Right value. Now simplify the fraction: divide the top and the bottom by the same number.'):yes;
  if(r.d&&Math.abs(x[0]/x[1]-A[0]/A[1])<5e-3) return no('form','Very close, but this is rounded. Write the exact fraction in its simplest form.');
  if(x[0]>x[1]) return no('wrong','A probability is never more than 1. '+q.gh);
  for(var w of q.wr) if(E(x,w[0])) return no('wrong',w[1]);
  return no('wrong',q.gh);
}
// levels
const WT=(w,mk)=>({w,make:mk}),FR=[[1,2],[1,3],[2,3],[1,4],[3,4],[1,5],[2,5],[3,5],[4,5],[1,6],[5,6],[3,7],[3,8],[5,8],[3,10],[7,10],[9,10]];
const pq=(r,dec)=>{var f=()=>dec?F(r.pick([1,2,3,4,6,7,8,9]),10):r.pick(FR),p=f(),q=f();return E(p,q)&&r()<.7||p[1]*q[1]>80&&!dec?null:{p,q,dec:dec?1:0};};
const bag=(r,lo,hi)=>({x:r.int(0,3),a:r.int(lo,hi),b:r.int(lo,hi)});
var levels={
  bronze:{label:'Bronze',templates:[
    WT(3,r=>{var v=pq(r,r()<.5);return v&&Object.assign(v,{k:'gap',x:r.int(0,3),g:r.pick([[0,1],[1,1],[2,1]])});}),
    WT(5,r=>{var v=pq(r,r()<.4);return v&&Object.assign(v,{k:'path',x:r.int(0,3),j:r.pick(PT)});})
  ]},
  silver:{label:'Silver',templates:[
    WT(4,r=>{var v=pq(r,r()<.4);if(!v) return null;v.k='two';v.x=r.int(0,3);v.e=r.pick(v.x<2?['one','least','same']:['one','least']);return v;}),
    WT(2,r=>{var v=bag(r,2,7);return v.a===v.b?null:Object.assign(v,{k:'bag',rep:1,e:r.pick(['both','none','one','same'])});}),
    WT(3,r=>{var v=bag(r,2,7);v.k='bag';v.rep=0;if(r()<.5) v.e=r.pick(['both','none']);else v.j=r.pick([[0,1],[1,0]]);return v;})
  ]},
  gold:{label:'Gold',templates:[
    WT(4,r=>Object.assign(bag(r,2,8),{k:'bag',rep:0,e:r.pick(['one','same','least'])})),
    WT(4,r=>{var v={k:'given',x:r.int(0,3),n:r.pick([5,10,20,30,40]),s:r.pick([60,70,80,90]),f:r.pick([5,10,20])};if(v.x===3) v.s=r.pick([30,40,50,60]);return (1000-v.n*10)*v.f%100?null:v;}),
    WT(1.5,r=>({k:'three',x:r.int(0,2),p:r.pick([[1,2],[1,3],[2,3],[1,4],[3,4],[1,5],[2,5],[3,5],[4,5]])})),
    WT(1,r=>({k:'back',x:r.int(0,2),p:r.pick(FR.filter(f=>f[0]>1||f[1]<7))}))
  ]}
};
L.register({
  id:'tree-diagrams',
  title:'Probability tree diagrams',
  equation:true,
  tip:'Type a fraction in its simplest form like <kbd>3/10</kbd>, or an exact decimal like <kbd>0.3</kbd>.',
  instruction:{bronze:'Branches from one point add up to 1. Multiply along a path.',
    silver:'Finish the tree first. Multiply along each path, then add the paths that fit. Write fractions in their simplest form.',
    gold:'Look for the words "keep", "at least" and "given that". Write fractions in their simplest form.'},
  levels,util:{tree},
  make:z=>z&&make(z)
});
})();
