const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');
const repo = require('path').resolve(__dirname,'../../../../..');
const { webkit } = require(path.join(repo, 'node_modules/playwright'));
const { PNG } = require(path.join(repo, 'node_modules/pngjs'));
(async () => {
 const report = {kind:'isolated-playwright-webkit-display-sensor-not-safari-receiving',date:new Date().toISOString(),os:execFileSync('/usr/bin/sw_vers',[],{encoding:'utf8'}),playwright:require(path.join(repo,'node_modules/playwright/package.json')).version,executable:webkit.executablePath(),cases:[]};
 report.launcherSHA256=crypto.createHash('sha256').update(fs.readFileSync(report.executable)).digest('hex');
 const browser = await webkit.launch({headless:true});
 try {
 report.browserVersion=browser.version();
 for(const dpr of [1,1.25,2]){
  const page=await browser.newPage({viewport:{width:640,height:480},deviceScaleFactor:dpr});
  try {
   await page.setContent('<style>html,body{margin:0;background:white}span{position:absolute;left:10.25px;top:10.5px;font:18.5px/1.45 Arial}input{position:absolute;left:64px;top:80px;width:240px;height:48px;box-sizing:border-box;font:24px Arial;color:black;caret-color:black;caret-animation:manual;background:white;border:1px solid black;outline:none}</style><span>Ågypqj</span><input>');
   await page.evaluate(()=>document.fonts.ready);
   const input=page.locator('input');
   await input.focus();
   const c={requestedDPR:dpr,premises:await page.evaluate(()=>({ua:navigator.userAgent,dpr:devicePixelRatio,innerWidth,innerHeight,visualViewport:{width:visualViewport.width,height:visualViewport.height,scale:visualViewport.scale},screen:{width:screen.width,height:screen.height},fontReady:document.fonts.status,caretManual:CSS.supports('caret-animation','manual'),textBox:CSS.supports('text-box-trim','trim-both'),fontAdjust:CSS.supports('font-size-adjust','cap-height 0.7'),inputFocused:document.activeElement===document.querySelector('input'),span:document.querySelector('span').getBoundingClientRect().toJSON(),input:document.querySelector('input').getBoundingClientRect().toJSON()})),caret:[]};
   const full=PNG.sync.read(await page.screenshot({caret:'initial',scale:'device'}));c.screenshot={width:full.width,height:full.height};
   for(let n=0;n<3;n++){
    await input.evaluate(e=>e.style.caretColor='transparent');
    const a=PNG.sync.read(await input.screenshot({caret:'initial',scale:'device'}));
    await input.evaluate(e=>e.style.caretColor='black');
    const b=PNG.sync.read(await input.screenshot({caret:'initial',scale:'device'}));
    let darker=0;for(let i=0;i<a.data.length;i+=4)if(b.data[i]+b.data[i+1]+b.data[i+2]<a.data[i]+a.data[i+1]+a.data[i+2])darker++;
    c.caret.push({darker,width:a.width,height:a.height});
   }
   await input.fill('Alpha');await page.keyboard.press('Shift+ArrowLeft');
   c.selection=await input.evaluate(e=>({value:e.value,start:e.selectionStart,end:e.selectionEnd,focus:document.activeElement===e}));
   report.cases.push(c);
  } finally {await page.close()}
 }
 } finally {await browser.close()}
 fs.writeFileSync(path.join(__dirname,'webkit-display-sensor.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
})().catch(e=>{console.error(e);process.exitCode=1});
