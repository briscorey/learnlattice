/* Skill (Number, Grades 7–9): percentage change with multipliers. Bronze: the multiplier, increase and decrease, the
 percentage change; silver: reverse percentages, successive changes, profit and loss; gold: compound interest, growth
 and depreciation, the rate or the number of years by trial, back to the start value. Worked solutions use the
 multiplier method with a before/after bar or a year-by-year chain. Exact arithmetic (LLWS.frac; BigInt for powers),
 then the stated rounding (money 2 d.p., percentages 1 d.p., people to the nearest whole number).
 Tests: tests/worksheets-percentage-change.test.js */
(()=>{
'use strict';
var L=typeof module!=='undefined'&&module.exports?require('./engine.js'):window.LLWS;
var Fr=L.frac;
const {F,add,sub,mul,div,eq,val}=Fr;
const H=F(100),O=F(1),B=BigInt,P10=k=>Math.pow(10,k);
const grp=s=>s.replace(/^\d{4,}/,m=>m.replace(/\B(?=(\d{3})+$)/g,','));
const dt=v=>grp(Fr.text(v,1)),pt=v=>dt(v)+'%',sup=(h,n)=>`${h}<sup>${n}</sup>`;
const fx=(m,k)=>{var s=String(m).padStart(k+1,'0');return k?s.slice(0,-k)+'.'+s.slice(-k):s;};
const dp=v=>{var k=0;while(P10(k)%v[1]&&k<9) k++;return k;};
const rnd=(v,k)=>Math.floor((2*v[0]*P10(k)+v[1])/(2*v[1])); // half up, positive v, as an integer of 10^-k
const rf=(v,k)=>F(rnd(v,k),P10(k));
// v exactly if it ends within k places, else cut to k places and …
const ds=(v,k)=>Fr.ends(v)&&dp(v)<=k?dt(v):grp(fx(Math.floor(v[0]*P10(k)/v[1]),k))+'…';
const isM=u=>!!(u&&u[0]),amt=(v,u)=>{var s=isM(u)&&v[1]>1?grp(fx(rnd(v,2),2)):dt(v);return !u?s:u[0]?u[0]+s:s+u[1];};
const fits=(v,u)=>isM(u)?dp(v)<=2:u?dp(v)<=1:v[1]===1;
// P × (1 ± r/100)^n exactly, as BigInt [N, D] (r has at most 1 d.p.)
const pw=(P,r,n,up)=>[B(P)*B(1000+(up?1:-1)*Math.round(r*10))**B(n),B(1000)**B(n)];
const rb=(x,k)=>Number((2n*x[0]*10n**B(k)+x[1])/(2n*x[1])),bf=(x,k)=>F(rb(x,k),P10(k)),bv=x=>Number(x[0]*1000000n/x[1])/1e6;
const bcut=(x,k,u)=>{var t=x[0]*10n**B(k),s=grp(fx(Number(t/x[1]),k));if(t%x[1]) s+='…';else s=s.replace(/\.?0+$/,'');return u&&u[0]?u[0]+s:s;};
const row=(c,lab,h)=>({k:'pc',html:`<span class="wpg-row wpg-r${c}"><span class="wpg-chip">${lab}</span><span class="ws-m wpg-line">${h}</span></span>`});
const vis=h=>({k:'pc',html:`<span class="wpg-row wpg-vis">${h}</span>`}),cv=(c,t)=>`<span class="wpg-v wpg-${c}">${t}</span>`;
// the before (100%) and after bars on one scale; a decrease leaves a striped ghost of the part taken away
function bars(pb,la,lb){
  var mx=Math.max(100,pb),w=v=>+(v/mx*100).toFixed(2);
  return `<span class="wpg-bars" data-p="${+pb.toFixed(4)}"><span class="wpg-tr"><span class="wpg-f wpg-f0" style="width:${w(100)}%"></span><em>${la}</em></span>`+
    `<span class="wpg-tr"><span class="wpg-f wpg-f${pb>=100?1:2}" style="width:${w(pb)}%"></span>${pb<100?`<span class="wpg-gh" style="left:${w(pb)}%;width:${w(100-pb)}%"></span>`:''}<em>${lb}</em></span></span>`;
}
// a chain of values: [label, value, arrow label]
const chain=(it,ml)=>'<span class="wpg-chain">'+it.map((x,i)=>(i?`<span class="wpg-arr">${x[2]||ml}</span>`:'')+`<span class="wpg-yr wpg-y${Math.min(i,5)}"><em>${x[0]}</em>${x[1]}</span>`).join('')+'</span>';
function years(P,r,n,up,u,R,first){ // Start, Year 1, Year 2, …, Year n (the middle cut when n > 4)
  var ml='× '+dt(div(F(1000+(up?1:-1)*Math.round(r*10)),F(1000))),y=k=>[`Year ${k}`,amt(bf(pw(P,r,k,up),R),u)],it=[['Start',first||amt(F(P),u)]];
  if(n<=4) for(var k=1;k<=n;k++) it.push(y(k)); else it.push(y(1),y(2),[...y(n),sup(ml,n-2)]);
  return chain(it,ml);
}
const NM=['Mia','Leo','Ana','Sam','Zoe','Kai','Noor','Ravi','Ella','Tom'],IT=['coat','bike','tent','phone','lamp','guitar','sofa','laptop','watch','printer'],VH=['car','van','motorbike','tractor','boat'];
const an=v=>/^(8|11|18)(\.|$)|^8\d/.test(dt(v))?'an':'a',pm=up=>up?'+':'−',ID=up=>up?'increase':'decrease';
function make(z,level){
  var k=z.k,u=z.u||null,up=z.up,p=F(Math.round(z.p*10||0),10),M=up?add(H,p):sub(H,p),m=div(M,H),q={k,up,u,p,m},A,T,al='answer =',st=[],at='v',R=null,ex;
  var it=IT[z.w%10],nm=NM[z.w%10],vh=VH[z.w%5],ms=dt(m),W=F(z.W||0);
  const fin=h=>st.push({k:'pc',f:'fin',html:`<span class="wpg-row wpg-fin"><span class="ws-m">${h}</span></span>`});
  const mrow=()=>row('m','multiplier',`100% ${pm(up)} ${pt(p)} = ${pt(M)} = ${ms}`);
  if(M[0]<=0) return null;
  if(k==='mul'){
    A=m;at='d';al='multiplier =';T=`Write the multiplier for ${an(p)} ${pt(p)} ${ID(up)}.`;
    st.push(vis(bars(val(M),'100%',pt(M))),row('m','100% '+pm(up)+' '+pt(p),`100% ${pm(up)} ${pt(p)} = ${pt(M)}`),row('x','÷ 100',`${pt(M)} = ${dt(M)} ÷ 100 = ${ms}`));
    fin(`multiplier = ${cv('a',ms)}`);
  } else if(k==='id'){
    A=mul(W,m);if(!fits(A,u)) return null;Object.assign(q,{W});
    var c=z.c;
    if(c===1){T=up?`A ${it} costs ${amt(W,u)}. Its price rises by ${pt(p)}. Find the new price.`:`A ${it} costs ${amt(W,u)}. In a sale, it is reduced by ${pt(p)}. Find the sale price.`;al=up?'new price =':'sale price =';}
    else if(c===2){if(!up) return null;T=`${nm} earns ${amt(W,u)} a month and gets ${an(p)} ${pt(p)} pay rise. Find the new monthly pay.`;al='new pay =';}
    else if(c===3){T=`A town has ${amt(W)} people. The population ${up?'grows':'falls'} by ${pt(p)}. Find the new population.`;al='population =';}
    else T=`${up?'Increase':'Decrease'} ${amt(W,u)} by ${pt(p)}.`;
    st.push(vis(bars(val(M),'100% = '+amt(W,u),pt(M)+' = '+amt(A,u))),mrow(),row('x','× '+ms,`${amt(W,u)} × ${ms} = ${amt(A,u)}`));
    fin(`${al} ${cv('a',amt(A,u))}`);
  } else if(k==='pc'||k==='pl'){
    var a=F(Math.round(z.a*100),100),b=F(Math.round(z.b*100),100);if(eq(a,b)||b[0]<=0||!fits(a,u)||!fits(b,u)) return null;
    up=val(b)>val(a);var rt=div(b,a),rH=mul(rt,H),ch=up?sub(rH,H):sub(H,rH),pl=k==='pl';
    if(val(ch)<0.5||val(ch)>200) return null;
    A=rf(ch,1);R=1;ex=val(ch);at='p';Object.assign(q,{up,a,b,ch});
    var wd=pl?(up?'profit':'loss'):ID(up);al=`percentage ${wd} =`;
    if(pl) T=up?`A shop buys a ${it} for ${amt(a,u)} and sells it for ${amt(b,u)}. Find the percentage profit.`:`${nm} buys a ${it} for ${amt(a,u)} and later sells it for ${amt(b,u)}. Find the percentage loss.`;
    else T=[`The price of a ${it} ${up?'rises':'falls'} from ${amt(a,u)} to ${amt(b,u)}.`,`The population of a town ${up?'rises':'falls'} from ${amt(a)} to ${amt(b)}.`,
      `A museum had ${amt(a)} visitors in May and ${amt(b)} visitors in June.`][z.c]+` Find the percentage ${wd}.`;
    st.push(vis(bars(val(rH),amt(a,u)+' = 100%',amt(b,u)+' = ?')));
    if(pl) st.push(row('d',wd,`${amt(up?b:a,u)} − ${amt(up?a:b,u)} = ${amt(up?sub(b,a):sub(a,b),u)}`));
    st.push(row('m','multiplier',`${pl?'selling ÷ cost':'new ÷ original'} = ${dt(b)} ÷ ${dt(a)} = ${ds(rt,5)}`),
      row('p','as a %',`${ds(rt,5)} = ${ds(rH,3)}%, and ${up?ds(rH,3)+'% − 100%':'100% − '+ds(rH,3)+'%'} = ${ds(ch,3)}%`));
    if(!eq(ch,A)) st.push(row('r','1 d.p.',`${ds(ch,3)}% ≈ ${pt(A)}`));
    fin(`${al} ${cv('a',pt(A))}`);
  } else if(k==='rev'){
    var Nw=mul(W,m);A=W;if(!fits(Nw,u)||!fits(W,u)) return null;Object.assign(q,{Nw});
    var c2=z.c;
    if(c2===1){if(!up) return null;T=`After ${an(p)} ${pt(p)} pay rise, ${nm} earns ${amt(Nw,u)} a month. Find the pay before the rise.`;al='pay before =';}
    else if(c2===2){T=`After ${an(p)} ${pt(p)} ${up?'rise':'fall'}, a town has ${amt(Nw)} people. Find the population before the change.`;al='population before =';}
    else {T=up?`After ${an(p)} ${pt(p)} increase, the price of a ${it} is ${amt(Nw,u)}. Find the original price.`:`In ${an(p)} ${pt(p)} sale, a ${it} costs ${amt(Nw,u)}. Find the price before the sale.`;al='original price =';}
    st.push(vis(bars(val(M),'100% = ?',pt(M)+' = '+amt(Nw,u))),mrow(),
      row('x','÷ '+ms,`original × ${ms} = ${amt(Nw,u)}, so original = ${amt(Nw,u)} ÷ ${ms} = ${amt(W,u)}`));
    fin(`${al} ${cv('a',amt(W,u))}`);
  } else if(k==='sv'||k==='sp'){
    var p2=F(Math.round(z.p2*10),10),u2=z.up2,M2=u2?add(H,p2):sub(H,p2),m2=div(M2,H),mm=mul(m,m2),tot=mul(mm,H),vb=(x,y)=>(x?'rises':'falls')+' by '+pt(y);
    Object.assign(q,{p2,up2:u2,m2,mm});if(M2[0]<=0||eq(mm,O)) return null;
    var r1=row('m','first',`${up?'rise':'fall'} of ${pt(p)}: × ${ms}`),r2=row('n','then',`${u2?'rise':'fall'} of ${pt(p2)}: × ${dt(m2)}`);
    if(k==='sv'){
      var mid=mul(W,m);A=mul(mid,m2);if(!fits(mid,u)||!fits(A,u)) return null;Object.assign(q,{W,mid});al='final price =';
      T=`A ${it} costs ${amt(W,u)}. Its price ${vb(up,p)}, then the new price ${vb(u2,p2)}. Find the final price.`;
      st.push(vis(chain([['Start',amt(W,u)],['After 1',amt(mid,u)],['After 2',amt(A,u),'× '+dt(m2)]],'× '+ms)),r1,r2,
        row('x','× then ×',`${amt(W,u)} × ${ms} = ${amt(mid,u)}, then ${amt(mid,u)} × ${dt(m2)} = ${amt(A,u)}`));
    } else {
      var uo=val(tot)>100,ch2=uo?sub(tot,H):sub(H,tot);A=rf(ch2,1);R=1;ex=val(ch2);at='p';Object.assign(q,{uo,tot});al=`overall ${ID(uo)} =`;
      if(A[0]===0) return null;
      T=`A price ${vb(up,p)} and then ${vb(u2,p2)}. Find the overall percentage ${ID(uo)}.`;
      st.push(vis(bars(val(tot),'100%',pt(tot))),r1,r2,row('x','one multiplier',`${ms} × ${dt(m2)} = ${dt(mm)}`),
        row('p','as a %',`${dt(mm)} = ${pt(tot)}, and ${uo?pt(tot)+' − 100%':'100% − '+pt(tot)} = ${pt(ch2)}`));
      if(!eq(ch2,A)) st.push(row('r','1 d.p.',`${pt(ch2)} ≈ ${pt(A)}`));
      var nv=add(up?p:Fr.neg(p),u2?p2:Fr.neg(p2));
      st.push(row('g','not',`<s>${up?'+':'−'}${pt(p)} ${u2?'+':'−'} ${pt(p2)} = ${nv[0]<0?'−':''}${pt(Fr.abs(nv))}</s>: the second change is a percentage of the new price`));
    }
    fin(`${al} ${cv('a',at==='p'?pt(A):amt(A,u))}`);
  } else { // gold: cmp int rt yr rc (z.P start, z.r rate, z.n years)
    var P=z.P,r=z.r,n=z.n,rp=F(Math.round(r*10),10),Mg=up?add(H,rp):sub(H,rp),mg=div(Mg,H),mt=dt(mg),x=n&&pw(P,r,n,up),pop=k==='cmp'&&z.c===2,Rg=pop?0:2,Pf=F(P),ua=pop?null:u;
    Object.assign(q,{P,r,n,mg,rp,pop});
    const grow=row('m','multiplier',`100% ${pm(up)} ${pt(rp)} = ${pt(Mg)} = ${mt} each year`);
    if(k==='cmp'||k==='int'){
      var Vr=bf(x,Rg);R=Rg;ex=bv(x);q.Vr=Vr;
      if(k==='int'){A=sub(Vr,Pf);ex-=P;al='interest =';T=`${amt(Pf,u)} is saved at ${pt(rp)} compound interest per year. How much interest is earned in ${n} years?`;}
      else {A=Vr;al=pop?'population =':'value =';
        T=pop?`A town has ${amt(Pf)} people. The population ${up?'grows':'falls'} by ${pt(rp)} each year. Find the population after ${n} years, to the nearest whole number.`:
          up?`${amt(Pf,u)} is invested at ${pt(rp)} compound interest per year. Find its value after ${n} years.`:`A ${vh} is bought for ${amt(Pf,u)}. It loses ${pt(rp)} of its value each year. Find its value after ${n} years.`;}
      st.push(vis(years(P,r,n,up,ua,Rg)),grow,row('x',sup('× '+mt,n),`${amt(Pf,ua)} × ${sup(mt,n)} = ${bcut(x,4,ua)}`),row('r',pop?'nearest 1':'2 d.p.',`≈ ${amt(Vr,ua)}`));
      if(k==='int') st.push(row('d','interest',`${amt(Vr,u)} − ${amt(Pf,u)} = ${amt(A,u)}`));
    } else if(k==='rt'){
      var V=bf(x,2);A=F(r);at='p';al=up?'rate =':'percentage =';q.V=V;if(r%1) return null;
      T=up?`${amt(Pf,u)} is invested at a whole-number rate of compound interest. After ${n} years it is worth ${amt(V,u)}. Find the rate.`:
        `A ${vh} bought for ${amt(Pf,u)} is worth ${amt(V,u)} after ${n} years. It loses the same whole-number percentage of its value each year. Find the percentage.`;
      st.push(row('m','idea',`try whole-number rates: ${amt(Pf,u)} × multiplier<sup>${n}</sup> should give ${amt(V,u)}`));
      for(var t=Math.max(1,r-2);t<=r;t++){var xt=pw(P,t,n,up),vt=bf(xt,2),mtt=dt(div(F(100+(up?t:-t)),H));
        st.push(row(t===r?'a':'g','try '+t+'%',`${amt(Pf,u)} × ${sup(mtt,n)} = ${amt(vt,u)}${t===r?' ✓':val(vt)>val(V)?' (too high)':' (too low)'}`));}
    } else if(k==='yr'){
      var Tg=F(z.T),y=0,vy;at='n';al='years =';q.T=Tg;
      for(var j=1;j<=12;j++){vy=bv(pw(P,r,j,up));if(Math.abs(vy-z.T)<0.02) return null;if(!y&&(up?vy>z.T:vy<z.T)) y=j;}
      if(y<2||y>10) return null;A=F(y);q.y=y;
      T=up?`${amt(Pf,u)} is invested at ${pt(rp)} compound interest per year. After how many whole years will it first be worth more than ${amt(Tg,u)}?`:
        `A ${vh} bought for ${amt(Pf,u)} loses ${pt(rp)} of its value each year. After how many whole years will it first be worth less than ${amt(Tg,u)}?`;
      st.push(grow);
      for(var j2=Math.max(1,y-3);j2<=y;j2++){if(j2===y-3&&j2>1) st.push(row('g','…','keep multiplying by '+mt));
        st.push(row(j2===y?'a':'g','year '+j2,`${amt(Pf,u)} × ${sup(mt,j2)} = ${amt(bf(pw(P,r,j2,up),2),u)}${j2===y?' ✓ first '+(up?'above ':'below ')+amt(Tg,u):''}`));}
    } else { // rc: back to the start
      var x100=x[0]*100n;if(x100%x[1]) return null;var V2=F(Number(x100/x[1]),100),mn=F(Number(B(Mg[0])**B(n)),Number(B(Mg[1]*100)**B(n)));
      A=Pf;q.V=V2;al=up?'invested =':'value when new =';
      T=up?`After ${n} years at ${pt(rp)} compound interest, an investment is worth ${amt(V2,u)}. How much was invested?`:
        `A ${vh} loses ${pt(rp)} of its value each year. After ${n} years it is worth ${amt(V2,u)}. What was it worth when new?`;
      st.push(vis(years(P,r,n,up,u,2,'?')),grow,row('x',sup('× '+mt,n),`start × ${sup(mt,n)} = ${amt(V2,u)}`),
        row('d','÷',`start = ${amt(V2,u)} ÷ ${sup(mt,n)} = ${amt(V2,u)} ÷ ${dt(mn)} = ${amt(Pf,u)}`));
    }
    fin(`${al} ${cv('a',at==='p'?pt(A):at==='n'?A[0]+' years':amt(A,u))}`);
  }
  if(!A||A[0]<=0||val(A)>1e6) return null;
  var tx=at==='p'?pt(A):at==='d'?dt(A):at==='n'?A[0]+' years':amt(A,u);
  Object.assign(q,{u,answer:A,at,R,ex:ex==null?val(A):ex,text:T,answerText:tx,steps:st,
    html:`<span class="ws-m wpg-q">${T.replace(/(\d+(?:\.\d+)?%)/g,'<span class="wpg-pc">$1</span>')}<span class="wpg-al">${al}</span></span>`,
    answerHtml:`<span class="ws-m wpg-a">${tx}</span>`});
  q.check=input=>check(q,input);
  return q;
}
function check(q,s){
  const no=(kind,feedback)=>({correct:false,kind,feedback});
  s=String(s==null?'':s).toLowerCase().trim().replace(/(\d),(?=\d{3}(\D|$))/g,'$1');
  var t=q.at,A=q.answer,o=s,pc=/%|per ?cent/.test(s);
  s=s.replace(/%|per ?cent/g,'').replace(/[£$€]|[a-z]+/g,' ').replace(/^\s*=/,'').trim();
  if(!s&&o) return no('parse','Type the answer as a number, for example 276, 2813.77 or 12.5.');
  if(pc&&t!=='p') return no('parse',t==='d'?'A multiplier is a decimal, so leave off the % sign (107% is 1.07).':'This answer is '+(t==='n'?'a number of years':'an amount')+', so leave off the % sign.');
  var r=L.readNumber(s);
  if(r.err) return no('parse',r.err);
  var x=r.n;
  if(x[0]<0&&eq(Fr.abs(x),A)) return no('form','The size is right. The question already says which way it changes, so leave off the minus sign.');
  if(eq(x,A)) return /\//.test(s)?no('form','Right value. Now write it as a decimal.'):{correct:true,feedback:'Correct!'};
  if(q.R!=null){var e=Math.abs(val(x)-q.ex),h=P10(-q.R);
    if(e<h/2+1e-9&&dp(x)>q.R) return no('round','Nearly there: round it to '+(q.R?q.R+' decimal place'+(q.R>1?'s':''):'the nearest whole number')+'.');
    if(e<h+1e-9&&Math.abs(val(x)-val(A))<h*1.01) return no('round','Check the rounding: look at the next digit, and round up if it is 5 or more.');}
  return no('wrong',diag(q,x));
}
function diag(q,x){
  var k=q.k,u=q.u,up=q.up,p=q.p,m=q.m,ms=dt(m),tol=q.R!=null?P10(-q.R)*0.51:isM(u)?0.0051:q.pop||k==='rev'&&!u?0.51:1e-9;
  const is=v=>Math.abs(val(x)-(typeof v==='number'?v:val(v)))<tol,om=up?sub(O,div(p,H)):add(O,div(p,H));
  if(k==='mul'){
    if(is(div(p,H))) return `That is ${pt(p)} as a decimal. The multiplier keeps the whole 100% too: 100% ${pm(up)} ${pt(p)} = ${pt(mul(m,H))} = ${ms}.`;
    if(is(mul(m,H))) return `${pt(mul(m,H))} is right as a percentage. Divide it by 100 to make the multiplier.`;
    if(is(om)) return `That is the multiplier for a${up?' decrease':'n increase'}. This question ${up?'increases, so add to':'decreases, so take away from'} 100%.`;
    if(is(up?add(O,div(p,F(10))):sub(O,div(p,F(10))))) return `${pt(p)} is ${dt(div(p,H))} as a decimal, not ${dt(div(p,F(10)))}: divide the percentage by 100.`;
    return `Start from 100%, ${up?'add':'take away'} ${pt(p)}, then divide by 100.`;
  }
  if(k==='id'){var W=q.W;
    if(is(mul(W,div(p,H)))) return `That is the ${ID(up)} only. Multiply by ${ms} to get the new amount in one step.`;
    if(is(mul(W,om))) return `That ${up?'decreases':'increases'} the amount. For a${up?'n increase':' decrease'} of ${pt(p)} the multiplier is ${ms}.`;
    if(is(up?add(W,p):sub(W,p))) return `${pt(p)} is not the number ${dt(p)}. Multiply ${amt(W,u)} by ${ms}.`;
    return `Look again: the multiplier is ${ms}, so work out ${amt(W,u)} × ${ms}.`;
  }
  if(k==='pc'||k==='pl'){var a=q.a,b=q.b,d=up?sub(b,a):sub(a,b),wd=k==='pl'?'cost price':'original value';
    if(is(d)) return `That is the actual ${k==='pl'?(up?'profit':'loss'):'change'}, not the percentage. Divide it by the ${wd}, then × 100.`;
    if(is(mul(div(d,b),H))) return `Divide by the ${wd}, ${amt(a,u)}, not by ${amt(b,u)}.`;
    if(is(mul(div(b,a),H))) return `That is the new value as a percentage of the old one. Now find how far it is from 100%.`;
    if(is(div(d,a))||is(div(b,a))) return `That is a decimal. Multiply by 100 to make a percentage, then compare with 100%.`;
    return `Look again: ${dt(b)} ÷ ${dt(a)} gives the multiplier; turn it into a percentage and compare it with 100%.`;
  }
  if(k==='rev'){var Nw=q.Nw;
    if(is(mul(Nw,om))) return `The ${pt(p)} is a percentage of the original, not of ${amt(Nw,u)}. Divide ${amt(Nw,u)} by ${ms} instead.`;
    if(is(mul(Nw,m))) return `You multiplied by ${ms}. To go back to the original, divide: ${amt(Nw,u)} ÷ ${ms}.`;
    return `Look again: original × ${ms} = ${amt(Nw,u)}, so divide ${amt(Nw,u)} by ${ms}.`;
  }
  if(k==='sv'||k==='sp') var add2=add(up?p:Fr.neg(p),q.up2?q.p2:Fr.neg(q.p2)),nope=`Percentage changes do not add up: the second change is a percentage of the new price. Multiply: ${ms} × ${dt(q.m2)}.`;
  if(k==='sv'){
    if(is(mul(q.W,add(O,div(add2,H))))) return nope;
    if(is(q.mid)) return `That is after the first change only. Now multiply by ${dt(q.m2)}.`;
    return `Look again: ${amt(q.W,u)} × ${ms} × ${dt(q.m2)}.`;
  }
  if(k==='sp'){
    if(is(Fr.abs(add2))) return nope;
    if(is(q.tot)) return `${pt(q.tot)} is the final price as a percentage of the first. Now find how far it is from 100%.`;
    if(is(q.mm)) return `${dt(q.mm)} is the overall multiplier. Write it as a percentage, then compare with 100%.`;
    return `Look again: multiply ${ms} × ${dt(q.m2)}, write it as a percentage and compare with 100%.`;
  }
  var P=q.P,n=q.n,mg=q.mg,mt=dt(mg),Pf=F(P),f=e=>P*Math.pow(val(mg),e),simple=P*(1+(up?1:-1)*n*val(q.rp)/100),pw2=sup(mt,n);
  if(k==='cmp'||k==='int'){var I=k==='int'?P:0;
    if(is(simple-I)) return `That is simple ${up?'interest':'loss'}, the same amount every year. Compound means each year's change is on the new value: × ${pw2}.`;
    if(is(P*val(mg)*n-I)) return `Use a power: multiply by ${mt} ${n} times (× ${pw2}), not × ${n}.`;
    if(k==='cmp'&&is(Math.abs(f(n)-P))) return `That is how much it ${up?'grew':'lost'}. The question asks for the ${q.pop?'population':'value'} after ${n} years.`;
    if(k==='int'&&is(f(n))) return `That is the total value. The interest is the extra: take away ${amt(Pf,u)}.`;
    if(is(f(n-1)-I)||is(f(n+1)-I)) return `Check the number of years: multiply by ${mt} exactly ${n} times.`;
    if(!up&&is(P*Math.pow(2-val(mg),n))) return `This value goes down, so the multiplier is ${mt}, less than 1.`;
    return `Look again: ${amt(Pf,q.pop?null:u)} × ${pw2}${k==='int'?', take away '+amt(Pf,u):''}, then round.`;
  }
  if(k==='rt'){
    if(is(Math.abs(val(q.V)/P-1)*100/n)) return `Dividing the total change by ${n} ignores the compounding. Try whole-number rates: ${amt(Pf,u)} × multiplier<sup>${n}</sup>.`;
    return `Try whole-number rates one at a time: work out ${amt(Pf,u)} × (1 ${pm(up)} rate ÷ 100)<sup>${n}</sup> and compare it with ${amt(q.V,u)}.`;
  }
  if(k==='yr'){var y=q.y,w=up?'more':'less';
    if(is(y-1)) return `Not yet: after ${y-1} years it is worth ${amt(bf(pw(P,q.r,y-1,up),2),u)}, which is not ${w} than ${amt(q.T,u)}.`;
    if(is(y+1)) return `Too far: after ${y} years it is already ${amt(bf(pw(P,q.r,y,up),2),u)}.`;
    return `Work it out year by year: multiply by ${mt} each year until the value is ${w} than ${amt(q.T,u)}.`;
  }
  var V=val(q.V);
  if(is(V*Math.pow(val(mg),n))) return `You multiplied. To go back to the start, divide: ${amt(q.V,u)} ÷ ${pw2}.`;
  if(is(V*Math.pow(2-val(mg),n))) return `The ${pt(q.rp)} is of each year's starting value, so you cannot take it off ${amt(q.V,u)}. Divide by ${pw2}.`;
  if(is(V/(1+(up?1:-1)*n*val(q.rp)/100))) return `That undoes simple interest. Compound interest multiplies by ${mt} each year, so divide by ${pw2}.`;
  return `Look again: start × ${pw2} = ${amt(q.V,u)}, so divide ${amt(q.V,u)} by ${pw2}.`;
}
// levels
const T=(w,mk)=>({w,make:mk}),MO=r=>r.pick([['£'],['$'],['€']]),PB=[3,4,5,6,8,12,15,16,18,20,22,25,30,35,40,45,2.5,7.5,12.5,17.5];
const MW=r=>r.pick([r.int(2,60)*10,r.int(1,40)*25,r.int(2,30)*100,r.int(12,99)*5]),ST=r=>r.pick([r.int(2,40)*100,r.int(1,20)*500,r.int(5,30)*1000]);
const ud=r=>r()<0.5;
var levels={
  bronze:{label:'Bronze',templates:[
    T(2,r=>({k:'mul',up:ud(r),p:r.pick([2,3,4,5,6,7,8,9,12,15,20,25,30,35,40,60,2.5,17.5,0.5,150])})),
    T(4,r=>{var c=r.int(0,3),up=c===2||ud(r);return {k:'id',up,c,p:r.pick(PB),W:c===3?r.int(12,99)*100:MW(r),u:c===3?null:c===0&&r()<0.3?r.pick([['',' kg'],['',' m'],['',' km']]):MO(r),w:r.int(0,99)};}),
    T(4,r=>{var c=r.int(0,2),a,b;
      if(c===0){a=r.int(4,80)*5;b=ud(r)?a*(100+r.pick([10,20,25,30,40,50,15,35,60,-10,-20,-25,-30,-40,-15,-5,5]))/100:a+r.int(-Math.floor(a*0.6),Math.floor(a*0.8));}
      else if(c===1){a=r.int(20,99)*100;b=a+r.int(-30,30)*50;} else {a=r.int(800,3000);b=a+r.int(-400,600);}
      return {k:'pc',c,a,b,u:c?null:MO(r),w:r.int(0,99)};})
  ]},
  silver:{label:'Silver',templates:[
    T(4,r=>{var c=r.int(0,3)%3,up=c===1||ud(r);return {k:'rev',c,up,p:r.pick([5,10,15,20,25,30,35,40,12,8,4,2.5,17.5,60]),W:c===2?r.int(10,99)*100:MW(r),u:c===2?null:MO(r),w:r.int(0,99)};}),
    T(2,r=>({k:'sv',up:ud(r),p:r.pick([5,10,15,20,25,30,40,50]),up2:ud(r),p2:r.pick([5,10,15,20,25,30,40]),W:r.pick([r.int(2,40)*10,r.int(1,30)*20,r.int(2,20)*50]),u:MO(r),w:r.int(0,99)})),
    T(2,r=>{var up=ud(r),p=r.pick([5,10,15,20,25,30,40,50]),same=r()<0.4;return {k:'sp',up,p,up2:same?!up:ud(r),p2:same?p:r.pick([5,10,15,20,25,30,40])};}),
    T(3,r=>{var a=r.pick([r.int(4,80)*5,r.int(10,300)]),b=ud(r)?a*(100+r.pick([10,20,25,30,40,50,15,35,60,-10,-20,-25,-30,-40,-15]))/100:a+r.int(-Math.floor(a*0.6),Math.floor(a*0.8));
      return {k:'pl',a,b,u:MO(r),w:r.int(0,99)};})
  ]},
  gold:{label:'Gold',templates:[
    T(3,r=>{var c=r.int(0,2),up=c===0||c===2&&r()<0.75;
      if(c===0) return {k:'cmp',c,up,P:ST(r),r:r.pick([1.5,2,2.5,3,3.5,4,4.5,5,6,7]),n:r.int(2,10),u:MO(r)};
      if(c===1) return {k:'cmp',c,up,P:r.int(8,40)*1000,r:r.pick([8,10,12,15,18,20,25]),n:r.int(2,6),u:MO(r),w:r.int(0,99)};
      return {k:'cmp',c,up,P:r.int(5,90)*1000+r.int(0,9)*100,r:r.pick(up?[1.2,1.5,2,2.5,3,4]:[0.8,1,1.5,2,3]),n:r.int(3,10)};}),
    T(1,r=>({k:'int',up:true,P:r.int(10,100)*100,r:r.pick([1.5,2,2.5,3,3.5,4,5,6]),n:r.int(2,8),u:MO(r)})),
    T(2,r=>ud(r)?{k:'rt',up:true,P:ST(r),r:r.int(2,9),n:r.int(2,5),u:MO(r)}:{k:'rt',up:false,P:r.int(8,40)*1000,r:r.int(5,25),n:r.int(2,4),u:MO(r),w:r.int(0,99)}),
    T(2,r=>{var up=ud(r),P=up?ST(r):r.int(8,40)*1000;return {k:'yr',up,P,r:r.pick(up?[2,2.5,3,4,5,6,8]:[10,12,15,20,25]),T:Math.round(P*(up?10+r.int(1,6):r.int(3,8))/1000)*100,u:MO(r),w:r.int(0,99)};}),
    T(2,r=>{if(ud(r)){var n=r()<0.7?2:3;return {k:'rc',up:true,n,P:n===2?r.int(10,200)*100:r.int(1,5)*10000,r:r.int(2,8),u:MO(r)};}
      return {k:'rc',up:false,n:2,P:r.int(5,40)*1000,r:r.pick([5,10,15,20,25]),u:MO(r),w:r.int(0,99)};})
  ]}
};
L.register({
  id:'percentage-change',
  title:'Percentage change',
  equation:true,
  tip:'Answers like <kbd>276</kbd>, <kbd>£2813.77</kbd>, <kbd>12.5%</kbd>, <kbd>1.07</kbd> or <kbd>4 years</kbd>; units are optional.',
  instruction:{bronze:'Use a multiplier for each question. Give money to 2 decimal places and percentages to 1 decimal place where needed.',
    silver:'Use multipliers. Give money to 2 decimal places and percentages to 1 decimal place where needed.',
    gold:'Use multipliers and powers; a calculator helps. Give money to 2 decimal places and percentages to 1 decimal place where needed.'},
  levels,util:{bars,pw,rb},
  make:(z,level)=>z&&make(z,level)
});
})();
