import {test} from "node:test";
import assert from "node:assert/strict";
globalThis.HTMLElement=class {};
globalThis.customElements={get:()=>undefined,define:()=>{}};
const {validSection,moveBoundary}=await import("../strata-section/strata-section.js");
const first=[
 {id:"p",kind:"shale",bottom:23},{id:"q",kind:"volcanic",bottom:51},
 {id:"r",kind:"sandstone",bottom:78},{id:"s",kind:"gravel",bottom:100}
];
test("valid sections are contiguous, sufficiently thick, categorical, and close at 100 m",()=>{
 assert.equal(validSection(first),true);
 assert.equal(validSection([{...first[0],bottom:3},...first.slice(1)]),false);
 assert.equal(validSection([...first.slice(0,3),{...first[3],bottom:101}]),false);
 assert.equal(validSection([first[0],{...first[1],id:first[0].id},...first.slice(2)]),false);
 assert.equal(validSection([first[0],{...first[1],kind:"made-up"},...first.slice(2)]),false);
});
test("every dragged interior boundary preserves order, minimum thickness, and independent neighbors",()=>{
 for(let boundary=0;boundary<3;boundary++){
  for(let expected=-30;expected<125;expected++){
   const next=moveBoundary(first,boundary,expected);
   assert.equal(validSection(next),true);
   assert.ok(next.every((item,i)=>i===boundary||item.bottom===first[i].bottom));
  }
 }
 assert.deepEqual(moveBoundary(first,3,48),first);
});
