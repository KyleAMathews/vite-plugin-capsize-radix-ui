import { createServer } from "node:http"
import { randomUUID } from "node:crypto"
import { Buffer } from "node:buffer"
const METHODS = new Set([
  `m`,
  `v`,
  `cmp`,
  `not`,
  `b`,
  `chain`,
  `open`,
  `ran`,
  `cond`,
])
// Pure probe transport, not a reimplementation of mutation semantics. Every
// accepted request reaches the actual current Node-side framework method.
async function startBridge({ serveStatic, maxRequestBytes = 65536 } = {}) {
  if (
    !Number.isSafeInteger(maxRequestBytes) ||
    maxRequestBytes <= 0 ||
    maxRequestBytes > 16777216
  )
    throw new RangeError(
      `maxRequestBytes must be a positive safe integer at most 16777216`
    )
  const token = randomUUID()
  const refs = new Map(),
    reverse = new Map(),
    calls = [],
    errors = [],
    runtimeErrors = [],
    staticErrors = [],
    requests = []
  const expectedRuntime = globalThis.__oracleGaps
  let active = true
  function decode(wire) {
    if (!Array.isArray(wire)) throw Error(`Invalid wire value`)
    const [kind, value, extra] = wire
    switch (kind) {
      case `null`:
        return null
      case `undefined`:
        return undefined
      case `boolean`:
        if (typeof value !== `boolean`) break
        return value
      case `string`:
        if (typeof value !== `string`) break
        return value
      case `number`: {
        if (typeof value === `number` && Number.isFinite(value)) return value
        if (value === `NaN`) return NaN
        if (value === `-0`) return -0
        if (value === `Infinity`) return Infinity
        if (value === `-Infinity`) return -Infinity
        break
      }
      case `bigint`:
        if (typeof value !== `string` || !/^-?\d+$/.test(value)) break
        return BigInt(value)
      case `ref`: {
        if (
          !Number.isSafeInteger(value) ||
          value < 1 ||
          value > 10000 ||
          ![`object`, `function`, `symbol`].includes(extra?.kind)
        )
          break
        if (refs.has(value)) {
          const old = refs.get(value)
          if (old.kind !== extra.kind) throw Error(`Reference kind changed`)
          return old.value
        }
        const proxy =
          extra.kind === `function`
            ? function remoteFunction() {}
            : extra.kind === `symbol`
              ? Symbol(extra.description)
              : Object.create(null)
        refs.set(value, { kind: extra.kind, value: proxy })
        reverse.set(proxy, wire)
        return proxy
      }
    }
    throw Error(`Unsupported wire value`)
  }
  function encode(value) {
    if (reverse.has(value)) return reverse.get(value)
    if (value === null) return [`null`]
    const kind = typeof value
    if (kind === `undefined`) return [`undefined`]
    if (kind === `boolean` || kind === `string`) return [kind, value]
    if (kind === `number`)
      return [
        `number`,
        Object.is(value, -0)
          ? `-0`
          : Number.isNaN(value)
            ? `NaN`
            : value === Infinity
              ? `Infinity`
              : value === -Infinity
                ? `-Infinity`
                : value,
      ]
    if (kind === `bigint`) return [`bigint`, String(value)]
    // ran() is the one runtime-owned value that crosses this boundary: its
    // actual frozen empty argument array. Never replace it with an opaque ref.
    if (Array.isArray(value) && value.length === 0 && Object.isFrozen(value))
      return [`empty-arguments`]
    throw Error(`Runtime returned an untransportable new reference`)
  }
  const server = createServer((request, response) => {
    // Exact RPC routing precedes optional same-origin App resources.
    if (request.method !== `POST` || request.url !== `/` + token) {
      if (serveStatic && [`GET`, `HEAD`].includes(request.method)) {
        Promise.resolve()
          .then(() => serveStatic(request, response))
          .catch((error) => {
            staticErrors.push(String(error))
            if (!response.headersSent) response.writeHead(500)
            response.end()
          })
      } else if (!serveStatic && request.url === `/`) {
        response.writeHead(200, { "content-type": `text/html; charset=utf-8` })
        response.end(
          `<!doctype html><html lang="en"><meta charset=utf-8><title>Oracle transport receiving</title>`
        )
      } else {
        response.writeHead(404)
        response.end()
      }
      return
    }
    const receipt = {
      bytes: 0,
      overflow: false,
      dispatched: false,
      ended: false,
      chunkCount: 0,
      chunkBytes: [],
    }
    requests.push(receipt)
    const chunks = []
    let oversize = false
    request.on(`data`, (chunk) => {
      const bytes = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
      receipt.bytes += bytes.length
      receipt.chunkCount++
      if (receipt.chunkBytes.length < 64) receipt.chunkBytes.push(bytes.length)
      if (oversize) return
      if (receipt.bytes > maxRequestBytes) {
        oversize = true
        receipt.overflow = true
        chunks.length = 0
        const error = new RangeError(
          `Oracle bridge request exceeds maxRequestBytes (${maxRequestBytes})`
        )
        errors.push(String(error))
        response.writeHead(413, { "content-type": `application/json` })
        response.end(
          JSON.stringify({
            error: {
              origin: `transport`,
              name: error.name,
              message: error.message,
            },
          })
        )
        // Continue draining the request. Destroying it would replace this
        // explicit refusal with an opaque client NetworkError.
        request.resume()
        return
      }
      chunks.push(bytes)
    })
    request.on(`end`, () => {
      receipt.ended = true
      if (oversize) return
      try {
        const body = Buffer.concat(chunks).toString(`utf8`)
        const packet = JSON.parse(body)
        if (
          !Array.isArray(packet) ||
          packet.length !== 2 ||
          !METHODS.has(packet[0]) ||
          !Array.isArray(packet[1])
        )
          throw Error(`Invalid transport method`)
        const [method, encoded] = packet
        const arities = {
          m: [1],
          v: [1],
          cmp: [4],
          not: [2],
          b: [2],
          chain: [2, 3],
          open: [1],
          ran: [1],
          cond: [3],
        }
        if (!active || !arities[method].includes(encoded.length))
          throw Error(`Inactive or invalid-arity transport`)
        const args = encoded.map(decode)
        if (
          method === `cmp` &&
          ![`===`, `!==`].includes(args[3]) &&
          args
            .slice(1, 3)
            .some(
              (v) =>
                v !== null && (typeof v === `object` || typeof v === `function`)
            )
        )
          throw Error(`Coercive reference comparison is outside this transport`)
        const runtime = globalThis.__oracleGaps
        if (
          !runtime ||
          runtime !== expectedRuntime ||
          typeof runtime[method] !== `function`
        )
          throw Error(`Actual Node oracle runtime unavailable`)
        const call = {
          method,
          sites:
            method === `cond`
              ? args.slice(0, 2)
              : method === `v`
                ? []
                : args.slice(0, 1),
        }
        calls.push(call)
        receipt.dispatched = true
        let result
        try {
          result = Reflect.apply(runtime[method], runtime, args)
        } catch (error) {
          call.runtimeError = { name: error.name, message: error.message }
          runtimeErrors.push(call)
          response.writeHead(500, { "content-type": `application/json` })
          response.end(
            JSON.stringify({
              error: {
                origin: `runtime`,
                name: error.name,
                message: error.message,
              },
            })
          )
          return
        }
        call.result = encode(result)
        response.writeHead(200, { "content-type": `application/json` })
        response.end(JSON.stringify({ value: call.result }))
      } catch (error) {
        errors.push(String(error))
        response.writeHead(500, { "content-type": `application/json` })
        response.end(
          JSON.stringify({
            error: {
              origin: `transport`,
              name: error.name,
              message: error.message,
            },
          })
        )
      }
    })
  })
  await new Promise((resolve, reject) => {
    server.once(`error`, reject)
    server.listen(0, `127.0.0.1`, resolve)
  })
  const origin = `http://127.0.0.1:` + server.address().port
  const url = origin + `/` + token
  // This function is serialized as source and installed before source module
  // evaluation. Identity-bearing return values map back to the original live
  // browser object/function/symbol; no clone can replace those references.
  function browserBootstrap(endpoint) {
    const references = new Map(),
      byId = new Map()
    let next = 0
    const NO_ARGUMENTS = Object.freeze([])
    const clientErrors = []
    Object.defineProperty(globalThis, `__oracleBridgeReadStatus`, {
      configurable: false,
      writable: false,
      value: () => ({ errors: clientErrors.map((error) => ({ ...error })) }),
    })
    function encode(value) {
      if (typeof value === `undefined` && value !== undefined)
        throw Error(`HTMLDDA values are outside this transport`)
      if (value === null) return [`null`]
      const kind = typeof value
      if (kind === `undefined`) return [`undefined`]
      if (kind === `boolean` || kind === `string`) return [kind, value]
      if (kind === `number`)
        return [
          `number`,
          Object.is(value, -0)
            ? `-0`
            : Number.isNaN(value)
              ? `NaN`
              : value === Infinity
                ? `Infinity`
                : value === -Infinity
                  ? `-Infinity`
                  : value,
        ]
      if (kind === `bigint`) return [`bigint`, String(value)]
      if (!references.has(value)) {
        references.set(value, ++next)
        byId.set(next, value)
      }
      return [
        `ref`,
        references.get(value),
        {
          kind,
          ...(kind === `symbol` ? { description: value.description } : {}),
        },
      ]
    }
    function decode(wire) {
      if (!Array.isArray(wire)) throw Error(`Malformed transport value`)
      const [kind, value, extra] = wire
      if (kind === `ref`) {
        if (
          wire.length !== 3 ||
          !Number.isSafeInteger(value) ||
          !byId.has(value) ||
          extra?.kind !== typeof byId.get(value)
        )
          throw Error(`Unknown returned identity`)
        return byId.get(value)
      }
      if (kind === `null` && wire.length === 1) return null
      if (kind === `undefined` && wire.length === 1) return undefined
      if (kind === `empty-arguments` && wire.length === 1) return NO_ARGUMENTS
      if (wire.length !== 2) throw Error(`Malformed transport arity`)
      if (kind === `boolean` && typeof value === `boolean`) return value
      if (kind === `string` && typeof value === `string`) return value
      if (kind === `number`) {
        if (typeof value === `number` && Number.isFinite(value)) return value
        if (value === `NaN`) return NaN
        if (value === `-0`) return -0
        if (value === `Infinity`) return Infinity
        if (value === `-Infinity`) return -Infinity
      }
      if (
        kind === `bigint` &&
        typeof value === `string` &&
        /^-?\d+$/.test(value)
      )
        return BigInt(value)
      throw Error(`Unknown transport response`)
    }
    const runtime = {}
    for (const method of [
      `m`,
      `v`,
      `cmp`,
      `not`,
      `b`,
      `chain`,
      `open`,
      `ran`,
      `cond`,
    ])
      runtime[method] = (...args) => {
        let runtimeFailure = false
        try {
          const request = new XMLHttpRequest()
          request.open(`POST`, endpoint, false)
          request.setRequestHeader(`content-type`, `application/json`)
          request.send(JSON.stringify([method, args.map(encode)]))
          let response
          try {
            response = JSON.parse(request.responseText)
          } catch {
            throw Error(`Malformed oracle transport response`)
          }
          if (
            !response ||
            typeof response !== `object` ||
            Array.isArray(response) ||
            Object.hasOwn(response, `value`) ===
              Object.hasOwn(response, `error`)
          )
            throw Error(`Malformed oracle transport envelope`)
          if (request.status !== 200 || response.error) {
            const constructors = {
              Error,
              TypeError,
              RangeError,
              ReferenceError,
              SyntaxError,
              URIError,
              EvalError,
            }
            if (
              !response.error ||
              ![`runtime`, `transport`].includes(response.error.origin) ||
              !Object.hasOwn(constructors, response.error.name) ||
              typeof response.error.message !== `string` ||
              request.status === 200
            )
              throw Error(`Malformed oracle transport error`)
            runtimeFailure = response.error.origin === `runtime`
            const Constructor = constructors[response.error.name]
            const error = new Constructor(response.error.message)
            error.oracleTransportOrigin = response.error.origin
            throw error
          }
          return decode(response.value)
        } catch (error) {
          // This receipt is independent of whether production catches the
          // thrown exception and returns a superficially valid fallback.
          if (!runtimeFailure)
            clientErrors.push({
              method,
              name: String(error?.name ?? `Error`),
              message: String(error?.message ?? error),
            })
          throw error
        }
      }
    globalThis.__oracleGaps = runtime
  }
  return {
    origin,
    endpoint: url,
    bootstrap:
      `(` + browserBootstrap.toString() + `)(` + JSON.stringify(url) + `)`,
    stats: () => ({
      maxRequestBytes,
      requests: requests.map((request) => ({
        ...request,
        chunkBytes: [...request.chunkBytes],
      })),
      calls: [...calls],
      errors: [...errors],
      runtimeErrors: [...runtimeErrors],
      staticErrors: [...staticErrors],
      runtimePresent: Boolean(globalThis.__oracleGaps),
    }),
    readClient: async (page) => {
      const result = await page.evaluate(() => {
        if (typeof globalThis.__oracleBridgeReadStatus !== `function`)
          throw Error(`Browser transport status unavailable`)
        return globalThis.__oracleBridgeReadStatus()
      })
      if (
        !result ||
        !Array.isArray(result.errors) ||
        result.errors.some(
          (error) =>
            !error ||
            typeof error.method !== `string` ||
            typeof error.name !== `string` ||
            typeof error.message !== `string`
        )
      )
        throw Error(`Malformed browser transport status`)
      return result
    },
    close: () => {
      active = false
      return new Promise((resolve, reject) =>
        server.close((error) => (error ? reject(error) : resolve()))
      )
    },
  }
}
export { startBridge }
