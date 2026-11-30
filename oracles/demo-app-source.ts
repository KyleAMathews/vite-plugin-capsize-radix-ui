/** Receiving seam for the real two-stage Vite demo; no alternate App fixture. */
import { createHash, randomUUID } from "node:crypto"
import { createRequire } from "node:module"
import fs from "node:fs/promises"
import { readFileSync } from "node:fs"
import os from "node:os"
import path from "node:path"
import { expect, inject } from "vitest"
import type { Page, Response } from "playwright"
import type { Plugin } from "vite"
import { startBridge } from "./browser-source-bridge.mjs"
const require = createRequire(import.meta.url)
const repo = path.resolve(`.`)
const native = path.join(repo, `src/typography/native-inputs.ts`)
const sourceQuery = `../src/typography/native-inputs.ts?oracle-browser-source`
const projected = (await import(sourceQuery)).default as string
const received = process.env.EDITOR_NATIVE_SOURCE
  ? readFileSync(process.env.EDITOR_NATIVE_SOURCE, `utf8`)
  : projected
const digest = (bytes: string | Uint8Array) =>
  createHash(`sha256`).update(bytes).digest(`hex`)
const mime: Record<string, string> = {
  ".html": `text/html`,
  ".js": `text/javascript`,
  ".mjs": `text/javascript`,
  ".css": `text/css`,
  ".json": `application/json`,
  ".woff2": `font/woff2`,
  ".ttf": `font/ttf`,
  ".otf": `font/otf`,
  ".svg": `image/svg+xml`,
}
type Stage = {
  loads: string[]
  projectedLoads: Record<string, string[]>
  config?: unknown
  graph: unknown[]
  inputs: Record<string, string>
}
type App = Awaited<ReturnType<typeof buildReceivingApp>>
async function files(root: string, base = root): Promise<string[]> {
  const out: string[] = []
  for (const entry of await fs.readdir(base, { withFileTypes: true })) {
    const file = path.join(base, entry.name)
    if (entry.isDirectory()) out.push(...(await files(root, file)))
    else if (entry.isFile()) out.push(file)
  }
  return out.sort()
}
export async function buildReceivingApp(
  additionalSources: ReadonlyMap<string, string> = new Map()
) {
  if (additionalSources.has(native))
    throw Error(`Use EDITOR_NATIVE_SOURCE for the native editor source`)
  const sources = new Map([[native, received], ...additionalSources])
  // Skipping a build has no identity proof and could silently serve clean code.
  if (process.env.DEMO_SKIP_BUILD || process.env.ORACLE_DEMO_ROOT)
    throw Error(`Mutation-aware App receiving requires its own isolated build`)
  const out = await fs.mkdtemp(path.join(os.tmpdir(), `typography-app-source-`))
  const stages: Record<string, Stage> = {}
  try {
    const { build } = require(`../demo/build.cjs`)
    await build({
      outDir: out,
      pluginsForStage: (name: string): Plugin[] => {
        const stage: Stage = (stages[name] = {
          loads: [],
          projectedLoads: {},
          graph: [],
          inputs: {},
        })
        return [
          {
            name: `oracle-actual-app-source-${name}`,
            enforce: `pre`,
            configResolved(config) {
              stage.config = {
                root: config.root,
                base: config.base,
                plugins: config.plugins.map((p) => p.name),
                aliases: config.resolve.alias,
                build: {
                  outDir: config.build.outDir,
                  emptyOutDir: config.build.emptyOutDir,
                },
              }
            },
            load(id) {
              const file = id.split(`?`)[0]
              const source = sources.get(file)
              if (source === undefined) return
              if (file === native) stage.loads.push(id)
              ;(stage.projectedLoads[file] ??= []).push(id)
              return { code: source, map: null }
            },
            async generateBundle() {
              for (const id of [...this.getModuleIds()].sort()) {
                const info = this.getModuleInfo(id)!
                stage.graph.push({
                  id,
                  imports: info.importedIds,
                  dynamic: info.dynamicallyImportedIds,
                  transformedSHA256:
                    info.code === null ? null : digest(info.code),
                })
              }
              const inputs = new Set([
                ...this.getWatchFiles(),
                `demo/build.cjs`,
                `demo/vite.config.ts`,
                `demo/protected-input-fonts.ts`,
                `demo/tailwind-preview.ts`,
                `package.json`,
                `pnpm-lock.yaml`,
                `example/package.json`,
                `example/pnpm-lock.yaml`,
              ])
              for (const file of [...inputs].sort()) {
                const full = path.resolve(file.split(`?`)[0])
                try {
                  if ((await fs.stat(full)).isFile())
                    stage.inputs[full] = digest(await fs.readFile(full))
                } catch (e) {
                  if ((e as NodeJS.ErrnoException).code !== `ENOENT`) throw e
                }
              }
            },
          },
        ]
      },
    })
    for (const name of [`app`, `modules`])
      for (const file of sources.keys())
        if (stages[name]?.projectedLoads[file]?.length !== 1)
          throw Error(
            `Expected exactly one projected module ${file} in ${name}: ${JSON.stringify(stages[name]?.projectedLoads[file])}`
          )
    const assets = new Map<string, Buffer>(),
      manifest: Record<string, string> = {}
    for (const file of await files(out)) {
      const key = `/` + path.relative(out, file).split(path.sep).join(`/`)
      const bytes = await fs.readFile(file)
      assets.set(key, bytes)
      manifest[key] = digest(bytes)
    }
    if (
      !assets.has(`/index.html`) ||
      !assets.has(`/engine.js`) ||
      !assets.has(`/browser.js`)
    )
      throw Error(`Incomplete actual App artifact`)
    const identity = {
      sourceSHA256: digest(readFileSync(native)),
      receivedSHA256: digest(received),
      receivingSource:
        process.env.EDITOR_NATIVE_SOURCE ?? `vite-projected-current-copy`,
      instrumented: received.includes(`globalThis.__oracleGaps`),
      projectedSources: Object.fromEntries(
        [...sources].map(([file, source]) => [
          file,
          {
            sourceSHA256: digest(readFileSync(file)),
            receivedSHA256: digest(source),
            instrumented: source.includes(`globalThis.__oracleGaps`),
          },
        ])
      ),
      node: process.version,
      stages,
      manifest,
      inputClosure: `Rollup graphs/watch files plus build/config/plugin/lock inputs and all emitted/copied fixtures; not a complete dependency/toolchain closure`,
    }
    const buildSHA256 = digest(JSON.stringify(identity))
    return {
      identity,
      buildSHA256,
      assets,
      out,
      close: () => fs.rm(out, { recursive: true, force: true }),
    }
  } catch (error) {
    try {
      await fs.rm(out, { recursive: true, force: true })
    } catch (cleanup) {
      throw new AggregateError(
        [error, cleanup],
        `App build and cleanup failed`,
        { cause: error }
      )
    }
    throw error
  }
}

/** One registry, fresh page, document epoch and evidence receipt per history. */
export async function openAppSession(
  app: App,
  acquire: () => Promise<Page>,
  history: unknown,
  errors: string[],
  kind: string
) {
  const invocation = randomUUID(),
    state = expect.getState()
  const provided = (inject as (key: string) => unknown)(`oracleGaps`) as
    | { mutant?: number | null; units?: Record<string, unknown> }
    | undefined
  const identity = {
    schema: 1,
    invocation,
    kind,
    history: structuredClone(history),
    copy: state.testPath,
    test: state.currentTestName,
    context: structuredClone(
      provided?.units
        ? provided.units[state.testPath ?? ``]
        : (provided ?? null)
    ),
    buildSHA256: app.buildSHA256,
  }
  let phase = `receiving`
  const requestFailures: unknown[] = []
  const served: unknown[] = [],
    responses: unknown[] = [],
    documents: string[] = [],
    responseErrors: string[] = [],
    pending = new Set<Promise<void>>()
  const bridge = await startBridge({
    serveStatic: async (request, response) => {
      const pathname = new URL(request.url ?? `/`, `http://local`).pathname
      const key = pathname === `/` ? `/index.html` : pathname
      const bytes = app.assets.get(key)
      if (!bytes) {
        served.push({ path: pathname, method: request.method, status: 404 })
        response.writeHead(404).end()
        return
      }
      const sha256 = digest(bytes)
      if (sha256 !== app.identity.manifest[key])
        throw Error(`Static artifact changed: ${key}`)
      served.push({
        path: pathname,
        key,
        method: request.method,
        status: 200,
        sha256,
      })
      response.writeHead(200, {
        "content-type": mime[path.extname(key)] ?? `application/octet-stream`,
      })
      response.end(request.method === `HEAD` ? undefined : bytes)
    },
  })
  let page!: Page
  try {
    page = await acquire()
    page.on(`pageerror`, (e) => errors.push(`page:${e}`))
    page.on(`requestfailed`, (request) => {
      const failed = {
        url: request.url(),
        method: request.method(),
        type: request.resourceType(),
        failure: request.failure(),
        phase,
      }
      requestFailures.push(failed)
      if (
        phase === `receiving` &&
        [`document`, `script`, `stylesheet`].includes(failed.type)
      )
        errors.push(`request:${JSON.stringify(failed)}`)
    })
    page.on(`framenavigated`, (frame) => {
      if (frame !== page.mainFrame())
        errors.push(`document:unexpected subframe`)
      else {
        documents.push(frame.url())
        if (documents.length !== 1)
          errors.push(`document:unexpected navigation`)
      }
    })
    page.on(`response`, (response: Response) => {
      if (
        response.request().method() === `POST` &&
        response.url() === bridge.endpoint
      )
        return
      const task = (async () => {
        const resource = new URL(response.url())
        if (resource.origin !== bridge.origin)
          throw Error(`Unexpected external response: ${response.url()}`)
        const key =
          resource.pathname === `/` ? `/index.html` : resource.pathname
        const bytes = await response.body(),
          sha256 = digest(bytes)
        responses.push({
          url: response.url(),
          key,
          status: response.status(),
          sha256,
          type: response.request().resourceType(),
        })
        if (response.status() !== 200 || sha256 !== app.identity.manifest[key])
          throw Error(
            `Received artifact mismatch: ${key} (${response.status()})`
          )
      })().catch((e) => {
        responseErrors.push(String(e))
      })
      pending.add(task)
      void task.finally(() => pending.delete(task))
    })
    await page.addInitScript(bridge.bootstrap)
  } catch (error) {
    const cleanup: unknown[] = []
    phase = `teardown`
    try {
      await page?.close()
    } catch (e) {
      cleanup.push(e)
      errors.push(`page acquisition cleanup:${e}`)
      try {
        await page.context().close()
      } catch (e) {
        cleanup.push(e)
        errors.push(`context acquisition cleanup:${e}`)
      }
    }
    try {
      await bridge.close()
    } catch (e) {
      cleanup.push(e)
      errors.push(`bridge acquisition cleanup:${e}`)
    }
    if (cleanup.length)
      throw new AggregateError(
        [error, ...cleanup],
        `App page acquisition and cleanup failed`,
        { cause: error }
      )
    throw error
  }
  const join = async () => {
    while (pending.size) await Promise.all([...pending])
  }
  let client: unknown = null,
    clientRead = false
  return {
    page,
    url: bridge.origin + `/`,
    // A mode handoff may remove a stylesheet. Receive its response body while
    // that document resource still exists in older Chromium's protocol store.
    settleResponses: join,
    async finish(closePage: () => Promise<void>, observation: () => unknown) {
      try {
        client = await bridge.readClient(page)
        clientRead = true
      } catch (e) {
        errors.push(`client:${e}`)
      }
      phase = `teardown`
      try {
        await closePage()
      } catch (e) {
        errors.push(`close:${e}`)
        try {
          await page.context().close()
        } catch (e) {
          errors.push(`context close:${e}`)
        }
      }
      // Keep RPC alive through page/context destruction. Independent server
      // release must not wait for a failed/held response evidence read.
      const closingBridge = Promise.resolve()
        .then(() => bridge.close())
        .catch((e) => {
          errors.push(`bridge close:${e}`)
        })
      await Promise.all([join(), closingBridge])
      const stats = bridge.stats()
      for (const [channel, values] of Object.entries({
        transport: stats.errors,
        runtime: stats.runtimeErrors,
        static: stats.staticErrors,
        response: responseErrors,
        client: clientRead ? (client as { errors: unknown[] }).errors : [],
      }))
        for (const value of values)
          errors.push(`${channel}:${JSON.stringify(value)}`)
      if (documents.length !== 1 || documents[0] !== bridge.origin + `/`)
        errors.push(`document:missing or wrong App document`)
      if (
        !responses.some((r) => (r as { key: string }).key === `/index.html`) ||
        !responses.some((r) => (r as { type: string }).type === `script`)
      )
        errors.push(`response:missing actual App document/script`)
      const directory = process.env.EDITOR_SOURCE_EVIDENCE
      if (directory) {
        try {
          await fs.mkdir(directory, { recursive: true })
          await fs.writeFile(
            path.join(directory, `${invocation}-app.json`),
            JSON.stringify(
              {
                ...identity,
                build: app.identity,
                bridge: stats,
                client,
                documents,
                served,
                responses,
                requestFailures,
                errors: [...errors],
                observation: observation(),
              },
              null,
              2
            ),
            { flag: `wx` }
          )
        } catch (e) {
          errors.push(`evidence:${e}`)
        }
      }
      return {
        responses: structuredClone(responses) as {
          key: string
          status: number
          sha256: string
          type: string
        }[],
      }
    },
  }
}
