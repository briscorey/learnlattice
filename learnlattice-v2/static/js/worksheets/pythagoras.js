/* Skill (Geometry, Grades 8–9): Pythagoras' theorem. Bronze the hypotenuse (whole-number triples and answers to 1 dp);
 silver a shorter side, the hypotenuse with halves, a rectangle's diagonal; gold word problems (ladders, walks, screens,
 kites), coordinates, "is it right-angled?". Triangles are turned, flipped, to scale unless marked, the right angle
 shown; worked solutions colour the sides (a blue, b orange, hypotenuse purple) and draw the squares on them. Tests: tests/worksheets-pythagoras.test.js */
(()=>{
'use strict';
var L=typeof module!=='undefined'&&module.exports?require('./engine.js'):window.LLWS;
const M=L.MINUS,ab=Math.abs,sq=Math.sqrt;
const t3=x=>String(+x.toFixed(3)),n=x=>(x<0?M:'')+t3(ab(x)),r1=x=>Math.round(x*10)/10,f1=x=>r1(x).toFixed(1),
  cut=x=>(Math.floor(x*1e4+1e-7)/1e4).toFixed(4)+'…',edge=x=>ab(x*10-Math.floor(x*10)-.5)<2e-3,F=x=>+x.toFixed(1);
const C=(i,h)=>`<b class="wpy-c${i}">${h}</b>`;
const row=(c,lab,h)=>({k:'py',html:`<span class="wpy-row wpy-k${c}"><span class="wpy-chip">${lab}</span><span class="ws-m wpy-line">${h}</span></span>`});
const vis=h=>({k:'py',html:`<div class="wpy-row wpy-vis">${h}</div>`});
/* a right-angled triangle: legs a (side 0) and b (side 1), hypotenuse side 2; lab the three labels; un the unknown
 side (-1 none); rot degrees; fl flips leg b; x 'r' adds the rectangle, 'g' the ground and a wall. Drawn to scale
 unless one leg is over 4 times the other: then "not drawn to scale". */
function tri(a,b,lab,un,rot,fl,x){
  var A=a,B=b,ns=0;if(A>4*B){B=A/4;ns=1;}else if(B>4*A){A=B/4;ns=1;}
  var t=rot*Math.PI/180,R=p=>[p[0]*Math.cos(t)-p[1]*Math.sin(t),p[0]*Math.sin(t)+p[1]*Math.cos(t)],
    P=[[0,0],R([A,0]),R([0,fl?B:-B])],xs=P.map(p=>p[0]),ys=P.map(p=>p[1]),w=Math.max(...xs)-Math.min(...xs),h=Math.max(...ys)-Math.min(...ys),
    s=Math.min(150/w,(ns?88:96)/h),ox=100-s*(Math.max(...xs)+Math.min(...xs))/2,oy=(ns?68:75)-s*(Math.max(...ys)+Math.min(...ys))/2;
  P=P.map(p=>[F(ox+s*p[0]),F(oy+s*p[1])]);
  var g=[(P[0][0]+P[1][0]+P[2][0])/3,(P[0][1]+P[1][1]+P[2][1])/3],E=[[0,1],[0,2],[1,2]],o='',u=(p,q)=>{var l=Math.hypot(q[0]-p[0],q[1]-p[1]);return [(q[0]-p[0])/l,(q[1]-p[1])/l];};
  if(x==='r'){var D=[F(P[1][0]+P[2][0]-P[0][0]),F(P[1][1]+P[2][1]-P[0][1])];o+=`<path class="wpy-rc" d="M${P[1]}L${D}L${P[2]}"/>`;}
  if(x==='g') o+=`<path class="wpy-gr" d="M${F(P[0][0]-14)},${P[0][1]}H${F(P[1][0]+14)}M${P[0][0]},${P[0][1]}V${F(P[2][1]-10)}"/>`;
  E.forEach((e,i)=>{var p=P[e[0]],q=P[e[1]],m=[(p[0]+q[0])/2,(p[1]+q[1])/2],d=u(p,q),nn=[-d[1],d[0]];if(nn[0]*(m[0]-g[0])+nn[1]*(m[1]-g[1])<0) nn=[-nn[0],-nn[1]];
    o+=`<line class="wpy-s${i}${i===un?' wpy-un':''}" x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}"/><text class="wpy-t${i}${i===un?' wpy-tu':''}" x="${F(m[0]+nn[0]*8)}" y="${F(m[1]+nn[1]*12+4)}"${nn[0]>.45?' text-anchor="start"':nn[0]<-.45?' text-anchor="end"':''}>${lab[i]}</text>`;});
  var a1=u(P[0],P[1]),b1=u(P[0],P[2]),k=9,q1=[F(P[0][0]+a1[0]*k),F(P[0][1]+a1[1]*k)],q2=[F(q1[0]+b1[0]*k),F(q1[1]+b1[1]*k)],q3=[F(P[0][0]+b1[0]*k),F(P[0][1]+b1[1]*k)];
  o+=`<path class="wpy-ra" d="M${q1}L${q2}L${q3}"/>`+(ns?'<text class="wpy-ns" x="100" y="146">not drawn to scale</text>':'');
  return `<svg class="wpy-fig" viewBox="0 0 200 150" aria-hidden="true">${o}</svg>`;
}
// the squares on the sides: a² + b² = c² (or c² − a² = b²), each square drawn to its side, its area inside
function squares(a,b,c,op){
  var m=Math.max(a,b,c),s=v=>F(Math.max(10,52*v/m)),o='',x=4;
  const box=(v,i)=>{var w=s(v),r=`<rect class="wpy-q${i}" x="${x}" y="${F(60-w)}" width="${w}" height="${w}"/><text class="wpy-qa" x="${F(x+w/2)}" y="74">${t3(v*v)}</text>`;x+=w+6;return r;},
    sg=t=>{var r=`<text class="wpy-op" x="${x+5}" y="40">${t}</text>`;x+=16;return r;};
  o=op?box(c,2)+sg(M)+box(a,0)+sg('=')+box(b,1):box(a,0)+sg('+')+box(b,1)+sg('=')+box(c,2);
  return `<svg class="wpy-sqs" viewBox="0 0 ${x} 80" style="--w:${x}px" aria-hidden="true">${o}</svg>`;
}
// the coordinate grid: A and B, and (in a worked solution) the across and up legs
function grid(x1,y1,x2,y2,st){
  var lo=Math.min(x1,x2,0)-1,hi=Math.max(x1,x2,0)+1,bt=Math.min(y1,y2,0)-1,tp=Math.max(y1,y2,0)+1,c=Math.min(18,200/(hi-lo),150/(tp-bt)),
    X=v=>F(12+(v-lo)*c),Y=v=>F(12+(tp-v)*c),o='',i;
  for(i=lo;i<=hi;i++) o+=`<line class="wpy-g${i?'':'0'}" x1="${X(i)}" y1="${Y(bt)}" x2="${X(i)}" y2="${Y(tp)}"/>`;
  for(i=bt;i<=tp;i++) o+=`<line class="wpy-g${i?'':'0'}" x1="${X(lo)}" y1="${Y(i)}" x2="${X(hi)}" y2="${Y(i)}"/>`;
  o+=`<text class="wpy-gl" x="${X(0)-4}" y="${Y(0)+11}">0</text>`;
  if(st) o+=`<path class="wpy-s0" d="M${X(x1)},${Y(y1)}H${X(x2)}"/><path class="wpy-s1" d="M${X(x2)},${Y(y1)}V${Y(y2)}"/><line class="wpy-s2" x1="${X(x1)}" y1="${Y(y1)}" x2="${X(x2)}" y2="${Y(y2)}"/>`+
    `<text class="wpy-t0" x="${F((X(x1)+X(x2))/2)}" y="${F(Y(y1)+(y2>y1?13:-5))}">${ab(x2-x1)}</text><text class="wpy-t1" x="${F(X(x2)+(x2>x1?10:-10))}" y="${F((Y(y1)+Y(y2))/2+4)}">${ab(y2-y1)}</text>`;
  [[x1,y1,'A'],[x2,y2,'B']].forEach(p=>{o+=`<circle class="wpy-pt" cx="${X(p[0])}" cy="${Y(p[1])}" r="3.6"/><text class="wpy-pl" x="${X(p[0])}" y="${F(Y(p[1])-7)}">${p[2]}(${n(p[0])}, ${n(p[1])})</text>`;});
  return `<svg class="wpy-fig wpy-grid" viewBox="0 0 ${F(24+(hi-lo)*c)} ${F(24+(tp-bt)*c)}" style="--w:${F(24+(hi-lo)*c)}px" aria-hidden="true">${o}</svg>`;
}
const NM=['Sam','Mia','Leo','Ana','Kai','Zoe','Noor','Ravi'];
function make(z){
  var k=z.k,u=z.u,a=z.a,b=z.b||0,c,want,V,txt,fig,st=[],sl=[],w='x',hyp=1,ex;
  const S=(v,m)=>sl.push([v,m]),U=v=>t3(v)+(u?' '+u:''),one=v=>ab(v*10-Math.round(v*10))<1e-6?'':' Give your answer to 1 decimal place.';
  if(k==='ra'){
    var s3=z.s.slice().sort((p,q)=>p-q),yes=s3[0]**2+s3[1]**2===s3[2]**2,ss=s3[0]**2+s3[1]**2,cc=s3[2]**2;
    txt=`A triangle has sides ${z.s.map(U).join(', ').replace(/, (?=[^,]*$)/,' and ')}. Is it a right-angled triangle?`;
    var at=`${yes?'Yes':'No'}: ${t3(s3[0])}² + ${t3(s3[1])}² ${yes?'=':'≠'} ${t3(s3[2])}²`;
    st.push(row('l','longest side',`the hypotenuse would be the longest side, ${C(2,U(s3[2]))}`),
      row('s','shorter sides',`${C(0,t3(s3[0]))}² + ${C(1,t3(s3[1]))}² = ${t3(s3[0]**2)} + ${t3(s3[1]**2)} = ${t3(ss)}`),
      row('s','longest',`${C(2,t3(s3[2]))}² = ${t3(cc)}`),vis(squares(s3[0],s3[1],s3[2])),
      {k:'py',f:'fin',html:`<span class="wpy-row wpy-fin"><span class="ws-m">${t3(ss)} ${yes?'=':'≠'} ${t3(cc)}, so <b class="wpy-a">${yes?'yes, it is':'no, it is not'} right-angled</b></span></span>`});
    var q={k,yes,s:s3,text:txt,equation:true,steps:st,answerText:at,html:`<span class="wpy-q"><span class="wpy-qt">${txt}</span></span>`,answerHtml:`<span class="ws-m wpy-a">${at}</span>`};
    q.check=x=>{var t=String(x==null?'':x).toLowerCase().trim(),y=/^(yes|y|yeah|yep|it is|right|true)\b/.test(t),nn=/^(no|n|nope|it is not|it isn't|not|false)\b/.test(t);
      if(!y&&!nn) return {correct:false,kind:'parse',feedback:'Answer yes or no.'};
      return y===yes?{correct:true,feedback:'Correct!'}:{correct:false,kind:'wrong',feedback:yes?`Check again: square the two shorter sides and add. ${t3(s3[0])}² + ${t3(s3[1])}² = ${t3(ss)}. Compare with the longest side squared.`:
        `Square the two shorter sides and add them: ${t3(ss)}. The longest side squared is ${t3(cc)}. They are not equal, so it is not right-angled.`};};
    return q;
  }
  if(k==='co'){
    var dx=z.x2-z.x1,dy=z.y2-z.y1;a=ab(dx);b=ab(dy);u='';
    txt=`Find the distance between the points A(${n(z.x1)}, ${n(z.y1)}) and B(${n(z.x2)}, ${n(z.y2)}).`;
    fig=grid(z.x1,z.y1,z.x2,z.y2);
    st.push(row('l','across',`${n(z.x2)} − ${z.x1<0?'('+n(z.x1)+')':n(z.x1)} = ${C(0,n(dx))}${dx<0?', so '+a+' across':''}`),row('l','up',`${n(z.y2)} − ${z.y1<0?'('+n(z.y1)+')':n(z.y1)} = ${C(1,n(dy))}${dy<0?', so '+b+' down':''}`),
      vis(grid(z.x1,z.y1,z.x2,z.y2,1)));
    S(a+b,'You added across and up. AB is the hypotenuse: square them first, then add.');
    S(sq((z.x1+z.x2)**2+(z.y1+z.y2)**2),'Subtract the coordinates to find how far across and up (x₂ − x₁, y₂ − y₁), do not add them.');
  }
  if(k==='lg'||z.leg){hyp=0;c=z.c;want=sq(c*c-a*a);V=want;}
  else{c=sq(a*a+b*b);V=c;}
  if(k==='hy'||k==='lg'){
    var lab=hyp?[U(a),U(b),'x']:[U(a),'x',U(c)];
    txt=hyp?`A right-angled triangle has shorter sides ${U(a)} and ${U(b)}. Find the length of the hypotenuse, x.`:
      `A right-angled triangle has hypotenuse ${U(c)} and one shorter side ${U(a)}. Find the length of the other shorter side, x.`;
    fig=tri(a,hyp?b:V,lab,hyp?2:1,z.rot,z.fl,z.rc);
    if(z.rc) txt=`A rectangle is ${U(Math.max(a,b))} long and ${U(Math.min(a,b))} wide. Find the length of its diagonal, x.`;
  } else if(k==='wp'){
    var nm=NM[z.w%8],f=z.f;
    txt=[`A ${U(c)} ladder leans against a vertical wall. The foot of the ladder is ${U(a)} from the wall. How high up the wall does the ladder reach?`,
      `${nm} walks ${U(b)} north and then ${U(a)} east. How far is ${nm} from the starting point in a straight line?`,
      `A TV screen is ${U(a)} wide and ${U(b)} tall. How long is its diagonal?`,
      `A kite string is ${U(c)} long and pulled tight. The kite is directly above a point ${U(a)} from where the string is held. How high is the kite above that point?`][f];
    w=['h','d','d','h'][f];
    fig=tri(a,hyp?b:V,hyp?[U(a),U(b),'d']:[U(a),'h',(f?'string ':'ladder ')+U(c)],hyp?2:1,0,f===1,['g','','r','g'][f]);
    if(!hyp) S(sq(c*c+a*a),`The ${f?'string':'ladder'} is the hypotenuse (the longest side), so the height is shorter: subtract, ${t3(c)}² − ${t3(a)}².`);
  }
  // Pythagoras: label, formula, square, add or subtract, square root, round
  var A2=a*a,B2=hyp?b*b:V*V,C2=c*c,rt=hyp?A2+B2:C2-A2,rnd=!!one(V);
  if(rnd&&edge(V)) return null;
  if(!txt) return null;
  if(k!=='co') st.push(row('l','label',hyp?`the hypotenuse is opposite the right angle: it is ${C(2,w)}, the longest side`:`the hypotenuse is ${C(2,U(c))}, opposite the right angle; ${C(1,w)} is a shorter side`));
  st.push(row('f','formula',`${C(0,'a')}² + ${C(1,'b')}² = ${C(2,'c')}²${hyp?'':`, so ${C(1,'b')}² = ${C(2,'c')}² − ${C(0,'a')}²`}`),
    row('s','square',hyp?`${w}² = ${C(0,t3(a))}² + ${C(1,t3(b))}² = ${t3(A2)} + ${t3(B2)} = ${t3(rt)}`:`${w}² = ${C(2,t3(c))}² − ${C(0,t3(a))}² = ${t3(C2)} − ${t3(A2)} = ${t3(rt)}`),
    vis(squares(a,hyp?b:V,c,!hyp)),
    row('r','√',`${w} = √${t3(rt)} = ${rnd?cut(V):t3(V)}`));
  if(rnd) st.push(row('c','round',`${cut(V)} ≈ ${f1(V)} (1 decimal place)`));
  ex=(rnd?f1(V):t3(V))+(u?' '+u:'');
  txt+=one(V);
  st.push({k:'py',f:'fin',html:`<span class="wpy-row wpy-fin"><span class="ws-m">${k==='co'?'AB':w} = <b class="wpy-a">${ex}</b></span></span>`});
  // the classic slips
  if(hyp){S(a+b,'You added the sides. Square each side first, then add: a² + b² = c².');S(rt,`That is ${w}². Take the square root.`);
    S(sq(ab(A2-B2)),`${w} is the hypotenuse, the longest side: add the squares, do not subtract.`);S(2*a+2*b,Q2);S(sq(2*a+2*b),Q2);if(k!=="co"){S(a,G);S(b,G);}}
  else{S(sq(C2+A2),`${w} is a shorter side, so it must be less than the hypotenuse ${t3(c)}: subtract the squares, ${t3(c)}² − ${t3(a)}².`);S(rt,`That is ${w}². Take the square root.`);
    S(c-a,`Square the sides first: ${w}² = ${t3(c)}² − ${t3(a)}².`);S(sq(2*c-2*a),Q2);S(c,`${w} is a shorter side, so it is less than the hypotenuse.`);S(a,'That is the side you were given. Use it to find the other one.');}
  var q={k,a,b,c,V,rnd,hyp,u,text:txt,equation:true,steps:st,answerText:ex,slips:sl.filter(x=>isFinite(x[0])&&ab(x[0]-V)>1e-6&&!(rnd?ab(r1(x[0])-r1(V))<1e-9:0)),
    html:`<span class="wpy-q">${fig}<span class="wpy-qt">${txt}</span></span>`,answerHtml:`<span class="ws-m wpy-a">${ex}</span>`};
  q.check=x=>check(q,x);
  return q;
}
const no=(kind,feedback)=>({correct:false,kind,feedback});
const Q2='Squaring means multiplying a number by itself: 5² = 5 × 5, not 5 × 2.',G='That is one of the sides you were given. The hypotenuse is the longest side: longer than both of them.';
function check(q,s0){
  var s=String(s0==null?'':s0).toLowerCase().replace(/[−–—]/g,'-').replace(/[≈~]/g,'=').replace(/(^|[^a-z])(cm|mm|km|m|centimetres?|millimetres?|metres?|meters?|kilometres?|units?)(?![a-z])/g,'$1 ')
    .replace(/^[a-z ]*=/,'').replace(/\s+/g,' ').trim();
  if(!s) return no('parse','Type your answer first.');
  if(/√|sqrt|root/.test(s)) return no('parse','Work out the square root on your calculator and type the decimal.');
  if(/^\d*,\d+$/.test(s)) return no('parse','Use a decimal point, not a comma.');
  var r=L.readNumber(s);if(r.err) return no('parse',r.err);
  var v=r.n[0]/r.n[1],V=q.V,dp=(s.match(/\.(\d+)$/)||['',''])[1].length;
  if(q.rnd?dp&&ab(v-V)<=.5*Math.pow(10,-dp)+1e-9||dp>1&&ab(r1(v)-r1(V))<1e-9&&ab(v-V)<.05||!dp&&ab(v-r1(V))<1e-9:ab(v-V)<1e-9) return {correct:true,feedback:'Correct!'};
  for(var x of q.slips) if(ab(v-x[0])<1e-6||ab(r1(v)-r1(x[0]))<1e-9&&ab(v-x[0])<.0501) return no('wrong',x[1]);
  if(q.rnd&&ab(v-V)<1) return no('wrong',dp?'Round to 1 decimal place: look at the second decimal place to decide whether to round up.':'Nearly: give your answer to 1 decimal place (one digit after the point).');
  if(v<=0) return no('wrong','A length is always positive.');
  return no('wrong',q.hyp?'Look again: square the two shorter sides, add, then take the square root.':'Look again: square the hypotenuse, take away the square of the other side, then take the square root.');
}
// levels: triples (whole answers) or any lengths (answers to 1 dp); rot and fl turn and flip the triangle
const TR=[[3,4,5],[5,12,13],[8,15,17],[7,24,25],[20,21,29],[9,40,41],[12,35,37]];
const W=(w,mk)=>({w,make:mk}),UN=r=>r.pick(['cm','cm','m','mm']),ROT=r=>r.pick([0,0,90,180,270,20,-25,145,200,320]);
function legs(r,mx,half){
  if(r()<.55){var t=r.pick(TR),k=r.int(1,Math.max(1,Math.floor(mx/t[2])));if(half&&k===1&&t[2]<20&&r()<.5) k=.5;return r()<.5?[t[0]*k,t[1]*k,t[2]*k]:[t[1]*k,t[0]*k,t[2]*k];}
  var a=r.int(2,mx/2.5),b=r.int(2,mx/2.5);if(half&&r()<.3) a+=.5;return [a,b,sq(a*a+b*b)];
}
var levels={
  bronze:{label:'Bronze',templates:[
    W(1,r=>{var t=legs(r,30);return {k:'hy',a:t[0],b:t[1],u:UN(r),rot:ROT(r),fl:r()<.5};})
  ]},
  silver:{label:'Silver',templates:[
    W(3,r=>{var t=legs(r,40,1),c=Number.isInteger(t[2])||t[2]%1===.5?t[2]:Math.ceil(t[2])+r.int(0,3);return {k:'lg',leg:1,a:t[0],b:t[1],c,u:UN(r),rot:ROT(r),fl:r()<.5};}),
    W(2,r=>{var t=legs(r,40,1);return {k:'hy',a:t[0],b:t[1],u:UN(r),rot:ROT(r),fl:r()<.5};}),
    W(1,r=>{var t=legs(r,30);return {k:'hy',a:Math.max(t[0],t[1]),b:Math.min(t[0],t[1]),u:UN(r),rot:0,fl:0,rc:'r'};})
  ]},
  gold:{label:'Gold',templates:[
    W(4,r=>{var f=r.int(0,3),t=legs(r,f===2?100:30,1),c=t[2];
      if(f===0||f===3){c=Number.isInteger(c)?c:Math.ceil(c)+r.int(0,2);return {k:'wp',f,leg:1,a:Math.min(t[0],t[1]),c,u:'m',w:r.int(0,99)};}
      return {k:'wp',f,a:f===2?Math.max(t[0],t[1]):t[0],b:f===2?Math.min(t[0],t[1]):t[1],u:f===1?'km':'cm',w:r.int(0,99)};}),
    W(3,r=>{var x1=r.int(-6,6),y1=r.int(-6,6),t=r()<.5?r.pick(TR.slice(0,2)):[r.int(1,9),r.int(1,9)],sx=r()<.5?-1:1,sy=r()<.5?-1:1,
      p=r()<.5?[t[0],t[1]]:[t[1],t[0]],x2=x1+sx*p[0],y2=y1+sy*p[1];return ab(x2)>9||ab(y2)>9||!p[0]||!p[1]?null:{k:'co',x1,y1,x2,y2};}),
    W(2,r=>{var t=r.pick(TR),k=t[2]>25?1:r.int(1,3),s=t.map(v=>v*k);if(r()<.5) s[r.int(0,2)]+=r()<.5?1:-1;var o=r.int(0,2);s=s.slice(o).concat(s.slice(0,o));return {k:'ra',s,u:UN(r)};}),
    W(1,r=>{var t=legs(r,40,1),c=Number.isInteger(t[2])?t[2]:Math.ceil(t[2])+r.int(0,3);return {k:'lg',leg:1,a:t[0],b:t[1],c,u:UN(r),rot:ROT(r),fl:r()<.5};})
  ]}
};
L.register({
  id:'pythagoras',
  title:'Pythagoras’ theorem',
  equation:true,
  tip:'Units are optional: <kbd>10.8</kbd> or <kbd>10.8 cm</kbd>. Round to 1 decimal place when the answer is not a whole number. For “Is it right-angled?” type <kbd>yes</kbd> or <kbd>no</kbd>.',
  instruction:{bronze:'The hypotenuse is the longest side, opposite the right angle. Square the two shorter sides, add, then take the square root.',
    silver:'For a shorter side, subtract: square the hypotenuse, take away the square of the other side, then take the square root.',
    gold:'Sketch the right-angled triangle first and mark the hypotenuse. For coordinates, find how far across and how far up.'},
  levels,util:{tri,squares,grid},
  make:(z,level)=>z&&make(z,level)
});
})();
