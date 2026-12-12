// Research probe: one browser, two actual held font requests, lifecycle only.
// No typography law, selected-face inference, geometry or paint verdict.
const fs=require('node:fs');
const path=require('node:path');
const {createRequire}=require('node:module');
const root=require('path').resolve(__dirname,'../../../../..');
const req=createRequire(path.join(root,'package.json'));
const {chromium}=req('playwright');
const manifest=JSON.parse(fs.readFileSync(path.join(root,'prototype/dist/manifest.json')));
function bytes(id){const f=manifest.fonts.find(f=>f.id===id).faces.find(f=>f.weight===400);return fs.readFileSync(path.join(root,'prototype/dist',f.file));}
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
 const records=[];
 try{
  for(const order of [['body','heading'],['heading','body']]){
   const page=await browser.newPage();page.setDefaultTimeout(5000);const held=new Map();let allRequested;const requestsReady=new Promise(r=>allRequested=r);
   try{
    await page.route('https://font-history.invalid/**',async route=>{held.set(new URL(route.request().url()).pathname.slice(1),route);if(held.size===2)allRequested();});
    await page.setContent('<!doctype html><p id="body">Body</p><h1 id="heading">Heading</h1>');
    await page.evaluate(()=>{
     window.log=[];window.states={body:'pending',heading:'pending',ready:'pending'};
     for(const event of ['loading','loadingdone','loadingerror'])document.fonts.addEventListener(event,e=>log.push({event,faces:[...e.fontfaces].map(f=>f.family)}));
     for(const role of ['body','heading']){const f=new FontFace('research-'+role,`url(https://font-history.invalid/${role})`,{display:'swap'});document.fonts.add(f);document.getElementById(role).style.fontFamily=f.family;f.loaded.then(()=>{states[role]='fulfilled';log.push({face:role,outcome:'fulfilled'})},()=>{states[role]='rejected';log.push({face:role,outcome:'rejected'})});f.load().catch(()=>{});}
     document.fonts.ready.then(()=>{states.ready='fulfilled';log.push({event:'ready'})});
    });
    await page.waitForFunction(()=>[...document.fonts].every(f=>f.status==='loading'));
    const snapshot=async label=>({label,...await page.evaluate(()=>({states:{...states},setStatus:document.fonts.status,faces:[...document.fonts].map(f=>({family:f.family,status:f.status})),events:[...log]}))});
    let deadline;try{await Promise.race([requestsReady,new Promise((_,reject)=>{deadline=setTimeout(()=>reject(Error('Two held requests not reached')),5000)})]);}finally{clearTimeout(deadline)}
    const checkpoints=[await snapshot('both-held')];
    // Wait only for a request event to reach interception; no display timeout is inferred.
    for(const role of order){
     const route=held.get(role);held.delete(role);
     if(role==='body')await route.fulfill({status:200,contentType:'font/woff2',headers:{'access-control-allow-origin':'*'},body:bytes('inter')});
     else await route.fulfill({status:404,headers:{'access-control-allow-origin':'*'},body:''});
     await page.waitForFunction(role=>states[role]!=='pending',role);
     checkpoints.push(await snapshot(role+'-settled'));
    }
    await page.evaluate(()=>document.fonts.ready);
    checkpoints.push(await snapshot('global-ready'));
    records.push({browser:browser.version(),executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',order,checkpoints});
   }finally{for(const r of held.values())await r.abort().catch(()=>{});await page.close();}
  }
 }finally{await browser.close();}
 fs.writeFileSync(path.join(__dirname,'partial-order-probe.json'),JSON.stringify(records,null,2)+'\n');
 console.log(JSON.stringify(records.map(r=>({order:r.order,checkpoints:r.checkpoints.map(c=>({label:c.label,states:c.states,setStatus:c.setStatus}))})),null,2));
})().catch(e=>{console.error(e);process.exitCode=1;});
