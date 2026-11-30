import type {
  NativeInheritanceHistory,
  NativeInheritanceTarget,
} from "./native-inheritance-plan"

export type NativeInheritanceErrorRecord = {
  name: string
  message: string
  stack?: string
}
export type NativeInheritanceFontRequest = {
  family: string
  weight: string
  style: string
  size: string
  adjust: string
  synthesis: string
  stretch: string
  kerning: string
  features: string
  variations: string
  ligatures: string
  variant: string
  optical: string
  tracking: string
  wordSpacing: string
  transform: string
  rendering: string
  direction: string
  writingMode: string
}
export type NativeInheritancePlatformFont = {
  familyName: string
  postScriptName: string
  isCustomFont: boolean
  glyphCount: number
  resource: string | null
  candidateResources: string[]
}
export type NativeInheritanceRect = {
  x: number
  y: number
  width: number
  height: number
  top: number
  bottom: number
}
export type NativeInheritanceSample = {
  id: string
  targetId: string
  part: `primary` | `continuation`
  text: string
  advance: number
  rect: NativeInheritanceRect
  rects: NativeInheritanceRect[]
  font: NativeInheritanceFontRequest
  lineHeight: string
  resourceEvidence: `cdp-platform-fonts` | `controlled-fontface-only`
  platformFonts: NativeInheritancePlatformFont[]
  topology: {
    sourceRole: `body` | `heading`
    tagsFromSource: string[]
    continuationSubCount: number
    targetTag: string
    targetVariantClass: string
  }
}
export type NativeInheritanceFrame = {
  index: number
  phase: number
  version: 0 | 1
  width: number
  viewport: number
  clientWidth: number
  articleWidth: number
  interveningWidth: number
  samples: NativeInheritanceSample[]
  lines: {
    role: `body` | `heading`
    distance: number
    markers: {
      id: string
      rect: NativeInheritanceRect
      font: NativeInheritanceFontRequest
      lineHeight: string
    }[]
  }[]
  retained: {
    mount: number
    samplesFromMount: boolean
    samplesFromPreviousFrame: boolean | null
    rootFromPreviousFrame: boolean | null
    cacheFromPreviousFrame: boolean | null
  }
  styles: { kind: string; sha256: string; bytes: number }[]
}
export type NativeInheritanceFactoryReceipt = {
  phase: number
  version: 0 | 1
  call: `Typography` | `createMuiThemeOptions`
  result: `returned` | `threw`
  status?: unknown
  cssType?: string
  cssSha256?: string
  cssBytes?: number
  rootProps?: unknown
  optionReceipt?: unknown
  error?: NativeInheritanceErrorRecord
}
export type NativeInheritanceOutcome = {
  history: NativeInheritanceHistory
  frames: NativeInheritanceFrame[]
  factories: NativeInheritanceFactoryReceipt[]
  productErrors: {
    phase: number
    operation: string
    error: NativeInheritanceErrorRecord
  }[]
  fontInputs: {
    family: string
    weight: number
    style: string
    resource: string
    sha256: string
    postScriptName: string
    glyphCoverage: { text: string; codePoints: number[]; present: boolean[] }
  }[]
  fontDelivery: {
    phase: number
    family: string
    weight: string
    style: string
    sha256: string
    status: string
    attached: boolean
  }[]
  fixture: {
    targets: readonly NativeInheritanceTarget[]
    text: string
    continuationDepth: 0 | 3
    controlledStyle: Record<string, string>
    plannedMuiProps: Record<string, unknown>[]
    clientBundle: { sha256: string; cssSha256: string; moduleIds: string[] }
  }
  browser: {
    engine: string
    requested: unknown
    userAgent: string
    devicePixelRatio: number
    resourceEvidence: `cdp-platform-fonts` | `controlled-fontface-only`
  }
  source: {
    directProductionImports: string[]
    sourceFiles: { path: string; sha256: string }[]
  }
  transport: unknown[]
}
