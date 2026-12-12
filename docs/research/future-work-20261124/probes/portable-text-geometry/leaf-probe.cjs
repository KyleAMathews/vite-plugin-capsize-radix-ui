// Bounded mechanism experiment, not a registered oracle or product implementation.
const fs=require('node:fs'), path=require('node:path'), {createRequire}=require('node:module');
const root=require('path').resolve(__dirname,'../../../../..'), rq=createRequire(root+'/package.json');
const {chromium}=rq('playwright');
const source=require('./source-metrics.json');
const manifest=JSON.parse(fs.readFileSync(root+'/prototype/dist/manifest.json'));
(async()=>{
 const browser=await chromium.launch({headless:true});
 try {
  const page=await browser.newPage({viewport:{width:900,height:700},deviceScaleFactor:1});
  const faces=['inter','arvo','alegreya-sans'].map(id=>{
   const f=manifest.fonts.find(f=>f.id===id).faces.find(f=>f.weight===400);
   return {id,base64:fs.readFileSync(path.join(root,'prototype/dist',f.file)).toString('base64'),...source.rows.find(r=>r.family===id&&r.weight===400&&r.style==='normal')};
  });
  const observations=await page.evaluate(async faces=>{
   for(const f of faces){const ff=await new FontFace(f.id,`url(data:font/woff2;base64,${f.base64})`).load();document.fonts.add(ff);}
   const css=document.createElement('style');css.textContent=`body{margin:0}.sample{font-size:16px;width:400px;margin:0}.sample i{display:inline-block;width:0;height:0;vertical-align:baseline}.portable::before,.portable::after{content:'';display:table}.portable::before{margin-bottom:var(--before)}.portable::after{margin-top:var(--after)}`;document.head.append(css);
   const A=16*1490/2048*1.5+2,D=16*1490/2048*.45+2,rows=[];
   for(const f of faces)for(const physicalSize of [16,16.5,120/7])for(const ratio of [1.1,1.45])for(const lines of [1,2]){
    const leading=physicalSize*ratio,B=(leading+(f.hhea[0]-f.hhea[1])*physicalSize/f.unitsPerEm)/2,E=leading-B;
    for(const kind of ['raw','portable','modern']){
     const el=document.createElement('p');el.className=`sample ${kind}`;el.style.cssText=`font-family:${f.id};font-size:${physicalSize}px;line-height:${leading}px;`;
     if(kind==='portable')el.style.cssText+=`padding-top:${A}px;padding-bottom:${D}px;--before:${-B}px;--after:${-E}px;`;
     else if(kind==='modern')el.style.cssText+=`text-box:trim-both ex alphabetic;padding-top:calc(${A}px - 1ex);padding-bottom:${D}px;`;
     el.innerHTML=Array.from({length:lines},()=>'<i></i>Ågypqj').join('<br>');document.body.append(el);
     const r=el.getBoundingClientRect(),markers=[...el.querySelectorAll('i')].map(m=>m.getBoundingClientRect().top-r.top);
     const expectedHeight=kind==='raw'?lines*leading:A+D+(lines-1)*leading,expectedFirstBaseline=kind==='raw'?B:A;
     rows.push({family:f.id,physicalSize,leading,lines,kind,height:r.height,baselines:markers,sourceBaseline:B,sourceBaselineFloor:Math.floor(B),sourceBaselineNearest:Math.round(B),expectedHeight,expectedFirstBaseline,heightDelta:r.height-expectedHeight,firstBaselineDelta:markers[0]-expectedFirstBaseline});
     el.remove();
    }
   }
   return {textBoxSupported:CSS.supports('text-box','trim-both ex alphabetic'),rows};
  },faces);
  const raw=observations.rows.filter(r=>r.kind==='raw');
  const quantization={rawRows:raw.length,maxFloorBaselineError:Math.max(...raw.map(r=>Math.abs(r.baselines[0]-r.sourceBaselineFloor))),maxNearestBaselineError:Math.max(...raw.map(r=>Math.abs(r.baselines[0]-r.sourceBaselineNearest)))};
  const result={observedAt:'2026-11-24',browser:browser.version(),platform:process.platform,arch:process.arch,dpr:1,scope:'3 original static400normal faces, physical16/16.5/(120/7)px, explicit1.1/1.45leading, one/two forced lines; geometry only, no paint/native/prose/old-floor claim',quantization,...observations};
  fs.writeFileSync(path.join(__dirname,'leaf-probe.json'),JSON.stringify(result,null,2)+'\n');
  console.log(JSON.stringify({browser:result.browser,supported:result.textBoxSupported,rows:result.rows.length,quantization,maxFirstBaselineDelta:Math.max(...result.rows.map(r=>Math.abs(r.firstBaselineDelta))),maxHeightDelta:Math.max(...result.rows.map(r=>Math.abs(r.heightDelta)))}));
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
