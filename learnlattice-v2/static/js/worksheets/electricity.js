/* Skill (Science, Physics, Grades 8–10): electricity calculations. Bronze V = IR and Q = It with mA, kΩ and minutes;
 silver P = VI, P = I²R, E = Pt in J and kWh, the cost of electricity; gold series and parallel circuits (the parallel
 resistance formula is marked Extended). Exact fractions (LLWS.frac); an answer that does not stop within 3 significant
 figures is asked for to 3 s.f. Every circuit is drawn with standard symbols. Tests: tests/worksheets-electricity.test.js */
(()=>{
'use strict';
var L=typeof module!=='undefined'&&module.exports?require('./engine.js'):window.LLWS;
const Fr=L.frac,{F,mul,div,add,sub,val}=Fr,ab=Math.abs,O='Ω',SF=' Give your answer to 3 significant figures.';
// '0.25' -> [1, 4]: every given value is written as a decimal string, never a float
const Q=s=>{s=String(s);var i=s.indexOf('.');return i<0?F(+s):F(+s.replace('.',''),Math.pow(10,s.length-i-1));};
const dt=a=>Fr.text(a,1),K=F(1000);
// significant figures of an exact terminating decimal string (2000 has 1, 0.0250 has 3)
const sig=s=>{s=s.replace('-','');var d=s.replace('.','').replace(/^0+/,'');return s.indexOf('.')<0?d.replace(/0+$/,'').length||1:d.length;};
// a positive fraction: {t: text, r: rounded to 3 s.f.} or null (too close to a rounding boundary, or 1000 and over)
function fmt(a){
  if(Fr.ends(a)){var s=dt(a);if(sig(s)<=3) return {t:s,r:0};}
  var v=val(a),e=Math.floor(Math.log10(v));if(e>2||ab(v/Math.pow(10,e)-1)<1e-9) return null;
  var p=2-e,N=a[0]*Math.pow(10,p),D=a[1],q=Math.floor(N/D),r=N-q*D;
  if(!isFinite(N)||N>9e15||ab(2*r-D)<D*.04) return null;
  if(2*r>D) q++;if(q>=1000||!p&&q%10===0) return null;
  return {t:(q/Math.pow(10,p)).toFixed(p),r:1};
}
// an unrounded value for a step: exact if short, else 5 s.f. and …
const sh=a=>{if(Fr.ends(a)){var s=dt(a);if(s.length<=9) return s;}var v=val(a),k=Math.max(0,4-Math.floor(Math.log10(v))),p=Math.pow(10,k);return (Math.floor(v*p*(1+1e-12))/p).toFixed(k)+'…';};
const an=w=>(/^[aeiou]/.test(w)?'An ':'A ')+w,a1=w=>an(w).toLowerCase();
// ── worked steps: a coloured chip per line ──
const row=(c,lab,h)=>({k:'el',html:`<span class="wel-row wel-k${c}"><span class="wel-chip">${lab}</span><span class="ws-m wel-line">${h}</span></span>`});
const cV=v=>`<b class="wel-cv">${v}</b>`,cI=v=>`<b class="wel-ci">${v}</b>`,cR=v=>`<b class="wel-cr">${v}</b>`,cX=v=>`<b class="wel-cx">${v}</b>`;
// unit changes: [factor, multiply?, base unit, colour]
const CV={mA:[1000,0,'A',cI],[`k${O}`]:[1000,1,O,cR],min:[60,1,'s',cX],h:[3600,1,'s',cX]};
// ── drawings ──
const svg=(w,h,b,c)=>`<svg class="wel-fig${c?' '+c:''}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${b}</svg>`;
const tx=(x,y,t,c,st)=>`<text class="wel-t ${c||''}" x="${x}" y="${y}"${st?' style="text-anchor:start"':''}>${t}</text>`;
const ln=(x1,y1,x2,y2,c)=>`<line class="${c||'wel-w'}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
const lab=(t,c)=>t.indexOf('?')>=0?c+' wel-un':c;
// a cell at (x, y) on a horizontal wire, its p.d. above it
const cell=(x,y,t)=>`<rect class="wel-gap" x="${x-6}" y="${y-3}" width="12" height="6"/>`+ln(x-5,y-13,x-5,y+13,'wel-cl')+ln(x+5,y-7,x+5,y+7,'wel-cs')+(t?tx(x,y-19,t,lab(t,'wel-tc')):'');
// a resistor (rectangle) or a lamp (circle and cross) centred at (x, y) on a horizontal wire
const res=(x,y,lamp,i)=>lamp?`<circle class="wel-lp" cx="${x}" cy="${y}" r="11"/><path class="wel-x" d="M${x-7.8} ${y-7.8}l15.6 15.6m0-15.6-15.6 15.6"/>`:
  `<rect class="wel-r wel-r${i||0}" x="${x-17}" y="${y-7}" width="34" height="14"/>`;
const amm=(x,y,t,e)=>`<circle class="wel-am" cx="${x}" cy="${y}" r="10"/>`+tx(x,y+5,'A','wel-ai')+(t?e?`<text class="wel-t ${lab(t,'wel-ta')}" x="${x-15}" y="${y+5}" style="text-anchor:end">${t}</text>`:tx(x+16,y+5,t,lab(t,'wel-ta'),1):'');
const dot=(x,y)=>`<circle class="wel-j" cx="${x}" cy="${y}" r="3.2"/>`;
// o: {c: cell label, R: [labels], p: parallel, a: ammeter label, l: lamp, t: time label}
function circ(o){
  var b='',R=o.R,n=R.length;
  if(!o.p){
    b+=ln(20,34,200,34)+ln(20,34,20,104)+ln(200,34,200,104)+ln(20,104,200,104)+cell(110,34,o.c);
    var xs=n===1?[110]:n===2?[75,145]:[56,110,164];
    R.forEach((t,i)=>{b+=`<rect class="wel-gap" x="${xs[i]-18}" y="98" width="36" height="12"/>`+res(xs[i],104,o.l,i)+tx(xs[i],132,t,lab(t,'wel-tr'));});
    if(o.a!=null) b+=`<rect class="wel-gap" x="194" y="56" width="12" height="26"/>`+amm(200,69,o.a,1);
    if(o.t) b+=tx(o.a?72:110,74,o.t,lab(o.t,'wel-tt'));
    return svg(220,140,b,'wel-cc');
  }
  b+=ln(40,30,180,30)+ln(40,30,40,124)+ln(180,30,180,124)+ln(40,80,180,80)+ln(40,124,180,124)+cell(110,30,o.c)+dot(40,80)+dot(180,80);
  R.forEach((t,i)=>{var y=i?124:80;b+=`<rect class="wel-gap" x="92" y="${y-6}" width="36" height="12"/>`+res(110,y,0,i)+tx(110,y+(i?24:-13),t,lab(t,'wel-tr'));});
  if(o.a!=null) b+=`<rect class="wel-gap" x="34" y="45" width="12" height="22"/>`+amm(40,56,o.a);
  return svg(220,150,b,'wel-cc wel-pa');
}
// an appliance's rating plate: name, power, time (and the price)
function plate(nm,P,t,c){
  return svg(176,c?96:78,`<rect class="wel-pl" x="3" y="3" width="170" height="${c?90:72}" rx="10"/><path class="wel-bt" d="M24 10 12 32h9l-3 16 13-22h-9z"/>`+
    tx(42,24,nm,'wel-tn',1)+tx(42,46,P,'wel-tp',1)+(t?tx(42,66,t,'wel-tt',1):'')+(c?tx(42,85,c,'wel-tk',1):''),'wel-ap');
}
// ── things in circuits and on plates ──
const CO=[['resistor',0],['lamp',1],['heating element',0]];
const AP=[['kettle',['2000','2200','2400','3000']],['toaster',['800','900','1000','1200']],['hair dryer',['1200','1500','1800','2000']],
  ['microwave oven',['700','800','900','1000']],['television',['80','100','120','150']],['desk lamp',['40','60']],['electric heater',['1000','1500','2000','2500','3000']],
  ['laptop charger',['45','60','65','90']],['energy-saving bulb',['8','10','12','15']],['fridge',['100','120','150']]];
const no=(kind,feedback)=>({correct:false,kind,feedback}),yes={correct:true,feedback:'Correct!'};
function make(z){
  var k=z.k,st=[],S=[],txt,fig='',A,unit,f,hi=0;
  const s=(v,m)=>S.push([val(v),m]),B=a=>`<b class="wel-a">${a}</b>`;
  // a given {s, u}: its value in the base unit, with a step if it changes
  const base=(g,c)=>{var x=Q(g.s),t=CV[g.u];if(!t) return x;var y=t[1]?mul(x,F(t[0])):div(x,F(t[0]));
    st.push(row('u','convert',`${g.s} ${g.u} ${t[1]?'×':'÷'} ${t[0]} = ${(c||t[3])(dt(y)+' '+t[2])}`));return y;};
  const G=g=>g.s+' '+g.u;
  // the answer a (in unit bu); u the unit asked for; ends the steps
  const ans=(a,bu,u)=>{if(u!==bu){var t=CV[u]||{kJ:[1000,1]}[u];a=t[1]?div(a,F(t[0])):mul(a,F(t[0]));
      st.push(row('u','convert',`${sh(t[1]?mul(a,F(t[0])):div(a,F(t[0])))} ${bu} ${t[1]?'÷':'×'} ${t[0]} = ${sh(a)} ${u}`));}
    f=fmt(a);if(!f) return 0;A=a;unit=u;
    if(f.r) st.push(row('r','round',`${sh(a)} ≈ ${f.t} ${u} (3 s.f.)`));return 1;};
  const calc=(h,a,u)=>st.push(row('c','calculate',`${h} = ${sh(a)} ${u}`));
  const FM=(t)=>st.push(row('f','formula',t));
  if(k==='V'||k==='I'||k==='R'){
    var c=z.c,I=z.I,R=z.R,V=z.V;
    if(k==='V'){txt=`${an(c[0])} has a current of ${G(I)} through it and a resistance of ${G(R)}. Find the potential difference across it in V.`;
      fig=circ({c:'? V',R:[G(R)],a:G(I),l:c[1]});var i=base(I),r=base(R);FM('V = I × R');
      st.push(row('s','substitute',`V = ${cI(dt(i)+' A')} × ${cR(dt(r)+' '+O)}`));var a=mul(i,r);calc('V',a,'V');if(!ans(a,'V','V')) return null;
      if(CV[I.u]) s(mul(Q(I.s),r),'Change mA to A first: ÷ 1000.');
      if(CV[R.u]) s(mul(i,Q(R.s)),'Change kΩ to Ω first: × 1000.');
      s(div(i,r),'V = I × R: multiply the current by the resistance.');s(div(r,i),'V = I × R: multiply, do not divide.');
    } else if(k==='I'){var u=z.u;txt=`${an(c[0])} has a resistance of ${G(R)} and a potential difference of ${V} V across it. Find the current through it in ${u}.`;
      fig=circ({c:V+' V',R:[G(R)],a:'? '+u,l:c[1]});var r2=base(R),v=Q(V);FM('I = V ÷ R');
      st.push(row('s','substitute',`I = ${cV(V+' V')} ÷ ${cR(dt(r2)+' '+O)}`));var a2=div(v,r2);calc('I',a2,'A');if(!ans(a2,'A',u)) return null;
      var w=u==='mA'?K:F(1);s(mul(div(r2,v),w),'Upside down: I = V ÷ R, so the p.d. goes on top.');s(mul(mul(v,r2),w),'Divide: I = V ÷ R.');
      if(CV[R.u]) s(mul(div(v,Q(R.s)),w),'Change kΩ to Ω first: × 1000.');if(u==='mA') s(a2,'That is in amps. The question asks for mA: × 1000.');
    } else {txt=`${an(c[0])} has a potential difference of ${V} V across it and a current of ${G(I)} through it. Find its resistance in ${O}.`;
      fig=circ({c:V+' V',R:['? '+O],a:G(I),l:c[1]});var i3=base(I),v3=Q(V);FM('R = V ÷ I');
      st.push(row('s','substitute',`R = ${cV(V+' V')} ÷ ${cI(dt(i3)+' A')}`));var a3=div(v3,i3);calc('R',a3,O);if(!ans(a3,O,O)) return null;
      s(div(i3,v3),'Upside down: R = V ÷ I.');s(mul(v3,i3),'Divide: R = V ÷ I.');if(CV[I.u]) s(div(v3,Q(I.s)),'Change mA to A first: ÷ 1000.');}
  } else if(k==='Q'){var I4=z.I,t4=z.t;txt=`A current of ${G(I4)} flows for ${G(t4)}. Find the charge that flows in C.`;
    fig=circ({R:[''],a:G(I4),t:'t = '+G(t4)});var i4=base(I4),s4=base(t4);FM('Q = I × t');
    st.push(row('s','substitute',`Q = ${cI(dt(i4)+' A')} × ${cX(dt(s4)+' s')}`));var a4=mul(i4,s4);calc('Q',a4,'C');if(!ans(a4,'C','C')) return null;
    if(CV[t4.u]) s(mul(i4,Q(t4.s)),'Change minutes to seconds first: × 60.');if(CV[I4.u]) s(mul(Q(I4.s),s4),'Change mA to A first: ÷ 1000.');s(div(s4,i4),'Q = I × t: multiply.');
  } else if(k==='Qi'||k==='Qt'){var q5=Q(z.Q);
    if(k==='Qi'){txt=`A charge of ${z.Q} C flows in ${z.t} s. Find the current in A.`;fig=circ({R:[''],a:'? A',t:'t = '+z.t+' s'});FM('I = Q ÷ t');
      st.push(row('s','substitute',`I = ${cX(z.Q+' C')} ÷ ${cX(z.t+' s')}`));var a5=div(q5,Q(z.t));calc('I',a5,'A');if(!ans(a5,'A','A')) return null;s(div(Q(z.t),q5),'Upside down: I = Q ÷ t.');s(mul(q5,Q(z.t)),'Divide: I = Q ÷ t.');}
    else{txt=`A current of ${z.I} A carries a charge of ${z.Q} C. Find the time this takes in s.`;fig=circ({R:[''],a:z.I+' A',t:'t = ?'});FM('t = Q ÷ I');
      st.push(row('s','substitute',`t = ${cX(z.Q+' C')} ÷ ${cI(z.I+' A')}`));var a6=div(q5,Q(z.I));calc('t',a6,'s');if(!ans(a6,'s','s')) return null;s(div(Q(z.I),q5),'Upside down: t = Q ÷ I.');s(mul(q5,Q(z.I)),'Divide: t = Q ÷ I.');}
  } else if(k==='P'){var c7=z.c,I7=z.I;txt=`${an(c7[0])} has a potential difference of ${z.V} V across it and a current of ${G(I7)} through it. Find its power in W.`;
    fig=circ({c:z.V+' V',R:['P = ? W'],a:G(I7),l:c7[1]});var i7=base(I7);FM('P = V × I');
    st.push(row('s','substitute',`P = ${cV(z.V+' V')} × ${cI(dt(i7)+' A')}`));var a7=mul(Q(z.V),i7);calc('P',a7,'W');if(!ans(a7,'W','W')) return null;
    s(div(Q(z.V),i7),'P = V × I: multiply.');if(CV[I7.u]) s(mul(Q(z.V),Q(I7.s)),'Change mA to A first: ÷ 1000.');
  } else if(k==='P2'){var c8=z.c;txt=`A current of ${z.I} A flows through ${a1(c8[0])} of resistance ${z.R} ${O}. Find the power in W.`;
    fig=circ({R:[z.R+' '+O],a:z.I+' A',l:c8[1]});FM('P = I² × R');var i8=Q(z.I),r8=Q(z.R);
    st.push(row('s','substitute',`P = ${cI(z.I+' A')}² × ${cR(z.R+' '+O)} = ${dt(mul(i8,i8))} × ${z.R}`));var a8=mul(mul(i8,i8),r8);calc('P',a8,'W');if(!ans(a8,'W','W')) return null;
    s(mul(i8,r8),'Square the current first: P = I² × R.');s(mul(mul(i8,F(2)),r8),'I² means I × I, not I × 2.');s(mul(mul(i8,r8),mul(i8,r8)),'Only the current is squared: P = I² × R.');
  } else if(k==='IP'){txt=`${an(z.a)} is rated ${z.P} W and runs on ${z.V} V. Find the current it draws in A.`;fig=plate(z.a,z.P+' W',z.V+' V');
    FM('I = P ÷ V');st.push(row('s','substitute',`I = ${cX(z.P+' W')} ÷ ${cV(z.V+' V')}`));var a9=div(Q(z.P),Q(z.V));calc('I',a9,'A');if(!ans(a9,'A','A')) return null;
    s(div(Q(z.V),Q(z.P)),'Upside down: P = V × I, so I = P ÷ V.');s(mul(Q(z.P),Q(z.V)),'Divide: I = P ÷ V.');
  } else if(k==='E'){var t0=z.t,u0=z.u;txt=`${an(z.a)} rated ${z.P} W is switched on for ${G(t0)}. Find the energy it transfers in ${u0}.`;fig=plate(z.a,z.P+' W',G(t0));
    var s0=base(t0);FM('E = P × t');st.push(row('s','substitute',`E = ${cX(z.P+' W')} × ${cX(dt(s0)+' s')}`));var a0=mul(Q(z.P),s0);calc('E',a0,'J');if(!ans(a0,'J',u0)) return null;
    var w0=u0==='kJ'?div(F(1),K):F(1);if(CV[t0.u]) s(mul(mul(Q(z.P),Q(t0.s)),w0),`Change ${t0.u==='h'?'hours':'minutes'} to seconds first.`);if(u0==='kJ') s(a0,'That is in J. The question asks for kJ: ÷ 1000.');
  } else if(k==='kWh'||k==='cost'){var t1=z.t,kw=div(Q(z.P),K),h1=t1.u==='h'?Q(t1.s):div(Q(t1.s),F(60)),d=z.d||1,ht=mul(h1,F(d));
    txt=`${an(z.a)} rated ${z.P} W is used for ${G(t1)}${z.d?` a day for ${z.d} days`:''}.`;
    st.push(row('u','convert',`${z.P} W ÷ 1000 = ${cX(dt(kw)+' kW')}`));
    if(t1.u==='min') st.push(row('u','convert',`${t1.s} min ÷ 60 = ${cX(dt(h1)+' h')}`));
    if(z.d) st.push(row('u','in total',`${dt(h1)} h × ${z.d} = ${cX(dt(ht)+' h')}`));
    var e1=mul(kw,ht);FM('energy (kWh) = power (kW) × time (h)');st.push(row('s','substitute',`E = ${dt(kw)} kW × ${dt(ht)} h`));calc('E',e1,'kWh');
    var w1=k==='cost'?Q(z.c):F(1);
    s(mul(mul(Q(z.P),ht),w1),'Change watts to kilowatts first: ÷ 1000.');if(t1.u==='min') s(mul(mul(kw,mul(Q(t1.s),F(d))),w1),'Change minutes to hours first: ÷ 60.');
    if(z.d) s(mul(mul(kw,h1),w1),`That is for one day. Multiply by the ${z.d} days.`);
    if(k==='kWh'){txt+=' Find the energy it transfers in kWh.';fig=plate(z.a,z.P+' W',G(t1)+(z.d?' × '+z.d:''));if(!ans(e1,'kWh','kWh')) return null;}
    else{txt+=` Electricity costs ${z.c} cents per kWh. Find the cost in cents.`;fig=plate(z.a,z.P+' W',G(t1)+(z.d?' × '+z.d:''),z.c+' cents per kWh');
      FM('cost = energy (kWh) × price per kWh');var a1c=mul(e1,Q(z.c));st.push(row('s','substitute',`cost = ${dt(e1)} kWh × ${z.c} cents`));calc('cost',a1c,'cents');
      if(a1c[1]>1||val(a1c)>2000) return null;A=a1c;unit='cents';f={t:dt(a1c),r:0};s(div(a1c,F(100)),'That is in dollars. The question asks for cents.');}
  } else {
    // circuits: z.R the resistances (Ω), z.p parallel, z.V the battery, z.n the resistor asked about
    var Rs=z.R.map(Q),V2=z.V&&Q(z.V),Ls=z.R.map(x=>x+' '+O),lst=z.R.length===2?`${Ls[0]} and ${Ls[1]}`:`${Ls[0]}, ${Ls[1]} and ${Ls[2]}`,sum=Rs.reduce(add),bt=z.V?`A ${z.V} V battery is connected to resistors of ${lst} in ${k[0]==='p'?'parallel':'series'}.`:'',
      sR=`R = ${Ls.join(' + ')} = ${cR(dt(sum)+' '+O)}`;
    if(k==='sR'){txt=`Resistors of ${lst} are connected in series. Find the total resistance in ${O}.`;fig=circ({R:Ls});
      FM('in series: R = R₁ + R₂'+(Rs.length>2?' + R₃':''));st.push(row('c','add',sR));if(!ans(sum,O,O)) return null;
      s(Rs.reduce(mul),'In series the resistances add.');}
    else if(k==='sI'||k==='sV'){fig=circ({c:z.V+' V',R:Ls,a:k==='sI'?'? A':''});
      FM('in series: R = R₁ + R₂'+(Rs.length>2?' + R₃':''));st.push(row('c','total R',sR));FM('I = V ÷ R');
      var i2=div(V2,sum);st.push(row('s','substitute',`I = ${cV(z.V+' V')} ÷ ${cR(dt(sum)+' '+O)} = ${cI(sh(i2)+' A')}`));
      if(k==='sI'){txt=bt+' Find the current in the circuit in A.';if(!ans(i2,'A','A')) return null;s(div(V2,Rs[0]),'The current goes through every resistor: divide by the total resistance.');s(div(sum,V2),'Upside down: I = V ÷ R.');}
      else{var n=z.n,rn=Rs[n];txt=bt+` Find the potential difference across the ${Ls[n]} resistor in V.`;fig=fig.replace(`wel-r${n}"`,`wel-r${n} wel-hi"`);
        st.push(row('k','same current','In series the current is the same everywhere.'));FM('V = I × R');var v2=mul(i2,rn);
        st.push(row('s','substitute',`V = ${cI(sh(i2)+' A')} × ${cR(Ls[n])}`));calc('V',v2,'V');if(!ans(v2,'V','V')) return null;
        s(sub(V2,v2),'That is the p.d. across the other resistor'+(Rs.length>2?'s':'')+'.');s(V2,'The battery’s p.d. is shared between the resistors.');s(div(V2,F(Rs.length)),'The p.d. is shared in proportion to the resistances, not equally.');}}
    else if(k==='pR'){hi=1;txt=`Resistors of ${lst} are connected in parallel. Find their combined resistance in ${O}.`;fig=circ({R:Ls,p:1});
      FM('in parallel: 1/R = 1/R₁ + 1/R₂');var inv=add(div(F(1),Rs[0]),div(F(1),Rs[1])),rp=div(F(1),inv);
      st.push(row('s','substitute',`1/R = 1/${z.R[0]} + 1/${z.R[1]} = ${sh(inv)}`),row('c','flip it',`R = 1 ÷ ${sh(inv)} = ${sh(rp)} ${O}`));
      st.push(row('k','check',`${sh(rp)} ${O} is less than the smaller resistor, ${dt(val(Rs[0])<val(Rs[1])?Rs[0]:Rs[1])} ${O}`));
      if(!ans(rp,O,O)) return null;s(sum,'That is the series total. In parallel the combined resistance is less than either resistor.');s(inv,'That is 1/R. Flip it: R = 1 ÷ that.');s(div(sum,F(2)),'Not the average: use 1/R = 1/R₁ + 1/R₂.');}
    else{fig=circ({c:z.V+' V',R:Ls,p:1,a:k==='pI'?'? A':''});
      st.push(row('k','same p.d.',`In parallel each branch has the battery’s full p.d., ${z.V} V.`));FM('I = V ÷ R');
      var b0=div(V2,Rs[0]),b1=div(V2,Rs[1]);
      if(k==='pB'){var m=z.n,bm=m?b1:b0;txt=bt+` Find the current through the ${Ls[m]} resistor in A.`;fig=fig.replace(`wel-r${m}"`,`wel-r${m} wel-hi"`);
        st.push(row('s','substitute',`I = ${cV(z.V+' V')} ÷ ${cR(Ls[m])}`));calc('I',bm,'A');if(!ans(bm,'A','A')) return null;
        s(div(V2,sum),'In parallel each resistor has the full p.d.: divide by its own resistance.');s(m?b0:b1,'That is the current through the other resistor.');}
      else{txt=bt+' Find the current from the battery in A.';
        st.push(row('s','branch 1',`I₁ = ${cV(z.V+' V')} ÷ ${cR(Ls[0])} = ${cI(sh(b0)+' A')}`),row('s','branch 2',`I₂ = ${cV(z.V+' V')} ÷ ${cR(Ls[1])} = ${cI(sh(b1)+' A')}`));
        FM('I = I₁ + I₂ (the branch currents add)');var it=add(b0,b1);calc('I',it,'A');if(!ans(it,'A','A')) return null;
        s(div(V2,sum),'That treats them as series. In parallel find each branch current, then add.');s(b0,'That is one branch only. Add the two branch currents.');s(b1,'That is one branch only. Add the two branch currents.');}}
  }
  if(!txt||!A||!f) return null;
  if(f.r) txt+=SF;
  var at=f.t+' '+unit;
  st.push({k:'el',f:'fin',html:`<span class="wel-row wel-fin"><span class="ws-m">answer = ${B(at)}</span></span>`});
  var q={k,A,unit,rnd:f.r,text:txt,equation:true,steps:st,answerText:at,slips:S.filter(y=>y[1]&&isFinite(y[0])&&ab(y[0]-val(A))>1e-9*Math.max(1,val(A))),
    html:`<span class="wel-q">${fig}<span class="wel-qt">${hi?'<span class="wel-ext">Extended</span> ':''}${txt}</span></span>`,answerHtml:`<span class="ws-m wel-a">${at}</span>`};
  q.check=y=>check(q,y);q.unitGuard=true;
  return q;
}
// ── the answer checker: its own unit reader ──
const UN={v:'V',volt:'V',a:'A',amp:'A',ampere:'A',ma:'mA',milliamp:'mA',milliampere:'mA','ω':O,ohm:O,'kω':'k'+O,kohm:'k'+O,kilohm:'k'+O,
  c:'C',coulomb:'C',w:'W',watt:'W',kw:'kW',kilowatt:'kW',j:'J',joule:'J',kj:'kJ',kilojoule:'kJ',kwh:'kWh',kilowatthour:'kWh',s:'s',sec:'s',second:'s',
  cent:'cents','¢':'cents'};
const FA={V:[1,'V'],A:[1,'A'],mA:[1e-3,'A'],[O]:[1,O],['k'+O]:[1e3,O],C:[1,'C'],W:[1,'W'],kW:[1e3,'W'],J:[1,'J'],kJ:[1e3,'J'],kWh:[3.6e6,'J'],s:[1,'s'],cents:[1,'¢']};
function unitOf(u,q){
  u=u.replace(/[\s.·-]/g,'');if(!u) return '';
  if(q.unit==='cents'&&/^c$/.test(u)) return 'cents';
  u=u.replace(/s$/,'');if(u==='')u='s';
  return UN[u]||null;
}
function check(q,s0){
  var s=String(s0==null?'':s0).toLowerCase().replace(/[−–—]/g,'-').replace(/kilo\s*ohms?/g,'kω').replace(/ohms?/g,'ω').trim(),dol=0;
  if(!s) return no('parse','Type your answer first.');
  if(s.length>40) return no('parse','That answer is too long. Type just the value.');
  s=s.replace(/(\d)[, ](?=\d{3}(\D|$))/g,'$1').replace(/^\s*(cost|[virpeqt])\s*[=≈~]/,'').trim();
  if(q.unit==='cents'&&s[0]==='$'){dol=1;s=s.slice(1);}
  if(/^\d*,\d+/.test(s)) return no('parse','Use a decimal point, not a comma.');
  var mm=s.match(/^([-+]?[\d.]*\d(?:\s*\/\s*\d+)?)(.*)$/),u=mm?unitOf(mm[2],q):'';
  if(mm) s=mm[1];
  if(u===null) return no('parse','Write the unit as '+q.unit+', or leave it off.');
  var r=L.readNumber(s);if(r.err) return no('parse',r.err);
  if(dol){r={n:mul(r.n,F(100))};s=dt(r.n);u='cents';}
  var res=num(q,s,r);
  if(u&&u!==q.unit){
    if(res.correct) return no('unit','The number is right, but check your unit: the answer is in '+q.unit+'.');
    var a=FA[u],b=FA[q.unit];
    if(a&&b&&a[1]===b[1]&&ab(val(r.n)*a[0]-val(q.A)*b[0])<=1e-6*val(q.A)*b[0]+(q.rnd?.006*val(q.A)*b[0]:0)) return no('unit','That is right in '+u+', but the question asks for '+q.unit+'.');
  }
  return res;
}
// typed digits: [significant figures, place of the last one]
function digs(s){var m=s.replace(/^[-+]/,'').match(/^(\d*)(?:\.(\d*))?$/);if(!m) return [9,-9];
  var i=m[1].replace(/^0+/,''),d=m[2]||'';if(d) return [(i+d).replace(/^0+/,'').length,-d.length];var z=i.length-i.replace(/0+$/,'').length;return [i.length-z||1,z];}
function num(q,s,r){
  var v=val(r.n),V=val(q.A),dg=digs(s),tol=.5*Math.pow(10,dg[1])+1e-9*Math.max(1,ab(V));
  if(Fr.eq(r.n,q.A)) return yes;
  if(q.rnd){if(dg[0]>=3&&ab(v-V)<=tol) return yes;
    if(dg[0]<3&&ab(v-V)<=.06*V&&!q.slips.some(y=>ab(v-y[0])<=tol)) return no('wrong','Nearly: give your answer to 3 significant figures.');}
  var hit=q.slips.filter(y=>ab(v-y[0])<=Math.max(1e-9*Math.max(1,ab(y[0])),dg[0]>1?tol:.5*Math.pow(10,dg[1]-2))).sort((x,y)=>ab(v-x[0])-ab(v-y[0]))[0];if(hit) return no('wrong',hit[1]);
  if(q.rnd&&ab(v-V)<.01*V) return no('wrong','Round to 3 significant figures: look at the fourth to decide.');
  return no('wrong','Look again. '+({V:'V = I × R, with I in A and R in Ω.',I:'I = V ÷ R, with R in Ω.',R:'R = V ÷ I, with I in A.',Q:'Q = I × t, with t in seconds.',Qi:'I = Q ÷ t.',Qt:'t = Q ÷ I.',
    P:'P = V × I.',P2:'P = I² × R.',IP:'I = P ÷ V.',E:'E = P × t, with t in seconds.',kWh:'kWh = kW × hours.',cost:'Find the kWh first, then multiply by the price.',
    sR:'In series, add the resistances.',sI:'Add the resistances, then I = V ÷ R.',sV:'Find the current first, then V = I × R for that resistor.',pR:'1/R = 1/R₁ + 1/R₂, then flip.',
    pI:'Find each branch current (V ÷ R), then add.',pB:'Each branch has the battery’s full p.d.: I = V ÷ R.'})[q.k]);
}
// ── levels ──
const W=(w,mk,t)=>({w,make:mk,t}),g=(s,u)=>({s:String(s),u});
const E12=['10','12','15','18','22','27','33','39','47','56','68','82'],RS=['2','4','5','6','8','10','12','15','20','24','30','40','48','60'];
const VS=['1.5','3','4.5','6','9','12','24'],IA=['0.1','0.2','0.25','0.3','0.4','0.5','0.6','0.8','1.2','1.5','2','2.5','3'];
const SR=['2','3','4','5','6','8','10','12','15','20','22','30','33','47','100'];
const e12=r=>{var x=r.pick(E12);return r()<.5?x:String(+x*10);};
// current and resistance for V = IR: amps and ohms, milliamps and ohms, or milliamps and kilohms
function IR(r){var p=r();if(p<.45) return [g(r.pick(IA),'A'),g(r.pick(RS),O)];
  if(p<.75) return [g(r.pick(['20','25','40','50','60','75','80','120','150','200','250']),'mA'),g(e12(r),O)];
  return [g(r.pick(['0.5','1','2','2.5','4','5','10']),'mA'),g(r.pick(['1','1.2','1.5','2','2.2','3.3','4.7','5','6.8','10']),'k'+O)];}
const ap=r=>{var a=r.pick(AP);return [a[0],r.pick(a[1])];};
function distinct(r,n,from){var o=[];while(o.length<n){var x=r.pick(from);if(o.indexOf(x)<0) o.push(x);}return o;}
var levels={
  bronze:{label:'Bronze',templates:[
    W(3,r=>{var x=IR(r);return {k:'V',c:r.pick(CO),I:x[0],R:x[1]};},'1'),
    W(3,r=>{var x=IR(r),V=r.pick(VS),k=x[1].u!==O;if(!k&&r()<.25) return {k:'I',c:CO[2],V:'230',R:g(r.pick(['20','23','25','40','46','50','100']),O),u:'A'};
      var i=div(Q(V),Q(x[1].s));return {k:'I',c:r.pick(CO),V,R:x[1],u:k||val(i)<.1?'mA':'A'};},'1'),
    W(2,r=>{var x=IR(r);return x[1].u!==O?null:{k:'R',c:r.pick(CO),V:r.pick(VS),I:x[0]};},'1'),
    W(3,r=>({k:'Q',I:r()<.7?g(r.pick(['0.2','0.25','0.4','0.5','1.5','2','3','4','5']),'A'):g(r.pick(['20','50','200','250','400','500']),'mA'),
      t:r()<.6?g(r.pick([5,10,20,30,40,45,60,90,120,150,200,300]),'s'):g(r.int(2,15),'min')}),'2'),
    W(1,r=>{var I=r.pick(['0.2','0.25','0.4','0.5','1.5','2','3','4']),t=r.int(2,30)*5,q=dt(mul(Q(I),F(t)));return r()<.5?{k:'Qi',Q:q,t:String(t)}:{k:'Qt',Q:q,I};},'2')
  ]},
  silver:{label:'Silver',templates:[
    W(2,r=>{var x=IR(r);return x[0].u==='mA'&&x[1].u!==O?null:{k:'P',c:r.pick(CO),V:r.pick(VS.concat(['230'])),I:x[0]};},'3'),
    W(2,r=>({k:'P2',c:r.pick([CO[0],CO[2]]),I:r.pick(['0.1','0.2','0.3','0.5','1.5','2','3','4','0.25']),R:r.pick(['4','5','6','8','10','12','15','20','47','100'])}),'3'),
    W(1,r=>{var a=ap(r);return r()<.2?{k:'IP',a:'car headlamp',P:r.pick(['55','60']),V:'12'}:{k:'IP',a:a[0],P:a[1],V:'230'};},'3'),
    W(2,r=>{var a=ap(r),t=r()<.5?g(r.pick([10,20,30,45,60,90,120,180,300]),'s'):g(r.int(2,20),'min'),E=mul(Q(a[1]),F(+t.s*(t.u==='min'?60:1)));
      return {k:'E',a:a[0],P:a[1],t,u:val(E)>=1e5?'kJ':'J'};},'4'),
    W(2,r=>{var a=ap(r);return {k:'kWh',a:a[0],P:a[1],t:r()<.55?g(r.pick(['0.5','1','1.5','2','3','4','5','6','8']),'h'):g(r.pick([6,12,15,20,30,45,90]),'min'),d:r()<.25?r.pick([5,7,30]):0};},'4'),
    W(2,r=>{var a=ap(r);return {k:'cost',a:a[0],P:a[1],t:r()<.6?g(r.pick(['0.5','1','2','3','4','5','6','8']),'h'):g(r.pick([15,30,45,90]),'min'),d:r()<.3?r.pick([7,30]):0,c:r.pick(['20','24','25','28','30','32','35','40'])};},'4')
  ]},
  gold:{label:'Gold',templates:[
    W(1.5,r=>({k:'sR',R:distinct(r,r()<.5?2:3,SR)}),'5'),
    W(2,r=>({k:'sI',V:r.pick(VS.slice(1)),R:distinct(r,r()<.7?2:3,SR)}),'5'),
    W(2,r=>{var R=distinct(r,r()<.75?2:3,SR);return {k:'sV',V:r.pick(VS.slice(1)),R,n:r.int(0,R.length-1)};},'5'),
    W(2,r=>({k:'pR',R:distinct(r,2,SR)}),'6'),
    W(1.5,r=>({k:'pI',V:r.pick(VS.slice(1)),R:distinct(r,2,SR)}),'6'),
    W(1,r=>({k:'pB',V:r.pick(VS.slice(1)),R:distinct(r,2,SR),n:r.int(0,1)}),'6')
  ]}
};
L.register({
  id:'electricity',
  title:'Electricity calculations',
  equation:true,
  // the order is the digit in ?mix= ; `topics:` on the page has the same names
  topics:[['Voltage, current and resistance','V = I × R. Change mA to A (÷ 1000) and kΩ to Ω (× 1000) first.'],['Charge','Q = I × t. Change mA to A (÷ 1000) and minutes to seconds (× 60) first.'],
    ['Power','P = V × I, so I = P ÷ V. P = I² × R.'],['Energy and cost','E = P × t (t in seconds for joules). For kWh use kW and hours. Cost = kWh × price.'],
    ['Series circuits','R = R₁ + R₂, the same current everywhere, the p.d. shared.'],['Parallel circuits','The same p.d. across each branch, the branch currents add; 1/R = 1/R₁ + 1/R₂ (Extended).']].map(([name,line])=>({name,line})),
  tip:'Units are optional: <kbd>4.5</kbd> or <kbd>4.5 V</kbd>; type <kbd>ohm</kbd> for Ω. Where a question asks for 3 significant figures, give at least 3.',
  instruction:{bronze:'V = I × R and Q = I × t. Change mA to A (÷ 1000), kΩ to Ω (× 1000) and minutes to seconds (× 60) first.',
    silver:'P = V × I, P = I² × R and E = P × t (t in seconds for joules). For kWh use kW and hours. Cost = kWh × price.',
    gold:'Series: R = R₁ + R₂, the same current everywhere, the p.d. shared. Parallel: the same p.d. across each branch, the branch currents add; 1/R = 1/R₁ + 1/R₂ (Extended).'},
  levels,util:{fmt,Q,unitOf},
  make:(z,level)=>z&&make(z,level)
});
})();
