/* Skill (Physics, Grades 6–8): speed, distance and time. The reference for the science generators (subject: science).
 Bronze: speed = distance ÷ time, whole numbers, one unit system per question (m and s, km and h, cm and s).
 Silver: distance = speed × time and time = distance ÷ speed (the formula triangle drawn in the worked solutions),
 minutes into hours, km/h to m/s and back. Gold: distance–time graphs drawn to scale (the speed of a section from its
 gradient, how long a stop lasts, the fastest section, the average speed of the whole journey) and the average speed of
 a journey told in words. Every quantity is an exact fraction (LLWS.frac), so answers never pick up rounding errors;
 every answer carries its unit, and online a typed unit is read and checked here (km/h, m/s, min, h ...), so q.unitGuard
 is set and static/js/worksheets/units.js leaves these questions alone.
 Worked solutions: formula → substitute → answer with unit, colour-coded (distance blue, time orange, speed pink).
 Tests: tests/worksheets-speed-distance-time.test.js */
(()=>{
'use strict';
var L=typeof module!=='undefined'&&module.exports?require('./engine.js'):window.LLWS;
const fr=L.frac,F=fr.F,ab=Math.abs;
const Q=(n,d)=>F(n,d||1),qm=fr.mul,qd=fr.div,qa=fr.add,qs=fr.sub,qe=fr.eq,qv=fr.val;
// 2.5, 12, 0.25 (exact decimals), else 1/3 as a fraction
const nT=a=>fr.text(F(a),true);
// ── units: each unit is a dimension (L length, T time, V speed) and a factor to metres, seconds or m/s ──
const U={m:['L',Q(1)],km:['L',Q(1000)],cm:['L',Q(1,100)],s:['T',Q(1)],min:['T',Q(60)],h:['T',Q(3600)],'m/s':['V',Q(1)],'km/h':['V',Q(5,18)],'cm/s':['V',Q(1,100)]};
const UW={m:'metres',km:'kilometres',cm:'centimetres',s:'seconds',min:'minutes',h:'hours','m/s':'metres per second','km/h':'kilometres per hour','cm/s':'centimetres per second'};
const DIM={L:'distance',T:'time',V:'speed'};
const qty=(v,u)=>`${nT(v)} ${u}`;
// a time in words for questions: 3 hours, 1 hour, 2.5 hours, 40 s
const tW=(v,u)=>u==='h'?`${nT(v)} hour${qe(F(v),Q(1))?'':'s'}`:u==='min'?`${nT(v)} minute${qe(F(v),Q(1))?'':'s'}`:qty(v,u);
// ── colour spans: distance blue, time orange, speed pink ──
const cD=h=>`<b class="sdt-d">${h}</b>`,cT=h=>`<b class="sdt-t">${h}</b>`,cS=h=>`<b class="sdt-s">${h}</b>`;
const row=(c,lab,h)=>({k:'sd',html:`<span class="sdt-row sdt-r${c}"><span class="sdt-chip">${lab}</span><span class="ws-m sdt-line">${h}</span></span>`});
const vis=h=>({k:'sd',html:`<div class="sdt-row sdt-vis">${h}</div>`});
// ── the formula triangle: d on top, s × t below; the letter you want is covered (pink) ──
function tri(want){
  var c=l=>l===want?' sdt-want':'';
  return `<svg class="sdt-tri" viewBox="0 0 120 92" aria-hidden="true"><path class="sdt-trp" d="M60 6 114 86H6z"/><path class="sdt-trl" d="M26 56H94M60 56V86"/>`+
    `<circle class="sdt-trc${c('d')}" cx="60" cy="38" r="13"/><circle class="sdt-trc${c('s')}" cx="40" cy="72" r="11"/><circle class="sdt-trc${c('t')}" cx="80" cy="72" r="11"/>`+
    `<text class="sdt-trt sdt-trd${c('d')}" x="60" y="44">d</text><text class="sdt-trt sdt-trs${c('s')}" x="40" y="77">s</text><text class="sdt-trt sdt-trtt${c('t')}" x="80" y="77">t</text>`+
    `<text class="sdt-trx" x="60" y="76">×</text></svg>`+
    `<span class="sdt-trk">${want==='d'?`cover ${cD('d')}: d = ${cS('s')} × ${cT('t')}`:want==='t'?`cover ${cT('t')}: t = ${cD('d')} ÷ ${cS('s')}`:`cover ${cS('s')}: s = ${cD('d')} ÷ ${cT('t')}`}</span>`;
}
// ── little vehicles (decorative, aria-hidden): who is moving in the question ──
const VEH={
  car:'<path class="vb" d="M3 20V16Q3 13 6 12.5L10 7.5Q12 5.5 15 5.5H27Q30 5.5 32 8L35 12H40Q44 12 44 16V20Z"/><path class="vw" d="M12 11.5 15 8H21V11.5ZM23 8H27.5L30 11.5H23Z"/><circle class="vt" cx="12" cy="20.5" r="4"/><circle class="vt" cx="35" cy="20.5" r="4"/>',
  bus:'<rect class="vb" x="3" y="4" width="40" height="16" rx="3"/><path class="vw" d="M7 7h6v5H7zM15 7h6v5h-6zM23 7h6v5h-6zM31 7h8v5h-8z"/><circle class="vt" cx="11" cy="20.5" r="3.6"/><circle class="vt" cx="35" cy="20.5" r="3.6"/>',
  train:'<path class="vb" d="M3 20V6Q3 4 5 4H34Q42 4 45 13V20Z"/><path class="vw" d="M7 7h6v5H7zM16 7h6v5h-6zM25 7h6v5h-6zM35 7h3.5l3 5H35z"/><path class="vr" d="M1 24.5H47"/><circle class="vt" cx="10" cy="21.5" r="2.6"/><circle class="vt" cx="19" cy="21.5" r="2.6"/><circle class="vt" cx="32" cy="21.5" r="2.6"/>',
  plane:'<path class="vb" d="M4 12Q4 9.5 8 9.5H38Q45 10 46 13Q45 15.5 38 15.5H8Q4 15.5 4 12Z"/><path class="vw2" d="M18 13 26 2h5l-4 11zM18 13l8 10h5l-4-10zM5 10 2 4h4l5 6z"/><path class="vw" d="M36 11h4l2 2h-6z"/>',
  bike:'<circle class="vt vt-o" cx="10" cy="17" r="6.5"/><circle class="vt vt-o" cx="36" cy="17" r="6.5"/><path class="vf" d="M10 17 17 7h13l6 10M17 7l6 10 7-10M15 4.5h5M30 7l-1.5-3H33"/><circle class="vh" cx="21.5" cy="2.8" r="2.3"/>',
  runner:'<circle class="vh" cx="28" cy="4" r="3.2"/><path class="vf" d="M27 8 22 16M27 9.5 33 13l4-2M26 10l-6 1-3 4M22 16l6 4 1 5M22 16l-6 5-4-1"/>',
  swimmer:'<circle class="vh" cx="13" cy="12" r="3.2"/><path class="vf" d="M16 14Q24 6 33 10M17 15H34"/><path class="vr" d="M1 18q4-3 8 0t8 0 8 0 8 0 8 0 8 0"/>',
  boat:'<path class="vb" d="M3 14H44L39 21H8Z"/><path class="vw2" d="M14 14V8H30V14Z"/><path class="vw" d="M17 9.5h4v3h-4zM23 9.5h4v3h-4z"/><path class="vr" d="M1 24q4-3 8 0t8 0 8 0 8 0 8 0 8 0"/>',
  toy:'<path class="vb" d="M6 18V13Q6 10.5 9 10.5L13 6.5H31L35 10.5H38Q41 10.5 41 13V18Z"/><circle class="vt" cx="14" cy="19" r="3.4"/><circle class="vt" cx="33" cy="19" r="3.4"/><path class="vw" d="M15 10.5 17 8.5H29L31 10.5Z"/>'
};
const veh=(v,c)=>`<svg class="sdt-veh sdt-v${c}" viewBox="-6 0 54 26" aria-hidden="true"><path class="vs" d="M-5 9h6M-6 14h5M-4 19h6"/>${VEH[v]}</svg>`;
// who moves, how they move, the unit system, a believable range of speeds, a colour (1 to 6)
const WHO={
  cyclist:{n:'a cyclist',v:'rides',g:'bike',c:1},runner:{n:'a runner',v:'runs',g:'runner',c:2},swimmer:{n:'a swimmer',v:'swims',g:'swimmer',c:3},
  car:{n:'a car',v:'travels',g:'car',c:4},bus:{n:'a bus',v:'travels',g:'bus',c:5},train:{n:'a train',v:'travels',g:'train',c:6},
  plane:{n:'a plane',v:'flies',g:'plane',c:1},ferry:{n:'a ferry',v:'sails',g:'boat',c:3},toy:{n:'a toy car',v:'rolls',g:'toy',c:5}
};
// [who, distance unit, time unit, speed range [lo, hi], step of the speed]
const KMH=[['cyclist',12,30,1],['car',40,110,5],['bus',30,60,2],['train',80,240,10],['plane',500,900,50],['ferry',16,40,2]];
const MS=[['runner',3,9,1],['swimmer',1,2,1],['cyclist',4,12,1],['car',10,30,1]];
const CMS=[['toy',20,60,5]];
const The=w=>w.n.replace(/^a /,'the ');
const cap=s=>s[0].toUpperCase()+s.slice(1);
function pickWho(r,sys){var o=r.pick(sys==='kmh'?KMH:sys==='cms'?CMS:MS),k=Math.floor((o[2]-o[1])/o[3]);return {w:WHO[o[0]],s:o[1]+o[3]*r.int(0,k)};}
const SYS={kmh:['km','h','km/h'],ms:['m','s','m/s'],cms:['cm','s','cm/s']};

// ── distance–time graphs, drawn to scale. J = {pts:[[t, d], ...] in the axis units, tu, du, ts, ds} ──
function graph(J,hi){
  var W=300,H=206,x0=46,y0=172,gw=240,gh=150,tc=J.tn,dc=J.dn,sx=gw/tc,sy=gh/dc;
  var X=t=>+(x0+qv(F(t))/qv(J.ts)*sx).toFixed(1),Y=d=>+(y0-qv(F(d))/qv(J.ds)*sy).toFixed(1),o='',i;
  for(i=0;i<=tc;i++) o+=`<line class="sdt-gl" x1="${+(x0+i*sx).toFixed(1)}" x2="${+(x0+i*sx).toFixed(1)}" y1="${y0}" y2="${y0-gh}"/>`;
  for(i=0;i<=dc;i++) o+=`<line class="sdt-gl" x1="${x0}" x2="${x0+gw}" y1="${+(y0-i*sy).toFixed(1)}" y2="${+(y0-i*sy).toFixed(1)}"/>`;
  o+=`<path class="sdt-ax" d="M${x0} ${y0-gh-8}V${y0}H${x0+gw+8}"/>`;
  for(i=0;i<=tc;i++) o+=`<text class="sdt-nx" x="${+(x0+i*sx).toFixed(1)}" y="${y0+13}">${nT(qm(J.ts,Q(i)))}</text>`;
  for(i=1;i<=dc;i++) o+=`<text class="sdt-ny" x="${x0-5}" y="${+(y0-i*sy+3).toFixed(1)}">${nT(qm(J.ds,Q(i)))}</text>`;
  o+=`<text class="sdt-al" x="${x0+gw/2}" y="${H-2}">Time (${J.tu})</text><text class="sdt-al" transform="translate(11 ${y0-gh/2}) rotate(-90)">Distance (${J.du})</text>`;
  if(hi!=null){var a=J.pts[hi],b=J.pts[hi+1];
    o+=`<path class="sdt-run" d="M${X(a[0])} ${Y(a[1])}H${X(b[0])}"/>`+(qe(a[1],b[1])?'':`<path class="sdt-rise" d="M${X(b[0])} ${Y(a[1])}V${Y(b[1])}"/>`);}
  o+=`<polyline class="sdt-jn" points="${J.pts.map(p=>X(p[0])+','+Y(p[1])).join(' ')}"/>`;
  J.pts.forEach(p=>{o+=`<circle class="sdt-pt" cx="${X(p[0])}" cy="${Y(p[1])}" r="3.2"/>`;});
  for(i=0;i<J.pts.length-1;i++){var p=J.pts[i],q=J.pts[i+1],mx=(X(p[0])+X(q[0]))/2,my=(Y(p[1])+Y(q[1]))/2,fl=qe(p[1],q[1]);
    o+=`<g class="sdt-sec${hi===i?' sdt-on':''}"><circle cx="${+mx.toFixed(1)}" cy="${+(my-(fl?12:0)).toFixed(1)}" r="8.5"/><text x="${+mx.toFixed(1)}" y="${+(my-(fl?12:0)+3.6).toFixed(1)}">${'ABCD'[i]}</text></g>`;}
  return `<svg class="sdt-g" viewBox="0 0 ${W} ${H}" aria-hidden="true">${o}</svg>`;
}
// the graph in words, for screen readers and for the sheet's text (and the tests)
const gText=J=>`Distance–time graph: ${J.pts.map((p,i)=>(i?`section ${'ABCD'[i-1]} to `:'starts at ')+`(${nT(p[0])} ${J.tu}, ${nT(p[1])} ${J.du})`).join(', ')}.`;
// sections: [t0, d0, t1, d1, dt, dd]
const secs=J=>J.pts.slice(1).map((q,i)=>{var p=J.pts[i];return {t0:F(p[0]),d0:F(p[1]),t1:F(q[0]),d1:F(q[1]),dt:qs(F(q[0]),F(p[0])),dd:qs(F(q[1]),F(p[1]))};});
// speed of a section in the answer unit (m/s, or km/h when the time axis is in minutes)
const spd=(J,s)=>J.tu==='min'?qm(qd(s.dd,s.dt),Q(60)):qd(s.dd,s.dt);
const SU=J=>J.tu==='min'?'km/h':'m/s';
// a nice answer: a whole number or at most 2 decimal places
const nice=a=>{a=F(a);return a[1]===1||(fr.ends(a)&&100%a[1]===0)||[2,4,5,10,20,25,50,100].includes(a[1]);};
function journey(r,sys,n,stopAt){
  // grid steps: m and s: time 2, 5 or 10 s per square, distance 10, 20, 50 or 100 m; km and min: 5, 10 or 15 min, 1, 2 or 5 km
  var ms=sys==='ms',ts=Q(ms?r.pick([2,5,10]):r.pick([5,10,15])),ds=Q(ms?r.pick([10,20,50,100]):r.pick([1,2,5])),pts=[[Q(0),Q(0)]],t=0,d=0;
  for(var i=0;i<n;i++){var tc=r.int(1,3),dc=i===stopAt?0:r.int(1,3);t+=tc;d+=dc;pts.push([qm(ts,Q(t)),qm(ds,Q(d))]);}
  if(t>10||d>8) return null;
  var tn=Math.max(t,r.int(t,Math.min(10,t+1))),dn=Math.max(d+(r()<0.5?1:0),4);if(dn>8) dn=8;
  return {pts,tu:ms?'s':'min',du:ms?'m':'km',ts,ds,tn,dn,sys};
}
// who could make this journey: the fastest section decides (a swimmer up to 2 m/s, a runner up to 9 m/s ...)
function whoFor(J,r){
  var mx=Math.max(...secs(J).map(s=>qv(spd(J,s)))),L2=J.tu==='min'?[[30,['cyclist']],[60,['bus','cyclist']],[120,['car','bus']],[240,['train']]]:[[2,['swimmer','toy']],[9,['runner']],[15,['cyclist']],[35,['car']]];
  for(var i=0;i<L2.length;i++) if(mx<=L2[i][0]) return WHO[r.pick(L2[i][1].filter(x=>!(x==='toy'&&J.du!=='m')))];
  return null;
}
// ── one question from its plan ──
const no=(kind,feedback)=>({correct:false,kind,feedback}),YES={correct:true,feedback:'Correct!'};
function make(z){
  var k=z.k,st=[],q={k},txt,h='',A,AU,alt=[];
  const fin=x=>st.push({k:'sd',html:`<span class="sdt-row sdt-fin"><span class="ws-m">${x}</span></span>`});
  const Vq=(w,t)=>`<span class="sdt-qv">${veh(w.g,w.c)}<span class="ws-m sdt-q">${t}</span></span>`;
  if(k==='sp'){ // bronze: speed = distance ÷ time
    var S=SYS[z.sys],s=Q(z.s),t=Q(z.t),d=qm(s,t),w=z.w;A=s;AU=S[2];Object.assign(q,{d,t,s,du:S[0],tu:S[1]});
    txt=`${cap(w.n)} ${w.v} ${qty(d,S[0])} in ${tW(t,S[1])}. Work out the average speed of ${The(w)}.`;h=Vq(w,txt);
    st.push(row('f','formula',`speed = ${cD('distance')} ÷ ${cT('time')}`),row('n','substitute',`speed = ${cD(qty(d,S[0]))} ÷ ${cT(qty(t,S[1]))}`),
      row('a','answer',`${nT(d)} ÷ ${nT(t)} = ${cS(qty(s,S[2]))} <small>(${S[0]} ÷ ${S[1]} gives ${S[2]})</small>`));
    alt=[qd(t,d),qm(d,t)];
  } else if(k==='ds'||k==='tm'){ // silver: d = s × t, t = d ÷ s
    var S2=SYS[z.sys],s2=F(z.s),t2=F(z.t),d2=qm(s2,t2),w2=z.w;Object.assign(q,{d:d2,t:t2,s:s2,du:S2[0],tu:S2[1]});
    if(k==='ds'){A=d2;AU=S2[0];txt=`${cap(w2.n)} ${w2.v} at an average speed of ${qty(s2,S2[2])} for ${tW(t2,S2[1])}. How far does ${The(w2)} travel?`;
      st.push(vis(tri('d')),row('f','formula',`${cD('distance')} = ${cS('speed')} × ${cT('time')}`),row('n','substitute',`distance = ${cS(qty(s2,S2[2]))} × ${cT(qty(t2,S2[1]))}`),
        row('a','answer',`${nT(s2)} × ${nT(t2)} = ${cD(qty(d2,S2[0]))}`));alt=[qd(s2,t2),qd(t2,s2)];}
    else{A=t2;AU=S2[1];txt=`${cap(w2.n)} ${w2.v} ${qty(d2,S2[0])} at an average speed of ${qty(s2,S2[2])}. How long does it take? Give your answer in ${UW[S2[1]]}.`;
      st.push(vis(tri('t')),row('f','formula',`${cT('time')} = ${cD('distance')} ÷ ${cS('speed')}`),row('n','substitute',`time = ${cD(qty(d2,S2[0]))} ÷ ${cS(qty(s2,S2[2]))}`),
        row('a','answer',`${nT(d2)} ÷ ${nT(s2)} = ${cT(qty(t2,S2[1]))}`));alt=[qm(d2,s2),qd(s2,d2)];}
    h=Vq(w2,txt);
  } else if(k==='mn'){ // silver: minutes into hours first
    var w3=z.w,s3=Q(z.s),mins=Q(z.m),hrs=qd(mins,Q(60)),d3=qm(s3,hrs);Object.assign(q,{s:s3,m:mins,d:d3,ask:z.ask});
    var conv=row('c','convert',`${cT(nT(mins)+' minutes')} = ${nT(mins)} ÷ 60 hours = ${cT(qty(hrs,'h'))}`);
    if(z.ask==='d'){A=d3;AU='km';txt=`${cap(w3.n)} ${w3.v} at an average speed of ${qty(s3,'km/h')} for ${nT(mins)} minutes. How far does ${The(w3)} travel, in kilometres?`;
      st.push(conv,row('f','formula',`${cD('distance')} = ${cS('speed')} × ${cT('time')}`),row('n','substitute',`distance = ${cS(qty(s3,'km/h'))} × ${cT(fr.ends(hrs)?qty(hrs,'h'):nT(mins)+'/60 h')}`),
        row('a','answer',`${cD(qty(d3,'km'))}`));
      alt=[qm(s3,mins),qm(s3,qd(mins,Q(100)))];}
    else{A=s3;AU='km/h';txt=`${cap(w3.n)} ${w3.v} ${qty(d3,'km')} in ${nT(mins)} minutes. Work out the average speed in km/h.`;
      st.push(conv,row('f','formula',`speed = ${cD('distance')} ÷ ${cT('time')}`),row('n','substitute',`speed = ${cD(qty(d3,'km'))} ÷ ${cT(fr.ends(hrs)?qty(hrs,'h'):nT(mins)+'/60 h')}`),
        row('a','answer',`${cS(qty(s3,'km/h'))} <small>(check: in 1 hour, ${60/z.m} × ${nT(d3)} km = ${nT(s3)} km)</small>`));
      alt=[qd(d3,mins),qd(d3,qd(mins,Q(100)))];}
    h=Vq(w3,txt);
  } else if(k==='cv'){ // silver: km/h and m/s
    var ms=Q(z.ms),kh=qm(ms,Q(18,5));Object.assign(q,{ms,kh,to:z.to});
    var one=row('c','1 m/s',`1 m/s = 3600 m in an hour = 3.6 km/h`);
    if(z.to==='ms'){A=ms;AU='m/s';txt=z.w?`${cap(z.w.n)} ${z.w.v} at ${qty(kh,'km/h')}. Convert this speed to m/s.`:`Convert ${qty(kh,'km/h')} to m/s.`;
      st.push(row('f','km/h → m/s',`${cS('km')} × 1000 to get metres, ÷ 3600 to get per second: the same as ÷ 3.6`),one,row('n','substitute',`${nT(kh)} × 1000 ÷ 3600 = ${nT(kh)} ÷ 3.6`),row('a','answer',cS(qty(ms,'m/s'))));
      alt=[qm(kh,Q(18,5)),qd(qm(kh,Q(1000)),Q(60))];}
    else{A=kh;AU='km/h';txt=z.w?`${cap(z.w.n)} ${z.w.v} at ${qty(ms,'m/s')}. Convert this speed to km/h.`:`Convert ${qty(ms,'m/s')} to km/h.`;
      st.push(row('f','m/s → km/h',`× 3600 to get metres per hour, ÷ 1000 to get kilometres: the same as × 3.6`),one,row('n','substitute',`${nT(ms)} × 3600 ÷ 1000 = ${nT(ms)} × 3.6`),row('a','answer',cS(qty(kh,'km/h'))));
      alt=[qd(ms,Q(18,5)),qm(ms,Q(60))];}
    h=z.w?Vq(z.w,txt):`<span class="ws-m sdt-q">${txt}</span>`;
  } else if(k==='av'){ // gold: a journey told in words
    var w4=z.w,legs=z.legs,TD=Q(0),TT=Q(0),u=z.u;Object.assign(q,{legs,u});
    var parts=legs.map((l,i)=>{TD=qa(TD,F(l.d));TT=qa(TT,F(l.t));return l.d[0]?`${i===legs.length-1?'then ':''}${w4.v} ${qty(l.d,'km')} in ${tW(l.t,u)}`:`stops for ${tW(l.t,u)}`;});
    var TTh=u==='min'?qd(TT,Q(60)):TT;A=qd(TD,TTh);AU='km/h';q.TD=TD;q.TT=TT;
    txt=`${cap(w4.n)} ${parts.join(', ')}. Work out the average speed for the whole journey, in km/h.`;h=Vq(w4,txt);
    st.push(row('f','formula',`average speed = ${cD('total distance')} ÷ ${cT('total time')}`),
      row('n','total distance',legs.filter(l=>l.d[0]).map(l=>nT(l.d)).join(' + ')+` = ${cD(qty(TD,'km'))}`),
      row('n','total time',legs.map(l=>nT(l.t)).join(' + ')+` = ${cT(tW(TT,u))} <small>(the stop counts)</small>`));
    if(u==='min') st.push(row('c','convert',`${nT(TT)} minutes = ${nT(TT)} ÷ 60 = ${cT(qty(TTh,'h'))}`));
    st.push(row('a','answer',`${nT(TD)} ÷ ${nT(TTh)} = ${cS(qty(A,'km/h'))}`));
    var moving=legs.filter(l=>l.d[0]),mt=moving.reduce((a,l)=>qa(a,F(l.t)),Q(0));if(u==='min') mt=qd(mt,Q(60));
    var mean=moving.reduce((a,l)=>qa(a,qd(F(l.d),u==='min'?qd(F(l.t),Q(60)):F(l.t))),Q(0));
    q.noStop=qd(TD,mt);q.mean=qd(mean,Q(moving.length));
  } else { // gold: distance–time graphs
    var J=z.J,S3=secs(J),who=z.w;Object.assign(q,{J,ask:z.ask,sec:z.sec});
    if(k==='gs'){var sc=S3[z.sec],v=spd(J,sc);A=v;AU=SU(J);q.sc=sc;
      txt=`The graph shows ${The(who)}’s journey. Work out the speed of ${The(who)} in section ${'ABCD'[z.sec]}${J.tu==='min'?', in km/h':''}.`;
      st.push(row('r','read',`section ${'ABCD'[z.sec]}: from ${cT(qty(sc.t0,J.tu))} to ${cT(qty(sc.t1,J.tu))}, from ${cD(qty(sc.d0,J.du))} to ${cD(qty(sc.d1,J.du))}`),
        row('n','change',`${cD('distance')} ${nT(sc.d1)} − ${nT(sc.d0)} = ${cD(qty(sc.dd,J.du))}, ${cT('time')} ${nT(sc.t1)} − ${nT(sc.t0)} = ${cT(qty(sc.dt,J.tu))}`),
        vis(graph(J,z.sec)));
      if(J.tu==='min') st.push(row('c','convert',`${nT(sc.dt)} minutes = ${nT(sc.dt)} ÷ 60 = ${cT(qty(qd(sc.dt,Q(60)),'h'))}`));
      st.push(row('f','gradient',`speed = gradient = ${cD(nT(sc.dd))} ÷ ${cT(J.tu==='min'?nT(qd(sc.dt,Q(60))):nT(sc.dt))} = ${cS(qty(v,AU))}`));
      alt=[qd(sc.d1,J.tu==='min'?qd(sc.t1,Q(60)):sc.t1),qd(sc.dt,sc.dd),qd(sc.dd,sc.dt)];}
    else if(k==='gst'){var si=S3.findIndex(s=>!s.dd[0]),ss=S3[si];A=ss.dt;AU=J.tu;q.ss=ss;q.si=si;
      txt=`The graph shows ${The(who)}’s journey. For how long is ${The(who)} stopped?`;
      st.push(row('r','flat',`a flat line means the distance does not change: stopped. That is section ${'ABCD'[si]}`),vis(graph(J,si)),
        row('n','time',`from ${cT(qty(ss.t0,J.tu))} to ${cT(qty(ss.t1,J.tu))}: ${nT(ss.t1)} − ${nT(ss.t0)} = ${cT(qty(ss.dt,J.tu))}`));
      alt=[ss.t1,ss.t0];}
    else if(k==='gf'){var sp2=S3.map(s=>spd(J,s)),best=sp2.reduce((b,x,i)=>qv(x)>qv(sp2[b])?i:b,0);A='ABCD'[best];AU='';q.best=best;q.speeds=sp2;
      txt=`The graph shows ${The(who)}’s journey. In which section is ${The(who)} moving fastest?`;
      st.push(row('r','steepest',`the steeper the line, the faster: speed = gradient`),
        ...S3.map((s,i)=>row(i===best?'a':'n',`section ${'ABCD'[i]}`,s.dd[0]?`${cD(qty(s.dd,J.du))} in ${cT(qty(s.dt,J.tu))}: ${cS(qty(sp2[i],SU(J)))}`:'flat: stopped')),vis(graph(J,best)));}
    else{var TD2=J.pts[J.pts.length-1][1],TT2=J.pts[J.pts.length-1][0],TTh2=J.tu==='min'?qd(TT2,Q(60)):TT2;A=qd(TD2,TTh2);AU=SU(J);Object.assign(q,{TD:TD2,TT:TT2});
      txt=`The graph shows ${The(who)}’s whole journey. Work out the average speed for the whole journey${J.tu==='min'?', in km/h':''}.`;
      st.push(row('f','formula',`average speed = ${cD('total distance')} ÷ ${cT('total time')}`),
        row('r','read',`the journey ends at ${cT(qty(TT2,J.tu))} and ${cD(qty(TD2,J.du))}, stops included`),vis(graph(J,null)));
      if(J.tu==='min') st.push(row('c','convert',`${nT(TT2)} minutes = ${nT(TT2)} ÷ 60 = ${cT(qty(TTh2,'h'))}`));
      st.push(row('a','answer',`${nT(TD2)} ÷ ${nT(TTh2)} = ${cS(qty(A,AU))}`));
      var mv=S3.filter(s=>s.dd[0]),mt2=mv.reduce((a,s)=>qa(a,s.dt),Q(0));if(J.tu==='min') mt2=qd(mt2,Q(60));q.noStop=qd(TD2,mt2);
      q.mean=qd(mv.reduce((a,s)=>qa(a,spd(J,s)),Q(0)),Q(mv.length));}
    h=`<span class="sdt-qv sdt-qg">${veh(who.g,who.c)}<span class="ws-m sdt-q">${txt}</span></span><span class="sdt-sr">${gText(J)}</span>${graph(J)}`;
    txt+=' ('+gText(J)+')';
    if(k!=='gf') fin(cS(qty(A,AU)));else fin(`section ${A} <small>(the steepest)</small>`);
  }
  if(!txt||A==null) return null;
  if(k!=='gs'&&k!=='gst'&&k!=='gf'&&k!=='ga') fin(AU?qty(A,AU):A);
  if(typeof A!=='string'&&!nice(A)) return null;
  var at=typeof A==='string'?'Section '+A:qty(A,AU);
  Object.assign(q,{answer:A,unit:AU,alt,text:txt,steps:st,answerText:at,html:h,answerHtml:`<span class="ws-m sdt-a">${at}</span>`,unitGuard:true});
  q.check=s=>check(q,s);
  return q;
}
// ── reading answers: a number (5, 2.5, 1/3, 2 1/2) and an optional unit; or 2 h 30 min; or a section letter ──
const UA=[['km/h',/^(km\/h|kmh|kph|km\/hr|km h-1|km h\^-1|kmh-1|km per hour|kilometres? per hour|kilometers? per hour)$/],['m/s',/^(m\/s|ms-1|m s-1|ms\^-1|m s\^-1|mps|m per second|metres? per second|meters? per second)$/],
  ['cm/s',/^(cm\/s|cms-1|cm s-1|cm per second|centimetres? per second|centimeters? per second)$/],['km',/^(km|kms|kilometres?|kilometers?)$/],['cm',/^(cm|centimetres?|centimeters?)$/],
  ['m',/^(m|metres?|meters?)$/],['min',/^(min|mins|minutes?)$/],['h',/^(h|hr|hrs|hours?)$/],['s',/^(s|sec|secs|seconds?)$/]];
function readUnit(s){s=s.trim().replace(/\.$/,'').replace(/\s+/g,' ');if(!s) return '';for(var i=0;i<UA.length;i++) if(UA[i][1].test(s)) return UA[i][0];return null;}
function read(input){
  var s=String(input==null?'':input).toLowerCase().replace(/[−–—]/g,'-').replace(/,/g,'').replace(/\s+/g,' ').trim().replace(/^(speed|average speed|distance|time|s|v|d|t)\s*=\s*/,'');
  if(!s) return {err:'Type your answer first.'};
  var m=s.match(/^(\d+(?:\.\d+)?)\s*(h|hr|hrs|hours?)\s*(?:and\s*)?(\d+(?:\.\d+)?)\s*(min|mins|minutes?)$/);
  if(m){var a=L.readNumber(m[1]),b=L.readNumber(m[3]);return {n:qa(a.n,qd(b.n,Q(60))),u:'h'};}
  m=s.match(/^(-?\d+(?:\.\d+)?(?: \d+\/\d+|\/\d+)?|\d+ ?½)\s*(.*)$/);
  if(!m) return {err:'Start with the number, then the unit, like 12 m/s or 2.5 h.'};
  var r=L.readNumber(m[1]);if(r.err) return {err:r.err};
  var u=readUnit(m[2]);if(u===null) return {err:`I can’t read the unit “${m[2].trim()}”. Use m, km, s, min, h, m/s or km/h.`};
  return {n:r.n,u};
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
    if(qe(qm(v,a[1]),qm(want,b[1]))) return no('unit',`That is the right ${DIM[b[0]]}, but give it in ${UW[wu]} (${wu}).`);
    return no('unit',`Give the answer in ${UW[wu]} (${wu}), not ${r.u}.`);
  }
  if(qe(v,want)) return YES;
  if(Math.abs(qv(v)-qv(want))<0.006*Math.max(1,qv(want))&&!fr.ends(want)) return YES; // a well-rounded recurring decimal (never asked, but kind)
  return no('wrong',diag(q,v));
}
function diag(q,v){
  var k=q.k,is=x=>x!=null&&qe(v,F(x));
  if(k==='sp'){if(is(q.alt[0])) return 'That is time ÷ distance. Speed = distance ÷ time: the distance goes first.';if(is(q.alt[1])) return 'Divide, do not multiply: speed = distance ÷ time.';return `Speed = distance ÷ time: ${nT(q.d)} ÷ ${nT(q.t)}.`;}
  if(k==='ds'){if(is(q.alt[0])||is(q.alt[1])) return 'Cover d in the formula triangle: distance = speed × time. Multiply.';return `Distance = speed × time: ${nT(q.s)} × ${nT(q.t)}.`;}
  if(k==='tm'){if(is(q.alt[0])) return 'Cover t in the formula triangle: time = distance ÷ speed. Divide.';if(is(q.alt[1])) return 'That is speed ÷ distance. Time = distance ÷ speed.';return `Time = distance ÷ speed: ${nT(q.d)} ÷ ${nT(q.s)}.`;}
  if(k==='mn'){if(is(q.alt[0])) return 'The speed is per hour, so change the minutes into hours first: divide by 60.';if(is(q.alt[1])) return `${nT(q.m)} minutes is not ${nT(qd(q.m,Q(100)))} hours: there are 60 minutes in an hour, so divide by 60.`;return 'Change the minutes into hours (÷ 60) first, then use the formula.';}
  if(k==='cv'){if(is(q.alt[0])) return q.to==='ms'?'Going from km/h to m/s the number gets smaller: divide by 3.6.':'Going from m/s to km/h the number gets bigger: multiply by 3.6.';
    if(is(q.alt[1])) return 'An hour is 3600 seconds, not 60. Use × 3.6 or ÷ 3.6.';return q.to==='ms'?'Divide the km/h by 3.6.':'Multiply the m/s by 3.6.';}
  if(k==='av'||k==='ga'){if(is(q.mean)&&!qe(q.mean,q.answer)) return 'That is the mean of the speeds. Average speed = total distance ÷ total time.';
    if(is(q.noStop)&&!qe(q.noStop,q.answer)) return 'Include the time spent stopped: it is part of the journey time.';return 'Add up all the distances and all the times (stops too), then divide.';}
  if(k==='gs'){if(is(q.alt[0])) return 'Use the change in distance and the change in time for this section only, not the readings from the start.';if(is(q.alt[1])) return 'Speed = change in distance ÷ change in time (up ÷ across), not across ÷ up.';
    if(q.J.tu==='min'&&is(q.alt[2])) return 'That is km per minute. Change the minutes into hours (÷ 60) to get km/h.';return 'Read where the section starts and ends, then speed = change in distance ÷ change in time.';}
  if(k==='gst'){if(is(q.alt[0])) return 'That is the time when the stop ends. How long is the flat part? End time − start time.';if(is(q.alt[1])) return 'That is the time when the stop starts. How long is the flat part? End time − start time.';return 'Find the flat part of the graph and work out how long it lasts.';}
  return 'Not quite. Look at the worked steps.';
}
// ── levels ──
const W=(w,mk)=>({w,make:mk});
function sp(r,sys,tmin,tmax){var o=pickWho(r,sys);return {k:'sp',sys,w:o.w,s:o.s,t:r.int(tmin,tmax)};}
var levels={
  bronze:{label:'Bronze',templates:[
    W(4,r=>sp(r,'kmh',2,6)),
    W(4,r=>{var o=sp(r,'ms',4,40);if(o.w===WHO.swimmer) o.t=r.int(10,60);if(o.w===WHO.car) o.t=r.int(4,20);return o.s*o.t>3000?null:o;}),
    W(1,r=>sp(r,'cms',2,10))
  ]},
  silver:{label:'Silver',templates:[
    W(3,r=>{var o=pickWho(r,'kmh'),h=r()<0.5?Q(r.int(1,4)):Q(r.int(1,7)*2+1,2);return {k:'ds',sys:'kmh',w:o.w,s:Q(o.s),t:h};}),
    W(2,r=>{var o=pickWho(r,'ms');return {k:'ds',sys:'ms',w:o.w,s:Q(o.s),t:Q(r.int(2,12)*5)};}),
    W(3,r=>{var ms=r()<0.5,o=pickWho(r,ms?'ms':'kmh');return {k:'tm',sys:ms?'ms':'kmh',w:o.w,s:Q(o.s),t:ms?Q(r.int(2,12)*5):r()<0.6?Q(r.int(2,5)):Q(r.int(1,5)*2+1,2)};}),
    W(3,r=>{var o=pickWho(r,'kmh'),m=r.pick([6,10,12,15,20,30,40,45,90]),s=o.s;if(o.w===WHO.plane||o.w===WHO.train) m=r.pick([15,20,30,45,90]);
      var d=Q(s*m,60);return nice(d)&&qv(d)>=1?{k:'mn',w:o.w,s,m,ask:r()<0.5?'d':'s'}:null;}),
    W(2,r=>{var ms=r.pick([5,10,15,20,25,30,35,40,12.5,2.5,7.5]),to=r()<0.5?'ms':'kh',wh=r()<0.5?null:ms<=10?WHO.runner:ms<=20?WHO.cyclist:WHO.car;
      return {k:'cv',ms:F(ms*2,2),to,w:wh&&!(wh===WHO.runner&&ms>9)?wh:null};})
  ]},
  gold:{label:'Gold',templates:[
    W(3,r=>{var sys=r()<0.5?'ms':'kmin',n=r.int(3,4),J=journey(r,sys,n,r.int(0,n-1)),w=J&&whoFor(J,r);if(!w) return null;var S=secs(J),mv=S.map((s,i)=>i).filter(i=>S[i].dd[0]),i=r.pick(mv);
      return nice(spd(J,S[i]))?{k:'gs',J,sec:i,w}:null;}),
    W(2,r=>{var sys=r()<0.5?'ms':'kmin',J=journey(r,sys,3,r.int(1,2)),w=J&&whoFor(J,r);return w?{k:'gst',J,w}:null;}),
    W(2,r=>{var sys=r()<0.5?'ms':'kmin',n=r.int(3,4),J=journey(r,sys,n,r.int(0,n-1)),w=J&&whoFor(J,r);if(!w) return null;var v=secs(J).map(s=>qv(spd(J,s))),mx=Math.max(...v);
      return v.filter(x=>x===mx).length===1&&secs(J).every(s=>nice(spd(J,s)))?{k:'gf',J,w}:null;}),
    W(3,r=>{var sys=r()<0.5?'ms':'kmin',J=journey(r,sys,3,r.int(0,2)),w=J&&whoFor(J,r);if(!w) return null;var e=J.pts[3],v=J.tu==='min'?qd(qm(F(e[1]),Q(60)),F(e[0])):qd(F(e[1]),F(e[0]));
      return nice(v)?{k:'ga',J,w}:null;}),
    W(2,r=>{var u=r()<0.5?'h':'min',o=pickWho(r,'kmh'),legs=[],stop=1;if(o.w===WHO.plane) return null;
      for(var i=0;i<3;i++){if(i===stop){legs.push({d:Q(0),t:u==='h'?Q(r.pick([1,2,3]),2):Q(r.pick([10,15,20,30]))});continue;}
        var t=u==='h'?Q(r.int(1,6),2):Q(r.pick([10,15,20,30,40,45,60])),sp2=o.s+r.int(-2,2)*(o.s>40?5:2),th=u==='h'?t:qd(t,Q(60)),d=qm(Q(sp2),th);if(!nice(d)||qv(d)<1) return null;legs.push({d,t});}
      var TD=legs.reduce((a,l)=>qa(a,l.d),Q(0)),TT=legs.reduce((a,l)=>qa(a,l.t),Q(0)),v=qd(TD,u==='h'?TT:qd(TT,Q(60)));
      return F(v)[1]===1?{k:'av',w:o.w,legs,u}:null;})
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
  levels,util:{graph,read,readUnit,secs,spd,tri,nice},
  make:z=>z&&make(z)
});
})();
