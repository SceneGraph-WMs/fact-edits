import {startDemo} from "./scene.mjs";
import {mixture} from "./metrics.mjs";

const get = id => document.getElementById(id);
function bind(id,update) {
  const buttons=Array.from(get(id).querySelectorAll("button"));
  const select=index=>{
    buttons.forEach((b,i)=>b.setAttribute("aria-pressed",i===index?"true":"false"));
    update(index);
  };
  buttons.forEach((button,i)=>button.onclick=()=>select(i));
  select(0);
}

function bars(target, entries, maximum, {minimum=0,percent=false}={}) {
  const pos=x=>100*(x-minimum)/(maximum-minimum);
  const origin=pos(0);
  const rows=Array.from(target.children);
  entries.forEach(([name,value,color],i)=>{
    const row=rows[i]||document.createElement("div");
    if(!rows[i]) {
      row.className="row";
      row.innerHTML='<div class="line"><span></span><b></b></div><div class="track"><i></i><span></span></div>';
      target.append(row);
    }
    row.querySelector(".line span").textContent=name;
    row.querySelector("b").textContent=percent?value.toFixed(1)+"%":value.toFixed(3);
    const bar=row.querySelector("i");
    bar.style.background=color||"var(--teal)";
    bar.style.left=Math.min(origin,pos(value))+"%";
    bar.style.width=Math.abs(origin-pos(value))+"%";
    const axis=row.querySelector(".track span");
    axis.hidden=minimum===0;
    axis.style.left=origin+"%";
  });
}

function evidence(data) {
  const {training,assignment,inverse,physics101,actionGenome}=data;
  const rust="var(--rust)", teal="var(--teal)", blue="#536c95";
  const fields=[
    ["direct","New material","Direct property · error ↓",0.36],
    ["factCosine","Same name, new fact","Direct edit · alignment ↑",1],
    ["categoryCosine","New default","Inherited edit · alignment ↑",1]
  ];
  for(const [,title,caption] of fields){
    const box=document.createElement("div");
    box.innerHTML="<h3>"+title+"</h3><p>"+caption+"</p><div></div>";
    get("compare").append(box);
  }
  bind("hide",i=>{
    const pair=training.filter(t=>t.hide===20*i);
    fields.forEach(([field,,,maximum],j)=>{
      const rows=pair.map((r,k)=>[r.name,r[field],k?teal:rust]);
      bars(get("compare").children[j].lastElementChild,rows,maximum,{minimum:j?-1:0});
    });
    get("contrast").textContent="Randomizing the assignments raises direct edit alignment by "+
        (pair[1].factCosine-pair[0].factCosine).toFixed(3)+
        ". The corresponding change in direct substitution error is only "+
        (pair[0].direct-pair[1].direct).toFixed(3)+".";
  });
  const slider=get("missing");
  slider.oninput=()=>{
    const q=Number(slider.value)/100;
    get("missingLabel").value=slider.value+"%";
    const labels=["Fixed","Fixed + withholding","Randomized","Randomized + withholding"];
    const mix=training.map((r,i)=>[labels[i],mixture(r,q),[rust,"#cf8560",blue,teal][i]]);
    bars(get("mixBars"),mix,.36);
    get("mixNote").textContent="Without withholding, "+(mix[0][1]<mix[2][1]?"fixed":"randomized")+
      " training has lower error here. The ranking reverses near 21% missing records.";
  };
  slider.oninput();
  bars(get("boxes"),Object.entries(assignment).map(([n,v],i)=>[n,v,[blue,rust,blue,blue,teal][i]]),.4);
  bind("shots",i=>bars(get("inference"),["Name classifier","Symbolic lookup","Randomized graph"].map(
    (n,j)=>[n,inverse[n][i],[rust,blue,teal][j]]),100,{percent:true}));
  bind("strata",i=>bars(get("ramp"),Object.keys(physics101).slice(1,6).map(
    (n,j)=>[n,physics101[n][1-i],[rust,blue,blue,blue,teal][j]]),100,{percent:true}));
  bars(get("ag"),Object.keys(actionGenome).slice(2,6).map(
    (n,i)=>[n,100*actionGenome[n][1],[blue,blue,teal,rust][i]]),20,{percent:true});
}

startDemo(bind);
get("copy").onclick=async()=>{
  try{
    await navigator.clipboard.writeText(get("bib").textContent);
    get("copy").textContent="Copied ✓";
    setTimeout(()=>get("copy").textContent="Copy BibTeX",2200);
  } catch {
    const range=document.createRange();
    range.selectNodeContents(get("bib"));
    const selection=window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    get("copy").textContent="Copy selection";
  }
};
try {
  const response=await fetch("./results.json");
  if(!response.ok)throw Error("Could not load results");
  evidence(await response.json());
} catch(error) {
  get("contrast").textContent="Could not render results. Serve the docs folder over HTTP or open the results JSON below.";
  console.error(error);
}
