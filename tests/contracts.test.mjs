import {test} from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
const root=new URL("../",import.meta.url);
const read=f=>readFile(new URL(f,root),"utf8");
test("actual gallery and isolated entry share a contained browser module",async()=>{
 const [gallery,demo]=await Promise.all(["index.html","strata-section/index.html"].map(read));
 assert.match(gallery,/\.\/strata-section\/strata-section\.js/);
 assert.match(demo,/\.\/strata-section\.js/);
 for(const page of [gallery,demo]){
  assert.match(page,/<feldspar-strata-section\b/);
  assert.doesNotMatch(page,/<(?:script|link)[^>]+(?:src|href)="https?:/i);
 }
});
test("each package entry is local, shipped and dependency-free",async()=>{
 for(const dir of ["","strata-section/"]){
  const pkg=JSON.parse(await read(dir+"package.json"));
  assert.equal(pkg.dependencies,undefined);
  assert.ok(pkg.files.includes(pkg.exports["."].slice(2)));
  assert.match(await read(dir+pkg.exports["."]),/export class StrataSection/);
  assert.equal(await read(dir+"LICENSE"),await read("LICENSE"));
 }
});
