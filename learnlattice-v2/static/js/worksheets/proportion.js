/* Skill (Number branch, Grades 8–10): direct and inverse proportion. Bronze the unitary method (recipes, fuel,
 prices, pay), exchange rates and best buys; silver inverse proportion (workers and days, speed and time), and telling
 direct, inverse or neither from a table or a graph (a line through the origin, a falling curve); gold algebraic
 proportion, y ∝ x, x², 1/x, 1/x² with k found from one pair, then used (y, x, or what happens to y when x is scaled).
 Exact answers where they stop as decimals, otherwise to 3 significant figures and the question says so.
 Answers: numbers (£5.44, 450 g, 450), direct / inverse / neither, Pack A or B, formulas (y = 4x², y = 36/x^2),
 multipliers (× 4, ÷ 9, 1/9). Tests: tests/worksheets-proportion.test.js */
(()=>{
'use strict';
var L=typeof module!=='undefined'&&module.exports?require('./engine.js'):window.LLWS;
const Fr=L.frac,{F,mul,div,eq,val}=Fr;
const r6=x=>Math.round(x*1e6)/1e6,nt=x=>String(r6(x)).replace('-','−');
const mo=(v,u)=>u+(Number.isInteger(r6(v))?String(r6(v)):r6(v).toFixed(2));
const nd=x=>Math.abs(x*100-Math.round(x*100))<1e-6?'= '+nt(x):'≈ '+Math.round(x*100)/100,tx=R=>Fr.text(R,1),ex=R=>Fr.ends(R)&&10000%R[1]===0,sf3=v=>String(+v.toPrecision(3)),f1=x=>Math.round(x*10)/10;
const C='abcdefgh',cv=(c,t)=>`<span class="wpp-v wpp-${c}">${t}</span>`;
const row=(c,lab,h)=>({k:'rt',html:`<span class="wpp-row wpp-r${c}"><span class="wpp-chip">${lab}</span><span class="ws-m wpp-line">${h}</span></span>`});
const vis=h=>({k:'rt',html:`<span class="wpp-row wpp-vis">${h}</span>`});
const SQ=['','','²'],pw=(X,p)=>p>0?X+SQ[p]:'1/'+X+SQ[-p];
const powR=(R,p)=>{var o=F(1);for(var i=0;i<Math.abs(p);i++) o=mul(o,R);return p<0?div(F(1),o):o;};
const RF=x=>Number.isInteger(x)?F(x):F(Math.round(x*100),100);
// a two-column table: header, rows, a note beside each row (the ÷ and × that take you there)
function table(hd,rows,nt){
  return `<span class="wpp-tb"><span class="wpp-th">${hd.map(h=>`<i>${h}</i>`).join('')}<em></em></span>`+rows.map((r,i)=>`<span class="wpp-tr${i===rows.length-1?' wpp-last':''}">${r.map(x=>`<i>${x}</i>`).join('')}<em>${nt[i]||''}</em></span>`).join('')+'</span>';
}
// a table of values across the page: [[label, cells, class]]
const htab=rows=>`<span class="wpp-ht">`+rows.map(r=>`<span class="wpp-hr ${r[2]||''}"><b>${r[0]}</b>${r[1].map(x=>`<i>${x}</i>`).join('')}</span>`).join('')+'</span>';
// a graph to scale: o = {xm, ym, f (y = f(x)), from (smallest x drawn), pts [[x, y, colour]], X, Y}
const ax=m=>{var s=[1,2,5,10,20,25,50,100,200,250,500,1000,2000,2500,5000,10000].find(s=>m/s<=6);return [Math.ceil(m/s-1e-9)*s,s];};
function graph(o){
  var [xm,xs]=ax(o.xm),[ym,ys]=ax(o.ym),x0=34,y0=146,sx=176/xm,sy=132/ym,X=x=>f1(x0+x*sx),Y=y=>f1(y0-y*sy),s='',i,p=[];
  for(i=0;i<=xm;i+=xs) s+=`<line class="wpp-gl" x1="${X(i)}" x2="${X(i)}" y1="${y0}" y2="12"/><text class="wpp-nx" x="${X(i)}" y="${y0+13}">${i}</text>`;
  for(i=ys;i<=ym;i+=ys) s+=`<line class="wpp-gl" x1="${x0}" x2="${X(xm)}" y1="${Y(i)}" y2="${Y(i)}"/><text class="wpp-ny" x="${x0-4}" y="${f1(Y(i)+3.5)}">${i}</text>`;
  s+=`<path class="wpp-ax" d="M${x0} 8V${y0}H${X(xm)+6}"/><text class="wpp-axl" x="${X(xm)+9}" y="${y0+4}">${o.X||'x'}</text><text class="wpp-axl" x="${x0+5}" y="9">${o.Y||'y'}</text>`;
  var a=typeof o.from==='function'?o.from(ym):o.from||0;
  for(i=0;i<=48;i++){var x=a+(xm-a)*(o.inv?(i/48)*(i/48):i/48),y=o.f(x);if(y>=-1e-9&&y<=ym+1e-9) p.push(X(x)+','+Y(y));}
  s+=`<polyline class="wpp-cu" points="${p.join(' ')}"/>`+o.pts.map(q=>`<circle class="wpp-pt wpp-${q[2]||'a'}" cx="${X(q[0])}" cy="${Y(q[1])}" r="3.6"/>`).join('');
  return `<svg class="wpp-g" viewBox="0 0 226 168" aria-hidden="true">${s}</svg>`;
}
const NM=['Amy','Leo','Noor','Sam','Ravi','Ella','Kai','Mia'];
const ING=[['flour','g',4,18],['sugar','g',2,12],['butter','g',2,8],['rice','g',10,20],['pasta','g',12,24],['oats','g',6,12],['milk','ml',5,15,10],['stock','ml',4,12,25]];
const ITEMS=[['pens','pen'],['notebooks','notebook'],['apples','apple'],['bus tickets','bus ticket'],['stickers','sticker'],['batteries','battery'],['bread rolls','bread roll'],['pencils','pencil']];
const FX=[['£','€','pounds','euros',112,120],['£','$','pounds','dollars',122,135],['$','€','dollars','euros',84,95],['€','$','euros','dollars',105,119],['€','£','euros','pounds',83,89]];
const PK=[['rolls of tape','roll'],['pens','pen'],['cans of juice','can'],['batteries','battery'],['yoghurts','yoghurt'],['bread rolls','roll']];
const FOOD=['cereal','rice','coffee','pasta','porridge oats'];
// inverse contexts: text, x name, y unit, name of the constant product
const INV=[
  [(a,d,b)=>`${a} builders take ${d} days to build a wall. Working at the same rate, how many days would ${b} builders take?`,'builders','days','builder-days of work','more builders, less time'],
  [(a,d,b)=>`${a} painters take ${d} days to paint a school. Working at the same rate, how many days would ${b} painters take?`,'painters','days','painter-days of work','more painters, less time'],
  [(a,d,b)=>`${a} identical pumps empty a pond in ${d} hours. How many hours would ${b} of these pumps take?`,'pumps','hours','pump-hours of work','more pumps, less time'],
  [(a,d,b)=>`A farmer has enough hay to feed ${a} horses for ${d} days. How many days would the same hay last ${b} horses?`,'horses','days','horse-days of hay','more horses, fewer days'],
  [(a,d,b)=>`At an average speed of ${a} km/h, a journey takes ${d} hours. How long does the same journey take at ${b} km/h? Give your answer in hours.`,'km/h','hours','km']
];
const LET=[['y','x'],['p','q'],['a','b'],['v','w'],['y','t']];
const PH={1:X=>`directly proportional to ${X}`,2:(X,w)=>w?`directly proportional to the square of ${X}`:`directly proportional to ${X}²`,
  '-1':X=>`inversely proportional to ${X}`,'-2':(X,w)=>w?`inversely proportional to the square of ${X}`:`inversely proportional to ${X}²`};
const form=(Y,X,K,p)=>`${Y} = `+(p>0?(eq(K,F(1))?'':tx(K))+X+SQ[p]:tx(K)+'/'+X+SQ[-p]);
const SC=[[F(2),'doubled'],[F(3),'tripled'],[F(1,2),'halved'],[F(4),'multiplied by 4'],[F(5),'multiplied by 5'],[F(10),'multiplied by 10'],[F(1,3),'divided by 3']];
const WORD={d:'direct proportion',i:'inverse proportion',n:'neither'};
function make(z){
  var k=z.k,q={k},T,H,A,at='n',al,st=[],u='',sf=0,ans,W;
  const fin=h=>st.push({k:'rt',f:'fin',html:`<span class="wpp-row wpp-fin"><span class="ws-m">${h}</span></span>`});
  if(k==='rec'||k==='buy'){
    var a=z.a,b=z.b,per,tot,one,nm,unit,lab,thing,who;
    if(a===b||b<2||a<2) return null;
    if(k==='rec'){
      if(z.car){per=z.u;unit='km';T=`A car uses ${a} litres of fuel to travel ${a*per} km. How far can it travel on ${b} litres?`;lab=['fuel (litres)','distance (km)'];thing='litre';al='distance =';}
      else {var I=ING[z.c%ING.length];per=z.u*(I[4]||5);unit=I[1];T=`A recipe for ${a} people uses ${a*per} ${unit} of ${I[0]}. How much ${I[0]} is needed for ${b} people?`;lab=['people',I[0]+' ('+unit+')'];thing='person';al=I[0]+' =';}
      A=b*per;tot=a*per+' '+unit;one=per+' '+unit;ans=A+' '+unit;
      var tb=[[a,tot],['1',one],[b,cv('b',ans)]];
    } else {
      u=z.u;per=z.p/100;
      if(z.w){nm=NM[z.n%NM.length];T=`${nm} earns ${mo(a*per,u)} for ${a} hours of work. How much does ${nm} earn for ${b} hours?`;lab=['hours','pay'];thing='hour';al='pay =';}
      else {who=ITEMS[z.n%ITEMS.length];T=`${a} ${who[0]} cost ${mo(a*per,u)}. How much do ${b} ${who[0]} cost?`;lab=[who[0],'cost'];thing=who[1];al='cost =';}
      A=r6(b*per);tot=mo(a*per,u);one=mo(per,u);ans=mo(A,u);
      tb=[[a,tot],['1',one],[b,cv('b',ans)]];
    }
    q.per=per;q.a=a;q.b=b;
    st=[vis(table(lab,tb,['','÷ '+a,'× '+b])),row('o','one '+thing,`${tot} ÷ ${a} = ${one}`),row('s','× '+b,`${one} × ${b} = ${cv('b',ans)}`)];
    fin(ans);H=T;
  } else if(k==='fx'){
    var P=FX[z.c%FX.length],R=z.r/100,Rt=R.toFixed(2);u=z.d?P[0]:P[1];
    if(!z.d){var am=z.A;A=r6(am*R);T=`Use the exchange rate ${P[0]}1 = ${P[1]}${Rt}. Change ${P[0]}${am} into ${P[3]}.`;
      st=[vis(table([P[2],P[3]],[[P[0]+'1',P[1]+Rt],[P[0]+am,cv('b',mo(A,u))]],['','× '+am])),row('m','× '+Rt,`${P[0]}1 is ${P[1]}${Rt}, so multiply: ${am} × ${Rt} = ${cv('b',mo(A,u))}`)];al=P[3]+' =';}
    else {var B=r6(z.A*R);A=z.A;T=`Use the exchange rate ${P[0]}1 = ${P[1]}${Rt}. Change ${mo(B,P[1])} into ${P[2]}.`;
      st=[vis(table([P[3],P[2]],[[P[1]+Rt,P[0]+'1'],[mo(B,P[1]),cv('b',mo(A,u))]],['','× '+A])),row('d','÷ '+Rt,`every ${P[1]}${Rt} is ${P[0]}1, so divide: ${nt(B)} ÷ ${Rt} = ${cv('b',mo(A,u))}`),
        row('k','check',`${A} × ${Rt} = ${nt(B)} ✓`)];al=P[2]+' =';}
    q.R=R;q.d=z.d;q.am=z.d?B:z.A;ans=mo(A,u);fin(ans);H=T;
  } else if(k==='best'){
    u=z.u;var n=[z.n1,z.n2],p=[z.p1,z.p2],L1=z.m?'Box':'Pack',it=z.m?'g':PK[z.c%PK.length][0],one1=z.m?'100 g':PK[z.c%PK.length][1];
    var cost=n.map((x,i)=>z.m?x*p[i]/100:x*p[i]),w=p[0]<p[1]?0:1;
    if(n[0]===n[1]||Math.abs(p[0]-p[1])<2||cost.some(x=>x%1)||cost[0]===cost[1]) return null;
    T=n.map((x,i)=>`${L1} ${'AB'[i]}: ${x} ${z.m?'g of '+FOOD[z.c%FOOD.length]:it} for ${mo(cost[i]/100,u)}.`).join(' ')+` Which ${L1.toLowerCase()} is better value?`;
    A='AB'[w];at='ab';al='better value:';ans=L1+' '+A;q.L1=L1;q.one=one1;q.cheap='AB'[cost[0]<cost[1]?0:1];
    var mx=Math.max(...p);
    st=[row('o','per '+one1,`${L1} A: ${mo(cost[0]/100,u)} ÷ ${z.m?n[0]/100:n[0]} = ${cv('a',mo(p[0]/100,u))} per ${one1}`),row('o','per '+one1,`${L1} B: ${mo(cost[1]/100,u)} ÷ ${z.m?n[1]/100:n[1]} = ${cv('b',mo(p[1]/100,u))} per ${one1}`),
      vis(`<span class="wpp-bb">${p.map((x,i)=>`<span class="wpp-bbr${i===w?' wpp-win':''}"><b>${'AB'[i]}</b><i style="width:${Math.round(x/mx*100)}%"></i><em>${mo(x/100,u)}</em></span>`).join('')}</span>`),
      row('k','compare',`${L1} ${A} costs less per ${one1}`)];
    fin(`${L1} ${cv('b',A)} is better value`);H=T;
  } else if(k==='inv'){
    var c=INV[z.c%INV.length],a2=z.a,d=z.d,b2=z.b,K=a2*d,v=K/b2;
    if(a2===b2||v*2%1||v<1.5||v>99||v===d) return null;
    T=c[0](a2,d,b2);A=v;W=c[2];ans=nt(v)+' '+W;al=W+' =';
    var sp=z.c%INV.length===4;
    st=[vis(sp?table(['speed (km/h)','time (hours)'],[[a2,d],[b2,cv('b',nt(v))]],['','']):table([c[1],W],[[a2,d],['1',K],[b2,cv('b',nt(v))]],['','÷ '+a2+', <b>× '+a2+'</b>','× '+b2+', <b>÷ '+b2+'</b>']))];
    if(!sp&&K<=72&&a2<=8&&d<=12&&b2<=8&&v<=12) st.push(vis(`<span class="wpp-am">${[[a2,d],[b2,v]].map((r,i)=>`<span class="wpp-amg" style="--c:${Math.ceil(r[1])}">${Array.from({length:r[0]*Math.ceil(r[1])},(x,j)=>`<i class="wpp-${'ab'[i]}${j%Math.ceil(r[1])>=r[1]?' wpp-hf':''}"></i>`).join('')}</span>`).join('<b>=</b>')}</span>`));
    st.push(row('k','same total',sp?`distance = ${a2} × ${d} = ${K} km, whatever the speed`:`${a2} × ${d} = ${K} ${c[3]}: ${c[4]}`),
      row('o',sp?'÷ '+b2:'÷ '+b2,sp?`time = ${K} ÷ ${b2} = ${cv('b',nt(v))} hours`:`${K} ÷ ${b2} = ${cv('b',nt(v))} ${W}`),row('c','check',`${b2} × ${nt(v)} = ${K} ✓`));
    q.a=a2;q.d=d;q.b=b2;fin(cv('b',ans));H=T;
  } else if(k==='tab'||k==='gr'){
    var t=z.t,xs=z.xs,ys=xs.map(z.f),tn=z.tn;
    if(ys.some(y=>y<=0||r6(y*2)%1)||new Set(xs).size<xs.length) return null;
    var Q='Is y directly proportional to x, inversely proportional to x, or neither?';A=t;at='w';al='answer:';ans=WORD[t];
    var rq=xs.map((x,i)=>nt(ys[i]/x)),pr=xs.map((x,i)=>nt(x*ys[i])),sR=new Set(rq).size===1,sP=new Set(pr).size===1;
    if((t==='d')!==sR||(t==='i')!==sP) return null;
    if(k==='tab'){
      T=`Table: x = ${xs.join(', ')}; y = ${ys.map(nt).join(', ')}. `+Q;H=`<span class="wpp-ask">${Q}</span>${htab([['x',xs],['y',ys.map(nt)]])}`;
      st=[vis(htab([['x',xs],['y',ys.map(nt)],['y ÷ x',xs.map((x,i)=>nd(ys[i]/x).replace('= ','')),sR?'wpp-same':'wpp-diff'],['x × y',pr,sP?'wpp-same':'wpp-diff']])),
        row('d','y ÷ x',sR?`always ${rq[0]}: the same every time`:'not the same every time'),row('i','x × y',sP?`always ${pr[0]}: the same every time`:'not the same every time')];
    } else {
      var pts=xs.map((x,i)=>[x,ys[i]]),shape=t==='i'?'a curve':'a straight line',ptx=pts.map(p=>`(${p[0]}, ${nt(p[1])})`);
      if(t==='d') ptx.unshift('(0, 0)');
      T=`Graph: ${shape} through ${ptx.slice(0,-1).join(', ')} and ${ptx[ptx.length-1]}. `+Q;
      var G=graph({xm:z.xm,ym:z.ym,f:z.f,from:t==='i'?ym=>z.kk/ym:0,inv:t==='i',pts:pts.map(p=>[p[0],p[1],'a'])});
      H=`<span class="wpp-ask">${Q}</span><span class="wpp-sr">${T.split('. Is')[0]}.</span>${G}`;
      st=[row('s','shape',t==='d'?'a straight line through the origin (0, 0)':t==='i'?'a curve that falls as x grows, and never touches the axes':tn?'a straight line that goes down: inverse proportion is a curve, never a straight line':`a straight line, but it does not go through (0, 0): when x = 0, y = ${nt(z.f(0))}`),
        row(t==='i'?'i':'d',t==='i'?'x × y':'y ÷ x',t==='i'?pts.map(p=>`${p[0]} × ${nt(p[1])} = ${nt(p[0]*p[1])}`).join(', ')+': always '+pr[0]:pts.map(p=>`${nt(p[1])} ÷ ${p[0]} ${nd(p[1]/p[0])}`).join(', ')+(sR?': always '+rq[0]:': not the same'))];
      if(t==='n'&&tn) st.push(row('i','x × y',pts.map(p=>`${p[0]} × ${nt(p[1])} = ${nt(p[0]*p[1])}`).join(', ')+': not the same either'));
    }
    q.tn=tn;q.pts=xs.map((x,i)=>[x,ys[i]]);
    fin(t==='d'?`direct proportion: ${cv('b','y = '+(rq[0]==='1'?'':rq[0])+'x')}`:t==='i'?`inverse proportion: ${cv('b','y = '+pr[0]+'/x')}`:`${cv('b','neither')}: y ÷ x and x × y both change`);
  } else if(k==='alg'||k==='sc'){
    var Lt=LET[z.L%LET.length],Y=Lt[0],X=Lt[1],p=z.p,ph=PH[p](X,z.w);
    if(k==='sc'){
      var S=SC[z.f%SC.length],M=powR(S[0],p);
      T=`${Y} is ${ph}. ${X} is ${S[1]}. What happens to ${Y}?`;at='s';A=M;al=Y+' is';
      ans=M[1]===1?`${Y} is multiplied by ${M[0]}`:`${Y} is divided by ${M[1]}`;
      st=[row('r','rule',p>0?`${Y} = k${X}${SQ[p]}`:`${Y} = k/${X}${SQ[-p]}`),row('m','× '+Fr.text(S[0]),`${X} is ${S[1]}: multiplied by ${Fr.text(S[0])}`),
        row('p',p>0?'power':'one over',`${p>0?'':'1 ÷ '}${Math.abs(p)>1?(S[0][1]>1?'('+Fr.text(S[0])+')²':S[0][0]+'²'):Fr.text(S[0])} = ${Fr.text(M)}`)];
      q.f=S[0];q.p=p;fin(ans.replace(/(\d+)$/,cv('b','$1')));H=T;
    } else {
      var K=z.K,x0=z.x0,y0=mul(K,powR(F(x0),p)),s=z.s,xp=F(x0**Math.abs(p));
      if(!ex(y0)||val(y0)>9999||!ex(K)) return null;
      var head=`${Y} is ${ph}. When ${X} = ${x0}, ${Y} = ${tx(y0)}. `,fo=form(Y,X,K,p);
      st=[row('r','rule',p>0?`${Y} = k${X}${SQ[p]}`:`${Y} = k/${X}${SQ[-p]}`),
        row('s','put in',p>0?`${tx(y0)} = k × ${x0}${SQ[p]}`+(p>1?` = ${tx(xp)}k`:''):`${tx(y0)} = k ÷ ${x0}${SQ[-p]}`+(p<-1?` = k ÷ ${tx(xp)}`:'')),
        row('k','k',p>0?`k = ${tx(y0)} ÷ ${tx(xp)} = ${cv('a',tx(K))}`:`k = ${tx(y0)} × ${tx(xp)} = ${cv('a',tx(K))}`),row('f','formula',cv('a',fo))];
      if(s==='f'){T=head+`Write a formula for ${Y} in terms of ${X}.`;at='f';A=[K,p];ans=fo;al='formula:';fin(cv('b',fo));}
      else {
        var gv=s==='y'?z.q:mul(K,powR(z.q,p)),R,av,an,X2;
        if(!ex(gv)||val(gv)>99999) return null;
        if(s==='y'){R=mul(K,powR(gv,p));av=val(R);T=head+`Find ${Y} when ${X} = ${tx(gv)}.`;}
        else {gv=z.y1?F(z.y1):gv;X2=p>0?div(gv,K):div(K,gv);if(Math.abs(p)===1){R=X2;av=val(R);}else{var sn=Math.sqrt(X2[0]),sd=Math.sqrt(X2[1]);R=Number.isInteger(sn)&&Number.isInteger(sd)?F(sn,sd):null;av=Math.sqrt(val(X2));}
          T=head+`Find ${Math.abs(p)>1?'the positive value of ':''}${X} when ${Y} = ${tx(gv)}.`;}
        if(av<0.01||av>99999||(s==='y'?eq(gv,F(x0)):eq(gv,y0))) return null;
        sf=!(R&&ex(R));an=sf?sf3(av):tx(R);if(sf&&+an===0) return null;
        if(sf) T+=' Give your answer to 3 significant figures.';
        A=sf?+an:R;ans=(s==='y'?Y:X)+' = '+an;al=(s==='y'?Y:X)+' =';
        var long=sf?`${+av.toPrecision(6)}… = ${cv('b',an)} (3 s.f.)`:cv('b',an),xg=s==='y'?val(gv):av,yg=s==='y'?av:val(gv);
        st.push(vis(graph({xm:Math.max(x0,xg)*1.25,ym:Math.max(val(y0),yg)*1.2,f:x=>val(K)*Math.pow(x,p),from:p<0?ym=>Math.pow(val(K)/ym,1/-p):0,inv:p<0,pts:[[x0,val(y0),'a'],[xg,yg,'b']],X,Y})));
        if(s==='y') st.push(row('u','use it',p>0?`${Y} = ${tx(K)} × ${tx(gv)}${SQ[p]}`+(p>1?` = ${tx(K)} × ${tx(mul(gv,gv))}`:'')+` = ${long}`:`${Y} = ${tx(K)} ÷ ${tx(gv)}${SQ[-p]}`+(p<-1?` = ${tx(K)} ÷ ${tx(mul(gv,gv))}`:'')+` = ${long}`));
        else {var x2t=p>0?`${tx(gv)} ÷ ${tx(K)}`:`${tx(K)} ÷ ${tx(gv)}`;
          st.push(row('u','use it',p>0?`${tx(gv)} = ${tx(K)}${X}${SQ[p]}`:`${tx(gv)} = ${tx(K)}/${X}${SQ[-p]}`),
            row('u',Math.abs(p)>1?X+'²':X,Math.abs(p)>1?`${X}² = ${x2t} = ${tx(X2)}, so ${X} = √${tx(X2)} = ${long}`:`${X} = ${x2t} = ${long}`));}
        fin(`${s==='y'?Y:X} = ${cv('b',an)}`);
      }
      q.K=K;q.p=p;q.x0=x0;q.s=s;q.gv=gv;q.X2=X2;H=T;
    }
    q.Y=Y;q.X=X;
  }
  if(!T) return null;
  Object.assign(q,{answer:A,at,u,sf,text:T,html:`<span class="ws-m wpp-q">${H}<span class="wpp-al">${al}</span></span>`,steps:st,answerText:ans,
    answerHtml:`<span class="ws-m wpp-ans">${ans}</span>`});
  q.check=input=>check(q,input);
  return q;
}
// reading answers
function nums(s){
  s=String(s==null?'':s).toLowerCase().replace(/[−–]/g,'-').replace(/(\d),(?=\d{3}(\D|$))/g,'$1');
  return (s.match(/-?\d*\.?\d+(?:\/\d+)?/g)||[]).map(t=>L.readNumber(t)).map(x=>x.n||null);
}
// a formula's right-hand side as a function of one letter (numbers, the letter, + − × ÷ ^ ², brackets, 2x and 1/2x² as (1/2)x²)
function fn(s,X){
  var i=0,c=()=>s[i];s=s.replace(/²/g,'^2').replace(/³/g,'^3').replace(/[×*]/g,'*').replace(/÷/g,'/').replace(/[−–]/g,'-');
  const E=()=>{let a=Tm();while(c()==='+'||c()==='-'){const o=s[i++],b=Tm(),a0=a;a=o==='+'?x=>a0(x)+b(x):x=>a0(x)-b(x);}return a;};
  const Tm=()=>{let a=U();for(;;){let o=c();if(o==='*'||o==='/')i++;else if(o&&/[\d.(]/.test(o)||o===X)o='*';else return a;const b=U(),a0=a;a=o==='*'?x=>a0(x)*b(x):x=>a0(x)/b(x);}};
  const U=()=>{if(c()==='-'){i++;var a=U();return x=>-a(x);}var b=At();if(c()==='^'){i++;var e=U();return x=>Math.pow(b(x),e(x));}return b;};
  const At=()=>{var m;if(c()==='('){i++;var a=E();if(c()!==')')throw 0;i++;return a;}if(c()===X){i++;return x=>x;}
    if((m=s.slice(i).match(/^\d*\.?\d+/))){i+=m[0].length;var v=+m[0];return ()=>v;}throw 0;};
  try{var f=E();return i===s.length?f:null;}catch(e){return null;}
}
function check(q,s){
  const no=(kind,feedback)=>({correct:false,kind,feedback}),raw=String(s==null?'':s).trim(),lo=raw.toLowerCase(),ok={correct:true,feedback:'Correct!'};
  if(!raw) return no('parse','Type your answer first.');
  if(q.at==='w'){
    var w=/neither|none|not proportional|no proportion/.test(lo)?'n':/inver|indirect/.test(lo)?'i':/direct/.test(lo)?'d':'';
    if(!w) return no('parse','Write direct, inverse or neither.');
    if(w===q.answer) return ok;
    if(w==='i'&&q.tn) return no('wrong','A straight line going down is not inverse proportion. In inverse proportion x × y stays the same, so the graph is a curve.');
    if(w==='d'&&q.answer==='n') return no('wrong','In direct proportion y ÷ x is the same every time and the graph goes through (0, 0). Check y ÷ x for each pair.');
    return no('wrong','Work out y ÷ x and x × y for each pair. Which one stays the same?');
  }
  if(q.at==='ab'){
    var m=lo.replace(/pack|box/g,' ').match(/\b[ab]\b/);
    if(!m) return no('parse','Write A or B.');
    if(m[0].toUpperCase()===q.answer) return ok;
    return no('wrong',q.cheap!==q.answer?`${q.L1} ${q.cheap} costs less in total, but you get less. Work out the price of one ${q.one} in each.`:`Work out the price of one ${q.one} in each ${q.L1.toLowerCase()}: the lower price per ${q.one} is better value.`);
  }
  if(q.at==='f'){
    var t=lo.replace(/\s+/g,''),pa=t.split('='),Y=q.Y,X=q.X;
    if(pa.length>2) return no('parse','Use one equals sign, like '+Y+' = 3'+X+'².');
    if(pa.length===2){if(pa[0]===Y) t=pa[1];else if(pa[1]===Y) t=pa[0];else return no('parse',`Start with ${Y} =, like ${Y} = 3${X}².`);}
    if(/k/.test(t)&&X!=='k') return no('wrong','Now find the value of k and put the number in the formula.');
    var f=fn(t,X),K=val(q.answer[0]),p=q.answer[1],at=[2,3,7];
    if(!f) return no('parse',`Write the formula with ${X}, like ${Y} = 3${X}² or ${Y} = 12/${X}.`);
    const is=(kk,pp)=>at.every(x=>Math.abs(f(x)-kk*Math.pow(x,pp))<1e-9*Math.max(1,Math.abs(kk*Math.pow(x,pp))));
    if(is(K,p)) return ok;
    if(is(K,-p)) return no('wrong',p<0?`Inversely proportional means ${Y} = k ÷ ${pw(X,-p)}, not k × ${pw(X,-p)}.`:`Directly proportional means ${Y} = k × ${pw(X,p)}, not k ÷ ${pw(X,p)}.`);
    var g1=f(2)/Math.pow(2,p),g2=f(3)/Math.pow(3,p);
    if(Math.abs(g1-g2)<1e-9) return no('wrong',`The shape is right, but check k: put ${X} = ${q.x0} into the rule and solve for k.`);
    return no('wrong',Math.abs(p)===2?`Look again: ${Y} is proportional to ${X}², so the formula has ${X}² in it.`:`Look again: start from ${p>0?Y+' = k'+X:Y+' = k/'+X} and find k.`);
  }
  if(q.at==='s'){
    var x=nums(raw);if(x.length!==1&&!/doubl|halv|tripl/.test(lo)) return no('parse','Give one number, like × 4 or ÷ 9.');
    var v=x.length?x[0]:/doubl/.test(lo)?F(2):/tripl/.test(lo)?F(3):F(1,2);if(!v) return no('parse','Give one number, like × 4 or ÷ 9.');
    if(/÷|divid|^\/|halv/.test(lo)&&x.length) v=div(F(1),v);
    if(eq(v,q.answer)) return ok;
    if(eq(v,div(F(1),q.answer))) return no('wrong',q.p<0?`${q.X} gets ${val(q.f)>1?'bigger':'smaller'}, so in inverse proportion ${q.Y} gets ${val(q.f)>1?'smaller':'bigger'}.`:`In direct proportion ${q.Y} moves the same way as ${q.X}.`);
    if(Math.abs(q.p)===2&&(eq(v,q.f)||eq(v,div(F(1),q.f)))) return no('wrong',`${q.Y} depends on ${q.X}², so square the multiplier.`);
    return no('wrong',`Put the new ${q.X} into the rule: replace ${q.X} by ${tx(q.f)}${q.X}.`);
  }
  // numbers
  x=nums(raw);
  if(x.some(v=>!v)) return no('parse','I can’t read that number. Write it like 12 or 2.5.');
  if(x.length!==1) return no('parse','Give one number.');
  v=val(x[0]);var A=Array.isArray(q.answer)?val(q.answer):q.answer;
  if(Math.abs(v-A)<1e-9*Math.max(1,A)) return ok;
  if(q.sf&&sf3(v)===String(A)) return no('round','Nearly: round your answer to 3 significant figures.');
  if(q.sf&&Math.abs(v-A)/A<0.01) return no('round','Close: check your rounding to 3 significant figures.');
  return no('wrong',diag(q,v));
}
function diag(q,v){
  var k=q.k,c=(a,b)=>Math.abs(a-b)<1e-6;
  if(k==='rec'||k==='buy'){
    if(c(v,q.per)) return `That is for one. Now multiply by ${q.b}.`;
    if(c(v,q.per*q.a*q.b)) return `Find the value for one first: divide by ${q.a}, then multiply by ${q.b}.`;
    if(c(v,q.per*q.a+q.b-q.a)) return 'Proportion multiplies, it does not add on. Find the value for one first.';
    return `Look again: divide by ${q.a} to find one, then multiply by ${q.b}.`;
  }
  if(k==='fx') return c(v,q.d?q.am*q.R:q.am/q.R)?(q.d?'You multiplied by the rate. To change back, divide by it.':'You divided by the rate. Going this way, multiply by it.'):(q.d?'Divide by the exchange rate.':'Multiply by the exchange rate.');
  if(k==='inv'){
    if(c(v,q.d*q.b/q.a)) return 'This is inverse proportion: more workers (or a faster speed) means less time. Multiply first to find the total, then divide.';
    if(c(v,q.a*q.d)) return `That is the total. Now divide by ${q.b}.`;
    return `Look again: ${q.a} × ${q.d} stays the same. Divide it by ${q.b}.`;
  }
  if(q.s){var p=q.p,ap=Math.abs(p),y0=val(q.K)*Math.pow(q.x0,p),g=val(q.gv),
      w=(pp,x)=>y0/Math.pow(q.x0,pp)*Math.pow(x,pp),wx=pp=>Math.pow(g/(y0/Math.pow(q.x0,pp)),1/pp),bad=[-p,p/ap].filter(x=>x!==p);
    if(q.s==='y'&&c(v,w(-p,g))||q.s==='x'&&c(v,wx(-p))) return p<0?`Inversely proportional: ${q.Y} = k/${pw(q.X,-p).slice(2)}, so k = ${q.Y} × ${pw(q.X,-p).slice(2)}.`:`Directly proportional: ${q.Y} = k${pw(q.X,p)}, so k = ${q.Y} ÷ ${pw(q.X,p)}.`;
    if(ap===2&&(q.s==='y'&&c(v,w(p/2,g))||q.s==='x'&&c(v,wx(p/2)))) return `${q.Y} is proportional to ${q.X}², so square ${q.X} when you find k and when you use the formula.`;
    if(q.s==='x'&&ap===2&&q.X2&&c(v,val(q.X2))) return `That is ${q.X}². Take the square root.`;
    return `Find k first: put ${q.X} = ${q.x0} into ${p>0?q.Y+' = k'+pw(q.X,p):q.Y+' = k/'+q.X+SQ[ap]}. Then use the formula`+(q.s==='x'&&ap===2?`, and take the square root at the end.`:'.');
  }
  return 'Look again at the worked steps.';
}
// levels
const T=(w,mk)=>({w,make:mk});
const MO=r=>r.pick(['£','$','€']);
const pick2=(r,a)=>{var x=r.pick(a),y;do y=r.pick(a);while(y===x);return [x,y];};
const TD={ // tables and graphs: direct, inverse, neither (a line with an intercept, or a line going down)
  d:r=>{var m=r.pick([2,3,4,5,6,1.5,2.5,0.5,8,10]);return {t:'d',f:x=>m*x};},
  i:r=>{var K=r.pick([12,24,36,48,60,72,30,40,20,18]);return {t:'i',kk:K,f:x=>K/x,dv:[1,2,3,4,5,6,8,9,10,12,15,20].filter(x=>K%x===0&&x<K)};},
  n:r=>{var m=r.int(1,5),c0=r.int(1,9);if(r()<0.5) return {t:'n',f:x=>m*x+c0};var c1=r.int(20,40);return {t:'n',tn:1,f:x=>c1-m*x,lim:Math.floor((c1-1)/m)};}
};
function tabZ(r){
  var o=TD[r.pick(['d','i','n'])](r),pool=o.dv||Array.from({length:Math.min(12,o.lim||12)},(x,i)=>i+1);
  if(pool.length<4) return null;
  var xs=[];while(xs.length<4){var x=r.pick(pool);if(!xs.includes(x)) xs.push(x);}
  return Object.assign(o,{k:'tab',xs:xs.sort((a,b)=>a-b)});
}
function grZ(r){
  var t=r.pick(['d','i','n']),o;
  if(t==='d'){var m=r.pick([1,2,3,0.5,1.5,4,5]),xm=r.pick([6,8,10]);o={t,f:x=>m*x,xm,ym:m*xm,xs:[2,4,6,8,10].filter(x=>x<=xm&&r6(m*x)%1===0).slice(0,3)};}
  else if(t==='i'){var K=r.pick([12,18,20,24,36]),ds=[1,2,3,4,5,6,9,10,12].filter(x=>K%x===0&&K/x<=12);var xs=[];while(xs.length<Math.min(4,ds.length)){var x=r.pick(ds);if(!xs.includes(x)) xs.push(x);}o={t,kk:K,f:x=>K/x,xm:12,ym:12,xs:xs.sort((a,b)=>a-b)};}
  else if(r()<0.5){var m2=r.int(1,2),c=r.int(1,4);o={t,f:x=>m2*x+c,xm:8,ym:m2*8+c,xs:[2,4,6]};}
  else {var m3=r.int(1,2),c2=r.pick([8,10,12]);o={t,tn:1,f:x=>c2-m3*x,xm:c2/m3,ym:c2,xs:[1,2,3,4,5].map(x=>x*Math.floor(c2/m3/5)).filter(x=>x>0&&x<c2/m3).slice(0,3)};}
  if(o.xs.length<2) return null;
  return Object.assign(o,{k:'gr'});
}
function algZ(r,s){
  var p=r.pick(s==='sc'?[2,-1,-2]:[1,2,2,-1,-1,-2,-2]),z={k:s==='sc'?'sc':'alg',s,p,L:r.int(0,99),w:r()<0.4};
  if(s==='sc') return Object.assign(z,{f:r.int(0,99)});
  var x0,K;
  if(p===1){x0=r.int(2,9);K=r()<0.25?F(2*r.int(1,5)+1,2):F(r.int(2,12));}
  else if(p===2){x0=r.int(2,6);K=r()<0.2?F(2*r.int(0,2)+1,2):F(r.int(2,8));}
  else if(p===-1){x0=r.int(2,8);K=F(x0*r.int(2,15));}
  else {x0=r.int(2,5);K=F(x0*x0*r.int(1,10));}
  z.x0=x0;z.K=K;
  var half=r()<0.25,q=half?F(2*r.int(1,7)+1,2):F(r.int(2,p>0?12:20));
  z.q=q;if(s==='x'&&r()<0.35) z.y1=Math.round(val(mul(K,powR(F(x0),p)))*r.pick([2,3,5,6,7,8,10,0.5]))||null;
  return z;
}
var levels={
  bronze:{label:'Bronze',templates:[
    T(3,r=>{var c=r.int(0,99),I=ING[c%ING.length];return r()<0.3?{k:'rec',car:1,c,a:r.pick([4,5,6,8,10,12,15,20]),b:r.int(3,50),u:r.int(12,19)}:{k:'rec',c,a:r.int(2,8),b:r.int(2,12),u:r.int(I[2],I[3])};}),
    T(3,r=>{var w=r()<0.3;return {k:'buy',w,n:r.int(0,99),a:r.int(2,w?8:9),b:r.int(2,w?12:15),u:MO(r),p:w?50*r.int(16,32):5*r.int(3,60)};}),
    T(2,r=>{var c=r.int(0,99),P=FX[c%FX.length],d=r.int(0,1);return {k:'fx',c,r:r.int(P[4],P[5]),A:d?5*r.int(2,60):10*r.int(1,40),d};}),
    T(2,r=>{var m=r()<0.4,n=m?pick2(r,[200,250,300,400,500,600,750,800,1000,1200,1500]):pick2(r,[2,3,4,5,6,8,10,12,15,20,24]);
      var p1=m?r.int(30,150):r.int(15,120);return {k:'best',m,c:r.int(0,99),n1:n[0],n2:n[1],p1,p2:p1+r.pick([-1,1])*r.int(2,Math.max(3,p1/5|0)),u:MO(r)};})
  ]},
  silver:{label:'Silver',templates:[
    T(4,r=>{var c=r.int(0,99),sp=c%INV.length===4;return sp?{k:'inv',c,a:10*r.int(3,12),d:r.pick([1,1.5,2,2.5,3,4,5,6]),b:10*r.int(3,12)}:{k:'inv',c,a:r.int(2,8),d:r.int(2,15),b:r.int(2,12)};}),
    T(3,tabZ),
    T(3,grZ)
  ]},
  gold:{label:'Gold',templates:[
    T(3,r=>algZ(r,'y')),
    T(2.5,r=>algZ(r,'x')),
    T(2,r=>algZ(r,'f')),
    T(1.5,r=>algZ(r,'sc'))
  ]}
};
L.register({
  id:'proportion',
  title:'Direct and inverse proportion',
  equation:true,
  tip:'Numbers like <kbd>450</kbd> or <kbd>£5.44</kbd>, <kbd>direct</kbd>, <kbd>inverse</kbd> or <kbd>neither</kbd>, formulas like <kbd>y = 4x^2</kbd> or <kbd>y = 36/x</kbd>, and changes like <kbd>× 4</kbd> or <kbd>÷ 9</kbd>.',
  instruction:{bronze:'Find the value for one first, then scale up. For best buys, compare the price of one.',silver:'Decide whether the quantities are in direct or inverse proportion, then answer. For tables and graphs, check y ÷ x and x × y.',
    gold:'Write the rule with k, find k from the pair you are given, then use the formula.'},
  levels,util:{graph,table,nums,fn},
  make:(z,level)=>z&&make(z,level)
});
})();
