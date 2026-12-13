/* Skill (Statistics, Grades 7–9): scatter graphs. Bronze reads a graph, silver plots, describes, finds the outlier,
 gold uses a line of best fit and causation. Points on grid corners, |r| ≥ 0.85 or ≤ 0.15. Tests: tests/worksheets-scatter-graphs.test.js */
(()=>{
'use strict';
var L=typeof module!=='undefined'&&module.exports?require('./engine.js'):window.LLWS;
const ab=Math.abs,S=a=>a.reduce((x,y)=>x+y,0),f=x=>String(+x.toFixed(6)),mn=Math.min,mx=Math.max,rd=Math.round;
// who | x label | x noun | x0,x1,step,label step | y label | y noun | y axis | sign | read x | read y | count x | count y | at x | at y
const CX=[
'students|Hours revised|the number of hours revised|0,10,1,2|Test score (%)|the test score|0,100,5,10|1|How many hours did ~ revise?|What was ~’s test score?|revised for more than {t} hours|scored more than {t}%|a student who revised for {v} hours|a student who scored {v}%',
'days|Temperature (°C)|the temperature|12,32,2,4|Ice creams sold|the number of ice creams sold|0,120,10,20|1|What was the temperature on this day?|How many ice creams were sold on this day?|had a temperature above {t} °C|had more than {t} ice creams sold|a day with a temperature of {v} °C|a day when {v} ice creams were sold',
'cars|Age (years)|the age of a car|0,10,1,2|Value (£1000s)|the value|0,20,2,4|-1|How old is this car, in years?|What is this car worth, in £1000s?|are more than {t} years old|are worth more than £{t}000|a car that is {v} years old|a car worth £{v}000',
'students|Height (cm)|the height|140,190,5,10|Arm span (cm)|the arm span|140,190,5,10|1|How tall is ~, in cm?|What is ~’s arm span, in cm?|are taller than {t} cm|have an arm span of more than {t} cm|a student who is {v} cm tall|a student with an arm span of {v} cm',
'students|Days absent|the number of days absent|0,20,2,4|Test score (%)|the test score|0,100,5,10|-1|How many days was ~ absent?|What was ~’s test score?|were absent for more than {t} days|scored more than {t}%|a student who was absent for {v} days|a student who scored {v}%',
'parcels|Mass (kg)|the mass of a parcel|0,10,1,2|Postage (£)|the cost of postage|0,12,1,2|1|What is the mass of this parcel, in kg?|How much did it cost to post this parcel, in £?|weigh more than {t} kg|cost more than £{t} to post|a parcel with a mass of {v} kg|a parcel that cost £{v} to post',
'places|Height above sea level (m)|the height above sea level|0,2000,200,400|Temperature (°C)|the temperature|0,20,2,4|-1|How high above sea level is this place, in metres?|What is the temperature at this place, in °C?|are more than {t} m above sea level|have a temperature above {t} °C|a place {v} m above sea level|a place with a temperature of {v} °C',
'students|Height (cm)|the height|140,190,5,10|Spelling score (out of 20)|the spelling score|0,20,2,4|0|How tall is ~, in cm?|What was ~’s spelling score?|are taller than {t} cm|scored more than {t} in spelling',
'students|Shoe size|shoe size|2,12,1,2|Test score (%)|the test score|0,100,5,10|0|What is ~’s shoe size?|What was ~’s test score?|have a shoe size bigger than {t}|scored more than {t}%',
'students|TV per week (hours)|the hours of TV watched|0,20,2,4|Height (cm)|the height|130,180,5,10|0|How many hours of TV does ~ watch a week?|How tall is ~, in cm?|watch more than {t} hours of TV a week|are taller than {t} cm'
].map(s=>{var a=s.replace(/~/g,'this student').split('|'),x=t=>{var v=t.split(',').map(Number);return {a:v[0],b:v[1],s:v[2],e:v[3]};};
  return {who:a[0],xl:a[1],xn:a[2],X:x(a[3]),yl:a[4],yn:a[5],Y:x(a[6]),sg:+a[7],rq:[a[8],a[9]],mq:[a[10],a[11]],at:[a[12],a[13]]};});
const SG=[0,1,2,3,4,5,6];
// correlation is not causation: the situation, the right explanation, two wrong ones
const CC=[['In a seaside town, the number of ice creams sold and the number of people with sunburn each day{p}','Both go up on hot, sunny days.','Eating ice cream causes sunburn.','Getting sunburnt makes people buy ice cream.'],
['In a city, the number of umbrellas sold and the number of car crashes each day{p}','Both go up on rainy days.','Buying an umbrella causes car crashes.','Car crashes make people buy umbrellas.'],
['For children aged 5 to 11, shoe size and reading score{p}','Older children tend to have bigger feet and to read better.','Bigger feet make children better readers.','Reading more makes children’s feet grow.'],
['For house fires, the number of firefighters sent and the cost of the damage{p}','Bigger fires need more firefighters and cause more damage.','Firefighters cause the damage.','Sending fewer firefighters would mean less damage.'],
['In a town, swimming pool visits and the number of fans sold each week{p}','Both go up in hot weather.','Swimming makes people buy fans.','Buying a fan makes people go swimming.'],
['In a town, heating bills and ice cream sales each month{n}','Both depend on the temperature: cold months mean high heating bills and few ice creams.','Buying ice cream lowers heating bills.','High heating bills stop people buying ice cream.']];
const CR=s=>s.replace(/\{(.)\}/,(m,c)=>` show strong ${c==='p'?'positive':'negative'} correlation.`);
const PM=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]],AB='ABC',TY=['negative','no correlation','positive'];
const fit=P=>{var n=P.length,a=S(P.map(p=>p[0]))/n,b=S(P.map(p=>p[1]))/n,xx=S(P.map(p=>(p[0]-a)**2)),yy=S(P.map(p=>(p[1]-b)**2)),xy=S(P.map(p=>(p[0]-a)*(p[1]-b)));
  return {mx:a,my:b,b:xy/xx,r:xy/Math.sqrt(xx*yy)};};
/* o: A labels a point, lb [x from, x to] the line of best fit (+ mean point unless nm), th ['x'|'y', t] a dashed
 line, gd [x, y] guides from the axes, ring, hl(p, i) a class, blank no points */
function graph(C,P,o){
  o=o||{};var X=C.X,Y=C.Y,l=46,R=290,T=12,B=184,px=v=>+(l+(v-X.a)/(X.b-X.a)*(R-l)).toFixed(2),py=v=>+(B-(v-Y.a)/(Y.b-Y.a)*(B-T)).toFixed(2),s='',v;
  for(v=X.a;v<=X.b+1e-9;v+=X.s) s+=`<line class="wsc-gl${(v-X.a)%X.e?'':' wsc-gm'}" x1="${px(v)}" x2="${px(v)}" y1="${T}" y2="${B}"/>`;
  for(v=Y.a;v<=Y.b+1e-9;v+=Y.s) s+=`<line class="wsc-gl${(v-Y.a)%Y.e?'':' wsc-gm'}" x1="${l}" x2="${R}" y1="${py(v)}" y2="${py(v)}"/>`;
  s+=`<path class="wsc-ax" d="M${l} ${T-4}V${B}H${R+4}"/>`;
  for(v=X.a;v<=X.b+1e-9;v+=X.e) s+=`<text class="wsc-nx" x="${px(v)}" y="${B+13}">${f(v)}</text>`;
  for(v=Y.a;v<=Y.b+1e-9;v+=Y.e) s+=`<text class="wsc-ny" x="${l-5}" y="${py(v)+3.5}">${f(v)}</text>`;
  s+=`<text class="wsc-tx" x="${(l+R)/2}" y="${B+31}">${C.xl}</text><text class="wsc-ty" transform="translate(11 ${(T+B)/2}) rotate(-90)">${C.yl}</text>`;
  if(o.th){var t=o.th[1];s+=`<line class="wsc-th" `+(o.th[0]==='y'?`x1="${l}" x2="${R}" y1="${py(t)}" y2="${py(t)}"/>`:`x1="${px(t)}" x2="${px(t)}" y1="${T}" y2="${B}"/>`);}
  if(o.lb){var F=fit(P),y=x=>F.my+F.b*(x-F.mx),e1=F.mx+(Y.a-F.my)/F.b,e2=F.mx+(Y.b-F.my)/F.b,a=mx(o.lb[0],X.a,mn(e1,e2)),b=mn(o.lb[1],X.b,mx(e1,e2));
    s+=`<line class="wsc-lb" x1="${px(a)}" y1="${py(y(a))}" x2="${px(b)}" y2="${py(y(b))}"/>`;
    if(!o.nm) s+=`<path class="wsc-mn" d="M${px(F.mx)-5} ${py(F.my)}h10M${px(F.mx)} ${py(F.my)-5}v10"/>`;}
  if(o.gd) s+=`<path class="wsc-gd" d="M${px(o.gd[0])} ${B}V${py(o.gd[1])}H${l}"/>`;
  if(!o.blank) P.forEach((p,i)=>{var A=i===o.A,x=px(p[0]),y=py(p[1]);s+=`<circle class="wsc-pt${o.hl?o.hl(p,i):''}${A?' wsc-A':''}" cx="${x}" cy="${y}" r="${A?5:4.2}"/>`+
    (A?`<text class="wsc-al" x="${x+7}" y="${y-6}">A</text>`:'')+(i===o.ring?`<circle class="wsc-ring" cx="${x}" cy="${y}" r="10"/>`:'');});
  return `<svg class="wsc-g" viewBox="0 0 300 222" aria-hidden="true">${s}</svg>`;
}
const pt=p=>`(${f(p[0])}, ${f(p[1])})`;
const row=(c,lab,h)=>({k:'sc',html:`<span class="wsc-row wsc-r${c}"><span class="wsc-chip">${lab}</span><span class="ws-m wsc-line">${h}</span></span>`});
const vis=h=>({k:'sc',html:`<div class="wsc-row wsc-vis">${h}</div>`});
const sen=(C,t)=>t?`As ${C.xn} increases, ${C.yn} tends to ${t>0?'increase':'decrease'}.`:`There is no clear relationship between ${C.xn} and ${C.yn}.`;
const way=t=>t?`go ${t>0?'up':'down'} from left to right`:'show no clear pattern: they are scattered all over the graph';
const rv=(v,s)=>s>=100?rd(v/10)*10:s>=5?rd(v):rd(v*10)/10,rn=(v,s)=>s>=100?rd(v/10)*10:rd(v);
const a0=l=>l.replace(/ \(.*/,'').replace(/^[A-Z](?=[a-z])/,c=>c.toLowerCase());
const loo=P=>P.map((p,i)=>{var G=fit(P.filter((x,j)=>j!==i));return ab(p[1]-G.my-G.b*(p[0]-G.mx));});
function make(z){
  var C=CX[z.c],P=z.P,k=z.k,q={k,z,C},A,at,ah,lead,data='',ask,pic='',st=[],F=P&&fit(P),op,mc='',v=z.v,w=z.w;
  const fin=h=>st.push({k:'sc',html:`<span class="wsc-row wsc-fin"><span class="ws-m">${h}</span></span>`});
  if(P){var xs=P.map(p=>p[0]),xa=mn(...xs),xb=mx(...xs),XL=a0(C.xl),YL=a0(C.yl);lead=`The scatter graph shows ${C.xn} and ${C.yn} for ${P.length} ${C.who}`;data=`Points (${C.xl}, ${C.yl}): ${P.map(pt).join(', ')}.`;pic=graph(C,P);}
  const MC=o3=>{op=z.o.map(i=>o3[i]);A=at=AB[z.o.indexOf(0)];q.opts=op;mc=op.map((x,i)=>`${AB[i]}: ${x}`).join(' ');ah=`${A} <small>${o3[0]}</small>`;};
  if(k==='ty'||k==='dc'||k==='pl'){
    var t=Math.sign(F.r)*(ab(F.r)>0.5);q.t=t;lead+='.';
    if(k==='pl'){lead=`The table shows ${C.xn} and ${C.yn} for ${P.length} ${C.who}.`;data=`${C.xl}: ${xs.join(', ')}. ${C.yl}: ${P.map(p=>p[1]).join(', ')}.`;ask='Plot the points on the scatter graph. What type of correlation does it show?';
      pic=`<span class="wsc-tb" style="--c:${P.length+1}" aria-hidden="true"><b>${C.xl}</b>${P.map(p=>`<i>${f(p[0])}</i>`).join('')}<b>${C.yl}</b>${P.map(p=>`<i>${f(p[1])}</i>`).join('')}</span>`+graph(C,P,{blank:1});
      st.push(row('x','plot',`for each pair go across to the ${XL}, then up to the ${YL}: ${pt(P[0])}, ${pt(P[1])}, …`));}
    else ask=k==='ty'?'What type of correlation does it show?':'Which sentence describes the relationship? Answer A, B or C.';
    st.push(vis(graph(C,P,t?{lb:[xa,xb],nm:1}:{})),row('p','pattern',`the points ${way(t)}`),row('c',t?TY[t+1]:'none',t?`${TY[t+1]} correlation. ${sen(C,t)}`:'no correlation'));
    if(k==='dc'){MC([sen(C,t),sen(C,t?-t:1),sen(C,t?0:-1)]);fin(`${A}: ${sen(C,t)}`);}
    else{A=t;at=TY[t+1];ah=at+(t?' correlation':'');fin(ah);if(k==='pl') ah=graph(C,P)+`<span>${ah}</span>`;}
  } else if(k==='rd'){
    var p=P[z.a];A=p[w];at=ah=f(A);lead+='.';data+=` Point A is at ${pt(p)}.`;pic=graph(C,P,{A:z.a});ask=`Point A is one of the ${C.who}. ${C.rq[w]}`;
    st.push(vis(graph(C,P,{A:z.a,gd:p})),row('x',w?'across':'down',`from A go straight ${w?'across':'down'} to the ${w?YL:XL} axis`),row('c','read',`each small square is ${f(w?C.Y.s:C.X.s)}: it reads ${at}`));fin(at);
  } else if(k==='ct'){
    var hit=P.map(p=>p[w]>z.t),ov=w?'above':'to the right of';A=hit.filter(x=>x).length;at=ah=String(A);lead+='.';ask=`How many ${C.who} ${C.mq[w].replace('{t}',f(z.t))}?`;
    st.push(row('x','line',`draw a line at ${f(z.t)} on the ${w?YL:XL} axis`),vis(graph(C,P,{th:[w?'y':'x',z.t],hl:(p,i)=>hit[i]?' wsc-h':' wsc-dim'})),row('c','count',`count the points ${ov} the line: ${A}`));fin(`${A} ${C.who}`);
  } else if(k==='ol'){
    var o=P[z.a],Q=P.filter((x,i)=>i!==z.a),G=fit(Q);A=o;at=ah=pt(o);lead+='.';ask='One point does not fit the pattern. Write down its coordinates.';
    st.push(row('p','pattern',`the other points ${way(C.sg)}`),vis(graph(C,Q.concat([o]),{ring:Q.length,hl:(x,i)=>i===Q.length?' wsc-o':''})),
      row('c','outlier',`${at} is far ${o[1]>G.my+G.b*(o[0]-G.mx)?'above':'below'} the others: it is the outlier`));fin(at);
  } else if(k==='es'){
    var e=w?F.mx+(v-F.my)/F.b:F.my+F.b*(v-F.mx),ax=w?C.X:C.Y,E=f(rv(e,ax.s)),M=`(${f(rv(F.mx,.1))}, ${f(rv(F.my,.1))})`,U=(w?C.xl:C.yl).match(/£1000s/);
    q.e=e;q.lo=rn(e-ax.s,ax.s);q.hi=rn(e+ax.s,ax.s);A=e;at=ah=`about ${E} (accept ${f(q.lo)} to ${f(q.hi)})`;
    lead+=', with a line of best fit. The cross marks the mean point.';data+=` The line of best fit passes through the mean point ${M} with gradient ${f(rv(F.b,.1))}.`;pic=graph(C,P,{lb:[xa,xb]});
    ask=`Use the line of best fit to estimate ${w?C.xn:C.yn} for ${C.at[w].replace('{v}',f(v))}.${U?' Give your answer in £1000s.':''}`;
    st.push(row('m','mean',`the line goes through the mean point ${M}, marked +`),row('x',w?'across':'up',`from ${f(v)} on the ${w?YL:XL} axis go ${w?'across':'up'} to the line`),
      row('c',w?'down':'across',`then ${w?'down':'across'} to the ${w?XL:YL} axis: about ${E}`),vis(graph(C,P,{lb:[xa,xb],gd:w?[e,v]:[v,e]})));fin('about '+E);
  } else if(k==='ie'||k==='wy'){
    var out=v<xa||v>xb,V=f(v);lead+=', with a line of best fit.';pic=graph(C,P,{lb:[xa,xb],nm:1});ask=`Leo uses the line to estimate ${C.yn} for ${C.at[0].replace('{v}',V)}. `;
    st.push(row('x','data',`the data go from ${f(xa)} to ${f(xb)} on the ${XL} axis`),row('c',out?'outside':'inside',`${V} is ${out?'outside':'inside'} the range of the data`));
    if(out) st.push(row('p','careful','the pattern may not continue outside the data, so the estimate is unreliable'));
    if(k==='ie'){ask+='Is this interpolation or extrapolation?';A=at=ah=out?'extrapolation':'interpolation';fin(A);}
    else{ask+='Why is this estimate unreliable?';MC([`${V} is outside the range of the data, so the pattern may not continue.`,'The line of best fit does not pass through (0, 0).',`There is no correlation between ${C.xn} and ${C.yn}.`]);fin(A);}
  } else if(k==='cc'){
    var c=CC[z.i];lead=CR(c[0]);ask='Which is the best explanation? Answer A, B or C.';MC(c.slice(1));
    st.push(row('p','correlation','the two things change together'),row('x','not cause','correlation alone does not prove that one causes the other'),row('c','reason',c[1]));fin(A);
  }
  q.html=`<span class="ws-m wsc-q">${lead}${pic?`<span class="wsc-pic">${pic}</span>`:' '}${data?`<span class="wsc-sr">${data}</span>`:''}<b class="wsc-ask">${ask}</b>${op?`<span class="wsc-mc">${op.map((x,i)=>`<span><b>${AB[i]}</b> ${x}</span>`).join('')}</span>`:''}</span>`;
  Object.assign(q,{answer:A,text:[lead,data,ask,mc].filter(x=>x).join(' '),equation:true,steps:st,answerText:at,answerHtml:`<span class="ws-m wsc-a">${ah}</span>`});
  q.check=s=>check(q,s);
  return q;
}
// ── reading answers ──
const no=(kind,feedback)=>({correct:false,kind,feedback}),YES={correct:true,feedback:'Correct!'};
function check(q,s0){
  var s=String(s0==null?'':s0).toLowerCase().replace(/[−–—]/g,'-').trim(),k=q.k,z=q.z,A=q.answer,C=q.C,w=z.w;if(!s) return no('parse','Type your answer first.');
  if(q.opts){var m=s.replace(/^(option|answer)\s*/,'').match(/^\(?([a-z])\)?[.:)]?(\s|$)/),i=m?AB.indexOf(m[1].toUpperCase()):-1;
    if(i<0) return no('parse','Answer with one letter: A, B or C.');if(AB[i]===A) return YES;
    return no('wrong',k==='cc'?'Correlation does not prove that one causes the other: look for something that affects both.':
      k==='wy'?(z.o[i]>1?'Look at the graph: the points do follow a pattern.':'Compare the estimate with where the data are.'):`The points ${way(q.t)}.`);}
  if(k==='ty'||k==='pl'){var p=/pos|\+/.test(s),n=/neg/.test(s),o=/\b(no|none|zero)\b/.test(s);
    if(p+n+o!==1) return no('parse','Answer positive, negative or no correlation.');return (p?1:n?-1:0)===A?YES:no('wrong',`Look at the pattern: the points ${way(A)}.`);}
  if(k==='ie'){var x=/interp/.test(s),y=/extrap/.test(s);if(x===y) return no('parse','Answer interpolation or extrapolation.');
    return (x?'interpolation':'extrapolation')===A?YES:no('wrong',`Compare ${f(z.v)} with the range of the data: is it inside or outside?`);}
  // £8000 for a value in £1000s
  var K=k==='rd'&&w||k==='es'&&!w?/1000s/.test(C.yl):0,v=(s.replace(/(\d),(\d{3})\b/g,'$1$2').match(/-?\d+(\.\d+)?/g)||[]).map(Number).map(u=>K&&u>=500?u/1000:u);
  if(k==='ol'){if(v.length!==2) return no('parse','Write the coordinates as two numbers, like (4, 60).');
    if(v[0]===A[0]&&v[1]===A[1]) return YES;if(v[0]===A[1]&&v[1]===A[0]) return no('wrong','Coordinates go (x, y): across first.');
    return no('wrong',z.P.some(p=>p[0]===v[0]&&p[1]===v[1])?'That point follows the pattern.':'Find the point far from the pattern.');}
  if(v.length!==1) return no('parse','Type one number.');
  var u=v[0];
  if(k==='es') return u>=q.lo-1e-9&&u<=q.hi+1e-9?YES:no('wrong',`Go ${w?'across':'up'} from ${f(z.v)} to the line, then ${w?'down':'across'} to the axis, and read the scale carefully.`);
  if(u===A) return YES;
  if(k==='rd') return no('wrong',u===z.P[z.a][1-w]?`That is the value on the other axis. ${C.rq[w]}`:`Go ${w?'across':'down'} from A to the axis. Each small square is ${f(w?C.Y.s:C.X.s)}.`);
  return no('wrong',u===z.P.filter(p=>p[w]<z.t).length?`That is how many are ${w?'below':'to the left of'} ${f(z.t)}. Count the ones ${w?'above':'to the right'}.`:`Count the points ${w?'above':'to the right of'} ${f(z.t)}.`);
}
function data(r,c,n,t,o){
  var C=CX[c],X=C.X,Y=C.Y,nx=(X.b-X.a)/X.s,ny=(Y.b-Y.a)/Y.s,R=Y.b-Y.a;o=o||{};
  for(var tr=0;tr<40;tr++){
    var ia=o.sub?r.int(0,2):0,ib=nx-(o.sub?r.int(0,2):0),lo=Y.a+R*(0.12+0.1*r()),hi=Y.b-R*(0.1+0.1*r()),P=[],seen={};
    for(var g=0;P.length<n&&g<400;g++){
      var i=o.dx?ia+rd((ib-ia)*P.length/(n-1)):r.int(ia,ib),x=+(X.a+i*X.s).toFixed(6),y,u=(i-ia)/(ib-ia);
      y=t?Y.a+Y.s*rd(((t>0?lo+(hi-lo)*u:hi-(hi-lo)*u)+(r()+r()+r()-1.5)*(o.q||0.15)*R-Y.a)/Y.s):Y.a+Y.s*r.int(2,ny-2);
      y=+y.toFixed(6);if(y<Y.a+Y.s||y>Y.b-Y.s||seen[x+','+y]||o.dx&&P.some(p=>p[0]===x)) continue;seen[x+','+y]=1;P.push([x,y]);}
    if(P.length<n) continue;
    var F=fit(P);if(t?t*F.r>=0.85:ab(F.r)<=0.15) return P;}
  return null;
}
const W=(w,mk)=>({w,make:mk}),pm=r=>PM[r.int(0,5)];
function base(r,k,n,sg,o){var c=sg?r.pick(SG):r.int(0,CX.length-1),P=data(r,c,n,CX[c].sg,o);return P&&{k,c,P,C:CX[c],xs:P.map(p=>p[0])};}
const G1=(r,k)=>{var z=base(r,k,r.int(8,11),1,{sub:1,q:0.12});if(z){z.xa=mn(...z.xs);z.xb=mx(...z.xs);}return z;};
var levels={
  bronze:{label:'Bronze',templates:[
    W(3,r=>base(r,'ty',r.int(8,12))),
    W(3,r=>{var z=base(r,'rd',r.int(7,10));if(!z) return null;var P=z.P,C=z.C,a=r.int(0,P.length-1),p=P[a];
      return P.some((x,i)=>i!==a&&ab(x[0]-p[0])/(C.X.b-C.X.a)*244<11&&ab(x[1]-p[1])/(C.Y.b-C.Y.a)*172<11)?null:Object.assign(z,{a,w:r.int(0,1)});}),
    W(3,r=>{var z=base(r,'ct',r.int(8,12));if(!z) return null;var w=r.int(0,1),A=w?z.C.Y:z.C.X,t=A.a+A.e*r.int(1,rd((A.b-A.a)/A.e)-1),h=z.P.filter(p=>p[w]>t).length;
      return z.P.some(p=>p[w]===t)||h<2||h>z.P.length-2?null:Object.assign(z,{w,t});})
  ]},
  silver:{label:'Silver',templates:[
    W(3,r=>base(r,'pl',r.int(6,8),0,{dx:1,q:0.12})),
    W(3,r=>{var z=base(r,'dc',r.int(8,12));return z&&Object.assign(z,{o:pm(r)});}),
    W(3,r=>{var z=base(r,'ol',r.int(8,11),1,{q:0.08});if(!z) return null;var P=z.P,C=z.C,X=C.X,Y=C.Y,R=Y.b-Y.a,F=fit(P),nx=(X.b-X.a)/X.s,x=X.a+X.s*r.int(Math.ceil(nx/4),Math.floor(nx*3/4)),m=F.my+F.b*(x-F.mx),
      y=Y.a+Y.s*rd((m+(m>(Y.a+Y.b)/2?-1:1)*R*(0.38+0.12*r())-Y.a)/Y.s);if(y<Y.a+Y.s||y>Y.b-Y.s||P.some(p=>p[0]===x&&p[1]===y)) return null;
      var a=r.int(0,P.length);P.splice(a,0,[x,y]);var e=loo(P),m2=mx(...e.filter((x,i)=>i!==a));return e[a]>=3*m2&&e[a]>=0.3*R?Object.assign(z,{a}):null;})
  ]},
  gold:{label:'Gold',templates:[
    W(4,r=>{var z=G1(r,'es');if(!z) return null;var C=z.C,F=fit(z.P),w=r()<0.35?1:0,v,e;
      if(w){v=C.Y.a+C.Y.s*r.int(1,(C.Y.b-C.Y.a)/C.Y.s-1);e=F.mx+(v-F.my)/F.b;if(e<z.xa+C.X.s/2||e>z.xb-C.X.s/2) return null;}
      else{v=+(z.xa+C.X.s*r.int(1,(z.xb-z.xa)/C.X.s-1)).toFixed(6);e=F.my+F.b*(v-F.mx);if(v>=z.xb||e<C.Y.a+C.Y.s||e>C.Y.b-C.Y.s) return null;}
      return Object.assign(z,{w,v});}),
    W(2,r=>{var z=G1(r,'ie');if(!z) return null;var s=z.C.X.s,j=r.int(0,2),v=+(j?j>1?z.xa-s*r.int(2,3):z.xb+s*r.int(2,5):z.xa+s*r.int(1,(z.xb-z.xa)/s-1)).toFixed(6);
      return v<=0||!j&&v>=z.xb?null:Object.assign(z,{v});}),
    W(2,r=>{var z=G1(r,'wy');return z&&Object.assign(z,{v:+(z.xb+z.C.X.s*r.int(2,5)).toFixed(6),o:pm(r)});}),
    W(2,r=>({k:'cc',i:r.int(0,CC.length-1),o:pm(r)}))
  ]}
};
L.register({
  id:'scatter-graphs',
  title:'Scatter graphs and correlation',
  equation:true,
  tip:'Type <kbd>positive</kbd>, <kbd>negative</kbd> or <kbd>none</kbd>, a number, <kbd>(4, 60)</kbd> or a letter.',
  instruction:{bronze:'Read across the bottom first, then up the side. Positive: the points go up. Negative: they go down.',
    silver:'Plot each pair carefully: across first, then up. An outlier is a point far from the pattern.',
    gold:'Read estimates from the line, inside the data only. Correlation does not prove that one thing causes the other.'},
  levels,util:{graph,fit,CX},
  make:z=>z&&make(z)
});
})();