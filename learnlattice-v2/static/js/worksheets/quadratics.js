/* Skill: quadratic equations (Grades 9–10; MYP Years 4–5 Standard and Extended, IGCSE 0580/0607 Extended, GCSE Higher,
 Common Core HSA-REI.B.4, HSA-SSE.B.3). Bronze (Standard) x² + bx + c = 0 by factorising (integer roots), the difference
 of two squares, x² + bx = 0 and ax² = k. Silver (Standard to Extended) ax² + bx + c = 0 with a ≠ 1 by factorising,
 the quadratic formula (exact when b² − 4ac is a perfect square, else 2 d.p.) and rearranging into standard form
 first. Gold (Extended) completing the square ((x + p)² + q and the turning point), solving by completing the square
 (exact surds), the discriminant, and word problems (rectangle area, right-angled triangle, consecutive integers,
 a projectile) where the invalid root is rejected.
 Worked solutions: a coloured area model for every factorisation, a, b and c colour-coded through the formula, and an
 SVG parabola with its roots and turning point marked. All answers are exact fractions or surds computed here;
 2 d.p. answers are rounded from the exact value. Marking: both roots in any order ("or", commas, ±), fractions,
 √ or sqrt, decimals within the stated rounding; hints name the likely slip.
 Tests: tests/worksheets-quadratics.test.js */
(()=>{
'use strict';
var L=typeof module!=='undefined'&&module.exports?require('./engine.js'):window.LLWS;
const MI=L.MINUS,Fr=L.frac,F=Fr.F,ab=Math.abs,gcd=L.gcd,sq=Math.sqrt;
const ih=n=>L.html(n).slice(19,-7);
const poly=(a,b,c,v)=>{var p={};if(a) p[v+'2']=a;if(b) p[v]=b;if(c) p['']=c;return p;};
const pT=(a,b,c,v)=>L.polyText(poly(a,b,c,v||'x')),pH=(a,b,c,v)=>L.polyHtml(poly(a,b,c,v||'x')).slice(19,-7);
const iv=v=>'<i>'+v+'</i>';
const sgn=x=>x<0?MI:'';
const nT=x=>sgn(x)+ab(x),par=(s,x)=>x<0?'('+s+')':s;
const fT=f=>sgn(f[0])+ab(f[0])+(f[1]>1?'/'+f[1]:'');
const fr=(t,b)=>`<span class="wqd-fr"><span>${t}</span><span>${b}</span></span>`;
const fH=f=>f[1]===1?nT(f[0]):sgn(f[0])+fr(ab(f[0]),f[1]);
const fv=f=>f[0]/f[1];
const d2=x=>{var s=(Math.round(x*100)/100).toFixed(2);return /^-0\.00$/.test(s)?'0.00':s.replace('-',MI);};
const d4=x=>{var t=(Math.trunc(x*1e4)/1e4).toFixed(4);return (x<0&&!/^-/.test(t)?MI:'')+t.replace('-',MI)+'…';};
const edge=x=>ab(x*100-Math.floor(x*100)-.5)<.02; // too close to a rounding boundary for a fair 2 d.p. answer
const issq=n=>n>=0&&Math.round(sq(n))**2===n;
function surd(n){var k=1;for(var i=2;i*i<=n;i++) while(n%(i*i)===0){n/=i*i;k*=i;}return [k,n];} // √(k²m) = k√m
const rad=(k,m,h)=>(k>1?k:'')+(h?`√<span class="wqd-rad">${m}</span>`:'√'+m);
const ca=s=>`<b class="wqd-a">${s}</b>`,cb=s=>`<b class="wqd-b">${s}</b>`,cc=s=>`<b class="wqd-c">${s}</b>`;

// ── step rows ──
const row=(c,lab,h)=>({k: 'qd',html: `<span class="wqd-row wqd-k${c}"><span class="wqd-chip">${lab}</span><span class="ws-m wqd-line">${h}</span></span>`});
const note=t=>({k: 'qd',html: `<span class="wqd-row wqd-note">${t}</span>`});
const vis=h=>({k: 'qd',html: `<div class="wqd-row wqd-vis">${h}</div>`});
const fin=h=>({k: 'qd',f: 'fin',html: `<span class="wqd-row wqd-fin"><span class="ws-m">${h}</span></span>`});

// ── brackets (p·v + q) ──
const lin=(p,q,v)=>L.polyNode(poly(0,p,q,v));
const bT=(p,q,v)=>q?'('+L.text(lin(p,q,v))+')':L.text(lin(p,0,v)),bH=(p,q,v)=>q?'('+ih(lin(p,q,v))+')':ih(lin(p,0,v));
const chip=(m,i)=>i?(m<0?MI:'+')+ab(m):nT(m); // a number term as a header: +3, −5
const vterm=(p,v,h)=>(p===1?'':p===-1?MI:nT(p))+(h?iv(v):v);
// the area model: rows (p1·v, q1) by columns (p2·v, q2); a zero term is left out
function grid(f1,f2,v){
  var R=[[f1[0],1],[f1[1],0]].filter(t=>t[0]),C=[[f2[0],1],[f2[1],0]].filter(t=>t[0]);
  const hd=(t,i)=>t[1]?vterm(t[0],v,1):chip(t[0],i),cell=(r,c)=>{var n=r[0]*c[0],d=r[1]+c[1];
    return `<td class="wqd-g${d}"><span class="ws-m">${d===2?vterm(n,v,1)+'<sup>2</sup>':d?vterm(n,v,1):nT(n)}</span></td>`;};
  return `<table class="wqd-grid" aria-label="Area model"><tr><th class="wqd-x">×</th>${C.map((c,i)=>`<th class="ws-m">${hd(c,i)}</th>`).join('')}</tr>`+
    R.map((r,i)=>`<tr><th class="ws-m">${hd(r,i)}</th>${C.map(c=>cell(r,c)).join('')}</tr>`).join('')+'</table>';
}

// ── the parabola y = ax² + bx + c: roots (and rejected roots) on the x-axis, the turning point, the axis of symmetry ──
function plot(a,b,c,o){
  o=o||{};var v=o.v||'x',h=-b/(2*a),k=a*h*h+b*h+c,f=x=>a*x*x+b*x+c,D=b*b-4*a*c,rs=D>=0?[(-b-sq(D))/(2*a),(-b+sq(D))/(2*a)].sort((p,q)=>p-q):[];
  if(ab(D)<1e-9) rs=[h];
  var xs=rs.concat([h]),lo=Math.min(...xs),hi=Math.max(...xs),sp=Math.max(hi-lo,2),pd=sp*.32+.7,x0=lo-pd,x1=hi+pd;
  if(o.t0!=null) x0=Math.max(x0,o.t0);
  var ys=[f(x0),f(x1),k,0],y0=Math.min(...ys),y1=Math.max(...ys),yp=(y1-y0)*.16||1;y0-=yp*(a>0?1.3:.6);y1+=yp*(a<0?1.3:.6);
  var W=240,H=164,m=16,X=x=>+(m+(x-x0)/(x1-x0)*(W-2*m)).toFixed(1),Y=y=>+(H-m-(y-y0)/(y1-y0)*(H-2*m)).toFixed(1);
  var xm=(x0+x1)/2,cy=f(x0)+(2*a*x0+b)*(xm-x0),lab=o.lab||(x=>Number.isInteger(+x.toFixed(9))?nT(Math.round(x)):d2(x)),out='';
  out+=`<line class="wqd-ax" x1="${m-6}" y1="${Y(0)}" x2="${W-m+6}" y2="${Y(0)}"/><text class="wqd-axl" x="${W-m+4}" y="${Y(0)-5}">${v}</text>`;
  if(x0<0&&x1>0) out+=`<line class="wqd-ax" x1="${X(0)}" y1="${H-m+6}" x2="${X(0)}" y2="${m-6}"/><text class="wqd-axl" x="${X(0)+5}" y="${m}">${o.y||'y'}</text>`;
  out+=`<line class="wqd-sym" x1="${X(h)}" y1="${m-4}" x2="${X(h)}" y2="${H-m+4}"/>`;
  out+=`<path class="wqd-cv" d="M${X(x0)} ${Y(f(x0))}Q${X(xm)} ${Y(cy)} ${X(x1)} ${Y(f(x1))}"/>`;
  rs.forEach((r,i)=>{var bad=o.rej&&o.rej.some(z=>ab(z-r)<1e-9),x=X(r),y=Y(0),ty=a>0?y-7:y+15,an=rs.length>1?(i?'start':'end'):'middle',dx=rs.length>1?(i?5:-5):0;
    out+=bad?`<g class="wqd-rj"><circle cx="${x}" cy="${y}" r="4.6"/><path d="M${x-3.2} ${y-3.2}l6.4 6.4m0-6.4l-6.4 6.4"/></g>`:`<circle class="wqd-rt" cx="${x}" cy="${y}" r="4.6"/>`;
    out+=`<text class="wqd-rl${bad?' wqd-rjl':''}" x="${+(x+dx).toFixed(1)}" y="${ty}" text-anchor="${an}">${lab(r)}</text>`;});
  if(o.tp!==false&&!(rs.length===1)){var tx=X(h),ty2=Y(k),below=a>0;
    out+=`<circle class="wqd-tp" cx="${tx}" cy="${ty2}" r="4.6"/><text class="wqd-tpl" x="${tx}" y="${below?ty2+16:ty2-9}" text-anchor="middle">(${o.tl||lab(h)+', '+lab(k)})</text>`;}
  return `<svg class="wqd-plot" viewBox="0 0 ${W} ${H}" role="img" aria-label="${o.aria||'Graph of the quadratic'}">${out}</svg>`;
}
const sortR=rs=>rs.slice().sort((p,q)=>fv(p)-fv(q));
const plotAria=(v,rs,tp)=>`Sketch of the parabola: it crosses the ${v}-axis at ${rs.join(' and ')}${tp?', turning point '+tp:''}`;

// ── factorising: x² + bx + c (two numbers) or ax² + bx + c (split the middle term), the area model, each bracket = 0 ──
function facSteps(f1,f2,v,st){
  var [p1,q1]=f1,[p2,q2]=f2,A=p1*p2,B=p1*q2+p2*q1,C=q1*q2,E=pT(A,B,C,v),eh=pH(A,B,C,v),fh=bH(p1,q1,v)+bH(p2,q2,v);
  if(f1[0]===f2[0]&&f1[1]===-f2[1]&&!B) st.push(row('f','difference of two squares',`${eh} = ${p1>1?'('+vterm(p1,v,1)+')':iv(v)}<sup>2</sup> ${MI} ${ab(q1)}<sup>2</sup> = ${fh}`));
  else if(!q1) st.push(row('f','common factor',`${iv(v)} is in both terms: ${eh} = ${fh}`));
  else if(A===1) st.push(row('f','two numbers',`multiply to ${cc(nT(C))}, add to ${cb(nT(B))}: ${nT(q1)} and ${nT(q2)} <small>(${par(nT(q1),q1)} × ${par(nT(q2),q2)} = ${nT(C)}, ${nT(q1)} + ${par(nT(q2),q2)} = ${nT(B)})</small>`));
  else{
    var m=p1*q2,n=q1*p2;
    st.push(row('f','a × c',`${ca(A)} × ${cc(par(nT(C),C))} = ${nT(A*C)}; two numbers that multiply to ${nT(A*C)} and add to ${cb(nT(B))}: ${nT(m)} and ${nT(n)}`));
    st.push(row('f','split',`${vterm(A,v,1)}<sup>2</sup> ${m<0?MI:'+'} ${vterm(ab(m),v,1)} ${n<0?MI:'+'} ${vterm(ab(n),v,1)} ${C<0?MI:'+'} ${ab(C)} = ${vterm(p1,v,1)}(${ih(lin(p2,q2,v))}) ${q1<0?MI:'+'} ${ab(q1)}(${ih(lin(p2,q2,v))})`));
  }
  st.push(vis(grid(f1,f2,v)));
  st.push(row('z','= 0',`${fh} = 0`));
  var rs=[[p1,q1],[p2,q2]].map(t=>F(-t[1],t[0]));
  st.push(row('z','each bracket',[[p1,q1],[p2,q2]].map((t,i)=>`${t[1]?ih(lin(t[0],t[1],v)):iv(v)} = 0 → ${iv(v)} = ${fH(rs[i])}`).join(' &nbsp; or &nbsp; ')));
  return rs;
}
const orT=(v,rs)=>rs.map(r=>v+' = '+r).join(' or '),orH=(v,rs)=>rs.map(r=>iv(v)+' = '+r).join(' or ');

// ── answers: read "x = 2 or x = −5", "2, -5", "-3 ± sqrt5", "(3 + sqrt 41)/4", "0.62", "(−3, −4)" ──
function num(s){ // a number expression: digits, . + − × / ^ ( ) √; returns {v, dp, surd} or {err}
  var i=0,dp=0,hasS=false,rads=[];
  const pk=()=>s[i],fail=m=>{throw new Error(m);};
  function ex(){var v=te();while(pk()==='+'||pk()==='-'){var o=s[i++];v=o==='+'?v+te():v-te();}return v;}
  function te(){var v=un();for(;;){var c=pk();if(c==='*'||c==='/'){i++;var w=un();if(c==='/'&&!w) fail('A fraction cannot have 0 on the bottom.');v=c==='*'?v*w:v/w;}else if(c==='√'||c==='(') v*=un();else return v;}}
  function un(){if(pk()==='-'){i++;return -un();}if(pk()==='+'){i++;return un();}var v=at();if(pk()==='^'){i++;v=Math.pow(v,un());}return v;}
  function at(){var c=pk();
    if(c==='√'){i++;hasS=true;var j=i,w=at();rads.push(s.slice(j,i).replace(/[()]/g,''));if(w<0) fail('There is no real square root of a negative number.');return sq(w);}
    if(c==='('){i++;var w2=ex();if(pk()!==')') fail('A bracket is not closed.');i++;return w2;}
    var m=s.slice(i).match(/^\d+(\.\d+)?|^\.\d+/);if(!m) fail(c?'I can’t read “'+c+'”.':'Your answer stops too early.');
    i+=m[0].length;var d=(m[0].split('.')[1]||'').length;if(d) dp=Math.max(dp,d);return +m[0];}
  try{var v=ex();if(i<s.length) fail(s[i]===')'?'There is a closing bracket without an opening one.':'I can’t read the end of your answer.');
    if(!isFinite(v)) fail('That does not give a number.');return {v,dp,surd: hasS,rads};}catch(e){return {err: e.message};}
}
function norm(s,v){
  return String(s==null?'':s).toLowerCase().replace(/[−–—﹣－]/g,'-').replace(/\+\s*\/?\s*-/g,'±').replace(/square root of|sqrt|root/g,'√').replace(/[×·]/g,'*').replace(/÷/g,'/')
    .replace(/(?<![a-z])(cm²|cm2|cm|mm|metres?|meters?|m|seconds?|secs?|s|units?|integers?|numbers?)(?![a-z])/g,' ').replace(/≈/g,'=');
}
function readVals(input,v){ // -> {vals:[{v,dp,surd,rads}]} or {err}
  var s=norm(input,v).replace(/\s+(or|and)\s+|[,;&]|\s+(or|and)$/g,'|').replace(/\s+/g,'');
  if(!s.replace(/\|/g,'')) return {err: 'Type your answer first.'};
  if(s.length>80) return {err: 'That answer is too long.'};
  var out=[],parts=s.split('|').filter(Boolean);
  for(var p of parts){
    p=p.replace(/^[a-z]+=/,'').replace(/=[a-z]+$/,'');
    if(/=/.test(p)) return {err: 'Write each solution as '+v+' = …, for example '+v+' = 2 or '+v+' = '+MI+'5.'};
    if(/[a-z]/.test(p)) return {err: 'Give the value of '+v+', for example '+v+' = 2 or '+v+' = '+MI+'5.'};
    var pm=(p.match(/±/g)||[]).length;if(pm>1) return {err: 'Use ± once.'};
    for(var t of pm?[p.replace('±','+'),p.replace('±','-')]:[p]){var r=num(t);if(r.err) return r;out.push(r);}
  }
  return {vals: out};
}
const no=(kind,feedback)=>({correct: false,kind,feedback}),yes={correct: true,feedback: 'Correct!'};
const close=(x,y)=>ab(x-y)<1e-9*Math.max(1,ab(y));
// match the typed values against the roots. q.mode: exact | dp2 | surd
function checkRoots(q,input){
  var r=readVals(input,q.v);if(r.err) return no('parse',r.err);
  var want=q.vals,got=r.vals,hit=want.map(()=>0),bad=[],round=0,dp1=0,dec=0;
  for(var g of got){
    var j=want.findIndex(w=>close(g.v,w));
    if(j<0&&g.dp) j=want.findIndex(w=>ab(g.v-w)<=.5*Math.pow(10,-g.dp)+1e-9);
    if(j>=0&&!close(g.v,want[j])){
      if(q.mode==='exact') {round++;continue;}
      if(q.mode==='surd') {dec++;continue;}
      if(g.dp<2) {dp1++;continue;}
    }
    if(j<0&&q.mode==='dp2'&&g.dp===1&&want.some(w=>ab(g.v-w)<.06)) {dp1++;continue;}
    if(j<0) {bad.push(g.v);continue;}
    if(q.mode==='surd'&&g.rads.some(n=>/^\d+$/.test(n)&&surd(+n)[0]>1)) return no('simplify','The values are right. Now simplify the surd: take the square factor out, for example √12 = √4 × √3 = 2√3.');
    hit[j]++;
  }
  if(round) return no('round','Very close, but that decimal is rounded. Give the exact answer: a whole number or a fraction such as 3/2.');
  if(dec) return no('round','Close, but the question asks for exact answers. Leave the square root in: for example −3 ± √5, not −0.76.');
  if(dp1) return no('round','Nearly: give each answer to 2 decimal places (two digits after the point).');
  if(bad.length) return no('wrong',q.diagnose(bad,got));
  var n=hit.filter(Boolean).length;
  if(n<want.length) return no('wrong',q.one||'That is one solution. This equation has two: find the other one too.');
  return yes;
}

// ── marking hints ──
function diagRoots(q,bad){
  var w=q.vals,has=x=>bad.some(b=>close(b,x)||ab(b-x)<.006);
  if(q.rej&&q.rej.some(has)) return q.rejWhy;
  if(q.slips) for(var s of q.slips) if(isFinite(s[0])&&has(s[0])) return s[1];
  if(w.every(x=>has(-x))&&w.some(x=>x)) return `Check the signs. If ${q.f1?'a bracket such as ('+q.v+' + 3)':q.v+' + 3'} equals 0, then ${q.v} = ${MI}3, not 3.`;
  return q.hint||'Not quite. Put your values back into the equation: they do not make it equal to 0.';
}

// ── kinds ──
function mkRoots(q,rs,mode){
  q.vals=rs.map(r=>Array.isArray(r)?fv(r):r);q.mode=mode;
  q.check=input=>checkRoots(q,input);q.diagnose=bad=>diagRoots(q,bad);
}
const tag=(c,t)=>`<span class="wqd-tag wqd-t${c}">${t}</span>`;
const qh=(t,h,lead,tail)=>`<span class="wqd-q">${t}${lead?' <span class="wqd-lead">'+lead+'</span>':''} <span class="ws-m wqd-eq">${h}</span>${tail?' <span class="wqd-lead">'+tail+'</span>':''}</span>`;
const NOTE_FS='Write the equation as (bracket)(bracket) = 0. If two numbers multiply to 0, one of them must be 0.';

function make(z){
  var k=z.k,v=z.v||'x',q={k,v,equation: true},st=[];
  if(k==='fac'||k==='rr'){
    var [p1,q1]=z.f1,[p2,q2]=z.f2,A=p1*p2,B=p1*q2+p2*q1,C=q1*q2;
    if(gcd(p1,q1)>1||gcd(p2,q2)>1||(p1===p2&&q1===q2)||A>12||ab(B)>40||ab(C)>99||(A>1&&!q1)) return null;
    var lhs,rhs,E=pT(A,B,C,v),Eh=pH(A,B,C,v);
    if(k==='fac'){lhs=E;rhs='0';q.text='Solve by factorising: '+E+' = 0';q.html=qh(tag('f','factorise'),Eh+' = 0');}
    else{
      var s=z.s,L1,R1,LH,RH;
      if(s===0){if(!C||!B) return null;var n0={t: 'br',f: L.mono(1,{[v]:1}),terms: [L.mono(A,{[v]:1}),L.mono(B)]};L1=L.text(n0);LH=ih(n0);R1=nT(-C);RH=R1;
        st.push(row('r','expand',`${LH} = ${R1} → ${pH(A,B,0,v)} = ${R1}`));}
      else if(s===1){if(!B||!C) return null;L1=pT(A,0,0,v);LH=pH(A,0,0,v);R1=pT(0,-B,-C,v);RH=pH(0,-B,-C,v);}
      else if(s===2){if(!B) return null;L1=pT(A,0,C,v);LH=pH(A,0,C,v);R1=pT(0,-B,0,v);RH=pH(0,-B,0,v);}
      else{ // (x + m)(x + n) = K, a = 1 only
        if(A!==1) return null;var mm=z.m,nn=B-mm,K=mm*nn-C;if(!mm||!nn||!K||mm===nn||ab(K)>60) return null;
        L1=bT(1,mm,v)+bT(1,nn,v);LH=bH(1,mm,v)+bH(1,nn,v);R1=nT(K);RH=R1;
        st.push(row('r','expand',`${LH} = ${pH(1,mm+nn,mm*nn,v)}, so ${pH(1,B,mm*nn,v)} = ${R1}`));}
      q.text='Rearrange, then solve: '+L1+' = '+R1;q.html=qh(tag('r','rearrange first'),LH+' = '+RH);
      st.push(row('r','= 0',`get 0 on one side: ${Eh} = 0`));
    }
    q.f1=1;
    var rs=facSteps(z.f1,z.f2,v,st);
    if(!q1) st.push(note(`Do not divide both sides by ${iv(v)}: that loses the solution ${iv(v)} = 0.`));
    rs=sortR(rs);
    st.push(fin(orH(v,rs.map(fH))));
    st.push(vis(plot(A,B,C,{v,lab: x=>fT(F(Math.round(x*A),A)),aria: plotAria(v,rs.map(fT)),tl: fT(F(-B,2*A))+', '+fT(F(4*A*C-B*B,4*A))})));
    q.answerText=orT(v,rs.map(fT));q.answerHtml=orH(v,rs.map(fH));q.steps=st;
    mkRoots(q,rs,'exact');
    if(!q1) q.one=`That is one solution. ${iv(v)} = 0 is the other: ${bH(p1,q1,v)+bH(p2,q2,v)} = 0 when ${iv(v)} = 0 too. Never divide by ${iv(v)}.`;
    q.hint='Not quite. '+NOTE_FS;
    return q;
  }
  if(k==='sq'){ // a·x² = a·r²
    var a=z.a,K=a*z.r*z.r;
    q.text=`Solve: ${pT(a,0,0,v)} = ${K}`;q.html=qh(tag('s','square root'),pH(a,0,0,v)+' = '+K);
    if(a>1) st.push(row('d','÷ '+a,`${iv(v)}<sup>2</sup> = ${K} ÷ ${a} = ${z.r*z.r}`));
    st.push(row('s','√ both sides',`${iv(v)} = ±√${z.r*z.r} = ±${z.r}`),note('A square root has two values: 5 × 5 = 25 and (−5) × (−5) = 25.'));
    var R=[-z.r,z.r];st.push(fin(orH(v,R.map(nT))),vis(plot(a,0,-K,{v,aria: plotAria(v,R.map(nT))})));
    q.answerText=orT(v,R.map(nT));q.answerHtml=q.answerText.replace(new RegExp('\\b'+v+'\\b','g'),iv(v));q.steps=st;
    mkRoots(q,R,'exact');q.one=`A square root has two values: ${iv(v)} = ${z.r} and ${iv(v)} = ${MI}${z.r}. Give both.`;
    q.slips=[[z.r*z.r,`That is ${iv(v)}<sup>2</sup>. Now take the square root: ±${z.r}.`],[K/2,'Squaring is not doubling: find a number that times itself gives the right side.']];
    return q;
  }
  if(k==='form'){ // the quadratic formula
    var a2=z.a,b2=z.b,c2=z.c,D=b2*b2-4*a2*c2;
    if(D<=0||!c2||!b2||gcd(gcd(a2,b2),c2)>1||(z.ex!=null&&z.ex!==issq(D))) return null;
    var ex=issq(D),R2=[(-b2-sq(D))/(2*a2),(-b2+sq(D))/(2*a2)];
    if(!ex&&R2.some(edge)) return null;
    var E2=pT(a2,b2,c2,v),Eh2=pH(a2,b2,c2,v);
    q.text=`Use the quadratic formula: ${E2} = 0`+(ex?'':' (2 d.p.)');
    q.html=qh(tag('q','formula'+(ex?'':' · 2 d.p.')),Eh2+' = 0');
    formulaSteps(st,a2,b2,c2,v);
    var Rs,txt;
    if(ex){var s2=Math.round(sq(D));Rs=sortR([F(-b2-s2,2*a2),F(-b2+s2,2*a2)]);
      st.push(row('t','two values',`${iv(v)} = ${fr(nT(-b2)+' + '+s2,2*a2)} = ${fH(F(-b2+s2,2*a2))} &nbsp; or &nbsp; ${iv(v)} = ${fr(nT(-b2)+' '+MI+' '+s2,2*a2)} = ${fH(F(-b2-s2,2*a2))}`),
        note(`${D} is a square number, so the answers are exact: this one also factorises.`));
      q.answerText=orT(v,Rs.map(fT));q.answerHtml=orH(v,Rs.map(fH));mkRoots(q,Rs,'exact');txt=Rs.map(fT);}
    else{
      st.push(row('t','two values',`${iv(v)} = ${fr(nT(-b2)+' + '+d4(sq(D)),2*a2)} = ${d4(R2[1])} &nbsp; or &nbsp; ${iv(v)} = ${fr(nT(-b2)+' '+MI+' '+d4(sq(D)),2*a2)} = ${d4(R2[0])}`),
        row('c','round','to 2 decimal places'));
      txt=R2.map(d2);q.answerText=orT(v,txt);q.answerHtml=orH(v,txt);mkRoots(q,R2,'dp2');
    }
    st.push(fin(q.answerHtml),vis(plot(a2,b2,c2,{v,aria: plotAria(v,txt)})));
    q.steps=st;
    var sd=sq(D);
    q.slips=[[(-b2+sd)/2,`Divide by 2${iv('a')} = ${2*a2}, not by 2.`],[(-b2-sd)/2,`Divide by 2${iv('a')} = ${2*a2}, not by 2.`],[(b2+sd)/(2*a2),`Check the sign of ${MI}${iv('b')}: ${iv('b')} = ${b2}, so ${MI}${iv('b')} = ${nT(-b2)}.`],[(b2-sd)/(2*a2),`Check the sign of ${MI}${iv('b')}: ${iv('b')} = ${b2}, so ${MI}${iv('b')} = ${nT(-b2)}.`],
      [-b2+sd/(2*a2),`The whole top of the fraction is divided by 2${iv('a')}, not only the square root.`],[-b2-sd/(2*a2),`The whole top of the fraction is divided by 2${iv('a')}, not only the square root.`]];
    if(b2*b2+4*a2*c2>0){var s3=sq(b2*b2+4*a2*c2);q.slips.push([(-b2+s3)/(2*a2),`Check the discriminant: ${iv('b')}<sup>2</sup> ${MI} 4${iv('a')}${iv('c')} = ${b2*b2} ${MI} ${par(nT(4*a2*c2),4*a2*c2)} = ${D}. Watch the sign of ${iv('c')}.`],[(-b2-s3)/(2*a2),`Check the discriminant: ${iv('b')}<sup>2</sup> ${MI} 4${iv('a')}${iv('c')} = ${D}. Watch the sign of ${iv('c')}.`]);}
    return q;
  }
  if(k==='ctsf'||k==='tp'){ // completing the square
    var a3=z.a||1,b3=z.b,c3=z.c,P=F(b3,2*a3),Q=Fr.sub(F(c3),Fr.mul(F(a3),Fr.mul(P,P))),Y=k==='tp';
    if(!b3||(!Y&&(!Q[0]||P[1]>1))) return null;
    var E3=pT(a3,b3,c3,v),Eh3=pH(a3,b3,c3,v),inner=P[1]===1?ih(lin(1,P[0],v)):iv(v)+' '+(P[0]<0?MI:'+')+' '+fH(Fr.abs(P)),innerT=P[1]===1?L.text(lin(1,P[0],v)):v+' '+(P[0]<0?MI:'+')+' '+fT(Fr.abs(P));
    var form=(a3===1?'':a3===-1?MI:nT(a3))+'('+inner+')<sup>2</sup>'+(Q[0]?' '+(Q[0]<0?MI:'+')+' '+fH(Fr.abs(Q)):''),formT=(a3===1?'':a3===-1?MI:nT(a3))+'('+innerT+')²'+(Q[0]?' '+(Q[0]<0?MI:'+')+' '+fT(Fr.abs(Q)):'');
    var TP=[Fr.neg(P),Q],tpT='('+fT(TP[0])+', '+fT(TP[1])+')',tpH='('+fH(TP[0])+', '+fH(TP[1])+')';
    if(Y){q.text=`Find the turning point of y = ${E3} by completing the square`;q.html=qh(tag('c','turning point'),'<i>y</i> = '+Eh3);}
    else{q.text=`Write ${E3} in the form (${v} + p)² + q`;q.html=qh(tag('c','complete the square'),Eh3,'',`in the form (${iv(v)} + ${iv('p')})<sup>2</sup> + ${iv('q')}`);}
    if(a3!==1) st.push(row('a','take out a',`${Eh3} = ${a3===-1?MI:nT(a3)}(${pH(1,b3/a3,0,v)}) ${c3<0?MI:'+'} ${ab(c3)}`));
    var hb=b3/a3;
    st.push(row('h','halve b',`half of ${cb(fT(F(hb)))} is ${fH(P)}, so use (${inner})<sup>2</sup>`));
    st.push(row('e','expand',`(${inner})<sup>2</sup> = ${pH(1,hb,0,v)} + ${fH(Fr.mul(P,P))}`));
    st.push(row('k','adjust',a3===1?`${Eh3} = (${inner})<sup>2</sup> ${MI} ${fH(Fr.mul(P,P))} ${c3<0?MI:'+'} ${ab(c3)}`:
      `${a3===-1?MI:nT(a3)}[(${inner})<sup>2</sup> ${MI} ${fH(Fr.mul(P,P))}] ${c3<0?MI:'+'} ${ab(c3)}`));
    st.push(row('k','simplify',`= ${form}`));
    st.push(note(`(${inner})<sup>2</sup> is never negative and is 0 when ${iv(v)} = ${fH(TP[0])}, so <i>y</i> = ${Eh3} has a ${a3>0?'minimum':'maximum'} turning point at ${tpH}.`));
    if(Y){st.push(fin('turning point '+tpH));q.answerText=tpT;q.answerHtml='<span class="ws-m">'+tpH+'</span> <small>('+(a3>0?'minimum':'maximum')+')</small>';q.tp=TP.map(fv);
      q.check=input=>checkTP(q,input);}
    else{st.push(fin(Eh3+' = '+form));q.answerText=formT;q.answerHtml='<span class="ws-m">'+form+'</span>';q.target=poly(a3,b3,c3,v);q.P=P;q.Q=Q;q.check=input=>checkForm(q,input);}
    st.push(vis(plot(a3,b3,c3,{v,tl: fT(TP[0])+', '+fT(TP[1]),aria: 'Sketch of the parabola with turning point '+tpT})));
    q.steps=st;return q;
  }
  if(k==='ctss'){ // solve by completing the square, exact surds
    var m=z.m,c4=z.c,b4=2*m,qq=m*m-c4;
    if(qq<=0||issq(qq)||!c4) return null;
    var [kk,mr]=surd(qq),E4=pT(1,b4,c4,v),Eh4=pH(1,b4,c4,v),inn=ih(lin(1,m,v)),pr=-m;
    q.text=`Solve by completing the square: ${E4} = 0 (exact answers)`;q.html=qh(tag('c','complete the square · exact'),Eh4+' = 0');
    st.push(row('h','halve b',`half of ${cb(nT(b4))} is ${nT(m)}: ${Eh4} = (${inn})<sup>2</sup> ${MI} ${m*m} ${c4<0?MI:'+'} ${ab(c4)} = (${inn})<sup>2</sup> ${MI} ${qq}`));
    st.push(row('k','= 0',`(${inn})<sup>2</sup> ${MI} ${qq} = 0, so (${inn})<sup>2</sup> = ${qq}`));
    st.push(row('s','√ both sides',`${inn} = ±√${qq}`+(kk>1?` = ±${rad(kk,mr,1)} <small>(√${qq} = √${kk*kk} × √${mr})</small>`:'')));
    var aT=v+' = '+nT(pr)+' ± '+rad(kk,mr),aH=iv(v)+' = '+nT(pr)+' ± '+rad(kk,mr,1),dv=[pr-kk*sq(mr),pr+kk*sq(mr)];
    st.push(row('t',(m>0?'subtract ':'add ')+ab(m),aH),note(`As decimals: ${iv(v)} ≈ ${d2(dv[1])} or ${iv(v)} ≈ ${d2(dv[0])}. The question asks for the exact form, so keep the square root.`));
    st.push(fin(aH),vis(plot(1,b4,c4,{v,aria: plotAria(v,dv.map(d2),'('+nT(pr)+', '+nT(-qq)+')')})));
    q.answerText=aT;q.answerHtml=aH;q.steps=st;mkRoots(q,dv,'surd');
    q.slips=[[m+kk*sq(mr),`Check the sign: ${inn} = ±${rad(kk,mr,1)}, so ${iv(v)} = ${nT(pr)} ± ${rad(kk,mr,1)}.`],[m-kk*sq(mr),`Check the sign: ${iv(v)} = ${nT(pr)} ± ${rad(kk,mr,1)}.`],
      [pr+sq(m*m+c4),`(${inn})<sup>2</sup> = ${pH(1,b4,m*m,v)}, so subtract ${m*m}: (${inn})<sup>2</sup> ${MI} ${qq}. Do not add it.`],[pr-sq(m*m+c4),`(${inn})<sup>2</sup> = ${pH(1,b4,m*m,v)}, so subtract ${m*m}.`]];
    return q;
  }
  if(k==='disc'){
    var a5=z.a,b5=z.b,c5=z.c,D5=b5*b5-4*a5*c5,n5=D5>0?2:D5?0:1;
    if(!c5||gcd(gcd(ab(a5),b5),c5)>1&&z.want!=null) return null;
    var E5=pT(a5,b5,c5,v),Eh5=pH(a5,b5,c5,v);
    q.text=`How many real roots does ${E5} = 0 have?`;q.html=qh(tag('d','discriminant'),Eh5+' = 0','How many real roots?');
    st.push(row('a','a, b, c',`${ca(iv('a')+' = '+nT(a5))}, ${cb(iv('b')+' = '+nT(b5))}, ${cc(iv('c')+' = '+nT(c5))}`));
    st.push(row('d','b² − 4ac',`${cb(par(nT(b5),b5))}<sup>2</sup> ${MI} 4 × ${ca(par(nT(a5),a5))} × ${cc(par(nT(c5),c5))} = ${b5*b5} ${4*a5*c5<0?'+':MI} ${ab(4*a5*c5)} = ${nT(D5)}`));
    var why=n5===2?`${nT(D5)} &gt; 0: two different real roots`:n5?`= 0: one repeated root (the graph touches the axis)`:`${nT(D5)} &lt; 0: no real roots (the graph misses the axis)`;
    st.push(row('t','compare with 0',why),fin(n5===2?'2 real roots':n5?'1 real root (repeated)':'0 real roots'),vis(plot(a5,b5,c5,{v,aria: 'Sketch of the parabola: it '+(n5===2?'crosses the x-axis twice':n5?'touches the x-axis once':'does not meet the x-axis')})));
    q.answerText=n5===2?'2 (b² − 4ac = '+nT(D5)+' > 0)':n5?'1 (b² − 4ac = 0)':'0 (b² − 4ac = '+nT(D5)+' < 0)';
    q.answerHtml=`<span class="ws-m">${n5} <small>(${iv('b')}<sup>2</sup> ${MI} 4${iv('a')}${iv('c')} = ${nT(D5)})</small></span>`;q.n=n5;q.D=D5;q.steps=st;
    q.check=input=>{var t=String(input==null?'':input).toLowerCase().trim().replace(/real|roots?|solutions?|distinct|different|equal|repeated|\(.*$/g,' ').trim();
      var w={'0':0,'none':0,'no':0,'zero':0,'2':2,'two':2,'1':1,'one':1}[t.split(/\s+/)[0]];
      if(w==null) return no('parse','Type the number of real roots: 0, 1 or 2.');
      if(w===n5) return yes;
      return no('wrong',`Work out ${iv('b')}<sup>2</sup> ${MI} 4${iv('a')}${iv('c')} with ${iv('a')} = ${nT(a5)}, ${iv('b')} = ${nT(b5)}, ${iv('c')} = ${nT(c5)}. Positive: 2 roots. Zero: 1. Negative: 0.`+(4*a5*c5<0?' Careful: '+MI+'4'+iv('a')+iv('c')+' is positive here.':''));};
    return q;
  }
  return word(z,q,st);
}
// the formula, a b c colour-coded
function formulaSteps(st,a,b,c,v){
  var D=b*b-4*a*c;
  st.push(row('a','a, b, c',`${ca(iv('a')+' = '+nT(a))}, ${cb(iv('b')+' = '+nT(b))}, ${cc(iv('c')+' = '+nT(c))}`));
  st.push(row('d','b² − 4ac',`${cb(par(nT(b),b))}<sup>2</sup> ${MI} 4 × ${ca(a)} × ${cc(par(nT(c),c))} = ${b*b} ${4*a*c<0?'+':MI} ${ab(4*a*c)} = ${D}`));
  st.push(row('q','formula',`${iv(v)} = ${fr(MI+cb(iv('b'))+' ± √('+cb(iv('b'))+'<sup>2</sup> '+MI+' 4'+ca(iv('a'))+cc(iv('c'))+')','2'+ca(iv('a')))} = ${fr(cb(nT(-b))+' ± √'+D,'2 × '+ca(a))}`));
}
function checkTP(q,input){
  var s=norm(input,q.v).replace(/^[^(]*?(?=\()/,'').replace(/[()\s]/g,''),p=s.split(/[,;]/);
  if(p.length!==2||!p[0]||!p[1]) return no('parse','Type the turning point as coordinates, for example (−3, −4).');
  var x=num(p[0]),y=num(p[1]);if(x.err) return no('parse',x.err);if(y.err) return no('parse',y.err);
  var X=q.tp[0],Y=q.tp[1],ok=(g,w)=>close(g.v,w)||(g.dp>=2&&ab(g.v-w)<=.5*Math.pow(10,-g.dp)+1e-9);
  if(ok(x,X)&&ok(y,Y)) return (close(x.v,X)&&close(y.v,Y))?yes:no('round','Nearly: give the exact coordinates (a fraction such as −5/2 is fine).');
  if(ok(x,Y)&&ok(y,X)) return no('wrong','Those are the right numbers in the wrong order: the x-coordinate comes first.');
  if(ok(x,-X)&&ok(y,Y)) return no('wrong',`Check the sign of the x-coordinate: (${iv(q.v)} + ${iv('p')})<sup>2</sup> + ${iv('q')} has its turning point at (${MI}${iv('p')}, ${iv('q')}).`);
  if(ok(x,X)) return no('wrong','The x-coordinate is right. Find the y-coordinate: the number left over after completing the square (or substitute the x-coordinate).');
  return no('wrong','Complete the square first: halve the coefficient of '+q.v+'. The turning point of a(x + p)² + q is (−p, q).');
}
function checkForm(q,input){
  var r=L.parse(norm(input,q.v).replace(/\s+/g,''));if(!r.ok) return no('parse',r.error);
  var s=String(input).replace(/\s+/g,'').replace(/[−–]/g,'-').replace(/²/g,'^2').toLowerCase(),re=new RegExp('^\\('+q.v+'[+-]\\d+\\)\\^2([+-]\\d+)?$');
  if(L.P.eq(r.poly,q.target)) return re.test(s)?yes:no('form',`That equals the expression, but write it in the form (${iv(q.v)} + ${iv('p')})<sup>2</sup> + ${iv('q')}: one squared bracket, then one number.`);
  var m=s.match(/^\(\w([+-]\d+)\)\^2([+-]\d+)?$/);
  if(m&&+m[1]===fv(q.P)) return no('wrong',`The bracket is right. Now find ${iv('q')}: (${iv(q.v)} ${q.P[0]<0?MI:'+'} ${ab(q.P[0])})<sup>2</sup> gives an extra ${q.P[0]**2}, so take it away from ${nT(q.target['']||0)}.`);
  if(m&&+m[1]===2*fv(q.P)) return no('wrong','Halve the coefficient of '+q.v+' to find the number in the bracket.');
  if(m&&+m[1]===-fv(q.P)) return no('wrong','Check the sign in the bracket: it matches the sign of the '+q.v+' term.');
  return no('wrong','Not equal to the expression. Halve the coefficient of '+q.v+', square the bracket, then adjust the number.');
}

// ── word problems: set up, solve, reject the root that does not fit ──
function word(z,q,st){
  var k=z.k,v,A,B,C,ok,rej,unit,why,setup=[],txt,ans,lab;
  if(k==='area'){
    v='x';A=1;B=z.d;C=-z.A;unit='cm';
    txt=`A rectangle is ${z.d} cm longer than it is wide. Its area is ${z.A} cm². Find its width`+(z.dp?', to 2 decimal places.':'.');
    setup=[row('v','let',`the width = ${iv('x')} cm, so the length = ${ih(lin(1,z.d,'x'))} cm`),row('r','area',`${iv('x')}(${ih(lin(1,z.d,'x'))}) = ${z.A} → ${pH(1,z.d,-z.A)} = 0`)];
    why='A width cannot be negative';lab='width';
  } else if(k==='tri'){
    var [p,r,h]=z.t,d=r-p;v='x';A=1;B=d;C=-p*r;unit='cm';
    txt=`The two shorter sides of a right-angled triangle are x cm and (x + ${d}) cm. The hypotenuse is ${h} cm. Find x.`;
    setup=[row('v','Pythagoras',`${iv('x')}<sup>2</sup> + (${ih(lin(1,d,'x'))})<sup>2</sup> = ${h}<sup>2</sup>`),row('e','expand',`${iv('x')}<sup>2</sup> + ${pH(1,2*d,d*d)} = ${h*h} → ${pH(2,2*d,d*d-h*h)} = 0`),
      row('d','÷ 2',`${pH(1,d,(d*d-h*h)/2)} = 0`)];
    why='A length cannot be negative';lab='x';
  } else if(k==='con'){
    var n=z.n,g=z.g;v='n';A=1;
    if(z.sq){B=1;C=-(n*n+n);txt=`The squares of two consecutive positive integers add up to ${n*n+(n+1)**2}. Find the two integers.`;
      setup=[row('v','let',`the integers be ${iv('n')} and ${ih(lin(1,1,'n'))}`),row('e','equation',`${iv('n')}<sup>2</sup> + (${ih(lin(1,1,'n'))})<sup>2</sup> = ${n*n+(n+1)**2} → ${pH(2,2,1-(n*n+(n+1)**2),'n')} = 0`),row('d','÷ 2',`${pH(1,1,-(n*n+n),'n')} = 0`)];}
    else{B=g;C=-n*(n+g);txt=`Two consecutive${g===2?' even':''} positive integers multiply to give ${n*(n+g)}. Find the two integers.`;
      setup=[row('v','let',`the integers be ${iv('n')} and ${ih(lin(1,g,'n'))}`),row('r','equation',`${iv('n')}(${ih(lin(1,g,'n'))}) = ${n*(n+g)} → ${pH(1,g,-n*(n+g),'n')} = 0`)];}
    why='The integers must be positive';lab='n';
  } else { // projectile: h = h0 + u·t − 5t², hits the sea at h = 0
    v='t';unit='s';var h0=z.h0,u=z.u;A=1;B=-u/5;C=-h0/5;
    txt=`A stone is thrown upwards from the top of a cliff ${h0} m above the sea. A simple model (ignoring air resistance) for its height above the sea after t seconds is h = ${h0} + ${u}t − 5t² metres. After how many seconds does it hit the sea?`+(z.dp?' Give your answer to 2 decimal places.':'');
    setup=[row('v','h = 0',`it hits the sea when <i>h</i> = 0: ${pH(-5,u,h0,'t')} = 0`),row('d','÷ (−5)',z.dp?`${pH(5,-u,-h0,'t')} = 0 <small>(multiply by ${MI}1 so the <i>t</i><sup>2</sup> term is positive)</small>`:`${pH(1,-u/5,-h0/5,'t')} = 0`)];
    why='The time cannot be negative: that would be before the stone was thrown';lab='t';
    if(z.dp){A=5;B=-u;C=-h0;}
  }
  var D=B*B-4*A*C,rs,vals;
  st.push(...setup);
  if(z.dp){
    if(issq(D)) return null;
    formulaSteps(st,A,B,C,v);
    vals=[(-B-sq(D))/(2*A),(-B+sq(D))/(2*A)];if(vals.some(edge)) return null;
    st.push(row('t','two values',`${iv(v)} = ${d4(vals[1])} or ${iv(v)} = ${d4(vals[0])}`));rs=vals.map(d2);
  } else {
    var r1=(-B+sq(D))/(2*A),r2=(-B-sq(D))/(2*A);
    if(!issq(D)||!Number.isInteger(r1)||!Number.isInteger(r2)) return null;
    facSteps([1,-r1],[1,-r2],v,st);vals=[r2,r1];rs=vals.map(nT);
  }
  ok=vals.filter(x=>x>0);rej=vals.filter(x=>x<=0);
  if(ok.length!==1||rej.length!==1) return null;
  var okT=z.dp?d2(ok[0]):nT(ok[0]),rejT=z.dp?d2(rej[0]):nT(rej[0]);
  st.push(row('j','reject',`${iv(v)} = ${rejT} ✗ &nbsp;${why}.`));
  if(k==='con'){var g2=z.sq?1:z.g,two=[ok[0],ok[0]+g2];ans=`${two[0]} and ${two[1]}`;st.push(fin(`${iv('n')} = ${okT}, so the integers are <b class="wqd-ok">${ans}</b>`));q.text=txt;q.vals=two;q.answerText=ans;}
  else {ans=lab+' = '+okT+(unit?' '+unit:'');st.push(fin(`${lab==='width'?lab:iv(lab)} = <b class="wqd-ok">${okT}${unit?' '+unit:''}</b>`));q.vals=[ok[0]];q.answerText=ans;}
  var pa=k==='proj'?[-5,z.u,z.h0]:[A,B,C];
  st.push(vis(plot(pa[0],pa[1],pa[2],{v,y: k==='proj'?'h':'y',rej,lab: x=>z.dp?d2(x):nT(Math.round(x)),tp: k==='proj',tl: k==='proj'?d2(z.u/10)+', '+d2(z.h0+z.u*z.u/20):'',aria: 'Sketch of the parabola: roots '+rs.join(' and ')+'; the root '+rejT+' is rejected'})));
  q.v=v;q.text=txt;q.answerHtml='<span class="ws-m">'+ans.replace(/^(width|x|t) =/,(m0,w)=>(w==='width'?w:iv(w))+' =')+'</span>';q.html=`<span class="wqd-q wqd-word">${tag('w','problem')} <span class="wqd-qt">${txt}</span></span>`;
  q.steps=st;q.mode=z.dp?'dp2':'exact';q.rej=rej;q.rejWhy=`${rejT} solves the equation, but ${why.charAt(0).toLowerCase()+why.slice(1)}. Reject it and give the other value only.`;
  q.check=input=>checkRoots(q,input);q.diagnose=bad=>diagRoots(q,bad);
  q.one=k==='con'?'Give both integers.':'';
  return q;
}

// ── levels ──
const T=(w,mk)=>({w,make: mk}),nz=(r,lo,hi)=>r.sign(.5)*r.int(lo,hi),two=(r,lo,hi)=>{var a=nz(r,lo,hi),b;do b=nz(r,lo,hi);while(b===a||b===-a);return [a,b];};
const TRI=[[3,4,5],[6,8,10],[5,12,13],[8,15,17],[7,24,25],[20,21,29],[9,12,15],[12,16,20],[15,20,25]];
var levels={
  bronze: {label: 'Bronze',templates: [
    T(6,r=>{var [m,n]=two(r,1,9);return {k: 'fac',f1: [1,-m],f2: [1,-n]};}),
    T(2,r=>{var n=r.int(1,12);return {k: 'fac',f1: [1,n],f2: [1,-n]};}),
    T(2,r=>({k: 'fac',f1: [1,0],f2: [1,nz(r,1,12)]})),
    T(2,r=>({k: 'sq',a: r.pick([1,2,3,4,5,2,3]),r: r.int(2,9)}))
  ]},
  silver: {label: 'Silver',templates: [
    T(4,r=>{var p=r.int(2,5),a=nz(r,1,7),b=nz(r,1,7);return r()<.5?{k: 'fac',f1: [p,a],f2: [1,b]}:{k: 'fac',f1: [1,b],f2: [p,a]};}),
    T(1,r=>{var p=r.int(2,3),s=r.int(2,3);return {k: 'fac',f1: [p,nz(r,1,5)],f2: [s,nz(r,1,5)]};}),
    T(1,r=>{var p=r.int(2,5),n=r.int(1,9);return {k: 'fac',f1: [p,n],f2: [p,-n]};}),
    T(4,r=>({k: 'form',a: r.int(1,4),b: nz(r,1,9),c: nz(r,1,9),ex: false})),
    T(1,r=>({k: 'form',a: r.int(2,6),b: nz(r,1,11),c: nz(r,1,12),ex: true})),
    T(3,r=>{var [m,n]=two(r,1,9);return {k: 'rr',f1: [1,-m],f2: [1,-n],s: r.int(0,3),m: nz(r,1,6)};}),
    T(1,r=>{var p=r.int(2,3);return {k: 'rr',f1: [p,nz(r,1,5)],f2: [1,nz(r,1,6)],s: r.int(0,2)};})
  ]},
  gold: {label: 'Gold',templates: [
    T(3,r=>({k: 'ctsf',b: 2*nz(r,1,7),c: nz(r,1,15)})),
    T(3,r=>{var a=r.pick([1,1,1,2,3,-1,-2]);return {k: 'tp',a,b: a===1?nz(r,1,9):2*a*nz(r,1,4),c: nz(r,1,12)};}),
    T(3,r=>({k: 'ctss',m: nz(r,1,6),c: nz(r,1,12)})),
    T(3,r=>{var t=r.int(0,2),a=r.int(1,4)*r.sign(.2);
      if(t===1){var p=r.int(1,3),qv=nz(r,1,5),s=r.sign(.25);return {k: 'disc',a: s*p*p,b: s*2*p*qv,c: s*qv*qv};}
      return {k: 'disc',a,b: nz(r,1,9),c: nz(r,1,9),want: t};}),
    T(2,r=>{var d=r.int(1,9);return r()<.75?{k: 'area',d,A: (w=>w*(w+d))(r.int(2,14))}:{k: 'area',d,A: r.int(12,90),dp: 1};}),
    T(1,r=>({k: 'tri',t: r.pick(TRI)})),
    T(2,r=>{var x=r.int(0,2);return x===2?{k: 'con',n: r.int(3,14),sq: 1}:{k: 'con',n: x?2*r.int(2,9):r.int(4,16),g: x?2:1};}),
    T(2,r=>{if(r()<.65){var T0=r.int(2,6),s=r.int(1,T0-1);return {k: 'proj',h0: 5*T0*s,u: 5*(T0-s)};}return {k: 'proj',h0: r.int(10,60),u: r.int(4,22),dp: 1};})
  ]}
};

L.register({
  id: 'quadratics',
  title: 'Quadratic equations',
  equation: true,
  instruction: {bronze: 'Solve each equation. Give both solutions.',
    silver: 'Solve each equation using the method on its coloured tag. Give both solutions, rounded to 2 decimal places only where the tag says 2 d.p.',
    gold: 'Answer each question. Give exact answers where asked, and check that every answer makes sense.'},
  tip: 'Give both solutions, for example <kbd>x = 2 or x = -5</kbd> or <kbd>2, -5</kbd>. Fractions like <kbd>3/2</kbd> are fine. For a square root type <kbd>sqrt</kbd> or √, and <kbd>+-</kbd> for ±, for example <kbd>-3 +- 2sqrt3</kbd>. A turning point is <kbd>(-3, -4)</kbd>; a completed square is <kbd>(x+3)^2 - 4</kbd>.',
  levels,util: {plot,grid,readVals,num,surd},
  make: (z,level)=>{
    var q=make(z);if(!q) return null;
    if(z.k==='disc'&&z.want!=null&&q.n!==z.want) return null;
    if(/NaN|undefined|Infinity/.test(q.text+q.html+q.answerHtml)) return null;
    return q;
  }
});
})();
