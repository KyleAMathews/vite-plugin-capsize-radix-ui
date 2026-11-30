import { createHash } from "node:crypto"
import type { Snapshot } from "./lifecycle-fixture"
import type { LifecycleFrame, LiveFrame } from "./lifecycle-types"
const hash = (text: string) => createHash(`sha256`).update(text).digest(`hex`)
const others = (s: Snapshot) =>
  s.allStyles
    .filter((n) => n.id !== s.selectedId)
    .map((n) => ({ id: n.id, textSHA256: hash(n.text) }))
export function initialObservation(initial: Snapshot | null) {
  return initial
    ? {
        server: false as const,
        styleCount: initial.allStyles.length,
        otherStyles: others(initial),
      }
    : { server: true as const }
}
export function surfaceObservation(frame: LifecycleFrame) {
  if (`productError` in frame)
    return {
      phase: frame.phase,
      server: frame.server,
      productError: {
        operation: frame.productError.operation,
        message: frame.productError.error.message,
      },
    }
  if (frame.server) return frame
  const raw = (frame as LiveFrame).raw
  return {
    phase: frame.phase,
    server: false as const,
    raw: {
      selectedId: raw.selectedId,
      selected: raw.selected.map((n) => ({
        tag: n.tag,
        connected: n.connected,
      })),
      styleCount: raw.allStyles.length,
      otherStyles: others(raw),
    },
    actual: frame.actual,
    reference: frame.reference,
    fontSamples: frame.fontSamples,
  }
}
export type PublicInitial = ReturnType<typeof initialObservation>
export type PublicFrame = ReturnType<typeof surfaceObservation>
