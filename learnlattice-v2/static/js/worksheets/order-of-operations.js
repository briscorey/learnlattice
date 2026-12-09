/* Skill: order of operations (Grade 6, branch Number): BIDMAS / BODMAS (PEMDAS in the US). Bronze two operations,
 silver brackets and powers, gold nested brackets, fraction bars and "insert brackets to make it true". Worked
 solutions do one operation per line: the part being worked is underlined in its BIDMAS colour (B purple, I orange,
 D and M blue, A and S green), and the classic slips (left to right, × before ÷, + before −, 3² as 3 × 2) are worked
 out and crossed through. Exact arithmetic (LLWS.frac). Tests: tests/worksheets-order-of-operations.test.js */
(()=>{
'use strict';
var L=typeof module!=='undefined'&&module.exports?require('./engine.js'):window.LLWS;
var Fr=L.frac,MI=L.MINUS;
const {F,add,sub,mul,div,eq}=Fr;
// internal source: 3+4*2, (6-2)^2/4, 2*[3+(8-2)/3], {12+6|5-2} (a fraction bar)
const PR={'+':1,'-':1,'*':2,'/':2},LR={'+':1,'-':1,'*':1,'/':1},MD={'+':1,'-':1,'*':3,'/':2},AS={'+':2,'-':1,'*':3,'/':3};
const SY={'+':'+','-':MI,'*':'×','/':'÷'},LT={'+':'A','-':'S','*':'M','/':'D'},SUP={2:'²',3:'³'};
function parse(s,pr){
  pr=pr||PR;var t=s.match(/\d+|\S/g)||[],i=0;
  function prim(){
    var x=t[i++],n,a;
    if(x==null) throw 0;
    if(/^\d+$/.test(x)) n={t:'n',v:F(+x)};
    else if(x==='('||x==='['){a=ex(1);if(t[i++]!==(x==='('?')':']')) throw 0;n={t:'b',a,sq:x==='['};}
    else if(x==='{'){a=ex(1);if(t[i++]!=='|') throw 0;var b=ex(1);if(t[i++]!=='}') throw 0;n={t:'f',a,b};}
    else throw 0;
    while(t[i]==='^'){i++;var e=t[i++];if(!/^\d$/.test(e||'')) throw 0;n={t:'p',a:n,e:+e};}
    return n;
  }
  function ex(m){var a=prim();while(pr[t[i]]>=m){var o=t[i++];a={t:'o',o,a,b:ex(pr[o]+1)};}return a;}
  var n=ex(1);if(i<t.length) throw 0;return n;
}
function pw(v,e){var r=F(1);for(var k=0;k<e;k++) r=mul(r,v);return r;}
// value, or null (÷ 0); strict: every step a whole number 1..400, ÷ exact, no × 1 or ÷ 1, small powers
function val(n,strict){
  if(n.t==='n') return n.v;
  var a=val(n.a,strict),b=n.b&&val(n.b,strict),v;
  if(!a||n.b&&!b) return null;
  if(n.t==='b') return a;
  if(n.t==='p') v=pw(a,n.e);
  else if(n.t==='f'||n.o==='/') v=b[0]?div(a,b):null;
  else v=(n.o==='+'?add:n.o==='-'?sub:mul)(a,b);
  if(strict&&v&&(v[1]>1||v[0]<1||v[0]>400||(n.t==='p'?a[0]<2||a[0]>(n.e>2?5:12):n.t==='f'?b[0]<2:/[*\/]/.test(n.o)&&(b[0]<2||n.o==='*'&&a[0]<2)))) return null;
  return v;
}
const V=(s,pr)=>{try{return val(parse(s,pr));}catch(e){return null;}};
const sup=e=>`<sup>${e}</sup>`;
// text / html of a tree; mark: the node being worked (underlined in colour c)
function out(n,h,mark,c){
  var s;
  if(n.t==='n') s=Fr.text(n.v);
  else if(n.t==='o') s=out(n.a,h,mark,c)+' '+SY[n.o]+' '+out(n.b,h,mark,c);
  else if(n.t==='b') s=h?`<span class="wbd-br">${n.sq?'[':'('}</span>${out(n.a,h,mark,c)}<span class="wbd-br">${n.sq?']':')'}</span>`:(n.sq?'[':'(')+out(n.a,h,mark,c)+(n.sq?']':')');
  else if(n.t==='p') s=out(n.a,h,mark,c)+(h?sup(n.e):SUP[n.e]);
  else if(h) s=`<span class="wbd-fr"><span>${out(n.a,h,mark,c)}</span><span>${out(n.b,h,mark,c)}</span></span>`;
  else s=[n.a,n.b].map(x=>x.t==='n'?out(x):'('+out(x)+')').join('/');
  return h&&n===mark?`<u class="wbd-u wbd-${c}">${s}</u>`:s;
}
const txt=s=>out(parse(s)),htm=s=>out(parse(s),1);
const ch=(l,c)=>`<span class="wbd-ch wbd-${c||l}">${l}</span>`;
const row=(cls,chips,ex,say)=>({k:'bd',html:`<span class="wbd-row${cls?' wbd-'+cls:''}"><span class="wbd-tags">${chips}</span>${ex?`<span class="ws-m wbd-ex">${ex}</span>`:''}<span class="wbd-say">${say}</span></span>`});
/* one operation at a time: innermost brackets (and fraction tops and bottoms) first, then powers, then × ÷ left to
 right, then + − left to right. Returns [{html (expression, worked part underlined), l (letter), d (depth), say, note}] */
function work(s,pr){
  var t=parse(s,pr),o=[];
  while(t.t!=='n'){
    var c=[],ops=[],pos=0;
    // g: the kind of the innermost group ('b' brackets, 'f' a fraction's top or bottom), gp: where that group starts
    (function w(n,d,par,g,gp){
      if(n.t==='n') return pos++;
      if(n.t==='b') return w(n.a,d+1,n,'b',pos);
      var f=n.t==='f';w(n.a,f?d+1:d,n,f?'f':g,f?pos:gp);if(n.b) w(n.b,f?d+1:d,n,f?'f':g,f?pos:gp);
      if(n.t==='o') ops.push({n,d});
      if(n.a.t==='n'&&(!n.b||n.b.t==='n')) c.push({n,d,par,g,gp,rk:n.t==='o'?3-PR[n.o]:0,pos});
    })(t,0,null,'',0);
    // innermost group first (the leftmost of equally deep ones), then powers, × ÷, + −, each left to right
    c.sort((x,y)=>y.d-x.d||x.gp-y.gp||x.rk-y.rk||x.pos-y.pos);
    var k=c[0],n=k.n,m=k.par&&k.par.t==='b'?k.par:n,l=n.t==='p'?'I':n.t==='f'?'D':LT[n.o],v=val(n);
    if(!v) return null;
    var a=Fr.text(n.a.v),b=n.b&&Fr.text(n.b.v),R=`<b class="wbd-v wbd-${l}">${Fr.text(v)}</b>`,note='';
    var say=n.t==='p'?`${a}${sup(n.e)} = ${a} × ${a}${n.e>2?' × '+a:''} = ${R}`:`${a} ${n.t==='f'?'÷':SY[n.o]} ${b} = ${R}`;
    var same=ops.some(x=>x.n!==n&&x.d===k.d&&PR[x.n.o]===PR[n.o]),low=ops.some(x=>x.d===k.d&&PR[x.n.o]===1);
    if(n.t==='f') note='fraction bar: top ÷ bottom';
    else if(k.d) note=k.d>1?'innermost brackets first':k.g==='f'?'the top and the bottom first':'brackets first';
    else if(n.t==='p') note='powers next';
    else if(same) note=(PR[n.o]>1?'÷ and ×':'+ and '+MI)+' left to right';
    else if(PR[n.o]>1&&low) note=SY[n.o]+' before + and '+MI;
    o.push({html:out(t,1,m,l),l,d:k.d||n.t==='f',say,sayT:say.replace(/<sup>(\d)<\/sup>/g,(x,e)=>SUP[e]).replace(/<[^>]+>/g,''),note});
    Object.keys(m).forEach(x=>delete m[x]);m.t='n';m.v=v;
  }
  return o;
}
// the classic slips: [kind, value, the wrong working]
function slips(s,A){
  var o=[],seen={};
  const tr=(k,src,pr)=>{var v=V(src,pr);if(v&&!eq(v,A)&&!seen[v]){seen[v]=1;o.push([k,v,src,pr]);}};
  tr('lr',s,LR);tr('md',s,MD);tr('as',s,AS);
  if(/\^/.test(s)) tr('pw',s.replace(/\^/g,'*'));
  if(/[([]/.test(s)) tr('nb',s.replace(/[()[\]]/g,''));
  if(/\{/.test(s)) tr('fr',s.replace(/[{}]/g,'').replace('|','/'));
  return o;
}
const SAY={lr:'Left to right',md:'× before ÷',as:'+ before '+MI,pw:'Powers as ×',nb:'Brackets ignored',fr:'Fraction bar ignored'};
const WHY={lr:'× and ÷ come before + and '+MI+'.',md:'D and M share a step: work ÷ and × left to right.',as:'A and S share a step: work + and '+MI+' left to right.',
  pw:'a power means multiply the number by itself: 3² = 3 × 3, not 3 × 2.',nb:'brackets come first.',fr:'the fraction bar groups the whole top and the whole bottom.'};
function slipRow(x){
  var w=x[0]==='pw'||x[0]==='nb'||x[0]==='fr'?null:work(x[2],x[3]),wt=w?w.map(y=>y.sayT).join(', then '):txt(x[2])+' = '+Fr.text(x[1]);
  return row('slip',ch('✗','x'),'',`<b>${SAY[x[0]]}?</b> <s>${wt}</s> <small>Wrong: ${WHY[x[0]]}</small>`);
}
function ladder(s){
  var u={B:/[([{]/.test(s),I:/\^/.test(s),D:/[/{]/.test(s),M:/\*/.test(s),A:/\+/.test(s),S:/-/.test(s)};
  return row('lad','','',`<span class="wbd-lad">${'BIDMAS'.split('').map(l=>`<i class="wbd-${l}${u[l]?' on':''}">${l}</i>`).join('')}</span>`);
}
const NUM=s=>(s.match(/\d+/g)||[]).join(','),OPS=s=>(s.match(/[-+*/]/g)||[]).join('');
function make(z){
  var q={k:z.k,src:z.s},s=z.s,A,st=[];
  if(z.k==='ev'){
    A=val(parse(s),1);if(!A) return null;
    var w=work(s),sl=slips(s,A);
    st.push(ladder(s));
    w.forEach((x,i)=>st.push(row(x.l,(x.d?ch('B'):'')+ch(x.l),x.html,x.say+(x.note?` <small>${x.note}</small>`:''))));
    sl.filter(x=>x[1][1]===1&&x[1][0]>=0).slice(0,2).forEach(x=>st.push(slipRow(x)));
    Object.assign(q,{answer:A,slips:sl,first:w[0].sayT.split(' = ')[0],text:txt(s),html:`<span class="ws-m wbd-q">${htm(s)}</span>`,
      answerText:Fr.text(A),answerHtml:`<span class="ws-m wbd-a">${Fr.text(A)}</span>`});
  } else { // insert brackets: z.s has no brackets; one placement of one pair makes the target
    var t=s.match(/\d+|\S/g),N=t.length+1>>1,cand=[],v0=V(s);
    for(var i=0;i<N;i++) for(var j=i+1;j<N;j++) if(i||j<N-1){
      var u=t.slice();u[2*i]='('+u[2*i];u[2*j]+=')';var b=u.join(''),v=val(parse(b),1);cand.push([b,v]);
    }
    var good=cand.filter(c=>c[1]&&!eq(c[1],v0)),pick=good[z.p%Math.max(1,good.length)];
    if(!pick||cand.filter(c=>(V(c[0])||[])+''===pick[1]+'').length>1||!v0||v0[1]>1||v0[0]<0) return null;
    A=pick[1];var T=Fr.text(A),best=pick[0];
    st.push(row('lad','','',`Try each place for one pair of brackets. Which one makes <b>${T}</b>?`));
    st.push(row('try',ch('✗','x'),htm(s),`= ${Fr.text(v0)} <small>no brackets</small>`));
    cand.forEach(c=>{var v=V(c[0]);if(v) st.push(c===pick?row('ok',ch('✓','yes'),htm(c[0]),`= <b class="wbd-v wbd-A">${T}</b>`):row('try',ch('✗','x'),htm(c[0]),'= '+Fr.text(v)));});
    work(best).forEach(x=>st.push(row(x.l,(x.d?ch('B'):'')+ch(x.l),x.html,x.say)));
    st.push(row('fin','','',`So <span class="ws-m">${htm(best)} = ${T}</span>`));
    Object.assign(q,{answer:A,best,v0,equation:true,text:`Insert brackets to make this true: ${txt(s)} = ${T}`,
      html:`<span class="wbd-q">Insert brackets to make this true: <span class="ws-m">${htm(s)} = ${T}</span></span>`,
      answerText:`${txt(best)} = ${T}`,answerHtml:`<span class="ws-m wbd-a">${htm(best)} = ${T}</span>`});
  }
  q.steps=st;q.check=x=>check(q,x);
  return q;
}
const no=(kind,feedback)=>({correct:false,kind,feedback});
function check(q,s){
  s=String(s==null?'':s).trim();
  if(q.k==='in') return checkIn(q,s);
  if(/[×x*÷+−\-^²(]/i.test(s.replace(/^[−-]/,''))) return no('parse','Work it out to a single number, for example 14.');
  var r=L.readNumber(s);
  if(r.err) return no('parse',r.err);
  if(eq(r.n,q.answer)) return {correct:true,feedback:'Correct!'};
  var hit=q.slips.find(x=>eq(x[1],r.n));
  if(hit) return no('wrong',(hit[0]==='lr'?'You worked left to right. ':hit[0]==='md'?'You did × before ÷. ':hit[0]==='as'?'You did + before '+MI+'. ':'')+
    WHY[hit[0]].replace(/^./,c=>c.toUpperCase())+` Start with ${q.first}.`);
  return no('wrong',`Not quite. Follow BIDMAS: brackets, then powers, then ÷ and × left to right, then + and ${MI} left to right. Start with ${q.first}.`);
}
function checkIn(q,s){
  var e=s.replace(/[×xX*·]/g,'*').replace(/[÷:]/g,'/').replace(/[−–—]/g,'-').replace(/\{/g,'(').replace(/\}/g,')').replace(/\s+/g,''),p=e.split('=');
  if(p.length>2||/[^\d+\-*/()[\]=]/.test(e)) return no('parse','Type the calculation with brackets, for example (3 + 4) × 2. Use * or x for ×.');
  if(p[1]&&!(/^\d+$/.test(p[1])&&eq(F(+p[1]),q.answer))) return no('parse',`The right-hand side must stay ${Fr.text(q.answer)}. Only add brackets on the left.`);
  e=p[0];
  if(/^\d+$/.test(e)) return no('parse','Write the whole calculation with your brackets in it, not just the answer.');
  if(NUM(e)!==NUM(q.src)||OPS(e)!==OPS(q.src)) return no('wrong','Keep the same numbers and signs in the same order: only add brackets.');
  if(!/[([]/.test(e)) return no('wrong',`Without brackets it makes ${Fr.text(q.v0)}. Add one pair of brackets to change the order.`);
  try{var v=val(parse(e));}catch(x){return no('parse','Check your brackets: every ( needs a ) after it.');}
  if(!v) return no('wrong','Those brackets make a division by 0. Try them around a different part.');
  if(eq(v,q.answer)) return {correct:true,feedback:'Correct!'};
  return no('wrong',`Those brackets make ${Fr.text(v)}, not ${Fr.text(q.answer)}. Try them around a different part.`);
}
// levels: N 2..hi, D a dividend, Q + or −, P × or ÷
const T=(w,make)=>({w,make});
function fill(r,p,hi){return p.replace(/[NDQPO]/g,c=>c==='N'?r.int(2,hi):c==='D'?r.int(2,12)*r.int(2,10):c==='Q'?r.pick('+-'):c==='P'?r.pick('*/'):r.pick('+-*/'));}
const ev=(pats,hi,trap)=>T(pats.length,r=>{
  for(var i=0;i<500;i++){var s=fill(r,r.pick(pats),hi),A=V(s);
    if(A&&val(parse(s),1)&&(!trap||slips(s,A).some(x=>x[1][1]===1&&x[1][0]>=0))) return {k:'ev',s};}
  return null;});
const ins=n=>T(3,r=>{var s='N';for(var i=1;i<n;i++) s+=r.pick(i===1?'+-*':'+-*/')+'N';return {k:'in',s:fill(r,s,n>3?9:12),p:r.int(0,9)};});
var levels={
  bronze:{label:'Bronze',templates:[
    T(4,ev(['NQN*N','NQD/N'],12,1).make),T(2,ev(['D/N*N','N-N+N'],12,1).make),T(1,ev(['N*NQN','D/NQN'],12,0).make)
  ]},
  silver:{label:'Silver',templates:[
    ev(['NP(NQN)','(NQN)PN','D/(NQN)','N*(NQN)QN','NQNP(NQN)'],12,1),
    ev(['NQN^2','N^2QNPN','N*N^2','(NQN)^2/N','N^2/N','N^3QN','N^2Q(NQN)'],9,1),
    ev(['NQN*(NQN)QN','D/(NQN)*N','(N-N+N)*N','N+D/(N-N)','NQNP(N-N+N)'],12,1)
  ]},
  gold:{label:'Gold',templates:[
    ev(['N*[NQ(NQN)PN]','[(NQN)PN]/N','NQ[N*(NQN)^2]','N*[(NQN)^2-N]','D/[NQ(NQN)]','[N+N*(N-N)]^2'],9,1),
    ev(['{NQNPN|NQN}','{N^2QN|N*N}','NQ{NQN|N}','{D|NQN}*N','{(NQN)*N|N^2QN}'],12,1),
    ins(3),ins(4)
  ]}
};
L.register({
  id:'order-of-operations',
  title:'Order of operations (BIDMAS)',
  tip:'Type a number, like <kbd>14</kbd>. For "insert brackets", type the calculation, like <kbd>(3 + 4) * 2</kbd>.',
  instruction:{bronze:'Work out each answer. Do × and ÷ before + and −, and work left to right when they share a step.',
    silver:'Work out each answer: brackets first, then powers, then ÷ and ×, then + and −.',
    gold:'Work out each answer. Do the innermost brackets first; a fraction bar groups its whole top and its whole bottom.'},
  levels,util:{parse,val,work,slips,txt},
  make:(z,level)=>z&&make(z,level)
});
})();
