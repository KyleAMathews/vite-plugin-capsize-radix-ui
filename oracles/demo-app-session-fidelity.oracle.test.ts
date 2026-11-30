/** Actual source-projected App receiver scopes preserve independently owned
 * resources and complete failure inventories. These controlled provider histories
 * enforce the adopted reliable receiving/cleanup gate; they do not measure fonts,
 * paint, browser behavior or real transport. Controlled unresolved body reads are
 * released by the history after one event-loop checkpoint; no elapsed-time bound
 * decides the result. Actual-App rendering remains a separate oracle.
 */
import vm from "node:vm"
import path from "node:path"
import os from "node:os"
import { createHash } from "node:crypto"
import ts from "typescript"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
const query = `./demo-app-source.ts?oracle-browser-source`
const source = (await import(query)).default as string
const sha = (value: string | Uint8Array) =>
  createHash(`sha256`).update(value).digest(`hex`)
function compile(name: string) {
  const tree = ts.createSourceFile(
    `app-session.ts`,
    source,
    ts.ScriptTarget.Latest,
    true
  )
  const fn = tree.statements.find(
    (n) => ts.isFunctionDeclaration(n) && n.name?.text === name
  )
  if (!fn) throw Error(`Missing actual receiver: ${name}`)
  return ts.transpileModule(
    `globalThis.run=(${fn.getText(tree).replace(/^export\s+/, ``)})`,
    {
      compilerOptions: {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.None,
      },
    }
  ).outputText
}
const compiledSession = compile(`openAppSession`),
  compiledBuild = compile(`buildReceivingApp`)
const gate = () => {
  let resolve!: (v: Buffer) => void
  const promise = new Promise<Buffer>((r) => {
    resolve = r
  })
  return { promise, resolve }
}
function inventory(value: unknown): string {
  if (value && typeof value === `object` && `errors` in value)
    return (
      String(value) +
      ` ` +
      Array.from((value as { errors: unknown[] }).errors)
        .map(inventory)
        .join(` `)
    )
  return String(value)
}
type H = {
  primary: `none` | `page` | `bootstrap`
  close: boolean
  bridge: boolean
  held: boolean
  request: `none` | `document` | `script` | `stylesheet` | `font`
  phase: `receiving` | `teardown`
  context: boolean
  writer: boolean
}
const cases: H[] = []
for (const primary of [`none`, `page`, `bootstrap`] as const)
  for (const close of [false, true])
    for (const bridge of [false, true])
      for (const held of primary === `none` ? [false, true] : [false])
        for (const request of primary === `none`
          ? ([`none`, `document`, `script`, `stylesheet`, `font`] as const)
          : ([`none`] as const))
          for (const writer of [false, true])
            for (const phase of request === `none`
              ? ([`receiving`] as const)
              : ([`receiving`, `teardown`] as const))
              for (const context of close && primary !== `page`
                ? [false, true]
                : [false])
                cases.push({
                  primary,
                  close,
                  bridge,
                  held,
                  request,
                  writer,
                  phase,
                  context,
                })
oracleProperty({
  id: `demo-app-session-fidelity`,
  owns: [`oracles/demo-app-source.ts#openAppSession`],
  law: {
    statement: `Every acquired App receiving resource has an independent cleanup attempt; failed setup retains primary and cleanup causes, failed-before-response requests remain visible, and pending response evidence cannot prevent bridge release after page teardown.`,
    authority: `Adopted reliable child/source/fault and independent first-failure cleanup gate, ORC010/012/014; enforcement only, no new Typography.js policy.`,
    limits: `Controlled setup/page/bridge/writer failure families and pending-body order; actual App and native runtime receiving are separate.`,
  },
  histories: {
    enumerated: cases,
    states: [`normal`, `page`, `bootstrap`, `held`, `request`, `combined`],
  },
  reached: (h) => [
    h.primary === `none` ? `normal` : h.primary,
    ...(h.held ? [`held`] : []),
    ...(h.request !== `none` ? [`request`] : []),
    ...(h.close && h.bridge ? [`combined`] : []),
  ],
  model: (h) => ({
    primary: h.primary === `none` ? null : `PRIMARY:${h.primary}`,
    page: h.primary !== `page`,
    required:
      h.primary === `none` &&
      h.phase === `receiving` &&
      [`document`, `script`, `stylesheet`].includes(h.request),
    context: h.primary !== `page` && h.close,
    request: h.primary === `none` && h.request !== `none`,
  }),
  driver: async (h, observe) => {
    const primaryFailure = Error(`PRIMARY:${h.primary}`)
    const handlers = new Map<string, (v: unknown) => void>(),
      errors: string[] = [],
      writes: unknown[] = []
    const attempted: string[] = [],
      origin = `http://controlled.invalid`,
      main = { url: () => origin + `/` }
    const contents = new Map([
      [`/index.html`, Buffer.from(`index`)],
      [`/app.js`, Buffer.from(`script`)],
      [`/style.css`, Buffer.from(`css`)],
    ])
    const app = {
      buildSHA256: `controlled`,
      identity: {
        manifest: Object.fromEntries(
          [...contents].map(([k, v]) => [k, sha(v)])
        ),
      },
      assets: contents,
    }
    const emitRequest = () => {
      if (h.request !== `none`)
        handlers.get(`requestfailed`)?.({
          url: () => origin + `/required.${h.request}`,
          method: () => `GET`,
          resourceType: () => h.request,
          failure: () => ({ errorText: `CONTROLLED:request` }),
        })
    }
    const page = {
      on: (name: string, callback: (v: unknown) => void) =>
        handlers.set(name, callback),
      mainFrame: () => main,
      context: () => ({
        close: async () => {
          attempted.push(`context`)
          if (h.context) throw Error(`CLOSE:context`)
        },
      }),
      addInitScript: async () => {
        if (h.primary === `bootstrap`) throw primaryFailure
      },
      close: async () => {
        attempted.push(`page`)
        if (h.close) throw Error(`CLOSE:page`)
      },
    }
    const bridge = {
      origin,
      endpoint: origin + `/rpc`,
      bootstrap: `controlled`,
      readClient: async () => ({ errors: [] }),
      stats: () => ({
        calls: [],
        errors: [],
        runtimeErrors: [],
        staticErrors: [],
      }),
      close: async () => {
        attempted.push(`bridge`)
        if (h.bridge) throw Error(`CLOSE:bridge`)
      },
    }
    const context = vm.createContext({
      randomUUID: () => `controlled`,
      expect: {
        getState: () => ({
          testPath: `/controlled/test.ts`,
          currentTestName: `controlled`,
        }),
      },
      inject: () => undefined,
      structuredClone,
      URL,
      path,
      digest: sha,
      mime: {},
      process: { env: { EDITOR_SOURCE_EVIDENCE: `/controlled/evidence` } },
      fs: {
        mkdir: async () => {},
        writeFile: async (_p: string, value: string) => {
          attempted.push(`writer`)
          if (h.writer) throw Error(`WRITE:evidence`)
          writes.push(JSON.parse(value))
        },
      },
      startBridge: async () => bridge,
      __oracleGaps: (globalThis as { __oracleGaps?: unknown }).__oracleGaps,
    })
    vm.runInContext(compiledSession, context)
    let caught: unknown,
      session:
        | {
            finish: (
              close: () => Promise<void>,
              observation: () => unknown
            ) => Promise<void>
          }
        | undefined
    const body = gate()
    let beforeRelease: string[] = []
    try {
      session = await context.run(
        app,
        async () => {
          if (h.primary === `page`) throw primaryFailure
          return page
        },
        h,
        errors,
        `paint`
      )
      handlers.get(`framenavigated`)!(main)
      const response = (key: string, type: string, promise: Promise<Buffer>) =>
        handlers.get(`response`)!({
          url: () => origin + (key === `/index.html` ? `/` : key),
          request: () => ({ method: () => `GET`, resourceType: () => type }),
          body: () => promise,
          status: () => 200,
        })
      response(
        `/index.html`,
        `document`,
        Promise.resolve(contents.get(`/index.html`)!)
      )
      response(`/app.js`, `script`, Promise.resolve(contents.get(`/app.js`)!))
      if (h.held) response(`/style.css`, `stylesheet`, body.promise)
      if (h.phase === `receiving`) emitRequest()
      const done = session!.finish(
        async () => {
          if (h.phase === `teardown`) emitRequest()
          await page.close()
        },
        () => ({ marker: `result` })
      )
      await new Promise<void>((resolve) => setImmediate(resolve))
      beforeRelease = [...attempted]
      body.resolve(contents.get(`/style.css`)!)
      await done
    } catch (e) {
      caught = e
      body.resolve(contents.get(`/style.css`)!)
    }
    observe(`scope`, {
      attempted,
      beforeRelease,
      errors,
      caught: inventory(caught),
      causeMatches:
        caught === primaryFailure ||
        (caught as { cause?: unknown })?.cause === primaryFailure,
      writes,
    })
  },
  check: (h, trace, m) => {
    const a = trace[0].value as {
      attempted: string[]
      beforeRelease: string[]
      errors: string[]
      caught: string
      causeMatches: boolean
      writes: { requestFailures?: unknown[] }[]
    }
    const fail = (s: string) => violation(`scope`, s, `receiving fidelity`)
    if (!a.attempted.includes(`bridge`)) return fail(`bridge cleanup missing`)
    if (m.page && !a.attempted.includes(`page`))
      return fail(`page cleanup missing`)
    if (a.attempted.filter((v) => v === `context`).length !== Number(m.context))
      return fail(`context cleanup attempt missing/extra`)
    if (m.primary) {
      if (!a.causeMatches) return fail(`original cause identity lost`)
      if (h.context && !a.caught.includes(`CLOSE:context`))
        return fail(`context cleanup failure lost`)
      if (!a.caught.includes(m.primary)) return fail(`primary lost:${a.caught}`)
      if (h.bridge && !a.caught.includes(`CLOSE:bridge`))
        return fail(`bridge cleanup failure lost:${a.caught}`)
      if (h.close && m.page && !a.caught.includes(`CLOSE:page`))
        return fail(`page cleanup failure lost:${a.caught}`)
    } else {
      if (a.caught !== `undefined`) return fail(`unexpected thrown:${a.caught}`)
      if (h.close && !a.errors.some((s) => s.includes(`CLOSE:page`)))
        return fail(`close failure lost`)
      if (h.bridge && !a.errors.some((s) => s.includes(`CLOSE:bridge`)))
        return fail(`bridge failure lost`)
      if (h.context && !a.errors.some((s) => s.includes(`CLOSE:context`)))
        return fail(`context failure lost`)
      if (h.writer && !a.errors.some((s) => s.includes(`WRITE:evidence`)))
        return fail(`writer failure lost`)
      if (h.held && !a.beforeRelease.includes(`bridge`))
        return fail(`bridge release waits for body evidence`)
      if (m.required !== a.errors.some((s) => s.startsWith(`request:`)))
        return fail(`required/noncritical request classification`)
      if (
        m.request &&
        !h.writer &&
        JSON.stringify(a.writes[0]?.requestFailures) !==
          JSON.stringify([
            {
              url: `http://controlled.invalid/required.${h.request}`,
              method: `GET`,
              type: h.request,
              failure: { errorText: `CONTROLLED:request` },
              phase: h.phase,
            },
          ])
      )
        return fail(`raw failed request metadata missing/wrong`)
    }
    return pass
  },
  calibrations: [
    {
      name: `bridge resource omitted`,
      law: `receiving fidelity`,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((t) => ({
          ...t,
          value: { ...(t.value as object), attempted: [] },
        })),
    },
  ],
})
const buildCases = ([`module`, `build`] as const).flatMap((primary) =>
  [false, true].map((cleanup) => ({ primary, cleanup }))
)
oracleProperty({
  id: `demo-app-build-fidelity`,
  owns: [`oracles/demo-app-source.ts#buildReceivingApp`],
  law: {
    statement: `After acquiring an isolated output directory, build/module failure attempts directory cleanup and retains the primary cause alongside a cleanup failure.`,
    authority: `Adopted independent first-failure cleanup and reliable receiving gate, ORC010/012/014.`,
    limits: `Controlled module/build failure and independent rm failure; full output identity is received by real App separately.`,
  },
  histories: { enumerated: buildCases },
  model: (h) => ({ primary: `PRIMARY:${h.primary}`, cleanup: h.cleanup }),
  driver: async (h, observe) => {
    const attempted: string[] = []
    const primaryFailure = Error(`PRIMARY:${h.primary}`)
    const context = vm.createContext({
      native: `/controlled/native-inputs.ts`,
      received: `controlled source`,
      process: { env: {} },
      fs: {
        mkdtemp: async () => `/controlled/output`,
        rm: async () => {
          attempted.push(`rm`)
          if (h.cleanup) throw Error(`CLOSE:rm`)
        },
      },
      os,
      path,
      require: () => {
        if (h.primary === `module`) throw primaryFailure
        return {
          build: async () => {
            throw primaryFailure
          },
        }
      },
      __oracleGaps: (globalThis as { __oracleGaps?: unknown }).__oracleGaps,
    })
    vm.runInContext(compiledBuild, context)
    let caught: unknown
    try {
      await context.run()
    } catch (e) {
      caught = e
    }
    observe(`build`, {
      attempted,
      caught: inventory(caught),
      causeMatches:
        caught === primaryFailure ||
        (caught as { cause?: unknown })?.cause === primaryFailure,
    })
  },
  check: (_h, trace, m) => {
    const a = trace[0].value as {
      attempted: string[]
      caught: string
      causeMatches: boolean
    }
    return a.causeMatches &&
      a.attempted.includes(`rm`) &&
      a.caught.includes(m.primary) &&
      (!m.cleanup || a.caught.includes(`CLOSE:rm`))
      ? pass
      : violation(`build`, JSON.stringify(a), `receiving fidelity`)
  },
  calibrations: [
    {
      name: `directory cleanup omitted`,
      law: `receiving fidelity`,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((t) => ({
          ...t,
          value: { ...(t.value as object), attempted: [] },
        })),
    },
  ],
})
