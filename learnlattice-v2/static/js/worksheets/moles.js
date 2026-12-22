/* Skill (Science, Chemistry, Grades 9–10): moles. Bronze Mr, n = m ÷ M; silver particles, concentration, % by mass, gas
 volumes; gold reacting masses, limiting reactant, % yield, empirical formula. Exact fractions (LLWS.frac), 3 s.f. only
 where an answer does not stop. Tests: tests/worksheets-moles.test.js */
(()=>{
'use strict';
var L=typeof module!=='undefined'&&module.exports?require('./engine.js'):window.LLWS;
const Fr=L.frac,{F,mul,div,add,sub,val}=Fr,ab=Math.abs,SF=' Give your answer to 3 significant figures.';
const D3='dm³',C3='cm³',MC='mol/dm³',K=F(1000),AV=F(602,100),VM=F(24);
const Q=s=>{s=String(s);var i=s.indexOf('.');return i<0?F(+s):F(+s.replace('.',''),Math.pow(10,s.length-i-1));};
const dt=a=>Fr.text(a,1);
// element: [relative atomic mass, name, colour]
const EL={};
'H 1 hydrogen 1,He 4 helium 9,C 12 carbon 2,N 14 nitrogen 3,O 16 oxygen 0,Na 23 sodium 5,Mg 24 magnesium 11,Al 27 aluminium 9,P 31 phosphorus 7,S 32 sulfur 6,Cl 35.5 chlorine 4,K 39 potassium 5,Ca 40 calcium 10,Mn 55 manganese 9,Fe 56 iron 7,Cu 63.5 copper 8,Zn 65 zinc 9,Ag 108 silver 11,I 127 iodine 8,Pb 207 lead 10'
.split(',').forEach(t=>{var p=t.split(' ');EL[p[0]]=[p[1],p[2],+p[3]];});
// substance: name, and state (q: only in solution here)
const NM={},ST={};
('Mg s magnesium,Fe s iron,Cu s copper,Zn s zinc,Al s aluminium,C s carbon,S s sulfur,Na s sodium,He g helium,H2 g hydrogen,O2 g oxygen,N2 g nitrogen,Cl2 g chlorine,'+
'H2O l water,CO2 g carbon dioxide,CO g carbon monoxide,SO2 g sulfur dioxide,NH3 g ammonia,CH4 g methane,C3H8 g propane,C2H5OH l ethanol,C6H12O6 s glucose,H2O2 l hydrogen peroxide,'+
'HCl q hydrochloric acid,H2SO4 l sulfuric acid,HNO3 l nitric acid,NaCl s sodium chloride,NaOH s sodium hydroxide,KOH s potassium hydroxide,KI s potassium iodide,KNO3 s potassium nitrate,KMnO4 s potassium manganate(VII),'+
'MgO s magnesium oxide,CaO s calcium oxide,CuO s copper(II) oxide,Fe2O3 s iron(III) oxide,Al2O3 s aluminium oxide,MgCl2 s magnesium chloride,CaCl2 s calcium chloride,ZnCl2 s zinc chloride,FeCl3 s iron(III) chloride,FeS s iron(II) sulfide,'+
'CaCO3 s calcium carbonate,CuCO3 s copper(II) carbonate,Na2CO3 s sodium carbonate,NaHCO3 s sodium hydrogencarbonate,CuSO4 s copper(II) sulfate,Na2SO4 s sodium sulfate,AgNO3 s silver nitrate,PbI2 s lead(II) iodide,'+
'Ca(OH)2 s calcium hydroxide,Mg(OH)2 s magnesium hydroxide,Al(OH)3 s aluminium hydroxide,Ca(NO3)2 s calcium nitrate,Mg(NO3)2 s magnesium nitrate,Pb(NO3)2 s lead(II) nitrate,Al2(SO4)3 s aluminium sulfate,Fe2(SO4)3 s iron(III) sulfate,'+
'(NH4)2SO4 s ammonium sulfate,NH4NO3 s ammonium nitrate,CO(NH2)2 s urea,Ca3(PO4)2 s calcium phosphate')
.split(',').forEach(t=>{var m=t.match(/^(\S+) (\w) (.+)$/);NM[m[1]]=m[3];ST[m[1]]=m[2];});
/* reactions: equation | what happens | pairs given>asked (positions) | L limiting reactant, Y percentage yield (first pair) */
const RX=('2Mg+O2=2MgO|Magnesium burns in excess oxygen|0>2 2>0|L\nCaCO3=CaO+CO2|Calcium carbonate breaks down when it is heated strongly|0>1 0>2 1>0|Y\n2Cu+O2=2CuO|Copper is heated in excess oxygen|0>2 2>0|\n'+
'CH4+2O2=CO2+2H2O|Methane burns in excess oxygen|0>2 0>3|\nC3H8+5O2=3CO2+4H2O|Propane burns in excess oxygen|0>2 0>3|\n'+
'Fe2O3+3CO=2Fe+3CO2|Iron(III) oxide is reduced by carbon monoxide in a blast furnace|0>2 2>0|LY\nFe2O3+2Al=2Fe+Al2O3|Iron(III) oxide reacts with excess aluminium in the thermite reaction|0>2 2>0|LY\n'+
'Zn+2HCl=ZnCl2+H2|Zinc reacts with excess hydrochloric acid|0>2 0>3|\nCaCO3+2HCl=CaCl2+H2O+CO2|Calcium carbonate reacts with excess hydrochloric acid|0>4 0>2|\n'+
'4Al+3O2=2Al2O3|Aluminium burns in excess oxygen|0>2 2>0|L\n2Al2O3=4Al+3O2|Aluminium is extracted from molten aluminium oxide by electrolysis|0>1 1>0|Y\n2NaHCO3=Na2CO3+H2O+CO2|Sodium hydrogencarbonate breaks down when it is heated|0>1 0>3|Y\n'+
'CuCO3=CuO+CO2|Copper(II) carbonate breaks down when it is heated|0>1 0>2 1>0|Y\n2Na+Cl2=2NaCl|Sodium burns in excess chlorine|0>2 2>0|L\n2Fe+3Cl2=2FeCl3|Hot iron reacts with excess chlorine|0>2 2>0|LY\nFe+S=FeS|Iron is heated with excess sulfur|0>2 2>0|LY\n'+
'2CuO+C=2Cu+CO2|Copper(II) oxide is heated with excess carbon|0>2 2>0|LY\nCuO+H2SO4=CuSO4+H2O|Copper(II) oxide reacts with excess dilute sulfuric acid|0>2|\nC6H12O6=2C2H5OH+2CO2|Yeast ferments glucose|0>1 0>2|Y\n'+
'Pb(NO3)2+2KI=PbI2+2KNO3|Lead(II) nitrate solution reacts with excess potassium iodide solution|0>2|LY\n2H2+O2=2H2O|Hydrogen burns in excess oxygen|0>2|L')
.split('\n').map(l=>{var p=l.split('|'),s=p[0].split('='),a=s[0].split('+'),all=a.concat(s[1].split('+')).map(x=>x.match(/^(\d*)(.+)$/));
  return {eq:p[0],say:p[1],pairs:p[2].split(' ').map(x=>x.split('>').map(Number)),fl:p[3],nl:a.length,sp:all.map(m=>m[2]),co:all.map(m=>+(m[1]||1))};});
// empirical formulae
const EMP='MgO CuO Cu2O Fe2O3 FeO Al2O3 SO2 SO3 CO2 CH4 CH2 CH3 CH2O C2H6O C3H8O C3H8 NH3 NH2 NO2 N2O P2O5 CaCl2 FeCl3 FeCl2 AlCl3 MgCl2 CuCl2 ZnCl2 PbO PbO2 CaCO3 MgCO3 Na2CO3 K2CO3 Na2SO4 CuSO4 KNO3 NaNO3 CuS FeS AgCl Mg3N2'.split(' ');

// atoms per formula (as in balancing-equations.js)
function atoms(f){
  var st=[{}],ord=[],i=0,m,re=/([A-Z][a-z]?|\(|\))(\d*)/y;
  while(i<f.length){
    re.lastIndex=i;m=re.exec(f);if(!m) throw new Error('cannot read '+f);i=re.lastIndex;
    var n=m[2]?+m[2]:1,top=st[st.length-1],k;
    if(m[1]==='('){if(m[2]) throw new Error('cannot read '+f);st.push({});}
    else if(m[1]===')'){if(st.length<2) throw new Error('cannot read '+f);var g=st.pop();top=st[st.length-1];for(k in g) top[k]=(top[k]||0)+g[k]*n;}
    else{top[m[1]]=(top[m[1]]||0)+n;if(ord.indexOf(m[1])<0) ord.push(m[1]);}
  }
  if(st.length!==1) throw new Error('cannot read '+f);
  return {n:st[0],ord};
}
const Ar=e=>Q(EL[e][0]),Mof=f=>{var a=atoms(f);return a.ord.reduce((t,e)=>add(t,mul(F(a.n[e]),Ar(e))),F(0));};
const sumT=f=>{var a=atoms(f);return a.ord.map(e=>(a.n[e]>1?a.n[e]+' × ':'')+EL[e][0]).join(' + ');};
const sig=s=>{var d=s.replace('.','').replace(/^0+/,'');return s.indexOf('.')<0?d.replace(/0+$/,'').length||1:d.length;};
// {t: text, r: rounded to 3 s.f.} or null (near a rounding boundary, or too big)
function fmt(a){
  if(Fr.ends(a)){var s=dt(a);if(sig(s)<=3) return {t:s,r:0};}
  var v=val(a),e=Math.floor(Math.log10(v));if(e>2||ab(v/Math.pow(10,e)-1)<1e-9) return null;
  var p=2-e,N=a[0]*Math.pow(10,p),D=a[1],q=Math.floor(N/D),r=N-q*D;
  if(!isFinite(N)||N>9e15||ab(2*r-D)<D*.04) return null;
  if(2*r>D) q++;if(q>=1000||!p&&q%10===0) return null;
  return {t:(q/Math.pow(10,p)).toFixed(p),r:1};
}
// a step's value: exact if short, else 5 s.f. and …
const sh=a=>{if(Fr.ends(a)){var s=dt(a);if(s.length<=8) return s;}var v=val(a),k=Math.max(0,4-Math.floor(Math.log10(v))),p=Math.pow(10,k);return (Math.floor(v*p*(1+1e-12))/p).toFixed(k)+'…';};
// a fraction in units of 10²³ -> [mantissa, power]
const std=a=>{var e=23;while(val(a)>=10){a=div(a,F(10));e++;}while(val(a)<1){a=mul(a,F(10));e--;}return [a,e];};
const P10=e=>` × 10<sup>${e}</sup>`,stH=(a,f)=>{var s=std(a);return (f?f(s[0]):sh(s[0]))+P10(s[1]);};
const SUB='₀₁₂₃₄₅₆₇₈₉',SUP='⁰¹²³⁴⁵⁶⁷⁸⁹',dg=(s,m)=>s.replace(/\d/g,d=>m[d]);
const fH=f=>f.replace(/\d+/g,'<sub>$&</sub>'),plain=h=>h.replace(/<sub>(\d+)<\/sub>/g,(m,d)=>dg(d,SUB)).replace(/<sup>(\d+)<\/sup>/g,(m,d)=>dg(d,SUP)).replace(/<[^>]+>/g,'');
const MR='<i>M</i><sub>r</sub>',AR='<i>A</i><sub>r</sub>',fm=f=>`<span class="mo-f">${fH(f)}</span>`,nf=(f,c)=>`${NM[f]}, ${fm(f)}${c?',':''}`,cap=s=>s[0].toUpperCase()+s.slice(1);
const mono=f=>/^[A-Z][a-z]?$/.test(f),pw=f=>mono(f)?'atoms':'molecules';
const ck=e=>'mo-k'+EL[e][2],el=e=>`<span class="mo-el ${ck(e)}">${e}</span>`;
const cm=v=>`<b class="mo-cm">${v}</b>`,cn=v=>`<b class="mo-cn">${v}</b>`,cM=v=>`<b class="mo-cM">${v}</b>`,cv=v=>`<b class="mo-cv">${v}</b>`;
const it=h=>h.replace(/\{(\w)\}/g,'<i>$1</i>'),row=(c,lab,h)=>({k:'mo',html:`<span class="mo-row mo-r${c}"><span class="mo-chip">${lab}</span><span class="ws-m mo-line">${it(h)}</span></span>`});
// drawings: the unknown is pink
const tx=(x,y,t,c)=>`<text class="mo-t ${c||''}${/\?/.test(t)?' mo-un':''}" x="${x}" y="${y}">${t}</text>`;
const svg=(b,cs,d=0)=>`<svg class="mo-fig" viewBox="0 ${d} 124 ${94-2*d+17*cs.length}" aria-hidden="true">${b}${cs.map((c,i)=>tx(62,107-d+17*i,c[0],c[1])).join('')}</svg>`;
const dots=(p,r,c)=>p.map(d=>`<circle class="mo-dot ${c}" cx="${d[0]}" cy="${d[1]}" r="${r}"/>`).join('');
const AQ={CuSO4:'#7DB9F5',KMnO4:'#B26BD6'},TINT={KMnO4:'#6B2C8F',Fe2O3:'#B5533C',S:'#F6D743',FeS:'#6B6F73',CuO:'#3F4448',C:'#3F4448',PbI2:'#F6D02F',Cu:'#D98350',CuCO3:'#7CC7A2',Fe:'#9AA3A8',FeCl3:'#A8652F'};
const main=f=>ck(atoms(f).ord[0]);
// on the balance: a heap of solid, a beaker of liquid or a flask of gas
function stuff(f,x){
  var s=ST[f];
  if(s==='g') return `<path class="mo-gl" d="M${x-5} 8h10v11a16 16 0 1 1-10 0z"/><rect class="mo-cork" x="${x-6}" y="4" width="12" height="7" rx="2"/>`+dots([[x-8,33],[x+1,28],[x+9,35],[x-2,41],[x+6,44]],2.8,main(f));
  if(s==='l') return `<path class="mo-lq" d="M${x-17} 30h34v17a4 4 0 0 1-4 4h-26a4 4 0 0 1-4-4z"/><path class="mo-gl" d="M${x-17} 14v33a4 4 0 0 0 4 4h26a4 4 0 0 0 4-4V14"/>`;
  return `<path class="mo-heap" style="fill:${TINT[f]||(mono(f)?'#C3CCD1':'#F1F3F5')}" d="M${x-30} 51q8-22 22-27 9-6 18 0 13 6 20 27z"/><path class="mo-gr" d="M${x-12} 40h3M${x+2} 32h3M${x+10} 43h3M${x-3} 46h3"/>`;
}
const scale=(f,t,x)=>stuff(f,x)+`<rect class="mo-pan" x="${x-36}" y="51" width="72" height="5" rx="2.5"/>`+(/mol/.test(t)?tx(x,76,t,'mo-tn'):`<path class="mo-post" d="M${x} 56v7"/><rect class="mo-body" x="${x-42}" y="62" width="84" height="28" rx="7"/><rect class="mo-scr" x="${x-32}" y="67" width="64" height="18" rx="4"/><text class="mo-lcd${/\?/.test(t)?' mo-lq2':''}" x="${x}" y="81">${t}</text>`);
const bal=(f,t,cs)=>svg(scale(f,t,62),cs);
const jar=(f,cs)=>svg(`<rect class="mo-gl" x="30" y="16" width="64" height="74" rx="12"/><rect class="mo-lid" x="34" y="6" width="56" height="12" rx="4"/>`+
  dots([[43,32],[60,29],[79,34],[50,47],[69,45],[84,51],[41,62],[58,61],[75,65],[48,77],[66,78],[82,79]],5.2,main(f)),cs);
const vfl=(f,cs)=>svg(`<path class="mo-lq" ${AQ[f]?`style="fill:${AQ[f]}"`:''} d="M57 36h10v14c16 5 24 14 24 25 0 9-6 15-14 15H47c-8 0-14-6-14-15 0-11 8-20 24-25z"/><path class="mo-gl" d="M57 8h10v42c16 5 24 14 24 25 0 9-6 15-14 15H47c-8 0-14-6-14-15 0-11 8-20 24-25z"/><path class="mo-mk" d="M55 36h14"/><rect class="mo-cork" x="55" y="3" width="14" height="8" rx="2.5"/>`+dots([[48,70],[62,64],[75,73],[56,81],[70,83]],2.6,main(f)),cs);
const syr=(f,cs)=>svg(`<path class="mo-rod" d="M84 48h26M110 36v24"/><rect class="mo-gl" x="16" y="30" width="78" height="36" rx="5"/><rect class="mo-plg" x="74" y="31" width="10" height="34" rx="2"/><path class="mo-rod" d="M16 48H5"/><path class="mo-mk" d="M28 30v7M40 30v7M52 30v7M64 30v7"/>`+dots([[25,46],[38,56],[47,44],[60,52],[67,43],[30,59],[53,60]],3.6,main(f)),cs,22);
const two=(f,a,g,b,m)=>`<svg class="mo-fig mo-w2" viewBox="0 0 208 94" aria-hidden="true">${scale(f,a,46)}<path class="mo-ar" d="M${m||'94 50h18m-7-7 7 7-7 7'}"/>${scale(g,b,162)}</svg>`;
// a bar shared out by mass: [[element, share, label]]
const bar=p=>{var t=p.reduce((s,x)=>s+x[1],0);return `<span class="mo-bar">${p.map(x=>`<span class="${ck(x[0])}" style="flex:${Math.max(.02,x[1]/t).toFixed(4)}">${x[1]/t>.23?x[2]:x[1]/t>.06?x[0]:''}</span>`).join('')}</span>`;};
const NA='6.02 × 10<sup>23</sup>',GM='Change grams to moles first: n = m ÷ M.',CD=`Change ${C3} to ${D3} first: ÷ 1000.`,PF='That is the fraction. Multiply by 100 for a percentage.',RT='Use the ratio from the equation.',V24=`Multiply by 24: 1 mol takes up 24 ${D3}.`,MD='Multiply, do not divide: ';
const no=(kind,feedback)=>({correct:false,kind,feedback}),yes={correct:true,feedback:'Correct!'};
function make(z){
  var k=z.k,f=z.f,st=[],S=[],h,fig='',ars=[],note='',eq='',ext='',A,unit='',o,ans='num',q={k},end;
  const s=(v,m)=>v&&S.push([val(v),m]),use=x=>atoms(x).ord.forEach(e=>{if(ars.indexOf(e)<0) ars.push(e);});
  const R=(...a)=>st.push(row(...a)),FM=t=>R('f','formula',t),U=t=>R('s','substitute',t),zm=cm(z.m+' g');
  const fin=()=>{o=fmt(A);if(!o) return 0;if(o.r) R('r','round',`${sh(A)} ≈ ${o.t}${unit==='%'?'':' '}${unit} (3 s.f.)`);return 1;};
  // molar mass (worked out or given)
  const mm=(x,g)=>{var m=Mof(x);if(g) return m;use(x);R('m','molar mass',`${fm(x)}: {M} = ${mono(x)?'':sumT(x)+' = '}${gm(m)}`);return m;};
  const wrongM=(x,go)=>{var a=atoms(x),m=Mof(x),one=a.ord.reduce((t,e)=>add(t,Ar(e)),F(0));
    if(/\)\d/.test(x)) [x.replace(/\)\d+/g,')'),x.replace('(OH)','OH')].forEach(y=>s(go(Mof(y)),`Check the formula: the ${x.match(/\)(\d+)/)[1]} after the bracket multiplies everything inside it.`));
    if(!Fr.eq(one,m)) s(go(one),a.ord.length===1?`Check the formula: ${NM[x]} is ${fm(x)}, so M is ${dt(m)} g/mol.`:'Check the formula: the small numbers tell you how many of each atom to count.');};
  const gm=M=>cM(dt(M)+' g/mol'),mo=n=>cn(sh(n)+' mol'),mr=(M,n)=>R('s','moles',`{n} = {m} ÷ {M} = ${zm} ÷ ${gm(M)} = ${mo(n)}`);
  const vol=(V,u)=>{var v=Q(V);if(u===D3) return v;var d=div(v,K);R('u','convert',`${V} ${C3} ÷ 1000 = ${cv(dt(d)+' '+D3)}`);return d;};
  if(k==='Mr'){
    var a=atoms(f);A=Mof(f);use(f);h=`Find the relative formula mass (${MR}) of ${nf(f)}.`;
    if(/\)\d/.test(f)) R('k','brackets',`The ${f.match(/\)(\d+)/)[1]} after the bracket multiplies everything inside it.`);
    a.ord.forEach(e=>R('m',EL[e][1],`${el(e)} ${a.n[e]} × ${EL[e][0]} = ${dt(mul(F(a.n[e]),Ar(e)))}`));
    R('c','add',`${MR} = ${a.ord.map(e=>dt(mul(F(a.n[e]),Ar(e)))).join(' + ')} = ${dt(A)}`);
    st.push({k:'mo',html:bar(a.ord.map(e=>[e,a.n[e]*val(Ar(e)),e]))});
    o={t:dt(A),r:0};wrongM(f,m=>m);s(F(a.ord.reduce((t,e)=>t+a.n[e],0)),'That is the number of atoms. Multiply each one by its relative atomic mass, then add.');
  } else if(k==='n'||k==='m'){
    var M=Mof(f),given=z.g&&!mono(f)?` Its molar mass is ${dt(M)} g/mol.`:'';
    if(k==='n'){h=`Find the number of moles in ${z.m} g of ${nf(f)}.${given}`;fig=bal(f,z.m+' g',[['n = ? mol']]);mm(f,given);FM('{n} = {m} ÷ {M}');var m1=Q(z.m);
      A=div(m1,M);unit='mol';U(`{n} = ${zm} ÷ ${gm(M)} = ${sh(A)} mol`);
      s(mul(m1,M),'Divide, do not multiply: n = m ÷ M.');s(div(M,m1),'Upside down: n = m ÷ M, so the mass goes on top.');wrongM(f,x=>div(m1,x));}
    else{h=`Find the mass of ${z.n} mol of ${nf(f)}.${given}`;fig=bal(f,'? g',[[`n = ${z.n} mol`,'mo-tn']]);mm(f,given);FM('{m} = {n} × {M}');var n1=Q(z.n);
      A=mul(n1,M);unit='g';if(val(A)>=1000) return null;U(`{m} = ${cn(z.n+' mol')} × ${gm(M)} = ${sh(A)} g`);
      s(div(M,n1),MD+'m = n × M.');wrongM(f,x=>mul(n1,x));}
    if(!fin()) return null;
  } else if(k==='N'||k==='nN'||k==='mN'){
    note='1 mol = '+NA+' particles';var w=pw(f);
    if(k==='nN'){var n2=Q(z.n),N2=mul(n2,AV),nt=stH(N2,dt);if(sig(dt(std(N2)[0]))>4) return null;
      h=`A sample of ${nf(f,1)} contains ${nt} ${w}. Find the number of moles.`;fig=jar(f,[['n = ? mol']]);A=n2;unit='mol';
      FM('{n} = number of particles ÷ Avogadro constant');U(`{n} = (${nt}) ÷ (${NA}) = ${sh(A)} mol`);
      [F(1,10),F(10),F(1,100)].forEach(t=>s(mul(A,t),'The digits are right. Check the powers of ten.'));s(div(F(1),A),'Upside down: the number of particles goes on top.');
      if(!fin()) return null;}
    else{var n3,m3;ans='std';unit=w;
      if(k==='N'){n3=Q(z.n);h=`How many ${w} are in ${z.n} mol of ${nf(f)}?`;fig=jar(f,[[`n = ${z.n} mol`,'mo-tn'],['N = ?']]);}
      else{m3=Mof(f);h=`How many ${w} are in ${z.m} g of ${nf(f)}?`;fig=bal(f,z.m+' g',[['N = ?']]);mm(f);n3=div(Q(z.m),m3);if(!Fr.ends(n3)||dt(n3).length>5) return null;
        mr(m3,n3);s(mul(Q(z.m),AV),GM);}
      A=mul(n3,AV);FM('number of particles = {n} × Avogadro constant');U(`{N} = ${mo(n3)} × ${NA} = ${stH(A)}`);
      var sA=std(A);o=fmt(sA[0]);if(!o) return null;if(o.r) R('r','round',`${stH(A)} ≈ ${o.t}${P10(sA[1])} (3 s.f.)`);
      end=o.t+P10(sA[1]);s(div(AV,n3),'Multiply the moles by '+NA+', do not divide.');}
  } else if(k==='c'||k==='cm'||k==='cn'||k==='cg'){
    var u=z.u||C3,vt=z.V+' '+u,nm=nf(f,1),v,n4,M4,c4;
    if(k==='c'||k==='cm'){h=`${k==='c'?z.n+' mol':z.m+' g'} of ${nm} is dissolved in water to make ${vt} of solution. Find the concentration in ${MC}.`;
      fig=vfl(f,[[k==='c'?`n = ${z.n} mol`:`m = ${z.m} g`,k==='c'?'mo-tn':'mo-tm'],['V = '+vt,'mo-tv'],['c = ?']]);
      if(k==='cm'){M4=mm(f);n4=div(Q(z.m),M4);mr(M4,n4);}else n4=Q(z.n);
      v=vol(z.V,u);FM('{c} = {n} ÷ {V}');A=div(n4,v);unit=MC;U(`{c} = ${mo(n4)} ÷ ${cv(dt(v)+' '+D3)} = ${sh(A)} ${MC}`);
      if(u===C3) s(div(n4,Q(z.V)),CD);s(mul(n4,v),'Divide, do not multiply: c = n ÷ V.');s(div(v,n4),'Upside down: c = n ÷ V.');
      if(k==='cm'){s(div(Q(z.m),v),`That is in g/${D3}. Change grams to moles first: n = m ÷ M.`);wrongM(f,x=>div(div(Q(z.m),x),v));}
      if(!fin()||val(A)>2) return null;}
    else{c4=Q(z.c);h=k==='cn'?`A solution of ${nm} has a concentration of ${z.c} ${MC}. Find the number of moles in ${vt} of it.`:`Find the mass of ${nm} needed to make ${vt} of solution with a concentration of ${z.c} ${MC}.`;
      fig=vfl(f,[[`c = ${z.c} ${MC}`,'mo-tM'],['V = '+vt,'mo-tv'],[k==='cn'?'n = ?':'m = ?']]);v=vol(z.V,u);FM('{n} = {c} × {V}');n4=mul(c4,v);
      U(`{n} = ${cM(z.c+' '+MC)} × ${cv(dt(v)+' '+D3)} = ${mo(n4)}`);
      if(k==='cn'){A=n4;unit='mol';if(u===C3) s(mul(c4,Q(z.V)),CD);s(div(c4,v),MD+'n = c × V.');s(div(v,c4),MD+'n = c × V.');}
      else{M4=mm(f);A=mul(n4,M4);unit='g';R('c','mass',`{m} = {n} × {M} = ${mo(n4)} × ${gm(M4)} = ${sh(A)} g`);if(u===C3) s(mul(mul(c4,Q(z.V)),M4),CD);s(n4,'That is the number of moles. Multiply by M to find the mass.');wrongM(f,x=>mul(n4,x));}
      if(!fin()) return null;}
  } else if(k==='pc'){
    var e=z.e,a5=atoms(f),M5=mm(f),p5=mul(F(a5.n[e]),Ar(e));unit='%';A=mul(div(p5,M5),F(100));
    h=`Find the percentage by mass of ${EL[e][1]} in ${nf(f)}.`;fig=svg(scale(f,'100 g',62),[[`${e} = ? %`]]);
    R('c',EL[e][1],`mass of ${EL[e][1]} in 1 mol = ${a5.n[e]} × ${EL[e][0]} = ${dt(p5)} g`);FM('% by mass = mass of the element ÷ {M} × 100');
    U(`${dt(p5)} ÷ ${cM(dt(M5))} × 100 = ${sh(A)}%`);st.push({k:'mo',html:bar(a5.ord.map(x=>[x,a5.n[x]*val(Ar(x)),x]))});
    if(a5.n[e]>1) s(mul(div(Ar(e),M5),F(100)),`Count the atoms: there are ${a5.n[e]} ${e} in ${fm(f)}.`);s(div(p5,M5),PF);
    s(F(100*a5.n[e],a5.ord.reduce((t,x)=>t+a5.n[x],0)),'That is the percentage of the atoms. Use their masses.');wrongM(f,x=>mul(div(p5,x),F(100)));
    if(val(A)>=100||!fin()) return null;
  } else if(k==='gv'||k==='gn'||k==='gm'){
    note=`At r.t.p. 1 mol of any gas = 24 ${D3}`;
    if(k==='gn'){var u6=z.u,vt6=z.V+' '+u6;h=`Find the number of moles in ${vt6} of ${nf(f)}, at r.t.p.`;fig=syr(f,[['V = '+vt6,'mo-tv'],['n = ?']]);
      var v6=vol(z.V,u6);FM('{n} = {V} ÷ 24');A=div(v6,VM);unit='mol';U(`{n} = ${cv(dt(v6)+' '+D3)} ÷ 24 = ${sh(A)} mol`);
      if(u6===C3) s(div(Q(z.V),VM),CD);s(mul(v6,VM),`Divide by 24: 1 mol takes up 24 ${D3}.`);s(div(VM,v6),'Upside down: n = V ÷ 24.');}
    else{var n6;if(k==='gv'){n6=Q(z.n);h=`Find the volume of ${z.n} mol of ${nf(f)}, at r.t.p. in ${D3}.`;fig=syr(f,[[`n = ${z.n} mol`,'mo-tn'],['V = ?']]);}
      else{h=`Find the volume of ${z.m} g of ${nf(f)}, at r.t.p. in ${D3}.`;fig=syr(f,[[`m = ${z.m} g`,'mo-tm'],['V = ?']]);var M6=mm(f);n6=div(Q(z.m),M6);
        mr(M6,n6);s(mul(Q(z.m),VM),GM);wrongM(f,x=>mul(div(Q(z.m),x),VM));}
      FM('{V} = {n} × 24');A=mul(n6,VM);unit=D3;U(`{V} = ${mo(n6)} × 24 = ${sh(A)} ${D3}`);s(div(n6,VM),V24);s(div(VM,n6),V24);}
    if(!fin()) return null;
  } else if(k==='emp'){
    ans='for';ext='Extended';var a7=atoms(f),es=a7.ord,ws=z.v.map(Q),un=z.pc?'%':' g',ls=es.map((x,i)=>`${z.v[i]}${un} ${z.pc?'':'of '}${EL[x][1]}`),lst=ls.slice(0,-1).join(', ')+' and '+ls[ls.length-1];
    es.forEach(x=>ars.push(x));h=z.pc?`A compound is ${lst} by mass. Find its empirical formula.`:`A compound contains ${lst}. Find its empirical formula.`;
    fig=bar(es.map((x,i)=>[x,val(ws[i]),`${x} ${z.v[i]}${un}`]));
    var mv=ws.map((x,i)=>div(x,Ar(es[i]))),lo=mv.reduce((p,x)=>val(x)<val(p)?x:p),ra=mv.map(x=>val(x)/val(lo)),low=Math.min(...es.map(x=>a7.n[x])),r2=x=>String(+x.toFixed(2));
    if(z.pc) R('k','idea','Think of 100 g of the compound: the percentages are then masses in grams.');
    es.forEach((x,i)=>R('s',EL[x][1],`${el(x)} ${cm(z.v[i]+' g')} ÷ ${EL[x][0]} = ${mo(mv[i])}`));
    R('c','÷ smallest',`divide by ${sh(lo)}: ${es.map((x,i)=>`${x} ${z.pc?'≈ ':''}${r2(ra[i])}`).join(', ')}`);
    if(low>1) R('c','× '+low,`multiply by ${low} for whole numbers: ${es.map(x=>`${x} ${a7.n[x]}`).join(', ')}`);
    A=f;end=fm(f);
  } else{
    // gold: x a reaction, i the substance given, j the one asked for
    var x=z.x,sp=x.sp,co=x.co,sd=(p,r)=>sp.slice(p,r).map((y,i)=>`<span class="mo-s">${co[p+i]>1?`<b class="mo-co">${co[p+i]}</b>`:''}${fH(y)}</span>`).join(' + ');
    eq=`<span class="mo-eq">${sd(0,x.nl)} <span class="mo-arr">→</span> ${sd(x.nl)}</span>`;ext='Extended · Higher';q.x=x;
    const G=i=>sp[i],mol=(m,i)=>{var M=mm(G(i)),n=div(Q(m),M);R('s','moles of '+G(i).replace(/\d+/g,d=>dg(d,SUB)),`${cm(m+' g')} ÷ ${gm(M)} = ${mo(n)}`);return n;};
    const on=(n,i,j,lab)=>{var g=L.gcd(co[i],co[j]),p=co[i]/g,r=co[j]/g,nj=mul(n,F(r,p));
      R('k','ratio',`${fH(G(i))} : ${fH(G(j))} = ${co[i]} : ${co[j]}${g>1?` = ${p} : ${r}`:''}, so moles of ${fH(G(j))} = ${r+p>2?sh(n)+(r>1?' × '+r:'')+(p>1?' ÷ '+p:'')+' = ':''}${mo(nj)}`);
      var M=mm(G(j)),m=mul(nj,M);R('c',lab||'mass',`${mo(nj)} × ${gm(M)} = ${sh(m)} g`);return m;};
    if(k==='rm'){var i8=z.i,j8=z.j,n8,back=i8>=x.nl;
      h=back?`${x.say}. Find the mass of ${nf(G(j8),1)} needed to make ${z.m} g of ${nf(G(i8))}.`:`${x.say}. Find the mass of ${nf(G(j8),1)} that forms from ${z.m} g of ${nf(G(i8))}.`;
      fig=back?two(G(j8),'? g',G(i8),z.m+' g'):two(G(i8),z.m+' g',G(j8),'? g');n8=mol(z.m,i8);A=on(n8,i8,j8);unit='g';if(!fin()) return null;
      var Mi=Mof(G(i8)),Mj=Mof(G(j8));s(mul(n8,Mj),RT);s(mul(mul(n8,F(co[i8],co[j8])),Mj),'The mole ratio is upside down.');
      s(Q(z.m),'Go from mass to moles to mass.');s(mul(Q(z.m),F(co[j8],co[i8])),'The ratio is for moles, not grams. Change to moles first.');s(div(A,Mj),'That is the number of moles. Multiply by M to find the mass.');}
    else if(k==='lim'||k==='limm'){
      var j9=x.nl,ns,lg=z.mol?z.a.map(y=>y+' mol'):z.a.map(y=>y+' g'),rn=`${cap(NM[G(0)])} reacts with ${NM[G(1)]}. ${lg[0]} of ${fm(G(0))} is mixed with ${lg[1]} of ${fm(G(1))}.`;
      h=rn+(k==='lim'?' Which reactant is limiting?':` Find the maximum mass of ${nf(G(j9),1)} that can form.`);fig=two(G(0),lg[0],G(1),lg[1],'96 50h16m-8-8v16');
      ns=z.mol?z.a.map(Q):z.a.map((y,i)=>mol(y,i));var pr=ns.map((n,i)=>div(n,F(co[i]))),r9=val(pr[0])/val(pr[1]),li=r9<1?0:1;if(r9>.92&&r9<1.09||r9<.2||r9>5) return null;
      R('k','compare',`moles ÷ number in front: ${[0,1].map(i=>`${fH(G(i))} ${sh(ns[i])} ÷ ${co[i]} = ${sh(pr[i])}`).join('; ')}`);
      R('c','limiting',`${fm(G(li))} is smaller, so it runs out first. ${fm(G(1-li))} is in excess.`);
      if(k==='lim'){ans='lim';A=G(li);end=fm(A);q.other=G(1-li);}
      else{A=on(ns[li],li,j9,'max mass');unit='g';if(!fin()) return null;s(mul(mul(ns[1-li],F(co[j9],co[1-li])),Mof(G(j9))),`${cap(NM[G(1-li)])} is in excess. Use the moles of the limiting reactant.`);s(add(Q(z.a[0]),Q(z.a[1])),'Some of one reactant is left over: do not add the masses.');s(mul(ns[li],Mof(G(j9))),RT);}
    } else{
      // yield: yt theoretical yield given, yr worked out
      unit='%';var a0=Q(z.y),T;
      if(k==='yt'){ext='Extended';eq='';T=Q(z.T);f=G(z.j);h=`The theoretical yield of ${nf(f,1)} in an experiment is ${z.T} g. The actual yield is ${z.y} g. Find the percentage yield.`;fig=bal(f,z.y+' g',[[`theoretical ${z.T} g`,'mo-tM'],['yield = ? %']]);}
      else{f=G(z.j);h=`${x.say}. In one run, ${z.m} g of ${nf(G(z.i),1)} gives ${z.y} g of ${nf(f)}. Find the percentage yield.`;fig=two(G(z.i),z.m+' g',f,z.y+' g');T=on(mol(z.m,z.i),z.i,z.j,'theoretical');
        s(mul(div(a0,Q(z.m)),F(100)),'Find the theoretical yield from the equation first, then divide by that.');s(mul(div(a0,mul(T,F(co[z.i],co[z.j]))),F(100)),RT);}
      FM('% yield = actual yield ÷ theoretical yield × 100');A=mul(div(a0,T),F(100));U(`${cm(z.y+' g')} ÷ ${cM(sh(T)+' g')} × 100 = ${sh(A)}%`);if(val(A)>=99||!fin()) return null;
      s(mul(div(T,a0),F(100)),'Upside down: the actual yield goes on top.');s(div(a0,T),PF);s(sub(F(100),A),'That is the percentage lost.');
    }
  }
  if(o&&o.r) h+=SF;
  var at=end||(o.t+(unit==='%'?'%':unit?' '+unit:''));if(ans==='std') at+=' '+unit;
  st.push({k:'mo',f:'fin',html:`<span class="mo-row mo-fin"><span class="ws-m">answer = <b class="mo-a">${at}</b></span></span>`});
  var ah=ars.length?`<span class="mo-ars"><span class="mo-arl">${AR}:</span> ${ars.map(e=>`<span class="mo-tile ${ck(e)}"><b>${e}</b> ${EL[e][0]}</span>`).join(' ')}</span>`:'',
    H=(ext?`<span class="mo-ext">${ext}</span> `:'')+h;
  Object.assign(q,{f,A,ans,unit,rnd:o?o.r:0,equation:true,steps:st,answerText:plain(at),answerHtml:`<span class="ws-m mo-a">${at}</span>`,unitGuard:true,
    text:[plain(h),plain(eq),plain(note),ars.map(e=>e+' '+EL[e][0]).join(', ')].filter(Boolean).join(' | '),slips:S.filter(y=>typeof A!=='string'&&isFinite(y[0])&&ab(y[0]-val(A))>1e-9*val(A)),
    html:`<span class="mo-q${/mo-w2|mo-bar/.test(fig)?' mo-wide':''}">${fig}<span class="mo-qt">${H}${eq}${note?`<span class="mo-note">${note}</span>`:''}${ah}</span></span>`});
  q.check=y=>check(q,y);
  return q;
}
// the answer checker
const UN={mol:'mol',mole:'mol',mmol:'mmol',g:'g',gram:'g',kg:'kg','mol/dm3':MC,moldm3:MC,'mol/l':MC,'mol/litre':MC,m:MC,dm3:D3,l:D3,litre:D3,cm3:C3,ml:C3,'g/mol':'g/mol','g/dm3':'g/'+D3,'%':'%',percent:'%'};
const FA={mol:[1,1],mmol:[1e-3,1],g:[1,2],kg:[1e3,2],[D3]:[1,3],[C3]:[1e-3,3],[MC]:[1,4]};
const unitOf=u=>{u=u.replace(/³/g,'3').replace(/[\s^.·()]/g,'').replace(/dm-3|dm⁻3/,'dm3').replace(/per(?!c)/,'/');if(!u) return '';return UN[u]||UN[u.replace(/s$/,'')]||UN[u.replace(/s(?=\/)/,'')]||null;};
const unsub=s=>s.replace(/[₀-₉]/g,c=>SUB.indexOf(c)).replace(/[⁰¹²³⁴-⁹]/g,c=>SUP.indexOf(c));
function check(q,s0){
  var s=String(s0==null?'':s0).trim();
  if(!s) return no('parse','Type your answer first.');
  if(s.length>50) return no('parse','That answer is too long. Type just the answer.');
  if(q.ans==='for'||q.ans==='lim') return formula(q,s);
  s=s.toLowerCase().replace(/[−–—]/g,'-').replace(/⁻/g,'-');
  if(q.ans==='std') return big23(q,s);
  s=s.replace(/(\d)[, ](?=\d{3}(\D|$))/g,'$1').replace(/^\s*(mr|yield|[mncv])\s*[=≈~]/,'').trim();
  if(/^\d*,\d+/.test(s)) return no('parse','Use a decimal point, not a comma.');
  var mm=s.match(/^([-+]?[\d.]*\d(?:\s*\/\s*\d+)?)(.*)$/),u=mm?unitOf(mm[2]):'';if(mm) s=mm[1];
  if(u===null) return no('parse',q.unit?`Write the unit as ${q.unit}, or leave it off.`:'Type just the number.');
  var r=L.readNumber(s);if(r.err) return no('parse',r.err);
  var res=num(q,s,val(r.n));
  if(u&&u!==q.unit){
    if(res.correct) return no('unit',q.unit?`The number is right, but check your unit: the answer is in ${q.unit}.`:`The number is right, but ${MR} has no unit.`);
    var a=FA[u],b=FA[q.unit];if(a&&b&&a[1]===b[1]&&ab(val(r.n)*a[0]-val(q.A)*b[0])<=(q.rnd?.006:1e-6)*val(q.A)*b[0]) return no('unit',`That is right in ${u}, but the question asks for ${q.unit}.`);
  }
  return res;
}
// typed digits: [s.f., place of the last one]
function digs(s){var m=s.replace(/^[-+]/,'').match(/^(\d*)(?:\.(\d*))?$/);if(!m) return [9,-9];
  var i=m[1].replace(/^0+/,''),d=m[2]||'';if(d) return [(i+d).replace(/^0+/,'').length,-d.length];var z=i.length-i.replace(/0+$/,'').length;return [i.length-z||1,z];}
const HM='Find the moles first (n = m ÷ M), then ',HV=`, with V in ${D3}.`,HINT={Mr:'Multiply each relative atomic mass by its number of atoms, then add.',n:'n = m ÷ M.',m:'m = n × M.',N:'Particles = moles × '+NA+'.',nN:'n = particles ÷ ('+NA+').',mN:HM+'× '+NA+'.',
  c:'c = n ÷ V'+HV,cm:HM+'c = n ÷ V'+HV,cn:'n = c × V'+HV,cg:'m = n × M, where n = c × V'+HV,pc:'Mass of that element ÷ M × 100.',gv:'V = n × 24.',gn:'n = V ÷ 24'+HV,gm:HM+'V = n × 24.',
  rm:'Mass to moles, use the ratio, then moles to mass.',limm:'Find which reactant runs out first, then use its moles.',yt:'Actual ÷ theoretical × 100.',yr:'Find the theoretical yield first, then actual ÷ theoretical × 100.',emp:'Divide each mass by its relative atomic mass, then divide by the smallest.'};
function num(q,s,v){
  var V=val(q.A),d=digs(s),tol=.5*Math.pow(10,d[1])+1e-9*V;
  if(ab(v-V)<=1e-9*V) return yes;
  if(q.rnd){if(d[0]>=3&&ab(v-V)<=tol) return yes;
    if(d[0]<3&&ab(v-V)<=.06*V&&!q.slips.some(y=>ab(v-y[0])<=tol)) return no('wrong','Nearly: give your answer to 3 significant figures.');}
  var hit=q.slips.filter(y=>ab(v-y[0])<=Math.max(1e-9*y[0],d[0]>=2?tol:0)).sort((x,y)=>ab(v-x[0])-ab(v-y[0]))[0];if(hit) return no('wrong',hit[1]);
  if(q.rnd&&ab(v-V)<.01*V) return no('wrong','Round to 3 significant figures: look at the fourth to decide.');
  return no('wrong','Look again. '+HINT[q.k]);
}
// 3.01 × 10^23, 3.01e23, 3.01x10²³
function big23(q,s){
  s=s.replace(/10([⁰¹²³⁴-⁹]+)/,(m,d)=>'10^'+unsub(d)).replace(/^\s*n\s*=/,'').replace(/(molecules?|atoms?|particles?)\s*$/,(m,w)=>{if(w[0]!=='p'&&w[0]!==q.unit[0]) q.bad=1;return '';}).replace(/\s+/g,'').replace(/[×x·]/g,'*');
  var bad=q.bad,m=s.match(/^(\d*\.?\d+)(?:\*10\^?\(?(\d+)\)?|e\+?(\d+))$/);q.bad=0;
  if(!m) return no('parse',/^\d*\.?\d+$/.test(s)&&s.length<20?'Include the power of ten: type it as 3.01 × 10^23 or 3.01e23.':'Type standard form as 3.01 × 10^23 or 3.01e23.');
  if(m[2]&&!/10\^|10\(/.test(s)) return no('parse','Use ^ for the power: 3.01 × 10^23.');
  var p=+(m[2]||m[3]),v=+m[1]*Math.pow(10,p-23),d=digs(m[1]),V=val(q.A),tol=(.5*Math.pow(10,d[1])+1e-9)*Math.pow(10,p-23);
  if(ab(v-V)<=1e-9*V||q.rnd&&d[0]>=3&&ab(v-V)<=tol) return bad?no('unit',`The number is right, but these are ${q.unit}.`):yes;
  if(q.rnd&&d[0]<3&&ab(v-V)<=.06*V) return no('wrong','Nearly: give your answer to 3 significant figures.');
  var lg=Math.log10(v/V);if(ab(lg)>.5&&ab(lg-Math.round(lg))<.003) return no('wrong','The digits are right. Check the power of ten.');
  var hit=q.slips.find(y=>ab(v-y[0])<=Math.max(tol,1e-9*y[0]));
  return no('wrong',hit?hit[1]:'Look again. '+HINT[q.k]);
}
// a formula or, for a limiting reactant, its name
function formula(q,s){
  var lim=q.ans==='lim',t=unsub(s).replace(/[\s_.]/g,''),g=s.toLowerCase().replace(/\s+/g,' '),a,w=q.A,b=atoms(w);
  if(lim) for(var f of [w,q.other]) if(g===(a=NM[f].toLowerCase())||g===a.replace(/\([iv]+\)/,'')||t===f) return f===w?yes:no('wrong',`${cap(NM[f])} is in excess. Divide each number of moles by the number in front, then compare: the smaller one runs out first.`);
  try{a=atoms(t);if(!a.ord.length||a.ord.some(e=>!EL[e])) throw 0;}catch(x){return no('parse',lim?`Type the name or the formula of one reactant, like ${plain(fm(w))[0]==='O'?'Mg':'O2'}.`:'Type a formula with capital letters and whole numbers, like Fe2O3.');}
  if(lim) return no('wrong',q.x.sp.indexOf(t)>=0?'That is a product. The limiting reactant is on the left of the equation.':'Choose one of the two reactants in the question.');
  var k=b.ord,same=k.length===a.ord.length&&k.every(e=>a.n[e]);
  if(!same) return no('wrong','Use exactly the elements in the question: '+k.join(', ')+'.');
  if(k.every(e=>a.n[e]===b.n[e])) return yes;
  var r=a.n[k[0]]/b.n[k[0]];if(r>1&&k.every(e=>ab(a.n[e]/b.n[e]-r)<1e-9)) return no('simplify','The ratio is right. Now write it with the smallest whole numbers.');
  if(k.length===2&&a.n[k[0]]===b.n[k[1]]&&a.n[k[1]]===b.n[k[0]]) return no('wrong','The numbers are the wrong way round. Check which element has more moles.');
  return no('wrong','Look again. '+HINT.emp);
}
const W=(w,mk)=>({w,make:mk}),pk=(r,s)=>r.pick(s.split(' '));
const MRS='H2O CO2 NH3 CH4 NaOH NaCl MgO CaCO3 HNO3 H2SO4 Fe2O3 Al2O3 CuO CuSO4 Na2CO3 KNO3 KMnO4 C6H12O6 C2H5OH NaHCO3 Na2SO4 AgNO3 MgCl2 FeCl3 PbI2 SO2 C3H8 H2O2 ZnCl2 KOH',MRB='Ca(OH)2 Mg(OH)2 Al(OH)3 Ca(NO3)2 Mg(NO3)2 Pb(NO3)2 Al2(SO4)3 Fe2(SO4)3 (NH4)2SO4 CO(NH2)2 Ca3(PO4)2';
const WT='Mg Fe Cu Zn Al C S H2O CO2 O2 N2 H2 Cl2 NH3 CH4 NaOH NaCl MgO CaCO3 CaO CuO Fe2O3 Al2O3 CuSO4 Na2CO3 KNO3 C6H12O6 C2H5OH NaHCO3 AgNO3 Ca(OH)2 Mg(OH)2 Ca(NO3)2 (NH4)2SO4 CO(NH2)2',MOL='H2O CO2 O2 N2 H2 NH3 CH4 SO2 C6H12O6 C2H5OH C3H8 He Fe Cu Mg C Al Zn',GAS='CO2 O2 N2 H2 NH3 CH4 SO2 Cl2 He CO';
const SOL='NaOH NaCl KOH KI KNO3 Na2CO3 C6H12O6 CuSO4 AgNO3 KMnO4 CaCl2',NS='0.05 0.1 0.15 0.2 0.25 0.3 0.4 0.5 0.6 0.75 0.8 1.5 2 2.5 3 4 5',CS='0.05 0.1 0.2 0.25 0.4 0.5 0.8 1 1.5 2',VS='50 100 200 250 400 500 750';
const cmax=(f,c)=>+c<=(f==='KMnO4'?.25:/CuSO4|Na2CO3/.test(f)?1:2);
const wt=(f,n)=>{var m=mul(Q(n),Mof(f)),t=dt(m);return sig(t)<=4&&val(m)>=.1&&val(m)<1000?t:null;};
const messy='2 5 8 10 12 15 20 25 30 40 50 60 75 100 150 200';
const mass=(r,f,p)=>r()<(p==null?.8:p)?wt(f,pk(r,NS)):pk(r,messy);
const PCS='NH4NO3 N,(NH4)2SO4 N,CO(NH2)2 N,KNO3 N,KNO3 K,Ca(NO3)2 N,Fe2O3 Fe,Al2O3 Al,CaCO3 Ca,CaCO3 C,H2O O,H2O H,CuSO4 Cu,CuO Cu,MgO Mg,CO2 C,CH4 C,CH4 H,C6H12O6 C,C6H12O6 O,NaCl Na,Ca(OH)2 O,Mg(OH)2 Mg,SO2 S,NaHCO3 C,C2H5OH C,Na2CO3 Na,PbI2 Pb,FeS Fe,AgNO3 Ag'.split(',').map(x=>x.split(' '));
const RY=RX.filter(x=>/Y/.test(x.fl)),RL=RX.filter(x=>/L/.test(x.fl));
// an actual yield, at most 3 s.f.
function act(r,T){var y=fmt(mul(T,F(r.int(8,19)*5+(r()<.3?r.int(1,4):0),100)));return y&&+y.t>=.1?y.t:null;}
const theo=(x,m)=>{var p=x.pairs[0];return mul(mul(div(Q(m),Mof(x.sp[p[0]])),F(x.co[p[1]],x.co[p[0]])),Mof(x.sp[p[1]]));};
const ok=o=>{for(var k in o) if(o[k]===null) return null;return o;};
var levels={
  bronze:{label:'Bronze',templates:[
    W(3,r=>({k:'Mr',f:pk(r,MRS)})),
    W(2,r=>({k:'Mr',f:pk(r,MRB)})),
    W(4,r=>{var f=pk(r,WT);return ok({k:'n',f,m:mass(r,f,.85),g:r()<.5?1:0});}),
    W(4,r=>{var f=pk(r,WT);return {k:'m',f,n:pk(r,NS),g:r()<.5?1:0};})]},
  silver:{label:'Silver',templates:[
    W(2,r=>({k:'N',f:pk(r,MOL),n:pk(r,NS+' 0.01 0.02 0.35 1.2 10')})),
    W(1.2,r=>({k:'nN',f:pk(r,MOL),n:pk(r,NS+' 0.01 0.02 10')})),
    W(1.2,r=>{var f=pk(r,MOL);return ok({k:'mN',f,m:wt(f,pk(r,NS))});}),
    W(1.5,r=>{var f=pk(r,SOL+' HCl H2SO4');var l=r()<.2;return {k:'c',f,n:pk(r,'0.01 0.02 0.025 0.03 0.04 0.05 0.1 0.15 0.2 0.25 0.3 0.4 0.5'),V:l?pk(r,'1.5 2 2.5'):pk(r,VS),u:l?D3:C3};}),
    W(1.2,r=>{var f=pk(r,SOL+' HCl H2SO4'),c=pk(r,CS+' 0.15');return cmax(f,c)?{k:'cn',f,c,V:pk(r,'10 15 20 25 30 40 '+VS)}:null;}),
    W(1.2,r=>{var f=pk(r,SOL),V=pk(r,VS),c=pk(r,CS),m=r()<.75?wt(f,dt(div(mul(Q(c),Q(V)),K))):pk(r,'2 3 4 5 6 8 10');return m&&val(div(div(Q(m),Mof(f)),div(Q(V),K)))<=(cmax(f,2)?2:cmax(f,1)?1:.25)?{k:'cm',f,m,V}:null;}),
    W(1.2,r=>{var f=pk(r,SOL),c=pk(r,CS);return cmax(f,c)?{k:'cg',f,c,V:pk(r,VS)}:null;}),
    W(3,r=>{var p=r.pick(PCS);return {k:'pc',f:p[0],e:p[1]};}),
    W(1.2,r=>({k:'gv',f:pk(r,GAS),n:pk(r,NS+' 0.02 0.01 0.35 10')})),
    W(1.2,r=>r()<.5?{k:'gn',f:pk(r,GAS),V:pk(r,'1.2 2.4 3.6 4.8 6 7.2 8 9.6 12 18 30 36 48 60 72'),u:D3}:{k:'gn',f:pk(r,GAS),V:pk(r,'24 48 60 72 100 120 150 180 240 300 360 480 600 720 960'),u:C3}),
    W(1.2,r=>{var f=pk(r,GAS);return ok({k:'gm',f,m:mass(r,f)});})]},
  gold:{label:'Gold',templates:[
    W(4,r=>{var x=r.pick(RX),p=r.pick(x.pairs);return ok({k:'rm',x,i:p[0],j:p[1],m:mass(r,x.sp[p[0]])});}),
    W(1.6,r=>{var x=r.pick(RL);if(r()<.4) return {k:'lim',x,mol:1,a:[pk(r,NS),pk(r,NS)]};return ok(lp(r,x,'lim'));}),
    W(1.9,r=>lp(r,r.pick(RL),'limm')),
    W(1.1,r=>{var x=r.pick(RY),T=pk(r,'2.5 4 5 6 8 10 12 12.5 15 16 20 24 25 32 40 50'),y=act(r,Q(T));return y&&{k:'yt',x,j:x.pairs[0][1],T,y};}),
    W(2,r=>{var x=r.pick(RY),p=x.pairs[0],m=mass(r,x.sp[p[0]],.85),y=m&&act(r,theo(x,m));return y&&{k:'yr',x,i:p[0],j:p[1],m,y};}),
    W(3.4,r=>{var f=r.pick(EMP),a=atoms(f),v,t;
      if(r()<.55){t=Q(pk(r,'0.05 0.1 0.15 0.2 0.25 0.3 0.4 0.5'));v=a.ord.map(e=>dt(mul(mul(t,F(a.n[e])),Ar(e))));return v.every(x=>sig(x)<=4&&+x>=.1)?{k:'emp',f,v}:null;}
      var M=val(Mof(f));v=a.ord.map(e=>(Math.round(1000*a.n[e]*val(Ar(e))/M)/10).toFixed(1).replace('.0',''));
      return ab(v.reduce((s,x)=>s+ +x,0)-100)<.01?{k:'emp',f,v,pc:1}:null;})]}
};
function lp(r,x,k){var a=[0,1].map(i=>r()<.85?wt(x.sp[i],pk(r,NS)):pk(r,messy));return a[0]&&a[1]?{k,x,a}:null;}
L.register({
  id:'moles',
  title:'Moles and molar mass',
  equation:true,
  tip:'Units are optional: <kbd>0.2</kbd>, <kbd>0.2 mol</kbd> or <kbd>0.2 mol/dm3</kbd>. Type <kbd>3.01e23</kbd> or <kbd>3.01 x 10^23</kbd> for standard form and <kbd>Fe2O3</kbd> for a formula. Where a question asks for 3 significant figures, give at least 3.',
  instruction:{bronze:'Relative formula mass: add the relative atomic masses of every atom. Then n = m ÷ M and m = n × M (m in g, M in g/mol).',
    silver:'Particles = n × 6.02 × 10²³. Concentration c = n ÷ V, with V in dm³ (1000 cm³ = 1 dm³). Gas volume at r.t.p. = n × 24 dm³.',
    gold:'Mass to moles, use the ratio from the balanced equation, then moles back to mass. The limiting reactant runs out first.'},
  levels,util:{EL,NM,RX,EMP},
  make:(z,level)=>z&&make(z,level)
});
// online: show a typed 10^23 as 10²³ in the echo line
if(typeof document!=='undefined') document.addEventListener('input',e=>{var t=e.target,b=t.closest('[data-skill="moles"] [data-q]');
  if(b&&/\^/.test(t.value)) b.querySelector('.ws-echo').innerHTML='You typed: '+t.value.replace(/[<>&]/g,'').replace(/\*/g,'×').replace(/\^(\d+)/g,'<sup>$1</sup>');});
})();
