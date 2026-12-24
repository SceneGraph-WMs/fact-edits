import {resolve} from "./metrics.mjs";

const modes = [
  {name:"Cast iron", facts:["Cast iron → Heavy","Cast iron → Light"],
   values:[{direct:"heavy"},{direct:"light"}],
   note:"A direct edit changes the mass assigned to cast iron. The same push now moves the target farther."},
  {name:"Brass", facts:["Metal → Heavy","Metal → Light"],
   values:[{inherited:"heavy"},{inherited:"light"}],
   note:"Brass inherits its mass from metal. With no direct record, changing the category changes the target’s mass."},
  {name:"Aluminium", facts:["Metal → Heavy","Metal → Light"],
   values:[{inherited:"heavy",direct:"light"},{inherited:"light",direct:"light"}],
   note:"Aluminium has a direct light assignment. It takes precedence over both metal defaults, so the two trajectories coincide."},
  {name:"Cast iron", facts:["Lead → Heavy","Lead → Light"],
   values:[{direct:"heavy"},{direct:"heavy"}],
   note:"There is no lead in the scene. Revising its record leaves the cast iron target unchanged. This is the negative control."}
];

function cylinder(x,y,r,h) {
  return `<g transform="translate(${x} ${y})">
    <ellipse rx="${r*1.5}" ry="${r*.53}" cx="5" cy="3" fill="#06111d" opacity=".5"/>
    <path d="M-${r} 0v-${h}h${2*r}v${h}a${r} ${r*.45} 0 0 1 -${2*r} 0" fill="url(#steel)"/>
    <ellipse rx="${r}" ry="${r*.45}" cy="-${h}" fill="#b3c5da" stroke="#e0ebfb"/>
    <ellipse rx="${r*.6}" ry="${r*.24}" cy="-${h}" fill="#7b93ab"/>
    </g>`;
}
function stage(i) {
  const color = i ? "#ff9c79" : "#77eed1";
  let grid = "";
  for(let k=0;k<17;k++) grid+='<path d="M'+(k*31)+' 0v104"/>';
  for(let k=0;k<6;k++) grid+='<path d="M0 '+(k*20.8)+'h496"/>';
  return `<g transform="translate(0 ${i*178})">
    <g font-size="16" font-family="system-ui">
      <circle cx="12" cy="20" r="4.2" fill="${color}"/>
      <text x="25" y="25" font-weight="650" fill="${color}">${i?"Edited":"Original"}</text>
      <text data-fact x="121" y="25" fill="#eff6ff"></text>
      <text data-state x="594" y="25" text-anchor="end" fill="${color}"></text>
    </g>
    <path d="M15 159l496 -55 75 -65v9l-75 65 -496 55z" fill="#081320" stroke="#4b6783"/>
    <g transform="matrix(1 -.111 .72 -.625 15 159)">
      <rect width="496" height="104" fill="url(#floor)" stroke="#607c97"/>
      <g fill="none" stroke="#8298ac" stroke-opacity=".27" stroke-width=".9">${grid}</g>
    </g>
    ${cylinder(290,72,19,22)}
    ${cylinder(500,79,25,35)}
    <path d="M95 118 l350 -39" stroke="#d1e7f6" stroke-opacity=".5" stroke-width="1.5" stroke-dasharray="4 6"/>
    <path data-path stroke="${color}" stroke-width="3" fill="none" stroke-linecap="round"/>
    <g data-origin fill="none" stroke="${color}" stroke-dasharray="4 4" opacity=".53" transform="translate(213 105)">
      <path d="M-33 17l46 -5 20 -29 -46 5zM-33 17v-44l46 -5 20 -29v44M13 12v-44M-33 -27l20 -29 46 -5"/>
    </g>
    <g data-rod>${cylinder(0,0,13,31)}
      <path d="M-51 -12l26 -3 -8 -5m8 5 -7 8" fill="none" stroke="#e5effa" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
    <g data-block stroke-linejoin="round">
      <ellipse cx="6" cy="5" rx="45" ry="15" fill="#081626" opacity=".56"/>
      <path d="M-33 17l46 -5v-44l-46 5z" fill="url(#${i?'warm':'cool'})" stroke="${color}"/>
      <path d="M13 12l20 -29v-44l-20 29z" fill="${i?'#ae492e':'#10796e'}" stroke="${color}"/>
      <path d="M-33 -27l46 -5 20 -29 -46 5z" fill="${i?'#ffd4af':'#c1ffee'}" stroke="#fff" stroke-opacity=".7"/>
      <path d="M-23 5l11 -1m-11 -4 11 -1" stroke="#102639" stroke-width="2.5"/>
    </g>
  </g>`;
}

export function startDemo(bind) {
  const svg = document.querySelector("#scene");
  svg.innerHTML = `<defs>
    <linearGradient id="steel"><stop stop-color="#9cb5d0"/><stop offset=".5" stop-color="#647e9a"/><stop offset="1" stop-color="#344a63"/></linearGradient>
    <linearGradient id="floor" x2="0" y2="1"><stop stop-color="#304b67"/><stop offset="1" stop-color="#1a2f46"/></linearGradient>
    <linearGradient id="cool" x2=".25" y2="1"><stop stop-color="#86f7d5"/><stop offset="1" stop-color="#29bfa6"/></linearGradient>
    <linearGradient id="warm" x2=".25" y2="1"><stop stop-color="#ffaf79"/><stop offset="1" stop-color="#f16d47"/></linearGradient>
    </defs>`+stage(0)+'<path d="M0 177H600" stroke="#ffffff24"/>'+stage(1);
  const nodes = field => [...svg.querySelectorAll("[data-"+field+"]")];
  const rods=nodes("rod"), blocks=nodes("block"), trails=nodes("path"), origins=nodes("origin");
  const range=document.querySelector("#scrub"), clock=document.querySelector("#clock");
  const play=document.querySelector("#play"), reduced=matchMedia("(prefers-reduced-motion: reduce)");
  let time=1, frame=null, choice=0;
  function draw(t) {
    time=t;
    range.value=Math.round(1000*t);
    clock.value=Math.round(100*t)+"%";
    const dt=Math.max(0,t-.3);
    modes[choice].values.forEach((record,i)=>{
      // Illustrative impulse J/m followed by dry friction, in drawing units.
      const v=resolve(record)==="heavy"?355:840;
      const elapsed=Math.min(dt,v/1600);
      const dx=v*elapsed-800*elapsed*elapsed;
      const push=83+88*Math.min(t/.3,1);
      rods[i].setAttribute("transform","translate("+push+" "+(105+(213-push)*.111)+")");
      blocks[i].setAttribute("transform","translate("+(213+dx)+" "+(105-dx*.111)+")");
      origins[i].style.visibility=dx>10?"visible":"hidden";
      trails[i].setAttribute("d","M213 105l"+dx+" "+(-dx*.111));
    });
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame=null;
    play.textContent=time>=1?"Replay ↻":"Play ▷";
  }
  function run() {
    if(time>=1) draw(0);
    const start=performance.now()-time*3600;
    play.textContent="Pause Ⅱ";
    function tick(now) {
      draw(Math.max(0,Math.min(1,(now-start)/3600)));
      if(time>=1) stop(); else frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
  }
  play.onclick=()=>frame===null?run():stop();
  range.oninput=()=>{draw(Number(range.value)/1000);stop()};
  bind("edits",index=>{
    choice=index;
    const mode=modes[index];
    nodes("fact").forEach((n,i)=>n.textContent=mode.facts[i]);
    nodes("state").forEach((n,i)=>n.textContent=mode.name+" · "+resolve(mode.values[i]));
    document.querySelector("#why").textContent=mode.note;
    draw(1);stop();
    if(!reduced.matches)run();
  });
}
