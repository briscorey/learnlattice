/* Skill (Science, Chemistry, Grades 6–8): separating mixtures. Bronze techniques, properties, apparatus; silver steps in
 order, percentages, yield; gold Rf, unknown dyes, fractional distillation, errors. In drawings ~x is class="wsp-x".
 Tests: tests/worksheets-separating-mixtures.test.js */
(()=>{
'use strict';
var L=typeof module!=='undefined'&&module.exports?require('./engine.js'):window.LLWS;
const ab=Math.abs,K=s=>s.replace(/~(\w+)/g,'class="wsp-$1"'),LET='ABCDE';
// technique: [name, properties (the first is printed), what it separates, why it works]
const TQ={
  fil:['filtration',['size','sol'],'separates an insoluble solid from a liquid','the solid does not dissolve: its particles are too big to pass through the tiny holes in the filter paper, but the water passes through'],
  eva:['evaporation',['bp'],'separates a dissolved solid from its solution','water boils at 100 °C (and evaporates below that), but the dissolved solid has a much higher boiling point, so it is left behind'],
  cry:['crystallisation',['sol','bp'],'grows pure crystals of a dissolved solid from its solution','heat to evaporate some of the water, then cool slowly: the solid is less soluble in cold water, so crystals form and grow'],
  mag:['magnetic separation',['mag'],'removes iron or steel from a mixture of solids','iron, steel and nickel are magnetic, so a magnet attracts them; the other substances are not'],
  sie:['sieving',['size'],'separates solid pieces of different sizes','the holes in the sieve let small particles through and hold back big ones'],
  dec:['decanting',['den'],'separates a liquid from a solid that has settled at the bottom','the solid is denser than water, so it settles at the bottom and the liquid can be poured off'],
  dis:['simple distillation',['bp'],'collects a pure liquid from a solution','the water boils and turns to steam, the condenser turns it back to liquid water, and the solid, with its much higher boiling point, stays in the flask'],
  chr:['chromatography',['sol'],'separates the dyes in an ink','each dye has a different solubility in the solvent (and sticks to the paper differently), so the dyes travel different distances up the paper'],
  fra:['fractional distillation',['bp'],'separates liquids that mix','the liquids have different boiling points: the lowest boiling point reaches the top of the column first']};
const PR={size:'particle size',sol:'solubility',bp:'boiling point',mag:'magnetism',den:'density'};
const PRX={size:/size|\bbig|small|large/,sol:/solub|dissol/,bp:/boil|\bb ?p\b/,mag:/magnet/,den:/dens/};
const TQX={fil:/\bfilt(er|ers|ered|ering|ration)\b/,eva:/\bevap/,cry:/crystal+i[sz]/,mag:/magnet/,sie:/\bsie?v|\bsift/,dec:/decant|pour(ing)? off/,chr:/chromatog/};
// bronze scenarios: [technique, the mixture and what is wanted, also accepted]
const SC=[['fil','Fine sand has been stirred into a beaker of water. You want to collect the sand.'],
  ['fil','Chalk powder does not dissolve in water. You want the chalk back from a cloudy mixture of chalk and water.'],
  ['fil','Coffee grounds are mixed with freshly made coffee. You want the coffee without the grounds.'],
  ['fil','Insoluble copper carbonate powder is mixed with water. You want to collect the solid.'],
  ['fil','Rock salt has been stirred into water, leaving bits of rock and sand. You want a clear salt solution.'],
  ['eva','Sea water is salt dissolved in water. You want the salt quickly; the water is not needed and crystal size does not matter.','cry'],
  ['eva','A sample of rainwater might contain dissolved solids. You want to see whether any solid is left when the water is removed.'],
  ['cry','You want large, pure crystals of copper sulfate from a blue copper sulfate solution.'],
  ['cry','Alum is dissolved in hot water. You want to grow large alum crystals for a display.'],
  ['cry','Sugar is dissolved in water. You want sugar crystals back, but heating sugar until it is dry would burn it.'],
  ['mag','Iron filings are mixed with sulfur powder. You want to remove the iron.'],
  ['mag','Steel paper clips have been spilt into a tub of plastic beads. You want the paper clips out.'],
  ['mag','At a recycling centre, steel cans are mixed with aluminium cans. You want to separate them.'],
  ['sie','Garden soil contains stones and small pebbles. You want fine soil for seed trays.'],
  ['sie','Gravel is mixed with dry sand. You want to separate the gravel from the sand.'],
  ['sie','Dried peas have been spilt into a bag of flour. You want to separate them.'],
  ['dec','Gravel has settled at the bottom of a bucket of water. You want to remove most of the water quickly, without filter paper.'],
  ['dec','Muddy water has stood overnight and the mud has settled. You want the clearer water on top, without filter paper.'],
  ['dis','You want to collect pure drinking water from sea water.'],
  ['dis','You want to collect pure water from a solution of blue ink.'],
  ['dis','Salt solution must be separated so that you keep both the pure water and the salt.'],
  ['chr','You want to find out how many different dyes are in the ink of a black felt-tip pen.'],
  ['chr','You want to check whether the colouring of a sweet contains a banned food dye.'],
  ['chr','A forged note was written in blue ink. You want to find out which of three pens wrote it.']];
const tqH=k=>`<span class="wsp-tq wsp-t-${k}">${TQ[k][0]}</span>`,prH=p=>`<span class="wsp-pr wsp-p-${p}">${PR[p]}</span>`;
// ── apparatus: [part, accepted words, its job, label x, y, point x, y] ──
const lab=(c,x,y,px,py,hl)=>`<g class="wsp-lb${hl?' wsp-hl':''}"><line x1="${x}" y1="${y}" x2="${px}" y2="${py}"/><circle cx="${px}" cy="${py}" r="1.8"/><circle ~lc cx="${x}" cy="${y}" r="8.5"/><text x="${x}" y="${y+4}">${c}</text></g>`;
const FL=(x,y)=>`<path ~fl d="M${x} ${y}c-8 13-8 26 0 31 8-5 8-18 0-31z"/><path ~fi d="M${x} ${y+13}c-4 8-4 14 0 17 4-3 4-9 0-17z"/>`;
const BN=(x,y,h)=>`<rect ~bn x="${x-6}" y="${y}" width="12" height="${h}"/><rect ~bn x="${x-16}" y="${y+h-1}" width="32" height="7" rx="2"/>`;
const AP={
  fil:{w:200,b:`<path ~pap d="M56 22 100 78 144 22z"/><path ~liq d="M66 34h68l-20 26H86z"/><path ~sand d="M86 60h28l-14 18z"/><ellipse ~gl cx="100" cy="19" rx="52" ry="4"/><path ~gl d="M48 19 94 80v60M152 19l-46 61v60"/><path ~liq d="M72 160h56l12 18H60z"/><path ~gl d="M88 122v14l-28 42h80l-28-42v-14"/><circle ~drop cx="100" cy="150" r="2.6"/>`,
    p:[['funnel',/funnel/,'holds the filter paper over the flask',182,30,146,26],['filter paper',/paper/,'tiny holes let water through, not the solid',18,30,63,30],
      ['residue',/residue/,'the solid left in the filter paper',18,74,94,70],['conical flask',/flask|conical/,'collects the filtrate',182,152,134,162],['filtrate',/filtrate/,'the liquid that comes through',18,170,90,170]]},
  eva:{w:200,b:`<path ~liq d="M66 70h68q-34 34-68 0z"/><path ~dish d="M56 62q44 50 88 0"/><path ~stm d="M86 56q-5-8 0-15t0-15M100 54q-5-8 0-15t0-15M114 56q-5-8 0-15t0-15"/><rect ~gz x="46" y="88" width="108" height="5"/><path ~tri d="M50 94h100M60 94 46 178M140 94l14 84"/>${FL(100,99)}${BN(100,132,40)}`,
    p:[['evaporating basin',/basin|dish/,'a wide, shallow dish, so water evaporates fast',182,52,142,64],['salt solution',/solution|salt water/,'its water evaporates, leaving the salt',18,58,88,76],
      ['gauze',/gauze|mesh/,'spreads the heat and holds the basin',182,92,152,90],['tripod',/tripod/,'holds the gauze above the flame',18,140,53,140],['Bunsen burner',/bunsen|burner|flame|heat/,'heats the solution',182,150,106,150]]},
  dis:{w:240,b:`<path ~liq d="M29 128h58a30 30 0 0 1-58 0z"/><path ~gl d="M51 58v34a30 30 0 1 0 14 0V58"/><rect ~stp x="47" y="52" width="22" height="8" rx="2"/><path ~th d="M58 30v42"/><circle ~thb cx="58" cy="74" r="3"/><path ~gl d="M65 68l20 8M65 75l19 8"/>`+
    `<g transform="translate(84 79) rotate(24.9)"><rect ~cj x="10" y="-11" width="104" height="22" rx="4"/><path ~gl d="M0-3h130M0 3h130M104 11v10M20-11v-10"/><path ~wa d="M108 26v-5M24-17v-6"/></g>`+
    `<path ~liq d="M190 158h34v18h-34z"/><path ~gl d="M188 134v44h38v-44"/><circle ~drop cx="203" cy="146" r="2.4"/>${FL(58,135)}${BN(58,166,13)}`,
    p:[['thermometer',/thermomet/,'reads the temperature of the vapour',18,30,58,38],['condenser',/condens/,'cold water around it turns the vapour back to liquid',156,54,132,90],
      ['round-bottomed flask',/flask/,'holds the boiling mixture',14,118,29,118],['distillate',/distillate|pure water/,'the pure liquid collected',230,124,212,166],['Bunsen burner',/bunsen|burner|flame|heat/,'heats the mixture',104,172,64,172]]},
  chr:{w:200,b:`<rect ~rod x="54" y="22" width="92" height="5" rx="2"/><path ~sv d="M66 150h68v24H66z"/><rect ~cp x="84" y="27" width="32" height="139"/><rect ~wet x="84" y="58" width="32" height="108"/><path ~sf d="M84 58h32"/><path ~pl d="M84 140h32"/><circle class="wsp-dye wsp-c0" cx="100" cy="74" r="5"/><circle class="wsp-dye wsp-c1" cx="100" cy="100" r="5"/><circle class="wsp-dye wsp-c2" cx="100" cy="122" r="5"/><path ~gl d="M64 30v146h72V30"/>`,
    p:[['chromatography paper',/paper/,'the solvent soaks up it, carrying the dyes',182,40,115,40],['solvent front',/front/,'how far the solvent has moved',18,58,85,58],
      ['spot of dye',/spot|dot|\bdye|\bink|sample|pigment/,'one dye from the ink',182,100,104,100],['start line',/pencil|start|base ?line|origin/,'drawn in pencil, which does not dissolve',18,140,85,140],
      ['solvent',/^(the )?(solvent|water|ethanol)\b(?!\s*front)/,'dissolves the dyes and carries them up',182,166,132,164]]}};
const AK=['fil','eva','dis','chr'];
const dia=(a,hl)=>{var A=AP[a];return K(`<svg ~fig viewBox="0 0 ${A.w} 186" role="img" aria-label="${TQ[a][0]} apparatus with parts labelled A to E">${A.b}${A.p.map((p,i)=>lab(LET[i],p[3],p[4],p[5],p[6],hl===i)).join('')}</svg>`);};
// ── silver: separations in order; each card names what is there at that point, so only one order works ──
const AW='Add water to the ',SD='and stir until the salt dissolves.',EV='Evaporate the water from the filtrate to leave the salt.',FS='Filter to remove the sand.';
const ORD=[['iron filings, sand and salt','collect all three',[['Hold a magnet over the dry mixture to remove the iron filings.','mag'],[AW+'sand and salt, '+SD,'sol'],['Filter: the sand stays in the filter paper.','fil'],['Heat the filtrate in an evaporating basin until salt crystals form.','eva']]],
  ['sand and salt','collect dry salt',[[AW+'sand and salt, '+SD,'sol'],[FS,'fil'],[EV,'eva']]],
  ['gravel, sand and salt','collect all three',[['Sieve the dry mixture to remove the gravel.','sie'],[AW+'sand and salt, '+SD,'sol'],[FS,'fil'],[EV,'eva']]],
  ['sand and copper sulfate','grow copper sulfate crystals',[['Add warm water and stir until the copper sulfate dissolves.','sol'],[FS,'fil'],['Heat the blue filtrate to evaporate some of the water.','cry','less water makes the solution concentrated'],['Leave the hot, concentrated solution to cool slowly so crystals form.','cry','copper sulfate is less soluble when cold, so crystals grow as it cools']]],
  ['iron filings, sulfur powder and salt','collect all three',[['Use a magnet on the dry mixture to remove the iron filings.','mag'],[AW+'sulfur and salt, '+SD,'sol'],['Filter: the sulfur stays in the filter paper.','fil'],['Heat the salt solution to evaporate the water.','eva']]],
  ['sea water with sand in it','collect pure water',[['Filter the sea water to remove the sand.','fil'],['Boil the filtrate in a flask.','dis','water boils at 100 °C; the salt stays in the flask'],['Cool the steam in a condenser.','dis','cold water around the tube turns the steam back to liquid'],['Collect the pure water in a beaker.','dis','the distillate is pure water']]],
  ['the dyes in a felt-tip pen ink','make a chromatogram',[['Draw a pencil line near the bottom of the paper.','chr','pencil does not dissolve, so the line stays put'],['Put a small spot of the ink on the line.','chr','a small spot keeps the dyes apart'],['Stand the paper in a beaker of solvent, with the solvent below the line.','chr','the solvent soaks up the paper and carries the dyes'],['Take the paper out and mark the solvent front before it dries.','chr','the front is needed to work out Rf values']]]];
const OW={mag:'the iron is magnetic, the rest is not',sol:'salt is soluble in water; sand, sulfur and gravel are not',fil:'the insoluble solid cannot pass through the filter paper',eva:'water boils at a much lower temperature than salt, so only the water leaves',
  sie:'gravel pieces are bigger than the holes; sand grains are smaller'};
// ── gold: boiling points (°C, normal pressure, rounded); each group mixes ──
const LQ={propanone:[56,/propanone|acetone/],methanol:[65,/methanol/],ethanol:[78,/\bethanol/],'propan-1-ol':[97,/propan ?1 ?ol|propanol/],water:[100,/water/],'butan-1-ol':[118,/butan ?1 ?ol|butanol/],
  pentane:[36,/pentane/],hexane:[69,/\bhexane/],heptane:[98,/heptane/],octane:[126,/octane/]};
const LG=[['propanone','methanol','ethanol','propan-1-ol','water','butan-1-ol'],['pentane','hexane','heptane','octane']];
const DS=[['dis','collect pure water from a solution of copper sulfate'],['fra','separate ethanol (boiling point 78 °C) from water (boiling point 100 °C)'],
  ['fra','separate crude oil into fractions such as petrol, kerosene and diesel'],['dis','collect pure water from sea water on a ship'],
  ['fra','separate liquid nitrogen (boiling point −196 °C) from liquid oxygen (boiling point −183 °C)']];
// sources of error: reasons that raise the mass recovered, reasons that lower it (salt, then sand)
const UP=['The salt was not completely dry, so its mass included some water.','The filter paper tore, so some sand got into the salt solution.'],
  DN=['Some salt solution spat out of the evaporating basin while it was heated.','The sand was not rinsed, so some salt solution stayed in the sand and filter paper.','The mixture was stirred for too short a time, so not all of the salt dissolved.'],
  SUP=['The sand was weighed while it was still damp.','The sand was not rinsed, so some salt dried in it.'],SDN=['Some sand stayed stuck to the filter paper.','Some sand was spilt on the way to the balance.'];
const ME=[['chr','the start line was drawn in ink instead of pencil','The ink of the line dissolves in the solvent and runs up the paper, mixing with the dyes.',['The solvent cannot soak up through an ink line.','The dyes become insoluble and stay on the line.']],
  ['chr','the solvent in the beaker was deeper than the start line','The spots dissolve into the solvent in the beaker instead of moving up the paper.',['The solvent front moves too slowly to be marked.','The dyes move up the paper twice as far.']],
  ['chr','the paper was left in until the solvent reached the top edge','The solvent front cannot be marked, so Rf values cannot be calculated.',['The dyes run back down the paper.','The start line washes away.']],
  ['dis','the thermometer bulb was put in the boiling liquid instead of level with the side arm','It reads the temperature of the boiling liquid, not of the vapour going into the condenser.',['The vapour cannot reach the condenser.','The liquid boils at a lower temperature.']],
  ['dis','the cold water was connected to enter at the top of the condenser instead of the bottom','The condenser does not fill with cold water, so less of the vapour is cooled and condensed.',['The cooling water mixes with the distillate.','The thermometer reads too low.']],
  ['fra','the flask was heated so strongly that the liquid boiled very fast','Liquids with close boiling points do not have time to separate in the column, so the fractions are less pure.',['The liquid with the lowest boiling point is never collected.','The column stops the vapour from rising.']]];
const DYC=['red','blue','yellow','green','purple'];
// ── numbers: masses in hundredths of a gram (integers); a ÷ b × 100 in tenths, and whether it is too close to a rounding boundary to ask ──
const g2=n=>(n/100).toFixed(2),gt=n=>String(n/100),dx=(v,k)=>{var t=v.toFixed(k);return ab(+t-v)<1e-9?String(+t):t+'…';};
const rnd=(a,b,s)=>{var t=a*s/b,r=Math.floor(t+.5);return {v:a/b,r,e:ab(t-Math.floor(t)-.5)<.08};},pc=(a,b)=>{var o=rnd(a,b,1000);o.v*=100;return o;},rf=(d,f)=>rnd(d,f,100);
const d1=r=>(r/10).toFixed(1),d2=r=>(r/100).toFixed(2),and=l=>l.slice(0,-1).join(', ')+' and '+l[l.length-1];
const nb=s=>s.replace(/(\d) (°C|mm|g)\b/g,'$1\u00a0$2').replace(/-1-ol/g,'\u20111\u2011ol');
const row=(c,lb,h,viz)=>({k:'sp',html:`<span class="wsp-row wsp-r${c}"><span class="wsp-chip">${lb}</span><span class="wsp-say">${nb(h)}</span></span>`+(viz?`<span class="wsp-viz">${viz}</span>`:'')});
const lst=(c,o)=>`<span class="wsp-${c}s">${o.map((x,i)=>`<span class="wsp-${c}"><b>${LET[i]}</b>${x}</span>`).join('')}</span>`;
// a strip of chromatography paper to scale (1.5 px per mm): start line, solvent front, one spot, the two distances
function strip(f,d,c){
  var y0=176,yf=y0-f*1.5,ys=y0-d*1.5;
  return K(`<svg ~fig viewBox="0 0 240 196" data-fd="${f},${d}" role="img" aria-label="Chromatogram: solvent front ${f} mm and spot ${d} mm above the start line"><rect ~cp x="64" y="${yf-16}" width="56" height="${y0-yf+30}"/><rect ~wet x="64" y="${yf}" width="56" height="${y0-yf+14}"/>`+
    `<path ~sf d="M64 ${yf}h56"/><path ~pl d="M64 ${y0}h56"/><circle class="wsp-dye wsp-c${c}" cx="92" cy="${ys}" r="6"/><text ~tl x="124" y="${y0+4}">start line</text><text ~tl x="124" y="${yf+4}">solvent front</text>`+
    `<path ~dm d="M54 ${y0}V${ys}M50 ${ys}h8M50 ${y0}h8"/><text ~dt x="47" y="${(y0+ys)/2+4}">${d} mm</text><path class="wsp-dm wsp-dmf" d="M200 ${y0}V${yf}M196 ${yf}h8M196 ${y0}h8"/><text ~dt x="206" y="${(y0+yf)/2+4}">${f} mm</text></svg>`);
}
// four references A–D and the unknown X: a dye's spot sits Rf × 130 px above the start line
function chrom(R,C,X){
  var y0=160,xs=[34,74,114,154],sp=(x,i)=>`<circle class="wsp-dye wsp-c${C[i]}" cx="${x}" cy="${(y0-R[i]*130).toFixed(1)}" r="6"/>`;
  return K(`<svg ~fig viewBox="0 0 246 200" data-r="${R.join(',')}" data-x="${X.join(',')}" role="img" aria-label="Chromatogram of four reference dyes, A to D, and the unknown X"><rect ~cp x="10" y="16" width="226" height="160"/><rect ~wet x="10" y="30" width="226" height="146"/>`+
    `<path ~sf d="M10 30h226"/><path ~pl d="M10 ${y0}h226"/><path ~xl d="M188 16v160"/>${R.map((r,i)=>sp(xs[i],i)+`<text ~tc x="${xs[i]}" y="194">${LET[i]}</text>`).join('')}${X.map(i=>sp(212,i)).join('')}<text class="wsp-tc wsp-tx" x="212" y="194">X</text></svg>`);
}
const bar=(a,b,w)=>{var p=a*100/b;return `<span class="wsp-bar"><span class="wsp-seg" style="width:${Math.min(p,100).toFixed(1)}%">${w}</span>${p>100?`<span class="wsp-ex" style="width:${(p-100).toFixed(1)}%"></span>`:''}</span>`;};
const ladder=(l,hl)=>`<span class="wsp-lad">${l.map(n=>`<span class="wsp-rung${n===hl?' wsp-on':''}"><b>${LQ[n][0]} °C</b>${n}</span>`).join('')}</span>`;
function make(z){
  var k=z.k,q={k},st=[],T,H,A,ans='num',at,ah,o,P,x;
  const fin=h=>st.push({k:'sp',html:`<span class="wsp-row wsp-fin"><span class="ws-m">${h}</span></span>`}),R=(...a)=>st.push(row(...a)),fig=s=>`<span class="wsp-qd">${s}</span>`;
  const pct=(m,M,w,lead,y)=>{var r=pc(m,M);A=r.v;q.tol=.051;q.inv=M*100/m;q.raw=m/M;T=lead;
    R('f','formula',`percentage ${y||'of '+w} = ${y?'mass recovered ÷ mass in the mixture':`mass of ${w} ÷ mass of the whole sample`} × 100`);R('c','calculate',`${g2(m)} ÷ ${g2(M)} × 100 = ${dx(r.v,3)}`);R('r','round',`to 1 decimal place: ${d1(r.r)}%`,bar(m,M,w));at=d1(r.r)+'%';};
  if(k==='tq'){
    var s=SC[z.i];A=s[0];ans='tq';q.also=s[2];T=`${s[1]} Which separation technique should you use?`;R('p','property',`${TQ[A][3]}: it uses ${prH(TQ[A][1][0])}`);R('t','technique',tqH(A));
  } else if(k==='pr'){
    var t=q.t=z.t,e=` ${TQ[t][2]}. Which property of the substances does it use?`;P=A=TQ[t][1];ans='pr';T=TQ[t][0][0].toUpperCase()+TQ[t][0].slice(1)+e;H=tqH(t)+e;
    R('t','technique',tqH(t));R('p','how',TQ[t][3]);at=PR[P[0]];ah=prH(P[0]);
  } else if(k==='pt'){
    var a=z.a,j=z.j,p=AP[a].p[j];A=j;ans='pt';q.a=a;q.j=j;at=p[0];ah=`<b class="wsp-pn">${at}</b>`;
    T=`Name the part labelled ${LET[j]} in this ${TQ[a][0]} apparatus.`;H=T+fig(dia(a));T+=` [${a}]`;
    R('d','label '+LET[j],`the line from ${LET[j]} points to the <b>${at}</b>`,dia(a,j));R('k','its job',p[2]);
  } else if(k==='dg'){
    A=z.a;ans='tq';T='Which separation technique does this apparatus show?';H=T+fig(dia(A));T+=` [${A}]`;
    R('d','parts',AP[A].p.map((p,i)=>`${LET[i]} ${p[0]}`).join(', '));R('p','how',TQ[A][3]);R('t','technique',tqH(A));
  } else if(k==='or'){
    o=ORD[z.i];P=o[2];var pm=z.p;A=P.map((x,i)=>LET[pm.indexOf(i)]);ans='ord';q.cards=pm.map(i=>P[i][0]);
    T=`The steps below separate ${/^the/.test(o[0])?'':'a mixture of '}${o[0]} to ${o[1]}. Write the letters in the right order.`;H=T+lst('card',q.cards);
    P.forEach((x,i)=>R(x[1],'step '+(i+1),`<b>${A[i]}</b> ${x[0]} <span class="wsp-why">${x[1]==='sol'?'dissolving':TQ[x[1]][0]}: ${x[2]||OW[x[1]]}</span>`));at=A.join(', ');
  } else if(k==='pc'){
    var M=z.M,m=z.m,w=['salt','iron','gravel'][z.c];
    pct(m,M,w,[`A ${g2(M)} g sample of rock salt was dissolved in water, filtered and evaporated, giving ${g2(m)} g of dry salt. What percentage of the rock salt was salt?`,
      `A magnet removed ${g2(m)} g of iron filings from a ${g2(M)} g mixture of iron and sulfur. What percentage of the mixture was iron?`,
      `Sieving a ${g2(M)} g sample of builders' mix gave ${g2(m)} g of gravel. What percentage of the sample was gravel?`][z.c]);
  } else if(k==='yd'){
    var S=z.S,Rc=z.R,w2=z.c?'iron filings':'salt';
    pct(Rc,S,w2,z.c?`A mixture contained ${g2(S)} g of iron filings. The magnet recovered ${g2(Rc)} g of them. What percentage of the iron was recovered?`:
      `A mixture contained ${g2(S)} g of salt. After dissolving, filtering and evaporating, ${g2(Rc)} g of dry salt was recovered. What was the percentage yield of salt?`,z.c?'recovered':'yield');
    R('k','check',`below 100%: some ${z.c?'iron filings were left behind or fell off the magnet':'salt was lost, for example left in the filter paper or spat out while heating'}`);
  } else if(k==='ms'){
    q.tol=.0051;q.M=z.M;
    if(z.p){var pp=q.pp=z.p,mm=z.M*pp;A=mm/100;at=gt(mm)+' g';T=`Rock salt is ${pp}% salt by mass. What mass of salt can be recovered from ${z.M} g of rock salt?`;
      R('f','formula',`${pp}% of ${z.M} g = ${pp} ÷ 100 × ${z.M}`);R('c','calculate',`${pp} ÷ 100 × ${z.M} = ${at}`);}
    else{var sl=z.M-z.a-z.b;q.a=z.a;q.b=z.b;A=sl/100;at=g2(sl)+' g';
      T=`A ${g2(z.M)} g mixture of iron filings, sand and salt was separated, with nothing lost. It gave ${g2(z.a)} g of iron and ${g2(z.b)} g of sand. What mass of salt did it contain?`;
      R('f','idea','nothing was lost, so the three masses add up to the mass of the mixture');R('c','subtract',`${g2(z.M)} − ${g2(z.a)} − ${g2(z.b)} = ${at}`);}
  } else if(k==='rf'){
    var f=q.f=z.f,d=q.d=z.d,v=rf(d,f);A=v.v;q.tol=.0051;at=d2(v.r);
    T=`The chromatogram shows one ${DYC[z.c]} dye. The spot moved ${d} mm and the solvent front ${f} mm from the start line. Work out the Rf value to 2 decimal places.`;H=T+fig(strip(f,d,z.c));
    R('f','formula','Rf = distance moved by the spot ÷ distance moved by the solvent');R('c','calculate',`${d} ÷ ${f} = ${dx(d/f,4)}`);R('r','round',`to 2 decimal places: ${at}`);
    R('k','check','Rf is always between 0 and 1: the spot cannot move further than the solvent');
  } else if(k==='rd'){
    q.f=z.f;q.r=z.r;A=z.r*z.f/100;q.tol=.051;at=A+' mm';
    T=`A dye has an Rf value of ${d2(z.r)}. In a new chromatogram the solvent front moved ${z.f} mm from the start line. How far did the dye move?`;
    R('f','rearrange','Rf = spot distance ÷ solvent distance, so spot distance = Rf × solvent distance');R('c','calculate',`${d2(z.r)} × ${z.f} = ${at}`);
  } else if(k==='id'){
    var X=z.X.slice().sort();A=X;ans='set';at=and(X.map(i=>LET[i]));
    T='Ink X was run beside four reference dyes, A to D. Which dyes does X contain?';H=T+fig(chrom(z.R,z.C,X));T+=` [${z.R.map(x=>x.toFixed(2)).join(' ')} | ${X.map(i=>LET[i]).join('')}]`;
    R('c','count',`X has ${X.length} spots, so it contains ${X.length} dyes`);R('m','match','each spot of X is level with a reference spot: the same Rf in the same solvent means the same dye (match by height, not only by colour)');
  } else if(k==='ri'){
    var Rt=z.R,ff=z.f,dq=Math.round(Rt[z.t]*ff);A=z.t;ans='one';at=LET[A];
    T=`Reference dyes have these Rf values: ${Rt.map((x,i)=>`${LET[i]} ${x.toFixed(2)}`).join(', ')}. A spot of an unknown dye moved ${dq} mm when the solvent front moved ${ff} mm. Which dye is it?`;
    R('c','Rf',`${dq} ÷ ${ff} = ${dx(dq/ff,3)}, about ${d2(rf(dq,ff).r)}`);R('m','match',`the closest reference is ${at} (Rf ${Rt[A].toFixed(2)})`);
  } else if(k==='fd'){
    var ns=q.n=z.n,srt=ns.slice().sort((x,y)=>LQ[x][0]-LQ[y][0]);ans='liq';
    A=at=srt[z.w==='f'?0:z.w==='l'?2:z.m];
    T=`A mixture of ${and(ns)} is separated by fractional distillation. Boiling points: ${ns.map(n=>`${n} ${LQ[n][0]} °C`).join(', ')}. `+
      (z.w==='f'?'Which liquid is collected first?':z.w==='l'?'Which liquid is collected last?':`The thermometer at the top of the column stays at ${LQ[A][0]} °C. Which liquid is being collected?`);
    R('p','idea',z.w==='t'?'while a liquid distils, the thermometer stays at its boiling point':`the liquid with the ${z.w==='f'?'lowest boiling point reaches the top of the column first':'highest boiling point is the last to reach the top of the column'}`);
    R('r','order',`lowest to highest boiling point: ${srt.map(n=>`${n} (${LQ[n][0]} °C)`).join(', ')}`,ladder(srt,A));
  } else if(k==='fs'){
    x=DS[z.i];A=x[0];ans='tq';q.fs=1;T=`You want to ${x[1]}. Should you use simple distillation or fractional distillation?`;
    R('p','idea',A==='dis'?'a solid dissolved in a liquid: the solid hardly evaporates, so one boil and condense is enough':'liquids with boiling points fairly close together: a fractionating column is needed to separate them');R('t','technique',tqH(A));
  } else if(k==='ey'||k==='em'){
    ans='mc';
    if(k==='ey'){var S2=z.S,R3=z.R,y=pc(R3,S2),up=q.up=y.v>100,w3=z.s?'sand':'salt',gd=(z.s?(up?SUP:SDN):(up?UP:DN))[z.g],bd=z.s?(up?SDN:SUP):(up?DN:UP);
      o=z.o.map(i=>i?bd[i-1]:gd);T=`A mixture contained ${g2(S2)} g of ${w3}. A student recovered ${g2(R3)} g of dry ${w3}. Which is the most likely reason for this result?`;
      R('c','yield',`${g2(R3)} ÷ ${g2(S2)} × 100 = ${d1(y.r)}%`,bar(R3,S2,w3));R('k','compare',up?`more than 100%: something extra was weighed with the ${w3}`:`less than 100%: some ${w3} was lost`);}
    else{x=ME[z.i];o=z.o.map(i=>i?x[3][i-1]:x[2]);T=`In ${TQ[x[0]][0]}, ${x[1]}. Which is the best explanation of the problem this causes?`;}
    A=z.o.indexOf(0);at=LET[A];q.opts=o;H=T+lst('opt',o);T+=' '+o.map((y,i)=>`${LET[i]}: ${y}`).join(' ');R('t','reason',`${at}: ${o[A]}`);
  }
  if(!T) return null;
  if(at==null) at=TQ[A][0];
  if(ah==null) ah=ans==='tq'?tqH(A):at;
  fin(ans==='pr'&&P[1]?`${at} (${PR[P[1]]} is also right)`:ah);
  Object.assign(q,{answer:A,ans,text:T,html:`<span class="ws-m wsp-q">${nb(H||T)}</span>`,steps:st,answerText:at,answerHtml:`<span class="ws-m wsp-a">${ah}</span>`});
  q.check=u=>check(q,u);
  return q;
}
// ── reading answers ──
const no=(kind,feedback)=>({correct:false,kind,feedback}),YES={correct:true,feedback:'Correct!'},one=w=>no('parse',`Give one ${w}.`);
const clean=s=>s.toLowerCase().replace(/[^a-z0-9.%−]+/g,' ').trim();
function readTq(s){var f=Object.keys(TQX).filter(k=>TQX[k].test(s));if(/distil/.test(s)) f.push(/fraction/.test(s)?'fra':'dis');return f;}
function check(q,u0){
  var raw=String(u0==null?'':u0).trim(),s=clean(raw),U=raw.toUpperCase(),A=q.answer,v,f,l,i,P;
  if(!s) return no('parse','Type your answer first.');
  if(q.ans==='tq'){
    f=readTq(s);if(q.fs&&!f.length) f=/^simple/.test(s)?['dis']:/^fraction/.test(s)?['fra']:[];
    if(!f.length) return no('parse','Name a technique, like filtration or chromatography.');
    if(f.length>1) return one('technique');
    f=f[0];if(f===A) return YES;
    if(q.also===f) return {correct:true,feedback:'Correct! Crystallisation works too, but evaporation is quicker when crystal size does not matter.'};
    if(q.fs||f==='fra') return no('wrong',A==='fra'?'These liquids boil fairly close together: a fractionating column is needed.':'Only one substance boils here, so simple distillation is enough.');
    if(A==='cry'&&f==='eva') return no('wrong','Evaporating to dryness gives small crystals. For large crystals, let the solution cool slowly.');
    if(/eva|cry/.test(A)&&f==='fil') return no('wrong','The solid is dissolved, so it passes straight through filter paper.');
    if(A==='dis'&&/eva|cry/.test(f)) return no('wrong','Evaporating loses the water to the air. To collect the water, it must be condensed.');
    return no('wrong','Not this one. Which property is different between the substances?');
  }
  if(q.ans==='pr'){
    f=Object.keys(PRX).filter(k=>PRX[k].test(s));
    if(!f.length) return no('parse','Name a property: particle size, solubility, boiling point, magnetism or density.');
    if(f.length>1) return one('property');
    return A.indexOf(f[0])>=0?YES:no('wrong',`Not quite. Think about how ${TQ[q.t][0]} works.`);
  }
  if(q.ans==='pt'){
    P=AP[q.a].p;f=P.map((p,i)=>p[1].test(s)?i:-1).filter(i=>i>=0);v=P[A][0];
    if(f.length>1) return one('part');
    if(f[0]===A) return YES;
    if(f.length) return no('wrong',`The ${P[f[0]][0]} is labelled ${LET[f[0]]}. Follow the line from ${LET[A]}.`);
    if(v==='distillate'&&/water|liquid/.test(s)) return {correct:true,feedback:'Correct! Its scientific name is the distillate.'};
    return no('wrong',/filtrate|residue/.test(v)&&/liquid|water|solution|sand|solid/.test(s)?`Use the scientific word for the ${v==='residue'?'solid left in':'liquid that comes through'} the filter paper.`:`Follow the line from ${LET[A]}. What is that part called?`);
  }
  if(q.ans==='ord'){
    l=U.replace(/\bAND\b|THEN/g,' ');
    if(/[^A-E\s,;.>\-–→]/.test(l)) return no('parse','Write the card letters in order, like B, D, A, C.');
    l=l.match(/[A-E]/g)||[];
    if(l.length!==A.length||new Set(l).size!==l.length||l.some(x=>LET.indexOf(x)>=A.length)) return no('parse',`Use each of the ${A.length} letters once.`);
    i=l.findIndex((x,j)=>x!==A[j]);
    return i<0?YES:no('wrong',i?`Step ${i+1} is not right: what must already have happened for that card to work?`:'Look at the first step: which card works on the whole mixture as it starts?');
  }
  if(q.ans==='mc'||q.ans==='one'){
    l=U.replace(/\b(OPTION|DYE|ANSWER|IT IS)\b/g,' ').replace(/[^A-Z]/g,' ').trim();i=LET.indexOf(l);
    if(l.length!==1||i<0||i>=(q.ans==='mc'?3:4)) return no('parse',`Give one letter, A to ${q.ans==='mc'?'C':'D'}.`);
    if(i===A) return YES;
    return no('wrong',q.k==='ey'?`That would make the mass ${q.up?'lower, not higher':'higher, not lower'}. Work out the percentage first.`:q.k==='ri'?'Work out the Rf of the spot first, then find the closest reference.':'Not the best explanation. Think about what that part of the method is for.');
  }
  if(q.ans==='set'){
    l=U.replace(/\bAND\b|\bDYES?\b/g,' ');f=[...new Set(l.match(/[A-D]/g)||[])].map(x=>LET.indexOf(x)).sort();
    if(/[^A-DX\s,;.&+]/.test(l)||!f.length) return no('parse','Give the letters of the dyes, like A and C.');
    if(f.join()===A.join()) return YES;
    return no('wrong',f.length<A.length&&f.every(x=>A.indexOf(x)>=0)?`X has ${A.length} spots. Find a reference level with each one.`:'Compare heights: each spot of X is level with the reference spot of the same dye.');
  }
  if(q.ans==='liq'){
    f=Object.keys(LQ).filter(n=>LQ[n][1].test(s));
    if(f.length!==1) return no('parse','Name one of the liquids in the mixture.');
    return f[0]===A?YES:no('wrong',q.n.indexOf(f[0])<0?'That liquid is not in this mixture.':/stays at/.test(q.text)?'Match the thermometer reading to a boiling point.':'Compare the boiling points: the lower the boiling point, the sooner the liquid distils.');
  }
  l=s.replace(/,/g,'').match(/−?\d*\.?\d+/g)||[];
  if(l.length!==1||s.replace(l[0],' ').split(/[\s=%]+/).some(w=>w&&!/^(rf|g|grams?|mm|millimet(re|er)s?|percent|per|cent)$/.test(w))) return one('number');
  v=+l[0].replace('−','-');
  if(ab(v-A)<=q.tol) return YES;
  if(q.k==='rf') return no('wrong',v>1?'Rf is less than 1: divide the spot distance by the solvent distance, not the other way round.':ab(v-A)<.011?'Very close: round to 2 decimal places.':'Rf = distance moved by the spot ÷ distance moved by the solvent front.');
  if(q.k==='rd') return no('wrong','Multiply: spot distance = Rf × solvent distance.');
  if(q.inv) return no('wrong',ab(v-q.inv)<.06?'Upside down: divide the part by the whole, then × 100.':ab(v-q.raw)<.0006?'That is a fraction of 1. Multiply by 100 to make a percentage.':ab(v-A)<.11?'Very close: round to 1 decimal place.':'Percentage = mass of the part ÷ mass of the whole × 100.');
  if(q.a!=null&&(ab(v*100-q.M+q.a)<.5||ab(v*100-q.M+q.b)<.5)) return no('wrong','Subtract both the iron and the sand from the whole mixture.');
  if(q.pp&&ab(v-q.M*(100-q.pp)/100)<.006) return no('wrong',`That is the mass of everything else. ${q.pp}% of the rock salt is salt.`);
  return no('wrong','Check your working against the method in the instructions.');
}
const W=(w,mk)=>({w,make:mk});
const perm=(r,n)=>{for(;;){var a=[...Array(n).keys()];for(var i=n-1;i>0;i--){var j=r.int(0,i);[a[i],a[j]]=[a[j],a[i]];}if(a.some((x,i)=>x!==i)) return a;}};
// Rf values of four reference dyes: 0.15 to 0.85 in steps of 0.05, at least 0.15 apart, in a random order
const refs=r=>{for(;;){var R=[0,0,0,0].map(()=>r.int(3,17)*5/100).sort((a,b)=>a-b);if(R.every((x,i)=>!i||x-R[i-1]>.149)) return perm(r,4).map(i=>R[i]);}};
var levels={
  bronze:{label:'Bronze',templates:[
    W(4,r=>({k:'tq',i:r.int(0,SC.length-1)})),
    W(3,r=>({k:'pr',t:r.pick(['fil','eva','cry','mag','sie','dec','dis','chr'])})),
    W(3,r=>({k:'pt',a:r.pick(AK),j:r.int(0,4)})),
    W(1,r=>({k:'dg',a:r.pick(AK)}))]},
  silver:{label:'Silver',templates:[
    W(4,r=>{var i=r.int(0,ORD.length-1);return {k:'or',i,p:perm(r,ORD[i][2].length)};}),
    W(3,r=>{for(;;){var c=r.int(0,2),M=[r.int(1500,4000),r.int(800,2000),r.int(3000,8000)][c],m=r.int(M*[55,20,30][c]/100|0,M*[95,70,70][c]/100|0);if(!pc(m,M).e) return {k:'pc',c,M,m};}}),
    W(3,r=>{for(;;){var c=r()<.3?1:0,S=r.pick([250,400,500,600,800,1000]),R=r.int(S*.7|0,S*.98|0);if(!pc(R,S).e) return {k:'yd',c,S,R};}}),
    W(2,r=>{if(r()<.5) return {k:'ms',p:r.int(60,95),M:r.pick([20,25,40,50,60,80])};var a=r.int(200,600),b=r.int(500,1500);return {k:'ms',M:a+b+r.int(300,800),a,b};})]},
  gold:{label:'Gold',templates:[
    W(3,r=>{if(r()<.7) for(;;){var f=r.int(50,90),d=r.int(8,f-6);if(!rf(d,f).e) return {k:'rf',f,d,c:r.int(0,4)};}
      var g=r.pick([40,50,60,75,80]);for(;;){var e=r.int(6,g-5);if(e*100%g===0) return {k:'rd',f:g,r:e*100/g};}}),
    W(3,r=>({k:'id',R:refs(r),C:[0,0,0,0].map(()=>r.int(0,4)),X:perm(r,4).slice(0,r()<.6?2:3)})),
    W(2,r=>({k:'ri',R:refs(r),t:r.int(0,3),f:r.int(50,90)})),
    W(3,r=>{if(r()<.3) return {k:'fs',i:r.int(0,DS.length-1)};var G=r.pick(LG);for(;;){var n=perm(r,G.length).slice(0,3).map(i=>G[i]),b=n.map(x=>LQ[x][0]).sort((x,y)=>x-y);if(b[1]-b[0]>=8&&b[2]-b[1]>=8) return {k:'fd',n,w:r.pick(['f','l','t']),m:r.int(0,2)};}}),
    W(3,r=>{if(r()<.4) return {k:'em',i:r.int(0,ME.length-1),o:perm(r,3)};
      for(;;){var s=r()<.3?1:0,S=s?r.pick([800,1000,1200]):r.pick([250,400,500,600,800]),up=r()<.5,R=Math.round(S*(up?r.int(104,118):r.int(62,94))/100);
        if(!pc(R,S).e) return {k:'ey',s,S,R,g:r.int(0,(s?(up?SUP:SDN):(up?UP:DN)).length-1),o:perm(r,3)};}})]}
};
L.register({
  id:'separating-mixtures',
  title:'Separating mixtures',
  equation:true,
  tip:'Techniques and properties in words: <kbd>filtration</kbd>, <kbd>boiling point</kbd>. Orders as letters: <kbd>B, D, A, C</kbd>. Numbers: <kbd>73.2</kbd>. Choices: <kbd>B</kbd>.',
  instruction:{bronze:'Techniques: filtration, evaporation, crystallisation, magnetic separation, sieving, decanting, simple distillation, chromatography. Properties: particle size, solubility, boiling point, magnetism, density.',
    silver:'Put the card letters in order (like B, D, A, C). Percentage = mass of the part ÷ mass of the whole × 100, to 1 decimal place.',
    gold:'Rf = distance moved by the spot ÷ distance moved by the solvent, both from the start line, to 2 decimal places. The lowest boiling point distils first.'},
  levels,util:{TQ,PR,SC,AP,ORD,LQ,LG,DS,ME,UP,DN,SUP,SDN,readTq},
  make:z=>z&&make(z)
});
})();
