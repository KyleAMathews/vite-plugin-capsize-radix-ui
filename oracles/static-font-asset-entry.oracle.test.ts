/**
 * This oracle owns the optional preparation API's Node receiving path at the
 * built public build entry. Both module formats expose it alongside the existing
 * byte-preserving compiler without a document or application runtime.
 *
 * ```ts
 * import('vite-plugin-capsize-radix/typography/build') // → callable selected preparation
 * require('vite-plugin-capsize-radix/typography/build') // → callable selected preparation
 * ```
 * For each module format, a fresh Node process can prepare and measure a static
 * source and the existing compiler still embeds the original bytes unchanged.
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-28: optional build-only
 * preparation and unchanged source compiler, docs/overnight-plan-20261128.md.
 * The source model is independently parsed real Josefin Sans; its SHA identifies
 * the bytes that the compiler must embed. This covers Node receiving on this
 * host, not package installation, browser loading or native paint.
 */
import { buildSync } from "esbuild"
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import { sourceInputs } from "./static-font-asset-model"

oracleProperty({
  id: `static-font-asset-built-entry`,
  owns: [`src/typography/static-font-asset.ts#prepareStaticFontAsset`],
  law: {
    statement: `Both built module formats expose preparation in fresh Node and preserve byte-compilation of original sources.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-28: build-only selected asset preparation, unchanged compiler.`,
    limits: `Current-host esbuild receiving, not packed installation or a browser.`,
  },
  histories: { enumerated: [`cjs`, `esm`] as const, states: [`cjs`, `esm`] },
  reached: (h) => [h],
  model: () => ({
    prepared: `ready`,
    compiled: `ready`,
    originalBytesPreserved: true,
  }),
  driver: (format, observe) => {
    const folder = fs.mkdtempSync(path.resolve(`.asset-entry-`)),
      file = path.join(folder, `build.${format === `cjs` ? `cjs` : `mjs`}`)
    try {
      buildSync({
        entryPoints: [`src/typography/font-source-build.ts`],
        outfile: file,
        bundle: true,
        packages: `external`,
        format,
        platform: `node`,
        logLevel: `silent`,
      })
      const source = sourceInputs.find(
        (f) =>
          f.family === `josefin-sans` &&
          f.weight === 400 &&
          f.style === `normal`
      )!
      const script = `const api=${format === `cjs` ? `require(${JSON.stringify(file)})` : `await import(${JSON.stringify(file)})`};const source=${JSON.stringify(source)};source.bytes=Buffer.from(source.base64,'base64');const prepared=await api.prepareStaticFontAsset(source,{strategy:'experimental-upm-v1'});const evidence=await api.measureFontSource(source);const compiled=api.compileFontSource(source,[evidence.measurement]);const embedded=compiled.css?.match(/base64,([^"]+)/)?.[1];console.log(JSON.stringify({prepared:prepared.status,compiled:compiled.status,originalBytesPreserved:embedded===source.base64}));`
      const r = spawnSync(
        process.execPath,
        [
          `--input-type=${format === `cjs` ? `commonjs` : `module`}`,
          `-e`,
          format === `cjs`
            ? `(async()=>{${script}})().catch(e=>{console.error(e);process.exitCode=1})`
            : script,
        ],
        { encoding: `utf8`, timeout: 30000 }
      )
      observe(`entry`, {
        exit: r.status,
        output: r.stdout.trim(),
        error: r.stderr,
      })
    } catch (error) {
      observe(`entry`, { error: String(error) })
    } finally {
      fs.rmSync(folder, { recursive: true, force: true })
    }
  },
  check: (_h, trace, m) => {
    const o = trace[0]?.value as {
      exit: number
      output: string
      error?: string
    }
    return o?.exit === 0 && o.output === JSON.stringify(m) && !o.error
      ? pass
      : violation(
          `entry`,
          `Node receiving or byte-preserving compiler failed`,
          `Node build receiving`
        )
  },
  calibrations: [
    {
      name: `missing build export`,
      law: `Node build receiving`,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((t) => ({
          ...t,
          value: { ...(t.value as object), exit: 1 },
        })),
    },
  ],
})
