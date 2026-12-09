/* Skill: factors and multiples (Grade 6, branch Number). Bronze factors (in pairs), multiples and primes; silver
 prime factorisation (factor trees) and HCF and LCM with a Venn diagram of prime factors; gold bigger numbers, index
 form, word problems (buses, bells, packs, ribbons) and the missing number from the HCF and LCM. Worked solutions draw
 factor-pair rainbows, multiple hops, factor trees and Venn diagrams; each prime keeps one colour everywhere
 (2 pink, 3 blue, 5 green, 7 orange, 11 purple, 13 teal). Tests: tests/worksheets-factors-and-multiples.test.js */
(()=>{
'use strict';
var L=typeof module!=='undefined'&&module.exports?require('./engine.js'):window.LLWS;
var gcd=L.gcd,MI=L.MINUS;
const lcm=(a,b)=>a/gcd(a,b)*b,isP=n=>{if(n<2) return false;for(var i=2;i*i<=n;i++) if(n%i===0) return false;return true;};
const facs=n=>{var o=[];for(var i=1;i<=n;i++) if(n%i===0) o.push(i);return o;};
const pf=n=>{var o=[];for(var p=2;n>1;p++) while(n%p===0){o.push(p);n/=p;}return o;};
const cnt=l=>l.reduce((m,p)=>(m[p]=(m[p]||0)+1,m),{});
const SU='⁰¹²³⁴⁵⁶⁷⁸⁹',sup=e=>String(e).split('').map(d=>SU[d]).join('');
const pc=p=>'wfm-p'+([2,3,5,7,11,13].indexOf(p)>=0?p:'z');
const P=p=>`<b class="wfm-pr ${pc(p)}">${p}</b>`;
// index form: 2² × 3 × 5 (text) and coloured html
const idxT=l=>{var c=cnt(l);return Object.keys(c).map(p=>p+(c[p]>1?sup(c[p]):'')).join(' × ');};
const idxH=l=>{var c=cnt(l);return Object.keys(c).map(p=>`<span class="wfm-ix ${pc(+p)}">${p}${c[p]>1?`<sup>${c[p]}</sup>`:''}</span>`).join(' × ');};
const prod=l=>l.length?l.map(P).join(' × '):'1';
const row=(c,lab,h,viz)=>({k:'fm',html:`<span class="wfm-row wfm-r${c}"><span class="wfm-chip">${lab}</span><span class="wfm-say">${h}</span></span>`+(viz?`<span class="wfm-viz">${viz}</span>`:'')});
const svg=(w,h,s,cl)=>`<svg class="wfm-svg ${cl}" viewBox="0 0 ${w} ${h}" width="${w}" aria-hidden="true">${s}</svg>`;
const tx=(x,y,t,c)=>`<text x="${x}" y="${y}"${c?` class="${c}"`:''}>${t}</text>`;
// factor tree: split into the two closest factors until every branch ends in a prime (circled in its colour)
function tree(n){
  const bd=n=>{var d=0;for(var i=2;i*i<=n;i++) if(n%i===0) d=i;return d?{n,k:[bd(d),bd(n/d)]}:{n};};
  var t=bd(n),cols=0,dep=0,s='',nodes='';
  (function lay(x,y){x.y=y;dep=Math.max(dep,y);if(x.k){lay(x.k[0],y+1);lay(x.k[1],y+1);x.x=(x.k[0].x+x.k[1].x)/2;} else x.x=cols++;})(t,0);
  (function draw(x){var X=22+x.x*42,Y=18+x.y*46;
    if(x.k) x.k.forEach(c=>{s+=`<line x1="${X}" y1="${Y+9}" x2="${22+c.x*42}" y2="${Y+33}"/>`;draw(c);});
    nodes+=x.k?`<rect x="${X-17}" y="${Y-11}" width="34" height="22" rx="7" class="wfm-tn"/>`+tx(X,Y+5,x.n):`<circle cx="${X}" cy="${Y}" r="13" class="${pc(x.n)}"/>`+tx(X,Y+5,x.n,'wfm-tp');})(t);
  return svg(cols*42+2,dep*46+34,s+nodes,'wfm-tree" data-tree="'+n);
}
// Venn diagram of prime factors: only in a, shared (the middle), only in b
function venn(a,b){
  var A=pf(a),B=pf(b),M=[],la=[],lb=B.slice(),s='';
  A.forEach(p=>{var i=lb.indexOf(p);if(i>=0){M.push(p);lb.splice(i,1);} else la.push(p);});
  s+=`<circle cx="100" cy="86" r="66" class="wfm-va"/><circle cx="176" cy="86" r="66" class="wfm-vb"/>`+tx(58,14,a,'wfm-vl')+tx(218,14,b,'wfm-vl');
  [[la,66],[M,138],[lb,210]].forEach(z=>{var l=z[0],two=l.length>3,r=Math.ceil(l.length/(two?2:1));
    l.forEach((p,i)=>{var x=z[1]+(two?(i%2?13:-13):0),y=86+((two?i>>1:i)-(r-1)/2)*28;s+=`<circle cx="${x}" cy="${y}" r="12" class="${pc(p)}"/>`+tx(x,y+5,p,'wfm-tp');});});
  return {A:la,M,B:lb,svg:svg(276,156,s,'wfm-venn" data-venn="'+la.join('.')+'|'+M.join('.')+'|'+lb.join('.'))};
}
// factor pairs as a rainbow: each pair joined by an arc of its own colour
function rainbow(n){
  var f=facs(n),k=f.length,st=Math.min(36,320/k),H=Math.min(90,st*k/2.2+24),s='';
  f.forEach((v,i)=>{var j=k-1-i,x=16+i*st,c='wfm-c'+(Math.min(i,j)%6);
    if(i<j){var rx=(j-i)*st/2;s+=`<path d="M${x} ${H-16}A${rx} ${Math.min(rx,H-24)} 0 0 1 ${x+2*rx} ${H-16}" class="${c}"/>`;}
    if(i===j) s+=`<circle cx="${x}" cy="${H-21}" r="11" class="${c}"/>`;
    s+=tx(x,H-2,v,'wfm-pn '+c);});
  return svg(Math.round(32+(k-1)*st),H+2,s,'wfm-rain" data-pairs="'+f.filter((v,i)=>i<=k-1-i).map(v=>v+'x'+n/v).join(','));
}
function hops(n,k){
  var s=`<line x1="10" y1="54" x2="${20+k*50}" y2="54" class="wfm-nl"/>`;
  for(var i=0;i<=k;i++){var x=14+i*50;s+=`<line x1="${x}" y1="48" x2="${x}" y2="60" class="wfm-nl"/>`+tx(x,76,i*n,i?'wfm-pn wfm-c'+((i-1)%6):'wfm-pn');
    if(i) s+=`<path d="M${x-50} 46Q${x-25} 8 ${x} 46" class="wfm-c${(i-1)%6}"/>`+tx(x-25,22,'+'+n,'wfm-hl');}
  return svg(28+k*50,82,s,'wfm-hops');
}
const list=a=>a.join(', '),lab=(c,t)=>`<span class="wfm-al">${t}</span>`;
const NM=['Mia','Leo','Ana','Sam','Zoe','Kai','Noor','Ravi','Ella','Tom'];
const WORD={
  bus:(a,b)=>`Two buses leave the bus station together at ${[7,8,9,10][b%4]}:00. One leaves every ${a} minutes and the other every ${b} minutes. When do they next leave together?`,
  bell:(a,b)=>`Two bells ring together. One rings every ${a} seconds and the other every ${b} seconds. After how many seconds do they next ring together?`,
  light:(a,b)=>`A red light flashes every ${a} seconds and a green light every ${b} seconds. They flash together now. How many seconds until they next flash together?`,
  roll:(a,b)=>`Sausages come in packs of ${a} and bread rolls in packs of ${b}. What is the smallest number of sausages you can buy to have exactly one roll for each sausage?`,
  pack:(a,b,w)=>`${NM[w%10]} has ${a} pencils and ${b} rubbers. They are shared into identical packs with nothing left over. What is the greatest number of packs that can be made?`,
  rib:(a,b)=>`Two ribbons are ${a} cm and ${b} cm long. Both are cut into pieces of the same length, as long as possible, with nothing left over. How long is each piece?`,
  tile:(a,b)=>`A floor is ${a} cm by ${b} cm. It is covered with square tiles, as large as possible, with no cutting. What is the side length of each tile?`
};
const UNIT={bell:' seconds',light:' seconds',rib:' cm',tile:' cm'},LCMW=['bus','bell','light','roll'];
function make(z){
  var k=z.k,a=z.a,b=z.b,q={k,a,b},st=[],T,H,A,at='n',al,ans;
  const fin=h=>st.push({k:'fm',html:`<span class="wfm-row wfm-fin"><span class="ws-m">${h}</span></span>`});
  if(k==='fac'){
    var f=facs(a),pr=f.filter(v=>v*v<=a),miss=[];for(var i=2;i*i<=a;i++) if(a%i) miss.push(i);
    if(f.length<4) return null;
    T=`List all the factors of ${a}.`;al='factors:';A=f;at='l';
    st.push(row('a','pairs',`Test 1, 2, 3, … and stop when the pairs meet. ${pr.map((v,i)=>`<span class="wfm-pair wfm-c${i%6}">${v} × ${a/v}</span>`).join(' ')}`+
      (miss.length?` <s class="wfm-no">${miss.join(', ')}</s> <small>${miss.length>1?'do':'does'} not divide ${a}</small>`:''),rainbow(a)));
    ans=f.map((v,i)=>`<span class="wfm-c${Math.min(i,f.length-1-i)%6}">${v}</span>`).join(', ');
    fin(`Factors of ${a}: ${ans}`);
  } else if(k==='mul'){
    var m=[];
    if(z.lo){for(var x=a*Math.ceil(z.lo/a);x<=z.hi;x+=a) if(x>z.lo&&x<z.hi) m.push(x);
      if(m.length<2) return null;
      T=`List the multiples of ${a} between ${z.lo} and ${z.hi}.`;
      st.push(row('a','× table',m.concat(m[m.length-1]+a).map(x=>x<z.hi?`<span class="wfm-pair wfm-c${(x/a)%6}">${a} × ${x/a} = ${x}</span>`:`<s class="wfm-no">${a} × ${x/a} = ${x}</s>`).join(' ')+
        ` <small>${a} × ${m[0]/a-1} = ${m[0]-a} is too small; ${m[m.length-1]+a} is too big</small>`));
    } else {for(var j=1;j<=5;j++) m.push(a*j);T=`Write the first five multiples of ${a}.`;
      st.push(row('a','hops',`Start at ${a} × 1 and keep adding ${a}.`,hops(a,5)));}
    A=m;at='l';al='multiples:';ans=list(m);fin(`${ans}`);
  } else if(k==='pr'){
    var ns=z.ns||[];if(z.lo){ns=[];for(var y=z.lo+1;y<z.hi;y++) ns.push(y);}
    A=ns.filter(isP);at='l';al='primes:';q.ns=ns;
    if(!A.length||A.length===ns.length) return null;
    T=z.lo?`List the prime numbers between ${z.lo} and ${z.hi}.`:`Which of these numbers are prime? ${list(ns)}`;
    st.push(row('a','test',`A prime has exactly two factors: 1 and itself. Test each number.`,`<span class="wfm-sieve">${ns.map(v=>v===1?`<s class="wfm-no">1 <small>one factor</small></s>`:
      isP(v)?`<span class="wfm-yes">${v} <small>1 × ${v}</small></span>`:`<s class="wfm-no">${v} <small>${pf(v)[0]} × ${v/pf(v)[0]}</small></s>`).join('')}</span>`));
    fin(`Prime: ${list(A)}`);ans=list(A);
  } else if(k==='pf'){
    var l=pf(a);if(l.length<3||l.length>7) return null;
    T=`Write ${a} as a product of prime factors.`;al=a+' =';A=l;at='p';
    st.push(row('t','tree',`Split ${a} into a factor pair, then split again until every branch ends in a prime.`,tree(a)),
      row('p','primes',`${a} = ${prod(l)}`),row('i','index form',`Write repeated primes as powers: ${a} = ${idxH(l)}`));
    fin(`${a} = ${idxH(l)}`);ans=idxH(l);
  } else { // hcf lcm idx word rev
    var w=k==='word',rv=k==='rev',isH=z.h,G=gcd(a,b),Lc=lcm(a,b),vn=venn(a,b),want=isH?G:Lc;
    if(a===b||G<2||a%b===0||b%a===0) return null;
    var nm=isH?'HCF':'LCM';al=nm+' =';A=want;q.G=G;q.Lc=Lc;
    if(k==='idx'){T=`A = ${idxT(pf(a))} and B = ${idxT(pf(b))}. Find the ${nm} of A and B.`;H=`<i>A</i> = ${idxH(pf(a))} and <i>B</i> = ${idxH(pf(b))}. Find the ${nm} of <i>A</i> and <i>B</i>.`;}
    else if(w){T=WORD[z.c](a,b,z.w);q.u=UNIT[z.c]||'';al='answer:';if(z.c==='bus'){at='t';q.h0=+T.match(/(\d+):00/)[1];al='time:';}}
    else if(rv){A=b;al='other number =';T=`Two numbers have HCF ${G} and LCM ${Lc}. One is ${a}. Find the other.`;}
    else T=`Find the ${isH?'highest common factor (HCF)':'lowest common multiple (LCM)'} of ${a} and ${b}.`;
    if(w) st.push(row('k','key idea',isH?`Shared out exactly means a common factor of ${a} and ${b}; as large as possible means the <b>highest</b>: the HCF.`:
      `Together again means a common multiple of ${a} and ${b}; the next time means the <b>lowest</b>: the LCM.`));
    if(rv) st.push(row('k','rule',`HCF × LCM = the two numbers multiplied together.`),row('m','×',`${G} × ${Lc} = ${G*Lc}`),row('d','÷',`${G*Lc} ÷ ${a} = ${b}`),
      row('k','check',`The Venn diagram of ${a} and ${b}: HCF = ${prod(vn.M)}${vn.M.length>1?' = '+G:''}, LCM = ${Lc}.`,vn.svg));
    else {
      if(k!=='idx') st.push(row('t','trees',`Write each number as a product of primes.`,`<span class="wfm-trees">${tree(a)}${tree(b)}</span>`),row('p','primes',`${a} = ${prod(pf(a))}<br>${b} = ${prod(pf(b))}`));
      st.push(row('v','Venn',`Put the primes they share in the middle, the rest on their own side.`,vn.svg));
      var hR=row('h','HCF',`HCF = the middle only: ${vn.M.length>1?prod(vn.M)+' = ':''}<b>${G}</b>`),lR=row('l','LCM',`LCM = everything in the diagram: ${prod(vn.A.concat(vn.M,vn.B))} = <b>${Lc}</b>`);
      st.push(isH?hR:lR,Object.assign(isH?lR:hR,{html:(isH?lR:hR).html.replace('wfm-row','wfm-row wfm-other')}));
    }
    if(at==='t'){var mins=q.h0*60+Lc;A=[Math.floor(mins/60)%24,mins%60];ans=A[0]+':'+String(A[1]).padStart(2,'0');fin(`${q.h0}:00 + ${Lc} minutes = ${ans}`);}
    else {ans=A+(q.u||'');fin(w?`${nm} = ${want}, so the answer is ${ans}`:rv?`The other number is ${b}`:`${nm} of ${k==='idx'?'A and B':a+' and '+b} = ${A}`);}
  }
  var aT=at==='l'?list(A):at==='p'?idxT(A):ans;
  Object.assign(q,{answer:A,at,text:T,html:`<span class="ws-m wfm-q">${H||T}${lab(0,al)}</span>`,steps:st,answerText:aT,answerHtml:`<span class="ws-m wfm-a">${ans}</span>`});
  q.check=x=>check(q,x);
  return q;
}
const no=(kind,feedback)=>({correct:false,kind,feedback});
// "2^2 × 3 × 5", "2²·3·5", "2 x 2 x 3 x 5" -> [2,2,3,5]; null when it is not a product
function readProd(s){
  s=s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g,m=>'^'+m.split('').map(c=>SU.indexOf(c)).join('')).replace(/\s*\^\s*/g,'^').trim();
  var t=s.split(/\s*[×x*·.]\s*|\s+/),o=[];
  for(var u of t){var m=u.match(/^(\d+)(?:\^(\d+))?$/);if(!m||+m[2]>20) return null;for(var i=0;i<(m[2]==null?1:+m[2]);i++) o.push(+m[1]);}
  return o;
}
function check(q,s){
  s=String(s==null?'':s).toLowerCase().trim();
  var A=q.answer,t=q.at;
  if(!s) return no('parse','Type your answer first.');
  if(t==='l'){
    var g=(s.match(/\d+/g)||[]).map(Number),G=[...new Set(g)].sort((x,y)=>x-y);
    if(/[-−]\s*\d/.test(s)) return no('parse','Use only positive whole numbers here.');
    if(!G.length) return no('parse','Type the numbers with commas between them, for example 1, 2, 4.');
    if(G.join()===A.join()) return g.length>G.length?no('form','All there, but you wrote a number twice. List each one once.'):{correct:true,feedback:'Correct!'};
    if(g.length>G.length) return no('parse','You wrote a number twice. List each number once.');
    var x=G.filter(v=>A.indexOf(v)<0),m=A.filter(v=>G.indexOf(v)<0),n=q.a;
    if(q.k==='fac'){
      if(G.every(v=>v%n===0)) return no('wrong',`Those are multiples of ${n}. Factors divide into ${n} exactly, like 1 and ${n}.`);
      if(x.length) return no('wrong',`${x[0]} is not a factor of ${n}: ${n} ÷ ${x[0]} is not a whole number.`);
      var p=m[0],pa=n/p;
      return no('wrong',m.indexOf(pa)>=0||p===pa?`You missed a factor pair. Test every number from 1 up to ${Math.floor(Math.sqrt(n))}.`:`${p} is missing: you have ${pa}, and ${pa} × ${p} = ${n}. Factors come in pairs.`);
    }
    if(q.k==='mul'){
      if(G.indexOf(0)>=0) return no('wrong',`Start at ${n} × 1 = ${n}: 0 is not counted here.`);
      if(G.every(v=>n%v===0)) return no('wrong',`Those are factors of ${n}. Multiples are in the ${n} times table: ${n}, ${2*n}, …`);
      if(x.length&&x[0]%n) return no('wrong',`${x[0]} is not in the ${n} times table.`);
      return no('wrong',q.text.includes('between')?`Check the ends: list every multiple of ${n} that is bigger than ${q.text.match(/between (\d+)/)[1]} and smaller than ${q.text.match(/and (\d+)\.$/)[1]}.`:`The first five multiples are ${n} × 1 up to ${n} × 5.`);
    }
    if(G.indexOf(1)>=0) return no('wrong','1 is not prime: a prime has exactly two factors, and 1 has only one.');
    var o=x.find(v=>v>1&&q.ns.indexOf(v)<0);
    if(o) return no('wrong',q.text.includes('between')?`${o} is not between the two numbers in the question.`:`${o} is not one of the numbers in the question.`);
    var c=x.find(v=>v>1&&!isP(v));
    if(c) return no('wrong',`${c} is not prime: ${c} = ${pf(c)[0]} × ${c/pf(c)[0]}.`);
    return no('wrong',m.length?`You missed ${m.length>1?'some primes':'a prime'}: test each number again. Try dividing by 2, 3, 5 and 7.`:'Only list the numbers from the question that are prime.');
  }
  if(t==='p'){
    var l=readProd(s.replace(/^\d+\s*=\s*/,''));
    if(!l) return no('parse','Write the primes with × between them, for example 2 × 2 × 3 or 2^2 × 3.');
    var pr=l.reduce((x,y)=>x*y,1);
    if(l.length===1&&pr===q.a) return no('form','Write it as primes multiplied together, like 2 × 3 × 7.');
    if(l.indexOf(1)>=0) return no('wrong','Leave out 1: it is not a prime number.');
    if(pr!==q.a) return no('wrong',`Your factors multiply to ${pr}, not ${q.a}. Check your factor tree.`);
    var np=l.find(v=>!isP(v));
    if(np) return no('wrong',`${np} is not prime: split it again (${np} = ${pf(np)[0]} × ${np/pf(np)[0]}).`);
    return {correct:true,feedback:'Correct!'};
  }
  if(t==='t'){
    var tm=s.match(/^(\d{1,2})[:.h](\d{2})\s*(am|pm|a\.m\.|p\.m\.)?$/);
    if(!tm) return /^\d+(\s*[a-z]+)?$/.test(s)&&+s.match(/\d+/)[0]===q.Lc?no('form',`That is how many minutes. Now add ${q.Lc} minutes to ${q.h0}:00 and give the time.`):no('parse','Give a time, for example 9:45.');
    var hh=+tm[1]%12,mm=+tm[2];
    if(hh===A[0]%12&&mm===A[1]) return {correct:true,feedback:'Correct!'};
    var dm=(hh*60+mm-q.h0*60+720)%720;
    return no('wrong',dm===q.a*q.b%720&&q.a*q.b!==q.Lc?`That is ${q.a} × ${q.b} minutes later: a common multiple, but not the lowest. Shared primes count only once.`:dm===q.G?'That uses the HCF. Buses meeting again need a common multiple: the LCM.':`Find the LCM of ${q.a} and ${q.b} (the minutes until they meet), then add it to ${q.h0}:00.`);
  }
  var v=/[×x*^²³·]/.test(s.replace(/[a-z]{2,}/g,''))?readProd(s.replace(/[a-z]{2,}|=/g,'').trim()):null,r;
  if(v) v=v.reduce((x,y)=>x*y,1);
  else {r=L.readNumber(s.replace(/[a-z]{2,}|cm\b|s\b/g,' ').replace(/^.*=/,'').trim());if(r.err) return no('parse',r.err);if(r.n[1]>1) return no('wrong','The answer is a whole number.');v=r.n[0];}
  if(v===A) return {correct:true,feedback:'Correct!'};
  var a=q.a,b=q.b,H=q.k!=='rev'&&q.G===A;
  if(q.k==='rev') return no('wrong',v===q.G*q.Lc?`That is HCF × LCM. Now divide it by ${a}.`:v===q.Lc/a?`Use the rule HCF × LCM = the two numbers multiplied: divide ${q.G} × ${q.Lc} by ${a}.`:`Use HCF × LCM = the two numbers multiplied together: ${q.G} × ${q.Lc} ÷ ${a}.`);
  if(H&&v===q.Lc) return no('wrong','That is the LCM. The HCF is the biggest number that divides into both: multiply only the primes in the middle of the Venn diagram.');
  if(!H&&v===q.G) return no('wrong','That is the HCF. The LCM is the smallest number both divide into: multiply every prime in the Venn diagram.');
  if(!H&&v===a*b) return no('wrong',`${a} × ${b} is a common multiple, but not the lowest: the shared primes count only once.`);
  if(H&&v>0&&a%v===0&&b%v===0) return no('wrong',`${v} is a common factor, but not the highest. Multiply all the shared primes.`);
  if(!H&&v>0&&v%a===0&&v%b===0) return no('wrong',`${v} is a common multiple, but not the lowest one.`);
  if(H&&v>Math.min(a,b)) return no('wrong',`The HCF cannot be bigger than ${Math.min(a,b)}: it has to divide into both numbers.`);
  if(H&&v>0&&(a%v||b%v)) return no('wrong',`${v} does not divide into ${a%v?a:b}. Find the primes ${a} and ${b} share.`);
  return no('wrong',`Not quite. Write both numbers as products of primes and use a Venn diagram: the ${H?'HCF is the middle':'LCM is everything'}.`);
}
// levels
const T=(w,make)=>({w,make});
const pair=(r,lo,hi,mx)=>{for(;;){var h=r.int(lo,hi),m=r.int(2,9),n=r.int(2,9);if(m!==n&&gcd(m,n)===1&&h*Math.max(m,n)<=mx) return [h*m,h*n];}};
const POW=r=>{var o=1;[2,3,5,7].forEach(p=>{var e=r.int(0,p<4?3:1);for(var i=0;i<e;i++) o*=p;});return o;};
var levels={
  bronze:{label:'Bronze',templates:[
    T(4,r=>({k:'fac',a:r()<0.5?r.pick([12,18,20,24,30,36,40,48,60,72,84,90,96,100]):r.int(12,100)})),
    T(2,r=>({k:'mul',a:r.int(3,20)})),
    T(1,r=>{var a=r.int(3,9),lo=r.int(2,9)*5;return {k:'mul',a,lo,hi:lo+r.pick([20,25,30])};}),
    T(2,r=>{var s=new Set(),k=r.int(2,3);while(s.size<k) s.add(r.pick([2,3,5,7,11,13,17,19,23,29,31,37,41,43,47,53,59]));while(s.size<5) s.add(r.pick([1,9,15,21,25,27,33,35,39,49,51,57,r.int(2,30)*2]));return {k:'pr',ns:[...s].sort((x,y)=>x-y)};}),
    T(1,r=>{var lo=r.int(1,8)*10;return {k:'pr',lo,hi:lo+r.pick([10,20])};})
  ]},
  silver:{label:'Silver',templates:[
    T(4,r=>({k:'pf',a:r.int(24,150)})),
    T(3,r=>{var p=pair(r,2,12,100);return {k:'hcf',a:p[0],b:p[1],h:1};}),
    T(3,r=>{var p=pair(r,2,6,30);return {k:'lcm',a:p[0],b:p[1]};})
  ]},
  gold:{label:'Gold',templates:[
    T(1,r=>({k:'pf',a:r.int(100,500)})),
    T(2,r=>{var h=r()<0.5,p=pair(r,h?6:2,h?30:8,h?200:60);return {k:'hcf',a:p[0],b:p[1],h};}),
    T(1,r=>({k:'idx',a:POW(r),b:POW(r),h:r()<0.5})),
    T(3,r=>{var h=r()<0.45,c=h?r.pick(['pack','rib','tile']):r.pick(LCMW),p=h?pair(r,4,15,120):pair(r,2,6,24);return {k:'word',a:p[0],b:p[1],h,c,w:r.int(0,9)};}),
    T(2,r=>{var p=pair(r,2,12,90);return {k:'rev',a:p[0],b:p[1]};})
  ]}
};
L.register({
  id:'factors-and-multiples',
  title:'Factors, multiples and primes',
  equation:true,
  tip:'Lists with commas, like <kbd>1, 2, 3, 6</kbd>; products like <kbd>2^2 x 3 x 5</kbd> or <kbd>2 x 2 x 3 x 5</kbd>; times like <kbd>9:36</kbd>.',
  instruction:{bronze:'Separate the numbers with commas.',
    silver:'Use a factor tree for each product of primes, and a Venn diagram of prime factors for the HCF and LCM.',
    gold:'Answer each question. Decide first: is it a common factor (HCF) or a common multiple (LCM)?'},
  levels,util:{facs,pf,venn,readProd,idxT},
  make:(z)=>{if(!z) return null;var q=make(z);if(!q||q.k==='idx'&&(Math.max(q.a,q.b)>2000||q.Lc>5000||pf(q.a).length<3||pf(q.b).length<3)) return null;return q;}
});
})();
