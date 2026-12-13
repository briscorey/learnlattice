/* Science: balancing chemical equations (Grades 8–10). Bronze counts atoms (brackets, big numbers) and balances
 elements combining, silver three or four substances or a missing number, gold combustion, polyatomic ions in brackets
 and word equations. Only real reactions (RX); the numbers are computed (null space of the atom matrix, smallest whole
 numbers). Online: the boxes become inputs synced into the engine's answer field as "2,,2" (empty = 1).
 Tests: tests/worksheets-balancing-equations.test.js */
(()=>{
'use strict';
var L=typeof module!=='undefined'&&module.exports?require('./engine.js'):window.LLWS;
const {F,sub,mul,div,Z}=L.frac,gcd=L.gcd,AR='→';
// b bronze, s silver, c gold combustion, p gold polyatomic ions and brackets
const RX={
b:'H2+O2=H2O,Mg+O2=MgO,Na+Cl2=NaCl,N2+H2=NH3,H2+Cl2=HCl,Ca+O2=CaO,Cu+O2=CuO,Zn+O2=ZnO,K+Cl2=KCl,Li+O2=Li2O,Na+O2=Na2O,H2+Br2=HBr,Li+Cl2=LiCl,Mg+N2=Mg3N2,Na+Br2=NaBr,C+O2=CO,SO2+O2=SO3,N2+O2=NO,NO+O2=NO2,H2O=H2+O2,NaCl=Na+Cl2,Na+S=Na2S',
s:'Al+O2=Al2O3,Fe+O2=Fe2O3,Fe+Cl2=FeCl3,Al+Cl2=AlCl3,Al+Br2=AlBr3,Al+S=Al2S3,Li+N2=Li3N,KClO3=KCl+O2,H2O2=H2O+O2,Al2O3=Al+O2,Ag2O=Ag+O2,HgO=Hg+O2,NaN3=Na+N2,KNO3=KNO2+O2,CO+O2=CO2,C+CO2=CO,Na2O+H2O=NaOH,Zn+HCl=ZnCl2+H2,Mg+HCl=MgCl2+H2,Fe+HCl=FeCl2+H2,Al+HCl=AlCl3+H2,Na+H2O=NaOH+H2,K+H2O=KOH+H2,Li+H2O=LiOH+H2,Fe2O3+CO=Fe+CO2,Fe2O3+C=Fe+CO2,NH3+O2=NO+H2O,CuO+HCl=CuCl2+H2O,MgO+HCl=MgCl2+H2O,Mg+CO2=MgO+C,Al+Fe2O3=Al2O3+Fe,Cl2+KBr=KCl+Br2,Cl2+NaI=NaCl+I2,H2S+O2=SO2+H2O,NaHCO3=Na2CO3+H2O+CO2',
c:'CH4+O2=CO2+H2O,C2H6+O2=CO2+H2O,C3H8+O2=CO2+H2O,C4H10+O2=CO2+H2O,C5H12+O2=CO2+H2O,C6H14+O2=CO2+H2O,C8H18+O2=CO2+H2O,C2H4+O2=CO2+H2O,C3H6+O2=CO2+H2O,C2H2+O2=CO2+H2O,C2H5OH+O2=CO2+H2O,CH3OH+O2=CO2+H2O,CH4+O2=CO+H2O,C6H12O6+O2=CO2+H2O,CO2+H2O=C6H12O6+O2',
p:'Ca(OH)2+HCl=CaCl2+H2O,Ca+H2O=Ca(OH)2+H2,NaOH+H2SO4=Na2SO4+H2O,KOH+H2SO4=K2SO4+H2O,Al+H2SO4=Al2(SO4)3+H2,Pb(NO3)2+KI=PbI2+KNO3,BaCl2+Na2SO4=BaSO4+NaCl,AgNO3+CaCl2=AgCl+Ca(NO3)2,FeCl3+NaOH=Fe(OH)3+NaCl,CuSO4+NaOH=Cu(OH)2+Na2SO4,Mg(OH)2+HCl=MgCl2+H2O,Ba(OH)2+HCl=BaCl2+H2O,Ca(OH)2+HNO3=Ca(NO3)2+H2O,H3PO4+NaOH=Na3PO4+H2O,(NH4)2SO4+NaOH=Na2SO4+NH3+H2O,NH3+H2SO4=(NH4)2SO4,CaCO3+HCl=CaCl2+H2O+CO2,Na2CO3+HCl=NaCl+H2O+CO2,CaCO3+HNO3=Ca(NO3)2+H2O+CO2,Na2CO3+HNO3=NaNO3+H2O+CO2,MgCO3+HNO3=Mg(NO3)2+H2O+CO2,Cu(NO3)2=CuO+NO2+O2,Pb(NO3)2=PbO+NO2+O2,Al(OH)3+HCl=AlCl3+H2O,Fe2(SO4)3+NaOH=Fe(OH)3+Na2SO4,Al2(SO4)3+Ca(OH)2=Al(OH)3+CaSO4,Cu+AgNO3=Cu(NO3)2+Ag'};
// names for word equations (silver and gold substances; UK school spelling)
const NM={};
('Al aluminium,Fe iron,Li lithium,Na sodium,K potassium,Ca calcium,Mg magnesium,Zn zinc,Cu copper,Ag silver,Hg mercury,C carbon,S sulfur,H2 hydrogen,O2 oxygen,N2 nitrogen,Cl2 chlorine,Br2 bromine,I2 iodine,'+
'H2O water,H2O2 hydrogen peroxide,CO carbon monoxide,CO2 carbon dioxide,NO nitrogen monoxide,NO2 nitrogen dioxide,SO2 sulfur dioxide,NH3 ammonia,H2S hydrogen sulfide,HCl hydrochloric acid,H2SO4 sulfuric acid,HNO3 nitric acid,H3PO4 phosphoric acid,'+
'Al2O3 aluminium oxide,Fe2O3 iron(III) oxide,FeCl3 iron(III) chloride,FeCl2 iron(II) chloride,AlCl3 aluminium chloride,AlBr3 aluminium bromide,Al2S3 aluminium sulfide,Li3N lithium nitride,KClO3 potassium chlorate,KCl potassium chloride,Ag2O silver oxide,HgO mercury(II) oxide,NaN3 sodium azide,KNO3 potassium nitrate,KNO2 potassium nitrite,Na2O sodium oxide,NaOH sodium hydroxide,ZnCl2 zinc chloride,MgCl2 magnesium chloride,KOH potassium hydroxide,LiOH lithium hydroxide,CuO copper(II) oxide,CuCl2 copper(II) chloride,MgO magnesium oxide,KBr potassium bromide,NaI sodium iodide,NaCl sodium chloride,NaHCO3 sodium hydrogencarbonate,Na2CO3 sodium carbonate,'+
'CH4 methane,C2H6 ethane,C3H8 propane,C4H10 butane,C5H12 pentane,C6H14 hexane,C8H18 octane,C2H4 ethene,C3H6 propene,C2H2 ethyne,C2H5OH ethanol,CH3OH methanol,C6H12O6 glucose,'+
'Ca(OH)2 calcium hydroxide,CaCl2 calcium chloride,Na2SO4 sodium sulfate,K2SO4 potassium sulfate,Al2(SO4)3 aluminium sulfate,Pb(NO3)2 lead(II) nitrate,KI potassium iodide,PbI2 lead(II) iodide,BaCl2 barium chloride,BaSO4 barium sulfate,AgNO3 silver nitrate,AgCl silver chloride,Ca(NO3)2 calcium nitrate,Fe(OH)3 iron(III) hydroxide,CuSO4 copper(II) sulfate,Cu(OH)2 copper(II) hydroxide,Mg(OH)2 magnesium hydroxide,Ba(OH)2 barium hydroxide,Na3PO4 sodium phosphate,(NH4)2SO4 ammonium sulfate,CaCO3 calcium carbonate,NaNO3 sodium nitrate,MgCO3 magnesium carbonate,Mg(NO3)2 magnesium nitrate,Cu(NO3)2 copper(II) nitrate,PbO lead(II) oxide,Al(OH)3 aluminium hydroxide,Fe2(SO4)3 iron(III) sulfate,CaSO4 calcium sulfate')
.split(',').forEach(t=>{var i=t.indexOf(' ');NM[t.slice(0,i)]=t.slice(i+1);});
// bronze atom counting
var COUNT='H2O CO2 NH3 CH4 NaCl H2SO4 CaCO3 NaOH HNO3 Fe2O3 Al2O3 C3H8 CuSO4 Na2CO3 KMnO4 C6H12O6 C2H5OH NaHCO3 H3PO4 K2SO4 Ca(OH)2 Mg(OH)2 Ca(NO3)2 Al(OH)3 Al2(SO4)3 (NH4)2SO4 Fe(OH)3 Pb(NO3)2 Mg(NO3)2 Ba(OH)2 Cu(NO3)2 Ca3(PO4)2 Fe2(SO4)3'.split(' ');

// atoms per formula, elements in the order written
function atoms(f){
  var st=[{}],ord=[],i=0,m,re=/([A-Z][a-z]?|\(|\))(\d*)/y;
  while(i<f.length){
    re.lastIndex=i;m=re.exec(f);
    if(!m) throw new Error('cannot read formula '+f);
    i=re.lastIndex;
    var n=m[2]?+m[2]:1,top=st[st.length-1];
    if(m[1]==='('){if(m[2]) throw new Error('number after ( in '+f);st.push({});}
    else if(m[1]===')'){var g=st.pop();top=st[st.length-1];for(var k in g) top[k]=(top[k]||0)+g[k]*n;}
    else{top[m[1]]=(top[m[1]]||0)+n;if(ord.indexOf(m[1])<0) ord.push(m[1]);}
  }
  if(st.length!==1) throw new Error('unclosed bracket in '+f);
  return {n: st[0],ord};
}
// smallest whole numbers: the null space of the atom matrix (exactly one free column), scaled, divided by the HCF
function balance(sp,nl){
  var els=[],A=sp.map(atoms),n=sp.length,piv=[],r=0,c,i;
  A.forEach(a=>a.ord.forEach(e=>{if(els.indexOf(e)<0) els.push(e);}));
  var M=els.map(e=>sp.map((s,j)=>F((j<nl?1:-1)*(A[j].n[e]||0))));
  for(c=0;c<n&&r<M.length;c++){
    var p=M.findIndex((row,k)=>k>=r&&!Z(row[c]));
    if(p<0) continue;
    var t=M[p];M[p]=M[r];M[r]=t;
    var pv=M[r][c];M[r]=M[r].map(x=>div(x,pv));
    for(i=0;i<M.length;i++) if(i!==r&&!Z(M[i][c])){var f=M[i][c];M[i]=M[i].map((x,k)=>sub(x,mul(f,M[r][k])));}
    piv.push(c);r++;
  }
  if(piv.length!==n-1) throw new Error('not one way to balance '+sp.join(' '));
  var fr=[...Array(n).keys()].find(k=>piv.indexOf(k)<0),v=Array(n);
  v[fr]=F(1);piv.forEach((pc,k)=>{v[pc]=F(-M[k][fr][0],M[k][fr][1]);});
  var den=v.reduce((d,x)=>d*x[1]/gcd(d,x[1]),1),w=v.map(x=>x[0]*den/x[1]),h=w.reduce((a,b)=>gcd(a,b));
  w=w.map(x=>x/h*(w[0]<0?-1:1));
  if(w.some(x=>x<=0)) throw new Error('no positive balance for '+sp.join(' '));
  return {co: w,els,A};
}
var ALL=[];
for(const lv in RX) RX[lv].split(',').forEach(k=>{
  var s=k.split('='),l=s[0].split('+'),sp=l.concat(s[1].split('+')),b=balance(sp,l.length);
  ALL.push({sp,nl: l.length,co: b.co,els: b.els,A: b.A,names: lv==='b'?null:sp.map(f=>NM[f]),lv,key: s[0].split('+').join(' + ')+' = '+s[1].split('+').join(' + ')});
});
const BY=t=>ALL.filter(x=>t.indexOf(x.lv)>=0);

// each element its own colour (fixed for the common ones), never two alike in one question
var FIX={O: 0,H: 1,C: 2,N: 3,Cl: 4,Na: 5,S: 6,Fe: 7};
function colours(els){
  var out={},used=[];
  els.forEach(e=>{if(e in FIX){out[e]=FIX[e];used.push(FIX[e]);}});
  els.forEach(e=>{if(!(e in out)){var k=[8,9,10,11,0,1,2,3,4,5,6,7].find(x=>used.indexOf(x)<0);out[e]=k;used.push(k);}});
  return out;
}

// output
const fH=f=>f.replace(/(\d+)/g,'<sub>$1</sub>'),coT=c=>c===1?'':String(c);
const box=(lab,i)=>`<span class="wsb-b" data-l="${lab}" data-i="${i}"></span>`;
const side=(x,a,b,f)=>x.sp.slice(a,b).map((s,i)=>f(s,a+i)).join(' + ');
const eqStr=(x,f)=>side(x,0,x.nl,f)+' '+AR+' '+side(x,x.nl,x.sp.length,f);
const eqText=(x,co)=>eqStr(x,(s,j)=>coT(co?co[j]:1)+s);
const wrap=h=>'<span class="wsb-eq">'+h.replace(' '+AR+' ',' <span class="wsb-ar">'+AR+'</span> ')+'</span>';
const cH=(c,hi)=>`<span class="wsb-c${hi?' wsb-hi':''}">${c}</span>`;
// co: the numbers (a 1 is not shown); hi: the number to highlight; no co: boxes
const eqHtml=(x,co,hi)=>wrap(eqStr(x,(s,j)=>'<span class="wsb-s">'+(co?(co[j]===1&&hi!==j?'':cH(co[j],hi===j)):box('number in front of '+s,j))+fH(s)+'</span>'));
const elH=(e,k)=>`<span class="wsb-el wsb-k${k}">${e}</span>`;
const sideN=(x,co,e,right)=>x.sp.reduce((t,s,j)=>t+((j>=x.nl)===right?co[j]*(x.A[j].n[e]||0):0),0);
// the atom table: a little balance per element, a bar on each side
function table(x,co,title){
  var col=colours(x.els),rows=x.els.map(e=>[e,sideN(x,co,e,false),sideN(x,co,e,true)]),mx=Math.max(...rows.map(r=>Math.max(r[1],r[2])));
  const bar=(n,k)=>`<span class="wsb-bar wsb-k${k}" style="--w:${Math.max(6,Math.round(100*n/mx))}%"><i></i><b>${n}</b></span>`,R='role="cell"';
  return `<span class="wsb-tab" role="table" aria-label="${title}"><span class="wsb-tr wsb-th" role="row"><span role="columnheader">Element</span><span role="columnheader">Left</span><span role="columnheader"></span><span role="columnheader">Right</span></span>`+
    rows.map(r=>`<span class="wsb-tr ${r[1]===r[2]?'is-ok':'is-no'}" role="row"><span ${R}>${elH(r[0],col[r[0]])}</span><span ${R} class="wsb-lft">${bar(r[1],col[r[0]])}</span>`+
      `<span ${R} class="wsb-mid">${r[1]===r[2]?'=':'≠'}</span><span ${R}>${bar(r[2],col[r[0]])}</span></span>`).join('')+'</span>';
}
const H=html=>({k: 'bal',html}),head=text=>({k: 'head',text});
// worked solution: table before, one element at a time (elements alone in a substance, then O, then H, last), table after
function balSteps(x,miss){
  var given=miss!=null,co=given?x.co.slice():x.sp.map(()=>1),set=x.sp.map((s,j)=>given&&j!==miss),st=[],col=colours(x.els),first=1;
  st.push(head(given?'Find the box from one element':'Count the atoms: every number in front is 1 to start'));
  if(!given) st.push(H(table(x,co,'Atoms before balancing')));
  const one=e=>x.A.some(a=>a.ord.length===1&&a.ord[0]===e),many=e=>x.A.filter(a=>a.n[e]).length;
  x.els.slice().sort((a,b)=>(one(a)-one(b))||((a==='O')-(b==='O'))||((a==='H')-(b==='H'))||(many(a)-many(b))).forEach(e=>{
    var js=x.sp.map((s,j)=>j).filter(j=>x.A[j].n[e]&&!set[j]);
    if(!js.length) return;
    js.forEach(j=>{set[j]=true;co[j]=x.co[j];});
    if(given){
      var o=co.slice();o[miss]=0;
      var kn=sideN(x,o,e,miss>=x.nl),other=sideN(x,co,e,miss<x.nl),per=x.A[miss].n[e];
      st.push(H(`${elH(e,col[e])} the other side has <b>${other}</b>`+(kn?`, this side has <b>${kn}</b> without the box`:'')+
        `. Each ${fH(x.sp[miss])} has ${per}, so ☐ = ${kn?'('+other+' − '+kn+')':other} ÷ ${per} = ${cH(x.co[miss],1)}`));
      return;
    }
    if(first){st.push(head('Balance one element at a time'));first=0;}
    var ch=js.filter(j=>x.co[j]!==1),n=sideN(x,co,e,false);
    st.push(H(`<span class="wsb-do">${elH(e,col[e])} ${ch.length?'put '+ch.map(j=>cH(x.co[j])+' in front of '+fH(x.sp[j])).join(' and ')+`: ${e} is ${n} = ${n}`:`is already balanced: ${n} = ${n}`} <span class="wsb-tick">✓</span></span>`+(ch.length?eqHtml(x,co):'')));
  });
  if(given) st.push(H(eqHtml(x,x.co,miss)));
  st.push(head('Check: every element balances'),H(table(x,x.co,'Atoms after balancing')));
  return st;
}

// questions
function qBal(x,word){
  var q={x,kind: word?'word':'bal',answer: x.co,boxes: x.sp.length},L2=x.names&&x.names.slice(0,x.nl).join(' + '),R2=x.names&&x.names.slice(x.nl).join(' + ');
  q.text=eqText(x); // the same reaction never twice on a sheet (a missing number would give another question away)
  q.html=word?`<span class="wsb-q wsb-word"><span class="wsb-wd">${L2} <span class="wsb-ar">${AR}</span> ${R2}</span>`+
    `<span class="wsb-help">Formulae: ${x.sp.slice().sort().filter((s,i,a)=>a.indexOf(s)===i).map(fH).join(', ')}</span><span class="wsb-sk">${eqHtml(x)}</span></span>`:`<span class="wsb-q">${eqHtml(x)}</span>`;
  q.answerText=eqText(x,x.co);
  q.answerHtml=`<span class="wsb-a">${eqHtml(x,x.co)}</span>`;
  q.steps=(word?[head('Write the formulae under the names'),H(eqHtml(x,x.co.map(()=>1)))]:[]).concat(balSteps(x));
  q.check=s=>checkBal(q,s);
  return q;
}
function qMiss(x,j){
  var q={x,kind: 'miss',answer: [x.co[j]],boxes: 1,miss: j};
  q.text=eqText(x);
  q.html=`<span class="wsb-q">${wrap(eqStr(x,(s,i)=>'<span class="wsb-s">'+(i===j?box('missing number in front of '+s,0):x.co[i]>1?cH(x.co[i]):'')+fH(s)+'</span>'))}</span>`;
  q.answerText=x.co[j]+' ('+eqText(x,x.co)+')';
  q.answerHtml=`<span class="wsb-a">${cH(x.co[j],1)} <small>${eqHtml(x,x.co,j)}</small></span>`;
  q.steps=balSteps(x,j);
  q.check=s=>checkMiss(q,s);
  return q;
}
function parts(f,e){ // where e appears: "2", "1 × 2" for O in Ca(OH)2
  var out=[],re=/\(([^)]*)\)(\d*)|([A-Z][a-z]?)(\d*)/g,m;
  while((m=re.exec(f))){
    if(m[1]!=null){var inn=atoms(m[1]).n[e],k=m[2]?+m[2]:1;if(inn) out.push(k>1?inn+' × '+k:String(inn));}
    else if(m[3]===e) out.push(m[4]||'1');
  }
  return out;
}
function qCount(f,c){
  var a=atoms(f),col=colours(a.ord),q={kind: 'count',f,c,answer: a.ord.map(e=>c*a.n[e]),boxes: a.ord.length,els: a.ord};
  q.text='Count: '+coT(c)+f;
  q.html=`<span class="wsb-q wsb-cnt">${wrap('<span class="wsb-s">'+(c>1?cH(c):'')+fH(f)+'</span>')}`+
    `<span class="wsb-tally">${a.ord.map((e,i)=>`<span class="wsb-tl">${elH(e,col[e])}${box('number of '+e+' atoms',i)}</span>`).join('')}</span></span>`;
  q.answerText=a.ord.map(e=>e+' '+c*a.n[e]).join(', ');
  q.answerHtml='<span class="wsb-a wsb-tally">'+a.ord.map(e=>`<span class="wsb-tl">${elH(e,col[e])}<span class="wsb-n">${c*a.n[e]}</span></span>`).join('')+'</span>';
  q.steps=[head('Count each element'),{k: 'note',text: 'A small number counts the atom before it'+(/\(/.test(f)?', a number after a bracket multiplies everything inside it':'')+(c>1?', the big number in front multiplies the whole formula':'')+'.'}]
    .concat(a.ord.map(e=>{var p=parts(f,e),per=a.n[e];return H(`${elH(e,col[e])} ${p.join(' + ')}${p.length>1||/×/.test(p[0])?' = '+per:''}${c>1?`, then ${c} × ${per} = <b>${c*per}</b>`:''}`);}));
  q.check=s=>checkCount(q,s);
  return q;
}

// marking: "2,,2" from the boxes (an empty box is a 1 when balancing); spaces between numbers work too
const no=(kind,feedback)=>({correct: false,kind,feedback}),yes={correct: true,feedback: 'Correct!'};
function read(q,s,blank1){
  var t=String(s==null?'':s).trim(),p=(/,/.test(t)||q.boxes===1?t.split(','):t.split(/\s+/)).map(v=>v.trim());
  if(p.length!==q.boxes) return no('parse',`Fill in ${q.boxes===1?'the box':'the '+q.boxes+' boxes'}.`);
  if(p.every(v=>v==='')) return no('parse','Type the numbers in the boxes.'+(blank1?' A box can stay empty when the number is 1.':''));
  if(!blank1&&p.some(v=>v==='')) return no('parse','Fill in every box with a whole number.');
  if(p.some(v=>v!==''&&!/^\d+$/.test(v))) return no('parse','Use whole numbers only, like 2 or 3.');
  var n=p.map(v=>v===''?1:+v);
  if(blank1&&n.some(v=>v<1)) return no('parse','Every substance needs a number of at least 1 in front (0 would mean it is not there).');
  return n;
}
function off(x,co){
  var col=colours(x.els);
  return x.els.map(e=>[e,sideN(x,co,e,false),sideN(x,co,e,true)]).filter(r=>r[1]!==r[2]).map(r=>`${elH(r[0],col[r[0]])} has ${r[1]} on the left but ${r[2]} on the right`);
}
function checkBal(q,s){
  var n=read(q,s,1);if(!Array.isArray(n)) return n;
  var bad=off(q.x,n),h=n.reduce((a,b)=>gcd(a,b));
  if(bad.length) return no('wrong','Not balanced yet: '+bad.slice(0,2).join('; ')+'. Change only the big numbers in front, never the small ones in a formula.');
  return h>1?no('smallest',`It balances, but use the smallest whole numbers: divide every number by ${h}.`):yes;
}
function checkMiss(q,s){
  var n=read(q,s,0);if(!Array.isArray(n)) return n;
  if(n[0]===q.answer[0]) return yes;
  var co=q.x.co.slice();co[q.miss]=n[0];
  return no('wrong',(n[0]?'With '+n[0]+' there, '+off(q.x,co)[0]+'. ':'')+'Count that element on both sides, then work out how many '+fH(q.x.sp[q.miss])+' you need.');
}
function checkCount(q,s){
  var n=read(q,s,0);if(!Array.isArray(n)) return n;
  var a=atoms(q.f),col=colours(q.els),nb=atoms(q.f.replace(/\)(\d+)/g,')')).n,m=[];
  q.els.forEach((e,i)=>{
    if(n[i]===q.answer[i]) return;
    var why=(n[i]===nb[e]*q.c&&nb[e]!==a.n[e]?['the small number after a bracket multiplies everything inside the bracket']:[])
      .concat(q.c>1&&n[i]===a.n[e]?[`the big ${q.c} in front multiplies every atom in the formula`]:[]);
    m.push(`${elH(e,col[e])}: ${why.length?why.join(', and '):'count it again'}.`);
  });
  return m.length?no('wrong',m.join(' ')):yes;
}

// levels: a template picks a real reaction
const T=(w,make)=>({w,make});
var MS=BY('bs').filter(x=>x.sp.length>2),levels={
  bronze: {label: 'Bronze',templates: [
    T(5,r=>({t: 'count',f: r.pick(COUNT),c: r.pick([1,1,2,2,3,3,4,5])})),
    T(5,r=>({t: 'bal',x: r.pick(BY('b'))}))]},
  silver: {label: 'Silver',templates: [
    T(6,r=>({t: 'bal',x: r.pick(BY('s'))})),
    T(4,r=>{var x=r.pick(MS);return {t: 'miss',x,j: r.pick(x.co.map((c,j)=>j).filter(j=>x.co[j]>1))};})]},
  gold: {label: 'Gold',templates: [
    T(3,r=>({t: 'bal',x: r.pick(BY('c'))})),
    T(4,r=>({t: 'bal',x: r.pick(BY('p'))})),
    T(3,r=>({t: 'word',x: r.pick(BY(r()<0.5?'sp':'c'))}))]}
};
L.register({
  id: 'balancing-equations',
  title: 'Balancing chemical equations',
  equation: true,
  tip: 'Type a whole number in each box. A box in front of a formula can stay empty when the number is 1.',
  instruction: {
    bronze: 'Count the atoms of each element, or write a number in each box to balance the equation (a 1 can be left blank).',
    silver: 'Balance each equation, or find the missing number. Change only the big numbers in front.',
    gold: 'Balance each equation. For a word equation, write the balanced symbol equation.'
  },
  levels,make: o=>o.t==='count'?qCount(o.f,o.c):o.t==='miss'?qMiss(o.x,o.j):qBal(o.x,o.t==='word'),
  util: {atoms,balance,ALL,COUNT,colours}
});

// online: each box becomes an input; the values go into the engine's (hidden) answer field
if(typeof document!=='undefined'){
  const up=p=>p.querySelectorAll('li[data-q]').forEach(li=>{
    if(li.dataset.wsb) return;li.dataset.wsb=1;
    var lab=li.querySelector('label.ws-qp');
    if(lab){var d=document.createElement('div');d.className=lab.className;d.innerHTML=lab.innerHTML;lab.replaceWith(d);}
    var m=li.querySelector('.ws-oq-in input');if(m) li.prepend(m); // the engine reads the first input of the question
    li.querySelectorAll('.ws-qp .wsb-b').forEach(b=>{
      var i=document.createElement('input');
      i.className='wsb-in';i.type='text';i.inputMode='numeric';i.maxLength=2;i.autocomplete='off';
      i.setAttribute('aria-label','Question '+(+li.dataset.q+1)+': '+b.dataset.l);
      b.replaceWith(i);
    });
  });
  const is=t=>t.classList&&t.classList.contains('wsb-in');
  document.addEventListener('input',e=>{var t=e.target,li=is(t)&&t.closest('li[data-q]'),m=li&&li.querySelector('input:not(.wsb-in)');
    if(m) m.value=Array.from(li.querySelectorAll('.wsb-in'),i=>i.value.trim()).join(',');},true);
  const done=li=>{ // marked right: lock the boxes, go to the next question's first box
    li.querySelectorAll('.wsb-in').forEach(i=>{i.readOnly=true;});
    var n=li.nextElementSibling,b=n&&n.querySelector('.wsb-in');if(b&&!b.value&&li.contains(document.activeElement)) b.focus();
  };
  const go=()=>document.querySelectorAll('[data-skill="balancing-equations"][data-mode="online"] [data-preview]').forEach(p=>{
    up(p);new MutationObserver(ms=>{up(p);ms.forEach(m=>{if(m.type==='attributes'&&m.target.classList.contains('is-right')) done(m.target);});})
      .observe(p,{childList: true,subtree: true,attributes: true,attributeFilter: ['class']});
  });
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',()=>setTimeout(go));else go();
}
})();
