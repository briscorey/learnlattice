/* Skill (Science, Physics, Grades 6–8): density. Bronze mass ÷ volume, float or sink; silver rearranging, cuboids,
 displacement; gold kg/m³, which material, other liquids, mixed units. Exact fractions (LLWS.frac); every question draws
 its object. Tests: tests/worksheets-density.test.js */
(()=>{
'use strict';
var L=typeof module!=='undefined'&&module.exports?require('./engine.js'):window.LLWS;
const Fr=L.frac,{F,mul,div,sub,val,eq}=Fr,ab=Math.abs;
// '7.87' -> [787, 100]: densities and lengths are written as decimal strings, never floats
const Q=s=>{s=String(s);var i=s.indexOf('.');return i<0?F(+s):F(+s.replace('.',''),Math.pow(10,s.length-i-1));};
const UD='Upside down: density is mass ÷ volume, so the mass goes first.',dt=a=>Fr.text(a,1),K=F(1000),GC='g/cm³',KM='kg/m³';
// a positive fraction to k decimal places: [text, too close to a rounding boundary]
function rd(a,k){var p=Math.pow(10,k),n=a[0]*p,d=a[1],q=Math.floor(n/d),r=n-q*d,e=r&&ab(2*r-d)<d*.04;if(2*r>=d) q++;
  var s=String(q).padStart(k+1,'0');return [s.slice(0,-k)+'.'+s.slice(-k),e];}
const cut=a=>{var q=Math.floor(a[0]*1e4/a[1]),s=String(q).padStart(5,'0');return s.slice(0,-4)+'.'+s.slice(-4)+'…';};
const dp2=a=>{var d=a[1];return Fr.ends(a)&&100%d===0;};
const row=(c,lab,h)=>({k:'de',html:`<span class="wde-row wde-k${c}"><span class="wde-chip">${lab}</span><span class="ws-m wde-line">${h}</span></span>`});
const vis=h=>({k:'de',html:`<span class="wde-row wde-vis">${h}</span>`});
const cm=v=>`<b class="wde-cm">${v}</b>`,cv=v=>`<b class="wde-cv">${v}</b>`,cd=v=>`<b class="wde-cd">${v}</b>`;
// ── drawings ──
const svg=(w,h,b,c)=>`<svg class="wde-fig${c?' '+c:''}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${b}</svg>`;
const tx=(x,y,t,c)=>`<text class="wde-t ${c||''}" x="${x}" y="${y}">${t}</text>`;
const P=a=>a.map(p=>p.join(',')).join(' ');
function box(x,y,w,h,d,c){ // front face at (x, y+d), depth d drawn up and right
  return `<g class="wde-o wde-c-${c}"><polygon class="wde-tp" points="${P([[x,y+d],[x+d,y],[x+w+d,y],[x+w,y+d]])}"/><polygon class="wde-sd" points="${P([[x+w,y+d],[x+w+d,y],[x+w+d,y+h],[x+w,y+d+h]])}"/><rect class="wde-fr" x="${x}" y="${y+d}" width="${w}" height="${h}"/></g>`;
}
// a block on a digital balance: the display shows the mass, the block its volume
function blk(c,ml,vl,u){
  return svg(160,126,box(44,14,62,46,12,c)+tx(75,51,vl,'wde-tv'+(u==='v'?' wde-un':''))+`<rect class="wde-pan" x="22" y="72" width="116" height="8" rx="3"/><rect class="wde-bal" x="30" y="80" width="100" height="40" rx="8"/><rect class="wde-lcd" x="44" y="87" width="72" height="25" rx="4"/>`+tx(80,105,ml,'wde-tm'+(u==='m'?' wde-un':'')));
}
// a cuboid a (across) × b (deep) × h (up), to scale, sides labelled; the mass on a tag
function cub(c,a,b,h,ml){
  var A=val(a),B=val(b),H=val(h),s=Math.min(100/(A+B*.45),66/(H+B*.45)),w=A*s,d=B*s*.45,hh=H*s,x=14,y=8+(66-hh-d)/2,r=x+w+d+4;
  return svg(176,128,box(x,y,w,hh,d,c)+tx(x+w/2,y+d+hh+15,dt(a)+' cm','wde-ta')+`<text class="wde-t wde-tb2" x="${r}" y="${y+d/2+hh/2+5}" style="text-anchor:start">${dt(h)} cm</text>`+
    `<text class="wde-t wde-tc" x="${x+w+d/2+3}" y="${y+d/2-2}" style="text-anchor:start">${dt(b)} cm</text>`+tx(88,y+d+hh+34,ml,'wde-tm'));
}
// two measuring cylinders (0 to 100 ml): water before, water and the object after
function cyl(a,b,c){
  var one=(x,v,o)=>{var y=114-v;var g='';for(var k=10;k<100;k+=10) g+=`<line class="wde-gr" x1="${x}" y1="${114-k}" x2="${x+(k%50?7:12)}" y2="${114-k}"/>`;
    return `<rect class="wde-wt" x="${x}" y="${y}" width="34" height="${v}"/>`+g+(o?`<path class="wde-o wde-c-${c} wde-fr" d="M${x+8} 112c-3-6 2-13 9-12 7-2 12 4 9 10-2 4-15 5-18 2z"/>`:'')+
      `<path class="wde-gl" d="M${x-3} 10h3v104h34V10h3"/><line class="wde-mn" x1="${x}" y1="${y}" x2="${x+34}" y2="${y}"/>`+`<text class="wde-t wde-tr" x="${x+38}" y="${y+5}" style="text-anchor:start">${v} ml</text>`;};
  return svg(218,124,one(10,a,0)+one(128,b,1)+`<path class="wde-ar" d="M96 40h22m-5-5 5 5-5 5"/>`,'wde-cy');
}
// a beaker of liquid; the object waits above it (st '?'), floats (its density / the liquid's of it under the surface) or sinks
const LQ={water:['wa','1.00'],ethanol:['et','0.79'],'cooking oil':['oi','0.92'],seawater:['se','1.03'],glycerol:['gy','1.26'],mercury:['hg','13.5']};
function bk(lq,c,st,D){
  var l=LQ[lq],o,s=30;
  if(st==='?') o=box(70,2,s,s-8,8,c)+tx(87,26,'?','wde-tq');
  else if(st==='s') o=box(70,84,s,s-8,8,c);
  else{var f=Math.min(.92,Math.max(.12,val(D)/val(Q(l[1])))),top=48-(s-8)*(1-f);o=box(70,top-8,s,s-8,8,c);}
  return svg(170,126,`<rect class="wde-lq wde-l-${l[0]}" x="32" y="48" width="106" height="68"/>`+o+`<line class="wde-sf" x1="32" y1="48" x2="138" y2="48"/><path class="wde-gl" d="M28 30h4v86h106V30h4"/>`+
    tx(85,124,lq+' '+l[1]+' '+GC,'wde-tl'));
}
// ── materials (g/cm³): the gold level's table ──
const TB=[['cork','ck','0.24'],['oak','wd','0.75'],['ice','ic','0.92'],['water','wa','1.00'],['aluminium','al','2.70'],['iron','fe','7.87'],['copper','cu','8.96'],['gold','au','19.3']];
const table=()=>`<small class="wde-tb">${TB.map(m=>`<span class="wde-m wde-c-${m[1]}"><span>${m[0]}</span> <b>${m[2]}</b></span>`).join('')}<span class="wde-tu">g/cm³</span></small>`;
// objects: [name, colour, densities]; c: can be a cuboid; s: sinks in water (for displacement)
const OB=[['wooden block','wd',['0.5','0.6','0.7','0.75','0.8'],1],['candle','wx',['0.9']],['pebble','st',['2.5','2.6','2.8'],0,1],['glass paperweight','gl',['2.5'],0,1],
  ['plastic toy','pl',['1.2','1.4'],0,1],['steel weight','mt',['7.8','8'],0,1],['piece of cork','ck',['0.24','0.25']],['block of ice','ic',['0.92'],1],
  ['mystery block','mb',['2','3','4','5','6','1.5','0.4','1.25'],1,1],['brick','br',['1.8','2','2.4'],1,1]];
const an=w=>(/^[aeiou]/.test(w)?'An ':'A ')+w;
const no=(kind,feedback)=>({correct:false,kind,feedback}),yes={correct:true,feedback:'Correct!'};
function make(z){
  var k=z.k,o=z.o,c=o?o[1]:z.c,nm=o?o[0]:z.nm,st=[],S=[],txt,fig='',A,at,unit=GC,rnd=0,t='n',x;
  const s=(v,m)=>S.push([val(v),m]),fin=h=>st.push({k:'de',f:'fin',html:`<span class="wde-row wde-fin"><span class="ws-m">${h}</span></span>`});
  const fD=()=>row('f','formula','density = mass ÷ volume'),B=a=>`<b class="wde-a">${a}</b>`;
  const dens=(m,V,mu,vu)=>{var D=div(m,V),e=dp2(D);st.push(fD(),row('s','substitute',`density = ${cm(dt(m)+' '+(mu||'g'))} ÷ ${cv(dt(V)+' '+(vu||'cm³'))}`),
    row('c','calculate',`= ${e?dt(D):cut(D)+' ≈ '+rd(D,2)[0]} ${mu?KM:GC}`));return D;};
  const fs=(D,Dl,lq)=>{var fl=val(D)<val(Dl);st.push(row('k','compare',`${dp2(D)?dt(D):'≈ '+rd(D,2)[0]} g/cm³ is ${fl?'less':'more'} than ${lq}’s ${LQ[lq][1]} g/cm³, so it ${fl?'floats':'sinks'}`),vis(bk(lq,c,fl?'f':'s',D)));
    A=fl?'floats':'sinks';t='fs';x=fl;fin(`it ${B(A)}`);};
  if(k==='D'){
    var m=Q(z.m),V=Q(z.V);txt=`${an(nm)} has mass ${z.m} g and volume ${z.V} cm³. Find its density in g/cm³.`;fig=blk(c,z.m+' g',z.V+' cm³');
    A=dens(m,V);s(div(V,m),UD);s(mul(m,V),'Divide the mass by the volume, do not multiply.');
    fin(`density = ${B(dt(A)+' '+GC)}`);
  } else if(k==='F'||k==='liq'){
    var m2=Q(z.m),V2=Q(z.V),lq=z.lq||'water',Dl=Q(LQ[lq][1]);
    txt=`${an(nm)} has mass ${z.m} g and volume ${z.V} cm³. Will it float or sink in ${lq}${lq==='water'?'':` (density ${LQ[lq][1]} g/cm³)`}?`;fig=bk(lq,c,'?');
    var D=dens(m2,V2);if(eq(D,Dl)||ab(val(D)-val(Dl))<.015||!dp2(D)&&rd(D,2)[0]===rd(Dl,2)[0]) return null;fs(D,Dl,lq);
  } else if(k==='m'){
    var D3=Q(z.D),V3=Q(z.V);A=mul(D3,V3);unit='g';if(!dp2(A)) return null;
    txt=`${an(nm)} has density ${z.D} g/cm³ and volume ${z.V} cm³. Find its mass in g.`;fig=blk(c,'? g',z.V+' cm³','m');
    st.push(row('f','formula','mass = density × volume'),row('s','substitute',`mass = ${cd(z.D+' '+GC)} × ${cv(z.V+' cm³')}`),row('c','calculate',`= ${dt(A)} g`));
    s(div(D3,V3),'Multiply: mass = density × volume.');s(div(V3,D3),'Multiply: mass = density × volume.');fin(`mass = ${B(dt(A)+' g')}`);
  } else if(k==='V'){
    var D4=Q(z.D),m4=Q(z.m);A=div(m4,D4);unit='cm³';if(!dp2(A)) return null;
    txt=`${an(nm)} has mass ${z.m} g and density ${z.D} g/cm³. Find its volume in cm³.`;fig=blk(c,z.m+' g','? cm³','v');
    st.push(row('f','formula','volume = mass ÷ density'),row('s','substitute',`volume = ${cm(z.m+' g')} ÷ ${cd(z.D+' '+GC)}`),row('c','calculate',`= ${dt(A)} cm³`));
    s(mul(m4,D4),'Divide: volume = mass ÷ density.');s(div(D4,m4),'Upside down: volume = mass ÷ density.');fin(`volume = ${B(dt(A)+' cm³')}`);
  } else if(k==='cub'||k==='mix'||k==='idc'){
    var a=Q(z.a),b=Q(z.b),h=Q(z.h),V5=mul(mul(a,b),h),kg=k==='mix',m5=Q(z.m),mg=kg?mul(m5,K):m5;
    txt=`${an(nm)} is a cuboid ${z.a} cm × ${z.b} cm × ${z.h} cm. Its mass is ${z.m} ${kg?'kg':'g'}.`+(k==='idc'?' Use the table to find what it is made of.':` Find its density in ${z.ku?KM:GC}.`);
    fig=cub(c,a,b,h,'mass '+z.m+(kg?' kg':' g'));
    st.push(row('u','volume first',`V = ${dt(a)} × ${dt(b)} × ${dt(h)} = ${cv(dt(V5)+' cm³')}`));
    if(kg) st.push(row('u','kg → g',`${z.m} kg × 1000 = ${cm(dt(mg)+' g')}`));
    A=div(mg,V5);if(!dp2(A)) return null;
    st.push(fD(),row('s','substitute',`density = ${cm(dt(mg)+' g')} ÷ ${cv(dt(V5)+' cm³')}`),row('c','calculate',`= ${dt(A)} ${GC}`));
    s(div(mg,add3(a,b,h)),'The volume of a cuboid multiplies the three sides: length × width × height.');s(div(m5,V5),kg?'Change the mass to grams first: 1 kg = 1000 g.':'');
    s(div(V5,mg),UD);s(V5,'That is the volume. Now divide the mass by it.');
    if(k==='idc') return ident(A);
    if(z.ku){st.push(row('u','× 1000',`${dt(A)} ${GC} × 1000 = ${dt(mul(A,K))} ${KM}`));s(A,'That is in g/cm³. The question asks for kg/m³: multiply by 1000.');A=mul(A,K);unit=KM;}
    else if(kg) s(mul(A,K),'That is in kg/m³ (or the mass was left in kg). Use grams and cm³.');
    fin(`density = ${B(dt(A)+' '+unit)}`);
  } else if(k==='disp'){
    var m6=Q(z.m),V6=F(z.b-z.a),w=z.w;
    txt=`${an(nm)} is lowered into a measuring cylinder of water. The level rises from ${z.a} ml to ${z.b} ml.`+(w==='V'?' Find the volume of the '+nm.replace(/^.* of /,'')+' in cm³.':` Its mass is ${z.m} g. Find its density in g/cm³.`);
    fig=cyl(z.a,z.b,c);
    st.push(row('u','volume',`${z.b} ml − ${z.a} ml = ${dt(V6)} ml = ${cv(dt(V6)+' cm³')} <small>(1 ml = 1 cm³)</small>`));
    s(F(z.b),'That is the reading after. The volume of the object is the rise: after − before.');
    if(w==='V'){A=V6;unit='cm³';s(F(z.a),'That is the reading before. The volume of the object is the rise: after − before.');fin(`volume = ${B(dt(A)+' cm³')}`);}
    else{A=div(m6,V6);rnd=!dp2(A);if(rnd&&rd(A,2)[1]) return null;if(rnd) txt+=' Give your answer to 2 decimal places.';
      st.push(fD(),row('s','substitute',`density = ${cm(z.m+' g')} ÷ ${cv(dt(V6)+' cm³')}`),row('c','calculate',`= ${rnd?cut(A):dt(A)} ${GC}`));
      if(rnd) st.push(row('r','round',`${cut(A)} ≈ ${rd(A,2)[0]} (2 decimal places)`));
      s(div(m6,F(z.b)),'You divided by the reading after. The volume is the rise: after − before.');s(div(V6,m6),UD);
      fin(`density = ${B((rnd?rd(A,2)[0]:dt(A))+' '+GC)}`);}
  } else if(k==='cv'){
    var up=z.u===GC,X=Q(z.x);A=up?mul(X,K):div(X,K);unit=up?KM:GC;
    txt=`Convert ${z.x} ${z.u} to ${unit}.`;
    st.push(row('f','fact','1 g/cm³ = 1000 kg/m³ <small>(1 m³ = 1 000 000 cm³ and 1000 g = 1 kg)</small>'),row('c',up?'× 1000':'÷ 1000',`${z.x} ${up?'×':'÷'} 1000 = ${dt(A)}`));
    s(up?div(X,K):mul(X,K),up?'Going to kg/m³ the number gets bigger: multiply by 1000.':'Going to g/cm³ the number gets smaller: divide by 1000.');
    s(up?mul(X,F(100)):div(X,F(100)),'The factor is 1000, not 100.');s(up?mul(X,F(1e6)):div(X,F(1e6)),'The factor is 1000: the 1 000 000 for the volume is shared with the 1000 for the mass.');
    fin(`${z.x} ${z.u} = ${B(dt(A)+' '+unit)}`);
  } else if(k==='id'){
    var si=z.si,m7=Q(z.m),V7=Q(z.V);
    txt=`A solid ${si?'block':'object'} has mass ${z.m} ${si?'kg':'g'} and volume ${z.V} ${si?'m³':'cm³'}. Use the table to find what it is made of.`;
    fig=blk('mb',z.m+(si?' kg':' g'),z.V+(si?' m³':' cm³'));
    var D7=dens(m7,V7,si&&'kg',si&&'m³');
    if(si){st.push(row('u','÷ 1000',`${dt(D7)} ${KM} ÷ 1000 = ${dt(div(D7,K))} ${GC}`));D7=div(D7,K);}
    return ident(D7);
  }
  function ident(D){
    var best=TB.filter(m=>m[0]!=='water').map(m=>[m,ab(val(D)-val(Q(m[2])))/val(Q(m[2]))]).sort((p,q)=>p[1]-q[1]);
    if(best[0][1]>.02||best[1][1]<.1) return null;
    var mt=best[0][0];A=mt[0];t='mat';x=mt[0];
    st.push(row('k','table',`${dt(D)} ${GC} matches <span class="wde-m wde-c-${mt[1]}"><span>${mt[0]}</span> <b>${mt[2]}</b></span>`));
    fin(`it is ${B(A)}`);
    return done();
  }
  return done();
  function done(){
    if(!txt||A==null) return null;
    if(t==='n'){if(A[0]<=0||val(A)>99999) return null;at=(rnd?rd(A,2)[0]:dt(A))+' '+unit;}else at=A;
    var q={k,t,A,x,unit,rnd,text:txt,equation:true,steps:st,answerText:at,slips:S.filter(y=>y[1]&&isFinite(y[0])&&(t!=='n'||ab(y[0]-val(A))>1e-9)),
      html:`<span class="wde-q">${fig}<span class="wde-qt">${txt}${k==='id'||k==='idc'?table():''}</span></span>`,answerHtml:`<span class="ws-m wde-a">${at}</span>`};
    q.check=y=>check(q,y);q.unitGuard=true;
    return q;
  }
}
const add3=(a,b,c)=>Fr.add(Fr.add(a,b),c);
const MATS=['aluminium','aluminum','iron','copper','gold','cork','oak','ice','water','steel','wood'];
function check(q,s0){
  var s=String(s0==null?'':s0).toLowerCase().replace(/[−–—]/g,'-').trim();
  if(!s) return no('parse','Type your answer first.');
  if(s.length>40) return no('parse','That answer is too long. Type just the value.');
  if(q.t==='fs'){
    var f=/float/.test(s),k=/sink|sank|sunk/.test(s);
    if(f===k) return no('parse',f?'Choose one: floats or sinks.':/\d/.test(s)?'That looks like a density. Compare it with the liquid’s density, then type floats or sinks.':'Type floats or sinks.');
    return f===q.x?yes:no('wrong',`Look again: work out the density (mass ÷ volume) and compare it with the liquid’s. Less dense than the liquid floats; more dense sinks.`);
  }
  if(q.t==='mat'){
    var got=MATS.filter(m=>new RegExp('\\b'+m+'\\b').test(s)).map(m=>m==='aluminum'?'aluminium':m);
    if(!got.length) return no('parse',/\d/.test(s)?'That looks like the density. Now find it in the table and type the name of the material.':'Type the name of a material from the table, such as copper.');
    if(got.length>1) return no('parse','Choose one material.');
    return got[0]===q.x?yes:no('wrong','Look again: work out the density in g/cm³ (mass ÷ volume) and find the closest value in the table.');
  }
  s=s.replace(/(\d)[, ](?=\d{3}(\D|$))/g,'$1').replace(/^\s*(density|mass|volume|[dmvρ])?\s*[=≈~]/,'').trim();
  if(/^\d*,\d+/.test(s)) return no('parse','Use a decimal point, not a comma.');
  var mm=s.match(/^([-+]?[\d.]*\d(?:\s*\/\s*\d+)?)(.*)$/),u=mm?unitOf(mm[2]):'';
  if(mm) s=mm[1];
  if(u===null) return no('parse','Write the unit as '+q.unit+', or leave it off.');
  var r=L.readNumber(s);if(r.err) return no('parse',r.err);
  var res=num(q,s,r);
  if(u&&u!==q.unit){
    if(res.correct) return no('unit','The number is right, but check your unit: the answer is in '+q.unit+'.');
    var o={'g/cm³':'kg/m³','kg/m³':'g/cm³'}[q.unit];
    if(u===o&&ab(val(r.n)-val(q.A)*(o===KM?1000:.001))<1e-9) return no('unit','That is right in '+o+', but the question asks for '+q.unit+'.');
  }
  return res;
}
// a typed unit, tidied: 'g/cm³', 'kg/m³', 'g', 'kg', 'cm³' (ml too), 'm³'; '' none; null unreadable
function unitOf(u){
  u=u.replace(/\s|\.$|\^/g,'').replace(/kilograms?/g,'kg').replace(/grams?/g,'g').replace(/per/g,'/').replace(/cubic(centi)?met(re|er)s?/g,(a,c)=>c?'cm³':'m³')
    .replace(/centimet(re|er)s?/g,'cm').replace(/met(re|er)s?/g,'m').replace(/\^?3/g,'³').replace(/(c?m)-³/g,'/$1³').replace(/millilit(re|er)s?|ml|cc/g,'cm³');
  return ['g/cm³','kg/m³','g','kg','cm³','m³'].indexOf(u)>=0?u:u?null:'';
}
function num(q,s,r){
  var v=val(r.n),V=val(q.A);
  if(q.rnd){var dp=(s.match(/\.(\d+)$/)||['',''])[1].length;
    if(dp>=2&&ab(v-V)<=.5*Math.pow(10,-dp)+1e-9) return yes;
    if(dp<2&&ab(v-V)<.06&&!q.slips.some(y=>ab(v-y[0])<1e-6)) return no('wrong','Nearly: give your answer to 2 decimal places.');}
  else if(Fr.eq(r.n,q.A)) return yes;
  var pl=(s.match(/\.(\d+)$/)||['',''])[1].length;
  for(var y of q.slips) if(ab(v-y[0])<1e-6||(q.rnd||pl>1)&&ab(v-y[0])<=.5*Math.pow(10,-Math.max(2,pl))+1e-9) return no('wrong',y[1]);
  if(q.rnd&&ab(v-V)<.02) return no('wrong','Round to 2 decimal places: look at the third decimal place to decide.');
  return no('wrong','Look again. '+{D:'Density = mass ÷ volume.',m:'Mass = density × volume.',V:'Volume = mass ÷ density.',cub:'Find the volume (length × width × height), then density = mass ÷ volume.',
    mix:'Change kg to g, find the volume of the cuboid, then divide.',disp:'The volume is the rise in the water level; density = mass ÷ volume.',cv:'1 g/cm³ = 1000 kg/m³.'}[q.k]);
}
// levels
const W=(w,mk)=>({w,make:mk}),obj=(r,f)=>r.pick(OB.filter(f||(()=>1)));
// a whole volume that makes mass = density × volume whole (bronze) or at most 2 decimal places
const vol=(r,D,lo,hi,whole)=>{var d=whole?Q(D)[1]:1,n=r.int(Math.ceil(lo/d),Math.floor(hi/d));return n*d;};
var levels={
  bronze:{label:'Bronze',templates:[
    W(5,r=>{var o=obj(r),D=r.pick(o[2]),V=vol(r,D,2,120,1),m=mul(Q(D),F(V));return m[1]>1||m[0]>2000?null:{k:'D',o,m:dt(m),V:''+V};}),
    W(3,r=>{var o=obj(r),D=r.pick(o[2]),V=r.int(6,90),m=Math.round(val(Q(D))*V);return m<1?null:{k:'F',o,m:''+m,V:''+V};})
  ]},
  silver:{label:'Silver',templates:[
    W(2,r=>{var o=obj(r),D=r.pick(o[2]);return {k:'m',o,D,V:''+r.int(3,150)};}),
    W(2,r=>{var o=obj(r),D=r.pick(o[2]),V=r.int(2,120);return {k:'V',o,D,m:dt(mul(Q(D),F(V)))};}),
    W(2,r=>{var o=obj(r,x=>x[3]),D=Q(r.pick(o[2])),a=r.int(2,12),b=r.int(2,10),h=r.int(1,8),m=mul(D,F(a*b*h));return dp2(m)?{k:'cub',o,a:''+a,b:''+b,h:''+h,m:dt(m)}:null;}),
    W(3,r=>{var o=obj(r,x=>x[4]),D=val(Q(r.pick(o[2].filter(d=>+d>1)))),a=r.int(4,12)*5,dv=r.int(4,Math.min(40,95-a)),m=Math.max(1,Math.round(D*dv*(r()<.5?1:1+(r()-.5)*.06)));return {k:'disp',o,a,b:a+dv,m:''+m,w:r()<.2?'V':'D'};}),
    W(1,r=>{var o=obj(r),D=r.pick(o[2]),V=r.int(10,60);return {k:'F',o,m:''+Math.max(1,Math.round(val(Q(D))*V*(1+(r()-.5)*.04))),V:''+V};})
  ]},
  gold:{label:'Gold',templates:[
    W(2,r=>r()<.55?{k:'cv',u:GC,x:r.pick(['2.7','7.87','8.96','19.3','0.92','0.24','0.75','1.26','13.5','0.79','1.03','2.5','11.3','0.6'])}:
      {k:'cv',u:KM,x:r.pick(['2700','7870','8960','19300','920','240','750','1260','13500','790','1030','2500','11300','600','4500'])}),
    W(3,r=>{var m=r.pick(TB.filter(x=>x[0]!=='water')),D=Q(m[2]);
      if(r()<.3){var V=r.pick(['0.001','0.002','0.004','0.005','0.01','0.02','0.05']);return {k:'id',si:1,V,m:dt(mul(mul(D,K),Q(V)))};}
      var V2=r.int(2,80);return {k:'id',V:''+V2,m:dt(mul(D,F(V2)))};}),
    W(1,r=>{var m=r.pick(TB.filter(x=>/oak|ice|alu|iron|copper/.test(x[0]))),a=r.int(2,10),b=r.int(2,8),h=r.int(1,6);return {k:'idc',nm:r.pick(['bar','block','slab']),c:'mb',a:''+a,b:''+b,h:''+h,m:dt(mul(Q(m[2]),F(a*b*h)))};}),
    W(3,r=>{var lq=r.pick(['ethanol','cooking oil','seawater','glycerol','mercury','water']),hg=lq==='mercury',
      o=r.pick(hg?[['aluminium block','al','2.7',2,40],['iron nail','fe','7.87',1,4],['copper coin','cu','8.96',1,3],['gold ring','au','19.3',1,2],['steel bolt','mt','7.8',1,5]]:
        [['piece of cork','ck','0.24',4,40],['oak block','wd','0.75',10,90],['ice cube','ic','0.92',5,30],['candle','wx','0.9',20,80],['plastic toy','pl',r.pick(['0.95','1.05','1.1','1.2','1.4']),5,60],['aluminium block','al','2.7',2,40]]),
      V=r.int(o[3],o[4]);return {k:'liq',nm:o[0],c:o[1],lq,V:''+V,m:dt(mul(Q(o[2]),F(V)))};}),
    W(2,r=>{var m=r.pick(TB.filter(x=>/oak|alu|iron|copper|ice/.test(x[0]))),a,b,h,g,t=0; // a whole number of grams: at most 3 d.p. in kg
      do{a=r.int(2,20);b=r.int(2,10);h=r.int(2,10);g=mul(Q(m[2]),F(a*b*h));}while(g[1]>1&&++t<40);
      return g[1]>1?null:{k:'mix',nm:r.pick(['bar','block','slab']),c:m[1],a:''+a,b:''+b,h:''+h,m:dt(div(g,K)),ku:r()<.35};})
  ]}
};
L.register({
  id:'density',
  title:'Density',
  equation:true,
  tip:'Units are optional: <kbd>2.5</kbd> or <kbd>2.5 g/cm3</kbd>. For float or sink questions type <kbd>floats</kbd> or <kbd>sinks</kbd>; for “what is it made of?” type the material, like <kbd>copper</kbd>.',
  instruction:{bronze:'Density = mass ÷ volume. Give densities in g/cm³. An object floats in water if its density is less than 1.00 g/cm³.',
    silver:'Mass = density × volume and volume = mass ÷ density. Find a volume first when you need it. 1 ml = 1 cm³.',
    gold:'1 g/cm³ = 1000 kg/m³. An object floats in a liquid if it is less dense than the liquid. Use the table of densities where asked.'},
  levels,util:{rd,Q,TB,LQ},
  make:(z,level)=>z&&make(z,level)
});
})();
