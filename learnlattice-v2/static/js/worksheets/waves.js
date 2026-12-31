/* Skill (Physics, Grades 8–10): wave calculations, nine topics. 3 s.f. where not exact, angles 1 d.p. Tests: tests/worksheets-waves.test.js */
(()=>{
'use strict';
var L=typeof module!=='undefined'&&module.exports?require('./engine.js'):window.LLWS;
const ab=Math.abs,N_=(s,x)=>s.split(x||' '),P10=n=>+('1e'+n),lg=v=>Math.floor(Math.log10(v)+1e-11),cl=v=>+v.toPrecision(12);
const SU='⁰¹²³⁴⁵⁶⁷⁸⁹',sup=n=>String(n).replace('-','⁻').replace(/\d/g,d=>SU[d]),X10=e=>' × 10'+sup(e);
const unsup=s=>s.replace(/⁻/g,'-').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g,c=>SU.indexOf(c));
const toH=t=>String(t).replace(/10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g,(a,b)=>'10<sup>'+unsup(b).replace('-','−')+'</sup>');
const grp=s=>s.split('.')[0].length>4?s.replace(/^\d+/,m=>m.replace(/\B(?=(\d{3})+$)/g,'\u00a0')):s;
// '2.5' or '6.2 × 10¹⁴' -> number
const num=s=>{var p=String(s).split(' × 10');return +(p[0]+(p[1]?'e'+unsup(p[1]):''));};
// a calculator reading: up to 5 s.f., … when cut short
function sh(v){v=cl(v);var e=lg(v),S=e>=5||e<-3,m=S?cl(v/P10(e)):v,k=S?4:Math.max(0,4-e),t=Math.floor(m*P10(k)*(1+1e-11))/P10(k);
  return (ab(t-m)<1e-9*m?grp(String(m)):grp(t.toFixed(k))+'…')+(S?X10(e):'');}
// the printed answer {t: text, r: rounded, s: standard form}; null when near a rounding boundary
function fmt(v,o){
  v=cl(v);var e=lg(v),k,x,q;
  if(o&&o.dp){x=v*10;q=Math.round(x);if(ab(x-Math.floor(x)-.5)<.03) return null;return {t:(q/10).toFixed(1),r:1};}
  var S=!!(o&&o.std)||e>=5||e<-3,m=S?v/P10(e):v,E=S?0:e;k=2-E;x=m*P10(k);q=Math.round(x);
  if(ab(x-q)<1e-8*x) return {t:grp(String(cl(m)))+(S?X10(e):''),r:0,s:S};
  if(k<0||ab(x-Math.floor(x)-.5)<.03||q>=1000||!k&&q%10===0) return null;
  return {t:(q/P10(k)).toFixed(k)+(S?X10(e):''),r:1,s:S};
}
// units: [factor to the base unit, base unit, words of the step to the base unit, and back]
const U={m:[1,'m'],cm:[.01,'m','÷ 100','× 100'],mm:[.001,'m','÷ 1000','× 1000'],km:[1e3,'m','× 1000','÷ 1000'],'µm':[1e-6,'m','× 10⁻⁶','× 10⁶'],nm:[1e-9,'m','× 10⁻⁹','× 10⁹'],
  Hz:[1,'Hz'],kHz:[1e3,'Hz','× 1000','÷ 1000'],MHz:[1e6,'Hz','× 10⁶','÷ 10⁶'],GHz:[1e9,'Hz','× 10⁹','÷ 10⁹'],s:[1,'s'],ms:[.001,'s','÷ 1000','× 1000'],'m/s':[1,'m/s'],'°':[1,'°']};
const g=(s,u)=>({s:String(s),u}),G=q=>q.s+(q.u==='°'?'':' ')+q.u,B0=q=>cl(num(q.s)*U[q.u][0]);
const CS='3.00 × 10⁸',C0=3e8,par=s=>/×/.test(s)?`(${s})`:s,un=u=>u==='°'?u:u?' '+u:'';
const sinD=a=>Math.sin(a*Math.PI/180),asD=x=>Math.asin(x)*180/Math.PI;
// worked steps: λ blue, f orange, v purple, T, t and angles teal
const row=(c,lab,h)=>({k:'el',html:`<span class="wwv-row wwv-k${c}"><span class="wwv-chip">${lab}</span><span class="ws-m wwv-line">${toH(h)}</span></span>`});
const c_=(c,v)=>`<b class="wwv-c${c}">${v}</b>`,CO={m:'l',Hz:'f','m/s':'v',s:'t'};
// the spectrum, longest first; the lower edge of each part, in m
const EM=['radio waves','microwaves','infrared','visible light','ultraviolet','X-rays','gamma rays'],EDGE=[1,1e-3,7e-7,4e-7,1e-8,1e-11],EDL=['1 m','1 mm','700 nm','400 nm','10 nm','0.01 nm'];
const band=v=>{for(var i=0;i<6;i++) if(v>EDGE[i]) return i;return 6;};
const range=i=>i===0?'longer than 1 m':i===6?'shorter than 0.01 nm':`between ${EDL[i]} and ${EDL[i-1]}`;
const HUE=[['red',[630,640,650,660,680]],['orange',[600,605,610]],['yellow',[575,580,585]],['green',[510,520,530,540,550]],['blue',[455,460,470,480]],['violet',[405,410,420,430]]];
// ── drawings ──
const svg=(w,h,b,c)=>`<svg class="fig ${c}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${b}</svg>`.replace(/class="([^"]*)"/g,(a,c)=>`class="${c.trim().split(/ +/).map(x=>'wwv-'+x).join(' ')}"`);
const tx=(x,y,t,c,a)=>`<text class="t ${c}${t.indexOf('?')>=0?' un':''}" x="${+x.toFixed(1)}" y="${+y.toFixed(1)}"${a?` style="text-anchor:${a}"`:''}>${t}</text>`;
const ln=(x1,y1,x2,y2,c)=>`<line class="${c}" x1="${+x1.toFixed(1)}" y1="${+y1.toFixed(1)}" x2="${+x2.toFixed(1)}" y2="${+y2.toFixed(1)}"/>`;
// arrow from (x1, y1) to (x2, y2); both: a head at each end
function arr(x1,y1,x2,y2,c,both){
  var a=Math.atan2(y2-y1,x2-x1),hd=(x,y,d)=>`M${[-.45,.45].map(k=>`${(x-7*Math.cos(d+k)).toFixed(1)} ${(y-7*Math.sin(d+k)).toFixed(1)}`).join(`L${x.toFixed(1)} ${y.toFixed(1)}L`)}`;
  return `<path class="ar ${c}" d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}${hd(x2,y2,a)}${both?hd(x1,y1,a+Math.PI):''}"/>`;
}
const curve=(x0,x1,f,c,n)=>{var p=[],i;n=n||80;for(i=0;i<=n;i++){var x=x0+(x1-x0)*i/n;p.push(x.toFixed(1)+' '+f(x).toFixed(2));}return `<path class="w ${c||''}" d="M${p.join('L')}"/>`;};
// sound: a compression every w, the first at c
const sound=(a,b,w,c,y,h,d)=>{var o='',u;for(u=a;u<=b;u+=d){var x=u-w*.12*Math.sin(2*Math.PI*(u-c)/w);if(x>=a&&x<=b) o+=ln(x,y-h,x,y+h,'pt');}return o;};
// a labelled wave. o: {m: medium, l: label, b: [bottom labels], hue}
function wave(o){
  var b='',w=68,y=58,s=o.m==='s',H=108,x1=s?43:29,cc=o.hue?'h-'+o.hue:'m-'+o.m;
  if(s) b+=sound(8,206,w,43,59,19,3.6);
  else{var f=x=>y-17*Math.sin(2*Math.PI*(x-12)/w);
    if(o.m==='w') b+=curve(12,206,f,'sea').replace(/"\/>$/,'L206 84L12 84Z"/>');
    else b+=ln(12,y,206,y,'rest');
    b+=curve(12,206,f,cc);}
  b+=ln(x1,30,x1,38,'tk')+ln(x1+w,30,x1+w,38,'tk')+arr(x1+1,33,x1+w-1,33,o.T?'at':'al',1)+tx(x1+w/2,24,o.l,o.T?'tt':'tl')+(o.T?tx(214,102,'time →','sm','end'):arr(176,30,206,30,'av'));
  if(o.b[1]&&(o.b[0][0]+o.b[1][0]).length>24) H=126; // long labels go on two lines
  o.b.forEach((t,j)=>{b+=tx(j&&H<126?214:6,j?H-6:102,t[0],'t'+t[1],j&&H<126?'end':'start');});
  return svg(220,H,b,'wa');
}
// a graph to scale, with the reading marked for the worked solution
function graph(z,D){
  var X=46,W=196,dx=W/z.N,Y=68,dy=11,b='',i,w=z.w,A=z.a*dy,ph=[0,Math.PI,Math.PI/2][z.p],mi=s=>String(s).replace('-','−');
  for(i=0;i<=z.N;i++) b+=ln(X+i*dx,Y-4*dy,X+i*dx,Y+4*dy,'gr');
  for(i=-4;i<=4;i++) b+=ln(X,Y-i*dy,X+W,Y-i*dy,'gr');
  b+=ln(X,Y,X+W,Y,'ax')+ln(X,Y-4*dy,X,Y+4*dy,'ax');
  for(i=0;i<=z.N;i+=2) b+=tx(X+i*dx,Y+4*dy+12,sg(i*+z.xd),'n nx');
  for(i=-4;i<=4;i+=2) b+=tx(X-4,Y-i*dy+3.5,mi(cl(i*+z.yd)),'n ny','end');
  b+=tx(6,13,`displacement (${D.y})`,'n ti','start')+tx(X+W/2,Y+4*dy+26,(z.t?'time':'distance')+` (${D.x})`,'n ti');
  b+=curve(X,X+W,x=>Y-A*Math.sin(2*Math.PI*(x-X)/dx/w+ph),z.t?'m-t':'m-'+D.m,120);
  var xa=X+dx*[w/4,.75*w,w][z.p],yl=z.p===2?Y-A:Y;
  b+=z.k==='A'?`<g class="an">${arr(xa,Y,xa,Y-A,'ap',1)}${tx(xa+5,Y-A/2+4,'A','tp','start')}</g>`:`<g class="an">${arr(X,yl,X+w*dx,yl,'ap',1)}${tx(X+w*dx*(z.p===2?.5:.75),yl+(z.p?14:-5),z.t?'T':'λ','tp')}</g>`;
  return svg(258,140,b,'gf');
}
const sg=v=>String(cl(v));
// sound out and back. o: {s: scene, d, t, v}
function echo(o){
  var b='',a=o.s!=='sea';
  if(a){b+=`<path class="rk" d="M186 96V22l9-8 14 5 11-9V96Z"/>`+ln(4,96,226,96,'gd');
    b+=o.s==='bat'?`<path class="bt" d="M28 50q-8-13-20-7 6 3 5 11 5-3 8 1 3 6 7 9 4-3 7-9 3-4 8-1-1-8 5-11-12-6-20 7l-2-5h-4z"/>`:`<circle class="pr" cx="20" cy="50" r="7"/><path class="ps" d="M20 57v20M20 77l-8 19M20 77l8 19M20 63l13-5M20 66l13-4"/>`;
    b+=arr(50,46,180,46,'av')+arr(180,60,50,60,'ae')+tx(115,38,'v = '+o.v,'tv')+tx(115,78,'echo: t = '+o.t,'tt')+arr(44,88,184,88,'al',1)+tx(115,112,o.d,'tl');
    return svg(230,118,b,'ec');}
  b+='<rect class="se" x="4" y="30" width="222" height="76"/><path class="rk" d="M4 104q40-6 80 0t80-1 62 1v13H4z"/><path class="sh" d="M36 20h58l-9 15H45z"/><path class="sk" d="M56 20v-9h16v9"/>';
  b+=arr(58,38,58,98,'av')+arr(74,98,74,38,'ae')+arr(22,32,22,100,'al',1)+tx(216,52,'v = '+o.v,'tv','end')+tx(216,72,'echo: t = '+o.t,'tt','end')+tx(216,92,o.d,'tl','end');
  return svg(230,118,b,'ec');
}
// the spectrum. edges: print the wavelengths at the boundaries; hi: the part to name
const EMT=[['radio'],['micro-','waves'],['infra-','red'],['visible'],['ultra-','violet'],['X-rays'],['gamma']];
function chart(edges,hi){
  var b='',W=43;
  EM.forEach((n,i)=>{var x=4+i*W,t=i===hi?['?']:EMT[i];b+=`<rect class="em em${i}${i===hi?' hi':''}" x="${x}" y="20" width="${W}" height="32"/>`;
    if(i===3) HUE.forEach((h,j)=>{b+=`<rect class="hb b-${h[0]}" x="${x+1+j*6.84}" y="${i===hi?46:47}" width="6.84" height="4"/>`;});
    t.forEach((s,j)=>{b+=tx(x+W/2,t.length>1?33+j*12:i===3?37:40,s,'et');});});
  b+=tx(4,13,'long wavelength','n ti','start')+tx(305,13,'short wavelength','n ti','end')+arr(112,9,190,9,'ag');
  if(edges) EDL.forEach((t,i)=>{var x=4+(i+1)*W;b+=ln(x,52,x,58,'tk')+tx(x,70,t,'n ed');});
  return svg(309,edges?75:56,b,'sp');
}
// a ladder of units, each step × 1000
const LAD={Hz:['Hz','kHz','MHz','GHz'],m:['nm','µm','mm','m']};
function ladder(a,b,base){
  var s='',R=LAD[base];
  R.forEach((u,i)=>{var x=4+i*58,on=u===a||u===b;s+=`<rect class="lb${on?' on':''}" x="${x}" y="24" width="40" height="24" rx="7"/>`+tx(x+20,41,u,'l'+(u===a?' tf':u===b?' tl':''));if(i<3) s+=arr(x+41,36,x+56,36,'ag')+tx(x+49,18,'× 1000','n');});
  return svg(222,54,s,'ld');
}
// two media, wavelengths in the true ratio r
function two(o){
  var w1=o.r<1?56:100/o.r,w2=w1*o.r,k=2*Math.PI,M=118,cc=o.hue?'h-'+o.hue:'m-'+o.m;
  var b=`<rect class="m1" x="2" y="22" width="${M-2}" height="68"/><rect class="m2 ${o.m==='w'?'m2w':''}" x="${M}" y="22" width="118" height="68"/>`;
  b+=o.m==='s'?sound(4,M-2,w1,M,48,20,2.6)+sound(M+2,234,w2,M,48,20,2.6):curve(4,M,x=>58-13*Math.sin(k*(x-M)/w1),cc,70)+curve(M,234,x=>58-13*Math.sin(k*(x-M)/w2),cc,110);
  b+=tx(8,85,o.a,'n ti','start')+tx(M+6,85,o.b,'n ti','start');
  o.t.forEach((t,i)=>{if(t) b+=tx(i?178:60,15,t,'tl');});o.v.forEach((t,i)=>{b+=tx(i?178:60,106,t,'tv');});
  return svg(236,112,b,'tw');
}
// a ray at a boundary, angles true; c: critical angle
function rays(o){
  var X=104,Y=66,R=62,p=(d,s,t)=>[X+s*R*Math.sin(d*Math.PI/180),Y+t*R*Math.cos(d*Math.PI/180)];
  var arc=(d,s,t,c)=>`<path class="ac ${c}" d="M${X} ${Y+t*26}A26 26 0 0 ${s*t>0?0:1} ${(X+s*26*Math.sin(d*Math.PI/180)).toFixed(1)} ${(Y+t*26*Math.cos(d*Math.PI/180)).toFixed(1)}"/>`;
  var b=`<rect class="m2" x="4" y="${Y}" width="200" height="64"/>`+ln(4,Y,204,Y,'bd')+ln(X,4,X,128,'nl')+tx(198,16,o.a,'n ti','end')+tx(198,122,o.b,'n ti','end'),q;
  if(o.c){q=p(o.i,-1,1);b+=ln(q[0],q[1],X,Y,'ry')+arr(q[0],q[1],(q[0]+X)/2,(q[1]+Y)/2,'rh')+arr(X,Y,196,Y,'rh')+arc(o.i,-1,1,'ai')+tx(X+8,Y+30,o.li,'tt','start');}
  else{q=p(o.i,-1,-1);b+=ln(q[0],q[1],X,Y,'ry')+arr(q[0],q[1],(q[0]+X)/2,(q[1]+Y)/2,'rh');var e=p(o.r,1,1);b+=arr(X,Y,e[0],e[1],'rh')+arc(o.i,-1,-1,'ai')+arc(o.r,1,1,'aj')+tx(X+8,Y-30,o.li,'tt','start')+tx(X-8,Y+36,o.lr,'tr','end');}
  return svg(208,132,b,'ra');
}
const no=(kind,feedback)=>({correct:false,kind,feedback}),yes={correct:true,feedback:'Correct!'};
function make(z){
  var k=z.k,st=[],S=[],txt='',fig,A,unit,f,W=null,O=0,ext='',desc='',hint='Each step of the ladder is × 1000.',v1,v2,x;
  const s=(v,m)=>S.push([v,m]),T=(c,lab,h)=>st.push(row(c,lab,h));
  // a given in its base unit, with a step if it changes; bs: that value as text
  const base=q=>{var v=B0(q),t=U[q.u];if(t[2]) T('u','convert',`${G(q)} ${t[2]} = ${c_(CO[t[1]],sh(v)+' '+t[1])}`);return v;},bs=q=>U[q.u][2]?sh(B0(q)):q.s;
  // the answer v (base unit) wanted in unit u; o: {std, dp, x: must be exact}
  const ans=(v,u,o)=>{var t=U[u];O=o||0;if(t&&t[3]){T('u','convert',`${sh(v)} ${t[1]} ${t[3]} = ${sh(v/t[0])} ${u}`);s(v,`That is in ${t[1]}. The question asks for ${u}: ${t[3]}.`);v/=t[0];}
    f=fmt(v,o);if(!f||O.x&&f.r) return f=0;A=cl(v);unit=u;if(f.r) T('r','round',`${sh(v)} ≈ ${f.t}${un(u)} (${O.dp?'1 d.p.':'3 s.f.'})`);return 1;};
  // formula, substitute, calculate, then the answer
  const F_=h=>{T('f','formula',h);hint='Use '+h+'.';};
  const go=(fm,sy,h,v,b,u,o)=>{F_(fm);T('s','substitute',`${sy} = ${h}`);T('c','calculate',`${o&&o.c||sy} = ${sh(v)}${un(b)}`);return ans(v,u,o);};
  const EX={x:1},wrongU=(q,v)=>{if(U[q.u][2]) s(v,`Change ${q.u} to ${U[q.u][1]} first: ${U[q.u][2]}.`);};
  if(/^([ALT]|fg|vg)$/.test(k)){
    var D=GD[z.t][z.c],per=cl(z.w*+z.xd),am=cl(z.a*+z.yd),ax=(z.t?'time':'distance')+' axis',nm=z.t?'period':'wavelength',half='That uses half a wave. Go from one crest to the next crest.';fig=graph(z,D);
    txt=`The graph shows ${D.n}. `;desc=` [graph: ${z.a} squares of ${z.yd} ${D.y} high, one wave every ${z.w} squares of ${z.xd} ${D.x}, starts ${z.p}]`;
    if(k==='A'){txt+=`Find the amplitude in ${D.y}.`;T('k','look',hint='Amplitude: from the rest line (0) up to a crest.');T('c','read',`crest at ${c_('t',am+' '+D.y)}`);
      A=am;unit=D.y;f=fmt(A);s(2*am,'That is crest to trough. The amplitude is from the rest line (0) to a crest: half of that.');s(per,`That is read along the ${ax}. The amplitude is a height: read the displacement axis.`);}
    else{T('k','look',hint=`One ${nm}: from a crest to the next crest (or the start of one wave to the start of the next).`);T('c','read',`${z.t?'T':'λ'} = ${c_(z.t?'t':'l',per+' '+D.x)}`);
      if(k==='fg'){txt+='Find the frequency in Hz.';go('f = 1 ÷ T','f',`1 ÷ ${c_('t',per+' s')}`,1/per,'Hz','Hz',EX);s(per,'That is the period T. Now find f = 1 ÷ T.');s(2/per,half);s(cl(z.N/z.w),'That is the number of waves on the graph. Frequency is waves per second: f = 1 ÷ T.');}
      else if(k==='vg'){txt+=`The frequency is ${G(z.f)}. Find the wave speed in m/s.`;x=g(per,D.x);v1=B0(z.f)*base(x);go('v = f × λ','v',`${c_('f',G(z.f))} × ${c_('l',bs(x)+' m')}`,v1,'m/s','m/s',EX);
        wrongU(x,num(z.f.s)*per);s(v1/2,half);s(per,'That is the wavelength. Now find v = f × λ.');s(num(z.f.s)*am,`That uses the amplitude. The wavelength is read along the ${ax}.`);}
      else{txt+=`Find the ${nm} in ${D.x}.`;A=per;unit=D.x;f=fmt(A);s(per/2,half);s(cl(z.N*+z.xd),'That is the whole axis. Find the length of one complete wave.');s(am,`That is the amplitude. The ${nm} is read along the ${ax}.`);s(2*per,'That is two waves. Go from one crest to the very next crest.');}
    }
  } else if(k==='fT'||k==='Tf'){
    var c1=CT[z.c],q1=z.q,ft=k==='fT';txt=`${c1[0]} has a ${ft?'period':'frequency'} of ${G(q1)}. Find its ${ft?'frequency in Hz':'period in s'}.`;
    fig=wave({m:c1[1],T:1,l:'T = '+(ft?G(q1):'? s'),b:[['f = '+(ft?'? Hz':G(q1)),'f']]});v1=base(q1);
    x=ft?'Hz':'s';go(ft?'f = 1 ÷ T':'T = 1 ÷ f',k[0],`1 ÷ ${c_(ft?'t':'f',bs(q1)+' '+U[q1.u][1])}`,1/v1,x,x,EX);s(v1,`Work out 1 divided by the ${ft?'period':'frequency'}.`);wrongU(q1,1/num(q1.s));
  } else if(k==='v'){txt=`${z.n} has a frequency of ${G(z.f)} and a wavelength of ${G(z.l)}. Find its speed in m/s.`;fig=wave({m:z.m,l:'λ = '+G(z.l),b:[['f = '+G(z.f),'f'],['v = ? m/s','v']]});
    v1=base(z.f);v2=base(z.l);go('v = f × λ','v',`${c_('f',bs(z.f)+' Hz')} × ${c_('l',bs(z.l)+' m')}`,v1*v2,'m/s','m/s',EX);[v1/v2,v2/v1].forEach(y=>s(y,'v = f × λ: multiply, do not divide.'));wrongU(z.l,v1*num(z.l.s));
  } else if(k==='l'||k==='f'){ // λ = v ÷ f or f = v ÷ λ: z.q the given, z.u the unit wanted
    var L1=k==='l',vt=z.v+' m/s',V=num(z.v),uf=U[z.u][0],a=L1?['λ','f','wavelength','frequency','m']:['f','λ','frequency','wavelength','Hz'];
    txt=`${z.n} has a ${a[3]} of ${G(z.q)} and travels at ${vt}. Find its ${a[2]} in ${z.u}.`;x=['? '+z.u,G(z.q)];if(!L1) x.reverse();
    fig=wave({m:z.m,hue:z.hue,l:'λ = '+x[0],b:[['f = '+x[1],'f'],['v = '+vt,'v']]});v1=base(z.q);
    go(`${a[0]} = v ÷ ${a[1]}`,a[0],`${c_('v',V===C0?CS:vt)} ÷ ${c_(L1?'f':'l',par(bs(z.q)))}`,V/v1,a[4],z.u,z.o);
    wrongU(z.q,V/num(z.q.s)/uf);s(v1/V/uf,`Upside down: ${a[0]} = v ÷ ${a[1]}.`);s(v1*V/uf,`Divide: ${a[0]} = v ÷ ${a[1]}.`);
  } else if(k==='cv'){var bu=U[z.q.u][1],tb=U[z.q.u],tu=U[z.u];fig=ladder(z.q.u,z.u,bu);txt=`Convert a ${bu==='Hz'?'frequency':'wavelength'} of ${G(z.q)} to ${z.u}.`;v1=B0(z.q);
    if(z.u===bu){T('k','think',`1 ${z.q.u} = ${bu==='Hz'?sh(tb[0]):'1 '+tb[2]} ${bu}`);T('c','convert',`${G(z.q)} ${tb[2]} = ${sh(v1)} ${bu}`);ans(v1,bu,EX);s(num(z.q.s)/tb[0],`The other way: ${tb[2]}.`);}
    else{x=tu[3].slice(2);T('k','think',`There are ${x} ${bu==='m'?z.u+' in 1 m':'Hz in 1 '+z.u}.`);ans(v1,z.u,EX);S=[];s(v1*tu[0],`The other way: ${tu[3]}.`);}
    [3,-3].forEach(e=>s(A*P10(e),'Out by a factor of 1000. Each step of the ladder is × 1000: count the steps.'));
  } else if(k==='ed'||k==='et'){var sc=SC[z.s],V3=sc[0]?340:1500,Vs=V3+' m/s',ed=k==='ed',dd=2*num(z.d||0);
    txt=(ed?sc[1](G(z.t)):sc[3](z.d+' m'))+` The speed of sound in ${sc[0]?'air':'water'} is ${Vs}. Find ${ed?sc[2]+' in m':'the time until the echo returns in '+z.u}.`;fig=echo({s:z.s,v:Vs,t:ed?G(z.t):'? '+z.u,d:ed?'? m':z.d+' m'});
    if(ed){v1=base(z.t);x=V3*v1;T('c','there and back',`${c_('v',Vs)} × ${c_('t',bs(z.t)+' s')} = ${sh(x)} m`);go('distance = speed × time ÷ 2','distance',sh(x)+' m ÷ 2',x/2,'m','m');
      s(x,'The sound goes there and back, so halve the distance (÷ 2).');wrongU(z.t,V3*num(z.t.s)/2);s(V3/v1/2,'Multiply: distance = speed × time, then ÷ 2.');}
    else{x=U[z.u][0];T('c','there and back',`2 × ${z.d} = ${c_('l',sh(dd)+' m')}`);go('time = distance ÷ speed','time',`${c_('l',sh(dd)+' m')} ÷ ${c_('v',Vs)}`,dd/V3,'s',z.u);s(dd/V3/2/x,'The sound goes there and back, so double the distance first.');s(V3/dd/x,'Upside down: time = distance ÷ speed.');}
  } else if(k==='em'||k==='ef'){var use='se the chart to name the part of the electromagnetic spectrum it belongs to.';txt=`An electromagnetic wave has a ${k==='em'?'wavelength':'frequency'} of ${G(z.q)}`;v1=B0(z.q);
    if(k==='em') txt+='. U'+use;
    else{txt+=` and travels at ${CS} m/s. Find its wavelength, then u`+use;v1=C0/v1;F_('λ = v ÷ f');T('s','substitute',`λ = ${c_('v',CS)} ÷ ${c_('f',par(z.q.s))}`);T('c','calculate',`λ = ${sh(v1)} m`);
      x=v1>=1?'':v1>=1e-3?'mm':v1>=1e-6?'µm':'nm';if(x) T('u','convert',`${sh(v1)} m ${U[x][3]} = ${c_('l',sh(v1/U[x][0])+' '+x)}`);}
    W=band(v1);fig=chart(1);T('k','compare',`${k==='em'?G(z.q):'This'} is ${range(W)}`);
  } else if(k==='gap'){W=z.i;fig=chart(0,W);txt=`Which part of the electromagnetic spectrum ${z.e?`has the ${z.e}`:`comes between ${EM[W-1]} and ${EM[W+1]}`}?`;
    if(/fr/.test(z.e)) T('k','think','A longer wavelength means a lower frequency.');T('k','order',EM.map((n,i)=>i===W?c_('l',n):n).join(', '));
  } else if(k==='md'){ // a new medium: the frequency stays the same
    var la=num(z.l1.s),lu=z.l1.u,its=z.pl?'their':'its';v1=num(z.v2)/num(z.v1);x=la*v1;
    txt=`${z.n} a wavelength of ${G(z.l1)} in ${z.a}, where ${its} speed is ${z.v1} m/s. ${z.pl?'They enter':'It enters'} ${z.b}, where ${its} speed is ${z.v2} m/s. Find the wavelength in the ${z.b} in ${lu}.`;
    fig=two({r:v1,a:z.a,b:z.b,t:['λ₁ = '+G(z.l1),'λ₂ = ? '+lu],v:[z.v1+' m/s',z.v2+' m/s'],hue:z.hue,m:z.m});T('k','same frequency','The frequency does not change, so v ÷ λ is the same in both.');
    F_('λ₂ = λ₁ × v₂ ÷ v₁');T('s','substitute',`λ₂ = ${c_('l',G(z.l1))} × ${c_('v',par(z.v2))} ÷ ${c_('v',par(z.v1))}`);T('c','calculate',`λ₂ = ${sh(x)} ${lu}`);f=fmt(x);A=cl(x);unit=lu;if(f&&f.r) T('r','round',`${sh(x)} ≈ ${f.t} ${lu} (3 s.f.)`);
    s(la/v1,`The wrong way round: the wave ${v1<1?'slows down, so its wavelength gets shorter':'speeds up, so its wavelength gets longer'}.`);s(la,'The frequency stays the same, but the wavelength changes with the speed.');
  } else { // refraction: z.a the material, z.n its refractive index
    var ma=z.a,tm=ma.replace(/^a /,'the '),nn=tm.replace('the ',''),Ma=CAP(ma),n0=+z.n,ri=`Find the refractive index of ${tm}.`,has=`${Ma} has a refractive index of ${z.n}.`,cs=` The speed of light in a vacuum is ${CS} m/s. `,i=+z.i,sr='A ray of light passes from air into '+ma,
      deg='Your calculator is in radians. Set it to degrees.',ray=o=>rays(Object.assign({a:'air',b:nn},o)),vac=(r,v)=>two({r,a:'vacuum',b:nn,t:[],v:[CS+' m/s',v+' m/s'],hue:'red'}),D1=c=>({dp:1,c}),inv='sin C = 1 ÷ n';ext='Extended';
    if(k==='nv'){v1=num(z.v);txt=`A beam of light travels at ${z.v} m/s in ${ma}.${cs}${ri}`;fig=vac(v1/C0,z.v);go('n = c ÷ v','n',`${c_('v',CS)} ÷ ${c_('v',par(z.v))}`,C0/v1,'','');s(v1/C0,'Upside down: n = c ÷ v. Light is slower in a material, so n is more than 1.');}
    else if(k==='vn'){txt=`${has}${cs}Find the speed of light in ${tm} in m/s.`;fig=vac(1/n0,'?');go('v = c ÷ n','v',`${c_('v',CS)} ÷ ${z.n}`,C0/n0,'m/s','m/s',{std:1});s(C0*n0,'Divide: v = c ÷ n. Nothing travels faster than light in a vacuum.');}
    else if(k==='sn'){var r=+z.r;x=sinD(i)/sinD(r);txt=`${sr}. The angle of incidence is ${z.i}° and the angle of refraction is ${z.r}°. ${ri}`;fig=ray({i,r,li:`i = ${z.i}°`,lr:`r = ${z.r}°`});
      go('n = sin i ÷ sin r','n',`sin ${c_('t',z.i+'°')} ÷ sin ${c_('r',z.r+'°')} = ${sh(sinD(i))} ÷ ${sh(sinD(r))}`,x,'','');s(i/r,'Divide the sines of the angles, not the angles: n = sin i ÷ sin r.');s(1/x,'Upside down: n = sin i ÷ sin r. Light bends towards the normal here, so n is more than 1.');s(ab(Math.sin(i)/Math.sin(r)),deg);}
    else if(k==='sr'){v1=sinD(i)/n0;x=asD(v1);txt=`${sr}, which has a refractive index of ${z.n}. The angle of incidence is ${z.i}°. Find the angle of refraction in degrees.`;fig=ray({i,r:x,li:`i = ${z.i}°`,lr:'r = ?'});
      go('n = sin i ÷ sin r, so sin r = sin i ÷ n','sin r',`sin ${c_('t',z.i+'°')} ÷ ${z.n} = ${sh(sinD(i))} ÷ ${z.n} = ${sh(v1)}`,x,'°','°',D1(`r = sin⁻¹(${sh(v1)})`));s(i/n0,'Divide the sine of the angle, not the angle: sin r = sin i ÷ n.');s(v1,'That is sin r. Use sin⁻¹ to find the angle.');s(Math.asin(ab(Math.sin(i))/n0),deg);}
    else if(k==='ca'){x=asD(1/n0);txt=`${has} Find the critical angle for light travelling from ${tm} into air, in degrees.`;fig=ray({c:1,i:x,li:'C = ?'});go(inv,'sin C',`1 ÷ ${z.n} = ${sh(1/n0)}`,x,'°','°',D1(`C = sin⁻¹(${sh(1/n0)})`));s(1/n0,'That is sin C. Use sin⁻¹ to find the angle.');s(Math.asin(1/n0),deg);}
    else{i=+z.c;v1=sinD(i);txt=`The critical angle for light travelling from ${ma} into air is ${z.c}°. ${ri}`;fig=ray({c:1,i,li:`C = ${z.c}°`});go(inv+', so n = 1 ÷ sin C','n',`1 ÷ sin ${c_('t',z.c+'°')} = 1 ÷ ${sh(v1)}`,1/v1,'','');s(v1,'That is 1 ÷ n. Turn it over: n = 1 ÷ sin C.');s(ab(1/Math.sin(i)),deg);}
    if(z.w&&f&&f.t!==z.w) return null; // a named material must come out at its own refractive index
  }
  if(W===null&&!f) return null;
  var at=W===null?f.t+un(unit):EM[W];
  if(W===null) txt+=f.s?' Give your answer in standard form'+(f.r?' to 3 significant figures.':'.'):O.dp?' Give your answer to 1 decimal place.':f.r?' Give your answer to 3 significant figures.':'';
  st.push({k:'el',f:'fin',html:`<span class="wwv-row wwv-fin"><span class="ws-m">answer = <b class="wwv-a">${toH(at)}</b></span></span>`});
  var q={k,hint,A:W===null?A:W,unit,rnd:W===null&&f.r,std:W===null&&!!f.s,dp:!!O.dp,text:txt+desc,equation:true,steps:st,answerText:at,slips:S.filter(y=>isFinite(y[0])&&y[0]>0&&ab(y[0]-A)>1e-9*A),unitGuard:true,
    html:`<span class="wwv-q">${fig}<span class="wwv-qt">${ext?`<span class="wwv-ext${k[0]==='c'?' wwv-ex2':''}">${ext}</span> `:''}${toH(txt)}</span></span>`,answerHtml:`<span class="ws-m wwv-a">${toH(at)}</span>`};
  q.check=y=>(W===null?check:word)(q,y);
  return q;
}
// answer checkers: a part of the spectrum, or a number with an optional unit
const WD=[/^(radio|radiowaves?)$/,/^microwaves?$/,/^(infrared|ir)(waves?|radiation|light)?$/,/^(visible|visiblelight|light|visiblespectrum)$/,/^(ultraviolet|uv)(waves?|radiation|light)?$/,/^x(rays?|radiation)?$/,/^(gamma|γ)(rays?|radiation|waves?)?$/];
function word(q,s0){
  var s=String(s0==null?'':s0).toLowerCase().replace(/[^a-zγ]/g,''),i=WD.findIndex(r=>r.test(s));
  if(!s) return no('parse','Type the name of a part of the spectrum, such as infrared.');
  if(i<0) return no('parse','Type one of: '+EM.join(', ')+'.');
  if(i===q.A) return yes;
  if(q.k==='gap') return no('wrong','Longest wavelength (lowest frequency) first: radio, microwaves, infrared, visible, ultraviolet, X-rays, gamma.');
  return no('wrong',`For ${EM[i]} the wavelengths are ${range(i)}. ${q.k==='ef'?'Find λ = v ÷ f first, then compare it with the chart.':'Compare the wavelength with the chart again. Look at the unit.'}`);
}
const UN={hz:'Hz',khz:'kHz',mhz:'MHz',ghz:'GHz',sec:'s',um:'µm','μm':'µm','ms^-1':'m/s','ms-1':'m/s',mps:'m/s','°':'°',deg:'°',degree:'°'};
N_('m cm mm km µm nm s ms m/s').forEach(u=>{UN[u]=u;});
'm metre|cm centimetre|mm millimetre|nm nanometre|Hz hertz|kHz kilohertz|MHz megahertz|GHz gigahertz|s second|ms millisecond|m/s metrespersecond'.split('|').forEach(x=>{x=N_(x);UN[x[1]]=UN[x[1].replace('tre','ter')]=x[0];});
function check(q,s0){
  var s=unsup(String(s0==null?'':s0).toLowerCase().replace(/(10|s)\s*([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g,'$1^$2')).replace(/[−–—]/g,'-').replace(/\u00a0/g,' ').trim(),e=0,m,u,v,mt;
  if(!s) return no('parse','Type your answer first.');
  if(s.length>40) return no('parse','Type just the value.');
  s=s.replace(/^\s*(λ|[a-z])\s*[=≈~]\s*/,'');
  if(/^\d*,\d+/.test(s)&&!/^\d{1,3}(,\d{3})+(\D|$)/.test(s)) return no('parse','Use a decimal point, not a comma.');
  s=s.replace(/(\d)[, ](?=\d{3}(\D|$))/g,'$1');
  if(s[0]==='-') return no('wrong','The answer is positive. If you used sin, set your calculator to degrees.');
  if(!(m=s.match(/^\+?(\d+\/\d+|\d*\.?\d+|\d+\.)(.*)$/))) return no('parse','Type a number, such as 0.25'+(q.std?' or 2.5 x 10^8.':'.'));
  mt=m[1];u=m[2].trim();
  if((m=u.match(/^(?:[x×*·]\s*10\s*(?:\^\s*)?\(?([+-]?\d+)?\)?|e\s*([+-]?\d+))(.*)$/))){e=m[1]||m[2];u=m[3].trim();if(e==null||!/\^|e/.test(s)&&!/10\s*[+-]/.test(s)) return no('parse','Type the power with ^, for example 2.5 x 10^8.');e=+e;if(ab(e)>40) return no('parse','Check the power of 10.');}
  if(/\//.test(mt)){m=mt.split('/');if(!+m[1]) return no('parse','A fraction cannot have 0 on the bottom.');v=m[0]/m[1];}else v=+mt;
  v=cl(v*P10(e));
  if(u){m=u.replace(/\s/g,'').replace(/\.$/,'');u=UN[m]||UN[m.replace(/s$/,'')];
    if(!q.unit) return no('unit','Refractive index has no unit: type just the number.');
    if(!u) return no('parse','Write the unit as '+q.unit+', or leave it off.');}
  var res=mark(q,v,mt,e);
  if(u&&u!==q.unit){
    if(res.correct||res.kind==='form') return no('unit','The number is right, but check your unit: the answer is in '+q.unit+'.');
    var a=U[u],b=U[q.unit],w=q.A*b[0];
    if(a[1]===b[1]&&ab(v*a[0]-w)<=(q.rnd?.006:1e-6)*w) return no('unit','That is right in '+u+', but the question asks for '+q.unit+'.');
    if(res.kind!=='wrong') return res;
  }
  return res;
}
// typed digits: [significant figures, place of the last one, decimal places]
function digs(s,e){var m=s.match(/^(\d*)(?:\.(\d*))?$/);if(!m) return [9,-30,9];
  var i=m[1].replace(/^0+/,''),d=m[2]||'';if(d) return [(i+d).replace(/^0+/,'').length,e-d.length,d.length];var z=i.length-i.replace(/0+$/,'').length;return [i.length-z||1,e+z,0];}
function mark(q,v,mt,e){
  var A=q.A,d=digs(mt,e),tol=.5*P10(d[1])*(1+1e-9),fine=q.dp?d[2]>=1:d[0]>=3,want=q.dp?'1 decimal place':'3 significant figures';
  var std=()=>q.std&&!(+mt>=1&&+mt<10&&(e||A<10&&A>=1))?no('form','The value is right. Now write it in standard form: a number from 1 up to 10, then × a power of 10, such as 2.5 x 10^8.'):yes;
  if(ab(v-A)<=1e-10*A) return std();
  if(q.rnd){if(fine&&ab(v-A)<=tol) return std();
    if(!fine&&ab(v-A)<=.06*A&&!q.slips.some(y=>ab(v-y[0])<=1e-3*y[0])) return no('wrong','Nearly: give your answer to '+want+'.');}
  var hit=q.slips.filter(y=>ab(v-y[0])<=Math.max(1e-9*y[0],d[0]>=2?tol:0)).sort((x,y)=>ab(v-x[0])-ab(v-y[0]))[0];if(hit) return no('wrong',hit[1]);
  if(q.rnd&&ab(v-A)<.01*A) return no('wrong','Nearly: keep the full calculator value, then round to '+want+'.');
  if(q.std&&A>0&&v>0&&ab(Math.log10(v/A)-Math.round(Math.log10(v/A)))<.002) return no('wrong','The digits are right. Check the power of 10.');
  return no('wrong','Look again. '+q.hint);
}
// ── contexts ──
// graphs: [distance, time]
const GD=[[{n:'a wave on a rope at one moment',y:'cm',yd:['1','2','5'],x:'m',xd:['0.1','0.2','0.5'],m:'r',f:N_('0.5 2 2.5 4 5'),v:[1,12]},
  {n:'water waves in a ripple tank at one moment',y:'mm',yd:['0.5','1'],x:'cm',xd:['0.5','1'],m:'w',f:N_('4 5 8 10'),v:[.15,.45]},
  {n:'waves at sea at one moment',y:'m',yd:['0.2','0.5'],x:'m',xd:['5','10'],m:'w',f:['0.1','0.125','0.2'],v:[4,12]}],
 [{n:'how a cork on a pond moves as waves pass',y:'cm',yd:['0.5','1','2'],x:'s',xd:['0.1','0.2','0.5']},{n:'how one point on a rope moves as a wave passes',y:'cm',yd:['1','2','5'],x:'s',xd:['0.05','0.1','0.2']},
  {n:'how a loudspeaker cone moves as it makes a sound',y:'mm',yd:['0.1','0.2','0.5'],x:'s',xd:['0.001','0.002','0.005']},{n:'how a boat moves up and down on the waves',y:'m',yd:['0.2','0.5'],x:'s',xd:['1','2']}]];
// '1.5km' -> {s: '1.5', u: 'km'}; pick one of a list written as a string
const Q_=t=>{t=t.match(/^([\d.]+)(.*)$/);return g(t[1],t[2]);},pk=(r,t)=>r.pick(N_(t));
// f and T: [wave, drawing, periods, frequencies]
const CT=[['A sound wave','s','0.001s 0.002s 0.0025s 0.004s 0.005s 0.008s 2ms 4ms 5ms 8ms 10ms','50 80 100 125 200 250 400 500 800 1000'],['A wave on a rope','r','0.2s 0.25s 0.4s 0.5s 0.8s','0.5 2 2.5 4 5'],
  ['A wave at sea','w','4s 5s 8s 10s','0.1 0.125 0.2 0.25'],['A water wave in a ripple tank','w','0.04s 0.05s 0.1s 0.2s 0.125s','4 5 8 10 20 25']];
// v = fλ: [wave, drawing, unit of λ, frequencies : wavelengths]
const WF=[['A sound wave in air','s','m','85:4|100:3.4|170:2|200:1.7|340:1|400:0.85|425:0.8|500:0.68|680:0.5|850:0.4|1000:0.34|1700:0.2'],['A sound wave in water','s','m','300:5|500:3|600:2.5|750:2|1500:1|3000:0.5|6000:0.25'],
  ['A wave on a rope','r','m','2 2.5 3 4 5:0.4 0.5 0.6 0.8 1.2 1.5 2'],['A wave on a guitar string','r','m','110 150 200 250 300:0.6 0.8 1.2 1.3'],['A wave at sea','w','m','0.1:40 60 80 100 120 150|0.125:40 48 56 64 80 96|0.2:15 20 25 30 35|0.25:8 12 16 20 24'],
  ['A water wave in a ripple tank','w','cm','5:3 4|8:2 2.5 3 4|10:1.5 2 2.5 3 4|12:1.5 2 2.5 3|15:1.5 2 2.5 3|20:1.5 2']];
// λ = v ÷ f and f = v ÷ λ: [wave, drawn as, speed, unit, givens]
const AR=['A sound wave in air','s','340'],WA=['An ultrasound wave in water','s','1500'],RA=['A radio wave','e',CS],MI=['A microwave','e',CS];
const LQ=[[AR,'Hz','50 85 170 200 250 400 425 500 680 850'],[AR,'kHz','1 1.7 2 2.5 3.4 4 5 6.8 8.5 10 17'],[WA,'kHz','25 30 40 50 75 100 150 200 300 500'],[WA,'MHz','1 1.5 2 2.5 3 5 7.5 10'],[RA,'MHz','60 75 88 90 93.5 95 96 98.5 100 102 104 120 150 200'],[RA,'kHz','600 750 1000 1200 1500'],[MI,'GHz','2.4 2.5 5 5.8 6 10 12 15 20 24 30']];
const FQ=[[AR,'m','0.17 0.2 0.25 0.4 0.5 0.68 0.85 1.6 1.7 2 2.5'],[AR,'cm','2 2.5 3.4 4 5 6.8 8.5 10 17 20 25'],[WA,'mm','0.3 0.5 0.6 0.75 1 1.2 1.5 2 2.5 3 5 6 10'],[RA,'m','1.5 2 2.5 2.8 3 3.2 4 5 6 10 12 25 30 50'],[MI,'cm','1 1.5 2 2.5 3 4 5 6 7.5 10 12 12.5'],[MI,'mm','4 5 6 7.5 8']];
// echo scenes: [in air, distance question, what to find, time question]
const SC={sea:[0,t=>`A ship sends a pulse of sound down to the seabed. The echo returns after ${t}.`,'the depth of the water',d=>`A ship sends a pulse of sound down to the seabed, ${d} below.`],
  cliff:[1,t=>`A student claps and hears the echo from a cliff after ${t}.`,'the distance to the cliff',d=>`A student stands ${d} from a cliff and claps once.`],
  bat:[1,t=>`A bat sends out a pulse of ultrasound. The echo from a wall returns after ${t}.`,'the distance to the wall',d=>`A bat sends out a pulse of ultrasound towards a wall ${d} away.`]};
const MAT=[['water','1.33','2.26'],['ice','1.31','2.29'],['ethanol','1.36','2.21'],['olive oil','1.47','2.04'],['acrylic plastic','1.49','2.01'],['crown glass','1.52','1.97'],['flint glass','1.62','1.85'],['diamond','2.42','1.24']];
const EMV=N_('3m 10m 25m 200m 1.5km 250m|3cm 5mm 2cm 8mm 5cm 1.5cm|0.05mm 0.01mm 10µm 950nm 1500nm 850nm|450nm 480nm 530nm 580nm 620nm 650nm|50nm 100nm 200nm 250nm 300nm 350nm|0.05nm 0.1nm 0.5nm 1nm 2nm 5nm|0.001nm 0.002nm 0.005nm 0.004nm','|');
const NM=['A radio wave','A microwave','An infrared wave','','An ultraviolet wave','An X-ray','A gamma ray'];
const W_=(t,w,make)=>({t:''+t,w,make}),dec=(r,a,b)=>(r.int(a*10,b*10)/10).toFixed(1).replace('.0','');
function gr(r,k,t){var c=r.int(0,GD[t].length-1),D=GD[t][c],N=r.pick([10,10,12]),z={k,t,c,N,w:r.pick(N===10?[4,5,8]:[4,6,8]),a:r.pick([2,3,3,4]),p:r.int(0,2),xd:r.pick(D.xd),yd:r.pick(D.yd)};
  if(k==='vg'){z.f=g(r.pick(D.f),'Hz');var v=B0(z.f)*z.w*+z.xd*U[D.x][0];if(v<D.v[0]||v>D.v[1]) return null;}return z;}
const LU=v=>v>=.5?'m':v>=.01?'cm':'mm',FU=v=>v>=1e9?'GHz':v>=1e6?'MHz':v>=1e3?'kHz':'Hz';
const mat=(r,p)=>{if(r()<p) return r.pick(MAT);var n=(r.int(150,170)/100).toFixed(2);return [r.pick(['a glass block','a glass prism','a glass lens']),n,(3/+n).toFixed(2),1];};
const ANG='20 25 30 35 40 45 50 55 60 65 70';
const CAP=s=>s[0].toUpperCase()+s.slice(1),HL=h=>({n:CAP(h)+' light',hue:h}),v8=v=>v+' × 10⁸',X=(r,a,b,e)=>dec(r,a,b)+X10(e);
const vf=(k,LS)=>r=>{var x=r.pick(LS),q=g(pk(r,x[2]),x[1]),v=x[0][2],y=num(v)/B0(q);return {k,n:x[0][0],m:x[0][1],v,q,u:(k==='l'?LU:FU)(y)};};
const PT=[0,1,2,3,3,4,5,5],GE=(k,i,q,o,h)=>Object.assign({k,m:'e',n:NM[i],v:CS,q,u:k==='l'?'m':'Hz',o:o?{std:1}:null},h&&HL(h));
var levels={
  bronze:{label:'Bronze',templates:[
    W_(1,2,r=>gr(r,'A',r.int(0,1))),W_(1,2,r=>gr(r,'L',0)),W_(2,1.5,r=>gr(r,'T',1)),W_(2,1.5,r=>gr(r,'fg',1)),
    W_(2,1.5,r=>{var c=r.int(0,3);return {k:'fT',c,q:Q_(pk(r,CT[c][2]))};}),W_(2,1,r=>{var c=r.int(0,3);return {k:'Tf',c,q:g(pk(r,CT[c][3]),'Hz')};}),
    W_(3,3,r=>{var x=r.pick(WF),p=N_(r.pick(N_(x[3],'|')),':');return {k:'v',n:x[0],m:x[1],f:g(pk(r,p[0]),'Hz'),l:g(pk(r,p[1]),x[2])};}),
    W_(3,1.5,r=>gr(r,'vg',0))
  ]},
  silver:{label:'Silver',templates:[
    W_(3,3,vf('l',LQ)),W_(3,3,vf('f',FQ)),
    W_(4,1.5,r=>{var c=r.int(0,5),x=[['kHz','Hz',30],['GHz','Hz',20],['MHz','Hz',99]][c];return {k:'cv',q:x?g(dec(r,1,x[2]),x[0]):c===3?g(r.int(5,99)*10,'nm'):c===4?g(X(r,1.1,9.9,-7),'m'):g(X(r,1.1,9.9,r.int(7,8)),'Hz'),u:x?x[1]:['m','nm','MHz'][c-3]};}),
    W_(5,2.5,r=>{var s=pk(r,'sea sea cliff cliff bat');return {k:'ed',s,t:s==='sea'?g(dec(r,.2,6),'s'):s==='cliff'?g(dec(r,.3,2.5),'s'):g(r.int(4,30),'ms')};}),
    W_(5,1,r=>{var s=pk(r,'sea sea cliff bat');return {k:'et',s,d:String(s==='sea'?r.int(4,60)*75:s==='cliff'?r.int(3,20)*17:dec(r,1.7,5.1)),u:s==='bat'?'ms':'s'};}),
    W_(6,2,r=>({k:'em',q:Q_(pk(r,r.pick(EMV)))})),
    W_(6,1,r=>{var i=r.int(0,6);return {k:'gap',i,e:i%6?'':r.pick(i?['shortest wavelength','highest frequency']:['longest wavelength','lowest frequency'])};})
  ]},
  gold:{label:'Gold',templates:[
    W_(3,2,r=>{var i=r.pick(PT),q=g(X(r,i===3?4.4:1,i===3?7.4:9.9,[7,r.int(9,10),13,14,15,r.int(17,18)][i]),'Hz'),l=C0/B0(q)*1e9,h=i===3&&HUE[[620,590,570,495,450,400].findIndex(e=>l>e)];return GE('l',i,q,i>1,h&&h[0]);}),
    W_(3,2,r=>{var i=r.pick(PT),h=r.pick(HUE);return GE('f',i,[()=>g(dec(r,1.5,95),'m'),()=>g(dec(r,1.1,9.5),'cm'),()=>g(dec(r,1.1,50),'µm'),()=>g(r.pick(h[1]),'nm'),()=>g(r.int(5,38)*10,'nm'),()=>g(pk(r,'0.05 0.07 0.12 0.15 0.2 0.25 0.4 0.6 0.8 1.2 1.5 2.4'),'nm')][i](),1,i===3&&h[0]);}),
    W_(6,1.5,r=>{var i=r.int(0,6),e=[7,10,12,14,15,17,20][i];return {k:'ef',q:g(X(r,i===3?4.5:1.1,i===3?7.3:i?9.8:2.9,e+(i%4===1||i===3?0:i===4?0:r.int(0,1))),'Hz')};}),
    W_(7,2,r=>{var c=r(),h=r.pick(HUE),m=r.pick(MAT),v;if(c<.6) return {k:'md',n:`A beam of ${h[0]} light has`,a:'air',b:m[0],l1:g(r.pick(h[1]),'nm'),v1:CS,v2:v8(m[2]),hue:h[0]};
      if(c<.75) return {k:'md',n:'A sound wave has',a:'air',b:'water',l1:g(pk(r,'0.2 0.25 0.34 0.4 0.5 0.68 0.8 1.2 1.7'),'m'),v1:'340',v2:'1500',m:'s'};
      v=N_(pk(r,'0.3:0.2 0.4:0.25 0.36:0.24 0.32:0.2 0.25:0.2'),':');return {k:'md',pl:1,n:'Water waves have',a:'deep water',b:'shallow water',l1:g(pk(r,'2 2.4 3 4 4.5 5 6'),'cm'),v1:v[0],v2:v[1],m:'w'};}),
    W_(8,1,r=>{var m=mat(r,.5);return {k:'nv',a:m[0],v:v8(m[2])};}),W_(8,1,r=>{var m=mat(r,.5);return {k:'vn',a:m[0],n:m[1]};}),
    W_(8,1.5,r=>{var m=mat(r,.5),i=pk(r,ANG);return {k:'sn',a:m[0],i,r:asD(sinD(+i)/+m[1]).toFixed(1),w:m[3]?0:m[1]};}),W_(8,1.5,r=>{var m=mat(r,.6);return {k:'sr',a:m[0],n:m[1],i:pk(r,ANG)};}),
    W_(9,.8,r=>{var m=mat(r,.5);return {k:'ca',a:m[0],n:m[1]};}),W_(9,.7,r=>{var m=mat(r,.4);return {k:'cn',a:m[0],c:asD(1/+m[1]).toFixed(1),w:m[3]?0:m[1]};})
  ]}
};
L.register({
  id:'waves',
  title:'Wave calculations',
  equation:true,
  tip:'Units are optional: <kbd>0.25</kbd> or <kbd>0.25 m</kbd>. Type standard form as <kbd>3 x 10^8</kbd> or <kbd>3e8</kbd>. Where a question asks for 3 significant figures, give at least 3.',
  instruction:{bronze:'Amplitude: rest line to crest. Wavelength λ and period T: one crest to the next. f = 1 ÷ T and v = f × λ, with T in seconds and λ in metres.',
    silver:'λ = v ÷ f and f = v ÷ λ: change kHz, MHz, GHz, cm, mm and nm first. An echo travels there and back: distance = speed × time ÷ 2.',
    gold:'A new medium changes the speed and wavelength, never the frequency. n = c ÷ v and n = sin i ÷ sin r; sin C = 1 ÷ n (all Extended). Set your calculator to degrees.'},
  topics:[['Wave graphs','Amplitude: rest line to crest. Wavelength: crest to crest.'],['Period and frequency','f = 1 ÷ T, with T in seconds.'],['The wave equation',{bronze:'v = f × λ.',silver:'λ = v ÷ f and f = v ÷ λ.',gold:'c = 3.00 × 10⁸ m/s. λ = c ÷ f and f = c ÷ λ.'}],['Units','Each step of the ladder is × 1000.'],['Echoes','There and back: distance = speed × time ÷ 2.'],['Electromagnetic spectrum','Long waves have a low frequency.'],['A new medium','The frequency stays the same.'],['Refractive index','n = c ÷ v = sin i ÷ sin r.'],['Critical angle','sin C = 1 ÷ n.']].map(x=>({name:x[0],line:x[1]})),
  levels,
  make:(z,level)=>z&&make(z,level)
});
})();
