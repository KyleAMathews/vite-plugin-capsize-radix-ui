// Isolated block-layout candidate. Neither canonical fonts nor production change.
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { symmetricMetricSource } from '../../compatibility-20261128/claude-font-backend/font-backend/symmetric-metric-source.ts'
const root=path.dirname(fileURLToPath(import.meta.url)),rq=createRequire('/Users/kyle.mathews/programs/typography-next/package.json')
const {decompress,compress}=rq('wawoff2'),sha=b=>crypto.createHash('sha256').update(b).digest('hex')
if(fs.existsSync(path.join(root,'inputs.json')))throw Error('Preserve frozen candidate inputs')
const originalFile=path.join(root,'../research-legacy/inputs.json'),original=fs.readFileSync(originalFile),input=JSON.parse(original),audits=[]
function tableMap(b){const m={};for(let i=0;i<b.readUInt16BE(4);i++){const d=12+i*16,t=b.toString('ascii',d,d+4),o=b.readUInt32BE(d+8),l=b.readUInt32BE(d+12);m[t]=b.subarray(o,o+l)}return m}
for(const f of input.fonts){
 const before=Buffer.from(f.base64,'base64'),sfnt=Buffer.from(await decompress(before)),sym=symmetricMetricSource(sfnt),out=Buffer.from(await compress(sym.bytes)),after=Buffer.from(await decompress(out))
 if(!after.equals(sym.bytes))throw Error('Symmetric WOFF2 roundtrip differs')
 const a=tableMap(sfnt),b=tableMap(after),changed=Object.keys(a).filter(t=>!a[t].equals(b[t]))
 if(changed.some(t=>!['head','hhea','OS/2'].includes(t)))throw Error('Outline/advance/hint/shaping payload changed')
 const file=path.join(root,'assets',f.id+'.woff2');fs.writeFileSync(file,out,{flag:'wx'})
 audits.push({id:f.id,ordinaryFile:f.file,ordinarySha256:sha(before),symmetricSha256:sha(out),sfntSha256:sha(after),changedTables:changed,unitsPerEm:sym.unitsPerEm,half:sym.half,win:sym.win,original:sym.original})
 f.ordinaryFile=f.file;f.file=file;f.base64=out.toString('base64');f.alias+='-symmetric-block';f.measurement.ascent=sym.half;f.measurement.positiveDescent=sym.half
}
input.scope='Isolated symmetric block-metric variant over exact final prepared assets; no production/native-input handoff'
input.backends=['native-ex','margin-symmetric'];input.baselineFormula='B=L/2 from symmetric final hhea/typo/win ascents and descents, no browser measurement input'
fs.writeFileSync(path.join(root,'inputs.json'),JSON.stringify(input,null,2)+'\n',{flag:'wx'})
fs.writeFileSync(path.join(root,'freeze.json'),JSON.stringify({originalInputSha256:sha(original),candidateInputSha256:sha(fs.readFileSync(path.join(root,'inputs.json'))),helperSha256:sha(fs.readFileSync(path.join(root,'../../compatibility-20261128/claude-font-backend/font-backend/symmetric-metric-source.ts'))),preparationSha256:sha(fs.readFileSync(fileURLToPath(import.meta.url))),audits},null,2)+'\n',{flag:'wx'})
console.log(JSON.stringify(audits.map(({id,changedTables,half,win})=>({id,changedTables,half,win}))))
