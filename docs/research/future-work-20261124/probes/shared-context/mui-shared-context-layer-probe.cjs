// Bounded architecture research. Real installed MUI APIs and existing native
// margin callback are read; no production/oracle edits or build campaigns.
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const {createRequire}=Module;
const repo=require('path').resolve(__dirname,'../../../../..');
const req=createRequire(repo+'/example/package.json');
const React=req('react'),{renderToString}=req('react-dom/server'),M=req('@mui/material');
const {chromium}=require(repo+'/node_modules/playwright');
const {buildSync}=require(repo+'/node_modules/esbuild');
const bundle=buildSync({stdin:{contents:`import {Typography} from './src/typography/typography.ts';import {createMuiThemeOptions} from './src/typography/mui.ts';module.exports=createMuiThemeOptions(new Typography()).options.components.MuiTypography.styleOverrides.root;`,resolveDir:repo},bundle:true,write:false,platform:'node',format:'cjs',logLevel:'silent'}).outputFiles[0].text;
const moduleForMargin=new Module(repo+'/scratch-mui-callback.cjs');moduleForMargin.filename=repo+'/scratch-mui-callback.cjs';moduleForMargin.paths=Module._nodeModulePaths(repo);moduleForMargin._compile(bundle,moduleForMargin.filename);
const nativeMarginCallback=moduleForMargin.exports;
const themeValues='.theme-a{--theme-gap:20px;--theme-pad:30px}.theme-b{--theme-gap:7px;--theme-pad:14px}';
const authoredDefault='.authored-default{margin-block-end:17px;padding-block-start:7px}';
const callerCSS='.caller.MuiTypography-root{margin-block-end:19px}#mui-caller-strong{margin-block-end:19px}';
const context=`[data-typography-scope]{--ctx-on: ;--ctx-off:initial;--ctx-gap:initial;--ctx-pad:initial}
[data-typography-scope] .type-prose:where(:not([data-typography-scope])){--ctx-on:initial;--ctx-off: ;--ctx-gap:var(--theme-gap);--ctx-pad:var(--theme-pad)}`;
function sharedReceiver(excludeMui=false){return `[data-typography-scope] p:where(:not([data-typography-scope])${excludeMui?':not(.MuiTypography-root)':''}){margin-block-end:var(--ctx-on,calc(var(--type-margin-end,var(--request-end,var(--ctx-gap))) + 2px)) var(--ctx-off,revert-layer);padding-block-start:var(--ctx-on,var(--ctx-pad)) var(--ctx-off,revert-layer)}`}
const nativeBridge=`[data-typography-scope] .type-prose:where(:not([data-typography-scope])) > p.MuiTypography-root:where(:not([data-typography-scope])){margin-block-end:calc(var(--type-margin-end,var(--ctx-gap)) + 2px);padding-block-start:var(--ctx-pad)}`;
const scopedReference=['a','b'].map(c=>`@scope(.theme-${c}) to ([data-typography-scope]){:scope .type-prose p{margin-block-end:calc(var(--type-margin-end,var(--request-end,var(--theme-gap))) + 2px);padding-block-start:var(--theme-pad)}}`).join('');

function nativeRenderer(options,engine){
 const theme=M.createTheme({...options,components:{MuiTypography:{styleOverrides:{root:nativeMarginCallback}}}});
 return function render(items){let child=React.createElement(M.ThemeProvider,{theme},React.createElement(React.Fragment,null,...items.map(props=>React.createElement(M.Typography,{component:'p',...props},props.id))));if(engine)child=React.createElement(M.StyledEngineProvider,{enableCssLayer:true},child);return renderToString(child)};
}
function fixture(render){return `<div class="theme-a" data-typography-scope>
<p id="outside-ua">UA</p><p id="outside-authored" class="authored-default">Authored</p>
${render([{id:'mui-caller-outside',className:'caller'}])}
<div class="type-prose"><p id="a-prose">A</p><p id="a-zero" style="--request-end:0px">Zero</p><p id="a-five" style="--request-end:5px">Five</p><p id="inside-authored" class="authored-default">Authored</p>
${render([{id:'mui-default'},{id:'mui-explicit-zero',sx:{mb:0}},{id:'mui-explicit-five',sx:{mb:'5px'}},{id:'mui-caller-active',className:'caller'},{id:'mui-caller-strong'},{id:'mui-native-heading',variant:'h6'},{id:'mui-native-physical-size',sx:{fontSize:'23px'}}])}
<p id="marked-paragraph" class="theme-b authored-default" data-typography-scope>Marked</p>
<div class="theme-b" data-typography-scope><p id="b-plain" class="authored-default">B</p><div class="type-prose"><p id="b-local">B local</p></div><div class="theme-a" data-typography-scope><p id="reentrant-plain" class="authored-default">Reentrant</p><div class="type-prose"><p id="reentrant-local">Local</p></div></div></div>
</div></div>`}

(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const page=await browser.newPage();
  const result={observedAt:'2026-11-24',browser:await browser.version(),muiVersion:req('@mui/material/package.json').version,platform:process.platform,cases:{},differences:{}};
  const configs=[
   {name:'scoped-reference',options:{},engine:false,reference:true},
   {name:'modular-true-theme-option',options:{modularCssLayers:true},engine:false},
   {name:'modular-explicit-order-theme-option',options:{modularCssLayers:'@layer hostBase,global,components,theme,custom,sx,receivers;'},engine:false},
   {name:'styled-engine-enable-css-layer',options:{},engine:true},
   {name:'styled-engine-and-modular',options:{modularCssLayers:true},engine:true},
   {name:'hybrid-semantic-layer-native-direct-bridge',options:{},engine:false,hybrid:true}
  ];
  for(const config of configs){
   const html=fixture(nativeRenderer(config.options,config.engine));
   const order=config.engine?'@layer hostBase,mui,receivers;':'@layer hostBase,mui,global,components,theme,custom,sx,receivers;';
   const shared=`${order}@layer hostBase{${authoredDefault}}@layer receivers{${context}${sharedReceiver(config.hybrid)}}`;
   const css=`body{font-size:16px}${themeValues}${callerCSS}${config.reference?authoredDefault+scopedReference:shared+(config.hybrid?nativeBridge:'')}`;
   fs.writeFileSync(path.join(__dirname,'mui-context-'+config.name+'.html'),`<style>${css}</style>${html}`+'\n');
   await page.setContent(`<style>${css}</style>${html}`);
   result.cases[config.name]={configuration:{themeOptions:config.options,styledEngineEnableCssLayer:config.engine},emittedLayers:[...new Set([...html.matchAll(/@layer\s+([^;{]+)/g)].map(m=>m[1]))],values:await page.locator('[id]').evaluateAll(nodes=>Object.fromEntries(nodes.map(n=>{const s=getComputedStyle(n);return[n.id,{marginEnd:s.marginBlockEnd,paddingStart:s.paddingBlockStart,fontSize:s.fontSize,explicitMargin:s.getPropertyValue('--type-margin-end').trim()}]})))};
  }
  const baseline=result.cases['scoped-reference'].values;
  for(const [name,c]of Object.entries(result.cases)){result.differences[name]=Object.fromEntries(Object.entries(c.values).filter(([id,value])=>JSON.stringify(value)!==JSON.stringify(baseline[id])).map(([id,value])=>[id,{reference:baseline[id],actual:value}]))}
  fs.writeFileSync(path.join(__dirname,'mui-shared-context-layer-probe.json'),JSON.stringify(result,null,2)+'\n');
  console.log(JSON.stringify({browser:result.browser,configurations:Object.fromEntries(Object.entries(result.cases).map(([name,c])=>[name,{...c.configuration,emittedLayers:c.emittedLayers,elements:Object.keys(c.values).length,differences:result.differences[name]}]))},null,2));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
