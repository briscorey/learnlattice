/* Skill (Algebra, Grades 7–9): straight-line graphs. Bronze reading coordinates, tables of values, "is the point on
 the line?"; silver the gradient from a graph and from two points, reading and writing y = mx + c; gold the equation
 through two points, parallel lines, the gradient of 2y = 6x + 4. Every grid is drawn to scale (SVG, aria-hidden, with
 a text equivalent in the question); worked solutions draw the across (orange) and up (blue) of the gradient
 triangle. Tests: tests/worksheets-straight-line-graphs.test.js */
(()=>{
'use strict';
var L=typeof module!=='undefined'&&module.exports?require('./engine.js'):window.LLWS;
const M=L.MINUS,fr=L.frac,F=fr.F,ab=Math.abs;
const n=x=>(x<0?M:'')+ab(x),br=x=>x<0?'('+n(x)+')':n(x),P=(x,y)=>`(${n(x)}, ${n(y)})`;
const ft=a=>fr.text(F(a)),fh=a=>(a=F(a),a[1]>1?`${a[0]<0?M:''}<span class="wsl-f"><i>${ab(a[0])}</i><i>${a[1]}</i></span>`:ft(a));
const I=s=>s.replace(/(^|[^a-z])([xy])(?![a-z])/g,'$1<i>$2</i>');
// y = mx + c (m, c fractions); the x term first, or the number first when nf
function eqT(m,c,nf,H){
  m=F(m);c=F(c);var f=H?fh:ft,u=m[1]===1&&ab(m[0])===1,xt=(m[0]<0?M:'')+(u?'':f(fr.abs(m)))+'x',ct=f(fr.abs(c));
  if(!m[0]) return 'y = '+f(c);
  if(!c[0]) return 'y = '+xt;
  return nf?`y = ${c[0]<0?M:''}${ct} ${m[0]<0?M:'+'} ${xt.replace(M,'')}`:`y = ${xt} ${c[0]<0?M:'+'} ${ct}`;
}
const eqH=(m,c,nf)=>I(eqT(m,c,nf,1));
const row=(c,lab,h)=>({k:'sl',html:`<span class="wsl-row wsl-r${c}"><span class="wsl-chip">${lab}</span><span class="ws-m wsl-line">${h}</span></span>`});
const vis=h=>({k:'sl',html:`<div class="wsl-row wsl-vis">${h}</div>`});
/* a grid from −r to r on both axes, drawn to scale. P: points [x, y, label, class]; Ls: lines [m, c, class] clipped
 to the grid; T: a gradient triangle [x1, y1, x2, y2] (across orange, then up or down blue); W: a walk from the origin */
function grid(r,Pt,Ls,T,W){
  var s=r>6?13:17,p=15,Z=2*r*s+2*p,X=x=>+(p+(x+r)*s).toFixed(1),Y=y=>+(p+(r-y)*s).toFixed(1),o='',i,e=r>6?2:1;
  for(i=-r;i<=r;i++) o+=`<line class="wsl-gl" x1="${X(i)}" x2="${X(i)}" y1="${Y(r)}" y2="${Y(-r)}"/><line class="wsl-gl" x1="${X(-r)}" x2="${X(r)}" y1="${Y(i)}" y2="${Y(i)}"/>`;
  o+=`<line class="wsl-ax" x1="${X(-r)-6}" x2="${X(r)+8}" y1="${Y(0)}" y2="${Y(0)}"/><line class="wsl-ax" x1="${X(0)}" x2="${X(0)}" y1="${Y(-r)+6}" y2="${Y(r)-8}"/>`+
    `<text class="wsl-al" x="${X(r)+9}" y="${Y(0)-4}">x</text><text class="wsl-al" x="${X(0)+5}" y="${Y(r)-4}">y</text>`;
  for(i=-r;i<=r;i++) if(i&&i%e===0) o+=`<text class="wsl-nx" x="${X(i)}" y="${Y(0)+10}">${n(i)}</text><text class="wsl-ny" x="${X(0)-3}" y="${Y(i)+3}">${n(i)}</text>`;
  o+=`<text class="wsl-n0" x="${X(0)-3}" y="${Y(0)+10}">0</text>`;
  (Ls||[]).forEach(l=>{var m=fr.val(F(l[0])),c=fr.val(F(l[1])),q=[];
    [[-r,-r*m+c],[r,r*m+c],[(-r-c)/m,-r],[(r-c)/m,r]].forEach(a=>{if(isFinite(a[0])&&ab(a[0])<=r+1e-9&&ab(a[1])<=r+1e-9&&!q.some(b=>ab(b[0]-a[0])<1e-9)) q.push(a);});
    q.sort((a,b)=>a[0]-b[0]);if(q.length>1) o+=`<line class="wsl-ln wsl-${l[2]||'l'}" x1="${X(q[0][0])}" y1="${Y(q[0][1])}" x2="${X(q[q.length-1][0])}" y2="${Y(q[q.length-1][1])}"/>`;});
  if(T) o+=`<path class="wsl-run" d="M${X(T[0])} ${Y(T[1])}H${X(T[2])}"/><path class="wsl-rise" d="M${X(T[2])} ${Y(T[1])}V${Y(T[3])}"/>`+
    `<text class="wsl-tr" x="${(X(T[0])+X(T[2]))/2}" y="${Y(T[1])+(T[3]>T[1]?12:-5)}">${T[2]>T[0]?'+':M}${ab(T[2]-T[0])}</text><text class="wsl-tu" x="${X(T[2])+(T[2]>T[0]?5:-5)}" y="${(Y(T[1])+Y(T[3]))/2+4}" style="text-anchor:${T[2]>T[0]?'start':'end'}">${T[3]>T[1]?'+':M}${ab(T[3]-T[1])}</text>`;
  if(W) o+=`<path class="wsl-run" d="M${X(0)} ${Y(0)}H${X(W[0])}"/><path class="wsl-rise" d="M${X(W[0])} ${Y(0)}V${Y(W[1])}"/>`;
  (Pt||[]).forEach(a=>{o+=`<circle class="wsl-pt wsl-${a[3]||'p'}" cx="${X(a[0])}" cy="${Y(a[1])}" r="4"/>`+(a[2]?`<text class="wsl-pl wsl-${a[3]||'p'}" x="${X(a[0])+6}" y="${Y(a[1])-6}">${a[2]}</text>`:'');});
  return `<svg class="wsl-g" viewBox="0 0 ${Z} ${Z}" style="--w:${Z}px" aria-hidden="true">${o}</svg>`;
}
const fits=(r,...v)=>v.every(x=>ab(x)<=r),rOf=(...v)=>Math.max(5,...v.map(ab)),sr=t=>`<span class="wsl-sr">(${t})</span>`;
const way=(d,a,b)=>`${ab(d)} ${d<0?a:b}`;
function make(z){
  var k=z.k,A,ans,txt,h='',st=[],q={k},T0='';
  const fin=x=>st.push({k:'sl',html:`<span class="wsl-row wsl-fin"><span class="ws-m">${x}</span></span>`});
  // gradient working from (x1, y1) to (x2, y2)
  const grad=(x1,y1,x2,y2,g)=>{var dx=x2-x1,dy=y2-y1,m=F(dy,dx);
    if(g){st.push(row('a','across',`from ${P(x1,y1)} go ${way(dx,'left','right')}: change in x = ${n(dx)}`),row('u',dy<0?'down':'up',`then ${way(dy,'down','up')} to ${P(x2,y2)}: change in y = ${n(dy)}`));}
    else st.push(row('u','change in y',`${n(y2)} − ${br(y1)} = ${n(dy)}`),row('a','change in x',`${n(x2)} − ${br(x1)} = ${n(dx)}`));
    st.push(row('m','gradient',`change in y ÷ change in x = ${n(dy)} ÷ ${br(dx)} = ${fh(m)}`+(m[0]<0?' <small>(the line goes down from left to right)</small>':'')));
    var r=rOf(x1,y1,x2,y2);if(r<=8) st.push(vis(grid(r,[[x1,y1,'','a'],[x2,y2,'','b']],[[m,fr.sub(F(y1),fr.mul(m,F(x1)))]],[x1,y1,x2,y2])));
    return m;};
  const findC=(m,x,y)=>{var c=y-m*x;st.push(row('c','find c',`put ${P(x,y)} into y = ${m===1?'':m===-1?M:n(m)}x + c: ${n(y)} = ${n(m)} × ${br(x)} + c = ${n(m*x)} + c`),row('c','c',`c = ${n(y)} − ${br(m*x)} = ${n(c)}`));return c;};
  if(k==='co'){
    var x=z.x,y=z.y,nm='ABCDEFGHKMNPQRST'[z.l%16];A=[x,y];ans='pt';q.x=x;q.y=y;
    txt=`Write the coordinates of point ${nm}.`;T0=`On the grid, ${nm} is ${x?way(x,'left','right'):'0 across'} and ${y?way(y,'down','up'):'0 up'} from the origin`;h=grid(5,[[x,y,nm]]);
    st.push(row('a','across',x?`${nm} is ${way(x,'left','right')} of the origin, so x = ${n(x)}`:`${nm} is on the y-axis, so x = 0`),row('u','up/down',y?`then ${way(y,'down','up')}, so y = ${n(y)}`:`${nm} is on the x-axis, so y = 0`),
      vis(grid(5,[[x,y,nm]],0,0,[x,y])));fin(`${nm} = ${P(x,y)} <small>(across first, then up or down)</small>`);
  } else if(k==='tb'){
    var m=z.m,c=z.c,xs=[0,1,2,3,4].map(i=>z.x0+i),ys=xs.map(x=>m*x+c);A=ys.slice(1);ans='list';Object.assign(q,{m,c,xs,ys});
    txt=`Complete the table of values for ${eqT(m,c)}. x: ${xs.map(n).join(', ')}. y: ${n(ys[0])}, ?, ?, ?, ?`;
    h=`<span class="ws-m wsl-q">Complete the table of values for ${eqH(m,c)}.</span><table class="wsl-tab"><tr><th><i>x</i></th>${xs.map(v=>`<td>${n(v)}</td>`).join('')}</tr><tr><th><i>y</i></th><td>${n(ys[0])}</td>${'<td class="wsl-gap"></td>'.repeat(4)}</tr></table>`;
    st.push(row('r','rule',`${eqH(m,c)}: multiply x by ${n(m)}, then ${c<0?'take away '+ab(c):'add '+c}`));
    xs.slice(1).forEach((x,i)=>st.push(row('y',`x = ${n(x)}`,`${n(m)} × ${br(x)} ${c<0?M:'+'} ${ab(c)} = ${n(m*x)} ${c<0?M:'+'} ${ab(c)} = <b class="wsl-v">${n(ys[i+1])}</b>`)));
    var r0=rOf(...xs,...ys);if(r0<=8) st.push(vis(grid(r0,xs.map((x,i)=>[x,ys[i],'',i?'a':'b']),[[m,c]])));
    fin(`y = ${A.map(n).join(', ')}`);
  } else if(k==='on'){
    var m1=z.m,c1=z.c,px=z.x,py=m1*px+c1+z.d,yy=m1*px+c1;A=z.d?'No':'Yes';ans='yn';Object.assign(q,{m:m1,c:c1,px,py,yy});
    txt=`Is the point ${P(px,py)} on the line ${eqT(m1,c1)}? Answer yes or no.`;
    st.push(row('y','put in x',`x = ${n(px)}: y = ${n(m1)} × ${br(px)} ${c1<0?M:'+'} ${ab(c1)} = ${n(yy)}`),
      row(z.d?'n':'c','compare',z.d?`the line has y = ${n(yy)} at x = ${n(px)}, but the point has y = ${n(py)}`:`the point has y = ${n(py)} too`));
    var r1=rOf(px,py,yy);if(r1<=8) st.push(vis(grid(r1,[[px,py,'',z.d?'n':'b']],[[m1,c1]])));
    fin(z.d?`No: ${P(px,py)} is not on the line`:`Yes: ${P(px,py)} is on the line`);
  } else if(k==='gg'||k==='gp'){
    var x1=z.x1,y1=z.y1,x2=x1+z.dx,y2=y1+z.dy;Object.assign(q,{x1,y1,x2,y2});ans='num';
    if(k==='gg'){var mm=F(z.dy,z.dx),cc=fr.sub(F(y1),fr.mul(mm,F(x1)));txt='Find the gradient of the line drawn on the grid.';
      T0=`The line passes through the marked points ${P(x1,y1)} and ${P(x2,y2)}`;h=grid(6,[[x1,y1,'','a'],[x2,y2,'','b']],[[mm,cc]]);
      st.push(row('p','two points',`pick two points where the line crosses grid corners: ${P(x1,y1)} and ${P(x2,y2)}`));}
    else txt=`Find the gradient of the line through ${P(x1,y1)} and ${P(x2,y2)}.`;
    A=grad(x1,y1,x2,y2,k==='gg');fin(`gradient = ${fh(A)}`);
  } else if(k==='rd'){
    var m2=z.m,c2=z.c;Object.assign(q,{m:m2,c:c2,ask:z.ask,nf:z.nf});
    var e=eqT(m2,c2,z.nf);
    if(z.ask==='m'){A=F(m2);ans='num';txt=`What is the gradient of the line ${e}?`;}else{A=[0,c2];ans='pt';txt=`Where does the line ${e} cross the y-axis? Give the coordinates.`;}
    if(z.nf) st.push(row('r','reorder',`${eqH(m2,c2,1)} is the same line as ${eqH(m2,c2)}`));
    st.push(row('m','m',`the number in front of x is the gradient: m = ${n(m2)}`),row('c','c',`the number on its own is c = ${n(c2)}: the line crosses the y-axis at ${P(0,c2)}`));
    if(fits(6,c2)) st.push(vis(grid(6,[[0,c2,'','c']],[[m2,c2]])));
    fin(z.ask==='m'?`gradient = ${n(m2)}`:`(0, ${n(c2)})`);
  } else if(k==='wr'){
    var m3=z.m,c3=z.c;A=[F(m3),F(c3)];ans='eq';Object.assign(q,{m:m3,c:c3,g:z.g});
    if(z.g){var x3=z.x;txt='Write the equation of the straight line drawn on the grid.';
      T0=`The line passes through the marked points ${P(0,c3)} and ${P(x3,m3*x3+c3)}`;h=grid(6,[[0,c3,'','c'],[x3,m3*x3+c3,'','b']],[[m3,c3]]);
      st.push(row('c','c',`the line crosses the y-axis at ${P(0,c3)}, so c = ${n(c3)}`));grad(0,c3,x3,m3*x3+c3,1);}
    else{txt=`Write the equation of the line with gradient ${n(m3)} that crosses the y-axis at ${P(0,c3)}.`;
      st.push(row('m','m',`gradient m = ${n(m3)}`),row('c','c',`it crosses the y-axis at ${P(0,c3)}, so c = ${n(c3)}`));}
    st.push(row('r','y = mx + c',`put m = ${n(m3)} and c = ${n(c3)} into y = mx + c`));fin(eqH(m3,c3));
  } else if(k==='tp'){
    var m4=z.m,c4=z.c,xa=z.x1,xb=z.x2,ya=m4*xa+c4,yb=m4*xb+c4;A=[F(m4),F(c4)];ans='eq';Object.assign(q,{m:m4,c:c4,x1:xa,y1:ya,x2:xb,y2:yb});
    txt=`Find the equation of the straight line through ${P(xa,ya)} and ${P(xb,yb)}.`;
    grad(xa,ya,xb,yb,0);findC(m4,xa,ya);
    st.push(row('k','check',`the other point: ${n(m4)} × ${br(xb)} ${c4<0?M:'+'} ${ab(c4)} = ${n(yb)} ✓`));fin(eqH(m4,c4));
  } else if(k==='pl'){
    var m5=z.m,c0=z.c0,c5=z.c,xp=z.x,yp=m5*xp+c5;A=[F(m5),F(c5)];ans='eq';Object.assign(q,{m:m5,c0,c:c5,px:xp,py:yp});
    txt=`Find the equation of the line parallel to ${eqT(m5,c0)} that passes through ${P(xp,yp)}.`;
    st.push(row('m','parallel',`parallel lines have the same gradient: m = ${n(m5)}`));findC(m5,xp,yp);
    if(fits(7,c0,c5,xp,yp)) st.push(vis(grid(7,[[xp,yp,'','b']],[[m5,c0,'o'],[m5,c5]])));
    fin(eqH(m5,c5));
  } else if(k==='ra'){
    var a=z.a,b=z.b,c6=z.c;A=F(z.f?-b:b,a);ans='num';Object.assign(q,{a,b,c:c6,f:z.f});
    var bx=(b<0?M:'')+(ab(b)===1?'':ab(b))+'x',ay=(a===1?'':a)+'y';
    txt=z.f?`What is the gradient of the line ${bx} + ${ay} = ${n(c6)}?`:`What is the gradient of the line ${ay} = ${bx} ${c6<0?M:'+'} ${ab(c6)}?`;
    if(z.f) st.push(row('r','move x',`${b<0?'add '+bx.replace(M,'')+' to':'take '+bx+' from'} both sides: ${ay} = ${(b<0?'':M)+(ab(b)===1?'':ab(b))}x ${c6<0?M:'+'} ${ab(c6)}`));
    if(a>1) st.push(row('r','÷ '+a,`divide every term by ${a} so y is on its own: ${eqH(A,F(c6,a))}`));
    st.push(row('m','m',`the number in front of x: gradient = ${fh(A)}`));fin(`gradient = ${fh(A)}`);
  }
  if(!txt||A==null) return null;
  var at=ans==='pt'?P(A[0],A[1]):ans==='num'?ft(A):ans==='list'?A.map(n).join(', '):ans==='yn'?A:eqT(A[0],A[1]);
  var ah=ans==='num'?fh(A):ans==='eq'?eqH(A[0],A[1]):at;
  Object.assign(q,{answer:A,ans,text:txt+(T0?` (${T0}.)`:''),steps:st,answerText:at,html:h&&/^<span class="ws-m/.test(h)?h:`<span class="ws-m wsl-q">${I(txt)}</span>${T0?sr(T0+'.'):''}${h}`,answerHtml:`<span class="ws-m wsl-a">${ah}</span>`});
  q.check=s=>check(q,s);
  return q;
}
// ── reading answers ──
const no=(kind,feedback)=>({correct:false,kind,feedback}),YES={correct:true,feedback:'Correct!'};
const norm=s=>String(s==null?'':s).toLowerCase().replace(/[−–—﹣－]/g,'-').replace(/[×·]/g,'*').trim();
function readPt(s){var m=norm(s).replace(/\s+/g,'').replace(/^[a-z]=?(?=\()/,'').replace(/x=/,'').replace(/y=/,'').match(/^\(?([+-]?\d+)[,;]([+-]?\d+)\)?$/);return m?[+m[1],+m[2]]:null;}
function readEq(s){
  s=norm(s).replace(/\s+/g,'').replace(/\+-|-\+/g,'-').replace(/--/g,'+');
  var p=s.split('=');if(p.length!==2) return {err:'Write the whole equation, starting y = …'};
  var e=p[0]==='y'?p[1]:p[1]==='y'?p[0]:null;if(e==null) return {err:'Write it with y on its own on one side: y = …'};
  var t=e.match(/[+-]?[^+-]+/g),m=F(0),c=F(0),g;if(!t||t.join('')!==e) return {err:'I can’t read that. Try something like y = 3x − 2.'};
  for(var i=0;i<t.length;i++){var u=t[i],sg=u[0]==='-'?-1:1;u=u.replace(/^[+-]/,'').replace(/[()]/g,'');
    var v=u.match(/^(\d+(?:\.\d+)?)?(?:\/(\d+))?\*?(x)?(?:\/(\d+))?$/);if(!v||!v[1]&&!v[3]||v[4]&&!v[3]||v[2]&&!v[1]) return {err:'Use numbers and x only, like y = 3x − 2 or y = 1/2x + 4.'};
    g=v[1]?v[1].split('.'):['1'];var k=F(sg*+(g.join('')),Math.pow(10,(g[1]||'').length)*(+v[2]||1)*(+v[4]||1));if(v[3]) m=fr.add(m,k);else c=fr.add(c,k);}
  return {m,c};
}
const same=(a,b)=>fr.eq(F(a),F(b));
function check(q,s0){
  var s=norm(s0),A=q.answer;if(!s) return no('parse','Type your answer first.');
  if(q.ans==='yn'){var y=/^(yes|true)\b/.test(s)||s==='y',nn=/^(no|false)\b/.test(s)||s==='n';if(!y&&!nn) return no('parse','Answer yes or no.');
    return (y?'Yes':'No')===A?YES:no('wrong',`Put x = ${n(q.px)} into ${eqT(q.m,q.c)} and compare the answer with the point’s y-coordinate, ${n(q.py)}.`);}
  if(q.ans==='pt'){var p=readPt(s);if(!p) return no('parse',q.k==='rd'?'Give the coordinates, like (0, 4).':'Write the coordinates in brackets, like (3, −2).');
    if(p[0]===A[0]&&p[1]===A[1]) return YES;
    if(q.k==='rd') return p[0]===A[1]&&!p[1]?no('wrong','On the y-axis x = 0, so the point is (0, …).'):p[1]===q.m&&!p[0]?no('wrong','That is the gradient. The number on its own tells you where the line crosses the y-axis.'):no('wrong','Look for the number on its own in y = mx + c.');
    if(p[0]===A[1]&&p[1]===A[0]) return no('wrong','Coordinates go (x, y): across first, then up or down. You have them the wrong way round.');
    if(ab(p[0])===ab(A[0])&&ab(p[1])===ab(A[1])) return no('wrong','Check the signs: left of the y-axis x is negative, below the x-axis y is negative.');
    return no('wrong','Count the squares from the origin (0, 0): across for x, then up or down for y.');}
  if(q.ans==='list'){
    var v=s.replace(/^y\s*=?/,'').split(/[,;\s]+/).filter(x=>x).map(x=>L.readNumber(x));if(!v.length||v.some(r=>r.err)) return no('parse','Write the four missing y values in order, separated by commas, like 5, 7, 9, 11.');
    if(v.length!==4) return no('parse',`There are 4 gaps: give 4 values, in order${v.length===5?' (the first y is already filled in)':''}.`);
    var w=v.map(r=>fr.val(r.n)),bad=A.findIndex((x,i)=>w[i]!==x);if(bad<0) return YES;
    var xs=q.xs.slice(1),m=q.m,c=q.c,x=xs[bad];
    if(w.every((y,i)=>y===m*(xs[i]+c))) return no('wrong',`Multiply first, then ${c<0?'take away':'add'}: y = ${n(m)} × x ${c<0?M:'+'} ${ab(c)}.`);
    if(x<0&&w[bad]===m*-x+c) return no('wrong',`x is negative at x = ${n(x)}: ${n(m)} × (${n(x)}) is ${n(m*x)}.`);
    return no('wrong',`Check the value at x = ${n(x)}: work out ${n(m)} × ${br(x)} first, then ${c<0?'take away '+ab(c):'add '+c}.`);}
  if(q.ans==='num'){var r=L.readNumber(s.replace(/^(m|gradient)\s*=\s*/,''));return L.checkNumber(A,r,x=>diagN(q,x));}
  var e=readEq(s);if(e.err) return no('parse',e.err);
  if(same(e.m,A[0])&&same(e.c,A[1])) return YES;
  return no('wrong',diagE(q,e.m,e.c));
}
function diagN(q,x){
  var A=q.answer;
  if(q.k==='ra'){if(same(x,q.f?-q.b:q.b)) return `Divide every term by ${q.a} first, so that y is on its own.`;if(same(x,fr.neg(A))) return `Move the x term to the other side first: it changes sign.`;
    if(same(x,F(q.c,q.a))) return 'That is where the line crosses the y-axis. The gradient is the number in front of x.';return 'Rearrange to y = mx + c, then read the number in front of x.';}
  if(q.k==='rd') return same(x,q.c)?'That is where the line crosses the y-axis. The gradient is the number in front of x.':same(x,-q.m)?`Keep the sign in front of the x term: it belongs to the gradient.`:'The gradient is the number in front of x.';
  if(A[0]&&same(x,F(A[1],A[0]))) return 'Gradient = change in y ÷ change in x (up ÷ across), not across ÷ up.';
  if(same(x,fr.neg(A))) return q.k==='gg'?`The line goes ${A[0]<0?'down':'up'} from left to right, so its gradient is ${A[0]<0?'negative':'positive'}.`:'Check the signs: subtract the coordinates in the same order, y₂ − y₁ and x₂ − x₁.';
  if(q.k==='gp'&&same(x,q.y2-q.y1)) return 'That is the change in y. Divide it by the change in x.';
  return 'Gradient = change in y ÷ change in x. Count the change in each carefully.';
}
function diagE(q,m,c){
  var A=q.answer,M0=A[0],C0=A[1];
  if(same(m,C0)&&same(c,M0)) return 'The gradient multiplies x and the number on its own is where the line crosses the y-axis. You have swapped them.';
  if(same(m,M0)) return q.k==='pl'&&same(c,q.c0)?`Parallel lines have the same gradient but cross the y-axis in different places. Put ${P(q.px,q.py)} into y = ${n(q.m)}x + c to find the new c.`:
    q.k==='tp'?'The gradient is right. Now put one of the points into y = mx + c to find c.':q.k==='pl'?`Right gradient. Put ${P(q.px,q.py)} into y = ${n(q.m)}x + c to find c.`:'The gradient is right. Check where the line crosses the y-axis: that is c.';
  if(q.k==='pl') return `Parallel lines have the same gradient: here ${n(q.m)}.`;
  if(same(m,F(M0[1],M0[0]))) return 'Gradient = change in y ÷ change in x (up ÷ across), not across ÷ up.';
  if(same(m,fr.neg(M0))) return 'Check the sign of the gradient: does the line go up or down from left to right?';
  return same(c,C0)?'Right value of c. Now check the gradient: change in y ÷ change in x.':'Find the gradient first (change in y ÷ change in x), then put a point into y = mx + c to find c.';
}
// ── levels ──
const W=(w,mk)=>({w,make:mk}),nz=(r,lo,hi)=>{var v=r.int(lo,hi);return v||hi;};
var levels={
  bronze:{label:'Bronze',templates:[
    W(3,r=>{var x=r.int(-5,5),y=r.int(-5,5);return x||y?{k:'co',x,y,l:r.int(0,15)}:null;}),
    W(3,r=>({k:'tb',m:r()<0.75?r.int(2,4):-r.int(1,3),c:nz(r,-5,5),x0:r.int(-2,0)})),
    W(2,r=>({k:'on',m:nz(r,-3,4),c:nz(r,-5,5),x:r.int(-3,4),d:r()<0.5?0:r.pick([-2,-1,1,2])}))
  ]},
  silver:{label:'Silver',templates:[
    W(2,r=>{var dx=r.int(1,4),dy=nz(r,-6,6),x1=r.int(-6,6-dx),y1=r.int(-6,6);return fits(6,y1+dy)?{k:'gg',x1,y1,dx,dy}:null;}),
    W(2,r=>{var x1=r.int(-8,8),y1=r.int(-8,8),dx=nz(r,-7,7),dy=nz(r,-9,9);return fits(9,x1+dx,y1+dy)?{k:'gp',x1,y1,dx,dy}:null;}),
    W(2,r=>{var c=nz(r,-9,9);return {k:'rd',m:nz(r,-6,6),c,ask:r()<0.6?'m':'c',nf:r()<0.4};}),
    W(2,r=>{var g=r()<0.5,m=g?nz(r,-3,3):nz(r,-7,7),c=g?r.int(-4,4):r.int(-9,9),x=g?r.pick([-2,-1,1,2]):0;return g&&!fits(6,m*x+c)?null:{k:'wr',m,c,g,x};})
  ]},
  gold:{label:'Gold',templates:[
    W(3,r=>{var m=nz(r,-5,5),x1=nz(r,-4,5),x2=nz(r,-4,6);return x1<x2&&ab(m*x2)<40?{k:'tp',m,c:r.int(-9,9),x1,x2}:null;}),
    W(3,r=>{var c0=r.int(-6,6),c=r.int(-9,9);return c===c0?null:{k:'pl',m:nz(r,-5,5),c0,c,x:nz(r,-4,5)};}),
    W(2,r=>{var f=r()<0.5?1:0,a=f?r.int(1,5):r.int(2,6),b=nz(r,-12,12);return {k:'ra',a,b,c:nz(r,-12,12),f};}),
    W(1,r=>{var m=nz(r,-3,3),c=r.int(-4,4),x=r.pick([-2,-1,1,2]);return fits(6,m*x+c)&&m<0||r()<0.3&&fits(6,m*x+c)?{k:'wr',m,c,g:true,x}:null;})
  ]}
};
L.register({
  id:'straight-line-graphs',
  title:'Straight-line graphs',
  equation:true,
  tip:`Coordinates: <kbd>(3, -2)</kbd>. Gradients: <kbd>3</kbd>, <kbd>-2</kbd> or <kbd>3/2</kbd>. Equations: <kbd>y = 3x - 2</kbd>. Tables: <kbd>5, 7, 9, 11</kbd>.`,
  instruction:{bronze:'Coordinates go (x, y): across first, then up or down. For a table, put each x into the rule.',
    silver:'Gradient = change in y ÷ change in x. In y = mx + c, m is the gradient and c is where the line crosses the y-axis.',
    gold:'Find the gradient first, then put a point into y = mx + c to find c. Parallel lines have the same gradient.'},
  levels,util:{grid,eqT,readEq,readPt},
  make:z=>z&&make(z)
});
})();
