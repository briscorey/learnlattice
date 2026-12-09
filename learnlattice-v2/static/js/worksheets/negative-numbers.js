/* Skill (Number, Grades 6–7): negative numbers. Bronze order, + and − across zero, temperature; silver + and − a
 negative, × and ÷ signs; gold order of operations, contexts, the mean. Worked solutions: number-line jumps split at
 zero, "− (−3)" turning into a plus, zero-pair counters, the sign table. Tests: tests/worksheets-negative-numbers.test.js */
(()=>{
'use strict';
var L=typeof module!=='undefined'&&module.exports?require('./engine.js'):window.LLWS;
const M=L.MINUS,F=L.frac.F,ab=Math.abs;
const n=x=>(x<0?M:'')+ab(x),br=x=>x<0?'('+n(x)+')':n(x),sg=x=>(x<0?M:'+')+ab(x);
const row=(c,lab,h)=>({k:'ng',html:`<span class="wng-row wng-r${c}"><span class="wng-chip">${lab}</span><span class="ws-m wng-line">${h}</span></span>`});
const vis=h=>({k:'ng',html:`<div class="wng-row wng-vis">${h}</div>`}),cv=(c,t)=>`<b class="wng-v wng-r${c}">${t}</b>`;
/* number line lo..hi (negatives blue, positives orange); J: jumps [from, to, label] as arcs with arrowheads above the
 line (right orange, left blue); D: dots [value, class, label above] */
function line(lo,hi,J,D){
  var u=hi-lo,s=Math.max(12,Math.min(30,340/u)),X=v=>+(16+(v-lo)*s).toFixed(1),y=J.length?62:D[0][2]?46:30,ev=s<15?5:s<21?2:1,o='',v;
  if(lo<0) o+=`<line class="wng-an" x1="${X(lo)-10}" x2="${X(Math.min(0,hi))}" y1="${y}" y2="${y}"/>`;
  if(hi>0) o+=`<line class="wng-ap" x1="${X(Math.max(0,lo))}" x2="${X(hi)+10}" y1="${y}" y2="${y}"/>`;
  var E=D.map(d=>d[0]),hi2=0;
  // under the line: every ev-th value, and the start and end dots in bold (a dot labelled above keeps a plain label)
  for(v=lo;v<=hi;v++){var e=E.indexOf(v),b=e>=0&&!D[e][2],t=b||v%ev===0&&!E.some((w,i)=>!D[i][2]&&w!==v&&ab(w-v)<ev),c=b?' wng-d'+D[e][1]:v?v<0?' wng-tn':' wng-tp':' wng-t0';
    o+=`<line class="wng-tk${c}" x1="${X(v)}" x2="${X(v)}" y1="${y-(t?6:4)}" y2="${y+(t?6:4)}"/>`+(t?`<text class="wng-lb${c}${b?' wng-lbb':''}" x="${X(v)}" y="${y+21}">${n(v)}</text>`:'');}
  J.forEach(j=>{var a=X(j[0]),b=X(j[1]),m=(a+b)/2,h=Math.min(44,12+ab(b-a)*.3),d=b>a?1:-1,tx=b-m,l=Math.hypot(tx,2*h),ux=tx/l,uy=2*h/l,
    hd=w=>`${(b-8*(ux*Math.cos(w)-uy*Math.sin(w))).toFixed(1)},${(y-4-8*(ux*Math.sin(w)+uy*Math.cos(w))).toFixed(1)}`;
    o+=`<g class="wng-j${d>0?'r':'l'}"><path d="M${a} ${y-4}Q${m} ${(y-4-2*h).toFixed(1)} ${b} ${y-4}"/><polygon points="${b},${y-4} ${hd(.45)} ${hd(-.45)}"/><text x="${m}" y="${(y-h-10).toFixed(1)}">${j[2]}</text></g>`;});
  // a dot's own label sits above it, lifted when the dot before is too close
  D.forEach((d,i)=>{hi2=i&&(d[0]-D[i-1][0])*s<30&&!hi2?1:0;o+=`<circle class="wng-d${d[1]}" cx="${X(d[0])}" cy="${y}" r="6"/>`+(d[2]?`<text class="wng-dl wng-d${d[1]}" x="${X(d[0])}" y="${y-13-hi2*15}">${d[2]}</text>`:'');});
  var W=X(hi)+20;return `<svg class="wng-nl" viewBox="0 0 ${W} ${y+30}" style="--w:${W}px" aria-hidden="true">${o}</svg>`;
}
// start at x and move d: one arc, or two split at 0 when the move crosses zero
function jump(x,d){
  var y=x+d,J=x*y<0?[[x,0],[0,y]]:[[x,y]];if(ab(d)>40||Math.max(ab(x),ab(y))>45) return [];
  return [vis(line(Math.min(x,y,0)-1,Math.max(x,y,0)+1,J.map(j=>[j[0],j[1],sg(j[1]-j[0])]),[[x,'s'],[y,'e']]))];
}
// "− (−c)" → "+ c" (or "+ (−c)" → "− c"): two signs meet, a plus is built from two bars (animated on screen)
const flip=m=>`<span class="wng-two"><b>${m?'+':M}</b><b>${M}</b></span><span class="wng-arr">→</span><span class="wng-flip${m?' wng-fm':''}"><i></i><i></i></span>`;
// zero-pair counters for a − (−c): yellow + and red −, zero pairs added, c red counters taken away
function counters(a,c){
  var p=Math.max(a,0),r=Math.max(-a,0),z=Math.max(0,c-r),C=(k,cl)=>Array(k).fill(`<i class="wng-${cl}">${cl[1]==='p'?'+':M}</i>`).join(''),R=(lab,h)=>`<span class="wng-ctr"><em>${lab}</em>${h}</span>`;
  return R(n(a),C(p,'cp')+C(r,'cn'))+(z?R(`+ ${z} zero pair${z>1?'s':''}`,C(p,'cp')+C(z,'cp wng-new')+C(r,'cn')+C(z,'cn wng-new')):'')+
    R(`take ${c} red`,C(p+z,'cp')+C(r+z-c,'cn')+C(c,'cn wng-out'))+R(`= ${n(a+c)}`,C(p+z,'cp')+C(r+z-c,'cn'));
}
const sgn=(x,y,o)=>`<span class="wng-sgn">${['++','+−','−+','−−'].map(t=>`<i class="${(t[0]==='−')===(x<0)&&(t[1]==='−')===(y<0)?'wng-on':''}">${t[0]} ${o} ${t[1]} = ${t[0]===t[1]?'+':M}</i>`).join('')}</span>`;
const rule=(x,y)=>(x<0)===(y<0)?'same signs: the answer is positive':'different signs: the answer is negative';
const NM=['Sam','Mia','Leo','Ana','Kai','Zoe','Noor','Ravi'];
function make(z,level){
  var k=z.k,a=z.a,c=z.b,A,txt,st=[],q={k,a,b:c,f:z.f},eqn=0,u='';
  const fin=h=>st.push({k:'ng',f:'fin',html:`<span class="wng-row wng-fin"><span class="ws-m">${h}</span></span>`});
  // a move of d from x, in words and on the line
  const move=(x,d,w)=>{st.push(row('j','move',`${w||'start at '+n(x)+' and move '+ab(d)+(d>0?' right':' left')}${x*(x+d)<0?`: ${ab(x)} to reach 0, then ${ab(x+d)} more`:''}`),...jump(x,d));};
  if(k==='ord'){
    var l=z.l,s=l.slice().sort((x,y)=>x-y);if(new Set(l).size<l.length) return null;A=s;eqn=1;
    txt=`Write in order, smallest first: ${l.map(n).join(', ')}`;
    st.push(vis(line(s[0]-1,s[s.length-1]+1,[],s.map((v,i)=>[v,'o'+i,n(v)]))),
      row('n','left is less',`further left on the number line is smaller${s[1]<0?`: ${n(s[0])} is further below zero than ${n(s[1])}, so ${n(s[0])} &lt; ${n(s[1])}`:''}`));
    fin(s.map((v,i)=>`<span class="wng-o${i}">${n(v)}</span>`).join(' &lt; '));
  } else if(/^(add|sub|addn|subn|tmp)$/.test(k)){
    var d=k==='add'||k==='subn'||k==='tmp'&&z.up?c:-c;A=a+d;
    txt=k==='add'?`${n(a)} + ${c}`:k==='sub'?`${n(a)} − ${c}`:k==='addn'?`${n(a)} + (${M}${c})`:k==='subn'?`${n(a)} − (${M}${c})`:
      `The temperature is ${n(a)} °C. It ${z.up?'rises':'falls'} by ${c} °C. What is the new temperature?`;
    if(k==='tmp'){u='°C';eqn=1;}
    if(k==='addn'||k==='subn'){var sb=k==='subn';
      st.push(row('s','two signs',`${sb?M+' ('+M+c+')':'+ ('+M+c+')'} = ${sb?'+ ':M+' '}${c}: ${sb?'taking away a negative is the same as adding':'adding a negative is the same as taking away'}`),
        vis(`<span class="wng-sgx">${n(a)} ${flip(!sb)} ${c}</span> <span class="ws-m">${n(a)} ${sb?'+':M} ${c}</span>`));
      if(sb&&ab(a)<=6&&c<=6) st.push(vis(counters(a,c)));}
    move(a,d);
    if(k==='tmp') fin(`new temperature = ${cv('a',n(A)+' °C')}`);
  } else if(k==='mul'||k==='div'){
    var mu=k==='mul';A=mu?a*c:a/c;if(!mu&&A%1) return null;var o=mu?'×':'÷';
    txt=`${n(a)} ${o} ${br(c)}`;
    st.push(row('i','no signs',`${ab(a)} ${o} ${ab(c)} = ${ab(A)}`),row('s','signs',rule(a,c)),vis(sgn(a,c,o)));
    if(mu&&a<0&&c<0&&c>=-4&&a>=-9){var pt='';for(var i=2;i>=c;i--) pt+=`<i class="${i===c?'wng-on':i<0?'wng-up':''}">${n(a)} × ${br(i)} = <b>${n(a*i)}</b></i>`;
      st.push(vis(`<span class="wng-pat">${pt}</span><span class="wng-pk">+${ab(a)} each time</span>`));}
    if(mu&&(a<0)!==(c<0)){var t=a<0?c:a,w=a<0?a:c;if(t<=6&&ab(A)<=36){var J=[];for(i=0;i<t;i++) J.push([i*w,(i+1)*w,sg(w)]);
      st.push(row('j','jumps',`${t} jumps of ${n(w)} from 0`),vis(line(A-1,1,J,[[A,'e']])));}}
    if(!mu) st.push(row('f','check',`${n(c)} × ${br(A)} = ${n(a)} ✓`));
  } else if(k==='mix'){
    var f=z.f,x=q.x=z.c,s2=q.s=z.s,o2=s2>0?'+':'−',p,h;
    if(f===2){p=a+c;A=p*x;if(!p) return null;txt=`(${n(a)} + ${br(c)}) × ${br(x)}`;move(a,c,`brackets first: ${n(a)} + ${br(c)} = ${n(p)}`);st.push(row('o','then ×',`${n(p)} × ${br(x)} = ${n(A)} <small>(${rule(p,x)})</small>`));}
    else if(f===1){p=c*x;A=a-p;txt=`${n(a)} − ${br(c)} × ${br(x)}`;st.push(row('o','× first',`${n(c)} × ${br(x)} = ${n(p)} <small>(${rule(c,x)})</small>`));
      move(a,-p,`then ${n(a)} − ${br(p)}${p<0?` = ${n(a)} + ${ab(p)}`:''} = ${n(A)}`);}
    else{h=f>3?`(${M}${a})²`:`${n(a)} ${f?'÷':'×'} ${br(c)}`;p=f>3?a*a:f?a/c:a*c;if(p%1) return null;A=p+s2*x;txt=`${h} ${o2} ${x}`;
      st.push(row('o',f>3?'power first':(f?'÷':'×')+' first',`${h} = ${f>3?`(${M}${a}) × (${M}${a}) = `:''}${n(p)} <small>(${f>3?'negative × negative = positive':rule(a,c)})</small>`));move(p,s2*x,`then ${n(p)} ${o2} ${x} = ${n(A)}`);}
  } else if(k==='diff'){
    A=c-a;u='°C';eqn=1;if(A<=0) return null;
    txt=z.f?`At 6 am the temperature was ${n(a)} °C. At noon it was ${n(c)} °C. By how many degrees did it rise?`:`The lowest temperature one week was ${n(a)} °C and the highest was ${n(c)} °C. What is the difference?`;
    move(a,A,`count up from ${n(a)} to ${n(c)}`);
    fin(`${z.f?'rise':'difference'} = ${n(c)} − ${br(a)} = ${cv('a',A+' °C')}`);
  } else if(k==='ctx'){
    var nm=NM[z.w%NM.length],f2=z.f,d2=[c,-c,c,-c,-c*z.h][f2];A=a+d2;eqn=1;u=['£','£','m','','°C'][f2];q.h=z.h;
    txt=[`${nm}’s bank balance is ${M}£${ab(a)}. ${nm} pays in £${c}. What is the balance now?`,`${nm} has £${a} in the bank and spends £${c} with a card. What is the balance now?`,
      `A diver is at ${n(a)} m (${ab(a)} m below sea level). She swims up ${c} m. Where is she now?`,`A lift is on floor ${n(a)}. It goes down ${c} floors. Which floor is it on now?`,
      `The temperature in a freezer is ${n(a)} °C. It falls ${c} °C every hour for ${z.h} hours. What is the temperature now?`][f2];
    if(f2===4) st.push(row('o','× first',`${z.h} × ${c} = ${z.h*c} °C altogether`));
    move(a,d2);
    fin(`${['balance','balance','position','floor','temperature'][f2]} = ${cv('a',U(A,u))}`);
  } else if(k==='mean'){
    var l2=z.l,sm=l2.reduce((x,y)=>x+y,0);A=sm/l2.length;if(A%1) return null;eqn=1;u='°C';Object.assign(q,{l:l2,sum:sm});
    txt=`Find the mean of these temperatures: ${l2.map(v=>n(v)+' °C').join(', ')}.`;
    st.push(row('j','total',`${l2.map((v,i)=>i?br(v):n(v)).join(' + ')} = ${n(sm)}`),row('o','÷ '+l2.length,`${n(sm)} ÷ ${l2.length} = ${n(A)} <small>(${rule(sm,1)})</small>`));
    fin(`mean = ${cv('a',n(A)+' °C')}`);
  }
  if(!txt||A==null) return null;
  var at=k==='ord'?A.map(n).join(', '):U(A,u);
  Object.assign(q,{answer:A,u,text:txt,equation:!!eqn,steps:st,answerText:at,
    html:`<span class="ws-m wng-q">${txt.replace(new RegExp(M+'(?=[\\d£])','g'),`<span class="wng-neg">${M}</span>`)}</span>`,answerHtml:`<span class="ws-m wng-a">${at}</span>`});
  q.check=input=>check(q,input);
  return q;
}
const U=(A,u)=>u==='£'?(A<0?M:'')+'£'+ab(A):u?n(A)+' '+u:n(A);
const no=(kind,feedback)=>({correct:false,kind,feedback});
function clean(s){
  s=String(s==null?'':s).toLowerCase().replace(/[−–—﹣－]/g,'-').replace(/\b(minus|negative) ?/g,'-').replace(/°\s*c?|degrees?|celsius|metres?|meters?|floors?|£|\bfloor\b/g,' ')
    .replace(/(\d)\s*[cm]\b/g,'$1').replace(/([+-])\s+(?=\d)/g,'$1').replace(/\s+/g,' ').trim();
  var b=s.match(/^(\d+) ?below( zero| sea level| ground)?$/);return b?'-'+b[1]:s.replace(/^[a-z ]*=/,'').replace(/ ?above( zero| sea level)?$/,'').trim();
}
function check(q,s0){
  var s=clean(s0);if(!s) return no('parse','Type your answer first.');
  if(q.k==='ord'){
    var p=s.replace(/^[^:]*:/,'').split(/\s*[,;<]\s*|\s+/).filter(x=>x),v=p.map(t=>/^[+-]?\d+$/.test(t)?+t:NaN),A=q.answer;
    if(!p.length||v.some(isNaN)) return no('parse',`Write the numbers separated by commas, smallest first, like ${M}5, ${M}1, 3.`);
    if(v.length===A.length&&v.every((x,i)=>x===A[i])) return {correct:true,feedback:'Correct!'};
    if(v.slice().sort((x,y)=>x-y).join()!==A.join()) return no('wrong',`Look again: use each of the ${A.length} numbers from the question once, with its sign.`);
    if(v.every((x,i)=>x===A[A.length-1-i])) return no('wrong','Right numbers, but biggest first. The question asks for smallest first.');
    return no('wrong',`Check the negatives: the further below zero, the smaller. ${n(A[0])} is the smallest here, so it comes first.`);
  }
  if(/^\d*,\d+$/.test(s)) return no('parse','Use a decimal point, not a comma.');
  var r=L.readNumber(s);if(r.err) return no('parse',r.err);
  if(L.frac.eq(r.n,F(q.answer))) return {correct:true,feedback:'Correct!'};
  if(r.n[1]>1) return no('wrong','The answer is a whole number. Look again.');
  return no('wrong',diag(q,r.n[0]));
}
const TWO='“Two negatives make a positive” is a rule for × and ÷ only. ';
function diag(q,x){
  var k=q.k,a=q.a,c=q.b,A=q.answer;
  if(/^(add|sub|addn|subn|tmp)$/.test(k)){
    var up=k==='add'||k==='subn'||k==='tmp'&&A>a,go=`Start at ${n(a)} on the number line and move ${c} ${up?'right':'left'}.`;
    if(k==='subn'&&x===a-c) return `Subtracting a negative is the same as adding: ${n(a)} − (${M}${c}) = ${n(a)} + ${c}.`;
    if(k==='addn'&&x===a+c) return `Adding a negative is the same as taking away: ${n(a)} + (${M}${c}) = ${n(a)} − ${c}. Move left.`;
    if(x===-A&&A<0&&a<0&&!up) return TWO+`Here you ${up?'add':'take away'}: start at ${n(a)} and move ${c} ${up?'right':'left'}.`;
    if(x===(up?a-c:a+c)) return k==='tmp'?`The temperature ${up?'rises, so count up (right)':'falls, so count down (left)'} from ${n(a)}.`:`${up?'Adding':'Taking away'} moves you ${up?'right':'left'} on the number line, not ${up?'left':'right'}.`;
    if(x===-A) return `Check the sign of your answer. ${go}`;
    return `Look again. ${go}`;
  }
  if(k==='mul'||k==='div'){
    var o=k==='mul'?'×':'÷';
    if(x===-A) return `Check the sign: ${n(a)} and ${n(c)} have ${(a<0)===(c<0)?'the same sign, so the answer is positive':'different signs, so the answer is negative'}.`;
    if(k==='div'&&ab(x)===ab(a*c)) return 'That is multiplying. This question divides.';
    return `Look again: work out ${ab(a)} ${o} ${ab(c)} first, then use the sign rule.`;
  }
  if(k==='mix'){
    var f=q.f,z0=q;
    if(f===1&&x===(a-c)*z0.x) return `Multiply before you subtract: work out ${br(c)} × ${br(z0.x)} first.`;
    if(f===2&&x===a+c*z0.x) return 'Brackets first: work out the bracket, then multiply.';
    if(f===4&&x===-a*a+z0.s*z0.x) return `(${M}${a})² means (${M}${a}) × (${M}${a}), which is positive: ${a*a}.`;
    if(f===1&&x===a+c*z0.x) return `Take care with the sign: ${n(a)} − ${br(c*z0.x)}${c*z0.x<0?' means adding '+ab(c*z0.x):''}.`;
    return x===-A?'Check the sign at each step.':'Look again: brackets and powers first, then × and ÷, then + and −. Check each sign.';
  }
  if(k==='diff'){
    if((x===ab(ab(c)-ab(a))||x===ab(a)+ab(c))&&x!==A) return c>0?`Count up to 0 and then on: ${ab(a)} up to 0, then ${c} more.`:`Both temperatures are below zero: count up from ${n(a)} to ${n(c)}, which is only part of the way to 0.`;
    if(x===-A) return 'A rise or a difference is a distance on the number line, so give it as a positive number.';
    return `Look again: count up from ${n(a)} to ${n(c)} on the number line${a<0&&c>0?`: ${ab(a)} up to 0, then ${c} more`:''}.`;
  }
  if(k==='ctx'){
    if(q.f===4&&x===a-c) return `It falls ${c} °C every hour for ${q.h} hours: that is ${q.h} × ${c} = ${q.h*c} °C altogether.`;
    if(x===-A) return 'Check the sign: is the answer above or below zero?';
    if(x===a+(q.f%2?c:-c)&&q.f<4) return `Check the direction: ${['paying in makes the balance go up','spending makes the balance go down','swimming up moves towards 0','going down makes the floor number smaller'][q.f]}.`;
    return `Look again: start at ${n(a)} and use the number line.`;
  }
  if(k==='mean'){
    if(x===q.sum) return `That is the total. Now divide it by ${q.l.length}.`;
    if(x===-A) return 'Check the sign of the total: add the negatives and positives carefully.';
    return `Look again: add all ${q.l.length} temperatures (keep their signs), then divide by ${q.l.length}.`;
  }
}
// levels
const W=(w,mk)=>({w,make:mk}),nz=(r,lo,hi)=>{var v=r.int(lo,hi);return v||hi;},pm=(r,lo,hi)=>r.int(lo,hi)*(r()<0.5?-1:1);
var levels={
  bronze:{label:'Bronze',templates:[
    W(2,r=>{var l=[];while(l.length<5){var v=r.int(-12,12);if(l.indexOf(v)<0) l.push(v);}return l.filter(v=>v<0).length<2?null:{k:'ord',l};}),
    W(2,r=>({k:'add',a:r.int(-12,-1),b:r.int(2,15)})),
    W(2,r=>{var a=r.int(-10,10),c=r.int(2,15);return a-c>=0?null:{k:'sub',a,b:c};}),
    W(2,r=>{var up=r()<0.5,a=up?r.int(-12,-1):r.int(-5,9),c=r.int(2,12);return {k:'tmp',a,b:c,up};})
  ]},
  silver:{label:'Silver',templates:[
    W(2,r=>({k:'addn',a:nz(r,-12,12),b:r.int(2,12)})),
    W(2,r=>({k:'subn',a:nz(r,-12,12),b:r.int(2,12)})),
    W(2,r=>{var a=pm(r,2,12),c=pm(r,2,12);return a>0&&c>0?null:{k:'mul',a,b:c};}),
    W(2,r=>{var A=pm(r,2,12),c=pm(r,2,12);return A*c>0&&c>0?null:{k:'div',a:A*c,b:c};}),
    W(1,r=>({k:r()<0.5?'sub':'add',a:r.int(-25,-6),b:r.int(4,19)}))
  ]},
  gold:{label:'Gold',templates:[
    W(4,r=>{var f=r.int(0,4),a=pm(r,2,9),c=pm(r,2,9),x=f===1||f===2?pm(r,2,9):r.int(2,15);if(f<4&&!(f===1?c<0||x<0:a<0||c<0)) return null;if(f===3) a*=c;if(f===4) a=r.int(2,9);return {k:'mix',f,a,b:c,c:x,s:r()<0.5?1:-1};}),
    W(1,r=>{var a=r.int(-15,-2),c=r()<0.7?r.int(1,14):r.int(a+1,-1);return {k:'diff',a,b:c,f:c>0&&r()<0.6?1:0};}),
    W(2,r=>{var f=r.int(0,4),h=r.int(2,5),a=[r.int(-60,-5),r.int(5,40),r.int(-30,-3),r.int(0,4),r.int(-8,3)][f],c=[r.int(10,90),a+r.int(5,40),r.int(2,25),r.int(2,7),r.int(2,6)][f];
      return f===2&&c===-a||f===0&&c===-a?null:{k:'ctx',f,a,b:c,h,w:r.int(0,99)};}),
    W(1,r=>{var l=[],m=r.int(4,5);for(var i=0;i<m;i++) l.push(r.int(-12,12));return l.some(v=>v<0)&&l.some(v=>v>0)&&l.reduce((x,y)=>x+y)?{k:'mean',l}:null;})
  ]}
};
L.register({
  id:'negative-numbers',
  title:'Negative numbers',
  equation:false,
  tip:`Type <kbd>${M}3</kbd> or <kbd>-3</kbd> (units like °C or £ are optional); for ordering, commas between: <kbd>-7, -2, 0, 4</kbd>.`,
  instruction:{bronze:'Use the number line: adding a positive moves right, taking away moves left.',silver:'Two signs together: − (−3) is + 3 and + (−3) is − 3. For × and ÷, same signs give +, different signs give −.',
    gold:'Do brackets and powers first, then × and ÷, then + and −. Watch every sign.'},
  levels,util:{line,counters},
  make:(z,level)=>z&&make(z,level)
});
})();
