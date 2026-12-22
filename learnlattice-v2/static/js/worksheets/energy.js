/* Skill (Physics, Grades 9–10): energy. Bronze ½mv², mgh, Fd; silver power, efficiency, mcΔT; gold rearranging, energy
 conservation, efficiency chains, kettles, mixing. g and c are on the question; exact fractions and roots, 3 s.f. only
 where needed. kWh and cost: electricity.js. Tests: tests/worksheets-energy.test.js */
(()=>{
'use strict';
var L=typeof module!=='undefined'&&module.exports?require('./engine.js'):window.LLWS;
const Fr=L.frac,{F,mul,div,add,sub,val}=Fr,ab=Math.abs,NB='\u00a0',CU='J/kg °C',SF=' Give your answer to 3 significant figures.',GG=' Use g = 9.8 N/kg.';
// '0.25' -> [1, 4]: given values are decimal strings, never floats
const Q=s=>{s=String(s);var i=s.indexOf('.');return i<0?F(+s):F(+s.replace('.',''),10**(s.length-i-1));};
const dt=a=>Fr.text(a,1),K=F(1000),G=F(98,10),H=F(100),TW=F(2);
const N=s=>/^\d{5,}(\.|$)/.test(s)?s.replace(/\d(?=(\d{3})+(\.|$))/g,'$&'+NB):s; // 25200 -> 25 200
const sig=s=>{var d=s.replace('.','').replace(/^0+/,'');return s.indexOf('.')<0?d.replace(/0+$/,'').length||1:d.length;};
// the square root of a fraction: exact, or null
const root=a=>{var n=Math.round(Math.sqrt(a[0])),d=Math.round(Math.sqrt(a[1]));return n*n===a[0]&&d*d===a[1]?F(n,d):null;};
// v (its fraction a, or null for a surd): {t: text, r: rounded to 3 s.f.}; null if too near a boundary
function fmt(v,a){
  if(a&&Fr.ends(a)){var s=dt(a);if(sig(s)<=3) return {t:s,r:0};}
  var e=Math.floor(Math.log10(v)),x=v/10**(e-2),q=Math.round(x),p=2-e;
  if(ab(ab(x-q)-.5)<.02||q>=1000||q<100||p<=0&&q%10===0) return null;
  return {t:p>0?(q/10**p).toFixed(p):String(q*10**-p),r:1};
}
// an unrounded value for a step: exact if short, else 5 s.f. and …
const sh=(v,a)=>{if(a&&Fr.ends(a)){var s=dt(a);if(s.length<=9) return N(s);}var k=Math.max(0,4-Math.floor(Math.log10(v))),p=10**k;return N((Math.floor(v*p*(1+1e-12))/p).toFixed(k))+'…';};
const an=s=>(/^(8|11\b|18\b)/.test(s)?'an ':'a ')+s;
const cap=s=>s[0].toUpperCase()+s.slice(1);
// ── worked steps: a chip per line; mass purple, speed pink, distance blue, time orange, energy teal, temperature red ──
const row=(c,lab,h)=>({k:'enj',html:`<span class="enj-row enj-k${c}"><span class="enj-chip">${lab}</span><span class="ws-m enj-line">${h}</span></span>`});
const n=a=>N(dt(a)),SH=a=>sh(val(a),a),c_=k=>(v,u)=>`<b class="enj-c${k}">${u?n(v)+' '+u:v}</b>`,cM=c_('m'),cV=c_('v'),cH=c_('h'),cT=c_('t'),cE=c_('e'),cD=c_('d'),EK='E<sub>k</sub>',EP='E<sub>p</sub>';
// unit changes: [factor, multiply?, base unit]
const CV={g:[1000,0,'kg'],km:[1000,1,'m'],kJ:[1000,1,'J'],kW:[1000,1,'W'],min:[60,1,'s']};
const g=(s,u)=>({s:String(s),u}),qt=x=>N(x.s)+' '+x.u;
// ── drawings: 220 × 132 ──
const svg=(b,c)=>`<svg class="enj-fig enj-f-${c}" viewBox="0 0 220 132" aria-hidden="true">${b}</svg>`;
const tx=(x,y,t,c,a)=>`<text class="enj-t enj-t${c}${/\?/.test(t)?' enj-un':''}${a?a>0?' enj-l':' enj-r':''}" x="${x}" y="${y}">${t}</text>`;
const pa=(c,d)=>`<path class="enj-${c.replace('.',' enj-')}" d="${d}"/>`,P=t=>t.replace(/([\w.-]+) ([^;]+);?/g,(m,c,d)=>pa(c,d)),ci=(c,x,y,r)=>`<circle class="enj-${c}" cx="${x}" cy="${y}" r="${r}"/>`,re=(c,x,y,w,h,r)=>`<rect class="enj-${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r||0}"/>`;
const at=(x,y,b,s)=>`<g transform="translate(${x} ${y})${s?` scale(${s})`:''}">${b}</g>`;
// sky or a room, and the ground from y down
const bg=(k,y)=>re('bg-'+(k==='floor'?'room':k==='lab'?'lab':'sky'),0,0,220,132,12)+pa('gr-'+k,`M0 ${y}H220V120a12 12 0 0 1-12 12H12a12 12 0 0 1-12-12z`);
const arr=(x,y,l,t,c)=>pa('ar.a'+c,`M${x} ${y}h${l}m-8-6 8 6-8 6`)+tx(x+l/2,y-9,t,c);
const dimV=(x,y1,y2,t)=>P(`dm M${x-5} ${y1}h10m-10 ${y2-y1}h10M${x} ${y1+1}V${y2-1}m-3.5-5 3.5 5 3.5-5M${x-3.5} ${y1+6}l3.5-5 3.5 5`)+tx(x+8,(y1+y2)/2+5,t,'h',1);
const dimH=(x1,x2,y,t)=>P(`dm M${x1} ${y-5}v10m${x2-x1}-10v10M${x1+1} ${y}H${x2-1}m-5-3.5 5 3.5-5 3.5M${x1+6} ${y-3.5}l-5 3.5 5 3.5`)+tx((x1+x2)/2,y+17,t,'h');
const clock=(x,y,t)=>re('cb',x-3,y-25,6,6,1)+ci('ck',x,y,19)+P(`ch M${x} ${y}V${y-12}M${x} ${y}l7 5`)+tx(x,y+37,t,'t');
// a person, feet at (0, 0)
const PO={stand:['M0-35V-20','M0-20-5 0M0-20 5 0','M0-33-8-23M0-33 8-23',0,-42],run:['M4-35 0-20','M0-20 9-13 6-2M0-20-5-10-14-9','M4-33 11-26 17-31M4-33-5-29-8-21',7,-42],
  push:['M5-32-4-18','M-4-18 2-9-2 0M-4-18-10-9-17 0','M5-30 18-27',9,-39],climb:['M0-35-1-20','M-1-20 7-15 8-6M-1-20-3-9 4-2','M0-33 9-43M0-33 10-28',-1,-42],ride:['M4-30-7-15','M-7-15 5-9 3 4','M3-28 14-18',9,-37]};
const man=(x,y,p,c)=>{p=PO[p];return at(x,y,pa('lm',p[1])+pa('to.p'+(c||1),p[0])+pa('sk',p[2])+ci('hd',p[3],p[4],5.5));};
const wh=(x,y,r)=>ci('wh',x,y,r)+ci('hb',x,y,r*.35);
const ART={ // standing on (0, 0)
  bike:()=>ci('tr',-19,-12,11)+ci('tr',19,-12,11)+P('fr M-19-12-9-29H11L19-12M-9-29 1-12 11-29M-19-12H1M-13-31h8M11-29 10-35h7')+man(-1,-16,'ride',2),
  run:()=>man(0,0,'run',3),
  car:()=>P('bd M-36-7v-9q0-5 6-6l9-1 10-11q2-2 5-2h15q4 0 6 3l7 10 9 2q5 1 5 6v8z;gl M-14-23l7-8h8v8zm19-8h8l6 8H5z')+wh(-20,-7,7)+wh(20,-7,7),
  foot:()=>ci('bw',0,-16,15)+P('ik M0-23l6.5 4.8-2.4 7.6h-8.2l-2.4-7.6zM0-31v4M14-20l-4 1.5M9-4 6-7M-9-4-6-7M-14-20l4 1.5'),
  tennis:()=>ci('by',0,-13,12)+P('sm M-9-21q8 8 0 16M9-21q-8 8 0 16'),
  skate:()=>man(0,-9,'stand',4)+P('fr M-17-9q3 3 6 3h22q3 0 6-3')+wh(-9,-3,3)+wh(9,-3,3),
  box:()=>re('bx',-19,-34,38,34,2)+P('bl M-19-22h38M-19-11h38M-10-34v34M10-34v34'),
  trolley:()=>P('tro M-20-31h38l-6 19h-28zM-12-31l3 19M-1-31v19M9-31l-3 19;fr M-26-36h7l7 28h26')+re('f1',-14,-40,10,10,2)+re('f2',0,-42,8,12,2)+wh(-9,-4,4)+wh(12,-4,4),
  sled:()=>re('bx',-12,-20,24,13,3)+P('fr M-22-1h36q8 0 8-9M-14-7h30M-10-1v-6M8-1v-6')
};
// up high, underside at (0, 0)
const TOP={
  crane:t=>P(`ro M0-14V${12-t};ro M0-20-12-12M0-20 12-12`)+re('bk',-15,-12,30,12,1)+P('bl M-15-6h30M-5-12v6M5-12v6M0-6V0'),
  drone:()=>P('dr M-22-15H22M-22-15v-4M22-15v-4;pr M-32-20h20M12-20h20')+re('db',-9,-19,18,11,4)+ci('gl',0,-12,3)+P('dr M-8-8l-4 8M8-8l4 8'),
  book:()=>re('f1',-16,-24,8,24,1)+re('f2',-7,-21,7,21,1)+re('f3',1,-26,9,26,1)+P('sh M-34 1.5H34'),
  lift:()=>re('lc',-19,-33,38,33,2)+P('ro M0-33V-60')+man(-7,-1,'stand',2)+man(8,-1,'stand',4),
  climb:()=>man(-2,0,'climb',3),
  stairs:()=>man(0,0,'run',1)
};
// a height: thing k, mass and height labels; o.t a time, o.e an energy
function high(k,m,h,o){
  o=o||{};var y=54,X=o.t?58:74,dx=o.t?112:142,b,sk=k==='book'?'floor':k==='climb'?'grass':'town',G0=112;
  b=bg(sk,G0);
  if(k==='crane') b+=P(`mt M18 ${G0}V12M10 12H${X+30}M18 26 34 12`);
  if(k==='lift') b+=re('sf',X-24,6,48,G0-6,2)+P(`rg M${X-24} 82h48`);
  if(k==='climb'){b+=P(`rk M0 ${G0}V22q20-10 42-4 8 6 10 20-4 12 4 24 8 14 4 28 2 12 8 22z`);X=60;}
  if(k==='stairs'){b=bg('floor',G0)+P(`st M6 ${G0}v-10h16v-12h14V78h14V66h14V54h34V${G0}z`);X=78;}
  b+=at(X,y,TOP[k](y-0))+dimV(dx,y,G0,h);
  b+=tx(k==='climb'?98:k==='stairs'?78:X,k==='stairs'?96:78,m,'m');
  if(k==='drone') b+=P(`ds M${X} 84V${G0-2}`);
  if(o.t) b+=clock(188,34,o.t);
  if(o.e) b+=tx(214,20,o.e,'e',-1);
  return svg(b,'high');
}
function move(k,m,v,e){
  var gr=k==='foot'?'grass':k==='tennis'?'court':k==='basket'?'floor':'road',y=102;
  return svg(bg(gr,y)+P(`wd M12 58h22M6 72h24M14 86h16`)+at(80,y,ART[k](),k==='car'||k==='run'||k==='skate'?1.25:1.15)+arr(136,66,56,v,'v')+tx(80,124,m,'m')+(e?tx(212,24,e,'e',-1):''),'move');
}
function push(k,f,d){
  var y=92,gr=k==='sled'?'snow':k==='box'||k==='trolley'?'floor':'road',b=bg(gr,y);
  if(k==='box') b+=man(30,y,'push',1)+at(68,y,ART.box());
  else if(k==='trolley') b+=man(24,y,'push',4)+at(68,y,ART.trolley());
  else if(k==='sled') b+=at(38,y,ART.sled())+P(`ro M60 ${y-10}L94 ${y-22}`)+man(104,y,'run',2);
  else b+=at(60,y,ART[k](),1.1);
  return svg(b+arr(k==='sled'?136:112,46,k==='sled'?60:70,f,'f')+dimH(24,196,y+13,d).replace(/y="[\d.]+"/,`y="${y+34}"`),'push');
}
function work(k,e,t){
  var b;
  if(k==='bike') b=bg('road',102)+at(70,102,ART.bike(),1.2);
  else if(k==='stairs') b=bg('floor',112)+P('st M14 112v-10h18V90h18V78h18V66h40v46z')+man(86,66,'run',1);
  else b=bg('town',112)+re('sf',34,6,48,106,2)+at(58,82,TOP.lift(0))+re('mo',42,6,32,16,4)+P('ch M52 14h12');
  return svg(b+clock(172,64,t)+tx(k==='stairs'?86:k==='bike'?34:112,k==='stairs'?108:38,e,'e',k==='lift'?1:0),'work');
}
// a Sankey diagram drawn to scale: p = the useful fraction
function sankey(p,a,u,w){
  var y=30,T=48,x=74,U=T*p,W=T-U,yb=y+U,r=x+10+W;
  return svg(re('bg-lab',0,0,220,132,12)+re('si',10,y,x-10,T)+P(`su M${x-1} ${y}H168V${y-6}L184 ${y+U/2} 168 ${yb+6}V${yb}H${x-1}z`)+
    P(`sw M${x-1} ${yb}Q${r} ${yb} ${r} ${yb+W+12}h7l-${(W/2+7).toFixed(1)} 14-${(W/2+7).toFixed(1)}-14h7Q${x+10} ${y+T} ${x-1} ${y+T}z`)+
    tx(42,y+T/2-4,'in','x')+tx(42,y+T/2+14,a,'x')+tx(136,18,'useful '+u,'e')+tx(r+16,w?98:104,'wasted'+(w==='? J'?NB+w:''),'w',1)+(w&&w!=='? J'?tx(r+16,114,w,'w',1):''),'sankey');
}
// heating: a kettle, pan, block or slab, a thermometer, its mass and temperatures
function heat(k,m,T,x){
  var b,gr=k==='slab'?'town':'lab';b=bg(gr,k==='slab'?104:108);
  if(k==='kettle') b+=P('kt M44 104 50 50q2-8 12-8h28q10 0 12 8l6 54z;wt M46.5 84 44 104h64l-2.5-20z;kh M104 54q26 2 18 38;kt M50 56 34 46l4-3 15 5z;kn M70 42v-6h12v6;ve M28 38q-6-8 0-14t0-14M40 34q-6-8 0-14');
  else if(k==='pan'||k==='oil') b+=P('kt M34 66h84v26q0 10-10 10H44q-10 0-10-10z')+pa(k==='oil'?'ol':'wt','M37 74h78v17q0 8-8 8H45q-8 0-8-8z')+P('kh M118 72h26;fl M52 108q-5-6 0-12 6 4 5 8 4-3 3-8 6 6 1 12zm34 0q-5-6 0-12 6 4 5 8 4-3 3-8 6 6 1 12z');
  else if(k==='slab') b+=ci('sun',34,30,15)+P('ry M34 8V3M12 30H7M18 14l-4-4M50 14l4-4M18 46l-4 4M52 42l12 12M56 32l16 5;cs M22 92 44 76h84l-12 16zM22 92h94v14H22zM116 92l12-16v14l-12 16z');
  else b+=re('bk2',38,52,70,54,4)+re('he',62,26,9,62,3)+P('wi M66 26V14H18v94;kn M88 52v22');
  b+=tx(72,{oil:94,pan:94,slab:103,block:99}[k]||78,m,'m');
  // thermometer
  b+=at(-7,0,P('th M162 28a6 6 0 0 1 12 0V78a11 11 0 1 1-12 0z')+ci('tb',168,87,7)+P('tl M168 84V44'));
  T.forEach((t,i)=>{b+=tx(173,i?40:78,t+' °C','d',1);});
  return svg(b+tx(110,126,x,'e'),'heat');
}
// falling from a platform, a bridge or a drop tower
function fall(k,h,v){
  var b=bg(k==='ride'?'town':'water',108),y=k==='pool'?54:30,X=92;
  if(k==='pool') b+=re('mt2',22,y+2,12,108-y)+re('pf',22,y,66,6,2)+man(80,y,'stand',2);
  else if(k==='bridge') b+=P(`br M0 ${y}H96v9H78q-6 30-6 69H50q0-40-26-69H0z`)+re('hb',84,y-9,12,9,4);
  else b+=re('mt2',56,6,12,102)+P('mz M56 20l12 14M56 40l12 14M56 60l12 14M56 80l12 14')+re('pf',70,y-14,34,14,4)+ci('hd',79,y-17,4.5)+ci('hd',93,y-17,4.5);
  return svg(b+P(`ds M${X} ${y+(k==='pool'?6:18)}V74;ar.av M${X} 78v24m-6-8 6 8 6-8`)+tx(X+10,98,v,'v',1)+dimV(160,y,107,h),'fall');
}
// a roller coaster drawn to scale
function coaster(h1,h2){
  var s=74/h1,y1=112-h1*s,y2=112-h2*s,b=bg('town',112);
  b+=P(`po M30 112V${y1+4}M58 112V${y1+34}`+(h2?`M142 112V${y2+6}M164 112V${y2+6}`:''));
  b+=pa('tk2',`M18 ${y1+3}Q36 ${y1-3} 46 ${y1+3}C66 ${y1+20} 74 106 100 106S${h2?`128 ${y2} 152 ${y2}q18 0 24 6`:'150 108 182 108'}`);
  const cart=(x,y)=>at(x,y,re('ca',-13,-13,26,10,3)+ci('hd',-6,-16,4)+ci('hd',5,-16,4)+wh(-7,-2,2.6)+wh(7,-2,2.6));
  b+=cart(36,y1)+cart(152,h2?y2:108)+(h2?P(`ar.av M168 ${y2-9}h24m-7-5 7 5-7 5`)+tx(180,y2-19,'? m/s','v'):P('ar.av M168 98h26m-7-5 7 5-7 5')+tx(180,88,'? m/s','v'));
  b+=P(`dm M12 ${y1+1}V111m-3-5 3 5 3-5M9 ${y1+6}l3-5 3 5`)+tx(60,y1+4<24?22:y1+4,h1+' m','h',1);
  if(h2) b+=P(`dm M190 ${y2+1}V111m-3-5 3 5 3-5M187 ${(y2+6).toFixed(1)}l3-5 3 5`)+tx(184,Math.min(108,(y2+112)/2+7),h2+' m','h',-1);
  return svg(b,'coaster');
}
// an efficiency chain: bars that shrink to scale
function chain(S,a,z){
  var b=re('bg-lab',0,0,220,132,12),w=200,n=S.length,st=n>2?31:42,y=8;
  b+=re('si',10,y,w,16,4)+tx(16,y+13,a,'x',1);y+=16;
  S.forEach((s,i)=>{var w2=w*s[1]/100;b+=pa('sg'+(i%3),`M10 ${y}H${10+w}L${(10+w2).toFixed(1)} ${y+st-14}H10z`)+tx(16,y+st/2-1,s[0]+' '+s[1]+'%','n',1);y+=st-14;
    b+=re('su',10,y,w2.toFixed(1),14,3);w=w2;y+=14;});
  return svg(b+tx(Math.max(18+w,60),y-2,z,'e',1),'chain');
}
function mix(m,a,n,b){
  const bk=(x,y,l,c)=>pa('w'+c,`M${x+2} ${y+l}h40v${44-l}q0 6-6 6h-28q-6 0-6-6z`)+P(`gb M${x-2} ${y}h4v44q0 6 6 6h28q6 0 6-6V${y}h4`);
  return svg(bg('lab',112)+bk(14,34,18,'h')+bk(82,34,12,'c')+bk(162,58,6,'m')+P('ar.ax M136 86h14m-6-5 6 5-6 5')+tx(69,72,'+','x')+
    tx(36,26,a+' °C','d')+tx(104,26,b+' °C','c')+tx(36,103,m,'m')+tx(104,103,n,'m')+tx(184,50,'? °C','d')+P('ve M28 12q-4-5 0-10M42 12q-4-5 0-10'),'mix');
}
const no=(kind,feedback)=>({correct:false,kind,feedback}),yes={correct:true,feedback:'Correct!'};
const G10='That uses g = 10. This question says g = 9.8 N/kg.',NOT='Use the change in temperature, ΔT, not the ',shc=w=>` The specific heat capacity of ${w.m} is ${w.c} ${CU}. `;
function make(z){
  var k=z.k,w=z.w,st=[],S=[],txt,fig,V,A,X,unit,f,tag,fm,D=1,e,m,h,t,c,u,p,E,I,O,T1,T2,dT;
  // s: a slip and its hint; up: the last formula upside down; KN, FM, SU, CA: worked steps
  const s=(v,x)=>S.push([(Array.isArray(v)?val(v):v)/D,x]),KN=(l,x,c)=>st.push(row(c||'k',l,x)),FM=x=>{fm=x.replace(/<[^>]+>/g,'');KN('formula',x,'f');},SU=x=>KN('substitute',x,'s'),CA=x=>KN('calculate',x,'c'),up=v=>s(v,'Upside down: '+fm.replace(/.*so /,'')+'.');
  // a given {s, u} in its base unit, with a step if it changes
  const base=(x,c)=>{var a=Q(x.s),t=CV[x.u];if(!t) return a;a=t[1]?mul(a,F(t[0])):div(a,F(t[0]));KN('convert',`${qt(x)} ${t[1]?'×':'÷'} ${t[0]} = ${c(a,t[2])}`,'u');return a;};
  // the slip of leaving x in its own unit
  const cs=(x,v)=>{var t=CV[x.u];if(t) s(v,`Change ${x.u==='min'?'minutes':x.u} to ${t[2]==='s'?'seconds':t[2]} first: ${t[1]?'×':'÷'} ${t[0]}.`);};
  // the answer a in unit bu, asked for in u (kJ from 10 000 J: big)
  const ans=(y,a,bu,u)=>{if(y) CA(`${y} = ${SH(a)} ${bu}`);if(u&&u!==bu){D=1000;var b=div(a,K);KN('convert',`${SH(a)} ${bu} ÷ 1000 = ${SH(b)} ${u}`,'u');s(val(a)*1000,z.m&&z.m.u==='g'?'1000 times too big: check g to kg, then J to kJ.':`That is in ${bu}. The question asks for ${u}: ÷ 1000.`);a=b;}A=a;V=val(a);unit=u||bu;};
  const big=(a,y)=>u=(val(a)>=1e4?'k':'')+y;
  // v = √X: exact or a surd, and its slips
  const sq=y=>{SU(`v = √(${y}) = √${SH(X)}`);V=Math.sqrt(val(X));A=root(X);unit='m/s';CA(`v = ${sh(V,A)} m/s`);s(X,'That is v². Take the square root.');s(V/Math.SQRT2,`Do not forget the 2: ${fm.replace(/.*so /,'')}.`);};
  const rise=()=>{T1=Q(z.a);T2=Q(z.b);dT=sub(T2,T1);KN('change',`ΔT = ${z.b} − ${z.a} = ${cD(dT,'°C')}`);};
  var qm=z.m&&qt(z.m),qh=z.h&&z.h.u&&qt(z.h),qe=z.e&&qt(z.e),tq=z.t&&qt(z.t);
  if(k==='ek'){m=base(z.m,cM);var v=Q(z.v),v2=mul(v,v),mv=mul(m,v);e=div(mul(m,v2),TW);
    txt=w.t(qm,z.v+' m/s')+` Find ${w.o||'its'} kinetic energy in ${big(e,'J')}.`;fig=move(w.a,qm,z.v+' m/s');
    FM(EK+' = ½ × m × v²');SU(`${EK} = ½ × ${cM(m,'kg')} × (${cV(z.v+' m/s')})²`);KN('square first',`${z.v}² = ${n(v2)}, so ${EK} = ½ × ${n(m)} × ${n(v2)}`);ans(EK,e,'J',u);
    cs(z.m,val(e)*1000);s(mul(m,v2),`Do not forget the ½: ${fm}.`);s(val(mv)/2,`Square the speed first: ${fm}.`);s(mv,'v² means v × v, not v × 2.');s(Math.pow(val(mv)/2,2),'Only the speed is squared, not the ½ and the mass.');
  } else if(k=='ep'){m=base(z.m,cM);h=base(z.h,cH);e=mul(mul(m,G),h);
    txt=w.t(qm,qh)+` Find the gravitational potential energy ${w.p||'it gains'} in ${big(e,'J')}.`+GG;fig=high(w.a,qm,qh);
    FM(EP+' = m × g × h');SU(`${EP} = ${cM(m,'kg')} × 9.8 N/kg × ${cH(h,'m')}`);ans(EP,e,'J',u);
    cs(z.m,val(e)*1000);cs(z.h,val(e)/1000);X=mul(m,h);s(X,`Do not forget g: ${fm}.`);s(val(X)*10,G10);
  } else if(k=='w'){O=Q(z.f);h=base(z.d,cH);e=mul(O,h);
    txt=w.t(z.f+' N',qt(z.d))+` Find the work done by this force in ${big(e,'J')}.`;fig=push(w.a,z.f+' N',qt(z.d));
    FM('W = F × d');SU(`W = ${cE(O,'N')} × ${cH(h,'m')}`);ans('W',e,'J',u);if(D<2) cs(z.d,val(e)/1000);s(div(O,h),fm+': multiply.');
  } else if(k=='p'){E=base(z.e,cE);t=base(z.t,cT);e=div(E,t);
    txt=w.t(qe,tq)+` Find ${w.p||'its'} power in ${big(e,'W')}.`;fig=work(w.a,qe,tq);
    FM(`P = ${w.j?'E':'W'} ÷ t`);SU(`P = ${cE(E,'J')} ÷ ${cT(t,'s')}`);ans('P',e,'W',u);cs(z.t,val(e)*60);if(D<2) cs(z.e,val(e)/1000);up(div(t,E));s(mul(t,E),`Divide by the time: ${fm}.`);
  } else if(k=='pl'){m=Q(z.m.s);h=Q(z.h.s);t=Q(z.t.s);X=mul(m,h);E=mul(X,G);e=div(E,t);
    txt=w.t(qm,qh,tq)+` Find ${w.p} useful power in ${big(e,'W')}.`+GG;fig=high(w.a,qm,qh,{t:tq});
    FM(`work done = ${EP} gained = m × g × h`);SU(`${EP} = ${cM(m,'kg')} × 9.8 N/kg × ${cH(h,'m')} = ${cE(E,'J')}`);FM('P = W ÷ t');SU(`P = ${n(E)} J ÷ ${cT(t,'s')}`);ans('P',e,'W',u);
    s(E,`That is the energy. Now divide by the time: ${fm}.`);s(div(X,t),'Do not forget g: the energy is m × g × h.');
  } else if(k=='ef'){I=Q(z.i);O=Q(z.o);var B=sub(I,O),pc=z.pc;e=div(O,I);
    txt=`${w.n} takes in ${n(I)} J of energy. `+(z.ws?`It wastes ${n(B)} J.`:`It usefully transfers ${n(O)} J ${w.f}.`)+` Find its efficiency as a ${pc?'percentage':'decimal'}.`;
    fig=sankey(val(e),n(I)+' J',z.ws?'?':n(O)+' J',z.ws?n(B)+' J':'');
    if(z.ws) KN('useful',`${n(I)} J − ${n(B)} J = ${cE(O,'J')}`);
    FM('efficiency = useful output ÷ total input');SU(`efficiency = ${cE(O,'J')} ÷ ${n(I)} J`);CA(`efficiency = ${n(e)}`);A=e;unit='';if(pc) pct();V=val(A);
    s(div(B,I),'That is the wasted share.');up(div(I,O));s(div(O,B),'Divide by the total input, not the wasted energy.');if(!pc) s(mul(e,H),'That is the percentage. The question asks for a decimal: ÷ 100.');
  } else if(k=='eu'){I=Q(z.i);p=div(Q(z.p),H);O=mul(I,p);B=sub(I,O);
    txt=`${w.n} is ${z.p}% efficient. It takes in ${n(I)} J of energy. Find the energy it ${z.ws?'wastes':'usefully transfers '+w.f} in J.`;fig=sankey(val(p),n(I)+' J',z.ws?'':'? J',z.ws?'? J':'');
    KN('as a decimal',`${z.p}% = ${dt(p)}`);FM('useful output = efficiency × total input');SU(`useful = ${dt(p)} × ${n(I)} J = ${cE(O,'J')}`);
    if(z.ws) CA(`wasted = ${n(I)} J − ${n(O)} J = ${n(B)} J`);ans(0,z.ws?B:O,'J');
    s(z.ws?O:B,z.ws?'That is the useful energy. Take it away from the total.':'That is the wasted energy. The question asks for the useful energy.');s(val(I)*+z.p,'Change the percentage to a decimal first: ÷ 100.');s(div(I,p),'Multiply by the efficiency, do not divide.');
  } else if(k=='sh'){m=base(z.m,cM);rise();c=mul(m,Q(w.c));e=mul(c,dT);
    txt=w.t(qm,z.a+' °C',z.b+' °C')+shc(w)+`Find the energy transferred to the ${w.m} in ${big(e,'J')}.`;fig=heat(w.a,qm,[z.a,z.b],`c = ${w.c} ${CU}`);
    FM('E = m × c × ΔT');SU(`E = ${cM(m,'kg')} × ${w.c} × ${cD(dT,'°C')}`);ans('E',e,'J',u);cs(z.m,val(e)*1000);s(mul(c,T2),NOT+'final temperature.');s(mul(c,T1),NOT+'starting temperature.');
  } else if(k=='rv'){m=base(z.m,cM);E=base(z.e,cE);X=div(mul(TW,E),m);
    txt=w.t(qm,qe)+` Find ${w.o||'its'} speed in m/s.`;fig=move(w.a,qm,'? m/s',qe);
    FM(`${EK} = ½ × m × v², so v = √(2 × ${EK} ÷ m)`);sq(`2 × ${cE(E,'J')} ÷ ${cM(m,'kg')}`);s(val(X)/2,'Multiply by 2, divide by m, then take the square root.');cs(z.e,Math.sqrt(val(X)/1000));cs(z.m,Math.sqrt(val(X)/1000));
  } else if(k=='rh'){m=base(z.m,cM);E=base(z.e,cE);X=mul(m,G);e=div(E,X);
    txt=w.r(qm,qe)+` Find the height ${w.q||'it rises'} in m.`+GG;fig=high(w.a,qm,'? m',{e:qe});
    FM(`${EP} = m × g × h, so h = ${EP} ÷ (m × g)`);SU(`h = ${cE(E,'J')} ÷ (${cM(m,'kg')} × 9.8 N/kg) = ${n(E)} ÷ ${n(X)}`);ans('h',e,'m');
    s(div(E,m),'Do not forget g: h = Ep ÷ (m × g).');up(div(X,E));cs(z.e,val(e)/1000);cs(z.m,val(e)/1000);
  } else if(k=='rt'){m=base(z.m,cM);E=base(z.e,cE);c=mul(m,Q(w.c));dT=div(E,c);T1=Q(z.a);T2=add(T1,dT);
    txt=`${w.r(qm)} at ${z.a} °C is given ${qe} of energy.${shc(w)}Find its ${z.fin?'final temperature':'temperature rise'} in °C.`;fig=heat(w.a,qm,[z.a,z.fin?'?':'+ ?'],`E = ${qe}`);
    FM('E = m × c × ΔT, so ΔT = E ÷ (m × c)');SU(`ΔT = ${cE(E,'J')} ÷ (${cM(m,'kg')} × ${w.c}) = ${n(E)} ÷ ${n(c)}`);ans('ΔT',dT,'°C');
    if(z.fin){A=T2;V=val(A);KN('add the rise',`${z.a} °C + ${SH(dT)} °C = ${SH(A)} °C`);s(dT,`That is the temperature rise. Add it to ${z.a} °C.`);}else s(T2,'That is the final temperature. The question asks for the rise.');
    up(div(c,E));if(!z.fin) cs(z.e,val(dT)/1000);
  } else if(k=='rc'){m=Q(z.m.s);E=base(z.e,cE);rise();X=mul(m,dT);
    txt=`A ${qm} metal block needs ${qe} of energy to warm up from ${z.a} °C to ${z.b} °C. Find the specific heat capacity of the metal in ${CU}.`;fig=heat('block',qm,[z.a,z.b],`E = ${qe}`);
    FM('E = m × c × ΔT, so c = E ÷ (m × ΔT)');SU(`c = ${cE(E,'J')} ÷ (${cM(m,'kg')} × ${cD(dT,'°C')}) = ${n(E)} ÷ ${n(X)}`);ans('c',e=div(E,X),CU);
    s(div(E,mul(m,T2)),NOT+'final temperature.');s(div(E,dT),'Divide by the mass as well: c = E ÷ (m × ΔT).');cs(z.e,val(e)/1000);
  } else if(k=='dr'||k==='rc2'){h=Q(z.h);O=Q(z.h2||0);e=sub(h,O);X=mul(mul(TW,G),e);
    if(w){txt=w.t(z.h+' m')+` There is no air resistance. Find ${w.p} speed just before ${w.e}`;fig=fall(w.a,z.h+' m','? m/s');}
    else{txt=`A roller coaster car starts from rest at the top of ${an(z.h)} m hill and rolls ${O[0]?`to the top of ${an(z.h2)} m hill`:'down to ground level'}. There is no friction or air resistance. Find its speed there`;fig=coaster(+z.h,+z.h2);
      if(O[0]) KN('height lost',`${z.h} m − ${z.h2} m = ${cH(e,'m')}`);}
    txt+=' in m/s.'+GG;KN('energy',`${EP} lost = ${EK} gained`);FM('m × g × h = ½ × m × v², so v = √(2 × g × h)');KN('m cancels','the mass does not matter');sq('2 × 9.8 × '+cH(e,'m'));
    if(O[0]) [h,O].map(x=>s(Math.sqrt(19.6*val(x)),'Use the height it has lost: first hill − second hill.'));
    s(Math.sqrt(20*val(e)),G10);s(val(X)/2,'g × h is not the speed: v = √(2 × g × h).');
  } else if(k=='ch'){var ds=z.S.map(x=>div(Q(x[1]),H)),li=z.S.map(x=>`${x[2]} is ${x[1]}% efficient`),av=x=>s(val(x)*val(I),'Not the average or the sum: multiply the efficiencies together.');e=ds.reduce(mul);I=z.i?Q(z.i):H;
    txt=cap(li.slice(0,-1).join(', '))+' and '+li[li.length-1]+'. '+(z.i?`Find the energy that ends up ${z.o} in J for every ${n(I)} J that goes in.`:'Find the overall efficiency as a percentage.');fig=chain(z.S,z.i?n(I)+' J in':'100% in',z.i?'? J':'? %');
    KN('as decimals',z.S.map((x,i)=>`${x[1]}% = ${dt(ds[i])}`).join(', '));FM('overall efficiency = multiply the efficiencies');SU(ds.map(dt).join(' × ')+' = '+n(e));
    if(z.i){SU(`useful = ${n(e)} × ${n(I)} J`);ans('useful',mul(I,e),'J');}else{pct();I=F(1);}
    X=ds.reduce(add);av(X);av(div(X,F(ds.length)));X=ds[ds.length-1];s(mul(I,div(e,X)),'That leaves out the last stage.');s(mul(I,X),'That is only the last stage: multiply them all.');
  } else if(k=='kt'){z.b='100';m=Q(z.m.s);p=Q(z.P);O=mul(p,z.p?div(Q(z.p),H):F(1));
    txt=`A ${z.P} W kettle heats ${qm} of water from ${z.a} °C to 100 °C.${shc(SP[0])}${z.p?`The kettle is ${z.p}% efficient.`:'All of the energy goes to the water.'} Find the time this takes in s.`;fig=heat('kettle',qm,[z.a,z.b],z.P+' W'+(z.p?', '+z.p+'% efficient':''));
    rise();E=mul(mul(m,F(4200)),dT);e=div(E,O);FM('E = m × c × ΔT');SU(`E = ${cM(m,'kg')} × 4200 × ${cD(dT,'°C')} = ${cE(E,'J')}`);
    if(z.p) KN('useful power',`${dt(div(Q(z.p),H))} × ${z.P} W = ${cE(O,'W')}`);FM('t = E ÷ P');SU(`t = ${n(E)} J ÷ ${n(O)} W`);ans('t',e,'s');
    if(z.p){s(div(E,p),`Only ${z.p}% of the power heats the water: divide by ${n(O)} W.`);s(div(mul(E,O),mul(p,p)),'Divide by the efficiency: a kettle that wastes energy takes longer.');}
    s(val(e)*100/val(dT),NOT+'final temperature.');up(div(O,E));
  } else if(k=='mx'){m=Q(z.m.s);O=Q(z.n.s);T1=Q(z.a);T2=Q(z.b);I=mul(m,T1);E=mul(O,T2);X=add(m,O);h=add(I,E);tag='Challenge';
    txt=`${qm} of hot water at ${z.a} °C is mixed with ${qt(z.n)} of cold water at ${z.b} °C. No energy is lost to the surroundings. Find the final temperature in °C.`;fig=mix(qm,z.a,qt(z.n),z.b);
    KN('energy','lost by hot water = gained by cold water');FM('m₁ × c × (T₁ − T) = m₂ × c × (T − T₂)');SU(`c cancels: ${cM(z.m.s)} × (${cD(z.a)} − T) = ${cM(z.n.s)} × (T − ${cD(z.b)})`);KN('collect T',`${n(I)} + ${n(E)} = ${n(X)} × T`);
    ans(`T = ${n(h)} ÷ ${n(X)}`,div(h,X),'°C');
    s((+z.a+ +z.b)/2,'Not the average: there is more water at one temperature than the other.');s(div(add(mul(O,T1),mul(m,T2)),X),'The masses are swapped over: match each to its own temperature.');
  }
  // a decimal efficiency e as a percentage
  function pct(){s(e,'That is the decimal. The question asks for a percentage: × 100.');A=mul(e,H);V=val(A);unit='%';D=.01;KN('as a %',`${n(e)} × 100 = ${SH(A)}%`,'u');}
  if(!V||!(f=fmt(V,A))) return null;
  var j=(unit&&unit!=='%'?' ':'')+unit,x=N(f.t)+j;
  if(f.r){txt+=SF;KN('round',`${sh(V,A)}${j} ≈ ${x} (3 s.f.)`,'r');}
  st.push({k:'enj',f:'fin',html:`<span class="enj-row enj-fin"><span class="ws-m">answer = <b class="enj-a">${x}</b></span></span>`});
  var q={k,fm,V,unit,rnd:f.r,rise:k==='rt'&&!z.fin,text:txt,equation:true,steps:st,answerText:x,slips:S.filter(y=>isFinite(y[0])&&ab(y[0]-V)>1e-9*Math.max(1,V)),
    html:`<span class="enj-q">${fig}<span class="enj-qt">${tag?`<span class="enj-ext">${tag}</span> `:''}${txt}</span></span>`,answerHtml:`<span class="ws-m enj-a">${x}</span>`,unitGuard:true};
  q.check=y=>check(q,y);
  return q;
}
// ── the answer checker: its own unit reader ──
const UN={};
`J joule|kJ kilojoule|W watt|kW kilowatt|m metre meter|km|cm|m/s ms-1 ms^-1 ms⁻¹ mps metrespersecond meterspersecond|km/h kmh kph|s sec second|min minute|% percent|°C c ° degree degreesc celsius|j/kg°c j/kgc j/(kg°c) j/(kgc) j/kgk|N newton|kg`
  .split('|').forEach(x=>{x=x.split(' ');x.forEach(y=>{UN[y.toLowerCase()]=UN[y.toLowerCase()+'s']=x[0]==='j/kg°c'?CU:x[0];});});
const FA={J:[1,'J'],kJ:[1e3,'J'],W:[1,'W'],kW:[1e3,'W'],m:[1,'m'],km:[1e3,'m'],cm:[.01,'m'],'m/s':[1,'v'],'km/h':[5/18,'v'],s:[1,'s'],min:[60,'s'],'%':[.01,'e'],'':[1,'e']};
function unitOf(u,q){
  u=u.replace(/[\s.·*]/g,'');if(!u) return '';
  if(q&&q.rise&&u==='k') return '°C';
  return UN[u]||null;
}
function check(q,s0){
  var s=String(s0==null?'':s0).toLowerCase().replace(/[−–—]/g,'-').replace(/\u00a0/g,' ').trim();
  if(!s) return no('parse','Type your answer first.');
  if(s.length>40) return no('parse','That answer is too long. Type just the value.');
  s=s.replace(/^\s*(e[kp]?|efficiency|[wvhptc]|δt)\s*[=≈~]/,'').replace(/(\d)[, ](?=\d{3}(\D|$))/g,'$1').trim();
  if(/^\d*,\d+/.test(s)) return no('parse','Use a decimal point, not a comma.');
  var mm=s.match(/^([-+]?[\d.]*\d(?:\s*\/\s*\d+)?)(.*)$/),u=mm?unitOf(mm[2],q):'',U=q.unit;
  if(mm) s=mm[1];
  if(u===null) return no('parse',U?'Write the unit as '+U+', or leave it off.':'An efficiency as a decimal has no unit. Type just the number.');
  var r=L.readNumber(s);if(r.err) return no('parse',r.err);
  var res=num(q,s,r);
  if(u&&u!==U){
    var a=FA[u],b=FA[U],T=U||'a decimal';
    if(a&&b&&a[1]===b[1]&&ab(val(r.n)*a[0]-q.V*b[0])<=(q.rnd?.006:1e-6)*q.V*b[0]) return no('unit',`That is right ${u==='%'?'as a percentage':'in '+u}, but the question asks for ${T==='%'?'a percentage':T}.`);
    if(res.correct) return no('unit',U?'The number is right, but check your unit: the answer is in '+U+'.':'The number is right, but an efficiency has no unit.');
    if(!U||!a||!b||a[1]!==b[1]) return res;
    return no('wrong',`Check your unit as well: the question asks for ${U}. `+res.feedback);
  }
  return res;
}
// typed digits: [significant figures, place of the last one]
function digs(s){var m=s.replace(/^[-+]/,'').match(/^(\d*)(?:\.(\d*))?$/);if(!m) return [9,-9];
  var i=m[1].replace(/^0+/,''),d=m[2]||'';if(d) return [(i+d).replace(/^0+/,'').length,-d.length];var z=i.length-i.replace(/0+$/,'').length;return [i.length-z||1,z];}
function num(q,s,r){
  var v=val(r.n),V=q.V,dg=digs(s),tol=.5*10**dg[1]+1e-9*V;
  if(ab(v-V)<=1e-10*V) return yes;
  if(q.rnd){if(dg[0]>=3&&ab(v-V)<=tol) return yes;
    if(dg[0]===2&&ab(v-V)<=tol||dg[0]<3&&ab(v-V)<=.06*V&&!q.slips.some(y=>ab(v-y[0])<=tol)) return no('wrong','Nearly: give your answer to 3 significant figures.');}
  var hit=q.slips.filter(y=>ab(v-y[0])<=(dg[0]>1?tol:Math.max(1e-9*ab(y[0]),.5*10**(dg[1]-2)))).sort((x,y)=>ab(v-x[0])-ab(v-y[0]))[0];if(hit) return no('wrong',hit[1]);
  if(q.rnd&&ab(v-V)<.01*V) return no('wrong','Round to 3 significant figures: look at the fourth to decide.');
  return no('wrong','Look again. Start from '+q.fm+'.');
}
// ── contexts: realistic ranges [low, high, step, unit] ──
const rng=(r,a)=>String(+(a[0]+a[2]*r.int(0,Math.round((a[1]-a[0])/a[2]))).toFixed(3)),gr=(r,a)=>g(rng(r,a),a[3]);
const mv=(a,n,vb,m,v,o)=>{var y=o==='their';return {a,m,v,o,t:(x,e)=>`${n} ${y?'of total mass':'of mass'} ${x} `+(/m\/s/.test(e)?`${vb} at ${e}.`:`${y?'have':'has'} ${e} of kinetic energy.`)};};
const MOV=[
  mv('bike','A cyclist and bike','move',[70,100,5,'kg'],[4,12,1],'their'),
  mv('run','A runner','runs',[50,80,2,'kg'],[3,9,.5],'the runner’s'),
  mv('car','A car','travels',[900,1600,100,'kg'],[8,30,1]),
  mv('foot','A football','moves',[410,450,10,'g'],[10,30,1]),
  mv('tennis','A tennis ball','moves',[56,59,1,'g'],[20,50,2]),
  mv('skate','A skateboarder','moves',[45,75,5,'kg'],[2,7,.5],'the skateboarder’s')
];
const hi=(a,m,h,t,r,p,q)=>({a,m,h,t,r:(x,e)=>`${r(x)} ${e} of gravitational potential energy.`,p,q});
const HI=[
  hi('crane',[200,900,50,'kg'],[5,30,1,'m'],(m,h)=>`A crane lifts ${an(m)} load of bricks through ${h}.`,m=>`A crane lifts ${an(m)} load of bricks. The load gains`),
  hi('drone',[250,900,50,'g'],[20,100,5,'m'],(m,h)=>`A drone of mass ${m} rises ${h}.`,m=>`A drone of mass ${m} gains`),
  hi('book',[400,1500,100,'g'],[1.2,2,.1,'m'],(m,h)=>`${m} of books are lifted ${h} from the floor to a shelf.`,m=>`${m} of books are lifted from the floor to a shelf. They gain`,'they gain','they are lifted'),
  hi('lift',[600,1200,50,'kg'],[6,40,2,'m'],(m,h)=>`A lift and its passengers have a total mass of ${m}. They rise ${h}.`,m=>`A lift and its passengers have a total mass of ${m}. They gain`,'they gain','they rise'),
  hi('climb',[50,80,5,'kg'],[4,25,1,'m'],(m,h)=>`A climber of mass ${m} climbs ${h} up a cliff.`,m=>`A climber of mass ${m} on a cliff gains`,'the climber gains','climbed'),
  hi('climb',[55,85,5,'kg'],[.2,.9,.1,'km'],(m,h)=>`A hiker of mass ${m} walks up a mountain to a point ${h} higher.`,m=>`A hiker of mass ${m} walking up a mountain gains`,'the hiker gains','climbed')
];
const pu=(a,f,d,t)=>({a,f,d,t}),flat=n=>(f,d)=>`A ${n} ${d} on a flat road with a constant driving force of ${f}.`;
const PU=[
  pu('trolley',[20,60,5],[10,50,2,'m'],(f,d)=>`A shopper pushes a trolley with a force of ${f} for ${d}.`),
  pu('box',[80,250,10],[2,15,.5,'m'],(f,d)=>`A worker pushes a crate with a force of ${f} for ${d} across a floor.`),
  pu('sled',[40,120,5],[20,200,10,'m'],(f,d)=>`A child pulls a sledge along level snow with a horizontal force of ${f} for ${d}.`),
  pu('bike',[15,35,1],[1.5,8,.5,'km'],flat('cyclist rides')),pu('car',[300,600,20],[.4,1.5,.1,'km'],flat('car travels'))
];
const OS='the student’s';
const PW=[{a:'stairs',P:[200,500,10],x:[4,12,1,'s'],p:OS,t:(e,t)=>`A student running upstairs does ${e} of work in ${t}.`},{a:'bike',j:1,P:[120,250,10],x:[1,10,1,'min'],t:(e,t)=>`The motor of an electric bike transfers ${e} of energy in ${t}.`},
  {a:'lift',P:[4000,18000,500],x:[8,40,1,'s'],t:(e,t)=>`A lift motor does ${e} of work in ${t}.`}];
const PL=[{a:'crane',m:[200,800,50,'kg'],h:[5,20,1,'m'],s:[10,40,2,'s'],p:'the crane’s',hi:9e3,t:(m,h,t)=>`A crane lifts ${an(m)} load of bricks through ${h} in ${t}.`},
  {a:'stairs',m:[45,75,5,'kg'],h:[3,6,.5,'m'],s:[4,12,1,'s'],p:OS,hi:600,t:(m,h,t)=>`A student of mass ${m} runs up stairs to a floor ${h} higher in ${t}.`}];
// machines and their usual efficiencies (%)
const EFS=`An LED lamp|as light|30|45;A filament lamp|as light|4|6;An electric motor|as kinetic energy|75|95;A kettle|to the water|80|92;A phone charger|to the phone battery|75|90;A petrol engine|as kinetic energy|20|35;A solar panel|as electricity|15|22;A wind turbine|as electricity|30|45;A gas boiler|to the water|85|94;An electric fan|as kinetic energy of the air|50|80`
  .split(';').map(x=>{x=x.split('|');return {n:x[0],f:x[1],lo:+x[2],hi:+x[3]};});
// materials: weight, name, c, picture, masses, temperatures before and after
const sp=(w,m,c,a,M,A,B,t,r)=>({w,m,c,a,M,A,B,t,r}),RT=[18,24,1];
const block=(m,c)=>sp(1,m,c,'block',[.5,2,.5,'kg'],RT,[35,80,5],(x,a,b)=>`An electric heater warms a ${x} block of ${m} from ${a} to ${b}.`,x=>`A ${x} block of ${m}`);
const SP=[
  sp(3,'water','4200','kettle',[.5,1.7,.1,'kg'],[15,22,1],[100,100,1],(x,a,b)=>`A kettle heats ${x} of water from ${a} to ${b}.`,x=>`A kettle holding ${x} of water`),
  sp(2,'water','4200','pan',[300,900,50,'g'],[15,22,1],[60,100,5],(x,a,b)=>`A pan on a stove holds ${x} of water, which warms from ${a} to ${b}.`),
  block('aluminium','900'),block('copper','385'),block('iron','450'),
  sp(1,'olive oil','1970','oil',[200,600,50,'g'],RT,[150,180,5],(x,a,b)=>`${x} of olive oil in a pan is heated from ${a} to ${b}.`),
  sp(1,'concrete','880','slab',[20,45,1,'kg'],[12,18,1],[28,42,2],(x,a,b)=>`A ${x} concrete paving slab warms in the sun from ${a} to ${b}.`)
];
const DR=[
  {a:'pool',h:['3','5','7.5','10'],t:h=>`A diver steps off a platform ${h} above the water.`,p:'the diver’s',e:'entering the water'},
  {a:'bridge',H:[8,30,.5],t:h=>`A stone is dropped from rest from a bridge ${h} above a river.`,p:'its',e:'it hits the water'},
  {a:'ride',H:[15,50,.5],t:h=>`A drop-tower ride starts from rest and falls freely through ${h}.`,p:'its',e:'the brakes start'}
];
// chains: where the energy ends up, then [efficiencies, words] for each stage
const GS=[[45,50,55,60],'a gas power station'],GR=[[90,92,94],'the power grid'],KT=[[80,85,90],'a kettle'];
const CH=[['as light',GS,GR,[[30,35,40,45],'an LED lamp']],['in the hot water',[[35,40,45],'a wind turbine'],GR,KT],['in the hot water',GS,KT],
  ['as kinetic energy',[[18,20,22],'a solar panel'],[[85,90,95],'its battery'],[[80,85,90],'the motor it drives']],
  ['as kinetic energy of the car',[[25,30,35],'a petrol engine'],[[80,85,90],'the gearbox it turns']]];
// ── levels ──
// 45% of the time, draw again until the answer needs no rounding
const W=(w,mk)=>({w,make:r=>{var z=mk(r),i=0,x;if(r()<.45) for(;i<12&&!((x=z&&make(z))&&!x.rnd);i++) z=mk(r);return z;}});
const kj=(v,d)=>v>=1e4?g(+(v/1000).toPrecision(d),'kJ'):g(+v.toPrecision(d),'J'),kg=m=>m.u==='g'?m.s/1000:+m.s,pk=(r,...a)=>String(r.pick(a));
var levels={
  bronze:{label:'Bronze',templates:[
    W(4,r=>{var w=r.pick(MOV);return {k:'ek',w,m:gr(r,w.m),v:rng(r,w.v)};}),
    W(4,r=>{var w=r.pick(HI);return {k:'ep',w,m:gr(r,w.m),h:gr(r,w.h)};}),
    W(3.4,r=>{var w=r.pick(PU);return {k:'w',w,f:rng(r,w.f),d:gr(r,w.d)};})
  ]},
  silver:{label:'Silver',templates:[
    W(2,r=>{var w=r.pick(PW),t=gr(r,w.x);return {k:'p',w,e:kj(rng(r,w.P)*t.s*(t.u==='min'?60:1),2),t};}),
    W(1,r=>{var w=r.pick(PL),z={k:'pl',w,m:gr(r,w.m),h:gr(r,w.h),t:gr(r,w.s)},P=9.8*z.m.s*z.h.s/z.t.s;return P>150&&P<w.hi?z:null;}),
    W(2.2,r=>{var w=r.pick(EFS),i=pk(r,20,40,50,60,80,120,150,200,250,400,500,800,1000,2000),o=i*r.int(w.lo,w.hi)/100;return o%1?null:{k:'ef',w,i,o:String(o),ws:r()<.3,pc:r()<.6};}),
    W(1.3,r=>{var w=r.pick(EFS);return {k:'eu',w,i:pk(r,50,80,150,200,300,400,500,600,800,1200,1500,2000,5000),p:String(r.int(w.lo,w.hi)),ws:r()<.35};}),
    W(3,r=>{var w=SP[r.weighted(SP)];return {k:'sh',w,m:gr(r,w.M),a:rng(r,w.A),b:rng(r,w.B)};})
  ]},
  gold:{label:'Gold',templates:[
    W(1.8,r=>{var w=r.pick(MOV),m=gr(r,w.m),v=rng(r,w.v);return {k:'rv',w,m,e:kj(kg(m)*v*v/2,r()<.5?3:2)};}),
    W(1.2,r=>{var w=r.pick(HI),m=gr(r,w.m),h=gr(r,w.h);return {k:'rh',w,m,e:kj(kg(m)*9.8*h.s*(h.u==='km'?1000:1),w.a==='book'?2:3)};}),
    W(1.4,r=>{var w=SP[r.pick([0,0,2,3,4])],m=gr(r,w.M);return {k:'rt',w,m,a:rng(r,w.A),e:kj(m.s*w.c*r.int(10,65),2),fin:r()<.5};}),
    W(.7,r=>{var m=gr(r,[.5,2,.5,'kg']),a=+pk(r,18,20,22,25),d=r.int(1,5)*10,e=pk(r,900,385,450,130)*m.s*d,x=kj(e,3);return ab(x.s*(x.u==='kJ'?1000:1)-e)>1e-6?null:{k:'rc',m,a:String(a),b:String(a+d),e:x};}),
    W(1.6,r=>{var w=r.pick(DR);return {k:'dr',w,h:w.h?r.pick(w.h):rng(r,w.H)};}),
    W(1.8,r=>{var h=r.int(20,60),y=r()<.25?0:r.int(8,h-6);return y>h*.8?null:{k:'rc2',h:String(h),h2:String(y)};}),
    W(1.4,r=>{var c=r.pick(CH);return {k:'ch',o:c[0],S:c.slice(1).map(x=>[x[1].replace(/^\S+ | it .*/g,''),pk(r,...x[0]),x[1]]),i:r()<.45?pk(r,1000,2000,5000,10000):0};}),
    W(1.4,r=>({k:'kt',P:pk(r,2000,2200,2400,2500,2800,3000),m:gr(r,[.4,1.7,.1,'kg']),a:rng(r,[12,24,1]),p:r()<.5?pk(r,80,85,90):0})),
    W(1,r=>{var M=r()<.6?[.1,.9,.1,'kg']:[100,600,50,'g'],m=gr(r,M),n=gr(r,M);return m.s===n.s?null:{k:'mx',m,n,a:rng(r,[60,95,5]),b:rng(r,[10,25,1])};})
  ]}
};
L.register({
  id:'energy',
  title:'Energy calculations',
  equation:true,
  tip:'Units are optional: <kbd>12.5</kbd> or <kbd>12.5 m/s</kbd>. Give at least 3 significant figures if the question asks for 3.',
  instruction:{bronze:'Kinetic energy = ½ × m × v². Gravitational potential energy = m × g × h. Work done = F × d. Change g to kg (÷ 1000) and km to m (× 1000) first. 1 kJ = 1000 J.',
    silver:'P = energy ÷ time (t in seconds). Efficiency = useful output ÷ total input. E = m × c × ΔT, where ΔT is the change in temperature.',
    gold:'Rearrange first, then substitute. With no air resistance or friction, potential energy lost = kinetic energy gained. For a chain of machines, multiply the efficiencies.'},
  levels,
  make:z=>z&&make(z)
});
})();
