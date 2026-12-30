/* Science: acids and alkalis (Grades 7–9), five topics. Notes and tests: tests/worksheets-acids-and-alkalis.test.js */
(()=>{
'use strict';
var L=typeof module!=='undefined'&&module.exports?require('./engine.js'):window.LLWS;
const PH='Below pH 7: acidic. Above pH 7: alkaline.',AB='ABC',PM=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]],gcd=L.gcd,f=x=>String(+(+x).toFixed(4)),LT='PQRSTUVW';
const SU='stomach acid 1,lemon juice 2,vinegar 3,orange juice 4,tomato juice 4,black coffee 5,rainwater 6,pure water 7,sea water 8,baking soda solution 8,toothpaste 9,soap solution 10,washing soda solution 11,limewater 12,oven cleaner 13'.split(',').map(s=>{var i=s.lastIndexOf(' ');return [s.slice(0,i),+s.slice(i+1)];});
const AC=[['hydrochloric','chloride','HCl','Cl',1],['sulfuric','sulfate','H2SO4','SO4',2],['nitric','nitrate','HNO3','NO3',1]];
const ME={sodium:['Na',1],potassium:['K',1],lithium:['Li',1],calcium:['Ca',2],magnesium:['Mg',2],zinc:['Zn',2],copper:['Cu',2],aluminium:['Al',3],ammonium:['NH4',1],'iron(II)':['Fe',2],'iron(III)':['Fe',3]};
const BS='sodium hydroxide,potassium hydroxide,lithium hydroxide,calcium oxide,calcium hydroxide,magnesium oxide,magnesium hydroxide,zinc oxide,copper oxide,copper hydroxide,aluminium hydroxide'.split(',');
const UI=[['red',0,2],['orange',3,4],['yellow',5,6],['green',7,7],['blue',8,10],['purple',11,14]];
const TY=p=>p<7?'acidic':p>7?'alkaline':'neutral';
const IN=[['litmus','red',0],['litmus','purple',7],['litmus','blue',9],['red cabbage juice','red',1],['red cabbage juice','pink',3],['red cabbage juice','blue',9],['red cabbage juice','green',11]].concat(UI.map(u=>['universal indicator',u[0],u[1]]));
const RG=[['methyl orange',3.1,4.4,'red','yellow'],['methyl red',4.4,6.2,'red','yellow'],['bromothymol blue',6,7.6,'yellow','blue'],['phenolphthalein',8.2,10,'colourless','pink'],['thymolphthalein',9.3,10.5,'colourless','blue']];
const HX={red:'#E5484D',orange:'#F08A24',yellow:'#F6D02F',green:'#3FA45B',blue:'#3B82D6',purple:'#7B4FC9',pink:'#F07AA8',colourless:'#fff'};
const PC=['#E5484D','#E9584A','#ED6E3F','#F08A24','#F3A72A','#F6C62C','#E3CF35','#3FA45B','#2E9C8F','#2F8FBF','#3B78D6','#4C63CF','#5F55C9','#7049C3','#8040BC'];
// ── pictures ──
function scale(M){var s='';
  for(var i=0;i<15;i++) s+=`<rect class="wac-c" x="${6+i*20}" y="30" width="20" height="20" fill="${PC[i]}"/><text class="wac-n${i>3&&i<7?' wac-dk':''}" x="${16+i*20}" y="44.5">${i}</text>`;
  M.forEach(m=>{var x=16+m[0]*20;s+=`<path class="wac-ar" d="M${x} ${m[1]?18:8}V27M${x-4} 22l4 5.5 4-5.5"/>`+(m[1]?`<text class="wac-l" x="${x}" y="14">${m[1]}</text>`:'');});
  return `<svg class="wac-s" viewBox="0 0 312 66" aria-hidden="true">${s}<text class="wac-e" x="6" y="62">acidic</text><text class="wac-e wac-m" x="156" y="62">neutral</text><text class="wac-e wac-r" x="306" y="62">alkaline</text></svg>`;}
const tube=(T)=>`<svg class="wac-t" viewBox="0 0 ${T.length*112} 78" style="--n:${T.length}" aria-hidden="true">${T.map((t,i)=>`<g transform="translate(${i*112})"><path class="wac-fl" d="M16 32h26v28a13 13 0 0 1-26 0z" fill="${HX[t[1]]}"/><path class="wac-gl" d="M12 6h34M16 6v54a13 13 0 0 0 26 0V6"/><text class="wac-tl" x="50" y="40">${t[0].split(' ').map((w,j)=>`<tspan x="50" dy="${j?12:-4}">${w}</tspan>`).join('')}</text></g>`).join('')}</svg>`;
function curve(z,g){var v=z.v,up=z.d,X=x=>+(34+x*4.6).toFixed(1),Y=p=>+(150-p*9.6).toFixed(1),s='',i,p='';
  for(i=0;i<=50;i+=5) s+=`<path class="wac-g" d="M${X(i)} ${Y(14)}V${Y(0)}"/>`+(i%10?'':`<text class="wac-ax" x="${X(i)}" y="${Y(0)+12}">${i}</text>`);
  for(i=0;i<=14;i++) s+=`<path class="wac-g" d="M${X(0)} ${Y(i)}H${X(50)}"/>`+(i%2&&i!==7?'':i===6||i===8?'':`<text class="wac-ax wac-ay" x="29" y="${Y(i)+3.5}">${i}</text>`);
  for(i=0;i<=50;i+=.5){var t=6*Math.tanh((i-v)*.55),q=7+(up?t:-t);p+=(i?'L':'M')+X(i)+' '+Y(q);}
  return `<svg class="wac-k" viewBox="0 0 272 184" aria-hidden="true">${s}<path class="wac-xy" d="M34 ${Y(14)}V${Y(0)}H${X(50)}"/>${g?`<path class="wac-gd" d="M34 ${Y(7)}H${X(v)}V${Y(0)}"/>`:''}<path class="wac-cv" d="${p}"/><text class="wac-tt" x="149" y="180">Volume of ${up?'alkali':'acid'} added (cm³)</text><text class="wac-tt" transform="translate(11 83) rotate(-90)">pH</text></svg>`;}
function bars(I,lo,hi){var X=p=>+(92+p*14).toFixed(1),h=I.length*24,s='';
  for(var i=0;i<=14;i+=2) s+=`<path class="wac-g" d="M${X(i)} 4V${h+6}"/><text class="wac-ax" x="${X(i)}" y="${h+18}">${i}</text>`;
  I.forEach((r,k)=>{var y=8+k*24;s+=`<text class="wac-tl wac-r" x="86" y="${y+12}">${r[0]}</text><rect class="wac-c" x="${X(0)}" y="${y}" width="${X(r[1])-X(0)}" height="17" fill="${HX[r[3]]}"/><rect class="wac-c wac-mx" x="${X(r[1])}" y="${y}" width="${(X(r[2])-X(r[1])).toFixed(1)}" height="17"/><rect class="wac-c" x="${X(r[2])}" y="${y}" width="${(X(14)-X(r[2])).toFixed(1)}" height="17" fill="${HX[r[4]]}"/>`;});
  if(hi) s+=`<rect class="wac-ov" x="${X(lo)}" y="3" width="${(X(hi)-X(lo)).toFixed(1)}" height="${h+3}"/>`;
  return `<svg class="wac-k" viewBox="0 0 300 ${h+34}" aria-hidden="true">${s}<text class="wac-tt" x="190" y="${h+31}">pH</text></svg>`;}
const row=(c,l,h)=>({k:'ac',html:`<span class="wac-row wac-r${c}"><span class="wac-chip">${l}</span><span class="ws-m wac-line">${h}</span></span>`});
const vis=h=>({k:'ac',html:`<div class="wac-vis">${h}</div>`}),fin=h=>({k:'ac',html:`<span class="wac-row wac-fin"><span class="ws-m">${h}</span></span>`});
const tile=(a,b)=>`<span class="wac-ti"><b class="wac-b1">${a}</b><b class="wac-b2">${b}</b></span>`;
const sub=s=>s.replace(/(\d+)/g,'<sub>$1</sub>'),metal=b=>b.split(' ')[0];
const cap=s=>s[0].toUpperCase()+s.slice(1),why=a=>`${AC[a][0]} acid makes ${AC[a][1]}s`;
function salt(m,a){var M=ME[m],x=AC[a][4],y=M[1],g=gcd(x,y),w=(s,n)=>n>1?(/[A-Z].*[A-Z]|\d/.test(s)?`(${s})`:s)+n:s;return {x:x/g,y:y/g,f:w(M[0],x/g)+w(AC[a][3],y/g)};}
const sup=(n,s)=>`<sup>${n>1?n:''}${s}</sup>`;
function make(z){
  var k=z.k,q={k,z},lead='',ask='',pic='',data='',st,A,at,ah,op,hint='',a=AC[z.a],m,U='';
  if(k==='ph'){lead=`The arrow shows the pH of ${z.s[0]}.`;pic=scale([[z.s[1],'']]);data=`The arrow points to ${z.s[1]}.`;ask=`Is ${z.s[0]} acidic, neutral or alkaline?`;A=at=TY(z.s[1]);
    st=[row('p','read',`the arrow points to ${z.s[1]}`),row('a','compare',z.s[1]===7?'7 is the middle of the scale':`${z.s[1]} is ${z.s[1]<7?'below':'above'} 7`),fin(at)];hint=PH;}
  else if(k==='cm'){lead='The scale shows the pH of two solutions, X and Y.';pic=scale([[z.x,'X'],[z.y,'Y']]);data=`X is at ${z.x} and Y is at ${z.y}.`;ask=`Which solution is more ${z.w?'alkaline':'acidic'}?`;A=at=(z.x<z.y)!==!!z.w?'X':'Y';
    st=[row('p','read',`X is pH ${z.x}, Y is pH ${z.y}`),row('a','compare',z.w?'a higher pH is more alkaline':'a lower pH is more acidic'),fin(at)];hint='A lower pH is more acidic. A higher pH is more alkaline.';}
  else if(k==='in'){lead=`${cap(z.i[0])} turns ${z.i[1]} in solution ${z.l}.`;pic=tube([z.i]);ask=`Is solution ${z.l} acidic, neutral or alkaline?`;A=at=TY(z.i[2]);
    st=[row('p','indicator',{litmus:'red in acid, purple when neutral, blue in alkali','red cabbage juice':'red or pink in acid, blue or green in alkali','universal indicator':'red, orange, yellow: acid; green: neutral; blue, purple: alkali'}[z.i[0]]),row('a','colour',`${z.i[1]} means ${at}`),fin(at)];hint=`Think about the colours of ${z.i[0]} in an acid and in an alkali.`;}
  else if(k==='sa'){lead=`${cap(a[0])} acid reacts with ${z.b}.`;ask='Name the salt.';m=metal(z.b);A=at=m+' '+a[1];st=[row('p','first name',`from ${z.b}: ${m}`),row('a','second name',why(z.a)),vis(tile(m,a[1])),fin(at)];}
  else if(k==='w1'){m=metal(z.b);var P=[a[0]+' acid',z.b,m+' '+a[1],'water'];A=at=P[z.g];lead='Complete the word equation.';ask=P.map((t,i)=>i===z.g?'?':t).join(' + ').replace(/^([^+]+\+[^+]+)\+/,'$1→');q.eq=1;
    st=[row('p','pattern','acid + base → salt + water'),z.g===3?row('a','missing','the salt is there, so water is missing'):row('a','salt',`it is a ${a[1]}, and ${why(z.a)}`),fin(at)];hint=z.g===3?'An acid and a base make a salt and one more substance.':'Look at the second word of the salt.';}
  else if(k==='gv'){m=[z.d?'alkali':'acid'];lead=z.d?`A student adds ${z.b} solution to ${a[0]} acid and measures the pH.`:`A student adds ${a[0]} acid to ${z.b} solution and measures the pH.`;pic=curve(z);data=`The pH is 7 when ${z.v} cm³ is added.`;ask=`How much ${m[0]} makes the mixture neutral?`;A=z.v;at=z.v+' cm³';U='cm³';
    st=[row('p','neutral','neutral means pH 7'),row('a','read','go across from 7 to the curve, then straight down'),vis(curve(z,1)),fin(at)];hint='Go across from pH 7 to the curve, then down to the bottom axis.';}
  else if(k==='or'){lead='The scale shows the pH of three solutions, X, Y and Z.';pic=scale(z.p.map((p,i)=>[p,'XYZ'[i]]));data=z.p.map((p,i)=>`${'XYZ'[i]} is at ${p}.`).join(' ');ask='Write the letters in order, from the most acidic to the most alkaline.';A=[0,1,2].sort((i,j)=>z.p[i]-z.p[j]).map(i=>'XYZ'[i]).join('');at=A.split('').join(', ');
    st=[row('p','read',z.p.map((p,i)=>`${'XYZ'[i]} = ${p}`).join(', ')),row('a','order','lowest pH first'),fin(at)];hint='The lowest pH is the most acidic.';}
  else if(k==='di'){op=[z.n,z.o1,z.o2];lead=`A solution of ${z.s} has a pH of ${z.p}. Zoe adds a lot of water.`;ask='What could the new pH be?';op=op.map(x=>'pH '+x);hint='Water moves the pH towards 7, but never past it.';st=[row('p','start',`pH ${z.p} is ${TY(z.p)}`),row('a','add water','the pH moves towards 7, but it does not pass 7')];}
  else if(k==='i2'){lead=`Solution ${z.l} turns universal indicator ${UI[z.u][0]}.`;pic=tube([['universal indicator',UI[z.u][0]],['litmus',TY(UI[z.u][1])==='acidic'?'red':UI[z.u][1]===7?'purple':'blue']]);lead+=` It turns litmus ${TY(UI[z.u][1])==='acidic'?'red':UI[z.u][1]===7?'purple':'blue'}.`;ask='Which pH fits both results?';op=z.c.map(x=>'pH '+x);hint='First decide: acidic, neutral or alkaline? Then: a little or a lot?';
    st=[row('p','litmus',`the solution is ${TY(UI[z.u][1])}`),row('a','universal',`${UI[z.u][0]} is about pH ${UI[z.u][1]===UI[z.u][2]?7:UI[z.u][1]+' to '+UI[z.u][2]}`)];}
  else if(k==='ac'){lead=`Mia wants to make ${z.m} ${a[1]}.`;ask='Which acid does she need?';A=at=a[0]+' acid';st=[row('p','second name',a[1]),row('a','acid',why(z.a)),fin(at)];hint='Look at the second word: chloride, sulfate or nitrate.';}
  else if(k==='mk'){lead=`Mia wants to make ${z.m} ${a[1]}.`;ask=`Name an acid and ${/^(so|po|li)/.test(z.m)?'an alkali':'an oxide'} that she can use.`;m=z.m+(/^(so|po|li)/.test(z.m)?' hydroxide':' oxide');at=`${a[0]} acid and ${m}`;A=[a[0],m];st=[row('p','first name',`${z.m} comes from ${m}`),row('a','second name',why(z.a)),fin(at)];hint='The first word tells you the metal. The second word tells you the acid.';}
  else if(k==='w2'){m=metal(z.b);var G=/carbonate$/.test(z.b);lead='Complete the word equation.';ask=`${a[0]} acid + ${z.b} → ? + ?${G?' + ?':''}`;q.eq=1;A=[m+' '+a[1]].concat(G?['water','carbon dioxide']:['hydrogen']);at=A.join(' + ');
    st=[row('p','pattern',G?'acid + carbonate → salt + water + carbon dioxide':'acid + metal → salt + hydrogen'),row('a','salt',`${m} ${a[1]}, because ${why(z.a)}`),fin(at)];hint=G?'A carbonate fizzes. Which gas is it? Do not forget the water.':'A metal fizzes in acid. Which gas is it?';}
  else if(k==='pr'){lead=`${z.x} cm³ of acid is neutralised by ${z.y} cm³ of an alkali.`;ask=`How much of the same alkali neutralises ${z.x*z.t} cm³ of the same acid?`;A=z.y*z.t;at=f(A)+' cm³';U='cm³';
    st=[row('p','compare',`${f(z.x*z.t)} ÷ ${z.x} = ${f(z.t)} times as much acid`),row('a','multiply',`${z.y} × ${f(z.t)} = ${f(A)}`),fin(at)];hint='How many times as much acid is there? Do the same to the alkali.';}
  else if(k==='te'){m=z.q-z.p;lead=`Solution X has a pH of ${z.p}. Solution Y has a pH of ${z.q}.`;pic=scale([[z.p,'X'],[z.q,'Y']]);ask='How many times more concentrated are the hydrogen ions in X?';A=Math.pow(10,m);at=A.toLocaleString('en-GB');
    st=[row('p','steps',`${z.q} − ${z.p} = ${m} step${m>1?'s':''}`),row('a','each step','each step is 10 times'),fin(m>1?`${Array(m).fill(10).join(' × ')} = ${at}`:at)];hint='Count the steps between the two pH values. Each step is 10 times.';}
  else if(k==='dt'){lead=`${z.v} cm³ of hydrochloric acid has a pH of ${z.p}. Water is added until the volume is ${(z.v*Math.pow(10,z.n)).toLocaleString('en-GB')} cm³.`;ask='What is the new pH?';A=z.p+z.n;at='pH '+A;
    st=[row('p','times',`the volume is ${Math.pow(10,z.n).toLocaleString('en-GB')} times as big`),row('a','steps',`10 times is one step, so this is ${z.n} step${z.n>1?'s':''}`),fin(`${z.p} + ${z.n} = ${A}: ${at}`)];hint='Each time the volume is 10 times as big, the pH goes up by 1.';}
  else if(k==='rg'){var i=RG[z.i],j=RG[z.j];lead=`In solution ${z.l}, ${i[0]} is ${i[4]} and ${j[0]} is ${j[3]}.`;pic=bars([i,j]);data=`${[i,j].map(r=>`${r[0]}: ${r[3]} below ${r[1].toFixed(1)}, ${r[4]} above ${r[2].toFixed(1)}`).join('; ')}.`;ask='Between which two pH values is it?';A=[i[2],j[1]];at=`${A[0].toFixed(1)} and ${A[1].toFixed(1)}`;
    st=[row('p','first',`${i[0]} is ${i[4]}: above ${i[2].toFixed(1)}`),row('a','second',`${j[0]} is ${j[3]}: below ${j[1].toFixed(1)}`),vis(bars([i,j],A[0],A[1])),fin(`between ${at}`)];hint=`The ${i[4]} ${i[0]} gives the lower number, and the ${j[3]} ${j[0]} gives the higher one.`;}
  else if(k==='fo'){m=ME[z.m];var S=salt(z.m,z.a);lead=`The ions in ${z.m} ${a[1]} are ${sub(m[0])}${sup(m[1],'+')} and ${sub(a[3])}${sup(a[4],'−')}.`;q.lt=`The ions in ${z.m} ${a[1]} are ${m[0]} ${m[1]}+ and ${a[3]} ${a[4]}−.`;ask='Write the formula of the salt.';A=S.f;at=A;ah=sub(A);
    st=[row('p','charges',`${m[1]}+ and ${a[4]}−`),row('a','balance',`${S.x} × ${m[1]}+ and ${S.y} × ${a[4]}−: the total is 0`),fin(ah)];hint='The charges must add up to 0. Use brackets for more than one SO4, NO3 or NH4.';}
  else if(k==='ba'){m=ME[z.m];S=salt(z.m,z.a);var y=a[4],b=m[1],l=y*b/gcd(y,b),N=[l/y,l/b,l/b/S.x,l],F=[a[2],b>1?`${m[0]}(OH)${b}`:m[0]+'OH',S.f,'H2O'],T=h=>F.map((s,i)=>(i===z.g?'?':N[i]>1?N[i]:'')+(h?sub(s):s)).join(' + ').replace(/^([^+]+\+[^+]+)\+/,'$1→');
    A=N[z.g];at=String(A);lead='One number is missing from this balanced equation.';ask=T(1);q.at=T(0);q.eq=1;st=[row('p','water',`count the H atoms: ${l} from the acid and ${l} from the hydroxide`),row('a','check',`${l} H + ${l} OH make ${l} H<sub>2</sub>O`),fin(at)];hint='Count each kind of atom on the left and on the right.';}
  else{lead=`${z.x} cm³ of ${f(z.c)} mol/dm³ hydrochloric acid is neutralised by ${z.g?f(z.y)+' cm³ of ':''}${z.g?'':f(z.e)+' mol/dm³ '}sodium hydroxide.`;ask=z.g?'What is the concentration of the sodium hydroxide?':'What volume of sodium hydroxide is needed?';A=z.g?z.e:z.y;U=z.g?'mol/dm³':'cm³';at=f(A)+' '+U;
    st=[row('p','balance','HCl + NaOH is one to one, so concentration × volume is equal'),row('a','acid',`${f(z.c)} × ${z.x} = ${f(z.c*z.x)}`),row('p','divide',`${f(z.c*z.x)} ÷ ${f(z.g?z.y:z.e)} = ${f(A)}`),fin(at)];hint='Multiply concentration × volume for the acid. Then divide.';}
  if(op){var o=z.o;q.opts=o.map(i=>op[i]);A=at=AB[o.indexOf(0)];q.full=`${A}: ${op[0]}`;st.push(fin(q.full));}
  q.html=`<span class="ws-m wac-q">${lead}${pic?`<span class="wac-pic">${pic}</span>`:' '}${data?`<span class="wac-sr">${data}</span>`:''}<b class="wac-ask${q.eq?' wac-eq':''}">${ask}</b>${q.opts?`<span class="wac-mc">${q.opts.map((x,i)=>`<span><b>${AB[i]}</b> ${x}</span>`).join('')}</span>`:''}</span>`;
  Object.assign(q,{answer:A,unit:U,hint,text:[q.lt||lead,data,q.at||ask,q.opts?q.opts.map((x,i)=>`${AB[i]}: ${x}`).join(' '):''].filter(x=>x).join(' '),equation:true,steps:st,answerText:at,answerHtml:`<span class="ws-m wac-a">${ah||at}</span>`});
  q.check=s=>check(q,s);return q;
}
// ── reading answers ──
const no=(kind,feedback)=>({correct:false,kind,feedback}),YES={correct:true,feedback:'Correct!'};
const tidy=s=>s.replace(/sulph/g,'sulf').replace(/aluminum/g,'aluminium').replace(/\s+/g,' ').trim();
function check(q,s0){
  var raw=String(s0==null?'':s0).replace(/[−–—]/g,'-').replace(/[₀-₉]/g,c=>c.charCodeAt(0)-8320).trim(),s=tidy(raw.toLowerCase()),k=q.k,A=q.answer,W=no('wrong',q.hint),g;
  if(!s) return no('parse','Type your answer first.');
  if(q.opts){g=s.replace(/^(option|answer)\s*/,'').match(/^\(?([a-c])\)?[.:)]?(\s|$)/);return !g?no('parse','Answer A, B or C.'):g[1].toUpperCase()===A?YES:W;}
  if(k==='ph'||k==='in'){g=[/acid/,/neutral/,/alkali|basic|\bbase/].map(r=>r.test(s));if(g.filter(x=>x).length!==1) return no('parse','Answer acidic, neutral or alkaline.');return g[['acidic','neutral','alkaline'].indexOf(A)]?YES:W;}
  if(k==='cm'){g=s.replace(/solution/,'').trim();return g!=='x'&&g!=='y'?no('parse','Answer X or Y.'):g===A.toLowerCase()?YES:W;}
  if(k==='or'){g=s.replace(/[^a-z]/g,'');if(!/^[xyz]{3}$/.test(g)||new Set(g).size<3) return no('parse','Write three letters, like Y, X, Z.');return g===A.toLowerCase()?YES:no('wrong',g===A.toLowerCase().split('').reverse().join('')?'That is from the most alkaline to the most acidic. Turn it round.':q.hint);}
  if(k==='sa'||k==='w1'||k==='ac'||k==='mk'||k==='w2'){
    if(s==='h2o') s='water';if(!/[a-z]{3}/.test(s)) return no('parse','Answer in words.');
    var need=[].concat(A).map(t=>tidy(t).replace(/ acid$/,'')),z=q.z,a=AC[z.a];
    if(need.every(t=>s.includes(t))&&(k!=='w1'||z.g!==3||s==='water')){g=s.split(/ \+ |,| and /).length;return k==='w2'&&g>need.length||k==='mk'&&g>2||/^(ac|w1|sa)$/.test(k)&&g>1?no('wrong','There is one substance too many.'):YES;}
    if(k==='sa'||k==='w2'){var m=metal(z.b),e=AC.findIndex(x=>s.includes(x[1]));
      if(!s.includes(m)) return no('wrong',`The first word comes from ${z.b}.`);if(e!==z.a) return no('wrong',`The second word comes from the acid. ${cap(a[0])} acid makes ${a[1]}s.`);}
    return W;}
  if(k==='fo'){g=raw.replace(/\s|\^/g,'');if(!/^[A-Za-z0-9()]+$/.test(g)) return no('parse','Write a formula, like CaCl2.');return g===A?YES:no('wrong',g.toLowerCase()===A.toLowerCase()?'Nearly. Check the capital letters.':g.replace(/[()\d]/g,'')===A.replace(/[()\d]/g,'')?'The right ions. Now check how many of each: the charges must add up to 0.':q.hint);}
  var n=s.replace(/^ph\s*/,'').replace(/(\d)[ ,](?=\d{3}\b)/g,'$1').replace(/cm\^?3|cm³|ml|mol\/dm\^?3|mol\/dm³|times|×|x\b/g,' ').match(/\d+(?:\.\d+)?|\.\d+/g)||[];n=n.map(Number);
  if(k==='rg'){if(n.length!==2) return no('parse','Write two numbers, like 4.4 and 6.0.');n.sort((x,y)=>x-y);return n[0]===A[0]&&n[1]===A[1]?YES:W;}
  if(n.length!==1) return no('parse','Type one number.');
  if(Math.abs(n[0]-A)<1e-9) return YES;
  if(k==='te'&&n[0]===(q.z.q-q.z.p)*10) return no('wrong','Do not add the tens. Multiply: 10 × 10 is 100.');
  return W;
}
// ── making questions ──
const W=(t,w,mk)=>({t,w,make:mk}),pm=r=>PM[r.int(0,5)],let1=r=>LT[r.int(0,7)],a3=r=>r.int(0,2);
const SM=['sodium','potassium','lithium','calcium','magnesium','zinc','copper'],AL=BS.slice(0,3),CB=SM.map(x=>x+' carbonate').concat('sodium hydrogencarbonate','potassium hydrogencarbonate');
const gap=(r,n)=>{for(;;){var p=[0,1,2].map(()=>r.int(0,14)),q=p.slice().sort((x,y)=>x-y);if(q[1]-q[0]>=n&&q[2]-q[1]>=n) return p;}};
var levels={
  bronze:{label:'Bronze',templates:[
    W('1',2,r=>({k:'ph',s:r.pick(SU)})),W('1',2,r=>{var x=r.int(0,14),y=r.int(0,14);return Math.abs(x-y)<2?null:{k:'cm',x,y,w:r.int(0,1)};}),
    W('2',3,r=>({k:'in',i:r.pick(IN),l:let1(r)})),
    W('3',3,r=>r()<.12?{k:'sa',a:r.int(0,1),b:r.pick(['magnesium','zinc'])}:{k:'sa',a:a3(r),b:r.pick(BS)}),
    W('4',3,r=>({k:'w1',a:a3(r),b:r.pick(BS),g:r()<.45?3:0})),
    W('5',3,r=>({k:'gv',a:a3(r),b:r.pick(AL),v:5*r.int(2,8),d:r.int(0,1)}))]},
  silver:{label:'Silver',templates:[
    W('1',2,r=>({k:'or',p:gap(r,2)})),W('1',1,r=>{var c=r()<.5,p=c?r.int(1,4):r.int(10,13),n=c?r.int(p+1,6):r.int(8,p-1),o1=c?r.int(0,p-1):r.int(p+1,14),o2=c?r.int(8,12):r.int(2,6);return {k:'di',s:c?r.pick(['hydrochloric acid','sulfuric acid','vinegar','citric acid']):r.pick(['sodium hydroxide','potassium hydroxide','washing soda']),p,n,o1,o2,o:pm(r)};}),
    W('2',3,r=>{var u=r.int(0,5),U=UI[u],c=[r.int(U[1],U[2])],p;for(var i=0;i<60&&c.length<3;i++){p=r.int(0,14);if(c.every(x=>Math.abs(x-p)>2)&&(p<U[1]-1||p>U[2]+1)) c.push(p);}return c.length<3?null:{k:'i2',u,c,l:let1(r),o:pm(r)};}),
    W('3',2,r=>({k:'ac',m:r.pick(SM),a:a3(r)})),W('3',2,r=>({k:'mk',m:r.pick(SM),a:a3(r)})),
    W('4',3,r=>r()<.3?{k:'w2',a:r.int(0,1),b:r.pick(['magnesium','zinc','iron','aluminium'])}:{k:'w2',a:a3(r),b:r.pick(CB)}),
    W('5',3,r=>{var x=r.pick([10,20,25,50]),y=r.pick([8,10,12,15,16,18,20,24,30,36]),t=r.pick([.5,1.5,2,3,4,5]);return x===y||(x*t)%1||(y*t)%1?null:{k:'pr',x,y,t};})]},
  gold:{label:'Gold',templates:[
    W('1',2,r=>{var p=r.int(0,6),d=r.int(1,4);return {k:'te',p,q:p+d};}),W('1',2,r=>{var n=r.int(1,3),p=r.int(1,6-n);return {k:'dt',p,n,v:r.pick([1,2,5,10,20,25,50])};}),
    W('2',3,r=>{var i=r.int(0,2),j=r.int(i+1,4);return RG[j][1]-RG[i][2]<.5?null:{k:'rg',i,j,l:let1(r)};}),
    W('3',3,r=>({k:'fo',m:r.pick(Object.keys(ME)),a:a3(r)})),
    W('4',3,r=>{var m=r.pick(['sodium','potassium','lithium','calcium','magnesium','zinc','copper','aluminium']),z={k:'ba',m,a:a3(r),g:r.pick([0,1,3])};return ME[m][1]===1&&z.a!==1?null:z;}),
    W('5',4,r=>{var c=r.pick([.1,.2,.4,.5,.6,.8,1]),e=r.pick([.1,.2,.4,.5,.8,1]),x=r.pick([10,20,25,30,40,50]),y=c*x/e;y=+y.toFixed(6);return c===e||y%1||y<5||y>100?null:{k:'cv',c,e,x,y,g:r.int(0,1)};})]}
};
L.register({
  id:'acids-and-alkalis',title:'Acids and alkalis',equation:true,
  topics:[['The pH scale',{bronze:PH,silver:'The lowest pH is the most acidic. Water moves the pH towards 7.',gold:'Each step on the pH scale is 10 times.'}],
    ['Indicators',{bronze:'Think about the colour of each indicator in acid and in alkali.',silver:'Use both colours.',gold:'Each colour rules out part of the scale.'}],
    ['Naming salts',{bronze:'The base gives the first word. The acid gives the second word.',silver:'The second word tells you the acid.',gold:'The charges must add up to 0.'}],
    ['Equations',{bronze:'acid + base → salt + water',silver:'Metals give hydrogen. Carbonates give water and carbon dioxide.',gold:'Count the atoms on both sides.'}],
    ['Neutralisation',{bronze:'Neutral means pH 7.',silver:'Twice as much acid needs twice as much alkali.',gold:'Concentration × volume is the same for the acid and for the alkali.'}]].map(([name,line])=>({name,line})),
  tip:'Type a word such as <kbd>acidic</kbd>, a name such as <kbd>zinc sulfate</kbd>, a number, a letter, or a formula such as <kbd>CaCl2</kbd>.',
  instruction:{bronze:PH,silver:'Hydrochloric acid makes chlorides, sulfuric acid makes sulfates, nitric acid makes nitrates.',gold:'Each step on the pH scale is 10 times. In a formula the charges add up to 0.'},
  levels,
  make:z=>z&&make(z)
});
})();
