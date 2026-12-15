const tag="feldspar-strata-section",minimum=5,maxLayers=6,depth=100;
const kinds={
  sandstone:{label:"Sandstone",color:"#ad8367",pattern:"sand"},
  shale:{label:"Shale",color:"#6f7f80",pattern:"shale"},
  volcanic:{label:"Volcanic tuff",color:"#846e85",pattern:"tuff"},
  limestone:{label:"Limestone",color:"#b4ac85",pattern:"lime"},
  gravel:{label:"Gravel",color:"#8a8375",pattern:"gravel"}
};
const initial=[
 {id:"upper",kind:"sandstone",bottom:23},{id:"middle",kind:"shale",bottom:51},
 {id:"deep",kind:"volcanic",bottom:78},{id:"base",kind:"limestone",bottom:100}
];
const clone=items=>items.map(item=>({...item}));
const y=n=>49+n*2.08;
const frame=Array.from({length:13},(_,i)=>`<path d="M${116+i*36} 33H${134+i*36}l5 5H${116+i*36}Z"/>`).join("");
const labels=Array.from({length:11},(_,i)=>`<path d="M82 ${y(i*10)}h${i%2===0?10:6}"/>${i%2===0?`<text x="74" y="${y(i*10)+3}" text-anchor="end">${i*10}</text>`:""}`).join("");
const isKind=(name)=>Object.hasOwn(kinds,name);
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const icon=(kind)=>`<span class="chip" aria-hidden="true" style="--sample:${kinds[kind].color}"></span>`;
const el=(type,attrs)=>{
  const node=document.createElementNS("http://www.w3.org/2000/svg",type);
  for(const [key,val] of Object.entries(attrs))node.setAttribute(key,String(val));
  return node;
};
export function validSection(layers){
 if(!Array.isArray(layers)||layers.length<2||layers.length>maxLayers||layers.at(-1)?.bottom!==depth)return false;
 const keys=new Set();let prev=0;
 for(const layer of layers){
  if(!layer||typeof layer.id!=="string"||!layer.id||keys.has(layer.id)||!isKind(layer.kind)||!Number.isInteger(layer.bottom)||layer.bottom-prev<minimum)return false;
  keys.add(layer.id);prev=layer.bottom;
 }
 return true;
}
export function moveBoundary(layers,index,value){
 const next=clone(layers);
 if(!Number.isInteger(index)||index<0||index>=next.length-1||!Number.isFinite(value))return next;
 const previous=index===0?0:next[index-1].bottom;
 next[index].bottom=clamp(Math.round(value),previous+minimum,next[index+1].bottom-minimum);
 return next;
}

export class StrataSection extends HTMLElement{
 #layers=clone(initial);#draft=null;#drag=null;#history=[];#seq=1;
 #plate;#rail;#slices;#rungs;#list;#panel;#out;#status;#undo;#parts=[];#guides=[];#rows=[];
 #reduce=matchMedia("(prefers-reduced-motion: reduce)");
 constructor(){
  super();
  const root=this.attachShadow({mode:"open"});
  root.innerHTML=`<style>
   :host{display:block;min-width:0;color:#f2e7d1;font:15px/1.45 system-ui,sans-serif}
   section{border:1px solid #88847a;border-radius:.9rem;overflow:hidden;background:linear-gradient(144deg,#433f42,#2d343a);box-shadow:0 1rem 2.35rem #302b2c29}
   .bay{position:relative;padding:.43rem .56rem 0;background:#2c2d32}.bay svg{display:block;width:100%;height:auto}
   .rail{position:absolute;top:16%;height:69%;left:79%;width:14%;cursor:ns-resize;touch-action:none;user-select:none}
   .handle .cap{transform-box:fill-box;transform-origin:center;transition:transform 175ms cubic-bezier(.2,1.2,.35,1)}
   .handle[data-active] .cap{transform:scale(1.18) rotate(-8deg)}
   .guide{opacity:.7;transition:opacity 140ms}.handle[data-active] .guide{opacity:1}
   .body{padding:.76rem clamp(.7rem,3.5vw,1.23rem) .95rem}
   .heading{display:flex;justify-content:space-between;align-items:baseline;gap:.3rem 1rem;flex-wrap:wrap}
   h2{font:600 1.27rem Georgia,serif;margin:0}.read{font:750 .75rem ui-monospace,monospace;color:#e5caa0}
   ol{list-style:none;margin:.68rem 0 .58rem;padding:0;display:grid;gap:.35rem}
   li{display:grid;align-items:end;gap:.44rem .65rem;grid-template-columns:minmax(6rem,1.25fr) minmax(5rem,.88fr) minmax(5rem,.92fr) auto;padding:.46rem .54rem;border:1px solid #777d78;border-radius:.43rem;background:#414648}
   .id{font-weight:760;align-self:center;min-width:0}.span{display:block;color:#e1cba8;font:650 .72rem ui-monospace,monospace;margin-top:.2rem}
   .chip{display:inline-block;margin-right:.3rem;width:.53rem;height:.55rem;background:var(--sample);border:1px solid #e3d0a8;border-radius:2px}
   label{min-width:0;font-size:.74rem;font-weight:720;display:block}
   :is(select,input,button){box-sizing:border-box;min-height:44px;min-width:0;padding:.31rem .52rem;background:#4b4b43;color:#f7e8c8;border:1px solid #a39779;border-radius:.37rem;font:inherit}
   :is(input,select){display:block;width:100%;margin-top:.14rem}
   :is(input,select,button):focus-visible{outline:2px solid #fff0bf;outline-offset:3px}
   .actions{display:flex;gap:.36rem;flex-wrap:wrap}button{font-size:.77rem;cursor:pointer;font-weight:710}
   button:disabled{opacity:.55;cursor:default}.note{margin:.5rem 0 0;color:#e3d4b6;font-size:.81rem}
   .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
   @media(max-width:660px){li{grid-template-columns:1fr 1fr;align-items:end}.id{grid-column:1/-1}.actions{grid-column:1/-1}}
   @media(prefers-reduced-motion:reduce){.handle .cap,.guide{transition:none}}
  </style><section><div class="bay"><svg viewBox="0 0 720 304" aria-hidden="true"><defs>
   <linearGradient id="iron" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#a29980"/><stop offset=".43" stop-color="#6c6b67"/><stop offset="1" stop-color="#484a4d"/></linearGradient>
   <linearGradient id="layer-glass" x1="0" y1="0" x2="1" y2=".6"><stop stop-color="#fff6d8" stop-opacity=".17"/><stop offset=".56" stop-color="#f4dfbc" stop-opacity=".07"/><stop offset="1" stop-color="#220e29" stop-opacity=".19"/></linearGradient>
   <pattern id="sand" width="15" height="8" patternUnits="userSpaceOnUse"><path d="M0 2Q6-1 15 2M0 6Q8 4 15 6" fill="none" stroke="#f9dca8" stroke-opacity=".42" stroke-width=".8"/></pattern>
   <pattern id="shale" width="12" height="6" patternUnits="userSpaceOnUse"><path d="M0 5L8 2M10 6l2-1" fill="none" stroke="#dedcc0" stroke-opacity=".5" stroke-width=".85"/></pattern>
   <pattern id="tuff" width="19" height="12" patternUnits="userSpaceOnUse"><path d="M4 3l2 2-2 2-2-2ZM13 7l2 2-2 2-2-2Z" fill="#e4c7ba" fill-opacity=".58"/></pattern>
   <pattern id="lime" width="21" height="12" patternUnits="userSpaceOnUse"><path d="M0 2H21M7 2V8M0 8H21M15 8v4" stroke="#eddeb1" stroke-opacity=".54" stroke-width=".75"/></pattern>
   <pattern id="gravel" width="19" height="10" patternUnits="userSpaceOnUse"><circle cx="4" cy="2" r="1.6" fill="#d5c6a7" fill-opacity=".64"/><circle cx="14" cy="7" r="1.8" fill="#e2d2b3" fill-opacity=".42"/></pattern>
   <clipPath id="core"><path d="M99 49H559L575 65V242L560 257H99Z"/></clipPath>
  </defs>
   <path d="M58 26H661L684 51V259L660 280H59L36 258V51Z" fill="#343237" stroke="#a69b86" stroke-width="1.3"/>
   <path d="M64 32H655L676 54V253L655 273H63L44 253V54Z" fill="url(#iron)" stroke="#bdb19a" stroke-opacity=".62"/>
   <g fill="#3d4146" stroke="#cbc2a9" stroke-opacity=".58" stroke-width=".65">${frame}</g>
   <path d="M95 45H563L580 63V244L561 261H95Z" fill="#35383d" stroke="#d4bea1" stroke-width="1.12"/>
   <g clip-path="url(#core)"><g class="slices"></g><path d="M99 49H559L575 65V242L560 257H99Z" fill="url(#layer-glass)" pointer-events="none"/>
   <path d="M104 71L170 50L145 255L113 255Z M524 51L550 51L501 257L478 257Z" fill="#ffecd0" opacity=".055"/></g>
   <path d="M99 49H559L575 65V242L560 257H99Z" fill="none" stroke="#f2d6b0" stroke-opacity=".66" stroke-width="1.07"/>
   <path d="M593 52H642V255H593Z" fill="#48474a" stroke="#d3c2a3" stroke-width="1.03"/>
   <path d="M609 55V252M622 55V252" stroke="#ae9f87" stroke-opacity=".51" stroke-width="1.1"/>
   <g fill="#f3dfbd" stroke="#e0cbac" stroke-width=".55" font-family="monospace" font-size="9">${labels}</g>
   <g class="rungs"></g>
   <g fill="#393d43" stroke="#c9bb9d"><circle cx="58" cy="54" r="3.4"/><circle cx="662" cy="54" r="3.4"/><circle cx="58" cy="251" r="3.4"/><circle cx="662" cy="251" r="3.4"/></g>
   <text x="360" y="294" text-anchor="middle" fill="#e4ccb0" font-family="monospace" font-size="8.7" letter-spacing="1.75">CORE LOUVER / 100-METER ILLUSTRATIVE SECTION</text>
  </svg><div class="rail" aria-hidden="true"></div></div><div class="body">
  <div class="heading"><h2>Strata Section</h2><output class="read" aria-hidden="true"></output></div>
  <ol role="list"></ol>
  <button type="button" class="undo">Undo last edit</button><p class="note">Drag a latch in the right rail or edit a boundary directly. Each layer keeps at least five meters of thickness.</p>
  <span class="sr" role="status"></span>
  </div></section>`;
  this.#panel=root.querySelector("section");this.#plate=root.querySelector("svg");this.#rail=root.querySelector(".rail");
  this.#slices=root.querySelector(".slices");this.#rungs=root.querySelector(".rungs");this.#list=root.querySelector("ol");
  this.#out=root.querySelector(".read");this.#status=root.querySelector("[role=status]");this.#undo=root.querySelector(".undo");
  this.#rail.addEventListener("pointerdown",e=>this.#start(e));
  this.#rail.addEventListener("pointermove",e=>this.#move(e));
  this.#rail.addEventListener("pointerup",e=>this.#finish(e,false));
  this.#rail.addEventListener("pointercancel",e=>this.#finish(e,true));
  this.#rail.addEventListener("lostpointercapture",e=>this.#finish(e,true));
  this.#list.addEventListener("change",e=>this.#native(e));
  this.#list.addEventListener("click",e=>{
   const button=e.target.closest("button");if(!button||button.disabled)return;
   const i=+button.dataset.index;if(button.dataset.action==="split")this.#split(i);else if(button.dataset.action==="merge")this.#merge(i);
  });
  this.#undo.addEventListener("click",()=>{if(this.undo()){this.#status.textContent="Previous section restored.";this.#emit("feldspar-section");}});
  this.#build();this.#render();
 }
 disconnectedCallback(){if(this.#drag)this.#finish({pointerId:this.#drag.id},true);}
 get layers(){return clone(this.#layers);}
 set layers(raw){if(validSection(raw)){this.#clearDraft();this.#layers=clone(raw);this.#history=[];this.#build();this.#render();}}
 setBoundary(index,arrayDepth){
  const next=moveBoundary(this.#layers,index,arrayDepth);
  const changed=next.some((part,i)=>part.bottom!==this.#layers[i].bottom);
  if(changed){this.#clearDraft();this.#layers=next;this.#render();}
  return changed;
 }
 setMaterial(id,kind){
  const layer=this.#layers.find(v=>v.id===id);
  if(!layer||!isKind(kind)||layer.kind===kind)return false;
  this.#clearDraft();layer.kind=kind;this.#render();return true;
 }
 undo(){
  const last=this.#history.pop();if(!last)return false;
  this.#clearDraft();this.#layers=last;this.#build();this.#render();return true;
 }
 #clearDraft(){
  const token=this.#drag?.id;
  this.#drag=this.#draft=null;
  if(token!==undefined&&this.#rail.hasPointerCapture(token))this.#rail.releasePointerCapture(token);
 }
 #native(event){
  const input=event.target,i=+input.dataset.index,old=clone(this.#layers);
  const changed=input.tagName==="SELECT"?this.setMaterial(this.#layers[i].id,input.value):this.setBoundary(i,input.valueAsNumber);
  if(changed)this.#record(old,"Layer updated.");else this.#render();
 }
 #split(i){
  const before=clone(this.#layers),layer=this.#layers[i],start=i?this.#layers[i-1].bottom:0;
  if(!layer||this.#layers.length>=maxLayers||layer.bottom-start<2*minimum)return;
  let id;do{id="segment-"+this.#seq++;}while(this.#layers.some(part=>part.id===id));
  const original=layer.bottom;layer.bottom=Math.floor((start+original)/2);
  this.#layers.splice(i+1,0,{id,kind:layer.kind,bottom:original});
  this.#build();this.#render();this.#rows[i+1].select.focus();this.#record(before,"Layer split.");
 }
 #merge(i){
  if(this.#layers.length<=2||i>=this.#layers.length-1)return;
  const before=clone(this.#layers),[removed]=this.#layers.splice(i+1,1);
  this.#layers[i].bottom=removed.bottom;
  this.#build();this.#render();this.#rows[i].select.focus();this.#record(before,"Layers merged.");
 }
 #record(before,text){
  this.#history.push(before);if(this.#history.length>50)this.#history.shift();
  this.#undo.disabled=false;this.#status.textContent=text;this.#emit("feldspar-section");
 }
 #pos(e){
  const m=this.#plate.getScreenCTM();if(!m)return 0;
  const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse());
  return (p.y-49)/2.08;
 }
 #start(e){
  if(this.#drag||e.button!==0||!e.isPrimary)return;
  const offset=this.#pos(e);let index=0;
  for(let i=1;i<this.#layers.length-1;i++)if(Math.abs(this.#layers[i].bottom-offset)<Math.abs(this.#layers[index].bottom-offset))index=i;
  this.#drag={id:e.pointerId,index,before:clone(this.#layers)};
  this.#draft=clone(this.#layers);this.#render();this.#rail.setPointerCapture(e.pointerId);e.preventDefault();
 }
 #move(e){
  if(e.pointerId!==this.#drag?.id)return;
  const next=moveBoundary(this.#drag.before,this.#drag.index,this.#pos(e));
  if(next[this.#drag.index].bottom===this.#draft[this.#drag.index].bottom)return;
  this.#draft=next;this.#render();this.#emit("feldspar-preview",next);
 }
 #finish(e,cancel){
  if(e.pointerId!==this.#drag?.id)return;
  if(!cancel)this.#move(e);
  const {index,before}=this.#drag,moved=this.#draft[index].bottom!==before[index].bottom;
  this.#drag=null;
  if(!cancel&&moved)this.#layers=this.#draft;
  this.#draft=null;this.#render();
  if(moved){
   if(cancel)this.#emit("feldspar-cancel");
   else{
    if(!this.#reduce.matches){
     const flash=this.#guides[index].flash;
     flash.getAnimations().forEach(a=>a.cancel());flash.animate([{opacity:.85},{opacity:0}],{duration:310,easing:"ease-out"});
    }
    this.#record(before,`Boundary now ${this.#layers[index].bottom} meters.`);
   }
  }
 }
 #emit(type,list=this.#layers){this.dispatchEvent(new CustomEvent(type,{detail:{layers:clone(list),depth},bubbles:true,composed:true}));}
 #build(){
  this.#slices.replaceChildren();this.#rungs.replaceChildren();this.#list.replaceChildren();this.#parts=[];this.#guides=[];this.#rows=[];
  for(let i=0;i<this.#layers.length;i++){
   const top=el("rect",{x:99,width:476}),texture=el("rect",{x:99,width:476});
   this.#slices.append(top,texture);this.#parts.push([top,texture]);
   const li=document.createElement("li"),label=document.createElement("div"),material=document.createElement("label"),select=document.createElement("select"),boundary=document.createElement("label"),box=document.createElement("input"),buttons=document.createElement("div");
   label.className="id";material.append(document.createTextNode("Material"));select.dataset.index=i;
   for(const [key,kind] of Object.entries(kinds)){
    const option=document.createElement("option");option.value=key;option.textContent=kind.label;select.append(option);
   }
   select.setAttribute("aria-label",`Layer ${i+1} material`);material.append(select);
   boundary.append(document.createTextNode("Boundary (m)"));box.type="number";box.step="1";box.dataset.index=i;box.setAttribute("aria-label",`Layer ${i+1} boundary in meters`);boundary.append(box);
   buttons.className="actions";const actions={};
   for(const [action,name] of [["split","Split"],["merge","Merge below"]]){
    const button=document.createElement("button");button.type="button";button.textContent=name;button.dataset.action=action;button.dataset.index=i;button.setAttribute("aria-label",`${name} layer ${i+1}`);buttons.append(button);actions[action]=button;
   }
   li.append(label,material,boundary,buttons);this.#list.append(li);this.#rows.push({label,material,select,boundary,box,actions});
   if(i<this.#layers.length-1){
    const group=el("g",{class:"handle"}),line=el("path",{class:"guide",d:"M95 0H640",stroke:"#f0dab3","stroke-dasharray":"2 4"}),cap=el("g",{class:"cap"}),flash=el("path",{d:"M96 0H638",stroke:"#ffe7bb","stroke-width":3,opacity:0});
    cap.append(el("path",{d:"M604-9H631L636-5V6L631 10H604L600 5V-5Z",fill:"#817461",stroke:"#f6d9aa","stroke-width":"1.15"}),
      el("path",{d:"M610-5V5M614-5V5M618-5V5",stroke:"#ead3a8","stroke-width":1.05}));
    group.append(line,flash,cap);this.#rungs.append(group);this.#guides.push({group,flash});
   }
  }
 }
 #render(){
  const data=this.#draft??this.#layers;
  this.#out.value=`${data.length} LAYERS · 100 m CORE`;this.#undo.disabled=this.#history.length===0;
  data.forEach((part,i)=>{
   const start=i?data[i-1].bottom:0,finish=part.bottom,material=kinds[part.kind],row=this.#rows[i];
   this.#parts[i].forEach((rect,j)=>{
    rect.setAttribute("y",y(start));rect.setAttribute("height",y(finish)-y(start)+.25);
    rect.setAttribute("fill",j?`url(#${material.pattern})`:material.color);
   });
   row.label.innerHTML=icon(part.kind)+`Layer ${i+1}<span class="span">${start}–${finish} m · ${finish-start} m thick</span>`;
   row.select.value=part.kind;row.box.min=start+minimum;row.box.max=i<data.length-1?data[i+1].bottom-minimum:depth;
   row.box.value=finish;row.box.disabled=i===data.length-1;
   row.actions.split.disabled=data.length>=maxLayers||finish-start<2*minimum;
   row.actions.merge.disabled=i===data.length-1||data.length<=2;
   if(this.#guides[i]){
    const {group}=this.#guides[i];group.setAttribute("transform",`translate(0 ${y(finish)})`);group.toggleAttribute("data-active",this.#drag?.index===i);
   }
  });
 }
}
if(!customElements.get(tag))customElements.define(tag,StrataSection);
