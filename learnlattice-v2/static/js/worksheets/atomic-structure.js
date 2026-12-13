/* Skill (Science, Chemistry, Grades 7–9): atoms, protons, neutrons and electrons. Bronze reads nuclide notation
 (²³₁₁Na: protons, neutrons, electrons), the element from its atomic number and the mass number from protons and
 neutrons; silver electron arrangements for elements 1–20 (2,8,8,2) as Bohr diagrams, group and period from the
 arrangement, isotopes (carbon-12 and carbon-14, chlorine-35 and chlorine-37); gold ions (Na⁺, Mg²⁺, Cl⁻, O²⁻): their
 particles, their arrangement and their symbol, and relative atomic mass from isotope abundances. Protons are red,
 neutrons amber and electrons blue everywhere (static/css/ws-atomic-structure.css). Every answer comes from the
 element table below. Tests: tests/worksheets-atomic-structure.test.js */
(()=>{
'use strict';
var L=typeof module!=='undefined'&&module.exports?require('./engine.js'):window.LLWS;
const M=L.MINUS,ab=Math.abs,SUP='⁰¹²³⁴⁵⁶⁷⁸⁹',SUB='₀₁₂₃₄₅₆₇₈₉';
// atomic number: [symbol, name, mass number of the most common isotope]
const EL={1:['H','hydrogen',1],2:['He','helium',4],3:['Li','lithium',7],4:['Be','beryllium',9],5:['B','boron',11],6:['C','carbon',12],
  7:['N','nitrogen',14],8:['O','oxygen',16],9:['F','fluorine',19],10:['Ne','neon',20],11:['Na','sodium',23],12:['Mg','magnesium',24],
  13:['Al','aluminium',27],14:['Si','silicon',28],15:['P','phosphorus',31],16:['S','sulfur',32],17:['Cl','chlorine',35],18:['Ar','argon',40],
  19:['K','potassium',39],20:['Ca','calcium',40],26:['Fe','iron',56],29:['Cu','copper',63],30:['Zn','zinc',64],47:['Ag','silver',107],
  53:['I','iodine',127],79:['Au','gold',197]};
const ZS=Object.keys(EL).map(Number),ALT={sulphur:16,aluminum:13};
// isotopes used on the sheets (mass numbers), ions and isotope abundances (rounded percentages)
const ISO={1:[1,2,3],3:[6,7],5:[10,11],6:[12,13,14],7:[14,15],8:[16,17,18],10:[20,22],12:[24,25,26],17:[35,37],19:[39,41],29:[63,65]};
const IONS=[[3,1],[11,1],[19,1],[12,2],[20,2],[13,3],[7,-3],[8,-2],[9,-1],[15,-3],[16,-2],[17,-1],[26,2],[26,3],[29,2],[30,2],[47,1],[53,-1]];
const RAM=[[17,[[35,75],[37,25]]],[5,[[10,20],[11,80]]],[29,[[63,69],[65,31]]],[10,[[20,90],[22,10]]],[12,[[24,79],[25,10],[26,11]]],
  [3,[[6,8],[7,92]]],[14,[[28,92],[29,5],[30,3]]],[19,[[39,93],[41,7]]],[47,[[107,52],[109,48]]]];
const NOBLE={2:'helium',10:'neon',18:'argon'};
const sym=Z=>EL[Z][0],nm=Z=>EL[Z][1],cap=s=>s[0].toUpperCase()+s.slice(1),pl=(n,w)=>n+' '+w+(n===1?'':'s');
const sup=n=>String(n).split('').map(d=>SUP[d]).join(''),sub=n=>String(n).split('').map(d=>SUB[d]).join('');
const chT=c=>c?(ab(c)>1?sup(ab(c)):'')+(c>0?'⁺':'⁻'):'',chH=c=>c?`<sup class="wat-ch">${ab(c)>1?ab(c):''}${c>0?'+':M}</sup>`:'';
const nucT=(Z,A,c)=>sup(A)+sub(Z)+sym(Z)+chT(c||0);
const nucH=(Z,A,c)=>`<span class="wat-nuc"><span class="wat-ms"><sup>${A}</sup><sub>${Z}</sub></span><b class="wat-sym">${sym(Z)}</b>${chH(c||0)}</span>`;
const ionT=(Z,c)=>sym(Z)+chT(c),ionH=(Z,c)=>`<span class="wat-nuc"><b class="wat-sym">${sym(Z)}</b>${chH(c)}</span>`;
const P=n=>`<b class="wat-p">${n}</b>`,N=n=>`<b class="wat-n">${n}</b>`,E=n=>`<b class="wat-e">${n}</b>`;
const cntT=a=>`${pl(a[0],'proton')}, ${pl(a[1],'neutron')}, ${pl(a[2],'electron')}`;
const cntH=a=>`<span class="wat-pc wat-cp">${pl(a[0],'proton')}</span> <span class="wat-pc wat-cn">${pl(a[1],'neutron')}</span> <span class="wat-pc wat-ce">${pl(a[2],'electron')}</span>`;
// electron shells for up to 20 electrons: 2, 8, 8, then the rest
const shells=e=>{var o=[],c=[2,8,8];for(var i=0;e>0;i++){var k=i<3?Math.min(e,c[i]):e;o.push(k);e-=k;}return o;};
const arrT=a=>a.join(',');
/* Bohr diagram: nucleus (protons red, neutrons amber; '?' when the question asks which element), grey shells,
 electrons as blue dots (up to 4 spread evenly, then paired at the four compass points), an ion in square brackets
 with its charge */
function bohr(Z,Nn,ne,c,hide){
  var sh=shells(ne),R=i=>27+13*i,rm=R(sh.length-1)+6,W=rm+(c?13:0),s='',i,j;
  for(i=0;i<sh.length;i++) s+=`<circle class="wat-sh" r="${R(i)}"/>`;
  s+=`<circle class="wat-nu" r="18"/>`+(hide?`<text class="wat-nq" y="6">?</text>`:Nn==null?`<text class="wat-np" y="4">${Z}p</text>`:`<text class="wat-np" y="-1.5">${Z}p</text><text class="wat-nn" y="9.5">${Nn}n</text>`);
  sh.forEach((m,i)=>{for(j=0;j<m;j++){var q=j%4,a=m<=4?-90+360*j/m:-90+90*q+(q<m-4?(j<4?-11:11):0),t=a*Math.PI/180;
    s+=`<circle class="wat-el" cx="${(R(i)*Math.cos(t)).toFixed(1)}" cy="${(R(i)*Math.sin(t)).toFixed(1)}" r="3.8"/>`;}});
  if(c) s+=`<path class="wat-br" d="M${-W+7} ${-rm}H${-W}V${rm}H${-W+7}M${W-7} ${-rm}H${W}V${rm}H${W-7}"/><text class="wat-chg" x="${W+2}" y="${-rm+2}">${ab(c)>1?ab(c):''}${c>0?'+':M}</text>`;
  var lab=`Bohr diagram${c?' of an ion':''}: ${sh.length} shell${sh.length>1?'s':''} holding ${sh.join(', ')} electron${ne>1?'s':''}`;
  return `<svg class="wat-bohr" viewBox="${-W-3} ${-rm-(c?12:3)} ${2*W+6+(c?16:0)} ${2*rm+(c?15:6)}" style="--r:${W}" data-arr="${sh.join(',')}" role="img" aria-label="${lab}">${s}</svg>`;
}
// a nucleus as a grid of particles: protons first (red), then neutrons (amber)
function nucleons(Z,Nn,cap0){
  var t=Z+Nn,per=t>40?10:t>16?8:6,s='';
  for(var i=0;i<t;i++) s+=`<circle class="${i<Z?'wat-dp':'wat-dn'}" cx="${6+i%per*9}" cy="${6+Math.floor(i/per)*9}" r="3.7"/>`;
  return `<span class="wat-nf"><svg class="wat-grid" viewBox="0 0 ${per*9+3} ${Math.ceil(t/per)*9+3}" width="${per*9+3}" data-pn="${Z},${Nn}" aria-hidden="true">${s}</svg><small>${cap0}</small></span>`;
}
const tile=Z=>`<span class="wat-tile"><small>${Z}</small><b>${sym(Z)}</b><span>${nm(Z)}</span></span>`;
const row=(c,lab,h,viz)=>({k:'at',html:`<span class="wat-row wat-r${c}"><span class="wat-chip">${lab}</span><span class="wat-say">${h}</span></span>`+(viz?`<span class="wat-viz">${viz}</span>`:'')});
const grp=a=>{var k=a[a.length-1];return NOBLE[a.reduce((x,y)=>x+y,0)]?0:k;};
// relative atomic mass: t = Σ mass number × percentage (hundredths); r = t to 1 decimal place, in tenths
const ramOf=l=>{var t=l.reduce((s,x)=>s+x[0]*x[1],0);return {t,r:Math.floor((t+5)/10)};};
const d1=r=>(r/10).toFixed(1),dx=t=>String(t/100);
function make(z){
  var k=z.k,Z=z.Z,q={k,Z},st=[],T,H,A,ans,at,ah;
  const fin=h=>st.push({k:'at',html:`<span class="wat-row wat-fin"><span class="ws-m">${h}</span></span>`});
  if(k==='pne'||k==='ion'||k==='isx'||k==='one'){
    var Am=z.A||EL[Z][2],c=z.c||0,p=Z,n=Am-Z,e=Z-c,w=z.w;Object.assign(q,{A:Am,c});
    if(k==='one'){var W0={p:'protons',n:'neutrons',e:'electrons'}[w];T=`How many ${W0} are in an atom of ${nucT(Z,Am)}?`;H=`How many ${W0} are in an atom of ${nucH(Z,Am)}?`;}
    else if(k==='isx'){T=`An atom of ${nm(Z)}-${Am} has atomic number ${Z}. How many protons, neutrons and electrons does it have?`;}
    else{var wh=c?'the ion':'an atom of';T=`How many protons, neutrons and electrons are in ${wh} ${nucT(Z,Am,c)}?`;H=`How many protons, neutrons and electrons are in ${wh} ${nucH(Z,Am,c)}?`;}
    var rp=row('p','protons',k==='isx'?`the atomic number is ${Z}, so there are ${P(p)} protons`:`the bottom number is the atomic number: ${P(p)} protons`),
      rn=row('n','neutrons',`${k==='isx'?`the mass number is ${Am}`:'the top number is the mass number'} (protons + neutrons): ${Am} − ${Z} = ${N(n)} neutrons`),
      re=row('e','electrons',c===0?`an atom has no overall charge, so electrons = protons = ${E(e)}`:c>0?`the charge is ${ab(c)>1?ab(c):''}+: the atom lost ${pl(c,'electron')}, so ${Z} − ${c} = ${E(e)} electrons`:
        `the charge is ${ab(c)>1?ab(c):''}${M}: the atom gained ${pl(-c,'electron')}, so ${Z} + ${-c} = ${E(e)} electrons`);
    if(k==='one'){var v={p,n,e}[w];A=v;ans='num';st.push(...(w==='n'?[rp,rn]:w==='e'?[rp,re]:[rp]));fin(`${pl(v,W0.slice(0,-1))}`);at=String(v);ah=`<b class="wat-${w}">${v}</b>`;}
    else{A=[p,n,e];ans='cnt';st.push(rp,rn,re);if(Z<=20&&e>0) st.push(row('d','diagram','',bohr(Z,n,e,c)));fin(cntH(A));}
  } else if(k==='el'){
    A=Z;ans='el';T=`Which element has atomic number ${Z}?`;
    st.push(row('p','atomic number',`the atomic number is the number of protons: ${P(Z)}`),row('t','periodic table',`element ${Z} is ${nm(Z)}, symbol ${sym(Z)}`,tile(Z)));
    fin(`${cap(nm(Z))} (${sym(Z)})`);
  } else if(k==='mass'){
    var nn=EL[Z][2]-Z;A=EL[Z][2];ans='num';q.n=nn;
    T=`An atom has ${pl(Z,'proton')} and ${pl(nn,'neutron')}. What is its mass number?`;
    st.push(row('a','mass number',`protons + neutrons = ${P(Z)} + ${N(nn)} = ${A}`,nucleons(Z,nn,`${Z} + ${nn} = ${A}`)),
      row('e','electrons','electrons have almost no mass, so they are not counted'),row('t','which atom',`${Z} protons: it is ${nm(Z)}, ${nucH(Z,A)}`));
    fin(`mass number ${A}`);
  } else if(k==='arr'||k==='bohr'||k==='gp'){
    var a=shells(Z);q.arr=a;
    var ra=row('s','fill the shells',`up to 2 in the first shell, then up to 8, then 8: ${a.join(' + ')} = ${Z}`);
    if(k==='arr'){A=a;ans='arr';T=`Write the electron arrangement of ${nm(Z)} (atomic number ${Z}).`;
      st.push(row('e','electrons',`atomic number ${Z}: an atom of ${nm(Z)} has ${E(Z)} electrons`),ra,row('d','diagram','',bohr(Z,EL[Z][2]-Z,Z)));fin(arrT(a));}
    else if(k==='bohr'){A=Z;ans='el';T=`Which element does this Bohr diagram show? [${arrT(a)}]`;H=`Which element does this Bohr diagram show?<span class="wat-qd">${bohr(Z,0,Z,0,1)}</span>`;
      st.push(row('e','count',`count the electrons in each shell: ${a.join(' + ')} = ${E(Z)}`,bohr(Z,EL[Z][2]-Z,Z)),row('p','protons',`an atom is neutral, so it has ${P(Z)} protons: atomic number ${Z}`),
        row('t','periodic table',`element ${Z} is ${nm(Z)}`,tile(Z)));fin(`${cap(nm(Z))} (${sym(Z)})`);}
    else{var g=grp(a);A=[g,a.length];ans='gp';T=`An atom has the electron arrangement ${arrT(a)}. Which group and which period of the periodic table is it in?`;
      st.push(row('g','group',g?`${pl(g,'electron')} in the outer shell: group ${g}${g>2?` (group ${g+10} on a table numbered 1 to 18)`:''}`:`the outer shell is full: group 0, the noble gases (group 18 on a table numbered 1 to 18)`),
        row('r','period',`${a.length} shells with electrons: period ${a.length}`),row('d','diagram','',bohr(Z,EL[Z][2]-Z,Z)));
      fin(`group ${g}, period ${a.length} (${nm(Z)})`);}
  } else if(k==='iso'){
    var m1=z.a,m2=z.b,n1=m1-Z,n2=m2-Z;A=[n1,n2];ans='two';q.m=[m1,m2];
    T=`${cap(nm(Z))}-${m1} and ${nm(Z)}-${m2} are isotopes of ${nm(Z)} (atomic number ${Z}). How many neutrons are in an atom of each?`;
    st.push(row('p','same protons',`isotopes of one element have the same number of protons: ${P(Z)}`),
      row('n','neutrons',`${nm(Z)}-${m1}: ${m1} − ${Z} = ${N(n1)}; ${nm(Z)}-${m2}: ${m2} − ${Z} = ${N(n2)}`,nucleons(Z,n1,`${nm(Z)}-${m1}`)+nucleons(Z,n2,`${nm(Z)}-${m2}`)),
      row('k','key idea','same protons and electrons, so the same chemistry; different numbers of neutrons, so different masses'));
    fin(`${n1} and ${pl(n2,'neutron')}`);
  } else if(k==='iar'){
    var c2=z.c,e2=Z-c2,a1=shells(Z),a2=shells(e2);A=a2;ans='arr';q.c=c2;q.atom=a1;
    T=`Write the electron arrangement of the ion ${ionT(Z,c2)} (atomic number ${Z}).`;H=`Write the electron arrangement of the ion ${ionH(Z,c2)} (atomic number ${Z}).`;
    st.push(row('e','atom',`a ${nm(Z)} atom has ${E(Z)} electrons: ${arrT(a1)}`,bohr(Z,null,Z)),
      row('c','charge',c2>0?`${ionH(Z,c2)}: the atom loses ${pl(c2,'electron')} from its outer shell: ${Z} − ${c2} = ${E(e2)}`:`${ionH(Z,c2)}: the atom gains ${pl(-c2,'electron')} to fill its outer shell: ${Z} + ${-c2} = ${E(e2)}`),
      row('s','ion',`${arrT(a2)}: a full outer shell, the same arrangement as ${NOBLE[e2]}`,bohr(Z,null,e2,c2)));
    fin(arrT(a2));
  } else if(k==='iid'){
    var c3=z.c,e3=Z-c3;A=[Z,c3];ans='ion';q.e=e3;
    T=`An ion has ${pl(Z,'proton')} and ${pl(e3,'electron')}. Write its symbol with its charge.`;
    st.push(row('p','element',`${P(Z)} protons: atomic number ${Z} is ${nm(Z)}, ${sym(Z)}`,tile(Z)),
      row('c','charge',`${P(Z)} positive and ${E(e3)} negative charges: ${Z} − ${e3} = ${c3>0?c3:M+(-c3)}, so the charge is ${ab(c3)>1?ab(c3):''}${c3>0?'+':M}`));
    fin(ionH(Z,c3));ah=ionH(Z,c3);at=ionT(Z,c3);
  } else if(k==='ram'){
    var l=z.l,X=Z?nm(Z):'element X',lb=m=>Z?`${nm(Z)}-${m}`:`X-${m}`,o=ramOf(l);A=o;ans='ram';Object.assign(q,{l});
    var lst=l.map(x=>`${x[1]}% ${lb(x[0])}`),ls=lst.slice(0,-1).join(', ')+' and '+lst[lst.length-1];
    T=`${cap(X)} has ${l.length===2?'two':'three'} isotopes: ${ls}. Work out the relative atomic mass of ${X} to 1 decimal place.`;
    var bar=`<span class="wat-bar">${l.map((x,i)=>`<span class="wat-seg wat-s${i}" style="flex:${x[1]}">${x[1]>=18?`${lb(x[0])} ${x[1]}%`:''}</span>`).join('')}</span>`;
    st.push(row('m','multiply',`each mass number × its percentage: ${l.map(x=>`${x[0]} × ${x[1]} = ${x[0]*x[1]}`).join('; ')}`,bar),
      row('a','add',`${l.map(x=>x[0]*x[1]).join(' + ')} = ${o.t}`),row('d','÷ 100',`${o.t} ÷ 100 = ${dx(o.t)}`));
    if(dx(o.t)!==d1(o.r)) st.push(row('r','round',`${dx(o.t)} to 1 decimal place is ${d1(o.r)}`));
    st.push(row('k','check',`the answer is between ${l[0][0]} and ${l[l.length-1][0]}, closest to the most common isotope`));
    fin(`relative atomic mass = ${d1(o.r)}`);at=d1(o.r);
  }
  if(!T) return null;
  if(at==null) at=ans==='cnt'?cntT(A):ans==='el'?`${cap(nm(A))} (${sym(A)})`:ans==='arr'?arrT(A):ans==='gp'?`group ${A[0]}, period ${A[1]}`:ans==='two'?`${A[0]} and ${pl(A[1],'neutron')}`:String(A);
  if(ah==null) ah=ans==='cnt'?cntH(A):ans==='two'?`${N(A[0])} and ${N(A[1])} neutron${A[1]===1?'':'s'}`:ans==='arr'?`<span class="wat-arr">${A.map(E).join(',')}</span>`:at;
  Object.assign(q,{answer:A,ans,text:T,html:`<span class="ws-m wat-q">${H||T}</span>`,steps:st,answerText:at,answerHtml:`<span class="ws-m wat-a">${ah}</span>`});
  q.check=s=>check(q,s);
  return q;
}
// ── reading answers ──
const no=(kind,feedback)=>({correct:false,kind,feedback}),YES={correct:true,feedback:'Correct!'};
const nums=s=>(s.match(/\d+(?:\.\d+)?/g)||[]).map(Number);
function readEl(s){
  var t=s.replace(/[()\[\],.:;=]/g,' ').trim().split(/\s+/).filter(x=>x&&!/^(it|is|its|the|element|an?|atom|of)$/i.test(x)),z=[],cs=1;
  if(!t.length) return {err:'Write the name or the symbol of the element, like magnesium or Mg.'};
  for(var w of t){var lw=w.toLowerCase(),f=ZS.find(Z=>nm(Z)===lw||sym(Z).toLowerCase()===lw)||ALT[lw];
    if(!f) return {err:/\d/.test(w)?'Write the element, not a number: its name or its symbol, like Mg.':`I don’t know “${w}”. Check the spelling, or write the symbol (like Mg).`};
    if(sym(f).toLowerCase()===lw&&w!==sym(f)&&nm(f)!==lw) cs=0;z.push(f);}
  return new Set(z).size>1?{err:'Give one element.'}:{Z:z[0],cs};
}
function readCnt(s){
  var o={},re=/(\d+)\s*(protons?|neutrons?|electrons?|p|n|e)(?![a-z])|(protons?|neutrons?|electrons?|p|n|e)\s*[:=]?\s*(\d+)/g,m,c=0;
  while((m=re.exec(s))){var w=(m[2]||m[3])[0];if(w in o) return {err:'Give each particle once.'};o[w]=+(m[1]||m[4]);c++;}
  if(c&&c<3) return {err:'Give all three: protons, neutrons and electrons.'};
  if(c===3) return {v:[o.p,o.n,o.e]};
  var g=nums(s);if(/[a-z]/.test(s.replace(/\band\b/g,''))||g.length!==3||g.some(x=>x%1)) return {err:'Write three whole numbers in order: protons, neutrons, electrons (for example 11, 12, 11).'};
  return {v:g};
}
function check(q,s0){
  var s=String(s0==null?'':s0).trim().toLowerCase(),A=q.answer,raw=String(s0==null?'':s0).trim(),r,v;
  if(!s) return no('parse','Type your answer first.');
  if(/[-−–]\s*\d/.test(s)&&q.ans!=='ion'&&q.ans!=='arr') return no('parse','Particles are counted with positive whole numbers.');
  if(q.ans==='cnt'){
    r=readCnt(s);if(r.err) return no('parse',r.err);v=r.v;
    if(v.every((x,i)=>x===A[i])) return YES;
    if(v[0]===A[1]&&v[1]===A[0]&&A[0]!==A[1]) return no('wrong','Protons and neutrons are swapped. Protons = the atomic number; neutrons = mass number − atomic number.');
    if(v[0]===q.A&&v[0]!==A[0]) return no('wrong','The number of protons is the atomic number (the smaller, bottom number), not the mass number.');
    if(v[1]===q.A&&v[1]!==A[1]) return no('wrong','The mass number counts protons and neutrons together. Subtract the atomic number to get the neutrons.');
    if(v[1]!==A[1]) return no('wrong','Check the neutrons: neutrons = mass number − atomic number.');
    if(q.c&&v[2]===q.Z) return no('wrong',`This is an ion, so the electrons do not equal the protons: the charge tells you how many were ${q.c>0?'lost':'gained'}.`);
    if(q.c&&v[2]===q.Z+q.c) return no('wrong','Wrong way round: a positive ion has lost electrons (fewer electrons than protons); a negative ion has gained them.');
    if(!q.c&&v[2]!==v[0]) return no('wrong','An atom has no overall charge: the number of electrons equals the number of protons.');
    return no('wrong','Check each number: protons = atomic number, neutrons = mass number − atomic number.');
  }
  if(q.ans==='el'){
    r=readEl(raw);if(r.err) return no('parse',r.err);
    if(r.Z===A) return r.cs?YES:{correct:true,feedback:`Correct! Write symbols with a capital letter first: ${sym(A)}.`};
    if(q.k==='bohr'){var a=q.arr;if(r.Z===a[a.length-1]||r.Z===a.length) return no('wrong','Count every electron in every shell, not only the outer shell. In an atom, electrons = protons = atomic number.');
      return no('wrong','Count all the electrons in the diagram: that number is the atomic number. Then find that element in the periodic table.');}
    return no('wrong',`${cap(nm(r.Z))} has atomic number ${r.Z}. Find element ${A} in the periodic table: the atomic number is the number of protons.`);
  }
  if(q.ans==='arr'){
    var g=s.split(/[^\d]+/).filter(x=>x).map(Number);
    if(!g.length||/[a-z]/.test(s)) return no('parse','Write the electrons in each shell with commas, for example 2,8,1.');
    if(g.length===1&&g[0]>9) return no('parse','Separate the shells with commas, for example 2,8,1.');
    if(g.join()===A.join()) return YES;
    var tot=A.reduce((x,y)=>x+y,0),gt=g.reduce((x,y)=>x+y,0);
    if(q.k==='iar'&&g.join()===q.atom.join()) return no('wrong',`That is the atom. The ion has ${q.c>0?'lost':'gained'} ${pl(ab(q.c),'electron')}, so it has ${tot} electrons.`);
    if(g[0]>2||g.slice(1,3).some(x=>x>8)) return no('wrong','The first shell holds up to 2 electrons, the next two shells up to 8 each.');
    if(gt!==tot) return no('wrong',q.k==='iar'?`Count the electrons: the ion has ${q.c>0?'fewer':'more'} electrons than protons (atomic number ${q.Z}, charge ${chT(q.c)}).`:`The numbers should add up to ${tot}: an atom has as many electrons as its atomic number.`);
    return no('wrong','Fill the shells in order: the first shell (up to 2) before the second (up to 8), then the third (up to 8).');
  }
  if(q.ans==='gp'){
    var gm=s.match(/group\s*(\d+)/),pm=s.match(/period\s*(\d+)/),gv,pv;
    if(gm&&pm){gv=+gm[1];pv=+pm[1];}else if(gm||pm) return no('parse','Give both: the group and the period, like group 2, period 3.');
    else{var t2=nums(s);if(t2.length!==2||/[a-z]/.test(s)) return no('parse','Give two numbers, group first, then period: like group 2, period 3.');gv=t2[0];pv=t2[1];}
    var okG=A[0]?[A[0]].concat(A[0]>2?[A[0]+10]:[]):[0,8,18];
    if(okG.indexOf(gv)>=0&&pv===A[1]) return YES;
    if(gv===A[1]&&okG.indexOf(pv)>=0) return no('wrong','Group and period are swapped. Group = electrons in the outer shell; period = the number of shells.');
    if(okG.indexOf(gv)<0) return no('wrong',A[0]?'The group is the number of electrons in the outer shell (the last number).':'The outer shell is full: this is a noble gas, group 0 (or 18).');
    return no('wrong','The period is the number of shells that hold electrons.');
  }
  if(q.ans==='two'){
    var t3=nums(s);if(t3.length!==2||t3.some(x=>x%1)) return no('parse',`Give two numbers: the neutrons in ${nm(q.Z)}-${q.m[0]}, then in ${nm(q.Z)}-${q.m[1]}.`);
    if(t3[0]===A[0]&&t3[1]===A[1]) return YES;
    if(t3[0]===A[1]&&t3[1]===A[0]) return no('wrong','Right numbers, wrong order: give them in the order of the question.');
    if(t3[0]===q.m[0]||t3[1]===q.m[1]) return no('wrong','That is the mass number. Neutrons = mass number − atomic number.');
    if(t3[0]===q.Z&&t3[1]===q.Z) return no('wrong',`Isotopes have the same number of protons (${q.Z}), but different numbers of neutrons.`);
    return no('wrong','Neutrons = mass number − atomic number, for each isotope.');
  }
  if(q.ans==='ion'){
    var u=raw.replace(/\s+/g,'').replace(/\^/g,'').replace(/[⁺]/g,'+').replace(/[⁻−–—]/g,'-').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g,c=>SUP.indexOf(c)),
      mm=u.match(/^([a-z]+)(?:(\d)?([+-])|([+-])(\d)?)?$/i);
    if(!mm) return no('parse','Write the symbol then the charge, like Mg2+ or Cl-.');
    var e0=readEl(mm[1]);if(e0.err) return no('parse',e0.err);
    if(!mm[3]&&!mm[4]) return no('parse','Add the charge after the symbol, like Mg2+ or Cl-.');
    var cv=(mm[3]||mm[4])==='+'?+(mm[2]||mm[5]||1):-(mm[2]||mm[5]||1);
    if(e0.Z===A[0]&&cv===A[1]) return e0.cs?YES:{correct:true,feedback:`Correct! Write symbols with a capital letter first: ${ionT(A[0],A[1])}.`};
    if(e0.Z!==A[0]) return no('wrong',`The number of protons decides the element: look for atomic number ${A[0]}.`);
    if(cv===-A[1]) return no('wrong',A[1]>0?'More protons than electrons: the ion has lost electrons, so its charge is positive.':'More electrons than protons: the ion has gained electrons, so its charge is negative.');
    return no('wrong','The size of the charge is the difference between the protons and the electrons.');
  }
  var t=nums(s);
  if(t.length!==1||/[a-z]/.test(s.replace(/protons?|neutrons?|electrons?|mass|number/g,''))) return no('parse',q.ans==='ram'?'Give one number, for example 35.5.':'Give one whole number.');
  v=t[0];
  if(q.ans==='ram'){
    var o=A,l=q.l;if(ab(v*10-o.r)<1e-9||ab(v*100-o.t)<1e-9) return YES;
    if(ab(v-l.reduce((x,y)=>x+y[0],0)/l.length)<0.051) return no('wrong','That is the plain average of the mass numbers. Weight each one by its percentage: mass number × percentage, add, then ÷ 100.');
    if(ab(v-o.t)<1e-9) return no('wrong','Nearly there: divide the total by 100.');
    if(ab(v-o.t/100)<0.11) return no('wrong','Very close: round to 1 decimal place.');
    return no('wrong','Multiply each mass number by its percentage, add them up, then divide by 100.');
  }
  if(v===A) return YES;
  if(q.k==='mass'){if(v===ab(q.n-q.Z)) return no('wrong','Add, do not subtract: mass number = protons + neutrons.');if(v===2*q.Z+q.n) return no('wrong','Electrons have almost no mass: the mass number counts only protons and neutrons.');
    return no('wrong','The mass number is the number of protons plus the number of neutrons.');}
  if(v===q.A) return no('wrong','That is the mass number (the top number). '+(q.k==='one'&&A===q.A-q.Z?'Subtract the atomic number to get the neutrons.':'The atomic number is the bottom number.'));
  if(A===q.A-q.Z) return no('wrong','Neutrons = mass number − atomic number (top number − bottom number).');
  return no('wrong','In an atom the protons, and the electrons, both equal the atomic number (the bottom number).');
}
// ── levels ──
const W=(w,mk)=>({w,make:mk}),Z20=r=>r.int(1,20);
var levels={
  bronze:{label:'Bronze',templates:[
    W(4,r=>({k:'pne',Z:r.pick(ZS)})),
    W(3,r=>({k:'one',Z:r.pick(ZS),w:r.pick(['p','n','n','e'])})),
    W(2,r=>({k:'el',Z:r.pick(ZS)})),
    W(2,r=>({k:'mass',Z:r.pick(ZS)}))
  ]},
  silver:{label:'Silver',templates:[
    W(3,r=>({k:'arr',Z:Z20(r)})),
    W(2,r=>({k:'bohr',Z:Z20(r)})),
    W(3,r=>({k:'gp',Z:r.int(3,20)})),
    W(2,r=>{var Z=+r.pick(Object.keys(ISO)),l=ISO[Z],i=r.int(0,l.length-2),j=r.int(i+1,l.length-1);return r()<0.5?{k:'iso',Z,a:l[i],b:l[j]}:{k:'iso',Z,a:l[j],b:l[i]};}),
    W(2,r=>{var Z=+r.pick(Object.keys(ISO));return {k:'isx',Z,A:r.pick(ISO[Z])};})
  ]},
  gold:{label:'Gold',templates:[
    W(3,r=>{var i=r.pick(IONS);return {k:'ion',Z:i[0],c:i[1]};}),
    W(3,r=>{var i=r.pick(IONS.filter(x=>x[0]<=20));return {k:'iar',Z:i[0],c:i[1]};}),
    W(2,r=>{var i=r.pick(IONS);return {k:'iid',Z:i[0],c:i[1]};}),
    W(3,r=>{if(r()<0.5){var x=r.pick(RAM);return {k:'ram',Z:x[0],l:x[1]};}
      var m=r.int(20,120),d=r.pick([1,2,2]),p=5*r.int(2,18);return {k:'ram',Z:0,l:r()<0.5?[[m,p],[m+d,100-p]]:[[m,100-p],[m+d,p]]};})
  ]}
};
L.register({
  id:'atomic-structure',
  title:'Atomic structure',
  equation:true,
  tip:'Counts in order: <kbd>11, 12, 11</kbd> (protons, neutrons, electrons) or <kbd>p 11 n 12 e 11</kbd>. Arrangements: <kbd>2,8,1</kbd>. Ions: <kbd>Mg2+</kbd> or <kbd>Cl-</kbd>.',
  instruction:{bronze:'The top number is the mass number (protons + neutrons); the bottom number is the atomic number (protons).',
    silver:'Shells hold up to 2, then 8, then 8 electrons. Group = electrons in the outer shell; period = number of shells.',
    gold:'A positive ion has lost electrons; a negative ion has gained them. Relative atomic mass: mass × percentage, add, ÷ 100.'},
  levels,util:{EL,ISO,IONS,RAM,shells,bohr,nucT,ramOf,readCnt,readEl},
  make:z=>z&&make(z)
});
})();
