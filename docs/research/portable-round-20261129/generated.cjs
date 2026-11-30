// Isolated candidate over current public SSR compiler output and real host DOM.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{createRequire}=require('node:module');
const repo='/Users/kyle.mathews/programs/typography-next',rq=createRequire(repo+'/package.json'),eq=createRequire(repo+'/example/package.json'),here=__dirname;
const {buildSync}=rq('esbuild'),postcss=rq('postcss'),selectorParser=rq('postcss-selector-parser');
const {createElement:h,Fragment}=eq('react'),{renderToStaticMarkup}=eq('react-dom/server'),R=eq('@radix-ui/themes'),M=eq('@mui/material');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const engineSource=buildSync({stdin:{contents:`export {Typography} from ${JSON.stringify(repo+'/src/typography/typography.ts')};export {createRadixThemeOptions} from ${JSON.stringify(repo+'/src/typography/radix.ts')};export {createMuiThemeOptions} from ${JSON.stringify(repo+'/src/typography/mui.ts')};`,resolveDir:repo},bundle:true,write:false,platform:'node',format:'cjs',nodePaths:[repo+'/node_modules'],logLevel:'silent'}).outputFiles[0].text;
const generatedEngine=path.join(here,'generated-engine.cjs');if(fs.existsSync(generatedEngine)&&fs.readFileSync(generatedEngine,'utf8')!==engineSource)throw Error('Preserve frozen engine');fs.writeFileSync(generatedEngine,engineSource);
const {Typography,createRadixThemeOptions,createMuiThemeOptions}=require(generatedEngine);
const input=JSON.parse(fs.readFileSync(path.join(here,'../research-legacy-symmetric/inputs.json'),'utf8'));
function walkSources(folder,out={}){for(const e of fs.readdirSync(folder,{withFileTypes:true})){const f=path.join(folder,e.name);if(e.isDirectory())walkSources(f,out);else if(e.name.endsWith('.ts'))out[path.relative(repo,f)]=sha(fs.readFileSync(f));}return out}
const sources=walkSources(repo+'/src/typography'),fonts=input.fonts.map(f=>({...f,resource:'sha256:'+sha(fs.readFileSync(f.file)),originalResource:'sha256:'+sha(fs.readFileSync(f.source))}));
const anchors=fonts.map(f=>({family:f.id,weight:400,style:'normal',synthesis:'none',resource:f.originalResource,capHeight:f.sourceMeasurement.capHeight,xHeight:f.sourceMeasurement.xHeight,unitsPerEm:f.sourceMeasurement.unitsPerEm,appearance:{metric:'latin-prose-ui-v1',meanGlyphWidth:f.sourceMeasurement.meanGlyphWidth}}));
const preparedSources=fonts.map(f=>({status:'ready',sourceFamily:f.id,family:f.alias,faces:[{source:{family:f.id,weight:400,style:'normal',instance:'static',resource:f.originalResource},resource:f.resource,measurement:{family:f.alias,weight:400,style:'normal',synthesis:'none',resource:f.resource,capHeight:f.measurement.capHeight,xHeight:f.measurement.xHeight,unitsPerEm:f.measurement.unitsPerEm,appearance:{metric:'latin-prose-ui-v1',meanGlyphWidth:f.measurement.meanGlyphWidth}}}]}));
const blockTags=':where(p,div,h1,h2,h3,h4,h5,h6,ul,ol,blockquote,pre)';
function qualify(selector,pseudo=''){const ast=selectorParser().astSync(selector);return ast.nodes.map(s=>s.toString()+blockTags+pseudo).join(',')}
const decls=o=>Object.entries(o).map(([prop,value])=>postcss.decl({prop,value}));
function portable(css){
 const root=postcss.parse(css),rows=[];root.walkRules(r=>rows.push(r));let trimmed=0,untrimmed=0;
 for(const row of rows){const d=Object.fromEntries(row.nodes.filter(n=>n.type==='decl').map(n=>[n.prop,n.value]));
  if(d['text-box']==='trim-both ex alphabetic'){
   const L=d['line-height']||'1lh',sel=qualify(row.selector),before=qualify(row.selector,'::before'),after=qualify(row.selector,'::after');
   const rules=[postcss.rule({selector:sel,nodes:decls({'text-box':'normal','--type-portable-line':L,'--type-portable-baseline':`calc(${L}/2)`})}),postcss.rule({selector:before,nodes:decls({content:'""',display:'table','margin-block-end':'calc(1ex - var(--type-portable-baseline))'})}),postcss.rule({selector:after,nodes:decls({content:'""',display:'table','margin-block-start':`calc(var(--type-portable-baseline) - ${L})`})})];
   const branch=postcss.atRule({name:'supports',params:'(-webkit-app-region:drag) and (margin-top:round(down,1.25px,1px))'});branch.append(postcss.rule({selector:sel,nodes:decls({'--type-portable-baseline':`round(down,calc(${L}/2),1px)`})}));
   const old=postcss.atRule({name:'supports',params:'(-webkit-app-region:drag) and (margin-top:round(down,1.25px,1px)) and (not (text-box:trim-both ex alphabetic))'});old.append(postcss.rule({selector:sel,nodes:decls({'--type-portable-baseline':`calc(round(down,${L},1px)/2)`})}));
   row.after([...rules,branch,old]);trimmed++;
  }else if(d['text-box-trim']==='none'){
   row.after(postcss.rule({selector:qualify(row.selector,'::before')+','+qualify(row.selector,'::after'),nodes:decls({content:'none'})}));untrimmed++;
  }
 }
 root.append(postcss.rule({selector:'.semantic li::marker',nodes:decls({'font-family':'inherit'})}));
 return {css:root.toString(),trimmed,untrimmed};
}
const line=(i,children)=>[h('i',{'data-baseline':i,key:'mark'+i,style:{display:'inline-block',width:0,height:0,fontSize:0,lineHeight:0,verticalAlign:'baseline'}}),...children];
function lines(fn){return [0,1,2].flatMap(i=>[...line(i,fn(i)),...(i<2?[h('br',{key:'br'+i})]:[])])}
const pp=(id)=>({'data-probe':id,style:{whiteSpace:'pre'}});
const shapes=['plain','code','mixed','large-inherited','large-native'];
function semantic(t){return h('div',{className:'semantic','data-typography-scope':'','data-host':'semantic'},h('div',{className:'type-flow',style:{gap:'var(--type-space-4)'}},...shapes.map(kind=>h('p',{...pp(kind),key:kind},...lines(i=>['Agypqj ',...(kind==='code'?[h('code',{key:'c'+i},'getValue()')]:kind==='mixed'?[h('span',{key:'s'+i,style:{fontFamily:t.fontFamily('heading')}},'Source')]:kind.startsWith('large')?[h('span',{key:'l'+i,style:kind==='large-native'?t.scale(1):{...t.scale(1),lineHeight:'inherit'}},'Larger')]:[]),' tail']))))) }
function radix(o){return h(R.Theme,{...o.rootProps,'data-host':'radix'},h(R.Flex,{direction:'column',align:'start',gap:'4',className:'type-flow'},...shapes.map(kind=>h(R.Text,{as:'p',size:'3',...pp(kind),key:kind},...lines(i=>['Agypqj ',...(kind==='code'?[h(R.Code,{key:'c'+i},'getValue()')]:kind==='mixed'?[h(R.Text,{as:'span',key:'s'+i,size:'3'},'Source')]:kind.startsWith('large')?[h(R.Text,{as:'span',key:'l'+i,size:'8',style:kind==='large-inherited'?{lineHeight:'inherit'}:undefined},'Larger')]:[]),' tail']))))) }
function mui(o){return h(M.ThemeProvider,{theme:M.createTheme(o.options)},h('div',{...o.rootProps,'data-host':'mui'},h(M.Stack,{spacing:2,className:'type-flow'},...shapes.map(kind=>h(M.Typography,{component:'p',variant:'body1',...pp(kind),key:kind},...lines(i=>['Agypqj ',...(kind==='code'?[h('code',{key:'c'+i},'getValue()')]:kind==='mixed'?[h(M.Typography,{component:'span',key:'s'+i,variant:'body1'},'Source')]:kind.startsWith('large')?[h(M.Typography,{component:'span',key:'l'+i,variant:'h4',style:kind==='large-inherited'?{lineHeight:'inherit'}:undefined},'Larger')]:[]),' tail'])))))) }
const plans=[];
for(const id of ['inter','josefin-sans'])for(const size of [16,18.5])for(const leading of [1.1,1.45])for(const [profileName,profile]of Object.entries(input.profiles)){
 const options={baseFontSize:size+'px',baseLineHeight:leading,headerLineHeight:1.1,bodyFontFamily:[id],headerFontFamily:['source-serif-4'],codeFontFamily:['source-serif-4'],bodyWeight:400,headerWeight:400,boldWeight:700,profile};
 const t=new Typography(options,{fonts:anchors,preparedSources}),r=createRadixThemeOptions(t,{className:'radix'}),m=createMuiThemeOptions(t,{className:'mui'});
 if(r.status!=='ready'||m.status!=='ready')throw Error('Missing compiler premise');
 const rendered=renderToStaticMarkup(h(Fragment,null,semantic(t),radix(r),mui(m))),emotion=[...rendered.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m=>m[1]).join('\n'),html=rendered.replace(/<style[^>]*>[\s\S]*?<\/style>/g,'');
 const original=t.toString({scope:'.semantic'})+'\n'+r.css+'\n'+m.css+'\n'+emotion,candidate=portable(original);
 plans.push({id:plans.length,font:id,size,leading,profileName,profile,html,original,candidate:candidate.css,trimmed:candidate.trimmed,untrimmed:candidate.untrimmed,codeRole:t.codeRole({fontSize:size}),authored:t.options});
}
const payload={schema:1,sourceHashes:sources,bundleSha256:sha(engineSource),fonts:fonts.map(f=>({id:f.id,family:f.alias,file:f.file,resource:f.resource,source:f.source,originalResource:f.originalResource})),fontData:fonts.map(f=>({family:f.alias,base64:f.base64})),plans};
const out=path.join(here,'generated-v3-inputs.json');if(fs.existsSync(out))throw Error('Preserve generated input');fs.writeFileSync(out,JSON.stringify(payload,null,2)+'\n');fs.writeFileSync(path.join(here,'generated-v3-summary.json'),JSON.stringify({plans:plans.length,sourceFiles:Object.keys(sources).length,bundleSha256:payload.bundleSha256,fonts:payload.fonts,rewrites:plans.map(p=>({id:p.id,trimmed:p.trimmed,untrimmed:p.untrimmed}))},null,2)+'\n');console.log('Generated '+plans.length+' current-compiler plans for semantic/Radix/MUI')
