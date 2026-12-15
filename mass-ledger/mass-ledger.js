const tag="feldspar-mass-ledger";
const sample={tare:12.5,wetGross:63.15,dryGross:54.33};
const keys=["tare","wetGross","dryGross"];
const frame=Array.from({length:14},(_,i)=>`<path d="M${110+i*37} 39h16l5 6h-20Z"/>`).join("");
const marks=Array.from({length:8},(_,i)=>`<path d="M35 ${-31+i*11}h${i%2===0?11:6}" opacity="${i%2===0?.77:.38}"/>`).join("");
const vessels=[
 ["tare","CONTAINER",154,"#af8872"],["wetGross","WET SAMPLE",360,"#9aa5a5"],["dryGross","DRY SAMPLE",567,"#c7a582"]
];
const figure=([name,label,x,tint])=>`<g transform="translate(${x} 104)"><path d="M-61-42H61L55 46L47 54H-48L-55 47Z" fill="#4d4c54" stroke="#b4a69a" stroke-width="1.15"/>
 <path d="M-54-34H54L47 42L43 48H-43L-48 42Z" fill="#454650" stroke="#d2baaa" stroke-opacity=".76"/>
 <g><clipPath id="clip-${name}"><path d="M-53-33H53L46 43L42 47H-42L-47 43Z"/></clipPath>
  <g clip-path="url(#clip-${name})"><g class="fill ${name}">
   <path d="M-54 0Q-26 -5 0 0Q25 6 54 0V100H-54Z" fill="${tint}" fill-opacity=".81"/>
   <path d="M-51 0Q-26 -5 0 0Q25 6 54 0M-47 12Q-24 8 0 12Q24 16 52 12M-48 25Q-22 21 0 25Q22 28 51 25" fill="none" stroke="#fae1c7" stroke-opacity=".62" stroke-width="1.05"/>
  </g></g>
 </g><g stroke="#ece0ce" fill="none">${marks}</g><path d="M-53 -37H53M-37 37H32" stroke="#e3cdbf" stroke-opacity=".49"/>
 <text x="0" y="80" text-anchor="middle" font-family="monospace" font-size="10" letter-spacing="1.1" fill="#eed9c4">${label}</text></g>`;
const cents=n=>Math.round(n*100);
const normalized=n=>cents(Math.max(0,Math.min(99999.99,n)))/100;
export function massResult({tare,wetGross,dryGross}){
 const t=cents(tare),w=cents(wetGross)-t,d=cents(dryGross)-t;
 if(![t,w,d].every(Number.isFinite))return {status:"invalid-reading"};
 if(w<=0)return {status:"empty-wet-sample"};
 if(d<0)return {status:"below-tare"};
 if(d>w)return {status:"dry-over-wet"};
 return {status:"valid",netWet:w/100,netDry:d/100,loss:(w-d)/100,recovery:Math.round(d*1000/w)/10};
}
const reason={
 "invalid-reading":"Enter finite masses.", "empty-wet-sample":"Wet gross must exceed the container tare.",
 "below-tare":"Dry gross cannot be below the container tare.", "dry-over-wet":"Dry gross cannot exceed wet gross."
};
const fmt=n=>n.toFixed(2)+" g";
export class MassLedger extends HTMLElement{
 #values={...sample};#inputs;#panel;#fills;#netWet;#netDry;#loss;#recovery;#status;#stamp;
 #reduce=matchMedia("(prefers-reduced-motion: reduce)");
 constructor(){
  super();const root=this.attachShadow({mode:"open"});
  root.innerHTML=`<style>
   :host{display:block;min-width:0;color:#f2e8de;font:15px/1.45 system-ui,sans-serif}
   section{border:1px solid #93888a;border-radius:.91rem;background:linear-gradient(140deg,#514955,#3a4048);overflow:hidden;box-shadow:0 .9rem 2.3rem #3128332c}
   .art{background:#36343d;padding:.28rem .5rem 0}.art svg{display:block;width:100%;height:auto;max-height:248px;margin:auto}
   .fill{transform:translateY(var(--mass,48px));transition:transform 410ms cubic-bezier(.18,.7,.28,1)}
   .dryGross{transition-delay:85ms}[data-valid="false"] .fill{opacity:.24}
   .body{padding:.73rem clamp(.7rem,3vw,1.15rem) 1rem}h2{font:600 1.24rem Georgia,serif;margin:.05rem 0 .53rem}
   .controls,.readings{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,8.5rem),1fr));gap:.46rem .68rem}
   label{font-weight:740;font-size:.83rem}
   input{display:block;width:100%;box-sizing:border-box;min-height:44px;min-width:0;margin-top:.16rem;padding:.32rem .53rem;color:#fff1df;background:#575057;border:1px solid #ad9d9a;border-radius:.41rem;font:inherit}
   input:focus-visible{outline:2px solid #ffe6c8;outline-offset:3px}
   dl{margin:.74rem 0 .49rem;padding:.57rem 0;border-block:1px solid #877a84}
   dt{font-size:.73rem;color:#e5cfc3}dd{margin:.14rem 0 0;font:750 .88rem ui-monospace,monospace}
   output{font-size:.83rem;color:#edccaf}
   @media(prefers-reduced-motion:reduce){.fill{transition:none}}
  </style><section><div class="art"><svg viewBox="0 0 720 219" aria-hidden="true"><defs>
   <linearGradient id="rack" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#746b73"/><stop offset=".54" stop-color="#555360"/><stop offset="1" stop-color="#42434e"/></linearGradient>
   <linearGradient id="bezel" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ada09b"/><stop offset=".55" stop-color="#827785"/><stop offset="1" stop-color="#5c5360"/></linearGradient>
  </defs>
   <path d="M67 23H653L681 49V171L655 195H65L39 170V50Z" fill="#373640" stroke="#978b93" stroke-width="1.3"/>
   <path d="M71 30H649L673 52V168L651 188H71L47 167V53Z" fill="url(#rack)" stroke="#b6a4a2" stroke-opacity=".78"/>
   <g fill="#44434e" stroke="#c0adb3" stroke-opacity=".43">${frame}</g>
   <path d="M88 150H633L642 162V174H77V162Z" fill="url(#bezel)" stroke="#c7b3a7" stroke-width="1"/>
   <path d="M85 161H635" stroke="#f3d9c2" stroke-opacity=".44"/>
   ${vessels.map(figure).join("")}
   <g fill="#47404b" stroke="#d0bab0"><circle cx="63" cy="53" r="3.2"/><circle cx="657" cy="53" r="3.2"/><circle cx="63" cy="165" r="3.2"/><circle cx="657" cy="165" r="3.2"/></g>
   <circle class="stamp" cx="610" cy="149" r="12" fill="none" stroke="#ffe2bd" stroke-width="1.45" opacity="0"/>
   <text x="360" y="208" text-anchor="middle" font-size="8.8" font-family="monospace" fill="#e0c9bb" letter-spacing="1.65">WEIGHING RACK / TARE CORRECTION</text>
  </svg></div><div class="body"><h2>Mass Ledger</h2>
  <div class="controls"><label>Container tare (g)<input name="tare" type="number" step=".01" min="0" max="99999.99"></label>
  <label>Wet gross (g)<input name="wetGross" type="number" step=".01" min="0" max="99999.99"></label>
  <label>Dry gross (g)<input name="dryGross" type="number" step=".01" min="0" max="99999.99"></label></div>
  <dl class="readings"><div><dt>Net wet</dt><dd class="net-wet"></dd></div><div><dt>Net dry</dt><dd class="net-dry"></dd></div>
  <div><dt>Mass lost</dt><dd class="loss"></dd></div><div><dt>Dry recovery</dt><dd class="recovery"></dd></div></dl><output role="status"></output>
  </div></section>`;
  this.#panel=root.querySelector("section");this.#inputs=[...root.querySelectorAll("input")];
  this.#fills=Object.fromEntries(keys.map(k=>[k,root.querySelector(".fill."+k)]));
  this.#netWet=root.querySelector(".net-wet");this.#netDry=root.querySelector(".net-dry");this.#loss=root.querySelector(".loss");this.#recovery=root.querySelector(".recovery");this.#status=root.querySelector("output");this.#stamp=root.querySelector(".stamp");
  this.#inputs.forEach(input=>input.addEventListener("change",()=>{
   const n=input.valueAsNumber,old=this.#values[input.name];
   if(!Number.isFinite(n)){this.#render();return;}
   this.readings={...this.readings,[input.name]:n};
   if(this.#values[input.name]===old)return;
   if(!this.#reduce.matches&&this.result.status==="valid"){
    this.#stamp.getAnimations().forEach(a=>a.cancel());this.#stamp.animate([{opacity:.64,r:"8px"},{opacity:0,r:"18px"}],{duration:315,delay:130,easing:"ease-out"});
   }
   this.dispatchEvent(new CustomEvent("feldspar-mass",{detail:{readings:this.readings,result:this.result},bubbles:true,composed:true}));
  }));
  this.#render();
 }
 get readings(){return {...this.#values};}
 set readings(value){
  if(!value||!keys.every(k=>Number.isFinite(value[k])))return;
  this.#values=Object.fromEntries(keys.map(k=>[k,normalized(value[k])]));this.#render();
 }
 get result(){return massResult(this.#values);}
 #render(){
  const result=this.result,valid=result.status==="valid",scale=Math.max(1,...Object.values(this.#values))*1.06;
  this.#panel.dataset.valid=String(valid);
  for(const key of keys)this.#fills[key].style.setProperty("--mass",(46-this.#values[key]*75/scale)+"px");
  this.#netWet.textContent=valid?fmt(result.netWet):"—";this.#netDry.textContent=valid?fmt(result.netDry):"—";
  this.#loss.textContent=valid?fmt(result.loss):"—";this.#recovery.textContent=valid?result.recovery.toFixed(1)+"%":"—";
  this.#status.value=valid?"All masses use the same container tare.":reason[result.status];
  this.#inputs.forEach(input=>{input.value=String(this.#values[input.name]);});
 }
}
if(!customElements.get(tag))customElements.define(tag,MassLedger);
