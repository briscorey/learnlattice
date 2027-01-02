/* Skill (Geometry, Grades 9–10): trigonometry. Bronze (MYP Standard) SOH CAH TOA, elevation and depression drawn in
 context; silver (MYP Extended) the sine rule (no ambiguous case) and the cosine rule; gold choosing the rule, ½ab sin C,
 bearings, the ambiguous case. Triangles drawn to scale: given blue, unknown pink. Lengths and areas to 3 s.f., angles
 to 1 d.p. Tests: tests/worksheets-trigonometry.test.js */
(()=>{
'use strict';
var L=typeof module!=='undefined'&&module.exports?require('./engine.js'):window.LLWS;
const M=L.MINUS,ab=Math.abs,RD=Math.PI/180,sn=d=>Math.sin(d*RD),cs=d=>Math.cos(d*RD),tn=d=>Math.tan(d*RD),
  asn=v=>Math.asin(v)/RD,acs=v=>Math.acos(v)/RD,atn=v=>Math.atan(v)/RD,F=x=>+x.toFixed(1),dst=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
const g1=v=>String(+(+v).toFixed(1)),dg=v=>v+'°',b3=v=>String(v).padStart(3,'0')+'°';
// rounding: lengths and areas to 3 s.f., angles to 1 d.p.; exact values print without trailing zeros
const P10=k=>Math.pow(10,k),ex=(v,k)=>ab(v*P10(k)-Math.round(v*P10(k)))<1e-7;
function k3(v){var k=Math.max(0,2-Math.floor(Math.log10(v)));if(+v.toFixed(k)>=P10(3-k)) k=Math.max(0,k-1);return k;}
const s3=v=>ex(v,k3(v))?String(+v.toFixed(k3(v))):v.toFixed(k3(v)),d1=v=>ex(v,1)?String(+v.toFixed(1)):v.toFixed(1),
  edge=(v,k)=>{var f=v*P10(k);f-=Math.floor(f);return !ex(v,k)&&ab(f-.5)<.02;},
  cut=v=>ex(v,4)?n4(v):(v<0?M:'')+(Math.floor(ab(v)*1e4+1e-7)/1e4).toFixed(4)+'…',n4=v=>String(+v.toFixed(4)).replace('-',M);
const C=(c,h)=>`<b class="wtg-c${c}">${h}</b>`;
const row=(c,lab,h)=>({k:'tg',html:`<span class="wtg-row wtg-k${c}"><span class="wtg-chip">${lab}</span><span class="ws-m wtg-line">${h}</span></span>`});
const vis=h=>({k:'tg',html:`<div class="wtg-row wtg-vis">${h}</div>`});

/* The drawing: named points P (maths coordinates, y up), turned (o.rot), mirrored (o.fl), fitted to 200 × 150.
 Items: ['s',a,b,class,label,extra] side; ['a',v,a,b,label,class,clockwise,capKey] angle; ['r',v,a,b] right angle;
 ['v',k,letter]; ['n',k] north line; ['g',a,b] ground; ['h',a,b] horizontal; ['k',k] kite. Every element carries
 data-k so the test reads the drawing back. */
function draw(P,it,o){
  var t=(o.rot||0)*RD,ks=Object.keys(P),Q={},W=200,H=150,m=o.m||24;
  ks.forEach(k=>{var p=P[k],x=p[0]*Math.cos(t)-p[1]*Math.sin(t),y=p[0]*Math.sin(t)+p[1]*Math.cos(t);Q[k]=[o.fl?-x:x,-y];});
  var xs=ks.map(k=>Q[k][0]),ys=ks.map(k=>Q[k][1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),
    s=Math.min((W-2*m)/(x1-x0||1),(H-2*m)/(y1-y0||1)),dx=W/2-s*(x0+x1)/2,dy=H/2-s*(y0+y1)/2;
  ks.forEach(k=>Q[k]=[F(dx+s*Q[k][0]),F(dy+s*Q[k][1])]);
  var c=(o.c||o.t).map(k=>Q[k]),g=[c.reduce((a,p)=>a+p[0],0)/c.length,c.reduce((a,p)=>a+p[1],0)/c.length],
    u=(p,q)=>{var l=dst(p,q)||1;return [(q[0]-p[0])/l,(q[1]-p[1])/l];},at=(v,r,f)=>[F(v[0]+r*Math.cos(f*RD)),F(v[1]+r*Math.sin(f*RD))],
    tx=(cl,p,h,k,an)=>`<text class="${cl}" data-k="${k}" x="${p[0]}" y="${p[1]}"${an||''}>${h}</text>`,out='',top='',
    // label boxes (bx), lines (sg) and the bearing labels placed last (dl), so no label sits on another
    bx=[],sg=[],dl=[],bo=(p,w,h)=>[p[0]-w,p[1]-4.3-h,p[0]+w,p[1]-4.3+h],ov=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3],
    hit=b=>sg.some(([p,q])=>[...Array(25).keys()].some(i=>(x=>x[0]>b[0]&&x[0]<b[2]&&x[1]>b[1]&&x[1]<b[3])([p[0]+(q[0]-p[0])*i/24,p[1]+(q[1]-p[1])*i/24]))),
    // the first place in cn (in order) clear of every label and line, else of every label, else cn[0]; then booked
    pick=(cn,w)=>{var ok=(p,s)=>{var b=bo(p,w,5.5);return b[0]>0&&b[2]<W&&b[1]>0&&b[3]<H&&!bx.some(c=>ov(b,c))&&(s||!hit(b));},q=cn.find(p=>ok(p))||cn.find(p=>ok(p,1))||cn[0];bx.push(bo(q,w,5.5));return q;},
    VP={};
  it.forEach(e=>{if(e[0]==='v'){var A=Q[e[1]],dv=u(g,A);if(o.nv&&dv[1]<-.3) dv=u([0,0],[dv[0]<0?-1:1,.4]);bx.push(bo(VP[e[1]]=[F(A[0]+dv[0]*10),F(A[1]+dv[1]*11+4)],4.5,5.5));}});
  if(o.t) out+=`<path class="wtg-tri${o.area?' wtg-ar':''}" data-k="${o.t.join('')}" d="M${o.t.map(k=>Q[k]).join('L')}Z"/>`;
  it.forEach(e=>{
    var A=Q[e[1]],B=Q[e[2]];
    if(e[0]==='g') out+=`<path class="wtg-gr" d="M${F(Math.min(A[0],B[0])-12)},${A[1]}H${F(Math.max(A[0],B[0])+12)}"/>`;
    if(e[0]==='h') out+=`<path class="wtg-hz" data-k="${e[1]}${e[2]}" d="M${A}H${B[0]}"/>`;
    if(e[0]==='k') top+=`<path class="wtg-kite" d="M${A[0]},${F(A[1]-7)}l5,7-5,9-5-9z"/>`;
    if(e[0]==='n'){var N=Q['n'+e[1]];out+=`<path class="wtg-nl" data-k="n${e[1]}" d="M${A}V${N[1]}m-3.5,6 3.5,-6 3.5,6"/>`+tx('wtg-nt',pick([[A[0],F(N[1]-3)],[A[0]-9,F(N[1]+7)],[A[0]+9,F(N[1]+7)]],4),'N','N'+e[1]);sg.push([A,N]);}
    if(e[0]==='s'){
      var mi=[(A[0]+B[0])/2,(A[1]+B[1])/2],d=u(A,B),nn=[-d[1],d[0]];if((nn[0]*(mi[0]-g[0])+nn[1]*(mi[1]-g[1])<0)!==(e[5]==='alt')) nn=[-nn[0],-nn[1]];
      sg.push([A,B]);out+=`<line class="wtg-s wtg-${e[3]}${e[5]?' wtg-'+e[5]:''}" data-k="${e[1]}${e[2]}" x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}"/>`;
      // the label box (half width hl, half height 5) clears the line by 3 px along the outward normal
      // if that box meets another label, it slides along the side or moves further out
      if(e[4]!==''){var hl=String(e[4]).length*3.45,D=ab(nn[0])*hl+ab(nn[1])*5.5+3,cn=[];[0,5,10,16,-2*D].forEach(x=>[.5,.38,.62,.28,.72,.2,.8].forEach(t=>{var m=[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t];cn.push([F(Math.min(W-hl,Math.max(hl,m[0]+nn[0]*(D+x)))),F(m[1]+nn[1]*(D+x)+4.3)]);}));
        top+=tx('wtg-l wtg-'+e[3],pick(cn,hl),e[4],e[1]+e[2]);}
    }
    if(e[0]==='r'){var a1=u(A,B),b1=u(A,Q[e[3]]),k=8,q1=[F(A[0]+a1[0]*k),F(A[1]+a1[1]*k)],q2=[F(q1[0]+b1[0]*k),F(q1[1]+b1[1]*k)],q3=[F(A[0]+b1[0]*k),F(A[1]+b1[1]*k)];
      out+=`<path class="wtg-ra" data-k="${e[1]}" d="M${q1}L${q2}L${q3}"/>`;}
    if(e[0]==='a'){
      var C2=Q[e[3]],f1=Math.atan2(B[1]-A[1],B[0]-A[0])/RD,f2=Math.atan2(C2[1]-A[1],C2[0]-A[0])/RD,sw=((f2-f1)%360+360)%360;
      if(!e[6]&&sw>180){var tt=f1;f1=f2;sw=360-sw;}
      // the label sits on the bisector, inside the triangle (bisector length bl), clear of both arms
      var p1=dst(A,B),p2=dst(A,C2),la=Math.min(p1,p2),bl=2*p1*p2*Math.cos(sw/2*RD)/(p1+p2),r=e[6]?12:Math.min(sw<35?24:sw<70?17:sw<100?14:11,.4*la),hw=String(e[4]).replace(/[₁₂]/g,'').length*3.6+2,
        nd=Math.max(...[f1,f1+sw].map(f=>hw*ab(Math.sin(f*RD))+6*ab(Math.cos(f*RD))+2)),lr=e[6]?r+15:Math.max(r+8,nd/Math.sin(Math.min(sw,150)/2*RD)),mid=f1+sw/2;
      if(e[7]==='m');else if(e[7]) lr=Math.min(lr,Math.max(r+9,.5*dst(A,Q[e[7]])));else if(!e[6]&&lr>.8*bl) lr=-(hw+16);
      var gh=`<g class="wtg-a wtg-${e[5]}" data-k="${e[1]}"><path d="M${at(A,r,f1)}A${F(r)} ${F(r)} 0 ${sw>180?1:0} 1 ${at(A,r,f1+sw)}"/>`,
        lt=p=>tx('',p,e[4],e[1]).replace(' class=""','')+'</g>',lp=e[7]==='m'?[F(A[0]-Math.sign(B[0]-A[0])*4),F(A[1]+19)]:(p=>[p[0],F(p[1]+4)])(at(A,lr,mid));
      if(e[4]==='') top+=gh+'</g>';else if(e[6]) dl.push([A,r,f1,sw,hw,gh,lt]);else{bx.push(bo(lp,hw,5.5));top+=gh+lt(lp);}
    }
    if(e[0]==='v') top+=tx('wtg-v',VP[e[1]],e[2],e[1]);
  });
  // a bearing label: on the bisector of its arc if that is clear, else further out or turned along the arc
  dl.forEach(([A,r,f1,sw,hw,gh,lt])=>{
    // (last resort for a thin wedge: a little outside it, beside the north line or the leg)
    var cn=[];[.5,.4,.6,.3,.7,.2,.8,.12,.88,-1,2].forEach(fr=>[15,21,28,36,46,58].forEach(k=>cn.push([k+90*ab(fr-.5),(p=>[p[0],F(p[1]+4)])(at(A,r+k,fr<0?f1-28:fr>1?f1+sw+28:f1+sw*fr))])));
    top+=gh+lt(pick(cn.sort((a,b)=>a[0]-b[0]).map(c=>c[1]),hw));});
  return `<svg class="wtg-fig" viewBox="0 0 ${W} ${H}" aria-hidden="true">${out}${top}</svg>`;
}

const LS=['ABC','PQR','XYZ','LMN','DEF'];
// letters: the set, and which letter sits at canonical vertex 0, 1, 2; side i is opposite vertex i
function names(z){var s=LS[z.ls],p=z.pm,v=p.map(i=>s[i]),sd=[1,2,0].map((x,i)=>[v[(i+1)%3],v[(i+2)%3]].sort((a,b)=>s.indexOf(a)-s.indexOf(b)).join(''));return {s,v,sd};}
// canonical triangle from its angles and one side: V0 at the origin, V1 along the x-axis, V2 above
function tri3(al,s0){var k=s0/sn(al[0]),sd=al.map(a=>k*sn(a));return {al,sd,P:{0:[0,0],1:[sd[2],0],2:[sd[1]*cs(al[0]),sd[1]*sn(al[0])]}};}
// turn a triangle so side j is the base with the third vertex above it
function baseRot(P,j){var a=P[(j+1)%3],b=P[(j+2)%3],c=P[j],f=Math.atan2(b[1]-a[1],b[0]-a[0]),y=-(c[0]-a[0])*Math.sin(f)+(c[1]-a[1])*Math.cos(f);return -f/RD+(y<0?180:0);}

const OBJ=['tower','tree','flagpole','building'],CLF=['cliff','lighthouse'];
const FN={sin:sn,cos:cs,tan:tn},INV={sin:asn,cos:acs,tan:atn},PR={sin:['O','H'],cos:['A','H'],tan:['O','A']},MN={sin:'SOH',cos:'CAH',tan:'TOA'},
  WD={O:'opposite',A:'adjacent',H:'hypotenuse'},SI={O:0,H:1,A:2};
const CR=(a,b,f)=>`Check the ratio: label the sides from the angle. You have the ${WD[a]} and the ${WD[b]}, so use ${f} (${MN[f]}).`,
  RAD='Your calculator is in radians: switch it to degrees (DEG or D) and work it out again.';

const list=a=>a.length>1?a.slice(0,-1).join(', ')+' and '+a[a.length-1]:a[0];

/* right-angled triangles: θ at V0, the right angle at V1; O = side 0, H = side 1, A = side 2. z.un: 'O', 'A', 'H' or
 't' (the angle); z.gv the given lengths (in the order of PR[f] for an angle). z.cx: a drawn context (no letters). */
function right(z){
  var f=z.f,th,S={},cx=z.cx,nm=cx?null:names(z),u=z.u,U=v=>v+' '+u,unk=z.un,given=PR[f].filter(x=>x!==unk),gv=z.gv;
  if(unk==='t'){S[PR[f][0]]=gv[0];S[PR[f][1]]=gv[1];th=f==='tan'?atn(S.O/S.A):f==='sin'?asn(S.O/S.H):acs(S.A/S.H);}
  else{th=z.t;S[given[0]]=gv[0];}
  var H=S.H||(S.O?S.O/sn(th):S.A/cs(th)),O=H*sn(th),A=H*cs(th),V=unk==='t'?th:{O,A,H}[unk];
  if(!(V>=1&&V<1000)||th<17||th>73||(unk==='t'?edge(V,1):edge(V,k3(V)))) return null;
  var SN=cx?cx.sn:{O:nm.sd[0],H:nm.sd[1],A:nm.sd[2]},sym=unk==='t'?'θ':z.w||'x',lab={},cls={},dep=cx&&cx.dep;
  ['O','A','H'].forEach(k=>{lab[k]=k===unk?sym:S[k]!=null?U(g1(S[k])):'';cls[k]=k===unk?'u':S[k]!=null?'g':'n';});
  var P={0:[0,0],1:[A,0],2:[A,O]},it=[];
  if(cx){it.push(['g','0','1']);if(dep){P.h=[A-Math.max(.7*A,.55*O),O];it.push(['h','2','h']);}}
  ['O','H','A'].forEach(k=>{var i=SI[k];it.push(['s',String((i+1)%3),String((i+2)%3),cls[k],lab[k],cx&&k==='O'&&cx.obj?'obj':cx&&k==='H'&&cls.H==='n'?'sight':'']);});
  it.push(['r','1','0','2']);
  var T=unk==='t'?'θ':dg(th);
  it.push(dep?['a','2','h','0',T,unk==='t'?'u':'g']:['a','0','1','2',T,unk==='t'?'u':'g']);
  if(cx&&cx.kite) it.push(['k','2']);
  if(!cx) nm.v.forEach((x,i)=>it.push(['v',String(i),x]));
  var o={rot:cx?0:z.rot,fl:z.fl,t:['0','1','2']},fig=draw(P,it,o);
  var txt=cx?cx.txt:unk==='t'?`Triangle ${nm.s} has a right angle at ${nm.v[1]}. ${list(given.length?given:PR[f]).replace(/[OAH]/g,k=>`${SN[k]} = ${U(g1(S[k]))}`)}. Find θ, the size of angle ${nm.v[0]}.`:
    `Triangle ${nm.s} has a right angle at ${nm.v[1]}. Angle ${nm.v[0]} = ${dg(th)} and ${SN[given[0]]} = ${U(g1(S[given[0]]))}. Find x, the length of ${SN[unk]}.`;
  // worked solution: label the sides (and the picture), choose the ratio, substitute, rearrange or inverse, calculate
  var st=[],sl=[],q1=PR[f][0],q2=PR[f][1],val=k=>k===unk?C('u',sym):C('g',g1(S[k])),slip=(v,m)=>sl.push([v,m]),others=['sin','cos','tan'].filter(x=>x!==f);
  if(dep) st.push(row('l','angles',`the angle of depression from the top equals the angle of elevation from the boat (alternate angles): ${T}`));
  st.push(row('l','label',`from the angle ${T}: `+['O','A','H'].map(k=>`${WD[k]}${cx?'':' '+SN[k]} ${k===unk?'= '+C('u',sym):S[k]!=null?'= '+C('g',U(g1(S[k]))):'(not needed)'}`).join(', ')),
    vis(draw(P,it.map(e=>{if(e[0]!=='s') return e;var k=['O','H','A'][3-(+e[1])-(+e[2])];return ['s',e[1],e[2],e[3],{O:'opp',A:'adj',H:'hyp'}[k]+(e[4]?' '+e[4]:''),e[5]];}),o)),
    row('r','choose',`${WD[q1]} and ${WD[q2]}: ${MN[f]}, ${f} θ = ${q1} ÷ ${q2}`));
  if(unk==='t'){
    var r=S[q1]/S[q2];
    st.push(row('s','substitute',`${f} θ = ${val(q1)} ÷ ${val(q2)} = ${cut(r)}`),row('c','inverse',`θ = ${f}⁻¹(${cut(r)}) = ${cut(V)}°`));
    slip(r,`That is ${f} θ, a ratio. Use ${f}⁻¹ (shift ${f}) to turn it into the angle.`);
    others.forEach(x=>{if(x==='tan'||r<1) slip(INV[x](r),CR(q1,q2,f));});
    slip(Math['a'+f](r),RAD);slip(90-V,`That is the other angle. Label the sides from θ: the opposite side is the one across from θ.`);
  } else {
    var top=unk===q1,kk=S[top?q2:q1],fx=FN[f](th);
    st.push(row('s','substitute',`${f} ${T} = ${val(q1)} ÷ ${val(q2)}`),
      row('e','rearrange',`${C('u',sym)} = ${C('g',g1(kk))} ${top?'×':'÷'} ${f} ${T}`),row('c','calculate',`${sym} = ${cut(V)}`));
    slip(top?kk/fx:kk*fx,top?`${sym} is on the top of the fraction: multiply, ${sym} = ${g1(kk)} × ${f} ${T}.`:`${sym} is on the bottom of the fraction: divide, ${sym} = ${g1(kk)} ÷ ${f} ${T}.`);
    others.forEach(x=>slip(top?kk*FN[x](th):kk/FN[x](th),CR(q1,q2,f)));
    slip(top?kk*Math[f](th):kk/Math[f](th),RAD);
  }
  return fin({V,m:unk==='t'?'a':'s',u,sym,txt,fig,st,sl,gen:unk==='t'?`Label the sides from θ, choose ${MN[f]} and use ${f}⁻¹.`:`Label the sides from the angle, choose sin, cos or tan (SOH CAH TOA), then rearrange.`});
}
// angles of elevation and depression, a kite, a ladder: drawn upright, no letters
function ctx(z){
  var v=z.v,ob=OBJ[z.o%4],cl=CLF[z.o%2],a=z.a,b=z.b,t=z.t,c={sn:{},obj:1},w='x';
  if(v===0){z.f='tan';z.un='O';z.gv=[a];w='h';c.txt=`From a point on level ground ${a} m from the foot of a ${ob}, the angle of elevation of the top of the ${ob} is ${dg(t)}. Find h, the height of the ${ob}.`;}
  if(v===1){z.f='tan';z.un='t';z.gv=[b,a];c.txt=`A ${ob} is ${b} m tall. From a point on level ground ${a} m from its foot, find θ, the angle of elevation of the top of the ${ob}.`;}
  if(v===2){z.f='tan';z.un='A';z.gv=[b];w='d';c.dep=1;c.txt=`From the top of a ${b} m ${cl}, the angle of depression of a boat at sea is ${dg(t)}. Find d, the distance from the boat to the foot of the ${cl}.`;}
  if(v===3){z.f='tan';z.un='t';z.gv=[b,a];c.dep=1;c.txt=`A boat at sea is ${a} m from the foot of a ${b} m ${cl}. Find θ, the angle of depression of the boat from the top of the ${cl}.`;}
  if(v===4){z.f='sin';z.un='O';z.gv=[a];w='h';c.obj=0;c.kite=1;c.txt=`A kite string ${a} m long is pulled tight from a point on level ground and makes an angle of elevation of ${dg(t)}. Find h, the height of the kite above the ground.`;}
  if(v===5){z.f='cos';z.un='A';z.gv=[a];w='d';c.txt=`A ${a} m ladder leans against a vertical wall and makes an angle of ${dg(t)} with the level ground. Find d, the distance from the foot of the ladder to the wall.`;}
  z.cx=c;z.w=w;z.u='m';z.fl=z.fl&&!c.dep;
  return right(z);
}

/* other triangles, canonical V0, V1, V2 (side i opposite V i): ss sine rule side, ss3 the same after the angle sum,
 sa sine rule angle (opposite the shorter side: never ambiguous), cs/ca cosine rule side/angle, ar ½ab sin C. z.ch: gold. */
function other(z){
  var k=z.k,nm=names(z),u=z.u,U=v=>v+' '+u,al,s0,T,gs=[],ga=[],V,unk,st=[],sl=[],slip=(v,m)=>sl.push([v,m]);
  if(k==='ss'||k==='ss3'){al=k==='ss'?[z.a0,z.a1,180-z.a0-z.a1]:[z.a0,180-z.a0-z.a2,z.a2];s0=z.s0;T=tri3(al,s0);gs=[0];ga=k==='ss'?[0,1]:[0,2];unk=['s',1];}
  if(k==='sa'){var r0=z.s1*sn(z.a0)/z.s0,a1=asn(r0);al=[z.a0,a1,180-z.a0-a1];T=tri3(al,z.s0);T.sd[1]=z.s1;gs=[0,1];ga=[0];unk=['a',1];}
  if(k==='cs'||k==='ar'){var x2=z.s1*z.s1+z.s2*z.s2-2*z.s1*z.s2*cs(z.a0),x=Math.sqrt(x2),b1=acs((x2+z.s2*z.s2-z.s1*z.s1)/(2*x*z.s2));al=[z.a0,b1,180-z.a0-b1];T=tri3(al,x);T.sd[1]=z.s1;T.sd[2]=z.s2;gs=[1,2];ga=[0];unk=k==='cs'?['s',0]:['r'];}
  if(k==='ca'){var q=[z.s0,z.s1,z.s2],ang=i=>acs((q[(i+1)%3]**2+q[(i+2)%3]**2-q[i]**2)/(2*q[(i+1)%3]*q[(i+2)%3]));al=[ang(0),ang(1),180-ang(0)-ang(1)];T=tri3(al,z.s0);T.sd=q.slice();gs=[0,1,2];unk=['a',0];}
  if(!T||al.some(a=>!(a>=20))||Math.max(...al)>130||Math.max(...T.sd)/Math.min(...T.sd)>4.5) return null;
  var sd=T.sd,v=nm.v,SD=nm.sd,area=.5*sd[1]*sd[2]*sn(al[0]);
  V=unk[0]==='s'?sd[unk[1]]:unk[0]==='a'?al[unk[1]]:area;
  if(!(V>=1&&V<1000)||edge(V,unk[0]==='a'?1:k3(V))) return null;
  var sym=unk[0]==='a'?'θ':unk[0]==='r'?'area':'x',it=[],G=i=>C('g',g1(sd[i])),A=i=>C('g',dg(al[i]));
  [0,1,2].forEach(i=>{var us=unk[0]==='s'&&unk[1]===i,g=gs.includes(i);it.push(['s',String((i+1)%3),String((i+2)%3),us?'u':g?'g':'n',us?'x':g?U(g1(sd[i])):'']);});
  [0,1,2].forEach(i=>{var ua=unk[0]==='a'&&unk[1]===i;if(ua||ga.includes(i)) it.push(['a',String(i),String((i+1)%3),String((i+2)%3),ua?'θ':dg(al[i]),ua?'u':'g']);});
  v.forEach((x,i)=>it.push(['v',String(i),x]));
  var fig=draw(T.P,it,{rot:baseRot(T.P,sd.indexOf(Math.max(...sd))),fl:z.fl,t:['0','1','2'],area:unk[0]==='r'});
  var by=(a,b)=>a[0]<b[0]?-1:1,ag=ga.map(i=>[v[i],`angle ${v[i]} = ${dg(al[i])}`]).sort(by),sg=gs.map(i=>[SD[i],`${SD[i]} = ${U(g1(sd[i]))}`]).sort(by),
    giv=(k==='cs'||k==='ar'?sg.concat(ag):ag.concat(sg)).map(x=>x[1]);
  var rule=k[0]==='s'?'the sine rule':'the cosine rule',ask=unk[0]==='s'?`x, the length of ${SD[unk[1]]}`:unk[0]==='a'?`θ, the size of angle ${v[unk[1]]}`:'';
  var txt=`In triangle ${nm.s}, ${list(giv)}. `+(unk[0]==='r'?`Find the area of triangle ${nm.s}.`:z.ch?`Find ${ask}.`:`Use ${rule} to find ${ask}.`);
  if(z.ch) st.push(row('r','choose',{ss:'two angles and the side opposite one of them: the sine rule',ss3:'two angles and a side: find the third angle, then use the sine rule',
    sa:'two sides and the angle opposite one of them: the sine rule',cs:'two sides and the angle between them: the cosine rule',ca:'three sides and no angle: the cosine rule',
    ar:'two sides and the angle between them: area = ½ab sin C'}[k]));
  if(k==='ss'||k==='ss3'){
    if(k==='ss3') st.push(row('l','angle sum',`angle ${v[1]} = 180° − ${dg(al[0])} − ${dg(al[2])} = ${dg(al[1])}`));
    st.push(row('r','sine rule',`${SD[1]} ÷ sin ${v[1]} = ${SD[0]} ÷ sin ${v[0]}`),row('s','substitute',`${C('u','x')} ÷ sin ${dg(al[1])} = ${G(0)} ÷ sin ${A(0)}`),
      row('e','rearrange',`${C('u','x')} = ${G(0)} × sin ${dg(al[1])} ÷ sin ${A(0)}`),row('c','calculate',`x = ${cut(V)}`));
    slip(sd[0]*sn(al[0])/sn(al[1]),`Pair each side with the sine of the angle opposite it: x is opposite angle ${v[1]}, ${sd[0]} ${u} is opposite angle ${v[0]}.`);
    if(k==='ss3') slip(sd[0]*sn(al[2])/sn(al[0]),`x is opposite angle ${v[1]}, not angle ${v[2]}. Find angle ${v[1]} first: the angles add up to 180°.`);
    slip(sd[0]*Math.sin(al[1])/Math.sin(al[0]),RAD);
  }
  if(k==='sa'){
    var r1=sd[1]*sn(al[0])/sd[0];
    st.push(row('r','sine rule',`sin θ ÷ ${SD[1]} = sin ${v[0]} ÷ ${SD[0]}`),row('s','substitute',`sin θ = ${G(1)} × sin ${A(0)} ÷ ${G(0)} = ${cut(r1)}`),
      row('c','inverse',`θ = sin⁻¹(${cut(r1)}) = ${cut(V)}°`),row('l','one answer',`${SD[1]} is shorter than ${SD[0]}, so θ is smaller than angle ${v[0]}: θ is acute, so there is only one answer`));
    slip(r1,'That is sin θ, a ratio. Use sin⁻¹ (shift sin) to find the angle.');slip(180-V,`θ is opposite the shorter side, so it is smaller than angle ${v[0]}: here θ is acute.`);
    if(sd[0]*sn(al[0])/sd[1]<1) slip(asn(sd[0]*sn(al[0])/sd[1]),`Pair each side with the sine of the angle opposite it: θ is opposite ${SD[1]}.`);
    slip(Math.asin(r1),RAD);
  }
  if(k==='cs'){
    var p=2*sd[1]*sd[2],x2=sd[1]**2+sd[2]**2-p*cs(al[0]);
    st.push(row('r','cosine rule',`${SD[0]}² = ${SD[1]}² + ${SD[2]}² − 2 × ${SD[1]} × ${SD[2]} × cos ${v[0]}`),
      row('s','substitute',`${C('u','x')}² = ${G(1)}² + ${G(2)}² − 2 × ${G(1)} × ${G(2)} × cos ${A(0)} = ${n4(sd[1]**2)} + ${n4(sd[2]**2)} − ${n4(p)} × cos ${dg(al[0])} = ${cut(x2)}`),
      row('c','square root',`x = √${cut(x2)} = ${cut(V)}`));
    slip(x2,'That is x². Take the square root.');slip(Math.sqrt(sd[1]**2+sd[2]**2+p*cs(al[0])),'The cosine rule subtracts 2bc cos A: a² = b² + c² − 2bc cos A.');
    slip(Math.sqrt((sd[1]**2+sd[2]**2-p)*cs(al[0])),'Work out 2bc cos A first, then subtract it from b² + c².');slip(Math.sqrt(sd[1]**2+sd[2]**2-p*Math.cos(al[0])),RAD);
  }
  if(k==='ca'){
    var N=sd[1]**2+sd[2]**2-sd[0]**2,D=2*sd[1]*sd[2],rc=N/D;
    st.push(row('r','cosine rule',`cos ${v[0]} = (${SD[1]}² + ${SD[2]}² − ${SD[0]}²) ÷ (2 × ${SD[1]} × ${SD[2]})`),
      row('s','substitute',`cos θ = (${G(1)}² + ${G(2)}² − ${G(0)}²) ÷ (2 × ${G(1)} × ${G(2)}) = ${n4(N)} ÷ ${n4(D)} = ${cut(rc)}`),
      row('c','inverse',`θ = cos⁻¹(${cut(rc)}) = ${cut(V)}°`));
    if(rc>0) slip(rc,'That is cos θ. Use cos⁻¹ (shift cos) to find the angle.');
    slip(al[1],(m=>(slip(al[2],m),m))(`The side opposite θ is ${SD[0]}: that is the one you subtract.`));slip(Math.acos(rc),RAD);
  }
  if(k==='ar'){
    st.push(row('r','formula',`area = ½ × ${SD[1]} × ${SD[2]} × sin ${v[0]}, using the angle between the two sides`),
      row('s','substitute',`area = ½ × ${G(1)} × ${G(2)} × sin ${A(0)}`),row('c','calculate',`area = ${cut(V)}`));
    slip(2*V,'Area = ½ab sin C: you missed the ½.');slip(.5*sd[1]*sd[2],'Multiply by sin C as well: area = ½ab sin C.');
    slip(.5*sd[1]*sd[2]*cs(al[0]),'Use sin of the angle, not cos: area = ½ab sin C.');slip(.5*sd[1]*sd[2]*Math.sin(al[0]),RAD);
  }
  return fin({V,m:unk[0]==='a'?'a':'s',u:unk[0]==='r'?u+'²':u,sym,txt,fig,st,sl,gen:k[0]==='s'?'Pair each side with the sine of the angle opposite it, then rearrange.':k==='ar'?'Area = ½ab sin C, with C the angle between sides a and b.':'Use the cosine rule: the side opposite the angle is the one on its own (or subtracted).'});
}

/* bearings: a journey of two legs (cosine rule for the distance back), or the back bearing */
const WHO=[['A ship','sails','a port'],['A hiker','walks','a camp'],['A drone','flies','a base']];
function bear(z){
  var st=[],sl=[],slip=(v,m)=>sl.push([v,m]);
  if(z.k==='bb'){
    var A=z.l[0],B=z.l[1],t=z.t,V=(t+180)%360,P={[A]:[0,0],[B]:[sn(t),cs(t)]};P['n'+A]=[0,.5];P['n'+B]=[P[B][0],P[B][1]+.5];
    var fig=draw(P,[['n',A],['n',B],['s',A,B,'n',''],['a',A,'n'+A,B,b3(t),'g',1],['a',B,'n'+B,A,'?','u',1],['v',A,A],['v',B,B]],{c:[A,B],m:30,nv:1});
    st.push(row('l','back bearing',t<180?`${b3(t)} is less than 180°, so add 180°: ${t}° + 180° = ${b3(V)}`:`${b3(t)} is 180° or more, so subtract 180°: ${t}° − 180° = ${b3(V)}`));
    slip(t,`That is the bearing of ${B} from ${A}. Stand at ${B}, face north and turn clockwise to face ${A}.`);slip(360-t,'Bearings are measured clockwise from north. The back bearing is 180° different.');
    if(t>=180) slip(t+180,'A bearing is less than 360°: subtract 180° instead.');
    return fin({V,m:'b',u:'',sym:'bearing',txt:`The bearing of ${B} from ${A} is ${b3(t)}. Find the bearing of ${A} from ${B}.`,fig,st,sl,gen:'The back bearing differs by 180°: add 180° or subtract 180°.'});
  }
  var t1=z.t1,t2=z.t2,d1=z.d1,d2=z.d2,w=WHO[z.w%3],back=(t1+180)%360,df=ab(back-t2),be=df>180?360-df:df;
  var x2=d1*d1+d2*d2-2*d1*d2*cs(be),V=Math.sqrt(x2);
  if(be<40||be>130||Math.max(d1,d2)>2*Math.min(d1,d2)||!(V>=1)||edge(V,k3(V))) return null;
  // a bearing within 12° of north leaves no room for its label beside the N line
  if(Math.min(t1,360-t1)<12||Math.min(t2,360-t2)<12) return null;
  var Q=[d1*sn(t1),d1*cs(t1)],R=[Q[0]+d2*sn(t2),Q[1]+d2*cs(t2)],Ln=.28*Math.max(d1,d2),P={P:[0,0],Q,R,nP:[0,Ln],nQ:[Q[0],Q[1]+Ln]};
  var fig=draw(P,[['n','P'],['n','Q'],['s','P','Q','g',g1(d1)+' km'],['s','Q','R','g',g1(d2)+' km'],['s','P','R','u','x'],
    ['a','P','nP','Q',b3(t1),'g',1],['a','Q','nQ','R',b3(t2),'g',1],['v','P','P'],['v','Q','Q'],['v','R','R']],{t:['P','Q','R'],c:['P','Q','R'],nv:1});
  st.push(row('l','at Q',`the bearing of P from Q is ${b3(t1)} ${t1<180?'+':'−'} 180° = ${b3(back)}`),
    row('l','angle Q',`angle PQR = ${df>180?'360° − (':''}${Math.max(back,t2)}° − ${Math.min(back,t2)}°${df>180?')':''} = ${dg(be)}`),
    row('r','cosine rule',`PR² = PQ² + QR² − 2 × PQ × QR × cos Q`),
    row('s','substitute',`${C('u','x')}² = ${C('g',g1(d1))}² + ${C('g',g1(d2))}² − 2 × ${C('g',g1(d1))} × ${C('g',g1(d2))} × cos ${dg(be)} = ${cut(x2)}`),
    row('c','square root',`x = √${cut(x2)} = ${cut(V)}`));
  slip(Math.sqrt(d1*d1+d2*d2-2*d1*d2*cs(180-be)),'Use the angle inside the triangle at Q: find the bearing of P from Q first, then the angle between QP and QR.');
  slip(d1+d2,'The distance PR is a straight line, shorter than the two legs together: use the cosine rule.');slip(x2,'That is x². Take the square root.');
  slip(Math.sqrt(d1*d1+d2*d2-2*d1*d2*Math.cos(be)),RAD);
  return fin({V,m:'s',u:'km',sym:'x',txt:`${w[0]} ${w[1]} ${g1(d1)} km from ${w[2]} P on a bearing of ${b3(t1)} to a point Q, then ${g1(d2)} km on a bearing of ${b3(t2)} to a point R. Find x, the distance PR.`,
    fig,st,sl,gen:'Find the angle PQR from the bearings (draw the north line at Q), then use the cosine rule.'});
}

/* the ambiguous case of the sine rule: angle A, AC and BC < AC; B can sit at B₁ (θ₁ acute) or B₂ (θ₂ = 180° − θ₁) */
function amb(z){
  var a0=z.a0,b=z.b,a=z.a,u=z.u,r=b*sn(a0)/a,B1=asn(r),B2=180-B1,h=b*sn(a0),e=Math.sqrt(a*a-h*h),cx=b*cs(a0);
  if(!(a<b&&r<.985&&B1-a0>=12&&180-a0-B1>=14&&cx-e>=.25*(cx+e))||edge(B1,1)) return null;
  var P={A:[0,0],B:[cx+e,0],C:[cx,h],D:[cx-e,0]},st=[],sl=[],slip=(v,m)=>sl.push([v,m]);
  var fig=draw(P,[['s','A','B','n',''],['s','A','C','g',g1(b)+' '+u],['s','C','B','g',g1(a)+' '+u],['s','C','D','g',g1(a)+' '+u,'alt'],
    ['a','A','B','C',dg(a0),'g',0,'m'],['a','B','A','C','θ₁','u'],['a','D','A','C','θ₂','u',0,'A'],['v','A','A'],['v','C','C'],['v','B','B₁'],['v','D','B₂']],{t:['A','B','C'],c:['A','B','C'],fl:z.fl});
  st.push(row('l','ambiguous',`BC is shorter than AC and angle A is acute: the arc of radius BC from C cuts the base twice`),
    row('r','sine rule',`sin B ÷ AC = sin A ÷ BC`),row('s','substitute',`sin B = ${C('g',g1(b))} × sin ${C('g',dg(a0))} ÷ ${C('g',g1(a))} = ${cut(r)}`),
    row('c','first',`θ₁ = sin⁻¹(${cut(r)}) = ${cut(B1)}°`),row('c','second',`θ₂ = 180° − θ₁ = ${cut(B2)}°`),
    row('l','check',`A + θ₂ = ${dg(a0)} + ${d1(B2)}° is less than 180°, so both triangles exist`));
  slip(r,'That is sin B. Use sin⁻¹ to find the angle, then 180° minus it for the second angle.');slip(Math.asin(r),RAD);
  return fin({V:B1,V2:B2,m:'aa',u:'°',sym:'θ',txt:`Ambiguous case: in triangle ABC, angle A = ${dg(a0)}, AC = ${g1(b)} ${u} and BC = ${g1(a)} ${u}. B could be at B₁ or B₂. Find both possible sizes of angle B, θ₁ and θ₂.`,
    fig,st,sl,gen:'Find θ₁ with the sine rule and sin⁻¹; the second angle is θ₂ = 180° − θ₁.'});
}

// rounding, the answer, the checker
function fin(q){
  var V=q.V,a,st=q.st;
  if(q.m==='s'){a=s3(V)+(q.u?' '+q.u:'');if(!ex(V,k3(V))) st.push(row('o','round',`${cut(V)} ≈ ${s3(V)} (3 s.f.)`));}
  if(q.m==='a'){a=d1(V)+'°';if(!ex(V,1)) st.push(row('o','round',`${cut(V)}° ≈ ${d1(V)}° (1 d.p.)`));}
  if(q.m==='b') a=b3(V);
  if(q.m==='aa'){a=d1(V)+'° or '+d1(q.V2)+'°';st.push(row('o','round',`θ₁ ≈ ${d1(V)}°, θ₂ ≈ ${d1(q.V2)}° (1 d.p.)`));}
  st.push({k:'tg',f:'fin',html:`<span class="wtg-row wtg-fin"><span class="ws-m">${q.sym} = <b class="wtg-a">${a}</b></span></span>`});
  var far=x=>q.m==='s'?ab(x-V)>.01*V:ab(x-V)>.3&&(q.m!=='aa'||ab(x-q.V2)>.3);
  var o={k:q.m,V,V2:q.V2,m:q.m,text:q.txt,equation:true,steps:st,answerText:a,gen:q.gen,slips:q.sl.filter(x=>isFinite(x[0])&&x[0]>0&&far(x[0])),
    html:`<span class="wtg-q">${q.fig}<span class="wtg-qt">${q.txt}</span></span>`,answerHtml:`<span class="ws-m wtg-a">${a}</span>`};
  o.check=x=>check(o,x);
  return o;
}
const no=(kind,feedback)=>({correct:false,kind,feedback});
function rd(s){
  if(/sin|cos|tan|√/.test(s)) return {err:'Work it out on your calculator and type the number.'};
  if(/^\d*,\d+$/.test(s)) return {err:'Use a decimal point, not a comma.'};
  var m=s.match(/^(-?)(\d*)(?:\.(\d+))?$/);
  if(!m||!(m[2]||m[3])) return {err:'Type a number, for example 12.4 or 35.2.'};
  return {t:+s,dp:(m[3]||'').length,sig:(m[3]?m[2]+m[3]:m[2].replace(/0+$/,'')).replace(/^0+/,'').length,int:m[2]||''};
}
// 2 right, 1 right from rounded working, 0 not
function hit(q,n,V){
  if(ab(n.t-V)<1e-9||ab(n.t-+(q.m==='s'?s3:d1)(V))<1e-9) return 2;
  var h=.5*P10(-n.dp)+1e-9;
  if(q.m==='s') return n.sig>=3&&ab(n.t-V)<=h?2:n.sig>=3&&ab(n.t-V)<=.003*V?1:0;
  return n.dp>=1&&ab(n.t-V)<=h?2:n.dp>=1&&ab(n.t-V)<=.1?1:0;
}
const YES=(q,h)=>({correct:true,feedback:h===2?'Correct!':`Correct. To ${q.m==='s'?'3 s.f.':'1 d.p.'} it is ${q.answerText}: keep the full calculator value until the end.`});
function check(q,s0){
  var s=String(s0==null?'':s0).toLowerCase().replace(/[−–—]/g,'-').replace(/[≈~]/g,'=')
    .replace(/(^|[^a-z])(cm|mm|km|m|metres?|meters?|centimetres?|millimetres?|kilometres?|units?|degrees?|deg|sq|square)(?![a-z])(\^?2)?/g,'$1 ').replace(/[°²]/g,' ')
    .replace(/(θ|theta|x|h|d|area|angle|bearing|b)\s*[₁₂12]?\s*=/g,' ').replace(/^\s*=/,'').replace(/\s+/g,' ').trim();
  if(!s) return no('parse','Type your answer first.');
  if(q.m==='aa'){
    var ps=s.split(/\s*(?:\bor\b|\band\b|,|;|&|\s)\s*/).filter(Boolean);
    if(ps.length>2) return no('parse','Type the two angles, for example 48.6 or 131.4.');
    var ns=ps.map(rd),bad=ns.find(n=>n.err);if(bad) return no('parse',bad.err);
    var h1=ns.map(n=>hit(q,n,q.V)),h2=ns.map(n=>hit(q,n,q.V2));
    if(ns.length===2&&(h1[0]&&h2[1]||h1[1]&&h2[0])) return YES(q,Math.min(Math.max(h1[0],h1[1]),Math.max(h2[0],h2[1])));
    if(h1.some(x=>x)) return no('wrong',`${d1(q.V)}° is one answer. The other is obtuse: θ₂ = 180° − θ₁.`);
    if(h2.some(x=>x)) return no('wrong','That is the obtuse answer. Find the acute one too: θ₁ = sin⁻¹(…), then θ₂ = 180° − θ₁.');
    for(var x of q.slips) if(ns.some(n=>ab(n.t-x[0])<=Math.max(.5*P10(-n.dp),.1))) return no('wrong',x[1]);
    return no('wrong',ns.length<2?'There are two possible angles: give both, for example 48.6 or 131.4.':q.gen);
  }
  var n=rd(s);if(n.err) return no('parse',n.err);
  var V=q.V,t=n.t;
  if(q.m==='b'){
    if(t>=360) return no('wrong','A bearing is less than 360°.');
    if(ab(t-V)<1e-9) return n.int.length<3?no('parse',`Write a bearing with three figures, for example ${b3(V)}.`):{correct:true,feedback:'Correct!'};
  } else {
    var h=hit(q,n,V);if(h) return YES(q,h);
    if(ab(t-V)<=.5*P10(-n.dp)||q.m==='s'&&n.sig<3&&ab(t-+V.toPrecision(Math.max(1,n.sig)))<1e-9) return no('wrong',q.m==='s'?'Nearly: give your answer to 3 significant figures.':'Nearly: give the angle to 1 decimal place.');
  }
  for(var y of q.slips) if(ab(t-y[0])<=Math.max(.5*P10(-n.dp),q.m==='b'?0:.003*y[0])+1e-9) return no('wrong',y[1]);
  if(t<=0) return no('wrong',q.m==='s'?'A length is always positive.':'Angles and bearings here are positive.');
  if(q.m==='s'&&ab(t-V)<.05*V) return no('wrong',n.sig<3?'Nearly: give your answer to 3 significant figures.':'Close: check your rounding, and keep the full calculator value until the end.');
  if(q.m==='a'&&ab(t-V)<1) return no('wrong',n.dp<1?'Nearly: give the angle to 1 decimal place.':'Close: check your rounding, and keep the full calculator value until the end.');
  return no('wrong',q.gen);
}

// levels
const W=(w,mk)=>({w,make:mk}),UN=r=>r.pick(['cm','cm','m','mm']),ROT=r=>r.pick([0,0,90,180,270,20,-25,145,200,320]),
  LEN=r=>r()<.55?r.int(3,30):r.int(25,180)/10,LN2=r=>r()<.6?r.int(4,24):r.int(40,240)/10,
  PM=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]],BASE=r=>({ls:r.int(0,4),pm:r.pick(PM),fl:r()<.5,u:UN(r),j:r.int(0,2)});
function rtAngle(r){
  var f=r.pick(['sin','cos','tan']),a=LEN(r),b;
  if(f==='tan'){b=LEN(r);if(a/b<.33||a/b>3||a===b) return null;}else{if(a<4) a+=4;b=+(a*(.3+.63*r())).toFixed(1);if(b<1.5) return null;}
  return Object.assign(BASE(r),{f,un:'t',gv:f==='tan'?[a,b]:[b,a],rot:ROT(r)});
}
function nr(r,k,ch){
  var z=Object.assign(BASE(r),{k,ch});
  if(k==='ss'||k==='ss3'){z.a0=r.int(25,110);z[k==='ss'?'a1':'a2']=r.int(25,155-z.a0);z.s0=LN2(r);}
  if(k==='sa'){z.a0=r.int(30,125);z.s0=LN2(r)+3;z.s1=+(z.s0*(.35+.5*r())).toFixed(1);}
  if(k==='cs'||k==='ar'){z.a0=r.int(25,145);z.s1=LN2(r);z.s2=LN2(r);if(z.a0===90||z.s1===z.s2) return null;}
  if(k==='ca'){z.s1=LN2(r);z.s2=LN2(r);var lo=ab(z.s1-z.s2),hi=z.s1+z.s2;z.s0=+(lo+(hi-lo)*(.15+.7*r())).toFixed(1);if(z.s0===z.s1||z.s0===z.s2) return null;}
  return z;
}
var levels={
  bronze:{label:'Bronze',templates:[
    W(5,r=>{var f=r.pick(['sin','cos','tan']);return Object.assign(BASE(r),{f,un:r.pick(['O','A','H'].filter(x=>PR[f].includes(x))),t:r.int(18,72),gv:[LEN(r)],rot:ROT(r)});}),
    W(3,rtAngle),
    W(3,r=>{var v=r.int(0,5),z={k:'cx',v,o:r.int(0,3),fl:r()<.5,t:r.int(v===5?50:15,v===5?78:70)};
      z.a=v>=4?r.int(4,40):r.int(8,120);z.b=r.int(Math.max(5,Math.round(z.a*.3)),Math.round(z.a*3));if(v===2||v===3) z.b=r.int(20,150),z.a=v===3?r.int(Math.round(z.b*.4),Math.round(z.b*3)):z.a;return z;})
  ]},
  silver:{label:'Silver',templates:[W(3,r=>nr(r,'ss')),W(2,r=>nr(r,'sa')),W(3,r=>nr(r,'cs')),W(2,r=>nr(r,'ca'))]},
  gold:{label:'Gold',templates:[
    W(4,r=>nr(r,r.pick(['ss','ss3','sa','cs','ca']),1)),W(2,r=>nr(r,'ar',1)),
    W(2,r=>{var t1=r.int(5,355),be=r.int(35,145),t2=((t1+180)%360+(r()<.5?be:-be)+360)%360;return t2===0||t1%360===0?null:{k:'bd',t1,t2,d1:LN2(r),d2:LN2(r),w:r.int(0,2)};}),
    W(1,r=>{var t=r.int(5,355);return t===180?null:{k:'bb',t,l:r.pick(['AB','PQ','XY','ST'])};}),
    W(2,r=>{var a0=r.int(30,58),b=LN2(r)+4,lo=sn(a0)+.06;if(lo>.93) return null;return {k:'am',a0,b,a:+(b*(lo+(.94-lo)*r())).toFixed(1),u:UN(r),fl:r()<.5};})
  ]}
};
function make(z){
  if(!z) return null;
  if(z.k==='cx') return ctx(z);
  if(z.k==='bd'||z.k==='bb') return bear(z);
  if(z.k==='am') return amb(z);
  if(z.k) return other(z);
  return right(z);
}
L.register({
  id:'trigonometry',
  title:'Trigonometry',
  equation:true,
  tip:'A more accurate answer counts too, and units are optional. Bearings take three figures: <kbd>050</kbd>. For two angles type <kbd>48.6 or 131.4</kbd>.',
  instruction:{bronze:'Label the sides from the marked angle (opposite, adjacent, hypotenuse) and choose sin, cos or tan: SOH CAH TOA. Give lengths to 3 significant figures and angles to 1 decimal place.',
    silver:'Sine rule: a ÷ sin A = b ÷ sin B. Cosine rule: a² = b² + c² − 2bc cos A. Give lengths to 3 significant figures and angles to 1 decimal place.',
    gold:'Choose the rule: sine rule, cosine rule or area = ½ab sin C. Bearings are measured clockwise from north, with three figures. Give lengths and areas to 3 significant figures and angles to 1 decimal place.'},
  levels,util:{draw,s3,d1},
  make:(z,level)=>make(z,level)
});
})();
