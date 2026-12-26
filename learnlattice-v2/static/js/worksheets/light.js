/* Skill (Science, Physics, Grades 6–10): light. Bronze the law of reflection from drawn ray diagrams, light sources,
 transparent / translucent / opaque, one filter, magnification; silver angles given from the mirror or between the rays,
 which way a ray bends (A, B or C on a drawing), objects in coloured light, the electromagnetic spectrum, image height;
 gold two mirrors, a mirror that turns, two filters, light travel time, 1/f = 1/u + 1/v. Every angle, height and time is
 exact. Colours are sets of the three bands R, G, B. Tests: tests/worksheets-light.test.js */
(()=>{
'use strict';
var L=typeof module!=='undefined'&&module.exports?require('./engine.js'):window.LLWS;
const D=Math.PI/180,f1=n=>+n.toFixed(1),grp=n=>String(n).replace(/\B(?=(\d{3})+$)/g,','),up=s=>s[0].toUpperCase()+s.slice(1);
const an=s=>(/^[aeiou]/.test(s)?'an ':'a ')+s,sp=(c,t)=>`<span class="wlt-${c}">${t}</span>`;
const row=(c,lab,h)=>({k:'lt',html:`<span class="wlt-row wlt-r${c}"><span class="wlt-chip">${lab}</span><span class="ws-m wlt-line">${h}</span></span>`});
const svg=(w,h,b,c)=>`<svg class="wlt-d" viewBox="0 0 ${w} ${h}" style="--w:${w}" ${c?`data-g="${c}" `:''}aria-hidden="true">${b}</svg>`;
const T=(x,y,t,c)=>`<text class="wlt-t ${c||''}" x="${f1(x)}" y="${f1(y)}">${t}</text>`;
const ln=(a,b,c,d,k)=>`<path class="${k}" d="M${f1(a)} ${f1(b)}L${f1(c)} ${f1(d)}"/>`;
// a ray with an arrowhead half way along
function ray(x1,y1,x2,y2,c){var a=Math.atan2(y2-y1,x2-x1),mx=(x1+x2)/2+3*Math.cos(a),my=(y1+y2)/2+3*Math.sin(a),p=k=>`${f1(mx-9*Math.cos(a+k))} ${f1(my-9*Math.sin(a+k))}`;
  return ln(x1,y1,x2,y2,'wlt-ray '+(c||''))+`<path class="wlt-hd ${c||''}" d="M${p(.5)}L${f1(mx)} ${f1(my)}L${p(-.5)}z"/>`;}
// arc round (x, y) from angle a to b, in degrees clockwise from straight up
const pt=(x,y,r,a)=>[x+r*Math.sin(a*D),y-r*Math.cos(a*D)];
function arc(x,y,r,a,b,c){var p=pt(x,y,r,a),q=pt(x,y,r,b);return `<path class="wlt-arc ${c}" d="M${f1(x)} ${f1(y)}L${f1(p[0])} ${f1(p[1])}A${r} ${r} 0 0 ${b>a?1:0} ${f1(q[0])} ${f1(q[1])}z"/>`;}
const hatch=(x0,x1,y)=>{var o='';for(var x=x0+6;x<=x1;x+=11) o+=`M${x} ${y}l-6 7`;return `<path class="wlt-hat" d="${o}"/>`;};
/* a flat mirror with a ray in and out at i°. lab: {i, r: text at each angle, s: angle to the mirror, b: angle between} */
function mirror(i,lab){
  var x=130,y=112,R=100,a=pt(x,y,R,-i),b=pt(x,y,R,i),g='';
  if(lab.b) g+=arc(x,y,30,-i,i,'wlt-ab')+T(x,y-40-(i<18?22:0),lab.b,'wlt-tb');
  if(lab.i) g+=arc(x,y,36,-i,0,'wlt-ai');if(lab.r) g+=arc(x,y,36,0,i,'wlt-ar');if(lab.s) g+=arc(x,y,40,-90,-i,'wlt-as');
  g+=`<rect class="wlt-mir" x="24" y="${y}" width="212" height="5"/>`+hatch(24,236,y+6);
  if(!lab.b) g+=ln(x,y,x,14,'wlt-nor')+T(x+4,12,'normal','wlt-sm wlt-st');
  g+=ray(a[0],a[1],x,y)+ray(x,y,b[0],b[1]);
  const at=(d,r,t,c)=>{var p=pt(x,y,r,d);return T(p[0],p[1]+4,t,c);};
  const la=i<27?i+15:i/2,lr=i<27?60:52;if(lab.i) g+=at(-la,lr,lab.i,'wlt-ti');if(lab.r) g+=at(la,lr,lab.r,'wlt-tr');if(lab.s) g+=at(-(90+i)/2,60,lab.s,'wlt-ts');
  return svg(260,128,g,'m:'+i);
}
// two mirrors meeting at angle w: the ray hits the flat one at i°, then the other at w − i
function corner(w,i){
  var V=[30,118],P=[118,118],j=w-i,k=88*Math.sin((90-i)*D)/Math.sin((90-j)*D),Q=[V[0]+k*Math.cos(w*D),V[1]-k*Math.sin(w*D)];
  // the ray leaves P towards the second mirror, so it comes in from the other side
  var A=pt(P[0],P[1],84,i),m2=Math.max(k+26,70),E=[V[0]+m2*Math.cos(w*D),V[1]-m2*Math.sin(w*D)],nx=Math.sin(w*D),ny=Math.cos(w*D);
  var dx=(Q[0]-P[0])/Math.hypot(Q[0]-P[0],Q[1]-P[1]),dy=(Q[1]-P[1])/Math.hypot(Q[0]-P[0],Q[1]-P[1]),dn=dx*nx+dy*ny,O=[Q[0]+62*(dx-2*dn*nx),Q[1]+62*(dy-2*dn*ny)];
  var X=Math.min(0,E[0],O[0],Q[0])-10,Y=Math.min(20,E[1],O[1],A[1])-12,W=Math.max(215,A[0]+16,O[0]+10)-X,H=138-Y;
  var g=arc(V[0],V[1],24,90-w,90,'wlt-as')+arc(P[0],P[1],30,0,i,'wlt-ai')+ln(V[0],V[1],206,118,'wlt-mr2')+ln(V[0],V[1],E[0],E[1],'wlt-mr2')+ln(P[0],P[1],P[0],P[1]-66,'wlt-nor')+
    ln(Q[0],Q[1],Q[0]+56*nx,Q[1]+56*ny,'wlt-nor')+ray(A[0],A[1],P[0],P[1])+ray(P[0],P[1],Q[0],Q[1])+ray(Q[0],Q[1],O[0],O[1]);
  var ti=pt(P[0],P[1],46,i/2),tw=pt(V[0],V[1],38,90-w/2);
  g+=T(ti[0],ti[1]+4,i+'°','wlt-ti')+T(tw[0]+(w>80?0:4),tw[1]+4,w+'°','wlt-ts')+T(Q[0]+68*nx,Q[1]+68*ny+4,'?','wlt-tr');
  return svg(Math.round(W),Math.round(H),`<g transform="translate(${f1(-X)} ${f1(-Y)})">${g}</g>`,'c:'+w+','+i);
}
// a ray meeting a boundary, with three paths A, B, C to choose from: bends towards, goes straight on, bends away
const N={air:1,water:1.33,glass:1.5,diamond:2.42};
const into=(a,b,i)=>Math.asin(N[a]*Math.sin(i*D)/N[b])/D;
function paths(a,b,i,ord){
  var x=120,y=66,c={t:i*.35,s:i,w:Math.min(82,i*1.85)},p=pt(x,y,62,-i),dn=N[b]>N[a];
  var g=`<rect class="wlt-m${dn?'a':'b'}" x="4" y="4" width="232" height="62"/><rect class="wlt-m${dn?'b':'a'}" x="4" y="66" width="232" height="66"/>`+ln(x,8,x,128,'wlt-nor')+ray(p[0],p[1],x,y);
  ord.split('').forEach((k,j)=>{var q=pt(x,y,50,180-c[k]),t=pt(x,y,59,180-c[k]);g+=ln(x,y,q[0],q[1],'wlt-opt')+T(t[0],t[1]+4,'ABC'[j],'wlt-to');});
  return svg(240,136,g+T(228,18,a,'wlt-sm wlt-en')+T(12,126,b,'wlt-sm wlt-st'),'p:'+i+','+ord);
}
// ── colour: sets of bands ──
const BAND={red:'R',green:'G',blue:'B',yellow:'RG',cyan:'GB',magenta:'RB',white:'RGB',black:''},NM={};
Object.keys(BAND).forEach(k=>{NM[BAND[k]]=k;});
const HEX={red:'#E03131',green:'#2B8A3E',blue:'#1C7ED6',yellow:'#F2C200',cyan:'#15AABF',magenta:'#D6336C',white:'#FFFFFF',black:'#212529'};
const both=(a,b)=>a.split('').filter(c=>b.indexOf(c)>=0).join(''),BN={R:'red',G:'green',B:'blue'};
const list=s=>{var a=s.split('').map(c=>BN[c]);return a.length>1?a.slice(0,-1).join(', ')+' and '+a[a.length-1]:a[0]||'no';};
const mixN=c=>BAND[c].length>1?` (${list(BAND[c])} light)`:'';
const OB={red:['tomato','red bus','strawberry'],green:['green leaf','lime','green frog'],blue:['blue mug','pair of blue jeans','blue whale poster'],yellow:['lemon','yellow taxi','banana'],white:['white T-shirt','sheet of white paper','white cup'],black:['black hat','black cat']};
function filt(lamp,fs,ob){
  var x=58,g=`<rect class="wlt-lamp" x="4" y="22" width="28" height="30" rx="5"/><path class="wlt-lamp" d="M32 26l12-6v34l-12-6z"/>`,c=BAND[lamp];
  const beam=(x0,x1)=>{g+=c?`<rect class="wlt-bm" x="${x0}" y="28" width="${x1-x0}" height="18" fill="${HEX[NM[c]]}"/>`:`<path class="wlt-nb" d="M${x0} 37H${x1}"/>`;};
  beam(46,x+26);
  fs.forEach((k,j)=>{x+=30;g+=`<rect class="wlt-fil" x="${x}" y="12" width="9" height="50" rx="2" fill="${HEX[k]}"/>`;c=both(c,BAND[k]);if(j<fs.length-1) g+=`<path class="wlt-nb" d="M${x+11} 37H${x+28}"/>`;x+=9;});
  if(ob){beam(fs.length?x:46,fs.length?x+2:46);g+=`<path class="wlt-nb" d="M${fs.length?x+2:80} 37H${x+44}"/><rect class="wlt-ob" x="${x+48}" y="14" width="46" height="46" rx="10"/>`+T(x+71,43,'?','wlt-q');x+=98;}
  else{g+=`<path class="wlt-nb" d="M${x+2} 37H${x+36}"/>`+T(x+50,43,'?','wlt-q');x+=64;}
  return svg(x+4,74,g,'f:'+lamp+','+fs.join('+'));
}
// ── lenses ──
function lens(h1,h2,o){
  var g=ln(6,70,250,70,'wlt-nor'),s=48/Math.max(h1,h2),a=Math.max(12,h1*s),b=Math.max(12,h2*s);
  const ar=(x,h,d,c)=>`<path class="wlt-ar2 ${c}" d="M${x} 70V${f1(70-d*h)}M${x-6} ${f1(70-d*h+d*8)}L${x} ${f1(70-d*h)}L${x+6} ${f1(70-d*h+d*8)}"/>`;
  g+=`<path class="wlt-lens" d="M112 12Q130 70 112 128Q94 70 112 12z"/>`+ar(40,a,1,'wlt-o1')+ar(206,b,-1,'wlt-o2')+T(34,66-a/2,o.a,'wlt-ti wlt-en')+T(214,78+b/2,o.b,'wlt-tr wlt-st')+T(40,86,'object','wlt-sm')+T(206,62,'image','wlt-sm');
  if(o.u) g+=ln(40,100,112,100,'wlt-dim')+T(76,114,o.u,'wlt-sm')+ln(112,20,206,20,'wlt-dim')+T(159,14,o.v,'wlt-sm');
  return svg(256,134,g,'l');
}
// ── words ──
const MAT={transparent:['clear window glass','clean water','air','cling film','the front of a phone screen','a clear plastic ruler','the lens in a pair of glasses'],
  translucent:['tracing paper','frosted glass','a thin white curtain','baking paper','a paper lantern','a milky plastic bottle','thin fog'],
  opaque:['a wooden door','thick card','aluminium foil','a brick wall','a metal spoon','a school desk','a dinner plate']};
const SRC=['the Sun','a candle flame','a phone screen that is on','a firefly','a torch that is on','a star','hot lava','a flash of lightning'],NOT=['the Moon','a mirror','a window','a diamond ring','a white wall','the planet Venus','a glass of water','a silver spoon','a cat’s eyes','a bicycle reflector'];
const EM=['radio waves','microwaves','infrared','visible light','ultraviolet','X-rays','gamma rays'];
const USE=[['carry music from a radio station to a car','carry TV programmes to a roof aerial'],['heat food by making its water molecules move more, in a kitchen oven','carry phone calls up to satellites and back'],['carry the signal from a TV remote control','make pictures in a heat camera'],
  ['let us see with our eyes','make a photo on a normal phone camera'],['give people sunburn','make hidden marks on banknotes glow'],['make pictures of broken bones','show what is inside a bag at an airport'],['come from the nuclei of some radioactive atoms','kill germs on medical tools, from a radioactive source']];
const EMS=[['radio','waves'],['micro-','waves'],['infra-','red'],['visible','light'],['ultra-','violet'],['X-rays'],['gamma','rays']];
function chart(hi){var g='';EMS.forEach((t,i)=>{var x=2+i*42;g+=`<rect class="wlt-e${i}" x="${x}" y="16" width="42" height="32"/>`;if(i===hi) g+=T(x+21,37,'?','wlt-q');else t.forEach((s,j)=>{g+=T(x+21,t.length>1?30+j*12:36,s,'wlt-em');});});
  return svg(300,52,g+T(2,11,'longest wavelength','wlt-sm wlt-st')+T(296,11,'highest frequency','wlt-sm wlt-en'),'e:'+hi);}
// ── one question ──
function make(z){
  var k=z.k,h='',d='',A,u='°',st=[],ty='n',W=null,why='',q={k};
  const fin=t=>st.push({k:'lt',html:`<span class="wlt-row wlt-fin"><span class="ws-m">${t}</span></span>`});
  const word=(w,al)=>{ty='w';A=w;W=al;u='';},I=t=>sp('ci',t),R=t=>sp('cr',t),Q=t=>sp('cq',t);
  if(k==='refl'){A=z.i;d=mirror(z.i,z.b?{i:'?',r:z.i+'°'}:{i:z.i+'°',r:'?'});
    h=z.b?`A ray leaves a mirror at an angle of reflection of ${R(z.i+'°')}. What is the angle of incidence?`:`A ray hits a mirror at an angle of incidence of ${I(z.i+'°')}. What is the angle of reflection?`;
    st.push(row('f','rule','angle of incidence = angle of reflection'),row('w','so',`both angles are ${z.i}°, measured from the normal`));
  } else if(k==='surf'){A=90-z.s;d=mirror(A,{s:z.s+'°',r:'?'});
    h=`The angle between a ray and the surface of a mirror is ${Q(z.s+'°')}. What is the angle of reflection?`;
    st.push(row('u','normal','the normal is at 90° to the mirror'),row('w','subtract',`angle of incidence = 90° − ${z.s}° = ${A}°`),row('f','rule',`angle of reflection = angle of incidence = ${A}°`));
  } else if(k==='betw'){A=z.b?2*z.i:z.i;d=z.b?mirror(z.i,{i:z.i+'°'}):mirror(z.i,{b:2*z.i+'°'});
    h=z.b?`A ray hits a mirror at an angle of incidence of ${I(z.i+'°')}. What is the angle between the ray going in and the ray coming out?`:`The angle between the ray going into a mirror and the ray coming out is ${Q(2*z.i+'°')}. What is the angle of incidence?`;
    st.push(row('f','rule','the normal cuts the angle between the two rays in half'),z.b?row('w','add',`${z.i}° + ${z.i}° = ${A}°`):row('w','halve',`${2*z.i}° ÷ 2 = ${A}°`));
  } else if(k==='src'){var L4='ABCD'[z.o.indexOf(z.s)];word(L4,[z.s.replace(/^(a|an|the) /i,'')]);
    h=`Which one is a light source? ${z.o.map((x,i)=>`<b>${'ABCD'[i]}</b> ${x}`).join(', ')}`;
    st.push(row('f','rule','a light source makes its own light'),row('w','others','you see the other three because they reflect light'));why='A light source makes its own light. The others only reflect it.';
  } else if(k==='mat'){word(z.c,[]);h=`Is ${z.m} transparent, translucent or opaque?`;
    st.push(row('f','what happens',{transparent:'light goes straight through, so you see clearly',translucent:'some light gets through but it scatters, so you see a blur',opaque:'no light gets through, so it makes a dark shadow'}[z.c]));
    why='Transparent: you see clearly through it. Translucent: light gets through, but you see a blur. Opaque: no light gets through.';
  } else if(k==='filt'){var c=BAND[z.l];z.f.forEach(x=>{c=both(c,BAND[x]);});word(c?NM[c]:'no light',c?[]:['black','none','nothing','dark','no colour','no color','no']);d=filt(z.l,z.f);
    h=`${up(z.l)} light${z.l==='white'?'':mixN(z.l)} shines on ${z.f.map(an).join(' filter, then on ')} filter. What colour of light comes out?`;
    st.push(row('u','light',`${z.l} light contains ${list(BAND[z.l])} light`));c=BAND[z.l];
    z.f.forEach(x=>{var n=both(c,BAND[x]);st.push(row('f',x+' filter',`lets ${list(BAND[x])} light through; ${n?`${list(n)} light is left`:'nothing is left'}`));c=n;});
    why='A filter only lets its own colours through. It never adds colour.';
  } else if(k==='obj'){var c2=both(BAND[z.l],BAND[z.c]);word(c2?NM[c2]:'black',c2?[]:['no colour','dark']);d=filt(z.l,[],1);
    h=`${up(an(z.n))} is ${z.c} in white light. You shine only ${z.l} light on it${mixN(z.l)}. What colour does it look?`;
    st.push(row('u','light',`${z.l} light contains ${list(BAND[z.l])} light`),row('f','object',z.c==='black'?'a black object absorbs all the light':`${z.c} things reflect ${list(BAND[z.c])} light and absorb the rest`),row('w','to your eye',c2?`${list(c2)} light is reflected`:'nothing is reflected'));
    why='Ask two questions: which colours are in the light, and which of those does the object reflect?';
  } else if(k==='bend'){var t=N[z.b]>N[z.a]?'t':'w',i4=z.o.indexOf(t);word('ABC'[i4],[]);d=paths(z.a,z.b,z.i,z.o);
    h=`A ray goes from ${z.a} into ${z.b} and hits the boundary at ${I(z.i+'°')} to the normal. Which path does it take: A, B or C?<span class="wlt-sr"> (${z.o.split('').map((x,j)=>`${'ABC'[j]} ${{t:'bends towards the normal',s:'goes straight on',w:'bends away from the normal'}[x]}`).join(', ')}.)</span>`;
    st.push(row('u','speed',`light is ${t==='t'?'slower':'faster'} in ${z.b} than in ${z.a}`),row('f','rule',t==='t'?'slowing down bends the ray towards the normal':'speeding up bends the ray away from the normal'));
    why=t==='t'?`Light slows down in ${z.b}. Slowing down bends the ray towards the normal.`:`Light speeds up in ${z.b}. Speeding up bends the ray away from the normal.`;
  } else if(k==='em'){var e=z.e;word(EM[e],[EM[e].replace(/ (waves|light|rays)$/,''),{1:'microwave',2:'infra-red',2.5:'ir',4:'uv',5:'x-ray',6:'gamma-rays'}[e]||EM[e]].concat(e===2?['ir','infrared radiation']:e===4?['ultra-violet','ultraviolet radiation']:e===5?['xrays','xray','x rays']:e===3?['visible','light']:[]));
    if(z.t==='use'){h=`Which part of the electromagnetic spectrum can ${USE[e][z.j]}?`;}
    else if(z.t==='gap'){d=chart(e);h=`The electromagnetic spectrum is in order. Which part is missing, between ${EM[e-1]} and ${EM[e+1]}?`;}
    else if(z.t==='long') h=`Which part of the electromagnetic spectrum has a wavelength just longer than ${EM[e+1]}?`;
    else h=`Which part of the electromagnetic spectrum has a frequency just higher than ${EM[e-1]}?`;
    st.push({k:'lt',html:`<span class="wlt-row wlt-vis">${chart(-1)}</span>`},row('f','order','radio, micro, infrared, visible, ultraviolet, X-rays, gamma: shorter wavelength and higher frequency each time'));
    why='Say the order: radio, micro, infrared, visible, ultraviolet, X-rays, gamma. Wavelength gets shorter from left to right.';
  } else if(k==='mag'){A=z.m;u='';d=lens(z.h,z.h*z.m,{a:z.h+' cm',b:z.h*z.m+' cm'});q.h1=z.h;q.h2=z.h*z.m;
    h=`An object is ${I(z.h+' cm')} tall. A lens makes an image that is ${R(z.h*z.m+' cm')} tall. What is the magnification?`;
    st.push(row('f','formula','magnification = image height ÷ object height'),row('w','divide',`${z.h*z.m} ÷ ${z.h} = ${z.m}`));
  } else if(k==='hgt'){A=z.h*z.v/z.u;u='cm';if(A%1&&A*10%1) return null;d=lens(z.h,A,{a:z.h+' cm',b:'?',u:z.u+' cm',v:z.v+' cm'});
    h=`An object ${I(z.h+' cm')} tall is ${z.u} cm from a lens. The sharp image is ${z.v} cm from the lens. How tall is the image, in cm?`;
    st.push(row('f','formula','magnification = image distance ÷ object distance'),row('w','divide',`${z.v} ÷ ${z.u} = ${z.v/z.u}`),row('u','multiply',`${z.h} cm × ${z.v/z.u} = ${A} cm`));
  } else if(k==='corn'){A=z.w-z.i;d=corner(z.w,z.i);
    h=`Two mirrors meet at ${Q(z.w+'°')}. A ray hits the first mirror at an angle of incidence of ${I(z.i+'°')}, then goes to the second mirror. What is the angle of incidence at the second mirror?`;
    st.push(row('u','mirror 1',`the ray leaves at 90° − ${z.i}° = ${90-z.i}° to the surface`),row('w','triangle',`180° − ${z.w}° − ${90-z.i}° = ${90-A}° to the second mirror`),row('f','normal',`90° − ${90-A}° = ${A}°`));
  } else if(k==='turn'){A=2*z.t;d=mirror(z.i,{i:z.i+'°'});
    h=`A ray hits a mirror at ${I(z.i+'°')} to the normal. The ray stays still and the mirror turns by ${Q(z.t+'°')}. How far does the reflected ray turn, in degrees?`;
    st.push(row('u','incidence',`the normal turns by ${z.t}°, so the angle of incidence changes by ${z.t}°`),row('f','rule',`the angle of reflection changes by ${z.t}° too`),row('w','add',`${z.t}° + ${z.t}° = ${A}°`));
  } else if(k==='time'){u=z.b?'s':'km';A=z.b?z.t:z.t*3e5;var km=grp(z.t*3e5)+' km';
    h=z.b?`Light travels 300,000 km every second. How many seconds does it take to travel ${R(km)}?`:`Light travels 300,000 km every second. How far does it travel in ${I(z.t+' seconds')}, in km?`;
    st.push(row('f','formula',z.b?'time = distance ÷ speed':'distance = speed × time'),row('w',z.b?'divide':'multiply',z.b?`${grp(z.t*3e5)} ÷ 300,000 = ${z.t} s`:`300,000 × ${z.t} = ${km}`));
  } else if(k==='thin'){A=z.v;u='cm';
    h=`A convex lens has a focal length of ${Q(z.f+' cm')}. An object is ${I(z.u+' cm')} from the lens. How far from the lens is the sharp image, in cm? Use 1/f = 1/u + 1/v.`;
    var g0=(a,b)=>b?g0(b,a%b):a,l=z.f*z.u/g0(z.f,z.u);
    st.push(row('f','formula','1/v = 1/f − 1/u'),row('u','substitute',`1/${z.f} − 1/${z.u} = ${l/z.f}/${l} − ${l/z.u}/${l} = ${l/z.f-l/z.u}/${l}`),row('w','turn over',`v = ${l} ÷ ${l/z.f-l/z.u} = ${z.v} cm`));
  }
  if(!h||A==null) return null;
  var at=ty==='w'?(k==='src'?`${A} (${z.s})`:k==='bend'?`${A} (${{t:'towards the normal',w:'away from the normal'}[z.o['ABC'.indexOf(A)]]})`:A):k==='mag'?'×'+A:u==='°'?A+'°':grp(A)+' '+u;
  fin(sp('ca',at));
  Object.assign(q,z,{du:z.u,answer:A,ty,u,W,why,text:h.replace(/<[^>]+>/g,''),steps:st,answerText:at,html:`<span class="ws-m wlt-qq">${h}${d}</span>`,answerHtml:`<span class="ws-m wlt-a">${at}</span>`,unitGuard:true});
  q.check=t=>check(q,t);return q;
}
// ── answers: numbers with or without °, cm, s, km, ×; words in any case, with a / an / the ignored ──
const no=(kind,feedback)=>({correct:false,kind,feedback}),YES={correct:true,feedback:'Correct!'};
const UN={'°':/^(°|deg|degs|degree|degrees|o)$/,cm:/^(cm|centimet(re|er)s?)$/,s:/^(s|sec|secs|seconds?)$/,km:/^(km|kilomet(re|er)s?)$/};
function check(q,t){
  var s=String(t==null?'':t).trim().toLowerCase().replace(/\s+/g,' ').replace(/[.!]$/,'');if(!s) return no('parse','Type your answer first.');
  if(q.ty==='w'){
    var let_=q.k==='src'||q.k==='bend',n=x=>x.toLowerCase().replace(let_?/^path /:/^(a|an|the|it is|it's|it looks) /,'').replace(/ (light|filter|path)$/,''),v=n(s),ok=[q.answer].concat(q.W).filter(Boolean).map(n);
    if(let_) v=v.replace(/^\(?([a-d])[ ):,.(].*$/,'$1');
    if(ok.indexOf(v)>=0||ok.indexOf(s)>=0) return YES;
    if(/^\d/.test(s)) return no('parse','This answer is a word or a letter, not a number.');
    if(q.k==='bend'&&/toward|away|straight/.test(s)) return no('form','Give the letter of the path: A, B or C.');
    return no('wrong',q.why);
  }
  var m=s.replace(/[×x*]\s*(?=[\d.])/,'').replace(/(\d),(?=\d{3}(\D|$))/g,'$1').match(/^(\d*\.?\d+) ?([a-z°]*)$/);
  if(!m) return no('parse',q.u==='°'?'Type a number of degrees, like 35.':'Type one number, like 12.');
  var x=+m[1];
  if(m[2]&&!(q.k==='mag'&&/^(x|times)$/.test(m[2]))){if(!q.u) return no('form','A magnification has no unit: write it like ×3.');if(!UN[q.u].test(m[2])) return no('unit',`Check the unit: the question asks for ${q.u==='°'?'degrees':q.u}.`);}
  if(Math.abs(x-q.answer)<1e-9) return YES;
  return no('wrong',diag(q,x));
}
function diag(q,x){
  const e=y=>Math.abs(x-y)<1e-6,k=q.k;
  if(k==='refl') return e(90-q.i)?'You measured from the mirror. Both angles are measured from the normal.':e(2*q.i)?'Do not double it: that is the angle between the two rays.':'The law of reflection: the angle of reflection equals the angle of incidence.';
  if(k==='surf') return e(q.s)?'That is the angle to the mirror. The angle of reflection is measured from the normal, which is at 90° to the mirror.':'Find the angle of incidence first: 90° minus the angle to the mirror.';
  if(k==='betw') return q.b?(e(q.i)?'That is only one of the two angles. Add the angle of reflection.':'The angle between the rays is the angle of incidence plus the angle of reflection.'):(e(2*q.i)?'That is the whole angle between the rays. The normal cuts it in half.':'The two angles are equal, so halve the angle between the rays.');
  if(k==='mag') return x<1?'Upside down: magnification = image height ÷ object height.':'Divide the image height by the object height.';
  if(k==='hgt') return e(q.h*q.du/q.v)?'Upside down: magnification = image distance ÷ object distance.':'Magnification = image distance ÷ object distance. Then multiply the object height by it.';
  if(k==='corn') return e(90-q.answer)?'That is the angle to the second mirror. Take it away from 90° to measure from the normal.':e(q.i)?'The angle of incidence is different at the second mirror. Use the triangle between the two mirrors and the ray.':'Find the angles in the triangle made by the two mirrors and the ray. They add up to 180°.';
  if(k==='turn') return e(q.t)?'The normal turns by that much, but the angle of incidence and the angle of reflection both change. Double it.':'The reflected ray turns through twice the angle that the mirror turns.';
  if(k==='time') return q.b?'time = distance ÷ speed. How many lots of 300,000 km are there?':'distance = speed × time. Multiply 300,000 by the number of seconds.';
  return Math.abs(x-q.f*q.du/(q.f+q.du))<.06?'You added 1/f and 1/u. Rearrange first: 1/v = 1/f − 1/u.':'Work out 1/f − 1/u as one fraction, then turn it upside down to find v.';
}
// ── levels ──
// t: the topic of a template (TOPICS below); tw: its weight on a topic sheet, for one that a full sheet never uses
const W=(w,mk,t,tw)=>({w,make:mk,t:t,tw:tw}),PR=['red','green','blue'],SE=['yellow','cyan','magenta'];
const shuf=(r,a)=>{a=a.slice();for(var i=a.length-1;i>0;i--){var j=r.int(0,i),t=a[i];a[i]=a[j];a[j]=t;}return a;};
const THIN=[];for(var f=4;f<=30;f++) for(var u=f+1;u<=90;u++){var v=f*u/(u-f);if(v%1===0&&v<=90) THIN.push([f,u,v]);}
var levels={
  bronze:{label:'Bronze',templates:[
    W(4,r=>({k:'refl',i:r.int(12,78),b:r.int(0,1)}),'2'),
    W(2,r=>{var s=r.pick(SRC);return {k:'src',s,o:shuf(r,[s].concat(shuf(r,NOT).slice(0,3)))};},'1'),
    W(2,r=>{var c=r.pick(Object.keys(MAT));return {k:'mat',c,m:r.pick(MAT[c])};},'1'),
    W(1.5,r=>({k:'filt',l:r.pick(['white','white','red','green','blue']),f:[r.pick(PR)]}),'5'),
    W(1.5,r=>({k:'mag',h:r.int(2,9),m:r.int(2,8)}),'4'),
    W(0,r=>{var s=r()<.5;return {k:'filt',l:r.pick(s?SE:PR.concat('white')),f:[r.pick(s?PR:SE)]};},'5',1.5)
  ]},
  silver:{label:'Silver',templates:[
    W(2,r=>({k:'surf',s:r.int(12,78)}),'2'),
    W(2,r=>({k:'betw',i:r.int(15,75),b:r.int(0,1)}),'2'),
    W(2.5,r=>{var a=r.pick(['air','water','glass','diamond']),b=r.pick(['air','water','glass','diamond']);var i=5*r.int(5,N[b]<N[a]?7:11);return a===b||!(N[a]*Math.sin(i*D)/N[b]<.95)?null:{k:'bend',a,b,i,o:r.pick(['tsw','wst'])};},'3'),
    W(2.5,r=>{var c=r.pick(Object.keys(OB));return {k:'obj',c,n:r.pick(OB[c]),l:r.pick(['red','green','blue','red','green','blue','yellow'])};},'5'),
    W(2.5,r=>{var t=r.pick(['use','use','use','gap','long','high']),e=t==='gap'?r.int(1,5):t==='long'?r.int(0,5):t==='high'?r.int(1,6):r.int(0,6);return {k:'em',t,e,j:r.int(0,1)};},'6'),
    W(1.5,r=>{var u=10*r.int(1,4),v=10*r.int(1,8);return u===v?null:{k:'hgt',h:r.int(2,9),u,v};},'4')
  ]},
  gold:{label:'Gold',templates:[
    W(2.5,r=>{var w=5*r.int(12,22),i=r.int(30,68);return w-i<18||w-i>68||w-i===i?null:{k:'corn',w,i};},'2'),
    W(1.5,r=>({k:'turn',i:r.int(4,10)*5,t:r.int(5,30)}),'2'),
    W(2.5,r=>{var a=r.pick(SE.concat(PR)),b=r.pick(SE);return a===b?null:{k:'filt',l:r.pick(['white','white','yellow','magenta','cyan']),f:r()<.5?[a,b]:[b,a]};},'5'),
    W(2,r=>({k:'time',t:r()<.5?r.int(2,60):10*r.int(7,60),b:r.int(0,1)}),'6'),
    W(2.5,r=>{var a=r.pick(THIN);return {k:'thin',f:a[0],u:a[1],v:a[2]};},'4'),
    W(1,r=>{var u=r.pick([10,20,25,40,50]),v=10*r.int(1,9);return u===v?null:{k:'hgt',h:r.int(11,49)/10,u,v};},'4')
  ]}
};
// The order gives the digit in links and sheet codes (?mix=2, -2); `topics:` on the page has the same names.
const TOPICS=[
  {name:'Sources and materials',line:'A light source makes its own light. For materials, ask how clearly you can see through.'},
  {name:'Mirrors',line:'Angle of incidence = angle of reflection. Measure both from the normal.'},
  {name:'Refraction',line:'Does the light slow down or speed up? Compare each path with the normal.'},
  {name:'Lenses',line:{bronze:'Magnification = image height ÷ object height.',silver:'Magnification = image distance ÷ object distance = image height ÷ object height.',gold:'For lenses, 1/f = 1/u + 1/v. Work in centimetres.'}},
  {name:'Colour',line:'Which light arrives? Which light gets through or is reflected?'},
  {name:'Spectrum and speed',line:{silver:'Radio waves have the longest wavelength and gamma rays have the shortest.',gold:'Light travels 300,000 km every second.'}}
];
L.register({
  id:'light',title:'Light',equation:true,topics:TOPICS,
  tip:'Angles in degrees: <kbd>35</kbd> or <kbd>35°</kbd>. Words: <kbd>opaque</kbd>, <kbd>infrared</kbd>, <kbd>black</kbd>. Choices: <kbd>B</kbd>.',
  instruction:{bronze:'Angle of incidence = angle of reflection. Measure both from the normal.',
    silver:'Measure angles from the normal. For colour, ask which light arrives and which light is reflected.',
    gold:'Draw a sketch first. Light travels 300,000 km every second. For lenses, 1/f = 1/u + 1/v.'},
  levels,util:{BAND,N,THIN,into,corner,EM},
  make:z=>z&&make(z)
});
})();
