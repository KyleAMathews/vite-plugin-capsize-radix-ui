import type { FontSample } from "./font-receiving"
import type { History } from "./surface-input-model"
import type {
  Snapshot,
  Applied,
  ApplicationResult,
  ProductCallError,
} from "./lifecycle-fixture"
import type { observeFixture } from "./surface-inputs"
export interface ErrorData {
  name?: string
  message: string
  stack?: string
  stage?: string
  cause?: ErrorData
  errors?: ErrorData[]
}
export type RawError = Error & {
  stage?: string
  errors?: RawError[]
  cause?: RawError
}
export interface LiveFrame {
  phase: string
  server: false
  raw: Applied
  actual: ReturnType<typeof observeFixture>
  reference: ReturnType<typeof observeFixture>
  fontSamples: FontSample[]
}
export interface ServerFrame {
  phase: string
  server: true
  documentPresent: boolean
}
export type FailedFrame = ProductCallError & { server: boolean }
export type LifecycleFrame = LiveFrame | ServerFrame | FailedFrame
export interface ReceivingSummary {
  ok: boolean
  errors: ErrorData[]
  pageErrors: string[]
}
export interface FontReceipt {
  family: string
  weight: number
  literalFaceFamily?: string
  sha256: string
  loaded: boolean
  attached: boolean
}
export interface LifecycleOutcome {
  history: History
  control: string
  ok: boolean
  frames: LifecycleFrame[]
  rawPhases: ApplicationResult[]
  errors: ErrorData[]
  pageErrors: string[]
  stage: string
  bundleSha256?: string
  sources?: Record<string, { originalSha256: string; receivedSha256: string }>
  inputs?: unknown
  initial?: Snapshot
  liveFonts?: FontReceipt[]
  cleanFonts?: FontReceipt[]
  cdp?: { created: number; detached: number; errors: ErrorData[] }
  fontChecks?: { phase: string; clean: FontSample[]; live: FontSample[] }[]
}
