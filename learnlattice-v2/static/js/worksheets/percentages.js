/* Skill #12 (Number, Grades 6–7): percentages. Bronze 10%, 25%, 50%; silver any % from 10%, 5% and 1% blocks;
 gold increase, decrease, the percentage, the whole, FDP conversions. Worked solutions colour a 100% bar of ten 10%
 blocks. Exact arithmetic (LLWS.frac). Tests: tests/worksheets-percentages.test.js */
(()=>{
'use strict';
var L=typeof module!=='undefined'&&module.exports?require('./engine.js'):window.LLWS;
var Fr=L.frac;
const {F,add,sub,mul,div,eq,val}=Fr;
const H=F(100),N=n=>F(n);
const fr=(t,b)=>`<span class="wpc-fr"><span>${t}</span><span>${b}</span></span>`;
const dt=a=>Fr.text(a,1),ft=a=>a[0]+(a[1]>1?'/'+a[1]:''),fh=a=>a[1]>1?fr(a[0],a[1]):''+a[0];
const c2=v=>{var c=Math.round(val(v)*100);return Math.floor(c/100)+'.'+String(c%100).padStart(2,'0');};
// a value with its unit: £24.50 (money always 2 dp when not whole), 2.4 kg, 35
const nv=(v,u)=>u&&u[0]&&v[1]>1?c2(v):dt(v),vt=(v,u)=>!u?dt(v):u[0]?u[0]+nv(v,u):dt(v)+u[1];
const pt=p=>dt(p)+'%';
const dp=v=>{var k=0;while(Math.pow(10,k)%v[1]&&k<6) k++;return k;},mx=u=>u&&u[0]?2:1; // decimal places; money 2 dp, else 1
const pl=(c,t)=>`<span class="wpc-pl wpc-${c}">${t}</span>`,cv=(c,t)=>`<span class="wpc-v wpc-${c}">${t}</span>`;
const row=(c,lab,h)=>({k:'pc',html:`<span class="wpc-row wpc-r${c}"><span class="wpc-chip">${lab}</span><span class="ws-m wpc-line">${h}</span></span>`});
const vis=h=>({k:'pc',html:`<span class="wpc-row wpc-vis">${h}</span>`});
/* the 100% bar: ten 10% cells (more past 100%), filled left to right by coloured segments [[class, percent], …];
 lab: what one 10% cell is worth (or '10%'); cap: the label over the bar */
function bar(segs,lab,cap){
  var tot=segs.reduce((t,s)=>t+s[1],0),n=Math.max(10,Math.ceil(tot/10-1e-9)),i=0,s=segs.map(x=>x.slice()),out='';
  for(var c=0;c<n;c++){
    var room=10,f='';
    while(room>1e-9&&i<s.length){var tk=Math.min(room,s[i][1]);if(tk>1e-9) f+=`<i class="wpc-${s[i][0]}" style="width:${+(tk*10).toFixed(3)}%"></i>`;room-=tk;s[i][1]-=tk;if(s[i][1]<=1e-9) i++;}
    out+=`<span class="wpc-c${c>9?' wpc-cx':''}"><span class="wpc-fl">${f}</span><em>${lab}</em></span>`;
  }
  return `<span class="wpc-bar" style="--n:${n}"><span class="wpc-cap">${cap}</span><span class="wpc-cells">${out}</span></span>`;
}
// a whole percentage as blocks: tens of 10%, one 5%, ones of 1%
function blocks(p){var t=Math.floor(p/10),r=p%10,o=[];if(t) o.push(['t',10,t]);if(r>=5){o.push(['f',5,1]);r-=5;}if(r) o.push(['o',1,r]);return o;}
const BV={t:10,f:20,o:100};
// the build-up method: find 10% (then 5%, 1%), write p% as blocks, add the values (coloured to match the bar)
function build(W,p,u){
  var b=blocks(p),one={t:div(W,N(10)),f:div(W,N(20)),o:div(W,H)},rows=[],tot=F(0);
  rows.push(vis(bar(b.map(x=>[x[0],x[1]*x[2]]),nv(one.t,u),'100% = '+vt(W,u))));
  rows.push(row('t','10%',`10% of ${vt(W,u)} = ${dt(W)} ÷ 10 = ${cv('t',vt(one.t,u))}`));
  if(b.some(x=>x[0]==='f')) rows.push(row('f','5%',`5% is half of 10% = ${nv(one.t,u)} ÷ 2 = ${cv('f',vt(one.f,u))}`));
  if(b.some(x=>x[0]==='o')) rows.push(row('o','1%',`1% of ${vt(W,u)} = ${dt(W)} ÷ 100 = ${cv('o',vt(one.o,u))}`));
  if(b.length>1||b[0][2]>1){
    var many=b.reduce((t,x)=>t+x[2],0)>5,ps=[],vs=[];
    b.forEach(x=>{var k=x[0],P=pl(k,x[1]+'%'),V=cv(k,nv(one[k],u));tot=add(tot,mul(one[k],N(x[2])));
      if(many&&x[2]>1){ps.push(x[2]+' × '+P);vs.push(x[2]+' × '+V);} else for(var j=0;j<x[2];j++){ps.push(P);vs.push(V);}});
    rows.push(row('b','build',`${p}% = ${ps.join(' + ')}`),row('a','add',`${vs.join(' + ')} = ${vt(tot,u)}`));
  }
  return rows;
}
const NM=['Mia','Leo','Ana','Sam','Zoe','Kai','Noor','Ravi','Ella','Tom'],IT=['coat','bike','tent','game','scooter','phone','lamp','guitar'];
function make(z,level){
  var k=z.k,u=z.u||null,W=N(z.W||0),p=z.p,pF=F(Math.round(p*10),10),q={k,u,W:z.W,p,pF},A,T,Hq,al='=',st=[],at='v';
  const fin=h=>st.push({k:'pc',f:'fin',html:`<span class="wpc-row wpc-fin"><span class="ws-m">${h}</span></span>`});
  if(k==='of'){
    A=mul(W,div(pF,H));T=`${pt(pF)} of ${vt(W,u)}`;Hq=`<span class="wpc-pc">${pt(pF)}</span> of <span class="wpc-am">${vt(W,u)}</span>`;
    if(level==='bronze'){
      if(A[1]>1||[10,25,50].indexOf(p)<0) return null;
      var w={50:['half','2'],25:['quarter','4'],10:['tenth','10']}[p];
      st.push(vis(bar([['h',p]],nv(div(W,N(10)),u),'100% = '+vt(W,u))),row('h','÷ '+w[1],`${p}% is a ${w[0]}: ${dt(W)} ÷ ${w[1]} = ${cv('h',vt(A,u))}`));
      if(p===25) st.push(row('g','or',`half of a half: ${dt(W)} ÷ 2 = ${dt(div(W,N(2)))}, then ÷ 2 = ${dt(A)}`));
    } else {
      if(level==='silver'&&(p%1||dp(A)>mx(u)||[10,25,50].indexOf(p)>=0)) return null;
      st=build(W,p,u);
    }
    fin(`${pt(pF)} of ${vt(W,u)} = ${cv('a',vt(A,u))}`);
  } else if(k==='inc'||k==='dec'){
    var up=k==='inc',ch=mul(W,div(pF,H));A=up?add(W,ch):sub(W,ch);
    var it=z.w>=0?IT[z.w%IT.length]:'';
    if(it){T=up?`A ${it} costs ${vt(W,u)}. The price rises by ${pt(pF)}. Find the new price.`:`A ${vt(W,u)} ${it} is reduced by ${pt(pF)} in a sale. Find the sale price.`;al=up?'new price =':'sale price =';}
    else {T=`${up?'Increase':'Decrease'} ${vt(W,u)} by ${pt(pF)}`;al='new amount =';}
    Hq=T.replace(pt(pF),`<span class="wpc-pc">${pt(pF)}</span>`);
    st=build(W,p,u);
    st[0]=vis(bar(up?[['k',100],['n',p]]:[['k',100-p],['x',p]],nv(div(W,N(10)),u),'100% = '+vt(W,u)));
    st.push(row(up?'n':'x',up?'+ add':'− take',`${vt(W,u)} ${up?'+':'−'} ${cv(up?'n':'x',vt(ch,u))} = ${vt(A,u)}`),
      row('m','× in one go',`100% ${up?'+':'−'} ${pt(pF)} = ${pt(up?add(H,pF):sub(H,pF))}, so ${vt(W,u)} × ${dt(div(up?add(H,pF):sub(H,pF),H))} = ${vt(A,u)}`));
    fin(`${al.replace(' =','')} = ${cv('a',vt(A,u))}`);
    at='v';
  } else if(k==='pct'){
    var P=mul(W,div(pF,H));if(P[1]>1||!P[0]||eq(P,W)) return null;
    A=pF;at='p';al='percentage =';
    T=z.w>=0?`${NM[z.w%NM.length]} scored ${dt(P)} out of ${z.W} in a test. What percentage is that?`:`What percentage of ${z.W} is ${dt(P)}?`;Hq=T;
    var s=div(P,W),k100=100/s[1];
    st.push(vis(bar([['s',val(pF)]],'10%',`${dt(P)} out of ${z.W}`)),row('s','fraction',`${dt(P)} out of ${z.W} = ${fr(dt(P),z.W)}${s[1]<z.W?' = '+fh(s):''}`));
    if(k100%1===0) st.push(row('h','× '+k100,`${fh(s)} = ${fr(s[0]*k100+'',100)} = ${pt(pF)}`));
    else st.push(row('h','÷',`${dt(P)} ÷ ${z.W} = ${dt(s)}`),row('m','× 100',`${dt(s)} × 100 = ${pt(pF)}`));
    fin(`${dt(P)} out of ${z.W} = ${cv('a',pt(pF))}`);
  } else if(k==='whole'){
    var P2=mul(W,div(pF,H));if(P2[1]>1) return null;q.P=P2;A=W;al='the number =';
    T=z.w>=0?`${pt(pF)} of the pupils in a year group walk to school. That is ${dt(P2)} pupils. How many pupils are in the year group?`:`${pt(pF)} of a number is ${dt(P2)}. Find the number.`;
    Hq=T.replace(pt(pF),`<span class="wpc-pc">${pt(pF)}</span>`);if(z.w>=0) al='pupils =';
    st.push(vis(bar([['s',p]],'?','100% = ?')));
    if(p%10===0){var tn=div(P2,N(p/10));if(tn[1]>1) return null;
      st.push(row('s',p/10+' blocks',`${p}% is ${p/10} block${p>10?'s':''} of 10%, worth ${dt(P2)}`),row('t','10%',`one block: ${dt(P2)} ÷ ${p/10} = ${cv('t',dt(tn))}`),row('a','× 10',`100% = ${dt(tn)} × 10 = ${dt(W)}`));}
    else st.push(row('s','1/'+100/p,`${p}% is ${fr(1,100/p)} of the whole`),row('a','× '+100/p,`whole = ${dt(P2)} × ${100/p} = ${dt(W)}`));
    fin(`${al.replace(' =','')} = ${cv('a',dt(W))}`);
  } else { // conversions: f2p d2p p2f p2d f2d; z.a/z.b a fraction, z.d a decimal string
    var X=z.b?F(z.a,z.b):z.d?div(N(Math.round(+z.d*1000)),N(1000)):div(pF,H);pF=mul(X,H);q.pF=pF;
    if(!Fr.ends(X)||(k==='p2f'&&X[1]===1)) return null;
    var Xt=z.b?ft(X):dt(X),Xh=z.b?fh(X):dt(X);
    var w2={f2p:'a percentage',d2p:'a percentage',p2f:'a fraction in its simplest form',p2d:'a decimal',f2d:'a decimal'}[k];
    var from=k[0]==='p'?pt(pF):Xt,fromH=k[0]==='p'?`<span class="wpc-pc">${pt(pF)}</span>`:Xh;
    T=`Write ${from} as ${w2}.`;Hq=`Write ${fromH} as ${w2}.`;
    at=k[2]==='p'?'p':k[2];A=at==='p'?pF:X;al=at==='p'?'percentage =':at==='f'?'fraction =':'decimal =';
    st.push(vis(bar([['s',val(pF)]],'10%',`${pt(pF)} = ${fh(X)} = ${dt(X)}`)));
    var dd=1;while(dd%X[1]) dd*=10;
    if(k==='f2p'){ if(100%X[1]===0) st.push(row('h','× '+100/X[1],`${fh(X)} = ${fr(X[0]*100/X[1],100)} = ${pt(pF)}`));
      else st.push(row('h','÷',`${fh(X)} = ${X[0]} ÷ ${X[1]} = ${dt(X)}`),row('m','× 100',`${dt(X)} × 100 = ${pt(pF)}`)); }
    if(k==='d2p') st.push(row('m','× 100',`${dt(X)} × 100 = ${pt(pF)} <small>(digits move two places left)</small>`));
    if(k==='p2d') st.push(row('m','÷ 100',`${pt(pF)} = ${dt(pF)} ÷ 100 = ${dt(X)} <small>(digits move two places right)</small>`));
    if(k==='p2f'){var t0=mul(pF,N(dd/100>1?dd/100:1)),b0=Math.max(100,dd),g=L.gcd(t0[0],b0);
      st.push(row('h','out of 100',`${pt(pF)} = ${fr(dt(pF),100)}${pF[1]>1?' = '+fr(t0[0],b0):''}`),row('s','÷ '+g,`divide top and bottom by ${g}: ${fh(X)}`));}
    if(k==='f2d') st.push(row('h','× '+dd/X[1],`${fh(X)} = ${fr(X[0]*dd/X[1],dd)} = ${dt(X)}`));
    fin(`${fromH} = ${cv('a',at==='p'?pt(pF):at==='f'?fh(X):dt(X))}`);
  }
  if(!A||A[0]<=0||val(A)>9999) return null;
  if(at==='v'&&(dp(A)>mx(u)||level==='bronze'&&A[1]>1)) return null;
  Object.assign(q,{answer:A,at,text:T,html:`<span class="ws-m wpc-q">${Hq}<span class="wpc-al">${al}</span></span>`,steps:st,
    answerText:at==='p'?pt(A):at==='f'?ft(A):vt(A,u),answerHtml:`<span class="ws-m wpc-a">${at==='p'?pt(A):at==='f'?fh(A):vt(A,u)}</span>`});
  q.check=input=>check(q,input);
  return q;
}
function check(q,s){
  const no=(kind,feedback)=>({correct:false,kind,feedback});
  s=String(s==null?'':s).toLowerCase().trim().replace(/(\d),(?=\d{3}(\D|$))/g,'$1');
  var pc=/%|per ?cent/.test(s),t=q.at,A=q.answer;
  var o=s;s=s.replace(/%|per ?cent/g,'').replace(/[£$€]|[a-z]+/g,' ').replace(/^\s*=/,'').trim(); // units and labels are optional
  if(!s&&o) return no('parse','Type the answer as a number, for example 28 or 24.50.');
  if(pc&&t!=='p') return no('parse','This answer is '+(t==='v'?'an amount':t==='f'?'a fraction':'a decimal')+', so leave off the % sign.');
  var r=L.readNumber(s);
  if(r.err) return no('parse',r.err);
  var x=r.n,same=eq(x,A),sl=/\//.test(s);
  if(same&&t==='f'&&!sl) return no('form','Right value, but write it as a fraction (top/bottom), not a decimal.');
  if(same&&t==='f'&&r.u) return no('simplify','The value is right. Now simplify: divide the top and bottom by their highest common factor.');
  if(same&&t!=='f'&&sl) return no('form','Right value. Now write it as '+(t==='p'?'a percentage':t==='d'?'a decimal':'a decimal or a whole number')+'.');
  if(same) return {correct:true,feedback:'Correct!'};
  if(t==='p'&&eq(x,div(A,H))) return no('wrong','That is the decimal. Multiply by 100 to make it a percentage.');
  return no('wrong',diag(q,x));
}
function diag(q,x){
  var W=N(q.W),p=q.pF,u=q.u,k=q.k,P=mul(W,div(p,H)),is=v=>eq(v,x),P10=div(W,N(10)),w=dt(W),ps=pt(p);
  const ten=val(p)===25?`25% is a quarter: ${w} ÷ 4`:val(p)===50?`50% is a half: ${w} ÷ 2`:`10% of ${vt(W,u)} is ${w} ÷ 10 = ${vt(P10,u)}`;
  if(k==='of'||k==='inc'||k==='dec'){
    var up=k==='inc';
    if(k!=='of'&&is(P)) return `That is the ${up?'increase':'decrease'}, ${ps} of ${vt(W,u)}. Now ${up?'add it to':'take it away from'} ${vt(W,u)}.`;
    if(k!=='of'&&is(up?sub(W,P):add(W,P))) return `That ${up?'decreases':'increases'} the amount. This question ${up?'increases it, so add':'decreases it, so take away'} the ${ps}.`;
    if(k!=='of'&&is(up?add(W,p):sub(W,p))) return `${ps} is not the number ${dt(p)}: find ${ps} of ${vt(W,u)} first. ${ten}.`;
    if(k==='of'&&is(sub(W,P))) return `That is what is left, ${pt(sub(H,p))}. The question asks for ${ps}.`;
    if(is(mul(W,p))) return `Percent means “out of 100”, so divide by 100 too. ${ten}.`;
    if(is(p)) return `That is the percentage itself. Find ${ps} of ${vt(W,u)}: ${ten}.`;
    if(is(div(W,p))) return `${ps} of ${w} is not ${w} ÷ ${dt(p)}. ${val(p)===25?'25% is a quarter: divide by 4.':ten+'.'}`;
    if(is(P10)&&val(p)!==10) return `That is only 10%. Now build ${ps} from 10%, 5% and 1% blocks.`;
    var b=blocks(val(p)),tens=b[0][0]==='t'?mul(P10,N(b[0][2])):null;
    if(tens&&b.length>1&&is(k==='of'?tens:up?add(W,tens):sub(W,tens))) return `You have the 10% blocks. ${ps} needs ${b.slice(1).map(y=>y[2]>1?y[2]+' × '+y[1]+'%':y[1]+'%').join(' and ')} as well.`;
    var th=k==='of'?'':', then '+(up?'add it on':'take it away');
    return `Look again: ${ten}`+(val(p)%25||val(p)>50?`. Build ${ps} from 10%, 5% and 1% blocks${th}.`:th+'.');
  }
  if(k==='pct'){
    var Pv=q.W*val(p)/100;
    if(is(div(mul(W,H),N(Pv)))) return `Upside down: the part goes on top. Work out ${dt(F(Pv))} ÷ ${w}, then × 100.`;
    if(is(N(Pv))) return `That is the score, not the percentage. Write ${dt(F(Pv))} out of ${w} as a fraction, then make it out of 100.`;
    return `Look again: write ${dt(F(Pv))} out of ${w} as a fraction, then change it to hundredths (or divide and × 100).`;
  }
  if(k==='whole'){
    if(is(mul(q.P,div(p,H)))) return `That is ${ps} of ${dt(q.P)}. Here ${dt(q.P)} is the ${ps} part: work back to 100%.`;
    return `Look again: ${ps} is ${dt(q.P)}, so find 10% (or 1%) first, then scale up to 100%.`;
  }
  var tens2=[mul(q.answer,N(10)),div(q.answer,N(10)),mul(q.answer,H),div(q.answer,H)].some(is);
  if(tens2) return 'Check the place value: × 100 and ÷ 100 move the digits two places.';
  return {f2p:`Look again: divide the top by the bottom, then × 100.`,d2p:'Look again: multiply the decimal by 100.',p2d:'Look again: divide the percentage by 100.',
    p2f:`Look again: ${ps} means ${dt(p)} out of 100. Write it over 100, then simplify.`,f2d:'Look again: divide the top by the bottom.'}[k];
}
// levels
const T=(w,mk)=>({w,make:mk});
const U=r=>r()<0.45?null:r.pick([['£'],['$'],['€'],['',' kg'],['',' m'],['',' g'],['',' ml'],['',' km']]);
const MO=r=>r.pick([['£'],['$'],['€']]);
var levels={
  bronze:{label:'Bronze',templates:[
    T(3,r=>({k:'of',p:50,W:2*r.int(3,60)*(r()<0.3?5:1),u:U(r)})),
    T(3,r=>({k:'of',p:25,W:4*r.int(2,30)*(r()<0.3?5:1),u:U(r)})),
    T(3,r=>({k:'of',p:10,W:10*r.int(2,60),u:U(r)}))
  ]},
  silver:{label:'Silver',templates:[
    T(5,r=>({k:'of',p:r.pick([5,15,20,30,35,40,45,55,60,65,70,75,80,85,90,95]),W:10*r.int(2,40),u:U(r)})),
    T(3,r=>({k:'of',p:r.pick([2,3,4,6,7,11,12,13,16,21,22,31,51]),W:r()<0.5?100*r.int(1,9):r.int(4,40)*5,u:r()<0.5?MO(r):U(r)})),
    T(2,r=>({k:'of',p:r.pick([15,35,45,65,85,95,75]),W:r.int(3,49)*2+1,u:MO(r)}))
  ]},
  gold:{label:'Gold',templates:[
    T(2,r=>{var w=r()<0.6?r.int(0,99):-1;return {k:'inc',p:r.pick([5,10,15,20,25,30,35,40,12,8,60]),W:r.int(2,40)*10,u:w>=0||r()<0.6?MO(r):U(r),w};}),
    T(2,r=>{var w=r()<0.6?r.int(0,99):-1;return {k:'dec',p:r.pick([5,10,15,20,25,30,35,40,45,12,70]),W:r.int(2,40)*10,u:w>=0||r()<0.6?MO(r):U(r),w};}),
    T(2,r=>{var W=r.pick([20,25,40,50,80,200,250,400,60,120,160,30]);return {k:'pct',p:r.pick(W%8?[5,10,15,20,25,30,35,40,45,55,60,65,70,75,80,85,90,95]:[12.5,37.5,62.5,87.5,15,35,65,85,45,55]),W,w:W<=80&&r()<0.6?r.int(0,99):-1};}),
    T(2,r=>{var p=r.pick([20,30,40,60,70,80,90,5,25,50]);var W=(p%10?20:10)*r.int(2,40);return {k:'whole',p,W,w:W>=60&&r()<0.4?r.int(0,99):-1};}),
    T(1,r=>{var b=r.pick([4,5,8,10,20,25,50,40]),a=r.int(1,b-1);return L.gcd(a,b)>1?null:{k:r()<0.75?'f2p':'f2d',a,b};}),
    T(1,r=>({k:'d2p',d:r.pick([r.int(1,99)/100+'','0.125','0.375','0.075','0.025','1.2','1.25','2.5','0.6','0.05'])})),
    T(1,r=>({k:'p2f',p:r.pick([5*r.int(1,19),5*r.int(1,19),12.5,37.5,2,4,8,24,36,64,75])})),
    T(1,r=>({k:'p2d',p:r.pick([r.int(11,99),r.int(2,9),12.5,17.5,120,150,2.5])}))
  ]}
};
L.register({
  id:'percentages',
  title:'Percentages',
  equation:true,
  tip:'Answers like <kbd>28</kbd>, <kbd>£24.50</kbd>, <kbd>35%</kbd>, <kbd>7/20</kbd> or <kbd>0.125</kbd>; units are optional.',
  instruction:{bronze:'Work out each percentage. Use halves, quarters and tenths.',silver:'Work out each percentage without a calculator: build it from 10%, 5% and 1%.',
    gold:'Answer each question without a calculator. Give money to 2 decimal places.'},
  levels,util:{bar,blocks,vt},
  make:(z,level)=>z&&make(z,level)
});
})();
