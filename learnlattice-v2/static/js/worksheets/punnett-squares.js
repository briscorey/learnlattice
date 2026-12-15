/* Skill (Science, Biology, Grades 8–10): genetics and Punnett squares. Bronze: genotype and phenotype, dominant and
 recessive, homozygous and heterozygous, completing a monohybrid Punnett square drawn on the sheet. Silver:
 probabilities (fraction or percentage), phenotype and genotype ratios, expected numbers out of n offspring, parent
 genotypes from offspring counts. Gold: sex determination (XX/XY), sex-linked inheritance (fruit fly eye colour, red-green
 colour vision), codominance (roan cattle, ABO blood groups), test crosses and pedigree charts drawn as SVG.
 Every trait is a real single-gene trait (pea seeds and stems, tomato fruit, fruit fly wings, guinea pig, rabbit and
 cat coats); no complex human trait is treated as one gene. Answers come from the Punnett square built here: the
 four boxes are counted, nothing is typed in by hand. Tests: tests/worksheets-punnett-squares.test.js */
(()=>{
'use strict';
var L=typeof module!=='undefined'&&module.exports?require('./engine.js'):window.LLWS;
const gcd=(a,b)=>{while(b)[a,b]=[b,a%b];return a;};
const FR=(n,d)=>{var g=gcd(n,d)||1;return [n/g,d/g];};
const fT=f=>f[1]===1?String(f[0]):f[0]+'/'+f[1],pT=f=>f[0]*100/f[1]+'%';
const cap=s=>s[0].toUpperCase()+s.slice(1),an=s=>(/^[aeiou]/.test(s)?'an ':'a ')+s;
const sp=(c,t)=>`<span class="wpq-${c}">${t}</span>`;
const row=(c,lab,h)=>({k:'pq',html:`<span class="wpq-row wpq-r${c}"><span class="wpq-chip">${lab}</span><span class="ws-m wpq-line">${h}</span></span>`});
const vis=h=>({k:'pq',html:`<span class="wpq-row wpq-vis">${h}</span>`});
const fin=t=>({k:'pq',html:`<span class="wpq-row wpq-fin"><span class="ws-m">${t}</span></span>`});
// ── alleles and genes. An allele: base letter b and an optional superscript s (Xᴿ, Iᴬ, Cᵂ) ──
const A_=(b,s,c)=>({b,s:s||'',c,t:b+(s?'^'+s:''),y:b+(s||''),h:`<span class="wpq-a wpq-${c}">${b}${s?'<sup>'+s+'</sup>':''}</span>`});
const srt=(G,g)=>g.slice().sort((a,b)=>G.A.indexOf(a)-G.A.indexOf(b));
const gH=g=>`<span class="wpq-g">${g.map(a=>a.h).join('')}</span>`,gT=g=>g.map(a=>a.t).join('');
const same=(g,h)=>g.length===h.length&&g.every((a,i)=>a===h[i]);
function simple(Lt){var G={k:'s',A:[A_(Lt,'','d'),A_(Lt.toLowerCase(),'','r')]};G.ph=g=>g[0].c==='d'?0:1;return G;}
function xl(b){var G={k:'x',A:[A_('X',b,'d'),A_('X',b.toLowerCase(),'r'),A_('Y','','y')]};
  G.male=g=>g[1].c==='y';G.ph=g=>g[0].c==='d'?0:1;G.car=g=>!G.male(g)&&g[0].c==='d'&&g[1].c==='r';return G;}
const SEX={k:'sex',A:[A_('X','','x'),A_('Y','','y')],ph:g=>g[1].b==='Y'?1:0};
const COW={k:'c',A:[A_('C','R','cr'),A_('C','W','cw')],ph:g=>g[0].s==='W'?2:g[1].s==='W'?1:0,N:['red','roan','white']};
const ABO={k:'b',A:[A_('I','A','ia'),A_('I','B','ib'),A_('i','','io')],N:['A','B','AB','O']};
ABO.ph=g=>{var a=g.some(x=>x.s==='A'),b=g.some(x=>x.s==='B');return a&&b?2:a?0:b?1:3;};
const GS=G=>{var o=[];for(var i=0;i<G.A.length;i++)for(var j=i;j<G.A.length;j++)o.push([G.A[i],G.A[j]]);return o;};
// the Punnett square: parent 1's gametes across the top, parent 2's down the side
const cross=(G,g1,g2)=>g2.map(b=>g1.map(a=>srt(G,[a,b])));
const cells=(G,g1,g2)=>[].concat(...cross(G,g1,g2));
function grid(G,g1,g2,full,mk){
  var c=cross(G,g1,g2),h='',lab='Punnett square for '+gT(g1)+' × '+gT(g2)+(full?': '+[].concat(...c).map(gT).join(', '):'');
  h+=`<span class="wpq-k">×</span>`+g1.map(a=>`<span class="wpq-h1">${a.h}</span>`).join('');
  for(var r=0;r<2;r++){h+=`<span class="wpq-h2">${g2[r].h}</span>`;
    for(var q=0;q<2;q++){var on=mk&&mk[0]===r&&mk[1]===q;
      h+=`<span class="wpq-c${full?' wpq-p'+G.k+G.ph(c[r][q]):''}${on?' wpq-on':''}">${full?gH(c[r][q]):on?'?':''}</span>`;}}
  return `<span class="wpq-sq" role="img" aria-label="${lab.replace(/\^/g,'')}">${h}</span>`;
}
// ── traits: organism, its plural, letter, dominant and recessive phenotype, offspring, counted forms, "will …" forms ──
const T=[
  {o:'pea plant',L:'R',d:'round seeds',r:'wrinkled seeds',n:'seeds',c:['round seeds','wrinkled seeds'],w:['be round','be wrinkled'],k:[/round/,/wrinkl/],big:1},
  {o:'pea plant',L:'Y',d:'yellow seeds',r:'green seeds',n:'seeds',c:['yellow seeds','green seeds'],w:['be yellow','be green'],k:[/yellow/,/green/],big:1},
  {o:'pea plant',L:'T',d:'tall stems',r:'short stems',n:'plants',c:['tall plants','short plants'],w:['be tall','be short'],k:[/tall/,/short|dwarf/],big:1},
  {o:'tomato plant',L:'R',d:'red fruit',r:'yellow fruit',n:'plants',c:['plants with red fruit','plants with yellow fruit'],w:['have red fruit','have yellow fruit'],k:[/red/,/yellow/],big:1},
  {o:'fruit fly',p:'fruit flies',L:'N',d:'normal wings',r:'vestigial wings',n:'flies',c:['flies with normal wings','flies with vestigial wings'],w:['have normal wings','have vestigial wings'],k:[/normal/,/vestig/],big:1},
  {o:'guinea pig',L:'H',d:'short hair',r:'long hair',n:'pups',c:['short-haired pups','long-haired pups'],w:['have short hair','have long hair'],k:[/short/,/long/]},
  {o:'guinea pig',L:'B',d:'black fur',r:'brown fur',n:'pups',c:['black pups','brown pups'],w:['have black fur','have brown fur'],k:[/black/,/brown/]},
  {o:'rabbit',L:'F',d:'coloured fur',r:'albino fur',n:'young rabbits',c:['coloured young rabbits','albino young rabbits'],w:['have coloured fur','be albino'],k:[/colou?r|full/,/albino|white/]},
  {o:'cat',L:'H',d:'short hair',r:'long hair',n:'kittens',c:['short-haired kittens','long-haired kittens'],w:['have short hair','have long hair'],k:[/short/,/long/]}
];
const pl=t=>t.p||t.o+'s';
const intro=(t,G)=>`In ${pl(t)}, the allele for ${t.d} (${G.A[0].h}) is dominant to the allele for ${t.r} (${G.A[1].h}). `;
const phen=(t,x)=>x?t.r:t.d;
// a parent in words (silver)
const desc=(t,i)=>[`${an(t.o)} that is homozygous for ${t.d}`,`a heterozygous ${t.o} with ${t.d}`,`${an(t.o)} with ${t.r}`][i];
// ── the probability, ratio and count lines every cross question ends with ──
const FORMS={frac:'a fraction',pct:'a percentage'};
function probFin(st,k,n,f){var p=FR(k,n);st.push(fin(`probability = ${k}/${n}${p[1]!==n?' = '+fT(p):''} = ${pT(p)} (${p[0]} in ${p[1]})`));return p;}
function make(z){
  var k=z.k,t=T[z.t],G,h='',st=[],d='',q={k},at,A,acc,tip,x=z;
  const ask=f=>` Give your answer as ${FORMS[f]}.`;
  const setP=(p,f)=>{at='p';A=p;q.f=f;};
  if(t) G=simple(t.L);
  const GT=G&&[[G.A[0],G.A[0]],[G.A[0],G.A[1]],[G.A[1],G.A[1]]];
  const gametes=(g1,g2)=>row('m','gametes',`${gH(g1)} gives ${g1[0].h} or ${g1[1].h}; ${gH(g2)} gives ${g2[0].h} or ${g2[1].h}`);
  const sq=(g1,g2,mk)=>vis(grid(G,g1,g2,1,mk));
  const count=(lab,n,of)=>row('c','count',`${lab}: ${n} of the ${of} boxes`);
  if(k==='zyg'||k==='phen'||k==='wgeno'||k==='recg'||k==='two'){
    var g=GT[x.g];h=intro(t,G);
    if(k==='zyg'){h+=`${cap(an(t.o))} has the genotype ${gH(g)}. Is it homozygous or heterozygous?`;at='w';A=x.g===1?'heterozygous':'homozygous';
      acc=x.g===1?/^hetero(zygous)?$/:new RegExp('^homo(zygous)?( '+(x.g?'recessive':'dominant')+')?$');
      tip=x.g===1?'The two alleles are different, so it is heterozygous (hetero = different).':'The two alleles are the same, so it is homozygous (homo = same).';
      st.push(row('a','alleles',`${gH(g)}: ${x.g===1?'two different alleles':'two copies of the same allele'}`),fin(`${A}${x.g===1?'':x.g?' recessive':' dominant'}`));}
    else if(k==='phen'){h+=`What is the phenotype of ${an(t.o)} with the genotype ${gH(g)}?`;at='w';A=phen(t,x.g>>1);acc=t.k[x.g>>1];q.no=t.k[1-(x.g>>1)];
      tip=x.g<2?`${gH(g)} has a dominant allele ${G.A[0].h}, so the dominant phenotype shows.`:`Only two recessive alleles give the recessive phenotype.`;
      st.push(row('a','alleles',x.g<2?`${gH(g)} has at least one dominant allele, ${G.A[0].h}`:`${gH(g)} has two recessive alleles`),fin(A));}
    else if(k==='wgeno'){var w=['homozygous dominant','heterozygous','homozygous recessive'][x.g];h+=`Write the genotype of ${an(t.o)} that is ${w}.`;at='g';A=g;
      st.push(row('a',w.split(' ')[0],w==='heterozygous'?'one of each allele':'two copies of the '+w.split(' ')[1]+' allele'),fin(gH(g)));}
    else if(k==='recg'){h+=`${cap(an(t.o))} has ${t.r}. What is its genotype?`;at='g';A=GT[2];
      st.push(row('a','recessive',`${t.r} is the recessive phenotype: it only shows with two recessive alleles`),fin(gH(A)));}
    else{h+=`${cap(an(t.o))} has ${t.d}. Write both of its possible genotypes.`;at='gs';A=[GT[0],GT[1]];
      st.push(row('a','dominant',`one dominant allele is enough: ${gH(GT[0])} and ${gH(GT[1])} both have ${t.d}`),fin(`${gH(GT[0])} and ${gH(GT[1])}`));}
  } else if(k==='domp'){
    var hz=GT[1];h=`${cap(an(t.o))} with the genotype ${gH(hz)} has ${t.d}. Which phenotype is dominant: ${t.d} or ${t.r}?`;at='w';A=t.d;acc=t.k[0];q.no=t.k[1];
    st.push(row('a','alleles',`${gH(hz)} has one allele of each; the phenotype that shows is the dominant one`),fin(t.d));
  } else if(k==='cell'||k==='list'){
    var g1=GT[x.a],g2=GT[x.b],cs=cross(G,g1,g2);h=intro(t,G)+`${cap(an(t.o))} with genotype ${gH(g1)} is crossed with ${an(t.o)} with genotype ${gH(g2)}. Complete the Punnett square. `;
    st.push(gametes(g1,g2));
    if(k==='cell'){h+='What genotype goes in the box marked ?';d=grid(G,g1,g2,0,x.m);at='g';A=cs[x.m[0]][x.m[1]];
      st.push(sq(g1,g2,x.m),row('c','the ? box',`${g1[x.m[1]].h} from the top + ${g2[x.m[0]].h} from the side = ${gH(A)}`),fin(gH(A)));}
    else{h+='Which genotypes can the offspring have?';d=grid(G,g1,g2,0);at='gs';A=uniq(G,[].concat(...cs));
      st.push(sq(g1,g2),fin(A.map(gH).join(', ')));}
  } else if(k==='prob'||k==='num'||k==='ratio'){
    g1=GT[x.a];g2=GT[x.b];var cl=cells(G,g1,g2);
    h=intro(t,G)+(x.w?`${cap(desc(t,x.a))} is crossed with ${desc(t,x.b)}. `:`${cap(an(t.o))} with genotype ${gH(g1)} is crossed with ${an(t.o)} with genotype ${gH(g2)}. `);
    if(x.w) st.push(row('a','genotypes',`${desc(t,x.a).replace(/^an? /,'')}: ${gH(g1)}; ${desc(t,x.b).replace(/^an? /,'')}: ${gH(g2)}`));
    st.push(gametes(g1,g2),sq(g1,g2));
    if(k==='ratio'){
      if(x.gr){var gs=uniq(G,cl);h+=`What is the expected ratio of the genotypes ${gs.map(gH).join(' : ')}?`;A=gs.map(g=>cl.filter(c=>same(c,g)).length);q.gr=1;
        st.push(row('c','count',gs.map((g,i)=>`${gH(g)}: ${A[i]}`).join(', ')));q.lab=gs.map(gT);}
      else{h+=`What is the expected ratio of ${t.c[0]} to ${t.c[1]}?`;A=[0,1].map(v=>cl.filter(c=>G.ph(c)===v).length);
        st.push(row('c','count',`${t.d}: ${A[0]}, ${t.r}: ${A[1]}`));q.lab=t.c;}
      var gg=A.reduce(gcd);A=A.map(v=>v/gg);at='r';st.push(fin(`ratio = ${A.join(' : ')}`));
    } else {
      var ev=x.e,n=ev.g!=null?cl.filter(c=>same(c,GT[ev.g])).length:cl.filter(c=>G.ph(c)===ev.p).length,lab=ev.g!=null?gH(GT[ev.g]):`${phen(t,ev.p)} (${ev.p?gH(GT[2]):gH(GT[0])+' or '+gH(GT[1])})`;
      if(!n||n===4) return null;
      st.push(count(lab,n,4));
      var what=ev.g!=null?`one of the ${t.n} has the genotype ${gH(GT[ev.g])}`:`one of the ${t.n} will ${t.w[ev.p]}`;
      if(k==='prob'){h+=`What is the probability that ${what}?`+ask(x.f);setP(probFin(st,n,4),x.f);}
      else{if(x.N%4) return null;h+=`The cross produces ${x.N} ${t.n}. How many of the ${t.n} would you expect to ${ev.g!=null?'have the genotype '+gH(GT[ev.g]):t.w[ev.p]}?`;
        at='n';A=x.N*n/4;q.N=x.N;q.pr=[n,4];st.push(row('w','multiply',`${n}/4 of ${x.N} = ${x.N} × ${n} ÷ 4 = ${A}`),fin(`${A} ${t.n}`));}
    }
  } else if(k==='par'||k==='test'){
    // parent genotypes from offspring counts: 3 : 1 needs Rr × Rr, 1 : 1 needs Rr × rr, all dominant from a recessive partner needs RR × rr
    var D=x.D,R=x.R,out=R?`${D} ${t.c[0]} and ${R} ${t.c[1]}`:`${D} ${t.c[0]} and no ${t.c[1]}`;
    if(x.v==='oth'){h=intro(t,G)+`To find out whether ${an(t.o)} with ${t.d} is ${gH(GT[0])} or ${gH(GT[1])}, a test cross is done. What genotype must the other parent have?`;at='g';A=GT[2];
      st.push(row('a','test cross',`cross it with the homozygous recessive, ${t.r}: its gametes all carry ${G.A[1].h}, so every offspring shows which allele came from the unknown parent`),fin(gH(A)));}
    else if(x.v==='half'){h=intro(t,G)+`In a test cross, ${an(t.o)} with ${t.d} is crossed with ${an(t.o)} with ${t.r}. If the parent with ${t.d} is heterozygous, what is the probability that one of the ${t.n} will ${t.w[1]}?`+ask(x.f);
      st.push(row('a','genotypes',`${gH(GT[1])} × ${gH(GT[2])}`),gametes(GT[1],GT[2]),sq(GT[1],GT[2]),count(`${t.r} (${gH(GT[2])})`,2,4));setP(probFin(st,2,4),x.f);}
    else if(k==='par'){var r31=x.r===31;
      h=intro(t,G)+(r31?`Two ${pl(t)} with ${t.d} are crossed.`:`${cap(an(t.o))} with ${t.d} is crossed with ${an(t.o)} with ${t.r}.`)+` They produce ${out}. What are the most likely genotypes of the two parents?`;
      at='pair';A=r31?[GT[1],GT[1]]:[GT[1],GT[2]];
      st.push(row('c','ratio',`${D} : ${R} is about ${r31?'3 : 1':'1 : 1'}`),row('a','reason',r31?`both parents show ${t.d}, but some offspring have ${t.r} (${gH(GT[2])}): each parent must carry ${G.A[1].h}`:`the ${t.r} parent is ${gH(GT[2])}; offspring with ${t.r} got ${G.A[1].h} from the other parent too`),
        sq(A[0],A[1]),fin(`${gH(A[0])} and ${gH(A[1])}`));}
    else{h=intro(t,G)+`${cap(an(t.o))} with ${t.d} has an unknown genotype. In a test cross, it is crossed with ${an(t.o)} with ${t.r}. They produce ${out}. What is the genotype of the parent with ${t.d}?`;
      at='g';A=R?GT[1]:GT[0];
      st.push(row('a','reason',R?`some offspring have ${t.r} (${gH(GT[2])}), so the unknown parent passed on ${G.A[1].h}: it is heterozygous`:`no offspring have ${t.r}: with ${D} offspring, the unknown parent almost certainly has no ${G.A[1].h} allele`),sq(A,GT[2]),fin(gH(A)));}
  } else if(k==='sex'){
    G=SEX;var XX=[G.A[0],G.A[0]],XY=[G.A[0],G.A[1]],girl=x.b===0;
    if(x.v===0){h=`A mother has the sex chromosomes ${gH(XX)} and a father has ${gH(XY)}. Use a Punnett square: what is the probability that their baby is a ${girl?'girl':'boy'}?`+ask(x.f);
      st.push(row('m','gametes',`eggs all carry ${G.A[0].h}; sperm carry ${G.A[0].h} or ${G.A[1].h}`),vis(grid(G,XX,XY,1)),count(girl?`girls (${gH(XX)})`:`boys (${gH(XY)})`,2,4));setP(probFin(st,2,4),x.f);}
    else if(x.v===1){h=`A couple already have ${['two','three','four'][x.n]} ${x.s?'daughters':'sons'}. What is the probability that their next baby is a ${girl?'girl':'boy'}?`+ask(x.f);
      st.push(row('a','new baby','each baby is a new cross: the earlier babies do not change the gametes'),vis(grid(G,XX,XY,1)),count(girl?'girls':'boys',2,4));setP(probFin(st,2,4),x.f);}
    else if(x.v===2){var eg=x.s;h=`What percentage of ${eg?"a woman's egg cells":"a man's sperm cells"} carry ${eg?'an X':girl?'an X':'a Y'} chromosome?`;
      var p=eg?[1,1]:[1,2];st.push(row('m','meiosis',eg?`${gH(XX)}: every egg gets one ${G.A[0].h}`:`${gH(XY)}: half the sperm get ${G.A[0].h} and half get ${G.A[1].h}`),fin(pT(p)));setP(p,'pct');}
    else{h='Which gamete decides whether a baby is a boy or a girl: the egg cell or the sperm cell?';at='w';A='the sperm cell';acc=/sperm|father|male|dad/;q.no=/egg|mother|female|mum|mom/;
      st.push(row('m','gametes',`every egg carries ${G.A[0].h}; a sperm carries ${G.A[0].h} (girl) or ${G.A[1].h} (boy)`),fin('the sperm cell'));}
  } else if(k==='sl'||k==='slg'){
    var fly=!x.s,b=fly?'R':'B';G=xl(b);var F_=[[G.A[0],G.A[0]],[G.A[0],G.A[1]],[G.A[1],G.A[1]]],M_=[[G.A[0],G.A[2]],[G.A[1],G.A[2]]];
    var tr=fly?['red eyes','white eyes']:['typical colour vision','red-green colour vision deficiency'];
    h=fly?`In fruit flies, the allele for red eyes (${G.A[0].h}) is dominant to the allele for white eyes (${G.A[1].h}). The gene is on the X chromosome. `:
      `The allele for red-green colour vision deficiency (${G.A[1].h}) is recessive to the allele for typical colour vision (${G.A[0].h}), and the gene is on the X chromosome. `;
    if(k==='slg'){var wh=x.e;A=wh===0?M_[1]:wh===1?F_[1]:wh===2?F_[2]:M_[0];at='g';
      var who=fly?[`a male with white eyes`,`a female that carries the white-eye allele but has red eyes`,`a female with white eyes`,`a male with red eyes`][wh]:[`a man with red-green colour vision deficiency`,`a woman who is a carrier`,`a woman with red-green colour vision deficiency`,`a man with typical colour vision`][wh];
      h+=`What is the genotype of ${who}?`;
      st.push(row('a',wh%3?'female':'male',wh===0||wh===3?`a male has one X and a Y: the one X allele decides the phenotype`:wh===1?'a carrier has one of each allele: the dominant one shows':'two recessive alleles are needed for a female to show it'),fin(gH(A)));}
    else{g1=F_[x.m];g2=M_[x.fa];cl=cells(G,g1,g2);
      var ms=cl.filter(G.male),fs=cl.filter(c=>!G.male(c)),e=x.e,num,den,qq;
      if(e==='son'){num=ms.filter(G.ph).length;den=ms.length;qq=fly?'a male offspring has white eyes':'a son has red-green colour vision deficiency';}
      else if(e==='dau'){num=fs.filter(G.ph).length;den=fs.length;qq=fly?'a female offspring has white eyes':'a daughter has red-green colour vision deficiency';}
      else if(e==='car'){num=fs.filter(G.car).length;den=fs.length;qq=fly?'a female offspring is a carrier (red eyes, but carrying the white-eye allele)':'a daughter is a carrier';}
      else{num=ms.filter(G.ph).length;den=4;qq=fly?'an offspring is a male with white eyes':'their child is a son with red-green colour vision deficiency';}
      if(!num||num===den) return null;
      h+=(fly?`A female with genotype ${gH(g1)} is crossed with a male with genotype ${gH(g2)}. `:`A woman with genotype ${gH(g1)} and a man with genotype ${gH(g2)} have a child. `)+`What is the probability that ${qq}?`+ask(x.f);
      st.push(row('m','gametes',`${fly?'female':'mother'} ${gH(g1)} gives ${g1[0].h} or ${g1[1].h}; ${fly?'male':'father'} ${gH(g2)} gives ${g2[0].h} or ${g2[1].h}`),vis(grid(G,g1,g2,1)),
        row('c','count',den===4?`males with ${tr[1]}: ${num} of the 4 boxes`:`${e==='son'?'males (with Y)':'females (XX)'}: ${den} boxes; ${e==='car'?'carriers':'with '+tr[1]}: ${num}`));
      setP(probFin(st,num,den),x.f);}
  } else if(k==='cod'){
    G=COW;var gc=GS(G),CI=`In shorthorn cattle, the alleles for red coat (${G.A[0].h}) and white coat (${G.A[1].h}) are codominant: cattle with ${gH(gc[1])} have a roan coat, a mix of red and white hairs. `;
    if(x.v==='ph'){g=gc[x.a];h=CI+`What is the phenotype of a calf with genotype ${gH(g)}?`;at='w';A=G.N[G.ph(g)];acc=new RegExp(A);q.no=new RegExp(G.N.filter(s=>s!==A).join('|'));
      st.push(row('a','alleles',G.ph(g)===1?'one of each allele: both show, so red and white hairs':'two of the same allele'),fin(A));}
    else{g1=gc[x.a];g2=gc[x.b];cl=cells(G,g1,g2);h=CI+`A ${G.N[x.a]} cow is bred with a ${G.N[x.b]} bull. `;
      st.push(row('a','genotypes',`${G.N[x.a]}: ${gH(g1)}; ${G.N[x.b]}: ${gH(g2)}`),gametes(g1,g2),vis(grid(G,g1,g2,1)));
      var cn=[0,1,2].map(v=>cl.filter(c=>G.ph(c)===v).length),ks=[0,1,2].filter(v=>cn[v]);
      if(x.v==='rat'){if(ks.length<2) return null;h+=`What is the expected ratio of ${ks.map(v=>G.N[v]).join(' : ')} calves?`;A=ks.map(v=>cn[v]);var g0=A.reduce(gcd);A=A.map(v=>v/g0);at='r';q.lab=ks.map(v=>G.N[v]);
        st.push(row('c','count',ks.map(v=>G.N[v]+': '+cn[v]).join(', ')),fin(`ratio = ${A.join(' : ')}`));}
      else{var pv=x.p,c1=cn[pv];if(!c1||c1===4) return null;st.push(count(G.N[pv],c1,4));
        if(x.v==='p'){h+=`What is the probability that a calf is ${G.N[pv]}?`+ask(x.f);setP(probFin(st,c1,4),x.f);}
        else{if(x.N%4) return null;h+=`Over several years they have ${x.N} calves. How many would you expect to be ${G.N[pv]}?`;at='n';A=x.N*c1/4;q.N=x.N;q.pr=[c1,4];
          st.push(row('w','multiply',`${c1}/4 of ${x.N} = ${x.N} × ${c1} ÷ 4 = ${A}`),fin(`${A} calves`));}}}
  } else if(k==='abo'){
    G=ABO;var ga=GS(G),AI=`The ABO blood groups are controlled by one gene with three alleles: ${G.A[0].h} and ${G.A[1].h} are codominant, and ${G.A[2].h} is recessive to both. `;
    if(x.v==='ph'){g=ga[x.a];h=AI+`What blood group does a person with genotype ${gH(g)} have?`;at='bg';A=[G.N[G.ph(g)]];
      st.push(row('a','alleles',G.ph(g)===2?'both codominant alleles show':G.ph(g)===3?'two recessive alleles':'the recessive allele is hidden'),fin('group '+A[0]));}
    else{g1=ga[x.a];g2=ga[x.b];cl=cells(G,g1,g2);h=AI+`A parent with genotype ${gH(g1)} and a parent with genotype ${gH(g2)} have a child. `;
      st.push(gametes(g1,g2),vis(grid(G,g1,g2,1)));var bn=[0,1,2,3].map(v=>cl.filter(c=>G.ph(c)===v).length);
      st.push(row('c','groups',[0,1,2,3].filter(v=>bn[v]).map(v=>`${G.N[v]}: ${bn[v]}`).join(', ')));
      if(x.v==='grp'){h+='Which blood groups could the child have?';at='bg';A=[0,1,2,3].filter(v=>bn[v]).map(v=>G.N[v]);st.push(fin(A.join(', ')));}
      else{var c2=bn[x.p];if(!c2||c2===4) return null;h+=`What is the probability that the child has blood group ${G.N[x.p]}?`+ask(x.f);setP(probFin(st,c2,4),x.f);}}
  } else if(k==='ped'){
    // a two-generation pedigree: 1 (male) and 2 (female) are the parents of 3, 4, …; shaded = the recessive phenotype
    var P=x.P,af=P.filter(i=>i.a).map(i=>i.n),tA=!P[0].a&&!P[1].a;
    d=pedSvg(t,P);
    var sr=`<span class="wpq-sr"> (Pedigree: 1 is a male parent and 2 is a female parent. Their offspring are ${P.slice(2).map(i=>i.n+' '+(i.s?'female':'male')).join(', ')}. With ${t.r}: ${af.join(', ')}.)</span>`;
    var nx=n=>'individual '+n;
    h=(x.v==='dr'?'':intro(t,G))+`The pedigree shows a family of ${pl(t)}. Shaded symbols have ${t.r}.${sr} `;
    if(x.v==='dr'){h+=`Is ${t.r} caused by a dominant or a recessive allele?`;at='w';A='recessive';acc=/^recessive$/;q.no=/dominant/;
      var ch=P.find(i=>i.n>2&&i.a);st.push(row('a','clue',`1 and 2 do not have ${t.r}, but their offspring ${ch.n} does`),row('a','reason',`the allele was hidden in both parents, so it is recessive`),fin('recessive'));}
    else if(x.v==='ag'){h+=`What is the genotype of ${nx(x.i)}?`;at='g';A=GT[2];st.push(row('a','shaded',`${nx(x.i)} has ${t.r}, the recessive phenotype: two recessive alleles`),fin(gH(A)));}
    else if(x.v==='pg'||x.v==='ug'){h+=`What is the genotype of ${nx(x.i)}?`;at='g';A=GT[1];
      var par=x.i<3,ca=P.find(i=>i.n>2&&i.a);
      st.push(row('a','not shaded',`${nx(x.i)} has ${t.d}, so it has at least one ${G.A[0].h}`),
        row('a','clue',par?`its offspring ${ca.n} has ${t.r} (${gH(GT[2])}) and got one ${G.A[1].h} from each parent`:`its parent ${P[0].a?1:2} has ${t.r} (${gH(GT[2])}) and passed on ${G.A[1].h}`),fin(gH(A)));}
    else{h+=`If 1 and 2 have another offspring, what is the probability that it will ${t.w[1]}?`+ask(x.f);
      var p1=P[0].a?GT[2]:GT[1],p2=P[1].a?GT[2]:GT[1];
      st.push(row('a','parents',`1 is ${gH(p1)} and 2 is ${gH(p2)}${tA?` (neither has ${t.r}, but they have an offspring with it)`:''}`),sq(p1,p2),count(`${t.r} (${gH(GT[2])})`,tA?1:2,4));setP(probFin(st,tA?1:2,4),x.f);}
  }
  if(!h||A==null) return null;
  var ah=at==='p'?(q.f==='frac'?fT(A):pT(A)):at==='r'?A.join(' : '):at==='n'?String(A):at==='g'?gH(A):at==='gs'?A.map(gH).join(', '):at==='pair'?A.map(gH).join(' and '):at==='bg'?A.join(', '):A;
  if(at==='bg'&&A.length===1) ah=x.v==='ph'?'group '+A[0]:A[0]+' only';
  var aT=ah.replace(/<sup>(.*?)<\/sup>/g,'^$1').replace(/<[^>]+>/g,'');
  Object.assign(q,{G,answer:A,at,acc,tip,text:h.replace(/<sup>(.*?)<\/sup>/g,'^$1').replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim(),steps:st,answerText:aT,
    html:`<span class="ws-m wpq-q">${h}${d}</span>`,answerHtml:`<span class="ws-m wpq-ans">${ah}</span>`});
  q.check=s=>check(q,s);
  return q;
}
function uniq(G,list){var o=[];list.forEach(g=>{if(!o.some(h=>same(h,g))) o.push(g);});return o.sort((a,b)=>G.A.indexOf(a[0])-G.A.indexOf(b[0])||G.A.indexOf(a[1])-G.A.indexOf(b[1]));}
// the pedigree chart: squares male, circles female, shaded = the recessive phenotype
function pedSvg(t,P){
  var kids=P.slice(2),W=Math.max(250,kids.length*62+70),cx=W/2,R=13,y1=28,y2=108,sym=(i,x,y)=>{var c=`wpq-pi${i.a?' wpq-af':''}`;
    return `<g class="${c}" data-n="${i.n}" data-s="${i.s?'f':'m'}">${i.s?`<circle cx="${x}" cy="${y}" r="${R}"/>`:`<rect x="${x-R}" y="${y-R}" width="${2*R}" height="${2*R}" rx="1.5"/>`}<text x="${x}" y="${y+R+15}">${i.n}</text></g>`;};
  var g=`<text class="wpq-gn" x="10" y="${y1+5}">I</text><text class="wpq-gn" x="10" y="${y2+5}">II</text>`,xs=kids.map((_,i)=>cx+(i-(kids.length-1)/2)*62);
  g+=`<path class="wpq-ln" d="M${cx-32+R} ${y1}H${cx+32-R}M${cx} ${y1}V${y1+40}M${xs[0]} ${y1+40}H${xs[xs.length-1]}${xs.map(x=>`M${x} ${y1+40}V${y2-R}`).join('')}"/>`;
  g+=sym(P[0],cx-32,y1)+sym(P[1],cx+32,y1)+kids.map((k,i)=>sym(k,xs[i],y2)).join('');
  var ly=y2+50;g+=`<g class="wpq-lg"><rect class="wpq-lk" x="20" y="${ly-9}" width="13" height="13"/><text x="40" y="${ly+2}">${t.d}</text><rect class="wpq-lk wpq-af" x="${W/2+4}" y="${ly-9}" width="13" height="13"/><text x="${W/2+24}" y="${ly+2}">${t.r}</text></g>`;
  return `<svg class="wpq-ped" viewBox="0 0 ${W} ${ly+12}" style="--w:${W}" aria-hidden="true">${g}</svg>`;
}
// ── reading answers ──
const SM=Array.from('ᴬᴮᴰᴱᴳᴴᴵᴶᴷᴸᴹᴺᴼᴾᴿᵀᵁⱽᵂᵃᵇᶜᵈᵉᶠᵍʰⁱʲᵏˡᵐⁿᵒᵖʳˢᵗᵘᵛʷˣʸᶻ'),SP_='ABDEGHIJKLMNOPRTUVWabcdefghijklmnoprstuvwxyz';
const norm=s=>Array.from(String(s==null?'':s)).map(c=>{var i=SM.indexOf(c);return i<0?c:SP_[i];}).join('').replace(/[−–—]/g,'-').trim();
function pg(G,s,ci){ // one genotype, alleles matched longest first; ci = ignore case (for the capitals hint)
  s=norm(s).replace(/[\s^_()]/g,'');var o=[],i=0,ys=G.A.slice().sort((a,b)=>b.y.length-a.y.length),f=ci?(x=>x.toLowerCase()):(x=>x);
  while(i<s.length){var m=ys.find(a=>f(s.slice(i,i+a.y.length))===f(a.y));if(!m) return null;o.push(m);i+=m.y.length;}
  return o;
}
const no=(kind,feedback)=>({correct:false,kind,feedback}),YES={correct:true,feedback:'Correct!'};
const EG=G=>gT(G.k==='x'?[G.A[0],G.A[2]]:[G.A[0],G.A[1]]).replace(/\^/g,'');
function readG(q,s){
  var G=q.G,g=pg(G,s);
  if(!g){var gi=pg(G,s,1);if(gi&&gi.length===2) return {err:'Check your capital letters: the dominant allele is a capital letter, the recessive allele a small letter.',kind:'wrong'};
    return {err:`Write a genotype with two alleles, like ${EG(G)}.`};}
  if(g.length!==2) return {err:`A genotype has exactly two alleles, like ${EG(G)}.`};
  return {g};
}
function check(q,s0){
  var s=norm(s0),at=q.at,A=q.answer,G=q.G;
  if(!s) return no('parse','Type your answer first.');
  if(at==='w'){var w=s.toLowerCase().replace(/[.!]$/,'').replace(/\s+/g,' ');
    if(q.acc.test(w)&&!(q.no&&q.no.test(w))) return YES;
    if(q.k==='zyg') return /homo/.test(w)&&q.answer==='homozygous'?no('wrong','Homozygous is right, but check which allele it has two copies of: dominant or recessive?'):/hetero/.test(w)||/homo/.test(w)?no('wrong',q.tip):no('parse','Answer homozygous or heterozygous.');
    return no('wrong',q.k==='dr'||q.k==='ped'?'Look at 1 and 2: neither shows it, yet one of their offspring does. Where did the allele come from?':q.k==='phen'?q.tip:q.k==='sex'?'Every egg carries an X. Which gamete can carry an X or a Y?':'Not quite. Look at the worked steps and try again.');}
  if(at==='g'){var r=readG(q,s);if(r.err) return no(r.kind||'parse',r.err);
    if(same(r.g,A)) return YES;
    if(same(srt(G,r.g),A)) return no('form',`Right alleles. Write them in the usual order: ${gT(A).replace(/\^/g,'')}.`);
    if(G.k==='x'&&(G.male(A)!==(r.g[1]&&r.g[1].c==='y'||r.g[0].c==='y'))) return no('wrong',G.male(A)?'A male has one X chromosome and one Y: XY.':'A female has two X chromosomes: XX.');
    return no('wrong',q.k==='cell'?'Take the allele at the top of that column and the allele at the side of that row.':q.k==='test'?'Did any offspring show the recessive phenotype? If so, the unknown parent must have passed on a recessive allele.':'Not quite. A recessive phenotype needs two recessive alleles; a dominant phenotype needs at least one dominant allele.');}
  if(at==='gs'||at==='pair'){
    var parts=s.replace(/\b(and|or|both|x)\b/gi,',').split(/[,;&+×\s]+/).filter(Boolean),gs=[];
    for(var p of parts){var rr=readG(q,p);if(rr.err) return no(rr.kind||'parse',rr.err.replace('Write a genotype','Write each genotype'));gs.push(srt(G,rr.g));}
    if(at==='pair'){if(gs.length===1&&/both/i.test(s)) gs.push(gs[0]);
      if(gs.length!==2) return no('parse','Give the genotypes of both parents, like Rr and rr.'.replace(/Rr/,EG(G)).replace(/rr/,EG(G).toLowerCase()));
      var key=x=>x.map(gT).sort().join();
      return key(gs)===key(A)?YES:no('wrong',A[0]===A[1]||same(A[0],A[1])?'A 3 : 1 ratio means some offspring got a recessive allele from each parent: both parents carry it.':'A 1 : 1 ratio is what you get when a heterozygous parent is crossed with a homozygous recessive one.');}
    var u=uniq(G,gs),miss=A.filter(g=>!u.some(h=>same(g,h))),extra=u.filter(g=>!A.some(h=>same(g,h)));
    if(!miss.length&&!extra.length) return YES;
    if(extra.length) return no('wrong',`${gT(extra[0]).replace(/\^/g,'')} cannot come from this cross. Check every box of the Punnett square.`);
    return no('wrong',`Those are right, but there ${miss.length>1?'are more':'is one more'}. Check every box of the Punnett square.`);}
  if(at==='bg'){var bs=s.toUpperCase().replace(/GROUPS?|BLOOD|ONLY|AND|OR/g,',').split(/[,;&+\s]+/).filter(Boolean);
    if(!bs.every(b=>/^(A|B|AB|O|0)$/.test(b))) return no('parse','Write blood groups as A, B, AB or O.');
    var su=[...new Set(bs.map(b=>b==='0'?'O':b))];
    if(su.length===A.length&&su.every(b=>A.includes(b))) return YES;
    return no('wrong',A.length===1?'Iᴬ and Iᴮ are codominant (both show); i is recessive (it only shows as ii, group O).':su.every(b=>A.includes(b))?'Those are possible, but there are more. Check every box.':'At least one of those groups cannot come from this cross. Check every box.');}
  if(at==='r'){var m=s.replace(/\s/g,'').match(/^\d+(:\d+)+$/);
    if(!m) return no('parse',`Write a ratio with colons, like ${A.map(()=>'1').join(' : ').replace(/^1/,'3')}.`);
    var v=s.replace(/\s/g,'').split(':').map(Number);
    if(v.length!==A.length) return no('parse',`This ratio has ${A.length} parts: ${q.lab.join(' : ')}.`);
    var gv=v.reduce(gcd);
    if(gv&&v.every((x,i)=>x/gv===A[i])) return gv===1?YES:no('simplify','Right ratio. Now simplify it: divide every part by '+gv+'.');
    if(gv&&v.slice().reverse().every((x,i)=>x/gv===A[i])) return no('wrong',`Check the order: ${q.lab.join(' : ')}.`);
    return no('wrong','Count the boxes of the Punnett square for each '+(q.gr?'genotype':'phenotype')+'.');}
  if(at==='n'){if(!/^\d+$/.test(s)) return no('parse','Write a whole number.');var nn=+s;
    if(nn===A) return YES;
    if(nn===q.N-A) return no('wrong','That is the number with the other phenotype.');
    return no('wrong',`Find the probability from the Punnett square (${q.pr[0]} of 4 boxes), then multiply it by ${q.N}.`);}
  if(at==='p'){var c=s.replace(/\s/g,'').toLowerCase(),val,frm;
    if((m=c.match(/^(\d+)\/(\d+)$/))){if(!+m[2]) return no('parse','A fraction cannot have 0 on the bottom.');val=FR(+m[1],+m[2]);frm=gcd(+m[1],+m[2])>1?'u':'frac';}
    else if((m=c.match(/^(\d+(?:\.\d+)?)%$/))){val=FR(Math.round(+m[1]*100),10000);frm='pct';}
    else if((m=c.match(/^(\d*\.\d+|\d+)$/))){var nv=+m[1];if(q.f==='pct'&&nv>1){val=FR(Math.round(nv*100),10000);frm='pct';}else{val=FR(Math.round(nv*1e4),1e4);frm='dec';}}
    else if((m=c.match(/^(\d+)(in|outof)(\d+)$/))){val=FR(+m[1],+m[3]);frm='in';}
    else if(/^\d+:\d+$/.test(c)) return no('form','That is a ratio. A probability is a fraction, like 1/4, or a percentage, like 25%.');
    else return no('parse',q.f==='frac'?'Write a fraction, like 1/4.':'Write a percentage, like 25%.');
    if(val[0]===A[0]&&val[1]===A[1]){
      if(frm===q.f) return YES;
      if(frm==='u') return q.f==='frac'?no('simplify','Right value. Now simplify the fraction.'):no('form','Right value. Now give it as a percentage.');
      return no('form',`Right value. Now give it as ${FORMS[q.f]}${q.f==='frac'?' (like 1/4)':' (like 25%)'}.`);}
    if(val[0]>val[1]) return no('wrong','A probability is never more than 1 (100%).');
    if(val[0]*A[1]===(A[1]-A[0])*val[1]) return no('wrong','That is the probability of the other outcome. Count the boxes you are asked about.');
    return no('wrong',q.k==='sl'&&/son|male offspring has|daughter|female offspring/.test(q.text)?'Count only the boxes for that sex: the question already tells you the sex of the offspring.':'Count the boxes you are asked about, out of '+(q.k==='sl'?'the boxes that match':'all 4')+'.');}
  return no('parse','Type your answer first.');
}
// ── levels ──
const W=(w,mk)=>({w,make:mk}),F2=r=>r.pick(['frac','pct']);
const ti=(r,big)=>{for(;;){var i=r.int(0,T.length-1);if(big==null||!!T[i].big===!!big) return i;}};
const pairs=[[0,1],[1,0],[0,2],[2,0],[1,1],[1,2],[2,1]];
function counts(r,t,rat){ // offspring counts near a 3 : 1 or 1 : 1 ratio (or all dominant: rat 0)
  var N=T[t].big?r.int(10,60)*10:r.int(8,24)*2,e=T[t].big?r.int(-1,1)*r.int(0,Math.round(N*.03)):N<32&&rat===31?0:r.int(-1,1),R=rat===31?Math.round(N/4)+e:rat===11?N/2+e:0;
  return {D:N-R,R};
}
const PED=[5,7,8];
function family(r,tA){ // children with at least one shaded (and one unshaded where the cross allows it)
  for(;;){var P=[{n:1,s:0,a:0},{n:2,s:1,a:0}];if(!tA) P[r.int(0,1)].a=1;
    var k=r.int(3,4);for(var i=0;i<k;i++) P.push({n:3+i,s:r.int(0,1),a:r()<(tA?.35:.5)?1:0});
    var ks=P.slice(2);if(ks.some(i=>i.a)&&ks.some(i=>!i.a)&&ks.some(i=>i.s)&&ks.some(i=>!i.s)) return P;}
}
var levels={
  bronze:{label:'Bronze',templates:[
    W(1.4,r=>({k:'zyg',t:ti(r),g:r.int(0,2)})),
    W(1.2,r=>({k:'phen',t:ti(r),g:r.int(0,2)})),
    W(1.2,r=>({k:'wgeno',t:ti(r),g:r.int(0,2)})),
    W(.8,r=>({k:'recg',t:ti(r)})),
    W(.7,r=>({k:'domp',t:ti(r)})),
    W(.7,r=>({k:'two',t:ti(r)})),
    W(2.2,r=>{var p=r.pick(pairs);return {k:'cell',t:ti(r),a:p[0],b:p[1],m:[r.int(0,1),r.int(0,1)]};}),
    W(1.8,r=>{var p=r.pick(pairs);return {k:'list',t:ti(r),a:p[0],b:p[1]};})
  ]},
  silver:{label:'Silver',templates:[
    W(3,r=>{var p=r.pick(pairs);return {k:'prob',t:ti(r),a:p[0],b:p[1],w:r.int(0,1),f:F2(r),e:r()<.7?{p:r.int(0,1)}:{g:r.int(0,2)}};}),
    W(2,r=>{var gr=r()<.35,p=gr?r.pick([[1,1],[0,1],[1,2],[2,1],[1,0]]):r.pick([[1,1],[1,2],[2,1]]);return {k:'ratio',t:ti(r),a:p[0],b:p[1],w:r.int(0,1),gr};}),
    W(2,r=>{var p=r.pick([[1,1],[1,2],[2,1],[1,1]]),t=ti(r,1);return {k:'num',t,a:p[0],b:p[1],w:r.int(0,1),N:r.pick([40,60,80,100,120,160,200,240,300,400]),e:{p:r.int(0,1)}};}),
    W(2,r=>{var t=ti(r),rat=r.pick([31,11]);return Object.assign({k:'par',t,r:rat},counts(r,t,rat));})
  ]},
  gold:{label:'Gold',templates:[
    W(1.1,r=>{var v=r.pick([0,1,2,3]);return {k:'sex',v,b:r.int(0,1),s:r.int(0,1),n:r.int(0,2),f:F2(r)};}),
    W(2.4,r=>({k:'sl',s:r.int(0,1),m:r.int(0,2),fa:r.int(0,1),e:r.pick(['son','dau','car','mt','mt']),f:F2(r)})),
    W(.8,r=>({k:'slg',s:r.int(0,1),e:r.int(0,3)})),
    W(1.6,r=>{var v=r.pick(['ph','rat','rat','p','n']);return {k:'cod',v,a:r.int(0,2),b:r.int(0,2),p:r.int(0,2),f:F2(r),N:r.pick([20,24,32,40,48,60])};}),
    W(1.6,r=>{var v=r.pick(['ph','grp','grp','p']);return {k:'abo',v,a:r.int(0,5),b:r.int(0,5),p:r.int(0,3),f:F2(r)};}),
    W(1.6,r=>{var v=r.pick(['res','res','oth','half']),t=ti(r),c=counts(r,t,r.pick([11,0]));return Object.assign({k:'test',t,v,f:F2(r)},c);}),
    W(2.4,r=>{var tA=r()<.6,v=r.pick(tA?['dr','pg','ag','nx']:['pg','ug','ag','nx']),P=family(r,tA),t=r.pick(PED),i;
      if(v==='pg') i=tA?r.int(1,2):P[0].a?2:1;else if(v==='ag') i=r.pick(P.filter(x=>x.a).map(x=>x.n));else if(v==='ug') i=r.pick(P.filter(x=>x.n>2&&!x.a).map(x=>x.n));
      return {k:'ped',t,v,P,i,f:F2(r)};})
  ]}
};
L.register({
  id:'punnett-squares',
  title:'Genetics and Punnett squares',
  equation:true,
  tip:'Genotypes like <kbd>Rr</kbd>, <kbd>XRY</kbd> (for Xᴿ Y) or <kbd>IAi</kbd>; lists like <kbd>RR, Rr</kbd>; probabilities like <kbd>1/4</kbd> or <kbd>25%</kbd>; ratios like <kbd>3:1</kbd>.',
  instruction:{bronze:'Two alleles make a genotype; the phenotype is what you see. Fill each box of a Punnett square with one allele from the top and one from the side.',
    silver:'Draw the Punnett square, then count the boxes: a probability is boxes ÷ 4, and an expected number is the probability × the number of offspring.',
    gold:'Sex chromosomes are XX (female) and XY (male). Codominant alleles both show. A pedigree: squares are male, circles female, shaded symbols show the trait.'},
  levels,util:{T,simple,xl,ABO,COW,SEX,cross,cells,grid,pg,FR},
  make:z=>z&&make(z)
});
})();
