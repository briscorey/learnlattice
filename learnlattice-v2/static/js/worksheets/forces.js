/* Skill (Science, Physics, Grades 9–10): forces, acceleration and momentum. Exact fractions, 3 s.f. where an answer has over
 4 figures; right and up are positive. Tests: tests/worksheets-forces.test.js, which also limits this file's size. */
(()=>{
'use strict';
var L=typeof module!=='undefined'&&module.exports?require('./engine.js'):window.LLWS;
const Fr=L.frac,{F,mul,div,add,sub,val,neg}=Fr,{abs:ab,max,min,round,pow,floor,log10,sqrt,ceil}=Math,MI='−',SF=' Give your answer to 3 significant figures.',G='9.8';
// '0.25' -> [1, 4]: givens are decimal strings, never floats
const Q=s=>{s=String(s);var i=s.indexOf('.');return i<0?F(+s):F(+s.replace('.',''),pow(10,s.length-i-1));};
const dt=a=>Fr.text(a,1),K=F(1000),TWO=F(2),mg=a=>Fr.abs(a);
// 14000 -> 14 000
const gp=s=>String(s).replace(/^(−?)(\d{5,})/,(m,a,b)=>a+b.replace(/\B(?=(\d{3})+$)/g,'\u00a0'));
const N=a=>gp(dt(a));
const sig=s=>{s=s.replace(/[-−]/,'');var d=s.replace('.','').replace(/^0+/,'');return s.indexOf('.')<0?d.replace(/0+$/,'').length||1:d.length;};
// {t: text, r: rounded} or null (too close to a rounding boundary)
function fmt(x){
  if(!x[0]) return {t:'0',r:0};
  var a=mg(x),sg=x[0]<0?MI:'';
  if(Fr.ends(a)){var s=dt(a);if(sig(s)<=4) return {t:sg+gp(s),r:0};}
  var v=val(a),e=floor(log10(v));if(ab(v/pow(10,e)-1)<1e-9) return null;
  var p=2-e,n=a[0]*(p>0?pow(10,p):1),D=a[1]*(p<0?pow(10,-p):1),q=floor(n/D),r=n-q*D;
  if(!isFinite(n)||n>9e15||ab(2*r-D)<D*.04) return null;
  if(2*r>D) q++;if(q>=1000||p<=0&&q%10===0) return null;
  return {t:sg+gp(p>0?(q/pow(10,p)).toFixed(p):String(q*pow(10,-p))),r:1};
}
// inside a step: 5 s.f. and …
const sh=x=>{var a=mg(x),sg=x[0]<0?MI:'';if(!a[0]) return '0';if(Fr.ends(a)){var s=dt(a);if(s.length<=8) return sg+gp(s);}
  var v=val(a),k=max(0,4-floor(log10(v))),p=pow(10,k);return sg+gp((floor(v*p*(1+1e-12))/p).toFixed(k))+'…';};
const br=x=>x[0]<0?`(${sh(x)})`:sh(x);
// exact square root, or 9 decimal places
const root=x=>{var a=round(sqrt(x[0])),b=round(sqrt(x[1]));return a*a===x[0]&&b*b===x[1]?F(a,b):F(round(sqrt(val(x))*1e9),1e9);};
const an=w=>(/^[aeiou]/.test(w)?'An ':'A ')+w,a1=w=>an(w).toLowerCase(),cap=w=>w[0].toUpperCase()+w.slice(1);
const row=(c,lab,h)=>({k:'el',html:`<span class="wfo-row wfo-k${c}"><span class="wfo-chip">${lab}</span><span class="ws-m wfo-line">${h}</span></span>`});
const vis=h=>({k:'el',html:`<span class="wfo-vis">${h}</span>`});
const C=c=>v=>`<b class="wfo-c${c}">${v}</b>`,cF=C('f'),cM=C('m'),cA=C('a'),cV=C('v'),cT=C('t'),cP=C('p');
const svg=(w,h,b,c)=>`<svg class="wfo-fig wfo-${c}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${b.replace(/ c="/g,' class="wfo-').replace(/\d+\.\d\d+(?=[^<>]*>)/g,v=>round(v*10)/10)}</svg>`;
const CL=c=>c?c.split(' ').map(x=>'wfo-'+(x[1]?x:'f-'+x)).join(' '):'';
const tx=(x,y,t,c,an)=>`<text c="t ${CL(c)}" x="${x}" y="${y}"${an?` style="text-anchor:${an>1?'end':'start'}"`:''}>${t.replace(/[^,]*\?[^,]*/,'<tspan c="un">$&</tspan>')}</text>`;
const arw=(x,y,dx,dy,c)=>{var l=Math.hypot(dx,dy),u=dx/l,w=dy/l,h=min(9,l*.65),X=x+dx-u*h,Y=y+dy-w*h;
  c=CL(c);return `<path c="ar ${c}" d="M${x} ${y}L${X} ${Y}"/><path c="ah ${c}" d="M${x+dx} ${y+dy}L${X-w*5.5} ${Y+u*5.5}L${X+w*5.5} ${Y-u*5.5}z"/>`;};
const wh=(x,y,r)=>`<circle class="k" cx="${x}" cy="${y}" r="${r}"/>`,hd=(x,y)=>`<circle class="s" cx="${x}" cy="${y}" r="5"/>`;
// pictures, centred on (0, 0)
const IC={
  box:'<rect class="a" x="-22" y="-20" width="44" height="40" rx="3"/><path class="l" d="M-22-7h44M-6-20V-7H6v-13"/>',
  trolley:'<rect class="a" x="-25" y="-8" width="50" height="14" rx="3"/>'+wh(-15,10,5)+wh(15,10,5),
  car:'<path class="a" d="M-26 10V1q0-4 5-5l7-1 6-9H7l8 9 7 1q4 1 4 5v9z"/><path class="w" d="M-9-5l4-6h4v6zM3-5v-6h3l5 6z"/>'+wh(-15,11,5.5)+wh(15,11,5.5),
  train:'<path class="a" d="M-26 10v-24H8q15 1 18 18v6z"/><path class="w" d="M-21-9h10v9h-10zM-7-9H3v9H-7zM8-9q8 0 11 9H8z"/>'+wh(-16,12,4.5)+wh(-4,12,4.5)+wh(14,12,4.5),
  bike:'<circle class="o" cx="-14" cy="9" r="9"/><circle class="o" cx="14" cy="9" r="9"/><path class="l" d="M-14 9-5-2H9l5 11M-5-2 0 9 9-2M8-6l5-2"/><path class="b" d="M-5-4 1-13 9-6"/>'+hd(6,-18),
  run:'<path class="b" d="M4-11-2 3l9 5-2 11M-2 3-8 11h-9M4-9l-9 2-4 6M4-9l6 6 7-3"/>'+hd(8,-17),
  sledge:'<path class="l" d="M-24 14h40q8 0 9-9M-14 14V6M10 14V6"/><rect class="a" x="-21" y="0" width="38" height="6" rx="2"/><rect class="s" x="-14" y="-14" width="24" height="14" rx="2"/>',
  drone:'<path class="l" d="M-9 0-20-8M9 0l11-8M-29-10h18M11-10h18M-8 5l-5 10M8 5l5 10"/><rect class="a" x="-11" y="-5" width="22" height="12" rx="5"/>',
  rocket:'<path class="w" d="M0-22q9 9 9 21v14H-9V-1q0-12 9-21z"/><path class="a" d="M-9 1l-8 13h8zM9 1l8 13H9z"/>',
  diver:'<path class="b" d="M0-6V8M0-5l-14-8M0-5l14-8M0 8l-11 9M0 8l11 9"/>'+hd(0,-13),
  ball:'<circle class="a" r="13"/>'
};
const ic=(k,x,y,l)=>`<g c="ic wfo-i-${k}" transform="translate(${x} ${y})${l?" scale(-1 1)":""}">${IC[k]}</g>`;
const FC={weight:'m',drag:'v',friction:'v'},fc=n=>FC[n]||'f';
// force diagram: f = [[name, newtons, r|l|u|d]], arrows to one scale
function fbd(f,pic){
  var m=max(...f.map(x=>+x[1])),b='';
  if(/[ud]/.test(f[0][2])){
  f.forEach(x=>{var u=x[2]==='u'?-1:1,l=62*x[1]/m,y0=95+u*23;b+=arw(60,y0,0,u*l,fc(x[0]))+tx(74,u<0?min(68,y0-l/2+5):max(134,y0+l/2+5),gp(x[1])+' N '+x[0],fc(x[0]),1);});
  return svg(196,190,b+ic(pic,60,95),'fv');
  }
  var two=['r','l'].some(d=>f.filter(x=>x[2]===d).length>1),H=two?112:78,cy=H/2;
  ['r','l'].forEach(d=>{var g=f.filter(x=>x[2]===d),s=d==='r'?1:-1;g.forEach((x,i)=>{var y=cy+(g.length>1?i*50-25:0),X=130+s*29;
  b+=arw(X,y,s*92*x[1]/m,0,fc(x[0]))+tx(X+s*3,y-8,gp(x[1])+' N',fc(x[0]),d==='r'?1:2)+tx(X+s*3,y+18,x[0],'nm '+fc(x[0]),d==='r'?1:2);});});
  return svg(260,H,b+ic(pic,130,cy,f[0][2]==='l'),'fh');
}
const DW={r:'to the right',l:'to the left',u:'upwards',d:'downwards'};
const fsay=f=>'Force diagram: '+f.map(x=>`${x[0]} ${gp(x[1])} N ${DW[x[2]]}`).join(', ')+'.';
const mot=(k,m,t,tc,b,bc)=>svg(230,112,ic(k,56,58)+tx(56,106,m,'m')+arw(100,34,60,0,tc)+tx(98,24,t,tc,1)+arw(88,62,92,0,bc)+tx(98,86,b,bc,1),'mo');
function plan(m,w){return svg(196,136,`<path c="pl" style="fill:${w[2]}" d="M0 136v-27Q98 84 196 109v27z"/>`+`<rect c="mb" x="12" y="6" width="84" height="34" rx="6"/>`+
  tx(54,29,m,'m')+arw(54,42,0,46,'m')+tx(66,72,'W = ? N','m',1)+tx(98,126,`g = ${w[1]} N/kg`,'pg'),'wt');}
// start and end, velocity arrows to scale
function strip(k,u,v,b){var m=max(+u||0,+v||0)||1,s=(x,w,c)=>+w?arw(x,26,76*w/m,0,'v'):'',l=(c,w)=>c+' = '+(w==='?'?'? m/s':w+' m/s');
  return svg(250,112,ic(k,40,56)+ic(k,186,56)+s(14,u)+s(160,v)+tx(14,16,l('u',u),'v',1)+tx(160,16,l('v',v),'v',1)+`<path c="dm" d="M40 82V90H186V82"/>`+tx(125,107,b,'t'),'st');}
const drop=s=>svg(190,150,`<path c="gd" d="M4 142H186"/>`+ic('ball',30,20)+ic('ball',30,127)+arw(30,40,0,64,'v')+`<path c="dm" d="M60 20H68V127H60"/>`+tx(76,30,'u = 0 m/s','v',1)+tx(76,54,'a = 9.8 m/s²','a',1)+tx(76,80,`s = ${s} m`,'t',1)+tx(76,130,'v = ? m/s','v',1),'dp');
// two trolleys before and after, st: which side is stuck together
function coll(m,bf,af,st,sk){
  var mx=max(...bf.concat(af).map(x=>ab(x[0]||0)))||1,b='';
  const car=(i,x,y,n)=>`<g c="ic tr${i}" transform="translate(${x} ${y+(sk?1:0)})">${sk?IC.diver:`<rect class="a" x="-25" y="-9" width="50" height="16" rx="3"/>`+wh(-15,11,5)+wh(15,11,5)}</g>`+(sk?'':tx(x,y+5,'AB'[i],'ab'))+(n?'':tx(x,y+33,(sk?'AB'[i]+': ':'')+gp(m[i])+' kg','m'));
  const vel=(x,y,w)=>(w[0]?arw(x-(w[0]>0?1:-1)*22,y-19,46*w[0]/mx,0,'v'):'')+tx(x,y-28,w[1],'v');
  [[bf,st===2,46,'before'],[af,st===1,134,'after']].forEach(r=>{var j=r[1],y=r[2],x=j&&!sk?[122,174]:j?[106,190]:[96,212];
  b+=tx(2,y+4,r[3],'ba',1)+car(0,x[0],y,st&j)+car(1,x[1],y,st&j);
  if(j) b+=vel(148,y,r[0][0]);else r[0].forEach((w,i)=>{b+=vel(x[i],y,w);});});
  return svg(264,172,b+'<path c="dv" d="M2 86H262"/>','cl');
}
const wall=(k,m,u,v,t)=>svg(236,118,ic(k,46,50)+tx(46,88,m,'m')+arw(84,38,64,0,'v')+tx(82,28,u,'v',1)+(v?arw(148,62,-52,0,'p')+tx(82,84,v,'p',1):'')+
  '<path c="wl" d="M196 6h20v84h-20z"/>'+tx(118,112,t,'t'),'wa');
// J = {p: [[t, v]...], ts, vs (grid steps), tn, vn (squares)}; hi: sections to shade, or their rise
function graph(J,hi,rise){
  var x0=42,y0=164,sx=240/J.tn,sy=138/J.vn,X=t=>x0+t/J.ts*sx,Y=v=>y0-v/J.vs*sy,o='',i;
  if(!rise) (hi||[]).forEach(i=>{var a=J.p[i],b=J.p[i+1];o+=`<path c="sh wfo-s${i}" d="M${X(a[0])} ${y0}V${Y(a[1])}L${X(b[0])} ${Y(b[1])}V${y0}z"/>`;});
  for(i=0;i<=J.tn;i++) o+=`<path c="gl" d="M${x0+i*sx} ${y0}V22"/><text c="nx" x="${x0+i*sx}" y="179">${i*J.ts}</text>`;
  for(i=0;i<=J.vn;i++) o+=`<path c="gl" d="M${x0} ${y0-i*sy}H282"/>`+(i?`<text c="ny" x="37" y="${y0-i*sy+4}">${i*J.vs}</text>`:'');
  o+=`<path c="ax" d="M${x0} 12V${y0}H292"/><text c="al" x="162" y="198">Time (s)</text><text c="al" transform="translate(12 94) rotate(-90)">Velocity (m/s)</text>`;
  if(rise) hi.forEach(i=>{var a=J.p[i],b=J.p[i+1];o+=`<path c="rt" d="M${X(a[0])} ${Y(a[1])}H${X(b[0])}"/><path c="rv" d="M${X(b[0])} ${Y(a[1])}V${Y(b[1])}"/>`;});
  o+=`<polyline c="jn" points="${J.p.map(p=>X(p[0])+','+Y(p[1])).join(' ')}"/>`+J.p.map(p=>`<circle c="pt" cx="${X(p[0])}" cy="${Y(p[1])}" r="3.4"/>`).join('');
  for(i=0;i<3;i++){var a=J.p[i],b=J.p[i+1],up=Math.sign(b[1]-a[1]),mx=(+X(a[0])+ +X(b[0]))/2-13*up,my=(+Y(a[1])+ +Y(b[1]))/2-(up?4:14);
  o+=`<g c="sec${hi&&hi.indexOf(i)>=0?' wfo-on':''}"><circle cx="${mx}" cy="${my}" r="8.5"/><text x="${mx}" y="${my+4}">${'ABC'[i]}</text></g>`;}
  return svg(300,204,o,'gr');
}
const gsay=J=>'Velocity–time graph: '+J.p.map((p,i)=>(i?`section ${'ABC'[i-1]} to `:'starts at ')+`(${p[0]} s, ${p[1]} m/s)`).join(', ')+'.';
const DM='They stick together: divide the total momentum by the total mass.',KG='Change g to kg first: ÷ 1000.',MS='m/s²',PU='kg m/s';
const no=(kind,feedback)=>({correct:false,kind,feedback}),yes={correct:true,feedback:'Correct!'};
const DT='Divide by the time: force = change in momentum ÷ time.',HX='Higher / Extended',EQ='v² = u² + 2as';
const WORLDS=[['Earth',G,'#8CCF9B'],['the Moon','1.6','#C9CED6'],['Mars','3.7','#F0A07C'],['Venus','8.9','#F3CF7A'],['Jupiter','24.8','#EBC9A0']];
function make(z){
  var k=z.k,st=[],S=[],O=an(z.o),o=a1(z.o),M=gp(z.m)+(z.g?' g':' kg'),chip=/^(p|st|re$|Ft)/.test(k)?HX:/[VAS]/.test(k)?'Equation given':'',txt,sr='',fig='',A,unit,ax='',need=0,hint,f,m,a,x;
  const s=(v,m)=>S.push([val(v),m]),B=h=>`<b class="wfo-a">${h}</b>`,
  W=(c,l,h)=>st.push(row(c,l,h)),FM=t=>W('f','formula',t),SB=t=>W('s','substitute',t),CA=(h,v,u)=>W('c','calculate',`${h} = ${sh(v)} ${u}`),
  v_=x=>cV(x+' m/s'),t_=x=>cT(x+' s'),n_=x=>cF(x+' N'),m_=x=>cM(x+' kg'),p_=x=>cP(x+' kg m/s'),dir=t=>W('k','direction',t);
  const kg=()=>{var y=Q(z.m);if(!z.g) return y;y=div(y,K);W('u','convert',`${M} ÷ 1000 = ${m_(dt(y))}`);return y;};
  // sy = x × y (÷ when d): x and y are [value, unit, colour, in grams?]
  const tri=(sy,d,x,y,u,h)=>{var r=[x,y].map(o=>o[3]?kg():Q(o[0])),op=d?div:mul,c=(o,i)=>C(o[2])(N(r[i])+' '+o[1]),e=h.split('so ').pop();hint=e+'.';unit=u;A=op(r[0],r[1]);
  W('f',d?'rearrange':'formula',h);SB(`${sy} = ${c(x,0)} ${d?'÷':'×'} ${c(y,1)}`);CA(sy,A,u);
  if(x[3]||y[3]) s(op(Q(x[0]),Q(y[0])),KG);s(d?mul(r[0],r[1]):div(r[0],r[1]),(d?'Divide: ':'Multiply: ')+e+'.');s(div(r[1],r[0]),(d?'Upside down: ':'Multiply: ')+e+'.');m=r[0];};
  if(k==='res'){
  var H=/[rl]/.test(z.f[0][2]),wd=H?['to the right','to the left']:['upwards','downwards'],g=[/[ru]/,/[ld]/].map(e=>z.f.filter(y=>e.test(y[2]))),tt=g.map(l=>l.reduce((t,y)=>add(t,Q(y[1])),F(0)));
  ax=H?'h':'v';need=1;unit='N';A=sub(tt[0],tt[1]);x=val(A)<0?1:0;
  txt=`The force diagram shows the ${H?'horizontal':'vertical'} forces on ${o}. Find the resultant force in N, with its direction.`;sr=fsay(z.f);fig=fbd(z.f,z.i);
  g.forEach((l,i)=>{if(l[1]) W('c','total',`${wd[i]}: ${l.map(y=>gp(y[1])).join(' + ')} = ${n_(N(tt[i]))}`);});
  W('f','subtract','opposite directions: resultant = bigger total − smaller total');W('s','resultant',`${n_(N(tt[x]))} − ${n_(N(tt[1-x]))} = ${N(mg(A))} N`);
  dir(A[0]?`the bigger total is ${wd[x]}, so that is the direction`:'the forces balance: no resultant force, so the motion does not change');
  s(add(tt[0],tt[1]),'Opposite directions: subtract one total from the other.');
  if(z.f[2]) z.f.forEach(y=>s(sub(A,/[ru]/.test(y[2])?Q(y[1]):neg(Q(y[1]))),`Look again: the ${y[0]} of ${gp(y[1])} N is missing.`));
  } else if(k==='W'){
  var w=WORLDS[z.w],at=w[0]==='Jupiter'?'at the cloud tops of Jupiter':'on '+w[0];unit='N';
  txt=`${O} has a mass of ${M}. Find the weight ${at} in N, where g = ${w[1]} N/kg.`;fig=plan(M,w);
  tri('W',0,[z.m,'kg','m',z.g],[w[1],'N/kg','a'],'N','W = m × g');s(m,'That is the mass. Weight = mass × g, in newtons.');
  [Q(G),F(10)].forEach(y=>s(mul(m,y),`Use g = ${w[1]} N/kg, as the question says.`));
  } else if(k==='F'){
  txt=`${O} of mass ${M} accelerates at ${z.a} m/s². Find the resultant force in N.`;fig=mot(z.i,M,`a = ${z.a} m/s²`,'a','F = ? N','f');
  tri('F',0,[z.m,'kg','m',z.g],[z.a,MS,'a'],'N','F = m × a');s(mul(m,Q(G)),'That is the weight. The resultant force is mass × acceleration.');
  } else if(k==='a'){
  var u=Q(z.u),v=Q(z.v),t=Q(z.t);unit=MS;a=sub(v,u);A=div(a,t);
  txt=(!u[0]?`${O} starts from rest and reaches ${z.v} m/s in ${z.t} s.`:!v[0]?`${O} moving at ${z.u} m/s stops in ${z.t} s.`:`${O} ${a[0]>0?'speeds up':'slows down'} from ${z.u} m/s to ${z.v} m/s in ${z.t} s.`)+' Find the acceleration in m/s².';
  fig=strip(z.i,z.u,z.v,`a = ? m/s², t = ${z.t} s`);FM('a = (v − u) ÷ t');SB(`a = (${v_(z.v)} − ${v_(z.u)}) ÷ ${t_(z.t)} = ${sh(a)} ÷ ${z.t}`);CA('a',A,MS);
  if(a[0]<0) W('k','sign','negative: it is slowing down');
  if(u[0]&&v[0]) [u,v].forEach(y=>s(div(y,t),'Find the change in velocity first: v − u.'));
  s(div(add(u,v),t),'Subtract the velocities: v − u.');s(mul(a,t),'Divide the change in velocity by the time.');s(a,'That is the change in velocity. Now divide by the time.');
  } else if(k==='aF'){
  txt=`A resultant force of ${gp(z.F)} N acts on ${o} of mass ${M}. Find the acceleration in m/s².`;fig=mot(z.i,M,'a = ? m/s²','a',`F = ${gp(z.F)} N`,'f');tri('a',1,[z.F,'N','f'],[z.m,'kg','m',z.g],MS,'F = m × a, so a = F ÷ m');
  } else if(k==='mF'){
  txt=`A resultant force of ${gp(z.F)} N gives ${o} an acceleration of ${z.a} m/s². Find the mass in kg.`;fig=mot(z.i,'m = ? kg',`a = ${z.a} m/s²`,'a',`F = ${gp(z.F)} N`,'f');tri('m',1,[z.F,'N','f'],[z.a,MS,'a'],'kg','F = m × a, so m = F ÷ a');
  } else if(k==='net'){
  var f0=Q(z.f[0][1]),f2=Q(z.f[1][1]),d0=z.f[0][2],r=sub(f0,f2);m=Q(z.m);unit=MS;ax=/[rl]/.test(d0)?'h':'v';
  A=div(/[ru]/.test(d0)?r:neg(r),m);txt=`The force diagram shows the forces on ${o} of mass ${M}${z.w||''}. Find the acceleration in m/s².`;sr=fsay(z.f);fig=fbd(z.f,z.i);
  W('c','resultant',`${n_(gp(z.f[0][1]))} − ${n_(gp(z.f[1][1]))} = ${n_(N(r))} ${DW[d0]}`);W('f','rearrange','F = m × a, so a = F ÷ m');
  SB(`a = ${n_(N(r))} ÷ ${m_(gp(z.m))}`);CA('a',mg(A),MS);dir('the same direction as the resultant force: '+DW[d0]);
  s(div(f0,m),`Find the resultant first: subtract the ${z.f[1][0]}.`);s(div(add(f0,f2),m),'Opposite directions: subtract the forces.');s(r,'That is the resultant force. Now divide by the mass.');s(div(m,r),'Upside down: a = F ÷ m.');
  } else if(k==='vg'||k==='vd'){
  // sections: [time, start v, end v, area, bigger v]
  var J=z.J,sc=J.p.slice(1).map((q,i)=>{var [t,v]=J.p[i],T=q[0]-t;return [F(T),F(v),F(q[1]),F((v+q[1])*T,2),F(max(v,q[1]))];}),all=z.n<0,c=sc[z.n],nm='ABC'[z.n],end=all||J.p[z.n+1][0];sr=gsay(J);fig=graph(J);txt=`The velocity–time graph shows the journey of ${o}. Find `;
  if(k==='vg'){var dv=sub(c[2],c[1]),U1=`Use the change in velocity and the time for section ${nm} only.`;unit=MS;A=div(dv,c[0]);txt+=`the acceleration in section ${nm} in m/s².`;
  st.push(vis(graph(J,[z.n],1)));W('f','gradient','acceleration = gradient = change in velocity ÷ time');W('c','change',`velocity ${dt(c[2])} − ${dt(c[1])} = ${v_(dt(dv))}, time ${end} − ${J.p[z.n][0]} = ${t_(dt(c[0]))}`);
  SB(`a = ${v_(dt(dv))} ÷ ${t_(dt(c[0]))}`);CA('a',A,MS);W('k','check',A[0]>0?'the line goes up: speeding up, so positive':A[0]?'the line goes down: slowing down, so negative':'the line is flat: constant velocity, so no acceleration');
  if(A[0]){s(div(c[0],dv),'Upside down: gradient = change in velocity ÷ time.');s(c[3],'That is the area. Acceleration is the gradient.');s(div(c[4],F(end)),U1);s(div(c[4],c[0]),U1);}
  else s(c[1],'That is the velocity. A flat line means it does not change.');
  } else {unit='m';var ls=all?[0,1,2]:[z.n];A=F(0);txt+=(all?'the total distance travelled':'the distance travelled in section '+nm)+' in m.';
  st.push(vis(graph(J,ls)));W('f','area','distance = area under the velocity–time graph');
  ls.forEach(i=>{var [T,a,b,ar,h]=sc[i],e=Fr.eq(a,b),z2=a[0]&&b[0];A=add(A,ar);
        W('s',e?'rectangle':z2?'trapezium':'triangle',(all?'ABC'[i]+': ':'')+(e?'':'½ × ')+t_(dt(T))+' × '+(e||!z2?v_(dt(h)):`(${v_(dt(a))} + ${v_(dt(b))})`)+` = ${N(ar)} m`);});
  const R='A sloping part is a triangle: ½ × base × height.',bx=c=>mul(c[0],c[4]);
  if(all){W('c','add',`${sc.map(c=>N(c[3])).join(' + ')} = ${N(A)} m`);s(sc.map(bx).reduce(add),R);s(F(J.p[3][0]*val(sc[1][1])),R);sc.forEach(c=>s(c[3],'That is one section only. Add all the areas.'));}
  else{s(bx(c),R);s(mul(F(end),c[4]),'Use only the time that this section takes.');s(div(sub(c[2],c[1]),c[0]),'That is the gradient. Distance is the area.');}}
  } else if(k==='p'){txt=`${O} of mass ${M} moves at ${z.v} m/s. Find the momentum in kg m/s.`;fig=mot(z.i,M,`v = ${z.v} m/s`,'v','p = ? kg m/s','p');
  tri('p',0,[z.m,'kg','m',z.g],[z.v,'m/s','v'],PU,'p = m × v');s(div(mul(m,mul(Q(z.v),Q(z.v))),TWO),'Momentum is m × v, not ½ × m × v².');
  } else if(k==='pv'){txt=`${O} of mass ${M} has a momentum of ${gp(z.p)} kg m/s. Find the velocity in m/s.`;fig=mot(z.i,M,'v = ? m/s','v',`p = ${gp(z.p)} kg m/s`,'p');
  tri('v',1,[z.p,PU,'p'],[z.m,'kg','m',z.g],'m/s','p = m × v, so v = p ÷ m');
  } else if(k==='st'||k==='re'){unit='m/s';ax='h';
  var ma=Q(z.m[0]),mb=Q(z.m[1]),Ms=z.m.map(gp),mt=add(ma,mb),TA=`${cap(z.o)} A (${Ms[0]} kg)`,TB=`${z.o} B (${Ms[1]} kg)`;FM('total momentum before = total momentum after');
  if(k==='st'){var ua=Q(z.u[0]),ub=Q(z.u[1]),pa=mul(ma,ua),pb=mul(mb,ub),pt=add(pa,pb),U=dt(ua),V=dt(mg(ub));need=ub[0]<0;A=div(pt,mt);if(!A[0]) return null;
  txt=(ub[0]>0?`${TA} and ${TB} both move to the right, A at ${U} m/s and B at ${V} m/s.`:`${TA} moves to the right at ${U} m/s. ${cap(TB)} ${need?`moves to the left at ${V} m/s`:'is at rest'}.`)+` They collide and stick together. Find their velocity after the collision in m/s${need?', with its direction':''}.`;
  fig=coll(z.m,[[val(ua),U+' m/s'],[val(ub),ub[0]?V+' m/s':'at rest']],[[0,'v = ? m/s']],1);
  if(need) dir('take right as positive, so the velocity of B is '+v_(dt(ub)));
  W('s','before',`${cM(Ms[0])} × ${cV(U)} + ${cM(Ms[1])} × ${cV(br(ub))} = ${sh(pa)} ${need?MI:'+'} ${sh(mg(pb))} = ${p_(sh(pt))}`);W('s','after',`(${cM(Ms[0])} + ${cM(Ms[1])}) × v = ${cM(N(mt))} × v`);W('c','calculate',`v = ${cP(sh(pt))} ÷ ${cM(N(mt))} = ${sh(A)} m/s`);
  if(need){dir(A[0]>0?'positive, so to the right':'negative, so to the left');s(div(add(pa,mg(pb)),mt),'B moves the other way, so its momentum is negative: subtract it.');}
  [div(pt,ma),div(pt,mb),pt,ua,div(add(ua,ub),TWO)].forEach(y=>s(y,DM));
  } else {var i=z.n,g1=i?mb:ma,g2=i?ma:mb,vg=Q(z.v),me='AB'[i],ot='BA'[i],kn=[i?+z.v:-z.v,z.v+' m/s'],qq=[0,'? m/s'],lr=i?['right','left']:['left','right'];need=1;pt=mul(g1,vg);A=div(pt,g2);if(i) A=neg(A);
  txt=`${TA} and ${TB} ${z.c?'stand still on smooth ice, then push each other apart':'are at rest with a squashed spring between them. The spring pushes them apart'}. ${me} moves to the ${lr[0]} at ${z.v} m/s. Find the velocity of ${z.o} ${ot} in m/s, with its direction.`;
  fig=coll(z.m,[[0,'at rest']],i?[qq,kn]:[kn,qq],2,z.c);W('s','before','both are at rest, so the total momentum is '+p_(0));
  W('s','after',`the two momentums are equal and opposite: ${cM(Ms[1-i])} × v = ${cM(Ms[i])} × ${cV(z.v)} = ${p_(sh(pt))}`);W('c','calculate',`v = ${cP(sh(pt))} ÷ ${cM(Ms[1-i])} = ${sh(mg(A))} m/s`);dir(`${me} moves to the ${lr[0]}, so ${ot} moves to the ${lr[1]}`);
  s(vg,'The momentums are equal, not the velocities. The masses are different.');s(div(mul(g2,vg),g1),`Upside down: divide the momentum of ${me} by the mass of ${ot}.`);s(pt,`That is the momentum. Divide by the mass of ${ot}.`);s(div(pt,mt),`They move apart: divide by the mass of ${ot} only.`);}
  } else if(k==='Ft'){unit='N';var vi=Q(z.u),vf=Q(z.r||0),t0=Q(z.t),ch=add(vi,vf);
  txt=`${O} of mass ${M} ${z.r?`hits ${z.x} at ${z.u} m/s and bounces straight back at ${z.r} m/s. They touch for ${z.t} s`:`moving at ${z.u} m/s ${z.x} in ${z.t} s`}. Find the size of the average force in N.`;
  fig=wall(z.i,M,z.u+' m/s',z.r&&z.r+' m/s',(z.r?'contact ':'stops in ')+z.t+' s');m=kg();var dp=mul(m,ch);A=div(dp,t0);FM('force = change in momentum ÷ time');
  if(z.r) dir(`it turns round, so the change in velocity is ${cV(z.u)} + ${cV(z.r)} = ${v_(dt(ch))}`);
  W('c','change',`change in momentum = ${m_(N(m))} × ${v_(dt(ch))} = ${p_(sh(dp))}`);SB(`F = ${p_(sh(dp))} ÷ ${t_(z.t)}`);CA('F',A,'N');
  if(z.g) s(div(mul(Q(z.m),ch),t0),KG);if(z.r) [vi,sub(vi,vf)].forEach(y=>s(div(mul(m,y),t0),'It bounces back, so add the two speeds to find the change in velocity.'));
  [dp,mul(dp,t0)].forEach(y=>s(y,DT));
  } else { // v² = u² + 2as: V find v, A find a, S find s.
  u=Q(z.u);var U2=mul(u,u),sg=z.a?z.a[0]!==MI:+z.v>+z.u,ac=z.a&&(sg?Q(z.a):neg(Q(z.a.slice(1)))),ap=z.a&&cA(sg?z.a:`(${z.a})`),go=O+(u[0]?` moving at ${z.u} m/s`:' starts from rest and'),gv=`Use ${EQ} to find `,D=z.s&&gp(z.s);FM(EQ);
  if(k==='V'){unit='m/s';var in2=mul(mul(TWO,ac),Q(z.s)),v2=add(U2,in2);if(v2[0]<=0) return null;A=root(v2);
  txt=z.d?`${O} is dropped from rest and falls ${D} m. Its acceleration is ${z.a} m/s² (ignore air resistance). ${gv}the final speed in m/s.`:`${go} ${sg?'accelerates at':'has an acceleration of'} ${z.a} m/s² for ${D} m. ${gv}the final velocity in m/s.`;
  fig=z.d?drop(D):strip(z.i,z.u,'?',`a = ${z.a} m/s², s = ${D} m`);
  SB(`v² = ${cV(z.u)}² + 2 × ${ap} × ${cT(D)} = ${sh(U2)} ${sg?'+':MI} ${sh(mg(in2))} = ${sh(v2)}`);W('c','square root',`v = √${sh(v2)} = ${sh(A)} m/s`);
  s(v2,'That is v². Take the square root to find v.');if(u[0]) [root(mg(in2)),add(u,root(mg(in2)))].forEach(y=>s(y,'Add u² and 2as first, then take one square root.'));s(root(mg(add(U2,div(in2,TWO)))),'Do not lose the 2: it is 2 × a × s.');
  if(!sg) s(root(add(U2,mg(in2))),'It slows down, so a is negative: subtract 2as.');
  } else {v=Q(z.v);var V2=mul(v,v),df=sub(V2,U2),S1=k==='S',o1=S1?ac:Q(z.s),o2=mul(TWO,o1),y='as'[+S1];unit=S1?'m':MS;A=div(df,o2);if(S1&&A[0]<=0) return null;
  txt=`${go} ${!v[0]?'brakes and stops':(u[0]?sg?'speeds up to':'slows down to':'reaches')+` ${z.v} m/s`} ${S1?`with an acceleration of ${z.a} m/s²`:`in a distance of ${D} m`}. ${gv}${S1?'the distance travelled in m':'the acceleration in m/s²'}.`;
  fig=strip(z.i,z.u,z.v,S1?`a = ${z.a} m/s², s = ? m`:`a = ? m/s², s = ${D} m`);
  SB(`${cV(z.v)}² = ${cV(z.u)}² + 2 × ${S1?ap+' × s':'a × '+cT(D)}`);W('f','rearrange',`${sh(o2)} × ${y} = ${sh(V2)} − ${sh(U2)} = ${sh(df)}`);W('c','calculate',`${y} = ${sh(df)} ÷ ${br(o2)} = ${sh(A)} ${unit}`);
  if(!S1&&!sg) W('k','sign','negative: it is slowing down');s(div(df,o1),`Do not lose the 2: divide by 2 × ${S1?'a':'s'}.`);s(div(sub(v,u),o2),'Square the velocities first: v² and u².');s(div(add(V2,U2),o2),'Subtract: v² − u².');}
  }
  if(!txt||!A||!(f=fmt(ax?mg(A):A))) return null;
  var tail=ax&&A[0]?' '+DW[ax==='h'?A[0]>0?'r':'l':A[0]>0?'u':'d']:'',at2=f.t+' '+unit+tail;
  if(f.r){txt+=SF;W('r','round',`${sh(ax?mg(A):A)} ≈ ${f.t} ${unit} (3 s.f.)`);}
  st.push({k:'el',f:'fin',html:`<span class="wfo-row wfo-fin"><span class="ws-m">answer = ${B(at2)}</span></span>`});
  var q={k,A,hint:HINT[k]||hint||`Substitute into ${EQ} first.`,unit,ax,need,rnd:f.r,text:sr?txt+' '+sr:txt,equation:true,steps:st,answerText:at2,slips:S.filter(y=>y[0]&&isFinite(y[0])&&ab(ab(y[0])-ab(val(A)))>1e-9*max(1,ab(val(A)))),
  html:`<span class="wfo-q">${fig}<span class="wfo-qt">${chip?`<span class="wfo-ext${chip===HX?'':' wfo-gv'}">${chip}</span> `:''}${txt}${sr?` <span class="wfo-sr">${sr}</span>`:''}</span></span>`,answerHtml:`<span class="ws-m wfo-a">${at2}</span>`};
  q.check=y=>check(q,y);q.unitGuard=true;
  return q;
}
// the answer checker: reads units and directions
const UN={n:'N',kn:'kN',kg:'kg',g:'g',t:'t',m:'m',km:'km','m/s':'m/s','ms-1':'m/s','km/h':'km/h','m/s2':'m/s²','ms-2':'m/s²','m/s/s':'m/s²','n/kg':'m/s²','kgm/s':'kg m/s','kgms-1':'kg m/s',ns:'kg m/s',s:'s'};
const FA={N:[1,'F'],kN:[1000,'F'],kg:[1,'M'],g:[.001,'M'],t:[1000,'M'],m:[1,'L'],km:[1000,'L'],'m/s':[1,'V'],'km/h':[1/3.6,'V']};
function unitOf(u){
  u=u.replace(/⁻/g,'-').replace(/²|\bsquared\b/g,'2').replace(/¹/g,'1').replace(/\bper\b/g,'/').replace(/\bkilo(?=\w)/g,'k').replace(/newtons?/g,'n').replace(/grams?\b|gs\b/g,'g').replace(/met(re|er)s?/g,'m').replace(/seconds?|\bsecs?\b/g,'s')
  .replace(/hours?/g,'h').replace(/tonnes?/g,'t').replace(/[\s.·*^()]/g,'');
  return u?UN[u]||null:'';
}
const DN={right:1,r:1,up:1,left:-1,l:-1,down:-1};
function check(q,s0){
  var s=String(s0==null?'':s0).toLowerCase().replace(/[−–—]/g,'-').replace(/→/g,' right ').replace(/←/g,' left ').replace(/↑/g,' up ').replace(/↓/g,' down ').trim(),d=0,bad=0,dec=0,LR=q.ax==='v'?'up or down.':'left or right.';
  if(!s) return no('parse','Type your answer first.');
  if(s.length>60) return no('parse','That answer is too long. Type just the value, unit and direction.');
  s=s.replace(/\b(a )?(decelerat\w+|slowing( down)?)( of| at)?\b/g,()=>{dec=1;return ' ';});
  s=s.replace(/(\d)[,\s](?=\d{3}(?!\d))/g,'$1').replace(/^\s*([a-z]+ ?force|[a-z]{4,12}|[fwmavsp])\s*(=|≈|~|:|\bis\b|\bof\b)\s*/,'');
  s=s.replace(/(\b(to|towards|in|at)\s+)?(\bthe\s+)?\b(right|left|up|down|r|l)(wards?)?\b(\s+direction)?/g,(m,a,b,c,w)=>{var h=/^[rl]/.test(w)?'h':'v';if(q.ax&&h!==q.ax||d&&d!==DN[w]) bad=1;d=DN[w];return ' ';})
  .replace(/\b(forwards?|backwards?|balanced|no direction)\b/g,' ').replace(/[,;.]?\s*$/,'').trim();
  if(bad) return no('parse','Give one direction: '+LR);
  if(/^[-+]?\d*,\d+/.test(s)) return no('parse','Use a decimal point, not a comma.');
  var mm=s.match(/^([-+]?\s*[\d.]*\d(?:\s*\/\s*\d+)?)(.*)$/),u=mm?unitOf(mm[2]):'',pl=s[0]==='+';
  if(mm) s=mm[1].replace(/^([-+])\s+/,'$1');
  if(u===null) return no('parse','Write the unit as '+q.unit+', or leave it off.');
  var r=L.readNumber(s);if(r.err) return no('parse',/[\d]/.test(s)?r.err:'Type a number first'+(q.need?', then '+LR:'.'));
  var x=r.n;
  if(x[0]<0&&(d||dec)) return no('parse',d?'Use a minus sign or a direction word, not both.':'Use a minus sign or the word deceleration, not both.');
  if(d<0&&q.ax||dec) x=neg(x);
  if(q.need&&!d&&!pl&&x[0]>0) return no('parse','Add the direction: type the size, then '+LR);
  var res=num(q,s,x);
  if(u&&u!==q.unit){
  if(res.correct) return no('unit','The number is right, but check your unit: the answer is in '+q.unit+'.');
  var a=FA[u],b=FA[q.unit],V=ab(val(q.A)*(b?b[0]:1));
  if(a&&b&&a[1]===b[1]&&ab(ab(val(x))*a[0]-V)<=V*(q.rnd?.006:1e-6)) return no('unit','That is right in '+u+', but the question asks for '+q.unit+'.');
  }
  return res;
}
function digs(s){var m=s.replace(/^[-+]/,'').match(/^(\d*)(?:\.(\d*))?$/);if(!m) return [9,-9];
  var i=m[1].replace(/^0+/,''),d=m[2]||'';if(d) return [(i+d).replace(/^0+/,'').length,-d.length];var z=i.length-i.replace(/0+$/,'').length;return [i.length-z||1,z];}
const HINT={res:'Add the forces in each direction, then subtract the totals.',a:'a = (v − u) ÷ t.',net:'Find the resultant first, then a = F ÷ m.',vg:'Acceleration = change in velocity ÷ time, for that section.',vd:'Distance = area under the graph.',
  st:'Total momentum before ÷ total mass = velocity after.',re:'The two momentums are equal and opposite.',Ft:DT,V:'Work out u² + 2as, then take the square root.'};
function num(q,s,x){
  var V=val(q.A),M=ab(V),a=ab(val(x)),dg=digs(s),e=1e-9*max(1,M),tol=.5*pow(10,dg[1])+e;
  if(Fr.eq(mg(x),mg(q.A))||(q.rnd?dg[0]>=3&&ab(a-M)<=tol:dg[0]<4&&sig(dt(mg(q.A)))>3&&ab(a-M)<=.5*pow(10,floor(log10(M))-2))){
  if(!x[0]||x[0]*q.A[0]>0) return yes;
  return no('sign',q.ax?`The size is right. Now check the direction: ${q.k==='re'?'the two move apart in opposite directions.':q.k==='st'?'which way is the total momentum?':'which way is the bigger force?'}`:
  q.A[0]<0?'The size is right, but it is slowing down: a negative acceleration.':'The size is right, but this answer is positive.');}
  if(!x[0]) return no('wrong',q.k==='res'?'The forces do not balance: one total is bigger.':'Look again: the answer is not 0. '+q.hint);
  if(!q.A[0]) return no('wrong',q.k==='res'?'Compare the two totals. Are they equal?':'Look at the line: does the velocity change?');
  var hit=q.slips.filter(y=>ab(a-ab(y[0]))<=max(1e-9*max(1,ab(y[0])),dg[0]>1?tol:.5*pow(10,dg[1]-2))).sort((x,y)=>ab(a-ab(x[0]))-ab(a-ab(y[0])))[0];
  if(q.rnd&&dg[0]<3&&ab(a-M)<=.06*M&&!hit) return no('wrong','Nearly: give your answer to 3 significant figures.');
  if(hit) return no('wrong',hit[1]);
  if(q.rnd&&ab(a-M)<.01*M) return no('wrong','Check your rounding to 3 significant figures.');
  return no('wrong','Look again. '+q.hint);
}
const T=(w,mk,t)=>({w,make:mk,t}),sp=(r,s)=>r.pick(s.split(' ')),lst=s=>+s.split(' ').pop(),un=(r,a)=>a+r()*(1-a);
// [name, picture, masses, accelerations, forces, [top speed, braking, times from, to, step], graph steps t, v, in grams]
const PL=['pull','friction','push'],DR=['driving force','drag'],MV=[['laboratory trolley','trolley','0.5 0.8 1.2 1.5 2 2.5','0.4 0.5 0.8 1.2 1.5 2.5',PL],['loaded sledge','sledge','15 20 25 30 40','0.3 0.5 0.8 1.2',PL],
  ['car','car','900 1100 1200 1250 1400 1500','0.8 1.2 1.5 2 2.5 3',DR,[30,8,2,10,1],[1,2],[5]],['cyclist','bike','65 70 75 80 90','0.4 0.5 0.6 0.8 1.2 1.5',DR,[12,3,2,10,1],[2,5],[2]],['train','train','120000 200000 250000','0.2 0.3 0.4 0.5',DR,[50,1.2,20,80,5],[10,20],[5,10]],
  ['sprinter','run','55 60 64 70 75','2 3 4 5',0,[10,4,2,5,1],[1,2],[2]],['toy car','car','50 80 120 150 250 400','0.5 0.8 1.5 2 3',0,0,0,0,1]];
const mvr=r=>{var x=r.pick(MV);return {o:x[0],i:x[1],m:sp(r,x[2]),a:sp(r,x[3]),g:x[8],x};};
// up and down: [name, picture, force, masses, accelerations from, to, words]
const VF=[['model rocket','rocket','thrust','0.25 0.4 0.5 0.8 1',4,30,' at lift-off'],['skydiver','diver','drag','60 65 70 80 90',-8,-1],['drone','drone','lift','1.5 2 2.5 3',.5,4,' as it takes off'],['crate','box','tension','200 250 400 500',.2,1.5,' lifted by a crane']];
// a tidy force (whole newtons if w)
const nice=(x,w)=>{var e=pow(10,floor(log10(x))-1)*5;if(w) e=max(1,e);return +(round(x/e)*e).toFixed(4);};
const far=(f,b)=>{var v=f.map(y=>+y[1]),t=f.reduce((s,y)=>/[ru]/.test(y[2])?s+ +y[1]:s-y[1],0);return !t&&!b||min(...v)<max(...v)*.2?null:f.map(y=>[y[0],String(y[1]),y[2]]);};
function force(r){
  var f,x,b,E=r()<.08;
  if(r()<.3){x=r.pick(VF);b=9.8*sp(r,x[3]);f=[[x[2],nice(b*(1+(x[4]+r()*(x[5]-x[4]))/9.8),1),'u'],['weight',nice(b,1),'d']];if(E) f[0][1]=f[1][1];}
  else{do x=mvr(r);while(!x.x[4]);var n=x.x[4],B=max(8,x.m*x.a),g=()=>nice(B*un(r,.4),1),d=r()<.65?'rl':'lr';f=[[n[0],g(),d[0]],[n[1],g(),d[1]]];x=x.x;
  if(r()<.55) f.push(n[2]?[n[2],g(),d[0]]:[n[1]==='drag'?'friction':'drag',g(),d[1]]);if(E) f[1][1]=f[0][1]+(f[2]?n[2]?f[2][1]:-f[2][1]:0);}
  f=far(f,E);return f&&{k:'res',o:x[0],i:x[1],f};
}
function net(r){
  if(r()<.4){var y=r.pick(VF),m=sp(r,y[3]),w=+(9.8*m).toFixed(4),t=nice(w+m*(y[4]+r()*(y[5]-y[4]))),a=(t-w)/m,f=[[y[2],t,'u'],['weight',w,'d']];if(a<y[4]||a>y[5]) return null;if(a<0) f.reverse();f=far(f);return f&&{k:'net',o:y[0],i:y[1],m,w:y[6],f};}
  var x=mvr(r),n=x.x[4],F0=x.m*x.a,b=nice(F0*un(r,.4)),D=r()<.8?'rl':'lr',A=+(F0+b).toFixed(4);if(!n) return null;if(r()<.35) A=nice(A);
  x.f=far([[n[0],A,D[0]],[n[1],b,D[1]]]);a=(A-b)/x.m;x.k='net';return x.f&&a>.15&&a<5?x:null;
}
function speeds(r){
  var x=r.pick(MV),t=x[5];if(!t) return null;var up=r()<.6,hi=t[0],u=up?r()<.4?0:r.int(1,round(hi*.6)):r.int(ceil(hi*.3),hi),v=up?r.int(u+1,hi):r()<.35?0:r.int(1,u-1),T0=r.int(t[2]/t[4],t[3]/t[4])*t[4],a=(v-u)/T0,mx=lst(x[3]);
  return a>mx||a<-t[1]||ab(a)<mx*.15?null:{o:x[0],i:x[1],u:String(u),v:String(v),t:String(T0),a,x};
}
function trip(r){
  var x=r.pick(MV);if(!x[6]) return null;var ts=r.pick(x[6]),vs=r.pick(x[7]),s0=r()<.7?0:r.int(1,2),pk=r.int(s0+1,5),e=r()<.7?0:r.int(1,3),d=[r.int(1,4),r.int(1,4),r.int(1,3)],t=0,p=[[0,s0*vs]];
  if(e>=pk||d[0]+d[1]+d[2]>9||pk*vs>x[5][0]||(pk-s0)*vs/(d[0]*ts)>lst(x[3])*1.3||(pk-e)*vs/(d[2]*ts)>x[5][1]) return null;
  [pk,pk,e].forEach((v,i)=>{t+=d[i]*ts;p.push([t,v*vs]);});
  return {o:x[0],J:{p,ts,vs,tn:t/ts+1,vn:pk+1}};
}
// to weigh: [name, masses, in grams]
const HV=[['school bag','3 4 5 6 7 8'],['cat','3.5 4 4.5 5'],['dog','8 12 15 20 25 30'],['student','40 45 50 55 60 65'],['suitcase','15 18 20 23'],['apple','100 120 150 180',1],['phone','160 180 200 220',1]];
const SPC=[['rover','190 210 900 1025'],['rock sample','0.5 1.5 2.5 4 6'],['space probe','120 250 320 480 700']];
// collisions: [name, masses A, B, speeds]; crashes: [name, picture, masses, in grams, speeds, what happens, times, speeds back]
const TR='0.5 0.8 1 1.2 1.5 2 2.5 3',TL=['trolley',TR,TR,'0.4 0.5 0.6 0.8 1.2 1.5 1.8 2 2.4 3'],BM=[TL,TL,TL,['railway wagon','10000 12000 15000 20000','10000 18000 25000 30000','1.5 2 3 4'],['bumper car','220 240 250 260','230 250 270 280','1.5 2 2.5 3']];
const CR=[['car','car','900 1100 1200 1400 1500',0,'8 10 12 14 15 20','crashes and stops','0.1 0.15 0.2 0.4 0.5 0.6'],['crash-test dummy','diver','50 75 78',0,'10 12 14 15','is stopped by an air bag','0.08 0.1 0.12 0.15 0.2'],
  ['cricket ball','ball','160',1,'12 15 20 25 30','is caught and stops','0.05 0.08 0.1 0.2 0.4'],['football','ball','430',1,'10 12 15 18','a wall','0.01 0.015 0.02','6 7 8 9'],['tennis ball','ball','58',1,'20 25 30','a racket','0.004 0.005','15 18 24 35']];
const pmr=r=>{var b=r()<.45,x=b?CR[r.int(2,4)]:r.pick(MV.filter(x=>x[5]));return {k:'p',o:x[0],i:x[1],m:sp(r,x[2]),v:b?sp(r,x[4]):String(r.int(ceil(x[5][0]*.2),x[5][0])),g:b};};
const times=(z,y)=>dt(mul(z.g?div(Q(z.m),K):Q(z.m),Q(y)));
var levels={
  bronze:{label:'Bronze',templates:[
  T(4,force,'1'),
  T(2,r=>{var x=r.pick(HV);return {k:'W',o:x[0],m:sp(r,x[1]),g:x[2],w:0};},'2'),
  T(2,r=>{var w=r.int(1,4),x=w>3?SPC[2]:r.pick(SPC);return x===SPC[0]&&w>2?null:{k:'W',o:x[0],m:sp(r,x[1]),g:x[2],w};},'2'),
  T(4,r=>Object.assign(mvr(r),{k:'F'}),'3')
  ]},
  silver:{label:'Silver',templates:[
  T(3,r=>{var z=speeds(r),a=z&&F(z.v-z.u,+z.t);if(!z||r()<.7&&!(Fr.ends(a)&&sig(dt(a))<4)) return null;z.k='a';return z;},'4'),
  T(2.4,r=>{var z=mvr(r);z.k=z.g||r()<.6?'aF':'mF';z.F=times(z,z.a);if(z.k==='aF'&&!z.g&&r()<.3) z.F=String(nice(+z.F));return z;},'3'),
  T(3,net,'3'),
  T(2.2,r=>{var z=trip(r);if(!z) return null;z.k='vg';z.n=r()<.08?1:r()<.5?0:2;return z;},'4'),
  T(2.6,r=>{var z=trip(r);if(!z) return null;z.k='vd';z.n=r()<.5?-1:r.int(0,2);return z;},'4')
  ]},
  gold:{label:'Gold',templates:[
  T(2.4,r=>{var z=pmr(r);if(r()<.4){z.k='pv';z.p=times(z,z.v);}return z;},'5'),
  T(3,r=>{var x=r.pick(BM),w=r(),u=sp(r,x[3]),v=sp(r,x[3]);return w>.7&&+v>=+u?null:{k:'st',o:x[0],m:[sp(r,x[1]),sp(r,x[2])],u:[u,w<.35?'0':w<=.7?'-'+v:v]};},'5'),
  T(2.4,r=>{var c=r()<.35,m=()=>sp(r,c?'40 45 48 50 55 60 64 70':TR),a=m(),b=m();return a===b?null:{k:'re',o:c?'skater':'trolley',c,m:[a,b],v:sp(r,c?'0.8 1.2 1.5 1.8 2':TL[3]),n:r.int(0,1)};},'5'),
  T(2.4,r=>{var x=r.pick(CR);return {k:'Ft',o:x[0],i:x[1],m:sp(r,x[2]),g:x[3],u:sp(r,x[4]),x:x[5],t:sp(r,x[6]),r:x[7]&&sp(r,x[7])};},'6'),
  T(2.6,r=>{var w=r(),z,a,d,n;
  if(w<.2) return {k:'V',d:1,o:r.pick(['stone','ball','coin']),u:'0',a:G,s:sp(r,'1.6 2 2.5 3 4.9 5 8 10 12 15 20')};
  z=speeds(r);if(!z||z.a<0&&z.o!=='car') return null;a=sp(r,z.a<0?'2 2.5 3 4 5 6':z.x[3]);d=ab(z.v*z.v-z.u*z.u)/2/a;if(z.a<0) a=MI+a;
  if(d<4||z.o==='sprinter'&&d>30||w<.5&&z.a<0&&r()<.6) return null;n=d<30?1:d<200?5:50;
  z.s=String(round(d/n)*n);z.k=w<.5?'V':w<.75?'S':'A';if(z.k==='A') delete z.a;else z.a=a;if(z.k==='S') delete z.s;return z;},'4')
  ]}
};
// topics: the order is the digit in ?mix=
const A1='Add forces in the same direction, subtract forces in opposite directions, then give the direction (balanced forces: 0 N).',IK=', with the mass in kg.',
  S1='a = (v − u) ÷ t: slowing down gives a negative answer.',S2='a = resultant force ÷ mass.',S3='On a velocity–time graph the gradient is the acceleration and the area is the distance.',
  G1='Take right as positive. p = m × v. Total momentum before = total momentum after.',G2='Force = change in momentum ÷ time.';
L.register({
  id:'forces',
  title:'Forces, acceleration and momentum',
  equation:true,
  topics:[['Resultant force',A1],['Weight','W = m × g'+IK],['Force, mass, acceleration',{bronze:'F = m × a'+IK,silver:S2}],['Acceleration and graphs',{silver:S1+' '+S3,gold:'v² = u² + 2as'}],['Momentum',G1],['Crash forces',G2]].map(([name,line])=>({name,line})),
  tip:'Units are optional: <kbd>7.5</kbd> or <kbd>7.5 m/s^2</kbd>. Add a direction where the question asks for one: <kbd>7 N right</kbd>, <kbd>12 up</kbd>.',
  instruction:{bronze:A1+' W = m × g and F = m × a'+IK,silver:S1+' '+S2+' '+S3,gold:G1+' '+G2},
  levels,util:{fmt,Q,unitOf},
  make:(z,level)=>z&&make(z,level)
});
})();
