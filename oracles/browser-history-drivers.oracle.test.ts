/**
 * This oracle owns resource acquisition and failure reporting in the build-backed
 * integration/code/native-input/prose drivers. Cancelling a held fixture build
 * cannot launch a browser after final teardown, and a render failure survives a
 * separate fixture-clear failure.
 *
 * ```ts
 * renderIntegration(plan, signal) // → cancelled build acquires no later browser
 * renderIntegration(plan) // → mount and clear failures both remain visible
 * ```
 * A build can outlive both its call and suite teardown. Ownership must be checked
 * before obtaining a browser, even when no Page has been registered yet.
 * For every cancelled pending build, releasing it during final teardown leaves
 * no unclosed browser. For every integration mount/clear fault combination, the
 * result retains each fault independently. Decision by Kyle Mathews (GitHub
 * KyleAMathews), 2026-11-22: isolate timeouts, release resources and preserve
 * primary/cleanup diagnostics.
 *
 * Models count live browser handles from authored event order and predict fault
 * messages from independent booleans. Controlled Vite/Playwright collaborators
 * supply held builds and render/clear faults to the actual instrumented drivers.
 * A single event-loop turn drains ready promises before held work is released.
 * Limits: no font layout, real-browser shutdown or native-editor paint claims.
 */
import fc from "fast-check"
import { vi } from "vitest"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
const gate = () => {
  let resolve!: () => void
  const promise = new Promise<void>((done) => {
    resolve = done
  })
  return { promise, resolve }
}
const buildHistory = fc.record({
  driver: fc.constantFrom(`integration`, `code`, `native`, `prose`),
  token: fc.integer({ min: 0, max: 100000 }),
})
type B = typeof buildHistory extends fc.Arbitrary<infer T> ? T : never
async function imports() {
  vi.doMock(`./code-font-inputs`, () => ({
    codeAnchors: {},
    codeFontSources: () => [],
  }))
  vi.doMock(`./integration-compiler`, () => ({
    compileIntegration: () => ({}),
    referenceRequests: () => [],
  }))
  vi.doMock(`./font-fixtures`, () => ({
    fontSources: () => [],
    outlineAnchor: () => ({}),
  }))
  vi.doMock(`../src/typography/typography`, () => ({ Typography: class {} }))
  vi.doMock(`../src/typography/mui`, () => ({
    createMuiThemeOptions: () => ({ status: `ready`, options: {} }),
  }))
  vi.doMock(`../src/typography/radix`, () => ({
    createRadixThemeOptions: () => ({
      status: `ready`,
      rootProps: {},
      css: ``,
    }),
  }))
  vi.doMock(`./integration-prose-plan`, () => ({
    prosePhases: () => [],
    proseProps: () => ({}),
  }))
}
function unmock() {
  for (const path of [
    `vite`,
    `playwright`,
    `./code-font-inputs`,
    `./integration-compiler`,
    `./font-fixtures`,
    `../src/typography/typography`,
    `../src/typography/mui`,
    `../src/typography/radix`,
    `./integration-prose-plan`,
  ])
    vi.doUnmock(path)
}
oracleProperty({
  id: `browser-history-build-ownership`,
  owns: [
    `oracles/integration-browser-driver.ts#initialize`,
    `oracles/code-browser-driver.ts#initialize`,
    `oracles/native-input-driver.ts#initialize`,
    `oracles/integration-prose-driver.ts#initialize`,
  ],
  law: {
    statement: `Cancelled pending builds cannot leave newly acquired browser resources after final teardown.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-22: cancelled histories release resources and cannot contaminate later work.`,
    limits: `Controlled Vite build and browser host, four actual drivers. No font rendering or browser shutdown certification.`,
  },
  histories: {
    arbitrary: buildHistory,
    runs: 25,
    fixedSeeds: [20261122],
    bases: 1,
    states: [`integration`, `code`, `native`, `prose`],
    constructed: ([`integration`, `code`, `native`, `prose`] as const).map(
      (driver) => ({
        name: driver,
        enters: [driver],
        build: (h: B): B => ({ ...h, driver }),
      })
    ),
  },
  model: () => ({ live: 0 }),
  reached: (h) => [h.driver],
  driver: async (h, observe) => {
    vi.resetModules()
    const entered = gate(),
      release = gate()
    const hosts: Array<{ closed: boolean }> = []
    const reason = new Error(`cancel-${h.token}`),
      controller = new AbortController()
    let cancelled = false
    await imports()
    vi.doMock(`vite`, () => ({
      build: async () => {
        entered.resolve()
        await release.promise
        return { output: [] }
      },
    }))
    vi.doMock(`playwright`, () =>
      Object.fromEntries(
        [`chromium`, `firefox`, `webkit`].map((engine) => [
          engine,
          {
            launch: async () => {
              const host = { closed: false }
              hosts.push(host)
              return {
                newPage: async () => {
                  throw new Error(`cancelled setup obtained a page`)
                },
                close: async () => {
                  host.closed = true
                },
              }
            },
          },
        ])
      )
    )
    let close!: () => Promise<void>
    try {
      const api =
        h.driver === `integration`
          ? await import(`./integration-browser-driver`)
          : h.driver === `code`
            ? await import(`./code-browser-driver`)
            : h.driver === `native`
              ? await import(`./native-input-driver`)
              : await import(`./integration-prose-driver`)
      const record = api as unknown as Record<
        string,
        (...args: unknown[]) => Promise<unknown>
      >
      const names = {
        integration: [`renderIntegration`, `closeIntegrationBrowser`],
        code: [`renderCode`, `closeCodeBrowser`],
        native: [`renderNativeInputs`, `closeNativeInputs`],
        prose: [`renderProse`, `closeProseBrowser`],
      }[h.driver as `integration`]
      close = () => record[names[1]]().then(() => undefined)
      const running = record[names[0]]({}, controller.signal).then(
        () => undefined,
        (error) => {
          cancelled = error === reason
        }
      )
      await entered.promise
      controller.abort(reason)
      await running
      const closing = close()
      await new Promise<void>((done) => setImmediate(done))
      release.resolve()
      await closing
      await new Promise<void>((done) => setImmediate(done))
      observe(`teardown`, {
        cancelled,
        live: hosts.filter((host) => !host.closed).length,
      })
    } catch (error) {
      observe(`teardown`, { cancelled, live: -1, error: String(error) })
    } finally {
      release.resolve()
      if (close) await close()
      unmock()
    }
  },
  check: (_h, trace, expected) => {
    const o = trace.find((entry) => entry.checkpoint === `teardown`)?.value as
      | { cancelled: boolean; live: number; error?: string }
      | undefined
    return o?.cancelled && !o.error && o.live === expected.live
      ? pass
      : violation(`teardown`, JSON.stringify(o), `build ownership`)
  },
  calibrations: [
    {
      name: `late orphan browser`,
      law: `build ownership`,
      history: { constructed: `integration` },
      corrupt: (trace) =>
        trace.map((entry) => ({
          ...entry,
          value: { ...(entry.value as object), live: 1 },
        })),
    },
  ],
})
const faultHistory = fc.record({
  primary: fc.boolean(),
  cleanup: fc.boolean(),
  token: fc.integer({ min: 0, max: 100000 }),
})
type F = typeof faultHistory extends fc.Arbitrary<infer T> ? T : never
oracleProperty({
  id: `browser-history-driver-failures`,
  owns: [`oracles/integration-browser-driver.ts#renderIntegration`],
  law: {
    statement: `Each integration mount or clear failure remains visible when both occur in one history.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-22: preserve primary failures alongside cleanup diagnostics.`,
    limits: `Controlled mount/clear on actual integration driver; no font layout.`,
  },
  histories: {
    arbitrary: faultHistory,
    runs: 25,
    fixedSeeds: [20261122],
    bases: 1,
    states: [`mount`, `clear`, `both`, `clean`],
    constructed: [
      {
        name: `mount`,
        enters: [`mount`],
        build: (h: F): F => ({ ...h, primary: true, cleanup: false }),
      },
      {
        name: `clear`,
        enters: [`clear`],
        build: (h: F): F => ({ ...h, primary: false, cleanup: true }),
      },
      {
        name: `both`,
        enters: [`both`, `mount`, `clear`],
        build: (h: F): F => ({ ...h, primary: true, cleanup: true }),
      },
      {
        name: `clean`,
        enters: [`clean`],
        build: (h: F): F => ({ ...h, primary: false, cleanup: false }),
      },
    ],
  },
  model: (h) => ({ primary: h.primary, cleanup: h.cleanup }),
  reached: (h) => [
    ...(h.primary ? [`mount`] : []),
    ...(h.cleanup ? [`clear`] : []),
    ...(h.primary && h.cleanup ? [`both`] : []),
    ...(!h.primary && !h.cleanup ? [`clean`] : []),
  ],
  driver: async (h, observe) => {
    vi.resetModules()
    await imports()
    const page = {
      on() {},
      off() {},
      // The drivers read the launched engine through page.context().browser().
      context: () => ({ browser: () => null }),
      async close() {},
      async setContent() {},
      async addStyleTag() {},
      async addScriptTag() {},
      async setViewportSize() {},
      async evaluate(fn: unknown) {
        const source = String(fn)
        if (source.includes(`.mount(`)) {
          if (h.primary) throw new Error(`PRIMARY_${h.token}`)
          return {}
        }
        if (source.includes(`.clear(`) && h.cleanup)
          throw new Error(`CLEANUP_${h.token}`)
      },
    }
    vi.doMock(`vite`, () => ({ build: async () => ({ output: [] }) }))
    vi.doMock(`playwright`, () =>
      Object.fromEntries(
        [`chromium`, `firefox`, `webkit`].map((engine) => [
          engine,
          {
            launch: async () => ({
              newPage: async () => page,
              close: async () => {},
            }),
          },
        ])
      )
    )
    const api = await import(`./integration-browser-driver`)
    try {
      const value = await api.renderIntegration({
        updates: 0,
        base: 16,
        width: 1000,
      } as never)
      const encoded = JSON.stringify(value)
      observe(`failure`, {
        primary: encoded.includes(`PRIMARY_${h.token}`),
        cleanup: encoded.includes(`CLEANUP_${h.token}`),
      })
    } catch (error) {
      observe(`failure`, { error: String(error) })
    } finally {
      await api.closeIntegrationBrowser()
      unmock()
    }
  },
  check: (_h, trace, expected) => {
    const o = trace.find((entry) => entry.checkpoint === `failure`)?.value as
      | { primary: boolean; cleanup: boolean }
      | undefined
    return o?.primary === expected.primary && o?.cleanup === expected.cleanup
      ? pass
      : violation(`failure`, JSON.stringify(o), `failure fidelity`)
  },
  calibrations: [
    {
      name: `primary erased by clear`,
      law: `failure fidelity`,
      history: { constructed: `both` },
      corrupt: (trace) =>
        trace.map((entry) => ({
          ...entry,
          value: { ...(entry.value as object), primary: false },
        })),
    },
  ],
})

const cacheHistory = fc.record({ calls: fc.integer({ min: 2, max: 8 }) })
oracleProperty({
  id: `browser-history-prose-cache`,
  owns: [`oracles/integration-prose-driver.ts#renderProse`],
  law: {
    statement: `Completed receiving witnesses reuse their cached observation without allocating another font-loaded page, while compiling each instrumented request afresh.`,
    authority: `Existing prose-driver cache boundary preserved by the approved timeout-isolation refactor; Kyle Mathews (GitHub KyleAMathews), 2026-11-22.`,
    limits: `Controlled empty prose scenes, allocation and compilation counts; does not certify rendering or cache-key completeness.`,
  },
  histories: {
    arbitrary: cacheHistory,
    runs: 25,
    fixedSeeds: [20261122],
    bases: 1,
    states: [`cache hit`],
    constructed: [
      {
        name: `repeated request`,
        enters: [`cache hit`],
        build: (h: { calls: number }) => h,
      },
    ],
  },
  model: (h) => ({ pages: 1, compilations: h.calls }),
  reached: () => [`cache hit`],
  driver: async (h, observe) => {
    vi.resetModules()
    await imports()
    let pages = 0,
      compilations = 0
    vi.doMock(`./integration-prose-plan`, () => ({
      prosePhases: () => {
        compilations++
        return []
      },
      proseProps: () => ({}),
    }))
    const page = {
      on() {},
      off() {},
      // The drivers read the launched engine through page.context().browser().
      context: () => ({ browser: () => null }),
      setDefaultTimeout() {},
      async close() {},
      async setContent() {},
      async addStyleTag() {},
      async addScriptTag() {},
      async evaluate() {},
    }
    vi.doMock(`vite`, () => ({ build: async () => ({ output: [] }) }))
    vi.doMock(`playwright`, () =>
      Object.fromEntries(
        [`chromium`, `firefox`, `webkit`].map((engine) => [
          engine,
          {
            launch: async () => ({
              newPage: async () => {
                pages++
                return page
              },
              close: async () => {},
            }),
          },
        ])
      )
    )
    const api = await import(`./integration-prose-driver`)
    try {
      for (let i = 0; i < h.calls; i++) {
        const value = await api.renderProse({} as never)
        if (!value.ok) throw new Error(String(value.error))
      }
      observe(`cache`, { pages, compilations })
    } catch (error) {
      observe(`cache`, { pages, compilations, error: String(error) })
    } finally {
      await api.closeProseBrowser()
      unmock()
    }
  },
  check: (_h, trace, expected) => {
    const o = trace.find((entry) => entry.checkpoint === `cache`)?.value as
      | { pages: number; compilations: number; error?: string }
      | undefined
    return o &&
      !o.error &&
      o.pages === expected.pages &&
      o.compilations === expected.compilations
      ? pass
      : violation(`cache`, JSON.stringify(o), `receiving cache`)
  },
  calibrations: [
    {
      name: `reinitialize cached request`,
      law: `receiving cache`,
      history: { constructed: `repeated request` },
      corrupt: (trace) =>
        trace.map((entry) => ({
          ...entry,
          value: { ...(entry.value as object), pages: 99 },
        })),
    },
  ],
})

const nativeFaults = fc.record({
  primary: fc.constantFrom(`none`, `start`, `first`, `inside`, `late`),
  stop: fc.boolean(),
  reset: fc.boolean(),
  token: fc.integer({ min: 0, max: 100000 }),
})
type N = typeof nativeFaults extends fc.Arbitrary<infer T> ? T : never
oracleProperty({
  id: `browser-history-native-responsive-cleanup`,
  owns: [`oracles/native-input-driver.ts#renderNativeInputs`],
  law: {
    statement: `Responsive acquisition and each subsequent native phase attempt stop/reset on failure, preserving primary and each cleanup diagnostic.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-22: resources are released and primary/cleanup diagnostics remain distinguishable.`,
    limits: `Actual driver with controlled empty geometry, start/first/later geometry/late-font faults and stop/reset faults. No native glyph-paint claim.`,
  },
  histories: {
    arbitrary: nativeFaults,
    runs: 30,
    fixedSeeds: [20261122],
    bases: 1,
    states: [
      `none`,
      `start`,
      `first`,
      `inside`,
      `late`,
      `stop failure`,
      `reset failure`,
    ],
    constructed: [
      ...([`none`, `start`, `first`, `inside`, `late`] as const).map(
        (primary) => ({
          name: primary,
          enters: [primary],
          build: (h: N): N => ({ ...h, primary }),
        })
      ),
      {
        name: `stop failure`,
        enters: [`stop failure`],
        build: (h: N): N => ({ ...h, stop: true }),
      },
      {
        name: `reset failure`,
        enters: [`reset failure`],
        build: (h: N): N => ({ ...h, reset: true }),
      },
    ],
  },
  model: (h) => ({
    primary: h.primary !== `none`,
    stop: h.stop,
    reset: h.reset,
  }),
  reached: (h) => [
    h.primary,
    ...(h.stop ? [`stop failure`] : []),
    ...(h.reset ? [`reset failure`] : []),
  ],
  driver: async (h, observe) => {
    vi.resetModules()
    await imports()
    let started = false,
      stopCalls = 0,
      resetCalls = 0,
      geometry = 0
    vi.doMock(`./font-fixtures`, () => ({
      fontSources: () => [
        { family: `playfair-display`, weight: 400, base64: `` },
      ],
    }))
    const page = {
      on() {},
      off() {},
      // The drivers read the launched engine through page.context().browser().
      context: () => ({ browser: () => null }),
      async close() {},
      async setContent() {},
      async addStyleTag() {},
      async addScriptTag() {},
      mouse: { async move() {} },
      async screenshot() {
        return Buffer.alloc(0)
      },
      async setViewportSize() {
        if (stopCalls) {
          resetCalls++
          if (h.reset) throw new Error(`RESET_${h.token}`)
        }
      },
      async evaluate(fn: unknown) {
        const source = String(fn)
        if (source.includes(`.startResponsive(`)) {
          started = true
          if (h.primary === `start`) throw new Error(`PRIMARY_${h.token}`)
          return
        }
        if (source.includes(`.lifecycleGeometry(`) && started) {
          const phase = geometry++
          if (
            (phase === 0 && h.primary === `first`) ||
            (phase === 1 && h.primary === `inside`)
          )
            throw new Error(`PRIMARY_${h.token}`)
          return []
        }
        if (source.includes(`.stopResponsive(`)) {
          stopCalls++
          started = false
          if (h.stop) throw new Error(`STOP_${h.token}`)
          return []
        }
        if (source.includes(`.lateFont(`)) {
          if (h.primary === `late`) throw new Error(`PRIMARY_${h.token}`)
          return []
        }
        if (source.includes(`.geometry(`)) return []
        return {}
      },
    }
    vi.doMock(`vite`, () => ({ build: async () => ({ output: [] }) }))
    vi.doMock(`playwright`, () =>
      Object.fromEntries(
        [`chromium`, `firefox`, `webkit`].map((engine) => [
          engine,
          {
            launch: async () => ({
              newPage: async () => page,
              close: async () => {},
            }),
          },
        ])
      )
    )
    const api = await import(`./native-input-driver`)
    try {
      const value = await api.renderNativeInputs({
        profile: `compact`,
        base: 16,
        leading: 1.25,
        weight: 400,
      } as never)
      const encoded = JSON.stringify(value)
      observe(`native cleanup`, {
        started,
        stopCalls,
        resetCalls,
        primary: encoded.includes(`PRIMARY_${h.token}`),
        stop: encoded.includes(`STOP_${h.token}`),
        reset: encoded.includes(`RESET_${h.token}`),
      })
    } catch (error) {
      observe(`native cleanup`, { error: String(error) })
    } finally {
      await api.closeNativeInputs()
      unmock()
    }
  },
  check: (_h, trace, expected) => {
    const o = trace.find((entry) => entry.checkpoint === `native cleanup`)
      ?.value as
      | {
          started: boolean
          stopCalls: number
          resetCalls: number
          primary: boolean
          stop: boolean
          reset: boolean
          error?: string
        }
      | undefined
    return o &&
      !o.error &&
      !o.started &&
      o.stopCalls === 1 &&
      o.resetCalls === 1 &&
      o.primary === expected.primary &&
      o.stop === expected.stop &&
      o.reset === expected.reset
      ? pass
      : violation(`native cleanup`, JSON.stringify(o), `native cleanup`)
  },
  calibrations: [
    {
      name: `observer remains active`,
      law: `native cleanup`,
      history: { constructed: `first` },
      corrupt: (trace) =>
        trace.map((entry) => ({
          ...entry,
          value: { ...(entry.value as object), started: true },
        })),
    },
  ],
})
