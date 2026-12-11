/* Skill (Geometry, Grades 6–8): angles. Bronze line, point, triangle, vertically opposite; silver isosceles,
 quadrilaterals, algebra; gold parallel lines with reasons, two steps, algebra. Diagrams (SVG, aria-hidden, described
 in words) are drawn with their true angles. Tests: tests/worksheets-angles.test.js */
(()=>{
'use strict';
var L=typeof module!=='undefined'&&module.exports?require('./engine.js'):window.LLWS;
const M=L.MINUS,RD=Math.PI/180,f1=v=>Math.round(v*10)/10,ab=Math.abs;
const P=(c,r,t)=>[f1(c[0]+r*Math.cos(t*RD)),f1(c[1]-r*Math.sin(t*RD))],pt=p=>p[0]+' '+p[1];
const dir=(a,b)=>(Math.atan2(a[1]-b[1],b[0]-a[0])/RD+360)%360; // screen points, maths angle
const ln=(a,b,c)=>`<line${c?` class="${c}"`:''} x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`;
const dg=v=>v+'°';
// an expression a·x + b as a label (a = 0: a number of degrees)
const ex=(a,b)=>!a?dg(b):(a===1?'':a)+'x'+(b?(b>0?' + ':' '+M+' ')+ab(b):'');
const exV=(e,x)=>e[0]*x+e[1];
/* angle marker at centre c, anticlockwise from t1 to t2 (maths degrees); a square for a known 90°. The label sits on
the bisector, far enough out to clear both arms; past cap (a polygon's short side) it goes outside the vertex. */
function mark(c,t1,t2,lab,cl,cap){
 var s=((t2-t1)%360+360)%360,m=t1+s/2,n=String(lab).length,r=s<40?28:s<75?21:16,hw=n*3.9+2,h,a,b,sq=ab(s-90)<.01&&cl!=='x';
 var lr=Math.max(r+10,...[t1,t2].map(t=>(hw*ab(Math.sin(t*RD))+7*ab(Math.cos(t*RD))+2)/Math.sin(Math.min(s,180)/2*RD)));
 const hit=q=>BX.some(v=>q[0]-hw<v[2]&&q[0]+hw>v[0]&&ab(q[1]-v[1])<16),out=-Math.hypot(hw,8)-6;
 if(lr>Math.min(cap,46)||cap&&hit(P(c,lr,m))) lr=out;
 if(sq){a=P(c,12,t1);b=P(c,12,t2);h=`<path class="wan-sq" d="M${pt(a)}L${pt(P(c,12*Math.SQRT2,m))}L${pt(b)}"/>`;}
 else{a=P(c,r,t1);b=P(c,r,t2);h=`<path d="M${pt(a)}A${r} ${r} 0 ${s>180?1:0} 0 ${pt(b)}"/>`;}
 var q=P(c,lr,m);if(lab!=='') BX.push([q[0]-hw,q[1],q[0]+hw]);
 return `<g class="wan-a wan-${cl}" data-c="${pt(c)}">${h}${lab!==''?`<text x="${q[0]}" y="${q[1]}">${lab}</text>`:''}</g>`;
}
var BX=[]; // label boxes drawn so far: the viewBox grows to hold them
function svg(w,h,b){
 var x0=Math.min(0,...BX.map(v=>v[0]-4)),y0=Math.min(0,...BX.map(v=>v[1]-9)),x1=Math.max(w,...BX.map(v=>v[2]+4)),y1=Math.max(h,...BX.map(v=>v[1]+9));BX=[];
 return `<svg class="wan-d" viewBox="${f1(x0)} ${f1(y0)} ${f1(x1-x0)} ${f1(y1-y0)}" style="--h:${Math.round(y1-y0)}" aria-hidden="true">${b}</svg>`;
}
// fit points (maths coords) into a w×h box with a margin, y flipped: returns screen points
function fit(ps,w,h,m){
 var xs=ps.map(p=>p[0]),ys=ps.map(p=>p[1]),x0=Math.min(...xs),y1=Math.max(...ys),s=Math.min((w-2*m)/(Math.max(...xs)-x0),(h-2*m)/(y1-Math.min(...ys)));
 var dx=(w-s*(Math.max(...xs)-x0))/2,dy=(h-s*(y1-Math.min(...ys)))/2;
 return ps.map(p=>[f1(dx+(p[0]-x0)*s),f1(dy+(y1-p[1])*s)]);
}
// a polygon from its interior angles (anticlockwise), side lengths l (l[0] = 1), turned by rot
function poly(A,l,rot){
 var p=[[0,0]],d=rot,v=[0,0];
 for(var i=0;i<A.length-1;i++){v=[v[0]+l[i]*Math.cos(d*RD),v[1]+l[i]*Math.sin(d*RD)];p.push(v);d+=180-A[i+1];}
 return p;
}
function quadL(A){ // side lengths that close a quadrilateral with angles A (or null)
 var u=[],d=0,i,l1;for(i=0;i<4;i++){u.push([Math.cos(d*RD),Math.sin(d*RD)]);d+=180-A[(i+1)%4];}
 for(l1=.7;l1<1.5;l1+=.1){
  var rx=-(u[0][0]+l1*u[1][0]),ry=-(u[0][1]+l1*u[1][1]),det=u[2][0]*u[3][1]-u[3][0]*u[2][1];
  if(ab(det)<1e-9) continue;
  var l2=(rx*u[3][1]-u[3][0]*ry)/det,l3=(u[2][0]*ry-rx*u[2][1])/det;
  if(l2>.6&&l3>.6&&l2<1.7&&l3<1.7) return [1,l1,l2,l3];
 }
 return null;
}
// polygon picture: vertices V (screen), labels lab[i] at vertex i, colour classes cls[i]; ticks: equal sides [[i,j],...]
function shape(V,lab,cls,ticks,W,H){
 var n=V.length,b=`<polygon class="wan-ln" points="${V.map(pt).join(' ')}"/>`;
 (ticks||[]).forEach(e=>{var a=V[e[0]],c=V[e[1]],m=[(a[0]+c[0])/2,(a[1]+c[1])/2],t=dir(a,c)+90;b+=ln(P(m,5,t),P(m,-5,t),'wan-tk');});
 const d=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
 V.forEach((v,i)=>{var u=V[(i+1)%n],w=V[(i+n-1)%n];if(lab[i]!=='') b+=mark(v,dir(v,u),dir(v,w),lab[i],cls[i],.62*Math.min(d(v,u),d(v,w)));});
 return svg(W,H,b);
}
// rays from c: boundaries t[0..k] (anticlockwise), labels between; base: draw a straight line through c (angles on a line)
function fan(c,t,lab,cls,R,base,W,H){
 var b='',k=lab.length;
 if(base) b+=ln(P(c,R+10,t[0]),P(c,R+10,t[0]+180),'wan-ln');
 t.forEach((a,i)=>{if(!base||i&&i<k) b+=ln(c,P(c,R,a),'wan-ln');});
 if(!base) b+=`<circle class="wan-dot" cx="${c[0]}" cy="${c[1]}" r="2.5"/>`;
 for(var i=0;i<k;i++) b+=mark(c,t[i],t[i+1],lab[i],cls[i]);
 return svg(W,H,b);
}
const POS=['above the line, right of the transversal','above the line, left of the transversal','below the line, left of the transversal','below the line, right of the transversal'];
const NM2={corr:'corresponding',alt:'alternate',coint:'co-interior'},REL={corr:'corresponding angles are equal',alt:'alternate angles are equal',coint:'co-interior angles add up to 180°',vo:'vertically opposite angles are equal',sl:'angles on a straight line add up to 180°'};
// how the angle at position i (top or bottom crossing) relates to position j at the other crossing
function rel(i,j,top){var a=top?i:j,b=top?j:i;return a===b?'corr':a===2&&b===0||a===3&&b===1?'alt':a===2&&b===1||a===3&&b===0?'coint':'';}
// two parallel lines and a transversal at angle t; marks: [[crossing 0 top/1 bottom, position, label, class]]
function par(t,mk){
 var h=Math.min(110,70+4*Math.max(0,...mk.map(m=>m[2].length-3))),W=250,H=h+80,y1=42,y2=y1+h,qx=f1(125-h/Math.tan(t*RD)/2),Q=[qx,y2],Pp=[f1(qx+h/Math.tan(t*RD)),y1],b='';
 [y1,y2].forEach(y=>{b+=ln([8,y],[W-8,y],'wan-ln')+`<path class="wan-ar" d="M${W-34} ${y-5}L${W-27} ${y}L${W-34} ${y+5}"/>`;});
 b+=ln(P(Pp,40,t),P(Q,40,t+180),'wan-ln');
 mk.forEach(m=>{var c=m[0]?Q:Pp,s=[0,t,180,180+t,360][m[1]];b+=mark(c,s,[t,180,180+t,360][m[1]],m[2],m[3]);});
 return svg(W,H,b);
}
const ang=(i,t)=>i%2?180-t:t; // the size of the angle at position i
function spread(r,n,tot,lo){ // n whole-number parts of tot, each at least lo
 for(var g=0;g<50;g++){var c=[0,tot];for(var i=1;i<n;i++) c.push(r.int(1,tot-1));c.sort((a,b)=>a-b);var p=c.slice(1).map((v,i)=>v-c[i]);if(p.every(v=>v>=lo)) return p;}
 return null;
}
const row=(c,lab,h)=>({k:'an',html:`<span class="wan-row wan-r${c}"><span class="wan-chip">${lab}</span><span class="ws-m wan-line">${h}</span></span>`});
const vis=h=>({k:'an',html:`<div class="wan-row wan-vis">${h}</div>`});
const NAME={line:'Angles on a straight line',point:'Angles around a point',tri:'Angles in a triangle',quad:'Angles in a quadrilateral'};
const SUM={line:180,point:360,tri:180,quad:360};
const join=l=>l.slice(0,-1).join(', ')+' and '+l[l.length-1];
const mg=l=>8+2*Math.max(...l.map(t=>t.length));
// diagram for line, point, tri, quad: labels lab, classes cl
function pic(q,lab,cl){
 var k=q.k,A=q.A;
 if(k==='line'||k==='point'){var t=[q.rot];A.forEach(a=>t.push(t[t.length-1]+a));
  return k==='line'?fan([110,92],t,lab,cl,78,1,220,104):fan([90,88],t,lab,cl,70,0,180,176);}
 if(k==='quad') return shape(fit(poly(A,q.l,q.rot),190,150,mg(lab)),lab,cl,0,190,150);
 var o=(A.indexOf(Math.max(...A))+1)%3,R=a=>a.slice(o).concat(a.slice(0,o));A=R(A);
 return shape(fit(poly(A,[1,Math.sin(A[0]*RD)/Math.sin(A[2]*RD)],q.rot),220,140,mg(lab)),R(lab),R(cl),q.tk&&q.tk.map(e=>e.map(i=>(i-o+3)%3)),220,140);
}
function make(z){
 var q=Object.assign({},z),k=z.k,st=[],x,txt,ask='Find x.',A,lab,cl,ans,rs='';
 const fin=(h)=>st.push({k:'an',f:'fin',html:`<span class="wan-row wan-fin"><span class="ws-m">${h}</span></span>`});
 if(/^(line|point|tri|quad)$/.test(k)&&!z.E){
  A=z.A;x=A[z.xi];var K=A.reduce((s,v)=>s+v,0)-x,S=SUM[k],kn=A.filter((v,i)=>i!==z.xi);
  lab=A.map((v,i)=>i===z.xi?'x':dg(v));cl=A.map((v,i)=>i===z.xi?'x':'g');
  txt=`${NAME[k]}: ${join(lab)}.`;Object.assign(q,{S,K});
  st.push(row('f','fact',`${NAME[k].toLowerCase()} add up to ${S}°`));
  if(kn.length>1) st.push(row('c','add',`${kn.map(dg).join(' + ')} = ${dg(K)}`));
  st.push(row('c','take away',`x = ${S}° ${M} ${dg(K)} = ${dg(x)}`));
  q.svg=pic(q,lab,cl);q.sol=pic(q,A.map((v,i)=>i===z.xi?'x = '+dg(v):dg(v)),cl);
 } else if(k==='vert'){
  var a=z.a,s=z.xs,t=[z.rot,z.rot+a,z.rot+180,z.rot+180+a];x=s%2?180-a:a;
  const pv=lb=>{var c=[100,66],b=ln(P(c,92,t[0]),P(c,92,t[2]),'wan-ln')+ln(P(c,92,t[1]),P(c,92,t[3]),'wan-ln');
   return svg(200,132,b+mark(c,t[0],t[1],dg(a),'g')+mark(c,t[s],s===3?t[0]+360:t[s+1],lb,'x'));};
  txt=`Two straight lines cross. x is ${s===2?'vertically opposite':'next to'} ${dg(a)}.`;
  st.push(s===2?row('f','fact',REL.vo):row('f','fact',`x and ${dg(a)} are on a straight line: ${REL.sl}`));
  st.push(row('c','so',s===2?`x = ${dg(a)}`:`x = 180° ${M} ${dg(a)} = ${dg(x)}`));
  q.svg=pv('x');q.sol=pv('x = '+dg(x));Object.assign(q,{S:180,K:a});
 } else if(k==='iso'){
  var B=z.b,T=180-2*B,ap=z.apex,i=z.iso;A=[0,0,0];A[i]=T;A[(i+1)%3]=B;A[(i+2)%3]=B;q.A=A;q.l=null;
  x=ap?B:T;var gi=ap?i:(i+1)%3,xi=ap?(i+1)%3:i;
  lab=['','',''];cl=['g','g','g'];lab[gi]=dg(A[gi]);lab[xi]='x';cl[xi]='x';
  q.tk=[[i,(i+1)%3],[(i+2)%3,i]];
  txt=`An isosceles triangle: ${ap?`the angle between the equal sides is ${dg(T)}, and x is a base angle`:`each base angle is ${dg(B)}, and x is the angle between the equal sides`}.`;
  st.push(row('f','fact','the base angles of an isosceles triangle are equal; the angles add up to 180°'));
  if(ap) st.push(row('c','take away',`180° ${M} ${dg(T)} = ${dg(2*B)} for the two base angles`),row('c','halve',`x = ${dg(2*B)} ÷ 2 = ${dg(B)}`));
  else st.push(row('c','two base angles',`2 × ${dg(B)} = ${dg(2*B)}`),row('c','take away',`x = 180° ${M} ${dg(2*B)} = ${dg(T)}`));
  var Q2=Object.assign({},q,{k:'tri'});q.svg=pic(Q2,lab,cl);lab[xi]='x = '+dg(x);q.sol=pic(Q2,lab,cl);
  Object.assign(q,{T,B,ap});
 } else if(z.E){ // algebra: angles a·x + b on a line, around a point or in a triangle
  var E=z.E,X=z.x,S2=SUM[k],ca=E.reduce((s,e)=>s+e[0],0),cb=E.reduce((s,e)=>s+e[1],0);q.A=E.map(e=>exV(e,X));q.S=S2;
  lab=E.map(e=>ex(e[0],e[1]));cl=E.map(e=>e[0]?'x':'g');
  txt=`${NAME[k]}: ${join(lab)}.`;x=X;
  st.push(row('f','fact',`${NAME[k].toLowerCase()} add up to ${S2}°`),row('e','equation',`${lab.map(l=>l.replace('°','')).join(' + ')} = ${S2}`),
   row('c','collect',`${ex(ca,cb).replace('°','')} = ${S2}`));
  if(cb) st.push(row('c',cb>0?'subtract '+cb:'add '+ab(cb),`${ca}x = ${S2-cb}`));
  st.push(row('c','÷ '+ca,`x = ${S2-cb} ÷ ${ca} = ${X}`),row('k','check',E.filter(e=>e[0]).map(e=>`${ex(e[0],e[1])} = ${dg(exV(e,X))}`).join(', ')+`; total ${S2}° ✓`));
  q.svg=pic(q,lab,cl);q.sol=pic(q,E.map((e,i)=>e[0]?lab[i]+' = '+dg(q.A[i]):lab[i]),cl);ans='x = '+X;q.alg=1;q.ca=ca;q.cb=cb;
 } else if(k==='par'||k==='par2'){
  var t2=z.t,gp=z.g,xp=z.p,top=z.top,v=ang(gp,t2);x=ang(xp,t2);q.v=v;
  const mk=lb=>[[top?0:1,gp,dg(v),'g'],[top?1:0,xp,lb,'x']];
  const where=(tp,i)=>`at the ${tp?'top':'bottom'} crossing, ${POS[i]}`;
  txt=`Two parallel lines are crossed by a transversal. ${dg(v)} is ${where(top,gp)}; x is ${where(!top,xp)}.`;
  if(k==='par'){
   var R=rel(gp,xp,top);q.rel=R;ask='Find x and give a reason.';
   st.push(row('f','reason',REL[R]),row('c','so',R==='coint'?`x = 180° ${M} ${dg(v)} = ${dg(x)}`:`x = ${dg(v)}`));
   rs=' ('+NM2[R]+' angles)';q.svg=par(t2,mk('x'));q.sol=par(t2,mk('x = '+dg(x)));
  } else {
   ask='Find x. Give a reason for each step.';
   var yp=gp,y=v,r2=xp===(yp+2)%4?'vo':'sl';// y: the corresponding angle at x's crossing
   st.push(row('f','step 1',`y = ${dg(v)} (${REL.corr})`),row('f','step 2',r2==='vo'?`x = y = ${dg(x)} (${REL.vo})`:`x = 180° ${M} ${dg(y)} = ${dg(x)} (${REL.sl})`));
   q.svg=par(t2,mk('x'));q.sol=par(t2,mk('x = '+dg(x)).concat([[top?1:0,yp,'y = '+dg(y),'y']]));
  }
 } else if(k==='paralg'){
  var t3=z.t,e1=z.e1,e2=z.e2,X3=z.x,top3=z.top,R3=rel(z.g,z.p,top3),l1=ex(e1[0],e1[1]),l2=ex(e2[0],e2[1]);q.rel=R3;
  txt=`Two parallel lines are crossed by a transversal. ${l1} is at the ${top3?'top':'bottom'} crossing, ${POS[z.g]}; ${l2} is at the ${top3?'bottom':'top'} crossing, ${POS[z.p]}.`;
  x=X3;var eq=R3==='coint',ca3=eq?e1[0]+e2[0]:e1[0]-e2[0],cb3=eq?180-e1[1]-e2[1]:e2[1]-e1[1];
  st.push(row('f','reason',REL[R3]),row('e','equation',eq?`${l1} + ${l2} = 180`:`${l1} = ${l2}`));
  if(ca3<0){ca3=-ca3;cb3=-cb3;}
  st.push(row('c','solve',`${ca3}x = ${cb3}`),row('c','÷ '+ca3,`x = ${X3}`),row('k','check',`${l1} = ${dg(exV(e1,X3))}, ${l2} = ${dg(exV(e2,X3))} ✓`));
  const mk3=(a,b)=>[[top3?0:1,z.g,a,'x'],[top3?1:0,z.p,b,'x']];
  q.svg=par(t3,mk3(l1,l2));q.sol=par(t3,mk3(dg(exV(e1,X3)),dg(exV(e2,X3))));ans='x = '+X3;q.alg=1;q.ca=ca3;q.cb=cb3;q.E=[e1,e2];
 }
 if(x==null||!txt) return null;
 st.push(vis(q.sol));fin(`x = <b class="wan-v">${q.alg?x:dg(x)}</b>${rs}`);
 var at=(ans||'x = '+dg(x))+rs;
 Object.assign(q,{answer:x,text:ask+' '+txt,steps:st,answerText:at,equation:true,
  html:`<span class="ws-m wan-q"><span class="wan-ask">${ask}</span><span class="wan-sr"> ${txt}</span>${q.svg}<span class="wan-al">x =</span></span>`,
  answerHtml:`<span class="ws-m wan-ans">${at}</span>`});
 delete q.svg;q.check=s=>check(q,s);
 return q;
}
const no=(kind,feedback)=>({correct:false,kind,feedback});
function check(q,s0){
 var s=String(s0==null?'':s0).toLowerCase().replace(/[−–—﹣]/g,'-').replace(/[º˚]/g,'°').replace(/\s+/g,' ').trim();
 if(!s) return no('parse','Type your answer first.');
 if(s.length>90) return no('parse','That answer is too long.');
 var m=s.match(/^(?:([a-z])\s*=\s*)?(-?\d+(?:\.\d+)?)\s*(?:°|degrees?\b|deg\b)?\s*(.*)$/);
 if(!m) return no('parse','Type the value of x, for example x = 55.');
 if(m[1]&&m[1]!=='x') return no('parse','Give the value of x, for example x = 55.');
 var v=+m[2],r=m[3].replace(/^[,;:.(\-]+\s*|\)?\.?$/g,'').replace(/^(because|as|since|by)\s+/,'').trim();
 if(r&&!(q.rel&&!q.alg)) return no('parse','Type just the number, for example '+(q.alg?'x = 25.':'55° or 55.'));
 if(v===q.answer){
  if(q.k!=='par') return {correct:true,feedback:'Correct!'};
  var hit=/alternat|\balt\b/.test(r)?'alt':/correspond|\bcorr\b/.test(r)?'corr':/co-? ?interior|allied|same[- ]side|consecutive interior/.test(r)?'coint':'';
  if(!r) return no('form','The angle is right. Now add the reason: are they alternate, corresponding or co-interior angles?');
  if(!hit) return /\b[zfcu][ -]?(angle|shape)/.test(r)?no('form','The angle is right. Use the proper name: alternate (Z), corresponding (F) or co-interior (C) angles.'):no('form','The angle is right. Name the pair: alternate, corresponding or co-interior angles.');
  if(hit!==q.rel) return no('wrong',`The angle is right, but they are not ${NM2[hit]} angles. ${q.rel==='corr'?'They are in the same position at each crossing.':q.rel==='alt'?'They are between the parallel lines, on opposite sides of the transversal.':'They are between the parallel lines, on the same side of the transversal.'}`);
  return {correct:true,feedback:'Correct!'};
 }
 return no('wrong',diag(q,v));
}
function diag(q,v){
 var k=q.k,x=q.answer;
 if(q.alg){
  if(q.A&&q.A.indexOf(v)>=0||q.E&&q.E.some(e=>exV(e,x)===v)) return `That is the size of an angle. The question asks for the value of x: solve the equation.`;
  if(q.S&&v*q.ca+q.cb===(q.S===180?360:180)) return `Check the total: ${NAME[k].toLowerCase()} add up to ${q.S}°.`;
  return q.rel?`Form an equation: ${REL[q.rel]}. Then solve it for x.`:`Form an equation: the angles add up to ${q.S}°. Collect the x terms, then solve.`;
 }
 if(k==='vert') return q.xs===2?(v===180-q.K?`Vertically opposite angles are equal: x = ${dg(q.K)}.`:'Look again: x is opposite the angle you know.'):(v===q.K?`x and ${dg(q.K)} are not opposite. They sit side by side on a straight line, so they add up to 180°.`:'Look again: angles on a straight line add up to 180°.');
 if(k==='iso'){
  if(q.ap) return v===180-q.T?'That is both base angles together. They are equal, so halve it.':v===q.T?'The two base angles are equal to each other, not to the angle between the equal sides.':`Take ${dg(q.T)} from 180°, then share what is left between the two equal base angles.`;
  return v===180-q.B?`There are two base angles of ${dg(q.B)}. Take both away from 180°.`:v===q.B?'x is the angle between the equal sides, not a base angle.':`The two base angles add up to ${dg(2*q.B)}. Take that from 180°.`;
 }
 if(k==='par'||k==='par2'){
  if(v===180-x) return k==='par'?(q.rel==='coint'?'Co-interior angles are not equal: they add up to 180°.':`${q.rel==='alt'?'Alternate':'Corresponding'} angles are equal, so x = ${dg(q.v)}.`):
   `Check the second step. Find the angle in the same position as ${dg(q.v)} at x’s crossing (corresponding), then decide: is x opposite it or next to it on a straight line?`;
  return 'Look again: use the angle at the other crossing in the same position (corresponding), or a pair between the lines.';
 }
 var S=q.S,K=q.K,o=S===180?360:180;
 if(v===o-K) return `${NAME[k]} add up to ${S}°, not ${o}°.`;
 if(v===K) return `That is ${q.A.length>2?'the total of the angles':'the angle'} you know. Take it away from ${S}°.`;
 return `${NAME[k]} add up to ${S}°. Add the angles you know, then take the total away from ${S}°.`;
}
// levels
const W=(w,mk)=>({w,make:mk});
function alg(r,k){ // expressions a·x + b (one may be a plain number) that add up to the total, each angle at least 20°
 var S=SUM[k],n=k==='point'?r.int(3,4):3,X=r.int(5,30),E=[],i;
 for(i=0;i<n-1;i++){var a=r.int(1,k==='tri'?3:5),b=r()<.35?r.int(-1,5)*5:0;E.push([a,b]);}
 var rest=S-E.reduce((s,e)=>s+exV(e,X),0);
 if(r()<.5) E.push([0,rest]); else {var a2=r.int(1,4);E.push([a2,rest-a2*X]);}
 if(E.some(e=>exV(e,X)<20||ab(e[1])>150)||!E.some(e=>e[0]>1)||E.filter(e=>!e[0]).length>1) return null;
 if(E[E.length-1][0]&&ab(E[E.length-1][1])>60) return null;
 return {k,E,x:X,rot:k==='point'?r.int(0,359):0,l:k==='tri'?null:0,xi:-1};
}
var levels={
 bronze:{label:'Bronze',templates:[
  W(3,r=>{var A=spread(r,r.int(2,3),180,22);return A&&{k:'line',A,xi:r.int(0,A.length-1),rot:0};}),
  W(2,r=>{var A=spread(r,r.int(3,4),360,35);if(A&&r()<.3) A=[90].concat(spread(r,A.length-1,270,35)||[]);return A&&A.length>2&&Math.max(...A)<200&&{k:'point',A,xi:r.int(1,A.length-1),rot:r.int(0,359)};}),
  W(3,r=>{var A=spread(r,3,180,22);if(A&&r()<.25) A=[90].concat(spread(r,2,90,22)||[]);return A&&A.length===3&&{k:'tri',A,xi:r.int(0,2),rot:r.pick([0,0,8,-8,180])};}),
  W(2,r=>{var a=r.int(25,155);return a===90?null:{k:'vert',a,xs:r.int(1,3),rot:r.int(0,170)};})
 ]},
 silver:{label:'Silver',templates:[
  W(3,r=>{var b=r.int(25,79);return {k:'iso',b,apex:r()<.5,iso:r.int(0,2),rot:r.pick([0,0,10,-10,180])};}),
  W(3,r=>{var A=[r.int(60,140),r.int(60,140),r.int(60,140)];A.push(360-A[0]-A[1]-A[2]);if(A[3]<55||A[3]>150) return null;var l=quadL(A);return l&&{k:'quad',A,l,xi:r.int(0,3),rot:r.int(-25,25)};}),
  W(3,r=>alg(r,r.pick(['line','line','point','tri','tri'])))
 ]},
 gold:{label:'Gold',templates:[
  W(4,r=>{var t=r.int(40,140),top=r()<.5,g=r.int(0,3),p=r.int(0,3);return t===90||!rel(g,p,top)?null:{k:'par',t,g,p,top};}),
  W(3,r=>{var t=r.int(40,140),top=r()<.5,g=r.int(0,3),p=r.int(0,3);return t===90||rel(g,p,top)?null:{k:'par2',t,g,p,top};}),
  W(3,r=>{var t=r.int(40,140),top=r()<.5,g=r.int(0,3),p=r.int(0,3),R=rel(g,p,top),X=r.int(8,35);if(t===90||!R) return null;
   var v1=ang(g,t),v2=ang(p,t),a1=r.int(1,5),a2=r.int(1,5);if(R!=='coint'&&a1===a2) return null;
   var e1=[a1,v1-a1*X],e2=[a2,v2-a2*X];if(ab(e1[1])>90||ab(e2[1])>90||!e1[1]&&!e2[1]) return null;
   return {k:'paralg',t,e1,e2,x:X,g,p,top};})
 ]}
};
L.register({
 id:'angles',
 title:'Angles',
 equation:true,
 tip:'Type the number of degrees: <kbd>55</kbd>, <kbd>55°</kbd> or <kbd>x = 55</kbd>. For a reason, add it after a comma: <kbd>65, alternate angles</kbd>.',
 instruction:{bronze:'Find x. Use the angle facts: a straight line 180°, around a point 360°, a triangle 180°, vertically opposite angles are equal.',
  silver:'Find x. Isosceles triangles have two equal base angles; a quadrilateral adds up to 360°. For algebra, form an equation and solve it.',
  gold:'The arrows mark parallel lines. Find x and give your reasons: alternate, corresponding or co-interior angles.'},
 levels,util:{quadL},
 make:(z,level)=>z&&make(z,level)
});
})();
