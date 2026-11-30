// Independent post-receiving arithmetic, reading raw geometry and exact glyphs.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{createRequire}=require('node:module');
const here=__dirname,rq=createRequire('/Users/kyle.mathews/programs/typography-next/package.json'),fontkit=rq('fontkit'),input=JSON.parse(fs.readFileSync(path.join(here,'generated-v3-inputs.json'),'utf8')),sum=b=>crypto.createHash('sha256').update(b).digest('hex');
const originals=JSON.parse(fs.readFileSync(path.join(here,'../research-legacy-symmetric/inputs.json'),'utf8'));
const metrics=Object.fromEntries(originals.fonts.map(f=>{const bytes=fs.readFileSync(f.file),font=fontkit.create(bytes),g=font.layout('x').glyphs[0];return [f.id,{resource:'sha256:'+sum(bytes),x:g.bbox.maxY-g.bbox.minY,u:font.unitsPerEm}]}));
const failures=[],counts={blocks:0,firstInset:0,adjacent:0,codeRelationship:0},rows=[];
for(const [engine,file]of [['chrome125','generated-v3-chrome125-guarded.json'],['chrome132','generated-v2-chrome132-first.json'],['firefox153','generated-v3-firefox153-guarded.json']]){
 const received=JSON.parse(fs.readFileSync(path.join(here,file),'utf8'));if(received.error||received.cleanupError||!received.closed||received.status!=='bounded-received')failures.push(engine+': receiving premise');
 for(const result of received.results.filter(r=>r.mode==='candidate')){
  const plan=input.plans[result.plan],C=plan.size*1490/2048,L=plan.size*plan.leading,A=plan.profile.above*C+plan.profile.bleed,D=plan.profile.below*C+plan.profile.bleed;
  for(const host of result.observed){
   const blocks=host.blocks.filter(b=>b.id!=='large-native');
   for(const b of blocks){counts.blocks++;const values=[b.above-A,b.below-D,b.rect.height-(A+2*L+D),...b.baselines.slice(1).map((v,i)=>v-b.baselines[i]-L)];if(Math.abs(values[0])>.05||Math.abs(values[1])>.05||Math.abs(values[2])>.15||values.slice(3).some(x=>Math.abs(x)>.05)||!b.sensorPass)failures.push(`${engine}/${plan.id}/${host.host}/${b.id}: geometry`);}
   const first=blocks[0].baselines[0]-host.flow.top-(L+C)/2;counts.firstInset++;if(Math.abs(first)>.1)failures.push(`${engine}/${plan.id}/${host.host}: first inset ${first}`);
   const gaps=blocks.slice(1).map((b,i)=>b.baselines[0]-blocks[i].baselines.at(-1)-(L+plan.size));counts.adjacent+=gaps.length;if(gaps.some(g=>Math.abs(g)>.12))failures.push(`${engine}/${plan.id}/${host.host}: adjacent gap ${gaps}`);
   const code=blocks.find(b=>b.id==='code'),body=metrics[plan.font],mono=metrics['source-serif-4'];const xRatio=parseFloat(code.code.size)*mono.x/mono.u/(parseFloat(code.fontSize)*body.x/body.u);counts.codeRelationship++;if(Math.abs(xRatio-.92)>.0001)failures.push(`${engine}/${plan.id}/${host.host}: inline code ${xRatio}`);
   rows.push({engine,plan:plan.id,host:host.host,firstInsetError:first,adjacentErrors:gaps,inlineCodeXRatio:xRatio});
  }
 }
}
const result={counts,failures,metrics,rows};fs.writeFileSync(path.join(here,'generated-arithmetic-audit.json'),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify({counts,failures}));if(failures.length)process.exitCode=1;
