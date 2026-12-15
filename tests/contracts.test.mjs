import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const root=new URL('../',import.meta.url);
const read=f=>readFile(new URL(f,root),'utf8');
const instruments=['strata-section','sample-catalogue','mass-ledger'];
test('gallery and every isolated page contain accessible local instruments',async()=>{
 const gallery=await read('index.html');
 for(const slug of instruments){
   const demo=await read(slug+'/index.html');
   assert(gallery.includes('<feldspar-'+slug));
   assert(demo.includes('<feldspar-'+slug));
   assert(demo.includes('./'+slug+'.js'));
   assert.doesNotMatch(demo,/<(?:script|link)[^>]+(?:src|href)="https?:/i);
 }
});
test('packages ship supported standalone module and MIT source',async()=>{
 const main=JSON.parse(await read('package.json'));
 assert(main.files.includes(main.exports['.'].slice(2)));
 for(const slug of instruments){
  const pkg=JSON.parse(await read(slug+'/package.json'));
  assert.equal(pkg.dependencies,undefined);
  assert(pkg.files.includes(pkg.exports['.'].slice(2)));
  assert.equal(await read(slug+'/LICENSE'),await read('LICENSE'));
  assert.equal(main.exports['./'+slug],'./'+slug+'/'+slug+'.js');
 }
});
