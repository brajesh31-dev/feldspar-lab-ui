const tag="feldspar-sample-catalogue";
const groups={
 quartz:{color:"#cab8ac",shade:"#8e8290",shape:"M25 43L20 24L44 9L64 18L70 37L51 56Z",line:"M20 24L46 28L64 18M46 28L51 56M46 28L36 39"},
 feldspar:{color:"#c99380",shade:"#94758b",shape:"M20 46L26 20L49 13L69 27L65 49L39 57Z",line:"M26 20L43 35L69 27M43 35L39 57M43 35L65 49"},
 mica:{color:"#999cb0",shade:"#6c6f84",shape:"M20 38L25 23L54 13L70 22L65 45L45 56Z",line:"M23 31L67 23M22 37L66 31M28 46L64 37M38 52L65 43"},
 calcite:{color:"#c6ac7a",shade:"#94785f",shape:"M23 49L17 31L38 10L65 18L71 38L53 54Z",line:"M17 31L44 28L65 18M44 28L53 54M44 28L31 44"}
};
const defaults=[
 {id:"C-07",label:"Rose vein",material:"feldspar",note:"Rounded edge · upper tray"},
 {id:"C-11",label:"Cloud pocket",material:"quartz",note:"Clear facets · upper tray"},
 {id:"K-03",label:"Graphite leaf",material:"mica",note:"Layered flakes · tray B"},
 {id:"L-12",label:"Amber shelf",material:"calcite",note:"Pale band · tray B"},
 {id:"L-29",label:"Dust prism",material:"quartz",note:"Milky core · tray C"},
 {id:"M-08",label:"Slate bloom",material:"mica",note:"Dark sheen · tray C"}
];
const pretty=s=>s.charAt(0).toUpperCase()+s.slice(1);
const copy=v=>({...v});
const plate=k=>{
 const put=groups[k];
 return `<svg viewBox="0 0 90 68" aria-hidden="true"><path d="M10 4H80L86 11V57L79 64H11L4 57V11Z" fill="#474653" stroke="#a69c95"/>
  <path d="M13 8H77L82 13V54L77 59H13L8 54V14Z" fill="#585662" stroke="#c1afa0" stroke-opacity=".48"/>
  <path d="M12 18h11M12 26h7M68 47h11M70 53h8" stroke="#c6b5a4" stroke-opacity=".5"/>
  <ellipse cx="47" cy="50" rx="25" ry="8" fill="#252332" opacity=".57"/>
  <g class="mineral"><path d="${put.shape}" fill="${put.color}" stroke="#dfcfbb" stroke-width="1.2"/><path d="${put.line}" fill="none" stroke="${put.shade}" stroke-width="1.35"/></g>
  </svg>`;
};
export class SampleCatalogue extends HTMLElement{
 #sources=defaults.map(copy);#query="";#material="";#selection=defaults[0].id;
 #filter;#family;#cards;#preview;#heading;#note;#count;
 constructor(){
  super();const root=this.attachShadow({mode:"open"});
  root.innerHTML=`<style>
    :host{display:block;min-width:0;color:#f0e8d5;font:15px/1.45 system-ui,sans-serif}
    section{border:1px solid #8d8390;border-radius:.92rem;background:linear-gradient(138deg,#4c4654,#343944);overflow:hidden;box-shadow:0 .9rem 2.1rem #2e293329}
    .filters{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:.45rem .7rem;padding:.75rem clamp(.7rem,3vw,1.15rem) .7rem;border-bottom:1px solid #7f7381;background:#4a4552}
    label{font-size:.82rem;font-weight:740;min-width:0}
    :is(input,select,button){box-sizing:border-box;min-height:44px;color:#f9ebd1;background:#56515b;border:1px solid #a496a3;border-radius:.4rem;padding:.33rem .57rem;font:inherit}
    :is(input,select){display:block;width:100%;min-width:0;margin-top:.15rem}input::placeholder{color:#d9cbbf;opacity:1}
    :is(input,select,button):focus-visible{outline:2px solid #fff0c1;outline-offset:3px}
    .content{padding:.72rem clamp(.7rem,3vw,1.15rem) .92rem}
    .board{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,8rem),1fr));gap:.48rem;margin:.58rem 0 .66rem}
    .card{display:flex;flex-direction:column;align-items:flex-start;gap:.17rem .4rem;text-align:left;font-size:.82rem;cursor:pointer;min-width:0}
    .card svg{width:100%;height:57px;display:block;margin-bottom:.18rem}
    .card small{color:#d9c6b9}.card strong{overflow-wrap:anywhere}
    .card[aria-pressed=true]{border-color:#eccf9f;background:#65616a}
    .mineral{transform-box:fill-box;transform-origin:center;transition:transform 210ms cubic-bezier(.22,1.16,.3,1)}
    [aria-pressed=true] .mineral{transform:translateY(-4px) rotate(-7deg)}
    .detail{border:1px dashed #a7939a;padding:.52rem .63rem;display:flex;gap:.5rem .75rem;align-items:center;min-height:4.15rem}
    .detail svg{display:block;width:auto;height:51px}.detail strong{font-family:Georgia,serif;font-size:1.04rem}
    .detail p{font-size:.8rem;color:#e1cfc2;margin:0}
    output{font:700 .74rem ui-monospace,monospace;color:#ebd0a0}
    @media(prefers-reduced-motion:reduce){.mineral{transition:none}}
  </style><section><div class="filters">
   <label>Find a sample<input type="search" placeholder="ID, name, or note"></label>
   <label>Material<select><option value="">All materials</option></select></label>
  </div><div class="content"><output class="matches" role="status"></output>
  <div class="board"></div><div class="detail" aria-live="polite"><div class="preview"></div><div><strong class="selected"></strong><p class="note"></p></div></div></div></section>`;
  this.#filter=root.querySelector("input");this.#family=root.querySelector("select");this.#cards=root.querySelector(".board");
  this.#preview=root.querySelector(".preview");this.#heading=root.querySelector(".selected");this.#note=root.querySelector(".note");this.#count=root.querySelector("output");
  this.#family.append(...Object.keys(groups).map(k=>{const opt=document.createElement("option");opt.value=k;opt.textContent=pretty(k);return opt;}));
  this.#filter.addEventListener("input",()=>{this.query=this.#filter.value;this.#emitFilters();});
  this.#family.addEventListener("change",()=>{this.material=this.#family.value;this.#emitFilters();});
  this.#cards.addEventListener("click",event=>{
   const button=event.target.closest("button");
   if(!button||button.dataset.id===this.selectedId)return;
   this.selectedId=button.dataset.id;
   this.dispatchEvent(new CustomEvent("feldspar-sample",{detail:this.selected,bubbles:true,composed:true}));
  });
  this.#render();
 }
 get samples(){return this.#sources.map(copy);}
 set samples(raw){
  if(!Array.isArray(raw))return;
  const keys=new Set(),records=[];
  for(const sample of raw){
   if(!sample||typeof sample.id!=="string"||!sample.id||typeof sample.label!=="string"||!sample.label||keys.has(sample.id)||!Object.hasOwn(groups,sample.material))continue;
   keys.add(sample.id);records.push({id:sample.id,label:sample.label,material:sample.material,note:String(sample.note??"")});
   if(records.length===24)break;
  }
  this.#sources=records;
  if(!keys.has(this.selectedId))this.#selection=records[0]?.id??"";
  this.#render();
 }
 get query(){return this.#query;}
 set query(value){this.#query=String(value??"");if(this.#filter.value!==this.query)this.#filter.value=this.query;this.#render();}
 get material(){return this.#material;}
 set material(value){if(value===""||Object.hasOwn(groups,value)){this.#material=value;this.#family.value=value;this.#render();}}
 get selectedId(){return this.#selection;}
 set selectedId(value){if(this.#sources.some(s=>s.id===value)){this.#selection=value;this.#syncSelection();}}
 get selected(){const record=this.#sources.find(s=>s.id===this.selectedId);return record?copy(record):null;}
 get results(){
  const query=this.query.trim().toLowerCase();
  return this.#sources.filter(s=>(!this.material||s.material===this.material)&&(!query||`${s.id} ${s.label} ${s.note}`.toLowerCase().includes(query))).map(copy);
 }
 #emitFilters(){this.dispatchEvent(new CustomEvent("feldspar-filter",{detail:{query:this.query,material:this.material,visible:this.results.map(s=>s.id)},bubbles:true,composed:true}));}
 #render(){
  const matches=this.results;
  this.#count.value=`${matches.length} / ${this.#sources.length} SAMPLES`;
  this.#cards.replaceChildren(...matches.map(s=>{
   const button=document.createElement("button"),name=document.createElement("strong"),id=document.createElement("small"),tray=document.createElement("div");
   button.className="card";button.dataset.id=s.id;button.type="button";name.textContent=s.label;id.textContent=s.id+" · "+pretty(s.material);
   tray.innerHTML=plate(s.material);tray.style.width="100%";button.append(tray,name,id);return button;
  }));
  if(!matches.length){const blank=document.createElement("p");blank.textContent="No samples match the filter.";this.#cards.append(blank);}
  this.#syncSelection();
 }
 #syncSelection(){
  this.#cards.querySelectorAll("button").forEach(button=>button.setAttribute("aria-pressed",String(button.dataset.id===this.selectedId)));
  const selected=this.selected;
  this.#preview.innerHTML=selected?plate(selected.material):"";
  this.#heading.textContent=selected?selected.id+" · "+selected.label:"No sample chosen";
  this.#note.textContent=selected?`${selected.note||pretty(selected.material)}${this.results.some(s=>s.id===selected.id)?"":" · Outside the current filter"}`:"";
 }
}
if(!customElements.get(tag))customElements.define(tag,SampleCatalogue);
