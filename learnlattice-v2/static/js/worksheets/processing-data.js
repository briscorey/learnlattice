/* Skill (Science skills, Grades 6–9): processing data (MYP Sciences Criterion C). Results tables with three repeats.
 Bronze mean and range of repeats, variables and units from the header; silver the anomaly, the mean without it,
 percentage change, the trend; gold percentage error, uncertainty (± half the range), significant figures, line graph
 or bar chart (the key draws it), a rate. Values are whole numbers of the data's last decimal place, so every answer is
 exact integer arithmetic with half-up rounding. Tests: tests/worksheets-processing-data.test.js */
(()=>{
'use strict';
var L=typeof module!=='undefined'&&module.exports?require('./engine.js'):window.LLWS;
const P=k=>Math.pow(10,k),fx=(n,d)=>(n/P(d)).toFixed(d),S=a=>a.reduce((x,y)=>x+y,0),ab=Math.abs,mx=a=>Math.max(...a),mn=a=>Math.min(...a);
// num/den (num ≥ 0) rounded half-up to k d.p.: [whole number of 10^-k, tie]
const rd=(num,den,k)=>{var x=num*P(k),q=Math.floor(x/den),r=x-q*den;return [q+(2*r>=den?1:0),2*r===den];};
const ex=(num,den,k)=>num*P(k)%den===0,dots=(num,den,k)=>ex(num,den,k)?fx(num*P(k)/den,k):fx(Math.floor(num*P(k+2)/den),k+2)+'…';
const md=d=>Math.max(1,d),dpw=k=>k+' decimal place'+(k>1?'s':'');
// contexts: iv/dv names, units (shown, and what a student may type), the x values or categories, the decimal places
// of the data and a model of the true value (real units, s = a random scale)
const U={c:[/^(°?c|°|degrees?( c| celsius)?|celsius)$/,'°C'],s:[/^(s|secs?|seconds?)$/,'s'],cm:[/^(cm|centimet(re|er)s?)$/,'cm'],o:[/^(ω|ohms?)$/,'Ω'],
  lx:[/^(lux|lx)$/,'lux'],b:[/^((oxygen )?(bubbles? ?)?(\/|per) ?min(ute)?|bubbles?)$/,'bubbles/min'],v:[/^(m\/s|ms-1|m s-1|m ?s\^-1|met(re|er)s? per second)$/,'m/s']};
const CX={
  T:{ys:'Mean time (s)',lead:'A student timed how long sugar takes to dissolve in water at different temperatures.',iv:'water temperature',iu:U.c,dv:'time to dissolve',du:U.s,ik:/temp/,dk:/time|dissol/,xs:[20,30,40,50,60,70],d:0,f:(x,s)=>130*s*Math.pow(.8,(x-20)/10)},
  W:{ys:'Mean resistance (Ω)',lead:'A student measured the resistance of different lengths of the same wire.',iv:'length of wire',iu:U.cm,dv:'resistance',du:U.o,ik:/length/,dk:/resist/,xs:[10,20,30,40,50,60],d:2,f:(x,s)=>.06*s*x},
  P:{ys:'Mean bubbles per minute',lead:'A student counted the oxygen bubbles given off by pondweed at different light intensities.',iv:'light intensity',iu:U.lx,dv:'oxygen bubbles per minute',du:U.b,ik:/light|intens/,dk:/bubble|oxygen/,xs:[1000,2000,3000,4000,5000,6000],d:0,f:(x,s)=>45*s*x/(x+2500)},
  R:{ys:'Mean speed (m/s)',lead:'A student let a toy car roll down a ramp from different heights and measured its speed at the bottom.',iv:'ramp height',iu:U.cm,dv:'speed at the bottom',du:U.v,ik:/height/,dk:/speed/,xs:[10,20,30,40,50,60],d:2,f:(x,s)=>.7*s*Math.sqrt(.196*x)},
  CL:{ys:'Mean bubbles per minute',lead:'A student counted the oxygen bubbles given off by pondweed under different colours of light.',iv:'colour of light',dv:'oxygen bubbles per minute',du:U.b,cats:['red','blue','green','yellow'],v:[24,27,7,13],d:0},
  CS:{ys:'Mean speed (m/s)',lead:'A student measured the speed of a toy car at the bottom of ramps covered with different surfaces.',iv:'ramp surface',dv:'speed at the bottom',du:U.v,cats:['plastic','wood','sandpaper','carpet'],v:[2.4,2.1,1.6,1.2],d:2},
  CT:{ys:'Mean time (s)',lead:'A student timed how long different types of sugar take to dissolve in water at 40 °C.',iv:'type of sugar',dv:'time to dissolve',du:U.s,cats:['icing sugar','caster sugar','granulated sugar','sugar cube'],v:[20,35,55,130],d:0}
};
const KN=[['A student measured the boiling point of water three times.','Boiling point of water','°C',1,1000,[975,995],'the accepted value at sea level is 100 °C'],
  ['A student used a pendulum to measure g, the acceleration due to gravity, three times.','Acceleration due to gravity','m/s²',2,981,[940,1020],'the accepted value is 9.81 m/s²'],
  ['A student measured the density of an aluminium block three times.','Density of aluminium','g/cm³',2,270,[255,285],'the accepted value is 2.70 g/cm³'],
  ['A student measured the speed of sound in air three times.','Speed of sound in air','m/s',0,343,[320,365],'the accepted value at 20 °C is 343 m/s']];
const cap=t=>t[0].toUpperCase()+t.slice(1),hd=(t,u)=>cap(t)+(u?` (${u[1]})`:''),xl=(X,x)=>X.cats?x:x+' '+X.iu[1];
const means=z=>z.rows.map(r=>rd(S(r),3*P(z.d),md(z.d))[0]);
// a results table: n rows, three repeats each (spread at most 7 %), means strictly up or down with clear gaps
function table(r,c,n){
  var X=CX[c],s=r.int(80,120)/100,k0=X.cats?0:r.int(0,X.xs.length-n),xs=X.cats?X.cats.slice(0,n):X.xs.slice(k0,k0+n),d=X.d,rows=[];
  for(var i=0;i<n;i++){var v=(X.cats?X.v[i]*s:X.f(xs[i],s))*P(d),row=[];for(var j=0;j<3;j++) row.push(Math.round(v*(1+(r()-.5)*.06)));
    if(mx(row)-mn(row)>Math.max(1,.07*v)) return null;rows.push(row);}
  if(!X.cats) for(i=1;i<n;i++){var a=S(rows[i-1]),b=S(rows[i]);if((b-a)*(X.f(70,1)-X.f(10,1))<=0||ab(b-a)<.04*mx([a,b])) return null;}
  return {c,xs,rows,d};
}
function anomaly(r,z){ // one repeat clearly out of line: 25–45 % away from the mean of the other two
  var i=r.int(0,z.rows.length-1),t=r.int(0,2),row=z.rows[i],o=row.filter((x,j)=>j!==t),m=S(o)/2,a=Math.round(m*(1+(r()<.5?-1:1)*r.int(25,45)/100));
  row[t]=a;return Object.assign(z,{i,t});
}
// HTML: a span grid (it sits inside the online page's label). o.m: 1 means shown, 2 the asked row shows "?";
// o.h row to colour, o.a [row, trial] the anomaly, o.e [row] its lowest and highest repeats marked
function grid(z,o){
  var X=CX[z.c],M=means(z),c=o.m?5:4;
  return `<span class="wpd-tb" style="--c:${c}" aria-hidden="true"><b class="wpd-iv" style="grid-row:span 2">${hd(X.iv,X.iu)}</b><b class="wpd-dv" style="grid-column:span ${c-1}">${hd(X.dv,X.du)}</b>`+
    '<b class="wpd-tr">Trial 1</b><b class="wpd-tr">Trial 2</b><b class="wpd-tr">Trial 3</b>'+(o.m?'<b class="wpd-mh">Mean</b>':'')+
    z.rows.map((row,i)=>{var h=o.h===i?' wpd-hl':'';return `<i class="wpd-x${h}">${z.xs[i]}</i>`+row.map((v,j)=>`<i class="wpd-t${h}${o.a&&o.a[0]===i&&o.a[1]===j?' wpd-an':''}${o.e&&o.e[0]===i?(v===mx(row)?' wpd-hi':v===mn(row)?' wpd-lo':''):''}">${fx(v,z.d)}</i>`).join('')+
      (o.m?`<i class="wpd-m${h}">${o.m===2&&i===o.h?'?':fx(M[i],md(z.d))}</i>`:'');}).join('')+'</span>';
}
const ttext=(z,m,q)=>{var X=CX[z.c],M=means(z);return `Results: ${hd(X.iv,X.iu)} | ${hd(X.dv,X.du)}, trials 1 to 3${m?' and mean':''}. `+
  z.rows.map((row,i)=>`${z.xs[i]}: ${row.map(v=>fx(v,z.d)).join(', ')}${m?', mean '+(i===q?'?':fx(M[i],md(z.d))):''}`).join('; ')+'.';};
// a graph of the means: line graph (numbers on a scale) or bar chart (categories)
function graph(z){
  var X=CX[z.c],k=md(z.d),v=means(z).map(m=>m/P(k)),n=v.length,top0=mx(v),p=P(Math.floor(Math.log10(top0/5))),st=[1,2,2.5,5,10].map(x=>x*p).find(x=>x*5>=top0),top=Math.ceil(top0/st)*st;
  var W=300,H=196,l=46,t=10,pw=W-l-10,ph=H-t-50,Y=y=>+(t+ph*(1-y/top)).toFixed(1),Xp=i=>+(l+pw*(i+.5)/n).toFixed(1),o='';
  for(var g=0;g<=Math.round(top/st);g++){var y=Y(g*st);o+=`<line class="wpd-gl" x1="${l}" x2="${W-10}" y1="${y}" y2="${y}"/><text class="wpd-yt" x="${l-5}" y="${y+4}">${+(g*st).toFixed(3)}</text>`;}
  if(X.cats) v.forEach((y,i)=>{o+=`<rect class="wpd-bar wpd-b${i}" x="${+(Xp(i)-pw/n*.32).toFixed(1)}" y="${Y(y)}" width="${+(pw/n*.64).toFixed(1)}" height="${+(t+ph-Y(y)).toFixed(1)}"/>`;});
  else o+=`<polyline class="wpd-ln" points="${v.map((y,i)=>Xp(i)+','+Y(y)).join(' ')}"/>`+v.map((y,i)=>`<path class="wpd-pt" d="M${Xp(i)-4} ${Y(y)-4}l8 8m0-8l-8 8"/>`).join('');
  o+=z.xs.map((x,i)=>`<text class="wpd-xt" x="${Xp(i)}" y="${t+ph+15}">${X.cats?x.replace(' sugar',''):x}</text>`).join('');
  return `<svg class="wpd-gr" viewBox="0 0 ${W} ${H}" aria-hidden="true">${o}<path class="wpd-ax" d="M${l} ${t}V${t+ph}H${W-10}"/>`+
    `<text class="wpd-at" x="${l+pw/2}" y="${H-12}">${hd(X.iv,X.iu)}</text><text class="wpd-at" transform="translate(12 ${t+ph/2}) rotate(-90)">${X.ys}</text></svg>`;
}
const row=(c,lab,h)=>({k:'pd',html:`<span class="wpd-row wpd-r${c}"><span class="wpd-chip">${lab}</span><span class="ws-m wpd-line">${h}</span></span>`}),vis=h=>({k:'pd',html:`<div class="wpd-row wpd-vis">${h}</div>`});
const strip=(row,a)=>`<span class="wpd-strip">${row.map(v=>`<i${v===a?' class="wpd-an"':''}>${v}</i>`).join('')}</span>`;
const INC=/^(it )?(increases?|increasing|goes up|gets (bigger|larger|higher|longer|greater)|rises|grows|up|higher|bigger|larger|more)$/,DEC=/^(it )?(decreases?|decreasing|goes down|gets (smaller|lower|shorter|less)|falls|drops|down|lower|smaller|less|shorter)$/;
function make(z){
  var k=z.k,q={k,z},X=CX[z.c],st=[],A,at,ah,ask,txt,pic,lead,dt,slips=[],hint,num=1,dp,more=1;
  const fin=h=>st.push({k:'pd',html:`<span class="wpd-row wpd-fin"><span class="ws-m">${h}</span></span>`});
  if(X){var d=z.d,M=means(z),K=md(d),rr=z.rows,i=z.i,R=rr[i];lead=X.lead;}
  const x=i=>xl(X,z.xs[i]),fr=`for ${X&&X.iv} = `;
  if(k==='mean'){var s=S(R);A=M[i];dp=K;
    ask=`Work out the mean ${X.dv} ${fr}${x(i)}. Give your answer to ${dpw(K)}.`;dt=ttext(z,1,i);pic=grid(z,{m:2,h:i});
    st.push(vis(grid(z,{m:0,h:i})),row('s','add',`${R.map(v=>fx(v,d)).join(' + ')} = ${fx(s,d)}`),row('d','÷ 3',`${fx(s,d)} ÷ 3 = ${dots(s,3*P(d),K)}${ex(s,3*P(d),K)?'':` = <b>${fx(A,K)}</b> (${K} d.p.)`}`));
    q.rnd=!ex(s,3*P(d),K);slips=[[s/P(d),'That is the total of the repeats. Now divide by 3.'],[s/P(d)/2,'There are 3 repeats, so divide by 3.']];hint='Add the three repeats, then divide by 3.';
  } else if(k==='range'){A=mx(R)-mn(R);if(!A) return null;dp=d;
    ask=`Work out the range of the repeats ${fr}${x(i)}.`;dt=ttext(z,0);pic=grid(z,{h:i});
    st.push(vis(grid(z,{h:i,e:[i]})),row('o','ends',`largest ${fx(mx(R),d)}, smallest ${fx(mn(R),d)}`),row('d','subtract',`${fx(mx(R),d)} − ${fx(mn(R),d)} = ${fx(A,d)}`));
    slips=[[mx(R)/P(d),'That is the largest repeat. Range = largest − smallest.'],[mn(R)/P(d),'That is the smallest repeat. Range = largest − smallest.']];hint='Range = largest repeat − smallest repeat.';
  } else if(k==='var'){var w=z.w,dv=w%2,nm=dv?X.dv:X.iv,u=dv?X.du:X.iu;num=0;
    ask=['What is the independent variable?','What is the dependent variable?','What is the unit of the independent variable?','What is the unit of the dependent variable?'][w];dt=ttext(z,0);pic=grid(z,{});
    at=w<2?nm:u[1];q.word=w<2?[dv?X.dk:X.ik,dv?X.ik:X.dk]:[u[0],(dv?X.iu:X.du)[0]];
    q.other=w<2?(dv?'That is the independent variable: the one the student changed.':'That is the dependent variable: the one the student measured.'):'That is the unit of the other variable.';
    q.hint=w<2?`The ${dv?'dependent variable is what the student measured: the heading over the repeats':'independent variable is what the student changed: the first column'}.`:`Units are in brackets in the heading${dv?' over the repeats':' of the first column'}.`;
    st.push(row(dv?'m':'s',dv?'measured':'changed',`The ${dv?'dependent':'independent'} variable is the one the student ${dv?'measured':'changed'}: the heading ${dv?'over the three repeats':'of the first column'}, ${hd(nm,u)}.`));
    if(w>1) st.push(row('a','unit',`The unit is in the brackets: ${u[1]}`));
  } else if(k==='anom'||k==='anmean'){var t=z.t,a=R[t],o=R.filter((v,j)=>j!==t),om=S(o)/2,sp=0;
    rr.forEach((r2,j)=>{if(j!==i) sp=Math.max(sp,mx(r2)-mn(r2));});
    if(ab(a-om)<.2*om||ab(a-om)<4*(sp+1)||mx(o)-mn(o)>Math.max(1,.07*om)||a<=0||rr.some((r2,j)=>r2.some((v,u)=>v===a&&(j!==i||u!==t)))) return null;
    dt=ttext(z,0);pic=grid(z,{});st.push(vis(grid(z,{a:[i,t],h:i})),row('o','out of line',`${fr}${x(i)} the repeats are ${R.map(v=>fx(v,d)).join(', ')}: ${fx(a,d)} is far from the other two`));
    if(k==='anom'){A=a;dp=d;ask='One result in the table is anomalous. Which value is it?';
      st.push(row('a','anomaly','repeat it, or leave it out of the mean'));hint='Look along each row for one repeat far from the other two.';q.other='That result fits with the other repeats in its row.';}
    else{var s2=S(o);if(K===d&&s2%2) return null;A=s2*P(K-d)/2;dp=K;
      ask=`One result in the table is anomalous. Find it, then work out the mean of its row without it. Give your answer to ${dpw(K)}.`;
      st.push(row('s','add the rest',`${o.map(v=>fx(v,d)).join(' + ')} = ${fx(s2,d)}`),row('d','÷ 2',`${fx(s2,d)} ÷ 2 = ${fx(A,K)}`));
      slips=[[S(R)/P(d)/3,'That mean still includes the anomaly. Leave it out.'],[a/P(d),'That is the anomaly. Leave it out and find the mean of the other two repeats.'],[s2/P(d)/3,'Only 2 repeats are left, so divide by 2.']];hint='Find the repeat that is far from the other two, then take the mean of the two that are left.';}
    q.an=[fx(a,d),strip(R.map(v=>fx(v,d)),fx(a,d))];
  } else if(k==='pc'){var j=z.j,m1=M[i],m2=M[j],up=m2>m1,c2=rd(ab(m2-m1)*100,m1,1);if(c2[1]||c2[0]<50) return null;A=c2[0];dp=1;
    var wd=up?'increase':'decrease';ask=`Use the means. Work out the percentage ${wd} in ${X.dv} from ${x(i)} to ${x(j)}. Give your answer to 1 decimal place.`;dt=ttext(z,1);pic=grid(z,{m:1});
    st.push(row('o','change',`${fx(mx([m1,m2]),K)} − ${fx(mn([m1,m2]),K)} = ${fx(ab(m2-m1),K)}`),row('d','÷ start',`${fx(ab(m2-m1),K)} ÷ ${fx(m1,K)} × 100 = ${dots(ab(m2-m1)*100,m1,1)}%`));
    slips=[[ab(m2-m1)/P(K),'That is the change. Divide it by the starting mean, then × 100.'],[ab(m2-m1)*100/m2,`Divide by the starting mean (${x(i)}), not the final one.`],[m2*100/m1,'That is the new mean as a percentage of the old. Take away 100.']];
    hint='Percentage change = change ÷ starting value × 100.';q.pct=q.rnd=1;q.neg=!up;
  } else if(k==='trend'){var up2=M[1]>M[0];num=0;at=up2?'increases':'decreases';q.re=[up2?INC:DEC,up2?DEC:INC];
    ask=`Complete the sentence with one word: "As the ${X.iv} increases, the ${X.dv} ____."`;dt=ttext(z,1);pic=grid(z,{m:1});
    st.push(row('o','means',`${M.map(m=>fx(m,K)).join(', ')}: they get ${up2?'bigger':'smaller'}`),vis(graph(z)));
    q.other=`Look at the means: as the ${X.iv} goes up, do they get bigger or smaller?`;q.hint='Use one word: increases or decreases.';
  } else if(k==='graph'){num=0;var cat=!!X.cats;at=cat?'bar chart':'line graph';q.re=[cat?/bar|column/:/line/,cat?/line/:/bar|column/];
    ask='Should these results go on a line graph or a bar chart? Choose, then plot the means.';dt=ttext(z,1);pic=grid(z,{m:1})+'<span class="wpd-paper"></span>';
    st.push(row('o','variable',cat?`The ${X.iv} is a set of categories, not numbers on a scale: draw a bar chart, with gaps between the bars.`:`The ${X.iv} is a number on a continuous scale: plot the points and draw a line graph.`),vis(graph(z)),
      row('a','axes',`independent variable on the x-axis, mean ${X.dv} on the y-axis`));
    q.other=cat?`The ${X.iv} is categories, not numbers on a scale.`:`The ${X.iv} is measured on a continuous scale.`;q.hint='Type line graph or bar chart.';q.gr=graph(z);
  } else if(k==='unc'){var g=mx(R)-mn(R);if(!g) return null;A=g*5;dp=d+1;if(A%10===0){A/=10;dp=d;}
    ask=`Work out the uncertainty in the mean ${fr}${x(i)}, as ± half the range of the repeats.`;dt=ttext(z,0);pic=grid(z,{h:i});
    st.push(vis(grid(z,{h:i,e:[i]})),row('o','range',`${fx(mx(R),d)} − ${fx(mn(R),d)} = ${fx(g,d)}`),row('d','half',`${fx(g,d)} ÷ 2 = ${fx(A,dp)}`));
    slips=[[g/P(d),'That is the whole range. The uncertainty is half of it.']];hint='Uncertainty = ± (largest − smallest) ÷ 2.';q.pm=1;
  } else if(k==='sf'){var s3=S(R),id=String(Math.floor(mn(R)/P(d))).length,cal;
    A=rd(s3,3*P(d),d)[0];dp=d;
    if(s3%3===0||mn(R)<P(d)||R.concat(A).some(v=>String(Math.floor(v/P(d))).length!==id||!d&&v%10===0)) return null;
    var sf=id+d;cal=String(+(s3/3/P(d)).toPrecision(10));q.sf=1;
    ask=`A calculator gives the mean ${fr}${x(i)} as ${cal}. Write the mean to the same number of significant figures as the data.`;dt=ttext(z,0);pic=grid(z,{h:i});
    st.push(row('o','data',`the repeats ${R.map(v=>fx(v,d)).join(', ')} each have ${sf} significant figures`),row('d','round',`${cal} to ${sf} significant figures = ${fx(A,d)}`));
    hint=`Count the significant figures in the repeats, then round ${cal} to that many.`;q.sfn=sf;q.rnd=1;
  } else if(k==='perr'){var E=KN[z.c],d4=E[3],k4=md(d4),r4=z.rows[0],m4=rd(S(r4),3*P(d4),k4)[0],kv=E[4]*P(k4-d4),df=ab(m4-kv),pe=rd(df*100,kv,1);
    if(!df||pe[1]||mx(r4)-mn(r4)>.03*E[4]) return null;A=pe[0];dp=1;lead=E[0];
    dt=`Results: ${E[1]} (${E[2]}), trials 1 to 3 and mean: ${r4.map(v=>fx(v,d4)).join(', ')}, mean ${fx(m4,k4)}.`;
    pic=`<span class="wpd-tb" style="--c:4" aria-hidden="true"><b class="wpd-dv" style="grid-column:span 4">${E[1]} (${E[2]})</b><b class="wpd-tr">Trial 1</b><b class="wpd-tr">Trial 2</b><b class="wpd-tr">Trial 3</b><b class="wpd-mh">Mean</b>${r4.map(v=>`<i class="wpd-t">${fx(v,d4)}</i>`).join('')}<i class="wpd-m">${fx(m4,k4)}</i></span>`;
    ask=`Use the mean: ${E[6]}. Work out the percentage error. Give your answer to 1 decimal place.`;
    st.push(row('o','difference',`${fx(mx([m4,kv]),k4)} − ${fx(mn([m4,kv]),k4)} = ${fx(df,k4)}`),row('d','÷ accepted',`${fx(df,k4)} ÷ ${fx(kv,k4)} × 100 = ${dots(df*100,kv,1)}%`));
    slips=[[df/P(k4),'That is the difference. Divide it by the accepted value, then × 100.'],[df*100/m4,'Divide by the accepted value, not by the mean.']];hint='Percentage error = (difference from the accepted value) ÷ accepted value × 100.';q.pct=q.rnd=1;
  } else if(k==='rate'){var G=z.g,a1=z.i,b1=z.j,dV=G.v[b1]-G.v[a1],dT=G.t[b1]-G.t[a1],rt=rd(dV,dT,2);if(dV<=0||rt[1]) return null;
    dp=2;A=rt[0];if(ex(dV,dT,2)){while(dp&&A%10===0){A/=10;dp--;}}lead='A student collected the gas given off when magnesium reacts with acid in a gas syringe.';
    dt=`Results: Time (s): ${G.t.join(', ')}; Volume of gas (cm³): ${G.v.join(', ')}.`;
    var gc=(arr,c)=>arr.map((v,j)=>`<i class="wpd-${c}${j===a1||j===b1?' wpd-hl':''}">${v}</i>`).join('');
    pic=`<span class="wpd-tb wpd-tbh" style="--c:${G.t.length+1}" aria-hidden="true"><b class="wpd-iv">Time (s)</b>${gc(G.t,'x')}<b class="wpd-dv">Volume of gas (cm³)</b>${gc(G.v,'t')}</span>`;
    ask=`Work out the mean rate of gas production between ${G.t[a1]} s and ${G.t[b1]} s, in cm³/s. Round to 2 decimal places if you need to.`;
    st.push(row('o','change',`${G.v[b1]} − ${G.v[a1]} = ${dV} cm³`),row('s','time',`${G.t[b1]} − ${G.t[a1]} = ${dT} s`),row('d','÷ time',`${dV} ÷ ${dT} = ${dots(dV,dT,2)} cm³/s`));
    slips=[[dV,'That is the change in volume. Divide it by the time taken.'],[G.v[b1]/G.t[b1],`Use the change in volume between ${G.t[a1]} s and ${G.t[b1]} s.`],[dT/dV,'Rate = change in volume ÷ time, not time ÷ volume.']];hint='Rate = change in volume ÷ time taken.';q.rnd=!ex(dV,dT,2);
  }
  if(num){at=(q.pm?'±':'')+fx(A,dp);q.A=A/P(dp);q.dp=dp;q.u=q.pct?/^(%|per ?cent)$/:k==='rate'?/^cm(³|3|\^3)\/s$/:X.du[0];}
  var un=num?q.pct?'%':k==='rate'?' cm³/s':X.du?' '+X.du[1]:'':'';
  ah=`<span class="ws-m wpd-a">${at}${un}</span>`+(q.an?' '+q.an[1]:'')+(q.gr?`<span class="wpd-kg">${q.gr}</span>`:'');
  fin(`${{mean:'mean',range:'range',anom:'anomaly',anmean:'mean without the anomaly',pc:'percentage '+(q.neg?'decrease':'increase'),perr:'percentage error',unc:'uncertainty',sf:'mean',rate:'rate'}[k]||'answer'} = <b class="wpd-v">${at}${un}</b>`);
  txt=[lead,dt,ask].join(' ');
  q.html=`<span class="ws-m wpd-q">${lead}<span class="wpd-pic">${pic}</span><span class="wpd-sr">${dt}</span><b class="wpd-ask">${ask}</b></span><span class="wpd-al">Answer</span>`;
  Object.assign(q,{unitGuard:true,text:txt,equation:true,steps:st,answerText:at,answerHtml:ah,slips,hint:q.hint||hint});
  q.check=s=>check(q,s);
  return q;
}
const no=(kind,feedback)=>({correct:false,kind,feedback}),yes={correct:true,feedback:'Correct!'};
function check(q,s0){
  var s=String(s0==null?'':s0).toLowerCase().replace(/[−–—﹣]/g,'-').replace(/\s+/g,' ').trim().replace(/\.$/,'');
  if(!s) return no('parse','Type your answer first.');
  if(q.word){s=s.replace(/^(the )?(unit|independent variable|dependent variable|iv|dv)( is)? ?/,'').replace(/^\((.*)\)$/,'$1').trim();
    return q.word[0].test(s)&&!q.word[1].test(s)?yes:q.word[1].test(s)?no('wrong',q.other):no('wrong',q.hint);}
  if(q.re){var a=q.re[0].test(s),b=q.re[1].test(s);return a&&!b?yes:b&&!a?no('wrong',q.other):no('parse',q.hint);}
  s=s.replace(/^(the )?[a-z ]*(=| is) ?/,'').replace(/^(±|\+\/-|\+-) ?/,'');var um=s.match(/^(-?[\d.,\/ ]*?\d)\s*([^\d\s.,\/].*)?$/),un=um&&(um[2]||'').trim();if(um) s=um[1];
  if(/^\d*,\d+$/.test(s)) return no('parse','Use a decimal point, not a comma.');
  if(q.neg) s=s.replace(/^-/,'');
  var r=L.readNumber(s);if(r.err) return no('parse',r.err);
  var v=r.n[0]/r.n[1],dp=(s.split('.')[1]||'').length,h=.5/P(q.dp)+1e-9,W=q.A;
  if(un&&!q.u.test(un)) return ab(v-W)<1e-9?no('unit','The number is right, but check your unit.'):no('wrong',q.hint);
  if(ab(v-W)<1e-9) return q.sf&&dp!==q.dp?no('round',`Right value, but give it with ${q.sfn} significant figures, like the data.`):yes;
  if(q.rnd&&ab(v-W)<h&&dp>q.dp) return no('round',q.sf?`Too many significant figures: the data has ${q.sfn}.`:`Nearly: now round to ${dpw(q.dp)}.`);
  if(q.rnd&&ab(v-W)<2/P(q.dp)&&dp===q.dp) return no('round',`Close. Check the rounding: give the answer to ${dpw(q.dp)}.`);
  if(q.k==='anom'&&q.z.rows.some(rw=>rw.some(x=>ab(x/P(q.z.d)-v)<1e-9))) return no('wrong',q.other);
  for(var sl of q.slips) if(ab(v-sl[0])<h) return no('wrong',sl[1]);
  return no('wrong',q.hint);
}
// levels
const W=(w,mk)=>({w,make:mk}),CT=['T','W','P','R'],tb=(r,n)=>table(r,r.pick(CT),n||r.int(4,5));
const Z=(k,z,o)=>z&&Object.assign(z,{k},o);
function gas(r){var m=r.int(40,90),ta=r.int(15,35),t=[0,10,20,30,40,50,60];return {t,v:t.map(x=>Math.round(m*(1-Math.exp(-x/ta))))};}
var levels={
  bronze:{label:'Bronze',templates:[
    W(4,r=>{var z=tb(r);return Z('mean',z,z&&{i:r.int(0,z.rows.length-1)});}),
    W(3,r=>{var z=tb(r);return Z('range',z,z&&{i:r.int(0,z.rows.length-1)});}),
    W(3,r=>Z('var',tb(r),{w:r.int(0,3)}))]},
  silver:{label:'Silver',templates:[
    W(3,r=>{var z=tb(r);return z&&Z('anom',anomaly(r,z));}),
    W(3,r=>{var z=tb(r);return z&&Z('anmean',anomaly(r,z));}),
    W(3,r=>{var z=tb(r),n=z&&z.rows.length,i=r.int(0,1);return Z('pc',z,z&&{i,j:r.int(i+2,n-1)});}),
    W(2,r=>Z('trend',tb(r)))]},
  gold:{label:'Gold',templates:[
    W(2,r=>{var c=r.int(0,3),E=KN[c],b=r.int(E[5][0],E[5][1]);return {k:'perr',c,rows:[[0,0,0].map(()=>Math.round(b*(1+(r()-.5)*.02)))]};}),
    W(2,r=>{var z=tb(r);return Z('unc',z,z&&{i:r.int(0,z.rows.length-1)});}),
    W(2,r=>{var z=tb(r);return Z('sf',z,z&&{i:r.int(0,z.rows.length-1)});}),
    W(2,r=>Z('graph',r()<.5?table(r,r.pick(['CL','CS','CT']),4):tb(r,5))),
    W(2,r=>{var i=r.int(0,4);return {k:'rate',g:gas(r),i,j:r.int(i+1,Math.min(6,i+3))};})]}
};
L.register({
  id:'processing-data',
  title:'Processing data: means, anomalies and percentage change',
  equation:true,
  tip:'Type a number, like <kbd>12.4</kbd> (units are optional), a word, like <kbd>increases</kbd>, or a unit, like <kbd>°C</kbd>. For an uncertainty, <kbd>±0.5</kbd> or <kbd>0.5</kbd>.',
  instruction:{bronze:'Mean = add the three repeats, then ÷ 3. Range = largest − smallest. The independent variable is in the first column; units are in brackets.',
    silver:'An anomaly is a result clearly out of line with its repeats: leave it out of the mean. Percentage change = change ÷ starting value × 100.',
    gold:'Percentage error = difference ÷ accepted value × 100. Uncertainty = ± half the range. Rate = change ÷ time.'},
  levels,util:{means,graph},
  make:z=>z&&make(z)
});
})();
