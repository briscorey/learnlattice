!function(d){var n=d.querySelector("nav"),t=n&&n.querySelector(".nav-toggle"),p=n&&n.querySelector(".nav-panel"),E="aria-expanded";if(!t||!p)return;
var L=n.querySelectorAll(".has-dropdown"),w,h=(e,k,f,c)=>e.addEventListener(k,f,c),m=()=>t.offsetWidth>0,o=()=>p.classList.contains("open"),
S=i=>Array.from(i.querySelectorAll(".nav-dropdown a")),x=(i,on)=>{i.firstElementChild.setAttribute(E,on);S(i).forEach(a=>a.tabIndex=on?0:-1)},
y=()=>L.forEach(i=>x(i,!1)),
z=(on,b)=>{[p,t,n].forEach((e,j)=>e.classList.toggle(j>1?"nav-open":"open",on));t.setAttribute(E,on);d.body.style.overflow=on?"hidden":"";
[].forEach.call(d.body.children,e=>e==n||e.toggleAttribute("inert",on));y();on?p.querySelector("a").focus():b&&t.focus()};
L.forEach(i=>{var a=i.firstElementChild;
h(a,"click",e=>{if(!m())return;e.preventDefault();var on=a.getAttribute(E)!="true";L.forEach(j=>x(j,j==i&&on))});
h(a,"keydown",e=>{var k=e.key;if(m())return;if(k=="Enter"||k==" "||k=="ArrowDown"){e.preventDefault();L.forEach(j=>x(j,j==i));S(i)[0].focus()}else k=="Escape"&&x(i,!1)});
h(a.nextElementSibling,"keydown",e=>{var s=S(i),k=e.key,c=s.indexOf(d.activeElement);if(m())return;
if(k=="ArrowDown"||k=="ArrowUp"){e.preventDefault();s[(c+(k=="ArrowUp"?s.length-1:1))%s.length].focus()}
else if(k=="Escape"){x(i,!1);a.focus()}else k=="Tab"&&setTimeout(()=>i.contains(d.activeElement)||x(i,!1))})});
h(d,"click",e=>m()||L.forEach(i=>i.contains(e.target)||x(i,!1)));
h(t,"click",()=>z(!o()));
h(p,"click",e=>o()&&!e.defaultPrevented&&e.target.closest("a")&&z(!1));
h(d,"keydown",e=>o()&&m()&&(e.key=="Escape"?z(!1,1):(e.ctrlKey||e.metaKey)&&e.key=="k"&&z(!1)),!0);
h(d,"click",e=>o()&&e.target.closest("#search-trigger")&&z(!1),!0);
y();w=m();h(window,"resize",()=>{if(m()!=w){w=m();w||!o()?y():z(!1)}})}(document);
