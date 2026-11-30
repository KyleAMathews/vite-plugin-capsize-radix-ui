import { appendFileSync } from "node:fs"
export const captureDiagnostics: {
  name: string
  message: string
  code?: string
}[] = []
export function captureVerdict<T>(history: unknown, verdict: T): T {
  const file = process.env.LIFECYCLE_VERDICTS
  if (file)
    try {
      appendFileSync(file, JSON.stringify({ history, verdict }) + `\n`)
    } catch (value) {
      const error = value as Error & { code?: string },
        diagnostic = {
          name: error?.name ?? `Error`,
          message: error?.message ?? String(value),
          code: error?.code,
        }
      captureDiagnostics.push(diagnostic)
      try {
        process.stderr.write(
          `LIFECYCLE_CAPTURE_DIAGNOSTIC=` + JSON.stringify(diagnostic) + `\n`
        )
      } catch {
        /* Retain the verdict even if the diagnostic sink also fails. */
      }
    }
  return verdict
}
