/* Skill (Geometry, Grades 7–9): transformations on a grid, five topics. Notes and tests: tests/worksheets-transformations.test.js */
(()=>{
'use strict';
var L=typeof module!=='undefined'&&module.exports?require('./engine.js'):window.LLWS;
const N=7,U=16,O=8+N*U,ab=Math.abs,f=x=>String(+(+x).toFixed(4)).replace('-','−'),px=x=>O+x*U,py=y=>O-y*U;
const SH=[[[0,0],[3,0],[0,2]],[[0,0],[2,0],[0,1]],[[0,0],[3,0],[0,1]],[[0,0],[1,0],[0,3]],[[0,0],[3,0],[2,1],[0,1]],[[0,0],[2,0],[2,1],[1,1],[1,3],[0,3]],[[0,0],[3,0],[1,2],[0,2]],[[0,0],[1,0],[1,3],[0,1]]];
const TB='The top number is across, the bottom number is up or down.',TN=['','clockwise','','anticlockwise'],AB='ABC',PM=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
// moves: ['t',a,b] ['r','x'|'y',k] ['r','d'|'e'] ['o',quarter turns,cx,cy] ['e',n,d,cx,cy]
const go=(m,p)=>{var x=p[0],y=p[1],k=m[0],u,v;
  if(k==='t') return [x+m[1],y+m[2]];
  if(k==='r') return m[1]==='x'?[2*m[2]-x,y]:m[1]==='y'?[x,2*m[2]-y]:m[1]==='d'?[y,x]:[-y,-x];
  if(k==='o'){u=x-m[2];v=y-m[3];return m[1]===1?[m[2]+v,m[3]-u]:m[1]===2?[m[2]-u,m[3]-v]:[m[2]-v,m[3]+u];}
  return [m[3]+(x-m[3])*m[1]/m[2],m[4]+(y-m[4])*m[1]/m[2]];};
const im=(m,V)=>V.map(p=>go(m,p)),pt=p=>`(${f(p[0])}, ${f(p[1])})`,same=(a,b)=>a[0]===b[0]&&a[1]===b[1];
const sf=m=>m[2]===2?(m[1]<0?'−':'')+(ab(m[1])===1?'½':'1½'):f(m[1]);
const vec=(a,b)=>`<span class="wtr-v" role="img" aria-label="${f(a)}, ${f(b)}"><i>${f(a)}</i><i>${f(b)}</i></span>`;
const line=m=>m[1]==='d'?'y = x':m[1]==='e'?'y = −x':`${m[1]} = ${f(m[2])}`;
const mir=m=>m[2]===0&&m[1]<'z'&&m[1]>'w'?`the ${m[1]==='x'?'y':'x'}-axis`:'the line '+line(m);
const turn=m=>m[1]===2?'180°':'90° '+TN[m[1]];
const say=(m,h)=>m[0]==='t'?`translation by the vector ${h?vec(m[1],m[2]):pt([m[1],m[2]])}`:m[0]==='r'?'reflection in '+mir(m):m[0]==='o'?`rotation of ${turn(m)} about ${pt([m[2],m[3]])}`:`enlargement, scale factor ${sf(m)}, centre ${pt([m[3],m[4]])}`;
const tell=(m,h)=>m[0]==='t'?`Translate shape P by the vector ${h?vec(m[1],m[2]):pt([m[1],m[2]])}.`:m[0]==='r'?`Reflect shape P in ${mir(m)}.`:m[0]==='o'?`Rotate shape P ${turn(m)} about ${pt([m[2],m[3]])}.`:`Enlarge shape P by scale factor ${sf(m)}, centre ${pt([m[3],m[4]])}.`;
const cen=m=>m[0]==='o'?[m[2],m[3]]:m[0]==='e'?[m[3],m[4]]:null;
const mid=V=>[V.reduce((s,p)=>s+p[0],0)/V.length,V.reduce((s,p)=>s+p[1],0)/V.length];
// S [corners, class, letter, corner name], a marked corner, m mirror, c centre, ar arrows, ry rays
function grid(o){
  var s='',i,a=o.a;
  for(i=-N;i<=N;i++) s+=`<path class="wtr-g" d="M${px(i)} ${py(N)}V${py(-N)}M${px(-N)} ${py(i)}H${px(N)}"/>`;
  s+=`<path class="wtr-ax" d="M${px(-N)} ${O}H${px(N)}M${O} ${py(N)}V${py(-N)}"/>`;
  o.S.forEach(z=>{s+=`<polygon class="wtr-s wtr-${z[1]}" points="${z[0].map(p=>px(p[0])+','+py(p[1])).join(' ')}"/>`;});
  for(i=-N;i<=N;i++) if(i) s+=`<text class="wtr-n" x="${px(i)}" y="${O+10}">${f(i)}</text><text class="wtr-n wtr-ny" x="${O-3}" y="${py(i)+3}">${f(i)}</text>`;
  if(o.m){var m=o.m,k=m[2];s+=`<path class="wtr-m" d="${m[1]==='x'?`M${px(k)} ${py(N)}V${py(-N)}`:m[1]==='y'?`M${px(-N)} ${py(k)}H${px(N)}`:m[1]==='d'?`M${px(-N)} ${py(-N)}L${px(N)} ${py(N)}`:`M${px(-N)} ${py(N)}L${px(N)} ${py(-N)}`}"/>`;}
  (o.ry||[]).forEach(r=>{s+=`<path class="wtr-ry" d="M${px(r[0][0])} ${py(r[0][1])}L${px(r[1][0])} ${py(r[1][1])}"/>`;});
  (o.ar||[]).forEach(r=>{var x=px(r[1][0]),y=py(r[1][1]),t=Math.atan2(y-py(r[0][1]),x-px(r[0][0])),h=d=>(x-8*Math.cos(t+d)).toFixed(1)+' '+(y-8*Math.sin(t+d)).toFixed(1);
    s+=`<path class="wtr-ar" d="M${px(r[0][0])} ${py(r[0][1])}L${x} ${y}M${h(.5)}L${x} ${y}L${h(-.5)}"/>`;});
  if(o.c) s+=`<path class="wtr-c" d="M${px(o.c[0])-5} ${py(o.c[1])-5}l10 10m0-10l-10 10"/>`;
  o.S.forEach(z=>{var g=mid(z[0]),p=z[0][a],x=px(p[0]),y=py(p[1]),u=x-px(g[0]),v=y-py(g[1]),d=Math.hypot(u,v);
    s+=`<text class="wtr-l wtr-w wtr-${z[1]}" x="${px(g[0]).toFixed(1)}" y="${(py(g[1])+4).toFixed(1)}">${z[2]}</text>`;
    if(z[3]) s+=`<circle class="wtr-d wtr-${z[1]}" cx="${x}" cy="${y}" r="3.2"/><text class="wtr-l wtr-${z[1]}" x="${(x+u/d*11).toFixed(1)}" y="${(y+v/d*11+4.5).toFixed(1)}">${z[3]}</text>`;});
  return `<svg class="wtr-b" viewBox="-4 -4 248 248" aria-hidden="true">${s}</svg>`;
}
const row=(c,l,h)=>({k:'tr',html:`<span class="wtr-row wtr-r${c}"><span class="wtr-chip">${l}</span><span class="ws-m wtr-line">${h}</span></span>`});
const vis=h=>({k:'tr',html:`<div class="wtr-vis">${h}</div>`}),fin=h=>({k:'tr',html:`<span class="wtr-row wtr-fin"><span class="ws-m">${h}</span></span>`});
const sq=n=>f(n)+(n===1?' square':' squares');
const way=(x,y)=>[x?f(ab(x))+(x>0?' right':' left'):'',y?f(ab(y))+(y>0?' up':' down'):''].filter(t=>t).join(' and ')||'no squares';
const rel=(p,c)=>way(p[0]-c[0],p[1]-c[1]);
const nb=h=>h.replace(/(\(−?\d+), (?=−?\d+\))/g,'$1,\u00a0'); // (4, −1) stays on one line
const no=(kind,feedback)=>({correct:false,kind,feedback}),YES={correct:true,feedback:'Correct!'};
function how(m,A){
  var B=go(m,A),c=cen(m),d;
  if(m[0]==='t') return [row('x','across',m[1]?`top number ${f(m[1])}: ${way(m[1],0)}`:'top number 0: no move across'),row('y','up or down',m[2]?`bottom number ${f(m[2])}: ${way(0,m[2])}`:'bottom number 0: no move up or down')];
  if(m[0]==='r'){
    if(m[1]>'c'&&m[1]<'f') return [row('m','mirror',`${line(m)} is the diagonal through (0, 0) that goes ${m[1]==='d'?'up':'down'}`),row('x','swap',m[1]==='d'?'swap the two coordinates':'swap the two coordinates and change both signs')];
    d=m[1]==='x'?A[0]-m[2]:A[1]-m[2];var w=m[1]==='x'?['right of','left of']:['above','below'];
    return [row('m','mirror',(m[2]?'':`${mir(m)} is the line ${line(m)}, `)+`${m[1]==='x'?'an upright':'a flat'} line through ${f(m[2])} on the ${m[1]}-axis`),row('x','count',`A is ${sq(ab(d))} ${w[d>0?0:1]} the mirror`),row('y','flip',`so A′ is ${sq(ab(d))} ${w[d>0?1:0]} it`)];}
  if(m[0]==='o') return [row('m','centre',`from ${pt(c)}, A is ${rel(A,c)}`),row('x','turn',m[1]===2?'half a turn: right becomes left, up becomes down':m[1]===1?'a quarter turn clockwise: up becomes right, right becomes down':'a quarter turn anticlockwise: right becomes up, up becomes left'),row('y','new place',`from ${pt(c)}, A′ is ${rel(B,c)}`)];
  return [row('m','centre',`from ${pt(c)}, A is ${rel(A,c)}`),row('x','× '+sf(m),`multiply both by ${sf(m)}${m[1]<0?'; negative: go to the other side of the centre':''}`),row('y','new place',`from ${pt(c)}, A′ is ${rel(B,c)}`)];
}
const pic=(V,W,a,m)=>{var c=cen(m),k=m[0],A=V[a],B=W[a];
  return grid({S:[[V,'p','P','A'],[W,'q','Q','A′']],a,m:k==='r'?m:0,c,ar:k==='t'?[[A,B]]:k==='r'?V.map((p,i)=>[p,W[i]]).filter(r=>!same(r[0],r[1])):0,ry:k==='o'?[[c,A],[c,B]]:k==='e'?V.map((p,i)=>m[1]<0?[p,W[i]]:[c,m[1]>m[2]?W[i]:p]):0});};
function make(z){
  var k=z.k,m=z.m,V=SH[z.s].map(p=>[p[0]*z.f[0]+z.o[0],p[1]*z.f[1]+z.o[1]]),a=z.a,W=im(m,V),A=V[a],B=W[a],q={k,z},lead='',html='',ask,ans,at,ah,st,op,show=1,slips=[],gen='';
  const cor=(n,X,t)=>`Shape ${n} has corners ${X.map((p,i)=>(i===a?t:'')+pt(p)).join(', ')}.`;
  if(k==='tr'||k==='rf'||k==='ro'||k==='en'){
    show=0;lead=tell(m);html=tell(m,1);ask='Draw the image, Q. Where is A′?';ans=B;at=pt(B);ah=pic(V,W,a,m)+`<span>A′ ${at}</span>`;
    st=how(m,A).concat([vis(pic(V,W,a,m)),fin(`A′ is at ${at}`)]);
    const add=(p,t)=>{if(!same(p,B)) slips.push([p,t]);};add(A,'That is where A starts. Where does it land?');
    if(k==='tr'){add([A[0]+m[2],A[1]+m[1]],TB);add([A[0]-m[1],A[1]-m[2]],'Check the signs: a negative number means left, or down.');gen='Start at A. Count across first, then up or down.';}
    if(k==='rf'){var D=m[1]==='x'?['r','y',m[2]]:m[1]==='y'?['r','x',m[2]]:['r',m[1]==='d'?'e':'d'];add(go(D,A),`That is the reflection in ${mir(D)}. The mirror here is ${mir(m)}.`);if(m[2]) add(go(['r',m[1],0],A),`That is the reflection in the ${m[1]==='x'?'y':'x'}-axis. The mirror here is ${mir(m)}.`);gen='A′ is as far behind the mirror as A is in front of it.';}
    if(k==='ro'){if(m[1]!==2) add(go(['o',4-m[1],m[2],m[3]],A),`That is ${TN[4-m[1]]}. Turn the other way.`);add(go(['o',m[1],0,0],A),`That is a turn about (0, 0). The centre here is ${pt(cen(m))}.`);gen='Count from the centre to A, then turn that path.';}
    if(k==='en'){add(go(['e',m[1],m[2],0,0],A),`That is an enlargement from (0, 0). The centre here is ${pt(cen(m))}.`);if(m[1]<0) add(go(['e',-m[1],m[2],m[3],m[4]],A),'A negative scale factor goes to the other side of the centre.');gen=`Count from the centre to A, then multiply by ${sf(m)}.`;}
  } else if(k==='nm'){
    lead='The diagram shows shape P and its image, Q.';ask='Which type of transformation takes P to Q?';ans=m[0];at={t:'translation',r:'reflection',o:'rotation',e:'enlargement'}[ans];
    st=[row('x','size',ans==='e'?'Q is a different size':'Q is the same size'),row('y','way round',{t:'Q faces the same way as P, so P slides',r:'Q is a mirror image of P, so P flips',o:'Q is not a mirror image, but it points another way, so P turns',e:'only an enlargement does this'}[ans]),vis(pic(V,W,a,m)),fin(at)];
  } else if(k==='tv'){
    lead='Shape P is translated to shape Q.';ask='Write the vector.';ans=[m[1],m[2]];at=pt(ans);ah=vec(m[1],m[2]);
    st=[row('m','one corner','follow A to A′, not the gap between the shapes'),row('x','across',m[1]?`${way(m[1],0)}: top number ${f(m[1])}`:'no move across: top number 0'),row('y','up or down',m[2]?`${way(0,m[2])}: bottom number ${f(m[2])}`:'no move up or down: bottom number 0'),vis(pic(V,W,a,m)),fin(`the vector is ${ah}`)];
    slips=[[[m[2],m[1]],TB],[[-m[1],-m[2]],'That goes from Q to P. Go from P to Q.']].filter(x=>!same(x[0],ans));gen='Follow A to A′: how far across, then how far up or down?';
  } else if(k==='tb'){
    var n=z.n,s=[m[1]+n[1],m[2]+n[2]];show=0;lead=`Shape P is translated by the vector ${pt([m[1],m[2]])}, then by the vector ${pt([n[1],n[2]])}.`;html=`Shape P is translated by the vector ${vec(m[1],m[2])}, then by the vector ${vec(n[1],n[2])}.`;
    ask='Which vector takes the final image back to P?';ans=[-s[0],-s[1]];at=pt(ans);ah=vec(ans[0],ans[1]);W=im(n,im(m,V));
    st=[row('x','top',`${f(m[1])} ${n[1]<0?'−':'+'} ${f(ab(n[1]))} = ${f(s[0])}`),row('y','bottom',`${f(m[2])} ${n[2]<0?'−':'+'} ${f(ab(n[2]))} = ${f(s[1])}`),row('m','go back','change both signs'),vis(pic(V,W,a,['t',s[0],s[1]])),fin(`the vector is ${ah}`)];
    slips=[[s,'That goes from P to the final image. The question asks for the way back.'],[[ans[1],ans[0]],TB]].filter(x=>!same(x[0],ans));gen='Add the top numbers, add the bottom numbers, then change both signs.';
  } else if(k==='rl'){
    lead='Shape P is reflected to shape Q.';ask='Write the equation of the mirror line.';ans=m;at=line(m)+(m[2]===0?` (the ${m[1]==='x'?'y':'x'}-axis)`:'');
    st=[row('m','halfway',`the mirror is halfway between A ${pt(A)} and A′ ${pt(B)}`),row('x','equation',m[1]==='x'||m[1]==='y'?`every point on it has ${line(m)}`:`it is the diagonal ${line(m)}: the coordinates swap${m[1]==='e'?' and change sign':''}`),vis(pic(V,W,a,m)),fin(`the mirror line is ${line(m)}`)];
  } else if(k==='sf'){
    lead='Shape Q is an enlargement of shape P.';ask='What is the scale factor?';ans=m[1]/m[2];at=sf(m);var e0=V[0],e1=V[1],l1=ab(e1[0]-e0[0]),l2=ab(W[1][0]-W[0][0]);
    st=[row('m','one side',`the flat side of P is ${sq(l1)} long`),row('x','its image',`the same side of Q is ${sq(l2)} long`),row('y','divide',`${f(l2)} ÷ ${f(l1)} = ${at}`),vis(pic(V,W,a,m)),fin(`scale factor ${at}`)];
  } else if(k==='fc'||k==='ec'){
    var c=cen(m);ans=c;at=pt(c);lead=k==='fc'?`Shape Q is the image of P after a rotation of ${turn(m)}.`:`Shape Q is an enlargement of P with scale factor ${sf(m)}.`;ask=`Find the centre of ${k==='fc'?'rotation':'enlargement'}.`;
    st=k==='fc'?[row('m','trace','trace P, hold a pencil on a point and turn, until P lands on Q'),row('x','test A',`from ${at}, A is ${rel(A,c)}`),row('y','test A′',`from ${at}, A′ is ${rel(B,c)}: the same distance, turned ${turn(m)}`)]:
      [row('m','lines','join each corner of P to the matching corner of Q'),row('x','cross',`the lines all meet at ${at}`),row('y','check',`from ${at}, A is ${rel(A,c)} and A′ is ${rel(B,c)}: × ${sf(m)}`)];
    st.push(vis(pic(V,W,a,m)),fin(`the centre is ${at}`));gen=k==='fc'?'The centre is the same distance from A as from A′. Test your point with tracing paper.':'Join A to A′, then join another pair of corners. Where do the lines meet?';
    if(!same(c,[0,0])) slips.push([[0,0],`Not (0, 0) this time. ${gen}`]);
  } else {
    var X=z.x,ow;
    if(k==='mc'){lead='The diagram shows shape P and its image, Q.';ask='Which is the full description? Answer A, B or C.';}
    else{show=0;var n1=z.n;lead=`${tell(m).slice(0,-1)}, then ${tell(n1).replace('shape P','the image').replace(/^R/,'r')}`;ask='Which single transformation does the same job? Answer A, B or C.';var W1=W;W=im(n1,W);}
    var T=[z.r].concat(X);op=z.p.map(i=>say(T[i]));ow=z.p.map(i=>say(T[i],1));ans=at=AB[z.p.indexOf(0)];q.full=`${ans}: ${say(z.r)}`;
    st=k==='mc'?[row('x','type',`${{t:'P slides',r:'Q is a mirror image',o:'P turns',e:'the size changes'}[m[0]]}: ${m[0]==='e'?'an':'a'} ${say(m).split(/ |,/)[0]}`)].concat(how(m,A)):
      [row('x','first move',`A ${pt(A)} goes to ${pt(W1[a])}`),row('y','second move',`${pt(W1[a])} goes to ${pt(W[a])}`),row('m','compare',{t:'P and the final image face the same way: a translation',r:'the final image is a mirror image: a reflection',o:'the final image is the right way round, but it has turned: a rotation'}[z.r[0]])];
    st.push(vis(k==='mc'?pic(V,W,a,m):grid({S:[[V,'p','P','A'],[W1,'r','',''],[W,'q','Q','A′']],a,m:z.r[0]==='r'?z.r:0,c:cen(z.r)})),fin(`${ans}: ${say(z.r,1)}`));
    q.opts=op;q.optHtml=ow;gen=k==='mc'?'Test each description on corner A. Does it land on A′?':'Follow corner A through both moves, then test each answer on A.';
  }
  var data=cor('P',V,'A')+(show?' '+cor('Q',W,'A′'):''),shown=k==='ro'||k==='en'?cen(m):0;
  q.html=`<span class="ws-m wtr-q">${html||lead}<span class="wtr-pic">${grid({S:show?[[V,'p','P','A'],[W,'q','Q','A′']]:[[V,'p','P','A']],a,c:shown})}</span><span class="wtr-sr">${data}</span><b class="wtr-ask">${ask}</b>${op?`<span class="wtr-mc">${q.optHtml.map((x,i)=>`<span><b>${AB[i]}</b> <span>${x}</span></span>`).join('')}</span>`:''}</span>`;
  Object.assign(q,{answer:ans,slips,hint:gen,text:[lead,data,ask,op?op.map((x,i)=>`${AB[i]}: ${x}`).join(' '):''].filter(x=>x).join(' '),equation:true,steps:st,answerText:at,answerHtml:`<span class="ws-m wtr-a">${ah||at}</span>`});
  q.html=nb(q.html);q.answerHtml=nb(q.answerHtml);st.forEach(x=>{x.html=nb(x.html);});q.check=t=>check(q,t);
  return q;
}
// ── reading answers ──
function check(q,s0){
  var s=String(s0==null?'':s0).toLowerCase().replace(/[−–—]/g,'-').replace(/½/g,' 1/2 ').trim(),k=q.k,A=q.answer;if(!s) return no('parse','Type your answer first.');
  if(q.opts){var g=s.replace(/^(option|answer)\s*/,'').match(/^\(?([a-c])\)?[.:)]?(\s|$)/);if(!g) return no('parse','Answer A, B or C.');return g[1].toUpperCase()===A?YES:no('wrong',q.hint);}
  if(k==='nm'){var h=[['t',/transl|slid/],['r',/refl|flip/],['o',/rotat|turn/],['e',/enlarg|dilat|scal/]].filter(x=>x[1].test(s));
    if(h.length!==1) return no('parse','Answer translation, reflection, rotation or enlargement.');
    return h[0][0]===A?YES:no('wrong',A==='e'?'Compare the sizes of P and Q.':h[0][0]==='e'?'P and Q are the same size.':'Does P slide, flip or turn? Follow the corners round from A.');}
  if(k==='rl'){var t=s.replace(/^.*\bis\b/,'').replace(/mirror|line|the|\s/g,''),r=/^x-?axis$/.test(t)?['y',0]:/^y-?axis$/.test(t)?['x',0]:0,e;
    if(!r&&(e=t.match(/^([xy])=(-?\d+(?:\.\d+)?)$/))) r=[e[1],+e[2]];
    if(!r&&(e=t.match(/^(?:y=(-?)x|x=(-?)y)$/))) r=[e[1]||e[2]?'e':'d'];
    if(!r) return no('parse','Write an equation, like x = 2 or y = x.');
    if(r[0]===A[1]&&(r[0]>'w'?r[1]===A[2]:1)) return YES;
    return no('wrong',r[0]>'w'&&A[1]>'w'&&r[0]!==A[1]?'x = a number is an upright line. y = a number is a flat line.':'The mirror is halfway between A and A′.');}
  if(k==='sf'){var u=s.replace(/scale|factor|sf|times|[×x=:]/g,'').trim().match(/^(-?\d+(?:\.\d+)?)(?:\s*\/\s*(\d+))?$/);if(!u) return no('parse','Type a number, like 3 or 1/2.');
    u=u[1]/(u[2]||1);return ab(u-A)<1e-9?YES:no('wrong',ab(u*A-1)<1e-9?'That takes Q back to P. Go from P to Q.':'Divide a side of Q by the matching side of P.');}
  var v,w=/right|left|up|down/.test(s);
  if(w){v=[0,0];s.replace(/(\d+)\s*(?:squares?\s*)?(right|left|up|down)/g,(x,n,d)=>{v[d==='right'||d==='left'?0:1]=d==='left'||d==='down'?-n:+n;});}
  else v=(s.match(/-?\s*\d+(\.\d+)?/g)||[]).map(x=>+x.replace(/\s/g,''));
  if(v.length!==2) return no('parse','Write two numbers, like (4, −1).');
  if(same(v,A)) return YES;
  var hit=q.slips.find(x=>same(x[0],v));
  return no('wrong',hit?hit[1]:same(v,[A[1],A[0]])?'Coordinates go (x, y): across first.':q.hint);
}
// ── making questions ──
const ok=V=>V.every(p=>ab(p[0])<=N&&ab(p[1])<=N&&p[0]%1===0&&p[1]%1===0);
const box=V=>[0,1].map(i=>[Math.min(...V.map(p=>p[i])),Math.max(...V.map(p=>p[i]))]);
const apart=(V,W)=>{var a=box(V),b=box(W);return a[0][1]<b[0][0]||b[0][1]<a[0][0]||a[1][1]<b[1][0]||b[1][1]<a[1][0];};
function start(r,small){var s=small?r.int(0,3):r.int(0,SH.length-1),S=SH[s],g=[r.pick([1,-1]),r.pick([1,-1])];
  return {s,f:g,o:[r.int(-6,6),r.int(-6,6)],a:r.int(0,S.length-1)};}
// clear of the axis numbers, with room for the letter A
const quad=V=>box(V).every(b=>b[0]>=0||b[1]<=0),room=p=>ab(p[0])<N&&ab(p[1])<N;
const cors=z=>SH[z.s].map(p=>[p[0]*z.f[0]+z.o[0],p[1]*z.f[1]+z.o[1]]);
function fit(r,k,mk,o){o=o||{};for(var t=0;t<200;t++){var z=start(r,o.small),m=mk(r),V=cors(z),c=cen(m);if(!ok(V)||!quad(V)||!V[z.a][0]||!V[z.a][1]||!room(V[z.a])) continue;var W=im(m,V);
  if(!ok(W)||!room(W[z.a])||same(V[z.a],W[z.a])||m[0]!=='e'&&!(quad(W)&&apart(V,W))||c&&(same(V[z.a],c)||Math.hypot(mid(V)[0]-c[0],mid(V)[1]-c[1])<1)) continue;if(m[0]==='e'&&V.some(p=>same(p,c))&&k!=='en') continue;
  z.k=k;z.m=m;return z;}return null;}
const nz=(r,a)=>r.int(1,a)*r.pick([1,-1]),tv=r=>r()<.15?r.pick([['t',nz(r,7),0],['t',0,nz(r,7)]]):['t',nz(r,8),nz(r,8)];
const ax=r=>['r',r.pick(['x','y']),0],ln=r=>['r',r.pick(['x','y']),nz(r,3)],dg=r=>['r',r.pick(['d','e'])],o0=r=>['o',r.int(1,3),0,0],oc=r=>['o',r.int(1,3),r.int(-3,3),r.int(-3,3)];
const e0=r=>['e',r.int(2,3),1,0,0],ec=r=>['e',r.int(2,3),1,r.int(-6,6),r.int(-6,6)],eg=r=>r.pick([['e',1,2],['e',-1,1],['e',-2,1],['e',-1,2]]).concat([r.int(-4,4),r.int(-4,4)]);
const far=m=>{var c=cen(m);return c&&same(c,[0,0])?null:m;},must=(r,g,h)=>{for(var i=0;i<30;i++){var m=g(r);if(h(m)) return m;}return g(r);};
const oo=r=>must(r,oc,far),key=m=>m.join();
// two wrong descriptions, each a real slip
function wrong(r,m){var k=m[0],c=cen(m),X=k==='t'?[['t',-m[1],-m[2]],['t',m[2],m[1]],['t',m[1],-m[2]]]:
    k==='r'?(m[1]<'w'?[['r',m[1]==='d'?'e':'d'],['r','x',0],['r','y',0]]:[['r',m[1]==='x'?'y':'x',m[2]],['r',m[1],m[2]+1],['r',m[1],-m[2]]]):
    k==='o'?[['o',m[1]===2?1:4-m[1],c[0],c[1]],['o',m[1],c[1],c[0]],['o',m[1],c[0]+1,c[1]],['o',m[1]===2?3:2,c[0],c[1]]]:
    [['e',m[1]===3?2:3,1,c[0],c[1]],['e',m[1],m[2],c[1],c[0]],['e',m[1],m[2],-c[0],-c[1]]];
  var seen={},out=[];seen[key(m)]=1;X=X.filter(x=>!seen[key(x)]&&(seen[key(x)]=1));while(X.length&&out.length<2) out.push(X.splice(r.int(0,X.length-1),1)[0]);return out;}
const choose=(r,z,m)=>{z.r=m;z.x=wrong(r,m);if(z.x.length<2) return null;var A=cors(z),B=im(m,A);if(z.x.some(x=>im(x,A).every((p,i)=>same(p,B[i])))) return null;z.p=PM[r.int(0,5)];return z;};
const PAIR=[r=>{var a=r.int(-3,3),b=a+nz(r,3),x=r.pick(['x','y']);return [['r',x,a],['r',x,b],x==='x'?['t',2*(b-a),0]:['t',0,2*(b-a)]];},
  r=>{var a=r.int(-2,2),b=r.int(-2,2),s=r()<.5;return s?[['r','x',a],['r','y',b],['o',2,a,b]]:[['r','y',b],['r','x',a],['o',2,a,b]];},
  r=>{var c=[r.int(-2,2),r.int(-2,2)],q=r.pick([1,3]);return [['o',q].concat(c),['o',q].concat(c),['o',2].concat(c)];},
  r=>r()<.5?[['r','y',0],['r','d'],['o',3,0,0]]:[['r','x',0],['r','d'],['o',1,0,0]],
  r=>{var q=r.pick([1,3]);return [['o',2,0,0],['o',q,0,0],['o',4-q,0,0]];}];
const EN='Count from the centre to each corner, then multiply by the scale factor.',W=(t,w,mk)=>({t,w,make:mk});
var levels={
  bronze:{label:'Bronze',templates:[
    W('1',3,r=>fit(r,'tr',tv)),W('2',3,r=>fit(r,'rf',ax)),W('3',2,r=>fit(r,'ro',o0)),W('4',2,r=>fit(r,'en',e0,{small:1})),
    W('5',3,r=>fit(r,'nm',r.pick([tv,ln,o0,ec]),{small:r()<.5}))]},
  silver:{label:'Silver',templates:[
    W('1',2,r=>fit(r,'tv',tv)),W('2',2,r=>fit(r,'rf',ln)),W('2',2,r=>fit(r,'rl',r=>r()<.2?ax(r):ln(r))),W('3',3,r=>fit(r,'ro',oo)),
    W('4',2,r=>fit(r,'en',r=>must(r,ec,far),{small:1})),W('4',1,r=>fit(r,'sf',ec,{small:1})),
    W('5',3,r=>{var g=r.pick([tv,ln,oo,ec]),z=fit(r,'mc',g,{small:g===ec});return z&&choose(r,z,z.m);})]},
  gold:{label:'Gold',templates:[
    W('1',1,r=>{var z=fit(r,'tb',tv),n=tv(r);if(!z||!(z.m[1]+n[1])||!(z.m[2]+n[2])||!n[1]||!n[2]||!z.m[1]||!z.m[2]) return null;var X=im(n,im(z.m,cors(z)));if(!ok(X)||!room(X[z.a])) return null;z.n=n;return z;}),
    W('2',2,r=>fit(r,'rf',dg)),W('2',1,r=>fit(r,'rl',dg)),W('3',3,r=>fit(r,'fc',oc)),
    W('4',3,r=>fit(r,'en',eg)),W('4',2,r=>fit(r,'ec',r=>must(r,r=>r()<.5?ec(r):eg(r),m=>m[1]!==-1||m[2]!==1),{small:1})),
    W('5',3,r=>{var P=r.pick(PAIR)(r),z=fit(r,'co',()=>P[0]);if(!z) return null;var V=cors(z),X=im(P[1],im(P[0],V));if(!ok(X)||!room(X[z.a])||!apart(V,X)) return null;z.n=P[1];return choose(r,z,P[2]);})]}
};
L.register({
  id:'transformations',title:'Transformations',equation:true,
  topics:[['Translations','In a vector, the top number is across (right is positive) and the bottom number is up (positive) or down.'],
    ['Reflections',{bronze:'Each corner lands as far behind the mirror as it started in front.',silver:'x = 2 is an upright line. y = 2 is a flat line. Draw the mirror first.',gold:'y = x and y = −x are diagonal lines through (0, 0). Turn the page if it helps.'}],
    ['Rotations','You need an angle, a direction and a centre. Count from the centre, or use tracing paper.'],
    ['Enlargements',{bronze:EN,silver:EN,gold:'Between 0 and 1 the shape gets smaller. A negative scale factor goes to the other side of the centre.'}],
    ['Describe and combine',{bronze:'Slide, flip, turn or change size? Follow one corner.',silver:'Test each description on one corner.',gold:'Follow one corner through both moves.'}]].map(([name,line])=>({name,line})),
  tip:'Type a point as <kbd>(4, -1)</kbd>, a vector as <kbd>(3, -2)</kbd>, a line as <kbd>x = 2</kbd>, or a word or letter.',
  instruction:{bronze:'Follow one corner at a time. Tracing paper helps.',silver:'Draw the mirror line or mark the centre first. Then count from it.',gold:'Follow one corner, then check with a second one.'},
  levels,  make:z=>z&&make(z)
});
})();
