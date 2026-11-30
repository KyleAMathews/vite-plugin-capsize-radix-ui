import { outcomeOf } from '/Users/kyle.mathews/programs/typography-next/node_modules/@tanstack/oracles/oracle-gaps/classify.mjs'
import { spawn } from 'node:child_process'
import fs from 'node:fs'
const unit = (change={}) => ({file:'controlled.oracle.test.ts',tests:[],rows:[],setupErrors:[],unhandled:[],timedOut:false,...change})
const test = {key:'controlled > history',fullName:'controlled history',state:'failed',message:'Runtime failed before observation'}
const cases = [
 ['registered behavioral verdict', unit({tests:[test],rows:[[test.key,{route:'case',verdicts:[{law:'caret visibility',checkpoint:'caret'}]}]]})],
 ['receiving runtime exception',unit({tests:[test],rows:[[test.key,{route:'case',verdicts:[]}]]})],
 ['beforeAll setup failure',unit({setupErrors:['controlled setup failure']})],
 ['outer timeout',unit({timedOut:true})],
 ['uncaught worker error recorded as unhandled',unit({unhandled:['Worker exited unexpectedly']})],
 ['clean run with no behavioral rejection',unit()],
 ['calibration failure',unit({tests:[test],rows:[[test.key,{route:'calibration',verdicts:[]}]]})],
 ['random-only behavioral verdict',unit({tests:[test],rows:[[test.key,{route:'random seed',verdicts:[{law:'caret visibility'}]}]]})],
]
const classification=cases.map(([name,u])=>({name,observed:outcomeOf([u])}))
const child=async(code)=>new Promise(resolve=>{
 const events=[]
 const p=spawn(process.execPath,['-e',code],{stdio:['ignore','pipe','pipe']})
 let stdout='',stderr=''
 p.stdout.on('data',chunk=>stdout+=chunk)
 p.stderr.on('data',chunk=>stderr+=chunk)
 p.on('error',e=>events.push({event:'error',message:String(e)}))
 p.on('exit',(code,signal)=>events.push({event:'exit',code,signal}))
 p.on('close',(code,signal)=>{events.push({event:'close',code,signal});resolve({stdout,stderr,events})})
})
const children=[]
for(const [name,code] of [
 ['complete result exit zero','process.stdout.write(JSON.stringify({baseline:[{passed:1,failed:0}],results:[{id:"authored:control",outcome:"killed"}],nondeterministic:[],provisional:false}))'],
 ['structured internal error exit three','process.stdout.write(JSON.stringify({status:"internal-error",message:"controlled worker exit"}));process.exitCode=3'],
 ['truncated result exit one','process.stdout.write("{\\\"baseline\\\":");process.exitCode=1'],
 ['signal without result','process.kill(process.pid,"SIGTERM")'],
]) children.push({name,...await child(code)})
const result={recordedAt:new Date().toISOString(),node:process.version,scope:'Pure installed-framework classification plus controlled Node child envelope; no oracle campaign, browser, build, production edit, or worker-crash cause attribution.',classification,children}
fs.writeFileSync(new URL('./runner-classification-probe.json',import.meta.url),JSON.stringify(result,null,2)+'\n')
console.log(JSON.stringify({node:result.node,classification,children:children.map(({name,events})=>({name,events}))},null,2))
