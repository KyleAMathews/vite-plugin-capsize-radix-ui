// One research candidate: shared receivers + local inherited context + valid
// revert-layer fallbacks. Deliberately does not import/edit production/oracles.
const fs = require('node:fs');
const path = require('node:path');
const { createRequire } = require('node:module');
const repo = require('path').resolve(__dirname,'../../../../..');
const hostRequire = createRequire(repo + '/example/package.json');
const React = hostRequire('react');
const { renderToString } = hostRequire('react-dom/server');
const Text = hostRequire('@mui/material/Typography').default;
const { chromium } = require(repo + '/node_modules/playwright');

const nativeMui = renderToString(React.createElement(React.Fragment,null,
  React.createElement(Text,{component:'p',id:'mui-default'},'MUI default'),
  React.createElement(Text,{component:'p',id:'mui-explicit-zero',sx:{mb:0},style:{'--request-end':'0px'}},'MUI zero'),
  React.createElement(Text,{component:'p',id:'mui-explicit-five',sx:{mb:'5px'},style:{'--request-end':'5px'}},'MUI five')));

const roots = `.theme-a {--theme-gap:20px;--theme-pad:30px}.theme-b {--theme-gap:7px;--theme-pad:14px}`;
const nativeDefaults = `.authored-default{margin-block-end:17px;padding-block-start:7px}`;
const localContext = `
[data-typography-scope] { --ctx-prose-on: ; --ctx-prose-off:initial; --ctx-gap:initial; --ctx-pad:initial }
[data-typography-scope] .type-prose:where(:not([data-typography-scope])) {
 --ctx-prose-on:initial; --ctx-prose-off: ; --ctx-gap:var(--theme-gap); --ctx-pad:var(--theme-pad);
}
[data-typography-scope] p:where(:not([data-typography-scope])) {
 margin-block-end:var(--ctx-prose-on,calc(var(--request-end,var(--ctx-gap)) + var(--profile-after,2px))) var(--ctx-prose-off,revert-layer);
 padding-block-start:var(--ctx-prose-on,var(--ctx-pad)) var(--ctx-prose-off,revert-layer);
}`;
const nativeScoped = ['a','b'].map(theme=>`@scope (.theme-${theme}) to ([data-typography-scope]) {
 :scope .type-prose p { margin-block-end:calc(var(--request-end,var(--theme-gap)) + var(--profile-after,2px));padding-block-start:var(--theme-pad) }
}`).join('\n');

function fixture(mui = nativeMui) { return `
<div class="theme-a" data-typography-scope>
 <p id="outside-ua">UA default</p><p id="outside-authored" class="authored-default">authored default</p>
 <div class="type-prose">
  <p id="a-prose">A prose</p>
  <p id="a-zero" style="--request-end:0px">zero</p>
  <p id="a-five" style="--request-end:5px">five</p>
  <p id="inside-authored" class="authored-default">authored class inside prose</p>
  ${mui}
  <p id="marked-paragraph" class="theme-b authored-default" data-typography-scope>marked paragraph root</p>
  <div class="theme-b" data-typography-scope>
   <p id="b-plain" class="authored-default">B no local prose</p>
   <div class="type-prose"><p id="b-local">B local prose</p></div>
   <div class="theme-a" data-typography-scope>
    <p id="reentrant-plain" class="authored-default">A reentrant no local prose</p>
    <div class="type-prose"><p id="reentrant-local">A reentrant local prose</p></div>
   </div>
  </div>
 </div>
</div>`; }

(async()=>{
 const browser = await chromium.launch({headless:true});
 try {
  const page = await browser.newPage();
  const result = {observedAt:'2026-11-24',browser:await browser.version(),platform:process.platform,
   muiVersion:hostRequire('@mui/material/package.json').version,
   candidate:'one shared receiver set; complementary local context switches; explicit revert-layer fallback',cases:{}};
  const modes = {
   'scoped-reference':{css:roots+nativeDefaults+nativeScoped,mui:nativeMui},
   'named-receiver-layer-real-unlayered-host':{css:`@layer hostBase,receivers;@layer hostBase{${nativeDefaults}}${roots}@layer receivers{${localContext}}`,mui:nativeMui},
   'unlayered-receivers-real-unlayered-host':{css:roots+nativeDefaults+localContext,mui:nativeMui},
   // This is an explicit changed host-layer premise, not today's MUI output.
   'named-receiver-layer-host-css-moved-to-hostBase':{
    css:`@layer hostBase,receivers;@layer hostBase{${nativeDefaults}}${roots}@layer receivers{${localContext}}`,
    mui:nativeMui.replace(/<style([^>]*)>([\s\S]*?)<\/style>/g,(_,attrs,css)=>`<style${attrs}>@layer hostBase{${css}}</style>`)
   }
  };
  for(const [name,{css,mui}] of Object.entries(modes)){
   await page.setContent(`<style>body{font-size:16px}${css}</style>${fixture(mui)}`);
   result.cases[name] = await page.locator('[id]').evaluateAll(nodes=>Object.fromEntries(nodes.map(n=>{const s=getComputedStyle(n);return[n.id,{marginEnd:s.marginBlockEnd,paddingStart:s.paddingBlockStart}]})));
  }
  // Retain the two old token-design witnesses as negative comparisons; this
  // receiver does not use those outer structural selectors.
  const oldHTML=`<div class="a"><div class="type-prose"><div class="b"><p id="old-inner">inner</p></div></div></div>`;
  result.rejectedShortcuts={};
  const oldModes={
   'scoped-absent-rule':`@scope(.a) to (.b){:scope .type-prose p{padding-top:20px}}@scope(.b){:scope p{padding-top:7px}}`,
   'invalid-outer-token':`.a{--prose-pad:20px}.b{--prose-pad:initial;--plain-pad:7px}.a .type-prose p{padding-top:var(--prose-pad)}.b p{padding-top:var(--plain-pad)}`,
   'scoped-context-absent':`@scope(.a) to (.b){:scope .type-prose p{padding-top:20px}}@scope(.b){:scope .type-prose p{padding-top:14px}}`,
   'complete-catalog-foreign-context':`.a{--prose-pad:20px}.b{--prose-pad:14px}.a .type-prose p{padding-top:var(--prose-pad)}.b .type-prose p{padding-top:var(--prose-pad)}`
  };
  for(const [name,css] of Object.entries(oldModes)){
   await page.setContent(`<style>${css}</style>${oldHTML}`);
   result.rejectedShortcuts[name]=await page.locator('#old-inner').evaluate(n=>getComputedStyle(n).paddingTop);
  }
  result.supports=await page.evaluate(()=>({revertLayer:CSS.supports('margin-block-end','revert-layer'),emptySwitchDeclaration:CSS.supports('margin-block-end','var(--on,2px) var(--off,revert-layer)')}));
  const output=path.join(__dirname,'shared-context-receiver-probe.json');
  fs.writeFileSync(output,JSON.stringify(result,null,2)+'\n');
  console.log(JSON.stringify(result,null,2));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
