/* Skill (Science, Biology, Grades 7–10): magnification. M = image size ÷ actual size. Bronze whole-number
 magnifications with both lengths in mm, total magnification = eyepiece × objective; silver rearranging for image or
 actual size, mm ↔ µm, measuring a drawn cell with the ruler on the sheet; gold µm ↔ nm, electron micrographs,
 standard form, scale bars. Every length is an exact whole number of nanometres; values print through V(n, k) =
 n × 10^k, so nothing is rounded. Worked solutions convert units first (a mm → µm → nm ladder), then use the
 I-A-M triangle. Tests: tests/worksheets-magnification.test.js */
(()=>{
'use strict';
var L=typeof module!=='undefined'&&module.exports?require('./engine.js'):window.LLWS;
const SUP='⁰¹²³⁴⁵⁶⁷⁸⁹',M_=L.MINUS,ab=Math.abs,MM=1e6,UM=1e3;
const LG={mm:6,'µm':3,nm:0},UL=['mm','µm','nm'];
// exact values [n, k] = n × 10^k, no zeros at the end of n
function V(n,k){if(!n) return [0,0];while(n%10===0){n/=10;k++;}return [n,k];}
const eqv=(a,b)=>a[0]===b[0]&&a[1]===b[1],fl=v=>v[0]*Math.pow(10,v[1]);
const E=v=>v[1]+String(v[0]).length-1;
const man=v=>{var D=String(v[0]);return D[0]+(D.length>1?'.'+D.slice(1):'');};
const sup=e=>(e<0?'⁻':'')+String(ab(e)).split('').map(d=>SUP[d]).join('');
const sfT=v=>man(v)+' × 10'+sup(E(v));
const grp=s=>s.length>4?s.replace(/\B(?=(\d{3})+$)/g,','):s;
function dec(v){var D=String(v[0]),k=v[1],l=D.length,w,f='';
  if(k>=0) w=D+'0'.repeat(k);else if(-k<l){w=D.slice(0,l+k);f=D.slice(l+k);}else{w='0';f='0'.repeat(-k-l)+D;}
  return grp(w)+(f?'.'+f:'');}
const inU=(nm,u)=>V(nm,-LG[u]),LU=(nm,u)=>dec(inU(nm,u))+' '+u;
const big=v=>fl(v)>=1e5||fl(v)<1e-3;                       // standard form is worth showing
const mx=m=>'×'+dec([m,0]),mxS=m=>mx(m)+(m>=1e5?' ('+sfT(V(m,0))+')':'');
const luS=(nm,u)=>LU(nm,u)+(big(inU(nm,u))?' ('+sfT(inU(nm,u))+' '+u+')':'');
const sp=(c,t)=>`<span class="wmg-${c}">${t}</span>`;
const an=s=>(/^[aeiou]/.test(s)?'an ':'a ')+s;
const row=(c,lab,h)=>({k:'mg',html:`<span class="wmg-row wmg-r${c}"><span class="wmg-chip">${lab}</span><span class="ws-m wmg-line">${h}</span></span>`});
const vis=h=>({k:'mg',html:`<span class="wmg-row wmg-vis">${h}</span>`});
// the I-A-M triangle, the unknown shaded, with its formula
const FX={I:'image size = actual size × magnification',A:'actual size = image size ÷ magnification',M:'magnification = image size ÷ actual size'};
function tri(x){
  const c=(l,cx,cy)=>`<g class="wmg-t${l}${l===x?' wmg-on':''}"><circle cx="${cx}" cy="${cy}" r="11"/><text x="${cx}" y="${cy+5}">${l}</text></g>`;
  return `<span class="wmg-tri"><svg viewBox="0 0 92 74" aria-hidden="true"><path class="wmg-tb" d="M46 4 88 70H4z"/><path class="wmg-tl" d="M18 46h56M46 46v24"/>${c('I',46,30)}${c('A',28,59)}${c('M',64,59)}<text class="wmg-tx" x="46" y="45">${x==='I'?'':'÷'}</text></svg><span>${FX[x]}</span></span>`;
}
// the unit ladder mm → µm → nm, the hops used in colour
function lad(a,b){
  var i=UL.indexOf(a),j=UL.indexOf(b),h='';
  for(var t=0;t<3;t++){h+=`<i class="wmg-u${(t===i?' wmg-from':'')+(t===j?' wmg-to':'')}">${UL[t]}</i>`;
    if(t<2){var on=Math.min(i,j)<=t&&t<Math.max(i,j);h+=`<b class="${on?'wmg-on':''}">${on?(j>i?'× 1000 →':'← ÷ 1000'):'1000'}</b>`;}}
  return `<span class="wmg-lad">${h}</span>`;
}
// a microscope: eyepiece and objective tags (null = the unknown)
function scope(e,o){
  const tg=(c,x,y,t)=>`<g class="wmg-tag wmg-${c}"><rect x="${x}" y="${y}" width="92" height="22" rx="11"/><text x="${x+46}" y="${y+15}">${t}</text></g>`;
  return `<svg class="wmg-sc" viewBox="0 0 246 150" aria-hidden="true"><path class="wmg-arm" d="M96 128c-26-6-36-40-20-70l14-30"/><rect class="wmg-bs" x="50" y="128" width="96" height="14" rx="5"/>`+
    `<rect class="wmg-bd" x="84" y="24" width="18" height="62" rx="3" transform="rotate(14 93 55)"/><rect class="wmg-ey" x="88" y="6" width="14" height="22" rx="3" transform="rotate(14 93 55)"/>`+
    `<rect class="wmg-ob" x="96" y="86" width="12" height="18" rx="2"/><rect class="wmg-st" x="70" y="106" width="70" height="7" rx="2"/><circle class="wmg-lt" cx="104" cy="122" r="4"/>`+
    `<path class="wmg-ld" d="M104 16h42M108 96h38"/>${tg('ke',146,5,'eyepiece '+(e?mx(e):'?'))}${tg('ko',146,85,'objective '+(o?mx(o):'?'))}</svg>`;
}
// specimen drawings, W px long, centred on y
function cell(s,x,y,W){
  var h,r=W/2,cx=x+r;
  if(s==='onion'){h=W*.36;return `<g class="wmg-on-c"><rect x="${x}" y="${y-h/2}" width="${W}" height="${h}" rx="4"/><rect class="wmg-in" x="${x+4}" y="${y-h/2+4}" width="${W-8}" height="${h-8}" rx="3"/><circle class="wmg-nu" cx="${x+W*.32}" cy="${y}" r="${h*.18}"/></g>`;}
  if(s==='cheek'){h=W*.7;const P=(a,b)=>`${x+W*a} ${y+h*b}`;return `<g class="wmg-ch-c"><path d="M${P(0,0)}C${P(0,-.5)} ${P(.45,-.62)} ${P(.7,-.45)}C${P(.88,-.32)} ${P(1,-.15)} ${P(1,0)}C${P(1,.25)} ${P(.8,.5)} ${P(.5,.48)}C${P(.2,.46)} ${P(0,.3)} ${P(0,0)}z"/><circle class="wmg-nu" cx="${x+W*.46}" cy="${y}" r="${W*.09}"/></g>`;}
  if(s==='rbc') return `<g class="wmg-rb-c"><circle cx="${cx}" cy="${y}" r="${r}"/><circle class="wmg-in" cx="${cx}" cy="${y}" r="${r*.45}"/></g>`;
  if(s==='virus'){var k='',a;for(a=0;a<12;a++){var c=Math.cos(a*Math.PI/6),n=Math.sin(a*Math.PI/6);k+=`M${cx+c*r*.78} ${y+n*r*.78}L${cx+c*r} ${y+n*r}`;}
    return `<g class="wmg-vi-c"><path class="wmg-sp" d="${k}"/><circle cx="${cx}" cy="${y}" r="${r*.78}"/></g>`;}
  h=s==='bac'?W*.36:W*.48;
  var inner=s==='chlo'?[.25,.42,.58,.75].map(f=>`<rect class="wmg-gr" x="${x+W*f-W*.05}" y="${y-h*.18}" width="${W*.1}" height="${h*.36}" rx="2"/>`).join(''):
    s==='mito'?`<path class="wmg-cr" d="M${x+W*.1} ${y}`+[1,2,3,4,5,6,7,8].map(i=>`L${x+W*(.1+i*.1)} ${y+(i%2?-h*.3:h*.3)}`).join('')+'"/>':`<circle class="wmg-nu" cx="${cx}" cy="${y}" r="${h*.14}"/>`;
  return `<g class="wmg-${s}-c"><rect x="${x}" y="${y-h/2}" width="${W}" height="${h}" rx="${h/2}"/>${inner}</g>`;
}
/* a drawing to measure: the specimen L mm long from the ruler's 0, an optional scale bar B mm long, and a ruler in
 mm (4 px per mm) under them, with dashed guides down to the ruler */
function ruler(s,Lm,B,lab){
  var P=4,x0=14,W=Lm*P,R=Math.ceil((Math.max(Lm,B||0)+4)/10)*10,w=x0*2+R*P+20,H=W*(HF[s]||.5),y=6+H/2,yb=12+H,yr=B?yb+30:yb+8,g='',i;
  g+=cell(s,x0,y,W)+`<path class="wmg-gd" d="M${x0} ${y}V${yr}M${x0+W} ${y}V${yr}"/>`;
  if(B) g+=`<rect class="wmg-bar" x="${x0}" y="${yb}" width="${B*P}" height="5"/><text class="wmg-bl" x="${x0+B*P/2}" y="${yb+19}">${lab}</text><path class="wmg-gd wmg-gb" d="M${x0+B*P} ${yb+5}V${yr}"/>`;
  g+=`<rect class="wmg-rl" x="${x0-8}" y="${yr}" width="${R*P+16}" height="30" rx="3"/>`;
  for(i=0;i<=R;i++){var X=x0+i*P,t=i%10?(i%5?5:8):11;g+=`<path class="wmg-tk" d="M${X} ${yr}v${t}"/>`;if(i%10===0) g+=`<text class="wmg-rn" x="${X}" y="${yr+24}">${i}</text>`;}
  g+=`<text class="wmg-rn" x="${x0+R*P+12}" y="${yr+12}">mm</text>`;
  return `<svg class="wmg-d" viewBox="0 0 ${w} ${yr+34}" style="--w:${w};--h:${Math.round(yr+34)}" aria-hidden="true">${g}</svg>`;
}
const HF={onion:.36,cheek:.9,rbc:1,virus:1,bac:.36,mito:.48,chlo:.48};
// specimens: name, smallest and biggest real size (nm), step (nm), drawing
const SP={onion:['onion epidermis cell',2e5,3e5,1e4],cheek:['cheek cell',5e4,7e4,5e3],rbc:['red blood cell',7e3,8e3,500],chlo:['chloroplast',4e3,6e3,500],
  bac:['bacterium',1e3,2e3,500],mito:['mitochondrion',800,1500,100],virus:['virus',80,150,10],ribo:['ribosome',20,30,5],
  flea:['flea',15e5,3e6,5e5],ant:['ant',3e6,8e6,5e5],aphid:['aphid',1e6,3e6,5e5],lady:['ladybird',4e6,8e6,1e6],daph:['water flea',1e6,3e6,5e5]};
const nm=s=>SP[s][0],uOf=s=>SP[s][2]<1e3?'nm':'µm';
const LM=[20,25,40,50,80,100,150,200,250,300,400,500,600,800,1000,1200,1500],EM=[5e3,8e3,1e4,15e3,2e4,25e3,4e4,5e4,8e4,1e5,15e4,2e5,25e4,3e5,4e5,5e5];
function make(z){
  var k=z.k,s=z.s,q={k,s},A,at='L',u='',st=[],h,d='',x=z;
  const fin=t=>st.push({k:'mg',html:`<span class="wmg-row wmg-fin"><span class="ws-m">${t}</span></span>`});
  const I=v=>sp('i',v),C=v=>sp('c',v),Mg=v=>sp('m',v);
  const conv=(nmv,a,b)=>{st.push(vis(lad(a,b)),row('c','convert',`${LU(nmv,a)} ${UL.indexOf(b)>UL.indexOf(a)?'× '+dec([Math.pow(1000,UL.indexOf(b)-UL.indexOf(a)),0]):'÷ '+dec([Math.pow(1000,UL.indexOf(a)-UL.indexOf(b)),0])} = ${LU(nmv,b)}`));};
  const msr=(i,b)=>st.push(row('r','measure',`the drawing of the ${nm(s)} is ${dec([i/MM,0])} mm long`+(b?`, the scale bar is ${b} mm long`:'')));
  const doA=(i,m,ua)=>{conv(i,'mm',ua);st.push(vis(tri('A')),row('w','divide',`${LU(i,ua)} ÷ ${dec([m,0])} = ${LU(i/m,ua)}`));fin(`actual size = ${sp('c',LU(i/m,ua))}`);};
  const doM=(i,a,ua)=>{conv(i,'mm',ua);st.push(vis(tri('M')),row('w','divide',`${LU(i,ua)} ÷ ${LU(a,ua)} = ${dec([i/a,0])}`));};
  if(k==='mag'){ // bronze: both in mm
    var i=x.a*x.m;A=x.m;at='M';Object.assign(q,{I:i,a:x.a});
    h=`A drawing of ${an(nm(s))} is ${I(LU(i,'mm'))} long. The real ${nm(s)} is ${C(LU(x.a,'mm'))} long. What is the magnification of the drawing?`;
    st.push(vis(tri('M')),row('u','same units','both lengths are in mm ✓'),row('w','divide',`${LU(i,'mm')} ÷ ${LU(x.a,'mm')} = ${dec([x.m,0])}`));
  } else if(k==='tot'||k==='obj'){
    var T=x.e*x.o;Object.assign(q,{e:x.e,o:x.o});at='M';
    if(k==='tot'){A=T;h=`A student looks at ${an(nm(s))} with a ${Mg(mx(x.e))} eyepiece lens and a ${Mg(mx(x.o))} objective lens. What is the total magnification?`;d=scope(x.e,x.o);
      st.push(row('f','rule','total magnification = eyepiece × objective'),row('w','multiply',`${x.e} × ${x.o} = ${dec([T,0])}`));}
    else{A=x.o;h=`A microscope gives a total magnification of ${Mg(mx(T))}. The eyepiece lens is ${Mg(mx(x.e))}. What is the magnification of the objective lens?`;d=scope(x.e,0);
      st.push(row('f','rule','total = eyepiece × objective, so objective = total ÷ eyepiece'),row('w','divide',`${dec([T,0])} ÷ ${x.e} = ${x.o}`));}
  } else if(k==='img'){
    var ua=uOf(s),iv=x.a*x.m;A=iv;u='mm';Object.assign(q,{a:x.a,m:x.m});
    h=`${an(nm(s)).replace(/^a/,'A')} is ${C(LU(x.a,ua))} long. It is magnified ${Mg(mx(x.m))}. How long is the image, in mm?`;
    conv(x.a,ua,'mm');st.push(vis(tri('I')),row('w','multiply',`${LU(x.a,'mm')} × ${dec([x.m,0])} = ${LU(iv,'mm')}`));
  } else if(k==='act'||k==='ema'||k==='tota'){
    var i2=x.a*x.m;u=x.u||uOf(s);A=x.a;Object.assign(q,{I:i2,m:x.m});
    var ms=x.sf?Mg('×'+sfT(V(x.m,0))):Mg(mx(x.m));
    if(k==='act') h=`The image of ${an(nm(s))} is ${I(LU(i2,'mm'))} long. The magnification is ${ms}. What is the actual length of the ${nm(s)}, in ${u}?`;
    else if(k==='ema') h=`In an electron micrograph, ${an(nm(s))} is ${I(LU(i2,'mm'))} long. The magnification is ${ms}. What is its actual length, in ${u}?`;
    else{Object.assign(q,{e:x.e,o:x.o});h=`${an(nm(s)).replace(/^a/,'A')} is viewed with a ${Mg(mx(x.e))} eyepiece and a ${Mg(mx(x.o))} objective lens. Its image is ${I(LU(i2,'mm'))} long. What is its actual length, in ${u}?`;
      st.push(row('f','total',`magnification = eyepiece × objective = ${x.e} × ${x.o} = ${dec([x.m,0])}`));}
    if(x.sf) st.push(row('f','power of 10',`${sfT(V(x.m,0))} = ${dec([x.m,0])}`));
    doA(i2,x.m,u);
  } else if(k==='magx'||k==='emm'){
    var i3=x.a*x.m,ub=uOf(s);A=x.m;at='M';Object.assign(q,{I:i3,a:x.a});
    h=(k==='emm'?`An electron micrograph shows ${an(nm(s))}. The image is ${I(LU(i3,'mm'))} long and`:`The image of ${an(nm(s))} is ${I(LU(i3,'mm'))} long and`)+` the real ${nm(s)} is ${C(LU(x.a,ub))} long. What is the magnification?`;
    doM(i3,x.a,ub);
  } else if(k==='conv'){
    var a=x.v,b=x.to;A=x.n;u=b;Object.assign(q,{from:a});
    h=`Convert ${C(LU(x.n,a))} to ${b}.`;conv(x.n,a,b);var rc=st.pop();st.push(row('w',UL.indexOf(b)>UL.indexOf(a)?'smaller unit':'bigger unit',UL.indexOf(b)>UL.indexOf(a)?'a smaller unit needs a bigger number: multiply':'a bigger unit needs a smaller number: divide'),rc);
  } else if(k==='meas'){
    var i4=x.a*x.m,ue=uOf(s);Object.assign(q,{I:i4,m:x.m,a:x.a,t:x.t});d=ruler(s,i4/MM);
    var hid=`<span class="wmg-sr"> (The drawing is ${dec([i4/MM,0])} mm long.)</span>`;
    msr(i4);
    if(x.t){A=x.a;u=ue;h=`Use the ruler to measure the drawing of the ${nm(s)}.${hid} The drawing is magnified ${Mg(mx(x.m))}. What is the actual length of the ${nm(s)}, in ${u}?`;doA(i4,x.m,u);}
    else{A=x.m;at='M';h=`Use the ruler to measure the drawing of the ${nm(s)}.${hid} The real ${nm(s)} is ${C(LU(x.a,ue))} long. What is the magnification of the drawing?`;doM(i4,x.a,ue);}
  } else if(k==='bar'){
    var ub2=uOf(s),S=x.S,B=x.B,m=B*MM/S,i5=x.a*m;
    if(m%1||i5%MM) return null;Object.assign(q,{I:i5,m,a:x.a,B,S,t:x.t});
    var lab=LU(S,ub2);d=ruler(s,i5/MM,B,lab);
    var hid2=`<span class="wmg-sr"> (The drawing is ${dec([i5/MM,0])} mm long and the scale bar is ${B} mm long.)</span>`;
    h=`Use the ruler to measure the ${nm(s)} and the scale bar. The scale bar represents ${C(lab)}.${hid2} `+(x.t?`What is the actual length of the ${nm(s)}, in ${ub2}?`:'What is the magnification?');
    msr(i5,B);conv(B*MM,'mm',ub2);st.push(vis(tri('M')),row('m','scale bar',`magnification = ${LU(B*MM,ub2)} ÷ ${lab} = ${dec([m,0])}`));
    if(x.t){A=x.a;u=ub2;doA(i5,m,u);}else{A=m;at='M';}
  }
  if(!h||!A||A%1) return null;
  if(at==='M') fin(`magnification = ${sp('m',mxS(A))}`);
  else if(k==='img'||k==='conv') fin(sp('c',luS(A,u)));
  var at2=at==='M'?mxS(A):luS(A,u);
  Object.assign(q,{answer:A,at,u,text:h.replace(/<[^>]+>/g,''),steps:st,answerText:at2,
    html:`<span class="ws-m wmg-q">${h}${d}</span>`,answerHtml:`<span class="ws-m wmg-a">${at2}</span>`,unitGuard:true});
  q.check=t=>check(q,t);
  return q;
}
// ── reading answers: ×400, x400, 400, 2.5 × 10^5; 60 µm, 60 um, 60 micrometres, 0.06 mm, 6 × 10^4 nm ──
const UR=[[/^(nm|nanomet(re|er)s?)$/,0],[/^(um|micromet(re|er)s?|microns?)$/,3],[/^(mm|millimet(re|er)s?)$/,6],[/^(cm|centimet(re|er)s?)$/,7],[/^(m|met(re|er)s?)$/,9]];
function read(s0){
  var p0=String(s0==null?'':s0).trim().match(/^([^()]+)\(([^()]+)\)$/);
  if(p0){var a=read(p0[1]),b=read(p0[2]);if(!a.err&&!b.err&&fl(a.v)*Math.pow(10,a.u||0)===fl(b.v)*Math.pow(10,b.u==null?a.u||0:b.u)) return a;}
  var s=String(s0==null?'':s0).trim().toLowerCase().replace(/[−–—]/g,'-').replace(/[µμ]/g,'u')
    .replace(/[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+/g,m=>'^'+m.split('').map(c=>c==='⁻'?'-':SUP.indexOf(c)).join('')).replace(/[×·*]/g,'x');
  if(!s) return {err:'Type your answer first.'};
  if(/\d,\d{1,2}(\D|$)/.test(s)&&!/\d,\d{3}/.test(s)) return {err:'Use a decimal point, not a comma: 0.5, not 0,5.'};
  var g=0,un=null,m=s.match(/([a-z]+)\.?$/);
  if(m&&!/^(x|e|times)$/.test(m[1])){var hit=UR.find(r=>r[0].test(m[1]));if(!hit) return {err:'I can’t read the unit. Use mm, µm (or um) or nm.'};un=hit[1];s=s.slice(0,m.index);}
  s=s.replace(/^\s*(x|magnification\s*=?)\s*/,'').replace(/\s*(x|times)\s*$/,'').replace(/(\d),(?=\d{3}(\D|$))/g,'$1').replace(/\s+/g,'');
  m=s.match(/^(\d*\.?\d+)(?:x10\^\(?([+-]?\d+)\)?|e([+-]?\d+))?$/)||s.match(/^()10\^\(?([+-]?\d+)\)?$/);
  if(!m) return {err:'Write one number, like 60 µm or ×400 (big numbers: 2.5 x 10^5).'};
  var p=(m[1]||'1').split('.'),D=p.join('').replace(/^0+(?=\d)/,''),e=+(m[2]||m[3]||0);
  if(D.length>15||ab(e)>30) return {err:'That number is too long. Check your answer.'};
  return {v:V(+D,e-(p[1]||'').length),u:un,sf:!!(m[2]||m[3])};
}
const no=(kind,feedback)=>({correct:false,kind,feedback}),YES={correct:true,feedback:'Correct!'};
function check(q,t){
  var r=read(t);if(r.err) return no('parse',r.err);
  if(q.at==='M'){
    if(r.u!=null) return no('form','A magnification has no unit: write it like ×400.');
    return eqv(r.v,V(q.answer,0))?YES:fl(r.v)<1?no('wrong','Upside down: magnification = image size ÷ actual size. The image is the bigger length, so the magnification is more than 1.'):no('wrong',diag(q,fl(r.v)/q.answer));
  }
  var want=inU(q.answer,q.u),lg=LG[q.u];
  if(r.u==null) return eqv(r.v,want)?no('unit',`Right number. Now add the unit: ${q.u}${q.u==='µm'?' (type um if you can’t find µ)':''}.`):no('wrong',diag(q,fl(r.v)/fl(want))+` Give the unit too: ${q.u}.`);
  var got=V(r.v[0],r.v[1]+r.u);  // in nm
  if(eqv(got,V(q.answer,0))) return r.u===lg?YES:no('form',`Right length, but the question asks for ${q.u}: ${luS(q.answer,q.u)}.`);
  return no('wrong',diag(q,fl(got)/q.answer));
}
function diag(q,x){
  const near=y=>ab(x/y-1)<1e-6,k=q.k;
  if(near(1e3)||near(1e-3)||near(1e6)||near(1e-6)) return k==='conv'?'Check the direction: a smaller unit needs a bigger number (mm → µm: × 1000), a bigger unit a smaller number (÷ 1000).':'Check the units: 1 mm = 1000 µm and 1 µm = 1000 nm. Convert to the same units first.';
  if(q.at==='M'){
    if(k==='tot'&&near((q.e+q.o)/q.answer)) return 'Multiply the two lenses, do not add them: eyepiece × objective.';
    if(k==='obj'&&near((q.e*q.o-q.e)/q.answer)) return 'Divide: objective = total magnification ÷ eyepiece.';
    if(k==='obj'&&near(q.e*q.e)) return 'Divide the total by the eyepiece, do not multiply.';
    if(near(1/(q.answer*q.answer))||x<1e-3) return 'Upside down: magnification = image size ÷ actual size. The image is the bigger length.';
    return k==='bar'?'Measure the scale bar, change it into the same unit as its label, then divide: scale bar length ÷ label.':'Look again: magnification = image size ÷ actual size, with both lengths in the same units.';
  }
  if(k==='img') return x<1?'The image is bigger than the real thing: image size = actual size × magnification.':'Look again: change the actual size into mm first, then multiply by the magnification.';
  if(k==='conv') return 'There are 1000 µm in 1 mm and 1000 nm in 1 µm. Use the ladder: × 1000 for each step to a smaller unit.';
  if(k==='tota'&&near(q.m/(q.e+q.o))) return 'The total magnification is eyepiece × objective, not eyepiece + objective.';
  if(x>10) return 'A real cell is smaller than its image: actual size = image size ÷ magnification.';
  return k==='bar'?'Find the magnification from the scale bar first (its length ÷ its label, same units), then divide the drawing’s length by it.':'Look again: change the image size into '+q.u+' first, then divide by the magnification.';
}
// ── levels ──
const W=(w,mk)=>({w,make:mk});
const pa=(r,s)=>{var c=SP[s];return c[1]+c[3]*r.int(0,Math.round((c[2]-c[1])/c[3]));};
// a real size and a magnification from the list that give an image of whole (or half) mm between lo and hi mm
function fit(r,s,Ms,lo,hi,half){for(var t=0;t<80;t++){var a=pa(r,s),m=r.pick(Ms),i=a*m;if(i%(half?5e5:MM)===0&&i>=lo*MM&&i<=hi*MM) return {a,m};}return null;}
const go=(o,f)=>f?Object.assign(o,f):null;
const LS=['onion','cheek','rbc','chlo'];
var levels={
  bronze:{label:'Bronze',templates:[
    W(4,r=>{var s=r.pick(['flea','ant','aphid','lady','daph']);return go({k:'mag',s},fit(r,s,[2,4,5,8,10,12,15,20,25,30,40,50],10,150));}),
    W(2,r=>{var s=r.pick(['onion','cheek']);return go({k:'mag',s},fit(r,s,[100,200,250,300,400,500,600,800,1000,1200,1500],10,150));}),
    W(4,r=>{var s=r.pick(['onion','cheek','rbc','chlo','flea','daph']);return {k:'tot',s,e:r.pick([5,10,15]),o:r.pick(SP[s][1]>=MM?[4,10]:[10,40,100])};})
  ]},
  silver:{label:'Silver',templates:[
    W(2,r=>{var s=r.pick(LS);return go({k:'img',s},fit(r,s,LM,4,150,1));}),
    W(2,r=>{var s=r.pick(LS);return go({k:'act',s},fit(r,s,LM,5,150));}),
    W(2,r=>{var s=r.pick(LS);return go({k:'magx',s},fit(r,s,LM,5,150));}),
    W(1.5,r=>{var up=r()<.5,d=r.int(1,99);if(d%10===0) d++;var n=d*Math.pow(10,r.int(3,6));return {k:'conv',v:up?'mm':'µm',to:up?'µm':'mm',n};}),
    W(2.5,r=>{var s=r.pick(['onion','cheek','rbc','chlo']);return go({k:'meas',s,t:r.int(0,1)},fit(r,s,LM.concat([3e3,4e3,5e3,6e3,8e3,1e4]),20,70));}),
    W(1,r=>({k:'obj',e:r.pick([5,10,15]),o:r.pick([4,10,40,100])}))
  ]},
  gold:{label:'Gold',templates:[
    W(2,r=>{var to=r.pick(['nm','µm','nm']),v=to==='nm'?r.pick(['µm','mm']):'nm',d=r.int(1,99);if(d%10===0) d++;
      var n=d*Math.pow(10,r.int(v==='mm'?3:1,v==='mm'?6:4));return {k:'conv',v,to,n};}),
    W(2,r=>{var s=r.pick(['virus','mito','bac','ribo']);return go({k:'emm',s},fit(r,s,EM,10,150));}),
    W(2,r=>{var s=r.pick(['virus','mito','bac','ribo','rbc']),f=fit(r,s,EM,10,150);return go({k:'ema',s,sf:f&&f.m>=1e5&&String(f.m).replace(/0+$/,'').length<3?r.int(0,1):0},f);}),
    W(3,r=>{for(var t=0;t<80;t++){var s=r.pick(['cheek','onion','rbc','chlo','bac','mito','virus']),u=uOf(s),S=r.pick(u==='nm'?[50,100]:[1,2,5,10,20,50,100].map(x=>x*UM)),B=r.int(8,30),a=pa(r,s),m=B*MM/S,i=a*m;
      if(S<SP[s][2]*1.5&&S>=SP[s][1]/10&&m%1===0&&i%MM===0&&i>=20*MM&&i<=70*MM&&i!==B*MM) return {k:'bar',s,S,B,a,t:r.int(0,1)};}return null;}),
    W(1.5,r=>{var s=r.pick(['onion','cheek']),e=r.pick([5,10,15]),o=r.pick([10,40]),m=e*o;for(var t=0;t<40;t++){var a=pa(r,s);if(a*m%5e5===0&&a*m>=5*MM&&a*m<=150*MM) return {k:'tota',s,e,o,m,a};}return null;})
  ]}
};
L.register({
  id:'magnification',
  title:'Magnification',
  equation:true,
  tip:'Magnifications like <kbd>x400</kbd> or <kbd>2.5 x 10^5</kbd>. Lengths with a unit: <kbd>60 um</kbd> (or µm), <kbd>24 mm</kbd>, <kbd>100 nm</kbd>.',
  instruction:{bronze:'Magnification = image size ÷ actual size. Total magnification = eyepiece × objective.',
    silver:'Change the lengths into the same units first (1 mm = 1000 µm), then use the I-A-M triangle.',
    gold:'1 mm = 1000 µm and 1 µm = 1000 nm. Measure with the ruler, use the scale bar, and write big numbers in standard form if you like.'},
  levels,util:{V,dec,sfT,read,inU,LU,SP},
  make:z=>z&&make(z)
});
})();
