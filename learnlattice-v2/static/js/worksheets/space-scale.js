/* Skill (Physics · Space, Grades 6–9): scale and distance in space (subject: science, Earth and space shelf).
 Bronze scale models (a planet's model size, a solar system on a football pitch or in a classroom), reading a scale bar,
 how many times bigger or further; silver astronomical units, light-travel time, light-years to km in standard form,
 spacecraft speed = distance ÷ time; gold parsecs and light-years, comparing star and galaxy distances, orders of
 magnitude, the error from rounding, how long a probe would take to reach a star. Planet data: NASA Planetary Fact
 Sheet. Answers are rounded by code to the precision the question states (decimal places or significant figures); the
 checker asks for that rounding and for standard form where the question does. Every sheet carries a data table
 (sheet.intro). Worked solutions: data → formula → substitute → round. Tests: tests/worksheets-space-scale.test.js */
(()=>{
'use strict';
var L=typeof module!=='undefined'&&module.exports?require('./engine.js'):window.LLWS;
const SUP='⁰¹²³⁴⁵⁶⁷⁸⁹',sup=n=>String(n).replace('-','⁻').replace(/\d/g,d=>SUP[d]),P10=n=>Math.pow(10,n),lg=v=>Math.floor(Math.log10(v)+1e-12);
// 12 756 and 1 391 400 (no-break spaces); four-digit numbers stay 4879
const grp=s=>{s=String(s);var p=s.split('.');if(p[0].length>4)p[0]=p[0].replace(/\B(?=(\d{3})+$)/g,' ');return p.join('.');};
const toH=t=>String(t).replace(/10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g,(a,b)=>'10<sup>'+b.replace(/./g,c=>c==='⁻'?'−':SUP.indexOf(c))+'</sup>');
// round v to {sf} or {dp}: {v, t}; null on a near-tie or when rounding adds a digit (loose: never null)
function rd(v,p,loose){
  if(!(v>0)) return null;
  var d=p.dp!=null?p.dp:p.sf-1-lg(v),x=v*P10(d),k=Math.round(x),f=x-Math.floor(x);
  if(!loose&&(Math.abs(f-.5)<1e-6||p.sf&&String(k).length>p.sf)) return null;
  var t=d>0?(k/P10(d)).toFixed(d):String(k*P10(-d));
  return {v:+t,t:grp(t)};
}
// standard form to n s.f.: {v, t: '4.01 × 10¹³'}
function sf(v,n,loose){var e=lg(v),m=rd(v/P10(e),{sf:n},loose);if(!m||m.v>=10) return null;return {v:m.v*P10(e),t:m.t+' × 10'+sup(e),std:1};}
// a calculator reading for the steps: 5 s.f., … when not exact
function show(v){
  var a=Math.abs(v),c=+v.toPrecision(a<1?4:5),s;
  if(a>=1e6||a<1e-3){var e=lg(a),m=+(v/P10(e)).toPrecision(5);s=m+' × 10'+sup(e);}else s=grp(String(c));
  return s+(Math.abs(c-v)>1e-9*a?'…':'');
}
const PW={sf:n=>`${n} significant figure${n>1?'s':''}`,dp:n=>n?`${n} decimal place${n>1?'s':''}`:'the nearest whole number'},pw=p=>p.dp!=null?PW.dp(p.dp):PW.sf(p.sf);
// NASA Planetary Fact Sheet: diameter (km), distance from the Sun (million km); Moon and Sun diameters
const PL={Mercury:[4879,'57.9'],Venus:[12104,'108.2'],Earth:[12756,'149.6'],Mars:[6792,'228.0'],Jupiter:[142984,'778.5'],Saturn:[120536,'1432.0'],Uranus:[51118,'2867.0'],Neptune:[49528,'4515.0']};
const DI={Moon:3475,Sun:1391400},PN=Object.keys(PL);PN.forEach(p=>DI[p]=PL[p][0]);
const nm=b=>b==='Sun'||b==='Moon'?'the '+b:b,cap=s=>s[0].toUpperCase()+s.slice(1),dis=p=>+PL[p][1];
const AU=1.496e8,C=3e5,LY=9.46e12,PC=3.26,YR=3.16e7,DAY=86400;
const STAR=[['Proxima Centauri','4.24'],['Barnard’s Star','5.96'],['Sirius','8.60'],['Vega','25.0'],['Arcturus','36.7'],['Aldebaran','65.3']];
const FAR=[['the centre of the Milky Way',2.7e4],['the Large Magellanic Cloud',1.6e5],['the Andromeda Galaxy',2.5e6]];
// distances in km for orders of magnitude: [what, mantissa, power]
const OBJ=[['the diameter of the Earth','1.276',4],['the distance from the Earth to the Moon','3.844',5],['the diameter of the Sun','1.391',6],['the distance from the Sun to the Earth','1.496',8],
  ['the distance from the Sun to Neptune','4.515',9],['the distance to Proxima Centauri','4.01',13],['the distance to the centre of the Milky Way','2.6',17],['the distance to the Andromeda Galaxy','2.4',19]];
const PROBE=[['Voyager 1',17],['Voyager 2',15],['New Horizons',14]];
// ── pictures (decorative: every number is in the words) ──
const cls=b=>'sp-b sp-'+b.toLowerCase(),svg=(w,h,s)=>`<svg class="sp-svg" viewBox="0 0 ${w} ${h}" width="${w}" aria-hidden="true">${s}</svg>`;
const ball=(b,x,y,r)=>`<circle class="${cls(b)}" cx="${x}" cy="${y}" r="${Math.max(r,1.2).toFixed(1)}"/>`;
function pair(a,b){var ra=34,rb=34*DI[b]/DI[a];return svg(ra*2+rb*2+30,ra*2+4,ball(a,ra+2,ra+2,ra)+ball(b,ra*2+18+Math.max(rb,1.2),ra+2,rb)+(rb<4?`<circle class="sp-ring" cx="${(ra*2+18+Math.max(rb,1.2)).toFixed(1)}" cy="${ra+2}" r="7"/>`:''));}
const strip=(a,b,lab)=>svg(260,40,`<line class="sp-dash" x1="22" y1="20" x2="232" y2="20"/>${ball(a,14,20,11)}${ball(b,240,20,7)}<text class="sp-lab" x="127" y="14">${lab}</text>`);
function bar(Lc,X,m,what){var k=22,w=Math.max(Lc,m)*k+40,o='',i;
  for(i=0;i<Lc;i++) o+=`<rect class="sp-bar${i%2?' sp-bar2':''}" x="${10+i*k}" y="8" width="${k}" height="7"/>`;
  o+=`<text class="sp-lab" x="10" y="27">0</text><text class="sp-lab" x="${10+Lc*k}" y="27">${grp(X)} km</text>`+
    `<line class="sp-meas" x1="10" y1="42" x2="${(10+m*k).toFixed(1)}" y2="42"/><circle class="sp-end" cx="10" cy="42" r="3"/><circle class="sp-end" cx="${(10+m*k).toFixed(1)}" cy="42" r="3"/>`+
    `<text class="sp-lab sp-lab2" x="${(10+m*k/2).toFixed(1)}" y="57">${what}: ${m} cm</text>`;
  return svg(w,62,o);}
const ray=b=>svg(260,40,`${ball('Sun',14,20,13)}<line class="sp-ray" x1="30" y1="20" x2="230" y2="20"/>${ball(b,242,20,7)}<text class="sp-lab" x="130" y="13">light, 3.00 × 10⁵ km/s</text>`);
// ── one question ──
const R=(c,lab,h)=>({k:'sp',html:`<span class="sp-row sp-r${c}"><span class="sp-chip">${lab}</span><span class="ws-m sp-line">${toH(h)}</span></span>`});
// x: question text, A: {v,t,std}, u: unit, p: precision, st: steps, al: [[value, hint]], hint, pic
function Q(k,x,A,u,p,st,al,hint,pic){
  if(!A) return null;
  var at=A.t+(u==='times'?' times':u==='%'?'%':u?' '+u:'');
  st.push(R('a','answer',`<b>${at}</b>`));
  var q={k,text:x,A:{v:A.v,u:u==='times'?'':u,p,std:!!A.std},answer:A.v,unit:u,answerText:at,steps:st,alt:al||[],hint,unitGuard:true,equation:true,
    html:`<span class="sp-q">${pic?`<span class="sp-pic">${pic}</span>`:''}<span class="ws-m">${toH(x)}</span></span>`,answerHtml:`<span class="ws-m sp-a">${toH(at)}</span>`};
  q.check=s=>check(q,s);
  return q;
}
const DP1={dp:1},S3={sf:3},S2={sf:2},roundRow=(v,p,A)=>R('r','round',`${show(v)} → ${A&&A.t} (${A&&A.std?'standard form, ':''}${pw(p)})`);
const G3=' Give your answer to 3 significant figures.',GS=n=>` Give your answer in standard form to ${n} significant figures.`,G1=' Give your answer to 1 decimal place.';
// ── bronze ──
function md(r){ // a planet's model size
  var b=r.pick(PN.concat(['Moon','Sun'])),D=DI[b],s=r.pick(b==='Sun'?[10000,20000,50000]:[1000,2000,5000]),v=D/s,A=rd(v,DP1),N=nm(b);
  if(!A||A.v<1||A.v>150) return null;
  return Q('md',`In a scale model, 1 cm stands for ${grp(s)} km. ${cap(N)}’s real diameter is ${grp(D)} km. How wide is the model of ${N}?`+G1,A,'cm',DP1,
    [R('f','scale',`1 cm stands for ${grp(s)} km, so divide the real size by ${grp(s)}`),R('n','divide',`${grp(D)} ÷ ${grp(s)} = ${show(v)} cm`),roundRow(v,DP1,A)],
    [[D*s,'Divide the real size by the scale: the model is far smaller than the real thing.']],`Model size = real size ÷ ${grp(s)}.`,svg(20,20,ball(b,10,10,9)));
}
function mp(r){ // a model solar system on a pitch or in a classroom
  var pitch=r()<0.6,b=r.pick(pitch?PN:PN.slice(0,4)),d=dis(b),N=r.pick(pitch?[10,20,25,50]:[1,2,4,5]),v=d/N,A=rd(v,DP1),u=pitch?'m':'cm';
  if(!A||A.v<1||A.v>(pitch?100:250)) return null;
  var x=(pitch?`A class lays out a model solar system on a 100 m football pitch, with the Sun at one end. In the model, 1 m stands for ${N} million km.`:
    `A class builds a model solar system across the classroom. In the model, 1 cm stands for ${N} million km.`)+` ${b} is ${PL[b][1]} million km from the Sun. How far from the model Sun should ${b} go?`+G1;
  return Q('mp',x,A,u,DP1,[R('f','scale',`1 ${u} stands for ${N} million km, so divide by ${N}`),R('n','divide',`${PL[b][1]} ÷ ${N} = ${show(v)} ${u}`),roundRow(v,DP1,A)],
    [[d*N,`Divide the real distance by ${N}: each ${u} of the model stands for ${N} million km.`]],`Model distance = real distance ÷ ${N}.`,strip('Sun',b,`? ${u}`));
}
const BARS=[[1,1000],[2,5000],[1,5000],[2,10000],[1,10000],[4,100000],[2,50000],[5,100000],[1,50000],[4,200000],[5,500000],[2,200000]];
const BCTX=[['the Earth and the Moon',384400,'are','apart','distance'],['Jupiter',142984,'is','wide','diameter'],['Saturn (without its rings)',120536,'is','wide','diameter'],['the Sun',1391400,'is','wide','diameter'],
  ['the Earth',12756,'is','wide','diameter'],['Uranus',51118,'is','wide','diameter'],['Neptune',49528,'is','wide','diameter'],['Mars',6792,'is','wide','diameter']];
function sb(r){ // reading a scale bar
  var c=r.pick(BCTX),o=BARS.filter(b=>{var m=c[1]/(b[1]/b[0]);return m>=2&&m<=14;});if(!o.length) return null;
  var b=r.pick(o),Lc=b[0],X=b[1],f=X/Lc,m10=Math.round(c[1]/f*10),m=(m10/10).toFixed(1),v=m10*f/10,A={v,t:grp(v)};
  var st=[R('f','1 cm',Lc>1?`${Lc} cm stands for ${grp(X)} km, so 1 cm stands for ${grp(X)} ÷ ${Lc} = ${grp(f)} km`:`1 cm stands for ${grp(X)} km`),R('n','multiply',`${m} × ${grp(f)} = ${grp(v)} km`)];
  return Q('sb',`On a diagram, a scale bar shows that ${Lc} cm stands for ${grp(X)} km. On the diagram, ${c[0]} ${c[2]} ${m} cm ${c[3]}. Use the scale bar to find the real ${c[4]} in km.`,A,'km',{dp:0},st,
    Lc>1?[[+m*X,`The bar is ${Lc} cm long, so 1 cm stands for ${grp(X)} ÷ ${Lc} = ${grp(f)} km.`]]:[],`Find what 1 cm stands for, then multiply by ${m}.`,bar(Lc,X,+m,c[4]==='distance'?'Earth to Moon':'width'));
}
function rt(r){ // how many times bigger or further
  var dist=r()<0.4,a,b,va,vb,x;
  if(dist){a=r.pick(PN.slice(1));b=r.pick(PN.slice(0,PN.indexOf(a)));va=dis(a);vb=dis(b);
    x=`${a} is ${PL[a][1]} million km from the Sun and ${b} is ${PL[b][1]} million km from the Sun. How many times further from the Sun is ${a} than ${b}?`+G1;}
  else{var all=PN.concat(['Moon','Sun']);a=r.pick(all);b=r.pick(all);va=DI[a];vb=DI[b];
    x=`${cap(nm(a))}’s diameter is ${grp(va)} km and ${nm(b)}’s diameter is ${grp(vb)} km. How many times wider is ${nm(a)} than ${nm(b)}?`+G1;}
  var v=va/vb,A=rd(v,DP1);if(!A||v<1.3||v>300) return null;
  return Q('rt',x,A,'times',DP1,[R('f','compare','how many times = bigger ÷ smaller'),R('n','divide',`${dist?PL[a][1]:grp(va)} ÷ ${dist?PL[b][1]:grp(vb)} = ${show(v)}`),roundRow(v,DP1,A)],
    [[vb/va,'Divide the bigger number by the smaller one.'],[va-vb,'“How many times” means divide, not subtract.']],'Divide the bigger value by the smaller one.',dist?strip('Sun',a,'how many times?'):v<=60?pair(a,b):'');
}
// ── silver ──
const mk=p=>`${PL[p][1]} million km = ${show(dis(p)*1e6)} km`;
function au(r){
  var p=r.pick(PN.filter(x=>x!=='Earth')),d=dis(p)*1e6,st;
  if(r()<0.5){var v=d/AU,A=rd(v,S3);st=[R('c','convert',mk(p)),R('f','formula','distance in AU = distance in km ÷ 1.496 × 10⁸'),R('n','substitute',`${show(d)} ÷ 1.496 × 10⁸ = ${show(v)} AU`),roundRow(v,S3,A)];
    return Q('au',`${p} is ${PL[p][1]} million km from the Sun. Using 1 AU = 1.496 × 10⁸ km, how far is this in AU?`+G3,A,'AU',S3,st,
      [[d*AU,'Divide by 1.496 × 10⁸: an AU is far bigger than a km, so there are far fewer of them.'],[dis(p)/AU,'Write the million km as a full number of km first: 1 million = 10⁶.']],'Distance in AU = distance in km ÷ 1.496 × 10⁸.');}
  var X=rd(dis(p)/149.6,S3);if(!X) return null;var w=X.v*AU,B=sf(w,3);
  st=[R('f','formula','distance in km = distance in AU × 1.496 × 10⁸'),R('n','substitute',`${X.t} × 1.496 × 10⁸ = ${show(w)} km`),roundRow(w,S3,B)];
  return Q('auk',`${p} is ${X.t} AU from the Sun. Using 1 AU = 1.496 × 10⁸ km, how far is this in km?`+GS(3),B,'km',S3,st,
    [[X.v/AU,'Multiply by 1.496 × 10⁸: each AU is 1.496 × 10⁸ km.']],'Distance in km = distance in AU × 1.496 × 10⁸.');
}
function lt(r){ // light-travel time
  var c=r.int(0,9),d,u,txt,to,pic,dm;
  if(c===0){d=384400;u='s';txt=`A laser pulse is fired from the Earth at a mirror on the Moon, 384 400 km away. Light travels at 3.00 × 10⁵ km/s. How long does the pulse take to reach the Moon? Give your answer in seconds to 3 significant figures.`;pic=ray('Moon').replace(ball('Sun',14,20,13),ball('Earth',14,20,10));}
  else if(c<3){var m=r.int(55,400);d=m*1e6;dm=m;u='min';txt=`A radio signal travels at the speed of light, 3.00 × 10⁵ km/s. Mars is ${m} million km from the Earth. How long does a signal from the Earth take to reach a rover on Mars? Give your answer in minutes to 3 significant figures.`;pic=ray('Mars').replace(ball('Sun',14,20,13),ball('Earth',14,20,10));}
  else{to=r.pick(PN);d=dis(to)*1e6;dm=PL[to][1];u=PN.indexOf(to)>5?'h':'min';txt=`Light travels at 3.00 × 10⁵ km/s. ${to} is ${PL[to][1]} million km from the Sun. How long does light from the Sun take to reach ${to}? Give your answer in ${u==='h'?'hours':'minutes'} to 3 significant figures.`;pic=ray(to);}
  var s=d/C,k=u==='s'?1:u==='min'?60:3600,v=s/k,A=rd(v,S3);
  var st=[R('f','formula','time = distance ÷ speed')];
  if(d>=1e6) st.push(R('c','convert',`${dm} million km = ${show(d)} km`));
  st.push(R('n','substitute',`time = ${show(d)} ÷ 3.00 × 10⁵ = ${show(s)} s`));
  if(k>1) st.push(R('c','convert',`${show(s)} s ÷ ${k} = ${show(v)} ${u}`));
  st.push(roundRow(v,S3,A));
  var al=[[s/1e6,'Write the million km as a full number of km first: 1 million = 10⁶.']];
  if(k>1) al.push([s,`That is the time in seconds. Divide by ${k} to get ${u==='h'?'hours':'minutes'}.`]);
  if(k===3600) al.push([s/60,'That is the time in minutes. Divide by 60 again to get hours.']);
  return Q('lt',txt,A,u,S3,st,al,'Time = distance ÷ speed, with the distance in km and the speed in km/s.',pic);
}
function lk(r){ // light-years and km
  if(r()<0.5){var S=r.pick(STAR),v=+S[1]*LY,A=sf(v,3);
    return Q('lk',`${S[0]} is ${S[1]} light-years away. 1 light-year = 9.46 × 10¹² km. How far away is ${S[0]} in km?`+GS(3),A,'km',S3,
      [R('f','formula','distance in km = light-years × 9.46 × 10¹²'),R('n','substitute',`${S[1]} × 9.46 × 10¹² = ${show(v)} km`),roundRow(v,S3,A)],
      [[+S[1]/LY,'Multiply by 9.46 × 10¹²: every light-year is 9.46 × 10¹² km.']],'Multiply the light-years by 9.46 × 10¹².');}
  var mt=(r.int(100,999)/100).toFixed(2),e=r.int(13,15),w=+mt*P10(e),y=w/LY,B=rd(y,S3);
  return Q('kl',`A star is ${mt} × 10${sup(e)} km from the Earth. 1 light-year = 9.46 × 10¹² km. How far is this in light-years?`+G3,B,'ly',S3,
    [R('f','formula','light-years = distance in km ÷ 9.46 × 10¹²'),R('n','substitute',`${mt} × 10${sup(e)} ÷ 9.46 × 10¹² = ${show(y)} ly`),roundRow(y,S3,B)],
    [[w*LY,'Divide by 9.46 × 10¹²: a light-year is a huge number of km.']],'Divide the km by 9.46 × 10¹².');
}
function sc(r){ // spacecraft: speed = distance ÷ time
  var c=r.int(0,3),x,A,v,u,st;
  if(c===0){var T=r.int(60,100);v=384400/T;u='km/h';A=rd(v,S3);
    x=`A spacecraft travels 384 400 km from the Earth to the Moon in ${T} hours. Work out its average speed in km/h.`+G3;
    st=[R('f','formula','speed = distance ÷ time'),R('n','substitute',`384 400 ÷ ${T} = ${show(v)} km/h`),roundRow(v,S3,A)];
    return Q('sv',x,A,u,S3,st,[[T/384400,'Speed = distance ÷ time: the distance goes first.']],'Speed = distance ÷ time.');}
  if(c===1){var mt=(r.int(10,99)/10).toFixed(1),n=r.int(10,90)*10,d=+mt*1e8,s=n*DAY;v=d/s;u='km/s';A=rd(v,S3);if(v<5||v>60) return null;
    x=`A space probe travels ${mt} × 10⁸ km in ${n} days. Work out its average speed in km/s.`+G3;
    st=[R('f','formula','speed = distance ÷ time, with the time in seconds'),R('c','convert',`${n} days × 86 400 = ${show(s)} s`),R('n','substitute',`${mt} × 10⁸ ÷ ${show(s)} = ${show(v)} km/s`),roundRow(v,S3,A)];
    return Q('sv',x,A,u,S3,st,[[d/n,'That is km per day. Change the days into seconds first (× 86 400).'],[d/(n*24),'That is km per hour. Change the days into seconds (× 86 400).']],'Change the days into seconds, then speed = distance ÷ time.');}
  if(c===2){var w=r.int(12,40),m2=(r.int(10,99)/10).toFixed(1),d2=+m2*1e8,s2=d2/w;v=s2/DAY;u='days';A=rd(v,S3);if(v<20||v>3000) return null;
    x=`A space probe travels at ${w} km/s. How long does it take to travel ${m2} × 10⁸ km? Give your answer in days to 3 significant figures.`;
    st=[R('f','formula','time = distance ÷ speed'),R('n','substitute',`${m2} × 10⁸ ÷ ${w} = ${show(s2)} s`),R('c','convert',`${show(s2)} s ÷ 86 400 = ${show(v)} days`),roundRow(v,S3,A)];
    return Q('st',x,A,u,S3,st,[[s2,'That is the time in seconds. Divide by 86 400 (seconds in a day) to get days.'],[d2*w/DAY,'Time = distance ÷ speed: divide, do not multiply.']],'Time = distance ÷ speed, then seconds into days.');}
  var iss=r()<0.25,sp=iss?'7.66':(r.int(30,78)/10).toFixed(1),t=iss?92:r.int(10,120),s3=t*60;v=+sp*s3;u='km';A=rd(v,S3);
  x=iss?'The International Space Station moves at about 7.66 km/s, and one orbit takes about 92 minutes. How far does it travel in one orbit? Give your answer in km to 3 significant figures.':
    `A satellite moves at ${sp} km/s. How far does it travel in ${t} minutes? Give your answer in km to 3 significant figures.`;
  st=[R('f','formula','distance = speed × time, with the time in seconds'),R('c','convert',`${t} minutes × 60 = ${grp(s3)} s`),R('n','substitute',`${sp} × ${grp(s3)} = ${show(v)} km`),roundRow(v,S3,A)];
  return Q('sd',x,A,u,S3,st,[[+sp*t,'The speed is per second, so change the minutes into seconds first (× 60).']],'Distance = speed × time, with the time in seconds.');
}
// ── gold ──
const r3=r=>{var e=r.int(0,2);return (r.int(100,999)/100*P10(e)).toFixed(2-e);};
function pc(r){
  var c=r.int(0,3),X,v,A,st;
  if(c===0){X=r3(r);v=+X*PC;A=rd(v,S3);st=[R('f','formula','light-years = parsecs × 3.26'),R('n','substitute',`${X} × 3.26 = ${show(v)} ly`),roundRow(v,S3,A)];
    return Q('pl',`A star is ${X} parsecs (pc) away. 1 pc = 3.26 light-years. How far is this in light-years?`+G3,A,'ly',S3,st,[[+X/PC,'A parsec is longer than a light-year, so the number of light-years is bigger: multiply by 3.26.']],'Multiply the parsecs by 3.26.');}
  if(c===1){var S=r.pick(STAR);v=+S[1]/PC;A=rd(v,S3);st=[R('f','formula','parsecs = light-years ÷ 3.26'),R('n','substitute',`${S[1]} ÷ 3.26 = ${show(v)} pc`),roundRow(v,S3,A)];
    return Q('lp',`${S[0]} is ${S[1]} light-years away. 1 pc = 3.26 light-years. How far is this in parsecs?`+G3,A,'pc',S3,st,[[+S[1]*PC,'A parsec is longer than a light-year, so there are fewer parsecs: divide by 3.26.']],'Divide the light-years by 3.26.');}
  if(c===2){X=r3(r);var y=+X*PC;v=y*LY;A=sf(v,3);
    st=[R('c','pc → ly',`${X} × 3.26 = ${show(y)} ly`),R('c','ly → km',`${show(y)} × 9.46 × 10¹² = ${show(v)} km`),roundRow(v,S3,A)];
    return Q('pk',`A star cluster is ${X} pc away. 1 pc = 3.26 light-years and 1 light-year = 9.46 × 10¹² km. How far is this in km?`+GS(3),A,'km',S3,st,
      [[+X*LY,'Change the parsecs into light-years first (× 3.26), then into km.']],'Parsecs × 3.26 gives light-years; light-years × 9.46 × 10¹² gives km.');}
  X=r3(r);v=+X*PC;A=rd(v,S3);
  st=[R('f','light-year','a light-year is the distance light travels in one year'),R('n','pc → ly',`${X} × 3.26 = ${show(v)} ly, so the light took ${show(v)} years`),roundRow(v,S3,A)];
  return Q('py',`A star is ${X} pc away (1 pc = 3.26 light-years). For how many years has the light we see tonight been travelling?`+G3,A,'years',S3,st,
    [[+X,'Light travels one light-year in one year, so change the parsecs into light-years first (× 3.26).']],'Change parsecs into light-years: a light-year takes light one year.');
}
function cm(r){ // comparing distances
  if(r()<0.5){var S=r.pick(STAR),X=r3(r),y=+X*PC,v=y/+S[1],A=rd(v,S3);if(!A||v<1.2) return null;
    return Q('cp',`${S[0]} is ${S[1]} light-years away. Another star is ${X} pc away (1 pc = 3.26 light-years). How many times further away is the other star?`+G3,A,'times',S3,
      [R('c','same unit',`${X} pc × 3.26 = ${show(y)} ly`),R('n','divide',`${show(y)} ÷ ${S[1]} = ${show(v)}`),roundRow(v,S3,A)],
      [[+X/+S[1],'Put both distances in the same unit first: change the parsecs into light-years (× 3.26).'],[+S[1]/y,'Divide the bigger distance by the smaller one.']],'Change both into light-years, then divide the bigger by the smaller.');}
  var F=r.pick(FAR),S2v=r.pick(STAR),F1=sf(F[1],2),v2=F[1]/+S2v[1],B=sf(v2,2);
  return Q('cg',`${cap(F[0])} is about ${F1.t} light-years away. ${S2v[0]} is ${S2v[1]} light-years away. How many times further away is ${F[0]}?`+GS(2),B,'times',S2,
    [R('f','compare','how many times = bigger distance ÷ smaller distance'),R('n','divide',`${F1.t} ÷ ${S2v[1]} = ${show(v2)}`),roundRow(v2,S2,B)],
    [[+S2v[1]/F[1],'Divide the bigger distance by the smaller one.']],'Divide the bigger distance by the smaller one.');
}
function om(r){ // orders of magnitude
  var i=r.int(0,OBJ.length-1),j=r.int(0,OBJ.length-1),a=OBJ[i],b=OBJ[j];if(a[2]-b[2]<2) return null;
  var ma=+a[1],mb=+b[1],m=ma/mb,e=a[2]-b[2]+(m<1?-1:0),mm=m<1?m*10:m;if(mm<1.05||mm>9.5) return null;
  var A={v:e,t:String(e)};
  return Q('om',`${cap(a[0])} is ${a[1]} × 10${sup(a[2])} km. ${cap(b[0])} is ${b[1]} × 10${sup(b[2])} km. Divide the first distance by the second and write the result in standard form. How many orders of magnitude larger is the first distance (the power of 10)?`,A,'',{dp:0},
    [R('f','divide','divide the numbers, subtract the powers of 10'),R('n','calculate',`${a[1]} ÷ ${b[1]} = ${show(m)}, and 10${sup(a[2])} ÷ 10${sup(b[2])} = 10${sup(a[2]-b[2])}`),
      R('c','standard form',m<1?`${show(m)} × 10${sup(a[2]-b[2])} = ${show(mm)} × 10${sup(e)} (the first number must be at least 1)`:`${show(m)} × 10${sup(e)}`),R('r','order',`the power of 10 is ${e}`)],
    m<1?[[e+1,`${a[1]} ÷ ${b[1]} is less than 1, so the result is below 10${sup(e+1)}. Write it in standard form: ${show(mm)} × 10${sup(e)}.`]]:[[a[2]+b[2],'Dividing means subtracting the powers of 10, not adding them.']],'Divide, write the answer as A × 10ⁿ with A between 1 and 10, and give n.');
}
const ERRC=[['1 AU','1.496 × 10⁸ km',1.496e8,'1.5 × 10⁸ km',1.5e8],['1 light-year','9.46 × 10¹² km',9.46e12,'1 × 10¹³ km',1e13],['The speed of light','2.998 × 10⁵ km/s',2.998e5,'3 × 10⁵ km/s',3e5],['1 parsec','3.26 light-years',3.26,'3 light-years',3]];
function er(r){
  var c=r.int(0,5),T,Rn,lab,tt,rt2;
  if(c<2){var e=ERRC[r.int(0,3)];lab=e[0];tt=e[1];T=e[2];rt2=e[3];Rn=e[4];}
  else if(c<4){var p=r.pick(PN),dia=r()<0.5,n=r.int(1,2);T=dia?DI[p]:dis(p)*1e6;var B=sf(T,n);if(!B||B.v===T) return null;Rn=B.v;
    lab=dia?`${p}’s diameter`:`${p}’s distance from the Sun`;tt=dia?grp(T)+' km':`${PL[p][1]} million km`;rt2=B.t+' km';}
  if(c<4){var v=Math.abs(Rn-T)/T*100,A=rd(v,S2);
    return Q('ep',`${lab} is ${tt}. A student rounds it to ${rt2}. Work out the percentage error, to 2 significant figures.`,A,'%',S2,
      [R('f','formula','percentage error = (rounded − true) ÷ true × 100, ignoring the sign'),R('n','substitute',`${show(Math.abs(Rn-T))} ÷ ${show(T)} × 100 = ${show(v)}%`),roundRow(v,S2,A)],
      [[Math.abs(Rn-T)/Rn*100,'Divide by the true value, not the rounded one.'],[v/100,'Multiply by 100 to make it a percentage.']],'Percentage error = difference ÷ true value × 100.');}
  if(c===4){var S=r.pick(STAR),k1=+S[1]*LY,k2=+S[1]*1e13,d=k2-k1,D=sf(d,3);
    return Q('ec',`${S[0]} is ${S[1]} light-years away. A student uses 1 light-year ≈ 1 × 10¹³ km instead of 9.46 × 10¹² km. By how many km is the student’s distance too large?`+GS(3),D,'km',S3,
      [R('n','true',`${S[1]} × 9.46 × 10¹² = ${show(k1)} km`),R('n','rounded',`${S[1]} × 1 × 10¹³ = ${show(k2)} km`),R('c','difference',`${show(k2)} − ${show(k1)} = ${show(d)} km`),roundRow(d,S3,D)],
      [[k2,'That is the student’s distance. Subtract the true distance from it.'],[1e13-LY,'Multiply the difference per light-year by the number of light-years.']],'Work out both distances, then subtract.');}
  var q=r.pick(PN.slice(0,6)),dd=dis(q)*1e6,t1=dd/2.998e5,t2=dd/3e5,df=t1-t2,E=rd(df,S2);
  return Q('et',`${q} is ${PL[q][1]} million km from the Sun. Work out how long sunlight takes to reach ${q} using c = 2.998 × 10⁵ km/s, and again using the rounded value c = 3.00 × 10⁵ km/s. How many seconds apart are the two answers? Give your answer to 2 significant figures.`,E,'s',S2,
    [R('n','2.998 × 10⁵',`${show(dd)} ÷ 2.998 × 10⁵ = ${show(t1)} s`),R('n','3.00 × 10⁵',`${show(dd)} ÷ 3.00 × 10⁵ = ${show(t2)} s`),R('c','difference',`${show(t1)} − ${show(t2)} = ${show(df)} s`),roundRow(df,S2,E)],
    [[df/60,'The question asks for seconds: keep the answer in seconds.']],'Work out both times in seconds, then subtract.');
}
function vt(r){ // a probe to a star
  var P=r.pick(PROBE),S=r.pick(STAR.slice(0,4)),km=+S[1]*LY,s=km/P[1],y=s/YR,A=sf(y,2);
  return Q('vt',`${P[0]} travels at about ${P[1]} km/s. How many years would it take to reach ${S[0]}, ${S[1]} light-years away? Use 1 light-year = 9.46 × 10¹² km and 1 year = 3.16 × 10⁷ s.`+GS(2),A,'years',S2,
    [R('c','ly → km',`${S[1]} × 9.46 × 10¹² = ${show(km)} km`),R('f','time',`time = distance ÷ speed = ${show(km)} ÷ ${P[1]} = ${show(s)} s`),R('c','s → years',`${show(s)} ÷ 3.16 × 10⁷ = ${show(y)} years`),roundRow(y,S2,A)],
    [[s,'That is the time in seconds. Divide by 3.16 × 10⁷ to get years.'],[km*P[1]/YR,'Time = distance ÷ speed: divide by the speed.']],'Distance in km ÷ speed gives seconds; ÷ 3.16 × 10⁷ gives years.');
}
// ── reading and checking answers ──
const UA={km:'km',m:'m',cm:'cm',mm:'mm',au:'AU',ly:'ly','light-year':'ly','light-years':'ly',lightyear:'ly',lightyears:'ly',pc:'pc',parsec:'pc',parsecs:'pc',s:'s',sec:'s',secs:'s',second:'s',seconds:'s',
  min:'min',mins:'min',minute:'min',minutes:'min',h:'h',hr:'h',hrs:'h',hour:'h',hours:'h',day:'days',days:'days',year:'years',years:'years',yr:'years',yrs:'years','%':'%',percent:'%',times:'',x:'','×':'','':'',
  'km/s':'km/s','km/h':'km/h',kph:'km/h','m/s':'m/s',kilometres:'km',kilometers:'km',kilometre:'km',metres:'m',meters:'m',centimetres:'cm',centimeters:'cm',ordersofmagnitude:''};
const DM={km:['L',1e3],m:['L',1],cm:['L',.01],mm:['L',.001],AU:['L',AU*1e3],ly:['L',LY*1e3],pc:['L',PC*LY*1e3],s:['T',1],min:['T',60],h:['T',3600],days:['T',DAY],years:['T',YR],'km/s':['V',1e3],'km/h':['V',1/3.6],'m/s':['V',1],'%':['P',1],'':['N',1]};
const DN={L:'distance',T:'time',V:'speed',P:'percentage',N:'number with no unit'};
function unit(s){
  s=s.replace(/\s|\.$/g,'').replace(/^kilomet(?:re|er)s?(?=per|\/)/,'km').replace(/^met(?:re|er)s?(?=per|\/)/,'m').replace(/per(?!cent)/,'/').replace(/\/(?:seconds?|secs?)$/,'/s').replace(/\/(?:hours?|hrs?)$/,'/h');
  return s in UA?UA[s]:null;
}
function read(input){
  var s=String(input==null?'':input).toLowerCase().replace(/[−–—]/g,'-').replace(/[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+/g,m=>'^'+m.replace(/./g,c=>c==='⁻'?'-':SUP.indexOf(c)))
    .replace(/(\d)[\s,](?=\d{3}(?!\d))/g,'$1').trim().replace(/^[a-z ]*=\s*/,''),m,u;
  if(!s) return {err:'Type your answer first.'};
  if(!(m=s.match(/^(\d+\.?\d*|\.\d+)\s*(?:(?:x|×|\*)\s*10\s*\^\s*\(?(-?\d+)\)?|e([+-]?\d+))?\s*(.*)$/))) return {err:'Start with the number, like 8.31, 1.43 × 10^9 or 1.43e9.'};
  if((u=unit(m[4]))===null) return {err:`I can’t read “${m[4].trim()}”. Type the number, then a unit such as km, AU, ly, pc, s, min, h, days, years, km/s or %.`};
  var ex=m[2]!=null?+m[2]:m[3]!=null?+m[3]:0,dg=m[1].replace(/^0*\.?0*/,'');
  return {v:+m[1]*P10(ex),u,std:m[2]!=null||m[3]!=null,mant:+m[1],sig:(m[1].includes('.')?dg.replace('.',''):dg.replace(/0+$/,'')).length,dp:(m[1].split('.')[1]||'').length};
}
const close=(a,b,t)=>Math.abs(a-b)<=t*Math.abs(b),no=(kind,feedback)=>({correct:false,kind,feedback}),YES={correct:true,feedback:'Correct!'};
function check(q,s0){
  var r=read(s0),A=q.A,p=A.p;if(r.err) return no('parse',r.err);
  if(r.u&&r.u!==A.u){var a=DM[r.u],b=DM[A.u];
    if(a[0]!==b[0]) return no('unit',`Check your unit: this answer is a ${DN[b[0]]}${A.u?' in '+A.u:''}.`);
    return no('unit',close(r.v*a[1]/b[1],A.v,.006)?`That is the right ${DN[b[0]]}, but give it in ${A.u}.`:`Give the answer in ${A.u}.`);}
  var x=rd(r.v,p,1);
  if(x&&close(x.v,A.v,1e-9)){
    if(p.sf&&r.sig>p.sf||p.dp!=null&&r.dp>p.dp) return no('round',`Nearly: now round to ${pw(p)}.`);
    if(r.std&&(r.mant<1||r.mant>=10)) return no('form','In standard form the first number is at least 1 and less than 10.');
    if(A.std&&!r.std) return no('form','The value is right. Now write it in standard form, like 4.01 × 10^13.');
    return YES;
  }
  for(var i=0;i<q.alt.length;i++) if(q.alt[i][0]>0&&close(r.v,q.alt[i][0],.01)) return no('wrong',q.alt[i][1]);
  return no('wrong',q.hint);
}
// ── the data table on every sheet ──
const row=(a,b)=>`<span class="sp-dt"><b>${a}</b> ${toH(b)}</span>`;
const SIL=[row('speed of light','c = 3.00 × 10⁸ m/s = 3.00 × 10⁵ km/s'),row('1 AU','= 1.496 × 10⁸ km'),row('1 light-year','= 9.46 × 10¹² km'),row('1 day','= 86 400 s')];
const INTRO={
  bronze:`<div class="sp-data"><span class="sp-dh">Solar system data (NASA)</span><table class="sp-tab"><tr><th>Body</th><th>Diameter (km)</th><th>From the Sun (million km)</th></tr>`+
    ['Sun','Moon'].concat(PN).map(b=>`<tr><td><i class="sp-dot ${cls(b).replace('sp-b ','sp-k ')}"></i>${b}</td><td>${grp(DI[b])}</td><td>${PL[b]?PL[b][1]:b==='Moon'?'(0.384 from the Earth)':'–'}</td></tr>`).join('')+'</table></div>',
  silver:`<div class="sp-data"><span class="sp-dh">Data</span>${SIL.join('')}</div>`,
  gold:`<div class="sp-data"><span class="sp-dh">Data</span>${SIL.join('')}${row('1 parsec (pc)','= 3.26 light-years')}${row('1 year','= 3.16 × 10⁷ s')}</div>`
};
const W=(w,make)=>({w,make});
var levels={
  bronze:{label:'Bronze',templates:[W(3,md),W(3,mp),W(3,sb),W(3,rt)]},
  silver:{label:'Silver',templates:[W(3,au),W(4,lt),W(3,lk),W(4,sc)]},
  gold:{label:'Gold',templates:[W(4,pc),W(3,cm),W(2,om),W(3,er),W(2,vt)]}
};
const base={
  id:'space-scale',
  title:'Scale and distance in space',
  equation:true,
  tip:'Type the number and its unit, like <kbd>8.31 min</kbd> or <kbd>4.01 × 10^13 km</kbd> (<kbd>4.01e13</kbd> works too). Round as the question says.',
  instruction:{bronze:'Use the scale: model size = real size ÷ scale. Round as each question says. The data table has NASA’s values.',
    silver:'Change million km into km first (1 million = 10⁶). Time = distance ÷ speed. Round to the significant figures asked, in standard form where asked.',
    gold:'1 pc = 3.26 light-years. Put distances in the same unit before you compare them. Give answers in standard form where asked.'},
  levels,util:{read,rd,sf,unit,show},
  make:z=>z
};
L.register(Object.assign({},base,{sheet:o=>{var s=L.sheet(base,o);s.intro=INTRO[s.level];return s;}}));
})();
