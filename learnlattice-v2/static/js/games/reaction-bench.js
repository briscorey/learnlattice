/* Reaction Bench: balancing equations. The player adds whole molecules to two trays on a balance; every element has a pair of
   columns that must match. React! breaks the molecules apart: spare atoms have nowhere to go, missing atoms leave holes.
   Every equation is written in its lowest ratio; the shapes in MOL hold the same atoms as the formulas. */
(function () {
'use strict';
var L = window.LLG, ROUNDS = 8, INK = '#1F2A2E';

/* element: colour, name, relative atomic mass, radius */
var EL = {H: ['#FFFFFF', 'hydrogen', 1, .58], C: ['#56616A', 'carbon', 12, .8], N: ['#7FA8F0', 'nitrogen', 14, .78], O: ['#F07C6C', 'oxygen', 16, .76], Cl: ['#86D07A', 'chlorine', 35.5, .92], S: ['#F8DA4E', 'sulfur', 32, .92],
  Na: ['#BE9EF0', 'sodium', 23, .9], Mg: ['#7FD6C6', 'magnesium', 24, .88], Al: ['#E3C4D6', 'aluminium', 27, .88], Fe: ['#EFA25F', 'iron', 56, .92], Cu: ['#CF8A5E', 'copper', 63.5, .92], Ca: ['#F5B8D3', 'calcium', 40, .95], K: ['#9C8BE8', 'potassium', 39, .95], Zn: ['#A9BFD4', 'zinc', 65, .9], Ag: ['#DDE4EA', 'silver', 108, .95]};
var METAL = /Na|Mg|Al|Fe|Cu|Ca|K|Zn|Ag/;

/* shapes: 'El x y', back to front, flat but with the true joins and bends. ~ adds the mirror twin (-x, y), @ the turned twin (-x, -y) */
var so4 = 'S 0 0,~O -.95 -.85,~O -.95 .85', xo3 = ' 0 0,O 0 -1.25,~O -1.08 .62';
var MOL = {
  H2: '~H -.47 0', O2: '~O -.6 0', N2: '~N -.58 0', Cl2: '~Cl -.76 0', O3: 'O 0 -.35,~O -1.06 .32',
  H2O: 'O 0 0,~H -.85 .66', H2O2: '@H -1.2 -.75,~O -.62 0', CO2: '~O -1.22 0,C 0 0', CO: 'C -.62 0,O .62 0', NO: 'N -.6 0,O .6 0', NO2: '~O -1.1 .47,N 0 0', SO2: '~O -1.14 .67,S 0 0', SO3: 'O 0 -1.25,~O -1.08 .62,S 0 0',
  H2S: 'S 0 0,~H -.86 .82', HCl: 'Cl .3 0,H -.92 0', NH3: '~H -1.02 .42,N 0 -.1,H .05 .98', CH4: 'H 0 -1.16,~H -1.1 .42,C 0 0,H .08 1.06',
  C2H2: '~H -1.72 0,~C -.62 0', C2H4: '~H -1.24 -.95,~H -1.24 .95,~C -.65 0', C2H6: '@H -1.02 -1,@H -1.75 .25,@H -.75 1.08,~C -.65 0',
  C3H8: '~H -.45 -1.38,~H -2.12 -.15,~H -1.75 1.2,~H -.85 1.35,~C -1.12 .3,C 0 -.35',
  C4H10: '@H -2.68 -.15,@H -2.3 1.2,@H -1.35 1.35,@H -1.05 -1.38,@H -.12 -1.38,@C -1.68 .3,@C -.56 -.35',
  C5H12: '~H -3.24 -.15,~H -2.86 1.2,~H -1.95 1.35,~H -1.57 -1.38,~H -.67 -1.38,~H -.45 1.38,~C -2.24 .3,~C -1.12 -.35,C 0 .35',
  CH3OH: 'H -1.05 -1,H -1.75 .28,H -.68 1.1,H 1.3 .72,C -.65 0,O .62 0', C2H5OH: 'H -2.2 -.15,H -1.85 1.2,H -.92 1.32,H -.55 -1.4,H .4 -1.4,H 1.98 -.2,C -1.2 .28,C -.05 -.35,O 1.1 .28',
  C6H12O6: 'H 3.77 .43,H 1.65 2.04,H 1.51 3.48,H -.94 2.45,H -2.26 3.05,H -2.59 .41,H -3.77 -.43,H -1.65 -2.04,H 1.07 -2.39,H .54 -3.77,H -.66 -4.17,H -2.61 -3.77,O 1.3 -.75,O 2.73 .83,O .64 2.78,O -2.08 1.94,O -2.73 -.83,O -1.81 -3.07,C 1.3 .75,C 0 1.5,C -1.3 .75,C -1.3 -.75,C 0 -1.5,C -.41 -2.92',
  HNO3: 'H 1.9 .15,N' + xo3, H2SO4: 'H -1.85 1.15,H 1.85 1.15,' + so4,
  NaCl: 'Na -.9 0,Cl .9 0', KCl: 'K -.92 0,Cl .92 0', MgO: 'Mg -.8 0,O .8 0', CaO: 'Ca -.84 0,O .84 0', CuO: 'Cu -.82 0,O .82 0', FeS: 'Fe -.9 0,S .9 0', Na2O: '~Na -1.6 0,O 0 0',
  Fe3O4: '@O -2.4 -.8,@Fe -.8 -.8,@O .8 -.8,Fe -2.4 .8',
  NaOH: 'Na -1.4 0,O .2 0,H 1.22 -.3', CaCO3: 'Ca -1.5 0,@O 0 -1.05,O 1.8 0,C .6 0', Na2CO3: 'Na -1.65 -.95,Na 1.65 -.95,C' + xo3, NaHCO3: 'Na -1.65 -.95,H 1.92 .2,C' + xo3, CuSO4: 'Cu -2.25 0,' + so4, Na2SO4: 'Na -2.2 0,Na 2.2 0,' + so4,
  KClO3: 'K -1.75 -.95,Cl' + xo3, AgNO3: 'Ag -1.75 -.95,N' + xo3, 'Cu(NO3)2': '~O -1.55 -1.05,~O -1.55 1.05,~O -3.4 0,~N -2.15 0,Cu 0 0'
};
['Mg', 'Ca', 'Zn', 'Cu', 'Fe', 'Al'].forEach(function (m, i) {
  if (i < 4) MOL[m+'Cl2'] = 'Cl -1.78 0,Cl 1.78 0,'+m+' 0 0'; else { MOL[m+'Cl3'] = 'Cl 0 -1.78,~Cl 1.54 .89,'+m+' 0 0'; MOL[m+'2O3'] = 'O -2.6 .45,'+m+' -1.3 -.4,O 0 .45,'+m+' 1.3 -.4,O 2.6 .45'; }
  if (i < 2) MOL[m+'(OH)2'] = '~H 2.58 -.25,~O 1.63 0,'+m+' 0 0';
});
var NAME = {O3: 'ozone', H2O: 'water', H2O2: 'hydrogen peroxide', CO2: 'carbon dioxide', CO: 'carbon monoxide', NO: 'nitrogen monoxide', NO2: 'nitrogen dioxide', SO2: 'sulfur dioxide', SO3: 'sulfur trioxide', H2S: 'hydrogen sulfide', HCl: 'hydrochloric acid', NH3: 'ammonia', CH4: 'methane', C2H2: 'ethyne', C2H4: 'ethene', C2H6: 'ethane', C3H8: 'propane', C4H10: 'butane', C5H12: 'pentane', CH3OH: 'methanol', C2H5OH: 'ethanol', C6H12O6: 'glucose', HNO3: 'nitric acid', H2SO4: 'sulfuric acid',
  FeCl3: 'iron(III) chloride', Fe2O3: 'iron(III) oxide', Fe3O4: 'magnetite', NaHCO3: 'sodium hydrogencarbonate'};
/* tap a formula: what a changed small number would really be. [other formula, what it is] */
var ALT = {O2: ['O3', 'ozone, a different gas that harms your lungs'], O3: ['O2', 'the oxygen you breathe'], H2O: ['H2O2', 'hydrogen peroxide, a strong bleach. You cannot drink it'], H2O2: ['H2O', 'water'], CO2: ['CO', 'carbon monoxide, a poison'], SO2: ['SO3', 'sulfur trioxide, a different substance'], SO3: ['SO2', 'sulfur dioxide, a different gas'], NO2: ['NO', 'nitrogen monoxide, a gas with no colour'], NH3: ['N2H4', 'hydrazine, a rocket fuel'], H2S: ['H2S2', 'a yellow liquid, not a gas'], CH4: ['C2H6', 'ethane, a different fuel'], C2H2: ['C2H4', 'ethene, a different gas'], C2H4: ['C2H6', 'ethane, a different gas'], C2H6: ['C2H4', 'ethene, the gas that ripens fruit'], C3H8: ['C3H6', 'propene, used to make plastic'], C4H10: ['C3H8', 'propane, a different fuel'], C5H12: ['C4H10', 'butane, the gas in lighters'], CH3OH: ['C2H5OH', 'ethanol, a different alcohol'], C2H5OH: ['CH3OH', 'methanol, which is very poisonous'], C6H12O6: ['C12H22O11', 'the sugar in your kitchen'], HNO3: ['HNO2', 'nitrous acid, a much weaker acid'], H2SO4: ['H2SO3', 'sulfurous acid, a much weaker acid'],
  Na2O: ['Na2O2', 'sodium peroxide, a different solid'], CuCl2: ['CuCl', 'a white solid, not a blue-green one'], FeCl3: ['FeCl2', 'a different, pale green solid'], Fe2O3: ['Fe3O4', 'magnetite, which is black and magnetic'], Fe3O4: ['Fe2O3', 'the red-brown oxide in rust'], NaHCO3: ['Na2CO3', 'washing soda. Cakes would taste terrible'], Na2CO3: ['NaHCO3', 'baking soda'], Na2SO4: ['Na2SO3', 'sodium sulfite, a different salt'], KClO3: ['KClO', 'a bleach'], AgNO3: ['AgNO2', 'silver nitrite, a different salt']};

/* levels | icon | where | equation | the fact */
var BANK = [
  'b|rocket|In a rocket engine|2 H2 g + O2 g > 2 H2O g|Some rockets burn hydrogen in oxygen. The only product is steam.',
  'b|sparkle|A magnesium ribbon|2 Mg s + O2 g > 2 MgO s|Magnesium burns with a bright white light. It is used in fireworks and flares.',
  'b|bag|In a fertiliser factory|N2 g + 3 H2 g > 2 NH3 g|This is the Haber process. The ammonia makes fertiliser that helps to feed the world.',
  'b|salt|Making table salt|2 Na s + Cl2 g > 2 NaCl s|A dangerous metal and a poisonous gas make the salt on your food.',
  'b|tooth|Fizz on a cut|2 H2O2 aq > 2 H2O l + O2 g|Your blood speeds this up, so hydrogen peroxide fizzes with oxygen on a cut.',
  'b|battery|Splitting water|2 H2O l > 2 H2 g + O2 g|Electricity splits water. The hydrogen can be a clean fuel.',
  'b|flame|A charcoal barbecue|C s + O2 g > CO2 g|Charcoal is mostly carbon. With plenty of air it burns to carbon dioxide.',
  'b|home|A heater with too little air|2 C s + O2 g > 2 CO g|With too little air, carbon makes a poison with no smell. Heaters need fresh air.',
  'b|gear|Cleaning car exhaust|2 CO g + O2 g > 2 CO2 g|A catalytic converter in a car turns poisonous carbon monoxide into carbon dioxide.',
  'b|bunsen|Copper in a flame|2 Cu s + O2 g > 2 CuO s|Hot copper turns black, because a layer of copper oxide forms on it.',
  'b|crystal|Freshly cut calcium|2 Ca s + O2 g > 2 CaO s|Shiny calcium goes dull in air as a layer of oxide forms.',
  'b|flask|Sodium loses its shine|4 Na s + O2 g > 2 Na2O s|Cut sodium goes dull in seconds in air, so it is kept under oil.',
  'b|salt|A salt with less sodium|2 K s + Cl2 g > 2 KCl s|Potassium chloride is mixed into some table salts to cut down on sodium.',
  'b|volcano|Blue fire at a volcano|S s + O2 g > SO2 g|At Kawah Ijen in Indonesia, burning sulfur glows blue at night.',
  'b|cloud|Brown city air|2 NO g + O2 g > 2 NO2 g|Hot engines make nitrogen monoxide. In air it turns into a brown, harmful gas.',
  'b|sun|High in the ozone layer|3 O2 g > 2 O3 g|High above us, sunlight turns some oxygen into ozone, which blocks harmful UV.',
  'b|flask|Towards sulfuric acid|2 SO2 g + O2 g > 2 SO3 g|This is one step in making sulfuric acid, one of the most used chemicals on Earth.',
  'b|bolt|Inside a lightning flash|N2 g + O2 g > 2 NO g|Lightning is hot enough to make nitrogen and oxygen in the air react.',
  'b|testtube|Iron and sulfur|Fe s + S s > FeS s|The mixture can be separated with a magnet. The new compound cannot.',
  'bs|flame|On a gas hob|CH4 g + 2 O2 g > CO2 g + 2 H2O g|Natural gas is mostly methane. This reaction cooks dinner in millions of homes.',
  's|rain|Iron going rusty|4 Fe s + 3 O2 g > 2 Fe2O3 s|Iron needs oxygen and water to rust. Real rust also has water in the solid.',
  's|sparkle|Burning iron wool|3 Fe s + 2 O2 g > Fe3O4 s|Thin iron wires burn with orange sparks and leave a black, magnetic oxide.',
  's|testtube|Iron wool in chlorine|2 Fe s + 3 Cl2 g > 2 FeCl3 s|It makes a red-brown smoke. Iron(III) chloride is used to clean water.',
  's|testtube|The squeaky pop test|Zn s + 2 HCl aq > ZnCl2 aq + H2 g|Zinc fizzes in acid. A lit splint makes the hydrogen pop.',
  's|testtube|Magnesium in acid|Mg s + 2 HCl aq > MgCl2 aq + H2 g|Magnesium is reactive, so it fizzes fast and the tube gets hot.',
  's|volcano|The acid test for limestone|CaCO3 s + 2 HCl aq > CaCl2 aq + H2O l + CO2 g|Geologists drop acid on a rock. If it fizzes, it contains a carbonate.',
  's|cup|A cake rising|2 NaHCO3 s > Na2CO3 s + H2O g + CO2 g|In a hot oven, baking soda gives off gases that make the cake rise.',
  's|pipette|Neutralisation|NaOH aq + HCl aq > NaCl aq + H2O l|An alkali and an acid make salt water. The 1 : 1 match is balanced from the start.',
  's|heart-organ|Medicine for a sore stomach|Mg(OH)2 s + 2 HCl aq > MgCl2 aq + 2 H2O l|Milk of magnesia neutralises extra acid in the stomach.',
  's|heart-organ|An indigestion tablet|NaHCO3 s + HCl aq > NaCl aq + H2O l + CO2 g|The tablet neutralises stomach acid. The carbon dioxide makes you burp.',
  's|pipette|Neutralising sulfuric acid|2 NaOH aq + H2SO4 aq > Na2SO4 aq + 2 H2O l|Each sulfuric acid gives two hydrogen ions, so it needs two sodium hydroxides.',
  's|drop|Sodium on water|2 Na s + 2 H2O l > 2 NaOH aq + H2 g|Sodium melts into a ball and rushes over the water. Only teachers do this one.',
  's|drop|Calcium in water|Ca s + 2 H2O l > Ca(OH)2 aq + H2 g|Calcium sinks, fizzes and makes limewater.',
  's|beaker|Limewater goes cloudy|Ca(OH)2 aq + CO2 g > CaCO3 s + H2O l|This is the test for carbon dioxide. The cloud is tiny pieces of chalk.',
  's|beaker|A black powder disappears|CuO s + 2 HCl aq > CuCl2 aq + H2O l|Black copper oxide reacts with warm acid and leaves a blue-green solution.',
  's|crystal|Making blue crystals|CuO s + H2SO4 aq > CuSO4 aq + H2O l|Let the blue solution dry slowly and copper sulfate crystals grow.',
  's|flame|Inside a match head|2 KClO3 s > 2 KCl s + 3 O2 g|Match heads contain potassium chlorate. It gives extra oxygen to the flame.',
  's|crystal|Silver grows on copper|Cu s + 2 AgNO3 aq > Cu(NO3)2 aq + 2 Ag s|Copper is more reactive than silver, so shiny silver grows on the wire.',
  's|snowflake|Fire inside dry ice|2 Mg s + CO2 s > 2 MgO s + C s|Magnesium takes oxygen from carbon dioxide, so it keeps burning in dry ice.',
  's|brick|Making cement|CaCO3 s > CaO s + CO2 g|Heating limestone for cement gives off a lot of carbon dioxide.',
  'sg|gear|A coat for aluminium|4 Al s + 3 O2 g > 2 Al2O3 s|Aluminium makes its own thin oxide coat, which protects the metal below.',
  'sg|gear|Copper from its oxide|2 CuO s + C s > 2 Cu s + CO2 g|Carbon takes the oxygen away. People made copper this way thousands of years ago.',
  'g|flame|A camping stove|C3H8 g + 5 O2 g > 3 CO2 g + 4 H2O g|Propane is stored as a liquid in the bottle and burns as a gas.',
  'g|flame|Ethane in natural gas|2 C2H6 g + 7 O2 g > 4 CO2 g + 6 H2O g|One ethane would need 3 and a half O₂. Double it and the half is gone.',
  'g|flame|A gas lighter|2 C4H10 g + 13 O2 g > 8 CO2 g + 10 H2O g|Butane is a liquid inside the lighter and a gas when it comes out.',
  'g|leaf|The gas that ripens bananas|C2H4 g + 3 O2 g > 2 CO2 g + 2 H2O g|Bananas give off ethene as they ripen. It burns too, but there is too little to light.',
  'g|sparkle|A welding torch|2 C2H2 g + 5 O2 g > 4 CO2 g + 2 H2O g|Ethyne in pure oxygen gives a flame above 3000 °C, hot enough to melt steel.',
  'g|bunsen|A spirit burner|C2H5OH l + 3 O2 g > 2 CO2 g + 3 H2O g|Remember the oxygen inside the ethanol when you count.',
  'g|bunsen|Methanol fuel|2 CH3OH l + 3 O2 g > 2 CO2 g + 4 H2O g|Methanol burns with a pale blue flame that is hard to see in daylight.',
  'g|gear|Petrol in an engine|C5H12 l + 8 O2 g > 5 CO2 g + 6 H2O g|Pentane is one of the many fuels mixed together in petrol.',
  'g|lungs|Respiration in your cells|C6H12O6 aq + 6 O2 g > 6 CO2 g + 6 H2O l|Every cell in your body releases energy from glucose this way.',
  'g|leaf|Photosynthesis in a leaf|6 CO2 g + 6 H2O l > C6H12O6 aq + 6 O2 g|A leaf uses light to build glucose. It is respiration written backwards.',
  'g|volcano|In a blast furnace|Fe2O3 s + 3 CO g > 2 Fe l + 3 CO2 g|Carbon monoxide takes the oxygen from iron ore. Most of the world’s iron starts here.',
  'g|sparkle|Joining railway tracks|Fe2O3 s + 2 Al s > Al2O3 s + 2 Fe l|The thermite reaction is so hot that the iron pours out as a liquid.',
  'g|bag|A step to nitric acid|4 NH3 g + 5 O2 g > 4 NO g + 6 H2O g|This is the first step from ammonia to nitric acid, used to make fertiliser.',
  'g|flame|Iron from charcoal|2 Fe2O3 s + 3 C s > 4 Fe s + 3 CO2 g|Early iron makers heated iron ore with charcoal, which is carbon.',
  'g|seedling|Cleaner steel|Fe3O4 s + 4 H2 g > 3 Fe s + 4 H2O g|Hydrogen can take the oxygen from iron ore and leave water, not carbon dioxide.',
  'g|battery|Aluminium for cans|2 Al2O3 l > 4 Al l + 3 O2 g|Electricity splits aluminium oxide in a hot liquid. Recycling a can uses far less energy.',
  'g|rain|Acid rain|3 NO2 g + H2O l > 2 HNO3 aq + NO g|Nitrogen dioxide from engines and power stations makes nitric acid in rain.',
  'g|volcano|Rotten egg gas|2 H2S g + 3 O2 g > 2 SO2 g + 2 H2O g|Hydrogen sulfide smells of rotten eggs. It comes from volcanoes and swamps.',
  'g|testtube|Foil in acid|2 Al s + 6 HCl aq > 2 AlCl3 aq + 3 H2 g|The oxide coat slows it at first. Then the foil fizzes and gets hot.',
  'g|recycle|Cleaning rusty steel|Fe2O3 s + 6 HCl aq > 2 FeCl3 aq + 3 H2O l|Factories dip steel in acid to take the rust off before they paint it.'
];
var STATE = {s: 'solid', l: 'liquid', g: 'gas', aq: 'in water'};

function count(f) { var st = [{}]; (f.match(/[A-Z][a-z]?\d*|\(|\)\d*/g) || []).forEach(function (t) { if (t === '(') st.push({}); else if (t[0] === ')') { var k = +t.slice(1) || 1, o = st.pop(), p = st[st.length - 1]; for (var e in o) p[e] = (p[e] || 0) + o[e] * k; } else { var m = /([A-Za-z]+)(\d*)/.exec(t), q = st[st.length - 1]; q[m[1]] = (q[m[1]] || 0) + (+m[2] || 1); } }); return st[0]; }
function parse(row) {
  var p = row.split('|'), sp = [], out = {lv: p[0], icon: p[1], where: p[2], fact: p[4], sp: sp};
  p[3].split('>').forEach(function (h, side) { h.trim().split(' + ').forEach(function (t) { var m = /^(?:(\d+) )?(\S+) (\w+)$/.exec(t.trim()); sp.push({k: +m[1] || 1, f: m[2], s: m[3], side: side, el: count(m[2])}); }); });
  out.els = []; sp.forEach(function (x) { for (var e in x.el) if (out.els.indexOf(e) < 0) out.els.push(e); });
  out.size = sp.reduce(function (a, x) { return a + x.k; }, 0); return out;
}
var EQ = BANK.map(parse);
var END = {Cl: 'chloride', O: 'oxide', S: 'sulfide', OH: 'hydroxide', CO: 'carbonate', SO: 'sulfate', NO: 'nitrate', ClO: 'chlorate'};
function name(x) { if (NAME[x.f]) return NAME[x.f]; var m = /^([A-Z][a-z]?)\d?\(?([A-Za-z]*)/.exec(x.f); return EL[m[1]][1] + (m[2] ? ' ' + END[m[2]] : ''); }
function sub(f) { return f.replace(/\d+/g, '<sub>$&</sub>'); }
function eqHtml(e, n, st) { return [0, 1].map(function (s) { return e.sp.map(function (x, i) { return x.side === s ? (n[i] > 1 ? n[i] + ' ' : '') + sub(x.f) + (st ? '<small>(' + x.s + ')</small>' : '') : ''; }).filter(Boolean).join(' + '); }).join(' → '); }
var cache = {};
function model(f) {
  if (cache[f]) return cache[f];
  var a = [], b = [9, 9, -9, -9]; (MOL[f] || f + ' 0 0').split(',').forEach(function (t) { var m = /([~@]?)(\w+) (\S+) (\S+)/.exec(t), y = +m[4], q = {e: m[2], x: +m[3], y: y, r: EL[m[2]][3]}; a.push(q); if (m[1]) a.push({e: q.e, x: -q.x, y: m[1] === '~' ? y : -y, r: q.r}); }); a.sort(function (p, q) { return (p.e === 'H') - (q.e === 'H'); });
  a.forEach(function (q) { b = [Math.min(b[0], q.x - q.r), Math.min(b[1], q.y - q.r), Math.max(b[2], q.x + q.r), Math.max(b[3], q.y + q.r)]; });
  var cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, ion = METAL.test(f) && a.length > 1, pad = ion ? .22 : .06; a.forEach(function (q) { q.x -= cx; q.y -= cy; });
  return cache[f] = {a: a, w: b[2] - b[0] + 2 * pad, h: b[3] - b[1] + 2 * pad, ion: ion, one: a.length < 2};
}
/* one ball with its symbol; U units to one bond length */
var U = 20;
function ball(e, r) { return '<circle r="'+(r * U).toFixed(1)+'" fill="'+EL[e][0]+'" stroke="'+INK+'" stroke-width="2.4"/><path d="M'+(-r * U * .55).toFixed(1)+' '+(-r * U * .3).toFixed(1)+'q'+(r * 4).toFixed(1)+' '+(-r * 8).toFixed(1)+' '+(r * 10).toFixed(1)+' '+(-r * 8).toFixed(1)+'" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="2.6" stroke-linecap="round"/><text y="'+(r * U * .42).toFixed(1)+'" font-size="'+(r * U * (e.length > 1 ? .98 : 1.18)).toFixed(1)+'" font-weight="700" text-anchor="middle" fill="'+(e === 'C' ? '#fff' : INK)+'">'+e+'</text>'; }
function draw(f, extra) { var m = model(f); return (m.ion ? '<rect x="'+-m.w * U / 2+'" y="'+-m.h * U / 2+'" width="'+m.w * U+'" height="'+m.h * U+'" rx="11" fill="#FFF0C2" stroke="#B98A2B" stroke-width="1.8" stroke-dasharray="5 4"/>' : '') + m.a.map(function (q) { return '<g transform="translate('+(q.x * U).toFixed(1)+' '+(q.y * U).toFixed(1)+')">'+ball(q.e, q.r)+'</g>'; }).join('') + (extra || ''); }
function pic(f, w, h) { var m = model(f), a = m.w * U + 4, b = m.h * U + 4; return '<svg viewBox="'+-a / 2+' '+-b / 2+' '+a+' '+b+'" style="width:'+w+'px;height:'+h+'px" aria-hidden="true">'+draw(f)+'</svg>'; }

function start(g) {
  var W = g.W, wide = g.wide, r = g.rng, still = g.still, n = 0, bad = [], e, cnt, awake, slips, hints, tries, busy = true, tilt = 0, goal = 0, held = null, rows,
    TR = wide ? [{x: 30, y: 108, w: 416, h: 282}, {x: 754, y: 108, w: 416, h: 282}] : [{x: 6, y: 102, w: 201, h: 180}, {x: 213, y: 102, w: 201, h: 180}],
    BD = wide ? {x: 464, y: 98, w: 272, h: 312} : {x: 6, y: 318, w: 408, h: 122}, by = wide ? 440 : 304, smax = wide ? 46 : 26;

  /* the room */
  var bench = wide ? 466 : 446, shelf = '', cols = ['#F6AC80', '#ADDCB9', '#A6CBEE', '#F5B8D3', '#CDB6F1', '#FBE27D'];
  for (var i = 0, x, c; i < 26; i++) { x = -560 + i * 95; c = cols[i % 6]; shelf += '<path transform="translate('+x+' 60)" d="'+['M0 0h30v-26h-7v-14h-16v14h-7z', 'M0 0h46l-16-30v-16h-14v16z', 'M0 0v-38h38v38zM-3-38h44', 'M12-35v-14h12v14a18 18 0 1 1-12 0z'][i % 4]+'" fill="'+c+'"/>'; }
  var tiles = ''; for (i = -8; i < 22; i++) tiles += '<path d="M'+i * 90+' -600V'+bench+'"/>'; for (i = -6; i < 6; i++) tiles += '<path d="M-600 '+i * 90+'H'+(W + 600)+'"/>';
  g.svg('<rect x="-600" y="-600" width="'+(W + 1200)+'" height="'+(bench + 600)+'" fill="#CDE9F4"/><g stroke="#B4DAEA" stroke-width="3">'+tiles+'</g>' +
    '<g stroke="'+INK+'" stroke-width="3.5" stroke-linejoin="round"><g transform="translate(0 -78)">'+shelf+'<path d="M-600 60H'+(W + 600)+'v14H-600z" fill="#E0A878"/></g>' +
    (wide ? '<g transform="translate(600 250)"><path d="M-660 -160h-190v240h190zM660 -160h190v240h-190z" fill="#FFF6D2"/><path d="M-660 20q-50-60-95-10t-95-20v90h190zM660 20q50-60 95-10t95-20v90h-190z" fill="#ADDCB9"/><path d="M-755 -160v240M755 -160v240" fill="none"/></g>' : '') +
    '<path d="M-600 '+bench+'H'+(W + 600)+'v900H-600z" fill="#F2C48D"/><path d="M-600 '+bench+'H'+(W + 600)+'v13H-600z" fill="#D99A5B"/></g><g stroke="#DDA468" stroke-width="3" fill="none"><path d="M-600 '+(bench + 52)+'q300 14 620-4t700 6 1000-4M-600 '+(bench + 104)+'q400-12 800 2t1500-4"/></g>');
  var sv = g.svg('<g stroke="'+INK+'" stroke-width="4" stroke-linejoin="round"><path d="M'+(W / 2 - (wide ? 62 : 40))+' '+(bench + 8)+'h'+(wide ? 124 : 80)+'l-20-'+(wide ? 22 : 100)+'h-'+(wide ? 84 : 40)+'z" fill="#B79AE8"/>'+'</g><g class="beam"></g><g class="sd"></g><g class="sd"></g><g class="pin"></g>', 'rb-sv');
  var beam = sv.querySelector('.beam'), sds = sv.querySelectorAll('.sd'), pin = sv.querySelector('.pin'), layer = [];
  sds.forEach(function (s, k) {
    var t = TR[k], c = k ? ['#A6CBEE', '#E2F0FC'] : ['#F6AC80', '#FFEBDC'];
    s.innerHTML = '<g stroke="'+INK+'" stroke-width="4" stroke-linejoin="round"><path d="M'+(t.x + t.w / 2 - 9)+' '+(t.y + t.h)+'h18v'+(by - t.y - t.h)+'h-18z" fill="#FBE27D"/><rect x="'+(t.x - 4)+'" y="'+(t.y + t.h - 4)+'" width="'+(t.w + 8)+'" height="13" rx="6" fill="#B79AE8"/><rect x="'+t.x+'" y="'+t.y+'" width="'+t.w+'" height="'+t.h+'" rx="22" fill="'+c[1]+'"/><path d="M'+(t.x + 14)+' '+(t.y + t.h - 26)+'q0 14 14 14h'+(t.w - 56)+'" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M'+(t.x + 2)+' '+(t.y + 34)+'v-12q0-20 20-20h'+(t.w - 44)+'q20 0 20 20v12z" fill="'+c[0]+'" stroke="none"/><path d="M'+t.x+' '+(t.y + 34)+'h'+t.w+'" stroke-width="3"/></g><text x="'+(t.x + t.w / 2)+'" y="'+(t.y + 26)+'" font-size="'+(wide ? 21 : 18)+'">'+(k ? 'Products' : 'Reactants')+'</text><g class="ms"></g>';
    layer[k] = s.querySelector('.ms');
  });
  beam.innerHTML = '<path d="M'+(TR[0].x + TR[0].w / 2 - 14)+' '+by+'L'+W / 2+' '+(by - 9)+'L'+(TR[1].x + TR[1].w / 2 + 14)+' '+by+'L'+W / 2+' '+(by + 9)+'z" fill="#FBE27D" stroke="'+INK+'" stroke-width="4" stroke-linejoin="round"/><circle cx="'+W / 2+'" cy="'+by+'" r="11" fill="#F5B8D3" stroke="'+INK+'" stroke-width="4"/>';
  var ban = g.div('rb-ban', '', wide ? 30 : 6, wide ? 8 : 4, wide ? 1140 : 408, wide ? 78 : 86), board = g.svg('', 'rb-board'), fly = g.svg('', 'rb-sv'), ctl = g.div('rb-ctl', '', 0, wide ? 486 : 452, W, wide ? 110 : 132);
  board.style.pointerEvents = 'none';
  var go = g.div('rb-go', '<div class="rb-face"></div><button type="button" class="llg-key llg-key--main" data-go>React!</button><button type="button" class="llg-key" data-hint>Hint</button>', wide ? 464 : 6, wide ? 484 : 588, wide ? 272 : 408, wide ? 112 : 50), face = go.firstChild, buddy = 'bench'+r.int(1, 99);
  function mood(m) { face.innerHTML = g.creature(buddy, {tone: 'green', mood: m, body: 'blob', top: 'antennae', eyes: 2}); }

  /* what is on the bench */
  function atoms(side, el) { return e.sp.reduce(function (a, x, i) { return a + (x.side === side ? (x.el[el] || 0) * cnt[i] : 0); }, 0); }
  function off() { return e.els.filter(function (q) { return atoms(0, q) !== atoms(1, q); }); }
  function mult() { return cnt[0] / e.sp[0].k; }
  function pack(side) {
    var t = TR[side], pw = t.w - 16, ph = t.h - 46, s, items = [], out;
    e.sp.forEach(function (x, i) { if (x.side === side) for (var k = 0; k < cnt[i]; k++) items.push({i: i, k: k, m: model(x.f)}); });
    for (s = smax; s > 4; s *= .96) {
      out = []; var row = [], rw = 0, rh = 0, th = 0, gap = s * .3, fits = true;
      items.concat([null]).forEach(function (it) { var w = it ? it.m.w * s : 0; if (!it || row.length && rw + w > pw) { out.push({r: row, w: rw - gap, h: rh}); th += rh + gap; row = []; rw = rh = 0; } if (it) { if (w > pw) fits = false; row.push(it); rw += w + gap; rh = Math.max(rh, it.m.h * s); } });
      if (fits && th - gap <= ph) break;
    }
    var y = t.y + 40 + (ph - th + gap) / 2, pos = {};
    out.forEach(function (q) { var x = t.x + t.w / 2 - q.w / 2; q.r.forEach(function (it) { var w = it.m.w * s; pos[it.i + '-' + it.k] = {x: x + w / 2, y: y + q.h / 2, s: s}; x += w + gap; }); y += q.h + gap; });
    return pos;
  }
  function place(el, p, dy) { el.style.transform = 'translate(' + p.x.toFixed(1) + 'px,' + (p.y + (dy || 0)).toFixed(1) + 'px) scale(' + (p.s / U).toFixed(3) + ')'; }
  var mols = {};
  function layout() {
    [0, 1].forEach(function (side) {
      var pos = pack(side), key;
      for (key in mols) if (mols[key].side === side && !pos[key]) { (function (o) { o.el.style.opacity = 0; place(o.el, o.p, 70); setTimeout(function () { o.el.remove(); }, 260); })(mols[key]); delete mols[key]; }
      for (key in pos) {
        var o = mols[key], p = pos[key], i = +key.split('-')[0];
        if (!o) { var el = document.createElementNS('http://www.w3.org/2000/svg', 'g'); el.setAttribute('class', 'rb-m'); el.dataset.i = i; el.innerHTML = draw(e.sp[i].f); layer[side].appendChild(el); o = mols[key] = {el: el, side: side}; place(el, p, -90); el.style.opacity = 0; void el.getBoundingClientRect(); el.style.opacity = 1; }
        o.p = p; place(o.el, p);
      }
    });
    var m = [0, 1].map(function (s) { return e.els.reduce(function (a, q) { return a + atoms(s, q) * EL[q][2]; }, 0); }), d = m[1] - m[0];
    e.tip = !d ? 0 : (d > 0 ? 1 : -1) * Math.max(4, Math.min(wide ? 13 : 8, Math.abs(d) / 4)); goal = awake ? e.tip : 0;
  }
  function columns() {
    var k = e.els.length, cw = Math.min(wide ? 92 : 100, (BD.w - 16) / k), x0 = BD.x + BD.w / 2 - cw * k / 2, base = BD.y + BD.h - (wide ? 50 : 34), top = BD.y + (wide ? 66 : 50), max = 1, s = '', bw = Math.min(wide ? 30 : 32, cw / 2 - 4);
    e.els.forEach(function (q) { max = Math.max(max, atoms(0, q), atoms(1, q)); });
    var h = Math.min(wide ? 32 : 14, (base - top) / max);
    s += '<rect x="'+BD.x+'" y="'+BD.y+'" width="'+BD.w+'" height="'+BD.h+'" rx="20" fill="#FFF6D2" stroke="'+INK+'" stroke-width="4"/><text x="'+(BD.x + BD.w / 2)+'" y="'+(BD.y + (wide ? 28 : 20))+'" font-size="'+(wide ? 21 : 16)+'">'+(awake ? 'Atom counter' : 'Counter is asleep')+'</text>';
    e.els.forEach(function (q, i) {
      var cx = x0 + cw * (i + .5), a = [atoms(0, q), atoms(1, q)], same = a[0] === a[1], fs = wide ? 23 : 17;
      if (awake && same) s += '<rect x="'+(cx - cw / 2 + 2)+'" y="'+(top - (wide ? 28 : 22))+'" width="'+(cw - 4)+'" height="'+(base - top + (wide ? 70 : 52))+'" rx="12" fill="#BFE8C9"/>';
      a.forEach(function (v, k2) {
        var x = cx + (k2 ? 2 : -bw - 2);
        if (!awake) { s += '<rect x="'+x+'" y="'+(base - (wide ? 90 : 40))+'" width="'+bw+'" height="'+(wide ? 90 : 40)+'" rx="6" fill="#EFE3BF" stroke="#8A7A55" stroke-width="2" stroke-dasharray="5 4"/><text x="'+(x + bw / 2)+'" y="'+(base - (wide ? 36 : 13))+'" font-size="'+(wide ? 24 : 19)+'" fill="#6B5D3A">?</text>'; return; }
        for (var j = 0; j < v; j++) s += '<rect x="'+x+'" y="'+(base - (j + 1) * h).toFixed(1)+'" width="'+bw+'" height="'+Math.max(2, h - (h > 9 ? 2 : .8)).toFixed(1)+'" rx="'+Math.min(5, h / 3).toFixed(1)+'" fill="'+EL[q][0]+'" stroke="'+INK+'" stroke-width="'+(h > 9 ? 2 : 1)+'"/>';
        s += '<text x="'+(x + bw / 2)+'" y="'+(base - v * h - 6).toFixed(1)+'" font-size="'+fs+'">'+v+'</text>';
      });
      s += '<path d="M'+(cx - bw - 4)+' '+(base + 1)+'h'+(bw)+'M'+(cx + 4)+' '+(base + 1)+'h'+bw+'" stroke-width="5" stroke="#E07B3A"/><path d="M'+(cx + 4)+' '+(base + 1)+'h'+bw+'" stroke-width="5" stroke="#3C86C4"/><g transform="translate('+cx+' '+(base + (wide ? 25 : 17))+') scale('+(wide ? 1.02 : .74)+')">'+ball(q, .85)+'</g>'+(awake && same ? '<path d="M'+(cx + (wide ? 21 : 17))+' '+(base + (wide ? 24 : 16))+'l5 6 9-13" fill="none" stroke="#22693C" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>' : '');
    });
    board.innerHTML = s;
  }
  function banner() {
    var w = [0, 1].map(function (s) { return e.sp.filter(function (x) { return x.side === s; }).map(name).join(' + '); }).join(' → ');
    ban.classList.toggle('long', e.sp.length > 4); ban.innerHTML = '<span class="rb-badge">'+g.icon(e.icon)+'</span><div><p class="rb-w"><b>'+e.where+'</b>'+(wide ? '<span>'+w+'</span>' : '')+'</p><div class="rb-eq">'+[0, 1].map(function (s) { return '<span class="rb-h">'+e.sp.map(function (x, i) { return x.side !== s ? '' : '<span class="rb-t"><b class="rb-k'+(cnt[i] < 2 ? ' one' : '')+'" data-c="'+i+'">'+cnt[i]+'</b><button type="button" class="rb-f" data-f="'+i+'" aria-label="Look at the small numbers in '+name(x)+'">'+sub(x.f)+'</button><small>('+x.s+')</small></span>'; }).filter(Boolean).join('<i>+</i>') + (s ? '' : '<i class="ar">→</i>')+'</span>'; }).join('')+'</div></div>';
  }
  function numbers() { ban.querySelectorAll('.rb-k').forEach(function (b) { var v = cnt[+b.dataset.c]; if (b.textContent !== String(v)) { b.textContent = v; b.className = 'rb-k'+(v < 2 ? ' one' : ''); void b.offsetWidth; b.classList.add('pop'); } }); }
  function controls() {
    ctl.innerHTML = [0, 1].map(function (s) {
      var a = e.sp.map(function (x, i) { return {x: x, i: i}; }).filter(function (q) { return q.x.side === s; });
      return '<div class="rb-side" style="left:'+TR[s].x+'px;width:'+TR[s].w+'px">'+a.map(function (q) { var m = model(q.x.f), kind = m.one ? 'atom' : m.ion ? 'unit' : 'molecule', pw = wide ? (a.length > 2 ? 60 : 96) : 50, ph = wide ? 54 : a.length > 2 ? 30 : 38; return '<div class="rb-d n'+a.length+'"><button type="button" class="rb-b" data-less="'+q.i+'" aria-label="Take one '+name(q.x)+' away">'+L.MINUS+'</button><button type="button" class="rb-p" data-more="'+q.i+'" aria-label="Add one '+kind+' of '+name(q.x)+', '+STATE[q.x.s]+'" title="'+name(q.x)+', '+STATE[q.x.s]+'">'+pic(q.x.f, pw, ph)+'<span>'+sub(q.x.f)+'</span></button><button type="button" class="rb-b" data-more="'+q.i+'" tabindex="-1" aria-label="Add one '+name(q.x)+'">+</button></div>'; }).join('')+'</div>';
    }).join('');
  }

  /* the next useful step: compare one element, then name what to add */
  function tipText() {
    var m = Math.max.apply(null, cnt.map(function (v, i) { return Math.ceil(v / e.sp[i].k); })), d = off(), best;
    if (!d.length) return 'Every pair matches. Press React!';
    /* more of something than the answer needs: take it away, do not double everything (the tray may be too small) */
    if (m > 1 && e.sp.some(function (x, i) { return cnt[i] > x.k && Object.keys(x.el).some(function (q) { var a = atoms(0, q), b = atoms(1, q); if (x.side ? b > a : a > b) { best = {q: q, x: x}; return true; } }); })) return '<b>'+best.q+'</b>: '+atoms(0, best.q)+' left, '+atoms(1, best.q)+' right. Take one '+sub(best.x.f)+' away.';
    d.sort(function (a, b) { return use(a) - use(b); });
    d.some(function (q) { var s = atoms(0, q) < atoms(1, q) ? 0 : 1; return e.sp.some(function (x, i) { if (x.side === s && x.el[q] && cnt[i] < x.k * m) { best = {q: q, x: x}; return true; } }); });
    return best ? '<b>'+best.q+'</b>: '+atoms(0, best.q)+' left, '+atoms(1, best.q)+' right. Add '+sub(best.x.f)+'.' : 'Compare the two columns of each element.';
  }
  function use(q) { return e.sp.filter(function (x) { return x.el[q]; }).length; }
  function say() { g.say(!e.guide ? awake ? off().length ? 'Make every pair of columns match.' : 'Every pair matches. Press React!' : 'Count the atoms yourself. Balanced? Press React!' : tipText()); }
  function refresh() { layout(); columns(); numbers(); say(); }

  function change(i, d) {
    if (busy || g.paused || !e.sp[i]) return;
    if (d < 0 && cnt[i] < 2) { g.say('Keep at least one '+sub(e.sp[i].f)+'. The reaction needs it.'); g.sfx('bump'); return; }
    if (d > 0 && cnt[i] >= 20) { g.say('The tray is full. Can the numbers be smaller?'); g.sfx('bump'); return; }
    cnt[i] += d; g.sfx(d > 0 ? 'pop' : 'tick'); refresh();
  }
  /* the small numbers are part of the substance */
  function locked(i) {
    if (busy || g.paused) return; busy = true; var x = e.sp[i], a = ALT[x.f], why, show = '';
    if (!/\d/.test(x.f)) why = 'No number means 1. ' + (model(x.f).one ? sub(x.f) + ' is one atom.' : 'One ' + sub(x.f) + ' has ' + Object.keys(x.el).map(function (q) { return '1 ' + EL[q][1]; }).join(' and ') + '.') + ' To get more, add another ' + sub(x.f) + '.';
    else if (a) { why = sub(x.f)+' is '+name(x)+'. Change a small number and you could get <b>'+sub(a[0])+'</b>: '+a[1]+'. Add more '+sub(x.f)+', never a new number inside.'; if (MOL[a[0]] && MOL[x.f] && model(a[0]).a.length < 12) show = '<span class="rb-alt">'+pic(x.f, 74, 44)+'<b>is not</b>'+pic(a[0], 74, 44)+'</span>'; }
    else why = model(x.f).ion ? 'The charges in ' + name(x) + ' cancel only in this ratio. No other small numbers make this solid.' : 'In ' + name(x) + ' gas, atoms always go in twos: ' + sub(x.f) + '. Add more ' + sub(x.f) + ' to get more atoms.';
    g.sfx('bump'); g.feedback({ok: false, title: /\d/.test(x.f) ? 'The small numbers are locked.' : 'No small number here.', why: why, show: show, next: 'Got it'}).then(function () { busy = false; });
  }

  /* React!: the atoms leave the reactants and look for a place in the products */
  function react() {
    if (busy || g.paused) return; busy = true; tries++; go.classList.add('off'); mood('wow'); g.sfx('whoosh');
    var d = off(), src = [], dst = {}, k, key, order; goal = e.tip; pin.innerHTML = '';
    for (key in mols) { var o = mols[key], m = model(e.sp[+key.split('-')[0]].f); m.a.forEach(function (q) { var a = {e: q.e, x: o.p.x + q.x * o.p.s, y: o.p.y + q.y * o.p.s, s: o.p.s, r: q.r}; if (o.side) (dst[q.e] = dst[q.e] || []).push(a); else src.push(a); }); }
    fly.innerHTML = Object.keys(dst).map(function (q) { return dst[q].map(function (a) { return '<circle cx="'+a.x+'" cy="'+a.y+'" r="'+a.r * a.s+'" fill="#fff" stroke="#6B777C" stroke-width="2.2" stroke-dasharray="4 4"/>'; }).join(''); }).join('') + src.map(function (a) { return '<g class="rb-a" transform="translate('+a.x+' '+a.y+') scale('+a.s / U+')">'+ball(a.e, a.r)+'</g>'; }).join('');
    fly.insertAdjacentHTML('afterbegin', '<circle class="rb-flash" cx="'+W / 2+'" cy="'+(TR[0].y + TR[0].h * .4)+'" r="'+TR[0].h * .55+'" fill="#FFE27A"/>'); layer[0].style.opacity = layer[1].style.opacity = 0;
    var nodes = fly.querySelectorAll('.rb-a'), spare = 0; order = g.rng.shuffle(src.map(function (a, i) { a.node = nodes[i]; return a; }));
    order.forEach(function (a, i) { a.to = (dst[a.e] || []).shift(); a.d = .35 + .75 * i / order.length; a.cx = W / 2 + (i % 5 - 2) * 26; a.cy = TR[0].y + (i % 7) * 12 - (wide ? 40 : 10); if (!a.to) { a.lost = {x: TR[0].x + TR[0].w / 2 + (spare % 5 - 2) * (wide ? 62 : 34), y: TR[0].y + TR[0].h * .45 + Math.floor(spare / 5) * (wide ? 60 : 34), s: wide ? 34 : 20}; spare++;  } });
    var t = 0, end = 2.05, stop = g.loop(function (dt) {
      t += still ? 9 : dt;
      order.forEach(function (a) {
        var u = Math.max(0, Math.min(1, (t - a.d) / .95)), p = a.to || a.lost, v = u * u * (3 - 2 * u), x, y, s;
        if (!u) { x = a.x + Math.sin(t * 60 + a.y) * 2.2 * Math.min(1, t * 4); y = a.y + Math.cos(t * 53 + a.x) * 2.2 * Math.min(1, t * 4); s = a.s; }
        else if (a.to) { x = (1 - v) * (1 - v) * a.x + 2 * v * (1 - v) * a.cx + v * v * p.x; y = (1 - v) * (1 - v) * a.y + 2 * v * (1 - v) * a.cy + v * v * p.y; s = a.s + (p.s - a.s) * v; }
        else { if (u === 1 && !a.q) { a.q = 1; a.node.insertAdjacentHTML('beforeend', '<text class="rb-q" x="13" y="-13" font-size="24" font-weight="700" fill="#A92B1E">?</text>'); } x = a.x + (p.x - a.x) * v; y = a.y + (p.y - a.y) * v + (u === 1 ? Math.sin(t * 5 + p.x) * 5 : 0); s = a.s + (p.s - a.s) * v; }
        a.node.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(' + (s / U).toFixed(3) + ')');
      });
      if (t > end && !k) { k = 1; g.wait(d.length ? 250 : 60).then(function () { landed(d); }); }
      if (k && !d.length || t > 60) stop();
    });
    e.stop = stop;
  }
  function clear() { if (e.stop) e.stop(); fly.innerHTML = ''; layer[0].style.opacity = layer[1].style.opacity = 1; go.classList.remove('off'); mood('happy'); }
  function landed(d) {
    awake = true; columns();
    if (d.length) {
      slips++; goal = e.tip; mood('sad'); g.no(); g.say('Which atoms do not match?');
      var over = d.filter(function (q) { return atoms(0, q) > atoms(1, q); }), less = d.filter(function (q) { return atoms(0, q) < atoms(1, q); }), z = over[0] ? over : less, gap = function (q) { return Math.abs(atoms(0, q) - atoms(1, q)); }, c = z.reduce(function (a, q) { return a + gap(q); }, 0), nl = 0, nr = 0; cnt.forEach(function (v, i) { if (e.sp[i].side) nr += v; else nl += v; });
      g.feedback({ok: false, title: c + (z[1] ? '' : ' ' + EL[z[0]][1]) + ' atom' + (c > 1 ? 's' : '') + (over.length ? (c > 1 ? ' have' : ' has') + ' nowhere to go.' : (c > 1 ? ' are' : ' is') + ' missing.') + (z[1] ? ' (' + z.map(function (q) { return gap(q) + ' ' + q; }).join(', ') + ')' : ''),
        why: (nl === nr ? 'You have '+nl+' on each side, but it is the <b>atoms</b> that must match. ' : over.length ? 'Atoms cannot disappear. ' : 'Atoms cannot be made. The dashed circles are still empty. ')+'Try this: '+tipText(), next: 'Go back'}).then(function () { clear(); e.guide = tries > 2; refresh(); busy = false; });
      return;
    }
    var k = mult(); fly.innerHTML = ''; layer[1].style.opacity = 1; mood('glad'); g.ok(TR[1].x + TR[1].w / 2, TR[1].y + TR[1].h / 2, k > 1 ? 'True!' : 'Balanced!');
    if (k > 1) {
      if (g.level === 'gold') slips++;
      g.feedback({ok: true, title: 'True! But can it be smaller?', why: 'Every big number divides by ' + k + '. We write the smallest whole numbers, so take some away from both sides.', next: 'Make it smaller'}).then(function () { clear(); refresh(); busy = false; });
      return;
    }
    var ok = !slips && hints < 2, one = e.size === e.sp.length; if (!ok) bad.push(n);
    g.log({ok: ok, q: 'Balance ' + eqHtml(e, e.sp.map(function () { return 1; })), a: eqHtml(e, cnt), why: 'Atoms on each side: ' + e.els.map(function (q) { return q + ' ' + atoms(0, q); }).join(', ') + '.', skill: g.level});
    g.wait(500).then(function () { return g.feedback({ok: true, title: '<span class="rb-win">'+eqHtml(e, cnt, true)+'</span>', why: (one ? 'It was balanced from the start. ' : '') + e.fact, next: n === ROUNDS - 1 ? 'Finish' : 'Next reaction'}); }).then(function () { clear(); n++; next(); });
  }
  function hint() { if (busy || g.paused) return; hints++; g.say(tipText()); g.sfx('tick'); }

  /* eight reactions, short ones first; at most one that is balanced already */
  (function () {
    var lv = g.level[0], all = r.shuffle(EQ.filter(function (q) { return q.lv.indexOf(lv) >= 0; })), flat = all.filter(function (q) { return q.size === q.sp.length; }), rest = all.filter(function (q) { return q.size !== q.sp.length; });
    var first = rest.filter(function (q) { return q.sp.length === 3 && q.size < (lv === 'b' ? 6 : 9) || lv === 'g' && q.size < 9; })[0]; rest.splice(rest.indexOf(first), 1);
    rows = flat.slice(0, lv === 'g' ? 0 : 1).concat(rest).slice(0, ROUNDS - 1).sort(function (a, b) { return a.size - b.size; }); if (lv !== 'g' && rows[0].size === rows[0].sp.length) rows.splice(r.int(2, 4), 0, rows.shift()); rows.unshift(first);
  })();
  function next() {
    if (n >= ROUNDS) return g.end({line: 'You balanced ' + ROUNDS + ' reactions and lost no atoms. ' + (ROUNDS - bad.length) + ' worked the first time.'});
    for (var key in mols) mols[key].el.remove(); mols = {}; e = rows[n]; cnt = e.sp.map(function () { return 1; }); slips = hints = tries = 0;
    awake = n < (g.level === 'bronze' ? 5 : g.level === 'silver' ? 4 : 3); e.guide = n === 0;
    pin.innerHTML = awake ? '' : '<g stroke="'+INK+'" stroke-width="3.5" stroke-linejoin="round" fill="#F07C6C"><path d="M'+(W / 2 - (wide ? 118 : 74))+' '+(by + 26)+'l12-24 12 24zM'+(W / 2 + (wide ? 94 : 50))+' '+(by + 26)+'l12-24 12 24z"/></g>';
    g.dots(n, ROUNDS, bad); mood('happy'); banner(); controls(); refresh(); busy = false;
  }

  g.on(g.el, 'click', function (ev) {
    var b = ev.target.closest('button,.rb-m'); if (!b || g.paused) return; var d = b.dataset;
    if (held && held.done) { held = null; return; } held = null;
    if (b.classList.contains('rb-m')) change(+d.i, -1); else if (d.more) change(+d.more, 1); else if (d.less) change(+d.less, -1); else if (d.f) locked(+d.f); else if ('go' in d) react(); else if ('hint' in d) hint();
  });
  g.on(g.el, 'pointerdown', function (ev) { var b = ev.target.closest('[data-more],[data-less]'); held = b && {i: +(b.dataset.more || b.dataset.less), d: b.dataset.more ? 1 : -1, t: 0}; });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (k) { g.on(g.el, k, function () { if (held && !held.done) held.t = -1e9; else if (held) { held.t = -1e9; } }); });
  g.key = function (k) { var i = '1234567'.indexOf(k), j = 'qwertyu'.indexOf(k.toLowerCase()); if (i >= 0) change(i, 1); else if (j >= 0) change(j, -1); else if (k === 'Enter' && !/BUTTON/.test((document.activeElement || {}).tagName)) react(); else if (k === 'h') hint(); };
  g.loop(function (dt) {
    if (held && (held.t += dt) > .45) { held.t -= .13; held.done = true; change(held.i, held.d); }
    tilt += (goal - tilt) * Math.min(1, still ? 1 : dt * 7); sds[0].setAttribute('transform', 'translate(0 ' + -tilt.toFixed(2) + ')'); sds[1].setAttribute('transform', 'translate(0 ' + tilt.toFixed(2) + ')');
    beam.setAttribute('transform', 'rotate(' + (Math.atan2(tilt, (TR[1].x - TR[0].x) / 2) * 57.3).toFixed(2) + ' ' + W / 2 + ' ' + by + ')');
  });
  g.bot = function (wrong) {
    if (busy) return false; var d = off();
    if (wrong) { if (!d.length) change(0, 1); react(); return true; }
    for (var i = 0; i < cnt.length; i++) if (cnt[i] !== e.sp[i].k) { change(i, cnt[i] < e.sp[i].k ? 1 : -1); return true; }
    react(); return true;
  };
  g._rb = function () { return {e: e, cnt: cnt, awake: awake}; };
  next();
}

document.head.appendChild(L.h('style', '', '.rb-sv text,.rb-board text{font-weight:700;text-anchor:middle}.rb-m{cursor:pointer;transition:transform .28s cubic-bezier(.3,1.3,.5,1),opacity .22s}.rb-m:hover{filter:drop-shadow(0 0 5px #F6AC80)}.rb-sv{pointer-events:none}.rb-sv .rb-m{pointer-events:auto}.rb-ban{display:flex;align-items:center;gap:14px;padding:0 18px;border:4px solid #1F2A2E;border-radius:20px;background:#fff;box-shadow:0 5px 0 #B79AE8}.rb-ban>div{flex:1;min-width:0}.rb-badge{display:grid;place-items:center;flex:none;width:56px;height:56px;border:3px solid #1F2A2E;border-radius:50%;background:#FBE27D}.rb-badge svg{width:36px;height:36px}.rb-w{display:flex;gap:14px;align-items:baseline;font-size:19px;line-height:1.15;white-space:nowrap}.rb-w span{color:#4B5659}.rb-eq{display:flex;align-items:center;gap:10px;font:700 34px/1.1 Atkinson Hyperlegible,sans-serif}.long .rb-eq{font-size:30px}.rb-h{display:inline-flex;align-items:center;gap:10px}.rb-h i{font-style:normal}.rb-flash{opacity:0;transform-box:fill-box;transform-origin:center;animation:rbFl 1.5s .3s ease-out}@keyframes rbFl{0%{opacity:0;transform:scale(.1)}35%{opacity:.75}to{opacity:0;transform:scale(1.35)}}.rb-q{animation:llgBob 1s infinite}.rb-t{display:inline-flex;align-items:center}.rb-t small{font-size:.58em;font-weight:400;color:#4B5659;align-self:flex-end;margin:0 0 6px 1px}.rb-k{display:inline-grid;place-items:center;min-width:36px;height:36px;padding:0 7px;border:3px solid #1F2A2E;border-radius:11px;background:#ADDCB9;font-size:26px}.rb-k.one{border-style:dashed;border-color:#8A979B;background:#fff;color:#66757A}.rb-k.pop{animation:rbPop .3s}@keyframes rbPop{40%{transform:scale(1.35)}}.rb-f{min-height:42px;padding:0 5px;border:0;border-radius:9px;background:none;cursor:pointer}.rb-f:hover{background:#FFF0C2}.rb-f sub{display:inline-block;margin:0 1px;padding:.62em .16em;border-radius:6px;background:#FFE9A8;font-size:.68em;vertical-align:-.28em}' +
  '.rb-side{position:absolute;top:0;height:100%;display:flex;gap:9px}.rb-d{flex:1;min-width:0;display:flex;height:106px;border:3.5px solid #1F2A2E;border-radius:18px;background:#FFFDF6;box-shadow:0 5px 0 #A96F35;overflow:hidden}.rb-d button{border:0;background:none;cursor:pointer;padding:0}.rb-b{flex:0 0 44px;font-size:32px!important;font-weight:700!important;background:#FFE0C9!important}.rb-b:last-child{background:#CBEBD3!important}.rb-b:hover,.rb-p:hover{filter:brightness(.95)}.rb-b:active,.rb-p:active{filter:brightness(.88)}.rb-p{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;background:#FFFDF6!important;border-left:2.5px solid #1F2A2E!important;border-right:2.5px solid #1F2A2E!important;font-weight:700!important;font-size:22px!important;line-height:1.1!important;white-space:nowrap}.n3 .rb-b{flex-basis:34px}.n3 .rb-p{font-size:18px!important}.rb-go{display:grid;grid-template-columns:76px 1fr;grid-template-rows:60px 44px;gap:5px 10px}.rb-face{grid-row:1/3;align-self:end}.rb-go .llg-key{min-height:0;padding:0;font-weight:700}.rb-go .llg-key--main{color:#fff;font-size:29px!important;font-family:Fraunces,serif}.rb-go.off{opacity:.55}.rb-alt{display:flex;align-items:center;gap:12px}.rb-win small{font-size:.62em;font-weight:400}' +
  '@container (max-width:640px){.rb-ban{gap:9px;padding:0 8px;border-width:3px;border-radius:15px}.rb-badge{width:36px;height:36px}.rb-badge svg{width:23px;height:23px}.rb-w{font-size:16px}.rb-eq{flex-wrap:wrap;gap:1px 4px;font-size:18.5px}.rb-h{gap:4px;flex-wrap:wrap}.long .rb-eq{font-size:16px}.rb-t small{margin:0 0 5px;font-size:.62em}.rb-k{min-width:24px;height:26px;padding:0 4px;border-width:2px;border-radius:7px;font-size:17px}.rb-f{min-width:28px;min-height:32px;padding:0 2px}.rb-side{flex-direction:column;gap:5px}.rb-d{height:auto;border-width:3px;border-radius:13px;box-shadow:0 3px 0 #A96F35}.rb-d.n1{flex:0 0 66px}.rb-p{flex-direction:row;gap:6px;font-size:17px!important}.n3 .rb-b,.rb-b{flex-basis:40px}.n3 .rb-p{font-size:16px!important}.rb-go{grid-template-columns:50px 1fr 100px;grid-template-rows:48px}.rb-face{grid-row:1}.rb-go .llg-key--main{font-size:24px!important}}'));

L.game({
  id: 'reaction-bench', name: 'Reaction Bench', topic: 'Balancing equations', grades: '7 to 10', time: '10 min', tone: 'purple',
  goal: 'Add molecules to the trays until every atom has a place. Then press React and watch the atoms move.',
  how: ['Tap a molecule to add one. Tap ' + L.MINUS + ' to take one away.', 'Make the atoms match: same number on both sides.', 'Never change the small numbers. Tap a formula to see why.'],
  levels: {bronze: 'Two or three elements', silver: 'School reactions', gold: 'Burning and metals'}, keys: '1, 2, 3 add one. Q, W, E take one away. Enter to react. H for a hint.',
  sky: '#CDE9F4', cover: function (L) {
    function m(f, x, y, s, a) { return '<g transform="translate('+x+' '+y+') rotate('+(a || 0)+') scale('+s+')">'+draw(f)+'</g>'; }
    return '<svg viewBox="0 0 500 460" preserveAspectRatio="xMidYMid slice"><rect width="500" height="460" fill="#CDE9F4"/><g stroke="#B4DAEA" stroke-width="3"><path d="M0 70h500M0 150h500M0 230h500M0 310h500M80 0v360M170 0v360M260 0v360M350 0v360M440 0v360"/></g><g stroke="#1F2A2E" stroke-width="5" stroke-linejoin="round"><path d="M-10 372h520v100H-10z" fill="#F2C48D"/><path d="M-10 372h520v14H-10z" fill="#D99A5B"/><path d="M196 378h108l-26-52h-56z" fill="#B79AE8"/><g transform="rotate(-5 250 318)"><path d="M104 318L250 306l146 12-146 13z" fill="#FBE27D"/></g><circle cx="250" cy="318" r="13" fill="#F5B8D3"/><path d="M112 262h18v66h-18zM370 234h18v72h-18z" fill="#FBE27D"/><rect x="42" y="104" width="158" height="160" rx="22" fill="#FFEBDC"/><rect x="36" y="258" width="170" height="15" rx="7" fill="#B79AE8"/><rect x="300" y="76" width="158" height="160" rx="22" fill="#E2F0FC"/><rect x="294" y="230" width="170" height="15" rx="7" fill="#B79AE8"/><path d="M212 236q-8-46 26-84 4 22 14 30 4-46-4-78 56 48 48 116-6 38-42 40-36-2-42-24z" fill="#F6AC80"/><path d="M232 236q0-28 20-46 26 24 20 50-6 16-20 16t-20-20z" fill="#FBE27D"/></g>' +
      m('CH4', 86, 160, 1.25) + m('O2', 155, 142, 1.2, -20) + m('O2', 148, 212, 1.2, 14) + m('CO2', 379, 118, 1.3, -6) + m('H2O', 342, 186, 1.25, 10) + m('H2O', 416, 184, 1.25, -8)+'<g transform="translate(46 338) scale(.92)">'+L.creature('bench', {tone: 'green', mood: 'wow', body: 'blob', top: 'antennae', eyes: 2, pattern: 'spots'}).replace(/<svg[^>]*>|<\/svg>/g, '')+'</g></svg>';
  }, start: start
});
if (window.__RB_TEST) window.__RB_TEST = {EQ: EQ, MOL: MOL, name: name, ALT: ALT, EL: EL, count: count, model: model, BANK: BANK};
})();
