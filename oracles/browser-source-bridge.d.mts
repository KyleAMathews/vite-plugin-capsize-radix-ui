import type { Page } from "playwright"
import type { IncomingMessage, ServerResponse } from "node:http"
export function startBridge(options?: {
  /** Positive safe integer ≤16MiB; default 64KiB. Counts exact wire bytes. */
  maxRequestBytes?: number
  serveStatic?: (
    request: IncomingMessage,
    response: ServerResponse
  ) => void | Promise<void>
}): Promise<{
  origin: string
  endpoint: string
  bootstrap: string
  stats(): {
    maxRequestBytes: number
    requests: { bytes: number; overflow: boolean; dispatched: boolean; ended: boolean; chunkCount: number; chunkBytes: number[] }[]
    calls: {
      method: string
      sites: unknown[]
      result?: unknown
      runtimeError?: { name: string; message: string }
    }[]
    errors: string[]
    runtimeErrors: unknown[]
    staticErrors: string[]
    runtimePresent: boolean
  }
  readClient(
    page: Page
  ): Promise<{ errors: { method: string; name: string; message: string }[] }>
  close(): Promise<void>
}>
