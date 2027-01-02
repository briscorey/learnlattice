/* Skill (Geometry, Grades 7–8): circles. Bronze radius and diameter, circumference and area from the radius (or the
 circumference from the diameter); silver area from the diameter, semicircles and quarter circles (area and
 perimeter); gold answers in terms of π, the radius or diameter back from the area or the circumference, and wheels.
 Every question draws its shape (radius orange, diameter blue); the worked solution colours formula, substitution,
 calculation and rounding, and draws a perimeter as its curved and straight parts. Tests: tests/worksheets-circles.test.js */
(()=>{
'use strict';
var L=typeof module!=='undefined'&&module.exports?require('./engine.js'):window.LLWS;
const PI=Math.PI,ab=Math.abs;
const t3=x=>String(+x.toFixed(3)),r1=x=>Math.round(x*10)/10,f1=x=>r1(x).toFixed(1),
  cut=x=>(Math.floor(x*1e4+1e-7)/1e4).toFixed(4)+'…',edge=x=>ab(x*10-Math.floor(x*10)-.5)<2e-3;
// 36π, 5π + 10, π (p: coefficient of π, c: a number added)
const pf=(p,c,h)=>(p?(p===1?'':t3(p))+(h?'<i class="wci-pi">π</i>':'π'):'')+(c?(p?' + ':'')+t3(c):'')||'0';
const cr=v=>`<b class="wci-r">${v}</b>`,cd=v=>`<b class="wci-d">${v}</b>`,P='<i class="wci-pi">π</i>';
const row=(c,lab,h)=>({k:'ci',html:`<span class="wci-row wci-k${c}"><span class="wci-chip">${lab}</span><span class="ws-m wci-line">${h}</span></span>`});
const vis=h=>({k:'ci',html:`<div class="wci-row wci-vis">${h}</div>`});
/* the shape: s 'c' circle, 's' semicircle, 'q' quarter circle; g what is labelled: 'r' radius, 'd' diameter, 'R' an
 unknown radius, 'D' an unknown diameter; lab its text; o.in a label inside, o.arc / o.st the curved / straight
 edges' labels in a worked solution (then the edges are coloured) */
function fig(s,g,lab,o){
  o=o||{};var b='',k=g==='r'||g==='R'?'r':'d',u=g==='R'||g==='D'?' wci-un':'',ln=(x1,y1,x2,y2)=>`<line class="wci-l${k}${u}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`,
    tx=(x,y,t,c)=>`<text class="wci-t${c||k}" x="${x}" y="${y}">${t}</text>`,H=150;
  if(s==='c'){b=`<circle class="wci-sh" cx="80" cy="75" r="58"/><circle class="wci-o" cx="80" cy="75" r="2.6"/>`;
    b+=k==='r'?ln(80,75,130.2,46)+tx(95,49,lab):ln(22,75,138,75)+tx(80,67,lab);}
  else if(s==='s'){var a=o.arc!=null,e=o.st!=null;H=144;
    b=`<path class="wci-sh${a?' wci-arc':''}" d="M18 106A62 62 0 0 1 142 106${a?'':'Z'}"/>`+(a?`<line class="wci-st" x1="18" y1="106" x2="142" y2="106"/>`:'')+`<circle class="wci-o" cx="80" cy="106" r="2.6"/>`;
    b+=a?tx(80,32,o.arc,'a')+tx(80,126,o.st,'s'):k==='r'?ln(80,106,111,52.3)+tx(118,92,lab):ln(18,106,142,106)+tx(80,126,lab);}
  else{var a2=o.arc!=null;H=148;
    b=`<path class="wci-sh${a2?' wci-arc':''}" d="${a2?'M30 25':'M30 125L30 25'}A100 100 0 0 1 130 125${a2?'':'Z'}"/>`+(a2?`<path class="wci-st" d="M30 25L30 125L130 125"/>`:'')+`<path class="wci-ra" d="M30 113h12v12"/>`;
    b+=a2?tx(112,44,o.arc,'a')+tx(80,142,o.st,'s'):ln(30,125,130,125)+tx(80,142,lab);}
  if(o.in) b+=`<text class="wci-tin" x="80" y="${s==='c'?106:90}">${o.in}</text>`;
  return `<svg class="wci-fig" viewBox="0 0 160 ${H}" aria-hidden="true">${b}</svg>`;
}
const SH={c:'circle',s:'semicircle',q:'quarter circle'};
const NM=['Sam','Mia','Leo','Ana','Kai','Zoe','Noor','Ravi'];
function make(z){
  var k=z.k,u=z.u,u2=u+"²",g=z.g,v=z.v||0,r=g==='d'?v/2:v,d=2*r,pi=!!z.pi,p=0,c=0,V,txt,st=[],sl=[],s='c',lab=t3(v)+' '+u,ex,w,fin,unit=u,rnd;
  const giv=`${g==='r'?'radius':'diameter'} ${t3(v)} ${u}`,one=pi?' Give your answer in terms of π.':' Give your answer to 1 decimal place.',
    rOf=()=>g==='d'?[row('s','radius first',`r = d ÷ 2 = ${cd(t3(d))} ÷ 2 = ${cr(t3(r))}`)]:[];
  const S=(x,m)=>sl.push([x,m]);
  if(k==='rd'){
    c=g==='r'?d:r;w=g==='r'?'diameter':'radius';
    txt=`A circle has ${giv}. What is its ${w}?`;
    st.push(row('f','formula',g==='r'?'diameter = 2 × radius':'radius = diameter ÷ 2'),row('c','calculate',g==='r'?`d = 2 × ${cr(t3(r))} = ${cd(t3(d))}`:`r = ${cd(t3(d))} ÷ 2 = ${cr(t3(r))}`));
    S(g==='r'?r/2:2*d,`The ${g==='r'?'diameter goes all the way across: it is twice the radius':'radius goes from the centre to the edge: it is half the diameter'}.`);
  } else if(k==='C'||k==='wh'){
    p=d*(z.n||1);
    if(k==='wh'){u='cm';unit=u;g='d';lab=d+' cm';txt=`${NM[z.w%8]}’s bicycle wheel has diameter ${d} cm. How far does the bicycle travel in ${z.n} full turns of the wheel?${one}`;
      st.push(row('f','one turn','one turn rolls out the circumference: C = πd'),row('s','substitute',`C = ${P} × ${cd(d)} = ${pf(d,0,1)}`),row('c',z.n+' turns',`${z.n} × ${pf(d,0,1)} = ${pf(p,0,1)}${pi?'':' = '+cut(p*PI)}`));
      S(d*PI,`That is one turn. Multiply by the ${z.n} turns.`);S(2*p*PI,'One turn rolls out πd, the circumference: you used 2πd.');S(p*PI/2,'One turn rolls out the whole circumference, πd.');}
    else{txt=`Find the circumference of a circle with ${giv}.${one}`;
      st.push(row('f','formula',g==='r'?`C = 2${P}r`:`C = ${P}d`),row('s','substitute',g==='r'?`C = 2 × ${P} × ${cr(t3(r))}`:`C = ${P} × ${cd(t3(d))}`),row('c','calculate',`C = ${pf(p,0,1)}${pi?'':' = '+cut(p*PI)}`));
      if(g==='r'){S(r*PI,'Circumference = 2πr: you multiplied by π but not by 2.');S(r*r*PI,'That is the area (πr²). The circumference is the distance round: C = 2πr.');}
      else{S(2*d*PI,'C = πd with the diameter, or 2πr with the radius. You used 2 × the diameter.');S(r*r*PI,'That is the area. The circumference is C = πd.');}}
  } else if(k==='A'||k==='sA'||k==='qA'){
    var f=k==='A'?1:k==='sA'?2:4;p=r*r/f;s=k[0]==='A'?'c':k[0];
    txt=`Find the area of a ${SH[s]} with ${giv}.${one}`;
    st.push(row('f','formula',`area of a circle = ${P}r²${f>1?`; a ${SH[s]} is ${f===2?'half':'a quarter'} of it`:''}`),...rOf(),
      row('s','substitute',`${P} × ${cr(t3(r))}² = ${P} × ${t3(r*r)} = ${pf(r*r,0,1)}`));
    if(f>1) st.push(row('c','÷ '+f,`${pf(r*r,0,1)} ÷ ${f} = ${pf(p,0,1)}${pi?'':' = '+cut(p*PI)}`));
    else if(!pi) st.push(row('c','calculate',`${pf(p,0,1)} = ${cut(p*PI)}`));
    if(f>1) S(r*r*PI,`That is the whole circle. A ${SH[s]} is ${f===2?'half':'a quarter'} of it: divide by ${f}.`);
    if(f===4) S(r*r*PI/2,'That is half a circle. A quarter circle is a quarter: divide by 4.');
    if(g==='d') S(d*d*PI/f,`You used the diameter. The formula needs the radius: r = ${t3(d)} ÷ 2 = ${t3(r)}.`);
    if(g==='r') S(4*r*r*PI/f,'You doubled the radius. Use r itself: πr².');
    S(2*r*PI/f,'2πr is the circumference. The area is πr²: square the radius.');S(r*r*PI*PI/f,'Only the radius is squared: π × r², not (π × r)².');
    unit=u2;
  } else if(k==='sP'||k==='qP'){
    var q4=k==='qP',arc=q4?r/2:r,sts=q4?2*r:d;p=arc;c=sts;s=k[0];
    txt=`Find the perimeter of a ${SH[s]} with ${giv}.${one}`;
    st.push(row('f','two parts',`perimeter = curved edge + straight edge${q4?'s':''}`),...rOf(),
      row('s','curved edge',`${q4?'a quarter':'half'} of 2${P}r = ${q4?'2 × π × '+cr(t3(r))+' ÷ 4':P+' × '+cr(t3(r))} = ${pf(arc,0,1)}${pi?'':' = '+cut(arc*PI)}`),
      row('r','straight edge'+(q4?'s':''),q4?`two radii: 2 × ${cr(t3(r))} = ${t3(sts)}`:`the diameter: ${cd(t3(d))}`),
      vis(fig(s,'r','',{arc:(pi?pf(arc,0):'≈ '+f1(arc*PI))+' '+u,st:t3(sts)+' '+u})),
      row('c','add',`${pf(arc,0,1)} + ${t3(sts)}${pi?'':' = '+cut(arc*PI+sts)}`));
    S(arc*PI,`That is only the curved edge. Add the straight edge${q4?'s (two radii)':' (the diameter)'}.`);
    S((q4?4:2)*arc*PI,`That is the circumference of the whole circle. Take ${q4?'a quarter':'half'} of it, then add the straight edge${q4?'s':''}.`);
    S(arc*PI+r,q4?'A quarter circle has two straight edges: add both radii.':'The straight edge of a semicircle is the diameter, 2 × r.');
    S((q4?2:1)*arc*2*PI+sts,`Only ${q4?'a quarter':'half'} of the circumference is curved edge.`);
    if(g==='d') S(2*arc*PI+2*sts,'You used the diameter as the radius. Halve it first.');
  } else if(k==='rC'||k==='rA'){
    w=z.want;var X=z.x,isC=k==='rC';unit=u;
    ex=isC?(z.xp?pf(X,0):t3(X))+' '+u:(z.xp?pf(X,0):t3(X))+' '+u2;
    txt=`A circle has ${isC?'circumference':'area'} ${ex}. Find its ${w==='d'?'diameter':'radius'}.${z.xp?'':' Give your answer to 1 decimal place.'}`;
    lab=(w==='d'?'d':'r')+' = ?';g=w==='d'?'D':'R';
    var dd=isC?(z.xp?X:X/PI):0,rr=isC?dd/2:z.xp?Math.sqrt(X):Math.sqrt(X/PI);
    c=w==='d'?2*rr:rr;
    if(isC){st.push(row('f','formula',`C = ${P}d, so d = C ÷ ${P}`),row('c','÷ π',z.xp?`d = ${pf(X,0,1)} ÷ ${P} = ${cd(t3(X))}`:`d = ${t3(X)} ÷ ${P} = ${cut(dd)}`));
      if(w==='r') st.push(row('c','÷ 2',`r = d ÷ 2 = ${z.xp?t3(rr):cut(rr)}`));
      S(w==='r'?dd:rr,w==='r'?'That is the diameter (C ÷ π). The radius is half of it.':'That is the radius. The diameter is twice the radius.');
      if(!z.xp){S(X/2,w==='d'?'Divide the circumference by π (C = πd), not by 2.':'C = 2πr, so r = C ÷ 2π: divide by π as well as by 2.');S(X*PI*(w==='d'?1:.5),'Divide by π, do not multiply: C = πd, so d = C ÷ π.');}}
    else{st.push(row('f','formula',`A = ${P}r², so r² = A ÷ ${P}`),row('c','÷ π',z.xp?`r² = ${pf(X,0,1)} ÷ ${P} = ${t3(X)}`:`r² = ${t3(X)} ÷ ${P} = ${cut(X/PI)}`),
        row('r','√',`r = √${z.xp?t3(X):cut(X/PI)} = ${z.xp?cr(t3(rr)):cut(rr)}`));
      if(w==='d') st.push(row('c','× 2',`d = 2 × r = ${z.xp?cd(t3(2*rr)):cut(2*rr)}`));
      S((z.xp?X:X/PI)*(w==='d'?2:1),'That is r². Take the square root to find r.');S(Math.sqrt(X)*(w==='d'?2:1),'Divide by π first, then take the square root.');
      S((z.xp?X:X/PI)/2,'r² means r × r, so undo it with a square root, not ÷ 2.');if(w==='d') S(rr,'That is the radius. The diameter is twice the radius.');}
    fin=1;
  }
  if(!txt) return null;
  V=p*PI+c;rnd=!!(p&&!pi)||(fin&&!z.xp);
  if(rnd&&edge(V)) return null;
  if(k==='rd'||fin) pi=false;
  var at=(pi?pf(p,c):rnd?f1(V):t3(V))+' '+unit;
  if(rnd&&k!=='rd') st.push(row('r','round',`${cut(V)} ≈ ${f1(V)} (1 decimal place)`));
  st.push({k:'ci',f:'fin',html:`<span class="wci-row wci-fin"><span class="ws-m">${k==='rd'||fin?(w==='d'||(k==='rd'&&g==='r')?'d':'r'):k==='wh'?'distance':k[k.length-1]==='A'?'area':k==='C'?'C':'perimeter'} = <b class="wci-a">${at}</b></span></span>`});
  if(!pi&&p){S(r1(V*3.14/PI)===r1(V)?NaN:p*3.14+c,'Close. Use the π button on your calculator: 3.14 is not accurate enough here.');S(r1(V*22/7/PI)===r1(V)?NaN:p*22/7+c,'Close. Use the π button on your calculator: 22/7 is not accurate enough here.');}
  var q={k,g:z.g,v,u,r,p,c,V,pi,rnd,unit,text:txt,equation:true,steps:st,answerText:at,slips:sl.filter(x=>x[1]&&isFinite(x[0])&&ab(x[0]-V)>1e-6),
    html:`<span class="wci-q">${fig(s,g,lab,{in:fin?(k==='rC'?'C = ':'A = ')+ex:''})}<span class="wci-qt">${txt}</span></span>`,answerHtml:`<span class="ws-m wci-a">${at}</span>`};
  q.check=x=>check(q,x);
  return q;
}
const no=(kind,feedback)=>({correct:false,kind,feedback});
function clean(s){
  return String(s==null?'':s).toLowerCase().replace(/[−–—]/g,'-').replace(/pi/g,'π').replace(/÷/g,'/').replace(/[≈~]/g,'=')
    .replace(/(^|[^a-z])(sq(uare|\.)? ?)?(cm|mm|km|m|centimetres?|millimetres?|metres?|meters?|units?)(²|\^2|2(?!\d)|\b)(?![a-z])/g,'$1 ').replace(/²/g,'')
    .replace(/^[a-z ]*=/,'').replace(/\s+/g,' ').trim();
}
// a + bπ: "36π", "5π + 10", "10 + 5π", "25π/4", "6.25 π", "π"
function readPi(s){
  s=s.replace(/[\s×*()]/g,'');var t=s.match(/[+-]?[^+-]+/g),p=0,c=0;if(!t||t.join('')!==s) return null;
  for(var x of t){var sg=x[0]==='-'?-1:1,b=x.replace(/^[+-]/,''),pi=(b.match(/π/g)||[]).length;if(pi>1) return null;
    var e=pi?b.replace('π',''):b;if(pi&&(e===''||e[0]==='/')) e='1'+e;var n=L.readNumber(e);if(n.err||/[a-z]/.test(e)) return null;
    if(pi) p+=sg*n.n[0]/n.n[1]; else c+=sg*n.n[0]/n.n[1];}
  return {p,c};
}
function check(q,s0){
  var s=clean(s0);if(!s) return no('parse','Type your answer first.');
  if(s.length>40) return no('parse','That answer is too long. Type just the value.');
  var v,e;
  if(/π/.test(s)){
    e=readPi(s);if(!e) return no('parse','Write an answer with π like 36π or 5π + 10.');
    v=e.p*PI+e.c;
    if(q.pi) return ab(e.p-q.p)<1e-9&&ab(e.c-q.c)<1e-9?{correct:true,feedback:'Correct!'}:no('wrong',diag(q,v));
    if(ab(v-q.V)<1e-9) return no('parse','That is the exact value. The question asks for a decimal: work it out on your calculator and round to 1 decimal place.');
    return no('wrong',diag(q,v));
  }
  if(/^\d*,\d+$/.test(s)) return no('parse','Use a decimal point, not a comma.');
  var n=L.readNumber(s);if(n.err) return no('parse',n.err);
  v=n.n[0]/n.n[1];
  if(q.pi) return ab(v-q.V)<.051?no('parse','The question asks for the answer in terms of π: leave π in, like 36π.'):no('wrong',diag(q,v));
  var dp=(s.match(/\.(\d+)$/)||['',''])[1].length;
  // a correct rounding at the places typed (30.8, 30.85), or more places that still round to the answer (30.84)
  if(q.rnd?dp&&ab(v-q.V)<=.5*Math.pow(10,-dp)+1e-9||dp>1&&ab(r1(v)-r1(q.V))<1e-9&&ab(v-q.V)<.05||!dp&&ab(v-r1(q.V))<1e-9:ab(v-q.V)<1e-9) return {correct:true,feedback:'Correct!'};
  if(q.rnd&&!dp&&ab(v-q.V)<1&&!q.slips.some(x=>ab(v-x[0])<1e-6)) return no('wrong','Nearly: give your answer to 1 decimal place (one digit after the point).');
  return no('wrong',diag(q,v));
}
function diag(q,v){
  for(var x of q.slips) if(ab(v-x[0])<1e-6||ab(r1(v)-r1(x[0]))<1e-9&&ab(v-x[0])<.0501) return x[1];
  if(q.rnd&&ab(v-q.V)<.1) return 'Round to 1 decimal place: look at the second decimal place to decide whether to round up.';
  if(v<0) return 'A length or an area cannot be negative.';
  return `Look again. ${{rd:'The diameter is twice the radius.',C:'C = πd = 2πr.',wh:'One turn rolls out the circumference, πd.',A:'A = πr²: square the radius, then multiply by π.',sA:'Half of πr².',qA:'A quarter of πr².',sP:'Half the circumference plus the diameter.',qP:'A quarter of the circumference plus two radii.',rC:'C = πd, so d = C ÷ π.',rA:'A = πr², so r = √(A ÷ π).'}[q.k]}`;
}
// levels
const W=(w,mk)=>({w,make:mk}),U=r=>r.pick(['cm','cm','m','mm']),G=r=>r()<.5?'r':'d',
  val=(r,g,lo,hi,half)=>g==='r'?(half&&r()<.25?r.int(2*lo,2*hi)/2:r.int(lo,hi)):r.int(2*lo,2*hi);
var levels={
  bronze:{label:'Bronze',templates:[
    W(2,r=>{var g=G(r);return {k:'rd',g,v:g==='r'?r.int(2,30):r.int(2,30)*2,u:U(r)};}),
    W(3,r=>{var g=G(r);return {k:'C',g,v:g==='r'?r.int(2,15):r.int(4,30),u:U(r)};}),
    W(3,r=>({k:'A',g:'r',v:r.int(2,15),u:U(r)}))
  ]},
  silver:{label:'Silver',templates:[
    W(2,r=>({k:'A',g:'d',v:r.int(4,30),u:U(r)})),
    W(1,r=>{var g=G(r);return {k:'C',g,v:val(r,g,2,20,1),u:U(r)};}),
    W(1,r=>({k:'rd',g:'d',v:r.int(3,30)*2+1,u:U(r)})),
    W(2,r=>{var g=G(r);return {k:'sA',g,v:val(r,g,2,15),u:U(r)};}),
    W(2,r=>{var g=G(r);return {k:'sP',g,v:val(r,g,2,15),u:U(r)};}),
    W(1,r=>({k:'qA',g:'r',v:r.int(2,15),u:U(r)})),
    W(1,r=>({k:'qP',g:'r',v:r.int(2,15),u:U(r)}))
  ]},
  gold:{label:'Gold',templates:[
    W(3,r=>{var k=r.pick(['C','A','A','sA','sP','qA','qP']),g=k[0]==='q'?'r':G(r);return {k,g,v:r.int(2,12)*(g==='d'?2:1),u:U(r),pi:1};}),
    W(2,r=>{var isC=r()<.5,rr=r.int(2,isC?20:12);return {k:isC?'rC':'rA',x:isC?2*rr:rr*rr,xp:1,want:r()<.7?'r':'d',u:U(r)};}),
    W(2,r=>{var isC=r()<.5;return {k:isC?'rC':'rA',x:isC?r.int(15,150):r.int(20,600),want:r()<.7?'r':'d',u:U(r)};}),
    W(1,r=>({k:'wh',g:'d',v:r.int(40,80),n:r.int(5,30),w:r.int(0,99),u:'cm'})),
    W(1,r=>({k:r.pick(['sP','qP','A']),g:'r',v:r.int(1,14)+.5,u:U(r)}))
  ]}
};
L.register({
  id:'circles',
  title:'Circles',
  equation:true,
  tip:'Units are optional: <kbd>31.4</kbd> or <kbd>31.4 cm</kbd>. Round to 1 decimal place unless the question says “in terms of π”: then type <kbd>36π</kbd> or <kbd>36pi</kbd>.',
  instruction:{bronze:'The diameter is twice the radius. C = 2πr = πd and A = πr². Use the π button and round to 1 decimal place.',
    silver:'Find the radius first. A semicircle is half a circle and a quarter circle is a quarter; a perimeter adds the straight edges.',
    gold:'Leave π in your answer when asked. To work backwards, undo the formula: d = C ÷ π, r = √(A ÷ π).'},
  levels,util:{fig,readPi},
  make:(z,level)=>z&&make(z,level)
});
})();
