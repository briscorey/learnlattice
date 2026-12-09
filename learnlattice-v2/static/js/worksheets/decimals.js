/* Skill (Number, Grades 5–7): decimals. Bronze place value, ordering, + and − with the same number of decimal places,
 × 10, 100, 1000 and ÷ 10, 100; silver + and − with different lengths, decimal × whole, decimal ÷ whole (short
 division); gold decimal × decimal, ÷ a decimal by scaling, change from a note. Worked solutions draw place-value
 columns with the point lined up, coloured digits sliding past a fixed point for × and ÷ 10, numbered tiles for
 "count the decimal places" and the bus stop with the answer's point above the point. Exact arithmetic (LLWS.frac).
 Tests: tests/worksheets-decimals.test.js */
(()=>{
'use strict';
var L=typeof module!=='undefined'&&module.exports?require('./engine.js'):window.LLWS;
const Fr=L.frac,{F,add,sub,mul,div,eq,val}=Fr;
const T=k=>Math.pow(10,k),N=n=>F(n),dt=v=>Fr.text(v,1),V=s=>{var p=String(s).split('.');return F(+(p[0]+(p[1]||'')),T((p[1]||'').length));};
const dp=v=>{var k=0;while(T(k)%v[1]) k++;return k;},top=v=>{var t=0;while(v[0]>=T(t+1)*v[1]) t++;return t;};
const dg=(v,p)=>Math.floor(v[0]*T(6)/v[1]/T(p+6))%10,int=v=>v[0]*T(dp(v))/v[1];
const PL=['th','h','t','O','T','H','Th'],PN=['thousandths','hundredths','tenths','ones','tens','hundreds','thousands'];
const mo=v=>{var c=v[0]*100/v[1];return '£'+Math.floor(c/100)+'.'+String(c%100).padStart(2,'0');};
const fx=(a,b)=>`<span class="wdc-fx"><span>${a}</span><span>${b}</span></span>`;
const row=(c,lab,h)=>({k:'dc',html:`<span class="wdc-row wdc-r${c}"><span class="wdc-chip">${lab}</span><span class="ws-m wdc-line">${h}</span></span>`});
const vis=h=>({k:'dc',html:`<div class="wdc-row wdc-vis">${h}</div>`}),cv=(c,t)=>`<b class="wdc-v wdc-r${c}">${t}</b>`;
/* place-value columns. rows: {op, c: {place: [digit html, class, style]}, pt: show the point, cls} or {ln: 1} for a rule.
 The point is drawn after the ones cell of every row, so the points line up in one column. */
function grid(rows,nh){
  var ks=[0];rows.forEach(r=>{for(var p in r.c||{}) ks.push(+p);});
  var H=Math.max(...ks),Lo=Math.min(...ks),h=nh?'':'<i></i>',p;
  for(p=H;p>=Lo&&!nh;p--) h+=`<i class="wdc-h wdc-c${p+3}${!p&&Lo<0?' wdc-o':''}">${PL[p+3]}</i>`;
  rows.forEach(r=>{
    if(r.ln) return h+='<i class="wdc-ln"></i>';
    h+=`<i class="wdc-op ${r.oc||''}">${r.op||''}</i>`;
    for(p=H;p>=Lo;p--){var c=r.c[p]||['',''];h+=`<i class="${c[1]}${!p&&Lo<0?' wdc-o':''}${!p&&r.pt?' wdc-pt':''} ${r.cls||''}"${c[2]?` style="${c[2]}"`:''}>${c[0]}</i>`;}
  });
  return `<div class="wdc-pv" style="grid-template-columns:auto repeat(${H-Lo+1},1.7em)">${h}</div>`;
}
// v as digits from its top place to its last decimal place, padded with faded zeros down to place lo
function cells(v,lo,cl){var c={},d=dp(v);for(var p=top(v);p>=Math.min(-d,lo||0);p--) c[p]=[p<-d?0:dg(v,p),(p<-d?'wdc-z ':'')+(cl||'wdc-c'+(p+3))];return c;}
const R=(v,op,lo)=>({op,c:cells(v,lo),pt:dp(v)>0||lo<0});
// column + or −: points lined up, gaps filled with zeros, carries (or exchanges, the old digit crossed out) above
function column(a,b,s,m){
  var lo=-Math.max(dp(a),dp(b),m||0),res=s>0?add(a,b):sub(a,b),ex={},hit=[],cy=0,p;
  for(p=lo;p<=top(s>0?res:a);p++){
    var x=dg(a,p),y=dg(b,p);
    if(s>0){cy=x+y+cy>9?1:0;if(cy) ex[p+1]=[1,'wdc-cy'];}
    else{var u=x-cy;cy=u<y?1:0;u+=10*cy;if(u!==x){ex[p]=[u,'wdc-cy'];hit.push(p);}}
  }
  var A=R(a,'',lo);hit.forEach(p=>{A.c[p][1]+=' wdc-x';});
  return grid([...Object.keys(ex).length?[{c:ex,cls:'wdc-sm'}]:[],A,R(b,s>0?'+':'−',lo),{ln:1},R(res,'',lo),{ln:1}]);
}
// × or ÷ 10^k: each non-zero-led digit keeps its colour and slides k places (animated on screen); the point stays still
function slide(a,k,s){
  var res=s>0?mul(a,N(T(k))):div(a,N(T(k))),ca=cells(a,0,'wdc-z'),cr={},i=0,ps=[],p;
  for(p in ca) if(ca[p][0]) ps.push(+p);
  for(p=Math.max(...ps);p>=Math.min(...ps);p--){var cl='wdc-k'+(i++%6);ca[p][1]=cl;cr[p+s*k]=[ca[p][0],cl+' wdc-sl','--s:'+s*k];}
  var rc=cells(res,0,'wdc-z');for(p in cr) rc[p]=cr[p];
  return grid([{c:ca,pt:dp(a)>0},{op:(s>0?'×':'÷')+' '+T(k),oc:'wdc-opw',c:rc,pt:dp(res)>0}]);
}
// digit tiles; the digits after the point numbered 1, 2, 3 (the decimal places); the first z tiles are added zeros
function tiles(str,z){var i=0,j=0,a=0;return '<span class="wdc-tl">'+[...str].map(ch=>ch==='.'?(a=1,'<s>.</s>'):`<b class="${j++<z?'wdc-z ':''}${a?'wdc-n':''}"${a?` data-n="${++i}"`:''}>${ch}</b>`).join('')+'</span>';}
// short division (the bus stop): remainders carried as small digits, the answer's point straight above the point
function bus(D,n){
  var Q=div(D,N(n)),k=Math.max(dp(D),dp(Q)),cd=cells(D,-k),cq={},r=0,lead=1;
  for(var p=top(D);p>=-k;p--){var c=r*10+dg(D,p),q=Math.floor(c/n);
    if(r) cd[p][0]=`<sup>${r}</sup>`+cd[p][0];
    r=c%n;if(q||p<=0||!lead){cq[p]=[q,'wdc-q wdc-c'+(p+3)];lead=0;}}
  return grid([{c:cq,pt:k>0},{op:n,oc:'wdc-dv',c:cd,pt:k>0,cls:'wdc-bus'}]);
}
// ignore the points, multiply whole numbers (split the larger), count the decimal places, put the point back
function times(a,b){
  var x=int(a),y=int(b),P=x*y,K=dp(a)+dp(b),st=[],big=Math.max(x,y),sm=Math.min(x,y),t=big-big%10;
  st.push(vis(`${tiles(dt(a))} <span class="wdc-op2">×</span> ${tiles(dt(b))}`));
  st.push(row('k','no points',`${x} × ${y} = ${big%10&&big>10&&big<100&&sm<10?`${t} × ${sm} + ${big%10} × ${sm} = ${t*sm} + ${big%10*sm} = `:''}${cv('k',P)}`));
  st.push(row('n','count',`decimal places: ${dp(a)} in ${dt(a)} + ${dp(b)} in ${dt(b)} = ${cv('n',K)}`));
  var s=String(P),z=Math.max(0,K+1-s.length);s='0'.repeat(z)+s;s=K?s.slice(0,s.length-K)+'.'+s.slice(-K):s;
  st.push(vis(`${P} → ${tiles(s,z)}${dt(V(s))!==s?' = '+dt(V(s))+' <small>(a 0 at the end of a decimal can go)</small>':''}`));
  return st;
}
const NM=['Ana','Leo','Mia','Sam','Zoe','Kai','Noor','Ravi','Ella','Tom'],IT=['pens','apples','stickers','pencils','rulers','drinks','bus tickets','plants'];
function make(z,level){
  var k=z.k,a=z.a&&V(z.a),b=z.b&&V(z.b),A,txt,st=[],q={k},eqn=1,ans;
  const fin=h=>st.push({k:'dc',f:'fin',html:`<span class="wdc-row wdc-fin"><span class="ws-m">${h}</span></span>`});
  if(k==='pv'){
    var p=z.p,d=dg(a,p);if(!d||p<-dp(a)||p>top(a)) return null;
    A=p<0?F(d,T(-p)):N(d*T(p));Object.assign(q,{d,p});
    txt=`What is the value of the ${d} in ${dt(a)}?`;
    var c=cells(a);c[p][1]+=' wdc-hl';
    st.push(vis(grid([{c,pt:dp(a)>0}])),row('c'+(p+3),PL[p+3],`the ${d} is in the ${PN[p+3]} column: ${d} ${d>1?PN[p+3]:PN[p+3].slice(0,-1)} = ${p<0?fx(d,T(-p)):d+' × '+T(p)} = ${cv('c'+(p+3),dt(A))}`));
    fin(`the ${d} is worth ${cv('a',dt(A))}`);
  } else if(k==='ord'){
    var l=z.l.map(V),srt=l.slice().sort((x,y)=>val(x)-val(y)),K=Math.max(...l.map(dp));
    if(srt.some((x,i)=>i&&eq(x,srt[i-1]))) return null;
    A=srt;q.l=l;txt=`Write in order, smallest first: ${l.map(dt).join(', ')}`;
    st.push(vis(grid(l.map(v=>R(v,`<b class="wdc-rank">${srt.findIndex(x=>eq(x,v))+1}</b>`,-K)))),
      row('z','zeros',`fill the gaps with zeros so each number has ${K} decimal place${K>1?'s':''}: ${l.map(v=>{var s=dt(v);return dp(v)<K?s+(dp(v)?'':'.')+'<span class="wdc-zz">'+'0'.repeat(K-dp(v))+'</span>':s;}).join(', ')}`),
      row('c3','compare','compare column by column from the left: ones, then tenths, then hundredths'));
    fin(srt.map((v,i)=>`<span class="wdc-o${i}">${dt(v)}</span>`).join(' &lt; '));
  } else if(k==='add'||k==='sub'){
    var s=k==='add'?1:-1;A=s>0?add(a,b):sub(a,b);if(A[0]<=0) return null;eqn=0;
    txt=`${dt(a)} ${s>0?'+':'−'} ${dt(b)}`;var mx=Math.max(dp(a),dp(b)),pad=[a,b].filter(v=>dp(v)<mx);
    st.push(row('p','line up',`line up the points${pad.length?': write '+pad.map(v=>dt(v)+' as '+dt(v)+(dp(v)?'':'.')+'<span class="wdc-zz">'+'0'.repeat(mx-dp(v))+'</span>').join(' and '):''}`),vis(column(a,b,s)));
  } else if(k==='m10'||k==='d10'){
    var up=k==='m10',e=q.e=z.e;A=up?mul(a,N(T(e))):div(a,N(T(e)));if(dp(A)>3||top(A)>3) return null;eqn=0;
    txt=`${dt(a)} ${up?'×':'÷'} ${T(e)}`;
    st.push(vis(slide(a,e,up?1:-1)),row(up?'k':'n',(up?'× ':'÷ ')+T(e),`every digit moves ${e} place${e>1?'s':''} ${up?'left (bigger)':'right (smaller)'}; the point stays still`));
  } else if(k==='mul'){
    A=mul(a,b);if(dp(A)>3) return null;eqn=0;txt=`${dt(a)} × ${dt(b)}`;
    st=times(a,b);
    if(val(a)>=1&&val(b)>=1){var ra=Math.round(val(a)),rb=Math.round(val(b));st.push(row('e','estimate',`${ra} × ${rb} = ${ra*rb}, close to ${dt(A)} ✓`));}
  } else if(k==='dw'){
    var n=q.n=z.n;A=div(a,N(n));if(!Fr.ends(A)||dp(A)>3) return null;eqn=0;txt=`${dt(a)} ÷ ${n}`;
    st.push(vis(bus(a,n)),row('p','point',`the point in the answer goes straight above the point in ${dt(a)}${dp(A)>dp(a)?'; write extra zeros (faded) to keep dividing':''}`),
      row('e','check',`${dt(A)} × ${n} = ${dt(a)} ✓`));
  } else if(k==='dd'){
    var e2=dp(b),a2=mul(a,N(T(e2))),b2=int(b);A=div(a,b);if(!Fr.ends(A)||dp(A)>2) return null;eqn=0;txt=`${dt(a)} ÷ ${dt(b)}`;
    st.push(vis(`${fx(dt(a),dt(b))} <span class="wdc-sc">× ${T(e2)}<i>both</i></span> ${fx(dt(a2),b2)}`),
      row('k','× '+T(e2),`make the divisor whole: ${dt(a)} ÷ ${dt(b)} = ${dt(a2)} ÷ ${b2} <small>(× ${T(e2)} both numbers: the answer stays the same)</small>`));
    if(A[1]===1&&val(A)<=12) st.push(row('n','÷',`${dt(a2)} ÷ ${b2} = ${cv('n',dt(A))}, because ${b2} × ${dt(A)} = ${dt(a2)}`));
    else st.push(vis(bus(a2,b2)));
    st.push(row('e','check',`${dt(A)} × ${dt(b)} = ${dt(a)} ✓`));
  } else if(k==='chg'){
    var nm=NM[z.w%NM.length],cost=mul(b,N(z.n)),W=N(z.N),pc=b[0]*100/b[1];A=sub(W,cost);if(A[0]<=0||eq(A,cost)) return null;Object.assign(q,{n:z.n,cost,W});
    txt=`${nm} buys ${z.n} ${IT[z.w%IT.length]} at ${mo(b)} each and pays with a £${z.N} note. How much change should ${nm} get?`;
    st.push(row('k','cost',`${z.n} × ${mo(b)}: ${pc} × ${z.n} = ${pc*z.n}, put back 2 decimal places: ${cv('k',mo(cost))}`),
      row('p','change',`£${z.N} − ${mo(cost)}: write £${z.N} as ${z.N}.00 and line up the points`),vis(column(W,cost,-1,2)));
    fin(`change = ${cv('a',mo(A))}`);ans=mo(A);
  }
  if(!txt||!A) return null;
  ans=ans||(k==='ord'?A.map(dt).join(', '):dt(A));
  Object.assign(q,{a,b,answer:A,text:txt,equation:!!eqn,steps:st,answerText:ans,
    html:`<span class="ws-m wdc-q">${txt.replace(/(\d)\.(\d)/g,'$1<span class="wdc-dot">.</span>$2')}</span>`,answerHtml:`<span class="ws-m wdc-a">${ans}</span>`});
  q.check=input=>check(q,input);
  return q;
}
const no=(kind,feedback)=>({correct:false,kind,feedback});
function check(q,s){
  s=String(s==null?'':s).toLowerCase().replace(/[−–—﹣－]/g,'-').replace(/([+-])\s+(?=\d|\.)/g,'$1').trim();
  if(!s) return no('parse','Type your answer first.');
  if(q.k==='ord') return checkOrd(q,s);
  var w=q.k==='pv'&&s.match(/^(\d) ?(tenth|hundredth|thousandth|one|ten|hundred)s?$/);
  if(w){var m={tenth:'/10',hundredth:'/100',thousandth:'/1000',one:1,ten:10,hundred:100}[w[2]];s=m[0]==='/'?w[1]+m:''+w[1]*m;}
  s=s.replace(/^[a-z ]*=/,'').replace(/[£$€]|pounds?/g,'').trim();
  var dc=/^\d*,\d+$/.test(s)&&L.readNumber(s.replace(',','.'));
  if(dc&&(!/^[1-9]\d{0,2},\d{3}$/.test(s)||eq(dc.n,q.answer))) return no('parse','Use a decimal point, not a comma: for example 2.5.');
  if(/^[1-9]\d{0,2}(,\d{3})+(\.\d+)?$/.test(s)) s=s.replace(/,/g,'');
  var r=L.readNumber(s);
  if(r.err) return no('parse',r.err);
  if(eq(r.n,q.answer)) return /\//.test(s)&&!w&&q.k!=='pv'?no('form','Right value. Now write it as a decimal.'):{correct:true,feedback:'Correct!'};
  return no('wrong',diag(q,r.n));
}
function checkOrd(q,s){
  var p=s.replace(/^[^:]*:/,'').split(/\s*[,;<]\s*|\s+/).filter(x=>x),x=p.map(t=>L.readNumber(t));
  if(x.some(r=>r.err)||!p.length) return no('parse','Write the numbers separated by commas, smallest first, like 0.3, 1.25, 2.');
  var v=x.map(r=>r.n),A=q.answer,key=l=>l.map(dt).sort().join();
  if(v.length===A.length&&v.every((y,i)=>eq(y,A[i]))) return {correct:true,feedback:'Correct!'};
  if(key(v)!==key(A)) return no('wrong',`Look again: use each of the ${A.length} numbers from the question once.`);
  if(v.every((y,i)=>eq(y,A[A.length-1-i]))) return no('wrong','Right numbers, but biggest first. The question asks for smallest first.');
  var lg=A.slice().sort((y,z)=>int(y)-int(z)||val(y)-val(z));
  if(v.every((y,i)=>eq(y,lg[i]))) return no('wrong','More digits does not mean bigger: 0.45 is smaller than 0.5. Fill the gaps with zeros (0.50) and compare the tenths first.');
  return no('wrong','Look again: fill the gaps with zeros so every number has the same number of decimal places, then compare column by column from the left.');
}
function diag(q,x){
  var k=q.k,a=q.a,b=q.b,A=q.answer,is=v=>eq(v,x),p10=[-3,-2,-1,1,2,3].some(j=>is(mul(A,j>0?N(T(j)):F(1,T(-j)))));
  if(k==='pv'){
    if(is(N(q.d))) return `That is the digit itself. Its value depends on its column: it is in the ${PN[q.p+3]} column.`;
    if(p10) return `Check the column: after the point come tenths, then hundredths, then thousandths. The ${q.d} is in the ${PN[q.p+3]} column.`;
    return `Look again: which column is the ${q.d} in? Its value is ${q.d} of those.`;
  }
  if(k==='add'||k==='sub'||k==='chg'){
    var s=k==='add'?1:-1,u=k==='chg'?q.W:a,v=k==='chg'?q.cost:b,m=Math.max(dp(u),dp(v)),n=Math.min(dp(u),dp(v));
    if(k==='chg'&&is(q.cost)) return `That is what the ${q.n} items cost. Now take it away from £${val(q.W)} to find the change.`;
    if(k==='chg'&&is(sub(q.W,b))) return `That is the change for one item. Work out the cost of all ${q.n} first: ${q.n} × ${mo(b)}.`;
    var mis=[m,n].map(j=>F(int(u)+s*int(v),T(j)));
    if(dp(u)!==dp(v)&&mis.some(is)) return `Line up the decimal points, not the last digits: fill the gaps with zeros so both numbers have ${m} decimal places.`;
    if(is(s>0?sub(u,v):add(u,v))) return `Check the sign: this question ${s>0?'adds':'takes away'}.`;
    if(s<0){var dd=F(0);for(var p=-m;p<=top(u);p++) dd=add(dd,mul(N(Math.abs(dg(u,p)-dg(v,p))),p<0?F(1,T(-p)):N(T(p))));
      if(is(dd)) return 'In every column take the bottom digit from the top. When the top digit is smaller, exchange 1 from the column on the left.';}
    if(s>0){var nc=F(0);for(p=-m;p<=top(A);p++) nc=add(nc,mul(N((dg(u,p)+dg(v,p))%10),p<0?F(1,T(-p)):N(T(p))));
      if(is(nc)) return 'Don’t forget to carry: when a column adds up to 10 or more, carry the 1 into the next column on the left.';}
    if(p10) return 'Check where the point goes: line up the points, and the answer’s point goes straight below them.';
    return `Look again: write both numbers in place-value columns with the points lined up (fill gaps with zeros), then ${s>0?'add':'subtract'} column by column from the right.`;
  }
  if(k==='m10'||k==='d10'){
    var up=k==='m10',e=Math.round(Math.log10(val(div(up?A:a,up?a:A))));
    if(is(a)) return `Writing a 0 on the end of a decimal does not change it (${dt(a)}0 = ${dt(a)}). Move every digit ${e} place${e>1?'s':''} ${up?'left':'right'} instead.`;
    if(is(up?div(a,N(T(e))):mul(a,N(T(e))))) return up?'Multiplying by 10, 100 or 1000 makes the number bigger: the digits move left.':'Dividing by 10, 100 or 1000 makes the number smaller: the digits move right.';
    if(p10) return `Move the digits ${e} place${e>1?'s':''}: one place for each zero in ${T(e)}.`;
    return `Look again: put ${dt(a)} in place-value columns and move every digit ${e} place${e>1?'s':''} ${up?'left':'right'}.`;
  }
  if(k==='mul'){
    var K=dp(a)+dp(b);
    if(p10) return `Count the decimal places: ${dp(a)} in ${dt(a)} and ${dp(b)} in ${dt(b)}, so the answer has ${K}. Count them from the right of ${int(a)*int(b)}.`;
    if(dp(b)===0&&a[1]>1){var wa=Math.floor(val(a)),fp=sub(a,N(wa)),f=String(int(fp)*b[0]);
      if(wa&&is(add(N(wa*b[0]),F(+f,T(f.length))))) return `${dt(fp)} × ${dt(b)} = ${dt(mul(fp,b))}, not 0.${f}. Ignore the point instead: ${int(a)} × ${dt(b)}, then put back ${dp(a)} decimal place${dp(a)>1?'s':''}.`;}
    return `Look again: ignore the points, multiply ${int(a)} × ${int(b)}, then put back ${K} decimal place${K>1?'s':''}.`;
  }
  if(k==='dw'){
    if(p10) return `Check the point: in the bus stop the answer’s point goes straight above the point in ${dt(a)}.`;
    return `Look again: divide each digit by ${q.n}, carrying any remainder to the next digit. Check: your answer × ${q.n} should be ${dt(a)}.`;
  }
  // dd
  if(p10) return `Multiply both numbers by the same power of 10 so the divisor is whole: ${dt(a)} ÷ ${dt(b)} = ${dt(mul(a,N(T(dp(b)))))} ÷ ${int(b)}.`;
  if(is(mul(a,b))) return 'That is multiplying. This question divides.';
  return `Look again: make the divisor whole (× ${T(dp(b))} both numbers), then divide. Check: your answer × ${dt(b)} should be ${dt(a)}.`;
}
// levels
const W=(w,mk)=>({w,make:mk});
const ds=(n,k)=>dt(F(n,T(k))),dn=(r,lo,hi,k)=>{var n=r.int(lo,hi);if(k&&n%10===0) n+=r.int(1,9);return ds(n,k);};
function pv(r,silver){var dgs=[1,2,3,4,5,6,7,8,9].sort(()=>r()-.5),w=r.int(silver?1:0,2),k=r.int(silver?2:1,3),n=dgs.slice(0,w+k).join('');
  return {k:'pv',a:w?ds(+n,k):'0.'+n,p:w&&r()<0.25?r.int(0,w-1):-r.int(1,k)};}
function ord(r,n,K){var a=r.int(1,9),b=r.int(1,9),w=r.int(0,K>2?1:4)+'.',c=K>2?[w+a,w+a+b,w+'0'+a,w+a+'0'+b,w+b+a,w+b,w+'00'+a,w+a+b+a]:[w+a,w+a+b,w+'0'+a,w+b+a,w+b,(+w+1)+'.'+a,w+'0'+b];
  c=c.map(x=>dt(V(x))).filter((x,i,l)=>l.indexOf(x)===i&&!/\.0+$/.test(x)).sort(()=>r()-.5);return c.length>=n?{k:'ord',l:c.slice(0,n)}:null;}
function sh(r,lo,hi,e,s){var k=r.int(0,2);return {k:s,a:dn(r,lo,hi,k),e};}
var levels={
  bronze:{label:'Bronze',templates:[
    W(2,r=>pv(r)),W(2,r=>ord(r,4,2)),
    W(2,r=>{var k=r.int(1,2);return {k:'add',a:dn(r,11,k>1?2999:399,k),b:dn(r,11,k>1?999:199,k)};}),
    W(2,r=>{var k=r.int(1,2),a=r.int(k>1?150:30,k>1?2999:499),b=r.int(11,a-10);return {k:'sub',a:dn(r,a,a,k),b:dn(r,b,b,k)};}),
    W(2,r=>sh(r,2,999,r.int(1,3),'m10')),W(2,r=>sh(r,2,999,r.int(1,2),'d10'))
  ]},
  silver:{label:'Silver',templates:[
    W(1,r=>ord(r,5,3)),W(1,r=>pv(r,1)),
    W(2,r=>{var k=r.int(0,2),j=r.int(1,3);if(j===k) return null;return {k:'add',a:dn(r,2,k?999:40,k),b:dn(r,2,j>2?9999:999,j)};}),
    W(2,r=>{var k=r.int(0,1),j=r.int(1,3),b=dn(r,2,j>2?9999:999,j),a=dn(r,Math.ceil(val(V(b))*T(k))+1,Math.ceil(val(V(b))*T(k))+(k?400:30),k);return k===j?null:{k:'sub',a,b};}),
    W(3,r=>({k:'mul',a:dn(r,11,r()<0.5?99:999,r.int(1,2)),b:''+r.pick([2,3,4,5,6,7,8,9,9,7])})),
    W(3,r=>{var n=r.int(2,9),q=dn(r,11,r()<0.5?99:999,r.int(1,2));var D=mul(V(q),N(n));return dp(D)>2||val(D)>=100?null:{k:'dw',a:dt(D),n};}),
    W(1,r=>{var s=r()<0.5,e=r.int(1,3);return {k:s?'m10':'d10',a:s?ds(r.int(1,99),r.int(2,3)):dn(r,1,99,r.int(0,1)),e};})
  ]},
  gold:{label:'Gold',templates:[
    W(4,r=>{var i=r.int(1,2),j=r.int(1,2);if(i+j>3&&r()<0.7) return null;return {k:'mul',a:dn(r,2,r()<0.5?9:99,i),b:dn(r,2,r()<0.7?9:19,j)};}),
    W(4,r=>{var e=r.int(1,2),bi=r.int(2,12);if(bi%10===0) return null;var Q=r()<0.6?N(r.int(2,40)):F(r.int(11,99),10),A=mul(Q,F(bi,T(e)));return dp(A)>3?null:{k:'dd',a:dt(A),b:ds(bi,e)};}),
    W(2,r=>{var n=r.int(2,6),p=r.int(15,499),Nn=r.pick([5,10,20]);if(p%5&&r()<0.5) p-=p%5;return n*p>=Nn*100||p%100===0||p%10===0&&r()<0.5?null:{k:'chg',w:r.int(0,99),n,b:ds(p,2),N:Nn};})
  ]}
};
L.register({
  id:'decimals',
  title:'Decimals',
  equation:false,
  tip:'Answers like <kbd>0.5</kbd>, <kbd>.5</kbd>, <kbd>20.4</kbd> or <kbd>£5.95</kbd>; for ordering, commas between: <kbd>0.405, 0.45, 0.5</kbd>.',
  instruction:{bronze:'Line up the decimal points. Fill any gaps with zeros.',silver:'Line up the points to add and subtract; count the decimal places to multiply; keep the point above the point to divide.',
    gold:'Count the decimal places to multiply. To divide by a decimal, first make the divisor a whole number.'},
  levels,util:{grid,cells,column,slide,bus,tiles,V},
  make:(z,level)=>z&&make(z,level)
});
})();
