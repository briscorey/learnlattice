/* Skill (Geometry, Grades 6–8): area and perimeter. Bronze rectangles, squares, right-angled triangles; silver
triangles, parallelograms, trapezia, L-shapes; gold missing sides, frames, missing lengths, mixed units. Diagrams
(SVG, aria-hidden, described in words) are to scale unless marked. Tests: tests/worksheets-area-and-perimeter.test.js */
(()=>{
'use strict';
var L=typeof module!=='undefined'&&module.exports?require('./engine.js'):window.LLWS;
const M=L.MINUS,ab=Math.abs,f1=v=>Math.round(v*10)/10,pt=p=>p[0]+' '+p[1];
const nf=v=>String(+v.toFixed(2)),sq=u=>u+'²',U=(v,u)=>nf(v)+' '+u;
const ln=(a,b,c)=>`<line class="${c}" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`;
var BX=[];
function svg(w,h,b,nds){
 if(nds) BX.push([w-62,h+8,w]),b+=`<text class="wap-nds" x="${w}" y="${h+12}">Not drawn to scale</text>`;
 var x0=Math.min(0,...BX.map(v=>v[0]-4)),y0=Math.min(0,...BX.map(v=>v[1]-10)),x1=Math.max(w,...BX.map(v=>v[2]+4)),y1=Math.max(h,...BX.map(v=>v[1]+10));BX=[];
 return `<svg class="wap-d" viewBox="${f1(x0)} ${f1(y0)} ${f1(x1-x0)} ${f1(y1-y0)}" style="--h:${Math.round(y1-y0)}" aria-hidden="true">${b}</svg>`;
}
// a label beside segment a-b: outside a polygon edge, or away from c (towards it if inside); slid if it hits a label
function lab(a,b,t,cl,c,inside,fr){
 fr=fr||.5;var dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy),n=[-dy/l,dx/l],hw=t.length*3.6+2,p,i,T=[[0,0],[0,.3],[0,-.3],[0,.4],[0,-.4],[16,0]];
 if(c&&(n[0]*(c[0]-a[0]-dx*fr)+n[1]*(c[1]-a[1]-dy*fr)>0)!==!!inside) n=[-n[0],-n[1]];
 for(i=0;i<12;i++){var k=T[i%6],e=fr+k[1],o=5+hw*ab(n[0])+8*ab(n[1])+k[0],s=i<6?1:-1;p=[f1(a[0]+dx*e+n[0]*o*s),f1(a[1]+dy*e+n[1]*o*s)];
  if(!BX.some(v=>p[0]-hw<v[2]&&p[0]+hw>v[0]&&ab(p[1]-v[1])<15)||i===5&&!c) break;}
 BX.push([p[0]-hw,p[1],p[0]+hw]);
 return `<g class="wap-e wap-c${cl}" data-e="${pt(a)} ${pt(b)}"><text x="${p[0]}" y="${p[1]}">${t}</text></g>`;
}
const corner=(p,a,b)=>{var u=(q,s)=>{var d=Math.hypot(q[0]-p[0],q[1]-p[1]);return [p[0]+(q[0]-p[0])*s/d,p[1]+(q[1]-p[1])*s/d];},x=u(a,9),y=u(b,9);
 return `<path class="wap-sq" d="M${pt(x.map(f1))}L${pt([f1(x[0]+y[0]-p[0]),f1(x[1]+y[1]-p[1])])}L${pt(y.map(f1))}"/>`;};
// V vertices (units, y up, anticlockwise); E labels [edge, text, class, where]; Hs dashed heights [[top, foot], text]
function draw(V,E,Hs,o){
 o=o||{};var all=V.concat(o.hole?[[o.hole[0],o.hole[1]]]:[]).concat(...(Hs||[]).map(h=>h[0]));
 var xs=all.map(p=>p[0]),ys=all.map(p=>p[1]),x0=Math.min(...xs),y0=Math.min(...ys),sx=Math.max(...xs)-x0,sy=Math.max(...ys)-y0,nds=0,kx=1,ky=1;
 if(sx>3.2*sy){ky=sx/3.2/sy;nds=1;} else if(sy>2*sx){kx=sy/2/sx;nds=1;}
 var W=230,H=150,s=Math.min((W-50)/(sx*kx),(H-40)/(sy*ky)),ox=(W-sx*kx*s)/2,oy=(H-sy*ky*s)/2;
 const S=p=>[f1(ox+(p[0]-x0)*kx*s),f1(H-oy-(p[1]-y0)*ky*s)];
 var P=V.map(S),b=`<polygon class="wap-sh wap-f${o.f||1}" points="${P.map(pt).join(' ')}"/>`;
 if(o.grid){for(var i=1;i<o.grid[0];i++) b+=ln(S([i,0]),S([i,o.grid[1]]),'wap-g');for(i=1;i<o.grid[1];i++) b+=ln(S([0,i]),S([o.grid[0],i]),'wap-g');}
 if(o.ext) b+=ln(S(o.ext[0]),S(o.ext[1]),'wap-x');
 if(o.hole){var h=o.hole,Q=[[h[0],h[1]],[h[0]+h[2],h[1]],[h[0]+h[2],h[1]+h[3]],[h[0],h[1]+h[3]]].map(S),hc=[(Q[0][0]+Q[2][0])/2,(Q[0][1]+Q[2][1])/2];
  b+=`<polygon class="wap-hole" points="${Q.map(pt).join(' ')}"/>`+lab(Q[2],Q[3],h[4],'k',hc,1)+lab(Q[1],Q[2],h[5],'k',hc,1);}
 (o.sq||[]).forEach(i=>{var n=V.length;b+=corner(P[i],P[(i+1)%n],P[(i+n-1)%n]);});
 (o.tk||[]).forEach(i=>{var a=P[i],z=P[(i+1)%V.length],m=[(a[0]+z[0])/2,(a[1]+z[1])/2],d=Math.hypot(z[0]-a[0],z[1]-a[1]),n=[-(z[1]-a[1])/d*5,(z[0]-a[0])/d*5];b+=ln([f1(m[0]+n[0]),f1(m[1]+n[1])],[f1(m[0]-n[0]),f1(m[1]-n[1])],'wap-tk');});
 E.forEach(e=>{b+=lab(P[e[0]],P[(e[0]+1)%V.length],e[1],e[2]||'k',0,0,e[3]);});
 (Hs||[]).forEach(h=>{var a=S(h[0][0]),q=S(h[0][1]);b+=ln(a,q,'wap-h')+corner(q,a,S(h[0][1][0]>V[0][0]+.01?V[0]:V[1]))+lab(a,q,h[1],h[2],S(h[0][1][0]>V[1][0]||h[0][1][0]<(V[0][0]+V[1][0])/2?V[0]:V[1]),0,.65);});
 return svg(W,H,b,nds);
}
const row=(c,l,h)=>({k:'ap',html:`<span class="wap-row wap-r${c}"><span class="wap-chip">${l}</span><span class="ws-m wap-line">${h}</span></span>`});
const vis=h=>({k:'ap',html:`<div class="wap-row wap-vis">${h}</div>`});
const NM={rect:'rectangle',sq:'square',rtri:'right-angled triangle',trip:'triangle',tri:'triangle',par:'parallelogram',trap:'trapezium',L:'L-shape'};
const sum=l=>l.reduce((t,v)=>t+v,0);
function make(z){
 var k=z.k,u=z.u||'cm',q=Object.assign({},z),A,ask=z.ask==='P'?'perimeter':'area',st=[],txt,V,E=[],Hs=[],o={},o2={},w=z.w,h=z.h,b=z.b,X={},top;
 const D=v=>U(v,u),AS=()=>U(A,sq(u)),R=(f,c,...rest)=>st.push(row('f','formula',f),row('c','work out',c),...rest);
 if(k==='rect'||k==='sq'){
  V=[[0,0],[w,0],[w,h],[0,h]];E=k==='sq'?[[0,D(w)]]:[[0,D(w)],[3,D(h)]];if(k==='sq') o.tk=[0,1,2,3];
  txt=k==='sq'?`Each side is ${D(w)}.`:`It is ${D(w)} long and ${D(h)} wide.`;
  if(ask==='area'){A=w*h;R(k==='sq'?'area = side × side':'area = length × width',`${w} × ${h} = ${AS()}`);if(A<=60) o2.grid=[w,h];X.per=2*(w+h);}
  else{A=2*(w+h);R('perimeter = add all four sides',`${w} + ${h} + ${w} + ${h} = ${D(A)}`);X.half=w+h;X.area=w*h;}
 } else if(k==='rtri'){
  V=[[0,0],[b,0],[0,h]];E=[[0,D(b)],[2,D(h)]];o.sq=[0];if(z.c) E.push([1,D(z.c)]);A=b*h/2;
  txt=`The two shorter sides are ${D(b)} and ${D(h)}${z.c?`, and the longest side is ${D(z.c)}`:''}.`;
  R('area = ½ × base × height (the two sides at the right angle)',`½ × ${b} × ${h} = ${b*h} ÷ 2 = ${AS()}`);X.full=b*h;if(z.c) X.slant=[b*z.c/2,h*z.c/2];X.per=b+h+(z.c||0);
 } else if(k==='trip'){
  var s=z.s,x2=(s[1]*s[1]+s[0]*s[0]-s[2]*s[2])/(2*s[0]);V=[[0,0],[s[0],0],[x2,Math.sqrt(s[1]*s[1]-x2*x2)]];
  E=[[0,D(s[0])],[1,D(s[2])],[2,D(s[1])]];ask='perimeter';A=sum(s);
  txt=`Its sides are ${D(s[0])}, ${D(s[2])} and ${D(s[1])}.`;R('perimeter = add all three sides',`${s[0]} + ${s[2]} + ${s[1]} = ${D(A)}`);
 } else if(k==='tri'){
  var of=z.o,sl=[Math.hypot(of,h),Math.hypot(b-of,h)].map(f1);V=[[0,0],[b,0],[of,h]];
  E=[[0,D(b)],[1,D(sl[1])],[2,D(sl[0])]];Hs=[[[[of,h],[of,0]],D(h),'h']];if(of>b) o.ext=[[b,0],[of,0]];A=b*h/2;
  txt=`The base is ${D(b)} and the perpendicular height is ${D(h)}. The sloping sides are ${D(sl[0])} and ${D(sl[1])}.`;
  R('area = ½ × base × perpendicular height',`½ × ${b} × ${h} = ${b*h} ÷ 2 = ${AS()}`);
  st.splice(1,0,row('n','careful',`the height is the dashed line at right angles to the base${of>b?' (outside the triangle)':''}, not a sloping side`));X.full=b*h;X.slant=sl.map(v=>b*v/2);
 } else if(k==='par'){
  var t=z.t;h=t[1];V=[[0,0],[b,0],[b+t[0],h],[t[0],h]];E=[[0,D(b)],[3,D(t[2])]];
  if(ask==='area'){Hs=[[[[t[0],h],[t[0],0]],D(h),'h']];A=b*h;R('area = base × perpendicular height',`${b} × ${h} = ${AS()}`);
   st.splice(1,0,row('n','careful',`use the height (${D(h)}), not the sloping side (${D(t[2])})`));X.half=b*h/2;X.slant=[b*t[2],b*t[2]/2];X.per=2*(b+t[2]);}
  else{E.push([1,D(t[2])],[2,D(b)]);A=2*(b+t[2]);R('perimeter = add all four sides (opposite sides are equal)',`${b} + ${t[2]} + ${b} + ${t[2]} = ${D(A)}`);X.half=b+t[2];X.area=b*h;}
  txt=`The base is ${D(b)}, ${ask==='area'?`the perpendicular height is ${D(h)} and `:''}the sloping side is ${D(t[2])}.`;
 } else if(k==='trap'){
  var a=z.a,of2=z.o;V=[[0,0],[b,0],[of2+a,h],[of2,h]];E=[[0,D(b)],[2,D(a)]];
  if(of2) Hs=[[[[of2,h],[of2,0]],D(h),'h']]; else{E.push([3,D(h),'h']);o.sq=[0];}
  A=(a+b)*h/2;txt=`The parallel sides are ${D(a)} and ${D(b)}, and the perpendicular height is ${D(h)}.`;
  R('area = ½ × (a + b) × h',`½ × ${a+b} × ${h} = ${(a+b)*h} ÷ 2 = ${AS()}`);st.splice(1,0,row('c','add',`a + b = ${a} + ${b} = ${a+b}`));
  X.full=(a+b)*h;X.slant=[b*h,a*h,a*b*h];
 } else if(k==='L'){
  var W2=z.W,H2=z.H,cw=z.cw,ch=z.ch,mi=z.m,hid=z.hid||[],sd=mi?[W2,H2,W2-cw,ch,cw,H2-ch]:[W2,H2-ch,cw,ch,W2-cw,H2];
  V=mi?[[0,0],[W2,0],[W2,H2],[cw,H2],[cw,H2-ch],[0,H2-ch]]:[[0,0],[W2,0],[W2,H2-ch],[W2-cw,H2-ch],[W2-cw,H2],[0,H2]];
  E=sd.map((v,i)=>[i,hid.includes(i)?'?':D(v),hid.includes(i)?'x':'k',[0,0,mi?0:.3,mi?.3:.7,mi?.7:0,0][i]||.5,D(v)]);
  txt=`Going round from the bottom left corner, its sides are ${sd.map((v,i)=>hid.includes(i)?'?':D(v)).join(', ')}.`;
  if(hid.length) st.push(row('n','missing sides',`${W2} ${M} ${W2-cw} = ${cw} and ${H2} ${M} ${H2-ch} = ${ch}`));
  X.lab=sum(sd.filter((v,i)=>!hid.includes(i)));
  if(ask==='area'){A=W2*H2-cw*ch;o2.ext=mi?[[cw,H2-ch],[W2,H2-ch]]:[[0,H2-ch],[W2-cw,H2-ch]];
   st.push(row('f','split','split it into two rectangles (dashed line)'),row('c','bottom',`${W2} × ${H2-ch} = ${W2*(H2-ch)}`),row('c','top',`${W2-cw} × ${ch} = ${(W2-cw)*ch}`),row('c','add',`${W2*(H2-ch)} + ${(W2-cw)*ch} = ${AS()}`));
   X.box=W2*H2;X.per=2*(W2+H2);}
  else{A=2*(W2+H2);R('perimeter = add all six sides',`${sd.join(' + ')} = ${D(A)}`);X.area=W2*H2-cw*ch;X.four=sum(sd)-cw-ch;}
 } else if(k==='frame'){
  var hw=z.hw,hh=z.hh;V=[[0,0],[w,0],[w,h],[0,h]];E=[[0,D(w)],[3,D(h)]];o.hole=[z.hx,z.hy,hw,hh,D(hw),D(hh)];o.f=2;A=w*h-hw*hh;
  txt=`The large rectangle is ${D(w)} by ${D(h)}. The white rectangle inside it is ${D(hw)} by ${D(hh)}.`;top='Find the shaded area.';
  st.push(row('f','method',`shaded area = large rectangle ${M} white rectangle`),row('c','large',`${w} × ${h} = ${w*h}`),row('c','white',`${hw} × ${hh} = ${hw*hh}`),row('c','take away',`${w*h} ${M} ${hw*hh} = ${AS()}`));
  X.box=w*h;X.add=w*h+hw*hh;
 } else if(k==='miss'){
  var f=z.f,g=z.g,v=z.v,c=(z.b-z.a)/2;A=v;ask='length';
  var ar=[g*v,0,g*v/2,g*v,(z.a+z.b)*v/2,v*v][f],AU=U(ar,sq(u)),fx=[0,0,g*.4,v*.5,c][f],RC=[[0,0],[g,0],[g,v],[0,v]];q.area=ar;q.per=2*(g+v);
  V=[RC,RC,[[0,0],[g,0],[fx,v]],[[0,0],[g,0],[g+fx,v],[fx,v]],[[0,0],[z.b,0],[c+z.a,v],[c,v]],[[0,0],[v,0],[v,v],[0,v]]][f];
  E=[[[0,D(g)],[3,'?','x']],[[0,D(g)],[3,'?','x']],[[0,D(g)]],[[0,D(g)]],[[0,D(z.b)],[2,D(z.a)]],[[0,'?','x']]][f];
  if(f>1&&f<5) Hs=[[[[fx,v],[fx,0]],'?','x']];if(f===5) o.tk=[0,1,2,3];
  txt=[`The rectangle has an area of ${AU}. Its width is ${D(g)}. Find its length.`,`The rectangle has a perimeter of ${D(q.per)}. Its width is ${D(g)}. Find its length.`,
   `The triangle has an area of ${AU} and a base of ${D(g)}. Find its perpendicular height.`,`The parallelogram has an area of ${AU} and a base of ${D(g)}. Find its perpendicular height.`,
   `The trapezium has an area of ${AU}. Its parallel sides are ${D(z.a)} and ${D(z.b)}. Find its perpendicular height.`,`The square has an area of ${AU}. Find the length of one side.`][f];
  top=txt;
  R([`area = length × width, so length = area ÷ width`,`length + width = half the perimeter = ${q.per} ÷ 2 = ${g+v}`,`area = ½ × base × height, so height = 2 × area ÷ base`,
   `area = base × height, so height = area ÷ base`,`area = ½ × (a + b) × h, so h = area ÷ ½(a + b)`,`side × side = area, so side = √area`][f],
   [`${ar} ÷ ${g} = ${D(v)}`,`length = ${g+v} ${M} ${g} = ${D(v)}`,`2 × ${nf(ar)} ÷ ${g} = ${2*ar} ÷ ${g} = ${D(v)}`,`${ar} ÷ ${g} = ${D(v)}`,`½ × (${z.a} + ${z.b}) = ${(z.a+z.b)/2}, and ${nf(ar)} ÷ ${(z.a+z.b)/2} = ${D(v)}`,`√${ar} = ${D(v)}`][f],
   row('k','check',[`${g} × ${v} = ${ar} ✓`,`2 × (${g} + ${v}) = ${q.per} ✓`,`½ × ${g} × ${v} = ${nf(ar)} ✓`,`${g} × ${v} = ${ar} ✓`,`½ × ${z.a+z.b} × ${v} = ${nf(ar)} ✓`,`${v} × ${v} = ${ar} ✓`][f]));
 } else if(k==='units'){
  var f2=z.f,c1=z.c1,c2=z.c2,mm=f2===3,l1=f2===1||mm?U(c1,mm?'mm':'cm'):U(c1/100,'m'),l2=U(c2,mm?'mm':'cm');
  u=f2===1?'m':'cm';ask=f2===2?'perimeter':'area';V=[[0,0],[c1,0],[c1,c2],[0,c2]];E=[[0,l1],[3,l2]];
  A=[c1*c2,c1*c2/1e4,2*(c1+c2),c1*c2/100][f2];var au=ask==='area'?sq(u):u;
  txt=`It is ${l1} long and ${l2} wide.`;top=`Find the ${ask} of the rectangle in ${au}.`;
  st.push(row('u','units',[`change to cm: ${l1} = ${c1} cm`,`change to metres: ${c1} cm = ${nf(c1/100)} m and ${c2} cm = ${nf(c2/100)} m`,`change to cm: ${l1} = ${c1} cm`,`change to cm: ${c1} mm = ${nf(c1/10)} cm and ${c2} mm = ${nf(c2/10)} cm`][f2]),
   row('c','work out',[`${c1} × ${c2} = `,`${nf(c1/100)} × ${nf(c2/100)} = `,`2 × (${c1} + ${c2}) = `,`${nf(c1/10)} × ${nf(c2/10)} = `][f2]+U(A,au)));
  X.raw=[c1/100*c2,c1*c2,2*(c1/100+c2),c1*c2][f2];X.k=[0,c1*c2/100,0,c1*c2/10][f2];
 }
 if(A==null) return null;
 var au2=ask==='area'?sq(u):u,at=U(A,au2);q.u=u;q.au=au2;
 var pic=draw(V,E,Hs,o),sol=draw(V,E.map(e=>e[1]==='?'?[e[0],e[4]||D(A),'x',e[3]]:e),Hs.map(x=>x[1]==='?'?[x[0],D(A),'x']:x),Object.assign({},o,o2));
 st.push(vis(sol),{k:'ap',html:`<span class="wap-row wap-fin"><span class="ws-m">${ask} = <b class="wap-v">${at}</b></span></span>`});
 top=top||`Find the ${ask} of the ${NM[k]}.`;var rest=top===txt?'':' '+txt;
 Object.assign(q,{answer:A,ask,text:top+rest,steps:st,answerText:at,equation:true,X,
  html:`<span class="ws-m wap-q"><span class="wap-ask">${top}</span>${rest?`<span class="wap-sr">${rest}</span>`:''}${pic}<span class="wap-al">${ask[0].toUpperCase()+ask.slice(1)} =</span></span>`,
  answerHtml:`<span class="ws-m wap-ans">${at}</span>`});
 q.check=s=>check(q,s);
 return q;
}
const no=(kind,feedback)=>({correct:false,kind,feedback});
function check(q,s0){
 var s=String(s0==null?'':s0).toLowerCase().replace(/[−–—﹣]/g,'-').replace(/\s+/g,' ').trim().replace(/^(area|perimeter|length|side|height|a|p|h|l)\s*=\s*/,'');
 if(!s) return no('parse','Type your answer first.');
 if(s.length>40) return no('parse','That answer is too long.');
 if(/^\d+,\d{1,2}(\D|$)/.test(s)) return no('parse','Use a decimal point, not a comma: 2.5, not 2,5.');
 var m=s.match(/^(\d{1,3}(?:,\d{3})+|\d*\.?\d+)\s*(.*)$/);
 if(!m) return no('parse','Type a number, for example 24 or 24 '+q.au+'.');
 var v=+m[1].replace(/,/g,''),t=m[2].replace(/\.$/,'').trim(),un=null,sqd=false;
 if(t){
  var mu=t.match(/^(?:(sq\.?|square) )?(mm|cm|m|millimet(?:re|er)s?|centimet(?:re|er)s?|met(?:re|er)s?)(?:\s*(²|\^2|2|squared))?$/);
  if(!mu) return no('parse','I can’t read the unit. Type '+q.au+', or leave the unit off.');
  un=/^(mm|milli)/.test(mu[2])?'mm':/^(cm|centi)/.test(mu[2])?'cm':'m';sqd=!!(mu[1]||mu[3]);
 }
 var right=ab(v-q.answer)<1e-9;
 if(right&&un){
  if(un!==q.u) return no('unit',`The number is right, but the unit is ${q.au}.`);
  if(sqd!==(q.ask==='area')) return no('unit',q.ask==='area'?`The number is right. Area is measured in square units: ${q.au}, not ${q.u}.`:`The number is right. ${q.ask==='length'?'A length':'Perimeter'} is a length, so the unit is ${q.u}, not ${q.u}².`);
 }
 if(right) return {correct:true,feedback:'Correct!'};
 return no('wrong',diag(q,v));
}
function diag(q,v){
 var X=q.X,k=q.k,e=w=>w!=null&&ab(v-w)<1e-9;
 if(k==='units'){
  if(e(X.raw)) return q.f===1?'Change both lengths to metres before you multiply: 100 cm = 1 m.':q.f===3?'Change both lengths to cm first: 10 mm = 1 cm.':'Use one unit for both lengths: change the metres to centimetres first (1 m = 100 cm).';
  if(e(X.k)) return q.f===1?'1 m² is 100 cm × 100 cm = 10,000 cm², not 100 cm². Change the lengths to metres first.':'1 cm² is 10 mm × 10 mm = 100 mm², not 10 mm². Change the lengths to cm first.';
  return 'Change both lengths to the unit the question asks for, then work it out.';
 }
 if(k==='miss'){
  var f=q.f,a=q.area;
  if(f===0&&(e(a-q.g)||e(a*q.g))) return 'Divide the area by the width you know: length = area ÷ width.';
  if(f===1&&e(q.per/2)) return 'That is length + width (half the perimeter). Now take away the width.';
  if(f===1&&e(q.per-q.g)) return `The perimeter has two lengths and two widths. Halve it first: ${q.per} ÷ 2 = ${q.per/2}, then take away ${q.g}.`;
  if(f===2&&e(a/q.g)) return 'The triangle is half of a rectangle: height = 2 × area ÷ base. Double your answer.';
  if(f===4&&e(a/(q.a+q.b))) return 'Halve the sum of the parallel sides first: h = area ÷ ½(a + b).';
  if(f===5&&e(a/2)) return 'Side × side = area, so find the square root of the area, not half of it.';
  return 'Use the formula backwards: put in what you know, then solve.';
 }
 if(q.ask==='area'){
  if(e(X.per)) return 'That is the perimeter (the distance around). Area is the space inside: multiply, don’t add.';
  if(e(X.full)) return k==='trap'?'Halve it: area = ½ × (a + b) × h.':'A triangle is half a rectangle: halve it.';
  if(e(X.half)) return 'Don’t halve: a parallelogram is a rectangle with a slice moved: base × perpendicular height.';
  if(X.slant&&X.slant.some(e)) return k==='trap'?'Add the two parallel sides, then multiply by the height and halve.':'Use the perpendicular height (at right angles to the base, shown dashed), not the sloping side.';
  if(e(X.box)) return k==='frame'?'That is the large rectangle. Take away the white rectangle.':'That is the whole rectangle around the shape. Split the L-shape into two rectangles instead.';
  if(e(X.add)) return 'Take the white rectangle away from the large one, don’t add it.';
  if(e(X.lab)) return 'That adds the side lengths, which gives a perimeter. Split the shape into rectangles and multiply.';
  return k==='L'?'Split the shape into two rectangles, find each area, then add.':'Look again at the formula, and check your multiplying.';
 }
 if(e(X.area)) return 'That is the area. Perimeter is the distance around the edge: add the sides.';
 if(e(X.half)) return 'That adds only two of the sides. Go all the way round: every side once.';
 if(e(X.lab)) return 'Two sides have no label. Work them out from the sides opposite, then add all six.';
 if(e(X.four)) return 'Add every side: there are six, not four.';
 return 'Go round the shape and add every side once.';
}
// levels
const W=(w,mk)=>({w,make:mk}),UU=r=>r.pick(['cm','cm','m','mm']),C=Math.ceil,F=Math.floor;
const TR=[[3,4,5],[6,8,10],[5,12,13],[8,6,10],[4,3,5],[9,12,15],[12,5,13],[8,15,17]];
var levels={
 bronze:{label:'Bronze',templates:[
  W(4,r=>{var w=r.int(3,15),h=r.int(2,12),sqr=r()<.25;return w<=h&&!sqr?null:{k:sqr?'sq':'rect',w,h:sqr?w:h,u:UU(r),ask:r()<.5?'A':'P'};}),
  W(2,r=>{var b=r.int(3,14),h=r.int(3,12),t=r.pick(TR);if(r()<.3){b=t[0]*r.int(1,2);h=t[1]*b/t[0];if(h%1) return null;return {k:'rtri',b,h,c:t[2]*b/t[0],u:UU(r)};}return b*h%2?null:{k:'rtri',b,h,u:UU(r)};}),
  W(2,r=>{var s=[r.int(4,15),r.int(4,15),r.int(4,15)];s.sort((x,y)=>y-x);if(s[0]>=.9*(s[1]+s[2])) return null;var o=r.int(0,2);return {k:'trip',s:[s[o],s[(o+1)%3],s[(o+2)%3]],u:UU(r)};})
 ]},
 silver:{label:'Silver',templates:[
  W(3,r=>{var b=r.int(4,16),h=r.int(3,12),o=r()<.3?b+r.int(C(b*.3),C(b*.7)):r.int(C(b*.25),F(b*.75));return h<b*.35||h>b*1.3?null:{k:'tri',b,h,o,u:UU(r)};}),
  W(3,r=>{var t=r.pick(TR),m=r.int(1,2);t=t.map(v=>v*m);if(t[2]>20) return null;return {k:'par',b:r.int(t[0]+2,20),t,u:UU(r),ask:r()<.65?'A':'P'};}),
  W(3,r=>{var a=r.int(2,12),b=r.int(a+2,18),h=r.int(2,12),o=r()<.3?0:r.int(1,b-a);return {k:'trap',a,b,h,o,u:UU(r)};}),
  W(3,r=>{var W2=r.int(6,16),H2=r.int(5,14),cw=r.int(C(W2*.4),F(W2*.65)),ch=r.int(Math.max(3,C(H2*.4)),F(H2*.65));return {k:'L',W:W2,H:H2,cw,ch,m:r()<.5,u:UU(r),ask:r()<.6?'A':'P'};})
 ]},
 gold:{label:'Gold',templates:[
  W(3,r=>{var W2=r.int(7,18),H2=r.int(6,15),cw=r.int(C(W2*.4),F(W2*.65)),ch=r.int(Math.max(3,C(H2*.4)),F(H2*.65)),m=r()<.5;return {k:'L',W:W2,H:H2,cw,ch,m,u:UU(r),ask:r()<.5?'A':'P',hid:m?[3,4]:[2,3]};}),
  W(2,r=>{var w=r.int(8,20),h=r.int(6,14),hw=r.int(C(w*.45),w-3),hh=r.int(C(h*.45),h-2);return {k:'frame',w,h,hw,hh,hx:r.int(1,w-hw-1),hy:r.int(1,h-hh-1),u:r.pick(['cm','m'])};}),
  W(3,r=>{var f=r.int(0,5),g=r.int(3,15),v=r.int(2,14),a=r.int(2,10),b=a+2*r.int(1,4);
   if(f===2&&g*v%2||f===4&&(a+b)*v%2) return null;return {k:'miss',f,g,v,a,b,u:UU(r)};}),
  W(2,r=>{var f=r.int(0,3),c1=f===0?100*r.int(2,6):f===1?r.pick([150,250,120,300,350,450]):f===2?r.pick([150,250,120,180,320]):r.int(3,9)*10,c2=f===3?r.int(2,9)*5:r.int(2,9)*(f===1?r.pick([10,20,40]):5);
   if(f===1&&(c1*c2)%100) return null;return {k:'units',f,c1,c2};})
 ]}
};
L.register({
 id:'area-and-perimeter',
 title:'Area and perimeter',
 equation:true,
 tip:'Type the number; the unit is optional: <kbd>24</kbd>, <kbd>24 cm²</kbd> or <kbd>24 cm^2</kbd>.',
 instruction:{bronze:'Area is the space inside (square units, cm²). Perimeter is the distance around the edge (cm).',silver:'Use the perpendicular height, at right angles to the base, not a sloping side. Split L-shapes into rectangles.',
  gold:'Work out missing sides first, use the formulas backwards, and change to one unit before you multiply.'},
 levels,
 make:(z,level)=>z&&make(z,level)
});
})();
