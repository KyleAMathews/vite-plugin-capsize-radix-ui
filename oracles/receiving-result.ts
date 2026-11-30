import { readFileSync } from "node:fs"
import path from "node:path"

export interface ReceivingExit {
  code: number | null
  signal: string | null
}
export interface SelectedReceivingResult {
  exit: ReceivingExit
  status: `passed-selected-spacing-law` | `failed-or-unverified`
  frameworkError?: string
  resultError?: string
  baseline?: unknown[]
  faults?: { id: string; source: string; outcome: string }[]
}

/** Read a completed child's actual artifacts before certifying selected evidence. */
export function readSelectedReceivingResult(
  directory: string,
  selected: { id: string; source: string },
  exit: ReceivingExit
): SelectedReceivingResult {
  const record: SelectedReceivingResult = {
    exit,
    status: `failed-or-unverified`,
  }
  // Capture the original failure first: results may never have been published.
  try {
    record.frameworkError = readFileSync(
      path.join(directory, `error.log`),
      `utf8`
    )
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== `ENOENT`) {
      record.resultError = `Cannot read original framework diagnostic: ${String(error)}`
      return record
    }
  }
  let result
  try {
    result = JSON.parse(
      readFileSync(path.join(directory, `results.json`), `utf8`)
    )
  } catch (error) {
    record.resultError = `Cannot read framework results: ${String(error)}`
    return record
  }
  if (
    !result ||
    !Array.isArray(result.baseline) ||
    !Array.isArray(result.results) ||
    !Array.isArray(result.nondeterministic) ||
    typeof result.provisional !== `boolean` ||
    !result.baseline.every(
      (row: { passed?: unknown; failed?: unknown } | null) =>
        row &&
        typeof row.passed === `number` &&
        Number.isInteger(row.passed) &&
        row.passed >= 0 &&
        typeof row.failed === `number` &&
        Number.isInteger(row.failed) &&
        row.failed >= 0
    ) ||
    !result.results.every(
      (row: { id?: unknown; source?: unknown; outcome?: unknown } | null) =>
        row &&
        typeof row.id === `string` &&
        typeof row.source === `string` &&
        typeof row.outcome === `string`
    )
  ) {
    record.resultError = `Framework did not return a complete receiving result; inspect original diagnostics`
    return record
  }
  record.baseline = result.baseline
  record.faults = result.results.map(
    ({
      id,
      source,
      outcome,
    }: {
      id: string
      source: string
      outcome: string
    }) => ({ id, source, outcome })
  )
  const passingBaseline =
    result.baseline.some((row: { passed: number }) => row.passed > 0) &&
    result.baseline.every((row: { failed: number }) => row.failed === 0)
  const selectedFault =
    record.faults!.length === 1 &&
    record.faults!.every(
      (fault) =>
        fault.id === selected.id &&
        fault.source === selected.source &&
        fault.outcome === `killed`
    )
  if (
    exit.code === 0 &&
    !exit.signal &&
    !result.provisional &&
    passingBaseline &&
    selectedFault &&
    result.nondeterministic.length === 0
  )
    record.status = `passed-selected-spacing-law`
  return record
}
