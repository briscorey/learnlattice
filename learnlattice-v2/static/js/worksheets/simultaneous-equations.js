/* Skill (Algebra, Grades 8–10): simultaneous equations. Bronze (MYP Standard) elimination where one letter already has
 matching coefficients, and substitution when one equation is y = …; silver (Standard) elimination after multiplying one
 or both equations (negative and exact fraction answers), reading the solution from two drawn lines, and forming the
 equations from a context; gold (MYP Extended) a line with a parabola, a circle x² + y² = r² or xy = k (integer or surd
 points), how many times a line meets a curve (b² − 4ac), and word problems. Equation ① is blue and ② orange everywhere
 (question, worked steps, graph); the crossing points are purple. Answers are exact: [p, q, r] = p/q × √r.
 Online: x and y boxes (two pairs at gold) fill the engine's answer field. Tests: tests/worksheets-simultaneous-equations.test.js */
(()=>{
'use strict';
var L=typeof module!=='undefined'&&module.exports?require('./engine.js'):window.LLWS;
const M=L.MINUS,fr=L.frac,F=fr.F,ab=Math.abs,gcd=L.gcd,lcm=(a,b)=>ab(a*b)/gcd(a,b);
const n=x=>(x<0?M:'')+ab(x),br=x=>x<0?'('+n(x)+')':n(x);
// exact values: [p, q, r] = p/q × √r, r square-free (1 for a rational)
function V(p,q,r){r=r||1;var k=1;for(var i=2;i*i<=r;i++)while(r%(i*i)===0){r/=i*i;k*=i;}var f=F(p*k,q||1);return f[0]?[f[0],f[1],r]:[0,1,1];}
const veq=(a,b)=>a[0]===b[0]&&a[1]===b[1]&&a[2]===b[2],vv=a=>a[0]/a[1]*Math.sqrt(a[2]);
const fh=a=>a[1]>1?`${a[0]<0?M:''}<span class="wss-f"><i>${ab(a[0])}</i><i>${a[1]}</i></span>`:n(a[0]);
function vt(a,H){if((a[2]||1)===1) return H?fh(a):fr.text(a);var c=ab(a[0]);return (a[0]<0?M:'')+(c===1?'':c)+(H?`√<span class="wss-rad">${a[2]}</span>`:'√'+a[2]);}
const vh=a=>vt(a.length>2?a:[a[0],a[1],1],1),vb=a=>a[0]<0?'('+vh(a)+')':vh(a);
// a + b x + … printed: [[coefficient, letter], …]
function terms(l){var o='';l.forEach(([c,v])=>{if(!c) return;var a=ab(c),t=(v&&a===1?'':a)+v;o+=o?(c<0?' − ':' + ')+t:(c<0?M:'')+t;});return o||'0';}
// equations: l ax + by = c (f 'y': y = −ax + c, b = 1); q y = Ax² + Bx + C; c x² + y² = r2; p xy = P
const Lin=(a,b,c,f)=>({t:'l',a,b,c,f}),Yl=(m,k)=>Lin(-m,1,k,'y');
function eqT(E){
  if(E.t==='l') return E.f==='y'?'y = '+terms([[-E.a,'x'],[E.c,'']]):terms([[E.a,'x'],[E.b,'y']])+' = '+n(E.c);
  return E.t==='q'?'y = '+terms([[E.A,'x²'],[E.B,'x'],[E.C,'']]):E.t==='c'?'x² + y² = '+E.r2:'xy = '+n(E.P);
}
// x and y on their own (3x, xy, x²) in italics; never the letters inside words
const IH=s=>s.replace(/(^|[^a-zA-Z’'])([xy]+)(?![a-zA-Z’'])/g,(m,a,b)=>a+b.replace(/[xy]/g,'<i>$&</i>')),eqH=(E,i)=>`<span class="wss-e wss-c${i}">${IH(typeof E==='string'?E:eqT(E))}</span>`;
const row=(c,lab,h)=>({k:'ss',html:`<span class="wss-row wss-r${c}"><span class="wss-chip">${lab}</span><span class="ws-m wss-line">${h}</span></span>`});
const vis=h=>({k:'ss',html:`<div class="wss-row wss-vis">${h}</div>`});
const pT=(X,Y,H)=>`(${vt(X,H)}, ${vt(Y,H)})`,xyT=(P,H)=>P.map(p=>`${H?'<i>x</i>':'x'} = ${vt(p[0],H)}, ${H?'<i>y</i>':'y'} = ${vt(p[1],H)}`).join(H?' <b class="wss-or">or</b> ':' or ');

/* the grid, drawn to scale from −R to R: lines clipped to the square, parabolas as exact Bézier pieces, circles;
 objs [equation, colour 1|2]; pts [x, y, label] in purple */
function grid(R,objs,pts){
  var s=R>8?10:R>6?13:17,p=16,Z=2*R*s+2*p,X=x=>+(p+(x+R)*s).toFixed(1),Y=y=>+(p+(R-y)*s).toFixed(1),o='',i,e=R>6?2:1;
  for(i=-R;i<=R;i++) o+=`<line class="wss-gl" x1="${X(i)}" x2="${X(i)}" y1="${Y(R)}" y2="${Y(-R)}"/><line class="wss-gl" x1="${X(-R)}" x2="${X(R)}" y1="${Y(i)}" y2="${Y(i)}"/>`;
  o+=`<line class="wss-ax" x1="${X(-R)-6}" x2="${X(R)+8}" y1="${Y(0)}" y2="${Y(0)}"/><line class="wss-ax" x1="${X(0)}" x2="${X(0)}" y1="${Y(-R)+6}" y2="${Y(R)-8}"/>`+
    `<text class="wss-al" x="${X(R)+9}" y="${Y(0)-4}">x</text><text class="wss-al" x="${X(0)+5}" y="${Y(R)-4}">y</text>`;
  for(i=-R;i<=R;i++) if(i&&i%e===0) o+=`<text class="wss-nx" x="${X(i)}" y="${Y(0)+10}">${n(i)}</text><text class="wss-ny" x="${X(0)-3}" y="${Y(i)+3}">${n(i)}</text>`;
  objs.forEach(([E,c])=>{
    if(E.t==='l'){var q=[];[[-R,0],[R,0],[0,-R],[0,R]].forEach((t,j)=>{var x=t[0],y=t[1];if(j<2){if(!E.b) return;y=(E.c-E.a*x)/E.b;}else{if(!E.a) return;x=(E.c-E.b*y)/E.a;}
        if(ab(x)<=R+1e-9&&ab(y)<=R+1e-9&&!q.some(u=>ab(u[0]-x)<1e-9&&ab(u[1]-y)<1e-9)) q.push([x,y]);});
      q.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);if(q.length>1) o+=`<line class="wss-ln wss-k${c}" x1="${X(q[0][0])}" y1="${Y(q[0][1])}" x2="${X(q[q.length-1][0])}" y2="${Y(q[q.length-1][1])}"/>`;}
    else if(E.t==='c') o+=`<circle class="wss-ln wss-k${c}" cx="${X(0)}" cy="${Y(0)}" r="${+(Math.sqrt(E.r2)*s).toFixed(1)}" fill="none"/>`;
    else{var f=x=>E.t==='q'?E.A*x*x+E.B*x+E.C:E.P/x,d=E.t==='q'?x=>2*E.A*x+E.B:x=>-E.P/x/x,cut=[-R,R],P='';
      // where the curve leaves the square: f(x) = ±R
      [R,-R].forEach(h=>{if(E.t==='q'){var D=E.B*E.B-4*E.A*(E.C-h);if(D>=0)[-1,1].forEach(g=>cut.push((-E.B+g*Math.sqrt(D))/2/E.A));}else cut.push(E.P/h);});
      if(E.t==='p') cut.push(-1e-9,1e-9);
      cut=cut.filter(x=>x>=-R&&x<=R).sort((a,b)=>a-b);
      for(i=1;i<cut.length;i++){var u=cut[i-1],v=cut[i];if(v-u<1e-6||ab(f((u+v)/2))>R) continue;
        for(var j=0,N=E.t==='q'?1:Math.ceil((v-u)/0.3);j<N;j++){var a=u+(v-u)*j/N,b=u+(v-u)*(j+1)/N,cy=f(a)+d(a)*(b-a)/2;
          P+=(j?'':`M${X(a)} ${Y(f(a))}`)+`Q${X((a+b)/2)} ${Y(cy)} ${X(b)} ${Y(f(b))}`;}}
      if(P) o+=`<path class="wss-ln wss-k${c}" d="${P}" fill="none"/>`;}
  });
  pts.forEach(([x,y,lab])=>{var l=x>R-4;o+=`<circle class="wss-pt" cx="${X(x)}" cy="${Y(y)}" r="4.2"/>`+(lab?`<text class="wss-pl" x="${X(x)+(l?-7:7)}" y="${Y(y)-7}"${l?' style="text-anchor:end"':''}>${lab}</text>`:'');});
  return `<svg class="wss-g" viewBox="0 0 ${Z} ${Z}" style="--w:${Z}px" aria-hidden="true">${o}</svg>`;
}
// a grid that holds the points (and the circle), or nothing if it would be too big to read
function gridFor(objs,P,lab,fit){
  var m=Math.max(4,...(fit||[]).map(v=>Math.ceil(ab(v))),...P.map(p=>Math.ceil(ab(vv(p[0]))+0.01)),...P.map(p=>Math.ceil(ab(vv(p[1]))+0.01)),...objs.map(o=>o[0].t==='c'?Math.ceil(Math.sqrt(o[0].r2)):0))+1;
  return m>10?'':grid(m%2&&m>6?m+1:m,objs,P.map(p=>[vv(p[0]),vv(p[1]),lab?pT(p[0],p[1]):'']));
}

// ── linear: elimination (multiplying first if needed), substitution ──
// c × value, without "1 ×"
const tm=(c,W)=>!W[0]&&c===-1?`${M}1 × 0`:c===1?vb(W):c===-1?M+vb(W):`${n(c)} × ${vb(W)}`;
const sc=(E,k)=>Lin(E.a*k,E.b*k,E.c*k),add=(A,B,g)=>Lin(A.a+g*B.a,A.b+g*B.b,A.c+g*B.c);
function back(E,w,W,st,nm){ // W (value of letter w) into E, find the other letter
  var u=w==='x'?'y':'x',q=w==='x'?E.a:E.b,p=w==='x'?E.b:E.a,kn=tm(q,W),ut=terms([[p,u]]);
  var lhs=w==='x'?kn+(p<0?' − ':' + ')+terms([[ab(p),u]]):ut+(q<0?' − ':' + ')+tm(ab(q),W),qW=fr.mul(F(q),W),rhs=fr.sub(F(E.c),qW),U=fr.div(rhs,F(p));
  st.push(row('s','substitute',`put ${w} = ${vh(W)} into ${nm}: ${IH(lhs)} = ${n(E.c)}`),
    row('s',u,`${IH(ut)} = ${n(E.c)} − ${vb(qW)} = ${fh(rhs)}`+(p!==1?`, so ${u} = ${fh(rhs)} ÷ ${br(p)} = ${fh(U)}`:'')));
  return U;
}
const chk=(E,X,Y,nm)=>row('k','check',`${nm}: ${tm(E.a,X)} ${E.b<0?M:'+'} ${tm(ab(E.b),Y)} = ${n(E.c)} ✓`);
function elim(E1,E2,st){
  var u=ab(E1.b)===ab(E2.b)?'y':ab(E1.a)===ab(E2.a)?'x':lcm(E1.b,E2.b)<=lcm(E1.a,E2.a)?'y':'x',w=u==='y'?'x':'y';
  const P=e=>u==='y'?e.b:e.a,Q=e=>u==='y'?e.a:e.b;
  var l=lcm(P(E1),P(E2)),k1=l/ab(P(E1)),k2=l/ab(P(E2)),A=sc(E1,k1),B=sc(E2,k2),na='①',nb='②';
  if(k1>1){st.push(row('1','① × '+k1,`multiply every term by ${k1}: ${eqH(A,1)}`));na='③';}
  if(k2>1){st.push(row('2','② × '+k2,`multiply every term by ${k2}: ${eqH(B,2)}`));nb=k1>1?'④':'③';}
  var same=P(A)*P(B)>0,R=add(A,B,same?-1:1),lab=same?na+' − '+nb:na+' + '+nb;
  if(same&&Q(R)<0){R=add(B,A,-1);lab=nb+' − '+na;}
  st.push(row('o',lab,`the ${IH(u)} terms ${same?'match, so subtract':'have opposite signs, so add'}: ${IH(terms([[Q(R),w]]))} = ${n(R.c)}`));
  var W=F(R.c,Q(R));if(Q(R)!==1) st.push(row('x',w,`${IH(w)} = ${n(R.c)} ÷ ${br(Q(R))} = ${fh(W)}`));
  var U=back(E1,w,W,st,'①'),S=w==='x'?[W,U]:[U,W];st.push(chk(E2,S[0],S[1],'②'));return S;
}
// e = v, or only v when the working e is already the value (y = 3, not y = 3 = 3)
const sk=(e,v)=>e===v?v:e+' = '+v;
function subst(E1,E2,st){ // E1: y = mx + k; E2: ax + by = c
  var m=-E1.a,k=E1.c,a=E2.a,b=E2.b,c=E2.c,co=a+b*m,rh=c-b*k,X=F(rh,co),Y=fr.add(fr.mul(F(m),X),F(k));
  st.push(row('s','substitute',`① says y = ${IH(terms([[m,'x'],[k,'']]))}, so replace y in ②: ${IH(!k&&b===1?terms([[a,'x'],[m,'x']]):terms([[a,'x']])+(b<0?' − ':' + ')+(ab(b)===1?'':ab(b))+'('+terms([[m,'x'],[k,'']])+')')} = ${n(c)}`),
    row('o','expand',`${IH(terms([[a,'x'],[b*m,'x'],[b*k,'']]))} = ${n(c)}, so ${IH(terms([[co,'x']]))} = ${b*k?`${n(c)} ${b*k<0?'+':M} ${ab(b*k)} = `:''}${n(rh)}`));
  if(co!==1) st.push(row('x','x',`<i>x</i> = ${n(rh)} ÷ ${br(co)} = ${fh(X)}`));
  st.push(row('s','y',`put <i>x</i> = ${vh(X)} into ①: <i>y</i> = ${sk(tm(m,X)+(k?` ${k<0?M:'+'} ${ab(k)}`:''),fh(Y))}`),chk(E2,X,Y,'②'));return [X,Y];
}

// ── a line y = mx + k with a curve: substitute, rearrange to ax² + bx + c = 0, then solve or count ──
function quad(C,m,k,st,count){
  var a,b,c,l=terms([[m,'x'],[k,'']]),s;
  if(C.t==='q'){a=C.A;b=C.B-m;c=C.C-k;s=`${terms([[C.A,'x²'],[C.B,'x'],[C.C,'']])} = ${l}`;}
  else if(C.t==='c'){a=1+m*m;b=2*m*k;c=k*k-C.r2;s=`x² + ${m&&k||ab(m)>1?'('+l+')²':m?'x²':br(k)+'²'} = ${C.r2}`;}
  else{a=m;b=k;c=-C.P;s=`x(${l}) = ${n(C.P)}`;}
  st.push(row('s','substitute',`replace y with ${IH(l)}: ${IH(s)}`),row('o','= 0',`${IH(terms([[a,'x²'],[b,'x'],[c,'']]))} = 0`));
  var g=gcd(gcd(a,b),c)*(a<0?-1:1);if(g!==1){a/=g;b/=g;c/=g;st.push(row('o','÷ '+br(g),`divide every term by ${n(g)}: ${IH(terms([[a,'x²'],[b,'x'],[c,'']]))} = 0`));}
  var D=b*b-4*a*c;
  if(count){st.push(row('x','b² − 4ac',`a = ${n(a)}, b = ${n(b)}, c = ${n(c)}: ${br(b)}² − 4 × ${br(a)} × ${br(c)} = ${n(D)}`),
    row('m',D>0?'> 0':D?'< 0':'= 0',D>0?'two different solutions: the line crosses the curve at <b>2</b> points':D?'no real solutions: the line misses the curve (<b>0</b> points)':'one repeated solution: the line touches the curve at <b>1</b> point (a tangent)'));
    return D>0?2:D?0:1;}
  var xs;
  if(!b&&c){var K=F(-c,a);st.push(row('x','x²',`<i>x</i>² = ${fh(K)}`));xs=[V(-1,K[1]*K[1],K[0]*K[1]),V(1,K[1]*K[1],K[0]*K[1])];
    // −√K first; K a square → whole numbers
    if(xs[0][2]===1) xs=[F(xs[0][0],xs[0][1]),F(xs[1][0],xs[1][1])];
    st.push(row('x','x',`<i>x</i> = ±√${fh(K)} = ${vh(xs[1])} or ${vh(xs[0])}`));}
  else{var r=Math.round(Math.sqrt(D)),r1=F(-b-r,2*a),r2=F(-b+r,2*a);xs=D?[r1,r2]:[r1];
    // a zero root is the factor x, written first: x(x − 3)
    const fac=x=>x[0]?`(x ${x[0]<0?'+':M} ${fr.text(fr.abs(x))})`:'x';
    st.push(row('o','factorise',IH(D?r2[0]?fac(r1)+fac(r2):fac(r2)+fac(r1):fac(r1)+'²')+' = 0'),row('x','x',D?`<i>x</i> = ${fh(r1)} or <i>x</i> = ${fh(r2)}`:`<i>x</i> = ${fh(r1)} only (a repeated root: the line is a tangent)`));}
  var P=xs.map(x=>{var X=x.length>2?x:[x[0],x[1],1],y=fr.add(fr.mul(F(m),[X[0],X[1]]),F(k)),Y=X[2]>1&&m?V(m*X[0],X[1],X[2]):[y[0],y[1],1];return [X,Y];});
  // y from the line, for each x
  st.push(row('s','y',m?P.map(([X,Y])=>`<i>x</i> = ${vh(X)}: <i>y</i> = ${sk(X[0]?(m===1?'':m===-1?M:n(m)+' × ')+vb(X)+(k?` ${k<0?M:'+'} ${ab(k)}`:''):n(k),vh(Y))}`).join('; '):`<i>y</i> = ${n(k)} for both`));
  return P;
}

// ── contexts (silver): [z.p] → {t: text, e: [①, ②], d: [what ① says, what ② says], v: [x means, y means], m(x, y): meaning} ──
const ITEMS=[['At a school concert','adult ticket','adult tickets','child ticket','child tickets'],['At a café','juice','juices','sandwich','sandwiches'],
  ['At the school shop','notebook','notebooks','pen','pens'],['At a swimming pool','adult swim','adult swims','child swim','child swims']];
const NAMES=['Sam','Lena','Ravi','Mei','Tomás','Aisha','Jonah','Priya'],REL=['aunt','uncle','mother','father','grandmother'];
const $=v=>'$'+(v%100?(v/100).toFixed(2):v/100);
const CX=[
  p=>{var [t,x,y,a1,b1,a2,b2]=p,I=ITEMS[t],c1=a1*x+b1*y,c2=a2*x+b2*y,N=(k,s,pl)=>k+' '+(k===1?s:pl);
    return {t:`${I[0]}, ${N(a1,I[1],I[2])} and ${N(b1,I[3],I[4])} cost $${c1}. ${N(a2,I[1],I[2])} and ${N(b2,I[3],I[4])} cost $${c2}. Let $x be the price of one ${I[1]} and $y the price of one ${I[3]}. Find x and y.`,
      e:[Lin(a1,b1,c1),Lin(a2,b2,c2)],d:[`${N(a1,I[1],I[2])} and ${N(b1,I[3],I[4])} cost $${c1}`,`${N(a2,I[1],I[2])} and ${N(b2,I[3],I[4])} cost $${c2}`],m:`one ${I[1]} costs $${x} and one ${I[3]} costs $${y}`};},
  p=>{var [v1,v2,x,y]=p,N=x+y,T=v1*x+v2*y;
    return {t:`A jar holds only ${v1}c and ${v2}c coins. There are ${N} coins, worth ${$(T)} in total. Let x be the number of ${v1}c coins and y the number of ${v2}c coins. Find x and y.`,
      e:[Lin(1,1,N),Lin(v1,v2,T)],d:[`${N} coins altogether`,`the value in cents: ${$(T)} = ${T}c`],m:`${x} coins of ${v1}c and ${y} coins of ${v2}c`};},
  p=>{var [i,j,x,k1,k2,g]=p,nm=NAMES[i],re=REL[j],y=k1*x;
    return {t:`${nm}’s ${re} is ${k1} times as old as ${nm}. In ${g} years’ time, the ${re} will be ${k2===2?'twice':k2+' times'} as old as ${nm}. Let x be ${nm}’s age now and y the ${re}’s age now. Find x and y.`,
      e:[Yl(k1,0),Lin(-k2,1,(k2-1)*g)],d:[`the ${re} is ${k1} times as old`,`in ${g} years: y + ${g} = ${k2}(x + ${g}), so −${k2}x + y = ${(k2-1)*g}`],m:`${nm} is ${x} and the ${re} is ${y}`};},
  p=>{var [x,y]=p;
    return {t:`A small farm keeps only hens and goats. Together they have ${x+y} heads and ${2*x+4*y} legs. Let x be the number of hens and y the number of goats. Find x and y.`,
      e:[Lin(1,1,x+y),Lin(2,4,2*x+4*y)],d:['one head each','a hen has 2 legs and a goat 4'],m:`${x} hens and ${y} goats`};},
  p=>{var [x,y,k]=p;
    return {t:`Two numbers x and y add up to ${x+y}. ${k} times the first number minus the second number is ${k*x-y}. Find x and y.`,
      e:[Lin(1,1,x+y),Lin(k,-1,k*x-y)],d:['the sum',`${k} times the first minus the second`],m:`the numbers are ${n(x)} and ${n(y)}`};}
];
// gold word problems → {t, e: [①, ②] (① the line), d, sel: keep one pair?, m}
const WP=[
  p=>{var [d,r1]=p,P=r1*(r1+d);return {t:`Two numbers x and y have y − x = ${d} and xy = ${n(P)}. Find both possible pairs of numbers.`,e:[Yl(1,d),{t:'p',P}],d:[`y is ${d} more than x`,'their product']};},
  p=>{var [L0,W0]=p;return {t:`A rectangle is x cm long and y cm wide, and its length is greater than its width. Its perimeter is ${2*(L0+W0)} cm and its area is ${L0*W0} cm². Find x and y.`,
    e:[Yl(-1,L0+W0),{t:'p',P:L0*W0}],d:[`the perimeter: 2x + 2y = ${2*(L0+W0)}, so y = ${L0+W0} − x`,'the area'],sel:1};},
  p=>{var [b,m,k]=p;return {t:`In a game, a ball follows the curve y = ${terms([[-1,'x²'],[b,'x']])}, and a straight ramp follows the line y = ${terms([[m,'x'],[k,'']])} (x and y in metres). Find the coordinates of the points where the ball’s path meets the ramp.`,
    e:[Yl(m,k),{t:'q',A:-1,B:b,C:0}],d:['the ramp','the ball’s path']};},
  p=>{var [r2,m,k]=p;return {t:`A round pond has its edge on the circle x² + y² = ${r2} (in metres, centre at the origin). A straight path follows the line y = ${terms([[m,'x'],[k,'']])}. Find the coordinates of the two points where the path crosses the edge of the pond.`,
    e:[Yl(m,k),{t:'c',r2}],d:['the path','the edge of the pond']};}
];

function make(z){
  var k=z.k,st=[],q={k},txt,h,A,E,T0='';
  const fin=x=>st.push({k:'ss',html:`<span class="wss-row wss-fin"><span class="ws-m">${x}</span></span>`});
  const sys=(E,w)=>`<span class="ws-m wss-q">${w}</span><span class="ws-m wss-sys">${eqH(E[0],1)}${eqH(E[1],2)}</span>`;
  if(k==='el'||k==='sb'||k==='gr'){
    E=k==='el'?z.e.map(e=>Lin(...e)):k==='sb'?[Yl(z.m,z.c),Lin(z.a,z.b,z.d)]:[Yl(z.m1,z.c1),Yl(z.m2,z.c2)];
    txt=`Solve the simultaneous equations ${eqT(E[0])} and ${eqT(E[1])}.`;h=sys(E,'Solve the simultaneous equations');
    if(k==='gr'){
      var gx=(z.c2-z.c1)/(z.m1-z.m2),gy=z.m1*gx+z.c1;txt=`The lines ${eqT(E[0])} and ${eqT(E[1])} are drawn on the grid. Use the graph to solve the simultaneous equations.`;
      T0='The lines cross at a grid corner';h=`<span class="ws-m wss-q">The lines ${eqH(E[0],1)} and ${eqH(E[1],2)} are drawn on the grid. Use the graph to solve the simultaneous equations.</span><span class="wss-sr">(${T0}.)</span>`+grid(6,[[E[0],1],[E[1],2]],[]);
      A=[[F(gx),F(gy)]];st.push(row('p','read',`find where the blue line and the orange line cross: at (${n(gx)}, ${n(gy)})`),
        ...[[z.m1,z.c1],[z.m2,z.c2]].map(([m,c],i)=>row('k','check '+'①②'[i],`${tm(m,F(gx))}${c?` ${c<0?M:'+'} ${ab(c)}`:''} = ${n(gy)} ✓`)));}
    else A=[k==='el'?elim(E[0],E[1],st):subst(E[0],E[1],st)];
  } else if(k==='cx'){
    var c=CX[z.t](z.p);E=c.e;txt=c.t;h=`<span class="ws-m wss-q wss-wp">${IH(c.t)}</span>`;
    st.push(row('1','①',`${eqH(E[0],1)} <small>(${c.d[0]})</small>`),row('2','②',`${eqH(E[1],2)} <small>(${c.d[1]})</small>`));
    A=[E[0].f==='y'?subst(E[0],E[1],st):elim(E[0],E[1],st)];q.mean=c.m;
  } else if(k==='lq'||k==='lc'||k==='wp'){
    var Cv,m,kk,w;
    if(k==='wp'){w=WP[z.t](z.p);E=w.e;txt=w.t;h=`<span class="ws-m wss-q wss-wp">${IH(w.t)}</span>`;
      st.push(row('1','①',`${eqH(E[0],1)} <small>(${w.d[0]})</small>`),row('2','②',`${eqH(E[1],2)} <small>(${w.d[1]})</small>`));}
    else{E=[k==='lq'?{t:'q',A:z.A,B:z.B,C:z.C}:{t:'c',r2:z.r2},Yl(z.m,z.c)];
      txt=z.tan?`The line ${eqT(E[1])} touches the ${k==='lq'?'curve':'circle'} ${eqT(E[0])} at one point. Find its coordinates.`:`Solve the simultaneous equations ${eqT(E[0])} and ${eqT(E[1])}.`;
      h=z.tan?`<span class="ws-m wss-q">The line ${eqH(E[1],2)} touches the ${k==='lq'?'curve':'circle'} ${eqH(E[0],1)} at one point. Find its coordinates.</span>`:sys(E,'Solve the simultaneous equations');}
    var li=E[0].t==='l'?E[0]:E[1];Cv=E[0].t==='l'?E[1]:E[0];m=-li.a;kk=li.c;
    A=quad(Cv,m,kk,st);
    var G=gridFor([[E[0],1],[E[1],2]],A,1);if(G) st.push(vis(G));
    if(w&&w.sel){var keep=A.filter(p=>vv(p[0])>vv(p[1]));st.push(row('m','length > width',`x is the length, so keep x = ${vh(keep[0][0])}, y = ${vh(keep[0][1])} (the other pair swaps length and width)`));A=keep;}
    else st.push(row('m',A.length>1?'2 points':'1 point',A.length>1?'the line crosses the curve twice: two pairs of answers':'the line touches the curve once'));
  } else if(k==='nm'){
    E=[z.C,Yl(z.m,z.c)];txt=`How many times does the line ${eqT(E[1])} meet the ${E[0].t==='c'?'circle':'curve'} ${eqT(E[0])}? Use b² − 4ac.`;
    h=`<span class="ws-m wss-q">How many times does the line ${eqH(E[1],2)} meet the ${E[0].t==='c'?'circle':'curve'} ${eqH(E[0],1)}? Use <i>b</i>² − 4<i>ac</i>.</span>`;
    A=quad(E[0],z.m,z.c,st,1);q.ans='n';var C0=E[0],vx=C0.t==='q'?-C0.B/2/C0.A:0,vy=C0.t==='q'?C0.C-C0.B*C0.B/4/C0.A:0,G2=gridFor([[E[0],1],[E[1],2]],[],0,ab(vy)<9?[vx,vy]:[]);if(G2) st.push(vis(G2));
    fin(`${A} point${A===1?'':'s'}`);
  }
  if(!txt||A==null) return null;
  if(k!=='nm'){
    A=A.map(p=>p.map(v=>v.length>2?v:[v[0],v[1],1]));
    if(k==='el'||k==='sb'||k==='cx'){var G1=gridFor([[E[0],1],[E[1],2]],A,1);if(G1&&A.every(p=>p[0][1]===1&&p[1][1]===1)) st.push(vis(G1));}
    if(k==='gr') st.push(vis(grid(6,[[E[0],1],[E[1],2]],A.map(p=>[vv(p[0]),vv(p[1]),pT(p[0],p[1])]))));
    fin(xyT(A,1)+(q.mean?` <small>(${q.mean})</small>`:''));q.ans='xy';q.boxes=A.length;
  }
  Object.assign(q,{answer:A,eqs:E,text:txt+(T0?` (${T0}.)`:''),steps:st,html:h+(q.boxes?`<span class="wss-nb" data-boxes="${q.boxes}" hidden></span>`:''),
    answerText:q.ans==='n'?String(A):xyT(A),answerHtml:`<span class="ws-m wss-a">${q.ans==='n'?A+' point'+(A===1?'':'s'):xyT(A,1)}</span>`});
  q.check=s=>check(q,s);
  return q;
}

// ── reading answers: x = 2, y = −3 · (2, −3) · 2, −3 · two pairs with "or", ";" or brackets; values 5, −3/2, 2.5, 2√3 (2sqrt3) ──
const no=(kind,feedback)=>({correct:false,kind,feedback}),YES={correct:true,feedback:'Correct!'};
function readV(t){
  var m=t.match(/^([+-]?)(\d*)\*?√(\d+)$/);
  if(m){var c=m[2]===''?1:+m[2],r=+m[3];if(!r) return {err:'Write a number after √.'};var v=V((m[1]==='-'?-1:1)*c,1,r);return {v,u:v[2]!==r};}
  var x=L.readNumber(t);return x.err?{err:/letter|single/.test(x.err)?'Use numbers only, like 3, −2, 5/2 or 2√3.':x.err}:{v:[x.n[0],x.n[1],1],u:x.u,d:x.d};
}
function readPairs(s0){
  var s=String(s0==null?'':s0).toLowerCase().replace(/[−–—﹣－]/g,'-').replace(/sqrt|root|rt/g,'√').replace(/√\s*\((\d+)\)/g,'√$1').replace(/\s+/g,'').replace(/\b(and|or)\b|and|or|&/g,';'),P=[],e;
  if(!s.replace(/[;,]/g,'')) return {err:'Type your answer first.'};
  if(/[xy]=/.test(s)){
    var xs=[...s.matchAll(/x=([^,;xy=()]*)/g)].map(m=>m[1]),ys=[...s.matchAll(/y=([^,;xy=()]*)/g)].map(m=>m[1]);
    if(/[a-wz]/.test(s.replace(/√/g,''))) return {err:'Use x, y and numbers only.'};
    if(xs.length!==ys.length) return {err:'Give an x and a y for each solution.'};
    P=xs.map((x,i)=>[x,ys[i]]);
  } else {
    if(/[a-z]/.test(s)) return {err:'Write x = …, y = …, or the point as (x, y).'};
    var g=[...s.matchAll(/\(([^()]*)\)/g)].map(m=>m[1]);
    var parts=g.length?g:s.split(';').filter(x=>x);
    if(parts.length===1&&!g.length){var v=parts[0].split(',');for(var i=0;i<v.length;i+=2) P.push([v[i],v[i+1]]);}
    else P=parts.map(x=>x.split(/[,;]/));
  }
  if(P.some(p=>p.length!==2||p.some(v=>v==null||v===''))) return {err:'Fill in both x and y for each solution.'};
  P=P.map(p=>p.map(readV));
  if((e=P.flat().find(r=>r.err))) return {err:e.err};
  return {P};
}
function check(q,s0){
  var A=q.answer,s=String(s0==null?'':s0).trim();
  if(!s.replace(/[x=y;,\s]/g,'')) return no('parse',q.ans==='n'?'Type a number of points: 0, 1 or 2.':'Type your answer first.');
  if(q.ans==='n'){
    var w=s.toLowerCase().replace(/points?|times?|\./g,'').trim(),v={none:0,no:0,zero:0,one:1,once:1,two:2,twice:2}[w];if(v==null&&/^[0-9]+$/.test(w)) v=+w;
    if(v==null) return no('parse','Type 0, 1 or 2.');
    return v===A?YES:no('wrong',`Work out b² − 4ac for the quadratic: more than 0 means 2 points, exactly 0 means 1 point (a tangent), less than 0 means none.`);
  }
  var r=readPairs(s);if(r.err) return no('parse',r.err);
  var P=r.P,G=P.map(p=>p.map(x=>x.v)),same=(p,a)=>veq(p[0],a[0])&&veq(p[1],a[1]),used=[],ok=G.every(p=>{var i=A.findIndex((a,j)=>!used[j]&&same(p,a));return i>=0&&(used[i]=1);});
  if(ok&&G.length===A.length) return P.flat().some(x=>x.u)?no('simplify','The values are right. Now simplify: '+(P.flat().some(x=>x.u&&x.v[2]>1)?'take square factors out of the root (√12 = 2√3).':'write the fraction in its lowest terms.')):YES;
  if(ok) return no('wrong',A.length>1?'That pair is right, but there are two: the quadratic has two solutions, and each x has its own y.':'Give one pair: linear simultaneous equations have one solution.');
  if(P.flat().some(x=>x.d)&&G.every(p=>A.some(a=>ab(vv(p[0])-vv(a[0]))<0.06&&ab(vv(p[1])-vv(a[1]))<0.06))) return no('round','Very close, but give exact values: a fraction like 5/3, or a square root like 2√3.');
  if(G.some(p=>A.some(a=>veq(p[0],a[1])&&veq(p[1],a[0])&&!same(p,a)))) return no('wrong','You have x and y the wrong way round: x comes first.');
  if(A.length>1&&G.length===A.length&&G.every(p=>A.some(a=>veq(a[0],p[0])))) return no('wrong','The x values are right. Find each y from the line, using its own x.');
  if(A.length===1&&G.length===1){var g=G[0],a=A[0];
    if(veq(g[0],a[0])) return no('wrong',`x = ${vt(a[0])} is right. Put it back into one of the equations to find y.`);
    if(veq(g[1],a[1])) return no('wrong',`y = ${vt(a[1])} is right. Put it back into one of the equations to find x.`);
    var E=q.eqs;if(E[0].t==='l'&&E[1].t==='l'&&g.every(v=>v[2]===1)){
      var val=(e,i)=>fr.add(fr.mul(F(e.a),[g[0][0],g[0][1]]),fr.mul(F(e.b),[g[1][0],g[1][1]])),bad=E.findIndex(e=>!fr.eq(val(e),F(e.c)));
      if(bad>=0) return no('wrong',`Check by substituting: with x = ${vt(g[0])} and y = ${vt(g[1])}, equation ${'①②'[bad]} gives ${fr.text(val(E[bad]))}, not ${n(E[bad].c)}. ${q.k==='el'||q.k==='cx'?'When you subtract equations, subtract every term, signs included.':'Expand the bracket carefully.'}`);
    }
  }
  return no('wrong',q.k==='gr'?'Find the point where the two lines cross, then read across for x and up or down for y.':'Check by substituting your values into both equations.');
}

// ── levels ──
const W=(w,mk)=>({w,make:mk}),nz=(r,lo,hi)=>{var v=r.int(lo,hi);return v||hi;};
function lin2(r,frac){ // silver elimination: neither letter matches yet
  for(var t=0;t<80;t++){var a1=nz(r,-5,7),b1=nz(r,-5,7),a2=nz(r,-5,7),b2=nz(r,-5,7),D=a1*b2-a2*b1;
    if(!D||ab(a1)===ab(a2)||ab(b1)===ab(b2)||Math.min(lcm(a1,a2),lcm(b1,b2))>20) continue;
    if(a1<0&&b1<0||a2<0&&b2<0) continue;
    if(!frac){var x=nz(r,-6,9),y=nz(r,-6,9);return {k:'el',e:[[a1,b1,a1*x+b1*y],[a2,b2,a2*x+b2*y]]};}
    var c1=r.int(-12,30),c2=r.int(-12,30),X=F(c1*b2-c2*b1,D),Y=F(a1*c2-a2*c1,D);
    if((X[1]>1||Y[1]>1)&&X[1]<=5&&Y[1]<=5&&ab(fr.val(X))<=10&&ab(fr.val(Y))<=10&&X[0]&&Y[0]) return {k:'el',e:[[a1,b1,c1],[a2,b2,c2]]};}
  return null;
}
// lattice points on circles, and the lines through two of them (or touching at one) with whole-number m and c
const LC=[],LT=[];
[5,10,13,17,25,26,29,34,37,41,50].forEach(r2=>{var P=[];for(var x=-7;x<=7;x++)for(var y=-7;y<=7;y++)if(x*x+y*y===r2)P.push([x,y]);
  P.forEach((p,i)=>{P.slice(i+1).forEach(q=>{var dx=q[0]-p[0];if(!dx||(q[1]-p[1])%dx) return;var m=(q[1]-p[1])/dx,c=p[1]-m*p[0];if(ab(m)<=3&&(m||c)&&ab(c)<=9&&(c||m)) LC.push([r2,m,c]);});
    if(p[1]&&p[0]%p[1]===0&&r2%p[1]===0&&ab(p[0]/p[1])<=3&&ab(r2/p[1])<=12) LT.push([r2,-p[0]/p[1],r2/p[1]]);});});
var levels={
  bronze:{label:'Bronze',templates:[
    W(5,r=>{var x=r.int(1,9),y=r.int(1,9);if(r()<0.3){if(r()<0.5)x=-r.int(1,5);else y=-r.int(1,5);}
      var b=r.int(1,5),op=r()<0.5,a1=r.int(1,6),a2=r.int(1,6);if(!op&&a1===a2||a1===b&&a2===b) return null;
      var e=[[a1,b],[a2,op?-b:b]];if(r()<0.4) e=e.map(t=>[t[1],t[0]]);if(r()<0.3) e.reverse();
      return {k:'el',e:e.map(t=>[t[0],t[1],t[0]*x+t[1]*y])};}),
    W(3,r=>{var m=r.pick([1,2,3,4,-1,-2,-3]),c=r.int(-6,6),x=r.int(-2,6),a=r.int(1,5),b=r.int(1,4),y=m*x+c;
      return a+b*m&&ab(y)<=20?{k:'sb',m,c,a,b,d:a*x+b*y}:null;})
  ]},
  silver:{label:'Silver',templates:[
    W(3,r=>lin2(r,0)),W(2,r=>lin2(r,1)),
    W(2,r=>{var m1=nz(r,-3,3),m2=nz(r,-3,3),x=r.int(-4,4),y=r.int(-4,4),c1=y-m1*x,c2=y-m2*x;return ab(m1-m2)>1&&ab(c1)<=6&&ab(c2)<=6?{k:'gr',m1,c1,m2,c2}:null;}),
    W(3,r=>{var t=r.int(0,4),p;
      if(t===0){var x=r.int(3,15),y=r.int(2,12),a1=r.int(1,5),b1=r.int(1,5),a2=r.int(1,5),b2=r.int(1,5);if(x===y||a1*b2===a2*b1||a1===a2||b1===b2) return null;p=[r.int(0,3),x,y,a1,b1,a2,b2];}
      else if(t===1){var v=r.pick([[10,20],[10,50],[20,50],[5,20],[20,100]]);p=[v[0],v[1],r.int(3,20),r.int(3,20)];}
      else if(t===2){var x2=r.int(3,15),k1=r.int(3,6),k2=r.int(2,k1-1),g=(k1-k2)*x2/(k2-1);if(g%1||g<2||g>30||k1*x2>90) return null;p=[r.int(0,7),r.int(0,4),x2,k1,k2,g];}
      else if(t===3){p=[r.int(4,25),r.int(3,20)];}
      else {var a=r.int(-5,20),b=r.int(-9,15);if(a===b) return null;p=[a,b,r.int(2,5)];}
      return {k:'cx',t,p};})
  ]},
  gold:{label:'Gold',templates:[
    W(3,r=>{var A=r()<0.75?1:-1,tan=r()<0.2,r1=r.int(-4,4),r2=tan?r1:r.int(-4,5),m=nz(r,-3,3),c=r.int(-5,6);if(!tan&&r1>=r2) return null;
      var B=m-A*(r1+r2),C=c+A*r1*r2;return ab(B)<=8&&ab(C)<=14&&B&&(B!==m||C!==c)?{k:'lq',A,B,C,m,c,tan}:null;}),
    W(3,r=>{var u=r();if(u<0.42){var l=r.pick(LC);return {k:'lc',r2:l[0],m:l[1],c:l[2]};}
      if(u<0.86){var m=r.pick([0,0,1,-1,2,-2,3]),K=r.int(2,12);if(!m){var k=nz(r,-4,4),r2=K+k*k;return r2<=50?{k:'lc',r2,m:0,c:k}:null;}var r3=K*(1+m*m);return r3<=60&&Math.sqrt(K)%1?{k:'lc',r2:r3,m,c:0}:null;}
      var t=r.pick(LT);return {k:'lc',r2:t[0],m:t[1],c:t[2],tan:true};}),
    W(2,r=>{var want=r.int(0,2),pp=r.int(-6,6),qq;
      if(r()<0.65){if(want===1){pp+=pp%2;qq=pp*pp/4;}else qq=want?Math.floor(pp*pp/4)-r.int(1,8):Math.floor(pp*pp/4)+r.int(1,8);
        // pp = qq = 0 (and a flat tangent to a circle, m = 0) would leave x² = 0: too trivial to count with b² − 4ac
        var m=nz(r,-3,3),c=r.int(-5,6),B=pp+m,C=qq+c;return ab(B)<=8&&ab(C)<=14&&(pp||qq)?{k:'nm',C:{t:'q',A:1,B,C},m,c}:null;}
      if(want===1){var t=r.pick(LT);return t[1]?{k:'nm',C:{t:'c',r2:t[0]},m:t[1],c:t[2]}:null;}
      var r2=r.pick([4,9,16,25,8,18,5,10,20]),m2=r.pick([0,1,-1,2,-2]),c2=nz(r,-8,8),D=4*m2*m2*c2*c2-4*(1+m2*m2)*(c2*c2-r2);if(want===1!==(D===0)) return null;
      return {k:'nm',C:{t:'c',r2},m:m2,c:c2};}),
    W(2,r=>{var t=r.int(0,3),p;
      if(t===0){var d=r.int(1,9),r1=nz(r,-12,10);if(r1===-d-r1||!(r1*(r1+d))||ab(r1*(r1+d))>120) return null;p=[d,r1];}
      else if(t===1){var Lx=r.int(4,15),Wy=r.int(2,Lx-1);p=[Lx,Wy];}
      else if(t===2){var x1=r.int(1,3),x2=r.int(x1+1,6),m=r.int(1,3),b=m+x1+x2,k=x1*x2;if(b>9) return null;p=[b,m,k];}
      else{var l=r.pick(LC);if(!l[2]) return null;p=l;}
      return {k:'wp',t,p};})
  ]}
};
L.register({
  id:'simultaneous-equations',
  title:'Simultaneous equations',
  equation:true,
  tip:`Type <i>x</i> and <i>y</i> in the boxes: <kbd>4</kbd>, <kbd>-3</kbd>, <kbd>5/2</kbd> or a root such as <kbd>2√3</kbd> (type <kbd>2sqrt3</kbd>). Two pairs can go in either order.`,
  instruction:{bronze:'Add or subtract the equations to remove one letter, or substitute y. Check your answer in both equations.',
    silver:'Multiply to make one pair of coefficients match, then add or subtract. Give fractions exactly. For a graph, read where the lines cross.',
    gold:'Substitute the line into the other equation and solve the quadratic. Give every pair of x and y, with square roots left exact.'},
  levels,util:{grid,eqT,readPairs,V,LC,LT},
  make:z=>z&&make(z)
});

// online: x and y boxes (one row per pair) fill the engine's answer field as "x=…,y=…;x=…,y=…"
if(typeof document!=='undefined'){
  const sk=L.skills['simultaneous-equations'];
  const up=p=>p.querySelectorAll('li[data-q]').forEach(li=>{
    if(li.dataset.wss) return;li.dataset.wss=1;
    var m=li.querySelector('.ws-oq-in input'),bx=li.querySelector('.ws-oq-in'),lab=li.querySelector('label.ws-qp');
    var nb=+((li.querySelector('[data-boxes]')||{}).dataset||{}).boxes||0;if(!m||!nb) return;
    li.prepend(m);var g=document.createElement('div');g.className='wss-bx';
    for(var i=0;i<nb;i++) g.innerHTML+=`<span class="wss-pair">${nb>1?`<b>${i?'or':''}</b>`:''}<label><i>x</i> =<input class="wss-in" type="text" autocomplete="off" spellcheck="false" aria-label="Question ${+li.dataset.q+1}: x${nb>1?', pair '+(i+1):''}"></label><label><i>y</i> =<input class="wss-in" type="text" autocomplete="off" spellcheck="false" aria-label="Question ${+li.dataset.q+1}: y${nb>1?', pair '+(i+1):''}"></label></span>`;
    bx.prepend(g);if(lab){var d=document.createElement('div');d.className=lab.className;d.innerHTML=lab.innerHTML;lab.replaceWith(d);}
  });
  const is=t=>t.classList&&t.classList.contains('wss-in');
  document.addEventListener('input',e=>{var t=e.target,li=is(t)&&t.closest('li[data-q]'),m=li&&li.querySelector(':scope>input');
    if(m){var v=Array.from(li.querySelectorAll('.wss-in'),i=>i.value.trim()),o=[];for(var i=0;i<v.length;i+=2) if(v[i]||v[i+1]||!i) o.push(`x=${v[i]},y=${v[i+1]}`);m.value=o.join(';');}},true);
  const go=()=>document.querySelectorAll('[data-skill="simultaneous-equations"][data-mode="online"] [data-preview]').forEach(p=>{
    up(p);new MutationObserver(ms=>{up(p);ms.forEach(x=>{if(x.type==='attributes'&&x.target.classList.contains('is-right')) x.target.querySelectorAll('.wss-in').forEach(i=>{i.readOnly=true;});});})
      .observe(p,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
  });
  if(sk&&document.readyState==='loading') document.addEventListener('DOMContentLoaded',()=>setTimeout(go));else if(sk) go();
}
})();
