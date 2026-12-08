/* Skill: fractions (Grade 6, branch Number). Bronze equivalent fractions, simplifying, + and − with the same
 denominator, fraction × fraction, whole ÷ unit fraction; silver different denominators, cancelling, ÷ fractions;
 gold mixed numbers (+ − × ÷, with carrying and borrowing). Worked solutions draw fraction bars (common
 denominators, "how many ½ in 3?"), area models for ×, and keep-change-flip. Exact fractions: LLWS.frac.
 Numerators and denominators keep one colour each everywhere. Tests: tests/worksheets-fractions.test.js */
(()=>{
'use strict';
var L=typeof module!=='undefined'&&module.exports?require('./engine.js'):window.LLWS;
var MI=L.MINUS,Fr=L.frac,g=L.gcd;
const {F,add,sub,mul,div,eq}=Fr;
const lcm=(a,b)=>a/g(a,b)*b,wh=a=>Math.floor(a[0]/a[1]),big=a=>a[1]>1&&a[0]>a[1],part=a=>F(a[0]%a[1],a[1]);
const ORD=',wholes,halves,thirds,quarters,fifths,sixths,sevenths,eighths,ninths,tenths,elevenths,twelfths,thirteenths,fourteenths,fifteenths,sixteenths,seventeenths,eighteenths,nineteenths,twentieths'.split(',');
const U=',firsts,seconds,thirds,fourths,fifths,sixths,sevenths,eighths,ninths'.split(','),TY=['','','twent','thirt','fort'];
const nm=d=>ORD[d]||(d<50?TY[d/10|0]+(d%10?'y-'+U[d%10]:'ieths'):d+'ths');
// text: 3, 3/4, 2 1/3 (imp: keep 7/3)
const T=(a,imp)=>a[1]===1?''+a[0]:!imp&&big(a)?wh(a)+' '+a[0]%a[1]+'/'+a[1]:a[0]+'/'+a[1];
// html: stacked fraction, numerator and denominator in their own colours, wholes in a third
const fr=(n,d,c)=>`<span class="wfr-f${c?' '+c:''}"><span class="wfr-n">${n}</span><span class="wfr-d">${d}</span></span>`;
const W=n=>`<span class="wfr-w">${n}</span>`,mx=(w,f)=>w?`<span class="wfr-mx">${W(w)}${f}</span>`:f;
const H=(a,imp)=>a[1]===1?W(a[0]):!imp&&big(a)?mx(wh(a),fr(a[0]%a[1],a[1])):fr(a[0],a[1]);
const M=(...p)=>`<span class="ws-m wfr-m">${p.join(' = ')}</span>`;
const st=(c,lab,say,viz)=>({k: 'fr',html: `<span class="wfr-row"><span class="wfr-chip wfr-c${c}">${lab}</span><span class="wfr-say">${say}</span></span>`+(viz?`<span class="wfr-viz">${viz}</span>`:'')});
const X=(t,c)=>`<span class="wfr-x wfr-x${c||''}">${t}</span>`; // a ×5 or ÷6 tag, done to top and bottom
const cv=(a,k,c)=>k>1?M(H(a),fr(a[0]+' × '+k,a[1]+' × '+k),fr(a[0]*k,a[1]*k))+' '+X('×'+k,c)+' ':'';
const pic=(n,d,svg,lab)=>`<span class="wfr-pic" data-v="${n}/${d}">${svg}<span class="wfr-lab">${lab}</span></span>`;

// fraction bars: n parts of size 1/d shaded across as many wholes as needed; k splits each part (equivalence);
// cls(j) colours part j; gp: parts per group in a "how many ... in ...?" count (numbered above each group)
const BW=240,BH=22;
function bars(n,d,o){
  o=o||{};var nb=Math.max(1,Math.ceil(n/d),o.nb||0),top=o.gp?14:0,rh=BH+6+top,pw=BW/d,s='',b,i,j;
  for(b=0;b<nb;b++){
    var y=b*rh+top;
    for(i=0;i<d;i++){
      j=b*d+i;
      s+=`<rect x="${(i*pw).toFixed(2)}" y="${y}" width="${pw.toFixed(2)}" height="${BH}" class="${j<n?(o.cls?o.cls(j):'wfr-a'):'wfr-off'}"/>`;
      for(var t=1;t<(o.k||1);t++){var x=((i+t/o.k)*pw).toFixed(2);s+=`<line x1="${x}" y1="${y}" x2="${x}" y2="${y+BH}" class="wfr-cut"/>`;}
    }
  }
  if(o.gp) for(j=0;j*o.gp<n;j++){
    var a=j*o.gp,e=Math.min(n,a+o.gp)-1,row=Math.floor(a/d),x2=row===Math.floor(e/d)?((a%d+e%d+1)/2)*pw:(a%d+.5)*pw;
    s+=`<text x="${x2.toFixed(1)}" y="${row*rh+11}" class="${e-a+1<o.gp?'wfr-part':'wfr-gn'}">${e-a+1<o.gp?(e-a+1)+'/'+o.gp:j+1}</text>`;
  }
  return `<svg class="wfr-bar" viewBox="-1 -1 ${BW+2} ${nb*rh-4}" width="${BW+2}" data-bar="${n*(o.k||1)}/${d*(o.k||1)}" aria-hidden="true">${s}</svg>`;
}
// area model for p/q × r/s: q columns (p shaded), s rows (r shaded); the overlap is the answer
function area(a,b){
  var S=120,cw=S/a[1],rh=S/b[1],s='';
  for(var i=0;i<a[1];i++) for(var j=0;j<b[1];j++)
    s+=`<rect x="${(i*cw).toFixed(2)}" y="${(j*rh).toFixed(2)}" width="${cw.toFixed(2)}" height="${rh.toFixed(2)}" class="${i<a[0]&&j<b[0]?'wfr-ab':i<a[0]?'wfr-a':j<b[0]?'wfr-b':'wfr-off'}"/>`;
  return `<svg class="wfr-area" viewBox="-1 -1 ${S+2} ${S+2}" width="${S+2}" data-area="${a[0]*b[0]}/${a[1]*b[1]}" aria-hidden="true">${s}</svg>`;
}
const ab2=(A)=>j=>j<A?'wfr-a':'wfr-b',alt=p=>j=>Math.floor(j/p)%2?'wfr-b':'wfr-a';

// shared endings: simplify the raw n/d, then a mixed number
function finish(out,n,d){
  var k=g(n,d),v=F(n,d);
  if(k>1) out.push(st(4,'Simplify',`Divide the top and the bottom by ${k}, the highest common factor.`,M(fr(n,d),fr(n+' ÷ '+k,d+' ÷ '+k),H(v,1))+' '+X('÷'+k,4)));
  if(big(v)&&v[1]>1) out.push(st(5,'Mixed number',`${v[1]} goes into ${v[0]} ${wh(v)} time${wh(v)>1?'s':''}, remainder ${v[0]%v[1]}.`,M(H(v,1),H(v))));
  return out;
}
function imp(out,list){ // mixed numbers and wholes -> improper fractions
  var m=list.filter(a=>big(a)&&a[0]%a[1]);
  if(m.length) out.push(st(1,'Improper','Change each mixed number into an improper fraction: wholes × bottom + top.',
    m.map(a=>M(H(a),fr(wh(a)+' × '+a[1]+' + '+a[0]%a[1],a[1]),H(a,1))).join(' ')+(m[0][0]<=5*m[0][1]?' '+pic(m[0][0],m[0][1],bars(m[0][0],m[0][1]),T(m[0],1)+' as '+T(m[0])):'')));
}

// ── the question kinds; each returns {text, html, answer, steps, slips, hint} ──
const op={add: '+',sub: MI,mul: '×',div: '÷'};
function addsub(a,b,t){
  var s=t==='sub',L2=lcm(a[1],b[1]),ka=L2/a[1],kb=L2/b[1],A=a[0]*ka,C=b[0]*kb,out=[];
  var wa=wh(a),wb=wh(b),pa=[a[0]%a[1],a[1]],pb=[b[0]%b[1],b[1]],P1=pa[0]*ka,P2=pb[0]*kb,mixd=wa||wb;
  if(!mixd){
    out.push(a[1]===b[1]?st(1,'Same pieces',`Both are in ${nm(a[1])}, so the pieces are already the same size.`,
      pic(a[0],a[1],bars(a[0],a[1]),T(a))+pic(b[0],b[1],bars(b[0],b[1],{cls: ()=>'wfr-b'}),T(b))):
      st(1,'Same-size pieces',`The lowest common multiple of ${a[1]} and ${b[1]} is ${L2}. Cut the pieces so both are in ${nm(L2)}.`,
        cv(a,ka,'')+cv(b,kb,2)+
        pic(A,L2,bars(a[0],a[1],{k: ka}),T(a)+' = '+A+'/'+L2)+pic(C,L2,bars(b[0],b[1],{k: kb,cls: ()=>'wfr-b'}),T(b)+' = '+C+'/'+L2)));
    var R=s?A-C:A+C;
    out.push(st(2,s?'Take away the tops':'Add the tops',`Keep the bottom: the pieces are still ${nm(L2)}.`,M(fr(A,L2)+` ${op[t]} `+fr(C,L2),fr(A+` ${op[t]} `+C,L2),fr(R,L2))+' '+
      pic(R,L2,s?bars(A,L2,{cls: j=>j>=R?'wfr-gone':'wfr-a'}):bars(R,L2,{cls: ab2(A)}),R+'/'+L2+(s?` (${C} crossed out)`:''))));
    return {steps: finish(out,R,L2),slips: [[F(s?a[0]-b[0]:a[0]+b[0],s?a[1]-b[1]:a[1]+b[1]),`You ${s?'subtracted':'added'} the bottoms too. The bottom is the size of the pieces: make the pieces the same size, then ${s?'subtract':'add'} only the tops.`],
      [F(s?a[0]-b[0]:a[0]+b[0],L2),`You changed the bottoms to ${L2} but not the tops. Whatever you multiply the bottom by, multiply the top by too.`]],
      hint: `Make the pieces the same size first (${nm(L2)}), then ${s?'subtract':'add'} the tops and keep the bottom.`};
  }
  // mixed numbers: wholes and parts
  var Wn=s?wa-wb:wa+wb,Pn=s?P1-P2:P1+P2;
  out.push(st(1,'Same-size pieces',`Split each into wholes and parts. The lowest common multiple of ${a[1]} and ${b[1]} is ${L2}.`,
    (ka>1?M(H(a),mx(wa,fr(P1,L2)))+' ':'')+(kb>1?M(H(b),mx(wb,fr(P2,L2))):'')));
  var w1=wa,p1=P1;
  if(s&&P1<P2){
    w1=wa-1;p1=P1+L2;Wn=w1-wb;Pn=p1-P2;
    out.push(st(2,'Borrow a whole',`Not enough ${nm(L2)} to take ${P2} away, so change 1 whole into ${L2}/${L2}.`,M(mx(wa,fr(P1,L2)),mx(w1,fr(p1,L2)))+' '+
      pic(p1,L2,bars(p1,L2,{cls: j=>j<L2?'wfr-b':'wfr-a'}),`1 whole + ${P1}/${L2} = ${p1}/${L2}`)));
  }
  out.push(st(3,s?'Take away':'Add',`${s?'Subtract':'Add'} the wholes, then ${s?'subtract':'add'} the parts.`,M(mx(w1,fr(p1,L2))+` ${op[t]} `+mx(wb,fr(P2,L2)),(Wn?W(Wn)+' + ':'')+fr(Pn,L2))+' '+
    pic(Pn,L2,s?bars(p1,L2,{cls: j=>j>=Pn?'wfr-gone':'wfr-a'}):bars(Pn,L2,{cls: ab2(P1)}),Pn+'/'+L2+(s?` (${P2} crossed out)`:''))));
  if(Pn>=L2) out.push(st(4,'Carry',`${Pn}/${L2} is more than a whole: ${L2}/${L2} = 1.`,M(W(Wn)+' + '+fr(Pn,L2),mx(Wn+1,fr(Pn-L2,L2)))));
  var fp=Pn%L2,k=g(fp,L2),ans=s?sub(a,b):add(a,b);
  if(k>1) out.push(st(4,'Simplify',`Divide the top and bottom of the part by ${k}.`,M(mx(wh(ans),fr(fp,L2)),H(ans))+' '+X('÷'+k,4)));
  return {steps: out,slips: s?[[add(F(wa-wb),F(P2-P1,L2)),`You took the parts the wrong way round. You cannot take ${P2}/${L2} from ${P1}/${L2}: change 1 whole into ${L2}/${L2} first.`]]:
    Pn>=L2?[[sub(ans,F(1)),`Check the carry: ${Pn}/${L2} is more than 1 whole, so 1 more whole goes with the ${Wn}.`]]:[],
    hint: `Use same-size pieces (${nm(L2)}), ${s?'subtract':'add'} the wholes, then the parts${s?', borrowing 1 whole if needed':''}.`};
}
function muldiv(a,b,t){
  var out=[],d=t==='div',ia=F(a[0],a[1]),ib=F(b[0],b[1]),ans=d?div(a,b):mul(a,b),anyMix=big(a)&&a[0]%a[1]||big(b)&&b[0]%b[1];
  var slips=[];
  if(anyMix) imp(out,[a,b]);
  if(big(a)&&big(b)&&a[0]%a[1]&&b[0]%b[1]) slips.push([add(F(wh(a)*(d?1:wh(b)),d?wh(b):1),(d?div:mul)(part(a),part(b))),`Change mixed numbers into improper fractions first: you cannot ${d?'divide':'multiply'} the wholes and the parts separately.`]);
  if(!d){
    if(a[1]===1&&!big(b)){ // whole × fraction: lots of
      var n=a[0]*b[0];
      out.push(st(2,'Lots of',`${a[0]} × ${T(b)} means ${a[0]} lots of ${T(b)}: multiply the top, keep the bottom.`,M(W(a[0])+' × '+H(b),fr(a[0]+' × '+b[0],b[1]),fr(n,b[1]))+
        (n<=4*b[1]?' '+pic(n,b[1],bars(n,b[1],{cls: alt(b[0])}),`${a[0]} lots of ${b[0]}/${b[1]} = ${n}/${b[1]}`):'')));
      slips.push([add(F(a[0]),b),`× means "lots of": ${a[0]} × ${T(b)} is ${a[0]} lots of ${T(b)}. Multiply, do not add.`],[F(b[0],a[0]*b[1]),`Multiply the top by ${a[0]}, not the bottom: ${a[0]} lots of ${nm(b[1])} makes more ${nm(b[1])}.`]);
      return {steps: finish(out,n,b[1]),slips,hint: `${a[0]} × ${T(b)} is ${a[0]} lots of ${T(b)}: multiply the top by ${a[0]} and keep the bottom.`};
    }
    var pn=ia[0]*ib[0],pd=ia[1]*ib[1],dr=ia[0]<ia[1]&&ib[0]<ib[1]&&pd<=72;
    out.push(st(2,'Multiply',`Multiply the tops, multiply the bottoms.${dr?` The overlap is ${pn} of the ${pd} small rectangles.`:''}`,M(H(ia,1)+' × '+H(ib,1),fr(ia[0]+' × '+ib[0],ia[1]+' × '+ib[1]),fr(pn,pd))+
      (dr?' '+pic(pn,pd,area(ia,ib),`${T(ia)} of ${T(ib)}: ${pn} out of ${pd}`):'')));
    slips.push([F(ia[0]*ib[1],ia[1]*ib[0]),'That is dividing (you flipped one). To multiply, multiply top × top and bottom × bottom.']);
    if(ia[1]===ib[1]) slips.push([F(pn,ia[1]),`Multiply the bottoms too: ${ia[1]} × ${ib[1]} = ${pd}. Pieces of pieces are smaller pieces.`]);
    return {steps: finish(out,pn,pd),slips,hint: 'Change any mixed numbers into improper fractions, then multiply the tops and multiply the bottoms. Simplify at the end.'};
  }
  // division: how many b in a? then keep, change, flip
  var L2=lcm(ia[1],ib[1]),A=ia[0]*L2/ia[1],C=ib[0]*L2/ib[1],nb=Math.ceil(A/L2);
  var G=Math.floor(A/C);
  if(nb*L2<=48&&L2<=24&&A/C<=30&&C*BW/L2>=14&&ib[1]>1) out.push(st(2,'How many?',`How many ${T(b)} are in ${T(a)}? ${L2>ia[1]||L2>ib[1]?`Cut both into ${nm(L2)}: `:''}${T(a)} is ${A} piece${A>1?'s':''}, ${T(b)} is ${C}.`,
    M(H(a)+' ÷ '+H(b),fr(A,L2)+' ÷ '+fr(C,L2),A+' ÷ '+C,H(F(A,C),1))+' '+pic(A,L2,bars(A,L2,{gp: C,cls: alt(C)}),A%C?(G?`${G} group${G===1?'':'s'} and `:'')+`${A%C}/${C} of a group`:`${G} groups of ${T(b)}`)));
  var fl=F(ib[1],ib[0]);
  out.push(st(3,'Keep, change, flip',`Keep the first, change ÷ to ×, flip the second: ${T(ib,1)} becomes ${T(fl,1)}.`,
    M(H(ia,1)+' ÷ '+H(ib,1),H(ia,1)+' × '+fr(ib[1],ib[0],'wfr-sw'))+` <span class="wfr-flip" aria-hidden="true">${fr(ib[0],ib[1])}<b>↻</b>${fr(ib[1],ib[0],'wfr-sw')}</span>`));
  var pn2=ia[0]*ib[1],pd2=ia[1]*ib[0];
  out.push(st(2,'Multiply','Multiply the tops, multiply the bottoms.',M(H(ia,1)+' × '+fr(ib[1],ib[0],'wfr-sw'),fr(ia[0]+' × '+ib[1],ia[1]+' × '+ib[0]),fr(pn2,pd2)+(pd2===1?' = '+W(pn2):''))));
  slips.push([mul(ia,ib),'Flip the fraction you divide by, then multiply: keep, change, flip.'],[div(ib,ia),'You flipped the wrong one. Keep the first fraction as it is and flip the second.']);
  return {steps: finish(out,pn2,pd2),slips,hint: `Ask how many ${T(b)} fit into ${T(a)}. Then keep the first, change ÷ to ×, flip the second, and multiply.`};
}
function make(z){
  var t=z.t,q={t},a=z.a,b=z.b,r;
  if(t==='eq'){ // a = ?/D or a = N/?
    var k=z.k,N=a[0]*k,D=a[1]*k,hideN=z.h,want=hideN?N:D,box='<span class="wfr-box"></span>';
    q.text=T(a)+' = '+(hideN?'?/'+D:N+'/?');q.equation=true;q.answer=F(want);
    q.html=`<span class="ws-m wfr-q">${H(a)} = ${hideN?fr(box,D):fr(N,box)}</span>`;
    q.answerText=''+want;q.answerHtml=`<b class="wfr-ans">${want}</b> <small>(${H(a)} = ${fr(N,D)})</small>`;
    q.steps=[st(1,'Find the multiplier',hideN?`${a[1]} × ${k} = ${D}, so the bottom was multiplied by ${k}.`:`${a[0]} × ${k} = ${N}, so the top was multiplied by ${k}.`,''),
      st(2,'Same to the other',`Do the same to the ${hideN?'top':'bottom'}: ${hideN?a[0]:a[1]} × ${k} = ${want}.`,M(H(a),fr(a[0]+' × '+k,a[1]+' × '+k),fr(N,D))+' '+X('×'+k)+' '+
        pic(a[0],a[1],bars(a[0],a[1]),T(a))+pic(N,D,bars(a[0],a[1],{k,cls: ()=>'wfr-b'}),`${N}/${D}: the same amount in smaller pieces`))];
    q.slips=[[F(hideN?a[0]+D-a[1]:a[1]+N-a[0]),`Multiply, do not add: ${hideN?a[1]:a[0]} × ${k} = ${hideN?D:N}, so multiply the ${hideN?'top':'bottom'} by ${k} too.`],
      [F(k),`${k} is the number you multiply by. Now multiply the ${hideN?'top':'bottom'}: ${hideN?a[0]:a[1]} × ${k}.`]];
    q.hint=`What was the ${hideN?'bottom':'top'} multiplied by? Do the same to the ${hideN?'top':'bottom'}.`;
    q.check=inp=>{
      var s=norm(inp),m=s.match(/^\s*(\d+)\s*\/\s*(\d+)\s*$/);
      if(m&&(hideN?+m[2]===D:+m[1]===N)) s=hideN?m[1]:m[2];
      else if(m&&+m[2]&&eq(F(+m[1],+m[2]),a)) return {correct: false,kind: 'form',feedback: `That is the same value, but the ${hideN?'bottom':'top'} must be ${hideN?D:N}. Type the missing number.`};
      var rr=L.readNumber(s);
      return L.checkNumber(q.answer,rr.err?rr:{n: rr.n},x=>diag(q,x));
    };
    return q;
  }
  if(t==='simp'){
    var k2=z.k,n=a[0]*k2,d=a[1]*k2;
    q.text='Simplify '+n+'/'+d;q.answer=a;
    q.html=`<span class="ws-m wfr-q"><small class="wfr-verb">Simplify</small> ${fr(n,d)}</span>`;
    q.steps=finish([st(1,'Common factor',`${k2} divides into ${n} and ${d}, and nothing bigger does.`,d<=48?pic(n,d,bars(n,d),n+'/'+d)+pic(a[0],a[1],bars(a[0],a[1],{cls: ()=>'wfr-b'}),T(a)+': the same amount'):'')],n,d);
    q.slips=[[F(n-k2,d-k2),'Divide the top and the bottom, do not subtract. Subtracting the same number changes the size of the fraction.']];
    q.hint=`Divide the top and the bottom by the same number. The highest common factor of ${n} and ${d} is ${k2}.`;
  } else {
    r=t==='add'||t==='sub'?addsub(a,b,t):muldiv(a,b,t);
    q.text=T(a)+' '+op[t]+' '+T(b);q.answer=t==='add'?add(a,b):t==='sub'?sub(a,b):t==='mul'?mul(a,b):div(a,b);
    q.html=`<span class="ws-m wfr-q">${H(a)} ${op[t]} ${H(b)}</span>`;
    q.steps=r.steps;q.slips=r.slips;q.hint=r.hint;
  }
  var v=q.answer;
  q.answerText=T(v);q.answerHtml=`<b class="wfr-ans">${H(v)}</b>`+(big(v)&&v[1]>1?` <small>or ${fr(v[0],v[1])}</small>`:'');
  q.check=inp=>{
    var rr=L.readNumber(norm(inp));
    if(!rr.err&&eq(rr.n,v)){
      if(t==='simp'&&rr.d) return {correct: false,kind: 'form',feedback: 'Right value, but this question wants a fraction: write it as a fraction in its simplest form.'};
      if(rr.u){var m2=String(norm(inp)).match(/(\d+)\s*\/\s*(\d+)\s*$/),c=m2?g(+m2[1],+m2[2]):1;
        return {correct: false,kind: 'simplify',feedback: 'The value is right. Now simplify: '+(c>1?m2[1]+' and '+m2[2]+' can both be divided by '+c+'.':'the top is bigger than the bottom, so take out another whole.')};}
    }
    return L.checkNumber(v,rr,x=>diag(q,x));
  };
  return q;
}
// ¾, ⅔ … and the fraction slash, so typed or pasted fractions read too
const VUL={'¼': '1/4','¾': '3/4','⅓': '1/3','⅔': '2/3','⅕': '1/5','⅖': '2/5','⅗': '3/5','⅘': '4/5','⅙': '1/6','⅚': '5/6','⅛': '1/8','⅜': '3/8','⅝': '5/8','⅞': '7/8','⅐': '1/7','⅑': '1/9','⅒': '1/10'};
const norm=s=>String(s==null?'':s).replace(/[¼¾⅓⅔⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞⅐⅑⅒]/g,c=>' '+VUL[c]).replace(/⁄|∕/g,'/').replace(/\band\b/g,' ').trim();
function diag(q,x){
  for(var i=0;i<q.slips.length;i++){var w=q.slips[i][0];if(w[1]>0&&!eq(w,q.answer)&&eq(w,x)) return q.slips[i][1];}
  if(q.t==='div'&&eq(x,F(q.answer[1],q.answer[0]))) return 'Your answer is upside down. Keep the first fraction and flip the second one.';
  return 'Look again: '+q.hint[0].toLowerCase()+q.hint.slice(1);
}

// ── levels ──
const Tm=(w,make)=>({w,make});
const co=(r,d)=>{var n;do n=r.int(1,d-1);while(g(n,d)>1);return n;}; // a proper fraction n/d in lowest terms
const pf=(r,lo,hi)=>{var d=r.int(lo,hi);return [co(r,d),d];};
const mxf=(r,w1,w2,lo,hi)=>{var f=pf(r,lo,hi);return F(r.int(w1,w2)*f[1]+f[0],f[1]);};
function two(r,lo,hi,same,maxL){
  for(;;){var a=pf(r,lo,hi),b=pf(r,lo,hi);if(same) b=[co(r,a[1]),a[1]];if((same||a[1]!==b[1])&&lcm(a[1],b[1])<=maxL) return [a,b];}
}
var levels={
  bronze: {label: 'Bronze',templates: [
    Tm(3,r=>({t: 'eq',a: pf(r,2,6),k: r.int(2,6),h: r()<0.75})),
    Tm(3,r=>({t: 'simp',a: pf(r,2,8),k: r.int(2,6)})),
    Tm(3,r=>{var d=r.int(3,12),x=r.int(1,d-1);return {t: 'add',a: [x,d],b: [r.int(1,d-x),d]};}),
    Tm(2,r=>{var d=r.int(3,12),x=r.int(2,d-1);return {t: 'sub',a: [x,d],b: [r.int(1,x-1),d]};}),
    Tm(2,r=>({t: 'mul',a: pf(r,2,5),b: pf(r,2,5)})),
    Tm(2,r=>({t: 'div',a: [r.int(2,6),1],b: [1,r.int(2,5)]}))
  ]},
  silver: {label: 'Silver',templates: [
    Tm(1,r=>({t: 'simp',a: pf(r,3,12),k: r.int(3,9)})),
    Tm(3,r=>{var p=two(r,2,12,0,36);return {t: 'add',a: p[0],b: p[1]};}),
    Tm(3,r=>{var p=two(r,2,12,0,36);if(Fr.val(p[0])<Fr.val(p[1])) p.reverse();return {t: 'sub',a: p[0],b: p[1]};}),
    Tm(2,r=>({t: 'mul',a: pf(r,2,9),b: pf(r,2,9)})),
    Tm(1,r=>({t: 'mul',a: [r.int(2,9),1],b: pf(r,3,9)})),
    Tm(3,r=>{var p=two(r,2,10,0,24);return {t: 'div',a: p[0],b: p[1]};}),
    Tm(1,r=>({t: 'div',a: pf(r,2,9),b: [r.int(2,6),1]}))
  ]},
  gold: {label: 'Gold',templates: [
    Tm(3,r=>{var p=two(r,2,12,0,36);return {t: 'add',a: F(r.int(1,5)*p[0][1]+p[0][0],p[0][1]),b: F(r.int(1,4)*p[1][1]+p[1][0],p[1][1])};}),
    Tm(3,r=>{var p=two(r,2,12,0,36),w=r.int(2,7);return {t: 'sub',a: F(w*p[0][1]+p[0][0],p[0][1]),b: F(r.int(1,w-1)*p[1][1]+p[1][0],p[1][1])};}),
    Tm(2,r=>({t: 'mul',a: mxf(r,1,3,2,6),b: r()<0.6?mxf(r,1,3,2,6):r()<0.5?pf(r,2,9):[r.int(2,6),1]})),
    Tm(2,r=>{var w=r()<0.2;return {t: 'div',a: w?[r.int(2,6),1]:mxf(r,1,4,2,6),b: w||r()<0.6?mxf(r,1,2,2,6):pf(r,2,6)};})
  ]}
};
L.register({
  id: 'fractions',
  title: 'Fractions',
  tip: 'Type a fraction with a slash, <kbd>3/4</kbd>, and a mixed number with a space, <kbd>1 1/2</kbd>.',
  instruction: {bronze: 'Work out each answer. Give fractions in their simplest form.',
    silver: 'Work out each answer in its simplest form. Use a mixed number when the answer is more than 1.',
    gold: 'Work out each answer. Give a mixed number in its simplest form.'},
  levels,util: {T,H,bars,area,norm},
  make: (z,level)=>{
    var v,q;
    try {q=make(z);} catch(e){return null;}
    v=q.answer;
    if(!v[0]||v[0]<0||v[1]>144||v[0]/v[1]>40) return null;
    if(level==='gold'&&(z.t==='add'||z.t==='sub')&&v[1]===1) return null; // gold + and − keep a fraction part
    return q;
  }
});
})();
