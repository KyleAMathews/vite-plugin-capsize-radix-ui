type Woff2Operation = (source: Uint8Array) => Promise<Uint8Array>
const decoderQueueKey: unique symbol = Symbol.for(
  `typography-next.owned-woff2-decoder-queues.v1`
)

/**
 * Own one pooled codec result before releasing its shared WASM heap. Compression
 * and decompression use the decoder function as the same owner, including across
 * ESM/CJS copies and previously loaded native-input preparation modules.
 */
export function ownedWoff2(
  decoder: Woff2Operation,
  operation: Woff2Operation,
  bytes: Uint8Array
): Promise<Buffer> {
  const scope = globalThis as typeof globalThis & {
    [decoderQueueKey]?: WeakMap<Woff2Operation, Promise<unknown>>
  }
  const queues = (scope[decoderQueueKey] ??= new WeakMap())
  const result = (queues.get(decoder) ?? Promise.resolve()).then(async () =>
    Buffer.from(await operation(bytes))
  )
  queues.set(
    decoder,
    result.then(
      () => undefined,
      () => undefined
    )
  )
  return result
}
