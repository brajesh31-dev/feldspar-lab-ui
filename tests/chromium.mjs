import {spawn} from 'node:child_process';
import {createServer} from 'node:http';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve,sep} from 'node:path';
import assert from 'node:assert/strict';

const root=resolve(process.env.SITE_ROOT||'.');
const browser=process.env.CHROME_PATH||process.env.CHROMIUM_BIN||'chromium';
const profile=await mkdtemp(join(tmpdir(),'feldspar-browser-'));
const delay=ms=>new Promise(r=>setTimeout(r,ms));
const server=createServer(async(req,res)=>{
  try{
    const pathname=new URL(req.url,'http://localhost').pathname;
    const file=resolve(root,'.'+pathname+(pathname.endsWith('/')?'index.html':''));
    if(!file.startsWith(root+sep))return res.writeHead(403).end();
    const types={html:'text/html',js:'text/javascript',css:'text/css',svg:'image/svg+xml'};
    const bytes=await readFile(file);
    res.writeHead(200,{'Content-Type':types[file.split('.').at(-1)]||'text/plain'}).end(bytes);
  }catch{if(!res.headersSent)res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const chrome=spawn(browser,['--no-sandbox','--headless','--disable-gpu','--disable-dev-shm-usage','--no-first-run','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:['ignore','ignore','pipe']});
let stderr='',launchError,ws;
chrome.stderr.on('data',data=>{stderr=(stderr+data).slice(-4000);});
chrome.on('error',error=>{launchError=error;});
try{
  let port;
  for(let i=0;i<300 && !port;i++){
    if(launchError)throw launchError;
    if(chrome.exitCode!==null)throw Error('Chromium exited: '+stderr);
    await delay(100);
    port=(await readFile(join(profile,'DevToolsActivePort'),'utf8').catch(()=>'' )).split('\n')[0];
  }
  assert(port,'Chromium did not start: '+stderr);
  const [tab]=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();
  ws=new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((ok,fail)=>{ws.addEventListener('open',ok,{once:true});ws.addEventListener('error',fail,{once:true});});
  let id=0;const queue=new Map(),exceptions=[];
  ws.addEventListener('message',event=>{
    const data=JSON.parse(event.data),slot=queue.get(data.id);
    if(data.method==='Runtime.exceptionThrown')exceptions.push(data.params.exceptionDetails.text);
    if(!slot)return;
    queue.delete(data.id);
    if(data.error)slot.reject(new Error(data.error.message));else slot.resolve(data.result);
  });
  const cdp=(method,params={})=>new Promise((resolve,reject)=>{
    queue.set(++id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));
  });
  const run=async expression=>{
    const r=await cdp('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});
    if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);
    return r.result.value;
  };
  let epoch=0;
  const open=async path=>{
    const seq='?probe='+ ++epoch;
    await cdp('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+path+seq});
    for(let i=0;i<100;i++){
      await delay(40);
      if(await run('location.pathname==='+JSON.stringify(path)+'&&location.search==='+JSON.stringify(seq)+'&&document.readyState==="complete"'))return;
    }
    throw Error('Page never loaded: '+path);
  };
  await cdp('Runtime.enable');
  await cdp('Emulation.setDeviceMetricsOverride',{width:1050,height:890,deviceScaleFactor:1,mobile:false});
  await open('/');
  assert.equal(await run("!!document.querySelector('feldspar-strata-section')?.shadowRoot"),true);
  await open('/strata-section/');
  await cdp('Page.bringToFront');await cdp('Emulation.setFocusEmulationEnabled',{enabled:true});
  const setup=`window.section=document.querySelector('feldspar-strata-section');window.root=section.shadowRoot;
    window.plate=root.querySelector('svg');window.rail=root.querySelector('.rail');window.boundary=root.querySelector('ol input');window.material=root.querySelector('ol select');
    window.bottoms=()=>section.layers.map(l=>l.bottom);
    window.visible=()=>[...root.querySelectorAll('ol input')].map(n=>+n.value);
    window.events=[];for(const type of ['feldspar-preview','feldspar-section','feldspar-cancel'])
      section.addEventListener(type,e=>events.push([type,e.detail.layers.map(l=>l.bottom),e.detail.depth,e.bubbles,e.composed]));
    window.pos=d=>{const q=new DOMPoint(618,49+d*2.08).matrixTransform(plate.getScreenCTM());return [q.x,q.y];};
    window.scrollRail=()=>rail.scrollIntoView({block:'center'});
    window.traffic=[];
    for(const t of ['pointerdown','gotpointercapture','lostpointercapture','pointermove','pointerup','pointercancel'])
      document.addEventListener(t,e=>traffic.push([t,e.pointerId,e.buttons,e.clientX,e.clientY,rail.hasPointerCapture(e.pointerId)]),true);
  `;
  await run(setup);assert.deepEqual(await run('bottoms()'),[23,51,78,100]);
  const key=async(key,code,id)=>{
    for(const type of ['rawKeyDown','keyUp'])await cdp('Input.dispatchKeyEvent',{type,key,code,windowsVirtualKeyCode:id});
  };
  await run('boundary.focus()');await key('ArrowUp','ArrowUp',38);await key('Tab','Tab',9);
  assert.deepEqual(await run('bottoms()'),[24,51,78,100]);
  assert.deepEqual(await run('events'),[['feldspar-section',[24,51,78,100],100,true,true]]);
  await run('material.focus()');await key('End','End',35);await key('Enter','Enter',13);
  assert.equal(await run('section.layers[0].kind'),'gravel');
  await run('root.querySelector("[data-action=split]").focus()');await key(' ','Space',32);
  assert.deepEqual(await run('bottoms()'),[12,24,51,78,100]);
  assert.equal(await run('root.activeElement.getAttribute("aria-label")'),'Layer 2 material');
  await run('root.querySelector("[data-action=merge]").focus()');await key(' ','Space',32);
  assert.deepEqual(await run('bottoms()'),[24,51,78,100]);
  await run('root.querySelector(".undo").focus()');await key(' ','Space',32);
  assert.deepEqual(await run('bottoms()'),[12,24,51,78,100]);
  assert.equal(await run('(window.bad=section.layers,bad[0].bottom=3,section.layers=bad,section.layers[0].bottom)'),12);
  await open('/strata-section/');await run(setup);await run('scrollRail()');
  await run('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))');
  const mouse=async(type,[x,y],buttons)=>cdp('Input.dispatchMouseEvent',{type,x,y,button:buttons||type==='mouseReleased'?'left':'none',buttons,clickCount:1});
  await mouse('mouseMoved',await run('pos(51)'),0);
  await mouse('mousePressed',await run('pos(51)'),1);
  assert.equal(await run('root.querySelectorAll(".handle[data-active]").length'),1);
  // CDP can acknowledge a move before the compositor processes a newly scrolled
  // SVG layer. Drive the same real pointer position until the draft is drawn.
  for(let frame=0;frame<12;frame++){
    await mouse('mouseMoved',await run('pos(63)'),1);
    await run('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))');
    if((await run('visible()'))[1]===63)break;
  }
  assert.deepEqual(await run('visible()'),[23,63,78,100],JSON.stringify(await run('traffic')));
  assert.deepEqual(await run('bottoms()'),[23,51,78,100]);
  await mouse('mouseReleased',await run('pos(63)'),0);
  assert.deepEqual(await run('bottoms()'),[23,63,78,100]);
  assert.deepEqual(await run('events'),[['feldspar-preview',[23,63,78,100],100,true,true],['feldspar-section',[23,63,78,100],100,true,true]]);
  assert.equal(await run('root.querySelectorAll(".handle")[1].querySelector("path[opacity]").getAnimations().length'),1);

  await cdp('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2,mobile:true});
  await cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  await cdp('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
  await open('/strata-section/');await run(setup);await run('scrollRail()');
  await run('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))');
  const touch=async(type,d)=>{
    const [x,y]=d===undefined?[]:await run('pos('+d+')');
    await cdp('Input.dispatchTouchEvent',{type,touchPoints:d===undefined?[]:[{x,y,id:0}]});
  };
  await touch('touchStart',51);
  for(let frame=0;frame<12;frame++){
    await touch('touchMove',66);
    await run('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))');
    if((await run('visible()'))[1]===66)break;
  }
  assert.deepEqual(await run('visible()'),[23,66,78,100]);assert.deepEqual(await run('bottoms()'),[23,51,78,100]);
  await touch('touchCancel');
  assert.deepEqual(await run('visible()'),[23,51,78,100]);
  assert.deepEqual(await run('events'),[['feldspar-preview',[23,66,78,100],100,true,true],['feldspar-cancel',[23,51,78,100],100,true,true]]);
  await run('events.length=0');await touch('touchStart',51);await touch('touchMove',59);await touch('touchEnd');
  assert.deepEqual(await run('bottoms()'),[23,59,78,100]);
  assert.deepEqual(await run('events'),[['feldspar-preview',[23,59,78,100],100,true,true],['feldspar-section',[23,59,78,100],100,true,true]]);
  assert.equal(await run('root.getAnimations().length'),0);
  assert.equal(await run('document.documentElement.scrollWidth<=innerWidth'),true);
  await open('/sample-catalogue/');
  await run("window.cat=document.querySelector('feldspar-sample-catalogue');window.cRoot=cat.shadowRoot;cRoot.querySelector('[data-id=K-03]').focus()");
  await key(' ','Space',32);assert.equal(await run('cat.selectedId'),'K-03');
  await run("cRoot.querySelector('input').focus()");
  await cdp('Input.insertText',{text:'cloud'});
  assert.deepEqual(await run('cat.results.map(r=>r.id)'),['C-11']);
  assert.equal(await run('cat.selectedId'),'K-03');
  assert.match(await run("cRoot.querySelector('.note').textContent"),/Outside the current filter/);
  assert.equal(await run("document.documentElement.scrollWidth<=innerWidth"),true);

  await open('/mass-ledger/');
  let reading = await run("window.ledger=document.querySelector('feldspar-mass-ledger');window.lRoot=ledger.shadowRoot;ledger.result");
  assert.deepEqual(reading,{status:'valid',netWet:50.65,netDry:41.83,loss:8.82,recovery:82.6});
  await run("window.dry=lRoot.querySelector('[name=dryGross]');dry.focus();dry.select()");
  await cdp('Input.insertText',{text:'90'});
  await key('Tab','Tab',9);
  assert.equal(await run('ledger.result.status'),'dry-over-wet');
  assert.match(await run("lRoot.querySelector('output').textContent"),/cannot exceed/);
  assert.equal(await run('lRoot.getAnimations().length'),0);
  await open('/examples/field-log/');
  assert.equal(await run("document.querySelector('#log').textContent"),'No committed changes yet.');
  await run(setup);
  await run('scrollRail()');
  await run('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))');
  await touch('touchStart',51);await touch('touchMove',59);
  assert.equal(await run("document.querySelector('#log').textContent"),'No committed changes yet.');
  await touch('touchEnd');
  assert.equal(await run("document.querySelector('#log').textContent"),'Section bottoms: 23, 59, 78, 100 m.');
  await run("document.querySelector('feldspar-sample-catalogue').shadowRoot.querySelector('[data-id=K-03]').focus()");
  await key(' ','Space',32);
  assert.equal(await run("document.querySelector('#log').textContent"),'Selected specimen: K-03.');
  await run("document.querySelector('#clear').click()");
  assert.equal(await run("document.querySelector('#log').textContent"),'No committed changes yet.');
  assert.deepEqual(exceptions,[]);
  if(process.env.SCREENSHOT){
    const {data}=await cdp('Page.captureScreenshot',{format:'png'});
    await import('node:fs/promises').then(fs=>fs.writeFile(process.env.SCREENSHOT,Buffer.from(data,'base64')));
  }
  console.log('Verified actual gallery and isolated editor; native keyboard material/boundary, split/merge/undo, revision validity, desktop pointer draft, mobile touch cancel/commit, and reduced motion.');
}finally{
  ws?.close();
  if(chrome.exitCode===null)chrome.kill();
  server.close();
  await delay(180);
  await rm(profile,{recursive:true,force:true,maxRetries:3});
}
