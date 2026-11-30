/**
 * This oracle owns exact static appearance extraction and the public build
 * entry's ESM/CommonJS receiving paths. A caller gets actual lowercase bounds
 * and fixed frequency-weighted visible glyph width from its supplied bytes.
 *
 * ```ts
 * await measureFontSource(staticAsset) // → source-bound latin-prose-ui-v1 measurements
 * await measureFontSource(mismatchedBytes) // → unverified with a reason
 * import(buildEntry) // → usable in ESM and CommonJS
 * ```
 * Advance width includes sidebearings; the sizing corpus uses bounding boxes
 * instead. For every supported exact resource, extraction preserves face/source
 * identity and measures ASCII letters/digits in the frozen 238-character corpus.
 * For every missing/mismatched/unparseable/unsupported premise, it reports
 * unverified rather than publishing a score. For both public module formats,
 * the measurement and existing compilation entry points remain callable.
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23: provisional blended
 * sizing, exact measurement provenance and optional source compilation.
 *
 * Independently parsed source outlines in code-font-inputs predict the returned
 * record; no production extraction or normalization helper predicts it. Built
 * receiving bundles the actual public entry, then loads it in a fresh Node
 * process. Real static normal/italic resources and declared-invalid controls
 * are enumerated. This does not discover missing assets or select browser faces;
 * variable/collection inputs and preadjusted sources remain unsupported.
 */
import type { FontSourceAsset } from "../src/typography/font-source-build"
import { buildSync } from "esbuild"
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { createHash } from "node:crypto"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import { measureFontSource } from "../src/typography/font-source-build"
import { codeAnchors, codeFontSources } from "./code-font-inputs"
const sources = codeFontSources()
const faults = [
  `none`,
  `no-bytes`,
  `resource`,
  `parser`,
  `incomplete-corpus`,
  `variable`,
  `collection`,
  `prior-adjustment`,
  `blank-family`,
  `weight-zero`,
] as const
const histories = {
  enumerated: sources.flatMap((source, index) =>
    faults.map((fault) => ({ source, index, fault }))
  ),
  states: [...faults],
}
oracleProperty({
  id: `font-source-measure`,
  owns: [`src/typography/font-source-measure.ts#measureFontSource`],
  law: {
    statement: `Every supported exact static source yields original face identity and actual x/visible-width measurements for the fixed corpus; unusable premises remain visibly unverified.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23: provisional resizing and exact-source evidence.`,
    limits: `Exact static fixture bytes, declared malformed input controls; parser trusted, no variable/collection instance interpolation.`,
  },
  histories,
  reached: (h) => [h.fault],
  model: (h) => ({
    ready: h.fault === `none`,
    expected: codeAnchors.find(
      (f) =>
        f.family === h.source.family &&
        f.weight === h.source.weight &&
        f.style === h.source.style
    )!,
  }),
  driver: async (h, observe) => {
    try {
      let bytes: Buffer | undefined = Buffer.from(h.source.base64, `base64`)
      if (h.fault === `parser`) bytes = Buffer.from(`broken font`)
      if (h.fault === `incomplete-corpus`)
        bytes = fs.readFileSync(
          `example/node_modules/@fontsource/inter/files/inter-latin-ext-400-normal.woff2`
        )
      const resource =
        h.fault === `resource`
          ? `sha256:wrong`
          : `sha256:${createHash(`sha256`).update(bytes).digest(`hex`)}`
      if (h.fault === `no-bytes`) bytes = undefined
      const asset: FontSourceAsset = {
        family: h.fault === `blank-family` ? ` ` : h.source.family,
        weight: h.fault === `weight-zero` ? 0 : h.source.weight,
        style: h.source.style,
        resource,
        bytes,
        instance:
          h.fault === `variable`
            ? `variable`
            : h.fault === `collection`
              ? `collection`
              : (`static` as const),
        descriptors:
          h.fault === `prior-adjustment` ? { sizeAdjust: 1.2 } : undefined,
      }
      const before = structuredClone(asset)
      const result = await measureFontSource(asset)
      observe(`measurement`, {
        ...result,
        requestedResource: resource,
        immutable:
          JSON.stringify(structuredClone(asset)) === JSON.stringify(before),
      })
    } catch (error) {
      observe(`measurement`, { error: String(error) })
    }
  },
  check: (_h, trace, m) => {
    const o = trace[0]?.value as {
      status: string
      measurement?: typeof m.expected
      reason?: string
      resource?: string
      requestedResource?: string
      immutable?: boolean
    }
    const fail = (s: string) =>
      violation(`measurement`, s, `source measurement`)
    if (!o?.immutable) return fail(`measurement mutated its input`)
    if (!m.ready)
      return o?.status === `unverified` &&
        o.resource === o.requestedResource &&
        !!o.reason
        ? pass
        : fail(`invalid source certified`)
    const f = o?.measurement,
      e = m.expected
    if (o?.status !== `ready` || !f)
      return fail(`valid static source not measured`)
    for (const key of [
      `family`,
      `weight`,
      `style`,
      `resource`,
      `synthesis`,
      `xHeight`,
      `capHeight`,
      `unitsPerEm`,
    ] as const)
      if (f[key] !== e[key]) return fail(`exact source field differs: ${key}`)
    return f.appearance?.metric === `latin-prose-ui-v1` &&
      Math.abs(f.appearance.meanGlyphWidth - e.appearance.meanGlyphWidth) < 1e-9
      ? pass
      : fail(`fixed corpus visible width differs`)
  },
  calibrations: [
    {
      name: `borrowed width`,
      law: `source measurement`,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((t) => ({
          ...t,
          value: {
            ...(t.value as object),
            measurement: {
              ...(t.value as { measurement: object }).measurement,
              appearance: { metric: `latin-prose-ui-v1`, meanGlyphWidth: 1 },
            },
          },
        })),
    },
  ],
})
oracleProperty({
  id: `font-source-measure-built-entry`,
  owns: [`src/typography/font-source-measure.ts`],
  law: {
    statement: `Both built public module formats expose usable measurement and existing compilation entry points.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23: source compiler usage remains available in published package.`,
    limits: `Node on current OS, esbuild production-format receiving; does not install a remote package.`,
  },
  histories: { enumerated: [`cjs`, `esm`] as const, states: [`cjs`, `esm`] },
  reached: (h) => [h],
  model: () => ({ status: `ready` }),
  driver: (format, observe) => {
    const file = path.resolve(
      `prototype/dist/measure-entry.${format === `cjs` ? `cjs` : `mjs`}`
    )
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
      const source = sources[0],
        f = codeAnchors.find(
          (f) =>
            f.family === source.family &&
            f.weight === source.weight &&
            f.style === source.style
        )!
      const script = `const api=${format === `cjs` ? `require(${JSON.stringify(file)})` : `await import(${JSON.stringify(file)})`}; const asset=${JSON.stringify({ ...source, base64: undefined, resource: f.resource, instance: `static` })};asset.bytes=Buffer.from(${JSON.stringify(source.base64)},'base64');const result=await api.measureFontSource(asset);const compiled=api.compileFontSource(asset,[result.measurement]);console.log(JSON.stringify({status:result.status,compiled:compiled.status}))`
      const call = spawnSync(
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
        exit: call.status,
        output: call.stdout.trim(),
        error: call.stderr,
      })
    } catch (error) {
      observe(`entry`, { error: String(error) })
    } finally {
      fs.rmSync(file, { force: true })
    }
  },
  check: (_h, trace, m) => {
    const o = trace[0]?.value as { exit: number; output: string }
    return o?.exit === 0 &&
      o.output === JSON.stringify({ status: m.status, compiled: m.status })
      ? pass
      : violation(`entry`, `built public entry failed`, `module receiving`)
  },
  calibrations: [
    {
      name: `missing export`,
      law: `module receiving`,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((t) => ({
          ...t,
          value: { ...(t.value as object), exit: 1 },
        })),
    },
  ],
})
