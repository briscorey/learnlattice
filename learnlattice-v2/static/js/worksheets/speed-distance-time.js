/* Skill (Physics, Grades 6–8): speed, distance and time, the reference science generator (subject: science).
 Bronze speed = distance ÷ time, whole numbers, one unit system; silver d = s × t and t = d ÷ s (the formula triangle),
 minutes into hours, km/h ↔ m/s; gold distance–time graphs drawn to scale (speed of a section, a stop, the fastest
 section, average speed) and a journey told in words. Exact fractions (LLWS.frac) throughout. Answers carry units; a
 typed unit is read here (q.unitGuard, so units.js leaves these alone). Worked solutions: formula → substitute → answer,
 distance blue, time orange, speed pink. Tests: tests/worksheets-speed-distance-time.test.js */
(()=>{
'use strict';
var L=typeof module!=='undefined'&&module.exports?require('./engine.js'):window.LLWS;
const fr=L.frac,F=fr.F,Q=(n,d)=>F(n,d||1),qm=fr.mul,qd=fr.div,qa=fr.add,qs=fr.sub,qe=fr.eq,qv=fr.val,nT=a=>fr.text(F(a),true),f1=v=>+v.toFixed(1),AB='ABCD';
// units: dimension (L, T, V) and factor to m, s or m/s
const U={m:['L',1],km:['L',1000],cm:['L',[1,100]],s:['T',1],min:['T',60],h:['T',3600],'m/s':['V',1],'km/h':['V',[5,18]],'cm/s':['V',[1,100]]};
const UW={m:'metres',km:'kilometres',cm:'centimetres',s:'seconds',min:'minutes',h:'hours','m/s':'metres per second','km/h':'kilometres per hour','cm/s':'centimetres per second'},DIM={L:'distance',T:'time',V:'speed'};
const qty=(v,u)=>nT(v)+' '+u,tW=(v,u)=>u==='h'||u==='min'?`${nT(v)} ${u==='h'?'hour':'minute'}${qe(F(v),Q(1))?'':'s'}`:qty(v,u);
const cD=h=>`<b class="sdt-d">${h}</b>`,cT=h=>`<b class="sdt-t">${h}</b>`,cS=h=>`<b class="sdt-s">${h}</b>`,D=(v,u)=>cD(qty(v,u)),T=(v,u)=>cT(qty(v,u)),Sp=(v,u)=>cS(qty(v,u));
const R=(c,lab,h)=>({k:'sd',html:`<span class="sdt-row sdt-r${c}"><span class="sdt-chip">${lab}</span><span class="ws-m sdt-line">${h}</span></span>`}),vis=h=>({k:'sd',html:`<div class="sdt-row sdt-vis">${h}</div>`});
// the formula triangle: d on top, s × t below; the wanted letter is covered (pink)
function tri(x){
  var c=l=>l===x?' sdt-want':'',C=(l,X,Y,r)=>`<circle class="sdt-trc${c(l)}" cx="${X}" cy="${Y}" r="${r}"/><text class="sdt-trt sdt-c${l}${c(l)}" x="${X}" y="${Y+6}">${l}</text>`;
  return `<svg class="sdt-tri" viewBox="0 0 120 92" aria-hidden="true"><path class="sdt-trp" d="M60 6 114 86H6z"/><path class="sdt-trl" d="M26 56H94M60 56V86"/>${C('d',60,38,13)}${C('s',40,71,11)}${C('t',80,71,11)}<text class="sdt-trx" x="60" y="76">×</text></svg>`+
    `<span class="sdt-trk">cover ${x==='d'?`${cD('d')}: d = ${cS('s')} × ${cT('t')}`:`${cT('t')}: t = ${cD('d')} ÷ ${cS('s')}`}</span>`;
}
// little vehicles (decorative): who is moving
const VEH={
  car:'<path class="vb" d="M3 20v-4q0-3 3-3.5l4-5q2-2 5-2h12q3 0 5 2.5l3 4h5q4 0 4 4v4z"/><path class="vw" d="M12 11.5 15 8h6v3.5zm11-3.5h4.5l2.5 3.5H23z"/><circle class="vt" cx="12" cy="20.5" r="4"/><circle class="vt" cx="35" cy="20.5" r="4"/>',
  bus:'<rect class="vb" x="3" y="4" width="40" height="16" rx="3"/><path class="vw" d="M7 7h32v5H7z"/><circle class="vt" cx="11" cy="20.5" r="3.6"/><circle class="vt" cx="35" cy="20.5" r="3.6"/>',
  train:'<path class="vb" d="M3 20V6q0-2 2-2h29q8 0 11 9v7z"/><path class="vw" d="M7 7h24v5H7zm28 0h3.5l3 5H35z"/><path class="vr" d="M1 24.5h46"/><circle class="vt" cx="10" cy="21.5" r="2.6"/><circle class="vt" cx="32" cy="21.5" r="2.6"/>',
  plane:'<path class="vb" d="M4 12q0-2.5 4-2.5h30q7 .5 8 3.5-1 2.5-8 2.5H8q-4 0-4-3.5z"/><path class="vw2" d="M18 13 26 2h5l-4 11zm0 0 8 10h5l-4-10zM5 10 2 4h4l5 6z"/>',
  bike:'<circle class="vt vt-o" cx="10" cy="17" r="6.5"/><circle class="vt vt-o" cx="36" cy="17" r="6.5"/><path class="vf" d="m10 17 7-10h13l6 10M17 7l6 10 7-10M15 4.5h5"/><circle class="vh" cx="21.5" cy="2.8" r="2.3"/>',
  runner:'<circle class="vh" cx="28" cy="4" r="3.2"/><path class="vf" d="m27 8-5 8m5-6.5 6 3.5 4-2m-11-1-6 1-3 4m5 1 6 4 1 5m-7-9-6 5-4-1"/>',
  swimmer:'<circle class="vh" cx="13" cy="12" r="3.2"/><path class="vf" d="M16 14q8-8 17-4M17 15h17"/><path class="vr" d="M1 18q4-3 8 0t8 0 8 0 8 0 8 0"/>',
  boat:'<path class="vb" d="M3 14h41l-5 7H8z"/><path class="vw2" d="M14 14V8h16v6z"/><path class="vr" d="M1 24q4-3 8 0t8 0 8 0 8 0 8 0"/>',
  toy:'<path class="vb" d="M6 18v-5q0-2.5 3-2.5l4-4h18l4 4h3q3 0 3 2.5v5z"/><circle class="vt" cx="14" cy="19" r="3.4"/><circle class="vt" cx="33" cy="19" r="3.4"/>'
};
const veh=w=>`<svg class="sdt-veh sdt-v${w.c}" viewBox="-6 0 54 26" aria-hidden="true"><path class="vs" d="M-5 9h6m-7 5h5m-3 5h6"/>${VEH[w.g]}</svg>`;
// who moves: name, verb, picture, colour 1–6
const H=(n,v,g,c)=>({n:'a '+n,v,g,c}),WHO={cyclist:H('cyclist','rides','bike',1),runner:H('runner','runs','runner',2),swimmer:H('swimmer','swims','swimmer',3),car:H('car','travels','car',4),
  bus:H('bus','travels','bus',5),train:H('train','travels','train',6),plane:H('plane','flies','plane',1),ferry:H('ferry','sails','boat',3),toy:H('toy car','rolls','toy',5)};
// [who, lowest speed, highest, step]
const SPD={kmh:[['cyclist',12,30,1],['car',40,110,5],['bus',30,60,2],['train',80,240,10],['plane',500,900,50],['ferry',16,40,2]],ms:[['runner',3,9,1],['swimmer',1,2,1],['cyclist',4,12,1],['car',10,30,1]],cms:[['toy',20,60,5]]};
const SYS={kmh:['km','h','km/h'],ms:['m','s','m/s'],cms:['cm','s','cm/s']},The=w=>w.n.replace(/^a /,'the '),cap=s=>s[0].toUpperCase()+s.slice(1);
function pickWho(r,sys){var o=r.pick(SPD[sys]);return {w:WHO[o[0]],s:o[1]+o[3]*r.int(0,Math.floor((o[2]-o[1])/o[3]))};}
// distance–time graphs to scale. J = {pts:[[t, d]...], tu, du, ts, ds (grid steps), tn, dn (squares)}; hi: a section to highlight
function graph(J,hi){
  var x0=46,y0=172,sx=240/J.tn,sy=150/J.dn,X=t=>f1(x0+qv(F(t))/qv(J.ts)*sx),Y=d=>f1(y0-qv(F(d))/qv(J.ds)*sy),o='',i,p,q,mx,my;
  for(i=0;i<=J.tn;i++) o+=`<line class="sdt-gl" x1="${f1(x0+i*sx)}" x2="${f1(x0+i*sx)}" y1="${y0}" y2="22"/><text class="sdt-nx" x="${f1(x0+i*sx)}" y="185">${nT(qm(J.ts,Q(i)))}</text>`;
  for(i=0;i<=J.dn;i++) o+=`<line class="sdt-gl" x1="${x0}" x2="286" y1="${f1(y0-i*sy)}" y2="${f1(y0-i*sy)}"/>`+(i?`<text class="sdt-ny" x="41" y="${f1(y0-i*sy+3)}">${nT(qm(J.ds,Q(i)))}</text>`:'');
  o+=`<path class="sdt-ax" d="M${x0} 14V${y0}H294"/><text class="sdt-al" x="166" y="204">Time (${J.tu})</text><text class="sdt-al" transform="translate(11 97) rotate(-90)">Distance (${J.du})</text>`;
  if(hi!=null){p=J.pts[hi];q=J.pts[hi+1];o+=`<path class="sdt-run" d="M${X(p[0])} ${Y(p[1])}H${X(q[0])}"/>`+(qe(p[1],q[1])?'':`<path class="sdt-rise" d="M${X(q[0])} ${Y(p[1])}V${Y(q[1])}"/>`);}
  o+=`<polyline class="sdt-jn" points="${J.pts.map(p=>X(p[0])+','+Y(p[1])).join(' ')}"/>`+J.pts.map(p=>`<circle class="sdt-pt" cx="${X(p[0])}" cy="${Y(p[1])}" r="3.2"/>`).join('');
  for(i=0;i<J.pts.length-1;i++){p=J.pts[i];q=J.pts[i+1];mx=f1((X(p[0])+X(q[0]))/2);my=(Y(p[1])+Y(q[1]))/2-(qe(p[1],q[1])?12:0);
    o+=`<g class="sdt-sec${hi===i?' sdt-on':''}"><circle cx="${mx}" cy="${f1(my)}" r="8.5"/><text x="${mx}" y="${f1(my+3.6)}">${AB[i]}</text></g>`;}
  return `<svg class="sdt-g" viewBox="0 0 300 206" aria-hidden="true">${o}</svg>`;
}
// the graph in words (screen readers, the sheet's text, the tests)
const gText=J=>`Distance–time graph: ${J.pts.map((p,i)=>(i?`section ${AB[i-1]} to `:'starts at ')+`(${nT(p[0])} ${J.tu}, ${nT(p[1])} ${J.du})`).join(', ')}.`;
const secs=J=>J.pts.slice(1).map((q,i)=>{var p=J.pts[i];return {t0:F(p[0]),d0:F(p[1]),t1:F(q[0]),d1:F(q[1]),dt:qs(F(q[0]),F(p[0])),dd:qs(F(q[1]),F(p[1]))};});
// a section's speed in the answer unit (m/s, or km/h when the time axis is in minutes)
const spd=(J,s)=>J.tu==='min'?qm(qd(s.dd,s.dt),Q(60)):qd(s.dd,s.dt),SU=J=>J.tu==='min'?'km/h':'m/s';
// a nice answer: whole, or at most 2 decimal places
const nice=a=>(a=F(a),100%a[1]===0);
function journey(r,sys,n,stop){
  // grid squares: m and s 2, 5 or 10 s by 10, 20, 50 or 100 m; km and min 5, 10 or 15 min by 1, 2 or 5 km
  var ms=sys==='ms',ts=Q(r.pick(ms?[2,5,10]:[5,10,15])),ds=Q(r.pick(ms?[10,20,50,100]:[1,2,5])),pts=[[Q(0),Q(0)]],t=0,d=0;
  for(var i=0;i<n;i++){t+=r.int(1,3);d+=i===stop?0:r.int(1,3);pts.push([qm(ts,Q(t)),qm(ds,Q(d))]);}
  return t>10||d>8?null:{pts,tu:ms?'s':'min',du:ms?'m':'km',ts,ds,tn:Math.max(t,r.int(t,Math.min(10,t+1))),dn:Math.min(8,Math.max(d+(r()<0.5?1:0),4))};
}
// who could make this journey: the fastest section decides
function whoFor(J,r){
  var mx=Math.max(...secs(J).map(s=>qv(spd(J,s)))),T2=J.tu==='min'?[[30,['cyclist','bus']],[60,['bus','car']],[120,['car']],[240,['train']]]:[[2,['swimmer','toy']],[9,['runner']],[15,['cyclist']],[35,['car']]];
  for(var i=0;i<T2.length;i++) if(mx<=T2[i][0]) return WHO[r.pick(T2[i][1])];
  return null;
}
const no=(kind,feedback)=>({correct:false,kind,feedback}),YES={correct:true,feedback:'Correct!'};
function make(z){
  var k=z.k,st=[],q={k},x,h,A,AU,al=[],w=z.w,S=SYS[z.sys||'kmh'],E;
  const P=(...r)=>st.push(...r),fin=x=>P({k:'sd',html:`<span class="sdt-row sdt-fin"><span class="ws-m">${x}</span></span>`}),Vq=t=>`<span class="sdt-qv">${veh(w)}<span class="ws-m sdt-q">${t}</span></span>`;
  const W0=w?cap(w.n)+' '+w.v:'',Fm=(a,b,c,o)=>R('f','formula',`${a} = ${b} ${o} ${c}`),Hh=(m,v)=>R('c','convert',`${nT(m)} minutes = ${nT(m)} ÷ 60 = ${cT(qty(v,'h'))}`);
  if(k==='sp'||k==='ds'||k==='tm'){ // speed = distance ÷ time, and rearranged (the formula triangle)
    var s=F(z.s),t=F(z.t),d=qm(s,t);Object.assign(q,{d,t,s});
    if(k==='sp'){A=s;AU=S[2];x=`${W0} ${qty(d,S[0])} in ${tW(t,S[1])}. Work out the average speed of ${The(w)}.`;
      P(Fm('speed',cD('distance'),cT('time'),'÷'),R('n','substitute',`speed = ${D(d,S[0])} ÷ ${T(t,S[1])}`),R('a','answer',`${nT(d)} ÷ ${nT(t)} = ${Sp(s,S[2])} <small>(${S[0]} ÷ ${S[1]} gives ${S[2]})</small>`));al=[qd(t,d),qm(d,t)];}
    else if(k==='ds'){A=d;AU=S[0];x=`${W0} at an average speed of ${qty(s,S[2])} for ${tW(t,S[1])}. How far does ${The(w)} travel?`;
      P(vis(tri('d')),Fm(cD('distance'),cS('speed'),cT('time'),'×'),R('n','substitute',`distance = ${Sp(s,S[2])} × ${T(t,S[1])}`),R('a','answer',`${nT(s)} × ${nT(t)} = ${D(d,S[0])}`));al=[qd(s,t),qd(t,s)];}
    else{A=t;AU=S[1];x=`${W0} ${qty(d,S[0])} at an average speed of ${qty(s,S[2])}. How long does it take? Give your answer in ${UW[S[1]]}.`;
      P(vis(tri('t')),Fm(cT('time'),cD('distance'),cS('speed'),'÷'),R('n','substitute',`time = ${D(d,S[0])} ÷ ${Sp(s,S[2])}`),R('a','answer',`${nT(d)} ÷ ${nT(s)} = ${T(t,S[1])}`));al=[qm(d,s),qd(s,d)];}
  } else if(k==='mn'){ // minutes into hours first
    var s3=Q(z.s),m=Q(z.m),hr=qd(m,Q(60)),d3=qm(s3,hr),ht=cT(fr.ends(hr)?qty(hr,'h'):nT(m)+'/60 h');Object.assign(q,{s:s3,m,d:d3,ask:z.ask});
    var cv=R('c','convert',`${cT(nT(m)+' minutes')} = ${nT(m)} ÷ 60 hours = ${cT(qty(hr,'h'))}`);
    if(z.ask==='d'){A=d3;AU='km';x=`${W0} at an average speed of ${qty(s3,'km/h')} for ${nT(m)} minutes. How far does ${The(w)} travel, in kilometres?`;
      P(cv,Fm(cD('distance'),cS('speed'),cT('time'),'×'),R('n','substitute',`distance = ${Sp(s3,'km/h')} × ${ht}`),R('a','answer',D(d3,'km')));al=[qm(s3,m),qm(s3,qd(m,Q(100)))];}
    else{A=s3;AU='km/h';x=`${W0} ${qty(d3,'km')} in ${nT(m)} minutes. Work out the average speed in km/h.`;
      P(cv,Fm('speed',cD('distance'),cT('time'),'÷'),R('n','substitute',`speed = ${D(d3,'km')} ÷ ${ht}`),R('a','answer',`${Sp(s3,'km/h')}${60%z.m?'':` <small>(check: in 1 hour, ${60/z.m} × ${nT(d3)} km = ${nT(s3)} km)</small>`}`));al=[qd(d3,m),qd(d3,qd(m,Q(100)))];}
  } else if(k==='cv'){ // km/h and m/s
    var ms=F(z.ms),kh=qm(ms,Q(18,5)),to=z.to==='ms',a=to?kh:ms,au=to?'km/h':'m/s';Object.assign(q,{ms,kh,to:z.to});A=to?ms:kh;AU=to?'m/s':'km/h';
    x=w?`${W0} at ${qty(a,au)}. Convert this speed to ${AU}.`:`Convert ${qty(a,au)} to ${AU}.`;
    P(R('f',au+' → '+AU,to?'× 1000 to get metres, ÷ 3600 to get per second: the same as ÷ 3.6':'× 3600 to get metres per hour, ÷ 1000 to get kilometres: the same as × 3.6'),
      R('c','1 m/s','1 m/s = 3600 m in an hour = 3.6 km/h'),R('n','substitute',to?`${nT(kh)} × 1000 ÷ 3600 = ${nT(kh)} ÷ 3.6`:`${nT(ms)} × 3600 ÷ 1000 = ${nT(ms)} × 3.6`),R('a','answer',Sp(A,AU)));
    al=to?[qm(kh,Q(18,5)),qd(qm(kh,Q(1000)),Q(60))]:[qd(ms,Q(18,5)),qm(ms,Q(60))];
  } else if(k==='av'){ // a journey told in words
    var lg=z.legs,u=z.u,TD=Q(0),TT=Q(0),mv=lg.filter(l=>l.d[0]),toH=v=>u==='min'?qd(F(v),Q(60)):F(v);
    var parts=lg.map((l,i)=>{TD=qa(TD,F(l.d));TT=qa(TT,F(l.t));return l.d[0]?`${i===lg.length-1?'then ':''}${w.v} ${qty(l.d,'km')} in ${tW(l.t,u)}`:`stops for ${tW(l.t,u)}`;});
    var TH=toH(TT);A=qd(TD,TH);AU='km/h';
    x=`${cap(w.n)} ${parts.join(', ')}. Work out the average speed for the whole journey, in km/h.`;
    P(Fm('average speed',cD('total distance'),cT('total time'),'÷'),R('n','total distance',mv.map(l=>nT(l.d)).join(' + ')+` = ${D(TD,'km')}`),
      R('n','total time',lg.map(l=>nT(l.t)).join(' + ')+` = ${cT(tW(TT,u))} <small>(the stop counts)</small>`));
    if(u==='min') P(Hh(TT,TH));
    P(R('a','answer',`${nT(TD)} ÷ ${nT(TH)} = ${Sp(A,'km/h')}`));
    q.noStop=qd(TD,toH(mv.reduce((a,l)=>qa(a,F(l.t)),Q(0))));q.mean=qd(mv.reduce((a,l)=>qa(a,qd(F(l.d),toH(l.t))),Q(0)),Q(mv.length));
  } else { // distance–time graphs
    var J=z.J,G=secs(J),mi=J.tu==='min',th=v=>mi?qd(v,Q(60)):v,L4='ABCD',wh=The(w),jr=`The graph shows ${wh}’s journey. `;q.J=J;
    if(k==='gs'){var c=G[z.sec];A=spd(J,c);AU=SU(J);x=`${jr}Work out the speed of ${wh} in section ${L4[z.sec]}${mi?', in km/h':''}.`;
      P(R('r','read',`section ${L4[z.sec]}: from ${T(c.t0,J.tu)} to ${T(c.t1,J.tu)}, from ${D(c.d0,J.du)} to ${D(c.d1,J.du)}`),
        R('n','change',`${cD('distance')} ${nT(c.d1)} − ${nT(c.d0)} = ${D(c.dd,J.du)}, ${cT('time')} ${nT(c.t1)} − ${nT(c.t0)} = ${T(c.dt,J.tu)}`),vis(graph(J,z.sec)));
      if(mi) P(Hh(c.dt,th(c.dt)));
      P(R('f','gradient',`speed = gradient = ${cD(nT(c.dd))} ÷ ${cT(nT(th(c.dt)))} = ${Sp(A,AU)}`));al=[qd(c.d1,th(c.t1)),qd(c.dt,c.dd),qd(c.dd,c.dt)];}
    else if(k==='gst'){var si=G.findIndex(s=>!s.dd[0]),ss=G[si];A=ss.dt;AU=J.tu;q.ss=ss;x=`${jr}For how long is ${wh} stopped?`;
      P(R('r','flat',`a flat line means the distance does not change: stopped. That is section ${L4[si]}`),vis(graph(J,si)),
        R('n','time',`from ${T(ss.t0,J.tu)} to ${T(ss.t1,J.tu)}: ${nT(ss.t1)} − ${nT(ss.t0)} = ${T(ss.dt,J.tu)}`));al=[ss.t1,ss.t0];}
    else if(k==='gf'){var sv=G.map(s=>spd(J,s)),b=sv.reduce((b,x,i)=>qv(x)>qv(sv[b])?i:b,0);A=L4[b];AU='';x=`${jr}In which section is ${wh} moving fastest?`;
      P(R('r','steepest','the steeper the line, the faster: speed = gradient'),...G.map((s,i)=>R(i===b?'a':'n',`section ${L4[i]}`,s.dd[0]?`${D(s.dd,J.du)} in ${T(s.dt,J.tu)}: ${Sp(sv[i],SU(J))}`:'flat: stopped')),vis(graph(J,b)));}
    else{E=J.pts[J.pts.length-1];var TT2=E[0],TH2=th(TT2),mv2=G.filter(s=>s.dd[0]);A=qd(E[1],TH2);AU=SU(J);
      x=`The graph shows ${wh}’s whole journey. Work out the average speed for the whole journey${mi?', in km/h':''}.`;
      P(Fm('average speed',cD('total distance'),cT('total time'),'÷'),R('r','read',`the journey ends at ${T(TT2,J.tu)} and ${D(E[1],J.du)}, stops included`),vis(graph(J,null)));
      if(mi) P(Hh(TT2,TH2));
      P(R('a','answer',`${nT(E[1])} ÷ ${nT(TH2)} = ${Sp(A,AU)}`));
      q.noStop=qd(E[1],th(mv2.reduce((a,s)=>qa(a,s.dt),Q(0))));q.mean=qd(mv2.reduce((a,s)=>qa(a,spd(J,s)),Q(0)),Q(mv2.length));}
    h=`<span class="sdt-qv sdt-qg">${veh(w)}<span class="ws-m sdt-q">${x}</span></span><span class="sdt-sr">${gText(J)}</span>${graph(J)}`;
    x+=' ('+gText(J)+')';
  }
  if(!x||A==null||typeof A!=='string'&&!nice(A)) return null;
  var at=typeof A==='string'?'Section '+A:qty(A,AU);
  fin(typeof A==='string'?`section ${A} <small>(the steepest)</small>`:cS(at));
  Object.assign(q,{answer:A,unit:AU,alt:al,text:x,steps:st,answerText:at,html:h||(w?Vq(x):`<span class="ws-m sdt-q">${x}</span>`),answerHtml:`<span class="ws-m sdt-a">${at}</span>`,unitGuard:true});
  q.check=s=>check(q,s);
  return q;
}
// reading answers: a number (5, 2.5, 1/3, 2 1/2) and an optional unit, or 2 h 30 min, or a section letter
const UM={km:'km',kms:'km',m:'m',cm:'cm',s:'s',min:'min',h:'h','m/s':'m/s',ms:'m/s',mps:'m/s','km/h':'km/h',kmh:'km/h',kph:'km/h','cm/s':'cm/s',cms:'cm/s'};
function readUnit(s){
  s=s.replace(/\s|\.$/g,'').replace(/kilomet(re|er)s?/g,'km').replace(/centimet(re|er)s?/g,'cm').replace(/met(re|er)s?/g,'m').replace(/per/g,'/').replace(/hours?|hrs?/g,'h')
    .replace(/seconds?|secs?/g,'s').replace(/minutes?|mins/g,'min').replace(/\^?-1$/,'');
  return s?UM[s]||null:'';
}
function read(input){
  var s=String(input==null?'':input).toLowerCase().replace(/[−–—]/g,'-').replace(/,/g,'').replace(/\s+/g,' ').trim().replace(/^(average speed|speed|distance|time|s|v|d|t)\s*=\s*/,''),m,r,u;
  if(!s) return {err:'Type your answer first.'};
  if((m=s.match(/^(\d+(?:\.\d+)?)\s*(?:h|hrs?|hours?)\s*(?:and\s*)?(\d+(?:\.\d+)?)\s*(?:min|mins|minutes?)$/))) return {n:qa(L.readNumber(m[1]).n,qd(L.readNumber(m[2]).n,Q(60))),u:'h'};
  if(!(m=s.match(/^(\d+(?:\.\d+)?(?: \d+\/\d+|\/\d+)?)\s*(.*)$/))) return {err:'Start with the number, then the unit, like 12 m/s or 2.5 h.'};
  if((r=L.readNumber(m[1])).err) return {err:r.err};
  return (u=readUnit(m[2]))===null?{err:`I can’t read the unit “${m[2].trim()}”. Use m, km, s, min, h, m/s or km/h.`}:{n:r.n,u};
}
function check(q,s0){
  if(typeof q.answer==='string'){var t=String(s0||'').trim().toLowerCase().replace(/^section\s*/,'');if(!t) return no('parse','Type your answer first.');
    if(!/^[a-d]$/.test(t)) return no('parse','Type the letter of the section, like B.');
    return t.toUpperCase()===q.answer?YES:no('wrong',`Compare the slopes: the steepest section is the fastest. Work out distance ÷ time for each moving section.`);}
  var r=read(s0);if(r.err) return no('parse',r.err);
  var want=q.answer,wu=q.unit,v=r.n;
  if(r.u&&r.u!==wu){
    var a=U[r.u],b=U[wu];
    if(a[0]!==b[0]) return no('unit',`Check your unit: this answer is a ${DIM[b[0]]}, so its unit is ${wu === 'min' ? 'minutes' : wu}, not ${r.u}.`);
    if(qe(qm(v,F(a[1])),qm(want,F(b[1])))) return no('unit',`That is the right ${DIM[b[0]]}, but give it in ${UW[wu]} (${wu}).`);
    return no('unit',`Give the answer in ${UW[wu]} (${wu}), not ${r.u}.`);
  }
  if(qe(v,want)) return YES;
  return no('wrong',diag(q,v));
}
function diag(q,v){
  var k=q.k,is=x=>x!=null&&qe(v,F(x)),A=q.alt,stop='Include the time spent stopped: it is part of the journey time.',flat='How long is the flat part? End time − start time.';
  if(k==='sp') return is(A[0])?'That is time ÷ distance. Speed = distance ÷ time: the distance goes first.':is(A[1])?'Divide, do not multiply: speed = distance ÷ time.':`Speed = distance ÷ time: ${nT(q.d)} ÷ ${nT(q.t)}.`;
  if(k==='ds') return is(A[0])||is(A[1])?'Cover d in the formula triangle: distance = speed × time. Multiply.':`Distance = speed × time: ${nT(q.s)} × ${nT(q.t)}.`;
  if(k==='tm') return is(A[0])?'Cover t in the formula triangle: time = distance ÷ speed. Divide.':is(A[1])?'That is speed ÷ distance. Time = distance ÷ speed.':`Time = distance ÷ speed: ${nT(q.d)} ÷ ${nT(q.s)}.`;
  if(k==='mn') return is(A[0])?'The speed is per hour, so change the minutes into hours first: divide by 60.':is(A[1])?`${nT(q.m)} minutes is not ${nT(qd(q.m,Q(100)))} hours: there are 60 minutes in an hour, so divide by 60.`:'Change the minutes into hours (÷ 60) first, then use the formula.';
  if(k==='cv') return is(A[0])?(q.to==='ms'?'From km/h to m/s the number gets smaller: divide by 3.6.':'From m/s to km/h the number gets bigger: multiply by 3.6.'):is(A[1])?'An hour is 3600 seconds, not 60. Use × 3.6 or ÷ 3.6.':q.to==='ms'?'Divide the km/h by 3.6.':'Multiply the m/s by 3.6.';
  if(k==='av'||k==='ga') return is(q.mean)?'That is the mean of the speeds. Average speed = total distance ÷ total time.':is(q.noStop)?stop:'Add up all the distances and all the times (stops too), then divide.';
  if(k==='gs') return is(A[0])?'Use the change in distance and the change in time for this section only, not the readings from the start.':is(A[1])?'Speed = change in distance ÷ change in time (up ÷ across), not across ÷ up.':
    q.J.tu==='min'&&is(A[2])?'That is km per minute. Change the minutes into hours (÷ 60) to get km/h.':'Read where the section starts and ends, then speed = change in distance ÷ change in time.';
  return is(A[0])?'That is the time when the stop ends. '+flat:is(A[1])?'That is the time when the stop starts. '+flat:'Find the flat part of the graph. '+flat;
}
// ── levels ──
const W=(w,make)=>({w,make}),hh=r=>r()<0.5?Q(r.int(1,4)):Q(r.int(1,7)*2+1,2),g4=r=>r()<0.5?'ms':'kmin';
function sp(r,sys,a,b){var o=pickWho(r,sys);return {k:'sp',sys,w:o.w,s:o.s,t:r.int(a,b)};}
// a journey for a graph question, with someone believable to make it
function gj(r,n,stop,k){var J=journey(r,g4(r),n,stop),w=J&&whoFor(J,r);return w?{k,J,w}:null;}
var levels={
  bronze:{label:'Bronze',templates:[
    W(4,r=>sp(r,'kmh',2,6)),
    W(4,r=>{var o=sp(r,'ms',4,40);if(o.w===WHO.swimmer) o.t=r.int(10,60);if(o.w===WHO.car) o.t=r.int(4,20);return o.s*o.t>3000?null:o;}),
    W(1,r=>sp(r,'cms',2,10))
  ]},
  silver:{label:'Silver',templates:[
    W(3,r=>{var o=pickWho(r,'kmh');return {k:'ds',sys:'kmh',w:o.w,s:Q(o.s),t:hh(r)};}),
    W(2,r=>{var o=pickWho(r,'ms');return {k:'ds',sys:'ms',w:o.w,s:Q(o.s),t:Q(r.int(2,12)*5)};}),
    W(3,r=>{var ms=r()<0.5,o=pickWho(r,ms?'ms':'kmh');return {k:'tm',sys:ms?'ms':'kmh',w:o.w,s:Q(o.s),t:ms?Q(r.int(2,12)*5):r()<0.6?Q(r.int(2,5)):Q(r.int(1,5)*2+1,2)};}),
    W(3,r=>{var o=pickWho(r,'kmh'),m=r.pick(o.s>200?[15,20,30,45,90]:[6,10,12,15,20,30,40,45,90]),d=Q(o.s*m,60);return nice(d)&&qv(d)>=1?{k:'mn',w:o.w,s:o.s,m,ask:r()<0.5?'d':'s'}:null;}),
    W(2,r=>{var ms=r.pick([5,10,15,20,25,30,35,40,12.5,2.5,7.5]),w=r()<0.5?null:ms<=9?WHO.runner:ms<=20?WHO.cyclist:ms>=10?WHO.car:null;return {k:'cv',ms:F(ms*2,2),to:r()<0.5?'ms':'kh',w};})
  ]},
  gold:{label:'Gold',templates:[
    W(3,r=>{var n=r.int(3,4),z=gj(r,n,r.int(0,n-1),'gs');if(!z) return null;var S=secs(z.J),i=r.pick(S.map((s,i)=>i).filter(i=>S[i].dd[0]));z.sec=i;return nice(spd(z.J,S[i]))?z:null;}),
    W(2,r=>gj(r,3,r.int(1,2),'gst')),
    W(2,r=>{var n=r.int(3,4),z=gj(r,n,r.int(0,n-1),'gf');if(!z) return null;var v=secs(z.J).map(s=>spd(z.J,s)),mx=Math.max(...v.map(qv));return v.filter(x=>qv(x)===mx).length===1&&v.every(nice)?z:null;}),
    W(3,r=>{var z=gj(r,3,r.int(0,1),'ga'),e=z&&z.J.pts[3];return z&&nice(qd(qm(F(e[1]),Q(z.J.tu==='min'?60:1)),F(e[0])))?z:null;}),
    W(2,r=>{var u=r()<0.5?'h':'min',o=pickWho(r,'kmh'),legs=[],TD=Q(0),TT=Q(0),i,t,d;if(o.w===WHO.plane) return null;
      for(i=0;i<3;i++){t=i===1?(u==='h'?Q(r.int(1,3),2):Q(r.pick([10,15,20,30]))):u==='h'?Q(r.int(1,6),2):Q(r.pick([10,15,20,30,40,45,60]));
        d=i===1?Q(0):qm(Q(o.s+r.int(-2,2)*(o.s>40?5:2)),u==='h'?t:qd(t,Q(60)));if(i!==1&&(!nice(d)||qv(d)<1)) return null;legs.push({d,t});TD=qa(TD,d);TT=qa(TT,t);}
      return qd(TD,u==='h'?TT:qd(TT,Q(60)))[1]===1?{k:'av',w:o.w,legs,u}:null;})
  ]}
};
L.register({
  id:'speed-distance-time',
  title:'Speed, distance and time',
  equation:true,
  tip:'Type the number and its unit, like <kbd>12 m/s</kbd>, <kbd>2.5 h</kbd> or <kbd>45 km/h</kbd>. For “which section”, type the letter.',
  instruction:{bronze:'Speed = distance ÷ time. Write the unit with every answer: km/h, m/s or cm/s.',
    silver:'Use the formula triangle: distance = speed × time, time = distance ÷ speed. Change minutes into hours before you use a speed in km/h.',
    gold:'On a distance–time graph the gradient is the speed and a flat line means stopped. Average speed = total distance ÷ total time.'},
  levels,util:{graph,read,readUnit},
  make:z=>z&&make(z)
});
})();
