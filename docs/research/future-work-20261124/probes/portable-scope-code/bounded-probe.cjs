// Research-only adjacent forms. No production, oracle, or configuration writes.
const fs = require('node:fs');
const Module = require('node:module');
const path = require('node:path');
const repo = require('path').resolve(__dirname,'../../../../..');
const { buildSync } = require(repo + '/node_modules/esbuild');
const { chromium } = require(repo + '/node_modules/playwright');
const bundle = buildSync({
  stdin: { contents: `import { Typography } from './src/typography/typography.ts'; module.exports = new Typography({baseFontSize:'16px'}).toString({scope:'.theme'});`, resolveDir:repo },
  bundle:true, write:false, platform:'node', format:'cjs', logLevel:'silent',
}).outputFiles[0].text;
const mod = new Module(path.join(repo, 'research-entry.cjs'));
mod.filename = path.join(repo, 'research-entry.cjs');
mod.paths = Module._nodeModulePaths(repo);
mod._compile(bundle, mod.filename);
const actualCSS = mod.exports;
const withoutRegistration = actualCSS.replace(/@property\s+[^{}]+\{[^{}]*\}/g, '');
const html = `<div class="theme" data-typography-scope><div class="type-prose"><p>
  <code id="plain">x<code id="nested">x</code></code>
  <sup id="source-reduced"><code id="reduced">x<code id="reduced-nested">x</code></code></sup>
  <code><sup id="inside-reduced"><code id="code-reduced">x<code id="code-reduced-nested">x</code></code></sup></code>
</p></div></div>`;
(async()=> {
  const browser = await chromium.launch({ headless:true });
  try {
    const page = await browser.newPage();
    const result = { observedAt:'2026-11-24', browser:await browser.version(), platform:process.platform, code:{}, scope:{} };
    for (const [name,css] of [['registered',actualCSS],['registration-removed',withoutRegistration]]) {
      await page.setContent(`<style>${css}</style>${html}`);
      result.code[name] = await page.locator('[id]').evaluateAll(nodes=>Object.fromEntries(nodes.map(n=>[n.id, getComputedStyle(n).fontSize])));
    }
    // Give each reduced source an absolute captured value, standing in for an
    // SSR tree compiler supplied with the role tree and its 75% reductions.
    const absolute = ['normal','bold','italic','bold-italic','regular','regular-italic','light','light-italic','medium','medium-italic'].map(v=>`--type-code-${v}-size:11.04px`).join(';');
    await page.setContent(`<style>${withoutRegistration} #source-reduced,#inside-reduced {${absolute}}</style>${html}`);
    result.code['registration-removed-with-explicit-reduction-capture'] = await page.locator('[id]').evaluateAll(nodes=>Object.fromEntries(nodes.map(n=>[n.id, getComputedStyle(n).fontSize])));
    const rootHTML = `<div class="a a1" data-typography-scope><div class="type-prose"><div class="b b1" data-typography-scope><div class="a a2" data-typography-scope><p id="inner">inner</p></div></div></div></div>`;
    const native = `@scope (.a) to ([data-typography-scope]) {:scope p {padding-top:20px}:scope .type-prose p {padding-bottom:30px}} @scope (.b) to ([data-typography-scope]) {:scope p {padding-top:7px}}`;
    const naive = `.a p:where(:not(.a [data-typography-scope], .a [data-typography-scope] *)){padding-top:20px}.a .type-prose p:where(:not(.a [data-typography-scope], .a [data-typography-scope] *)){padding-bottom:30px}.b p:where(:not(.b [data-typography-scope], .b [data-typography-scope] *)){padding-top:7px}`;
    const unique = ['a1','a2'].map(c=>`.${c} p:where(:not(.${c} [data-typography-scope], .${c} [data-typography-scope] *)){padding-top:20px}.${c} .type-prose p:where(:not(.${c} [data-typography-scope], .${c} [data-typography-scope] *)){padding-bottom:30px}`).join('')+`.b1 p:where(:not(.b1 [data-typography-scope], .b1 [data-typography-scope] *)){padding-top:7px}`;
    for (const [name,css] of [['native',native],['naive-shared-theme-exclusion',naive],['unique-root-exclusion',unique]]) {
      await page.setContent(`<style>${css}</style>${rootHTML}`);
      result.scope[name] = await page.locator('#inner').evaluate(n=>({paddingTop:getComputedStyle(n).paddingTop,paddingBottom:getComputedStyle(n).paddingBottom}));
    }
    // A target-only theme marker leaves foreign ancestor context live, even
    // if every matching compound carries the same reusable theme marker.
    const stamped = rootHTML.replaceAll('class="type-prose"','class="type-prose" data-owner="a"').replace('id="inner"','id="inner" data-owner="a"');
    await page.setContent(`<style>.a .type-prose[data-owner=a] p[data-owner=a] {padding-bottom:30px}</style>${stamped}`);
    result.scope['reusable-theme-attributes-on-compounds'] = await page.locator('#inner').evaluate(n=>({paddingBottom:getComputedStyle(n).paddingBottom}));
    fs.writeFileSync(path.join(__dirname,'bounded-probe.json'),JSON.stringify(result,null,2)+'\n');
    console.log(JSON.stringify(result,null,2));
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
